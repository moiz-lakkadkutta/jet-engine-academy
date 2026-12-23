/* A number typed with spaces between its thousands (2 595, 2 594,7) gets the reply the same number gets without them.
     node kit/lesson/test/typed.mjs [unit ...] [--draws N]     no browser; N problems a skill, guided and on your own (default 15)
   1. LP.joinGroups joins groups of three and nothing else: "12 34" stays two numbers
   2. practice.js: every number problem of every built unit, the answer alone and every step box, judged by the page's own judgeNum: the
      answer cut and rounded to 1 to 7 figures, values near it and every named slip, in each format, against the same text without spaces
   3. two separate numbers are never taken for the answer when fewer than 3 figures stand before the space
   4. every box that reads a typed number joins the groups first: judgeNum, the repeat check, the exam's marking and the lesson's own boxes
   5. a name in front of the number ("T3 = 551200", "approx. 31.04") costs nothing: the reply is the one the number alone gets
   6. the calculator reads a proper thousands space too; "12 34" keeps its message, and a comma after 4 figures is a decimal comma
   Last line: "typed: N passed, M failed". */
import { readFileSync, existsSync } from 'node:fs'; import vm from 'node:vm'; import { createRequire } from 'node:module'; import { RUNTIME_SCRIPTS } from '../paths.mjs';
const ROOT = new URL('../../../', import.meta.url).pathname, require = createRequire(import.meta.url), read = f => readFileSync(ROOT + f, 'utf8');
let passes = 0, fails = 0; const ok = (c, m) => { if (c) passes++; else { fails++; console.log('FAIL ' + m); } };
const A = process.argv.slice(2), at = A.indexOf('--draws'), DRAWS = at < 0 ? 15 : +A[at + 1], want = A.filter((a, i) => a[0] !== '-' && (at < 0 || i !== at + 1));
const units = (JSON.parse(read('tools/pages.json')).units || []).filter(u => (!want.length || want.includes(u.unit)) && existsSync(`${ROOT}${u.src}/skills.js`));
const src = read('kit/lesson/practice.js'), cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error('practice.js: no ' + a); return src.slice(i, j); };
const world = u => { const ctx = { JetRef: require(ROOT + 'kit/reference/reference.js'), console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} }; ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext('{ let s = 20261223; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; }', ctx);
  for (const f of [...RUNTIME_SCRIPTS.filter(f => /player\.js$|skills-runtime\.js$/.test(f)), ...(u ? ['calc.js', 'skills.js'].map(f => `${u.src}/${f}`).filter(f => existsSync(ROOT + f)) : [])]) vm.runInContext(read(f), ctx, { filename: f });
  vm.runInContext(`const esc = t => String(t); ${cut('const USES =', '/* items recently')}; window.judge = (P, i, raw) => { const chain = i !== null, keyOnly = false, s = chain ? P.steps[i] : null, last = !chain || i === P.steps.length - 1; ${cut('  const CLOSE =', '  const miss =')}
    return chain && !last ? judgeNum(raw, s.v, s.tol || (s.tol4 ? 6e-4 : s.unit === '°' ? .2 : Math.max(Math.abs(s.v) * .01, 1e-9)), s.traps, s.unit ?? P.unit, false, s.label + ' ' + s.show) : judgeNum(raw, P.ans, P.tol, [...((s && s.traps) || []), ...(P.traps || [])], P.unit, true); };`, ctx);
  return ctx; };

const SP = { 'a space': ' ', 'a no-break space': '\u00a0', 'a narrow no-break space': '\u202f', 'a thin space': '\u2009' };
{ const { LP } = world(), j = LP.joinGroups || (t => t);
  for (const [n, s] of Object.entries(SP)) for (const t of ['2_595', '2_594,7', '2_594.7', '−2_595', '(2_595)', '≈ 12_595 K', '1_234_567', 'P = 2_595 kW', '120_000,5']) ok(j(t.replaceAll('_', s)) === t.replaceAll('_', ''), `${n}: ${t} is one number`);
  for (const t of ['12 34', '1 23', '1 2345', '12 345 67', '1234 567', '0 595', '12 34 567', '1.5 595', '1,234 567', '2595', '2 594.7'.replace(' ', ''), 'T2 = 595', '595 m/s']) ok(j(t) === t, `"${t}" is left as it was typed`);
  ok(LP.fewFigures('20 000', 20000, 20400) === LP.fewFigures('20000', 20000, 20400) && /^Close: 20000 /.test(LP.fewFigures('20 000', 20000, 20400) || ''), 'the note on too few figures reads all the zeros of 20 000'); }

for (const u of units) { const ctx = world(u), S = ctx.JetSkills, rnd = vm.runInContext('Math.random', ctx), bad = {}, count = { problems: 0, values: 0, replies: 0 }; let two = 0, twoN = 0, named = 0, namedN = 0, namedEx = '';
  const plain = (x, k) => { const s = x.toPrecision(k); return s.includes('e') ? String(+s) : s; }, group = (t, s) => t.replace(/^(-?)(\d+)/, (m, g, d) => g + d.replace(/\B(?=(\d{3})+$)/g, s));
  for (const id of Object.keys(S).filter(i => S[i].unit === u.unit && S[i].kind !== 'formula')) for (let k = 0; k < DRAWS * 2; k++) { const p = S[id].gen(rnd, { solo: k % 2 === 0 }); if (!p.steps) continue; count.problems++;
    for (const i of [null, ...p.steps.keys()]) { const last = i === null || i === p.steps.length - 1, ans = last ? p.ans : p.steps[i].v, traps = [...(last ? p.traps || [] : []), ...((i !== null && p.steps[i].traps) || [])].map(t => t[0]), unit = last ? p.unit : p.steps[i].unit ?? p.unit;
      const V = new Set(); for (const x of [ans, ...traps, ...[.97, .992, .998, 1.002, 1.008, 1.03].map(f => ans * f)]) if (Number.isFinite(x) && Math.abs(x) >= 999.5 && Math.abs(x) < 1e15) for (const n of [3, 4, 5, 7]) V.add(plain(x, n));
      if (Math.abs(ans) >= 999.5) for (const n of [1, 2, 3, 4, 5, 6]) { V.add(plain(ans, n)); const e = 10 ** (Math.floor(Math.log10(Math.abs(ans))) - n + 1); V.add(String(+(Math.trunc(ans / e) * e).toPrecision(12))); }
      for (const t of new Set([...V, ...[2, 3, 5].map(k => plain(ans, k))])) if (!/e/.test(t)) for (const f of [`T3 = ${t}`, `T3=${group(t, ' ')}`, `W₂/W₁ = ${t}`, `approx. ${t}`]) { const a = ctx.judge(p, i, f), b = ctx.judge(p, i, t), same = m => m && { ...m, msg: m.msg.replace(/^Close: .*? (gives|is) /, 'Close: # $1 ') }; namedN++; if (JSON.stringify(same(a)) !== JSON.stringify(same(b))) { named++; namedEx = namedEx || `"${f}" for ${plain(ans, 7)}: ${(a || { msg: 'right' }).msg.slice(0, 60)}`; } }
      for (const t of V) { if (/e/.test(t)) continue; count.values++; const forms = [t, `(${t})`, `≈ ${t}`, ...(t.includes('.') ? [t.replace('.', ',')] : []), ...(unit && !unit.startsWith('(') ? [`${t} ${unit}`] : [])];
        for (const f of forms) { const w = JSON.stringify(ctx.judge(p, i, f)); for (const [name, s] of Object.entries(SP)) { const g = f.replace(/-?\d+/, m => group(m, s)); if (g === f) continue; count.replies++; if (JSON.stringify(ctx.judge(p, i, g)) !== w) (bad[name] = bad[name] || []).push(`"${g}" for ${plain(ans, 7)}: ${(ctx.judge(p, i, g) || { msg: 'right' }).msg.slice(0, 60)}`); } }
        const d = t.replace('-', ''); if (/^\d{4,}/.test(d)) for (const n of [1, 2]) { const g = `${d.slice(0, n)} ${d.slice(n)}`; if (/^\d+ \d{3}(\D|$)/.test(g) || Math.abs(ans - +ans.toPrecision(n)) <= 1e-9 * Math.abs(ans)) continue;   /* 7200 is exact at 2 figures */ twoN++; if (ctx.judge(p, i, g) === null) two++; } } } }
  if (!count.replies) { console.log(`     ${u.unit}: no answer of 1,000 or more in ${count.problems} problems`); continue; }
  for (const name of Object.keys(SP)) ok(!(bad[name] || []).length, `${u.unit}: ${name}: ${(bad[name] || []).length} of ${count.replies / 4} replies differ from the same number without it: ${(bad[name] || [])[0]}`);
  ok(!named, `${u.unit}: a name in front changes ${named} of ${namedN} replies: ${namedEx}`);
  ok(!two, `${u.unit}: "12 34" is taken for 1234 in ${two} of ${twoN}`);
  console.log(`     ${u.unit}: ${count.problems} problems, ${count.values} values, ${count.replies} replies compared, ${twoN} split numbers`); }

{ const { LP } = world(), calc = t => { try { return LP.calcEval(t); } catch (e) { return e.message; } }, no = /^Remove the space inside the number/;
  for (const s of Object.values(SP)) for (const [t, v] of [['1_000', 1000], ['2_594,7', 2594.7], ['2_594.7', 2594.7], ['1_000,500', 1000.5], ['1_234_567 / 1_000', 1234.567], ['3 × 2_595', 7785], ['√(10_000)', 100], ['−2_595 + 1_000', -1595]]) { const g = calc(t.replaceAll('_', s)); ok(Math.abs(g - v) < 1e-9, `the calculator reads ${t} as ${v} (${g})`); }
  for (const t of ['12 34', '1 2345', '12 345 67', '0 595', '1.5 595', '1234 567']) ok(no.test(calc(t)), `the calculator still asks about "${t}" (${calc(t)})`);
  for (const [t, v] of [['1000,500', 1000.5], ['1000,5', 1000.5], ['1.000', 1], ['1,000.5', 1000.5], ['1,000,000', 1e6], ['1,234,567', 1234567], ['0,749', .749], ['1,004.5', 1004.5], ['55,6', 55.6], ['45,701 + 397.4', 46098.4]]) { const g = calc(t); ok(Math.abs(g - v) < 1e-9, `the calculator reads ${t} as ${v} (${g})`); }
  ok(/could be 1\.234 or 1234/.test(calc('1,234')) && /could be 1\.000 or 1000/.test(calc('1,000')), 'the calculator still asks about 1,234 and 1,000');
  for (const t of ['1000, 500', '1_000, 500', '1, 234', '12 ,5', '3 × 1000, 500 + 2']) for (const s of Object.values(SP)) { const g = calc(t.replaceAll('_', s)); ok(/use a point for decimals, and no commas/.test(g), `the calculator does not guess at a comma with a space beside it: "${t}" (${g})`); } }

{ const P = read('kit/lesson/player.js'), num = P.slice(P.indexOf("else askEl.querySelector('form').onsubmit"), P.indexOf('go.onclick = () => { playing = true;')), miss = cut('  const miss =', '  const miss0 ='), mark = cut("  if (keyOnly) $('.markall').onclick", "  el.querySelectorAll('.chain .blank form')");
  ok(/joinGroups\(numIn\.value\)/.test(num) && (num.match(/numIn\.value/g) || []).length === 1, "the lesson's own number boxes join the groups, and read the box once");
  ok(/joinGroups/.test(miss) && /joinGroups/.test(mark), 'the repeat checks (one box, and the exam marked together) join the groups'); }
console.log(`typed: ${passes} passed, ${fails} failed`); process.exit(fails ? 1 : 0);
