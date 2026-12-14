"""Run after installing requirements. Uses Flask's real test client."""
import unittest
import io
import tempfile
from pathlib import Path
from unittest.mock import patch

try:
    from app import app
    import service
except ModuleNotFoundError as error:
    if error.name != "flask":
        raise
    app = None

@unittest.skipIf(app is None, "Flask is not installed")
class FlaskTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.db_patch = patch.object(service, "DB", Path(self.temp.name)/"test.sqlite")
        self.db_patch.start()
        app.config["TESTING"] = True
        self.client = app.test_client()

    def tearDown(self):
        self.db_patch.stop()
        self.temp.cleanup()

    def test_all_routes_and_session_separation(self):
        page = self.client.get("/")
        self.assertEqual(page.status_code, 200)
        self.assertIn(b'id="initialState"', page.data)
        self.assertNotIn(b'id="launchOverlay"', page.data)
        self.assertNotIn(b'id="sectionPopup"', page.data)
        self.assertIn(b'"total": 340', page.data)
        state = self.client.get("/api/state").get_json()
        self.assertEqual(state["summary"]["total"], 340)
        first = state["alerts"][0]["transaction_id"]
        state = self.client.post("/api/review", json={"transaction_id":first,"status":"Reviewed"}).get_json()
        self.assertEqual(state["summary"]["pending"], 17)
        self.assertEqual(app.test_client().get("/api/state").get_json()["summary"]["pending"],18)
        state = self.client.post("/api/rules",json={"amount_threshold":60000}).get_json()
        self.assertEqual(state["rules"]["amount_threshold"],60000)
        self.assertEqual(self.client.get("/api/report/alerts").status_code,200)
        self.assertEqual(self.client.post("/api/run").status_code,200)
        with patch.dict("os.environ",{"GROQ_API_KEY":""}):
            r = self.client.post("/api/analyst",json={"question":"Summarize alerts"})
        self.assertEqual(r.status_code,200)
        self.assertIn("Local agent",r.get_json()["mode"])
        data = b"transaction_id,customer_id,timestamp,amount,channel,status\nTEST,C,2026-12-13T10:00:00,100000,UPI,success\n"
        state = self.client.post("/api/import",data={"file":(io.BytesIO(data),"test.csv")},content_type="multipart/form-data").get_json()
        self.assertEqual(state["summary"]["total"],1)
        self.assertEqual(self.client.post("/api/reset").get_json()["summary"]["total"],340)
        self.assertEqual(self.client.post("/api/rules",json={"repeat_count":1}).status_code,400)

if __name__=="__main__":
    unittest.main()
