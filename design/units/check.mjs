// design/units/check.mjs: opens every mockup route with every state at 390 px; fails on a script error or text under 14 px.
// PLAYWRIGHT=/path/to/node_modules/playwright node design/units/check.mjs
import { dirname } from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
import { createRequire } from 'node:module';
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const b = await pw.chromium.launch(); let bad = 0, n = 0;
const qs = ['p=new','p=mid','p=done','w=loading','w=blocked','w=fallback','w=novoice','w=resume','w=rm','fb=clean','fb=help','fb=miss','fb=close','fb=format','fb=worked','fb=mastered','storage=off'];
for (const f of ['unit-a','unit-b','unit-c']) for (const r of ['','watch','practise','do','review']) for (const q of qs) {
  const p = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto(pathToFileURL(here + '/' + f + '.html').href + '?' + q + '#' + r);
  const small = await p.evaluate(() => [...document.querySelectorAll('body *')].filter(e => e.childNodes.length && [...e.childNodes].some(c => c.nodeType === 3 && c.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 14 && e.getClientRects().length).map(e => e.tagName + ':' + e.textContent.trim().slice(0, 20)));
  if (errs.length || small.length) { bad++; console.log(f, r, q, errs, small.slice(0, 3)); } n++; await p.close(); }
for (const f of ['card-a','card-b','index']) { const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto(pathToFileURL(here + '/' + f + '.html').href); await p.waitForTimeout(300); if (errs.length) { bad++; console.log(f, errs); } n++; await p.close(); }
console.log(n, 'checked,', bad, 'with problems'); await b.close();
process.exitCode = bad ? 1 : 0;
