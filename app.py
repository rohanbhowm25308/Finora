"""Finora Flask application; run with python app.py."""
import os
import secrets
from pathlib import Path
from dotenv import load_dotenv
load_dotenv(Path(__file__).with_name(".env"))
from flask import Flask, jsonify, render_template, request, session, Response
from core import csv_output
from intelligence import analyst
from service import load_state, save_state, new_state, snapshot, replace_data, update_rules, review, computed, invalidate_model

def session_secret():
    configured = os.getenv("SECRET_KEY", "").strip()
    if configured:
        return configured
    # Keep local demo sessions valid when the Flask process restarts.
    path = Path(__file__).resolve().parent / "instance" / "session.key"
    try:
        path.parent.mkdir(exist_ok=True)
        if not path.exists():
            try:
                with path.open("x", encoding="utf-8") as f:
                    f.write(secrets.token_hex(32))
            except FileExistsError:
                pass
        return path.read_text(encoding="utf-8").strip() or secrets.token_hex(32)
    except OSError:
        return secrets.token_hex(32)

app = Flask(__name__)
app.config.update(SECRET_KEY=session_secret(),
                  MAX_CONTENT_LENGTH=int(os.getenv("MAX_UPLOAD_MB","32" if os.getenv("RENDER") else "0"))*1048576 or None, SESSION_COOKIE_HTTPONLY=True,
                  SESSION_COOKIE_SAMESITE="Lax", SESSION_COOKIE_SECURE=os.getenv("SECURE_COOKIE") == "1")

@app.get("/healthz")
def health():
    return jsonify(status="ok")

from threading import Lock
from time import monotonic
from collections import deque
gate=Lock()
calls=deque()

@app.before_request
def public_demo():
    if request.path=="/healthz": return
    if request.method=="POST" and request.headers.get("Sec-Fetch-Site")=="cross-site":
        return jsonify(error="Use the Finora site to submit requests."),403
    if not gate.acquire(timeout=45):
        return jsonify(error="Server busy. Please retry shortly."),503
    request.environ["finora.lock"]=True
    if request.path=="/api/analyst" and request.method=="POST":
        now=monotonic()
        while calls and now-calls[0]>=3600: calls.popleft()
        if len(calls)>=100 or sum(now-t<60 for t in calls)>=10:
            return jsonify(error="Public chat limit reached. Try again later."),429
        calls.append(now)

@app.teardown_request
def release_gate(error):
    if request.environ.pop("finora.lock",False): gate.release()

def compact(data):
    if len(data["transactions"])>5000:
        fields=list(data["transactions"][0])
        for key in ["anomaly","anomaly_score"]:
            if key not in fields: fields.append(key)
        data["columns"]=fields
        data["alerts"]=[]
        data["transactions"]=[[row.get(k) for k in fields] for row in data["transactions"]]
    return data

def workspace():
    if "workspace_id" not in session:
        session["workspace_id"] = secrets.token_hex(16)
    ident = session["workspace_id"]
    return ident, load_state(ident)

@app.errorhandler(ValueError)
def bad_input(error):
    return jsonify(error=str(error)), 400

@app.errorhandler(500)
def server_error(error):
    return jsonify(error="The server encountered an error. Check the Flask terminal and retry."), 500

@app.after_request
def prevent_stale_workspace(response):
    if request.path == "/" or request.path.startswith("/api/"):
        response.headers["Cache-Control"] = "no-store"
    return response

@app.errorhandler(413)
def large_file(error):
    return jsonify(error="The hosting server rejected the upload size."), 413

@app.get("/")
def index():
    # Bootstrap the live rules snapshot directly into HTML; navigation is
    # usable before the first API request or any ML dependency initialization.
    try:
        _, state = workspace()
        initial_state = snapshot(state) if len(state["rows"])<=5000 else None
        error = None
    except Exception:
        app.logger.exception("Workspace initialization failed")
        initial_state = None
        error = "Could not initialize the local workspace. Check the Flask terminal, then retry."
    return render_template("index.html", initial_state=initial_state, initial_error=error, instagram=os.getenv("INSTAGRAM_HANDLE","").strip().lstrip("@"))

@app.get("/api/state")
def get_state():
    _, state = workspace()
    return jsonify(compact(snapshot(state)))

@app.post("/api/run")
def run_monitoring():
    _, state = workspace()
    invalidate_model(state)
    return jsonify(compact(snapshot(state)))

@app.post("/api/import")
def import_file():
    session.setdefault("workspace_id",secrets.token_hex(16))
    ident=session["workspace_id"]
    state={"rules":load_state(ident)["rules"]}
    upload = request.files.get("file")
    if not upload or not upload.filename.lower().endswith(".csv"):
        raise ValueError("Choose a CSV file.")
    try:
        from io import TextIOWrapper
        bom=upload.stream.read(2)
        upload.stream.seek(0)
        text = TextIOWrapper(upload.stream, encoding="utf-16" if bom in (bytes([255,254]),bytes([254,255])) else "utf-8-sig", newline="")
        state = replace_data(state, text, "Imported CSV")
    except UnicodeDecodeError:
        raise ValueError("Please save the CSV as UTF-8.")
    result = snapshot(state)
    if not result["transactions"]:
        raise ValueError("No valid transactions. Check dates, amounts and statuses. Previous data retained.")
    save_state(ident, state)
    return jsonify(compact(result))

@app.post("/api/reset")
def reset():
    ident, _ = workspace()
    state = new_state()
    save_state(ident, state)
    return jsonify(compact(snapshot(state)))

@app.post("/api/rules")
def rules():
    ident, state = workspace()
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        raise ValueError("Provide rule settings.")
    state = update_rules(state, data)
    save_state(ident, state)
    return jsonify(compact(snapshot(state)))

@app.post("/api/review")
def review_alert():
    ident, state = workspace()
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        raise ValueError("Provide the transaction ID and review status.")
    state = review(state, data.get("transaction_id"), data.get("status"))
    save_state(ident, state)
    return jsonify(compact(snapshot(state)))

@app.post("/api/analyst")
def ask():
    _, state = workspace()
    data = request.get_json(silent=True)
    if not isinstance(data, dict) or not isinstance(data.get("question"), str):
        raise ValueError("Provide a question.")
    return jsonify(analyst(snapshot(state), data.get("question", "")))

@app.get("/api/report/<name>")
def report(name):
    _, state = workspace()
    content = csv_output(snapshot(state), name)
    return Response("\ufeff"+content, mimetype="text/csv",
                    headers={"Content-Disposition": f'attachment; filename="finora_{name}.csv"'})

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=int(os.getenv("PORT", "5000")), debug=False, threaded=True)
