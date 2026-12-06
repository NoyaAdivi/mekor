/* engine.js: the retrieval part of Mekor, all inside the browser.
   Reads PDF, Word, PowerPoint and text files page by page, splits pages into overlapping chunks,
   ranks chunks with BM25 (with light Hebrew prefix handling) and builds an answer from the best
   sentences, each one tied to the file and page it came from. Files are kept in IndexedDB. */
(() => {
  'use strict';
  const CDN = {
    pdf: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.4.168/build/pdf.min.mjs',
    pdfw: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.4.168/build/pdf.worker.min.mjs',
    docx: 'https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js',
    zip: 'https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js'
  };

  /* ---------- IndexedDB ---------- */
  let dbp = null;
  const db = () => dbp || (dbp = new Promise((ok, no) => {
    const r = indexedDB.open('mekor', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('docs', { keyPath: 'id' });
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  }));
  const tx = async (mode, fn) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction('docs', mode), s = t.objectStore('docs'); const r = fn(s); t.oncomplete = () => ok(r && r.result); t.onerror = () => no(t.error); }); };
  const allDocs = () => tx('readonly', s => s.getAll());
  const putDoc = d => tx('readwrite', s => s.put(d));
  const delDoc = id => tx('readwrite', s => s.delete(id));
  const clearDocs = () => tx('readwrite', s => s.clear());

  /* ---------- text ---------- */
  const NIQQUD = /[֑-ׇ]/g;
  const STOP = new Set(('של את על עם זה זו זאת הוא היא הם הן אני אתה את אנחנו מה מי איך למה מתי איפה כמה האם יש אין לא כן גם או אבל כי אם כל רק עוד כמו לפי בין אחרי לפני כאשר כש אשר שהוא שהיא היה היתה יהיה להיות אותו אותה אותם ' +
    'the a an of to in on for is are was were be been it its this that these those and or but if as by with from at what which who how why when where does do did can could should would about into than then there their they them you your we our i me my').split(' '));
  const PRE = /^(ו|ה|ב|ל|מ|ש|כ|וה|וב|ול|ומ|וש|שה|שב|של|מה|בה|לה|כש)(?=[א-ת]{3,})/;
  function stem(w) {
    if (/^[א-ת]/.test(w)) {
      let s = w.replace(PRE, '');
      if (s.length > 4) s = s.replace(/(ים|ות|יות)$/, '');
      return s;
    }
    if (w.length > 4) w = w.replace(/(ing|ies|es|s)$/, '');
    return w;
  }
  function tokens(t) {
    return (String(t).toLowerCase().replace(NIQQUD, '').match(/[א-תa-z0-9]+/g) || [])
      .filter(w => w.length > 1 && !STOP.has(w)).map(stem);
  }
  const sentences = t => String(t).split(/\n+/).flatMap(l => l.replace(/\s+/g, ' ').replace(/([.!?:])\s+(?=\S)/g, '$1\u0000').split('\u0000')).map(s => s.trim()).filter(s => s.length > 12);

  /* ---------- reading files ---------- */
  async function readFile(file, onProg = () => { }) {
    const name = file.name, ext = (name.split('.').pop() || '').toLowerCase();
    if (ext === 'pdf') return readPdf(file, onProg);
    if (ext === 'docx') return readDocx(file);
    if (ext === 'pptx') return readPptx(file, onProg);
    if (['txt', 'md', 'markdown', 'csv', 'json', 'html', 'htm', 'tex'].includes(ext) || file.type.startsWith('text/')) return readText(await file.text(), ext);
    throw new Error('type');
  }
  async function readPdf(file, onProg) {
    const lib = await import(CDN.pdf);
    lib.GlobalWorkerOptions.workerSrc = CDN.pdfw;
    const pdf = await lib.getDocument({ data: await file.arrayBuffer() }).promise;
    const pages = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const p = await pdf.getPage(i), c = await p.getTextContent();
      let line = '', out = [];
      for (const it of c.items) { line += it.str; if (it.hasEOL) { out.push(line); line = ''; } else line += ' '; }
      out.push(line);
      pages.push(out.join('\n').replace(/[ \t]+/g, ' ').trim());
      onProg(i / pdf.numPages);
    }
    return pages;
  }
  async function readDocx(file) {
    await Core.loadScript(CDN.docx);
    const r = await window.mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
    return splitLong(r.value);
  }
  async function readPptx(file, onProg) {
    await Core.loadScript(CDN.zip);
    const zip = await window.JSZip.loadAsync(await file.arrayBuffer());
    const names = Object.keys(zip.files).filter(n => /^ppt\/slides\/slide\d+\.xml$/.test(n)).sort((a, b) => +a.match(/\d+/)[0] - +b.match(/\d+/)[0]);
    const pages = [];
    for (let i = 0; i < names.length; i++) {
      const xml = await zip.file(names[i]).async('string');
      const paras = xml.split(/<\/a:p>/).map(p => (p.match(/<a:t>([^<]*)<\/a:t>/g) || []).map(t => t.slice(5, -6)).join('')).filter(Boolean);
      pages.push(paras.join('\n').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'"));
      onProg((i + 1) / names.length);
    }
    return pages;
  }
  function readText(t, ext) {
    if (ext === 'html' || ext === 'htm') t = new DOMParser().parseFromString(t, 'text/html').body.innerText;
    if (ext === 'md' || ext === 'markdown') {
      const parts = t.split(/\n(?=#{1,2} )/).map(s => s.replace(/^#+ /gm, '').trim()).filter(Boolean);
      if (parts.length > 1) return parts;
    }
    return splitLong(t);
  }
  // text without real pages gets pages of about 1,800 characters, cut at a paragraph
  function splitLong(t) {
    const paras = String(t).split(/\n\s*\n/), pages = []; let cur = '';
    for (const p of paras) { if ((cur + p).length > 1800 && cur) { pages.push(cur.trim()); cur = ''; } cur += p + '\n\n'; }
    if (cur.trim()) pages.push(cur.trim());
    return pages;
  }

  /* ---------- index ---------- */
  let IDX = { chunks: [], df: new Map(), avg: 1 };
  function build(docs) {
    const chunks = [];
    for (const d of docs) d.pages.forEach((text, i) => {
      const sents = sentences(text); if (!sents.length && text.trim()) sents.push(text.trim());
      // windows of about 70 words with one sentence of overlap
      let win = [], words = 0, dirty = false;
      const push = () => { const t = win.join(' '); chunks.push({ doc: d.id, name: d.name, page: i + 1, text: t, toks: tokens(t) }); dirty = false; };
      for (const s of sents) {
        win.push(s); words += s.split(' ').length; dirty = true;
        if (words > 70) { push(); win = win.slice(-1); words = win[0].split(' ').length; }
      }
      if (dirty) push();
    });
    const df = new Map();
    for (const c of chunks) { c.tf = new Map(); for (const w of c.toks) c.tf.set(w, (c.tf.get(w) || 0) + 1); for (const w of c.tf.keys()) df.set(w, (df.get(w) || 0) + 1); }
    IDX = { chunks, df, avg: chunks.reduce((a, c) => a + c.toks.length, 0) / Math.max(1, chunks.length) };
    return IDX;
  }
  function search(q, k = 6, only = null) {
    const qt = [...new Set(tokens(q))], N = IDX.chunks.length, k1 = 1.4, b = .75;
    if (!qt.length || !N) return [];
    const res = [];
    for (const c of IDX.chunks) {
      if (only && c.doc !== only) continue;
      let s = 0;
      for (const w of qt) {
        const f = c.tf.get(w); if (!f) continue;
        const idf = Math.log(1 + (N - IDX.df.get(w) + .5) / (IDX.df.get(w) + .5));
        s += idf * (f * (k1 + 1)) / (f + k1 * (1 - b + b * c.toks.length / IDX.avg));
      }
      if (s > 0) res.push({ c, s, hit: qt.filter(w => c.tf.has(w)).length / qt.length });
    }
    res.sort((a, b2) => b2.s - a.s);
    // one result per page is enough
    const seen = new Set(), out = [];
    for (const r of res) { const key = r.c.doc + ':' + r.c.page; if (seen.has(key)) continue; seen.add(key); out.push(r); if (out.length >= k) break; }
    return out;
  }
  // extractive answer: the best sentences from the best pages, each with its source
  function answer(q, only = null) {
    const hits = search(q, 5, only);
    if (!hits.length) return { hits, parts: [], confidence: 0 };
    const qt = new Set(tokens(q)), top = hits[0].s;
    const cand = [];
    hits.filter(h => h.s >= top * .5).forEach((h, hi) => sentences(h.c.text).forEach((s, si) => {
      const st = tokens(s), hit = st.filter(w => qt.has(w)).length;
      if (hit) cand.push({ s, src: hi, score: hit / Math.sqrt(st.length + 2) * (h.s / top) + (si === 0 ? .05 : 0) });
    }));
    cand.sort((a, b) => b.score - a.score);
    const parts = [], used = new Set(), best = cand[0] ? cand[0].score : 0;
    for (const c of cand) { if (used.has(c.s) || parts.length >= 3 || c.score < best * .5) continue; used.add(c.s); parts.push(c); }
    const confidence = Math.min(1, hits[0].hit * .7 + Math.min(1, top / 6) * .3);
    return { hits, parts, confidence };
  }
  const highlight = (text, q, esc) => {
    const qt = new Set(tokens(q));
    return esc(text).replace(/[א-תa-zA-Z0-9]+/g, w => qt.has(stem(w.toLowerCase().replace(NIQQUD, ''))) ? `<mark>${w}</mark>` : w);
  };

  /* ---------- optional: Gemini writes the answer from the retrieved pages ---------- */
  async function gemini(key, q, hits, en) {
    const ctx = hits.map((h, i) => `[${i + 1}] (${h.c.name}, ${en ? 'page' : 'עמוד'} ${h.c.page})\n${h.c.text}`).join('\n\n');
    const prompt = (en
      ? 'Answer the student\'s question using ONLY the sources below. Cite every claim with [n]. If the sources do not contain the answer, say so. Be concise and clear.'
      : 'ענה על שאלת הסטודנט רק על סמך המקורות שלמטה, בעברית ברורה ותמציתית. אחרי כל טענה הוסף את מספר המקור בסוגריים מרובעים, למשל [1]. אם התשובה לא נמצאת במקורות, כתוב זאת במפורש.')
      + `\n\n${ctx}\n\n${en ? 'Question' : 'שאלה'}: ${q}`;
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${encodeURIComponent(key)}`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: .2 } })
    });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const j = await r.json();
    return j.candidates?.[0]?.content?.parts?.map(p => p.text).join('') || '';
  }

  window.Mekor = { readFile, allDocs, putDoc, delDoc, clearDocs, build, search, answer, highlight, tokens, sentences, gemini, get index() { return IDX; } };
})();
