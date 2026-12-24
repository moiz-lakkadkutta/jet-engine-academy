/* An honest unit home: what the first page of a unit promises is true.
     node kit/lesson/test/home.mjs [unit ...]        QA_VIEWPORT 390 | 1280 (without it 1280)
   For each unit's built page, for a new learner and for one who has finished it:
     1  every part the unit has, Exam depth included, has a row the learner can see on the home; pressing it opens that part
     2  the time in a row agrees with the time the part itself names: the longest of each, within a quarter. A time for one skill or one problem
        ("10 to 20 min a skill") is not the part's time. A part that names a time has one in its row (Exam depth: its row may leave it out)
   The Watch is only reported: its rows give the listening time, while the part also names a longer one "with the questions".
   Then the test plants faults in the first unit's page, and fails if it misses one. Last line: "home: N passed, M failed". */
import { fileURLToPath } from 'node:url'; import { chromium } from '../../../tools/qa/node_modules/playwright/index.mjs';
const ROOT = fileURLToPath(new URL('../../../', import.meta.url)), units = (await import('./units.mjs')).pick(process.argv.slice(2)), W = +(process.env.QA_VIEWPORT || 1280);
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
/* the longest time a text names, in minutes, and its words; null when it names none */
const N = { half: .5, a: 1, an: 1, one: 1, two: 2, three: 3, four: 4 }, num = s => N[s.toLowerCase()] ?? +s;
export function longest(text) { let best = null;
  for (const s of text.replace(/\s+/g, ' ').split(/(?<=[.;:!?])\s/)) for (const m of s.matchAll(/\b(\d+(?:\.\d+)?|half|an?|one|two|three|four)(?:\s*(?:to|–|-|or)\s*(\d+(?:\.\d+)?|two|three|four))?\s*(?:an?\s+)?(min(?:ute)?s?|hours?|h)\b(\s+and a half)?/gi)) {
    if (/^\s*(?:a|an|per|each|every|for (?:a|each|every|one))\s+(?:\w+\s+)?(?:skill|problem|question)/i.test(s.slice(m.index + m[0].length)) || /\b(?:each|every|one|a|full)\s+(?:skill|problem|question|one)\b/i.test(s.slice(0, m.index))) continue;
    const v = (num(m[2] || m[1]) + (m[4] ? .5 : 0)) * (/^h/i.test(m[3]) ? 60 : 1); if (!best || v > best[0]) best = [v, m[0].trim()]; }
  return best; }
const b = await chromium.launch(), ID = { check: 'review' };   // the section #check is the part "review" in the address
async function open(u) { const c = await b.newContext({ viewport: { width: W, height: W === 390 ? 844 : 800 }, reducedMotion: 'reduce' }), p = await c.newPage(); await c.route(/^https?:/, r => r.abort()); await p.goto('file://' + ROOT + u.out); await p.waitForSelector('#u-home a', { state: 'attached' }); await p.waitForTimeout(250); return { c, p }; }
/* what is wrong with this home: a list of sentences, and how many things were looked at */
async function judge(p, u, times = true) { const bad = [], note = []; let seen = 0;
  const parts = await p.evaluate(() => [...document.querySelectorAll('#u-host section.part')].map(s => ({ id: s.id, why: [...s.querySelectorAll('.why')].filter(e => !e.closest('details')).map(e => e.textContent).join(' ') })));
  if (parts.length < 3) bad.push(`only ${parts.length} parts found: nothing to compare`);
  for (const { id, why } of parts) { const r = ID[id] || id, row = p.locator(`#u-home li a[href="#${r}"]`).filter({ visible: true }).first(); seen++;
    if (!await row.count()) { bad.push(`the part "${r}" exists, but the home has no row for it that a learner can see`); continue; }
    if (times) { const h = longest(await row.innerText()), t = longest(why); if (id === 'watch') { const q = /(\d+)(?:\s*min)?\s+with the questions/.exec(why); if (h && q && +q[1] > 1.25 * h[0]) note.push(`Watch: the home says ${h[1]}, the part says about ${q[1]} min with the questions`); }
      else if (t) { seen++; if (!h) { if (id !== 'deep') bad.push(`"${r}" names ${t[1]}, its row on the home names no time`); } else if (Math.max(h[0], t[0]) > 1.25 * Math.min(h[0], t[0])) bad.push(`the home says ${h[1]} for "${r}", the part itself says ${t[1]}`); } }
    await row.click({ timeout: 5000 }).catch(() => {}); await p.waitForTimeout(120); const at = await p.evaluate(i => [document.body.dataset.route, !!document.getElementById(i)?.getClientRects().length], id); if (at[0] !== r || !at[1]) bad.push(`the row of "${r}" does not open it (the page is at "${at[0]}")`);
    await p.evaluate(() => { location.hash = ''; }); await p.waitForTimeout(120); }
  return { bad, note, seen }; }
const finish = p => p.evaluate(() => { const U = JET_UNIT, P = JetPractice; for (const id of [...(U.skills || []), ...(U.deep || [])]) Object.assign(P.skill(id), { stage: 2, streak: 3, mastered: true, right: 3, tries: 3, box: 1, due: Date.now() + 3 * 864e5 }); for (const k of ['check', 'watch', 'design', 'mastered']) P.mark(`${U.id}.${k}`); location.hash = '#practise'; }).then(() => p.waitForTimeout(150)).then(() => p.evaluate(() => { location.hash = ''; })).then(() => p.waitForTimeout(150));
for (const u of units) { const { c, p } = await open(u);
  for (const who of ['a new learner', 'a learner who has finished']) { if (who !== 'a new learner') await finish(p); const j = await judge(p, u, who === 'a new learner'); pass += Math.max(0, j.seen - j.bad.length); for (const m of j.bad) ok(false, `${u.unit} at ${W}, ${who}: ${m}`); for (const m of j.note) console.log(`REPORT ${u.unit}: ${m}`); }
  await c.close(); }
/* the test itself: each planted fault is one more complaint than the page as it is. The home is drawn again after every visit to a part, so a plant must outlive that */
if (units.length) { const u = units[0], was = async plant => { const { c, p } = await open(u); if (plant) await p.evaluate(plant); const j = await judge(p, u); await c.close(); return j.bad; }, own = await was(null);
  for (const [what, plant, says] of [
    ['a part without a row', () => { const s = document.createElement('section'); s.className = 'part'; s.id = 'extra'; document.querySelector('#u-host').append(s); }, /"extra" exists/],
    ['a row that is there but hidden', () => { document.head.insertAdjacentHTML('beforeend', '<style>#u-home li a[href="#do"]{display:none!important}</style>'); }, /"do" exists/],
    ['a row that leads nowhere', () => { window.addEventListener('click', e => { if (e.target.closest('#u-home li a[href="#do"]')) { e.preventDefault(); e.stopImmediatePropagation(); } }, true); }, /"do" does not open/],
    ['a part that names a longer time', () => { document.querySelector('#practise .why').textContent = 'About 5 to 9 hours in all, 10 to 20 min a skill.'; }, /for "practise", the part itself says 5 to 9 hours|"practise" names 5 to 9 hours/]
  ]) { const now = (await was(plant)).filter(m => !own.includes(m)); ok(now.length === 1 && says.test(now[0]), `planted in ${u.unit}: ${what} is not caught (${now.join('; ') || 'nothing said'})`); } }
for (const [t, v] of [['About 60 to 120 min in all, 10 to 20 min a skill.', 120], ['Allow 1 to 2 hours. Each skill takes 15 min.', 120], ['Allow about an hour and a half for both.', 90], ['Half an hour.', 30], ['About 8 minutes.', 8], ['10 to 20 min a skill.', null], ['Six skills.', null]]) ok((longest(t)?.[0] ?? null) === v, `reading a time: "${t}" is ${longest(t)?.[0]} min, not ${v}`);
await b.close(); console.log(`home: ${pass} passed, ${fail} failed`); process.exitCode = fail ? 1 : 0;
