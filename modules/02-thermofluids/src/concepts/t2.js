/* t2 · Second law & entropy  (Builder B)  · spec 7.3 */
const html = TF.html || String.raw;
const B = TF.B;
const CP = 1005, R = 287, K = 0.2857, T1 = 288.15;

/* ---------- the cold-air-standard cycle on a T-s chart ---------- */
function tsCycle({ pr = 40, T3 = 1600, ec = 0.88, et = 0.90, loss = false }) {
  const s = (T, p) => CP * Math.log(T / T1) - R * Math.log(p);
  const T2s = T1 * Math.pow(pr, K), T2 = T1 * (1 + (Math.pow(pr, K) - 1) / ec), p3 = loss ? 0.96 * pr : pr;
  const T4s = T3 * Math.pow(1 / p3, K), T4 = T3 - et * (T3 - T4s);
  const s2 = s(T2, pr), s3 = s(T3, p3), s3n = s(T3, pr), s4 = s(T4, 1);
  const wc = CP * (T2 - T1), wt = CP * (T3 - T4), q = CP * (T3 - T2);
  return { pr, T3, ec, et, loss, T2s, T2, p3, T4s, T4, s2, s3, s3n, s4, wc, wt, q, wnet: wt - wc, eta: (wt - wc) / q,
    dsC: s2, dsB: s3 - s3n, dsT: s4 - s3, s };
}
TF.b.tsCycle = tsCycle;

/* ---------- widget: the one-way street ---------- */
function mountBlocks(el, ctx) {
  el.classList.add('t2-w');
  const rm = B.rm(ctx), C = 1000;   // J/K
  const st = { A0: 600, B0: 300, A: 600, B: 300, W: 0, engine: false, run: null, hist: [], stamp: false, done: false };
  const lay = B.layout(el, 'stack');
  const geo = { ax: 0, bx: 0, y: 0, bw: 0, bh: 0 };
  const Tpos = T => geo.y + geo.bh - (T - 250) / 650 * geo.bh;
  const cv = B.canvas(lay.fig, { height: w => B.clamp(Math.round(w * 0.42), 230, 290), label: 'Two metal blocks at different temperatures, which can be pressed together.', draw });
  function draw(c, w, h, th) {
    const bw = Math.min(150, w * 0.3), bh = h - 76, gap = Math.max(70, w - 2 * bw - 40);
    geo.bw = bw; geo.bh = bh; geo.y = 34; geo.ax = Math.max(14, (w - 2 * bw - gap) / 2); geo.bx = geo.ax + bw + gap;
    const block = (x, T, lab) => {
      const g = c.createLinearGradient(x, geo.y, x, geo.y + bh); g.addColorStop(0, B.ramp(T + 20)); g.addColorStop(1, B.ramp(T - 20));
      c.fillStyle = g; B.rr(c, x, geo.y, bw, bh, 12); c.fill();
      c.strokeStyle = B.alpha(th.ink, 0.25); c.lineWidth = 1; B.rr(c, x + 0.5, geo.y + 0.5, bw - 1, bh - 1, 12); c.stroke();
      B.text(c, th, `${B.f(T, 0)} K`, x + bw / 2, geo.y + bh / 2, { align: 'center', mono: true, weight: 600, size: 20, color: '#16181d' });
      B.text(c, th, lab, x + bw / 2, geo.y - 16, { align: 'center', color: th.ink2 });
    };
    block(geo.ax, st.A, 'Block A, 1 kJ/K'); block(geo.bx, st.B, 'Block B, 1 kJ/K');
    const mx = geo.ax + bw, my = geo.y + bh / 2, gx = geo.bx - mx;
    const flowing = st.run && Math.abs(st.A - st.B) > 0.5;
    if (st.engine) {
      // a small turbine between them, and a battery
      const cx = mx + gx / 2, r = Math.min(24, gx * 0.22);
      c.strokeStyle = th.metal; c.lineWidth = 3; c.beginPath(); c.arc(cx, my, r, 0, 2 * Math.PI); c.stroke();
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + (st.spin || 0); c.beginPath(); c.moveTo(cx, my); c.lineTo(cx + r * Math.cos(a), my + r * Math.sin(a)); c.stroke(); }
      const hot = st.A >= st.B;
      B.arrow(c, hot ? mx + 4 : cx - r - 4, my, hot ? cx - r - 4 : mx + 4, my, { color: th.hot, width: 3 });
      B.arrow(c, hot ? cx + r + 4 : geo.bx - 4, my, hot ? geo.bx - 4 : cx + r + 4, my, { color: th.cold, width: 3 });
      const bwid = Math.min(70, gx * 0.7), bx0 = cx - bwid / 2, by0 = h - 30;
      c.strokeStyle = th.ink2; c.lineWidth = 1.5; B.rr(c, bx0, by0, bwid, 18, 4); c.stroke(); c.fillRect(bx0 + bwid, by0 + 5, 4, 8);
      const fr = B.clamp(st.W / 60000, 0, 1); c.fillStyle = th.good; c.fillRect(bx0 + 2, by0 + 2, (bwid - 4) * fr, 14);
      c.strokeStyle = B.alpha(th.ink, 0.4); c.beginPath(); c.moveTo(cx, my + r); c.lineTo(cx, by0); c.stroke();
      B.text(c, th, `${B.f(st.W / 1000, 1)} kJ`, cx, by0 - 12, { align: 'center', mono: true, color: th.ink });
    } else if (flowing || st.touch) {
      c.fillStyle = B.alpha(th.metal, 0.6); c.fillRect(mx, my - 26, gx, 52);
      if (flowing) B.arrow(c, st.A > st.B ? mx + 8 : geo.bx - 8, my, st.A > st.B ? geo.bx - 8 : mx + 8, my, { color: th.hot, width: 3 });
    } else {
      B.text(c, th, 'gap', mx + gx / 2, my, { align: 'center', color: th.ink3 });
    }
    if (st.stamp) {
      c.save(); c.translate(w / 2, geo.y + bh / 2); c.rotate(-0.06);
      const lines = ['Energy conserved: yes.', `Entropy: would fall by ${B.f(st.stampS, 0)} J/K.`, 'Never observed.'];
      const tw = Math.min(w - 20, Math.max(...lines.map(s => B.tw(c, th, s, { weight: 600 }))) + 32);
      c.fillStyle = B.alpha(th.surface, 0.94); c.strokeStyle = th.warn; c.lineWidth = 3; B.rr(c, -tw / 2, -44, tw, 88, 10); c.fill(); c.stroke();
      lines.forEach((s, i) => B.text(c, th, s, 0, -22 + i * 22, { align: 'center', weight: 600, color: i === 2 ? th.warn : th.ink }));
      c.restore();
    }
    hA.place(); hB.place();
  }
  const mkH = key => B.handle(cv.wrap, {
    label: key === 'A' ? 'Block A temperature' : 'Block B temperature',
    get: () => [(key === 'A' ? geo.ax : geo.bx) + geo.bw - 2, Tpos(st[key])],
    drag: (px, py) => setT(key, 250 + (geo.y + geo.bh - py) / geo.bh * 650),
    key: (dx, dy, big) => setT(key, st[key] + (dy || dx) * (big ? 50 : 10)),
    text: () => `${B.f(st[key], 0)} kelvin`, hidden: () => !!st.run
  });
  const hA = mkH('A'), hB = mkH('B');
  function setT(k, T) { if (st.run) return; st[k] = B.clamp(Math.round(T), 250, 900); st[k + '0'] = st[k]; st.W = 0; st.stamp = false; st.done = false; st.touch = false; paint(); }

  const meters = B.canvas(lay.fig, { height: 250, label: 'Meters: energy, entropy, and the work you could have had.', draw: (c, w, h, th) => {
    const sA = C * Math.log(st.A / st.A0), sB = C * Math.log(st.B / st.B0), sT = sA + sB;
    const W0 = C * (st.A0 + st.B0 - 2 * Math.sqrt(st.A0 * st.B0)), Wleft = C * (st.A + st.B - 2 * Math.sqrt(st.A * st.B)), lost = Math.max(0, W0 - Wleft - st.W);
    const labW = Math.min(170, w * 0.4);
    let y = 0;
    B.text(c, th, 'ENERGY', 0, y + 9, { weight: 600, color: th.ink3, size: 14 });
    // stacked energy bar
    const tot = C * (st.A0 + st.B0), bx = labW, bwid = w - labW - 92, sc = bwid / tot;
    const segs = [[C * st.A, B.ramp(st.A)], [C * st.B, B.ramp(st.B)], [st.W, th.good]];
    let x = bx; segs.forEach(([v, col]) => { c.fillStyle = col; c.fillRect(x, y + 22, v * sc, 20); x += v * sc; });
    B.text(c, th, 'A + B' + (st.engine ? ' + battery' : ''), 0, y + 32, { color: th.ink2 });
    B.text(c, th, `${B.f((C * (st.A + st.B) + st.W) / 1000, 0)} kJ`, w, y + 32, { align: 'right', mono: true, color: th.ink });
    y += 56;
    B.text(c, th, 'ENTROPY CHANGE', 0, y + 9, { weight: 600, color: th.ink3 });
    B.drawBars(c, th, 0, y + 18, w, [
      { label: 'Block A', value: sA, color: B.ramp(st.A) },
      { label: 'Block B', value: sB, color: B.ramp(st.B) },
      { label: 'Total', value: sT, color: sT > 0.5 ? th.warn : th.good }
    ], { rowH: 26, unit: 'J/K', dp: 1, max: 700, labW, valW: 92 });
    y += 18 + 78 + 14;
    B.text(c, th, 'WORK YOU COULD HAVE HAD', 0, y + 9, { weight: 600, color: th.ink3 });
    B.drawBars(c, th, 0, y + 18, w, [
      { label: 'Thrown away', value: lost / 1000, color: th.metal, hatch: true },
      { label: st.engine ? 'In the battery' : 'Still possible', value: (st.engine ? st.W : Wleft) / 1000, color: st.engine ? th.good : th.accent }
    ], { rowH: 26, unit: 'kJ', dp: 1, max: Math.max(1, W0 / 1000), labW, valW: 92 });
  } });

  const ctl = B.el('div', { class: 't2-btns' }); lay.side.appendChild(ctl);
  const bTouch = B.ui.button(ctl, { label: 'Let them touch', kind: 'primary', onClick: () => start(false) });
  const bBack = B.ui.button(ctl, { label: 'Run the film backwards', kind: 'outline', onClick: () => backwards() });
  B.ui.button(ctl, { label: 'Reset', kind: 'link', onClick: () => { stopRun(); Object.assign(st, { A: 600, B: 300, A0: 600, B0: 300, W: 0, stamp: false, done: false, touch: false, hist: [] }); paint(); } });
  const pWrap = B.el('div', { class: 't2-pred' }); lay.side.appendChild(pWrap);
  const engRow = B.el('div', { class: 't2-eng' }); lay.side.appendChild(engRow); engRow.hidden = true;
  const tEng = B.ui.toggle(engRow, { label: 'Put a perfect engine between them', value: false, onChange: v => { st.engine = v; stopRun(); Object.assign(st, { A: st.A0, B: st.B0, W: 0, stamp: false, done: false, touch: false, hist: [] }); paint(); } });
  B.ui.predict(pWrap, {
    prompt: 'Now we take work out through a perfect engine as the heat crosses. The final temperature will be:',
    options: [{ t: 'higher', why: 'The engine takes energy out of the blocks, it does not add any.' }, { t: 'the same', why: 'Then the work would have come from nowhere.' }, { t: 'lower', ok: true, why: '424 K. The work you took out is energy the blocks no longer have.' }],
    onReveal: () => { engRow.hidden = false; }
  });
  const cap = B.liveNote(lay.side, 't2-cap');
  void tEng;

  let stop = null;
  function stopRun() { if (stop) stop(); stop = null; st.run = null; }
  function finish() {
    if (st.engine) { const f = Math.sqrt(st.A0 * st.B0); st.A = st.B = f; st.W = C * (st.A0 + st.B0 - 2 * f); }
    else { st.A = st.B = 0.5 * (st.A0 + st.B0); }
    st.done = true; st.run = null; st.touch = true;
  }
  function step(dt) {
    const k = 1.3, d = st.A - st.B;
    if (st.engine) {
      const Th = Math.max(st.A, st.B), Tc = Math.min(st.A, st.B), dQ = k * 0.5 * C * (Th - Tc) * dt, dW = dQ * (1 - Tc / Th);
      if (st.A >= st.B) { st.A -= dQ / C; st.B += (dQ - dW) / C; } else { st.B -= dQ / C; st.A += (dQ - dW) / C; }
      st.W += dW; st.spin = (st.spin || 0) + dt * 8;
    } else { st.A -= 0.5 * k * d * dt; st.B += 0.5 * k * d * dt; }
    st.hist.push([st.A, st.B]);
    return Math.abs(st.A - st.B) > 0.4;
  }
  function start() {
    stopRun(); Object.assign(st, { A: st.A0, B: st.B0, W: 0, stamp: false, done: false, touch: true, hist: [[st.A0, st.B0]] });
    if (rm) { let g = 0; while (step(0.01) && g++ < 5000); finish(); paint(); return; }
    st.run = 'fwd';
    stop = B.run(ctx, dt => { const go = step(dt || 1 / 60); if (!go) { finish(); stop = null; paint(); return false; } paint(); return true; });
  }
  function backwards() {
    if (!st.done || st.engine) { cap.set(st.engine ? 'With the perfect engine, running backwards is allowed: charge the battery into the engine and it pumps the heat back. That is a reversible process.' : 'Let them touch first, then run the film backwards.'); return; }
    stopRun();
    const H = st.hist.slice(), Sgen = C * Math.log(st.A * st.B / (st.A0 * st.B0));
    if (rm || H.length < 3) { st.A = st.A0; st.B = st.B0; st.stamp = true; st.stampS = Sgen; paint(); return; }
    let t = 0; st.run = 'back';
    stop = B.run(ctx, dt => { t += dt || 1 / 60; const u = Math.min(1, t / 2), i = Math.round((1 - u) * (H.length - 1)); st.A = H[i][0]; st.B = H[i][1]; if (u >= 1) { st.stamp = true; st.stampS = Sgen; st.run = null; stop = null; paint(); return false; } paint(); return true; });
  }
  function paint() {
    const Sgen = C * Math.log(st.A * st.B / (st.A0 * st.B0));
    let m = '';
    if (st.done && !st.engine) m = `Both at ${B.f(st.A, 0)} K. Energy kept, ${B.f(Sgen, 1)} J/K of entropy made, and ${B.f(C * (st.A0 + st.B0 - 2 * Math.sqrt(st.A0 * st.B0)) / 1000, 1)} kJ of work you could have had, gone for good.`;
    if (st.done && st.engine) m = `Both at ${B.f(st.A, 0)} K, and ${B.f(st.W / 1000, 1)} kJ in the battery. Total entropy did not move.`;
    if (st.stamp) m = 'The film backwards breaks no energy rule. It breaks the second law, and nobody has ever seen it.';
    cap.set(m);
    bTouch.disabled = !!st.run; bBack.disabled = !!st.run;
    cv.redraw(); meters.redraw();
  }
  paint();
  if (ctx.onTheme) ctx.onTheme(() => { cv.redraw(); meters.redraw(); });
  return { unmount() { stopRun(); cv.destroy(); meters.destroy(); }, resize() { cv.redraw(); meters.redraw(); } };
}

/* ---------- widget: draw the engine on a T-s chart ---------- */
function mountTS(el, ctx) {
  el.classList.add('t2-w', 't2-tsw');
  const st = { pr: 40, T3: 1600, ec: 0.88, et: 0.90, loss: false };
  let cy = tsCycle(st);
  const lay = B.layout(el, 'split');
  const ISO = [1, 2, 5, 10, 20, 40, 60];
  const isoT = (s, p) => T1 * Math.exp((s + R * Math.log(p)) / CP);
  const chart = B.chart(lay.fig, {
    height: w => B.clamp(Math.round(w * 0.9), 320, 460), label: 'Temperature against entropy for the core of a gas turbine.',
    x: { min: -100, max: 2000, label: 'entropy s (J/kg·K)', fmt: v => B.f(v, 0) }, y: { min: 0, max: 2100, label: 'temperature T (K)', fmt: v => B.f(v, 0) },
    pad: () => ({ l: 62, r: 12, t: 12, b: 44 }),
    under: (c, a, th) => {
      // isobars
      ISO.forEach(p => { c.save(); c.strokeStyle = B.alpha(th.ink, th.dark ? 0.16 : 0.14); c.lineWidth = 1; c.beginPath(); for (let s = -100; s <= 2000; s += 20) c.lineTo(a.X(s), a.Y(isoT(s, p))); c.stroke(); c.restore(); });
      // ambient line
      c.save(); c.setLineDash([3, 5]); c.strokeStyle = B.alpha(th.cold, 0.8); c.beginPath(); c.moveTo(a.box.l, a.Y(T1)); c.lineTo(a.box.r, a.Y(T1)); c.stroke(); c.restore();
      // lost-work rectangles under T0
      const rect = (s0, s1, lab) => { if (s1 - s0 < 0.5) return; const x0 = a.X(s0), x1 = a.X(s1), y0 = a.Y(T1), y1 = a.Y(0); c.fillStyle = B.alpha(th.metal, 0.35); c.fillRect(x0, y0, x1 - x0, y1 - y0); B.hatch(c, x0, y0, x1 - x0, y1 - y0, B.alpha(th.ink, 0.3)); void lab; };
      rect(0, cy.dsC, 'c'); rect(cy.s3n, cy.s3, 'b'); rect(cy.s3, cy.s4, 't');
      // ideal legs dashed
      c.save(); c.setLineDash([6, 5]); c.lineWidth = 1.8; c.strokeStyle = B.alpha(th.ink, 0.55);
      c.beginPath(); c.moveTo(a.X(0), a.Y(T1)); c.lineTo(a.X(0), a.Y(cy.T2s)); c.stroke();
      c.beginPath(); c.moveTo(a.X(cy.s3), a.Y(cy.T3)); c.lineTo(a.X(cy.s3), a.Y(cy.T4s)); c.stroke(); c.restore();
      // real cycle, coloured by temperature
      const seg = (f, n) => { const out = []; for (let i = 0; i <= n; i++) { const [s, T] = f(i / n); out.push([a.X(s), a.Y(T), T]); } return out; };
      const lin = (sA, TA, sB, TB) => u => [sA + (sB - sA) * u, TA + (TB - TA) * u];
      const heat = u => { const T = cy.T2 + (cy.T3 - cy.T2) * u, p = st.pr * (1 - (st.loss ? 0.04 : 0) * u); return [CP * Math.log(T / T1) - R * Math.log(p), T]; };
      const rej = u => { const T = cy.T4 + (T1 - cy.T4) * u; return [CP * Math.log(T / T1), T]; };
      const outline = th.dark ? null : B.alpha(th.ink, 0.22);
      B.rampPath(c, seg(lin(0, T1, cy.s2, cy.T2), 20), 3.5, outline);
      B.rampPath(c, seg(heat, 40), 3.5, outline);
      B.rampPath(c, seg(lin(cy.s3, cy.T3, cy.s4, cy.T4), 20), 3.5, outline);
      c.save(); c.globalAlpha = 0.6; B.rampPath(c, seg(rej, 30), 2, null); c.restore();
      [[0, T1], [cy.s2, cy.T2], [cy.s3, cy.T3], [cy.s4, cy.T4]].forEach(([s, T], i) => { c.fillStyle = i === 1 || i === 2 ? th.accent : th.ink; c.beginPath(); c.arc(a.X(s), a.Y(T), 5, 0, 2 * Math.PI); c.fill(); });
    },
    over: (c, a, th) => {
      const halo = B.alpha(th.surface, 0.85);
      const placed = [];
      ISO.forEach(p => {
        if (a.w < 360 && [2, 10, 60].indexOf(p) >= 0) return;
        const s = Math.min(1980, CP * Math.log(2050 / T1) - R * Math.log(p)); const T = isoT(s, p); if (a.X(s) < a.box.l + 20) return;
        const t = `${p} atm`, x1 = a.X(s) - 4, x0 = x1 - B.tw(c, th, t), y = a.Y(T) + (T > 1950 ? 12 : -9);
        if (placed.some(r => x0 < r[1] + 8 && x1 > r[0] - 8 && Math.abs(y - r[2]) < 18)) return;
        placed.push([x0, x1, y]); B.text(c, th, t, x1, y, { align: 'right', color: th.ink3, halo });
      });
      B.text(c, th, '1', a.X(0) - 10, a.Y(T1) - 10, { weight: 600, color: th.ink, halo }); B.text(c, th, '2', a.X(cy.s2) + 9, a.Y(cy.T2) + 2, { weight: 600, color: th.accentText, halo });
      B.text(c, th, '3', a.X(cy.s3) + 9, a.Y(cy.T3) - 8, { weight: 600, color: th.accentText, halo }); B.text(c, th, '4', a.X(cy.s4) + 9, a.Y(cy.T4) + 2, { weight: 600, color: th.ink, halo });
      B.text(c, th, 'ambient', a.box.r - 4, a.Y(T1) - 10, { align: 'right', color: th.cold, halo });
      B.text(c, th, 'lost work, T₀Δs', a.X(Math.max(cy.s4, 300)) + 6, a.Y(T1 / 2), { color: th.ink2, halo });
    },
    handles: [
      { label: 'Point 2: drag up or down to set the pressure ratio', get: () => [cy.s2, cy.T2], step: [0, 20],
        set: (s, T) => { const pr = Math.pow(1 + st.ec * (B.clamp(T, T1 * 1.25, 3000) / T1 - 1), 1 / K); st.pr = B.clamp(pr, 2, 60); upd(); }, text: () => `pressure ratio ${B.f(st.pr, 1)}` },
      { label: 'Point 3: drag up or down to set the turbine entry temperature', get: () => [cy.s3, cy.T3], step: [0, 20],
        set: (s, T) => { st.T3 = B.clamp(Math.round(T), 1100, 2000); upd(); }, text: () => `turbine entry ${B.f(st.T3, 0)} kelvin` }
    ]
  });
  const pr = B.el('div', { class: 't2-pred2' }); lay.side.appendChild(pr);
  B.ui.predict(pr, {
    prompt: 'Make the compressor worse, 0.90 down to 0.80, at the same pressure ratio. The air leaving it will be:',
    options: [{ t: 'cooler', why: 'Wasted work does not vanish. It stays in the air as heat.' }, { t: 'the same', why: 'The same pressure, but more work went in to get it.' }, { t: 'hotter', ok: true, why: 'Wasted work ends up as extra heat in the air. Point 2 slides up and to the right along the same isobar.' }]
  });
  const sC = B.ui.slider(lay.side, { label: 'Compressor efficiency', min: 0.7, max: 1, step: 0.01, value: st.ec, fmt: v => B.f(v, 2), onInput: v => { st.ec = v; upd(); } });
  const sT = B.ui.slider(lay.side, { label: 'Turbine efficiency', min: 0.7, max: 1, step: 0.01, value: st.et, fmt: v => B.f(v, 2), onInput: v => { st.et = v; upd(); } });
  const sP = B.ui.slider(lay.side, { label: 'Pressure ratio', min: 2, max: 60, step: 0.5, value: st.pr, fmt: v => B.f(v, 1), onInput: v => { st.pr = v; upd(); } });
  B.ui.toggle(lay.side, { label: 'Combustor pressure loss 4%', value: st.loss, onChange: v => { st.loss = v; upd(); } });
  const ro = B.readouts(lay.side);
  const r = {
    eta: B.ui.readout(ro, { label: 'Thermal efficiency', unit: '%', big: true }),
    net: B.ui.readout(ro, { label: 'Net work', unit: 'kJ/kg', big: true }),
    wc: B.ui.readout(ro, { label: 'Compressor work', unit: 'kJ/kg' }), wt: B.ui.readout(ro, { label: 'Turbine work', unit: 'kJ/kg' }),
    q: B.ui.readout(ro, { label: 'Heat in', unit: 'kJ/kg' }),
    dsC: B.ui.readout(ro, { label: 'Entropy made: compressor', unit: 'J/kg·K' }), dsB: B.ui.readout(ro, { label: 'combustor (pressure loss)', unit: 'J/kg·K' }), dsT: B.ui.readout(ro, { label: 'turbine', unit: 'J/kg·K' })
  };
  const note = B.liveNote(lay.side, 't2-note');
  function upd() {
    cy = tsCycle(st); sP.set(st.pr, true); sC.set(st.ec, true); sT.set(st.et, true);
    r.eta.set(B.f(cy.eta * 100, 1), cy.wnet <= 0 ? 'warn' : null); r.net.set(B.f(cy.wnet / 1000, 0), cy.wnet <= 0 ? 'warn' : null);
    r.wc.set(B.f(cy.wc / 1000, 0)); r.wt.set(B.f(cy.wt / 1000, 0)); r.q.set(B.f(cy.q / 1000, 0));
    r.dsC.set(B.f(cy.dsC, 1)); r.dsB.set(B.f(cy.dsB, 1)); r.dsT.set(B.f(cy.dsT, 1));
    note.set(cy.wnet <= 0 ? 'The turbine can no longer even drive the compressor. With poor components, a tall thin loop has no area left: no net work.' : cy.T3 - cy.T2 < 150 ? 'The compressor delivers air almost as hot as the turbine can take: barely any room left to add heat.' : '', 'warn');
    chart.redraw();
  }
  upd();
  if (ctx.onTheme) ctx.onTheme(() => chart.redraw());
  return { unmount() { chart.destroy(); }, resize() { chart.redraw(); } };
}

/* ---------- copy ---------- */
const hook = html`<p class="hookline">Leave a hot coffee on the desk and it cools to room temperature, every time.</p>
<p>In the whole history of the universe no cup has ever warmed itself back up by cooling the room, even though energy would be perfectly conserved if it did.</p>`;

const intuition = html`
<p>The first law is an accountant: it counts energy and does not care which way anything goes. The second law is the one-way sign. It says energy has <strong>quality</strong>. Energy concentrated in a hot gas or a spinning shaft can do work. The same energy spread thinly through lukewarm air cannot. Left alone, energy always spreads out.</p>
<p><dfn data-term title="The score of how spread out energy has become. It never falls in anything left to itself.">Entropy</dfn> is the score of how spread out the energy has become. Three rules cover almost everything in this course:</p>
<ol class="t2-rules">
<li>In anything left to itself, entropy never goes down.</li>
<li>A perfect, frictionless, infinitely gentle process leaves it unchanged. We call that process <dfn data-term title="A process that could run backwards with nothing left changed anywhere.">reversible</dfn>, or for a flow, <dfn data-term title="At constant entropy: no heat crossing and no friction.">isentropic</dfn>.</li>
<li>Every real process pushes it up, and each rise is work you could have had and did not get.</li>
</ol>
<div class="like"><p>A room never tidies itself. Mess spreads on its own; tidying takes effort from outside. Entropy keeps the score.</p></div>
<p>What makes entropy inside an engine? Friction in the thin layers of air on every surface. Fast and slow streams mixing. Heat crossing a big temperature gap. Shock waves. Leaks over blade tips. And the flame itself.</p>
<div data-predict="t2-p1"></div>
<div data-widget="t2-blocks"></div>
<div class="surprise"><p>A compressor heats air from 15 °C to about 600 °C, and a perfect one would do nearly all of that with <strong>zero</strong> entropy rise. Getting hot is not a loss. Getting <em>hotter than the perfect machine would</em> is the loss. For our engine the perfect exit temperature is 827 K and the real one is 900 K; only those extra 73 K are the fingerprint of imperfection.</p></div>
<p class="keyidea">On a temperature-entropy chart, a perfect compressor or turbine moves straight up or down. Every real one leans to the right. How far it leans is how much work it wasted.</p>`;

const engine = html`
<ul class="t2-list">
<li><strong>Efficiencies are entropy in disguise.</strong> A modern compressor has an isentropic efficiency of about 0.88 to 0.92, a turbine about 0.90 to 0.93. Each is the ratio of ideal to real work (or real to ideal for a turbine), and each is less than one only because entropy was made.</li>
<li><strong>Total pressure is the workshop's entropy meter.</strong> In a duct with no work and no heat, entropy made and total pressure lost are the same thing: \( \Delta s = -R \ln(p_{02}/p_{01}) \). The combustor's 4% pressure loss is 11.7 J/kg·K. An inlet that loses 1% makes 2.9 J/kg·K.</li>
<li><strong>Why the engine runs so hot and so squeezed.</strong> Carnot's limit says no engine working between a hot temperature and a cold one can beat \(1 - T_\text{cold}/T_\text{hot}\). Every decade of engine development has pushed turbine temperature and pressure ratio up to stretch that limit.</li>
</ul>
<dl class="engine-facts">
<dt>Compressor isentropic efficiency</dt><dd><span class="num">about 0.88 to 0.92</span></dd>
<dt>Turbine isentropic efficiency</dt><dd><span class="num">about 0.90 to 0.93</span></dd>
<dt>Entropy made by a 4% combustor pressure loss</dt><dd><span class="num">11.7 J/kg·K</span></dd>
<dt>Carnot ceiling between 1,873 K and 288 K</dt><dd><span class="num">85%</span></dd>
</dl>`;

const maths = html`
<div class="step"><p class="before">Entropy is defined by how much heat a perfect (reversible) process would need, weighted by the temperature it arrives at.</p><div class="eq">\[ \begin{gathered} ds = \frac{\delta q_\text{rev}}{T} \\ \Delta S_\text{isolated} \ge 0 \end{gathered} \]</div><p class="after">A joule of heat arriving at low temperature raises entropy more than a joule arriving hot. That is why heat falling down a temperature gap makes entropy.</p></div>
<div class="step"><p class="before">Combine this with the first law for an ideal gas and integrate between two states.</p><div class="eq">\[ s_2 - s_1 = c_p \ln\frac{T_2}{T_1} - R \ln\frac{p_2}{p_1} \]</div><p class="after">Heating raises entropy; squeezing lowers it. In a perfect compressor the two cancel exactly.</p></div>
<div class="step"><p class="before">Set the change to zero.</p><div class="eq">\[ \frac{T_2}{T_1} = \left(\frac{p_2}{p_1}\right)^{(\gamma-1)/\gamma} \]</div><p class="after">The pump formula from <a data-go="t1">t1</a> again. "No heat, no friction" and "constant entropy" are the same statement.</p></div>
<div class="step"><p class="before">Score a real machine against the perfect one between the same pressures.</p><div class="eq">\[ \begin{gathered} \eta_c = \frac{h_{02s} - h_{01}}{h_{02} - h_{01}} \\ \eta_t = \frac{h_{03} - h_{04}}{h_{03} - h_{04s}} \end{gathered} \]</div><p class="after">Subscript s is the isentropic end state. A compressor needs more work than ideal; a turbine gives less.</p></div>
<div class="step"><p class="before">Turn entropy into money. \(T_0\) is the temperature of the surroundings.</p><div class="eq">\[ W_\text{lost} = T_0\, S_\text{gen} \]</div><p class="after">The Gouy-Stodola theorem: every unit of entropy made costs \(T_0\) units of work, forever.</p></div>
<div class="step"><p class="before">The ceiling for any heat engine.</p><div class="eq">\[ \eta_\text{Carnot} = 1 - \frac{T_\text{cold}}{T_\text{hot}} \]</div><p class="after">Between 1,873 K and 288 K the ceiling is 85%. Real engines reach about half of that as shaft or jet power.</p></div>
<div class="worked"><p class="worked-t">Worked example: how much did the compressor waste?</p><p>Same compressor as <a data-go="t1">t1</a>: 288.15 K to 900.1 K at 40:1.</p>
<details><summary>Show the working</summary><div class="eq">\[ \Delta s = 1005 \ln\frac{900.1}{288.15} - 287 \ln 40 = 1144.8 - 1058.7 \]</div><p class="answer">86 J/kg·K; lost work T₀Δs = 288.15 × 86.1 = 24.8 kJ/kg</p><p data-lv="4"><em>Graduate note:</em> the compressor took 73.8 kJ/kg more than the ideal one, yet only 24.8 kJ/kg counts as lost. The rest left as extra-hot air, which the rest of the cycle can still partly use.</p></details></div>
<div class="worked"><p class="worked-t">Worked example: two blocks</p><p>1,000 J of heat flows from a block at 600 K to one at 300 K.</p>
<details><summary>Show the working</summary><div class="eq">\[ \begin{gathered} S_\text{gen} = 1000 \left(\frac{1}{300} - \frac{1}{600}\right) = 1.67\ \text{J/K} \\ W_\text{lost} = 300 \times 1.67 \end{gathered} \]</div><p class="answer">500 J lost</p><p>which is exactly the work a perfect engine placed between the blocks would have produced, \(1000 \times (1 - 300/600)\).</p></details></div>`;

const tryit = html`<p>Now the whole engine. Drag the two orange handles: point 2 up or down sets the pressure ratio, point 3 sets the turbine entry temperature. Then make the components imperfect and watch the hatched lost work appear under the ambient line.</p>
<div data-widget="t2-ts"></div>`;

const deeper = html`
<ul class="t2-list">
<li data-lv="3"><dfn data-term title="The efficiency of an infinitesimally small compression or expansion step; it does not depend on the overall pressure ratio.">Polytropic</dfn> (small-stage) efficiency removes the pressure-ratio dependence of isentropic efficiency; it is the fair way to compare a fan with a 40:1 compressor (see <a data-tree="c5">c5</a>).</li>
<li data-lv="4">Why only a third of the extra compressor work was "lost": entropy made at high temperature costs less, because the later stages of the cycle can recover part of it (the reheat effect). <a data-go="t13">t13</a> makes this exact with exergy.</li>
<li data-lv="4">Local entropy production in a viscous, conducting flow: \( \dot S''' = \Phi/T + k\,|\nabla T|^2/T^2 \). The first term is friction, the second is heat crossing a temperature gradient. Denton builds a whole theory of turbomachinery loss on it.</li>
<li data-lv="4">Boltzmann: \(S = k_B \ln W\), where W counts the microscopic arrangements. Entropy rises because there are overwhelmingly more spread-out arrangements than tidy ones.</li>
</ul>
<ul class="refs">
<li>Y. A. Çengel and M. A. Boles, <i>Thermodynamics: An Engineering Approach</i>, McGraw-Hill, ch. 6 and 7. <span>Entropy, isentropic efficiencies and the T-s chart, gently.</span></li>
<li>J. D. Denton, "Loss mechanisms in turbomachines", <i>ASME Journal of Turbomachinery</i> 115, 1993, 621-656. <span>Read the first six pages now; the rest after chapter 2.</span></li>
<li>E. M. Greitzer, C. S. Tan and M. B. Graf, <i>Internal Flow: Concepts and Applications</i>, Cambridge University Press, 2004, ch. 5. <span>Loss, entropy and mixing in internal flows.</span></li>
<li>A. Bejan, <i>Advanced Engineering Thermodynamics</i>, Wiley, ch. 2 and 3. <span>The second law, done properly, with entropy generation at its centre.</span></li>
<li>N. A. Cumpsty, <i>Compressor Aerodynamics</i>, Longman, 1989 (Krieger reprint 2004), ch. 1. <span>The efficiency definitions engine designers actually use.</span></li>
</ul>`;

TF.registerConcept({
  id: 't2', chapter: 1, level: 2,
  title: 'Second law & entropy', short: 'Entropy',
  oneLine: 'Energy has quality: left alone it spreads out, and every real process wastes some of its ability to do work.',
  analogy: 'A room never tidies itself. Mess spreads on its own; tidying takes effort from outside.',
  everyday: { felt: 'Hot coffee always cools; a room never tidies itself', know: 'Some changes only run one way' },
  minutes: 45, prereqs: ['t1'], uses: ['t13', 'c5'],
  exercise: [{ file: '07-exergy-audit.ipynb', title: 'Exergy audit: the loss waterfall, then with variable properties', minutes: 75 }],
  stage: {
    scene: 'piston', pose: 'threeQuarter', params: { V: 1, T: 293, insulated: false },
    controls: [{ key: 'V', label: 'Squeeze', min: 0.15, max: 1, step: 0.01, value: 1, fmt: v => Math.round(v * 100) + '% volume' }]
  },
  beats: {
    engine: { scene: 'engine', pose: 'engine', params: { focus: 'all', stations: true } },
    maths: { pose: 'side' },
    deeper: { pose: 'calm', speed: 0.5 }, quiz: { pose: 'calm', speed: 0.5 }
  },
  sections: { hook, intuition, engine, maths, tryit, deeper },
  predicts: {
    't2-p1': {
      prompt: 'Two identical metal blocks, one at 600 K and one at 300 K, are pressed together. Where do they end up?',
      options: [
        { t: 'Both at 450 K', ok: true, why: 'Energy is conserved and shared equally. Now watch what happened to the entropy.' },
        { t: 'Both at 300 K', why: 'That would lose energy.' },
        { t: 'They stay as they are', why: 'Heat always flows from hot to cold when it can.' }
      ],
      gate: 't2-blocks'
    }
  },
  quiz: [
    { q: 'Which of these never happens on its own?', lv: 1,
      options: [
        { t: "All of a moving object's energy turning into heat by friction", why: 'That happens every time you brake.' },
        { t: 'Heat flowing from a hot thing to a cold thing', why: 'That is the normal direction.' },
        { t: 'Heat flowing from a cold thing to a hot thing, with nothing else changing', ok: true, why: 'Energy would be conserved, but entropy would fall. A fridge manages it only by doing work and dumping even more heat out of the back.' }
      ] },
    { q: 'A perfect (isentropic) compressor heats air from 288 K to 827 K. Its entropy change is:', lv: 2,
      options: [
        { t: 'large and positive, because it got hot', why: 'Heating alone would raise it, but the pressure rise lowers it by exactly as much.' },
        { t: 'zero', ok: true, why: 'That is what isentropic means.' },
        { t: 'negative, because it was squeezed', why: 'Squeezing alone would lower it, but the temperature rise cancels that.' }
      ] },
    { q: "An insulated duct with no moving parts loses 5% of the flow's total pressure. How much entropy is made, in J/kg·K? (R = 287)", lv: 2,
      numeric: { answer: 14.7, tol: 0.44, unit: 'J/kg·K' }, why: 'Δs = −287 ln 0.95 = 14.7 J/kg·K.' },
    { q: 'A process in an engine makes 50 J/kg·K of entropy. The surroundings are at 300 K. How much work is lost per kilogram, in kJ?', lv: 3,
      numeric: { answer: 15, tol: 0.3, unit: 'kJ' }, why: 'T₀ S_gen = 300 × 50 J = 15 kJ.' },
    { q: 'On a T-s chart, a real turbine expansion ends, compared with the ideal one to the same exit pressure:', lv: 3,
      options: [
        { t: 'cooler and to the left', why: 'Entropy cannot fall in an insulated machine.' },
        { t: 'at the same point', why: 'Only if it were perfect.' },
        { t: 'hotter and to the right', ok: true, why: 'Less work came out, so more energy is left in the gas, on the same isobar.' }
      ] }
  ],
  widgets: {
    't2-blocks': {
      title: 'The one-way street', lv: 2,
      notice: ['The energy bar shuffles colours but its length is frozen.', 'The total entropy only climbs.', 'The bigger the temperature gap, the more work is thrown away by simply letting them touch.', 'With the perfect engine, total entropy stays flat and the blocks end colder.'],
      mount: mountBlocks
    },
    't2-ts': {
      title: 'Draw the engine on a T-s chart', lv: 2,
      notice: ['Ideal legs are vertical; lower efficiency leans them right.', 'The hatched rectangles under the ambient line are the lost work, T₀ times entropy made.', 'Raise the pressure ratio: the loop grows tall and thin, and with poor components the net work collapses to nothing.'],
      mount: mountTS
    }
  },
  selfTest() {
    const a = tsCycle({ pr: 40, T3: 1600, ec: 1, et: 1, loss: false }), b = tsCycle({ pr: 40, T3: 1600, ec: 0.88, et: 0.9 });
    return [
      { name: 't2 T-s ideal PR 40 efficiency', got: a.eta, want: 0.6515, tol: 1e-3 },
      { name: 't2 compressor T2 at 0.88', got: b.T2, want: 900.1, tol: 5e-4 },
      { name: 't2 compressor entropy made', got: b.dsC, want: 86.06, tol: 2e-3 },
      { name: 't2 blocks reversible final K', got: Math.sqrt(600 * 300), want: 424.26, tol: 1e-4 },
      { name: 't2 blocks contact S_gen J/K', got: 1000 * Math.log(450 * 450 / (600 * 300)), want: 117.78, tol: 1e-3 },
      { name: 't2 combustor 4% loss J/kg K', got: -287 * Math.log(0.96), want: 11.72, tol: 2e-3 }
    ];
  }
});
