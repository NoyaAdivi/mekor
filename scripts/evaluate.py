"""Measure retrieval quality: Hit@1, Hit@3 and MRR for keyword, vector and hybrid search.

    python scripts/evaluate.py                  # uses the sample notes and your local Ollama
    python scripts/evaluate.py --keyword-only   # no Ollama needed

A question counts as a hit when the expected phrase appears in a retrieved chunk.
"""
import argparse
import json
import sys
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from mekor.ollama import Ollama  # noqa: E402
from mekor.rag import Engine  # noqa: E402
from mekor.store import Store  # noqa: E402


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--docs", nargs="+", default=[str(ROOT / "samples" / "data-structures.md")])
    ap.add_argument("--questions", default=str(ROOT / "eval" / "questions.json"))
    ap.add_argument("--keyword-only", action="store_true")
    args = ap.parse_args()

    tmp = Path(tempfile.mkdtemp())
    llm = Ollama()
    if args.keyword_only:
        llm.embed = lambda texts: [None for _ in texts]
    elif not llm.is_up():
        sys.exit("Ollama is not running. Start it or use --keyword-only")
    engine = Engine(Store(tmp / "eval.db"), llm, tmp / "files")
    cid = engine.store.add_course("eval")
    for d in args.docs:
        p = Path(d)
        did = engine.store.add_document(cid, p.name, p.suffix.lower(), p)
        engine.ingest(did)
        doc = engine.store.document(did)
        if doc["status"] != "ready":
            sys.exit(f"{p.name}: {doc['error']}")

    questions = json.loads(Path(args.questions).read_text(encoding="utf-8"))
    modes = ["keyword"] if args.keyword_only else ["keyword", "vector", "hybrid"]
    print(f"{len(questions)} questions, {len(engine.index(cid).chunks)} chunks\n")
    print(f"{'mode':<9}{'Hit@1':>7}{'Hit@3':>7}{'MRR':>7}{'ms/q':>7}")
    for mode in modes:
        h1 = h3 = rr = 0.0
        t = time.perf_counter()
        for q in questions:
            hits, _ = engine.retrieve(cid, q["question"], k=5, mode=mode)
            rank = next((i for i, h in enumerate(hits) if q["expected"] in h["text"]), None)
            h1 += rank == 0
            h3 += rank is not None and rank < 3
            rr += 1 / (rank + 1) if rank is not None else 0
        ms = (time.perf_counter() - t) * 1000 / len(questions)
        n = len(questions)
        print(f"{mode:<9}{h1 / n:>7.2f}{h3 / n:>7.2f}{rr / n:>7.2f}{ms:>7.0f}")


if __name__ == "__main__":
    main()
