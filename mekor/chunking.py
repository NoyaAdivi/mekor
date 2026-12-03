"""Split pages into overlapping chunks. A chunk never crosses a page, so every citation is exact."""
import re
from dataclasses import dataclass

from . import config

PIECE = re.compile(r"[^.!?;\n]*(?:[.!?;]+[ \t]*|\n+|$)")


@dataclass
class Chunk:
    page: int
    text: str


def split_page(text: str, size: int, overlap: int) -> list[str]:
    text = re.sub(r"[ \t]+", " ", text).strip()
    if len(text) <= size:
        return [text] if text else []
    sentences = [s for s in PIECE.findall(text) if s.strip()]
    parts, cur = [], ""
    for s in sentences:
        while len(s) > size:  # a single giant "sentence"
            if cur:
                parts.append(cur)
                cur = ""
            parts.append(s[:size])
            s = s[size - overlap:]
        if len(cur) + len(s) > size and cur.strip():
            parts.append(cur.strip())
            cur = cur[-overlap:].split(" ", 1)[-1] if overlap else ""
        cur += s
    if cur.strip():
        parts.append(cur.strip())
    return parts


def chunk_pages(pages: list[tuple[int, str]], size: int = config.CHUNK_CHARS,
                overlap: int = config.CHUNK_OVERLAP) -> list[Chunk]:
    out = []
    for page_no, text in pages:
        for part in split_page(text, size, overlap):
            if len(part) >= 15:
                out.append(Chunk(page_no, part))
    return out
