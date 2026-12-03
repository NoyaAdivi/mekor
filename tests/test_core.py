import io
import tempfile
import unittest
import zipfile
from pathlib import Path

from mekor.bm25 import BM25
from mekor.chunking import chunk_pages, split_page
from mekor.parsing import parse
from mekor.rag import build_messages, cited_numbers, valid_question
from mekor.retrieval import rrf
from mekor.text import fix_visual_hebrew, normalize, tokenize


class TextTests(unittest.TestCase):
    def test_niqqud_and_final_letters(self):
        self.assertEqual(normalize("שָׁלוֹם"), "שלומ")

    def test_prefix_stripping(self):
        toks = tokenize("והמחסנית")
        self.assertIn("מחסנית", toks)
        self.assertIn("המחסנית", toks)

    def test_stopwords_removed(self):
        self.assertNotIn("של", tokenize("המבנה של העץ"))

    def test_visual_hebrew_fixed(self):
        self.assertEqual(fix_visual_hebrew("םולש םלוע"), "עולם שלום")

    def test_visual_fix_keeps_numbers(self):
        self.assertIn("2024", fix_visual_hebrew("2024 תנשב םולש"))

    def test_correct_line_untouched(self):
        self.assertEqual(fix_visual_hebrew("שלום עולם"), "שלום עולם")


class SearchTests(unittest.TestCase):
    def test_bm25_ranks_relevant_first(self):
        docs = [tokenize(t) for t in ["מחסנית היא מבנה LIFO", "תור הוא מבנה FIFO", "עץ בינארי"]]
        scores = BM25(docs).scores(tokenize("מה זה מחסנית"))
        self.assertEqual(max(scores, key=scores.get), 0)

    def test_rrf_rewards_agreement(self):
        fused = rrf([[1, 2, 3], [3, 1, 2]])
        self.assertEqual(max(fused, key=fused.get), 1)


class ChunkTests(unittest.TestCase):
    def test_chunks_keep_pages(self):
        chunks = chunk_pages([(1, "א" * 50), (2, "ב" * 50)])
        self.assertEqual([c.page for c in chunks], [1, 2])

    def test_long_page_is_split_with_overlap(self):
        text = " ".join(f"משפט מספר {i}." for i in range(200))
        parts = split_page(text, 300, 60)
        self.assertGreater(len(parts), 3)
        self.assertTrue(all(len(p) <= 360 for p in parts))
        self.assertTrue(parts[0][-20:].split()[-1] in parts[1])


def make_zip(files):
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as z:
        for name, content in files.items():
            z.writestr(name, content)
    return buf.getvalue()


SLIDE = ('<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" '
         'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:p><a:r><a:t>{}</a:t></a:r></a:p></p:sld>')
DOC = ('<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'
       '<w:p><w:r><w:t>עמוד ראשון</w:t></w:r></w:p>'
       '<w:p><w:r><w:br w:type="page"/><w:t>עמוד שני</w:t></w:r></w:p></w:body></w:document>')


class ParseTests(unittest.TestCase):
    def setUp(self):
        self.dir = Path(tempfile.mkdtemp())

    def test_pptx_slides_in_numeric_order(self):
        p = self.dir / "s.pptx"
        p.write_bytes(make_zip({f"ppt/slides/slide{i}.xml": SLIDE.format(f"שקף {i}") for i in (1, 2, 10)}))
        self.assertEqual([t for _, t in parse(p)], ["שקף 1", "שקף 2", "שקף 10"])

    def test_docx_page_breaks(self):
        p = self.dir / "d.docx"
        p.write_bytes(make_zip({"word/document.xml": DOC}))
        self.assertEqual(parse(p), [(1, "עמוד ראשון"), (2, "עמוד שני")])

    def test_markdown_sections(self):
        p = self.dir / "n.md"
        p.write_text("# א\nטקסט\n# ב\nעוד", encoding="utf-8")
        self.assertEqual(parse(p)[0][0], 1)

    def test_broken_file_raises_friendly_error(self):
        p = self.dir / "x.pptx"
        p.write_bytes(b"not a zip")
        with self.assertRaises(Exception) as ctx:
            parse(p)
        self.assertIn("פגום", str(ctx.exception))


class RagTests(unittest.TestCase):
    def test_citations_parsed_and_bounded(self):
        self.assertEqual(cited_numbers("א [2] ב [1][2] ג [9]", 3), [2, 1])

    def test_prompt_contains_numbered_sources(self):
        hits = [{"doc_name": "הרצאה 1.pdf", "ext": ".pdf", "page": 4, "text": "מחסנית"}]
        msgs = build_messages("מה זה?", hits)
        self.assertIn("[1] (הרצאה 1.pdf, עמוד 4)", msgs[-1]["content"])

    def test_quiz_validation(self):
        good = {"question": "ש", "options": ["א", "ב", "ג", "ד"], "answer": 2}
        self.assertTrue(valid_question(good))
        self.assertFalse(valid_question({**good, "answer": 7}))
        self.assertFalse(valid_question({**good, "options": ["א", "א", "ג", "ד"]}))


if __name__ == "__main__":
    unittest.main()
