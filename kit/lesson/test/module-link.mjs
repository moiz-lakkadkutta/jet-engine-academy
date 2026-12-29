/* A chapter page opened by the course's own link to a concept (#c=b1, kit/course/course.js conceptURL): it opens that concept, and the
   page's own Next leads to the lesson's card. A lesson's Back uses this link. doors.mjs walks it for a built lesson; this test stands
   for the chapters that have their card before their first lesson, 06 and 09: it registers a lesson in the page's own copy of the course list.
     node kit/lesson/test/module-link.mjs      both sizes in one run
   Also without a lesson (no card), and by a link followed inside the open page. Planted: the page without its reading of #c= is caught.
   Last line: "module link: N passed, M failed". */
import { readFileSync, readdirSync } from 'node:fs'; import { chromium } from '../../../tools/qa/node_modules/playwright/index.mjs';
import { pick } from './units.mjs'; pick(process.argv.slice(2));   // both chapters are always tested; a lesson named here must exist, or the test ends with exit 1
const ROOT = new URL('../../../', import.meta.url).pathname; let passes = 0, fails = 0; const ok = (c, m, x) => { if (c) passes++; else { fails++; console.log(`FAIL ${m}${x === undefined ? '' : ' · got ' + JSON.stringify(x)}`); } };
const PAGES = [
  { at: '06', id: 'b1', other: 'b2', name: /Combustion chemistry/, next: '.lfoot .btn-p', reads: [[".replace(/^c=/, '')", '']] },
  { at: '09', id: 's1', other: 's2', name: /Centrifugal stress/, next: '#app:not(.sheet-open) #primary, #app.sheet-open #shNext', reads: [['|[#&]c=', '']] }];
const b = await chromium.launch();
for (const P of PAGES) { const dir = `modules/${readdirSync(ROOT + 'modules').find(d => d.startsWith(P.at + '-'))}/`, raw = readFileSync(ROOT + dir + 'index.html', 'utf8'), anchor = 'const UNITS = Object.freeze({';
  ok(raw.split(anchor).length === 2, `${P.at}: the page carries the course's list of lessons, once`);
  const listed = raw.includes(`\n    ${P.id}: Object.freeze(`), entry = `${P.id}: Object.freeze({ id: '${P.id}', title: 'Test lesson', minutes: 30, skills: Object.freeze(['${P.id}.one']), deep: Object.freeze([]), old: Object.freeze([]), gate: Object.freeze([]), page: '${dir}units/${P.id}.html' }),`;
  const withUnit = listed ? raw : raw.replace(anchor, anchor + '\n' + entry); let blind = withUnit; for (const [x, y] of P.reads) { ok(blind.includes(x), `${P.at}: the planted fault finds its place`); blind = blind.replaceAll(x, y); }
  const visit = async (html, hash, w, h) => { const c = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' }), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
    await c.route(/^http/, r => r.request().url().split('#')[0] === `http://course.test/${dir}index.html` ? r.fulfill({ contentType: 'text/html', body: html }) : r.abort()); await p.goto(`http://course.test/${dir}index.html${hash}`, { timeout: 90000 });
    await p.locator(P.next).first().waitFor({ state: 'attached', timeout: 15000 }).catch(() => {}); return { c, p, errs }; };
  const heads = p => p.evaluate(() => [...document.querySelectorAll('h1, h2, #crumb, .ctitle, .cstrip .cur')].filter(e => e.checkVisibility() && e.getClientRects().length).map(e => e.textContent.trim()).join(' | '));
  const opened = async p => { for (let i = 0; i < 40; i++) { if (P.name.test(await heads(p)) && await p.locator(P.next).locator('visible=true').count()) return true; await p.waitForTimeout(150); } return false; };
  const toCard = async p => { const card = p.locator(`.ucard a[data-unit="${P.id}"]`); for (let i = 0; i < 9 && !(await card.count() && await card.isVisible()); i++) { const n = p.locator(P.next).locator('visible=true').first(); if (!await n.count()) break; await n.click(); await p.waitForTimeout(500); } return card; };
  for (const [w, h] of [[390, 844], [1280, 800]]) { const at = `${P.at} @${w}`;
    { const { c, p, errs } = await visit(withUnit, '#c=' + P.id, w, h); ok(await opened(p), `${at}: #c=${P.id} opens that concept`, await heads(p)); const card = await toCard(p), there = await card.count() && await card.isVisible();
      ok(there, `${at}: Next leads to the lesson's card`); if (there) { const href = await card.getAttribute('href'); ok(new RegExp(`units/${P.id}\\.html`).test(href), `${at}: the card opens the lesson`, href); await card.scrollIntoViewIfNeeded(); await p.waitForTimeout(400);
        ok(await card.evaluate(a => { const r = a.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return t === a || a.contains(t); }), `${at}: nothing lies over the card's button`); } ok(!errs.length, `${at}: no page errors`, errs); await c.close(); }
    { const { c, p } = await visit(withUnit, '#c=' + P.other, w, h); await p.waitForTimeout(1200); const was = await heads(p); await p.evaluate(id => { location.hash = '#c=' + id; }, P.id); ok(!P.name.test(was) && await opened(p), `${at}: the link works inside the open page too`, [was, await heads(p)]); await c.close(); } }
  if (!listed) { const { c, p } = await visit(raw, '#c=' + P.id, 1280, 800); ok(await opened(p), `${P.at}: without a lesson the link opens the concept`); await toCard(p); ok(!await p.locator('.ucard').count(), `${P.at}: and there is no card`); await c.close(); }
  { const { c, p } = await visit(blind, '#c=' + P.id, 1280, 800); ok(!await opened(p), `${P.at}: planted: a page that does not read #c= is caught`, await heads(p)); await c.close(); } }
await b.close(); console.log(`module link: ${passes} passed, ${fails} failed`); process.exit(fails ? 1 : 0);
