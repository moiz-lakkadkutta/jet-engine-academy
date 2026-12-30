/* What b1's browser tests share beside serve.mjs (checks nothing itself): the unit page as tools/build-units.mjs builds it from today's sources, in memory,
   so a test never reads an old units/b1.html; and a fault put into any file on its way to the browser, never on the disk.
     openPage(browser, base, url, { fault: [file, what is there, what it becomes], ...open's options })
   file is a path from the repo's root. On the built page the same words are changed where the build put them. A fault without exactly one place stops the test. */
import fs from 'node:fs'; import { chromium, open, ROOT, UNIT } from './serve.mjs'; import { buildUnit } from '../../../../../tools/build-units.mjs';
const unit = buildUnit(UNIT); export const PAGE = unit.out, HTML = unit.html, UNIT_BUILT = unit;
const put = (t, [file, from, to]) => { const n = t.split(from).length - 1; if (n !== 1) throw new Error(`no single place for the fault in ${file} (${n}): ${from}`); return t.replace(from, () => to); };
export const launch = () => chromium.launch({ headless: true, args: ['--mute-audio'] });
export const openPage = async (browser, base, url, { fault, html, ...o } = {}) => { const u = await open(browser, base, 'kit/ui/tokens.css', o), own = html || (fault ? null : HTML);
  if (url.startsWith(PAGE)) { const body = own || put(HTML, fault); await u.ctx.route(x => x.pathname.endsWith('/' + PAGE), r => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body })); }
  else if (fault) { const body = put(fs.readFileSync(ROOT + '/' + fault[0], 'utf8'), fault); await u.ctx.route(x => x.pathname.endsWith('/' + fault[0]), r => r.fulfill({ status: 200, contentType: fault[0].endsWith('.html') ? 'text/html; charset=utf-8' : 'text/javascript', body })); }
  await u.page.goto(base + url); return u; };
/* the faults of one test, one after another: run(fault) gives the list of what failed; sees must match one of them */
export const planted = async (list, run) => { let bad = 0; for (const [name, fault, sees, ...more] of list) { let f; try { f = await run(fault, ...more); } catch (e) { f = ['stopped: ' + e.message.split('\n')[0]]; } const hit = f.find(x => sees.test(x)); if (!hit) bad++; console.log(`${hit ? 'caught' : 'FAIL not caught:'} ${name}: ${(hit || f.slice(0, 3).join(' | ') || 'nothing failed').slice(0, 200)}`); } return bad; };
