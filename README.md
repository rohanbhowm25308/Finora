# Finora | Render demo

Push the contents of this folder, including .python-version and render.yaml, to the GitHub repository root. Never commit .env or instance/. In Render select New > Blueprint, connect the repository, review and deploy. Check /healthz and then /.

Manual Web Service alternative: Python, build pip install -r requirements.txt, start gunicorn app:app --bind 0.0.0.0:$PORT --workers 1 --threads 2 --timeout 120. Set a unique random SECRET_KEY and SECURE_COOKIE=1. Health path /healthz.

Public demo: local analyst by default. For Groq add DEMO_PASSWORD and GROQ_API_KEY together in Render Environment, then sign in with username finora and that password. This protects the entire demo. Optional INSTAGRAM_HANDLE. Never use real financial data. No rate limiting; not production ready.
Free demo defaults: 8 MiB per request including overhead and 20,000 data rows. Use data/transactions.csv. For 60,000 rows run locally or increase MAX_CSV_ROWS after provisioning enough RAM. SQLite is temporary on Render Free; export before restarts. Local setup: copy .env.example to .env if needed.

# Finora — Render Edition

**Transaction Monitoring & Fraud Alert System**  
LearnDepth Academy LLP · Python Programming Internship · Problem Statement 07  
Developed as a learning project for Rohan Bhowmik.

Finora is a review-first FinTech dashboard built with HTML, CSS, JavaScript and Python Flask. A standalone Python rules engine identifies transactions requiring manual review; a separate machine-learning and AI layer adds supplementary analysis. A flag is not a confirmed fraud verdict, and the system never blocks a payment.

## Six essential features

| Section | What it does |
|---|---|
| Overview | Valid transaction count, transaction volume, rule alerts, outliers, daily activity and priority distribution |
| Transactions | Import a UTF-8 CSV (local: no fixed cap; hosted: see below), search, filter and view transaction details |
| Review queue | Explicit rule explanations, priority, and manual reviewed/pending workflow |
| Monitoring rules | Configurable amount, rapid-activity window and failed-payment thresholds |
| AI analyst | Isolation Forest outlier detection; bounded read-only agent that selects evidence tools; optional Groq generative narrative |
| Reports | Download transaction, alert queue, customer, rule-summary and invalid-record CSV reports |

## Run in VS Code (Windows)

1. Stop any old Finora server with **Ctrl+C**.
2. Extract the new ZIP into a fresh location. Open the **Finora** folder in VS Code.
3. Copy .env.example to .env. Add a private, valid API key. Revoke and replace any key you have previously shared or exposed. Do not copy an exposed key.
4. In Git Bash, PowerShell, or Command Prompt, run:

```bash
py -m pip install -r requirements.txt
py app.py
```

Open **http://127.0.0.1:5000** and press **Ctrl+F5** once to avoid old cached assets. Use `py` instead of `python` on Windows if the latter points to the Microsoft Store. For macOS/Linux, run `python3 -m pip install -r requirements.txt` and `python3 app.py`.

### V2 loading and interface improvements

- The rules snapshot is embedded by Flask at initial page load. Transaction counts, charts, and navigation no longer wait for ML initialization.
- Isolation Forest runs in an isolated local subprocess with a 180-second time limit. The UI updates when the model finishes. A failed or missing ML package is explained, while rule monitoring remains usable.
- Requests have time limits and visible failure/retry feedback. If the frontend fails to initialize, the loading screen is replaced with a reload message.
- The sidebar is wider on desktop (324–340px at large viewports), with a midnight-blue/cyan theme and subtle in-place 3D-style animations for cards, charts and statistical panels. V2.3 opens directly to the dashboard without welcome or navigation overlays. The cards now enter with more noticeable 3D scale and lift, a soft overshoot, a staggered reveal, and animated chart bars and statistics. System reduced-motion settings are respected.
- If an old instance is still running, stop it before launching the new folder. If the workspace displays an error, check the Flask terminal and retry.

### Voice-enabled AI analyst (V2.1)

The conversation has a larger scrollable message area and a wider desktop layout. Type a question or click **Voice** beside Ask, grant the browser microphone permission, and speak in English (India). The recognized words appear in the editable composer. Click **Stop** or wait for dictation to end, then press **Enter** or **Ask**. Use **Shift+Enter** for a new line. Nothing is submitted automatically by speech recognition. Voice dictation uses the browser's built-in Speech Recognition API, which may use an online speech service and is not supported by every browser/version. When support or permission is unavailable, the app explains the issue; normal typing remains available. No new API key or Python library is required for browser-native voice input.

### Generative AI setup (optional)

Add your own valid API key to the local `.env` file:

```env
GROQ_API_KEY=your_key_here
GROQ_MODEL=llama-3.3-70b-versatile
SECRET_KEY=replace_with_a_long_random_secret
```

The backend calls the Groq Chat Completions API only when a key exists. It transmits the question you type and selected aggregate monitoring evidence, **not** raw CSVs or automatically selected transaction/customer IDs. Do not enter sensitive personal or financial data in the chat. The local agent uses question keywords to select read-only evidence tools, then either requests an LLM-generated narrative or generates a deterministic explanation locally. It is not a free-form autonomous agent. If the API is unavailable, the interface labels the local fallback; use the terminal check for diagnostics. The local fallback can distinguish greetings and CSV-summary questions. Run `py check_groq.py` (or `python check_groq.py` outside Windows) from the project folder to test the configured key and model with a synthetic question. This makes one API request and may incur a small charge. A 401 error means authentication failed, 429 quota indicates exhausted API credits or limits, and a connection error means the server could not reach Groq. Restart Flask after changing .env. Environment variables set outside .env take precedence. API usage may incur charges. Never commit the .env file.

A blank local SECRET_KEY creates a private `instance/session.key` on first launch. For deployment, generate your own value with `py -c "import secrets; print(secrets.token_hex(32))"`.

## Official assignment: standalone Python version

The internship PDF permits pre-OOP Python fundamentals. The official solution is **core.py** and the supplied **data/transactions.csv**. It works with Python's standard library, independently of Flask, ML, AI, SQLite or external services.

```bash
python core.py
python core.py data/transactions.csv --out reports --amount 50000
```

It writes all five CSV reports to `reports/`. The bundled fictional CSV has 343 rows: 340 valid transactions and 3 deliberately invalid/duplicate rows. The default rules flag 18 distinct transactions. The advanced website is a portfolio extension and should be submitted as such only if LearnDepth permits it.

### Rule logic

- High amount: amount strictly greater than the configured threshold (default ₹50,000).
- Rapid activity: current transaction is the third or later transaction for the same customer within the inclusive five-minute lookback.
- Multiple failed payments: current failed transaction is the third or later failed payment for the same customer within the inclusive 30-minute lookback.
- High review priority: two or more rules, or repeated failed payments. Medium: one other rule. No triggered rule: not flagged.
- The engine normalizes offset-aware timestamps to UTC, treats naive timestamps as UTC, orders transactions chronologically (ID breaks ties), and checks each transaction once. The same transaction/rule pair is never duplicated.
- Missing fields, malformed timestamps, invalid amounts, unsupported statuses and duplicate IDs are excluded with explanations.

CSV headers:

```csv
transaction_id,customer_id,timestamp,amount,channel,status
DEMO-1,C-1,2026-12-13T10:00:00,75000,UPI,success
```

Accepted statuses: success, failed, pending. Use ISO-8601 timestamps; timestamps are required for this implementation.

## Architecture

```text
Finora/
├── app.py                # Flask routes and signed browser session
├── core.py               # Standalone assignment rules + CSV reporting
├── service.py            # SQLite persistence, analytics, model orchestration
├── check_groq.py       # Safe API connection test
├── intelligence.py       # Isolation Forest + tool-selecting AI analyst
├── generate_data.py      # Deterministic fictional data generation
├── templates/index.html
├── static/style.css
├── static/app.js
├── data/transactions.csv
├── tests/
├── .env                  # Ready-to-edit blank local configuration
├── .env.example
└── requirements.txt
```

The ML model uses log amount, recent activity count, recent failure count, and failed status. It requires at least 20 valid records. Isolation Forest is unsupervised and configured with 6% expected contamination; scores are **not fraud probabilities**. No model accuracy claim is made because the demo lacks ground-truth fraud labels.

## Test

```bash
py -m unittest discover -s tests -v
```

Tests cover thresholds, time windows, seeded examples, duplicate alerts, malformed records, CSV outputs, ML, review status, configurable rules, agent fallback and Flask API routes. Run the frontend regression check (requires Node.js) from Git Bash: 

```bash
py -c "from service import new_state,snapshot; import json; print(json.dumps(snapshot(new_state(),False)))" > state.json
node tests/test_frontend.js state.json
```
Remove the temporary state.json afterward. V2: 10 Python tests passed, including ML subprocess timeout and crash handling. The Flask test-client test was skipped because Flask could not be installed in the build workspace. The six frontend templates, direct boot without fetch, in-section card transitions, search/detail, review, analyst response UI, editable voice transcription, keyboard submission and microphone/browser error handling passed a dependency-free mocked-DOM test. Physical microphone and live speech service testing must be performed in the user's browser. This is not a live browser test. External generative AI requires an API key. Render Edition adds mocked Groq request and error tests, distinct CSV/greeting fallback, and terminal diagnostics.

## Deployment (optional)

For a private demo using Render: install command `pip install -r requirements.txt`; start command `gunicorn app:app --workers 1 --bind 0.0.0.0:$PORT`. Set a stable random SECRET_KEY, SECURE_COOKIE=1 (HTTPS), and optionally the Groq key. SQLite persists only on the local disk and resets if the host's filesystem is ephemeral. No authentication or rate limits are included; do not expose this student demo to untrusted users or upload real financial data.

## Important

All bundled records are fictional. This is a student project, not a banking fraud detection service. Rule alerts and statistical outliers support manual review only. The AI agent provides informational summaries, not automatic fraud decisions.

Set INSTAGRAM_HANDLE in .env to display your Instagram link. Restart Flask. CSV imports accept UTF-8 comma, semicolon and tab delimiters. Local runs have no fixed upload byte or row cap. Analysis, SQLite storage and browser rendering still use the full dataset, so RAM, disk, browser and server limits apply. Use only trusted local files. ML worker timeout: 180 seconds.
