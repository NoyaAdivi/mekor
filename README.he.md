<div dir="rtl">

<p align="center">
  <a href="https://noyaadivi.github.io/mekor/"><img src="docs/readme/banner-he.svg" width="100%" alt="Mekor: שואלים את חומרי הקורס, מקבלים תשובה עם העמוד"></a>
</p>

<p align="center"><a href="README.md"><img src="docs/readme/lang-en.svg" height="44" alt="Read in English"></a></p>

<p align="center">
  <a href="https://noyaadivi.github.io/mekor/"><img src="https://img.shields.io/badge/%D7%9C%D7%90%D7%AA%D7%A8_%D7%94%D7%97%D7%99-D4EBFB?style=for-the-badge&logo=googlechrome&logoColor=1B2D5C" alt="לאתר החי"></a>
  <a href="#how"><img src="https://img.shields.io/badge/%D7%90%D7%99%D7%9A_%D7%96%D7%94_%D7%A2%D7%95%D7%91%D7%93-DCF5EC?style=for-the-badge&logo=githubpages&logoColor=22745A" alt="איך זה עובד"></a>
  <a href="#run-locally"><img src="https://img.shields.io/badge/%D7%9C%D7%94%D7%A8%D7%99%D7%A5_%D7%91%D7%A2%D7%A6%D7%9E%D7%9A-EFEBFD?style=for-the-badge&logo=rocket&logoColor=5A4FC0" alt="להריץ בעצמך"></a>
</p>

<p align="center">
  <a href="https://github.com/NoyaAdivi/mekor/deployments"><img src="https://img.shields.io/badge/GitHub_Pages-live-DCF5EC?labelColor=4E45A8&logo=githubpages&logoColor=white" alt="GitHub Pages"></a>
  <a href="https://github.com/NoyaAdivi/mekor/commits/main"><img src="https://img.shields.io/github/last-commit/NoyaAdivi/mekor?color=E6E2FB&labelColor=4E45A8" alt="עדכון אחרון"></a>
  <a href="https://github.com/NoyaAdivi/mekor/search?l=javascript"><img src="https://img.shields.io/github/languages/top/NoyaAdivi/mekor?color=E6E2FB&labelColor=4E45A8" alt="שפה עיקרית"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-FDE8EC?labelColor=4E45A8" alt="MIT"></a>
</p>

<h3 align="center">שואלים את חומרי הקורס, מקבלים תשובה עם העמוד 📚</h3>

<p align="center">
  Mekor הופך <b>סיכומים, מצגות וקבצי PDF של קורס</b> למקור שאפשר לשאול.<br>כותבים שאלה בשפה חופשית ומקבלים תשובה, <b>וליד כל משפט העמוד המדויק שממנו הוא הגיע</b>.<br>הכל רץ בתוך הדפדפן: בלי שרת, בלי הרשמה, והקבצים לא יוצאים מהמחשב.
</p>

<!-- new -->
<p align="center"><a href="https://noyaadivi.github.io/mekor/"><b>✨ חדש:</b></a> 📝 מבחן אמריקאי מהחומר, עם הסבר ועמוד · 🔁 כרטיסיות שפספסתם חוזרות יותר · 🔊 הקראת התשובה</p>

<table align="center" dir="rtl">
  <tr>
    <td align="center" width="25%"><a href="engine.js"><b>🔎 חיפוש BM25</b></a><br><sub>עם טיפול בתחיליות בעברית</sub></td>
    <td align="center" width="25%"><a href="app.js"><b>📄 מקור לכל משפט</b></a><br><sub>קובץ ועמוד מדויקים</sub></td>
    <td align="center" width="25%"><a href="engine.js"><b>📤 PDF, Word, PowerPoint</b></a><br><sub>נקראים עמוד אחרי עמוד</sub></td>
    <td align="center" width="25%"><a href="sw.js"><b>📲 אפליקציה להתקנה</b></a><br><sub>עובדת גם בלי אינטרנט</sub></td>
  </tr>
</table>

<p align="center">
  <a href="https://noyaadivi.github.io/mekor/"><img src="docs/social/mekor-github-he.png" width="100%" alt="Mekor: שואלים את חומרי הקורס, מקבלים תשובה עם העמוד"></a>
</p>

<p align="center">
  <a href="https://noyaadivi.github.io/mekor/"><img src="docs/social/screenshot-he.png" width="100%" alt="המסכים של Mekor, במצב בהיר וכהה"></a>
</p>

<a name="what"></a>
<p align="center"><a href="#how"><img src="docs/readme/what-he.svg" width="100%" alt="מה זה Mekor"></a></p>

<table dir="rtl">
  <tr valign="top">
    <td valign="top" width="33%" dir="rtl">
      <p><b>📤 ספרייה של הקורס</b></p>
      <ul>
        <li><a href="engine.js"><b>PDF, Word, PowerPoint</b></a>, טקסט, Markdown ו־HTML</li>
        <li>כל עמוד נשמר <b>עם המספר שלו</b></li>
        <li>גרירה של כמה קבצים בבת אחת</li>
        <li>הכל נשמר ב־<b>IndexedDB</b> בדפדפן</li>
        <li><b>קורס לדוגמה</b> בלחיצה</li>
      </ul>
    </td>
    <td valign="top" width="33%" dir="rtl">
      <p><b>💬 שאלות ותשובות</b></p>
      <ul>
        <li><a href="engine.js"><b>דירוג BM25</b></a> של קטעים חופפים מכל העמודים</li>
        <li>בוחרים את <b>המשפטים הכי רלוונטיים</b></li>
        <li>מספר מקור ליד כל משפט, <b>פותח את העמוד עם המילים מודגשות</b></li>
        <li>מדד <b>ביטחון</b> לכל תשובה</li>
        <li>שאלה על קובץ אחד בלבד</li>
      </ul>
    </td>
    <td valign="top" width="33%" dir="rtl">
      <p><b>🤖 Gemini, בלי מפתח</b></p>
      <ul>
        <li>התשובה <a href="api/ai.js"><b>נכתבת כפסקה</b></a>, עם מגבלה יומית</li>
        <li><b>רק מתוך העמודים שנמצאו</b>, עם [1] [2] אחרי כל טענה</li>
        <li>אפשר לכבות, והכל עובד מתוך המשפטים המקוריים</li>
      </ul>
    </td>
  </tr>
  <tr valign="top">
    <td valign="top" width="33%" dir="rtl">
      <p><b>🎯 תרגול למבחן</b></p>
      <ul>
        <li>כרטיסים <a href="app.js"><b>שנבנים לבד</b></a> מהכותרות שבחומר</li>
        <li>נוסחאות כמו <b>O(log n)</b> הופכות לשאלות השלמה</li>
        <li>ספירה של "ידעתי" ו"לחזור על זה"</li>
      </ul>
    </td>
    <td valign="top" width="33%" dir="rtl">
      <p><b>♿ נגיש ורגוע</b></p>
      <ul>
        <li><a href="noya-kit.js"><b>כפתור נגישות שאפשר להזיז</b></a> בצבעים הפסטליים של האתר</li>
        <li><b>מצב כהה</b>, עברית ואנגלית בלחיצה</li>
        <li><b>ביטול</b> כמעט בכל פעולה</li>
        <li>הצהרת נגישות, פרטיות ותנאי שימוש</li>
      </ul>
    </td>
    <td valign="top" width="33%" dir="rtl">
      <p><b>✨ בעיצוב של Nestly</b></p>
      <ul>
        <li><a href="theme.css"><b>עיצוב מחברת לימוד</b></a> משלו: תפריט בצבעי מחברת, דפים מחוררים עם קו שוליים, כותרות עם מרקר, ומרקר שמסמן את התשובה ומקפיץ את העמוד שלה. דף הבית הוא מחברת פתוחה: דף מוטה קצת, טבעת ההתקדמות לרוחב, וכותרות שמסומנות במרקר כשהן מופיעות.</li>
        <li><b>תפריט קבוע</b> שנשאר באותו מקום בכל עמוד, עם כפתורים פשוטים לשפה, מצב כהה, עזרה ושאלות נפוצות</li>
        <li><a href="fx.js"><b>אדוות, נצנצים</b></a> וקונפטי על תשובה טובה</li>
        <li><a href="faq.js"><b>שאלות נפוצות עם חיפוש</b></a></li>
      </ul>
    </td>
  </tr>
</table>

<a name="how"></a>
<p align="center"><a href="#tech-stack"><img src="docs/readme/how-he.svg" width="100%" alt="איך זה עובד"></a></p>

</div>

```mermaid
flowchart RL
  N0(["📤 קובץ"])
  N1(["📄 עמודים"])
  N2(["🧩 קטעים חופפים"])
  N3(["🔎 BM25"])
  N4(["✍️ משפטים + מקור"])
  N5(["💬 תשובה"])
  N0 --> N1
  N1 --> N2
  N2 --> N3
  N3 --> N4
  N4 --> N5
  style N0 fill:#E6E2FB,stroke:#4E45A8,color:#4E45A8
  style N1 fill:#EFEBFD,stroke:#6F63D0,color:#4E45A8
  style N2 fill:#DCF5EC,stroke:#2F8F6F,color:#4E45A8
  style N3 fill:#E6E2FB,stroke:#4E45A8,color:#4E45A8
  style N4 fill:#EFEBFD,stroke:#6F63D0,color:#4E45A8
  style N5 fill:#DCF5EC,stroke:#2F8F6F,color:#4E45A8
```

<div dir="rtl">

<p align="center"><sub>כל קובץ מתפרק לעמודים, כל עמוד לקטעים של כ־70 מילים עם חפיפה, והחיפוש מדרג אותם ב־BM25. הלוגיקה: <a href="engine.js">engine.js</a></sub></p>

<a name="tech-stack"></a>
<p align="center"><a href="#run-locally"><img src="docs/readme/stack-he.svg" width="100%" alt="טכנולוגיות"></a></p>

<p align="center">
<a href="https://noyaadivi.github.io/mekor/"><img src="https://img.shields.io/badge/HTML5-D4EBFB?style=for-the-badge&logo=html5&logoColor=1B2D5C" alt="HTML5"></a>
<a href="https://noyaadivi.github.io/mekor/"><img src="https://img.shields.io/badge/CSS3-D4EBFB?style=for-the-badge&logo=css&logoColor=1B2D5C" alt="CSS3"></a>
<a href="https://noyaadivi.github.io/mekor/"><img src="https://img.shields.io/badge/Vanilla_JS-D4EBFB?style=for-the-badge&logo=javascript&logoColor=1B2D5C" alt="Vanilla JS"></a>
<a href="https://noyaadivi.github.io/mekor/"><img src="https://img.shields.io/badge/IndexedDB-DCF5EC?style=for-the-badge&logo=googlechrome&logoColor=22745A" alt="IndexedDB"></a>
<a href="https://noyaadivi.github.io/mekor/"><img src="https://img.shields.io/badge/PDF.js-DCF5EC?style=for-the-badge&logo=mozilla&logoColor=22745A" alt="PDF.js"></a>
<a href="https://noyaadivi.github.io/mekor/"><img src="https://img.shields.io/badge/Gemini_API-EFEBFD?style=for-the-badge&logo=googlegemini&logoColor=5A4FC0" alt="Gemini API"></a>
<a href="https://noyaadivi.github.io/mekor/"><img src="https://img.shields.io/badge/PWA-EFEBFD?style=for-the-badge&logo=pwa&logoColor=5A4FC0" alt="PWA"></a>
<a href="https://noyaadivi.github.io/mekor/"><img src="https://img.shields.io/badge/GitHub_Pages-FDE8EC?style=for-the-badge&logo=githubpages&logoColor=B2465E" alt="GitHub Pages"></a>
</p>

<a name="run-locally"></a>
<p align="center"><a href="#contact"><img src="docs/readme/run-he.svg" width="100%" alt="להריץ בעצמך"></a></p>

1. מורידים את הקוד: לוחצים למעלה על **Code** ואז **Download ZIP**, או `git clone https://github.com/NoyaAdivi/mekor.git`
2. בתיקייה מריצים שרת סטטי כלשהו, למשל `npx serve .` או `python -m http.server`
3. פותחים בדפדפן את הכתובת שמופיעה, וזהו. אין שלב בנייה ואין תלויות.

</div>

<details dir="rtl">
<summary><b>📂 מבנה הפרויקט</b></summary>

```
mekor/
├── index.html            מעטפת האתר
├── app.js                שאלות, ספרייה, תרגול
├── engine.js             קריאת קבצים, חיפוש BM25, תשובות
├── samples.js            קורס לדוגמה
├── styles.css            מבנה משותף, תפריט קבוע, מצב כהה
├── app.css               רכיבים של האתר הזה
├── theme.css             העיצוב הייחודי של האתר
├── theme.js              האנימציות של העיצוב
├── core.js               ניווט, חלונות, שפה, הודעות
├── noya-kit.js           כפתור נגישות שאפשר להזיז + מצב כהה
├── noya-app.js           שאלות נפוצות, התקנה כאפליקציה
├── fx.js                 אדוות, נצנצים, תנועה
├── faq.js                השאלות והתשובות
├── sw.js                 Service Worker לעבודה אופליין
├── manifest.webmanifest  הגדרות התקנה
├── logo.svg              לוגו מונפש
└── docs/                 גרפיקה ל־README
```

</details>

<details dir="rtl">
<summary><b>🙏 קרדיטים</b></summary>

[PDF.js](https://mozilla.github.io/pdf.js/) (Apache 2.0) · [mammoth.js](https://github.com/mwilson/mammoth.js) (BSD) · [JSZip](https://stuk.github.io/jszip/) (MIT) · גופנים [Rubik](https://fonts.google.com/specimen/Rubik) ו־[Varela Round](https://fonts.google.com/specimen/Varela+Round) (SIL OFL) · העיצוב מבוסס על [Nestly](https://github.com/NoyaAdivi/nestly)
</details>

<div dir="rtl">

<a name="contact"></a>
<p align="center"><a href="https://www.linkedin.com/in/noya-adivi/"><img src="docs/readme/footer-he.svg" width="100%" alt="נבנה על ידי נויה אדיבי"></a></p>

<p align="center">
  <a href="https://noyaadivi.github.io/mekor/"><img src="https://img.shields.io/badge/%D7%9C%D7%A4%D7%AA%D7%95%D7%97_%D7%90%D7%AA_Mekor-D4EBFB?style=for-the-badge&logo=googlechrome&logoColor=1B2D5C" alt="לפתוח את Mekor"></a>
  <a href="https://www.linkedin.com/in/noya-adivi/"><img src="https://img.shields.io/badge/%D7%9C%D7%99%D7%A0%D7%A7%D7%93%D7%90%D7%99%D7%9F-EFEBFD?style=for-the-badge&logo=data:image/svg%2bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iIzVBNEZDMCIgZD0iTTIwLjQ1IDIwLjQ1aC0zLjU2di01LjU3YzAtMS4zMy0uMDMtMy4wNC0xLjg1LTMuMDQtMS44NiAwLTIuMTQgMS40NS0yLjE0IDIuOTR2NS42N0g5LjM1VjloMy40MXYxLjU2aC4wNWMuNDgtLjkgMS42NC0xLjg1IDMuMzctMS44NSAzLjYgMCA0LjI3IDIuMzcgNC4yNyA1LjQ2djYuMjh6TTUuMzQgNy40M2EyLjA2IDIuMDYgMCAxIDEgMC00LjEzIDIuMDYgMi4wNiAwIDAgMSAwIDQuMTN6TTcuMTIgMjAuNDVIMy41NlY5aDMuNTZ2MTEuNDV6TTIyLjIyIDBIMS43N0MuNzkgMCAwIC43NyAwIDEuNzN2MjAuNTRDMCAyMy4yMy43OSAyNCAxLjc3IDI0aDIwLjQ1Yy45OCAwIDEuNzgtLjc3IDEuNzgtMS43M1YxLjczQzI0IC43NyAyMy4yIDAgMjIuMjIgMHoiLz48L3N2Zz4=" alt="לינקדאין"></a>
  <a href="https://noyaadivi.github.io/noya-website"><img src="https://img.shields.io/badge/%D7%A4%D7%95%D7%A8%D7%98%D7%A4%D7%95%D7%9C%D7%99%D7%95-DCF5EC?style=for-the-badge&logo=githubpages&logoColor=22745A" alt="פורטפוליו"></a>
  <a href="https://github.com/NoyaAdivi"><img src="https://img.shields.io/badge/%D7%A2%D7%95%D7%93_%D7%A4%D7%A8%D7%95%D7%99%D7%A7%D7%98%D7%99%D7%9D-FDE8EC?style=for-the-badge&logo=github&logoColor=B2465E" alt="עוד פרויקטים"></a>
</p>

</div>
