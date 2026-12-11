/* plot.js: TF.plot, a calm canvas plot with direct labels and draggable, keyboard-accessible handles (5.5).
   Owner: Builder A.
   TF.plot(parent, {
     height | aspect (width / height),
     x: { min, max, label, log, ticks, fmt }, y: {...}, y2: {...},
     series: [{ id, kind:'line'|'area'|'points'|'steps'|'bars', data:[[x,y],...] | fn(x), color, width, dash, label, axis:'y'|'y2', colorBy(x,y)->css, fill, base, samples }],
     bands: [{ x0, x1, color, label }], lines: [{ x | y, color, dash, label, axis }], notes: [{ x, y, text, anchor, color, axis }],
     handles: [{ id, x, y, label, constrain(x,y)->[x,y], onDrag(x,y), onEnd(x,y), color, step }],
     hover: fn(x) -> [{ label, value }]
   }) -> { el, set(partial), redraw(), toPx(x,y,axis), fromPx(px,py,axis), destroy() }
   Colours may be CSS colours, 'var(--token)', or theme keys: ink, ink2, ink3, accent, cold, hot, metal, good, warn, line. */
const el = TF.el, D = document;
const FONT_PX = 14;

function niceStep(span, n) {
  const raw = span / Math.max(1, n), p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p;
  return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p;
}
function linTicks(min, max, n) {
  const s = niceStep(max - min, n), out = [];
  for (let v = Math.ceil(min / s - 1e-9) * s; v <= max + s * 1e-9; v += s) out.push(Math.abs(v) < s * 1e-9 ? 0 : v);
  return out;
}
function logTicks(min, max, maxN) {
  const a = Math.floor(Math.log10(min) + 1e-9), b = Math.ceil(Math.log10(max) - 1e-9), out = [];
  const dec = b - a, stride = Math.max(1, Math.ceil(dec / Math.max(2, maxN)));
  for (let e = a; e <= b; e += stride) { const v = Math.pow(10, e); if (v >= min * 0.999 && v <= max * 1.001) out.push(v); }
  if (dec <= 2) for (let e = a; e <= b; e++) [2, 5].forEach(m => { const v = m * Math.pow(10, e); if (v > min && v < max) out.push(v); });
  return out.sort((p, q) => p - q);
}
function tickFmt(v, ax) {
  if (ax.fmt) return ax.fmt(v);
  if (ax.log) { const e = Math.round(Math.log10(v)); if (Math.abs(v - Math.pow(10, e)) < 1e-9 * v && (e > 4 || e < -3)) return '10' + supd(e); }
  return TF.fmt(v, 4);
}
function supd(n) { const m = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' }; return String(n).split('').map(c => m[c]).join(''); }

function resolveColor(c, th, fallback) {
  if (!c) return fallback;
  if (th[c] !== undefined && typeof th[c] === 'string') return th[c];
  const m = /^var\((--[\w-]+)\)$/.exec(c);
  if (m) { const v = getComputedStyle(D.getElementById('sheet') || D.documentElement).getPropertyValue(m[1]).trim(); return v || fallback; }
  return c;
}

TF.plot = function (parent, opts) {
  opts = Object.assign({ series: [], bands: [], lines: [], notes: [], handles: [] }, opts || {});
  const wrap = el('div', { class: 'plot' });
  const cv = el('canvas', { class: 'plot-cv', role: 'img', 'aria-label': opts.aria || ((opts.y && opts.y.label ? opts.y.label : 'Value') + ' against ' + (opts.x && opts.x.label ? opts.x.label : 'x')) });
  const hv = el('div', { class: 'plot-hover', 'aria-hidden': 'true', hidden: true });
  wrap.append(cv, hv);
  if (parent) parent.append(wrap);
  const ctx = cv.getContext('2d');
  let W = 300, H = 200, dpr = 1, box = { l: 48, r: 16, t: 28, b: 44 }, th = TF.theme();
  let hoverX = null, dragging = null, alive = true;
  const handleEls = {};

  const ax = k => opts[k] || { min: 0, max: 1 };
  function sx(x) { const a = ax('x'); const t = a.log ? Math.log(x / a.min) / Math.log(a.max / a.min) : (x - a.min) / (a.max - a.min); return box.l + t * (W - box.l - box.r); }
  function sy(y, k) { const a = ax(k || 'y'); const t = a.log ? Math.log(y / a.min) / Math.log(a.max / a.min) : (y - a.min) / (a.max - a.min); return H - box.b - t * (H - box.t - box.b); }
  function ix(px) { const a = ax('x'), t = (px - box.l) / (W - box.l - box.r); return a.log ? a.min * Math.pow(a.max / a.min, t) : a.min + t * (a.max - a.min); }
  function iy(py, k) { const a = ax(k || 'y'), t = (H - box.b - py) / (H - box.t - box.b); return a.log ? a.min * Math.pow(a.max / a.min, t) : a.min + t * (a.max - a.min); }

  function size() {
    const w = Math.max(200, Math.round(wrap.clientWidth || (parent && parent.clientWidth) || 320));
    let h = opts.height ? (typeof opts.height === 'function' ? opts.height(w) : opts.height) : Math.round(w / (opts.aspect || 1.6));
    h = Math.max(140, h);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    if (w !== W || h !== H || cv.width !== Math.round(w * dpr)) {
      W = w; H = h; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.height = H + 'px';
    }
  }
  function ticksOf(k, n) { const a = ax(k); if (a.ticks) return a.ticks; return a.log ? logTicks(a.min, a.max, n) : linTicks(a.min, a.max, n); }
  function seriesData(s) {
    if (typeof s.data === 'function') {
      const a = ax('x'), n = s.samples || Math.min(400, Math.max(80, Math.round(W / 2))), out = [];
      for (let i = 0; i <= n; i++) { const x = a.log ? a.min * Math.pow(a.max / a.min, i / n) : a.min + (a.max - a.min) * i / n; const y = s.data(x); if (y !== null && y !== undefined && isFinite(y)) out.push([x, y]); else out.push(null); }
      return out;
    }
    return s.data || [];
  }
  function font(weight, px, mono) { return (weight || 500) + ' ' + (px || FONT_PX) + 'px ' + (mono ? th.fontMono : th.fontUI); }

  function draw() {
    if (!alive) return;
    th = TF.theme();
    size();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    // margins from tick widths
    ctx.font = font(500, FONT_PX, true);
    const ny = Math.max(3, Math.round((H - 70) / 44)), nx = Math.max(3, Math.round(W / 90));
    const yT = ticksOf('y', ny), xT = ticksOf('x', nx), y2T = opts.y2 ? ticksOf('y2', ny) : [];
    let lw = 0; yT.forEach(v => { lw = Math.max(lw, ctx.measureText(tickFmt(v, ax('y'))).width); });
    let rw = 0; y2T.forEach(v => { rw = Math.max(rw, ctx.measureText(tickFmt(v, ax('y2'))).width); });
    // end labels need room on the right
    let labW = 0;
    if (opts.series.length <= 4) { ctx.font = font(600, FONT_PX); opts.series.forEach(s => { if (s.label && !s.noEndLabel) labW = Math.max(labW, ctx.measureText(s.label).width + 10); }); }
    box = { l: Math.ceil(lw) + 14, r: Math.max(12, opts.y2 ? Math.ceil(rw) + 14 : 0, Math.min(labW, W * 0.3)), t: (ax('y').label || (opts.y2 && ax('y2').label)) ? 30 : 14, b: ax('x').label ? 50 : 30 };
    if (opts.pad) Object.assign(box, opts.pad);
    const pw = W - box.l - box.r, ph = H - box.t - box.b;
    // bands
    (opts.bands || []).forEach(b => {
      const x0 = sx(Math.max(b.x0, ax('x').min)), x1 = sx(Math.min(b.x1, ax('x').max));
      ctx.fillStyle = resolveColor(b.color, th, th.tile); ctx.globalAlpha = b.alpha !== undefined ? b.alpha : 1;
      ctx.fillRect(x0, box.t, x1 - x0, ph); ctx.globalAlpha = 1;
      if (b.label) { ctx.font = font(500, FONT_PX); ctx.fillStyle = th.ink2; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; const tw = ctx.measureText(b.label).width; if (tw < x1 - x0 + 40) ctx.fillText(b.label, TF.clamp((x0 + x1) / 2, box.l + tw / 2, W - box.r - tw / 2), box.t + 4); }
    });
    // grid
    ctx.strokeStyle = th.grid; ctx.lineWidth = 1;
    ctx.beginPath();
    yT.forEach(v => { const y = Math.round(sy(v)) + 0.5; ctx.moveTo(box.l, y); ctx.lineTo(W - box.r, y); });
    xT.forEach(v => { const x = Math.round(sx(v)) + 0.5; ctx.moveTo(x, box.t); ctx.lineTo(x, H - box.b); });
    ctx.stroke();
    // axes
    ctx.strokeStyle = th.line; ctx.beginPath(); ctx.moveTo(box.l + 0.5, box.t); ctx.lineTo(box.l + 0.5, H - box.b + 0.5); ctx.lineTo(W - box.r, H - box.b + 0.5); if (opts.y2) { ctx.moveTo(W - box.r + 0.5, box.t); ctx.lineTo(W - box.r + 0.5, H - box.b); } ctx.stroke();
    // tick labels
    ctx.font = font(500, FONT_PX, true); ctx.fillStyle = th.ink3;
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    yT.forEach(v => ctx.fillText(tickFmt(v, ax('y')), box.l - 7, sy(v)));
    if (opts.y2) { ctx.textAlign = 'left'; y2T.forEach(v => ctx.fillText(tickFmt(v, ax('y2')), W - box.r + 7, sy(v, 'y2'))); }
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    let lastR = -1e9;
    xT.forEach(v => { const t = tickFmt(v, ax('x')), w = ctx.measureText(t).width, x = TF.clamp(sx(v), w / 2, W - w / 2); if (x - w / 2 > lastR + 6) { ctx.fillText(t, x, H - box.b + 7); lastR = x + w / 2; } });
    // axis titles
    ctx.font = font(500, FONT_PX); ctx.fillStyle = th.ink2;
    if (ax('x').label) { ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; ctx.fillText(ax('x').label, W - box.r, H - 2); }
    if (ax('y').label) { ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText(ax('y').label, 2, 4); }
    if (opts.y2 && ax('y2').label) { ctx.textAlign = 'right'; ctx.textBaseline = 'top'; ctx.fillText(ax('y2').label, W - 2, 4); }
    // clip plot area
    ctx.save(); ctx.beginPath(); ctx.rect(box.l, box.t - 2, pw + 2, ph + 4); ctx.clip();
    // reference lines
    (opts.lines || []).forEach(L => {
      ctx.strokeStyle = resolveColor(L.color, th, th.ink3); ctx.lineWidth = L.width || 1.25; ctx.setLineDash(L.dash || [4, 4]);
      ctx.beginPath();
      if (L.x !== undefined) { const x = sx(L.x); ctx.moveTo(x, box.t); ctx.lineTo(x, H - box.b); }
      else { const y = sy(L.y, L.axis); ctx.moveTo(box.l, y); ctx.lineTo(W - box.r, y); }
      ctx.stroke(); ctx.setLineDash([]);
    });
    // series
    const ends = [];
    opts.series.forEach(s => {
      const data = seriesData(s), k = s.axis || 'y', col = resolveColor(s.color, th, th.accent), lw = s.width || 2.25;
      if (s.hidden) return;
      ctx.setLineDash(s.dash || []);
      if (s.kind === 'bars') {
        const bw = s.barWidth ? Math.abs(sx(s.barWidth) - sx(0)) : Math.max(4, pw / Math.max(1, data.length) * 0.6);
        data.forEach(d => { if (!d) return; ctx.fillStyle = s.colorBy ? s.colorBy(d[0], d[1]) : col; const y0 = sy(s.base !== undefined ? s.base : Math.max(ax(k).min, 0), k), y1 = sy(d[1], k); ctx.fillRect(sx(d[0]) - bw / 2, Math.min(y0, y1), bw, Math.abs(y1 - y0)); });
      } else if (s.kind === 'points') {
        data.forEach(d => { if (!d) return; ctx.fillStyle = s.colorBy ? s.colorBy(d[0], d[1]) : col; ctx.beginPath(); ctx.arc(sx(d[0]), sy(d[1], k), s.r || 3.5, 0, 6.2832); ctx.fill(); });
      } else {
        const path = () => {
          ctx.beginPath(); let pen = false, py = 0;
          data.forEach(d => {
            if (!d) { pen = false; return; }
            const X = sx(d[0]), Y = sy(d[1], k);
            if (!pen) { ctx.moveTo(X, Y); pen = true; }
            else if (s.kind === 'steps') { ctx.lineTo(X, py); ctx.lineTo(X, Y); }
            else ctx.lineTo(X, Y);
            py = Y;
          });
        };
        if (s.kind === 'area') {
          const base = sy(s.base !== undefined ? s.base : ax(k).min, k);
          const pts = data.filter(Boolean);
          if (pts.length) {
            ctx.beginPath(); ctx.moveTo(sx(pts[0][0]), base);
            pts.forEach(d => ctx.lineTo(sx(d[0]), sy(d[1], k)));
            if (s.base2) { for (let i = pts.length - 1; i >= 0; i--) ctx.lineTo(sx(pts[i][0]), sy(s.base2(pts[i][0]), k)); }
            else ctx.lineTo(sx(pts[pts.length - 1][0]), base);
            ctx.closePath(); ctx.fillStyle = resolveColor(s.fill, th, col); ctx.globalAlpha = s.fillAlpha !== undefined ? s.fillAlpha : 0.22; ctx.fill(); ctx.globalAlpha = 1;
          }
        }
        if (s.colorBy) {
          if (!th.dark) { ctx.strokeStyle = 'rgba(22,24,29,.2)'; ctx.lineWidth = lw + 2; ctx.lineJoin = 'round'; path(); ctx.stroke(); }
          ctx.lineWidth = lw; ctx.lineCap = 'round';
          for (let i = 1; i < data.length; i++) {
            const a = data[i - 1], b = data[i]; if (!a || !b) continue;
            ctx.strokeStyle = s.colorBy((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); ctx.beginPath(); ctx.moveTo(sx(a[0]), sy(a[1], k)); ctx.lineTo(sx(b[0]), sy(b[1], k)); ctx.stroke();
          }
        } else if (s.kind !== 'area' || s.stroke !== false) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; path(); ctx.stroke(); }
      }
      ctx.setLineDash([]);
      if (s.label && !s.noEndLabel && opts.series.length <= 4) {
        let last = null; for (let i = data.length - 1; i >= 0; i--) if (data[i] && data[i][0] <= ax('x').max && data[i][0] >= ax('x').min) { last = data[i]; break; }
        if (last) ends.push({ y: sy(last[1], k), x: sx(last[0]), text: s.label, color: s.colorBy ? th.ink2 : col });
      }
    });
    ctx.restore();
    // end labels, de-collided
    ends.sort((a, b) => a.y - b.y);
    for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 18) ends[i].y = ends[i - 1].y + 18;
    for (let i = ends.length - 2; i >= 0; i--) if (ends[i].y > ends[i + 1].y - 18) ends[i].y = ends[i + 1].y - 18;
    ctx.font = font(600, FONT_PX); ctx.textBaseline = 'middle';
    ends.forEach(e => {
      const tw = ctx.measureText(e.text).width;
      let x = e.x + 6, align = 'left';
      if (x + tw > W - 2) { x = Math.min(e.x, W - 2) - 6; align = 'right'; }
      const y = TF.clamp(e.y, box.t + 8, H - box.b - 8);
      halo(e.text, x, y, align, e.color);
    });
    // legend when more than four series
    if (opts.series.length > 4) {
      ctx.font = font(500, FONT_PX); let lx = box.l + 8, ly = box.t + 10;
      opts.series.forEach(s => { if (!s.label || s.hidden) return; const tw = ctx.measureText(s.label).width; if (lx + tw + 26 > W - box.r) { lx = box.l + 8; ly += 20; } ctx.fillStyle = resolveColor(s.color, th, th.accent); ctx.fillRect(lx, ly - 2, 12, 4); halo(s.label, lx + 16, ly, 'left', th.ink2); lx += tw + 34; });
    }
    // notes
    (opts.notes || []).forEach(n => {
      const X = sx(n.x), Y = sy(n.y, n.axis);
      ctx.font = font(n.bold ? 600 : 500, FONT_PX); ctx.textBaseline = 'middle';
      const a = n.anchor || 'left', tw = ctx.measureText(n.text).width;
      let x = X, y = Y, align = 'left';
      if (a === 'right') { x = X - 8; align = 'right'; } else if (a === 'center' || a === 'n' || a === 's') { align = 'center'; y = a === 'n' ? Y - 14 : a === 's' ? Y + 14 : Y; } else x = X + 8;
      if (align === 'left' && x + tw > W - 2) { x = X - 8; align = 'right'; }
      if (align === 'right' && x - tw < 2) { x = X + 8; align = 'left'; }
      if (align === 'center') x = TF.clamp(x, tw / 2 + 2, W - tw / 2 - 2);
      if (n.dot) { ctx.fillStyle = resolveColor(n.color, th, th.ink); ctx.beginPath(); ctx.arc(X, Y, 3.5, 0, 6.2832); ctx.fill(); }
      halo(n.text, x, TF.clamp(y, 9, H - 9), align, resolveColor(n.color, th, th.ink2));
    });
    // hover crosshair
    if (hoverX !== null && opts.hover) {
      const X = sx(hoverX);
      ctx.strokeStyle = th.ink3; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(X, box.t); ctx.lineTo(X, H - box.b); ctx.stroke(); ctx.setLineDash([]);
    }
    // handles
    (opts.handles || []).forEach(h => {
      const X = sx(h.x), Y = sy(h.y, h.axis);
      ctx.fillStyle = resolveColor(h.color, th, th.accent);
      ctx.beginPath(); ctx.arc(X, Y, dragging === h.id ? 10 : 8, 0, 6.2832); ctx.fill();
      ctx.strokeStyle = th.surface; ctx.lineWidth = 2.5; ctx.stroke();
      const he = handleEls[h.id]; if (he) { he.style.left = X + 'px'; he.style.top = Y + 'px'; }
    });
  }
  function halo(text, x, y, align, color) {
    ctx.textAlign = align; ctx.lineJoin = 'round';
    ctx.strokeStyle = th.surface; ctx.lineWidth = 4; ctx.strokeText(text, x, y);
    ctx.fillStyle = color; ctx.fillText(text, x, y);
  }

  // handles as focusable sliders laid over the canvas
  function syncHandles() {
    const want = new Set((opts.handles || []).map(h => h.id));
    Object.keys(handleEls).forEach(id => { if (!want.has(id)) { handleEls[id].remove(); delete handleEls[id]; } });
    (opts.handles || []).forEach(h => {
      let e = handleEls[h.id];
      if (!e) {
        e = el('button', { class: 'plot-h', type: 'button', role: 'slider', 'aria-label': h.label || ('Handle ' + h.id) });
        e.addEventListener('keydown', ev => {
          const hh = (opts.handles || []).find(q => q.id === h.id); if (!hh) return;
          const ks = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[ev.key]; if (!ks) return;
          ev.preventDefault();
          const f = (ev.shiftKey ? 10 : 1) * 0.01;
          const ax0 = ax('x'), ay0 = ax(hh.axis || 'y');
          let x = hh.x, y = hh.y;
          if (ks[0]) x = ax0.log ? x * Math.pow(ax0.max / ax0.min, f * ks[0]) : x + (hh.stepX || (ax0.max - ax0.min) * f) * ks[0];
          if (ks[1]) y = ay0.log ? y * Math.pow(ay0.max / ay0.min, f * ks[1]) : y + (hh.stepY || (ay0.max - ay0.min) * f) * ks[1];
          move(hh, x, y, true);
        });
        wrap.append(e); handleEls[h.id] = e;
      }
      e.setAttribute('aria-valuetext', h.valueText ? h.valueText(h.x, h.y) : (ax('x').label || 'x') + ' ' + TF.fmt(h.x, 3) + ', ' + (ax(h.axis || 'y').label || 'y') + ' ' + TF.fmt(h.y, 3));
    });
  }
  function move(h, x, y, fromKey) {
    const a = ax('x'), b = ax(h.axis || 'y');
    x = TF.clamp(x, Math.min(a.min, a.max), Math.max(a.min, a.max)); y = TF.clamp(y, Math.min(b.min, b.max), Math.max(b.min, b.max));
    if (h.constrain) { const r = h.constrain(x, y); x = r[0]; y = r[1]; }
    h.x = x; h.y = y;
    if (h.onDrag) h.onDrag(x, y);
    syncHandles(); draw();
    if (fromKey && h.onEnd) h.onEnd(x, y);
  }
  function local(e) { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function hit(px, py) {
    let best = null, bd = 22 * 22;
    (opts.handles || []).forEach(h => { const dx = sx(h.x) - px, dy = sy(h.y, h.axis) - py, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = h; } });
    return best;
  }
  const onDown = e => {
    const [px, py] = local(e), h = hit(px, py);
    if (!h) return;
    e.preventDefault();
    dragging = h.id; cv.setPointerCapture(e.pointerId); wrap.classList.add('dragging');
    const o = handleEls[h.id]; if (o) o.focus({ preventScroll: true });
    draw();
  };
  const onMove = e => {
    const [px, py] = local(e);
    if (dragging) { const h = (opts.handles || []).find(q => q.id === dragging); if (h) move(h, ix(px), iy(py, h.axis)); return; }
    cv.style.cursor = hit(px, py) ? 'grab' : (opts.hover ? 'crosshair' : 'default');
    if (opts.hover && e.pointerType !== 'touch') showHover(px);
  };
  const onUp = () => {
    if (!dragging) return;
    const h = (opts.handles || []).find(q => q.id === dragging); dragging = null; wrap.classList.remove('dragging');
    if (h && h.onEnd) h.onEnd(h.x, h.y); draw();
  };
  function showHover(px) {
    if (px < box.l || px > W - box.r) { hideHover(); return; }
    hoverX = ix(px);
    const rows = opts.hover(hoverX) || [];
    hv.hidden = !rows.length;
    hv.innerHTML = rows.map(r => '<div><span>' + TF.esc(r.label) + '</span><b>' + TF.esc(r.value) + '</b></div>').join('');
    const left = sx(hoverX), hw = hv.offsetWidth;
    hv.style.left = (left + 12 + hw > W ? left - 12 - hw : left + 12) + 'px';
    hv.style.top = box.t + 'px';
    draw();
  }
  function hideHover() { if (hoverX !== null) { hoverX = null; hv.hidden = true; draw(); } }
  cv.addEventListener('pointerdown', onDown);
  cv.addEventListener('pointermove', onMove);
  cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp);
  cv.addEventListener('pointerleave', () => { if (!dragging) hideHover(); });
  // touch: only capture when starting on a handle, so the page scrolls otherwise
  cv.style.touchAction = (opts.handles && opts.handles.length) ? 'pan-y' : 'auto';

  const ro = new ResizeObserver(() => { const w = Math.round(wrap.clientWidth); if (w && w !== W) draw(); });
  ro.observe(wrap);
  const offTheme = TF.onTheme(() => draw());
  syncHandles(); draw();

  return {
    el: wrap, canvas: cv,
    set(p) { Object.assign(opts, p || {}); syncHandles(); draw(); },
    redraw() { syncHandles(); draw(); },
    opts,
    toPx: (x, y, k) => [sx(x), sy(y, k)],
    fromPx: (px, py, k) => [ix(px), iy(py, k)],
    box: () => Object.assign({ W, H }, box),
    destroy() { alive = false; ro.disconnect(); offTheme(); wrap.remove(); }
  };
};
