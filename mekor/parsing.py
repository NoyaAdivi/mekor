"""Turn course files into (page number, text) pairs.

PPTX and DOCX are read straight from their XML, so only PDF needs a library.
"""
import re
import zipfile
from pathlib import Path
from xml.etree import ElementTree as ET

from .text import fix_visual_hebrew

A = "{http://schemas.openxmlformats.org/drawingml/2006/main}"
W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"

UNIT = {".pdf": "עמוד", ".pptx": "שקף", ".docx": "עמוד", ".txt": "קטע", ".md": "קטע"}


class ParseError(Exception):
    pass


def parse_pdf(path: Path) -> list[tuple[int, str]]:
    try:
        from pypdf import PdfReader
    except ImportError as e:
        raise ParseError("pypdf לא מותקן") from e
    try:
        reader = PdfReader(str(path))
    except Exception as e:
        raise ParseError("לא הצלחנו לפתוח את קובץ ה-PDF") from e
    pages = []
    for i, page in enumerate(reader.pages, 1):
        raw = page.extract_text() or ""
        pages.append((i, "\n".join(fix_visual_hebrew(l) for l in raw.splitlines())))
    return pages


def parse_pptx(path: Path) -> list[tuple[int, str]]:
    with zipfile.ZipFile(path) as z:
        names = [n for n in z.namelist() if re.fullmatch(r"ppt/slides/slide\d+\.xml", n)]
        names.sort(key=lambda n: int(re.findall(r"\d+", n)[-1]))
        pages = []
        for i, name in enumerate(names, 1):
            root = ET.fromstring(z.read(name))
            paras = ["".join(t.text or "" for t in p.iter(f"{A}t")) for p in root.iter(f"{A}p")]
            pages.append((i, "\n".join(p for p in paras if p.strip())))
    return pages


def parse_docx(path: Path) -> list[tuple[int, str]]:
    with zipfile.ZipFile(path) as z:
        root = ET.fromstring(z.read("word/document.xml"))
    pages, page, buf = [], 1, []
    for p in root.iter(f"{W}p"):
        text = []
        for el in p.iter():
            if el.tag == f"{W}t":
                text.append(el.text or "")
            elif el.tag == f"{W}lastRenderedPageBreak" or (
                    el.tag == f"{W}br" and el.get(f"{W}type") == "page"):
                if buf or text:
                    buf.append("".join(text))
                    pages.append((page, "\n".join(buf)))
                    buf, text = [], []
                page += 1
        buf.append("".join(text))
    if any(s.strip() for s in buf):
        pages.append((page, "\n".join(buf)))
    return [(n, t.strip()) for n, t in pages if t.strip()]


def parse_text(path: Path, min_section: int = 150) -> list[tuple[int, str]]:
    raw = path.read_text(encoding="utf-8", errors="replace")
    blocks = raw.split("\f") if "\f" in raw else re.split(r"\n(?=#{1,3} )", raw)
    sections, cur = [], ""
    for b in blocks:
        if len(cur) >= min_section:
            sections.append(cur)
            cur = ""
        cur = f"{cur}\n{b}".strip()
    if cur:
        sections.append(cur)
    return list(enumerate(sections, 1))


def parse(path: Path) -> list[tuple[int, str]]:
    ext = path.suffix.lower()
    try:
        if ext == ".pdf":
            return parse_pdf(path)
        if ext == ".pptx":
            return parse_pptx(path)
        if ext == ".docx":
            return parse_docx(path)
        if ext in (".txt", ".md"):
            return parse_text(path)
    except (zipfile.BadZipFile, KeyError, ET.ParseError) as e:
        raise ParseError("הקובץ פגום או בפורמט לא צפוי") from e
    raise ParseError(f"סוג קובץ לא נתמך: {ext}")
