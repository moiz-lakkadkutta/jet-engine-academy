/* A named slip and the values it answers for: LP.nearestTrap, and the method text a unit may give (practice.js).
     node kit/lesson/test/slips.mjs [unit ...]     no browser
   1. a wide answer tolerance does not widen a slip: a slip answers for 18 % of its own value at most, never for the answer's whole tolerance
   2. every slip of every unit is still found at its own value, also typed to 4 and to 3 figures
   3. a slip marked { diff: true } (a small difference of two large numbers: 3-figure working can miss it by more than its own size) keeps the
      whole tolerance. DIFFS names the slips that need it, found by working every slip of the units again with each operation rounded to 3 figures
   4. a problem's or a skill's own method text takes the place of the built-in line; without one the three built-in lines are as they were
   Last line: "slips: N passed, M failed". */
import { readFileSync, existsSync } from 'node:fs'; import vm from 'node:vm'; import { createRequire } from 'node:module'; import { RUNTIME_SCRIPTS } from '../paths.mjs';
const ROOT = new URL('../../../', import.meta.url).pathname, require = createRequire(import.meta.url), read = f => readFileSync(ROOT + f, 'utf8');
let passes = 0, fails = 0; const ok = (c, m) => { if (c) passes++; else { fails++; console.log('FAIL ' + m); } };
const units = (JSON.parse(read('tools/pages.json')).units || []).filter(u => (!process.argv[2] || process.argv.slice(2).includes(u.unit)) && existsSync(`${ROOT}${u.src}/skills.js`));
const world = u => { const ctx = { JetRef: require(ROOT + 'kit/reference/reference.js'), console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} }; ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext('{ let s = 20261222; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; }', ctx);
  for (const f of [...RUNTIME_SCRIPTS.filter(f => /player\.js$|skills-runtime\.js$/.test(f)), ...(u ? ['calc.js', 'skills.js'].map(f => `${u.src}/${f}`).filter(f => existsSync(ROOT + f)) : [])]) vm.runInContext(read(f), ctx, { filename: f });
  return ctx; };

{ const { LP } = world(), at = (v, t, tol) => !!LP.nearestTrap(v, [t], tol), T = [1.45, 'the average flow'];   // 1,740 kg ± 8.7 kg, and the average flow, 1.45 kg/s
  for (const v of [0, 1, 1.72, 1.74, 5, 9, 10]) ok(!at(v, T, 8.7), `1,740 ± 8.7: ${v} is not the slip that gives 1.45`);
  for (const v of [1.45, 1.4, 1.5, 1.449, 1.45 * 1.15, 1.45 * .85]) ok(at(v, T, 8.7), `1,740 ± 8.7: ${v} is the slip that gives 1.45`);
  ok(at(100.9, [100, ''], .5) && !at(101.1, [100, ''], .5) && at(104, [100, ''], 5) && !at(106, [100, ''], 5), 'inside 18 % the window is what it was: the tolerance, and at least 1 %');
  ok(at(-1.5, [-1.45, ''], 8.7) && !at(1.45, [-1.45, ''], 8.7) && at(0, [0, ''], 5), 'a negative slip, and a slip of exactly 0');
  ok(at(9, [1.45, '', { diff: true }], 8.7) && !at(11, [1.45, '', { diff: true }], 8.7), 'a slip marked diff keeps the whole tolerance'); }

const DIFFS = { f1: [/1983 mistake/, 1], t1: [/^Heat goes in, so the temperature rises/, 1], c1: [/^Gross is bigger than net/, 1], c2: [/is a power, not a multiplier/, 'm:share'], m1: [/^Check U first: you left out π/, 'm1.exam:0'], 'm1 ': [/^Your calculator was in radians/, 'm1.stage:1'], 'm1  ': [/^Your calculator was in radians/, 'm1.stage:2'], t2: [/^That used air.s cp and R/, 't2.ds:1'], m2: [/^The swirl out is against the rotation, so Vθ₂ is negative/, 'm:swirl'] };
for (const u of units) { const ctx = world(u), { LP, JetSkills: S } = ctx, rnd = vm.runInContext('Math.random', ctx), typed = (x, n) => +x.toPrecision(n), wide = {}, lost = {}, tight = {}, stray = {}, needs = Object.keys(DIFFS).filter(k => k.trim() === u.unit).map(k => ({ re: DIFFS[k][0], kind: DIFFS[k][1], small: 0, kept: 0 })); let n = 0;
  for (const id of Object.keys(S).filter(i => S[i].unit === u.unit && S[i].kind !== 'formula')) for (let k = 0; k < 800; k++) { const p = S[id].gen(rnd, { solo: k % 2 === 0 }); if (!p.steps) continue;
    for (const [traps, tol] of [[p.traps, p.tol], ...p.steps.map((s, i) => [s.traps, i === p.steps.length - 1 ? p.tol : s.tol || (s.tol4 ? 6e-4 : s.unit === '°' ? .2 : Math.abs(s.v) * .01)])]) for (const t of traps || []) { if (LP.isSoft(t) || !Number.isFinite(t[0])) continue; n++; const m = t[1].replace(/[\d.,]+/g, '#').slice(0, 70), a = Math.abs(t[0]), diff = !!(t[2] && t[2].diff);
      for (const f of [15, 4, 3]) if (!LP.nearestTrap(typed(t[0], f), [t], tol)) lost[m] = (lost[m] || 0) + 1;
      if (a > 0 && tol > .25 * a && !diff && LP.nearestTrap(t[0] + .25 * a, [t], tol)) wide[m] = (wide[m] || 0) + 1;
      if (tol > .15 * a && !(LP.nearestTrap(t[0] + .15 * a, [t], tol) && LP.nearestTrap(t[0] - .15 * a, [t], tol))) tight[m] = (tight[m] || 0) + 1;
      if (diff && !needs.some(q => q.re.test(t[1]) && (q.kind === 1 || p.kind === q.kind))) stray[`${p.kind}: ${m}`] = (stray[`${p.kind}: ${m}`] || 0) + 1;
      for (const q of needs) if (q.re.test(t[1]) && (q.kind === 1 || p.kind === q.kind) && a < 5 * tol) { q.small++; if (LP.nearestTrap(t[0] + .99 * tol, [t], tol)) q.kept++; } } }
  const say = o => Object.entries(o).slice(0, 3).map(([m, c]) => `${c} × "${m}"`).join('; ');
  ok(n > 0 && !Object.keys(wide).length, `${u.unit}: no slip answers for a value 25 % away from it (${n} slips; ${say(wide)})`);
  ok(n > 0 && !Object.keys(lost).length, `${u.unit}: every slip is found at its value, in full and to 4 and 3 figures (${n} slips; ${say(lost)})`);
  ok(n > 0 && !Object.keys(tight).length, `${u.unit}: a slip still answers for a value 15 % away from it, where the answer's tolerance is as wide (${say(tight)}): 3-figure working can miss a slip by that much`);
  ok(!Object.keys(stray).length, `${u.unit}: only the slips named in DIFFS are marked { diff: true } (${say(stray)}). Does 3-figure working lose this slip without the mark? Then name it there; if not, take the mark off`);
  for (const q of needs) ok(q.small > 0 && q.kept === q.small, `${u.unit}: ${q.re} is a small difference of large numbers, so it keeps the whole tolerance ({ diff: true }): ${q.kept} of ${q.small}`); }

{ const src = read('kit/lesson/practice.js'), a = src.indexOf('const USES ='), b = src.indexOf('/* items recently', a), C = vm.runInNewContext(`${src.slice(a, b)}; COMMON`)(.48, 'kJ', ''), one = re => C.find(t => re.test(t[1]));
  ok(one(/^10 times too small/)[2]?.diff && C.filter(t => t[2]?.diff).length === 1, 'the built-in "10 times too small" keeps the whole tolerance (a small answer worked with 3 figures can miss by a fifth), and no other built-in slip does'); }

{ const src = read('kit/lesson/practice.js'), a = src.indexOf('const METHOD ='), b = src.indexOf('\nconst esc', a), ctx = vm.createContext({}); let f = {}; try { f = vm.runInContext(`${src.slice(a, b)}; ({ METHOD, how: typeof howLine === 'function' ? howLine : null, miss: typeof lineMiss === 'function' ? lineMiss : null })`, ctx); } catch (e) { ok(false, 'practice.js: the method lines can be read (' + e.message + ')'); }
  const NOW = { solve: 'Method: write what you know as an equation, then do the same thing to both sides until the quantity asked for stands alone.', sub: 'Method: start from the definition, replace each symbol with what it equals, then simplify (cancel anything that appears above and below the line).', alg: 'Method: put in the definitions, then factorise or collect terms and simplify, one line at a time.' };
  const MISS = { sub: 'Check it line by line on the scratch pad: write the definition, replace each symbol with what it equals, then simplify.', solve: 'Check it line by line on the scratch pad: write the first line, then do one thing to both sides at a time.' };
  ok(!!f.how && !!f.miss, 'a problem or a skill can give its own method text (howLine, lineMiss)');
  if (f.how && f.miss) { for (const m of ['solve', 'sub', 'alg', undefined, 'other']) { ok(f.how({ m }, {}) === (NOW[m] || NOW.solve), `no text of its own, m ${m}: today's method line`); ok(f.miss({ m }, {}) === (m === 'sub' ? MISS.sub : MISS.solve), `no text of its own, m ${m}: today's line after a miss`); }
    ok(f.how({ m: 'sub', method: 'P' }, { method: 'S' }) === 'P' && f.how({ m: 'sub' }, { method: 'S' }) === 'S', "the problem's method text first, then the skill's");
    ok(f.miss({ m: 'sub', methodMiss: 'P' }, { methodMiss: 'S' }) === 'P' && f.miss({ m: 'sub' }, { methodMiss: 'S' }) === 'S', "the problem's line after a miss first, then the skill's"); }
  const rest = src.slice(0, a) + src.slice(b); ok(!/METHOD[.[]|Check it line by line/.test(rest), 'every place that shows a method line, or the line after a miss, takes it from howLine or lineMiss'); }
console.log(`slips: ${passes} passed, ${fails} failed`); process.exit(fails ? 1 : 0);
