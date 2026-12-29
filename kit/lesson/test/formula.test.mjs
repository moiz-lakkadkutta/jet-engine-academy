/* How a typed formula is read, the first line a unit may choose, and one of m1's slips. No browser.
     node kit/lesson/test/formula.test.mjs
   1. η and eta are n where the question has n; vt2, VT2 are the swirl Vθ₂ where the question has it; ³ is a cube; nothing else changes
   2. practice.js shows P.start, where a problem has one, in the place of the first line of its worked solution
   3. m1, an axial stage: swirl change times radius is a named slip, and never inside the answer's tolerance
   4. sin and cos: keys and help line, always both, only for a question with `trig: true`; what the keys write is read right; both places pass the flag on;
      every formula question of every lesson page without it keeps its keys and its line
   5. V1, V2, V3: swirls (Vθ₁) in a question that writes Vθ, plain speeds (V₁) in any other: keys, help line and the note after a right answer. Every formula question
      of every lesson that has them as swirls, Practise and Watch, keeps its keys, line and note. Planted: the rule taken away, and the rule for all
   Last line: "formula: N passed, M failed". */
import { readFileSync } from 'node:fs'; import vm from 'node:vm'; import { createRequire } from 'node:module'; import { RUNTIME_SCRIPTS, moduleUnits, unitScripts } from '../paths.mjs';
const ROOT = new URL('../../../', import.meta.url).pathname, require = createRequire(import.meta.url), read = f => readFileSync(ROOT + f, 'utf8');
let passes = 0, fails = 0; const ok = (c, m) => { if (c) passes++; else { fails++; console.log('FAIL ' + m); } };
const ctx = { JetRef: require(ROOT + 'kit/reference/reference.js'), console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} }; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext('{ let s = 20261223; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; }', ctx);
for (const f of [...RUNTIME_SCRIPTS, 'modules/05-turbomachinery/lessons/m1/calc.js', 'modules/05-turbomachinery/lessons/m1/skills.js']) vm.runInContext(read(f), ctx, { filename: f });
const { LP, JetSkills: S } = ctx, is = (src, expr, vars) => { try { return !!LP.formulaMatch(src, expr, vars); } catch (e) { return e.message; } };

const heat = { W: [1, 9], n: [.3, .5], H: [4, 5] }, swirl = { V2: [80, 160], dh: [2e4, 4e4], U: [250, 400] }, temps = { V: [1, 9], T1: [200, 300] }, both = { V1: [10, 90], T1: [200, 300], n: [1, 2] };
for (const [t, e, v] of [['W/(η*H)', 'W/(n*H)', heat], ['W/(eta H)', 'W/(n*H)', heat], ['W/(Eta*H)', 'W/(n*H)', heat], ['1 − η', '1-n', heat], ['vt2 - dh/U', 'V2-dh/U', swirl], ['VT2 − dh/U', 'V2-dh/U', swirl], ['v_t2 - dh/U', 'V2-dh/U', swirl], ['vt₂ - dh/U', 'V2-dh/U', swirl], ['Vt2 - dh/U', 'V2-dh/U', swirl], ['Vθ₂ - dh/U', 'V2-dh/U', swirl], ['Vt2³/Vt2² - dh/U', 'V2-dh/U', swirl], ['U³', 'U^3', swirl], ['VT1', 'V*T1', temps]]) ok(is(t, e, v) === true, `"${t}" is read as ${e} (${is(t, e, v)})`);
for (const [t, e, v] of [['W/(theta*H)', 'W/(n*H)', heat], ['W/(beta*H)', 'W/(n*H)', heat], ['η*U', 'U', swirl], ['VT1', 'V1', both], ['vt1 - dh/U', 'V2-dh/U', swirl]]) ok(is(t, e, v) !== true, `"${t}" is not taken for ${e}`);

const src = read('kit/lesson/practice.js'), at = src.indexOf('  const first = P.start'), end = src.indexOf('  const HINTS =', at); ok(at > 0 && end > at, 'practice.js: the lines that choose the first line are found');
const shown = P => vm.runInNewContext(`const formula = true, stage = 1, opts = {}, id = 'x', ST = { skills: {} }, S = {}, howLine = () => 'METHOD'; ${src.slice(at, end)}; ({ start, given, restate })`, { P });
const work = ['a = b and c = d', 'a = 2'], own = shown({ ctx: 'Find a.', work, start: 'c = 2d' }), plain = shown({ ctx: 'Find a.', work }), rep = shown({ ctx: 'Find a where c = 2d.', work, start: 'c = 2d' });
ok(/Start from: c = 2d</.test(own.start) && own.given.join() === 'c=2d', `a problem's own first line is shown, and is what the hints may not repeat (${own.start}; ${own.given})`);
ok(/Start from: a = b and c = d</.test(plain.start) && plain.given.length === 2, `without one, the first line of the worked solution (${plain.start})`);
ok(rep.restate && !/Start from/.test(rep.start) && /METHOD/.test(rep.start), 'one that only repeats the question gives way to the method line');

const rnd = vm.runInContext('Math.random', ctx); let n = 0, right = 0, told = 0; for (let k = 0; k < 40000 && n < 3000; k++) { const p = S['m1.euler'].gen(rnd, {}); if (!/^An axial compressor stage/.test(p.ctx)) continue; n++; const g = p.givens.map(x => x[1]), w = (g[3] - g[2]) * g[0]; if (Math.abs(w - p.ans) <= p.tol) right++; const t = LP.nearestTrap(w, p.traps, p.tol); if (t && /by the radius/.test(t[1])) told++; }
ok(n === 3000 && !right && told === n, `m1, axial stage: swirl change × radius is never marked right and is named (${n} draws, ${right} right, ${told} named)`);
/* 4 */
const keys = h => [...h.matchAll(/data-sym="([^"]*)"/g)].map(x => x[1]), th = { m: [5, 50], V: [10, 90], a: [20, 160] }, Q = 'A jet turns by the angle a. Write the push using m, V and a.', off = LP.formulaHelp(th, Q), on = LP.formulaHelp(th, Q, true);
ok(keys(on).filter(k => /^(sin|cos)$/.test(k)).join() === 'sin,cos' && /with sin, cos, π \(or pi\) and numbers/.test(on) && /aria-label="sine"/.test(on) && /aria-label="cosine"/.test(on), `trig: true: both keys, with their names, and both in the line (${keys(on)})`);
ok(!/\b(sin|cos)/.test(off) && keys(on).filter(k => !/^(sin|cos)$/.test(k)).join() === keys(off).join(), `without it neither, though the question names an angle, and the other keys are the same (${keys(off)})`);
ok(is('m×V×(1−cosa)', 'm*V*(1 - cos(a))', th) === true && is('m×V×sin(a)', 'm*V*sin(a)', th) === true && is('m×V×(1−sina)', 'm*V*(1 - cos(a))', th) !== true, 'what the two keys write is read right, with and without brackets, in degrees');
for (const [f, part] of [['kit/lesson/practice.js', 'P.trig)'], ['kit/lesson/player.js', 'a.trig)']]) { const at = read(f).split('LP.formulaHelp(').slice(1).map(x => x.slice(0, 70)); ok(at.some(x => x.includes(part)), `${f} passes the question's flag on (${part})`); }
{ let seen = 0, wrong = []; for (const d of moduleUnits()) { const c = { JetRef: ctx.JetRef, console, document: ctx.document, queueMicrotask() {} }; c.window = c; vm.createContext(c); for (const f of [...RUNTIME_SCRIPTS, d + 'calc.js', d + 'skills.js']) vm.runInContext(read(f), c, { filename: f });
    for (const [id, k] of Object.entries(c.JetSkills)) if (k.kind === 'formula') for (let i = 0, had = new Set(); i < 120; i++) { const p = k.gen(Math.random, {}); if (had.has(p.variant)) continue; had.add(p.variant); seen++; const h = c.LP.formulaHelp(p.vars, `${p.ctx} ${p.ask}`, p.trig), has = keys(h).filter(x => x === 'sin' || x === 'cos').length, wants = /\b(sin|cos)\(/.test(p.expr); if (has !== (p.trig ? 2 : 0) || wants && !p.trig) wrong.push(p.variant); } }
  ok(seen > 100 && !wrong.length, `every formula question of every lesson: sin and cos where it is marked, none elsewhere, and marked where its answer needs one (${seen} questions; ${wrong.join(', ') || 'none wrong'})`); }
/* 5 */
const load = (files, edit = t => t) => { const c = { JetRef: ctx.JetRef, console, document: ctx.document, queueMicrotask() {} }; c.window = c; vm.createContext(c); for (const f of files) vm.runInContext(edit(read(f), f), c, { filename: f }); return c; };
const tip = (LP, src, vars, text) => { LP.vTip.said = new Set(); return LP.vTip(src, vars, text); }, duct = { r: [1, 2], V1: [2, 30], V2: [35, 95] }, DUCT = 'Air speeds up from V1 to V2. Write the fall in pressure using r, V1 and V2.', TURN = 'Euler: Δh₀ = U(Vθ₂ − Vθ₁). Write Δh₀ using U, Vθ₁ and Vθ₂.', wheel = { U: [200, 400], V1: [10, 90], V2: [100, 200] };
const speeds = LP => { const bad = [], no = (c, m) => { if (!c) bad.push(m); }, h = LP.formulaHelp(duct, DUCT), w = LP.formulaHelp(wheel, TURN);
  no(keys(h).slice(0, 3).join() === 'r,V₁,V₂' && !/θ|Vt\d/.test(h) && /<code>V1<\/code> <code>V2<\/code>/.test(h), `a duct shows ${keys(h).slice(0, 3)}`); no(!tip(LP, 'r*(V2^2-V1^2)/2', duct, DUCT), 'a duct gets the note on swirl');
  no(keys(w).slice(0, 3).join() === 'U,Vθ₁,Vθ₂' && /<code>Vt1<\/code>/.test(w), `a wheel shows ${keys(w).slice(0, 3)}`); no(/V₁ and V₂ were read as Vθ₁ and Vθ₂, the swirl/.test(tip(LP, 'U*(V2-V1)', wheel, TURN)), 'a wheel gets no note on swirl'); return bad; };
ok(!speeds(LP).length && is('0.5*r*(V₂²−V₁²)', 'r*(V2^2 - V1^2)/2', duct) === true, `V1 and V2 are plain speeds in a duct, and swirls where the question writes Vθ (${speeds(LP).join('; ') || 'both right'})`);
const RULE = "const plainV = text => !/Vθ/.test(text || '');"; for (const [what, z] of [['all swirls', 'const plainV = () => false;'], ['all plain', 'const plainV = () => true;']]) { const c = load(RUNTIME_SCRIPTS, (t, f) => f.endsWith('player.js') ? t.split(RULE).join(z) : t); ok(read('kit/lesson/player.js').split(RULE).length === 2 && speeds(c.LP).length === 2, `planted: ${what} is seen (${speeds(c.LP).join('; ')})`); }
ok(/LP\.vTip\(src, P\.vars, `\$\{P\.ctx\} \$\{P\.ask\}`\)/.test(read('kit/lesson/practice.js')), 'practice.js gives the note the text of the question');
{ const swirls = [], plain = [], changed = []; for (const d of moduleUnits()) { const c = load(unitScripts(d)), u = d.split('/').at(-2), look = (id, vars, text) => { const V = Object.keys(vars).filter(k => /^V[1-3]$/.test(k)); if (!V.length) return; if (!/^m[12]$/.test(u)) { plain.push(id); if (/θ|Vt\d/.test(c.LP.formulaHelp(vars, text)) || tip(c.LP, V.join('+'), vars, text)) changed.push(id); return; }
      swirls.push(id); const h = c.LP.formulaHelp(vars, text); if (h !== c.LP.formulaHelp(vars, text + ' Vθ') || !V.every(k => h.includes(`data-sym="Vθ${'₀₁₂₃'[k[1]]}"`)) || !tip(c.LP, V.join('+'), vars, text)) changed.push(id); };
    for (const [id, k] of Object.entries(c.JetSkills)) if (k.kind === 'formula' && id.startsWith(u + '.')) for (let i = 0, had = new Set(); i < 400; i++) { const p = k.gen(Math.random, {}); if (had.has(p.variant)) continue; had.add(p.variant); look(p.variant, p.vars, `${p.ctx} ${p.ask}`); }
    c.LESSON.steps.forEach((s, i) => { if (s.ask && s.ask.expr) look(`${u} step ${i + 1}`, s.ask.vars, s.ask.q); }); }
  ok(swirls.length >= 25 && !changed.length, `every question of m1 and m2 with a swirl keeps its keys, line and note, and no other lesson shows one (${swirls.length} with swirls, ${plain.length} with plain speeds; ${changed.join(', ') || 'none wrong'})`); }
console.log(`formula: ${passes} passed, ${fails} failed`); process.exit(fails ? 1 : 0);
