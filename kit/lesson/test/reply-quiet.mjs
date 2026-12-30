/* One voice in a lesson: what the Watch says aloud besides its lines, on each built unit page, as a visitor meets it (the player keeps still for a driven browser).
     node kit/lesson/test/reply-quiet.mjs [unit ...]        QA_VIEWPORT 390 | 1280 (without it 1280)
   A unit with a recorded voice: replies right and wrong, free notes, hints and "Explain again" are text, and the browser's voice reads none of them.
   A reply that comes in the middle of a line stops the line: Play says Play (after the answer: Continue) and goes on from there, the caption is the
   step's own line, and a screen reader is given the reply. "Explain again" shows its text at once (while a question is open only the first hint, see again.mjs), with Captions off too, and to a screen
   reader; the next step puts the caption back. Auto goes on by itself afterwards. When the recording fails, the browser's voice still reads the
   lines, and only the lines. A unit without a recording reads its replies and "Explain again" as before.
   Then faults are planted both ways, and the test fails if it misses one. Voice and sound are stand-ins: nothing is heard.
   Last line: "reply quiet: N passed, M failed". */
import { readFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url'; import { chromium } from '../../../tools/qa/node_modules/playwright/index.mjs'; import { pick } from './units.mjs';
const ROOT = fileURLToPath(new URL('../../../', import.meta.url)), W = +(process.env.QA_VIEWPORT || 1280), units = pick(process.argv.slice(2));
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36', b = await chromium.launch({ args: ['--mute-audio'] });
let pass = 0, fail = 0;
/* sound: 'good' plays until the test ends it (__clip.onended), 'bad' is refused as a broken file is. The browser's voice needs __ms for a sentence */
async function visit(html, sound) { const c = await b.newContext({ viewport: { width: W, height: W < 600 ? 844 : 800 }, hasTouch: W < 600, isMobile: W < 600, userAgent: UA }), p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
  await p.addInitScript(s => { Object.defineProperty(navigator, 'webdriver', { get: () => false }); window.__sound = s; window.__said = []; window.__played = 0; window.__on = false; window.__ms = 60000; const v = window.speechSynthesis; let t = 0; v.cancel = () => clearTimeout(t);
    v.speak = u => { __said.push(u.text); t = setTimeout(() => u.onend && u.onend({}), __ms); };
    HTMLMediaElement.prototype.play = function () { if (__sound === 'bad') return Promise.reject(new DOMException('no supported source', 'NotSupportedError')); __played++; __on = true; window.__clip = this; return Promise.resolve(); };
    HTMLMediaElement.prototype.pause = function () { __on = false; }; }, sound);
  await c.route(/^http/, r => r.request().url().startsWith('http://unit.test/') ? r.fulfill({ contentType: 'text/html', body: html }) : r.abort()); await p.goto('http://unit.test/u.html#watch');
  await p.waitForFunction(() => window.__lesson && window.LESSON && !document.querySelector('#play').disabled && !document.querySelector('#u-meter'), null, { timeout: 20000 }); await p.waitForTimeout(300); return p; }
const tap = (p, q) => p.evaluate(q => document.querySelector(q).click(), q).then(() => p.waitForTimeout(250));
const go = (p, i) => p.evaluate(i => { __lesson.pause(); __lesson.go(i); __said.length = 0; __played = 0; }, i).then(() => p.waitForTimeout(250));
const auto = (p, on) => p.evaluate(on => { const a = document.querySelector('#auto'); if (a.checked !== on) a.click(); }, on);
const look = p => p.evaluate(() => { const plain = h => { const d = document.createElement('i'); d.innerHTML = h; return d.textContent.replace(/\s+/g, ' ').trim(); }, A = document.querySelector('.u-lesson .ask:not(#u-mirror)'), fb = A.querySelector('.fb'), c = document.querySelector('#cap'), s = LESSON.steps[__lesson.idx()], hints = s.ask && s.ask.hints || [];
  const seen = c.checkVisibility() && c.getBoundingClientRect().height > 10;
  return { step: __lesson.idx() + 1, said: [...__said], played: __played, on: __on, play: document.querySelector('#play').textContent.trim(), reply: fb && !fb.hidden ? fb.innerText.replace(/\s+/g, ' ').trim() : '', told: !!fb && (document.activeElement === fb || !!(A.querySelector('.notes') || {}).textContent), hint: (A.querySelector('.hints') || {}).textContent || '',
    cap: plain(c.innerHTML), line: plain(s.say), more: plain(s.more || ''), hint1: plain(hints[0] || ''), lit: c.querySelectorAll('.s.on').length, again: document.querySelector('#again').textContent.trim(), seen, whole: seen && (c.scrollHeight <= c.clientHeight + 1 || c.tabIndex === 0), live: c.getAttribute('aria-live') }; });
/* the answer: 'right', 'wrong', or 'note' (an empty box: a free note) */
const answer = (p, how) => p.evaluate(how => { const a = LESSON.steps[__lesson.idx()].ask, A = document.querySelector('.u-lesson .ask:not(#u-mirror)');
  if (a.choices) return A.querySelector(`.choices button[data-j="${how === 'right' ? a.ans : a.choices.findIndex((_, j) => j !== a.ans)}"]`).click();
  const i = A.querySelector('#numIn'); i.value = how === 'note' ? '' : a.expr ? (how === 'right' ? a.expr : '1') : String(how === 'right' ? a.num : a.num * 7.3); A.querySelector('form').requestSubmit(); }, how).then(() => p.waitForTimeout(300));
/* one question of each kind the unit asks, one step with something more to explain, and one that asks nothing before a step that asks nothing */
const plan = p => p.evaluate(() => { const S = LESSON.steps, at = f => S.findIndex(f), asks = [at(s => s.ask && s.ask.choices && !s.ask.guess && !s.find), at(s => s.ask && s.ask.expr), at(s => s.ask && !s.ask.choices && !s.ask.expr)].filter(i => i >= 0);
  return { asks, explain: at(s => !s.ask && s.more), hinted: at(s => s.ask && s.ask.hints && !s.find), calm: S.findIndex((s, i) => !s.ask && S[i + 1] && !S[i + 1].ask) }; });
const list = a => JSON.stringify(a.map(t => t.slice(0, 60)));

async function recorded(html, ok) { await Promise.all([
  (async () => { const p = await visit(html, 'good'), P = await plan(p); ok(P.asks.length > 0, 'it has a question to answer'); { const s = await look(p); ok(s.again === 'Explain again', `beside a recording nothing is said slower, and the link does not promise it ("${s.again}")`); }
    for (const i of P.asks) { await go(p, i); const kind = await p.evaluate(i => LESSON.steps[i].ask.choices ? 'choice' : LESSON.steps[i].ask.expr ? 'formula' : 'number', i), N = `step ${i + 1} (${kind})`;
      await tap(p, '#play'); let s = await look(p); ok(s.played === 1 && s.on && /Pause/.test(s.play), `${N}: Play plays the recording (${s.played}, "${s.play}")`);
      for (const how of kind === 'choice' ? ['wrong'] : ['note', 'wrong']) { if (how === 'wrong' && kind !== 'choice') { await tap(p, '#play'); await p.waitForTimeout(50); }
        await answer(p, how); s = await look(p); const n = `${N}, ${how === 'note' ? 'a free note' : 'a wrong answer'}`; ok(!!s.reply && s.told, `${n}: the reply is there, and given to a screen reader ("${s.reply.slice(0, 40)}", ${s.told})`);
        ok(!s.said.length, `${n}: the browser's voice reads ${list(s.said)}`); ok(!s.on && /Play$/.test(s.play), `${n}: the line stops, and Play says so (${s.on ? 'still playing' : 'stopped'}, "${s.play}")`); ok(s.cap === s.line && !s.lit, `${n}: the caption is the step's own line, whole ("${s.cap.slice(0, 50)}", ${s.lit} lit)`); }
      if (await p.evaluate(() => { const h = document.querySelector('.u-lesson .ask [data-t=hint]'); if (h) h.click(); return !!h; })) { await p.waitForTimeout(200); s = await look(p); ok(!!s.hint && !s.said.length, `${N}: the hint is text (${s.hint.length} letters), and the browser's voice reads ${list(s.said)}`); }
      await tap(p, '#play'); s = await look(p); ok(s.on && /Pause/.test(s.play), `${N}: after the reply Play plays the line again ("${s.play}")`);
      await answer(p, 'right'); s = await look(p); ok(/^(Right|Your guess)/.test(s.reply) && s.told && !s.said.length, `${N}, the right answer: text only ("${s.reply.slice(0, 40)}", ${s.told}), read aloud: ${list(s.said)}`); ok(!s.on && /Continue/.test(s.play), `${N}, the right answer: the line stops, and Play says Continue ("${s.play}")`);
      const was = s.played; await tap(p, '#play'); s = await look(p); ok(s.step === i + 2 && s.played === was + 1 && s.on, `${N}: Play goes on to the next step and plays it (step ${s.step}, ${s.played - was} played)`); }
    ok(!p.errs.length, `page error ${p.errs[0]}`); await p.context().close(); })(),
  (async () => { const p = await visit(html, 'good'), P = await plan(p);
    for (const [i, cc] of [[P.explain, true], [P.explain, false], [P.hinted, false]]) { if (i < 0) continue; await go(p, i); await p.evaluate(on => { const c = document.querySelector('#cc'); if (c.checked !== on) c.click(); }, cc); await tap(p, '#play'); await tap(p, '#again');
      let s = await look(p); const n = `step ${i + 1}, Explain again, Captions ${cc ? 'on' : 'off'}`; ok(!s.said.length && !s.on, `${n}: nothing is read (${list(s.said)}, ${s.on ? 'the line plays on' : 'the line stopped'})`);
      ok(!s.lit && s.cap.includes(s.hint1) && (i === P.hinted ? !(s.more && s.cap.includes(s.more)) : s.cap.includes(s.more)), `${n}: its text at once, whole, or the hint alone while the question is open (${s.lit} sentences lit, "${s.cap.slice(0, 50)}")`); ok(s.whole, `${n}: every line can be read (${s.seen ? 'cut' : 'hidden'})`); ok(s.live === 'polite', `${n}: a screen reader is given it (aria-live ${s.live})`); ok(/Play$/.test(s.play), `${n}: Play says "${s.play}"`);
      await p.waitForTimeout(1700); ok((await look(p)).cap === s.cap, `${n}: the text stays`);
      await tap(p, '#play'); s = await look(p); ok(s.on && s.cap === s.line && s.live === 'off' && s.seen === cc, `${n}, then Play: the line plays, the caption is as it was (${s.on}, "${s.cap.slice(0, 30)}", ${s.live}, ${s.seen ? 'seen' : 'not seen'})`); }
    if (P.explain >= 0) { await go(p, P.explain); await p.evaluate(() => { document.querySelector('#again').click(); __lesson.go(__lesson.idx() + 1); }); await p.waitForTimeout(250); const s = await look(p); ok(s.step === P.explain + 2 && s.cap === s.line, `step ${P.explain + 1}, Explain again and the next step in one moment: the caption is the next step's line ("${s.cap.slice(0, 40)}")`); }
    if (P.calm >= 0) { await go(p, P.calm); await auto(p, true); if (!await p.evaluate(() => document.querySelector('#again').disabled)) await tap(p, '#again'); await tap(p, '#play'); await p.evaluate(() => __clip.onended()); await p.waitForTimeout(900); const s = await look(p); ok(s.step === P.calm + 2 && s.on && !s.said.length, `step ${P.calm + 1}: Auto goes on after its line (step ${s.step}, ${s.on ? 'playing' : 'silent'})`); }
    ok(!p.errs.length, `page error ${p.errs[0]}`); await p.context().close(); })(),
  /* the recording fails: its lines are read by the browser's voice, the replies are not */
  (async () => { const p = await visit(html, 'bad'), P = await plan(p), i = P.asks[0]; await go(p, i); await tap(p, '#play'); let s = await look(p); ok(s.said.length === 1, `step ${i + 1}, the recording fails: the browser's voice reads the line (${list(s.said)})`);
    await answer(p, 'wrong'); s = await look(p); ok(s.said.length === 1 && /Play$/.test(s.play), `step ${i + 1}, the recording fails: the reply is not read (${list(s.said)}, "${s.play}")`); if (P.explain >= 0) { await go(p, P.explain); await tap(p, '#again'); s = await look(p); ok(!s.said.length, `the recording fails: Explain again is not read (${list(s.said)})`); }
    await p.context().close(); })(),
  (async () => { const p = await visit(html.replace(/(<script[^>]*id="u-voice"[^>]*>)/, '$1{'), 'good'), i = (await plan(p)).asks[0]; await go(p, i); await tap(p, '#play'); await answer(p, 'wrong'); const s = await look(p); ok(s.said.length === 1, `step ${i + 1}, the recording cannot be read: the browser's voice reads the line, not the reply (${list(s.said)})`); await p.context().close(); })()]); }

async function plain(html, ok) { const p = await visit(html, 'bad'), P = await plan(p), i = P.asks[0]; { const s = await look(p); ok(s.again === 'Explain again, slower', `the link says that the voice reads it slower ("${s.again}")`); }
  await go(p, i); await tap(p, '#play'); let s = await look(p); ok(s.said.length === 1, `step ${i + 1}: the browser's voice reads the line (${list(s.said)})`);
  await answer(p, 'wrong'); s = await look(p); ok(s.said.length === 2 && s.lit === 1, `step ${i + 1}: and the reply to a wrong answer (${list(s.said)})`); await answer(p, 'right'); s = await look(p); ok(s.said.length === 3 && /^Right/.test(s.said[2]), `step ${i + 1}: and to the right one (${list(s.said)})`);
  if (P.explain >= 0) { await go(p, P.explain); await p.evaluate(() => { __ms = 100; }); await tap(p, '#again'); await p.waitForTimeout(400); s = await look(p); ok(s.said.length > 1 && s.live === 'off', `step ${P.explain + 1}: Explain again is read, sentence by sentence (${s.said.length})`); }
  ok(!p.errs.length, `page error ${p.errs[0]}`); await p.context().close(); }

/* a planted fault's place, also in a page built without the spaces between tokens (squeeze in tools/build-units.mjs): each space of the text may be missing */
const place = (a, f = '') => new RegExp(a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/[ \t]+/g, '[ \\t]*'), f);
const PLANTS = { recorded: [['the replies are read again', 'if (recorded()) return rest();', '', /a wrong answer: the browser's voice reads \["/], ['Explain again is read again', 'if (recorded()) return showAll(t);', '', /Explain again.*nothing is read/], ['the line plays on over the reply', 'if (recorded()) return rest();', 'if (recorded()) return;', /the line stops, and Play says so/],
    ['Explain again stays hidden with Captions off', '!capOn() && !shown', '!capOn()', /Captions off: every line can be read/], ['a screen reader is not given Explain again', "shown ? 'polite' : ", '', /a screen reader is given it/], ['an unreadable recording counts as none', '!!(ROOT && L.voiceLoading)', 'false', /cannot be read: the browser's voice/], ['the explanation arrives late, over the next step', 'if (my === sayTok) renderCaption(t', 'renderCaption(t', /in one moment: the caption/], ['the link promises a slower voice', "recorded() ? 'Explain again' : ", '', /the link does not promise it/], ['a failed line stays silent', "voiceEvent('failed'); next();", "voiceEvent('failed');", /the recording fails: the browser's voice reads the line/]],
  plain: [['a lesson without a recording falls silent', 'const recorded = () => ', 'const recorded = () => 1 ? true : ', /and the reply to a wrong answer/]] };
const kind = html => /<script[^>]*id="u-voice"/.test(html) ? 'recorded' : 'plain', done = new Set();
for (const u of units) { const html = readFileSync(ROOT + u.out, 'utf8'), k = kind(html), run = k === 'recorded' ? recorded : plain;
  await run(html, (c, m) => { if (c) pass++; else { fail++; console.log(`FAIL ${u.unit} ${m}`); } });
  if (done.has(k)) continue; done.add(k);   // the faults once for each kind of unit, two pages' worth at a time
  for (let i = 0; i < PLANTS[k].length; i += 2) await Promise.all(PLANTS[k].slice(i, i + 2).map(async ([what, a, z, says]) => { if (!place(a).test(html)) { fail++; return console.log(`FAIL ${u.unit} planted: "${what}" finds no place in the page`); }
    const bad = []; await run(html.replace(place(a, 'g'), () => z), (c, m) => { if (!c) bad.push(m); }).catch(e => bad.push(String(e).slice(0, 120))); if (bad.some(m => says.test(m))) pass++; else { fail++; console.log(`FAIL ${u.unit} planted: ${what} is not seen (${bad[0] || 'nothing said'})`); } })); }
await b.close(); console.log(`reply quiet: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
