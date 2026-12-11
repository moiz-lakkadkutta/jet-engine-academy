/* t1 · First law & thermodynamic properties  (Builder B)  · spec 7.2 */
const html = TF.html || String.raw;
const B = TF.B;
const R = 287, CV = 718, CP = 1005, G = 1.4, TA = 293;
const GV = 1 + R / CV;   // 1.3997: the adiabatic exponent consistent with cv = 718, so Q is exactly 0 on the no-heat path

/* ---------- the pump: 0.2 L of air at 100 kPa, 293 K ---------- */
const PUMP = { V0: 0.2e-3, p0: 100e3, T0: 293 };
PUMP.m = PUMP.p0 * PUMP.V0 / (R * PUMP.T0);   // 2.378e-4 kg
/* one integration step: V in m3, dV over dt, UA in W/K */
function pumpStep(s, Vnew, dt, UA) {
  const dV = Vnew - s.V, p = PUMP.m * R * s.T / s.V;
  const dQout = UA * (s.T - TA) * dt, dWin = -p * dV;
  s.T += (dWin - dQout) / (PUMP.m * CV);
  s.V = Vnew; s.W += dWin; s.Q += dQout; s.t += dt;
  s.p = PUMP.m * R * s.T / s.V;
}

function mountPump(el, ctx) {
  el.classList.add('t1-w');
  const rm = B.rm(ctx);
  const s = { V: PUMP.V0, T: TA, p: PUMP.p0, W: 0, Q: 0, t: 0 };
  const ui = { mode: 'pump', UA: 0.15, target: null, rate: 0, scale: 1, hold: 0, trace: [], strokeFrom: 0, drag: false };
  const tank = { valve: 0, V: 1e-3, p0: 8e5, T0: 293, m0: 0, m: 0, T: 293, p: 8e5, M: 0 };
  tank.m0 = tank.m = tank.p0 * tank.V / (R * tank.T0);

  const head = B.el('div', { class: 't1-head' }); el.appendChild(head);
  B.ui.segmented(head, { label: 'Mode', options: [['pump', 'The pump'], ['tank', 'Tyre and spray can']], value: 'pump', onChange: v => { ui.mode = v; paneP.hidden = v !== 'pump'; paneT.hidden = v !== 'tank'; if (v === 'tank') { tCv.redraw(); } else { duo(); } } });

  /* ===== pump pane ===== */
  const paneP = B.el('div', { class: 't1-pane' }); el.appendChild(paneP);
  const grid = B.el('div', { class: 't1-duo' }); paneP.appendChild(grid);
  const left = B.el('div', { class: 't1-cell' }), right = B.el('div', { class: 't1-cell' }); grid.appendChild(left); grid.appendChild(right);
  const geo = { top: 0, bot: 0, x: 0, w: 0 };
  const dots = []; { let a = 12345; const rnd = () => (a = (a * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 70; i++) dots.push([rnd(), rnd()]); }
  const pumpCv = B.canvas(left, { height: w => B.clamp(Math.round(w * 1.0), 260, 330), label: 'A bicycle pump. Drag its handle down to squeeze the air inside.', draw: drawPump });
  const yPiston = () => geo.bot - (s.V / PUMP.V0) * (geo.bot - geo.top);
  function drawPump(c, w, h, th) {
    const bw = Math.min(96, w * 0.36), bx = (w - bw) / 2;
    geo.top = 58; geo.bot = h - 44; geo.x = bx; geo.w = bw;
    const yp = yPiston();
    // gas
    c.fillStyle = B.ramp(s.T, th.dark ? 0.55 : 0.45); c.fillRect(bx, yp, bw, geo.bot - yp);
    c.fillStyle = B.ramp(s.T);
    dots.forEach(([u, v]) => { c.beginPath(); c.arc(bx + 6 + u * (bw - 12), yp + 5 + v * (geo.bot - yp - 10), 2.2, 0, 2 * Math.PI); c.fill(); });
    // barrel
    const lag = ui.UA < 0.02;
    c.lineWidth = lag ? 9 : 4; c.strokeStyle = lag ? B.alpha(th.metal, 0.55) : th.metal;
    c.beginPath(); c.moveTo(bx - (lag ? 5 : 2), geo.top - 6); c.lineTo(bx - (lag ? 5 : 2), geo.bot + 2); c.lineTo(bx + bw + (lag ? 5 : 2), geo.bot + 2); c.lineTo(bx + bw + (lag ? 5 : 2), geo.top - 6); c.stroke();
    // heat arrows leaving through bare walls
    const qd = ui.UA * (s.T - TA);
    if (!lag && Math.abs(qd) > 0.5) {
      const n = 3, L = B.clamp(Math.abs(qd) / 4, 6, 30), col = qd > 0 ? th.hot : th.cold;
      for (let k = 0; k < n; k++) {
        const yy = yp + (k + 0.5) * (geo.bot - yp) / n;
        [-1, 1].forEach(sg => { const x0 = sg < 0 ? bx - 8 : bx + bw + 8; qd > 0 ? B.arrow(c, x0, yy, x0 + sg * L, yy, { color: col }) : B.arrow(c, x0 + sg * L, yy, x0, yy, { color: col }); });
      }
    }
    // piston + rod + handle
    c.fillStyle = th.metal; c.fillRect(bx + 2, yp - 9, bw - 4, 9);
    c.fillRect(bx + bw / 2 - 4, 26, 8, yp - 26 - 9);
    B.rr(c, bx + bw / 2 - 46, 14, 92, 14, 7); c.fillStyle = th.accent; c.fill();
    // hose to tyre
    c.strokeStyle = B.alpha(th.ink, 0.4); c.lineWidth = 3; c.beginPath(); c.moveTo(bx + bw, geo.bot - 8); c.quadraticCurveTo(w - 6, geo.bot - 8, w - 10, geo.bot + 30); c.stroke();
    B.text(c, th, `${B.f(s.T, 0)} K`, w / 2, h - 18, { align: 'center', mono: true, weight: 600, color: th.ink, size: 16 });
    B.text(c, th, `${B.f(s.T - 273.15, 0)} °C`, bx - 10, h - 18, { mono: true, color: th.ink3, align: 'right' });
    if (hdl) hdl.place();
  }
  const hdl = B.handle(pumpCv.wrap, {
    label: 'Pump handle: drag down to squeeze',
    get: () => [geo.x + geo.w / 2, 21],
    drag: (px, py) => { const V = B.clamp((geo.bot - (py + (yPiston() - 21))) / (geo.bot - geo.top), 0.15, 1) * PUMP.V0; ui.drag = true; ui.target = null; ui.dragV = V; kick(); },
    key: (dx, dy, big) => { ui.target = B.clamp(s.V + dy * (big ? 0.03e-3 : 0.01e-3), 0.03e-3, PUMP.V0); ui.rate = 0.6e-3; ui.scale = 1; kick(); },
    onEnd: () => { ui.drag = false; },
    text: () => `${B.f(s.V * 1e6, 0)} millilitres, ${B.f(s.T, 0)} kelvin`
  });

  const pv = B.chart(right, {
    height: w => B.clamp(Math.round(w * 1.0), 260, 330), label: 'Pressure against volume for the air in the pump.',
    x: { min: 0, max: 210, label: 'volume (mL)', fmt: v => B.f(v, 0) }, y: { min: 0, max: 1500, label: 'pressure (kPa)', fmt: v => B.f(v, 0) },
    pad: w => ({ l: 58, r: 10, t: 12, b: 44 }),
    under: (c, a, th) => {
      const guide = (n, lab) => {
        c.save(); c.setLineDash([5, 5]); c.lineWidth = 1.5; c.strokeStyle = B.alpha(th.ink, 0.35); c.beginPath();
        for (let v = 28; v <= 200; v += 2) c.lineTo(a.X(v), a.Y(100 * Math.pow(200 / v, n))); c.stroke(); c.restore();
      };
      guide(1.4); guide(1);
      // area under the latest stroke
      const tr = ui.trace.slice(ui.strokeFrom);
      if (tr.length > 1) {
        c.beginPath(); c.moveTo(a.X(tr[0][0]), a.Y(0)); tr.forEach(p => c.lineTo(a.X(p[0]), a.Y(p[1]))); c.lineTo(a.X(tr[tr.length - 1][0]), a.Y(0)); c.closePath();
        c.fillStyle = B.alpha(th.accent, th.dark ? 0.18 : 0.12); c.fill();
      }
      B.rampPath(c, ui.trace.map(p => [a.X(p[0]), a.Y(p[1]), p[2]]), 3, th.dark ? null : B.alpha(th.ink, 0.2));
      c.fillStyle = B.ramp(s.T); c.strokeStyle = th.ink; c.lineWidth = 1.5; c.beginPath(); c.arc(a.X(s.V * 1e6), a.Y(s.p / 1000), 6, 0, 2 * Math.PI); c.fill(); c.stroke();
    },
    over: (c, a, th) => {
      const lab = (v, n, t) => {
        const tw = B.tw(c, th, t); let x = a.X(v) + 6; if (x + tw > a.box.r) { x = a.box.r - tw; v = a.ix(x - 6); }
        const y = a.Y(100 * Math.pow(200 / v, n)); B.text(c, th, t, x, y - 4, { color: th.ink2, halo: B.alpha(th.surface, 0.85), base: 'bottom' });
      };
      const narrow = a.w < 300;
      lab(narrow ? 50 : 60, 1.4, 'no heat escapes'); lab(narrow ? 58 : 66, 1, narrow ? 'slow: stays cool' : 'slow enough to stay cool');
    }
  });

  const ledger = B.canvas(paneP, { height: 112, label: 'Energy ledger: work you put in, heat that leaked out, and what is now in the air.', draw: (c, w, h, th) => {
    const rows = [
      { label: 'Work you put in', value: s.W, color: th.accent },
      { label: 'Heat that leaked out', value: s.Q, color: th.cold },
      { label: 'Now in the air', value: PUMP.m * CV * (s.T - TA), color: B.ramp(Math.max(s.T, 330)) }
    ];
    const mx = Math.max(2, ...rows.map(r => Math.abs(r.value)));
    B.drawBars(c, th, 0, 0, w, rows, { rowH: 30, max: mx, unit: 'J', dp: 1, labW: Math.min(178, w * 0.46), valW: 70 });
    B.text(c, th, `${B.f(s.W, 1)} − ${B.f(s.Q, 1)} = ${B.f(s.W - s.Q, 1)} J, always`, 0, h - 14, { mono: true, color: th.ink3 });
  } });

  const ctl = B.el('div', { class: 't1-btns' }); paneP.appendChild(ctl);
  const stroke = (Vto, dur, scale) => { ui.target = Vto; ui.rate = Math.abs(Vto - s.V) / dur; ui.scale = scale; ui.strokeFrom = ui.trace.length; kick(); };
  B.ui.button(ctl, { label: 'Squeeze fast', kind: 'primary', onClick: () => stroke(0.05e-3, 0.3, 1) });
  B.ui.button(ctl, { label: 'Squeeze slowly', kind: 'outline', onClick: () => stroke(0.05e-3, 20, 10) });
  B.ui.button(ctl, { label: 'Release', kind: 'outline', onClick: () => stroke(PUMP.V0, 0.3, 1) });
  B.ui.button(ctl, { label: 'Wait 3 s', kind: 'outline', onClick: () => { ui.hold = 3; ui.scale = 1; kick(); } });
  B.ui.button(ctl, { label: 'Reset', kind: 'link', onClick: () => { Object.assign(s, { V: PUMP.V0, T: TA, p: PUMP.p0, W: 0, Q: 0, t: 0 }); ui.trace = [[200, 100, TA]]; ui.strokeFrom = 0; ui.target = null; ui.hold = 0; paint(); } });
  const sUA = B.ui.slider(paneP, { label: 'Barrel', min: 0, max: 2, step: 0.01, value: ui.UA, fmt: v => v < 0.02 ? 'Insulated' : v > 1.9 ? 'Bare metal' : `${B.f(v, 2)} W/K`, onInput: v => { ui.UA = v; kick(); paint(); } });
  void sUA;
  const ro = B.readouts(paneP);
  const rp = B.ui.readout(ro, { label: 'Pressure', unit: 'kPa', big: true }), rr = B.ui.readout(ro, { label: 'Pressure ratio', unit: '×', big: true }), rT = B.ui.readout(ro, { label: 'Air temperature', unit: '°C', big: true });
  const cap = B.liveNote(paneP, 't1-cap');

  ui.trace = [[200, 100, TA]];
  let stopLoop = null, lastStage = 0;
  function settled() { return !ui.drag && ui.target === null && ui.hold <= 0 && (ui.UA < 0.02 || Math.abs(s.T - TA) < 0.05); }
  function advance(dtReal) {
    // time-lapsed strokes run the physics faster than the clock
    const dtSim = dtReal * ui.scale, n = Math.max(1, Math.ceil(dtSim / 0.001)), h = dtSim / n;
    for (let i = 0; i < n; i++) {
      let Vn = s.V;
      if (ui.drag) { const d = ui.dragV - s.V, mx = 0.8e-3 * h; Vn = s.V + B.clamp(d, -mx, mx); }
      else if (ui.target !== null) { const d = ui.target - s.V, mx = ui.rate * h; Vn = Math.abs(d) <= mx ? ui.target : s.V + Math.sign(d) * mx; if (Vn === ui.target) { ui.target = null; ui.scale = 1; } }
      pumpStep(s, Vn, h, ui.UA);
    }
    if (ui.hold > 0) ui.hold -= dtReal;
    const last = ui.trace[ui.trace.length - 1], pt = [s.V * 1e6, s.p / 1000, s.T];
    if (!last || Math.abs(pt[0] - last[0]) > 0.4 || Math.abs(pt[1] - last[1]) > 4) { ui.trace.push(pt); if (ui.trace.length > 900) { ui.trace.splice(0, 300); ui.strokeFrom = Math.max(0, ui.strokeFrom - 300); } }
  }
  function kick() {
    if (rm) {   // reduced motion: compute the end state at once
      let guard = 0; while (!settled() && guard++ < 40000) advance(1 / 120);
      if (ui.drag) advance(0.05);
      paint(); return;
    }
    if (stopLoop) return;
    stopLoop = B.run(ctx, dt => { advance(dt || 1 / 60); paint(); if (settled()) { stopLoop = null; return false; } return true; });
  }
  function paint() {
    pumpCv.redraw(); pv.redraw(); ledger.redraw();
    rp.set(B.f(s.p / 1000, 0)); rr.set(B.f(s.p / PUMP.p0, 2)); rT.set(B.f(s.T - 273.15, 0), s.T > 400 ? 'warn' : null);
    let msg = '';
    if (s.T > 400 && ui.UA > 0.02) msg = 'Hot air, bare barrel: heat is leaking out through the wall. Hold still and watch the trace sink straight down.';
    else if (s.T < 280) msg = 'Colder than you started: you put in more work than you got back. The difference left as heat while the air was hot.';
    else if (s.T > 400) msg = 'Work in, nowhere for heat to go: it is all in the air now.';
    cap.set(msg);
    const now = performance.now();
    if (now - lastStage > 33) { lastStage = now; B.stageSet(ctx, { V: B.clamp(s.V / PUMP.V0, 0.15, 1), T: B.clamp(s.T, 150, 1200), p: s.p / PUMP.p0, insulated: ui.UA < 0.02, q: B.clamp(ui.UA * (s.T - TA) / 30, -1, 1) }); }
  }
  const off = B.stageOn(ctx, () => {
    const g = B.stageGet(ctx); if (!g || g.scene !== 'piston' || !g.params || ui.mode !== 'pump') return;
    const V = g.params.V * PUMP.V0;
    if (typeof g.params.V === 'number' && Math.abs(V - s.V) > 0.004e-3 && !ui.drag && ui.target === null) { ui.target = B.clamp(V, 0.03e-3, PUMP.V0); ui.rate = 0.6e-3; ui.scale = 1; kick(); }
    if (typeof g.params.insulated === 'boolean' && g.params.insulated !== (ui.UA < 0.02)) { ui.UA = g.params.insulated ? 0 : 0.15; sUA.set(ui.UA, true); kick(); }
  });

  /* ===== tank pane: tyre and spray can ===== */
  const paneT = B.el('div', { class: 't1-pane' }); paneT.hidden = true; el.appendChild(paneT);
  const tCv = B.canvas(paneT, { height: w => B.clamp(Math.round(w * 0.52), 250, 330), label: 'A one-litre tank of air at 8 bar with a valve, and three thermometers.', draw: drawTank });
  function drawTank(c, w, h, th) {
    const narrow = w < 470;
    const tx = 14, ty = 36, tw = narrow ? w * 0.36 : w * 0.3, thh = h - 92;
    c.fillStyle = B.ramp(tank.T, th.dark ? 0.6 : 0.5); B.rr(c, tx, ty, tw, thh, 18); c.fill();
    c.strokeStyle = th.metal; c.lineWidth = 4; B.rr(c, tx, ty, tw, thh, 18); c.stroke();
    B.text(c, th, `${B.f(tank.p / 1e5, 2)} bar`, tx + tw / 2, ty + thh / 2, { align: 'center', mono: true, weight: 600, color: th.ink, size: 16, halo: B.alpha(th.surface, 0.6) });
    // valve + jet
    const vy = ty + thh * 0.5, vx = tx + tw + 2;
    c.fillStyle = th.metal; c.fillRect(vx, vy - 6, 18, 12);
    if (tank.valve > 0 && tank.p > 1.02e5) {
      const jl = narrow ? 40 : 70, Tj = tank.T * TF.gas.T_T0(tank.M);
      const g = c.createLinearGradient(vx + 18, 0, vx + 18 + jl, 0); g.addColorStop(0, B.ramp(Tj, 0.9)); g.addColorStop(1, B.ramp(tank.T, 0.05));
      c.fillStyle = g; c.beginPath(); c.moveTo(vx + 18, vy - 3); c.lineTo(vx + 18 + jl, vy - 14); c.lineTo(vx + 18 + jl, vy + 14); c.lineTo(vx + 18, vy + 3); c.fill();
    }
    // thermometers
    const items = [['Air left in the tank', tank.T], ['Jet, right at the valve', tank.valve > 0 && tank.p > 1.02e5 ? tank.T * TF.gas.T_T0(tank.M) : tank.T], ['Jet, slowed down in the room', tank.T]];
    const x0 = narrow ? tx + tw + 40 : tx + tw + 110, span = w - x0 - 6, gap = span / 3;
    items.forEach(([lab, T], k) => {
      const cx = x0 + gap * (k + 0.5), top = ty, bot = h - 74, fr = B.clamp((T - 150) / (310 - 150), 0, 1);
      c.strokeStyle = B.alpha(th.ink, 0.35); c.lineWidth = 1.5; B.rr(c, cx - 7, top, 14, bot - top, 7); c.stroke();
      c.fillStyle = B.ramp(T); B.rr(c, cx - 4, bot - fr * (bot - top - 6) - 3, 8, fr * (bot - top - 6), 4); c.fill();
      c.beginPath(); c.arc(cx, bot + 6, 10, 0, 2 * Math.PI); c.fill();
      B.text(c, th, `${B.f(T, 0)} K`, cx, bot + 28, { align: 'center', mono: true, color: th.ink, weight: 600 });
      const words = lab.split(', ');
      words.forEach((wd, j) => B.text(c, th, wd, cx, bot + 48 + j * 17, { align: 'center', color: th.ink2 }));
    });
  }
  const tCtl = B.el('div', { class: 't1-btns' }); paneT.appendChild(tCtl);
  const sValve = B.ui.slider(paneT, { label: 'Valve', min: 0, max: 1, step: 0.01, value: 0, fmt: v => v < 0.01 ? 'shut' : `${B.f(v * 100, 0)}% open`, onInput: v => { tank.valve = v; tKick(); } });
  B.ui.button(tCtl, { label: 'Let out to half pressure', kind: 'primary', onClick: () => { tank.valve = 0; sValve.set(0, true); const target = tank.p / 2; let g = 0; while (tank.p > target && g++ < 200000) tankStep(0.001, 1, target); tPaint(); } });
  B.ui.button(tCtl, { label: 'Refill to 8 bar', kind: 'outline', onClick: () => { Object.assign(tank, { m: tank.m0, T: 293, p: 8e5, M: 0 }); tPaint(); } });
  const tCap = B.el('p', { class: 't1-cap2' }, 'The valve itself changes nothing: once the jet has slowed down in the room it is as warm as the air still in the tank. What goes cold is the air left inside, which spends its own energy shoving its neighbours out of the door.');
  paneT.appendChild(tCap);
  function tankStep(dt, open, pStop) {
    const A = 0.8 * 1.0e-6 * open, pa = 1.01325e5;
    if (tank.p <= pa * 1.001) { tank.M = 0; return; }
    tank.M = Math.min(1, TF.gas.M_from_p(pa / tank.p));
    let dm = A * tank.p * TF.gas.flowFn(tank.M, 1.4, R) / Math.sqrt(tank.T) * dt;
    if (pStop) { const mStop = tank.m0 * Math.pow((pStop / tank.p0), 1 / 1.4); dm = Math.min(dm, tank.m - mStop); }
    tank.m -= dm; tank.T = tank.T0 * Math.pow(tank.m / tank.m0, 0.4); tank.p = tank.m * R * tank.T / tank.V;
  }
  let tStop = null;
  function tKick() {
    if (rm) { let g = 0; const target = Math.max(1.02e5, tank.p * (1 - 0.5 * tank.valve)); while (tank.valve > 0 && tank.p > target && g++ < 200000) tankStep(0.001, 1, target); tPaint(); return; }
    if (tStop) return;
    tStop = B.run(ctx, dt => { for (let i = 0; i < 10; i++) tankStep((dt || 1 / 60) / 10, tank.valve); tPaint(); if (tank.valve <= 0 || tank.p < 1.02e5) { tStop = null; return false; } return true; });
  }
  function tPaint() { tCv.redraw(); B.stageSet(ctx, { valve: tank.valve, T: B.clamp(tank.T, 150, 1200), p: tank.p / 1e5, V: 1 }); }

  function duo() { pumpCv.redraw(); pv.redraw(); ledger.redraw(); }
  paint();
  if (ctx.onTheme) ctx.onTheme(() => { duo(); tCv.redraw(); });
  return { unmount() { off(); if (stopLoop) stopLoop(); if (tStop) tStop(); pumpCv.destroy(); pv.destroy(); ledger.destroy(); tCv.destroy(); }, resize() { duo(); tCv.redraw(); } };
}

/* ---------- widget: four ways to squeeze (draggable p-v diagram) ---------- */
const PATHS = [['p', 'Constant pressure'], ['v', 'Constant volume'], ['T', 'Constant temperature'], ['s', 'No heat (adiabatic)'], ['n', 'Free']];
function legEnd(type, a, want) {   // constrain the wanted end point to the leg type from start a=[v,p]
  const [v, p] = want;
  if (type === 'p') return [v, a[1]];
  if (type === 'v') return [a[0], p];
  if (type === 'T') return [v, a[0] * a[1] / v];
  if (type === 's') return [v, a[1] * Math.pow(a[0] / v, GV)];
  return [v, p];
}
function legCalc(type, a, b) {   // kJ/kg; work done BY the gas
  const T1 = a[1] * a[0] / 0.287, T2 = b[1] * b[0] / 0.287;     // p kPa, v m3/kg -> T K (R = 0.287 kJ/kg K)
  let W, n;
  if (type === 'p') { W = a[1] * (b[0] - a[0]); n = 0; }
  else if (type === 'v') { W = 0; n = Infinity; }
  else if (type === 'T') { W = a[1] * a[0] * Math.log(b[0] / a[0]); n = 1; }
  else if (type === 's') { W = (a[1] * a[0] - b[1] * b[0]) / (GV - 1); n = GV; }
  else {
    if (Math.abs(b[0] - a[0]) < 1e-9) { W = 0; n = Infinity; }
    else if (Math.abs(b[1] - a[1]) < 1e-9) { W = a[1] * (b[0] - a[0]); n = 0; }
    else { n = TF.b.nPoly(a[1], a[0], b[1], b[0]); W = TF.b.wPoly(a[1], a[0], b[1], b[0], n); }
  }
  const dU = CV / 1000 * (T2 - T1);
  return { W, dU, Q: dU + W, n, T1, T2 };
}
function legPts(type, a, b, n) {   // sample the path for drawing
  const out = [], k = 48;
  if (type === 'v' || (type === 'n' && Math.abs(b[0] - a[0]) < 1e-9)) return [a, b];
  const nn = type === 'p' ? 0 : type === 'T' ? 1 : type === 's' ? GV : n;
  for (let i = 0; i <= k; i++) { const v = a[0] + (b[0] - a[0]) * i / k; out.push([v, a[1] * Math.pow(a[0] / v, nn)]); }
  return out;
}
const nName = n => !isFinite(n) || Math.abs(n) > 40 ? 'constant volume' : Math.abs(n) < 0.06 ? 'constant pressure' : Math.abs(n - 1) < 0.06 ? 'constant temperature' : Math.abs(n - 1.4) < 0.06 ? 'no heat' : '';

function mountPV(el, ctx) {
  el.classList.add('t1-w');
  const S1 = [0.84, 100];
  const st = { legs: [{ type: 's', end: [0.3, 0] }], sel: 0, loop: false };
  const lv = () => (ctx.level || 2);
  const lay = B.layout(el, 'split');
  const pts = () => { const P = [S1]; st.legs.forEach((L, i) => { const e = legEnd(L.type, P[i], L.end); L.end = e; P.push(e); }); return P; };
  // recompute constrained coordinates so later legs stay on their paths
  function settle() { const P = [S1]; st.legs.forEach((L, i) => { L.end = legEnd(L.type, P[i], L.end); L.end[0] = B.clamp(L.end[0], 0.08, 1.95); L.end[1] = B.clamp(L.end[1], 15, 1480); L.end = legEnd(L.type, P[i], L.end); P.push(L.end); }); }
  let calc = [];
  const chart = B.chart(lay.fig, {
    height: w => B.clamp(Math.round(w * 0.82), 300, 420), label: 'A pressure-volume diagram for one kilogram of air. Drag state 2.',
    x: { min: 0, max: 2, label: 'specific volume v (m³/kg)', fmt: v => B.f(v, 1) }, y: { min: 0, max: 1500, label: 'pressure p (kPa)', fmt: v => B.f(v, 0) },
    pad: () => ({ l: 58, r: 14, t: 12, b: 44 }),
    under: (c, a, th) => {
      // isotherms on the ramp
      [200, 300, 500, 800, 1200, 2000].forEach(T => {
        c.save(); c.strokeStyle = B.ramp(T, th.dark ? 0.45 : 0.6); c.lineWidth = 1.2; c.beginPath();
        for (let v = 0.04; v <= 2; v += 0.02) { const p = 0.287 * T / v; if (p < 1600) c.lineTo(a.X(v), a.Y(p)); } c.stroke(); c.restore();
      });
      const P = pts();
      // shaded work under each leg
      st.legs.forEach((L, i) => {
        const q = legPts(L.type, P[i], P[i + 1], calc[i] ? calc[i].n : 1);
        if (q.length < 2) return;
        c.beginPath(); c.moveTo(a.X(q[0][0]), a.Y(0)); q.forEach(p => c.lineTo(a.X(p[0]), a.Y(p[1]))); c.lineTo(a.X(q[q.length - 1][0]), a.Y(0)); c.closePath();
        const out = q[q.length - 1][0] > q[0][0];
        c.fillStyle = out ? B.alpha(th.accent, st.loop ? 0.08 : 0.16) : B.alpha(th.cold, st.loop ? 0.08 : 0.16); c.fill();
      });
      if (st.loop && st.legs.length >= 2) {
        c.beginPath(); st.legs.forEach((L, i) => legPts(L.type, P[i], P[i + 1], calc[i] ? calc[i].n : 1).forEach((p, j) => (i === 0 && j === 0) ? c.moveTo(a.X(p[0]), a.Y(p[1])) : c.lineTo(a.X(p[0]), a.Y(p[1])))); c.closePath();
        c.fillStyle = B.alpha(th.accent, 0.12); c.fill(); B.hatch(c, a.box.l, a.box.t, a.box.r - a.box.l, a.box.b - a.box.t, 'transparent');
      }
      // paths coloured by temperature
      st.legs.forEach((L, i) => {
        const q = legPts(L.type, P[i], P[i + 1], calc[i] ? calc[i].n : 1);
        B.rampPath(c, q.map(p => [a.X(p[0]), a.Y(p[1]), p[0] * p[1] / 0.287]), i === st.sel ? 4 : 3, th.dark ? null : B.alpha(th.ink, 0.25));
      });
      // points
      P.forEach((p, i) => {
        if (i === P.length - 1 && st.loop && i > 0 && Math.hypot(p[0] - S1[0], p[1] - S1[1]) < 1e-6) return;
        c.fillStyle = i === 0 ? th.ink : th.accent; c.beginPath(); c.arc(a.X(p[0]), a.Y(p[1]), i === 0 ? 5 : 6, 0, 2 * Math.PI); c.fill();
      });
    },
    over: (c, a, th) => {
      const P = pts();
      [300, 800, 2000].forEach(T => { const v = Math.max(0.287 * T / 1400, 0.1); if (a.w > 340) B.text(c, th, `${B.f(T, 0)} K`, a.X(Math.min(1.75, 0.287 * T / 1200 + 0.05)), a.Y(0.287 * T / Math.min(1.75, 0.287 * T / 1200 + 0.05)) - 9, { color: th.ink3, halo: B.alpha(th.surface, 0.8) }); void v; });
      B.text(c, th, '1', a.X(S1[0]) + 9, a.Y(S1[1]) + 12, { weight: 600, color: th.ink, halo: B.alpha(th.surface, 0.85) });
      P.slice(1).forEach((p, i) => { if (st.loop && i === P.length - 2) return; B.text(c, th, String(i + 2), a.X(p[0]) + 10, a.Y(p[1]) - 12, { weight: 600, color: th.accentText, halo: B.alpha(th.surface, 0.85) }); });
    },
    handles: [0, 1, 2].map(k => ({
      label: `State ${k + 2}: drag on the diagram`,
      hidden: () => k >= st.legs.length || (st.loop && k === st.legs.length - 1),
      get: () => { const L = st.legs[k]; return L ? L.end : [0, 0]; },
      set: (v, p) => { if (!st.legs[k]) return; st.sel = k; seg.set(st.legs[k].type); st.legs[k].end = [v, p]; settle(); update(); },
      step: [0.02, 15],
      text: () => { const L = st.legs[k]; return L ? `v ${B.f(L.end[0], 2)} cubic metres per kg, p ${B.f(L.end[1], 0)} kPa` : ''; }
    }))
  });
  const seg = B.ui.segmented(lay.side, { label: 'Path', options: PATHS, value: 's', onChange: v => { st.legs[st.sel].type = v; settle(); update(); } });
  const led = B.canvas(lay.side, { height: 118, label: 'Work, heat and internal-energy change for the path.', draw: (c, w, h, th) => {
    const tot = calc.reduce((s, x) => ({ W: s.W + x.W, Q: s.Q + x.Q, dU: s.dU + x.dU }), { W: 0, Q: 0, dU: 0 });
    const show = st.loop ? tot : calc[st.sel] || tot;
    B.drawBars(c, th, 0, 0, w, [
      { label: st.loop ? 'Net work out' : 'Work done by air', value: show.W, color: th.accent },
      { label: 'Heat in', value: show.Q, color: th.hot },
      { label: 'Change in u', value: show.dU, color: th.metal }
    ], { rowH: 30, unit: 'kJ/kg', dp: 0, labW: Math.min(150, w * 0.42), valW: 96, max: Math.max(20, Math.abs(show.W), Math.abs(show.Q), Math.abs(show.dU)) });
    B.text(c, th, st.loop ? 'Round a loop, u comes back: Q = W' : 'Q = Δu + W', 0, h - 12, { mono: true, color: th.ink3 });
  } });
  const ro = B.readouts(lay.side);
  const rn = B.ui.readout(ro, { label: 'Path exponent n', unit: '' }), rT2 = B.ui.readout(ro, { label: 'Temperature at the end', unit: 'K' });
  const words = B.liveNote(lay.side, 't1-words');
  const adv = B.el('div', { class: 't1-adv', 'data-lv': '3' }); lay.side.appendChild(adv);
  const bAdd = B.ui.button(adv, { label: 'Add a leg', kind: 'outline', onClick: () => { if (st.legs.length >= (st.loop ? 4 : 3)) return; const P = pts(), last = P[P.length - 1]; st.legs.splice(st.loop ? st.legs.length - 1 : st.legs.length, 0, { type: 'p', end: [B.clamp(last[0] + 0.4, 0.1, 1.9), last[1]] }); st.sel = st.loop ? st.legs.length - 2 : st.legs.length - 1; seg.set('p'); settle(); update(); } });
  const bLoop = B.ui.button(adv, { label: 'Close the loop', kind: 'outline', onClick: () => { st.loop = !st.loop; if (st.loop) st.legs.push({ type: 'n', end: S1.slice(), closing: true }); else st.legs = st.legs.filter(L => !L.closing); st.sel = 0; seg.set(st.legs[0].type); settle(); update(); } });
  B.ui.button(adv, { label: 'Start again', kind: 'link', onClick: () => { st.legs = [{ type: 's', end: [0.3, 0] }]; st.loop = false; st.sel = 0; seg.set('s'); settle(); update(); } });
  void bAdd;
  function update() {
    if (st.loop) { const L = st.legs[st.legs.length - 1]; L.type = 'n'; L.end = S1.slice(); }
    const P = pts(); calc = st.legs.map((L, i) => legCalc(L.type, P[i], P[i + 1]));
    const c = calc[st.sel];
    rn.set(!isFinite(c.n) || Math.abs(c.n) > 40 ? '∞' : B.f(c.n, 2)); rT2.set(B.f(c.T2, 0));
    if (st.loop) {
      const net = calc.reduce((s, x) => s + x.W, 0);
      words.set(net > 0.5 ? `Net work ${B.f(net, 0)} kJ/kg out. Clockwise loops give work out. That is an engine.` : net < -0.5 ? `Net work ${B.f(-net, 0)} kJ/kg in. Anticlockwise loops take work in: a heat pump or a fridge.` : 'Close to zero area, close to zero net work.');
    } else {
      const nm = st.legs[st.sel].type === 'n' ? nName(c.n) : '';
      words.set(nm ? `n = ${!isFinite(c.n) ? '∞' : B.f(c.n, 2)}: that is ${nm}.` : st.legs[st.sel].type === 's' ? 'No heat crosses: every joule of work shows up as temperature.' : st.legs[st.sel].type === 'T' ? 'Same temperature: every joule of work leaks straight out again as heat.' : '');
    }
    bLoop.textContent = st.loop ? 'Open the loop' : 'Close the loop';
    chart.redraw(); led.redraw();
  }
  settle(); update();
  if (ctx.onTheme) ctx.onTheme(() => { chart.redraw(); led.redraw(); });
  void lv;
  return { unmount() { chart.destroy(); led.destroy(); }, resize() { chart.redraw(); led.redraw(); } };
}

/* ---------- copy ---------- */
const hook = html`<p class="hookline">Pump up a bicycle tyre and the bottom of the pump gets too hot to hold. Nothing is burning. Your arm did that.</p>`;

const intuition = html`
<p>Energy is never made and never lost. It only moves. Think of a gas as having an energy account: its <dfn data-term title="The energy of the molecules' jiggling, which you feel as temperature.">internal energy</dfn>, which is how hard its molecules are jiggling, and which you feel as temperature. There are exactly two ways to pay in or draw out. <strong>Heat</strong> is energy that flows because one thing is hotter than another. <strong>Work</strong> is energy moved by pushing something through a distance, like a piston.</p>
<p>Push the piston of an insulated pump and your work has nowhere to go but into the air's account. The air gets hot. Let the air push the piston back out and it spends from its own account. It gets cold.</p>
<div class="like"><p>A bank account for energy. Whatever comes in as heat or work must show up in the balance. No overdraft, no interest, no fees.</p></div>
<p>For gas flowing through a machine there is one extra item. To get each kilogram into the machine you must shove it in against the pressure there, and on the way out it shoves its way out. Engineers fold that entry-and-exit toll into the balance and call the total <dfn data-term title="Internal energy plus the toll for pushing the gas in and out: h = u + pv.">enthalpy</dfn>, written h. For anything gas flows through, a compressor, a combustor, a turbine, a nozzle, enthalpy is the number that the books balance on.</p>
<div data-predict="t1-p1"></div>
<div class="surprise"><p>Let the air out of a tyre and the valve feels icy. Yet an ideal gas squeezing through a valve does not cool at all: nobody takes work or heat from it, so its enthalpy, and with it its temperature, comes out unchanged (real air drops by only about a quarter of a degree per bar). What goes cold is the air still inside the tyre, which is doing work shoving its neighbours out of the door. A spray can gets colder still for another reason: the liquid inside is boiling, and boiling drinks heat.</p></div>
<p class="keyidea">Heat in minus work out equals the change in the energy account. For a flow, the account is enthalpy.</p>`;

const engine = html`
<p>One law, four machines.</p>
<div class="tscroll"><table class="t-cards t1-table">
<thead><tr><th>Component</th><th>Work</th><th>Heat</th><th>What the first law says</th></tr></thead>
<tbody>
<tr><td>Compressor</td><td data-label="Work">In: <span class="num">about 615 kJ</span> for every kilogram</td><td data-label="Heat">Almost none</td><td data-label="What the first law says">Air goes from 15 °C to <span class="num">about 600 °C</span> by squeezing alone</td></tr>
<tr><td>Combustor</td><td data-label="Work">None</td><td data-label="Heat">In: <span class="num">about 1,250 kJ/kg</span> from the fuel</td><td data-label="What the first law says"><span class="num">About 600 °C</span> to <span class="num">about 1,600 °C</span> at nearly constant pressure</td></tr>
<tr><td>Turbine</td><td data-label="Work">Out: enough to drive the compressor and fan</td><td data-label="Heat">Almost none</td><td data-label="What the first law says">The gas gives up <span class="num">about 1,000 °C</span></td></tr>
<tr><td>Inlet and nozzle</td><td data-label="Work">None</td><td data-label="Heat">None</td><td data-label="What the first law says">Total enthalpy is constant: temperature is traded for speed, or speed for temperature</td></tr>
</tbody></table></div>
<p>Compressing the core flow of our engine at take-off (<span class="num">about 120 kg/s</span>) takes <span class="num">about 74 MW</span>, the full-throttle power of roughly 500 family cars, delivered down one shaft.</p>`;

const maths = html`
<div class="step"><p class="before">The energy account of a fixed lump of gas. Q is heat in, W is work done by the gas.</p><div class="eq">\[ \begin{gathered} \Delta U = Q - W \\ du = \delta q - p\,dv \end{gathered} \]</div><p class="after">Compress it (dv negative) with no heat flow and u must rise.</p></div>
<div class="step"><p class="before">For an ideal gas the account depends on temperature only.</p><div class="eq">\[ \begin{gathered} u = c_v T \\ h \equiv u + pv = c_p T \\ c_p - c_v = R \end{gathered} \]</div><p class="after">\(c_p\) is bigger than \(c_v\) by exactly the toll \(pv = RT\). For air near room temperature \(c_p \approx 1005\), \(c_v \approx 718\), \(R = 287\) J/kg·K.</p></div>
<div class="step"><p class="before">Squeeze with no heat flow and no friction. Put step 2 into step 1 and integrate.</p><div class="eq">\[ \begin{gathered} p\,v^{\gamma} = \text{constant} \\ \frac{T_2}{T_1} = \left(\frac{p_2}{p_1}\right)^{(\gamma-1)/\gamma} \\ \gamma = \frac{c_p}{c_v} = 1.4 \end{gathered} \]</div><p class="after">This one line is the bicycle pump, the compressor and the turbine. Remember the exponent: 0.286 for air.</p></div>
<div class="step"><p class="before">Now a steady flow through a machine. Add kinetic energy to the account and use enthalpy for the toll.</p><div class="eq">\[ q - w_s = \left(h_2 + \tfrac12 V_2^2\right) - \left(h_1 + \tfrac12 V_1^2\right) = h_{02} - h_{01} \]</div><p class="after">Heat in minus shaft work out equals the rise in total (stagnation) enthalpy \(h_0\). Every row of the table above is this equation with one or two terms set to zero.</p></div>
<div class="worked"><p class="worked-t">Worked example: the pump</p><p>Air at 20 °C and 1 bar is squeezed quickly to 4 bar (a tyre at 3 bar on the gauge). How hot does it get?</p>
<details><summary>Show the working</summary><div class="eq">\[ T_2 = 293.15 \times 4^{0.2857} = 435.6\ \text{K} \]</div><p class="answer">about 162 °C</p><p>A real pump runs cooler only because the barrel carries heat away between strokes.</p></details></div>
<div class="worked"><p class="worked-t">Worked example: the compressor</p><p>Sea-level air at 288.15 K is compressed 40:1 with an isentropic efficiency of 0.88 (<a data-go="t2">t2</a> explains that number). How much work per kilogram, and how much power at 120 kg/s?</p>
<details><summary>Show the working</summary><p>Ideal exit:</p><div class="eq">\[ T_{02s} = 288.15 \times 40^{0.2857} = 826.7\ \text{K} \]</div><p>an ideal rise of 538.6 K. The real rise is 538.6 / 0.88 = 612 K, so \(T_{02} = 900\) K. Work \(= c_p\,\Delta T_0 = 1005 \times 612\).</p><p class="answer">615 kJ per kilogram; at 120 kg/s, 74 MW</p><p>(With the true, temperature-dependent \(c_p\) of <a data-go="t3">t3</a> the exit is nearer 870 K, the "about 600 °C" of our course engine.)</p></details></div>`;

const tryit = html`
<div data-widget="t1-pump"></div>
<div data-widget="t1-pv"></div>`;

const deeper = html`
<ul class="t1-list">
<li data-lv="3">Fill an empty, insulated bottle from the atmosphere and the air inside ends up at \(\gamma T_\text{ambient}\), about 410 K (137 °C), because the atmosphere does flow work pushing the air in and nothing takes it out again. Unsteady filling and emptying matter for engine starting, bleed systems and test rigs.</li>
<li data-lv="3">With temperature-dependent \(c_p\), \(h\) is an integral, not a product. <a data-go="t3">t3</a> and exercise 01 do it properly.</li>
<li data-lv="4">For reacting flow, enthalpy includes the chemical energy of formation; the combustor's "heat in" is then simply conservation of total enthalpy across a change of composition (module 06).</li>
</ul>
<ul class="refs">
<li>Y. A. Çengel and M. A. Boles, <i>Thermodynamics: An Engineering Approach</i>, McGraw-Hill, ch. 4 and 5. <span>The clearest first read on closed and open systems.</span></li>
<li>M. J. Moran and H. N. Shapiro, <i>Fundamentals of Engineering Thermodynamics</i>, Wiley, ch. 2 to 4. <span>The same ground, with more care over sign conventions.</span></li>
<li>H. I. H. Saravanamuttoo, G. F. C. Rogers, H. Cohen, P. V. Straznicky and A. C. Nix, <i>Gas Turbine Theory</i>, 7th ed., Pearson, 2017, ch. 2. <span>The first law applied to real gas-turbine cycles.</span></li>
<li>N. Cumpsty and A. Heyes, <i>Jet Propulsion</i>, 3rd ed., Cambridge University Press, 2015, ch. 1 to 4. <span>The engine designer's view, with worked engine numbers.</span></li>
<li>J. L. Kerrebrock, <i>Aircraft Engines and Gas Turbines</i>, 2nd ed., MIT Press, 1992, ch. 1. <span>A compact, rigorous start for the graduate reader.</span></li>
</ul>`;

TF.registerConcept({
  id: 't1', chapter: 1, level: 2,
  title: 'First law & thermodynamic properties', short: 'First law',
  oneLine: 'Energy is never lost, only moved as heat or work; for a flow, the books balance on enthalpy.',
  analogy: 'A bank account for energy: whatever comes in as heat or work must show up in the balance.',
  everyday: { felt: 'A bicycle pump getting hot in your hand', know: 'Work you put into a gas shows up as temperature' },
  minutes: 40, prereqs: ['f2'], uses: ['t2', 't3', 'c2'],
  exercise: [{ file: '01-gas-properties.ipynb', title: 'Gas properties: NASA polynomials, then Cantera', minutes: 60 }],
  stage: {
    scene: 'piston', pose: 'threeQuarter', params: { V: 1, T: 293, insulated: true },
    controls: [
      { key: 'V', label: 'Squeeze', min: 0.15, max: 1, step: 0.01, value: 1, fmt: v => Math.round(v * 200) + ' mL' },
      { key: 'insulated', type: 'toggle', label: 'Insulated barrel' }
    ]
  },
  beats: {
    engine: { scene: 'engine', pose: 'engine', params: { focus: 'compressor', stations: true } },
    maths: { pose: 'side', params: { V: 0.37, T: 435.6, p: 4 } },
    deeper: { pose: 'calm', speed: 0.5 }, quiz: { pose: 'calm', speed: 0.5 }
  },
  sections: { hook, intuition, engine, maths, tryit, deeper },
  predicts: {
    't1-p1': {
      prompt: 'You push the piston in fast until the air has half its volume. The pressure will be:',
      options: [
        { t: 'Exactly double', common: true, why: 'That is what happens if you go slowly and let the heat leak away. Go fast and the air also heats up, which pushes the pressure higher still.' },
        { t: 'More than double', ok: true, why: 'About 2.6 times. Half the room, and hotter as well.' },
        { t: 'Less than double', why: 'Squeezing never cools a gas.' }
      ],
      reveal: html`<p>Check it in <a data-go="t1/tryit">Try it</a>: drag the pump handle to 100 mL fast, and read the pressure ratio.</p>`,
      gate: 't1-pump'
    }
  },
  quiz: [
    { q: 'A bicycle pump gets hot mainly because:', lv: 1,
      options: [
        { t: 'the piston seal rubs on the barrel', why: 'That adds a little, but an oiled, frictionless pump would still get hot.' },
        { t: 'the work your arm does on the air raises its internal energy', ok: true, why: 'Work in, no time for heat to leave: temperature must rise.' },
        { t: 'air reacts chemically when squeezed', why: 'Nothing is burning.' }
      ] },
    { q: 'An insulated compressor takes air in at 300 K and delivers it at 600 K (total temperatures). With cp = 1005 J/kg·K, how much shaft work does each kilogram need, in kJ?', lv: 2,
      numeric: { answer: 301.5, tol: 6.03, unit: 'kJ' }, why: 'w = cp ΔT0 = 1005 × 300 J = 301.5 kJ.' },
    { q: 'Ideal-gas air leaks slowly through an insulated valve from 10 bar to 1 bar. Once it has slowed down again, its temperature is:', lv: 2,
      options: [
        { t: 'much lower', why: 'That is the air left behind in the tank doing work, not the valve.' },
        { t: 'unchanged', ok: true, why: 'No work, no heat, so the same enthalpy, and for an ideal gas the same temperature.' },
        { t: 'higher', why: 'Nothing put energy in.' }
      ] },
    { q: 'Gas with cp = 1005 J/kg·K enters a nozzle slowly at 900 K and leaves at a static temperature of 750 K. Exit speed in m/s?', lv: 3,
      numeric: { answer: 549, tol: 10.98, unit: 'm/s' }, why: 'V = √(2 cp (T0 − T)) = √(2 × 1005 × 150) = 549 m/s.' },
    { q: 'Why do engineers use enthalpy rather than internal energy for flow machines?', lv: 2,
      options: [
        { t: 'Enthalpy is easier to measure', why: 'Neither is measured directly.' },
        { t: 'It already includes the work of pushing the gas in and out', ok: true, why: 'h = u + pv; the pv part is that toll.' },
        { t: 'Internal energy is not conserved', why: 'Energy is always conserved; the question is only how you book it.' }
      ] }
  ],
  widgets: {
    't1-pump': {
      title: 'The pump and the can', lv: 2,
      notice: ['Fast strokes ride the steep curve and the air glows orange; slow strokes hug the shallow one.', 'Squeeze fast, then wait with a bare barrel: the trace sinks straight down as heat leaks out.', 'Squeeze, wait, release: you end colder than you started. You did not get your work back.', 'The three bars always balance: work in minus heat out equals what is now in the air.'],
      mount: mountPump
    },
    't1-pv': {
      title: 'Four ways to squeeze', lv: 2,
      notice: ['The same two end states can be joined by many paths with different work and heat, but always the same Δu.', 'Work and heat belong to the journey; internal energy belongs to the place.', 'Advanced: add legs and close the loop. Clockwise loops are engines.'],
      mount: mountPV
    }
  },
  selfTest() {
    const s = { V: PUMP.V0, T: 293.15, p: 1e5, W: 0, Q: 0, t: 0 };
    const ratio = 4;  // adiabatic squeeze to 4 bar by volume ratio 4^(1/1.4)
    const Vend = PUMP.V0 / Math.pow(ratio, 1 / G);
    for (let i = 1; i <= 4000; i++) pumpStep(s, PUMP.V0 + (Vend - PUMP.V0) * i / 4000, 1e-5, 0);
    const p1 = legCalc('s', [0.84, 100], [0.42, 100 * Math.pow(2, GV)]);
    return [
      { name: 't1 pump mass kg', got: PUMP.m, want: 2.378e-4, tol: 1e-3 },
      { name: 't1 quick squeeze to 4 bar from 293.15 K', got: s.T, want: 435.6, tol: 2e-3 },
      { name: 't1 ledger W - Q = dU', got: s.W - s.Q, want: PUMP.m * CV * (s.T - 293.15), tol: 1e-6 },
      { name: 't1 half volume fast: p ratio', got: Math.pow(2, G), want: 2.639, tol: 1e-3 },
      { name: 't1 adiabatic leg: Q = 0', got: p1.Q + 1, want: 1, tol: 1e-6 },
      { name: 't1 compressor work kJ/kg', got: 1005 * (288.15 * Math.pow(40, 0.4 / 1.4) - 288.15) / 0.88 / 1000, want: 615.1, tol: 1e-3 }
    ];
  }
});
