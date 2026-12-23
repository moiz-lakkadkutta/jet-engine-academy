#!/usr/bin/env node
// t3 referee (plan v2 rule 11): every ESN 011 value the unit computes by the learner's method, against the course engine model, and
// the main numbers again by hand from typed inputs.   node modules/02-thermofluids/lessons/t3/test/referee.mjs
// The model's atmosphere uses the same gas law, so its density shows a slip in arithmetic, not independent proof: the hand rows and
// the published table do that. check.mjs's MODEL has no cruise entries (kit change request), so this unit referees here.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { ROOT } from '../../../../../kit/lesson/paths.mjs';
const require = createRequire(import.meta.url);
const JetRef = require(ROOT + 'kit/reference/reference.js'), M = require(ROOT + 'knowledge-tree/src/physics-model.js');
const ctx = { JetRef, console }; ctx.window = ctx; ctx.LP = { ref: k => JetRef.get(k) }; vm.createContext(ctx);
vm.runInContext(readFileSync(new URL('../calc.js', import.meta.url), 'utf8'), ctx);
const T = ctx.T3, eng = M.design(), run = (c, l) => M.run(eng, M.CONDS[c], l, M.buildTable(eng, M.CONDS[c])), cr = run('cruise', 0.6), to = run('takeoff', 1);
let fails = 0, rows = 0;
const row = (name, a, b, tol, what = 'model') => { rows++; const e = (a - b) / b, ok = Math.abs(e) <= tol; if (!ok) fails++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: unit ${a.toPrecision(5)}, ${what} ${b.toPrecision(5)}, ${(100 * e).toFixed(2)} % (allowed ${+(100 * tol).toPrecision(3)} %)`); };
const claim = (name, ok, info) => { rows++; if (!ok) fails++; console.log(`${ok ? 'ok  ' : 'FAIL'} claim: ${name} (${info})`); };
const cpM = (t, f = 0) => M.h(t + 0.5, f) - M.h(t - 0.5, f), a0 = cr.st['0'];
row('outside air at cruise (K)', T.T0, a0.T, 0.0005); row('outside pressure at cruise (Pa)', T.p0, a0.P, 0.001);
row('density at cruise (kg/m³), from the learner’s rounded inputs', T.rhoC, a0.P / (M.R * a0.T), 0.001);
row('air taken in at take-off (kg/s)', T.Wto, to.st['2'].W, 0.002); row('air taken in at cruise (kg/s)', T.Wcr, cr.st['2'].W, 0.002);
const c2 = cr.st['2'], t2 = to.st['2'];
row('density brought to rest at the fan, share of take-off', T.ram, (c2.P / c2.T) / (t2.P / t2.T), 0.02);
row('cp at 288.15 K', T.cpc, cpM(288.15), 0.001); row('cp at the compressor exit', T.cph, cpM(T.T3), 0.001);
for (const [K, c] of T.A.CURVE) row(`curve: cp at ${K} K`, c, cpM(K), 0.0005);
row('core compression work (kJ/kg)', T.w, (M.h(T.T3, 0) - M.h(T.A.TSL, 0)) / 1000, 0.01);
claim('"about 0.1 %" between the two cold values of cp', Math.abs(T.cpc / T.cp - 1) < 0.002, `${T.cpc} and ${T.cp}`);
claim('the average of the ends is less than 1 % too high here', T.cpm > (M.h(T.T3, 0) - M.h(T.A.TSL, 0)) / T.dT && T.w / ((M.h(T.T3, 0) - M.h(T.A.TSL, 0)) / 1000) < 1.01, 'against the model');
const st = Object.entries(to.st).filter(([, s]) => s.T && Math.abs(s.T - T.A.TIN) < 1).map(([k, s]) => `${k}: ${s.T.toFixed(1)} K, ${(s.P / 1000).toFixed(1)} kPa`);
claim('the cooler’s air is ESN 011’s booster exit at take-off, rounded', st.some(x => /23[234]\.\d kPa/.test(x)), st.join('; '));
/* mean cp skill: the average of two end values against the exact mean, over the ranges the problems draw */
const skills = readFileSync(new URL('../skills.js', import.meta.url), 'utf8'), tab = n => eval('({' + skills.match(new RegExp(`const ${n} = \\{([^}]*)\\}`))[1] + '})');
for (const [n, far] of [['AIR', 0], ['BURNT', 0.02]]) { const t = tab(n); let w = 0; for (const [K, c] of Object.entries(t)) if (+K > 200) w = Math.max(w, Math.abs(c / cpM(+K, far) - 1)); claim(`${n}: every cp in the table is the model’s`, w < 0.001, `worst ${(100 * w).toFixed(3)} %`); }
const worst = (far, lo, hi) => { let w = 0; for (let a = lo[0]; a <= lo[1]; a += 5) for (let b = hi[0]; b <= hi[1]; b += 5) w = Math.max(w, Math.abs((cpM(a, far) + cpM(b, far)) / 2 / ((M.h(b, far) - M.h(a, far)) / (b - a)) - 1)); return w; };
for (const [n, ...x] of [['compressor', 0, [285, 305], [760, 920]], ['air heater', 0, [290, 330], [720, 900]], ['turbine', 0.02, [950, 1050], [1480, 1650]], ['exhaust', 0.02, [420, 480], [800, 900]]]) { const w = worst(...x); claim(`${n}: "within 1 % of the exact value"`, w < 0.01, `worst ${(100 * w).toFixed(2)} %`); }
row('exact work of that compression (kJ/kg)', T.A.WX, (M.h(T.T3, 0) - M.h(T.A.TSL, 0)) / 1000, 0.0002); claim('the climb in cp adds about 5 %, the average of the ends about 6 %', Math.round(T.climb) === 5 && Math.round(T.over) === 6, `${T.climb.toFixed(2)} and ${T.over.toFixed(2)} %`);
for (const [n, lo, hi] of [['compressor', [285, 305], [760, 920]], ['air heater', [290, 330], [720, 900]]]) { let a = 9, b = 0; for (let x = lo[0]; x <= lo[1]; x += 5) for (let y = hi[0]; y <= hi[1]; y += 5) { const e = 100 * (1 - cpM(x) * (y - x) / (M.h(y, 0) - M.h(x, 0))); a = Math.min(a, e); b = Math.max(b, e); } claim(`${n}: the cold cp gives 3 to 5 % less than the exact value`, a > 2.5 && b < 5.5, `${a.toFixed(2)} to ${b.toFixed(2)} %`); }
/* panel round 1 */
claim('Do: inlet area at a set Mach number goes with √T ÷ p, smallest at 2 rows', [0, 1, 2, 3, 4, 5, 6, 7, 8].reduce((b, n) => Math.sqrt(T.coolT(n)) / T.coolP(n) < Math.sqrt(T.coolT(b)) / T.coolP(b) ? n : b, 0) === 2, [1, 2, 3].map(n => (Math.sqrt(T.coolT(n)) / T.coolP(n)).toFixed(4)).join(', '));
claim('"the air piles up in front of it, and that gains more than the slower fan loses"', T.ram * T.N > T.left && T.share > T.left, `${(T.ram / T.left).toFixed(2)} × ${T.N.toFixed(2)} is above 1`);
claim('those two effects give about 35 %, below the real share', Math.round(100 * T.ramN) === 35 && T.share > T.ramN, `${(100 * T.ramN).toFixed(1)} and ${(100 * T.share).toFixed(1)} %`);
claim('the temperature in kelvin falls by about a quarter, the pressure by more', Math.abs(1 - T.Tc / T.A.TSL - 0.25) < 0.02 && 1 - T.pr > 0.7, `${(100 * (1 - T.Tc / T.A.TSL)).toFixed(1)} % and ${(100 * (1 - T.pr)).toFixed(1)} %`);
row('exam depth: Ru ÷ M for air', 8314 / 28.97, T.R, 0.0005, 'JetRef'); row('exam depth: cp at the middle temperature', T.A.CPMID, cpM((T.A.TSL + T.T3) / 2), 0.0002);
claim('exam depth: cp at the middle is a little too low, the average of the ends a little too high', T.wMid < T.A.WX && T.w > T.A.WX && T.A.WX - T.wMid < 4 && T.w - T.A.WX < 6, `${T.wMid.toFixed(1)}, ${T.A.WX}, ${T.w.toFixed(1)}`);
claim('exam depth: γ = 1 + 2 ÷ n for 3 and 5', Math.abs(1 + 2 / 3 - T.gamHe) < 0.003 && Math.abs(1 + 2 / 5 - T.gam) < 0.002, `${T.gamHe.toFixed(3)}, ${T.gam.toFixed(3)}`);
/* t3.exam's γ: from the Shomate equations of the NIST WebBook (J/(mol·K), 298 K up), at the middle of the drawn temperatures, 45 to 90 °C */
{ const sh = ([a, b, d, e, g], K) => { const t = K / 1000; return a + b * t + d * t * t + e * t ** 3 + g / t / t; }, gamma = (s, K) => { const c = sh(s, K); return c / (c - 8.314); };
  for (const [n, s, lo, hi] of [['methane', [-0.703029, 108.4773, -42.52157, 5.862788, 0.678565], 1.275, 1.29], ['carbon dioxide', [24.99735, 55.18696, -33.69137, 7.948387, -0.136638], 1.265, 1.28]]) { const g = [318, 363].map(K => gamma(s, K)); claim(`exam: ${n}’s mean γ is drawn near its real value`, g.every(x => x > lo - 0.012 && x < hi + 0.012), `${g.map(x => x.toFixed(3)).join(' to ')}, drawn ${lo} to ${hi}`); } }
/* panel round 2: the enthalpy table of the third exam problem, and a straight line between its rows; burnt gas's γ at the drawn temperatures */
{ const t = tab('HAIR'), K = Object.keys(t).map(Number), dev = Math.max(...K.map(k => Math.abs(t[k] - M.h(k, 0) / 1000))); claim('exam: every h in the table is the model’s, to 0.1 kJ/kg', dev < 0.051, `worst ${dev.toFixed(3)} kJ/kg`);
  { const A = tab('AIR'), cp = T => { const a = Math.floor(T / 100) * 100, f = (T - a) / 100; return f ? A[a] * (1 - f) + A[a + 100] * f : A[a]; }, h = T => { const a = Math.floor(T / 50) * 50; return t[a] + (T - a) / 50 * (t[a + 50] - t[a]); };
    let s = 0, lo = 9, hi = -9; for (const T1 of [280, 290, 300, 310]) for (const b of [700, 750, 800, 850, 900]) { let x = 0; for (let k = T1; k < b; k++) x += cp(k + 0.5) / 1000; s = Math.max(s, Math.abs(x / (t[b] - t[T1]) - 1)); }
    claim('exam: the h table is the climb of the cp table AIR, within 0.05 %', s < 0.0005, `worst ${(100 * s).toFixed(3)} %`);
    for (const T1 of [280, 290, 300, 310]) for (let T2 = 712; T2 <= 888; T2++) { const e = (cp(T1) + cp(T2)) / 2 * (T2 - T1) / 1000 / (h(T2) - t[T1]) - 1; lo = Math.min(lo, e); hi = Math.max(hi, e); } claim('exam: the average of the end cps gives a rise 0.6 to 0.9 % higher', lo > 0.0055 && hi < 0.0095, `${(100 * lo).toFixed(2)} to ${(100 * hi).toFixed(2)} %`); }
  let w = 0; for (const lo of [700, 750, 800, 850]) for (let x = 1; x < 50; x++) { const h = M.h(lo + x, 0) / 1000; w = Math.max(w, Math.abs((t[lo] + x / 50 * (t[lo + 50] - t[lo])) / h - 1)); } claim('exam: a straight line between two rows is within 0.02 %', w < 0.0002, `worst ${(100 * w).toFixed(3)} %`);
  claim('exam: h of air near the published table (Çengel, Table A-17: 300.19 at 300 K, 821.95 at 800 K; from memory)', Math.abs(t[300] - 300.19) < 0.4 && Math.abs(t[800] - 821.95) < 0.4, `${t[300]}, ${t[800]}`);
  const g = [900, 1300, 1700].map(k => cpM(k, 0.02) / (cpM(k, 0.02) - 287.1)); claim('burnt gas, 900 to 1,700 K: γ falls from about 1.33 to 1.29', Math.abs(g[0] - 1.33) < 0.006 && Math.abs(g[2] - 1.29) < 0.006 && g[1] < g[0], g.map(x => x.toFixed(3)).join(', ')); }
claim('Do: the density shown is the one from the printed temperature and pressure', T.rows.every(n => Math.abs(T.rho(n) - T.coolP(n) * 1000 / (T.R * T.gaugeT(n))) < 1e-9), T.rows.map(n => T.rho(n).toFixed(3)).join(' '));
/* by hand: typed inputs, no calc.js */
row('hand: 23,840 ÷ (287.05 × 218.8)', T.rhoC, 23840 / (287.05 * 218.8), 1e-6, 'hand'); row('hand: 101,325 ÷ (287.05 × 288.15)', T.rho0, 101325 / (287.05 * 288.15), 1e-6, 'hand');
row('ISA table: density at sea level (kg/m³)', T.rho0, 1.225, 1e-4, 'table'); row('ISA: 0.3796 kg/m³ at 35,000 ft', T.rhoC, 0.3796, 0.001, 'table');
row('hand: helium, 5,193 ÷ 3,116', T.gamHe, 5193 / 3116, 1e-9, 'hand'); row('hand: 1,062 × (899.6 − 288.15) ÷ 1,000', T.w, 1062 * (899.6 - 288.15) / 1000, 0.0005, 'hand');
row('hand: the bag, 101.325 ÷ 75.26', T.grow, 101.325 / 75.26, 0.001, 'hand');
let best = -1, dens = 0; for (let n = 0; n <= 8; n++) { const d = (233 - 6 * n) * 1000 / (287.05 * +(288.15 + 89.85 / 2 ** n).toFixed(1)); /* the temperature as printed: the page shows what the learner can work out */ if (d > dens) { dens = d; best = n; } }
claim('Do: the scan’s best is 3 rows', best === 3 && T.best === 3, `${best} rows, ${dens.toFixed(4)} kg/m³`); row('Do: density at the best (kg/m³)', T.rho(3), dens, 1e-9, 'scan');
claim('Do: rows 2, 3 and 4 are within 1 %', Math.min(T.rho(2), T.rho(4)) / T.rho(3) > 0.99, `${T.rho(2).toFixed(3)}, ${T.rho(3).toFixed(3)}, ${T.rho(4).toFixed(3)}`);
/* real air, from the published table (Perry 6th ed. p. 3-162): Z at 40 bar, and at 10 and 20 bar near room temperature */
claim('real air at 40 bar and 900 K takes about 1.3 to 1.5 % more room', [1.0134, 1.0157, 1.0142].every(z => z > 1.0125 && z < 1.016), 'Z 1.0134 at 900 K (CoolProp 8.1.0, by the referee); Perry 1.0157 at 800 K, 1.0142 at 1,000 K');
claim('air vessels up to 2 MPa near 300 K are within 0.6 %', Math.max(1 - 0.995, 1 - 0.9974) < 0.006, 'Z 0.9974 and 0.9950');
claim('nitrogen up to 2 MPa, 288-360 K, within 0.6 %; helium at up to 0.4 MPa within 0.3 %', 1 - 0.995182 < 0.006 && 0.00256 * 0.8 < 0.003, 'NIST WebBook: N₂ 0.9952 to 1.0037 at 2 MPa; He 1.0026 at 0.5 MPa');
console.log(fails ? `referee: ${fails} failed of ${rows}` : `referee: all ${rows} passed`); process.exit(fails ? 1 : 0);
