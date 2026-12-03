"""Local HTTP server (standard library only). Answers are streamed with Server-Sent Events."""
import json
import mimetypes
import re
import threading
import urllib.parse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from . import config
from .ollama import OllamaError
from .rag import Engine

ROUTES = []


def route(method, pattern):
    def deco(fn):
        ROUTES.append((method, re.compile(f"^{pattern}$"), fn))
        return fn
    return deco


class HttpError(Exception):
    def __init__(self, code, message):
        super().__init__(message)
        self.code = code


def make_handler(engine: Engine, web_dir: Path = config.WEB_DIR):
    class Handler(BaseHTTPRequestHandler):
        server_version = "Mekor/1.0"

        def log_message(self, *args):
            pass

        def _send(self, code, body: bytes, ctype="application/json; charset=utf-8", extra=None):
            self.send_response(code)
            self.send_header("Content-Type", ctype)
            self.send_header("Content-Length", str(len(body)))
            self.send_header("X-Content-Type-Options", "nosniff")
            for k, v in (extra or {}).items():
                self.send_header(k, v)
            self.end_headers()
            self.wfile.write(body)

        def json(self, data, code=200):
            self._send(code, json.dumps(data, ensure_ascii=False).encode())

        def body(self):
            n = int(self.headers.get("Content-Length") or 0)
            if n > config.MAX_UPLOAD_MB * 1024 * 1024:
                raise HttpError(413, f"הקובץ גדול מ-{config.MAX_UPLOAD_MB}MB")
            return self.rfile.read(n) if n else b""

        def body_json(self):
            try:
                return json.loads(self.body() or b"{}")
            except json.JSONDecodeError:
                raise HttpError(400, "בקשה לא תקינה")

        def sse(self, events):
            self.send_response(200)
            self.send_header("Content-Type", "text/event-stream; charset=utf-8")
            self.send_header("Cache-Control", "no-cache")
            self.end_headers()
            try:
                for ev in events:
                    self.wfile.write(f"data: {json.dumps(ev, ensure_ascii=False)}\n\n".encode())
                    self.wfile.flush()
            except (BrokenPipeError, ConnectionResetError):
                pass  # the user pressed stop

        def static(self, rel):
            path = (web_dir / (rel or "index.html")).resolve()
            if web_dir.resolve() not in path.parents or not path.is_file():
                raise HttpError(404, "לא נמצא")
            ctype = mimetypes.guess_type(path.name)[0] or "application/octet-stream"
            if ctype.startswith("text/") or ctype.endswith("javascript"):
                ctype += "; charset=utf-8"
            self._send(200, path.read_bytes(), ctype, {"Cache-Control": "no-cache"})

        def dispatch(self, method):
            parsed = urllib.parse.urlparse(self.path)
            self.query = urllib.parse.parse_qs(parsed.query)
            try:
                if method == "GET" and not parsed.path.startswith("/api/"):
                    return self.static(parsed.path.lstrip("/"))
                for m, rx, fn in ROUTES:
                    match = rx.match(parsed.path)
                    if m == method and match:
                        return fn(self, engine, *match.groups())
                raise HttpError(404, "לא נמצא")
            except HttpError as e:
                self.json({"error": str(e)}, e.code)
            except (ValueError, OllamaError) as e:
                self.json({"error": str(e)}, 400)

        def do_GET(self):
            self.dispatch("GET")

        def do_POST(self):
            self.dispatch("POST")

        def do_PATCH(self):
            self.dispatch("PATCH")

        def do_DELETE(self):
            self.dispatch("DELETE")

    return Handler


def need_course(engine, cid):
    course = engine.store.course(int(cid))
    if not course:
        raise HttpError(404, "הקורס לא נמצא")
    return course


@route("GET", "/api/status")
def status(h, engine):
    h.json(engine.status())


@route("POST", "/api/setup")
def setup(h, engine):
    if not engine.llm.is_up():
        raise HttpError(503, "Ollama לא פועל. פותחים את Ollama ומנסים שוב")
    engine.start_setup()
    h.json({"ok": True})


@route("GET", "/api/courses")
def courses(h, engine):
    h.json(engine.store.courses())


@route("POST", "/api/courses")
def add_course(h, engine):
    name = str(h.body_json().get("name", "")).strip()[:80]
    if not name:
        raise HttpError(400, "צריך לתת שם לקורס")
    h.json({"id": engine.store.add_course(name), "name": name}, 201)


@route("PATCH", r"/api/courses/(\d+)")
def rename_course(h, engine, cid):
    need_course(engine, cid)
    name = str(h.body_json().get("name", "")).strip()[:80]
    if not name:
        raise HttpError(400, "צריך לתת שם לקורס")
    engine.store.rename_course(int(cid), name)
    h.json({"ok": True})


@route("DELETE", r"/api/courses/(\d+)")
def delete_course(h, engine, cid):
    need_course(engine, cid)
    engine.delete_course(int(cid))
    h.json({"ok": True})


@route("GET", r"/api/courses/(\d+)/documents")
def documents(h, engine, cid):
    need_course(engine, cid)
    h.json(engine.store.documents(int(cid)))


@route("POST", r"/api/courses/(\d+)/upload")
def upload(h, engine, cid):
    need_course(engine, cid)
    name = (h.query.get("name") or [""])[0]
    data = h.body()
    if not name or not data:
        raise HttpError(400, "לא התקבל קובץ")
    h.json({"id": engine.add_file(int(cid), name, data)}, 201)


@route("POST", r"/api/documents/(\d+)/retry")
def retry(h, engine, did):
    if not engine.store.document(int(did)):
        raise HttpError(404, "הקובץ לא נמצא")
    engine.ingest_async(int(did))
    h.json({"ok": True})


@route("DELETE", r"/api/documents/(\d+)")
def delete_document(h, engine, did):
    engine.delete_document(int(did))
    h.json({"ok": True})


@route("GET", r"/api/documents/(\d+)/file")
def original_file(h, engine, did):
    doc = engine.store.document(int(did))
    if not doc or not Path(doc["path"]).is_file():
        raise HttpError(404, "הקובץ לא נמצא")
    ctype = mimetypes.guess_type(doc["name"])[0] or "application/octet-stream"
    disp = "inline" if doc["ext"] == ".pdf" else "attachment"
    fname = urllib.parse.quote(doc["name"])
    h._send(200, Path(doc["path"]).read_bytes(), ctype,
            {"Content-Disposition": f"{disp}; filename*=UTF-8''{fname}"})


@route("GET", r"/api/chunks/(\d+)")
def chunk(h, engine, chid):
    c = engine.store.chunk(int(chid))
    if not c:
        raise HttpError(404, "המקור לא נמצא")
    h.json(c)


@route("POST", "/api/ask")
def ask(h, engine):
    body = h.body_json()
    cid = need_course(engine, body.get("course_id", 0))["id"]
    question = str(body.get("question", "")).strip()[:2000]
    if not question:
        raise HttpError(400, "צריך לכתוב שאלה")
    history = body.get("history") if isinstance(body.get("history"), list) else []
    h.sse(engine.answer(cid, question, history))


@route("POST", "/api/search")
def search_only(h, engine):
    body = h.body_json()
    cid = need_course(engine, body.get("course_id", 0))["id"]
    mode = body.get("mode", "hybrid")
    if mode not in ("hybrid", "keyword", "vector"):
        raise HttpError(400, "מצב חיפוש לא מוכר")
    hits, _ = engine.retrieve(cid, str(body.get("query", "")), int(body.get("k", 6)), mode)
    h.json(hits)


@route("POST", "/api/quiz")
def quiz(h, engine):
    body = h.body_json()
    cid = need_course(engine, body.get("course_id", 0))["id"]
    count = max(1, min(10, int(body.get("count", 5))))
    doc_id = body.get("doc_id")
    h.json(engine.quiz(cid, count, int(doc_id) if doc_id else None))


def serve(engine: Engine | None = None, host=config.HOST, port=config.PORT, block=True):
    engine = engine or Engine()
    httpd = ThreadingHTTPServer((host, port), make_handler(engine))
    httpd.daemon_threads = True
    if block:
        httpd.serve_forever()
    else:
        threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd
