// design/units/shots.mjs: screenshots of every mockup at 390 and 1280 px, light and dark, into design/units/shots/.
// Needs Playwright (not a repo dependency): PLAYWRIGHT=/path/to/node_modules/playwright node design/units/shots.mjs [file ...]
import { createRequire } from 'node:module';
import { mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), out = join(here, 'shots');
const req = createRequire(import.meta.url);
let pw; try { pw = req(process.env.PLAYWRIGHT || 'playwright'); } catch (e) { console.error('Playwright not found: set PLAYWRIGHT to its node_modules folder.'); process.exit(2); }
mkdirSync(out, { recursive: true });
/* [file, route, query, name] */
const UNIT = ['unit-a', 'unit-b', 'unit-c'], CARD = ['card-a', 'card-b'];
const VIEWS = [
  ...UNIT.flatMap(f => [[f, '', 'p=mid', 'home'], [f, 'watch', 'p=mid', 'watch'], [f, 'practise', 'p=mid&fb=miss', 'practise'], [f, '', 'p=done', 'mastered']]),
  ...CARD.map(f => [f, '', '', 'states']),
  ['index', '', '', 'board'],
];
const only = process.argv.slice(2);
const browser = await pw.chromium.launch();
let n = 0;
for (const [f, route, query, name] of VIEWS) {
  if (only.length && !only.includes(f)) continue;
  const file = join(here, f + '.html'); if (!existsSync(file)) continue;
  for (const w of (name === 'board' ? [1280] : [390, 1280])) for (const theme of ['light', 'dark']) {
    const page = await browser.newPage({ viewport: { width: w, height: w === 390 ? 844 : 800 }, deviceScaleFactor: 1 });
    const url = pathToFileURL(file).href + `?${query}${query ? '&' : ''}clean#${route}${route ? '&' : ''}theme=${theme}`;
    await page.goto(url); await page.waitForTimeout(name === 'board' ? 1500 : 150);
    await page.screenshot({ path: join(out, `${f}-${name}-${w}-${theme}.png`), fullPage: name === 'states' });
    await page.close(); n++;
  }
}
await browser.close();
console.log(`${n} screenshots in design/units/shots/`);
