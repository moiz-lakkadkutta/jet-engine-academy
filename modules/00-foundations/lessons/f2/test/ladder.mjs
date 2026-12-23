// How long Practise is: a learner who gets every problem right first time, from the first worked example until all six skills are
// mastered. The page prints that number of problems ("At least 44 problems"), so it must stay true. It also proves that every type of
// problem comes up, and that a graph problem can be solved from what its graph shows.
//   node modules/00-foundations/lessons/f2/test/ladder.mjs
import { readFileSync } from 'node:fs'; import { serve, open, chromium, UNIT } from './serve.mjs';
const srv = await serve(), BASE = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch(); let fails = 0; const ok = (c, m) => { if (!c) fails++; console.log(`${c ? 'ok  ' : 'FAIL'} ${m}`); };
const said = +(/At least (\d+) problems in all/.exec(readFileSync(new URL('../index.html', import.meta.url), 'utf8')) || [])[1], counts = [], types = new Set(); let graphs = 0, seenG = 0;
for (let run = 0; run < 4; run++) { const { page, errors, ctx } = await open(b, BASE, UNIT + 'index.html?mute=1'); await page.waitForTimeout(300); await page.click('#practise .mount button'); let n = 0;
  for (; n < 120; n++) { await page.waitForTimeout(30);
    const g = await page.evaluate(() => { const { P } = __practice, s = document.querySelector('#practise .item .pic svg'); return { kind: P.kind, graph: !!P.graph, drawn: !!s && s.getClientRects().length > 0, says: s ? s.getAttribute('aria-label') : '', told: P.graph ? P.graph.read.filter(v => v > 0 && new RegExp(`(^|[^\\d.,])${v.toLocaleString('en-GB').replace('.', '\\.')}(?![\\d.,]*\\d)`).test(P.ctx.replace(/t = [\d,]+ s|at least 4 figures/g, ''))) : [], ans: P.ans ? `${P.ans.toLocaleString('en-GB', { maximumSignificantDigits: 4 })} ${P.unit}` : '' }; });
    types.add(g.kind); if (g.graph) { graphs++; if (g.drawn && !g.told.length && !` ${g.says} `.replace(/[.,;:]? /g, ' ').includes(` ${g.ans} `)) seenG++; else console.log(JSON.stringify(g)); }
    for (let k = 0; k < 6; k++) { const done = await page.evaluate(() => { const p = document.querySelector('#practise'), go = p.querySelector('.go'); if (go && !go.hidden && go.getClientRects().length) return true; const { P } = __practice, i = [...p.querySelectorAll('.item form input:not(:disabled)')].find(e => e.getClientRects().length && !e.closest('.panel')); if (!i) return false; const li = i.closest('li.blank'); i.value = P.expr || String(+(li ? P.steps[+li.dataset.i].v : P.ans).toPrecision(8)); i.closest('form').requestSubmit(); return false; }); if (done) break; await page.waitForTimeout(20); }
    if (await page.evaluate(() => Object.entries(JetPractice.state().skills).filter(([k, v]) => k.startsWith('f2.') && v.mastered).length === 6)) { n++; break; }
    await page.evaluate(() => document.querySelector('#practise .go').click()); }
  counts.push(n); if (errors.length) ok(false, errors.join('; ')); await ctx.close(); }
await b.close(); srv.close();
ok(said > 40 && Math.min(...counts) >= said && Math.max(...counts) <= said + 3, `every answer right first time: ${counts.join(', ')} problems to master all six; the page says at least ${said}`);
ok(types.size === 21, `${types.size} types of problem came up`); ok(graphs > 8 && seenG === graphs, `${seenG} of ${graphs} graph problems show their graph, and their words give none of its readings`);
console.log(fails ? `f2 ladder: ${fails} failed` : 'f2 ladder: all passed'); process.exit(fails ? 1 : 0);
