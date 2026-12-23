#!/usr/bin/env node
/* t2's design task: a wrong method is never marked right (referee M3). Sweeps every prediction the page accepts, in 0.1 K
   steps, plus the known bad cases: the hand check's boiler is 0 or 20 K away, and there no named wrong method, exact or
   rounded to 3 figures, falls inside either tolerance.   node modules/02-thermofluids/lessons/t2/test/hand.mjs */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { ROOT } from '../../../../../kit/lesson/paths.mjs';
const JetRef = createRequire(import.meta.url)(ROOT + 'kit/reference/reference.js'), ctx = { console, LP: { ref: k => JetRef.get(k) } }; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(readFileSync(new URL('../calc.js', import.meta.url), 'utf8'), ctx);
const T = ctx.T2; let n = 0, moved = 0, fails = 0; const bad = m => { if (fails++ < 10) console.log('FAIL ' + m); }, spans = [];
/* the wrong methods, written out here a second time, from typed inputs */
const wrong = v => { const c = 1.148 * (800 - v), s = 1 - 288.15 / v; return { heat: [c, Math.max(c * 0.006, 0.06), [1.148 * v, 1.148 * (v - 288.15), 1.148 * 511.85, 1.0045 * (800 - v), 800 - v, c * 1000]], work: [c * s, Math.max(c * s * 0.015, 0.1), [c * 288.15 / v, c * (1 - 288.15 / 800), c * (1 - 15 / (v - 273.15)), 100 * s, s, c * s * 1000, c * (v / 288.15 - 1)]] }; };
for (let i = Math.ceil(T.LOW * 10); i < T.HIGH * 10; i++) { const v = i / 10; if (v <= T.LOW) continue; n++; const h = T.handAt(v);
  if (h !== v) { moved++; const s = spans[spans.length - 1]; if (s && v - s[1] < 0.15) s[1] = v; else spans.push([v, v]); if (Math.abs(Math.abs(h - v) - 20) > 1e-9) bad(`${v} K: the check moved to ${h} K, not 20 K away`); }
  if (!(h > T.LOW && h < T.HIGH)) bad(`${v} K: the check is outside the range, at ${h} K`);
  for (const [k, [x, tol, w]] of Object.entries(wrong(h))) w.forEach((y, j) => { if (Math.abs(y - x) <= tol || Math.abs(+y.toPrecision(3) - x) <= tol) bad(`${v} K, checked at ${h} K: wrong ${k} method ${j + 1} gives ${y.toFixed(1)}, accepted for ${x.toFixed(1)}`); }); }
for (const v of [400, 543, 544, 545, 544.075, 576, 576.3]) if (T.handAt(v) === v) bad(`${v} K: a known bad case is not moved`);
for (const v of [480, 600]) if (T.handAt(v) !== v) bad(`${v} K is moved for no reason`);
console.log('     moved: ' + spans.map(([a, b]) => `${a.toFixed(1)} to ${b.toFixed(1)}`).join(', ') + ' K');
console.log(fails ? `t2 hand check: ${fails} failed` : `t2 hand check: all ${n} predictions passed, ${moved} moved by 20 K`); process.exit(fails ? 1 : 0);
