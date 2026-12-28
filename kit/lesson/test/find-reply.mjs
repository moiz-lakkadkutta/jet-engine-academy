/* The step of the Watch that asks before it tells (find: in lesson.js; kit/fun/find.js, and f1's own fun/find.js), on each built unit page that has one,
   as a visitor meets it: after the last answer the step plays, the player scrolls to the question, and the reply must be on the screen when all is still.
     node kit/lesson/test/find-reply.mjs [unit ...]        QA_VIEWPORT 390 | 1280 (without it 1280); 390 looks at 390x664 and 360x640
   Answers: both wrong ones in both orders, a wrong one then the right one, the right one at once. With a recording that plays, without one, on a slowed
   processor, with reduced motion. A reply too long for the room begins right under the parts' row.
   The fault this is for came by chance (2 in 30): whether the player's smooth scroll had moved when the page looked. So here that scroll is a stand-in: it
   begins 10 frames late, with the reply just in view, and takes 300 ms. "late": a scroll set by the page ends it, as in Chromium. "stubborn": nothing
   ends it, as a browser may do. "browser": the browser's own, untouched.
   A learner who touches the sheet meanwhile is left alone. Then faults are planted, and the test fails if it misses one.
   Voice and sound are stand-ins: nothing is heard. Last line: "find reply: N passed, M failed". */
import { readFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url'; import { chromium } from '../../../tools/qa/node_modules/playwright/index.mjs'; import { pick } from './units.mjs';
const ROOT = fileURLToPath(new URL('../../../', import.meta.url)), W = +(process.env.QA_VIEWPORT || 1280), SIZES = W < 600 ? [[390, 664], [360, 640]] : [[1280, 800]], Q = '.ask:not(#u-mirror)';
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';
const all = pick(process.argv.slice(2)).map(u => ({ ...u, html: readFileSync(ROOT + u.out, 'utf8') })), units = all.filter(u => /window\.(JetFind|F1Find) *=/.test(u.html));
let pass = 0, fail = 0; const b = await chromium.launch({ args: ['--mute-audio'] });
const WAYS = [['late', {}], ['late, no recording', { bare: 1 }], ['late, slowed', { slow: 4 }], ['stubborn', { stubborn: 1 }], ['browser', { own: 1 }], ['reduced motion', { own: 1, calm: 1 }]];
function page0(o) { Object.defineProperty(navigator, 'webdriver', { get: () => false }); const v = window.speechSynthesis; v.speak = u => { __played++; setTimeout(() => { u.onstart && u.onstart({}); setTimeout(() => u.onend && u.onend({}), 700); }, 10); };
  window.__played = 0; HTMLMediaElement.prototype.play = function () { __played++; return Promise.resolve(); };
  if (o.own) return;
  const P = Element.prototype, d = Object.getOwnPropertyDescriptor(P, 'scrollTop'), by = P.scrollBy, to = P.scrollTo, mine = e => e.id === 'u-scroll', smooth = a => a && a.behavior === 'smooth'; let run = null;
  const end = () => { if (!o.stubborn) run = null; }, go = (e, goal) => { if (run) { run.goal = goal; return; } const r = run = { goal, n: 0 }, step = t => { if (run !== r) return; if (++r.n < 10) return requestAnimationFrame(step); if (r.t === undefined) { r.t = t; r.y = d.get.call(e); }
    const k = Math.min(1, (t - r.t) / 300); d.set.call(e, r.y + (r.goal - r.y) * k); if (k < 1) requestAnimationFrame(step); else run = null; }; requestAnimationFrame(step); };
  Object.defineProperty(P, 'scrollTop', { configurable: true, get() { return d.get.call(this); }, set(v) { if (mine(this)) end(); d.set.call(this, v); } });
  P.scrollTo = function (a) { if (mine(this)) { if (smooth(a)) return go(this, a.top); end(); } return to.apply(this, arguments); };
  P.scrollBy = function (a) { if (!mine(this)) return by.apply(this, arguments); if (!smooth(a)) { end(); return by.apply(this, arguments); } const y = d.get.call(this), goal = y + a.top;
    if (window.__last && a.top < 0) { __put = 1; const f = document.querySelector('.ask:not(#u-mirror) .fb').getBoundingClientRect(), S = this.getBoundingClientRect(), g = document.querySelector('.ask:not(#u-mirror) .go').offsetHeight, seg = this.querySelector('.u-seg:not([hidden])').offsetHeight;   // whenever the scroll to the question is asked for, the reply is just in view
      d.set.call(this, y + f.bottom - (S.bottom - (f.height + 44 + g + seg < S.height ? 30 + g : 18))); }
    go(this, goal); }; }
const bare = h => h.replace(/<script[^>]*id="u-voice"[^>]*>[^<]*<\/script>/, '').replace('"voice":true', '"voice":false');
/* where the reply is once nothing has moved for 0.6 s */
const rest = p => p.evaluate(async Q => { const sc = document.querySelector('#u-scroll'), frame = () => new Promise(requestAnimationFrame); let y = null, since = performance.now(); const t0 = since; while (performance.now() - since < 600 && performance.now() - t0 < 8000) { await frame(); if (sc.scrollTop !== y) { y = sc.scrollTop; since = performance.now(); } }
  const f = document.querySelector(Q + ' .fb'), r = f.getBoundingClientRect(), s = sc.getBoundingClientRect(), seg = sc.querySelector('.u-seg:not([hidden])'), top = s.top + (seg ? seg.offsetHeight : 0), g = document.querySelector(Q + ' .go'), G = g.getBoundingClientRect(), stuck = getComputedStyle(g).position === 'sticky', low = Math.min(innerHeight, s.bottom, stuck && G.height ? G.top : 1e9), long = r.height > low - top - 12;
  return { still: performance.now() - since >= 600, shown: r.height > 20 && f.checkVisibility(), long, under: Math.round(r.bottom - low), over: Math.round(top - r.top), whole: long ? r.top >= top - 1 && r.top <= top + 40 : r.top >= top - 1 && r.bottom <= low + 1, told: !!(window.JetFind || {}).told?.() || !!window.__played, put: !!window.__put, y: Math.round(sc.scrollTop), goShown: !g.hidden }; }, Q);
async function look(html, unit, [w, h], [name, o], ok, only) { const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 600, isMobile: w < 600, userAgent: UA, reducedMotion: o.calm ? 'reduce' : 'no-preference' }), p = await c.newPage(), errs = [], cdp = await c.newCDPSession(p), at = `at ${w}x${h}, ${name}`; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(page0, o); const doc = o.bare ? bare(html) : html; await c.route(/^http/, r => r.request().url().startsWith('http://unit.test/') ? r.fulfill({ contentType: 'text/html', body: doc }) : r.abort());
  const open = async () => { await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 }); await p.goto('about:blank'); await p.goto('http://unit.test/u.html#watch', { timeout: 60000 }); await p.waitForFunction(() => window.__lesson && window.LESSON && !document.querySelector('#play').disabled, null, { timeout: 40000 });
    const q = await p.evaluate(() => { const i = LESSON.steps.findIndex(s => s.find), a = LESSON.steps[i].ask; __lesson.go(i); return { right: a.ans, wrong: a.choices.map((_, j) => j).filter(j => j !== a.ans) }; }); await p.waitForTimeout(600); if (o.slow) await cdp.send('Emulation.setCPUThrottlingRate', { rate: o.slow }); return q; };
  const tap = async (j, last) => { const e = p.locator(`${Q} .choices button[data-j="${j}"]`); await e.scrollIntoViewIfNeeded(); await p.waitForTimeout(250); if (last) await p.evaluate(() => { window.__last = 1; window.__played = 0; }); w < 600 ? await e.tap() : await e.click(); if (!last) await rest(p); };
  const q = await open(), [x, y] = q.wrong, R = q.right; let first = true;
  for (const [what, js] of [['wrong, then wrong', [x, y]], ['wrong, then wrong, the other order', [y, x]], ['wrong, then right', [x, R]], ['right at once', [R]]]) { if (only && !what.startsWith(only)) continue; if (!first) await open(); first = false;
    for (const [k, j] of js.entries()) await tap(j, k === js.length - 1); const s = await rest(p);
    ok(s.still && s.shown && s.goShown && s.told, `${at}, ${what}: the answer is given, the step plays and the sheet comes to rest (${JSON.stringify(s)})`);
    ok(s.whole, `${at}, ${what}: the reply is ${s.long ? 'too long for the room and does not begin under the parts’ row' : 'not wholly on the screen'}: ${s.under} px too low, ${s.over} px too high`); }
  if (w < 600 && name === 'late') { await open(); await tap(x); await tap(y, true);   // a finger on the sheet once the player's own scrolls have been asked for, then the sheet is where that finger put it
    const s = await p.evaluate(async () => { const sc = document.querySelector('#u-scroll'); for (let i = 0; i < 8; i++) await new Promise(requestAnimationFrame); sc.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); sc.scrollTop = 7; await new Promise(r => setTimeout(r, 1200)); return Math.round(sc.scrollTop); }); ok(s === 7, `${at}: a learner's own scroll is undone (put at 7, now ${s})`); }
  ok(!errs.length, `${at}: page error ${errs[0]}`); await c.close(); }
/* at most four pages at once */
async function pool(jobs, n = 4) { const todo = [...jobs]; await Promise.all(Array.from({ length: n }, async () => { while (todo.length) await todo.shift()(); })); }
const say = (u, w) => (c, m) => { if (c) pass++; else { fail++; console.log(`FAIL ${u.unit} ${m}`); } };
await pool(units.flatMap(u => SIZES.flatMap(z => WAYS.map(way => () => look(u.html, u.unit, z, way, say(u))))));
/* on phones only: on a desktop's high sheet the question and the reply are in view together, and there is nothing to see */
const PLANTS = [['the page does not settle at all', /\bsettle\(3\)/, '0', 0], ['the player\'s scroll is not stopped, and nobody looks again', /sc\.scrollTo\(\{ top: sc\.scrollTop, behavior: 'instant' \}\);([^;]*;)([^;]*;) guard\(long\);/, '$1$2', 0, undefined, true],   // true: only a long reply shows it, and f1 has none
 
  ['the page trusts that the scroll was stopped', / place\(long\); guard\(long\);/, ' place(long);', 3], ['the page holds on against the learner', "['wheel', 'touchstart', 'pointerdown', 'keydown']", '[]', 0, /own scroll is undone/]];
if (W < 600) { const jobs = []; for (const u of [units.find(u => /window\.JetFind *=/.test(u.html)), units.find(u => /window\.F1Find *=/.test(u.html))].filter(Boolean)) for (const [what, a, z, way, says = /not wholly on the screen|does not begin/, kit] of PLANTS) if (!kit || /window\.JetFind *=/.test(u.html)) jobs.push(async () => {   // once for each of the two copies
  if (!(a.test ? a.test(u.html) : u.html.includes(a))) { fail++; return console.log(`FAIL ${u.unit} planted: "${what}" finds no place in the page`); } const bad = []; await look(u.html.replace(a, z), u.unit, SIZES[1], WAYS[way], (c, m) => { if (!c) bad.push(m); }, 'wrong, then wrong');
  if (bad.some(m => says.test(m))) pass++; else { fail++; console.log(`FAIL ${u.unit} planted: ${what} is not seen (${bad[0] || 'nothing said'})`); } }); await pool(jobs); }
await b.close(); console.log(`find reply: ${pass} passed, ${fail} failed${units.length ? '' : ' (no unit here asks before it tells)'}`); process.exit(fail ? 1 : 0);
