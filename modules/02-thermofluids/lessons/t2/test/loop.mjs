#!/usr/bin/env node
/* t2's opening picture moves (owner, 2026-12-22): on the built unit home (no voice) and on Watch step 1, at 390 and 1280,
   light and dark:   node modules/02-thermofluids/lessons/t2/test/loop.mjs [folder for frames]
   (a) every stream moves, by CSS alone, for ever; (b) no jump: one period shifts the dashes by a whole number of dash + gap;
   (c) every drawn stroke stays in its band, whose height is to scale with its megawatts; (d) reduced motion: nothing moves,
   and the picture is whole. A player that holds the home picture still (it pauses it) is reported as PENDING, never as a
   pass; the test then plays the picture itself, so that the loop is still judged on the home's stage. */
import { mkdirSync } from 'node:fs';
import { chromium, serve, UNIT } from './serve.mjs';
import { buildUnit } from '../../../../../tools/build-units.mjs';
const OUT = process.argv[2] ? process.argv[2].replace(/\/$/, '') + '/' : ''; if (OUT) mkdirSync(OUT, { recursive: true });
let n = 0, fails = 0, pending = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('FAIL ' + m); } };
const PAGE = 'modules/02-thermofluids/units/t2.html', built = buildUnit(UNIT.replace(/\/$/, '')), html = built.html || built, { srv, BASE } = await serve(), b = await chromium.launch();
const look = p => p.evaluate(async () => { const svg = [...document.querySelectorAll('.u-fig svg.t2, .pic svg.t2')].find(s => s.getClientRects().length && s.querySelector('.fl')); if (!svg) return null;
  const F = [...svg.querySelectorAll('.fl')], off = () => F.map(e => parseFloat(getComputedStyle(e).strokeDashoffset) || 0), a = off(); await new Promise(r => setTimeout(r, 350)); const z = off();
  const box = e => { const r = e.getBBox(); return [r.x, r.y, r.x + r.width, r.y + r.height]; }, R = [svg.querySelector('.ink2'), svg.querySelector('path.ink'), svg.querySelector('.rest')].map(box);
  const kind = e => e.classList.contains('f1') ? 0 : e.classList.contains('f2') ? 1 : 2;
  return { moved: a.map((x, i) => Math.abs(z[i] - x) > .3), jump: F.flatMap(e => e.getAnimations().map(A => { const k = A.effect.getKeyframes(), end = parseFloat(k[k.length - 1].strokeDashoffset), per = getComputedStyle(e).strokeDasharray.split(/[ ,]+/).reduce((s, v) => s + parseFloat(v), 0); return [end / per, A.effect.getTiming().iterations === Infinity]; })), names: F.length,
    out: F.filter(e => { const c = box(e), r = R[kind(e)], h = parseFloat(getComputedStyle(e).strokeWidth) / 2 + .5; return c[0] - h < r[0] || c[1] - h < r[1] || c[2] + h > r[2] || c[3] + h > r[3]; }).length,
    h: [R[0][3] - R[0][1], R[2][3] - R[2][1], T2.fuel, T2.rest], hidden: [...svg.querySelectorAll('[data-at]:not(.at)')].length, dash: F.map(e => getComputedStyle(e).strokeDasharray !== 'none').every(Boolean) }; });
for (const [w, h] of [[390, 844], [1280, 800]].filter(([w]) => !process.env.QA_VIEWPORT || +process.env.QA_VIEWPORT === w)) for (const dark of [false, true]) for (const reduce of [false, true]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: dark ? 'dark' : 'light', reducedMotion: reduce ? 'reduce' : 'no-preference' }); await ctx.route(u => u.href.startsWith(BASE + PAGE), r => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html })); await ctx.route(u => !u.href.startsWith(BASE), r => r.abort());
  for (const where of ['home', 'watch']) { const p = await ctx.newPage(); await p.goto(BASE + PAGE + '#' + where); await p.waitForTimeout(1300);
    if (where === 'watch') await p.evaluate(() => document.querySelectorAll('.pic svg [data-at]').forEach(e => e.classList.add('at'))); await p.waitForTimeout(400);
    const id = `${where} ${w} ${dark ? 'dark' : 'light'}${reduce ? ' reduced' : ''}`, held = await p.evaluate(() => { const A = [...document.querySelectorAll('.u-fig .fl')].flatMap(e => e.getAnimations()).filter(a => a.playState === 'paused'); A.forEach(a => a.play()); return A.length; }); if (held) { pending++; console.log(`PENDING ${id}: the player holds the picture still (${held} loops paused); played here by the test`); if (where !== 'home') ok(false, `${id}: held still`); }
    const r = await look(p); ok(r, `${id}: the picture is there`); if (!r) continue;
    ok(r.names === 8 && r.moved.every(m => m === !reduce), `${id}: ${r.moved.filter(Boolean).length} of ${r.names} strokes move`); ok(reduce ? !r.jump.length : r.jump.length === 8 && r.jump.every(([k, inf]) => Math.abs(k - Math.round(k)) < 1e-6 && k !== 0 && inf), `${id}: a jump: ${r.jump}`);
    ok(!r.out, `${id}: ${r.out} strokes leave their band`); ok(Math.abs(r.h[1] / r.h[0] - r.h[3] / r.h[2]) < 1e-3, `${id}: band heights ${r.h}`); ok(!r.hidden && r.dash, `${id}: the picture is whole`);
    if (OUT) for (const t of reduce ? [0] : [0, 1, 2]) { await p.screenshot({ path: `${OUT}${id.replace(/ /g, '-')}-${t}.png` }); await p.waitForTimeout(600); }
    await p.close(); }
  await ctx.close(); }
await b.close(); srv.close(); console.log(fails ? `t2 loop: ${fails} failed of ${n}` : `t2 loop: all ${n} passed${pending ? `, ${pending} pending (the player does not play the home picture)` : ''}`); process.exit(fails ? 1 : 0);
