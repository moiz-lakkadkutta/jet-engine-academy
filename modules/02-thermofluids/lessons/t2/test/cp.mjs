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
const FAR = [0.02, 0.025], got = {}; let fails = 0; const top = (k, v) => { got[k] = Math.max(got[k] ?? -Infinity, v); }, low = {};   // the hot gas: air with 2 to 2.5 % fuel burned in it
const perfect = (T1, P, f) => TofPhi(phi(T1, f) + R * Math.log(P), f);
for (let n = 0; n < 9000; n++) {
  const p = c.JetSkills['t2.perfect'].gen(Math.random, {}); if (p.variant === 't2.perfect:0') { const [T1, r] = p.givens.map(g => g[1]), d = 100 * (p.ans / perfect(T1, r, 0) - 1); top('perfect', d); low.perfect = Math.min(low.perfect ?? 9, d); got.s0 = p.sense; }
  const e = c.JetSkills['t2.exam'].gen(Math.random, {}), i = +e.variant.split(':')[1], [T1, T2, pr] = e.givens.map(g => g[1]).slice(i === 2 ? 1 : 0), P = i === 1 ? 1 / pr : pr; got['s' + (i + 1)] = e.sense;
  for (const f of i === 1 ? FAR : [0]) { const Ts = perfect(T1, P, f), a = h(Ts, f) - h(T1, f), b = h(T2, f) - h(T1, f), eta = 100 * (i === 1 ? b / a : a / b), ds = phi(T2, f) - phi(T1, f) - R * Math.log(P); top(`eta ${i}`, Math.abs(eta - e.steps[1].v)); top(`ds ${i}`, 100 * Math.abs(ds / e.steps[2].v - 1)); } }
const holds = (k, sense, re) => { const m = re.exec(sense || ''), lim = m && +m[1], ok = m && got[k] <= lim && got[k] * 2 >= lim; if (!ok) fails++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${k}: largest ${got[k].toFixed(2)}, the sense line says ${lim}`); };
holds('perfect', got.s0, /up to about ([\d.]+) % lower/); if (low.perfect < 0) { fails++; console.log(`FAIL perfect: once ${low.perfect.toFixed(2)} %, higher and not lower`); }
for (const i of [0, 1, 2]) { holds(`eta ${i}`, got['s' + (i + 1)], /efficiency by (?:up to|less than) ([\d.]+) point/); holds(`ds ${i}`, got['s' + (i + 1)], /entropy made by up to ([\d.]+) %/); }
console.log(fails ? `t2 cp: ${fails} failed` : 't2 cp: all passed'); process.exit(fails ? 1 : 0);
