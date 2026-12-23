// t2 referee (plan v2 rule 11): every ESN 011 value the unit computes by the learner's method, against the course engine
// model.   node modules/02-thermofluids/lessons/t2/test/referee.mjs
// check.mjs's MODEL has no cruise or fan-exit entries (kit change request), so this unit referees here. It also checks the
// claims the lesson makes about its own simplifications, and recomputes the main numbers by hand from typed inputs.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { ROOT } from '../../../../../kit/lesson/paths.mjs';
const require = createRequire(import.meta.url);
const JetRef = require(ROOT + 'kit/reference/reference.js'), M = require(ROOT + 'knowledge-tree/src/physics-model.js'), { T_REF } = require(ROOT + 'kit/physics/gas.js');
const ctx = { JetRef, console }; ctx.window = ctx; ctx.LP = { ref: k => JetRef.get(k) }; vm.createContext(ctx);
vm.runInContext(readFileSync(new URL('../calc.js', import.meta.url), 'utf8'), ctx);
const T = ctx.T2, eng = M.design(), run = (c, l) => M.run(eng, M.CONDS[c], l, M.buildTable(eng, M.CONDS[c])), cr = run('cruise', 0.6), to = run('takeoff', 1);
let fails = 0, rows = 0;
const row = (name, a, b, tol, what = 'model') => { rows++; const e = (a - b) / b, ok = Math.abs(e) <= tol; if (!ok) fails++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: unit ${a.toPrecision(5)}, ${what} ${b.toPrecision(5)}, ${(100 * e).toFixed(2)} % (allowed ${100 * tol} %)`); };
const claim = (name, ok, info) => { rows++; if (!ok) fails++; console.log(`${ok ? 'ok  ' : 'FAIL'} claim: ${name} (${info})`); };
const sOf = (st, a, b) => M.phi(st[b].T, st[b].f) - M.phi(st[a].T, st[a].f) - M.R * Math.log(st[b].P / st[a].P);
/* the bill at cruise */
row('fuel power (MW)', T.fuel, cr.perf.fuelPower / 1e6, 0.001);
row('outside air at cruise (K)', T.Tc, cr.st['0'].T, 0.001);
row('flight speed (m/s)', T.V, cr.perf.V0, 0.002);
row('thrust power (MW)', T.thrust, cr.perf.thrustPower / 1e6, 0.002);
row('not thrust: wake + warm exhaust (MW)', T.rest, (cr.perf.wakeKE + cr.perf.exhaustHeat) / 1e6, 0.002);
row('turbine inlet gas T4 (K)', T.Th, cr.st['4'].T, 0.001);
row('least heat that must leave (MW)', T.least, cr.perf.fuelPower / 1e6 * cr.st['0'].T / cr.st['4'].T, 0.001);
/* the fan at take-off, bypass side: variable cp in the model, constant cold cp here */
const fan = to.st, dsM = sOf(fan, '2', '13');
row('fan inlet (K)', T.T1, fan['2'].T, 1e-6);
row('fan exit (K)', T.T2, fan['13'].T, 0.0005);
row('fan entropy rise (J/(kg K))', T.ds, dsM, 0.01);
const Tp = M.TofPhi(M.phi(fan['2'].T, 0) + M.R * Math.log(fan['13'].P / fan['2'].P), 0);
row('perfect fan exit (K)', T.T2p, Tp, 0.001);
row('bypass flow (kg/s)', T.mb, fan['13'].W, 0.001);
row('fan work on the bypass air (MW)', T.fanMW, to.perf.powerFanBypass / 1e6, 0.005);
row('lost work in the fan (MW)', T.lost, fan['0'].T * dsM * fan['13'].W / 1e6, 0.01);
/* what the lesson says about itself */
const core = sOf(fan, '2', '3'), coreCold = T.cp * Math.log(fan['3'].T / fan['2'].T) - T.R * Math.log(fan['3'].P / fan['2'].P);
claim('cold cp makes the whole compressor’s entropy at take-off "about a third too small"', Math.abs(1 - coreCold / core - 1 / 3) < 0.03, `cold cp ${coreCold.toFixed(1)}, model ${core.toFixed(1)} J/(kg K): ${(100 * (1 - coreCold / core)).toFixed(0)} % low`);
claim('"some of that is motion left in the wake", less than the 13 MW', cr.perf.wakeKE / 1e6 > 0.5 && cr.perf.wakeKE / 1e6 < T.other, `wake ${(cr.perf.wakeKE / 1e6).toFixed(2)} of ${T.other.toFixed(2)} MW`);
{ const x = cr.st['8'], T0 = cr.st['0'].T, Te = M.TofPhi(M.phi(x.T, x.f) + M.R * Math.log(cr.st['0'].P / x.P), x.f), W = x.W * (M.h(Te, x.f) - M.h(T0, x.f) - T0 * (M.phi(Te, x.f) - M.phi(T0, x.f))) / 1e6, made = T.other - W - cr.perf.wakeKE / 1e6;
  claim('"some leaves in exhaust that is still hot, and could have done more work", and the engine’s own entropy is the rest', W > 1 && made > 1, `core exhaust at ${Te.toFixed(0)} K could give ${W.toFixed(2)} MW; wake ${(cr.perf.wakeKE / 1e6).toFixed(2)}; left for entropy made inside ${made.toFixed(2)} of ${T.other.toFixed(2)} MW`); }
{ const V0 = cr.perf.V0, T0 = cr.st['0'].T, part = (st, Vx) => { const x = cr.st[st], out = M.h(x.T, x.f) - Vx ** 2 / 2; return x.W * ((Vx - V0) ** 2 / 2 + out - M.h(T0, x.f)) / 1e6; }, fanAir = part('18', cr.perf.V19e), coreAir = part('8', cr.perf.V9e), lo = fanAir / (fanAir + coreAir), hi = fanAir / T.rest;
  row('what leaves in the fan’s air and the core’s air together (MW)', fanAir + coreAir, T.rest, 0.01, 'the unit’s 17 MW');
  claim('"About a sixth of the 17 MW leaves in the fan’s air", as a share of the 17 and of the two streams together', [lo, hi].every(v => Math.abs(v * 6 - 1) < .1), `fan’s air ${fanAir.toFixed(2)} MW, core ${coreAir.toFixed(2)} MW: 1/${(1 / hi).toFixed(1)} of ${T.rest.toFixed(1)}, 1/${(1 / lo).toFixed(1)} of the sum`);
  /* the small items that close it: friction in both shafts, fuel left unburnt; less the products' heat between the outside air and the
     temperature the heating value is defined at, and the fuel's own motion (it flies along before it burns) */
  const { cyc, p } = cr, h = M.h, w8 = cr.st['8'], w18 = cr.st['18'], shaft = ((1 / p.etaMechHP - 1) * cyc.PhpC + (1 / p.etaMechLP - 1) * cyc.PlpC) / 1e6, unburnt = (1 - p.etaBurner) * cr.perf.fuelPower / 1e6;
  const dh = f => h(T_REF, f) - h(T0, f), ref = (w8.W * dh(w8.f) + w18.W * dh(0) - cr.perf.W2 * dh(0)) / 1e6, own = cr.perf.Wf * V0 ** 2 / 2e6, sum = fanAir + coreAir + shaft + unburnt - ref - own;
  row(`the whole balance (MW): streams ${(fanAir + coreAir).toFixed(2)} + shafts ${shaft.toFixed(3)} + unburnt ${unburnt.toFixed(3)} - reference temperature ${ref.toFixed(3)} - the fuel’s own motion ${own.toFixed(3)}`, sum, T.rest, 0.001, 'the unit’s 17 MW');
  const left = (cr.perf.fuelPower - cr.perf.thrustPower) / 1e6; claim('the same balance closes on the model’s own fuel power less thrust power, so no item is missing', Math.abs(sum / left - 1) < 1e-4, `${sum.toFixed(4)} and ${left.toFixed(4)} MW`); }
const T3 = cr.st['3'].T, T4 = cr.st['4'].T, Tmean = (T4 - T3) / Math.log(T4 / T3), lower = 1 - cr.st['0'].T / Tmean;
claim('the true limit is lower, because most of the heat goes in while the gas is cooler', lower < T.ceil, `heat added from ${T3.toFixed(0)} to ${T4.toFixed(0)} K acts like a source at ${Tmean.toFixed(0)} K: ceiling ${(100 * lower).toFixed(1)} %, not ${T.ceilPc.toFixed(1)} %`);
claim('the engine’s own efficiency is under the ceiling', cr.perf.etaThermal < lower, `model thermal efficiency ${(100 * cr.perf.etaThermal).toFixed(1)} %`);
/* by hand: typed inputs, no calc.js */
row('hand: 0.6153 × 43.1', T.fuel, 0.6153 * 43.1, 1e-6, 'hand');
row('hand: 40.05 × 0.8 × √(1.4 × 287.05 × 218.808) ÷ 1,000', T.thrust, 40.05 * 0.8 * Math.sqrt(1.4 * 287.05 * 218.808) / 1000, 1e-6, 'hand');
row('hand: 26.51943 × 218.808 ÷ 1,500', T.least, 26.51943 * 218.808 / 1500, 1e-6, 'hand');
row('hand: R ln FPR (1/e − 1), the polytropic form of the fan’s Δs', T.ds, 287.05 * Math.log(1.55) * (1 / 0.915 - 1), 0.002, 'hand');
row('hand: Do, √(800 × 288.15) K', T.Topt, Math.sqrt(800 * 288.15), 1e-9, 'hand');
let best = 0, at = 0; for (let t = 300; t < 800; t += 0.01) { const w = 1.148 * (800 - t) * (1 - 288.15 / t); if (w > best) { best = w; at = t; } }
row('scan: Do, best boiler temperature (K)', T.Topt, at, 1e-4, 'scan'); row('scan: Do, most work at 480 K (kJ/kg)', T.wBest, best, 1e-4, 'scan');
claim('Do: 480 K is the one best on 10 K steps, by more than the readout’s 0.1 kJ/kg', T.won(480) - Math.max(T.won(470), T.won(490)) > 0.1, `470: ${T.won(470).toFixed(2)}, 480: ${T.won(480).toFixed(2)}, 490: ${T.won(490).toFixed(2)}`);
let many = 0; for (let t = 800; t > 288.15; t -= 0.001) many += 1.148 * 0.001 * (1 - 288.15 / t);
row('sum: Do, endless boilers (kJ/kg)', T.wMany, many, 1e-4, 'sum');
console.log(fails ? `referee: ${fails} failed of ${rows}` : `referee: all ${rows} passed`); process.exit(fails ? 1 : 0);
