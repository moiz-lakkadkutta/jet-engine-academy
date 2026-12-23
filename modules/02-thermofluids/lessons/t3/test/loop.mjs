#!/usr/bin/env node
/* t3's opening picture moves: on the built unit home and on Watch step 1:   node modules/02-thermofluids/lessons/t3/test/loop.mjs [folder for frames]
   (a) the bag, the seals and the view outside move, by CSS alone, for ever, with one common period; (b) no jump: each part ends where it began;
   (c) the words are true at every moment: "on the ground" and "high up" never show together, and only while that is what the window shows;
   (d) reduced motion: nothing moves, and the still shows the full bag high up. A player that holds the home picture still is PENDING. */
import { mkdirSync } from 'node:fs';
import { chromium, serve, UNIT } from './serve.mjs';
import { buildUnit } from '../../../../../tools/build-units.mjs';
const OUT = process.argv[2] ? process.argv[2].replace(/\/$/, '') + '/' : ''; if (OUT) mkdirSync(OUT, { recursive: true });
let n = 0, fails = 0, pending = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('FAIL ' + m); } };
const PAGE = 'modules/02-thermofluids/units/t3.html', built = buildUnit(UNIT.replace(/\/$/, '')), html = built.html || built, { srv, BASE } = await serve(), b = await chromium.launch();
const look = p => p.evaluate(() => { const svg = [...document.querySelectorAll('svg.t3b')].find(s => s.getClientRects().length); if (!svg) return null; const A = svg.getAnimations({ subtree: true }), K = A.map(a => a.effect.getKeyframes()), op = q => +getComputedStyle(svg.querySelector(q)).opacity, y = q => new DOMMatrix(getComputedStyle(svg.querySelector(q)).transform);
  const held = A.filter(a => a.playState === 'paused').length, st = { n: A.length, held, periods: [...new Set(A.map(a => a.effect.getTiming().duration))], endless: A.every(a => a.effect.getTiming().iterations === Infinity), jumps: K.filter(k => (k[0].transform || '') !== (k[k.length - 1].transform || '') || (k[0].opacity || '') !== (k[k.length - 1].opacity || '')).length, at: [] };
  const D = st.periods[0]; if (D) for (let i = 0; i <= 90; i++) { A.forEach(a => { a.pause(); a.currentTime = D * i / 90; }); st.at.push([op('.lo'), op('.up'), y('.land').f, y('.body').d]); } else st.at.push([op('.lo'), op('.up'), y('.land').f, y('.body').d]); if (D) A.forEach(a => { a.currentTime = 0; a.play(); }); return st; });
for (const [w, h] of [[390, 844], [1280, 800]].filter(([w]) => !process.env.QA_VIEWPORT || +process.env.QA_VIEWPORT === w)) for (const dark of [false, true]) for (const reduce of [false, true]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: dark ? 'dark' : 'light', reducedMotion: reduce ? 'reduce' : 'no-preference' }); await ctx.route(u => u.href.startsWith(BASE + PAGE), r => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html })); await ctx.route(u => !u.href.startsWith(BASE), r => r.abort());
  for (const where of ['home', 'watch']) { const p = await ctx.newPage(); await p.goto(BASE + PAGE + '#' + where); await p.waitForTimeout(1300); const id = `${where} ${w} ${dark ? 'dark' : 'light'}${reduce ? ' reduced' : ''}`, r = await look(p); ok(r, `${id}: the picture is there`); if (!r) { await p.close(); continue; }
    if (r.held && where === 'home') { pending++; console.log(`PENDING ${id}: the player holds the picture still`); } else ok(!r.held, `${id}: ${r.held} loops held still`);
    if (reduce) { ok(!r.n, `${id}: ${r.n} parts still move`); const [lo, up, land, body] = r.at[0]; ok(lo === 0 && up === 1 && land > 60 && body === 1, `${id}: the still is ${r.at[0]}`); }
    else { ok(r.n >= 8 && r.endless && r.periods.length === 1, `${id}: ${r.n} loops, periods ${r.periods}`); ok(!r.jumps, `${id}: ${r.jumps} parts jump`); ok(r.at.every(([lo, up]) => Math.min(lo, up) < 0.02), `${id}: both words show together`); ok(r.at.every(([lo, up, land]) => (lo < 0.1 || land < 12) && (up < 0.1 || land > 60)), `${id}: a word is wrong for the view`); ok(Math.max(...r.at.map(x => x[3])) > 1.4 * Math.min(...r.at.map(x => x[3])), `${id}: the bag hardly changes`); }
    if (OUT) for (const t of reduce ? [0] : [0, 0.2, 0.5]) { await p.evaluate(t => document.querySelectorAll('svg.t3b').forEach(s => s.getAnimations({ subtree: true }).forEach(a => { a.pause(); a.currentTime = t * a.effect.getTiming().duration; })), t); await p.screenshot({ path: `${OUT}${id.replace(/ /g, '-')}-${100 * t}.png` }); }
    await p.close(); }
  await ctx.close(); }
await b.close(); srv.close(); console.log(fails ? `t3 loop: ${fails} failed of ${n}` : `t3 loop: all ${n} passed${pending ? `, ${pending} pending (the player does not play the home picture)` : ''}`); process.exit(fails ? 1 : 0);
