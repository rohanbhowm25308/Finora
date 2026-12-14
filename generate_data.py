"""Deterministic fictional demo data with explicit seeded rule triggers."""
import csv
import random
from datetime import datetime, timedelta
from pathlib import Path

def generate():
    rng = random.Random(27)
    start = datetime(2026, 12, 7, 8)
    rows = []
    for day in range(7):
        for n in range(36 + day * 2):
            time = start + timedelta(days=day, minutes=n * 16 + rng.randint(0, 8))
            rows.append([f"TX-{10001+len(rows)}", f"C-{101+n%32}", time.isoformat(), rng.randint(120, 18500),
                         rng.choice(["UPI", "Card", "Net banking", "Wallet"]), "success" if rng.random() > .12 else "failed"])
    for day in range(7):
        for i in range(3):
            time = start + timedelta(days=day, hours=10, minutes=i)
            rows.append([f"TX-{10001+len(rows)}", f"C-{201+day}", time.isoformat(), [1400, 1600, 92000][i], "UPI", "success"])
        for i in range(3):
            time = start + timedelta(days=day, hours=12, minutes=i*3)
            rows.append([f"TX-{10001+len(rows)}", f"C-{301+day}", time.isoformat(), 6800, "Card", "failed"])
        if day % 2 == 0:
            rows.append([f"TX-{10001+len(rows)}", f"C-{401+day}", (start+timedelta(days=day, hours=13)).isoformat(), 125000, "Net banking", "success"])
    rows += [["TX-BAD1", "C-900", "not-a-date", 100, "UPI", "success"],
             ["TX-BAD2", "", start.isoformat(), -200, "Card", "success"],
             [rows[0][0], *rows[0][1:]]]
    path = Path(__file__).parent / "data" / "transactions.csv"
    with path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow(["transaction_id","customer_id","timestamp","amount","channel","status"])
        writer.writerows(rows)
    print(f"Wrote {len(rows)} fictional rows to {path}")
if __name__ == "__main__":
    generate()
