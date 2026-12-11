/* ================= core: helpers, storage, layout, router ================= */
'use strict';
const { CYC, MAP, MIS, GPA } = CYCLIB;
const W_ = window, D_ = document;
const $ = (s, r) => (r || D_).querySelector(s), $$ = (s, r) => Array.from((r || D_).querySelectorAll(s));
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function fmt(v, d) { if (v == null || !isFinite(v)) return '–'; d = d == null ? 0 : d; const s = Math.abs(v).toFixed(d); const p = s.split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return (v < 0 && +s !== 0 ? '−' : '') + p.join('.'); }
const pct = (v, d) => fmt(v * 100, d == null ? 0 : d) + '%';
const errlog = [];
function safe(name, fn, el) { try { return fn(); } catch (e) { errlog.push(name + ': ' + (e && e.message)); if (W_.console) console.warn('[module C] ' + name, e); if (el) el.innerHTML = '<div class="err">This interactive did not load. The lesson text still works.</div>'; return null; } }
const raf = W_.requestAnimationFrame ? W_.requestAnimationFrame.bind(W_) : (f => setTimeout(() => f(performance.now()), 16));

/* ---------- switches from the hash ---------- */
const SW = {};
function readSwitches() {
  const parts = (location.hash || '').replace(/^#/, '').split('&');
  ['nogl', 'rm', 'proof', 'nointro', 'selftest', 'debug'].forEach(k => SW[k] = parts.includes(k));
  SW.theme = parts.includes('theme-light') ? 'light' : parts.includes('theme-dark') ? 'dark' : null;
  const tr = parts.find(p => /^tier-/.test(p)); SW.tier = tr ? tr.slice(5) : null;
  return parts[0] || '';
}
readSwitches();

/* ---------- icons ---------- */
const ICONS = {
  chev: '<path d="M9.5 6l6 6-6 6"/>', chevL: '<path d="M14.5 6l-6 6 6 6"/>', chevD: '<path d="M6 9.5l6 6 6-6"/>', chevU: '<path d="M6 14.5l6-6 6 6"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>', tick: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', cross: '<path d="M7 7l10 10M17 7L7 17"/>',
  home: '<path d="M4 11l8-6.5 8 6.5"/><path d="M6.5 9.5V19h11V9.5"/><path d="M10 19v-5h4v5"/>',
  layers: '<path d="M12 4l8.5 4.5L12 13 3.5 8.5z"/><path d="M3.5 12.5L12 17l8.5-4.5"/><path d="M3.5 16.5L12 21l8.5-4.5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>',
  moon: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>', auto: '<circle cx="12" cy="12" r="8"/><path d="M12 4v16"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" stroke="none"/>',
  flask: '<path d="M9.5 3.5h5M10.5 3.5v5.2L5.2 18a2 2 0 0 0 1.7 3h10.2a2 2 0 0 0 1.7-3l-5.3-9.3V3.5"/><path d="M7.6 14.5h8.8"/>',
  heat: '<path d="M10 5a2 2 0 0 1 4 0v9.3a4 4 0 1 1-4 0z"/><path d="M12 10v7"/>',
  arrows: '<path d="M3 9h12M11 5l4 4-4 4"/><path d="M21 15H9M13 11l-4 4 4 4"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z"/>', pause: '<path d="M9 5.5v13M15 5.5v13"/>',
  reset: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.2 3.8v3.6h3.6"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.6 2.6M15.4 15.4L18 18M6 18l2.6-2.6M15.4 8.6L18 6"/>',
  lever: '<path d="M6 20h12"/><path d="M12 20V9"/><rect x="8.5" y="3.5" width="7" height="5.5" rx="1.5"/>',
  detect: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.3 15.3L20.5 20.5"/><path d="M6.5 10.5h1.8l1.2-2.5 2 5 1.2-2.5h1.8"/>',
  route: '<circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8.2 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.8"/>',
  lock: '<rect x="5.5" y="10.5" width="13" height="10" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.6v.2"/>', warn: '<path d="M12 4l9 16H3z"/><path d="M12 10v4.5M12 17.2v.2"/>',
  bulb: '<path d="M9.5 18h5M10.5 21h3M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>',
  hand: '<path d="M9 11.5V5a1.5 1.5 0 0 1 3 0v5.5M12 10V8.5a1.5 1.5 0 0 1 3 0V11M15 10.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1a5 5 0 0 1-4-2l-2.8-3.8a1.5 1.5 0 0 1 2.3-1.9L9 15"/>',
  scrub: '<path d="M3 12h18"/><rect x="9" y="7" width="6" height="10" rx="2"/>', code: '<path d="M8.5 7L3.5 12l5 5M15.5 7l5 5-5 5"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20"/>',
  engine: '<path d="M3 8h11.5c3.3 0 6.5 1.8 6.5 4s-3.2 4-6.5 4H3z"/><path d="M6.5 8v8M14 12h7"/>',
  ts: '<path d="M4 20V4M4 20h16"/><path d="M7 16c2-1 3-6 5-9 2 2 4 3 6 2-1 3-5 6-11 7z"/>',
  carpet: '<path d="M4 20V4M4 20h16"/><path d="M7 7l4 4 3 6M10 6l4 4 3 6M7 11l7-1M8 14l7-1"/>',
  map: '<path d="M4 20V4M4 20h16"/><path d="M6 15c3-1 5-4 6-9M9 17c3-1 6-5 7-10M13 18c2-1 4-4 5-8"/><path d="M5 9c2 0 3-1 4-3" stroke-dasharray="2 2"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>', down: '<path d="M12 5v14M6 13l6 6 6-6"/>', flame: '<path d="M12 21c-3.6 0-6-2.6-6-6 0-4 4-6 4-10.5 2 1.6 3.4 3.8 3.4 6.3 1-.8 1.6-1.9 1.6-3.3 2.1 2 3 4.6 3 7.5 0 3.4-2.4 6-6 6z"/>',
  grip: '<circle cx="9" cy="7" r="1"/><circle cx="15" cy="7" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="17" r="1"/><circle cx="15" cy="17" r="1"/>',
  explode: '<rect x="9" y="6.5" width="6" height="11" rx="1.5"/><path d="M6.5 12H2.5M4.6 9.6L2.2 12l2.4 2.4M17.5 12h4M19.4 9.6l2.4 2.4-2.4 2.4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', ext: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  dice: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.2" fill="currentColor"/><circle cx="15" cy="15" r="1.2" fill="currentColor"/><circle cx="15" cy="9" r="1.2" fill="currentColor"/><circle cx="9" cy="15" r="1.2" fill="currentColor"/>'
};
const ico = (n, cls) => `<svg class="ico${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;
function paintIcons(root) { $$('svg[data-i]', root).forEach(s => { s.innerHTML = ICONS[s.getAttribute('data-i')] || ''; s.setAttribute('aria-hidden', 'true'); }); }

/* ---------- storage ---------- */
const mem = {};
const store = {
  get(k) { try { const v = localStorage.getItem(k); return v == null ? (k in mem ? mem[k] : null) : v; } catch (e) { return k in mem ? mem[k] : null; } },
  set(k, v) { mem[k] = v; try { localStorage.setItem(k, v); } catch (e) {} }
};
const MOD_IDS = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c12', 'c7', 'c8', 'c9', 'c10', 'c11', 'c13'];
function loadMC() { let o = null; try { o = JSON.parse(store.get('jet-mod-c') || 'null'); } catch (e) {} if (!o || typeof o !== 'object') o = {}; o.v = 1; o.quiz = o.quiz || {}; o.tries = o.tries || {}; o.detective = o.detective || { solved: [], streak: 0 }; return o; }
const MC = loadMC();
const saveMC = () => store.set('jet-mod-c', JSON.stringify(MC));
function readLearnedAll() { try { const a = JSON.parse(store.get('jet-tree-learned') || '[]'); return Array.isArray(a) ? a.filter(x => typeof x === 'string') : []; } catch (e) { return []; } }
const learned = new Set(readLearnedAll());
function setLearned(id, on) {
  const all = readLearnedAll(); const s = new Set(all);   /* always read fresh, touch only our id, keep the rest */
  if (on) s.add(id); else s.delete(id);
  store.set('jet-tree-learned', JSON.stringify([...s]));
  learned.clear(); s.forEach(x => learned.add(x));
  bus.emit('learned');
}
const LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Graduate', 'PhD / research'];
const LVLOPT = { ess: ['Essentials', 2, 'Levels 1 to 2'], stu: ['Student', 3, 'Levels 1 to 3'], grad: ['Graduate', 4, 'Levels 1 to 4'], all: ['Everything', 5, 'All levels open'] };
function defaultLevel() { const p = store.get('jet-tree-prof'); return p === 'student' ? 'stu' : p === 'research' ? 'all' : 'ess'; }
let LEVEL = LVLOPT[MC.level] ? MC.level : defaultLevel();
const maxLvl = () => LVLOPT[LEVEL][1];

/* ---------- bus ---------- */
const bus = { h: {}, on(e, f) { (this.h[e] = this.h[e] || []).push(f); }, emit(e, d) { (this.h[e] || []).forEach(f => safe('bus ' + e, () => f(d))); } };

/* ---------- motion ---------- */
let RM = SW.rm; try { RM = RM || matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
let motionOverride = false;
const moving = () => !RM || motionOverride;

/* ---------- theme ---------- */
function applyTheme() {
  const t = SW.theme || MC.theme || null, h = D_.documentElement;
  h.classList.toggle('theme-light', t === 'light'); h.classList.toggle('theme-dark', t === 'dark');
  const b = $('#themeBtn'); if (b) { const nm = t === 'light' ? 'sun' : t === 'dark' ? 'moon' : 'auto'; b.innerHTML = ico(nm); b.setAttribute('aria-label', 'Theme: ' + (t || 'system') + '. Change'); b.setAttribute('data-tip', 'Theme: ' + (t || 'system')); }
}
function cycleTheme() { const t = MC.theme || null; MC.theme = t == null ? 'light' : t === 'light' ? 'dark' : null; SW.theme = null; saveMC(); applyTheme(); bus.emit('theme'); }
const isDarkSheet = () => { const t = SW.theme || MC.theme; if (t) return t === 'dark'; try { return matchMedia('(prefers-color-scheme: dark)').matches; } catch (e) { return false; } };

/* ---------- layout ---------- */
/* cls: phone (stacked band + sheet), pane (stacked, tablet), wide (stage left, sheet right).
   short: a landscape view under 500 px tall (phone on its side, a squat window). The stage and the
   lesson sit side by side at full height, because a stacked band would leave the engine a 70 px
   sliver (critique 2, P0-3). It is cls 'wide' plus the 'short' class: compact chrome, three readouts,
   one slider with a chooser (stage.js reads LAY.short). bandMin: phone reading mode, the band shrinks while the
   learner scrolls the lesson (P1-6). */
const LAY = { W: 0, H: 0, cls: 'wide', short: false, sheetW: 600, bandH: 400 };
function computeLayout() {
  const W = W_.innerWidth || D_.documentElement.clientWidth || 1280, H = W_.innerHeight || D_.documentElement.clientHeight || 800;
  LAY.W = W; LAY.H = H;
  LAY.short = H < 500 && W >= 560 && W > H * 1.3;
  const a = $('#app');
  LAY.cls = LAY.short ? 'wide' : W < 600 ? 'phone' : W < 1100 ? 'pane' : 'wide';
  ['phone', 'pane', 'wide', 'short'].forEach(c => a.classList.toggle(c, c === 'short' ? LAY.short : LAY.cls === c));
  LAY.sheetW = LAY.short ? Math.round(clamp(W * 0.46, 300, 680)) : LAY.cls !== 'wide' ? 0 : Math.round(clamp(W * 0.46, 520, 680));
  const full = LAY.short ? H : LAY.cls === 'pane' ? Math.round(Math.min(H * 0.47, 440)) : LAY.cls === 'phone' ? Math.round(clamp(H * 0.54, 300, 480)) : H;
  LAY.bandH = full;
  if (LAY.cls !== 'phone') UI.bandMin = false;
  if (LAY.cls === 'phone' && UI.bandMin) LAY.bandH = bandMinH();
  else if (LAY.cls === 'phone' && UI.bandX) LAY.bandH = Math.round(Math.min(H * 0.66, full + UI.bandX));
  a.classList.toggle('bandmin', LAY.cls === 'phone' && !!UI.bandMin);
  a.style.setProperty('--sheetW', LAY.sheetW + 'px'); a.style.setProperty('--bandH', LAY.bandH + 'px'); a.style.setProperty('--sheetTop', (LAY.bandH - 20) + 'px');
  a.classList.toggle('narrowsheet', (LAY.cls === 'wide' || LAY.short) && LAY.sheetW < 600);
  return LAY;
}
const bandMinH = () => Math.round(clamp(LAY.H * 0.36, 230, 320));
const UI = { view: null, bandX: 0, bandMin: false, navT: [] };
/* stage rectangle in px (the visible night area) */
function stageRect() {
  const a = $('#app'), full = a.classList.contains('hero') || a.classList.contains('lab');
  if (full) return { w: LAY.W, h: LAY.H };
  if (LAY.cls === 'wide' || LAY.short) return { w: LAY.W - LAY.sheetW, h: LAY.H };
  return { w: LAY.W, h: LAY.bandH };   /* full band height; the 20 px grab inset lives in SAFE (stage.js) */
}

/* ---------- scrolling: only ever the intended scroller ----------
   Element.scrollIntoView scrolls every ancestor, including overflow:hidden ones such as #app, which
   pushed the whole page off-screen (critique 2, P0-1). Everything scrolls through scrollIn instead. */
const SCROLLERS = '#shb,#lbody,#slinks,#ltabs';
function scrollIn(el, o) {
  if (!el || !el.parentElement) return; o = o || {};
  const sc = o.sc || el.parentElement.closest(SCROLLERS); if (!sc) return;
  const r = el.getBoundingClientRect(), s = sc.getBoundingClientRect(), behavior = o.smooth && !RM ? 'smooth' : 'instant';
  if (o.x) {
    let d = 0; if (r.left < s.left + 16) d = r.left - s.left - 16; else if (r.right > s.right - 32) d = r.right - s.right + 32;
    if (d) sc.scrollTo({ left: sc.scrollLeft + d, behavior });
    return;
  }
  const m = o.margin == null ? 8 : o.margin; let d;
  if (o.block === 'nearest') { d = r.top < s.top + m ? r.top - s.top - m : r.bottom > s.bottom - m ? Math.min(r.bottom - s.bottom + m, r.top - s.top - m) : 0; }
  else d = r.top - s.top - m;
  if (d) sc.scrollTo({ top: sc.scrollTop + d, behavior });
}
/* timers that belong to the current route; route() cancels them, so a late scroll never lands on the next view */
function navLater(f, ms) { const id = setTimeout(() => { UI.navT = UI.navT.filter(x => x !== id); f(); }, ms); UI.navT.push(id); return id; }
function cancelNav() { UI.navT.forEach(clearTimeout); UI.navT = []; }
/* the page itself never scrolls: #app, #stage and the window are pinned at 0 */
function pinPage() {
  const fix = () => { const a = $('#app'), s = $('#stage');
    if (W_.scrollX || W_.scrollY) W_.scrollTo(0, 0);
    [a, s, D_.documentElement, D_.body].forEach(e => { if (e && (e.scrollTop || e.scrollLeft)) { e.scrollTop = 0; e.scrollLeft = 0; } }); };
  W_.addEventListener('scroll', fix, { passive: true });
  ['#app', '#stage'].forEach(s => $(s).addEventListener('scroll', fix, { passive: true }));
  return fix;
}

/* ---------- live region and tooltips ---------- */
let liveT = 0;
function announce(s, now) { clearTimeout(liveT); const f = () => { const l = $('#live'); l.textContent = ''; setTimeout(() => l.textContent = s, 30); }; if (now) f(); else liveT = setTimeout(f, 600); }
function showTip(el, html) { const t = $('#gtip'); if (!el) { t.classList.remove('on'); return; } t.innerHTML = html; const r = el.getBoundingClientRect(); t.classList.add('on'); const tw = t.offsetWidth, th = t.offsetHeight; let x = r.left + r.width / 2 - tw / 2, y = r.top - th - 8; if (y < 8) y = r.bottom + 8; t.style.left = clamp(x, 8, LAY.W - tw - 8) + 'px'; t.style.top = y + 'px'; }
