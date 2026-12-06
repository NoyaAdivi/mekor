/* theme.js: Mekor's own look and motion ("study notebook").
   - draws the animated scene next to the greeting on the home screen
   - plays the entrance motion only when you move to another screen, never on a tap
   - keeps the scene moving smoothly when the screen redraws, and counts numbers up
   Nothing here changes data or behavior. Everything stops for reduced motion
   or when "stop animations" is on in the accessibility menu. */
(() => {
  'use strict';
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const still = () => RM || document.documentElement.classList.contains('nk-still');
  const T0 = performance.now();
  const SCENE = `<svg viewBox="0 0 360 210" xmlns="http://www.w3.org/2000/svg">
  <ellipse cx="180" cy="196" rx="146" ry="8" fill="var(--m-shadow)"/>
  <path d="M34 40q73-14 146 6v146q-73-20-146-6z" fill="var(--m-page)" stroke="var(--m-line)" stroke-width="2"/>
  <path d="M326 40q-73-14-146 6v146q73-20 146-6z" fill="var(--m-page)" stroke="var(--m-line)" stroke-width="2"/>
  <path d="M180 46v146" stroke="var(--m-line)" stroke-width="2"/>
  <g fill="var(--m-ink)" opacity=".2"><rect x="52" y="62" width="104" height="5" rx="2.5"/><rect x="52" y="78" width="92" height="5" rx="2.5"/><rect x="52" y="110" width="100" height="5" rx="2.5"/><rect x="52" y="126" width="80" height="5" rx="2.5"/><rect x="52" y="142" width="96" height="5" rx="2.5"/></g>
  <rect class="m-hl" x="50" y="90" width="108" height="13" rx="3" fill="var(--m-marker)"/>
  <rect x="52" y="94" width="98" height="5" rx="2.5" fill="var(--m-ink)" opacity=".45"/>
  <g fill="var(--m-ink)" opacity=".2"><rect x="204" y="62" width="100" height="5" rx="2.5"/><rect x="204" y="78" width="88" height="5" rx="2.5"/><rect x="204" y="94" width="96" height="5" rx="2.5"/><rect x="204" y="110" width="70" height="5" rx="2.5"/></g>
  <g class="m-flip"><path d="M180 46q73-20 146-6v146q-73-14-146 6z" fill="var(--m-lav)" stroke="var(--m-line)" stroke-width="2"/><g fill="var(--m-ink)" opacity=".18"><rect x="204" y="70" width="96" height="5" rx="2.5"/><rect x="204" y="86" width="80" height="5" rx="2.5"/><rect x="204" y="102" width="90" height="5" rx="2.5"/></g></g>
  <g class="m-pen"><g transform="rotate(-35)"><rect x="-6" y="-46" width="16" height="44" rx="5" fill="var(--m-marker-d)"/><rect x="-6" y="-52" width="16" height="10" rx="4" fill="var(--m-ink)" opacity=".7"/><path d="M-4-2h12l-3 8h-6z" fill="var(--m-ink)" opacity=".8"/></g></g>
  <g class="m-tag"><rect x="236" y="138" width="86" height="30" rx="15" fill="var(--m-mint)" stroke="var(--m-mint-d)" stroke-width="2"/><text x="279" y="159" text-anchor="middle" font-size="16" font-weight="700" fill="var(--m-mint-d)" class="m-hand" data-en="p. 12 ✓">עמ׳ 12 ✓</text></g>
  <g class="m-q"><circle cx="40" cy="30" r="18" fill="var(--m-pink)" stroke="var(--m-pink-d)" stroke-width="2"/><text x="40" y="37" text-anchor="middle" font-size="20" font-weight="700" fill="var(--m-pink-d)">?</text></g>
</svg>`;

  /* the scene is redrawn with the screen, so its animations continue from where they were */
  function scene() {
    const hello = document.querySelector('.hello');
    if (!hello || hello.querySelector('.t-scene')) return;
    const s = document.createElement('div');
    s.className = 't-scene';
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = SCENE;
    if (document.documentElement.lang === 'en') s.querySelectorAll('[data-en]').forEach(x => { x.textContent = x.dataset.en; });
    hello.appendChild(s);
    hello.classList.add('t-hello');
    if (s.getAnimations) requestAnimationFrame(() => s.getAnimations({ subtree: true }).forEach(a => { try { a.currentTime = performance.now() - T0; } catch (e) { } }));
  }

  /* numbers count up when a screen opens */
  function countUp(root) {
    root.querySelectorAll('.stat .n, .ring b, .big-n').forEach(el => {
      const txt = el.textContent, m = txt.match(/\d[\d,]*(\.\d+)?/);
      if (!m) return;
      const target = parseFloat(m[0].replace(/,/g, '')), dec = m[1] ? m[1].length - 1 : 0;
      if (!isFinite(target) || target === 0) return;
      const t0 = performance.now(), dur = 850;
      const step = now => {
        if (!el.isConnected) return;
        const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3), v = target * e;
        el.textContent = k < 1 ? txt.replace(m[0], dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-US')) : txt;
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  let lastView = null, timer = null;
  function onRender() {
    const main = document.getElementById('main');
    if (!main) return;
    scene();
    if (typeof extra === 'function') extra(main);
    const view = location.hash.slice(1) || 'home';
    if (view === lastView) return;
    lastView = view;
    if (still()) return;
    main.classList.add('t-enter');
    clearTimeout(timer);
    timer = setTimeout(() => main.classList.remove('t-enter'), 1400);
    countUp(main);
  }
  function start() {
    const main = document.getElementById('main');
    if (!main) return;
    
    let queued = false;
    new MutationObserver(() => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; onRender(); }); } })
      .observe(main, { childList: true, subtree: true });
    onRender();
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
})();
