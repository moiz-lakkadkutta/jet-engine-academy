// f1's skills, in node: every type of problem in a skill can be finished. The runtime never lets a short ("easy")
// problem finish a type, so every type needs at least one problem that is not short (panel round 1: f1.solve's
// one-step type had only short problems, and skill 2 could never be mastered). Also: the sense lines never contradict
// the answer at exactly 45°.   node modules/00-foundations/lessons/f1/test/skills.mjs
import vm from 'node:vm'; import { readFileSync } from 'node:fs'; import { createRequire } from 'node:module';
import { ROOT, RUNTIME_SCRIPTS } from '../../../../../kit/lesson/paths.mjs';
const require = createRequire(import.meta.url), JetRef = require(ROOT + 'kit/reference/reference.js');
const ctx = { JetRef, console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} }; ctx.window = ctx; vm.createContext(ctx);
for (const f of RUNTIME_SCRIPTS) if (/player\.js$|skills-runtime\.js$/.test(f)) vm.runInContext(readFileSync(ROOT + f, 'utf8'), ctx, { filename: f });
vm.runInContext(readFileSync(new URL('../skills.js', import.meta.url), 'utf8'), ctx);
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const seen = { sense: 0, wind: 0 };
/* a series whose first numbers differ from seed to seed: the one before (s × 16807) began near 0 for every small seed, so the fan was
   always drawn for f1.angle's first type, and never the compressor, the swimmer or the aircraft */
const mul = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/* the runtime shuffles the order of the types with Math.random: one fixed series there too, so every run draws the same problems */
ctx.rnd = mul(20261222); vm.runInContext('Math.random = rnd', ctx);
for (const id of ['f1.factor', 'f1.solve', 'f1.spin', 'f1.angle']) {
  const S = ctx.JetSkills[id], kinds = {};
  for (let i = 0; i < 2000; i++) { const p = S.gen(mul(i + 1)); (kinds[p.kind] = kinds[p.kind] || { all: 0, long: 0 }).all++; if (!p.easy) kinds[p.kind].long++;
    if (p.sense && /45°/.test(p.sense) && typeof p.ans === 'number' && p.unit === '°') { const more = /more than 45°/.test(p.sense), less = /less than 45°/.test(p.sense); if (more || less) seen.sense++; ok(!(more && p.ans <= 45) && !(less && p.ans >= 45), `${id}: sense "${p.sense}" against ${p.ans}°`); }
    if (p.sense && /crosswind/.test(p.ctx) && /45°/.test(p.sense)) seen.wind++, ok(!/ 45° to one side/.test(p.ctx), `${id}: a crosswind problem at exactly 45°`); }
  for (const [k, v] of Object.entries(kinds)) ok(v.long > 0, `${id}: type ${k} has only short problems (${v.all} drawn), so it can never be finished`);
  ok(Object.keys(kinds).length >= 2, `${id}: at least two types`);
}
/* every story of f1.angle can be drawn: the climb never came up while its angles were so small that sin and tan gave one answer */
{ const n = {}; for (let i = 0; i < 1000; i++) { const p = ctx.JetSkills['f1.angle'].gen(mul(i + 1), { solo: true }); n[p.fig.t] = (n[p.fig.t] || 0) + 1; } for (const t of ['fan', 'swim', 'drift', 'cross', 'climb']) ok(n[t] >= 50, `f1.angle: the ${t} problem comes up (${n[t] || 0} of 1000)`); }
ok(seen.sense >= 100, `the sense lines about 45° were checked on enough problems (${seen.sense})`); ok(seen.wind >= 100, `the crosswind was checked on enough problems (${seen.wind})`);
console.log(`f1 skills: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
