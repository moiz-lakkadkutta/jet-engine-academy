// t1 referee (plan v2 rule 11): the work the learner computes for ESN 011's core compression, against the course engine
// model.   node modules/02-thermofluids/lessons/t1/test/referee.mjs
// check.mjs's model table has no core-compression entry yet (kit change request: add core.dh and st.3.T to its MODEL),
// so this unit referees here. The model lets cp grow with temperature; the lesson's cold-air cp is stated to give a
// value "about 5 %" low, and that claim is checked too.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { ROOT } from '../../../../../kit/lesson/paths.mjs';
const require = createRequire(import.meta.url);
const JetRef = require(ROOT + 'kit/reference/reference.js'), Model = require(ROOT + 'knowledge-tree/src/physics-model.js');
const ctx = { JetRef, console }; ctx.window = ctx; ctx.LP = { f: (x, d = 0) => x.toFixed(d), ref: k => JetRef.get(k) }; vm.createContext(ctx);
vm.runInContext(readFileSync(new URL('../calc.js', import.meta.url), 'utf8'), ctx);
const T = ctx.T1;
const eng = Model.design(), to = Model.run(eng, Model.CONDS.takeoff, 1, Model.buildTable(eng, Model.CONDS.takeoff));
const st = to.st, hw = to.hw, Wc = st['3'].W;
const dhModel = hw.dhFan * (hw.kRoot + hw.kBoost) + hw.dhHPC;   // J/kg of core air: fan root + booster + HP compressor
let fails = 0; const row = (name, a, b, tol) => { const e = (a - b) / b, ok = Math.abs(e) <= tol; if (!ok) fails++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: unit ${a.toFixed(4)}, model ${b.toFixed(4)}, ${(100 * e).toFixed(2)} % (allowed ${100 * tol} %)`); return e; };
row('inlet temperature T2 (K)', T.T2, st['2'].T, 1e-6);
row('compressor exit T3 (K)', T.T3, st['3'].T, 0.001);
row('core mass flow (kg/s)', T.mc, Wc, 0.001);
const e = row('work per kg, cold-air cp vs model (J/kg)', T.w, dhModel, 0.06);
row('squeezing power (W)', T.P, Wc * dhModel, 0.06);
const low = 100 * (dhModel / T.w - 1), claim = low >= 3.5 && low < 6.5;   // the lesson says "about 5 %" more in reality
if (!claim) fails++; console.log(`${claim ? 'ok  ' : 'FAIL'} the lesson's claim "the real work is about 5 % more": the model's work is ${low.toFixed(1)} % above the cold-air estimate`);
// independent hand calculation (no calc.js): 1004.5 × (899.6 − 288.15) J/kg and 1060/(1+9) kg/s
const hand = 1004.5 * (899.6 - 288.15), handP = hand * 1060 / 10;
row('hand: work per kg (J/kg)', T.w, hand, 1e-9); row('hand: power (W)', T.P, handP, 1e-9);
row('hand: design-task answer (kJ/kg)', T.wBest, Math.floor(1004.5 * (973.15 - 303.15) / 1000), 1e-9);
console.log(fails ? `referee: ${fails} failed` : 'referee: all passed'); process.exit(fails ? 1 : 0);
