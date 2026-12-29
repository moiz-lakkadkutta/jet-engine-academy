/* m2: the check's two questions come from fun/m1-check.js. They are m1's own: the file is current, and both files give the same problems,
   draw by draw, for every type and stage. node modules/05-turbomachinery/lessons/m2/test/from-m1.mjs. Last line: "m2 from m1: N passed, M failed". */
import { readFileSync } from 'node:fs'; import vm from 'node:vm'; import { createRequire } from 'node:module'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const L = new URL('../../', import.meta.url), R = new URL('../../../../../', import.meta.url), read = (u, b) => readFileSync(new URL(u, b), 'utf8'), JetRef = createRequire(import.meta.url)(fileURLToPath(new URL('kit/reference/reference.js', R)));
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
try { execFileSync(process.execPath, [fileURLToPath(new URL('../fun/from-m1.mjs', import.meta.url)), '--check']); ok(true); } catch (e) { ok(false, 'fun/m1-check.js is stale: node modules/05-turbomachinery/lessons/m2/fun/from-m1.mjs'); }
/* a page of its own, with seeded chance: the runtime, then one of the two skills files */
const SEED = 'let __a=7;Math.random=()=>{__a=__a+0x6D2B79F5|0;let t=Math.imul(__a^__a>>>15,1|__a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};';
const world = skills => { const g = { JetRef, console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} }; g.window = g; vm.createContext(g); for (const t of [SEED, read('kit/lesson/player.js', R), read('kit/lesson/skills-runtime.js', R), skills]) vm.runInContext(t, g); return g; };
const IDS = ['m1.euler', 'm1.tri'], full = read('m1/skills.js', L), cut = read('m2/fun/m1-check.js', L), draw = "((id, o) => { const p = JetSkills[id].gen(Math.random, o); return JSON.stringify([p, JetSkills[id].verify ? JetSkills[id].verify(p) : 0]); })";
const compare = (x, y, n = 2000) => { const a = world(x), b = world(y), A = vm.runInContext(draw, a), B = vm.runInContext(draw, b), kinds = new Set(); for (const id of IDS) for (const o of [undefined, { first: true }, { solo: true }, { exam: true }]) for (let i = 0; i < (o ? n / 4 : n); i++) { const p = A(id, o), q = B(id, o); if (p !== q) return { bad: `${id} ${JSON.stringify(o)} draw ${i + 1}` }; kinds.add(id + JSON.parse(p)[0].ctx.slice(0, 14)); } return { a, b, kinds: kinds.size }; };
const r = compare(full, cut); ok(!r.bad, 'the problems differ: ' + r.bad);
if (r.b) { ok(Object.keys(r.b.JetSkills).sort().join() === IDS.join(), 'the small file has other skills: ' + Object.keys(r.b.JetSkills)); ok(r.kinds >= 6, `only ${r.kinds} kinds of problem were drawn`);
  for (const id of IDS) ok(JSON.stringify(r.a.JetSkills[id]) === JSON.stringify(r.b.JetSkills[id]), `${id}: title, unit or another field differs`); }
/* planted: a changed number and a changed word must be seen */
for (const [a, z] of [['span(r, 1.6, 3.0, 0.02)', 'span(r, 1.6, 3.1, 0.02)'], ['How much work does the tip put', 'What work does the tip put']]) { if (cut.split(a).length !== 2) throw new Error('the plant no longer fits: ' + a); ok(!!compare(full, cut.replace(a, z)).bad, 'planted and not seen: ' + z); }
console.log(`m2 from m1: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
