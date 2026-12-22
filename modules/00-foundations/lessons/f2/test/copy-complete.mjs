// copy.md lists every word of f2 the owner has to sign. In node, no browser:
//   1  practice: 20,000 draws a skill, other draws than copy.mjs makes: every text in a problem, whatever its field is called, stands
//      in copy.md as a whole row of that skill, in the same words (only the numbers may differ);
//   2  the unit page and the Do: every run of words written in index.html stands in copy.md;
//   3  the Watch: every step has its narration, its board where it has one, and its question's box, hints and feedback there.
//   node modules/00-foundations/lessons/f2/test/copy-complete.mjs
import { readFileSync } from 'node:fs'; import { skills, rng, cell, norm } from './practice-texts.mjs';
let n = 0, fails = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('FAIL ' + m); } };
const md = readFileSync(new URL('../copy.md', import.meta.url), 'utf8'), rows = md.slice(md.indexOf('## All learner text')).split('\n').filter(l => l.startsWith('| ')).map(l => l.split(/(?<!\\)\|/).map(x => x.trim()));
/* fields that are not words on the page: keys, the formula the checker reads (a trap's first part too), and units (listed with their label) */
const QUIET = new Set(['kind', 'variant', 'm', 'expr', 'vars', 'unit', 'easy', 'nForms']);
for (const [id, sk] of Object.entries(skills())) { const have = new Set(rows.filter(r => r[1].startsWith(`Practise · ${id}`)).map(r => norm(r[3]))), all = new Map(), add = (k, t) => { if (/\p{L}/u.test(t)) all.set(norm(t), k); };
  const walk = (o, k) => { if (typeof o === 'string') add(k, o); else if (Array.isArray(o)) { if (k === 'givens') o.forEach(g => add('given', g[2] ? `${g[0]} (${g[2]})` : g[0])); else if (k === 'traps') o.forEach(t => add('feedback', t[1])); else o.forEach(x => walk(x, k)); } else if (o && typeof o === 'object') Object.entries(o).forEach(([q, x]) => { if (QUIET.has(q)) return; if ((q === 'label' || q === 'ask') && o.unit) add(q, `${x} (${o.unit})`); else walk(x, q); }); };
  for (let i = 0; i < 20000; i++) walk(sk.gen(rng(i * 104729 + 5), i % 3 ? {} : { first: true }), 'problem');
  const miss = [...all].filter(([t]) => !have.has(t)); ok(all.size > 30, `${id}: only ${all.size} texts read`); ok(!miss.length, `${id}: ${miss.length} of ${all.size} texts are not in copy.md: ${miss.slice(0, 5).map(([t, k]) => `${k}: ${t}`).join(' / ')}`); console.log(`     ${id}: ${all.size} texts, ${miss.length} missing`); }
/* the words written in index.html, its comments, styles and tags' own attributes out */
const src = readFileSync(new URL('../index.html', import.meta.url), 'utf8'), body = src.slice(src.indexOf('<body')).replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|^\s*\/\/.*$|\s{2,}\/\/ .*$/gm, ' ').replace(/<\/?(?:strong|em|b|i|code|span|sub|sup)\b[^<>]*>/g, '').replace(/<\/?[a-z][^<>]*>/g, ' | '), flat = norm(md.replace(/\\\|/g, '|'));
/* written in the page but never seen: the shared player answers the first press of Reset with its own button (practice.js, #reset-yes) */
const UNSEEN = ['Click again to wipe all progress'], shared = /getElementById\('reset-yes'\)/.test(readFileSync(new URL('../../../../../kit/lesson/practice.js', import.meta.url), 'utf8')); ok(shared, 'the shared player no longer answers Reset: the page\'s own words are seen again, so list them');
const runs = [...new Set([...body.matchAll(/\p{L}[\p{L}’]*(?:,? \p{L}[\p{L}’]*){3,}/gu)].map(m => m[0]).filter(t => !/^\S+(?:, \S+)+$/.test(t)).map(norm))], gone = runs.filter(t => !UNSEEN.includes(t) && !flat.toLowerCase().includes(t.toLowerCase()));
ok(runs.length > 60, `only ${runs.length} runs of words read from index.html`); ok(!gone.length, `index.html: ${gone.length} of ${runs.length} runs of words are not in copy.md: ${gone.join(' / ')}`);
/* lesson.js needs the player to run: its texts are read from the source, with the numbers it fills in left open */
const lesson = readFileSync(new URL('../lesson.js', import.meta.url), 'utf8'), steps = new Set(rows.map(r => /^Watch step (\d+)$/.exec(r[1])).filter(Boolean).map(m => +m[1])), count = (w, what) => rows.filter(r => r[1] === `Watch step ${w}` && r[2] === what).length, sum = what => [...steps].reduce((a, i) => a + count(i, what), 0), inSrc = re => [...lesson.matchAll(re)].length;
ok(steps.size === 17 && [...steps].every(i => count(i, 'narration') === 1), `the Watch's 17 narrations are listed (${sum('narration')})`);
for (const [what, re] of [['explained again', /^\s*more:/gm], ['board', /^\s*eq:/gm], ['question', /\bask:\s*\{/g], ['answer box', /\bplaceholder:/g], ['answer feedback', /\bwhy:/g]]) ok(sum(what) === inSrc(re), `the Watch: ${inSrc(re)} × ${what} in lesson.js, ${sum(what)} in copy.md`);
console.log(fails ? `f2 copy: ${fails} failed of ${n}` : `f2 copy: all ${n} passed; ${runs.length} runs of words in index.html`); process.exit(fails ? 1 : 0);
