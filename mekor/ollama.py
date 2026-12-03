"""Tiny Ollama client on top of urllib (no extra dependency)."""
import json
import urllib.error
import urllib.request

from . import config


class OllamaError(Exception):
    pass


class Ollama:
    def __init__(self, url: str = config.OLLAMA_URL, chat_model: str = config.CHAT_MODEL,
                 embed_model: str = config.EMBED_MODEL):
        self.url, self.chat_model, self.embed_model = url, chat_model, embed_model

    def _req(self, path, body=None, timeout=600):
        data = json.dumps(body).encode() if body is not None else None
        req = urllib.request.Request(self.url + path, data=data,
                                     headers={"Content-Type": "application/json"})
        try:
            return urllib.request.urlopen(req, timeout=timeout)
        except urllib.error.HTTPError as e:
            raise OllamaError(e.read().decode(errors="replace")[:300]) from e
        except (urllib.error.URLError, OSError) as e:
            raise OllamaError("Ollama לא פועל") from e

    def is_up(self) -> bool:
        try:
            with self._req("/api/tags", timeout=3):
                return True
        except OllamaError:
            return False

    def models(self) -> set[str]:
        with self._req("/api/tags", timeout=5) as r:
            names = {m["name"] for m in json.load(r).get("models", [])}
        return names | {n.removesuffix(":latest") for n in names}

    def pull(self, model: str, on_progress=None):
        with self._req("/api/pull", {"model": model, "stream": True}, timeout=None) as r:
            for line in r:
                msg = json.loads(line)
                if "error" in msg:
                    raise OllamaError(msg["error"])
                if on_progress and msg.get("total"):
                    on_progress(msg.get("completed", 0) / msg["total"])

    def embed(self, texts: list[str]) -> list[list[float]]:
        with self._req("/api/embed", {"model": self.embed_model, "input": texts}) as r:
            return json.load(r)["embeddings"]

    def chat_stream(self, messages, temperature=0.2):
        body = {"model": self.chat_model, "messages": messages, "stream": True,
                "options": {"temperature": temperature}}
        with self._req("/api/chat", body) as r:
            for line in r:
                msg = json.loads(line)
                if "error" in msg:
                    raise OllamaError(msg["error"])
                piece = msg.get("message", {}).get("content")
                if piece:
                    yield piece
                if msg.get("done"):
                    break

    def chat_json(self, messages, temperature=0.4) -> dict:
        body = {"model": self.chat_model, "messages": messages, "stream": False,
                "format": "json", "options": {"temperature": temperature}}
        with self._req("/api/chat", body) as r:
            content = json.load(r)["message"]["content"]
        try:
            return json.loads(content)
        except json.JSONDecodeError as e:
            raise OllamaError("המודל החזיר תשובה לא תקינה") from e
