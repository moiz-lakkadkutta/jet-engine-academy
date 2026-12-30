/* c5's five skills, 20,000 problems each, judged by the marking the page uses (practice.js judgeNum, player.js formulaMatch; marking.mjs loads them).
     node modules/03-cycle-and-performance/lessons/c5/test/skills.mjs [problems per skill]      (in node, no screen: the same at 390 and at 1280)
   a number problem   the last step is the answer; the answer and every step to 3 figures is right; every taught route (p.via) worked in full, to 5 and to 4
                      figures, and typed in full and to 5, 4 and 3, is right; worked to 3 figures it is right or gets the soft message about 4 figures (or, where the
                      value looks like a rounding, the kit's own free note), never the name of a mistake; every named mistake is refused with its own message, on the answer alone and in its box; the forms a phone types are read
   the formula skill  every formula is right as written and in every form a phone types (t1, T₁, η, eta, small letters, spaces, ×, ÷, −, no × at all);
                      every mistake differs from the answer, and in every such form it is answered with its own message
   both               every type comes, evenly; no broken text
   Two processes side by side. Then a fault is planted for each and must be caught. Last line: "c5 skills: N passed, M failed". */
import { fork } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { world, rng, box, soft, typed, KEEP } from './marking.mjs';
const TYPES = { 'c5.exit': 9, 'c5.meas': 9, 'c5.poly': 9, 'c5.turb': 8, 'c5.derive': 9 }, figs = n => v => v ? +v.toPrecision(n) : 0, full = v => { const t = String(+v.toPrecision(12)); return t.replace(/\D/g, '').length < 3 ? typed(v, 3) : t; };   // 81.0, not 81: two figures get the kit's own free note
/* the forms of a formula: [what, change] */
const sub = d => '₀₁₂₃₄₅₆₇₈₉'[d], FORMS = [
  ['as written', s => s], ['small letters', s => s.toLowerCase()], ['capitals', s => s.replace(/\bcp\b/g, 'Cp').replace(/\bk\b/g, 'K').replace(/\be\b/g, 'E').replace(/\bn\b/g, 'N')], ['T₁', s => s.replace(/T(\d)/g, (m, d) => 'T' + sub(d))], ['t₁', s => s.replace(/T(\d)/g, (m, d) => 't' + sub(d)).toLowerCase()], ['T_1', s => s.replace(/T(\d)/g, 'T_$1')],
  ['η', s => s.replace(/\bn\b/g, 'η')], ['eta', s => s.replace(/\bn\b/g, 'eta')], ['Eta, as a phone starts a word', s => s.replace(/\bn\b/g, 'Eta')], ['× and ÷', s => s.replace(/\*/g, '×').replace(/\//g, '÷')], [' × and ÷ with spaces', s => s.replace(/\*/g, ' × ').replace(/\//g, ' ÷ ')], ['the letter x', s => s.replace(/\*/g, ' x ')], ['·', s => s.replace(/\*/g, '·')],
  ['the long minus', s => s.replace(/-/g, '−')], ['no spaces', s => s.replace(/ /g, '')], ['a space round every sign', s => s.replace(/\s*([-+*/^()])\s*/g, ' $1 ').trim()], ['a space for ×', s => s.replace(/\*/g, ' ')], ['with its name in front', s => 'y = ' + s],
  ['all of a phone’s at once', s => s.toLowerCase().replace(/t(\d)/g, (m, d) => 't' + sub(d)).replace(/\bn\b/g, 'η').replace(/\*/g, ' × ').replace(/\//g, ' ÷ ').replace(/-/g, '−')] ];
const formula = (W, p, no) => { const { LP } = W; let n = 0;
  const say = src => { try { return LP.formulaMatch(src, p.expr, p.vars); } catch (e) { return 'not read: ' + e.message; } }, name = src => { const t = p.traps.find(([f]) => { try { return LP.sameFormula(src, f, p.vars); } catch (e) { return false; } }); return t && t[1]; };
  for (const [what, f] of FORMS) { n++; const m = say(f(p.expr)); if (m !== true) no(`formula, ${what}`, `${p.ask} ${f(p.expr)}: ${m}`); }
  const pts = LP.testValues(p.vars, 200), val = src => pts.map(v => LP.calcEval ? LP.calcEval(src, 0, v) : NaN);
  for (const [t, msg] of p.traps) { n++; if (say(t) !== false) no('formula, a mistake equals the answer', `${p.ask} ${t} beside ${p.expr}: ${say(t)}`);
    for (const [what, f] of FORMS) { n++; const m = say(f(t)), g = name(f(t)); if (m !== false || g !== msg) no(`formula, a mistake written with ${what}`, `${f(t)}: ${m === false ? `got "${g}"` : m}`); } }
  return n; };
/* one part: some skills, N problems each; what is wrong, by kind */
export const sweep = (ids, N, edit) => { const W = world(edit), bad = {}, c = { problems: 0, checks: 0, three: 0, kept: 0, notes: {} };
  for (const id of ids) { const seen = {}, done = {}; for (let i = 1; i <= N; i++) { const p = W.JetSkills[id].gen(rng(i * 7919 + id.length), i % 5 ? { solo: true } : {}); let k = p.variant; seen[k] = (seen[k] || 0) + 1; c.problems++;
      const no = (what, ex) => { const b = bad[`${id} ${p.m}: ${what}`] = bad[`${id} ${p.m}: ${what}`] || { n: 0, ex }; b.n++; };
      if (id === 'c5.derive') { if (done[p.expr]) continue; done[p.expr] = 1; if (/undefined|NaN/.test(JSON.stringify(p))) no('broken text', p.ctx); c.checks += formula(W, p, no); continue; }
      /* a highest value is typed rounded down (limit: 'max'); past it, only the kit's free note is a fair reply */
      const lim = (v, n) => p.limit ? W.LP.limitTo(v, p.limit, n) : v, past = m => p.limit && m.free && m.close && /past the limit|above the highest value/.test(m.msg);
      const L = p.steps[p.steps.length - 1], J = (t, w) => { c.checks++; return W.judge(p, t, w); };
      if (/undefined|NaN|Infinity/.test(JSON.stringify([p.ctx, p.givens, p.hints, p.sense, p.steps.map(s => [s.label, s.show, s.v])]))) no('broken text', p.ctx); c.checks++;
      if (!(Math.abs(L.v - p.ans) <= 1e-9 * Math.abs(p.ans))) no('the last step is not the answer', `${L.v}, ${p.ans}`);
      if (!p.via(v => v).every(v => Math.abs(v - p.ans) <= 1e-9 * Math.abs(p.ans))) no('a taught route in full does not give the answer', `${p.via(v => v)}, ${p.ans}`);
      { const t = typed(lim(p.ans, 3), 3), m = J(t); if (m) no('the answer to 3 figures is refused', `${t} for ${p.ans}: ${m.msg}`); }
      p.steps.forEach((s, j) => { const t = typed(s === L ? lim(s.v, 3) : s.v, 3), m = J(t, box(p, j)); if (m) no(`step ${j + 1} to 3 figures is refused`, `${t} for ${s.v}: ${m.msg}`); });
      for (const f of [0, 5, 4]) p.via(f ? figs(f) : v => v).forEach((v, j) => { if (p.limit) { const t = typed(lim(v, 3), 3), m = J(t); if (m) no(`route ${j + 1}, worked ${f ? `to ${f} figures` : 'in full'} and rounded down, is refused`, `${t} for ${p.ans}: ${m.msg}`); }
        for (const t of [full(v), typed(v, 5), typed(v, 4), typed(v, 3)]) { const m = J(t); if (m && !past(m)) no(`route ${j + 1}, worked ${f ? `to ${f} figures` : 'in full'}, is refused`, `${t} for ${p.ans}: ${m.msg}`); } });
      p.via(figs(3)).forEach((v, j) => { for (const t of [full(v), typed(v, 4), typed(v, 3)]) for (const w of [null, box(p, p.steps.length - 1)]) { const m = J(t, w); c.three++; if (!m) continue; if (KEEP.test(m.msg) && !m.trap) { c.kept++; continue; } if (m.close) { c.kept++; const q = /boxes above/.test(m.msg) ? 'values rounded in the boxes above' : /cut off/.test(m.msg) ? 'cut off, not rounded' : /figure/.test(m.msg) ? 'too few figures' : m.msg; c.notes[q] = (c.notes[q] || 0) + 1; continue; } no(`route ${j + 1}, worked to 3 figures, ${m.trap ? 'is called a mistake' : 'gets no word about figures'}`, `${t} for ${p.ans}: ${m.msg}`); } });
      /* rounded to 3 figures a mistake can lie nearer to another one: then the other's name is the fair reply */
      const near = (traps, w, msg, t, x) => (w ? w.pool : p.traps).some(o => o[1] === msg && Math.abs(o[0] - t) < Math.abs(x[0] - t));
      const slips = (traps, w, at) => { for (const x of traps) { if (soft(x)) continue; for (const t of [typed(x[0], 5), typed(x[0], 3)]) { const m = J(t, w); if (!m) no(`${at}, a mistake is marked right`, `${t} for ${w ? w.v : p.ans}: ${x[1]}`); else if (m.msg !== x[1] && !m.close && !near(traps, w, m.msg, t, x)) no(`${at}, a mistake gets another message`, `${t} for ${w ? w.v : p.ans} is "${x[1]}", got "${m.msg}"`); } } };
      /* work times the flow in kg/s is a power: the reply must call it that, and never an exponent */
      { const flow = p.givens.find(g => g[2] === 'kg/s'); if (flow) for (const q of [1, 1000]) { const v = p.ans * flow[1] / q, x = p.traps.find(([t]) => Math.abs(t - v) <= 1e-9 * v); c.checks++; if (!x || !/\bpower\b/.test(x[1]) || /exponent/.test(x[1])) no('the power of the whole flow gets another name', `${v}: ${x && x[1]}`); } }
      /* a measured exit worked with one k: the problem says that cp is kept at one value */
      if (id === 'c5.meas') { c.checks++; if (!/one cp for all temperatures/.test(p.ctx)) no('the one cp is not said', p.ctx); }
      slips(p.traps, null, 'answer'); p.steps.forEach((s, j) => slips(s.traps || [], box(p, j), `step ${j + 1}`));
      if (i % 10 === 0) { const a = typed(lim(p.ans, 4), 4), u = p.unit && p.unit[0] !== '(' ? p.unit : ''; for (const t of [` ${a} `, a.replace('.', ','), `= ${a}`, `T2 = ${a}`, `T₂ = ${a}`, `η=${a}`, `≈${a}`, ...(u ? [`${a}${u}`, `${a} ${u}`, ...(u === 'K' ? [`${a} kelvin`] : u === '%' ? [`${a} percent`] : [])] : []), ...(+a >= 1000 ? [`${a[0]},${a.slice(1)}`, `${a[0]} ${a.slice(1)}`] : [])]) { const m = J(t); if (m) no('a typed form is not read', `"${t}" for ${p.ans}: ${m.msg}`); } } }
    const k = Object.values(seen); c.checks++; if (k.length !== TYPES[id] || Math.min(...k) < 0.7 * N / TYPES[id]) bad[`${id}: not every type comes evenly`] = { n: 1, ex: JSON.stringify(seen) }; }
  return { ...c, bad }; };
if (process.argv[2] === '--part') process.on('message', ([ids, N]) => { process.send(sweep(ids, N), () => process.exit(0)); });
else if (process.argv[1] === fileURLToPath(import.meta.url)) { const N = +process.argv[2] || 20000, t0 = Date.now();
  const part = ids => new Promise((res, rej) => { const c = fork(fileURLToPath(import.meta.url), ['--part']); let got; c.on('message', m => { got = m; }); c.on('exit', k => got ? res(got) : rej(new Error(`${ids} stopped: ${k}`))); c.send([ids, N]); });
  const R = await Promise.all([part(['c5.exit', 'c5.derive', 'c5.meas']), part(['c5.poly', 'c5.turb'])]), sum = k => R.reduce((a, r) => a + r[k], 0), bad = Object.assign({}, ...R.map(r => r.bad)); let pass = 0, fail = 0;
  for (const [k, b] of Object.entries(bad)) { fail++; console.log(`FAIL ${k} × ${b.n} (${b.ex})`); }
  console.log(`     ${sum('problems')} problems, ${sum('checks')} answers judged; ${sum('three')} from 3-figure working: ${sum('three') - sum('kept')} right or listed above, ${sum('kept')} told to keep more figures (of these by a free note of the kit: ${Object.entries(R.reduce((a, r) => { for (const [k, v] of Object.entries(r.notes)) a[k] = (a[k] || 0) + v; return a; }, {})).map(([k, v]) => `${k} ${v}`).join(', ')}); ${((Date.now() - t0) / 1000).toFixed(0)} s`); if (sum('problems') === N * 5) pass++; else { fail++; console.log('FAIL not every problem was drawn'); }
  const LAST = 'const p = g1(r, o); p.traps', plants = [   // skill, what, file, text, with, what must be found
    ['c5.turb', 'a power called an exponent', 'skills.js', 'That is the power of all the gas. The', 'That is the exponent of all the gas. The', /the power of the whole flow gets another name/],
    ['c5.meas', 'a problem that does not say the one cp', 'skills.js', 'in percent? Use k = ${G.k} and one cp for all temperatures.', 'in percent? Use k = ${G.k}.', /the one cp is not said/],
    ['c5.exit', 'a tolerance too tight for 4-figure working', 'skills.js', LAST, 'const p = g1(r, o); p.tol /= 40; p.traps', /worked to 4 figures, is refused/],
    ['c5.meas', 'an answer that is wrong to 3 figures', 'skills.js', LAST, 'const p = g1(r, o); p.tol /= 40; p.traps', /the answer to 3 figures is refused/],
    ['c5.meas', 'no message about 4 figures', 'skills.js', LAST + '.push(...p.keep.map(v => [v, KEEP, { soft: true }]))', 'const p = g1(r, o)', /worked to 3 figures, gets no word/],
    ['c5.turb', 'a mistake with the name of another', 'skills.js', LAST, 'const p = g1(r, o); p.traps.unshift([p.traps[0][0], \'x\']); p.traps', /answer, a mistake gets another message/],
    ['c5.turb', 'a mistake that is right', 'skills.js', LAST, 'const p = g1(r, o); p.traps.push([p.ans * 1.0005, \'x\']); p.traps', /answer, a mistake is marked right/],
    ['c5.exit', 'a last step that is not the answer', 'skills.js', LAST, 'const p = g1(r, o); p.steps[p.steps.length - 1].v *= 1.001; p.traps', /the last step is not the answer/],
    ['c5.poly', 'a route that ends elsewhere', 'skills.js', 'via: c => [d.T * c(Math.pow(d.r, c(x))), d.T * c(B)]', 'via: c => [d.T * c(Math.pow(d.r, c(k))), d.T * c(B)]', /a taught route in full/],
    ['c5.poly', 'a draw where 4-figure working ends past the limit', 'skills.js', '!!p.limit && [5, 4]', 'false && [5, 4]', /worked to 4 figures and rounded down, is refused/],
    ['c5.poly', 'a type that never comes', 'skills.js', 'if (i < 0) return cycle(key, a);', 'if (i < 0) return cycle(key, a.slice(1));', /not every type comes/],
    ['c5.derive', 'a formula mistake that equals the answer', 'skills.js', "['T1*PR^k', 'That is a perfect compressor.", "['PR^(k/e)*T1', 'That is a perfect compressor.", /a mistake equals the answer/],
    ['c5.derive', 'η that is not read', 'player.js', "src.replace(/η|(?<![A-Za-z])eta(?![a-z])/gi, 'n')", 'src', /formula, η/],
    ['c5.derive', 'a small t1 that is not read', 'player.js', "/(?<![A-Za-z])t_?([0-9₀-₉])(?![0-9₀-₉])/g, 'T$1'", "/(?<![A-Za-z])t_?([0-9₀-₉])(?![0-9₀-₉])/g, 'Q$1'", /formula, small letters/]
  ];
  for (const [id, what, file, a, z, says] of plants) { let n = 0, r; try { r = sweep([id], 360, (t, f) => { if (f !== file) return t; n = t.split(a).length - 1; return t.replace(a, () => z); }); } catch (e) { r = { bad: { ['stopped: ' + e.message]: 1 } }; }
    if (n !== 1) { fail++; console.log(`FAIL planted: "${what}" finds its place ${n} times`); } else if (!Object.keys(r.bad).some(k => says.test(k) && !bad[k])) { fail++; console.log(`FAIL planted: ${what} is not caught (${Object.keys(r.bad).slice(0, 4).join('; ') || 'nothing said'})`); } else pass++; }
  console.log(`c5 skills: ${pass} passed, ${fail} failed (${plants.length} faults planted)`); process.exit(fail ? 1 : 0); }
