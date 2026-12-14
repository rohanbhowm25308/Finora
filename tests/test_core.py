import unittest
import time
from core import monitor, read_csv, csv_output, DEFAULT_RULES, validate_rules
from service import new_state, snapshot, replace_data, review, update_rules
from intelligence import analyst

def tx(id, customer="C-1", minute=0, amount=100, status="success", timestamp=None):
    return dict(transaction_id=id, customer_id=customer,
                timestamp=timestamp or f"2026-12-13T10:{minute:02}:00", amount=str(amount),
                channel="UPI", status=status)

class CoreTests(unittest.TestCase):
    def test_seeded_rule_cases(self):
        rows=[tx("normal","N",amount=50000), tx("high","H",amount=50001),
              tx("r1","R",0),tx("r2","R",1),tx("r3","R",5),
              tx("f1","F",0,status="failed"),tx("f2","F",10,status="failed"),tx("f3","F",20,status="failed")]
        result=monitor(rows)
        by_id={r["transaction_id"]:r for r in result["transactions"]}
        self.assertEqual(by_id["normal"]["reasons"],{})
        self.assertEqual(set(by_id["high"]["reasons"]),{"HIGH_AMOUNT"})
        self.assertEqual(set(by_id["r3"]["reasons"]),{"REPEAT"})
        self.assertEqual(set(by_id["f3"]["reasons"]),{"FAILED"})
        self.assertEqual(by_id["f3"]["priority"],"High")
        self.assertEqual(len(result["alerts"]),3)

    def test_combined_and_dedup(self):
        rows=[tx("a",minute=0),tx("b",minute=1),tx("c",minute=2,amount=100000),tx("c",minute=2,amount=100000)]
        result=monitor(rows)
        self.assertEqual(len(result["alerts"]),1)
        self.assertEqual(len(result["invalid"]),1)
        self.assertEqual(len(result["alerts"][0]["reasons"]),2)
        self.assertEqual(result["alerts"][0]["priority"],"High")

    def test_invalid_inputs(self):
        rows=[tx("bad",amount="nan"),tx("missing",customer=""),tx("invalid-time",timestamp="bad"), tx("negative",amount=-1)]
        r=monitor(rows)
        self.assertEqual(len(r["invalid"]),4)
        self.assertFalse(r["transactions"])
        with self.assertRaises(ValueError): validate_rules({"repeat_count":1})
        with self.assertRaises(ValueError): read_csv("bad,header\nfoo,bar")

    def test_sample_and_exports(self):
        result=snapshot(new_state())
        self.assertGreaterEqual(len(result["transactions"]),100)
        self.assertEqual(len(result["invalid"]),3)
        self.assertEqual(len(result["alerts"]),18)
        for report in ["transactions","alerts","customers","rules","invalid"]:
            self.assertIn("\n",csv_output(result,report))
        deadline=time.monotonic()+35
        while result["ml"]["status"]=="pending" and time.monotonic()<deadline:
            time.sleep(.2)
            result=snapshot(new_state())
        self.assertTrue(result["ml"]["available"], result["ml"]["message"])
        self.assertGreater(result["ml"]["count"],0)

    def test_review_and_rules(self):
        s=new_state(); first=snapshot(s)["alerts"][0]["transaction_id"]
        reviewed=review(s,first,"Reviewed")
        self.assertEqual(snapshot(reviewed)["summary"]["pending"],17)
        changed=update_rules(reviewed,{**DEFAULT_RULES,"amount_threshold":1})
        self.assertFalse(changed["reviews"])
        self.assertGreater(snapshot(changed)["summary"]["flagged"],18)
        with self.assertRaises(ValueError): review(s,"not-present","Reviewed")

    def test_import_and_agent(self):
        state=replace_data(new_state(),"transaction_id,customer_id,timestamp,amount,channel,status\nA,C,2026-12-12T10:00:00,100000,UPI,success","Imported")
        r=snapshot(state)
        self.assertEqual(r["summary"]["flagged"],1)
        self.assertFalse(r["ml"]["available"])
        from unittest.mock import patch
        with patch.dict("os.environ",{"GROQ_API_KEY":""}):
            response=analyst(r,"Summarize overall risk and quality")
        self.assertIn("Local agent",response["mode"])
        self.assertIn("1 matched",response["answer"])
        self.assertGreaterEqual(len(response["steps"]),2)
        self.assertNotIn("customer_id",str(response["facts"]))

if __name__=="__main__":
    unittest.main()
