"""Fast, rules-first Flask service with isolated, non-blocking optional ML."""
import copy
import hashlib
import json
import os
import sqlite3
import subprocess
import sys
import threading
from collections import defaultdict, OrderedDict
from contextlib import closing
from functools import lru_cache
from pathlib import Path
from core import DEFAULT_RULES, monitor, read_csv, validate_rules

BASE = Path(__file__).resolve().parent
DB = Path(os.getenv("FINORA_DB", str(BASE / "instance" / "workspace.sqlite3")))
MODEL_LOCK = threading.Lock()
MODEL_RESULTS = OrderedDict()
MODEL_RUNNING = set()

def connection():
    DB.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB, timeout=3)
    conn.execute("CREATE TABLE IF NOT EXISTS workspaces (id TEXT PRIMARY KEY, state TEXT NOT NULL)")
    conn.commit()
    return conn

def new_state():
    return {"rows": read_csv((BASE / "data" / "transactions.csv").read_text(encoding="utf-8")),
            "rules": DEFAULT_RULES.copy(), "reviews": {}, "source": "Fictional demo dataset"}

def load_state(identifier):
    with closing(connection()) as conn:
        row = conn.execute("SELECT state FROM workspaces WHERE id=?", (identifier,)).fetchone()
    return json.loads(row[0]) if row else new_state()

def save_state(identifier, state):
    with closing(connection()) as conn, conn:
        conn.execute("INSERT INTO workspaces VALUES (?,?) ON CONFLICT(id) DO UPDATE SET state=excluded.state",
                     (identifier, json.dumps(state)))

def computed(state):
    result = monitor(state["rows"], state["rules"])
    for row in result["transactions"]:
        row["review_status"] = state["reviews"].get(row["transaction_id"], "Pending") if row["reasons"] else "Not flagged"
    result["source"] = state["source"]
    daily = defaultdict(lambda: {"total": 0, "alerts": 0})
    channels = defaultdict(int)
    for row in result["transactions"]:
        day = row["timestamp"][:10]
        daily[day]["total"] += 1
        daily[day]["alerts"] += bool(row["reasons"])
        channels[row["channel"]] += 1
    rows = result["transactions"]
    alerts = result["alerts"]
    result["summary"] = {"total": len(rows), "volume": round(sum(r["amount"] for r in rows), 2),
                         "flagged": len(alerts), "high": sum(r["priority"] == "High" for r in alerts),
                         "pending": sum(r["review_status"] == "Pending" for r in alerts),
                         "invalid": len(result["invalid"]), "days": [{"date": k, **v} for k,v in sorted(daily.items())],
                         "channels": [{"name": k, "count": v} for k,v in sorted(channels.items(), key=lambda p: -p[1])]}
    return result

def digest(obj):
    return hashlib.sha256(json.dumps(obj, sort_keys=True).encode()).hexdigest()

def ml_key(state):
    return digest({"rows": state["rows"], "rules": state["rules"]})

def unavailable(message):
    return {"available": False, "status": "unavailable", "message": message, "count": 0}

def model_worker(key, rows):
    # A native dependency import or fitting hang must never hang Flask.
    try:
        env = os.environ.copy()
        env.update(OMP_NUM_THREADS="1", OPENBLAS_NUM_THREADS="1", MKL_NUM_THREADS="1", NUMEXPR_NUM_THREADS="1")
        # No API key is needed by this isolated process.
        env.pop("GROQ_API_KEY", None)
        process = subprocess.run([sys.executable, str(BASE / "intelligence.py"), "--ml-worker"],
                                 input=json.dumps(rows), capture_output=True, encoding="utf-8",
                                 timeout=180, env=env, cwd=BASE)
        if process.returncode:
            raise RuntimeError("ML worker exited unsuccessfully")
        response = json.loads(process.stdout)
        response["ml"]["status"] = "ready" if response["ml"]["available"] else "unavailable"
    except subprocess.TimeoutExpired:
        response = {"ml": unavailable("ML analysis timed out. Rule monitoring remains available. Click Run monitoring to retry."), "scores": {}}
    except Exception:
        response = {"ml": unavailable("ML analysis could not start. Check numpy, pandas and scikit-learn installation, then rerun monitoring."), "scores": {}}
    with MODEL_LOCK:
        MODEL_RUNNING.discard(key)
        MODEL_RESULTS[key] = response
        while len(MODEL_RESULTS) > 2:
            MODEL_RESULTS.popitem(last=False)

def model_result(state, rows):
    if os.getenv("RENDER") and len(rows)>int(os.getenv("ML_MAX_ROWS","20000")):
        return {"ml":unavailable("Hosted ML limit exceeded. Rules, reports and dashboard cover all rows. Run locally for full ML."),"scores":{}}
    if len(rows) < 20:
        return {"ml": unavailable("At least 20 valid records are needed for anomaly detection."), "scores": {}}
    key = ml_key(state)
    with MODEL_LOCK:
        if key in MODEL_RESULTS:
            MODEL_RESULTS.move_to_end(key)
            return MODEL_RESULTS[key]
        if key not in MODEL_RUNNING and len(MODEL_RUNNING) < 1:
            MODEL_RUNNING.add(key)
            # Only model-required features and fictional record IDs are passed into the local process.
            fields = ("transaction_id", "amount", "recent_count", "recent_failures", "status")
            payload = [{k: r[k] for k in fields} for r in rows]
            threading.Thread(target=model_worker, args=(key, payload), daemon=True).start()
    return {"ml": {"available": False, "status": "pending", "count": 0,
                   "message": "Isolation Forest is analysing the dataset in the background."}, "scores": {}}

def invalidate_model(state):
    with MODEL_LOCK:
        MODEL_RESULTS.pop(ml_key(state), None)

def snapshot(state, include_model=True):
    # Cached rule data is copied before adding changing ML fields.
    result = computed(state)
    response = model_result(state, result["transactions"]) if include_model else {
        "ml": {"available": False, "status": "pending", "count": 0, "message": "ML analysis will start shortly."},
        "scores": {}}
    result["ml"] = response["ml"].copy()
    result["revision"] = digest(state)
    result["ml_key"] = ml_key(state)
    for row in result["transactions"]:
        score = response["scores"].get(row["transaction_id"])
        if score:
            row.update(score)
    return result

def replace_data(state, text, source):
    rows = read_csv(text)
    return {**state, "rows": rows, "source": source, "reviews": {}}

def update_rules(state, data):
    return {**state, "rules": validate_rules(data), "reviews": {}}

def review(state, tx_id, status):
    if status not in ("Pending", "Reviewed"):
        raise ValueError("Invalid review status")
    if tx_id not in {r["transaction_id"] for r in snapshot(state, include_model=False)["alerts"]}:
        raise ValueError("Transaction is not a current rule alert.")
    return {**state, "reviews": {**state["reviews"], tx_id: status}}
