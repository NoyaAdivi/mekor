window.NOYA_FAQ = {
  title: { he: 'יש שאלה על Mekor? יש תשובה', en: 'Questions about Mekor? Answered' },
  topics: [
    { id: 'start', icon: '📤', he: 'התחלה', en: 'Getting started' },
    { id: 'answers', icon: '💬', he: 'תשובות', en: 'Answers' },
    { id: 'data', icon: '🔒', he: 'נתונים ופרטיות', en: 'Data & privacy' }
  ],
  items: [
    { t: 'start', he: ['אילו קבצים אפשר להעלות?', 'PDF, Word (docx), PowerPoint (pptx), טקסט, Markdown ו־HTML. במצגת כל שקף הוא עמוד, וב־PDF כל עמוד נשמר עם המספר המקורי שלו.'], en: ['Which files can I upload?', 'PDF, Word (docx), PowerPoint (pptx), text, Markdown and HTML. In slides every slide is a page, and in a PDF every page keeps its original number.'] },
    { t: 'start', he: ['אפשר לנסות בלי קבצים משלי?', 'כן. לוחצים על "קורס לדוגמה" ונטענים שני סיכומים קצרים במבני נתונים ובאלגוריתמים.'], en: ['Can I try it without my own files?', 'Yes. Tap "Sample course" to load two short summaries on data structures and algorithms.'] },
    { t: 'start', he: ['למה קובץ PDF לא נקרא?', 'כנראה שזו סריקה, כלומר תמונה של דפים בלי טקסט אמיתי. כדאי לייצא את הקובץ מחדש כ־PDF עם טקסט, או להעלות את קובץ ה־Word או המצגת המקוריים.'], en: ['Why can\'t a PDF be read?', 'It is probably a scan, meaning pictures of pages with no real text. Export it again as a text PDF, or upload the original Word file or slides.'] },
    { t: 'answers', he: ['איך Mekor מוצא את התשובה?', 'כל עמוד מחולק לקטעים קצרים, והחיפוש מדרג אותם בשיטת BM25 עם טיפול בתחיליות בעברית (ו, ה, ב, ל ועוד). מהעמודים הכי טובים נבחרים המשפטים שהכי עונים על השאלה, וליד כל משפט מופיע המקור שלו.'], en: ['How does Mekor find the answer?', 'Every page is split into short chunks, and the search ranks them with BM25, with handling of Hebrew prefixes. From the best pages it picks the sentences that answer best, and every sentence shows its source.'] },
    { t: 'answers', he: ['מה זה "ביטחון גבוה"?', 'כמה מהמילים החשובות בשאלה נמצאו בעמוד הכי טוב, וכמה חזק הוא התאים. בביטחון נמוך כדאי לפתוח את המקור ולבדוק, או לנסח את השאלה אחרת.'], en: ['What does "High confidence" mean?', 'How many of the key words in your question were found in the best page, and how strong the match was. With low confidence, open the source and check, or rephrase.'] },
    { t: 'answers', he: ['מה מוסיף החיבור ל־Gemini?', 'בלי Gemini התשובה בנויה מהמשפטים המדויקים שבחומר. עם מפתח חינמי של Gemini התשובה נכתבת כפסקה רציפה, אבל רק מתוך העמודים שנמצאו, ועם מספר מקור אחרי כל טענה.'], en: ['What does connecting Gemini add?', 'Without Gemini the answer is made of the exact sentences in the material. With a free Gemini key it is written as a flowing paragraph, but only from the pages that were found, with a source number after every claim.'] },
    { t: 'answers', he: ['איך עובד התרגול?', 'Mekor לוקח את הכותרות שבחומר ושואל "מה זה?", ומשפטים עם סיבוכיות כמו O(log n) הופכים לשאלות השלמה. בכל כרטיס יש קישור לעמוד המקורי.'], en: ['How does practice work?', 'Mekor takes the titles in your material and asks "What is it?", and sentences with complexities like O(log n) become fill in questions. Every card links to its source page.'] },
    { t: 'data', he: ['הקבצים שלי עולים לאינטרנט?', 'לא. הקבצים נקראים ונשמרים רק בדפדפן שלך. אם חיברת Gemini, רק השאלה והקטעים הרלוונטיים נשלחים ל־Google כדי לכתוב תשובה.'], en: ['Are my files uploaded anywhere?', 'No. Files are read and kept only in your browser. If you connected Gemini, only the question and the relevant parts are sent to Google to write an answer.'] },
    { t: 'data', he: ['איך מוחקים הכל?', 'בדף הבית, בהגדרות, יש "מחיקת כל הנתונים". אפשר גם למחוק קובץ אחד בספרייה, ולבטל מיד אם התחרטת.'], en: ['How do I delete everything?', 'On the home page, under Settings, tap "Delete all data". You can also delete one file in the library and undo right away.'] }
  ]
};
