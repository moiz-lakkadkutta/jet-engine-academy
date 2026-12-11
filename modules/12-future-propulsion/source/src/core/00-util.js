/* ================================================================
   00 util: helpers, hash switches, storage, icons
   Everything in src/core shares one function scope (see build.js).
   The public surface is window.M12 (core/10-registry.js).
   ================================================================ */
const W_ = window, D_ = document;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);
const easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOut = t => 1 - Math.pow(1 - t, 3);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (s, r) => (r || D_).querySelector(s);
const $$ = (s, r) => Array.from((r || D_).querySelectorAll(s));
const now = () => (W_.performance && performance.now) ? performance.now() : Date.now();
const fmtInt = n => { const r = Math.round(n); return (r === 0 ? 0 : r).toLocaleString('en-GB'); };  /* never "-0" */
const fmt = (v, d) => d ? (Math.abs(+v) < .5 * Math.pow(10, -d) ? 0 : +v).toFixed(d) : fmtInt(v);
/* knowledge-tree links (§ Polish): relative inside the repo (file: or a same-origin tree), the published artifact elsewhere */
const TREE_ART = 'https://claude.ai/artifact/P9h7Hf1opV8CstprMRf4AP';
const treeExt = () => { try { const L = W_.location; if (L.protocol === 'file:') return false; if (/(^|\.)claude\.ai$|claudeusercontent|anthropic|^$/.test(L.hostname)) return true; return false; } catch (e) { return true; } };
const treeHref = hash => { hash = hash || ''; if (hash && hash[0] !== '#') hash = '#' + hash; return treeExt() ? TREE_ART + hash : '../../knowledge-tree/index.html' + hash; };
function fixTreeLinks(root) {
  $$('a[href*="knowledge-tree/"], a[data-tree]', root || D_).forEach(a => {
    const raw = a.getAttribute('data-tree') || a.getAttribute('href'); const i = raw.indexOf('#'); const hash = a.getAttribute('data-tree') || (i >= 0 ? raw.slice(i) : '');
    a.setAttribute('data-tree', hash); a.setAttribute('href', treeHref(hash));
    if (treeExt()) { a.target = '_blank'; a.rel = 'noopener'; } else { a.removeAttribute('target'); }
  });
}
/* any tree link, wherever it was rendered, is fixed at click time too */
D_.addEventListener('click', e => { const a = e.target && e.target.closest && e.target.closest('a[href*="knowledge-tree/"], a[data-tree]'); if (a) fixTreeLinks(a.parentNode || D_); }, true);
const errlog = [];
const safe = (name, f) => { try { return f(); } catch (e) { errlog.push(name + ': ' + (e && e.message)); try { console.error('[m12] ' + name, e); } catch (_) {} } };
/* create an element from an HTML string (first element) */
function h(html) { const t = D_.createElement('template'); t.innerHTML = String(html).trim(); return t.content.firstElementChild; }
function el(tag, attrs, html) { const e = D_.createElement(tag); if (attrs) for (const k in attrs) { if (k === 'cls') e.className = attrs[k]; else if (k.startsWith('on')) e.addEventListener(k.slice(2), attrs[k]); else if (attrs[k] != null) e.setAttribute(k, attrs[k]); } if (html != null) e.innerHTML = html; return e; }

/* ---------- hash switches (never ?query: sandbox constraint) ---------- */
const SWITCH_NAMES = ['nogl', 'rm', 'nointro', 'theme', 'tier', 'proof', 'debug', 'intro'];
function parseHash(hs) {
  const o = { route: null, sw: {} };
  String(hs || '').replace(/^#/, '').split('&').forEach((p, i) => {
    if (!p) return;
    const m = p.match(/^([a-z]+)(?:[=-](.*))?$/i);
    if (m && SWITCH_NAMES.includes(m[1].toLowerCase())) { o.sw[m[1].toLowerCase()] = m[2] === undefined ? '1' : decodeURIComponent(m[2]); return; }
    if (i === 0 || !o.route) o.route = p;
  });
  return o;
}
const HASH0 = (() => { try { return parseHash(location.hash); } catch (e) { return { route: null, sw: {} }; } })();
const SW = Object.assign({}, HASH0.sw, W_.__M12_OPTS || {});

/* ---------- storage (all wrapped: private mode) ---------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  json(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } },
  setJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};

/* ---------- temperature ramp (same as the tree) ---------- */
const RAMP = [[0, '#3f9cff'], [.15, '#8fd0ff'], [.37, '#ffd9a0'], [.60, '#ff9a3c'], [.82, '#ff4f00'], [1, '#fff1d6']]
  .map(([t, hx]) => [t, parseInt(hx.slice(1, 3), 16), parseInt(hx.slice(3, 5), 16), parseInt(hx.slice(5, 7), 16)]);
const tOfT = Tc => clamp((Tc - 15) / 1585, 0, 1);
function rampRGB(t) {
  t = clamp(t, 0, 1);
  for (let i = 1; i < RAMP.length; i++) if (t <= RAMP[i][0]) { const a = RAMP[i - 1], b = RAMP[i], k = (t - a[0]) / (b[0] - a[0]); return [lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k)]; }
  return RAMP[RAMP.length - 1].slice(1);
}
const rampCSS = (t, a) => { const c = rampRGB(t).map(Math.round); return a == null ? `rgb(${c})` : `rgba(${c},${a})`; };

/* ---------- icons (24×24 strokes; tree set + module glyphs) ---------- */
const ICONS = {
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  chev: '<path d="M9.5 6l6 6-6 6"/>', chevL: '<path d="M14.5 6l-6 6 6 6"/>', chevD: '<path d="M6 9.5l6 6 6-6"/>', chevU: '<path d="M6 14.5l6-6 6 6"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>',
  reset: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="1.6"/><path d="M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5"/>',
  controls: '<path d="M4 8h16M4 16h16"/><circle cx="9" cy="8" r="2.2"/><circle cx="15" cy="16" r="2.2"/>',
  theme: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 0 0 16z" fill="currentColor"/>',
  replay: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.2 3.8v3.6h3.6"/><path d="M10.5 9.2v5.6l4.4-2.8z"/>',
  tick: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', bulb: '<path d="M9.5 18h5M10.5 21h3M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>',
  hand: '<path d="M9 11.5V5a1.5 1.5 0 0 1 3 0v5.5M12 10V8.5a1.5 1.5 0 0 1 3 0V11M15 10.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1a5 5 0 0 1-4-2l-2.8-3.8a1.5 1.5 0 0 1 2.3-1.9L9 15"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.6v.2"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z"/>', pause: '<path d="M9 5.5v13M15 5.5v13"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  book: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z"/>',
  flask: '<path d="M9 3h6M10 3v6l-5.2 9.2A1.9 1.9 0 0 0 6.5 21h11a1.9 1.9 0 0 0 1.7-2.8L14 9V3"/><path d="M7.5 15h9"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.2"/><circle cx="4.5" cy="12" r="1.2"/><circle cx="4.5" cy="18" r="1.2"/>',
  /* the three levers */
  less: '<path d="M12 21c-3.6 0-6-2.6-6-6 0-4 4-6 4-10.5 2 1.6 3.4 3.8 3.4 6.3 1-.8 1.6-1.9 1.6-3.3 2.1 2 3 4.6 3 7.5 0 3.4-2.4 6-6 6z"/><path d="M4 4l16 16"/>',
  swap: '<path d="M7 4v13M7 17l-3-3M7 17l3-3"/><path d="M17 20V7M17 7l-3 3M17 7l3 3"/>',
  bolt: '<path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z"/>',
  fan: '<circle cx="12" cy="12" r="2"/><path d="M12 10c0-4 1-6.5 3-6.5s2.5 3-3 6.5zM13.7 13c3.5 2 5.2 4.1 4.2 5.8s-4 .6-4.2-5.8zM10.3 13c-3.5 2-6.2 2.4-7.2.7s1.3-3.7 7.2-.7z"/>',
  mark: '<circle cx="12" cy="12" r="9.6"/>',
  N: '<path d="M4.5 19.5c0-8.5 5-14.5 14.5-14.5 0 9.5-6 14.5-14.5 14.5z"/><path d="M4.5 19.5l6.5-6.5"/><path d="M15 9.5l-2.2 3.2h3l-2.2 3.3"/>',
  key: '<rect x="3" y="7" width="18" height="11" rx="2"/><path d="M7 11h.01M11 11h.01M15 11h.01M8 14.5h8"/>'
};
const ico = (n, cls) => `<svg class="ico${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;
function paintIcons(root) { $$('svg[data-i]', root).forEach(s => { s.innerHTML = ICONS[s.getAttribute('data-i')] || ''; s.setAttribute('aria-hidden', 'true'); }); }

/* ---------- tiny tween / frame-callback registry (shared by all files) ---------- */
const FRAME = { cbs: new Set(), add(f) { this.cbs.add(f); kick(); return () => this.cbs.delete(f); } };
let kick = () => {};
function tween(dur, f, done) {
  const t0 = now();
  const off = FRAME.add(() => { const k = dur <= 0 ? 1 : clamp((now() - t0) / dur, 0, 1); f(k); if (k >= 1) { off(); done && done(); } return true; });
  return off;
}
