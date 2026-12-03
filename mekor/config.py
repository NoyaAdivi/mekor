"""Central settings. Every value can be overridden with an environment variable."""
import os
import sys
from pathlib import Path

ROOT = Path(getattr(sys, "_MEIPASS", Path(__file__).resolve().parent.parent))
WEB_DIR = ROOT / "web"
DATA_DIR = Path(os.environ.get("MEKOR_DATA", Path(__file__).resolve().parent.parent / "data"))
FILES_DIR = DATA_DIR / "files"
DB_PATH = DATA_DIR / "mekor.db"

OLLAMA_URL = os.environ.get("OLLAMA_URL", "http://127.0.0.1:11434").rstrip("/")
CHAT_MODEL = os.environ.get("MEKOR_CHAT_MODEL", "gemma3:4b")
EMBED_MODEL = os.environ.get("MEKOR_EMBED_MODEL", "bge-m3")

HOST = "127.0.0.1"
PORT = int(os.environ.get("MEKOR_PORT", "8765"))

CHUNK_CHARS = 900          # target chunk size
CHUNK_OVERLAP = 150        # characters shared between neighbouring chunks
TOP_K = 6                  # sources passed to the model
RRF_K = 60                 # reciprocal rank fusion constant
MIN_BM25_FOR_ANSWER = 0.5  # below this, and with no embeddings, we say "not found"
MAX_UPLOAD_MB = 100
SUPPORTED = {".pdf", ".pptx", ".docx", ".txt", ".md"}
