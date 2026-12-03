"""The engine: ingestion, grounded answers with citations, and practice quizzes."""
import random
import re
import threading
import uuid
from pathlib import Path

from . import config
from .chunking import chunk_pages
from .ollama import Ollama, OllamaError
from .parsing import UNIT, ParseError, parse
from .retrieval import CourseIndex, search
from .store import Store
from .text import tokenize

NOT_FOUND = "לא מצאתי את זה בחומרים של הקורס. כדאי לנסח את השאלה אחרת או להעלות עוד חומר."

SYSTEM = """את/ה עוזר/ת לימוד. עונים רק לפי המקורות שמופיעים למטה, ולא מהידע הכללי.
כללים:
1. אחרי כל טענה מוסיפים הפניה למקור בסוגריים מרובעים, למשל [1] או [2][3].
2. אם התשובה לא מופיעה במקורות, כותבים בדיוק: "{nf}"
3. עונים בשפה של השאלה, בצורה ברורה ותמציתית. אפשר רשימה כשזה עוזר.
4. לא ממציאים מספרי עמודים או מקורות שלא קיימים."""

QUIZ_PROMPT = """על סמך הקטע הבא מחומר הקורס, כתבו שאלה אמריקאית אחת בעברית שבודקת הבנה (לא שינון של מילה).
החזירו JSON בלבד במבנה:
{{"question": "...", "options": ["...", "...", "...", "..."], "answer": 0, "explanation": "..."}}
answer הוא האינדקס (0 עד 3) של התשובה הנכונה. ההסבר קצר ומבוסס על הקטע.

הקטע:
{text}"""

CITE = re.compile(r"\[(\d+)\]")


def unit_of(ext):
    return UNIT.get(ext, "עמוד")


def format_sources(hits):
    return "\n\n".join(f"[{n}] ({h['doc_name']}, {unit_of(h['ext'])} {h['page']})\n{h['text']}"
                       for n, h in enumerate(hits, 1))


def build_messages(question, hits, history=()):
    msgs = [{"role": "system", "content": SYSTEM.format(nf=NOT_FOUND)}]
    for turn in list(history)[-4:]:
        if turn.get("role") in ("user", "assistant") and isinstance(turn.get("content"), str):
            msgs.append({"role": turn["role"], "content": turn["content"][:2000]})
    msgs.append({"role": "user", "content": f"מקורות:\n{format_sources(hits)}\n\nשאלה: {question}"})
    return msgs


def cited_numbers(answer: str, n_sources: int) -> list[int]:
    seen = []
    for m in CITE.findall(answer):
        n = int(m)
        if 1 <= n <= n_sources and n not in seen:
            seen.append(n)
    return seen


def valid_question(q) -> bool:
    return (isinstance(q, dict) and isinstance(q.get("question"), str) and q["question"].strip()
            and isinstance(q.get("options"), list) and len(q["options"]) == 4
            and all(isinstance(o, str) and o.strip() for o in q["options"])
            and len(set(q["options"])) == 4
            and isinstance(q.get("answer"), int) and 0 <= q["answer"] < 4)


def public_hit(h):
    return {k: h[k] for k in ("chunk_id", "doc_id", "doc_name", "ext", "page", "text",
                              "keyword_rank", "vector_rank")} | {"unit": unit_of(h["ext"])}


class Engine:
    def __init__(self, store: Store | None = None, llm: Ollama | None = None,
                 files_dir: Path = config.FILES_DIR):
        self.store = store or Store(config.DB_PATH)
        self.llm = llm or Ollama()
        self.files_dir = files_dir
        self.files_dir.mkdir(parents=True, exist_ok=True)
        self._indexes: dict[int, tuple[int, CourseIndex]] = {}
        self.setup = {"running": False, "model": None, "progress": 0.0, "error": None}

    # setup
    def status(self):
        up = self.llm.is_up()
        have = self.llm.models() if up else set()
        return {"ollama": up, "chat_model": self.llm.chat_model, "embed_model": self.llm.embed_model,
                "chat_ready": self.llm.chat_model in have, "embed_ready": self.llm.embed_model in have,
                "setup": self.setup}

    def start_setup(self):
        if self.setup["running"]:
            return
        self.setup.update(running=True, error=None, progress=0.0)

        def work():
            try:
                have = self.llm.models()
                for m in (self.llm.embed_model, self.llm.chat_model):
                    if m not in have:
                        self.setup.update(model=m, progress=0.0)
                        self.llm.pull(m, lambda p: self.setup.update(progress=round(p, 3)))
            except OllamaError as e:
                self.setup["error"] = str(e)
            finally:
                self.setup.update(running=False, model=None)
        threading.Thread(target=work, daemon=True).start()

    # ingestion
    def add_file(self, course_id, filename, data: bytes):
        ext = Path(filename).suffix.lower()
        if ext not in config.SUPPORTED:
            raise ValueError("סוג קובץ לא נתמך. אפשר להעלות PDF, PPTX, DOCX, TXT או MD")
        path = self.files_dir / f"{uuid.uuid4().hex}{ext}"
        path.write_bytes(data)
        did = self.store.add_document(course_id, Path(filename).name, ext, path)
        self.ingest_async(did)
        return did

    def ingest_async(self, did):
        self.store.set_doc(did, status="processing", progress=0, error=None)
        threading.Thread(target=self.ingest, args=(did,), daemon=True).start()

    def ingest(self, did):
        doc = self.store.document(did)
        try:
            self.store._run("DELETE FROM chunks WHERE doc_id=?", (did,), True)
            pages = parse(Path(doc["path"]))
            chunks = chunk_pages(pages)
            if not chunks:
                raise ParseError("לא נמצא טקסט בקובץ (אולי זה קובץ סרוק?)")
            rows, batch = [], 16
            for i in range(0, len(chunks), batch):
                part = chunks[i:i + batch]
                vecs = self.llm.embed([c.text for c in part])
                rows += [(c.page, c.text, tokenize(c.text), v) for c, v in zip(part, vecs)]
                self.store.set_doc(did, progress=round(min(1.0, (i + batch) / len(chunks)), 3))
            self.store.add_chunks(did, rows)
            self.store.set_doc(did, status="ready", progress=1, pages=len(pages), error=None)
        except (ParseError, OllamaError) as e:
            self.store.set_doc(did, status="error", error=str(e))
        except Exception as e:  # never leave a document stuck in "processing"
            self.store.set_doc(did, status="error", error=f"שגיאה לא צפויה: {e}")

    def delete_document(self, did):
        doc = self.store.delete_document(did)
        if doc:
            Path(doc["path"]).unlink(missing_ok=True)

    def delete_course(self, cid):
        for p in self.store.delete_course(cid):
            Path(p).unlink(missing_ok=True)

    # search
    def index(self, cid) -> CourseIndex:
        cached = self._indexes.get(cid)
        if cached and cached[0] == self.store.version:
            return cached[1]
        idx = CourseIndex(self.store.course_chunks(cid))
        self._indexes[cid] = (self.store.version, idx)
        return idx

    def retrieve(self, cid, query, k=config.TOP_K, mode="hybrid"):
        idx = self.index(cid)
        qvec = None
        if idx.has_vectors and mode != "keyword":
            try:
                qvec = self.llm.embed([query])[0]
            except OllamaError:
                qvec = None  # fall back to keywords only
        return search(idx, query, qvec, k, mode), idx

    def answer(self, cid, question, history=()):
        """Yields events: sources, token, done, error."""
        prev = [t["content"] for t in history if t.get("role") == "user"]
        query = f"{prev[-1]} {question}" if prev and len(question) < 40 else question
        hits, idx = self.retrieve(cid, query)
        if not idx.chunks:
            yield {"type": "error", "message": "עוד אין חומרים מוכנים בקורס הזה. מעלים קובץ ומחכים שיסיים לעבור עיבוד."}
            return
        if not hits or (not idx.has_vectors and hits[0]["bm25"] < config.MIN_BM25_FOR_ANSWER):
            yield {"type": "sources", "sources": []}
            yield {"type": "token", "text": NOT_FOUND}
            yield {"type": "done", "cited": []}
            return
        yield {"type": "sources", "sources": [public_hit(h) for h in hits]}
        full = []
        try:
            for piece in self.llm.chat_stream(build_messages(question, hits, history)):
                full.append(piece)
                yield {"type": "token", "text": piece}
        except OllamaError as e:
            yield {"type": "error", "message": f"המודל לא זמין: {e}"}
            return
        yield {"type": "done", "cited": cited_numbers("".join(full), len(hits))}

    def quiz(self, cid, count=5, doc_id=None):
        chunks = [c for c in self.index(cid).chunks if doc_id in (None, c["doc_id"])]
        rich = [c for c in chunks if len(c["text"]) > 250] or chunks
        if not rich:
            raise ValueError("עוד אין חומרים מוכנים לתרגול")
        picked = random.sample(rich, min(count, len(rich)))
        out = []
        for c in picked:
            try:
                q = self.llm.chat_json([{"role": "user", "content": QUIZ_PROMPT.format(text=c["text"])}])
            except OllamaError:
                continue
            if valid_question(q):
                out.append({**{k: q[k] for k in ("question", "options", "answer")},
                            "explanation": str(q.get("explanation", "")),
                            "source": {"chunk_id": c["id"], "doc_id": c["doc_id"], "doc_name": c["doc_name"],
                                       "page": c["page"], "unit": unit_of(c["ext"]), "ext": c["ext"]}})
        if not out:
            raise OllamaError("המודל לא הצליח לייצר שאלות. כדאי לנסות שוב")
        return out

