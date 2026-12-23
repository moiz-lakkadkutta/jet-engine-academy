/* core.js: TF namespace, registry, store, router, levels, sheet rendering, quiz engine, search, boot.
   Owner: Builder A. Loaded first (wrapped without try, so a failure here leaves the static fallback). */
'use strict';
const W = window, D = document;

/* ------------------------------------------------------------------ helpers (5.5) */
TF.html = String.raw;
TF.clamp = (x, a, b) => x < a ? a : x > b ? b : x;
TF.lerp = (a, b, t) => a + (b - a) * t;
TF.fmt = function (x, sig) {
  if (sig === undefined) sig = 3;
  if (x === null || x === undefined || Number.isNaN(x)) return '–';
  if (!isFinite(x)) return x > 0 ? '∞' : '-∞';
  if (x === 0) return '0';
  const ax = Math.abs(x);
  if (ax < 1e-3 || ax >= 1e6) { const s = x.toExponential(sig - 1).split('e'); return s[0] + ' × 10' + sup(+s[1]); }
  const dec = Math.max(0, sig - 1 - Math.floor(Math.log10(ax)));
  let s = (Math.round(x * Math.pow(10, dec)) / Math.pow(10, dec)).toFixed(dec);
  const parts = s.split('.'); parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return parts.join('.').replace(/^-/, '−');
};
/* readouts: numbers to three significant figures ("197.89" -> "198", "0.2412" -> "0.241"); words and short numbers pass through */
TF.sig3 = function (v) {
  if (typeof v === 'number') return TF.fmt(v, 3);
  const str = v === null || v === undefined ? '–' : String(v), m = /^([−-]?)([\d,]+)\.(\d+)$/.exec(str.trim());
  if (!m) return str;
  const x = parseFloat((m[1] ? '-' : '') + m[2].replace(/,/g, '') + '.' + m[3]), ints = m[2].replace(/,/g, '').replace(/^0+/, '').length;
  if (!isFinite(x)) return str;
  if (ints >= 3) return TF.fmt(x, ints);
  const want = ints ? 3 - ints : 3 - 1 - Math.floor(Math.log10(Math.abs(x) || 1));
  return m[3].length <= want ? str : TF.fmt(x, 3);
};
function sup(n) { const m = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' }; return String(n).split('').map(c => m[c]).join(''); }

// temperature ramp (3): t = (T - 288.15) / 1585
const RAMP = [[-0.10, [0x24, 0x56, 0xc8]], [0, [0x3f, 0x9c, 0xff]], [0.15, [0x8f, 0xd0, 0xff]], [0.37, [0xff, 0xd9, 0xa0]], [0.60, [0xff, 0x9a, 0x3c]], [0.82, [0xff, 0x4f, 0x00]], [1.00, [0xff, 0xf1, 0xd6]]];
TF.RAMP = RAMP;
TF.rampRGB = function (TK, out) {
  const t = (TK - 288.15) / 1585; out = out || [0, 0, 0];
  if (!(t > RAMP[0][0])) { const c = RAMP[0][1]; out[0] = c[0]; out[1] = c[1]; out[2] = c[2]; return out; }
  for (let i = 1; i < RAMP.length; i++) {
    if (t <= RAMP[i][0]) { const a = RAMP[i - 1], b = RAMP[i], f = (t - a[0]) / (b[0] - a[0]); for (let k = 0; k < 3; k++) out[k] = Math.round(a[1][k] + (b[1][k] - a[1][k]) * f); return out; }
  }
  const c = RAMP[RAMP.length - 1][1]; out[0] = c[0]; out[1] = c[1]; out[2] = c[2]; return out;
};
TF.ramp = TK => { const c = TF.rampRGB(TK); return 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')'; };

TF.el = function (tag, attrs) {
  const e = D.createElement(tag);
  if (attrs) for (const k in attrs) {
    const v = attrs[k];
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v);
    else if (k === 'html') e.innerHTML = v;
    else if (k === 'text') e.textContent = v;
    else if (k.slice(0, 2) === 'on' && typeof v === 'function') e.addEventListener(k.slice(2).toLowerCase(), v);
    else if (v === true) e.setAttribute(k, '');
    else e.setAttribute(k, v);
  }
  for (let i = 2; i < arguments.length; i++) append(e, arguments[i]);
  return e;
};
function append(e, c) {
  if (c === null || c === undefined || c === false) return;
  if (Array.isArray(c)) c.forEach(x => append(e, x));
  else if (c instanceof Node) e.appendChild(c);
  else e.appendChild(D.createTextNode(String(c)));
}
const el = TF.el;

/* icons: 24 px grid, 1.75 stroke, currentColor (3) */
const ICONS = {
  back: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>', down: '<path d="M6 9l6 6 6-6"/>', up: '<path d="M6 15l6-6 6 6"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  auto: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  expand: '<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>', collapse: '<path d="M4 14h6v6M20 10h-6V4M10 14l-7 7M14 10l7-7"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff: '<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3 3.8M6.2 6.2A17 17 0 0 0 2 12s3.6 7 10 7a9.6 9.6 0 0 0 4.6-1.2M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  play: '<path d="M7 5l12 7-12 7z"/>', pause: '<path d="M8 5v14M16 5v14"/>',
  reset: '<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/>',
  cube: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
  flat: '<rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="M3.5 12h17"/>',
  dots: '<circle cx="5" cy="12" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="19" cy="12" r="1.2" fill="currentColor"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1" fill="currentColor"/><circle cx="4.5" cy="12" r="1" fill="currentColor"/><circle cx="4.5" cy="18" r="1" fill="currentColor"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6"/><circle cx="12" cy="17" r=".6" fill="currentColor"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>',
  code: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/>', download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  replay: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/><path d="M10 9l5 3-5 3z"/>',
  lesson: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M9 9h6M9 13h6"/>',
  tree: '<circle cx="12" cy="5" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/><path d="M12 7v4M12 11l-6 5M12 11l6 5"/>',
  warn: '<path d="M12 4l9 16H3z"/><path d="M12 10v4.5M12 17.2v.1"/>',
  hand: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11m0-1V4.5a1.5 1.5 0 0 1 3 0V11m0-.5V6a1.5 1.5 0 0 1 3 0v8a7 7 0 0 1-7 7h-.5A6.5 6.5 0 0 1 4 15.5V12a1.5 1.5 0 0 1 3 0v2"/>'
};
TF.icon = (name, cls) => '<svg class="ico' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
TF.icons = ICONS;

/* ------------------------------------------------------------------ store (2.11) */
const mem = {};
TF.store = {
  get(k) { try { const v = W.localStorage.getItem(k); return v === null ? (k in mem ? mem[k] : null) : v; } catch (e) { return k in mem ? mem[k] : null; } },
  set(k, v) { mem[k] = v === null ? undefined : String(v); try { if (v === null || v === undefined) W.localStorage.removeItem(k); else W.localStorage.setItem(k, String(v)); } catch (e) { /* memory only */ } },
  json(k, dflt) { try { const v = TF.store.get(k); return v ? JSON.parse(v) : dflt; } catch (e) { return dflt; } },
  setJSON(k, v) { TF.store.set(k, JSON.stringify(v)); }
};
const store = TF.store;

/* ------------------------------------------------------------------ errors */
TF.errors = [];
TF.fail = function (path, e) {
  TF.errors.push({ path, e });
  console.error('[TF] ' + path + ' failed to load:', e);
  if (path.indexOf('concepts/') === 0) {
    const m = /concepts\/(t\d+)\.js/.exec(path);
    if (m && !TF.byId[m[1]]) TF.registerConcept({ id: m[1], broken: true, sections: {}, stage: null });
  }
};

/* ------------------------------------------------------------------ registry (5.4) */
TF.ROUTE = ['t4', 't1', 't2', 't3', 't5', 't11', 't6', 't8', 't9', 't10', 't13', 't12', 't7', 't14'];
TF.LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Graduate', 'PhD / research'];
TF.LEVEL_ROUGHLY = ['School maths and curiosity', 'Core undergraduate', 'Final year and MSc', 'MSc and early PhD', 'Open questions and frontier methods'];
TF.CHAPTERS = [
  { n: 1, title: 'The rules of the game', promise: 'Pressure, energy and the one-way street called entropy.' },
  { n: 2, title: 'Air meets metal', promise: 'What happens where air touches a wall, a wing or a blade.' },
  { n: 3, title: 'Faster than sound', promise: 'The rules flip at the speed of sound. Nozzles, shocks, and why you cannot just burn faster.' },
  { n: 4, title: 'Keeping score', promise: 'Add up where the fuel\'s work actually goes.' },
  { n: 5, title: 'The duct in the computer', promise: 'Chop the duct into boxes and let a computer breathe for you.' }
];
TF.SECTIONS = [['hook', 'Hook'], ['intuition', 'Intuition'], ['engine', 'In the engine'], ['maths', 'The maths'], ['tryit', 'Try it'], ['deeper', 'Go deeper'], ['quiz', 'Check yourself']];
TF.concepts = [];
TF.byId = {};
TF.registerConcept = function (def) {
  if (!def || !def.id) { console.error('[TF] registerConcept needs an id'); return; }
  if (TF.byId[def.id] && !TF.byId[def.id].broken) console.warn('[TF] concept registered twice: ' + def.id);
  TF.byId[def.id] = def;
  TF.concepts = TF.ROUTE.map(id => TF.byId[id]).filter(Boolean);
  if (TF._booted && state.view === def.id) render();
};

/* ------------------------------------------------------------------ state */
const state = {
  view: 'home', section: null, beatN: 0, flags: {}, layout: 'wide', level: 2, theme: 'auto',
  sheetHidden: false, snap: 'read', phoneSnap: 'learn', rm: false, introStep: 0
};
TF.state = state;
const onThemeFns = new Set(), onResizeFns = new Set();
TF.onTheme = fn => { onThemeFns.add(fn); return () => onThemeFns.delete(fn); };
TF.onResize = fn => { onResizeFns.add(fn); return () => onResizeFns.delete(fn); };

TF.reducedMotion = () => state.rm;
TF.layout = () => state.layout;
TF.level = () => state.level;

/* theme colours for canvas drawing (5.3) */
let themeCache = null;
TF.theme = function () {
  if (themeCache) return themeCache;
  const cs = getComputedStyle(D.getElementById('sheet') || D.documentElement), g = n => cs.getPropertyValue(n).trim();
  themeCache = {
    dark: isDark(), ink: g('--s-ink'), ink2: g('--s-ink-2'), ink3: g('--s-ink-3'), line: g('--s-line'), surface: g('--surface'), tile: g('--tile'), sheet: g('--sheet'),
    accent: g('--accent'), accentText: g('--s-accent-text'), cold: g('--cold'), hot: g('--hot'), metal: g('--metal'), good: g('--good'), warn: g('--warn'), grid: g('--plot-grid'),
    fontUI: g('--f-ui'), fontMono: g('--f-mono'), fontSerif: g('--f-serif')
  };
  return themeCache;
};
function isDark() {
  if (state.theme === 'dark') return true;
  if (state.theme === 'light') return false;
  return !!(W.matchMedia && W.matchMedia('(prefers-color-scheme: dark)').matches);
}

/* ------------------------------------------------------------------ the one animation loop
   The stage and every widget animation run from a single requestAnimationFrame. */
const loopFns = new Set();
let rafId = 0, lastT = 0;
TF.loop = {
  add(fn) { loopFns.add(fn); kick(); return () => loopFns.delete(fn); },
  kick
};
let inFrame = false, kicked = false;
function kick() {
  if (inFrame) { kicked = true; return; }   // a wake during a frame just asks for the next one (never a second chain)
  if (!rafId && loopFns.size && !D.hidden) { lastT = 0; rafId = requestAnimationFrame(frame); }
}
function frame(t) {
  rafId = 0;
  // cap near 60 fps: high-refresh screens and headless browsers would otherwise run the stage two or three times as often
  if (lastT && t - lastT < 13) { rafId = requestAnimationFrame(frame); return; }
  const dt = lastT ? Math.min(0.1, (t - lastT) / 1000) : 1 / 60; lastT = t;
  let again = false;
  inFrame = true; kicked = false;
  loopFns.forEach(fn => { try { if (fn(dt, t / 1000) !== false) again = true; } catch (e) { console.error(e); loopFns.delete(fn); } });
  inFrame = false;
  if ((again || kicked) && !D.hidden) rafId = requestAnimationFrame(frame); else lastT = 0;
}
D.addEventListener('visibilitychange', () => { if (!D.hidden) kick(); });

/* ------------------------------------------------------------------ routing (2.12) */
function parseHash() {
  const h = decodeURIComponent((location.hash || '').replace(/^#/, ''));
  const parts = h.split('&'), first = parts.shift() || '';
  const flags = {};
  parts.forEach(p => { if (!p) return; const i = p.indexOf('='); if (i < 0) flags[p] = true; else flags[p.slice(0, i)] = p.slice(i + 1); });
  let view = 'home', section = null, beat = 0;
  if (first) {
    const vs = first.split('/');
    if (/^t\d+$/.test(vs[0]) && TF.ROUTE.indexOf(vs[0]) >= 0) { view = vs[0]; section = vs[1] || null; beat = Math.max(0, (parseInt(vs[2], 10) || 1) - 1); }
    else if (/^c=t\d+$/.test(vs[0]) && TF.ROUTE.indexOf(vs[0].slice(2)) >= 0) view = vs[0].slice(2);   // #c=<concept>: the course's concept link (a unit's Back, DESIGN.md §13)
    else if (vs[0] === 'home' || vs[0] === 'intro') view = vs[0];
    else if (/^(theme|level|nogl|rm|nointro|tier|focus|hide|debug)/.test(vs[0])) { const i = vs[0].indexOf('='); if (i < 0) flags[vs[0]] = true; else flags[vs[0].slice(0, i)] = vs[0].slice(i + 1); }
  }
  return { view, section, beat, flags, empty: !first };
}
function flagStr() {
  const keep = ['theme', 'level', 'nogl', 'rm', 'tier', 'hide', 'debug'];
  return keep.filter(k => state.flags[k] !== undefined && state.flags[k] !== false).map(k => state.flags[k] === true ? k : k + '=' + state.flags[k]).join('&');
}
function hashFor(view, section) {
  const f = flagStr();
  return '#' + view + (section ? '/' + section : '') + (f ? '&' + f : '');
}
TF.go = function (target, opts) {
  opts = opts || {};
  const [view, section] = String(target).split('/');
  const push = view !== state.view;
  const h = hashFor(view, section || null);
  if (push) history.pushState(null, '', h); else history.replaceState(null, '', h);
  route({ fromGo: true, section: section || null, scroll: opts.scroll !== false });
};
W.addEventListener('popstate', () => route({}));
W.addEventListener('hashchange', () => { const p = parseHash(); if (p.view !== state.view || (p.section && (p.section !== state.section || p.beat !== state.beatN))) route({}); });

function route(opts) {
  const p = parseHash();
  Object.keys(p.flags).forEach(k => { state.flags[k] = p.flags[k]; });
  if (p.flags.theme) setTheme(p.flags.theme, true);
  if (p.flags.level) setLevel(+p.flags.level, true);
  const prevView = state.view;
  state.view = p.view === 'intro' ? 'home' : p.view;
  if (state.view !== prevView) { state.section = p.section; state.beatN = p.beat || 0; }
  if (p.view === 'intro') { startIntro(); return; }
  if (state.view !== prevView || !TF._rendered) render();
  else if (state.view !== 'home' && p.section) goSection(p.section, p.beat || 0);
  if (state.view !== 'home') store.set('jet-tf-pos', state.view);
}

/* ------------------------------------------------------------------ progress (2.11) */
function learnedAll() { const a = store.json('jet-tree-learned', []); return Array.isArray(a) ? a : []; }
TF.isLearned = id => learnedAll().indexOf(id) >= 0;
TF.setLearned = function (id, on) {
  const a = learnedAll().filter(x => x !== id);
  if (on) a.push(id);
  store.setJSON('jet-tree-learned', a);
  renderProgress();
  if (on) { const nx = nextUp(); toast('Marked as learned.' + (nx ? ' Next: ' + nx.title + '.' : ' That is the whole module. Brilliant.'), nx ? { label: 'Go', go: nx.id } : null); }
};
function learnedCount() { const a = learnedAll(); return TF.ROUTE.filter(id => a.indexOf(id) >= 0).length; }
function nextUp() {
  const a = learnedAll();
  for (const id of TF.ROUTE) {
    if (a.indexOf(id) >= 0) continue;
    const c = TF.byId[id]; if (!c) continue;
    const pre = (c.prereqs || []).filter(x => TF.ROUTE.indexOf(x) >= 0);
    if (pre.every(x => a.indexOf(x) >= 0)) return c;
  }
  for (const id of TF.ROUTE) if (a.indexOf(id) < 0 && TF.byId[id]) return TF.byId[id];
  return null;
}
TF.nextUp = nextUp;

/* ------------------------------------------------------------------ theme and level */
function setTheme(t, fromFlag) {
  state.theme = t === 'light' || t === 'dark' ? t : 'auto';
  const h = D.documentElement;
  h.classList.toggle('theme-light', state.theme === 'light');
  h.classList.toggle('theme-dark', state.theme === 'dark');
  // the stand follows the paper: a daylight test cell whenever the page is light (light, or auto on a light device)
  h.classList.toggle('stage-day', !isDark());
  const meta = D.querySelector('meta[name="theme-color"]'); if (meta) meta.setAttribute('content', isDark() ? '#0c0f14' : '#e4e7ea');
  if (!fromFlag) store.set('jet-tf-theme', state.theme);
  themeCache = null;
  const b = D.getElementById('themeBtn'), nm = { auto: 'match my device', light: 'daylight', dark: 'night' }[state.theme];
  if (b) { b.innerHTML = TF.icon(state.theme === 'light' ? 'sun' : state.theme === 'dark' ? 'moon' : 'auto'); b.setAttribute('aria-label', 'Theme: ' + nm + '. Change it'); b.title = 'Theme: ' + nm; }
  onThemeFns.forEach(fn => { try { fn(TF.theme()); } catch (e) { console.error(e); } });
}
if (W.matchMedia) W.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (state.theme === 'auto') setTheme('auto', true); });
function setLevel(lv, fromFlag) {
  lv = TF.clamp(Math.round(lv) || 2, 1, 5);
  const changed = lv !== state.level;
  state.level = lv;
  if (!fromFlag) store.set('jet-tf-level', lv);
  const b = D.getElementById('lvBtn');
  if (b) { b.querySelector('.lv-name').textContent = state.layout === 'phone' ? String(lv) : TF.LEVELS[lv - 1]; b.setAttribute('aria-label', 'Level: ' + TF.LEVELS[lv - 1] + '. Change level'); }
  if (changed && TF._rendered) { const sc = sheetScroll(); const top = sc ? sc.scrollTop : 0; render(); if (sc && sheetScroll() && state.view === 'home') sheetScroll().scrollTop = top; }
}
TF.setLevel = setLevel;

/* ------------------------------------------------------------------ layout (2.1) */
function computeLayout() {
  const w = W.innerWidth, h = W.innerHeight;
  const lay = w < 600 ? 'phone' : (w >= 1100 && h >= 420) ? 'wide' : 'pane';
  const app = D.getElementById('app');
  if (lay !== state.layout || !app.classList.contains(lay)) {
    app.classList.remove('phone', 'pane', 'wide'); app.classList.add(lay); state.layout = lay;
    if (TF._rendered) { renderTop(); renderRail(); renderPhoneBar(); renderDock(); if (state.view !== 'home' && !app.classList.contains('intro')) render(); }
  }
  app.classList.toggle('short', h < 700);
  applySheetWidth();
  return lay;
}
let resizeT = 0, repagT = 0, lastWH = '';
W.addEventListener('resize', () => {
  computeLayout(); themeCache = null;
  cancelAnimationFrame(resizeT);
  resizeT = requestAnimationFrame(() => { onResizeFns.forEach(fn => { try { fn(); } catch (e) { console.error(e); } }); updateSafe(); });
  clearTimeout(repagT);
  repagT = setTimeout(() => { const wh = Math.round(W.innerWidth / 40) + 'x' + Math.round(W.innerHeight / 60); if (wh !== lastWH && state.view !== 'home' && deck.beats.length) { lastWH = wh; paginate(null); showBeat(deck.i, { first: true }); } }, 260);
});

/* Stage safe rectangle (2.3): the free area the camera frames into. */
TF.safeRect = function () {
  const w = W.innerWidth, h = W.innerHeight, app = D.getElementById('app');
  const intro = app.classList.contains('intro');
  if (intro) {
    if (state.layout === 'phone') return { x: 8, y: 56, w: w - 16, h: Math.max(220, h * 0.5 - 60) };
    return { x: 32, y: 80, w: w - 64, h: Math.max(240, h * 0.56) };
  }
  const dock = D.getElementById('dock'), sheet = D.getElementById('sheet'), ro = D.getElementById('dkRo');
  const roH = ro && ro.children.length ? ro.offsetHeight : 0;   // live readouts float over the stage: keep the rig clear of them
  if (state.layout === 'wide') {
    const cap = D.getElementById('miniCap');
    const left = state.sheetHidden ? (cap ? cap.getBoundingClientRect().left - 8 : w - 72) : sheet.getBoundingClientRect().left;
    const dockTop = dock && dock.offsetHeight ? dock.getBoundingClientRect().top : h - 200;
    return { x: 24, y: 72, w: Math.max(200, left - 48), h: Math.max(160, dockTop - 16 - 72 - (roH ? roH + 8 : 0)) };
  }
  if (state.layout === 'pane') {
    const top = state.sheetHidden ? h - 56 : sheet.getBoundingClientRect().top;
    const cap = state.sheetHidden && D.getElementById('miniCap');
    const dh = dock && dock.offsetHeight ? dock.offsetHeight + 12 : 0, y0 = 64 + (roH ? roH + 8 : 0);
    const bottom = cap ? cap.getBoundingClientRect().top - 8 : top - dh - 12;
    return { x: 24, y: y0, w: w - 48, h: Math.max(120, bottom - y0) };
  }
  const band = D.getElementById('app').style.getPropertyValue('--bandH');
  const bh = parseFloat(band) || Math.max(236, h * 0.34);
  return { x: 8, y: 52 + 8, w: w - 16, h: Math.max(60, bh - 8 - (roH ? roH + 14 : 22)) };
};
function updateSafe() { if (TF.stage && TF.stage.view && TF.stage.view.layout) TF.stage.view.layout(); }
TF.updateSafe = updateSafe;
/* Layout is queued for the next frame at most once: render, readouts and the dock can all ask in the same frame,
   and two copies of one callback in one frame is what the QA loop probe flags (tools/qa/lib/probe.cjs). */
function queueSafe() { if (!queueSafe.id) queueSafe.id = requestAnimationFrame(safeFrame); }
function safeFrame() { queueSafe.id = 0; updateSafe(); }

/* ------------------------------------------------------------------ top bar (2.6) */
function renderTop() {
  const top = D.getElementById('top'); top.innerHTML = '';
  const phone = state.layout === 'phone';
  const back = el('a', { class: 'tb-back', href: '../../knowledge-tree/index.html#module-t', 'aria-label': 'Back to the knowledge tree', html: TF.icon('back') + (phone ? '' : '<span>Knowledge tree</span>') });
  const name = el('button', { class: 'tb-name', onclick: () => TF.go('home') }, el('span', { class: 'tb-mod' }, 'Thermofluids'), state.layout === 'wide' ? el('span', { class: 'tb-tag' }, 'How air and heat behave') : null);
  const left = el('div', { class: 'tb-l' }, back, el('span', { class: 'tb-sep', 'aria-hidden': 'true' }), name);
  const lvBtn = el('button', { class: 'pill lv-pill', id: 'lvBtn', 'aria-haspopup': 'menu', 'aria-expanded': 'false', onclick: e => levelMenu(e.currentTarget) },
    el('span', { class: 'lv-k' }, phone ? 'Level' : 'Level:'), el('span', { class: 'lv-name' }, phone ? String(state.level) : TF.LEVELS[state.level - 1]), el('span', { html: TF.icon('down', 'sm') }));
  lvBtn.setAttribute('aria-label', 'Level: ' + TF.LEVELS[state.level - 1] + '. Change level');
  const right = el('div', { class: 'tb-r' }, lvBtn,
    phone ? null : el('button', { class: 'ib', id: 'searchBtn', 'aria-label': 'Search this module (/)', html: TF.icon('search'), onclick: () => openSearch() }),
    el('button', { class: 'ib', id: 'themeBtn', 'aria-label': 'Theme', 'aria-haspopup': 'menu', 'aria-expanded': 'false', onclick: e => themeMenu(e.currentTarget) }),
    el('button', { class: 'pill prog', id: 'progBtn', 'aria-label': 'Progress. Open the module home', onclick: () => TF.go('home') }, ringSvg(), el('span', { class: 'cnt', id: 'progCnt' }, '0/14')));
  top.append(left, right);
  setTheme(state.theme, true); renderProgress();
}
function ringSvg() {
  return el('span', { class: 'ringw', html: '<svg class="ring" viewBox="0 0 24 24" aria-hidden="true"><circle class="tr" cx="12" cy="12" r="9.5"/><circle class="vl" id="progRing" cx="12" cy="12" r="9.5" stroke-dasharray="59.69" stroke-dashoffset="59.69"/></svg>' });
}
function renderProgress() {
  const n = learnedCount(), r = D.getElementById('progRing'), c = D.getElementById('progCnt'), b = D.getElementById('progBtn');
  if (r) r.setAttribute('stroke-dashoffset', String(59.69 * (1 - n / 14)));
  if (c) c.textContent = n + '/14';
  if (b) b.setAttribute('aria-label', n + ' of 14 concepts learned. Open the module home');
  D.querySelectorAll('[data-learned-of]').forEach(e => { const id = e.getAttribute('data-learned-of'); e.classList.toggle('done', TF.isLearned(id)); });
  if (TF._rendered) renderRail();
}

/* menus and popovers */
let openMenu = null;
function closeMenu() { if (openMenu) { openMenu.close(); openMenu = null; } }
function popMenu(anchor, build, cls) {
  closeMenu();
  const pop = D.getElementById('pop'); pop.innerHTML = ''; pop.className = 'pop ' + (cls || ''); pop.hidden = false;
  build(pop);
  const r = anchor.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight;
  let x = Math.min(W.innerWidth - pw - 8, Math.max(8, r.right - pw)), y = r.bottom + 8;
  if (y + ph > W.innerHeight - 8) y = Math.max(8, r.top - ph - 8);
  pop.style.left = x + 'px'; pop.style.top = y + 'px';
  anchor.setAttribute('aria-expanded', 'true');
  const onDoc = e => { if (!pop.contains(e.target) && e.target !== anchor && !anchor.contains(e.target)) closeMenu(); };
  setTimeout(() => D.addEventListener('pointerdown', onDoc), 0);
  openMenu = { close() { pop.hidden = true; pop.innerHTML = ''; anchor.setAttribute('aria-expanded', 'false'); D.removeEventListener('pointerdown', onDoc); } };
  const f = pop.querySelector('button,[tabindex],a,input'); if (f) f.focus();
}
function levelMenu(anchor) {
  popMenu(anchor, pop => {
    pop.setAttribute('role', 'menu');
    pop.append(el('p', { class: 'pop-h' }, 'Show me everything up to'));
    TF.LEVELS.forEach((n, i) => {
      const b = el('button', { class: 'lv-row' + (state.level === i + 1 ? ' on' : ''), role: 'menuitemradio', 'aria-checked': String(state.level === i + 1), onclick: () => { closeMenu(); setLevel(i + 1); anchor.focus(); } },
        el('span', { class: 'lv-dot l' + (i + 1) }), el('span', { class: 'lv-txt' }, el('b', null, n), el('span', null, TF.LEVEL_ROUGHLY[i])), state.level === i + 1 ? el('span', { html: TF.icon('check') }) : null);
      pop.append(b);
    });
    pop.append(el('p', { class: 'pop-foot' }, 'Nothing is hidden for good. Parts above your level fold away behind a "Show" row.'));
    pop.addEventListener('keydown', e => menuKeys(e, pop));
  }, 'lv-menu');
}
/* the theme switch lights the whole page: lesson paper and test cell together (daylight or night) */
function themeMenu(anchor) {
  popMenu(anchor, pop => {
    pop.setAttribute('role', 'menu');
    pop.append(el('p', { class: 'pop-h' }, 'Theme'));
    [['auto', 'auto', 'Match my device'], ['light', 'sun', 'Daylight'], ['dark', 'moon', 'Night']].forEach(([v, ic, n]) => {
      pop.append(el('button', { class: 'lv-row' + (state.theme === v ? ' on' : ''), role: 'menuitemradio', 'aria-checked': String(state.theme === v), onclick: () => { closeMenu(); setTheme(v); anchor.focus(); } },
        el('span', { class: 'th-ic', html: TF.icon(ic) }), el('span', { class: 'lv-txt' }, el('b', null, n)), state.theme === v ? el('span', { html: TF.icon('check') }) : null));
    });
    pop.append(el('p', { class: 'pop-foot' }, 'Daylight lights the test cell and the lesson paper; night dims both so the glowing air stands out. The colours mean the same in both: blue is cold air, orange-red is hot gas.'));
    pop.addEventListener('keydown', e => menuKeys(e, pop));
  }, 'lv-menu th-menu');
}
function menuKeys(e, pop) {
  const items = Array.from(pop.querySelectorAll('button')), i = items.indexOf(D.activeElement);
  if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
  if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
}

/* toasts */
let toastT = 0;
function toast(text, action) {
  const t = D.getElementById('toast'); t.innerHTML = '';
  t.append(el('span', { html: TF.icon('check') }), el('span', { class: 'toast-t' }, text));
  if (action) t.append(el('button', { class: 'lnk toast-a', onclick: () => { t.classList.remove('on'); TF.go(action.go); } }, action.label, el('span', { html: TF.icon('arrow') })));
  t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 5200);
}
TF.toast = toast;

/* ------------------------------------------------------------------ rail (2.3) and phone bar (2.5) */
function renderRail() {
  const rail = D.getElementById('rail'); if (!rail) return; rail.innerHTML = '';
  if (state.layout !== 'wide') return;
  const learned = learnedAll();
  const curC = TF.byId[state.view], curCh = curC ? (curC.chapter || chapterOf(curC.id)) : 0;
  const row = el('div', { class: 'rail-row' });
  rail.append(row);
  const now = el('p', { class: 'rail-now' });
  if (curC) now.append(el('b', null, curC.title), el('span', null, ' · Chapter ' + curCh + ', ' + TF.CHAPTERS[curCh - 1].title.replace(/^The /, 'the ') + ' · ' + (TF.ROUTE.indexOf(curC.id) + 1) + ' of 14'));
  else now.append(el('b', null, learnedCount() + ' of 14 learned'), el('span', null, ' · hover a dot for its name'));
  rail.append(now);
  TF.CHAPTERS.forEach(ch => {
    const ids = TF.ROUTE.filter(id => (TF.byId[id] || {}).chapter === ch.n || (!TF.byId[id] && chapterOf(id) === ch.n));
    const g = el('div', { class: 'rail-ch' + (ch.n === curCh ? ' cur' : ''), title: 'Chapter ' + ch.n + ': ' + ch.title }, el('span', { class: 'rail-cht' }, String(ch.n)));
    const line = el('div', { class: 'rail-st' });
    ids.forEach(id => {
      const c = TF.byId[id] || { id, title: id, short: id, level: 2 };
      const cls = ['st'];
      if (id === state.view) cls.push('cur');
      if (learned.indexOf(id) >= 0) cls.push('done');
      if ((c.level || 1) > state.level) cls.push('later');
      const b = el('button', { class: cls.join(' '), 'aria-label': c.title + (learned.indexOf(id) >= 0 ? ', learned' : '') + ((c.level || 1) > state.level ? ', later' : ''), 'aria-current': id === state.view ? 'page' : null, onclick: () => TF.go(id) },
        el('span', { class: 'st-dot', html: learned.indexOf(id) >= 0 ? TF.icon('check') : '' }),
        el('span', { class: 'st-tip', role: 'tooltip' }, el('b', null, c.title), c.everyday ? el('i', null, c.everyday.felt) : null, el('span', { class: 'st-lv' }, TF.LEVELS[(c.level || 1) - 1] + ((c.level || 1) > state.level ? ' · later' : ''))));
      line.append(b);
    });
    g.append(line); row.append(g);
  });
}
function chapterOf(id) { const m = { t4: 1, t1: 1, t2: 1, t3: 1, t5: 2, t11: 2, t6: 2, t8: 3, t9: 3, t10: 3, t13: 4, t12: 5, t7: 5, t14: 5 }; return m[id]; }

function renderPhoneBar() {
  const bar = D.getElementById('phbar'); bar.innerHTML = '';
  if (state.layout !== 'phone') return;
  const i = TF.ROUTE.indexOf(state.view);
  const b = state.view !== 'home' && deck.beats[deck.i];
  if (b) {
    const nb = deck.beats[deck.i + 1], pb = deck.beats[deck.i - 1], nextC = i < 13 ? TF.byId[TF.ROUTE[i + 1]] : null, prevC = i > 0 ? TF.byId[TF.ROUTE[i - 1]] : null;
    const where = b.k === 'end' ? 'What next' : (SEC_SHORT[b.k] + (b.of > 1 ? ' ' + (b.n + 1) + '/' + b.of : ''));
    bar.append(
      el('button', { class: 'ib', 'aria-label': pb ? 'Back' : prevC ? 'Previous concept: ' + prevC.title : 'Module home', html: TF.icon('back'), onclick: () => stepBeat(-1) }),
      el('button', { class: 'ph-route', onclick: openRouteSheet, 'aria-haspopup': 'dialog', 'aria-label': where + '. ' + (i + 1) + ' of 14. Open the route' }, el('span', { class: 'ph-w' }, where), el('span', { class: 'ph-n' }, (i + 1) + '/14'), el('span', { html: TF.icon('list') })),
      el('button', { class: 'ib ib-acc ph-next' + (nb ? '' : ' wide'), 'aria-label': nb ? (nb.k !== b.k ? 'Next: ' + secName(nb.k) : 'Next part') : nextC ? 'Next concept: ' + nextC.title : 'Module home', onclick: () => stepBeat(1), html: nb ? TF.icon('next') : '<span>' + esc(nextC ? (nextC.short || nextC.title) : 'Home') + '</span>' + TF.icon('next') }));
    return;
  }
  const prev = i > 0 ? TF.ROUTE[i - 1] : null, next = i >= 0 && i < 13 ? TF.ROUTE[i + 1] : (i < 0 ? (nextUp() || {}).id : null);
  bar.append(
    el('button', { class: 'ib', 'aria-label': prev ? 'Previous: ' + (TF.byId[prev] || {}).title : 'Previous (none)', disabled: !prev, html: TF.icon('back'), onclick: () => prev && TF.go(prev) }),
    el('button', { class: 'ph-route', onclick: openRouteSheet, 'aria-haspopup': 'dialog' }, el('span', { html: TF.icon('list') }), el('span', null, i >= 0 ? (i + 1) + ' of 14 · Route' : 'Route · ' + learnedCount() + '/14')),
    el('button', { class: 'ib ib-acc', 'aria-label': next ? 'Next: ' + (TF.byId[next] || {}).title : 'Next (none)', disabled: !next, html: TF.icon('next'), onclick: () => next && TF.go(next) }));
}
function openRouteSheet() {
  const f = D.getElementById('focus'); f.innerHTML = ''; f.hidden = false; f.className = 'route-sheet';
  D.getElementById('app').classList.add('focus-open');
  const close = () => closeFocus();
  const hd = el('div', { class: 'rs-hd' }, el('h2', null, 'The route'), el('button', { class: 'ib', 'aria-label': 'Close the route', html: TF.icon('x'), onclick: close }));
  const search = el('button', { class: 'rs-search', onclick: () => { close(); openSearch(); } }, el('span', { html: TF.icon('search') }), 'Search this module');
  const body = el('div', { class: 'rs-bd' }, search, routeList(true));
  f.append(hd, body);
  focusState.close = close; focusState.restore = D.activeElement;
  hd.querySelector('button').focus();
}
function routeList(compact) {
  const learned = learnedAll(), wrap = el('div', { class: 'route' });
  TF.CHAPTERS.forEach(ch => {
    const ids = TF.ROUTE.filter(id => chapterOf(id) === ch.n);
    const card = el('section', { class: 'ch-card' }, el('p', { class: 'eyebrow' }, 'Chapter ' + ch.n), el('h3', null, ch.title), compact ? null : el('p', { class: 'ch-promise' }, ch.promise));
    const list = el('ol', { class: 'ch-list' });
    const above = [];
    ids.forEach(id => {
      const c = TF.byId[id] || { id, title: id, level: 2, minutes: 40 };
      const row = el('li', null, el('a', { class: 'c-row' + (id === state.view ? ' cur' : ''), href: '#' + id, onclick: e => { e.preventDefault(); closeFocus(); TF.go(id); } },
        el('span', { class: 'c-tick' + (learned.indexOf(id) >= 0 ? ' done' : ''), 'data-learned-of': id, html: TF.icon('check') }),
        el('span', { class: 'c-main' }, el('span', { class: 'c-t' }, c.title), c.everyday ? el('span', { class: 'c-hook' }, c.everyday.felt) : null),
        el('span', { class: 'c-meta' }, el('span', { class: 'lv-tag l' + c.level }, TF.LEVELS[c.level - 1]), c.minutes ? el('span', { class: 'c-min' }, c.minutes + ' min') : null)));
      if (!compact && c.level > state.level && c.level >= 4) above.push(row); else list.append(row);
    });
    if (above.length) {
      const more = el('ol', { class: 'ch-list', hidden: true }); above.forEach(r => more.append(r));
      const btn = el('button', { class: 'fold-btn', 'aria-expanded': 'false', onclick: () => { more.hidden = !more.hidden; btn.setAttribute('aria-expanded', String(!more.hidden)); btn.firstChild.textContent = more.hidden ? 'Show ' + above.length + ' more (Graduate and above)' : 'Show fewer'; } }, el('span', null, 'Show ' + above.length + ' more (Graduate and above)'), el('span', { html: TF.icon('down') }));
      card.append(list, btn, more);
    } else card.append(list);
    wrap.append(card);
  });
  return wrap;
}

/* ------------------------------------------------------------------ the sheet */
function sheetScroll() { return D.getElementById('sheetScroll'); }
let mounted = [];           // live widget handles for the current concept
let io = null, spy = null;
let currentBeatSec = null;

function render() {
  TF._rendered = true;
  closeMenu();
  unmountAll();
  const sheet = D.getElementById('sheet'); sheet.innerHTML = '';
  const app = D.getElementById('app');
  app.classList.toggle('v-home', state.view === 'home');
  deck.beats = []; deck.groups = []; deck.c = null; deck.i = 0;
  app.classList.remove('theatre');
  if (state.view === 'home') { renderHome(sheet); applySheetWidth(); if (state.layout === 'pane') setSnap(state.snap); if (state.layout === 'phone') setPhoneSnap('learn'); }
  else renderConcept(sheet, TF.byId[state.view]);
  renderRail(); renderPhoneBar(); renderProgress();
  if (state.sheetHidden) setTimeout(renderMiniCap, 0);
  queueSafe();
}
TF.render = render;

function sheetFrame(sheet) {
  const grip = el('div', { class: 'sheet-grip', 'aria-hidden': 'true' }, el('span'));
  const sc = el('div', { class: 'sheet-scroll', id: 'sheetScroll', tabindex: '-1' });
  sheet.append(grip, sc);
  attachSheetDrag(grip);
  return sc;
}

/* ---------- home (2.7) */
function renderHome(sheet) {
  const sc = sheetFrame(sheet);
  const nx = nextUp(), returning = learnedCount() > 0 || !!store.get('jet-tf-pos');
  const pos = store.get('jet-tf-pos'), cont = (pos && TF.byId[pos] && !TF.isLearned(pos)) ? TF.byId[pos] : nx;
  const hd = el('header', { class: 'home-hd' },
    el('p', { class: 'eyebrow' }, 'MODULE 02 · WAVE 2: CORE SCIENCE'),
    el('h1', { class: 'h1' }, 'Thermofluids'),
    el('p', { class: 'hookline' }, 'Why a bicycle pump gets hot and a spray can gets cold.'),
    el('p', { class: 'home-body' }, 'This is the physics that every other part of the course is written in. You get one glass duct and three things to do to it: squeeze it, push it, heat it. Fourteen ideas later you will read a nozzle, a blade row and a CFD result the way a musician reads a score.'),
    el('div', { class: 'home-cta' },
      returning && cont ? el('button', { class: 'btn-p', onclick: () => TF.go(cont.id) }, 'Continue: ' + cont.title, el('span', { html: TF.icon('arrow') }))
        : el('button', { class: 'btn-p', onclick: () => TF.go('t4') }, 'Start here: why fast air has low pressure', el('span', { html: TF.icon('arrow') }))),
    el('p', { class: 'small' }, 'About 8 to 12 hours in total. Your progress is saved in this browser and shows up in the knowledge tree.'));
  const legend = el('section', { class: 'home-sec' }, el('h2', null, 'How to read the air'),
    el('p', { class: 'small' }, 'Everything on the stage means something. Nothing is decoration.'),
    el('ul', { class: 'legend' },
      el('li', null, el('span', { class: 'lg-ramp', 'aria-hidden': 'true' }), el('span', null, el('b', null, 'Colour'), ' is temperature: blue is cold, orange is hot, white is white-hot.')),
      el('li', null, el('span', { class: 'lg-crowd', 'aria-hidden': 'true', html: '<i></i><i></i><i></i><i></i><i></i><i></i>' }), el('span', null, el('b', null, 'Crowding'), ' is density. Packed streaks mean squashed air.')),
      el('li', null, el('span', { class: 'lg-len', 'aria-hidden': 'true', html: '<i></i><i></i>' }), el('span', null, el('b', null, 'Streak length'), ' is speed. Long streaks are fast air.')),
      el('li', null, el('span', { class: 'lg-shock', 'aria-hidden': 'true' }), el('span', null, el('b', null, 'A thin white-hot sheet'), ' is a shock wave.')),
      el('li', null, el('span', { class: 'lg-grip', 'aria-hidden': 'true' }), el('span', null, el('b', null, 'Orange'), ' is something you can grab, or the thing we are talking about.'))));
  const route = el('section', { class: 'home-sec' }, el('h2', null, 'The route'), el('p', { class: 'small' }, 'Five chapters. Each one re-stages the same duct.'), routeList(false));
  const table = el('table', { class: 'know' }, el('thead', null, el('tr', null, el('th', null, 'You have felt'), el('th', null, 'So you already half-know'))));
  const tb = el('tbody');
  TF.ROUTE.forEach(id => { const c = TF.byId[id]; if (c && c.everyday) tb.append(el('tr', null, el('td', null, el('a', { href: '#' + id, 'data-go': id }, c.everyday.felt)), el('td', null, c.everyday.know))); });
  table.append(tb);
  const know = el('section', { class: 'home-sec' }, el('h2', null, 'You already know this'), el('p', { class: 'small' }, 'Every idea here starts from something you have already felt.'), el('div', { class: 'tscroll' }, table));
  const foot = el('footer', { class: 'home-foot' },
    el('a', { class: 'lnk', href: 'exercises/README.md', html: TF.icon('code') + '<span>Exercises and notebooks</span>' }),
    el('button', { class: 'lnk', onclick: () => startIntro(true), html: TF.icon('replay') + '<span>Replay the opening</span>' }),
    el('a', { class: 'lnk', href: '../../knowledge-tree/index.html#module-t', html: TF.icon('tree') + '<span>Back to the knowledge tree</span>' }));
  sc.append(el('div', { class: 'sheet-in home' }, hd, legend, route, know, foot));
  wireLinks(sc);
  if (TF.stage && TF.stage.apply) TF.stage.apply({ scene: 'duct', pose: state.layout === 'phone' ? 'side' : 'threeQuarter', params: { shape: 'venturi', mode: 'compressible', throat: 0.62, Min: 0.35, T0: 600, overlay: 'none', pb: null }, controls: [{ key: 'throat', label: 'Squeeze', min: 0.35, max: 1, step: 0.01, fmt: v => Math.round((1 - v) * 100) + '%' }], labels: [], probeAt: 0, speed: 1, aria: 'A glass venturi duct on a night test stand. Air streams through it and speeds up in the narrow waist.' });
}

/* ---------- concept view (2.8), read as a deck of full-height beats (polish pass)
   Each section's blocks are packed into beats that fit one screen: one idea per screen, advanced with
   Next, the arrow keys or a swipe. Widgets, predictions, worked examples and the quiz get a beat each.
   Beats with a widget or maths open in theatre mode (a wider lesson column on desktop, the full sheet in
   the pane layout). On a phone the stage folds to a strip unless the beat needs it. */
const openFolds = new Set();
function lvOf(c, sec) {
  const L = c.level || 2;
  return { hook: 1, intuition: 1, engine: 2, maths: Math.max(2, L), tryit: 2, deeper: TF.clamp(L + 1, 4, 5), quiz: 1 }[sec] || 1;
}
const SEC_SHORT = { hook: 'Hook', intuition: 'Intuition', engine: 'Engine', maths: 'Maths', tryit: 'Try it', deeper: 'Deeper', quiz: 'Quiz', end: 'Next' };
const deck = { c: null, groups: [], beats: [], i: 0, user: false };
TF.deck = {
  get index() { return deck.i; }, get count() { return deck.beats.length; },
  beat() { const b = deck.beats[deck.i]; return b ? { sec: b.k, n: b.n, of: b.of, theatre: b.theatre, stage: b.stage } : null; },
  next() { stepBeat(1); }, prev() { stepBeat(-1); }, go(i) { showBeat(i); }, last() { showBeat(deck.beats.length - 1); },
  section(k, n) { goSection(k, n); }, list() { return deck.beats.map(b => b.k + ':' + b.n); }
};
function renderConcept(sheet, c) {
  if (!c) { TF.go('home'); return; }
  const sc = sheetFrame(sheet);
  sc.classList.add('deck');
  const chN = c.chapter || chapterOf(c.id);
  const learned = TF.isLearned(c.id);
  const tick = el('button', { class: 'tick-btn' + (learned ? ' on' : ''), 'aria-pressed': String(learned), 'aria-label': 'Mark as learned', title: 'Mark as learned', html: TF.icon('check'), onclick: e => { const on = !TF.isLearned(c.id); TF.setLearned(c.id, on); e.currentTarget.classList.toggle('on', on); e.currentTarget.setAttribute('aria-pressed', String(on)); } });
  tick.setAttribute('data-learned-of', c.id);
  const prog = el('nav', { class: 'bt-prog', id: 'btProg', 'aria-label': 'Sections of this concept' });
  const hd = el('header', { class: 'sheet-hd' },
    el('div', { class: 'hd-row' }, el('div', { class: 'hd-tt' },
      el('p', { class: 'eyebrow' }, 'Chapter ' + chN + ' · ' + TF.LEVELS[(c.level || 2) - 1] + ' · ' + c.id),
      el('h1', { class: 'h1' }, c.title || c.id)), tick),
    prog);
  sheet.insertBefore(hd, sc);
  const intro = el('div', { class: 'c-intro' },
    c.oneLine ? el('p', { class: 'summary' }, c.oneLine) : null,
    c.analogy ? el('div', { class: 'like' }, el('span', { class: 'like-l' }, 'Think of it like'), el('p', null, c.analogy)) : null);
  const body = el('div', { class: 'sheet-bd' });
  if (c.broken) body.append(el('div', { class: 'stub-note' }, 'This concept failed to load. The rest of the module still works. Please report it.'));
  TF.SECTIONS.forEach(([k, n]) => {
    if (k === 'quiz') return;
    const html = (c.sections || {})[k];
    const lv = lvOf(c, k);
    const s = el('section', { class: 'sec', 'data-sec': k },
      el('h2', { class: 'sec-hd', id: 'h-' + k }, el('span', { class: 'sec-n' }, SEC_SHORT[k] === n ? n : n), ' ', el('span', { class: 'lv-tag l' + lv }, TF.LEVELS[lv - 1])));
    const content = el('div', { class: 'sec-bd' });
    content.innerHTML = html || '<p class="stub-note">Coming soon.</p>';
    if (lv > state.level) { content.setAttribute('data-lv', String(lv)); content.setAttribute('data-fold-label', n); }
    s.append(content);
    if (k === 'tryit' && c.exercise) s.append(exerciseCard(c));
    if (k === 'deeper') { const uc = W.JetUnitCard.card(c.id, 'T'); if (uc) s.append(uc); }   // the concept's unit, under the step text: kit/course/unit-card.js
    body.append(s);
  });
  const quiz = el('section', { class: 'sec', 'data-sec': 'quiz' },
    el('h2', { class: 'sec-hd', id: 'h-quiz' }, 'Check yourself ', el('span', { class: 'lv-tag l1' }, (c.quiz && c.quiz.length ? c.quiz.length + ' questions' : 'Quiz'))));
  quiz.append(el('div', { class: 'quiz', id: 'quiz' }));
  body.append(quiz);
  const inner = el('div', { class: 'sheet-in' }, intro, body);
  sc.append(inner);
  // footer: back, where you are, next
  const foot = el('footer', { class: 'sheet-ft', id: 'sheetFt' },
    el('button', { class: 'btn-o ft-prev', id: 'ftPrev', onclick: () => stepBeat(-1) }),
    el('div', { class: 'ft-mid', 'aria-hidden': 'true' }, el('span', { class: 'ft-where', id: 'ftWhere' }), el('span', { class: 'ft-keys' }, el('kbd', null, '←'), el('kbd', null, '→'))),
    el('button', { class: 'btn-p ft-next', id: 'ftNext', onclick: () => stepBeat(1) }));
  sheet.append(foot);
  // enhance content
  decorate(body, c);
  renderQuiz(D.getElementById('quiz'), c);
  wireLinks(body); wireLinks(intro);
  setupWidgets(body, c);
  // the deck
  deck.c = c; deck.user = false;
  deck.groups = buildGroups(c, intro, body);
  body.remove(); intro.remove();
  inner.classList.add('beats');
  const cue = el('div', { class: 'more-cue', 'aria-hidden': 'true' }, el('span', { html: TF.icon('down') + '<span>More below</span>' }));
  sc.append(cue);
  sc.addEventListener('scroll', moreCue, { passive: true });
  let k0 = state.section, n0 = state.beatN || 0;
  if (!k0) { const pos = store.json('jet-tf-beat', {})[c.id]; if (pos && pos.k) { k0 = pos.k; n0 = pos.n || 0; } }
  paginate(null);
  const start = beatIndexFor(k0 || 'hook', n0);
  attachSwipe(sc);
  showBeat(start, { first: true });
  D.title = (c.title || c.id) + ' · Thermofluids · Jet Engine Academy';
}
function esc(s) { return String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch])); }
TF.esc = esc;

function exerciseCard(c) {
  const box = el('div', { class: 'ex-card' }, el('p', { class: 'eyebrow' }, 'NOW BUILD IT'));
  (c.exercise || []).forEach(x => {
    const nb = /\.ipynb$/.test(x.file);
    box.append(el('div', { class: 'ex-row' }, el('div', { class: 'ex-t' }, el('b', null, x.title), el('span', { class: 'small' }, (x.minutes ? 'About ' + x.minutes + ' minutes · ' : '') + (nb ? 'Python notebook' : 'Guide'))),
      el('div', { class: 'ex-b' }, el('a', { class: 'btn-o sm', href: 'exercises/' + x.file, target: '_blank', rel: 'noopener', html: TF.icon(nb ? 'code' : 'book') + '<span>' + (nb ? 'Open the notebook' : 'Open') + '</span>' }),
        el('a', { class: 'ib sm', href: 'exercises/' + x.file, download: x.file.split('/').pop(), 'aria-label': 'Download ' + x.title, html: TF.icon('download') }))));
  });
  return box;
}

function nextCard(c) {
  const i = TF.ROUTE.indexOf(c.id), next = i < 13 ? TF.byId[TF.ROUTE[i + 1]] : null;
  const card = el('section', { class: 'next-card', id: 'nextCard' });
  card.append(el('p', { class: 'eyebrow' }, next ? 'NEXT' : 'END OF THE ROUTE'));
  if (next) {
    card.append(el('h3', null, next.title), next.everyday ? el('p', { class: 'hookline sm' }, next.everyday.felt) : null);
    const quizBest = (store.json('jet-tf-quiz', {})[c.id]) || null;
    const passed = quizBest && quizBest.best / quizBest.of >= 0.6;
    const learnAndGo = passed && !TF.isLearned(c.id);
    card.append(el('div', { class: 'nc-act' }, el('button', { class: 'btn-p', id: 'ncGo', onclick: () => { if (learnAndGo) TF.setLearned(c.id, true); TF.go(next.id); } }, learnAndGo ? 'Mark as learned and go on' : 'Next', el('span', { html: TF.icon('arrow') }))));
  } else {
    card.append(el('h3', null, 'You have walked the whole duct.'), el('p', null, 'Fourteen ideas, one glass pipe. Next, see them at work in the engine core modules.'),
      el('div', { class: 'nc-act' }, el('a', { class: 'btn-p', href: '../../knowledge-tree/index.html#module-c' }, 'Cycle & performance', el('span', { html: TF.icon('arrow') }))));
  }
  const uses = (c.uses || []).filter(u => !/^t\d+$/.test(u)).slice(0, 2);
  if (uses.length) {
    const u = el('div', { class: 'nc-uses' }, el('span', { class: 'small' }, 'Where this is used'));
    uses.forEach(id => u.append(el('a', { class: 'lnk', href: '../../knowledge-tree/index.html#concept-' + id }, treeName(id), el('span', { html: TF.icon('arrow') }))));
    card.append(u);
  }
  return card;
}
const TREE_NAMES = { c1: 'Thrust equation', c2: 'Brayton cycle', c5: 'Component losses', c6: 'Real-gas cycle effects', i1: 'Subsonic inlets', i2: 'Supersonic inlets', i4: 'Nozzles', i5: 'Afterburners', a7: 'Afterburning turbojets', m1: 'Velocity triangles', m3: 'Axial compressors', m7: 'Loss mechanisms', m10: 'Turbomachinery CFD', m13: 'Research frontier in turbomachinery', h2: 'Convective heat transfer' };
function treeName(id) { return TREE_NAMES[id] || id.toUpperCase(); }
TF.treeName = treeName;

/* decorate: lv tags, folds, dfn, tables, predicts */
function decorate(root, c) {
  // level tags on data-lv blocks
  root.querySelectorAll('[data-lv]').forEach(b => {
    if (b.classList.contains('sec-bd')) return;
    const lv = +b.getAttribute('data-lv'); if (!(lv >= 1 && lv <= 5)) return;
    const h = b.querySelector(':scope > h3, :scope > h4');
    const tag = el('span', { class: 'lv-tag l' + lv }, TF.LEVELS[lv - 1]);
    if (h) h.append(' ', tag); else b.insertBefore(el('div', { class: 'lv-line' }, tag), b.firstChild);
  });
  // folds: outermost data-lv above the filter
  let k = 0;
  root.querySelectorAll('[data-lv]').forEach(b => {
    const lv = +b.getAttribute('data-lv');
    k++;
    if (!(lv > state.level)) return;
    if (b.parentElement && b.parentElement.closest('[data-lv]') && +b.parentElement.closest('[data-lv]').getAttribute('data-lv') > state.level) return;
    const key = c.id + ':' + k;
    // gather consecutive siblings that also fold at the same level
    const group = [b];
    let n = b.nextElementSibling;
    while (n && n.hasAttribute('data-lv') && +n.getAttribute('data-lv') > state.level && !n.classList.contains('sec-bd')) { group.push(n); n = n.nextElementSibling; }
    if (b.__folded) return;
    group.forEach(g => { g.__folded = true; });
    const label = b.getAttribute('data-fold-label');
    const parts = b.classList.contains('sec-bd') ? b.querySelectorAll(':scope > *').length : group.length;
    const lvName = TF.LEVELS[lv - 1].replace(' / research', '');
    const fold = el('div', { class: 'fold' + (openFolds.has(key) ? ' open' : '') });
    const sum = label ? firstSentence(b) : '';
    const btn = el('button', { class: 'fold-btn', 'aria-expanded': String(openFolds.has(key)) },
      el('span', { class: 'fold-t' }, el('b', null, label ? 'Show ' + label.toLowerCase().replace(/^the /, 'the ') + ' (' + lvName + ')' : 'Show the ' + lvName + ' view'), el('span', { class: 'small' }, label ? (sum || (parts + ' parts')) : '(' + parts + (parts === 1 ? ' part' : ' parts') + ')')),
      el('span', { class: 'fold-i', html: TF.icon('down') }));
    const bd = el('div', { class: 'fold-bd' });
    b.parentNode.insertBefore(fold, b);
    group.forEach(g => bd.append(g));
    fold.append(btn, bd);
    bd.hidden = !openFolds.has(key);
    btn.addEventListener('click', () => {
      const open = bd.hidden;
      if (open && label && deck.c && bd.querySelector(':scope > .sec-bd')) { openFolds.add(key); bd.hidden = false; fold.classList.add('open'); if (unfoldSection(fold)) return; }
      bd.hidden = !open; fold.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open));
      if (open) { openFolds.add(key); observeWidgets(bd); } else openFolds.delete(key);
    });
  });
  // tables: a real table when there is room; stacked cards (label above value) in a narrow column
  root.querySelectorAll('table').forEach(t => {
    if (!t.parentElement.classList.contains('tscroll')) { const w = el('div', { class: 'tscroll' }); t.parentNode.insertBefore(w, t); w.append(t); }
    const heads = Array.from(t.querySelectorAll('thead th')).map(th => th.textContent.trim());
    if (heads.length) { t.classList.add('t-cards'); t.querySelectorAll('tbody tr').forEach(tr => Array.from(tr.children).forEach((td, j) => { if (heads[j] && !td.hasAttribute('data-label')) td.setAttribute('data-label', heads[j]); })); }
  });
  // fact lists: each label and value pair becomes one card
  root.querySelectorAll('dl.engine-facts').forEach(dl => {
    if (dl.__pairs) return; dl.__pairs = true;
    if (Array.from(dl.querySelectorAll('dd')).some(d => d.textContent.trim().length > 90)) dl.classList.add('long');
    Array.from(dl.children).forEach(dt => { if (dt.tagName !== 'DT') return; const row = el('div', { class: 'fact' }); dl.insertBefore(row, dt); row.append(dt); while (row.nextElementSibling && row.nextElementSibling.tagName === 'DD') row.append(row.nextElementSibling); });
  });
  // display equations scroll inside their own box
  root.querySelectorAll('.eqd').forEach(e => { if (!e.closest('.eq')) e.classList.add('eq-solo'); });
  // glossary
  root.querySelectorAll('dfn[title], dfn[data-term]').forEach(d => {
    d.setAttribute('tabindex', '0'); d.setAttribute('role', 'button');
    const show = () => dfnPop(d);
    d.addEventListener('click', show); d.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(); } });
  });
  // predictions
  root.querySelectorAll('[data-predict]').forEach(p => {
    const id = p.getAttribute('data-predict'), def = (c.predicts || {})[id];
    if (!def) { p.append(el('p', { class: 'stub-note' }, 'Prediction ' + id + ' is not defined yet.')); return; }
    let gated = null;
    if (def.gate) gated = root.querySelector('[data-widget="' + def.gate + '"]');
    if (gated) { gated.setAttribute('data-gated', '1'); gated.__gateFrom = p; }
    TF.ui.predict(p, {
      prompt: def.prompt, options: def.options, onReveal: (opt) => {
        if (def.reveal) { const r = el('div', { class: 'predict-reveal' }); r.innerHTML = def.reveal; p.append(r); wireLinks(r); }
        const g = def.gate && D.querySelector('.widget[data-wid="' + def.gate + '"]');
        if (g) { g.classList.remove('gated'); const cv = g.querySelector('.gate-cover'); if (cv) cv.remove(); }
        if (def.onReveal) try { def.onReveal(opt); } catch (e) { console.error(e); }
      }
    });
  });
}
function firstSentence(b) {
  const p = b.querySelector('p'); if (!p) return '';
  const t = p.textContent.trim(); const m = /^(.{20,140}?[.!?])\s/.exec(t + ' ');
  return m ? m[1] : t.slice(0, 120) + (t.length > 120 ? '…' : '');
}
function dfnPop(d) {
  const text = d.getAttribute('title') || d.getAttribute('data-def') || '';
  if (d.hasAttribute('title')) { d.setAttribute('data-def', text); d.removeAttribute('title'); }
  popMenu(d, pop => { pop.append(el('p', { class: 'dfn-t' }, el('b', null, d.textContent + ': '), text)); }, 'dfn-pop');
}

/* links to other concepts and the tree */
function wireLinks(root) {
  root.querySelectorAll('a[data-go]').forEach(a => {
    const g = a.getAttribute('data-go'); a.setAttribute('href', '#' + g);
    a.addEventListener('click', e => { e.preventDefault(); closeFocus(); TF.go(g); });
  });
  root.querySelectorAll('a[data-tree]').forEach(a => { a.setAttribute('href', '../../knowledge-tree/index.html#concept-' + a.getAttribute('data-tree')); });
}

/* ---------- beats: grouping, packing, showing (polish pass) */
function buildGroups(c, intro, body) {
  // number the maths steps once, by container, so numbering survives being split across beats
  body.querySelectorAll('.step').forEach(s => {
    const box = s.parentElement && s.parentElement.closest('.sec-bd, .fold-bd'); if (!box) return;
    const all = Array.from(box.querySelectorAll('.step')).filter(x => x.parentElement.closest('.sec-bd, .fold-bd') === box);
    s.setAttribute('data-step', String(all.indexOf(s) + 1));
  });
  const groups = [];
  body.querySelectorAll(':scope > .sec').forEach(s => {
    const k = s.getAttribute('data-sec'), hd = s.querySelector(':scope > .sec-hd');
    const items = [];
    Array.from(s.children).forEach(ch => {
      if (ch === hd) return;
      if (ch.classList.contains('sec-bd')) items.push(...Array.from(ch.children));
      else if (ch.classList.contains('fold') && ch.classList.contains('open') && ch.querySelector(':scope > .fold-bd > .sec-bd')) items.push(...Array.from(ch.querySelector(':scope > .fold-bd > .sec-bd').children));
      else items.push(ch);
    });
    if (k === 'hook' && intro.childElementCount) items.push(intro);   // the hook first, then the one-line summary and the analogy
    if (s.querySelector(':scope > .fold > .fold-bd > .sec-bd') || s.querySelector(':scope > .sec-bd[data-lv]')) hd.classList.add('above');
    groups.push({ k, hd, items, folded: !!s.querySelector(':scope > .fold:not(.open) > .fold-bd > .sec-bd') });
  });
  groups.push({ k: 'end', hd: null, items: [nextCard(c)] });
  return groups;
}
/* a section-level fold opened: its blocks join the deck as beats of their own */
function unfoldSection(fold) {
  const g = deck.groups.find(x => x.items.indexOf(fold) >= 0); if (!g) return false;
  const inner = fold.querySelector(':scope > .fold-bd > .sec-bd'); if (!inner) return false;
  const at = g.items.indexOf(fold), kids = Array.from(inner.children);
  g.items.splice(at, 1, ...kids); g.folded = false;
  fold.remove();
  const keep = kids[0];
  paginate(keep);
  observeWidgets(sheetScroll());
  return true;
}
function deckBudget() {
  const sc = sheetScroll(), H = W.innerHeight;
  const hd = D.querySelector('#sheet .sheet-hd'), ft = D.getElementById('sheetFt');
  const hdH = hd ? hd.offsetHeight : 90, ftH = ft && ft.offsetHeight ? ft.offsetHeight : 0;
  let h;
  if (state.layout === 'wide') h = sc.clientHeight;
  else if (state.layout === 'pane') h = H * (1 - 0.42) - 22 - hdH - ftH;
  else h = H - 52 - STRIP - 22 - hdH - 56;
  return Math.max(220, h - 44);
}
const STRIP = 124;
function sheetWidths() {
  const w = W.innerWidth;
  const normal = Math.round(TF.clamp(w * 0.48, 480, 740));
  const theatre = Math.round(TF.clamp(w * 0.66, normal, Math.min(1060, w - 360)));
  return { normal, theatre };
}
function applySheetWidth() {
  const app = D.getElementById('app'); if (state.layout !== 'wide') { app.style.removeProperty('--sheetW'); return; }
  const s = sheetWidths(), b = deck.beats[deck.i];
  const th = state.view !== 'home' && b && b.theatre && !state.sheetHidden;
  app.style.setProperty('--sheetW', (th ? s.theatre : s.normal) + 'px');
  app.style.setProperty('--sheetWn', s.normal + 'px');
}
function outerH(n) {
  const r = n.getBoundingClientRect().height, cs = getComputedStyle(n);
  return r + (parseFloat(cs.marginTop) || 0) + (parseFloat(cs.marginBottom) || 0);
}
const isSolo = n => n.matches('.widget, .quiz, .next-card, .worked, .stepper, [data-predict]');
const isHead = n => n.matches('h3, h4');
function paginate(keepNode) {
  const sc = sheetScroll(), inner = sc && sc.querySelector('.sheet-in.beats'); if (!inner) return;
  const c = deck.c;
  if (!keepNode && deck.beats[deck.i]) keepNode = deck.beats[deck.i].nodes[0];
  // measure everything in one visible column at the normal (not theatre) width
  const meas = el('section', { class: 'beat measure' }), mIn = el('div', { class: 'beat-in' }), mBd = el('div', { class: 'sec-bd' });
  meas.append(mIn); mIn.append(mBd);
  if (state.layout === 'wide') meas.style.width = sheetWidths().normal + 'px';
  inner.append(meas);
  const heights = new Map();
  deck.groups.forEach(g => { if (g.hd) { mIn.insertBefore(g.hd, mBd); heights.set(g.hd, outerH(g.hd)); } g.items.forEach(n => { mBd.append(n); }); g.items.forEach(n => heights.set(n, outerH(n))); });
  const budget0 = deckBudget(), budget = budget0;
  // old beats go; build new ones
  deck.beats.forEach(b => b.el.remove());
  const beats = [];
  const learnCut = state.layout === 'phone' ? Math.max(236, W.innerHeight * 0.34) + 70 - STRIP : 0;
  deck.groups.forEach(g => {
    const chunks = [], budget = g.k === 'hook' && learnCut ? Math.max(200, budget0 - learnCut) : budget0;
    let cur = [], h = g.hd ? heights.get(g.hd) : 0;
    const flush = () => { if (!cur.length) return; let carry = []; while (cur.length > 1 && isHead(cur[cur.length - 1])) carry.unshift(cur.pop()); chunks.push(cur); cur = carry; h = carry.reduce((a, n) => a + heights.get(n), 0); };
    // a short lead-in ("One law, four machines.") travels with the block it introduces
    const lead = n => n && n.matches('p') && !n.matches('.hookline') && heights.get(n) < budget * 0.16;
    g.items.forEach(n => {
      const nh = heights.get(n) || 0;
      const solo = isSolo(n);
      if (cur.length && !solo && h + nh > budget) {
        if (cur.length === 1 && lead(cur[0]) && !n.matches('[data-predict]')) { cur.push(n); h += nh; return; }
        if (cur.length > 1 && lead(cur[cur.length - 1])) { const l = cur.pop(); flush(); cur.push(l); h += heights.get(l); cur.push(n); h += nh; return; }
      }
      if (solo && cur.length && cur.length <= 2 && cur.every(x => lead(x) || isHead(x)) && n.matches('.widget, .stepper, [data-predict]')) { cur.push(n); h += nh; flush(); return; }   // "First a pulse, then the solver:" stays with its widget
      if (cur.length && (solo || h + nh > budget || (isHead(n) && h > budget * 0.45))) flush();
      cur.push(n); h += nh;
      if (solo) flush();
    });
    flush();
    // fold a small tail into the beat before it when both are plain text and fit together
    for (let j = chunks.length - 1; j > 0; j--) {
      const a = chunks[j - 1], b = chunks[j];
      if (a.some(isSolo) || b.some(isSolo)) continue;
      const ha = a.reduce((s, n) => s + heights.get(n), 0), hb = b.reduce((s, n) => s + heights.get(n), 0);
      if (hb < budget * 0.18 && ha + hb < budget * 1.08) { a.push(...b); chunks.splice(j, 1); }
    }
    chunks.forEach((nodes, j) => beats.push({ k: g.k, n: j, of: chunks.length, nodes, hd: j === 0 ? g.hd : null, folded: g.folded, h: nodes.reduce((a, n) => a + (heights.get(n) || 0), j === 0 && g.hd ? heights.get(g.hd) : 0) }));
  });
  meas.remove();
  // build beat elements
  const explicit = (c && c.beats) || {};
  beats.forEach((b, j) => {
    const bd = el('div', { class: 'sec-bd' }), bin = el('div', { class: 'beat-in' });
    if (b.hd) bin.append(b.hd);
    b.nodes.forEach(n => bd.append(n));
    bin.append(bd);
    b.el = el('section', { class: 'beat', 'data-sec': b.k, 'data-n': String(b.n), id: b.n === 0 ? 'sec-' + b.k : null, role: 'group', 'aria-roledescription': 'part', 'aria-label': secName(b.k) + ', part ' + (b.n + 1) + ' of ' + b.of, tabindex: '-1', hidden: true }, bin);
    const hasW = b.nodes.some(n => n.matches('.widget') || n.querySelector('.widget'));
    b.widget = hasW;
    b.theatre = hasW || (b.k === 'maths' && !b.nodes.some(n => n.matches('.fold:not(.open)') && n.querySelector('.fold-bd > .sec-bd')) && b.nodes.some(n => n.matches('.step, .worked, .eq') || n.querySelector('.eq, .eqd')));
    b.stage = !hasW && b.k !== 'end' && (j === 0 || (b.n === 0 && !!explicit[b.k] && b.k !== 'maths' && b.k !== 'deeper' && b.k !== 'quiz'));
    // on a phone the rig only springs back when the beat still fits under it
    if (state.layout === 'phone' && b.stage && j !== 0 && b.h > budget - (Math.max(236, W.innerHeight * 0.34) + 70 - STRIP)) b.stage = false;
    b.el.classList.toggle('is-theatre', b.theatre);
    inner.append(b.el);
  });
  deck.beats = beats;
  // keep the reader where they were
  let at = 0;
  if (keepNode) { const f = beats.findIndex(b => b.nodes.indexOf(keepNode) >= 0 || b.nodes.some(n => n.contains && n.contains(keepNode)) || b.hd === keepNode); if (f >= 0) at = f; }
  deck.i = at;
  beats.forEach((b, j) => { b.el.hidden = j !== at; });
  renderProg();
}
function secName(k) { const s = TF.SECTIONS.find(x => x[0] === k); return s ? s[1] : k === 'end' ? 'What next' : k; }
function beatIndexFor(k, n) {
  const first = deck.beats.findIndex(b => b.k === k);
  if (first < 0) return 0;
  const of = deck.beats[first].of;
  return first + TF.clamp(n | 0, 0, of - 1);
}
function goSection(k, n) { if (state.view === 'home' || !deck.beats.length) return; showBeat(beatIndexFor(k, n || 0), { dir: 0 }); }
function stepBeat(d) {
  const j = deck.i + d;
  if (j < 0) { const i = TF.ROUTE.indexOf(state.view); if (i > 0) TF.go(TF.ROUTE[i - 1]); else TF.go('home'); return; }
  if (j >= deck.beats.length) { const i = TF.ROUTE.indexOf(state.view); if (i >= 0 && i < 13) TF.go(TF.ROUTE[i + 1]); else TF.go('home'); return; }
  showBeat(j, { dir: d, fromNav: true });
}
function showBeat(j, o) {
  o = o || {};
  const b = deck.beats[j]; if (!b) return;
  const prev = deck.i, sc = sheetScroll(), app = D.getElementById('app');
  deck.i = j;
  deck.beats.forEach((x, q) => { x.el.hidden = q !== j; });
  if (!o.first && !state.rm) { b.el.classList.remove('in-l', 'in-r'); void b.el.offsetWidth; b.el.classList.add(j >= prev ? 'in-r' : 'in-l'); }
  if (sc) sc.scrollTop = 0;
  // layout per beat: theatre width, pane snap, phone stage strip
  app.classList.toggle('theatre', !!b.theatre);
  applySheetWidth();
  if (state.layout === 'pane') setSnap(b.theatre ? 'full' : state.snap);
  if (state.layout === 'phone') setPhoneSnap(b.stage ? 'learn' : 'strip', true);
  state.section = b.k === 'end' ? 'quiz' : b.k; state.beatN = b.n;
  const pos = store.json('jet-tf-beat', {}); pos[deck.c.id] = { k: b.k, n: b.n }; store.setJSON('jet-tf-beat', pos);
  if (!o.first || state.section !== 'hook') { const h = hashFor(state.view, b.k === 'end' ? 'quiz' : b.k) + ''; const hh = b.n ? h.replace(/^(#[^&]+)/, '$1/' + (b.n + 1)) : h; if (location.hash !== hh) history.replaceState(null, '', hh); }
  applyBeat(deck.c, b.k === 'end' ? 'quiz' : b.k, !!o.first);
  renderProg(); renderNav();
  requestAnimationFrame(() => { checkEqs(b.el); observeWidgets(b.el); moreCue(); });
  setTimeout(moreCue, 500);
  setTimeout(updateSafe, 30); setTimeout(updateSafe, 480);
  if (!o.first) {
    const lv = D.getElementById('live'); if (lv) lv.textContent = secName(b.k) + ', part ' + (b.n + 1) + ' of ' + b.of;
    if (!o.fromNav) b.el.focus({ preventScroll: true });
  }
}
function renderProg() {
  const prog = D.getElementById('btProg'); if (!prog || !deck.c) return;
  prog.innerHTML = '';
  const cur = deck.beats[deck.i];
  const ks = []; deck.beats.forEach(b => { if (b.k !== 'end' && ks.indexOf(b.k) < 0) ks.push(b.k); });
  ks.forEach(k => {
    const bs = deck.beats.filter(b => b.k === k), first = deck.beats.indexOf(bs[0]);
    const on = cur && cur.k === k, past = cur && deck.beats.indexOf(cur) > deck.beats.indexOf(bs[bs.length - 1]);
    const above = lvOf(deck.c, k) > state.level;
    const bar = el('span', { class: 'bt-bar' });
    bs.forEach(b => bar.append(el('i', { class: b === cur ? 'cur' : deck.beats.indexOf(b) < deck.i ? 'done' : '' })));
    prog.append(el('button', { class: 'bt-s' + (on ? ' on' : '') + (past ? ' past' : '') + (above ? ' above' : ''), 'data-tab': k, 'aria-current': on ? 'step' : null, 'aria-label': secName(k) + (bs.length > 1 ? ', ' + bs.length + ' parts' : '') + (above ? ', ' + TF.LEVELS[lvOf(deck.c, k) - 1] + ' level' : ''), onclick: () => showBeat(first, { fromNav: true }) },
      el('span', { class: 'bt-l' }, SEC_SHORT[k] || k), bar));
  });
}
function renderNav() {
  const b = deck.beats[deck.i]; if (!b) return;
  const i = TF.ROUTE.indexOf(state.view), prevC = i > 0 ? TF.byId[TF.ROUTE[i - 1]] : null, nextC = i >= 0 && i < 13 ? TF.byId[TF.ROUTE[i + 1]] : null;
  const nb = deck.beats[deck.i + 1], pb = deck.beats[deck.i - 1];
  let nextTxt, nextAria;
  if (!nb) { nextTxt = nextC ? (nextC.short || nextC.title) : 'Module home'; nextAria = nextC ? 'Next concept: ' + nextC.title : 'Back to the module home'; }
  else if (nb.k !== b.k) { nextTxt = nb.k === 'end' ? 'Finish' : SEC_SHORT[nb.k]; nextAria = 'Next: ' + secName(nb.k); }
  else { nextTxt = 'Next'; nextAria = 'Next part'; }
  let prevTxt, prevAria;
  if (!pb) { prevTxt = prevC ? (prevC.short || prevC.title) : 'Home'; prevAria = prevC ? 'Previous concept: ' + prevC.title : 'Module home'; }
  else { prevTxt = 'Back'; prevAria = 'Back to ' + secName(pb.k) + ', part ' + (pb.n + 1); }
  const where = b.k === 'end' ? 'Done · what next' : secName(b.k) + (b.of > 1 ? ' · ' + (b.n + 1) + ' of ' + b.of : '');
  const fn = D.getElementById('ftNext'), fp = D.getElementById('ftPrev'), fw = D.getElementById('ftWhere');
  if (fn) { fn.innerHTML = '<span>' + esc(nextTxt) + '</span>' + TF.icon('next'); fn.setAttribute('aria-label', nextAria); fn.classList.toggle('to-concept', !nb); }
  if (fp) { fp.innerHTML = TF.icon('back') + '<span>' + esc(prevTxt) + '</span>'; fp.setAttribute('aria-label', prevAria); }
  if (fw) fw.textContent = where;
  renderPhoneBar();
}
/* a beat taller than the screen says so at the bottom edge until it has been read to the end */
function moreCue() {
  const sc = sheetScroll(), cue = sc && sc.querySelector('.more-cue'); if (!cue) return;
  cue.classList.toggle('on', sc.scrollHeight - sc.clientHeight - sc.scrollTop > 24);
}
/* display equations: fade the cut edge and say they scroll, only when they still do not fit */
function checkEqs(root) {
  (root || D).querySelectorAll('.eq, .eq-solo').forEach(e => {
    if (!e.offsetWidth) return;
    const over = e.scrollWidth > e.clientWidth + 2;
    e.classList.toggle('eq-over', over);
    let hint = e.nextElementSibling && e.nextElementSibling.classList.contains('eq-hint') ? e.nextElementSibling : null;
    if (over && !hint) { hint = el('p', { class: 'eq-hint', 'aria-hidden': 'true', html: '<span>Scroll the equation sideways</span>' + TF.icon('arrow') }); e.after(hint); }
    if (!over && hint) hint.remove();
    if (over && !e.__eqs) { e.__eqs = true; e.tabIndex = 0; e.setAttribute('role', 'region'); e.setAttribute('aria-label', 'Equation, scrolls sideways'); e.addEventListener('scroll', () => e.classList.toggle('eq-end', e.scrollLeft + e.clientWidth >= e.scrollWidth - 4), { passive: true }); }
  });
}
/* phone: swipe the lesson sideways to move between beats (not on widgets, maths or controls) */
function attachSwipe(sc) {
  let x0 = 0, y0 = 0, t0 = 0, ok = false;
  sc.addEventListener('touchstart', e => {
    const t = e.target; ok = e.touches.length === 1 && !(t.closest && t.closest('.widget, input, textarea, .eq, .eqd, .tscroll, canvas, .grip, .plot, .q-opts, .q-num'));
    if (ok) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = performance.now(); }
  }, { passive: true });
  sc.addEventListener('touchend', e => {
    if (!ok) return; ok = false;
    const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0;
    if (Math.abs(dx) > 64 && Math.abs(dx) > 2 * Math.abs(dy) && performance.now() - t0 < 700) stepBeat(dx < 0 ? 1 : -1);
  }, { passive: true });
}
function setTab(k) { renderProg(); }
function scrollToSection(k, smooth) { goSection(k, 0); }
TF.scrollToSection = scrollToSection;

function beatFor(c, k) {
  const base = c.stage || null;
  if (!base) return null;
  const beats = c.beats || {};
  let b = beats[k];
  if (!b && (k === 'deeper' || k === 'quiz')) b = { pose: 'calm', speed: 0.5 };
  if (!b) return Object.assign({ _key: 'stage' }, base);
  if (b.scene && b.scene !== base.scene) return Object.assign({ _key: k }, b);
  const out = Object.assign({}, base, b, { _key: k });
  out.params = Object.assign({}, base.params || {}, b.params || {});
  if (!('controls' in b)) out.controls = base.controls;
  return out;
}
TF.beatFor = beatFor;
function applyBeat(c, k, force) {
  const b = beatFor(c, k);
  if (!b || !TF.stage || !TF.stage.apply) return;
  const key = c.id + ':' + b._key;
  if (key === currentBeatSec && !force) return;
  currentBeatSec = key;
  TF.stage.apply(b);
}

/* ---------- widgets (5.4) */
function setupWidgets(root, c) {
  root.querySelectorAll('[data-widget]').forEach(slot => {
    const id = slot.getAttribute('data-widget'), w = (c.widgets || {})[id];
    const frame = el('div', { class: 'widget' + (slot.getAttribute('data-gated') ? ' gated' : ''), 'data-wid': id, id: 'w-' + id });
    if (!w) { frame.append(el('p', { class: 'stub-note' }, 'Widget ' + id + ' is being built.')); slot.replaceWith(frame); return; }
    const lv = w.lv || 2;
    const hd = el('div', { class: 'widget-hd' }, el('h3', null, w.title || id), el('span', { class: 'lv-tag l' + lv }, TF.LEVELS[lv - 1]),
      el('button', { class: 'ib sm w-exp', 'aria-label': 'Expand ' + (w.title || id) + ' to full screen (F)', html: TF.icon('expand'), onclick: () => openFocus(c, id) }));
    const ph = state.layout === 'phone';
    const hgt = w.height ? (ph ? (w.height.phone || w.height.wide) : (w.height.wide || w.height.phone)) : 0;
    const bd = el('div', { class: 'widget-bd', style: hgt ? { minHeight: hgt + 'px' } : null });
    frame.append(hd, bd);
    if (w.notice && w.notice.length) {
      const ul = el('ul', { class: 'widget-notice' }); w.notice.forEach(n => { const li = el('li'); li.innerHTML = n; ul.append(li); });
      frame.append(el('div', { class: 'wn' }, el('p', { class: 'wn-h' }, 'What to notice'), ul));
    }
    if (w.caption) frame.append(el('p', { class: 'widget-cap', html: w.caption }));
    if (slot.getAttribute('data-gated')) {
      const from = slot.__gateFrom;
      frame.append(el('div', { class: 'gate-cover' }, el('span', { html: TF.icon('hand') }), el('p', null, 'Make your prediction first'),
        el('p', { class: 'small' }, 'It unlocks this. Guessing wrong is fine: it is how the idea sticks.'),
        from ? el('button', { class: 'btn-o sm', onclick: () => { const j = deck.beats.findIndex(b => b.nodes.some(n => n === from || n.contains(from))); if (j >= 0) showBeat(j); } }, el('span', { html: TF.icon('back') }), 'Go to the question') : null));
    }
    frame.__w = { c, id, def: w, bd };
    frame.addEventListener('keydown', e => { if ((e.key === 'f' || e.key === 'F') && e.target === frame) openFocus(c, id); });
    frame.tabIndex = -1;
    slot.replaceWith(frame);
  });
  if (io) io.disconnect();
  io = new IntersectionObserver(ents => ents.forEach(en => { if (en.isIntersecting) mountWidget(en.target); }), { root: sheetScroll(), rootMargin: '300px 0px 300px 0px' });
  observeWidgets(root);
}
function observeWidgets(root) { root.querySelectorAll('.widget').forEach(f => { if (f.__w && !f.__w.handle && io) io.observe(f); }); }
function makeCtx(frame, focus) {
  const info = frame.__w, unsubs = [];
  const visible = { on: true };
  const ctx = {
    stage: TF.stage, gas: TF.gas, ui: TF.ui, plot: TF.plot, theme: TF.theme, level: state.level, reducedMotion: state.rm, layout: state.layout, focus: !!focus,
    onTheme(fn) { unsubs.push(TF.onTheme(fn)); }, onResize(fn) { unsubs.push(TF.onResize(fn)); },
    anim(fn) {
      if (state.rm) { try { fn(0, 0); } catch (e) { console.error(e); } return () => { }; }
      let tt = 0, stopped = false;
      const off = TF.loop.add(dt => { if (stopped) return false; if (!visible.on || D.getElementById('app').classList.contains('focus-open') && !focus) return true; tt += dt; return fn(dt, tt) !== false ? true : (stopped = true, false); });
      const stop = () => { stopped = true; off(); };
      unsubs.push(stop); return stop;
    },
    store: { get: k => store.json('jet-tf-w-' + info.id + (k ? '-' + k : ''), null), set: (k, v) => { if (v === undefined) { v = k; k = ''; } store.setJSON('jet-tf-w-' + info.id + (k ? '-' + k : ''), v); } },
    flash: t => TF.stage && TF.stage.flash(t),
    _unsubs: unsubs, _visible: visible
  };
  return ctx;
}
function mountWidget(frame, focus) {
  const info = frame.__w; if (!info || info.handle) return;
  if (io) io.unobserve(frame);
  const ctx = makeCtx(frame, focus);
  try {
    const t0 = performance.now();
    const h = info.def.mount(info.bd, ctx) || {};
    info.handle = h; info.ctx = ctx;
    if (!focus) requestAnimationFrame(() => { if (info.bd.firstChild) info.bd.style.minHeight = ''; });
    if (state.flags.debug && performance.now() - t0 > 50) console.warn('[TF] widget ' + info.id + ' mount took ' + Math.round(performance.now() - t0) + ' ms');
    mounted.push(frame);
    if (h.resize) { const ro = new ResizeObserver(() => { try { h.resize(info.bd.clientWidth, info.bd.clientHeight); } catch (e) { console.error(e); } }); ro.observe(info.bd); ctx._unsubs.push(() => ro.disconnect()); }
    // pause anims when off screen
    const vo = new IntersectionObserver(es => es.forEach(e => { ctx._visible.on = e.isIntersecting; if (e.isIntersecting) TF.loop.kick(); }), { root: focus ? null : sheetScroll() });
    vo.observe(frame); ctx._unsubs.push(() => vo.disconnect());
  } catch (e) {
    console.error('[TF] widget ' + info.id + ' failed to mount', e);
    info.bd.innerHTML = ''; info.bd.append(el('p', { class: 'stub-note' }, 'This widget hit an error. The rest of the lesson still works.'));
    info.handle = { unmount() { } };
  }
}
function unmountWidget(frame) {
  const info = frame.__w; if (!info || !info.handle) return;
  try { info.handle.unmount && info.handle.unmount(); } catch (e) { console.error(e); }
  if (info.ctx) info.ctx._unsubs.forEach(f => { try { f(); } catch (e) { } });
  info.handle = null; info.ctx = null; info.bd.innerHTML = '';
}
function unmountAll() { mounted.forEach(unmountWidget); mounted = []; if (io) { io.disconnect(); io = null; } closeFocus(true); }
TF.onLevelChange = () => mounted.forEach(f => { const h = f.__w && f.__w.handle; if (h && h.onLevel) try { h.onLevel(state.level); } catch (e) { console.error(e); } });

/* ---------- focus layer */
const focusState = { frame: null, close: null, restore: null };
function openFocus(c, id) {
  const inline = D.querySelector('.widget[data-wid="' + id + '"]'); if (!inline || !inline.__w) return;
  if (inline.classList.contains('gated')) { TF.stage.flash('Make your prediction first.'); return; }
  closeFocus(true);
  unmountWidget(inline);
  const f = D.getElementById('focus'); f.innerHTML = ''; f.hidden = false; f.className = 'focus-w';
  D.getElementById('app').classList.add('focus-open');
  const w = inline.__w.def;
  const bd = el('div', { class: 'widget-bd' });
  const close = el('button', { class: 'focus-x btn-o sm', 'aria-label': 'Close full screen (Esc)', html: TF.icon('collapse') + '<span>Close</span>', onclick: () => closeFocus() });
  const frame = el('div', { class: 'widget in-focus', 'data-wid': id },
    el('div', { class: 'widget-hd focus-hd' }, el('h3', null, w.title || id), el('span', { class: 'lv-tag l' + (w.lv || 2) }, TF.LEVELS[(w.lv || 2) - 1]), close), bd);
  frame.__w = { c, id, def: w, bd };
  if (w.notice && w.notice.length) { const ul = el('ul', { class: 'widget-notice' }); w.notice.forEach(n => { const li = el('li'); li.innerHTML = n; ul.append(li); }); frame.append(el('div', { class: 'wn' }, el('p', { class: 'wn-h' }, 'What to notice'), ul)); }
  f.append(el('div', { class: 'focus-in' }, frame));
  focusState.frame = frame; focusState.inline = inline; focusState.restore = inline.querySelector('.w-exp');
  focusState.close = () => closeFocus();
  mountWidget(frame, true);
  close.focus();
  if (TF.stage && TF.stage.view && TF.stage.view.pause) TF.stage.view.pause(true);
}
function closeFocus(silent) {
  const f = D.getElementById('focus'); if (!f || f.hidden) return;
  if (focusState.frame) { unmountWidget(focusState.frame); mounted = mounted.filter(x => x !== focusState.frame); }
  f.hidden = true; f.innerHTML = ''; f.className = '';
  D.getElementById('app').classList.remove('focus-open');
  if (focusState.inline && !silent) { mountWidget(focusState.inline); }
  else if (focusState.inline && silent && D.body.contains(focusState.inline)) mountWidget(focusState.inline);
  const r = focusState.restore; focusState.frame = null; focusState.inline = null; focusState.close = null; focusState.restore = null;
  if (TF.stage && TF.stage.view && TF.stage.view.pause) TF.stage.view.pause(false);
  if (r && !silent && D.body.contains(r)) r.focus();
}
TF.openFocus = openFocus; TF.closeFocus = closeFocus;

/* ------------------------------------------------------------------ quiz engine (5.5) */
function renderQuiz(box, c) {
  if (!box) return;
  const qs = (c.quiz || []).slice();
  box.innerHTML = '';
  if (!qs.length) { box.append(el('p', { class: 'stub-note' }, 'Questions are on their way.')); return; }
  let idx = 0, score = 0;
  const answers = [];
  const draw = () => {
    box.innerHTML = '';
    if (idx >= qs.length) return end();
    const q = qs[idx], lv = q.lv || 1;
    const prog = el('div', { class: 'q-prog' }, el('span', null, 'Question ' + (idx + 1) + ' of ' + qs.length), el('span', { class: 'lv-tag l' + lv }, TF.LEVELS[lv - 1]),
      el('span', { class: 'q-dots', 'aria-hidden': 'true' }, qs.map((_, j) => el('i', { class: j < idx ? (answers[j] ? 'ok' : 'no') : j === idx ? 'cur' : '' }))));
    const qp = el('p', { class: 'q-q' }); qp.innerHTML = q.q;
    box.append(prog, qp);
    if (lv > state.level) box.append(el('p', { class: 'small q-above' }, 'This one is ' + TF.LEVELS[lv - 1] + ' level. Have a go anyway, or skip it.'));
    const fb = el('div', { class: 'q-fb', 'aria-live': 'polite' });
    const nextBtn = el('button', { class: 'btn-p q-next', hidden: true, onclick: () => { idx++; draw(); const f = box.querySelector('.q-opt,.q-in'); if (f) f.focus(); } }, idx < qs.length - 1 ? 'Next question' : 'See my score', el('span', { html: TF.icon('arrow') }));
    if (q.numeric) {
      let tries = 0;
      const inp = el('input', { class: 'q-in', type: 'text', inputmode: 'decimal', autocomplete: 'off', 'aria-label': 'Your answer' + (q.numeric.unit ? ' in ' + q.numeric.unit : '') });
      const unit = q.numeric.unit ? el('span', { class: 'q-unit' }, q.numeric.unit) : null;
      const tolTxt = q.numeric.tol ? 'Answers within ' + tolWords(q.numeric) + ' are accepted.' : '';
      const check = el('button', { class: 'btn-o', onclick: () => submit() }, 'Check');
      const row = el('div', { class: 'q-num' }, inp, unit, check);
      const submit = () => {
        const v = parseFloat(String(inp.value).replace(',', '.').replace(/[^0-9.eE+-]/g, ''));
        if (!isFinite(v)) { fb.innerHTML = ''; fb.append(note('Type a number first.', null)); return; }
        tries++;
        const ok = Math.abs(v - q.numeric.answer) <= (q.numeric.tol || Math.abs(q.numeric.answer) * 0.01);
        fb.innerHTML = '';
        if (ok) { fb.append(note('Right: ' + TF.fmt(q.numeric.answer, 4) + (q.numeric.unit ? ' ' + q.numeric.unit : '') + '.', 'good')); if (q.why) fb.append(rich('q-why', q.why)); finish(true); }
        else if (tries < 3) { fb.append(note((v > q.numeric.answer ? 'Too high' : 'Too low') + '. ' + (3 - tries) + (3 - tries === 1 ? ' try' : ' tries') + ' left.', 'warn')); inp.select(); }
        else { fb.append(note('Not quite. The answer is ' + TF.fmt(q.numeric.answer, 4) + (q.numeric.unit ? ' ' + q.numeric.unit : '') + '.', 'warn')); if (q.why) fb.append(rich('q-why', q.why)); finish(false); }
      };
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') submit(); });
      const finish = ok => { inp.disabled = true; check.disabled = true; answers[idx] = ok; if (ok) score++; nextBtn.hidden = false; nextBtn.focus(); };
      box.append(row, tolTxt ? el('p', { class: 'small' }, tolTxt) : null, fb, nextBtn);
    } else {
      const opts = el('div', { class: 'q-opts', role: 'group', 'aria-label': 'Answers' });
      (q.options || []).forEach((o, j) => {
        const b = el('button', { class: 'q-opt', onclick: () => choose(j) }, el('span', { class: 'q-mark', 'aria-hidden': 'true' }, String.fromCharCode(65 + j)), el('span', { class: 'q-t', html: o.t }));
        opts.append(b);
      });
      const choose = j => {
        const o = q.options[j], ok = !!o.ok, bs = opts.querySelectorAll('.q-opt');
        bs.forEach(b => { b.disabled = true; });
        const mark = (b, good) => { b.classList.add(good ? 'ok' : 'no'); b.querySelector('.q-mark').innerHTML = TF.icon(good ? 'check' : 'x'); b.setAttribute('aria-label', (good ? 'Correct: ' : 'Your answer, wrong: ') + b.textContent); };
        mark(bs[j], ok);
        fb.innerHTML = '';
        fb.append(note(ok ? 'Right.' : 'Not quite.', ok ? 'good' : 'warn'));
        if (o.why) fb.append(rich('q-why', o.why));
        if (!ok) {
          const r = q.options.findIndex(x => x.ok);
          if (r >= 0) { mark(bs[r], true); bs[r].classList.add('right'); fb.append(rich('q-why q-right', '<b>The right answer: </b>' + q.options[r].t + (q.options[r].why ? '. ' + q.options[r].why : ''))); }
        }
        answers[idx] = ok; if (ok) score++;
        nextBtn.hidden = false; nextBtn.focus({ preventScroll: true });
      };
      box.append(opts, fb, nextBtn);
    }
  };
  const end = () => {
    const best = store.json('jet-tf-quiz', {});
    const prev = best[c.id];
    if (!prev || score / qs.length > prev.best / prev.of) { best[c.id] = { best: score, of: qs.length }; store.setJSON('jet-tf-quiz', best); }
    const missed = answers.map((a, j) => a ? null : j).filter(x => x !== null);
    const pass = score / qs.length >= 0.6;
    const card = el('div', { class: 'q-end' }, el('p', { class: 'q-score' }, el('span', { class: 'num big' }, score + ' of ' + qs.length), pass ? el('span', { class: 'tone good', html: TF.icon('check') + '<span>Passed</span>' }) : el('span', { class: 'tone warn', html: '<span>Not yet</span>' })));
    let line = score === qs.length ? 'Every one. You have this idea.' : pass ? score + ' of ' + qs.length + '. Solid.' : score + ' of ' + qs.length + '. Worth another look.';
    const p = el('p', null, line);
    if (missed.length) {
      const q = qs[missed[0]], sec = q.sec || 'intuition';
      p.append(' The one you missed first was: ', el('i', { html: q.q.replace(/<[^>]+>/g, '').slice(0, 90) + (q.q.length > 90 ? '…' : '') }), '. ',
        el('a', { href: '#' + c.id + '/' + sec, onclick: e => { e.preventDefault(); scrollToSection(sec, true); } }, 'Here is that section again.'));
    }
    card.append(p, el('div', { class: 'q-end-a' }, el('button', { class: 'btn-o', onclick: () => { idx = 0; score = 0; answers.length = 0; draw(); } , html: TF.icon('reset') + '<span>Try again</span>' }),
      pass && !TF.isLearned(c.id) ? el('button', { class: 'btn-p', onclick: () => { TF.setLearned(c.id, true); const t = D.querySelector('.tick-btn'); if (t) { t.classList.add('on'); t.setAttribute('aria-pressed', 'true'); } refreshNext(c); } }, el('span', { html: TF.icon('check') }), 'Mark as learned') : null));
    box.append(card);
    refreshNext(c);
  };
  draw();
}
function refreshNext(c) { const old = D.getElementById('nextCard'); if (old) old.replaceWith(nextCard(c)); }
function tolWords(n) { const r = n.tol / Math.abs(n.answer || 1); if (r <= 0.011 && r >= 0.009) return '1% of the right answer'; const t = String(+Number(n.tol).toPrecision(2)); return t + (n.unit ? ' ' + n.unit : '') + ' of the right answer'; }
function note(text, tone) { return el('p', { class: 'q-note' + (tone ? ' ' + tone : ''), html: (tone ? TF.icon(tone === 'good' ? 'check' : 'x') : '') + '<span>' + esc(text) + '</span>' }); }
function rich(cls, html) { const p = el('p', { class: cls }); p.innerHTML = html; return p; }

/* ------------------------------------------------------------------ dock (2.3, 4.9) */
let dockBeat = null, dockCtls = {}, dockMore = false;
const dockState = { readouts: null, banner: null };
function renderDock() {
  const dock = D.getElementById('dock'); if (!dock) return; dock.innerHTML = '';
  dockCtls = {};
  const b = dockBeat || {};
  const ctls = (b.controls || []).slice(0, 3);
  const phone = state.layout === 'phone';
  const ro = el('div', { class: 'dk-ro', id: 'dkRo', 'aria-live': 'off' });
  const row = el('div', { class: 'dk-ctl' });
  ctls.forEach((c, i) => {
    const holder = el('div', { class: 'dk-c' + (phone && i > 0 ? ' dk-more' : '') });
    let h;
    const cur = TF.stage.get().params;
    if (c.type === 'toggle') h = TF.ui.toggle(holder, { label: c.label, value: cur[c.key] !== undefined ? !!cur[c.key] : !!c.value, onChange: v => TF.stage.set({ [c.key]: v }, 'dock') });
    else if (c.type === 'segmented') h = TF.ui.segmented(holder, { label: c.label, options: c.options, value: cur[c.key] !== undefined ? cur[c.key] : c.value, onChange: v => { const extra = c.also && c.also[v] ? c.also[v] : {}; TF.stage.set(Object.assign({ [c.key]: v }, extra), 'dock'); } });
    else if (c.type === 'button') { h = { el: TF.ui.button(holder, { label: c.label, kind: 'outline', icon: c.icon, onClick: () => c.onClick && c.onClick(TF.stage) }), set() { }, get() { } }; }
    else {
      const val = c.get ? c.get(cur) : (cur[c.key] !== undefined && cur[c.key] !== null ? cur[c.key] : c.value);
      h = TF.ui.slider(holder, { label: c.label, min: c.min, max: c.max, step: c.step || (c.max - c.min) / 200, value: val, fmt: c.fmt, log: c.log, marks: c.marks, unit: c.unit, stage: true,
        onInput: v => TF.stage.set(c.map ? c.map(v) : { [c.key]: v }, 'dock') });
    }
    dockCtls[c.key || ('b' + i)] = { def: c, h };
    row.append(holder);
  });
  const views = el('div', { class: 'dk-views' });
  const gl = TF.stage.mode === 'gl';
  views.append(...[
    el('button', { class: 'dk-v', onclick: () => TF.stage.resetView && TF.stage.resetView(), html: TF.icon('reset') + '<span>Reset view</span>' }),
    TF.stage.canGL && TF.stage.canGL() ? el('button', { class: 'dk-v', 'aria-pressed': String(!gl), onclick: () => TF.stage.toggleFlat(), html: TF.icon(gl ? 'flat' : 'cube') + '<span>' + (gl ? 'Flat' : '3D') + '</span>' }) : null,
    el('button', { class: 'dk-v', id: 'dkPause', 'aria-pressed': String(!!(TF.stage.view && TF.stage.view.paused)), onclick: e => { const p = !(TF.stage.view && TF.stage.view.userPaused); TF.stage.view.userPause(p); e.currentTarget.setAttribute('aria-pressed', String(p)); e.currentTarget.innerHTML = TF.icon(p ? 'play' : 'pause') + '<span>' + (p ? 'Play' : 'Pause') + '</span>'; }, html: TF.icon('pause') + '<span>Pause</span>' }),
    state.view !== 'home' && state.layout !== 'phone' ? el('button', { class: 'dk-v', onclick: () => toggleSheet(), html: TF.icon(state.sheetHidden ? 'lesson' : 'eyeoff') + '<span>' + (state.sheetHidden ? 'Show lesson' : 'Hide lesson') + '</span>' }) : null,
    el('button', { class: 'dk-v dk-help', 'aria-label': 'How to read the air', onclick: e => colourHelp(e.currentTarget), html: TF.icon('help') })].filter(Boolean));
  if (phone) {
    const moreBtn = (ctls.length > 1 || true) ? el('button', { class: 'ib dk-dots', 'aria-label': 'More stage controls', 'aria-expanded': String(dockMore), html: TF.icon('dots'), onclick: () => { dockMore = !dockMore; dock.classList.toggle('more', dockMore); moreBtn.setAttribute('aria-expanded', String(dockMore)); updateSafe(); } }) : null;
    row.append(moreBtn);
    dock.classList.toggle('more', dockMore);
  }
  const banner = el('div', { class: 'dk-banner', id: 'dkBanner', hidden: true });
  dock.append(row, banner, views);
  D.getElementById('stOver') && placeReadouts(ro);
  dock.classList.toggle('empty', !ctls.length);
  if (phone && !ctls.length) { const g = TF.stage.grips ? TF.stage.grips() : []; row.prepend(el('span', { class: 'dk-hint' }, g.length ? 'Drag the orange ' + (g.length > 1 ? 'grips' : 'grip') + ' on the rig' : 'Drag the rig to turn it')); }
  drawReadouts(); setBanner(dockState.banner);
  if (TF.stage.mode === 'flat' && TF.stage.flatNote && !store.get('jet-tf-flatnote')) {
    dock.append(el('p', { class: 'dk-note' }, 'Showing the flat view of the rig. Everything still works.'));
  }
  queueSafe();
}
function placeReadouts(ro) { const st = D.getElementById('stOver'); const old = D.getElementById('dkRo'); if (old && old !== ro) old.remove(); st.append(ro); }
function syncDock(params, src) {
  for (const k in dockCtls) {
    const { def, h } = dockCtls[k];
    if (!h || !h.set || def.type === 'button') continue;
    if (def.get) { h.set(def.get(params), true); continue; }
    if (params[k] !== undefined && params[k] !== null) h.set(params[k], true);
  }
}
let roLast = 0, roLive = 0;
function drawReadouts() {
  const ro = D.getElementById('dkRo'); if (!ro || !TF.stage) return;
  const list = typeof dockState.readouts === 'function' ? dockState.readouts() : (dockState.readouts || TF.stage.probeReadouts());
  if (!list || !list.length) { if (ro.children.length) { ro.innerHTML = ''; queueSafe(); } ro.hidden = true; return; }
  ro.hidden = false;
  if (ro.children.length !== list.length) {
    ro.innerHTML = ''; queueSafe();
    list.forEach(r => ro.append(el('div', { class: 'rd st' }, el('span', { class: 'rd-l' }, r.label), el('span', { class: 'rd-v' }, el('b', null, TF.sig3(r.value)), r.unit ? el('small', null, r.unit) : null))));
  } else list.forEach((r, i) => { const v = ro.children[i]; v.querySelector('.rd-l').textContent = r.label; v.querySelector('b').textContent = TF.sig3(r.value); const sm = v.querySelector('small'); if (sm) sm.textContent = r.unit || ''; v.classList.toggle('warn', r.tone === 'warn'); v.classList.toggle('good', r.tone === 'good'); });
  const now = performance.now();
  if (now - roLive > 1000) { roLive = now; const lv = D.getElementById('live'); if (lv) lv.textContent = list.map(r => r.label + ' ' + TF.sig3(r.value) + (r.unit ? ' ' + r.unit : '')).join(', '); }
}
TF.drawReadouts = drawReadouts;
function setBanner(b) {
  dockState.banner = b; const e = D.getElementById('dkBanner'); if (!e) return;
  if (!b || !b.text) { e.hidden = true; e.textContent = ''; return; }
  e.hidden = false; e.className = 'dk-banner' + (b.tone ? ' ' + b.tone : ''); e.innerHTML = (b.tone === 'warn' ? TF.icon('warn') : b.tone === 'good' ? TF.icon('check') : '') + '<span>' + esc(b.text) + '</span>';
}
function colourHelp(anchor) {
  popMenu(anchor, pop => {
    pop.append(el('p', { class: 'pop-h' }, 'How to read the air'),
      el('ul', { class: 'legend sm' },
        el('li', null, el('span', { class: 'lg-ramp' }), el('span', null, 'Colour is temperature')),
        el('li', null, el('span', { class: 'lg-crowd', html: '<i></i><i></i><i></i><i></i><i></i><i></i>' }), el('span', null, 'Crowding is density')),
        el('li', null, el('span', { class: 'lg-len', html: '<i></i><i></i>' }), el('span', null, 'Streak length is speed')),
        el('li', null, el('span', { class: 'lg-shock' }), el('span', null, 'A white-hot sheet is a shock')),
        el('li', null, el('span', { class: 'lg-grip' }), el('span', null, 'Orange: grab it, or it is the topic'))),
      el('p', { class: 'small' }, 'Drag the orange grips. Drag empty space to turn the rig; pinch or scroll to zoom.'));
  }, 'help-pop');
}

/* hide / show the lesson (2.3) */
function toggleSheet(force) {
  if (state.view === 'home' && force === undefined) return;
  state.sheetHidden = force === undefined ? !state.sheetHidden : force;
  const app = D.getElementById('app');
  app.classList.toggle('sheet-hidden', state.sheetHidden);
  applySheetWidth(); renderDock(); renderMiniCap();
  setTimeout(updateSafe, 20); setTimeout(updateSafe, 460);
}
TF.toggleSheet = toggleSheet;
function renderMiniCap() {
  let cap = D.getElementById('miniCap');
  if (!state.sheetHidden || state.view === 'home') { if (cap) cap.remove(); const t = D.getElementById('lessonTab'); if (t) t.remove(); return; }
  const c = TF.byId[state.view]; if (!c) return;
  if (!cap) { cap = el('aside', { id: 'miniCap', class: 'chrome', 'aria-label': 'Free explore' }); D.getElementById('app').append(cap); }
  cap.innerHTML = '';
  cap.append(el('p', { class: 'eyebrow' }, 'Free explore · ' + c.id), el('h2', null, c.title), c.oneLine ? el('p', null, c.oneLine) : null,
    el('p', { class: 'mc-ch' }, el('span', { html: TF.icon('hand') }), el('span', null, exploreHint(c))),
    el('button', { class: 'btn-p sm', onclick: () => toggleSheet(false), html: TF.icon('lesson') + '<span>Back to the lesson</span>' }));
  if (state.layout === 'pane' && !D.getElementById('lessonTab')) D.getElementById('app').append(el('button', { id: 'lessonTab', class: 'chrome', onclick: () => toggleSheet(false), html: TF.icon('lesson') + '<span>Lesson</span>' }));
  queueSafe();
}
function exploreHint(c) {
  const ch = (TF.stage.challenge && TF.stage.challenge()) || (c.stage && c.stage.challenge) || c.challenge;
  if (ch) return ch;
  const grips = TF.stage.grips ? TF.stage.grips() : [], ctl = (dockBeat && dockBeat.controls) || [];
  if (grips.length) return 'Drag the orange ' + (grips.length > 1 ? 'grips' : 'grip') + ' on the rig, then watch the colours, crowding and streak lengths change.';
  if (ctl.length) return 'Use the ' + (ctl.length > 1 ? 'controls' : 'control') + ' under the rig, then watch the colours and streaks change.';
  return 'Drag empty space to turn the rig; scroll or pinch to zoom in.';
}

/* ---------- sheet drag (pane snaps 2.4, phone band snaps 2.5) */
function attachSheetDrag(grip) {
  let y0 = 0, start = 0, dragging = false, moved = 0;
  grip.addEventListener('pointerdown', e => {
    if (state.layout === 'wide') return;
    dragging = true; moved = 0; y0 = e.clientY; grip.setPointerCapture(e.pointerId);
    start = state.layout === 'pane' ? D.getElementById('sheet').getBoundingClientRect().top : bandPx();
    D.getElementById('app').classList.add('sheet-drag');
  });
  grip.addEventListener('pointermove', e => {
    if (!dragging) return; const dy = e.clientY - y0; moved = Math.max(moved, Math.abs(dy));
    if (state.layout === 'pane') D.getElementById('sheet').style.top = TF.clamp(start + dy, W.innerHeight * 0.08, W.innerHeight * 0.7) + 'px';
    else setBand(TF.clamp(start + dy, 44, W.innerHeight * 0.62), true);
  });
  const end = e => {
    if (!dragging) return; dragging = false; D.getElementById('app').classList.remove('sheet-drag');
    const H = W.innerHeight;
    if (state.layout === 'pane') {
      const top = D.getElementById('sheet').getBoundingClientRect().top, frac = 1 - top / H;
      D.getElementById('sheet').style.top = '';
      if (moved < 6) state.snap = state.snap === 'read' ? 'peek' : 'read';
      else state.snap = frac > 0.75 ? 'full' : frac > 0.44 ? 'read' : 'peek';
      setSnap(state.snap);
    } else {
      const b = bandPx();
      if (moved < 6) state.phoneSnap = state.phoneSnap === 'strip' || state.phoneSnap === 'read' ? 'learn' : state.phoneSnap === 'learn' ? 'explore' : 'strip';
      else state.phoneSnap = b < 90 ? 'read' : b < 200 ? 'strip' : b < H * 0.48 ? 'learn' : 'explore';
      setPhoneSnap(state.phoneSnap);
    }
  };
  grip.addEventListener('pointerup', end); grip.addEventListener('pointercancel', end);
  grip.tabIndex = state.layout === 'wide' ? -1 : 0;
  grip.setAttribute('role', 'button'); grip.setAttribute('aria-label', 'Resize the lesson');
  grip.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return; e.preventDefault();
    if (state.layout === 'pane') { const o = ['peek', 'read', 'full'], i = o.indexOf(state.snap); state.snap = o[e.key === 'ArrowDown' ? Math.max(0, i - 1) : (i + 1) % 3]; setSnap(state.snap); }
    else { const o = ['strip', 'learn', 'explore'], i = Math.max(0, o.indexOf(state.phoneSnap)); state.phoneSnap = o[e.key === 'ArrowUp' ? Math.max(0, i - 1) : (i + 1) % 3]; setPhoneSnap(state.phoneSnap); }
  });
}
function setSnap(s) { const app = D.getElementById('app'); app.classList.remove('snap-peek', 'snap-read', 'snap-full'); app.classList.add('snap-' + s); setTimeout(updateSafe, 450); }
function bandPx() { return parseFloat(D.getElementById('app').style.getPropertyValue('--bandH')) || Math.max(236, W.innerHeight * 0.34); }
function setBand(px, live) { const app = D.getElementById('app'); app.style.setProperty('--bandH', Math.round(px) + 'px'); if (live) updateSafe(); }
function setPhoneSnap(s) {
  const H = W.innerHeight;
  const px = s === 'read' ? 44 : s === 'strip' ? STRIP : s === 'explore' ? H * 0.62 : Math.max(236, H * 0.34);
  const app = D.getElementById('app');
  state.phoneSnap = s;
  app.classList.remove('band-read', 'band-learn', 'band-explore', 'band-strip'); app.classList.add('band-' + s);
  setBand(px); setTimeout(updateSafe, 30); setTimeout(updateSafe, 460);
  if (TF.stage && TF.stage.view && TF.stage.view.pause) TF.stage.view.pause(s === 'read' ? 'band' : false);
}

/* ------------------------------------------------------------------ search (2.10) */
let searchIndex = null;
function buildIndex() {
  const items = [];
  TF.concepts.forEach(c => {
    items.push({ kind: 'Concepts', title: c.title, sub: c.oneLine || '', text: [c.title, c.short, c.oneLine, c.analogy, c.everyday && c.everyday.felt].join(' '), go: c.id });
    const tmp = D.createElement('div');
    TF.SECTIONS.forEach(([k, n]) => {
      const h = (c.sections || {})[k]; if (!h) return;
      tmp.innerHTML = h;
      tmp.querySelectorAll('h3, h4').forEach(x => items.push({ kind: 'Sections', title: x.textContent.trim(), sub: c.title + ' · ' + n, text: x.textContent, go: c.id + '/' + k }));
      tmp.querySelectorAll('dfn').forEach(x => items.push({ kind: 'Terms', title: x.textContent.trim(), sub: x.getAttribute('title') || x.getAttribute('data-def') || c.title, text: x.textContent + ' ' + (x.getAttribute('title') || ''), go: c.id + '/' + k }));
    });
    items.push({ kind: 'Sections', title: 'Check yourself', sub: c.title, text: 'quiz check yourself ' + c.title, go: c.id + '/quiz', weak: true });
  });
  const seen = new Set();
  searchIndex = items.filter(it => { const k = it.kind + it.title + it.go; if (seen.has(k)) return false; seen.add(k); return true; }).map(it => Object.assign(it, { norm: norm(it.text), words: norm(it.text).split(' ') }));
}
function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
function edit(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]; let best = i;
    for (let j = 1; j <= b.length; j++) { cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); best = Math.min(best, cur[j]); }
    if (best > max) return max + 1; prev = cur;
  }
  return prev[b.length];
}
function searchFor(q) {
  if (!searchIndex) buildIndex();
  const terms = norm(q).split(' ').filter(Boolean); if (!terms.length) return [];
  const out = [];
  searchIndex.forEach(it => {
    let score = 0;
    for (const t of terms) {
      let s = 0;
      if (norm(it.title).startsWith(t)) s = 6;
      else if (it.words.some(w => w.startsWith(t))) s = 4;
      else if (it.norm.indexOf(t) >= 0) s = 2;
      else if (t.length >= 5 && it.words.some(w => w.length >= 4 && edit(t, w, 2) <= 2)) s = 1;
      if (!s) { score = 0; break; } score += s;
    }
    if (score) out.push([score + (it.kind === 'Concepts' ? 1 : 0) - (it.weak ? 2 : 0), it]);
  });
  out.sort((a, b) => b[0] - a[0]);
  return out.slice(0, 14).map(x => x[1]);
}
TF.search = searchFor;
function openSearch() {
  closeMenu();
  const f = D.getElementById('focus'); f.innerHTML = ''; f.hidden = false; f.className = 'search-p';
  D.getElementById('app').classList.add('focus-open', 'searching');
  const inp = el('input', { type: 'text', enterkeyhint: 'go', class: 'sr-in', placeholder: 'Search: shock, friction, pump…', 'aria-label': 'Search this module', autocomplete: 'off', role: 'combobox', 'aria-expanded': 'true', 'aria-controls': 'srList' });
  const list = el('div', { class: 'sr-list', id: 'srList', role: 'listbox' });
  let sel = 0, res = [];
  const draw = () => {
    list.innerHTML = '';
    const q = inp.value.trim();
    if (!q) { list.append(el('p', { class: 'sr-empty' }, 'Search concept names, meanings, analogies, headings and terms.')); return; }
    res = searchFor(q);
    const order = []; res.forEach(r => { if (order.indexOf(r.kind) < 0) order.push(r.kind); });
    res = order.reduce((a, k) => a.concat(res.filter(r => r.kind === k)), []);
    if (!res.length) { list.append(el('p', { class: 'sr-empty', html: 'Nothing matches that yet. Try a simpler word, like <i>shock</i>, <i>friction</i> or <i>pump</i>.' })); return; }
    let lastKind = null;
    res.forEach((r, i) => {
      if (r.kind !== lastKind) { list.append(el('p', { class: 'sr-k' }, r.kind)); lastKind = r.kind; }
      list.append(el('button', { class: 'sr-row' + (i === sel ? ' on' : ''), role: 'option', 'aria-selected': String(i === sel), id: 'sr' + i, onclick: () => pick(i) }, el('b', null, r.title), el('span', null, r.sub)));
    });
    inp.setAttribute('aria-activedescendant', 'sr' + sel);
  };
  const pick = i => { const r = res[i]; if (!r) return; closeFocus(); D.getElementById('app').classList.remove('searching'); TF.go(r.go); };
  inp.addEventListener('input', () => { sel = 0; draw(); });
  inp.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(res.length - 1, sel + 1); draw(); const r = D.getElementById('sr' + sel); r && r.scrollIntoView({ block: 'nearest' }); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); draw(); const r = D.getElementById('sr' + sel); r && r.scrollIntoView({ block: 'nearest' }); }
    else if (e.key === 'Enter') { e.preventDefault(); pick(sel); }
  });
  const panel = el('div', { class: 'sr-panel' }, el('div', { class: 'sr-hd' }, el('span', { html: TF.icon('search') }), inp, el('button', { class: 'ib', 'aria-label': 'Close search', html: TF.icon('x'), onclick: () => { closeFocus(); D.getElementById('app').classList.remove('searching'); } })), list);
  f.append(panel);
  f.addEventListener('pointerdown', e => { if (e.target === f) { closeFocus(); D.getElementById('app').classList.remove('searching'); } });
  focusState.close = () => { closeFocus(); D.getElementById('app').classList.remove('searching'); }; focusState.restore = D.getElementById('searchBtn');
  draw(); inp.focus();
}
TF.openSearch = openSearch;

/* ------------------------------------------------------------------ keyboard (2.13) */
D.addEventListener('keydown', e => {
  const t = e.target, typing = t && (t.tagName === 'INPUT' && t.type !== 'range' && t.type !== 'checkbox' || t.tagName === 'TEXTAREA' || t.isContentEditable);
  if (e.key === 'Escape') {
    if (openMenu) { closeMenu(); return; }
    const f = D.getElementById('focus'); if (!f.hidden) { (focusState.close || closeFocus)(); D.getElementById('app').classList.remove('searching'); return; }
  }
  if (typing || e.metaKey || e.ctrlKey) return;
  const i = TF.ROUTE.indexOf(state.view);
  // beats: arrow keys and page keys move through the lesson, unless a control wants the arrows
  const fOpen = !D.getElementById('focus').hidden || openMenu || D.getElementById('app').classList.contains('intro');
  const ctlKeys = t && t.closest && t.closest('input, select, [role=radio], [role=slider], [role=switch], .grip, .probe-h, .plot-h, .widget-bd, .seg, canvas');
  if (!fOpen && !e.altKey && state.view !== 'home' && deck.beats.length && !ctlKeys && (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'PageDown' || e.key === 'PageUp')) {
    const sc = sheetScroll(), fwd = e.key === 'ArrowRight' || e.key === 'PageDown';
    if ((e.key === 'PageDown' || e.key === 'PageUp') && sc && (fwd ? sc.scrollTop + sc.clientHeight < sc.scrollHeight - 4 : sc.scrollTop > 4)) return;   // let the page keys finish a long beat first
    e.preventDefault(); stepBeat(fwd ? 1 : -1); return;
  }
  if (e.key === '[' || (e.altKey && e.key === 'ArrowLeft')) { if (i > 0) TF.go(TF.ROUTE[i - 1]); e.preventDefault(); }
  else if (e.key === ']' || (e.altKey && e.key === 'ArrowRight')) { if (i < 13) TF.go(TF.ROUTE[i + 1]); e.preventDefault(); }
  else if (e.key === '/' ) { e.preventDefault(); openSearch(); }
  else if ((e.key === 'h' || e.key === 'H') && !e.altKey) { if (state.view !== 'home' && state.layout !== 'phone') toggleSheet(); }
  else if (/^[1-7]$/.test(e.key) && state.view !== 'home' && !(t && t.type === 'range')) goSection(TF.SECTIONS[+e.key - 1][0], 0);
});

/* ------------------------------------------------------------------ opening sequence (1.2) */
let introCleanup = null;
function startIntro(replay) {
  const app = D.getElementById('app'), box = D.getElementById('intro');
  if (introCleanup) introCleanup();
  app.classList.add('intro');
  state.view = 'home';
  box.innerHTML = ''; box.hidden = false;
  const timers = [];
  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
  const stage = TF.stage;
  // Bernoulli first, in still-ish sea-level air (Mach 0.1, 288 K, 101.3 kPa): halve the waist and the speed doubles.
  stage.apply({ scene: 'duct', pose: state.layout === 'phone' ? 'side' : 'threeQuarter', params: { shape: 'venturi', mode: 'incompressible', throat: 1, Min: 0.1, T0: 288, p0: 101.325, overlay: 'gauges', pb: null, heat: 0, rough: 0, exitRatio: 1 }, controls: [], labels: [], probeAt: 0, speed: 1, intro: true, aria: 'A straight glass duct with air drifting through it at a tenth of the speed of sound. An orange grip on the top wall can squeeze its middle.' });
  // Readouts: one value until something changes, then before -> after (inlet -> waist).
  let ro = 'one';
  const pDig = () => 3;
  stage.readouts(() => {
    const w = stage.sample(0, 0), i = stage.sample(-4, 0); if (!w || !i) return [];
    if (ro === 'one') return [{ label: 'Speed', value: TF.fmt(i.V, 3), unit: 'm/s' }, { label: 'Pressure', value: TF.fmt(i.pk, pDig()), unit: 'kPa' }];
    return [{ label: 'Speed, inlet → waist', value: TF.fmt(i.V, 3) + ' → ' + TF.fmt(w.V, 3), unit: 'm/s' }, { label: 'Pressure, inlet → waist', value: TF.fmt(i.pk, pDig()) + ' → ' + TF.fmt(w.pk, pDig()), unit: 'kPa' }];
  });
  const q = el('h1', { class: 'in-q' }, 'Squeeze the air. What does it do?');
  const chips = el('div', { class: 'in-chips' });
  const cap = el('p', { class: 'in-cap', 'aria-live': 'polite' });
  const acts = el('div', { class: 'in-acts' });
  const skip = el('button', { class: 'lnk in-skip', onclick: () => endIntro() }, 'Skip the opening');
  box.append(el('div', { class: 'in-card' }, q, chips, cap, acts), skip);
  let guess = null, guess2 = null, squeezed = false, stepNo = 0;
  ['Speeds up', 'Slows down'].forEach(t => chips.append(el('button', { class: 'chip big', onclick: e => onGuess(t, e.currentTarget) }, t)));
  const onGuess = (t, btn) => {
    if (guess) return; guess = t;
    chips.querySelectorAll('button').forEach(b => { b.disabled = true; b.classList.toggle('picked', b === btn); });
    stepNo = 1;
    cap.textContent = 'Now drag the orange grip down and see.';
    stage.pulse('throat');
    acts.innerHTML = '';
    const show = el('button', { class: 'btn-o', onclick: () => doSqueeze() }, el('span', { html: TF.icon('hand') }), 'Show me');
    acts.append(show);
    if (!state.rm) later(() => show.classList.add('nudge'), 4000);
  };
  const onChange = () => {
    if (stepNo !== 1 || squeezed) return;
    const p = stage.get().params; if (p.throat < 0.72) reveal1();
  };
  stage.on('change', onChange);
  const doSqueeze = () => { if (squeezed) return; stage.set({ throat: 0.5 }, 'beat'); reveal1(); };
  const reveal1 = () => {
    if (squeezed) return; squeezed = true; stepNo = 2;
    ro = 'two'; stage.quietTips(true);
    later(() => {
      q.textContent = 'Twice as fast through the squeeze, and the pressure drops.';
      cap.innerHTML = 'Half the area, so the same air has to move twice as fast. The push to speed it up comes from the pressure falling. That is Bernoulli\'s principle, and every nozzle on Earth uses it. <b>' + (guess === 'Speeds up' ? 'You called it.' : 'Most people guess that. Watch the streaks.') + '</b>';
      chips.innerHTML = '';
      acts.innerHTML = '';
      acts.append(el('button', { class: 'btn-p', onclick: twist }, 'Now go supersonic', el('span', { html: TF.icon('arrow') })));
      stage.apply({ labels: [{ x: -3.2, y: 0.9, text: 'slow, higher pressure' }, { x: 0, y: 0.75, text: 'twice as fast, lower pressure' }], probeAt: 0 }, true);
    }, state.rm ? 50 : 900);
  };
  // Supersonic: the air in Concorde's intake at Mach 2 cruise (390 K total, 81 kPa total). Hold the straight duct first.
  const twist = () => {
    stepNo = 3; ro = 'one';
    acts.innerHTML = '';
    stage.apply({ labels: [] }, true);
    stage.set({ throat: 1, mode: 'compressible', Min: 2.0, T0: 390, p0: 81 }, 'beat');
    q.textContent = 'Now the air arrives at Mach 2.';
    cap.textContent = 'Twice the speed of sound, like the air entering Concorde\'s engines. The duct is straight again. Squeeze it the same way: what happens now?';
    later(() => { stage.apply({ labels: [{ x: -2.6, y: 0.9, text: 'Mach 2: 590 m/s, 10.4 kPa' }] }, true); }, state.rm ? 30 : 1600);
    ['Faster again', 'Slower'].forEach(t => chips.append(el('button', { class: 'chip big', onclick: e => onGuess2(t, e.currentTarget) }, t)));
    later(() => { const b = chips.querySelector('button'); b && b.focus({ preventScroll: true }); }, 200);
  };
  const onGuess2 = (t, btn) => {
    if (guess2) return; guess2 = t; stepNo = 4;
    chips.querySelectorAll('button').forEach(b => { b.disabled = true; b.classList.toggle('picked', b === btn); });
    acts.innerHTML = '';
    acts.append(el('button', { class: 'btn-o', onclick: squeeze2 }, el('span', { html: TF.icon('hand') }), 'Squeeze it'));
    const b = acts.querySelector('button'); b && b.focus({ preventScroll: true });
  };
  const squeeze2 = () => {
    if (stepNo !== 4) return; stepNo = 5;
    acts.innerHTML = ''; ro = 'two';
    stage.apply({ labels: [] }, true);
    stage.set({ throat: 0.62 }, 'beat');
    cap.textContent = 'Watch the streaks in the waist.';
    later(() => {
      q.textContent = 'Same duct. Opposite answer.';
      cap.innerHTML = 'Faster than sound, squeezing slows the air down, from 590 to 432 m/s, while its pressure triples. Widening would speed it up. By the end of this module that will feel obvious. <b>' + (guess2 === 'Slower' ? 'You called it.' : 'Almost everyone says faster.') + '</b>';
      chips.innerHTML = '';
      stage.apply({ labels: [{ x: -3.2, y: 0.9, text: 'Mach 2, 590 m/s' }, { x: 0, y: 0.75, text: 'slower, squashed, hotter' }] }, true);
      acts.append(el('button', { class: 'btn-p', onclick: () => { endIntro('t4'); } }, 'Start here: why fast air has low pressure', el('span', { html: TF.icon('arrow') })),
        el('button', { class: 'lnk', onclick: () => endIntro() }, 'See the whole route'));
      const b = acts.querySelector('.btn-p'); b && b.focus({ preventScroll: true });
    }, state.rm ? 80 : 2200);
  };
  const endIntro = (go) => {
    store.set('jet-tf-intro', '1');
    if (introCleanup) introCleanup();
    if (go) TF.go(go); else { history.replaceState(null, '', hashFor('home')); state.view = 'home'; render(); }
  };
  introCleanup = () => { timers.forEach(clearTimeout); stage.off('change', onChange); stage.quietTips && stage.quietTips(false); app.classList.remove('intro'); box.innerHTML = ''; box.hidden = true; introCleanup = null; setTimeout(updateSafe, 30); };
  setTimeout(updateSafe, 30);
  later(() => { const b = chips.querySelector('button'); b && b.focus({ preventScroll: true }); }, 300);
  TF._introStep = () => stepNo;
}
TF.startIntro = startIntro;

/* ------------------------------------------------------------------ boot */
TF.ready = false;
TF.boot = function () {
  const app = D.getElementById('app');
  const fb = D.getElementById('fallback'); if (fb) fb.remove();
  const p = parseHash();
  state.flags = p.flags;
  // reduced motion
  state.rm = !!p.flags.rm || !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches);
  app.classList.toggle('rm', state.rm);
  // theme and level
  setTheme(p.flags.theme || store.get('jet-tf-theme') || 'auto', !!p.flags.theme);
  let lv = +store.get('jet-tf-level');
  if (!(lv >= 1 && lv <= 5)) { const prof = store.get('jet-tree-prof'); lv = prof === 'student' ? 4 : prof === 'researcher' ? 5 : 2; }
  if (p.flags.level) lv = +p.flags.level;
  state.level = TF.clamp(lv, 1, 5);
  computeLayout();
  setSnap('read'); setPhoneSnap('learn');
  if (p.flags.hide) { state.sheetHidden = true; app.classList.add('sheet-hidden'); }
  renderTop();
  // stage
  if (TF.stage && TF.stage.init) {
    try { TF.stage.init({ nogl: !!p.flags.nogl, tier: p.flags.tier, rm: state.rm, debug: !!p.flags.debug }); } catch (e) { console.error('[TF] stage init failed', e); }
    TF.stage.on('beat', b => { dockBeat = b; dockState.readouts = null; dockState.banner = null; renderDock(); });
    TF.stage.on('change', ev => { syncDock(TF.stage.get().params, ev && ev.src); });
    TF.stage.on('probe', () => drawReadouts());
    TF.stage.on('readouts', list => { dockState.readouts = list; drawReadouts(); });
    TF.stage.on('banner', b => setBanner(b));
    TF.stage.on('mode', () => renderDock());
  }
  const dockEl = D.getElementById('dock');
  new ResizeObserver(() => { if (state.layout === 'phone' && dockMore) return; app.style.setProperty('--dockH', dockEl.offsetHeight + 'px'); updateSafe(); }).observe(dockEl);
  app.classList.remove('booting');
  // first view
  const seen = !!store.get('jet-tf-intro') || learnedCount() > 0 || !!store.get('jet-tf-pos');
  if (p.view === 'intro' || (p.empty && !seen && !p.flags.nointro)) { state.view = 'home'; render(); startIntro(); }
  else { route({}); if (!TF._rendered) render(); }
  if (p.flags.focus) setTimeout(() => { const c = TF.byId[state.view]; if (c) { const fr = D.querySelector('.widget[data-wid="' + p.flags.focus + '"]'); if (fr) { fr.classList.remove('gated'); const cv = fr.querySelector('.gate-cover'); cv && cv.remove(); } openFocus(c, p.flags.focus); } }, 60);
  TF._booted = true;
  const markReady = () => { if (TF.stage && TF.stage.framesDrawn && TF.stage.framesDrawn() < 1) { requestAnimationFrame(markReady); return; } TF.ready = true; };
  requestAnimationFrame(markReady);
};
