/* Does the cut-open engine's fan ever go missing, whole or in part, while it turns? A tool to run by hand after a change to engineCut, not part of a gate:
   the rule itself (no blade's height is ever 0) is a quick check in kit/lesson/test/pics.test.mjs.
     node kit/lesson/test/tools/fan-frames.mjs [--root DIR] [--out DIR] [--frames 1000] [--width 390|1280] <unit> ...
   It opens the built unit's home, takes the frames as the browser itself puts them out (screencast) and counts those where the fan's strip,
   above and below the hub, has lost its edges. Paused pictures and most screenshots do not show the fault, so it uses neither.
   Known limits: headless Chromium only; it can miss a fault that hits fewer frames than it looks at. A frame counts as broken when
   the strip has less than 60 % of the edges (pixels that differ from the one above) of the page's middle frame, so a fan that is partly
   there counts too. --out keeps the worst broken frame of each page. Exit 1 when a frame is broken, or a page has no fan or too few frames. */
import { chromium } from '../../../../tools/qa/node_modules/playwright/index.mjs'; import { fileURLToPath, pathToFileURL } from 'node:url';
import { existsSync, readdirSync, writeFileSync } from 'node:fs'; import { join, resolve } from 'node:path';
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args.splice(i, 2)[1]; };
const ROOT = resolve(opt('root', fileURLToPath(new URL('../../../../', import.meta.url)))), OUT = opt('out', ''), WANT = +opt('frames', 1000), ONLY = +opt('width', 0), units = args;
const page = u => readdirSync(join(ROOT, 'modules')).map(m => join(ROOT, 'modules', m, 'units', u + '.html')).find(existsSync);
if (!units.length || units.some(u => !page(u)) || !(WANT > 0)) { console.log(`FAIL name built units: ${units.filter(u => !page(u)).join(', ') || 'none given'}: nothing was tested`); process.exit(1); }
const SHARE = .6, b = await chromium.launch(), eye = await b.newPage(); let fails = 0;
const edges = (png, q) => eye.evaluate(async ([png, q]) => {
  const i = new Image(); i.src = 'data:image/png;base64,' + png; await i.decode();
  const f = i.width / q.W, c = document.createElement('canvas'), w = c.width = Math.round(q.width * f), h = c.height = Math.round(q.height * f), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, -q.x * f, -q.y * f);
  const d = x.getImageData(0, 0, w, h).data; let n = 0, t = 0;
  for (let y = 1; y < h; y++) { if (y > h * .3 && y < h * .7) continue; for (let k = Math.floor(w * .3); k < w * .7; k++) { const p = (y * w + k) * 4; t++; if (Math.abs(d[p] - d[p - w * 4]) > 12) n++; } }
  return n / t; }, [png, q]);
async function look(u, [width, height]) {
  const r = { n: 0, loads: 0, why: '' }, seen = []; let worst = null;
  while (r.n < WANT && r.loads < WANT / 20 + 3) {
    const ctx = await b.newContext({ viewport: { width, height }, colorScheme: 'dark' }), pg = await ctx.newPage(), cdp = await ctx.newCDPSession(pg), frames = []; r.loads++;
    await pg.goto(pathToFileURL(page(u)).href + '?mute=1'); await pg.waitForTimeout(500);
    const q = await pg.evaluate(() => { const g = [...document.querySelectorAll('.bl')].find(e => e.querySelector('use') && e.getBoundingClientRect().height > 10); if (!g) return null; const { x, y, width, height } = g.getBoundingClientRect(); return { x, y, width, height, W: innerWidth }; });
    if (!q) { r.why = 'no fan found'; await ctx.close(); break; }
    cdp.on('Page.screencastFrame', e => { frames.push(e.data); cdp.send('Page.screencastFrameAck', { sessionId: e.sessionId }).catch(() => {}); });
    await cdp.send('Page.startScreencast', { format: 'png', everyNthFrame: 1 }); await pg.waitForTimeout(2500); await cdp.send('Page.stopScreencast'); await ctx.close();
    for (const png of frames) { const v = await edges(png, q); r.n++; seen.push(v); if (!worst || v < worst.v) worst = { v, png }; } }
  if (!r.why && r.n < WANT) r.why = 'too few frames';
  seen.sort((a, b) => a - b); const mid = seen[seen.length >> 1] || 0, broken = seen.filter(v => v < SHARE * mid).length; if (!r.why && mid < .05) r.why = 'no fan to see';
  if (broken && OUT) writeFileSync(join(OUT, `broken-${u}-${width}.png`), Buffer.from(worst.png, 'base64'));
  const bad = broken || r.why; if (bad) fails++;
  console.log(`${bad ? 'FAIL' : 'ok  '} ${u} ${width}: ${broken} of ${r.n} frames with a broken fan (${r.loads} loads; edges: middle ${(100 * mid).toFixed(1)} %, least ${(100 * (seen[0] || 0)).toFixed(1)} %)${r.why ? ', ' + r.why : ''}`); }
for (const u of units) await Promise.all([[1280, 800], [390, 844]].filter(v => !ONLY || v[0] === ONLY).map(v => look(u, v)));
await b.close(); console.log(`fan-frames: ${fails ? fails + ' failed' : 'all passed'}`); process.exit(fails ? 1 : 0);
