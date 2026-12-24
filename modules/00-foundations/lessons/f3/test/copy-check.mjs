// f3's copy.md holds every learner text: nothing the owner signs is missing or out of date. No browser.
//   node modules/00-foundations/lessons/f3/test/copy-check.mjs        (made again by test/copy.mjs)
// Draws 4,000 problems a skill and looks for each whole text as a cell of the table, numbers replaced by #: problems, asks, step
// labels and working, hints, feedback, sense checks, worked lines; and the Watch's narration, questions, feedback and recap.
import { readFileSync } from 'node:fs'; import { createRequire } from 'node:module'; import vm from 'node:vm';
import { ROOT, RUNTIME_SCRIPTS } from '../../../../../kit/lesson/paths.mjs';
const U = new URL('../', import.meta.url).pathname, c = { JetRef: createRequire(import.meta.url)(ROOT + 'kit/reference/reference.js'), console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} }; c.window = c; vm.createContext(c);
const run = f => vm.runInContext(readFileSync(f, 'utf8'), c, { filename: f });
for (const f of RUNTIME_SCRIPTS.filter(f => /player\.js$|skills-runtime\.js$/.test(f))) run(ROOT + f);
for (const f of ['kit/ui/temp.js', 'kit/lesson/pics.js']) run(ROOT + f); for (const f of ['calc.js', 'pics/common.js', 'pics/rig.js', 'pics/arrows.js', 'pics/machine.js', 'skills.js', 'lesson.js']) run(U + f);
const norm = t => String(t ?? '').replace(/<[^>]+>/g, '').replace(/\\\|/g, '¦').replace(/[\d.,]+/g, '#').replace(/\s+/g, ' ').trim();
const cells = new Set(readFileSync(process.argv[2] || U + 'copy.md', 'utf8').split('\n').filter(l => l.startsWith('| ')).map(l => norm(l).split(' | ').slice(2).join(' | ').replace(/ ?\|$/, '').trim()));
let seed = 7, bad = 0, n = 0; const r = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const look = (where, all) => { const miss = [...all].filter(([k]) => k && !cells.has(k)); n += all.size; bad += miss.length; console.log(`${miss.length ? 'FAIL' : 'ok  '} ${where}: ${all.size} texts, ${miss.length} missing${miss.length ? ', e.g. ' + miss.slice(0, 3).map(m => `[${m[1][0]}] ${m[1][1].slice(0, 110)}`).join(' / ') : ''}`); };
const put = (m, kind, t) => { if (norm(t)) m.set(norm(t), [kind, String(t)]); };
{ const m = new Map(); for (const b of c.LESSON.steps) { put(m, 'narration', b.say); put(m, 'again', b.more); const a = b.ask; if (a) { put(m, 'question', a.q); put(m, 'why', a.why); (a.choices || []).forEach(x => put(m, 'choice', x)); (a.hints || []).forEach(x => put(m, 'hint', x)); (a.traps || []).forEach(x => put(m, 'feedback', x[1])); (a.whyNot || []).forEach(x => put(m, 'whyNot', x)); } } (c.LESSON.recap || []).forEach(x => put(m, 'recap', x)); look('Watch', m); }
for (const id of Object.keys(c.JetSkills).filter(k => k.startsWith('f3.'))) { const m = new Map(); put(m, 'title', c.JetSkills[id].title);
  for (let i = 0; i < 4000; i++) { const p = c.JetSkills[id].gen(r, i % 2 ? { solo: true } : {}); put(m, 'problem', p.ctx); put(m, 'ask', p.ask); put(m, 'sense', p.sense); put(m, 'show', p.show); put(m, 'method line', p.method); put(m, 'line after a miss', p.methodMiss); (p.hints || []).forEach(x => put(m, 'hint', x)); (p.traps || []).forEach(x => put(m, 'feedback', x[1])); (p.work || []).forEach(x => put(m, 'worked line', x));
    (p.steps || []).forEach(s => { put(m, 'step', s.label); put(m, 'working', s.show); (s.traps || []).forEach(x => put(m, 'step feedback', x[1])); }); }
  look(id, m); }
console.log(bad ? `f3 copy: ${bad} of ${n} texts missing from copy.md` : `f3 copy: all ${n} texts are in copy.md`); process.exit(bad ? 1 : 0);
