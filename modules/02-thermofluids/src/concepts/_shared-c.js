/* _shared-c.js — Builder C's shared helpers (TF.C).
   Canvas plumbing, a small chart painter, the Mach colour scale, the nozzle painter shared by t8/t9/t12,
   the model turbulence spectrum and synthetic turbulence field shared by t6/t7/t14, and LES/DNS cost lines.
   Nothing here touches the DOM at load time. */
const C = TF.C = TF.C || {};
const sq = Math.sqrt, pow = Math.pow, LN10 = Math.LN10;

/* ---------- theme ---------- */
C.th = function () {
  const h = document.documentElement, dark = h.classList.contains('theme-dark') || (!h.classList.contains('theme-light') && !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches));
  const base = dark
    ? { ink: '#f4f1ea', ink2: '#a9aeb8', ink3: '#8a909b', line: '#2b3038', surface: '#1c2027', tile: '#242932', accent: '#ff4f00', cold: '#3f9cff', hot: '#ff7a2e', metal: '#b9bec5', good: '#6cffb0', warn: '#ff7a3d', grid: '#f4f1ea14' }
    : { ink: '#16181d', ink2: '#555b66', ink3: '#6f7580', line: '#e4e0d8', surface: '#ffffff', tile: '#efebe3', accent: '#ff4f00', cold: '#1f6fd6', hot: '#d8420a', metal: '#7c838b', good: '#1a7f4b', warn: '#b93a00', grid: '#16181d14' };
  let t = {}; try { t = (TF.theme && TF.theme()) || {}; } catch (e) { t = {}; }
  const out = Object.assign({}, base); for (const k in t) if (t[k]) out[k] = t[k];
  out.dark = dark; out.fontUI = t.fontUI || '"Inter Tight",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif'; out.fontMono = t.fontMono || '"JetBrains Mono",ui-monospace,Menlo,Consolas,monospace';
  return out;
};
C.isDark = th => th.dark !== undefined ? th.dark : (/^#?([0-9a-f]{2})/i.test(th.surface) && parseInt(th.surface.replace('#', '').slice(0, 2), 16) < 128);
C.accentText = th => C.isDark(th) ? '#ff7a3d' : '#b93a00';

/* ---------- numbers ---------- */
C.f = (x, d) => (x === null || x === undefined || !isFinite(x)) ? '–' : (TF.fmt && d === undefined ? TF.fmt(x) : Number(x).toFixed(d === undefined ? 3 : d));
C.sup = n => String(n).split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'['0123456789'.indexOf(c)] || (c === '-' ? '⁻' : c)).join('');
C.pow10 = e => '10' + C.sup(e);
C.sci = (x, d = 1) => { if (!isFinite(x) || x <= 0) return '–'; const e = Math.floor(Math.log10(x)), m = x / pow(10, e); return (m.toFixed(d) === '1' + (d ? '.' + '0'.repeat(d) : '') ? '' : m.toFixed(d) + ' × ') + C.pow10(e); };
C.comma = (x, d = 0) => Number(x).toFixed(d).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

/* ---------- colour ---------- */
const hex = h => { h = String(h || '#000').trim();
  const m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(h); if (m) return [+m[1], +m[2], +m[3]];
  h = h.replace('#', ''); if (h.length === 3 || h.length === 4) h = h.split('').map(c => c + c).join('');
  return [parseInt(h.slice(0, 2), 16) || 0, parseInt(h.slice(2, 4), 16) || 0, parseInt(h.slice(4, 6), 16) || 0]; };
C.hex = hex;
C.rgba = (c, a) => { const r = Array.isArray(c) ? c : hex(c); return 'rgba(' + r[0] + ',' + r[1] + ',' + r[2] + ',' + a + ')'; };
function stopsRGB(stops, v) {
  if (v <= stops[0][0]) return hex(stops[0][1]);
  for (let i = 1; i < stops.length; i++) if (v <= stops[i][0]) {
    const a = stops[i - 1], b = stops[i], t = (v - a[0]) / (b[0] - a[0]), A = hex(a[1]), B = hex(b[1]);
    return [0, 1, 2].map(k => Math.round(A[k] + (B[k] - A[k]) * t));
  }
  return hex(stops[stops.length - 1][1]);
}
// Two-ended Mach scale built only from the temperature-ramp stops: subsonic blues, white-hot at Mach 1, orange supersonic.
const MACH = [[0, '#2456c8'], [0.5, '#3f9cff'], [0.85, '#8fd0ff'], [1, '#fff1d6'], [1.35, '#ffd9a0'], [2, '#ff9a3c'], [3, '#ff4f00']];
C.machRGB = M => stopsRGB(MACH, M);
C.mach = (M, a = 1) => C.rgba(C.machRGB(M), a);
// diverging map for turbulence pictures: blue (slow) - pale - orange (fast)
const DIV = [[-1, '#2456c8'], [-0.45, '#3f9cff'], [0, '#d9e4ee'], [0.45, '#ff9a3c'], [1, '#ff4f00']];
C.divRGB = v => stopsRGB(DIV, v);
C.rampRGB = T => TF.rampRGB ? TF.rampRGB(T) : stopsRGB([[130, '#2456c8'], [288.15, '#3f9cff'], [523, '#8fd0ff'], [873, '#ffd9a0'], [1243, '#ff9a3c'], [1573, '#ff4f00'], [1873, '#fff1d6']], T);
C.ramp = (T, a = 1) => C.rgba(C.rampRGB(T), a);
C.NIGHT = '#0c0f14'; C.NIGHT2 = '#171b22'; C.STEEL = '#8f969e';

/* ---------- DOM ---------- */
C.el = function (tag, attrs, ...kids) {
  if (TF.el) return TF.el(tag, attrs, ...kids);
  const e = document.createElement(tag);
  for (const k in (attrs || {})) {
    const v = attrs[k]; if (v === undefined || v === null || v === false) continue;
    if (k === 'class') e.className = v; else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v);
    else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'html') e.innerHTML = v; else e.setAttribute(k, v === true ? '' : v);
  }
  kids.flat().forEach(c => c !== null && c !== undefined && e.append(c.nodeType ? c : document.createTextNode(String(c))));
  return e;
};

/* A responsive, DPR-aware canvas. opts: { h: px | (w)=>px, draw(g, w, h, th), label, ctx (widget ctx) }.
   Redraws on resize and theme change. Returns { el, cv, redraw(), w, h, destroy() }. */
C.canvas = function (parent, opts) {
  const cv = C.el('canvas', { role: 'img', 'aria-label': opts.label || '', style: { display: 'block', width: '100%', touchAction: opts.touch || 'pan-y', borderRadius: opts.radius === undefined ? '12px' : opts.radius + 'px' } });
  const wrap = C.el('div', { style: { position: 'relative', width: '100%', minWidth: '0' } }, cv);
  parent.appendChild(wrap);
  const g = cv.getContext('2d'); let w = 0, h = 0, dpr = 1, raf = 0, alive = true;
  function size() {
    const nw = Math.max(200, Math.round(wrap.clientWidth || parent.clientWidth || 320));
    const nh = Math.round(typeof opts.h === 'function' ? opts.h(nw) : (opts.h || 240));
    dpr = Math.min(2, window.devicePixelRatio || 1);
    if (nw !== w || nh !== h || cv.width !== Math.round(nw * dpr)) { w = nw; h = nh; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.height = h + 'px'; return true; }
    return false;
  }
  function paint() { raf = 0; if (!alive) return; size(); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h); opts.draw(g, w, h, C.th()); }
  // synchronous redraw keeps sliders feeling direct; coalesce bursts in one frame
  function redraw(now) { if (!alive) return; if (now) { paint(); return; } if (!raf) raf = requestAnimationFrame(paint); }
  let ro = null; if (window.ResizeObserver) { ro = new ResizeObserver(() => { if (size()) paint(); }); ro.observe(wrap); }
  if (opts.ctx && opts.ctx.onTheme) opts.ctx.onTheme(() => redraw(true));
  // first paint: a widget's state may still be filling in when its canvas is created; if so, paint once mount has returned
  size(); try { paint(); } catch (e) { Promise.resolve().then(() => { if (alive) paint(); }); }
  return { el: wrap, cv, g, redraw, get w() { return w; }, get h() { return h; }, destroy() { alive = false; if (raf) cancelAnimationFrame(raf); if (ro) ro.disconnect(); } };
};

/* Pointer dragging on a canvas. o: { pick(x,y)->id|null, move(id,x,y), end(id), key(dx,dy,big) } (CSS px). */
C.drag = function (cv, o) {
  let id = null;
  const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const down = e => { const p = pos(e), k = o.pick(p[0], p[1]); if (k === null || k === undefined) return; id = k; cv.setPointerCapture(e.pointerId); e.preventDefault(); o.move(id, p[0], p[1]); };
  const mv = e => { const p = pos(e); if (id !== null) { o.move(id, p[0], p[1]); e.preventDefault(); } else cv.style.cursor = (o.pick(p[0], p[1]) !== null && o.pick(p[0], p[1]) !== undefined) ? 'grab' : ''; };
  const up = () => { if (id !== null) { const k = id; id = null; o.end && o.end(k); } };
  const kd = e => { if (!o.key) return; const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!m) return; e.preventDefault(); o.key(m[0], m[1], e.shiftKey); };
  cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', mv); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  if (o.key) { cv.tabIndex = 0; cv.addEventListener('keydown', kd); }
  return () => { cv.removeEventListener('pointerdown', down); cv.removeEventListener('pointermove', mv); cv.removeEventListener('pointerup', up); cv.removeEventListener('pointercancel', up); cv.removeEventListener('keydown', kd); };
};

/* ---------- chart painter ----------
   C.chart(g, box{x,y,w,h}, o, th) draws grid, ticks and axis labels and returns maps.
   o: { x:{min,max,log,label,ticks,fmt,rev}, y:{...}, y2:{...}, pad:{l,r,t,b} } */
function niceTicks(min, max, n) {
  const span = max - min, step0 = span / Math.max(1, n), mag = pow(10, Math.floor(Math.log10(step0))), r = step0 / mag;
  const step = (r < 1.5 ? 1 : r < 3 ? 2 : r < 7 ? 5 : 10) * mag, out = [];
  for (let v = Math.ceil(min / step - 1e-9) * step; v <= max + step * 1e-9; v += step) out.push(Math.abs(v) < step * 1e-9 ? 0 : v);
  return out;
}
function logTicks(min, max) { const out = []; for (let e = Math.ceil(Math.log10(min) - 1e-9); e <= Math.floor(Math.log10(max) + 1e-9); e++) out.push(pow(10, e)); return out; }
C.tickFmt = (v, ax) => ax.fmt ? ax.fmt(v) : ax.log ? (v >= 0.001 && v <= 1000 && Math.abs(Math.log10(v) % 1) < 1e-9 && v >= 1 && v <= 100 ? String(v) : C.pow10(Math.round(Math.log10(v)))) : (Math.abs(v) >= 1000 ? C.comma(v) : String(+v.toFixed(4)));
// tick text: a power of ten ("10⁻²", "3.4 × 10⁴") is drawn with a real raised exponent in the same font, never a font-fallback superscript
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹⁻', SUPN = '0123456789-';
C.fillTick = function (g, s, x, y) {
  const m = /^(.*?10)([⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)$/.exec(s);
  if (!m) { g.fillText(s, x, y); return; }
  const exp = m[2].split('').map(c => SUPN[SUP.indexOf(c)]).join('').replace('-', '−');
  const f0 = g.font, align = g.textAlign, base = g.textBaseline, bw = g.measureText(m[1]).width;
  const fs = parseFloat((/(\d+(?:\.\d+)?)px/.exec(f0) || [0, 14])[1]), f1 = f0.replace(/\d+(?:\.\d+)?px/, Math.max(14, Math.round(fs * 0.86)) + 'px');
  g.font = f1; const ew = g.measureText(exp).width; g.font = f0;
  const tw = bw + ew + 1, x0 = align === 'center' ? x - tw / 2 : align === 'right' || align === 'end' ? x - tw : x;
  g.textAlign = 'left'; g.fillText(m[1], x0, y);
  g.font = f1; g.textBaseline = 'alphabetic'; const digitBase = base === 'top' ? y + fs * 0.78 : base === 'bottom' ? y - fs * 0.22 : base === 'middle' ? y + fs * 0.36 : y; g.fillText(exp, x0 + bw + 1, digitBase - fs * 0.48);
  g.font = f0; g.textAlign = align; g.textBaseline = base;
};
C.tickW = (g, s) => { const m = /^(.*?10)([⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)$/.exec(s); return m ? g.measureText(m[1]).width + m[2].length * 8 + 1 : g.measureText(s).width; };
C.chart = function (g, box, o, th) {
  const mono = '500 14px ' + th.fontMono, ui = '500 14px ' + th.fontUI;
  const pad = Object.assign({ l: o.y && o.y.label === '' ? 40 : 54, r: o.y2 ? 54 : 14, t: (o.y && o.y.label) || (o.y2 && o.y2.label) ? 34 : 12, b: o.x && o.x.label ? 46 : 28 }, o.pad || {});
  const L = box.x + pad.l, R = box.x + box.w - pad.r, T = box.y + pad.t, B = box.y + box.h - pad.b;
  const mk = (ax, a, b) => { if (!ax) return null; const lo = ax.log ? Math.log10(ax.min) : ax.min, hi = ax.log ? Math.log10(ax.max) : ax.max;
    const f = v => a + ((ax.log ? Math.log10(Math.max(v, 1e-300)) : v) - lo) / (hi - lo) * (b - a);
    const inv = p => { const u = lo + (p - a) / (b - a) * (hi - lo); return ax.log ? pow(10, u) : u; }; return { f, inv }; };
  const mx = o.x.rev ? mk(o.x, R, L) : mk(o.x, L, R), my = mk(o.y, B, T), my2 = mk(o.y2, B, T);
  g.save();
  // grid + ticks
  g.lineWidth = 1; g.font = mono; g.fillStyle = th.ink2;
  const xt = o.x.ticks || (o.x.log ? logTicks(o.x.min, o.x.max) : niceTicks(o.x.min, o.x.max, Math.max(2, Math.floor((R - L) / 80))));
  g.textAlign = 'center'; g.textBaseline = 'top';
  let lastX = -1e9;
  xt.slice().sort((a, b) => mx.f(a) - mx.f(b)).forEach(v => { const px = Math.round(mx.f(v)) + 0.5; g.strokeStyle = th.grid; g.beginPath(); g.moveTo(px, T); g.lineTo(px, B); g.stroke();
    const s = C.tickFmt(v, o.x), tw = C.tickW(g, s); if (px - tw / 2 > lastX + 6 && px + tw / 2 <= box.x + box.w + 2) { C.fillTick(g, s, px, B + 6); lastX = px + tw / 2; } });
  const yAxis = (ax, m, right) => { if (!ax) return; const yt = ax.ticks || (ax.log ? logTicks(ax.min, ax.max) : niceTicks(ax.min, ax.max, Math.max(2, Math.floor((B - T) / 44))));
    g.textAlign = right ? 'left' : 'right'; g.textBaseline = 'middle'; let lastY = 1e9;
    yt.forEach(v => { const py = Math.round(m.f(v)) + 0.5; if (!right) { g.strokeStyle = th.grid; g.beginPath(); g.moveTo(L, py); g.lineTo(R, py); g.stroke(); }
      if (py < lastY - 16) { g.fillStyle = ax.color || th.ink2; C.fillTick(g, C.tickFmt(v, ax), right ? R + 6 : L - 6, py); lastY = py; } }); };
  yAxis(o.y, my, false); yAxis(o.y2, my2, true);
  g.strokeStyle = th.ink3; g.beginPath(); g.moveTo(L + 0.5, T); g.lineTo(L + 0.5, B + 0.5); g.lineTo(R, B + 0.5); g.stroke();
  g.font = ui; g.fillStyle = th.ink2;
  if (o.x.label) { g.textAlign = 'center'; g.textBaseline = 'bottom'; g.fillText(o.x.label, (L + R) / 2, box.y + box.h - 2); }
  const ylab = (ax, right) => { if (!ax || !ax.label) return; g.save(); g.fillStyle = ax.color || th.ink2; g.textBaseline = 'top'; g.textAlign = right ? 'right' : 'left'; g.fillText(ax.label, right ? R : Math.max(box.x + 2, L - 40), Math.max(box.y + 2, T - 26)); g.restore(); };
  ylab(o.y, false); ylab(o.y2, true);
  g.restore();
  return { L, R, T, B, X: mx.f, Y: my.f, Y2: my2 && my2.f, ix: mx.inv, iy: my.inv, iy2: my2 && my2.inv };
};
// series: data [[x,y]...] or fn(x); o: {color,width,dash,axis:'y2',n,alpha,clip:true}
C.series = function (g, m, data, o = {}) {
  const Y = o.axis === 'y2' ? m.Y2 : m.Y; let pts = data;
  if (typeof data === 'function') { pts = []; const n = o.n || 240, a = o.x0 !== undefined ? o.x0 : m.ix(m.L), b = o.x1 !== undefined ? o.x1 : m.ix(m.R), lg = o.log;
    for (let i = 0; i <= n; i++) { const t = i / n, x = lg ? pow(10, Math.log10(a) + t * (Math.log10(b) - Math.log10(a))) : a + t * (b - a); pts.push([x, data(x)]); } }
  g.save(); g.beginPath(); g.rect(m.L, m.T - 2, m.R - m.L, m.B - m.T + 4); g.clip();
  g.strokeStyle = o.color; g.lineWidth = o.width || 2; g.globalAlpha = o.alpha === undefined ? 1 : o.alpha; g.setLineDash(o.dash || []); g.lineJoin = 'round'; g.lineCap = 'round';
  g.beginPath(); let pen = false;
  pts.forEach(p => { if (p === null || !isFinite(p[1]) || !isFinite(p[0])) { pen = false; return; } const X = m.X(p[0]), YY = Y(p[1]); if (!pen) { g.moveTo(X, YY); pen = true; } else g.lineTo(X, YY); });
  if (o.outline) { g.save(); g.strokeStyle = o.outline; g.lineWidth = (o.width || 2) + 2; g.stroke(); g.restore(); }
  g.stroke(); g.restore(); return pts;
};
C.steps = function (g, m, xs, ys, dx, o = {}) { // piecewise-constant cells centred at xs
  g.save(); g.beginPath(); g.rect(m.L, m.T - 2, m.R - m.L, m.B - m.T + 4); g.clip(); g.strokeStyle = o.color; g.lineWidth = o.width || 2; g.beginPath();
  xs.forEach((x, i) => { const a = m.X(x - dx / 2), b = m.X(x + dx / 2), y = m.Y(ys[i]); if (i === 0) g.moveTo(a, y); else g.lineTo(a, y); g.lineTo(b, y); }); g.stroke(); g.restore();
};
C.dot = (g, x, y, r, fill, stroke, lw = 2) => { g.beginPath(); g.arc(x, y, r, 0, 2 * Math.PI); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } };
// handle: accent disc with a ring, big enough to see; the hit radius is separate (22 px)
C.handle = (g, x, y, th, active) => { C.dot(g, x, y, active ? 9 : 8, '#ff4f00', th.surface, 2.5); };
C.text = function (g, s, x, y, o = {}) {
  g.save(); g.font = (o.weight || 500) + ' ' + (o.size || 14) + 'px ' + (o.mono ? (o.th ? o.th.fontMono : 'monospace') : (o.th ? o.th.fontUI : 'sans-serif'));
  g.textAlign = o.align || 'left'; g.textBaseline = o.base || 'middle';
  if (o.bg) { const tw = g.measureText(s).width, hh = (o.size || 14) + 8, xx = o.align === 'center' ? x - tw / 2 : o.align === 'right' ? x - tw : x;
    g.fillStyle = o.bg; C.rrect(g, xx - 6, y - hh / 2, tw + 12, hh, 6); g.fill(); }
  g.fillStyle = o.color || '#000'; g.fillText(s, x, y); g.restore();
};
C.rrect = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
C.hline = (g, m, y, o) => { g.save(); g.strokeStyle = o.color; g.lineWidth = o.width || 1.5; g.setLineDash(o.dash || [5, 4]); g.beginPath(); g.moveTo(m.L, m.Y(y)); g.lineTo(m.R, m.Y(y)); g.stroke(); g.restore(); };
C.vline = (g, m, x, o) => { g.save(); g.strokeStyle = o.color; g.lineWidth = o.width || 1.5; g.setLineDash(o.dash || [5, 4]); g.beginPath(); g.moveTo(m.X(x), m.T); g.lineTo(m.X(x), m.B); g.stroke(); g.restore(); };
// night panel: a little window onto the Rig (same in both themes, so Mach and temperature colours read the same everywhere)
C.night = (g, x, y, w, h, r = 12) => { const gr = g.createRadialGradient(x + w * 0.5, y + h * 0.45, 0, x + w * 0.5, y + h * 0.45, Math.max(w, h) * 0.75);
  gr.addColorStop(0, '#262d38'); gr.addColorStop(0.5, '#161a21'); gr.addColorStop(1, C.NIGHT); g.fillStyle = gr; C.rrect(g, x, y, w, h, r); g.fill(); };
C.NINK = '#f4f1ea'; C.NINK2 = '#f4f1eab8'; C.NINK3 = '#f4f1ea80';

/* ---------- UI shortcuts (thin wrappers that tolerate a missing helper) ---------- */
C.ui = {
  slider: (p, o) => TF.ui.slider(p, o), seg: (p, o) => TF.ui.segmented(p, o), toggle: (p, o) => TF.ui.toggle(p, o),
  button: (p, o) => TF.ui.button(p, o), readout: (p, o) => TF.ui.readout(p, o),
  note(p, text, tone) { if (TF.ui.note) return TF.ui.note(p, text, tone); const e = C.el('p', { class: 'note' }, text); p.appendChild(e); return e; },
  // a row of preset chips (44 px targets)
  chips(p, list, onPick) { const row = C.el('div', { class: 't8-chips', role: 'group' }); list.forEach(c => { const b = C.el('button', { type: 'button', class: 'chip', onClick: () => onPick(c) }, c.label); row.appendChild(b); }); p.appendChild(row); return row; },
  // a status tag with an icon so colour is never the only signal
  tag(p) { const e = C.el('span', { class: 't8-tag', role: 'status', 'aria-live': 'polite' }); p.appendChild(e);
    return { el: e, set(text, tone) { e.className = 't8-tag' + (tone ? ' t8-tag-' + tone : ''); e.innerHTML = (tone === 'good' ? C.ICON.tick : tone === 'warn' ? C.ICON.warn : C.ICON.dot) + '<span></span>'; e.lastChild.textContent = text; } }; }
};
C.ICON = {
  tick: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  warn: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5l9.5 16.5h-19z"/><path d="M12 10v4.5M12 17.6v.1"/></svg>',
  dot: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="12" cy="12" r="5"/></svg>'
};
// Standard widget scaffold: .w-split or .w-stack with a visual column and a controls column.
// C.root(el): tag the widget body with its concept's root class (.t6-w ...) so the shared widget layout in styles-c.css applies.
C.root = function (el) { const fr = el.closest && el.closest('[data-wid]'), id = fr ? String(fr.getAttribute('data-wid')).split('-')[0] : ''; if (/^t\d+$/.test(id)) el.classList.add(id + '-w'); return el; };
C.scaffold = function (el, kind) {
  C.root(el);
  const root = C.el('div', { class: kind === 'split' ? 'w-split' : 'w-stack' }), vis = C.el('div', { class: 'w-vis', style: { minWidth: '0' } }), ctl = C.el('div', { class: 'w-controls' });
  root.append(vis, ctl); el.appendChild(root); return { root, vis, ctl };
};
C.readouts = function (parent, defs) { const row = C.el('div', { class: 'w-readouts' }); parent.appendChild(row); const out = {}; defs.forEach(d => { out[d.key] = C.ui.readout(row, d); }); return out; };

/* ---------- nozzle painter (t8, t9, t12) ----------
   C.drawNozzle(g, box, o): o = { area(x) -> A/At, x0, x1, xt, M(x) | cells:{xc[],M[]}, shockX, exitPlume:{regime, Mj, Me, turn, beta}, maxA, label }
   Draws on a night panel: the nozzle in section, filled by STATIC TEMPERATURE on the module's one colour ramp (o.T0, default 1,000 K,
   so the reservoir glows orange and a supersonic exit runs cold blue, jumping warmer across a shock); Mach is shown by streak length
   (speed) and spacing (density), plus optional numeric Mach tags (o.machTags: [x, ...]). */
C.flowT = (o, M) => (o.T0 || 1000) * TF.gas.T_T0(Math.max(0, M), o.g || 1.4);
C.drawNozzle = function (g, box, o) {
  const pad = 14, plumeW = o.plume ? box.w * 0.30 : 0;
  const x0 = o.x0, x1 = o.x1, maxA = o.maxA || 4;
  const L = box.x + pad + (o.tank ? 42 : 0), R = box.x + box.w - pad - plumeW, cy = box.y + box.h / 2, halfMax = box.h / 2 - pad - 4;
  const X = x => L + (x - x0) / (x1 - x0) * (R - L), H = x => halfMax * sq(o.area(x) / maxA); // axisymmetric look: radius ~ sqrt(area)
  const n = Math.max(60, Math.round(R - L));
  // fill
  if (o.cells) {
    const { xc, M } = o.cells, dx = xc[1] - xc[0];
    xc.forEach((x, i) => { const a = X(x - dx / 2), b = X(x + dx / 2); g.fillStyle = C.ramp(C.flowT(o, M[i])); g.beginPath();
      g.moveTo(a, cy - H(x - dx / 2)); g.lineTo(b, cy - H(x + dx / 2)); g.lineTo(b, cy + H(x + dx / 2)); g.lineTo(a, cy + H(x - dx / 2)); g.closePath(); g.fill();
      if (o.cellLines) { g.strokeStyle = 'rgba(12,15,20,0.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(a, cy - H(x - dx / 2)); g.lineTo(a, cy + H(x - dx / 2)); g.stroke(); } });
  } else {
    for (let i = 0; i < n; i++) { const xa = x0 + (x1 - x0) * i / n, xb = x0 + (x1 - x0) * (i + 1) / n, xm = 0.5 * (xa + xb);
      g.fillStyle = C.ramp(C.flowT(o, o.M(xm))); g.beginPath(); g.moveTo(X(xa), cy - H(xa)); g.lineTo(X(xb) + 0.6, cy - H(xb)); g.lineTo(X(xb) + 0.6, cy + H(xb)); g.lineTo(X(xa), cy + H(xa)); g.closePath(); g.fill(); }
  }
  // streaks: length ~ speed (M scaled by sqrt(T/T0)), spacing ~ 1/density
  if (o.streaks !== false && o.M) {
    g.save(); g.strokeStyle = 'rgba(12,15,20,0.42)'; g.lineWidth = 1.6; g.lineCap = 'round';
    const rows = 5; let x = x0 + 0.02 * (x1 - x0);
    while (x < x1) { const M = o.M(x), tt = 1 / (1 + 0.2 * M * M), rho = pow(tt, 2.5), v = M * sq(tt);
      const len = Math.max(2, Math.min(34, 6 + 26 * v)) , step = (x1 - x0) * (0.028 + 0.05 * (1 - rho));
      for (let r = 0; r < rows; r++) { const eta = -0.8 + 1.6 * r / (rows - 1), yy = cy + eta * H(x) * 0.92, px = X(x);
        g.beginPath(); g.moveTo(px - len / 2, yy); g.lineTo(px + len / 2, yy); g.stroke(); }
      x += step; }
    g.restore();
  }
  // walls
  g.save(); g.strokeStyle = C.STEEL; g.lineWidth = 4; g.lineCap = 'round';
  [-1, 1].forEach(s => { g.beginPath(); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; const yy = cy + s * (H(x) + 2); i ? g.lineTo(X(x), yy) : g.moveTo(X(x), yy); } g.stroke(); });
  g.restore();
  if (o.tank) { g.save(); g.fillStyle = '#262d38'; g.strokeStyle = C.STEEL; g.lineWidth = 3; C.rrect(g, box.x + pad, cy - halfMax - 2, 46, 2 * halfMax + 4, 8); g.fill(); g.stroke();
    g.fillStyle = C.ramp(o.T0 || 1000); g.fillRect(box.x + pad + 4, cy - halfMax + 2, 38, 2 * halfMax - 4); g.restore(); }
  // throat tick
  if (o.xt !== undefined && o.throatMark !== false) { const px = X(o.xt); g.save(); g.setLineDash([3, 4]); g.strokeStyle = C.NINK3; g.lineWidth = 1; g.beginPath(); g.moveTo(px, cy - H(o.xt) - 10); g.lineTo(px, cy - halfMax - 6); g.stroke(); g.restore(); }
  // shock
  if (o.shockX !== null && o.shockX !== undefined) { const px = X(o.shockX), hh = H(o.shockX); g.save(); g.shadowColor = '#fff1d6'; g.shadowBlur = 10; g.strokeStyle = '#fff1d6'; g.lineWidth = 3.5;
    g.beginPath(); g.moveTo(px, cy - hh); g.lineTo(px, cy + hh); g.stroke(); g.restore(); }
  // plume
  if (o.plume) C.drawPlume(g, { x: R, cy, he: H(x1), w: plumeW + pad - 4, maxH: halfMax + 4, T0: o.T0 || 1000, g: o.g || 1.4 }, o.plume);
  // numeric Mach tags just inside the lower wall: Mach is a number here, never a colour
  if (o.machTags && o.M) {
    g.save(); g.font = '600 14px ' + '"JetBrains Mono",ui-monospace,monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    let lastR = -1e9;
    o.machTags.forEach(x => { const M = o.M(x); if (!isFinite(M)) return; const s = 'M ' + (M < 0.995 || M > 1.005 ? M.toFixed(M < 1 ? 2 : 1) : '1'), tw = g.measureText(s).width + 10;
      let px = X(x); px = Math.min(R - tw / 2, Math.max(L + tw / 2, px)); if (px - tw / 2 < lastR + 4) return; lastR = px + tw / 2;
      const py = cy + Math.max(10, H(x) * 0.62);
      g.fillStyle = 'rgba(12,15,20,0.72)'; C.rrect(g, px - tw / 2, py - 10, tw, 20, 6); g.fill(); g.fillStyle = '#f4f1ea'; g.fillText(s, px, py + 0.5); });
    g.restore();
  }
  return { X, H, cy, L, R };
};
/* temperature key for the night panels: a strip of the module ramp from Tlo to Thi with its two end values and a caption */
C.tempKey = function (g, x, y, w, Tlo, Thi, th, cap) {
  const n = Math.max(2, Math.round(w));
  for (let i = 0; i < n; i++) { g.fillStyle = C.ramp(Tlo + (Thi - Tlo) * i / (n - 1)); g.fillRect(x + i * w / n, y, w / n + 0.6, 8); }
  C.text(g, C.comma(Tlo) + ' K', x, y + 22, { th, mono: true, color: C.NINK2 });
  C.text(g, C.comma(Thi) + ' K', x + w, y + 22, { th, mono: true, color: C.NINK2, align: 'right' });
  if (cap) C.text(g, cap, x + w + 12, y + 4, { th, color: C.NINK2 });
};
/* plume beyond the exit. p: {regime, Mj, Me, beta, turn} ; computed spacing 1.306 D sqrt(Mj^2-1) (Prandtl-Pack), shapes sketched */
C.drawPlume = function (g, b, p) {
  const he = b.he, D = 2 * he; g.save(); g.beginPath(); g.rect(b.x, b.cy - b.maxH - 6, b.w + 6, 2 * b.maxH + 12); g.clip();
  if (p.regime === 'subsonic' || p.regime === 'shock-inside') {
    // gentle subsonic jet, slowly spreading and mixing
    const gr = g.createLinearGradient(b.x, 0, b.x + b.w, 0); gr.addColorStop(0, C.ramp(b.T0 * TF.gas.T_T0(p.Me || 0.3, b.g), 0.85)); gr.addColorStop(1, C.ramp(b.T0, 0));
    g.fillStyle = gr; g.beginPath(); g.moveTo(b.x, b.cy - he); g.lineTo(b.x + b.w, b.cy - he * 1.5); g.lineTo(b.x + b.w, b.cy + he * 1.5); g.lineTo(b.x, b.cy + he); g.closePath(); g.fill();
  } else {
    const Mj = p.Mj || p.Me, cell = 1.306 * D * sq(Math.max(Mj * Mj - 1, 0.01)), jetH = p.regime === 'overexpanded' ? he * 0.86 : p.regime === 'underexpanded' ? he * 1.18 : he;
    const gr = g.createLinearGradient(b.x, 0, b.x + b.w, 0); gr.addColorStop(0, C.ramp(b.T0 * TF.gas.T_T0(p.Me, b.g), 0.9)); gr.addColorStop(1, C.ramp(b.T0 * TF.gas.T_T0(Mj, b.g), 0.05));
    g.fillStyle = gr; g.beginPath(); g.moveTo(b.x, b.cy - he);
    for (let x = 0; x <= b.w; x += 3) { const ph = (x / cell) * 2 * Math.PI, wob = p.regime === 'design' ? 0 : 0.10 * Math.sin(ph) * (p.regime === 'overexpanded' ? -1 : 1) * Math.exp(-x / (5 * cell));
      g.lineTo(b.x + x, b.cy - (jetH + (he - jetH) * Math.exp(-x / (0.4 * cell))) * (1 + wob) * (1 + 0.15 * x / b.w)); }
    for (let x = b.w; x >= 0; x -= 3) { const ph = (x / cell) * 2 * Math.PI, wob = p.regime === 'design' ? 0 : 0.10 * Math.sin(ph) * (p.regime === 'overexpanded' ? -1 : 1) * Math.exp(-x / (5 * cell));
      g.lineTo(b.x + x, b.cy + (jetH + (he - jetH) * Math.exp(-x / (0.4 * cell))) * (1 + wob) * (1 + 0.15 * x / b.w)); }
    g.closePath(); g.fill();
    if (p.regime !== 'design') {
      // diamonds: crossing wave lines, one cell = cell length, fading over 5 cells
      for (let k = 0; k < 5; k++) { const xa = b.x + k * cell; if (xa > b.x + b.w) break; const a = 0.85 * (1 - k / 5);
        g.strokeStyle = p.regime === 'overexpanded' ? 'rgba(255,241,214,' + a + ')' : 'rgba(255,241,214,' + (a * 0.7) + ')'; g.lineWidth = p.regime === 'overexpanded' ? 2.2 : 1.6;
        const hh = jetH * (1 + 0.15 * (k * cell) / b.w);
        if (p.regime === 'underexpanded') { // fans from the lips: a few rays
          for (let r = 0; r < 3; r++) { const t = (r + 1) / 4; g.beginPath(); g.moveTo(xa, b.cy - hh); g.lineTo(xa + cell * (0.35 + 0.3 * t), b.cy); g.lineTo(xa, b.cy + hh); g.stroke(); }
          g.beginPath(); g.moveTo(xa + cell * 0.5, b.cy); g.lineTo(xa + cell, b.cy - hh); g.moveTo(xa + cell * 0.5, b.cy); g.lineTo(xa + cell, b.cy + hh); g.stroke();
        } else { g.beginPath(); g.moveTo(xa, b.cy - hh); g.lineTo(xa + cell * 0.5, b.cy); g.lineTo(xa, b.cy + hh); g.moveTo(xa + cell * 0.5, b.cy); g.lineTo(xa + cell, b.cy - hh); g.moveTo(xa + cell * 0.5, b.cy); g.lineTo(xa + cell, b.cy + hh); g.stroke(); }
      }
    }
  }
  g.restore();
};
// cosine-blend C-D nozzle area law on [0,1] (throat at xt), matching the stage's shape family
C.cdArea = (ar, ain = 2.2, xt = 0.38) => x => x <= xt ? 1 + (ain - 1) * 0.5 * (1 + Math.cos(Math.PI * x / xt)) : 1 + (ar - 1) * 0.5 * (1 - Math.cos(Math.PI * (x - xt) / (1 - xt)));
// thrust coefficient C_F = F/(p0 At) for a nozzle state from TF.gas.nozzle
C.thrustCoef = function (ar, pb, g = 1.4) {
  const st = TF.gas.nozzle(ar, pb, g); let pe, Me;
  if (st.regime === 'subsonic' || st.regime === 'shock-inside') { pe = pb; Me = st.Me; } else { pe = st.pe; Me = st.Me; }
  const mf = st.regime === 'subsonic' ? st.mdot : 1; // the formula is per At at choked conditions; subsonic flow uses its own exit state
  return { CF: g * pe * Me * Me * ar + (pe - pb) * ar, st, pe, Me, mf };
};

/* ---------- turbulence: model spectrum and synthetic field (t6, t7, t14) ---------- */
// Pope's model spectrum, non-dimensional with L = 1, eps = 1; eta = Re^-3/4
C.popeE = function (k, eta) { const Cc = 1.5, cL = 6.78, ce = 0.40, b = 5.2;
  const fL = pow(k / sq(k * k + cL), 5 / 3 + 2), ke = k * eta, fe = Math.exp(-b * (pow(pow(ke, 4) + pow(ce, 4), 0.25) - ce));
  return Cc * pow(k, -5 / 3) * fL * fe; };
// cumulative energy fraction on a 2000-point log grid 1e-2..1e8; cached per Re
const specCache = {};
C.spectrum = function (Re) {
  const key = Re.toPrecision(4); if (specCache[key]) return specCache[key];
  const eta = pow(Re, -0.75), n = 2000, ks = new Float64Array(n), E = new Float64Array(n), cum = new Float64Array(n);
  for (let i = 0; i < n; i++) { ks[i] = pow(10, -2 + 10 * i / (n - 1)); E[i] = C.popeE(ks[i], eta); }
  for (let i = 1; i < n; i++) cum[i] = cum[i - 1] + 0.5 * (E[i] + E[i - 1]) * (ks[i] - ks[i - 1]);
  const tot = cum[n - 1]; for (let i = 0; i < n; i++) cum[i] /= tot;
  const out = { Re, eta, ks, E, cum,
    frac(kc) { if (kc <= ks[0]) return 0; if (kc >= ks[n - 1]) return 1; const u = (Math.log10(kc) + 2) / 10 * (n - 1), i = Math.floor(u), t = u - i; return cum[i] + (cum[i + 1] - cum[i]) * t; },
    kAt(f) { for (let i = 1; i < n; i++) if (cum[i] >= f) { const t = (f - cum[i - 1]) / (cum[i] - cum[i - 1]); return pow(10, Math.log10(ks[i - 1]) + t * (Math.log10(ks[i]) - Math.log10(ks[i - 1]))); } return ks[n - 1]; } };
  return (specCache[key] = out);
};
// deterministic PRNG
C.rng = function (seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
/* Synthetic turbulence: 192x192 sum of octaves of smooth periodic value noise; octave j has wavenumber 2^j kMin and
   amplitude (2^j)^(-1/3) (velocity amplitudes of a -5/3 energy spectrum); each octave drifts at its own velocity.
   C.turbField(canvas|null, {kMin, kMax, slope, seed, N}) -> { render(t, {kCut, mean(y), mix, alpha}) -> ImageData-backed canvas, octaves } */
C.turbField = function (_canvas, o = {}) {
  const N = o.N || 192, kMin = o.kMin || 2, seed = o.seed || 7, slope = o.slope === undefined ? -1 / 3 : o.slope, rnd = C.rng(seed);
  const oct = []; for (let j = 0; j < 9; j++) { const k = kMin * pow(2, j), G = new Float32Array(k * k); for (let i = 0; i < k * k; i++) G[i] = rnd() * 2 - 1;
    const ang = rnd() * 2 * Math.PI, sp = 0.04 + 0.06 * rnd(); oct.push({ k, G, amp: pow(pow(2, j), slope), vx: Math.cos(ang) * sp * pow(2, j * 0.35), vy: Math.sin(ang) * sp * pow(2, j * 0.35) }); }
  const cv = document.createElement('canvas'); cv.width = N; cv.height = N; const cg = cv.getContext('2d'), img = cg.createImageData(N, N), F = new Float32Array(N * N);
  const sm = t => t * t * (3 - 2 * t);
  function build(t, kCut) {
    F.fill(0); let ampSum = 0;
    oct.forEach(oc => { if (oc.k > kCut * 1.0001) return; ampSum += oc.amp * oc.amp; const k = oc.k, G = oc.G, ox = oc.vx * t * k, oy = oc.vy * t * k;
      for (let py = 0; py < N; py++) { const fy = py / N * k + oy, iy = Math.floor(fy), ty = sm(fy - iy), y0 = ((iy % k) + k) % k, y1 = (y0 + 1) % k;
        for (let px = 0; px < N; px++) { const fx = px / N * k + ox, ix = Math.floor(fx), tx = sm(fx - ix), x0 = ((ix % k) + k) % k, x1 = (x0 + 1) % k;
          const a = G[y0 * k + x0], b = G[y0 * k + x1], c = G[y1 * k + x0], d = G[y1 * k + x1];
          F[py * N + px] += oc.amp * (a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty); } } });
    return ampSum;
  }
  return {
    octaves: oct.map(x => x.k), N,
    // returns an offscreen canvas N x N. opts: kCut (largest wavenumber kept), mean(yFrac)->[-1,1], env(yFrac)->[0,1], gain
    render(t, opts = {}) {
      const kCut = opts.kCut === undefined ? 1e9 : opts.kCut, amp = build(t, kCut), norm = 1 / sq(oct.reduce((s, x) => s + x.amp * x.amp, 0)) * (opts.gain || 1.6);
      const d = img.data;
      for (let py = 0; py < N; py++) { const yf = py / (N - 1), mean = opts.mean ? opts.mean(yf) : 0, env = opts.env ? opts.env(yf) : 1;
        for (let px = 0; px < N; px++) { const v = Math.max(-1, Math.min(1, mean + env * F[py * N + px] * norm)), c = C.divRGB(v), i = 4 * (py * N + px);
          d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; } }
      cg.putImageData(img, 0, 0); return cv;
    },
    // a point value (for probe traces): same field, one sample
    sample(t, xf, yf, kCut) { let s = 0, n2 = 0; oct.forEach(oc => { n2 += oc.amp * oc.amp; if (oc.k > kCut * 1.0001) return; const k = oc.k, fx = xf * k + oc.vx * t * k, fy = yf * k + oc.vy * t * k,
        ix = Math.floor(fx), iy = Math.floor(fy), tx = sm(fx - ix), ty = sm(fy - iy), x0 = ((ix % k) + k) % k, x1 = (x0 + 1) % k, y0 = ((iy % k) + k) % k, y1 = (y0 + 1) % k, G = oc.G;
        const a = G[y0 * k + x0], b = G[y0 * k + x1], c = G[y1 * k + x0], dd = G[y1 * k + x1]; s += oc.amp * (a + (b - a) * tx + (c - a) * ty + (a - b - c + dd) * tx * ty); }); return s / sq(n2); }
  };
};

/* spectrum painter shared by t7-cascade and t14-res.
   o: { Re, kc (cut-off wavenumber or null), shade: [[k0,k1,label,color]...], regions: bool } -> chart map */
C.drawSpectrum = function (g, box, th, o) {
  const sp = C.spectrum(o.Re), kmax = Math.min(1e6, 6 / sp.eta), kmin = 0.1;
  const E = k => C.popeE(k, sp.eta), ys = C.logspace(kmin, kmax, 200).map(E).filter(v => v > 0);
  const yMax = Math.max(...ys) * 4, yMin = Math.max(yMax * 1e-14, Math.min(...ys));
  const m = C.chart(g, box, { x: { min: kmin, max: kmax, log: true, label: o.xLabel || (box.w < 460 ? 'Eddy wavenumber κL (big → small)' : 'Eddy wavenumber κL (big eddies left, small right)') }, y: { min: yMin, max: yMax, log: true, label: 'Energy E(κ)', ticks: C.logspace(Math.pow(10, Math.ceil(Math.log10(yMin))), Math.pow(10, Math.floor(Math.log10(yMax))), Math.floor(Math.log10(yMax)) - Math.ceil(Math.log10(yMin)) + 1).filter((v, i, a) => a.length < 7 || i % 2 === 0) } }, th);
  (o.shade || []).forEach(([a, b, lab, col]) => { const x0 = m.X(Math.max(kmin, a)), x1 = m.X(Math.min(kmax, b)); if (x1 <= x0) return; g.fillStyle = C.rgba(col, 0.13); g.fillRect(x0, m.T, x1 - x0, m.B - m.T); if (lab) C.text(g, lab, (x0 + x1) / 2, m.B - 14, { th, align: 'center', color: th.ink2, weight: 600 }); });
  if (o.regions) {
    const k1 = 3, k2 = 0.1 / sp.eta;
    g.fillStyle = C.rgba(th.cold, 0.10); g.fillRect(m.L, m.T, m.X(k1) - m.L, m.B - m.T);
    g.fillStyle = C.rgba(th.hot, 0.10); g.fillRect(m.X(k2), m.T, m.R - m.X(k2), m.B - m.T);
  }
  // reference -5/3 line through the inertial range
  const kr = Math.sqrt(3 * 0.1 / sp.eta), Er = E(kr) * 2.2;
  C.series(g, m, k => Er * Math.pow(k / kr, -5 / 3), { color: th.ink3, width: 1.5, dash: [6, 5], log: true, x0: kr / 8, x1: kr * 8 });
  C.series(g, m, E, { color: th.ink, width: 2.5, log: true, n: 300 });
  if (o.regions) {
    // labels sit low in each band, where the curve never goes (it is high on the left and falls only at the far right)
    const narrow = m.R - m.L < 460, k1x = m.X(3), k2x = m.X(Math.min(kmax, 0.1 / sp.eta));
    const lab = narrow ? [['energy', 'goes in', (m.L + k1x) / 2, 'center'], ['cascade', 'slope −5/3', (k1x + k2x) / 2, 'center'], ['to', 'heat', k2x + 6, 'left']]
      : [['big eddies:', 'energy goes in', (m.L + k1x) / 2, 'center'], ['cascade:', 'slope −5/3', (k1x + k2x) / 2, 'center'], ['viscosity wins:', 'energy leaves as heat', k2x + 8, 'left']];
    lab.forEach(([a, b, x, al]) => { C.text(g, a, x, m.B - 40, { th, align: al, color: th.ink2, weight: 600 }); C.text(g, b, x, m.B - 20, { th, align: al, color: th.ink2 }); });
  }
  return { m, sp };
};

/* ---------- grid-point estimates for a flat-plate boundary layer (t14) ----------
   Choi & Moin (2012). Exponents exact; prefactors as published for WRLES (0.021) and WMLES (54.7 n Re^(2/7)[(Re/Re0)^(5/7) - 1]);
   the DNS prefactor (1.53e-4) is an order-of-magnitude anchor. Below Re 6e5 each line is held at its value there. */
C.cost = function (Re) {
  const R0 = 5e5, Rm = Math.max(Re, 6e5), n = 2500;
  return {
    dns: 1.53e-4 * pow(Rm, 37 / 14) * (1 - pow(R0 / Rm, 23 / 14)),
    wr: 0.021 * pow(Rm, 13 / 7) * (1 - pow(R0 / Rm, 6 / 7)),
    wm: 54.7 * n * pow(Rm, 2 / 7) * (pow(Rm / R0, 5 / 7) - 1),
    rans: 1e6 * (1 + 0.3 * Math.log10(Math.max(Re, 1e4) / 1e5)),
    held: Re < 6e5
  };
};
C.MACHINES = [['laptop', 1e7], ['university cluster', 1e9], ['largest supercomputers', 1e12]];
C.machineFor = N => N <= 1e7 ? 'a laptop' : N <= 1e9 ? 'a university cluster' : N <= 1e12 ? 'the largest supercomputers' : 'no machine yet';

/* ---------- Fanno / Rayleigh state lines on a T-s chart (t10) ----------
   Returns T/T_a and (s - s_a)/cp along each line, through inlet Mach Ma. */
C.fannoTs = (M, Ma, g = 1.4) => ({ T: TF.gas.T_T0(M, g) / TF.gas.T_T0(Ma, g), s: (g - 1) / g * (TF.gas.fanno(M, g).s_R - TF.gas.fanno(Ma, g).s_R) });
C.rayTs = (M, Ma, g = 1.4) => ({ T: TF.gas.rayleigh(M, g).T / TF.gas.rayleigh(Ma, g).T, s: TF.gas.rayleigh(M, g).s_cp - TF.gas.rayleigh(Ma, g).s_cp });

/* ---------- small numerical bits ---------- */
C.logspace = (a, b, n) => Array.from({ length: n }, (_, i) => pow(10, Math.log10(a) + (Math.log10(b) - Math.log10(a)) * i / (n - 1)));
C.linspace = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));
C.ln10 = LN10;

C.selfTest = () => [
  { name: 'C: Pope spectrum 80% at Re 1e5', got: C.spectrum(1e5).kAt(0.8), want: 35.2, tol: 0.02 },
  { name: 'C: Pope spectrum 90% at Re 1e5', got: C.spectrum(1e5).kAt(0.9), want: 91.6, tol: 0.02 },
  { name: 'C: thrust coefficient AR 2 design', got: C.thrustCoef(2, TF.gas.nozzle(2, 0.5).pb3).CF, want: 1.2695, tol: 0.002 },
  { name: 'C: WRLES points at Re 1e6', got: C.cost(1e6).wr, want: 1.31e9, tol: 0.02 },
  { name: 'C: Fanno/Rayleigh second crossing entropy at M2', got: C.fannoTs(0.57735, 2).s, want: 0.0935, tol: 0.003 }
];
