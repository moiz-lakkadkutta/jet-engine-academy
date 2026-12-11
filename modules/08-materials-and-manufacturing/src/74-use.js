/* ===== "Use it": three engineering case files (§7) ===== */
const fsig = (x, n) => isFinite(x) ? fmt(+(+x).toPrecision(n || 3)) : '∞';
function gate(host, q, opts, ans, why, after) { // commit before reveal
  const el = h('div', { cls: 'pred' }, `<p class="pq">${ico('hand')}<span><b>Commit first.</b> ${q}</span></p><div class="chips"></div><p class="pa" aria-live="polite"></p><div class="rev"></div>`);
  const row = $('.chips', el); host.appendChild(el);
  opts.forEach((o, i) => { const b = h('button', { cls: 'chip' }, o); b.onclick = () => { $$('.chip', row).forEach((x, j) => { if (ans < 0) x.setAttribute('aria-pressed', String(j === i)); else { x.classList.toggle('ok', j === ans); x.classList.toggle('no', j === i && i !== ans); } x.disabled = true; }); $('.pa', el).innerHTML = (ans < 0 ? '' : i === ans ? '<b>Yes.</b> ' : '<b>Not quite.</b> ') + why; if (after) safe('case', () => after($('.rev', el), i)); }; row.appendChild(b); });
  return el;
}
function caseFile(col, no, title, brief) { const c = h('section', { cls: 'case' }, `<header><span class="no">${no}</span><div><h3>${title}</h3><p><b>Brief.</b> ${brief}</p></div></header>`); col.appendChild(c); return c; }
function cstep(c, n, t) { const s = h('div', { cls: 'cstep' }, `<h4><span class="n">${n}</span>${t}</h4>`); c.appendChild(s); return s; }
function bar(label, v, txt, on) { return `<div style="display:grid;grid-template-columns:minmax(110px,150px) 1fr 84px;gap:8px;align-items:center;margin:4px 0;font:400 14px/20px var(--f-ui)"><span>${label}</span><span style="height:10px;border-radius:5px;background:var(--s-line);overflow:hidden"><i style="display:block;height:100%;width:${clamp(v, 0, 1) * 100}%;background:${on ? 'var(--accent)' : 'var(--s-ink-3)'}"></i></span><span style="font-family:var(--f-mono);text-align:right">${txt}</span></div>`; }
function stamp(c, t, sub) { const s = h('div', { cls: 'cstep' }, `<p class="stamp">${t}</p><p class="cap1" style="margin-top:10px">${sub}</p>`); c.appendChild(s); return s; }
function radd(c, items) { c.appendChild(h('div', { cls: 'cstep radd' }, `<h4>What a real team would add</h4><p>${items}</p>`)); }

function renderUse(col) {
  col.innerHTML = `<h1 class="h1x">Use it</h1><p class="sub">Three case files, the way an engine team works: a brief, a few decisions, a live calculation and a verdict. Every step asks you to commit before it reveals. Levels 3–4.</p>`;
  case1(col); case2(col); case3(col); S.stageDim = false; poseCase(1);
  const body = $('#shb'); let lastC = 1; body.onscroll = () => { if (S.view !== 'use') return; const top = body.getBoundingClientRect().top + 120; let k = 1; $$('.case', col).forEach((e, i) => { if (e.getBoundingClientRect().top <= top) k = i + 1; }); if (k !== lastC) { lastC = k; poseCase(k); } };
  col.appendChild(h('p', { cls: 'note' }, 'All numbers are typical teaching values [approx]; real design uses certified data and full 3D analysis.'));
}

/* Case 1: choose and size a turbine blade material */
function case1(col) {
  const c = caseFile(col, 'Case 1', 'Choose and size a turbine blade material', 'New engine. Stage-1 HP turbine blade: hub radius 0.30 m, tip 0.35 m, 12,500 rpm, gas 1,650 °C. Target 20,000 hours of hot running before 1% creep.');
  const rho = 8700, rpm = 12500, rh = .30, rt = .35, w = rpm * 2 * Math.PI / 60;
  const sigAt = (r0, a) => { const A = r => 1 - (1 - a) * (r - rh) / (rt - rh); let I = 0; const n = 200; for (let i = 0; i < n; i++) { const r = r0 + (rt - r0) * (i + .5) / n; I += A(r) * r * (rt - r0) / n; } return rho * w * w * I / A(r0) / 1e6; };
  let s1 = cstep(c, '1', 'Stress at the root');
  s1.appendChild(h('p', {}, 'Every slice of the blade is flung outward and the root holds all of it: <span class="eqi">σ<sub>root</sub> = ρω²(r<sub>t</sub>² − r<sub>h</sub>²)/2</span> for a constant section.'));
  gate(s1, 'For a constant-section nickel blade (ρ = 8,700 kg/m³), the root stress is about…', ['24 MPa', '240 MPa', '2,400 MPa'], 1, 'Build-up below.', rv => {
    rv.innerHTML = `<div class="wk"><p>ω = 12,500 × 2π/60 = <b>${fmt(w)}</b> rad/s</p><p>r<sub>t</sub>² − r<sub>h</sub>² = 0.1225 − 0.0900 = 0.0325 m²</p><p>σ = 8,700 × ${fmt(w)}² × 0.0325 / 2 = <b>${fmt(XS.bladeStress(rho, rpm, rh, rt))} MPa</b></p></div><p>Now taper it: a thinner tip pulls less on the root.</p>`;
    const ro = readouts(rv, [['r', 'Root stress', 1], ['m', 'Mid-span stress']]);
    slider(rv, { label: 'Tip section', min: .3, max: 1, step: .05, value: .4, fmt: v => fmt(v * 100) + '% of root', on: v => upd(v) });
    const upd = a => { ro.set('r', fmt(sigAt(rh, a)) + ' MPa'); ro.set('m', fmt(sigAt((rh + rt) / 2, a)) + ' MPa'); }; upd(.4);
    rv.appendChild(h('p', { cls: 'cap1' }, 'Tip at 40% of the root: about 165 MPa at the root, falling to about 100 MPa at mid-span. That is why the standard creep test for blade alloys is run near 250 MPa. Stress does not depend on blade size, only on density and speed.'));
  });
  let s2 = cstep(c, '2', 'First try: which alloy?');
  const eq = XS.creepAlloy('eq'), sx = XS.creepAlloy('sx'), Teq = XS.tempForLife(eq, 2e4, 150), Tsx = XS.tempForLife(sx, 2e4, 150);
  gate(s2, 'An equiaxed cast alloy at 150 MPa lasts 20,000 h up to a metal temperature of about…', ['760 °C', '860 °C', '960 °C'], 1, `Larson-Miller (Sim B) gives <b>${fmt(Teq)} °C</b> for the equiaxed alloy. The single crystal manages <b>${fmt(Tsx)} °C</b>: a hundred degrees for free, from removing grain boundaries.`, rv => {
    rv.innerHTML = bar('Equiaxed', (Teq - 700) / 350, fmt(Teq) + ' °C', 0) + bar('Single crystal', (Tsx - 700) / 350, fmt(Tsx) + ' °C', 1);
  });
  let s3 = cstep(c, '3', 'Reality check: the gas is 1,650 °C');
  s3.appendChild(h('p', {}, 'The metal must stay at or below about 960 °C. Choose film cooling, internal cooling and the ceramic coat.'));
  const st3 = { eta: .35, hc: 3000, t: 150 };
  const ro3 = readouts(s3, [['m', 'Metal surface', 1], ['air', 'Cooling-air price'], ['L', 'Creep life at 150 MPa']]);
  const v3 = h('p', { cls: 'cap1', 'aria-live': 'polite' });
  const ctl3 = h('div', { cls: 'ctl two' }); s3.appendChild(ctl3);
  slider(ctl3, { label: 'Film η', min: 0, max: .6, step: .01, value: st3.eta, fmt: v => fmt(v, 2), on: v => { st3.eta = v; u3(); } });
  slider(ctl3, { label: 'Internal h', min: 1000, max: 6000, step: 100, value: st3.hc, fmt: v => fmt(v), on: v => { st3.hc = v; u3(); } });
  slider(ctl3, { label: 'TBC', min: 0, max: 400, step: 10, value: st3.t, fmt: v => fmt(v) + ' µm', on: v => { st3.t = v; u3(); } });
  s3.appendChild(v3);
  let Tmet = 972;
  function u3() { const r = XS.coatSolve({ eta: st3.eta, hc: st3.hc, tTBC: st3.t * 1e-6 }), r0 = XS.coatSolve({ eta: st3.eta, hc: st3.hc, tTBC: 0 }); Tmet = r.Tbc; const L = XS.ruptureLife(sx, Tmet, 150), L0 = XS.ruptureLife(sx, r0.Tbc, 150);
    ro3.set('m', fmt(Tmet) + ' °C'); ro3.set('air', ['low', 'moderate', 'high', 'very high'][clamp(Math.floor((st3.hc - 1000) / 1300 + st3.eta * 2.2), 0, 3)]); ro3.set('L', L > 1e6 ? '> 1,000,000 h' : fsig(L, 2) + ' h');
    v3.innerHTML = (Tmet <= 960 ? '<b>Meets 960 °C.</b> ' : `<b>${fmt(Tmet - 960)} °C too hot.</b> `) + (st3.t > 0 ? `Without the TBC the metal would be ${fmt(r0.Tbc - Tmet)} °C hotter and live ${fmt(L / L0, 1)}× shorter.` : 'No TBC: every degree now comes from cooling air, which the engine pays for in fuel.'); if (c4) c4(); }
  let s4 = cstep(c, '4', 'Where is the weak section?'), c4 = null;
  gate(s4, 'Stress is highest at the root (about 165 MPa), the metal is hottest near 70% span (root about 150 °C cooler). Where is the weakest section?', ['At the root', 'At the hottest point', 'In between'], 2, 'Blades rarely fail where they are hottest or where they are most stressed, but where the combination is worst.', rv => {
    const st = { pk: .7 };
    slider(rv, { label: 'Hot spot at', min: .3, max: .9, step: .01, value: st.pk, fmt: v => fmt(v * 100) + '% span', on: v => { st.pk = v; ch.draw(); } });
    const life = s => { const T = Tmet - 150 + 150 * Math.exp(-Math.pow((s - st.pk) / .3, 2)), sg = sigAt(rh + s * (rt - rh), .4); return [T, sg, XS.ruptureLife(sx, T, sg)]; };
    const ch = Chart(rv, { h: 230, x: { min: 0, max: 1, label: 'Span: root → tip', fmt: v => fmt(v * 100) + '%' }, y: { min: 1e4, max: 1e9, log: true, label: 'Creep life, h' }, aria: 'Life along the span',
      readout: x => { const l = life(clamp(x, 0, .98)); return fmt(l[0]) + ' °C, ' + fmt(l[1]) + ' MPa → ' + fsig(l[2], 2) + ' h'; },
      draw: k => { const pts = []; let mn = null; for (let i = 0; i <= 98; i++) { const s = i / 100, l = life(s); pts.push([s, l[2]]); if (!mn || l[2] < mn[1]) mn = [s, l[2]]; } k.clipOn(); k.line(pts, k.C.acc, 2.5); k.clipOff(); k.dot(k.X(mn[0]), k.Y(mn[1]), 6, k.C.acc); k.label('weakest: ' + fmt(mn[0] * 100) + '% span', k.X(mn[0]) + 8, k.Y(mn[1]) + 16, k.C.accT); k.line([[st.pk, 1e4], [st.pk, 1e9]], k.C.ink3, 1, [4, 4]); k.label('hottest', k.X(st.pk) + 4, k.pad.t + 12, k.C.ink2); } });
    c4 = () => ch.draw();
  });
  let s5 = cstep(c, '5', 'Coating life');
  const out5 = h('div'); s5.appendChild(h('p', {}, 'The alumina skin (TGO) under the ceramic grows as √time; at about 6 µm it pops the ceramic off. That sets the shop-visit interval for recoating.')); s5.appendChild(out5);
  gate(s5, 'At your bond-coat temperature, will the coating last the 20,000 h?', ['Yes, easily', 'About right', 'No: plan a recoat'], -1, 'It depends on your step 3 design; see below.', rv => {
    const L = XS.tgoLife(Tmet); rv.innerHTML = bar('Coating life', L / 40000, fsig(L, 2) + ' h', L >= 2e4) + `<p class="cap1">At ${fmt(Tmet)} °C the TGO reaches 6 µm in about <b>${fsig(L, 2)} h</b>. ${L >= 2e4 ? 'One coat outlasts the creep target.' : 'Plan a strip-and-recoat shop visit at about ' + fsig(L * .8, 2) + ' h (with margin).'} Each 30 °C cooler roughly doubles it.</p>`;
    stamp(c, 'Single crystal · TBC · film cooled', `Root stress about 165 MPa with a 40% taper; single crystal at ≤ 960 °C metal; ${fsig(XS.tgoLife(Tmet), 2)} h coating life at ${fmt(Tmet)} °C.`);
    radd(c, 'Thermal-mechanical fatigue at the cooling holes, oxidation at the tip, vibration (Structures &amp; rotordynamics, module 9), cost and casting yield, and the mission mix: take-off minutes do most of the damage.');
  });
  u3();
}

/* Case 2: estimate a disc's life */
function case2(col) {
  const c = caseFile(col, 'Case 2', 'Estimate a disc\'s life', 'Inconel 718 HP turbine disc, rim speed 400 m/s, bore stress cycles 0 → 800 MPa every flight.');
  const rho = 8190, v = 400, ring = rho * v * v / 1e6, P = XS.PARIS.in718;
  let s1 = cstep(c, '1', 'Stress sanity check');
  gate(s1, 'A thin spinning ring at 400 m/s carries a hoop stress ρv² of about…', ['131 MPa', '1,310 MPa', '13,100 MPa'], 1, `8,190 × 400² = <b>${fmt(ring)} MPa</b>: above the yield strength of any disc alloy. So a disc cannot be a ring.`, rv => {
    rv.innerHTML = `<div class="wk"><p>Solid disc, centre: (3 + ν)/8 · ρv² = 0.41 × ${fmt(ring)} ≈ <b>${fmt(.4125 * ring)} MPa</b></p><p>Drill a bore: the stress at the hole roughly doubles, ≈ ${fmt(.825 * ring)} MPa.</p><p>A fat, contoured hub brings the real peak to about <b>800 MPa</b> (given).</p></div>`; });
  let s2 = cstep(c, '2', 'Safe-life view');
  s2.appendChild(h('p', {}, 'Strain-life tests say the average disc grows a 0.75 mm crack after about 60,000 flights [illustrative]. But discs scatter. Declare a life at which only 1 disc in 1,000 would have that crack.'));
  gate(s2, 'Which factor on the mean would you apply?', ['÷1.5', '÷3 to ÷4', '÷10'], 1, 'Typical practice divides the mean by about 3–4 [approx]: a big margin, because a burst disc cannot be contained.', rv => {
    const ro = readouts(rv, [['L', 'Declared safe life', 1]]); slider(rv, { label: 'Factor', min: 1.5, max: 6, step: .1, value: 3.5, fmt: x => '÷' + fmt(x, 1), on: x => ro.set('L', fsig(60000 / x, 2) + ' flights') }); ro.set('L', fsig(60000 / 3.5, 2) + ' flights'); });
  let s3 = cstep(c, '3', 'Damage-tolerance view');
  s3.appendChild(h('p', {}, 'Assume the worst crack the inspection could miss is already there on day one, grow it with Paris\'s law, and inspect at half the life.'));
  const L4 = XS.crackLife(P, 800, .4e-3).N, L8 = XS.crackLife(P, 800, .8e-3).N;
  gate(s3, `With a 0.4 mm starting crack the disc lasts about ${fsig(L4, 2)} cycles. If inspection can only promise 0.8 mm, the life becomes…`, ['about the same', 'about two-thirds', 'about half'], 1, `${fsig(L8, 3)} cycles: about ${fmt(L8 / L4 * 100)}%. Most of the life is spent while the crack is tiny, so the starting size matters a lot.`, rv => {
    const ch = Chart(rv, { h: 220, x: { min: 0, max: 24000, label: 'Flights' }, y: { min: 0, max: 8, label: 'Crack depth, mm' }, aria: 'Crack growth from two starting sizes',
      draw: k => { [[.4e-3, k.C.acc, '0.4 mm start'], [.8e-3, k.C.ink2, '0.8 mm start']].forEach(([a0, col, n]) => { const r = XS.crackLife(P, 800, a0); k.clipOn(); k.line(r.hist.map(p => [p[0], p[1] * 1e3]), col, 2.5); k.clipOff(); k.dot(k.X(r.N), k.Y(Math.min(8, r.ac * 1e3)), 5, col); k.label(n + ': ' + fsig(r.N, 3), k.X(r.N) - 8, k.Y(Math.min(8, r.ac * 1e3)) + 16, col, 'right'); }); } });
    rv.appendChild(h('div', {}, bar('Interval, 0.4 mm', L4 / 2 / 12000, fsig(L4 / 2, 2), 1) + bar('Interval, 0.8 mm', L8 / 2 / 12000, fsig(L8 / 2, 2), 0) + '<p class="cap1">Inspect at about 10,000 flights with the good method, 6,700 with the worse one. <b>Better inspection is worth thousands of flights.</b></p>'));
  });
  let s4 = cstep(c, '4', 'What changes it');
  gate(s4, 'Raise the bore stress by 10%. The crack-growth life falls by about…', ['10%', '25%', '50%'], 1, 'Life ∝ Δσ<sup>−m</sup> with m ≈ 3: 1.1<sup>−3</sup> = 0.75.', rv => {
    const ro = readouts(rv, [['N', 'Life from 0.4 mm', 1], ['p', 'vs 800 MPa']]);
    slider(rv, { label: 'Bore Δσ', min: 600, max: 1000, step: 10, value: 880, fmt: x => fmt(x) + ' MPa', on: x => u(x) });
    const u = x => { const n = XS.crackLife(P, x, .4e-3).N; ro.set('N', fsig(n, 3) + ' cycles'); ro.set('p', fmt(n / L4 * 100) + '%'); }; u(880);
    rv.appendChild(h('p', { cls: 'cap1' }, 'Dwell at temperature speeds growth (oxygen at the crack tip); a powder alloy (x9) starts with smaller flaws.'));
    stamp(c, 'Inspect every ~10,000 flights', `Damage-tolerant life ${fsig(L4, 2)} cycles from a 0.4 mm flaw, halved for the interval; safe-life check about ${fsig(60000 / 3.5, 2)} flights.`);
    radd(c, '3D stress analysis and thermal transients, residual stress, probabilistic inclusions, rim creep, and certification rules (Testing, certification &amp; MRO, module 11).');
  });
}

/* Case 3: plan an inspection */
function case3(col) {
  const c = caseFile(col, 'Case 3', 'Plan an inspection', 'A fan-blade root crack was found on one engine in the fleet. Plan the fleet inspection.');
  const ds = 400, P = XS.PARIS.ti, A9595 = 1.2;
  const M = { fpi: ['Penetrant (strip coating, off wing)', 45], ec: ['Eddy current (on wing)', 8], ut: ['Ultrasound (on wing)', 7] };
  const a95 = k => XS.a90(XS.POD[k][0], XS.POD[k][1]) * A9595, intv = k => XS.crackLife(P, ds, a95(k) * 1e-3).N / 2;
  const FLEET = 300, BL = 24, CYC = 1200, hours = k => FLEET * BL * M[k][1] / 60 * CYC / intv(k);
  let s1 = cstep(c, '1', 'What are we looking for?');
  gate(s1, 'The finding was at the dovetail, under the dry-film coating. The flaw type is…', ['A subsurface inclusion', 'A surface fatigue crack', 'A delamination'], 1, 'A surface-breaking fatigue crack at the dovetail, under a coating. That rules out "look from the outside with dye" unless we strip it.');
  let s2 = cstep(c, '2', 'Choose the method');
  gate(s2, 'Which method finds it best without taking the engine apart?', ['Penetrant', 'Eddy current', 'X-ray'], 1, 'Eddy current sees through the coating on wing; ultrasound from the front also works. Penetrant needs the coating stripped; X-ray misses tight cracks.', rv => {
    const ch = Chart(rv, { h: 220, x: { min: .1, max: 10, log: true, label: 'Crack length a, mm', ticks: [.1, .3, 1, 3, 10] }, y: { min: 0, max: 1, label: 'Probability of detection' }, aria: 'POD curves',
      draw: k => { [['fpi', '#8f897e'], ['ec', '#ff4f00'], ['ut', '#3f9cff']].forEach(([m, col], i) => { const pts = []; for (let j = 0; j <= 60; j++) { const a = .1 * Math.pow(100, j / 60); pts.push([a, XS.pod(a, XS.POD[m][0], XS.POD[m][1])]); } k.line(pts, col, 2); const a = a95(m); k.line([[a, 0], [a, .9]], col, 1, [3, 3]); k.label(M[m][0].split(' (')[0] + ' a₉₀/₉₅ ' + fmt(a, 1) + ' mm', k.X(a) + 6, k.Y(.2 + i * .14), col); }); k.line([[.1, .9], [10, .9]], k.C.ink3, 1, [4, 4]); } });
    rv.appendChild(h('p', { cls: 'cap1' }, '<b>a₉₀/₉₅</b>: the size found 90% of the time with 95% confidence (here taken as 1.2 × a₉₀ [illustrative]). Lifing assumes a crack just smaller than this is always there.')); });
  let s3 = cstep(c, '3', 'Compute the interval');
  s3.appendChild(h('p', {}, `Grow a crack of size a₉₀/₉₅ to critical with Ti-6Al-4V constants at Δσ = ${ds} MPa, then halve it so every crack gets two chances to be found.`));
  gate(s3, 'Which method allows the longest interval?', ['Penetrant', 'Eddy current', 'Ultrasound'], 1, 'The smallest reliably-found crack has the most life left in it.', rv => {
    rv.innerHTML = Object.keys(M).map(k => bar(M[k][0].split(' (')[0], intv(k) / 30000, fsig(intv(k), 2), k === 'ec')).join('') + '<p class="cap1">Cycles between inspections (life from a₉₀/₉₅ to critical, ÷ 2).</p>'; });
  let s4 = cstep(c, '4', 'Trade: minutes against interval');
  s4.appendChild(h('p', {}, `Fleet: ${FLEET} engines × ${BL} blades, ${fmt(CYC)} flights a year each. Minutes per blade: penetrant ${M.fpi[1]} (strip, inspect, recoat), eddy current ${M.ec[1]}, ultrasound ${M.ut[1]}.`));
  const best = Object.keys(M).reduce((a, b) => hours(a) < hours(b) ? a : b), keys = Object.keys(M);
  gate(s4, 'Which method costs the fleet the fewest inspection hours a year?', keys.map(k => M[k][0].split(' (')[0]), keys.indexOf(best), 'Hours a year = engines × blades × minutes ÷ 60 × flights a year ÷ interval.', rv => {
    rv.innerHTML = keys.map(k => bar(M[k][0].split(' (')[0], hours(k) / hours('fpi'), fmt(hours(k)) + ' h/yr', k === best)).join('') + `<p class="cap1">A more sensitive method can cost more minutes per blade and still win, because it stretches the interval.</p>`; });
  let s5 = cstep(c, '5', 'Write the instruction');
  s5.appendChild(h('p', {}, 'Airworthiness directives read like this. Fill the blanks.'));
  const sel = (o) => { const s = h('select', { cls: 'sel' }); o.forEach(x => s.appendChild(h('option', { value: x }, x))); return s; };
  const fm = sel(['choose…', 'fluorescent penetrant', 'eddy current', 'ultrasound']), fa = sel(['choose…', 'aerofoil leading edge', 'dovetail root pressure faces', 'blade tip']), fr = sel(['choose…', '0.5 mm', '1.0 mm', '2.0 mm']), fi = sel(['choose…', 'once', 'every 50,000 cycles', 'every ' + fmt(Math.round(intv('ec') / 1000) * 1000) + ' cycles']);
  const line = h('p', { style: 'font:400 15px/30px var(--f-ui)' }); line.append('Inspect all fan blades, ', fa, ', using ', fm, '. Reject any blade with an indication ≥ ', fr, '. Repeat ', fi, '.'); s5.appendChild(line);
  const chk = h('button', { cls: 'btn-p' }, 'Check my instruction'); s5.appendChild(chk); const out = h('div', { 'aria-live': 'polite' }); s5.appendChild(out);
  chk.onclick = () => { const ok = [fm.selectedIndex >= 2, fa.selectedIndex === 2, fr.selectedIndex === 1 || fr.selectedIndex === 2, fi.selectedIndex === 3]; out.innerHTML = `<p class="cap1">${ok.every(Boolean) ? '<b>Issued.</b>' : '<b>Revise:</b>'} ${['method', 'area', 'reject size', 'interval'].map((n, i) => (ok[i] ? '✓ ' : '✗ ') + n).join(' · ')}. ${!ok[2] ? 'The reject size must be no bigger than what the method reliably finds (a₉₀/₉₅ ≈ ' + fmt(a95('ec'), 1) + ' mm for eddy current).' : ''} ${!ok[3] ? 'The interval comes from step 3, not from a round number.' : ''}</p>`;
    if (ok.every(Boolean) && !c.done) { c.done = 1; stamp(c, 'Directive issued', `${fm.value[0].toUpperCase() + fm.value.slice(1)} at the dovetail, reject ≥ ${fr.value}, repeat every ${fmt(Math.round(intv('ec') / 1000) * 1000)} cycles. Southwest 1380 (2018) led to just this kind of repeat ultrasonic and eddy-current inspection.`); radd(c, 'Probe and procedure qualification, human-factors checks, a crack-growth model fitted to the found crack, fleet-leader sampling, and a terminating fix (redesign or new coating).'); } };
}
