#!/usr/bin/env node
/* No id is used twice:   node modules/02-thermofluids/lessons/t3/test/ids.mjs
   (a) across all of t3's pictures, the design task's included: a repeated id loses its arrowheads when the first copy is hidden;
   (b) every url(#…) in a picture finds its target in that same picture; (c) on the built page, on each of its parts and at every Watch step. */
import { chromium, serve, UNIT } from './serve.mjs';
import { buildUnit } from '../../../../../tools/build-units.mjs';
let n = 0, fails = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('FAIL ' + m); } };
const PAGE = 'modules/02-thermofluids/units/t3.html', built = buildUnit(UNIT.replace(/\/$/, '')), html = built.html || built, { srv, BASE } = await serve(), b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' }), p = await ctx.newPage();
await ctx.route(u => u.href.startsWith(BASE + PAGE), r => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html })); await ctx.route(u => !u.href.startsWith(BASE), r => r.abort());
await p.goto(BASE + PAGE + '?mute#watch'); await p.waitForFunction(() => window.T3P && window.__lesson);
const pics = await p.evaluate(() => { const out = Object.entries(T3P).filter(([, v]) => typeof v === 'string' && v.startsWith('<svg')); const m = T3P.doModel(3); out.push(['doModel', m.svg || m]); return out; });
ok(pics.length >= 16, `${pics.length} pictures found`); const owner = {};
for (const [name, s] of pics) { const ids = [...s.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]), uses = [...s.matchAll(/url\(#([^)]+)\)/g)].map(m => m[1]);
  for (const id of ids) { ok(!owner[id], `${id} is in ${owner[id]} and in ${name}`); owner[id] = name; ok(id.startsWith('t3-'), `${name}: ${id} has no unit prefix`); }
  for (const u of new Set(uses)) ok(ids.includes(u), `${name}: url(#${u}) has no target in its picture`); }
const twice = () => p.evaluate(() => { const m = {}; document.querySelectorAll('[id]').forEach(e => { m[e.id] = (m[e.id] || 0) + 1; }); return Object.keys(m).filter(k => m[k] > 1); });
for (const r of ['home', 'review', 'practise', 'do', 'watch']) { await p.goto('about:blank'); await p.goto(BASE + PAGE + '?mute#' + r); await p.waitForTimeout(400); const d = await twice(); ok(!d.length, `${r}: used twice: ${d.join(', ')}`); }
for (let s = 1; s <= 16; s++) { await p.goto('about:blank'); await p.goto(BASE + PAGE + `?mute#watch&step=${s}`); await p.waitForTimeout(250); const d = await twice(); ok(!d.length, `Watch step ${s}: used twice: ${d.join(', ')}`); }
await b.close(); srv.close(); console.log(fails ? `t3 ids: ${fails} failed of ${n}` : `t3 ids: all ${n} passed`); process.exit(fails ? 1 : 0);
