"""Hebrew aware text normalisation and tokenisation for keyword search."""
import re
import unicodedata

NIQQUD = re.compile(r"[֑-ׇ]")
WORD = re.compile(r"[0-9A-Za-zא-ת]+")
FINALS = str.maketrans("ךםןףץ", "כמנפצ")
PREFIXES = set("והבכלמש")

STOPWORDS = set(
    """של את על עם זה זו זאת הוא היא הם הן אני אנחנו אתה את אתם כי אם או גם לא כן יש אין מה מי
    איך למה כל אל עד בין לפי כמו רק עוד כבר אז שם פה היה היו להיות יהיה כך אשר
    the a an of to in on and or is are was were be for with as by at it this that from what how why which"""
    .split()
)


def normalize(text: str) -> str:
    text = unicodedata.normalize("NFKC", text)
    text = NIQQUD.sub("", text)
    return text.translate(FINALS).lower()


def is_hebrew(word: str) -> bool:
    return "א" <= word[0] <= "ת"


def tokenize(text: str) -> list[str]:
    """Words plus prefix stripped variants, so 'והמחסנית' also matches 'מחסנית'."""
    out = []
    for w in WORD.findall(normalize(text)):
        if len(w) < 2 or w in STOPWORDS:
            continue
        out.append(w)
        if is_hebrew(w):
            stripped = w
            for _ in range(2):
                if len(stripped) > 3 and stripped[0] in PREFIXES:
                    stripped = stripped[1:]
                    if stripped not in STOPWORDS:
                        out.append(stripped)
                else:
                    break
    return out


FINAL_LETTERS = set("ךםןףץ")
LATIN_RUN = re.compile(r"[0-9A-Za-z][0-9A-Za-z.,:/%+\-]*")


def fix_visual_hebrew(line: str) -> str:
    """Some PDFs store Hebrew in visual (reversed) order.

    Final letters only appear at the end of a correct Hebrew word, so if they show up
    at the start of words more often than at the end, the line is reversed.
    """
    words = [w for w in re.findall(r"[א-ת]+", line) if len(w) > 1]
    starts = sum(1 for w in words if w[0] in FINAL_LETTERS)
    ends = sum(1 for w in words if w[-1] in FINAL_LETTERS)
    if starts <= ends:
        return line
    flipped = line[::-1]
    return LATIN_RUN.sub(lambda m: m.group(0)[::-1], flipped)
