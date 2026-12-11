/* ================================================================
   CHART KIT: DPR-aware canvases for the night-inset benches (§3.5).
   Axes, lines, dashed commands, limits, hatched regions, direct labels,
   draggable handles that are also keyboard sliders.
   ================================================================ */
const CC = { ink: '#f4f1ea', ink2: 'rgba(244,241,234,.72)', ink3: 'rgba(244,241,234,.5)', line: 'rgba(244,241,234,.16)', grid: 'rgba(244,241,234,.08)', acc: '#ff4f00', accT: '#ff7a3d', fuel: '#c9f24b', temp: '#ff9a3c', a: '#b58cff', b: '#ff8fcf', cold: '#3f9cff', oil: '#c9963a', stage: '#0c0f14', raise: '#171b22', good: '#4cc38a' };
const FM = '500 14px "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace';
const FU = '500 14px "Inter Tight", system-ui, sans-serif';
const FU6 = '600 14px "Inter Tight", system-ui, sans-serif';
const CHARTS = new Set();
const autoF = v => { const a = Math.abs(v); return fmt(v, a === 0 || a >= 10 || Math.abs(v - Math.round(v)) < 1e-9 ? 0 : a >= 1 ? 1 : 2); };
let hatchPat = null;
function makeHatch(ctx, color) {
  const c = D_.createElement('canvas'); c.width = c.height = 10; const x = c.getContext('2d');
  x.strokeStyle = color; x.lineWidth = 1.5; x.beginPath(); x.moveTo(-2, 12); x.lineTo(12, -2); x.moveTo(-2, 2); x.lineTo(2, -2); x.moveTo(8, 12); x.lineTo(12, 8); x.stroke();
  return ctx.createPattern(c, 'repeat');
}
function Chart(canvas, o) {
  o = o || {};
  const C = {
    cv: canvas, ctx: canvas.getContext('2d'), w: 300, h: o.h || 220, dpr: 1, handles: [], hEls: [],
    pad: Object.assign({ l: 56, r: 16, t: 14, b: 44 }, o.pad || {}),
    x: Object.assign({ min: 0, max: 1, title: '', ticks: 4, fmt: autoF }, o.x || {}),
    y: Object.assign({ min: 0, max: 1, title: '', ticks: 4, fmt: autoF }, o.y || {}),
    render: o.render || null, label: o.label || '', axes: o.axes !== false,
    X(v) { return C.pad.l + (v - C.x.min) / (C.x.max - C.x.min) * (C.w - C.pad.l - C.pad.r); },
    Y(v) { return C.h - C.pad.b - (v - C.y.min) / (C.y.max - C.y.min) * (C.h - C.pad.t - C.pad.b); },
    iX(px) { return C.x.min + (px - C.pad.l) / (C.w - C.pad.l - C.pad.r) * (C.x.max - C.x.min); },
    iY(py) { return C.y.min + (C.h - C.pad.b - py) / (C.h - C.pad.t - C.pad.b) * (C.y.max - C.y.min); },
    resize() {
      const w = Math.max(120, Math.round(canvas.parentNode ? canvas.parentNode.clientWidth : 300));
      const dpr = Math.min(2, W_.devicePixelRatio || 1);
      if (w === C.w && dpr === C.dpr && C.h === C.hh && canvas.width) return false;
      C.w = w; C.dpr = dpr; C.hh = C.h; canvas.style.height = C.h + 'px'; canvas.style.width = w + 'px';
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(C.h * dpr);
      return true;
    },
    clear() { const x = C.ctx; x.setTransform(C.dpr, 0, 0, C.dpr, 0, 0); x.clearRect(0, 0, C.w, C.h); },
    draw() {
      if (!canvas.isConnected) return;
      C.resize(); C.clear(); C.occ = [];
      /* short charts (a phone stage) put the x title on the tick row and tighten the top */
      if (C.axes) { if (C._pb == null) { C._pb = C.pad.b; C._pt = C.pad.t; } C.compact = C.h < 180; C.pad.b = C.compact && C.x.title ? Math.min(C._pb, 24) : C._pb; C.pad.t = C.y.title ? Math.max(C._pt, C.compact ? 22 : 26) : C._pt; }
      if (C.axes) C.drawAxes();
      if (C.render) { try { C.render(C, C.ctx); } catch (e) { errlog.push('chart: ' + e.message); } }
      C.drawHandles();
    },
    ticks(a, n, mn, mx) {
      if (a.tickVals) return a.tickVals;
      const span = mx - mn, raw = span / n, mag = Math.pow(10, Math.floor(Math.log10(raw))), nr = raw / mag;
      const st = (nr < 1.5 ? 1 : nr < 3 ? 2 : nr < 7 ? 5 : 10) * mag, out = [];
      for (let v = Math.ceil(mn / st - 1e-9) * st; v <= mx + 1e-9; v += st) out.push(+v.toFixed(10));
      return out;
    },
    drawAxes() {
      const x = C.ctx, L = C.pad.l, R = C.w - C.pad.r, T = C.pad.t, B = C.h - C.pad.b;
      x.lineWidth = 1; x.strokeStyle = CC.line;
      x.beginPath(); x.moveTo(L + .5, T); x.lineTo(L + .5, B + .5); x.lineTo(R, B + .5); x.stroke();
      x.font = FM; x.fillStyle = CC.ink2;
      if (C.y.ticks) {
        x.textAlign = 'right'; x.textBaseline = 'middle';
        C.ticks(C.y, C.compact ? Math.min(C.y.ticks, 3) : C.y.ticks, C.y.min, C.y.max).forEach(v => { const py = C.Y(v); if (py < T - 2 || py > B + 2) return; if (!(C.y.title && py < T + 8)) x.fillText(C.y.fmt(v), L - 8, py); if (C.y.grid !== false) { x.strokeStyle = CC.grid; x.beginPath(); x.moveTo(L + 1, Math.round(py) + .5); x.lineTo(R, Math.round(py) + .5); x.stroke(); } });
      }
      if (C.x.ticks) {
        x.textAlign = 'center'; x.textBaseline = 'top';
        const tv = C.ticks(C.x, Math.max(2, Math.min(C.x.ticks, R - L < 280 ? 3 : Math.floor((R - L) / 75))), C.x.min, C.x.max);
        x.font = FU; const tw = C.compact && C.x.title ? x.measureText(C.x.title).width + 14 : 0; x.font = FM;
        tv.forEach((v, i) => { const px = C.X(v); if (px < L - 2 || px > R + 2) return; const lab = C.x.fmt(v), lw = x.measureText(lab).width; let al = 'center'; if (px + 24 > C.w) al = 'right'; if (tw && (al === 'right' ? px : px + lw / 2) > R - tw) return; x.textAlign = al; x.fillText(lab, px, B + 6); x.strokeStyle = CC.line; x.beginPath(); x.moveTo(px + .5, B); x.lineTo(px + .5, B + 4); x.stroke(); });
      }
      x.font = FU; x.fillStyle = CC.ink2;
      if (C.x.title) { x.textAlign = 'right'; x.textBaseline = C.compact ? 'top' : 'bottom'; x.fillText(C.x.title, R, C.compact ? B + 5 : C.h - 2); }
      /* the y title sits above the plot's top-left corner, outside the data area */
      if (C.y.title) { x.textAlign = 'left'; x.textBaseline = 'bottom'; x.fillText(C.y.title, Math.max(2, Math.min(L - 30, 8)), T - 4); }
    },
    clip(fn) { const x = C.ctx; x.save(); x.beginPath(); x.rect(C.pad.l, C.pad.t - 4, C.w - C.pad.l - C.pad.r + 2, C.h - C.pad.t - C.pad.b + 8); x.clip(); fn(); x.restore(); },
    line(pts, s) {
      s = s || {}; const x = C.ctx; if (!pts.length) return;
      C.clip(() => {
        x.strokeStyle = s.color || CC.ink; x.lineWidth = s.width || 2; x.setLineDash(s.dash ? (s.dash === true ? [6, 5] : s.dash) : []); x.globalAlpha = s.alpha == null ? 1 : s.alpha;
        x.lineJoin = 'round'; x.lineCap = 'round';
        x.beginPath(); let pen = false;
        for (const p of pts) { if (p == null || !isFinite(p[1]) || !isFinite(p[0])) { pen = false; continue; } const px = C.X(p[0]), py = C.Y(p[1]); if (!pen) { x.moveTo(px, py); pen = true; } else x.lineTo(px, py); }
        x.stroke(); x.setLineDash([]); x.globalAlpha = 1;
      });
    },
    fn(f, s, n) { const pts = []; n = n || 120; for (let i = 0; i <= n; i++) { const v = C.x.min + (C.x.max - C.x.min) * i / n; pts.push([v, f(v)]); } C.line(pts, s); return pts; },
    region(upper, lower, s) { /* polygon between two arrays of [x,y] (same xs), hatched */
      const x = C.ctx; s = s || {};
      C.clip(() => {
        x.beginPath(); upper.forEach((p, i) => { const px = C.X(p[0]), py = C.Y(p[1]); i ? x.lineTo(px, py) : x.moveTo(px, py); });
        for (let i = lower.length - 1; i >= 0; i--) x.lineTo(C.X(lower[i][0]), C.Y(lower[i][1]));
        x.closePath();
        x.fillStyle = s.fill || 'rgba(255,79,0,.12)'; x.fill();
        if (s.hatch !== false) { const hp = makeHatch(x, s.hatchColor || 'rgba(255,79,0,.35)'); x.fillStyle = hp; x.fill(); }
      });
      if (s.label) C.tag(s.label, s.lx, s.ly, { color: s.labelColor || CC.accT, align: s.align || 'left', bg: true });
    },
    band(y0, y1, s) { const x = C.ctx; s = s || {}; C.clip(() => { x.fillStyle = s.fill || 'rgba(244,241,234,.07)'; const a = C.Y(y1), b = C.Y(y0); x.fillRect(C.pad.l, a, C.w - C.pad.l - C.pad.r, b - a); }); },
    vband(x0, x1, s) { const x = C.ctx; s = s || {}; C.clip(() => { const a = C.X(x0), b = C.X(x1); x.fillStyle = s.fill || 'rgba(244,241,234,.07)'; x.fillRect(a, C.pad.t, b - a, C.h - C.pad.t - C.pad.b); if (s.hatch) { x.fillStyle = makeHatch(x, s.hatchColor || 'rgba(255,79,0,.35)'); x.fillRect(a, C.pad.t, b - a, C.h - C.pad.t - C.pad.b); } }); if (s.label) C.tag(s.label, (x0 + x1) / 2, s.ly != null ? s.ly : C.y.max, { align: 'center', color: s.labelColor || CC.ink2, dy: 4, base: 'top' }); },
    hline(v, label, s) {
      s = s || {}; const x = C.ctx, py = C.Y(v);
      if (py < C.pad.t - 1 || py > C.h - C.pad.b + 1) return;
      x.strokeStyle = s.color || CC.acc; x.lineWidth = s.width || 1.5; x.setLineDash(s.dash === false ? [] : [6, 5]);
      x.beginPath(); x.moveTo(C.pad.l, py); x.lineTo(C.w - C.pad.r, py); x.stroke(); x.setLineDash([]);
      if (label) C.tagPx(label, C.w - C.pad.r - 4, s.below ? py + 4 : py - 4, { color: s.labelColor || CC.accT, align: 'right', base: s.below ? 'top' : 'bottom', font: FM, bg: true, occ: true });
    },
    vline(v, label, s) {
      s = s || {}; const x = C.ctx, px = C.X(v);
      if (px < C.pad.l - 1 || px > C.w - C.pad.r + 1) return;
      x.strokeStyle = s.color || CC.acc; x.lineWidth = s.width || 1.5; x.setLineDash(s.dash === false ? [] : [6, 5]);
      x.beginPath(); x.moveTo(px, C.pad.t); x.lineTo(px, C.h - C.pad.b); x.stroke(); x.setLineDash([]);
      if (label) C.tagPx(label, px + (s.left ? -6 : 6), C.pad.t + 2, { color: s.labelColor || CC.accT, align: s.left ? 'right' : 'left', base: 'top', font: FM, bg: true, occ: true });
    },
    dot(vx, vy, s) { s = s || {}; const x = C.ctx; x.beginPath(); x.arc(C.X(vx), C.Y(vy), s.r || 5, 0, 7); x.fillStyle = s.color || CC.ink; x.fill(); if (s.ring) { x.lineWidth = 2; x.strokeStyle = s.ring; x.stroke(); } },
    tag(str, vx, vy, s) { C.tagPx(str, C.X(vx), C.Y(vy), s); },
    tagPx(str, px, py, s) {
      s = s || {}; const x = C.ctx; x.font = s.font || FU6; x.textAlign = s.align || 'left'; x.textBaseline = s.base || 'middle';
      const w = x.measureText(str).width;
      let ax = s.align === 'right' ? px - w : s.align === 'center' ? px - w / 2 : px;
      ax = clamp(ax, 2, C.w - w - 2); const tx = s.align === 'right' ? ax + w : s.align === 'center' ? ax + w / 2 : ax;
      py += s.dy || 0;
      const hh = 18, yy = s.base === 'bottom' ? py - hh + 2 : s.base === 'top' ? py - 2 : py - hh / 2;
      if (s.occ && C.occ) C.occ.push([ax - 3, yy, ax + w + 3, yy + hh]);
      if (s.halo) { x.lineJoin = 'round'; x.lineWidth = 4; x.strokeStyle = CC.stage; x.strokeText(str, tx, py); }
      else if (s.bg) { x.fillStyle = 'rgba(12,15,20,.78)'; x.fillRect(ax - 3, yy, w + 6, hh); }
      x.fillStyle = s.color || CC.ink; x.fillText(str, tx, py);
      return w;
    },
    /* direct label at the end of a series: 4 px stage halo, nudged off other end labels and limit labels */
    endLabel(pts, str, color) {
      let p = null; for (let i = pts.length - 1; i >= 0; i--) if (pts[i] && isFinite(pts[i][1])) { p = pts[i]; break; }
      if (!p) return; const x = C.ctx; x.font = FU6; const w = x.measureText(str).width;
      const right = C.X(p[0]) + 6 + w > C.w - 2, ax = right ? C.X(p[0]) - 8 - w : C.X(p[0]) + 6, lo = C.pad.t + 8, hi = C.h - C.pad.b - 8;
      const y0 = clamp(C.Y(p[1]), lo, hi), hit = y => (C.occ || []).some(r => ax < r[2] && ax + w > r[0] && y - 8 < r[3] && y + 8 > r[1]);
      let py = y0; for (let d = 0; d <= 200 && hit(py); d += 4) { if (y0 - d >= lo && !hit(y0 - d)) { py = y0 - d; break; } if (y0 + d <= hi && !hit(y0 + d)) { py = y0 + d; break; } }
      C.tagPx(str, right ? ax + w : ax, py, { color, align: right ? 'right' : 'left', halo: true });
      C.occ && C.occ.push([ax - 2, py - 8, ax + w + 2, py + 8]);
    },
    /* handles: {get()->[x,y], set(x,y), name, fmt()->text, axis:'y'|'x'|'xy', step:[dx,dy]} */
    addHandle(h) {
      C.handles.push(h);
      const el = D_.createElement('div'); el.className = 'hdl'; el.tabIndex = 0; el.setAttribute('role', 'slider'); el.setAttribute('aria-label', h.name);
      el.style.cssText = 'position:absolute;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;touch-action:none;cursor:grab;z-index:2';
      canvas.parentNode.style.position = 'relative'; canvas.parentNode.appendChild(el);
      h.el = el; C.hEls.push(el);
      const upd = () => { el.setAttribute('aria-valuetext', h.fmt ? h.fmt() : ''); };
      let drag = false;
      const move = ev => { const r = canvas.getBoundingClientRect(); const px = ev.clientX - r.left, py = ev.clientY - r.top; const cur = h.get(); h.set(h.axis === 'y' ? cur[0] : C.iX(px), h.axis === 'x' ? cur[1] : C.iY(py)); upd(); C.draw(); h.onchange && h.onchange(); };
      el.addEventListener('pointerdown', ev => { drag = true; h.active = true; el.setPointerCapture(ev.pointerId); el.style.cursor = 'grabbing'; ev.preventDefault(); C.draw(); });
      el.addEventListener('pointermove', ev => { if (drag) move(ev); });
      const end = () => { if (!drag) return; drag = false; h.active = false; el.style.cursor = 'grab'; C.draw(); h.onend && h.onend(); };
      el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
      el.addEventListener('focus', () => { h.focus = true; C.draw(); }); el.addEventListener('blur', () => { h.focus = false; C.draw(); });
      el.addEventListener('keydown', ev => {
        const st = h.step || [0, (C.y.max - C.y.min) / 100]; const cur = h.get(); let k = 1;
        if (ev.key === 'PageUp' || ev.key === 'PageDown') k = 10;
        let dx = 0, dy = 0;
        if (ev.key === 'ArrowUp' || ev.key === 'PageUp') dy = st[1] * k; else if (ev.key === 'ArrowDown' || ev.key === 'PageDown') dy = -st[1] * k;
        else if (ev.key === 'ArrowRight') { if (h.axis === 'y') dy = st[1]; else dx = st[0]; } else if (ev.key === 'ArrowLeft') { if (h.axis === 'y') dy = -st[1]; else dx = -st[0]; }
        else if (ev.key === 'Home') dy = -1e9; else if (ev.key === 'End') dy = 1e9; else return;
        ev.preventDefault(); h.set(cur[0] + dx, cur[1] + dy); upd(); C.draw(); h.onchange && h.onchange(); h.onend && h.onend();
      });
      upd(); return h;
    },
    drawHandles() {
      const x = C.ctx;
      C.handles.forEach(h => {
        const p = h.get(); const px = C.X(p[0]), py = C.Y(p[1]);
        if (h.el) { h.el.style.left = px + 'px'; h.el.style.top = py + 'px'; h.el.style.display = h.hidden ? 'none' : ''; }
        if (h.hidden) return;
        x.beginPath(); x.arc(px, py, 7, 0, 7); x.fillStyle = CC.stage; x.fill(); x.lineWidth = 2; x.strokeStyle = h.active || h.focus ? CC.acc : CC.ink; x.stroke();
        if (h.focus || h.active) { x.beginPath(); x.arc(px, py, 12, 0, 7); x.strokeStyle = 'rgba(255,79,0,.5)'; x.lineWidth = 2; x.stroke(); if (h.fmt) C.tagPx(h.fmt(), px, py - 18, { align: 'center', base: 'bottom', font: FM, color: CC.ink, bg: true }); }
      });
    },
    aria(text) { canvas.setAttribute('aria-label', (C.label ? C.label + '. ' : '') + text); }
  };
  canvas.setAttribute('role', 'img'); if (C.label) canvas.setAttribute('aria-label', C.label);
  canvas.style.height = C.h + 'px';
  CHARTS.add(C);
  return C;
}
/* redraw all connected charts on resize and once fonts are in */
const chartRO = W_.ResizeObserver ? new ResizeObserver(() => { CHARTS.forEach(c => { if (!c.cv.isConnected) { CHARTS.delete(c); return; } c.draw(); }); }) : null;
function watchChart(C) { if (chartRO && C.cv.parentNode) chartRO.observe(C.cv.parentNode); }
if (D_.fonts && D_.fonts.ready) D_.fonts.ready.then(() => CHARTS.forEach(c => c.cv.isConnected && c.draw()));
/* a simple text measure helper for canvases that are not charts */
function cvSetup(canvas, h, fw) {
  const w = fw || Math.max(120, Math.round(canvas.parentNode.clientWidth)), dpr = Math.min(2, W_.devicePixelRatio || 1);
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
  canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
  const x = canvas.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
  return { x, w, h };
}
