// The built unit page, the "Stage" page (kit/DESIGN.md §13), in Chromium: every unit page in tools/pages.json "units".
//   node docs/lessons/player/test/stage-page.mjs [unit ...]      (QA_VIEWPORT=390|1280, default 1280)
// Run by the lessons gate (node tools/qa/qa.mjs lessons --unit <id> --viewport 390|1280) for each unit that has a page.
// Checks: nothing loads from the network; the course bar (Back to the module concept, the hub, the theme); home (one
// primary action, a row per part); the routes (#review #watch #practise #do, unknown -> home, a history entry each,
// the title, aria-current); the stage stays dark in the light theme; the Watch (caption on the stage, the voice loads,
// voice-off and reduced-motion states); the jet:complete hook; 44 px targets at 390.
import { chromium } from '../../../../tools/qa/node_modules/playwright/index.mjs';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('../../../../', import.meta.url));
const reg = JSON.parse(readFileSync(ROOT + 'tools/pages.json', 'utf8'));
const want = process.argv.slice(2);
const units = (reg.units || []).filter(u => !want.length || want.includes(u.unit));
const W = process.env.QA_VIEWPORT || '1280', VP = { 390: { width: 390, height: 844 }, 1280: { width: 1280, height: 800 } }[W];
let fails = 0, passes = 0; const ok = (c, m) => { if (c) passes++; else { fails++; console.log('FAIL ' + m); } };
const PARTS = { review: 'Review', watch: 'Watch', practise: 'Practise', do: 'Do' };
const b = await chromium.launch();

async function open(u, hash = '', opts = {}) {
  const ctx = await b.newContext({ viewport: VP, reducedMotion: opts.rm ? 'reduce' : 'no-preference', hasTouch: !!opts.touch });
  if (opts.init) await ctx.addInitScript(opts.init);
  const net = [];
  await ctx.route(/^(https?|wss?):/, r => { net.push(r.request().url()); r.abort(); });
  const pg = await ctx.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file://' + ROOT + u.out + hash); await pg.waitForTimeout(600);
  return { ctx, pg, errs, net };
}

for (const u of units) {
  const id = u.unit, tag = `${id} @${W}:`;
  /* ---- home ---- */
  let { ctx, pg, errs, net } = await open(u, '#theme=light');
  const J = await pg.evaluate(() => window.JET_UNIT);
  const parts = await pg.evaluate(() => JetUnit.parts());
  ok(net.length === 0, `${tag} nothing from the network (${net.slice(0, 3).join(', ')})`);
  ok(await pg.evaluate(() => [...document.styleSheets].every(s => !s.href) && !document.querySelector('link[href*="googleapis"]')), `${tag} no stylesheet links: the fonts are embedded`);
  ok(await pg.evaluate(async () => { await document.fonts.ready; return ['400 16px "Inter Tight"', '400 16px "Instrument Serif"', '400 16px "JetBrains Mono"'].every(f => document.fonts.check(f)); }), `${tag} the three faces load from data: URLs`);
  ok(await pg.evaluate(() => document.querySelector('head > *:first-child').tagName === 'SCRIPT' && /theme/.test(document.querySelector('head > *:first-child').textContent)), `${tag} the theme pre-paint snippet is first in <head>`);
  ok(J && J.id === id && J.path === u.out, `${tag} JET_UNIT names the unit and its path`);
  const back = await pg.evaluate(() => { const a = document.querySelector('#u-back'); return { href: a.getAttribute('href'), text: a.textContent.trim(), label: a.getAttribute('aria-label') }; });
  ok(/^\.\.\/index\.html(#c=[a-z0-9]+)?/.test(back.href) && (!J.concept || back.href.includes('#c=' + J.concept.id)), `${tag} Back goes to the module concept (${back.href})`);
  ok(back.text.includes(J.module.short) && back.label.includes(J.module.short) && (!J.concept || back.label.includes(J.concept.name)), `${tag} Back reads "‹ ${J.module.short}" and its label names the concept (${back.label})`);
  ok(await pg.locator('#u-sheet .btn.primary:visible').count() === 1, `${tag} home has one primary action`);
  ok(/^(Start the unit|Continue: )/.test((await pg.locator('#u-primary').innerText()).trim()), `${tag} the primary reads "Start the unit"`);
  ok(await pg.locator('.u-prow').count() === parts.length && parts.length >= 3, `${tag} a row per part (${parts.length})`);
  if (parts.includes('review')) { const t = await pg.locator('.u-prow[href="#review"] .sl').innerText(), n = J.pre.length; ok(t.startsWith(`${n} question${n === 1 ? '' : 's'} from `), `${tag} the Review row counts its questions in good grammar (${t})`); }
  ok(await pg.locator('#u-home details:not([open])').count() >= 2, `${tag} the disclosures start closed`);
  /* the theme: the sheet follows it, the stage never does */
  const bg = () => pg.evaluate(() => [getComputedStyle(document.querySelector('#u-stage')).backgroundColor, getComputedStyle(document.querySelector('#u-sheet')).backgroundColor, document.documentElement.className]);
  const [st1, sh1] = await bg();
  await pg.click(W === '390' ? '#u-more' : '#u-theme'); if (W === '390') await pg.click('#u-theme2');
  const [st2, sh2, cls] = await bg();
  ok(st1 === st2 && sh1 !== sh2 && /theme-dark/.test(cls), `${tag} the theme changes the sheet, not the stage (${sh1} -> ${sh2})`);
  /* routes */
  const n0 = await pg.evaluate(() => history.length);
  await pg.click('#u-primary'); await pg.waitForTimeout(300);
  ok(await pg.evaluate(() => location.hash.startsWith('#' + JetUnit.parts()[0])), `${tag} "Start the unit" opens part 1`);
  for (const [i, r] of parts.entries()) {
    if (i) { await pg.click(`#u-seg a[data-part="${r}"]`); await pg.waitForTimeout(250); }
    const s = await pg.evaluate(r => ({ route: document.body.dataset.route, title: document.title, cur: document.querySelector('#u-seg [aria-current="page"]')?.dataset.part, vis: !!document.querySelector(`.u-part[data-part="${r}"]:not([hidden])`), focus: document.activeElement.matches('.u-ph, h2') }), r);
    ok(s.route === r && s.cur === r && s.vis, `${tag} #${r}: its part shows, the parts control marks it`);
    ok(s.title.startsWith(PARTS[r] + ' · ' + id), `${tag} #${r}: title "${s.title}"`);
    ok(s.focus, `${tag} #${r}: focus on the part's heading`);
  }
  ok(await pg.evaluate(() => history.length) >= n0 + parts.length - 1 + 1, `${tag} every route change is a history entry`);
  await pg.goBack(); await pg.waitForTimeout(250);
  ok(await pg.evaluate(() => document.body.dataset.route) === parts[parts.length - 2], `${tag} Back in the browser returns to the previous part`);
  await pg.evaluate(() => { location.hash = '#nowhere'; }); await pg.waitForTimeout(250);
  ok(await pg.evaluate(() => document.body.dataset.route) === 'home', `${tag} an unknown route shows home`);
  /* 44 px targets on the phone */
  if (W === '390') {
    const small = await pg.evaluate(() => [...document.querySelectorAll('#u-bar a, #u-bar button, #u-seg a, .u-prow a, #u-primary, #u-handle')].filter(e => e.offsetParent).map(e => [e.id || e.className || e.tagName, Math.round(e.getBoundingClientRect().height)]).filter(([, h]) => h < 44));
    ok(!small.length, `${tag} course bar, parts control, part rows and the sheet handle are at least 44 px tall (${JSON.stringify(small)})`);
  }
  /* jet:complete: once, with the unit's path */
  const done = await pg.evaluate(() => new Promise(res => { const got = []; addEventListener('jet:complete', e => got.push(e.detail)); JetPractice.mark(JetUnit.id + '.watch'); setTimeout(() => res(got), 50); }));
  ok(done.length === 1 && done[0].unit === u.out && done[0].part === 'watch', `${tag} jet:complete fires once for a finished part, with the unit path (${JSON.stringify(done)})`);
  ok(!errs.length, `${tag} no page errors (${errs.slice(0, 2).join(' | ')})`);
  await ctx.close();

  /* ---- Watch: the caption sits on the stage, the voice loads, a deep link lands on its step ---- */
  ({ ctx, pg, errs } = await open(u, '#watch&step=2'));
  await pg.waitForTimeout(600);
  const w = await pg.evaluate(() => ({ cap: !!document.querySelector('#u-stage .caption'), pic: !!document.querySelector('#u-stage .pic svg, #u-stage .card:not([hidden])'), play: document.querySelector('#play').textContent, dis: document.querySelector('#play').disabled, idx: __lesson.idx(), chap: document.querySelector('#u-chap').textContent }));
  ok(w.cap && w.pic, `${tag} Watch: picture and caption on the stage`);
  ok(!w.dis && /Play|Continue|Next line/.test(w.play), `${tag} Watch: Play is ready once the voice has loaded (${w.play})`);
  ok(w.idx === 1 && /^Chapter \d+ of \d+ · /.test(w.chap), `${tag} Watch: #watch&step=2 opens step 2 with its chapter label (${w.chap})`);
  await pg.click('#prev'); await pg.waitForTimeout(200);
  ok(/#watch&step=1/.test(await pg.evaluate(() => location.hash)), `${tag} Watch: the step is kept in the fragment`);
  await pg.click('#u-seg a[data-part="practise"]'); await pg.waitForTimeout(200);
  ok(await pg.evaluate(() => !document.querySelector('.u-lesson').closest('[hidden]') === false), `${tag} Watch is hidden on another part`);
  ok(!errs.length, `${tag} Watch: no page errors (${errs.slice(0, 2).join(' | ')})`);
  await ctx.close();

  /* ---- resume: a saved place, a cold #watch: the card, then Resume goes to the place ---- */
  ({ ctx, pg, errs } = await open(u, '#watch', { init: `try { localStorage.setItem('jet-lesson-place', JSON.stringify({ ${JSON.stringify(id)}: 3 })) } catch (e) {}` }));
  await pg.waitForTimeout(400);
  const rc = await pg.evaluate(() => ({ vis: !document.querySelector('#u-resume').hidden, text: document.querySelector('#u-resume').textContent }));
  ok(rc.vis && /Pick up where you left off\?/.test(rc.text) && /Step 4 of \d+/.test(rc.text), `${tag} resume: the card offers step 4 (${rc.text.slice(0, 60)})`);
  if (rc.vis) { await pg.click('#u-resume [data-r="1"]'); await pg.waitForTimeout(200); ok(await pg.evaluate(() => __lesson.idx()) === 3, `${tag} resume: Resume opens step 4`); }
  ok(await pg.evaluate(() => /Step \d+ of \d+/.test(document.querySelector('#count').getAttribute('aria-label') || '')), `${tag} the step count reads "Step n of N"`);
  ok(await pg.evaluate(() => document.querySelector('.u-lesson .track button')?.tabIndex === -1), `${tag} the step track is out of the tab order`);
  await ctx.close();

  /* ---- no voice at all: no recording, no browser voice ---- */
  ({ ctx, pg, errs } = await open(u, '#watch', { init: () => { Object.defineProperty(window, 'speechSynthesis', { value: undefined }); new MutationObserver(() => { const v = document.getElementById('u-voice'); if (v) v.remove(); }).observe(document, { childList: true, subtree: true }); } }));
  const nv = await pg.evaluate(() => ({ play: document.querySelector('#play').textContent, note: [...document.querySelectorAll('.notice')].map(n => n.textContent).join(' '), cc: [document.querySelector('#cc').checked, document.querySelector('#cc').disabled] }));
  ok(await pg.evaluate(() => { const b = document.querySelector('#u-cc'); return b && b.getAttribute('aria-pressed') === 'true' && b.disabled && /no voice/.test(b.title); }), `${tag} no voice: the Captions toggle is pressed, disabled, titled for no voice`);
  ok(/Next line/.test(nv.play) && /no voice, so the captions carry the lesson/.test(nv.note) && nv.cc[0] && nv.cc[1], `${tag} no voice: "▶ Next line", the notice, captions on and locked (${JSON.stringify(nv)})`);
  /* "Next line" shows every line of the caption before it moves: the end of the caption is seen, then exactly one step */
  const nl = () => pg.evaluate(() => { const c = document.querySelector('#cap'); return { i: __lesson.idx(), end: c.scrollTop + c.clientHeight >= c.scrollHeight - 4 }; });
  const i0 = await nl(); let last = i0, now = i0;
  for (let k = 0; k < 6 && now.i === i0.i; k++) { last = now; await pg.click('#play'); await pg.waitForTimeout(700); now = await nl(); }
  ok(now.i === i0.i + 1 && last.end, `${tag} no voice: "Next line" shows the whole caption, then moves one step (${JSON.stringify([i0, last, now])})`);
  ok(!errs.length, `${tag} no voice: no page errors (${errs.slice(0, 2).join(' | ')})`);
  await ctx.close();

  /* ---- reduced motion: a highlighted part gets a still dashed ring ---- */
  ({ ctx, pg, errs } = await open(u, '#watch', { rm: true }));
  const ring = await pg.evaluate(async () => { const el = document.querySelector('#u-stage .pic svg [data-at]'); if (!el) return 'no part'; el.classList.add('lp-hi'); await new Promise(r => setTimeout(r, 50));
    const r = document.querySelector('#u-stage .u-ring'); if (!r) return 'no ring'; const cs = getComputedStyle(r); const ok1 = cs.strokeDasharray !== 'none' && cs.fill === 'none';
    el.classList.remove('lp-hi'); await new Promise(r => setTimeout(r, 50)); return ok1 && !document.querySelector('#u-stage .u-ring') ? 'ok' : 'ring not dashed or not removed'; });
  ok(ring === 'ok', `${tag} reduced motion: a dashed ring follows the highlight (${ring})`);
  ok(await pg.evaluate(() => JetTheme.reducedMotion()), `${tag} reduced motion is read through JetTheme`);
  ok(!errs.length, `${tag} reduced motion: no page errors (${errs.slice(0, 2).join(' | ')})`);
  await ctx.close();

  /* ---- the loading state: Play waits, with a meter on the stage ---- */
  ({ ctx, pg, errs } = await open(u, '#watch', { init: () => { const st = window.setTimeout; window.setTimeout = (f, t, ...a) => st(f, f && f.name === 'voiceLoaded' ? 1e6 : t, ...a); } }));
  const ld = await pg.evaluate(() => { const m = document.querySelector('#u-stage #u-meter'); return { play: document.querySelector('#play').textContent, dis: document.querySelector('#play').disabled, w: m ? m.getBoundingClientRect().width : 0 }; });
  ok(/Loading the voice/.test(ld.play) && ld.dis && ld.w > 100, `${tag} loading: Play is disabled and a meter shows (${JSON.stringify(ld)})`);
  await ctx.close();

  /* ---- captions on, every step: no two labels of the stage picture print over each other, none under 14 px; a question
          reached with Next shows its words clear of the parts control ---- */
  ({ ctx, pg, errs } = await open(u, '#watch'));
  const lab = await pg.evaluate(async () => { const op = e => { let o = 1; for (let p = e; p; p = p.parentElement) o *= +getComputedStyle(p).opacity; return o; }; const bad = [], n = LESSON.steps.length, wait = ms => new Promise(r => setTimeout(r, ms));
    for (let i = 0; i < n; i++) { __lesson.go(i); await wait(1450);
      const B = [...document.querySelectorAll('#u-stage .pic svg text')].filter(t => t.textContent.trim() && !t.closest('defs,[hidden],[data-at]:not(.at)') && getComputedStyle(t).visibility !== 'hidden' && t.getClientRects().length && op(t) > .05).map(t => { const r = t.getBoundingClientRect(), p = r.height * .16, m = t.getScreenCTM(); return { s: t.textContent.trim(), l: r.left, r: r.right, t: r.top + p, b: r.bottom - p, px: parseFloat(getComputedStyle(t).fontSize) * Math.hypot(m.a, m.b) }; });
      B.forEach((a, k) => { if (a.px < 13.9) bad.push(`step ${i + 1}: "${a.s}" ${a.px.toFixed(1)} px`); B.slice(k + 1).forEach(c => { if (Math.min(a.r, c.r) - Math.max(a.l, c.l) > 4 && Math.min(a.b, c.b) - Math.max(a.t, c.t) > 2) bad.push(`step ${i + 1}: "${a.s}" over "${c.s}"`); }); }); }
    return bad; });
  ok(!lab.length, `${tag} Watch, captions on: labels at least 14 px and never over each other (${lab.slice(0, 5).join('; ')})`);
  const qi = await pg.evaluate(() => LESSON.steps.findIndex((s, i) => i && s.ask && !LESSON.steps[i - 1].ask));
  if (qi > 0) { await pg.evaluate(i => __lesson.go(i), qi - 1); await pg.waitForTimeout(300); await pg.click('#next'); await pg.waitForTimeout(1300);
    const q = await pg.evaluate(() => { const h = document.querySelector('.ask h2').getBoundingClientRect(), g = document.querySelector('#u-seg').getBoundingClientRect(); return [h.top, g.bottom, h.bottom, innerHeight].map(Math.round); });
    ok(q[0] >= q[1] && q[2] <= q[3], `${tag} Watch: a question reached with Next shows its words (${q})`); }
  await ctx.close();

  /* ---- a wrong guess is never marked ✓: on answering, going away and back, and after a reload; its Continue is in view ---- */
  ({ ctx, pg, errs } = await open(u, '#watch'));
  const gs = await pg.evaluate(() => LESSON.steps.map((s, i) => (s.ask && s.ask.guess ? [i, s.ask.choices.findIndex((c, j) => j !== s.ask.ans)] : null)).filter(Boolean));
  const mark = () => pg.evaluate(() => { const fb = document.querySelector('[data-lesson-root] .ask .fb'), g = document.querySelector('[data-lesson-root] .ask .go'), t = !fb || fb.hidden ? '' : getComputedStyle(fb, '::before').content + ' ' + fb.textContent, r = g && !g.hidden && g.getBoundingClientRect();
    return { t: t.slice(0, 90), shown: !!t, tick: /[✓✔]/.test(t), go: r ? [r.top, r.bottom, innerHeight].map(Math.round) : null, hit: r ? document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === g : false, seg: Math.round(document.querySelector('#u-seg').getBoundingClientRect().bottom), fb: fb && fb.getBoundingClientRect().top }; });
  for (const [i, j] of gs) { await pg.evaluate(i => __lesson.go(i), i); await pg.waitForTimeout(500); await pg.click(`.ask .choices button[data-j="${j}"]`); await pg.waitForTimeout(900);
    const a = await mark(); ok(a.shown && !a.tick, `${tag} step ${i + 1}: a wrong guess has no ✓ (${a.t})`);
    ok(a.go && a.go[1] <= a.go[2] && a.go[0] >= a.seg && a.hit && a.fb >= a.seg - 1 && a.fb < a.go[0], `${tag} step ${i + 1}: Continue and the start of the explanation are in view after a wrong guess (${JSON.stringify(a)})`);
    await pg.evaluate(i => __lesson.go(i), i + 1); await pg.waitForTimeout(300); await pg.evaluate(i => __lesson.go(i), i); await pg.waitForTimeout(500);
    const b2 = await mark(); ok(b2.shown && !b2.tick, `${tag} step ${i + 1}: still no ✓ on coming back (${b2.t})`);
    await pg.reload(); await pg.waitForTimeout(700); await pg.evaluate(i => __lesson.go(i), i); await pg.waitForTimeout(400);
    ok(!(await mark()).tick, `${tag} step ${i + 1}: no ✓ after a reload`); }
  ok(gs.length > 0, `${tag} the lesson has a guess to check`);
  await ctx.close();

  /* ---- a line is over: one filled button, and it is Next ---- */
  ({ ctx, pg, errs } = await open(u, '#watch'));
  const nx = await pg.evaluate(async () => { const i = LESSON.steps.findIndex((s, k) => k && !s.ask); __lesson.go(i); await new Promise(r => setTimeout(r, 900)); const n = document.querySelector('#next'), p = document.querySelector('#play'); n.classList.add('pulse'); await new Promise(r => setTimeout(r, 400));
    const ink = getComputedStyle(document.querySelector('#u-sheet')).getPropertyValue('--s-ink').trim(), d = document.createElement('i'); d.style.background = ink; document.querySelector('#u-sheet').append(d); const full = getComputedStyle(d).backgroundColor; d.remove(); const r = n.getBoundingClientRect();
    return { next: getComputedStyle(n).backgroundColor === full, play: getComputedStyle(p).backgroundColor === full, in: r.top >= document.querySelector('#u-seg').getBoundingClientRect().bottom && r.bottom <= innerHeight }; });
  ok(nx.next && !nx.play && nx.in, `${tag} when a line ends Next is the one filled button, in view (${JSON.stringify(nx)})`);
  await ctx.close();

  /* ---- Practise and Do: the first button is above the fold and takes the tap; the browser's own controls appear nowhere ---- */
  for (const r of ['practise', 'do']) { ({ ctx, pg, errs } = await open(u, '#' + r)); await pg.waitForTimeout(500);
    const f = await pg.evaluate(r => { const b = [...document.querySelectorAll(`#${r} .btn.primary`)].find(x => x.offsetParent && !x.disabled); if (!b) return null; const q = b.getBoundingClientRect(); return { t: b.textContent.trim(), y: [q.top, q.bottom, innerHeight].map(Math.round), hit: b.contains(document.elementFromPoint(q.left + q.width / 2, q.bottom - 3)) && b.contains(document.elementFromPoint(q.left + q.width / 2, q.top + 3)) }; }, r);
    ok(f && f.y[1] <= f.y[2] && f.hit, `${tag} ${r}: the first button is above the fold (${JSON.stringify(f)})`);
    for (const t of ['pad', 'calc']) { const b = pg.locator(`#${r} [data-t="${t}"]:visible`).first(); if (await b.count()) await b.click(); }
    const raw = await pg.evaluate(() => [...document.querySelectorAll('button,input:not([type=range]):not([type=checkbox]):not([type=radio]),select,textarea')].filter(e => e.offsetParent).filter(e => { const c = getComputedStyle(e); return /outset|inset/.test(c.borderTopStyle) || /Arial|system-ui/.test(c.fontFamily.split(',')[0]) || c.backgroundColor === 'rgb(239, 239, 239)'; }).map(e => `${e.tagName}.${e.className} "${e.textContent.slice(0, 20)}"`));
    ok(!raw.length, `${tag} ${r}: no control in the browser's own style (${raw.slice(0, 4).join('; ')})`); ok(!errs.length, `${tag} ${r}: no script errors on arrival (${errs[0] || ''})`);
    await ctx.close(); }

  /* ---- Practise: a right answer's verdict is in view above Next problem ---- */
  ({ ctx, pg, errs } = await open(u, '#practise')); await pg.waitForTimeout(500);
  const rv = await pg.evaluate(() => { const li = [...document.querySelectorAll('#practise .chain li')].pop(), k = li.textContent.split('=').pop().replace(/,/g, '').match(/\d+(\.\d+)?|[×÷−+]| - /g); let x = +k[0]; for (let i = 1; i < k.length - 1; i += 2) { const n = +k[i + 1], o = k[i].trim(); x = o === '×' ? x * n : o === '÷' ? x / n : o === '+' ? x + n : x - n; } return String(+x.toPrecision(5)); });   // the worked example shows its last step's sum: work it out
  { const i = pg.locator('#practise .item form input:visible:not([disabled])').first(); await i.fill(rv); await i.press('Enter'); await pg.waitForTimeout(1100); }
  const rg = await pg.evaluate(() => { const fb = [...document.querySelectorAll('#practise .item .fb')].find(e => e.offsetParent && e.textContent.trim()), g = document.querySelector('#practise .item > .go'); if (!fb || !g) return null; const a = fb.getBoundingClientRect(), b = g.getBoundingClientRect(); return { t: fb.textContent.slice(0, 20), top: Math.round(a.top), go: Math.round(b.top), end: Math.round(b.bottom), seg: Math.round(document.querySelector('#u-seg').getBoundingClientRect().bottom) }; });
  ok(rg && /Right/.test(rg.t) && rg.top >= rg.seg && rg.top + 40 < rg.go && rg.end <= VP.height, `${tag} Practise: the verdict on a right answer is in view, with Next problem (${JSON.stringify(rg)})`);
  await ctx.close();

  /* ---- Do: a miss marks its field until the next input; the live model's labels stay whole and apart over the whole slider ---- */
  ({ ctx, pg, errs } = await open(u, '#do')); await pg.waitForTimeout(400);
  /* a prediction the task can take: the model's own middle value (t1 asks for a sense check of it first) */
  const mid = await pg.evaluate(() => { const g = document.querySelector('#do input[type=range]'); return Math.round((+g.min + +g.max) / 2); });
  await pg.fill('#do form.predict input', ''); await pg.locator('#do form.predict button[type=submit]').click(); await pg.waitForTimeout(300);
  const fbp = await pg.evaluate(() => { const m = document.querySelector('#do .fbp'), r = m.getBoundingClientRect(); return [m.textContent.slice(0, 30), Math.round(r.bottom), innerHeight, m.contains(document.elementFromPoint(r.left + 20, r.top + r.height / 2))]; });
  ok(fbp[0] && fbp[1] <= fbp[2] && fbp[3], `${tag} Do: the note on a prediction it cannot take is in view (${fbp})`);
  await pg.fill('#do form.predict input', String(mid)); await pg.locator('#do form.predict button[type=submit]').click(); await pg.waitForTimeout(500);
  const fq = (await pg.locator('#do form.sense input:visible').count()) ? '#do form.sense' : '#do form.final';
  { const inp = pg.locator(fq + ' input'), inv = () => inp.getAttribute('aria-invalid'), bw = () => inp.evaluate(e => parseFloat(getComputedStyle(e).borderTopWidth));
    await inp.fill(fq.endsWith('sense') ? '1' : await pg.evaluate(() => document.querySelector('#do input[type=range]').max)); await pg.locator(fq + ' button[type=submit]').click(); await pg.waitForTimeout(300); const m1 = [await inv(), await bw()];
    await inp.press('End'); await inp.pressSequentially('2'); await pg.waitForTimeout(100); const m2 = await inv();
    ok(m1[0] === 'true' && m1[1] >= 2 && m2 !== 'true', `${tag} Do: a miss marks its field, the next input clears it (${m1}, ${m2})`); }
  const dl = await pg.evaluate(async () => { const g = document.querySelector('#do input[type=range]'), bad = [], fig = document.querySelector('#u-fig'); if (!g || !document.querySelector('#do .dpic svg')) return ['no live model']; const lo = +g.min, hi = +g.max, st = +g.step || 1, S = document.querySelector('#u-stage').getBoundingClientRect(), sheet = document.querySelector('#u-sheet').getBoundingClientRect(), foot = innerWidth < 600 ? sheet.top : S.bottom; let vb = null;
    for (let i = 0; i <= 12; i++) { g.value = Math.round((lo + (hi - lo) * i / 12) / st) * st; g.dispatchEvent(new Event('input', { bubbles: true })); await new Promise(r => setTimeout(r, 90));
      const B = [...fig.querySelectorAll('svg text')].filter(t => t.textContent.trim() && !t.closest('defs')).map(t => { const r = t.getBoundingClientRect(), p = r.height * .12; return { s: t.textContent, off: getComputedStyle(t).visibility === 'hidden' || +getComputedStyle(t).opacity < .1, l: r.left, r: r.right, t: r.top + p, b: r.bottom - p }; });
      B.forEach((a, k) => { if (a.off) bad.push(`${g.value}: "${a.s}" is hidden`); if (a.l < S.left || a.r > S.right || a.t < S.top || a.b > foot) bad.push(`${g.value}: "${a.s}" is cut off`); B.slice(k + 1).forEach(c => { if (Math.min(a.r, c.r) - Math.max(a.l, c.l) > 2 && Math.min(a.b, c.b) - Math.max(a.t, c.t) > 1) bad.push(`${g.value}: "${a.s}" on "${c.s}"`); }); });
      const w = [...fig.querySelectorAll('line.w2')][0], b1 = [...fig.querySelectorAll('text.w1.al')][0]; if (w && b1) { const m = w.getScreenCTM(), P = k => [m.a * w[k + 1].baseVal.value + m.e, m.d * w[k + 2].baseVal.value + m.f]; const x1 = m.a * w.x1.baseVal.value + m.e, y1 = m.d * w.y1.baseVal.value + m.f, x2 = m.a * w.x2.baseVal.value + m.e, y2 = m.d * w.y2.baseVal.value + m.f, r = b1.getBoundingClientRect(); for (let q = 0; q <= 60; q++) { const x = x1 + (x2 - x1) * q / 60, y = y1 + (y2 - y1) * q / 60; if (x > r.left && x < r.right && y > r.top + r.height * .2 && y < r.bottom - r.height * .2) { bad.push(`${g.value}: W₂ runs through β₁`); break; } } } }
    return bad; });
  ok(!dl.length || dl[0] === 'no live model', `${tag} Do: every label whole and apart over the whole slider (${dl.slice(0, 5).join('; ')})`);
  /* the slider's card: its label, the value being set and the verdict are whole, inside the card and apart, over the whole range */
  const rd = await pg.evaluate(() => { const g = document.querySelector('#do input[type=range]'), m = document.querySelector('#do .model'); if (!g || !m) return { n: 0, bad: [] }; m.hidden = false;
    const card = g.closest('.slider'), bad = [], lo = +g.min, hi = +g.max, st = +g.step || 1, stride = Math.max(1, Math.ceil((hi - lo) / st / 400)) * st, box = e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); }; let n = 0, long = '';
    for (let v = lo; ; v = Math.min(hi, v + stride)) { g.value = v; g.dispatchEvent(new Event('input', { bubbles: true })); n++;
      const C = card.getBoundingClientRect(), E = [...card.querySelectorAll('label,output,.live,.mini')].filter(e => e.textContent.trim() && e.getClientRects().length).map(e => ({ s: e.textContent.trim(), r: e.matches('.mini') ? e.getBoundingClientRect() : box(e) })); if (!card.querySelector('output').textContent.trim()) bad.push(`${v}: no value`);
      E.forEach((a, k) => { if (a.s.length > long.length) long = a.s; if (a.r.left < C.left + 1 || a.r.right > C.right - 1 || a.r.bottom > C.bottom) bad.push(`${v}: "${a.s}" is cut off`); E.slice(k + 1).forEach(c => { if (Math.min(a.r.right, c.r.right) - Math.max(a.r.left, c.r.left) > 1 && Math.min(a.r.bottom, c.r.bottom) - Math.max(a.r.top, c.r.top) > 1) bad.push(`${v}: "${a.s}" on "${c.s}"`); }); });
      if (v >= hi) break; }
    return { n, long, bad }; });
  ok(rd.n > 1 && !rd.bad.length, `${tag} Do: the slider's label, value and verdict are whole and apart over the whole range (${rd.n} values, longest "${rd.long}", ${rd.bad.length} bad: ${rd.bad.slice(0, 3).join('; ')})`);
  await ctx.close();

  /* ---- the long morph (m1 step 7 to 8): the picture has words on it in every frame ---- */
  if (id === 'm1') { ({ ctx, pg, errs } = await open(u, '#watch'));
    const mo = await pg.evaluate(async () => { const op = e => { let o = 1; for (let p = e; p; p = p.parentElement) o *= +getComputedStyle(p).opacity; return o; }, wait = ms => new Promise(r => setTimeout(r, ms)); __lesson.go(6); await wait(1500); __lesson.go(7); let lo = 99, at = 0, dark = 0, last = performance.now(); const t0 = last;
      while (performance.now() - t0 < 2500) { await new Promise(requestAnimationFrame); const now = performance.now(), n = [...document.querySelectorAll('#u-stage .pic svg text')].filter(t => t.textContent.trim() && !t.closest('defs,[data-at]:not(.at)') && getComputedStyle(t).visibility !== 'hidden' && op(t) > .3).length; if (n < lo) { lo = n; at = Math.round(now - t0); } if (!n) dark += now - last; last = now; } return { lo, at, dark: Math.round(dark) }; });
    ok(mo.dark <= 220, `${tag} step 7 to 8: the picture is never without its words for longer than a hand-over (${JSON.stringify(mo)})`); await ctx.close(); }

  /* ---- a change of part never shows an empty page: from the first frame the new part is at least half there ---- */
  ({ ctx, pg, errs } = await open(u, '#practise')); await pg.waitForTimeout(500);
  const bl = await pg.evaluate(async () => { const op = e => { let o = 1; for (let p = e; p; p = p.parentElement) o *= +getComputedStyle(p).opacity; return o; }, out = []; const vis = q => [...document.querySelectorAll(q)].filter(e => e.offsetParent || e.ownerSVGElement);
    for (const r of ['watch', 'do', 'practise']) { location.hash = r; await new Promise(q => addEventListener('hashchange', q, { once: true })); let lo = 1; for (let i = 0; i < 14; i++) { const h = vis(`#u-sheet [data-part="${r}"].u-part .u-ph, #u-sheet [data-part="${r}"].u-part h2`)[0], s = document.querySelector('#u-stage svg'); lo = Math.min(lo, h ? op(h) : 0, s ? op(s) : 0); await new Promise(requestAnimationFrame); } out.push([r, +lo.toFixed(2)]); await new Promise(q => setTimeout(q, 300)); } return out; });
  ok(bl.every(x => x[1] >= .5), `${tag} a change of part never blinks through an empty page (${JSON.stringify(bl)})`);
  await ctx.close();

  /* ---- the bottom sheet moves as one surface: falling, it keeps its height until it is down; the stage keeps its picture ---- */
  if (W === '390') {
    ({ ctx, pg, errs } = await open(u, '#watch'));
    const sn = await pg.evaluate(async () => { const s = document.querySelector('#u-sheet'), h = document.querySelector('#u-handle'), pic = () => document.querySelector('#u-stage svg').clientHeight, p0 = pic(), wait = ms => new Promise(r => setTimeout(r, ms));
      h.click(); const up = pic(); await wait(700); const full = s.offsetHeight; h.click(); const down = s.offsetHeight, body = document.querySelector('#u-scroll').clientHeight; await wait(700); return { p0, up, full, down, body, half: s.offsetHeight, snap: s.dataset.snap }; });
    ok(sn.up === sn.p0 && sn.down === sn.full && sn.body > sn.half && sn.snap === 'half' && sn.half < sn.full, `${tag} the sheet moves as one surface (${JSON.stringify(sn)})`);
    await ctx.close();
  }

  /* ---- a double click on Continue goes on by one step: the second click never lands on what the new layout put there ---- */
  const place = () => pg.evaluate(i => { try { return JSON.parse(localStorage.getItem('jet-lesson-place') || '{}')[i] ?? null; } catch (e) { return null; } }, id);
  const at = () => pg.evaluate(() => __lesson.idx() + (__lesson.ended() ? 1 : 0));
  const spot = async sel => { const q = await pg.locator(sel).first().boundingBox(); return [q.x + q.width / 2, q.y + q.height / 2]; };
  ({ ctx, pg, errs } = await open(u, '#home'));
  const asks = await pg.evaluate(() => LESSON.steps.map((s, i) => s.ask && { i, ans: s.ask.ans, v: s.ask.expr ?? s.ask.num }).filter(Boolean));
  await ctx.close();
  const answer = async a => { if (a.ans !== undefined) await pg.locator('.ask .choices button').nth(a.ans).click(); else { await pg.fill('#numIn', String(a.v)); await pg.keyboard.press('Enter'); } await pg.locator('[data-lesson-root] .ask .go').waitFor({ state: 'visible' }); await pg.waitForTimeout(600); };
  const dbl = [];
  for (const [k, a] of asks.entries()) { ({ ctx, pg, errs } = await open(u, `#watch&step=${a.i + 1}`)); await answer(a);
    const [x, y] = await spot('[data-lesson-root] .ask .go'), next = asks.find(n => n.i === a.i + 1);
    await pg.mouse.click(x, y); await pg.waitForTimeout(120); await pg.mouse.click(x, y); if (k === 0) { await pg.waitForTimeout(250); await pg.mouse.click(x, y); }   // a third click, more than 400 ms after the first
    await pg.waitForTimeout(400);
    const z = await at(), hash = await pg.evaluate(() => location.hash), touched = next && await pg.locator('[data-lesson-root] .ask .go').isVisible();
    if (z !== a.i + 1 || !hash.startsWith('#watch') || touched) dbl.push(`step ${a.i + 1} -> ${z + 1} ${hash}${touched ? ' answered' : ''}`);
    if (k === 0) {   // after the guard's time, and at once by the keyboard or anywhere else, the step bar works
      await pg.waitForTimeout(450); await pg.locator('.u-lesson nav.chapters button').last().click(); const last = await pg.evaluate(() => LESSON.steps.findIndex(s => s.ch === LESSON.chapters.length - 1));
      ok(await at() === last, `${tag} after a double click on Continue, a later click on a chapter works (step ${await at() + 1})`);
      await pg.evaluate(i => __lesson.go(i), a.i); await pg.waitForTimeout(300); const [cx, cy] = await spot('[data-lesson-root] .ask .go');
      await pg.mouse.click(cx, cy); await pg.locator('.u-lesson nav.chapters button').last().focus(); await pg.keyboard.press('Enter');
      ok(await at() === last, `${tag} straight after Continue, a chapter opened from the keyboard works (step ${await at() + 1})`); }
    await ctx.close(); }
  ok(!dbl.length, `${tag} a double click on Continue goes on by one step, at every question (${dbl.join('; ')})`);
  ({ ctx, pg, errs } = await open(u, '#watch')); { const [x, y] = await spot('#next'), free = await pg.evaluate(() => LESSON.steps.slice(0, 3).every((s, i) => i === 0 || i === 2 || !s.ask) && !LESSON.steps[0].ask);
    if (free) { await pg.mouse.click(x, y); const [x2, y2] = await spot('#next'); await pg.mouse.click(x2, y2); await pg.waitForTimeout(200); ok(await at() === 2, `${tag} Next clicked twice quickly moves two steps (${await at()})`); } }
  await ctx.close();

  /* ---- the Watch place: only a move on #watch changes it; opening the unit does not; the resume card goes with the first move ---- */
  ({ ctx, pg, errs } = await open(u, '#watch')); const home0 = 'file://' + ROOT + u.out;
  ok(await place() === null, `${tag} opening the Watch saves no place (${await place()})`);
  for (let k = 0; k < 5 && await at() < 2; k++) { await pg.click('#next'); await pg.waitForTimeout(250); }
  ok(await place() === 2, `${tag} the Watch place is saved as the learner moves (${await place()})`);
  await pg.goto('about:blank'); await pg.goto(home0); await pg.waitForTimeout(700);
  ok(await place() === 2, `${tag} opening the unit home keeps the saved place (${await place()})`);
  await pg.click('.u-prow[href="#watch"]'); await pg.waitForTimeout(500);
  ok(await pg.locator('#u-resume').isVisible() && /Step 3 of/.test(await pg.locator('#u-resume').innerText()), `${tag} the Watch opened from the home offers the saved place`);
  await pg.click('#next'); await pg.waitForTimeout(300);
  ok(!await pg.locator('#u-resume').isVisible() && await at() === 1 && await place() === 1, `${tag} Next takes the resume card away and moves on (step ${await at() + 1}, saved ${await place()})`);
  ok(!errs.length, `${tag} the saved place: no page errors (${errs.slice(0, 2).join(' | ')})`);
  await ctx.close();

  /* ---- the skip link stays in the current part; #check without a Review opens the home ---- */
  ({ ctx, pg, errs } = await open(u, '#practise'));
  await pg.focus('a.skip'); await pg.keyboard.press('Enter'); await pg.waitForTimeout(300);
  const sk = await pg.evaluate(() => ({ r: document.body.dataset.route, h: location.hash, f: document.activeElement.matches('.u-part[data-part="practise"] .u-ph') }));
  ok(sk.r === 'practise' && sk.h === '#practise' && sk.f, `${tag} the skip link moves focus to the current part's heading (${JSON.stringify(sk)})`);
  await ctx.close();
  ({ ctx, pg, errs } = await open(u, '#check'));
  const ck = await pg.evaluate(() => ({ r: document.body.dataset.route, text: document.querySelector('#u-scroll').innerText.trim().length }));
  ok(ck.r === (parts.includes('review') ? 'review' : 'home') && ck.text > 80 && !errs.length, `${tag} #check opens ${parts.includes('review') ? 'the Review' : 'the home'} (${JSON.stringify(ck)} ${errs.slice(0, 1)})`);
  await ctx.close();

  /* ---- an empty box, a question passed over and an entry that cannot be read are notes (≈), never misses (✗) ---- */
  const fbNote = sel => pg.evaluate(s => { const f = [...document.querySelectorAll(s)].find(e => e.offsetParent); return f ? { t: f.textContent.slice(0, 60), bad: f.classList.contains('bad'), m: getComputedStyle(f, '::before').content, teach: !!f.querySelector('.u-teach'), inv: !!f.closest('.item,.ask').querySelector('[aria-invalid="true"]') } : null; }, sel);
  const free = n => n && !n.bad && !/✗/.test(n.m) && !n.teach && !n.inv;
  for (const r of ['practise', 'review'].filter(r => parts.includes(r))) { ({ ctx, pg, errs } = await open(u, '#' + r)); await pg.waitForTimeout(300);
    const host = `.u-part[data-part="${r}"]`, box = pg.locator(`${host} .item form.num-row:not(.formula) button[type="submit"]:enabled`).first();
    if (await box.count()) { await box.click(); await pg.waitForTimeout(300); const n = await fbNote(`${host} .item .fb`); ok(free(n) && /Type a number first/.test(n.t), `${tag} ${r}: an empty box gets a note, not a miss (${JSON.stringify(n)})`);
      ok(await pg.evaluate(() => document.activeElement.matches('.item input')), `${tag} ${r}: after the note, focus is in the answer box`); }
    await ctx.close(); }
  ({ ctx, pg, errs } = await open(u, `#watch&step=${asks[0].i + 1}`)); await pg.click('#next'); await pg.waitForTimeout(200);
  { const n = await fbNote('[data-lesson-root] .ask .fb'); ok(free(n) && /Try to answer first/.test(n.t), `${tag} "Try to answer first" is a note, not a miss (${JSON.stringify(n)})`); } await ctx.close();
  { const f = asks.find(a => a.ans === undefined && typeof a.v === 'string'); if (f) { ({ ctx, pg, errs } = await open(u, `#watch&step=${f.i + 1}`)); await pg.fill('#numIn', 'q+1'); await pg.keyboard.press('Enter'); await pg.waitForTimeout(200);
    const n = await fbNote('[data-lesson-root] .ask .fb'); ok(free(n) && /Unknown symbol/.test(n.t), `${tag} an unknown symbol is a note, not a miss (${JSON.stringify(n)})`); await ctx.close(); } }

  /* ---- the authored page's "All units" link is in the ⋯ menu, on a phone and on a desktop ---- */
  { const page0 = readFileSync(ROOT + u.out.replace(/units\/([^/]+)\.html$/, 'lessons/$1/index.html'), 'utf8'), m = /class="top">[\s\S]*?<a data-unit-href="([^"]+)">([^<]+)<\/a>/.exec(page0);
    if (m) { ({ ctx, pg, errs } = await open(u)); const vis = await pg.locator('#u-more').isVisible(); if (vis) await pg.click('#u-more');
      const l = pg.locator('#u-menu a', { hasText: m[2] }), there = vis && await l.count() === 1 && await l.isVisible(), to = there && await l.evaluate(a => decodeURIComponent(new URL(a.href).pathname)), h = there && (await l.boundingBox()).height;
      ok(there && to === ROOT + m[1] && h >= 44, `${tag} the ⋯ menu has "${m[2]}" (${there} ${to} ${h})`); await ctx.close(); } }

  /* ---- after a touch drag on the sheet's handle, the next tap on it counts ---- */
  if (W === '390') { ({ ctx, pg, errs } = await open(u, '#practise', { touch: true })); const [x, y] = await spot('#u-handle'), cdp = await ctx.newCDPSession(pg), T = (type, yy) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: yy === undefined ? [] : [{ x, y: yy }] });
    await T('touchStart', y); for (let k = 1; k <= 8; k++) { await T('touchMove', y - k * 42); await pg.waitForTimeout(30); } await T('touchEnd'); await pg.waitForTimeout(700);
    const snap = () => pg.evaluate(() => document.querySelector('#u-sheet').dataset.snap), s1 = await snap(), [x2, y2] = await spot('#u-handle'); await pg.touchscreen.tap(x2, y2); await pg.waitForTimeout(700); const s2 = await snap();
    ok(s1 === 'full' && s2 === 'half', `${tag} after a drag, one tap on the handle moves the sheet (${s1} -> ${s2})`); await ctx.close(); }
}
await b.close();
console.log(`stage page: ${units.length} unit(s) at ${W}: ${passes} passed, ${fails} failed`);
process.exitCode = fails ? 1 : 0;
