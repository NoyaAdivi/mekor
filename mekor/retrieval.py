"""Hybrid search: BM25 keywords + embedding similarity, merged with Reciprocal Rank Fusion."""
import math

from . import config
from .bm25 import BM25
from .text import tokenize

try:
    import numpy as np
except ImportError:  # works without numpy, just slower
    np = None


def _unit(v):
    n = math.sqrt(sum(x * x for x in v)) or 1.0
    return [x / n for x in v]


class CourseIndex:
    def __init__(self, chunks: list[dict]):
        self.chunks = chunks
        self.bm25 = BM25([c["tokens"] for c in chunks])
        vecs = [c["embedding"] for c in chunks]
        self.has_vectors = bool(chunks) and all(v is not None for v in vecs)
        self.matrix = None
        if self.has_vectors:
            if np is not None:
                m = np.array([list(v) for v in vecs], dtype=np.float32)
                m /= np.linalg.norm(m, axis=1, keepdims=True) + 1e-9
                self.matrix = m
            else:
                self.matrix = [_unit(v) for v in vecs]

    def keyword_ranking(self, query: str) -> list[tuple[int, float]]:
        s = self.bm25.scores(tokenize(query))
        return sorted(s.items(), key=lambda x: -x[1])

    def vector_ranking(self, qvec) -> list[tuple[int, float]]:
        if not self.has_vectors or qvec is None:
            return []
        if np is not None:
            q = np.asarray(qvec, dtype=np.float32)
            q /= np.linalg.norm(q) + 1e-9
            sims = self.matrix @ q
            order = np.argsort(-sims)
            return [(int(i), float(sims[i])) for i in order]
        q = _unit(qvec)
        sims = [(i, sum(a * b for a, b in zip(row, q))) for i, row in enumerate(self.matrix)]
        return sorted(sims, key=lambda x: -x[1])


def rrf(rankings: list[list[int]], k: int = config.RRF_K) -> dict[int, float]:
    fused: dict[int, float] = {}
    for ranking in rankings:
        for rank, idx in enumerate(ranking):
            fused[idx] = fused.get(idx, 0.0) + 1.0 / (k + rank + 1)
    return fused


def search(index: CourseIndex, query: str, qvec=None, k: int = config.TOP_K,
           mode: str = "hybrid", depth: int = 50) -> list[dict]:
    kw = index.keyword_ranking(query)[:depth] if mode in ("hybrid", "keyword") else []
    vec = index.vector_ranking(qvec)[:depth] if mode in ("hybrid", "vector") else []
    kw_rank = {i: r for r, (i, _) in enumerate(kw)}
    vec_rank = {i: r for r, (i, _) in enumerate(vec)}
    fused = rrf([[i for i, _ in kw], [i for i, _ in vec]])
    best = sorted(fused, key=lambda i: -fused[i])[:k]
    kw_score = dict(kw)
    hits = []
    for i in best:
        c = index.chunks[i]
        hits.append({
            "chunk_id": c["id"], "doc_id": c["doc_id"], "doc_name": c["doc_name"], "ext": c["ext"],
            "page": c["page"], "text": c["text"], "score": round(fused[i], 5),
            "keyword_rank": kw_rank.get(i), "vector_rank": vec_rank.get(i),
            "bm25": round(kw_score.get(i, 0.0), 3),
        })
    return hits
