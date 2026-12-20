/* ================================================================
   45 instruments (§6.3, §7): chart + control strip + readouts, bound to a SIM
   ================================================================ */
const poke = () => safe('poke', () => STAGE.poke());
/* a small shared ticker for Play buttons */
const TICK = new Set(); let tickOn = false, tickT = 0;
function tick(fn) { TICK.add(fn); if (!tickOn) { tickOn = true; tickT = now(); requestAnimationFrame(tickLoop); } }
function tickLoop() { const t = now(), dt = Math.min(.05, (t - tickT) / 1000); tickT = t; TICK.forEach(f => { let keep; try { keep = f(dt); } catch (e) { keep = false; errlog.push('tick: ' + e.message); } if (keep === false) TICK.delete(f); }); if (TICK.size) requestAnimationFrame(tickLoop); else tickOn = false; }
function ihead(host, title, o = {}) {
  host.dataset.title = title; if (o.stage) host.dataset.stage = '1';
  const h = el('div', 'ih nc', `<span>${esc(title)}</span><span class="sp"></span>`);
  if (o.explode) { const x = el('button', 'ib', ico('explode')); x.type = 'button'; x.setAttribute('aria-label', 'Explode the engine'); x.dataset.tip = 'Explode (e)'; x.addEventListener('click', () => STAGE.toggleExplode()); h.appendChild(x); }
  if (o.stage) { const r = el('button', 'ib', ico('reset')); r.type = 'button'; r.setAttribute('aria-label', 'Reset the view'); r.dataset.tip = 'Reset the view (r)'; r.addEventListener('click', () => STAGE.resetView()); h.appendChild(r); }
  host.appendChild(h); return h;
}
const ctl = (host, cls) => { const g = el('div', 'ctlg' + (cls ? ' ' + cls : '')); host.appendChild(g); return g; };
const chartBox = (host, cls) => { const w = el('div', 'chartw nc' + (cls ? ' ' + cls : '')); host.appendChild(w); return w; };
const row = (host, cls) => { const r = el('div', 'btnrow' + (cls ? ' ' + cls : '')); host.appendChild(r); return r; };
/* two charts, one at a time on phone (§6.13) */
function chartTabs(host, names) {
  const t = el('div', 'seg ctabs nc'); t.setAttribute('role', 'tablist'); const boxes = names.map(() => el('div', 'chartw nc'));
  names.forEach((n, i) => { const b = el('button', '', esc(n)); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-pressed', String(i === 0)); b.addEventListener('click', () => { $$('button', t).forEach((x, j) => x.setAttribute('aria-pressed', String(j === i))); boxes.forEach((bx, j) => bx.classList.toggle('tabhide', j !== i)); PLOTS.forEach(p => p.render()); }); t.appendChild(b); });
  host.appendChild(t); boxes.forEach((b, i) => { if (i) b.classList.add('tabhide'); host.appendChild(b); });
  return boxes;
}
const phoneH = h => LAY.cls === 'phone' ? 200 : h;

/* ---------------- I-f1 tip speed ---------------- */
INST.f1 = host => {
  ihead(host, 'Tip speed', { stage: 1 });
  const sim = SIM.f1; let unit = 'ms';
  const ro = readouts(host, [['v', 'speed at the ring', 1], ['w', 'spin rate ω'], ['m', 'Mach at sea level']]);
  $$('.ro', ro.el).forEach((r, i) => { if (i) r.classList.add('nc'); });
  const g = ctl(host);
  const sR = slider(g, { label: 'Spin', min: 0, max: 3000, step: 10, value: sim.params.rpm, fmt: v => U_(fmt(v), 'rpm'), onInput: v => { sim.set({ rpm: v }); upd(); } });
  const sr = slider(g, { label: 'Radius of the ring', min: +NUM.rHub, max: ENG.rTip, step: .01, value: sim.params.r, fmt: v => U_(fmt(v, 2), 'm'), onInput: v => { sim.set({ r: v }); upd(); } });
  const cw = el('div', 'nc'); cw.style.cssText = 'display:flex;flex-direction:column;gap:8px'; host.appendChild(cw);
  segChips(cw, [['ms', 'm/s'], ['kmh', 'km/h'], ['mph', 'mph'], ['mach', 'Mach']], unit, k => { unit = k; upd(); });
  segChips(cw, [['ours', 'Our engine'], ['cfm', 'CFM56-7B'], ['ge90', 'GE90-115B']], sim.params.eng, k => {
    const E = ENGINES[k], real = k !== 'ours';
    sR.input.max = real ? 15000 : 3000; sR.input.step = real ? 25 : 10; sr.input.min = real ? .1 : +NUM.rHub; sr.input.max = real ? 1.7 : ENG.rTip;
    sim.set({ eng: k, rpm: E.N, r: E.D / 2 }); sR.set(E.N, true); sr.set(E.D / 2, true); upd();
  });
  function upd() {
    const x = sim.get();
    const big = unit === 'ms' ? U_(fmt(x.v, 1), 'm/s') : unit === 'kmh' ? U_(fmt(x.kmh), 'km/h') : unit === 'mph' ? U_(fmt(x.mph), 'mph') : U_(fmt(x.mach, 2), 'Mach');
    ro.set('v', big); ro.set('w', U_(fmt(x.w, 1), 'rad/s')); ro.set('m', fmt(x.mach, 2));
    host.setAttribute('aria-label', `Tip speed instrument: ${fmt(sim.params.rpm)} rpm, ring at ${fmt(sim.params.r, 2)} m, speed ${fmt(x.v, 1)} metres per second, Mach ${fmt(x.mach, 2)}.`);
    poke();
  }
  upd(); if (host.dataset.inst && !questDocked()) questCard(host, 'f1');
  LIVE.f1 = { rpm: sR, r: sr };
};

/* ---------------- I-f2 fly the flight ---------------- */
INST.f2 = host => {
  ihead(host, 'Fly the flight', { stage: 1 });
  const sim = SIM.f2, P = sim.params;
  const ro = readouts(host, [['u', 'fuel used so far', 1], ['f', 'flow now'], ['tot', 'whole flight']]);
  $$('.ro', ro.el).forEach((r, i) => { if (i) r.classList.add('nc'); });
  const [ba, bb] = chartTabs(host, ['Fuel flow', 'Fuel used']);
  const A = new Plot(ba, { h: phoneH(190), xr: [0, 8.5], yr: [0, 3], xt: 'time (h)', yt: 'fuel flow (kg/s)', pad: [26, 16, 42, 46], xticks: [0, 2, 4, 6, 8] });
  const B = new Plot(bb, { h: phoneH(160), xr: [0, 8.5], yr: [0, 24000], xt: 'time (h)', yt: 'fuel used (kg)', pad: [26, 16, 42, 46], xticks: [0, 2, 4, 6, 8], fy: v => v ? fmt(v / 1000) + 'k' : '0' });
  const g = ctl(host);
  const tS = slider(g, { label: 'Time', min: 0, max: 8.5, step: .01, value: P.t / 3600, fmt: v => U_(fmt(v, 2), 'h'), onInput: v => { sim.set({ t: Math.min(v * 3600, sim.get().T) }); upd(); } });
  const r = row(host); let playing = false;
  const pb = btn(r, 'Play', 'play', () => { if (playing) { playing = false; pb.lastChild.textContent = 'Play'; return; } playing = true; pb.lastChild.textContent = 'Pause'; const T = sim.get().T; if (P.t >= T - 1) P.t = 0; tick(dt => { if (!playing || !host.isConnected) return false; P.t = Math.min(T, P.t + dt * T / 8); tS.set(P.t / 3600, true); upd(); if (P.t >= T) { playing = false; pb.lastChild.textContent = 'Play'; return false; } }); });
  btn(r, 'Reset', 'reset', () => { playing = false; Object.assign(P, { to: ENG.mf, climb0: 2.0, cruise: ENG.mfCr, cruiseH: 7, t: 0 }); tS.set(0, true); upd(); }, 'lnk');
  const cl = () => P.toT / 3600 + .6 * P.climbT / 3600;
  const mk = (label, pos, drag) => handle(A, { label, pos, drag: (x, y) => { drag(A.ix(x), A.iy(y)); upd(); }, key: (dx, dy) => { const p = pos(); drag(A.ix(p[0] + dx * 4), A.iy(p[1] - dy * 4)); upd(); } });
  const hs = [
    mk('Take-off fuel flow', () => [A.x(0.01), A.y(P.to)], (t, f) => { P.to = clamp(f, 1.5, 3); }),
    mk('Climb starting fuel flow', () => [A.x(cl()), A.y(sim.get().flow(cl() * 3600))], (t, f) => { P.climb0 = clamp((f - .54) / .4, 1.2, 2.4); }),
    mk('Cruise fuel flow', () => { const s = (P.toT + P.climbT) / 3600; return [A.x(s + P.cruiseH / 2), A.y(P.cruise)]; }, (t, f) => { P.cruise = clamp(f, .4, 1.2); }),
    mk('Cruise length', () => { const e = (P.toT + P.climbT) / 3600 + P.cruiseH; return [A.x(e), A.y((P.cruise + P.desc) / 2)]; }, (t) => { P.cruiseH = clamp(t - (P.toT + P.climbT) / 3600, 1, 8); })
  ];
  function draw() {
    const x = sim.get(), tH = P.t / 3600;
    A.draw((p, g2, c) => {
      const pts = x.segs.map(([t, f]) => [t / 3600, f]);
      g2.save(); g2.fillStyle = c.desk ? '#1b62c41f' : '#3f9cff2e'; g2.beginPath(); g2.moveTo(p.x(0), p.y(0));
      for (let k = 0; k <= 200; k++) { const t = Math.min(tH, x.T / 3600) * k / 200; g2.lineTo(p.x(t), p.y(x.flow(t * 3600))); } g2.lineTo(p.x(Math.min(tH, x.T / 3600)), p.y(0)); g2.closePath(); g2.fill(); g2.restore();
      p.path(pts, c.ink, 2);
      p.path([[tH, 0], [tH, 3]], c.acc, 1.5);
      p.dot(tH, x.flow(P.t), c.acc, 6);
      p.label(`take-off ${fmt(P.to, 1)}`, p.x(.05) + 22, p.y(P.to), c.ink2);
      p.label(`cruise ${fmt(P.cruise, 2)} kg/s`, p.x((P.toT + P.climbT) / 3600 + P.cruiseH / 2), p.y(P.cruise) - 26, c.ink2, 'center', { up: true });
      p.setAlt(`Fuel flow against time. Take-off ${fmt(P.to, 1)} kg/s, cruise ${fmt(P.cruise, 2)} kg/s for ${fmt(P.cruiseH, 1)} hours. Shaded area up to ${fmt(tH, 2)} hours is ${fmt(x.usedNow)} kg.`);
    });
    B.o.yr = [0, Math.max(24000, Math.ceil(x.total * 1.12 / 4000) * 4000)];
    B.draw((p, g2, c) => {
      p.fn(t => x.used(t * 3600), 0, x.T / 3600, c.ink3, 2, [4, 4]);
      p.fn(t => x.used(t * 3600), 0, Math.max(1e-6, Math.min(tH, x.T / 3600)), c.cold, 2);
      const s = x.flow(P.t) * 3600, u = x.usedNow; p.path([[tH - .9, u - s * .9], [tH + .9, u + s * .9]], c.acc, 2);
      p.dot(tH, u, c.acc, 6);
      p.label(`slope = flow now = ${fmt(x.flow(P.t), 2)} kg/s`, p.x(tH) + (tH > 5 ? -10 : 10), p.y(u) - 22, c.accT, tH > 5 ? 'right' : 'left', { up: true });
      p.label(`${fmt(x.total)} kg`, p.x(x.T / 3600) - 4, p.y(x.total) + 16, c.ink2, 'right');
      p.setAlt(`Fuel used against time: ${fmt(u)} kg at ${fmt(tH, 2)} hours; the whole flight uses ${fmt(x.total)} kg.`);
    });
    hs.forEach(h => h.place());
  }
  function upd() { const x = sim.get(); ro.set('u', U_(fmt(x.usedNow), 'kg')); ro.set('f', U_(fmt(x.now, 2), 'kg/s')); ro.set('tot', U_(fmt(x.total), 'kg')); draw(); poke(); }
  upd(); if (host.dataset.inst && !questDocked()) questCard(host, 'f2');
  LIVE.f2 = { t: tS, A, B };
};

/* ---------------- I-f5 free body ---------------- */
INST.f5 = host => {
  ihead(host, 'Free body', { stage: 1, explode: 1 });
  const sim = SIM.f5;
  const ro = readouts(host, [['A', 'front mount, vertical', 1], ['B', 'rear mount, vertical']]);
  $$('.ro', ro.el)[1].classList.add('nc');
  const g = ctl(host);
  const s = slider(g, { label: 'Thrust', min: 0, max: FKN, step: .1, value: sim.params.T, fmt: v => U_(fmt(v, 1), 'kN') + (v <= 25 ? ' <small>idle</small>' : ''), onInput: v => { sim.set({ T: v }); upd(); } });
  const tw = el('div', 'nc'); host.appendChild(tw);
  toggle(tw, 'Show moments', sim.params.moments, v => { sim.set({ moments: v }); upd(); });
  const note = el('p', 'small nc'); host.appendChild(note);
  const dirn = v => v >= 0 ? 'up' : 'down';
  function upd() {
    const x = sim.get();
    ro.set('A', U_(`${fmt(Math.abs(x.A), 1)}`, `kN ${dirn(x.A)}`)); ro.set('B', U_(fmt(x.B, 1), 'kN up'));
    note.textContent = sim.params.moments ? `Turning effects about the front mount: weight ${fmt(x.Mw, 1)} kN·m nose-down, thrust ${fmt(x.Mt, 1)} kN·m nose-up.` : x.A < 0 ? 'The front mount now pulls me down: thrust tips my nose up.' : 'Both mounts hold me up.';
    host.setAttribute('aria-label', `Free body: thrust ${fmt(x.T, 1)} kN, front mount ${fmt(x.A, 1)} kN, rear mount ${fmt(x.B, 1)} kN.`);
    poke();
  }
  upd(); if (host.dataset.inst && !questDocked()) questCard(host, 'f5');
  LIVE.f5 = { T: s };
};

/* ---------------- I-f3 velocity triangle ---------------- */
INST.f3 = host => {
  ihead(host, 'Velocity triangle', { stage: 1 });
  const sim = SIM.f3, P = sim.params;
  const ro = readouts(host, [['b', 'angle β from the axis', 1], ['w', 'wind the blade feels |w|'], ['m', 'relative Mach']]);
  $$('.ro', ro.el).forEach((r, i) => { if (i) r.classList.add('nc'); });
  const box = chartBox(host); const pl = new Plot(box, { h: phoneH(230), noAxes: true });
  const g = ctl(host);
  const sr = slider(g, { label: 'Radius of the ring', min: +NUM.rHub, max: ENG.rTip, step: .01, value: P.r, fmt: v => U_(fmt(v, 2), 'm'), onInput: v => { sim.set({ r: v }); upd(); } });
  const sN = slider(g, { label: 'Spin', min: 0, max: 2600, step: 10, value: P.rpm, fmt: v => U_(fmt(v), 'rpm'), onInput: v => { sim.set({ rpm: v }); upd(); } });
  const sc = slider(g, { label: 'Air speed in', min: 100, max: 220, step: 1, value: P.c, fmt: v => U_(fmt(v), 'm/s'), onInput: v => { sim.set({ c: v }); upd(); } });
  sN.el.classList.add('nc'); sc.el.classList.add('nc');
  function draw() {
    const x = sim.get();
    pl.draw((p, g2, c) => {
      const W = p.W, H = p.o.h, k = Math.min((H - 56) / 470, (W - 150) / 260), ox = 40, oy = 26;
      const X = v => ox + v * k, Y = v => oy + v * k;
      const arrow = (x0, y0, x1, y1, col, w = 2.5) => { g2.save(); g2.strokeStyle = col; g2.fillStyle = col; g2.lineWidth = w; g2.beginPath(); g2.moveTo(x0, y0); g2.lineTo(x1, y1); g2.stroke(); const a = Math.atan2(y1 - y0, x1 - x0), L = 11; g2.beginPath(); g2.moveTo(x1, y1); g2.lineTo(x1 - L * Math.cos(a - .4), y1 - L * Math.sin(a - .4)); g2.lineTo(x1 - L * Math.cos(a + .4), y1 - L * Math.sin(a + .4)); g2.closePath(); g2.fill(); g2.restore(); };
      g2.save(); g2.strokeStyle = c.line; g2.setLineDash([3, 5]); g2.beginPath(); g2.moveTo(ox - 20, oy); g2.lineTo(W - 10, oy); g2.stroke(); g2.restore();
      p.label('axis, the way the air flows', W - 12, oy - 12, c.ink3, 'right');
      arrow(X(0), Y(0), X(x.c), Y(0), c.cold);
      arrow(X(x.c), Y(0), X(x.c), Y(x.U), c.ink);
      arrow(X(0), Y(0), X(x.c), Y(x.U), c.warm, 3);
      /* the angle */
      g2.save(); g2.strokeStyle = c.ink2; g2.lineWidth = 1.5; g2.beginPath(); g2.arc(X(0), Y(0), 34, 0, Math.atan2(x.U, x.c)); g2.stroke(); g2.restore();
      p.avoidLine(X(0), Y(0), X(x.c), Y(x.U)); p.avoidLine(X(x.c), Y(0), X(x.c), Y(x.U));
      p.label(`β ${fmt(x.beta, 1)}°`, X(0) + 40 * Math.cos(Math.atan2(x.U, x.c) / 2) + 4, Y(0) + 40 * Math.sin(Math.atan2(x.U, x.c) / 2) + 6, c.ink);
      p.label('air, c', X(x.c / 2), Y(0) - 14, c.cold, 'center');
      p.label('−U, flipped', X(x.c) + 8, Y(x.U / 2), c.ink, 'left');
      p.label('what the blade feels, w', X(x.c / 2) - 10, Y(x.U / 2) + 22, c.warm, 'right');
      /* a thin blade section whose nose points into w */
      const bx = Math.min(W - 70, X(x.c) + 110), by = Y(Math.min(x.U, 300) / 2) + 10, a = Math.atan2(x.U, x.c);
      g2.save(); g2.translate(bx, by); g2.rotate(a + PI); g2.strokeStyle = c.ink2; g2.lineWidth = 1.5; g2.beginPath();
      for (let i = 0; i <= 40; i++) { const s = i / 40, t = .1 * 5 * (0.2969 * Math.sqrt(s) - .126 * s - .3516 * s * s + .2843 * s * s * s - .1015 * s * s * s * s); g2.lineTo(-30 + 60 * s, -60 * t - 6 * Math.sin(PI * s)); }
      for (let i = 40; i >= 0; i--) { const s = i / 40, t = .1 * 5 * (0.2969 * Math.sqrt(s) - .126 * s - .3516 * s * s + .2843 * s * s * s - .1015 * s * s * s * s); g2.lineTo(-30 + 60 * s, 60 * t - 6 * Math.sin(PI * s)); }
      g2.closePath(); g2.stroke(); g2.restore();
      p.label('blade section', bx, by + 44, c.ink3, 'center');
      p.setAlt(`Velocity triangle at radius ${fmt(P.r, 2)} m: air ${fmt(x.c)} m/s, blade ${fmt(x.U, 1)} m/s, relative wind ${fmt(x.w, 1)} m/s at ${fmt(x.beta, 1)} degrees from the axis.`);
    });
  }
  function upd() { const x = sim.get(); ro.set('b', U_(fmt(x.beta, 1), '°')); ro.set('w', U_(fmt(x.w, 1), 'm/s')); ro.set('m', fmt(x.mach, 2)); draw(); poke(); }
  upd(); if (host.dataset.inst && !questDocked()) questCard(host, 'f3');
  LIVE.f3 = { r: sr, rpm: sN, c: sc, pl };
};

/* ---------------- I-f4 spool-up ---------------- */
INST.f4 = host => {
  ihead(host, 'Spool-up', { stage: 1 });
  const sim = SIM.f4, P = sim.params;
  const ro = readouts(host, [['t95', 'time to 95% thrust', 1], ['N', 'fan speed now'], ['th', 'thrust now']]);
  $$('.ro', ro.el).forEach((r, i) => { if (i) r.classList.add('nc'); });
  const box = chartBox(host);
  const pl = new Plot(box, { h: phoneH(210), xr: [0, 10], yr: [0, 105], xt: 'time (s)', yt: 'per cent', pad: [26, 16, 42, 46], yticks: [0, 25, 50, 75, 100] });
  const lw = el('div', ''); lw.style.cssText = 'display:flex;flex-direction:column;gap:6px'; host.appendChild(lw);
  lw.appendChild(el('span', 'small', 'Thrust lever'));
  const lev = segChips(lw, [['0', 'Idle'], ['1', 'Take-off']], String(P.lever), k => { const cur = sim.get().N; Object.assign(P, { N0: cur, lever: +k, t: 0, running: true }); run(); });
  const g = ctl(host);
  const sT = slider(g, { label: 'Time constant τ', min: .3, max: 4, step: .01, value: P.tau, fmt: v => U_(fmt(v, 2), 's'), onInput: v => { sim.set({ tau: v }); upd(); } });
  const r = row(host);
  btn(r, 'Play', 'play', () => { Object.assign(P, { N0: 25, lever: 1, t: 0, running: true }); lev.set('1'); run(); });
  btn(r, 'Reset', 'reset', () => { Object.assign(P, { N0: 25, lever: 1, t: 0, running: false }); lev.set('1'); upd(); }, 'lnk');
  function run() { tick(dt => { if (!host.isConnected) return false; sim.step(dt); upd(); if (P.t >= 10) { P.running = false; return false; } if (!P.running) return false; }); }
  function draw() {
    const x = sim.get(), Nt = x.Nt, N0 = P.N0, tau = P.tau;
    const tTh = (() => { if (Nt < 100) return null; const N = Math.pow(.95, 1 / 3) * 100; return N0 >= N ? 0 : -tau * Math.log((100 - N) / (100 - N0)); })();
    pl.draw((p, g2, c) => {
      p.path([[0, Nt], [10, Nt]], c.ink3, 1.5, [5, 5]);
      p.fn(t => spoolN(t, tau, N0, Nt), 0, 10, c.ink3, 1.5);
      p.fn(t => 100 * Math.pow(spoolN(t, tau, N0, Nt) / 100, 3), 0, 10, c.desk ? '#b85a0066' : '#ff9a3c55', 1.5);
      if (P.t > 0) { p.fn(t => spoolN(t, tau, N0, Nt), 0, P.t, c.ink, 2.5); p.fn(t => 100 * Math.pow(spoolN(t, tau, N0, Nt) / 100, 3), 0, P.t, c.warm, 2.5); }
      [[1, '63%'], [2, '86%'], [3, '95%']].forEach(([m, l]) => { const t = m * tau; if (t <= 10) { const v = spoolN(t, tau, N0, Nt); p.ring(t, v, c.ink2, 5); p.label(`${m}τ: ${l}`, p.x(t) + 8, p.y(v) + 14, c.ink2); } });
      if (tTh != null && tTh <= 10) { p.path([[tTh, 0], [tTh, 100]], tTh <= 5 ? c.cold : c.acc, 1.5, [3, 3]); p.label(`95% at ${fmt(tTh, 2)} s`, p.x(tTh) + (tTh > 3 ? -6 : 6), p.y(12), tTh <= 5 ? c.cold : c.accT, tTh > 3 ? 'right' : 'left'); }
      g2.save(); g2.fillStyle = '#ff4f0014'; g2.fillRect(p.x(5), p.y(105), p.x(10) - p.x(5), p.y(0) - p.y(105)); g2.restore(); p.path([[5, 0], [5, 105]], c.acc, 1, [2, 4]); p.label('too slow', p.x(7.5), p.y(50), c.accT, 'center');
      p.dot(P.t, x.N, c.acc, 6);
      p.label('fan speed', p.x(9.9), p.y(spoolN(9.9, tau, N0, Nt)) - 14, c.ink, 'right', { up: true });
      p.label('thrust', p.x(9.9), p.y(100 * Math.pow(spoolN(9.9, tau, N0, Nt) / 100, 3)) + 14, c.warm, 'right');
      p.setAlt(`Spool-up with time constant ${fmt(tau, 2)} s: fan speed ${fmt(x.N, 1)}% and thrust ${fmt(x.thrust, 1)}% at ${fmt(P.t, 1)} s. Thrust reaches 95% after ${tTh == null ? 'never' : fmt(tTh, 2) + ' s'}.`);
    });
  }
  function upd() { const x = sim.get(); ro.set('t95', U_(fmt(x.t95, 2), 's') + (x.t95 <= 5 ? ' <small>meets the rule</small>' : ' <small>too slow</small>')); ro.set('N', U_(fmt(x.N, 1), '%')); ro.set('th', U_(fmt(x.thrust, 1), '%')); draw(); poke(); }
  upd(); if (host.dataset.inst && !questDocked()) questCard(host, 'f4');
  LIVE.f4 = { tau: sT, pl };
};

/* ---------------- I-f6a find the resonance ---------------- */
INST.f6a = host => {
  ihead(host, 'Find the resonance', { stage: 1 });
  const sim = SIM.f6, P = sim.params;
  const ro = readouts(host, [['M', 'magnification', 1], ['lag', 'blade lags the push by']]);
  $$('.ro', ro.el)[1].classList.add('nc');
  const box = chartBox(host);
  const pl = new Plot(box, { h: phoneH(210), xr: [0, 3], yr: [.1, 1000], ylog: true, xt: 'push rhythm ÷ blade rhythm', yt: 'magnification', pad: [26, 16, 42, 50], fy: v => v >= 1 ? fmt(v) : String(v) });
  const g = ctl(host);
  const sr = slider(g, { label: 'Push rhythm', min: 0, max: 3, step: .005, value: P.r, fmt: v => U_(fmt(v, 2), '× own'), onInput: v => { sim.set({ r: v }); upd(); } });
  const sz = slider(g, { label: 'Damping ζ', min: .002, max: .3, log: true, value: P.z, fmt: v => fmtS(v, 2), onInput: v => { sim.set({ z: v }); upd(); } });
  sz.el.classList.add('nc');
  const hd = handle(pl, { label: 'Push rhythm', pos: () => [pl.x(P.r), pl.y(clamp(sim.get().M, .1, 500))], drag: x => { const v = clamp(pl.ix(x), 0, 3); sim.set({ r: v }); sr.set(v, true); upd(); }, key: dx => { const v = clamp(P.r + dx * .01, 0, 3); sim.set({ r: v }); sr.set(v, true); upd(); } });
  function upd() {
    const x = sim.get();
    ro.set('M', U_(fmt(x.M, x.M < 10 ? 2 : 0), '×')); ro.set('lag', U_(fmt(x.lag), '°'));
    pl.draw((p, g2, c) => {
      p.fn(r => magn(r, P.z), 0, 3, c.ink, 2, null, 600);
      p.path([[1, .1], [1, 500]], c.ink3, 1, [3, 5]);
      p.dot(P.r, clamp(x.M, .1, 500), c.acc, 6);
      p.label(`${fmt(x.M, x.M < 10 ? 2 : 0)}×`, p.x(P.r) + (P.r > 2.3 ? -12 : 12), p.y(clamp(x.M, .1, 500)) - 16, c.accT, P.r > 2.3 ? 'right' : 'left', { up: true });
      p.label('slow push: 1×', p.x(.05), p.y(1) + 14, c.ink3);
      p.setAlt(`Magnification ${fmt(x.M, 2)} at a push rhythm of ${fmt(P.r, 2)} times the blade's own, damping ${fmtS(P.z, 2)}.`);
    });
    hd.place(); poke();
  }
  upd(); LIVE.f6a = { r: sr, z: sz };
};
/* ---------------- I-f6b Campbell diagram ---------------- */
INST.f6b = host => {
  ihead(host, 'Campbell diagram', { stage: 1 });
  const sim = SIM.f6, P = sim.params;
  const ro = readouts(host, [['cr', 'crossings inside the running range']]);
  const box = chartBox(host);
  const pl = new Plot(box, { h: phoneH(240), xr: [0, 3000], yr: [0, 200], xt: 'fan speed (rpm)', yt: 'frequency (Hz)', pad: [26, 16, 42, 46], xticks: [0, 1000, 2000, 3000], fx: v => fmt(v) });
  const g = ctl(host);
  const sf = slider(g, { label: 'Blade frequency at rest f₀', min: 40, max: 120, step: .5, value: P.f0, fmt: v => U_(fmt(v, 1), 'Hz'), onInput: v => { sim.set({ f0: v }); upd(); } });
  const sN = slider(g, { label: 'Fan speed', min: 0, max: 3000, step: 10, value: P.N, fmt: v => U_(fmt(v), 'rpm'), onInput: v => { sim.set({ N: v }); upd(); } });
  sN.el.classList.add('nc');
  const tw = el('div', 'nc'); host.appendChild(tw); toggle(tw, 'Spin stiffening', P.stiff, v => { sim.set({ stiff: v }); upd(); });
  function upd() {
    const x = sim.get(), S = P.stiff ? P.S : 0;
    const inr = x.cr.filter(c => c.inRange);
    ro.set('cr', inr.length ? `<span class="crc">${inr.slice(0, 3).map(c => `<i>${c.k} EO · ${fmt(c.N)} rpm</i>`).join('')}</span>` : 'none');
    pl.draw((p, g2, c) => {
      g2.save(); g2.fillStyle = c.desk ? '#1b62c414' : '#3f9cff1c'; g2.fillRect(p.x(650), p.y(200), p.x(2600) - p.x(650), p.y(0) - p.y(200)); g2.restore();
      p.label('running range', p.x(1625), p.y(192), c.ink3, 'center');
      [1, 2, 3, 4].forEach(k => { const Ne = Math.min(3000, 200 * 60 / k); p.path([[0, 0], [Ne, Ne * k / 60]], c.ink3, 1.5, [5, 4]); const Nl = k === 4 ? 2400 : Ne; p.label(`${k} per turn`, p.x(Nl) - (k === 4 ? 8 : 4), p.y(Nl * k / 60) - 12, c.ink3, 'right', {}); });
      p.fn(N => bladeF(N, P.f0, S), 0, 3000, c.ink, 2.5);
      x.cr.forEach(cr => { if (isFinite(cr.N) && cr.N <= 3000) p.avoid(p.x(cr.N) - 9, p.y(cr.k * cr.N / 60) - 9, 18, 18); });
      x.cr.forEach(cr => { if (!isFinite(cr.N) || cr.N > 3000) return; const f = cr.k * cr.N / 60; p.ring(cr.N, f, cr.inRange ? c.acc : c.ink3, 8); if (cr.inRange) p.label(fmt(cr.N), p.x(cr.N) + 10, p.y(f) + 2, c.accT); });
      p.path([[P.N, 0], [P.N, 200]], c.ink2, 1);
      p.label(`blade ${fmt(bladeF(P.N, P.f0, S), 1)} Hz`, p.x(P.N) + (P.N > 2000 ? -8 : 8), p.y(bladeF(P.N, P.f0, S)) - 18, c.ink, P.N > 2000 ? 'right' : 'left', { up: true });
      p.setAlt(`Campbell diagram: blade frequency ${fmt(P.f0, 1)} Hz at rest, ${fmt(x.f2600, 1)} Hz at 2,600 rpm. Crossings inside the running range: ${inr.length ? inr.map(c => c.k + ' per turn at ' + fmt(c.N) + ' rpm').join(', ') : 'none'}.`);
    });
    poke();
  }
  upd(); LIVE.f6b = { f0: sf, N: sN };
};

/* ---------------- I-f7a the fleet ---------------- */
INST.f7 = host => {
  ihead(host, 'The fleet', { stage: 1 });
  const sim = SIM.f7, P = sim.params;
  const ro = readouts(host, [['fl', 'failed so far (of 100)', 1], ['b10', 'B10 life'], ['b001', '1 in 1,000 by']]);
  $$('.ro', ro.el).forEach((r, i) => { if (i) r.classList.add('nc'); });
  const [ba, bb] = chartTabs(host, ['Tally', 'Weibull plot']);
  const A = new Plot(ba, { h: phoneH(190), xr: [0, 40000], yr: [0, 30], xt: 'age (flights)', yt: 'failures', pad: [26, 16, 42, 44], xticks: [0, 10000, 20000, 30000, 40000], fx: v => v ? fmt(v / 1000) + 'k' : '0' });
  const WB = p => Math.log(-Math.log(1 - p));
  const B = new Plot(bb, { h: phoneH(190), xr: [100, 100000], xlog: true, yr: [WB(.001), WB(.995)], xt: 'age (flights)', yt: '% failed', pad: [26, 16, 42, 44], yticks: [.01, .1, .5, .9, .99].map(WB), fy: v => fmt(100 * (1 - Math.exp(-Math.exp(v)))) + '%', fx: v => v >= 1000 ? fmt(v / 1000) + 'k' : fmt(v) });
  const g = ctl(host);
  const sa = slider(g, { label: 'Age of the fleet', min: 0, max: 40000, step: 100, value: P.age, fmt: v => U_(fmt(v), 'flights'), onInput: v => { sim.set({ age: v }); upd(); } });
  const sb = slider(g, { label: 'Shape β', min: .5, max: 5, step: .1, value: P.beta, fmt: v => fmt(v, 1), onInput: v => { sim.set({ beta: v }); upd(); } });
  const se = slider(g, { label: 'Typical life η', min: 5000, max: 40000, step: 500, value: P.eta, fmt: v => U_(fmt(v), 'flights'), onInput: v => { sim.set({ eta: v }); upd(); } });
  sb.el.classList.add('nc'); se.el.classList.add('nc');
  const cw = el('div', 'nc'); host.appendChild(cw);
  const pre = segChips(cw, [['.5', 'Teething troubles (β = 0.5)'], ['1', 'Random (β = 1)'], ['3', 'Wear-out (β = 3)']], String(P.beta), k => { sim.set({ beta: +k }); sb.set(+k, true); upd(); });
  const r = row(host, 'nc'); btn(r, 'New fleet', 'reset', () => { sim.set({ seed: P.seed + 1 }); upd(); }, 'lnk');
  function upd() {
    const x = sim.get();
    ro.set('fl', String(x.failed)); ro.set('b10', U_(fmt(x.b10), 'flights')); ro.set('b001', U_(fmt(x.b001), 'flights'));
    pre.set(String(P.beta));
    const bins = new Array(16).fill(0), bw = 2500; x.lives.forEach(l => { if (l <= P.age && l < 40000) bins[Math.floor(l / bw)]++; });
    A.o.yr = [0, Math.max(10, Math.ceil(Math.max(...bins, 100 * bw * (P.beta / P.eta) * .5) / 5) * 5)];
    A.draw((p, g2, c) => {
      bins.forEach((n, i) => { if (!n) return; g2.fillStyle = c.desk ? '#b85a0099' : '#ff9a3c99'; const x0 = p.x(i * bw) + 1, x1 = p.x((i + 1) * bw) - 1; g2.fillRect(x0, p.y(n), x1 - x0, p.y(0) - p.y(n)); });
      p.fn(t => 100 * bw * (P.beta / P.eta) * Math.pow(t / P.eta, P.beta - 1) * Math.exp(-Math.pow(t / P.eta, P.beta)), 50, 40000, c.ink, 2, null, 300);
      p.path([[P.age, 0], [P.age, A.o.yr[1]]], c.acc, 1.5);
      p.label(`age ${fmt(P.age)}`, p.x(P.age) + (P.age > 30000 ? -6 : 6), p.y(A.o.yr[1] * .92), c.accT, P.age > 30000 ? 'right' : 'left');
      p.setAlt(`${x.failed} of 100 engines have failed by ${fmt(P.age)} flights. Shape ${fmt(P.beta, 1)}, typical life ${fmt(P.eta)} flights.`);
    });
    B.draw((p, g2, c) => {
      p.fn(t => WB(wF(t, P.beta, P.eta)), 100, 100000, c.ink, 2, null, 200);
      const f = x.lives.filter(l => l <= P.age).sort((a, b) => a - b);
      f.forEach((l, i) => { const pr = (i + 1 - .3) / (100 + .4); if (l >= 100) p.dot(l, WB(pr), c.warm, 3.5); });
      p.path([[100, WB(.1)], [x.b10, WB(.1)], [x.b10, WB(.001)]], c.acc, 1.5, [4, 4]);
      p.label('B10', p.x(x.b10) + 6, p.y(WB(.1)) + 14, c.accT);
      p.setAlt(`Weibull plot: ${f.length} failures; the straight line has slope ${fmt(P.beta, 1)}; B10 life ${fmt(x.b10)} flights.`);
    });
    poke();
  }
  upd(); LIVE.f7 = { age: sa, beta: sb, eta: se };
};
