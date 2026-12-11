/* t4 · Fluid statics & Bernoulli  (Builder B)  · spec 7.1 */
const html = TF.html || String.raw;
const B = TF.B;

/* ---------- venturi model (shared by the widget and the selfTest) ---------- */
const A0 = 340.3;                    // speed of sound in sea-level air, m/s
const RHO = { air: 1.225, water: 1000 }, ASOUND = { air: 340.3, water: 1480 };
const VL = 12;                       // pipe length in drawing units (inlet half-height = 1)
const GAUGE_X = [0.8, 2.5, 3.5, 4.5, 5.9, 7.2, 8.6, 10.0, 11.3];
/* diffuser efficiency: 0.90 up to 4 deg, linear to 0.30 at 15 deg and beyond (illustrative) */
const etaDiff = th => th <= 4 ? 0.90 : th >= 15 ? 0.30 : 0.90 - 0.60 * (th - 4) / 11;
function venturi(s) {
  const r = s.r, ht = Math.sqrt(r);
  const Ld = s.steep ? B.clamp((1 - ht) / Math.tan(s.angle * Math.PI / 180), 0.5, 6.4) : 5;
  const theta = s.steep ? s.angle : Math.atan((1 - ht) / 5) * 180 / Math.PI;
  const xd0 = 5, xd1 = xd0 + Ld, xFan = 0.7 * VL;
  const half = x => {
    if (x <= 2) return 1;
    if (x < 4) { const u = (x - 2) / 2; return 1 + (ht - 1) * (0.5 - 0.5 * Math.cos(Math.PI * u)); }
    if (x <= xd0) return ht;
    if (x < xd1) return ht + (1 - ht) * (x - xd0) / Ld;   // straight-walled (conical) diffuser
    return 1;
  };
  const rho = RHO[s.fluid], eta = etaDiff(theta), dpFan = s.fan ? (s.fluid === 'air' ? 500 : 500 * 1000 / 1.225) : 0;
  const N = 241, xs = [], V = [], p0 = [], p = [];
  let P0 = 0;
  for (let i = 0; i < N; i++) {
    const x = VL * i / (N - 1), h = half(x), v = s.V1 / (h * h);
    if (i) {
      const vPrev = V[i - 1];
      if (x > xd0 && x <= xd1 + 1e-9 && v < vPrev) P0 -= (1 - eta) * 0.5 * rho * (vPrev * vPrev - v * v);   // total-pressure lost in the diffuser
      if (xs[i - 1] < xFan && x >= xFan) P0 += dpFan;
    }
    xs.push(x); V.push(v); p0.push(P0); p.push(P0 - 0.5 * rho * v * v);
  }
  const shift = -p[N - 1];             // exit is open to the room: static pressure there = room pressure (gauge 0)
  for (let i = 0; i < N; i++) { p[i] += shift; p0[i] += shift; }
  const pIn = p[0], iT = xs.findIndex(x => x >= 4.5), pT = p[iT], Vt = V[iT];
  return { xs, V, p, p0, half, Ld, theta, eta, xd0, xd1, xFan, rho, pIn, pT, Vt, Mt: Vt / ASOUND[s.fluid], drop: pIn - pT, pMin: Math.min(...p), pMax: Math.max(...p0) };
}
TF.b.venturi = venturi;

/* ---------- widget: The squeeze ---------- */
function mountVenturi(el, ctx) {
  el.classList.add('t4-w');
  const st = { r: 0.6, V1: 30, fluid: 'air', fan: false, steep: false, angle: 7 };
  const saved = ctx.store && ctx.store.get('s'); if (saved && typeof saved === 'object') Object.assign(st, saved, { fan: false });
  const lay = B.layout(el, 'stack');
  let m = venturi(st);
  const rMin = () => st.fluid === 'air' ? Math.max(0.3, st.V1 / (0.8 * A0)) : 0.3;

  /* the drawing: pipe + 9 liquid columns */
  const pipe = B.canvas(lay.fig, { height: w => B.clamp(Math.round(w * 0.5), 230, 330), label: 'A pipe with a narrow waist and nine liquid-column pressure gauges hanging under it.', draw: drawPipe });
  const geo = { x0: 0, sx: 1, cy: 0, sy: 1 };
  function drawPipe(c, w, h, th) {
    const padL = 16, padR = 16, top = 22, pipeH = Math.min(118, h * 0.42);
    geo.x0 = padL; geo.sx = (w - padL - padR) / VL; geo.cy = top + pipeH / 2; geo.sy = pipeH / 2 * 0.92;
    const X = x => geo.x0 + x * geo.sx, Y = y => geo.cy - y * geo.sy;
    // fluid fill
    c.beginPath();
    for (let i = 0; i <= 120; i++) { const x = VL * i / 120; c.lineTo(X(x), Y(m.half(x))); }
    for (let i = 120; i >= 0; i--) { const x = VL * i / 120; c.lineTo(X(x), Y(-m.half(x))); }
    c.closePath();
    c.fillStyle = st.fluid === 'water' ? B.alpha(th.cold, th.dark ? 0.28 : 0.16) : B.alpha(th.cold, th.dark ? 0.12 : 0.06); c.fill();
    // streaks: length proportional to local speed (static picture, no idle motion)
    const vMax = Math.max(...m.V);
    c.save(); c.lineCap = 'round'; c.strokeStyle = th.cold; c.lineWidth = 2;
    const rows = [-0.66, -0.33, 0, 0.33, 0.66];
    for (let x = 0.5; x < VL - 0.3; x += 0.92) {
      const hh = m.half(x), v = st.V1 / (hh * hh), L = 0.18 + 0.95 * v / vMax;
      rows.forEach(e => {
        const x1 = Math.min(VL - 0.05, x + L), yy = e * hh, yy1 = e * m.half(x1);
        c.globalAlpha = 0.35 + 0.6 * v / vMax;
        c.beginPath(); c.moveTo(X(x), Y(yy)); c.lineTo(X(x1), Y(yy1)); c.stroke();
      });
    }
    c.restore();
    // walls
    c.save(); c.strokeStyle = th.metal; c.lineWidth = 4; c.lineCap = 'round';
    [1, -1].forEach(sg => { c.beginPath(); for (let i = 0; i <= 120; i++) { const x = VL * i / 120; c.lineTo(X(x), Y(sg * m.half(x))); } c.stroke(); });
    c.restore();
    // fan
    if (st.fan) {
      const fx = X(m.xFan), hh = m.half(m.xFan) * geo.sy;
      c.save(); c.strokeStyle = th.accent; c.lineWidth = 3; c.beginPath(); c.moveTo(fx, geo.cy - hh + 4); c.lineTo(fx, geo.cy + hh - 4); c.stroke();
      for (let k = -2; k <= 2; k++) { c.beginPath(); c.ellipse(fx, geo.cy + k * hh * 0.36, 7, 3, 0.5, 0, 2 * Math.PI); c.fillStyle = th.accent; c.fill(); }
      B.text(c, th, st.fluid === 'air' ? 'fan +500 Pa' : 'pump', fx, geo.cy - hh - 11, { align: 'center', color: th.accentText, weight: 600 });
      c.restore();
    }
    // diffuser angle label when the learner controls it
    if (st.steep) B.text(c, th, `opens at ${B.f(m.theta, 0)}°`, X((m.xd0 + m.xd1) / 2), geo.cy - geo.sy * 1.0 - 10, { align: 'center', color: th.ink2 });
    // gauges
    const gTop = geo.cy + geo.sy + 14, gBot = h - 34, gH = gBot - gTop;
    const span = Math.max(1e-9, m.pMax - m.pMin);
    GAUGE_X.forEach((gx, k) => {
      const i = Math.round(gx / VL * (m.xs.length - 1)), px = X(gx), pk = m.p[i];
      const frac = 0.06 + 0.88 * (pk - m.pMin) / span;
      const yb = geo.cy + m.half(gx) * geo.sy;
      c.save(); c.strokeStyle = B.alpha(th.metal, 0.8); c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(px, yb + 2); c.lineTo(px, gTop); c.stroke();
      B.rr(c, px - 7, gTop, 14, gH, 7); c.stroke();
      const lvl = gBot - frac * gH;
      c.fillStyle = k === 3 ? th.accent : th.cold; c.globalAlpha = 0.85;
      B.rr(c, px - 5, lvl, 10, gBot - lvl - 2, 5); c.fill();
      c.restore();
    });
    // scale note
    const hw = (m.pIn - m.pT) / (1000 * 9.81);
    const nar = w < 460, s = st.fluid === 'air' ? (nar ? `waist: ${hw < 1 ? B.f(hw * 1000, 0) + ' mm' : B.f(hw, 2) + ' m'} of water lower` : `waist column is ${hw < 1 ? B.f(hw * 1000, 0) + ' mm' : B.f(hw, 2) + ' m'} of water lower than the first`) : `waist is ${B.f((m.pIn - m.pT) / 1000, 0)} kPa lower than the inlet`;
    B.text(c, th, s, w / 2, h - 14, { align: 'center', color: th.ink2 });
    if (gripH) gripH.place();
  }
  const gripH = B.handle(pipe.wrap, {
    label: 'Waist: drag up or down to squeeze the pipe',
    get: () => [geo.x0 + 4.5 * geo.sx, geo.cy - Math.sqrt(st.r) * geo.sy],
    drag: (px, py) => setR(Math.pow(B.clamp((geo.cy - py) / geo.sy, 0.3, 1), 2)),
    key: (dx, dy, big) => setR(st.r + (dy || -dx) * (big ? 0.1 : 0.02)),
    text: () => `waist area ${B.f(st.r * 100, 0)}% of the inlet`
  });
  gripH.el.classList.add('t4-grip');

  /* the plot: static + dynamic stacked, total on top */
  const plot = B.chart(lay.fig, {
    height: w => B.clamp(Math.round(w * 0.36), 190, 250), label: 'Pressure along the pipe: static pressure, dynamic pressure stacked on top, and their sum.',
    x: { min: 0, max: VL, ticks: [], label: 'along the pipe' },
    y: { min: 0, max: 1, label: 'Pa above the waist', fmt: v => B.f(v, 0) },
    pad: w => ({ l: w < 420 ? 64 : 72, r: w < 420 ? 12 : 18, t: 16, b: 34 }),
    under: (c, a, th) => {
      const X = a.X, Y = a.Y, n = m.xs.length;
      const area = (f0, f1, col) => { c.beginPath(); for (let i = 0; i < n; i++) c.lineTo(X(m.xs[i]), Y(f1(i))); for (let i = n - 1; i >= 0; i--) c.lineTo(X(m.xs[i]), Y(f0(i))); c.closePath(); c.fillStyle = col; c.fill(); };
      const sP = i => m.p[i] - m.pMin, tP = i => m.p0[i] - m.pMin;
      area(() => 0, sP, B.alpha(th.cold, th.dark ? 0.55 : 0.35));
      area(sP, tP, B.alpha(th.accent, th.dark ? 0.55 : 0.32));
      c.save(); c.lineWidth = 2.5; c.strokeStyle = th.ink; c.beginPath(); for (let i = 0; i < n; i++) c.lineTo(X(m.xs[i]), Y(tP(i))); c.stroke(); c.restore();
      c.save(); c.lineWidth = 1.5; c.strokeStyle = th.cold; c.beginPath(); for (let i = 0; i < n; i++) c.lineTo(X(m.xs[i]), Y(sP(i))); c.stroke(); c.restore();
      // waist marker
      c.save(); c.setLineDash([4, 4]); c.strokeStyle = B.alpha(th.accent, 0.8); c.beginPath(); c.moveTo(X(4.5), a.box.t); c.lineTo(X(4.5), a.box.b); c.stroke(); c.restore();
    },
    over: (c, a, th) => {
      const n = m.xs.length, tTop = m.p0[2] - m.pMin, w = a.w;
      const lab = (s, x, y, col) => B.text(c, th, s, x, y, { color: col, weight: 600, halo: B.alpha(th.surface, 0.85) });
      lab('total', a.box.l + 6, a.Y(tTop) - 11, th.ink);
      const mid = Math.round(n * 0.08), sp = m.p[mid] - m.pMin;
      lab('static', a.box.l + 6, a.Y(sp * 0.5), th.cold);
      const iT = m.xs.findIndex(x => x >= 4.5), dyn = 0.5 * (m.p[iT] - m.pMin + m.p0[iT] - m.pMin);
      const wd = B.tw(c, th, 'dynamic', { weight: 600 });
      lab('dynamic', Math.min(a.X(4.5) + 8, w - wd - 4), a.Y(dyn), th.accentText);
    }
  });

  /* controls */
  const ctlA = B.el('div', { class: 't4-ctl' }), ctlB = B.el('div', { class: 't4-ctl' });
  lay.side.appendChild(ctlA); lay.side.appendChild(ctlB);
  const sV = B.ui.slider(ctlA, { label: 'Speed in', min: 5, max: 80, step: 1, value: st.V1, unit: 'm/s', fmt: v => B.f(v, 0) + ' m/s', onInput: v => { st.V1 = v; if (st.r < rMin()) st.r = rMin(); update(true); } });
  const sR = B.ui.slider(ctlA, { label: 'Waist area', min: 0.3, max: 1, step: 0.01, value: st.r, fmt: v => B.f(v * 100, 0) + '% of inlet', onInput: v => setR(v) });
  B.ui.segmented(ctlB, { label: 'Fluid', options: [['air', 'Air'], ['water', 'Water']], value: st.fluid, onChange: v => { st.fluid = v; if (st.r < rMin()) st.r = rMin(); update(false); } });
  const tFan = B.ui.toggle(ctlB, { label: 'Add a fan here', value: st.fan, onChange: v => { st.fan = v; update(false); } });
  const tSteep = B.ui.toggle(ctlB, { label: 'Open out too fast', value: st.steep, onChange: v => { st.steep = v; angleRow.hidden = !v; update(false); } });
  const angleRow = B.el('div', { class: 't4-angle' }); ctlB.appendChild(angleRow); angleRow.hidden = !st.steep;
  B.ui.slider(angleRow, { label: 'Half-angle of the widening', min: 2, max: 20, step: 0.5, value: st.angle, fmt: v => B.f(v, 1) + '°', onInput: v => { st.angle = v; update(false); } });
  const ro = B.readouts(lay.side);
  const rV = B.ui.readout(ro, { label: 'Speed in waist', unit: 'm/s', big: true });
  const rP = B.ui.readout(ro, { label: 'Pressure drop to waist', unit: 'Pa', big: true });
  const rM = B.ui.readout(ro, { label: 'Mach in waist', unit: '', big: true });
  const rRec = B.ui.readout(ro, { label: 'Pressure won back by the exit', unit: '%' });
  const note = B.liveNote(lay.side, 't4-note');
  const illus = B.liveNote(lay.side, 't4-illus');

  function setR(r) { st.r = B.clamp(r, rMin(), 1); update(true); }
  let lastStage = 0;
  function update(toStage) {
    m = venturi(st);
    sR.set(st.r, true); sV.set(st.V1, true);
    rV.set(B.f(m.Vt, 0));
    if (Math.abs(m.drop) >= 20000) { rP.set(B.f(m.drop / 1000, 0)); rP.unit('kPa'); } else { rP.set(B.f(m.drop, 0)); rP.unit('Pa'); }
    rM.set(B.f(m.Mt, 2), st.fluid === 'air' && m.Mt > 0.3 ? 'warn' : null);
    const iT = m.xs.findIndex(x => x >= 4.5);
    const recIdeal = 0.5 * m.rho * (m.Vt * m.Vt - st.V1 * st.V1);
    const recReal = m.p[m.p.length - 1] - m.p[iT] - (st.fan ? (st.fluid === 'air' ? 500 : 500 * 1000 / 1.225) : 0);
    rRec.set(B.f(100 * B.clamp(recReal / Math.max(1e-9, recIdeal), 0, 1.2), 0), recReal / recIdeal < 0.6 ? 'warn' : null);
    note.set(st.fluid === 'air' && m.Mt > 0.3 ? `Mach ${B.f(m.Mt, 2)} in the waist. The air is starting to squash; Bernoulli is drifting. Chapter 3 fixes this.` : '', 'warn');
    illus.set(st.steep ? `Opening at ${B.f(m.theta, 1)}°, the widening wins back ${B.f(m.eta * 100, 0)}% of the ideal pressure. Illustrative: real diffusers stall when they open too quickly; see boundary layers.` : '', st.steep && m.eta < 0.6 ? 'warn' : null);
    { let top = 0; for (let i = 0; i < m.xs.length; i++) top = Math.max(top, m.p0[i] - m.pMin, m.p[i] - m.pMin);
      const kp = top > 20000; plot.o.y.max = Math.max(1, top * 1.15); plot.o.y.label = kp ? 'kPa above the waist' : 'Pa above the waist';
      plot.o.y.fmt = kp ? (v => B.f(v / 1000, v >= 1e6 ? 0 : 0)) : (v => B.f(v, 0)); }
    pipe.redraw(); plot.redraw();
    if (ctx.store) ctx.store.set('s', { r: st.r, V1: st.V1, fluid: st.fluid, steep: st.steep, angle: st.angle });
    if (toStage && st.fluid === 'air') {
      const now = performance.now(); if (now - lastStage > 30) { lastStage = now; B.stageSet(ctx, { throat: B.clamp(st.r, 0.3, 1), Min: B.clamp(st.V1 / A0, 0.05, 3) }); }
    }
  }
  const off = B.stageOn(ctx, () => {
    const g = B.stageGet(ctx); if (!g || !g.params || g.scene !== 'duct') return;
    const r = g.params.throat;
    if (typeof r === 'number' && Math.abs(r - st.r) > 0.005 && st.fluid === 'air') { st.r = B.clamp(r, rMin(), 1); update(false); }
  });
  void tFan; void tSteep;
  update(true);
  const reTheme = () => { pipe.redraw(); plot.redraw(); };
  if (ctx.onTheme) ctx.onTheme(reTheme);
  return { unmount() { off(); pipe.destroy(); plot.destroy(); }, resize() { reTheme(); }, onLevel() {} };
}

/* ---------- widget: the weight of everything above you ---------- */
function mountColumn(el, ctx) {
  el.classList.add('t4-w', 't4-col');
  const st = { h: 0 };
  const lay = B.layout(el, 'split');
  const press = h => h < 0 ? 101.325 + 9.81 * (-h) : TF.atm(h).p / 1000;
  const geo = { split: 0, top: 0, bot: 0 };
  const yOf = h => h < 0 ? geo.split + (-h / 40) * (geo.bot - geo.split) : geo.split - (h / 20000) * (geo.split - geo.top);
  const hOf = y => y > geo.split ? -40 * (y - geo.split) / (geo.bot - geo.split) : 20000 * (geo.split - y) / (geo.split - geo.top);
  const marks = [[-10, 'Diver, 10 m'], [-20, '20 m'], [0, 'Sea level'], [8849, 'Everest'], [11000, 'Cruise, 11 km']];
  const cv = B.canvas(lay.fig, { height: w => B.clamp(Math.round(w * 1.05), 380, 470), label: 'A column from 40 metres under the sea to 20 kilometres up, with pressure plotted beside it.', draw });
  function draw(c, w, h, th) {
    geo.top = 16; geo.bot = h - 16; geo.split = geo.top + (geo.bot - geo.top) * 0.66;
    const colX = 10, colW = 30, plotL = colX + colW + 66, plotR = w - 14;
    // sky and sea
    const g1 = c.createLinearGradient(0, geo.top, 0, geo.split); g1.addColorStop(0, B.alpha(th.cold, 0.05)); g1.addColorStop(1, B.alpha(th.cold, 0.25));
    c.fillStyle = g1; c.fillRect(colX, geo.top, colW, geo.split - geo.top);
    const g2 = c.createLinearGradient(0, geo.split, 0, geo.bot); g2.addColorStop(0, B.alpha(th.cold, 0.45)); g2.addColorStop(1, B.alpha(th.cold, 0.85));
    c.fillStyle = g2; c.fillRect(colX, geo.split, colW, geo.bot - geo.split);
    c.strokeStyle = B.alpha(th.ink, 0.3); c.strokeRect(colX + 0.5, geo.top + 0.5, colW, geo.bot - geo.top);
    // landmarks
    // pressure curves: two panels, own x scales
    const air = { x0: plotL, x1: plotR, pmax: 1.1 }, sea = { x0: plotL, x1: plotR, pmin: 1, pmax: 5 };
    const ax = p => air.x0 + p / air.pmax * (air.x1 - air.x0), sx = p => sea.x0 + (p - sea.pmin) / (sea.pmax - sea.pmin) * (sea.x1 - sea.x0);
    c.strokeStyle = th.grid; c.lineWidth = 1;
    [0, 0.25, 0.5, 0.75, 1].forEach(p => { c.beginPath(); c.moveTo(ax(p), geo.top); c.lineTo(ax(p), geo.split); c.stroke(); });
    [1, 2, 3, 4, 5].forEach(p => { c.beginPath(); c.moveTo(sx(p), geo.split); c.lineTo(sx(p), geo.bot); c.stroke(); });
    c.lineWidth = 3; c.strokeStyle = th.cold; c.beginPath();
    for (let i = 0; i <= 80; i++) { const hh = 20000 * i / 80, p = press(hh) / 101.325; c.lineTo(ax(p), yOf(hh)); } c.stroke();
    c.beginPath(); c.moveTo(sx(1), yOf(0)); c.lineTo(sx(press(-40) / 101.325), yOf(-40)); c.stroke();
    const halo = B.alpha(th.surface, 0.9), narrow = plotR - plotL < 260;
    [[0, '0'], [0.25, narrow ? '' : '0.25'], [0.5, '0.5'], [0.75, narrow ? '' : '0.75'], [1, '1 atm']].forEach(([p, s]) => { if (s) B.text(c, th, s, ax(p), geo.top + 10, { align: p === 1 ? 'right' : 'center', color: th.ink3, mono: true, halo }); });
    (narrow ? [[3, '3'], [5, '5 atm']] : [[2, '2'], [3, '3'], [4, '4'], [5, '5 atm']]).forEach(([p, s]) => B.text(c, th, s, sx(p), geo.bot - 10, { align: p === 5 ? 'right' : 'center', color: th.ink3, mono: true, halo }));
    c.strokeStyle = B.alpha(th.ink, 0.4); c.beginPath(); c.moveTo(colX, geo.split + 0.5); c.lineTo(plotR, geo.split + 0.5); c.stroke();
    // marker
    const y = yOf(st.h), p = press(st.h) / 101.325, px = st.h < 0 ? sx(p) : ax(p);
    c.strokeStyle = th.accent; c.lineWidth = 2; c.beginPath(); c.moveTo(colX, y); c.lineTo(px, y); c.stroke();
    c.fillStyle = th.accent; c.beginPath(); c.arc(px, y, 5, 0, 2 * Math.PI); c.fill();
    // landmarks, drawn last so the marker line never hides them
    marks.forEach(([hh, s]) => { const yy = yOf(hh); c.strokeStyle = B.alpha(th.ink, 0.25); c.lineWidth = 1; c.beginPath(); c.moveTo(colX + colW, yy); c.lineTo(colX + colW + 6, yy); c.stroke(); B.text(c, th, s, colX + colW + 9, yy, { color: th.ink2, halo }); });
    hd.place();
  }
  const hd = B.handle(cv.wrap, {
    label: 'Height: drag up or down',
    get: () => [25, yOf(st.h)],
    drag: (px, py) => set(hOf(B.clamp(py, geo.top, geo.bot))),
    key: (dx, dy, big) => set(st.h + dy * (st.h < 0 || (st.h === 0 && dy < 0) ? (big ? 10 : 1) : (big ? 2000 : 250))),
    text: () => st.h < 0 ? `${B.f(-st.h, 0)} metres under water` : `${B.f(st.h, 0)} metres up`
  });
  const ro = B.readouts(lay.side);
  const rH = B.ui.readout(ro, { label: 'Where you are', unit: '' });
  const rP = B.ui.readout(ro, { label: 'Pressure', unit: 'kPa', big: true });
  const rA = B.ui.readout(ro, { label: 'In atmospheres', unit: 'atm', big: true });
  const rD = B.ui.readout(ro, { label: 'Density', unit: 'kg/m³' });
  const rT = B.ui.readout(ro, { label: 'Temperature', unit: '' });
  const barW = B.el('div', { class: 't4-bar', 'aria-hidden': 'true' }, B.el('span'));
  lay.side.appendChild(barW);
  const chips = B.el('div', { class: 't4-chips' }); lay.side.appendChild(chips);
  [[-10, 'Scuba, 10 m'], [0, 'Beach'], [8849, 'Everest'], [11000, 'Cruise']].forEach(([hh, s]) => B.ui.button(chips, { label: s, kind: 'outline', onClick: () => set(hh) }));
  function set(hh) {
    st.h = B.clamp(Math.abs(hh) < 0.5 ? 0 : hh, -40, 20000);
    const p = press(st.h);
    rH.set(st.h < 0 ? `${B.f(-st.h, 1)} m under the sea` : `${B.f(st.h, 0)} m up`);
    rP.set(B.f(p, 1)); rA.set(B.f(p / 101.325, 2));
    if (st.h < 0) { rD.set('1,000 (water)'); rT.set('–'); } else { const a = TF.atm(st.h); rD.set(B.f(a.rho, 3)); rT.set(`${B.f(a.T, 0)} K (${B.f(a.T - 273.15, 0)} °C)`); }
    barW.firstChild.style.width = B.clamp(p / 101.325 / 5 * 100, 0.5, 100) + '%';
    cv.redraw();
  }
  set(0);
  if (ctx.onTheme) ctx.onTheme(() => cv.redraw());
  return { unmount() { cv.destroy(); }, resize() { cv.redraw(); } };
}

/* ---------- copy ---------- */
const hook = html`
<p class="hookline">Hold your hand flat out of a car window at 100 km/h and the air pushes it back with about 7 newtons, like holding a full water bottle.</p>
<p>That push has a name, <dfn data-term title="The pressure that a flow's motion is worth: half the density times the speed squared.">dynamic pressure</dfn>. A jet engine's inlet collects it by the tonne.</p>`;

const intuition = html`
<p>Start with air that is standing still. Air and water have weight, and pressure is simply the weight of everything above you, shared over an area. Dive 10 metres and the water above adds one whole extra atmosphere. Climb to 11 kilometres, where airliners cruise, and three quarters of the atmosphere is beneath you: the pressure is about 22.6 kPa, less than a quarter of sea level.</p>
<div data-widget="t4-column"></div>
<p>Now let it move. A blob of air only speeds up if the pressure behind it is higher than the pressure in front. So in a steady flow, wherever the air is going faster it must have slid from higher pressure into lower pressure to get there. "Fast means low pressure" is not a mystery. It is Newton's second law for a blob of fluid.</p>
<div class="like"><p>A cyclist freewheeling through a dip. Rolling down, height turns into speed. Climbing out, speed turns back into height. For a fluid, pressure plays the part of height.</p></div>
<div data-predict="t4-p1"></div>
<div class="surprise"><p>A hairdryer's jet is fast, yet its pressure is the same as the room's, not lower. Bernoulli's trade applies along one stream that keeps the same total energy. The hairdryer's fan added energy, so its jet has extra speed without paying for it in pressure. Half the "Bernoulli" party tricks on the internet are explained wrongly for exactly this reason.</p></div>
<p class="keyidea"><dfn data-term title="The pressure the air presses sideways with, as a gauge on the wall reads it.">Static pressure</dfn> is what the air presses sideways with. Dynamic pressure is what its motion is worth. Their sum, <dfn data-term title="Static plus dynamic pressure: what you would read if you brought the flow gently to rest.">total pressure</dfn>, stays fixed along a smooth flow that nobody adds energy to or takes energy from.</p>`;

const engine = html`
<ul class="t4-list">
<li><strong>Take-off, standing on the runway: the inlet is a nozzle.</strong> The engine pulls still air in and speeds it up to about Mach 0.5, roughly 165 m/s, by the time it reaches the fan. The pressure at the fan face is about 85 kPa, 15% below the air outside. The engine really does suck.</li>
<li><strong>Cruise: the same inlet is a diffuser.</strong> The aircraft meets the air at Mach 0.8 but the fan wants about Mach 0.6. The inlet's gently widening duct slows the air, and its pressure rises before a single blade has touched it.</li>
<li><strong>After the compressor</strong> the air is doing about 150 m/s, far too fast to hold a flame. A short widening duct, the pre-diffuser, slows it to a few tens of metres per second and turns that speed back into pressure. A widening pipe raises pressure with no moving parts.</li>
<li><strong>Probes.</strong> Small forward-facing tubes (<dfn data-term title="A forward-facing tube that brings the flow to rest and so reads total pressure.">pitot probes</dfn>) at the fan face and behind the turbine bring the flow to rest and read total pressure. The ratio of the two is the engine pressure ratio, EPR, which many engines use as their thrust gauge.</li>
<li><strong>The limit.</strong> This simple trade assumes the air's density does not change. That is good to about Mach 0.3, where density has changed by 4%. Above that, air squashes, and <a data-go="t8">chapter 3</a> takes over.</li>
</ul>
<dl class="engine-facts">
<dt>Air speed at the fan face, take-off</dt><dd><span class="num">about 165 m/s</span> (Mach 0.5)</dd>
<dt>Pressure at the fan face, take-off</dt><dd><span class="num">about 85 kPa</span>, 15% below ambient</dd>
<dt>Air speed leaving the compressor</dt><dd><span class="num">about 150 m/s</span></dd>
<dt>Bernoulli is good to</dt><dd><span class="num">about Mach 0.3</span> (density off by 4%)</dd>
</dl>`;

const maths = html`
<div class="step"><p class="before">In a fluid at rest, each layer carries the weight of the layers above.</p><div class="eq">\[ \frac{dp}{dz} = -\rho g \]</div><p class="after">Pressure falls as you go up, faster in a denser fluid. For water (constant density) this gives \( p = p_\text{surface} + \rho g h \): at 10 m, 1000 × 9.81 × 10 = 98 kPa, one more atmosphere.</p></div>
<div class="step"><p class="before">Steady flow in a pipe: what goes in must come out.</p><div class="eq">\[ \rho A_1 V_1 = \rho A_2 V_2 \]</div><p class="after">Halve the area and the speed doubles (as long as the density stays put).</p></div>
<div class="step"><p class="before">Apply force = mass × acceleration to a blob moving along its path, with pressure the only force.</p><div class="eq">\[ \rho V\,dV = -dp \quad\Rightarrow\quad p + \tfrac12 \rho V^2 = p_0 \]</div><p class="after">This is Bernoulli's equation. The first term is static pressure, the second is dynamic pressure, and the constant \(p_0\) is the total pressure: the pressure you would measure if you brought the flow gently to rest.</p></div>
<div class="step"><p class="before">Turn it round to measure speed from two pressures.</p><div class="eq">\[ V = \sqrt{\frac{2\,(p_0 - p)}{\rho}} \]</div><p class="after">This is how a pitot tube works, on an aircraft and in an engine test cell.</p></div>
<div class="worked"><p class="worked-t">Worked example: the venturi</p><p>Sea-level air, \(\rho = 1.225\ \text{kg/m}^3\), enters at 30 m/s. The pipe narrows to half its area. Find the pressure drop.</p>
<details><summary>Show the working</summary><p>Continuity gives 60 m/s in the waist. Bernoulli:</p><div class="eq">\[ p_1 - p_2 = \tfrac12 \rho \left(V_2^2 - V_1^2\right) = 0.5 \times 1.225 \times (3600 - 900) \]</div><p class="answer">1,654 Pa, about 1.6% of an atmosphere</p><p>Set the widget below to 30 m/s and a waist of 50% and read the same number off the gauge.</p></details></div>
<div class="worked" data-lv="2"><p class="worked-t">Worked example: where Bernoulli starts to fail</p><p>Our engine on the runway speeds sea-level air to 166 m/s at the fan face. What is the pressure there?</p>
<details><summary>Show the working</summary><p>Bernoulli says</p><div class="eq">\[ p = 101.3 - \tfrac12 (1.225)(166)^2/1000 = 84.4\ \text{kPa} \]</div><p>The exact compressible answer (<a data-go="t8">chapter 3</a>) is 85.4 kPa.</p><p class="answer">Bernoulli is already 1 kPa out at Mach 0.5</p><p>because the air has thinned by about 12% on the way in.</p></details></div>`;

const tryit = html`
<div data-widget="t4-venturi"></div>
<div data-predict="t4-p2"></div>`;

const deeper = html`
<ul class="t4-list">
<li data-lv="3">Bernoulli is an energy statement along a <dfn data-term title="A line that is everywhere parallel to the flow.">streamline</dfn>. It holds across streamlines too only if the flow has no vorticity (Crocco's theorem). Behind a propeller, a fan or a flame, different streamlines carry different total pressures.</li>
<li data-lv="3">With friction, total pressure falls along the flow. That drop is the engineer's everyday measure of loss; <a data-go="t2">t2</a> and <a data-go="t13">t13</a> show that it is entropy in disguise.</li>
<li data-lv="4">Unsteady Bernoulli adds \( \rho\,\partial\phi/\partial t \); it is why a fan blade passing a strut feels a pressure pulse. In a rotating blade row the conserved quantity is not total enthalpy but rothalpy (see <a data-tree="m1">m1</a>).</li>
</ul>
<ul class="refs">
<li>F. M. White, <i>Fluid Mechanics</i>, McGraw-Hill, ch. 2 and 3. <span>Start here: statics, then Bernoulli with all its fine print.</span></li>
<li>P. K. Kundu, I. M. Cohen and D. R. Dowling, <i>Fluid Mechanics</i>, Academic Press, ch. 4. <span>The careful derivation, and when Bernoulli holds across streamlines.</span></li>
<li>E. M. Greitzer, C. S. Tan and M. B. Graf, <i>Internal Flow: Concepts and Applications</i>, Cambridge University Press, 2004, ch. 1 and 2. <span>The engine view of ducts, diffusers and total pressure.</span></li>
<li>H. Babinsky, "How do wings work?", <i>Physics Education</i> 38, 2003. <span>A short, careful paper on what Bernoulli does and does not explain.</span></li>
</ul>`;

TF.registerConcept({
  id: 't4', chapter: 1, level: 1,
  title: 'Fluid statics & Bernoulli', short: 'Bernoulli',
  oneLine: 'Pressure is the weight of what is above you; in a moving flow, speed is bought with pressure.',
  analogy: 'A cyclist freewheeling through a dip: height turns into speed and back. For a fluid, pressure plays the part of height.',
  everyday: { felt: 'Your hand pushed back out of a car window', know: 'Moving air carries a pressure you can trade for speed' },
  minutes: 35, prereqs: ['f5'], uses: ['t5', 't11', 'i1'],
  exercise: [{ file: '00-kitchen-table.md', title: 'Kitchen-table experiments 1 and 2: blow between two sheets of paper, then hang a spoon in a tap', minutes: 15 }],
  stage: {
    scene: 'duct', pose: 'threeQuarter',
    params: { shape: 'venturi', mode: 'incompressible', throat: 0.6, Min: 0.12, T0: 288, overlay: 'gauges' },
    controls: [
      { key: 'throat', label: 'Squeeze', min: 0.35, max: 1, step: 0.01, value: 0.6, fmt: v => Math.round(v * 100) + '% area' },
      { key: 'Min', label: 'Air speed in', min: 0.05, max: 0.235, step: 0.001, value: 0.12, fmt: v => Math.round(v * 340.3) + ' m/s' }
    ],
    labels: [{ x: 0, y: 1.15, text: 'fastest, lowest pressure' }],
    probeAt: 0
  },
  beats: {
    hook: { params: { throat: 1.0 } },
    engine: { scene: 'engine', pose: 'engine', params: { focus: 'inlet', ghost: 'duct' } },
    maths: { pose: 'side', params: { throat: 0.5, Min: 30 / 340.3 } },
    deeper: { pose: 'calm', speed: 0.5 }, quiz: { pose: 'calm', speed: 0.5 }
  },
  sections: { hook, intuition, engine, maths, tryit, deeper },
  predicts: {
    't4-p1': {
      prompt: 'Air flows through a pipe with a narrow waist. Where is the pressure lowest?',
      options: [
        { t: 'In the waist', ok: true, why: 'The air is fastest there, so it has traded the most pressure for speed.' },
        { t: 'Just before the waist, where it piles up', common: true, why: 'It feels like the air should bunch up and press harder. But below the speed of sound, air gets out of its own way: it speeds up instead, and pays for the speed with pressure.' },
        { t: 'At the exit', why: 'By the exit the pipe has widened again, the air has slowed, and nearly all the pressure has come back.' }
      ],
      reveal: html`<p>Now squeeze it yourself in <a data-go="t4/tryit">Try it</a>, or drag the orange grip on the duct. Watch the waist's gauge fall as the streaks there stretch.</p>`,
      gate: 't4-venturi'
    },
    't4-p2': {
      prompt: 'The pipe widens back to its starting size. Does the pressure come back?',
      options: [
        { t: 'Nearly all of it', ok: true, why: 'In a smooth, gently widening pipe the air slows down again and hands its speed back as pressure. Look at the last gauges: almost level with the first.' },
        { t: 'Half of it', why: 'Only if the pipe opens out too fast. Switch on "Open out too fast" and try 12° to see that case.' },
        { t: 'None of it', common: true, why: 'It feels as if the squeeze should cost something. In a smooth, gentle pipe it costs almost nothing. The cost appears only when the flow tears away from the wall.' }
      ]
    }
  },
  quiz: [
    { q: 'Water flows steadily through a pipe that narrows to half its area. The speed in the narrow part is:', lv: 1,
      options: [
        { t: 'double', ok: true, why: 'Same amount per second through half the gap needs twice the speed.' },
        { t: 'the same', why: 'Then less would leave than entered, and water would pile up.' },
        { t: 'half', why: 'That is the common slip: narrower feels like "more blocked". Steady flow has to speed up.' },
        { t: 'four times', why: 'That would be for half the diameter, which is a quarter of the area.' }
      ] },
    { q: 'You dive 20 m down in a lake. The total pressure on you is about:', lv: 1,
      options: [
        { t: '1 atmosphere', why: 'That is the air alone.' },
        { t: '2 atmospheres', why: 'That is 10 m down.' },
        { t: '3 atmospheres', ok: true, why: 'One from the air, plus one for each 10 m of water.' },
        { t: '20 atmospheres', why: 'Each 10 m, not each metre, adds an atmosphere.' }
      ] },
    { q: "Compared with the still air in the room, the static pressure inside a hairdryer's jet is:", lv: 2,
      options: [
        { t: 'lower, because it is fast', why: "Bernoulli compares points with the same total pressure. The fan raised the jet's total pressure." },
        { t: 'about the same', ok: true, why: 'A free jet sits at the pressure of its surroundings. Its extra speed came from the fan.' },
        { t: 'much higher', why: 'It would burst sideways until it matched the room.' }
      ] },
    { q: 'A pitot probe at sea level (ρ = 1.225 kg/m³) reads total minus static pressure = 2,450 Pa. What is the air speed in m/s?', lv: 2,
      numeric: { answer: 63.2, tol: 1.0, unit: 'm/s' }, why: 'V = √(2 × 2450 / 1.225) = √4000 = 63.2 m/s.' },
    { q: 'Why do engineers stop trusting incompressible Bernoulli above about Mach 0.3?', lv: 3,
      options: [
        { t: 'Because friction takes over', why: 'Friction matters at every speed.' },
        { t: 'Because the density change passes about 5% and grows with Mach number squared', ok: true, why: 'At Mach 0.3 density has changed 4%; at Mach 0.5, 12%.' },
        { t: 'Because shock waves form', why: 'Not until the flow somewhere reaches Mach 1.' }
      ] }
  ],
  widgets: {
    't4-venturi': {
      title: 'The squeeze', lv: 1,
      notice: ['The black total-pressure line stays flat: static and dynamic just swap.', 'The lowest gauge is always at the waist.', 'The pressure comes back by the exit, nearly all of it.', 'Switch the fan on: total pressure steps up at the fan. Bernoulli only holds between energy inputs.'],
      mount: mountVenturi
    },
    't4-column': {
      title: 'The weight of everything above you', lv: 1,
      notice: ['Under water the pressure climbs in a straight line: one atmosphere every 10 m.', 'In air it curves, because air is squashed by its own weight, so most of it sits near the ground.'],
      mount: mountColumn
    }
  },
  selfTest() {
    const v = venturi({ r: 0.5, V1: 30, fluid: 'air', fan: false, steep: false, angle: 7 });
    // ideal drop (no diffuser between inlet and waist): 1,654 Pa
    return [
      { name: 't4 venturi drop 30 m/s, half area', got: v.drop, want: 1653.75, tol: 1e-3 },
      { name: 't4 waist speed', got: v.Vt, want: 60, tol: 1e-6 },
      { name: 't4 pitot 2450 Pa', got: Math.sqrt(2 * 2450 / 1.225), want: 63.2456, tol: 1e-4 },
      { name: 't4 Everest pressure kPa', got: TF.atm(8849).p / 1000, want: 31.44, tol: 2e-3 },
      { name: 't4 fan face 166 m/s isentropic kPa', got: 101.325 * Math.pow(1 - 166 * 166 / (2 * 1004.675 * 288.15), 3.5), want: 85.4, tol: 2e-3 }
    ];
  }
});
