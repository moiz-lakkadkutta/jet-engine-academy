/* ================= stage: state, profile, 2D engine, chips, budget, desk ================= */
const RAMP = [[0, '#3f9cff'], [.15, '#8fd0ff'], [.37, '#ffd9a0'], [.60, '#ff9a3c'], [.82, '#ff4f00'], [1, '#fff1d6']].map(q => [q[0], [1, 3, 5].map(i => parseInt(q[1].substr(i, 2), 16))]);
function rampRGB(t) { t = clamp(t, 0, 1); for (let i = 1; i < RAMP.length; i++) if (t <= RAMP[i][0]) { const a = RAMP[i - 1], b = RAMP[i], k = (t - a[0]) / (b[0] - a[0]); return a[1].map((v, j) => v + (b[1][j] - v) * k); } return RAMP[RAMP.length - 1][1]; }
const tOfK = T => clamp((T - 273.15 - 15) / 1585, 0, 1);
const ramp = T => { const c = rampRGB(tOfK(T)); return `rgb(${c.map(Math.round).join(',')})`; };

/* ---------- engine state (single source of truth) ---------- */
const ST = {
  mode: 'design', preset: 'cfm', inp: null, mcRef: 0, fprAuto: false, autoCool: false,
  fly: { thr: 1, h: 10668, M: 0.8, dT: 0, rating: 'clb' }, flyT4max: null, frozen: null,
  d: null, od: null, cur: null, prof: null, ghost: null, heat: true, forces: false, scene: 'home', pins: [], hl: null, units: MC.units === 'C' ? 'C' : 'K',
  ctl: [], third: 0
};
function presetInp(k) { const i = CYC.preset(k); if (k === 'f135') { const F = CYC.autoFPR(i); i.FPR = Math.min(4.7, F || 4); i.LPR = i.FPR; i.fprAuto = false; } return i; }
function loadPreset(k, keepAuto) {
  ST.preset = k; ST.inp = presetInp(k); ST.mcRef = ST.inp.W / (1 + ST.inp.BPR);
  if (!keepAuto) ST.fprAuto = false;
  ST.ghost = null; recompute(true);
}
function autoCoolOf(T4) { const b = ST.inp && CYC.PRESETS[ST.preset] ? CYC.PRESETS[ST.preset].inp.cool : 0.03; return clamp(Math.max(b, 0.03 + 0.00022 * (T4 - 1300)), 0.03, 0.22); }
function designInputs() {
  const i = Object.assign({}, ST.inp);
  i.W = ST.mcRef * (1 + i.BPR);           /* hold the core the same size: a bigger fan means more total air */
  if (ST.autoCool) i.cool = autoCoolOf(i.T4);
  if (ST.fprAuto) { i.fprAuto = true; }
  if (ST.preset === 'f135') { i.LPR = null; i.F135 = true; }
  return i;
}
function computeDesign(i) {
  let d;
  if (i.fprAuto) { d = CYC.designAuto(Object.assign({}, i, { LPR: i.F135 ? null : (ST.lprAuto ? null : i.LPR) })); if (i.F135 && d.autoFPR) { const q = Object.assign({}, i, { FPR: Math.min(4.7, d.autoFPR), LPR: Math.min(4.7, d.autoFPR), fprAuto: false }); d = CYC.design(q); d.autoFPR = q.FPR; } }
  else d = CYC.design(i);
  return d;
}
let lastGoodD = null;
function recompute(geom) {
  const i = designInputs();
  ST.d = computeDesign(i);
  if (ST.fprAuto && ST.d.autoFPR) ST.inp.FPR = +ST.d.FPR.toFixed(3);
  if (!ST.d.bad || ST.d.bad === 'brake') lastGoodD = ST.d;
  if (ST.mode === 'fly' && ST.frozen) {
    flyT4();
    const T4 = ST.flyT4;
    ST.od = safe('offdesign', () => CYC.offDesign(ST.frozen, ST.fly.M, ST.fly.h, T4, { dT: ST.fly.dT, mod: ST.mod || null })) || { bad: 'core' };
    ST.cur = ST.od;
  } else ST.cur = ST.d;
  const geoD = ST.mode === 'fly' && ST.frozen ? ST.frozen : (ST.d.bad && ST.d.bad !== 'brake' ? (lastGoodD || ST.d) : ST.d);
  if (geoD && geoD.mc) ST.prof = profile(geoD);
  bus.emit('engine', { geom: geom });
}
function flyT4() {
  const f = ST.fly, d = ST.frozen;
  const key = [f.M, f.h, f.dT, f.rating].join('|');
  if (ST.flyKey !== key) { ST.flyKey = key; ST.flyT4max = f.rating === 'idle' ? CYC.T4lim(d, 'to') : CYC.rate(d, f.M, f.h, f.dT, f.rating); ST.flyIdle = 0.62 * CYC.T4lim(d, 'to'); }
  const mx = ST.flyT4max, idle = Math.min(ST.flyIdle, mx);
  ST.flyT4 = f.rating === 'idle' ? idle : idle + (mx - idle) * f.thr;
}
function setMode(m) {
  if (m === ST.mode) return;
  if (m === 'fly') { const d = ST.d.bad && ST.d.bad !== 'brake' ? lastGoodD : ST.d; if (!d) return; ST.frozen = d; ST.fly = { thr: 1, h: d.h, M: d.M, dT: d.dT || 0, rating: 'clb' }; ST.flyKey = null; }
  ST.mode = m; recompute(true); bus.emit('mode');
}
function setDesign(p) { Object.assign(ST.inp, p); if ('FPR' in p) ST.fprAuto = false; recompute(true); }
function setFly(p) { Object.assign(ST.fly, p); recompute(false); }

/* ---------- parametric profile from the cycle (spec 6.2) ---------- */
const MFP = (M, g) => M * Math.sqrt(g / CYC.K.R) * Math.pow(1 + (g - 1) / 2 * M * M, -(g + 1) / (2 * (g - 1)));
const UNIT = (() => { const d = CYC.design(CYC.preset('cfm')); const A25 = d.mc * Math.sqrt(d.T25) / (d.p25 * MFP(0.45, 1.4)); return Math.sqrt(A25 / (Math.PI * (1 - 0.36))); })();
function profile(d) {
  const U = UNIT, gg = d.gg || 1.333, mc = d.mc, mb = d.mb || 0, W = d.W, BPR = d.BPR, mixed = !!d.mixed;
  const area = (m, T, p, M, g) => m * Math.sqrt(T) / (p * MFP(M, g));
  const m4 = (d.m4 || 1) * mc, m45 = (d.m45 || 1) * mc;
  const A2 = area(W, d.T2, d.p2, 0.6, 1.4), Rf = Math.sqrt(A2 / (Math.PI * 0.91)) / U;
  const A25 = area(mc, d.T25, d.p25, 0.45, 1.4), r25t = Math.sqrt(A25 / (Math.PI * 0.64)) / U, r25h = 0.6 * r25t;
  const A3 = area(mc, d.T3, d.p3, 0.28, 1.4), r3t = r25t * 0.94, r3h = Math.sqrt(Math.max(r3t * r3t - A3 / Math.PI / (U * U), Math.pow(0.35 * r3t, 2)));
  const bladeMM = (r3t - r3h) * U * 1000;
  const A45 = area(m45, d.T45, d.p45 || d.p4 * 0.25, 0.40, gg), rm45 = r25t * 0.98, h45 = A45 / (2 * Math.PI * rm45 * U * U);
  const T5 = d.T5 || d.T45 * 0.7, p5 = d.p5 || d.p45 * 0.3;
  const A5 = area(m45, T5, p5, 0.45, gg), rm5 = r25t * clamp(1.0 + 0.035 * BPR, 1.0, 1.5), h5 = A5 / (2 * Math.PI * rm5 * U * U);
  const A4 = area(m4, d.T4, d.p4, 0.12, gg), rm4 = r25t * 0.92, h4 = clamp(A4 / (2 * Math.PI * rm4 * U * U), 0.08, 0.6);
  const HPR = d.OPR / d.LPR, LPR = d.LPR, FPR = d.FPR;
  const nH = clamp(Math.ceil(Math.log(Math.max(1.01, HPR)) / Math.log(1.33)), 3, 14);
  const nB = clamp(Math.ceil(Math.log(Math.max(1, LPR / Math.pow(FPR, 0.8))) / Math.log(1.25)), 0, 5);
  const nHT = HPR < 12 ? 1 : 2, geared = ST.preset === 'gtf' && Math.abs(BPR - 12.2) < 3;
  const nLT = geared ? 3 : clamp(Math.round(2 + BPR / 2.2), 2, 7);
  const rows = [], xs = {};
  const cf = clamp(0.30 * Rf, 0.5, 1.6);
  const xLip = -clamp(0.5 * Rf, 0.6, 2.2);
  rows.push({ k: 'fan', sp: 'LP', rot: 1, x0: 0, x1: cf, h0: 0.3 * Rf, h1: 0.32 * Rf, t0: Rf, t1: Rf * 0.99, n: clamp(Math.round(24 - BPR * 0.5), 18, 24) });
  if (mixed) rows[0].h0 = rows[0].h1 = 0.42 * Rf;
  let x = cf + clamp(0.16 * Rf, 0.25, 0.7);
  const xs0 = x, rSplit = Math.max(r25t * 1.18, rows[0].h1 + (Rf - rows[0].h1) * (mixed ? 0.62 : clamp(0.55 - BPR * 0.02, 0.25, 0.55)));
  /* booster: stages in the gooseneck from splitter radius to the HPC entry */
  const bL = 0.36, gooseL = 0.5;
  const xb0 = x + 0.08, xb1 = xb0 + nB * bL, x25 = xb1 + gooseL;
  const rIn0 = Math.max(rows[0].h1, rSplit * 0.62), coreT0 = rSplit * 0.98;
  for (let i = 0; i < nB; i++) { const a = xb0 + i * bL, t = (i + 0.5) / Math.max(1, nB + 1.4); const tt = lerp(coreT0, r25t * 1.06, t), hh = lerp(rIn0, r25h * 1.05, t); rows.push({ k: 'boost', sp: 'LP', rot: 1, x0: a, x1: a + bL * 0.42, h0: hh, h1: hh, t0: tt, t1: tt, n: 60 }); rows.push({ k: 'boostS', sp: 'S', rot: 0, x0: a + bL * 0.5, x1: a + bL * 0.9, h0: hh, h1: hh, t0: tt, t1: tt, n: 70 }); }
  /* HPC */
  const sL = 0.22, x3 = x25 + nH * sL;
  for (let i = 0; i < nH; i++) { const a = x25 + i * sL, t = (i + 0.25) / nH, t2 = (i + 0.75) / nH; rows.push({ k: 'hpc', sp: 'HP', rot: 1, x0: a, x1: a + sL * 0.45, h0: lerp(r25h, r3h, t), h1: lerp(r25h, r3h, t + 0.2 / nH), t0: lerp(r25t, r3t, t), t1: lerp(r25t, r3t, t + 0.2 / nH), n: 40 + i * 4 }); rows.push({ k: 'hpcS', sp: 'S', rot: 0, x0: a + sL * 0.52, x1: a + sL * 0.95, h0: lerp(r25h, r3h, t2), h1: lerp(r25h, r3h, t2), t0: lerp(r25t, r3t, t2), t1: lerp(r25t, r3t, t2), n: 60 + i * 4 }); }
  const xc0 = x3 + 0.25, xc1 = xc0 + 1.05, x4 = xc1;
  const rcm = rm4, rcIn = rcm - h4 * 1.6, rcOut = rcm + h4 * 1.6;
  /* HP turbine */
  const tL = 0.30; let xt = x4;
  const r4h = rcm - h4 / 2, r4t = rcm + h4 / 2, r45h = rm45 - h45 / 2, r45t = rm45 + h45 / 2;
  for (let i = 0; i < nHT; i++) { const t = (i + 0.5) / nHT; const hh = lerp(r4h, r45h, t), tt = lerp(r4t, r45t, t); rows.push({ k: 'ngv', sp: 'S', rot: 0, hot: 1, x0: xt, x1: xt + tL * 0.42, h0: hh, h1: hh, t0: tt, t1: tt, n: 40 }); rows.push({ k: 'hpt', sp: 'HP', rot: 1, hot: 1, x0: xt + tL * 0.5, x1: xt + tL * 0.92, h0: hh, h1: hh, t0: tt, t1: tt, n: 70 }); xt += tL; }
  const x45 = xt + 0.08, xl0 = x45 + 0.28, lL = 0.34;
  const r5h = rm5 - h5 / 2, r5t = rm5 + h5 / 2;
  for (let i = 0; i < nLT; i++) { const a = xl0 + i * lL, t = (i + 0.5) / nLT; const hh = lerp(r45h, r5h, t), tt = lerp(r45t, r5t, t); rows.push({ k: 'lptS', sp: 'S', rot: 0, hot: 1, x0: a, x1: a + lL * 0.42, h0: hh, h1: hh, t0: tt, t1: tt, n: 80 }); rows.push({ k: 'lpt', sp: 'LP', rot: 1, hot: 1, x0: a + lL * 0.5, x1: a + lL * 0.92, h0: hh, h1: hh, t0: tt, t1: tt, n: 90 }); }
  const x5 = xl0 + nLT * lL;
  /* nozzles */
  const A9 = d.A9 / (U * U), A19 = (d.A19 || 0) / (U * U);
  const xPlug = x5 + 0.7, rPlug0 = r5h * 0.9;
  let x9, r9o, r9i, xEnd;
  if (!mixed) {
    x9 = x5 + 0.75; r9i = rPlug0 * 0.62; r9o = Math.sqrt(r9i * r9i + A9 / Math.PI); xEnd = x9 + 1.0 + rPlug0 * 0.8;
  } else { x9 = x5 + 1.9; r9i = 0; r9o = Math.sqrt(A9 / Math.PI); xEnd = x9; }
  const coreCasOut = Math.max(r5t, r25t * 1.05, rcOut) ;
  const Lcore = x9 - xLip;
  let x19 = mixed ? x9 : Math.max(xLip + 0.55 * (xEnd - xLip), xs0 + 1.3);
  /* core cowl outer line (bypass inner wall) */
  const cowl = (xx) => { /* radius of core cowl at x */
    if (xx <= xs0) return rSplit;
    const peak = Math.max(coreCasOut * 1.12 + 0.12, rSplit * 1.02);
    const xP = lerp(x25, x3, 0.6);
    if (xx <= xP) return lerp(rSplit, peak, Math.sin(Math.PI / 2 * (xx - xs0) / (xP - xs0)));
    if (mixed) return lerp(peak, r5t * 1.05, clamp((xx - xP) / (x5 - xP), 0, 1));
    const end = r9o + 0.05; return lerp(peak, end, Math.pow(clamp((xx - xP) / (x9 - xP), 0, 1), 1.3));
  };
  const rc19 = cowl(x19);
  const r19o = mixed ? 0 : Math.sqrt(rc19 * rc19 + A19 / Math.PI);
  const nacMax = Math.max(Rf * 1.12, r19o * 1.08, 0.5);
  const nacIn = (xx) => { if (xx <= 0) return lerp(Rf * 0.95, Rf, clamp((xx - xLip) / -xLip, 0, 1)); if (xx <= xs0 + 0.6) return Rf * 1.0 - 0.0 * xx; if (mixed) return Math.max(cowl(xx) + 0.25, lerp(Rf, r9o * 1.02, clamp((xx - xs0 - 0.6) / (x9 - xs0 - 0.6), 0, 1))); const t = clamp((xx - xs0 - 0.6) / (x19 - xs0 - 0.6), 0, 1); return Math.max(cowl(xx) + 0.04, lerp(Rf, r19o, t * t * (3 - 2 * t))); };
  const nacOut = (xx) => { const t = clamp((xx - xLip) / ((mixed ? x9 : x19) - xLip), 0, 1); const lip = Rf * 1.0 + (nacMax - Rf) * Math.sqrt(clamp((xx - xLip) / (0.6 * -xLip + 0.3), 0, 1)); return t < 0.45 ? lip : lerp(nacMax, (mixed ? r9o : r19o) + 0.03, Math.pow((t - 0.45) / 0.55, 1.6)); };
  /* hub / inner gas-path line */
  const hubPts = [[xLip * 0.5, 0], [-0.1 * Rf, rows[0].h0 * 0.75], [0, rows[0].h0], [cf, rows[0].h1], [xs0, Math.max(rows[0].h1, rIn0 * 0.95)]];
  if (nB) hubPts.push([xb0, rIn0]), hubPts.push([xb1, lerp(rIn0, r25h, 0.7)]);
  hubPts.push([x25, r25h], [x3, r3h], [xc0, rcIn], [xc1, rcIn + h4 * 0.6], [x4, r4h], [x45, r45h], [x5, r5h]);
  if (!mixed) hubPts.push([xPlug, rPlug0], [x9, r9i], [xEnd, 0]); else hubPts.push([x5 + 0.8, r5h * 0.5], [x5 + 1.3, 0]);
  /* casing / outer core gas path line */
  const casPts = [[xs0, coreT0]];
  if (nB) casPts.push([xb0, coreT0 * 0.99], [xb1, lerp(coreT0, r25t, 0.7)]);
  casPts.push([x25, r25t], [x3, r3t], [xc0, rcOut], [xc1, rcOut - h4 * 0.6], [x4, r4t], [x45, r45t], [x5, r5t]);
  if (!mixed) casPts.push([x9, r9o]); else casPts.push([x5 + 0.25, r5t * 1.02]);
  const samp = (fn, a, b, n) => { const o = []; for (let i = 0; i <= n; i++) { const xx = a + (b - a) * i / n; o.push([xx, fn(xx)]); } return o; };
  const cowlPts = samp(cowl, xs0, mixed ? x5 + 0.25 : x9, 28);
  cowlPts.unshift([xs0 - 0.02, rSplit]);
  const nacInPts = samp(nacIn, xLip, mixed ? x9 : x19, 40), nacOutPts = samp(nacOut, xLip, mixed ? x9 : x19, 40);
  const mid = (a, b) => (a + b) / 2;
  const st = {
    0: [xLip - 0.95 * Rf - 0.35, Rf * 0.55], 2: [-0.08, Rf * 0.72], 13: [xs0 + 0.25, mid(cowl(xs0 + 0.25), nacIn(xs0 + 0.25))],
    25: [x25, mid(r25h, r25t)], 3: [x3, mid(r3h, r3t)], 4: [x4, rcm], 45: [x45, rm45], 5: [x5, rm5], 9: [x9 + 0.02, mixed ? r9o * 0.6 : mid(r9i, r9o)], 19: [x19 + 0.02, mixed ? r9o : mid(rc19, r19o)]
  };
  if (mixed) st[19] = [x5 + 0.6, mid(cowl(x5), nacIn(x5 + 0.6))];
  return { U, Rf, rows, hubPts, casPts, cowlPts, nacInPts, nacOutPts, cowl, nacIn, nacOut, xLip, xs0, rSplit, x25, x3, x4, x45, x5, x9, x19, xEnd: mixed ? x9 : xEnd, xc0, xc1, rcIn, rcOut, rcm, h4, r9o, r9i, r19o, rc19, nacMax, st, nH, nB, nHT, nLT, bladeMM, mixed, geared, r25t, r5t, cf, Dfan: 2 * Rf * U };
}

/* ---------- stage geometry: where the engine sits on screen ---------- */
const SCENES = {
  hero: { box: 'full', chips: [], az: 35, el: 12 }, home: { box: 'full', chips: [2, 3, 4, 9, 19], az: 35, el: 12, quiet: 1 },
  thrust: { box: 'wide', chips: [0, 19, 9], forces: 1, tube: 1, az: 88, el: 6 }, cycle: { box: 'full', chips: [0, 2, 13, 25, 3, 4, 45, 5, 9, 19], az: 85, el: 6 },
  budget: { box: 'full', chips: [19, 9], az: 145, el: 14 }, design: { box: 'full', chips: [2, 13, 25, 3, 4, 45, 5, 9, 19], ghost: 1, az: 32, el: 14 },
  matching: { box: 'core', chips: [25, 3, 4, 45, 5], throats: 1, az: 80, el: 8 }, flight: { box: 'flight', chips: [0, 2], ribbon: 1, az: 40, el: 10 },
  adaptive: { box: 'full', chips: [13, 4, 9], third: 1, az: 85, el: 8 }
};
function sceneBox(p, sc) {
  const R = p.nacMax * (LAY.short ? 1.0 : 1.08);
  switch (SCENES[sc] ? SCENES[sc].box : 'full') {
    /* thrust: room ahead for station 0 and behind for the jets; the force arrows get their own strip under the engine (computeSafe) */
    case 'wide': { if (LAY.cls === 'phone') return [p.xLip - 0.8 * p.Rf, p.xEnd + 2.2, -R, R]; return [p.st[0][0] - 0.45, p.xEnd + 2.0, -R, R]; }
    case 'flight': return [p.st[0][0] - 0.45, p.xEnd + 1.4, -R, R];
    case 'jets': return [p.x19 - 2.2, p.xEnd + 7, -R * 0.95, R * 0.95];
    case 'core': return [p.xLip - 0.4, p.xEnd + 1.6, -R, R];
    case 'small': return [p.xLip - 0.4, p.xEnd + 1.2 + (p.xEnd - p.xLip) * 1.1, -R * 1.25, R * 1.25];
    default: return [p.xLip - (LAY.short ? 0.2 : 0.4), p.xEnd + (LAY.short ? 0.7 : 1.8), -R, R];
  }
}
let SAFE = { x: 0, y: 0, w: 100, h: 100 }, MAPX = { s: 1, ox: 0, oy: 0 }, FIXEDBOX = null;
function computeSafe() {
  const a = $('#app'), sr = stageRect(), lab = a.classList.contains('lab'), hero = a.classList.contains('hero');
  let top = LAY.cls === 'phone' ? 108 : 58, bot = 16, left = LAY.cls === 'phone' ? 10 : 16, right = LAY.cls === 'phone' ? 10 : 70;
  if (!hero && LAY.cls === 'wide' && !lab && !LAY.short) top += 58;
  if (!hero && !lab && LAY.short) top += 34;
  if (LAY.short) { left = 12; right = 64; }
  if (!hero && LAY.cls === 'pane' && !LAY.short) top += 40;
  if (!hero && !lab && LAY.cls !== 'phone' && a.classList.contains('flat')) top += 22;
  const scn = SCENES[ST.scene] || {};
  if (hero) { top = 150; const h2 = $('#hl2'); if (h2 && h2.offsetHeight && !LAY.short) { const r2 = h2.getBoundingClientRect(), st = $('#stage').getBoundingClientRect(); if (r2.bottom > st.top) top = Math.max(top, Math.round(r2.bottom - st.top + 12)); } const hd = $('#heroDock'); bot = (hd && hd.offsetHeight ? hd.offsetHeight : 170) + 40; right = 16;
    if (hd && hd.offsetHeight) { const hr = hd.getBoundingClientRect(), st = $('#stage').getBoundingClientRect(); bot = Math.max(60, Math.round(st.bottom - hr.top + 12)); }
    if (LAY.short) { top = 58; left = Math.min(260, sr.w * 0.3) + 28; bot = (hd && hd.offsetHeight ? hd.offsetHeight : 90) + 22; } }
  else if (lab) {
    if (LAY.cls === 'wide') { right = sr.w / 2 + 16; const b = $('#budget'); bot = (b.offsetHeight || 60) + 28; }
    else { const pTop = LAY.cls === 'phone' ? sr.h * 0.38 : sr.h * 0.40; bot = sr.h - pTop + 6; right = 60; }
  } else {
    const b = $('#budget'), dk = $('#desk');
    bot = Math.max(b.getBoundingClientRect().top ? (sr.h - Math.min(b.offsetTop, dk.offsetHeight ? dk.offsetTop : 1e9)) : 120, 60) + 6;
  }
  if (!hero && !lab && LAY.cls !== 'wide') bot = Math.max(bot, 26);        /* the sheet overlaps the band's last 20 px */
  if (!hero && !lab && LAY.cls !== 'phone' && (ST.forces || scn.forces) && !(typeof EXPL3 !== 'undefined' && EXPL3.on)) { if (forceSide()) right += 206; else if (!forceText()) bot += 112; }   /* strip for the force arrows */
  if (!hero && !lab && LAY.cls !== 'phone' && scn.ribbon) right += LAY.short ? 30 : 104;     /* strip for the altitude ribbon */
  SAFE = { x: left, y: top, w: Math.max(60, sr.w - left - right), h: Math.max(50, sr.h - top - bot) };
  return SAFE;
}
function fitBox(box) {
  const bw = box[1] - box[0], bh = box[3] - box[2];
  let s = Math.min(SAFE.w / bw, SAFE.h / bh);
  const sc = SCENES[ST.scene] || {};
  const cx = SAFE.x + SAFE.w / 2, cy = SAFE.y + SAFE.h / 2;
  MAPX = { s, ox: cx - (box[0] + bw / 2) * s, oy: cy + (box[2] + bh / 2) * s };
  return MAPX;
}
const toPx = (x, r) => [MAPX.ox + x * MAPX.s, MAPX.oy - r * MAPX.s];

/* ---------- per-station values for chips, particles, T-s ---------- */
const ST_MACH = { 2: 0.60, 13: 0.45, 25: 0.45, 3: 0.28, 4: 0.12, 45: 0.40, 5: 0.45 };
function stationVals(o) {
  const K = CYC.K, g = (s) => (s >= 4 && s <= 9) ? (o.gg || K.GG) : K.GA;
  const V = (s, Tt) => { const M = ST_MACH[s], gm = g(s); const Ts = Tt / (1 + (gm - 1) / 2 * M * M); return M * Math.sqrt(gm * K.R * Ts); };
  const S = {
    0: { T: o.T0, p: o.p0, V: o.V0, st: 1 }, 2: { T: o.T2, p: o.p2, V: V(2, o.T2) }, 13: { T: o.T13, p: o.p13, V: V(13, o.T13) }, 25: { T: o.T25, p: o.p25, V: V(25, o.T25) },
    3: { T: o.T3, p: o.p3, V: V(3, o.T3) }, 4: { T: o.T4, p: o.p4, V: V(4, o.T4) }, 45: { T: o.T45, p: o.p45, V: V(45, o.T45) }, 5: { T: o.T5, p: o.p5, V: V(5, o.T5) },
    9: { T: o.T9, p: o.p9, V: o.V9, st: 1 }, 19: { T: o.T19, p: o.p19, V: o.V19, st: 1 }
  };
  return S;
}
const STNAME = { 0: 'Free stream, far ahead', 2: 'Fan face', 13: 'Fan exit, bypass side', 25: 'Core compressor entry (21 to 25)', 3: 'HP compressor exit', 4: 'Combustor exit, turbine entry', 45: 'Between HP and LP turbines (EGT here)', 5: 'LP turbine exit', 9: 'Core nozzle exit', 19: 'Bypass nozzle exit' };
function tStr(T) { return ST.units === 'C' ? fmt(T - 273.15) + ' °C' : fmt(T) + ' K'; }
function plainLine(s, v, o) {
  const C = v.T - 273.15, bar = v.p / 1e5;
  switch (+s) {
    case 0: return `Still air, ${fmt(v.T - 273.15)} °C and ${fmt(bar, 2)} bar. The engine meets it at ${fmt(v.V)} m/s.`;
    case 2: return `Air arriving at the fan. Ram has already squeezed it a little: ${fmt(o.p2 / o.p0, 2)} times ambient pressure.`;
    case 13: return `The fan has given the bypass air a gentle push: ${fmt(o.FPR || o.p13 / o.p2, 2)} times the pressure, only ${fmt(o.T13 - o.T2)} K warmer.`;
    case 25: return 'Air entering the core compressor after the fan root and booster.';
    case 3: return `Station 3: the air is now ${fmt(o.p3 / o.p0)} times ambient pressure and about ${fmt(C)} °C, ${C > 327 ? 'hot enough to melt lead, ' : ''}before any fuel is burned.`;
    case 4: return `The hottest place in the engine: about ${fmt(C)} °C, ${C > 1400 ? 'hotter than the melting point of the blades it meets' : 'close to the limit of the metal'}. Cooling air keeps them alive.`;
    case 45: return `The HP turbine has taken enough work to drive the core compressor. This is where we read EGT: about ${fmt(C)} °C.`;
    case 5: return `The LP turbine has paid for the fan. What is left becomes the core jet.`;
    case 9: return `The core jet leaves at ${fmt(v.V)} m/s${o.ch9 ? ', choked: Mach 1 at the exit, still above ambient pressure' : ''}.`;
    case 19: return `The bypass jet leaves at ${fmt(v.V)} m/s${o.ch19 ? ', choked at the exit' : ''}, only a little faster than flight speed: little energy wasted.`;
  }
  return '';
}

/* ---------- 2D engine (SEC2D) ---------- */
const SEC = { flows: [], blades: [], t0: 0 };
function polyD(pts, close) { return pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(3) + ' ' + (-p[1]).toFixed(3)).join('') + (close ? 'Z' : ''); }
function bandD(upper, lower) { return polyD(upper.concat(lower.slice().reverse()), true); }
function mirror(pts) { return pts.map(p => [p[0], -p[1]]); }
function drawSection(svg, o, p, opts) {
  opts = opts || {};
  const S = stationVals(o), heat = opts.heat != null ? opts.heat : ST.heat, scn = opts.scene || ST.scene, sc = SCENES[scn] || {};
  const box = opts.box || sceneBox(p, scn);
  let vb;
  if (opts.fit) vb = [box[0], -box[3], box[1] - box[0], box[3] - box[2]];
  else { const w = svg.clientWidth || LAY.W, h = svg.clientHeight || LAY.H; vb = [-MAPX.ox / MAPX.s, -MAPX.oy / MAPX.s, w / MAPX.s, h / MAPX.s]; }
  svg.setAttribute('viewBox', vb.map(v => v.toFixed(3)).join(' '));
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  const id = opts.id || 'm', ns = 'vector-effect="non-scaling-stroke"', th = !!opts.thumb;
  const xR = box[1] - 0.1;
  const gx = [p.xs0, p.x25, p.x3, p.xc0 + 0.5, p.x4, p.x45, p.x5, p.x9 + 0.1];
  const gT = [S[2].T, S[25].T, S[3].T, (S[3].T + S[4].T) / 2, S[4].T, S[45].T, S[5].T, S[9].T];
  const x0 = p.xs0, x1 = p.x9 + 0.1;
  const coreCol = T => heat ? ramp(T) : '#8b97ab';
  const stops = gx.map((x, i) => `<stop offset="${clamp((x - x0) / (x1 - x0), 0, 1).toFixed(3)}" stop-color="${coreCol(gT[i])}"/>`).join('');
  const jetL9 = Math.min(clamp(((o.Veff9 || o.V9 || 0) - (o.V0 || 0)) / 60, 0.3, 14), opts.fit ? 14 : Math.max(0.6, xR - p.x9));
  const jetL19 = Math.min(clamp(((o.Veff19 || o.V19 || 0) - (o.V0 || 0)) / 60, 0.2, 10), Math.max(0.4, xR - p.x19));
  const BL = '#4f93dc', BL2 = '#7fb4ea';
  let s = `<defs><linearGradient id="${id}gc" gradientUnits="userSpaceOnUse" x1="${x0}" y1="0" x2="${x1}" y2="0">${stops}</linearGradient>
  <linearGradient id="${id}gb" gradientUnits="userSpaceOnUse" x1="${p.xLip}" y1="0" x2="${p.x19}" y2="0"><stop offset="0" stop-color="${BL2}"/><stop offset="1" stop-color="${BL}"/></linearGradient>
  <linearGradient id="${id}j9" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${coreCol(S[9].T)}" stop-opacity=".7"/><stop offset="1" stop-color="${coreCol(S[9].T)}" stop-opacity="0"/></linearGradient>
  <linearGradient id="${id}j19" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${BL}" stop-opacity=".55"/><stop offset="1" stop-color="${BL}" stop-opacity="0"/></linearGradient>
  <linearGradient id="${id}nac" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#bdb8ae"/><stop offset="1" stop-color="#e4e0d8"/></linearGradient>
  <radialGradient id="${id}cb"><stop offset="0" stop-color="${ramp(o.T4 + 150)}" stop-opacity=".95"/><stop offset=".6" stop-color="${ramp(o.T4)}" stop-opacity=".5"/><stop offset="1" stop-color="${ramp(o.T4)}" stop-opacity="0"/></radialGradient>
  <pattern id="${id}hatch" width=".09" height=".09" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V.09" stroke="#0c0f1430" stroke-width=".018"/></pattern></defs>`;
  /* blueprint centre line (full width, behind) */
  if (!th) s += `<line x1="${box[0]}" y1="0" x2="${box[1]}" y2="0" stroke="#f4f1ea40" stroke-width="1" stroke-dasharray="14 4 2 4" ${ns}/>`;
  /* everything inside H is the upper half; a mirrored <use> draws the lower half */
  let h = `<g id="${id}H">`;
  /* gas paths */
  const gop = heat ? 0.85 : 0.5;
  const bypassUpper = p.nacInPts.filter(q => q[0] >= 0), bypassLower = p.cowlPts.filter(q => q[0] <= (p.mixed ? p.x5 + 0.25 : p.x19));
  const coreLower = p.hubPts.filter(q => q[0] >= p.xs0 && q[0] <= p.x9 + (p.mixed ? 1.5 : 0));
  h += `<g class="gas" opacity="${gop}">`;
  h += `<path d="${bandD(p.nacInPts.filter(q => q[0] <= 0.001).concat([[0, p.Rf]]), [[p.xLip, p.hubPts[0][1] * 0.3], [0, p.rows[0].h0]])}" fill="${BL2}" opacity=".55"/>`;
  h += `<path d="${polyD([[0, p.rows[0].h0], [0, p.Rf], ...bypassUpper.slice(1), ...bypassLower.slice().reverse().filter(q => q[0] >= p.xs0), [p.xs0, p.rSplit], [p.rows[0].x1, p.rows[0].h1]], true)}" fill="url(#${id}gb)" opacity=".8"/>`;
  h += `<path d="${bandD(p.casPts, coreLower)}" fill="url(#${id}gc)"/>`;
  if (p.mixed) h += `<path d="${polyD([[p.x5, 0], [p.x5, p.nacIn(p.x5 + 0.05)], [p.x9, p.r9o], [p.x9, 0]], true)}" fill="url(#${id}gc)" opacity=".8"/>`;
  h += `</g>`;
  /* metal: nacelle (cut face, hatched), core cowl, hub and drum */
  h += `<g class="metal" stroke="#0c0f14" stroke-width=".018" stroke-linejoin="round">`;
  const nacD = bandD(p.nacOutPts, p.nacInPts);
  h += `<path d="${nacD}" fill="url(#${id}nac)"/><path d="${nacD}" fill="url(#${id}hatch)" stroke="none"/>`;
  const cowlTop = p.cowlPts, casTop = p.casPts.filter(q => q[0] <= cowlTop[cowlTop.length - 1][0] + 0.01);
  const cowlD = bandD(cowlTop, casTop.length > 1 ? casTop : [[p.xs0, p.rSplit]]);
  h += `<path d="${cowlD}" fill="#a3abb6"/><path d="${cowlD}" fill="url(#${id}hatch)" stroke="none"/>`;
  const hubFill = p.hubPts.concat([[p.hubPts[p.hubPts.length - 1][0], 0], [p.hubPts[0][0], 0]]);
  h += `<path d="${polyD(hubFill, true)}" fill="#6f7884"/>`;
  h += `</g>`;
  /* shafts */
  const rLP = Math.max(0.05, p.hubPts[0][1] * 0.16), rHP = rLP * 1.9;
  h += `<rect x="${p.rows[0].x0}" y="${-rLP}" width="${(p.mixed ? p.x5 : p.x9) - p.rows[0].x0}" height="${rLP}" fill="#9fb0c4" fill-opacity=".75"/>`;
  h += `<rect x="${p.x25}" y="${-rHP}" width="${p.x45 - p.x25}" height="${rHP - rLP}" fill="#d2b79a" fill-opacity=".7"/>`;
  /* combustor */
  const cg = `<ellipse cx="${(p.xc0 + p.xc1) / 2}" cy="${-p.rcm}" rx="${(p.xc1 - p.xc0) * 0.62}" ry="${p.h4 * 2.2}" fill="url(#${id}cb)" class="cglow" opacity="${o.bad === 'nofuel' ? 0 : clamp((o.T4 - 900) / 900, 0.25, 1).toFixed(2)}"/>`;
  h += cg + `<path d="${polyD([[p.xc0, p.rcIn], [p.xc0 + 0.15, p.rcIn - 0.03], [p.xc1, p.rcIn + p.h4 * 0.6], [p.xc1, p.rcOut - p.h4 * 0.6], [p.xc0 + 0.15, p.rcOut + 0.03], [p.xc0, p.rcOut]], true)}" fill="#e9e5dc" fill-opacity=".18" stroke="#e9e5dc" stroke-opacity=".85" stroke-width="1.2" ${ns}/>`;
  /* blades */
  h += `<g class="blades" stroke="#0c0f14" stroke-width=".012">`;
  const hot = { ngv: S[4].T, hpt: S[4].T * 0.9 + S[45].T * 0.1, lpt: S[45].T, lptS: S[5].T };
  p.rows.forEach(r => {
    let fill = r.sp === 'LP' ? '#c3d1e2' : r.sp === 'HP' ? '#e7cfb2' : '#b8b2a8';
    if (heat && hot[r.k] != null) fill = ramp(hot[r.k]);
    const op = r.rot ? 1 : 0.7;
    h += `<path class="bl${r.rot ? ' rot' : ''}" data-sp="${r.sp}" d="${polyD([[r.x0, r.h0], [r.x0 + (r.x1 - r.x0) * 0.25, r.t0], [r.x1, r.t1], [r.x1 - (r.x1 - r.x0) * 0.2, r.h1]], true)}" fill="${fill}" fill-opacity="${op}"/>`;
  });
  const xo = p.xs0 + 0.05, xo1 = xo + 0.35;
  h += `<path d="${polyD([[xo, p.cowl(xo) + 0.02], [xo + 0.1, p.nacIn(xo) - 0.02], [xo1, p.nacIn(xo1) - 0.02], [xo1 - 0.05, p.cowl(xo1) + 0.02]], true)}" fill="#b8b2a8" fill-opacity=".7"/>`;
  if (p.geared) h += `<rect x="${p.cf * 0.4}" y="${-p.rows[0].h0 * 0.85}" width="${p.cf * 0.7}" height="${p.rows[0].h0 * 0.5}" rx=".05" fill="#9fb0c4" fill-opacity=".35" stroke="#c3d1e2" stroke-width="1.2" ${ns}/>`;
  h += `</g>`;
  if (p.mixed) { let d = ''; for (let k = 0; k <= 12; k++) { const xx = p.x5 + 0.05 + k * 0.06; d += (k ? 'L' : 'M') + xx.toFixed(3) + ' ' + (-(p.r5t * 1.02 + (k % 2 ? 0.12 : -0.05))).toFixed(3); } h += `<path d="${d}" fill="none" stroke="#e9e5dc" stroke-width="1.5" ${ns}/>`; }
  /* crisp outer silhouette */
  h += `<path d="${polyD(p.nacOutPts)}" fill="none" stroke="#f4f1ea" stroke-opacity=".7" stroke-width="1.2" ${ns}/>`;
  /* bypass jet (upper half; mirrored) */
  if (!th && !p.mixed && o.BPR > 0.05 && o.bad !== 'nofan') { const a = p.x19, ro = p.r19o, rin = p.rc19; h += `<path d="M${a} ${-ro}L${a + jetL19} ${-ro * 0.85}L${a + jetL19} ${-rin * 0.95}L${a} ${-rin}Z" fill="url(#${id}j19)"/>`; }
  /* flow lines */
  if (!th) {
    h += `<g class="flow" fill="none" stroke-linecap="round">`;
    const segs = [];
    const capR = clamp(Math.sqrt(((o.W || 100) / ((o.p0 / (287.05 * o.T0)) * Math.max(o.V0, 60))) / Math.PI) / p.U, p.Rf * 0.55, p.Rf * 2.2);
    const xA = Math.max(box[0] + 0.1, p.xLip - 1.9 * p.Rf - 1.5);
    [0.4, 0.8].forEach(f => { const r0 = Math.min(capR * f, box[3] * 0.95); segs.push({ d: `M${xA} ${-r0}C${p.xLip - 1} ${-r0} ${p.xLip - 0.4} ${-p.Rf * 0.9 * f} ${p.xLip} ${-p.Rf * 0.92 * f}L0 ${-p.Rf * 0.92 * f}`, V: o.V0 || 40, T: S[0].T, c: '#cfe2f7' }); });
    const bm = x => (p.cowl(x) + p.nacIn(x)) / 2;
    if (o.BPR > 0.05) { let d = `M0 ${-(p.Rf * 0.75)}`; for (let xx = p.xs0; xx <= (p.mixed ? p.x5 : p.x19); xx += 0.3) d += `L${xx.toFixed(2)} ${(-bm(xx)).toFixed(3)}`; segs.push({ d, V: S[13].V, T: S[13].T, c: '#e3f0ff' }); if (!p.mixed) segs.push({ d: `M${p.x19} ${-(p.r19o + p.rc19) / 2}L${p.x19 + jetL19} ${-(p.r19o + p.rc19) / 2 * 0.92}`, V: o.V19 || 100, T: S[19].T, c: '#e3f0ff' }); }
    const cm = (pts1, pts2, x) => { const f = (pts) => { for (let i = 1; i < pts.length; i++) if (pts[i][0] >= x) { const a = pts[i - 1], b = pts[i]; return lerp(a[1], b[1], (x - a[0]) / Math.max(1e-6, b[0] - a[0])); } return pts[pts.length - 1][1]; }; return (f(pts1) + f(pts2)) / 2; };
    const coreSeg = (xa, xb, s1) => { let d = ''; for (let xx = xa; xx <= xb + 1e-6; xx += 0.12) d += (d ? 'L' : 'M') + xx.toFixed(2) + ' ' + (-cm(p.casPts, p.hubPts, xx)).toFixed(3); segs.push({ d, V: S[s1].V, T: S[s1].T, c: '#fff6e8' }); };
    coreSeg(p.xs0 + 0.1, p.x25, 25); coreSeg(p.x25, p.x3, 3); coreSeg(p.x3, p.x4, 4); coreSeg(p.x4, p.x45, 45); coreSeg(p.x45, p.x5, 5);
    if (o.bad !== 'core') segs.push({ d: `M${p.x9} ${-(p.mixed ? p.r9o * 0.5 : (p.r9o + p.r9i) / 2)}L${p.x9 + jetL9} ${-(p.mixed ? p.r9o * 0.3 : p.r9o * 0.4)}`, V: o.V9 || 100, T: S[9].T, c: '#fff6e8' });
    segs.forEach(g => { h += `<path class="fl" data-v="${g.V.toFixed(1)}" d="${g.d}" stroke="${g.c}" stroke-width="${opts.fit ? 0.035 : 1.6}" ${opts.fit ? '' : ns} stroke-dasharray="${opts.fit ? '.12 .2' : (RM && !motionOverride ? (4 + g.V / 25).toFixed(1) + ' 7' : '5 9')}" opacity=".8"/>`; });
    h += `</g>`;
  }
  if (sc.ghost && ST.ghostProf && !th) h += `<g fill="none" stroke="#f4f1ea99" stroke-width="1.2" stroke-dasharray="4 4" ${ns}><path d="${polyD(ST.ghostProf.nacOutPts)}" ${ns}/></g>`;
  if (sc.throats && !th) {
    const ring = (x, r0, r1, on) => `<line x1="${x}" y1="${-r0}" x2="${x}" y2="${-r1}" stroke="${on ? '#fff1d6' : '#f4f1ea55'}" stroke-width="${on ? 3 : 1.5}" ${ns}/>`;
    const ls = p.rows.find(r => r.k === 'lptS');
    h += ring(p.x4, p.rcm - p.h4 / 2, p.rcm + p.h4 / 2, true) + ring(p.x45 - 0.05, ls ? ls.h0 : 0.5, ls ? ls.t0 : 0.8, true);
    h += ring(p.x9, p.r9i, p.r9o, o.ch9); if (!p.mixed) h += ring(p.x19, p.rc19, p.r19o, o.ch19);
  }
  if (ST.hl && !th) { hlRows(p, ST.hl).forEach(q => { h += `<rect x="${q.x0 - 0.05}" y="${-q.t - 0.05}" width="${q.x1 - q.x0 + 0.1}" height="${q.t - q.h + 0.1}" rx=".06" fill="#ff4f0026" stroke="#ff4f00" stroke-width="2" ${ns}/>`; }); }
  if (ST.third > 0 && p.mixed && !th) { const t = ST.third; h += `<path d="${bandD(p.nacOutPts.filter(q => q[0] >= p.xs0).map(q => [q[0], q[1] + 0.02]), p.nacOutPts.filter(q => q[0] >= p.xs0).map(q => [q[0], q[1] + 0.02 + 0.28 * t]))}" fill="${BL2}" opacity="${0.25 + 0.5 * t}"/>`; }
  h += `</g>`;
  s += h + `<use href="#${id}H" transform="scale(1,-1)"/>`;
  /* core jet and shock diamonds (symmetric, drawn once) */
  if (!th) {
    const ex9 = p.x9, r9 = p.r9o, fade = o.bad === 'core' ? 0.15 : 1;
    s += `<g class="jets" opacity="${fade}"><path d="M${ex9} ${-r9}L${ex9 + jetL9} ${-r9 * 0.4}L${ex9 + jetL9} ${r9 * 0.4}L${ex9} ${r9}Z" fill="url(#${id}j9)"/>`;
    if (o.ch9) for (let k = 1; k <= 3; k++) { const xx = ex9 + k * r9 * 1.1; if (xx + r9 * 0.3 > xR) break; s += `<path d="M${xx - r9 * 0.3} 0L${xx} ${-r9 * 0.45}L${xx + r9 * 0.3} 0L${xx} ${r9 * 0.45}Z" fill="#fff1d6" opacity="${0.3 / k}"/>`; }
    s += `</g>`;
  }
  svg.innerHTML = s;
  SEC.flows = $$('.fl', svg).map(e => ({ e, v: +e.getAttribute('data-v') }));
  SEC.blades = $$('.bl.rot', svg);
}
function hlRows(p, part) {
  const R = []; const g = (k) => p.rows.filter(r => k.includes(r.k));
  const span = (rows) => { if (!rows.length) return null; return { x0: Math.min(...rows.map(r => r.x0)), x1: Math.max(...rows.map(r => r.x1)), h: Math.min(...rows.map(r => Math.min(r.h0, r.h1))), t: Math.max(...rows.map(r => Math.max(r.t0, r.t1))) }; };
  const m = { fan: ['fan'], booster: ['boost', 'boostS'], hpc: ['hpc', 'hpcS'], hpt: ['ngv', 'hpt'], lpt: ['lpt', 'lptS'] }[part];
  if (m) { const s = span(g(m)); if (s) R.push(s); }
  if (part === 'comb') R.push({ x0: p.xc0, x1: p.xc1, h: p.rcIn, t: p.rcOut });
  if (part === 'nozzles') { R.push({ x0: p.x9 - 0.25, x1: p.x9 + 0.05, h: p.r9i, t: p.r9o }); if (!p.mixed) R.push({ x0: p.x19 - 0.25, x1: p.x19 + 0.05, h: p.rc19, t: p.r19o }); }
  return R;
}
/* animation of the 2D flow and blade shimmer */
function tick2D(t, dt) {
  if (!moving()) return;
  const k = dt / 1000;
  SEC.flows.forEach(f => { f.off = (f.off || 0) - f.v * k * 0.11; f.e.style.strokeDashoffset = f.off.toFixed(1); });
  const on = Math.floor(t / 90) % 2;
  if (SEC.lastSh !== on) { SEC.lastSh = on; SEC.blades.forEach((b, i) => b.setAttribute('fill-opacity', (i + on) % 2 ? 0.95 : 0.72)); }
}

/* ---------- overlays: forces, stream tube labels, flight ribbon ---------- */
const forceSide = () => LAY.cls === 'pane' && !LAY.short;
/* phone and short landscape: no arrows; the force sum is written in the HUD instead (renderRos) */
const forceText = () => LAY.cls === 'phone' || !!LAY.short;
function drawOverlay() {
  const svg = $('#ovl'), sc = SCENES[ST.scene] || {}, o = ST.cur, p = ST.prof;
  if (!p || !o || $('#app').classList.contains('hero')) { svg.innerHTML = ''; return; }
  let s = '';
  const xpl = typeof EXPL3 !== 'undefined' && (EXPL3.on || EXPL3.kmax > 0.02) && GL.on;
  if (xpl) {
    /* exploded view: no force arrows */
  } else if ((ST.forces || sc.forces) && forceText()) {
    /* phone: the force sum lives in the HUD line (renderRos) */
  } else if ((ST.forces || sc.forces) && o.Fparts && o.F) {
    /* arrows are laid out in screen pixels: under the engine on wide, in a strip to its right on pane and
       short landscape (computeSafe reserves the room), so they never sit on the engine */
    const fp = o.Fparts, gp = fp.mom + fp.press;
    const er = GL.on && GL.cam ? engineRect3() : (() => { const a = toPx(p.xLip, p.nacMax), b = toPx(p.xEnd, -p.nacMax); return { x0: a[0], y0: a[1], x1: b[0], y1: b[1] }; })();
    const side = forceSide();
    const Lpx = side ? 150 : Math.max(120, (er.x1 - er.x0) * 0.6), kp = Lpx / Math.max(gp, fp.ram, 1);
    const cx = side ? SAFE.x + SAFE.w + 18 + 85 : (er.x0 + er.x1) / 2, y0 = side ? (er.y0 + er.y1) / 2 - 36 : er.y1 + 34;
    const arr = (len, row, col, lab, dir) => { const yy = y0 + row * 34, A = cx - len / 2, B = cx + len / 2, tip = dir < 0 ? A : B, hx = dir < 0 ? 10 : -10; return `<line x1="${A.toFixed(1)}" y1="${yy}" x2="${B.toFixed(1)}" y2="${yy}" stroke="${col}" stroke-width="3"/><path d="M${tip.toFixed(1)} ${yy}l${hx} -6v12z" fill="${col}"/><text x="${cx.toFixed(1)}" y="${yy - 9}" text-anchor="middle" fill="${col}" style="font:500 14px var(--f-mono)">${lab}</text>`; };
    s += arr(gp * kp, 0, '#ff7a3d', 'jets push ' + fmt(gp / 1e3, 1) + ' kN', -1);
    s += arr(fp.ram * kp, 1, '#6fb4ff', 'ram drag ' + fmt(fp.ram / 1e3, 1) + ' kN', 1);
    if (o.F > 0) s += arr(o.F * kp, 2, '#f4f1ea', 'net thrust ' + fmt(o.F / 1e3, 1) + ' kN', -1);
  }
  if (sc.ribbon) {
    const h = ST.mode === 'fly' ? ST.fly.h : (o.h || 0), sr = stageRect(), x = LAY.short ? SAFE.x + SAFE.w + 14 : sr.w - 92, y0 = SAFE.y + 6, y1 = SAFE.y + SAFE.h - 6, yy = lerp(y1, y0, h / 13000);
    s += `<line x1="${x}" y1="${y0}" x2="${x}" y2="${y1}" stroke="#f4f1ea40" stroke-width="2"/><line x1="16" y1="${yy}" x2="${x + 10}" y2="${yy}" stroke="#f4f1ea22" stroke-dasharray="3 6"/><circle cx="${x}" cy="${yy}" r="6" fill="#ff4f00"/>${LAY.short ? '' : `<text x="${x - 12}" y="${yy - 22}" text-anchor="end" fill="#f4f1eab8" style="font:500 14px var(--f-mono)"><tspan x="${x - 12}">${fmt(h)} m</tspan><tspan x="${x - 12}" dy="17">M ${fmt(ST.mode === 'fly' ? ST.fly.M : o.M, 2)}</tspan></text>`}`;
  }
  svg.innerHTML = s;
}

/* ---------- station chips ---------- */
const CHIP = { els: {}, pinned: new Set(), list: [] };
function buildChips() {
  const box = $('#chips'); box.innerHTML = '';
  [0, 2, 13, 25, 3, 4, 45, 5, 9, 19].forEach(sn => {
    const b = D_.createElement('button'); b.type = 'button'; b.className = 'chip3 hide'; b.dataset.s = sn; b.setAttribute('aria-pressed', 'false');
    b.innerHTML = `<span class="ld"></span><span class="cn${sn === 25 ? ' w' : ''}">${sn === 25 ? '25' : sn}</span><span class="rd"></span>`;
    b.addEventListener('mouseenter', () => chipHover(sn, true)); b.addEventListener('mouseleave', () => chipHover(sn, false));
    b.addEventListener('focus', () => chipHover(sn, true)); b.addEventListener('blur', () => chipHover(sn, false));
    b.addEventListener('click', () => { if (CHIP.pinned.has(sn)) CHIP.pinned.delete(sn); else CHIP.pinned.add(sn); updateChips(); if (LAY.cls === 'phone') chipStrip(sn); bus.emit('station', sn); });
    b.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const vis = $$('.chip3:not(.hide)'); const i = vis.indexOf(b); const n = vis[(i + (e.key === 'ArrowRight' ? 1 : -1) + vis.length) % vis.length]; n && n.focus(); e.preventDefault(); } });
    box.appendChild(b); CHIP.els[sn] = b;
  });
}
function chipStrip(sn) { const o = ST.cur, el = $('#chipStrip'); if (!o || o.bad === 'core' && sn >= 5) { el.classList.remove('on'); return; } const v = stationVals(o)[sn]; el.innerHTML = `<b>${sn}</b> ${STNAME[sn]}: <b>${tStr(v.T)}</b>, <b>${fmt(v.p / 1e3)} kPa</b>, <b>${fmt(v.V)} m/s</b>${v.st ? '' : ' (about)'}`; /* phone: the strip covers the budget bar, never the slider */ const bu = $('#budget'); if (bu && bu.offsetHeight) { el.style.bottom = bu.style.bottom || ''; el.style.top = 'auto'; } el.classList.add('on'); clearTimeout(chipStrip.t); chipStrip.t = setTimeout(() => el.classList.remove('on'), 5000); }
/* ---------- public stage API (app.js and the tool buttons call these) ---------- */
const STAGE = {
  /* exploded view: modules slide apart along the axis, cowls fade, names stay attached by leaders */
  setExplode(on) {
    on = !!on; const a = $('#app');
    a.classList.toggle('exploded', on);
    const btn = $('#btnExplode'); if (btn) btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    $('#chipTip').classList.remove('on');
    if (!(typeof GL !== 'undefined' && GL.on)) { EXPL3.on = on; return false; }
    setExplode3(on);
    fitCamera(true, true); drawOverlay(); GL.need = true;
    announce(on ? 'Exploded view: fan, compressors, combustor, turbines and nozzle pulled apart along the shafts.' : 'Engine assembled.');
    return true;
  },
  isExploded: () => !!EXPL3.on,
  /* forget lesson pins, highlights and any station tooltip (used when opening the Lab or changing route) */
  clearPins() {
    ST.pinsOverride = null; ST.hl = null; CHIP.pinned.clear();
    ['#chipTip', '#chipStrip'].forEach(q => { const e = $(q); e && e.classList.remove('on'); });
    clearTimeout(chipStrip.t);
    Object.keys(CHIP.els).forEach(k => CHIP.els[k].classList.remove('chip-act'));
  }
};
W_.__stage = STAGE;
/* names of the modules in the exploded view: one row above and one below, leaders to each module */
function drawXLabels(list) {
  let box = $('#xlabs');
  if (!list || !list.length) { if (box && box.classList.contains('on')) { box.classList.remove('on'); } return; }
  if (!box) { box = D_.createElement('div'); box.id = 'xlabs'; box.setAttribute('aria-hidden', 'true'); box.innerHTML = '<svg></svg>'; $('#stage').insertBefore(box, $('#chips')); }
  box.classList.add('on');
  const sr = stageRect(), lab = $('#app').classList.contains('lab');
  const xMin = 8, xMax = sr.w - (LAY.cls === 'wide' || lab ? 70 : 8);
  const shortN = LAY.cls === 'phone' || (xMax - xMin) < 560;
  const H = LAY.cls === 'phone' ? 26 : 30, top = Math.min(...list.map(q => q.top[1])), bot = Math.max(...list.map(q => q.bot[1]));
  const rows = [[], []];
  list.forEach((q, i) => rows[i % 2].push(q));
  let els = box._els || (box._els = {});
  const svg = box.firstChild; let lines = '';
  rows.forEach((row, ri) => {
    const y = ri === 0 ? Math.max(SAFE.y + H / 2, top - 22 - H / 2) : Math.min(SAFE.y + SAFE.h - H / 2 + 6, bot + 22 + H / 2);
    const items = row.map(q => {
      let e = els[q.k]; if (!e) { e = els[q.k] = D_.createElement('div'); e.className = 'xl'; box.appendChild(e); }
      const nm = q.name[shortN ? 1 : 0]; if (e._nm !== nm) { e._nm = nm; e.textContent = nm; e._w = 0; }
      if (!e._w) e._w = e.offsetWidth || nm.length * 8 + 22;
      const ax = ri === 0 ? q.top : q.bot;
      return { q, e, ax, w: e._w, x: ax[0] - e._w / 2 };
    }).sort((a, b) => a.ax[0] - b.ax[0]);
    /* sweep right, then pull back inside the stage, so labels never touch */
    for (let i = 0; i < items.length; i++) { items[i].x = Math.max(items[i].x, xMin); if (i) items[i].x = Math.max(items[i].x, items[i - 1].x + items[i - 1].w + 8); }
    for (let i = items.length - 1; i >= 0; i--) { const lim = i === items.length - 1 ? xMax : items[i + 1].x - 8; if (items[i].x + items[i].w > lim) items[i].x = lim - items[i].w; }
    items.forEach(it => {
      const op = clamp((it.q.k01 - 0.45) * 2.5, 0, 1);
      it.e.style.transform = `translate(${it.x.toFixed(1)}px,${(y - H / 2).toFixed(1)}px)`; it.e.style.opacity = op.toFixed(2);
      const lx = clamp(it.ax[0], it.x + 10, it.x + it.w - 10), ly = ri === 0 ? y + H / 2 : y - H / 2;
      if (op > 0.02) lines += `<path d="M${lx.toFixed(1)} ${ly.toFixed(1)}L${it.ax[0].toFixed(1)} ${it.ax[1].toFixed(1)}" opacity="${op.toFixed(2)}"/><circle cx="${it.ax[0].toFixed(1)}" cy="${it.ax[1].toFixed(1)}" r="3" opacity="${op.toFixed(2)}"/>`;
    });
  });
  svg.innerHTML = lines;
}
function chipHover(sn, on) {
  const tip = $('#chipTip'); bus.emit('stationHover', on ? sn : null);
  Object.keys(CHIP.els).forEach(k => CHIP.els[k].classList.toggle('chip-act', on && +k === sn));
  if (!on || !ST.cur || LAY.cls === 'phone') { tip.classList.remove('on'); return; }
  const o = ST.cur, v = stationVals(o)[sn], b = CHIP.els[sn];
  if (!v || !isFinite(v.T)) return;
  tip.innerHTML = `<b>${sn === 25 ? '21→25' : sn} · ${STNAME[sn]}</b><div class="nums">${v.st ? 'T' : 'Tt'} ${tStr(v.T)} · ${v.st ? 'p' : 'pt'} ${fmt(v.p / 1e3)} kPa · V ${v.st ? '' : 'about '}${fmt(v.V)} m/s</div>${plainLine(sn, v, o)}`;
  tip.classList.add('on');
  const r = b.getBoundingClientRect(), sr = $('#stage').getBoundingClientRect();
  const tw = tip.offsetWidth, th = tip.offsetHeight;
  let x = r.left - sr.left - tw / 2 + 14, y = r.top - sr.top - th - 10; if (y < 60) y = r.bottom - sr.top + 10;
  tip.style.left = clamp(x, 8, sr.width - tw - 8) + 'px'; tip.style.top = y + 'px';
}
function chipsFor() { const sc = SCENES[ST.scene] || {}; let l = (ST.pinsOverride || sc.chips || []).slice(); if (LAY.cls === 'phone' && !(typeof GL !== 'undefined' && GL.on) && !ST.pinsOverride) { l = [0, 2, 3, 4, 9].filter(s => l.includes(s) || ST.scene === 'home'); } else if (LAY.cls === 'phone') { const pref = [3, 4, 9, 19, 2, 13, 25, 45, 5, 0]; l = ST.pinsOverride ? l.slice(0, 3) : l.sort((a, b) => pref.indexOf(a) - pref.indexOf(b)).slice(0, 2); } else if (LAY.short && l.length > 4) l = l.filter(s => [2, 4, 9, 19].includes(s)); else if (LAY.cls !== 'wide' && l.length > 6) l = l.filter(s => [0, 2, 3, 4, 9, 19].includes(s)); CHIP.pinned.forEach(s => { if (!l.includes(s)) l.push(s); }); return l; }
function updateChips(project) {
  const o = ST.cur, p = ST.prof; if (!o || !p) return;
  const xp = typeof EXPL3 !== 'undefined' && (EXPL3.on || EXPL3.kmax > 0.02) && GL.on;
  const list = chipsFor(), S = stationVals(o), many = list.length > 5 || !!(SCENES[ST.scene] || {}).quiet;
  const pos = [];
  Object.keys(CHIP.els).forEach(k => {
    const sn = +k, b = CHIP.els[k], on = list.includes(sn) && !$('#app').classList.contains('hero') && !xp;
    b.classList.toggle('hide', !on); if (!on) return;
    /* station 19 sits on the bypass nozzle lip, at the top of the cutaway, so it reads as "bypass" and not "core" */
    const st = sn === 19 && project && !p.mixed ? [p.x19, p.r19o * 0.97] : p.st[sn];
    const xy = project ? project(st, sn) : toPx(st[0], st[1]);
    pos.push({ sn, b, x: xy[0], y: xy[1] });
    const v = S[sn], pin = CHIP.pinned.has(sn) || (ST.pins || []).includes(sn);
    b.setAttribute('aria-pressed', pin ? 'true' : 'false');
    const okv = v && isFinite(v.T) && !(o.bad === 'core' && (sn === 5 || sn === 9 || sn === 19 || sn === 45));
    const l1 = okv ? 'T ' + tStr(v.T) : '–', l2 = okv ? 'p ' + fmt(v.p / 1e3, v.p < 1e5 ? 1 : 0) + ' kPa' : '';
    b.querySelector('.rd').innerHTML = okv ? `<span class="k">T</span> ${tStr(v.T)}<br><span class="k">p</span> ${fmt(v.p / 1e3, v.p < 1e5 ? 1 : 0)} kPa` : '–';
    b._rdW = Math.max(l1.length, l2.length) * 8.45 + 10;
    b.classList.toggle('lo', many && !pin);
    b.classList.toggle('warn', (sn === 3 && o.warnT3) || (sn === 5 && o.bad === 'core'));
    b.setAttribute('aria-label', `Station ${sn}: ${STNAME[sn]}${okv ? ', ' + tStr(v.T) + ', ' + fmt(v.p / 1e3) + ' kilopascals' : ''}`);
  });
  pos.sort((a, b) => a.x - b.x);
  const isPin = q => CHIP.pinned.has(q.sn) || (ST.pins || []).includes(q.sn);
  if (!many && pos.some((q, i) => i && q.x - pos[i - 1].x < 96)) pos.forEach(q => q.b.classList.toggle('lo', !isPin(q)));
  const sr = stageRect();
  if (LAY.cls === 'phone') {
    /* phone: chips float in a row above the engine with a leader down to the station */
    const er = project && typeof engineRect3 === 'function' && GL.on ? engineRect3() : null;
    const top = er ? er.y0 : MAPX.oy - p.nacMax * MAPX.s, row = Math.max(SAFE.y + 2, top - 34);
    pos.forEach((q, i) => {
      q.x = clamp(q.x, 22, sr.w - 22); if (i && q.x - pos[i - 1].x < 40) q.x = pos[i - 1].x + 40;
      q.b.style.transform = `translate(${(q.x - 14).toFixed(1)}px,${(row - 14).toFixed(1)}px)`;
      const L = Math.max(0, q.y - row - 14); q.b.style.setProperty('--ld', L.toFixed(0) + 'px'); q.b.classList.toggle('lead', L > 6); q.b.classList.add('lo');
    });
    return;
  }
  pos.forEach(q => q.b.classList.remove('lead'));
  /* 1. chip circles: nudge vertically until no two touch */
  pos.forEach((q, i) => {
    let y = q.y; q.x = clamp(q.x, 18, sr.w - 18);
    for (let it = 0; it < 6; it++) { const hit = pos.slice(0, i).find(p2 => Math.abs(q.x - p2.x) < 31 && Math.abs(y - p2.yy) < 31); if (!hit) break; y = hit.yy + (y >= hit.yy ? 33 : -33); }
    q.yy = clamp(y, SAFE.y + 4, SAFE.y + SAFE.h - 4);
    q.b.style.transform = `translate(${(q.x - 14).toFixed(1)}px,${(q.yy - 14).toFixed(1)}px)`;
  });
  /* 2. readout tags: try right/left × above/below; take the spot that touches no chip and no other tag,
        else show the number only (the value stays one hover or tap away) */
  const ovA = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
  const circ = pos.map(q => [q.x - 16, q.yy - 16, q.x + 16, q.yy + 16]);
  const xMax = sr.w - (LAY.cls === 'wide' || $('#app').classList.contains('lab') ? 66 : 10), yMin = SAFE.y - 6, yMax = SAFE.y + SAFE.h + 6;
  const placed = [];
  pos.forEach((q, i) => {
    const b = q.b; b.classList.remove('up', 'dn', 'lf');
    if (b.classList.contains('lo')) return;
    const w = b._rdW || 110, h = 36, cx = q.x, cy = q.yy;
    const cand = [['up', 0, [cx + 20, cy - 28, cx + 20 + w, cy + 8]], ['dn', 0, [cx + 20, cy, cx + 20 + w, cy + 36]], ['up', 1, [cx - 20 - w, cy - 28, cx - 20, cy + 8]], ['dn', 1, [cx - 20 - w, cy, cx - 20, cy + 36]]];
    if (i % 2) { const t = cand[0]; cand[0] = cand[1]; cand[1] = t; }
    let best = null;
    cand.forEach((c, ci) => {
      const r = c[2]; let hard = 0; circ.forEach((cr, j) => { if (j !== i) hard += ovA(r, cr); }); placed.forEach(pr => { hard += ovA(r, pr); });
      const out = Math.max(0, 8 - r[0]) + Math.max(0, r[2] - xMax) + Math.max(0, yMin - r[1]) + Math.max(0, r[3] - yMax);
      const cost = hard * 10 + out * 40 + ci;
      if (!best || cost < best.cost) best = { c, cost, hard, out };
    });
    if (best.hard > 0 || best.out > 4) { b.classList.add('lo'); return; }
    b.classList.add(best.c[0]); b.classList.toggle('lf', !!best.c[1]); placed.push(best.c[2]);
  });
}

/* ---------- budget bar ---------- */
function renderBudget(el, o, compact) {
  el = el || $('#budget'); o = o || ST.cur; if (!o) return;
  const valid = !o.bad || o.bad === 'brake';
  const tp = valid ? o.thrustP : 0, wk = valid ? o.wakeKE : 0, ht = valid ? o.heat : 1;
  const sw = compact ? 700 : (el.clientWidth || stageRect().w), ph = LAY.cls === 'phone' || (!!LAY.short && !compact);
  const kw = (v) => o.F > 0 && o.Wf ? ' <span class="kw">' + fmt(v * o.Wf * CYC.K.LHV / 1e3 / (o.F / 1e3)) + ' kW/kN</span>' : '';
  const lab = (v, long, short, cls) => `<div style="flex:${Math.max(v, 0.001)} 1 0" class="${v < 0.12 ? 'small' : ''}"><b>${pct(v)}</b><span class="tx">${v * (sw - 32) < short.length * 7.6 + 44 ? '' : ph || v * (sw - 32) < long.length * 7.6 + 48 ? short : long}${LAY.cls === 'wide' && !compact && !$('#app').classList.contains('hero') && v * sw > 330 ? kw(v) : ''}</span></div>`;
  let cap;
  if (!valid) cap = 'No valid cycle: see the message above the engine.';
  else if (o.V0 < 1) cap = 'Standing still, no power reaches the aircraft at all: thrust times zero speed is zero. All the useful energy is in the wind.';
  else cap = `Of every 100 units of fuel energy, ${fmt(tp * 100)} push the aircraft, ${fmt(wk * 100)} are left stirring the air and ${fmt(ht * 100)} leave as heat.`;
  el.innerHTML = `<div class="bud-lab">${lab(tp, 'pushes the aircraft', 'push', 't')}${lab(wk, 'left stirring the air', 'wake', 'w')}${lab(ht, 'heat out of the tail', 'heat', 'h')}</div>
   <div class="bl"><div class="sg t" style="flex:${Math.max(tp, 0.001)} 1 0"></div><div class="sg w" style="flex:${Math.max(wk, 0.001)} 1 0"></div><div class="sg h" style="flex:${Math.max(ht, 0.001)} 1 0"></div></div>${ph || (LAY.cls === 'pane' && !compact && !$('#app').classList.contains('hero')) ? '' : `<div class="cap">${cap}</div>`}`;
  el.setAttribute('aria-label', 'Energy budget. ' + cap);
}

/* ---------- readouts ---------- */
function roHTML(o, list) {
  const v = (x, d) => (!o || (o.bad && o.bad !== 'brake') || !isFinite(x)) ? '–' : fmt(x, d);
  const R = {
    F: ['Thrust', v(o.F / 1e3, 1), 'kN'], tsfc: ['TSFC', v(o.tsfc, 2), 'mg/N s'], sp: ['Specific thrust', v(o.sp, 0), 'N s/kg'], eo: ['Overall efficiency', v(o.eo * 100, 1), '%'],
    N1: ['N1', v(o.N1 * 100, 1), '%'], N2: ['N2', v(o.N2 * 100, 1), '%'], EGT: ['EGT', v(ST.units === 'C' ? o.T45 - 273.15 : o.T45, 0), ST.units === 'C' ? '°C' : 'K']
  };
  return list.map(k => { const r = R[k]; let ex = ''; if (k === 'EGT' && ST.frozen) { const red = ST.redline || (ST.redline = CYC.egtRed(ST.frozen)); const m = (red - o.T45); const f = clamp(o.T45 / red, 0, 1); ex = `<div class="egtbar" title="margin to redline ${fmt(m)} K"><i class="${m < 0 ? 'b' : m < 25 ? 'w' : ''}" style="width:${(f * 100).toFixed(0)}%"></i></div>`; } return `<div class="ro" ${k === 'tsfc' ? `title="${v(o.tsfc / 28.33, 3)} lb/lbf h"` : ''}><div class="v">${r[1]}<span class="u">${r[2]}</span></div><div class="l">${r[0]}</div>${ex}</div>`; }).join('');
}
function renderRos() {
  const o = ST.cur; if (!o) return;
  const fly = ST.mode === 'fly';
  const list = LAY.cls === 'wide' && !LAY.short ? (fly ? ['F', 'tsfc', 'N1', 'N2', 'EGT'] : ['F', 'tsfc', 'sp', 'eo']) : LAY.cls === 'pane' || LAY.short ? (fly ? ['F', 'tsfc', 'EGT'] : ['F', 'tsfc', 'eo']) : [];
  const fpS = o.Fparts, frcS = LAY.short && (ST.forces || (SCENES[ST.scene] || {}).forces) && fpS && o.F && (!o.bad || o.bad === 'brake') && !$('#app').classList.contains('lab');
  const fro = (v, l, c) => `<div class="ro"><div class="v" style="color:${c}">${v}<span class="u">kN</span></div><div class="l">${l}</div></div>`;
  $('#ros').innerHTML = UI.view === 'lab' && UI.labTab === 'map' && ST.mapHud ? ST.mapHud : frcS ? fro(fmt((fpS.mom + fpS.press) / 1e3, 1), 'jets push', '#ff7a3d') + fro(fmt(fpS.ram / 1e3, 1), '− ram drag', '#6fb4ff') + fro(fmt(o.F / 1e3, 1), '= net thrust', '#f4f1ea') : roHTML(o, list);
  const ok = o && (!o.bad || o.bad === 'brake');
  const fp = o.Fparts, frc = (ST.forces || (SCENES[ST.scene] || {}).forces) && fp && o.F;
  const g2 = (v, u, c) => `<i${c ? ` style="color:${c}"` : ''}>${v}<span>${u}</span></i>`;
  $('#topro').innerHTML = LAY.cls !== 'phone' ? '' : (!ok ? '<span>no valid cycle</span>' : frc ? g2('jets ' + fmt((fp.mom + fp.press) / 1e3, 1), '', '#ff7a3d') + '<span>−</span>' + g2('ram ' + fmt(fp.ram / 1e3, 1), '', '#6fb4ff') + '<span>=</span>' + g2(fmt(o.F / 1e3, 1), 'kN net') : fly ? g2(fmt(o.F / 1e3, 1), 'kN') + g2(fmt(o.tsfc, 1), 'mg/N s') + g2(fmt(o.N1 * 100, 0), '% N1') + g2(fmt(ST.units === 'C' ? o.T45 - 273.15 : o.T45, 0), (ST.units === 'C' ? '°C' : 'K') + ' EGT') : g2(fmt(o.F / 1e3, 1), 'kN') + g2(fmt(o.tsfc, 1), 'mg/N s') + g2(fmt(o.eo * 100, 1), '% overall'));
  $('#topro').style.display = LAY.cls === 'wide' || $('#app').classList.contains('lab') || $('#app').classList.contains('hero') ? 'none' : 'flex';
  hudTip(fly && ok && !$('#app').classList.contains('hero'));
}
/* first time the fly HUD shows N1 / N2 / EGT: one plain line saying what they are */
function hudTip(on) {
  let t = $('#hudTip');
  if (!on || MC.hudTip) { if (t && !on) t.classList.remove('on'); return; }
  if (!t) { t = D_.createElement('div'); t.id = 'hudTip'; t.setAttribute('role', 'note'); t.innerHTML = '<span><b>N1</b> fan speed · <b>N2</b> core speed · <b>EGT</b> exhaust gas temperature, the hottest number the crew can read</span><button type="button" aria-label="Got it">' + ico('cross') + '</button>'; $('#stage').appendChild(t); t.querySelector('button').addEventListener('click', () => { MC.hudTip = 1; saveMC(); t.classList.remove('on'); }); }
  const ref = LAY.cls === 'phone' ? $('#topro') : $('#ros'), sr = $('#stage').getBoundingClientRect(), rr = ref.getBoundingClientRect();
  t.style.top = Math.max(40, rr.bottom - sr.top + 6) + 'px';
  if (!t.classList.contains('on')) { t.classList.add('on'); clearTimeout(hudTip.t); hudTip.t = setTimeout(() => { MC.hudTip = 1; saveMC(); t.classList.remove('on'); }, 14000); }
}

/* ---------- invalid state and events ---------- */
const BADMSG = {
  core: 'The core has run out of energy. The turbine cannot drive a fan this big at this turbine temperature. Raise TET or pressure ratio, or shrink the fan.',
  nofuel: 'The air is already hotter than your turbine temperature after compression. There is no room to add fuel.',
  brake: 'Ram drag now exceeds what the jets give back. The engine is a brake.',
  T3: 'Compressor exit is above about 1,000 K. Real discs and blades at the back of the compressor run out of strength here. This is why pressure ratio cannot rise for ever.',
  mix: 'Mixer mismatch. The two streams must meet at nearly the same pressure, or one will push back into the other.'
};
function renderMsg() {
  const o = ST.cur, el = $('#msg'); if (!o) return;
  let k = o.bad || (o.warnT3 ? 'T3' : null) || (o.mixWarn ? 'mix' : null);
  if (ST.event) k = 'event';
  if (!k || $('#app').classList.contains('hero')) { el.className = ''; el.innerHTML = ''; return; }
  const bad = k === 'core' || k === 'nofuel' || k === 'brake' || k === 'event';
  el.className = 'on ' + (bad ? 'bad' : 'warn');
  el.innerHTML = ico(bad ? 'warn' : 'info') + `<span>${k === 'event' ? ST.event : BADMSG[k]}</span>`;
}

/* ---------- control desk ---------- */
const TICKS = { BPR: [[5.3, 'CFM56'], [10.5, 'LEAP'], [12.2, 'GTF'], [0.57, 'F135']], OPR: [[30, 'CFM56'], [42, 'LEAP'], [28, 'F135']], T4: [[1430, 'CFM56'], [1620, 'LEAP'], [1900, 'F135']], FPR: [[1.65, 'CFM56'], [1.5, 'LEAP'], [1.42, 'GTF']] };
const CTL = {
  BPR: { l: 'Bypass ratio', min: 0, max: 15, st: 0.1, d: 1, u: '', get: () => ST.inp.BPR, set: v => setDesign({ BPR: v }), t: 'design' },
  OPR: { l: 'Pressure ratio', min: 5, max: 60, st: 0.5, d: 1, u: '', get: () => ST.inp.OPR, set: v => setDesign({ OPR: v }), t: 'design' },
  T4: { l: 'Turbine temperature', s: 'TET', s2: 'Turbine temp.', min: 1100, max: 2100, st: 10, d: 0, u: 'K', get: () => ST.inp.T4, set: v => setDesign({ T4: v }), t: 'design' },
  FPR: { l: 'Fan pressure ratio', s: 'FPR', min: 1.15, max: 4.8, st: 0.01, d: 2, u: '', get: () => ST.inp.FPR, set: v => setDesign({ FPR: v }), t: 'design', auto: 1 },
  thr: { l: 'Throttle', min: 0, max: 100, st: 1, d: 0, u: '%', get: () => ST.fly.thr * 100, set: v => setFly({ thr: v / 100 }), t: 'fly' },
  h: { l: 'Altitude', min: 0, max: 13000, st: 100, d: 0, u: 'm', get: () => ST.fly.h, set: v => setFly({ h: v }), t: 'fly', ft: 1 },
  M: { l: 'Flight Mach', s: 'Mach', min: 0, max: 0.9, st: 0.01, d: 2, u: '', get: () => ST.mode === 'fly' ? ST.fly.M : ST.inp.M, set: v => ST.mode === 'fly' ? setFly({ M: v }) : setDesign({ M: v }) },
  dT: { l: 'Outside air vs ISA', s: 'ISA ±', min: -30, max: 35, st: 1, d: 0, u: 'K', get: () => ST.fly.dT, set: v => setFly({ dT: v }), t: 'fly' },
  cool: { l: 'Cooling air', min: 0, max: 0.22, st: 0.005, d: 3, u: '', get: () => ST.inp.cool, set: v => { ST.autoCool = false; setDesign({ cool: v }); } }
};
const DESK = { sel: null, list: [] };
function sliderHTML(k, o) {
  const c = CTL[k], v = c.get(), p = ((v - c.min) / (c.max - c.min) * 100).toFixed(1);
  const ticks = (TICKS[k] || []).map(t => `<i style="left:${((t[0] - c.min) / (c.max - c.min) * 100).toFixed(1)}%"></i><span data-v="${t[0]}" style="left:${((t[0] - c.min) / (c.max - c.min) * 100).toFixed(1)}%">${t[1]}</span>`).join('');
  const lab = (o && o.label) || c.l;
  return `<div class="sld${TICKS[k] ? ' wt' : ''}" data-k="${k}"><label for="sl-${k}${o && o.sfx || ''}">${lab}</label><div class="vw"><span class="val" id="vv-${k}${o && o.sfx || ''}"></span>${c.auto ? `<button type="button" class="lk" data-auto="1" aria-pressed="${ST.fprAuto}">Auto</button>` : ''}<button class="rst" type="button" aria-label="Reset ${lab}">${ico('reset')}</button></div>
  <div class="trk"><input type="range" id="sl-${k}${o && o.sfx || ''}" min="${c.min}" max="${c.max}" step="${c.st}" value="${v}" style="--p:${p}%"><div class="ticks">${ticks}</div></div></div>`;
}
function valText(k, v, full) { const c = CTL[k]; let s = fmt(v, c.d) + (c.u ? ' ' + c.u : ''); if (c.ft && full) s += ` <span class="u">(${fmt(v * 3.2808 / 1000, 1)}k ft)</span>`; if (k === 'dT') s = (v >= 0 ? '+' : '') + s; return s; }
function bindSlider(root, k, sfx) {
  const c = CTL[k], wrap = root.querySelector(`.sld[data-k="${k}"]`); if (!wrap) return;
  const inp = wrap.querySelector('input'), vv = wrap.querySelector('.val');
  const base = () => { const pi = ST.preset && CYC.PRESETS[ST.preset] ? presetInp(ST.preset) : {}; return k in pi ? pi[k] : null; };
  const paint = () => { const v = c.get(); inp.value = v; inp.style.setProperty('--p', ((v - c.min) / (c.max - c.min) * 100).toFixed(1) + '%'); vv.innerHTML = valText(k, v, sfx === '-lab'); inp.setAttribute('aria-valuetext', valText(k, v).replace(/<[^>]+>/g, '')); const b = base(); wrap.classList.toggle('moved', b != null && Math.abs(b - v) > c.st / 2 && c.t === 'design'); $$('.ticks span', wrap).forEach(s => s.classList.toggle('on', Math.abs(+s.dataset.v - v) < (c.max - c.min) * 0.02)); const a = wrap.querySelector('.lk'); if (a) a.setAttribute('aria-pressed', ST.fprAuto ? 'true' : 'false'); };
  inp.addEventListener('input', () => { let v = +inp.value; (TICKS[k] || []).forEach(t => { if (Math.abs(t[0] - v) < (c.max - c.min) * 0.02 && Math.abs(t[0] - v) > 1e-9 && !inp.dataset.kb) v = t[0]; }); c.set(v); paint(); DESK.dirty = k; });
  inp.addEventListener('keydown', e => { inp.dataset.kb = 1; if (e.shiftKey && /Arrow/.test(e.key)) { e.preventDefault(); const dir = /Right|Up/.test(e.key) ? 1 : -1; c.set(clamp(+inp.value + dir * c.st * 10, c.min, c.max)); paint(); } });
  inp.addEventListener('pointerdown', () => { delete inp.dataset.kb; });
  inp.addEventListener('change', () => { bus.emit('settle', k); });
  const r = wrap.querySelector('.rst'); r && r.addEventListener('click', () => { const b = base(); if (b != null) { c.set(b); paint(); } });
  const a = wrap.querySelector('.lk'); a && a.addEventListener('click', () => { ST.fprAuto = !ST.fprAuto; recompute(true); paint(); });
  paint(); bus.on('engine', paint);
  return paint;
}
function renderDesk(list) {
  DESK.list = list || DESK.list || [];
  const el = $('#desk');
  const lst = DESK.list.filter(k => CTL[k] && (!CTL[k].t || CTL[k].t === ST.mode || (CTL[k].t === 'design' && ST.mode === 'design')));
  if (!lst.length) { el.innerHTML = ''; layoutStage(); return; }
  if (!lst.includes(DESK.sel)) DESK.sel = lst[0];
  const one = LAY.cls !== 'wide' || LAY.short;
  let h = '';
  if (one && lst.length > 1) h += `<div class="chooser" role="group" aria-label="Choose a control">${lst.map(k => `<button type="button" data-k="${k}" aria-pressed="${k === DESK.sel}">${CTL[k].s || CTL[k].l}</button>`).join('')}</div>`;
  const shortL = !one && lst.length > 2 && stageRect().w < 980;
  h += `<div class="sliders" style="display:flex;gap:24px">${(one ? [DESK.sel] : lst).map(k => `<div style="flex:1;min-width:0">${sliderHTML(k, shortL && CTL[k].s ? { label: CTL[k].s2 || CTL[k].s } : null)}</div>`).join('')}</div>`;
  el.innerHTML = h;
  (one ? [DESK.sel] : lst).forEach(k => bindSlider(el, k));
  $$('.chooser button', el).forEach(b => b.addEventListener('click', () => { DESK.sel = b.dataset.k; renderDesk(); }));
  layoutStage();
}
/* positions of budget and desk inside the stage */
function layoutStage() {
  const a = $('#app'), b = $('#budget'), dk = $('#desk'), sr = stageRect(), lab = a.classList.contains('lab'), hero = a.classList.contains('hero');
  if (hero) { computeSafe(); return; }
  b.style.display = ''; dk.style.display = '';
  if (lab) {
    dk.style.display = 'none';
    if (LAY.cls === 'wide') { b.style.left = '16px'; b.style.right = (sr.w / 2 + 16) + 'px'; b.style.bottom = '16px'; }
    else b.style.display = 'none';
  } else if (LAY.short) {
    /* short landscape: a slim budget bar along the bottom, the one-slider desk above it, both clear of the tool column */
    b.style.left = '12px'; b.style.right = '64px'; b.style.bottom = '8px';
    dk.style.left = '12px'; dk.style.right = '64px'; dk.style.width = ''; dk.style.bottom = (b.offsetHeight + 12) + 'px';
  } else if (LAY.cls === 'wide') {
    b.style.left = '16px'; b.style.right = '16px'; b.style.bottom = '16px';
    dk.style.left = '16px'; dk.style.right = '76px'; dk.style.bottom = (b.offsetHeight + 28) + 'px'; dk.style.width = '';
  } else if (LAY.cls === 'pane') {
    const hasDesk = !!dk.innerHTML;
    const dw = hasDesk ? Math.min(340, sr.w * 0.42) : 0;
    /* the desk stays clear of the tool column on the right */
    b.style.left = '16px'; b.style.right = (hasDesk ? dw + 94 : 70) + 'px'; b.style.bottom = '34px';
    dk.style.right = '70px'; dk.style.left = 'auto'; dk.style.width = dw + 'px'; dk.style.bottom = '30px';
  } else {
    b.style.left = '12px'; b.style.right = '12px'; b.style.bottom = (dk.innerHTML ? dk.offsetHeight + 34 : 30) + 'px';
    dk.style.left = '12px'; dk.style.right = '12px'; dk.style.bottom = '28px'; dk.style.width = '';
  }
  computeSafe();
}
