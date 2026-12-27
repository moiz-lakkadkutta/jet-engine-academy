/* What the Watch says about the voice, on each built unit page, as a visitor meets it (the player keeps still for a driven browser).
     node kit/lesson/test/voice-note.mjs [unit ...]        QA_VIEWPORT 390 | 1280 (without it 1280); 390 looks at 390x664 and 360x640
   A unit without a recording: Play is read by the browser's voice, and no word is said about a recording, on the first steps and after a reload.
   A unit with one, when it will not play, and when it cannot be read at all: the note says so. "Try the recording again" plays it, and the note
   goes. While it plays well there is no note. On a phone the note and Next are both whole on the screen, on every step tried that asks nothing;
   beside a question the note leaves the question where it is.
   Then faults are planted both ways, and the test fails if it misses one. Voice and sound are stand-ins: nothing is heard.
   Last line: "voice note: N passed, M failed". */
import { readFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url'; import { chromium } from '../../../tools/qa/node_modules/playwright/index.mjs'; import { pick } from './units.mjs';
const ROOT = fileURLToPath(new URL('../../../', import.meta.url)), W = +(process.env.QA_VIEWPORT || 1280), SIZES = W < 600 ? [[390, 664], [360, 640]] : [[1280, 800]], units = pick(process.argv.slice(2)), NOTE = /recorded voice didn’t load/;
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36', b = await chromium.launch({ args: ['--mute-audio'] });
let pass = 0, fail = 0;
/* sound: 'good' plays, 'bad' is refused at once; 'damaged' is the browser's own player with ruined sound data: it fails later, while the sheet is moving */
async function visit(html, [w, h], sound) { const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 600, isMobile: w < 600, userAgent: UA }), p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
  await p.addInitScript(s => { Object.defineProperty(navigator, 'webdriver', { get: () => false }); window.__sound = s; window.__said = []; window.__played = 0; const v = window.speechSynthesis; v.speak = u => { __said.push(u.text); setTimeout(() => u.onend && u.onend({}), 700); };
    if (s === 'damaged') { const A = window.Audio; window.Audio = function (src) { return new A(String(src).slice(0, 40) + 'AAAA'); }; return; }
    HTMLMediaElement.prototype.play = function () { if (__sound === 'bad') return Promise.reject(new DOMException('no supported source', 'NotSupportedError')); __played++; return Promise.resolve(); }; }, sound);
  await c.route(/^http/, r => r.request().url().startsWith('http://unit.test/') ? r.fulfill({ contentType: 'text/html', body: html }) : r.abort()); await p.goto('http://unit.test/u.html#watch'); await ready(p); return p; }
const ready = p => p.waitForFunction(() => window.__lesson && window.LESSON && !document.querySelector('#play').disabled, null, { timeout: 20000 }).then(() => p.waitForTimeout(500));
const tap = (p, q) => p.evaluate(q => document.querySelector(q).click(), q).then(() => p.waitForTimeout(600));
const look = p => p.evaluate(() => { const whole = e => { if (!e) return false; const r = e.getBoundingClientRect(), at = (x, y) => { const h = document.elementFromPoint(x, y); return !!h && e.contains(h); }; return r.top >= 0 && r.bottom <= innerHeight + .5 && at(r.left + r.width / 2, r.top + 3) && at(r.left + r.width / 2, r.bottom - 3); };
  const n = [...document.querySelectorAll('.notice')].filter(e => e.checkVisibility()); return { step: __lesson.idx() + 1, asks: !!LESSON.steps[__lesson.idx()].ask, notes: n.map(e => e.innerText.replace(/\s+/g, ' ')).join(' / '), seen: whole(n[0]), next: whole(document.querySelector('#next')), said: __said.length, played: __played }; });
/* a unit without a recording */
async function none(html, size, ok) { const at = `at ${size.join('x')}`, p = await visit(html, size, 'bad');
  for (const when of ['first visit', 'after a reload']) { if (when !== 'first visit') { await p.reload(); await ready(p); }
    await tap(p, '#play'); for (let k = 0; k < 3; k++) { const s = await look(p); if (!k) ok(s.said > 0, `${at}, ${when}: the browser's voice reads the line`); ok(!/record/i.test(s.notes), `${at}, ${when}, step ${s.step}: it has no recording, and says "${s.notes}"`); await tap(p, '#next'); } }
  ok(!p.errs.length, `${at}: page error ${p.errs[0]}`); await p.context().close(); }
/* a unit with one */
async function some(html, size, ok) { const at = `at ${size.join('x')}`, phone = size[0] < 600, both = (s, w) => { if (phone && !s.asks) ok(s.seen && s.next, `${at}, ${w}, step ${s.step}: the note (${s.seen ? 'whole' : 'not in view'}) and Next (${s.next ? 'whole' : 'not in view'}) are on the screen together`); };
  const plain = async p => { for (let k = 0; k < 8; k++) { await tap(p, '#next'); const s = await look(p); if (!s.asks) return s; } return look(p); };
  await Promise.all([
    (async () => { const p = await visit(html, size, 'bad'); await tap(p, '#play'); let s = await look(p); ok(NOTE.test(s.notes) && /Try the recording again/.test(s.notes) && s.said > 0, `${at}: the recording does not play, and the note says "${s.notes}"`); both(s, 'it does not play');
      s = await plain(p); ok(NOTE.test(s.notes), `${at}, step ${s.step}: the note stays until it is closed`); both(s, 'further on');
      await p.evaluate(() => { __sound = 'good'; }); if (await p.locator('[data-retry]').count()) await tap(p, '[data-retry]'); s = await look(p); ok(s.played > 0 && !s.notes, `${at}: "Try the recording again" plays it (${s.played} played), and the note goes: "${s.notes}"`); if (phone) ok(s.next, `${at}: Next is on the screen after that`);
      ok(!p.errs.length, `${at}: page error ${p.errs[0]}`); await p.context().close(); })(),
    /* really damaged, by a finger: how far the sheet has moved when it fails differs from one time to the next, so four tries */
    (async () => { if (!phone) return; for (let k = 1; k <= 4; k++) { const p = await visit(html, size, 'damaged'); await p.locator('#play').tap(); await p.waitForSelector('.notice', { timeout: 9000 }).catch(() => {}); await p.waitForTimeout(700); const s = await look(p); ok(NOTE.test(s.notes) && s.said > 0, `${at}, damaged, try ${k}: the note says "${s.notes}"`); both(s, `damaged, try ${k}`); await p.context().close(); } })(),
    (async () => { const p = await visit(html.replace(/(<script[^>]*id="u-voice"[^>]*>)/, '$1{'), size, 'good'); await tap(p, '#play'); const s = await look(p); ok(NOTE.test(s.notes) && s.said > 0 && !s.played, `${at}: the recording cannot be read, and the note says "${s.notes}"`); both(s, 'it cannot be read'); await p.context().close(); })(),
    /* beside a question the question comes into view on Play, as it does with a good recording: the note does not move it */
    (async () => { if (!phone) return; const at2 = await Promise.all(['good', 'bad'].map(async sound => { const p = await visit(html, size, sound); await p.evaluate(() => __lesson.go(LESSON.steps.findIndex(s => s.ask && !s.find))); await p.waitForTimeout(700); await tap(p, '#play'); await p.waitForTimeout(400);
      const r = await p.evaluate(() => ({ top: Math.round(document.querySelector('.u-lesson .ask').getBoundingClientRect().top), note: document.querySelectorAll('.notice').length })); await p.context().close(); return r; })); ok(at2[0].note === 0 && at2[1].note === 1 && Math.abs(at2[0].top - at2[1].top) <= 2, `${at}: the note leaves the question in its place (${JSON.stringify(at2)})`); })(),
    (async () => { const p = await visit(html, size, 'good'); await tap(p, '#play'); const s = await look(p); ok(s.played > 0 && !s.notes, `${at}: the recording plays, and there is no note: "${s.notes}"`); await p.context().close(); })()]); }
const PLANTS = { none: [['the player takes "never had one" for "it failed"', '(rec || !clips && L.voiceLoading)', '(!clips || rec)', /it has no recording, and says/]],
  some: [['a broken recording is kept quiet', "voiceEvent('failed');", '', /does not play, and the note says/], ['an unreadable recording is kept quiet', '(rec || !clips && L.voiceLoading)', '(rec)', /cannot be read, and the note says/], ['the retry does nothing', 'window.__lesson && __lesson.replay(); }; }', '}; }', /"Try the recording again" plays it/],
    ...(W < 600 ? [['the low sheet has no room for the note', '(notes.offsetHeight && notes.offsetHeight + 16)', '0', /on the screen together/], ['the sheet does not follow when the note comes', "if (phone() && current === 'watch') L.room(true);", '', /on the screen together/], ['the browser scrolls the note away as it comes', '.u-lean .u-scroll{overflow-anchor:none}', '', /damaged, try \d.*on the screen together/], ['the note takes the place of the question', "if (phone() && current === 'watch') L.room(true);", 'setTimeout(() => { scroller.scrollTop = 0; }, 500);', /leaves the question in its place/]] : [])] };
for (const u of units) { const html = readFileSync(ROOT + u.out, 'utf8'), kind = /<script[^>]*id="u-voice"/.test(html) ? 'some' : 'none', run = kind === 'some' ? some : none;
  await Promise.all(SIZES.map(z => run(html, z, (c, m) => { if (c) pass++; else { fail++; console.log(`FAIL ${u.unit} ${m}`); } })));
  if (u === units.find(x => (/<script[^>]*id="u-voice"/.test(readFileSync(ROOT + x.out, 'utf8')) ? 'some' : 'none') === kind)) await Promise.all(PLANTS[kind].map(async ([what, a, z, says]) => {   // once for each kind of unit
    if (!html.includes(a)) { fail++; return console.log(`FAIL ${u.unit} planted: "${what}" finds no place in the page`); } const bad = []; await run(html.replace(a, () => z), SIZES[0], (c, m) => { if (!c) bad.push(m); }); if (bad.some(m => says.test(m))) pass++; else { fail++; console.log(`FAIL ${u.unit} planted: ${what} is not seen (${bad[0] || 'nothing said'})`); } })); }
await b.close(); console.log(`voice note: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
