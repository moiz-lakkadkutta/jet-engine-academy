/* ================================================================
   03 geometry: the morph (profiles lerped index by index), smoothing,
   shells with fixed topology, blade rows, propulsor, poses, stations.
   Pure maths: runs without a WebGLRenderer.
   ================================================================ */
const LINES = ['lip', 'fanCaseIn', 'cowlOut', 'spinner', 'fanHub', 'coreCowlOut', 'coreOuter', 'coreInner', 'plug'];
const NPTS = {}; LINES.forEach(k => NPTS[k] = KEYS[0][k].length);
const CORNER_IDX = { coreOuter: [6, 7, 8, 9], coreInner: [7, 8, 9, 10] };
const LIP_ORDER = [5, 6, 7, 8, 9, 0, 1, 2, 3, 4];
let SEG = 4;
const STATICL = {
  linerOuter: [[0.14, 0.82], [0.22, 0.90], [0.75, 0.90], [0.98, 0.87]],
  linerInner: [[0.14, 0.62], [0.22, 0.54], [0.75, 0.54], [0.98, 0.63]],
  linerDome: [[0.14, 0.62], [0.14, 0.82]]
};
const KNAME = ['Turboshaft', 'Turboprop', 'Open fan', 'Geared fan', 'Turbofan', 'Low-bypass', 'Turbojet', 'Ramjet', 'Scramjet'];
const KSHORT = ['Shaft', 'Prop', 'Open fan', 'Geared', 'Turbofan', 'Low-bypass', 'Turbojet', 'Ramjet', 'Scramjet'];
const keyPair = s => { const i = Math.min(7, Math.floor(clamp(s, 0, 8))); return [i, clamp(s, 0, 8) - i]; };

/* ---------- the profile P (pre-allocated; updated in place) ---------- */
function newLine(n) { const a = new Array(n); for (let i = 0; i < n; i++) a[i] = [0, 0]; return a; }
const P = { s: -1, raw: {}, L: {} };
function allocP() {
  LINES.forEach(k => { P.raw[k] = newLine(NPTS[k]); P.L[k] = newLine((NPTS[k] - 1) * SEG + 1); });
  Object.keys(STATICL).forEach(k => { P.L[k] = newLine((STATICL[k].length - 1) * SEG + 1); smoothInto(STATICL[k], STATICL[k].length, null, P.L[k]); });
}
/* centripetal Catmull-Rom, SEG samples per segment, pieces split at corner indices */
function smoothInto(src, n, corners, out) {
  const cut = [0]; if (corners) corners.forEach(c => { if (c > 0 && c < n - 1) cut.push(c); }); cut.push(n - 1);
  let o = 0;
  for (let k = 0; k < cut.length - 1; k++) {
    const a = cut[k], b = cut[k + 1];
    for (let i = a; i < b; i++) {
      const p1 = src[i], p2 = src[i + 1];
      const p0x = i - 1 >= a ? src[i - 1][0] : 2 * p1[0] - p2[0], p0y = i - 1 >= a ? src[i - 1][1] : 2 * p1[1] - p2[1];
      const p3x = i + 2 <= b ? src[i + 2][0] : 2 * p2[0] - p1[0], p3y = i + 2 <= b ? src[i + 2][1] : 2 * p2[1] - p1[1];
      const t1 = Math.pow(Math.hypot(p1[0] - p0x, p1[1] - p0y) || 1e-6, .5), t2 = t1 + Math.pow(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) || 1e-6, .5), t3 = t2 + Math.pow(Math.hypot(p3x - p2[0], p3y - p2[1]) || 1e-6, .5);
      for (let s = 0; s < SEG; s++) {
        const t = t1 + (t2 - t1) * s / SEG;
        const a1x = ((t1 - t) * p0x + t * p1[0]) / t1, a1y = ((t1 - t) * p0y + t * p1[1]) / t1;
        const a2x = ((t2 - t) * p1[0] + (t - t1) * p2[0]) / (t2 - t1), a2y = ((t2 - t) * p1[1] + (t - t1) * p2[1]) / (t2 - t1);
        const a3x = ((t3 - t) * p2[0] + (t - t2) * p3x) / (t3 - t2), a3y = ((t3 - t) * p2[1] + (t - t2) * p3y) / (t3 - t2);
        const b1x = ((t2 - t) * a1x + t * a2x) / t2, b1y = ((t2 - t) * a1y + t * a2y) / t2;
        const b2x = ((t3 - t) * a2x + (t - t1) * a3x) / (t3 - t1), b2y = ((t3 - t) * a2y + (t - t1) * a3y) / (t3 - t1);
        const q = out[o++]; q[0] = ((t2 - t) * b1x + (t - t1) * b2x) / (t2 - t1); q[1] = Math.max(0, ((t2 - t) * b1y + (t - t1) * b2y) / (t2 - t1));
      }
    }
  }
  const q = out[o]; q[0] = src[n - 1][0]; q[1] = src[n - 1][1];
}
const LIPSRC = newLine(10);
allocP();
function profileAt(s) {
  s = clamp(s, 0, 8);
  if (Math.abs(s - P.s) < 1e-7) return P;
  const [i, t] = keyPair(s), A = KEYS[i], B = KEYS[i + 1];
  LINES.forEach(k => { const a = A[k], b = B[k], r = P.raw[k]; for (let j = 0; j < a.length; j++) { r[j][0] = a[j][0] + (b[j][0] - a[j][0]) * t; r[j][1] = a[j][1] + (b[j][1] - a[j][1]) * t; } });
  LINES.forEach(k => {
    if (k === 'lip') { for (let j = 0; j < 10; j++) { LIPSRC[j][0] = P.raw.lip[LIP_ORDER[j]][0]; LIPSRC[j][1] = P.raw.lip[LIP_ORDER[j]][1]; } smoothInto(LIPSRC, 10, null, P.L.lip); }
    else smoothInto(P.raw[k], NPTS[k], CORNER_IDX[k], P.L[k]);
  });
  P.s = s;
  return P;
}
function radiusAt(line, x) {
  if (typeof line === 'string') line = P.L[line];
  const n = line.length;
  if (x <= line[0][0]) return line[0][1];
  if (x >= line[n - 1][0]) return line[n - 1][1];
  let lo = 0, hi = n - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (line[m][0] <= x) lo = m; else hi = m; }
  const a = line[lo], b = line[hi], dx = b[0] - a[0];
  return dx < 1e-9 ? Math.max(a[1], b[1]) : a[1] + (b[1] - a[1]) * (x - a[0]) / dx;
}
const rawR = (k, x) => radiusAt(P.raw[k], x);
/* the inner wall of the core passage (centre body) at x */
function innerAt(x) {
  const L = P.L;
  if (x < L.spinner[0][0]) return 0;
  if (x <= L.spinner[L.spinner.length - 1][0]) return radiusAt(L.spinner, x);
  if (x <= L.fanHub[1][0]) return radiusAt(L.fanHub, x);
  if (x <= L.coreInner[L.coreInner.length - 1][0]) return radiusAt(L.coreInner, x);
  if (x <= L.plug[L.plug.length - 1][0]) return radiusAt(L.plug, x);
  return 0;
}
const hubR = x => x > P.L.plug[0][0] ? radiusAt('plug', x) : radiusAt('coreInner', x);

/* ---------- presence ---------- */
function presKeys(have, s) {
  let p = 0;
  for (let k = 0; k < 9; k++) if (have[k]) { const d = Math.abs(s - k); p = Math.max(p, d <= .15 ? 1 : 1 - clamp((d - .15) / .45, 0, 1)); }
  const [i] = keyPair(s); if (have[i] && have[i + 1]) p = 1;
  return p;
}
const KH = str => { const a = [0, 0, 0, 0, 0, 0, 0, 0, 0]; str.split(',').forEach(r => { const m = r.split('-').map(Number); for (let k = m[0]; k <= (m.length > 1 ? m[1] : m[0]); k++) a[k] = 1; }); return a; };
const nacelleFade = s => clamp((s - 2.4) / .45, 0, 1);
/* row presence: per-key table, smoothstepped */
function presRow(arr, s) { const [i, t] = keyPair(s); return lerp(arr[i], arr[i + 1], smooth(t)); }

/* ---------- materials as per-vertex properties ---------- */
const MP = {
  alu: ['#e8ebef', 1, .12], ti: ['#9aa1a9', 1, .40], steel: ['#7d858e', 1, .32], nickel: ['#7d7068', 1, .46], nickelT: ['#7d7068', 1, .44],
  paint: ['#ebe8e1', 0, .32], satin: ['#c9c5bc', .1, .45], linerGas: ['#4f5862', .2, .72], composite: ['#2a2e34', .2, .45], dark: ['#2b3036', .3, .5],
  cold: ['#2d6fbf', 0, .55], amber: ['#d39a2c', 0, .55], red: ['#c23a22', 0, .55], bolt: ['#c3c8cf', 1, .22], liner: ['#4a2d1f', .6, .55]
};
const PART_T = { intake: 15, propulsor: 40, compressor: 330, combustor: 1600, hpTurbine: 1250, lpTurbine: 800, nozzle: 600, shaftLP: 300, shaftCore: 500, bypassDuct: 40, afterburner: 1700, spike: 300, flameHolder: 1700, gearbox: 80, load: 40, control: 15 };

/* ---------- shell table (§5.5); index ranges are raw point indices ---------- */
const SHELLS = [];
(() => {
  const add = o => SHELLS.push(Object.assign({ spool: null, wedge: 'inner', pres: () => 1, heat: 300 }, o));
  const lipP = KH('3-8'), fanCaseP = KH('3-5'), fanCowlP = KH('3-4'), coreCowlP = KH('0-5');
  add({ id: 'lipRing', grp: 'gNacelle', part: 'intake', type: 'loop', line: 'lip', wedge: 'outer', a: 'alu', cut: 'cold', pres: s => Math.min(presKeys(lipP, s), nacelleFade(s)), heat: 15 });
  add({ id: 'fanCase', grp: 'gNacelle', part: 'bypassDuct', type: 'off', line: 'fanCaseIn', i0: 0, i1: 8, th: .05, side: 1, a: 'linerGas', b: 'ti', cut: 'cold', pres: s => s > 5.75 ? 0 : Math.min(presKeys(fanCaseP, s), nacelleFade(s)), heat: 40, cold: 1 });
  add({ id: 'fanCowl', grp: 'gCowls', part: 'bypassDuct', type: 'off', line: 'cowlOut', i0: 0, i1: 6, th: .035, side: -1, wedge: 'outer', a: 'paint', b: 'paint', cut: 'cold', pres: s => s > 4.3 ? 0 : Math.min(presKeys(fanCowlP, s), nacelleFade(s)), heat: 15, cold: 1 });
  add({ id: 'coreCowlF', grp: 'gCowls', part: 'compressor', type: 'off', line: 'coreCowlOut', i0: 0, i1: 5, th: .035, side: -1, wedge: 'outer', a: 'satin', b: 'satin', cut: 'cold', pres: s => s > 5.75 ? 0 : presKeys(coreCowlP, s), heat: 40, cold: 1 });
  add({ id: 'coreCowlR', grp: 'gCowls', part: 'combustor', type: 'off', line: 'coreCowlOut', i0: 5, i1: 11, th: .035, side: -1, wedge: 'outer', a: 'satin', b: 'satin', cut: 'red', pres: s => s > 5.75 ? 0 : presKeys(coreCowlP, s), heat: 120 });
  add({ id: 'splitterFill', grp: 'gBooster', part: 'compressor', type: 'band', line: 'coreOuter', lineB: 'coreCowlOut', i0: 0, i1: 2, wedge: 'outer', a: 'ti', b: 'ti', cut: 'cold', pres: s => s > 5.75 ? 0 : presKeys(coreCowlP, s), heat: 40 });
  add({ id: 'boosterCase', grp: 'gBooster', part: 'compressor', type: 'off', line: 'coreOuter', i0: 0, i1: 4, th: s => s > 7 ? lerp(.05, .04, s - 7) : .05, side: 1, a: 'ti', b: 'ti', cut: 'cold', heat: 150 });
  add({ id: 'hpcCase', grp: 'gHPC', part: 'compressor', type: 'off', line: 'coreOuter', i0: 4, i1: 6, th: .05, side: 1, a: 'steel', b: 'steel', cut: 'amber', heat: 450 });
  add({ id: 'combCaseOuter', grp: 'gComb', part: 'combustor', type: 'off', line: 'coreOuter', i0: 6, i1: 9, th: .05, side: 1, a: 'nickel', b: 'nickel', cut: 'red', heat: 900 });
  add({ id: 'combCaseInner', grp: 'gComb', part: 'combustor', type: 'off', line: 'coreInner', i0: 7, i1: 10, th: .04, side: -1, a: 'nickel', b: 'nickel', cut: 'red', heat: 900 });
  const linerP = KH('0-6');
  add({ id: 'linerOuter', grp: 'gComb', part: 'combustor', type: 'off', line: 'linerOuter', st: 1, i0: 0, i1: 3, th: .022, side: 1, a: 'liner', b: 'liner', cut: 'liner', pres: s => presKeys(linerP, s), heat: 1600, emis: 1 });
  add({ id: 'linerInner', grp: 'gComb', part: 'combustor', type: 'off', line: 'linerInner', st: 1, i0: 0, i1: 3, th: .022, side: -1, a: 'liner', b: 'liner', cut: 'liner', pres: s => presKeys(linerP, s), heat: 1600, emis: 1 });
  add({ id: 'linerDome', grp: 'gComb', part: 'combustor', type: 'off', line: 'linerDome', st: 1, i0: 0, i1: 1, th: .022, side: 1, a: 'liner', b: 'liner', cut: 'liner', pres: s => presKeys(linerP, s), heat: 1600, emis: 1 });
  add({ id: 'turbCaseF', grp: 'gHPT', part: 'hpTurbine', type: 'off', line: 'coreOuter', i0: 9, i1: 11, th: .05, side: 1, a: 'nickelT', b: 'nickelT', cut: 'red', heat: 1200, tint: 1 });
  add({ id: 'turbCaseR', grp: 'gLPT', part: 'lpTurbine', type: 'off', line: 'coreOuter', i0: 11, i1: 14, th: .05, side: 1, a: 'nickelT', b: 'nickelT', cut: 'red', heat: 800, tint: 1 });
  add({ id: 'coreNozzle', grp: 'gNozzle', part: 'nozzle', type: 'off', line: 'coreOuter', i0: 14, i1: 16, th: .035, side: 1, a: 'nickelT', b: 'nickelT', cut: 'red', heat: 600, tint: 1 });
  const plugP = KH('0-6,8');
  add({ id: 'plug', grp: 'gNozzle', part: 'nozzle', type: 'axis', line: 'plug', i0: 0, i1: 5, wedge: 'full', a: 'nickelT', pres: s => presKeys(plugP, s), heat: 600, tint: 1 });
  /* rotor and centre bodies */
  add({ id: 'spinner', grp: 'gFan', part: 'propulsor', type: 'axis', line: 'spinner', i0: 0, i1: 5, wedge: 'full', a: 'composite', spool: 'LP', heat: 15, spinner: 1 });
  add({ id: 'hub', grp: 'gFan', part: 'propulsor', type: 'band', line: 'fanHub', lineB: null, rB: .11, i0: 0, i1: 1, wedge: 'full', a: 'ti', b: 'ti', spool: 'LP', heat: 30 });
  add({ id: 'boosterDrum', grp: 'gBooster', part: 'compressor', type: 'off', line: 'coreInner', i0: 1, i1: 2, th: .05, side: -1, wedge: 'full', a: 'ti', b: 'ti', spool: 'LP', heat: 150 });
  add({ id: 'boosterNose', grp: 'gBooster', part: 'compressor', type: 'off', line: 'coreInner', i0: 0, i1: 1, th: .05, side: -1, wedge: 'full', a: 'ti', b: 'ti', spool: 'LP', heat: 60 });
  add({ id: 'hpcDrum', grp: 'gHPC', part: 'compressor', type: 'off', line: 'coreInner', i0: 2, i1: 7, th: .05, side: -1, wedge: 'full', a: 'steel', b: 'steel', spool: 'HP', heat: 400 });
  add({ id: 'turbDrum', grp: 'gHPT', part: 'hpTurbine', type: 'off', line: 'coreInner', i0: 10, i1: 12, th: .04, side: -1, wedge: 'full', a: 'nickel', b: 'nickel', spool: 'HP', heat: 1000 });
  add({ id: 'lptDrum', grp: 'gLPT', part: 'lpTurbine', type: 'off', line: 'coreInner', i0: 12, i1: 14, th: .04, side: -1, wedge: 'full', a: 'nickel', b: 'nickel', spool: 'LP', heat: 700 });
  const cbP = KH('7-8');
  add({ id: 'centreBody', grp: 'gComb', part: 'spike', type: 'axis', line: 'coreInner', i0: 0, i1: 14, wedge: 'inner', a: 'nickel', cut: 'red', pres: s => presKeys(cbP, s), heat: 500 });
  /* shafts (rect bands), morph with the key table of §5.8 */
  add({ id: 'lpShaft', grp: 'gShaft', part: 'shaftLP', type: 'rect', wedge: 'full', a: 'steel', b: 'steel', spool: 'LP', heat: 300,
        rect: s => [s < 1 ? lerp(-4.5, -3.6, clamp(s, 0, 1)) : -3.6, 2.62, .07, .11], pres: s => s <= 5 ? 1 : 1 - clamp((s - 5.4) / .45, 0, 1) });
  add({ id: 'lpFlange', grp: 'gShaft', part: 'shaftLP', type: 'rect', wedge: 'full', a: 'steel', b: 'steel', spool: 'LP', heat: 60,
        rect: s => [-4.5, -4.42, .07, .22], pres: s => 1 - clamp((s - .15) / .45, 0, 1) });
  add({ id: 'hpShaft', grp: 'gShaft', part: 'shaftCore', type: 'rect', wedge: 'full', a: 'steel', b: 'steel', spool: 'HP', heat: 500,
        rect: s => [s > 5 ? lerp(-1.9, -2.9, clamp(s - 5, 0, 1)) : -1.9, 1.40, .16, .20], pres: s => 1 - clamp((s - 6.15) / .45, 0, 1) });
})();
const SHELL = {}; SHELLS.forEach(s => SHELL[s.id] = s);
const lineOf = sh => sh.st ? P.L[sh.line] : P.L[sh.line];

/* write the 2D band (A, B) of a shell into scratch arrays; returns count n */
const SCR = { A: newLine(200), B: newLine(200), N: [] };
function bandOf(sh, s) {
  const A = SCR.A, B = SCR.B;
  if (sh.type === 'rect') {
    const [x0, x1, r0, r1] = sh.rect(s); const n = 2 * SEG + 1;
    for (let i = 0; i < n; i++) { const x = lerp(x0, x1, i / (n - 1)); A[i][0] = x; A[i][1] = r0; B[i][0] = x; B[i][1] = r1; }
    return n;
  }
  const L = lineOf(sh);
  if (sh.type === 'loop') { for (let i = 0; i < L.length; i++) { A[i][0] = L[i][0]; A[i][1] = L[i][1]; } return L.length; }
  const i0 = sh.i0 * SEG, i1 = sh.i1 * SEG, n = i1 - i0 + 1;
  for (let i = 0; i < n; i++) { A[i][0] = L[i0 + i][0]; A[i][1] = L[i0 + i][1]; }
  if (sh.type === 'loop') return L.length;
  if (sh.type === 'axis') { for (let i = 0; i < n; i++) { B[i][0] = A[i][0]; B[i][1] = 0; } return n; }
  if (sh.type === 'band') {
    if (sh.lineB) { const LB = P.L[sh.lineB]; for (let i = 0; i < n; i++) { B[i][0] = LB[i0 + i][0]; B[i][1] = LB[i0 + i][1]; } }
    else for (let i = 0; i < n; i++) { B[i][0] = A[i][0]; B[i][1] = sh.rB; }
    return n;
  }
  /* offset (miter-limited, as the tree's offsetLoop) */
  const th = (typeof sh.th === 'function' ? sh.th(s) : sh.th) * sh.side;
  for (let i = 0; i < n; i++) {
    const ia = Math.max(0, i - 1), ib = Math.min(n - 1, i + 1);
    let nx, nr;
    const sx = (j, k) => { const dx = A[k][0] - A[j][0], dr = A[k][1] - A[j][1], l = Math.hypot(dx, dr) || 1e-9; return [-dr / l, dx / l]; };
    if (i === 0) [nx, nr] = sx(0, 1); else if (i === n - 1) [nx, nr] = sx(n - 2, n - 1);
    else { const a = sx(ia, i), b = sx(i, ib); nx = a[0] + b[0]; nr = a[1] + b[1]; const l = Math.hypot(nx, nr) || 1e-9; nx /= l; nr /= l; const c = Math.max(.5, nx * b[0] + nr * b[1]); nx /= c; nr /= c; }
    B[i][0] = A[i][0] + nx * th; B[i][1] = Math.max(0, A[i][1] + nr * th);
  }
  return n;
}

/* ---------- blade rows (§5.6): the tree's ROWS plus this module's extras ---------- */
const FAM = {
  compR: { chord: [1, 1, 1], stagger: [30, 41, 52], camber: [30, 21, 12], tc: [.08, .06, .04] },
  compS: { chord: [1, 1, 1], stagger: [-22, -28, -34], camber: [34, 30, 26], tc: [.07, .065, .06] },
  turbR: { chord: [1, 1, 1], stagger: [-26, -35, -44], camber: [85, 72.5, 60], tc: [.18, .15, .12] },
  turbV: { chord: [1, 1, 1], stagger: [36, 38, 40], camber: [70, 66, 62], tc: [.16, .15, .14] },
  strut: { chord: [1, 1, 1], stagger: [0, 0, 0], camber: [0, 0, 0], tc: [.2, .2, .2] }
};
const RP = { booster: [1, 1, 1, 1, 1, 1, 1, 0, 0], lpt1: [1, 1, 1, 1, 1, 1, 1, 0, 0], lpt2: [1, 1, 1, 1, 1, 1, 0, 0, 0], lpt3: [0, 1, 1, 1, 1, 0, 0, 0, 0], lpt45: [0, 0, 0, 0, 1, 0, 0, 0, 0],
  ogv: [0, 0, 0, 1, 1, 1, 0, 0, 0], strut: [1, 1, 1, 1, 1, 1, 1, 0, 0], fan23: [0, 0, 0, 0, 0, 1, 0, 0, 0], ofv: [0, 0, 1, 0, 0, 0, 0, 0, 0], spike: [0, 0, 0, 0, 0, 0, 0, 1, 1] };
const ROWS = [];
(() => {
  const add = o => ROWS.push(Object.assign({ pres: 'booster' }, o));
  [-2.82, -2.62, -2.42].forEach((x, i) => add({ mesh: 'boostR', fam: 'compR', spool: 'LP', grp: 'gBooster', part: 'compressor', rotor: true, x, count: [58, 62, 66][i], chord: .085 }));
  [-2.72, -2.52, -2.32].forEach((x, i) => add({ mesh: 'boostS', fam: 'compS', grp: 'gBooster', part: 'compressor', x, count: [70, 74, 78][i], chord: .07 }));
  for (let i = 0; i < 9; i++) {
    const x = -1.82 + 0.185 * i;
    add({ mesh: 'hpcR', fam: 'compR', spool: 'HP', grp: 'gHPC', part: 'compressor', rotor: true, x, count: [28, 34, 40, 46, 52, 58, 64, 68, 72][i], chord: lerp(.085, .055, i / 8) });
    add({ mesh: 'hpcS', fam: 'compS', grp: 'gHPC', part: 'compressor', x: x + 0.0925, count: [36, 42, 48, 54, 60, 66, 72, 76, 80][i], chord: lerp(.065, .045, i / 8) });
  }
  [1.04, 1.24].forEach((x, i) => add({ mesh: 'hptV', fam: 'turbV', grp: 'gHPT', part: 'hpTurbine', x, count: [40, 44][i], chord: .1, hot: 1 }));
  [1.13, 1.33].forEach((x, i) => add({ mesh: 'hptR', fam: 'turbR', spool: 'HP', grp: 'gHPT', part: 'hpTurbine', rotor: true, x, count: [64, 68][i], chord: .085, hot: 1 }));
  const lp = ['lpt1', 'lpt2', 'lpt3', 'lpt45', 'lpt45'];
  for (let i = 0; i < 5; i++) add({ mesh: 'lptV', fam: 'turbV', grp: 'gLPT', part: 'lpTurbine', x: 1.55 + 0.225 * i, count: [70, 74, 78, 82, 86][i], chord: .105, pres: lp[i], stage: i });
  for (let i = 0; i < 5; i++) add({ mesh: 'lptR', fam: 'turbR', spool: 'LP', grp: 'gLPT', part: 'lpTurbine', rotor: true, x: 1.66 + 0.225 * i, count: [84, 88, 92, 96, 100][i], chord: .11, pres: lp[i], stage: i });
  add({ mesh: 'strut', fam: 'strut', grp: 'gNozzle', part: 'nozzle', x: 2.82, count: 12, chord: .22, pres: 'strut', strut: 1 });
  /* low-bypass fan stages 2 and 3 (§5.9) */
  [[-3.42, 34, .16], [-3.12, 40, .14]].forEach(([x, c, ch]) => add({ mesh: 'fan23R', fam: 'compR', spool: 'LP', grp: 'gFan', part: 'propulsor', rotor: true, x, count: c, chord: ch, pres: 'fan23', fanStage: 1 }));
  [[-3.58, 40, .13], [-3.27, 46, .13]].forEach(([x, c, ch]) => add({ mesh: 'fan23S', fam: 'compS', grp: 'gFan', part: 'propulsor', x, count: c, chord: ch, pres: 'fan23', fanStage: 1 }));
  add({ mesh: 'spikeS', fam: 'strut', grp: 'gRam', part: 'spike', x: -2.70, count: 4, chord: .5, pres: 'spike', spike: 1 });
})();
/* hub and tip of a row on the current profile */
function rowRadii(r, s) {
  if (r.fanStage) { const hub = r.x < P.L.fanHub[1][0] ? radiusAt('fanHub', r.x) : radiusAt('coreInner', r.x); const tip = radiusAt('fanCaseIn', r.x) - .012; return { hub: hub + (r.rotor ? -.005 : .012), tip: r.rotor ? tip : tip + .008 }; }
  if (r.spike) { const x = s != null ? lerp(-2.70, -0.60, clamp(s - 7, 0, 1)) : r.x; return { hub: innerAt(x) + .005, tip: radiusAt('coreOuter', x) - .002, x }; }
  if (r.strut) { const hub = r.x > P.L.plug[0][0] ? radiusAt('plug', r.x) : radiusAt('coreInner', r.x); return { hub: hub + .01, tip: radiusAt('coreOuter', r.x) - .005 }; }
  const hi = hubR(r.x), ho = radiusAt('coreOuter', r.x);
  if (r.rotor) return { hub: hi - .012, tip: ho - .012 };
  const c = r.chord / 2;
  return { hub: hi + .012, tip: Math.min(ho, radiusAt('coreOuter', r.x - c), radiusAt('coreOuter', r.x + c)) };
}
const OGV_X = -2.40;
const ogvRadii = () => ({ hub: radiusAt('coreCowlOut', OGV_X), tip: radiusAt('fanCaseIn', OGV_X) });
const WEDGE = { full: [0, 360], outer: [150, 360], inner: [105, 360] };
function staticPhis(count, low) { const out = [0]; for (let i = 0; i < count; i++) { const p = 360 * i / count; if (p >= 105 && p < 360 && (!low || i % 2 === 0)) out.push(p); } return out; }

/* ---------- the hero propulsor (§5.7) ---------- */
const HERO = {
  1: { n: 6, x: -4.30, hub: .50, tip: 4.00, chord: [.34, .40, .14], stag: [40, 58, 72], camb: [20, 10, 4], tc: [.12, .06, .03], sweep: .30, lean: .10, rate: .16 },
  2: { n: 12, x: -3.51, hub: .62, tip: 3.30, chord: [.42, .52, .26], stag: [32, 52, 66], camb: [26, 12, 4], tc: [.10, .05, .025], sweep: .35, lean: .20, rate: .28 },
  3: { n: 16, x: -3.51, hub: .52, tip: 2.265, chord: [.52, .68, .58], stag: [16, 40, 58], camb: [36, 15, 4], tc: [.10, .05, .025], sweep: .07, lean: .14, rate: .37 },
  4: { n: 18, x: -3.51, hub: .52, tip: 1.985, chord: [.46, .58, .50], stag: [18, 42, 60], camb: [38, 16, 4], tc: [.10, .05, .025], sweep: .05, lean: .12, rate: .55 },
  5: { n: 24, x: -3.74, hub: .44, tip: 1.105, chord: [.20, .22, .20], stag: [20, 36, 50], camb: [30, 16, 6], tc: [.09, .05, .03], sweep: .02, lean: .04, rate: .80 }
};
const HERO_OUT = { n: 0, x: 0, hub: 0, tip: 0, chord: [0, 0, 0], stag: [0, 0, 0], camb: [0, 0, 0], tc: [0, 0, 0], sweep: 0, lean: 0, rate: 0, scale: 1, comp: 0 };
function heroAt(s, M) {
  const H = HERO_OUT; s = clamp(s, 0, 8);
  let a, b, t, scale = 1;
  if (s <= 1) { a = HERO[1]; b = HERO[1]; t = 0; scale = s <= .15 ? 0 : s >= .5 ? 1 : (s - .15) / .35; }
  else if (s >= 5) { a = HERO[5]; b = HERO[5]; t = 0; scale = s >= 5.85 ? 0 : s <= 5.5 ? 1 : (5.85 - s) / .35; }
  else { const i = Math.floor(s); a = HERO[i]; b = HERO[i + 1]; t = s - i; }
  const L3 = (p, q, o) => { for (let k = 0; k < 3; k++) o[k] = lerp(p[k], q[k], t); };
  H.n = t < .5 ? a.n : b.n; H.x = lerp(a.x, b.x, t); H.hub = lerp(a.hub, b.hub, t); H.tip = lerp(a.tip, b.tip, t);
  L3(a.chord, b.chord, H.chord); L3(a.stag, b.stag, H.stag); L3(a.camb, b.camb, H.camb); L3(a.tc, b.tc, H.tc);
  H.sweep = lerp(a.sweep, b.sweep, t); H.lean = lerp(a.lean, b.lean, t); H.rate = lerp(a.rate, b.rate, t); H.scale = scale;
  H.comp = clamp(3 - s, 0, 1);
  const pitch = H.comp * -22 * clamp((M || 0) / .75, 0, 1);
  for (let k = 0; k < 3; k++) H.stag[k] += pitch;
  return H;
}

/* ---------- gearbox placement (§5.8) ---------- */
function gearAt(s) {
  const p = s >= 4 ? 0 : s >= 3 ? 1 - clamp((s - 3.6) / .4, 0, 1) : s >= 1 ? 1 : s >= .5 ? 1 : clamp((s - 0) / .5, 0, 1) * 0 + clamp((s - .0) / .5, 0, 1);
  const pres = s > 3 ? (s > 3.4 ? 1 - clamp((s - 3.4) / .4, 0, 1) : 1) : s < 1 ? clamp(s / .5, 0, 1) : 1;
  const t = clamp((3 - s) / 2, 0, 1);
  return { pres: s >= 3.8 ? 0 : pres, x0: lerp(-3.22, -3.95, t), x1: lerp(-2.98, -3.55, t), scale: lerp(1, 1.3, t), p };
}

/* ---------- bounds and poses (§5.12) ---------- */
const BOUNDS = [[-4.5, 3.8, 1.33], [-4.85, 4.5, 4.0], [-4.45, 4.5, 3.3], [-5.0, 4.5, 2.62], [-5.0, 4.5, 2.3], [-4.5, 3.95, 1.3], [-3.75, 3.3, 1.03], [-5.2, 3.9, 1.05], [-6.4, 5.0, 1.18]];
function boundsAt(s, o) {
  o = o || {}; const [i, t] = keyPair(s);
  const row = k => { const b = BOUNDS[k].slice(); if (k === 5) b[1] = 6.85; if (k === 0 && o.load) { b[0] = -6.9; if (o.load === 'rotor') b[2] = 3.3; } return b; };
  const a = row(i), b = row(i + 1);
  return { xmin: lerp(a[0], b[0], t), xmax: lerp(a[1], b[1], t), R: lerp(a[2], b[2], t) };
}
const POSES = {
  intake: { t: [-3.3, 0, 0], az: 58, el: 8, w: 3.2, h: 3.0 },
  compressor: { t: [-1.35, .5, 0], az: 14, el: 15, w: 4.6, h: 2.6 },
  combustor: { t: [.5, .5, 0], az: 10, el: 15, w: 3.9, h: 2.7 },
  turbine: { t: [1.9, .55, 0], az: -14, el: 14, w: 4.3, h: 2.8 },
  nozzle: { t: [2.9, 0, 0], az: -52, el: 9, w: 3.4, h: 3.0 },
  section: { t: [-.6, .55, 0], az: 4, el: 10, w: 10.6, h: 3.4 },
  shafts: { t: [-.5, 0, 0], az: 4, el: 16, w: 8.2, h: 3.2 },
  gear: { t: [-3.10, .10, 0], az: 28, el: 10, w: 1.9, h: 1.5 },
  spike: { t: [-4.2, 0, 0], az: 50, el: 8, w: 3.4, h: 2.8 },
  load: { t: [-4.6, .4, 0], az: 38, el: 12, w: 6.0, h: 4.2 },
  loadRotor: { t: [-4.6, .4, 0], az: 38, el: 12, w: 7.4, h: 6.2 },
  reheat: { t: [5.4, .25, 0], az: -12, el: 14, w: 8.6, h: 3.6 }
};
function wholePose(s, portrait, o) {
  const b = boundsAt(s, o), L = b.xmax - b.xmin, h = Math.max(5.2, 2.26 * b.R);
  if (portrait) return { t: [(b.xmin + b.xmax) / 2, 0, 0], az: 30, el: 10, w: .99 * L, h };
  return { t: [(b.xmin + b.xmax) / 2 + .2, 0, 0], az: s <= 2.5 ? 34 : 22, el: 12, w: 1.09 * L, h };
}
function explodedPose(s, portrait, o) {
  const b = boundsAt(s, o), off = explodeOffsets(s), ly = explodeLift(s);
  const x0 = b.xmin + Math.min(off.gFan, 0) - .2, x1 = b.xmax + (s > 4.6 && s < 5.6 ? off.gNoz2 : off.gNozzle) + .2, L = x1 - x0;
  const top = b.R * .95 + ly.gNacelle, bot = Math.min(-(b.R * .95), ly.gCowls - 1.3);
  const h = Math.max(5.2, (top - bot) * 1.12), t = [(x0 + x1) / 2, (top + bot) / 2, 0];
  const span = az => L * Math.cos(az * DEG) + 2 * Math.max(b.R, 1.2) * Math.sin(az * DEG);   /* projected width of the train seen from azimuth az */
  return portrait ? { t, az: 52, el: 10, w: span(52) * 1.04, h: h * 1.1 } : { t, az: 14, el: 12, w: span(14) * 1.02, h };
}

/* ---------- station anchors (§5.13) ---------- */
const ST_ORDER = ['0', '1', '2', '13', '25', '3', '4', '45', '5', '7', '8', '9', '18'];
const STX = {
  '0': [-5.3, 'x0', 'x0', 'x0', 'x0', -5.5, -4.8, -6.2, -7.4], '1': [-3.3, -3.3, -3.3, 'lip', 'lip', -4.5, -3.5, -3.34, -3.02], '2': [-3.05, -3.85, -3.85, -3.85, -3.85, -3.85, -3.05, -1.9, -1.9],
  '13': [null, null, null, -3.05, -3.05, -2.9, null, null, null], '25': [-1.95, -1.95, -1.95, -1.95, -1.95, -1.95, null, null, null], '3': [-.15, -.15, -.15, -.15, -.15, -.15, -.15, null, -.8],
  '4': [1, 1, 1, 1, 1, 1, 1, 2, 1.8], '45': [1.48, 1.48, 1.48, 1.48, 1.48, 1.48, null, null, null], '5': [2.7, 2.7, 2.7, 2.7, 2.7, 2.7, 2.7, null, null],
  '7': [null, null, null, null, null, 5.6, null, null, null], '8': [null, 3.28, 3.28, 3.28, 3.28, 6.25, 3.28, 2.95, null], '9': [3.3, 3.32, 3.32, 3.32, 3.32, 6.85, 3.32, 3.9, 3.2],
  '18': [null, null, null, .6, .6, null, null, null, null]
};
const ST_NAME = { '0': 'Free stream, far ahead', '1': 'Intake entry', '2': 'Compressor or fan face', '13': 'Fan exit, bypass side', '25': 'Between the compressors', '3': 'Compressor exit', '4': 'Combustor exit, turbine entry', '45': 'Between the turbines', '5': 'Turbine exit', '7': 'Afterburner exit, nozzle entry', '8': 'Nozzle throat', '9': 'Nozzle exit', '18': 'Bypass nozzle' };
function stXk(id, k) { const v = STX[id][k]; if (v === 'x0') return BOUNDS[k][0] - .55; if (v === 'lip') return KEYS[k].lip[0][0]; return v; }
function stationAnchors(s) {
  const [i, t] = keyPair(s), out = [];
  ST_ORDER.forEach(id => {
    const a = stXk(id, i), b = stXk(id, i + 1);
    let x;
    if (a != null && b != null) x = lerp(a, b, t);
    else if (a != null && t <= .15) x = a; else if (b != null && t >= .85) x = b; else return;
    let r;
    if (id === '13' || id === '18') r = (radiusAt('coreCowlOut', x) + radiusAt('fanCaseIn', x)) / 2;
    else if (id === '0') r = .85;
    else if (id === '1') r = s >= 2.5 && s < 6.5 ? Math.max(radiusAt('lip', x), .9) : .9;
    else if (s >= 4.6 && s <= 5.4 && (id === '7' || id === '8' || id === '9')) r = .55;
    else { const ri = innerAt(x), ro = radiusAt('coreOuter', x); r = x > P.L.coreOuter[P.L.coreOuter.length - 1][0] ? .45 : (ri + ro) / 2; }
    out.push({ id, x, r });
  });
  return out;
}
/* station values (§6.6) */
const STV = {
  fan: { '0': '15 °C, 1×', '1': '15 °C, 1×', '2': '15 °C, 1×', '13': '50 °C, 1.5×', '25': '105 °C, 2.2×', '3': '600 °C, 40×', '4': '1,600 °C, 38×', '45': '1,170 °C, 12×', '5': '650 °C, 1.4×', '8': '550 °C static at exit, 1×', '9': '550 °C static at exit, 1×', '18': '50 °C, 1.5× → 1× at exit' },
  shaft: { '5': '560 °C, 1.05×' },
  jet: { '0': '15 °C, 1×', '1': '15 °C, 1×', '2': '15 °C, 1×', '3': '600 °C, 40×', '4': '1,600 °C, 38×', '5': '1,090 °C, 9×', '8': '510 °C static at exit, 1×, leaving at about 1,000 m/s', '9': '510 °C static at exit, 1×, leaving at about 1,000 m/s' },
  low: { '0': '15 °C, 1×', '1': '15 °C, 1×', '2': '15 °C, 1×', '13': '155 °C, 3.5×', '25': '155 °C, 3.5×', '3': '600 °C, 40×', '4': '1,600 °C, 38×', '45': '1,170 °C, 12×', '5': '900 °C, 3.4×', '7': ['600 °C, 3.3×', '1,730 °C, 3.1×'], '8': ['280 °C static at exit', '1,100 °C static at exit'], '9': ['280 °C static at exit', '1,100 °C static at exit'] },
  ram: { '0': '−56 °C static; 390 °C total, 49× total', '1': '390 °C, about 38× (the intake\'s shocks lose about a fifth)', '2': '390 °C, about 38× (the intake\'s shocks lose about a fifth)', '4': '2,000 °C, about 36×', '8': 'about 750 °C static at exit, leaving at about 1,600 m/s', '9': 'about 750 °C static at exit, leaving at about 1,600 m/s' }
};
function stationValue(id, s, reheat) {
  const k = Math.round(s); let tb = k <= 4 ? 'fan' : k === 5 ? 'low' : k === 6 ? 'jet' : k === 7 ? 'ram' : null;
  if (!tb) return null;
  if (k <= 1 && id === '5') return STV.shaft['5'];
  let v = STV[tb][id]; if (v == null) return null;
  if (Array.isArray(v)) v = v[reheat ? 1 : 0];
  return v;
}
const parseTP = v => { const m = String(v).match(/(−?[\d,]+) °C(?:[^,]*?)(?:, (?:about )?([\d.]+)×)?/); return m ? { T: m[1], p: m[2] || null } : null; };
/* ---------- shock pattern (round 3, P2-4): one layout shared by 3D, ribbons and the 2D section ----------
   legs: [x0, r0, x1, r1, alpha, kind]; kind 'o' oblique (wall to wall), 'n' normal (terminal, K7 only).
   K7: the lip's reflected oblique shock, one more reflection, then the terminal normal shock that makes the flow subsonic.
   K8: a four-reflection zig-zag shock train in the isolator; the flow stays supersonic. */
const SHK = { key: null, v: null };
function shockLayout(s, M) {
  const key = s.toFixed(3) + '|' + M.toFixed(2) + '|' + P.s;
  if (SHK.key === key) return SHK.v;
  SHK.key = key; SHK.v = null;
  const ramP = presKeys(KH('7'), s), scrP = presKeys(KH('8'), s);
  if ((ramP < .3 && scrP < .3) || M < 1.1) return null;
  const co = P.L.coreOuter, tipX = P.L.spinner[0][0], xl = Math.max(P.L.lip[0][0], co[0][0]) + .02;
  const dlt = lerp(10.1, 6.1, clamp(s - 7, 0, 1)) * DEG, th = Math.asin(1 / M) + dlt;
  const out = x => radiusAt('coreOuter', x), inn = x => innerAt(x);
  const hit = (x0, r0, ang, down) => {
    const ta = Math.tan(ang);
    for (let x = x0 + .01; x < x0 + 3.5; x += .01) { const r = down ? r0 - (x - x0) * ta : r0 + (x - x0) * ta; if (down ? r <= inn(x) : r >= out(x)) return [x, down ? inn(x) : out(x)]; }
    return null;
  };
  const legs = [];
  if (ramP >= .3) {
    const a1 = clamp(th * 1.15, 22 * DEG, 40 * DEG);
    const p0 = [xl, out(xl)], p1 = hit(p0[0], p0[1], a1, true);
    if (p1) { legs.push([p0[0], p0[1], p1[0], p1[1], .8 * ramP, 'o']); const p2 = hit(p1[0], p1[1], a1 * .85, false); if (p2) { legs.push([p1[0], p1[1], p2[0], p2[1], .55 * ramP, 'o']); const xn = p2[0] + .3; legs.push([xn, inn(xn), xn, out(xn), ramP, 'n']); } }
  } else {
    const xe = -1.05, n = 5, g = out((xl + xe) / 2) - inn((xl + xe) / 2), ang = Math.atan(g / ((xe - xl) / n));
    let p = [xl, out(xl)];
    for (let i = 0; i < n; i++) { const q = hit(p[0], p[1], ang, i % 2 === 0); if (!q) break; legs.push([p[0], p[1], q[0], q[1], .9 * Math.pow(.82, i) * scrP, 'o']); p = q; }
  }
  SHK.v = { tipX, th, dlt, legs, ram: ramP >= .3 };
  return SHK.v;
}
