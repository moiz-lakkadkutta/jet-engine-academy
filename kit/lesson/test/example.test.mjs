/* The worked example beside a formula's first problem never gives an answer away. No browser.
     node kit/lesson/test/example.test.mjs
   The first problem of a formula skill opens with a worked example of a DIFFERENT formula. A mission (kit/fun/short.js, f1: its own) says which
   problems come; its say must not reach the example. For every lesson page and every formula skill, 200 fresh starts, the lesson's real order and
   the real code of practice.js: the example is never the formula asked, nor one the same mission asks later, and the problems the mission asks are
   the ones its order names. Planted: the example drawn as it was before 29 December 2026 is caught in the six lessons that had the fault.
   Last line: "example: N passed, M failed". */
import { readFileSync, existsSync } from 'node:fs'; import vm from 'node:vm'; import { createRequire } from 'node:module'; import { RUNTIME_SCRIPTS, legacySkills, moduleUnits } from '../paths.mjs';
const ROOT = new URL('../../../', import.meta.url).pathname, require = createRequire(import.meta.url), read = f => readFileSync(ROOT + f, 'utf8'), STARTS = 200;
let passes = 0, fails = 0; const ok = (c, m) => { if (c) passes++; else { fails++; console.log('FAIL ' + m); } };
const src = read('kit/lesson/practice.js'), cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error('practice.js: not found: ' + a); return src.slice(i, j); };
const FRESH = cut('const fresh = ', '/* a problem of a wanted type'), REMEMBER = cut('const remember = ', '\n'), EXAMPLE = cut('const example = ', '\n/* end of example */');
const OLD = 'const example = (S, id, P) => { let ex = null; for (let i = 0; i < 30; i++) { ex = fresh(S, id, {}, [P.variant]); if (!P.m || ex.m === P.m) break; } return ex; };';

function lesson(dir, code) {
  const el = { addEventListener() {}, querySelector: () => null, querySelectorAll: () => [], readyState: 'loading', documentElement: {}, getElementById: () => null };
  const ctx = { JetRef: require(ROOT + 'kit/reference/reference.js'), console, document: el, queueMicrotask() {}, setTimeout() {}, MutationObserver: class { observe() {} disconnect() {} }, JET_UNIT: {} }; ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext('{ let s = 20261229; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; }', ctx);
  for (const f of [...RUNTIME_SCRIPTS, ...legacySkills(), dir + 'calc.js', dir + 'skills.js']) if (existsSync(ROOT + f)) vm.runInContext(read(f), ctx, { filename: f });
  /* the ladder of practice.js, down to its draws: the problem, then the example at stage 0; the mission's code wraps it as on the page */
  vm.runInContext(`window.T = (() => { let ST = { skills: {} }; const recent = {}, mulberry = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, seed = () => Math.floor(Math.random() * 2 ** 31);
    const sk = id => ST.skills[id] || (ST.skills[id] = { right: 0 });
    ${FRESH}\n${REMEMBER}\n${code}
    window.JetPractice = { skill: sk, types: () => ({ all: 1, done: 0 }), on() {}, ladder(el, ids) { const id = ids[0], z = sk(id), S = window.JetSkills[id], n = z.right, P = fresh(S, id, { first: false, solo: false, proof: n > 0 }, []); remember(id, P.variant, P.nForms); T.P = P; T.ex = null;
      if (!n) { z.w0 = P.variant; T.ex = example(S, id, P); if (T.ex) { remember(id, T.ex.variant); z.wx = T.ex.variant; } } } };
    return { start(id) { delete ST.skills[id]; delete recent[id]; sk(id); }, ask(id) { window.JetPractice.ladder(document, [id]); return { P: T.P, ex: T.ex }; }, right(id) { sk(id).right++; } }; })();`, ctx);
  let order = {}; const own = dir + 'fun/short.js', mis = dir + 'fun/missions.js';
  if (existsSync(ROOT + own)) { const s = read(own); order = vm.runInNewContext('(' + s.match(/ORDER = (\{.*?\]\s*\})/s)[1] + ')'); vm.runInContext(s, ctx, { filename: own }); }
  else if (existsSync(ROOT + mis)) { const m = read(mis).match(/JF\.short\(\{ order: (\{.*?\]\s*\}) \}\)/s); if (m) { order = vm.runInNewContext('(' + m[1] + ')'); vm.runInContext(read('kit/fun/short.js'), ctx, { filename: 'kit/fun/short.js' }); ctx.JetFun.short({ order }); } }
  return { T: ctx.T, S: ctx.JetSkills, order };
}
const judge = (L, id) => { const o = L.order[id], bad = { same: 0, later: 0, order: 0, method: 0, none: 0 };
  for (let i = 0; i < STARTS; i++) { L.T.start(id); const { P, ex } = L.T.ask(id); if (!ex) { bad.none++; continue; } if (ex.variant === P.variant) bad.same++; if (P.m && ex.m !== P.m) bad.method++;
    for (let k = 0; k < (o ? o.length : 1); k++) { const Q = k ? (L.T.right(id), L.T.ask(id).P) : P; if (k && Q.variant === ex.variant) bad.later++; if (o && (typeof o[k] === 'number' ? Q.variant !== `${id}:${o[k]}` : Q.m !== o[k])) bad.order++; } }
  return bad; };
const say = b => Object.entries(b).filter(x => x[1]).map(([k, n]) => `${k} ${n}`).join(', ') || 'none';

const caught = []; let missions = 0;
for (const dir of moduleUnits()) { const u = dir.split('/').at(-2), now = lesson(dir, EXAMPLE), old = lesson(dir, OLD), ids = Object.keys(now.S).filter(k => k.startsWith(u + '.') && now.S[k].kind === 'formula');
  for (const id of ids) { const b = judge(now, id); if (now.order[id]) missions++;
    ok(!b.same && !b.none, `${id}: the worked example is never the formula asked (of ${STARTS} fresh starts: ${say(b)})`);
    ok(!b.later, `${id}: nor one the same mission asks later (${say(b)})`);
    ok(!b.order, `${id}: the mission asks the problems its order names (${say(b)})`);
    ok(!b.method, `${id}: the example is worked by the same method as the problem (${say(b)})`);
    if (judge(old, id).same === STARTS) caught.push(id); } }
ok(missions >= 13, `every live lesson's formula mission is looked at (${missions})`);
const SIX = ['c1', 'c2', 'c4', 'm1', 't1', 't2'].map(u => u + '.derive'); ok(SIX.every(k => caught.includes(k)), `planted: the old draw is caught in ${SIX.join(', ')} (${caught.sort().join(', ')})`);
console.log(`example: ${passes} passed, ${fails} failed`); process.exit(fails ? 1 : 0);
