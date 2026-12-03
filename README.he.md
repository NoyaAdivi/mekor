<div dir="rtl">

<div align="center">

<a href="#התחלה-מהירה"><img src="web/logo.svg" width="96" alt="הלוגו של מקור"></a>

# מקור

**שואלים את החומר של הקורס, מקבלים תשובה עם העמוד המדויק שממנו היא הגיעה.**

[English](README.md) | **עברית**

[![CI](https://github.com/NoyaAdivi/mekor/actions/workflows/ci.yml/badge.svg)](https://github.com/NoyaAdivi/mekor/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-c9b6f2.svg)](LICENSE)
[![Python 3.10+](https://img.shields.io/badge/Python-3.10+-9fdcc4.svg)](https://www.python.org/downloads/)
[![Runs locally with Ollama](https://img.shields.io/badge/Runs%20locally-Ollama-f7b9cf.svg)](https://ollama.com/download)

<a href="#איך-זה-עובד"><img src="docs/screenshot.png" width="860" alt="מקור עונה על שאלה עם הפניה לעמוד המקור"></a>

</div>

## מה זה עושה

מקור היא אפליקציית RAG מקומית לסטודנטים. מעלים מצגות, קובצי PDF וסיכומים, שואלים שאלות בעברית או באנגלית, וכל תשובה מגיעה עם הפניות שאפשר ללחוץ עליהן ולהגיע לעמוד או לשקף המדויק. הכל רץ על המחשב שלכם: בלי חשבון, בלי ענן, ושום מידע לא יוצא החוצה.

* **תשובות עם מקורות.** כל טענה מסומנת ב-[1] או [2]. לחיצה פותחת את הקטע עם מילות החיפוש מודגשות, ואת ה-PDF המקורי בעמוד הנכון.
* **חיפוש היברידי.** חיפוש מילים (BM25, שכתבתי מאפס) וחיפוש לפי משמעות (embeddings) מתמזגים בשיטת Reciprocal Rank Fusion, והממשק מראה למה כל מקור נבחר.
* **בנוי לעברית.** ניקוד ואותיות סופיות מנורמלים, יש טיפול בתחיליות כמו ו, ה, ב, ל, וקובצי PDF ששומרים עברית בסדר הפוך מזוהים ומתוקנים לבד.
* **יודע להגיד "לא יודע".** המודל עונה רק לפי המקורות, ואומר את זה כשהתשובה לא נמצאת בחומר.
* **מבחני תרגול.** שאלות אמריקאיות שנכתבות מתוך קטעים אמיתיים, עם בדיקה של מה שהמודל החזיר והפניה לעמוד של כל שאלה.
* **תשובות שנכתבות בזמן אמת** עם כפתור עצירה, שאלות המשך, מצב כהה ותפריט נגישות שאפשר לגרור.

## התחלה מהירה

1. מתקינים [Python 3.10 ומעלה](https://www.python.org/downloads/) ואת [Ollama](https://ollama.com/download).
2. מורידים את הריפו ולוחצים פעמיים על **`run.bat`** (במק או בלינוקס: `pip install -r requirements.txt` ואז `python -m mekor`).
3. האפליקציה נפתחת בדפדפן. בפעם הראשונה לוחצים על **הורדת המודלים**, ומקור מוריד לבד את `bge-m3` (לחיפוש) ואת `gemma3:4b` (לתשובות).
4. יוצרים קורס, גוררים קבצים ומתחילים לשאול.

סוגי קבצים: PDF, PPTX, DOCX, TXT ו-Markdown.

## איך זה עובד

```mermaid
flowchart LR
  A[PDF / PPTX / DOCX] --> B[קריאה לפי עמוד<br>ותיקון עברית הפוכה]
  B --> C[חלוקה לקטעים עם חפיפה<br>בלי לחצות עמוד]
  C --> D[(SQLite<br>טקסט, מילים, וקטורים)]
  Q[שאלה] --> E[BM25]
  Q --> F[חיפוש לפי משמעות]
  D --> E & F
  E & F --> G[Reciprocal Rank Fusion]
  G --> H[6 המקורות הכי טובים]
  H --> I[מודל מקומי, בזמן אמת]
  I --> J[תשובה עם הפניות]
```

| שלב | פירוט |
|---|---|
| קריאת קבצים | PPTX ו-DOCX נקראים ישירות מה-XML שלהם, בלי ספריות. ב-DOCX נשמרים מעברי העמוד, כדי שההפניה תהיה לעמוד אמיתי. |
| חלוקה לקטעים | בערך 900 תווים עם חפיפה של 150, לפי גבולות משפטים. קטע אף פעם לא חוצה עמוד, ולכן כל הפניה מדויקת. |
| חיפוש | BM25 ודמיון קוסינוס מחזירים דירוג כל אחד, והם מתמזגים ב-RRF. אם Ollama לא זמין בזמן שאלה, החיפוש ממשיך לפי מילים. |
| כתיבת התשובה | המקורות ממוספרים בפרומפט, התשובה נשלחת בזמן אמת (Server Sent Events), וההפניות נבדקות מול המקורות האמיתיים. |

## מדידת איכות

את איכות החיפוש מודדים ולא מנחשים. [`scripts/evaluate.py`](scripts/evaluate.py) מריץ את השאלות שב-[`eval/questions.json`](eval/questions.json) על [סיכום הדוגמה](samples/data-structures.md), ומחזיר Hit@1, Hit@3 ו-MRR לכל סוג חיפוש. השאלות מנוסחות בכוונה במילים שונות מהטקסט.

```bash
python scripts/evaluate.py                 # השוואה בין שלושת סוגי החיפוש (צריך Ollama)
python scripts/evaluate.py --keyword-only  # רץ בכל מקום, וגם ב-CI
```

התוצאה בחיפוש מילים בלבד: **Hit@1 0.88, Hit@3 1.00, MRR 0.94**.

## בדיקות

```bash
python -m unittest discover -s tests -t .
```

23 בדיקות שמכסות פירוק מילים בעברית, טקסט הפוך ב-PDF, BM25, RRF, חלוקה לקטעים, קריאת PPTX ו-DOCX, הפניות, בדיקת שאלות התרגול, והרצה מלאה של השרת עם מודל מדומה. הן רצות בכל push ב-[GitHub Actions](https://github.com/NoyaAdivi/mekor/actions/workflows/ci.yml).

## טכנולוגיות

Python, SQLite, NumPy, pypdf, Ollama (gemma3, bge-m3), JavaScript, Server Sent Events, GitHub Actions.

## רישיון

[MIT](LICENSE) © נויה אדיבי

</div>
