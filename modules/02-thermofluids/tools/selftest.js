#!/usr/bin/env node
/* tools/selftest.js (DESIGN.md 9.3): loads gas.js, stage-sim.js and every concept file with no DOM,
   checks the physics reference values of 9.2, runs TF.stage.selfTest(), each concept's selfTest(),
   and validates concept metadata against 5.8 and knowledge-tree/tree.json. Exit code 1 on any failure.
   Usage: node tools/selftest.js [--quick] [--verbose] */
'use strict';
const fs = require('fs'), path = require('path');
const HERE = path.join(__dirname, '..'), SRC = path.join(HERE, 'src');
const QUICK = process.argv.includes('--quick'), VERBOSE = process.argv.includes('--verbose');
const t0 = Date.now();

// a bare TF with no DOM: touching document throws
const trap = new Proxy({}, { get(_, k) { throw new Error('document.' + String(k) + ' touched at load time'); } });
globalThis.window = { TF: {} };
Object.defineProperty(globalThis, 'document', { get() { return trap; }, configurable: true });
const TF = globalThis.window.TF;
TF.html = String.raw;
TF.clamp = (x, a, b) => x < a ? a : x > b ? b : x;
TF.lerp = (a, b, t) => a + (b - a) * t;
TF.fmt = (x, s) => Number(x).toPrecision(s || 3);
TF.concepts = []; TF.byId = {};
TF.registerConcept = d => { TF.byId[d.id] = d; TF.concepts.push(d); };
TF.theme = () => ({});
// the ramp lives in core.js; reproduce it for the stage self-test (it is checked against the same table)
const RAMP = [[-0.10, [0x24, 0x56, 0xc8]], [0, [0x3f, 0x9c, 0xff]], [0.15, [0x8f, 0xd0, 0xff]], [0.37, [0xff, 0xd9, 0xa0]], [0.60, [0xff, 0x9a, 0x3c]], [0.82, [0xff, 0x4f, 0x00]], [1.00, [0xff, 0xf1, 0xd6]]];
TF.rampRGB = (TK) => { const t = (TK - 288.15) / 1585; if (!(t > RAMP[0][0])) return RAMP[0][1].slice(); for (let i = 1; i < RAMP.length; i++) if (t <= RAMP[i][0]) { const a = RAMP[i - 1], b = RAMP[i], f = (t - a[0]) / (b[0] - a[0]); return [0, 1, 2].map(k => Math.round(a[1][k] + (b[1][k] - a[1][k]) * f)); } return RAMP[RAMP.length - 1][1].slice(); };

const failures = [], passes = [];
function load(rel, wrapped) {
  const code = fs.readFileSync(path.join(SRC, rel), 'utf8');
  try {
    if (wrapped) new Function('TF', 'window', code)(TF, globalThis.window);
    else new Function('window', 'globalThis', code)(globalThis.window, globalThis);
  } catch (e) { failures.push(['load ' + rel, e.message]); }
}
load('gas.js', false);
load('stage-sim.js', true);
const conceptDir = path.join(SRC, 'concepts');
const conceptFiles = fs.existsSync(conceptDir) ? fs.readdirSync(conceptDir).filter(f => /\.js$/.test(f)) : [];
['_shared-b.js', '_shared-c.js'].forEach(f => { if (conceptFiles.includes(f)) load('concepts/' + f, true); });
conceptFiles.filter(f => !f.startsWith('_')).forEach(f => load('concepts/' + f, true));

function near(name, got, want, tol, abs) {
  const ok = typeof got === 'number' && isFinite(got) && (abs ? Math.abs(got - want) <= tol : Math.abs(got - want) <= Math.abs(want) * tol);
  (ok ? passes : failures).push([name, 'got ' + (typeof got === 'number' ? +got.toPrecision(6) : got) + ', want ' + want + (abs ? ' ±' + tol : ' (rel ' + tol + ')')]);
}
const R = 5e-4, D = Math.PI / 180, g = TF.gas;

/* ---------------- 9.2 reference values */
near('T/T0 at M2', g.T_T0(2), 0.5556, R); near('p/p0 at M2', g.p_p0(2), 0.1278, R); near('A/A* at M2', g.A_Astar(2), 1.6875, R); near('nu(2) deg', g.nu(2) / D, 26.380, R);
near('M from A/A*=2 subsonic', g.M_from_A(2, false), 0.3059, R); near('M from A/A*=2 supersonic', g.M_from_A(2, true), 2.1972, R);
near('flow function M1 g1.4', g.flowFn(1, 1.4, 287), 0.04041, R); near('flow function M1 g1.333', g.flowFn(1, 1.333, 287), 0.03974, R);
const ns = g.shock(2); near('shock M2', ns.M2, 0.5774, R); near('shock p', ns.p, 4.5, R); near('shock rho', ns.rho, 2.6667, R); near('shock T', ns.T, 1.6875, R); near('shock p0', ns.p0, 0.7209, R);
const ob = g.oblique(2, 10 * D); near('oblique beta', ob.beta / D, 39.31, R); near('oblique M2', ob.M2, 1.6405, R); near('oblique p', ob.p, 1.7066, R); near('oblique p0', ob.p0, 0.9846, R);
const tm = g.thetaMax(2); near('theta max', tm.theta / D, 22.97, R); near('beta at theta max', tm.beta / D, 64.67, R);
const Mpm = g.M_from_nu(g.nu(2) + 10 * D); near('PM M after 10 deg', Mpm, 2.385, R); near('PM p ratio', g.p_p0(Mpm) / g.p_p0(2), 0.548, 1e-3); near('PM T ratio', g.T_T0(Mpm) / g.T_T0(2), 0.842, 1e-3);
near('nu max deg', (Math.sqrt(6) - 1) * 90, 130.45, R);
near('pitot recovery M2', g.shock(2).p0, 0.7209, 2e-3);
{ const o = g.oblique(2, 16.25 * D); near('one-ramp recovery', o.p0 * g.shock(o.M2).p0, 0.903, 2e-3, true); }
{ const a = g.oblique(2, 10.5 * D), b = g.oblique(a.M2, 11 * D); near('two-ramp recovery', a.p0 * b.p0 * g.shock(b.M2).p0, 0.957, 2e-3, true); }
{ const n = g.nozzle(2, 0.5); near('AR2 pb1', n.pb1, 0.9372, R); near('AR2 pb2', n.pb2, 0.5134, R); near('AR2 pb3', n.pb3, 0.0939, 1e-3); }
{ const n = g.nozzle(2, 0.75); near('AR2 pb0.75 shock A/At', n.As_At, 1.4003, R); near('AR2 pb0.75 M ahead', n.Mshock, 1.7635, R); near('AR2 pb0.75 p0 ratio', n.p0r, 0.8287, R); near('AR2 pb0.75 exit M', n.Me, 0.3803, R); }
{ const n = g.nozzle(1.6875, 0.5); near('AR1.6875 pb1', n.pb1, 0.9088, R); near('AR1.6875 pb2', n.pb2, 0.5751, R); near('AR1.6875 pb3', n.pb3, 0.1278, R); }
[[0.2, 14.533], [0.3, 5.2993], [0.5, 1.0691], [2, 0.3050], [3, 0.5222]].forEach(([M, v]) => near('Fanno 4fL*/D M' + M, g.fanno(M).fLD, v, R));
[[0.2, 0.1736], [0.25, 0.2568], [0.3, 0.3469], [0.5, 0.6914]].forEach(([M, v]) => near('Rayleigh T0/T0* M' + M, g.rayleigh(M).T0, v, R));
near('Rayleigh p0/p0* M0.2', g.rayleigh(0.2).p0, 1.2346, R);
{ const r = 2.081, f = M => { const a = g.rayleigh(M), Me = g.M_from_T0(a.T0 * r, false); return { Me, loss: 1 - g.rayleigh(Me).p0 / a.p0 }; };
  const a = f(0.3); near('combustor exit M from 0.3', a.Me, 0.52, 5e-3); near('combustor p0 loss from 0.3 (%)', 100 * a.loss, 7.78, 0.01, true); near('combustor p0 loss from 0.05 (%)', 100 * f(0.05).loss, 0.19, 0.01, true);
  near('thermal choking inlet M', g.bisect(M => g.rayleigh(M).T0 * r - 1, 0.05, 0.99), 0.373, 1e-3, true); }
near('Fanno-Rayleigh second crossing M', g.shock(2).M2, 0.5774, R); near('Fanno-Rayleigh ds/cp', g.shock(2).ds_R * 0.4 / 1.4, 0.0935, 1e-3);
{ const A = TF.nasa.AIR; [[300, 1003.3, 1.4008], [1000, 1142.5, 1.3356], [1700, 1228.5, 1.3049]].forEach(([T, cp, ga]) => { const m = TF.nasa.mix(A, T); near('air cp ' + T + ' K', m.cp, cp, 2e-3); near('air gamma ' + T + ' K', m.gamma, ga, R); });
  near('air h(1700)-h(288.15) kJ/kg', TF.nasa.dh(A, 288.15, 1700) / 1000, 1591.2, 2e-3); near('const-cp h rise kJ/kg', 1004.5 * (1700 - 288.15) / 1000, 1418.9, R);
  const P = TF.nasa.products(0.4), m = TF.nasa.mix(P.X, 1873); near('products cp', m.cp, 1310, 5e-3); near('products gamma', m.gamma, 1.281, 5e-3); near('products a', Math.sqrt(m.gamma * m.R * 1873), 830, 5e-3); }
{ const T1 = 288.15, T2s = T1 * Math.pow(40, 0.4 / 1.4), T2 = T1 + (T2s - T1) / 0.88; near('compressor T02s', T2s, 826.7, R); near('compressor T02', T2, 900.1, R);
  near('compressor w kJ/kg (cp 1005)', 1005 * (T2 - T1) / 1000, 615.1, 5e-4 * 1.2); near('compressor ds J/kgK', 1005 * Math.log(T2 / T1) - 287 * Math.log(40), 86.06, 1e-3); }
near('pump to 4 bar from 293.15 K', 293.15 * Math.pow(4, 0.2857), 435.6, R); near('tank 8 to 4 bar from 293.15 K', 293.15 * Math.pow(0.5, 0.2857), 240.5, R);
near('two blocks final T', 450, 450, R); near('two blocks dS J/K', 1000 * (Math.log(450 / 600) + Math.log(450 / 300)), 117.8, 1e-3); near('reversible final T', Math.sqrt(600 * 300), 424.3, R); near('reversible work kJ', 900 - 2 * Math.sqrt(600 * 300), 51.5, 2e-3);
near('Blasius d99 mm', TF.bl.lam(0.1, 30, 1.46e-5).d99 * 1000, 1.10, 0.02); near('turbulent delta mm', TF.bl.turb(1, 100, 1.46e-5).d99 * 1000, 15.9, 0.02); near('turbulent cf', TF.bl.turb(1, 100, 1.46e-5).cf, 0.00254, 0.02);
{ const n = 2000, xs = [], U = []; for (let i = 0; i <= n; i++) { xs.push(i / n); U.push(1 - i / n); } const th = TF.bl.thwaites(xs, U, 1e-5); near('Thwaites separation x/L', xs[th.sep], 0.1235, 0.01); }
{ const n = 400, xs = [], U = [], nu = 1.46e-5; for (let i = 0; i < n; i++) { xs.push((i + 0.5) / n); U.push(100); } const b = TF.bl.march(xs, U, nu, {}); near('march transition x m', b.xTrans, 0.075, 0.03); near('march delta(1 m) mm', b.delta[n - 1] * 1000, 15.2, 0.03); }
{ const n = 400, nu = 1.46e-5, run = (k, trip) => { const xs = [], U = []; for (let i = 0; i < n; i++) { const x = (i + 0.5) / n; xs.push(x); U.push(20 * (1 - k * x)); } return TF.bl.march(xs, U, nu, { trip }); };
  near('adverse k0.4 laminar separation x/L', run(0.4, 'auto').xSep, 0.31, 0.03); const t4 = run(0.4, 'turbulent'); (t4.xSep === null ? passes : failures).push(['tripped k0.4 stays attached', 'xSep ' + t4.xSep]); near('tripped k0.6 separation x/L', run(0.6, 'turbulent').xSep, 0.757, 0.03); }
near('log law u+ at y+ 1000', TF.bl.uplus(1000), 21.85, R);
near('Joukowski Cl e0.08 k0.05 a5', TF.foil.surface(0.08, 0.05, 5 * D).cl, 0.8994, R); near('Joukowski Cl e0.1 k0 a8', TF.foil.surface(0.1, 0, 8 * D).cl, 0.954, 1e-3);
[[0, 11.97], [0.05, 10.61], [0.1, 9.23]].forEach(([k, a]) => near('stall angle k' + k, TF.foil.alphaStall(0.08, k) / D, a, 1e-3));
{ const c = TF.cascade({}); near('cascade a1', c.a1, 50, R); near('cascade a2', c.a2, 27.82, R); near('cascade de Haller', c.deHaller, 0.7268, R); near('cascade DF', c.DF, 0.4510, R);
  const c8 = TF.cascade({ incidence: 8 }); near('cascade DF at +8', c8.DF, 0.6376, R); (c8.stalled ? passes : failures).push(['cascade +8 flagged stalled', String(c8.stalled)]); }
function runQ(opts, maxIt) { const s = TF.q1d(opts); let k = 0; while (k < maxIt && s.residual > 1e-10 && s.alive) { s.step(); k++; } const m = s.mdot(), M = s.mach(); return { s, mdot: m.reduce((a, b) => a + b, 0) / m.length, mdotOut: m[m.length - 1], peak: Math.max.apply(null, M), it: k }; }
if (!QUICK) {
  const q = [100, 200, 400].map(N => runQ({ N, cfl: 0.8 }, 40000));
  const want = [[0.70003, 1.555], [0.69257, 1.768], [0.68870, 1.902]];
  q.forEach((r, i) => { near('q1d N' + [100, 200, 400][i] + ' mdot', r.mdot, want[i][0], 2e-3); near('q1d N' + [100, 200, 400][i] + ' peak M', r.peak, want[i][1], 2e-3); });
  const f1 = q[2].mdot, f2 = q[1].mdot, f3 = q[0].mdot, p = Math.log((f3 - f2) / (f2 - f1)) / Math.log(2), ext = f1 + (f1 - f2) / (Math.pow(2, p) - 1), gci = 1.25 * Math.abs((f2 - f1) / f1) / (Math.pow(2, p) - 1) * 100;
  near('GCI observed order', p, 0.947, 5e-3); near('GCI extrapolated', ext, 0.6845, 1e-3); near('GCI %', gci, 0.757, 0.02);
  const q2 = runQ({ N: 100, cfl: 0.5, order: 2 }, 40000); near('q1d 2nd order mdot', q2.mdot, 0.68613, 3e-3); near('q1d 2nd order peak M', q2.peak, 1.929, 3e-3); near('q1d 2nd order shock x', q2.s.shockX(), 2.10, 3e-3 * 10);
  const bad = TF.q1d({ N: 100, cfl: 1.3 }); let died = false, r0 = null; for (let k = 0; k < 60; k++) { const ok = bad.step(); if (!ok || !isFinite(bad.residual)) { died = true; break; } if (r0 === null) r0 = bad.residual; } if (!died && bad.residual > 1) died = true;
  (died ? passes : failures).push(['q1d CFL 1.3 fails visibly within 60 iterations', 'alive ' + bad.alive + ', residual ' + bad.residual]);
}
{ const c = TF.cycle({}); const want = { inlet: 0.8, fan: 3.5, compressor: 2.1, combustor: 19.4, turbines: 3.6, exhaustHeat: 17.7, jetKE: 13.6, thrust: 39.3 };
  for (const k in want) near('cycle ' + k + ' %', c.pct[k], want[k], 0.06, true); near('cycle sum', c.sum, 100, 1e-6, true);
  const c20 = TF.cycle({ OPR: 20 }); near('cycle OPR20 combustor', c20.pct.combustor, 21.2, 0.06, true); near('cycle OPR20 thrust', c20.pct.thrust, 35.4, 0.06, true);
  const cp = TF.cycle({ ef: 1, ec: 1, et: 1, pin: 1, pb: 1 }); near('perfect thrust', cp.pct.thrust, 43.0, 0.06, true); near('perfect jet', cp.pct.jetKE, 26.1, 0.06, true); near('perfect exhaust', cp.pct.exhaustHeat, 11.0, 0.06, true); near('perfect combustor', cp.pct.combustor, 19.9, 0.06, true); }
{ const nu = 2.77e-6, eps = Math.pow(10, 3) / 0.003, eta = Math.pow(nu * nu * nu / eps, 0.25); near('Kolmogorov eta um', eta * 1e6, 2.83, 0.01); near('Kolmogorov tau us', Math.sqrt(nu / eps) * 1e6, 2.9, 0.01); near('L/eta', 0.003 / eta, 1061, 0.01); near('DNS points for Re x10', Math.pow(10, 9 / 4), 178, 0.01); }

/* ---------------- stage self-test (9.3 step 3) */
if (TF.stage && TF.stage.selfTest) {
  try { TF.stage.selfTest().forEach(r => (r.ok ? passes : failures).push(['stage: ' + r.name, r.msg || ''])); } catch (e) { failures.push(['stage selfTest threw', e.stack]); }
}

/* ---------------- concept self-tests and metadata (9.3 steps 4, 5) */
const ROUTE = ['t4', 't1', 't2', 't3', 't5', 't11', 't6', 't8', 't9', 't10', 't13', 't12', 't7', 't14'];
const META = { t4: [1, 1, 'Bernoulli'], t1: [1, 2, 'First law'], t2: [1, 2, 'Entropy'], t3: [1, 2, 'Gas properties'], t5: [2, 2, 'Control volumes'], t11: [2, 2, 'Airfoils & cascades'], t6: [2, 3, 'Boundary layers'], t8: [3, 3, 'Fast air'], t9: [3, 3, 'Shocks'], t10: [3, 3, 'Friction & heat'], t13: [4, 4, 'Exergy'], t12: [5, 3, 'CFD'], t7: [5, 4, 'Turbulence'], t14: [5, 5, 'LES & DNS'] };
let tree = null;
try { const t = JSON.parse(fs.readFileSync(path.join(HERE, '..', '..', 'knowledge-tree', 'tree.json'), 'utf8')); tree = {}; t.modules.forEach(m => m.concepts.forEach(c => { tree[c.id] = c; })); } catch (e) { failures.push(['read tree.json', e.message]); }
const missing = [], stubs = [];
ROUTE.forEach(id => {
  const c = TF.byId[id];
  if (!c) { missing.push(id); return; }
  if (c.selfTest) { try { (c.selfTest() || []).forEach(r => near(id + ': ' + r.name, r.got, r.want, r.tol === undefined ? 1e-3 : r.tol, !!r.abs)); } catch (e) { failures.push([id + ' selfTest threw', e.message]); } }
  if (c.stub) { stubs.push(id); return; }
  const m = META[id], problems = [];
  if (c.chapter !== m[0]) problems.push('chapter ' + c.chapter + ' != ' + m[0]);
  if (c.level !== m[1]) problems.push('level ' + c.level + ' != ' + m[1]);
  if (tree && tree[id]) { if (c.title !== tree[id].name) problems.push('title "' + c.title + '" != tree "' + tree[id].name + '"'); if (c.level !== tree[id].level) problems.push('level != tree'); const tp = (tree[id].prerequisites || []).slice().sort().join(','), cp = (c.prereqs || []).slice().sort().join(','); if (tp !== cp) problems.push('prereqs [' + cp + '] != tree [' + tp + ']'); }
  if (!c.short || c.short.length > 16) problems.push('short missing or over 16 characters');
  const s = c.sections || {};
  ['hook', 'intuition', 'engine', 'maths', 'tryit', 'deeper'].forEach(k => { if (!s[k] || s[k].length < 40) problems.push('section ' + k + ' missing'); });
  if (!c.analogy) problems.push('no analogy');
  if (!/class="surprise"/.test(s.intuition || '')) problems.push('no .surprise in intuition');
  if (!c.beats || !c.beats.engine) problems.push('no engine beat');
  const steps = ((s.maths || '').match(/class="step"/g) || []).length; if (steps < 3) problems.push('only ' + steps + ' maths steps');
  const bad = ((s.maths || '').match(/<div class="step">[\s\S]*?(?=<div class="step">|$)/g) || []).filter(st => !/class="before"/.test(st) || !/class="after"/.test(st)).length; if (bad) problems.push(bad + ' maths steps without before/after words');
  if (!/class="worked"/.test(Object.values(s).join(''))) problems.push('no worked example');
  const q = c.quiz || []; if (q.length < 3 || q.length > 5) problems.push(q.length + ' quiz questions');
  q.forEach((qq, i) => { if (qq.options) { qq.options.forEach((o, j) => { if (!o.why) problems.push('quiz ' + (i + 1) + ' option ' + (j + 1) + ' has no why'); }); if (qq.options.filter(o => o.ok).length !== 1) problems.push('quiz ' + (i + 1) + ' needs exactly one right option'); } else if (!qq.numeric || !qq.why) problems.push('quiz ' + (i + 1) + ' numeric without answer/why'); });
  const refs = ((s.deeper || '').match(/<li/g) || []).length; if (!/class="refs"/.test(s.deeper || '') || refs < 2) problems.push('fewer than 2 references in .refs');
  const preds = Object.keys(c.predicts || {}); if (!preds.length || !Object.values(c.sections || {}).join('').includes('data-predict')) problems.push('no predict block');
  if (!Object.keys(c.widgets || {}).length) problems.push('no widget');
  Object.entries(c.widgets || {}).forEach(([wid, w]) => { if (!wid.startsWith(id + '-')) problems.push('widget id ' + wid + ' lacks prefix'); if (typeof w.mount !== 'function') problems.push('widget ' + wid + ' has no mount'); });
  if (problems.length) failures.push([id + ' metadata', problems.join('; ')]); else passes.push([id + ' metadata complete', '']);
});
if (missing.length) failures.push(['concepts missing', missing.join(', ')]);

const secs = ((Date.now() - t0) / 1000).toFixed(1);
if (VERBOSE) passes.forEach(p => console.log('  ok   ' + p[0] + (p[1] ? '  (' + p[1] + ')' : '')));
failures.forEach(f => console.log('  FAIL ' + f[0] + (f[1] ? ': ' + f[1] : '')));
console.log('selftest: ' + passes.length + ' passed, ' + failures.length + ' failed' + (stubs.length ? ', ' + stubs.length + ' stub concepts (' + stubs.join(', ') + ')' : '') + ' in ' + secs + ' s');
process.exit(failures.length ? 1 : 0);
