"""A fake Ollama so the whole pipeline can be tested without a model."""
import hashlib

from mekor.text import tokenize


class FakeOllama:
    chat_model, embed_model = "fake-chat", "fake-embed"

    def __init__(self, up=True):
        self.up = up
        self.last_messages = None

    def is_up(self):
        return self.up

    def models(self):
        return {self.chat_model, self.embed_model}

    def pull(self, model, on_progress=None):
        if on_progress:
            on_progress(1.0)

    def embed(self, texts):
        out = []
        for t in texts:
            v = [0.0] * 64
            for tok in tokenize(t):
                v[int(hashlib.md5(tok.encode()).hexdigest(), 16) % 64] += 1.0
            out.append(v)
        return out

    def chat_stream(self, messages, temperature=0.2):
        self.last_messages = messages
        yield "התשובה מופיעה במקור "
        yield "[1] וגם [2]."

    def chat_json(self, messages, temperature=0.4):
        return {"question": "מה עושה מחסנית?", "options": ["LIFO", "FIFO", "מיון", "גיבוב"],
                "answer": 0, "explanation": "מחסנית פועלת לפי LIFO"}
