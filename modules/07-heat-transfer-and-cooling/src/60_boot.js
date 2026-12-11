/* ================================================================
   the hook (section 3), boot, and the self-test (section 11.1)
   ================================================================ */
let hookPick = null, hookOff = 0, hookCross = null;
function startHook() {
  S.hookStep = 0; HOOKT.active = !S.rm; hookPick = null; hookOff = 0; hookCross = null;
  applyStage({ scene: 'A', pose: 'hero', view: 'xray' });
  renderLesson(); paintControls(); buildReadouts(); paintReadouts(); emit('pose-refit');
}
function hookGo(n) {
  if (n < 2 && !S.cooling) { setCtl({ cooling: true }, true); R && R.setPose && R.setPose('hero'); }
  S.hookStep = n; HOOKT.active = false; renderLesson(); paintControls(); kick(600); clock();
}
function endHook(silent) {
  S.hookStep = -1; HOOKT.active = false; S.heroDone = true; store.set('jea-h-hero', '1'); clock();
  if (!S.cooling) setCtl({ cooling: true }, true);
  paintControls(); buildReadouts(); paintReadouts(); emit('pose-refit');
  if (!silent) renderLesson();
}
/* the stage clock: seconds since the cooling air stopped, frozen where the metal passes its melting point */
function clock() {
  const c = $('#hkClock'); if (!c) return;
  const on = S.hookStep === 2 && hookOff;
  c.classList.toggle('on', !!on); if (!on) return;
  const t = hookCross != null ? hookCross : (now() - hookOff) / 1000;
  c.innerHTML = `<b>${fmt(t, 1)} s</b><span>${hookCross != null ? 'past its melting point' : 'since the cooling stopped'}</span>`;
}
on('cooling-flip', v => {
  if (S.hookStep === 2 && v) { R && R.setPose && R.setPose('hero', false, true); hookGo(3); }
  else if (S.hookStep === 1 && !v && hookPick != null) { hookOff = now(); hookCross = null; hookGo(2); }
});
on('lagframe', () => {
  const e = $('#hkM'); if (e) e.textContent = TU(LAG.metal);
  if (S.hookStep === 2 && hookOff && hookCross == null && LAG.metal >= 1600) { hookCross = (now() - hookOff) / 1000; R && R.setPose && R.setPose('melt', false, true); const b = $('#hkBig'); if (b) b.classList.add('on'); }
  if (S.hookStep === 2) clock();
});
/* the hero blade's own wall stack at its hottest station: same model as the readout */
function heroStack() {
  const r = BS.hot, p = BS.rows.p, R = [1 / p.hg, p.t_tbc / p.k_tbc, p.t_w / p.k_w, 1 / (r.hc * p.AR)], sR = R.reduce((a, b) => a + b, 0);
  return { ws: { Taw: r.Taw, T: [r.Taw, r.Ttbc, r.Tmo, r.Tmi, r.Tc], q: r.q, R, sR, drops: R.map(x => x * r.q) }, Tg: r.Tg, eta: BS.eta };
}
function renderHook() {
  const box = card('hookc');
  const steps = 5, s = S.hookStep;
  const top = h('div', { cls: 'hktop' });
  top.appendChild(h('p', { cls: 'hstep', text: `${Math.min(s + 1, steps)} of ${steps}` }));
  const dots = h('div', { cls: 'hdots', 'aria-hidden': 'true' }); for (let i = 0; i < steps; i++) dots.appendChild(h('i', { cls: i <= s ? 'on' : '' })); top.appendChild(dots);
  box.appendChild(top);
  const nums = (live) => h('div', { cls: 'hnums', html: `<div><div class="v" style="color:var(--s-hot)">${TU(1900)}</div><div class="l">gas${S.unit === 'C' ? '' : `, about ${C_(1900)}`}</div></div><div><div class="v">${TU(1600)}</div><div class="l">where the metal melts</div></div>${live ? `<div><div class="v" id="hkM">${TU(LAG.metal)}</div><div class="l">metal now</div></div>` : ''}` });
  const nx = (label, f, cls) => h('button', { type: 'button', cls: 'btn ' + (cls || 'p'), html: label + ico('next'), onclick: f });
  const bk = n => h('button', { type: 'button', cls: 'btn o', html: ico('prev') + 'Back', onclick: () => hookGo(n) });
  const sw = (label) => {
    const b = h('button', { type: 'button', cls: 'bigsw', role: 'switch', 'aria-checked': String(S.cooling), html: `<span class="k"></span><span>${label || `Cooling air: <b>${S.cooling ? 'ON' : 'OFF'}</b>`}</span>` });
    if (s === 1 && hookPick == null) { b.disabled = true; b.setAttribute('aria-describedby', 'hkSwN'); }
    b.addEventListener('click', () => { setCtl({ cooling: !S.cooling }); emit('cooling-flip', S.cooling); });
    return b;
  };
  const row = (...k) => { const r = h('div', { cls: 'brow' }); k.forEach(x => x && r.appendChild(x)); return r; };
  if (s === 0) {
    box.insertAdjacentHTML('beforeend', `<h2 class="h-hook">This blade should not exist.</h2>` + P(`The gas hitting it is about ${TU(1900)}${S.unit === 'C' ? '' : ` (about ${C_(1900)}: hotter than lava)`}. The metal it is made of starts to melt at about ${TU(1600)}. It sits in that gas for thousands of hours, spinning 12,000 times a minute.`));
    box.appendChild(nums(false));
    box.appendChild(row(nx('Next', () => hookGo(1)), h('button', { type: 'button', cls: 'btn o', text: 'Skip the intro', onclick: () => endHook() })));
  } else if (s === 1) {
    box.insertAdjacentHTML('beforeend', `<h2 class="h-hook">What happens if we switch its cooling air off?</h2>`);
    const pr = Predict({ id: 'hook', q: 'Pick one, then flip the switch.', opts: ['It runs a bit hotter but survives', 'It fails within minutes', 'It is past melting in seconds'], correct: null, restore: false, plain: true,
      reveal: () => `<p class="p" style="margin:0">Now flip the switch and watch the thermometer on the right.</p>`, after: i => { hookPick = i; const b = $('.bigsw', box); if (b) { b.disabled = false; b.removeAttribute('aria-describedby'); b.classList.add('pulse'); } const n = $('#hkSwN', box); if (n) n.remove(); } });
    box.appendChild(pr); box.appendChild(sw()); box.appendChild(h('p', { cls: 'small', id: 'hkSwN', text: 'Predict first, then flip it.' }));
    box.appendChild(row(bk(0)));
  } else if (s === 2) {
    const right = hookPick === 2, L = 'abc'[hookPick == null ? 0 : hookPick];
    box.insertAdjacentHTML('beforeend', `<p class="cel ${right ? 'ok' : ''}">${right ? 'You called it.' : `You guessed (${L}). Most people do. It is (c).`}</p><h2 class="h-hook">Past melting in about two seconds.</h2>` + P('The wall is only about a millimetre thick, so it follows the gas almost at once: watch the clock on the stage. In a real engine this never gets a chance to happen.'));
    box.appendChild(nums(true)); box.appendChild(sw('Switch the cooling back on'));
    box.appendChild(row(bk(1)));
  } else if (s === 3) {
    box.insertAdjacentHTML('beforeend', `<h2 class="h-hook">Now the real surprise: the ‘cooling’ air is at ${TU(900)}.</h2>` + P(`That is ${S.unit === 'C' ? '' : `about ${C_(900)}, `}hotter than a wood-fired pizza oven and hot enough to melt zinc. In this engine, ${TU(900)} counts as cold. The blade lives in a tug-of-war between ${TU(1900)} gas and ${TU(900)} air, and the designer decides who wins.`));
    box.appendChild(nums(true)); box.appendChild(row(bk(2), nx('Next', () => hookGo(4))));
  } else {
    const hs = heroStack();
    box.insertAdjacentHTML('beforeend', `<h2 class="h-hook">The whole module in one picture.</h2>` + P(`Heat flows from hot to cold through layers, and each layer takes a step down. This is the blade on the stage, at its hottest point: film, coating, metal, coolant, landing the metal at ${TU(hs.ws.T[2])}. Learn to move these steps and you can design a turbine blade.`));
    const st = Staircase(); box.appendChild(st); setTimeout(() => st.draw(hs.ws, { Tg: hs.Tg, eta: hs.eta, limit: 1300 }), 30);
    box.appendChild(row(nx('Start chapter 1: Three ways heat moves', () => { endHook(true); openCh('h1'); })));
    box.appendChild(row(bk(3), h('button', { type: 'button', cls: 'btn o', text: 'Let me play with the blade first', onclick: () => { endHook(true); playWithBlade(); } })));
  }
  return box;
}

/* ---------- self-test ---------- */
function selfTest() {
  const res = { passed: 0, failed: 0, skipped: 0, details: [] };
  const ok = (name, cond, info) => { res[cond ? 'passed' : 'failed']++; if (!cond) res.details.push('FAIL ' + name + (info != null ? ': ' + info : '')); };
  const skip = (name, why) => { res.skipped++; res.details.push('SKIP ' + name + ': ' + why); };
  const near = (a, b, tol) => Math.abs(a - b) <= tol;
  const rel = (a, b, p) => Math.abs(a - b) <= Math.abs(b) * (p || 0.01) + 1e-12;
  const Pp = PHYS;
  safe('st-phys', () => {
    const a = Pp.air(900); ok('air', rel(a.mu, 3.896e-5) && rel(a.cp, 1107) && rel(a.k, 0.0616), [a.mu, a.cp, a.k]);
    const base = { Tg: 1900, Tc: 900, hg: 4500, hc: 6840, t_tbc: 150e-6, k_tbc: 1, t_w: 1.2e-3, k_w: 22, eta: 0 };
    let w = Pp.wallStack(base); ok('wallStack', rel(w.q, 1.745e6) && [1900, 1512, 1250, 1155, 900].every((v, i) => near(w.T[i], v, 2)) && [388, 262, 95, 255].every((v, i) => near(w.drops[i], v, 2)), w.T);
    w = Pp.wallStack(Object.assign({}, base, { t_tbc: 0 })); ok('wallStack no TBC', rel(w.q, 2.364e6) && near(w.T[2], 1375, 2) && near(w.T[3], 1246, 2), w.T);
    w = Pp.wallStack(Object.assign({}, base, { eta: 0.3 })); ok('wallStack eta 0.3', near(w.Taw, 1600, 2) && rel(w.q, 1.222e6) && near(w.T[1], 1329, 2) && near(w.T[2], 1145, 2) && near(w.T[3], 1079, 2), w.T);
    w = Pp.wallStack(Object.assign({}, base, { t_tbc: 300e-6 })); ok('wallStack 300 µm', near(w.T[1], 1593, 2) && near(w.T[2], 1178, 2), w.T);
    const c = Pp.channel(0.0056, 0.003, 12e-6, 900, 1); ok('channel', rel(c.Re, 35900, 0.01) && rel(c.Nu, 87.9) && rel(c.hs, 1806) && rel(c.hs * 2.5, 4515), [c.Re, c.Nu, c.hs]);
    const rq = Pp.requiredFlow(1300) * 1000; ok('required_flow', near(rq, 22.3, 0.1) && near(rq * 80 / 57 / 10, 3.13, 0.01), rq);
    const mm = [5, 10, 20, 30, 40, 60, 100].map(g => Pp.maxMetal(g / 1000)); ok('max_metal', [1647, 1497, 1326, 1232, 1174, 1110, 1057].every((v, i) => near(mm[i], v, 2)), mm.map(Math.round));
    const vr = [{ t_tbc: 0 }, { eta_max: 0 }, { E_rib: 1 }, { Tg_mean: 2000 }, { Tc_in: 1000 }].map(o => Pp.requiredFlow(1300, o) * 1000).concat([Pp.requiredFlow(1350) * 1000]);
    ok('required_flow variants', [34.2, 39.0, 33.1, 26.0, 29.2, 18.1].every((v, i) => near(vr[i], v, 0.1)), vr.map(v => v.toFixed(1)));
    ok('film cylindrical', [0.152, 0.238, 0.346, 0.221, 0.147].every((v, i) => near(Pp.film(10, [0.25, 0.5, 1, 1.5, 2][i], false), v, 0.002)));
    ok('film shaped', [0.238, 0.352, 0.486, 0.478].every((v, i) => near(Pp.film(10, [0.5, 1, 2, 3][i], true), v, 0.002)));
    [['slots', [1665, 1499, 1388, 1248, 1167], 33], ['effusion', [1665, 1346, 1197, 1063, 1011], 12.5], ['tile', [1665, 1242, 1097, 999, 969], 7.7]].forEach(([s, T, need]) => ok('liner ' + s, [0, .05, .1, .2, .3].every((f, i) => near(Pp.liner(s, f).Tw, T[i], 2)) && near(Pp.linerNeed(s, 1150) * 100, need, need > 20 ? 0.6 : 0.15), Pp.linerNeed(s, 1150)));
    ok('eps_g', [0.015, 0.143, 0.46, 0.84].every((v, i) => near(Pp.epsGas([100, 1000, 4000, 4000][i], [1, 1, 1, 3][i], 2200), v, 0.006)));
    ok('rim seal', [0.33, 0.62, 0.86, 0.96, 0.99].every((v, i) => near(Pp.rimEps([.1, .25, .5, .75, .9][i]), v, 0.006)));
    ok('pre-swirl', near(Pp.preswirl(900, 400, 0) - 900, 72, 0.5));
    const cv = Pp.cavity(10000, 0.3, 50, 0.15, 700, 2e6); ok('cavity', rel(cv.gs, 33500, 0.01) && rel(cv.Gr, 7.1e12, 0.01) && rel(cv.NuA, 2390, 0.01) && rel(cv.NuR, 193, 0.01), [cv.gs, cv.Gr, cv.NuA, cv.NuR]);
    ok('Larson-Miller', [6560, 5320, 3530, 1290].every((v, i) => rel(Pp.lmLife(1300 + [10, 15, 25, 50][i]), v, 0.01)));
    [[1.2, 290, 0.62, 101, 332, 340], [0.3, 270, 0.84, 75, 396, 360], [0.08, 290, 1.0, 21, 420, 403]].forEach(([m, T, e, Q, Tf, To]) => { const f = Pp.fohe(m, T); ok('FOHE ' + m, near(f.eps, e, 0.006) && near(f.Q / 1000, Q, 1) && near(f.Tfo, Tf, 2) && near(f.Too, To, 2), [f.eps, f.Q, f.Tfo, f.Too]); });
    const pl = Pp.plate(4, 0.003, true, 61.9, 21.5); ok('plate', rel(pl.Re, 25000) && near(pl.hconv, 24.4, 0.25) && near(pl.hrad, 6.7, 0.1) && near(pl.h, 31.1, 0.35), [pl.Re, pl.hconv, pl.hrad, pl.h]);
    ok('hook tau', near(8700 * 600 * 0.0012 / 4500, 1.39, 0.02));
    /* flight phases, section h9 table */
    [[1.2, 90, 290, 320, 406, 328, 377, 318], [1.0, 85, 285, 290, 398, 328, 360, 313], [0.3, 60, 265, 250, 384, 365, 325, 315], [0.08, 40, 260, 250, 510, 510, 324, 324], [0.1, 35, 320, 330, 495, 495, 385, 385]].forEach(r => { const a = Pp.flightPhase(r[0], r[1] * 1000, r[2], r[3], 0), b = Pp.flightPhase(r[0], r[1] * 1000, r[2], r[3], 400); ok('flight ' + r[0], near(a.Toil, r[4], 2) && near(a.Tfo, r[5], 2) && near(b.Toil, r[6], 2) && near(b.Tfo, r[7], 2), [a.Toil, a.Tfo, b.Toil, b.Tfo].map(Math.round)); });
    ok('lc times', [30, 7.5, 1.9].every((v, i) => rel(Pp.lcTime([50, 100, 200][i]), v, 0.03)));
  });
  /* model parity with the Python (section 9.2) */
  safe('st-model', () => {
    const s = Pp.bladeSummary(Pp.requiredFlow(1300));
    ok('model: coolant out 1083 K', near(s.Tout, 1083, 2), s.Tout); ok('model: Tmax 1300', near(s.Tmax, 1300, 1), s.Tmax);
    ok('model: effectiveness 0.57', near(s.eps, 0.57, 0.01), s.eps); ok('model: Re 35721', rel(s.Re, 35721, 0.01), s.Re); ok('model: hc 4493', rel(s.hc, 4493, 0.01), s.hc);
    ok('pre-swirl flows', near(Pp.requiredFlow(1300, { Tc_in: 828 }) * 1000, 19.1, 0.1) && near(Pp.requiredFlow(1300, { Tc_in: 972 }) * 1000, 26.8, 0.1));
  });
  /* MetalLab vs the Python script (section 9.3) */
  safe('st-metal', () => {
    const cases = [[22, ML_HOLES, 1391], [22, [[2.5e-3, 1.25e-3], [8.25e-3, 1.25e-3], [11.75e-3, 1.25e-3], [17.5e-3, 1.25e-3]], 1343], [9, ML_HOLES, 1516], [380, ML_HOLES, 1232]];
    cases.forEach(([k, holes, want]) => { const { T, f } = mlSolve(k, holes); const r = mlReport(T, f, k); ok('MetalLab k=' + k + ' peak', near(r.peak, want, 3), r.peak.toFixed(1)); });
  });
  /* data */
  safe('st-data', () => {
    ok('12 chapters', CH.length === 12 && new Set(CH.map(c => c.id)).size === 12 && CH.every(c => /^h([1-9]|1[0-2])$/.test(c.id)));
    const lv = { h1: 2, h2: 3, h3: 4, h4: 4, h5: 3, h6: 4, h7: 3, h8: 5, h9: 3, h10: 5, h11: 4, h12: 4 };
    ok('levels match tree.json', CH.every(c => lv[c.id] === c.lv), CH.map(c => c.id + ':' + c.lv).join(' '));
    ok('7 beats each', CH.every(c => BEATS.every(([b]) => typeof c.build[b] === 'function')));
    let qbad = [];
    CH.forEach(c => { const d = h('div'); try { c.build.check(d); } catch (e) { qbad.push(c.id + ' throws'); } const n = (S.quiz[c.id] || []).length; });
    /* count quiz questions by rebuilding each quiz definition */
    const counts = CH.map(c => { const d = h('div'); c.build.check(d); const q = d.querySelector('.qn'); return q ? +q.textContent.match(/of (\d+)/)[1] : 0; });
    ok('3–5 quiz questions', counts.every(n => n >= 3 && n <= 5), counts.join(','));
  });
  safe('st-level', () => { const n = [1, 2, 3, 4, 5].map(L => visibleCh(L).length); ok('level filter counts', n.join() === '1,1,5,10,12', n.join()); });
  safe('st-storage', () => {
    if (!storageOK) { skip('storage', 'localStorage unavailable'); return; }
    const had = S.done.has('h1'), tree0 = store.get('jet-tree-learned');
    setDone('h1', true); const a = JSON.parse(store.get('jea-h-done') || '[]').includes('h1') && JSON.parse(store.get('jet-tree-learned') || '[]').includes('h1');
    setDone('h1', false); const b = !JSON.parse(store.get('jea-h-done') || '[]').includes('h1') && !JSON.parse(store.get('jet-tree-learned') || '[]').includes('h1');
    if (had) setDone('h1', true); if (tree0 != null) store.set('jet-tree-learned', tree0);
    ok('storage tick/untick', a && b);
    const keys = []; try { for (let i = 0; i < localStorage.length; i++) keys.push(localStorage.key(i)); } catch (e) {}
    ok('keys prefixed', keys.every(k => k.startsWith('jea-h-') || k === 'jet-tree-learned' || !k.startsWith('jea-h')), keys.join(','));
  });
  /* geometry: cavities inside the inner wall, wall ≥ 0.1 */
  safe('st-geo', () => {
    let bad = 0, thin = 1;
    for (const v of [0.05, 0.5, 0.95]) {
      const cs = GEO.cs(v), inner = []; for (let i = 0; i < 96; i++) inner.push(GEO.ptU(i / 96, cs, 0, 1)); const outer = GEO.loop(96, cs, 0);
      GEO.CAV.forEach(cv => GEO.cavPoly(cv, cs).forEach(p => { if (!GEO.inside([p[0] * 0.999 + 0.001 * GEO.camber((cv.ta + cv.tb) / 2, cs)[0], p[1] * 0.999 + 0.001 * GEO.camber((cv.ta + cv.tb) / 2, cs)[1]], outer)) bad++; }));
      GEO.CAV.filter(cv => !cv.wedge).forEach(cv => { for (let i = 0; i <= 8; i++) { const t = lerp(cv.ta, cv.tb, i / 8); [1, -1].forEach(sd => { const a = GEO.pt(t, sd, cs, 0), b = GEO.pt(t, sd, cs, 0, 1); thin = Math.min(thin, Math.hypot(a[0] - b[0], a[1] - b[1])); }); } });
    }
    ok('cavities inside the aerofoil', bad === 0, bad); ok('wall ≥ 0.1 units (C1–C5)', thin >= 0.1 - 1e-6, thin.toFixed(3));
    if (R === GL && GL.ready()) { const b = GL.budget(), lim = { high: [48000, 22000, 6000, 64], medium: [48000, 22000, 6000, 64], low: [30000, 14000, 4000, 56] }[S.tier];
      ok('triangle budget (' + S.tier + ')', b.tris.A <= lim[0] && b.tris.B <= lim[1] && b.tris.C <= lim[2] && b.tris.D <= 16000 && b.tris.E <= 6000, JSON.stringify(b.tris)); ok('draw calls', Math.max(b.calls.A, b.calls.B, b.calls.C, b.calls.D, b.calls.E) <= lim[3], JSON.stringify(b.calls)); }
    else skip('triangle budget', '2D view active');
  });
  safe('st-frame', () => { if (R === GL && GL.ready()) { const f = GL.framingCheck().filter(x => !x[1]); ok('framing at ' + innerWidth + '×' + innerHeight, f.length === 0, f.map(x => x[0]).join(',')); } else skip('framing', '2D view active'); });
  /* hook transient, simulated with the real lag (state restored afterwards) */
  safe('st-hook', () => {
    const save = {}; Object.keys(BASE).forEach(k => save[k] = S[k]);
    Object.assign(S, BASE); updBlade(true);
    S.cooling = false; updBlade(); let t = 0, cross = null; while (t < 6) { lagStep(1 / 60); t += 1 / 60; if (cross == null && LAG.metal >= 1600) cross = t; }
    S.cooling = true; updBlade(); t = 0; while (t < 30) { lagStep(1 / 60); t += 1 / 60; }
    const settle = LAG.metal; Object.assign(S, save); updBlade(true);
    ok('hook: passes 1,600 K between 1 and 3 s', cross != null && cross >= 1 && cross <= 3, cross && cross.toFixed(2)); ok('hook: settles within 2 K of 1,300 K', near(settle, 1300, 2), settle.toFixed(1));
  });
  safe('st-fallback', () => {
    const svg = $('#s2d');
    if (R === TWO) { ok('2D section present', svg && svg.querySelectorAll('polygon').length > 20); const before = svg.querySelector('[data-k=wall] polygon').getAttribute('fill'); ok('2D responds to highlight', (emit('highlight', ['pins']), svg.classList.contains('hl')) ); emit('highlight', null); ok('2D wall coloured by the map', /rgb/.test(before)); }
    else skip('fallback', 'run with #nogl');
  });
  safe('st-text', () => {
    let small = [];
    $$('body *').forEach(e => { if (!e.offsetParent && e.tagName !== 'BODY') return; if (!e.childNodes.length || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) return; const fs = parseFloat(getComputedStyle(e).fontSize); if (fs < 14 - 0.01) small.push(e.tagName + '.' + e.className + ' ' + fs); });
    ok('no text under 14 px', small.length === 0, small.slice(0, 5).join(' | '));
    ok('no horizontal scroll', D_.documentElement.scrollWidth <= innerWidth + 1, D_.documentElement.scrollWidth);
  });
  safe('st-loop', () => ok('render loop: one frame per display tick', loopDup === 0, loopDup + ' duplicate frames'));
  safe('st-rm', () => { if (S.rm) ok('reduced motion: loop idle', !rafId || HOOKT.active || !LAG.settled, rafId); else skip('reduced motion', 'run with #rm'); });
  safe('st-links', () => {
    ok('back link', $('#back').getAttribute('href') === '../../knowledge-tree/index.html#module=H');
    const html = D_.documentElement.innerHTML + finishCard().innerHTML;
    ok('module links', html.includes('../09-structures-and-rotordynamics/index.html') && html.includes('../08-materials-and-manufacturing/index.html') && html.includes('../06-combustion-fuels-emissions/index.html') && html.includes('../../knowledge-tree/index.html#concept=n7'));
  });
  ok('no boot errors', errlog.length === 0, errlog.join(' | '));
  return res;
}

/* ---------- boot ---------- */
safe('boot', () => {
  applyTheme(); layoutNow();
  S.tier = ['high', 'medium', 'low'].includes(SW.tier) ? SW.tier : (W_.matchMedia && matchMedia('(pointer: coarse)').matches ? 'medium' : 'high');
  if (S.rm) app.classList.add('rm');
  buildControls(); buildReadouts(); paintUnit(); paintProgress(); paintChips(); paintLevelBtn && paintLevelBtn();
  updBlade(true);
  const want2d = 'nogl' in SW || SW.nogl != null;
  let glOK = false; if (!want2d) glOK = !!safe('gl-init', () => GL.init());
  S.webgl = glOK;
  if (glOK) set2D(false); else set2D(true, want2d ? '2D drawing (requested with #nogl). Everything still works.' : true);
  const rq = SW.ch && CHI[SW.ch] ? SW.ch : null;
  if (rq) openCh(rq);
  else if (!S.heroDone) startHook();
  else {
    openCh(null);
    const last = store.get('jea-h-last'); if (last) { const [id, b] = last.split(':'); if (CHI[id]) setTimeout(() => toast(`Pick up where you left off: <b>${esc(CHI[id].title)}</b>?`, [['Resume', () => openCh(id, b !== 'hook' ? b : null), true], ['Module home', () => {}]], 9000), 600); }
  }
  let rt = 0; W_.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { layoutNow(); R && R.activate && R === TWO && TWO.build(); kick(); }, 120); });
  on('pose-refit', () => { if (R === GL) GL.setPose(GL.pose, true); else TWO.build(); });
  app.classList.remove('booting');
  kick(1000);
});
W_.__jeaH = { S, go: id => openCh(id), selfTest, phys: PHYS, GL, TWO, errlog, hookGo, startHook, beat: gotoBeat, set: setCtl, emit };
