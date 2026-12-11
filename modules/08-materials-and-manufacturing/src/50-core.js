/* ===== core: utilities, state, storage, chart ===== */
const W_ = window, D_ = document;
const $ = (s, r) => (r || D_).querySelector(s), $$ = (s, r) => Array.from((r || D_).querySelectorAll(s));
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const now = () => performance.now();
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = (x, d) => { if (x == null || !isFinite(x)) return '—'; d = d == null ? 0 : d; return Number(x).toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d }); };
const sig = (x, n) => { if (!isFinite(x)) return '∞'; if (x === 0) return '0'; const p = Math.pow(10, (n || 3) - Math.ceil(Math.log10(Math.abs(x)))); const v = Math.round(x * p) / p; return Math.abs(v) >= 1000 ? fmt(v) : String(+v.toPrecision(n || 3)); };
const h = (tag, attrs, html) => { const e = D_.createElement(tag); if (attrs) for (const k in attrs) { if (k === 'cls') e.className = attrs[k]; else if (k.startsWith('on')) e.addEventListener(k.slice(2), attrs[k]); else e.setAttribute(k, attrs[k]); } if (html != null) e.innerHTML = html; return e; };
const errlog = [];
function safe(name, fn) { try { return fn(); } catch (e) { errlog.push(name + ': ' + (e && e.message)); try { console.error('[' + name + ']', e); } catch (_) {} } }
const RAMP = [[0, '#3f9cff'], [.15, '#8fd0ff'], [.37, '#ffd9a0'], [.60, '#ff9a3c'], [.82, '#ff4f00'], [1, '#fff1d6']];
const hex2 = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const RAMPC = RAMP.map(r => [r[0], hex2(r[1])]);
function rampRGB(T) { const t = clamp((T - 15) / 1585, 0, 1); let i = 1; while (i < RAMPC.length - 1 && t > RAMPC[i][0]) i++; const a = RAMPC[i - 1], b = RAMPC[i], u = (t - a[0]) / (b[0] - a[0]); return [0, 1, 2].map(k => Math.round(lerp(a[1][k], b[1][k], u))); }
const ramp = T => { const c = rampRGB(T); return 'rgb(' + c.join(',') + ')'; };
const rand = (s => () => (s = (s * 16807) % 2147483647) / 2147483647);
const lnPrng = seed => rand(seed || 7);

/* icons */
const IC = {
  chevR: '<path d="M9 6l6 6-6 6"/>', chevL: '<path d="M15 6l-6 6 6 6"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>',
  tick: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  hand: '<path d="M9 11V5a1.5 1.5 0 0 1 3 0v6M12 10V4a1.5 1.5 0 0 1 3 0v7M15 10.5V6a1.5 1.5 0 0 1 3 0v8a6 6 0 0 1-6 6h-1a6 6 0 0 1-5-2.7L3.5 14a1.5 1.5 0 0 1 2.4-1.8L9 15"/>',
  lab: '<path d="M4 4h16v16H4zM4 9h16M9 9v11"/>', expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  play: '<path d="M7 5l12 7-12 7z"/>', pause: '<path d="M8 5v14M16 5v14"/>', reset: '<path d="M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4"/>',
  step: '<path d="M6 5l9 7-9 7zM18 5v14"/>', pin: '<path d="M12 21v-6M7 4h10l-1.5 6.5L18 15H6l2.5-4.5z"/>',
  warn: '<path d="M12 4l9 16H3zM12 10v4M12 17.5v.5"/>', eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  zoom: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5M8.5 11h5M11 8.5v5"/>', book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 5v16"/>',
  nb: '<path d="M6 3h11a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6zM9 3v18M12 8h4M12 12h4"/>', spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>',
  lattice: '<path d="M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9z"/><path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9"/>'
};
const ico = (k, cls) => `<svg class="ico${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true">${IC[k] || ''}</svg>`;
const dotsH = (l, cls) => `<span class="${cls || 'dots'}" aria-hidden="true">${[1, 2, 3, 4, 5].map(i => `<i${i <= l ? ' class="f"' : ''}></i>`).join('')}</span>`;
const lpill = l => `<span class="lpill">${dotsH(l)}<span class="lvn">${LEVELS[l - 1][0]}</span></span>`;

/* switches from hash */
const SW = {};
try { location.hash.replace(/^#/, '').split(/[&]/).forEach(p => { if (!p) return; const m = p.match(/^([a-z0-9]+)(?:[=/](.*))?$/i); if (m) SW[m[1]] = m[2] == null ? '1' : decodeURIComponent(m[2]); }); } catch (e) {}

/* storage */
const ST = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  json(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
};
const XST = Object.assign({ step: {}, quiz: {}, sims: {}, zoomMax: 0, surprises: [], last: null, stop: 0, tricks: [] }, ST.json('jet-x-state', {}));
const saveX = () => ST.set('jet-x-state', JSON.stringify(XST));
let LEARNED = new Set((ST.json('jet-tree-learned', []) || []).filter(x => typeof x === 'string'));
function setLearned(id, on) {
  LEARNED = new Set((ST.json('jet-tree-learned', []) || []).filter(x => typeof x === 'string').concat([...LEARNED]));
  if (on) LEARNED.add(id); else LEARNED.delete(id);
  ST.set('jet-tree-learned', JSON.stringify([...LEARNED]));
}
const isL = id => LEARNED.has(id);

const S = {
  mode: 'zoom', z: 1, zT: 1, cap: 'hero', level: clamp(+ST.get('jet-x-level', 2) || 2, 1, 5), theme: ST.get('jet-x-theme', 'system'),
  view: 'contents', cur: null, chap: 0, step: 0, rm: false, gl: false, fam: null, cool: true, coat: true, grain: 0, weak: false,
  tbc: 150, gpf: 0.70, raft: false, order: true, slip: 0, hi: [], proc: false, labOpen: null, detent: 1, colBy: 'mat', aged: false, l4slice: true, l5cell: false, xray: false, cue: null, stageDim: false
};
if (SW.level) S.level = clamp(+SW.level || 2, 1, 5);
if (SW.theme) S.theme = SW.theme;
try { S.rm = SW.rm === '1' || W_.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

/* layout */
const LAY = { cls: 'wide', w: 1280, h: 800 };
function computeLayout() {
  const w = W_.innerWidth, hh = W_.innerHeight, a = $('#app');
  LAY.w = w; LAY.h = hh; LAY.cls = w < 600 ? 'phone' : w < 1100 ? 'pane' : 'wide';
  a.classList.remove('phone', 'pane', 'wide'); a.classList.add(LAY.cls);
  a.classList.toggle('tiny', w < 360);
}
const isPhone = () => LAY.cls === 'phone';

/* colours for canvases */
function cols(el) {
  const cs = getComputedStyle(el || D_.body), g = n => cs.getPropertyValue(n).trim();
  return { ink: g('--s-ink'), ink2: g('--s-ink-2'), ink3: g('--s-ink-3'), line: g('--s-line'), acc: '#ff4f00', accT: g('--s-accent-text'), surf: g('--surface'), sheet: g('--sheet'), tile: g('--tile'), cold: '#3f9cff' };
}

/* ---------- chart helper ---------- */
function niceTicks(a, b, n) { const span = b - a, step0 = span / (n || 5), mag = Math.pow(10, Math.floor(Math.log10(step0))), r = step0 / mag, st = (r < 1.5 ? 1 : r < 3 ? 2 : r < 7 ? 5 : 10) * mag; const out = []; for (let v = Math.ceil(a / st - 1e-9) * st; v <= b + 1e-9; v += st) out.push(+v.toPrecision(12)); return out; }
function logTicks(a, b) { const out = []; for (let e = Math.ceil(Math.log10(a) - 1e-9); e <= Math.log10(b) + 1e-9; e++) out.push(Math.pow(10, e)); return out; }
const supN = n => String(n).replace(/-/g, '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
const logLab = v => { const e = Math.round(Math.log10(v)); return e >= 0 && e <= 4 ? fmt(v) : e === -1 ? '0.1' : e === -2 ? '0.01' : '10' + supN(e); };
function Chart(host, o) {
  const wrap = h('div', { cls: 'cv' }), cv = h('canvas', { role: 'img', 'aria-label': o.aria || 'Chart' });
  wrap.appendChild(cv); host.appendChild(wrap);
  const ch = { o, cv, wrap, w: 300, h: o.h || 260, ptr: null, C: null };
  const pad = Object.assign({ l: 58, r: 16, t: 14, b: 46 }, o.pad || {});
  ch.pad = pad;
  const ax = (a, px0, px1) => a.log ? (v => px0 + (Math.log10(v) - Math.log10(a.min)) / (Math.log10(a.max) - Math.log10(a.min)) * (px1 - px0)) : (v => px0 + (v - a.min) / (a.max - a.min) * (px1 - px0));
  const iax = (a, px0, px1) => a.log ? (p => Math.pow(10, Math.log10(a.min) + (p - px0) / (px1 - px0) * (Math.log10(a.max) - Math.log10(a.min)))) : (p => a.min + (p - px0) / (px1 - px0) * (a.max - a.min));
  ch.setup = () => { ch.X = ax(o.x, pad.l, ch.w - pad.r); ch.Y = ax(o.y, ch.h - pad.b, pad.t); ch.iX = iax(o.x, pad.l, ch.w - pad.r); ch.iY = iax(o.y, ch.h - pad.b, pad.t); };
  ch.size = () => {
    const w = Math.max(200, wrap.clientWidth || 300); ch.w = w; ch.h = typeof o.h === 'function' ? o.h(w) : (o.h || 260);
    if (isPhone() && ch.h < 240 && !o.small) ch.h = 240;
    wrap.style.height = ch.h + 'px';
    const dpr = Math.min(2, W_.devicePixelRatio || 1); cv.width = Math.round(w * dpr); cv.height = Math.round(ch.h * dpr);
    ch.ctx = cv.getContext('2d'); ch.ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ch.setup();
  };
  ch.line = (pts, c, w, dash, close) => { const x = ch.ctx; if (!pts.length) return; x.beginPath(); x.setLineDash(dash || []); pts.forEach((p, i) => { const X = ch.X(p[0]), Y = ch.Y(p[1]); i ? x.lineTo(X, Y) : x.moveTo(X, Y); }); if (close) x.closePath(); x.strokeStyle = c; x.lineWidth = w || 1.5; x.lineJoin = 'round'; x.stroke(); x.setLineDash([]); };
  ch.fillPoly = (pts, c) => { const x = ch.ctx; x.beginPath(); pts.forEach((p, i) => { const X = ch.X(p[0]), Y = ch.Y(p[1]); i ? x.lineTo(X, Y) : x.moveTo(X, Y); }); x.closePath(); x.fillStyle = c; x.fill(); };
  ch.text = (s, X, Y, c, al, f) => { const x = ch.ctx; x.font = f || '500 14px "JetBrains Mono",monospace'; x.fillStyle = c; x.textAlign = al || 'left'; x.textBaseline = 'middle'; x.fillText(s, X, Y); };
  ch.label = (s, X, Y, c, al) => { const x = ch.ctx; x.font = '500 14px "Inter Tight",system-ui,sans-serif'; const w = x.measureText(s).width; let L = al === 'right' ? X - w : al === 'center' ? X - w / 2 : X; L = clamp(L, pad.l + 2, ch.w - pad.r - w - 2); const T = clamp(Y, pad.t + 9, ch.h - pad.b - 9); x.fillStyle = ch.C.sheet + 'd9'; x.fillRect(L - 3, T - 9, w + 6, 18); ch.text(s, L, T, c, 'left', x.font); return [L, T, w]; };
  ch.dot = (X, Y, r, c, ring) => { const x = ch.ctx; x.beginPath(); x.arc(X, Y, r, 0, 7); if (ring) { x.lineWidth = 2; x.strokeStyle = c; x.stroke(); } else { x.fillStyle = c; x.fill(); } };
  ch.axes = () => {
    const x = ch.ctx, C = ch.C, X0 = pad.l, X1 = ch.w - pad.r, Y0 = ch.h - pad.b, Y1 = pad.t;
    x.font = '500 14px "JetBrains Mono",monospace'; x.lineWidth = 1;
    const xt = o.x.ticks || (o.x.log ? logTicks(o.x.min, o.x.max) : niceTicks(o.x.min, o.x.max, ch.w < 420 ? 4 : 6));
    const yt = o.y.ticks || (o.y.log ? logTicks(o.y.min, o.y.max) : niceTicks(o.y.min, o.y.max, ch.h < 260 ? 4 : 5));
    const yf = o.y.fmt || (o.y.log ? logLab : (t => fmt(t, Math.abs(t) < 1 && t !== 0 ? 1 : 0)));
    if (!(o.pad && o.pad.l)) { const need = Math.max(48, Math.ceil(Math.max(...yt.map(v => x.measureText(yf(v)).width)) + 34)); if (need !== pad.l) { pad.l = need; ch.setup(); return ch.axes(); } }
    x.strokeStyle = C.line; x.beginPath();
    yt.forEach(v => { const Y = Math.round(ch.Y(v)) + .5; x.moveTo(X0, Y); x.lineTo(X1, Y); });
    x.stroke();
    x.strokeStyle = C.ink3; x.beginPath(); x.moveTo(X0 + .5, Y1); x.lineTo(X0 + .5, Y0 + .5); x.lineTo(X1, Y0 + .5); x.stroke();
    x.fillStyle = C.ink2; x.textBaseline = 'top'; x.textAlign = 'center';
    let lastR = -1e9; xt.forEach(v => { const X = ch.X(v), s = (o.x.fmt || (o.x.log ? logLab : (t => fmt(t, Math.abs(t) < 1 && t !== 0 ? (Math.abs(t) < .01 ? 3 : 1) : 0))))(v), w = x.measureText(s).width; if (X - w / 2 < lastR + 6 || X + w / 2 > ch.w) return; x.fillText(s, X, Y0 + 6); lastR = X + w / 2; });
    x.textAlign = 'right'; x.textBaseline = 'middle';
    yt.forEach(v => x.fillText(yf(v), X0 - 6, ch.Y(v)));
    x.font = '500 14px "Inter Tight",system-ui,sans-serif'; x.fillStyle = C.ink2; x.textAlign = 'center'; x.textBaseline = 'bottom';
    x.fillText(o.x.label, (X0 + X1) / 2, ch.h - 2);
    x.save(); x.translate(13, (Y0 + Y1) / 2); x.rotate(-Math.PI / 2); x.textBaseline = 'middle'; x.fillText(o.y.label, 0, 0); x.restore();
  };
  ch.clipOn = () => { const x = ch.ctx; x.save(); x.beginPath(); x.rect(pad.l, pad.t - 2, ch.w - pad.l - pad.r, ch.h - pad.b - pad.t + 4); x.clip(); };
  ch.clipOff = () => ch.ctx.restore();
  ch.draw = () => {
    if (!ch.ctx) ch.size(); ch.C = cols(host); const x = ch.ctx; x.clearRect(0, 0, ch.w, ch.h);
    if (!o.noAxes) ch.axes(); if (o.draw) o.draw(ch);
    if (ch.ptr && o.cross !== false) {
      const p = ch.ptr; if (p.x >= pad.l && p.x <= ch.w - pad.r && p.y >= pad.t && p.y <= ch.h - pad.b) {
        x.strokeStyle = ch.C.ink3; x.setLineDash([3, 4]); x.beginPath(); x.moveTo(p.x + .5, pad.t); x.lineTo(p.x + .5, ch.h - pad.b); x.stroke(); x.setLineDash([]);
        const s = o.readout ? o.readout(ch.iX(p.x), ch.iY(p.y)) : null; if (s) ch.label(s, p.x + 10, pad.t + 12, ch.C.ink, p.x > ch.w * .6 ? 'right' : 'left');
      }
    }
  };
  const pos = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  let down = false;
  cv.addEventListener('pointerdown', e => { down = true; ch.ptr = pos(e); try { cv.setPointerCapture(e.pointerId); } catch (_) {} if (o.onPtr) o.onPtr(ch.iX(ch.ptr.x), ch.iY(ch.ptr.y), 'down', ch.ptr); ch.draw(); });
  cv.addEventListener('pointermove', e => { ch.ptr = pos(e); if (o.onPtr) o.onPtr(ch.iX(ch.ptr.x), ch.iY(ch.ptr.y), down ? 'drag' : 'hover', ch.ptr); ch.draw(); });
  cv.addEventListener('pointerup', e => { down = false; if (o.onPtr) o.onPtr(ch.iX(ch.ptr.x), ch.iY(ch.ptr.y), 'up', ch.ptr); });
  cv.addEventListener('pointerleave', () => { if (!down) { ch.ptr = null; ch.draw(); } });
  ch.size(); requestAnimationFrame(() => { if (wrap.isConnected) safe('chart', ch.draw); });
  try { new ResizeObserver(() => { const w = wrap.clientWidth; if (w && Math.abs(w - ch.w) > 1) { ch.size(); ch.draw(); } }).observe(wrap); } catch (e) {}
  return ch;
}
/* a plain canvas (non-chart) with DPR and resize */
function Canvas(host, hgt, draw, aria) {
  const wrap = h('div', { cls: 'cv' }), cv = h('canvas', { role: 'img', 'aria-label': aria || '' }); wrap.appendChild(cv); host.appendChild(wrap);
  const c = { cv, wrap, w: 300, h: 200 };
  c.size = () => { c.w = Math.max(160, wrap.clientWidth || 300); c.h = typeof hgt === 'function' ? hgt(c.w) : hgt; wrap.style.height = c.h + 'px'; const d = Math.min(2, W_.devicePixelRatio || 1); cv.width = Math.round(c.w * d); cv.height = Math.round(c.h * d); c.ctx = cv.getContext('2d'); c.ctx.setTransform(d, 0, 0, d, 0, 0); };
  c.draw = () => { if (!c.ctx) c.size(); c.C = cols(host); draw(c.ctx, c); };
  c.pos = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  c.size(); requestAnimationFrame(() => { if (wrap.isConnected) safe('canvas', c.draw); });
  try { new ResizeObserver(() => { const w = wrap.clientWidth; if (w && Math.abs(w - c.w) > 1) { c.size(); c.draw(); } }).observe(wrap); } catch (e) {}
  return c;
}

/* ---------- small UI builders for sims ---------- */
function slider(host, o) { // o: {label,min,max,step,value,fmt,on, log}
  const id = 'r' + Math.random().toString(36).slice(2, 8);
  const row = h('div', { cls: 'sl' }, `<label for="${id}">${o.label}</label><input type="range" id="${id}"><output for="${id}"></output>`);
  const inp = $('input', row), out = $('output', row);
  const toV = r => o.log ? Math.pow(10, +r) : +r, toR = v => o.log ? Math.log10(v) : v;
  inp.min = toR(o.min); inp.max = toR(o.max); inp.step = o.log ? 'any' : (o.step || 1); inp.value = toR(o.value);
  const s = { el: row, inp, get v() { return toV(inp.value); }, set(v, silent) { inp.value = toR(v); paint(); if (!silent && o.on) o.on(s.v); } };
  function paint() { const p = (inp.value - inp.min) / (inp.max - inp.min) * 100; inp.style.setProperty('--p', p + '%'); out.textContent = o.fmt ? o.fmt(toV(inp.value)) : inp.value; }
  inp.addEventListener('input', () => { paint(); if (o.on) o.on(s.v); });
  paint(); host.appendChild(row); return s;
}
function segc(host, opts, val, on, cls) {
  const el = h('div', { cls: cls || 'seg', role: 'group' });
  opts.forEach(([v, l]) => { const b = h('button', { 'aria-pressed': String(v === val) }, l); b.onclick = () => { $$('button', el).forEach(x => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); on(v); }; b.dataset.v = v; el.appendChild(b); });
  host.appendChild(el); el.set = v => $$('button', el).forEach(x => x.setAttribute('aria-pressed', String(x.dataset.v === String(v)))); return el;
}
function readouts(host, list) { const el = h('div', { cls: 'rds', 'aria-live': 'polite' }); const m = {}; list.forEach(([k, l, acc]) => { const d = h('div', { cls: 'rd' }, `<div class="v${acc ? ' acc' : ''}">—</div><div class="l">${l}</div>`); el.appendChild(d); m[k] = $('.v', d); }); host.appendChild(el); el.set = (k, v) => { if (m[k]) m[k].textContent = v; }; return el; }
function predict(host, q, opts, ans, explain, key) {
  const el = h('div', { cls: 'pred' }, `<p class="pq">${ico('bulb')}<span><b>Predict first.</b> ${q}</span></p><div class="chips"></div><p class="pa" aria-live="polite"></p>`);
  const row = $('.chips', el), pa = $('.pa', el);
  opts.forEach((o, i) => { const b = h('button', { cls: 'chip' }, o); b.onclick = () => { $$('.chip', row).forEach((x, j) => { x.classList.toggle('ok', j === ans); x.classList.toggle('no', j === i && i !== ans); x.disabled = true; }); pa.innerHTML = (i === ans ? '<b>Yes.</b> ' : '<b>Not quite.</b> ') + explain; if (key) { XST.sims['p_' + key] = 1; saveX(); } }; row.appendChild(b); });
  host.appendChild(el); return el;
}
function challenge(host, key, text) {
  const el = h('div', { cls: 'chal' + (XST.sims[key] ? ' done' : '') }, `<span class="tk">${ico('tick')}</span><span><b>Challenge.</b> ${text}</span>`);
  host.appendChild(el);
  return { el, done(msg) { if (!el.classList.contains('done')) { el.classList.add('done'); XST.sims[key] = 1; saveX(); toast(msg || 'Challenge done.'); } } };
}
function note(host, t) { host.appendChild(h('p', { cls: 'note' }, t || 'Typical values for teaching. Real design uses certified data (e.g. MMPDS).')); }
let toastT = 0;
function toast(msg) { const t = $('#tip'); t.textContent = msg; t.style.left = '50%'; t.style.top = '70px'; t.style.transform = 'translateX(-50%)'; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => { t.classList.remove('on'); t.style.transform = ''; }, 2200); }
