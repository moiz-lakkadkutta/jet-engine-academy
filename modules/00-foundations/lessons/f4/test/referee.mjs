/* f4 · the referee: calc.js against ESN 011's engine model (thrust against fan speed) and against a small-step integration of the
   rate rule, which uses neither e nor ln.   node modules/00-foundations/lessons/f4/test/referee.mjs [--plant] */
import { readFileSync } from 'node:fs'; import { createRequire } from 'node:module'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), REPO = path.resolve(HERE, '../../../../..') + '/', rq = createRequire(import.meta.url);
const ref = JSON.parse(readFileSync(REPO + 'kit/reference/reference-engine.json', 'utf8')); const val = {};
(function walk(o) { for (const [k, v] of Object.entries(o || {})) if (v && typeof v === 'object') { if ('value' in v) val[k] = v.value; else walk(v); } })(ref);
const calc = edit => { const w = { LP: { ref: k => { if (!(k in val)) throw new Error('no ' + k); return val[k]; } } }; vm.runInNewContext(edit(readFileSync(HERE + '/../calc.js', 'utf8')), { window: w, Math }); return w.F4; };
const M = rq(REPO + 'knowledge-tree/src/physics-model.js'), eng = M.design(), tb = M.buildTable(eng, M.CONDS.takeoff), perf = l => M.run(eng, M.CONDS.takeoff, l, tb).perf, top = perf(1);
const speedAt = f => { let a = 0, b = 1; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (perf(m).F / top.F < f) a = m; else b = m; } return 100 * perf((a + b) / 2).N1 / top.N1; };
const thrustAt = n => { let a = 0, b = 1; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (100 * perf(m).N1 / top.N1 < n) a = m; else b = m; } return perf((a + b) / 2).F / top.F; };
const n95 = speedAt(.95), n15 = speedAt(.15);
const step = (n0, n1, A, dt = 1e-5) => { let n = n0, t = 0; while (n < n1) { n += Math.min(A.CLIMB, (100 - n) / A.TAU) * dt; t += dt; } return t; };   // the rule alone: the smaller of the two rates
function judge(F) { const A = F.A, bad = [], near = (what, a, b, tol) => { if (!(Math.abs(a - b) <= tol)) bad.push(`${what}: ${a} against ${b}`); }; let n = 0; const c = (...x) => { n++; near(...x); };
  c('speed for 95 % thrust', A.N95, n95, .06); c('speed for 15 % thrust', A.N15, n15, .06); c('thrust where the climb ends', A.UP, 100 * thrustAt(100 - F.hand), .5); c('take-off fan speed', F.N1, top.N1, 1);
  for (const n0 of [A.N15, A.GROUND, F.ANS, 60, 85]) c(`time from ${n0} %`, F.time(n0), step(n0, A.N95, A), 2e-3);
  for (const t of [.5, 2, 4]) { let v = 30; for (let i = 0; i < t * 1e5; i++) v += Math.min(A.CLIMB, (100 - v) / A.TAU) * 1e-5; c(`speed ${t} s after the lever, from 30 %`, F.speed(30, t), v, 2e-3); }
  c('spare torque × time = spin gained', F.torque * 1000 * 2 / F.J * 60 / 2 / Math.PI, F.rpmS * 2, 1e-6);
  c('the rule holds at the answer', +(step(F.ANS, A.N95, A) <= A.RULE), 1, 0); c('and not one per cent lower', +(step(F.ANS - 1, A.N95, A) > A.RULE), 1, 0);
  c('the rule holds from 15 % thrust', +(F.t15 <= A.RULE), 1, 0); c('the answer lies under 15 % thrust', +(F.ANS < A.N15), 1, 0);
  c('the two parts meet at one rate', F.hand / A.TAU, A.CLIMB, 1e-9);
  let v = A.TEA0; for (let i = 0; i < 2e5; i++) v += (A.ROOM - v) / A.TEATAU * 1e-4; c('tea after 20 minutes', F.tea(20), v, 2e-3);
  /* the design task by hand: every step kept to 3 or to 4 figures, or exact, must still end at the same whole per cent */
  for (const r3 of [v => +v.toPrecision(3), v => +v.toPrecision(4), v => v]) { const h = r3(A.CLIMB * A.TAU), l = r3(A.TAU * Math.log(r3(h / r3(100 - A.N95)))), climb = r3(A.CLIMB * r3(A.RULE - l)); c('the hand route ends at the answer', Math.ceil(r3(100 - h - climb)), F.ANS, 0); }
  return { n, bad }; }
const r = judge(calc(s => s)); let fail = r.bad.length; for (const b of r.bad) console.log('FAIL ' + b);
const PLANTS = [['thrust in step with speed at the end of the climb', 'UP: 57', 'UP: 79'], ['thrust with speed cubed', 'N95: 97.9', 'N95: 98.3'], ['the climb left out', 'Math.max(0, g0 - hand) / A_.CLIMB + wait', '0 + wait'], ['log to the base 10', 'tau * Math.log(', 'tau * Math.log10('], ['degrees for radians', '2 * Math.PI / 60;', '360 / 60;'], ['the answer rounded down', 'Math.ceil(xLow)', 'Math.floor(xLow)']];
let seen = 0; for (const [what, a, z] of PLANTS) { const src = readFileSync(HERE + '/../calc.js', 'utf8'); if (src.split(a).length !== 2) { fail++; console.log(`FAIL planted: "${what}" finds no place`); continue; } if (judge(calc(s => s.replace(a, z))).bad.length) seen++; else { fail++; console.log(`FAIL planted: ${what} is not seen`); } }
const F = calc(s => s); console.log(`  95 % thrust ${n95.toFixed(2)} %, 15 % ${n15.toFixed(2)} %; torque ${F.torque.toFixed(2)} kN·m; last stretch ${F.last.toFixed(3)} s; from 15 % thrust ${F.t15.toFixed(3)} s, from the ground ${F.tGround.toFixed(3)} s; lowest ${F.xLow.toFixed(2)} so ${F.ANS} %`);
console.log(`f4 referee: ${r.n - r.bad.length + seen} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
