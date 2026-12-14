"""Regression tests for the initial-loading issue."""
import json
import subprocess
import time
import unittest
from unittest.mock import patch
import service

class ReliabilityTests(unittest.TestCase):
    def test_rules_snapshot_without_scientific_dependencies(self):
        # If ML has not started, valid transaction data is still complete and JSON-safe.
        with patch("service.model_result", return_value={
            "ml":{"available":False,"status":"pending","count":0,"message":"Analysing"},
            "scores":{}
        }):
            result=service.snapshot(service.new_state())
        self.assertEqual(result["summary"]["total"],340)
        self.assertEqual(result["summary"]["flagged"],18)
        self.assertEqual(result["ml"]["status"],"pending")
        self.assertEqual(len(result["transactions"]),340)
        json.dumps(result)

    def test_worker_timeout_does_not_block_rule_monitoring(self):
        key="test-timeout"
        with patch("service.subprocess.run",side_effect=subprocess.TimeoutExpired("worker",30)):
            service.model_worker(key,[])
        self.assertEqual(service.MODEL_RESULTS[key]["ml"]["status"],"unavailable")
        self.assertIn("timed out",service.MODEL_RESULTS[key]["ml"]["message"])
        self.assertEqual(service.snapshot(service.new_state(),include_model=False)["summary"]["total"],340)

    def test_worker_crash_falls_back(self):
        key="test-crash"
        with patch("service.subprocess.run",return_value=subprocess.CompletedProcess(["worker"],1,"","dependency error")):
            service.model_worker(key,[])
        self.assertEqual(service.MODEL_RESULTS[key]["ml"]["status"],"unavailable")

    def test_model_key_changes_when_rules_change_not_when_review_changes(self):
        state=service.new_state()
        new=service.review(state,service.snapshot(state,include_model=False)["alerts"][0]["transaction_id"],"Reviewed")
        self.assertEqual(service.ml_key(state),service.ml_key(new))
        changed=service.update_rules(state,{**state["rules"],"amount_threshold":10000})
        self.assertNotEqual(service.ml_key(state),service.ml_key(changed))

if __name__=="__main__":
    unittest.main()
