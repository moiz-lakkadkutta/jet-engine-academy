// Every reply in Do opens with its start in view, at six window sizes: hints, free notes, wrong and right answers, wrong and right choices.
// The start is in view when the page itself finds the reply (elementFromPoint) at its top edge and 38 px lower: nothing lies over it.
// unit-page.mjs calls this. Alone, on any build:  node modules/03-cycle-and-performance/lessons/c3/test/replies.mjs [url]
import { chromium } from '../../../../../tools/qa/node_modules/playwright/index.mjs';
export const SIZES = [[1280, 800], [1024, 768], [900, 768], [390, 844], [390, 664], [360, 640]];
export async function replies(b, url) { const bad = []; let n = 0, gap = 99;
  for (const [width, height] of SIZES) { const p = await b.newPage({ viewport: { width, height } }); await p.goto(url + '#do'); await p.waitForTimeout(500); const st = p.locator('#do .mount > button'); if (await st.count()) await st.click(); await p.waitForTimeout(200);
    const see = async (name, sel) => { n++; await p.waitForTimeout(150); const r = await p.evaluate(sel => { const e = [...document.querySelectorAll(sel)].filter(x => x.getClientRects().length).pop(); if (!e) return 'not there'; const q = e.getBoundingClientRect(), at = y => { const h = document.elementFromPoint(q.left + 30, q.top + y); return !!h && (h === e || e.contains(h)); };
      return e.textContent.trim() && at(3) && at(Math.min(q.height, 40) - 2) ? '' : `top ${Math.round(q.top)}, ${Math.round(q.height)} px high, window ${innerHeight}`; }, sel); if (r) bad.push(`${width}x${height} ${name}: ${r}`); };
    const say = async (s, v) => { await p.fill(s, String(v)); await p.press(s, 'Enter'); };
    await say('#dpred', 'x'); await see('prediction, no number', '#dfbp'); await say('#dpred', 3.1); await see('prediction refused', '#dfbp'); await say('#dpred', 300);
    for (const [i, a, w] of [[0, 447.1, 500], [1, 320.9, 100], [2, 478.5, 100], [3], [4, 311, 200]]) { const f = `#dhand${i}f`, box = '#dhand' + i;
      if (!a) { await p.click('.hand .judge button[data-k="1"]'); await see('verdict, wrong', f); await p.click('.hand .judge button[data-k="0"]'); await see('verdict, right', f); continue; }
      await p.click(`form:has(${box}) .hint`); await see(`step ${i + 1}, hint`, f); await say(box, 'x'); await see(`step ${i + 1}, no number`, f);
      await say(box, w); await see(`step ${i + 1}, wrong`, f); await say(box, w); await see(`step ${i + 1}, wrong again`, f); await p.click(f + ' .show'); await see(`step ${i + 1}, worked`, f); await say(box, a); await see(`step ${i + 1}, right`, f); }
    await say('#dans', 'x'); await see('last box, no number', '#dfb'); await say('#dans', 300); await see('last box, wrong', '#dfb'); await say('#dans', 311); await see('last box, right', '#dfb');
    for (const k of [0, 2]) { await p.click(`.whyq button[data-k="${k}"]`); await see(`last question, wrong choice ${k + 1}`, '.whyq .fbw'); } await p.click('.whyq button[data-k="1"]'); await see('last question, right', '.whyq .fbw');
    gap = Math.min(gap, await p.evaluate(() => { const [a, c] = [...document.querySelectorAll('#do .endcard a')].map(x => x.getBoundingClientRect()); return Math.max(c.left - a.right, c.top - a.bottom); })); await p.close(); }
  return { bad, n, gap }; }
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) { const b = await chromium.launch(), r = await replies(b, process.argv[2] || new URL('../index.html', import.meta.url).href); r.bad.forEach(x => console.log('FAIL ' + x)); console.log(`replies in Do: ${r.n}, start out of view: ${r.bad.length}, end buttons at least ${r.gap.toFixed(1)} px apart`); await b.close(); process.exit(r.bad.length || r.gap < 6 ? 1 : 0); }
