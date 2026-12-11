/* ================================================================
   BENCHES (1 to 6). Each bench is a thin controller over a sim.
   Factory(frame, stop) -> { tick(dt), world(w), destroy(), depth(d) }
   ================================================================ */
const MODEL_NOTE = 'A simplified model tuned to behave like a 737/A320-size engine. Real engine models have hundreds of terms; this one has the handful that matter here.';
const BENCHES = {};
const HELP = {};
function h(tag, attrs, html) { const e = D_.createElement(tag); if (attrs) Object.keys(attrs).forEach(k => { if (k === 'cls') e.className = attrs[k]; else if (k === 'style') e.style.cssText = attrs[k]; else e.setAttribute(k, attrs[k]); }); if (html != null) e.innerHTML = html; return e; }
function mkSlider(label, min, max, step, val, fmtv, on, o) {
  o = o || {}; const id = 'sl' + Math.random().toString(36).slice(2, 8);
  const w = h('div', { cls: 'sld' }, `<label for="${id}">${esc(label)}</label><input class="rg" type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"><output for="${id}"></output>`);
  const inp = $('input', w), out = $('output', w);
  const upd = () => { const v = +inp.value; out.textContent = fmtv(v); inp.setAttribute('aria-valuetext', o.say ? o.say(v) : fmtv(v)); inp.style.setProperty('--pc', (100 * (v - min) / (max - min)) + '%'); };
  inp.addEventListener('input', () => { upd(); on && on(+inp.value); });
  inp.addEventListener('keydown', e => { if (e.key === 'PageUp' || e.key === 'PageDown') { e.preventDefault(); const st = (max - min) / 10; inp.value = clamp(+inp.value + (e.key === 'PageUp' ? st : -st), min, max); upd(); on && on(+inp.value); } });
  upd();
  return { el: w, inp, get: () => +inp.value, set(v, fire) { inp.value = v; upd(); if (fire) on && on(+inp.value); } };
}
function mkSeg(opts, val, on, label, cls) {
  const w = h('div', { cls: 'seg' + (cls ? ' ' + cls : ''), role: 'group', 'aria-label': label || '' });
  opts.forEach(([v, t]) => { const b = h('button', { type: 'button', 'aria-pressed': String(v === val), 'data-v': v }, t); b.addEventListener('click', () => { if (b.disabled) return; set(v); on && on(v); }); w.appendChild(b); });
  const set = v => { val = v; $$('button', w).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === String(v)))); };
  return { el: w, set, get: () => val, btn: v => $(`button[data-v="${v}"]`, w) };
}
function mkToggle(label, on, cb, words) {
  words = words || ['Off', 'On'];
  const b = h('button', { type: 'button', cls: 'tg', 'aria-pressed': String(!!on) }, `<span>${esc(label)}</span><span class="sw" aria-hidden="true"></span><span class="sw2">${on ? words[1] : words[0]}</span>`);
  const set = v => { on = !!v; b.setAttribute('aria-pressed', String(on)); $('.sw2', b).textContent = on ? words[1] : words[0]; };
  b.addEventListener('click', () => { set(!on); cb && cb(on); });
  return { el: b, set, get: () => on };
}
function mkBtn(label, cb, cls) { const b = h('button', { type: 'button', cls: 'bbtn' + (cls ? ' ' + cls : '') }, label); b.addEventListener('click', cb); return b; }
function mkKV(items) { const w = h('div', { cls: 'kv' }); const m = {}; items.forEach(([k, lab, cl]) => { const d = h('div', null, `<span class="k">${esc(lab)}</span><span class="v ${cl || ''}" data-k="${k}">---</span>`); w.appendChild(d); m[k] = $('.v', d); }); return { el: w, set(k, v, cl) { if (!m[k]) return; if (m[k].textContent !== v) m[k].textContent = v; if (cl != null) m[k].className = 'v ' + cl; m[k].classList.toggle('long', String(v).length > 11); } }; }
function mkPredict(q, opts, right, why, onAns) {
  const w = h('div', { cls: 'predict' }, `<p class="pq">Predict first: ${esc(q)}</p><div class="po"></div><p class="pr" aria-live="polite"></p>`);
  opts.forEach((o, i) => { const b = mkBtn(esc(o), () => { $$('.po .bbtn', w).forEach(x => x.setAttribute('aria-pressed', String(x === b))); $('.pr', w).innerHTML = (i === right ? '<b>Good call.</b> ' : '<b>Hold that thought.</b> ') + esc(why); onAns && onAns(i === right); }); $('.po', w).appendChild(b); });
  return w;
}
function mkTabs(names, on) {
  const w = h('div', { cls: 'tabs', role: 'tablist' });
  names.forEach((n, i) => { const b = h('button', { role: 'tab', 'aria-selected': String(i === 0), type: 'button' }, esc(n)); b.addEventListener('click', () => { $$('button', w).forEach(x => x.setAttribute('aria-selected', String(x === b))); on(i); }); w.appendChild(b); });
  return w;
}
function benchFrame(host, s) {
  const el = h('div', { cls: 'bench', role: 'group', 'aria-label': 'Bench: ' + s.benchTitle });
  el.innerHTML = `<div class="bh"><h3>${esc(s.benchTitle)}</h3><button class="bib" data-r aria-label="Reset the bench"><svg class="ico"><use href="#i-reset"/></svg></button><button class="bib" data-h aria-label="How to use this bench" aria-expanded="false"><svg class="ico"><use href="#i-help"/></svg></button></div><div class="help" hidden>${(HELP[s.bench] || []).map(p => `<p>${p}</p>`).join('')}<p>${MODEL_NOTE}</p></div><div class="bb"></div><p class="fb" aria-live="polite"></p>`;
  host.appendChild(el);
  $('[data-h]', el).addEventListener('click', e => { const hp = $('.help', el); hp.hidden = !hp.hidden; e.currentTarget.setAttribute('aria-expanded', String(!hp.hidden)); });
  const F = { el, body: $('.bb', el), fbEl: $('.fb', el), lastFb: '', fb(t) { if (t !== F.lastFb) { F.lastFb = t; F.fbEl.innerHTML = t; } }, onReset: null };
  $('[data-r]', el).addEventListener('click', () => F.onReset && F.onReset());
  return F;
}
function chartIn(parent, o) { const wrap = h('div', { cls: 'cv' }); const cv = h('canvas'); wrap.appendChild(cv); parent.appendChild(wrap); const C = Chart(cv, o); watchChart(C); return C; }
function mountBench(s, host) {
  destroyBench(); if (!host || !BENCHES[s.bench]) return;
  const F = benchFrame(host, s);
  let B = null; try { B = BENCHES[s.bench](F, s) || {}; } catch (e) { errlog.push('bench ' + s.bench + ': ' + e.message); console.error(e); B = {}; }
  B.F = F; B.stop = s; B.visible = true; APP.bench = B;
  if (W_.IntersectionObserver) { B.io = new IntersectionObserver(es => es.forEach(en => B.visible = en.isIntersecting)); B.io.observe(F.el); }
  requestAnimationFrame(() => CHARTS.forEach(c => c.cv.isConnected && c.draw()));
  if (B.depth) safe('bench depth', () => B.depth(S.depth));
}
function destroyBench() { const B = APP.bench; if (!B) return; safe('bench destroy', () => B.destroy && B.destroy()); if (B.io) B.io.disconnect(); APP.bench = null; world.sel = null; world.loop.active = 0; }
const pct = v => fmt(100 * v, 0) + '%';

/* ================= Bench 1: Four senses ================= */
HELP.senses = ['Pick an instrument with the four buttons. Drag the sliders; the readout and the plot answer at once.', 'Hot spots: drag the orange handle round the ring to move the hot streak, and tap a probe to break it.'];
BENCHES.senses = (F, s) => {
  const st = { mode: 0, Th: 900, Tc: 60, corr: true, where: false, zone: .5, zoneA: 600, thetaH: 112, broken: new Array(8).fill(false), cold: false, thetaC: 0, guess: null, P: 26, hot: false, frozen: false, frozenV: null, rpm: 5175, odd: false, phase: 0, blind: null };
  const seg = mkSeg([[0, 'Thermocouple'], [1, 'Hot spots'], [2, 'Pressure'], [3, 'Speed']], 0, v => { st.mode = +v; show(); }, 'Instrument', 'full');
  F.body.appendChild(seg.el);
  const panes = [0, 1, 2, 3].map(() => { const p = h('div'); p.style.marginTop = '12px'; F.body.appendChild(p); return p; });
  /* A: thermocouple */
  const pA = panes[0];
  const cA = chartIn(pA, { h: 200, axes: false, label: 'Thermocouple: two wires from a hot tip to the cold end and a voltmeter', render: drawTC });
  const sTh = mkSlider('Tip temperature', 0, 1100, 5, st.Th, v => fmt(v) + ' °C', v => { st.Th = v; upd(); });
  const sTc = mkSlider('My end (cold end)', 0, 80, 1, st.Tc, v => fmt(v) + ' °C', v => { st.Tc = v; upd(); });
  const tCorr = mkToggle('Cold-end correction', true, v => { st.corr = v; upd(); });
  const bWhere = mkBtn('Where is the voltage made?', () => { st.where = !st.where; bWhere.setAttribute('aria-pressed', String(st.where)); bWhere.textContent = st.where ? 'Back to the probe' : 'Where is the voltage made?'; zoneH.hidden = !st.where; upd(); });
  const ctlA = h('div', { cls: 'ctl col1' }); [sTh.el, sTc.el].forEach(e => ctlA.appendChild(e)); pA.appendChild(ctlA);
  const ctlA2 = h('div', { cls: 'ctl' }); ctlA2.appendChild(tCorr.el); ctlA2.appendChild(bWhere); pA.appendChild(ctlA2);
  const kvA = mkKV([['V', 'Voltage'], ['T', 'I report'], ['E', 'Error']]); pA.appendChild(kvA.el);
  const zoneH = cA.addHandle({ name: 'Heat zone position along the wire', get: () => [st.zone, .35], set: (x) => { st.zone = clamp(x, .05, .95); }, axis: 'x', step: [.02, 0], fmt: () => 'heat at ' + Math.round(st.zone * 100) + '% along', onchange: upd });
  zoneH.hidden = true;
  cA.x = { min: 0, max: 1, ticks: 0 }; cA.y = { min: 0, max: 1, ticks: 0 }; cA.pad = { l: 16, r: 16, t: 10, b: 10 };
  function tProfile(x) { /* along the straight wire: left = cold end (Tc), right = tip (Th), plus the movable heat zone */
    const tip = st.Th, base = st.Tc + (tip - st.Tc) * smooth(clamp((x - .82) / .18, 0, 1));
    return base + st.zoneA * Math.exp(-Math.pow((x - st.zone) / .06, 2));
  }
  function drawTC(C, x) {
    const w = C.w, H = C.h;
    if (!st.where) {
      /* probe drawing */
      const y1 = 70, y2 = 100, tipX = w - 70, blkX = 120;
      x.fillStyle = '#20252e'; x.fillRect(24, 50, 70, 70); x.strokeStyle = CC.ink3; x.strokeRect(24.5, 50.5, 70, 70);
      x.font = FU; x.fillStyle = CC.ink2; x.textAlign = 'center'; x.fillText('cold end', 59, 140); x.fillText(fmt(st.Tc) + ' °C', 59, 160);
      x.lineWidth = 4; x.lineCap = 'round';
      const grad = (yy, col) => { const g = x.createLinearGradient(blkX, 0, tipX, 0); g.addColorStop(0, col); g.addColorStop(.75, col); g.addColorStop(1, rampCSS(tOfT(st.Th))); x.strokeStyle = g; x.beginPath(); x.moveTo(94, yy); x.lineTo(tipX, yy); x.lineTo(tipX + 18, 85); x.stroke(); };
      grad(y1, '#d9d4c8'); grad(y2, '#6f6a62');
      x.beginPath(); x.arc(tipX + 18, 85, 7, 0, 7); x.fillStyle = rampCSS(tOfT(st.Th)); x.fill();
      /* flame */
      const fh = 12 + 36 * st.Th / 1100; x.fillStyle = 'rgba(255,122,46,.55)'; x.beginPath(); x.moveTo(tipX + 6, 120); x.quadraticCurveTo(tipX + 18, 120 - fh * 1.4, tipX + 30, 120); x.fill();
      x.fillStyle = CC.ink2; x.font = FU; x.fillText('tip ' + fmt(st.Th) + ' °C', tipX + 10, 145);
      /* meter */
      const r = sensesSim.tc(st.Th, st.Tc, st.corr);
      x.fillStyle = '#0f1318'; x.fillRect(w / 2 - 80, 130, 160, 52); x.strokeStyle = CC.line; x.strokeRect(w / 2 - 79.5, 130.5, 160, 52);
      x.font = '500 26px "JetBrains Mono", monospace'; x.fillStyle = CC.ink; x.fillText(fmt(r.V, 2) + ' mV', w / 2, 165);
      x.font = FU; x.fillStyle = CC.ink3; x.fillText('voltmeter', w / 2, 124);
      x.textAlign = 'left'; x.fillStyle = '#d9d4c8'; x.fillText('wire A', blkX + 10, y1 - 10); x.fillStyle = '#9b958b'; x.fillText('wire B', blkX + 10, y2 + 22);
    } else {
      /* straight wire with temperature colour, running total of voltage under it */
      const L = 30, R = w - 30, wy = 46, N = 160; let prevE = tcE(tProfile(0)), V0 = prevE;
      for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N; x.strokeStyle = rampCSS(tOfT(tProfile((a + b) / 2))); x.lineWidth = 8; x.beginPath(); x.moveTo(L + a * (R - L), wy); x.lineTo(L + b * (R - L) + .5, wy); x.stroke(); }
      x.font = FU; x.fillStyle = CC.ink2; x.textAlign = 'left'; x.fillText('cold end', L, 22); x.textAlign = 'right'; x.fillText('tip', R, 22);
      const top = 80, bot = H - 22; let vmax = 0; const vs = []; for (let i = 0; i <= N; i++) { const v = tcE(tProfile(i / N)) - V0; vs.push(v); vmax = Math.max(vmax, Math.abs(v)); }
      vmax = Math.max(vmax, 5); const Y = v => bot - v / vmax * (bot - top);
      x.strokeStyle = CC.line; x.lineWidth = 1; x.beginPath(); x.moveTo(L, Y(0) + .5); x.lineTo(R, Y(0) + .5); x.stroke();
      x.strokeStyle = CC.ink; x.lineWidth = 2; x.beginPath(); vs.forEach((v, i) => { const px = L + i / N * (R - L); i ? x.lineTo(px, Y(v)) : x.moveTo(px, Y(v)); }); x.stroke();
      x.textAlign = 'left'; x.fillStyle = CC.ink2; x.fillText('running total of voltage', L, top - 6);
      x.textAlign = 'right'; x.fillStyle = CC.ink; x.font = FM; x.fillText(fmt(vs[N], 2) + ' mV', R, Y(vs[N]) - 8);
    }
  }
  /* B: hot spots ring */
  const pB = panes[1];
  const flexB = h('div', { cls: 'flex' }); pB.appendChild(flexB);
  const ringWrap = h('div', { cls: 'grow' }); flexB.appendChild(ringWrap);
  const cB = chartIn(ringWrap, { h: 280, axes: false, label: 'Turbine exit ring with eight probes', render: drawRing });
  cB.x = { min: -1.3, max: 1.3, ticks: 0 }; cB.y = { min: -1.3, max: 1.3, ticks: 0 }; cB.pad = { l: 0, r: 0, t: 0, b: 0 };
  const listB = h('div', { style: 'min-width:190px' }); flexB.appendChild(listB);
  const ctlB = h('div', { cls: 'ctl' }); pB.appendChild(ctlB);
  const tBlock = mkToggle('Blocked nozzle', false, v => { st.cold = v; st.guess = null; if (v) st.thetaC = Math.round(Math.random() * 359); upd(); });
  ctlB.appendChild(tBlock.el);
  ctlB.appendChild(mkBtn('Mend all probes', () => { st.broken.fill(false); upd(); }));
  /* ring geometry: angle 0 at top, clockwise */
  const ringPt = (deg, r) => [r * Math.sin(deg * DEGR), r * Math.cos(deg * DEGR)];
  cB.addHandle({ name: 'Hot streak angle', get: () => ringPt(st.thetaH, 1.06), set: (px, py) => { st.thetaH = ((Math.atan2(px, py) / DEGR) + 360) % 360; }, step: [0, 0], fmt: () => 'hot streak at ' + Math.round(st.thetaH) + '°', onchange: upd });
  const hK = cB.handles[0]; hK.el.addEventListener('keydown', e => { if (/Arrow/.test(e.key)) { e.preventDefault(); e.stopPropagation(); st.thetaH = (st.thetaH + (e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 3 : -3) + 360) % 360; upd(); cB.draw(); } }, true);
  const probeBtns = [];
  for (let k = 0; k < 8; k++) { const b = h('button', { cls: 'hdl', 'aria-label': 'Probe ' + (k + 1) + ' at ' + k * 45 + ' degrees. Press to break or mend.', 'aria-pressed': 'false', style: 'position:absolute;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;z-index:2' }); b.addEventListener('click', () => { st.broken[k] = !st.broken[k]; b.setAttribute('aria-pressed', String(st.broken[k])); upd(); }); ringWrap.appendChild(b); probeBtns.push(b); }
  cB.cv.addEventListener('click', e => { if (!st.cold) return; const r = cB.cv.getBoundingClientRect(); const px = cB.iX(e.clientX - r.left), py = cB.iY(e.clientY - r.top); if (Math.hypot(px, py) < .55) return; st.guess = ((Math.atan2(px, py) / DEGR) + 360) % 360; upd(); });
  function drawRing(C, x) {
    const r = sensesSim.ring({ thetaH: st.thetaH, Ah: 120, cold: st.cold, thetaC: st.thetaC, broken: st.broken });
    const cx = C.X(0), cy = C.Y(0), R1 = (C.X(1) - cx) * .78, R2 = (C.X(1) - cx) * 1.0;
    for (let d = 0; d < 360; d += 2) { const a0 = (d - 90 - 1) * DEGR, a1 = (d - 90 + 1.5) * DEGR; x.beginPath(); x.arc(cx, cy, R2, a0, a1); x.arc(cx, cy, R1, a1, a0, true); x.closePath(); x.fillStyle = rampCSS(tOfT(r.T(d))); x.fill(); }
    x.font = FU; x.fillStyle = CC.ink2; x.textAlign = 'center'; x.fillText('seen from behind', cx, cy - 6); x.fillStyle = CC.ink3; x.fillText('tap the ring', cx, cy + 14);
    for (let k = 0; k < 8; k++) {
      const [px, py] = ringPt(k * 45, .89), X = C.X(px), Y = C.Y(py);
      x.beginPath(); x.arc(X, Y, 8, 0, 7); x.fillStyle = st.broken[k] ? '#3a3f47' : CC.stage; x.fill(); x.lineWidth = 2; x.strokeStyle = st.broken[k] ? CC.ink3 : CC.ink; x.stroke();
      if (st.broken[k]) { x.beginPath(); x.moveTo(X - 5, Y - 5); x.lineTo(X + 5, Y + 5); x.moveTo(X + 5, Y - 5); x.lineTo(X - 5, Y + 5); x.stroke(); }
      const [lx, ly] = ringPt(k * 45, 1.2); x.font = FM; x.fillStyle = CC.ink2; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(k + 1), C.X(lx), C.Y(ly));
      probeBtns[k].style.left = X + 'px'; probeBtns[k].style.top = Y + 'px';
    }
    if (st.guess != null) { const [gx, gy] = ringPt(st.guess, .89); x.strokeStyle = CC.acc; x.lineWidth = 2; x.beginPath(); x.arc(C.X(gx), C.Y(gy), 14, 0, 7); x.stroke(); }
    if (st.cold && st.guess != null) { const [tx, ty] = ringPt(st.thetaC, .89); x.setLineDash([4, 3]); x.strokeStyle = CC.cold; x.beginPath(); x.arc(C.X(tx), C.Y(ty), 18, 0, 7); x.stroke(); x.setLineDash([]); }
  }
  /* C: pressure */
  const pC = panes[2];
  const cC = chartIn(pC, { h: 190, axes: false, label: 'Pressure sensor: a diaphragm that bows, a bridge of four gauges, and the output', render: drawP });
  const sP = mkSlider('Pressure', 0, 35, .1, st.P, v => fmt(v, 1) + ' bar', v => { st.P = v; upd(); });
  const tHot = mkToggle('Sensor is 60 °C hotter', false, v => { st.hot = v; upd(); });
  const tFrz = mkToggle('Water froze in the sense line', false, v => { st.frozen = v; st.frozenV = v ? st.P : null; upd(); });
  const ctlC = h('div', { cls: 'ctl col1' }); ctlC.appendChild(sP.el); pC.appendChild(ctlC);
  const ctlC2 = h('div', { cls: 'ctl' }); ctlC2.appendChild(tHot.el); ctlC2.appendChild(tFrz.el); pC.appendChild(ctlC2);
  const kvC = mkKV([['tr', 'True pressure'], ['mv', 'Bridge output'], ['rd', 'I read']]); pC.appendChild(kvC.el);
  function drawP(C, x) {
    const w = C.w, Pv = st.frozen ? st.frozenV : st.P, bow = Pv / 35;
    const cx = Math.min(170, w * .3), cy = 95;
    x.strokeStyle = CC.ink3; x.lineWidth = 2; x.strokeRect(cx - 80, cy - 60, 160, 120);
    x.fillStyle = 'rgba(63,156,255,.18)'; x.fillRect(cx - 78, cy + 2, 156, 56);
    x.strokeStyle = CC.ink; x.lineWidth = 3; x.beginPath(); x.moveTo(cx - 80, cy); x.quadraticCurveTo(cx, cy - 46 * bow, cx + 80, cy); x.stroke();
    x.font = FU; x.fillStyle = CC.ink2; x.textAlign = 'center'; x.fillText('pressure in', cx, cy + 40); x.fillText('diaphragm', cx, cy - 66);
    /* bridge */
    const bx = Math.max(cx + 150, w * .6), by = 95, d = 44;
    x.strokeStyle = CC.ink2; x.lineWidth = 1.5; x.beginPath(); x.moveTo(bx, by - d); x.lineTo(bx + d, by); x.lineTo(bx, by + d); x.lineTo(bx - d, by); x.closePath(); x.stroke();
    [[bx - d / 2, by - d / 2], [bx + d / 2, by - d / 2], [bx + d / 2, by + d / 2], [bx - d / 2, by + d / 2]].forEach(([px, py], i) => { x.fillStyle = i % 2 ? 'rgba(255,154,60,.7)' : 'rgba(181,140,255,.7)'; x.fillRect(px - 7, py - 7, 14, 14); });
    x.fillStyle = CC.ink2; x.fillText('4 gauges', bx, by + d + 22);
    const mV = sensesSim.press(Pv, st.hot).mV; x.font = '500 22px "JetBrains Mono", monospace'; x.fillStyle = CC.ink; x.textAlign = 'left'; if (bx + d + 16 + 100 < w) x.fillText(fmt(mV, 1) + ' mV', bx + d + 16, by + 8);
  }
  /* D: speed */
  const pD = panes[3];
  const cD = chartIn(pD, { h: 200, axes: false, label: 'Toothed wheel, magnetic pickup and its oscilloscope trace', render: drawSpd });
  const sR = mkSlider('Fan speed', 0, 5400, 5, st.rpm, v => fmt(v) + ' rpm', v => { st.rpm = v; upd(); });
  const tOdd = mkToggle('One odd tooth', false, v => { st.odd = v; upd(); });
  const ctlD = h('div', { cls: 'ctl col1' }); ctlD.appendChild(sR.el); pD.appendChild(ctlD); const ctlD2 = h('div', { cls: 'ctl' }); ctlD2.appendChild(tOdd.el); pD.appendChild(ctlD2);
  const ans = h('div', { cls: 'ansrow' }, `<label class="lbl" for="blindIn">Slowest speed I can see (rpm)</label><input id="blindIn" type="number" min="0" max="5400" step="5" inputmode="numeric">`);
  ans.appendChild(mkBtn('Check', () => { const v = +$('#blindIn').value; if (Math.abs(v - 250) <= 15) { markTried(s.id, 'blind'); F.fb('<b>Right.</b> Below about 250 rpm each blip is under my 1 V threshold.'); } else F.fb(v < 250 ? 'Lower than that, the blips are under my 1 V line. Try sliding up from zero.' : 'I can still see it below that. Keep sliding down.'); }));
  pD.appendChild(ans);
  function drawSpd(C, x) {
    const w = C.w, H = C.h, r = sensesSim.speed(st.rpm, st.odd);
    const cx = 80, cy = 96, R = 62; const ph = st.phase;
    x.fillStyle = '#20252e'; x.beginPath(); x.arc(cx, cy, R - 10, 0, 7); x.fill();
    for (let k = 0; k < 30; k++) { const a = ph + k * 2 * Math.PI / 30, tall = st.odd && k === 0 ? 1.5 : 1; x.save(); x.translate(cx, cy); x.rotate(a); x.fillStyle = st.odd && k === 0 ? CC.accT : CC.ink2; x.fillRect(R - 12, -3, 12 * tall, 6); x.restore(); }
    x.fillStyle = '#5b5f66'; x.fillRect(cx + R + 10, cy - 10, 34, 20); x.strokeStyle = CC.sig || CC.a; x.strokeStyle = CC.a; x.lineWidth = 2; x.beginPath(); x.moveTo(cx + R + 44, cy); x.lineTo(cx + R + 70, cy); x.stroke();
    x.font = FU; x.fillStyle = CC.ink2; x.textAlign = 'center'; x.fillText('30 teeth', cx, cy + R + 22); x.fillText('pickup', cx + R + 27, cy - 18);
    /* scope */
    const L = Math.min(cx + R + 80, w * .42), Rr = w - 10, T = 20, B = H - 26, mid = (T + B) / 2, vmax = 24;
    x.strokeStyle = CC.line; x.lineWidth = 1; x.strokeRect(L + .5, T + .5, Rr - L, B - T);
    const Y = v => mid - v / vmax * (B - T) / 2;
    x.setLineDash([6, 5]); x.strokeStyle = CC.acc; x.beginPath(); x.moveTo(L, Y(1)); x.lineTo(Rr, Y(1)); x.stroke(); x.setLineDash([]);
    x.font = FM; x.fillStyle = CC.accT; x.textAlign = 'right'; x.fillText('threshold 1 V', Rr - 4, Y(1) - 6);
    /* 20 ms window; the waveform is drawn in a log-like visual scale so small blips are still visible */
    const win = .02, N = Math.max(200, Math.round(Rr - L));
    x.strokeStyle = CC.ink; x.lineWidth = 1.5; x.beginPath();
    for (let i = 0; i <= N; i++) { const t = i / N * win; const th = 2 * Math.PI * r.f * t + ph * 30; let v = r.Vpk * Math.sin(th); if (st.odd) { const rev = (r.f / 30) * t + ph / (2 * Math.PI); const fr = rev - Math.floor(rev); if (fr < 1 / 30) v *= 1.5; } const px = L + i / N * (Rr - L); i ? x.lineTo(px, Y(clamp(v, -vmax, vmax))) : x.moveTo(px, Y(clamp(v, -vmax, vmax))); }
    x.stroke();
    x.fillStyle = CC.ink2; x.font = FU; x.textAlign = 'left'; x.fillText('20 ms of the pickup signal (volts)', L + 4, H - 6);
  }
  function upd() {
    world.sel = ['sEGT', 'sEGT', 'sPS3', 'sN1'][st.mode];
    if (st.mode === 0) {
      const r = sensesSim.tc(st.Th, st.Tc, st.corr);
      kvA.set('V', fmt(r.V, 2) + ' mV'); kvA.set('T', fmt(r.shown, 0) + ' °C'); kvA.set('E', (Math.abs(r.err) < .5 ? '0' : fmtS(r.err, 0)) + ' °C', Math.abs(r.err) > 5 ? 'hot' : '');
      if (st.where) { const v = tcE(tProfile(1)) - tcE(tProfile(0)); F.fb(Math.abs(st.Th - st.Tc) < 1 && Math.abs(v) < .01 ? 'Both ends at the same temperature: <b>0.00 mV</b>, however hot the middle is. The voltage is made where temperature is changing along the wire, not at the tip.' : 'The voltage is made along the part of the wire where temperature is changing, not at the tip. The tip just joins the circuit. Set the tip to ' + fmt(st.Tc) + ' °C to see the middle make nothing.'); }
      else F.fb(`${fmt(st.Th)} °C at the tip, ${fmt(st.Tc)} °C at my end: <b>${fmt(r.V, 2)} mV</b>. ` + (st.corr ? `With the cold-end correction I report ${fmt(r.shown)} °C. Forget it and I'd report ${fmt(sensesSim.tc(st.Th, st.Tc, false).shown)} °C.` : `Without the correction I report ${fmt(r.shown)} °C: ${fmt(-r.err)} °C too low.`));
      if (!st.corr && r.err <= -55 && r.err >= -65) markTried(s.id, 'cold');
      cA.draw();
    } else if (st.mode === 1) {
      const r = sensesSim.ring({ thetaH: st.thetaH, Ah: 120, cold: st.cold, thetaC: st.thetaC, broken: st.broken });
      const base = sensesSim.ring({ thetaH: st.thetaH, Ah: 0, cold: st.cold, thetaC: st.thetaC, broken: st.broken });
      listB.innerHTML = `<table class="sigt" style="table-layout:auto"><tbody>${r.probes.map((v, k) => `<tr><td>Probe ${k + 1}</td><td class="${st.broken[k] ? 'inv' : ''}" style="text-align:right">${st.broken[k] ? 'OPEN' : fmt(v, 0)}</td></tr>`).join('')}<tr><td><b>Average</b></td><td style="text-align:right;color:var(--ink)">${fmt(r.avg, 0)}</td></tr><tr><td>True mean</td><td style="text-align:right">${fmt(r.trueMean, 0)}</td></tr><tr><td>Hottest true</td><td style="text-align:right;color:#ffc18a">${fmt(r.peak, 0)}</td></tr></tbody></table>`;
      const moved = r.avg - base.avg;
      if (st.cold && st.guess != null) { let d = Math.abs(st.guess - st.thetaC) % 360; d = Math.min(d, 360 - d); if (d <= 22.5) { markTried(s.id, 'nozzle'); F.fb(`<b>Found it</b> within ${fmt(d, 0)}°: the blocked nozzle sits near ${fmt(st.thetaC, 0)}°. Mechanics do exactly this with the EGT spread.`); } else F.fb(`Not quite: ${fmt(d, 0)}° away. Look for the two probes that read lowest; the cold streak sits between them.`); }
      else if (st.cold) F.fb('A fuel nozzle is blocked: a cold streak hides somewhere. Read the eight values, then tap the ring where you think it is.');
      else F.fb(`The streak adds ${fmt(moved, 1)} °C to my eight-probe average while the hottest gas is ${fmt(r.peak, 0)} °C.` + (st.broken.some(Boolean) ? ` With ${st.broken.filter(Boolean).length} probe${st.broken.filter(Boolean).length > 1 ? 's' : ''} broken, I average the survivors: ${fmt(r.avg, 0)} °C.` : ''));
      if (!st.broken.some(Boolean) && !st.cold && Math.abs(moved) < 4 && r.peak > 1000) markTried(s.id, 'hide');
      cB.draw();
    } else if (st.mode === 2) {
      const Pv = st.frozen ? st.frozenV : st.P, mv = sensesSim.press(Pv, st.hot).mV, rd = mv / 30 * 35;
      kvC.set('tr', fmt(st.P, 1) + ' bar'); kvC.set('mv', fmt(mv, 1) + ' mV'); kvC.set('rd', fmt(rd, 1) + ' bar', Math.abs(rd - st.P) > .3 ? 'hot' : '');
      F.fb(st.frozen ? (Math.abs(st.P - st.frozenV) > .3 ? `I read ${fmt(rd, 1)} bar; the truth is ${fmt(st.P, 1)}. Still a perfectly reasonable number. That's what makes this fault dangerous: it isn't out of range, it's just old.` : 'The line is frozen. Move the pressure and watch my reading.') : st.hot ? `60 °C hotter adds a zero shift of 1.2% of full scale: I read ${fmt(rd, 1)} bar instead of ${fmt(st.P, 1)}. That's why each sensor carries its own temperature correction.` : `${fmt(st.P, 1)} bar bows the diaphragm; the bridge gives ${fmt(mv, 1)} mV: 3 mV per volt of excitation at full scale.`);
      cC.draw();
    } else {
      const r = sensesSim.speed(st.rpm, st.odd);
      F.fb(r.seen ? `<b>${fmt(r.f, 0)} Hz → ${fmt(st.rpm)} rpm → N1 ${fmt(100 * r.n1, 0)}%</b>` + (st.odd ? '. The odd tooth gives a once-per-turn marker: it tells me where the shaft is in its turn. We\'ll need it at cruise to find which blade is heavy.' : '') : 'N1 ---. Too slow to see. The slower the wheel, the weaker each blip. I\'m blind for the first moments of every start.');
      cD.draw();
    }
  }
  function show() { panes.forEach((p, i) => p.hidden = i !== st.mode); upd(); requestAnimationFrame(() => { [cA, cB, cC, cD][st.mode].draw(); }); }
  F.onReset = () => { Object.assign(st, { Th: 900, Tc: 60, corr: true, where: false, thetaH: 112, cold: false, guess: null, P: 26, hot: false, frozen: false, rpm: 5175, odd: false }); st.broken.fill(false); sTh.set(900); sTc.set(60); tCorr.set(true); tBlock.set(false); sP.set(26); tHot.set(false); tFrz.set(false); sR.set(5175); tOdd.set(false); zoneH.hidden = true; bWhere.textContent = 'Where is the voltage made?'; show(); };
  show();
  return {
    tick(dt) { if (st.mode === 3 && this.visible) { st.phase = (st.phase + dt * 2 * Math.PI * Math.min(st.rpm, 5400) / 60 / 40) % (2 * Math.PI); cD.draw(); } },
    world(w) { w.sel = ['sEGT', 'sEGT', 'sPS3', 'sN1'][st.mode]; }
  };
};

/* ================= Bench 2: The heart (fuel) ================= */
HELP.fuel = ['The metering valve is the hero: drag it and watch the flow to the engine and the flow going round the bypass loop.', 'Core speed is held by hand here so you can study the plumbing alone.'];
BENCHES.fuel = (F, s) => {
  const p = fuelSim.p; fuelSim.reset(); p.fmv = .40; p.n2 = .90;
  const st = { holdT: 0, sweep: null, sweepKind: null, last: null };
  const cv = chartIn(F.body, { h: 230, axes: false, label: 'Fuel system strip: tank, pumps, heat exchanger, metering valve with bypass loop, flow meter, nozzles', render: draw });
  const sV = mkSlider('Metering valve', 0, 100, 1, 40, v => v + '%', v => { p.fmv = v / 100; upd(); }, { say: v => 'valve ' + v + ' percent open' });
  const sN = mkSlider('Core speed N2', 15, 100, 1, 90, v => v + '%', v => { p.n2 = v / 100; upd(); });
  const tReg = mkToggle('Pressure-drop regulator', true, v => { p.reg = v; upd(); });
  const adv = h('div', { cls: 'ctl col1' });
  const sE = mkSlider('Pump wear (efficiency)', 45, 100, 1, 100, v => v + '%', v => { p.etaV = v / 100; upd(); });
  const sT = mkSlider('Tank temperature', -40, 45, 1, 15, v => fmt(v) + ' °C', v => { p.tTank = v; upd(); });
  const bIce = mkBtn('Ice arrives at the heat exchanger', () => { p.iceBlock = !p.iceBlock; bIce.setAttribute('aria-pressed', String(p.iceBlock)); upd(); });
  const bSweep = mkBtn('Start the sweep', () => startSweep('user'));
  const c1 = h('div', { cls: 'ctl col1' }); c1.appendChild(sV.el); c1.appendChild(sN.el); F.body.appendChild(c1);
  const c2 = h('div', { cls: 'ctl' }); c2.appendChild(tReg.el); c2.appendChild(bSweep); F.body.appendChild(c2);
  adv.appendChild(h('p', { cls: 'lbl', style: 'margin:4px 0 0' }, 'ADVANCED')); adv.appendChild(sE.el); adv.appendChild(sT.el); const c3 = h('div', { cls: 'ctl' }); c3.appendChild(bIce); adv.appendChild(c3); F.body.appendChild(adv);
  const kv = mkKV([['eng', 'To the engine', 'fu'], ['byp', 'Round the loop'], ['dp', 'Across the valve'], ['tf', 'Fuel at nozzles', 'tp']]); F.body.appendChild(kv.el);
  function startSweep(kind) { st.sweep = 0; st.sweepKind = kind; }
  function draw(C, x) {
    const r = fuelSim.calc(); const w = C.w, Hh = C.h;
    const phone = w < 520;
    const nodes = phone ? [['Tank', .07, .26], ['Boost', .25, .26], ['Heat ex.', .45, .26], ['Gear pump', .7, .26], ['Valve', .7, .78], ['Meter', .45, .78], ['Nozzles', .2, .78]] : [['Tank', .05, .42], ['Boost pump', .17, .42], ['Heat exchanger', .31, .42], ['Gear pump', .46, .42], ['Metering valve', .61, .42], ['Flow meter', .76, .42], ['Nozzles', .91, .42]];
    const P = nodes.map(n => [n[1] * w, n[2] * Hh]);
    const flowW = m => 2 + 6 * clamp(m / 2, 0, 1);
    const pipe = (a, b, m, col) => { x.strokeStyle = 'rgba(27,32,39,1)'; x.lineWidth = 12; x.lineCap = 'round'; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); if (m > .002) { x.strokeStyle = col || CC.fuel; x.lineWidth = flowW(m); x.setLineDash([8, 8]); x.lineDashOffset = -(APP.t * 40 * (0.3 + m)) % 16; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); x.setLineDash([]); } };
    const pumpF = r.pump;
    for (let i = 0; i < 3; i++) pipe(P[i], P[i + 1], i < 3 ? pumpF - (i ? 0 : 0) : 0);
    pipe(P[3], P[4], pumpF - r.servo); pipe(P[4], P[5], r.mE); pipe(P[5], P[6], r.mE);
    /* bypass loop from valve back to gear pump inlet */
    const lx0 = P[4][0], lx1 = P[3][0] - 30, ly = phone ? Hh * .52 : Hh * .78;
    const LP = phone ? [[P[4][0] - 18, P[4][1]], [P[4][0] - 46, P[4][1]], [P[4][0] - 46, P[3][1]], [P[3][0] - 18, P[3][1]]] : [[lx0, P[4][1]], [lx0, ly], [lx1, ly], [lx1, P[3][1]]];
    const loop = () => { x.beginPath(); LP.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.stroke(); };
    x.strokeStyle = 'rgba(27,32,39,1)'; x.lineWidth = 10; loop();
    if (r.byp > .002) { x.strokeStyle = CC.fuel; x.globalAlpha = .75; x.lineWidth = flowW(r.byp); x.setLineDash([6, 8]); x.lineDashOffset = (phone ? 1 : -1) * (APP.t * 50 * (0.3 + r.byp)) % 14; loop(); x.setLineDash([]); x.globalAlpha = 1; }
    x.font = FU; x.fillStyle = CC.ink2; if (phone) { x.textAlign = 'right'; x.fillText('bypass loop', P[4][0] - 56, (P[3][1] + P[4][1]) / 2 - 4); x.fillText(fmt(r.byp, 2) + ' kg/s', P[4][0] - 56, (P[3][1] + P[4][1]) / 2 + 14); } else { x.textAlign = 'center'; x.fillText('bypass loop ' + fmt(r.byp, 2) + ' kg/s', (lx0 + lx1) / 2, ly + 20); }
    nodes.forEach((n, i) => { const [px, py] = P[i]; x.fillStyle = CC.raise; x.strokeStyle = i === 4 ? CC.ink : CC.ink3; x.lineWidth = 1.5; x.beginPath(); x.roundRect ? x.roundRect(px - 18, py - 18, 36, 36, 8) : x.rect(px - 18, py - 18, 36, 36); x.fill(); x.stroke();
      if (i === 4) { x.fillStyle = CC.fuel; x.fillRect(px - 12, py - 3, 24 * p.fmv, 6); }
      if (i === 2 && p.iceBlock) { x.fillStyle = '#dfe9f5'; x.fillRect(px - 10, py - 10, 20, 20); }
      x.fillStyle = CC.ink2; x.font = FU; if (phone && i === 4) { x.textAlign = 'left'; x.fillText(n[0], px + 26, py + 5); } else { x.textAlign = 'center'; x.fillText(n[0], px, py - 26); } });
    x.font = FM; x.fillStyle = CC.ink; x.textAlign = 'center';
    const lab = (i, t, dy) => x.fillText(t, P[i][0], P[i][1] + (dy || 36));
    lab(1, fmt(r.pBoost, 1) + ' bar'); lab(3, fmt(r.pHP, 0) + ' bar'); lab(5, fmt(r.mE, 2) + ' kg/s'); lab(6, fmt(r.pNozzle, 1) + ' bar'); lab(0, fmt(p.tTank) + ' °C'); lab(2, fmt(r.pLP, 1) + ' bar');
    if (r.short) { x.fillStyle = CC.accT; x.font = FM; x.fillText("PUMP CAN'T KEEP UP", w / 2, 16); }
  }
  function upd() {
    const r = fuelSim.calc(); st.last = r;
    kv.set('eng', fmt(r.mE, 2) + ' kg/s'); kv.set('byp', fmt(r.byp, 2) + ' kg/s'); kv.set('dp', fmt(r.dp / 1e5, 1) + ' bar'); kv.set('tf', fmt(r.tFuel, 0) + ' °C');
    let t;
    if (r.blocked) t = `The valve is ${fmt(100 * p.fmv)}% open and the engine is getting ${fmt(r.mE, 2)} kg/s. Something upstream is blocked.`;
    else if (r.short) t = `Valve ${fmt(100 * p.fmv)}%: the pump can't keep up. All it has (${fmt(r.mE, 3)} kg/s) goes to the engine and nothing is left to go round.`;
    else if (!p.reg) t = `Regulator off: flow ${fmt(r.mE, 2)} kg/s now follows pump speed. Move the core speed and watch it change although you didn't touch the valve.`;
    else t = `Valve ${fmt(100 * p.fmv)}%: <b>${fmt(r.mE, 2)} kg/s to the engine</b>, ${fmt(r.byp, 2)} kg/s going round the loop.`;
    if (st.sweep != null) t = st.sweepKind === 'to' ? `Watch the engine flow: ${fmt(r.mE, 2)} kg/s. It didn't move. Watch the loop: ${fmt(r.byp, 2)} kg/s. It took up all the change.` : (p.reg ? 'Sweeping core speed. With the regulator on, the engine flow holds steady.' : `Sweeping core speed. Try to hold 0.60 kg/s with the valve: now ${fmt(r.mE, 2)}.`);
    F.fb(t);
    if (p.n2 <= .16 && p.etaV <= .56 && p.etaV >= .54 && p.fmv >= .99) F.fb(t + ` At 15% N2 and 55% pump efficiency: ${fmt(r.mE, 3)} kg/s. ${r.mE >= .09 ? 'Just enough to relight. Now wear it to 45%.' : 'Not enough.'}`);
    if (p.n2 <= .16 && p.etaV <= .46 && p.fmv >= .99) { F.fb(`At 45% pump efficiency: ${fmt(r.mE, 3)} kg/s. ${r.mE < .09 ? 'Below the 0.09 kg/s a relight needs. This is the moment that sizes the pump.' : ''}`); markTried(s.id, 'relight'); }
    cv.draw();
  }
  F.onReset = () => { fuelSim.reset(); p.fmv = .40; p.n2 = .90; sV.set(40); sN.set(90); tReg.set(true); sE.set(100); sT.set(15); bIce.setAttribute('aria-pressed', 'false'); st.sweep = null; upd(); };
  upd();
  return {
    depth(d) { adv.hidden = d < 3; },
    tick(dt) {
      if (st.sweep != null) {
        st.sweep += dt; const T = st.sweepKind === 'to' ? 6 : 10, k = st.sweep / T;
        const lo = st.sweepKind === 'to' ? .80 : .60; p.n2 = 1 - (1 - lo) * Math.sin(Math.PI * clamp(k, 0, 1)); sN.set(Math.round(p.n2 * 100));
        if (k >= 1) { const kind = st.sweepKind; st.sweep = null; if (kind === 'to') { markTried(s.id, 'to'); } else if (!p.reg) markTried(s.id, 'noreg'); }
        upd();
      } else if (this.visible) cv.draw();
      const r = st.last;
      if (r && r.mE >= 1.18 && r.mE <= 1.22 && st.sweep == null && p.n2 >= .99 && !(PROG.tried[s.id] || []).includes('to')) { st.holdT += dt; if (st.holdT > 1) { st.holdT = 0; startSweep('to'); } } else st.holdT = 0;
      if (p.iceBlock && p.fmv >= .99 && p.n2 >= .99) st.diagSeen = 1;
    },
    world(w) { const r = st.last || fuelSim.calc(); w.n2 = p.n2; w.n1 = n1SS(Math.max(.6, p.n2)) * Math.min(1, p.n2 / .6); w.wf = r.mE; w.fuel.fmv = p.fmv; w.fuel.mdotPump = r.pump; w.fuel.mdotEngine = r.mE; w.fuel.mdotBypass = r.byp; w.fuel.pHP = r.pHP; w.fuel.pNozzle = r.pNozzle; w.fuel.tFuel = r.tFuel; w.fuel.ice = p.iceBlock ? 1 : 0; w.egt = egtSS(Math.max(.6, p.n2)); w.sel = 'hmu'; },
    destroy() { fuelSim.reset(); }
  };
};

/* ================= Bench 3: Start one ================= */
HELP.start = ['Three switches, in order: Starter air, Ignition, Fuel. Or pick Auto and watch me do it.', 'Left plot: speed and exhaust temperature against time. Right plot: the tug of war between the starter and the engine\'s drag.'];
BENCHES.start = (F, s) => {
  const S3 = startSim; S3.reset('normal', false);
  const st = { speed: 2, runs: 0, peaks: [], tab: 0, coolT: 0, tiredLit: false, cutOK: false, weakT: 0 };
  const pred = mkPredict('if I add fuel earlier (at lower speed), the start will be...', ['Faster', 'About as fast, much hotter', 'Cooler'], 1, 'Too little air for the fuel: the flame runs far hotter. Try it: fuel at 25%, then at 15%.', () => markTried(s.id, 'predict'));
  F.body.appendChild(pred);
  const scen = h('div', { cls: 'ctl' }); const selScen = h('select', { 'aria-label': 'Scenario', cls: 'bbtn', style: 'background:var(--stage-raise);appearance:auto' }); Object.keys(SCEN3).forEach(k => selScen.appendChild(h('option', { value: k }, SCEN3[k].name))); scen.appendChild(h('span', { cls: 'lbl' }, 'Scenario')); scen.appendChild(selScen);
  const mode = mkSeg([['you', 'You'], ['auto', 'Auto']], 'you', v => restart(), 'Who runs the start');
  const spd = mkSeg([['1', '×1'], ['2', '×2'], ['4', '×4']], '2', v => st.speed = +v, 'Time speed');
  scen.appendChild(mode.el); scen.appendChild(spd.el); F.body.appendChild(scen);
  selScen.addEventListener('change', () => restart());
  const tabs = mkTabs(['The start', 'Tug of war'], i => { st.tab = i; showTabs(); }); F.body.appendChild(tabs);
  const row = h('div', { cls: 'row2' }); F.body.appendChild(row);
  const L = h('div'), Rt = h('div'); row.appendChild(L); row.appendChild(Rt);
  const c1 = chartIn(L, { h: 230, label: 'The start, second by second: core speed and exhaust temperature', x: { min: 0, max: 90, title: 'time (s)' }, y: { min: 0, max: 1000, title: 'EGT (°C) · N2 ×10 (%)', ticks: 4 }, pad: { l: 48 }, render: draw1 });
  const c2 = chartIn(Rt, { h: 230, label: 'Torque against core speed', x: { min: 0, max: 70, title: 'N2 (%)' }, y: { min: -40, max: 70, title: 'torque (units)' }, pad: { l: 48 }, render: draw2 });
  const big = h('div', { cls: 'big3', style: 'margin-top:12px' });
  const mkBig = (lab, key) => { const b = h('button', { type: 'button', cls: 'bbtn', 'aria-pressed': 'false' }, `${lab}<small>OFF</small>`); b.addEventListener('click', () => { if (S3.auto) return; const on = !S3[key]; if (key === 'starter') { S3.starter = on; if (on && S3.n < S3.cutout()) S3.cut = false; } else S3[key] = on; if (key === 'fuel' && on) st.fuelOnAt = S3.n; refreshBig(); }); big.appendChild(b); return b; };
  const bSt = mkBig('Starter air', 'starter'), bIg = mkBig('Ignition', 'ign'), bFu = mkBig('Fuel', 'fuel');
  F.body.appendChild(big);
  const igRow = h('div', { cls: 'ctl' }); const igSel = mkSeg([['A', 'Igniter A'], ['B', 'Igniter B']], 'A', v => { S3.igSel = v; }, 'Igniter'); igRow.appendChild(igSel.el); F.body.appendChild(igRow);
  const kv = mkKV([['n', 'Core speed N2'], ['egt', 'EGT', 'tp'], ['pk', 'Peak EGT'], ['idle', 'Time to idle'], ['bow', 'Rotor bow']]); F.body.appendChild(kv.el);
  function refreshBig() { [[bSt, S3.starter && !S3.cut], [bIg, S3.ign], [bFu, S3.fuel]].forEach(([b, on]) => { b.setAttribute('aria-pressed', String(!!on)); $('small', b).textContent = on ? 'ON' : 'OFF'; }); igRow.hidden = selScen.value !== 'igniter'; kv.el.children[4].hidden = selScen.value !== 'quick'; }
  function restart() { S3.reset(selScen.value, mode.get() === 'auto'); st.coolT = 0; st.tiredLit = false; st.cutOK = false; st.weakT = 0; st.done = false; igSel.set('A'); refreshBig(); c1.draw(); c2.draw(); }
  function showTabs() { const ph = APP.lay === 'phone'; tabs.hidden = !ph; L.hidden = ph && st.tab !== 0; Rt.hidden = ph && st.tab !== 1; }
  function draw1(C, x) {
    const H = S3.hist; const t1 = Math.max(90, S3.t); C.x.min = t1 - 90; C.x.max = t1;
    C.hline(725, 'EGT limit 725');
    const help = H.filter(q => q.st); if (help.length) C.vband(help[0].t, help[help.length - 1].t, { fill: 'rgba(63,156,255,.08)', label: 'starter helping', ly: 1000 });
    const pe = C.line(H.map(q => [q.t, q.egt]), { color: CC.temp }); const pn = C.line(H.map(q => [q.t, q.n * 1000]), { color: CC.ink });
    if (H.length) { C.endLabel(H.map(q => [q.t, q.egt]), 'EGT ' + fmt(S3.egtShown || S3.egt, 0), CC.temp); C.endLabel(H.map(q => [q.t, q.n * 1000]), 'N2 ' + fmt(100 * S3.n, 0) + '%', CC.ink); }
    H.filter(q => q.ev).forEach(q => C.tag(q.ev, q.t, 960, { color: CC.ink2, align: 'center', bg: true }));
  }
  function draw2(C, x) {
    const sc = S3.sc; C.vband(0, 16, { hatch: true, fill: 'rgba(255,79,0,.10)', label: 'Too early: hot', labelColor: CC.accT, ly: 70 });
    const st0 = { starter: true, cut: false, lit: false, phi: 1 };
    const Tst = n => 63.6 * sc.p * Math.max(0, 1 - n / .6), drag = n => 8 + 330 * n * n;
    const lit = n => n < .1 ? NaN : interp(n, START_N, START_T) + sc.shift + (S3.phi - 1) * 8 * n;
    C.fn(v => Tst(v / 100), { color: CC.cold }); C.fn(v => drag(v / 100), { color: CC.ink2, dash: true }); C.fn(v => lit(v / 100), { color: CC.temp });
    C.hline(0, null, { color: CC.line, dash: false, width: 1 });
    const mm = S3.maxMotoring() * 100; C.dot(mm, Tst(mm / 100), { r: 4, color: CC.ink2 }); C.tag('Max motoring speed ' + fmt(mm, 0) + '%', mm, Tst(mm / 100) + 9, { color: CC.ink2, align: 'center', bg: true });
    C.tag('Can carry itself', 37, -9, { color: CC.temp, align: 'center', bg: true });
    C.tag('starter', 4, Tst(.04) + 7, { color: CC.cold, bg: true }); C.tag('drag (unlit)', 52, drag(.52) - 2, { color: CC.ink2, align: 'right', bg: true }); C.tag('lit engine', 66, lit(.66) + 8, { color: CC.temp, align: 'right', bg: true });
    const q = S3.torque(S3.n); C.dot(S3.n * 100, S3.lit ? q.Te + (S3.cut ? 0 : 0) : q.Tst, { r: 6, color: CC.acc, ring: CC.ink });
  }
  F.onReset = restart;
  restart(); showTabs();
  let lastResult = null, acc = 0;
  return {
    tick(dt) {
      const sub = dt * st.speed; acc += sub;
      while (acc >= .02) {
        acc -= .02; const wasLit = S3.lit, wasFuel = S3.fuel;
        S3.step(.02);
        if (!S3.hist.length || S3.t - S3.hist[S3.hist.length - 1].t >= .2) { const ev = !wasLit && S3.lit ? 'light-off' : null; S3.hist.push({ t: S3.t, n: S3.n, egt: S3.egtShown, st: S3.starter && !S3.cut, ev }); if (S3.hist.length > 900) S3.hist.shift(); }
        else if (!wasLit && S3.lit) S3.hist.push({ t: S3.t, n: S3.n, egt: S3.egtShown, st: S3.starter && !S3.cut, ev: 'light-off' });
        if (selScen.value === 'tired' && !S3.auto) { if (S3.lit) st.tiredLit = true; if (st.tiredLit && wasFuel && !S3.fuel && S3.peak < 725) st.cutOK = true; if (st.cutOK && S3.starter && !S3.cut && !S3.fuel) st.coolT += .02; if (st.coolT >= 20) markTried(s.id, 'tired'); }
        if (selScen.value === 'weak' && S3.starter && !S3.cut) { st.weakT += .02; if (st.weakT > 20) markTried(s.id, 'weak'); }
      }
      if (S3.result && S3.result !== lastResult) {
        lastResult = S3.result; st.runs++; st.peaks.push([st.fuelOnAt != null ? st.fuelOnAt : S3.fuelOnN, S3.peak]);
        if (S3.result === 'clean' && !S3.auto) { markTried(s.id, 'normal'); const m = 725 - S3.peak; if (!PROG.best.start || m > PROG.best.start) { PROG.best.start = Math.round(m); saveProg(); } }
        if (S3.result === 'clean' && selScen.value === 'quick') markTried(s.id, 'bow');
      }
      if (!S3.result) lastResult = null;
      kv.set('n', fmt(100 * S3.n, 1) + '%'); kv.set('egt', fmt(S3.egtShown, 0) + ' °C', S3.egtShown > 725 ? 'hot' : 'tp'); kv.set('pk', fmt(S3.peak, 0) + ' °C', S3.peak > 725 ? 'hot' : ''); kv.set('idle', S3.idleT != null ? fmt(S3.idleT, 1) + ' s' : '---'); kv.set('bow', fmt(100 * S3.bow, 0) + '%' + (S3.vibr > .2 ? ' · shaking' : ''), S3.bow > .35 ? 'hot' : '');
      refreshBig();
      let t;
      if (S3.result === 'rub') t = '<b>RUB: blade tips touching the casing.</b> The shaft was still bowed. Motor it longer next time: watch the bow gauge fall below 35%.';
      else if (S3.result === 'clean') t = `<b>Clean start.</b> Idle in ${fmt(S3.idleT, 1)} s, peak EGT ${fmt(S3.peak, 0)} °C: ${fmt(725 - S3.peak, 0)} °C of margin to the limit.` + (st.peaks.length >= 2 ? ` Your fuel-on speeds and peaks: ${st.peaks.slice(-3).map(q => fmt(100 * (q[0] || 0), 0) + '% → ' + fmt(q[1], 0) + ' °C').join(', ')}.` : '');
      else if (S3.result === 'hot' || (S3.peak > 725 && !S3.result)) t = `<b>Hot start.</b> Peak ${fmt(S3.peak, 0)} °C, over the 725 °C limit. ${S3.aborted ? 'I cut the fuel.' : 'Fuel off, now.'} Too much fuel for too little air.`;
      else if (S3.result === 'hung') t = '<b>Hung start.</b> Lit, but not accelerating. I cut the fuel before it overheated.';
      else if (S3.result === 'wet') t = '<b>No light.</b> Fuel is pooling in the combustor: a wet start. ' + (S3.sc.deadA ? 'Is the igniter working? Cut fuel, motor for 15 s to blow it out, then try the other igniter.' : '');
      else if (S3.msg) t = S3.msg;
      else if (!S3.starter && S3.n < .01) t = S3.auto ? 'Auto: I run the sequence.' : 'Starter air first. Ignition at about 16%. Fuel when there\'s enough air.';
      else if (S3.fuel && !S3.lit) t = S3.sc.deadA && S3.igSel === 'A' && S3.ign ? 'Fuel and ignition on, no temperature rise. Something is wrong.' : 'Fuel on. Waiting for light-off...';
      else if (S3.lit && !S3.idleT) t = `Lit. Starter and flame together: N2 ${fmt(100 * S3.n, 0)}%, EGT ${fmt(S3.egtShown, 0)} °C.`;
      else t = `Motoring: N2 ${fmt(100 * S3.n, 1)}%. The starter alone tops out at ${fmt(100 * S3.maxMotoring(), 0)}%.`;
      F.fb(t);
      if (this.visible) { c1.draw(); if (!Rt.hidden) c2.draw(); }
      c1.aria(`N2 ${fmt(100 * S3.n, 0)}%, EGT ${fmt(S3.egtShown, 0)} °C, peak ${fmt(S3.peak, 0)} °C`);
    },
    world(w) { w.n2 = S3.n; w.n1 = .2 * S3.n / .6; w.egt = S3.egtShown; w.wf = S3.fuel ? .02 + .14 * S3.phi * clamp(S3.n / .6, .2, 1) : 0; w.start.sav = S3.starter && !S3.cut ? 1 : 0; w.start.ign = S3.ign ? 1 : 0; w.start.fuelOn = S3.fuel ? 1 : 0; w.start.lit = S3.lit ? 1 : 0; w.start.bow = S3.bow; w.start.air = w.start.sav; w.mode = S3.lit ? (S3.n >= .595 ? 'IDLE' : 'START') : S3.starter ? 'START' : 'OFF'; w.lit = S3.lit; w.fuel.mdotEngine = w.wf; w.sel = 'starter'; },
    destroy() { startSim.reset('normal', false); }
  };
};

/* ================= Bench 4: Hold idle ================= */
HELP.loop = ['Mode 1: you are the controller. Hold the speed on the dashed line with the fuel slider (or Left/Right keys) while loads come and go.', 'Mode 2: tune a PI controller. Press a step button; read overshoot, settling time and leftover error.'];
BENCHES.loop = (F, s) => {
  const G = makeLoop(); const T = makeLoop();
  const st = { mode: 0, game: null, gameDone: false, pRun: null, iRun: null, run: null, runT: 0, tau: 2.5, sawTOring: false, awOffBig: false, lastVerdict: '' };
  const pred = mkPredict('doubling the gain of a controller makes the engine...', ['Settle twice as fast', 'Faster at first, then it overshoots and swings', 'No different'], 1, 'Faster at first; keep going and it overshoots, then swings, then swings wider. The limit is the delay in the loop.', () => markTried(s.id, 'predict'));
  F.body.appendChild(pred);
  const tabs = mkTabs(['You are the controller', 'Tune it'], i => { st.mode = i; show(); }); F.body.appendChild(tabs);
  /* mode 1 */
  const m1 = h('div'); F.body.appendChild(m1);
  const cg = chartIn(m1, { h: 220, label: 'Holding idle by hand: target and core speed', x: { min: 0, max: 25, title: 'time (s)' }, y: { min: 54, max: 66, title: 'N2 (%)' }, render: drawGame });
  const sFuel = mkSlider('Fuel (your hand)', -10, 10, .1, 0, v => fmtS(v, 1), v => { if (st.game) G.manual = v; }, { say: v => 'fuel ' + v.toFixed(1) });
  m1.appendChild(h('div', { cls: 'ctl col1' })).appendChild(sFuel.el);
  const g1 = h('div', { cls: 'ctl' }); m1.appendChild(g1);
  const bPlay = mkBtn('Play 25 seconds', () => startGame()); const bP = mkBtn('Let P do it', () => replay('P')); const bI = mkBtn('Add I', () => replay('PI'));
  [bPlay, bP, bI].forEach(b => g1.appendChild(b)); bP.disabled = true; bI.disabled = true;
  /* mode 2 */
  const m2 = h('div'); F.body.appendChild(m2);
  const ct = chartIn(m2, { h: 210, label: 'Step response: target and core speed', x: { min: 0, max: 8, title: 'time (s)' }, y: { min: -5, max: 20, title: 'N2 change (%)' }, render: drawT });
  const cu = chartIn(m2, { h: 120, label: 'Fuel command with its limits', x: { min: 0, max: 8, title: '' }, y: { min: -25, max: 60, title: 'fuel command', ticks: 3 }, pad: { b: 20 }, render: drawU });
  const op = mkSeg([['idle', 'Idle'], ['cruise', 'Cruise'], ['takeoff', 'Take-off']], 'idle', v => { T.p.tau = OP4[v]; st.tau = OP4[v]; }, 'Operating point');
  const sKp = mkSlider('Kp', 0, 30, .1, 5, v => fmt(v, 1), v => T.p.Kp = v), sKi = mkSlider('Ki (per s)', 0, 30, .1, 2, v => fmt(v, 1), v => T.p.Ki = v), sKd = mkSlider('Kd (s)', 0, 1, .01, 0, v => fmt(v, 2), v => T.p.Kd = v);
  const sTs = mkSlider('Frame time', 10, 200, 5, 20, v => v + ' ms', v => T.p.Ts = v / 1000);
  const tAw = mkToggle('Anti-windup', false, v => T.p.aw = v);
  const c2a = h('div', { cls: 'ctl' }); c2a.appendChild(op.el); m2.appendChild(c2a);
  const c2b = h('div', { cls: 'ctl col1' }); [sKp.el, sKi.el, sKd.el, sTs.el].forEach(e => c2b.appendChild(e)); m2.appendChild(c2b);
  const c2c = h('div', { cls: 'ctl' }); [mkBtn('Step +10%', () => runT({ r: 10 })), mkBtn('Load on/off', () => runT({ r: 0, d: -10 })), mkBtn('Big step +40%', () => runT({ r: 40 }))].forEach(b => c2c.appendChild(b)); c2c.appendChild(tAw.el); m2.appendChild(c2c);
  const kv = mkKV([['os', 'Overshoot'], ['ts', 'Settling (2%)'], ['lo', 'Leftover'], ['vd', 'Verdict']]); m2.appendChild(kv.el);
  Object.assign(T.p, { Kp: 5, Ki: 2, Kd: 0, tau: 2.5, Ts: .02, aw: false });
  /* game */
  function dist(seed) { const r = rng(seed); const ev = []; let t = 2 + 2 * r(), d = 0; while (t < 25) { d = d === 0 ? (r() < .5 ? 3 : -3) : (r() < .35 ? -d : 0); ev.push([t, d]); t += 4 + 3 * r(); } return ev; }
  function startGame() { G.reset({ tau: 2.5, Kp: 0, Ki: 0, Kd: 0, Ts: .02 }); G.manual = 0; sFuel.set(0); st.game = { t: 0, ev: dist(Date.now() & 0xffff), tr: [] }; st.pRun = st.iRun = null; bP.disabled = bI.disabled = true; sFuel.inp.focus(); F.fb('Hold the solid line on the dashed one. Loads will switch on and off.'); }
  function simAuto(ev, Kp, Ki) { const L2 = makeLoop(); L2.reset({ tau: 2.5, Kp, Ki, Kd: 0, Ts: .02, aw: true }); const tr = []; let k = 0; for (let t = 0; t < 25; t += .02) { while (k < ev.length && ev[k][0] <= t) { L2.d = ev[k][1]; k++; } L2.step(.02); tr.push([L2.t, 60 + L2.n]); } return tr; }
  const rms = tr => { const a = tr.filter(q => q[0] >= 5); return Math.sqrt(a.reduce((s, q) => s + Math.pow(q[1] - 60, 2), 0) / Math.max(1, a.length)); };
  const steadyErr = tr => { const a = tr.filter(q => q[0] >= 5); return a.reduce((s, q) => s + Math.abs(q[1] - 60), 0) / Math.max(1, a.length); };
  function replay(kind) { if (!st.game || !st.game.done) return; const tr = simAuto(st.game.ev, 5, kind === 'PI' ? 2 : 0); if (kind === 'P') { st.pRun = tr; bI.disabled = false; F.fb(`You: ±${fmt(st.game.rms, 1)}%. Me with one rule (fuel = 5 × error): ±${fmt(rms(tr), 1)}%, and I have a leftover error of about ${fmt(steadyErr(tr), 1)}%. Let's fix that.`); } else { st.iRun = tr; F.fb(`Add a little integral (Ki = 2): the leftover is gone. ±${fmt(rms(tr), 2)}%. That's the heart of this stop.`); markTried(s.id, 'game'); } cg.draw(); }
  function drawGame(C) {
    C.hline(60, 'target 60%', { color: CC.ink2, labelColor: CC.ink2 });
    if (st.game) { st.game.ev.forEach(e => { if (e[0] <= st.game.t) C.vline(e[0], e[1] > 0 ? 'load off' : e[1] < 0 ? 'load on' : '', { color: CC.line, labelColor: CC.ink3 }); }); const p = C.line(st.game.tr, { color: CC.ink }); if (st.game.tr.length) C.endLabel(st.game.tr, 'you', CC.ink); }
    if (st.pRun) { C.line(st.pRun, { color: CC.a }); C.endLabel(st.pRun, 'P', CC.a); }
    if (st.iRun) { C.line(st.iRun, { color: CC.fuel }); C.endLabel(st.iRun, 'P + I', CC.fuel); }
  }
  /* tune */
  function runT(o) {
    T.reset(); T.r = o.r; T.d = 0; const dt = .01, tr = []; const Tend = 8;
    for (let t = 0; t < Tend; t += dt) { if (o.d && t >= .5) T.d = o.d; T.step(dt); tr.push([T.t, T.n, T.u]); if (Math.abs(T.n) > 1e4) break; }
    const ref = o.r || 0; const a = ref ? T.analyse(tr, ref) : T.analyse(tr.map(q => [q[0], q[1] + 10, q[2]]), 10);
    st.run = { tr, a, r: ref, d: o.d, t0: now(), big: o.r === 40 };
    ct.y.min = o.r === 40 ? -10 : o.d ? -12 : -5; ct.y.max = o.r === 40 ? 70 : o.d ? 6 : 20;
    const os = a.overshoot, set = a.settle, lo = Math.abs(a.leftover) * 100;
    kv.set('os', fmt(os, 1) + '%', os > 10 ? 'hot' : ''); kv.set('ts', set == null ? 'never' : fmt(set, 2) + ' s'); kv.set('lo', fmt(lo, 1) + '%'); kv.set('vd', a.verdict, a.verdict === 'Good' ? '' : 'hot');
    ct.aria(`Step response: overshoot ${fmt(os, 0)}%, ${set == null ? 'never settled' : 'settled in ' + fmt(set, 1) + ' s'}, verdict ${a.verdict}`);
    const opn = op.get();
    let t = `${a.verdict}. Overshoot ${fmt(os, 1)}%, settling ${set == null ? 'never' : fmt(set, 2) + ' s'}, leftover ${fmt(lo, 1)}%.`;
    if (a.verdict === 'Unstable') t = "Unstable. I've stopped it there. On a real engine that's a surge or an overspeed.";
    else if (T.p.Ki === 0 && o.r && lo > 1) t += ` With P alone the leftover is 1/(1 + Kp) = ${fmt(100 / (1 + T.p.Kp), 0)}% of the step.`;
    F.fb(t);
    if (opn === 'idle' && o.r === 10 && os < 5 && set != null && set < 2 && lo < .2) markTried(s.id, 'beat');
    if (opn === 'idle' && T.p.Ki === 0 && o.r === 10 && a.sustained && Math.abs(T.p.Kp - 27) / 27 < .15) { markTried(s.id, 'ku'); F.fb(t + ` Kp ${fmt(T.p.Kp, 1)}: the swing neither grows nor dies. That's the ultimate gain.`); }
    if (opn === 'takeoff' && (a.verdict === 'Ringing' || a.verdict === 'Unstable')) st.sawTOring = true;
    if (opn === 'takeoff' && st.sawTOring && o.r === 10 && os < 10 && set != null && set < 2) markTried(s.id, 'sched');
    if (o.r === 40 && !T.p.aw && os > 20) st.awOffBig = true;
    if (o.r === 40 && T.p.aw && st.awOffBig && os < 5) { markTried(s.id, 'wind'); F.fb(t + ' Anti-windup: the integrator stops piling up while the fuel is at its limit.'); }
    if (o.r === 40 && !T.p.aw && os > 20) F.fb(t + ' The fuel hit its limit and the integrator kept piling up error: windup. Switch anti-windup on.');
  }
  function drawT(C) {
    const R = st.run; if (!R) { C.tag('Press a step button', 4, (C.y.min + C.y.max) / 2, { align: 'center', color: CC.ink3 }); return; }
    const k = S.rm ? 1 : clamp((now() - R.t0) / 2000, 0, 1), n = Math.max(2, Math.round(R.tr.length * k)), tr = R.tr.slice(0, n);
    C.line([[0, R.r], [8, R.r]], { color: CC.ink2, dash: true, width: 1.5 }); C.tag('target', 8, R.r, { align: 'right', color: CC.ink2, dy: -10, bg: true });
    C.band(R.r - .02 * Math.max(1, Math.abs(R.r || 10)), R.r + .02 * Math.max(1, Math.abs(R.r || 10)), { fill: 'rgba(244,241,234,.06)' });
    C.line(tr.map(q => [q[0], q[1]]), { color: CC.ink }); C.endLabel(tr.map(q => [q[0], q[1]]), 'N2', CC.ink);
  }
  function drawU(C) {
    C.hline(55, 'max fuel', {}); C.hline(-20, 'min fuel', {});
    const R = st.run; if (!R) return; const k = S.rm ? 1 : clamp((now() - R.t0) / 2000, 0, 1), n = Math.max(2, Math.round(R.tr.length * k));
    C.line(R.tr.slice(0, n).map(q => [q[0], q[2]]), { color: CC.fuel });
  }
  function show() { m1.hidden = st.mode !== 0; m2.hidden = st.mode !== 1; requestAnimationFrame(() => { cg.draw(); ct.draw(); cu.draw(); }); }
  F.onReset = () => { st.game = null; st.pRun = st.iRun = null; st.run = null; sKp.set(5, true); sKi.set(2, true); sKd.set(0, true); sTs.set(20, true); tAw.set(false); T.p.aw = false; op.set('idle'); T.p.tau = 2.5; bP.disabled = bI.disabled = true; kv.set('os', '---'); kv.set('ts', '---'); kv.set('lo', '---'); kv.set('vd', '---'); show(); F.fb('Reset. Play the game first, then tune.'); };
  show(); F.fb('Mode 1: press Play and hold 60% with the fuel slider.');
  return {
    depth(d) { sKd.el.hidden = d < 3; sTs.el.hidden = d < 4; },
    tick(dt) {
      const g = st.game;
      if (g && !g.done) {
        g.t += dt; while (g.ev.length && g.k == null) g.k = 0; while (g.k < g.ev.length && g.ev[g.k][0] <= g.t) { G.d = g.ev[g.k][1]; g.k++; }
        G.step(dt); g.tr.push([g.t, 60 + G.n]);
        if (g.t >= 25) { g.done = true; g.rms = rms(g.tr); bP.disabled = false; F.fb(`Done. You kept it within ±${fmt(g.rms, 1)}%. Now press "Let P do it".`); }
        cg.draw();
      }
      if (st.run && this.visible && now() - st.run.t0 < 2100) { ct.draw(); cu.draw(); }
    },
    world(w) {
      let n = 0;
      if (st.mode === 0 && st.game && !st.game.done) n = G.n;
      else if (st.run) { const k = clamp((now() - st.run.t0) / 2000, 0, 1), q = st.run.tr[Math.min(st.run.tr.length - 1, Math.round(k * (st.run.tr.length - 1)))]; n = q ? q[1] - st.run.r : 0; }
      w.loop.n = clamp(n, -30, 30); w.loop.active = 1; w.n2 = .6 + .003 * clamp(n, -30, 30) * 3; w.n1 = n1SS(Math.max(.6, w.n2)); w.sel = 'sN2';
    }
  };
};

/* ================= Bench 5: The virtual rig ================= */
HELP.rig = ['Switch the heat gun on and watch the logged temperature at 10 readings a second. Drag the cursor on the plot to read the time constant.', 'Plunge the probe into ice, then into boiling water, to calibrate it.'];
BENCHES.rig = (F, s) => {
  const R = rigSim; R.reset();
  const st = { gunT: null, cursor: 3, measured: null, iceRead: null, boilRead: null, acc: 0, leadOver: false, leadMatched: false };
  const draw = chartIn(F.body, { h: 120, axes: false, label: 'The rig: heat gun, probe, board and laptop', render: drawRig });
  const cp = chartIn(F.body, { h: 230, label: 'Logged temperature at 10 Hz', x: { min: 0, max: 60, title: 'time (s)' }, y: { min: 0, max: 340, title: 'reading (°C)' }, render: drawPlot });
  const cur = cp.addHandle({ name: 'Time cursor', get: () => [st.cursor + cp.x.min, cp.y.min + (cp.y.max - cp.y.min) * .06], set: (xv) => { st.cursor = clamp(xv - cp.x.min, 0, 60); }, axis: 'x', step: [.1, 0], fmt: () => 'cursor ' + fmt(st.cursor + cp.x.min, 1) + ' s' });
  const probe = mkSeg(PROBES5.map((p, i) => [String(i), p[0]]), '1', v => { R.probe = +v; }, 'Probe type');
  const tGun = mkToggle('Heat gun', false, v => { R.gun = v; R.medium = 'air'; st.gunT = R.t; st.gunFrom = R.T; });
  const bIce = mkBtn('Plunge into ice', () => { R.medium = 'ice'; R.gun = false; tGun.set(false); st.plunge = { m: 'ice', t: R.t }; });
  const bBoil = mkBtn('Plunge into boiling water', () => { R.medium = 'boil'; R.gun = false; tGun.set(false); st.plunge = { m: 'boil', t: R.t }; });
  const bAir = mkBtn('Back to room air', () => { R.medium = 'air'; st.plunge = null; });
  const sAlt = mkSlider('Altitude of your kitchen', 0, 2000, 50, 0, v => fmt(v) + ' m', v => R.h = v);
  const tLead = mkToggle('Lead compensation', false, v => { R.lead = v; if (v) st.leadOnT = R.t; });
  const sTau = mkSlider('Assumed τ', .2, 30, .1, 2.5, v => fmt(v, 1) + ' s', v => { R.tauA = v; });
  const c1 = h('div', { cls: 'ctl' }); c1.appendChild(probe.el); F.body.appendChild(c1);
  const c2 = h('div', { cls: 'ctl' }); [tGun.el, bIce, bBoil, bAir].forEach(e => c2.appendChild(e)); F.body.appendChild(c2);
  const c3 = h('div', { cls: 'ctl col1' }); c3.appendChild(sAlt.el); F.body.appendChild(c3);
  const adv = h('div', { cls: 'ctl col1' }); const ar = h('div', { cls: 'ctl' }); ar.appendChild(tLead.el); adv.appendChild(ar); adv.appendChild(sTau.el); F.body.appendChild(adv);
  const kv = mkKV([['rd', 'Reading'], ['sd', 'Spread (last 10 s)'], ['ice', 'Ice reads'], ['boil', 'Boiling reads']]); F.body.appendChild(kv.el);
  const tauRow = h('div', { cls: 'ansrow' }); tauRow.appendChild(mkBtn('Read τ at the cursor', () => {
    if (st.gunT == null || !R.gun) { F.fb('Switch the heat gun on first, then put the cursor where the trace has covered 63% of the way up.'); return; }
    const tc = st.cursor + cp.x.min - st.gunT, tru = PROBES5[R.probe][1]; st.measured = tc;
    if (Math.abs(tc - tru) / tru <= .15) { markTried(s.id, 'tau'); F.fb(`<b>τ ≈ ${fmt(tc, 1)} s.</b> Within 15% of this probe's ${fmt(tru, 1)} s. Now try another probe: ten times thicker, far more than ten times slower.`); }
    else F.fb(`At the cursor, ${fmt(tc, 1)} s after switch-on. Look for 63% of the way from ${fmt(st.gunFrom || 22, 0)} °C to the final ${fmt(R.a * 320 + R.b, 0)} °C: about ${fmt((st.gunFrom || 22) + .632 * (R.a * 320 + R.b - (st.gunFrom || 22)), 0)} °C.`);
  })); F.body.appendChild(tauRow);
  const calRow = h('div', { cls: 'ansrow' }, `<label class="lbl" for="calA">a</label><input id="calA" type="number" step="0.001" value="1.000"><label class="lbl" for="calB">b (°C)</label><input id="calB" type="number" step="0.01" value="0.00">`);
  calRow.appendChild(mkBtn('Check calibration', () => {
    const a = +$('#calA').value, b = +$('#calB').value, ta = 1 / R.a, tb = -R.b / R.a;
    if (st.iceRead == null || st.boilRead == null) { F.fb('Plunge into ice and into boiling water first (let each reading settle), so you have two points.'); return; }
    if (Math.abs(a - ta) / ta <= .01 && Math.abs(b - tb) <= .3) { markTried(s.id, 'cal'); F.fb(`<b>Calibrated.</b> T_true = ${fmt(a, 3)} × T_read ${b < 0 ? '−' : '+'} ${fmt(Math.abs(b), 2)}. Your rig now reads true.`); }
    else F.fb(`Not yet. Truth: 0 °C in ice and ${fmt(R.boil(), 1)} °C boiling at ${fmt(R.h)} m. Solve 0 = a × ${fmt(st.iceRead, 2)} + b and ${fmt(R.boil(), 1)} = a × ${fmt(st.boilRead, 2)} + b.`);
  }));
  calRow.appendChild(mkBtn('Hint', () => F.fb(`Two equations: 0 = a × (ice reading) + b, and ${fmt(R.boil(), 1)} = a × (boiling reading) + b. Subtract to get a, then b. Boiling point falls about 1 °C per 300 m.`)));
  F.body.appendChild(calRow);
  const hist = chartIn(F.body, { h: 120, label: 'Histogram of the last 10 s of readings', x: { min: -1, max: 1, title: 'reading minus mean (°C)', ticks: 4 }, y: { min: 0, max: 1, title: '', ticks: 0 }, pad: { l: 16, b: 40 }, render: drawHist });
  function drawRig(C, x) {
    const w = C.w; const gx = 40, gy = 60;
    x.fillStyle = '#3a3f47'; x.fillRect(gx, gy - 14, 70, 28); x.fillRect(gx + 10, gy + 14, 16, 34); x.fillStyle = R.gun ? CC.temp : '#555'; x.fillRect(gx + 70, gy - 8, 14, 16);
    if (R.gun) { const g = x.createLinearGradient(gx + 84, 0, gx + 190, 0); g.addColorStop(0, 'rgba(255,154,60,.6)'); g.addColorStop(1, 'rgba(255,154,60,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(gx + 84, gy - 8); x.lineTo(gx + 190, gy - 26); x.lineTo(gx + 190, gy + 26); x.lineTo(gx + 84, gy + 8); x.fill(); }
    const px = gx + 160; x.strokeStyle = rampCSS(tOfT(R.T)); x.lineWidth = 4; x.beginPath(); x.moveTo(px, gy); x.lineTo(px + 60, gy + 30); x.lineTo(px + 120, gy + 30); x.stroke();
    if (R.medium !== 'air') { x.fillStyle = R.medium === 'ice' ? 'rgba(200,230,255,.35)' : 'rgba(63,156,255,.35)'; x.fillRect(px - 20, gy - 10, 40, 40); x.font = FU; x.fillStyle = CC.ink2; x.textAlign = 'center'; x.fillText(R.medium === 'ice' ? 'ice water' : 'boiling', px, gy + 48); }
    x.fillStyle = '#1f5f3f'; x.fillRect(px + 120, gy + 18, 50, 26); x.font = FU; x.fillStyle = CC.ink2; x.textAlign = 'center'; x.fillText('board', px + 145, gy + 62);
    if (w > 480) { x.strokeStyle = CC.ink3; x.lineWidth = 1.5; x.strokeRect(px + 200, gy - 26, 90, 60); x.fillText('laptop', px + 245, gy + 52); x.font = FM; x.fillStyle = CC.ink; x.fillText(fmt(R.log.length ? R.log[R.log.length - 1][1] : 22, 2), px + 245, gy + 8); }
    x.font = FU; x.fillStyle = CC.ink2; x.textAlign = 'left'; x.fillText('heat gun', gx, gy - 24);
  }
  function drawPlot(C) {
    const L = R.log; const t1 = Math.max(60, R.t); C.x.min = t1 - 60; C.x.max = t1;
    const mx = Math.max(...L.map(q => q[1]), 40); C.y.max = mx > 150 ? 340 : 120; C.y.min = mx > 150 ? 0 : -10;
    if (st.gunT != null && st.gunT >= C.x.min) C.vline(st.gunT, 'gun on', { color: CC.ink3, labelColor: CC.ink3 });
    C.line(L.map(q => [q[0], q[1]]), { color: CC.temp });
    if (R.lead) { C.line(L.map(q => [q[0], q[3]]), { color: CC.ink, alpha: .85 }); C.endLabel(L.map(q => [q[0], q[3]]), 'with lead', CC.ink); }
    C.endLabel(L.map(q => [q[0], q[1]]), 'reading', CC.temp);
    const cx = st.cursor + C.x.min; C.vline(cx, null, { color: CC.ink2, dash: [3, 3], width: 1 });
    const q = L.find(z => z[0] >= cx); if (q) C.tag(fmt(q[1], 1) + ' °C at ' + fmt(st.gunT != null ? cx - st.gunT : cx, 1) + ' s' + (st.gunT != null ? ' after gun on' : ''), cx, C.y.max * .9, { align: cx > C.x.min + 30 ? 'right' : 'left', color: CC.ink, bg: true, dy: 0 });
  }
  function drawHist(C) {
    const L = R.log.filter(q => q[0] >= R.t - 10).map(q => q[1]); if (L.length < 5) return;
    const m = L.reduce((a, b) => a + b, 0) / L.length; const bins = {}; L.forEach(v => { const k = Math.round((v - m) * 4) / 4; bins[k] = (bins[k] || 0) + 1; });
    const mxc = Math.max(...Object.values(bins)); C.x.min = -1; C.x.max = 1;
    const x = C.ctx; Object.keys(bins).forEach(k => { const v = +k; if (v < -1 || v > 1) return; const x0 = C.X(v - .1), x1 = C.X(v + .1), y = C.Y(bins[k] / mxc * .9); x.fillStyle = CC.ink2; x.fillRect(x0, y, x1 - x0, C.Y(0) - y); });
  }
  F.onReset = () => { R.reset(); st.gunT = null; st.iceRead = st.boilRead = null; st.plunge = null; tGun.set(false); tLead.set(false); probe.set('1'); sAlt.set(0); sTau.set(2.5); };
  return {
    depth(d) { adv.hidden = d < 3; },
    tick(dt) {
      st.acc += dt; let n = 0;
      while (st.acc >= .1 && n++ < 10) { st.acc -= .1; for (let i = 0; i < 4; i++) R.step(.025); R.sample(); }
      const L = R.log, last = L[L.length - 1]; if (!last) return;
      const win = L.filter(q => q[0] >= R.t - 10).map(q => q[1]); const m = win.reduce((a, b) => a + b, 0) / win.length; const sd = Math.sqrt(win.reduce((a, b) => a + (b - m) * (b - m), 0) / win.length);
      kv.set('rd', fmt(last[1], 2) + ' °C', 'tp'); kv.set('sd', '±' + fmt(sd, 2) + ' °C');
      if (st.plunge && R.t - st.plunge.t > 6 * R.tau() + 2) { const settled = win.slice(-20); const avg = settled.reduce((a, b) => a + b, 0) / settled.length; if (st.plunge.m === 'ice') st.iceRead = avg; else st.boilRead = avg; }
      kv.set('ice', st.iceRead == null ? '---' : fmt(st.iceRead, 2) + ' °C'); kv.set('boil', st.boilRead == null ? '---' : fmt(st.boilRead, 2) + ' °C');
      if (R.lead && R.gun && st.leadOnT != null && R.t - st.gunT < 20 && st.gunT > st.leadOnT - .01) { const tr = PROBES5[R.probe][1]; if (Math.abs(R.tauA - tr) / tr < .25) st.leadMatched = true; if (R.tauA > 1.6 * tr) st.leadOver = true; if (st.leadMatched && st.leadOver) markTried(s.id, 'lead'); }
      if (R.lead && !st.fbLead) { st.fbLead = 1; F.fb('Lead on: switch the gun on or off and watch the white trace jump ahead of the probe. Set τ to your measured value, then over-set it.'); }
      if (st.leadMatched && st.leadOver && !st.fbLead2) { st.fbLead2 = 1; F.fb('This is exactly what I do with EGT. Faster, but twitchier. There\'s no free lunch, only a trade.'); }
      if (!F.lastFb) F.fb('Switch the heat gun on. A thick probe is a smoothed memory of the last few seconds.');
      if (this.visible) { cp.draw(); hist.draw(); draw.draw(); }
    },
    world(w) { w.sel = 'sEGT'; }
  };
};

/* ================= Bench 6: The slam ================= */
HELP.slam = ['Press Slam to take-off and watch the live dot on the map climb the acceleration schedule, just under the surge region.', 'Drag the five handles to redraw the schedule. "Who\'s driving?" shows which rule sets the fuel right now.'];
const RULES6 = ['N1 governor', 'Acceleration schedule', 'Max core speed', 'Max pressure', 'Max temperature', 'Deceleration schedule', 'Minimum flow'];
BENCHES.slam = (F, s) => {
  const BE = makeEngine(); BE.reset(.6);
  const st = { from: .6, hist: [], tail: [], acc: 0, slamOn: false, sawLimOn: false, sawLimOff: false, lastT95: null, testing: null };
  const pred = mkPredict('to accelerate fastest I should add...', ['As much fuel as possible', 'As much as keeps me just clear of the surge line', 'A steady, small amount'], 1, 'Past a certain amount, more fuel stops the engine accelerating at all: it surges. Fastest is riding just under the surge line.', () => markTried(s.id, 'predict'));
  F.body.appendChild(pred);
  const tabs = mkTabs(['The map', 'The tape'], i => { st.tab = i; showTabs(); }); F.body.appendChild(tabs);
  const row = h('div', { cls: 'row2' }); F.body.appendChild(row);
  const L = h('div'), Rr = h('div'); row.appendChild(L); row.appendChild(Rr);
  const cm = chartIn(L, { h: 300, label: 'The map: fuel per unit compressor pressure against core speed', x: { min: 55, max: 105, title: 'N2 (%)' }, y: { min: 0, max: 70, title: 'fuel ÷ pressure (×1000)' }, pad: { l: 44 }, render: drawMap });
  const ct = chartIn(Rr, { h: 170, label: 'Tape: lever, fan speed and core speed', x: { min: 0, max: 15, title: '' }, y: { min: 0, max: 128, title: 'speeds (%)', ticks: 3 }, pad: { l: 44, b: 22 }, render: drawTape1 });
  const ct2 = chartIn(Rr, { h: 130, label: 'Tape: fuel and exhaust temperature', x: { min: 0, max: 15, title: 'time (s)' }, y: { min: 0, max: 1.6, title: 'fuel (kg/s) · EGT', ticks: 3 }, pad: { l: 44 }, render: drawTape2 });
  const who = h('ul', { cls: 'who', 'aria-label': "Who's driving?" }); const whoW = h('div', { style: 'margin-top:12px' }, '<p class="lbl" style="margin:0 0 6px">WHO\'S DRIVING?</p>'); whoW.appendChild(who); F.body.appendChild(whoW);
  RULES6.forEach(r => who.appendChild(h('li', { 'data-r': r }, `<span>${r}</span><span class="bar"><i></i></span>`)));
  const c1 = h('div', { cls: 'ctl' });
  const bSlam = mkBtn('Slam to take-off', () => slam(), 'big'), bChop = mkBtn('Chop to idle', () => chop(), 'big');
  c1.appendChild(bSlam); c1.appendChild(bChop); F.body.appendChild(c1);
  const tLim = mkToggle('Limiters', true, v => { BE.p.limiter = v; }); const eng = mkSeg([['1', 'New engine'], ['0.92', 'Worn engine']], '1', v => BE.p.det = +v, 'Engine'); const from = mkSeg([['0.6', 'From ground idle'], ['0.7', 'From flight idle']], '0.6', v => { st.from = +v; BE.reset(st.from); st.hist = []; }, 'Start from');
  const c2 = h('div', { cls: 'ctl' }); [tLim.el, eng.el, from.el].forEach(e => c2.appendChild(e)); F.body.appendChild(c2);
  const sDec = mkSlider('Deceleration schedule', .40, .95, .01, .60, v => '×' + fmt(v, 2), v => BE.p.dec = v);
  const c3 = h('div', { cls: 'ctl col1' }); c3.appendChild(sDec.el); F.body.appendChild(c3);
  const tEgt = mkToggle('Temperature limit loop', false, v => BE.p.egtLoop = v);
  const c4 = h('div', { cls: 'ctl' }); c4.appendChild(mkBtn('Reset schedule', () => { BE.p.acc = [1.38, 1.38, 1.38, 1.38, 1.38]; cm.draw(); })); c4.appendChild(mkBtn('Test new and worn', () => test())); c4.appendChild(tEgt.el); F.body.appendChild(c4);
  const kv = mkKV([['t95', 'Slam to 95% N1'], ['n1', 'N1'], ['egt', 'EGT', 'tp'], ['best', 'Your best (new, ground idle)']]); F.body.appendChild(kv.el);
  /* schedule handles */
  ACC_N.forEach((n, i) => cm.addHandle({ name: 'Acceleration schedule at ' + (n * 100) + '% N2', get: () => [n * 100, 1000 * BE.p.acc[i] * ruSS(n)], set: (xv, yv) => { BE.p.acc[i] = clamp(yv / 1000 / ruSS(n), 1.0, 1.6); }, axis: 'y', step: [0, 1000 * .01 * ruSS(n)], fmt: () => '×' + fmt(BE.p.acc[i], 2) + ' at ' + (n * 100) + '%' }));
  function slam() { BE.p.limiter = tLim.get(); BE.reset(st.from); BE.lever = 0; st.hist = []; st.tail = []; st.t0 = 0; for (let i = 0; i < 40; i++) BE.step(.005); BE.slam(1); st.slamOn = true; st.running = true; st.lim = BE.p.limiter; st.det = BE.p.det; st.fromRun = st.from; }
  function chop() { BE.p.limiter = tLim.get(); if (BE.n2 < .97) { BE.reset(1.0); BE.lever = 1; for (let i = 0; i < 100; i++) BE.step(.005); st.hist = []; } BE.lever = 0; BE.slamT = null; st.chopRun = { lim: BE.p.limiter }; st.running = true; }
  function test() {
    const acc = BE.p.acc.slice(); const E2 = makeEngine(); const a = E2.run({ acc, det: 1 }); const b = E2.run({ acc, det: .92 });
    const tA = a.surged ? null : a.t95, tB = b.surged ? null : b.t95; const worst = tA == null || tB == null ? null : Math.max(tA, tB);
    let t = `New: ${tA == null ? 'surged' : fmt(tA, 2) + ' s'}. Worn: ${tB == null ? 'surged' : fmt(tB, 2) + ' s'}. `;
    if (tB == null && tA != null) t += 'Fine when new, surges when old. Real schedules leave margin for wear, for a gusty crosswind distorting the intake air, for a cold-soaked engine, and for engine-to-engine differences. That stack of margins is why engines feel slow at the bottom.';
    else if (worst != null && worst < 7.5) { t += '<b>Expert.</b> Dipped at the pinch, raised at both ends.'; markTried(s.id, 'draw'); }
    else if (worst != null && worst < 8.0) { t += '<b>Success:</b> under 8.0 s on both.'; markTried(s.id, 'draw'); }
    else if (worst != null) t += 'Both clean, but slower than 8.0 s. Raise the schedule where the surge line leaves room.';
    F.fb(t);
  }
  function drawMap(C) {
    const det = BE.p.det; const xs = []; for (let v = 55; v <= 105; v += .5) xs.push(v);
    const top = xs.map(v => [v, 70]), surge = xs.map(v => [v, 1000 * ruSurge(Math.max(.6, v / 100), det)]), fo = xs.map(v => [v, 1000 * ruFO(Math.max(.6, v / 100))]), bot = xs.map(v => [v, 0]);
    C.region(top, surge, { label: 'Surge' + (det < 1 ? ' (worn)' : ''), lx: 58, ly: 64 });
    C.region(fo, bot, { label: 'Flame-out', lx: 58, ly: 5 });
    C.line(xs.map(v => [v, 1000 * ruSS(Math.max(.6, v / 100))]), { color: CC.ink2, width: 1.5 }); C.tag('steady running', 66, 1000 * ruSS(.66) - 5, { color: CC.ink2, bg: true });
    C.line(xs.map(v => [v, 1000 * BE.accMult(v / 100) * ruSS(Math.max(.6, v / 100))]), { color: CC.ink, width: 2 }); C.tag('acceleration schedule', 63, 1000 * BE.accMult(.63) * ruSS(.63) - 6.5, { color: CC.ink, bg: true });
    C.line(xs.map(v => [v, 1000 * BE.p.dec * ruSS(Math.max(.6, v / 100))]), { color: CC.ink2, dash: true, width: 1.5 }); C.tag('deceleration', 103, 1000 * BE.p.dec * ruSS(1.03) - 4, { align: 'right', color: CC.ink2, bg: true });
    st.tail.forEach((q, i) => C.dot(q[0], q[1], { r: 2, color: `rgba(255,122,61,${(i / st.tail.length) * .8})` }));
    const ru = 1000 * BE.wf / Math.max(.5, BE.p3); C.dot(100 * BE.n2, clamp(ru, 0, 69.5), { r: 6, color: CC.acc, ring: CC.ink });
  }
  function drawTape1(C) {
    const H = st.hist; if (!H.length) return; const t1 = Math.max(15, H[H.length - 1].t); C.x.min = t1 - 15; C.x.max = t1;
    const lv = H.map(q => [q.t, 100 * q.lv]), n1 = H.map(q => [q.t, 100 * q.n1]), n2 = H.map(q => [q.t, 100 * q.n2]);
    C.line(lv, { color: CC.ink2, dash: true, width: 1.5 }); C.line(n2, { color: CC.ink3 }); C.line(n1, { color: CC.ink });
    C.endLabel(n1, 'N1', CC.ink); C.endLabel(n2, 'N2', CC.ink3); C.endLabel(lv, 'lever', CC.ink2);
    H.forEach(q => { if (q.bang) C.vline(q.t, 'SURGE', {}); });
  }
  function drawTape2(C) {
    const H = st.hist; if (!H.length) return; const t1 = Math.max(15, H[H.length - 1].t); C.x.min = t1 - 15; C.x.max = t1;
    const wf = H.map(q => [q.t, q.wf]), eg = H.map(q => [q.t, q.egt / 1000 * 1.6 / 1.1]);
    C.line(wf, { color: CC.fuel }); C.line(eg, { color: CC.temp }); C.endLabel(wf, 'fuel ' + fmt(BE.wf, 2), CC.fuel); C.endLabel(eg, 'EGT ' + fmt(BE.egt, 0), CC.temp);
  }
  function showTabs() { const ph = APP.lay === 'phone'; tabs.hidden = !ph; L.hidden = ph && st.tab === 1; Rr.hidden = ph && st.tab !== 1; }
  F.onReset = () => { BE.p.acc = [1.38, 1.38, 1.38, 1.38, 1.38]; BE.p.limiter = true; BE.p.det = 1; BE.p.dec = .6; BE.p.egtLoop = false; tLim.set(true); eng.set('1'); from.set('0.6'); st.from = .6; sDec.set(.6); tEgt.set(false); BE.reset(.6); st.hist = []; st.tail = []; st.running = false; F.fb('Reset. Press Slam to take-off.'); };
  showTabs(); F.fb('Press <b>Slam to take-off</b>. Watch the dot ride the schedule, and the highlight in "Who\'s driving?".');
  let simAcc = 0, lastSurges = 0;
  return {
    depth(d) { tEgt.el.hidden = d < 4; },
    tick(dt) {
      simAcc += Math.min(dt, .1); let n = 0;
      while (simAcc >= .005 && n++ < 40) { simAcc -= .005; BE.step(.005); }
      const H = st.hist; if (!H.length || BE.t - H[H.length - 1].t > .05) { H.push({ t: BE.t, lv: BE.lever, n1: BE.n1, n2: BE.n2, wf: BE.wf, egt: BE.egt, bang: BE.surges > lastSurges ? 1 : 0 }); if (BE.surges > lastSurges) { world.bang = 1; APP.surgeFx = now(); } lastSurges = BE.surges; while (H.length && BE.t - H[0].t > 16) H.shift(); st.tail.push([100 * BE.n2, clamp(1000 * BE.wf / Math.max(.5, BE.p3), 0, 69.5)]); if (st.tail.length > 60) st.tail.shift(); }
      /* who's driving */
      const mx = 1.6; $$('li', who).forEach(li => { const r = li.dataset.r, v = BE.allow[r]; li.classList.toggle('on', r === BE.driver); $('i', li).style.width = v == null ? '0' : clamp(100 * v / mx, 0, 100) + '%'; li.style.opacity = v == null ? .4 : ''; });
      kv.set('t95', BE.t95 != null ? fmt(BE.t95, 2) + ' s' : BE.surges ? 'Surged' : (BE.slamT != null ? 'climbing' : '---'), BE.surges ? 'hot' : ''); kv.set('n1', fmt(100 * BE.n1, 1) + '%'); kv.set('egt', fmt(BE.egt, 0) + ' °C', BE.egt > 950 ? 'hot' : 'tp'); kv.set('best', PROG.best.slam ? fmt(PROG.best.slam, 2) + ' s' : '---');
      if (st.running && BE.slamT != null) {
        if (BE.t95 != null && st.lastT95 !== BE.t95) {
          st.lastT95 = BE.t95; st.running = false;
          if (st.lim) { st.sawLimOn = true; if (st.det === 1 && st.fromRun === .6 && (!PROG.best.slam || BE.t95 < PROG.best.slam)) { PROG.best.slam = Math.round(BE.t95 * 100) / 100; saveProg(); } }
          if (st.lim && st.fromRun === .7 && BE.t95 < 5) markTried(s.id, 'fidle');
          F.fb(st.lim ? `<b>${fmt(BE.t95, 1)} s to 95% N1.</b> The highlight hopped from "Acceleration schedule" to "N1 governor" near the top. ${st.fromRun === .7 ? 'From flight idle it\'s quicker: the rule book asks for 95% thrust within 5 s from flight idle.' : ''}` : `${fmt(BE.t95, 1)} s. No surge this time.`);
        }
        if (BE.surges > 0 && !st.surgeNoted) { st.surgeNoted = true; if (!st.lim) st.sawLimOff = true; F.fb(st.lim ? `<b>Surge</b> with the limiter on${st.det < 1 ? ': this engine is worn, and the schedule left too little margin. It pops, recovers, pops again, and hangs around 70%.' : '.'}` : '<b>Surge.</b> All the fuel at once: the compressor stalled within a second and you never reached take-off. With me: about 7 s. Without me: never.'); }
        if (st.sawLimOn && st.sawLimOff) markTried(s.id, 'both');
      }
      if (BE.slamT == null || BE.lever < .5) st.surgeNoted = false;
      if (st.chopRun && BE.flameout) { if (!st.chopRun.lim) { markTried(s.id, 'chop'); F.fb('<b>Flame-out.</b> The flame needs a minimum richness. I ease the fuel down so it keeps burning.'); } st.chopRun = null; }
      if (st.chopRun && BE.n2 < .62 && !BE.flameout) { F.fb('Chop with the limiters on: fuel eases down the deceleration schedule and the flame stays lit.'); st.chopRun = null; }
      if (this.visible) { cm.draw(); if (!Rr.hidden) { ct.draw(); ct2.draw(); } }
      cm.aria(`Live point: N2 ${fmt(100 * BE.n2, 0)}%, ${BE.surging ? 'surging' : 'below the surge line'}. ${BE.t95 ? 'Last slam ' + fmt(BE.t95, 1) + ' s.' : ''}`);
    },
    world(w) { w.n1 = BE.n1; w.n2 = BE.n2; w.wf = BE.wf; w.egt = BE.egt; w.p3 = BE.p3; w.lever = BE.lever; w.mode = BE.mode; w.thrust = BE.thrust; w.lit = BE.lit; w.surging = BE.surging; w.sel = 'sPS3'; w.fuel.mdotEngine = BE.wf; }
  };
};
