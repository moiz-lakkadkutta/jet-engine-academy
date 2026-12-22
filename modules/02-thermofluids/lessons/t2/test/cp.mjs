#!/usr/bin/env node
/* What constant cp costs, against the course's own cp(T) (knowledge-tree/src/physics-model.js: phi, h, TofPhi), over drawn problems:
     node modules/02-thermofluids/lessons/t2/test/cp.mjs
   Every "up to" and "less than" about cp in a sense line must hold for every draw, and must not be more than twice too large. */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { ROOT } from '../../../../../kit/lesson/paths.mjs';
const req = createRequire(import.meta.url), JetRef = req(ROOT + 'kit/reference/reference.js'), { phi, h, TofPhi } = req(ROOT + 'knowledge-tree/src/physics-model.js'), R = JetRef.get('const.R');
const c = { JetRef, console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} }; c.window = c; vm.createContext(c);
for (const f of ['kit/lesson/player.js', 'kit/lesson/skills-runtime.js', 'modules/02-thermofluids/lessons/t2/skills.js']) vm.runInContext(readFileSync(ROOT + f, 'utf8'), c);
const FAR = [0.0156, 0.018, 0.025], got = {}; let fails = 0; const top = (k, v) => { got[k] = Math.max(got[k] ?? -Infinity, v); }, low = {};   // the hot gas: air with 1.56 to 2.5 kg of fuel burned in 100 kg of it (the leanest is furthest off); 1.8 is ESN 011's turbine exit at cruise
const perfect = (T1, P, f) => TofPhi(phi(T1, f) + R * Math.log(P), f);
for (let n = 0; n < 9000; n++) {
  const p = c.JetSkills['t2.perfect'].gen(Math.random, {}); if (p.variant === 't2.perfect:0') { const [T1, r] = p.givens.map(g => g[1]), d = 100 * (p.ans / perfect(T1, r, 0) - 1); top('perfect', d); low.perfect = Math.min(low.perfect ?? 9, d); got.s0 = p.sense; }
  const e = c.JetSkills['t2.exam'].gen(Math.random, {}), i = +e.variant.split(':')[1], [T1, T2, pr] = e.givens.map(g => g[1]).slice(i === 2 ? 1 : 0), P = i === 1 ? 1 / pr : pr; got['s' + (i + 1)] = e.sense;
  if (i === 2) { const M = Math.sqrt((T1 / (e.givens[4][1] + 273.15) - 1) / 0.2); top('Mach', M); top('-Mach', -M); }
  if (i === 1) { const share = e.ans * 1000 / (e.givens[4][1] * (T2 - e.steps[0].v)); top('share', share); top('-share', -share); }
  for (const f of i === 1 ? FAR : [0]) { const Ts = perfect(T1, P, f), a = h(Ts, f) - h(T1, f), b = h(T2, f) - h(T1, f), eta = 100 * (i === 1 ? b / a : a / b), ds = phi(T2, f) - phi(T1, f) - R * Math.log(P); top(`eta ${i}`, Math.abs(eta - e.steps[1].v)); top(`ds ${i}`, 100 * Math.abs(ds / e.steps[2].v - 1)); } }
const holds = (k, sense, re) => { const m = re.exec(sense || ''), lim = m && +m[1], ok = m && got[k] <= lim && got[k] * 2 >= lim; if (!ok) fails++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${k}: largest ${got[k].toFixed(2)}, the sense line says ${lim}`); };
holds('perfect', got.s0, /up to about ([\d.]+) % lower/); if (low.perfect < 0) { fails++; console.log(`FAIL perfect: once ${low.perfect.toFixed(2)} %, higher and not lower`); }
for (const i of [0, 1, 2]) { holds(`eta ${i}`, got['s' + (i + 1)], /efficiency by (?:up to|less than) ([\d.]+) point/); holds(`ds ${i}`, got['s' + (i + 1)], /entropy made by up to ([\d.]+) %/); }
for (const [k, lo, hi, what] of [['Mach', 0.77, 0.87, 'the fan’s flight Mach number'], ['share', 0.325, 0.415, 'the turbine’s lost work ÷ the work missing (“33 to 41 %”)']]) { const good = -got['-' + k] >= lo && got[k] <= hi; if (!good) fails++; console.log(`${good ? 'ok  ' : 'FAIL'} ${what}: ${(-got['-' + k]).toFixed(3)} to ${got[k].toFixed(3)}`); }
console.log(fails ? `t2 cp: ${fails} failed` : 't2 cp: all passed'); process.exit(fails ? 1 : 0);
