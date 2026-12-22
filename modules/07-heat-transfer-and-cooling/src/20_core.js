/* ================================================================
   core: switches, helpers, storage, state, icons, components
   ================================================================ */
const W_ = window, D_ = document;
const SW = (() => {
  const o = {};
  try {
    String(location.hash || '').replace(/^#/, '').split(/[&,;]/).forEach(p => {
      if (!p) return; const m = p.match(/^([a-z]+)(?:=(.*))?$/i); if (m) o[m[1].toLowerCase()] = m[2] === undefined ? '1' : decodeURIComponent(m[2]);
    });
  } catch (e) {}
  return o;
})();
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const $ = (s, r) => (r || D_).querySelector(s);
const $$ = (s, r) => Array.from((r || D_).querySelectorAll(s));
const now = () => performance.now();
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (n, d) => (n == null || !isFinite(n)) ? '–' : Number(n).toLocaleString('en-GB', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 });
const K = n => fmt(n) + ' K';
/* absolute temperatures in the learner's chosen unit (kelvin by default, Celsius on request) */
const TU = (T, d) => S.unit === 'C' ? fmt(T - 273.15, d) + ' °C' : fmt(T, d) + ' K';
const C_ = T => fmt(Math.round((T - 273.15) / 10) * 10) + ' °C';
const errlog = [];
const safe = (name, f) => { try { return f(); } catch (e) { errlog.push(name + ': ' + (e && e.message)); try { console.warn('[jea-h] ' + name, e); } catch (_) {} } };
function h(tag, a, kids) {
  const el = D_.createElement(tag);
  if (a) for (const k in a) {
    const v = a[k]; if (v == null || v === false) continue;
    if (k === 'html') el.innerHTML = v; else if (k === 'text') el.textContent = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'cls') el.className = v; else el.setAttribute(k, v === true ? '' : v);
  }
  if (kids) (Array.isArray(kids) ? kids : [kids]).forEach(c => c != null && el.appendChild(typeof c === 'string' ? D_.createTextNode(c) : c));
  return el;
}
const ICONS = {
  back: '<path d="M15 5l-7 7 7 7"/>', chev: '<path d="M9 5l7 7-7 7"/>', down: '<path d="M6 9l6 6 6-6"/>', up: '<path d="M6 15l6-6 6 6"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  auto: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 0 0 16z" fill="currentColor"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
  moon: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z"/>', pause: '<path d="M8 5v14M16 5v14"/>',
  reset: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4"/>',
  slice: '<path d="M4 15.5h16"/><path d="M7 15.5c0-6 2.5-10 5-10s5 4 5 10"/><path d="M8.5 19.5h7" stroke-dasharray="2 2"/>',
  explode: '<path d="M12 3v5M12 16v5M3 12h5M16 12h5"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/>',
  eye: '<path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
  more: '<circle cx="6" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="18" cy="12" r="1.3" fill="currentColor"/>',
  expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', shrink: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
  flat: '<path d="M3.5 12c3-4 6-5.5 8.5-5.5s5.5 1.5 8.5 5.5c-3 2.5-6 3.5-8.5 3.5S6.5 14.5 3.5 12z"/><path d="M8 11.5h8" stroke-dasharray="2 2"/>',
  target: '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  snow: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/><path d="M9.5 4.5L12 6.5l2.5-2M9.5 19.5L12 17.5l2.5 2"/>',
  map: '<path d="M9 4.5l-5 2v13l5-2 6 2 5-2v-13l-5 2z"/><path d="M9 4.5v13M15 6.5v13"/>',
  layers: '<path d="M12 4l8.5 4.5L12 13 3.5 8.5z"/><path d="M3.5 12.5L12 17l8.5-4.5"/>',
  py: '<path d="M8 8.5L4 12l4 3.5M16 8.5l4 3.5-4 3.5M13.5 5.5l-3 13"/>',
  next: '<path d="M5 12h13M13 6l6 6-6 6"/>', prev: '<path d="M19 12H6M11 6l-6 6 6 6"/>'
};
const ico = (n, c) => `<svg class="ico${c ? ' ' + c : ''}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;

/* ---------- storage (all keys jea-h-) ---------- */
let storageOK = true, storageWarned = false;
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { storageOK = false; return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { storageOK = false; warnStorage(); } },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} },
  json(k, d) { try { const v = JSON.parse(this.get(k)); return v == null ? d : v; } catch (e) { return d; } }
};
try { localStorage.setItem('jea-h-probe', '1'); localStorage.removeItem('jea-h-probe'); } catch (e) { storageOK = false; }
function warnStorage() { if (storageWarned) return; storageWarned = true; setTimeout(() => toast('Your progress cannot be saved in this browser, but everything else works.'), 800); }

/* ---------- levels ---------- */
const LVN = ['', 'Beginner', 'Intermediate', 'Advanced', 'Graduate', 'PhD / research'];
const LVC = ['', '#6cc08b', '#3f9cff', '#ffb14a', '#ff7a2e', '#c4472b'];
const LVR = ['', 'School maths and curiosity', 'Core undergraduate', 'Final year and MSc', 'MSc and early PhD', 'Open questions and frontier methods'];
const lvchip = l => `<span class="lchip"><i style="background:${LVC[l]}"></i>${LVN[l]}</span>`;
const defaultLevel = () => {
  const v = +store.get('jea-h-level'); if (v >= 1 && v <= 5) return v;
  const p = store.get('jet-tree-prof'); return p === 'new' ? 3 : p === 'student' ? 4 : (p === 'researcher' || p === 'research') ? 5 : 4;
};

/* ---------- state: single source of truth ---------- */
const S = {
  layout: 'wide', ch: null, unit: store.get('jea-h-unit') === 'C' ? 'C' : 'K', beat: 'hook', level: clamp(+SW.level || defaultLevel(), 1, 5), theme: store.get('jea-h-theme') || 'auto',
  done: new Set(store.json('jea-h-done', []).filter(x => /^h\d+$/.test(x))), quiz: store.json('jea-h-quiz', {}), pred: store.json('jea-h-pred', {}),
  scene: 'A', pose: 'hero', view: 'xray', cut: null, explode: false,
  cooling: true, flow: 0.0223, tbc: true, film: true, ribs: true, fxCool: true, fxGas: true, play: true,
  tbcT: 150e-6, kT: 1.0, Tg: 1900, Tc: 900, E: 2.5, Dh: 3e-3, limit: 1300,
  lab: false, lcT: 0, iso: false, gasDim: 1, dim: 0, liftoff: 0, chip: false, highlight: null, spin: 0,
  webgl: false, two: false, forced2d: false, tier: 'medium', rm: false, phoneSize: 'normal', hookStep: -1, heroDone: store.get('jea-h-hero') === '1',
  rig: { purge: 0.5, beta: 1, ingress: 0, frame: 0, flood: 0, leak: 0, vane: 0, tip: 0, cav: { rpm: 10000, dT: 50, p: 20e5, n: 3, A: 1, drift: 0.03 } },
  liner: { scheme: 'tile', f: 0.10, P: 4000, L: 1 }
};
try { S.rm = SW.rm === '1' || !!(W_.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}
if (SW.theme === 'light' || SW.theme === 'dark') S.theme = SW.theme;
const bladeOver = () => ({ t_tbc: S.tbc ? S.tbcT : 0, k_tbc: S.kT, eta_max: S.film ? 0.45 : 0, E_rib: S.ribs ? S.E : 1, Tg_mean: S.Tg, Tc_in: S.Tc, Dh: S.Dh, A_ch: 12e-6 * Math.pow(S.Dh / 3e-3, 2) });
const bladeFlow = () => S.cooling ? S.flow : 0;
let BS = null;                     // current blade summary (target)
const LAG = { metal: 1300, tau: 2.3, settled: true };
const tauNow = () => { const o = bladeOver(); return 8700 * 600 * 1.2e-3 * (1 / 4500 + o.t_tbc / o.k_tbc); };

/* ---------- tiny event bus ---------- */
const BUS = {};
const on = (e, f) => (BUS[e] = BUS[e] || []).push(f);
const emit = (e, a) => (BUS[e] || []).forEach(f => safe('ev:' + e, () => f(a)));

/* ---------- tooltip + toast ---------- */
let tipT = 0;
function bindTips(root) {
  $$('[data-tip]', root).forEach(el => {
    if (el._tip) return; el._tip = 1;
    el.addEventListener('pointerenter', ev => { if (ev.pointerType === 'touch') return; const t = $('#tip'); t.textContent = el.dataset.tip; const r = el.getBoundingClientRect(); t.classList.add('on'); const w = t.offsetWidth; t.style.left = clamp(r.left + r.width / 2 - w / 2, 8, innerWidth - w - 8) + 'px'; t.style.top = (r.top > 60 ? r.top - 40 : r.bottom + 8) + 'px'; });
    el.addEventListener('pointerleave', () => $('#tip').classList.remove('on'));
  });
}
let toastT = 0;
function toast(msg, btns, ms) {
  const t = $('#toast'); t.innerHTML = ''; t.appendChild(h('p', { html: msg }));
  if (btns && btns.length) { const b = h('div', { cls: 'tb' }); btns.forEach(([l, f, p]) => b.appendChild(h('button', { cls: 'btn sm ' + (p ? 'p' : 'o'), type: 'button', onclick: () => { t.classList.remove('on'); f && f(); } }, l))); t.appendChild(b); }
  t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms || (btns ? 12000 : 4200));
}

/* ---------- theme colours for canvases ---------- */
function themeCol() {
  const cs = getComputedStyle(D_.documentElement);
  const g = n => cs.getPropertyValue(n).trim();
  return { ink: g('--s-ink'), ink2: g('--s-ink-2'), ink3: g('--s-ink-3'), line: g('--s-line'), tile: g('--tile'), surface: g('--surface'), sheet: g('--sheet'), acc: '#ff4f00', acct: g('--s-accent-text'), cold: g('--s-cold'), hot: g('--s-hot'), ok: g('--s-ok'), bad: g('--s-bad'), warn: g('--s-warn') };
}
function fitCanvas(cv, hpx) {
  const dpr = Math.min(W_.devicePixelRatio || 1, 2), w = Math.max(10, cv.clientWidth || cv.parentNode.clientWidth || 300);
  const hh = hpx || cv.clientHeight || 200;
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(hh * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(hh * dpr); }
  cv.style.height = hh + 'px';
  const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); return { c, w, h: hh };
}
/* incandescence ramp (section 4.8) */
const INC = [[1000, '#6e6a66', 0], [1150, '#7a4a3c', .15], [1300, '#c4472b', .5], [1450, '#ff7a2e', .9], [1600, '#ffd27a', 1.3], [1750, '#fff1d6', 1.6]]
  .map(([T, c, e]) => [T, parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16), e]);
function incRGB(T) {
  if (T <= INC[0][0]) return INC[0].slice(1);
  for (let i = 1; i < INC.length; i++) if (T <= INC[i][0]) { const a = INC[i - 1], b = INC[i], k = (T - a[0]) / (b[0] - a[0]); return [lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k), lerp(a[4], b[4], k)]; }
  return INC[INC.length - 1].slice(1);
}
const incCSS = T => { const c = incRGB(T); return `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`; };
/* scientific heat ramp: blue 900 → white 1300 → red 1900 */
function sciRGB(T) {
  if (T <= 1300) { const k = clamp((T - 900) / 400, 0, 1); return [lerp(63, 255, k), lerp(156, 255, k), 255]; }
  const k = clamp((T - 1300) / 600, 0, 1); return [255, lerp(255, 42, k), lerp(255, 26, k)];
}
const sciCSS = T => { const c = sciRGB(T); return `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`; };
/* coolant ramp */
const CR = [[900, '#3f9cff'], [1000, '#7fb2ff'], [1100, '#e9e6df'], [1200, '#ffb14a']].map(([T, c]) => [T, parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]);
function coolRGB(T) {
  if (T <= 900) return CR[0].slice(1);
  for (let i = 1; i < CR.length; i++) if (T <= CR[i][0]) { const a = CR[i - 1], b = CR[i], k = (T - a[0]) / (b[0] - a[0]); return [lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k)]; }
  return CR[3].slice(1);
}

/* ================================================================
   shared components
   ================================================================ */
/* Slider: label left, live value right, native range, optional ticks */
function Slider(o) {
  const id = 'sl' + Math.random().toString(36).slice(2, 8);
  const wrap = h('div', { cls: 'sl' });
  const out = h('output', { for: id });
  const inp = h('input', { type: 'range', id, min: o.min, max: o.max, step: o.step || 'any', value: o.value });
  wrap.appendChild(h('div', { cls: 'top' }, [h('label', { for: id, html: o.label }), out]));
  wrap.appendChild(inp);
  if (o.ticks) { const t = h('div', { cls: 'ticks' }); o.ticks.forEach(([v, l]) => t.appendChild(h('span', { style: `left:${(v - o.min) / (o.max - o.min) * 100}%`, html: l }))); wrap.appendChild(t); wrap.style.marginBottom = '6px'; }
  const paint = () => { const v = +inp.value; inp.style.setProperty('--p', ((v - o.min) / (o.max - o.min) * 100) + '%'); const txt = o.fmt ? o.fmt(v) : String(v); out.innerHTML = txt; inp.setAttribute('aria-valuetext', String(txt).replace(/<[^>]+>/g, '')); };
  inp.addEventListener('input', () => { paint(); o.onInput && o.onInput(+inp.value); });
  paint();
  wrap.input = inp; wrap.get = () => +inp.value;
  wrap.set = (v, fire) => { inp.value = v; paint(); if (fire) o.onInput && o.onInput(+inp.value); };
  return wrap;
}
/* Segmented: radio semantics */
function Seg(opts, value, onChange, label) {
  const g = h('div', { cls: 'sgs', role: 'radiogroup', 'aria-label': label || 'Options' });
  const btns = opts.map(([v, l]) => {
    const b = h('button', { type: 'button', role: 'radio', 'aria-checked': String(v === value), html: l });
    b.addEventListener('click', () => { g.set(v); onChange && onChange(v); });
    g.appendChild(b); b._v = v; return b;
  });
  g.addEventListener('keydown', e => { if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return; const i = btns.findIndex(b => b.getAttribute('aria-checked') === 'true'); const j = clamp(i + (e.key === 'ArrowRight' ? 1 : -1), 0, btns.length - 1); btns[j].click(); btns[j].focus(); e.preventDefault(); });
  g.set = v => btns.forEach(b => b.setAttribute('aria-checked', String(b._v === v)));
  return g;
}
function Toggle(label, val, onChange) {
  const b = h('button', { type: 'button', cls: 'tgl', 'aria-pressed': String(!!val), html: `<span class="tg"></span><span>${label}</span>` });
  b.addEventListener('click', () => { const v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(v)); onChange && onChange(v); });
  b.set = v => b.setAttribute('aria-pressed', String(!!v));
  return b;
}
/* Predict: question, locked answers, reveal; stored in jea-h-pred */
function Predict(o) {
  const box = h('div', { cls: 'pred' });
  box.appendChild(h('div', { cls: 'eyebrow', html: '<span class="bdot"></span>Predict first' }));
  box.appendChild(h('p', { cls: 'q', html: o.q }));
  const opts = h('div', { cls: 'opts' }); box.appendChild(opts);
  const rev = h('div', { cls: 'reveal', hidden: true }); box.appendChild(rev);
  const L = 'abcdefg';
  const btns = o.opts.map((t, i) => {
    const b = h('button', { type: 'button', cls: 'opt', html: `<span class="ol">${L[i]}</span><span>${t}</span>` });
    b.addEventListener('click', () => choose(i, true)); opts.appendChild(b); return b;
  });
  function choose(i, fresh) {
    btns.forEach((b, j) => { b.disabled = true; b.classList.toggle('pick', j === i); if (o.correct != null && j === o.correct) b.classList.add('right'); });
    if (fresh) { S.pred[o.id] = L[i]; store.set('jea-h-pred', JSON.stringify(S.pred)); }
    const right = o.correct == null || o.correct === i;
    const txt = o.reveal ? o.reveal(i, fresh) : '';
    rev.hidden = false;
    rev.innerHTML = o.plain ? (txt || '') : (o.correct == null ? '' : right ? '<p class="cel">You called it.</p>' : `<p class="cel">You said (${L[i]}). Most people do, and that is why this is worth learning. It is (${L[o.correct]}).</p>`) + (txt || '');
    o.after && o.after(i, fresh);
  }
  box.answered = () => S.pred[o.id] != null;
  if (S.pred[o.id] != null && o.restore !== false) { const i = L.indexOf(S.pred[o.id]); if (i >= 0 && i < btns.length) setTimeout(() => choose(i, false), 0); }
  return box;
}
/* Equation: [[sym]] tokens become tappable */
const GLOSS = {
  q: 'q: heat flow through each square metre, W/m²', h: 'h: how easily heat hops between a surface and the moving fluid, W/m²K', k: 'k: how well the material conducts heat, W/mK',
  t: 't: thickness of the layer, m', R: 'R: resistance to heat flow, m²K/W', 'ε': 'ε: emissivity, 0 (mirror) to 1 (perfectly black)', 'σ': 'σ: the Stefan–Boltzmann constant, 5.67 × 10⁻⁸ W/m²K⁴',
  Nu: 'Nu: the score. How many times better the moving fluid carries heat than the same fluid standing still', Re: 'Re: how wild the flow is. Low: smooth and syrupy. High: turbulent',
  Pr: 'Pr: a fluid property: does it spread momentum or heat more easily? Air 0.7', 'η': 'η: film effectiveness, 0 = no blanket, 1 = wall feels pure coolant',
  M: 'M: blowing ratio, coolant mass flux over gas mass flux', I: 'I: momentum flux ratio, what decides lift-off', DR: 'DR: density ratio, coolant over gas, about 2 in an engine',
  T_aw: 'T_aw: the temperature the wall would reach with no heat flowing through it: what the hot side pulls towards', 'ṁ': 'ṁ: mass flow, kg/s', cp: 'cp: heat needed to warm 1 kg by 1 K, J/kgK',
  E: 'E: how much the ribs multiply heat transfer over a smooth pipe', f: 'f: friction factor, how much pressure the passage eats', 'Δp': 'Δp: pressure lost along the passage, Pa',
  'β': 'β: swirl ratio, how fast the air goes round compared with the disc', U: 'U: the blade root speed, m/s', 'Φ₀/Φ_min': 'Φ₀/Φ_min: sealing flow as a fraction of what a perfect seal needs',
  NTU: 'NTU: how much exchanger surface you bought, relative to the weaker stream', 'C_min': 'C_min: ṁ·cp of the weaker stream, W/K', 'τ': 'τ: time constant, the time to lose 63% of the excess temperature',
  Bi: 'Bi: Biot number, how hard heat is pushed in compared with how easily it spreads inside', Gr: 'Gr: Grashof number, buoyancy against viscosity', Ra: 'Ra: Rayleigh number, Pr × Gr: how strongly buoyancy drives convection', Ro: 'Ro: Rossby number, throughflow speed over bore speed',
  'ε_gas': 'ε_gas: how "black" the flame is: how strongly the gas radiates', 'T_3': 'T_3: compressor delivery temperature, the cooling air', 'ω': 'ω: relaxation, how much of the new answer to believe', B: 'B: numerical Biot number, h_g times the resistance behind the surface'
};
function eqBlock(lines, extra) {
  const wrap = h('div');
  const pre = h('div', { cls: 'eq', role: 'group', 'aria-label': 'Equation' });
  const m = h('p', { cls: 'eqm', 'aria-live': 'polite' });
  const g = Object.assign({}, GLOSS, extra || {});
  pre.innerHTML = esc(lines).replace(/\[\[(.+?)\]\]/g, (_, s) => `<span class="sym" tabindex="0" role="button" data-g="${s}">${s}</span>`).replace(/\^\{(.+?)\}/g, '<sup>$1</sup>');
  /* a symbol is a few px wide: a tap within 22 px goes to the nearest one (a keyboard click has no position) */
  const near = e => { const s = e.target.closest('.sym'); if (s || (!e.clientX && !e.clientY)) return s; let b = null, bd = 22; $$('.sym', pre).forEach(x => { const r = x.getBoundingClientRect(), d = Math.max(Math.abs(r.left + r.width / 2 - e.clientX) - Math.max(0, r.width / 2 - 22), Math.abs(r.top + r.height / 2 - e.clientY)); if (d <= bd) { bd = d; b = x; } }); return b; };
  pre.addEventListener('click', e => { const s = near(e); if (!s) return; $$('.sym', pre).forEach(x => x.classList.toggle('on', x.dataset.g === s.dataset.g)); m.textContent = g[s.dataset.g] || s.dataset.g; });
  pre.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('sym')) { e.preventDefault(); e.target.click(); } });
  m.textContent = 'Tap any highlighted symbol for its meaning.';
  wrap.appendChild(pre); wrap.appendChild(m); return wrap;
}
/* Worked: each step behind "Next step" */
function Worked(title, steps) {
  const box = h('div', { cls: 'wk' });
  if (title) box.appendChild(h('p', { cls: 'wt', html: 'Worked example: ' + title }));
  const ol = h('ol'); box.appendChild(ol);
  let shown = 1;
  const row = h('div', { cls: 'brow' });
  const nx = h('button', { type: 'button', cls: 'btn o sm', html: 'Next step' + ico('down') });
  const all = h('button', { type: 'button', cls: 'btn o sm', text: 'Show all' });
  row.appendChild(nx); row.appendChild(all); box.appendChild(row);
  const paint = () => { ol.innerHTML = ''; steps.slice(0, shown).forEach((s, i) => ol.appendChild(h('li', { cls: i === steps.length - 1 && shown === steps.length ? 'ans' : '', html: s }))); row.hidden = shown >= steps.length; };
  nx.addEventListener('click', () => { shown++; paint(); });
  all.addEventListener('click', () => { shown = steps.length; paint(); });
  paint(); return box;
}
/* Aside "Wait, what?" */
const Aside = (items) => items.map(t => `<div class="aside"><p class="at">Wait, what?</p>${t.split('\n\n').map(p => `<p>${p}</p>`).join('')}</div>`).join('');
const Refs = list => `<ul class="refs">${list.map(r => `<li>${r}</li>`).join('')}</ul>`;
/* SeeIt button */
function SeeIt(label, pose, extra) {
  const b = h('button', { type: 'button', cls: 'seeit', html: ico('target') + (label || 'See it on the blade') });
  b.addEventListener('click', () => { if (S.layout === 'phone' && S.phoneSize === 'mini') setPhoneSize('normal'); emit('seeit', { pose, extra }); });
  return b;
}
/* Quiz: one question at a time */
function Quiz(chId, qs) {
  const box = h('div', { cls: 'quiz' });
  let qi = 0; const first = (S.quiz[chId] && S.quiz[chId].length === qs.length) ? S.quiz[chId].slice() : new Array(qs.length).fill(null);
  const L = 'abcd';
  function paint() {
    box.innerHTML = '';
    if (qi >= qs.length) {
      const n = first.filter(x => x === 1).length;
      box.appendChild(h('p', { cls: 'qq', html: `${n} of ${qs.length} first time. Mark this chapter as learned?` }));
      const r = h('div', { cls: 'brow' });
      r.appendChild(h('button', { type: 'button', cls: 'btn p', html: ico('check') + (S.done.has(chId) ? 'Learned' : 'Mark as learned'), onclick: () => { setDone(chId, true); paint(); } }));
      r.appendChild(h('button', { type: 'button', cls: 'btn o', text: 'Try the questions again', onclick: () => { qi = 0; paint(); } }));
      box.appendChild(r); return;
    }
    const Q = qs[qi]; let tried = false;
    box.appendChild(h('p', { cls: 'qn', text: `Question ${qi + 1} of ${qs.length}` }));
    box.appendChild(h('p', { cls: 'qq', html: Q.q }));
    const opts = h('div', { cls: 'opts', role: 'group' }); box.appendChild(opts);
    const why = h('p', { cls: 'why', 'aria-live': 'polite' }); box.appendChild(why);
    const nx = h('div', { cls: 'brow', hidden: true }); box.appendChild(nx);
    Q.o.forEach(([t, ok, ex], i) => {
      const b = h('button', { type: 'button', cls: 'opt', html: `<span class="ol">${L[i]}</span><span>${t}<span class="ex" hidden></span></span>` });
      b.addEventListener('click', () => {
        if (b.disabled) return;
        if (!tried) { first[qi] = ok ? 1 : 0; S.quiz[chId] = first; store.set('jea-h-quiz', JSON.stringify(S.quiz)); }
        tried = true;
        if (ok) {
          b.classList.add('right'); b.querySelector('.ol').textContent = '✓';
          $$('.opt', opts).forEach(x => x.disabled = true);
          why.innerHTML = '<b class="cold" style="color:var(--s-ok)">Right.</b> ' + (ex || '');
          nx.hidden = false; nx.innerHTML = ''; nx.appendChild(h('button', { type: 'button', cls: 'btn p sm', html: (qi + 1 < qs.length ? 'Next question' : 'Finish') + ico('next'), onclick: () => { qi++; paint(); } }));
        } else {
          b.classList.add('wrong'); b.disabled = true; const e = b.querySelector('.ex'); e.hidden = false; e.textContent = ex || 'Not quite. Try another.';
          why.textContent = 'Not quite. Read why, then try again.';
        }
      });
      opts.appendChild(b);
    });
  }
  paint(); return box;
}
/* Staircase SVG (section 4.2) */
function Staircase() {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = D_.createElementNS(NS, 'svg'); svg.setAttribute('class', 'stair'); svg.setAttribute('role', 'img');
  let last = null;
  svg.draw = (ws, opt) => {
    opt = opt || {}; last = [ws, opt];
    const W = svg.clientWidth || 440, H = svg.clientHeight || 220; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const yT = T => lerp(H - 34, 40, (clamp(T, 800, 2000) - 800) / 1200), tv = T => S.unit === 'C' ? fmt(T - 273.15) : fmt(T);
    const L = 54, Rr = W - 6, film = (opt.eta || 0) > 0.001;
    const bands = [['hot gas', '#ff7a2e22'], ...(film ? [['film', '#3f9cff33']] : []), ['coating', '#e9e6df'], ['metal', '#8f969e66'], ['coolant', '#3f9cff26']];
    const noCoat = !(ws.R[1] > 1e-9), wts = (film ? [1.1, .5, .8, .9, 1.1] : [1.25, .85, 1, 1.2]).slice(); if (noCoat) wts[film ? 2 : 1] = 0.14; const sw = wts.reduce((a, b) => a + b, 0);
    let x = L; const bx = bands.map((b, i) => { const w = (Rr - L) * wts[i] / sw; const r = [x, w]; x += w; return r; });
    let s = '';
    s += `<defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#c9c3b6" stroke-width="2"/></pattern></defs>`;
    bands.forEach((b, i) => { if (b[0] === 'coating' && noCoat) return; s += `<rect x="${bx[i][0]}" y="30" width="${bx[i][1]}" height="${H - 58}" fill="${b[1]}"/>`; if (b[0] === 'coating') s += `<rect x="${bx[i][0]}" y="30" width="${bx[i][1]}" height="${H - 58}" fill="url(#hatch)" opacity=".5"/>`; });
    [900, 1300, 1600, 1900].forEach(T => { s += `<line class="gl" x1="${L}" x2="${Rr}" y1="${yT(T)}" y2="${yT(T)}"/><text x="${L - 6}" y="${yT(T) + 5}" text-anchor="end" style="fill:var(--s-ink-3)">${tv(T)}</text>`; }); s += `<text x="${L - 6}" y="20" text-anchor="end" style="fill:var(--s-ink-2);font-weight:600">${S.unit === 'C' ? '°C' : 'K'}</text>`;
    s += `<line class="lim" x1="${L}" x2="${Rr}" y1="${yT(1600)}" y2="${yT(1600)}" stroke="#e5281a"/><line class="lim" x1="${L}" x2="${Rr}" y1="${yT(1300)}" y2="${yT(1300)}" stroke="var(--s-ink-2)"/>`;
    const T = ws.T, Tg = opt.Tg || T[0];
    /* nodes: gas far, (film) , coating surface, metal hot, metal cold, coolant far */
    const gi = 0, ci = film ? 2 : 1, mi = ci + 1, ki = mi + 1;
    const pts = [];
    pts.push([bx[gi][0] + 4, yT(Tg)]);
    if (film) { pts.push([bx[1][0], yT(Tg)]); pts.push([bx[1][0] + bx[1][1] * .5, yT(ws.Taw)]); }
    const cx0 = bx[ci][0];
    pts.push([cx0 - 2, yT(T[1])]);
    pts.push([bx[mi][0], yT(T[2])]); pts.push([bx[ki][0], yT(T[3])]);
    pts.push([bx[ki][0] + bx[ki][1] - 4, yT(T[4])]);
    const gasPath = `M${pts[0][0]},${pts[0][1]} ` + (film ? `L${pts[1][0]},${pts[1][1]} Q${pts[2][0]},${pts[1][1]} ${pts[2][0]},${pts[2][1]} L${pts[3][0] - 4},${pts[3][1] - (pts[3][1] - pts[2][1]) * .2} ` : `C${pts[0][0] + (cx0 - pts[0][0]) * .7},${pts[0][1]} ${cx0 - 10},${pts[1][1] - 10} ${pts[1][0]},${pts[1][1]} `) +
      `L${pts[film ? 3 : 1][0]},${pts[film ? 3 : 1][1]}`;
    const ip = film ? 3 : 1;
    const rest = ` L${pts[ip + 1][0]},${pts[ip + 1][1]} L${pts[ip + 2][0]},${pts[ip + 2][1]} C${pts[ip + 2][0] + 20},${pts[ip + 3][1]} ${pts[ip + 3][0] - 30},${pts[ip + 3][1]} ${pts[ip + 3][0]},${pts[ip + 3][1]}`;
    const over = T[2] > (opt.limit || 1300) + 0.5;
    s += `<path class="ln${over ? ' over' : ''}" d="${gasPath}${rest}"/>`;
    const lab = (x, y, t, a) => `<text x="${x}" y="${y}" text-anchor="${a || 'middle'}">${t}</text>`;
    s += `<circle class="node" cx="${pts[ip][0]}" cy="${pts[ip][1]}" r="4"/><circle class="node" cx="${pts[ip + 1][0]}" cy="${pts[ip + 1][1]}" r="5"/><circle class="node" cx="${pts[ip + 2][0]}" cy="${pts[ip + 2][1]}" r="4"/>`;
    const tY = (y, up) => clamp(up ? y - 9 : y + 19, 46, H - 40);
    s += lab(bx[gi][0] + 6, clamp(pts[0][1] + 19, 50, H - 40), tv(Tg), 'start');
    if (film) s += lab(pts[2][0] + 4, tY(pts[2][1], 0), tv(ws.Taw), 'start');
    if (!noCoat) s += lab(pts[ip][0] - 6, tY(pts[ip][1], 0), tv(T[1]), 'end');
    s += `<text x="${pts[ip + 1][0] + 4}" y="${tY(pts[ip + 1][1], 1)}" text-anchor="start" style="font-weight:700;fill:${over ? '#e5281a' : 'var(--s-ink)'}">${tv(T[2])}</text>`;
    s += lab(pts[ip + 2][0] + 4, tY(pts[ip + 2][1], 0), tv(T[3]), 'start');
    s += lab(bx[ki][0] + bx[ki][1] - 6, tY(pts[ip + 3][1], 1), tv(T[4]), 'end');
    /* resistance share bars */
    const tot = ws.sR, drops = ws.drops, segs = [[gi, 0], [ci, 1], [mi, 2], [ki, 3]];
    segs.forEach(([bi, ri]) => { if (ri === 1 && noCoat) return; const w = Math.max(2, bx[bi][1] * .86 * ws.R[ri] / tot * 2.2); const x0 = bx[bi][0] + bx[bi][1] * .07; s += `<rect x="${x0}" y="${H - 24}" width="${Math.min(w, bx[bi][1] * .86)}" height="5" rx="2.5" fill="var(--accent)" style="transition:width .25s"/><text x="${x0}" y="${H - 2}" text-anchor="start" style="font-size:14px;fill:var(--s-ink-2)">${ws.q > 1 && drops[ri] >= 0.5 ? '−' + fmt(drops[ri]) : '0'}</text>`; });
    bands.forEach((b, i) => { if (b[0] === 'coating' && noCoat) return; s += `<text class="lab" x="${bx[i][0] + bx[i][1] / 2}" y="20" text-anchor="middle">${b[0]}</text>`; });
    svg.innerHTML = s;
    svg.setAttribute('aria-label', `Temperature staircase: gas ${fmt(Tg)} K, coating surface ${fmt(T[1])} K, metal hot side ${fmt(T[2])} K, metal cold side ${fmt(T[3])} K, coolant ${fmt(T[4])} K. Heat flux ${fmt(ws.q / 1e6, 2)} MW per square metre.`);
  };
  svg.redraw = () => last && svg.draw(last[0], last[1]);
  return svg;
}
/* Chart: light canvas line chart with direct labels */
function Chart(hpx) {
  const cv = h('canvas', { cls: 'wcv' }); cv.style.height = hpx + 'px';
  let spec = null;
  cv.draw = sp => {
    if (sp) spec = sp; if (!spec) return; sp = spec;
    const { c, w, h: H } = fitCanvas(cv, hpx); const C = themeCol();
    c.clearRect(0, 0, w, H);
    const pl = sp.pl || 58, pr = sp.pr || 16, pt = sp.pt || 14, pb = sp.pb || 42;
    const tx = v => sp.xlog ? Math.log10(v) : v, ty = v => sp.ylog ? Math.log10(v) : v;
    const X = v => pl + (tx(v) - tx(sp.x[0])) / (tx(sp.x[1]) - tx(sp.x[0])) * (w - pl - pr);
    const Y = v => H - pb - (ty(v) - ty(sp.y[0])) / (ty(sp.y[1]) - ty(sp.y[0])) * (H - pt - pb);
    cv._X = X; cv._Y = Y; cv._inv = px => { const f = (px - pl) / (w - pl - pr); const v = tx(sp.x[0]) + f * (tx(sp.x[1]) - tx(sp.x[0])); return sp.xlog ? Math.pow(10, v) : v; };
    c.font = '500 14px "JetBrains Mono",ui-monospace,monospace'; c.lineWidth = 1;
    c.strokeStyle = C.line; c.fillStyle = C.ink3; c.textAlign = 'center';
    (sp.xt || []).forEach(v => { const x = X(v); c.beginPath(); c.moveTo(x, pt); c.lineTo(x, H - pb); c.stroke(); c.fillText(sp.xf ? sp.xf(v) : fmt(v), x, H - pb + 18); });
    c.textAlign = 'right';
    (sp.yt || []).forEach(v => { const y = Y(v); c.beginPath(); c.moveTo(pl, y); c.lineTo(w - pr, y); c.stroke(); c.fillText(sp.yf ? sp.yf(v) : fmt(v), pl - 6, y + 5); });
    c.font = '500 14px "Inter Tight",system-ui,sans-serif'; c.fillStyle = C.ink2; c.textAlign = 'center';
    if (sp.xl) c.fillText(sp.xl, pl + (w - pl - pr) / 2, H - 4);
    if (sp.yl) { c.save(); c.translate(14, pt + (H - pt - pb) / 2); c.rotate(-Math.PI / 2); c.fillText(sp.yl, 0, 0); c.restore(); }
    c.save(); c.beginPath(); c.rect(pl, pt - 2, w - pl - pr, H - pt - pb + 4); c.clip();
    (sp.bands || []).forEach(b => { c.fillStyle = b.c; c.fillRect(X(b.x0), pt, X(b.x1) - X(b.x0), H - pt - pb); });
    (sp.hl || []).forEach(l => { c.strokeStyle = l.c || C.ink2; c.setLineDash([5, 4]); c.lineWidth = 1.5; c.beginPath(); c.moveTo(pl, Y(l.y)); c.lineTo(w - pr, Y(l.y)); c.stroke(); c.setLineDash([]); });
    (sp.vl || []).forEach(l => { c.strokeStyle = l.c || C.ink2; c.setLineDash([5, 4]); c.lineWidth = 1.5; c.beginPath(); c.moveTo(X(l.x), pt); c.lineTo(X(l.x), H - pb); c.stroke(); c.setLineDash([]); });
    (sp.lines || []).forEach(L => {
      if (!L.pts || L.pts.length < 2) return;
      c.strokeStyle = L.c || C.acc; c.lineWidth = L.w || (L.ghost ? 2 : 3); c.globalAlpha = L.ghost ? .35 : 1; c.setLineDash(L.dash || []);
      c.beginPath(); L.pts.forEach((p, i) => { const x = X(p[0]), y = Y(p[1]); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
    });
    (sp.dots || []).forEach(d => { c.fillStyle = d.c || C.ink; c.beginPath(); c.arc(X(d.x), Y(d.y), d.r || 3, 0, 7); c.fill(); });
    c.restore();
    c.font = '500 14px "Inter Tight",system-ui,sans-serif';
    const placed = [];
    (sp.lines || []).forEach(L => {
      if (!L.label || !L.pts || !L.pts.length) return;
      const p = L.lp != null ? L.pts[Math.round(clamp(L.lp, 0, 1) * (L.pts.length - 1))] : L.pts[L.pts.length - 1];
      let x = X(p[0]) + (L.dx || 0), y = Y(p[1]) + (L.dy || -8);
      c.textAlign = L.align || 'right';
      for (const q of placed) if (Math.abs(q[1] - y) < 16 && Math.abs(q[0] - x) < 120) y = q[1] + (y >= q[1] ? 16 : -16);
      y = clamp(y, pt + 12, H - pb - 4); placed.push([x, y]);
      c.fillStyle = L.lc || L.c || C.ink; c.globalAlpha = L.ghost ? .7 : 1; c.fillText(L.label, clamp(x, pl + 4, w - pr), y); c.globalAlpha = 1;
    });
    (sp.hl || []).forEach(l => { if (!l.label) return; c.fillStyle = l.c || C.ink2; c.textAlign = l.align || 'right'; c.fillText(l.label, l.align === 'left' ? pl + 6 : w - pr - 4, Y(l.y) - 6); });
    (sp.vl || []).forEach(l => { if (!l.label) return; c.fillStyle = l.c || C.ink2; c.textAlign = 'left'; c.fillText(l.label, X(l.x) + 5, l.bottom ? H - pb - 8 : pt + 14); });
    (sp.marks || []).forEach(m => {
      const x = X(m.x), y = Y(m.y); c.fillStyle = m.c || C.acc; c.strokeStyle = C.surface; c.lineWidth = 2;
      c.beginPath(); c.arc(x, y, m.r || 6, 0, 7); c.fill(); c.stroke();
      if (m.ring) { c.strokeStyle = m.c || C.acc; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 12, 0, 7); c.stroke(); }
      if (m.label) { c.font = '500 14px "JetBrains Mono",ui-monospace,monospace'; c.fillStyle = C.ink; const tw = c.measureText(m.label).width; const lx = clamp(x + (m.left ? -14 - tw : 14), pl + 2, w - pr - tw - 2); c.textAlign = 'left'; c.fillText(m.label, lx, clamp(y + (m.dy == null ? -12 : m.dy), pt + 14, H - pb - 4)); }
    });
  };
  on('theme', () => cv.isConnected && cv.draw());
  on('resize', () => cv.isConnected && cv.draw());
  return cv;
}
const card = (cls, html) => { const c = h('section', { cls: 'card ' + (cls || '') }); if (html) c.innerHTML = html; return c; };
const tilesHTML = arr => `<div class="tiles">${arr.map(([v, l, c]) => `<div class="tile ${c || ''}"><div class="v">${v}</div><div class="l">${l}</div></div>`).join('')}</div>`;
function Tiles(n) { const d = h('div', { cls: 'tiles' }); d.set = arr => { d.innerHTML = arr.map(([v, l, c]) => `<div class="tile ${c || ''}"><div class="v">${v}</div><div class="l">${l}</div></div>`).join(''); }; return d; }
function Missions(list) {
  const box = h('div', { cls: 'missions' });
  const rows = list.map(([t, db]) => { const r = h('div', { cls: 'mission', html: `<span class="mk" aria-hidden="true">✓</span><div><div>${t}</div><div class="db">${db}</div></div>` }); box.appendChild(r); return r; });
  box.tick = (i, v) => { if (v && !rows[i].classList.contains('done')) { rows[i].classList.add('done'); rows[i].setAttribute('aria-label', 'Done'); } };
  box.isDone = i => rows[i].classList.contains('done');
  return box;
}
