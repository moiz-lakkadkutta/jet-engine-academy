/* t5 · Control-volume conservation laws  (Builder B)  · spec 7.5 */
const html = TF.html || String.raw;
const B = TF.B;

/* Rolls-Royce, The Jet Engine: thrust distribution of a single-shaft turbojet on a static test, converted to SI.
   [name, short, exit area m2, pressure above ambient kPa, velocity m/s] */
const MDOT = 69.4;
const ROWS = [
  ['Compressor', 'Comp.', 0.1174, 648.1, 123.7],
  ['Diffuser', 'Diff.', 0.1323, 655.0, 112.2],
  ['Combustion chamber', 'Comb.', 0.3742, 641.2, 94.2],
  ['Turbine', 'Turb.', 0.3097, 144.8, 270.7],
  ['Jet pipe', 'Pipe', 0.4200, 144.8, 196.0],
  ['Propelling nozzle', 'Nozzle', 0.2142, 41.4, 584.3]
];
/* stream thrust I = (p - pa) A + mdot V at each station, kN. Station 0 is the intake face of a static engine: I = 0. */
const STN = [{ name: 'Intake', I: 0, pA: 0, mV: 0 }].concat(ROWS.map(r => ({ name: r[0], short: r[1], A: r[2], dp: r[3], V: r[4], pA: r[3] * r[2], mV: MDOT * r[4] / 1000, I: r[3] * r[2] + MDOT * r[4] / 1000 })));
const FORCE = ROWS.map((r, i) => STN[i + 1].I - STN[i].I);
TF.b.t5 = { STN, FORCE };

function mountBox(el, ctx) {
  el.classList.add('t5-w');
  const st = { a: 0, b: 6 };
  const lay = B.layout(el, 'stack');
  const geo = { xs: [], cy: 0, sy: 1, l: 0, r: 0 };
  // gas-path half-heights at each station (from the areas), and illustrative temperatures for the tint
  const HH = [0.62, Math.sqrt(0.1174 / 0.42), Math.sqrt(0.1323 / 0.42), Math.sqrt(0.3742 / 0.42), Math.sqrt(0.3097 / 0.42), 1.0, Math.sqrt(0.2142 / 0.42)];
  const TT = [288, 560, 565, 1150, 870, 870, 860];
  const XS = [0, 0.26, 0.36, 0.58, 0.68, 0.88, 1.0];   // station positions along the engine (fraction)
  const cv = B.canvas(lay.fig, { height: w => B.clamp(Math.round(w * 0.46) + 68, 318, 398), label: 'A single-shaft turbojet drawn in section with a control volume box you can move.', draw });
  function draw(c, w, h, th) {
    const narrow = w < 520;
    geo.l = 24; geo.r = w - 24; geo.sy = Math.min(h * 0.3, 92, (h - 130) / 2); geo.cy = geo.sy + 70;
    geo.xs = XS.map(f => geo.l + f * (geo.r - geo.l));
    const hx = x => { let i = 0; while (i < XS.length - 2 && x > XS[i + 1]) i++; const u = (x - XS[i]) / (XS[i + 1] - XS[i]); return [HH[i] + (HH[i + 1] - HH[i]) * (0.5 - 0.5 * Math.cos(Math.PI * B.clamp(u, 0, 1))), TT[i] + (TT[i + 1] - TT[i]) * u]; };
    const X = f => geo.l + f * (geo.r - geo.l);
    // gas path, tinted by temperature
    for (let i = 0; i < 120; i++) {
      const f0 = i / 120, f1 = (i + 1) / 120, [h0, T0] = hx(f0), [h1] = hx(f1);
      c.fillStyle = B.ramp(T0, th.dark ? 0.55 : 0.5);
      c.beginPath(); c.moveTo(X(f0), geo.cy - h0 * geo.sy); c.lineTo(X(f1), geo.cy - h1 * geo.sy); c.lineTo(X(f1), geo.cy + h1 * geo.sy); c.lineTo(X(f0), geo.cy + h0 * geo.sy); c.closePath(); c.fill();
    }
    // casing and shaft
    c.strokeStyle = th.metal; c.lineWidth = 4; [1, -1].forEach(sg => { c.beginPath(); for (let i = 0; i <= 120; i++) { const f = i / 120; c.lineTo(X(f), geo.cy - sg * hx(f)[0] * geo.sy); } c.stroke(); });
    c.fillStyle = B.alpha(th.metal, 0.7); c.fillRect(X(0.04), geo.cy - 5, X(0.66) - X(0.04), 10);
    // compressor and turbine blades (ticks)
    c.strokeStyle = B.alpha(th.metal, 0.9); c.lineWidth = 2;
    for (let f = 0.05; f < 0.25; f += 0.028) { const hh = hx(f)[0] * geo.sy; c.beginPath(); c.moveTo(X(f), geo.cy - hh + 3); c.lineTo(X(f), geo.cy - 6); c.moveTo(X(f), geo.cy + 6); c.lineTo(X(f), geo.cy + hh - 3); c.stroke(); }
    for (let f = 0.6; f < 0.67; f += 0.03) { const hh = hx(f)[0] * geo.sy; c.beginPath(); c.moveTo(X(f), geo.cy - hh + 3); c.lineTo(X(f), geo.cy - 6); c.moveTo(X(f), geo.cy + 6); c.lineTo(X(f), geo.cy + hh - 3); c.stroke(); }
    // combustor can outline
    c.strokeStyle = B.alpha(th.metal, 0.8); c.lineWidth = 1.5; [1, -1].forEach(sg => { c.beginPath(); c.ellipse(X(0.47), geo.cy - sg * 0.5 * geo.sy, X(0.09) - X(0), 0.17 * geo.sy, 0, 0, 2 * Math.PI); c.stroke(); });
    // station lines + labels
    geo.xs.forEach((x, i) => {
      c.save(); c.setLineDash([3, 4]); c.strokeStyle = B.alpha(th.ink, 0.35); c.lineWidth = 1; c.beginPath(); c.moveTo(x, geo.cy - geo.sy - 18); c.lineTo(x, geo.cy + geo.sy + 6); c.stroke(); c.restore();
      B.text(c, th, String(i), x, geo.cy + geo.sy + 18, { align: 'center', mono: true, color: th.ink3 });
    });
    // the control volume
    const xa = geo.xs[st.a], xb = geo.xs[st.b], top = geo.cy - geo.sy - 26, bot = geo.cy + geo.sy + 30;
    c.save(); c.strokeStyle = th.accent; c.lineWidth = 2.5; c.setLineDash([9, 5]); c.strokeRect(xa, top, xb - xa, bot - top); c.restore();
    c.fillStyle = B.alpha(th.accent, 0.05); c.fillRect(xa, top, xb - xa, bot - top);
    // stream-thrust arrows on the faces (pointing downstream, length proportional to I)
    const sc = Math.min(60, (geo.r - geo.l) * 0.1) / 250;
    const face = (i, x, right) => {
      // both arrows point downstream and sit just inside the box; front face on the upper row, back face on the lower
      const I = STN[i].I, y = right ? top - 12 : top - 32, L = I * sc, halo = B.alpha(th.surface, 0.8);
      if (I < 0.05) { B.text(c, th, 'I = 0', right ? x - 6 : x + 6, y, { align: right ? 'right' : 'left', mono: true, color: th.ink2, halo }); return; }
      if (right) { B.arrow(c, x - L, y, x, y, { color: th.ink, width: 2.5 }); B.text(c, th, `I ${B.f(I, 1)}`, x - L - 6, y, { align: 'right', mono: true, color: th.ink, halo }); }
      else { B.arrow(c, x, y, x + L, y, { color: th.ink, width: 2.5 }); B.text(c, th, `I ${B.f(I, 1)}`, x + L + 6, y, { align: 'left', mono: true, color: th.ink, halo }); }
    };
    face(st.a, xa, false); face(st.b, xb, true);
    // net force on the metal inside the box
    const F = STN[st.b].I - STN[st.a].I, mid = (xa + xb) / 2, L = Math.max(14, Math.min(Math.abs(F) * sc * 1.2, (xb - xa) / 2 + 40));
    const col = F >= 0 ? th.accent : th.cold;
    B.arrow(c, F >= 0 ? mid + L / 2 : mid - L / 2, bot - 12, F >= 0 ? mid - L / 2 : mid + L / 2, bot - 12, { color: col, width: 5, head: 13 });
    const txt = `${B.f(Math.abs(F), 1)} kN ${F >= 0 ? 'forwards' : 'backwards'}`;
    B.text(c, th, txt, B.clamp(mid, B.tw(c, th, txt, { weight: 600 }) / 2 + 2, w - B.tw(c, th, txt, { weight: 600 }) / 2 - 2), bot + 10, { align: 'center', weight: 600, color: F >= 0 ? th.accentText : th.cold });
    B.text(c, th, narrow ? 'flow →' : 'flow →   (forwards is ←)', geo.l, h - 10, { color: th.ink3 });
    hA.place(); hB.place();
  }
  const mkH = k => B.handle(cv.wrap, {
    label: k === 'a' ? 'Front face of the box: drag sideways to a station' : 'Back face of the box: drag sideways to a station',
    get: () => [geo.xs[st[k]] || 0, geo.cy],
    drag: px => { let best = 0, d = 1e9; geo.xs.forEach((x, i) => { if (Math.abs(x - px) < d) { d = Math.abs(x - px); best = i; } }); setFace(k, best); },
    key: (dx, dy) => setFace(k, st[k] + (dx || dy)),
    text: () => `station ${st[k]}, ${STN[st[k]].name}`
  });
  const hA = mkH('a'), hB = mkH('b');
  hA.el.classList.add('t5-face'); hB.el.classList.add('t5-face');
  function setFace(k, i) { i = B.clamp(i, 0, 6); if (k === 'a') st.a = Math.min(i, st.b - 1); else st.b = Math.max(i, st.a + 1); st.a = B.clamp(st.a, 0, 5); st.b = B.clamp(st.b, 1, 6); upd(); }

  /* waterfall of component forces */
  const wf = B.canvas(lay.fig, { height: w => B.clamp(Math.round(w * 0.36), 220, 260), label: 'Waterfall of the force on each component, adding up to the thrust.', draw: (c, w, h, th) => {
    const narrow = w < 560, l = 50, r = w - 8, t = 22, b = h - (narrow ? 44 : 30), n = FORCE.length + 1, bw = (r - l) / n;
    const Y = v => b - v / 280 * (b - t);
    c.strokeStyle = th.grid; [0, 100, 200].forEach(v => { c.beginPath(); c.moveTo(l, Y(v)); c.lineTo(r, Y(v)); c.stroke(); B.text(c, th, String(v), l - 6, Y(v), { align: 'right', mono: true, color: th.ink3 }); });
    B.text(c, th, 'kN', 4, t - 8, { color: th.ink3 });
    let run = 0;
    FORCE.forEach((F, i) => {
      const inside = i >= st.a && i < st.b, y0 = Y(run), y1 = Y(run + F), x = l + i * bw + 4;
      c.fillStyle = F >= 0 ? th.accent : th.cold; c.globalAlpha = inside ? 1 : 0.28; c.fillRect(x, Math.min(y0, y1), bw - 8, Math.abs(y1 - y0)); c.globalAlpha = 1;
      if (i < FORCE.length - 1) { c.strokeStyle = B.alpha(th.ink, 0.35); c.beginPath(); c.moveTo(x + bw - 8, y1); c.lineTo(x + bw + 4, y1); c.stroke(); }
      const lab = (F >= 0 ? '+' : '−') + B.f(Math.abs(F), narrow ? 0 : 1);
      B.text(c, th, lab, x + (bw - 8) / 2, Math.min(y0, y1) - 9, { align: 'center', mono: true, color: inside ? th.ink : th.ink3 });
      const nm = narrow ? ROWS[i][1] : ROWS[i][0].replace('Combustion chamber', 'Combustor').replace('Propelling nozzle', 'Nozzle');
      if (narrow) { c.save(); c.translate(x + (bw - 8) / 2, b + 8); c.rotate(-0.5); B.text(c, th, nm, 0, 0, { align: 'right', color: inside ? th.ink2 : th.ink3 }); c.restore(); }
      else B.text(c, th, nm, x + (bw - 8) / 2, b + 14, { align: 'center', color: inside ? th.ink2 : th.ink3 });
      run += F;
    });
    const x = l + FORCE.length * bw + 4; c.fillStyle = th.ink; c.fillRect(x, Y(run), bw - 8, b - Y(run));
    B.text(c, th, B.f(run, 1), x + (bw - 8) / 2, Y(run) - 9, { align: 'center', mono: true, weight: 600, color: th.ink });
    if (narrow) { c.save(); c.translate(x + (bw - 8) / 2, b + 8); c.rotate(-0.5); B.text(c, th, 'Thrust', 0, 0, { align: 'right', color: th.ink, weight: 600 }); c.restore(); }
    else B.text(c, th, 'Thrust', x + (bw - 8) / 2, b + 14, { align: 'center', weight: 600, color: th.ink });
  } });

  const chips = B.el('div', { class: 't5-chips', role: 'group', 'aria-label': 'Put the box round' }); lay.side.appendChild(chips);
  B.ui.button(chips, { label: 'Whole engine', kind: 'outline', onClick: () => { st.a = 0; st.b = 6; upd(); } });
  ROWS.forEach((r, i) => B.ui.button(chips, { label: r[0].replace('Combustion chamber', 'Combustor').replace('Propelling nozzle', 'Nozzle'), kind: 'outline', onClick: () => { st.a = i; st.b = i + 1; upd(); } }));
  const ro = B.readouts(lay.side);
  const r = {
    F: B.ui.readout(ro, { label: 'Force on the metal in the box', unit: 'kN', big: true }),
    m: B.ui.readout(ro, { label: 'Mass flow, in = out', unit: 'kg/s' }),
    a: B.ui.readout(ro, { label: 'Front face: ṁV + (p − pₐ)A', unit: 'kN' }),
    b: B.ui.readout(ro, { label: 'Back face: ṁV + (p − pₐ)A', unit: 'kN' })
  };
  const note = B.liveNote(lay.side, 't5-note');
  function upd() {
    const F = STN[st.b].I - STN[st.a].I, A = STN[st.a], Bb = STN[st.b];
    r.F.set(`${F >= 0 ? '+' : '−'}${B.f(Math.abs(F), 1)}`, F >= 0 ? 'good' : 'warn');
    r.m.set(B.f(MDOT, 1));
    r.a.set(`${B.f(A.mV, 1)} + ${B.f(A.pA, 1)} = ${B.f(A.I, 1)}`); r.b.set(`${B.f(Bb.mV, 1)} + ${B.f(Bb.pA, 1)} = ${B.f(Bb.I, 1)}`);
    const fwd = FORCE.slice(st.a, st.b).filter(x => x > 0).reduce((s, x) => s + x, 0), back = FORCE.slice(st.a, st.b).filter(x => x < 0).reduce((s, x) => s + x, 0);
    note.set(st.a === 0 && st.b === 6 ? `Forwards ${B.f(fwd, 1)} kN, backwards ${B.f(-back, 1)} kN: thrust ${B.f(F, 1)} kN. The box needed only the last row.`
      : st.b - st.a === 1 && F < 0 ? `The ${STN[st.b].name.toLowerCase()} is pushed backwards: stream thrust falls across it.` : `The forces inside add up to the difference in I across the box: ${B.f(Bb.I, 1)} − ${B.f(A.I, 1)}.`);
    cv.redraw(); wf.redraw();
  }
  upd();
  if (ctx.onTheme) ctx.onTheme(() => { cv.redraw(); wf.redraw(); });
  return { unmount() { cv.destroy(); wf.destroy(); }, resize() { cv.redraw(); wf.redraw(); } };
}

/* ---------- widget: same thrust, two ways ---------- */
function mountJet(el, ctx) {
  el.classList.add('t5-w');
  const st = { m: 400, Vj: 600, V0: 0, hold: false, F: 0 };
  const lay = B.layout(el, 'split');
  let phase = 0;
  const cv = B.canvas(lay.fig, { height: w => B.clamp(Math.round(w * 0.66), 270, 340), label: 'An engine pod seen from the side: air streams in at flight speed and out at jet speed; the stream is as wide as the mass flow. Below, two bars split the power: what pushes the aircraft and what is left stirring the air.', draw: (c, w, h, th) => {
    const top = h * 0.6, cy = top * 0.5, px = w * 0.3, pw = w * 0.24;
    const ph = B.clamp(26 + Math.sqrt(st.m) * 2.1, 30, top - 34);          // pod height: a bigger mass flow needs a bigger mouth
    const jh = ph * 0.72, lanes = B.clamp(Math.round(jh / 11), 2, 7);
    const dv = st.Vj - st.V0, Pw = 0.5 * st.m * dv * dv / 1e6, Pu = st.m * dv * st.V0 / 1e6;
    // wake glow: how much energy is left stirring the air
    const glow = B.clamp(Pw / 150, 0.08, 0.85), g = c.createLinearGradient(px + pw, 0, w, 0);
    g.addColorStop(0, B.alpha(th.accent, 0.32 * glow)); g.addColorStop(1, B.alpha(th.accent, 0));
    c.fillStyle = g; c.beginPath(); c.moveTo(px + pw, cy - jh / 2); c.lineTo(w, cy - jh / 2 - 18); c.lineTo(w, cy + jh / 2 + 18); c.lineTo(px + pw, cy + jh / 2); c.closePath(); c.fill();
    // streaks: in at flight speed, out at jet speed (drawn in the engine's frame)
    const streak = (x0, x1, v, col, len) => {
      if (v < 1) return; c.strokeStyle = col; c.lineWidth = 2.2; c.lineCap = 'round';
      const gap = 46, off = (phase * v * 0.22) % gap;
      for (let k = 0; k < lanes; k++) {
        const y = cy - jh / 2 + (k + 0.5) * jh / lanes, sh = (k % 2) * gap / 2;
        for (let x = x0 - gap + off + sh; x < x1; x += gap) { const a = Math.max(x, x0), b = Math.min(x + len, x1); if (b > a) { c.beginPath(); c.moveTo(a, y); c.lineTo(b, y); c.stroke(); } }
      }
    };
    streak(0, px - 2, st.V0, B.alpha(th.cold, 0.75), B.clamp(st.V0 / 12, 4, 26));
    streak(px + pw + 2, w, st.Vj, B.alpha(th.accent, 0.9), B.clamp(st.Vj / 30, 6, 34));
    // pod
    c.fillStyle = th.metal; B.rr(c, px, cy - ph / 2, pw, ph, Math.min(ph / 2.4, 30)); c.fill();
    c.fillStyle = B.alpha(th.surface, 0.25); B.rr(c, px + 6, cy - ph / 2 + 5, pw - 12, ph * 0.28, 8); c.fill();
    const halo = B.alpha(th.surface, 0.85);
    B.text(c, th, `${B.f(st.m, 0)} kg/s`, px + pw / 2, cy, { align: 'center', mono: true, weight: 600, color: '#ffffff' });
    B.text(c, th, `jet ${B.f(st.Vj, 0)} m/s`, Math.min(w - 4, px + pw + 12), cy - jh / 2 - 14, { mono: true, color: th.accentText, halo });
    B.text(c, th, st.V0 > 1 ? `air ${B.f(st.V0, 0)} m/s` : 'air at rest', 4, cy - jh / 2 - 14, { mono: true, color: th.cold, halo });
    // power split
    const bl = 4, br = w - 4, bw = br - bl, y1 = top + 26, y2 = top + 26 + 40, tot = Math.max(1e-6, Pu + Pw);
    B.text(c, th, 'Where the jet’s power goes', bl, top + 6, { weight: 600, color: th.ink });
    const fu = dv > 0 ? Pu / tot : 0;
    c.fillStyle = th.cold; c.fillRect(bl, y1, bw * fu, 16); c.fillStyle = th.accent; c.fillRect(bl + bw * fu, y1, bw * (1 - fu), 16);
    const lu = `pushes the aircraft ${B.f(Pu, 0)} MW`, lw = `left in the wake ${B.f(Pw, 0)} MW`;
    B.text(c, th, lu, bl, y1 + 34, { color: th.cold, weight: 600 });
    B.text(c, th, lw, br, y2 + 18, { color: th.accentText, weight: 600, align: 'right' });
  } });
  const stopAnim = B.run(ctx, dt => { phase += dt; cv.redraw(); });
  const sM = B.ui.slider(lay.side, { label: 'Mass flow', min: 50, max: 1500, step: 10, value: st.m, fmt: v => `${B.f(v, 0)} kg/s`, onInput: v => { st.m = v; if (st.hold) st.Vj = B.clamp(st.V0 + st.F * 1000 / st.m, 150, 1200); upd(); } });
  const sJ = B.ui.slider(lay.side, { label: 'Jet speed', min: 150, max: 1200, step: 5, value: st.Vj, fmt: v => `${B.f(v, 0)} m/s`, onInput: v => { st.Vj = v; if (st.hold && v > st.V0 + 1) st.m = B.clamp(st.F * 1000 / (st.Vj - st.V0), 50, 1500); upd(); } });
  const sV = B.ui.slider(lay.side, { label: 'Flight speed', min: 0, max: 300, step: 5, value: st.V0, fmt: v => `${B.f(v, 0)} m/s`, onInput: v => { st.V0 = v; upd(); } });
  B.ui.toggle(lay.side, { label: 'Hold thrust', value: false, onChange: v => { st.hold = v; st.F = st.m * (st.Vj - st.V0) / 1000; } });
  const ro = B.readouts(lay.side);
  const rF = B.ui.readout(ro, { label: 'Thrust', unit: 'kN', big: true }), rW = B.ui.readout(ro, { label: 'Power left in the wake', unit: 'MW', big: true }), rE = B.ui.readout(ro, { label: 'Propulsive efficiency', unit: '%' });
  function upd() {
    sM.set(st.m, true); sJ.set(st.Vj, true); sV.set(st.V0, true);
    const dv = st.Vj - st.V0, F = st.m * dv / 1000;
    rF.set(B.f(F, 0), F <= 0 ? 'warn' : null); rW.set(B.f(0.5 * st.m * dv * dv / 1e6, 1));
    rE.set(st.V0 > 1 && dv > 0 ? B.f(200 / (1 + st.Vj / st.V0), 0) : '0'); rE.label(st.V0 > 1 ? 'Propulsive efficiency' : 'Propulsive efficiency (standing still)');
    cv.redraw();
  }
  upd();
  if (ctx.onTheme) ctx.onTheme(() => cv.redraw());
  return { unmount() { stopAnim(); cv.destroy(); }, resize() { cv.redraw(); } };
}

/* ---------- copy ---------- */
const hook = html`<p class="hookline">A fire hose at full flow takes two firefighters to hold.</p>
<p>The water goes in slowly and comes out fast, so the nozzle must be pushing the water forwards. And so the water pushes the nozzle, and the firefighters, back.</p>`;

const intuition = html`
<p>Here is one of the most useful tricks in engineering. You do not need to know what goes on inside a machine. Draw an imaginary box around it, stand at the walls of the box, and count what crosses. The box is called a <dfn data-term title="An imaginary box drawn round a machine; you count what crosses its walls.">control volume</dfn>.</p>
<div class="like"><p>Counting people in and out of a shop doorway. You never look inside, yet you always know how many are in there, and whether the shop is filling or emptying.</p></div>
<p>Count three things:</p>
<ol class="t5-list">
<li><strong>Mass.</strong> In steady running, kilograms per second in equals kilograms per second out.</li>
<li><strong>Momentum.</strong> If the flow leaves with more momentum than it came in with, something inside the box pushed it. That push, and the equal push back on the machine, is the force.</li>
<li><strong>Energy.</strong> Heat in minus work out equals the rise in total enthalpy carried by the flow (<a data-go="t1">t1</a>).</li>
</ol>
<p>A jet engine has around thirty thousand parts. Its thrust comes from two numbers measured at the walls of the box: how much air per second, and how much faster it leaves than it arrived.</p>
<div data-predict="t5-p1"></div>
<div class="surprise"><p>The nozzle does not push the engine forwards. It pulls it back. In Rolls-Royce's classic worked example of a single-shaft turbojet, the compressor, diffuser, combustion chamber and jet pipe together push forwards with about 257 kN, while the turbine and the propelling nozzle pull backwards with about 208 kN. The 49 kN left over is the thrust on the test stand. A box drawn round the whole engine gets the same 49 kN from two numbers.</p></div>
<p class="keyidea">Draw a box, count what crosses its walls, and the forces inside take care of themselves.</p>`;

const engine = html`
<ul class="t5-list">
<li><strong>The thrust equation</strong> is nothing more than a box around the engine: thrust = mass flow × (jet speed − flight speed), plus a small pressure term if the jet leaves above ambient pressure.</li>
<li><strong>Our course engine on the runway</strong>: about 1,200 kg/s leaving at an average of about 300 m/s gives about 360 kN.</li>
<li><strong>At cruise</strong> the same engine swallows far less (the air is thin) and each kilogram arrives already doing 236 m/s, so it gains only about 100 to 350 m/s. Cruise thrust is a fraction of take-off thrust. That is not a fault; it is the box doing its sums.</li>
<li><strong>Every station number</strong> on an engine drawing (0, 2, 3, 4, 5, 9) is a wall of somebody's control volume.</li>
<li><strong>CFD</strong> (<a data-go="t12">t12</a>) is this same idea applied to millions of tiny boxes at once.</li>
</ul>
<dl class="engine-facts">
<dt>Take-off mass flow, our course engine</dt><dd><span class="num">about 1,200 kg/s</span></dd>
<dt>Average jet speed leaving</dt><dd><span class="num">about 300 m/s</span></dd>
<dt>Static thrust</dt><dd><span class="num">about 360 kN</span></dd>
<dt>Flight speed at cruise (Mach 0.8, 11 km)</dt><dd><span class="num">236 m/s</span></dd>
</dl>`;

const maths = html`
<div class="step"><p class="before">Mass in equals mass out, for steady flow through a box with one inlet and one outlet.</p><div class="eq">\[ \dot m = \rho_1 V_1 A_1 = \rho_2 V_2 A_2 \]</div><p class="after">Unlike in <a data-go="t4">t4</a>, density may now change.</p></div>
<div class="step"><p class="before">Newton's second law for the fluid in the box: the sum of forces on it equals momentum flow out minus momentum flow in.</p><div class="eq">\[ \sum F_x = \dot m\,(V_2 - V_1) \]</div><p class="after">The forces are pressure on the two open faces and whatever the walls and blades inside exert.</p></div>
<div class="step"><p class="before">Collect, at each face, the pressure force and the momentum flow into one number, using pressure measured above ambient.</p><div class="eq">\[ I = (p - p_a)\,A + \dot m V \]</div><p class="after">I is called <dfn data-term title="Pressure force plus momentum flow through a cross-section: I = (p − pₐ)A + ṁV.">stream thrust</dfn> or impulse function. The forward force on any piece of hardware is simply \( I_\text{out} - I_\text{in} \) across it.</p></div>
<div class="step"><p class="before">Put the box round the whole engine, flying at speed \(V_0\) through air at pressure \(p_a\).</p><div class="eq">\[ F = \dot m\,(V_e - V_0) + (p_e - p_a)\,A_e \]</div><p class="after">The thrust equation. Module 03 (<a data-tree="c1">c1</a>) starts from here.</p></div>
<div class="step"><p class="before">And energy, from <a data-go="t1">t1</a>.</p><div class="eq">\[ \dot Q - \dot W_s = \dot m\,(h_{02} - h_{01}) \]</div><p class="after">Three counts, three equations. Everything else in this module is these three plus the gas law and the second law.</p></div>
<div class="worked"><p class="worked-t">Worked example: the nozzle pulls backwards</p><p>Rolls-Royce's turbojet, 69.4 kg/s. Jet pipe exit: area 0.420 m², 144.8 kPa above ambient, 196 m/s. Nozzle exit: 0.2142 m², 41.4 kPa above ambient, 584 m/s. What force does the gas put on the nozzle?</p>
<details><summary>Show the working</summary><div class="eq">\[ I_\text{in} = 144.8\times10^3 \times 0.420 + 69.4 \times 196.0 = 74.4\ \text{kN} \]</div><div class="eq">\[ I_\text{out} = 41.4\times10^3 \times 0.2142 + 69.4 \times 584.3 = 49.4\ \text{kN} \]</div><p class="answer">force on the nozzle = 49.4 − 74.4 = −25.0 kN. Rearwards.</p><p>The gas speeds up through the nozzle, but the pressure pushing forward on the fluid from behind drops by even more; the converging walls take the difference.</p></details></div>
<div class="worked"><p class="worked-t">Worked example: the whole engine</p><p>Our course engine, static: 1,200 kg/s leaving at 300 m/s.</p>
<details><summary>Show the working</summary><div class="eq">\[ F = 1200 \times (300 - 0) \]</div><p class="answer">360 kN</p></details></div>`;

const tryit = html`
<div data-widget="t5-box"></div>
<div data-widget="t5-jet"></div>`;

const deeper = html`
<ul class="t5-list">
<li data-lv="3">The general statement is the Reynolds transport theorem: rate of change of anything inside the box = what flows in − what flows out + what is created inside. Moving and accelerating boxes add terms.</li>
<li data-lv="3">Count angular momentum instead of linear and you get Euler's turbomachinery equation, torque = \(\dot m\,(r_2 V_{\theta 2} - r_1 V_{\theta 1})\), the one equation that runs every fan on Earth (<a data-tree="m1">m1</a>).</li>
<li data-lv="4">Shrink the box to a point and the three counts become the Navier-Stokes equations (<a data-go="t6">t6</a>, <a data-go="t12">t12</a>). Keep the box finite, and tile space with boxes, and you have the finite-volume method.</li>
<li data-lv="4">Real thrust bookkeeping (gross thrust, ram drag, the pre-entry streamtube, spillage and nacelle drag) is a careful choice of where to draw the box (<a data-tree="i7">i7</a>).</li>
</ul>
<ul class="refs">
<li>F. M. White, <i>Fluid Mechanics</i>, McGraw-Hill, ch. 3. <span>Control-volume analysis, with many worked problems.</span></li>
<li>Rolls-Royce plc, <i>The Jet Engine</i>, 5th ed., 1986 (reprinted with revisions 1996), the chapter on thrust distribution. <span>The source of the worked example and the waterfall.</span></li>
<li>P. G. Hill and C. R. Peterson, <i>Mechanics and Thermodynamics of Propulsion</i>, 2nd ed., Addison-Wesley, 1992, ch. 2 and 5. <span>The thrust equation derived with care.</span></li>
<li>E. M. Greitzer, C. S. Tan and M. B. Graf, <i>Internal Flow: Concepts and Applications</i>, Cambridge University Press, 2004, ch. 1. <span>Control volumes for internal flows.</span></li>
<li>N. Cumpsty and A. Heyes, <i>Jet Propulsion</i>, 3rd ed., Cambridge University Press, 2015, ch. 3. <span>Thrust and propulsive efficiency for engine designers.</span></li>
</ul>`;

TF.registerConcept({
  id: 't5', chapter: 2, level: 2,
  title: 'Control-volume conservation laws', short: 'Control volumes',
  oneLine: 'Draw a box round anything, count the mass, momentum and energy crossing its walls, and the inside takes care of itself.',
  analogy: 'Counting people in and out of a shop doorway: you never look inside, yet you always know how many are in there.',
  everyday: { felt: 'A garden hose kicking back in your hand', know: 'Throwing stuff one way pushes you the other' },
  minutes: 40, prereqs: ['t1', 't4', 'f3'], uses: ['c1', 't6', 't8'],
  exercise: [{ file: '00-kitchen-table.md', title: 'Kitchen-table experiment 2: hang a spoon in a stream of tap water', minutes: 5 }],
  stage: {
    scene: 'duct', pose: 'threeQuarter',
    params: { shape: 'converging', throat: 0.5, pb: 0.75, T0: 600, overlay: 'cv', cvX0: -3, cvX1: 5 },
    controls: [],
    labels: [{ x: -3, y: 1.3, text: 'box face' }]
  },
  beats: {
    engine: { scene: 'engine', pose: 'engine', params: { focus: 'all', stations: true } },
    maths: { pose: 'side', params: { cvX0: -1.5, cvX1: 5 } },
    deeper: { pose: 'calm', speed: 0.5 }, quiz: { pose: 'calm', speed: 0.5 }
  },
  sections: { hook, intuition, engine, maths, tryit, deeper },
  predicts: {
    't5-p1': {
      prompt: 'A jet engine pushes the aircraft forwards. Which part of the engine does most of the pushing?',
      options: [
        { t: 'The propelling nozzle at the back', common: true, why: 'It is where the jet comes out, so it feels right. But the nozzle is actually dragged backwards by the gas.' },
        { t: 'The turbine', why: 'The gas pushes the turbine backwards, hard.' },
        { t: 'The combustion chamber', ok: true, why: 'The hot gas presses on the forward-facing walls of the combustor and on the compressor blades. Open the widget and add it up.' }
      ],
      reveal: html`<p>Add it up yourself in <a data-go="t5/tryit">Try it</a>: put the box round each part in turn.</p>`,
      gate: 't5-box'
    }
  },
  quiz: [
    { q: 'Air flows steadily into a box at 10 kg/s through one door and leaves through two others. One of them passes 4 kg/s. The other passes:', lv: 1,
      options: [
        { t: '4 kg/s', why: 'Then 2 kg/s would be piling up inside every second.' },
        { t: '6 kg/s', ok: true, why: 'Steady means nothing piles up: in equals out.' },
        { t: '14 kg/s', why: 'That would empty the box.' }
      ] },
    { q: 'An engine on a test stand passes 500 kg/s and its jet leaves at 280 m/s at ambient pressure. Thrust in kN?', lv: 2,
      numeric: { answer: 140, tol: 1.4, unit: 'kN' }, why: 'F = 500 × (280 − 0) N = 140 kN.' },
    { q: 'The same engine, same mass flow and jet speed, now flies at 200 m/s. Its thrust is:', lv: 2,
      options: [
        { t: '140 kN', why: 'The air now arrives with 200 m/s of momentum already; you only get credit for the change.' },
        { t: '40 kN', ok: true, why: '500 × (280 − 200) N = 40 kN.' },
        { t: '240 kN', why: 'Flight speed subtracts; it does not add.' }
      ] },
    { q: 'The gas pushes a converging propelling nozzle rearwards because:', lv: 3,
      options: [
        { t: 'of friction on its walls', why: 'Friction is small here.' },
        { t: 'the gas pressure acts on walls that face forwards into the flow, and that outweighs the momentum the gas gains', ok: true, why: 'Across the nozzle, stream thrust I falls: the pressure term drops more than the momentum term rises.' },
        { t: 'the gas is hot', why: 'Temperature does not enter the force balance directly.' }
      ] },
    { q: "To find an engine's thrust with a box drawn round the whole engine, which of these do you NOT need?", lv: 3,
      options: [
        { t: 'Mass flow', why: 'Needed.' },
        { t: 'Jet velocity', why: 'Needed.' },
        { t: 'The shape of the turbine blades', ok: true, why: 'That is the point of the box: the inside does not matter, only what crosses the walls.' },
        { t: 'Exit pressure and area', why: 'Needed for the pressure term.' }
      ] }
  ],
  widgets: {
    't5-box': {
      title: 'Draw the box', lv: 2, height: { wide: 760, phone: 1000 },
      notice: ['The box round the whole engine needs only the last row.', 'The combustion chamber is the biggest forward pusher: a large forward-facing area at high pressure.', 'The turbine is the biggest backward puller.', 'Wherever the box is drawn, the forces inside add up to the difference of I across it.'],
      mount: mountBox
    },
    't5-jet': {
      title: 'Same thrust, two ways', lv: 2, height: { wide: 440, phone: 760 },
      notice: ['Fly at 200 m/s, switch on Hold thrust, then raise the mass flow: the jet slows, the wasted wake power falls, and propulsive efficiency climbs.', 'A big slow jet wastes far less energy than a small fast one. That is the rowing analogy from the knowledge tree, and the reason for the big fan.'],
      mount: mountJet
    }
  },
  selfTest() {
    const sum = FORCE.reduce((s, x) => s + x, 0), fwd = FORCE.filter(x => x > 0).reduce((s, x) => s + x, 0), back = FORCE.filter(x => x < 0).reduce((s, x) => s + x, 0);
    return [
      { name: 't5 thrust audit: net kN', got: sum, want: 49.41, tol: 4e-4 },
      { name: 't5 forwards total kN', got: fwd, want: 257.3, tol: 5e-4 },
      { name: 't5 rearwards total kN', got: -back, want: 207.9, tol: 5e-4 },
      { name: 't5 force on nozzle kN', got: FORCE[5], want: -25.0, tol: 4e-3 },
      { name: 't5 force on combustor kN', got: FORCE[2], want: 152.1, tol: 5e-4 }
    ];
  }
});
