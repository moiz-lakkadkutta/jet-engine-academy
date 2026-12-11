/* ================================================================
   03 shells and bodies (pure data from the profile table)
   and the 2D section drawing (§4.15)
   ================================================================ */
const ENAMEL = { cold: '#3c6ea8', amber: '#c9963a', red: '#c4472b' };
function splitLoopX(lineName, x0, x1, th, side) { return offsetLoop(sliceLine(L[lineName], x0, x1), th, side); }
/* [x, r, type, shaft]: ball bearings take thrust, rollers let the shaft grow */
const BEARINGS = [[-3.05, .20, 'ball', 'LP'], [-2.35, .20, 'roller', 'LP'], [-2.00, .26, 'ball', 'HP'], [1.45, .22, 'roller', 'HP'], [2.56, .17, 'roller', 'LP']];
const SHELLS = (() => {
  const S = [];
  const add = o => S.push(Object.assign({ role: 'static', spool: null }, o));
  add({ id: 'lipRing', grp: 'gInlet', part: 'inlet', loop: { pts: L.lip.map(p => p.slice()), tags: L.lip.map(() => 'a') }, wedge: 'full', mat: 'alu', cut: null, x0: -5, x1: -4.25 });
  add({ id: 'fanCaseA', grp: 'gNacelle', part: 'inlet', loop: splitLoopX('fanCaseIn', -4.25, -3.9, .05, 1), wedge: 'inner', mat: 'ti', gas: 'liner', cut: 'cold', x0: -4.25, x1: -3.9 });
  add({ id: 'fanCaseB', grp: 'gNacelle', part: 'fan', loop: splitLoopX('fanCaseIn', -3.9, -1.9, .05, 1), wedge: 'inner', mat: 'ti', gas: 'liner', cut: 'cold', x0: -3.9, x1: -1.9, bypass: 1 });
  /* aft bypass wall: the inner skin of the thrust reverser, so it belongs to the nacelle cowls */
  add({ id: 'ductOuter', grp: 'gCowls', part: 'fan', loop: splitLoopX('fanCaseIn', -1.9, 0.6, .05, 1), wedge: 'inner', mat: 'ti', gas: 'liner', cut: 'cold', x0: -1.9, x1: 0.6, bypass: 1 });
  add({ id: 'fanCowl', grp: 'gCowls', part: 'fan', loop: offsetLoop(L.cowlOut, .035, -1), wedge: 'outer', mat: 'paint', cut: 'cold', x0: -4.25, x1: 0.6, bypass: 1 });
  [[-2.98, -0.15, 'compressor', 'cold'], [-0.15, 1.0, 'combustor', 'red'], [1.0, 2.7, 'turbine', 'red'], [2.7, 3.3, 'nozzle', 'red']].forEach(([a, b, p, c], i) =>
    add({ id: 'coreCowl' + i, grp: 'gCowls', part: p, loop: splitLoopX('coreCowlOut', a, b, .035, -1), wedge: 'outer', mat: 'paintSatin', cut: c, x0: a, x1: b, bypass: i === 0 ? 1 : 0 }));
  add({ id: 'boosterCase', grp: 'gBooster', part: 'compressor', loop: splitLoopX('coreOuter', -2.98, -1.90, .05, 1), wedge: 'inner', mat: 'ti', cut: 'cold', x0: -2.98, x1: -1.9 });
  add({ id: 'hpcCase', grp: 'gHPC', part: 'compressor', loop: splitLoopX('coreOuter', -1.90, -0.15, .05, 1), wedge: 'inner', mat: 'steel', cut: 'amber', x0: -1.9, x1: -0.15 });
  add({ id: 'combCaseOuter', grp: 'gComb', part: 'combustor', loop: splitLoopX('coreOuter', -0.15, 1.00, .05, 1), wedge: 'inner', mat: 'nickel', cut: 'red', x0: -0.15, x1: 1 });
  add({ id: 'combCaseInner', grp: 'gComb', part: 'combustor', loop: splitLoopX('coreInner', -0.15, 1.00, .04, -1), wedge: 'inner', mat: 'nickel', cut: 'red', x0: -0.15, x1: 1 });
  add({ id: 'linerOuter', grp: 'gComb', part: 'combustor', loop: offsetLoop(L.linerOuter, .022, 1), wedge: 'inner', mat: 'liner', cut: 'liner', x0: .14, x1: .98, liner: 1 });
  add({ id: 'linerInner', grp: 'gComb', part: 'combustor', loop: offsetLoop(L.linerInner, .022, -1), wedge: 'inner', mat: 'liner', cut: 'liner', x0: .14, x1: .98, liner: 1 });
  add({ id: 'linerDome', grp: 'gComb', part: 'combustor', loop: offsetLoop(L.linerDome, .022, 1), wedge: 'inner', mat: 'liner', cut: 'liner', x0: .118, x1: .14, liner: 1 });
  add({ id: 'turbCaseF', grp: 'gHPT', part: 'turbine', loop: splitLoopX('coreOuter', 1.00, 1.45, .05, 1), wedge: 'inner', mat: 'nickel', tint: 1, cut: 'red', x0: 1, x1: 1.45 });
  add({ id: 'turbCaseR', grp: 'gLPT', part: 'turbine', loop: splitLoopX('coreOuter', 1.45, 2.70, .05, 1), wedge: 'inner', mat: 'nickel', tint: 1, cut: 'red', x0: 1.45, x1: 2.7 });
  add({ id: 'coreNozzle', grp: 'gNozzle', part: 'nozzle', loop: splitLoopX('coreOuter', 2.70, 3.30, .035, 1), wedge: 'inner', mat: 'nickel', tint: 1, cut: 'red', x0: 2.7, x1: 3.3 });
  add({ id: 'plug', grp: 'gNozzle', part: 'nozzle', loop: axisLoop(L.plug), wedge: 'full', mat: 'nickel', tint: 1, cut: null, x0: 2.7, x1: 4.5 });
  add({ id: 'splitter', grp: 'gBooster', part: 'compressor', loop: bandLoop(sliceLine(L.coreOuter, -2.98, -2.60), sliceLine(L.coreCowlOut, -2.98, -2.60)), wedge: 'outer', mat: 'ti', cut: 'cold', x0: -2.98, x1: -2.6 });
  /* rotor bodies */
  add({ id: 'spinner', grp: 'gFan', part: 'fan', loop: axisLoop(L.spinner), wedge: 'full', mat: 'composite', cut: null, role: 'rotor', spool: 'LP', x0: -4.45, x1: -3.78 });
  add({ id: 'fanDisc', grp: 'gFan', part: 'fan', loop: { pts: [[-3.78, .11], [-3.25, .11], [-3.25, .70], [-3.78, .55]], tags: ['a', 'a', 'a', 'a'] }, wedge: 'full', mat: 'ti', cut: null, role: 'rotor', spool: 'LP', x0: -3.78, x1: -3.25 });
  add({ id: 'boosterDrum', grp: 'gBooster', part: 'compressor', loop: splitLoopX('coreInner', -2.90, -2.30, .05, -1), wedge: 'full', mat: 'ti', cut: null, role: 'rotor', spool: 'LP', x0: -2.9, x1: -2.3 });
  add({ id: 'boosterCone', grp: 'gBooster', part: 'compressor', loop: offsetLoop([[-2.30, .65], [-2.05, .11]], .03, 1), wedge: 'full', mat: 'ti', cut: null, role: 'rotor', spool: 'LP', x0: -2.3, x1: -2.05 });
  add({ id: 'hpcDrum', grp: 'gHPC', part: 'compressor', loop: splitLoopX('coreInner', -1.90, -0.15, .05, -1), wedge: 'full', mat: 'steel', cut: null, role: 'rotor', spool: 'HP', x0: -1.9, x1: -0.15 });
  ROWS.filter(r => r.hpc != null && r.rotor).forEach((r, i) => add({ id: 'hpcWeb' + i, grp: 'gHPC', part: 'compressor', loop: rectLoop(r.x - .015, r.x + .015, .20, radiusAt('coreInner', r.x) - .045), wedge: 'full', mat: 'steel', cut: null, role: 'rotor', spool: 'HP', x0: r.x - .015, x1: r.x + .015 }));
  [1.13, 1.33].forEach((c, i) => add({ id: 'hptDisc' + i, grp: 'gHPT', part: 'turbine', loop: { pts: [[c - .045, .24], [c + .045, .24], [c + .0175, .42], [c + .035, radiusAt('coreInner', c) - .012], [c - .035, radiusAt('coreInner', c) - .012], [c - .0175, .42]], tags: ['a', 'a', 'a', 'a', 'a', 'a'] }, wedge: 'full', mat: 'nickel', cut: null, role: 'rotor', spool: 'HP', x0: c - .045, x1: c + .045 }));
  add({ id: 'lptDrum', grp: 'gLPT', part: 'turbine', loop: splitLoopX('coreInner', 1.50, 2.60, .04, -1), wedge: 'full', mat: 'nickel', cut: null, role: 'rotor', spool: 'LP', x0: 1.5, x1: 2.6 });
  add({ id: 'lptCone', grp: 'gLPT', part: 'turbine', loop: offsetLoop([[1.60, radiusAt('coreInner', 1.60) - .06], [1.45, .11]], .03, 1), wedge: 'full', mat: 'nickel', cut: null, role: 'rotor', spool: 'LP', x0: 1.45, x1: 1.6 });
  const lp = PROFILE.lpShaft, hp = PROFILE.hpShaft;
  add({ id: 'lpShaft', grp: 'gShaft', part: 'shafts', loop: rectLoop(lp.x0, lp.x1, lp.rIn, lp.rOut), wedge: 'full', mat: 'steel', cut: null, role: 'rotor', spool: 'LP', x0: lp.x0, x1: lp.x1 });
  add({ id: 'hpShaft', grp: 'gShaft', part: 'shafts', loop: rectLoop(hp.x0, hp.x1, hp.rIn, hp.rOut), wedge: 'full', mat: 'steel', cut: null, role: 'rotor', spool: 'HP', x0: hp.x0, x1: hp.x1 });
  BEARINGS.forEach(([x, r, ty], i) => add({ id: 'race' + i, grp: 'gShaft', part: 'shafts', loop: rectLoop(x - (ty === 'roller' ? .024 : .015), x + (ty === 'roller' ? .024 : .015), r, r + .05), wedge: 'full', mat: 'bolt', cut: null, role: 'bearing', x0: x - .024, x1: x + .024 }));
  return S;
})();
const FLANGES = [[-1.90, 'gHPC', 'compressor'], [-0.15, 'gHPC', 'compressor'], [1.00, 'gComb', 'combustor'], [1.45, 'gHPT', 'turbine'], [2.70, 'gLPT', 'turbine']];
/* fully taken-apart offsets along the axis (k = 1); the 2D section and the course strip use these */
const EXPLODE = { gInlet: -4.1, gFan: -2.6, gNacelle: 0, gCtl: 0, gCowls: 0, gBooster: 2.4, gHPC: 3.4, gComb: 4.4, gHPT: 5.4, gLPT: 6.4, gNozzle: 7.5, gShaft: 0 };
const GROUPS = Object.keys(EXPLODE);
/* the teardown (B4): m = offset at k = .55, f at k = 1, w2 / w3 the phase windows in k */
const XOFF = {
  gInlet: { m: -1.5, f: -4.1, w2: [.18, .40], w3: [.55, .74] },
  gFan: { m: 0, f: -2.6, w2: null, w3: [.55, .78] },
  gNacelle: { m: 0, f: 0 }, gCtl: { m: 0, f: 0 }, gCowls: { m: 0, f: 0 },
  gBooster: { m: 0, f: 2.4, w2: null, w3: [.74, 1] },
  gHPC: { m: 1.4, f: 3.4, w2: [.30, .55], w3: [.70, .96] },
  gComb: { m: 1.4, f: 4.4, w2: [.30, .55], w3: [.66, .92] },
  gHPT: { m: 1.4, f: 5.4, w2: [.30, .55], w3: [.62, .88] },
  gLPT: { m: 2.6, f: 6.4, w2: [.24, .48], w3: [.58, .84] },
  gNozzle: { m: 3.8, f: 7.5, w2: [.18, .42], w3: [.55, .80] },
  gShaft: { m: 2.9, f: 5.6, w2: null, w3: [.60, .90] }
};
const XWIN = (k, a, b) => easeIO(clamp((k - a) / (b - a), 0, 1));
const CTL_POP = [0, -0.602, 0.669];
const SHAFT_HOME = { bench: [2.9, -3.1, 0], stack: [2.9, -1.5, 1.17] };
/* position [dx, dy, dz] and opacity of a group at teardown amount k (pure function of k and layout) */
function xOffset(g, k, orient) {
  const X = XOFF[g]; if (!X || k <= 0) return { p: [0, 0, 0], o: 1 };
  if (g === 'gShaft') {
    if (k < .30) return { p: [0, 0, 0], o: 1 - smooth(clamp((k - .18) / .10, 0, 1)) };
    const h = SHAFT_HOME[orient === 'stack' ? 'stack' : 'bench'];
    return { p: [h[0] + (X.f - X.m) * XWIN(k, ...X.w3), h[1], h[2]], o: smooth(clamp((k - .34) / .14, 0, 1)) };
  }
  if (g === 'gCtl') { const w = XWIN(k, .22, .40) * (orient === 'stack' ? .5 : 1); return { p: [0, CTL_POP[1] * w, CTL_POP[2] * w], o: 1 }; }
  if (g === 'gCowls') return { p: [0, 0, 0], o: 1 - XWIN(k, .02, .12) };
  const dx = (X.w2 ? X.m * XWIN(k, ...X.w2) : 0) + (X.w3 ? (X.f - X.m) * XWIN(k, ...X.w3) : 0);
  return { p: [dx, 0, 0], o: 1 };
}

/* ---------- 2D section ---------- */
const SVGNS = 'http://www.w3.org/2000/svg';
const f3 = v => (Math.round(v * 1000) / 1000);
const pathOf = (pts, close) => 'M' + pts.map(p => f3(p[0]) + ',' + f3(-p[1])).join('L') + (close ? 'Z' : '');
function sectionShapes() {
  const out = [];
  const push = (o) => out.push(o);
  SHELLS.forEach(s => {
    if (s.role === 'bearing') { push({ grp: s.grp, part: 'shafts', d: pathOf(s.loop.pts, 1), fill: '#b9bec5', x0: s.x0, x1: s.x1, cls: 'shaft' }); return; }
    let fill = s.cut ? (ENAMEL[s.cut] || '#7a3a22') : '#8d949c';
    if (s.mat === 'alu') fill = '#c9ced4';
    if (s.mat === 'composite') fill = '#3a4048';
    if (s.mat === 'liner') fill = '#ff7a2e';
    if (s.role === 'rotor') fill = s.mat === 'nickel' ? '#8a847e' : s.mat === 'steel' ? '#8b929a' : '#9aa1a9';
    if (s.id === 'plug') fill = '#8a7f74';
    push({ grp: s.grp, part: s.part, d: pathOf(s.loop.pts, 1), fill, x0: s.x0, x1: s.x1, cls: (s.role === 'rotor' ? 'rot ' : '') + (s.spool ? 'sp' + s.spool : '') + (s.liner ? ' liner' : '') + (s.part === 'shafts' ? ' shaft' : '') + (s.grp === 'gCowls' || s.role === 'static' ? ' stat' : '') });
  });
  ROWS.forEach(r => {
    const q = rowRadii(r), hw = r.chord * 0.5;
    const pts = r.rotor ? [[r.x - hw, q.hub], [r.x + hw, q.hub], [r.x + hw * .8, q.tip], [r.x - hw * .9, q.tip]] : [[r.x - hw * .8, q.hub], [r.x + hw * .8, q.hub], [r.x + hw, q.tip], [r.x - hw, q.tip]];
    const fill = r.fam === 'turbR' ? 'url(#RAMPROW' + (r.x < 1.4 ? 'H' : 'L') + ')' : r.rotor ? '#a9b4c0' : '#5f6b78';
    push({ grp: r.grp, part: r.part, d: pathOf(pts, 1), fill, x0: r.x - hw, x1: r.x + hw, cls: (r.rotor ? 'rot blade sp' + r.spool : 'stat blade'), row: r });
  });
  const o = ogvRadii();
  push({ grp: 'gNacelle', part: 'fan', d: pathOf([[OGV_X - .13, o.hub], [OGV_X + .13, o.hub], [OGV_X + .15, o.tip], [OGV_X - .15, o.tip]], 1), fill: '#5f6b78', x0: -2.55, x1: -2.25, cls: 'stat blade' });
  push({ grp: 'gFan', part: 'fan', d: 'M-3.73,-0.56Q-3.86,-1.15,-3.78,-1.50L-3.56,-1.985L-3.26,-1.985Q-3.36,-1.30,-3.29,-0.69Z', fill: '#aab3bd', x0: -3.85, x1: -3.25, cls: 'rot blade spLP fanb' });
  /* fuel nozzle in the section plane */
  push({ grp: 'gComb', part: 'combustor', d: pathOf([[0.085, 1.03], [0.115, 1.03], [0.175, 0.72], [0.145, 0.72]], 1), fill: '#b9bec5', x0: .08, x1: .18, cls: 'stat' });
  FLANGES.forEach(([x, g, p]) => { const r = radiusAt('coreOuter', x) + .05; push({ grp: g, part: p, d: pathOf([[x - .025, r], [x + .025, r], [x + .025, r + .03], [x - .025, r + .03]], 1), fill: '#7c838b', x0: x - .025, x1: x + .025, cls: 'stat' }); });
  return out;
}
let SHAPES = null;
function coreGradStops(th) {
  const xs = [-5.6, -3.8, -3.0, -1.6, -0.15, 0.2, 0.6, 1.0, 1.6, 2.7, 3.3, 5.4];
  return xs.map(x => [(x + 5.6) / 11, rampCSS(tOfT(coreTempAt(x, th)))]);
}
function bypassGradStops(th) { return [-5.6, -3.5, -3.2, 0.25, 0.6, 5.4].map(x => [(x + 5.6) / 11, rampCSS(tOfT(bypassTempAt(x, th)))]); }
const gradDef = (id, stops) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="-5.6" y1="0" x2="5.4" y2="0">${stops.map(([o, c]) => `<stop offset="${f3(o)}" stop-color="${c}"/>`).join('')}</linearGradient>`;

/* gas path polygons (upper half) */
function gasPaths() {
  const xs = []; for (let x = -5.0; x <= 0.6001; x += 0.1) xs.push(x);
  const byLo = xs.map(x => [x, x < -3.78 ? Math.max(radiusAt('spinner', x), 0) : x < -2.98 ? (x < -3.25 ? radiusAt('fanHub', x) : radiusAt('coreInner', x)) : radiusAt('coreCowlOut', x)]);
  const byHi = xs.map(x => [x, x < -4.25 ? radiusAt(L.lip.slice(0, 26).sort((a, b) => a[0] - b[0]), x) : radiusAt('fanCaseIn', x)]);
  const bypass = pathOf(byLo.concat(byHi.reverse()), 1);
  const cx = []; for (let x = -2.98; x <= 3.3001; x += 0.05) cx.push(x);
  const cLo = cx.map(x => [x, x <= 2.7 ? radiusAt('coreInner', x) : radiusAt('plug', x)]);
  const cHi = cx.map(x => [x, radiusAt('coreOuter', x)]);
  const core = pathOf(cLo.concat(cHi.reverse()), 1);
  return { bypass, core };
}
function flowPaths() {
  const out = [];
  [0.3, 0.7].forEach(f => { const pts = []; for (let x = -5.6; x <= 5.4; x += 0.1) pts.push([x, ribbonR(x, false, f)]); out.push({ d: pathOf(pts), core: 0 }); });
  [0.5].forEach(f => { const pts = []; for (let x = -5.6; x <= 5.4; x += 0.1) pts.push([x, ribbonR(x, true, f)]); out.push({ d: pathOf(pts), core: 1 }); });
  return out;
}
/* ribbon radius along x for a streamline at fraction f (§4.11) */
function ribbonR(x, core, f) {
  const lipIn = 1.84;
  if (!core) {
    if (x <= -4.25) { const s = 1 + 0.25 * smooth(clamp((-4.25 - x) / 2.15, 0, 1)); return lerp(0.97 * 0.6, lipIn, f) * s; }
    if (x < -2.98) { const lo = lerp(0.97 * 0.6, 0.97, smooth(clamp((x + 4.25) / 1.27, 0, 1))); return lerp(lo, radiusAt('fanCaseIn', x), f); }
    if (x <= 0.6) return lerp(radiusAt('coreCowlOut', x), radiusAt('fanCaseIn', x), f);
    return lerp(radiusAt('coreCowlOut', 0.6), radiusAt('fanCaseIn', 0.6), f) * (1 + 0.03 * (x - 0.6));
  }
  if (x <= -3.2) { const s = 1 + 0.25 * smooth(clamp((-3.2 - x) / 3.2, 0, 1)); return lerp(0.55, 0.95, f) * 0.62 * s; }
  if (x < -2.98) { const k = (x + 3.2) / 0.22; return lerp(lerp(0.55, 0.95, f) * 0.62, lerp(radiusAt('coreInner', x), radiusAt('coreOuter', x), f), smooth(k)); }
  if (x <= 2.7) return lerp(radiusAt('coreInner', x), radiusAt('coreOuter', x), f);
  if (x <= 3.3) return lerp(radiusAt('plug', x), radiusAt('coreOuter', x), f);
  return lerp(radiusAt('plug', x), 0.96, f) * (1 + 0.02 * (x - 3.3));
}

/* options: {pfx, mode:'stage'|'strip', hl:(shape)=>bool, th, exploded, heatFill} */
function sectionSVG(o) {
  SHAPES = SHAPES || sectionShapes();
  const p = o.pfx || 's', th = o.th == null ? 1 : o.th;
  const gas = gasPaths();
  let defs = `<defs>${gradDef(p + 'gc', coreGradStops(th))}${gradDef(p + 'gb', bypassGradStops(th))}
  <linearGradient id="${p}RAMPROWH" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${rampCSS(.62)}"/><stop offset="1" stop-color="${rampCSS(.8)}"/></linearGradient>
  <linearGradient id="${p}RAMPROWL" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#a9a29a"/><stop offset="1" stop-color="${rampCSS(.45)}"/></linearGradient>
  <radialGradient id="${p}lg" gradientUnits="userSpaceOnUse" cx="0.5" cy="-0.72" r="0.42"><stop offset="0" stop-color="#fff1d6"/><stop offset=".35" stop-color="#ff9a3c" stop-opacity=".9"/><stop offset="1" stop-color="#ff4f00" stop-opacity="0"/></radialGradient>
  <linearGradient id="${p}pc" gradientUnits="userSpaceOnUse" x1="3.3" y1="0" x2="8.5" y2="0"><stop offset="0" stop-color="#ff7a2e" stop-opacity=".5"/><stop offset="1" stop-color="#ff7a2e" stop-opacity="0"/></linearGradient>
  <linearGradient id="${p}pb" gradientUnits="userSpaceOnUse" x1="0.6" y1="0" x2="6" y2="0"><stop offset="0" stop-color="#3f9cff" stop-opacity=".35"/><stop offset="1" stop-color="#3f9cff" stop-opacity="0"/></linearGradient>
  ${o.mode === 'strip' ? `<filter id="${p}glow" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="0.06" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>` : ''}
  </defs>`;
  const fixUrl = s => s.replace(/url\(#RAMPROW/g, 'url(#' + p + 'RAMPROW');
  let body = '';
  if (o.mode !== 'strip') {
    body += `<g class="plume"><path d="M3.3,-0.96L8.5,-1.5L8.5,1.5L3.3,0.96Z" fill="url(#${p}pc)" class="pl-core"/><path d="M0.6,-1.80L6,-2.2L6,-1.6L0.6,-1.26Z M0.6,1.80L6,2.2L6,1.6L0.6,1.26Z" fill="url(#${p}pb)" class="pl-by"/></g>`;
    body += `<g class="gas"><path d="${gas.bypass}" fill="url(#${p}gb)"/><path d="${gas.core}" fill="url(#${p}gc)"/><g transform="scale(1,-1)"><path d="${gas.bypass}" fill="url(#${p}gb)"/><path d="${gas.core}" fill="url(#${p}gc)"/></g></g>`;
    body += `<g class="flow">${flowPaths().map(f => `<path d="${f.d}" class="fl ${f.core ? 'flc' : 'flb'}" stroke="url(#${p}${f.core ? 'gc' : 'gb'})"/><path d="${f.d}" transform="scale(1,-1)" class="fl ${f.core ? 'flc' : 'flb'}" stroke="url(#${p}${f.core ? 'gc' : 'gb'})"/>`).join('')}</g>`;
  } else if (o.heatFill) {
    body += `<g class="gas hot"><path d="${gas.bypass}" fill="url(#${p}gb)"/><path d="${gas.core}" fill="url(#${p}gc)"/><g transform="scale(1,-1)"><path d="${gas.bypass}" fill="url(#${p}gb)"/><path d="${gas.core}" fill="url(#${p}gc)"/></g></g>`;
  }
  GROUPS.forEach(g => {
    const sh = SHAPES.filter(s => s.grp === g);
    if (!sh.length) return;
    const dx = o.exploded ? EXPLODE[g] : 0;
    const inner = sh.map(s => {
      const hl = o.hl ? o.hl(s) : false;
      let fill = fixUrl(s.fill);
      if (o.mode === 'strip') fill = hl ? (o.hlFill ? o.hlFill(s) : fill) : 'none';
      return `<path d="${s.d}" fill="${fill}" class="sp p-${s.part} ${s.cls || ''}${hl ? ' hl' : ''}"${s.liner && o.mode !== 'strip' ? '' : ''}/>`;
    }).join('');
    body += `<g class="eg" data-g="${g}"${dx && o.mode === 'strip' ? ` transform="translate(${dx},0)"` : ''}><g id="${p}-${g}">${inner}</g><use href="#${p}-${g}" transform="scale(1,-1)"/>${g === 'gComb' && o.mode !== 'strip' ? `<g class="lglow"><ellipse cx="0.55" cy="-0.72" rx="0.42" ry="0.15" fill="url(#${p}lg)"/><ellipse cx="0.55" cy="0.72" rx="0.42" ry="0.15" fill="url(#${p}lg)"/></g>` : ''}</g>`;
  });
  /* FADEC on top of the fan case (upper half only, nacelle group) */
  const fr = radiusAt('fanCaseIn', -2.6) + .05;
  const fadecHl = o.hl && o.hl({ part: 'control', x0: -2.91, x1: -2.29 });
  body += `<g class="eg fadec" data-g="gCtl"><rect x="-2.91" y="${f3(-fr - .16)}" width=".62" height=".16" rx=".03" fill="${o.mode === 'strip' ? (fadecHl ? '#ff7a3d' : 'none') : '#2a3038'}" class="sp p-control${fadecHl ? ' hl' : ''}"/><circle cx="-2.5" cy="${f3(-fr - .08)}" r=".02" fill="#6cffb0" class="fstat"/></g>`;
  if (o.mode !== 'strip') body += `<g class="breath2d"><rect class="br-u" x="0" y="0" width=".05" height="0"/><rect class="br-l" x="0" y="0" width=".05" height="0"/><rect class="br-u2" x="0" y="0" width=".05" height="0"/><rect class="br-l2" x="0" y="0" width=".05" height="0"/></g>`;
  return defs + body;
}
/* hit areas for the 2D stage */
const HIT2D = { inlet: [[-5.05, -3.9, 0, 2.3]], fan: [[-3.9, -2.98, 0, 2.35], [-2.98, 0.6, 1.3, 2.35]], compressor: [[-2.98, -0.15, 0.22, 1.3]], combustor: [[-0.15, 1.0, 0.22, 1.3]], turbine: [[1.0, 2.7, 0.22, 1.35]], nozzle: [[2.7, 4.55, 0, 1.3]], shafts: [[-3.6, 2.62, 0, 0.22]], control: [[-2.95, -2.25, 2.0, 2.4]] };
