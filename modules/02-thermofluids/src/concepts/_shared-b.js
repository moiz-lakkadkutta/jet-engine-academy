/* _shared-b.js  ·  Builder B's shared helpers, hung off TF.B (spec 5.3).
   - theme + ramp access with local fallbacks (so widgets work before core is final)
   - B.chart: a HiDPI canvas "state diagram" base with axes, data transforms and
     focusable, draggable handles (used by p-v, T-s, cp, Cp and venturi plots)
   - B.ui: thin wrappers over TF.ui with local fallbacks
   - small drawing helpers (arrows, labels that never go under 14 px, hatches)
   - B.bars: the energy / exergy ledger bars
   Nothing here touches the DOM at load time. */

const B = TF.B = TF.B || {};
const PI = Math.PI;

/* ---------- numbers ---------- */
B.f = (x, d = 0) => {
  if (!isFinite(x)) return '–';
  const s = Math.abs(x).toFixed(d).split('.');
  s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return (x < 0 && Math.abs(x) >= 0.5 * Math.pow(10, -d) ? '−' : '') + s.join('.');
};
B.sig = (x, n = 3) => (TF.fmt ? TF.fmt(x, n) : B.f(x, Math.max(0, n - 1 - Math.floor(Math.log10(Math.abs(x) || 1)))));
B.clamp = (x, a, b) => Math.min(b, Math.max(a, x));
B.lerp = (a, b, t) => a + (b - a) * t;

/* ---------- theme ---------- */
const RAMP = [[-0.10, [0x24, 0x56, 0xc8]], [0, [0x3f, 0x9c, 0xff]], [0.15, [0x8f, 0xd0, 0xff]], [0.37, [0xff, 0xd9, 0xa0]], [0.60, [0xff, 0x9a, 0x3c]], [0.82, [0xff, 0x4f, 0x00]], [1.0, [0xff, 0xf1, 0xd6]]];
B.rampRGB = TK => {
  if (TF.rampRGB) { try { const c = TF.rampRGB(TK); if (c && c.length === 3) return c; } catch (e) { /* fall through */ } }
  const t = (TK - 288.15) / 1585;
  if (t <= RAMP[0][0]) return RAMP[0][1].slice();
  for (let i = 1; i < RAMP.length; i++) if (t <= RAMP[i][0]) {
    const [t0, c0] = RAMP[i - 1], [t1, c1] = RAMP[i], u = (t - t0) / (t1 - t0);
    return c0.map((v, k) => Math.round(v + (c1[k] - v) * u));
  }
  return RAMP[RAMP.length - 1][1].slice();
};
B.ramp = (TK, a) => { const c = B.rampRGB(TK); return a === undefined ? `rgb(${c[0]},${c[1]},${c[2]})` : `rgba(${c[0]},${c[1]},${c[2]},${a})`; };

B.dark = () => {
  const h = document.documentElement;
  if (h.classList.contains('theme-dark')) return true;
  if (h.classList.contains('theme-light')) return false;
  return !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
};
B.th = () => {
  const d = B.dark();
  const base = d
    ? { ink: '#f4f1ea', ink2: '#a9aeb8', ink3: '#8a909b', line: '#2b3038', surface: '#1c2027', tile: '#242932', sheet: '#14171c', accent: '#ff4f00', accentText: '#ff7a3d', cold: '#3f9cff', hot: '#ff7a2e', metal: '#b9bec5', good: '#6cffb0', warn: '#ff7a3d', grid: '#f4f1ea14' }
    : { ink: '#16181d', ink2: '#555b66', ink3: '#6f7580', line: '#e4e0d8', surface: '#ffffff', tile: '#efebe3', sheet: '#f7f5f0', accent: '#ff4f00', accentText: '#b93a00', cold: '#1f6fd6', hot: '#d8420a', metal: '#7c838b', good: '#1a7f4b', warn: '#b93a00', grid: '#16181d14' };
  let t = {};
  try { t = (TF.theme && TF.theme()) || {}; } catch (e) { t = {}; }
  const out = Object.assign({}, base);
  for (const k in t) if (t[k]) out[k] = t[k];
  out.dark = d;
  out.fontUI = t.fontUI || '"Inter Tight",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
  out.fontMono = t.fontMono || '"JetBrains Mono",ui-monospace,Menlo,Consolas,monospace';
  out.fontSerif = '"Instrument Serif",Georgia,"Times New Roman",serif';
  out.accentText = d ? '#ff7a3d' : '#b93a00';
  return out;
};
/* colour with alpha from a #rrggbb token */
B.alpha = (hex, a) => {
  if (!hex) return hex;
  hex = String(hex).trim();
  if (hex[0] !== '#') { const i0 = hex.indexOf('('), i1 = hex.indexOf(')'); if (hex.slice(0, 3) !== 'rgb' || i0 < 0 || i1 < i0) return hex; const p = hex.slice(i0 + 1, i1).split(',').map(x => parseFloat(x)); return `rgba(${p[0]},${p[1]},${p[2]},${a})`; }
  let n = hex.length === 9 ? hex.slice(0, 7) : hex.length === 5 ? hex.slice(0, 4) : hex;
  if (n.length === 4) n = '#' + n[1] + n[1] + n[2] + n[2] + n[3] + n[3];
  const r = parseInt(n.slice(1, 3), 16), g = parseInt(n.slice(3, 5), 16), b = parseInt(n.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${a})`;
};

/* ---------- DOM ---------- */
B.el = (tag, attrs, ...kids) => {
  const e = document.createElement(tag);
  if (attrs) for (const k in attrs) {
    const v = attrs[k];
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v);
    else if (k === 'html') e.innerHTML = v;
    else if (k === 'text') e.textContent = v;
    else if (k.slice(0, 2) === 'on' && typeof v === 'function') e.addEventListener(k.slice(2).toLowerCase(), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c !== null && c !== undefined && c !== false) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
  return e;
};

/* ---------- controls: TF.ui with fallbacks ---------- */
let uid = 0;
B.uid = p => (p || 'b') + '-' + (++uid);
const has = n => TF.ui && typeof TF.ui[n] === 'function';
B.ui = {
  slider(parent, o) {
    if (has('slider')) return TF.ui.slider(parent, o);
    const id = B.uid('s'), val = B.el('output', { class: 'ctl-val', for: id });
    const inp = B.el('input', { type: 'range', id, min: o.min, max: o.max, step: o.step || 'any', value: o.value });
    const fmt = o.fmt || (v => B.sig(v) + (o.unit ? ' ' + o.unit : ''));
    const show = () => { val.textContent = fmt(+inp.value); inp.setAttribute('aria-valuetext', val.textContent); };
    inp.addEventListener('input', () => { show(); o.onInput && o.onInput(+inp.value); });
    const el = B.el('div', { class: 'ctl' }, B.el('label', { class: 'ctl-label', for: id }, o.label), val, inp);
    parent.appendChild(el); show();
    return { el, get: () => +inp.value, set(v, silent) { inp.value = v; show(); if (!silent && o.onInput) o.onInput(+inp.value); } };
  },
  toggle(parent, o) {
    if (has('toggle')) return TF.ui.toggle(parent, o);
    const b = B.el('button', { class: 'chip', type: 'button', 'aria-pressed': o.value ? 'true' : 'false' }, o.label);
    let v = !!o.value;
    b.addEventListener('click', () => { v = !v; b.setAttribute('aria-pressed', v); o.onChange && o.onChange(v); });
    parent.appendChild(b);
    return { el: b, get: () => v, set(x) { v = !!x; b.setAttribute('aria-pressed', v); } };
  },
  segmented(parent, o) {
    if (has('segmented')) return TF.ui.segmented(parent, o);
    const wrap = B.el('div', { class: 'seg', role: 'radiogroup', 'aria-label': o.label || '' });
    let v = o.value; const btns = [];
    o.options.forEach(([val, lab]) => {
      const b = B.el('button', { type: 'button', class: 'chip', role: 'radio', 'aria-checked': val === v ? 'true' : 'false' }, lab);
      b.addEventListener('click', () => { v = val; btns.forEach(([bb, vv]) => bb.setAttribute('aria-checked', vv === v)); o.onChange && o.onChange(v); });
      btns.push([b, val]); wrap.appendChild(b);
    });
    parent.appendChild(wrap);
    return { el: wrap, get: () => v, set(x) { v = x; btns.forEach(([bb, vv]) => bb.setAttribute('aria-checked', vv === v)); } };
  },
  button(parent, o) {
    if (has('button')) return TF.ui.button(parent, o);
    const b = B.el('button', { type: 'button', class: o.kind === 'primary' ? 'btn-p' : o.kind === 'link' ? 'lnk' : 'btn-o' }, o.label);
    b.addEventListener('click', e => o.onClick && o.onClick(e));
    parent.appendChild(b); return b;
  },
  readout(parent, o) {
    if (has('readout')) return TF.ui.readout(parent, o);
    const v = B.el('span', { class: 'rd-v' }, '–'), u = B.el('span', { class: 'rd-u' }, o.unit || '');
    const el = B.el('div', { class: 'rd' + (o.big ? ' rd-big' : '') }, B.el('span', { class: 'rd-l' }, o.label), B.el('span', { class: 'rd-vw' }, v, ' ', u));
    parent.appendChild(el);
    return { el, set(s, tone) { v.textContent = s; el.classList.toggle('good', tone === 'good'); el.classList.toggle('warn', tone === 'warn'); }, label(t) { el.querySelector('.rd-l').textContent = t; }, unit(t) { u.textContent = t; } };
  },
  predict(parent, o) {
    if (has('predict')) return TF.ui.predict(parent, o);
    const box = B.el('div', { class: 'predict' }), why = B.el('p', { class: 'predict-why', 'aria-live': 'polite' });
    box.appendChild(B.el('p', { class: 'predict-q' }, o.prompt));
    const row = B.el('div', { class: 'predict-opts' }); box.appendChild(row); box.appendChild(why);
    const st = { el: box, answered: false };
    o.options.forEach(op => {
      const b = B.el('button', { type: 'button', class: 'chip' }, op.t);
      b.addEventListener('click', () => {
        row.querySelectorAll('button').forEach(x => x.classList.remove('good', 'warn'));
        b.classList.add(op.ok ? 'good' : 'warn');
        why.textContent = (op.ok ? 'Yes. ' : '') + (op.why || '');
        if (!st.answered) { st.answered = true; o.onReveal && o.onReveal(op); }
      });
      row.appendChild(b);
    });
    parent.appendChild(box); return st;
  },
  note(parent, text, tone) {
    if (has('note')) return TF.ui.note(parent, text, tone);
    const n = B.el('p', { class: 'w-note' + (tone ? ' ' + tone : '') }, text); parent.appendChild(n); return n;
  }
};

/* A note line whose text can be updated (and hidden when empty). */
B.liveNote = (parent, cls) => {
  const n = B.el('p', { class: 'b-note ' + (cls || ''), 'aria-live': 'polite' });
  parent.appendChild(n);
  return { el: n, set(text, tone) { n.textContent = text || ''; n.hidden = !text; n.dataset.tone = tone || ''; } };
};

/* ---------- canvas ---------- */
/* A canvas that fills its parent's width, has a given height (or aspect), HiDPI,
   with a redraw callback on resize and theme change. */
B.canvas = (parent, o) => {
  const wrap = B.el('div', { class: 'b-cv' + (o.cls ? ' ' + o.cls : ''), style: { position: 'relative', width: '100%' } });
  const cv = B.el('canvas', { role: 'img', 'aria-label': o.label || '' });
  cv.style.display = 'block'; cv.style.width = '100%';
  wrap.appendChild(cv); parent.appendChild(wrap);
  const api = { wrap, cv, ctx: cv.getContext('2d'), w: 0, h: 0, dpr: 1, draw: o.draw || (() => {}) };
  api.size = () => {
    const W = Math.max(200, wrap.clientWidth || parent.clientWidth || 320);
    let H = typeof o.height === 'function' ? o.height(W) : o.height || Math.round(W * (o.aspect || 0.6));
    if (o.minH) H = Math.max(o.minH, H);
    if (o.maxH) H = Math.min(o.maxH, H);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (W !== api.w || H !== api.h || dpr !== api.dpr) {
      api.w = W; api.h = H; api.dpr = dpr;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.height = H + 'px';
      return true;
    }
    return false;
  };
  api.redraw = () => {
    api.size();
    const c = api.ctx; c.setTransform(api.dpr, 0, 0, api.dpr, 0, 0); c.clearRect(0, 0, api.w, api.h);
    api.th = B.th();
    api.draw(c, api.w, api.h, api.th);
  };
  let raf = 0;
  api.request = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; api.redraw(); }); };
  let ro = null;
  if (window.ResizeObserver) { ro = new ResizeObserver(() => { if (api.size()) api.request(); }); ro.observe(wrap); }
  api.destroy = () => { if (ro) ro.disconnect(); if (raf) cancelAnimationFrame(raf); };
  return api;
};

/* text helpers: minimum 14 px, ever */
B.font = (th, px, w, mono) => `${w || 500} ${Math.max(14, px || 14)}px ${mono ? th.fontMono : th.fontUI}`;
B.text = (c, th, s, x, y, o = {}) => {
  c.save();
  c.font = B.font(th, o.size, o.weight, o.mono);
  c.fillStyle = o.color || th.ink2; c.textAlign = o.align || 'left'; c.textBaseline = o.base || 'middle';
  if (o.halo) { c.lineWidth = 4; c.strokeStyle = o.halo; c.lineJoin = 'round'; c.strokeText(s, x, y); }
  c.fillText(s, x, y);
  const w = c.measureText(s).width; c.restore(); return w;
};
B.tw = (c, th, s, o = {}) => { c.save(); c.font = B.font(th, o.size, o.weight, o.mono); const w = c.measureText(s).width; c.restore(); return w; };
B.arrow = (c, x0, y0, x1, y1, o = {}) => {
  const L = Math.hypot(x1 - x0, y1 - y0); if (L < 0.5) return;
  const hw = o.head || Math.min(10, 4 + L * 0.25), ux = (x1 - x0) / L, uy = (y1 - y0) / L;
  c.save(); c.strokeStyle = c.fillStyle = o.color || '#888'; c.lineWidth = o.width || 2; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1 - ux * hw * 0.8, y1 - uy * hw * 0.8); c.stroke();
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 - ux * hw - uy * hw * 0.55, y1 - uy * hw + ux * hw * 0.55); c.lineTo(x1 - ux * hw + uy * hw * 0.55, y1 - uy * hw - ux * hw * 0.55); c.closePath(); c.fill();
  c.restore();
};
B.rr = (c, x, y, w, h, r) => { r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
B.hatch = (c, x, y, w, h, color, gap = 7) => {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.strokeStyle = color; c.lineWidth = 1;
  for (let s = -h; s < w + h; s += gap) { c.beginPath(); c.moveTo(x + s, y + h); c.lineTo(x + s + h, y); c.stroke(); }
  c.restore();
};
/* a path coloured along its length by temperature: pts [[px,py,T],...] */
B.rampPath = (c, pts, width, outline) => {
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  if (outline) { c.strokeStyle = outline; c.lineWidth = width + 2; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); }
  c.lineWidth = width;
  for (let i = 1; i < pts.length; i++) { c.strokeStyle = B.ramp(0.5 * (pts[i - 1][2] + pts[i][2])); c.beginPath(); c.moveTo(pts[i - 1][0], pts[i - 1][1]); c.lineTo(pts[i][0], pts[i][1]); c.stroke(); }
  c.restore();
};

/* ---------- handles: focusable, draggable, keyboard-operable (spec 2.13) ---------- */
/* layer: the positioned wrapper. h: { label, get()->[px,py], drag(px,py), key(dx,dy,big), text()->aria-valuetext, onEnd } */
B.handle = (layer, h) => {
  const e = B.el('div', { class: 'b-handle', role: 'slider', tabindex: '0', 'aria-label': h.label });
  layer.appendChild(e);
  let drag = false;
  const place = () => {
    const [x, y] = h.get(); e.style.transform = `translate(${x - 22}px,${y - 22}px)`;
    if (h.text) e.setAttribute('aria-valuetext', h.text());
    e.hidden = h.hidden ? !!h.hidden() : false;
  };
  const pos = ev => { const r = layer.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; };
  e.addEventListener('pointerdown', ev => { drag = true; e.setPointerCapture(ev.pointerId); e.classList.add('drag'); ev.preventDefault(); });
  e.addEventListener('pointermove', ev => { if (drag) { const [x, y] = pos(ev); h.drag(x, y); } });
  const up = () => { if (drag) { drag = false; e.classList.remove('drag'); h.onEnd && h.onEnd(); } };
  e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up);
  e.addEventListener('keydown', ev => {
    const big = ev.shiftKey, k = ev.key;
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1], PageUp: [0, 10], PageDown: [0, -10] }[k];
    if (d && h.key) { h.key(d[0], d[1], big); ev.preventDefault(); h.onEnd && h.onEnd(); }
  });
  return { el: e, place };
};

/* ---------- B.chart: axes + data transforms + handles ---------- */
/* o: { height|aspect, label, x:{min,max,label,ticks,fmt,log}, y:{...}, pad:{l,r,t,b}, under(c,api), over(c,api), handles:[...] }
   handles here are in data space: { id, label, get()->[x,y], set(x,y), step:[dx,dy], text() } */
B.chart = (parent, o) => {
  const api = { o };
  const cv = B.canvas(parent, { height: o.height, aspect: o.aspect, minH: o.minH, maxH: o.maxH, label: o.label, cls: o.cls, draw: (c, w, h, th) => draw(c, w, h, th) });
  api.cv = cv; api.wrap = cv.wrap;
  const box = { l: 0, r: 0, t: 0, b: 0 };
  api.box = box;
  const tx = (ax, v) => ax.log ? Math.log10(v) : v;
  api.X = v => { const a = o.x; return box.l + (tx(a, v) - tx(a, a.min)) / (tx(a, a.max) - tx(a, a.min)) * (box.r - box.l); };
  api.Y = v => { const a = o.y; return box.b - (tx(a, v) - tx(a, a.min)) / (tx(a, a.max) - tx(a, a.min)) * (box.b - box.t); };
  api.ix = px => { const a = o.x, u = (px - box.l) / (box.r - box.l), v = tx(a, a.min) + u * (tx(a, a.max) - tx(a, a.min)); return a.log ? Math.pow(10, v) : v; };
  api.iy = py => { const a = o.y, u = (box.b - py) / (box.b - box.t), v = tx(a, a.min) + u * (tx(a, a.max) - tx(a, a.min)); return a.log ? Math.pow(10, v) : v; };
  const ticks = (a, n) => {
    if (a.ticks) return typeof a.ticks === 'function' ? a.ticks() : a.ticks;
    if (a.log) { const out = []; for (let e = Math.floor(Math.log10(a.min)); e <= Math.ceil(Math.log10(a.max)); e++) [1, 2, 5].forEach(m => { const v = m * Math.pow(10, e); if (v >= a.min * 0.999 && v <= a.max * 1.001) out.push(v); }); return out; }
    const span = a.max - a.min, raw = span / n, mag = Math.pow(10, Math.floor(Math.log10(raw))), st = [1, 2, 2.5, 5, 10].map(m => m * mag).find(s => s >= raw) || raw;
    const out = []; for (let v = Math.ceil(a.min / st - 1e-9) * st; v <= a.max + 1e-9 * span; v += st) out.push(+v.toFixed(10)); return out;
  };
  function draw(c, w, h, th) {
    api.th = th; api.w = w; api.h = h;
    const pad = Object.assign({ l: 58, r: 18, t: 14, b: 46 }, typeof o.pad === 'function' ? o.pad(w) : o.pad || {});
    box.l = pad.l; box.r = w - pad.r; box.t = pad.t; box.b = h - pad.b;
    if (o.background !== false) { /* plot area */ }
    // grid + ticks
    const nx = Math.max(3, Math.round((box.r - box.l) / 90)), ny = Math.max(3, Math.round((box.b - box.t) / 56));
    const xt = ticks(o.x, nx), yt = ticks(o.y, ny);
    { const fyy = o.y.fmt || (v => B.sig(v, 3)); let mw = 0; yt.forEach(v => { mw = Math.max(mw, B.tw(c, th, fyy(v), { mono: true })); });
      const need = mw + 8 + (o.y.label ? 26 : 4); if (box.l < need) { box.l = need; } }
    c.save(); c.strokeStyle = th.grid; c.lineWidth = 1;
    xt.forEach(v => { const x = Math.round(api.X(v)) + 0.5; c.beginPath(); c.moveTo(x, box.t); c.lineTo(x, box.b); c.stroke(); });
    yt.forEach(v => { const y = Math.round(api.Y(v)) + 0.5; c.beginPath(); c.moveTo(box.l, y); c.lineTo(box.r, y); c.stroke(); });
    c.strokeStyle = B.alpha(th.ink, 0.35); c.beginPath(); c.moveTo(box.l + 0.5, box.t); c.lineTo(box.l + 0.5, box.b + 0.5); c.lineTo(box.r, box.b + 0.5); c.stroke();
    c.restore();
    const fx = o.x.fmt || (v => B.sig(v, 3)), fy = o.y.fmt || (v => B.sig(v, 3));
    let lastR = -1e9;
    xt.forEach(v => { const s = fx(v), x = api.X(v), wdt = B.tw(c, th, s, { mono: true }); if (x - wdt / 2 > lastR + 6 && x + wdt / 2 <= w - 2) { B.text(c, th, s, x, box.b + 14, { mono: true, align: 'center', color: th.ink3 }); lastR = x + wdt / 2; } });
    let lastY = 1e9;
    yt.forEach(v => { const y = api.Y(v); if (lastY - y >= 20) { B.text(c, th, fy(v), box.l - 8, y, { mono: true, align: 'right', color: th.ink3 }); lastY = y; } });
    if (o.x.label) B.text(c, th, o.x.label, (box.l + box.r) / 2, h - 10, { align: 'center', color: th.ink2 });
    if (o.y.label) { c.save(); c.translate(14, (box.t + box.b) / 2); c.rotate(-PI / 2); B.text(c, th, o.y.label, 0, 0, { align: 'center', color: th.ink2 }); c.restore(); }
    c.save(); c.beginPath(); c.rect(box.l, box.t - 2, box.r - box.l + 2, box.b - box.t + 4); c.clip();
    if (o.under) o.under(c, api, th);
    c.restore();
    if (o.over) o.over(c, api, th);
    api.hs.forEach(hh => hh.place());
  }
  api.hs = [];
  (o.handles || []).forEach(hd => {
    const hh = B.handle(cv.wrap, {
      label: hd.label,
      get: () => { const [x, y] = hd.get(); return [api.X(x), api.Y(y)]; },
      drag: (px, py) => { hd.set(api.ix(B.clamp(px, box.l, box.r)), api.iy(B.clamp(py, box.t, box.b))); },
      key: (dx, dy, big) => { const [x, y] = hd.get(), s = hd.step || [(o.x.max - o.x.min) / 100, (o.y.max - o.y.min) / 100], m = big ? 10 : 1; hd.set(x + dx * s[0] * m, y + dy * s[1] * m); },
      text: hd.text, hidden: hd.hidden, onEnd: hd.onEnd
    });
    api.hs.push(hh);
  });
  api.redraw = () => cv.redraw();
  api.request = () => cv.request();
  api.destroy = () => cv.destroy();
  return api;
};

/* ---------- ledger bars (work / heat / internal energy; exergy) ---------- */
/* rows: [{label, value, color, hatch}] drawn as horizontal bars on a shared scale with a zero line */
B.drawBars = (c, th, x, y, w, rows, o = {}) => {
  const rowH = o.rowH || 30, labW = o.labW || Math.min(190, w * 0.42), valW = o.valW || 92;
  const bx = x + labW, bw = w - labW - valW;
  const mx = o.max || Math.max(1e-9, ...rows.map(r => Math.abs(r.value)));
  const neg = rows.some(r => r.value < 0), zx = neg ? bx + bw / 2 : bx, sc = (neg ? bw / 2 : bw) / mx;
  rows.forEach((r, i) => {
    const yy = y + i * rowH;
    B.text(c, th, r.label, x, yy + rowH / 2, { color: th.ink2 });
    const L = r.value * sc;
    c.fillStyle = r.color; c.fillRect(L >= 0 ? zx : zx + L, yy + 6, Math.abs(L), rowH - 12);
    if (r.hatch) B.hatch(c, L >= 0 ? zx : zx + L, yy + 6, Math.abs(L), rowH - 12, B.alpha(th.ink, 0.25));
    B.text(c, th, r.text || B.f(r.value, o.dp === undefined ? 1 : o.dp) + (o.unit ? ' ' + o.unit : ''), x + w, yy + rowH / 2, { mono: true, align: 'right', color: th.ink });
  });
  c.save(); c.strokeStyle = B.alpha(th.ink, 0.4); c.beginPath(); c.moveTo(zx + 0.5, y + 2); c.lineTo(zx + 0.5, y + rows.length * rowH - 2); c.stroke(); c.restore();
  return rows.length * rowH;
};

/* ---------- motion helpers ---------- */
B.rm = ctx => !!(ctx && ctx.reducedMotion) || !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
/* run fn(dt) on frames through ctx.anim until it returns false; returns stop(). Falls back to rAF if ctx.anim missing. */
B.run = (ctx, fn) => {
  let stopped = false, stop = () => {};
  const tick = (dt) => { if (stopped) return; const go = fn(Math.min(0.05, dt || 0)); if (go === false) { stopped = true; stop(); } };
  if (ctx && ctx.anim) {
    stop = ctx.anim((dt) => tick(dt)) || (() => {});
  } else {
    let last = performance.now(), id = 0;
    const loop = t => { tick((t - last) / 1000); last = t; if (!stopped) id = requestAnimationFrame(loop); };
    id = requestAnimationFrame(loop); stop = () => cancelAnimationFrame(id);
  }
  return () => { stopped = true; stop(); };
};

/* stage helpers: tolerate a stage that is not ready yet */
B.stageSet = (ctx, p) => { try { const s = (ctx && ctx.stage) || TF.stage; if (s && s.set) s.set(p); } catch (e) { /* stage optional */ } };
B.stageOn = (ctx, fn) => {
  const s = (ctx && ctx.stage) || TF.stage;
  if (!s || !s.on) return () => {};
  try { s.on('change', fn); } catch (e) { return () => {}; }
  return () => { try { s.off && s.off('change', fn); } catch (e) { /* ignore */ } };
};
B.stageGet = ctx => { try { const s = (ctx && ctx.stage) || TF.stage; return (s && s.get && s.get()) || null; } catch (e) { return null; } };

/* responsive split: returns {fig, side} with .w-split / .w-stack classes from the shared CSS */
B.layout = (el, kind) => {
  const root = B.el('div', { class: kind === 'split' ? 'w-split' : 'w-stack' });
  const fig = B.el('div', { class: 'w-fig' }), side = B.el('div', { class: 'w-controls' });
  root.appendChild(fig); root.appendChild(side); el.appendChild(root);
  return { root, fig, side };
};
B.readouts = parent => { const r = B.el('div', { class: 'w-readouts' }); parent.appendChild(r); return r; };

/* physics helpers that TF.gas does not have (spec 10.4 rule 2) */
TF.b = TF.b || {};
/* polytropic index through two states */
TF.b.nPoly = (p1, v1, p2, v2) => Math.log(p1 / p2) / Math.log(v2 / v1);
/* work done BY 1 kg of gas along a polytropic path p v^n = c */
TF.b.wPoly = (p1, v1, p2, v2, n) => Math.abs(n - 1) < 1e-6 ? p1 * v1 * Math.log(v2 / v1) : (p1 * v1 - p2 * v2) / (n - 1);
/* harmonic-oscillator vibrational cv/R term */
TF.b.vib = (theta, T) => { const x = theta / T; if (x > 60) return 0; const e = Math.exp(x); return x * x * e / ((e - 1) * (e - 1)); };
