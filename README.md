<div align="center">

<a href="#quick-start"><img src="web/logo.svg" width="96" alt="Mekor logo"></a>

# Mekor

**Ask your course material. Get answers with the exact page they came from.**

**English** | [עברית](README.he.md)

[![CI](https://github.com/NoyaAdivi/mekor/actions/workflows/ci.yml/badge.svg)](https://github.com/NoyaAdivi/mekor/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-c9b6f2.svg)](LICENSE)
[![Python 3.10+](https://img.shields.io/badge/Python-3.10+-9fdcc4.svg)](https://www.python.org/downloads/)
[![Runs locally with Ollama](https://img.shields.io/badge/Runs%20locally-Ollama-f7b9cf.svg)](https://ollama.com/download)

<a href="#how-it-works"><img src="docs/screenshot.png" width="860" alt="Mekor answering a question with a citation to the source page"></a>

</div>

## What it does

Mekor is a local RAG (Retrieval Augmented Generation) app for students. Upload lecture slides, PDFs and summaries, ask questions in Hebrew or English, and every answer comes with clickable citations that open the exact page or slide. Everything runs on your own computer: no account, no cloud, no data leaves the machine.

* **Answers with sources.** Every claim is tagged `[1]`, `[2]`. Clicking a tag opens the passage with your search words highlighted, and opens the original PDF on that page.
* **Hybrid search.** Keyword search (BM25, written from scratch) and semantic search (embeddings) are merged with Reciprocal Rank Fusion, and the UI shows why each source was picked.
* **Built for Hebrew.** Niqqud and final letters are normalised, prefixes like ו, ה, ב, ל are handled, and PDFs that store Hebrew in reversed visual order are detected and fixed automatically.
* **Says "I don't know".** The model is told to answer only from the sources, and says so when the answer is not in the material.
* **Practice quizzes.** Generates multiple choice questions from real passages, checks the model output, and links every question back to its page.
* **Live streaming answers** with a stop button, follow-up questions, dark mode and a draggable accessibility menu.

## Quick start

1. Install [Python 3.10+](https://www.python.org/downloads/) and [Ollama](https://ollama.com/download).
2. Download this repo and double click **`run.bat`** (on Mac or Linux: `pip install -r requirements.txt` and then `python -m mekor`).
3. The app opens in your browser. On first run, click **Download models** and Mekor pulls `bge-m3` (embeddings) and `gemma3:4b` (answers) for you.
4. Create a course, drop in your files, and start asking.

Supported files: PDF, PPTX, DOCX, TXT and Markdown. Models can be changed with the `MEKOR_CHAT_MODEL` and `MEKOR_EMBED_MODEL` environment variables.

## How it works

```mermaid
flowchart LR
  A[PDF / PPTX / DOCX] --> B[Parse per page<br>fix reversed Hebrew]
  B --> C[Chunk with overlap<br>never across pages]
  C --> D[(SQLite<br>text + tokens + vectors)]
  Q[Question] --> E[BM25]
  Q --> F[Embedding search]
  D --> E & F
  E & F --> G[Reciprocal Rank Fusion]
  G --> H[Top 6 sources]
  H --> I[Local LLM, streamed]
  I --> J[Answer with clickable citations]
```

| Step | Detail |
|---|---|
| Parsing | PPTX and DOCX are read directly from their XML (no extra libraries). DOCX page breaks are tracked so citations point to real pages. |
| Chunking | About 900 characters with 150 characters of overlap, split on sentence boundaries. A chunk never crosses a page, so every citation is exact. |
| Retrieval | BM25 and cosine similarity each return a ranking, fused with RRF (k = 60). If Ollama is down during a question, search falls back to keywords. |
| Generation | The prompt numbers the sources, the answer streams over Server Sent Events, and citations are parsed and validated against the real sources. |

## Evaluation

Retrieval quality is measured, not guessed. [`scripts/evaluate.py`](scripts/evaluate.py) runs the questions in [`eval/questions.json`](eval/questions.json) against [the sample notes](samples/data-structures.md) and reports Hit@1, Hit@3 and MRR for each search mode. The questions are phrased differently from the text on purpose.

```bash
python scripts/evaluate.py                 # keyword vs vector vs hybrid (needs Ollama)
python scripts/evaluate.py --keyword-only  # runs anywhere, also runs in CI
```

Keyword only result on the sample: **Hit@1 0.88, Hit@3 1.00, MRR 0.94**.

## Tests

```bash
python -m unittest discover -s tests -t .
```

23 tests cover Hebrew tokenisation, reversed PDF text, BM25, RRF, chunking, PPTX and DOCX parsing, citation parsing, quiz validation, and a full end to end run of the HTTP server with a fake model. They run on every push in [GitHub Actions](https://github.com/NoyaAdivi/mekor/actions/workflows/ci.yml).

## Project structure

| Path | What is inside |
|---|---|
| [`mekor/parsing.py`](mekor/parsing.py) | File readers and the reversed Hebrew fix |
| [`mekor/text.py`](mekor/text.py) | Hebrew normalisation and tokenisation |
| [`mekor/bm25.py`](mekor/bm25.py) | BM25 from scratch |
| [`mekor/retrieval.py`](mekor/retrieval.py) | Hybrid search and RRF |
| [`mekor/rag.py`](mekor/rag.py) | Ingestion, grounded answers, quizzes |
| [`mekor/server.py`](mekor/server.py) | Local API with streaming (standard library only) |
| [`web/`](web) | The interface |
| [`tests/`](tests) | Unit and end to end tests |

## Tech

Python, SQLite, NumPy, pypdf, Ollama (gemma3, bge-m3), vanilla JavaScript, Server Sent Events, GitHub Actions.

## License

[MIT](LICENSE) © Noya Adivi
