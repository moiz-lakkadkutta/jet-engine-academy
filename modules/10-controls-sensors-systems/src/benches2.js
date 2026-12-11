/* ================================================================
   BENCHES (7 to 11) on the bench kit v2 (benches1.js):
   F.stage holds the one picture, F.first the goal, F.body the
   controls, F.more the extras. C's own CSS: <style id="benchC">.
   ================================================================ */
const BC_CSS = `
.b-card{background:var(--stage-raise);border-radius:14px;padding:12px 14px;margin-top:10px}
.b-k{font:600 14px/18px var(--f-ui);letter-spacing:.04em;text-transform:uppercase;color:var(--ink-2);margin:0 0 4px}
.b-q{font:600 17px/24px var(--f-ui);color:var(--ink);margin:0 0 8px}
.b-vals{display:flex;flex-wrap:wrap;gap:4px 16px;font:500 16px/22px var(--f-mono);margin:0 0 10px}
.b-opts{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.b-opts .bbtn{justify-content:center;white-space:normal;text-align:center;line-height:18px;padding:6px 10px}
.b-why{font:400 15px/22px var(--f-ui);color:var(--ink-2);margin:10px 0 0}
.b-why:empty{display:none}
.b-why b{color:var(--ink)}
.b-lv{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
.b-lv .bbtn{justify-content:center;padding:0;font:600 20px/22px var(--f-mono);min-height:52px;border-radius:12px}
.b-dots{display:flex;gap:6px;align-items:center;margin:2px 0 8px}
.b-dots i{width:10px;height:10px;border-radius:50%;background:var(--line)}
.b-dots i.ok{background:var(--ink-2)}.b-dots i.no{background:var(--accent-text)}.b-dots i.cur{box-shadow:0 0 0 2px var(--ink)}
.b-tk{display:flex;justify-content:space-between;gap:8px;font:500 14px/18px var(--f-ui);color:var(--ink-2);margin:-2px 0 0}
.b-tk span{flex:1}.b-tk span:nth-child(2){text-align:center}.b-tk span:last-child{text-align:right}
.b-code{font:500 15px/22px var(--f-mono);color:var(--ink);background:var(--stage-raise);border-radius:10px;padding:6px 10px;white-space:pre-wrap;margin:0}
.b-met{display:flex;gap:6px;flex-wrap:wrap}
.b-met span{flex:1 1 0;min-width:0;border-radius:999px;padding:3px 10px;font:600 14px/20px var(--f-mono);color:var(--ink-2);background:var(--stage-raise);text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.b-met span.on{background:var(--ink);color:var(--stage)}
.b-mk{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px}
`;
function cssC() { if ($('#benchC')) return; const e = h('style', { id: 'benchC' }); e.textContent = BC_CSS; D_.head.appendChild(e); }
/* one card at a time: q = {k, q, vals:[[text, colour]], opts:[label], ok:index|fn, why:[...]} */
function cardC(host, q, onAns) {
  cssC(); host.innerHTML = ''; host.className = 'b-card';
  host.appendChild(h('p', { cls: 'b-k' }, q.k)); host.appendChild(h('p', { cls: 'b-q' }, q.q));
  if (q.vals) host.appendChild(h('div', { cls: 'b-vals' }, q.vals.map(v => `<span style="color:${v[1] || 'var(--ink)'}">${v[0]}</span>`).join('')));
  const ops = h('div', { cls: q.grid || 'b-opts' }); host.appendChild(ops);
  const why = h('p', { cls: 'b-why', 'aria-live': 'polite' }); host.appendChild(why);
  q.opts.forEach((o, i) => { const b = mkBtn(o, () => { if (host.dataset.ans) return; host.dataset.ans = 1; b.setAttribute('aria-pressed', 'true'); const ok = typeof q.ok === 'function' ? q.ok(i) : i === q.ok; why.innerHTML = (ok ? '<b>Right.</b> ' : '<b style="color:var(--accent-text)">Not quite.</b> ') + q.why(i, ok); onAns(ok, i, why); }); if (q.dis && q.dis(i)) b.disabled = true; if (q.lab) b.setAttribute('aria-label', q.lab(i)); ops.appendChild(b); });
  delete host.dataset.ans;
}
const firstHUD = (K, k, t) => { const v = $(`[data-k="${k}"]`, K.el); if (v) v.previousElementSibling.textContent = t; };

/* ================= Bench 7: Bend the compressor ================= */
HELP.vg = ['Vanes: the schedule, vane angle (closed at the top) against corrected core speed. Drag the three handles to reshape it. The live dot is where the vanes are now.', 'Blade: what the first rotor blade feels. Beyond ±7° of incidence the arc turns orange and the front rows are near stall. Doors: the bleed-door schedule, which opens doors to dump air at low speed.'];
BENCHES.vg = (F, s) => {
  const V = vgSim; V.reset();
  const st = { tab: 0, chopRun: null, handRun: false };
  const tabs = F.tabs(['Vanes', 'Blade', 'Doors'], i => { st.tab = i; [cs, cbl, cb].forEach((c, j) => { c.cv.parentNode.hidden = j !== i; }); [cs, cbl, cb][i].draw(); });
  const cs = chartIn(F.stage, { h: stageH(190, 250), minH: 120, label: 'Vane schedule: vane angle against corrected core speed', x: { min: 50, max: 102, title: 'corrected N2 (%)' }, y: { min: -5, max: 42, title: 'vanes (° closed)', ticks: 3 }, pad: { l: 40, r: 14 }, render: drawSched });
  const cbl = chartIn(F.stage, { h: stageH(190, 250), minH: 130, axes: false, label: 'Vane and first rotor blade with the velocity triangle and the incidence', render: drawBlade });
  const cb = chartIn(F.stage, { h: stageH(190, 250), minH: 110, label: 'Bleed-door schedule', x: { min: 50, max: 102, title: 'corrected N2 (%)' }, y: { min: -8, max: 108, title: 'bleed doors (% open)', ticks: 2 }, pad: { l: 40, r: 14 }, render: drawVbv });
  cbl.x = { min: 0, max: 1, ticks: 0 }; cbl.y = { min: 0, max: 1, ticks: 0 }; cbl.pad = { l: 0, r: 0, t: 0, b: 0 };
  cbl.cv.parentNode.hidden = cb.cv.parentNode.hidden = true;
  const hud = F.hud([['sm', 'Surge margin'], ['i', 'Incidence'], ['thr', 'Max thrust']]);
  [0, 1, 2].forEach(i => cs.addHandle({ name: 'Schedule point at ' + Math.round(V.sched[i][0] * 100) + '%', get: () => [V.sched[i][0] * 100, V.sched[i][1]], set: (x, y) => { V.sched[i][1] = clamp(y, 0, 40); }, axis: 'y', step: [0, .5], fmt: () => fmt(V.sched[i][1], 1) + '° at ' + Math.round(V.sched[i][0] * 100) + '%' }));
  [0, 1].forEach(i => cb.addHandle({ name: 'Bleed door point ' + (i + 1), get: () => [V.vbvSched[i][0] * 100, V.vbvSched[i][1] * 100], set: x => { V.vbvSched[i][0] = clamp(x / 100, i ? V.vbvSched[0][0] + .02 : .55, i ? .98 : V.vbvSched[1][0] - .02); }, axis: 'x', step: [1, 0], fmt: () => (i ? 'shut by ' : 'open below ') + Math.round(V.vbvSched[i][0] * 100) + '%' }));
  F.first('Press <b>Accelerate</b>: 60% to 100% in 7 s. Watch the vanes open along the schedule.');
  const row = h('div', { cls: 'bk-row' }); F.body.appendChild(row);
  row.appendChild(mkBtn('Accelerate', () => { V.accelerate(.6, 1, 7); st.chopRun = null; st.handRun = V.mode === 'hand'; }, 'big'));
  row.appendChild(mkBtn('Chop to idle', () => { V.accelerate(1, .6, 4); st.chopRun = { doors: V.doorsShut }; }, 'big'));
  const sN = mkSlider('Core speed N2', 50, 100, 1, 60, v => v + '%', v => { V.ramp = null; V.n2 = v / 100; V.runT = 0; });
  const mode = mkSeg([['sched', 'My schedule'], ['hand', 'By hand']], 'sched', v => { V.mode = v; sH.el.hidden = v !== 'hand'; F.first(v === 'hand' ? 'Press <b>Accelerate</b>, then work the vane slider to keep the arc from turning orange.' : 'Press <b>Accelerate</b>.', 'next'); if (v === 'hand') tabs.set(1); }, 'Who moves the vanes');
  const sH = mkSlider('Vanes, by hand', 0, 40, .5, 30, v => fmt(v, 1) + '° closed', v => V.hand = v); sH.el.hidden = true;
  const c1 = h('div', { cls: 'ctl col1' }); [sN.el, sH.el].forEach(e => c1.appendChild(e)); F.body.appendChild(c1);
  const c2 = h('div', { cls: 'ctl' }); c2.appendChild(mode.el); F.body.appendChild(c2);
  const M = F.more('More to try: break the vanes, hot and cold days');
  const sT = mkSlider('Day temperature', -30, 35, 1, 0, v => (v >= 0 ? 'ISA +' : 'ISA −') + Math.abs(v) + ' °C', v => V.dT = v);
  const cm = h('div', { cls: 'ctl col1' }); cm.appendChild(sT.el); M.appendChild(cm);
  const fj = h('div', { cls: 'bk-row' });
  const bJO = mkBtn('Vanes jammed open', () => { V.jam = V.jam === 'open' ? null : 'open'; refreshF(); }), bJC = mkBtn('Vanes jammed closed', () => { V.jam = V.jam === 'closed' ? null : 'closed'; refreshF(); }), bDS = mkBtn('Bleed doors stuck shut', () => { V.doorsShut = !V.doorsShut; refreshF(); });
  [bJO, bJC, bDS].forEach(b => fj.appendChild(b)); M.appendChild(fj);
  const ft = h('div', { cls: 'bk-row' }); ft.appendChild(mkBtn('Test hot and cold', () => test())); M.appendChild(ft);
  M.appendChild(h('p', { cls: 'bk-note' }, 'Design task: drag the three schedule handles, then test. Aim for at least 10 points of margin through a 7 s acceleration on a +35 °C day and a −30 °C day.'));
  function refreshF() { bJO.setAttribute('aria-pressed', String(V.jam === 'open')); bJC.setAttribute('aria-pressed', String(V.jam === 'closed')); bDS.setAttribute('aria-pressed', String(V.doorsShut)); if (V.jam || V.doorsShut) F.first(V.doorsShut ? 'Doors stuck shut: press <b>Chop to idle</b>.' : 'Now press <b>Accelerate</b>' + (V.jam === 'closed' ? ' and read the max thrust.' : '.'), 'next'); }
  function test() {
    const keep = { sched: V.sched.map(q => q.slice()), vbvSched: V.vbvSched.map(q => q.slice()) };
    const res = [35, -30].map(dT => { V.reset(); V.sched = keep.sched.map(q => q.slice()); V.vbvSched = keep.vbvSched.map(q => q.slice()); V.dT = dT; V.accelerate(.6, 1, 7); let mn = 99; for (let i = 0; i < 800; i++) { V.step(.01); mn = Math.min(mn, V.SM, V.SMb); } return mn; });
    V.reset(); V.sched = keep.sched; V.vbvSched = keep.vbvSched; V.dT = sT.get(); tabs.set(0);
    const ok = res[0] >= 10 && res[1] >= 10;
    F.fb(`${ok ? '<b>Both at least 10.</b> ' : ''}Hot day (+35 °C): least margin ${fmt(res[0], 1)} points. Cold day (−30 °C): ${fmt(res[1], 1)}. ${ok ? 'A schedule on corrected speed, with margin both ways.' : 'Aim for at least 10 points on both days.'}`);
    if (ok) markTried(s.id, 'design');
  }
  function drawSched(C) {
    const xs = []; for (let v = 50; v <= 102; v += 1) xs.push(v);
    C.region(xs.map(v => [v, V.betaIdeal(v / 100) + 3]), xs.map(v => [v, V.betaIdeal(v / 100) - 3]), { fill: 'rgba(244,241,234,.08)', hatch: false });
    C.line(xs.map(v => [v, V.betaIdeal(v / 100)]), { color: CC.ink3, dash: [3, 4], width: 1.5 });
    C.line(xs.map(v => [v, V.schedBeta(v / 100)]), { color: CC.ink });
    C.tagPx('ideal ±3°', C.X(85), C.Y(V.betaIdeal(.85) + 8), { color: CC.ink2, halo: true });
    C.dot(100 * V.n2c(), V.beta, { r: 7, color: V.stalled ? CC.acc : CC.ink, ring: CC.acc });
    C.aria(`Vanes ${fmt(V.beta, 0)}° closed at ${fmt(100 * V.n2c(), 0)}% corrected speed; surge margin ${fmt(V.SM, 0)} points`);
  }
  function drawVbv(C) { const xs = []; for (let v = 50; v <= 102; v += 1) xs.push(v); C.line(xs.map(v => [v, 100 * V.vbvIdeal(v / 100)]), { color: CC.ink3, dash: [3, 4], width: 1.5 }); C.line(xs.map(v => [v, 100 * V.schedVbv(v / 100)]), { color: CC.cold }); C.dot(100 * V.n2c(), 100 * V.vbv, { r: 6, color: CC.cold, ring: CC.ink }); C.tagPx(V.doorsShut ? 'doors STUCK SHUT' : 'open at low speed, shut by cruise', C.X(52), C.pad.t + 10, { color: V.doorsShut ? CC.accT : CC.ink2, halo: true }); }
  /* the blade: a fixed layout. Left: vane, rotor and the velocity triangle. Right: legend and the incidence dial. */
  function drawBlade(C, x) {
    const w = C.w, H = C.h, i = V.i, hot = Math.abs(i) > 7, ph = w < 520;
    const L = ph ? w * .58 : w * .55, ox = L * .5, oy = H * .22, sc = Math.min(L, H * 1.3) / 260;
    const arrow = (x0, y0, x1, y1, col, wd) => { x.strokeStyle = col; x.fillStyle = col; x.lineWidth = wd || 3; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); const a = Math.atan2(y1 - y0, x1 - x0); x.beginPath(); x.moveTo(x1, y1); x.lineTo(x1 - 11 * Math.cos(a - .4), y1 - 11 * Math.sin(a - .4)); x.lineTo(x1 - 11 * Math.cos(a + .4), y1 - 11 * Math.sin(a + .4)); x.fill(); };
    const blade = (cx, cy, ang, col, len) => { x.save(); x.translate(cx, cy); x.rotate(ang); x.fillStyle = col; x.beginPath(); x.moveTo(-len, 0); x.quadraticCurveTo(0, -len * .5, len, 3); x.quadraticCurveTo(0, -len * .08, -len, 0); x.fill(); x.restore(); };
    /* vane row on top, rotor row below, both drawn as two blades */
    for (let k = -1; k <= 1; k += 2) blade(ox + k * 46 * sc, oy - 6, Math.PI / 2 - V.beta * DEGR, '#9aa3ad', 26 * sc);
    const ax = 64 * sc, sw = Math.tan(V.beta * DEGR) * ax * .9, U = 92 * sc * V.n2, y0 = oy + 22, y1 = y0 + ax;
    for (let k = -1; k <= 1; k += 2) blade(ox + k * 52 * sc - U * .3, y1 + 34 * sc, -1.05, hot ? '#c46a3a' : '#7c838b', 28 * sc);
    x.font = FU; x.fillStyle = CC.ink3; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText('vanes', 4, oy - 6); x.fillText('rotor', 4, y1 + 34 * sc);
    arrow(ox, y0, ox + sw, y1, CC.cold);
    arrow(ox + sw, y1, ox + sw - U, y1, CC.ink2, 2.5);
    arrow(ox, y0, ox + sw - U, y1, hot ? CC.acc : CC.ink, 3.5);
    /* legend and dial, right column */
    const R0 = L + 6, lw = w - R0 - 10; x.font = FU; x.textAlign = 'left'; x.textBaseline = 'middle';
    [[CC.cold, 'air leaving the vane'], [CC.ink2, 'blade speed'], [hot ? CC.acc : CC.ink, 'air as the blade sees it']].forEach(([c, t], k) => { const yy = 16 + k * 20; x.fillStyle = c; x.fillRect(R0, yy - 2, 14, 4); x.fillStyle = CC.ink2; x.fillText(t, R0 + 20, yy, lw - 20); });
    const dcx = R0 + lw / 2, dcy = H - 28, dr = Math.min(lw / 2 - 4, H - 100, 70);
    if (dr > 24) {
      x.lineWidth = 8; x.lineCap = 'butt';
      x.strokeStyle = 'rgba(244,241,234,.14)'; x.beginPath(); x.arc(dcx, dcy, dr, Math.PI, 2 * Math.PI); x.stroke();
      x.strokeStyle = 'rgba(244,241,234,.38)'; x.beginPath(); x.arc(dcx, dcy, dr, 1.5 * Math.PI - 7 / 20 * Math.PI / 2, 1.5 * Math.PI + 7 / 20 * Math.PI / 2); x.stroke();
      const a = 1.5 * Math.PI + clamp(i, -20, 20) / 20 * Math.PI / 2; x.strokeStyle = hot ? CC.acc : CC.ink; x.lineWidth = 3; x.beginPath(); x.moveTo(dcx, dcy); x.lineTo(dcx + dr * Math.cos(a), dcy + dr * Math.sin(a)); x.stroke();
    }
    x.textAlign = 'center'; x.font = '500 18px "JetBrains Mono", monospace'; x.fillStyle = hot ? CC.accT : CC.ink; x.fillText(fmtS(i, 1) + '°', dcx, dcy - 14);
    x.font = FU; x.fillStyle = CC.ink2; x.fillText(hot ? 'incidence: near stall' : 'incidence', dcx, dcy + 12);
    C.aria(`Incidence ${fmtS(i, 1)} degrees${hot ? ', near stall' : ''}`);
  }
  F.onReset = () => { V.reset(); sN.set(60); sT.set(0); mode.set('sched'); sH.el.hidden = true; refreshF(); tabs.set(0); F.first('Press <b>Accelerate</b>: 60% to 100% in 7 s.'); F.fb('Reset: ground idle, vanes on my schedule.'); };
  refreshF(); F.first('Press <b>Accelerate</b>: 60% to 100% in 7 s. Watch the vanes open along the schedule.'); F.fb('Ground idle. The vanes are nearly closed: at low speed the front rows get more air than they can turn.');
  let wasRamp = false;
  return {
    tick(dt) {
      const prevStalled = V.stalled; V.step(Math.min(dt, .05));
      if (V.ramp) sN.set(Math.round(V.n2 * 100));
      hud.set('sm', fmt(Math.min(V.SM, V.SMb), 1) + ' pts', Math.min(V.SM, V.SMb) < 4 ? 'hot' : ''); hud.set('i', fmtS(V.i, 1) + '°', Math.abs(V.i) > 7 ? 'hot' : ''); hud.set('thr', fmt(V.maxThrust, 0) + '%' + (V.egtAdd ? ', hot' : ''), V.choked ? 'hot' : '');
      if (V.stalled && !prevStalled) { APP.surgeFx = now(); world.bang = 1; F.fb(V.stallWhere === 'front' ? `<b>Stall at ${fmt(100 * V.n2, 0)}%.</b> The front rows stalled: vanes too open for this speed. The engine hangs.` : '<b>Booster stall.</b> On the way down the core swallows less, and the booster is left pushing against a closed door.'); if (V.jam === 'open') markTried(s.id, 'jamopen'); if (st.chopRun && st.chopRun.doors && V.stallWhere === 'booster') markTried(s.id, 'doors'); }
      if (wasRamp && !V.ramp) {
        if (st.handRun && !V.stalled && V.inBand >= V.runT - .05) { markTried(s.id, 'hand'); F.fb('<b>Held it.</b> You just flew a schedule. Mine is that curve, stored as a table.'); F.first('Open <b>More to try</b> and jam the vanes.', 'next'); }
        else if (st.handRun) F.fb(`The arc was orange for ${fmt(Math.max(0, V.runT - V.inBand), 1)} s. Open the vanes as the speed rises.`);
        else if (!V.stalled && !st.chopRun) { F.fb(`<b>Clean acceleration.</b> Least margin ${fmt(V.minSM, 1)} points.` + (V.choked ? ' But the vanes are jammed closed: about 70% thrust, and hot.' : ' The vanes opened from 30° to 0° on the way.')); if (!V.jam && V.mode === 'sched') F.first('Now choose <b>By hand</b> and fly the vanes yourself.', 'next'); }
        if (V.jam === 'closed' && V.n2 >= .99) { markTried(s.id, 'jamclosed'); F.fb('<b>About 70% thrust</b>, and hot. Closed is the safer direction for surge, costly for thrust. That\'s why on many engines the linkage is designed to drift towards closed if it loses pressure.'); }
      }
      wasRamp = !!V.ramp;
      if (this.visible) [cs, cbl, cb][st.tab].draw();
    },
    world(w) { w.vg.vsv = V.beta; w.vg.vbv = V.vbv; w.vg.stall = V.stalled ? 1 : 0; w.n2 = V.n2; w.n1 = n1SS(Math.max(.6, V.n2)); w.egt = egtSS(Math.max(.6, V.n2)) + V.egtAdd; w.sel = 'vsv'; },
    destroy() { V.reset(); }
  };
};

/* ================= Bench 8: Who do you believe? ================= */
HELP.fadec = ['The board: every signal as read by my two channels, A (purple) and B (pink), and the value I use. FAIL on a hatch means that channel\'s reading was thrown out. "model" means I used my on-board model instead.', 'Start with the bird. Then the cases ask you to be the voter. Faults to break me one at a time, and the lever, are under More to try.'];
const VOTER6 = [
  { sig: 'Intake temperature', ctx: 'just after the thump', A: '120 °C', B: '8 °C', M: null, ans: 1, rule: 'Range check: 120 °C at the intake on a cool day is impossible. Use B. The board did the same: T12 on A shows FAIL.' },
  { sig: 'Fan speed N1', ctx: 'last frame both read 90%', A: '0%', B: '90%', M: null, ans: 1, rule: 'Rate check: no fan stops in 20 ms. A wire broke. Use B.' },
  { sig: 'Exhaust temperature', ctx: 'no model available', A: '887 °C', B: '852 °C', M: null, ans: 3, rule: "Can't tell who is right, and no model: take the safe side (the hotter one), and accept a little less thrust." },
  { sig: 'Exhaust temperature', ctx: 'the model is back', A: '887 °C', B: '852 °C', M: '854 °C', ans: 1, rule: 'The model agrees with B: B is the honest one. Use B.' },
  { sig: 'Compressor pressure', ctx: 'just after a lever pull', A: '26.0 bar', B: '26.1 bar', M: '19.5 bar', ans: 2, rule: "They agree with each other and both are stale: the lever moved and they didn't. Use the model." },
  { sig: 'Lever angle', ctx: 'the pilot\'s hand', A: '68°', B: '52°', M: null, ans: 3, rule: 'No model of what the pilot wants exists. The safe side for a lever is the lower thrust.' }
];
const SIG8S = { N1: 'Fan N1', N2: 'Core N2', T12: 'Intake T', PS3: 'Pressure', EGT: 'EGT', TLA: 'Lever', FMV: 'Fuel valve' };
BENCHES.fadec = (F, s) => {
  cssC();
  const FD = fadecSim;
  const st = { vi: -1, vscore: 0, singles: new Set(), acc: 0, lostSeen: false, tab: 0, bird: false };
  const reset = () => { FD.reset(); FD.lever = .88; for (let i = 0; i < 1000; i++) FD.step(); };
  reset();
  F.tabs(['Board', 'Thrust'], i => { st.tab = i; cBd.cv.parentNode.hidden = i !== 0; ct.cv.parentNode.hidden = i !== 1; (i ? ct : cBd).draw(); });
  const cBd = chartIn(F.stage, { h: stageH(200, 250), minH: 190, axes: false, label: 'Signal board: each signal from channel A and B and the value I use', render: drawBoard });
  cBd.x = { min: 0, max: 1, ticks: 0 }; cBd.y = { min: 0, max: 1, ticks: 0 }; cBd.pad = { l: 0, r: 0, t: 0, b: 0 }; cBd.noFit = true;
  const ct = chartIn(F.stage, { h: stageH(170, 220), minH: 120, label: 'Thrust over the last 20 s', x: { min: 0, max: 20, title: 'seconds ago → now', fmt: v => fmt(20 - v) }, y: { min: 100, max: 106, title: 'thrust (kN)', ticks: 3 }, pad: { l: 44 }, render: drawThr });
  ct.cv.parentNode.hidden = true;
  F.first('Climbing through 1,500 ft. Press <b>Thump</b> and watch the board.');
  const row = h('div', { cls: 'bk-row' }); F.body.appendChild(row);
  const bBird = mkBtn('Thump: fly through the bird', () => bird(), 'big'); row.appendChild(bBird);
  const card = h('div', { hidden: '' }); F.body.appendChild(card);
  /* more to try: break me */
  const M = F.more('More to try: break me (faults, the lever, my model)');
  const sLev = mkSlider('Lever', 0, 100, 1, 88, v => v + '%', v => { FD.lever = v / 100; });
  const cm = h('div', { cls: 'ctl col1' }); cm.appendChild(sLev.el); M.appendChild(cm);
  const tModel = mkToggle('On-board model', true, v => FD.model = v); const cm2 = h('div', { cls: 'ctl' }); cm2.appendChild(tModel.el); M.appendChild(cm2);
  M.appendChild(h('p', { cls: 'bk-note' }, 'Inject one fault at a time (Reset between) and watch whether the thrust moves.'));
  const fg = h('div', { cls: 'bk-row' }); const fBtns = {};
  FAULTS8.forEach(([k, name]) => { const b = mkBtn(name, () => toggleFault(k)); b.setAttribute('aria-pressed', 'false'); fBtns[k] = b; fg.appendChild(b); }); M.appendChild(fg);
  const rel = h('div', { style: 'margin-top:14px' }); M.appendChild(rel);
  rel.innerHTML = '<p class="lbl" style="margin:0 0 6px">RELIABILITY · LOSS OF THRUST CONTROL PER MILLION HOURS</p>';
  const rv = { lam: 200, t: 2, beta: 2, c: 99 };
  const rc = h('div', { cls: 'ctl col1' }); [mkSlider('Failure rate λ (per million h)', 20, 500, 5, 200, v => fmt(v), v => { rv.lam = v; cr.draw(); }), mkSlider('Flight length', 1, 15, .5, 2, v => fmt(v, 1) + ' h', v => { rv.t = v; cr.draw(); }), mkSlider('Common-cause fraction β', 0, 10, .5, 2, v => fmt(v, 1) + '%', v => { rv.beta = v; cr.draw(); }), mkSlider('Detection coverage c', 90, 100, .1, 99, v => fmt(v, 1) + '%', v => { rv.c = v; cr.draw(); })].forEach(q => rc.appendChild(q.el)); rel.appendChild(rc);
  const cr = chartIn(rel, { h: 150, label: 'Reliability bars, log scale, against a target of 10 per million hours', x: { min: -3, max: 3, title: 'per million flight hours (log)', tickVals: [-3, -2, -1, 0, 1, 2, 3], fmt: v => v >= 0 ? fmt(Math.pow(10, v)) : '10' + ['⁻³', '⁻²', '⁻¹'][v + 3] }, y: { min: 0, max: 3, ticks: 0 }, pad: { l: 16 }, render: drawRel });
  function drawRel(C, x) {
    const r = reliab(rv.lam, rv.t, rv.beta / 100, rv.c / 100); const items = [['Both fail by chance', r.indep], ['Common cause', r.common], ['Undetected fault', r.undetected]];
    C.vline(1, 'target 10', {});
    items.forEach(([n, v], i) => { const y0 = C.Y(2.8 - i), y1 = C.Y(2.2 - i), xv = clamp(Math.log10(Math.max(v, 1e-3)), -3, 3); x.fillStyle = v > 10 ? 'rgba(255,79,0,.8)' : 'rgba(244,241,234,.55)'; x.fillRect(C.X(-3), y0, C.X(xv) - C.X(-3), y1 - y0); C.tagPx(n + ': ' + (v < .01 ? fmt(v, 4) : fmt(v, 2)), C.X(-3) + 6, (y0 + y1) / 2, { color: CC.ink, bg: true }); });
    C.aria(`Total ${fmt(r.indep + r.common + r.undetected, 2)} per million hours`);
  }
  function bird() {
    reset(); sLev.set(88); tModel.set(true); FD.model = true;
    FD.inject('t12hi', true); FD.inject('chafe', true); refreshF();
    world.fx = world.fx || {}; world.fx.bird = now(); st.bird = true; tabs0();
    F.fb('<b>Thump.</b> A bird at 1,500 ft. Intake probe A now reads 120 °C and harness A is chafing. Watch the board: B carries on, and the pilot feels nothing.');
    st.vi = 0; st.vscore = 0; voterCard(); card.hidden = false;
    F.first('You be the voter: pick the value I should use.', 'next');
    bBird.textContent = 'Thump again'; requestAnimationFrame(() => card.scrollIntoView && card.scrollIntoView({ block: 'nearest', behavior: S.rm ? 'auto' : 'smooth' }));
  }
  function tabs0() { cBd.cv.parentNode.hidden = false; ct.cv.parentNode.hidden = true; const tb = $('.bk-tabs', F.stage); if (tb) $$('button', tb).forEach((b, j) => b.setAttribute('aria-selected', String(j === 0))); st.tab = 0; }
  function voterCard() {
    if (st.vi >= VOTER6.length) {
      const pass = st.vscore >= 5; card.className = 'b-card'; card.innerHTML = `<p class="b-k">Be the voter · done</p><p class="b-q">${st.vscore} of 6.</p><p class="b-why">${pass ? '<b>You think like a voter now.</b> Range, rate, cross-check, model, safe side: that is my whole toolkit.' : 'Five of six passes. Each rule is in the explanations: try again.'}</p>`;
      const r = h('div', { cls: 'bk-row' }); r.appendChild(mkBtn('Play the cases again', () => { st.vi = 0; st.vscore = 0; voterCard(); })); card.appendChild(r);
      if (pass) { markTried(s.id, 'voter'); F.first('Open <b>More to try</b> and break me, one fault at a time.', 'next'); }
      return;
    }
    const c = VOTER6[st.vi];
    cardC(card, { k: `Case ${st.vi + 1} of 6 · ${esc(c.ctx)}`, q: esc(c.sig) + ': which value do I use?', vals: [['A ' + c.A, 'var(--sig-a)'], ['B ' + c.B, 'var(--sig-b)'], ['model ' + (c.M || 'none'), 'var(--ink-2)']], opts: ['Use A', 'Use B', 'Use the model', 'Take the safe side'], ok: c.ans, dis: i => i === 2 && c.M == null, why: () => esc(c.rule) }, ok => {
      if (ok) st.vscore++;
      const r = h('div', { cls: 'bk-row' }); const n = mkBtn(st.vi < 5 ? 'Next case' : 'See my score', () => { st.vi++; voterCard(); }, 'big'); r.appendChild(n); card.appendChild(r); n.focus({ preventScroll: true });
    });
  }
  function toggleFault(k) {
    const on = !FD.faults[k]; FD.inject(k, on); refreshF();
    const active = Object.keys(FD.faults).filter(q => FD.faults[q]);
    st.single = on && active.length === 1 ? { k, t0: FD.t, maxDev: 0 } : null;
    F.fb(on ? `<b>Injected:</b> ${FAULTS8.find(f => f[0] === k)[1]}.` + (k === 'ps3frz' ? ' Nothing at first: it passes range and rate and agrees with B. Now move the lever.' : k === 'link' ? ' No visible effect until another fault arrives; then my cross-checks are weaker.' : ' Watch the board and the thrust.') : 'Cleared.');
  }
  function refreshF() { Object.keys(fBtns).forEach(k => fBtns[k].setAttribute('aria-pressed', String(!!FD.faults[k]))); }
  const srcOf = (stt, own) => stt === 'OK' ? own : /^USING /.test(stt) ? stt.slice(6) : stt === 'SYNTHESISED' ? 'model' : /safe side/.test(stt) ? 'safe side' : stt === 'OWN ONLY' ? own + ' only' : stt === 'HOLD LAST' ? 'held' : stt === 'SAFE STATE' ? 'SAFE STATE' : 'none';
  function drawBoard(C, x) {
    const w = C.w, H = C.h, wide = w >= 520, own = FD.inControl, top = 46, rh = (H - top - 2) / SIG8.length;
    const col = wide ? [10, w * .27, w * .43, w * .59] : [8, w * .30, w * .50, w * .70];
    /* channel strip */
    x.textBaseline = 'middle'; x.textAlign = 'left'; x.font = FU6;
    let px = 8; [['A', CC.a], ['B', CC.b]].forEach(([ch, c]) => { const on = own === ch, dead = ch === 'A' && FD.faults.apower; x.globalAlpha = on ? 1 : .55; x.beginPath(); x.arc(px + 5, 14, 5, 0, 7); x.fillStyle = dead ? CC.ink3 : c; x.fill(); if (on) { x.strokeStyle = c; x.lineWidth = 2; x.beginPath(); x.arc(px + 5, 14, 9, 0, 7); x.stroke(); } x.fillStyle = on ? CC.ink : CC.ink2; const t = ch + (dead ? ' no power' : on ? ' in control' : ' standby'); x.fillText(t, px + 16, 14); px += 30 + x.measureText(t).width; x.globalAlpha = 1; });
    x.fillStyle = FD.faults.link ? CC.accT : CC.ink3; x.font = FU; x.fillText(FD.faults.link ? 'link cut' : 'linked', px - 4, 14);
    x.textAlign = 'right'; x.font = FM; x.fillStyle = FD.lost || FD.surge ? CC.accT : CC.ink; x.fillText(fmt(FD.thr, 1) + ' kN', w - 8, 14);
    x.font = FU6; x.textAlign = 'left'; [['channel A', CC.a], ['channel B', CC.b], ['I use', CC.ink3]].forEach(([t, c], j) => { x.fillStyle = c; x.fillText(wide || j > 1 ? t : t.slice(-1), col[1 + j], 36); });
    /* rows */
    SIG8.forEach((sg, r) => {
      const y = top + r * rh, cy = y + rh / 2, c = FD.st[sg.k], stt = FD.status[sg.k], warn = stt !== 'OK';
      if (warn) { x.fillStyle = 'rgba(255,79,0,.10)'; x.fillRect(2, y + 1, w - 4, rh - 2); }
      else if (r % 2) { x.fillStyle = 'rgba(244,241,234,.04)'; x.fillRect(2, y + 1, w - 4, rh - 2); }
      x.textAlign = 'left'; x.font = FU; x.fillStyle = CC.ink2; x.fillText(wide ? sg.name : SIG8S[sg.k], col[0], cy, col[1] - col[0] - 6);
      ['A', 'B'].forEach((ch, j) => {
        const v = c[ch].v, bad = c[ch].latched || v == null, cx0 = col[1 + j];
        if (bad) { const cw = col[2 + j] - cx0 - 10; x.fillStyle = 'rgba(255,79,0,.16)'; x.fillRect(cx0 - 4, y + 3, cw, rh - 6); x.save(); x.beginPath(); x.rect(cx0 - 4, y + 3, cw, rh - 6); x.clip(); x.strokeStyle = 'rgba(255,79,0,.45)'; x.lineWidth = 1.5; x.beginPath(); for (let q = -rh; q < cw + rh; q += 7) { x.moveTo(cx0 - 4 + q, y + rh); x.lineTo(cx0 - 4 + q + rh, y); } x.stroke(); x.restore(); x.font = FU6; x.fillStyle = CC.ink; x.fillText('FAIL', cx0, cy); }
        else { x.font = FM; x.fillStyle = ch === 'A' ? CC.a : CC.b; x.fillText(fmt(v, sg.dec), cx0, cy); }
      });
      const u = FD.used[sg.k]; x.font = FM; x.fillStyle = warn ? CC.accT : CC.ink; const ut = u == null ? '---' : fmt(u, sg.dec); x.fillText(ut, col[3], cy);
      const uw = x.measureText(ut).width; x.font = FU; x.fillStyle = warn ? CC.accT : CC.ink3; x.fillText(srcOf(stt, own), col[3] + uw + 8, cy, w - col[3] - uw - 12);
    });
    C.aria(`${own} in control. ` + SIG8.map(sg => `${SIG8S[sg.k]} ${FD.used[sg.k] == null ? 'none' : fmt(FD.used[sg.k], sg.dec)} ${srcOf(FD.status[sg.k], own)}`).join('; '));
  }
  function drawThr(C) {
    const T = FD.thrust.slice(-1000), n = T.length; if (!n) return; const m = T[n - 1]; const mid = Math.round(m);
    C.y.min = mid - 3; C.y.max = mid + 3; if (FD.surge || FD.lost || Math.abs(m - FD.thr0) > 3) { C.y.min = Math.min(mid - 3, Math.floor(Math.min(...T)) - 1); C.y.max = Math.max(mid + 3, Math.ceil(Math.max(...T)) + 1); }
    C.line(T.map((v, i) => [20 - (n - 1 - i) * .02, v]), { color: CC.ink });
    C.endLabel(T.map((v, i) => [20 - (n - 1 - i) * .02, v]), fmt(m, 1) + ' kN', CC.ink);
  }
  F.onReset = () => { reset(); sLev.set(88); tModel.set(true); FD.model = true; st.single = null; refreshF(); tabs0(); F.fb('Reset: no faults, climbing at 88% lever.'); };
  refreshF(); F.fb('Climb at 1,500 ft, both channels healthy. A is in control; B checks every number.');
  return {
    depth(d) { rel.hidden = d < 3; },
    tick(dt) {
      st.acc += Math.min(dt, .1); let n = 0; while (st.acc >= .02 && n++ < 6) { st.acc -= .02; FD.step(); }
      if (st.single) { const dev = Math.abs(FD.thr - FD.thr0) / FD.thr0; st.single.maxDev = Math.max(st.single.maxDev, dev); if (FD.t - st.single.t0 > 2 && !st.single.counted && FD.lever === .88) { st.single.counted = true; if (st.single.k !== 'swboth') st.singles.add(st.single.k); if (st.singles.size >= 3) markTried(s.id, 'break'); } }
      if (FD.lost && !st.lostSeen) { st.lostSeen = true; markTried(s.id, 'lotc'); F.fb('<b>THRUST CONTROL LOST</b> while the lever moved. Two channels, one mistake. This is why my software is built the way Stop 12 describes.'); }
      if (FD.faults.ps3frz && /USING B/.test(FD.status.PS3)) { markTried(s.id, 'hidden'); if (!st.hidFb) { st.hidFb = 1; F.fb('<b>Found it.</b> Now A and B differ by more than 3% and the model sides with B. A fault that hides until you need the sensor.'); } }
      if (FD.faults.egtdrift && /safe side/.test(FD.status.EGT) && !st.egtFb) { st.egtFb = 1; F.fb("With the model off, the safe side picks the higher EGT and the temperature limit pulls thrust back: I've given up thrust for a fault that wasn't in the engine."); }
      if (FD.surge && !st.sfb) { st.sfb = 1; F.fb('<b>Surge.</b> Both pressure lines are frozen at the old value, so my acceleration ceiling was computed from a stale pressure.'); }
      if (!FD.surge) st.sfb = 0;
      if (this.visible) (st.tab ? ct : cBd).draw();
    },
    world(w) { w.fadec.inControl = FD.inControl; w.fadec.faults = FD.faults; w.fadec.health = FD.health; w.fadec.link = FD.faults.link ? 0 : 1; w.fadec.dead.A = FD.faults.apower ? 1 : 0; w.fadec.swdown = FD.faults.swboth && FD.t - FD.faults.swboth < .8 ? 1 : 0; w.n2 = (FD.used.N2 || 96) / 100; w.n1 = (FD.used.N1 || 90) / 100; w.egt = FD.used.EGT || 852; w.sel = 'eec'; },
    destroy() { FD.reset(); }
  };
};

/* ================= Bench 9: The aircraft's cut ================= */
HELP.bleed = ['Pick a phase of flight, then borrow air (bleed) and shaft power (generator). Thrust is held constant; the HUD and The bill show what it costs.', 'The map: the compressor\'s working line against its surge line. Bleed moves the line down, away from surge; shaft load moves it up.'];
BENCHES.bleed = (F, s) => {
  const st = { ph: 'to', bleed: 1.7, stage: 5, kW: 0, raise: false, tab: 0, wasOver: false };
  const NOP = { to: 100, cr: 92, id: 58 };
  F.tabs(['The map', 'The bill'], i => { st.tab = i; cmap.cv.parentNode.hidden = i !== 0; cbill.cv.parentNode.hidden = i !== 1; (i ? cbill : cmap).draw(); });
  const cmap = chartIn(F.stage, { h: stageH(190, 250), minH: 130, label: 'Compressor map: pressure ratio against airflow, with the surge line and the working line', x: { min: 40, max: 108, title: 'airflow (% of take-off)', ticks: 3 }, y: { min: 0, max: 34, title: 'pressure ratio', ticks: 2 }, pad: { l: 40, r: 12 }, render: drawMap });
  const cbill = chartIn(F.stage, { h: stageH(170, 220), minH: 130, axes: false, label: 'The bill: fuel, exhaust temperature against its limit, thrust available', render: drawBill });
  cbill.x = { min: 0, max: 1, ticks: 0 }; cbill.y = { min: 0, max: 1, ticks: 0 }; cbill.pad = { l: 0, r: 0, t: 0, b: 0 }; cbill.cv.parentNode.hidden = true;
  const hud = F.hud([['fu', 'Fuel', 'fu'], ['egt', 'EGT', 'tp'], ['sm', 'Surge margin']]);
  F.first('Move <b>Bleed</b> to two packs and watch the working line on the map.');
  const sB = mkSlider('Bleed (% of core air)', 0, 8, .1, 1.7, v => fmt(v, 1) + '%', v => { st.bleed = v; upd(); });
  const sK = mkSlider('Shaft load (generator)', 0, 500, 5, 0, v => fmt(v) + ' kW', v => { st.kW = v; upd(); });
  const c1 = h('div', { cls: 'ctl col1' }); c1.appendChild(sB.el); c1.appendChild(h('div', { cls: 'ticks', 'aria-hidden': 'true' }, '<span>one pack 1.7%</span><span>two packs 3.5%</span><span>+ anti-ice 6.5%</span>')); F.body.appendChild(c1);
  const M = F.more('More to try: the generator, the bleed port, raising idle');
  const c4 = h('div', { cls: 'ctl col1' }); c4.appendChild(sK.el); c4.appendChild(h('div', { cls: 'ticks', 'aria-hidden': 'true' }, '<span>737-size 75 kW</span><span>787-size, no bleed, 450 kW</span>'));
  const ph = mkSeg([['to', 'Take\u2011off, hot'], ['cr', 'Cruise'], ['id', 'Idle descent']], 'to', v => { st.ph = v; if (v === 'id') { st.stage = 9; port.set('9'); } port.btn('5').disabled = v === 'id'; bRaise.hidden = v !== 'id'; if (v !== 'id') { st.raise = false; bRaise.setAttribute('aria-pressed', 'false'); } st.wasOver = false; upd(); }, 'Flight phase', 'full');
  const port = mkSeg([['5', 'Stage 5 (cooler, cheaper)'], ['9', 'Stage 9 (hotter, dearer)']], '5', v => { st.stage = +v; upd(); }, 'Bleed port');
  const bRaise = mkBtn('Raise idle', () => { st.raise = !st.raise; bRaise.setAttribute('aria-pressed', String(st.raise)); upd(); }); bRaise.hidden = true;
  const c2 = h('div', { cls: 'ctl' }); c2.appendChild(ph.el); F.body.appendChild(c2);
  const c3 = h('div', { cls: 'ctl' }); c3.appendChild(port.el); c3.appendChild(bRaise); M.appendChild(c4); M.appendChild(c3);
  const pred = mkPredict('taking air out of the compressor makes surge...', ['More likely', 'Less likely', 'No different'], 1, 'Less likely. Bleed lowers the working line, away from surge. Shaft load does the opposite. Watch the map.', () => markTried(s.id, 'predict'));
  F.body.appendChild(pred);
  let R = null;
  const yS = x => 4 + 27 * Math.pow(clamp((x - 40) / 64, 0, 1.2), 1.25);
  const yW = (x, sm) => yS(x) / (1 + sm / 100);
  function drawMap(C, x) {
    if (!R) return; const xs = []; for (let v = 40; v <= 106; v += 1) xs.push(v); const op = NOP[st.ph];
    C.region(xs.map(v => [v, 40]), xs.map(v => [v, yS(v)]), { fill: 'rgba(255,79,0,.08)', hatchColor: 'rgba(255,79,0,.22)' });
    C.line(xs.map(v => [v, yS(v)]), { color: CC.acc, dash: true, width: 1.8 });
    C.tagPx('surge: the flow breaks down', C.X(42), C.Y(31), { color: CC.accT, halo: true, align: 'left' });
    C.line(xs.map(v => [v, yW(v, R.base.sm)]), { color: CC.ink3, dash: [2, 4], width: 1.5 });
    C.line(xs.map(v => [v, yW(v, R.sm)]), { color: CC.ink, width: 2.5 });
    C.tagPx(Math.abs(R.sm - R.base.sm) < .05 ? 'working line' : 'working line (dots: no cut)', C.X(66), C.Y(yW(66, R.sm)) + 14, { color: CC.ink2, align: 'left', halo: true });
    const ys = yS(op), yw = yW(op, R.sm), px = C.X(op) - 14;
    x.strokeStyle = R.sm < 8 ? CC.acc : CC.ink2; x.lineWidth = 1.5; x.beginPath(); x.moveTo(px, C.Y(ys) + 4); x.lineTo(px, C.Y(yw) - 6); x.stroke();
    C.tagPx(fmt(R.sm, 1) + ' pts', px - 6, (C.Y(ys) + C.Y(yw)) / 2, { color: R.sm < 8 ? CC.accT : CC.ink, align: 'right', font: FM, halo: true });
    C.dot(op, yw, { r: 7, color: CC.ink, ring: R.sm < 8 ? CC.acc : null });
    C.aria(`${R.base.name}: surge margin ${fmt(R.sm, 1)} points, ${R.sm > R.base.sm ? 'up' : R.sm < R.base.sm ? 'down' : 'unchanged'} from ${R.base.sm}`);
  }
  function drawBill(C, x) {
    if (!R) return; const w = C.w, H = C.h, l = Math.min(150, w * .34), bw = w - l - 18, rh = (H - 8) / 3;
    const bar = (k, lab, val, frac, col, lim, limLab) => {
      const y = 6 + k * rh, by = y + rh * .52, bh = Math.min(16, rh * .34);
      x.font = FU; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = CC.ink2; x.fillText(lab, 8, y + rh * .22, l - 10);
      x.font = FM; x.fillStyle = CC.ink; x.textAlign = 'right'; x.fillText(val, w - 10, y + rh * .22);
      x.fillStyle = 'rgba(244,241,234,.10)'; x.fillRect(8, by, w - 18, bh); x.fillStyle = col; x.fillRect(8, by, (w - 18) * clamp(frac, 0, 1), bh);
      if (lim != null) { const lx = 8 + (w - 18) * lim; x.strokeStyle = CC.acc; x.lineWidth = 2; x.setLineDash([4, 3]); x.beginPath(); x.moveTo(lx, by - 5); x.lineTo(lx, by + bh + 5); x.stroke(); x.setLineDash([]); if (limLab) { x.font = FU; x.fillStyle = CC.accT; x.textAlign = lx > w * .7 ? 'right' : 'left'; x.fillText(limLab, lx + (lx > w * .7 ? -6 : 6), by + bh + 11); } }
    };
    bar(0, 'Fuel flow', fmt(R.fuel, 3) + ' kg/s (' + fmtS(R.fuelPct, 1) + '%)', R.fuel / (R.base.fuel * 1.4), CC.fuel);
    bar(1, 'Exhaust temperature', fmt(R.egt, 0) + ' °C', (R.egt - 300) / 750, CC.temp, (R.lim - 300) / 750, 'limit ' + R.lim + ' °C');
    bar(2, 'Thrust available', fmt(R.thrAvail, 1) + '%', R.thrAvail / 100, CC.ink);
    void bw;
    C.aria(`Fuel ${fmtS(R.fuelPct, 1)}%, EGT ${fmt(R.egt, 0)} °C against a limit of ${R.lim}, thrust available ${fmt(R.thrAvail, 0)}%`);
  }
  function upd() {
    R = bleedSim.calc({ ph: st.ph, bleed: st.bleed, stage: st.stage, kW: st.kW, raise: st.raise });
    hud.set('fu', fmtS(R.fuelPct, 1) + '%'); hud.set('egt', fmt(R.egt, 0) + ' °C', R.over > 0 ? 'hot' : 'tp'); hud.set('sm', fmt(R.sm, 1) + ' pts', R.sm < 8 ? 'hot' : '');
    let t = `${R.base.name}: fuel ${fmtS(R.fuelPct, 1)}%, EGT ${fmtS(R.dEgt, 0)} °C, surge margin ${fmt(R.sm, 1)} points (${R.sm >= R.base.sm ? 'up' : 'down'} ${fmt(Math.abs(R.sm - R.base.sm), 1)}).`;
    if (st.ph === 'id' && !st.raise) t += ' Not enough pressure at stage 5 at idle: I use stage 9.';
    if (st.ph === 'to' && R.over > 0) { st.wasOver = true; t = `<b>Over the EGT limit by ${fmt(R.over, 1)} °C.</b> I must take thrust away. Can you get under it without that?`; F.first('Get under the limit <b>without</b> giving up thrust.', 'next'); }
    else if (st.ph === 'to' && st.wasOver && R.over <= 0) { markTried(s.id, 'hot'); t = `<b>Under the limit</b> without giving up thrust (${fmt(R.egt, 0)} °C). A real procedure: the bleeds-off take-off.`; F.first('Now <b>Idle descent</b>, with 300 kW of generator (under More to try).', 'next'); }
    if (st.ph === 'id' && st.bleed >= 3 && st.kW >= 300 && st.raise && R.sm > 8) { markTried(s.id, 'icing'); t = `<b>Raised idle: ${fmt(R.sm, 1)} points.</b> Back above 8. This is why idle isn't one number.`; }
    else if (st.ph === 'id' && st.kW >= 300 && !st.raise && R.sm <= 8) t = `<b>${fmt(R.sm, 1)} points: below the 8-point minimum.</b> Same generator, a quarter of the turbine power. What can I change?`;
    F.fb(t); cmap.draw(); cbill.draw();
  }
  F.onReset = () => { Object.assign(st, { ph: 'to', bleed: 1.7, stage: 5, kW: 0, raise: false, wasOver: false }); ph.set('to'); sB.set(1.7); port.set('5'); port.btn('5').disabled = false; sK.set(0); bRaise.hidden = true; bRaise.setAttribute('aria-pressed', 'false'); F.first('Move <b>Bleed</b> to two packs and watch the working line on the map.'); upd(); };
  upd(); F.fb('Hot-day take-off, one air-conditioning pack on: 1.7% of the core air goes to the cabin. EGT is under its limit, just.');
  return { world(w) { const n2 = st.ph === 'to' ? 1 : st.ph === 'cr' ? .93 : .62; w.n2 = n2; w.n1 = n1SS(n2); w.egt = R ? R.egt : 900; w.bleed.frac = st.bleed / 100; w.bleed.stage = st.stage; w.bleed.shaftKW = st.kW; w.sel = 'bleed9'; } };
};

/* ================= Bench 10: Through the cloud ================= */
HELP.ice = ['The lip: the front edge of the engine\'s intake, cut through. Supercooled droplets hit it and freeze. Anti-ice blows hot air into the ring inside it.', 'Ice vs temp: as you sweep the temperature, the strip fills in with how fast ice grows. Tap a marker button, then the strip, to mark where ice starts, where it is fastest and where it stops.'];
BENCHES.ice = (F, s) => {
  cssC();
  const I = iceSim.make();
  const st = { T: -10, lwc: .5, ai: false, power: 'climb', fly: 0, marks: {}, mk: 'start', seen: {}, crystals: false, core: 0, coreT: 0, coreMax: 0, xtalT: 0, rollT: 0, shedFlash: 0, tab: 0, stuck: [] };
  F.tabs(['The lip', 'Ice vs temp'], i => { st.tab = i; mk.hidden = i !== 1; cv.cv.parentNode.hidden = i !== 0; cs.cv.parentNode.hidden = i !== 1; (i ? cs : cv).draw(); });
  const cv = chartIn(F.stage, { h: stageH(196, 260), minH: 140, axes: false, label: 'Intake lip in cross-section with the hot-air ring inside, droplets and ice', render: draw });
  cv.x = { min: 0, max: 1, ticks: 0 }; cv.y = { min: 0, max: 1, ticks: 0 }; cv.pad = { l: 0, r: 0, t: 0, b: 0 };
  const cs = chartIn(F.stage, { h: stageH(170, 220), minH: 120, label: 'Ice growth rate against outside air temperature, filled in by your sweep', x: { min: -45, max: 5, title: 'outside air (°C)', ticks: 5 }, y: { min: 0, max: 2.6, title: 'ice growth (mm/min)', ticks: 2 }, pad: { l: 40, r: 12 }, render: drawStrip });
  cs.cv.parentNode.hidden = true;
  const hud = F.hud([['th', 'Ice on the lip'], ['sk', 'Skin'], ['sf', 'Surface']]);
  F.first('Anti-ice is off. Press <b>Fly 2 minutes</b>.');
  const row = h('div', { cls: 'bk-row' }); F.body.appendChild(row);
  row.appendChild(mkBtn('Fly 2 minutes', () => { st.fly = 12; }, 'big'));
  const tAI = mkToggle('Anti-ice', false, v => { st.ai = v; upd(); }); row.appendChild(tAI.el);
  const sT = mkSlider('Outside air temperature', -45, 5, 1, -10, v => fmt(v) + ' °C', v => { st.T = v; upd(); });
  const sL = mkSlider('Cloud water', 0, 1, .05, .5, v => fmt(v, 2) + ' g/m³', v => { st.lwc = v; upd(); });
  const c1 = h('div', { cls: 'ctl col1' }); c1.appendChild(sT.el); c1.appendChild(sL.el); F.body.appendChild(c1);
  const mk = h('div', { cls: 'b-mk' }); mk.appendChild(h('span', { cls: 'lbl' }, 'MARK WHERE ICE')); const mkSegI = mkSeg([['start', 'starts'], ['fast', 'is fastest'], ['stop', 'stops']], 'start', v => { st.mk = v; tabsTo(1); F.fb('Now tap the strip at the temperature where ice ' + { start: 'starts', fast: 'is fastest', stop: 'stops' }[v] + ', or press Mark here to use the slider\'s temperature.'); }, 'Which marker'); mk.appendChild(mkSegI.el); mk.appendChild(mkBtn('Mark here', () => place(st.T))); F.body.appendChild(mk); mk.hidden = true;
  const pw = mkSeg([['climb', 'Climb'], ['idle', 'Idle descent'], ['raised', 'Idle raised']], 'climb', v => { st.power = v; upd(); }, 'Engine power');
  const c2 = h('div', { cls: 'ctl' }); c2.appendChild(h('span', { cls: 'lbl' }, 'ENGINE POWER')); c2.appendChild(pw.el);
  const bars = h('div', { cls: 'bars', style: 'margin-top:10px' }); F.body.appendChild(bars);
  const mkBar = lab => { const b = h('div', { cls: 'hbar' }, `<div class="ht"><span>${lab}</span><b></b></div><div class="tr"><i></i></div>`); bars.appendChild(b); return b; };
  const bN = mkBar('Heat needed to keep the lip dry'), bS = mkBar('Heat my hot air can supply');
  const M = F.more('More to try: engine power, ice crystals at altitude'); M.appendChild(c2);
  M.appendChild(h('p', { cls: 'bk-note' }, 'High above a thunderstorm the cloud is all ice crystals. They don\'t stick to the cold lip; they melt in the warm core and freeze there. Hold core ice under 6 for two minutes at idle descent.'));
  const xt = h('div', { cls: 'bk-row' }); const bX = mkBtn('Ice crystals at altitude', () => { st.crystals = !st.crystals; bX.setAttribute('aria-pressed', String(st.crystals)); Object.assign(st, { core: 0, coreT: 0, xtalT: 0, coreMax: 0 }); upd(); }); const bDoors = mkBtn('Open bleed doors', () => { if (!st.crystals) return; st.core = Math.max(0, st.core - 3); st.dip = 1.5; F.fb('<b>Bleed doors open:</b> core ice dumped overboard, at the cost of a brief 2% thrust dip.'); }); xt.appendChild(bX); xt.appendChild(bDoors); M.appendChild(xt);
  const kvX = mkKV([['ci', 'Core ice'], ['eg', 'EGT change']]); M.appendChild(kvX.el);
  let C0 = null;
  const params = () => ({ T: st.crystals ? -50 : st.T, lwc: st.crystals ? 0 : st.lwc, ai: st.ai, power: st.power });
  const tabsTo = i => { const tb = $('.bk-tabs', F.stage); if (tb && st.tab !== i) $$('button', tb)[i].click(); };
  const rateAt = T => iceSim.calc({ T, lwc: st.lwc, ai: false, power: st.power }).mmPerMin;
  function place(T) { st.marks[st.mk] = T; const nx = { start: 'fast', fast: 'stop', stop: 'stop' }[st.mk]; checkMarks(); if (st.mk !== 'stop' || st.marks[nx] == null) { st.mk = nx; mkSegI.set(nx); } cs.draw(); }
  cs.cv.addEventListener('click', e => { const r = cs.cv.getBoundingClientRect(); const T = Math.round(clamp(cs.iX(e.clientX - r.left), -45, 5)); place(T); });
  function checkMarks() { const m = st.marks; const ok = m.start != null && m.fast != null && m.stop != null && Math.abs(m.start + 3) <= 4 && Math.abs(m.fast + 8) <= 4 && Math.abs(m.stop + 40) <= 4; F.fb((ok ? '<b>Right.</b> ' : '') + `Marked: starts ${m.start != null ? fmt(m.start) + ' °C' : '?'}, fastest ${m.fast != null ? fmt(m.fast) + ' °C' : '?'}, stops ${m.stop != null ? fmt(m.stop) + ' °C' : '?'}.` + (ok ? ' Starts a few degrees below zero, fastest from about −8 °C down to −30 °C, gone by −40 °C: too cold for liquid water.' : (Object.keys(st.seen).length < 25 ? ' Sweep the temperature slider end to end to fill in the strip.' : ''))); if (ok) markTried(s.id, 'sweep'); }
  function drawStrip(C, x) {
    C.y.max = Math.max(1, Math.ceil(rateAt(-20) * 1.15 * 2) / 2);
    const keys = Object.keys(st.seen).map(Number).sort((a, b) => a - b), bw = Math.max(2, (C.X(1) - C.X(0)) - 1);
    x.fillStyle = 'rgba(143,208,255,.75)'; C.clip(() => keys.forEach(T => { const r = rateAt(T); x.fillRect(C.X(T) - bw / 2, C.Y(r), bw, C.Y(0) - C.Y(r)); }));
    if (keys.length < 3) C.tagPx('sweep the temperature slider', C.X(-44), C.Y(C.y.max * .8), { align: 'left', color: CC.ink2, halo: true });
    C.vline(st.T, null, { color: CC.ink3, dash: false, width: 1 });
    [['start', 'starts'], ['fast', 'fastest'], ['stop', 'stops']].forEach(([k, t], j) => { const T = st.marks[k]; if (T == null) return; const px = C.X(T); x.strokeStyle = CC.ink; x.lineWidth = 2; x.beginPath(); x.moveTo(px, C.pad.t); x.lineTo(px, C.Y(0)); x.stroke(); C.tagPx(t, px + (T < -38 ? 4 : -4), C.pad.t + 8 + j * 18, { align: T < -38 ? 'left' : 'right', color: CC.ink, bg: true }); });
    C.aria(`${keys.length} temperatures swept. Markers: ` + ['start', 'fast', 'stop'].map(k => k + ' ' + (st.marks[k] != null ? st.marks[k] + ' °C' : 'not set')).join(', '));
  }
  /* the lip, drawn big: leading edge on the left, droplets streaming in, a crust that grows from them */
  function draw(C, x) {
    const w = C.w, H = C.h, c = C0 || iceSim.calc(params());
    const R = Math.min(H * .34, w * .17), cx = Math.max(R * 2.4, w * .36), cy = H * .48;
    const k = clamp(I.thick / 12, 0, 1), cr = R + 4 + k * R * .9, glaze = st.T > -8;
    /* hot-air duct glow */
    if (st.ai) { const g = x.createRadialGradient(cx + R * .25, cy, 2, cx + R * .25, cy, R * 1.6); g.addColorStop(0, rampCSS(tOfT(AI_SUP[st.power][1]), .55)); g.addColorStop(1, 'rgba(255,120,40,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx + R * .25, cy, R * 1.6, 0, 7); x.fill(); }
    /* droplets (or crystals) streaming at the lip */
    const n = st.crystals ? 26 : Math.round(46 * st.lwc), span = cx - R - 8;
    for (let i = 0; i < n; i++) { const yy = cy + ((i * 37) % 100 - 50) / 50 * R * 1.55, ph = ((i * 53) / 97 + APP.t * (.55 + (i % 3) * .1)) % 1, xx = ph * span; const hitR = Math.hypot(xx - cx, yy - cy) < cr + 3; if (hitR) continue;
      if (st.crystals) { x.fillStyle = 'rgba(244,241,234,.7)'; x.fillRect(xx, yy, 3, 3); } else { x.fillStyle = 'rgba(143,208,255,.8)'; x.beginPath(); x.arc(xx, yy, 2.2, 0, 7); x.fill(); } }
    /* crust */
    if (I.thick > .05) {
      x.fillStyle = glaze ? 'rgba(206,232,255,.92)' : 'rgba(250,252,255,.96)'; x.beginPath();
      if (glaze) { const hk = cr - R; x.moveTo(cx, cy - R - 4); x.quadraticCurveTo(cx - R * .7 - hk * 1.4, cy - R - hk * .9, cx - R - hk * .6, cy - R * .2); x.lineTo(cx - R - hk * .3, cy + R * .2); x.quadraticCurveTo(cx - R * .7 - hk * 1.4, cy + R + hk * .9, cx, cy + R + 4); }
      else { x.moveTo(cx, cy - R * .95); x.quadraticCurveTo(cx - cr * 1.05, cy - R * .5, cx - cr, cy); x.quadraticCurveTo(cx - cr * 1.05, cy + R * .5, cx, cy + R * .95); }
      x.closePath(); x.fill();
      x.fillStyle = 'rgba(143,208,255,.9)'; for (let i = 0; i < 18; i++) { const a = Math.PI * (.55 + i / 17 * .9), rr = R + 3 + ((i * 7) % 5) / 5 * (cr - R); x.fillRect(cx + rr * Math.cos(a) - 1, cy + rr * Math.sin(a) - 1, 2, 2); }
    }
    /* lip skin: a D shape, coloured by its temperature */
    const skin = st.ai ? rampCSS(tOfT(c.skinT + 40)) : '#9aa3ad';
    x.lineWidth = Math.max(8, R * .22); x.lineCap = 'round'; x.strokeStyle = skin; x.beginPath(); x.arc(cx, cy, R, Math.PI / 2, Math.PI * 1.5); x.lineTo(w - 10, cy - R * 1.05); x.moveTo(cx, cy + R); x.lineTo(w - 10, cy + R * .85); x.stroke();
    x.lineWidth = 2; x.strokeStyle = CC.ink3; x.beginPath(); x.moveTo(cx + R * .55, cy - R * .8); x.lineTo(cx + R * .55, cy + R * .8); x.stroke();
    x.beginPath(); x.arc(cx + R * .2, cy, R * .22, 0, 7); x.fillStyle = st.ai ? rampCSS(tOfT(AI_SUP[st.power][1])) : '#3a3f47'; x.fill();
    /* runback water */
    if (st.ai && /Wet/.test(c.surface)) { x.strokeStyle = 'rgba(143,208,255,.85)'; x.lineWidth = 2; for (let i = 0; i < 4; i++) { const ph = (APP.t * .7 + i / 4) % 1, xx = cx + R * .2 + ph * (w - cx - R * .4); x.beginPath(); x.moveTo(xx, cy - R * 1.05 - 6); x.lineTo(xx + 10, cy - R * 1.05 - 6); x.stroke(); } }
    /* labels in fixed slots */
    x.font = FU; x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillStyle = CC.ink2;
    x.fillText(st.crystals ? 'ice crystals' : 'supercooled droplets', 8, 14);
    x.textAlign = 'right'; x.fillText('to the fan →', w - 8, H - 12);
    x.fillText(st.ai ? 'hot-air ring ' + AI_SUP[st.power][1] + ' °C' : 'hot-air ring (off)', w - 8, 14);
    if (I.thick > .3) { x.textAlign = 'left'; x.fillStyle = CC.ink; x.fillText((glaze ? 'glaze ice, growing horns' : 'rime ice') + ' · ' + fmt(I.thick, 1) + ' mm', 8, H - 12); }
    if (st.shedFlash > 0) { x.fillStyle = `rgba(255,79,0,${st.shedFlash * .6})`; x.fillRect(cx + R, 0, w - cx - R, H); x.fillStyle = CC.ink; x.textAlign = 'center'; x.font = FU6; x.fillText('ICE SHED INTO THE FAN', (cx + R + w) / 2, cy); }
    C.aria(`${fmt(I.thick, 1)} mm of ice on the lip; skin ${fmt(c.skinT, 0)} °C; surface ${c.surface}`);
  }
  function upd() { C0 = iceSim.calc(params()); if (!st.crystals) st.seen[st.T] = 1; refresh(); cv.draw(); if (st.tab) cs.draw(); }
  function refresh() {
    const c = C0, mx = Math.max(c.Qneed, c.Qai, 80);
    $('b', bN).textContent = fmt(c.Qneed, 0) + ' kW'; $('.tr i', bN).style.width = 100 * c.Qneed / mx + '%';
    $('b', bS).textContent = st.ai ? fmt(c.Qai, 0) + ' kW' : '0 kW (anti-ice off)'; $('.tr i', bS).style.width = (st.ai ? 100 * c.Qai / mx : 0) + '%'; bS.classList.toggle('over', st.ai && c.Qai < c.Qneed);
    hud.set('th', fmt(I.thick, 1) + ' mm', I.thick > 4 ? 'hot' : ''); hud.set('sk', fmt(c.skinT, 0) + ' °C'); hud.set('sf', c.surface, c.surface === 'Icing' ? 'hot' : '');
    kvX.set('ci', st.crystals ? fmt(st.core, 1) + ' / 10' : '---', st.core >= 6 ? 'hot' : ''); kvX.set('eg', st.ai ? '+' + (st.power === 'climb' ? 12 : 15) + ' °C' : '0 °C');
  }
  F.onReset = () => { Object.assign(I, { thick: 0, t: 0, aiT: null, shed: null, events: [], prevAi: false }); Object.assign(st, { T: -10, lwc: .5, ai: false, power: 'climb', fly: 0, crystals: false, core: 0 }); sT.set(-10); sL.set(.5); tAI.set(false); pw.set('climb'); bX.setAttribute('aria-pressed', 'false'); upd(); F.first('Anti-ice is off. Press <b>Fly 2 minutes</b>.'); F.fb('Reset: cloud at −10 °C, 0.5 g/m³, anti-ice off.'); };
  upd(); F.fb('Cloud at −10 °C holding 0.5 g of water per cubic metre: droplets colder than ice, still liquid, waiting for something to land on.');
  return {
    tick(dt) {
      const sp = st.fly > 0 ? 10 : 1, ddt = dt * sp; if (st.fly > 0) { st.fly = Math.max(0, st.fly - dt); if (!st.fly && !st.ai && I.thick > 1) F.first('Two minutes, ' + fmt(I.thick, 1) + ' mm. Fly again, then switch <b>Anti-ice</b> on.', 'next'); }
      const before = I.events.length; const c = I.step(ddt, params()); C0 = c;
      if (I.events.length > before) { const e = I.events[I.events.length - 1]; st.shedFlash = .6; world.vib.u = (world.vib.u || 0) + 300; APP.shedFx = now(); F.fb(`<b>Ice shed into the fan</b>: ${fmt(e.mm, 1)} mm, as one piece.` + (e.type === 'shed' ? ' Late is worse than early. Heat first, cloud second.' : ' It grew until it broke off by itself.')); if (e.type === 'shed' && e.mm > 4) { markTried(s.id, 'late'); F.first('Now sweep the temperature and mark where ice starts, peaks and stops.', 'next'); } }
      st.shedFlash = Math.max(0, st.shedFlash - dt);
      if (st.ai && st.T <= -6 && st.T >= -10 && Math.abs(st.lwc - .6) < .06) { st.descTried = st.descTried || {}; st.descTried[st.power] = 1; if (Object.keys(st.descTried).length >= 3) markTried(s.id, 'descent'); }
      if (st.crystals) {
        st.coreT += ddt; const per = st.power === 'climb' ? 20 : 8; while (st.coreT >= per) { st.coreT -= per; st.core += 1; if (st.core >= 6 && st.core < 7 && !st.rolled) { st.rolled = 1; APP.surgeFx = now(); world.bang = 1; st.rollT = 5; F.fb('<b>Core ice shed into the HP compressor</b>: N1 rolled back 15% for 5 s and the compressor surged once.'); } if (st.core >= 10) { F.fb('<b>Flame-out.</b> Core ice reached 10. Open the bleed doors earlier.'); st.core = 10; } }
        if (st.core < 6) st.rolled = 0; st.coreMax = Math.max(st.coreMax, st.core);
        st.xtalT += ddt; if (st.power !== 'climb' && st.xtalT >= 120 && st.coreMax < 6) markTried(s.id, 'crystals');
      }
      st.rollT = Math.max(0, (st.rollT || 0) - ddt); st.dip = Math.max(0, (st.dip || 0) - dt);
      refresh(); if (this.visible) (st.tab ? cs : cv).draw();
      if (!st.crystals && st.fly > 0) F.fb(`Flying at 10× time: ice ${fmt(I.thick, 1)} mm, growing ${fmt(c.rateMm, 2)} mm a minute. Surface: ${c.surface}.`);
    },
    world(w) { w.ice.thick = I.thick; w.ice.skinT = C0 ? C0.skinT : -7; w.ice.on = st.ai ? 1 : 0; w.ice.cloud = st.crystals ? .3 : st.lwc; w.ice.shed = st.shedFlash; const n2 = st.power === 'climb' ? .95 : st.power === 'raised' ? .7 : .62; w.n2 = n2; w.n1 = n1SS(n2) * (st.rollT > 0 ? .85 : 1) * (st.dip > 0 ? .98 : 1); w.egt = egtSS(n2) + (st.ai ? (st.power === 'climb' ? 12 : 15) : 0); w.bleed.antiIce = st.ai ? 1 : 0; w.sel = 'aiduct'; }
  };
};

/* ================= Bench 11: Listen ================= */
HELP.vib = ['Spectrum: the raw pickup signal (top) is a mess; its spectrum (below) shows clean peaks. Sweep the fan speed through 2,900 rpm to find the critical speed.', 'Balance: measure, add a trial weight, work out the fix, fit it. Oil: fly 25 hours at a time and decide when the engine comes off.'];
BENCHES.vib = (F, s) => {
  const st = { tab: 0, rpm: 4600, u: 1200, phiU: 40 + Math.round(Math.random() * 280), track: false, t0: 0, peakTapped: false, trk: [], bal: { step: 0, V0: null, V1: null, W: [0, 0], guess: null, holes: new Array(12).fill(0) }, oil: makeOil(Date.now() & 0xfff) };
  const sh = (i, j) => i === j;
  F.tabs(['Spectrum', 'Balance it', 'The oil'], i => { st.tab = i; show(); });
  const cRaw = chartIn(F.stage, { h: stageH(64, 80), minH: 52, label: 'Raw pickup signal, a quarter of a second', x: { min: 0, max: .25, ticks: 0 }, y: { min: -8, max: 8, ticks: 0 }, pad: { l: 8, r: 8, t: 6, b: 6 }, render: drawRaw });
  const cSp = chartIn(F.stage, { h: stageH(150, 210), minH: 110, label: 'Spectrum 0 to 400 Hz', x: { min: 0, max: 400, title: 'frequency (Hz)' }, y: { min: 0, max: 8, title: 'vibration', ticks: 3 }, pad: { l: 36, r: 12 }, render: drawSp });
  const cPol = chartIn(F.stage, { h: stageH(200, 260), minH: 150, axes: false, label: 'Polar plot of the fan seen from the front, 0° at the top', render: drawPol });
  cPol.x = { min: -1.3, max: 1.3, ticks: 0 }; cPol.y = { min: -1.3, max: 1.3, ticks: 0 }; cPol.pad = { l: 0, r: 0, t: 0, b: 0 };
  const cOil = chartIn(F.stage, { h: stageH(170, 220), minH: 120, label: 'Particles caught per 25 hours and core vibration', x: { min: 0, max: 600, title: 'flight hours' }, y: { min: 0, max: 30, title: 'particles · vibration ×20', ticks: 3 }, pad: { l: 36, r: 12 }, render: drawOil });
  const hud = F.hud([['a', 'Fan peak'], ['b', 'Core peak'], ['c', 'Speed']]);
  const pA = h('div'), pB = h('div'), pC = h('div'); [pA, pB, pC].forEach(p => F.body.appendChild(p));
  /* A: spectrum */
  const sR = mkSlider('Fan speed N1', 1000, 5200, 10, 4600, v => fmt(v) + ' rpm', v => { st.rpm = v; });
  const sU = mkSlider('Unbalance', 0, 2000, 10, 1200, v => fmt(v) + ' g·cm', v => { st.u = v; });
  const tTr = mkToggle('Tracking filter', false, v => { st.track = v; if (v && st.peakTapped) { markTried(s.id, 'peak'); F.first('Sweep <b>Fan speed</b> down through 2,900 rpm and mark the critical speed.', 'next'); } });
  const cA1 = h('div', { cls: 'ctl col1' }); cA1.appendChild(sR.el); pA.appendChild(cA1);
  const cA2 = h('div', { cls: 'ctl' }); cA2.appendChild(tTr.el); cA2.appendChild(mkBtn('Mark critical speed', () => { const ok = Math.abs(st.rpm - 2900) <= 100; F.fb(ok ? `<b>${fmt(st.rpm)} rpm.</b> About 2,900 rpm: the peak swells and the angle swings through 90°. Fly through it, never park on it.` : `${fmt(st.rpm)} rpm: look for where the fan peak is biggest and the tracking angle swings fastest.`); if (ok) { markTried(s.id, 'crit'); F.first('Now the <b>Balance it</b> tab: fix the bird\'s damage.', 'next'); } })); pA.appendChild(cA2);
  const cA3 = h('div', { cls: 'ctl col1' }); cA3.appendChild(sU.el); F.more('More to try: change the unbalance').appendChild(cA3);
  cSp.cv.addEventListener('click', e => { if (st.tab) return; const r = cSp.cv.getBoundingClientRect(); const f = cSp.iX(e.clientX - r.left); if (Math.abs(f - st.rpm / 60) < 12) { st.peakTapped = true; F.fb(`<b>That's the fan:</b> ${fmt(st.rpm / 60, 1)} Hz, once per turn. Now switch the tracking filter on.`); F.first('Switch the <b>Tracking filter</b> on.', 'next'); if (st.track) markTried(s.id, 'peak'); } else F.fb('Not that one. The fan peak sits at fan speed ÷ 60.'); });
  let sig = null, spec = null;
  function compute() { st.t0 += .25; sig = vibSim.signal({ rpm: st.rpm, u: st.u, phiU: st.phiU, W: st.bal.W }, (st.t0 * 1000) | 0); spec = vibSim.spectrum(sig.x); st.trk.push(vibSim.track(sig.x, sig.f1)); if (st.trk.length > 4) st.trk.shift(); }
  function avgTrack() { let I = 0, Q = 0; st.trk.forEach(t => { I += t.amp * Math.cos(t.ph); Q += t.amp * Math.sin(t.ph); }); I /= st.trk.length; Q /= st.trk.length; return { amp: Math.hypot(I, Q), ph: ((Math.atan2(Q, I) / DEGR) % 360 + 360) % 360 }; }
  function drawRaw(C, x) { if (!sig) return; const pts = []; for (let i = 0; i < 512; i++) pts.push([i / 2048, sig.x[i]]); C.line(pts, { color: CC.ink2, width: 1.1 }); C.tagPx('raw pickup', C.w - 8, 10, { align: 'right', color: CC.ink2, halo: true }); }
  function drawSp(C) {
    if (!spec) return; const pts = []; for (let k = 0; k <= 200; k++) pts.push([k * 2, spec[k]]); C.y.max = Math.max(6, Math.ceil(Math.max(...spec.slice(0, 200)) + 1));
    C.hline(4, 'advisory 4.0', { below: true }); C.line(pts, { color: CC.ink, width: 1.5 });
    const f1 = st.rpm / 60, f2 = (8700 + 1.11 * st.rpm) / 60, a1 = spec[Math.round(f1 / 2)], a2 = spec[Math.round(f2 / 2)];
    /* peak labels sit above their own peak and never on the advisory line's right end */
    const ly = a => { const y = Math.min(C.y.max * .97, a + .7); return Math.abs(y - 4) < .9 ? (y > 4 ? 4.9 : 3.1) : y; };
    C.tag('fan ' + fmt(f1, 0) + ' Hz', f1, ly(a1), { color: CC.ink, align: f1 > 280 ? 'right' : 'left', halo: true, dy: -10 });
    if (f2 < 400) C.tag('core ' + fmt(f2, 0) + ' Hz', f2, ly(a2) + (Math.abs(f2 - f1) < 70 ? 1.2 : 0), { color: CC.ink2, align: f2 > 280 ? 'right' : 'left', halo: true, dy: -10 });
    C.aria(`Fan peak ${fmt(f1, 0)} Hz, ${fmt(a1, 1)} units`);
  }
  /* B: balance */
  const steps = h('div', { cls: 'bk-row' }); pB.appendChild(steps);
  const bS = ['1 Measure', '2 Add 30 g at 0°', '3 Work out the fix', '4 Fit it'].map((t, i) => { const b = mkBtn(t, () => balStep(i + 1)); steps.appendChild(b); return b; });
  const entry = h('div', { cls: 'ansrow' }, `<label class="lbl" for="balM">Correction mass (g)</label><input id="balM" type="number" step="0.5" min="0" max="120"><label class="lbl" for="balA">at angle (°)</label><input id="balA" type="number" step="1" min="0" max="359">`); pB.appendChild(entry);
  const Vnow = () => vibSim.vec({ rpm: 4600, u: st.u, phiU: st.phiU, W: st.bal.W });
  const ang = v => ((Math.atan2(v[1], v[0]) / DEGR) % 360 + 360) % 360;
  function balStep(n) {
    const B = st.bal;
    if (n === 1) { B.W = [0, 0]; B.holes.fill(0); B.V0 = Vnow(); B.step = 1; B.V1 = null; B.fix = null; F.fb(`Measured: <b>${fmt(Math.hypot(...B.V0), 2)} units at ${fmt(ang(B.V0), 0)}°</b>. Where is the heavy spot? Tap the fan.`); F.first('Predict: <b>tap the fan</b> where you think the heavy spot is.', 'next'); B.asking = true; }
    else if (n === 2 && B.step >= 1) { B.W = [750, 0]; B.V1 = Vnow(); B.step = 2; F.fb(`With 30 g at 0°: <b>${fmt(Math.hypot(...B.V1), 2)} units at ${fmt(ang(B.V1), 0)}°</b>. The trial weight moved the arrow. Now work out the fix.`); F.first('Press <b>3 Work out the fix</b>.', 'next'); }
    else if (n === 3 && B.step >= 2) {
      const al = vibSim.cdiv([B.V1[0] - B.V0[0], B.V1[1] - B.V0[1]], [750, 0]); const Wc = vibSim.cdiv([-B.V0[0], -B.V0[1]], al); B.fix = Wc; B.step = 3; const hs = vibSim.split(Wc);
      if (S.depth >= 4) F.fb('Your turn: α = (V1 − V0) / W_trial, then W = −V0 / α. Enter the mass (grams at 25 cm) and angle, then press 4. I\'ll split it across the two nearest holes.');
      else F.fb(`The trial weight moved the arrow this much, this way; so one gram here moves it that much. To cancel the arrow: <b>${fmt(Math.hypot(...Wc) / 25, 1)} g at ${fmt(ang(Wc), 0)}°</b>, split as ${fmt(hs[0][1], 1)} g at ${hs[0][0]}° and ${fmt(hs[1][1], 1)} g at ${hs[1][0]}°.`);
      F.first('Press <b>4 Fit it</b>.', 'next');
    }
    else if (n === 4 && B.step >= 3) {
      let Wc = B.fix; if (S.depth >= 4) { const m = +$('#balM').value, a = +$('#balA').value; if (!(m > 0)) { F.fb('Enter a mass and an angle first.'); return; } Wc = [m * 25 * Math.cos(a * DEGR), m * 25 * Math.sin(a * DEGR)]; }
      const hs = vibSim.split(Wc); B.holes.fill(0); hs.forEach(([a, g]) => B.holes[(a / 30) % 12] += g);
      B.W = [0, 0]; B.holes.forEach((g, i) => { B.W[0] += g * 25 * Math.cos(i * 30 * DEGR); B.W[1] += g * 25 * Math.sin(i * 30 * DEGR); });
      const res = Math.hypot(...Vnow()); B.step = 4;
      F.fb(res < .5 ? `<b>Residual ${fmt(res, 2)} units.</b> One trial run, and the fan is quiet.` : `Residual ${fmt(res, 2)} units. Not under 0.5 yet: check the angle and mass.`);
      if (res < .5) { markTried(s.id, 'bal'); F.first('Last: the <b>Oil</b> tab.', 'next'); }
    }
    else F.fb('Do the steps in order: 1, 2, 3, 4.');
    cPol.draw(); upB();
  }
  cPol.cv.addEventListener('click', e => { const B = st.bal; if (!B.asking) return; const r = cPol.cv.getBoundingClientRect(); const px = cPol.iX(e.clientX - r.left), py = cPol.iY(e.clientY - r.top); B.guess = ((Math.atan2(px, py) / DEGR) + 360) % 360; B.asking = false; markTried(s.id, 'heavy'); F.fb(`You tapped ${fmt(B.guess, 0)}°. <b>The heavy spot is at ${fmt(st.phiU, 0)}°</b> (dashed). Above its critical speed a rotor spins about its centre of mass, so the heavy side sits on the inside of the whirl. That's why we never guess: we add a known weight and see what changes.`); F.first('Press <b>2 Add 30 g at 0°</b>.', 'next'); cPol.draw(); });
  function drawPol(C, x) {
    const cx = C.X(0), cy = C.Y(0), R = (C.X(1) - cx) * .86, B = st.bal;
    x.strokeStyle = CC.line; x.lineWidth = 1; [.33, .66, 1].forEach(k => { x.beginPath(); x.arc(cx, cy, R * k, 0, 7); x.stroke(); });
    for (let i = 0; i < 12; i++) { const a = i * 30 * DEGR, px = cx + R * 1.1 * Math.sin(a), py = cy - R * 1.1 * Math.cos(a); x.beginPath(); x.arc(px, py, 5 + B.holes[i] / 6, 0, 7); x.fillStyle = B.holes[i] > 0 ? CC.ink : 'rgba(244,241,234,.15)'; x.fill(); if (B.holes[i] > 0) C.tagPx(fmt(B.holes[i], 0) + ' g', px + (Math.sin(a) >= 0 ? 12 : -12), py, { font: FM, align: Math.sin(a) >= 0 ? 'left' : 'right', color: CC.ink, halo: true }); }
    C.tagPx('0°', cx + 10, cy - R * 1.1, { color: CC.ink2, halo: true });
    const scale = R / 5, arr = (v, col) => { const a = ang(v) * DEGR, m = Math.min(5, Math.hypot(...v)) * scale, ex = cx + m * Math.sin(a), ey = cy - m * Math.cos(a); x.strokeStyle = col; x.lineWidth = 2.5; x.beginPath(); x.moveTo(cx, cy); x.lineTo(ex, ey); x.stroke(); x.beginPath(); x.arc(ex, ey, 4, 0, 7); x.fillStyle = col; x.fill(); };
    if (B.V0) arr(B.V0, CC.ink); if (B.V1) arr(B.V1, CC.a); if (B.step === 4) arr(Vnow(), CC.fuel);
    if (B.guess != null) { const a = B.guess * DEGR; x.strokeStyle = CC.acc; x.lineWidth = 2; x.beginPath(); x.arc(cx + R * .9 * Math.sin(a), cy - R * .9 * Math.cos(a), 10, 0, 7); x.stroke(); const b = st.phiU * DEGR; x.setLineDash([4, 3]); x.beginPath(); x.arc(cx + R * .9 * Math.sin(b), cy - R * .9 * Math.cos(b), 14, 0, 7); x.stroke(); x.setLineDash([]); }
    if (B.step === 3 && S.depth < 4 && B.fix) { const a = ang(B.fix) * DEGR; x.strokeStyle = CC.fuel; x.setLineDash([3, 3]); x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + R * .8 * Math.sin(a), cy - R * .8 * Math.cos(a)); x.stroke(); x.setLineDash([]); }
    x.font = FU; x.textAlign = 'left'; x.textBaseline = 'middle'; [[CC.ink, 'as found', B.V0], [CC.a, 'with trial weight', B.V1], [CC.fuel, 'after the fix', B.step === 4]].forEach(([c, t, on], k) => { if (!on) return; x.fillStyle = c; x.fillRect(6, 12 + k * 20, 12, 3); x.fillStyle = CC.ink2; x.fillText(t, 22, 13 + k * 20); });
  }
  function upB() { const B = st.bal, V = Vnow(); if (st.tab === 1) { hud.set('a', B.V0 ? fmt(Math.hypot(...(B.step >= 4 ? V : B.step >= 2 ? B.V1 : B.V0)), 2) + ' u' : '---'); hud.set('b', B.holes.some(g => g > 0) ? B.holes.map((g, i) => g > 0 ? fmt(g, 0) + ' g @ ' + i * 30 + '°' : null).filter(Boolean).join(', ') : 'none'); hud.set('c', B.step >= 4 ? fmt(Math.hypot(...V), 2) + ' u' : '---', B.step >= 4 && Math.hypot(...V) < .5 ? '' : ''); } entry.hidden = S.depth < 4; }
  /* C: oil */
  const cC = h('div', { cls: 'bk-row' }); [mkBtn('Fly 25 hours', () => { st.oil.fly(); oilFb(); }, 'big'), mkBtn('Inspect the plug', () => { st.inspect = true; const lh = st.oil.hist[st.oil.hist.length - 1]; F.fb(lh ? (lh.flakes > 0 ? '<b>Bright flat flakes</b> among the fuzz: bearing surface fatigue.' : 'Fine grey fuzz: normal wear.') : 'Nothing yet. Fly some hours first.'); }), mkBtn('Remove the engine', () => { st.oil.remove(); oilFb(); }), mkBtn('New engine', () => { st.oil = makeOil(Date.now() & 0xfff); st.inspect = false; F.fb('A fresh engine. Fly 25 hours at a time.'); cOil.draw(); })].forEach(b => cC.appendChild(b)); pC.appendChild(cC);
  function oilFb() { const O = st.oil, d = O.done; if (!d) { const lh = O.hist[O.hist.length - 1]; F.fb(`${O.t} h: ${lh.fuzz + lh.flakes} particles caught, core vibration ${fmt(lh.vib, 2)}.`); }
    else if (d.type === 'fail') F.fb(`<b>IN-FLIGHT SHUTDOWN</b> at ${O.t} h. The oil told you ${fmt(O.t - (O.hist.find(q => q.flakes > 0) || { t: O.t }).t)} hours ago. Vibration only spoke up at the end.`);
    else if (d.type === 'early') F.fb('<b>Unnecessary removal.</b> A shop visit is hugely expensive; fuzz is normal.');
    else if (d.type === 'good') { F.fb(`<b>Well judged:</b> ${fmt(d.used)} hours of warning used, ${fmt(d.left)} left in hand.`); markTried(s.id, 'oil'); }
    else F.fb(`Removed with only ${fmt(d.left)} hours left: lucky. Act on the first flakes.`);
    oilHud(); cOil.draw(); }
  function oilHud() { if (st.tab !== 2) return; const O = st.oil, lh = O.hist[O.hist.length - 1]; hud.set('a', fmt(O.t) + ' h'); hud.set('b', lh ? String(lh.fuzz + lh.flakes) + (lh.flakes ? ', flakes' : '') : '---', lh && lh.flakes ? 'hot' : ''); hud.set('c', lh ? fmt(lh.vib, 2) : '---'); }
  function drawOil(C, x) { const O = st.oil; O.hist.forEach(q => { const x0 = C.X(q.t - 22), x1 = C.X(q.t - 3); x.fillStyle = 'rgba(244,241,234,.35)'; const yf = C.Y(Math.min(30, q.fuzz)); x.fillRect(x0, yf, x1 - x0, C.Y(0) - yf); if (q.flakes) { const y2 = C.Y(Math.min(30, q.fuzz + q.flakes)); x.fillStyle = CC.oil; x.fillRect(x0, y2, x1 - x0, yf - y2); } }); const v = O.hist.map(q => [q.t, q.vib * 20]); C.line(v, { color: CC.ink }); if (v.length) C.endLabel(v, 'vibration', CC.ink); if (O.hist.some(q => q.flakes)) C.tagPx('gold: flakes', C.pad.l + 6, C.pad.t + 8, { color: CC.oil, halo: true }); if (!O.hist.length) C.tagPx('fly 25 hours at a time', C.X(300), C.Y(15), { align: 'center', color: CC.ink2, halo: true }); }
  const HL = [['Fan peak', 'Core peak', 'Fan speed'], ['Measured', 'Weights fitted', 'Residual'], ['Flown', 'Particles caught', 'Vibration']];
  function show() {
    const t = st.tab; [cRaw, cSp].forEach(c => c.cv.parentNode.hidden = !sh(t, 0)); cPol.cv.parentNode.hidden = !sh(t, 1); cOil.cv.parentNode.hidden = !sh(t, 2);
    pA.hidden = t !== 0; pB.hidden = t !== 1; pC.hidden = t !== 2; ['a', 'b', 'c'].forEach((k, j) => { firstHUD(hud, k, HL[t][j]); hud.set(k, '---'); });
    F.first(['Tap the <b>fan peak</b> on the spectrum: the one that moves with fan speed.', 'Press <b>1 Measure</b>.', 'Press <b>Fly 25 hours</b>, again and again. Decide when the engine comes off.'][t]);
    F.fb(['Cruise at 4,600 rpm. The bird left 1,200 g·cm of unbalance. The raw signal is a mess; the spectrum is not.', 'The fan has 12 balance holes, 30° apart. One measurement, one trial weight, one fix.', 'Each 25 hours the magnetic plug in the oil catches particles. Fuzz is normal; flakes are not.'][t]);
    requestAnimationFrame(() => { (t === 0 ? [cRaw, cSp] : t === 1 ? [cPol] : [cOil]).forEach(c => c.draw()); F.fit(); }); upB(); oilHud();
  }
  F.onReset = () => { st.rpm = 4600; st.u = 1200; sR.set(4600); sU.set(1200); tTr.set(false); st.track = false; st.bal = { step: 0, V0: null, V1: null, W: [0, 0], guess: null, holes: new Array(12).fill(0) }; show(); };
  show();
  let acc = 0;
  return {
    tick(dt) {
      acc += dt; if (acc >= .25 && st.tab === 0) { acc = 0; compute(); const tr = avgTrack(); hud.set('a', st.track ? fmt(tr.amp, 1) + ' u at ' + fmt(tr.ph, 0) + '°' : fmt(spec[Math.round(st.rpm / 120)], 1) + ' u', spec[Math.round(st.rpm / 120)] > 4 ? 'hot' : ''); hud.set('b', fmt(spec[Math.round((8700 + 1.11 * st.rpm) / 120)] || 0, 1) + ' u'); hud.set('c', fmt(st.rpm) + ' rpm'); if (this.visible) { cRaw.draw(); cSp.draw(); } }
    },
    world(w) { const W = st.bal.W, U = [st.u * Math.cos(st.phiU * DEGR) + W[0], st.u * Math.sin(st.phiU * DEGR) + W[1]]; w.vib.u = Math.hypot(...U); w.vib.phase = st.phiU; w.vib.orbit = clamp(vibSim.a1(Math.hypot(...U), st.tab === 0 ? st.rpm : 4600) / 6, 0, 1); w.vib.trim = st.bal.holes.some(g => g > 0) ? 1 : 0; w.vib.chips = st.oil.hist.length ? st.oil.hist[st.oil.hist.length - 1].flakes : 0; w.n1 = (st.tab === 0 ? st.rpm : 4600) / 5175; w.n2 = .93; w.sel = 'sVib1'; }
  };
};
