"""SQLite storage for courses, documents and chunks (embeddings kept as float32 blobs)."""
import json
import sqlite3
import threading
import time
from array import array
from pathlib import Path

SCHEMA = """
CREATE TABLE IF NOT EXISTS courses(
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, created REAL NOT NULL);
CREATE TABLE IF NOT EXISTS documents(
  id INTEGER PRIMARY KEY, course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  name TEXT NOT NULL, ext TEXT NOT NULL, path TEXT NOT NULL, pages INTEGER DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'processing', progress REAL DEFAULT 0, error TEXT,
  created REAL NOT NULL);
CREATE TABLE IF NOT EXISTS chunks(
  id INTEGER PRIMARY KEY, doc_id INTEGER NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  page INTEGER NOT NULL, text TEXT NOT NULL, tokens TEXT NOT NULL, embedding BLOB);
CREATE INDEX IF NOT EXISTS chunks_doc ON chunks(doc_id);
"""


def to_blob(vec):
    return array("f", vec).tobytes() if vec is not None else None


def from_blob(blob):
    if blob is None:
        return None
    a = array("f")
    a.frombytes(blob)
    return a


class Store:
    def __init__(self, path: Path):
        path.parent.mkdir(parents=True, exist_ok=True)
        self.db = sqlite3.connect(str(path), check_same_thread=False)
        self.db.row_factory = sqlite3.Row
        self.db.execute("PRAGMA foreign_keys=ON")
        self.db.executescript(SCHEMA)
        self.lock = threading.RLock()
        self.version = 0  # bumped on every change, lets the search index know it is stale
        # documents left half processed by a crash are marked as failed
        self.db.execute("UPDATE documents SET status='error', error='העיבוד נקטע, כדאי להעלות שוב' "
                        "WHERE status='processing'")
        self.db.commit()

    def _run(self, sql, args=(), change=False):
        with self.lock:
            cur = self.db.execute(sql, args)
            if change:
                self.db.commit()
                self.version += 1
            return cur

    # courses
    def courses(self):
        rows = self._run("""SELECT c.id, c.name, COUNT(d.id) AS docs FROM courses c
                            LEFT JOIN documents d ON d.course_id=c.id GROUP BY c.id ORDER BY c.created""")
        return [dict(r) for r in rows]

    def add_course(self, name):
        return self._run("INSERT INTO courses(name, created) VALUES(?,?)", (name, time.time()), True).lastrowid

    def rename_course(self, cid, name):
        self._run("UPDATE courses SET name=? WHERE id=?", (name, cid), True)

    def delete_course(self, cid):
        paths = [r["path"] for r in self._run("SELECT path FROM documents WHERE course_id=?", (cid,))]
        self._run("DELETE FROM courses WHERE id=?", (cid,), True)
        return paths

    def course(self, cid):
        r = self._run("SELECT * FROM courses WHERE id=?", (cid,)).fetchone()
        return dict(r) if r else None

    # documents
    def documents(self, cid):
        rows = self._run("""SELECT id, name, ext, pages, status, progress, error FROM documents
                            WHERE course_id=? ORDER BY created DESC""", (cid,))
        return [dict(r) for r in rows]

    def document(self, did):
        r = self._run("SELECT * FROM documents WHERE id=?", (did,)).fetchone()
        return dict(r) if r else None

    def add_document(self, cid, name, ext, path):
        return self._run("INSERT INTO documents(course_id,name,ext,path,created) VALUES(?,?,?,?,?)",
                         (cid, name, ext, str(path), time.time()), True).lastrowid

    def set_doc(self, did, **fields):
        cols = ", ".join(f"{k}=?" for k in fields)
        self._run(f"UPDATE documents SET {cols} WHERE id=?", (*fields.values(), did),
                  change="status" in fields)

    def delete_document(self, did):
        doc = self.document(did)
        self._run("DELETE FROM documents WHERE id=?", (did,), True)
        return doc

    # chunks
    def add_chunks(self, did, rows):
        """rows: (page, text, tokens, embedding or None)"""
        with self.lock:
            self.db.executemany("INSERT INTO chunks(doc_id,page,text,tokens,embedding) VALUES(?,?,?,?,?)",
                                [(did, p, t, json.dumps(tok, ensure_ascii=False), to_blob(e))
                                 for p, t, tok, e in rows])
            self.db.commit()

    def course_chunks(self, cid):
        rows = self._run("""SELECT ch.id, ch.doc_id, ch.page, ch.text, ch.tokens, ch.embedding,
                            d.name AS doc_name, d.ext FROM chunks ch JOIN documents d ON d.id=ch.doc_id
                            WHERE d.course_id=? AND d.status='ready' ORDER BY ch.id""", (cid,))
        return [{**dict(r), "tokens": json.loads(r["tokens"]), "embedding": from_blob(r["embedding"])}
                for r in rows]

    def chunk(self, chid):
        r = self._run("""SELECT ch.id, ch.doc_id, ch.page, ch.text, d.name AS doc_name, d.ext
                         FROM chunks ch JOIN documents d ON d.id=ch.doc_id WHERE ch.id=?""", (chid,)).fetchone()
        return dict(r) if r else None
