"""End to end: real HTTP server, real SQLite, fake model."""
import json
import tempfile
import time
import unittest
import urllib.parse
import urllib.request
from pathlib import Path

from mekor.rag import Engine
from mekor.server import serve
from mekor.store import Store
from tests.fakes import FakeOllama

NOTES = """# מחסנית
מחסנית היא מבנה נתונים שפועל לפי עיקרון LIFO: האיבר האחרון שנכנס הוא הראשון שיוצא.
הפעולות העיקריות הן push ו-pop, וכל אחת מהן לוקחת O(1).
# תור
תור פועל לפי עיקרון FIFO. מכניסים בסוף ומוציאים מההתחלה. משתמשים בו בסריקת BFS בגרף.
"""


class ServerTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        tmp = Path(tempfile.mkdtemp())
        cls.engine = Engine(Store(tmp / "t.db"), FakeOllama(), tmp / "files")
        cls.httpd = serve(cls.engine, port=0, block=False)
        cls.base = f"http://127.0.0.1:{cls.httpd.server_address[1]}"

    @classmethod
    def tearDownClass(cls):
        cls.httpd.shutdown()

    def call(self, method, path, body=None, raw=None):
        data = raw if raw is not None else (json.dumps(body).encode() if body is not None else None)
        req = urllib.request.Request(self.base + path, data=data, method=method)
        try:
            with urllib.request.urlopen(req) as r:
                text = r.read().decode()
                return r.status, (json.loads(text) if "json" in r.headers["Content-Type"] else text)
        except urllib.error.HTTPError as e:
            return e.code, json.loads(e.read())

    def make_course_with_notes(self):
        _, c = self.call("POST", "/api/courses", {"name": "מבני נתונים"})
        name = urllib.parse.quote("סיכום.md")
        _, d = self.call("POST", f"/api/courses/{c['id']}/upload?name={name}", raw=NOTES.encode())
        for _ in range(50):
            docs = self.call("GET", f"/api/courses/{c['id']}/documents")[1]
            if docs[0]["status"] != "processing":
                break
            time.sleep(0.05)
        self.assertEqual(docs[0]["status"], "ready", docs[0])
        return c["id"]

    def test_full_flow_ask_with_sources(self):
        cid = self.make_course_with_notes()
        status, stream = self.call("POST", "/api/ask", {"course_id": cid, "question": "מה זה מחסנית?"})
        self.assertEqual(status, 200)
        events = [json.loads(l[6:]) for l in stream.splitlines() if l.startswith("data: ")]
        self.assertEqual(events[0]["type"], "sources")
        self.assertIn("LIFO", events[0]["sources"][0]["text"])
        self.assertEqual(events[0]["sources"][0]["unit"], "קטע")
        n = len(events[0]["sources"])
        self.assertEqual(events[-1]["type"], "done")
        self.assertEqual(events[-1]["cited"], [i for i in (1, 2) if i <= n])

    def test_quiz_has_source(self):
        cid = self.make_course_with_notes()
        status, qs = self.call("POST", "/api/quiz", {"course_id": cid, "count": 2})
        self.assertEqual(status, 200)
        self.assertEqual(qs[0]["source"]["doc_name"], "סיכום.md")

    def test_unsupported_file_rejected(self):
        _, c = self.call("POST", "/api/courses", {"name": "x"})
        status, err = self.call("POST", f"/api/courses/{c['id']}/upload?name=a.exe", raw=b"x")
        self.assertEqual(status, 400)
        self.assertIn("לא נתמך", err["error"])

    def test_empty_course_explains(self):
        _, c = self.call("POST", "/api/courses", {"name": "ריק"})
        _, stream = self.call("POST", "/api/ask", {"course_id": c["id"], "question": "שאלה"})
        self.assertIn("error", stream)

    def test_static_path_traversal_blocked(self):
        status, _ = self.call("GET", "/../mekor/config.py")
        self.assertEqual(status, 404)

    def test_delete_course(self):
        _, c = self.call("POST", "/api/courses", {"name": "למחיקה"})
        self.assertEqual(self.call("DELETE", f"/api/courses/{c['id']}")[0], 200)
        self.assertEqual(self.call("GET", f"/api/courses/{c['id']}/documents")[0], 404)


if __name__ == "__main__":
    unittest.main()
