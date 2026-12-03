"use strict";
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const store = {
  get(k, d) { try { const v = localStorage.getItem("mekor." + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem("mekor." + k, JSON.stringify(v)); } catch { /* storage unavailable */ } },
};

const state = { courses: [], course: null, docs: [], history: [], controller: null, pollTimer: null, lastQuery: "" };

async function api(path, opts = {}) {
  const res = await fetch(path, opts);
  const isJson = (res.headers.get("Content-Type") || "").includes("json");
  const data = isJson ? await res.json() : null;
  if (!res.ok) throw new Error((data && data.error) || "משהו השתבש");
  return data;
}
const post = (path, body, method = "POST") =>
  api(path, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

function toast(text, bad = false) {
  const t = document.createElement("div");
  t.className = "toast" + (bad ? " bad" : "");
  t.textContent = text;
  $("#toasts").append(t);
  setTimeout(() => t.remove(), 3500);
}

/* ---------- styled dialog instead of confirm/prompt ---------- */
function dialog({ title, text = "", input = null, ok = "אישור" }) {
  return new Promise((resolve) => {
    const d = $("#dialog"), inp = $("#dialogInput");
    $("#dialogTitle").textContent = title;
    $("#dialogText").textContent = text;
    $("#dialogOk").textContent = ok;
    inp.hidden = input === null;
    inp.value = input || "";
    d.hidden = false;
    (input === null ? $("#dialogOk") : inp).focus();
    const close = (val) => { d.hidden = true; $("#dialogOk").onclick = $("#dialogCancel").onclick = inp.onkeydown = null; resolve(val); };
    $("#dialogOk").onclick = () => close(input === null ? true : inp.value.trim() || null);
    $("#dialogCancel").onclick = () => close(null);
    inp.onkeydown = (e) => { if (e.key === "Enter") $("#dialogOk").click(); if (e.key === "Escape") close(null); };
  });
}

/* ---------- model status and setup ---------- */
async function checkStatus() {
  let s;
  try { s = await api("/api/status"); } catch { s = { ollama: false, setup: {} }; }
  const pill = $("#statusPill"), ready = s.ollama && s.chat_ready && s.embed_ready;
  pill.className = "pill " + (ready ? "ok" : "bad");
  pill.textContent = ready ? "המודלים מוכנים" : s.setup && s.setup.running ? "מורידים מודלים…" : "צריך הגדרה";
  const box = $("#setup");
  box.hidden = ready;
  if (!ready) {
    const bar = $("#setupBar");
    if (!s.ollama) {
      $("#setupTitle").textContent = "Ollama לא פועל";
      $("#setupText").textContent = "מקור משתמש ב-Ollama כדי להריץ את המודלים אצלך במחשב, בלי שום מידע שיוצא החוצה. מתקינים ופותחים אותו, ולוחצים על בדיקה שוב.";
      $("#pullBtn").hidden = true; $("#ollamaLink").hidden = false; bar.hidden = true;
    } else if (s.setup.running) {
      $("#setupTitle").textContent = "מורידים את המודלים";
      $("#setupText").textContent = `מוריד את ${s.setup.model || "המודל"}… זה קורה רק בפעם הראשונה.`;
      $("#pullBtn").hidden = true; $("#ollamaLink").hidden = true; bar.hidden = false;
      $("i", bar).style.width = Math.round((s.setup.progress || 0) * 100) + "%";
      setTimeout(checkStatus, 1500);
    } else {
      const missing = [!s.embed_ready && s.embed_model, !s.chat_ready && s.chat_model].filter(Boolean).join(" ו-");
      $("#setupTitle").textContent = "חסרים מודלים";
      $("#setupText").textContent = (s.setup.error ? `ההורדה נכשלה: ${s.setup.error}. ` : "") + `צריך להוריד את ${missing}. לוחצים על הכפתור וזה קורה לבד.`;
      $("#pullBtn").hidden = false; $("#ollamaLink").hidden = true; bar.hidden = true;
    }
  }
  return ready;
}
$("#statusPill").onclick = async () => { if (await checkStatus()) toast("הכל מוכן, אפשר לשאול"); else $("#setup").scrollIntoView({ behavior: "smooth" }); };
$("#recheckBtn").onclick = async () => { if (await checkStatus()) toast("מעולה, הכל מחובר"); else toast("עוד לא מוכן", true); };
$("#pullBtn").onclick = async () => {
  try { await post("/api/setup", {}); toast("ההורדה התחילה"); checkStatus(); } catch (e) { toast(e.message, true); }
};

/* ---------- courses ---------- */
async function loadCourses(selectId) {
  state.courses = await api("/api/courses");
  const ul = $("#courses");
  ul.innerHTML = state.courses.map((c) => `
    <li data-id="${c.id}" class="${state.course && state.course.id === c.id ? "active" : ""}">
      <span class="grow"><span class="name">${esc(c.name)}</span><span class="sub">${c.docs} קבצים</span></span>
      <button class="mini" data-act="rename" title="שינוי שם" aria-label="שינוי שם">✏️</button>
      <button class="mini" data-act="delete" title="מחיקה" aria-label="מחיקה">🗑️</button>
    </li>`).join("");
  $("#noCourses").hidden = state.courses.length > 0;
  const want = selectId ?? (state.course && state.course.id) ?? store.get("course", null);
  const found = state.courses.find((c) => c.id === want) || null;
  if (found && (!state.course || state.course.id !== found.id)) selectCourse(found.id);
  if (!found && state.course) selectCourse(null);
}

$("#courses").onclick = async (e) => {
  const li = e.target.closest("li"); if (!li) return;
  const id = +li.dataset.id, course = state.courses.find((c) => c.id === id);
  const act = e.target.closest("[data-act]")?.dataset.act;
  if (act === "rename") {
    const name = await dialog({ title: "שינוי שם הקורס", input: course.name, ok: "שמירה" });
    if (name) { await post(`/api/courses/${id}`, { name }, "PATCH"); loadCourses(); toast("השם עודכן"); }
  } else if (act === "delete") {
    if (await dialog({ title: `למחוק את "${course.name}"?`, text: "כל הקבצים של הקורס יימחקו מהמחשב. אי אפשר לבטל את זה.", ok: "מחיקה" })) {
      await api(`/api/courses/${id}`, { method: "DELETE" });
      if (state.course && state.course.id === id) state.course = null;
      loadCourses(); toast("הקורס נמחק");
    }
  } else selectCourse(id);
};

function openCourseForm() { $("#courseForm").hidden = false; $("#courseName").focus(); }
$("#addCourseBtn").onclick = () => { const f = $("#courseForm"); f.hidden = !f.hidden; if (!f.hidden) $("#courseName").focus(); };
$("#startBtn").onclick = openCourseForm;
$("#courseForm").onsubmit = async (e) => {
  e.preventDefault();
  try {
    const c = await post("/api/courses", { name: $("#courseName").value });
    $("#courseName").value = ""; $("#courseForm").hidden = true;
    await loadCourses(c.id); toast("הקורס נוצר. עכשיו מעלים חומרים");
  } catch (err) { toast(err.message, true); }
};

function selectCourse(id) {
  state.course = state.courses.find((c) => c.id === id) || null;
  store.set("course", id);
  $$("#courses li").forEach((li) => li.classList.toggle("active", +li.dataset.id === id));
  $("#docsCard").hidden = $("#courseMain").hidden = !state.course;
  $("#noCourseMain").hidden = !!state.course;
  resetChat();
  resetQuiz();
  if (state.course) loadDocs();
}

/* ---------- documents ---------- */
async function loadDocs() {
  if (!state.course) return;
  const cid = state.course.id;
  state.docs = await api(`/api/courses/${cid}/documents`);
  if (!state.course || state.course.id !== cid) return;
  $("#docs").innerHTML = state.docs.map((d) => {
    const label = { ready: "מוכן", processing: "בעיבוד", error: "שגיאה" }[d.status];
    return `<li data-id="${d.id}">
      <span class="grow"><span class="name" title="${esc(d.name)}">${esc(d.name)}</span>
      <span class="sub">${d.status === "ready" ? `${d.pages} ${d.ext === ".pptx" ? "שקפים" : [".pdf", ".docx"].includes(d.ext) ? "עמודים" : "קטעים"}` : ""}</span></span>
      <span class="tag ${d.status}">${label}</span>
      <a class="mini" href="/api/documents/${d.id}/file" target="_blank" rel="noopener" title="פתיחת הקובץ" aria-label="פתיחת הקובץ">↗️</a>
      ${d.status === "error" ? `<button class="mini" data-act="retry" title="ניסיון חוזר" aria-label="ניסיון חוזר">🔄</button>` : ""}
      <button class="mini" data-act="delete" title="מחיקה" aria-label="מחיקה">🗑️</button>
      ${d.status === "processing" ? `<div class="progress"><i style="width:${Math.round(d.progress * 100)}%"></i></div>` : ""}
      ${d.error ? `<div class="err">${esc(d.error)}</div>` : ""}
    </li>`;
  }).join("");
  $("#quizDoc").innerHTML = `<option value="">כל החומרים</option>` +
    state.docs.filter((d) => d.status === "ready").map((d) => `<option value="${d.id}">${esc(d.name)}</option>`).join("");
  clearTimeout(state.pollTimer);
  if (state.docs.some((d) => d.status === "processing")) state.pollTimer = setTimeout(loadDocs, 1200);
  else loadCourses();
}

$("#docs").onclick = async (e) => {
  const btn = e.target.closest("button[data-act]"); if (!btn) return;
  const id = +btn.closest("li").dataset.id, doc = state.docs.find((d) => d.id === id);
  if (btn.dataset.act === "retry") { await post(`/api/documents/${id}/retry`, {}); loadDocs(); }
  if (btn.dataset.act === "delete" && await dialog({ title: `למחוק את "${doc.name}"?`, text: "הקובץ יוסר מהקורס.", ok: "מחיקה" })) {
    await api(`/api/documents/${id}`, { method: "DELETE" }); loadDocs(); toast("הקובץ נמחק");
  }
};

async function upload(files) {
  if (!state.course) return;
  for (const f of files) {
    try {
      await api(`/api/courses/${state.course.id}/upload?name=${encodeURIComponent(f.name)}`, { method: "POST", body: f });
      toast(`${f.name} עלה ונמצא בעיבוד`);
    } catch (e) { toast(`${f.name}: ${e.message}`, true); }
  }
  loadDocs();
}
const drop = $("#drop");
$("#fileInput").onchange = (e) => { upload([...e.target.files]); e.target.value = ""; };
drop.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); $("#fileInput").click(); } };
["dragenter", "dragover"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("over"); }));
["dragleave", "drop"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove("over"); }));
drop.addEventListener("drop", (e) => upload([...e.dataTransfer.files]));

/* ---------- tabs ---------- */
$$(".tab").forEach((t) => t.onclick = () => {
  $$(".tab").forEach((x) => x.classList.toggle("active", x === t));
  $("#tab-ask").hidden = t.dataset.tab !== "ask";
  $("#tab-quiz").hidden = t.dataset.tab !== "quiz";
  $("#clearChat").hidden = t.dataset.tab !== "ask";
});

/* ---------- chat ---------- */
function renderMarkdown(text, nSources = 0) {
  const lines = esc(text).split("\n"), out = [];
  let list = null;
  for (const raw of lines) {
    const m = raw.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)$/);
    if (m) { if (!list) { list = []; } list.push(`<li>${m[1]}</li>`); continue; }
    if (list) { out.push(`<ul>${list.join("")}</ul>`); list = null; }
    if (raw.trim()) out.push(`<p>${raw}</p>`);
  }
  if (list) out.push(`<ul>${list.join("")}</ul>`);
  return out.join("")
    .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\[(\d+)\]/g, (m, n) => +n >= 1 && +n <= nSources ? `<button class="cite" data-n="${n}" title="מעבר למקור">${n}</button>` : "");
}

function resetChat() {
  if (state.controller) state.controller.abort();
  state.history = [];
  $$("#chat .msg").forEach((m) => m.remove());
  $("#chatEmpty").hidden = false;
}
$("#clearChat").onclick = () => { resetChat(); toast("התחלנו שיחה חדשה"); };

function addMsg(cls, html) {
  $("#chatEmpty").hidden = true;
  const div = document.createElement("div");
  div.className = "msg " + cls;
  div.innerHTML = html;
  $("#chat").append(div);
  div.scrollIntoView({ behavior: "smooth", block: "end" });
  return div;
}

function renderSources(box, sources, cited) {
  if (!sources.length) return;
  const used = cited.map((n) => n - 1), rest = sources.map((_, i) => i).filter((i) => !used.includes(i));
  const btn = (i) => `<button class="src ${used.includes(i) ? "used" : ""}" data-i="${i}">
      <b>[${i + 1}]</b> ${esc(sources[i].doc_name)} · ${sources[i].unit} ${sources[i].page}</button>`;
  box.innerHTML = (used.length ? `<span class="label">המקורות שבתשובה</span>${used.map(btn).join("")}` : "") +
    (rest.length ? `<span class="label">עוד קטעים שנמצאו</span>${rest.map(btn).join("")}` : "");
}

async function ask(question) {
  if (!state.course || state.controller) return;
  question = question.trim(); if (!question) return;
  state.lastQuery = question;
  addMsg("user", esc(question));
  const bot = addMsg("bot", `<div class="body"><span class="thinking"><i></i><i></i><i></i></span></div><div class="sources"></div>`);
  const body = $(".body", bot), srcBox = $(".sources", bot);
  let text = "", sources = [];
  state.controller = new AbortController();
  $("#sendBtn").hidden = true; $("#stopBtn").hidden = false;
  try {
    const res = await fetch("/api/ask", {
      method: "POST", headers: { "Content-Type": "application/json" }, signal: state.controller.signal,
      body: JSON.stringify({ course_id: state.course.id, question, history: state.history }),
    });
    if (!res.ok) throw new Error((await res.json()).error);
    const reader = res.body.getReader(), dec = new TextDecoder();
    let buf = "";
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      const parts = buf.split("\n\n"); buf = parts.pop();
      for (const p of parts) {
        if (!p.startsWith("data: ")) continue;
        const ev = JSON.parse(p.slice(6));
        if (ev.type === "sources") { sources = ev.sources; bot._sources = sources; }
        if (ev.type === "token") { text += ev.text; body.innerHTML = renderMarkdown(text, sources.length); body.classList.add("typing"); }
        if (ev.type === "error") throw new Error(ev.message);
        if (ev.type === "done") renderSources(srcBox, sources, ev.cited);
      }
      bot.scrollIntoView({ block: "end" });
    }
    body.classList.remove("typing");
    state.history.push({ role: "user", content: question }, { role: "assistant", content: text });
    const tools = document.createElement("div");
    tools.className = "msg-tools";
    tools.innerHTML = `<button class="btn ghost small" data-act="copy">העתקת התשובה</button>`;
    tools.firstChild.onclick = () => navigator.clipboard.writeText(text).then(() => toast("התשובה הועתקה"), () => toast("לא הצלחנו להעתיק", true));
    bot.append(tools);
  } catch (e) {
    body.classList.remove("typing");
    if (e.name === "AbortError") { body.innerHTML = renderMarkdown(text + "\n\n(נעצר)", sources.length); renderSources(srcBox, sources, []); }
    else { bot.classList.add("error"); body.textContent = e.message; }
  } finally {
    state.controller = null;
    $("#sendBtn").hidden = false; $("#stopBtn").hidden = true;
  }
}

$("#askForm").onsubmit = (e) => { e.preventDefault(); const q = $("#question"); ask(q.value); q.value = ""; q.style.height = ""; };
$("#question").onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); $("#askForm").requestSubmit(); } };
$("#question").oninput = (e) => { e.target.style.height = "auto"; e.target.style.height = e.target.scrollHeight + "px"; };
$("#stopBtn").onclick = () => state.controller && state.controller.abort();
$$(".example").forEach((b) => b.onclick = () => ask(b.textContent));
$("#chat").onclick = (e) => {
  const bot = e.target.closest(".msg.bot"); if (!bot || !bot._sources) return;
  const cite = e.target.closest(".cite"), src = e.target.closest(".src");
  const i = cite ? +cite.dataset.n - 1 : src ? +src.dataset.i : -1;
  if (bot._sources[i]) openSource(bot._sources[i], state.lastQuery);
};

/* ---------- source drawer ---------- */
function highlight(text, query) {
  const words = (query || "").split(/[\s,.?!:;"'()]+/).filter((w) => w.length > 3)
    .flatMap((w) => /^[והבכלמש]/.test(w) && w.length > 4 ? [w, w.slice(1)] : [w]);
  let html = esc(text);
  for (const w of [...new Set(words)].sort((a, b) => b.length - a.length)) {
    html = html.replace(new RegExp(esc(w).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g"), "<mark>$&</mark>");
  }
  return html;
}

function openSource(src, query) {
  $("#drawerTitle").textContent = src.doc_name;
  $("#drawerMeta").textContent = `${src.unit} ${src.page}`;
  const badges = [];
  if (src.keyword_rank != null) badges.push(`<span class="chip">🔤 התאמת מילים · מקום ${src.keyword_rank + 1}</span>`);
  if (src.vector_rank != null) badges.push(`<span class="chip">🧠 התאמת משמעות · מקום ${src.vector_rank + 1}</span>`);
  $("#drawerBadges").innerHTML = badges.join("");
  $("#drawerText").innerHTML = highlight(src.text, query);
  const open = $("#drawerOpen");
  open.href = `/api/documents/${src.doc_id}/file` + (src.ext === ".pdf" ? `#page=${src.page}` : "");
  open.textContent = src.ext === ".pdf" ? `פתיחת ה-PDF בעמוד ${src.page}` : "הורדת הקובץ המקורי";
  $("#drawerCopy").onclick = () => navigator.clipboard.writeText(src.text).then(() => toast("הקטע הועתק"), () => toast("לא הצלחנו להעתיק", true));
  $("#drawer").classList.add("open"); $("#drawer").setAttribute("aria-hidden", "false"); $("#scrim").hidden = false;
}
function closeDrawer() { $("#drawer").classList.remove("open"); $("#drawer").setAttribute("aria-hidden", "true"); $("#scrim").hidden = true; }
$("#drawerClose").onclick = $("#scrim").onclick = closeDrawer;
document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeDrawer(); $("#a11yPanel").hidden = true; } });

/* ---------- quiz ---------- */
function resetQuiz() {
  $("#quiz").innerHTML = `<div class="empty small-empty"><h3>מבחן תרגול מהחומר שלכם</h3>
    <p>כל שאלה נכתבת מתוך קטע אמיתי בחומר, ואחרי שעונים רואים הסבר ואת העמוד שממנו היא נלקחה.</p></div>`;
}
$("#quizForm").onsubmit = async (e) => {
  e.preventDefault();
  if (!state.course) return;
  const btn = $("#quizBtn");
  btn.disabled = true; btn.textContent = "כותבים שאלות…";
  $("#quiz").innerHTML = `<div class="empty small-empty"><span class="thinking"><i></i><i></i><i></i></span><p>המודל קורא את החומר וכותב שאלות. זה לוקח כמה שניות לכל שאלה.</p></div>`;
  try {
    const qs = await post("/api/quiz", { course_id: state.course.id, count: +$("#quizCount").value, doc_id: $("#quizDoc").value || null });
    renderQuiz(qs);
  } catch (err) { resetQuiz(); toast(err.message, true); }
  finally { btn.disabled = false; btn.textContent = "יצירת מבחן"; }
};

function renderQuiz(qs) {
  let answered = 0, right = 0;
  const box = $("#quiz");
  box.innerHTML = qs.map((q, i) => `
    <div class="q" data-i="${i}" style="animation-delay:${i * 80}ms">
      <h4>${i + 1}. ${esc(q.question)}</h4>
      <div class="opts">${q.options.map((o, j) => `<button class="opt" data-j="${j}">${esc(o)}</button>`).join("")}</div>
    </div>`).join("");
  box.onclick = (e) => {
    const opt = e.target.closest(".opt"), srcBtn = e.target.closest(".src");
    if (srcBtn) { const q = qs[+srcBtn.dataset.q]; return openSource({ ...q.source, text: "טוען…" }, ""), loadChunk(q.source); }
    if (!opt || opt.disabled) return;
    const card = opt.closest(".q"), q = qs[+card.dataset.i], j = +opt.dataset.j;
    $$(".opt", card).forEach((b, k) => { b.disabled = true; if (k === q.answer) b.classList.add("right"); });
    if (j === q.answer) right++; else opt.classList.add("wrong");
    answered++;
    const ex = document.createElement("div");
    ex.className = "explain";
    ex.innerHTML = `${j === q.answer ? "✅ נכון!" : "❌ לא בדיוק."} ${esc(q.explanation)}
      <div class="sources"><button class="src" data-q="${card.dataset.i}">📖 ${esc(q.source.doc_name)} · ${q.source.unit} ${q.source.page}</button></div>`;
    card.append(ex);
    if (answered === qs.length) {
      const s = document.createElement("div");
      s.className = "score";
      s.innerHTML = `<b>${right} מתוך ${qs.length}</b>${right === qs.length ? "מושלם! 🎉" : "כדאי לחזור לעמודים של השאלות שפספסתם"}
        <div style="margin-top:10px"><button class="btn small" id="againBtn">מבחן חדש</button></div>`;
      box.append(s);
      $("#againBtn").onclick = () => $("#quizForm").requestSubmit();
      s.scrollIntoView({ behavior: "smooth" });
    }
  };
}
async function loadChunk(source) {
  try { const c = await api(`/api/chunks/${source.chunk_id}`); $("#drawerText").textContent = c.text; }
  catch (e) { $("#drawerText").textContent = e.message; }
}

/* ---------- theme ---------- */
function applyTheme(dark) { document.body.classList.toggle("dark", dark); $("#themeBtn").textContent = dark ? "☀️" : "🌙"; store.set("dark", dark); }
$("#themeBtn").onclick = () => applyTheme(!document.body.classList.contains("dark"));
applyTheme(store.get("dark", matchMedia("(prefers-color-scheme: dark)").matches));

/* ---------- accessibility (draggable) ---------- */
const a11y = Object.assign({ fs: 16, contrast: false, links: false, motion: false }, store.get("a11y", {}));
function applyA11y() {
  document.documentElement.style.setProperty("--fs", a11y.fs + "px");
  document.body.classList.toggle("contrast", a11y.contrast);
  document.body.classList.toggle("links", a11y.links);
  document.body.classList.toggle("no-motion", a11y.motion);
  store.set("a11y", a11y);
}
applyA11y();
$("#a11yPanel").onclick = (e) => {
  const act = e.target.dataset.a11y; if (!act) return;
  if (act === "bigger") a11y.fs = Math.min(22, a11y.fs + 1);
  if (act === "smaller") a11y.fs = Math.max(13, a11y.fs - 1);
  if (act === "contrast") a11y.contrast = !a11y.contrast;
  if (act === "links") a11y.links = !a11y.links;
  if (act === "motion") a11y.motion = !a11y.motion;
  if (act === "reset") Object.assign(a11y, { fs: 16, contrast: false, links: false, motion: false });
  applyA11y();
};
(function draggable() {
  const btn = $("#a11yBtn"), panel = $("#a11yPanel");
  const pos = store.get("a11yPos", null);
  if (pos) Object.assign(btn.style, { left: pos.x + "px", top: pos.y + "px", right: "auto", bottom: "auto" });
  let start = null, moved = false;
  btn.addEventListener("pointerdown", (e) => {
    const r = btn.getBoundingClientRect();
    start = { dx: e.clientX - r.left, dy: e.clientY - r.top, x: e.clientX, y: e.clientY }; moved = false;
    btn.setPointerCapture(e.pointerId);
  });
  btn.addEventListener("pointermove", (e) => {
    if (!start) return;
    if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 5) moved = true;
    if (!moved) return;
    btn.classList.add("dragging");
    const x = Math.min(innerWidth - btn.offsetWidth, Math.max(0, e.clientX - start.dx));
    const y = Math.min(innerHeight - btn.offsetHeight, Math.max(0, e.clientY - start.dy));
    Object.assign(btn.style, { left: x + "px", top: y + "px", right: "auto", bottom: "auto" });
    panel.hidden = true;
  });
  btn.addEventListener("pointerup", () => {
    btn.classList.remove("dragging");
    if (moved) { const r = btn.getBoundingClientRect(); store.set("a11yPos", { x: r.left, y: r.top }); }
    else {
      panel.hidden = !panel.hidden;
      if (!panel.hidden) {
        const r = btn.getBoundingClientRect();
        panel.style.left = Math.min(innerWidth - 210, Math.max(10, r.left - 70)) + "px";
        panel.style.top = (r.top > 300 ? r.top - panel.offsetHeight - 10 : r.bottom + 10) + "px";
      }
    }
    start = null;
  });
})();

/* ---------- start ---------- */
checkStatus();
loadCourses().catch((e) => toast(e.message, true));
