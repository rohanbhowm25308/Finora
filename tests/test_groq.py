import io
import json
import os
import unittest
from unittest.mock import patch
from urllib.error import HTTPError, URLError
from intelligence import analyst
from service import new_state, replace_data, snapshot

class GroqTests(unittest.TestCase):
    def setUp(self):
        csv = "transaction_id,customer_id,timestamp,amount,channel,status\nPRIVATE_TX,PRIVATE_CUSTOMER,2026-12-12T10:00:00,100000,UPI,success\nB,D,2026-12-12T11:00:00,1250,PRIVATE_CHANNEL,failed"
        self.result = snapshot(replace_data(new_state(), csv, "Imported"), include_model=False)

    def test_question_and_aggregate_payload(self):
        response = io.BytesIO(json.dumps({"choices":[{"message":{"content":"There are two valid transactions."}}]}).encode())
        with patch.dict(os.environ, {"GROQ_API_KEY":"fake-test-key"}), patch("intelligence.urlopen", return_value=response) as call:
            answer = analyst(self.result, "Give me CSV details")
        self.assertEqual(call.call_args.args[0].full_url,"https://api.groq.com/openai/v1/chat/completions")
        payload = json.loads(call.call_args.args[0].data)
        message = json.loads(payload["messages"][1]["content"])
        self.assertEqual(message["question"], "Give me CSV details")
        self.assertEqual(message["evidence"]["dataset_summary"]["valid"], 2)
        self.assertNotIn("PRIVATE_", str(message))
        self.assertEqual(answer["diagnostic"]["status"], "connected")

    def test_http_errors_are_specific_without_exposing_provider_text(self):
        for status, code, expected in [(401,"invalid_api_key","HTTP 401"),
                                        (429,"insufficient_quota","HTTP 429 · Quota"),
                                        (429,"rate_limit_exceeded","HTTP 429 · Limit"),
                                        (404,"model_not_found","Model unavailable"),
                                        (503,"server_error","HTTP 503")]:
            error = HTTPError("https://api.groq.com/openai/v1/chat/completions",status,"error",{},io.BytesIO(json.dumps({"error":{"code":code,"message":"PRIVATE_PROVIDER_ERROR"}}).encode()))
            with patch.dict(os.environ, {"GROQ_API_KEY":"fake-test-key"}), patch("intelligence.urlopen",side_effect=error):
                result = analyst(self.result,"CSV details")
            self.assertEqual(result["diagnostic"]["code"],expected)
            self.assertNotIn("PRIVATE_PROVIDER_ERROR",str(result))
            self.assertIn("Total rows: 2", result["answer"])

    def test_network_and_no_key(self):
        with patch.dict(os.environ, {"GROQ_API_KEY":"fake-test-key"}), patch("intelligence.urlopen",side_effect=URLError("private error")):
            result = analyst(self.result,"Hi")
        self.assertEqual(result["diagnostic"]["code"],"Connection error")
        self.assertIn("Hello!",result["answer"])
        self.assertNotIn("private error",str(result))
        with patch.dict(os.environ, {"GROQ_API_KEY":""}):
            details = analyst(self.result,"Give CSV details")
            greeting = analyst(self.result,"hello")
        self.assertEqual(details["diagnostic"]["status"],"not_configured")
        self.assertIn("₹101,250.00",details["answer"])
        self.assertIn("Hello!",greeting["answer"])
        self.assertNotEqual(details["answer"],greeting["answer"])

if __name__ == "__main__":
    unittest.main()
