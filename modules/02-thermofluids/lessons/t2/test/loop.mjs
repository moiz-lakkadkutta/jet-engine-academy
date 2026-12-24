#!/usr/bin/env node
/* t2's opening picture moves (owner, 2026-12-22): on the built unit home (no voice) and on Watch step 1, at 390, 360 and 1280,
   light and dark:   node modules/02-thermofluids/lessons/t2/test/loop.mjs [folder for frames]
   (a) every drop and curl moves, by CSS alone, for ever; (b) no jump: each starts and ends its loop at nothing (opacity 0);
   (c) every drop stays in its stream, at 20 moments of its loop, and each stream's width is to scale with its megawatts where it
   meets the engine; the 17 MW is wider at its far end and still visible (at least .2 opaque) up to the stage's edge; (d) the thrust
   points forward: its arrow goes to the left, clear of the engine's inlet, the fuel falls, and the 17 MW leaves on the right; (e) no label lies on a stream; (f) reduced motion: nothing moves, and the
   picture is whole. A player that holds the home picture still (it pauses it) is reported as PENDING, never as a pass; the test
   then plays the picture itself, so that the loop is still judged on the home's stage. */
import { mkdirSync } from 'node:fs';
import { chromium, serve, UNIT } from './serve.mjs';
import { buildUnit } from '../../../../../tools/build-units.mjs';
const OUT = process.argv[2] ? process.argv[2].replace(/\/$/, '') + '/' : ''; if (OUT) mkdirSync(OUT, { recursive: true });
let n = 0, fails = 0, pending = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('FAIL ' + m); } };
const PAGE = 'modules/02-thermofluids/units/t2.html', built = buildUnit(UNIT.replace(/\/$/, '')), html = built.html || built, { srv, BASE } = await serve(), b = await chromium.launch();
const look = p => p.evaluate(async () => { const svg = [...document.querySelectorAll('.u-fig svg.t2, .pic svg.t2')].find(s => s.getClientRects().length && s.querySelector('.dr')); if (!svg) return null; const G = [...svg.querySelectorAll('.phn, .phl')].find(g => g.getClientRects().length) || svg;   // the phone's picture holds two arrangements; the window shows one
  const F = [...G.querySelectorAll('.dr')], C = [...G.querySelectorAll('.cu')], M = [...F, ...C], pos = e => { const m = new DOMMatrix(getComputedStyle(e).transform); return [m.e, m.f]; };
  const a = M.map(pos); await new Promise(r => setTimeout(r, 350)); const z = M.map(pos);
  const S = ['.fuel', '[data-obj="thrust"]', '.rest'].map(q => G.querySelector(q)), B = S.map(e => e.getBBox()), kind = e => e.classList.contains('f1') ? 0 : e.classList.contains('f2') ? 1 : 2;
  const inside = (e, x, y) => { const q = svg.createSVGPoint(); q.x = x; q.y = y; return e.isPointInFill(q); };
  const tall = (e, x) => { const r = e.getBBox(); let k = 0; for (let y = r.y - 1; y < r.y + r.height + 1; y += .02) if (inside(e, x, y)) k += .02; return k; }, broad = (e, y) => { const r = e.getBBox(); let k = 0; for (let x = r.x - 1; x < r.x + r.width + 1; x += .02) if (inside(e, x, y)) k += .02; return k; };
  const w = [[broad(S[0], B[0].height * .2), broad(S[0], B[0].height * .48)].map(v => v / T2.fuel), [tall(S[1], B[1].x + B[1].width - 2) / T2.thrust], [tall(S[2], B[2].x + .5) / T2.rest]].flat();
  const loops = M.map(e => e.getAnimations().map(A => { const k = A.effect.getKeyframes(); return [+k[0].opacity, +k[k.length - 1].opacity, A.effect.getTiming().iterations === Infinity]; })), out = [];
  const eng = G.querySelector('g[data-obj="engine"]').getBBox(), k = +G.querySelector('g[data-obj="engine"]').getAttribute('transform').match(/scale\(([\d.]+)/)[1], top = +G.querySelector('g[data-obj="engine"]').getAttribute('transform').match(/ ([\d.]+)\)/)[1] + eng.y * k;
  const at = F.map(e => { const A = e.getAnimations()[0], P = []; if (!A) return [pos(e)]; const { duration, delay } = A.effect.getComputedTiming(), was = A.currentTime, run = A.playState; A.pause(); for (let i = 0; i <= 20; i++) { A.currentTime = delay + duration * (2 + Math.min(i / 20, .9999)); if (+getComputedStyle(e).opacity > .05) P.push(pos(e)); } A.currentTime = was; if (run === 'running') A.play(); return P; });
  F.forEach((e, i) => { const s = S[kind(e)], b = e.getBBox(); for (const [x, y] of at[i]) if (![[0, 0], [b.x, 0], [b.x + b.width, 0], [0, b.y], [0, b.y + b.height]].every(([u, v]) => inside(s, x + u, y + v))) { out.push(`${e.getAttribute('class')} at ${x.toFixed()},${y.toFixed()}`); break; } });
  const text = [...svg.querySelectorAll('text')].filter(t => t.getClientRects().length && getComputedStyle(t).display !== 'none' && t.closest('svg') === svg && !t.closest('.q1')), on = text.filter(t => { const r = t.getBoundingClientRect(), m = svg.getScreenCTM().inverse(); return S.some(e => [0, .25, .5, .75, 1].some(u => [.15, .5, .85].some(v => { const q = new DOMPoint(r.x + r.width * u, r.y + r.height * v).matrixTransform(m); return inside(e, q.x, q.y); }))); }).map(t => t.textContent);
  return { moved: M.map((e, i) => Math.hypot(z[i][0] - a[i][0], z[i][1] - a[i][1]) > .3), n: [F.length, C.length], loops, w, spread: tall(S[2], B[2].x + B[2].width - .5) / tall(S[2], B[2].x + .5), out, on, texts: text.length,
    front: tall(S[1], B[1].x + 1) < tall(S[1], B[1].x + B[1].width - 2) / 3 && B[1].x + B[1].width < B[2].x && B[1].y + B[1].height < top && F.every((e, i) => at[i].length < 2 || (kind(e) === 0 ? at[i].at(-1)[1] - at[i][0][1] : at[i].at(-1)[0] - at[i][0][0]) > 0),
    end: (() => { const o = G.querySelector('.off'), stops = (e, q) => [...svg.querySelectorAll(`${getComputedStyle(e)[q].match(/#[\w-]+/)[0]} stop`)].map(x => +getComputedStyle(x).stopOpacity), a = stops(S[2], 'fill'), z = stops(o, 'stroke'), m = svg.getScreenCTM(), b = o.getBBox(), edge = Math.min(innerWidth, (svg.closest('.u-fig, .pic') || svg).getBoundingClientRect().right);
      return { least: Math.min(...a.slice(0, -1), z.at(-1)), reach: m.a * (b.x + parseFloat(getComputedStyle(o).strokeWidth) / 2) + m.e - edge, gap: Math.abs(b.x - B[2].x - B[2].width) + Math.abs(b.height - B[2].height) }; })(),
    seen: M.every(e => +getComputedStyle(e).opacity > .1), hidden: [...svg.querySelectorAll('[data-at]:not(.at)')].length }; });
for (const [w, h] of [[390, 844], [360, 640], [1280, 800]].filter(([w]) => !process.env.QA_VIEWPORT || +process.env.QA_VIEWPORT === (w === 360 ? 390 : w))) for (const dark of [false, true]) for (const reduce of [false, true]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: dark ? 'dark' : 'light', reducedMotion: reduce ? 'reduce' : 'no-preference' }); await ctx.route(u => u.href.startsWith(BASE + PAGE), r => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html })); await ctx.route(u => !u.href.startsWith(BASE), r => r.abort());
  for (const where of ['home', 'watch']) { const p = await ctx.newPage(); await p.goto(BASE + PAGE + '#' + where); await p.waitForTimeout(1300);
    if (where === 'watch') await p.evaluate(() => document.querySelectorAll('.pic svg [data-at]').forEach(e => e.classList.add('at'))); await p.waitForTimeout(400);
    const id = `${where} ${w} ${dark ? 'dark' : 'light'}${reduce ? ' reduced' : ''}`, held = await p.evaluate(() => { const A = [...document.querySelectorAll('.u-fig :is(.dr, .cu)')].flatMap(e => e.getAnimations()).filter(a => a.playState === 'paused'); A.forEach(a => a.play()); return A.length; }); if (held) { pending++; console.log(`PENDING ${id}: the player holds the picture still (${held} loops paused); played here by the test`); if (where !== 'home') ok(false, `${id}: held still`); }
    const r = await look(p); ok(r, `${id}: the picture is there`); if (!r) continue;
    ok(r.n[0] === 19 && r.n[1] === 5 && r.moved.every(m => m === !reduce), `${id}: ${r.moved.filter(Boolean).length} of ${r.n[0]} drops and ${r.n[1]} curls move`);
    ok(r.loops.every(l => reduce ? !l.length : l.length === 1 && l[0][0] === 0 && l[0][1] === 0 && l[0][2]), `${id}: a loop's restart can be seen: ${JSON.stringify(r.loops)}`);
    ok(!r.out.length, `${id}: drops leave their stream: ${r.out}`); ok(r.w.every(v => v > 0 && Math.abs(v / r.w[0] - 1) < .01), `${id}: px for each MW (fuel twice, thrust, rest): ${r.w.map(v => v.toFixed(3))}`); ok(r.spread > 1.5, `${id}: the 17 MW does not spread: ${r.spread}`);
    ok(r.end.least >= .2 && r.end.reach >= 0 && r.end.gap < .2, `${id}: the 17 MW is not visible up to the edge: ${JSON.stringify(r.end)}`);
    ok(r.front, `${id}: the thrust does not point forward, clear of the inlet`); ok(r.texts === 7 && !r.on.length, `${id}: of ${r.texts} labels these lie on a stream: ${r.on}`); ok(!r.hidden && (!reduce || r.seen), `${id}: the picture is not whole`);
    if (OUT) for (const t of reduce ? [0] : [0, 1, 2]) { await p.screenshot({ path: `${OUT}${id.replace(/ /g, '-')}-${t}.png` }); await p.waitForTimeout(600); }
    await p.close(); }
  await ctx.close(); }
await b.close(); srv.close(); console.log(fails ? `t2 loop: ${fails} failed of ${n}` : `t2 loop: all ${n} passed${pending ? `, ${pending} pending (the player does not play the home picture)` : ''}`); process.exit(fails ? 1 : 0);
