/* ================================================================
   BENCHES (7 to 13)
   ================================================================ */

/* ================= Bench 7: Bend the compressor ================= */
HELP.vg = ['Left: the vane schedule, closed at the top. Drag the three handles to reshape it. The live dot is where the vanes are now.', 'Right: what the first rotor blade feels. The incidence arc turns orange beyond ±7°.'];
BENCHES.vg = (F, s) => {
  const V = vgSim; V.reset();
  const st = { tab: 0, testing: null, chopRun: null };
  const tabs = mkTabs(['The schedule', 'What the blade feels'], i => { st.tab = i; showTabs(); }); F.body.appendChild(tabs);
  const row = h('div', { cls: 'row2' }); F.body.appendChild(row); const L = h('div'), Rr = h('div'); row.appendChild(L); row.appendChild(Rr);
  const cs = chartIn(L, { h: 230, label: 'Vane schedule: vane angle against corrected core speed', x: { min: 50, max: 105, title: 'corrected N2 (%)' }, y: { min: 0, max: 40, title: 'vane angle (° closed)' }, pad: { l: 44 }, render: drawSched });
  const cb = chartIn(L, { h: 120, label: 'Bleed-door schedule', x: { min: 50, max: 105, title: '' }, y: { min: 0, max: 100, title: 'bleed doors (% open)', ticks: 2 }, pad: { l: 44, b: 22 }, render: drawVbv });
  const cbl = chartIn(Rr, { h: 260, axes: false, label: 'Vane and first rotor blade with velocity arrows and incidence', render: drawBlade });
  cbl.x = { min: 0, max: 1, ticks: 0 }; cbl.y = { min: 0, max: 1, ticks: 0 };
  [0, 1, 2].forEach(i => cs.addHandle({ name: 'Schedule point at ' + Math.round(V.sched[i][0] * 100) + '%', get: () => [V.sched[i][0] * 100, V.sched[i][1]], set: (x, y) => { V.sched[i][1] = clamp(y, 0, 40); }, axis: 'y', step: [0, .5], fmt: () => fmt(V.sched[i][1], 1) + '° at ' + Math.round(V.sched[i][0] * 100) + '%' }));
  [0, 1].forEach(i => cb.addHandle({ name: 'Bleed door point ' + (i + 1), get: () => [V.vbvSched[i][0] * 100, V.vbvSched[i][1] * 100], set: (x) => { V.vbvSched[i][0] = clamp(x / 100, i ? V.vbvSched[0][0] + .02 : .55, i ? .98 : V.vbvSched[1][0] - .02); }, axis: 'x', step: [1, 0], fmt: () => (i ? 'closed by ' : 'open below ') + Math.round(V.vbvSched[i][0] * 100) + '%' }));
  const sN = mkSlider('Core speed N2', 50, 100, 1, 60, v => v + '%', v => { V.ramp = null; V.n2 = v / 100; V.runT = 0; });
  const sT = mkSlider('Day temperature', -30, 35, 1, 0, v => (v >= 0 ? 'ISA +' : 'ISA −') + Math.abs(v) + ' °C', v => V.dT = v);
  const mode = mkSeg([['sched', 'Schedule'], ['hand', 'By hand']], 'sched', v => { V.mode = v; sH.el.hidden = v !== 'hand'; }, 'Who moves the vanes');
  const sH = mkSlider('Vanes (by hand)', 0, 40, .5, 30, v => fmt(v, 1) + '°', v => V.hand = v); sH.el.hidden = true;
  const c1 = h('div', { cls: 'ctl col1' }); [sN.el, sT.el].forEach(e => c1.appendChild(e)); F.body.appendChild(c1);
  const c2 = h('div', { cls: 'ctl' }); c2.appendChild(mkBtn('Accelerate', () => { V.accelerate(.6, 1, 7); st.chopRun = null; st.handRun = V.mode === 'hand'; }, 'big')); c2.appendChild(mkBtn('Chop', () => { V.accelerate(1, .6, 4); st.chopRun = { doors: V.doorsShut }; }, 'big')); c2.appendChild(mode.el); F.body.appendChild(c2);
  const c2b = h('div', { cls: 'ctl col1' }); c2b.appendChild(sH.el); F.body.appendChild(c2b);
  const fj = h('div', { cls: 'fgrid' });
  const bJO = mkBtn('Vanes jammed open', () => { V.jam = V.jam === 'open' ? null : 'open'; refreshF(); }), bJC = mkBtn('Vanes jammed closed', () => { V.jam = V.jam === 'closed' ? null : 'closed'; refreshF(); }), bDS = mkBtn('Bleed doors stuck shut', () => { V.doorsShut = !V.doorsShut; refreshF(); });
  [bJO, bJC, bDS].forEach(b => fj.appendChild(b)); F.body.appendChild(fj);
  const c3 = h('div', { cls: 'ctl' }); c3.appendChild(mkBtn('Test hot and cold', () => test())); F.body.appendChild(c3);
  const kv = mkKV([['sm', 'Surge margin'], ['smb', 'Booster margin'], ['i', 'Incidence'], ['thr', 'Max thrust']]); F.body.appendChild(kv.el);
  function refreshF() { bJO.setAttribute('aria-pressed', String(V.jam === 'open')); bJC.setAttribute('aria-pressed', String(V.jam === 'closed')); bDS.setAttribute('aria-pressed', String(V.doorsShut)); }
  function test() {
    const res = [35, -30].map(dT => { const sched = V.sched.map(q => q.slice()), vb = V.vbvSched.map(q => q.slice()); const r = (() => { V.reset(); V.sched = sched; V.vbvSched = vb; V.dT = dT; V.accelerate(.6, 1, 7); let mn = 99; for (let i = 0; i < 800; i++) { V.step(.01); mn = Math.min(mn, V.SM, V.SMb); } return mn; })(); return r; });
    const keep = { sched: V.sched.map(q => q.slice()), vbvSched: V.vbvSched.map(q => q.slice()) };
    V.reset(); V.sched = keep.sched; V.vbvSched = keep.vbvSched; V.dT = sT.get();
    const ok = res[0] >= 10 && res[1] >= 10;
    F.fb(`Hot day (+35 °C): least margin ${fmt(res[0], 1)} points. Cold day (−30 °C): ${fmt(res[1], 1)} points. ${ok ? '<b>Both at least 10.</b> A schedule on corrected speed, with margin both ways.' : 'Aim for at least 10 points on both days.'}`);
    if (ok) markTried(s.id, 'design');
  }
  function drawSched(C) {
    const xs = []; for (let v = 50; v <= 105; v += 1) xs.push(v);
    C.region(xs.map(v => [v, V.betaIdeal(v / 100) + 3]), xs.map(v => [v, V.betaIdeal(v / 100) - 3]), { fill: 'rgba(244,241,234,.08)', hatch: false });
    C.line(xs.map(v => [v, V.betaIdeal(v / 100)]), { color: CC.ink3, dash: [3, 4], width: 1.5 }); C.tag('ideal ±3°', 88, V.betaIdeal(.88) + 6, { color: CC.ink2, bg: true });
    C.line(xs.map(v => [v, V.schedBeta(v / 100)]), { color: CC.ink }); C.tag('my schedule', 52, V.schedBeta(.52) - 4, { color: CC.ink, bg: true });
    C.dot(100 * V.n2c(), V.beta, { r: 6, color: V.stalled ? CC.acc : CC.ink, ring: CC.acc });
  }
  function drawVbv(C) { const xs = []; for (let v = 50; v <= 105; v += 1) xs.push(v); C.line(xs.map(v => [v, 100 * V.vbvIdeal(v / 100)]), { color: CC.ink3, dash: [3, 4], width: 1.5 }); C.line(xs.map(v => [v, 100 * V.schedVbv(v / 100)]), { color: CC.cold }); C.dot(100 * V.n2c(), 100 * V.vbv, { r: 5, color: CC.cold, ring: CC.ink }); }
  function drawBlade(C, x) {
    const w = C.w, H = C.h, cx = w * .5, i = V.i;
    const arrow = (x0, y0, x1, y1, col, lab) => { x.strokeStyle = col; x.fillStyle = col; x.lineWidth = 2.5; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); const a = Math.atan2(y1 - y0, x1 - x0); x.beginPath(); x.moveTo(x1, y1); x.lineTo(x1 - 10 * Math.cos(a - .4), y1 - 10 * Math.sin(a - .4)); x.lineTo(x1 - 10 * Math.cos(a + .4), y1 - 10 * Math.sin(a + .4)); x.fill(); if (lab) { x.font = FU; x.textAlign = 'left'; x.fillText(lab, x1 + 6, y1 + 4); } };
    /* vane (rotated by beta) */
    x.save(); x.translate(cx - 70, 70); x.rotate(-V.beta * DEGR); x.fillStyle = '#8f969e'; x.beginPath(); x.ellipse(0, 0, 34, 7, 0, 0, 7); x.fill(); x.restore();
    x.font = FU; x.fillStyle = CC.ink2; x.textAlign = 'center'; x.fillText('vane ' + fmt(V.beta, 0) + '°', cx - 70, 30);
    /* rotor blade */
    x.save(); x.translate(cx + 30, 160); x.rotate(-50 * DEGR); x.fillStyle = '#7c838b'; x.beginPath(); x.ellipse(0, 0, 38, 7, .1, 0, 7); x.fill(); x.restore();
    x.fillStyle = CC.ink2; x.fillText('rotor blade', cx + 30, 210);
    /* velocities: air leaving vane (swirl from beta), blade speed, relative */
    const ax = 70, sw = Math.tan(V.beta * DEGR) * ax * .6, U = 90 * V.n2;
    const ox = cx - 40, oy = 110;
    arrow(ox, oy, ox + sw, oy + ax * .8, CC.cold, 'air from vane');
    arrow(ox + sw, oy + ax * .8, ox + sw - U, oy + ax * .8, CC.ink2, 'blade speed');
    const hot = Math.abs(i) > 7; arrow(ox, oy, ox + sw - U, oy + ax * .8, hot ? CC.acc : CC.ink, 'as the blade sees it');
    x.beginPath(); x.arc(ox, oy, 28, Math.PI / 2 - .2, Math.PI / 2 + clamp(i, -20, 20) * DEGR * 2, i < 0); x.strokeStyle = hot ? CC.acc : CC.ink3; x.lineWidth = 2; x.stroke();
    x.fillStyle = hot ? CC.accT : CC.ink; x.font = FM; x.textAlign = 'left'; x.fillText('incidence ' + fmtS(i, 1) + '°', 12, H - 44);
    /* margin bar */
    const bw = w - 24, m = clamp(V.SM / 25, 0, 1); x.fillStyle = 'rgba(244,241,234,.1)'; x.fillRect(12, H - 26, bw, 12); x.fillStyle = V.SM < 4 ? CC.acc : CC.ink2; x.fillRect(12, H - 26, bw * m, 12);
    x.fillStyle = CC.ink; x.font = FU; x.fillText('Surge margin ' + fmt(V.SM, 1) + ' points', 12, H - 32);
  }
  function showTabs() { const ph = APP.lay === 'phone'; tabs.hidden = !ph; L.hidden = ph && st.tab !== 0; Rr.hidden = ph && st.tab !== 1; }
  F.onReset = () => { V.reset(); sN.set(60); sT.set(0); mode.set('sched'); sH.el.hidden = true; refreshF(); F.fb('Reset. Press Accelerate: 60% to 100% in 7 s.'); };
  showTabs(); refreshF(); F.fb('Press <b>Accelerate</b>: 60% to 100% in 7 s. Watch the vanes open along the schedule.');
  let wasRamp = false;
  return {
    tick(dt) {
      const prevStalled = V.stalled; V.step(Math.min(dt, .05));
      if (V.ramp) sN.set(Math.round(V.n2 * 100));
      kv.set('sm', fmt(V.SM, 1) + ' pts', V.SM < 4 ? 'hot' : ''); kv.set('smb', fmt(V.SMb, 1) + ' pts', V.SMb < 4 ? 'hot' : ''); kv.set('i', fmtS(V.i, 1) + '°', Math.abs(V.i) > 7 ? 'hot' : ''); kv.set('thr', fmt(V.maxThrust, 0) + '%' + (V.egtAdd ? ' · EGT +60' : ''), V.choked ? 'hot' : '');
      if (V.stalled && !prevStalled) { APP.surgeFx = now(); world.bang = 1; F.fb(V.stallWhere === 'front' ? `<b>Stall at ${fmt(100 * V.n2, 0)}%.</b> The front rows stalled: vanes too open for this speed. The engine hangs.` : '<b>Booster stall.</b> On the way down the core swallows less and the booster is left pushing against a closed door.'); if (V.jam === 'open') markTried(s.id, 'jamopen'); if (st.chopRun && st.chopRun.doors && V.stallWhere === 'booster') markTried(s.id, 'doors'); }
      if (wasRamp && !V.ramp) {
        if (st.handRun && !V.stalled && V.inBand >= V.runT - .05) { markTried(s.id, 'hand'); F.fb('<b>Held it.</b> You just flew a schedule. Mine is that curve, stored as a table.'); }
        else if (st.handRun) F.fb(`The arc was orange for ${fmt(Math.max(0, V.runT - V.inBand), 1)} s. Open the vanes as the speed rises.`);
        else if (!V.stalled && !st.chopRun) F.fb(`Clean acceleration. Least margin ${fmt(V.minSM, 1)} points.` + (V.choked ? ' But the vanes are jammed closed: about 70% thrust, and hot.' : ''));
        if (V.jam === 'closed' && V.n2 >= .99) { markTried(s.id, 'jamclosed'); F.fb('About <b>70% thrust</b>, and hot. Closed is the safer direction for surge, costly for thrust. That\'s why on many engines the linkage is designed to drift towards closed if it loses pressure.'); }
      }
      wasRamp = !!V.ramp;
      if (this.visible) { cs.draw(); cb.draw(); if (!Rr.hidden) cbl.draw(); }
      cs.aria(`Vanes ${fmt(V.beta, 0)}° closed at ${fmt(100 * V.n2c(), 0)}% corrected speed; surge margin ${fmt(V.SM, 0)} points`);
    },
    world(w) { w.vg.vsv = V.beta; w.vg.vbv = V.vbv; w.vg.stall = V.stalled ? 1 : 0; w.n2 = V.n2; w.n1 = n1SS(Math.max(.6, V.n2)); w.egt = egtSS(Math.max(.6, V.n2)) + V.egtAdd; w.sel = 'vsv'; },
    destroy() { V.reset(); }
  };
};

/* ================= Bench 8: Who do you believe? ================= */
HELP.fadec = ['Every row is one signal read by both of my channels. Inject faults with the buttons and watch which value I use, and why.', 'Move the lever to expose faults that hide in steady flight.'];
const VOTER6 = [
  { sig: 'Intake temperature', A: '120 °C', B: '8 °C', M: null, ans: 1, rule: 'Range check: 120 °C at the intake is impossible. Use B.' },
  { sig: 'Fan speed N1', A: '0%', B: '90%', M: null, prev: 'last frame both 90%', ans: 1, rule: 'Rate check: no fan stops in 20 ms. A wire broke. Use B.' },
  { sig: 'Exhaust temperature EGT', A: '887 °C', B: '852 °C', M: null, ans: 3, rule: "Can't tell who is right, and no model: take the safe side (the hotter one), and accept a little less thrust." },
  { sig: 'Exhaust temperature EGT', A: '887 °C', B: '852 °C', M: '854 °C', ans: 1, rule: 'The model agrees with B: B is the honest one. Use B.' },
  { sig: 'Compressor pressure PS3', A: '26.0 bar', B: '26.1 bar', M: '19.5 bar', prev: 'just after a lever pull', ans: 2, rule: "They agree with each other and both are stale: the lever moved and they didn't. Use the model." },
  { sig: 'Lever angle', A: '68°', B: '52°', M: null, ans: 3, rule: 'No model of what the pilot wants exists. Safe side for a lever: the lower thrust.' }
];
BENCHES.fadec = (F, s) => {
  const FD = fadecSim; FD.reset();
  const st = { vi: 0, vscore: 0, vdone: false, singles: new Set(), acc: 0, lostSeen: false };
  /* voter game */
  const vg = h('div', { cls: 'card6' }); F.body.appendChild(vg);
  function voterCard() {
    if (st.vi >= VOTER6.length) { vg.innerHTML = `<p class="cq">Be the voter: ${st.vscore} of 6.</p><p style="margin:0;color:var(--ink-2)">${st.vscore >= 5 ? 'You think like a voter now.' : 'Five of six passes. Try again.'}</p>`; const r = mkBtn('Play again', () => { st.vi = 0; st.vscore = 0; voterCard(); }); vg.appendChild(r); if (st.vscore >= 5) markTried(s.id, 'voter'); return; }
    const c = VOTER6[st.vi];
    vg.innerHTML = `<p class="lbl" style="margin:0 0 6px">BE THE VOTER · CARD ${st.vi + 1} OF 6</p><p class="cq">${c.sig}${c.prev ? ` <span style="color:var(--ink-2);font-weight:400">(${c.prev})</span>` : ''}</p><div class="vals"><span style="color:var(--sig-a)">A ${c.A}</span><span style="color:var(--sig-b)">B ${c.B}</span><span style="color:var(--ink-2)">Model ${c.M || 'none'}</span></div><div class="opts"></div><p class="hint" aria-live="polite"></p>`;
    ['Use A', 'Use B', 'Use the model', 'Take the safe side'].forEach((t, i) => { const b = mkBtn(t, () => { if (vg.dataset.ans) return; vg.dataset.ans = '1'; const ok = i === c.ans; if (ok) st.vscore++; b.setAttribute('aria-pressed', 'true'); $('.hint', vg).innerHTML = (ok ? '<b style="color:var(--ink)">Right.</b> ' : '<b style="color:var(--accent-text)">Not quite.</b> ') + c.rule; const n = mkBtn(st.vi < 5 ? 'Next card' : 'See score', () => { st.vi++; delete vg.dataset.ans; voterCard(); }); $('.opts', vg).appendChild(n); n.focus(); }); if (c.M == null && i === 2) b.disabled = true; $('.opts', vg).appendChild(b); });
  }
  voterCard();
  /* signal board */
  const sigw = h('div', { cls: 'sigwrap', style: 'margin-top:14px' }); F.body.appendChild(sigw);
  sigw.innerHTML = `<table class="sigt"><caption class="sr">Signal board: each signal from channel A and B, the model's estimate, the value I use and the status</caption><thead><tr><th style="width:26%">Signal</th><th>A</th><th>B</th><th class="hm">Model</th><th>Using</th><th style="width:24%">Status</th></tr></thead><tbody>${SIG8.map(sg => `<tr data-k="${sg.k}"><td>${sg.name}</td><td class="a"></td><td class="b"></td><td class="hm"></td><td class="u"></td><td class="st"></td></tr>`).join('')}</tbody></table>`;
  const chans = h('div', { cls: 'chans' }, `<div class="chc a"><div class="cn"><span>Channel A</span><span class="tag">IN CONTROL</span></div><div class="hb"><i></i></div><div class="hv"></div></div><div class="link"><button aria-label="Cut the cross-channel link" aria-pressed="false"><svg viewBox="0 0 56 20"><path d="M2 10H54" stroke="#f4f1ea" stroke-width="2" fill="none"/></svg></button></div><div class="chc b"><div class="cn"><span>Channel B</span><span class="tag">IN CONTROL</span></div><div class="hb"><i></i></div><div class="hv"></div></div>`);
  F.body.appendChild(chans);
  $('.link button', chans).addEventListener('click', () => toggleFault('link'));
  const disp = h('p', { cls: 'dispatch', 'aria-live': 'polite' }); F.body.appendChild(disp);
  const ct = chartIn(F.body, { h: 120, label: 'Thrust over the last 20 s', x: { min: 0, max: 20, title: 'time (s)' }, y: { min: 60, max: 120, title: 'thrust (kN)', ticks: 3 }, render: drawThr });
  const tModel = mkToggle('On-board model', true, v => FD.model = v);
  const sLev = mkSlider('Lever', 0, 100, 1, 88, v => v + '%', v => { FD.lever = v / 100; });
  const c1 = h('div', { cls: 'ctl col1' }); c1.appendChild(sLev.el); F.body.appendChild(c1);
  const c2 = h('div', { cls: 'ctl' }); c2.appendChild(tModel.el); F.body.appendChild(c2);
  const fg = h('div', { cls: 'fgrid' }); const fBtns = {};
  FAULTS8.filter(f => f[0] !== 'link').forEach(([k, name]) => { const b = mkBtn(name, () => toggleFault(k)); b.setAttribute('aria-pressed', 'false'); fBtns[k] = b; fg.appendChild(b); });
  const bBird = mkBtn('The bird (scenario)', () => { FD.reset(); FD.inject('t12hi', true); FD.inject('chafe', true); refreshF(); F.fb('<b>A thump at 1,500 ft.</b> The intake probe on A reads 120 °C and harness A is chafing. Watch the board: B carries on, and the pilot feels nothing.'); });
  fg.appendChild(bBird); F.body.appendChild(fg);
  function toggleFault(k) {
    const on = !FD.faults[k]; FD.inject(k, on); refreshF();
    const active = Object.keys(FD.faults).filter(q => FD.faults[q]);
    if (on && active.length === 1) st.single = { k, t0: FD.t, maxDev: 0 };
    else st.single = null;
    F.fb(on ? `Injected: ${FAULTS8.find(f => f[0] === k)[1]}.` + (k === 'ps3frz' ? ' Nothing at first: it passes range and rate and agrees with B. Now move the lever.' : k === 'link' ? ' No visible effect until another fault arrives; then my cross-checks are weaker.' : '') : 'Cleared.');
  }
  function refreshF() { Object.keys(fBtns).forEach(k => fBtns[k].setAttribute('aria-pressed', String(!!FD.faults[k]))); const lb = $('.link button', chans); lb.setAttribute('aria-pressed', String(!!FD.faults.link)); $('path', lb).setAttribute('stroke-dasharray', FD.faults.link ? '6 10' : ''); $('path', lb).setAttribute('stroke', FD.faults.link ? '#ff7a3d' : '#f4f1ea'); }
  /* reliability calculator (depth >= 3) */
  const rel = h('div', { style: 'margin-top:14px' }); F.body.appendChild(rel);
  rel.innerHTML = '<p class="lbl" style="margin:0 0 6px">RELIABILITY CALCULATOR · LOSS OF THRUST CONTROL PER MILLION HOURS</p>';
  const rv = { lam: 200, t: 2, beta: 2, c: 99 };
  const sl = [mkSlider('Failure rate λ (per million h)', 20, 500, 5, 200, v => fmt(v), v => { rv.lam = v; relDraw(); }), mkSlider('Flight length', 1, 15, .5, 2, v => fmt(v, 1) + ' h', v => { rv.t = v; relDraw(); }), mkSlider('Common-cause fraction β', 0, 10, .5, 2, v => fmt(v, 1) + '%', v => { rv.beta = v; relDraw(); }), mkSlider('Detection coverage c', 90, 100, .1, 99, v => fmt(v, 1) + '%', v => { rv.c = v; relDraw(); })];
  const rc = h('div', { cls: 'ctl col1' }); sl.forEach(q => rc.appendChild(q.el)); rel.appendChild(rc);
  const cr = chartIn(rel, { h: 150, label: 'Reliability bars, log scale, against a target of 10 per million hours', x: { min: -3, max: 3, title: 'per million flight hours (log scale)', tickVals: [-3, -2, -1, 0, 1, 2, 3], fmt: v => v >= 0 ? fmt(Math.pow(10, v)) : '10' + ['⁻³', '⁻²', '⁻¹'][v + 3] }, y: { min: 0, max: 3, ticks: 0 }, pad: { l: 16 }, render: drawRel });
  function relDraw() { cr.draw(); }
  function drawRel(C, x) {
    const r = reliab(rv.lam, rv.t, rv.beta / 100, rv.c / 100); const items = [['Both fail by chance', r.indep], ['Common cause', r.common], ['Undetected fault', r.undetected]];
    C.vline(1, 'target 10', {});
    items.forEach(([n, v], i) => { const y0 = C.Y(2.8 - i), y1 = C.Y(2.2 - i); const xv = clamp(Math.log10(Math.max(v, 1e-3)), -3, 3); x.fillStyle = v > 10 ? 'rgba(255,79,0,.8)' : 'rgba(244,241,234,.55)'; x.fillRect(C.X(-3), y0, C.X(xv) - C.X(-3), y1 - y0); C.tagPx(n + ': ' + (v < .01 ? fmt(v, 4) : fmt(v, 2)), C.X(-3) + 6, (y0 + y1) / 2, { color: CC.ink, bg: true }); });
    const tot = r.indep + r.common + r.undetected; C.aria(`Total ${fmt(tot, 2)} per million hours`);
  }
  function drawThr(C) { const T = FD.thrust.slice(-1000); const n = T.length; C.line(T.map((v, i) => [20 - (n - 1 - i) * .02, v]), { color: CC.ink }); }
  F.onReset = () => { FD.reset(); sLev.set(88); FD.lever = .88; tModel.set(true); FD.model = true; st.single = null; refreshF(); F.fb('Reset: no faults. Inject one at a time and watch whether the thrust moves.'); };
  refreshF(); F.fb('Climb at 1,500 ft. Inject one fault at a time (Reset between) and watch whether the thrust trace moves.');
  return {
    depth(d) { vg.hidden = d > 3 && st.vi === 0 && false; rel.hidden = d < 3; },
    tick(dt) {
      st.acc += Math.min(dt, .1); let n = 0; while (st.acc >= .02 && n++ < 6) { st.acc -= .02; FD.step(); }
      /* board */
      SIG8.forEach(sg => {
        const tr = $(`tr[data-k="${sg.k}"]`, sigw), c = FD.st[sg.k]; const d = sg.dec;
        ['A', 'B'].forEach((ch, j) => { const td = tr.children[1 + j], v = c[ch].v; const bad = c[ch].latched || v == null; td.className = (ch === 'A' ? 'a' : 'b') + (bad ? ' inv' : ''); td.textContent = v == null ? (FD.faults.apower && ch === 'A' ? '' : 'invalid: no signal') : bad ? 'invalid: ' + (c[ch].why || '') : fmt(v, d); if (bad && v != null) td.textContent = 'invalid: ' + c[ch].why; });
        const m = FD.modelOf(sg.k, FD.sel || {}); tr.children[3].textContent = m == null ? '—' : fmt(m, d);
        tr.children[4].textContent = FD.used[sg.k] == null ? '—' : fmt(FD.used[sg.k], d);
        const stt = FD.status[sg.k]; tr.children[5].textContent = stt; tr.children[5].className = 'st' + (stt !== 'OK' ? ' w' : '');
      });
      ['A', 'B'].forEach(ch => { const el = $('.chc.' + ch.toLowerCase(), chans); el.classList.toggle('on', FD.inControl === ch); $('.hb i', el).style.width = FD.health[ch] + '%'; $('.hv', el).textContent = 'health ' + FD.health[ch] + (FD.faults.apower && ch === 'A' ? ' · NO POWER' : ''); });
      disp.textContent = FD.dispatch; disp.classList.toggle('bad', FD.dispatch !== 'NO FAULTS' && !/long/.test(FD.dispatch));
      /* tasks */
      if (st.single) { const dev = Math.abs(FD.thr - FD.thr0) / FD.thr0; st.single.maxDev = Math.max(st.single.maxDev, dev); if (FD.t - st.single.t0 > 2 && !st.single.counted && FD.lever === .88) { st.single.counted = true; if (st.single.k !== 'swboth') st.singles.add(st.single.k); if (st.singles.size >= 3) markTried(s.id, 'break'); } }
      if (FD.lost && !st.lostSeen) { st.lostSeen = true; markTried(s.id, 'lotc'); F.fb('<b>THRUST CONTROL LOST</b> while the lever moved. Two channels, one mistake. This is why my software is built the way Stop 12 describes.'); }
      if (FD.faults.ps3frz && /USING B/.test(FD.status.PS3)) { markTried(s.id, 'hidden'); if (!st.hidFb) { st.hidFb = 1; F.fb('Now A and B differ by more than 3% and the model sides with B. A fault that hides until you need the sensor.'); } }
      if (FD.faults.egtdrift && /safe side/.test(FD.status.EGT) && !st.egtFb) { st.egtFb = 1; F.fb("With the model off, the safe side picks the higher EGT and the temperature limit pulls thrust back: I've given up thrust for a fault that wasn't in the engine."); }
      if (FD.surge && !st.sfb) { st.sfb = 1; F.fb('<b>Surge.</b> Both pressure lines are frozen at the old value, so my acceleration ceiling was computed from a stale pressure.'); }
      if (!FD.surge) st.sfb = 0;
      if (this.visible) ct.draw();
    },
    world(w) { w.fadec.inControl = FD.inControl; w.fadec.faults = FD.faults; w.fadec.health = FD.health; w.fadec.link = FD.faults.link ? 0 : 1; w.fadec.dead.A = FD.faults.apower ? 1 : 0; w.fadec.swdown = FD.faults.swboth && FD.t - FD.faults.swboth < .8 ? 1 : 0; w.n2 = (FD.used.N2 || 96) / 100; w.n1 = (FD.used.N1 || 90) / 100; w.egt = FD.used.EGT || 852; w.sel = 'eec'; },
    destroy() { FD.reset(); }
  };
};

/* ================= Bench 9: The aircraft's cut ================= */
HELP.bleed = ['Pick a phase of flight, then borrow air (bleed) and shaft power (generator). Thrust is held constant; the bars show what it costs.', 'The tiny map shows the working line moving down for bleed and up for shaft load.'];
BENCHES.bleed = (F, s) => {
  const st = { ph: 'to', bleed: 3.5, stage: 5, kW: 0, raise: false };
  const pred = mkPredict('taking air out of the compressor makes surge...', ['More likely', 'Less likely', 'No different'], 1, 'Less likely. Bleed lowers the working line, away from surge. Shaft load does the opposite.', () => markTried(s.id, 'predict'));
  F.body.appendChild(pred);
  const ph = mkSeg([['to', 'Hot-day take-off'], ['cr', 'Cruise'], ['id', 'Idle descent']], 'to', v => { st.ph = v; if (v === 'id') { st.stage = 9; port.set('9'); } port.btn('5').disabled = v === 'id'; bRaise.hidden = v !== 'id'; if (v !== 'id') { st.raise = false; bRaise.setAttribute('aria-pressed', 'false'); } upd(); }, 'Flight phase');
  const sB = mkSlider('Bleed (% of core air)', 0, 8, .1, 3.5, v => fmt(v, 1) + '%', v => { st.bleed = v; upd(); });
  const port = mkSeg([['5', 'Stage 5 (cooler, cheaper)'], ['9', 'Stage 9 (hotter, dearer)']], '5', v => { st.stage = +v; upd(); }, 'Bleed port');
  const sK = mkSlider('Shaft load (generator)', 0, 500, 5, 0, v => fmt(v) + ' kW', v => { st.kW = v; upd(); });
  const bRaise = mkBtn('Raise idle', () => { st.raise = !st.raise; bRaise.setAttribute('aria-pressed', String(st.raise)); upd(); }); bRaise.hidden = true;
  const c1 = h('div', { cls: 'ctl' }); c1.appendChild(ph.el); F.body.appendChild(c1);
  const c2 = h('div', { cls: 'ctl col1' }); c2.appendChild(sB.el); c2.appendChild(h('div', { cls: 'ticks', 'aria-hidden': 'true' }, '<span>one pack 1.7%</span><span>two packs 3.5%</span><span>+ anti-ice 6.5%</span>')); F.body.appendChild(c2);
  const c3 = h('div', { cls: 'ctl' }); c3.appendChild(port.el); c3.appendChild(bRaise); F.body.appendChild(c3);
  const c4 = h('div', { cls: 'ctl col1' }); c4.appendChild(sK.el); c4.appendChild(h('div', { cls: 'ticks', 'aria-hidden': 'true' }, '<span>737-size 75 kW</span><span>787-size, no bleed, 450 kW</span>')); F.body.appendChild(c4);
  const note = h('p', { cls: 'hint' }); F.body.appendChild(note);
  const flex = h('div', { cls: 'flex', style: 'margin-top:12px' }); F.body.appendChild(flex);
  const bars = h('div', { cls: 'bars grow' }); flex.appendChild(bars);
  const mapW = h('div', { style: 'width:220px;max-width:100%' }); flex.appendChild(mapW);
  const cmap = chartIn(mapW, { h: 170, label: 'Compressor map sketch: the working line moves down with bleed and up with shaft load', x: { min: 0, max: 1, title: 'airflow', ticks: 0 }, y: { min: 0, max: 1, title: 'pressure ratio', ticks: 0 }, pad: { l: 24, b: 26 }, render: drawMap });
  const mkBar = (lab, cls) => { const b = h('div', { cls: 'hbar ' + (cls || '') }, `<div class="ht"><span>${lab}</span><b></b></div><div class="tr"><i></i><span class="mk"></span></div><div class="nt"></div>`); bars.appendChild(b); return b; };
  const bF = mkBar('Fuel flow', 'fu'), bE = mkBar('EGT'), bS = mkBar('Compressor surge margin'), bT = mkBar('Thrust available at the limit');
  function setBar(b, txt, frac, mk, over, nt) { $('b', b).textContent = txt; $('.tr i', b).style.width = clamp(frac, 0, 1) * 100 + '%'; const m = $('.mk', b); m.style.display = mk == null ? 'none' : ''; if (mk != null) m.style.left = clamp(mk, 0, 1) * 100 + '%'; b.classList.toggle('over', !!over); $('.nt', b).textContent = nt || ''; }
  let R = null;
  function drawMap(C, x) {
    if (!R) return; const sh = (R.sm - R.base.sm) / 30;
    C.line([[.1, .35], [.25, .62], [.45, .85]], { color: CC.acc, dash: true, width: 1.5 }); C.tag('surge line', .1, .9, { color: CC.accT, bg: true });
    C.line([[.25, .2], [.55, .45], [.9, .75]], { color: CC.ink3, width: 1.5 });
    C.line([[.25, .2 - sh], [.55, .45 - sh], [.9, .75 - sh]], { color: CC.ink, width: 2 }); C.tag('working line', .92, .75 - sh - .08, { color: CC.ink, align: 'right', bg: true });
  }
  function upd() {
    R = bleedSim.calc({ ph: st.ph, bleed: st.bleed, stage: st.stage, kW: st.kW, raise: st.raise });
    note.textContent = st.ph === 'id' ? 'Not enough pressure at idle: I switch to the high stage automatically.' : '';
    setBar(bF, fmt(R.fuel, 3) + ' kg/s (' + fmtS(R.fuelPct, 1) + '%)', R.fuel / (R.base.fuel * 1.6), null);
    setBar(bE, fmt(R.egt, 0) + ' °C (' + fmtS(R.dEgt, 0) + ')', (R.egt - 300) / 750, (R.lim - 300) / 750, R.over > 0, R.over > 0 ? 'Over the limit: I must reduce thrust' : 'limit ' + R.lim + ' °C');
    setBar(bS, fmt(R.sm, 1) + ' points', R.sm / 30, 8 / 30, R.sm < 8, R.sm < 8 ? 'Below the 8-point minimum' : 'minimum 8');
    setBar(bT, fmt(R.thrAvail, 1) + '%', R.thrAvail / 100, null, R.thrAvail < 100);
    let t = `${R.base.name}: bleed ${fmt(st.bleed, 1)}% from stage ${st.ph === 'id' ? 9 : st.stage}, ${fmt(st.kW)} kW. Fuel ${fmtS(R.fuelPct, 1)}%, EGT ${fmtS(R.dEgt, 0)} °C, surge margin ${fmt(R.sm, 1)} points.`;
    if (st.ph === 'to' && R.over > 0) t += ` Over the limit by ${fmt(R.over, 1)} °C.`;
    F.fb(t);
    if (st.ph === 'to' && R.over <= 0 && R.thrAvail >= 100 && st.touchedTo) { markTried(s.id, 'hot'); F.fb(t + ' <b>Under the limit</b> without giving up thrust: a real procedure, the bleeds-off take-off.'); }
    if (st.ph === 'to') st.touchedTo = true;
    if (st.ph === 'id' && st.bleed >= 3 && st.kW >= 300 && st.raise && R.sm > 8) { markTried(s.id, 'icing'); F.fb(t + ' Raised idle: margin back above 8. This is why idle isn\'t one number.'); }
    else if (st.ph === 'id' && st.bleed >= 3 && st.kW >= 300 && !st.raise) F.fb(t + (R.sm <= 8 ? ' Margin at or below 8 points: any more load fails. What can I change?' : ''));
    cmap.draw();
  }
  F.onReset = () => { Object.assign(st, { ph: 'to', bleed: 3.5, stage: 5, kW: 0, raise: false, touchedTo: false }); ph.set('to'); sB.set(3.5); port.set('5'); port.btn('5').disabled = false; sK.set(0); bRaise.hidden = true; bRaise.setAttribute('aria-pressed', 'false'); upd(); };
  upd();
  return { world(w) { const n2 = st.ph === 'to' ? 1 : st.ph === 'cr' ? .93 : .62; w.n2 = n2; w.n1 = n1SS(n2); w.egt = R ? R.egt : 900; w.bleed.frac = st.bleed / 100; w.bleed.stage = st.stage; w.bleed.shaftKW = st.kW; w.sel = 'bleed9'; } };
};

/* ================= Bench 10: Through the cloud ================= */
HELP.ice = ['Set the air temperature and how much water the cloud holds. Switch anti-ice on or off and press "Fly 2 minutes".', 'The bars compare the heat I need to keep the lip clean with the heat the hot air can supply.'];
BENCHES.ice = (F, s) => {
  const I = iceSim.make();
  const st = { T: -10, lwc: .5, ai: false, power: 'climb', fly: 0, marks: {}, crystals: false, core: 0, coreT: 0, coreMax: 0, xtalT: 0, rollT: 0, shedFlash: 0 };
  const cv = chartIn(F.body, { h: 220, axes: false, label: 'Intake lip in cross-section with the hot-air ring inside, droplets and ice', render: draw });
  const bars = h('div', { cls: 'bars', style: 'margin-top:10px' }); F.body.appendChild(bars);
  const mkBar = lab => { const b = h('div', { cls: 'hbar' }, `<div class="ht"><span>${lab}</span><b></b></div><div class="tr"><i></i></div>`); bars.appendChild(b); return b; };
  const bN = mkBar('Heat needed to stay dry'), bS = mkBar('Heat supplied');
  const sT = mkSlider('Outside air temperature', -45, 5, 1, -10, v => fmt(v) + ' °C', v => { st.T = v; upd(); });
  const sL = mkSlider('Cloud water', 0, 1, .05, .5, v => fmt(v, 2) + ' g/m³', v => { st.lwc = v; upd(); });
  const tAI = mkToggle('Anti-ice', false, v => { st.ai = v; upd(); });
  const pw = mkSeg([['climb', 'Climb'], ['idle', 'Idle descent'], ['raised', 'Idle raised']], 'climb', v => { st.power = v; upd(); }, 'Engine power');
  const c1 = h('div', { cls: 'ctl col1' }); c1.appendChild(sT.el); c1.appendChild(sL.el); F.body.appendChild(c1);
  const c2 = h('div', { cls: 'ctl' }); c2.appendChild(tAI.el); c2.appendChild(pw.el); c2.appendChild(mkBtn('Fly 2 minutes', () => { st.fly = 12; }, 'big')); F.body.appendChild(c2);
  const mk = h('div', { cls: 'ctl' }); mk.appendChild(h('span', { cls: 'lbl' }, 'Mark this temperature as where ice...')); [['start', 'starts'], ['fast', 'is fastest'], ['stop', 'stops']].forEach(([k, t]) => mk.appendChild(mkBtn(t, () => { st.marks[k] = st.T; checkMarks(); }))); F.body.appendChild(mk);
  const xt = h('div', { cls: 'ctl' }); const bX = mkBtn('Ice crystals at altitude', () => { st.crystals = !st.crystals; bX.setAttribute('aria-pressed', String(st.crystals)); st.core = 0; st.coreT = 0; st.xtalT = 0; st.coreMax = 0; upd(); }); const bDoors = mkBtn('Open bleed doors', () => { if (!st.crystals) return; st.core = Math.max(0, st.core - 3); st.dip = 1.5; F.fb('Bleed doors open: core ice dumped overboard, at the cost of a brief 2% thrust dip.'); }); xt.appendChild(bX); xt.appendChild(bDoors); F.body.appendChild(xt);
  const kv = mkKV([['th', 'Ice thickness'], ['sk', 'Skin temperature'], ['eg', 'EGT change'], ['sf', 'Surface'], ['ci', 'Core ice']]); F.body.appendChild(kv.el);
  let C0 = null;
  const params = () => ({ T: st.crystals ? -50 : st.T, lwc: st.crystals ? 0 : st.lwc, ai: st.ai, power: st.power });
  function checkMarks() { const m = st.marks; const ok = m.start != null && m.fast != null && m.stop != null && Math.abs(m.start + 3) <= 4 && Math.abs(m.fast + 8) <= 4 && Math.abs(m.stop + 40) <= 4; F.fb(`Marked: starts ${m.start != null ? fmt(m.start) + ' °C' : '?'}, fastest ${m.fast != null ? fmt(m.fast) + ' °C' : '?'}, stops ${m.stop != null ? fmt(m.stop) + ' °C' : '?'}.` + (ok ? ' <b>Right.</b> Starts a few degrees below zero, fastest from about −8 °C down to −30 °C, gone by −40 °C.' : '')); if (ok) markTried(s.id, 'sweep'); }
  function draw(C, x) {
    const w = C.w, H = C.h, c = C0 || iceSim.calc(params());
    const cx = Math.min(w * .42, 240), cy = H / 2, R = 70;
    /* droplets */
    if (!st.crystals && st.lwc > 0) { x.fillStyle = 'rgba(143,208,255,.7)'; const n = Math.round(40 * st.lwc); for (let i = 0; i < n; i++) { const yy = ((i * 37) % (H - 20)) + 10, xx = ((i * 53 + APP.t * 160 * (1 + i % 3 * .2)) % (cx - R + 20)); x.beginPath(); x.arc(xx, yy, 1.6, 0, 7); x.fill(); } }
    if (st.crystals) { x.fillStyle = 'rgba(244,241,234,.6)'; for (let i = 0; i < 30; i++) { const yy = ((i * 41) % (H - 20)) + 10, xx = ((i * 61 + APP.t * 180) % (cx - R + 20)); x.fillRect(xx, yy, 2, 2); } }
    /* lip D shape */
    const skin = rampCSS(tOfT(c.skinT + 15)), skinA = st.ai ? skin : '#9aa3ad';
    x.lineWidth = 10; x.strokeStyle = skinA; x.beginPath(); x.arc(cx, cy, R, Math.PI / 2, Math.PI * 1.5); x.lineTo(cx + 180, cy - R); x.moveTo(cx, cy + R); x.lineTo(cx + 180, cy + R - 20); x.stroke();
    x.lineWidth = 3; x.strokeStyle = CC.ink3; x.beginPath(); x.moveTo(cx + 10, cy - R + 6); x.lineTo(cx + 10, cy + R - 6); x.stroke();
    /* hot air ring pipe inside */
    x.beginPath(); x.arc(cx - 26, cy, 14, 0, 7); x.fillStyle = st.ai ? rampCSS(tOfT(AI_SUP[st.power][1])) : '#3a3f47'; x.fill(); x.font = FU; x.fillStyle = CC.ink2; x.textAlign = 'center'; x.fillText('hot-air ring', cx - 26, cy + 34);
    /* ice crust */
    const th = I.thick; if (th > .05) { const k = clamp(th / 12, 0, 1) * 34 + 3; const glaze = st.T > -8; x.fillStyle = glaze ? 'rgba(210,235,255,.85)' : 'rgba(250,252,255,.95)'; x.beginPath(); if (glaze) { x.moveTo(cx - R, cy - 30); x.quadraticCurveTo(cx - R - k * 1.3, cy - 30 - k * .6, cx - R - k * .3, cy - 6); x.lineTo(cx - R - k * .2, cy + 6); x.quadraticCurveTo(cx - R - k * 1.3, cy + 30 + k * .6, cx - R, cy + 30); } else { x.moveTo(cx - R, cy - 26); x.lineTo(cx - R - k, cy); x.lineTo(cx - R, cy + 26); } x.closePath(); x.fill(); x.fillStyle = CC.ink2; x.textAlign = 'right'; x.fillText(glaze ? 'glaze ice (horns)' : 'rime ice', cx - R - k - 6, cy - 34); }
    if (st.shedFlash > 0) { x.fillStyle = `rgba(255,79,0,${st.shedFlash})`; x.fillRect(cx + 120, 0, w - cx - 120, H); x.fillStyle = CC.ink; x.textAlign = 'center'; x.font = FU6; x.fillText('ICE SHED INTO FAN', (cx + 120 + w) / 2, 20); }
    x.textAlign = 'left'; x.font = FU; x.fillStyle = CC.ink2; x.fillText('to the fan →', cx + 120, cy + 4);
    if (st.crystals) { x.fillStyle = CC.ink; x.font = FM; x.fillText('core ice ' + fmt(st.core, 1) + ' / 10', 12, H - 10); }
  }
  function upd() { C0 = iceSim.calc(params()); refresh(); cv.draw(); }
  function refresh() {
    const c = C0; const mx = Math.max(c.Qneed, c.Qai, 80);
    $('b', bN).textContent = fmt(c.Qneed, 0) + ' kW'; $('.tr i', bN).style.width = 100 * c.Qneed / mx + '%';
    $('b', bS).textContent = st.ai ? fmt(c.Qai, 0) + ' kW' : '0 kW (anti-ice off)'; $('.tr i', bS).style.width = (st.ai ? 100 * c.Qai / mx : 0) + '%'; bS.classList.toggle('over', st.ai && c.Qai < c.Qneed);
    kv.set('th', fmt(I.thick, 1) + ' mm', I.thick > 4 ? 'hot' : ''); kv.set('sk', fmt(c.skinT, 0) + ' °C'); kv.set('eg', st.ai ? '+' + (st.power === 'climb' ? 12 : 15) + ' °C' : '0 °C'); kv.set('sf', c.surface, c.surface === 'Icing' ? 'hot' : ''); kv.set('ci', st.crystals ? fmt(st.core, 1) + ' / 10' : '---', st.core >= 6 ? 'hot' : '');
  }
  F.onReset = () => { Object.assign(I, { thick: 0, t: 0, aiT: null, shed: null, events: [], prevAi: false }); Object.assign(st, { T: -10, lwc: .5, ai: false, power: 'climb', fly: 0, crystals: false, core: 0 }); sT.set(-10); sL.set(.5); tAI.set(false); pw.set('climb'); bX.setAttribute('aria-pressed', 'false'); upd(); F.fb('Reset: −10 °C, 0.5 g/m³, anti-ice off.'); };
  upd(); F.fb('Cloud at −10 °C, 0.5 g/m³. Anti-ice is off. Press <b>Fly 2 minutes</b>.');
  return {
    depth(d) { xt.hidden = d < 4; kv.el.lastChild.hidden = d < 4; },
    tick(dt) {
      const sp = st.fly > 0 ? 10 : 1; const ddt = dt * sp; if (st.fly > 0) st.fly = Math.max(0, st.fly - dt);
      const before = I.events.length; const c = I.step(ddt, params()); C0 = c;
      if (I.events.length > before) { const e = I.events[I.events.length - 1]; st.shedFlash = .5; world.vib.u = (world.vib.u || 0) + 300; APP.shedFx = now(); F.fb(`<b>Ice shed into the fan</b>: ${fmt(e.mm, 1)} mm, as one piece.` + (e.type === 'shed' ? ' Late is worse than early. Heat first, cloud second.' : ' It grew until it broke off by itself.')); if (e.type === 'shed' && e.mm > 4) markTried(s.id, 'late'); }
      st.shedFlash = Math.max(0, st.shedFlash - dt);
      if (st.ai && st.T <= -6 && st.T >= -10 && Math.abs(st.lwc - .6) < .06) { st.descTried = st.descTried || {}; st.descTried[st.power] = 1; if (Object.keys(st.descTried).length >= 3) markTried(s.id, 'descent'); }
      if (st.crystals) {
        st.coreT += ddt; const per = st.power === 'climb' ? 20 : 8; while (st.coreT >= per) { st.coreT -= per; st.core += 1; if (st.core >= 6 && st.core < 7 && !st.rolled) { st.rolled = 1; APP.surgeFx = now(); world.bang = 1; st.rollT = 5; F.fb('<b>Core ice shed into the HP compressor</b>: N1 rolled back 15% for 5 s and the compressor surged once.'); } if (st.core >= 10) { F.fb('<b>Flame-out.</b> Core ice reached 10. Open the bleed doors earlier.'); st.core = 10; } }
        if (st.core < 6) st.rolled = 0; st.coreMax = Math.max(st.coreMax, st.core);
        st.xtalT += ddt; if (st.power !== 'climb' && st.xtalT >= 120 && st.coreMax < 6) { markTried(s.id, 'crystals'); }
      }
      st.rollT = Math.max(0, (st.rollT || 0) - ddt); st.dip = Math.max(0, (st.dip || 0) - dt);
      refresh(); if (this.visible) cv.draw();
      if (!st.crystals && st.fly > 0) F.fb(`Flying at 10× time: ice ${fmt(I.thick, 1)} mm, growing ${fmt(c.rateMm, 2)} mm per minute. Surface: ${c.surface}.`);
    },
    world(w) { w.ice.thick = I.thick; w.ice.skinT = C0 ? C0.skinT : -7; w.ice.on = st.ai ? 1 : 0; w.ice.cloud = st.crystals ? .3 : st.lwc; w.ice.shed = st.shedFlash; const n2 = st.power === 'climb' ? .95 : st.power === 'raised' ? .7 : .62; w.n2 = n2; w.n1 = n1SS(n2) * (st.rollT > 0 ? .85 : 1) * (st.dip > 0 ? .98 : 1); w.egt = egtSS(n2) + (st.ai ? (st.power === 'climb' ? 12 : 15) : 0); w.bleed.antiIce = st.ai ? 1 : 0; w.sel = 'aiduct'; }
  };
};

/* ================= Bench 11: Listen ================= */
HELP.vib = ['Spectrum: the raw pickup signal is a mess; its spectrum shows clean peaks. Sweep the fan speed through 2,900 rpm to find the critical speed.', 'Balance: measure, add a trial weight, work out the fix, fit it.'];
BENCHES.vib = (F, s) => {
  const st = { tab: 0, rpm: 4600, u: 1200, phiU: 40 + Math.round(Math.random() * 280), track: false, t0: 0, peakTapped: false, trk: [], bal: { step: 0, V0: null, V1: null, W: [0, 0], guess: null, holes: new Array(12).fill(0) }, oil: makeOil(Date.now() & 0xfff), crit: null };
  const tabs = mkTabs(['Spectrum', 'Balance it', 'Oil'], i => { st.tab = i; show(); }); F.body.appendChild(tabs);
  const pA = h('div'), pB = h('div'), pC = h('div'); [pA, pB, pC].forEach(p => F.body.appendChild(p));
  /* A */
  const cRaw = chartIn(pA, { h: 120, label: 'Raw pickup signal, a quarter of a second', x: { min: 0, max: .25, title: 'time (s)', ticks: 5 }, y: { min: -8, max: 8, title: 'vibration', ticks: 2 }, pad: { b: 36 }, render: drawRaw });
  const cSp = chartIn(pA, { h: 210, label: 'Spectrum 0 to 400 Hz', x: { min: 0, max: 400, title: 'frequency (Hz)' }, y: { min: 0, max: 8, title: 'vibration units' }, render: drawSp });
  const sR = mkSlider('Fan speed N1', 1000, 5200, 10, 4600, v => fmt(v) + ' rpm', v => { st.rpm = v; });
  const sU = mkSlider('Unbalance', 0, 2000, 10, 1200, v => fmt(v) + ' g·cm', v => { st.u = v; });
  const tTr = mkToggle('Tracking filter', false, v => { st.track = v; if (v && st.peakTapped) markTried(s.id, 'peak'); });
  const cA1 = h('div', { cls: 'ctl col1' }); cA1.appendChild(sR.el); cA1.appendChild(sU.el); pA.appendChild(cA1);
  const cA2 = h('div', { cls: 'ctl' }); cA2.appendChild(tTr.el); cA2.appendChild(mkBtn('Mark critical speed', () => { const ok = Math.abs(st.rpm - 2900) <= 100; F.fb(ok ? `<b>${fmt(st.rpm)} rpm.</b> About 2,900 rpm: the peak swells and the angle swings through 90°. Fly through it, never park on it.` : `${fmt(st.rpm)} rpm: look for where the fan peak is biggest and the tracking angle swings fastest.`); if (ok) markTried(s.id, 'crit'); })); pA.appendChild(cA2);
  const kvA = mkKV([['fan', 'Fan, once per turn'], ['core', 'Core, once per turn']]); pA.appendChild(kvA.el);
  cSp.cv.addEventListener('click', e => { const r = cSp.cv.getBoundingClientRect(); const f = cSp.iX(e.clientX - r.left); if (Math.abs(f - st.rpm / 60) < 12) { st.peakTapped = true; F.fb(`That's the fan: ${fmt(st.rpm / 60, 1)} Hz, once per turn. Now switch the tracking filter on.`); if (st.track) markTried(s.id, 'peak'); } else F.fb('Not that one. The fan peak sits at fan speed ÷ 60.'); });
  let sig = null, spec = null;
  function compute() { st.t0 += .25; sig = vibSim.signal({ rpm: st.rpm, u: st.u, phiU: st.phiU, W: st.bal.W }, (st.t0 * 1000) | 0); spec = vibSim.spectrum(sig.x); const tr = vibSim.track(sig.x, sig.f1); st.trk.push(tr); if (st.trk.length > 4) st.trk.shift(); }
  function avgTrack() { let I = 0, Q = 0; st.trk.forEach(t => { I += t.amp * Math.cos(t.ph); Q += t.amp * Math.sin(t.ph); }); I /= st.trk.length; Q /= st.trk.length; return { amp: Math.hypot(I, Q), ph: ((Math.atan2(Q, I) / DEGR) % 360 + 360) % 360 }; }
  function drawRaw(C) { if (!sig) return; const pts = []; for (let i = 0; i < 512; i++) pts.push([i / 2048, sig.x[i]]); C.line(pts, { color: CC.ink, width: 1.2 }); }
  function drawSp(C) {
    if (!spec) return; const pts = []; for (let k = 0; k <= 200; k++) pts.push([k * 2, spec[k]]); C.y.max = Math.max(6, Math.ceil(Math.max(...spec.slice(0, 200)) + 1));
    C.hline(4, 'advisory 4.0', {}); C.line(pts, { color: CC.ink, width: 1.5 });
    const f1 = st.rpm / 60, f2 = (8700 + 1.11 * st.rpm) / 60; const a1 = spec[Math.round(f1 / 2)], a2 = spec[Math.round(f2 / 2)];
    C.tag('Fan, once per turn: ' + fmt(f1, 1) + ' Hz', f1, Math.min(C.y.max * .95, a1 + .6), { color: CC.ink, align: f1 > 300 ? 'right' : 'left', bg: true, dy: -8 });
    if (f2 < 400) C.tag('Core: ' + fmt(f2, 0) + ' Hz', f2, Math.min(C.y.max * .8, a2 + 1.4), { color: CC.ink2, align: f2 > 300 ? 'right' : 'left', bg: true, dy: -8 });
  }
  /* B: balance */
  const cPol = chartIn(pB, { h: 300, axes: false, label: 'Polar plot of the fan seen from the front, 0° at the top', render: drawPol });
  cPol.x = { min: -1.25, max: 1.25, ticks: 0 }; cPol.y = { min: -1.25, max: 1.25, ticks: 0 }; cPol.pad = { l: 0, r: 0, t: 0, b: 0 };
  const steps = h('div', { cls: 'ctl' }); pB.appendChild(steps);
  const bS1 = mkBtn('1 Measure', () => balStep(1)), bS2 = mkBtn('2 Add a trial weight (30 g at 0°) and measure', () => balStep(2)), bS3 = mkBtn('3 Work out the fix', () => balStep(3)), bS4 = mkBtn('4 Fit it and measure', () => balStep(4));
  [bS1, bS2, bS3, bS4].forEach(b => steps.appendChild(b));
  const entry = h('div', { cls: 'ansrow' }, `<label class="lbl" for="balM">Correction mass (g)</label><input id="balM" type="number" step="0.5" min="0" max="120"><label class="lbl" for="balA">at angle (°)</label><input id="balA" type="number" step="1" min="0" max="359">`); pB.appendChild(entry);
  const kvB = mkKV([['m', 'Measured'], ['fit', 'Weights fitted'], ['res', 'Residual']]); pB.appendChild(kvB.el);
  const Vnow = () => vibSim.vec({ rpm: 4600, u: st.u, phiU: st.phiU, W: st.bal.W });
  const ang = v => ((Math.atan2(v[1], v[0]) / DEGR) % 360 + 360) % 360;
  function balStep(n) {
    const B = st.bal;
    if (n === 1) { B.W = [0, 0]; B.holes.fill(0); B.V0 = Vnow(); B.step = 1; B.V1 = null; B.fix = null; F.fb(`Measured: ${fmt(Math.hypot(...B.V0), 2)} units at ${fmt(ang(B.V0), 0)}°. Where is the heavy spot? Tap the fan.`); B.asking = true; }
    else if (n === 2 && B.step >= 1) { B.W = [750, 0]; B.V1 = Vnow(); B.step = 2; F.fb(`With 30 g at 0°: ${fmt(Math.hypot(...B.V1), 2)} units at ${fmt(ang(B.V1), 0)}°. The trial weight moved the arrow. Now work out the fix.`); }
    else if (n === 3 && B.step >= 2) {
      const al = vibSim.cdiv([B.V1[0] - B.V0[0], B.V1[1] - B.V0[1]], [750, 0]); const Wc = vibSim.cdiv([-B.V0[0], -B.V0[1]], al); B.fix = Wc; B.step = 3;
      const hs = vibSim.split(Wc);
      if (S.depth >= 4) F.fb('Your turn: α = (V1 − V0) / W_trial, then W = −V0 / α. Enter the mass (grams at 25 cm) and angle, then press 4. I\'ll split it across the two nearest holes.');
      else F.fb(`The trial weight moved the arrow by this much, in this direction; so one gram here moves it that much. To cancel the arrow I need ${fmt(Math.hypot(...Wc) / 25, 1)} g at ${fmt(ang(Wc), 0)}°. The nearest holes: ${fmt(hs[0][1], 1)} g at ${hs[0][0]}° and ${fmt(hs[1][1], 1)} g at ${hs[1][0]}°.`);
    }
    else if (n === 4 && B.step >= 3) {
      let Wc = B.fix; if (S.depth >= 4) { const m = +$('#balM').value, a = +$('#balA').value; if (!(m > 0)) { F.fb('Enter a mass and an angle first.'); return; } Wc = [m * 25 * Math.cos(a * DEGR), m * 25 * Math.sin(a * DEGR)]; }
      const hs = vibSim.split(Wc); B.holes.fill(0); hs.forEach(([a, g]) => B.holes[(a / 30) % 12] += g);
      B.W = [0, 0]; B.holes.forEach((g, i) => { B.W[0] += g * 25 * Math.cos(i * 30 * DEGR); B.W[1] += g * 25 * Math.sin(i * 30 * DEGR); });
      const V = Vnow(), res = Math.hypot(...V); B.step = 4;
      F.fb(res < .5 ? `<b>Residual ${fmt(res, 2)} units.</b> One trial run, and the fan is quiet.` : `Residual ${fmt(res, 2)} units. Not under 0.5 yet: check the angle and mass.`);
      if (res < .5) markTried(s.id, 'bal');
    }
    else F.fb('Do the steps in order: 1, 2, 3, 4.');
    cPol.draw(); upB();
  }
  cPol.cv.addEventListener('click', e => { const B = st.bal; if (!B.asking) return; const r = cPol.cv.getBoundingClientRect(); const px = cPol.iX(e.clientX - r.left), py = cPol.iY(e.clientY - r.top); B.guess = ((Math.atan2(px, py) / DEGR) + 360) % 360; B.asking = false; markTried(s.id, 'heavy'); F.fb(`You tapped ${fmt(B.guess, 0)}°. The heavy spot is actually at ${fmt(st.phiU, 0)}° (dashed). Above its critical speed a rotor spins about its centre of mass, so the heavy side sits on the inside of the whirl. That's why we never guess. We add a known weight and see what changes.`); cPol.draw(); });
  function drawPol(C, x) {
    const cx = C.X(0), cy = C.Y(0), R = C.X(1) - cx; const B = st.bal;
    x.strokeStyle = CC.line; x.lineWidth = 1; [.33, .66, 1].forEach(k => { x.beginPath(); x.arc(cx, cy, R * k, 0, 7); x.stroke(); });
    for (let i = 0; i < 12; i++) { const a = i * 30 * DEGR, px = cx + R * 1.08 * Math.sin(a), py = cy - R * 1.08 * Math.cos(a); x.beginPath(); x.arc(px, py, 5 + B.holes[i] / 6, 0, 7); x.fillStyle = B.holes[i] > 0 ? CC.ink : 'rgba(244,241,234,.15)'; x.fill(); if (B.holes[i] > 0) { x.font = FM; x.fillStyle = CC.ink; x.textAlign = 'center'; x.fillText(fmt(B.holes[i], 0) + ' g', px, py - 14); } }
    x.font = FU; x.fillStyle = CC.ink2; x.textAlign = 'center'; x.fillText('0° (once-per-turn tooth)', cx, cy - R - 26 < 12 ? 14 : cy - R - 26);
    const scale = R / 5; const arr = (v, col, dash) => { const px = cx + v[0] * scale * Math.sin(0) + 0, a = ang(v) * DEGR, m = Math.min(5, Math.hypot(...v)) * scale; const ex = cx + m * Math.sin(a), ey = cy - m * Math.cos(a); x.strokeStyle = col; x.lineWidth = 2.5; x.setLineDash(dash ? [5, 4] : []); x.beginPath(); x.moveTo(cx, cy); x.lineTo(ex, ey); x.stroke(); x.setLineDash([]); x.beginPath(); x.arc(ex, ey, 4, 0, 7); x.fillStyle = col; x.fill(); };
    if (B.V0) arr(B.V0, CC.ink); if (B.V1) arr(B.V1, CC.a); if (B.step === 4) arr(Vnow(), CC.fuel);
    if (B.guess != null) { const a = B.guess * DEGR; x.strokeStyle = CC.acc; x.lineWidth = 2; x.beginPath(); x.arc(cx + R * .9 * Math.sin(a), cy - R * .9 * Math.cos(a), 10, 0, 7); x.stroke(); const b = st.phiU * DEGR; x.setLineDash([4, 3]); x.beginPath(); x.arc(cx + R * .9 * Math.sin(b), cy - R * .9 * Math.cos(b), 14, 0, 7); x.stroke(); x.setLineDash([]); }
    if (B.step === 3 && S.depth < 4 && B.fix) { const a = ang(B.fix) * DEGR; x.strokeStyle = CC.fuel; x.setLineDash([3, 3]); x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + R * .8 * Math.sin(a), cy - R * .8 * Math.cos(a)); x.stroke(); x.setLineDash([]); }
  }
  function upB() { const B = st.bal; const V = Vnow(); kvB.set('m', B.V0 ? fmt(Math.hypot(...(B.step >= 4 ? V : B.step >= 2 ? B.V1 : B.V0)), 2) + ' u' : '---'); kvB.set('fit', B.holes.some(g => g > 0) ? B.holes.map((g, i) => g > 0 ? fmt(g, 1) + ' g @ ' + i * 30 + '°' : null).filter(Boolean).join(', ') : 'none'); kvB.set('res', B.step >= 4 ? fmt(Math.hypot(...V), 2) + ' u' : '---', B.step >= 4 && Math.hypot(...V) < .5 ? '' : ''); entry.hidden = S.depth < 4; }
  /* C: oil */
  const cOil = chartIn(pC, { h: 210, label: 'Chips caught per 25 hours and core vibration', x: { min: 0, max: 600, title: 'flight hours' }, y: { min: 0, max: 30, title: 'chips per 25 h · vibration ×20' }, render: drawOil });
  const plug = chartIn(pC, { h: 110, axes: false, label: 'The magnetic plug, magnified', render: drawPlug });
  const cC = h('div', { cls: 'ctl' }); [mkBtn('Fly another 25 hours', () => { st.oil.fly(); oilFb(); }), mkBtn('Inspect the plug', () => { st.inspect = true; plug.draw(); const lh = st.oil.hist[st.oil.hist.length - 1]; F.fb(lh ? (lh.flakes > 0 ? 'Bright flat flakes among the fuzz: bearing surface fatigue.' : 'Fine grey fuzz: normal wear.') : 'Nothing yet. Fly some hours first.'); }), mkBtn('Remove the engine', () => { const d = st.oil.remove(); oilFb(); })].forEach(b => cC.appendChild(b)); cC.appendChild(mkBtn('New engine', () => { st.oil = makeOil(Date.now() & 0xfff); st.inspect = false; F.fb('A fresh engine. Fly 25 hours at a time.'); cOil.draw(); plug.draw(); })); pC.appendChild(cC);
  function oilFb() { const O = st.oil, d = O.done; if (!d) { const lh = O.hist[O.hist.length - 1]; F.fb(`${O.t} h: ${lh.fuzz + lh.flakes} particles caught, core vibration ${fmt(lh.vib, 2)}.`); }
    else if (d.type === 'fail') F.fb(`<b>IN-FLIGHT SHUTDOWN</b> at ${O.t} h. The oil told you ${fmt(O.t - (O.hist.find(q => q.flakes > 0) || { t: O.t }).t)} hours ago. Vibration only spoke up at the end.`);
    else if (d.type === 'early') F.fb('Unnecessary removal. A shop visit is hugely expensive; fuzz is normal.');
    else if (d.type === 'good') { F.fb(`<b>Well judged:</b> ${fmt(d.used)} hours of warning used, ${fmt(d.left)} left in hand.`); markTried(s.id, 'oil'); }
    else F.fb(`Removed with only ${fmt(d.left)} hours left: lucky. Act on the first flakes.`);
    cOil.draw(); plug.draw(); }
  function drawOil(C, x) { const O = st.oil; O.hist.forEach(q => { const x0 = C.X(q.t - 22), x1 = C.X(q.t - 3); x.fillStyle = 'rgba(244,241,234,.35)'; const yf = C.Y(Math.min(30, q.fuzz)); x.fillRect(x0, yf, x1 - x0, C.Y(0) - yf); if (q.flakes) { const y2 = C.Y(Math.min(30, q.fuzz + q.flakes)); x.fillStyle = CC.oil; x.fillRect(x0, y2, x1 - x0, yf - y2); } }); const v = O.hist.map(q => [q.t, q.vib * 20]); C.line(v, { color: CC.ink }); if (v.length) C.endLabel(v, 'vibration', CC.ink); if (O.hist.some(q => q.flakes)) C.tag('flakes', 20, 28, { color: CC.oil, bg: true }); }
  function drawPlug(C, x) { const w = C.w; x.fillStyle = '#5b5f66'; x.fillRect(20, 30, 70, 50); x.fillStyle = '#8f969e'; x.fillRect(90, 42, 40, 26); x.font = FU; x.fillStyle = CC.ink2; x.fillText('magnetic plug', 20, 100); const lh = st.oil.hist[st.oil.hist.length - 1]; if (!st.inspect || !lh) return; const r = rng(lh.t); x.fillStyle = 'rgba(180,180,180,.8)'; for (let i = 0; i < lh.fuzz * 12; i++) x.fillRect(160 + r() * (w - 180), 20 + r() * 70, 2, 1); x.fillStyle = '#e8e8ef'; for (let i = 0; i < lh.flakes; i++) { const px = 160 + r() * (w - 190), py = 25 + r() * 60; x.beginPath(); x.ellipse(px, py, 6, 3, r() * 3, 0, 7); x.fill(); } x.fillStyle = CC.ink2; x.fillText('magnified', 160, 105); }
  function show() { pA.hidden = st.tab !== 0; pB.hidden = st.tab !== 1; pC.hidden = st.tab !== 2; requestAnimationFrame(() => { [cRaw, cSp, cPol, cOil, plug].forEach(c => c.draw()); }); upB(); }
  F.onReset = () => { st.rpm = 4600; st.u = 1200; sR.set(4600); sU.set(1200); tTr.set(false); st.track = false; st.bal = { step: 0, V0: null, V1: null, W: [0, 0], guess: null, holes: new Array(12).fill(0) }; show(); F.fb('Reset: cruise, 4,600 rpm, the bird left 1,200 g·cm of unbalance.'); };
  show(); F.fb('Cruise at 4,600 rpm. The raw signal is a mess. Tap the fan peak on the spectrum.');
  let acc = 0;
  return {
    tick(dt) {
      acc += dt; if (acc >= .25 && st.tab === 0) { acc = 0; compute(); const tr = avgTrack(); kvA.set('fan', st.track ? fmt(tr.amp, 1) + ' u at ' + fmt(tr.ph, 0) + '°' : fmt(spec[Math.round(st.rpm / 120)], 1) + ' u'); kvA.set('core', fmt(spec[Math.round((8700 + 1.11 * st.rpm) / 120)] || 0, 1) + ' u'); if (this.visible) { cRaw.draw(); cSp.draw(); } cSp.aria(`Fan peak ${fmt(st.rpm / 60, 0)} Hz`); if (st.track && !st.peakTapped && !F.lastFb.startsWith('Fan')) {} }
    },
    world(w) { const W = st.bal.W, U = [st.u * Math.cos(st.phiU * DEGR) + W[0], st.u * Math.sin(st.phiU * DEGR) + W[1]]; w.vib.u = Math.hypot(...U); w.vib.phase = st.phiU; w.vib.orbit = clamp(vibSim.a1(Math.hypot(...U), st.tab === 0 ? st.rpm : 4600) / 6, 0, 1); w.vib.trim = st.bal.holes.some(g => g > 0) ? 1 : 0; w.vib.chips = st.oil.hist.length ? st.oil.hist[st.oil.hist.length - 1].flakes : 0; w.n1 = (st.tab === 0 ? st.rpm : 4600) / 5175; w.n2 = .93; w.sel = 'sVib1'; }
  };
};
