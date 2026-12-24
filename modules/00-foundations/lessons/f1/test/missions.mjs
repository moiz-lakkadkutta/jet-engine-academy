/* f1's missions (fun/missions.js, fun/look.css), on the built page: ESN 011 shows what the learner can do, and only that.
     node modules/00-foundations/lessons/f1/test/missions.mjs        QA_VIEWPORT 390 | 1280 (without it 1280)
   1  a new learner sees the flight on the stage, a blueprint of all six parts, and six missions, none done
   2  each finished thing builds its own part and no other; a skill that has faded keeps its part; all six and the engine runs
   3  showing it changes nothing stored; a skill's mission opens Practise at that skill
   4  a new part is told once, in a status line, without taking the focus, and goes away on a tap
   5  Practise names the part its open skill builds, and the question stands no lower for it
   6  every mission can be reached and pressed by keyboard, is 44 px high, and its words pass 4.5:1 in both themes; with reduced motion nothing moves
   7  the first mission begins with the opening (fun/open.js), and the home shows it again on request
   8  Practise shows the engine as far as it is built, small beside the heading and large where the stage only had the flight;
      the word that a part is built covers no tab of the lesson, at seven sizes, and shows the engine with that part
   Then it plants a fault for each and fails if it misses one. Last line: "f1 missions: N passed, M failed". */
import { readFileSync } from 'node:fs'; import { chromium } from '../../../../../tools/qa/node_modules/playwright/index.mjs';
const HTML = readFileSync(new URL('../../../units/f1.html', import.meta.url), 'utf8'), W = +(process.env.QA_VIEWPORT || 1280), H = W < 600 ? 844 : 800;
const KEYS = { watch: 'compressor', 'f1.factor': 'combustor', 'f1.solve': 'turbine', 'f1.spin': 'fan', 'f1.angle': 'guide vanes', design: 'outer case' };
/* each mission says what its own part of the lesson makes you able to do */
const SAYS = { watch: ['Find the 1983 mistake', 'You can find the wrong unit in a sum.'], 'f1.factor': ['Give it the right fuel', 'You can turn any fuel number into the unit you need.'], 'f1.solve': ['Turn the formula round', 'You can get any letter of a formula on its own.'],
  'f1.spin': ['Find how fast it may spin', 'You can work out a blade tip’s speed, and its limit.'], 'f1.angle': ['Aim the blades', 'You can find the angle at which the air meets a blade.'], design: ['Refuel the 767 right', 'You put the right fuel in an airliner’s tanks.'] };
const b = await chromium.launch();
const open = async (html, hash = '', o = {}) => { const c = await b.newContext({ viewport: { width: W, height: H }, hasTouch: W < 600, reducedMotion: 'reduce', colorScheme: 'dark', ...o }), p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
  await c.route(/^http/, r => r.request().url().startsWith('http://f1.test/') ? r.fulfill({ contentType: 'text/html', body: html }) : r.abort()); await p.goto('http://f1.test/f1.html' + hash); await p.waitForFunction(() => window.F1Fun && document.querySelector('#u-home .fun-ms'), null, { timeout: 15000 }); await p.waitForTimeout(200); return p; };
const earn = (p, keys, how = 'mastered') => p.evaluate(([keys, how]) => { for (const k of keys) if (/^f1\./.test(k)) Object.assign(JetPractice.skill(k), how === 'faded' ? { mastered: false, last: 'faded', stage: 1, tries: 5, right: 2 /* under three, so that only the fading keeps the part (fun/short.js) */ } : { mastered: true, last: 'mastered', stage: 2, tries: 5, right: 5, box: 1, due: Date.now() + 3 * 864e5 }); for (const k of keys) if (!/^f1\./.test(k)) JetPractice.mark('f1.' + k); if (!keys.some(k => !/^f1\./.test(k))) JetPractice.mark('f1.test-touch'); }, [keys, how]).then(() => p.waitForTimeout(80));
const see = p => p.evaluate(() => { const seen = e => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden', st = document.querySelector('.fun-stage'), on = seen(st), eng = (on ? st : document.querySelector('.fun-card'))?.querySelector('svg.fun-eng');
  return { flight: seen(document.querySelector('#u-fig')), stage: on, plan: eng ? eng.querySelectorAll('.fun-bp').length : -1, metal: eng ? eng.querySelectorAll(':scope > g').length : -1, air: eng ? eng.querySelectorAll('.fun-air').length : 0, says: eng ? eng.getAttribute('aria-label') : '',
    n: document.querySelectorAll('#u-home .fun-mi').length, got: [...document.querySelectorAll('#u-home .fun-mi.got')].map(e => e.querySelector('.fun-p b').textContent.replace(/^✓ You built the |\.$/g, '')) }; });
const same = (a, c) => [...a].sort().join() === [...c].sort().join();
/* every check, on a page's text: the list of what is wrong, and how many were made */
async function judge(html, all = true) { const bad = []; let n = 0; const ok = (c, m) => { n++; if (!c) bad.push(m); };
  let p = await open(html), s = await see(p);
  ok(s.flight && !s.stage && s.plan === 6 && s.metal === 0 && s.n === 6 && !s.got.length, `1 a new learner: the flight, six blueprint parts, six open missions (${JSON.stringify(s)})`);
  if (all) { const r = await p.evaluate(() => { const L = c => { const v = c.map(x => { x /= 255; return x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; }, rgb = t => t.match(/[\d.]+/g).slice(0, 3).map(Number), low = [];
      for (const th of ['light', 'dark']) { JetTheme.set ? JetTheme.set(th) : 0; document.documentElement.classList.remove('theme-light', 'theme-dark'); document.documentElement.classList.add('theme-' + th); F1Fun.toast(F1Fun.missions[0]);
        for (const e of document.querySelectorAll('.fun-mi .fun-t,.fun-mi .fun-p,.fun-mi .fun-p b,.fun-toast strong,.fun-toast .fun-l')) { const g = e.closest('button'), a = L(rgb(getComputedStyle(e).color)), z = L(rgb(getComputedStyle(g).backgroundColor)), k = (Math.max(a, z) + .05) / (Math.min(a, z) + .05); if (k < 4.5) low.push(`${th} ${e.className || e.tagName} ${k.toFixed(2)}`); } } return low; }); ok(!r.length, `6 words under 4.5:1: ${r.slice(0, 4).join('; ')}`);
    const t = await p.evaluate(() => [...document.querySelectorAll('.fun-mi')].map(e => ({ h: e.getBoundingClientRect().height, k: e.tabIndex }))); ok(t.every(x => x.h >= 44 && x.k === 0), `6 every mission is 44 px high and reached by Tab (${JSON.stringify(t)})`); }
  ok(!p.errs.length, 'script error: ' + p.errs[0]); await p.context().close();
  for (const [k, part] of Object.entries(KEYS)) { p = await open(html); await earn(p, [k]); s = await see(p); ok(!s.flight && s.stage && s.metal === 1 && s.plan === 5 && same(s.got, [part]) && s.says.includes(`Built: ${part}.`), `2 ${k} builds the ${part} and nothing else (${JSON.stringify(s)})`); await p.context().close(); if (!all) break; }
  p = await open(html); await earn(p, ['f1.solve'], 'faded'); s = await see(p); ok(same(s.got, ['turbine']), `2 a skill that has faded keeps its part (${s.got})`); await p.context().close();
  p = await open(html); await earn(p, Object.keys(KEYS)); s = await see(p); ok(s.metal === 6 && s.plan === 0 && s.air > 0 && s.got.length === 6, `2 all six: the whole engine, and it runs (${JSON.stringify(s)})`);
  ok(await p.evaluate(() => { const e = [...document.querySelectorAll('.fun-stage *,.fun-toast *')]; return e.every(x => !x.getAnimations().some(a => a.playState === 'running')); }), '6 with reduced motion nothing moves'); await p.context().close();
  /* 2: the praise belongs to the mission: in its row on the home, and in the word that tells it */
  p = await open(html); await earn(p, Object.keys(KEYS)); const praise = await p.evaluate(() => [...document.querySelectorAll('#u-home .fun-mi.got')].map(e => { const m = F1Fun.missions[+e.dataset.m]; F1Fun.toast(m); return { key: m.key, name: e.querySelector('.fun-t').textContent, row: e.querySelector('.fun-p').textContent, told: document.querySelector('.fun-toast .fun-l').textContent }; }));
  for (const [k, [name, can]] of Object.entries(SAYS)) { const x = praise.find(q => q.key === k); ok(x && x.name === name && x.row === `✓ You built the ${KEYS[k]}. ${can}` && x.told === can, `2 ${k} is praised for its own skill (${JSON.stringify(x)})`); } await p.context().close();
  /* 3: nothing stored changes, and a mission opens its skill */
  p = await open(html); const mem = () => p.evaluate(() => JSON.stringify(JetPractice.state().done) + JSON.stringify(JetPractice.state().skills)); const m0 = await mem(); await p.evaluate(() => { F1Fun.engine(); F1Fun.earned(); F1Fun.toast(F1Fun.missions[1]); }); ok(await mem() === m0, '3 showing the missions changes what is stored');
  for (const [i, id] of [[3, 'f1.spin'], [1, 'f1.factor']]) { await p.evaluate(() => { location.hash = ''; }); await p.waitForTimeout(120); await p.locator('.fun-mi[data-m="' + i + '"]').evaluate(e => { e.focus(); }); await p.keyboard.press('Enter'); await p.waitForTimeout(500); const r = await p.evaluate(() => ({ at: document.body.dataset.route, id: window.__practice && __practice.id, says: document.querySelector('.fun-now')?.innerText.trim() || '' }));
    ok(r.at === 'practise' && r.id === id, `3 the mission of ${id} opens it (${JSON.stringify(r)})`); ok(r.says === `Builds the ${KEYS[id]}`, `5 Practise names the part of ${id} (${r.says})`); if (!all) break; }
  const low = await p.evaluate(() => { const y = () => document.querySelector('.u-part[data-part="practise"] .item .ctx').getBoundingClientRect().top, a = y(), e = document.querySelector('.fun-now'); if (!e) return 99; e.style.display = 'none'; const z = y(); e.style.display = ''; return a - z; }); ok(Math.abs(low) < 1, `5 the question stands ${low} px lower for the part's name`);
  /* 4: told once, no focus taken, gone on a tap */
  await p.locator('.u-part[data-part="practise"] .item input:not([disabled])').first().focus(); await earn(p, ['f1.angle']); const t = await p.evaluate(() => { const l = document.querySelector('.fun-toast'); return { role: l?.getAttribute('role'), n: l?.children.length, text: l?.innerText.replace(/\s+/g, ' ') || '', focus: document.activeElement.tagName }; });
  ok(t.role === 'status' && t.n === 1 && /You built the guide vanes!/.test(t.text) && t.focus === 'INPUT', `4 a new part is told, and the focus stays in the box (${JSON.stringify(t)})`);
  await p.locator('.fun-toast button').click(); await earn(p, ['f1.angle']); ok(await p.evaluate(() => !document.querySelector('.fun-toast').children.length), '4 a tap puts it away, and the same part is not told twice');
  /* the Watch: nothing over its last picture; the word comes when that step has ended or the learner leaves */
  await p.evaluate(() => { location.hash = '#watch'; }); await p.waitForTimeout(300); await p.evaluate(() => __lesson.go(LESSON.steps.length - 1)); await p.waitForTimeout(700); const w = () => p.evaluate(() => document.querySelector('.fun-toast').innerText); const w0 = await w(); await p.evaluate(() => { location.hash = ''; }); await p.waitForTimeout(700); const w1 = await w();
  ok(!w0 && /compressor/.test(w1), `4 in the Watch the word waits for the end ("${w0}", then "${w1.replace(/\s+/g, ' ')}")`);
  ok(!p.errs.length, 'script error: ' + p.errs[0]); await p.context().close(); 
  /* 8: the engine in Practise, and the word clear of the tabs */
  p = await open(html); await p.evaluate(() => { location.hash = '#practise'; }); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('.u-part[data-part="practise"] .mount > button')?.click()); await p.waitForTimeout(250);
  const eng = q => p.evaluate(q => { const e = document.querySelector(q), r = e && e.getBoundingClientRect(); return e && r.width > 0 && getComputedStyle(e).visibility !== 'hidden' ? { metal: e.querySelectorAll(':scope > g').length, plan: e.querySelectorAll('.fun-bp').length, next: e.querySelectorAll('.fun-bp.next').length, w: Math.round(r.width) } : null; }, q);
  let e0 = await eng('.fun-now .fun-eng'); ok(e0 && e0.metal === 0 && e0.plan === 6 && e0.next === 1 && e0.w >= 60, `8 Practise shows the blueprint, with the part this skill builds (${JSON.stringify(e0)})`);
  await earn(p, ['f1.solve', 'f1.angle']); await p.waitForTimeout(100); e0 = await eng('.fun-now .fun-eng'); ok(e0 && e0.metal === 2 && e0.plan === 4, `8 and it grows while practising (${JSON.stringify(e0)})`);
  const word = await eng('.fun-toast .fun-eng'); ok(word && word.metal === 2, `8 the word shows the engine too (${JSON.stringify(word)})`);
  if (W >= 600) { e0 = await eng('.fun-stage .fun-eng'); ok(e0 && e0.metal === 2 && e0.w > 200, `8 the stage beside Practise shows it large, not the flight (${JSON.stringify(e0)})`); }
  for (const [w, h] of all ? [[360, 640], [390, 664], [390, 844], [640, 400], [700, 900], [900, 700], [1280, 800]] : [[W, H]]) for (const at of ['practise', 'do']) { await p.setViewportSize({ width: w, height: h }); await p.evaluate(a => { location.hash = '#' + a; }, at); await p.waitForTimeout(200);
    const over = await p.evaluate(() => { document.querySelectorAll('*').forEach(e => { if (e.scrollTop) e.scrollTop = 0; }); const clip = document.querySelector('.u-scroll').getBoundingClientRect().top;   /* the part of a tab one can see: a short screen hides its top edge behind the course bar */ return F1Fun.missions.filter(m => { F1Fun.toast(m); const t = document.querySelector('.fun-toast button').getBoundingClientRect(); return [...document.querySelectorAll('#u-seg a')].some(a => { const r = a.getBoundingClientRect(); return r.width && r.left < t.right && r.right > t.left && Math.max(r.top, clip) < t.bottom && r.bottom > t.top; }) || t.height < 40 || t.left < 0 || t.right > innerWidth; }).map(m => m.part); }); ok(!over.length, `8 at ${w}x${h} in ${at} no word covers a tab (${over.join(', ')})`); }
  ok(!p.errs.length, 'script error: ' + p.errs[0]); await p.context().close();
  /* 7: the opening and the missions, joined */
  p = await open(html); const lies = () => p.locator('.f1o').isVisible(), again = p.locator('.fun-again'); ok(!await again.count(), '7 a new visitor is not offered the opening "again"'); await p.locator('.fun-mi[data-m="0"]').evaluate(e => e.click()); await p.waitForTimeout(400); ok(await lies(), '7 the first mission begins with the opening');
  if (await lies()) { await p.click('.f1o .o-skip'); await p.click('.f1o .o-go'); await p.waitForTimeout(200); ok(!await lies() && await p.evaluate(() => document.body.dataset.route) === 'watch', '7 and leads to the Watch'); }
  await p.evaluate(() => { location.hash = ''; }); await p.waitForTimeout(200); if (await again.count()) { await again.evaluate(e => e.click()); await p.waitForTimeout(300); } ok(await lies(), '7 the home shows the opening again on request'); await p.context().close(); return { bad, n }; }

let pass = 0, fail = 0; const own = await judge(HTML); pass += own.n - own.bad.length; for (const m of own.bad) { fail++; console.log(`FAIL f1 at ${W}: ${m}`); }
const plants = [
  ['a faded skill loses its part', "|| s.last === 'faded'", '', /^2 a skill that has faded/],
  ['a part that is never drawn in metal', "k => M.findIndex(m => m.key === k)", "k => Math.max(0, M.findIndex(m => m.key === k && k !== 'design'))", /^[12] /],
  ['the wrong part for a skill', "'watch', part: 'compressor'", "'watch', part: 'turbine'", /^2 watch builds/],
  ['praise for another skill', "can: 'You can get any letter of a formula on its own.'", "can: 'You can find the angle at which the air meets a blade.'", /^2 f1\.solve is praised/],
  ['a mission that opens Practise only', 'if (!window.__practice || window.__practice.id !== m.key) s.click();', '', /^3 the mission/],
  ['a word that takes the focus', 'live.firstChild.onclick', 'live.firstChild.focus(); live.firstChild.onclick', /^4 a new part/],
  ['a word over the Watch\'s last picture', 'if (!busy()) return toast(m);', 'return toast(m);', /^4 in the Watch/],
  ['a first mission without the opening', "if (m.key === 'watch' && !earned().length", "if (m.key === 'never'", /^7 the first mission/],
  ['a button that shows no opening', 'return window.F1Open.play();', 'return;', /^7 the home shows/],
  ['a word over the tabs', '.fun-toast{position:fixed;z-index:var(--z-dialog);top:calc(3px', '.fun-toast{position:fixed;z-index:var(--z-dialog);top:calc(40px', /^8 at/],
  ['an engine that does not grow in Practise', 'if (p.dataset.k !== m.key + all)', 'if (!p.dataset.k)', /^8 and it grows/],
  ['the part\'s name on a line of its own', '.fun-now{position:absolute', '.fun-now{position:static', /^5 the question/]
];
await Promise.all([0, 1].map(async () => { while (plants.length) { const [what, a, z, says] = plants.shift(); if (HTML.split(a).length !== 2) { fail++; console.log(`FAIL planted: "${what}" finds its place ${HTML.split(a).length - 1} times`); continue; }
  const now = (await judge(HTML.replace(a, () => z), false)).bad.filter(m => !own.bad.includes(m)); if (now.some(m => says.test(m))) pass++; else { fail++; console.log(`FAIL planted: ${what} is not caught (${now.join('; ').slice(0, 200) || 'nothing said'})`); } } }));
await b.close(); console.log(`f1 missions: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
