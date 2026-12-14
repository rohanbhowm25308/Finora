"""LearnDepth PS07: standalone monitoring engine (Python standard library only)."""
import os
import re
from collections import deque
import csv
import io
import math
from datetime import datetime, timedelta, timezone
from pathlib import Path

FIELDS = ["transaction_id", "customer_id", "timestamp", "amount", "channel", "status"]
DEFAULT_RULES = {"amount_threshold": 50000, "repeat_count": 3, "repeat_minutes": 5,
                 "failed_count": 3, "failed_minutes": 30}
RULE_LABELS = {"HIGH_AMOUNT": "High-value transaction", "REPEAT": "Rapid transactions",
               "FAILED": "Repeated failed payments"}

def validate_rules(values):
    result = {}
    for key, default in DEFAULT_RULES.items():
        try:
            number = float(values.get(key, default))
            if not math.isfinite(number) or number <= 0:
                raise ValueError()
            if key != "amount_threshold" and (number != int(number) or number > 1440):
                raise ValueError()
            if key.endswith("_count") and number < 2:
                raise ValueError()
            result[key] = number if key == "amount_threshold" else int(number)
        except (ValueError, TypeError, OverflowError):
            raise ValueError(f"Invalid setting: {key.replace('_', ' ')}")
    return result

def parse_date(value):
    try:
        dt = datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError:
        for form in ("%d/%m/%Y","%d-%m-%Y","%Y/%m/%d","%d %b %Y"):
            for end in (""," %H:%M"," %H:%M:%S"," %I:%M %p"):
                try:
                    return datetime.strptime(value,form+end)
                except ValueError:
                    pass
        raise ValueError("Unsupported date")
    return dt.astimezone(timezone.utc).replace(tzinfo=None) if dt.tzinfo else dt

ALIASES = [
 "transactionid txnid txid paymentid transactionnumber transactionno txnno referenceid referenceno referencenumber utr orderid id",
 "customerid userid clientid custid accountid accountnumber accountno payerid customer",
 "timestamp datetime transactiondate transactiondatetime transactiontimestamp txndate txntime paymentdate paymentdatetime createdat date",
 "amount transactionamount txnamount paymentamount amountinr amountpayable value totalamount amt inramount",
 "channel paymentchannel paymentmethod paymentmode mode method paymenttype transactionchannel",
 "status paymentstatus transactionstatus txnstatus result outcome"
]
STATUS = {k:v for v,words in [('success','success successful succeeded completed paid approved settled'),('failed','failed failure declined rejected unsuccessful'),('pending','pending processing initiated')] for k in words.split()}

def read_csv(content):
    return list(iter_csv(content,int(os.getenv("MAX_CSV_ROWS","100000" if os.getenv("RENDER") else "0"))))

def iter_csv(content,limit=0):
    stream=io.StringIO(content.lstrip("\ufeff")) if isinstance(content,str) else content
    header=stream.readline()
    while header and not header.strip():
        header=stream.readline()
    if header.strip().lower().startswith('sep='):
        header=stream.readline()
    sep=max([",",";","\t","|"],key=header.count)
    try:
        names=[re.sub('[^a-z0-9]','',v.lower()) for v in next(csv.reader([header],delimiter=sep,strict=True))]
        mapping={}
        for key,aliases in zip(FIELDS,ALIASES):
            for name in aliases.split():
                if name in names:
                    if names.count(name)>1: raise ValueError("Duplicate column: "+key)
                    mapping[key]=names.index(name)
                    break
        missing=[k for k in FIELDS if k not in mapping]
        if missing: raise ValueError("Missing columns: "+", ".join(missing)+". Check the CSV header. Required: "+", ".join(FIELDS))
        count=0
        time_idx=names.index("time") if "time" in names else None
        for values in csv.reader(stream,delimiter=sep,strict=True):
            if not values: continue
            if limit and count>=limit: raise ValueError(f"Limit: {limit:,} rows. Split the CSV or run locally.")
            row={k:values[i].strip() if i<len(values) else "" for k,i in mapping.items()}
            if len(values)>len(names): raise ValueError(f"Extra fields in record {count+1}. Quote amounts containing commas.")
            if time_idx is not None and time_idx<len(values) and ':' not in row['timestamp']:
                row['timestamp']+=' '+values[names.index('time')].strip()
            amount=re.sub(r'^(?:₹|INR|Rs\.?)\s*','',row['amount'],flags=re.I)
            if re.fullmatch(r'\d{1,3}(?:,\d{2})*,\d{3}(?:\.\d+)?',amount): amount=amount.replace(',','')
            row['amount']=amount
            status=row['status'].lower()
            row['status']=STATUS.get(status,status)
            count+=1
            yield row
        if not count: raise ValueError("The uploaded CSV is empty.")
    except csv.Error as error:
        raise ValueError("Malformed CSV: "+str(error)) from error

def monitor(raw_rows, rules=None):
    rules = validate_rules(rules or DEFAULT_RULES)
    checked, invalid, seen = [], [], set()
    for line, raw in enumerate(raw_rows, start=2):
        row = {key: str(raw.get(key) or "").strip() for key in FIELDS}
        errors = []
        for key in FIELDS:
            if not row[key]:
                errors.append("Missing " + key)
        if any(len(row[k]) > 120 for k in FIELDS):
            errors.append("Field exceeds 120 characters")
        try:
            amount = float(row["amount"])
            if not math.isfinite(amount) or not 0.01 <= amount <= 1e12:
                raise ValueError()
        except (ValueError, OverflowError):
            errors.append("Invalid positive amount")
        try:
            timestamp = parse_date(row["timestamp"])
        except (ValueError, OverflowError):
            errors.append("Invalid ISO timestamp")
        if row["status"].lower() not in ("success", "failed", "pending"):
            errors.append("Status must be success, failed or pending")
        if row["transaction_id"] in seen:
            errors.append("Duplicate transaction ID")
        if errors:
            invalid.append({"line": line, "transaction_id": row["transaction_id"], "errors": "; ".join(errors)})
            continue
        seen.add(row["transaction_id"])
        checked.append({**row, "amount": round(amount, 2), "timestamp": timestamp.isoformat(timespec="seconds"),
                        "status": row["status"].lower()})
    checked.sort(key=lambda r: (r["timestamp"], r["transaction_id"]))
    histories, failures, counts, customers = {}, {}, {key: 0 for key in RULE_LABELS}, {}
    for row in checked:
        t = parse_date(row["timestamp"])
        customer = row["customer_id"]
        history = histories.setdefault(customer, deque())
        failed = failures.setdefault(customer, deque())
        for queue,minutes in ((history,rules["repeat_minutes"]),(failed,rules["failed_minutes"])):
            cutoff=timedelta(minutes=minutes)
            while queue and t-queue[0]>cutoff: queue.popleft()
        history.append(t)
        if row["status"] == "failed":
            failed.append(t)
        reasons = {}
        if row["amount"] > rules["amount_threshold"]:
            reasons["HIGH_AMOUNT"] = f"Amount ₹{row['amount']:,.2f} exceeds ₹{rules['amount_threshold']:,.2f}."
        if len(history) >= rules["repeat_count"]:
            reasons["REPEAT"] = f"{len(history)} transactions in the last {rules['repeat_minutes']} minutes."
        if row["status"] == "failed" and len(failed) >= rules["failed_count"]:
            reasons["FAILED"] = f"{len(failed)} failed payments in the last {rules['failed_minutes']} minutes."
        priority = "High" if len(reasons) >= 2 or "FAILED" in reasons else "Medium" if reasons else "None"
        row.update(reasons=reasons, priority=priority, recent_count=len(history), recent_failures=len(failed))
        if reasons:
            customers[customer] = customers.get(customer, 0) + 1
        for key in reasons:
            counts[key] += 1
    checked.reverse()
    alerts = [r for r in checked if r["reasons"]]
    alerts.sort(key=lambda r: r["priority"] != "High")
    return {"transactions": checked, "alerts": alerts, "invalid": invalid,
            "rule_counts": counts, "customer_counts": sorted(
                [{"customer_id": k, "alerts": v} for k, v in customers.items()],
                key=lambda r: (-r["alerts"], r["customer_id"])),
            "rules": rules}

def csv_safe(value):
    if isinstance(value, str) and value.lstrip().startswith(("=", "+", "-", "@", "\t", "\r")):
        return "'" + value
    return value

def csv_output(result, report):
    if report in ("alerts", "transactions"):
        fields = FIELDS + ["priority", "alert_reasons"]
        if report == "alerts":
            fields += ["review_status"]
        rows = [{**r, "review_status": r.get("review_status", "Pending"), "alert_reasons": " | ".join(r["reasons"].values())}
                for r in result[report]]
    elif report == "customers":
        fields, rows = ["customer_id", "alerts"], result["customer_counts"]
    elif report == "rules":
        fields = ["rule", "triggers"]
        rows = [{"rule": RULE_LABELS[key], "triggers": n} for key, n in result["rule_counts"].items()]
    elif report == "invalid":
        fields, rows = ["line", "transaction_id", "errors"], result["invalid"]
    else:
        raise ValueError("Unknown report")
    buffer = io.StringIO()
    writer = csv.DictWriter(buffer, fieldnames=fields)
    writer.writeheader()
    for row in rows:
        writer.writerow({k: csv_safe(row.get(k, "")) for k in fields})
    return buffer.getvalue()

if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description="Standalone PS07 rules-based monitor")
    parser.add_argument("csv", nargs="?", default=str(Path(__file__).parent / "data" / "transactions.csv"))
    parser.add_argument("--out", default="reports")
    parser.add_argument("--amount", type=float, default=DEFAULT_RULES["amount_threshold"])
    args = parser.parse_args()
    rules = {**DEFAULT_RULES, "amount_threshold": args.amount}
    result = monitor(read_csv(Path(args.csv).read_text(encoding="utf-8-sig")), rules)
    output = Path(args.out)
    output.mkdir(parents=True, exist_ok=True)
    for name in ["transactions", "alerts", "customers", "rules", "invalid"]:
        (output / f"{name}.csv").write_text(csv_output(result, name), encoding="utf-8")
    print(f"Valid: {len(result['transactions'])} | Alerts: {len(result['alerts'])} | Invalid: {len(result['invalid'])}")
    print(f"Reports saved to {output.resolve()}")
