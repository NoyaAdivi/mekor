/* Mekor: ask your course materials, get answers with the exact source page. */
(() => {
  'use strict';
  const K = () => window.Core;
  let docs = [], hist = [], prac = { know: 0, again: 0 }, onlyDoc = 'all', busy = false, card = null, shown = false;
  let box = {}, exam = null, best = 0, clock = 0, saying = null;

  // keeps formulas like O(log n) in the right order inside Hebrew text
  const ltr = h => h.replace(/[A-Za-zΩΘ]+\([^)]{0,20}\)/g, m => `<bdi dir="ltr">${m}</bdi>`);
  const save = () => { K().store.set('hist', hist.slice(0, 80)); K().store.set('prac', prac); };
  const pagesN = () => docs.reduce((a, d) => a + d.pages.length, 0);
  const docIcon = n => ({ pdf: '📕', docx: '📘', pptx: '📙', md: '📝', txt: '📄' }[(n.split('.').pop() || '').toLowerCase()] || '📄');
  const fmtSize = b => b > 1e6 ? (b / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1e3)) + ' KB';
  async function reload() { docs = (await Mekor.allDocs()).sort((a, b) => a.at - b.at); Mekor.build(docs); }

  /* ---------- home ---------- */
  const home = {
    body() {
      const { L, esc, EN } = K(), h = new Date().getHours();
      const greet = h < 5 ? L('לילה טוב', 'Good night') : h < 12 ? L('בוקר טוב', 'Good morning') : h < 17 ? L('צהריים טובים', 'Good afternoon') : h < 21 ? L('ערב טוב', 'Good evening') : L('לילה טוב', 'Good night');
      const saved = hist.filter(x => x.saved), pct = Math.min(100, Math.round(docs.length / 5 * 100));
      return `<section class="hello"><p class="date">${new Date().toLocaleDateString(K().LOC(), { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        <h1>${greet} <span class="wave">📚</span></h1><p class="sub">${L('שואלים שאלה, מקבלים תשובה עם העמוד המדויק', 'Ask a question, get the answer with the exact page')}</p>
        <img src="logo.svg" alt="" class="hello-art" width="96" height="96"></section>
      <div class="stats">
        <button class="stat ring-card" data-go="library">
          <div class="ring" style="--p:${pct}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="bgc" cx="50" cy="50" r="42"/><circle class="fg" cx="50" cy="50" r="42"/></svg><b>${docs.length}</b></div>
          <span class="l">${docs.length ? L(`קבצים · ${pagesN()} עמודים`, `files · ${pagesN()} pages`) : L('עוד אין קבצים', 'No files yet')}</span></button>
        <button class="stat s-shop" data-go="ask"><span class="n">💬 ${hist.length}</span><span class="l">${L('שאלות ששאלת', 'Questions asked')}</span></button>
        <button class="stat s-pts" data-go="practice"><span class="n">🎯 ${prac.know}</span><span class="l">${L('כרטיסים שידעת', 'Cards you knew')}</span></button>
      </div>
      ${docs.length ? `<form class="card" data-form="quick"><div class="card-h"><h2>💬 ${L('שאלה מהירה', 'Quick question')}</h2><button type="button" class="link-btn" data-go="ask">${L('לכל השאלות', 'All questions')} ←</button></div>
        <div class="add-bar" style="position:static;margin:0"><input name="q" required aria-label="${L('השאלה שלך', 'Your question')}" placeholder="${L('למשל: כמה זמן לוקח חיפוש בטבלת גיבוב?', 'e.g. How long does a hash table lookup take?')}"><button class="btn primary">${L('שאלה', 'Ask')} ✨</button></div></form>`
        : `<section class="card"><div class="card-h"><h2>🚀 ${L('מתחילים בשני צעדים', 'Two steps to start')}</h2></div>
        <div class="settings"><button class="set-row" data-act="upload"><span class="e">📤</span><span><b>${L('העלאת חומרי הקורס', 'Upload course files')}</b><small>PDF, Word, PowerPoint, ${L('טקסט או Markdown', 'text or Markdown')}</small></span><span>←</span></button>
        <button class="set-row" data-act="sample"><span class="e">🧪</span><span><b>${L('לנסות עם קורס לדוגמה', 'Try a sample course')}</b><small>${L('מבני נתונים ואלגוריתמים, 11 עמודים', 'Data structures and algorithms, 11 pages')}</small></span><span>←</span></button></div></section>`}
      <section class="card"><div class="card-h"><h2>📌 ${L('תשובות ששמרת', 'Saved answers')}</h2>${saved.length ? `<span class="pill">${saved.length}</span>` : ''}</div>
        ${saved.length ? `<ul class="list">${saved.slice(0, 5).map(x => `<li class="item"><button class="i-main" data-act="open-q" data-id="${x.id}"><span class="t-emoji" aria-hidden="true">📌</span><span class="t-txt"><b>${esc(x.q)}</b><span class="meta"><span>${K().ago(x.at)}</span><span>📄 ${x.hits.length} ${L('מקורות', 'sources')}</span></span></span></button></li>`).join('')}</ul>`
        : `<div class="empty"><span class="big">🔖</span>${L('לוחצים על 📌 ליד תשובה כדי לשמור אותה כאן לחזרה לפני המבחן', 'Tap 📌 next to an answer to keep it here for exam review')}</div>`}</section>
      <section class="card"><div class="card-h"><h2>⚙️ ${L('הגדרות', 'Settings')}</h2></div><div class="settings">
        <button class="set-row" data-act="ai"><span class="e">🤖</span><span><b>${L('תשובות כתובות עם Gemini', 'Written answers with Gemini')}</b><small>${K().store.get('key', '') ? L('מחובר עם המפתח שלך. התשובות נכתבות מהמקורות בלבד', 'Connected with your key. Answers are written from the sources only') : K().store.get('ai', true) ? L('פועל. התשובות נכתבות מהמקורות בלבד', 'On. Answers are written from the sources only') : L('כבוי. התשובה מורכבת מהמשפטים המדויקים בחומר', 'Off. The answer is built from the exact sentences')}</small></span><span>←</span></button>
        <button class="set-row" data-act="export"><span class="e">💾</span><span><b>${L('ייצוא השאלות והתשובות', 'Export questions and answers')}</b><small>${L('קובץ טקסט לחזרה ולהדפסה', 'A text file for review and printing')}</small></span><span>←</span></button>
        <button class="set-row" data-act="wipe"><span class="e">🧹</span><span><b>${L('מחיקת כל הנתונים', 'Delete all data')}</b><small>${L('הקבצים, השאלות והתרגול מהמכשיר הזה', 'Files, questions and practice on this device')}</small></span><span>←</span></button></div></section>`;
    }
  };

  /* ---------- ask ---------- */
  const ask = {
    shell: () => `<div class="page-h"><h1>💬 ${K().L('שאלות', 'Questions')}</h1><div class="page-btns">${hist.length ? `<button class="btn soft" data-act="clear-hist" style="min-height:42px;padding:0 14px">🧹<span class="bt"> ${K().L('ניקוי', 'Clear')}</span></button>` : ''}<button class="btn soft" data-go="library" style="min-height:42px;padding:0 14px">📚<span class="bt"> ${K().L('הספרייה', 'Library')}</span></button></div></div>
      <form class="add-bar" data-form="ask"><input id="q-in" name="q" required autocomplete="off" aria-label="${K().L('השאלה שלך', 'Your question')}" placeholder="${K().L('מה רוצים לדעת מהחומר?', 'What do you want to know?')}"><button class="btn primary" id="ask-btn">${K().L('שאלה', 'Ask')} ✨</button></form><div id="dyn"></div>`,
    body() {
      const { L, chips, empty } = K();
      if (!docs.length) return empty('📚', L('כדי לשאול צריך קודם חומר. מעלים קבצים או מנסים את הקורס לדוגמה.', 'To ask, you need material first. Upload files or try the sample course.'), `<button class="btn primary" data-act="sample">🧪 ${L('קורס לדוגמה', 'Sample course')}</button> <button class="btn soft" data-act="upload">📤 ${L('העלאה', 'Upload')}</button>`);
      const opts = [['all', `📚 ${L('כל החומר', 'All material')}`], ...docs.map(d => [d.id, `${docIcon(d.name)} ${K().esc(d.name.replace(/\.[^.]+$/, ''))}`])];
      const ideas = K().EN() ? ['What is the difference between a stack and a queue?', 'When is Dijkstra not enough?', 'How long does quick sort take?'] : ['מה ההבדל בין מחסנית לתור?', 'מתי דייקסטרה לא מספיק?', 'כמה זמן לוקח מיון מהיר?'];
      return `${docs.length > 1 ? chips('doc', opts, onlyDoc, 'scroll') : ''}
        ${hist.length ? hist.map(msgHtml).join('') : `<div class="card empty"><span class="big">💡</span>${L('אפשר להתחיל מאחת מאלה:', 'You can start with one of these:')}<div class="chips" style="justify-content:center;flex-wrap:wrap;margin-top:12px">${(docs.some(d => d.sample) ? ideas : []).map(q => `<button type="button" class="chip" data-act="idea" data-q="${K().esc(q)}">${K().esc(q)}</button>`).join('') || L('כותבים שאלה בשורה למעלה ✍️', 'Type a question in the bar above ✍️')}</div></div>`}`;
    }
  };
  // Mekor's own AI service on Vercel (api/ai.js in this repo), used when the visitor has no Gemini key
  const AI_API = 'https://mekor.vercel.app/api/ai';
  async function viaService(q, hits) {
    const r = await fetch(AI_API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ q, en: K().EN(), sources: hits.slice(0, 6).map(h => ({ name: h.c.name, page: h.c.page, text: h.c.text })) }), signal: AbortSignal.timeout(30000) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.text) throw new Error(j.error || r.status);
    return j.text;
  }
  function msgHtml(x) {
    const { L, esc } = K();
    const conf = x.conf >= .7 ? ['mint', L('ביטחון גבוה', 'High confidence')] : x.conf >= .4 ? ['', L('ביטחון בינוני', 'Medium confidence')] : ['blush', L('ביטחון נמוך', 'Low confidence')];
    const cite = i => `<button type="button" class="src" data-act="page" data-id="${x.id}" data-i="${i}" aria-label="${L('פתיחת המקור', 'Open source')} ${i + 1}">${i + 1}</button>`;
    let body;
    if (!x.hits.length) body = `<p>${L('לא מצאתי את זה בחומר שהעלית 🤔 כדאי לנסח אחרת או להעלות עוד קבצים.', 'I could not find this in your material 🤔 Try other words or upload more files.')}</p>`;
    else if (x.ai) body = `<p>${ltr(esc(x.ai)).replace(/\[(\d+)\]/g, (m, n) => x.hits[n - 1] ? cite(n - 1) : m).replace(/\n/g, '<br>')}</p>`;
    else body = x.parts.map(p => `<p>${ltr(esc(p.s))} ${cite(p.src)}</p>`).join('');
    return `<div class="msg me"><span class="who" aria-hidden="true">🙋</span><div class="bub"><b>${esc(x.q)}</b></div></div>
      <div class="msg" id="m-${x.id}"><span class="who" aria-hidden="true">📚</span><div class="bub">${body}
      ${x.hits.length ? `<details style="margin-top:8px"><summary class="muted" style="cursor:pointer;font-size:.88rem">📄 ${L('המקורות', 'Sources')} (${x.hits.length})</summary>
        <ul class="list" style="margin-top:8px">${x.hits.map((h, i) => `<li><button class="set-row" data-act="page" data-id="${x.id}" data-i="${i}" style="padding:8px"><span class="e" style="width:34px;height:34px;font-size:.95rem">${i + 1}</span><span><b>${esc(h.name)}</b><small>${L('עמוד', 'Page')} ${h.page} · ${esc(h.text.slice(0, 90))}…</small></span><span>←</span></button></li>`).join('')}</ul></details>` : ''}
      <div class="row" style="margin-top:10px">${x.hits.length ? `<span class="pill ${conf[0]}">${conf[1]}</span>` : ''}${x.ai ? '<span class="pill lilac">🤖 Gemini</span>' : ''}<span class="grow"></span>
        <button class="i-btn" data-act="pin" data-id="${x.id}" aria-pressed="${!!x.saved}" aria-label="${x.saved ? L('הסרה מהשמורים', 'Unsave') : L('שמירה', 'Save')}" title="${x.saved ? L('הסרה מהשמורים', 'Unsave') : L('שמירה', 'Save')}">${x.saved ? '📌' : '📍'}</button>
        ${x.hits.length && 'speechSynthesis' in window ? `<button class="i-btn ${saying === x.id ? 'on' : ''}" data-act="say" data-id="${x.id}" aria-pressed="${saying === x.id}" aria-label="${saying === x.id ? L('עצירת ההקראה', 'Stop reading') : L('הקראת התשובה', 'Read the answer aloud')}" title="${L('הקראה', 'Read aloud')}">${saying === x.id ? '⏹️' : '🔊'}</button>` : ''}
        <button class="i-btn" data-act="copy-a" data-id="${x.id}" aria-label="${L('העתקת התשובה', 'Copy the answer')}" title="${L('העתקה', 'Copy')}">📋</button>
        <button class="i-btn" data-act="del-q" data-id="${x.id}" aria-label="${L('מחיקת השאלה', 'Delete the question')}" title="${L('מחיקה', 'Delete')}">🗑️</button></div></div></div>`;
  }
  async function doAsk(q) {
    const { L, toast, refresh, store, EN } = K();
    q = q.trim(); if (!q || busy) return;
    if (!docs.length) { toast(L('📚 קודם מעלים חומר', '📚 Upload material first')); return; }
    busy = true; const btn = document.getElementById('ask-btn'); if (btn) { btn.disabled = true; btn.textContent = '⏳'; }
    const r = Mekor.answer(q, onlyDoc === 'all' ? null : onlyDoc);
    let ai = '';
    const key = store.get('key', '');
    if (r.hits.length && (key || store.get('ai', true))) {
      try { ai = key ? await Mekor.gemini(key, q, r.hits, EN()) : await viaService(q, r.hits); }
      catch (e) { toast(String(e.message) === 'daily limit' ? L('🤖 הגעת למגבלת התשובות הכתובות היומית, הנה התשובה מתוך החומר', '🤖 Daily AI limit reached, here is the answer from the material') : L('🤖 Gemini לא ענה, הנה התשובה מתוך החומר', '🤖 Gemini did not answer, here is the answer from the material')); }
    }
    const x = { id: K().uid(), q, at: Date.now(), conf: r.confidence, ai, parts: r.parts.map(p => ({ s: p.s, src: p.src })), hits: r.hits.map(h => ({ name: h.c.name, page: h.c.page, doc: h.c.doc, text: h.c.text })) };
    hist.push(x); save(); busy = false;
    if (btn) { btn.disabled = false; btn.textContent = L('שאלה', 'Ask') + ' ✨'; }
    refresh();
    const el = document.getElementById('m-' + x.id); el && el.scrollIntoView({ behavior: K().calm() ? 'auto' : 'smooth', block: 'center' });
    if (x.hits.length && x.conf >= .7) { const r = el?.getBoundingClientRect(); r && K().confetti(r.left + 30, r.top + 20, 14); }
    const inp = document.getElementById('q-in'); if (inp) { inp.value = ''; }
  }
  function pageSheet(docId, page, q = '') {
    const { L, esc, sheet } = K(); const d = docs.find(x => x.id === docId); if (!d) return;
    page = Math.max(1, Math.min(d.pages.length, page));
    sheet(() => `<h2 id="sheet-title">${docIcon(d.name)} ${esc(d.name)}</h2>
      <div class="row" style="margin:-6px 0 10px"><span class="pill">${L('עמוד', 'Page')} ${page} ${L('מתוך', 'of')} ${d.pages.length}</span></div>
      <div class="quote" style="white-space:pre-wrap;max-height:50vh;overflow:auto">${ltr(q ? Mekor.highlight(d.pages[page - 1], q, esc) : esc(d.pages[page - 1]))}</div>
      <div class="actions" style="margin-top:12px"><button class="btn soft" data-act="pg" data-doc="${d.id}" data-p="${page - 1}" data-q="${esc(q)}" ${page <= 1 ? 'disabled' : ''}>${L('→ הקודם', '← Previous')}</button>
      <button class="btn soft" data-act="pg" data-doc="${d.id}" data-p="${page + 1}" data-q="${esc(q)}" ${page >= d.pages.length ? 'disabled' : ''}>${L('הבא ←', 'Next →')}</button>
      <button class="btn primary" data-act="close">👍 ${L('סגירה', 'Close')}</button></div>`);
  }

  /* ---------- library ---------- */
  const library = {
    shell: () => `<div class="page-h"><h1>📚 ${K().L('הספרייה', 'Library')}</h1><div class="page-btns">${docs.length ? `<button class="btn soft" data-act="sample" style="min-height:42px;padding:0 14px">🧪<span class="bt"> ${K().L('דוגמה', 'Sample')}</span></button>` : ''}</div></div>
      <label class="drop" id="drop" tabindex="0"><span class="big" aria-hidden="true">📤</span><b>${K().L('גוררים לכאן קבצים או לוחצים לבחירה', 'Drop files here or tap to choose')}</b><small>PDF · Word · PowerPoint · TXT · Markdown · HTML</small>
      <input type="file" id="files" multiple accept=".pdf,.docx,.pptx,.txt,.md,.markdown,.html,.htm,.csv,.json,.tex,text/*" class="sr"></label><div id="dyn"></div>`,
    body() {
      const { L, esc, fmtDate } = K();
      if (!docs.length) return `<div class="card empty"><span class="big">🗂️</span>${L('הספרייה ריקה. מעלים סיכומים ומצגות, וכל עמוד הופך לניתן לחיפוש.', 'The library is empty. Upload summaries and slides, and every page becomes searchable.')}<div style="margin-top:14px"><button class="btn primary" data-act="sample">🧪 ${L('טעינת קורס לדוגמה', 'Load a sample course')}</button></div></div>`;
      return `<p class="tag-tip" style="margin-top:12px">🔒 ${L('הקבצים נקראים ונשמרים רק בדפדפן שלך. שום דבר לא עולה לשרת.', 'Files are read and kept only in your browser. Nothing is uploaded.')}</p>
        <ul class="list">${docs.map((d, i) => `<li class="item" style="--i:${i}"><button class="i-main" data-act="doc" data-id="${d.id}"><span class="t-emoji" aria-hidden="true">${docIcon(d.name)}</span><span class="t-txt"><b><bdi>${esc(d.name)}</bdi></b><span class="meta"><span>📄 ${d.pages.length} ${L('עמודים', 'pages')}</span>${d.size ? `<span>${fmtSize(d.size)}</span>` : ''}<span>${fmtDate(d.at)}</span>${d.sample ? `<span>🧪 ${L('דוגמה', 'Sample')}</span>` : ''}</span></span></button>
        <button class="i-btn" data-act="ask-doc" data-id="${d.id}" aria-label="${L('שאלה רק על', 'Ask only about')} ${esc(d.name)}" title="${L('שאלה רק על הקובץ הזה', 'Ask only about this file')}">💬</button>
        <button class="i-btn" data-act="del-doc" data-id="${d.id}" aria-label="${L('מחיקת', 'Delete')} ${esc(d.name)}" title="${L('מחיקה', 'Delete')}">🗑️</button></li>`).join('')}</ul>`;
    },
    after(root) {
      const drop = root.querySelector('#drop'), inp = root.querySelector('#files'); if (!drop || drop.dataset.on) return; drop.dataset.on = 1;
      inp.onchange = () => { addFiles([...inp.files]); inp.value = ''; };
      drop.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); inp.click(); } });
      ['dragenter', 'dragover'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add('over'); }));
      ['dragleave', 'drop'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.remove('over'); }));
      drop.addEventListener('drop', e => addFiles([...e.dataTransfer.files]));
    }
  };
  async function addFiles(files) {
    const { L, toast, progressSheet, setProg, closeSheet, refresh, esc } = K();
    if (!files.length) return;
    let ok = 0; const bad = [];
    progressSheet(L('קוראים את הקבצים...', 'Reading the files...'));
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      setProg(i / files.length, `${L('קוראים', 'Reading')} ${f.name}`);
      try {
        const pages = (await Mekor.readFile(f, p => setProg((i + p) / files.length))).map(p => p.trim());
        if (!pages.some(Boolean)) throw new Error('empty');
        await Mekor.putDoc({ id: K().uid(), name: f.name, size: f.size, at: Date.now(), pages: pages.map(p => p || '') });
        ok++;
      } catch (e) { console.warn(e); bad.push(f.name + (e.message === 'empty' ? L(' (אין בו טקסט, אולי זו סריקה)', ' (no text, maybe a scan)') : e.message === 'type' ? L(' (סוג לא נתמך)', ' (unsupported type)') : '')); }
    }
    await reload(); closeSheet(); refresh();
    if (ok) { toast(`✅ ${ok} ${L('קבצים נוספו לספרייה', 'files added to the library')}`); K().confetti(innerWidth / 2, innerHeight / 3, 40); }
    if (bad.length) setTimeout(() => K().sheet(() => `<h2 id="sheet-title">😕 ${L('לא הצלחנו לקרוא', 'Could not read')}</h2><ul>${bad.map(b => `<li>${esc(b)}</li>`).join('')}</ul><div class="actions"><button class="btn primary" data-act="close">${L('הבנתי', 'Got it')}</button></div>`), ok ? 400 : 250);
  }
  async function loadSample() {
    const { L, toast, refresh, go } = K();
    const set = window.MEKOR_SAMPLES[K().EN() ? 'en' : 'he'];
    if (docs.some(d => d.sample && set.some(s => s.name === d.name))) { toast(L('🧪 הקורס לדוגמה כבר בספרייה', '🧪 The sample course is already in the library')); go('ask'); return; }
    for (const s of set) await Mekor.putDoc({ id: K().uid(), name: s.name, size: 0, at: Date.now(), pages: s.pages, sample: true });
    await reload(); toast(L('🧪 הקורס לדוגמה נטען. אפשר לשאול!', '🧪 Sample course loaded. Ask away!')); go('ask');
  }
  function docSheet(id) {
    const { L, esc, sheet } = K(); const d = docs.find(x => x.id === id); if (!d) return;
    sheet(() => `<h2 id="sheet-title">${docIcon(d.name)} ${esc(d.name)}</h2><p class="muted" style="margin-top:-8px">${d.pages.length} ${L('עמודים. לוחצים על עמוד כדי לקרוא אותו.', 'pages. Tap a page to read it.')}</p>
      <div class="settings" style="max-height:52vh;overflow:auto">${d.pages.map((p, i) => `<button class="set-row" data-act="pg" data-doc="${d.id}" data-p="${i + 1}" data-q=""><span class="e" style="font-size:.95rem">${i + 1}</span><span><b>${esc((p.split('\n')[0] || L('עמוד ריק', 'Empty page')).slice(0, 60))}</b><small>${esc(p.slice(0, 90))}</small></span><span>←</span></button>`).join('')}</div>
      <div class="actions" style="margin-top:12px"><button class="btn primary" data-act="ask-doc" data-id="${d.id}">💬 ${L('שאלה על הקובץ', 'Ask about this file')}</button><button class="btn soft" data-act="close">${L('סגירה', 'Close')}</button></div>`);
  }

  /* ---------- practice: flash cards made from the material ---------- */
  const FORM = /(?:O|Ω|Θ|Omega|Theta)\((?:[^()]|\([^()]*\)){1,20}\)/;
  const keyOf = c => (c.kind + c.front).slice(0, 90);
  const hide = (s, t) => { const w = t.split(' ')[0]; return s.split(t).join('____').replace(new RegExp(`(^|\\s)([ובכלהמש]?)${w.slice(0, 40).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=\\s|$|,)`, 'g'), '$1$2____'); };
  function pool() {
    const out = [];
    docs.forEach(d => d.pages.forEach((p, i) => {
      const lines = p.split('\n'), title = lines[0].trim(), rest = lines.slice(1).join(' ').trim(), at = { doc: d.id, name: d.name, page: i + 1 };
      const sents = Mekor.sentences(rest || p);
      if (title && title.length < 60 && rest && sents.length) out.push({ ...at, kind: 'def', front: title, back: sents.slice(0, 2).join(' ') });
      sents.forEach(s => { const m = s.match(FORM); if (m) out.push({ ...at, kind: 'cloze', front: s.replace(m[0], '____'), back: m[0], full: s }); });
    }));
    return out;
  }
  // cards you missed come back more often, cards you know come back less
  function newCard() {
    const all = pool(); if (!all.length) return null;
    const list = all.length > 1 && card ? all.filter(c => c.front !== card.front) : all, w = list.map(c => { const b = box[keyOf(c)]; return b == null ? 2 : b < 0 ? 5 : 1 / (1 + b); });
    let r = Math.random() * w.reduce((x, y) => x + y, 0);
    return list[w.findIndex(x => (r -= x) <= 0)] || list[0];
  }

  /* ---------- exam: multiple choice questions built from the same material ---------- */
  const mix = l => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]]; } return l; };
  function buildExam(n = 10) {
    const all = pool(), titles = [...new Set(all.filter(c => c.kind === 'def').map(c => c.front))], forms = [...new Set([...all.filter(c => c.kind === 'cloze').map(c => c.back), 'O(1)', 'O(n)', 'O(log n)', 'O(n log n)', 'O(n²)'])];
    const qs = mix(all).map(c => {
      if (c.kind === 'def') { if (titles.length < 4) return null; const q = hide(c.back, c.front); return { ...c, q, full: c.back, ans: c.front, opts: mix([c.front, ...mix(titles.filter(t => t !== c.front)).slice(0, 3)]) }; }
      return { ...c, q: c.front, ans: c.back, opts: mix([c.back, ...mix(forms.filter(f => f !== c.back)).slice(0, 3)]) };
    }).filter(Boolean);
    return qs.slice(0, n);
  }
  function examHtml() {
    const { L, esc } = K(), n = exam.qs.length;
    if (exam.i >= n) {
      const ok = exam.qs.filter(q => q.pick === q.ans).length, pct = Math.round(ok / n * 100), bad = exam.qs.filter(q => q.pick !== q.ans), sec = Math.round((exam.end - exam.start) / 1000);
      return `<section class="card exam-end"><div class="ring" style="--p:${pct}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="bgc" cx="50" cy="50" r="42"/><circle class="fg" cx="50" cy="50" r="42"/></svg><b>${pct}</b></div>
        <h2>${pct === 100 ? L('מושלם! 💯', 'Perfect! 💯') : pct >= 80 ? L('כל הכבוד, החומר יושב 🎉', 'Well done, you know this 🎉') : pct >= 56 ? L('עברת, ועוד סיבוב קטן יעזור 💪', 'You passed, one more round will help 💪') : L('עוד לא, אבל עכשיו יודעים על מה לחזור 📖', 'Not yet, but now you know what to review 📖')}</h2>
        <p class="muted">${L(`${ok} מתוך ${n} נכונות`, `${ok} of ${n} right`)} · ⏱️ ${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}${best ? ` · 🏅 ${L('השיא שלך', 'Your best')} ${best}` : ''}</p>
        <div class="actions" style="justify-content:center"><button class="btn primary" data-act="exam">🔁 ${L('מבחן חדש', 'New exam')}</button><button class="btn soft" data-act="exam-off">🎴 ${L('לכרטיסים', 'To the cards')}</button></div></section>
        ${bad.length ? `<section class="card"><h2 style="margin-bottom:12px">📖 ${L('על זה כדאי לחזור', 'Worth another look')}</h2><ul class="list">${bad.map(q => `<li class="item"><button class="i-main" data-act="pg" data-doc="${q.doc}" data-p="${q.page}" data-q="${esc(q.kind === 'def' ? q.ans : q.front.replace('____', ''))}"><span class="t-emoji" aria-hidden="true">📄</span><span class="t-txt"><b>${ltr(esc(q.full))}</b><span class="meta"><span>✅ ${ltr(esc(q.ans))}</span><span>${L('עמוד', 'page')} ${q.page}</span></span></span></button></li>`).join('')}</ul></section>` : ''}`;
    }
    const q = exam.qs[exam.i], done = q.pick != null;
    return `<div class="ex-bar" role="img" aria-label="${L(`שאלה ${exam.i + 1} מתוך ${n}`, `Question ${exam.i + 1} of ${n}`)}">${exam.qs.map((x, i) => `<i class="${x.pick == null ? '' : x.pick === x.ans ? 'ok' : 'no'} ${i === exam.i ? 'on' : ''}"></i>`).join('')}</div>
      <section class="card ex"><div class="row" style="justify-content:space-between"><span class="pill lilac"><bdi dir="ltr">${exam.i + 1} / ${n}</bdi></span><span class="muted" id="ex-t">⏱️ 0:00</span></div>
        <p class="muted ex-k">${q.kind === 'def' ? L('על איזה נושא מדובר?', 'Which topic is this?') : L('מה חסר במשפט?', 'What is missing?')}</p>
        <h2 tabindex="-1" id="ex-q">${ltr(esc(q.q))}</h2>
        <div class="ex-o" role="group" aria-label="${L('תשובות', 'Answers')}">${q.opts.map((o, i) => `<button data-act="ex-pick" data-i="${i}" ${done ? 'disabled' : ''} class="${done ? o === q.ans ? 'ok' : o === q.pick ? 'no' : 'off' : ''}"><i aria-hidden="true">${done ? o === q.ans ? '✓' : o === q.pick ? '✕' : i + 1 : i + 1}</i><span>${ltr(esc(o))}</span></button>`).join('')}</div>
        ${done ? `<div class="ex-f" role="status"><b>${q.pick === q.ans ? L('נכון!', 'Right!') : L('לא בדיוק', 'Not quite')}</b><p>${ltr(esc(q.full))} <button class="src" data-act="pg" data-doc="${q.doc}" data-p="${q.page}" data-q="">📄 ${L('עמוד', 'page')} ${q.page}</button></p></div>
        <div class="actions"><button class="btn primary" data-act="ex-next">${exam.i + 1 < n ? L('לשאלה הבאה ←', 'Next question →') : L('לתוצאה 🎉', 'See the result 🎉')}</button></div>` : ''}</section>
      <p style="text-align:center"><button class="link-btn" data-act="exam-off">${L('יציאה מהמבחן', 'Leave the exam')}</button></p>`;
  }
  function tickExam() { clearInterval(clock); clock = setInterval(() => { const e = document.getElementById('ex-t'); if (!exam || exam.end || K().tab !== 'practice') return; const s = Math.round((Date.now() - exam.start) / 1000); if (e) e.textContent = `⏱️ ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, 1000); }

  /* ---------- read an answer out loud ---------- */
  function say(id) {
    const { L, toast, refresh } = K(), s = window.speechSynthesis, x = hist.find(h => h.id === id); if (!s || !x) { toast(L('🔇 הדפדפן לא תומך בהקראה', '🔇 This browser cannot read aloud')); return; }
    if (saying === id) { s.cancel(); saying = null; refresh(); return; }
    s.cancel(); const text = (x.ai || x.parts.map(p => p.s).join(' ')).replace(/\[\d+\]/g, ''), he = /[א-ת]/.test(text), vs = s.getVoices(), v = vs.find(o => o.lang.toLowerCase().replace('_', '-').startsWith(he ? 'he' : 'en') || (he && o.lang.startsWith('iw')));
    if (he && vs.length && !v) { toast(L('🔇 אין במכשיר הזה קול בעברית', '🔇 No Hebrew voice on this device')); return; }
    const u = new SpeechSynthesisUtterance(text); u.lang = he ? 'he-IL' : 'en-US'; if (v) u.voice = v; u.onend = u.onerror = () => { if (saying === id) { saying = null; refresh(); } }; saying = id; s.speak(u); refresh();
  }
  const practice = {
    body() {
      const { L, esc, empty } = K();
      if (!docs.length) return `<div class="page-h"><h1>🎯 ${L('תרגול', 'Practice')}</h1></div>` + empty('🎯', L('כרטיסי התרגול נבנים לבד מהחומר שלך. קודם מעלים קבצים.', 'Practice cards are made from your material. Upload files first.'), `<button class="btn primary" data-act="sample">🧪 ${L('קורס לדוגמה', 'Sample course')}</button>`);
      if (!card) card = newCard();
      if (!card) return `<div class="page-h"><h1>🎯 ${L('תרגול', 'Practice')}</h1></div>` + empty('🤔', L('לא מצאתי בחומר כותרות או נוסחאות לבנות מהן כרטיסים.', 'I found no titles or formulas in the material to build cards from.'));
      if (exam) return `<div class="page-h"><h1>📝 ${L('מבחן', 'Exam')}</h1></div>${examHtml()}`;
      const total = prac.know + prac.again, all = pool(), solid = all.filter(c => box[keyOf(c)] > 0).length;
      return `<div class="page-h"><h1>🎯 ${L('תרגול', 'Practice')}</h1><div class="page-btns"><button class="btn primary" data-act="exam" style="min-height:42px;padding:0 16px">📝 ${L('מבחן קצר', 'Quick exam')}</button><button class="btn soft" data-act="prac-reset" style="min-height:42px;padding:0 14px">↺<span class="bt"> ${L('איפוס', 'Reset')}</span></button></div></div>
        <div class="stats" style="grid-template-columns:1fr 1fr"><div class="stat s-shop"><span class="n">✅ ${prac.know}</span><span class="l">${L('ידעתי', 'Knew it')}</span></div><div class="stat s-pts"><span class="n">🔁 ${prac.again}</span><span class="l">${L('לחזור על זה', 'Review again')}</span></div></div>
        <section class="card" style="text-align:center;padding:26px 18px">
          <span class="pill lilac">${card.kind === 'def' ? L('מה זה?', 'What is it?') : L('השלמה', 'Fill in')}</span>
          <h2 style="font-size:1.5rem;margin:14px 0">${ltr(esc(card.front))}</h2>
          ${shown ? `<div class="quote" style="text-align:start">${ltr(esc(card.kind === 'cloze' ? card.full : card.back))}</div>
            <button class="src" data-act="pg" data-doc="${card.doc}" data-p="${card.page}" data-q="${esc(card.front)}">📄 ${esc(card.name)} · ${L('עמוד', 'page')} ${card.page}</button>
            <div class="actions" style="margin-top:16px;justify-content:center"><button class="btn primary" data-act="knew">✅ ${L('ידעתי', 'I knew it')}</button><button class="btn soft" data-act="again">🔁 ${L('לא ידעתי', 'Not yet')}</button></div>`
          : `<button class="btn primary wide" data-act="reveal">👀 ${L('הצגת התשובה', 'Show the answer')}</button>`}
        </section>
        <div class="solid"><span class="solid-b" aria-hidden="true"><i style="width:${all.length ? Math.round(solid / all.length * 100) : 0}%"></i></span><span>${L(`${solid} מתוך ${all.length} כרטיסים כבר יושבים. מה שלא ידעת יחזור יותר.`, `${solid} of ${all.length} cards are solid. Cards you missed come back more.`)}</span></div>
        ${total ? `<p class="foot-note">${L(`הצלחה של ${Math.round(prac.know / total * 100)}% ב־${total} כרטיסים`, `${Math.round(prac.know / total * 100)}% right over ${total} cards`)}</p>` : ''}`;
    }
  };

  /* ---------- sheets ---------- */
  function aiSheet() {
    const { L, sheet, store, esc } = K();
    sheet(() => `<h2 id="sheet-title">🤖 ${L('תשובות כתובות עם Gemini', 'Written answers with Gemini')}</h2>
      <p class="muted" style="margin-top:-6px">${L('Mekor מוצא את העמודים הנכונים בעצמו, ו־Gemini כותב מהם תשובה רציפה, רק מתוך העמודים האלה ועם מספרי מקור. לשם כך נשלחים רק השאלה והקטעים שנמצאו, ושום דבר לא נשמר. הקבצים עצמם לא יוצאים מהמכשיר.', 'Mekor finds the right pages by itself, and Gemini writes a flowing answer from those pages only, with source numbers. Only the question and the matching passages are sent, and nothing is stored. Your files never leave the device.')}</p>
      <button type="button" class="set-row" data-act="ai-toggle" aria-pressed="${store.get('ai', true)}"><span class="e">${store.get('ai', true) ? '✅' : '⬜'}</span><span><b>${L('תשובות כתובות עם AI', 'Written answers with AI')}</b><small>${store.get('ai', true) ? L('פועל, בלי מפתח (עם מגבלה יומית)', 'On, no key needed (with a daily limit)') : L('כבוי', 'Off')}</small></span></button>
      <p class="muted" style="margin:12px 0 0">${L('רוצים בלי מגבלה יומית? אפשר לחבר מפתח חינמי משלכם:', 'Want no daily limit? Connect your own free key:')}</p>
      <form class="form" data-form="key"><label class="field"><span>${L('מפתח API', 'API key')}</span><input type="password" name="key" value="${esc(store.get('key', ''))}" autocomplete="off" dir="ltr" placeholder="AIza..."><small class="hint">${L('המפתח נשמר רק בדפדפן הזה ונשלח רק ל־Google.', 'The key stays in this browser and is sent only to Google.')} <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener">${L('איך משיגים מפתח?', 'How do I get a key?')}</a></small></label>
      <div class="actions"><button class="btn primary">💾 ${L('שמירה', 'Save')}</button>${store.get('key', '') ? `<button type="button" class="btn soft" data-act="key-off">🔌 ${L('ניתוק', 'Disconnect')}</button>` : ''}</div></form>`);
  }

  window.APP = {
    id: 'mekor', name: 'Mekor', repo: 'mekor',
    sub: ['תשובות עם מקור', 'Answers with a source'],
    title: ['Mekor · שואלים את חומרי הקורס', 'Mekor · Ask your course materials'],
    desc: ['Mekor: מעלים סיכומים ומצגות של קורס, שואלים שאלה ומקבלים תשובה עם העמוד המדויק שממנו היא הגיעה.', 'Mekor: upload course summaries and slides, ask a question and get the answer with the exact page it came from.'],
    tagline: ['שואלים את חומרי הקורס ומקבלים תשובה עם העמוד המדויק', 'Ask your course materials and get the answer with the exact page'],
    privacy: { he: 'הקבצים שמעלים נקראים ונשמרים רק בדפדפן שלך (IndexedDB). שום קובץ לא נשלח לשרת. כשה־AI כותב תשובה, נשלחים ל־Gemini של Google (דרך שירות קטן של Mekor, או ישירות אם חיברת מפתח משלך) רק השאלה והקטעים הרלוונטיים. Mekor לא שומר אותם, אבל Google עשויים להשתמש בהם לשיפור Gemini. אפשר לכבות את זה בהגדרות.', en: 'Files you upload are read and kept only in your browser (IndexedDB). No file is sent to a server. When the AI writes an answer, only the question and the matching passages are sent to Google Gemini (through a small Mekor service, or directly if you connected your own key), Mekor keeps nothing, but Google may use them to improve Gemini. You can turn this off in the settings.' },
    terms: { he: 'התשובות מבוססות על החומר שהעלית ועלולות לטעות. לפני מבחן כדאי לבדוק כל תשובה מול העמוד המקורי, שמופיע ליד כל משפט.', en: 'Answers are based on the material you uploaded and can be wrong. Before an exam, check each answer against the source page shown next to every sentence.' },
    a11yLimits: { he: ['קבצי PDF סרוקים (תמונה בלבד) לא נקראים, כי אין בהם טקסט'], en: ['Scanned PDFs (image only) cannot be read, because they have no text'] },
    help: [['📤', 'מעלים את החומר', 'PDF, Word, PowerPoint או טקסט. כל עמוד נשמר עם המספר שלו.', 'Upload the material', 'PDF, Word, PowerPoint or text. Every page is kept with its number.'],
      ['💬', 'שואלים בשפה חופשית', 'Mekor מדרג את כל העמודים ומחזיר את המשפטים הכי רלוונטיים.', 'Ask in your own words', 'Mekor ranks every page and returns the most relevant sentences.'],
      ['📄', 'כל משפט עם מקור', 'לוחצים על המספר ליד משפט ורואים את העמוד המקורי, עם המילים מודגשות.', 'Every sentence has a source', 'Tap the number next to a sentence to see the original page, with your words highlighted.'],
      ['🎯', 'מתרגלים לפני המבחן', 'כרטיסי תרגול נבנים לבד מהכותרות והנוסחאות בחומר.', 'Practice before the exam', 'Practice cards are made by themselves from the titles and formulas in your material.']],
    views: [{ id: 'home', icon: '🏠', he: 'בית', en: 'Home', ...home }, { id: 'ask', icon: '💬', he: 'שאלות', en: 'Ask', ...ask }, { id: 'library', icon: '📚', he: 'ספרייה', en: 'Library', ...library }, { id: 'practice', icon: '🎯', he: 'תרגול', en: 'Practice', ...practice }],
    badges: () => ({ library: docs.length }),
    fab: t => t === 'home' ? K().L('שאלה חדשה', 'New question') : t === 'library' ? K().L('העלאת קבצים', 'Upload files') : null,
    onFab(t) { if (t === 'library') document.getElementById('files')?.click(); else { K().go('ask'); setTimeout(() => document.getElementById('q-in')?.focus(), 250); } },
    onChip(g, v) { if (g === 'doc') { onlyDoc = v; } },
    async init() { hist = K().store.get('hist', []); prac = K().store.get('prac', prac); box = K().store.get('box', {}); best = K().store.get('best', 0); try { await reload(); } catch (e) { console.warn(e); } K().refresh(); },
    forms: {
      quick(f, d) { K().go('ask'); setTimeout(() => doAsk(d.get('q')), 50); },
      ask(f, d) { doAsk(d.get('q')); },
      key(f, d) { const k = String(d.get('key') || '').trim(); K().store.set('key', k); K().closeSheet(); K().toast(k ? K().L('🤖 Gemini מחובר', '🤖 Gemini connected') : K().L('🔌 המפתח הוסר', '🔌 Key removed')); K().refresh(); }
    },
    acts: {
      upload() { K().go('library'); setTimeout(() => document.getElementById('files')?.click(), 120); },
      sample: loadSample,
      idea(a) { doAsk(a.dataset.q); },
      page(a) { const x = hist.find(h => h.id === a.dataset.id), h = x && x.hits[+a.dataset.i]; if (!h) return; if (!docs.some(d => d.id === h.doc)) { K().sheet(() => `<h2 id="sheet-title">📄 ${K().esc(h.name)} · ${K().L('עמוד', 'page')} ${h.page}</h2><div class="quote">${K().esc(h.text)}</div><p class="muted">${K().L('הקובץ כבר לא בספרייה, זה הקטע ששמרנו.', 'The file is no longer in the library, this is the part we kept.')}</p><div class="actions"><button class="btn primary" data-act="close">${K().L('סגירה', 'Close')}</button></div>`); return; } pageSheet(h.doc, h.page, x.q); },
      pg(a) { pageSheet(a.dataset.doc, +a.dataset.p, a.dataset.q || ''); },
      pin(a) { const x = hist.find(h => h.id === a.dataset.id); if (!x) return; x.saved = !x.saved; save(); K().refresh(); K().toast(x.saved ? K().L('📌 נשמר לחזרה', '📌 Saved for review') : K().L('הוסר מהשמורים', 'Removed from saved')); },
      'copy-a'(a) { const x = hist.find(h => h.id === a.dataset.id); if (!x) return; const t = (x.ai || x.parts.map(p => `${p.s} [${p.src + 1}]`).join('\n')) + '\n\n' + x.hits.map((h, i) => `[${i + 1}] ${h.name}, ${K().L('עמוד', 'page')} ${h.page}`).join('\n'); K().copy(`${x.q}\n\n${t}`, K().L('📋 התשובה והמקורות הועתקו', '📋 Answer and sources copied')); },
      'del-q'(a) { const i = hist.findIndex(h => h.id === a.dataset.id); if (i < 0) return; const [x] = hist.splice(i, 1); save(); K().refresh(); K().toast(K().L('🗑️ השאלה נמחקה', '🗑️ Question deleted'), { undo: () => { hist.splice(i, 0, x); save(); K().refresh(); } }); },
      'clear-hist'() { const old = hist; hist = []; save(); K().go('ask', false); K().toast(K().L('🧹 השאלות נוקו', '🧹 Questions cleared'), { undo: () => { hist = old; save(); K().go('ask', false); } }); },
      'open-q'(a) { K().go('ask'); setTimeout(() => document.getElementById('m-' + a.dataset.id)?.scrollIntoView({ block: 'center' }), 120); },
      doc(a) { docSheet(a.dataset.id); },
      'ask-doc'(a) { onlyDoc = a.dataset.id; K().closeSheet(); K().go('ask'); setTimeout(() => document.getElementById('q-in')?.focus(), 250); },
      async 'del-doc'(a) {
        const d = docs.find(x => x.id === a.dataset.id); if (!d) return;
        await Mekor.delDoc(d.id); if (onlyDoc === d.id) onlyDoc = 'all'; card = null; exam = null; await reload(); K().refresh();
        K().toast(`🗑️ "${K().esc(d.name)}" ${K().L('נמחק', 'deleted')}`, { undo: async () => { await Mekor.putDoc(d); await reload(); K().refresh(); } });
      },
      ai: aiSheet,
      'ai-toggle'() { K().store.set('ai', !K().store.get('ai', true)); K().refresh(); aiSheet(); },
      'key-off'() { K().store.set('key', ''); K().closeSheet(); K().toast(K().L('🔌 Gemini נותק', '🔌 Gemini disconnected')); K().refresh(); },
      export() {
        if (!hist.length) { K().toast(K().L('עוד אין שאלות לייצא', 'No questions to export yet')); return; }
        const t = hist.map(x => `❓ ${x.q}\n${x.ai || x.parts.map(p => `• ${p.s} [${p.src + 1}]`).join('\n') || '-'}\n${x.hits.map((h, i) => `  [${i + 1}] ${h.name}, ${K().L('עמוד', 'page')} ${h.page}`).join('\n')}`).join('\n\n');
        K().download('mekor-answers.txt', t); K().toast(K().L('💾 הקובץ ירד', '💾 File downloaded'));
      },
      wipe() { K().sheet(() => `<h2 id="sheet-title">🧹 ${K().L('למחוק הכל?', 'Delete everything?')}</h2><p>${K().L('כל הקבצים, השאלות והתרגול יימחקו מהמכשיר הזה. אי אפשר לבטל.', 'All files, questions and practice will be deleted from this device. This cannot be undone.')}</p><div class="actions"><button class="btn danger" data-act="wipe-yes">🗑️ ${K().L('כן, למחוק', 'Yes, delete')}</button><button class="btn soft" data-act="close">${K().L('ביטול', 'Cancel')}</button></div>`); },
      async 'wipe-yes'() { await Mekor.clearDocs(); hist = []; prac = { know: 0, again: 0 }; card = null; exam = null; box = {}; best = 0; K().store.del('box'); K().store.del('best'); onlyDoc = 'all'; save(); K().store.del('key'); await reload(); K().closeSheet(); K().go('home'); K().toast(K().L('🧹 הכל נמחק', '🧹 Everything deleted')); },
      reveal() { shown = true; K().refresh(); },
      say(a) { say(a.dataset.id); },
      exam() { const qs = buildExam(); if (qs.length < 3) { K().toast(K().L('📝 צריך עוד קצת חומר בשביל מבחן. מעלים עוד קובץ', '📝 An exam needs a little more material. Upload another file')); return; } exam = { qs, i: 0, start: Date.now() }; tickExam(); K().go('practice'); },
      'exam-off'() { exam = null; clearInterval(clock); K().go('practice', false); },
      'ex-pick'(a) {
        const q = exam.qs[exam.i]; if (q.pick != null) return; q.pick = q.opts[+a.dataset.i]; const ok = q.pick === q.ans, k = keyOf(q); box[k] = ok ? Math.max(0, box[k] || 0) + 1 : -1; K().store.set('box', box);
        const r = a.getBoundingClientRect(); K().refresh(); navigator.vibrate?.(ok ? 12 : [20, 40, 20]); if (ok) K().confetti(r.left + r.width / 2, r.top, 18); document.querySelector('[data-act="ex-next"]')?.focus({ preventScroll: true });
      },
      'ex-next'() {
        exam.i++; if (exam.i >= exam.qs.length) { exam.end = Date.now(); clearInterval(clock); const pct = Math.round(exam.qs.filter(q => q.pick === q.ans).length / exam.qs.length * 100); if (pct > best) { best = pct; K().store.set('best', best); } if (pct >= 80) setTimeout(() => K().confetti(innerWidth / 2, 240, 90), 200); }
        K().refresh(); document.getElementById('ex-q')?.focus({ preventScroll: true }); scrollTo({ top: 0, behavior: K().calm() ? 'auto' : 'smooth' });
      },
      knew(a) { prac.know++; box[keyOf(card)] = Math.max(0, box[keyOf(card)] || 0) + 1; K().store.set('box', box); save(); const r = a.getBoundingClientRect(); K().confetti(r.left + r.width / 2, r.top, 22); card = newCard(); shown = false; K().refresh(); },
      again() { prac.again++; box[keyOf(card)] = -1; K().store.set('box', box); save(); card = newCard(); shown = false; K().refresh(); },
      'prac-reset'() { const old = { ...prac }, oldBox = box; prac = { know: 0, again: 0 }; box = {}; K().store.set('box', box); save(); K().refresh(); K().toast(K().L('↺ התרגול אופס', '↺ Practice reset'), { undo: () => { prac = old; box = oldBox; K().store.set('box', box); save(); K().refresh(); } }); }
    }
  };
})();
