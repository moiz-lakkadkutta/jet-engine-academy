/* Jet Engine Academy · unit page shell, the "Stage" page (kit/DESIGN.md §13; plan finish-2026-12-20, lane P2).
   tools/build-units.mjs builds each unit, modules/NN-name/lessons/<unit>/, into one self-contained page,
   modules/NN-name/units/<unit>.html, and puts this file at the end of its <body>, after the unit's own markup and script.
   It turns the unit's authored page (sections #check, #watch, #practise, #do, #deep, #gate, details #outcomes and #key)
   into one routed document:
     course bar (Back to the owning module's concept) · an always-dark stage (the picture) · one sheet (words and controls)
     routes: (none) the unit home · #review (the unit's #check) · #watch · #practise · #do · #deep (exam depth, optional)
   It reads, never changes, the unit's own logic: the parts still run through JetPractice exactly as on the authored page.

   Contract with the build: window.JET_UNIT = { id, title, path, module: { key, short, href }, concept, skills, pre, deep, hub }
   is set before this file runs. The narrated lesson (window.LESSON) is in the page; its voice is a JSON block,
   <script type="application/json" id="u-voice">, parsed here after the first paint (the Watch's "Loading" state).

   Unit-id contract and events for the course (lane P2b reads these; nothing here writes kit/course storage):
     window.JetUnit = { id, path, module, concept, parts(), status() }   path is 'modules/NN-name/units/<id>.html'
     window 'jet:complete' { detail: { unit: path, id, part: 'review'|'watch'|'practise'|'do'|'unit', from: null, at } }
       fired once per part the first time this page sees it done (the shape of kit/course's own jet:complete, plus id and part) */
(function () {
'use strict';
const U = window.JET_UNIT, L = window.LESSON, P = window.JetPractice;
if (!U || !P) return;
const D = document, $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)];
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const RM = () => (window.JetTheme ? JetTheme.reducedMotion() : matchMedia('(prefers-reduced-motion: reduce)').matches);
if (RM()) D.documentElement.classList.add('rm');
const phone = () => matchMedia('(max-width:599.98px)').matches;   // --bp-phone (600 px)

/* storage: every part still works without it; progress lasts for the open page (§13 "The storage-off notice") */
const storageOK = (() => { try { const k = '__jet_probe'; localStorage.setItem(k, '1'); localStorage.removeItem(k); return true; } catch (e) { return false; } })();
const sget = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const sset = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

/* ---------- the unit's own parts, read from its authored markup ---------- */
const src = $('#main');   // the unit's <main class="wrap">, renamed a div by the build
const SEC = { review: $('#check'), watch: $('#watch'), practise: $('#practise'), do: $('#do'), deep: $('#deep') };
const NAMES = { review: 'Review', watch: 'Watch', practise: 'Practise', do: 'Do', deep: 'Exam depth' };
const PARTS = ['review', 'watch', 'practise', 'do'].filter(k => SEC[k]);
const ROUTES = [...PARTS, ...(SEC.deep ? ['deep'] : [])];
const why = k => (SEC[k] && $('.why', SEC[k]) ? $('.why', SEC[k]).textContent : '');
const minutes = k => { const m = /(?:about|About)\s+(\d+(?:\s*(?:to|–)\s*\d+)?)\s*min/.exec(why(k)) || /(\d+(?:\s*(?:to|–)\s*\d+)?)\s*min\b/.exec(why(k)); return m ? m[1].replace(/\s*–\s*/, ' to ') + ' min' : ''; };
const doTitle = () => { const h = SEC.do && $('h2', SEC.do); const t = h ? h.textContent.replace(/^\s*\d+\s*·\s*/, '').replace(/^Do:\s*/i, '').trim() : ''; return t ? t[0].toUpperCase() + t.slice(1) : 'The design task'; };
const preFrom = [...new Set((U.pre || []).map(id => id.split('.')[0]))].join(' and ');

/* ---------- progress, from JetPractice (the unit's own rule: every skill mastered and the design task passed) ---------- */
function status() {
  const st = P.state(), done = st.done || {}, sk = U.skills || [];
  const mastered = sk.filter(id => P.skill(id).mastered).length;
  const tries = [...sk, ...(U.deep || [])].reduce((a, id) => a + (P.skill(id).tries || 0), 0);
  const d = { review: !!done[U.id + '.check'], watch: !!done[U.id + '.watch'], practise: sk.length > 0 && mastered === sk.length, do: !!done[U.id + '.design'] };
  const all = d.practise && d.do;
  const faded = !all && !!done[U.id + '.mastered'] && sk.some(id => P.skill(id).last === 'faded');
  const started = PARTS.some(k => d[k]) || tries > 0;
  return { done: d, mastered, of: sk.length, all, faded, started, next: PARTS.find(k => !d[k]) || null };
}
/* when mastered skills come back, in words (the authored page's own phrasing): "tomorrow, 3 skills" */
function nextReview() {
  const ms = Object.values(P.state().skills).filter(s => s.mastered && s.due);
  if (ms.some(s => s.due <= Date.now())) return '';   // one is already due: no "next review" line rather than a wrong one (§13)
  const ds = ms.map(s => Math.max(1, Math.round((s.due - Date.now()) / 864e5)));
  if (!ds.length) return ''; const d = Math.min(...ds), n = ds.filter(x => x === d).length;
  return `${d === 1 ? 'tomorrow' : 'in ' + d + ' days'}, ${n} skill${n > 1 ? 's' : ''}`;
}
/* Practise on the home: from the first finished problem, or once Watch is done, how many skills are mastered and how many types of problem are done.
   Each half stays whole; where the second goes to a line of its own the dot before it is out of sight, but still in the text */
const practised = () => (U.skills || []).some(id => P.skill(id).tries > 0);
const typesDone = () => (U.skills || []).map(id => { const t = P.types(id); return P.skill(id).mastered ? { ...t, done: t.all } : t; }).filter(t => t.all > 1).reduce((a, t) => ({ done: a.done + t.done, all: a.all + t.all }), { done: 0, all: 0 });
const lineHTML = (k, s) => { const t = typesDone(), w = partLine(k, s); return k === 'practise' && w.endsWith('mastered') && !s.done.practise && t.all ? `<span class="two"><span>${esc(w)}</span><span><span class="dot"> · </span>${t.done} of ${t.all} problem types done</span></span>` : esc(w); };
function partLine(k, s) {
  const t = minutes(k), dot = t ? ' · ' + t : '';
  if (k === 'review') return s.done.review ? 'Done' : `${(U.pre || []).length} question${(U.pre || []).length === 1 ? '' : 's'}${preFrom ? ' from ' + preFrom : ''}${dot}`;
  if (k === 'watch') return s.done.watch ? 'Watched' : `${L && L.chapters ? L.chapters.length + ' chapters' : 'The narrated lesson'}${dot}`;
  if (k === 'practise') return s.mastered || practised() || s.done.watch ? `${s.mastered} of ${s.of} skills mastered` : `${s.of} skills${dot}`;
  if (k === 'do') return s.done.do ? 'Passed' : doTitle() + dot;
  return '';
}

/* ---------- the page frame ---------- */
const body = D.body;
body.classList.add('u-page');
const backHref = U.module.href, backLabel = `Back to ${U.module.short}${U.concept ? ': ' + U.concept.name : ''}`;
const hubHref = U.hub;
const allA = $('.top a[data-unit-href]', src);   // the authored header's "All units" link: its header is not shown here, so the link lives in the ⋯ menu, on desktop too
const bar = D.createElement('header');
bar.className = 'cbar'; bar.id = 'u-bar';
bar.innerHTML = `<a class="ic desk" id="u-hub" href="${esc(hubHref)}" aria-label="Course hub"><span aria-hidden="true">⌂</span></a>
  <a class="cb-back" id="u-back" href="${esc(backHref)}" aria-label="${esc(backLabel)}"><span aria-hidden="true">‹</span><span class="cb-t">${esc(U.module.short)}</span></a>
  <span class="cb-title" id="u-title"></span>
  <button class="ic desk" type="button" id="u-theme" aria-label="Switch to the dark theme"><span aria-hidden="true">◐</span></button>
  <span class="cb-more${allA ? '' : ' phone'}"><button class="ic" type="button" id="u-more" aria-haspopup="true" aria-expanded="false" aria-controls="u-menu" aria-label="More: course hub,${allA ? ' ' + esc(allA.textContent.trim().toLowerCase()) + ',' : ''} theme"><span aria-hidden="true">⋯</span></button>
    <span class="cb-menu" id="u-menu" hidden><a href="${esc(hubHref)}">Course hub</a>${allA ? `<a id="u-all" href="${esc(allA.getAttribute('href'))}">${esc(allA.textContent.trim())}</a>` : ''}<button type="button" id="u-theme2">Dark theme</button></span></span>`;
const main = D.createElement('main');
main.className = 'u-main'; main.id = 'u-main';
main.innerHTML = `<section class="u-stage" id="u-stage" aria-label="Picture">
    <p class="u-chap" id="u-chap" hidden></p>
    <div class="u-snotes" id="u-snotes"></div>
    <div class="u-fig" id="u-fig"></div>
    <div class="u-watchstage" id="u-ws" hidden></div>
    <p class="u-stagecap" id="u-stagecap" aria-live="polite"></p>
    <div class="u-resume" id="u-resume" role="group" aria-labelledby="u-resq" hidden></div>
  </section>
  <section class="u-sheet" id="u-sheet" aria-label="Unit ${esc(U.id)}">
    <button class="u-handle" id="u-handle" type="button" aria-controls="u-sheet"><span aria-hidden="true"></span></button>
    <div class="u-peek" id="u-peek"><span class="u-peek-t" id="u-peek-t"></span><button class="btn primary" id="u-peek-go" type="button"></button></div>
    <div class="u-scroll" id="u-scroll">
      <nav class="u-seg" id="u-seg" aria-label="Parts of the unit" hidden></nav>
      <div class="u-notes" id="u-notes"></div>
      <div class="u-home" id="u-home"></div>
      <div class="u-parts-host" id="u-host"></div>
    </div>
  </section>
  <section class="u-panel" id="u-panel" role="dialog" aria-modal="false" aria-labelledby="u-panel-h" hidden></section>`;
body.prepend(main); body.prepend(bar);
const skip = D.createElement('a'); skip.className = 'skip'; skip.href = '#u-sheet'; skip.textContent = 'Skip to the unit'; body.prepend(skip);
skip.addEventListener('click', e => { e.preventDefault(); skipIn(); });   // never a route: #u-sheet in the address would open the home
src.hidden = true; src.setAttribute('aria-hidden', 'true');
const stage = $('#u-stage'), sheet = $('#u-sheet'), scroller = $('#u-scroll'), home = $('#u-home'), host = $('#u-host'), seg = $('#u-seg');

/* the parts move from the authored page onto the sheet, one shown at a time */
const holder = {};
ROUTES.forEach(k => {
  const h = D.createElement('div'); h.className = 'u-part'; h.dataset.part = k; h.hidden = true;
  const sec = SEC[k]; h.appendChild(sec); host.appendChild(h); holder[k] = h;
  const hd = $('h2', sec); if (hd) { hd.tabIndex = -1; hd.classList.add('u-ph'); }
});
/* the Watch: the player mounts on the sheet ([data-lesson-root]); its picture parts go onto the stage (jet:lesson-mount) */
if (SEC.watch && L) {
  const m = $('.mount', SEC.watch); m.innerHTML = ''; m.className = 'u-lesson'; m.setAttribute('data-lesson-root', '');
  L.voiceLoading = !!(U.voice || $('#u-voice'));
  L.back = backHref; L.backLabel = backLabel;
  const local = h => (typeof h === 'string' ? h.replace(/^(?:\.\/)?index\.html(?=#|$)/, '').replace(/^(?:\.\/)?watch\.html$/, '#watch') || '#' : h);
  if (L.keyHref) L.keyHref = local(L.keyHref);
  if (L.next && L.next.href) L.next.href = local(L.next.href);
  (L.steps || []).forEach(b => { if (b.card && b.card.cta) b.card.cta.href = local(b.card.cta.href); });
}
/* links the authored page writes to its own files: here watch.html is the #watch route and index.html this page. They are put
   right whenever they are drawn (a part's end buttons come long after the start), before anyone can press them */
const OWNF = /^(?:\.\/)?(watch|index)\.html(?:#(.*))?$/;
const ownLinks = () => $$('a[href*="watch.html"], a[href*="index.html"]').forEach(a => { const m = OWNF.exec(a.getAttribute('href')); if (m) a.setAttribute('href', m[1] === 'watch' ? '#watch' + (m[2] ? '&' + m[2] : '') : '#' + (m[2] || '')); });
ownLinks(); [sheet, $('#u-panel')].forEach(e => new MutationObserver(ownLinks).observe(e, { subtree: true, childList: true, attributes: true, attributeFilter: ['href'] }));

/* ---------- theme ---------- */
const themeSync = () => { const dark = window.JetTheme ? JetTheme.current() === 'dark' : false, t = `Switch to the ${dark ? 'light' : 'dark'} theme`;
  $('#u-theme').setAttribute('aria-label', t); $('#u-theme').title = t; $('#u-theme2').textContent = dark ? 'Light theme' : 'Dark theme'; };
const toggleTheme = () => { if (window.JetTheme) JetTheme.toggle(); themeSync(); };
$('#u-theme').onclick = toggleTheme; $('#u-theme2').onclick = () => { toggleTheme(); closeMenu(); };
if (window.JetTheme) JetTheme.subscribe(themeSync); themeSync();
const menu = $('#u-menu'), more = $('#u-more');
const closeMenu = (focus) => { menu.hidden = true; more.setAttribute('aria-expanded', 'false'); if (focus) more.focus(); };
more.onclick = () => { const open = menu.hidden; menu.hidden = !open; more.setAttribute('aria-expanded', String(open)); if (open) $('a, button', menu).focus(); };
menu.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); closeMenu(true); } });
D.addEventListener('click', e => { if (!menu.hidden && !e.target.closest('.cb-more')) closeMenu(); });

/* the travelling fragment (#jp=…&deck=…, kit/course) on the course links, refreshed when one is followed */
const carry = a => { if (!window.JetCourse || !JetCourse.fragment) return; try { const base = a.getAttribute('href').split('#'); const own = base[1] ? Object.fromEntries(base[1].split('&').map(p => p.split('=')).filter(p => p[0] && p[0] !== 'jp' && p[0] !== 'deck').map(([k, v]) => [k, decodeURIComponent(v || '')])) : null; a.setAttribute('href', base[0] + JetCourse.fragment(own)); } catch (e) {} };
[$('#u-back'), $('#u-hub'), $('a', menu)].forEach(a => { carry(a); a.addEventListener('pointerdown', () => carry(a)); a.addEventListener('keydown', e => { if (e.key === 'Enter') carry(a); }); });

/* ---------- notices: one line, dismissible, never a modal (§8 pattern) ---------- */
const shown = new Set(), dismissed = new Set(), WATCH_N = ['blocked', 'fallback', 'novoice'], pendingN = {};
function notice(where, key, html, { once = true } = {}) {
  /* a voice state belongs to the Watch: kept until the learner is on #watch, then shown there (and again on each return,
     until dismissed) */
  if (WATCH_N.includes(key)) { if (dismissed.has(key)) return; pendingN[key] = [where, html]; if (route() !== 'watch') return; }
  else { if (once && shown.has(key)) return; shown.add(key); }
  if (WATCH_N.includes(key) && $(`[data-n="${key}"]`)) return $(`[data-n="${key}"]`);
  const box = where === 'stage' && !phone() ? $('#u-snotes') : $('#u-notes');   // "at the top of the stage or sheet" (§13): on a phone the sheet, so a notice never covers the picture
  $$(`[data-n="${key}"]`, box).forEach(n => n.remove());
  const n = D.createElement('div'); n.className = 'notice' + (box.id === 'u-snotes' ? ' stage' : ''); n.dataset.n = key; n.setAttribute('role', 'status');
  n.innerHTML = `<p>${html}</p><button class="x" type="button" aria-label="Dismiss this notice">×</button>`;
  $('.x', n).onclick = () => { const f = n.contains(D.activeElement); n.remove(); dismissed.add(key); delete pendingN[key]; if (f) (route() === 'watch' ? $('#play') : $('#u-seg a[aria-current], #u-home .btn.primary, #u-scroll a, #u-scroll button'))?.focus(); };
  box.appendChild(n); return n;
}
const dropNotice = key => $$(`[data-n="${key}"]`).forEach(n => n.remove());
if (!storageOK) notice('sheet', 'storage', 'Your progress can’t be saved in this browser, so it lasts until you close this page.');

/* ---------- the stage: what it shows on each route ---------- */
const fig = $('#u-fig'), ws = $('#u-ws'), cap = $('#u-stagecap');
const hookSVG = L && L.steps && L.steps.find(b => b.pic) ? L.steps.find(b => b.pic).pic : '';
/* the stage's copy of a picture has ids of its own. Two copies are in the page at once (the home's or a part's here, the Watch's
   in #u-ws, a live model's in the sheet), and url(#id) takes the first in the page even when that one is hidden: a hidden
   arrowhead, gradient or clip draws nothing. Written into the text, so attributes, links, ARIA and the picture's <style> agree */
const ownIds = t => { t = String(t || ''); const ids = new Set([...t.matchAll(/\sid="([^"]+)"/g)].map(m => m[1])), own = i => (ids.has(i) ? 'fig-' + i : i); if (!ids.size) return t;
  return t.replace(/(\sid=")([^"]+)/g, (m, a, i) => a + own(i)).replace(/(url\((?:&quot;|["'])?#)([^)"'&]+)/g, (m, a, i) => a + own(i)).replace(/(href="#)([^"]+)/g, (m, a, i) => a + own(i))
    .replace(/(\saria-(?:labelledby|describedby|controls)=")([^"]*)/g, (m, a, l) => a + l.split(/\s+/).map(own).join(' '))
    .replace(/(<style[^>]*>)([^<]*)/g, (m, a, css) => a + css.replace(/#([A-Za-z_][\w-]*)/g, (h, i) => '#' + own(i))
      /* a rule that names an id holds for this copy alone: a picture's <style> reaches the whole page, and the Watch's own copy of it, hidden, would point this one at a gradient that is not drawn */
      .replace(/([^{};]+)(\{[^{}]*url\(["']?#fig-[^{}]*\})/g, (r, sel, d) => sel.split(',').map(x => '.u-fig ' + x.trim()).join(',') + d)); };
let figKey = '';   // the size the picture was last framed at (see the resize below)
function showFigure(svgText, label) {
  fig.hidden = false; ws.hidden = true; figKey = '';
  if (fig.dataset.src !== svgText) {
    fig.innerHTML = ownIds(svgText); fig.dataset.src = svgText || '';
    const svg = $('svg', fig);
    if (svg) $$('[data-at]', svg).forEach(e => e.classList.add('at'));
  }
  const svg = $('svg', fig);
  if (svg) { dressTri(svg); settle(svg); }   // every time: a picture shown again after display:none starts its CSS animations over
  cap.textContent = label || (svg && (svg.getAttribute('aria-label') || ($('title', svg) || {}).textContent)) || '';
}
/* a velocity triangle on the stage: each vector and its label in its quantity's colour (§1 "Quantity colours": U blade, Vθ
   swirl, Cx axial, W relative; V stays ink), arrowheads small enough not to merge at a shared tip, V₂'s label by its vector */
const QTY = t => (/^W/.test(t) ? 'rel' : /^Vθ/.test(t) ? 'swirl' : /^Cx/.test(t) ? 'axial' : /^U/.test(t) ? 'blade' : /^V/.test(t) ? 'ink' : '');
function dressTri(svg) {
  if (!svg || svg.dataset.tri) return; const g = $('.tri, .jp-tri', svg); if (!g) return; svg.dataset.tri = '1'; svg.classList.add('u-tri');
  $$('marker', svg).forEach(m => { m.setAttribute('markerWidth', '5'); m.setAttribute('markerHeight', '5'); });
  if (g.matches('.tri')) $$('line[marker-end]', g).forEach(l => { const t = l.nextElementSibling; if (!t || t.tagName !== 'text') return; const q = QTY(t.textContent.trim()); if (!q) return; l.dataset.q = q; t.dataset.q = q;
    if (q === 'axial') t.setAttribute('y', +t.getAttribute('y') - 14); });   // clear of the axis line
  if (g.matches('.tri')) {
    /* β₁ outside W₁, where W₂ never runs through it; the labels right of U keep 20 units between their baselines */
    const w1 = $$('line.w1', g)[0], b1 = $$('text.w1.al', g)[0], N = (e, a) => +e.getAttribute(a);
    if (w1 && b1) { const an = Math.atan2(N(w1, 'y1') - N(w1, 'y2'), N(w1, 'x2') - N(w1, 'x1')) + .36; b1.setAttribute('x', N(w1, 'x1') + 46 * Math.cos(an)); b1.setAttribute('y', N(w1, 'y1') - 46 * Math.sin(an) + 5); b1.setAttribute('text-anchor', 'middle'); }
    const cx = $$('text[data-q="axial"]', g)[0]; if (cx) { let y = N(cx, 'y'); $$('text', g).filter(t => t !== cx && N(t, 'x') === N(cx, 'x') && N(t, 'y') < y + 6).sort((p, q) => N(q, 'y') - N(p, 'y')).forEach(t => { y = Math.min(N(t, 'y'), y - 20); t.setAttribute('y', y); }); }
  }
  else { const t = $$('text', g).find(x => x.textContent === 'V₂'), l = t && $$('line.n', g).pop(), n = a => +l.getAttribute(a);
    if (l) { t.setAttribute('x', (n('x1') + n('x2')) / 2 - 8); t.setAttribute('y', (n('y1') + n('y2')) / 2 + 20); t.setAttribute('text-anchor', 'end'); } }
}
/* a picture shown whole: cropped to what it draws, its builds and count-ups at their end. On the unit home its own loops
   (moving air, a turning fan) run from the first frame; everywhere else, with reduced motion and in a hidden tab they are
   paused where they are, and go on from there on the home */
let floorReady = false;
const homeLive = () => route() === 'home' && !RM() && D.visibilityState !== 'hidden';
const loopsOf = svg => (svg && svg.getAnimations ? svg.getAnimations({ subtree: true }) : []).filter(a => a.animationName && a.effect && a.effect.getTiming().iterations === Infinity);
/* measured with its loops at their start: moving air never shifts a label or the frame */
function atRest(svg, f) { const A = loopsOf(svg).filter(a => a.currentTime !== null).map(a => [a, a.currentTime]); A.forEach(([a]) => { a.currentTime = 0; }); try { f(); } finally { A.forEach(([a, t]) => { a.currentTime = t; }); } }
/* and as it is once everything has come in: a label that still waits for its fade takes its room too, or a later one would print over it */
function atEnd(svg, f) { const A = (svg.getAnimations ? svg.getAnimations({ subtree: true }) : []).flatMap(a => { const e = a.effect && a.effect.getComputedTiming().endTime; return a.playState !== 'finished' && a.playbackRate > 0 && a.currentTime !== null && Number.isFinite(e) ? [[a, a.currentTime, e]] : []; });
  A.forEach(([a, , e]) => { a.currentTime = e; }); try { f(); } finally { A.forEach(([a, t]) => { a.currentTime = t; }); } }
function runLoops(svg) { const on = homeLive(); loopsOf(svg).forEach(a => { if (on) a.play(); else a.pause(); });
  if (svg.pauseAnimations) try { if (on && $('[repeatCount="indefinite"]', svg)) svg.unpauseAnimations(); else svg.pauseAnimations(); } catch (e) {} }
const figLoops = () => { const svg = $('svg', fig); if (svg && !fig.hidden && fig.dataset.src) runLoops(svg); };
D.addEventListener('visibilitychange', figLoops);
/* the page's fonts arrive a frame or two after the first paint and change the labels' widths: measured again in that same frame */
if (D.fonts) D.fonts.ready.then(() => { const svg = $('svg', fig); if (svg && !fig.hidden && fig.dataset.src) settle(svg); });
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', figLoops);
/* a resize may change the column's width and, with it, how a picture arranges itself (m1's opening picture): framed again when either
   does. The Watch's picture is the player's (player.js, DOCK) */
let figT = 0;
function reframe() { const svg = $('svg', fig); if (!svg || fig.hidden || !fig.dataset.src || !fig.clientWidth) return;
  const b = svg.getBBox(), k = [svg.clientWidth, b.width, b.height].map(Math.round).join(); if (k !== figKey) { figKey = k; bare(svg); settle(svg); } }
addEventListener('resize', () => { cancelAnimationFrame(figT); figT = requestAnimationFrame(reframe); });
/* the labels as drawn, before a picture is framed in a stage of another size: sizes and shifts worked out for the old one would widen
   the frame (Watch opened from Review), and a layout for another width may draw them at another size */
const bare = svg => $$('text', svg).forEach(t => { t.style.removeProperty('font-size'); delete t.dataset.fs0; if (t.dataset.uy) { t.style.removeProperty(t.dataset.uy === 't' ? 'translate' : 'transform'); delete t.dataset.uy; } });
if (window.LP) LP.bare = bare;
function settle(svg) {
  const run = () => { if (!svg.isConnected) return;
    void svg.getBoundingClientRect();
    (svg.getAnimations ? svg.getAnimations({ subtree: true }) : []).forEach(a => { const t = a.effect && a.effect.getComputedTiming(); try { if (t && Number.isFinite(t.endTime)) a.finish(); } catch (e) {} });
    /* until nothing changes, before this frame is painted: labels made larger to stay readable change the crop, and the crop their size */
    const placed = () => [svg.getAttribute('viewBox'), ...$$('text', svg).map(t => t.style.transform + t.style.fontSize)].join('|');
    for (let n = 0; n < 5; n++) { const was = placed(); if (window.LP && LP.crop) try { atRest(svg, () => LP.crop(svg)); } catch (e) {} if (floorReady) floorText(); if (placed() === was) break; }
    runLoops(svg); };
  run(); requestAnimationFrame(run);
}
/* #practise with no picture in the problem in view: the velocity triangle its problems use, labels only, no values (§13),
   drawn by the kit (JetPics.triangle) from the first of the unit's skills whose problems carry a triangle (P.tri). A unit
   with no such skill keeps its hook picture. */
let triSVG;
function practiseTri() {
  if (triSVG !== undefined) return triSVG; triSVG = '';
  const SK = window.JetSkills, JP = window.JetPics; if (!SK || !JP || !JP.triangle) return triSVG;
  for (const id of [...(U.skills || []), ...(U.deep || [])]) { const S = SK[id]; if (!S || !S.gen) continue;
    for (let i = 0; i < 12; i++) { let Q; try { Q = S.gen(Math.random, { solo: true }); } catch (e) { break; }
      const t = Q && Q.tri; if (!t || !(t.U > 0) || !(t.Cx > 0)) continue;
      const Vt = Math.min(Math.max(t.V2 || 0, 0), t.U * .8);
      triSVG = JP.svg(JP.triangle({ U: t.U, Cx: t.Cx, Vt, exit: true }), { viewBox: '0 0 520 420', label: 'A velocity triangle with its symbols only: axial speed Cx, blade speed U, relative inlet W₁ at β₁, relative exit W₂ at β₂, swirl Vθ₂ and absolute exit V₂.' });
      return triSVG; } }
  return triSVG;
}
/* a model drawn for the sheet carries the sheet's colours on its root: on the stage it takes the stage's (unit.css) */
const onStage = svg => { [...svg.style].filter(p => p.startsWith('--') || p === 'max-width').forEach(p => svg.style.removeProperty(p)); };
/* the live model's frame: one viewBox that holds the drawing and its labels at every value of the slider, so nothing is cut
   at the edge and the picture keeps its scale while the slider moves (worked out once for each stage size) */
function modelFrame(el) {
  const M = el.model; if (!M) return null; const key = fig.clientWidth + 'x' + fig.clientHeight; if (M.key === key) return M.vb;
  let vb = null; const N = 6;
  for (let pass = 0; pass < 2; pass++) { let u = null;
    for (let i = 0; i <= N; i++) { fig.innerHTML = ownIds(M.at(M.min + (M.max - M.min) * i / N)); const svg = $('svg', fig); if (!svg) return null; onStage(svg); dressTri(svg); if (vb) svg.setAttribute('viewBox', vb); floorText(); const b = svg.getBBox();
      u = u ? [Math.min(u[0], b.x), Math.min(u[1], b.y), Math.max(u[2], b.x + b.width), Math.max(u[3], b.y + b.height)] : [b.x, b.y, b.x + b.width, b.y + b.height]; }
    vb = [u[0] - 8, u[1] - 8, u[2] - u[0] + 16, u[3] - u[1] + 16].map(v => v.toFixed(1)).join(' '); }
  M.key = key; M.vb = vb; return vb;
}
/* a picture from the active part (the design task's live model, a problem's triangle) is shown large on the stage */
let mirrorFrom = null, mirrorObs = null, mirrorNow = null;
D.addEventListener('jet:item', () => { if (mirrorNow) mirrorNow(); });   // a new problem stands: its picture leaves the sheet before practice.js decides what is in view and where the focus goes
function mirror(k) {
  if (mirrorObs) { mirrorObs.disconnect(); mirrorObs = mirrorNow = null; }
  if (mirrorFrom) mirrorFrom.classList.remove('u-mirrored'); mirrorFrom = null; body.classList.remove('u-model');
  const part = holder[k]; if (!part || k === 'watch') return false;
  const sync = () => {
    /* #do: the live model from the start (§13); before the prediction it is drawn at its starting value and the sheet
       keeps it hidden (practice.js design: the prediction comes first) */
    const el = $$('.dpic, .item .pic', part).find(e => $('svg', e) && (!e.closest('[hidden]') || (k === 'do' && e.matches('.dpic'))));
    body.classList.toggle('u-model', !!el && k === 'do');
    if (el !== mirrorFrom) { if (mirrorFrom) mirrorFrom.classList.remove('u-mirrored'); mirrorFrom = el || null; if (el) el.classList.add('u-mirrored'); }
    if (el) { fig.hidden = false; ws.hidden = true; fig.dataset.src = ''; fig.classList.toggle('dpic', k === 'do'); const vb = k === 'do' && fig.clientWidth ? modelFrame(el) : null; fig.innerHTML = ownIds(el.innerHTML); $$('[id]', fig).filter(e => !e.closest('defs')).forEach(e => e.removeAttribute('id')); const svg = $('svg', fig);   /* a copy brings no second #track (the player's bar) into the page */ if (svg && svg.hasAttribute('width')) { svg.removeAttribute('width'); svg.removeAttribute('height'); }
      if (svg) onStage(svg);
      dressTri(svg); if (svg && vb) svg.setAttribute('viewBox', vb); floorText();   // at once: the labels never show a frame at another size or place
      cap.textContent = k === 'do' ? (($('.sum', part) || {}).textContent || (svg && svg.getAttribute('aria-label')) || 'The live model.') : (svg && svg.getAttribute('aria-label')) || ''; }
    else if (k === 'practise' && ($('.item', part) || {}).stagePic) showFigure($('.item', part).stagePic);   // the problem's own picture (skill.stage)
    else if (k === 'practise' && practiseTri()) showFigure(triSVG);
    else showFigure(hookSVG);
    ownPic = fig.dataset.src !== hookSVG; fitSheet();
  };
  mirrorObs = new MutationObserver(() => requestAnimationFrame(sync));
  mirrorObs.observe(part, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden'] });
  mirrorNow = sync; sync(); return true;
}

/* ---------- the Watch on the stage ---------- */
let watchMounted = false;
D.addEventListener('jet:lesson-mount', () => {
  const root = $('[data-lesson-root]');
  ['.board', '.scale', '.pic'].forEach(s => { const e = $(s, root); if (e) ws.appendChild(e); });   // a step's card stays on the sheet, under the controls (§13: never over the stage)
  /* after .pic, a stand-in for the question's Continue: ".pic:has(~ .ask .go:not([hidden]))" (kit/lesson/pics.js), a picture's
     answered look, still matches on the stage. It becomes an .ask only once the player has found its own (after start) */
  const mi = D.createElement('div'); mi.id = 'u-mirror'; mi.hidden = true; mi.setAttribute('aria-hidden', 'true'); mi.innerHTML = '<button class="go" tabindex="-1" hidden></button>';
  ws.appendChild(mi); queueMicrotask(() => { mi.classList.add('ask'); mirrorGo(); });
  const c = $('.caption', root); if (c) { c.classList.add('u-cap'); ws.after(c); }
  const ctl = $('.controls', root), row = $('.row', ctl), tr = $('.track', root);
  if (ctl && tr) ctl.prepend(tr);
  if (row) ['#prev', '#play', '#next', '#count'].forEach(q => { const e = $(q, row); if (e) row.appendChild(e); });
  /* the settings (speed and the three switches) sit in their own row under the question, so a question opens right under
     Play; "Explain again, slower" joins Transcript and Symbols as a quiet link row */
  const opts = D.createElement('div'); opts.className = 'u-opts'; opts.id = 'u-opts';
  if (row) ['label:has(#rate)', 'label:has(#cc)', 'label:has(#voice)', 'label:has(#auto)', '.keys-hint'].forEach(q => { const e = $(q, row); if (e) opts.appendChild(e); });
  const hd = $(':scope > header', root), again = row && $('#again', row);
  if (hd && again) { again.classList.remove('btn'); again.classList.add('linkish', 'u-again'); hd.prepend(again); }
  ['#lesson-main'].forEach(q => { const e = $(':scope > ' + q, root); if (e) root.appendChild(e); });
  root.appendChild(opts);
  ['header', 'nav.chapters'].forEach(q => { const e = $(':scope > ' + q, root); if (e) root.appendChild(e); });
  if (ctl) root.prepend(ctl);
  setTimeout(() => { fig.classList.add('pic'); reframe(); }, 0);   // after the player has found its own .pic: the pictures' styles are written for ".pic svg", and may choose another drawing (f1's narrow one): framed again at once
  { const card = $(':scope > .card', root) || $('.card', root); if (card && ctl) ctl.after(card); }
  watchMounted = true;
});
/* Captions, Voice and Auto (§13 Controls): toggle buttons with aria-pressed and a ✓, in step with the player's checkboxes,
   which stay the state */
const TOGGLES = [['cc', 'u-cc', 'Captions'], ['voice', 'u-voice-t', 'Voice'], ['auto', 'u-auto', 'Auto']];
function ccSync() {
  TOGGLES.forEach(([c, b]) => { const cb = $('#' + c), bt = $('#' + b); if (!cb || !bt) return;
    bt.setAttribute('aria-pressed', String(!!cb.checked)); bt.disabled = !!cb.disabled; });
  const cb = $('#cc'), bt = $('#u-cc'); if (!cb || !bt) return;
  bt.title = cb.disabled ? (body.classList.contains('u-novoice') ? 'With no voice, the captions are the narration' : 'With the voice off, the captions are the narration') : 'Show the words being spoken';
  const vb = $('#u-voice-t'); if (vb) vb.title = vb.disabled ? 'The voice is off in this browser' : 'Read the lesson aloud';
  const ab = $('#u-auto'); if (ab) ab.title = 'Move to the next step by itself';
}
D.addEventListener('jet:lesson-mount', () => {
  TOGGLES.forEach(([c, id, text]) => { const cb = $('#' + c); if (!cb) return; const lab = cb.closest('label');
    const bt = D.createElement('button'); bt.type = 'button'; bt.id = id; bt.className = 'btn u-toggle'; bt.textContent = text;
    bt.onclick = () => { const f = c === 'cc' ? stageFirst() : null; if (!cb.disabled) { cb.checked = !cb.checked; cb.dispatchEvent(new Event('change', { bubbles: true })); } ccSync(); if (f) requestAnimationFrame(() => stagePlay(f)); };
    lab.after(bt); lab.hidden = true;
    cb.addEventListener('change', () => requestAnimationFrame(ccSync)); });
  ccSync();
});
/* the stage picture glides (FLIP, transform only) to its new size when the captions take or give back room, instead of
   jumping; under reduced motion it cuts (§13) */
const stageSvg = () => $$('svg', stage).find(e => !e.closest('[hidden]') && e.getBoundingClientRect().width > 0);
const stageBox = svg => { const r = svg.getBoundingClientRect(), v = svg.viewBox.baseVal; return { x: r.left + r.width / 2, y: r.top + r.height / 2, k: v && v.width && v.height ? Math.min(r.width / v.width, r.height / v.height) : r.width }; };   // the drawing's centre and scale: it never squashes, whatever shape its box takes
function stageFirst() { const svg = stageSvg(); return svg && !RM() ? { svg, b: stageBox(svg) } : null; }
function stagePlay(f) { if (!f.svg.isConnected) return; const b = stageBox(f.svg); if (!b.k || !f.b.k) return;
  const s = f.b.k / b.k, dx = f.b.x - b.x, dy = f.b.y - b.y;
  if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(s - 1) < .01) return;
  f.svg.animate([{ transformOrigin: '50% 50%', transform: `translate(${dx}px,${dy}px) scale(${s})` }, { transformOrigin: '50% 50%', transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,0,0,1)' }); }
/* the 14 px floor on the stage (§1 --fs-min, SVG labels too): a picture drawn small on a phone gets its labels set up to
   14 px on the screen; recomputed when the stage changes size or shows a new picture */
const FLOOR = 14;
/* while the player glides a picture's frame (its viewBox), the frame it glides to is in style.aspectRatio: labels are set
   for that size, so quick steps never leave them sized for a frame that has gone */
function glideZoom(svg) {
  const a = (svg.style.aspectRatio || '').split('/').map(parseFloat), v = svg.viewBox.baseVal, w = svg.clientWidth, h = svg.clientHeight;
  return a.length === 2 && a[0] > 0 && a[1] > 0 && v.width > 0 && v.height > 0 ? Math.min(w / a[0], h / a[1]) / Math.min(w / v.width, h / v.height) : 1;
}
/* labels that would print over each other, over the drawing or past the edge move to the nearest clear place, symbols and big
   figures first, then the shorter words; one with no clear place within two lines steps out, words before figures, symbols and axis titles (MUST) (its words are in the caption and the picture's text
   alternative). The lines of one label go or stay together, and are spaced for their new size. */
const seen = e => { let o = 1; for (let p = e; p && p !== stage && o > .05; p = p.parentElement) o *= +getComputedStyle(p).opacity; return o > .05; };   // a label faded out ("?" once it is answered) takes no room
const MUST = /[\d₀-₉↑↓←→?]|^\s*\S{1,2}\s*$/;   // a figure or the ? that stands for one, a symbol (U, W₂), an axis title (its arrow): these never step out
function declutter(svg, zoom) {
  $$('.u-off', svg).forEach(e => e.classList.remove('u-off'));
  const T = $$('text', svg).filter(t => t.textContent.trim() && !t.closest('defs')); T.forEach(t => { if (t.dataset.uy) { t.style.removeProperty(t.dataset.uy === 't' ? 'translate' : 'transform'); delete t.dataset.uy; } });
  if (zoom !== 1) return;   // still gliding: once it settles
  const at = (t, k) => t.getAttribute(k), groups = [];
  T.forEach(t => { if (t.closest('[data-at]:not(.at)') || getComputedStyle(t).visibility === 'hidden' || !t.getClientRects().length || !seen(t)) return;
    const fs = parseFloat(getComputedStyle(t).fontSize), g = groups[groups.length - 1], p = g && g.t[g.t.length - 1], gap = p ? at(t, 'y') - at(p, 'y') : 0;
    if (p && p === t.previousElementSibling && at(p, 'x') === at(t, 'x') && at(p, 'text-anchor') === at(t, 'text-anchor') && gap > 0 && gap < 1.7 * +t.dataset.fs0) { g.dy = Math.max(g.dy || 0, 1.12 * fs - gap); g.t.push(t); }
    else groups.push({ t: [t], fs0: +t.dataset.fs0 || fs }); });
  /* words side by side on one line are one label ("in: U₁Vθ₁ = 0"): they move together or not at all */
  const rc = e => e.getBoundingClientRect(); for (let i = 1; i < groups.length; i++) { const p = groups[i - 1], g = groups[i]; if (g.t.length > 1 || p.t.length > 1 && !p.row) continue; const a = rc(p.t[p.t.length - 1]), b = rc(g.t[0]), gap = b.left - a.right, back = rc(p.t[0]).left - b.right;
    if (at(p.t[p.t.length - 1], 'y') === at(g.t[0], 'y') && Math.abs(a.bottom - b.bottom) < .25 * a.height && (gap > -1 && gap < .6 * a.height || back > -1 && back < .6 * a.height)) { p.t.push(g.t[0]); p.row = true; p.dy = 0; groups.splice(i--, 1); } }
  const move = (g, dx, dy) => g.t.forEach((t, i) => { const y = dy + (g.dy > .1 ? (i - (g.t.length - 1) / 2) * g.dy : 0); if (Math.abs(dx) < .05 && Math.abs(y) < .05) return; if (g.tr) { t.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`; t.dataset.uy = 't'; return; }   /* its own transform puts it in place: ours is added to that */ t.style.transform = `translate(${dx.toFixed(1)}px,${y.toFixed(1)}px)`; t.dataset.uy = '1'; });
  groups.forEach(g => { g.fly = g.t.some(t => $('.fly', t.parentNode)); g.by = g.t.some(t => t.dataset.by); g.fix = g.fly || g.t.some(t => t.dataset.on || t.hasAttribute('transform') || getComputedStyle(t).transform !== 'none'); g.tr = g.fix && !g.fly && !g.t.some(t => t.dataset.on); if (!g.fix) move(g, 0, 0); });   // a label's lines spread from their middle; one that stands on its object (data-on) stays there, and one beside it (data-by) too, unless it was made larger to stay readable and would otherwise be left out
  const box = e => { const r = e.getBoundingClientRect(), p = r.height * .1; return { l: r.left, r: r.right, t: r.top + p, b: r.bottom - p }; };
  const kept = $$('foreignObject > div', svg).filter(d => !d.closest('[data-at]:not(.at)')).map(d => { const r = d.getBoundingClientRect(), f = parseFloat(getComputedStyle(d).fontSize) * (r.width / (d.offsetWidth || 1)), w = Math.min(r.width, f * .62 * 7.2); return { l: r.right - w, r: r.right, t: r.top + r.height * .1, b: r.bottom - r.height * .1 }; });
  const pts = inkPoints(svg), R0 = svg.getBoundingClientRect(), F = getComputedStyle(svg).overflow === 'visible' ? svg.parentElement.getBoundingClientRect() : R0;
  const cut = b => b.l < F.left - 1 || b.r > F.right + 1 || b.t < F.top - 1 || b.b > F.bottom + 1;
  const over = b => kept.some(k => Math.min(b.r, k.r) - Math.max(b.l, k.l) > -3 && Math.min(b.b, k.b) - Math.max(b.t, k.t) > Math.max(1, .06 * (b.b - b.t)));   // a hair's overlap of two large labels' boxes is no overlap of their letters
  const near8 = (b, y) => kept.some(k => k.y !== y && Math.min(b.r, k.r) - Math.max(b.l, k.l) > -8 && Math.min(b.b, k.b) - Math.max(b.t, k.t) > .4 * (b.b - b.t));   // two labels on one line, under 8 px apart, read as one (words drawn on one baseline are meant to)
  const mid = (b, dx, dy) => [(Math.min(...b.map(q => q.l)) + Math.max(...b.map(q => q.r))) / 2 + dx, (b[0].t + b[b.length - 1].b) / 2 + dy], far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const live = !!svg.closest('.u-fig');   // a live model keeps every label
  const out = g => g.t[0].classList.contains('u-off');
  /* a place that would name the wrong thing: nearer another label's own place than its own (hard), or past another label with a figure in the same column (a list of bars keeps its order) */
  const wrong = (g, c, hard) => { const own = far(c, g.at); return groups.some(o => o !== g && (hard && far(c, o.at) < own || g.must && o.must && o.in && !out(o) && o.x0 === g.x0 && Math.abs(o.at[1] - g.at[1]) > 2 && (mid(o.b, 0, 0)[1] - c[1]) * (o.at[1] - g.at[1]) <= 0)); };
  groups.forEach(g => { g.b = g.t.map(box); g.w = Math.max(...g.b.map(b => b.r - b.l)); g.must = g.t.some(t => MUST.test(t.textContent)); g.at = mid(g.b, 0, 0); g.x0 = at(g.t[0], 'x') + at(g.t[0], 'text-anchor') + (g.tr ? g.t[0].getAttribute('transform') : ''); });
  /* If the usual order leaves a label of MUST no place, all are placed again: first the ones of MUST that can't move, then the others of MUST, on the
     drawing and farther away if need be, then the words with what is left */
  const kept0 = kept.length, first = g => (g.must ? (g.fix ? 2 : 1) : 0);
  const place = hard => groups.sort((a, b) => (hard ? first(b) - first(a) || (b.up || 0) - (a.up || 0) : 0) || (b.fs0 > 30) - (a.fs0 > 30) || a.w - b.w).forEach(g => {
    const m = g.t[0].getCTM(), k = m ? Math.hypot(m.a, m.b) : 0, h = g.b[0].b - g.b[0].t, bad = g.b.some(b => over(b) || cut(b)), nr = (hard && g.must ? 4.6 : 2.4) * h, near = pts.filter(p => p[0] > Math.min(...g.b.map(b => b.l)) - nr && p[0] < Math.max(...g.b.map(b => b.r)) + nr && p[1] > g.b[0].t - nr && p[1] < g.b[g.b.length - 1].b + nr);
    const ink = (dx, dy) => near.reduce((n, p) => n + (g.b.some(b => p[0] > b.l + dx && p[0] < b.r + dx && p[1] > b.t + dy && p[1] < b.b + dy) ? p[2] : 0), 0);
    const i0 = ink(0, 0), y0 = at(g.t[0], 'y'), tight = !g.row && g.b.some(b => near8(b, y0));
    if ((!g.fix || hard && g.must && g.tr) && (!g.by || bad && !live && zoom === 1 && g.t.some(t => t.style.fontSize)) && k && Math.abs(m.b) < .01 && (bad || tight || i0 >= 4 && !g.row)) {   // it prints over another label, is cut, or sits on the drawing: the nearest clear place, at most two lines away
      const reach = !bad ? 1.3 : hard && g.must ? 4.4 : live || g.w < 4 * h ? 2.2 : 1.35; let best = bad ? null : { s: i0 * 2 + (tight ? 16 : 0), dx: 0, dy: 0 };
      for (let y = -reach; y <= reach + .01; y += .22) for (let x = -reach; x <= reach + .01; x += .22) { const dx = x * h, dy = y * h, d = Math.hypot(dx, dy * 1.15), s0 = d * .4; if (best && s0 >= best.s) continue;
        if (g.b.some(b => { const c = { l: b.l + dx, r: b.r + dx, t: b.t + dy, b: b.b + dy }; return over(c) || cut(c); })) continue;
        if (wrong(g, mid(g.b, dx, dy), hard)) continue;
        const s = s0 + ink(dx, dy) * 2 + (g.b.some(b => near8({ l: b.l + dx, r: b.r + dx, t: b.t + dy, b: b.b + dy }, y0)) ? 16 : 0); if (!best || s < best.s) best = { s, dx, dy }; }
      if (best && bad && !live && !(hard && g.must) && best.s - 16 * g.b.some(b => near8({ l: b.l + best.dx, r: b.r + best.dx, t: b.t + best.dy, b: b.b + best.dy }, y0)) > h * 2.4) best = null;   // only on top of the drawing: it steps out instead
      if (best && (best.dx || best.dy)) { move(g, best.dx / k, best.dy / k); g.b = g.t.map(box); }
    }
    g.in = true; if (!live && !g.fly && g.b.some(over)) g.t.forEach(t => { t.classList.add('u-off'); const p = t.previousElementSibling; if (p && p.matches('line.ld, line.lead')) p.classList.add('u-off'); });
    else kept.push(...g.b.map((b, i) => ({ ...b, y: at(g.t[i], 'y') }))); });
  const lost = () => groups.filter(g => g.must && out(g)).length, again = hard => { kept.length = kept0; $$('.u-off', svg).forEach(e => e.classList.remove('u-off'));
    groups.forEach(g => { if (g.tr) g.t.forEach(t => { t.style.translate = ''; }); if (!g.fix) { g.t.forEach(t => { t.style.transform = ''; }); move(g, 0, 0); } g.b = g.t.map(box); g.in = false; }); place(hard); return lost(); };
  place(false); if (live || !lost()) return;
  /* one left out goes earlier the next time; the try that loses the fewest stays */
  const tries = () => { groups.forEach(g => { g.up = 0; }); let n = again(true), best = n, up = groups.map(g => [g, 0]);
    for (let i = 0; n && i < 20; i++) { groups.forEach(g => { if (g.must && out(g)) g.up++; }); const was = groups.map(g => [g, g.up]); n = again(true); if (n < best) { best = n; up = was; } }
    if (n > best) { up.forEach(([g, u]) => { g.up = u; }); n = again(true); } return n; };
  if (!tries()) return;
  /* a label of words and a figure, with no room for both: the figure stays, the words step out */
  const two = groups.filter(g => g.must && out(g) && g.t.length > 1 && !g.row && !g.t.every(t => MUST.test(t.textContent))); if (!two.length) return;
  const sized = g => { g.b = g.t.map(box); g.w = Math.max(...g.b.map(b => b.r - b.l)); g.at = mid(g.b, 0, 0); };
  two.forEach(g => { const words = g.t.filter(t => !MUST.test(t.textContent)); g.t = g.t.filter(t => !words.includes(t)); g.dy = 0; sized(g); words.forEach(t => { const w = { ...g, t: [t], must: false }; sized(w); groups.push(w); }); });
  tries();
}
/* where a picture has ink: points every 4 px along its strokes and outlines, on the screen; [x, y, weight] */
function inkPoints(svg) {
  const out = [], op = new Map(), vis = e => { if (!e || e === svg) return true; if (op.has(e)) return op.get(e); const c = getComputedStyle(e), v = +c.opacity > .3 && c.visibility !== 'hidden' && c.display !== 'none' && vis(e.parentElement); op.set(e, v); return v; };
  for (const e of $$('line,path,circle,ellipse,rect,polyline,polygon', svg)) { if (out.length > 9000) break;
    if (e.closest('defs,marker,symbol,clipPath,mask,[data-at]:not(.at)') || !vis(e)) continue; const c = getComputedStyle(e); if (c.stroke === 'none' && c.fill === 'none') continue;
    try { const L = e.getTotalLength(), m = e.getScreenCTM(), k = Math.hypot(m.a, m.b), n = Math.min(260, Math.ceil(L * k / 4)); if (n < 3) { if (k * L > 3) { const p = e.getPointAtLength(0); out.push([m.a * p.x + m.c * p.y + m.e, m.b * p.x + m.d * p.y + m.f, 1]); } continue; }
      const w = c.strokeDasharray !== 'none' ? .5 : 1; for (let i = 0; i <= n; i++) { const p = e.getPointAtLength(L * i / n); out.push([m.a * p.x + m.c * p.y + m.e, m.b * p.x + m.d * p.y + m.f, w]); } } catch (x) {} }
  for (const e of $$('use,image,foreignObject', svg)) { if (e.closest('defs,symbol,[data-at]:not(.at)') || !vis(e) || e.matches('foreignObject') && !$('img,svg,canvas', e)) continue; const r = e.getBoundingClientRect(); if (r.width > .6 * svg.clientWidth) continue;
    for (let x = r.left + 2; x < r.right; x += 6) for (let y = r.top + 2; y < r.bottom; y += 6) if (out.length < 14000) out.push([x, y, 1]); }
  return out;
}
/* getCTM: the picture's own scale (viewBox to layout px), which a glide's CSS transform does not touch */
function floorText() {
  $$('svg', stage).filter(e => !e.closest('[hidden]') && !e.parentNode.closest('svg') && e.clientWidth > 0).forEach(svg => {
    if (floorRO && !svg.dataset.floor) { svg.dataset.floor = '1'; floorRO.observe(svg); }
    const zoom = glideZoom(svg);
    $$('text', svg).forEach(t => {
      if (t.dataset.fs0 === undefined) { t.style.removeProperty('font-size'); t.dataset.fs0 = parseFloat(getComputedStyle(t).fontSize) || 0; }
      const m = t.getCTM(), k = m ? Math.hypot(m.a, m.b) * zoom : 0, fs0 = +t.dataset.fs0; if (!k || !fs0) return;
      const want = FLOOR / k; if (want > fs0 + .05) t.style.setProperty('font-size', want.toFixed(2) + 'px', 'important'); else t.style.removeProperty('font-size'); });
    atRest(svg, () => atEnd(svg, () => declutter(svg, zoom))); });   // important: a unit's picture may set its labels' size !important (m1 cascade.js)
}
floorReady = true;
let floorT = 0, floorL = 0; const floorSoon = () => { cancelAnimationFrame(floorT); floorT = requestAnimationFrame(() => requestAnimationFrame(floorText)); clearTimeout(floorL); floorL = setTimeout(floorText, 900); };   // and once more when the fades are over
const floorRO = window.ResizeObserver ? new ResizeObserver(floorSoon) : null;   // the stage, and each picture: captions shrink a picture, not the stage
if (floorRO) floorRO.observe(stage);
new MutationObserver(ms => { if (ms.some(m => m.type === 'childList' || m.attributeName === 'viewBox' || m.attributeName === 'style' && m.target.matches('svg') || m.attributeName === 'class' && /\bat\b/.test(m.oldValue || '') !== m.target.classList.contains('at'))) floorSoon(); })
  .observe(stage, { subtree: true, childList: true, attributes: true, attributeFilter: ['viewBox', 'class', 'style'], attributeOldValue: true });
/* reduced motion (§13): the part the voice is on gets a still dashed ring in the accent; the player marks it .lp-hi */
const SVGNS = 'http://www.w3.org/2000/svg';
function rings() {
  $$('.u-ring', ws).forEach(r => r.remove());
  $$('.pic svg .lp-hi', ws).forEach(el => { try { const b = el.getBBox(); if (!b.width && !b.height) return; const p = 5, r = D.createElementNS(SVGNS, 'rect');
    [['x', b.x - p], ['y', b.y - p], ['width', b.width + 2 * p], ['height', b.height + 2 * p], ['rx', 6]].forEach(([k, v]) => r.setAttribute(k, v));
    r.setAttribute('class', 'u-ring'); r.setAttribute('aria-hidden', 'true'); const t = el.getAttribute('transform'); if (t) r.setAttribute('transform', t); el.after(r); } catch (e) {} });
}
if (RM()) new MutationObserver(ms => { if (ms.some(m => m.attributeName === 'class' && m.target.classList && (m.target.classList.contains('lp-hi') || /\blp-hi\b/.test(m.oldValue || '')))) rings(); })
  .observe(ws, { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });
/* the mirror's Continue follows the real one, so a picture's answer styles still match on the stage */
function mirrorGo() { const real = $('[data-lesson-root] .ask .go'), m = $('#u-mirror .go'); if (m) m.hidden = !real || real.hidden || !!real.closest('.ask[hidden]'); }
new MutationObserver(mirrorGo).observe(host, { subtree: true, attributes: true, attributeFilter: ['hidden'], childList: true });

/* the chapter label, the saved place and the end of the Watch */
const PLACE = 'jet-lesson-place';
const savedPlace = () => { try { const o = JSON.parse(sget(PLACE) || '{}'); return o && typeof o[U.id] === 'number' ? o[U.id] : null; } catch (e) { return null; } };
const savePlace = i => { if (!storageOK) return; try { const o = JSON.parse(sget(PLACE) || '{}') || {}; o[U.id] = i; sset(PLACE, JSON.stringify(o)); } catch (e) {} };
let stepAt = null;   // the step last shown: the player's first step on load, and a part opened again, are not a move
const chapName = b => `Chapter ${b.ch + 1} of ${L.chapters.length} · ${L.chapters[b.ch]}`;
if (L) L.onStep = (i, ended, n) => {
  const at = ended ? n : i, moved = stepAt !== null && at !== stepAt; stepAt = at;
  if (moved && route() === 'watch') { savePlace(at); hideResume(); }
  const cnt = $('#count'); if (cnt) cnt.setAttribute('aria-label', ended ? `End of the lesson, ${n} steps` : `Step ${i + 1} of ${n}`);
  $$('.u-lesson .track button').forEach(b => { b.tabIndex = -1; });
  ccSync();
  const ch = $('#u-chap'), b = L.steps[i];
  if (ended || !b) ch.hidden = true;
  else { ch.hidden = route() !== 'watch'; ch.textContent = chapName(b); }
  const c = $('.u-cap'); if (c) c.hidden = !!ended;
  if (route() === 'watch') { const card = $('.u-lesson .card:not([hidden])'); if (card && !ended) requestAnimationFrame(() => card.scrollIntoView({ block: phone() ? 'start' : 'nearest', behavior: RM() ? 'auto' : 'smooth' }));
    if (!card && !ended && !b.ask) requestAnimationFrame(() => requestAnimationFrame(rowInView));
    ws.hidden = !!ended && !$('.pic:not([hidden]) svg', ws); fig.hidden = !ws.hidden; if (!ws.hidden) cap.textContent = ''; else showFigure(hookSVG); }
};
/* a step without a question: Play and Next are the way on, so they are in view, whole, just under the parts control */
function rowInView() { const row = $('.u-lesson .row'); if (!row || seg.hidden || row.closest('[hidden]')) return; const S = scroller.getBoundingClientRect(), r = row.getBoundingClientRect();
  if (r.bottom + scroller.scrollTop <= S.bottom - 8) scroller.scrollTop = 0;   // the part's top and the row both fit: always the same place
  else scroller.scrollBy({ top: r.top - S.top - seg.offsetHeight - 12, behavior: 'auto' }); }
/* voice states (§13 "Watch states"): one line on the stage, dismissible */
if (L) L.onVoice = k => {
  if (k === 'blocked') { dismissed.delete('blocked'); notice('stage', 'blocked', 'Your browser paused the voice until you press Play.');
    /* the player stopped: its picture settles whole (a count-up at its end), never frozen half built */
    requestAnimationFrame(() => { if (window.__lesson && !__lesson.ended()) __lesson.go(__lesson.idx()); }); }   // drawn again as a step not playing: whole and still
  else if (k === 'playing') { dropNotice('blocked'); delete pendingN.blocked; }
  else if (k === 'failed') { const n = notice('stage', 'fallback', 'The recorded voice didn’t load, so your browser’s voice is reading instead. <button type="button" class="link" data-retry>Try the recording again</button>');
    if (n && $('[data-retry]', n)) $('[data-retry]', n).onclick = retry(n); }
  else if (k === 'browser') notice('stage', 'fallback', 'The recorded voice didn’t load, so your browser’s voice is reading instead.');
};
function retry(n) { return () => { n.remove(); delete pendingN.fallback; window.__lesson && __lesson.replay(); }; }
function voiceLoaded() {
  const el = $('#u-voice'); let v = null;
  if (el) try { v = JSON.parse(el.textContent); } catch (e) { console.warn('VOICE_PARSE: the embedded voice did not parse; the browser voice reads instead', e); }
  const meter = $('#u-meter'); if (meter) { meter.firstChild.style.width = '100%'; setTimeout(() => meter.remove(), 400); }
  if (window.__lesson && __lesson.setVoice) __lesson.setVoice(v);
  if (window.__lesson && __lesson.lineMode && __lesson.lineMode()) { notice('stage', 'novoice', 'This browser has no voice, so the captions carry the lesson.');
    /* no voice at all: the Voice switch has nothing to switch, and the captions are the narration (§13 "No voice") */
    body.classList.add('u-novoice'); ccSync(); const cc = $('#cc'); if (cc) cc.closest('label').title = 'With no voice, the captions are the narration'; }
}

/* the resume card: on arriving at #watch with a saved place that is not step 1 and not the end (§13); offered on every
   arrival until the learner answers it or moves a step */
let resumeDone = false; const stepLinked = +(/(?:^#|[&,;])step=(\d+)/.exec(location.hash) || [])[1] > 1;   // as the page opened: the player writes &step= once it starts
/* while the card lies over the stage, nothing under it takes the focus, whichever way it comes or goes */
new MutationObserver(() => { const card = $('#u-resume'); [...stage.children].forEach(e => { if (e !== card) e.inert = !card.hidden; }); }).observe($('#u-resume'), { attributes: true, attributeFilter: ['hidden'] });
function hideResume() { resumeDone = true; const card = $('#u-resume'); if (card.hidden) return; const had = card.contains(D.activeElement); card.hidden = true; if (had) $('#next').focus({ preventScroll: true }); }
/* › while the card is up goes to step 2, as if the card were not there. The learner has been past step 1, so its question (where step 1 asks) is not asked for first:
   the player's "Try to answer first" would stand under the card. ‹ goes back to that question. Without the card, on a first visit too, › is the player's alone */
D.addEventListener('click', e => { if ($('#u-resume').hidden || !window.__lesson || !e.target.closest?.('#next')) return; e.stopPropagation(); hideResume(); __lesson.go(1); }, true);   // on the document: the player draws its buttons later
function maybeResume() {
  if (resumeDone || !window.__lesson || !storageOK) return;
  if (stepLinked) { resumeDone = true; return; }   // a link to a step goes there
  const i = savedPlace(), n = L.steps.length;
  if (i == null || i <= 0 || i >= n) return;
  const b = L.steps[i], card = $('#u-resume');
  card.innerHTML = `<p id="u-resq"><strong>Pick up where you left off?</strong><br><span class="mono">Step ${i + 1} of ${n}</span> · ${esc(L.chapters[b.ch])}</p><div class="u-row"><button class="btn primary" type="button" data-r="1">Resume</button><button class="btn" type="button" data-r="0">Start over</button></div>`;
  card.hidden = false;
  const close = go => { resumeDone = true; card.hidden = true; __lesson.go(go); $('#play').focus({ preventScroll: true }); };
  $('[data-r="1"]', card).onclick = () => close(i); $('[data-r="0"]', card).onclick = () => { savePlace(0); close(0); };
  card.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); card.hidden = true; $('#play').focus(); } });
  setTimeout(() => $('[data-r="1"]', card).focus({ preventScroll: true }), 0);
}

/* ---------- panels: the transcript and the symbols, in the sheet's place (§5, "one sheet open at a time") ---------- */
const panel = $('#u-panel');
let panelOpener = null;
function openPanel(title, html, opener) {
  panelOpener = opener || D.activeElement;
  panel.innerHTML = `<div class="u-ph-row"><h2 id="u-panel-h" tabindex="-1">${esc(title)}</h2><button class="btn" type="button" data-close>Close</button></div><div class="u-pbody">${html}</div>`;
  panel.hidden = false; sheet.classList.add('u-under');
  $('[data-close]', panel).onclick = closePanel;
  $('#u-panel-h').focus();
}
function closePanel() { if (panel.hidden) return; panel.hidden = true; sheet.classList.remove('u-under'); const o = panelOpener; panelOpener = null; if (o && D.contains(o) && !o.closest('[hidden]')) o.focus(); else $('#u-seg a[aria-current]')?.focus(); }
panel.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closePanel(); } });
const transcriptHTML = () => L.chapters.map((c, k) => `<h3>${k + 1} · ${esc(c)}</h3>${L.steps.filter(b => b.ch === k).map(b => `<p>${b.say}</p>${b.more ? `<p class="more"><strong>Explained again:</strong> ${b.more}</p>` : ''}${b.ask ? `<p class="q"><strong>Question.</strong> ${b.ask.q}${b.ask.choices ? ' (' + b.ask.choices.join(' / ') + ')' : ''}</p><p class="q"><strong>Answer.</strong> ${b.ask.why}</p>` : ''}`).join('')}`).join('') + ((L.sources || []).length ? `<p class="srcs"><strong>Sources.</strong> ${L.sources.join(' · ')}</p>` : '');
const keyEl = $('#key');
const openSymbols = opener => { if (keyEl) openPanel(($('summary', keyEl) || {}).textContent || 'Symbols', $$(':scope > :not(summary)', keyEl).map(e => e.outerHTML).join(''), opener); };
D.addEventListener('click', e => {
  const tx = e.target.closest('#tx'); if (tx && sheet.contains(tx)) { e.preventDefault(); e.stopImmediatePropagation(); openPanel('Transcript', transcriptHTML(), tx); return; }
  const k = e.target.closest('a[href="#key"]'); if (k) { e.preventDefault(); openSymbols(k); }
}, true);

/* ---------- the parts control (on a route) and the unit home ---------- */
function renderSeg(r, s) {
  seg.innerHTML = PARTS.map((k, i) => { const done = s.done[k];
    return `<a href="#${k}" data-part="${k}"${k === r ? ' aria-current="page"' : ''}${done ? ' class="done"' : ''}><span class="n" aria-hidden="true">${done ? '✓' : i + 1}</span>${NAMES[k]}${done ? '<span class="vh">, done</span>' : ''}</a>`; }).join('');
  seg.hidden = false;
}
function primaryFor(s) {
  if (!s.started) return { href: '#' + PARTS[0], label: 'Start the unit' };
  if (s.next) return { href: '#' + s.next, label: `Continue: ${NAMES[s.next]}` };
  return { href: '#' + PARTS[PARTS.length - 1], label: `Continue: ${NAMES[PARTS[PARTS.length - 1]]}` };
}
const lede = $('#lede'), gate = $('#gate'), due = $('#due');
function renderHome() {
  const s = status(), nr = nextReview(), dueN = P.due().length;
  const res = gate ? $('.res', gate) : null;
  let top;
  if (s.all) {
    top = `<div class="endsc"><div class="seal" aria-hidden="true">✓</div><h1 class="u-h1 serif" id="u-h">Unit mastered</h1>
      <p>Each skill comes back for review after 1, 3, 10, 30 and 60 days.${nr && storageOK ? ` <strong>Next review: ${esc(nr)}.</strong>` : ''}</p>${res ? `<p class="u-res">${res.innerHTML}</p>` : ''}
      <div class="acts"><a class="btn primary" href="${esc(backHref)}" data-course>Back to ${esc(U.module.short)}</a>${SEC.deep ? '<a class="btn" href="#deep">Exam depth (optional)</a>' : ''}</div></div>`;
  } else {
    /* faded (§13): "Review <n> skills" is the primary; n counts the faded skills and any that are due */
    const fadeN = s.faded ? new Set([...(U.skills || []).filter(id => P.skill(id).last === 'faded'), ...P.due().filter(id => window.JetSkills[id])]).size : 0;   // only skills this page can practise
    const pr = fadeN ? { href: '#practise', label: `Review ${fadeN} skill${fadeN > 1 ? 's' : ''}` } : primaryFor(s);
    top = `<p class="u-eyebrow">Unit ${esc(U.id)} · ${esc(U.module.short)}</p><h1 class="u-h1 serif" id="u-h">${esc(U.title)}</h1>
      ${s.faded ? '<p class="u-faded"><strong>Unit mastered earlier; some skills have faded.</strong></p>' : ''}
      <p class="u-hook">${lede ? lede.innerHTML : ''}</p>
      <a class="btn primary wide" id="u-primary" href="${esc(pr.href)}">${esc(pr.label)}</a>${!s.started && !s.faded && PARTS[0] === 'review' ? '<p class="u-story">Here for the story? <a href="#watch">Go straight to Watch.</a></p>' : ''}`;   // the unit opens on Review: a way past it
  }
  const rows = PARTS.map((k, i) => { const done = s.done[k], nxt = !s.all && k === (s.started ? s.next : PARTS[0]);
    return `<li><a class="u-prow" href="#${k}"${nxt ? ' aria-current="step"' : ''}><span class="n" aria-hidden="true">${done ? '✓' : i + 1}</span><span class="t"><span class="nm">${NAMES[k]}${done ? '<span class="vh">, done</span>' : ''}${nxt ? ' <span class="nx">Up next</span>' : ''}</span><span class="sl">${lineHTML(k, s)}</span>${k === 'practise' && !done && practised() ? `<span class="prings">${U.skills.map(P.ring).join('')}</span>` : ''}</span><span class="cv" aria-hidden="true">›</span></a></li>`; }).join('');
  /* exam depth: the last row, never "Up next" and never part of the unit's mastery */
  const deepOk = (U.deep || []).length > 0 && U.deep.every(id => P.skill(id).mastered);
  const deepRow = SEC.deep ? `<li><a class="u-prow" href="#deep"><span class="n" aria-hidden="true">${deepOk ? '✓' : PARTS.length + 1}</span><span class="t"><span class="nm">${NAMES.deep}${deepOk ? '<span class="vh">, done</span>' : ''}</span><span class="sl">Optional, for engineering students</span></span><span class="cv" aria-hidden="true">›</span></a></li>` : '';
  const dueRow = due && !due.hidden && storageOK && !(s.all && !dueN) && !s.faded ? `<p class="u-due"><a href="${esc(due.getAttribute('href'))}">${due.innerHTML}</a></p>` : '';
  home.innerHTML = `${top}${dueRow}<h2 class="vh">Parts of the unit</h2><ol class="u-plist">${rows}${deepRow}</ol><div class="u-dis" id="u-dis"></div>`;
  /* the closed disclosures: the authored page's own (outcomes, textbook map and notation; symbols), and its progress */
  const dis = $('#u-dis');
  [$('#outcomes'), keyEl].filter(Boolean).forEach(d => { d.classList.add('dis'); dis.appendChild(d); });
  if (gate) { let g = $('#u-gate-d'); if (!g) { g = D.createElement('details'); g.id = 'u-gate-d'; g.className = 'dis'; g.innerHTML = '<summary>Your progress</summary>'; } g.appendChild(gate); dis.appendChild(g); }
  $$('a[data-course]', home).forEach(carry);
  if (!home.hidden) requestAnimationFrame(() => clampText($('.u-hook', home), 3));
}

/* ---------- routes: one document, four parts (§13) ---------- */
const route = () => { const r = (location.hash.slice(1).split(/[&,;]/)[0] || '').trim(); const k = r === 'check' ? 'review' : r; return ROUTES.includes(k) ? k : 'home'; };   // #check is the authored page's name for Review; a unit without one opens the home
let current = null, lastStatus = null;
function skipIn() { if (phone() && snap === 'peek') setSnap('half', true);
  const h = !panel.hidden ? $('#u-panel-h') : current === 'home' ? $('#u-h') : $('.u-ph', SEC[current]); if (!h) return;
  if (!h.hasAttribute('tabindex')) h.tabIndex = -1; h.focus({ preventScroll: true }); h.scrollIntoView({ block: 'nearest', behavior: 'auto' }); }
/* a double click on Continue or Next: the step changes on the first click and the sheet lays out again, so the second one can
   land on another control that is now under the pointer (a chapter, Play, an answer). That second click is dropped: only
   after a step change made by a pointer on Continue or Next, only at the same spot, only on a different control, and only
   for 400 ms (each dropped click starts them again). Next pressed twice moves twice; the keyboard, a click anywhere else and
   any later click always work. Times are the events' own, so a slow frame does not let the second click through */
{ const SPOT = 30, HOLD = 400, where = () => (window.__lesson ? __lesson.idx() + (__lesson.ended() ? '.end' : '') : ''); let pressed = null, armed = null;
  addEventListener('click', e => { pressed = null; if (!e.detail) return;   // the keyboard, or a script
    const c = e.target.closest('a,button,input,select,summary,label,[role="button"]');
    if (armed) { if (e.timeStamp - armed.t >= HOLD || Math.hypot(e.clientX - armed.x, e.clientY - armed.y) > SPOT) armed = null;
      else if (c && c.id !== 'next' || c && armed.go) { armed.t = e.timeStamp; e.preventDefault(); e.stopImmediatePropagation(); return; } }
    if (c && c.matches('.u-lesson .ask .go, .u-lesson #next')) pressed = { x: e.clientX, y: e.clientY, t: e.timeStamp, go: c.id !== 'next', from: where() }; }, true);
  addEventListener('click', () => { if (pressed && where() !== pressed.from) armed = pressed; pressed = null; }); }
/* a long intro (the hook on the home, a part's "why" line) shows its first lines and a "More" button, so the part's one
   action is in view at half height (§13: the hook at most 3 lines on a phone); the whole text stays for a screen reader */
function clampText(el, lines) {
  if (!el || el.dataset.clamp || (!phone() && el.matches('.u-hook'))) return;   // a desktop sheet has room for the whole hook
  const lh = parseFloat(getComputedStyle(el).lineHeight) || 22; if (el.scrollHeight <= lh * (lines + 1) + 2) return;   // never a button to show one more line
  el.dataset.clamp = '1'; el.classList.add('u-clamp'); el.style.setProperty('--u-lines', lines);
  if (!el.id) el.id = 'u-cl-' + Math.random().toString(36).slice(2, 8);
  const b = D.createElement('button'); b.type = 'button'; b.className = 'u-more'; b.textContent = 'More'; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', el.id);
  b.onclick = () => { const open = el.classList.toggle('u-open'); b.setAttribute('aria-expanded', String(open)); b.textContent = open ? 'Less' : 'More'; };
  el.after(b);
}
const stageKey = () => (ws.hidden ? fig.dataset.src || fig.innerHTML.length + '' : 'watch');
function apply(fromNav) {
  const r = route(), s = status(), key0 = stageKey(); if (r === 'watch' && r !== current) settleBrief(); leanClass(r);
  /* from the hook picture to the Watch on the step that shows the same one: it carries on (its loops at the same moment, no
     build from 0, gliding to its new size), so nothing jumps */
  const carryOn = r === 'watch' && !fig.hidden && fig.dataset.src === hookSVG && window.__lesson && !__lesson.ended() && (L.steps[__lesson.idx()] || {}).pic === hookSVG && $('svg', fig);
  const was = carryOn && { b: stageBox(carryOn), t: loopsOf(carryOn).map(a => a.currentTime), smil: carryOn.getCurrentTime ? carryOn.getCurrentTime() : 0 };
  closePanel();
  if (r !== 'watch' && window.__lesson && __lesson.pause) __lesson.pause();
  ROUTES.forEach(k => { holder[k].hidden = k !== r; });
  home.hidden = r !== 'home';
  sheet.setAttribute('aria-label', r === 'home' ? `Unit ${U.id}: ${U.title}` : `${NAMES[r]} · unit ${U.id}`);
  if (r === 'home') { seg.hidden = true; renderHome(); } else renderSeg(r, s);
  /* the title: the unit's on the home; "<Part> · <unit id>" on a route (§13), and the document title follows */
  $('#u-title').textContent = r === 'home' || phone() ? U.title : `${NAMES[r]} · ${U.id}`;
  D.title = r === 'home' ? `${U.id} · ${U.title}` : `${NAMES[r]} · ${U.id} · ${U.title}`;
  body.dataset.route = r;
  /* the stage */
  $('#u-resume').hidden = true;
  if (r === 'watch') { mirror('watch'); ws.hidden = false; fig.hidden = true; cap.textContent = ''; capFit(false, r); const wsvg = $('.pic svg', ws); if (wsvg && window.LP && LP.crop) requestAnimationFrame(() => { bare(wsvg); atRest(wsvg, () => LP.crop(wsvg)); floorText(); }); const ch = $('#u-chap'); if (window.__lesson && !__lesson.ended()) ch.hidden = false; if (window.__lesson) L.onStep(__lesson.idx(), __lesson.ended(), L.steps.length);
    if (was && wsvg) {
      wsvg.getAnimations({ subtree: true }).forEach(a => { const t = a.effect && a.effect.getComputedTiming(); try { if (t && Number.isFinite(t.endTime)) a.finish(); } catch (e) {} });
      bare(wsvg); if (window.LP && LP.crop) atRest(wsvg, () => LP.crop(wsvg)); floorText();
      if (__lesson.show) __lesson.show(); loopsOf(wsvg).forEach((a, i) => { if (was.t[i] != null) a.currentTime = was.t[i]; }); if (wsvg.setCurrentTime && was.smil) try { wsvg.setCurrentTime(was.smil); } catch (e) {}
      if (!RM()) stagePlay({ svg: wsvg, b: was.b }); } }
  else { $('#u-chap').hidden = true; if (!mirror(r)) showFigure(hookSVG); }
  if (r !== 'watch') WATCH_N.forEach(dropNotice);
  else WATCH_N.forEach(k => { if (pendingN[k]) { const n = notice(pendingN[k][0], k, pendingN[k][1]); if (k === 'fallback' && n && $('[data-retry]', n)) $('[data-retry]', n).onclick = retry(n); } });
  /* a part that waits behind its start button (the authored page's "Start the check", "Open the design task") opens */
  if (r !== 'home' && r !== 'watch') { const b = $('.mount > button.btn:only-child', SEC[r]); if (b) b.click(); }
  /* focus and scroll: the part's heading, the top of the sheet (§13); after the part's own focus (a practice card puts focus
     in its answer box on the next frame), so the learner starts at the top of the part */
  scroller.scrollTop = 0;
  const top = () => { scroller.scrollTop = 0; if (r === 'watch' && !$('#u-resume').hidden) return;   // the resume card is up and has the focus
    if (!fromNav && (r === 'home' || r === 'watch')) return; const h = r === 'home' ? $('#u-h') : $('.u-ph', SEC[r]);
    if ((r === 'practise' || r === 'review') && P.toQuestion(SEC[r])) return;   // a short window opens at the question
    if (h) { if (!h.hasAttribute('tabindex')) h.tabIndex = -1; h.focus({ preventScroll: true }); }
    if (r === 'practise' || r === 'review' || r === 'deep') P.settle(SEC[r]); };   // the part's top, and its first question clear of the answer row pinned at the foot
  top(); requestAnimationFrame(() => requestAnimationFrame(() => { if (current === r) top(); }));
  if (r === 'watch') { maybeResume(); }
  requestAnimationFrame(() => (r === 'home' ? [$('.u-hook', home)] : [$('.why', SEC[r])]).forEach(el => clampText(el, r === 'home' ? 3 : r === 'practise' && phone() ? 1 : 2)));
  if (fromNav && !RM() && current !== r) { const el = r === 'home' ? home : holder[r]; el.animate([{ opacity: .6 }, { opacity: 1 }], { duration: 160, easing: 'ease-out' });   // the new part is there from the first frame and settles in: never an empty page, never a slide
    if (stageKey() !== key0 && !was) $$(':scope > :is(.u-fig, .u-watchstage)', stage).forEach(x => x.animate([{ opacity: .6 }, { opacity: 1 }], { duration: 160, easing: 'ease-out' })); }   // the same picture stays as it is
  current = r; lastStatus = s;
  calcUp = false; if (r === 'practise' || r === 'review' || r === 'deep') openSnap = true; else if (phone() && (snap === 'full' || snap === 'peek' && fromNav || snap === 'half' && Math.abs(snapPx('half') - sheet.offsetHeight) > 1)) setSnap('half', snap === 'peek');   // the Watch's and the model's picture is never left behind a full sheet, nor in the small strip Practise keeps above its own (there "half" is higher)
  fitSheet();   // at once: a new part is there from the first frame, never a slide
  if (r === 'watch') capFit(false, r);   // Review's and Practise's stage may be narrower: the caption is measured again at the Watch's width
}
addEventListener('hashchange', () => { const r = route(); if (r !== current || location.hash === '#gate') { if (location.hash === '#gate') { history.replaceState(null, '', location.pathname + location.search); } apply(true); } });
/* "#key" and "#gate" from the authored page: the symbols panel, the unit home's progress */
addEventListener('hashchange', () => { if (location.hash === '#key') { history.replaceState(null, '', location.pathname + location.search + '#' + (current === 'home' ? '' : current)); openSymbols(); } }, true);

/* Review (§13): a miss links to the lesson that teaches it; the finished check leads on to the next part */
if (holder.review) {
  const SKD = window.JetSkills || {};
  const fixReview = () => {
    const part = holder.review; if (part.hidden) return;
    const meta = $('.item .meta', part), k = meta && /Check (\d+) of/.exec(meta.textContent), id = k && (U.pre || [])[+k[1] - 1], sk = id && SKD[id];
    $$('.item .fb.bad', part).forEach(fb => { if (!sk || !sk.back || $('.u-teach', fb)) return;
      const p = D.createElement('span'); p.className = 'u-teach'; p.innerHTML = ` Taught in unit ${esc(sk.unit || id.split('.')[0])}: <a href="${esc(sk.back)}">${esc(sk.title)}</a>.`; fb.appendChild(p);
      requestAnimationFrame(() => { const f = $('form.final', fb.closest('.item')), S = scroller.getBoundingClientRect(), r = fb.getBoundingClientRect(), t = (f || fb).getBoundingClientRect(), dy = Math.min(Math.max(0, r.bottom - S.bottom + 16), t.top - S.top - seg.offsetHeight - 12);
        if (r.bottom > S.bottom - 16 || t.top < S.top + seg.offsetHeight) scroller.scrollBy({ top: dy, behavior: 'auto' }); }); });   // the link too is in view, and the answer box with it
    const dn = $('.doneall', part);
    if (dn && !$('.btn.primary', dn)) { const s = status(), nx = PARTS.find(x => x !== 'review' && !s.done[x]);
      const p = D.createElement('p'); p.innerHTML = nx ? `<a class="btn primary" href="#${nx}">Continue: ${NAMES[nx]}</a>` : `<a class="btn primary" href="#">Back to the unit</a>`; dn.appendChild(p); }
  };
  new MutationObserver(() => requestAnimationFrame(fixReview)).observe(holder.review, { subtree: true, childList: true });
}

/* a miss marks its field (aria-invalid, a heavier border: §13), in the design task too; the mark goes with the next input */
sheet.addEventListener('input', e => { if (e.target.matches('input') && e.target.getAttribute('aria-invalid') === 'true') e.target.removeAttribute('aria-invalid'); });
/* a practice answer is marked: Next problem sticks to the sheet's foot, so the verdict itself is brought into view above it */
new MutationObserver(ms => { const m = ms.find(m => m.target.matches('.item > .go') && !m.target.hidden && m.target.offsetParent); if (!m) return; const go = m.target;
  requestAnimationFrame(() => requestAnimationFrame(() => { const fb = $$('.fb', go.closest('.item')).find(e => e.offsetParent && e.textContent.trim()); if (!fb) return;
    const S = scroller.getBoundingClientRect(), sense = $('.solution:not([hidden]) > .sense:only-child', go.closest('.item')), r = { top: fb.getBoundingClientRect().top, bottom: (sense || fb).getBoundingClientRect().bottom }, lo = S.top + seg.offsetHeight + 12, hi = S.bottom - [...go.parentElement.querySelectorAll(':scope > :is(.go,.stopnow,.skipdo)')].reduce((h, e) => h + (e.offsetParent ? e.offsetHeight + 8 : 0), 0) - 24, dy = r.bottom > hi ? Math.min(r.bottom - hi, r.top - lo) : r.top < lo ? r.top - lo : 0;
    if (Math.abs(dy) > 1) scroller.scrollBy({ top: dy, behavior: RM() ? 'auto' : 'smooth' }); })); }).observe(sheet, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
if (holder.do) {
  const own = f => (f.matches('.final') ? $('.fb', f.closest('.item')) : f.nextElementSibling && f.nextElementSibling.matches('[aria-live]') ? f.nextElementSibling : null);
  holder.do.addEventListener('submit', e => { const f = e.target; setTimeout(() => {
    if (f.matches('.predict')) { const m = f.nextElementSibling, i = $('input', f); if (m && m.matches('.fbp') && m.textContent.trim() && i && !i.disabled) { m.scrollIntoView({ block: 'end' }); scroller.scrollBy(0, 16); } return; }   // a prediction it could not take: the reason comes into view under the answer row
    const fb = own(f), i = $('input', f); if (!fb || !i) return;
    const miss = !i.disabled && !fb.hidden && /^\s*(✗\s*)?Not yet/.test(fb.textContent); if (miss) { i.setAttribute('aria-invalid', 'true'); i.focus({ preventScroll: true }); i.select(); } else i.removeAttribute('aria-invalid'); const r = fb.getBoundingClientRect(), S = scroller.getBoundingClientRect(); if (!fb.hidden && r.bottom > S.bottom - 12) scroller.scrollBy({ top: Math.min(r.bottom - S.bottom + 16, i.getBoundingClientRect().top - S.top - seg.offsetHeight - 12), behavior: RM() ? 'auto' : 'smooth' });   /* what it says is in view, its field too */ }, 0); }, true);
  const look = () => $$('.item.design .fb', holder.do).forEach(fb => { const t = fb.textContent.trim(), ok = fb.classList.contains('good'); if (ok && !fb.classList.contains('ok')) fb.classList.add('ok'); fb.classList.toggle('u-own', /^[✓✗≈]/.test(t)); });
  new MutationObserver(look).observe(holder.do, { subtree: true, childList: true });
}
/* the caption box (§13 Captions). Its room is decided once for a step, before the player draws the picture: the whole text, as far as the
   picture keeps its floor, and never less than a playing line's rows (--capl). While a line is said the box shows only those rows and its top
   edge comes down; the room above it stays empty, so the picture never moves. Text still hidden: a button opens all of it over the picture */
const PICMIN = () => (!phone() ? 300 : brief ? 150 : 200);
let capKey = '', capSlot = 0, capBoard = 0, capOpen = false, capSaid = false, capText = '', capBtn = null;
const capRows = c => ({ lh: parseFloat(getComputedStyle(c).lineHeight) || 24, base: parseFloat(getComputedStyle(c).getPropertyValue('--capl')) || 3 });
const capNow = r => [window.__lesson ? __lesson.idx() : 0, stage.clientWidth, phone() ? '' : innerHeight, brief, isLean(r), $('#voice').checked && !$('#voice').disabled].join();
/* the text in its plate without the button, whose room could add a line; a line that needs a little more than three rows on a wide stage is
   set at the body size, so it shows whole */
function capPlain(c, plate) { c.style.maxHeight = plate.style.marginTop = ''; plate.classList.remove('u-cut', 'u-full'); c.classList.remove('u-fit'); const all = () => Math.round(c.scrollHeight / capRows(c).lh);
  if (!phone() && all() > capRows(c).base) c.classList.add('u-fit'); return { ...capRows(c), all: all() }; }
function capRoom(r, hasPic, b = window.__lesson && L.steps[__lesson.idx()]) { const c = $('#cap'), plate = c && c.closest('.u-cap'), pic = $('.pic', ws), ch = $('#u-chap'), chOff = ch.hidden; capKey = ''; capSlot = 0; if (!plate || !pic) return;
  if (b) { ch.hidden = false; ch.textContent = chapName(b); }   // the chapter's name takes its line in every step, also where it is not shown yet
  const off = pic.hidden, high = root.style.getPropertyValue('--u-stage-h'); if (hasPic) pic.hidden = false;
  if (phone() && !kb()) root.style.setProperty('--u-stage-h', Math.round(isLean(r) ? leanPx() : vh() * .5) + 'px');   // the step's own height, also while the sheet is down or up
  if (plate.getClientRects().length) { const { lh, base, all } = capPlain(c, plate), now = Math.min(all, base), m = $('#u-meter'), free = (m ? m.offsetHeight + 8 : 0) - capBoard + (hasPic ? pic.clientHeight - PICMIN() : ws.clientHeight - [...ws.children].reduce((n, e) => n + (e.offsetHeight || 0), 0) - 24);   // the voice's loading bar goes in a moment; the board may still grow while the line is said
    capSlot = (now + Math.max(0, Math.min(all - now, Math.floor(free / lh)))) * lh; capKey = capNow(r); }
  ch.hidden = chOff; pic.hidden = off; root.style.setProperty('--u-stage-h', high); }
function capFit(said = capSaid, r) { const c = $('#cap'), plate = c && c.closest('.u-cap'); if (!plate || !capBtn) return; capSaid = said; if (c.textContent !== capText) capOpen = false; capText = c.textContent;
  if (!plate.getClientRects().length) { capKey = ''; return; }
  const pic = $('.pic', ws), v = pic && !pic.hidden && $('svg', pic); if (capKey !== capNow(r)) { const h = v && v.clientHeight; capRoom(r, !!v); capKey = capKey || '-'; if (v) requestAnimationFrame(() => { if (v.isConnected && Math.abs(v.clientHeight - h) > 1) refit(); }); }
  const { lh, base, all } = capPlain(c, plate), most = Math.max(1, Math.floor((said ? base * lh : Math.max(capSlot, base * lh)) / lh + .01)), more = all > most; plate.classList.toggle('u-cut', more); capOpen = capOpen && more;
  let rows = Math.min(all, most), over = false; const gap = parseFloat(getComputedStyle(plate).marginTop) || 0;
  if (capOpen) { const chap = $('#u-chap'), S = stage.getBoundingClientRect(), top = !chap.hidden ? chap.getBoundingClientRect().bottom - S.top + 4 : 8, foot = parseFloat(getComputedStyle(stage).paddingBottom), pads = plate.offsetHeight - c.offsetHeight;
    const need = Math.round(c.scrollHeight / lh), fits = t => Math.floor((stage.clientHeight - foot - t - pads) / lh); rows = Math.max(rows, Math.min(need, fits(fits(top) < need ? 8 : top))); over = fits(top) < need; }   // over the chapter's name too where the text needs it: the name is then hidden, never half covered
  c.style.maxHeight = rows * lh + 'px'; plate.style.marginTop = gap + Math.max(capSlot, Math.min(all, most) * lh) - rows * lh + 'px';
  plate.classList.toggle('u-full', capOpen); $('#u-chap').style.visibility = over ? 'hidden' : ''; capBtn.setAttribute('aria-expanded', String(capOpen)); const long = capOpen && c.scrollHeight > c.clientHeight + 1; plate.classList.toggle('u-long', long); c.tabIndex = long ? 0 : -1;
  if (!more && capBtn.hidden === false && D.activeElement === capBtn) $('#next').focus({ preventScroll: true }); capBtn.hidden = !more; c.dispatchEvent(new Event('scroll')); }
D.addEventListener('jet:lesson-mount', () => { const c = $('#cap'), plate = c && c.closest('.u-cap'); if (!plate) return;
  c.setAttribute('role', 'group'); c.setAttribute('aria-label', 'Captions');
  capBtn = D.createElement('button'); capBtn.type = 'button'; capBtn.className = 'u-capall'; capBtn.hidden = true; capBtn.setAttribute('aria-label', 'Show all the text'); capBtn.setAttribute('aria-expanded', 'false'); capBtn.setAttribute('aria-controls', 'cap'); plate.append(capBtn);
  const turn = v => { capOpen = v; capFit(); c.scrollTop = 0; const on = capSaid && $('.s.on', c); if (on) c.scrollTop = Math.max(0, on.offsetTop - c.offsetTop); };
  capBtn.onclick = () => turn(!capOpen); plate.addEventListener('keydown', e => { if (e.key === 'Escape' && capOpen) { e.stopPropagation(); capBtn.focus({ preventScroll: true }); turn(false); } });
  L.capRoom = (b, board, drawn) => { capOpen = false; capBoard = board; const was = capSlot; if (drawn || capNow() !== capKey) capRoom(undefined, !!(b.pic || b.picNarrow), b); capFit(false); const v = $('.pic > svg', ws);
    if (drawn && v && (capSlot !== was || v === refitted.v && Math.abs(v.clientHeight - refitted.h) > 1)) refit(); };   // a picture kept from the last step was framed beside that step's text
  L.capFit = (said, all) => { if (all) { capText = c.textContent; capOpen = true; } capFit(said); };   // all: words only shown (Explain again beside a recorded voice): the box opens on the whole text; its button closes it
  addEventListener('resize', () => requestAnimationFrame(() => { if (current === 'watch') capFit(); })); if (D.fonts) D.fonts.ready.then(() => { capKey = ''; capFit(); }); });

/* progress changes: the parts, the home and the course events */
const fired = new Set();
const atDate = () => new Date().toISOString().slice(0, 10);
const fire = part => { if (fired.has(part)) return; fired.add(part); try { dispatchEvent(new CustomEvent('jet:complete', { detail: { unit: U.path, id: U.id, part, from: null, at: atDate() } })); } catch (e) {} };
{ const s0 = status(); PARTS.forEach(k => { if (s0.done[k]) fired.add(k); }); if (s0.all) fired.add('unit'); }
P.on(() => {
  const s = status();
  PARTS.forEach(k => { if (s.done[k]) fire(k); }); if (s.all) fire('unit');
  if (current === 'home') renderHome(); else if (current) renderSeg(current, s);
});

/* ---------- the bottom sheet on a phone: peek, half, full (§5) ---------- */
/* at peek the sheet keeps the part's title and its primary action: on the Watch, Play itself; elsewhere the part's own
   primary, which raises the sheet to half and takes the learner to it */
function peekBar() {
  const r = current || 'home', t = $('#u-peek-t'), go = $('#u-peek-go');
  t.textContent = r === 'home' ? U.title : (($('.u-ph', SEC[r]) || {}).textContent || NAMES[r] || '');
  const real = r === 'watch' ? $('#play') : r === 'home' ? $('#u-primary') : $$('.btn.primary', holder[r]).find(b => !b.closest('[hidden]') && !b.disabled);
  go.hidden = !real; if (!real) return;
  go.textContent = real.textContent.trim(); go.disabled = !!real.disabled;
  go.onclick = () => { if (r === 'watch') { real.click(); peekBar(); return; } setSnap('half', true); requestAnimationFrame(() => { const f = real.closest('form'); const i = f && $('input', f); (i || real).focus({ preventScroll: true }); (i || real).scrollIntoView({ block: 'center' }); }); };
}
new MutationObserver(() => { if (snap === 'peek') peekBar(); }).observe($('#u-host'), { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'disabled'] });
const SNAPS = ['peek', 'half', 'full'];
let snap = 'half', cycleUp = true, openSnap = false, ownPic = false, raised = false, calcUp = false;   // raised: at full height for the keyboard (typing()); calcUp: for the calculator (scroller.tall)
/* one sheet, moved by transform alone, never two (§5). Rising: it takes its new height at once and slides up over the
   picture. Falling: it keeps its height and its content while it slides down, and takes the new height when it is there.
   The stage keeps its half-height picture under a full sheet, so nothing behind the sheet blinks out or redraws; between
   peek and half the picture glides to its new size. Reduced motion: at once. */
let snapAnim = null;
/* what the handle says; in the small strip's case the sheet is taller than half, so it says what is seen (owner, 2026-12-22) */
const sayHandle = () => $('#u-handle').setAttribute('aria-label', `Sheet ${snap === 'half' && small() ? 'below the picture' : `at ${snap === 'peek' ? 'peek' : snap === 'half' ? 'half height' : 'full height'}`}. Press to change`);
const root = D.documentElement;
const stageH = h => root.style.setProperty('--u-stage-h', Math.min(h, snapPx('half')) + 'px');
/* down from full height on a question of the Watch: at half height a finger only raises the sheet, so the page itself brings the question and its answer
   back beside the picture, once the sheet is there */
const landed = from => { if (from === 'full' && snap === 'half' && phone() && current === 'watch' && !kb() && window.__lesson && __lesson.askBack) __lesson.askBack(); };
function setSnap(v, glide) {
  const cur = innerHeight - sheet.getBoundingClientRect().top, h1 = snapPx(raised ? 'full' : v), move = glide && phone() && !RM() && Math.abs(h1 - cur) > 1 && sheet.animate;
  if (snapAnim) { snapAnim.onfinish = null; snapAnim.cancel(); snapAnim = null; }
  const from = snap; snap = v; if (v === 'peek') peekBar();
  sayHandle();
  const f = move ? stageFirst() : null, flip = leanClass(); stageH(h1); if (flip) refit(); if (f && !flip) stagePlay(f); else if (f) f.svg.animate([{ opacity: .3 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' });   // one picture arranged for another room: it settles in, it is not stretched into place
 
  const settle = () => { sheet.dataset.snap = v; root.style.setProperty('--u-sheet-h', h1 + 'px'); };
  if (!move) { settle(); landed(from); return; }
  const down = h1 < cur; if (down) root.style.setProperty('--u-sheet-h', cur + 'px'); else settle();
  const t = parseFloat(getComputedStyle(root).getPropertyValue('--t-sheet')) || 420;
  const a = snapAnim = sheet.animate([{ transform: `translateY(${down ? 0 : h1 - cur}px)` }, { transform: `translateY(${down ? cur - h1 : 0}px)` }], { duration: t, easing: 'cubic-bezier(.2,.8,.2,1)', id: 'u-snap', fill: 'both' });
  a.onfinish = () => { if (snapAnim !== a) return; snapAnim = null; if (down) settle(); a.cancel(); landed(from); };
}
/* the room there is: the window, less an on-screen keyboard that lies over the page (iPhone, and Android by default) */
const vv = window.visualViewport;
const kb = () => !!vv && phone() && Math.abs(vv.scale - 1) < .05 && innerHeight - vv.height > 120;
const vh = () => (kb() ? vv.height + Math.min(vv.offsetTop, barH()) : innerHeight);
const barH = () => $('#u-bar').getBoundingClientRect().height || 52;
/* Watch on a small upright phone (under 820 px high: a phone with its browser's bars shown): the part starts with the row of Back, Play and
   Next, and on a step that asks nothing half height ends just under it, so the picture gets the room (progress, heading and words follow
   below, one pull up); .u-lean says so to the pictures. A step with a question or a card takes half the window as ever */
const shortQ = matchMedia('(max-width:599.98px) and (max-height:819.98px) and (max-aspect-ratio:4/3)');   // the one place that says how high: the styles follow .u-brief
/* decided when Watch opens, at each step and when the phone is turned, never in the middle of a step: a browser's bar that slides away changes
   the window's height alone. Nor while the learner types: a keyboard that takes the window's foot makes a tall phone look short */
let brief = false, briefW = 0, turned = -1e4, typed = -1e4;
const settleBrief = () => { const a = D.activeElement, now = performance.now(); if (innerWidth !== briefW) turned = now; else if (kb() || a && a.matches('input') && sheet.contains(a) || now - typed < 800) return; briefW = innerWidth; brief = shortQ.matches; root.classList.toggle('u-brief', brief); };
sheet.addEventListener('focusout', e => { if (e.target.matches('input')) typed = performance.now(); });
settleBrief();
const isLean = (r = current || route()) => { const p = window.__lesson, b = L && L.steps[p ? p.idx() : 0]; return brief && r === 'watch' && !!b && !(p && p.ended()) && !b.ask && !b.card; };
/* a step with a question keeps half the window for it, so its stage is low: .u-asks gives the picture the room of the chapter's name (the sheet
   has it too), of the third caption line and of the wide gaps (unit.css) */
const isAsk = (r = current || route()) => { const p = window.__lesson, b = L && L.steps[p ? p.idx() : 0]; return brief && r === 'watch' && !!b && !(p && p.ended()) && !!b.ask; };
const leanClass = r => { const v = isLean(r), a = isAsk(r), C = root.classList, moved = v !== C.contains('u-lean') || a !== C.contains('u-asks'); C.toggle('u-lean', v); C.toggle('u-asks', a); return moved; };
const leanPx = () => { const row = $('.u-lesson .controls .row', SEC.watch); return Math.min(vh() * .5, scroller.offsetTop + (seg.offsetHeight || 53) + (row && row.offsetHeight || 44) + 24 + (notes.offsetHeight && notes.offsetHeight + 16)); };   // a note over the row takes its own room (16: the gap under it)
let refitted = {};
const refit = () => { const v = $('.pic > svg', ws); if (!v || ws.hidden) return; refitted = { v, h: v.clientHeight }; bare(v); if (window.LP && LP.crop) atRest(v, () => LP.crop(v)); floorText(); };
/* a new step, before the player draws it: the sheet takes the step's height first, so the picture is framed and labelled once, for the room it
   gets. A sheet the learner has raised or lowered stays as it is until they change the step themselves (at peek they go on at peek), and
   nothing moves under a finger on the handle or an open keyboard: it settles when they let go */
if (L) L.room = byItself => { const had = brief; settleBrief(); if (current !== 'watch') return false;
  if (!had && !brief) { if (phone() && snap === 'full' && !byItself && !kb() && !sheet.classList.contains('u-drag')) setSnap('half', true); return false; }   // a tall phone: the learner's next step starts beside its picture too
  const cls = () => ['u-lean', 'u-asks'].map(c => root.classList.contains(c)).join(), want = () => [isLean(), isAsk()].join(), was = cls(), drag = sheet.classList.contains('u-drag');
  if (drag || kb() || snap === 'peek' || snap === 'full' && byItself) { if (leanClass()) refit(); if (!drag && !kb()) stageH(snapPx(snap)); return was !== want(); }
  if (snap !== 'half' || Math.abs(snapPx('half') - parseFloat(root.style.getPropertyValue('--u-sheet-h'))) > 1 || snapAnim) setSnap('half', true); leanClass(); return was !== want(); };   // true: the picture's room has changed
/* a note comes or goes on a phone's Watch: the low sheet takes the height for it, so the note and, under it, Back, Play and Next are all in view.
   Without this the row stays where it was, and the note slides under the parts control unread */
const notes = $('#u-notes');
if (L) new MutationObserver(() => { if (phone() && current === 'watch') L.room(true); }).observe(notes, { childList: true });
/* the calculator on a phone: where half height is too low for it, the sheet goes to full height while it is open, and back when it is closed, the
   question is answered or the step changes,
   unless the learner has moved the sheet meanwhile */
scroller.tall = on => { if (on && phone() && snap === 'half') { calcUp = true; setSnap('full', true); } else if (!on && calcUp) { calcUp = false; if (snap === 'full') setSnap('half', true); } };
const snapPx = v => v === 'peek' ? 120 : v === 'half' ? Math.round(isLean() ? leanPx() : small() ? vh() - barH() - PICH() : vh() * 0.5) : Math.round(vh() - barH());
$('#u-handle').onclick = () => { openSnap = raised = false; const i = SNAPS.indexOf(snap); let n; if (cycleUp) { n = i + 1; if (n >= SNAPS.length) { n = 1; cycleUp = false; } } else { n = i - 1; if (n < 0) { n = 1; cycleUp = true; } } if (snap === 'full' && !cycleUp) n = 1; setSnap(SNAPS[n], true); if (SNAPS[n] === 'full') cycleUp = false; if (SNAPS[n] === 'peek') cycleUp = true; };
$('#u-handle').addEventListener('pointerdown', e => e.preventDefault());
/* a finger takes the sheet where it stands, also in the middle of a movement, and moves it: never a jump under the finger */
const grab = () => { const h = innerHeight - sheet.getBoundingClientRect().top; if (snapAnim) { snapAnim.onfinish = null; snapAnim.cancel(); snapAnim = null; root.style.setProperty('--u-sheet-h', h + 'px'); } return h; };
const follow = v => { const h = Math.max(120, Math.min(vh() - barH(), v)); if (sheet.dataset.snap === 'peek' && h > 150) sheet.dataset.snap = 'half'; root.style.setProperty('--u-sheet-h', h + 'px'); stageH(h); return h; };
/* drag the handle: the sheet follows the finger, then settles on the nearest snap point; a quick swipe down goes to peek */
{ const hd = $('#u-handle'); let y0 = 0, h0 = 0, t0 = 0, moved = false;
  hd.addEventListener('click', e => { if (moved && e.detail) e.stopImmediatePropagation(); moved = false; }, true);   // a mouse drag ends in a click, a touch drag does not: the mark goes with the next press
  hd.addEventListener('pointerdown', e => { moved = false; if (!phone()) return; h0 = grab(); y0 = e.clientY; t0 = performance.now(); hd.setPointerCapture(e.pointerId); sheet.classList.add('u-drag'); });
  hd.addEventListener('pointermove', e => { if (!hd.hasPointerCapture(e.pointerId)) return; const dy = e.clientY - y0; if (Math.abs(dy) > 4) { moved = true; raised = false; } if (moved) follow(h0 - dy); });
  const end = e => { if (!hd.hasPointerCapture(e.pointerId)) return; hd.releasePointerCapture(e.pointerId); sheet.classList.remove('u-drag'); if (!moved) { if (Math.abs(snapPx(snap) - sheet.offsetHeight) > 1) setSnap(snap, true); return; } openSnap = false;   // a finger that only rested there: a question may have come meanwhile
    const h = sheet.getBoundingClientRect().height, v = (e.clientY - y0) / Math.max(1, performance.now() - t0);
    const pick = v > 0.8 ? 'peek' : v < -0.8 ? 'full' : SNAPS.map(k => [k, Math.abs(snapPx(k) - h)]).sort((a, b) => a[1] - b[1])[0][0];
    setSnap(pick, true); };
  hd.addEventListener('pointerup', end); hd.addEventListener('pointercancel', end); }
/* a finger on the sheet itself (a phone): a swipe up raises the sheet first and then scrolls its text, in one movement; a swipe down with the text at
   its top lowers it. It goes at least one snap point in the finger's direction, so a short swipe is enough. The first movement decides whose it is:
   sideways, on a slider, a drawing pad or the box being typed in, in a list that scrolls by itself, with two fingers, on a zoomed page, with text
   selected or with the keyboard open, it stays the browser's own */
{ let f = null, run = 0;   // f: this finger; run: the text runs on after a swipe that ended in it
  const own = (t, up) => { if (t.closest('input[type=range],canvas,textarea,select,#u-handle') || t === D.activeElement && t.matches('input')) return true;
    for (let e = t; e && e !== scroller && e !== sheet; e = e.parentElement) if (e.scrollHeight > e.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(e).overflowY) && (up ? e.scrollTop + e.clientHeight < e.scrollHeight - 1 : e.scrollTop > 0)) return true; return false; };
  const draw = () => { f.raf = 0; const max = vh() - barH(), h = f.h0 + f.dy; f.h = follow(h); scroller.scrollTop = f.s0 + Math.max(0, h - max); };
  const drop = v => { const g = f; f = null; if (!g || !g.mine) return; if (g.raf) { cancelAnimationFrame(g.raf); f = g; draw(); f = null; } sheet.classList.remove('u-drag');
    const d = g.h - g.h0, to = v > .3 ? 1 : v < -.3 ? -1 : Math.abs(d) > 24 ? Math.sign(d) : 0, near = K => K.sort((a, b) => Math.abs(snapPx(a) - g.h) - Math.abs(snapPx(b) - g.h))[0];
    setSnap(near(SNAPS.filter(k => (snapPx(k) - g.h0) * to > 1)) || near([...SNAPS]), true);
    if (v > .1 && g.h0 + g.dy > vh() - barH()) { let y = scroller.scrollTop, t = performance.now(), at = y; const go = n => { run = 0; if (Math.abs(scroller.scrollTop - at) > 1) return;   // the page has moved the text itself (a new step, a reply): that counts
      const dt = Math.min(40, n - t); t = n; v *= Math.exp(-dt / 325); y += v * dt; scroller.scrollTop = y; at = scroller.scrollTop; if (v > .03 && !RM() && y - at < 2) run = requestAnimationFrame(go); }; run = requestAnimationFrame(go); } };
  sheet.addEventListener('touchstart', e => { cancelAnimationFrame(run); run = 0; if (e.touches.length > 1) { drop(0); return; } const p = e.touches[0]; f = phone() ? { t: e.target, x: p.clientX, y: p.clientY } : null; }, { passive: true });
  sheet.addEventListener('touchmove', e => { if (!f) return; const p = e.touches[0];
    if (!f.mine) { const dx = Math.abs(p.clientX - f.x), dy = f.y - p.clientY, rise = dy > 0; if (!dx && !dy) return;
      if (!e.cancelable || dx >= Math.abs(dy) || kb() || raised || vv && vv.scale > 1.05 || !getSelection().isCollapsed || (rise ? sheet.offsetHeight >= vh() - barH() - 1 : snap === 'peek' || scroller.scrollTop > 0) || own(f.t, rise)) { f = null; return; }
      openSnap = calcUp = false; Object.assign(f, { mine: true, y: p.clientY, dy: 0, h0: grab(), s0: scroller.scrollTop, at: [] }); f.h = f.h0; sheet.classList.add('u-drag'); ['touchend', 'touchcancel'].forEach(n => f.t.addEventListener(n, lift, { once: true })); }   // on the touched thing too: a step that changes meanwhile takes it off the page, and its end never reaches the sheet
    e.preventDefault(); f.dy = f.y - p.clientY; const now = performance.now(); f.at = f.at.filter(a => now - a[0] < 100); f.at.push([now, f.dy]); if (!f.raf) f.raf = requestAnimationFrame(draw); }, { passive: false });
  const lift = e => { if (e.touches.length) return; if (!f) return; const a = f.at || [], n = a.length; drop(n > 1 && performance.now() - a[n - 1][0] < 80 ? (a[n - 1][1] - a[0][1]) / Math.max(1, a[n - 1][0] - a[0][0]) : 0); };
  sheet.addEventListener('touchend', lift); sheet.addEventListener('touchcancel', lift); }
/* Practise, Review and exam depth on a phone open so the question can be read: under a small picture when the problem has one of its own,
   else (the unit's hook, or no room for both) at full height. The handle still sets any height, until the next part opens */
const PICH = () => Math.round(Math.min(180, vh() * .2));
const work = () => { const r = current || route(); return r === 'practise' || r === 'review' || r === 'deep'; };
const small = () => work() && ownPic && !tight && !kb();
/* a picture whose labels would touch its lines in that strip (m1's angles) is not shown there: the sheet opens at full height, and
   the handle brings the picture at half the window. Measured on the page in the strip's size, once for each picture and window */
let tight = false, tightKey = '';
function touches(svg) {
  const T = $$('text', svg).filter(t => t.textContent.trim() && !t.closest('defs') && seen(t)).map(t => { const r = t.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top + r.height * .18, b: r.bottom - r.height * .18 }; });
  return $$('line,path,polyline', svg).some(e => { if (e.closest('defs') || getComputedStyle(e).stroke === 'none' || !seen(e)) return false; const n = e.getTotalLength(), m = e.getScreenCTM(); if (!m) return false;
    for (let d = 0; d <= n; d += Math.max(.5, n / 200)) { const p = e.getPointAtLength(d).matrixTransform(m); if (T.some(t => p.x > t.l && p.x < t.r && p.y > t.t && p.y < t.b)) return true; } return false; });
}
function fitPicture() {
  if (!phone() || !work() || !ownPic || kb() || vh() < 600) { if (!ownPic) { tight = false; tightKey = ''; } return; }
  const svg = $('svg', fig); if (!svg) return; const key = [svg.getAttribute('aria-label'), svg.textContent, innerWidth, innerHeight, D.fonts ? D.fonts.status : ''].join('|'); if (key === tightKey) return; tightKey = key;
  const was = root.style.getPropertyValue('--u-stage-h'); root.style.setProperty('--u-stage-h', vh() - barH() - PICH() + 'px'); floorText(); tight = touches(svg) && !(current === 'deep' && $('.dpic', SEC.deep)); root.style.setProperty('--u-stage-h', was); stageH(snapPx(snap)); floorText();
}
if (D.fonts) D.fonts.ready.then(() => fitSheet());   // the labels' widths change with the page's fonts
function fitSheet() { body.classList.toggle('u-nopic', work() && !ownPic); fitPicture(); sayHandle(); if (!phone() || !openSnap || !work() || kb()) return; const v = !calcUp && ownPic && !tight && vh() >= 600 ? 'half' : 'full'; if (v !== snap || snapPx(v) !== Math.round(sheet.offsetHeight)) setSnap(v); }
/* typing in a short window: the box, its Check button and a formula's symbol keys are in view together, with the step's name and the
   whole question too where they fit. The page moves only when they are not */
const boxNow = () => { const i = D.activeElement; return i && i.matches('input:not([type=range]):not([type=checkbox]):not([type=radio]):not(:disabled)') && sheet.contains(i) ? i : null; };
function inView() {
  const i = boxNow(); if (!i) return; const f = i.closest('form') || i, li = i.closest('li.blank'), it = i.closest('.item'), q = it ? $(':scope > .ctx', it) : $('#askq', i.closest('.ask') || sheet), keys = f.matches('.formula') && $(':scope > .symkeys', f.parentElement), y = e => e.getBoundingClientRect();
  const S = y(scroller), lo = S.top + (seg.hidden ? 0 : seg.offsetHeight) + 8, hi = S.bottom - 12, tops = [q, li || f, i].filter(Boolean).map(e => y(e).top), ends = [keys, li, f].filter(Boolean).map(e => y(e).bottom);
  for (const b of ends) for (const t of tops) if (b - t <= hi - lo) { const dy = b > hi ? b - hi : t < lo ? t - lo : 0; if (dy) scroller.scrollBy({ top: dy, behavior: 'auto' }); return; }
}
/* some phones make the window smaller for the keyboard, where others lay it over the page: there too the sheet is at full height
   while the learner types, and goes back after. Not at once: a tap on Check takes the focus first, and must still hit it */
const typing = () => { const on = phone() && !kb() && vh() <= 520 && !!boxNow(); if (on === raised) return; raised = on; setSnap(snap);
  const fb = !on && $$('.ask .fb', sheet).find(e => e.offsetParent), S = scroller.getBoundingClientRect(), lo = S.top + (seg.hidden ? 0 : seg.offsetHeight) + 8;
  if (fb && fb.getBoundingClientRect().bottom > S.bottom - 12) scroller.scrollBy({ top: fb.getBoundingClientRect().top - lo, behavior: 'auto' }); };   // lower again: what the answer brought is still in view
const onType = e => { if (vh() <= 520 && e.target === boxNow()) { typing(); inView(); } };   // a tap in the box or a key, not the focus alone: a question that opens keeps its picture
sheet.addEventListener('click', onType); sheet.addEventListener('input', onType);
['focusout', 'submit'].forEach(t => sheet.addEventListener(t, () => setTimeout(() => { if (raised && !boxNow()) typing(); }, 300)));   // a right answer shuts the box, without a focusout in some browsers
/* the keyboard: the sheet fills what is left above it and the box being typed in stays in view; when it goes, so does this */
let hadKb = false;
function onRoom() {
  root.classList.toggle('u-short', vh() <= 520); const k = kb();
  sheet.style.bottom = k ? Math.max(0, innerHeight - vv.height - vv.offsetTop) + 'px' : '';
  if (k) { root.style.setProperty('--u-sheet-h', snapPx('full') + 'px'); sheet.style.borderRadius = '0';
    inView(); }
  else { sheet.style.borderRadius = ''; if (hadKb) setSnap(snap); }
  hadKb = k; }
if (vv) { vv.addEventListener('resize', onRoom); vv.addEventListener('scroll', () => { if (hadKb || kb()) onRoom(); }); }
addEventListener('resize', () => { if (innerWidth !== briefW || performance.now() - turned < 1000) settleBrief(); onRoom(); setSnap(snap); fitSheet(); typing(); if (vh() <= 520) inView(); });   // a turn may come as two resizes
onRoom(); setSnap('half'); fitSheet();

/* ---------- the unit-id contract ---------- */
window.JetUnit = Object.freeze({ id: U.id, path: U.path, module: U.module.key, concept: U.concept ? U.concept.id : null, parts: () => PARTS.slice(), status });

/* ---------- start ---------- */
apply(false);
/* the voice: parsed after the first paint, so the bar, the parts and the first picture never wait for it */
if (L && (U.voice || $('#u-voice'))) {   // the voice block comes after this script in the page
  const capEl = () => $('.u-cap');
  const m = D.createElement('div'); m.className = 'u-meter'; m.id = 'u-meter'; m.setAttribute('role', 'progressbar'); m.setAttribute('aria-label', 'Loading the voice'); m.innerHTML = '<i></i>';
  D.addEventListener('jet:lesson-mount', () => { const c = capEl(); if (c) c.after(m); });
  const go = () => { requestAnimationFrame(() => { m.firstChild.style.width = '60%'; setTimeout(voiceLoaded, 30); }); };
  if (D.readyState === 'complete') setTimeout(go, 0); else addEventListener('load', () => setTimeout(go, 0));
} else if (L) addEventListener('load', () => setTimeout(voiceLoaded, 0));
if (L) addEventListener('DOMContentLoaded', () => { if (current === 'watch') apply(false); });
})();
