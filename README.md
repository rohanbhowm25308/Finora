<div align="center">

# 🛡️ Finora

### Intelligent Transaction Monitoring & Financial Risk Analytics

**Transforming Financial Data into Actionable Intelligence**

An intelligent, full-stack financial analytics platform combining Machine Learning, Generative AI, Data Science, and rule-based monitoring to identify unusual transaction patterns and support informed financial risk assessment.

<br>

![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-000000?style=for-the-badge&logo=flask&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css&logoColor=white)

![Pandas](https://img.shields.io/badge/Pandas-150458?style=for-the-badge&logo=pandas&logoColor=white)
![NumPy](https://img.shields.io/badge/NumPy-013243?style=for-the-badge&logo=numpy&logoColor=white)
![Scikit Learn](https://img.shields.io/badge/Scikit--Learn-F7931E?style=for-the-badge&logo=scikitlearn&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white)
![Groq](https://img.shields.io/badge/Groq-F55036?style=for-the-badge&logoColor=white)
![Render](https://img.shields.io/badge/Render-000000?style=for-the-badge&logo=render&logoColor=white)

<br>

[![Live Demo](https://img.shields.io/badge/🚀_Live_Demo-Visit_Finora-00C896?style=for-the-badge)](https://finora-jsow.onrender.com/)
[![GitHub](https://img.shields.io/badge/GitHub-Source_Code-181717?style=for-the-badge&logo=github)](https://github.com/rohanbhowm25308/Finora)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0077B5?style=for-the-badge&logo=linkedin)](https://www.linkedin.com/in/rohan-bhowmik-b014473a1/)

<br>

**Machine Learning • Generative AI • Financial Analytics • Full-Stack Development**

</div>

---

## 📖 About Finora

Financial transactions generate enormous amounts of data, making manual monitoring increasingly complex and time-consuming. Identifying unusual payment behaviour, repeated transaction failures, and suspicious financial activities requires more than traditional spreadsheet analysis.

**Finora** is an intelligent financial transaction monitoring platform designed to address these challenges through automated data processing, configurable monitoring rules, machine learning-based anomaly detection, and AI-powered analytical assistance.

The platform transforms raw financial datasets into meaningful insights through an interactive dashboard, enabling users to investigate transaction patterns, prioritize potential risks, and generate analytical reports.

Developed as part of my **Python Programming Internship at LearnDepth**, Finora demonstrates the practical integration of three major technical domains:

- Artificial Intelligence & Machine Learning
- Data Science & Data Analytics
- Full-Stack Web Development

---

## 🌐 Live Demonstration

🔗 **Website:** https://finora-jsow.onrender.com/

💻 **GitHub:** https://github.com/rohanbhowm25308/Finora

> The application is deployed on Render. The free hosting instance may require some time to start after a period of inactivity.

---

##  Problem Statement

Traditional financial monitoring systems often face challenges such as:

- Difficulty analysing large transaction datasets manually.
- Identifying unusual financial patterns.
- Detecting repeated failed payment attempts.
- Monitoring rapid transaction activity.
- Managing high volumes of transaction alerts.
- Converting complex financial information into understandable insights.
- Maintaining data quality while processing financial records.

Finora addresses these challenges by combining automated monitoring, statistical analysis, machine learning, and generative AI within a unified application.

---

## ✨ Key Features

###  01. Intelligent Analytics Dashboard

A centralized financial monitoring dashboard that provides a comprehensive overview of transaction activity.

- Total transaction statistics
- Transaction volume analysis
- High-priority risk indicators
- Pending review statistics
- Interactive data visualizations
- Transaction activity trends
- Dynamic risk distribution

---

###  02. Transaction Management

An efficient transaction processing and exploration system designed to simplify financial data analysis.

- CSV dataset importing
- Automatic column recognition
- Multiple CSV format support
- Transaction searching and filtering
- Individual transaction inspection
- Duplicate record identification
- Pagination and data validation
- Large dataset processing

---

###  03. Intelligent Risk Review Queue

A dedicated workspace for investigating transactions that trigger monitoring rules.

- High-priority transaction identification
- Medium-priority transaction identification
- Detailed risk explanations
- Transaction review management
- Mark as Reviewed functionality
- Reopen Review functionality
- Dynamic pending review counts
- Human-in-the-loop decision-making

Finora supports human investigation rather than automatically blocking transactions or declaring them fraudulent.

---

###  04. Configurable Monitoring Rules

Users can customize transaction monitoring thresholds according to their analytical requirements.

| Monitoring Rule | Description | Default Configuration |
|---|---|---|
| High-Value Transaction | Identifies transactions exceeding a monetary threshold | Above ₹50,000 |
| Rapid Transaction Activity | Identifies multiple transactions within a short period | 3 transactions in 5 minutes |
| Multiple Failed Payments | Identifies repeated unsuccessful payment attempts | 3 failures in 30 minutes |

Additional capabilities:

- Customizable financial thresholds
- Adjustable transaction time windows
- Automatic rule re-evaluation
- Before-and-after statistical comparisons
- Newly flagged transaction identification
- Risk priority change analysis
- Default configuration restoration

---

###  05. AI-Powered Financial Analyst

Finora integrates Generative AI through the Groq API to provide natural-language explanations of financial monitoring results.

Users can interact with the financial analyst using text or supported browser-based voice input.

#### Capabilities

- Financial dataset summarization
- Transaction risk explanations
- Customer alert pattern analysis
- Machine learning anomaly interpretation
- Data quality assessment
- Natural-language interaction
- Voice-to-text input
- Local analytical fallback

#### Example Questions

> Summarize my uploaded CSV dataset.

> How many transactions require immediate review?

> Explain the machine learning anomalies detected in this dataset.

> Which monitoring rules are triggered most frequently?

> What are the data quality issues in my uploaded file?

> Explain the overall financial risk distribution.

The AI analyst uses selected aggregate monitoring evidence to generate contextual responses rather than relying solely on generic answers.

---

###  06. Automated Reports & Analytics

Generate and download structured analytical reports directly from the application.

| Report | Purpose |
|---|---|
| Transaction Report | Complete validated transaction records |
| Review Queue Report | Flagged transactions with risk explanations |
| Customer Summary | Customer-level alert statistics |
| Triggered Rules Report | Frequency of monitoring rule violations |
| Invalid Record Report | Invalid, duplicate and incomplete transaction records |

Additional visual analytics include:

- Customer risk distribution
- High and medium-priority alert percentages
- Payment channel distribution
- Transaction validation statistics
- Dynamic analytical progress bars

---

##  Artificial Intelligence & Machine Learning

Finora combines multiple analytical approaches to improve transaction monitoring and interpretation.

### Machine Learning — Isolation Forest

The application uses the Isolation Forest algorithm for unsupervised anomaly detection.

Unlike traditional supervised classification models, Isolation Forest can identify unusual observations without requiring a labelled fraud dataset.

| Parameter | Configuration |
|---|---|
| Algorithm | Isolation Forest |
| Learning Type | Unsupervised Machine Learning |
| Library | Scikit-learn |
| Number of Estimators | 100 |
| Contamination | 0.06 |
| Random State | 42 |
| Minimum Valid Records | 20 |

#### Input Features

- Log-transformed transaction amount
- Recent transaction frequency
- Recent failed payment frequency
- Payment failure indicator

#### Machine Learning Workflow

    Raw Transaction Data
            │
            ▼
    Data Cleaning & Validation
            │
            ▼
    Feature Engineering
            │
            ▼
    Isolation Forest Model
            │
            ▼
    Anomaly Score Generation
            │
            ▼
    Statistical Outlier Identification
            │
            ▼
    Dashboard & Human Review

Machine learning results complement the rule-based monitoring system without overriding its official risk priorities.

> Anomaly scores represent statistical unusualness and are not confirmed fraud probabilities.

---

##  Generative AI & Tool-Based Agent Architecture

Finora implements a bounded, tool-based analytical agent that selects relevant analytical functions according to the user's question.

| Analytical Tool | Responsibility |
|---|---|
| Rule Monitor | Analyses triggered rules and transaction priorities |
| Customer Analytics | Evaluates customer-level alert patterns |
| Dataset Analytics | Calculates transaction statistics and distributions |
| Validation Agent | Identifies invalid records and data quality issues |
| Anomaly Agent | Retrieves machine learning results and availability |

### AI Processing Workflow

    User Question / Voice Input
                │
                ▼
       Intent Identification
                │
                ▼
     Analytical Tool Selection
                │
                ▼
      Monitoring Data Analysis
                │
                ▼
       Aggregate Evidence
                │
                ▼
          Groq LLM API
                │
                ▼
    Contextual Financial Insights

The current agent uses deterministic intent-based tool selection combined with optional LLM-generated explanations.

If the external AI service is unavailable, Finora continues to provide rule-based local analytical responses.

---

##  System Architecture

    ┌─────────────────────────────────────────────┐
    │                USER INTERFACE               │
    │          HTML5 • CSS3 • JavaScript          │
    │      Dashboard • Reports • AI Analyst       │
    └──────────────────────┬──────────────────────┘
                           │
                           ▼
    ┌─────────────────────────────────────────────┐
    │              FLASK BACKEND                  │
    │       REST APIs • Session Management        │
    │       CSV Processing • Business Logic       │
    └──────────────────────┬──────────────────────┘
                           │
              ┌────────────┼────────────┐
              ▼            ▼            ▼
       ┌────────────┐ ┌──────────┐ ┌────────────┐
       │ Rule-Based │ │ Machine  │ │ Generative │
       │ Monitoring │ │ Learning │ │     AI     │
       │   Engine   │ │  Model   │ │  Groq API  │
       └──────┬─────┘ └────┬─────┘ └─────┬──────┘
              │            │             │
              └────────────┼─────────────┘
                           ▼
    ┌─────────────────────────────────────────────┐
    │           DATA & ANALYTICS LAYER            │
    │        Pandas • NumPy • SQLite • CSV        │
    └──────────────────────┬──────────────────────┘
                           │
                           ▼
    ┌─────────────────────────────────────────────┐
    │          INSIGHTS & RISK REPORTING          │
    │    Alerts • Statistics • Exportable CSVs   │
    └─────────────────────────────────────────────┘

---

##  Technology Stack

| Category | Technologies |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Backend | Python, Flask |
| Machine Learning | Scikit-learn, Isolation Forest |
| Generative AI | Groq API, Llama 3.3 70B Versatile |
| Data Science | Pandas, NumPy |
| Database | SQLite |
| Data Processing | Python CSV Module |
| Voice Recognition | Web Speech API |
| API Architecture | REST APIs |
| Environment Management | Python Dotenv |
| Production Server | Gunicorn |
| Version Control | Git, GitHub |
| Cloud Deployment | Render |
| Development Environment | Visual Studio Code |

---

##  Dataset Testing & Performance

Finora has been tested locally using multiple synthetic financial transaction datasets.

| Dataset | Total Records | Valid Records | Invalid Records | Rule Alerts |
|---|---:|---:|---:|---:|
| Demo Transactions | 343 | 340 | 3 | 18 |
| Retail Transactions | 1,200 | 1,200 | 0 | 17 |
| Financial Payments | 60,000 | 60,000 | 0 | 892 |

### Large Dataset Analysis

The 60,000-record synthetic payments dataset produced the following monitoring results under the default rules:

| Metric | Result |
|---|---:|
| Total Transactions | 60,000 |
| Valid Transactions | 60,000 |
| Flagged Transactions | 892 |
| High-Priority Alerts | 300 |
| Medium-Priority Alerts | 592 |
| High-Value Rule Triggers | 595 |
| Rapid Activity Rule Triggers | 300 |
| Failed Payment Rule Triggers | 300 |
| Invalid Records | 0 |

Individual transactions may trigger multiple monitoring rules.

These results demonstrate the application's data processing and monitoring capabilities. They do not represent measured fraud detection accuracy.

---

##  Installation & Local Setup

### 1. Clone the Repository

    git clone https://github.com/rohanbhowm25308/Finora.git

### 2. Navigate to the Project Directory

    cd Finora

### 3. Create a Virtual Environment

    python -m venv .venv

### 4. Activate the Virtual Environment

**Windows PowerShell**

    .venv\\Scripts\\Activate.ps1

**Windows Git Bash**

    source .venv/Scripts/activate

**Linux / macOS**

    source .venv/bin/activate

### 5. Install Dependencies

    pip install -r requirements.txt

### 6. Configure Environment Variables

Create a `.env` file in the root directory using `.env.example` as a reference.

    GROQ_API_KEY=your_groq_api_key
    GROQ_MODEL=llama-3.3-70b-versatile
    SECRET_KEY=your_secret_key
    PORT=5000
    SECURE_COOKIE=0

Generate a secure Flask secret key using:

    python -c "import secrets; print(secrets.token_hex(32))"

Obtain a Groq API key from:

https://console.groq.com/keys

The application can also operate in local analytical mode without a Groq API key.

### 7. Test Groq Connectivity

    python check_groq.py

### 8. Run the Application

    python app.py

For Windows systems using the Python launcher:

    py app.py

### 9. Open the Application

    http://127.0.0.1:5000

---

##  Supported CSV Format

Finora supports financial transaction datasets containing the following essential fields.

| Column | Description | Example |
|---|---|---|
| transaction_id | Unique transaction identifier | TX-10001 |
| customer_id | Unique customer identifier | CUST-001 |
| timestamp | Transaction date and time | 2026-12-13T10:30:00 |
| amount | Transaction amount | 25000 |
| channel | Payment method | UPI |
| status | Transaction status | success |

### Sample CSV Dataset

    transaction_id,customer_id,timestamp,amount,channel,status
    TX-10001,CUST-001,2026-12-13T10:30:00,25000,UPI,success
    TX-10002,CUST-002,2026-12-13T10:32:00,75000,NEFT,success
    TX-10003,CUST-003,2026-12-13T10:35:00,15000,Wallet,failed
    TX-10004,CUST-001,2026-12-13T10:36:00,12500,Card,pending
    TX-10005,CUST-004,2026-12-13T10:40:00,98000,IMPS,success

### Supported Data Variations

- UTF-8 and BOM-marked UTF-16 encoding
- Comma-separated CSV files
- Semicolon-separated CSV files
- Tab-separated datasets
- Pipe-separated datasets
- Common alternative column names
- Multiple date and timestamp formats
- INR currency formatting
- Additional non-essential columns

### Data Validation

The application identifies:

- Missing required values
- Duplicate transaction identifiers
- Invalid transaction amounts
- Invalid timestamps
- Unsupported payment statuses
- Incomplete transaction records

Invalid records are excluded from monitoring and made available through a downloadable validation report.

---

##  API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Load application dashboard |
| GET | `/healthz` | Application health check |
| GET | `/api/state` | Retrieve workspace data |
| POST | `/api/import` | Import financial CSV dataset |
| POST | `/api/run` | Execute transaction monitoring |
| POST | `/api/reset` | Restore demonstration dataset |
| POST | `/api/rules` | Update monitoring thresholds |
| POST | `/api/review` | Update transaction review status |
| POST | `/api/analyst` | Generate financial insights |
| GET | `/api/report/<name>` | Download analytical reports |

---

##  Cloud Deployment

Finora is configured for deployment on Render using Gunicorn.

| Configuration | Value |
|---|---|
| Service Type | Web Service |
| Runtime | Python |
| Framework | Flask |
| Hosting Platform | Render |
| Branch | main |
| Health Check | /healthz |

### Build Command

    pip install -r requirements.txt

### Start Command

    gunicorn app:app --bind 0.0.0.0:$PORT --workers 1 --threads 2 --timeout 120

### Environment Variables

| Variable | Description |
|---|---|
| GROQ_API_KEY | Generative AI API credential |
| GROQ_MODEL | Configured language model |
| SECRET_KEY | Flask session security |
| SECURE_COOKIE | Enable secure cookies for HTTPS |
| MAX_UPLOAD_MB | Maximum upload request size |
| MAX_CSV_ROWS | Maximum CSV record count |
| ML_MAX_ROWS | Hosted machine learning processing threshold |
| OPENBLAS_NUM_THREADS | Numerical processing resource management |

The public deployment is configured for a maximum of 100,000 CSV rows and 32 MB upload requests by default. Actual processing capacity depends on available server resources.

To conserve hosted resources, Isolation Forest processing is limited to 20,000 records by default. Larger supported datasets continue to receive rule-based analysis and reporting.

---

##  Security & Privacy

Finora incorporates several security-conscious development practices:

- Environment-based API key management
- Server-side API communication
- Session-based workspace separation
- Secure cookie configuration
- CSV input validation
- Controlled public chatbot usage
- Aggregate evidence-based AI analysis
- Git exclusion of sensitive configuration files

The Groq integration sends the user's question and selected aggregate statistics rather than automatically transmitting complete transaction datasets.

**Important:** This application is an educational and portfolio demonstration. Use synthetic or anonymized transaction datasets only. Do not upload confidential banking information, payment credentials or sensitive customer data.

---

##  Testing

Run the Python test suite using:

    python -m unittest discover -s tests -v

The application includes tests covering:

- Transaction validation
- Monitoring rule execution
- Duplicate transaction detection
- CSV importing and reporting
- Risk classification
- Review status management
- Machine learning availability
- API error handling
- Local AI fallback
- Flask API routes
- Frontend interactions

### Development Testing Summary

| Test Category | Status |
|---|---|
| Python Unit and Integration Tests | ✅ 14 Passed |
| CSV Import Testing | ✅ Passed |
| 60,000-Record Dataset Import | ✅ Passed Locally |
| Report Generation | ✅ Passed |
| Review Status Updates | ✅ Passed |
| Simulated Frontend Regression Tests | ✅ Passed |
| Mocked Generative AI Integration | ✅ Passed |

---

## 💡 What Makes Finora Different?

Unlike a conventional financial dashboard that only displays transaction statistics, Finora combines multiple analytical approaches into a single interactive platform.

- **Rule-Based Intelligence:** Transparent and configurable financial monitoring.
- **Machine Learning:** Unsupervised identification of unusual transaction patterns.
- **Generative AI:** Contextual explanations of financial insights.
- **Data Engineering:** Flexible CSV ingestion and validation.
- **Human-in-the-Loop:** Review-driven decision support.
- **Full-Stack Integration:** Connected frontend, backend, database and analytical services.

The objective is not simply to identify unusual transactions but to help users understand why those transactions deserve further investigation.

---

## 👨‍💻 Developer

### Rohan Bhowmik

**Aspiring AI/ML Engineer | Data Science Enthusiast | Full-Stack Developer**

B.Tech in Computer Science & Engineering  

Passionate about developing intelligent applications that combine artificial intelligence, machine learning, data science and modern web technologies to solve meaningful real-world problems.

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Rohan_Bhowmik-0077B5?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/rohan-bhowmik-b014473a1/)
[![GitHub](https://img.shields.io/badge/GitHub-rohanbhowm25308-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/rohanbhowm25308)

---

##  Contributions

Feedback, suggestions and improvements are welcome.

1. Fork the repository.
2. Create a new feature branch.
3. Implement and test your changes.
4. Commit your changes.
5. Submit a pull request.

---

## ⚠️ Disclaimer

Finora is an educational financial analytics and transaction monitoring project. It is not a certified banking security system, regulated financial advisory service or production-grade fraud prevention platform.

All generated alerts and machine learning predictions require appropriate human investigation.

---

<div align="center">

## ⭐ Support Finora

If you find this project interesting or useful, consider giving the repository a star!

**Built with Python, Machine Learning, Generative AI and a passion for innovation.**

### Finora — Turning Transactions into Intelligence.

**Designed & Developed by Rohan Bhowmik**

</div>
