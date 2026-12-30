// The built unit page, the "Stage" page (kit/DESIGN.md §13), in Chromium: every unit page in tools/pages.json "units".
//   node kit/lesson/test/stage-page.mjs [unit ...] [--part page|moves|picture|design]      (QA_VIEWPORT=390|1280, default 1280)
// Without --part every check runs, one after another. The gate starts the four parts as four programs, each in a slot of its own
// (STAGE_PARTS in units.mjs, read by tools/qa/lessons.mjs). No part needs another. A check that stands in no part fails, so the parts together are always the whole test:
//   page: the home, routes, the Watch, Practise, Do        moves: changes of part, clicks, the saved place, the notes, every end button
//   picture: the opening picture and its movement           design: the final design list, D1 to D13
// Run by the lessons gate (node tools/qa/qa.mjs lessons --unit <id> --viewport 390|1280) for each unit that has a page.
// Checks: nothing loads from the network; the course bar (Back to the module concept, the hub, the theme); home (one
// primary action, a row per part); the routes (#review #watch #practise #do, unknown -> home, a history entry each,
// the title, aria-current); the stage stays dark in the light theme; the Watch (caption on the stage, the voice loads,
// voice-off and reduced-motion states); the jet:complete hook; 44 px targets at 390.
import { chromium } from '../../../tools/qa/node_modules/playwright/index.mjs';
import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const reg = JSON.parse(readFileSync(ROOT + 'tools/pages.json', 'utf8'));
const { pick, STAGE_PARTS: NAMES } = await import('./units.mjs'), argv = process.argv.slice(2);
const at0 = argv.indexOf('--part'), only = at0 < 0 ? process.env.STAGE_ONLY || '' : argv.splice(at0, 2)[1] || '?';   // STAGE_ONLY=design: the older way to ask for that part
if (only && !NAMES.includes(only)) { console.log(`FAIL no part named ${only}: nothing was tested (${NAMES.join(', ')})`); process.exit(1); }
const want = argv;
const units = pick(want);
const W = process.env.QA_VIEWPORT || '1280', VP = { 390: { width: 390, height: 844 }, 1280: { width: 1280, height: 800 } }[W];
let fails = 0, passes = 0, now = ''; const ok = (c, m) => { if (!now) { fails++; console.log('FAIL this check stands in no part, so it would run in all or in none: ' + m); } else if (c) passes++; else { fails++; console.log('FAIL ' + m); } };
const PARTS = { review: 'Review', watch: 'Watch', practise: 'Practise', do: 'Do' };
const b = await chromium.launch();
/* runs its checks when the whole test or this part was asked for */
const part = async (name, run) => { if (!NAMES.includes(name)) throw Error(`no part named ${name}`); if (only && only !== name) return; now = name; await run(); now = ''; };

/* four wrong values for the answer box on screen (i: the step it is in, or none for the final box), from the problem's own right answer. Each is
   a plain miss: at least 5 % and three tolerances away from every right value of the problem and every named slip, and from the slips that any
   problem can have (a power of ten, 60, 2π, twice, the sign). A fixed list can hold the right answer: 13 stages. A formula box takes any number as wrong */
const WRONG = (P, i) => { const S = P.steps || [], s = S[i], v = s ? s.v : P.ans; if (typeof v !== 'number') return ['13', '700000', '0.001', '88'];
  const last = !s || +i === S.length - 1, tol = last ? P.tol || 0 : s.tol || .01 * Math.abs(v), named = [...S.map(x => x.v), P.ans, ...[...(P.traps || []), ...S.flatMap(x => x.traps || [])].map(t => t[0]), ...[1, 1000, 60, 2 * Math.PI, 2, 10].flatMap(k => [v * k, v / k])].filter(Number.isFinite), out = [];
  const off = (x, n, t) => Math.abs(Math.abs(x) - Math.abs(n)) > Math.max(3 * t, .05 * Math.abs(n), .05 * Math.abs(x)), far = x => named.every(n => off(x, n, tol)) && (typeof P.ans !== 'number' || off(x, P.ans, P.tol || 0)), base = v || Math.max(1, 10 * tol);
  /* 3 figures or more: 100 would get the free note about figures */
  for (let k = 0; k < 400 && out.length < 4; k++) { const x = +(base * (k % 2 ? 1.37 + .173 * k : .73 / (1 + .09 * k))).toPrecision(4), t = String(x); if (!/e/.test(t) && t.replace(/\D/g, '').replace(/^0+|0+$/g, '').length > 2 && far(x) && out.every(o => Math.abs(x - o) > .05 * Math.abs(o))) out.push(t); }
  return out; };

/* a unit whose readout is marked data-verdict="prediction" gives up the check that the readout flips at the answer. In its place its own test/unit-page.mjs must
   hold four checks and pass them, named so: ok(…, 'data-verdict refused: …'), accepted, readout more, readout less. The file is run here and its output read
   ("ok   data-verdict refused: …"): a name in the source alone proves nothing. It is stopped once all four are in. Returns what is missing or failed */
const FOUR = ['refused', 'accepted', 'readout more', 'readout less'], ranMarked = new Map();
const MARKED = u => { const f = u.out.replace(/units\/([^/]+)\.html$/, 'lessons/$1/test/unit-page.mjs');
  if (!ranMarked.has(f)) ranMarked.set(f, new Promise(res => { if (!existsSync(ROOT + f)) return res({ out: '', how: 'there is no such file' });
    let out = '', how = ''; const c = spawn(process.execPath, [ROOT + f], { cwd: ROOT }), t = setTimeout(() => { how = 'stopped after 8 minutes'; c.kill(); }, 480000), line = n => new RegExp(`^ok +data-verdict ${n}: `, 'm').test(out.slice(0, out.lastIndexOf('\n') + 1));
    c.stdout.on('data', d => { out += d; if (!how && FOUR.every(line)) { how = 'all four read'; c.kill(); } }); c.stderr.resume(); c.on('error', e => { how = e.message; }); c.on('close', code => { clearTimeout(t); res({ out, how: how || `it ended with exit code ${code}` }); }); }));
  return ranMarked.get(f).then(({ out, how }) => FOUR.flatMap(n => { const L = out.split('\n').filter(l => new RegExp(`^(ok|FAIL) +data-verdict ${n}: `).test(l)), bad = L.find(l => l.startsWith('FAIL'));
    return bad ? [`do: ${f}: ${bad.slice(0, 160)}`] : L.length ? [] : [`do: the readout is marked data-verdict="prediction", so ${f} needs a check that prints "ok   data-verdict ${n}: ..." (${how})`]; })); };

/* is the picture still? Null when it is, else what moved. For 3.5 s, every animation's clock, SMIL's, and the drawing itself (its markup) must not
   change at all, and two screenshots 1.6 s apart must be exactly equal. They are taken 1.9 s after the first look: Chrome draws paused dots
   again once, 1.0 to 1.3 s after the pause (m3-KCR-8), and nothing has moved then. A <canvas> is read by its own pixels, four times: on a phone the
   question sheet covers the picture, and a screenshot shows the sheet. One that cannot be read (CANVAS below) is "not checked", which is not still */
const STILL = async pg => { const shot = async () => (await pg.locator('#u-fig').screenshot()).toString('base64');
  const look = () => pg.evaluate(() => { const f = document.querySelector('#u-fig'); return { canvas: window.__canvas ? __canvas(f) : [...f.querySelectorAll('canvas')].map(() => ({ no: 'the page was not opened by open()' })), clocks: JSON.stringify([f.getAnimations({ subtree: true }).map(a => [a.playState, a.currentTime]), [...f.querySelectorAll('svg')].map(s => s.getCurrentTime() * !s.animationsPaused() * !!s.querySelector('animate,animateTransform,animateMotion,set'))]), drawing: f.outerHTML }; });
  const l0 = await look(); await pg.waitForTimeout(1900); const c = await shot(), m1 = await look(); await pg.waitForTimeout(700); const m2 = await look(); await pg.waitForTimeout(900); const again = c !== await shot(), l1 = await look(), looks = [l0, m1, m2, l1].map(l => l.canvas), no = looks.flat().find(q => q.no);
  return l0.clocks !== l1.clocks ? 'an animation clock runs' : l0.drawing !== l1.drawing ? 'the drawing changes' : looks.some(q => JSON.stringify(q.map(x => x.px)) !== JSON.stringify(looks[0].map(x => x.px))) ? 'the pixels of a canvas change' : again ? 'the pixels go on changing' : no ? `not checked: a canvas cannot be read (${no.no})` : null; };

/* put into every page before its own scripts: __canvas(root) reads the pixels of each canvas under root, or says why it cannot. A WebGL canvas is empty
   once it has been shown, unless it keeps its drawing, so here every one is asked to keep it. An empty picture from a canvas that gives nothing back
   (WebGPU, one handed to a worker, WebGL that did not keep its drawing) is "not checked"; a canvas nobody has drawn on is still */
const CANVAS = () => { const kind = new WeakMap(), P = HTMLCanvasElement.prototype, get = P.getContext, off = P.transferControlToOffscreen;
  P.getContext = function (t, o) { const gl = /webgl/.test(t), c = get.call(this, t, gl ? { ...o, preserveDrawingBuffer: true } : o); if (c) kind.set(this, gl ? (c.getContextAttributes() || {}).preserveDrawingBuffer ? 'read' : 'WebGL that does not keep its drawing' : /^(2d|bitmaprenderer)$/.test(t) ? 'read' : t); return c; };
  if (off) P.transferControlToOffscreen = function () { kind.set(this, 'handed to a worker'); return off.call(this); };
  window.__canvas = root => [...root.querySelectorAll('canvas')].map(c => { const k = kind.get(c); try { if (!c.width || !c.height) return { px: '' }; const t = document.createElement('canvas'); t.width = c.width; t.height = c.height; const x = get.call(t, '2d'); x.drawImage(c, 0, 0); const d = x.getImageData(0, 0, t.width, t.height).data;
    let h = 2166136261, any = 0; for (let i = 0; i < d.length; i++) { any |= d[i]; h = Math.imul(h ^ d[i], 16777619); } return !any && k && k !== 'read' ? { no: k } : { px: `${t.width}x${t.height} ${h >>> 0}` }; } catch (e) { return { no: e.name + ': ' + e.message.slice(0, 80) }; } }); };

async function open(u, hash = '', opts = {}) {
  const ctx = await b.newContext({ viewport: VP, reducedMotion: opts.rm ? 'reduce' : 'no-preference', hasTouch: !!opts.touch });
  await ctx.addInitScript(CANVAS); if (opts.init) await ctx.addInitScript(opts.init);
  const net = [];
  await ctx.route(/^(https?|wss?):/, r => { net.push(r.request().url()); r.abort(); });
  const pg = await ctx.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file://' + ROOT + u.out + hash); await pg.waitForTimeout(600);
  return { ctx, pg, errs, net };
}

/* the fan of an engine cut open from the side, measured on the screen for 40 frames. A blade (<use>, or a plain <line>) is taken at
   mid-height, at its front edge (left, where the air comes in) and its rear edge. n: blades drawn; least: the fewest in any frame that
   are visible with the rear edge at least 1 px higher; wrong: sightings with it at least 1 px lower; down, back: moves down and up the page.
   fault plants one first: 'slant' (each blade slanted the other way), 'up' (the fan runs backwards), 'none' (no blades) */
const blades = (pg, fault = '') => pg.evaluate(async fault => {
  const all = () => [...document.querySelectorAll('#u-fig .bl use, #u-fig .bl line')], frame = () => new Promise(requestAnimationFrame);
  if (fault === 'none') all().forEach(e => e.remove());
  if (fault === 'slant') all().forEach(e => { if (e.tagName === 'line') { const y = e.getAttribute('y1'); e.setAttribute('y1', e.getAttribute('y2')); e.setAttribute('y2', y); } else for (const k of ['--a', '--c']) e.style.setProperty(k, -parseFloat(e.style.getPropertyValue(k)) + 'deg'); });
  if (fault === 'up') { const g = document.querySelector('#u-fig .bl'); if (g) document.querySelector('#u-fig').getAnimations({ subtree: true }).filter(a => a.effect.target.contains(g) || g.contains(a.effect.target)).forEach(a => { a.playbackRate = -1; }); }
  await frame(); await frame();
  const L = all(), ends = L.map(e => { if (e.tagName === 'line') return ['1', '2'].map(k => [e['x' + k].baseVal.value, e['y' + k].baseVal.value]); const b = e.getBBox(); return [[b.x, b.y + b.height / 2], [b.x + b.width, b.y + b.height / 2]]; });
  const seen = e => { let o = 1; for (let p = e; p && p.nodeType === 1; p = p.parentElement) o *= +getComputedStyle(p).opacity; return o >= .5; };
  const r = { n: L.length, least: L.length, wrong: 0, down: 0, back: 0 }; let was = null;
  for (let i = 0; i < 40; i++) {
    const now = L.map((e, j) => { const m = e.getScreenCTM(), [f, k] = ends[j].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]).sort((a, b) => a[0] - b[0]); return { rise: f[1] - k[1], y: (f[1] + k[1]) / 2, seen: seen(e) }; });
    r.least = Math.min(r.least, now.filter(q => q.seen && q.rise >= 1).length); r.wrong += now.filter(q => q.seen && q.rise <= -1).length;
    if (was) now.forEach((q, j) => { const d = q.y - was[j].y; if (q.seen && was[j].seen && Math.abs(d) > .01) d > 0 ? r.down++ : r.back++; });
    was = now; await frame(); }
  return r; }, fault);
/* does the opening picture hold the kit's engine cut open (JetPics.engineCut, kit/lesson/pics.js)? Known by its own set of gradients, not by its blades: an
   engine that has lost them must fail, not be skipped */
const ENGINE = () => [...document.querySelectorAll('#u-fig svg')].some(s => { const ids = new Set([...s.querySelectorAll('linearGradient[id], radialGradient[id]')].map(e => e.id)); return [...ids].some(i => i.endsWith('hb') && ['nt', 'nb', 'ct', 'cb', 'wl', 'bl'].every(k => ids.has(i.slice(0, -2) + k))); });
const bladesRight = r => r.n > 0 && r.least >= 5 && r.wrong === 0 && r.down > 3 * r.back;

/* where the picture's looping parts stand when their loops are off (reduced motion, and any part of the page without the animation): each
   part's own style must place and colour it somewhere on its own loop. c2's heat streaks were placed only by their keyframes, so with
   reduced motion they all lay in the picture's corner, black. Returns the number of looping parts and the ones that rest off their loop.
   fault: true plants such a streak first */
const resting = (pg, fault = false) => pg.evaluate(fault => {
  const svg = [...document.querySelectorAll('#u-stage svg, body > svg')].find(e => e.getClientRects().length), N = 24;
  if (fault) { const c = document.createElementNS(svg.namespaceURI, 'circle'); c.setAttribute('r', 4); svg.append(c); c.animate([{ transform: 'translate(90px,60px)', fill: 'rgb(255,160,0)' }, { transform: 'translate(180px,90px)', fill: 'rgb(255,60,0)' }], { duration: 1000, iterations: Infinity }); }
  const A = svg.getAnimations({ subtree: true }).filter(a => a.effect.getTiming().iterations === Infinity && !a.effect.pseudoElement), els = [...new Set(A.map(a => a.effect.target))].filter(e => e.getBBox && e.getClientRects().length);
  const nums = v => (v.match(/-?[\d.]+(?:e-?\d+)?/g) || []).map(Number);
  /* a part's corners in its parent's units, its opacity, and its colours */
  const pose = e => { const b = e.getBBox(), m = e.parentNode.getScreenCTM().inverse().multiply(e.getScreenCTM()), c = getComputedStyle(e);
    return { place: [[0, 0], [1, 0], [0, 1], [1, 1]].flatMap(([i, j]) => { const x = b.x + i * b.width, y = b.y + j * b.height; return [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]; }), opacity: [+c.opacity], fill: nums(c.fill), stroke: nums(c.stroke) }; };
  A.forEach(a => a.pause());
  const loop = Array.from({ length: N }, (_, i) => { A.forEach(a => { const t = a.effect.getComputedTiming(); a.currentTime = t.delay + t.duration * (Math.max(0, Math.ceil(-t.delay / t.duration)) + (i + .5) / N * (/alternate/.test(t.direction) ? 2 : 1)); }); return els.map(pose); });
  A.forEach(a => a.cancel());
  const slack = { place: 3, opacity: .1, fill: 3, stroke: 3 }, off = [];
  els.forEach((e, j) => { const r = pose(e), bad = Object.keys(slack).filter(k => r[k].some((v, i) => { const L = loop.map(f => f[j][k][i]).filter(x => x !== undefined); return !L.length || v < Math.min(...L) - slack[k] || v > Math.max(...L) + slack[k]; })); if (bad.length) off.push(`${e.tagName}.${e.getAttribute('class') || ''}: ${bad.map(k => `${k} ${r[k].map(v => Math.round(v * 10) / 10)}`).join('; ')}`); });
  return { parts: els.length, off }; }, fault);

/* lines without a stroke: a <line>, a <polyline>, or an unfilled path, circle or ellipse that is on the picture but draws nothing, because
   the style it relied on is gone (m1's closing picture lost its leader line so). An empty <rect> is a picture's frame. Returns how many
   lines there are and the bare ones. fault: true plants one first */
const bareLines = (pg, fault = false) => pg.evaluate(fault => {
  const svg = [...document.querySelectorAll('#u-stage svg')].find(e => e.getClientRects().length); if (!svg) return { lines: 0, bare: [] };
  if (fault) { const l = document.createElementNS(svg.namespaceURI, 'line'); for (const [k, v] of Object.entries({ x1: 10, y1: 10, x2: 60, y2: 40, class: 'planted' })) l.setAttribute(k, v); svg.append(l); }
  const L = [...svg.querySelectorAll('line, polyline, path, circle, ellipse')].filter(e => !e.closest('defs, clipPath, mask, marker, pattern, symbol') && e.getClientRects().length && (/^(line|polyline)$/.test(e.tagName) || getComputedStyle(e).fill === 'none'));
  return { lines: L.length, bare: L.filter(e => { const c = getComputedStyle(e); return c.stroke === 'none' || !parseFloat(c.strokeWidth); }).map(e => `${e.tagName}.${e.getAttribute('class') || ''}`) }; }, fault);

for (const u of units) {
  const id = u.unit, tag = `${id} @${W}:`;
  /* ---- home ---- */
  let { ctx, pg, errs, net } = await open(u, '#theme=light');
  const J = await pg.evaluate(() => window.JET_UNIT);
  const parts = await pg.evaluate(() => JetUnit.parts());
  const asks = await pg.evaluate(() => LESSON.steps.map((s, i) => s.ask && { i, ans: s.ask.ans, v: s.ask.expr ?? s.ask.num, done: !!s.eqDone }).filter(Boolean));
  const answer = async a => { if (a.ans !== undefined) await pg.locator('.ask .choices button').nth(a.ans).click(); else { await pg.fill('#numIn', String(a.v)); await pg.keyboard.press('Enter'); } await pg.locator('[data-lesson-root] .ask .go').waitFor({ state: 'visible' }); await pg.waitForTimeout(600); };
  /* what this unit has: a check that does not apply is named with its reason, never passed over in silence */
  const skip = (what, why) => console.log(`NOTE ${tag} skipped: ${what} (${why})`);
  const recorded = existsSync(ROOT + u.src + '/voice.js');   // read from the unit's folder, so a page built without its voice fails
  /* a form with more than one box (m2: stages and radius): the last one is the slider's own, the others take the middle of the model's other choices */
  const fillAll = async (form, v) => { const B = pg.locator(form + ' input'), n = await B.count(); if (n > 1) { const g = pg.locator('#do .stg button'), m = Math.ceil(await g.count() / 2) || 1; for (let k = 0; k < n - 1; k++) await B.nth(k).fill(String(fillAll.other || m)); } await B.nth(n - 1).fill(String(v)); return B.nth(n - 1); };
  /* a prediction by choice instead of a number (.predict .choices, m4): one is taken, the middle one unless told. False where the task has a box to type in */
  const PICK = '#do .predict .choices button', pick = async at => { const n = await pg.locator(PICK).count(); if (n) { await pg.locator(PICK).nth(at == null ? n >> 1 : at < 0 ? n + at : at).click(); await pg.waitForTimeout(250); } return n > 0; };
  /* hand steps between Do's prediction and its live model (.hand: numbers and verdicts, one after another). Each number is missed twice,
     then the step's own "Show me this step" gives the result to type, with its minus (− or -; between two numbers it subtracts and is no sign); a verdict is tried choice by choice. Returns [steps done, model open?] */
  const HAND = '#do .hand form:has(input:not(:disabled)):visible', VERDICT = '#do .hand .choices button:not([aria-disabled="true"]):visible';
  const hands = async () => { let n = 0; const open = async () => await pg.locator('#do form.final input').last().isVisible() && !await pg.locator(HAND).count() && !await pg.locator(VERDICT).count() && !await pg.locator('#do .hand .choices:not(:has([aria-pressed="true"]))').count();   // a verdict that refused every choice is not answered; a unit may show its final box from the start (t2), so the box alone does not end the hand steps
    for (; n < 12 && !await open(); n++) { const f = pg.locator(HAND).first();
      if (await f.count()) { const inp = f.locator('input'); for (let k = 0; k < 2; k++) { await inp.fill('0.0123'); await inp.press('Enter'); await pg.waitForTimeout(80); } const b = pg.locator('#do .hand .show:visible'); if (!await b.count()) return [n, false, 'no "Show me this step" after two misses']; await b.first().click();
        const v = await pg.evaluate(() => { const t = [...document.querySelectorAll('#do .hand .fbs')].filter(e => e.offsetParent && e.textContent.trim()).pop().textContent.replace(/Type the result.*$/, ''), m = t.replace(/(\d),(?=\d{3})/g, '$1').match(/(?:(?<=(?:^|[=≈(×÷·:])\s*)[-−–])?\d+(?:\.\d+)?/g); return m && m.pop().replace(/^[−–]/, '-'); }); if (!v) return [n, false, 'the worked step ends in no number'];
        const was = await pg.locator('#do .hand > *').count();
        if (v[0] === '-') { await inp.fill(v.slice(1)); await inp.press('Enter'); await pg.waitForTimeout(120); if (await open() || await pg.locator('#do .hand > *').count() !== was) return [n, false, `${v.slice(1)} is taken for ${v}`]; }   // without its minus it is another number
        await inp.fill(v); await inp.press('Enter'); await pg.waitForTimeout(120); if (!await open() && await pg.locator('#do .hand > *').count() === was) return [n, false, `the worked step's own result, ${v}, is not taken`]; }
      else if (await pg.locator(VERDICT).count()) { for (let k = 0; k < 6; k++) { const left = pg.locator(VERDICT), was = await pg.locator('#do .hand > *').count(); if (!await left.count()) break; await left.first().click(); await pg.waitForTimeout(120); if (await open() || await pg.locator('#do .hand > *').count() > was) break; } }
      else return [n, await open(), 'no step to answer']; }
    return [n, await open(), '']; };
  /* a proof by hand after the final answer (.proof: numbers, one after another). Every step: a wrong number is refused twice, the step's own "Show me this step" gives the result, that result is
     taken, and only then does the next step come, or the reason after the last. Returns what is wrong, or ''. planted, on the first step: a step that takes any number, and one that shows no way out */
  const PROOF = '#do .proof form:has(input:not(:disabled)):visible';
  const prove = async () => { const f = pg.locator(PROOF), inp = f.first().locator('input'), locked = () => pg.locator('#do .proof form:has(input:disabled)').count(), was = await locked(), ahead = () => pg.locator('#do .whyq *, #do .endcard').count();
    if (await f.count() !== 1) return `${await f.count()} steps are open at once`; if (await ahead()) return 'the reason is there before the proof is done';
    for (let k = 0; k < 2; k++) { await inp.fill('0.0123'); await inp.press('Enter'); await pg.waitForTimeout(80); if (await locked() !== was || await ahead()) return 'a wrong number, 0.0123, is taken'; }
    const b = pg.locator('#do .proof .show:visible'); if (await b.count() !== 1) return 'no "Show me this step" after two misses'; await b.click();
    const v = await pg.evaluate(() => { const t = [...document.querySelectorAll('#do .proof .fbs')].filter(e => e.offsetParent && e.textContent.trim()).pop().textContent.replace(/Type the result.*$/, ''), m = t.replace(/(\d),(?=\d{3})/g, '$1').match(/(?:(?<=(?:^|[=≈(×÷·:])\s*)[-−–])?\d+(?:\.\d+)?/g); return m && m.pop().replace(/^[−–]/, '-'); }); if (!v) return 'the worked step ends in no number';
    await inp.fill(v); await inp.press('Enter'); await pg.waitForTimeout(150); return await locked() === was + 1 ? '' : `the worked step's own result, ${v}, is not taken`; };
  const proven = async () => { let n = 0;
    await pg.evaluate(() => { window.__any = e => { if (e.target.closest('.proof')) e.target.querySelectorAll('input').forEach(i => { i.disabled = true; }); }; addEventListener('submit', __any, true); }); const any = await prove();
    await pg.evaluate(() => { removeEventListener('submit', __any, true); document.querySelectorAll('#do .proof input').forEach(i => { i.disabled = false; }); const s = document.createElement('style'); s.id = 'planted-show'; s.textContent = '#do .proof .show { display: none !important; }'; document.head.append(s); }); const none = await prove(); await pg.evaluate(() => document.getElementById('planted-show').remove());
    ok(/0\.0123, is taken/.test(any) && /no "Show me/.test(none), `${tag} planted: a proof step that takes any number, and one without a way out, are caught (${any} | ${none})`);
    for (; await pg.locator(PROOF).count(); n++) { if (n > 7) return 'it does not end'; const why = await prove(); if (why) return `step ${n + 1}: ${why}`; }
    const all = await pg.locator('#do .proof form').count(); if (!n || all !== n) return `${n} of ${all} steps were done`; return await pg.locator('#do .whyq').isVisible() || await pg.locator('#do .endcard').count() ? '' : `after ${n} steps nothing follows`; };
  const design = async () => {
  /* ---- the final design list (D1 to D13) ---- */
  const stageNow = () => pg.evaluate(() => { const eq = document.querySelector('#eq'), svg = [...document.querySelectorAll('#u-ws .pic svg')].find(e => e.getClientRects().length), vis = e => { for (let p = e; p && p.nodeType === 1; p = p.parentElement) { const c = getComputedStyle(p); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity < .05) return false; } return true; };
    return { board: eq ? eq.textContent : '', aria: eq ? eq.getAttribute('aria-label') || '' : '', q1: svg ? [...svg.querySelectorAll('.q1')].filter(vis).length : 0, there: svg ? [...svg.querySelectorAll('.q1')].filter(e => [e, ...e.querySelectorAll('text')].some(x => x.checkVisibility({ visibilityProperty: true }))).length : 0, says: svg ? [...svg.querySelectorAll('.q1 text, text.q1')].map(e => e.textContent.trim()).filter((t, i, A) => /\d/.test(t) && ![...svg.querySelectorAll('text')].some(e => !e.closest('.q1') && e.textContent.trim() === t)) : [],   /* a word the picture also shows elsewhere (a scale's ends) gives nothing away */
      q1all: svg ? svg.querySelectorAll('.q1').length : 0, q0: svg ? [...svg.querySelectorAll('.q0')].filter(vis).length : 0 }; });
  /* D1: an asking board and picture hold back the answer, give it once right, still after going back, and not after a reload */
  { ({ ctx, pg, errs } = await open(u, '#watch', { rm: true })); const bad = []; let seenN = 0, told = 0, boards = 0; const cdp = await ctx.newCDPSession(pg);
    const spoken = async () => (await cdp.send('Accessibility.getFullAXTree')).nodes.filter(n => !n.ignored && n.name && n.name.value).map(n => n.name.value);
    for (const a of asks) { await pg.evaluate(i => { __lesson.pause(); __lesson.go(i); }, a.i); await pg.waitForTimeout(450); const before = await stageNow(); if (before.q1 || before.there) bad.push(`${a.i + 1}: the picture shows its answer first`); if (before.says.length) { const tree = await spoken(); told++; for (const w of before.says) { const n = tree.find(x => x.includes(w)); if (n) bad.push(`${a.i + 1}: a screen reader is given "${w}" before the answer ("${n.slice(0, 80)}")`); } } if (!/\?/.test(before.board + before.aria) && !before.q1all && !a.done) continue; seenN++;
      await answer(a); await pg.waitForTimeout(500); const after = await stageNow(); if (/\?/.test(after.board) || /\?/.test(after.aria) || after.q0 || before.q1all && !after.q1) bad.push(`${a.i + 1}: still asks after the right answer (${JSON.stringify(after)})`);
      if (a.done) { boards++; const want = await pg.evaluate(i => { const side = r => { const out = [], take = x => { if (typeof x === 'string') { const f = x.split('|'); if (f.length > 1) out.push(f[1]); else if (/^[=+−×÷()]$/.test(x)) out.push(x); } else if (x && typeof x === 'object') Object.values(x).forEach(take); }; take(r); return out.join(''); }; return LESSON.steps[i].eqDone.map(side).join('='); }, a.i)   /* the player sets an = between a board's sides */, flat = t => t.normalize('NFKD').replace(/[\p{M}\s]/gu, '');   /* the board sets ṁ₁₉ as an m with a dot and a <sub> */ /* eqDone may hold <sup> and <sub>, which the player draws: the learner reads their text */ if (flat(after.board) !== flat(want.replace(/<\/?(sup|sub)>/g, ''))) bad.push(`${a.i + 1}: the board is "${after.board}", not its eqDone "${want}"`); }
      await pg.evaluate(i => __lesson.go(i - 1), a.i); await pg.waitForTimeout(250); await pg.evaluate(i => __lesson.go(i), a.i); await pg.waitForTimeout(400); const back = await stageNow(); if (back.board !== after.board || back.aria !== after.aria || back.q1 !== after.q1) bad.push(`${a.i + 1}: the answer is gone after going back (${JSON.stringify([after, back])})`);
      if (seenN === 1) { await pg.reload(); await pg.waitForTimeout(500); await pg.evaluate(i => __lesson.go(i), a.i); await pg.waitForTimeout(400); const re = await stageNow(); if (re.q1 || re.board !== before.board && re.board !== after.board) bad.push(`${a.i + 1}: after a reload the stage does not match the question (${re.board})`); } }
    ok(seenN && !bad.length, `${tag} D1: the stage resolves after a right answer, never before, on screen or in the accessibility tree (${seenN} asking steps, ${told} with an answer in the picture, ${boards} with an answered board${bad.length ? '; ' + bad.join('; ') : ''})`); await ctx.close(); }
  /* D2: a phone's own drawing (picNarrow), captions on: no label on another label, an arrow, a blade, the dots or the gauge, none left out */
  if (W >= 600) skip('D2, D10', 'they are about a phone'); else { ({ ctx, pg, errs } = await open(u, '#watch', { rm: true })); const N = await pg.evaluate(() => LESSON.steps.map((s, i) => s.picNarrow ? i : -1).filter(i => i >= 0)), hits = [];
    if (N.length) await pg.evaluate(() => { const c = document.querySelector('#cc'); if (c && !c.checked && !c.disabled) document.querySelector('#u-cc').click(); });
    if (id === 'm1') ok(N.map(i => i + 1).join() === '1,8,9,10,11,12', `${tag} D2: steps 1 and 8 to 12, and no others, have a phone drawing (${N.map(i => i + 1)})`);
    for (const i of N) { await pg.evaluate(i => __lesson.go(i), i); await pg.waitForTimeout(1300);
      hits.push(...await pg.evaluate(n => { const s = [...document.querySelectorAll('#u-ws .pic svg')].find(e => e.getClientRects().length), vis = e => { for (let p = e; p && p !== s.parentElement; p = p.parentElement) { const c = getComputedStyle(p); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity < .1) return false; } return true; }, out = [];
        const T = [...s.querySelectorAll('text')].filter(t => !t.closest('defs') && t.textContent.trim() && vis(t)).map(t => { const r = t.getBoundingClientRect(), p = r.height * .2; return { w: t.textContent, l: r.left, r: r.right, t: r.top + p, b: r.bottom - p }; });
        s.querySelectorAll('.u-off').forEach(e => out.push(`${n}: "${e.textContent}" left out`)); T.forEach((a, i) => T.slice(i + 1).forEach(b => { if (Math.min(a.r, b.r) - Math.max(a.l, b.l) > 0 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 0) out.push(`${n}: "${a.w}" on "${b.w}"`); }));
        for (const e of s.querySelectorAll('line,path,circle')) { if (e.closest('defs,marker,pattern,clipPath') || !vis(e) || e.matches('.ax,.lead')) continue; const c = getComputedStyle(e); if (c.stroke === 'none' && c.fill === 'none') continue; const L = e.getTotalLength(), m = e.getScreenCTM(); for (let k = 0; k <= 60; k++) { const p = e.getPointAtLength(L * k / 60), x = m.a * p.x + m.c * p.y + m.e, y = m.b * p.x + m.d * p.y + m.f, h = T.find(t => x > t.l && x < t.r && y > t.t && y < t.b); if (h) { out.push(`${n}: "${h.w}" on ${e.dataset.k || e.getAttribute('class')}`); break; } } }
        for (const e of s.querySelectorAll('rect[fill^="url(#cd"]')) { if (!vis(e)) continue; const r = e.getBoundingClientRect(), h = T.find(t => Math.min(t.r, r.right) - Math.max(t.l, r.left) > 1 && Math.min(t.b, r.bottom) - Math.max(t.t, r.top) > 1); if (h) out.push(`${n}: "${h.w}" on the dots`); } return out; }, i + 1)); }
    if (!N.length) skip('D2', 'no step has a drawing of its own for a phone'); else ok(!hits.length, `${tag} D2: every label of the phone drawings is clear (${hits.join('; ')})`); await ctx.close(); }
  /* a message under its answer box on the sheet: [whole, or at least two lines where box and message do not both fit; what was measured] */
  const msgSeen = (box, sel) => pg.evaluate(([b, q]) => { const S = document.querySelector('#u-scroll').getBoundingClientRect(), lo = S.top + document.querySelector('#u-seg').offsetHeight, f = [...document.querySelectorAll(q)].find(e => e.offsetParent && e.textContent.trim()), i = document.querySelector(b); if (!f || !i) return [false, 'no message']; const r = f.getBoundingClientRect(), t = i.getBoundingClientRect(), c = getComputedStyle(f), lh = parseFloat(c.lineHeight) || 22, seen = Math.min(r.bottom, S.bottom) - Math.max(r.top, lo), fits = r.bottom - Math.min(t.top, r.top) <= S.bottom - lo - 28;
    const hit = document.elementFromPoint(r.left + r.width / 2, Math.max(r.top, lo) + parseFloat(c.paddingTop) + lh / 2); return [(fits ? seen >= r.height - 1 : seen >= 2 * lh + parseFloat(c.paddingTop)) && !!hit && f.contains(hit), `${Math.round(seen)} of ${Math.round(r.height)} px seen`]; }, [box, sel]);
  /* D3, D4, D6: two misses, then the solution, with the scratch pad and the calculator open */
  ({ ctx, pg, errs } = await open(u, '#practise', { rm: true })); await pg.waitForTimeout(300);
  { const h = '.u-part[data-part="practise"] ', inp = pg.locator(h + '.item form:has(input:not(:disabled)) input').first(), away = [];
    const at = () => pg.evaluate(() => { const S = document.querySelector('#u-scroll').getBoundingClientRect(), top = S.top + document.querySelector('#u-seg').offsetHeight, vis = e => e.offsetParent, it = document.querySelector('.u-part[data-part="practise"] .item'), i = it.querySelector('form input:not(:disabled)'), f = [...it.querySelectorAll('.fb')].find(vis); return { i: i && i.getBoundingClientRect().top - top, ib: i && S.bottom - i.getBoundingClientRect().bottom, f: f && f.getBoundingClientRect().top - top }; });
    const wrong = await inp.evaluate((e, f) => { const li = e.closest('li'); return eval(f)(window.__practice.P, li && li.dataset.i); }, String(WRONG)); let missed = 0;
    /* a question for a whole number answers 6.57 with a free note, never a miss (practice.js, WHOLE): the same wrong values, rounded, and never the answer */
    { const w = await inp.evaluate(e => { const li = e.closest('li'), P = window.__practice.P, s = li && P.steps[+li.dataset.i]; return (s ? s.whole || P.whole && +li.dataset.i === P.steps.length - 1 : P.whole) ? Math.round(s ? s.v : P.ans) : null; }); if (w !== null) wrong.splice(0, wrong.length, ...new Set(wrong.map(v => Math.round(+v)).filter(v => v !== w).map(String))); }
    for (const v of wrong) { if (await pg.locator(h + '[data-t=sol]').isVisible()) break; await inp.fill(v); await inp.press('Enter'); await pg.waitForTimeout(450); missed++; const r = await at(); if (!(r.i >= -1 && r.ib >= -1)) away.push(JSON.stringify(r)); const m = await msgSeen(h + '.item form input:not(:disabled)', h + '.item .fb'); if (!m[0]) away.push(`"${v}": the message is not in view (${m[1]})`); }
    ok(missed === 2 && await pg.locator(h + '[data-t=sol]').isVisible(), `${tag} D3: two wrong answers bring the worked solution (${missed} of ${wrong} typed)`);
    ok(!away.length, `${tag} D6: a miss keeps the answer box and its message on screen, below the tabs (${away})`);
    for (const t of ['pad', 'calc']) { const e = pg.locator(`${h}[data-t=${t}]`); if (await e.count() && await e.first().isVisible()) await e.first().click(); }
    await pg.click(h + '[data-t=sol]'); await pg.waitForTimeout(400);
    const o = await pg.evaluate(() => { const it = document.querySelector('.u-part[data-part="practise"] .item'), vis = e => e && e.offsetParent, f = [...it.querySelectorAll(':scope > .fb')].find(vis), n = f && f.nextElementSibling; return { next: n && n.className, gap: n && Math.round(n.getBoundingClientRect().top - f.getBoundingClientRect().bottom), filled: [...it.querySelectorAll('.btn.primary')].filter(e => vis(e) && !e.disabled).length }; });
    ok(/solution/.test(o.next || '') && o.gap < 40, `${tag} D3: the worked solution comes directly under "Worked solution below." (${JSON.stringify(o)})`); ok(o.filled === 1, `${tag} D4: one filled button after a worked solution (${o.filled})`); }
  await ctx.close();
  /* D6 in the Watch: a miss, a second miss and a note leave the answer box on screen, under the tabs */
  { ({ ctx, pg, errs } = await open(u, '#watch', { rm: true })); const away = []; let n = 0;
    for (const a of asks.filter(a => a.ans === undefined)) { await pg.evaluate(i => __lesson.go(i), a.i); await pg.waitForTimeout(300); n++;
      for (const v of typeof a.v === 'string' ? ['q+1', '1', '2'] : ['', '123456', '0.0123']) { if (!await pg.isEnabled('#numIn')) break; await pg.fill('#numIn', v); await pg.press('#numIn', 'Enter'); await pg.waitForTimeout(500);
        const r = await pg.evaluate(() => { const S = document.querySelector('#u-scroll').getBoundingClientRect(), t = S.top + document.querySelector('#u-seg').offsetHeight, i = document.querySelector('#numIn').getBoundingClientRect(); return [Math.round(i.top - t), Math.round(S.bottom - i.bottom)]; }); if (r[0] < -1 || r[1] < -1) away.push(`step ${a.i + 1} "${v}": ${r}`); const m = await msgSeen('#numIn', '[data-lesson-root] .ask .fb'); if (!m[0]) away.push(`step ${a.i + 1} "${v}": the message is not in view (${m[1]})`); } }
    ok(!away.length, `${tag} D6: in the Watch a miss keeps the answer box and its message on screen (${n} questions; ${away.join('; ')})`); await ctx.close(); }
  /* D11: a skill just mastered offers the next one by name, and the design task */
  { const J2 = J.skills, first = J2[0]; ({ ctx, pg, errs } = await open(u, '#practise', { rm: true, init: `try { if (!localStorage.getItem('jet-course-skills')) localStorage.setItem('jet-course-skills', JSON.stringify({ v: 1, skills: { ${JSON.stringify(first)}: { stage: 2, streak: 2, right: 2, tries: 2, counted: 2, clean: 2, mastered: false, seen: [] } }, done: {} })) } catch (e) {}` }));
    const h = '.u-part[data-part="practise"] '; let got = null; { const s = pg.locator(h + '.mount > button'); if (await s.count() && await s.first().isVisible()) await s.first().click(); await pg.waitForTimeout(300); }
    await pg.evaluate(i => { const k = new Set(); for (let n = 0; n < 300; n++) k.add(JetSkills[i].gen(Math.random, { solo: true }).kind); JetPractice.skill(i).cleanK = [...k].filter(Boolean); }, first);   // every type done clean already: the next clean answer masters it
    for (let k = 0; k < 14 && !got; k++) { const P = await pg.evaluate(() => ({ v: String(__practice.P.expr ?? __practice.P.ans), judge: [].concat(__practice.P.judge || []).map(q => q.ans) })); const f = pg.locator(h + 'form.final input:not(:disabled)'); if (!await f.count()) break; await f.fill(P.v); await f.press('Enter'); await pg.waitForTimeout(80);
      for (const [n, j] of P.judge.entries()) await pg.locator(`${h}.jq[data-n="${n}"] button`).nth(j).click(); await pg.waitForTimeout(80);
      if (await pg.evaluate(i => (JetPractice.skill(i) || {}).mastered, first)) { await pg.waitForTimeout(500); got = await pg.evaluate(() => { const it = document.querySelector('.u-part[data-part="practise"] .item'), g = it.querySelector(':scope > .go'), s = it.querySelector('.skipdo'); const S = document.querySelector('#u-scroll').getBoundingClientRect(), lo = S.top + document.querySelector('#u-seg').offsetHeight, inV = e => { if (!e) return false; const r = e.getBoundingClientRect(), k = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return r.top >= lo && r.bottom <= S.bottom + 1 && e.contains(k); }; return [g.textContent, s && s.textContent, s && s.getAttribute('href'), inV(g), inV(s)]; }); } else await pg.click(h + '.item > .go'); }
    ok(got && /^Next skill: \S/.test(got[0]) && got[1] === 'Skip to the design task' && got[2] === '#do', `${tag} D11: a mastered skill offers the next one and the design task (${JSON.stringify(got)})`); ok(got && got[3] && got[4], `${tag} D11: both buttons are in view (${got && got.slice(3)})`); await ctx.close(); }
  /* N1: every arrowhead, gradient and clip a shown picture uses is drawn. url(#id) takes the first such id in the page, and one inside a
     hidden picture draws nothing. From the home by a click, step by step, against the page opened at #watch; then every other part and the home again */
  { const marks = () => pg.evaluate(() => { const out = [], lost = []; for (const s of document.querySelectorAll('svg')) { if (!s.getClientRects().length || s.parentElement.closest('svg')) continue; for (const e of [s, ...s.querySelectorAll('*')]) { if (e.closest('defs')) continue; const c = getComputedStyle(e); for (const k of ['markerStart', 'markerMid', 'markerEnd', 'fill', 'stroke', 'clipPath', 'mask', 'filter']) { const m = /url\("?#([^")]+)"?\)/.exec(c[k] || ''); if (!m) continue; const t = document.getElementById(m[1]), o = t && t.ownerSVGElement; if (s.closest('#u-stage')) out.push(k + ' ' + m[1].replace(/^fig-/, '')); if (!o || !o.getClientRects().length) lost.push(`${k} #${m[1]}`); } } } return { out: out.join(), lost: [...new Set(lost)] }; });
    const walk = async () => { const all = [], n = await pg.evaluate(() => LESSON.steps.length); for (let i = 0; i < n; i++) { await pg.evaluate(i => __lesson.go(i), i); await pg.waitForTimeout(90); all.push(await marks()); } return all; };
    ({ ctx, pg, errs } = await open(u, '#watch', { rm: true })); const direct = await walk(); await ctx.close();
    ({ ctx, pg, errs } = await open(u, '', { rm: true })); const bad = [], h0 = await marks(); if (h0.lost.length) bad.push(`home: ${h0.lost}`); await pg.click('.u-prow[href="#watch"]'); await pg.waitForTimeout(400); const from = await walk(); let used = 0;
    from.forEach((m, i) => { used += m.out ? m.out.split(',').length : 0; if (m.lost.length) bad.push(`step ${i + 1}: ${m.lost}`); if (m.out !== direct[i].out) bad.push(`step ${i + 1}: not what #watch shows when opened directly`); });
    for (const r of parts.filter(p => p !== 'watch').concat('')) { await pg.evaluate(h => { location.hash = h; }, r); await pg.waitForTimeout(400); const m = await marks(); if (m.lost.length) bad.push(`${r || 'home again'}: ${m.lost}`); }
    ok(used && !bad.length, `${tag} N1: every arrowhead, gradient and clip is drawn after a visit to the home (${used} uses in ${from.length} steps${bad.length ? '; ' + bad.slice(0, 6).join('; ') : ''})`); await ctx.close(); }
  /* D10: back on an answered question on a phone, Continue covers nothing */
  if (W < 600 && asks.length) { ({ ctx, pg, errs } = await open(u, '#watch', { rm: true })); const a = asks[0]; await pg.evaluate(i => __lesson.go(i), a.i); await pg.waitForTimeout(400); await answer(a);
    { await pg.click('#next'); await pg.waitForTimeout(250); await pg.click('#prev'); await pg.waitForTimeout(350); const pos = await pg.evaluate(() => { const g = document.querySelector('[data-lesson-root] .ask > .go'), f = document.querySelector('[data-lesson-root] .ask .fb'); return [getComputedStyle(g).position, Math.round(g.getBoundingClientRect().top - f.getBoundingClientRect().bottom)]; }); ok(pos[0] === 'static' && pos[1] >= 0, `${tag} D10: back on an answered question, Continue comes after the explanation (${pos})`); }
    await ctx.close(); }
  /* D12, D13, D8: the design task */
  if (parts.includes('do')) { ({ ctx, pg, errs } = await open(u, '#do', { rm: true })); await pg.waitForTimeout(300); const h = '.u-part[data-part="do"] ', R = await pg.evaluate(() => { const g = document.querySelector('#do input[type=range]'); return [+g.min, +g.max, +g.value]; });
    const early = await pg.evaluate(() => { const s = document.querySelector('.u-fig svg, #u-fig svg'); return s ? [...s.querySelectorAll('text')].map(e => e.textContent).join(' ') : ''; }); const early0 = await pg.evaluate(() => { const s = document.querySelector('.u-fig svg, #u-fig svg'); return s ? s.getAttribute('aria-label') || '' : ''; });
    if (await pick()) { const st = () => pg.locator(PICK).evaluateAll(B => B.map(b => { const c = getComputedStyle(b); return [b.getAttribute('aria-disabled'), b.getAttribute('aria-pressed'), b.tabIndex, c.borderTopStyle, c.cursor]; })), a = await st(); await pg.locator(PICK).first().click({ force: true }); const z = await st();
      ok(a.every(b => b[0] === 'true') && a.filter(b => b[1] === 'true').length === 1 && JSON.stringify(a) === JSON.stringify(z), `${tag} D13: a saved prediction is locked, and another choice changes nothing (${JSON.stringify(z)})`);
      ok(z.every(b => b[4] === 'not-allowed' && (b[1] === 'true' || b[3] === 'dashed')), `${tag} D13: a saved prediction looks locked: no hand on any choice, a dashed edge on those not chosen (${JSON.stringify(z)})`); }
    else { for (const v of [R[1] * .95, R[2] * .8]) if (await pg.isEnabled(h + 'form.predict input >> nth=-1')) { await (await fillAll(h + 'form.predict', Math.round(v))).press('Enter'); await pg.waitForTimeout(250); }
    const lk = await pg.evaluate(() => { const i = document.querySelector('.u-part[data-part="do"] form.predict input'), c = getComputedStyle(i); return [i.disabled, c.borderTopStyle, c.cursor]; }); ok(lk[0] && lk[1] === 'dashed' && lk[2] === 'not-allowed', `${tag} D13: a saved field looks locked (${lk})`); }
    if (await pg.locator(h + 'form.sense').count()) { await pg.fill(h + 'form.sense input', '500'); await pg.press(h + 'form.sense input', 'Enter'); await pg.waitForTimeout(200); const f = await pg.evaluate(() => { const e = document.querySelector('#do .fbs'), c = getComputedStyle(e); return [e.className, parseFloat(c.borderTopWidth), getComputedStyle(e, '::before').content]; }); ok(/\bfb\b.*\bbad\b/.test(f[0]) && f[1] >= 1 && /✗|✕|×/.test(f[2]), `${tag} D7: a hand step's miss has the boxed feedback and its ✗ (${f})`); }
    else if (await pg.locator(HAND).count()) { const i = pg.locator(HAND).first().locator('input'); await i.fill('0.0123'); await i.press('Enter'); await pg.waitForTimeout(200); const f = await pg.evaluate(() => { const e = [...document.querySelectorAll('#do .hand .fbs')].find(e => e.offsetParent && e.textContent.trim()), c = getComputedStyle(e); return [e.className, parseFloat(c.borderTopWidth), getComputedStyle(e, '::before').content]; }); ok(/\bfb\b.*\bbad\b/.test(f[0]) && f[1] >= 1 && /✗|✕|×/.test(f[2]), `${tag} D7: a hand step's miss has the boxed feedback and its ✗ (${f})`);
      const g = await hands(); ok(g[0] && g[1], `${tag} Do: every hand step can be answered, and the last opens the live model (${g})`); }
    else skip('D7', 'the design task has no hand steps');
    /* t1's own hand steps, answered, so that its model and final box open for D8 */
    if (await pg.locator(h + 'form.sense').count()) { const T = await pg.evaluate(() => ({ hot: T1.hotC, cp: T1.cp, best: T1.wMax, w: +document.querySelector('.u-part[data-part="do"] form.predict input').value })), put = async (q, v) => { await pg.fill(h + q, String(v)); await pg.press(h + q, 'Enter'); await pg.waitForTimeout(250); }; await put('form.sense input', (T.hot + T.w * 1000 / T.cp).toFixed(1)); if (await pg.locator(h + '#dfix:visible').count()) await put('#dfix', T.best); }
    /* D5: no number of the read-out (the task's own numbers and the slider's apart), and no verdict, in the picture or its description before the prediction */
    if (id === 'm1') skip('D5 in Do', "m1's model has always shown its triangle before the prediction");
    else { const told = await pg.evaluate(([v0, was]) => { const g = document.querySelector('#do input[type=range]'), num = t => (t.replace(/(\d),(?=\d{3})/g, '$1').match(/\d+(?:\.\d+)?/g) || []); g.value = v0; g.dispatchEvent(new Event('input', { bubbles: true })); const given = new Set([...num([...document.querySelectorAll('#do .item > .ctx')].map(e => e.textContent).join(' ')), String(v0)]), res = [...document.querySelectorAll('#do .dread .rd strong')].flatMap(e => num(e.textContent)).filter(n => !given.has(n)), W = num(was); return { res, told: res.filter(n => W.includes(n)), verdict: /[✓✗]|\benough\b|over the limit|under the limit|meets|short of/.test(was) }; }, [R[2], early + ' ' + early0]);
      ok(told.res.length && !told.told.length && !told.verdict, `${tag} D5: the model shows no result before the prediction (${JSON.stringify(told)})`); }
    ok(await pg.isVisible(h + 'form.final input >> nth=-1'), `${tag} D8: the final answer box is open`);
    if (await pg.isVisible(h + 'form.final input >> nth=-1')) { const by = await pg.evaluate(() => { const g = document.querySelectorAll('#do input[type=range]'); return g.length > 1 ? Math.max(1, +g[0].step || 1) : 1; }), miss = R[0] + Math.round((Math.round(R[0] + (R[1] - R[0]) * .11) - R[0]) / by) * by;   // with two sliders a value the first can hold: m4's goes in steps of 10 K, and its task refuses others with a note
      await (await fillAll(h + 'form.final', miss)).press('Enter'); await pg.waitForTimeout(250);
      const g = await pg.evaluate(() => { const r = document.querySelector('#do input[type=range]'), l = document.querySelector('#do .slider .live'); return [+r.value, +r.step || 1, l ? l.textContent.trim() : '']; }); ok(Math.abs(g[0] - miss) <= g[1] && /[✓✗]/.test(g[2]), `${tag} D8: after a miss the picture shows the number typed, pass or fail beside the slider (typed ${miss}, ${g})`); }
    const w = await pg.evaluate(() => { document.querySelector('#do .model').hidden = false; const d = document.querySelector('#do .dread'); d.innerHTML = '<div class="rd ok">a</div><div class="rd no">b</div>'; const [a, b] = [...d.children].map(e => { const c = getComputedStyle(e); return [parseFloat((c.boxShadow.match(/(\d+(?:\.\d+)?)px inset/) || [0, 0])[1]), +c.fontWeight]; }); return [a, b]; }); ok(w[1][0] >= w[0][0] && w[1][1] >= w[0][1] && w[1][0] > 0, `${tag} D12: a failing row weighs at least as much as a passing one (${JSON.stringify(w)})`);
    await ctx.close(); }
  /* D5: Practise's stage is the problem's own picture where the skill has one */
  { ({ ctx, pg, errs } = await open(u, '#practise', { rm: true })); await pg.waitForTimeout(300); if (id !== 't1') skip('D5 in Practise', "t1's own machine pictures"); const p5 = await pg.evaluate(() => { const S = JetSkills[JetUnit.skills ? JetUnit.skills[0] : Object.keys(JetSkills)[0]], s = document.querySelector('.u-fig svg, #u-fig svg'); return { t: s ? [...s.querySelectorAll('text')].map(e => e.textContent).join(' ') : '', own: !!(document.querySelector('.u-part[data-part="practise"] .item') || {}).stagePic }; });
    if (/t1\.html$/.test(u.out)) ok(p5.own && /work w/.test(p5.t) && !/\d/.test(p5.t), `${tag} D5: Practise shows the problem's machine, labels only (${JSON.stringify(p5)})`); await ctx.close(); }
  };
  /* the home's two extra ways in: the story line (a unit that opens on Review, before it is started) and the exam depth row (a unit that has
     that part). The page is opened with progress of its own each time. Runs in the part `page` */
  const homeWays = async () => { const deep = await pg.evaluate(() => !!document.querySelector('#deep')), S = i => ({ [i]: { stage: 2, streak: 3, mastered: true, box: 1, due: Date.now() + 9e8, right: 3, tries: 3 } }), all = a => Object.assign({}, ...a.map(S));
    ok(deep === (J.deep || []).length > 0, `${tag} home: a unit has an exam depth part when it has exam depth skills (${deep}, ${(J.deep || []).length})`);
    const see = st => pgHome(st, async p => p.evaluate(() => { const l = document.querySelector('.u-story'), a = l && l.querySelector('a'), d = document.querySelector('.u-prow[href="#deep"]'), seen = e => !!e && !!e.offsetParent, pr = document.querySelector('#u-primary');
      return { story: seen(l) ? l.innerText.trim() : '', to: a ? a.getAttribute('href') : '', tap: a ? Math.round(a.getBoundingClientRect().height) : 0, under: !!l && !!pr && pr.nextElementSibling === l, primary: pr ? pr.innerText.trim() : '', deep: seen(d), last: !!d && !d.parentElement.nextElementSibling, name: d ? d.textContent.replace(/\s+/g, ' ').trim() : '', mark: d ? d.querySelector('.n').textContent : '', cur: !!d && d.hasAttribute('aria-current'), rows: document.querySelectorAll('.u-prow').length }; }));
    const fresh = await see(null), begun = await see({ skills: {}, done: { [parts[0] === 'review' ? id + '.check' : id + '.watch']: true } });
    if (parts[0] === 'review') { ok(fresh.story === 'Here for the story? Go straight to Watch.' && fresh.to === '#watch' && fresh.under && fresh.primary === 'Start the unit', `${tag} home: the story line is right under Start the unit and leads to Watch (${JSON.stringify(fresh)})`);
      ok(fresh.tap >= 44, `${tag} home: the story line's link is 44 px high to a finger (${fresh.tap})`); }
    else ok(!fresh.story, `${tag} home: no story line in a unit that opens on Watch`);
    ok(!begun.story, `${tag} home: the story line goes once the unit is started (${begun.story})`);
    ok(fresh.rows === parts.length + (deep ? 1 : 0), `${tag} home: a row for each part, and one for exam depth only where there is one (${fresh.rows})`);
    if (!deep) return; if (!fresh.deep) return ok(false, `${tag} home: exam depth has no row, so nothing more of it is tested`);
    ok(fresh.deep && fresh.last && fresh.mark === String(parts.length + 1) && /Exam depth/.test(fresh.name) && /Optional, for engineering students/.test(fresh.name) && !/done/.test(fresh.name) && !fresh.cur, `${tag} home: exam depth is the last row, open from the start and marked optional (${JSON.stringify(fresh)})`);
    const most = await see({ skills: all(J.deep.slice(1)), done: {} }), done = await see({ skills: all(J.deep), done: {} }), unit = await see({ skills: all(J.skills), done: { [id + '.check']: true, [id + '.watch']: true, [id + '.design']: true } });
    ok(most.mark !== '✓' && !/, done/.test(most.name), `${tag} home: exam depth is not done while one of its skills is open (${most.name})`);
    ok(done.mark === '✓' && /Exam depth, done/.test(done.name), `${tag} home: exam depth done shows ✓ and says so to a screen reader (${done.name})`);
    ok(unit.deep && unit.mark !== '✓' && !unit.cur, `${tag} home: a mastered unit still has the open exam depth row (${unit.name})`);
    await pgHome(null, async p => { await p.focus('.u-prow[href="#deep"]'); await p.waitForTimeout(150); const r = await p.evaluate(() => { const b = document.activeElement.getBoundingClientRect(), s = document.querySelector('#u-scroll').getBoundingClientRect(), at = document.elementFromPoint(b.left + b.width / 2, b.bottom - 4); return { gap: Math.round(Math.min(s.bottom, innerHeight) - b.bottom), hit: document.activeElement.contains(at) }; });
      ok(r.gap >= 8 && r.hit, `${tag} home: the exam depth row with the focus is clear of the foot of the sheet (${JSON.stringify(r)})`);
      await p.keyboard.press('Enter'); await p.waitForTimeout(500); const at = await p.evaluate(() => ({ route: document.body.dataset.route, open: !!document.querySelector('.u-part[data-part="deep"]:not([hidden])') || !document.querySelector('#deep').closest('[hidden]') })); ok(at.route === 'deep' && at.open, `${tag} home: the exam depth row opens exam depth (${JSON.stringify(at)})`); });
  };
  const pgHome = async (state, fn) => { const o = await open(u, '', { rm: true, ...(state ? { init: `try { localStorage.setItem('jet-course-skills', JSON.stringify(${JSON.stringify({ v: 1, ...state })})); } catch (e) {}` } : {}) }); try { return await fn(o.pg); } finally { await o.ctx.close(); } };
  /* where the learner is, and where to press: used by two parts */
  const place = () => pg.evaluate(i => { try { return JSON.parse(localStorage.getItem('jet-lesson-place') || '{}')[i] ?? null; } catch (e) { return null; } }, id);
  const at = () => pg.evaluate(() => __lesson.idx() + (__lesson.ended() ? 1 : 0));
  const spot = async sel => { const q = await pg.locator(sel).first().boundingBox(); return [q.x + q.width / 2, q.y + q.height / 2]; };
  if (only && only !== 'page') await ctx.close();   // the page part goes on with the page just opened
  await part('page', async () => {
  ok(recorded === await pg.evaluate(() => !!(window.JET_UNIT.voice || document.querySelector('#u-voice'))), `${tag} the page carries a recorded voice when its unit has one (${recorded})`);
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
  ok(await pg.locator('.u-prow:not([href="#deep"])').count() === parts.length && parts.length >= 3, `${tag} a row per part (${parts.length})`); await homeWays();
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
  /* a unit with an opening (window.F1Open, or kit/fun/open.js as window.JetOpen.page): it lies over part 1. A learner's two taps, Skip and the card's button, must leave the page as if there were none */
  const lies = await pg.evaluate(() => window.F1Open ? '.f1o' : window.JetOpen && window.JetOpen.page ? '.jo' : ''); if (lies) { ok(await pg.locator(lies).isVisible(), `${tag} the first "Start the unit" shows the opening`); await pg.click(lies + ' .o-skip'); await pg.click(lies + ' .o-go'); await pg.waitForTimeout(100); ok(!await pg.locator(lies).count(), `${tag} two taps leave the opening`); }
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
  if (!recorded) { skip('the voice loading state', 'the unit has no recorded voice'); ({ ctx, pg, errs } = await open(u, '#watch')); const nl = await pg.evaluate(() => ({ play: document.querySelector('#play').textContent, dis: document.querySelector('#play').disabled, meter: !!document.querySelector('#u-meter') })); ok(!nl.dis && !nl.meter && /Play|Continue|Next line/.test(nl.play), `${tag} no recorded voice: Play is ready at once, with no meter (${JSON.stringify(nl)})`); await ctx.close(); }
  else {
  ({ ctx, pg, errs } = await open(u, '#watch', { init: () => { const st = window.setTimeout; window.setTimeout = (f, t, ...a) => st(f, f && f.name === 'voiceLoaded' ? 1e6 : t, ...a); } }));
  const ld = await pg.evaluate(() => { const m = document.querySelector('#u-stage #u-meter'); return { play: document.querySelector('#play').textContent, dis: document.querySelector('#play').disabled, w: m ? m.getBoundingClientRect().width : 0 }; });
  ok(/Loading the voice/.test(ld.play) && ld.dis && ld.w > 100, `${tag} loading: Play is disabled and a meter shows (${JSON.stringify(ld)})`);
  await ctx.close(); }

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
    const f = await pg.evaluate(r => { const b = [...document.querySelectorAll(`#${r} .btn.primary, #${r} .predict .choices button`)].find(x => x.offsetParent && !x.disabled); if (!b) return null; const q = b.getBoundingClientRect(); return { t: b.textContent.trim(), y: [q.top, q.bottom, innerHeight].map(Math.round), hit: b.contains(document.elementFromPoint(q.left + q.width / 2, q.bottom - 3)) && b.contains(document.elementFromPoint(q.left + q.width / 2, q.top + 3)) }; }, r);
    ok(f && f.y[1] <= f.y[2] && f.hit, `${tag} ${r}: the first button is above the fold (${JSON.stringify(f)})`);
    for (const t of ['pad', 'calc']) { const b = pg.locator(`#${r} [data-t="${t}"]:visible`).first(); if (await b.count()) await b.click(); }
    const raw = await pg.evaluate(() => [...document.querySelectorAll('button,input:not([type=range]):not([type=checkbox]):not([type=radio]),select,textarea')].filter(e => e.offsetParent).filter(e => { const c = getComputedStyle(e); return /outset|inset/.test(c.borderTopStyle) || /Arial|system-ui/.test(c.fontFamily.split(',')[0]) || c.backgroundColor === 'rgb(239, 239, 239)'; }).map(e => `${e.tagName}.${e.className} "${e.textContent.slice(0, 20)}"`));
    ok(!raw.length, `${tag} ${r}: no control in the browser's own style (${raw.slice(0, 4).join('; ')})`); ok(!errs.length, `${tag} ${r}: no script errors on arrival (${errs[0] || ''})`);
    await ctx.close(); }

  /* ---- Practise: a right answer's verdict is in view above Next problem ---- */
  ({ ctx, pg, errs } = await open(u, '#practise')); await pg.waitForTimeout(500);
  /* the first step's own line gives its answer: read it as a learner does (after its last "=", numbers and signs, units left out), work it out and type that */
  const rp = await pg.evaluate(() => { const P = __practice.P, li = document.querySelector('#practise .item li.blank:has(input:not(:disabled))') || [...document.querySelectorAll('#practise .item .chain li')].pop(), sh = li && li.querySelector('.sh'), t = (sh || li || { textContent: '' }).textContent.split('=').pop().trim(), v = P.steps && li && li.dataset.i ? P.steps[+li.dataset.i].v : P.expr ?? P.ans;
    const k = t.replace(/,/g, '').match(/\d+(?:\.\d+)?|[×÷−+]| - /g) || []; let sum = null; if (k.length > 2 && k.length % 2 && k.every((x, n) => /\d/.test(x) === !(n % 2)) && !/\(\s*[\d.]|√|\^/.test(t)) { sum = +k[0]; for (let i = 1; i < k.length - 1; i += 2) { const n = +k[i + 1], o = k[i].trim(); sum = o === '×' ? sum * n : o === '÷' ? sum / n : o === '+' ? sum + n : sum - n; } }
    return { t, sum, v: typeof v === 'number' ? String(+v.toPrecision(6)) : String(v), raw: typeof v === 'number' ? v : null }; });
  if (rp.sum === null) skip('the sum shown on the first step', `its line holds no plain sum: "${rp.t}"; the problem's own answer is typed instead`);
  else ok(Math.abs(rp.sum / +rp.v - 1) < .006, `${tag} Practise: the sum shown on the first step gives its answer (${rp.t} = ${+rp.sum.toPrecision(5)}, ${rp.v})`);
  /* a last zero is typed too, as the page asks: 40.0 for 39.9998, not 40. It goes by the problem's own answer, as the page does: only an answer that is exactly 40 stays 40 */
  const typed = (x, k) => { const t = String(+x.toPrecision(k)), z = x.toPrecision(3), few = (/\./.test(t) ? t : t.replace(/0+$/, '')).replace(/\D/g, '').replace(/^0+/, '').length < 3; return few && /\./.test(z) && !/e/.test(z) && rp.raw !== null && Math.abs(rp.raw - +t) > 1e-9 * Math.abs(rp.raw) ? z : t; };
  const rv = rp.sum !== null ? typed(rp.sum, 5) : rp.raw !== null ? typed(rp.raw, 6) : rp.v;
  { const i = pg.locator('#practise .item form input:visible:not([disabled])').first(); await i.fill(rv); await i.press('Enter'); await pg.waitForTimeout(1100); }
  const rg = await pg.evaluate(() => { const fb = [...document.querySelectorAll('#practise .item .fb')].find(e => e.offsetParent && e.textContent.trim()), g = document.querySelector('#practise .item > .go'); if (!fb || !g) return null; const a = fb.getBoundingClientRect(), b = g.getBoundingClientRect(); return { t: fb.textContent.slice(0, 20), top: Math.round(a.top), go: Math.round(b.top), end: Math.round(b.bottom), seg: Math.round(document.querySelector('#u-seg').getBoundingClientRect().bottom) }; });
  ok(rg && /Right/.test(rg.t) && rg.top >= rg.seg && rg.top + 40 < rg.go && rg.end <= VP.height, `${tag} Practise: the verdict on a right answer is in view, with Next problem (${JSON.stringify(rg)})`);
  await ctx.close();

  /* ---- Do: a miss marks its field until the next input; the live model's labels stay whole and apart over the whole slider ---- */
  ({ ctx, pg, errs } = await open(u, '#do')); await pg.waitForTimeout(400);
  /* a prediction the task can take: the model's own middle value (t1 asks for a sense check of it first) */
  const mid = await pg.evaluate(() => { const g = document.querySelector('#do input[type=range]'); return Math.round((+g.min + +g.max) / 2); });
  if (await pick()) skip('the note on a prediction it cannot take', 'the prediction is one of the choices'); else {
  for (const e of await pg.locator('#do form.predict input').all()) await e.fill(''); await pg.locator('#do form.predict button[type=submit]').click(); await pg.waitForTimeout(300);
  const fbp = await pg.evaluate(() => { const m = document.querySelector('#do .fbp'), r = m.getBoundingClientRect(); return [m.textContent.slice(0, 30), Math.round(r.bottom), innerHeight, m.contains(document.elementFromPoint(r.left + 20, r.top + r.height / 2))]; });
  ok(fbp[0] && fbp[1] <= fbp[2] && fbp[3], `${tag} Do: the note on a prediction it cannot take is in view (${fbp})`);
  await fillAll('#do form.predict', mid); await pg.locator('#do form.predict button[type=submit]').click(); await pg.waitForTimeout(500); }
  const steps = await pg.locator(HAND).count(), fq = (await pg.locator('#do form.sense input:visible').count()) ? '#do form.sense' : steps ? '#do .hand form' : '#do form.final'; if (!steps && !fq.endsWith('sense')) skip('hand steps', 'the design task goes from the prediction to its live model');
  { const inp = pg.locator(fq + ' input').last(), inv = () => inp.getAttribute('aria-invalid'), bw = () => inp.evaluate(e => parseFloat(getComputedStyle(e).borderTopWidth));
    await fillAll(fq, fq.endsWith('sense') || steps ? '1' : await pg.evaluate(() => document.querySelector('#do input[type=range]').max)); await pg.locator(fq + ' button[type=submit]').click(); await pg.waitForTimeout(300); const m1 = [await inv(), await bw()];
    await inp.press('End'); await inp.pressSequentially('2'); await pg.waitForTimeout(100); const m2 = await inv();
    ok(m1[0] === 'true' && m1[1] >= 2 && m2 !== 'true', `${tag} Do: a miss marks its field, the next input clears it (${m1}, ${m2})`); }
  if (steps) { const g = await hands(); ok(g[0] && g[1], `${tag} Do: the hand steps, answered, open the live model (${g})`); }
  const RANGES = Math.max(1, await pg.locator('#do input[type=range]').count()), nth = i => i ? `, slider ${i + 1}` : '';   // a model with two sliders (m4: gas, then bleed): each over its whole range, the first one in the middle for the second
  for (let i = 0; i < RANGES; i++) {
  if (i) await pg.evaluate(() => { const g = document.querySelector('#do input[type=range]'), s = +g.step || 1; g.value = +g.min + Math.round((g.max - g.min) / 2 / s) * s; g.dispatchEvent(new Event('input', { bubbles: true })); });
  const dl = await pg.evaluate(async i => { const g = document.querySelectorAll('#do input[type=range]')[i], bad = [], fig = document.querySelector('#u-fig'); if (!g || !document.querySelector('#do .dpic svg')) return ['no live model']; const lo = +g.min, hi = +g.max, st = +g.step || 1, S = document.querySelector('#u-stage').getBoundingClientRect(), sheet = document.querySelector('#u-sheet').getBoundingClientRect(), foot = innerWidth < 600 ? sheet.top : S.bottom; let vb = null;
    for (let i = 0; i <= 12; i++) { g.value = Math.round((lo + (hi - lo) * i / 12) / st) * st; g.dispatchEvent(new Event('input', { bubbles: true })); await new Promise(r => setTimeout(r, 90));
      const B = [...fig.querySelectorAll('svg text')].filter(t => t.textContent.trim() && !t.closest('defs')).map(t => { const r = t.getBoundingClientRect(), p = r.height * .12; return { s: t.textContent, off: getComputedStyle(t).visibility === 'hidden' || +getComputedStyle(t).opacity < .1, l: r.left, r: r.right, t: r.top + p, b: r.bottom - p }; });
      B.forEach((a, k) => { if (a.off) bad.push(`${g.value}: "${a.s}" is hidden`); if (a.l < S.left || a.r > S.right || a.t < S.top || a.b > foot) bad.push(`${g.value}: "${a.s}" is cut off`); B.slice(k + 1).forEach(c => { if (Math.min(a.r, c.r) - Math.max(a.l, c.l) > 2 && Math.min(a.b, c.b) - Math.max(a.t, c.t) > 1) bad.push(`${g.value}: "${a.s}" on "${c.s}"`); }); });
      const w = [...fig.querySelectorAll('line.w2')][0], b1 = [...fig.querySelectorAll('text.w1.al')][0]; if (w && b1) { const m = w.getScreenCTM(), P = k => [m.a * w[k + 1].baseVal.value + m.e, m.d * w[k + 2].baseVal.value + m.f]; const x1 = m.a * w.x1.baseVal.value + m.e, y1 = m.d * w.y1.baseVal.value + m.f, x2 = m.a * w.x2.baseVal.value + m.e, y2 = m.d * w.y2.baseVal.value + m.f, r = b1.getBoundingClientRect(); for (let q = 0; q <= 60; q++) { const x = x1 + (x2 - x1) * q / 60, y = y1 + (y2 - y1) * q / 60; if (x > r.left && x < r.right && y > r.top + r.height * .2 && y < r.bottom - r.height * .2) { bad.push(`${g.value}: W₂ runs through β₁`); break; } } } }
    return bad; }, i);
  ok(!dl.length || dl[0] === 'no live model', `${tag} Do: every label whole and apart over the whole slider${nth(i)} (${dl.slice(0, 5).join('; ')})`);
  /* the slider's card: its label, the value being set and the verdict are whole, inside the card and apart, over the whole range */
  const rd = await pg.evaluate(i => { const g = document.querySelectorAll('#do input[type=range]')[i], m = document.querySelector('#do .model'); if (!g || !m) return { n: 0, bad: [] }; m.hidden = false;
    const card = g.closest('.slider'), bad = [], lo = +g.min, hi = +g.max, st = +g.step || 1, stride = Math.max(1, Math.ceil((hi - lo) / st / 400)) * st, box = e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); }; let n = 0, long = '';
    for (let v = lo; ; v = Math.min(hi, v + stride)) { g.value = v; g.dispatchEvent(new Event('input', { bubbles: true })); n++;
      const C = card.getBoundingClientRect(), E = [...card.querySelectorAll('label,output,.live,.mini')].filter(e => e.textContent.trim() && e.getClientRects().length).map(e => ({ s: e.textContent.trim(), r: e.matches('.mini') ? e.getBoundingClientRect() : box(e) })); if (!card.querySelector('output').textContent.trim()) bad.push(`${v}: no value`);
      E.forEach((a, k) => { if (a.s.length > long.length) long = a.s; if (a.r.left < C.left + 1 || a.r.right > C.right - 1 || a.r.bottom > C.bottom) bad.push(`${v}: "${a.s}" is cut off`); E.slice(k + 1).forEach(c => { if (Math.min(a.r.right, c.r.right) - Math.max(a.r.left, c.r.left) > 1 && Math.min(a.r.bottom, c.r.bottom) - Math.max(a.r.top, c.r.top) > 1) bad.push(`${v}: "${a.s}" on "${c.s}"`); }); });
      if (v >= hi) break; }
    return { n, long, bad }; }, i);
  ok(rd.n > 1 && !rd.bad.length, `${tag} Do: the slider's label, value and verdict are whole and apart over the whole range${nth(i)} (${rd.n} values, longest "${rd.long}", ${rd.bad.length} bad: ${rd.bad.slice(0, 3).join('; ')})`); }
  await ctx.close();
  /* two sliders: each moves with an arrow key and with a tap on its track; its own value on the page follows, the other's stays */
  if (RANGES > 1) { ({ ctx, pg, errs } = await open(u, '#do', { touch: true })); await pg.waitForTimeout(400); await pick(); if (await pg.locator(HAND).count()) await hands();
    const S = pg.locator('#do input[type=range]'), bad = [], now = () => S.evaluateAll(G => G.map(g => `${g.value} | ${(document.querySelector(`#do output[for="${g.id}"]`) || {}).textContent || 'no value'}`));
    for (let i = 0; i < RANGES; i++) for (const way of ['key', 'tap']) { const a = await now(); await S.nth(i).scrollIntoViewIfNeeded(); await pg.waitForTimeout(150);
      if (way === 'key') { await S.nth(i).focus(); await pg.keyboard.press('ArrowRight'); } else { const q = await S.nth(i).boundingBox(); await pg.touchscreen.tap(q.x + q.width * .7, q.y + q.height / 2); } await pg.waitForTimeout(150);
      const z = await now(); z.forEach((v, k) => { const [n, s] = v.split(' | '), [n0, s0] = a[k].split(' | '); if (k === i ? n === n0 || s === s0 : v !== a[k]) bad.push(`slider ${i + 1} by ${way}: slider ${k + 1} went from ${a[k]} to ${v}`); }); }
    ok(!bad.length, `${tag} Do: both sliders move by key and by tap, each its own value (${bad.join('; ') || await now()})`); await ctx.close(); }

  });

  await part('moves', async () => {
  /* ---- the long morph (m1 step 7 to 8): the picture has words on it in every frame ---- */
  if (id !== 'm1') skip('the long morph', 'm1 steps 7 to 8 only'); else { ({ ctx, pg, errs } = await open(u, '#watch'));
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
  ({ ctx, pg, errs } = await open(u, '#home'));
  await ctx.close();
  const dbl = [];
  /* the page drops a click for 400 ms after the one before it, and lets a later one work. On a busy computer the test's own clicks can come later than that: then the
     try says nothing, and the question is opened again. Six late tries are a failure, never a pass */
  for (const [k, a] of asks.entries()) { let next, late = 0;
    for (let tries = 1; ; tries++) { ({ ctx, pg, errs } = await open(u, `#watch&step=${a.i + 1}`)); await answer(a);
      const [x, y] = await spot('[data-lesson-root] .ask .go'); next = asks.find(n => n.i === a.i + 1); await pg.evaluate(() => { window.__ups = []; addEventListener('mouseup', e => __ups.push(e.timeStamp), true); });
      await pg.mouse.click(x, y); await pg.waitForTimeout(120); await pg.mouse.click(x, y); if (k === 0) { await pg.waitForTimeout(250); await pg.mouse.click(x, y); }   // a third click, more than 400 ms after the first
      late = await pg.evaluate(() => Math.max(...__ups.slice(1).map((t, i) => t - __ups[i]))); if (late < 400) break; if (tries === 6) { dbl.push(`step ${a.i + 1}: this computer is too slow to judge, ${Math.round(late)} ms between two clicks`); break; } await ctx.close(); }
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
  /* the same where step 1 asks a question. Not every lesson does, so here step 1 is given one if it has none. The card is for a learner with a saved place: then › goes past the
     question, and ‹ comes back to it. On a first visit there is no card, and › still asks for an answer first. planted: the page without its own listener for › while the card is up */
  { const asks1 = `(() => { let L; Object.defineProperty(window, 'LESSON', { configurable: true, get: () => L, set: v => { L = v; if (!v.steps[0].ask) v.steps[0].ask = { guess: true, q: 'A question for step 1?', choices: ['One', 'Two'], ans: 0, whyNot: ['', 'No.'], why: 'Yes.' }; } }); })();`;
    const saved = `try { if (!localStorage.getItem('jet-lesson-place')) localStorage.setItem('jet-lesson-place', JSON.stringify({ ${JSON.stringify(id)}: 2 })); } catch (e) {}`;
    const without = `(() => { const add = EventTarget.prototype.addEventListener; EventTarget.prototype.addEventListener = function (k, f, o) { if (k === 'click' && o === true && /u-resume/.test(f) && /#next/.test(f)) return; return add.call(this, k, f, o); }; })();`;
    const card = () => pg.locator('#u-resume').isVisible(), note = () => pg.evaluate(() => { const e = document.querySelector('[data-lesson-root] .ask .fb'); return !!e && !e.hidden && /Try to answer first/.test(e.textContent); });
    const back = async (init, key) => { ({ ctx, pg, errs } = await open(u, '#watch', { init })); await pg.waitForTimeout(300); const up = await card(); if (key) await pg.keyboard.press('ArrowRight'); else await pg.click('#next'); await pg.waitForTimeout(300); const r = { up, card: await card(), at: await at(), saved: await place(), note: await note() };
      if (r.at === 1) { await pg.click('#prev'); await pg.waitForTimeout(300); r.back = await at(); r.question = await pg.locator('[data-lesson-root] .ask h2').isVisible(); r.again = await card(); } r.errs = errs.length; await ctx.close(); return r; };
    const right = r => r.up && !r.card && r.at === 1 && r.saved === 1 && !r.note && r.back === 0 && r.question && !r.again && !r.errs;
    const one = await back(asks1 + saved); ok(right(one), `${tag} where step 1 asks, › with the resume card up takes the card away and goes on, and ‹ comes back to the question (${JSON.stringify(one)})`);
    const key = await back(asks1 + saved, true); ok(right(key), `${tag} the same with the → key (${JSON.stringify(key)})`);
    const bad = await back(without + asks1 + saved); ok(bad.up && !right(bad), `${tag} planted: › left to the player while the card is up is caught (${JSON.stringify(bad)})`);
    ({ ctx, pg, errs } = await open(u, '#watch', { init: asks1 })); await pg.waitForTimeout(300); const first = [await card()]; await pg.click('#next'); await pg.waitForTimeout(300); first.push(await at(), await note()); await pg.click('#next'); await pg.waitForTimeout(300); first.push(await at());
    ok(String(first) === 'false,0,true,1', `${tag} on a first visit there is no card, and › at a question in step 1 asks for an answer first, then goes on (${first})`); await ctx.close(); }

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

  });

  await part('picture', async () => {
  /* ---- the home picture: whole from the first frame; its own loops run, only on the home, never with reduced motion ---- */
  const shot = async () => { const a = await pg.locator('#u-fig').screenshot(); return a.toString('base64'); };
  const pics = async gap => { const a = await shot(); await pg.waitForTimeout(gap); return a !== await shot(); };
  /* the state of the picture on the stage: how many loops, how many run, where the clock is, anything still building */
  const film = () => pg.evaluate(() => { const s = [...document.querySelectorAll('#u-stage svg')].find(e => e.getClientRects().length), A = s.getAnimations({ subtree: true }).filter(a => a.animationName), inf = A.filter(a => a.effect.getTiming().iterations === Infinity), smil = s.querySelectorAll('[repeatCount="indefinite"]').length;
    return { loops: inf.length + smil, run: inf.filter(a => a.playState === 'running').length + (smil && !s.animationsPaused() ? smil : 0), t: inf.map(a => Math.round(a.currentTime)), building: A.length - inf.length - A.filter(a => Number.isFinite(a.effect.getComputedTiming().endTime) && a.playState === 'finished').length }; });
  ({ ctx, pg, errs } = await open(u, '', { init: () => { window.__first = []; window.__put = []; const put = () => { const s = document.querySelector('#u-fig svg'); if (s && document.fonts.status === 'loaded' && [...document.fonts].some(f => f.status === 'loaded')) window.__put.push([s.getAttribute('viewBox'), ...[...s.querySelectorAll('text')].map(t => t.style.transform + t.style.fontSize + t.classList.contains('u-off'))].join()); if (window.__put.length < 90) requestAnimationFrame(() => setTimeout(put)); }; requestAnimationFrame(() => setTimeout(put)); const look = () => { const s = document.querySelector('#u-fig svg'); if (s) { const c = getComputedStyle(s); window.__first.push(s.getAnimations({ subtree: true }).filter(a => a.animationName && Number.isFinite(a.effect.getComputedTiming().endTime) && a.playState === 'running').length + (s.querySelector('[data-at]:not(.at)') ? 1 : 0)); } if (window.__first.length < 20) requestAnimationFrame(look); }; requestAnimationFrame(look); } }));
  const h1 = await film(), first = await pg.evaluate(() => window.__first);
  ok(first.length && first.every(n => n === 0) && h1.building === 0, `${tag} home: the picture is whole from the first frame, nothing counts up or builds (${first.slice(0, 6)})`);
  { await pg.waitForTimeout(1000); const put = await pg.evaluate(() => window.__put), n = put.findIndex(p => p !== put[put.length - 1]) < 0 ? 0 : put.filter(p => p !== put[put.length - 1]).length; ok(put.length > 10 && n === 0, `${tag} home: the frame and every label are in place from the first frame with the page's fonts in (${n} of ${put.length} frames differ from the settled one)`); }
  ok(h1.loops > 0, `${tag} home: the opening picture has a gentle loop of its own (kit/DESIGN.md §13)`);   // every unit, by the owner's change of requirement of 2026-12-22: f1, t1 and c1 were still before
  if (h1.loops) {
    ok(h1.run === h1.loops && await pics(350), `${tag} home: the picture moves from the start (${JSON.stringify(h1)})`);
    await pg.waitForTimeout(4600); const h2 = await film(); ok(h2.run === h2.loops, `${tag} home: it goes on moving (${JSON.stringify(h2)})`);
    const fps = await pg.evaluate(() => new Promise(res => { const d = []; let p = performance.now(); const f = t => { const n = performance.now(); d.push(n - p); p = n; if (d.length < 120) requestAnimationFrame(f); else res(d.slice(5).sort((a, b) => a - b)); }; requestAnimationFrame(f); }));
    const mid = fps[fps.length >> 1], slow = fps.filter(x => x > 34).length; ok(mid <= 18, `${tag} home: about 60 frames a second (median ${mid.toFixed(1)} ms, ${slow} of ${fps.length} frames over 34 ms)`);
    /* another part, a hidden tab: paused; back: on again */
    const still = parts.includes('review') ? 'review' : 'practise'; if (still !== 'review') skip('the picture still on Review', 'the unit has no Review part, so #review opens its home, where the picture moves; checked on Practise instead');
    await pg.evaluate(h => { location.hash = h; }, still); await pg.waitForTimeout(400); const at = await pg.evaluate(() => document.body.dataset.route), r1 = await film(), moved = await STILL(pg);
    ok(at === still && r1.run === 0 && !moved, `${tag} ${still === 'review' ? 'Review' : 'Practise'}: the same picture is still (${moved || 'nothing moved'}; ${JSON.stringify(r1)})`);
    await pg.evaluate(() => { location.hash = ''; }); await pg.waitForTimeout(300); const h3 = await film(); ok(h3.run === h3.loops, `${tag} back on the home, it moves again (${JSON.stringify(h3)})`);
    const hide = v => pg.evaluate(v => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => v }); document.dispatchEvent(new Event('visibilitychange')); }, v);
    await hide('hidden'); const v1 = await film(); await hide('visible'); const v2 = await film(); ok(v1.run === 0 && v2.run === v2.loops, `${tag} a hidden tab pauses the picture, and it goes on when the tab is back (${v1.run}, ${v2.run})`); }
  if (!await pg.evaluate(ENGINE)) skip('the fan blades', 'its opening picture has no engine cut open'); else {
    const bl = await blades(pg); ok(bladesRight(bl), `${tag} home: the fan blades move down the page with their rear edge higher than the front, so they push the air back (${JSON.stringify(bl)})`);
    /* the check itself, on a page of its own per planted fault: each must be caught */
    for (const fault of ['slant', 'up', 'none']) { const q = await open(u), r = await blades(q.pg, fault); ok(!bladesRight(r), `${tag} the blade check catches a planted fault, ${fault} (${JSON.stringify(r)})`); await q.ctx.close(); } }
  /* every looping part has a resting place and colour of its own, on the home and in the Watch's step 1 (on a phone, its narrow drawing) */
  for (const [where, hash, fault] of [['home', '', false], ['Watch step 1', '#watch', false], ['home', '', true]]) { const q = await open(u, hash), r = await resting(q.pg, fault);
    if (fault) ok(r.off.length === 1 && /^circle.*place.*fill/.test(r.off[0]), `${tag} the resting check catches a part that only its animation places and colours (${JSON.stringify(r)})`);
    else ok(r.parts > 0 && !r.off.length, `${tag} ${where}: with its loops off, every moving part rests on its own loop, in its own colour (${r.parts} parts; ${r.off.length} off: ${r.off.slice(0, 4).join(' | ')})`); await q.ctx.close(); }
  /* every line in every Watch picture is drawn: it has a stroke */
  { const q = await open(u, '#watch', { rm: true }), n = await q.pg.evaluate(() => LESSON.steps.length), bare = []; let lines = 0;
    for (let i = 0; i < n; i++) { await q.pg.evaluate(i => __lesson.go(i), i); await q.pg.waitForTimeout(150); const r = await bareLines(q.pg); lines += r.lines; if (r.bare.length) bare.push(`step ${i + 1}: ${r.bare.slice(0, 4).join(', ')}`); }
    ok(lines > 0 && !bare.length, `${tag} Watch: every line of every picture has a stroke (${lines} lines in ${n} steps; bare: ${bare.join('; ') || 'none'})`);
    const f = await bareLines(q.pg, true); ok(f.bare.includes('line.planted'), `${tag} the line check catches a planted line without a stroke (${JSON.stringify(f.bare)})`); await q.ctx.close(); }
  /* into the Watch: the same picture carries on from where it was, frame by frame */
  const cut = await pg.evaluate(() => new Promise(res => { const out = [], read = () => { const s = [...document.querySelectorAll('#u-stage svg')].find(e => e.getClientRects().length), r = s.getBoundingClientRect(), v = s.viewBox.baseVal, inf = s.getAnimations({ subtree: true }).find(a => a.animationName && a.effect.getTiming().iterations === Infinity);
      let o = 1; for (let p = s; p; p = p.parentElement) o *= +getComputedStyle(p).opacity; out.push({ x: r.left + r.width / 2, y: r.top + r.height / 2, k: Math.min(r.width / v.width, r.height / v.height), t: inf ? inf.currentTime : null, o, at: performance.now(), w: !!s.closest('#u-ws'), b: s.getAnimations({ subtree: true }).filter(a => a.animationName && Number.isFinite(a.effect.getComputedTiming().endTime) && a.playState === 'running').length }); };
    read(); document.querySelector('.u-prow[href="#watch"]').click(); let n = 0; const f = () => { read(); if (++n < 30) requestAnimationFrame(f); else res(out); }; addEventListener('hashchange', () => requestAnimationFrame(f), { once: true }); }));
  const wi = cut.findIndex(c => c.w), c0 = cut[wi - 1], c1 = cut[wi], gap = c1.at - c0.at;
  ok(wi > 0 && Math.hypot(c1.x - c0.x, c1.y - c0.y) <= Math.max(12, gap * .8) && Math.abs(c1.k / c0.k - 1) <= Math.max(.06, gap * .003) && cut.every(c => c.o > .95 && !c.b) && (c0.t === null || c1.t - c0.t >= -1 && c1.t - c0.t <= gap + 60),
    `${tag} home to Watch step 1: the picture carries on without a jump (${JSON.stringify([c0, c1].map(c => ({ x: Math.round(c.x), y: Math.round(c.y), k: +c.k.toFixed(3), t: c.t && Math.round(c.t), o: c.o, b: c.b })))}, ${Math.round(gap)} ms, least opacity ${Math.min(...cut.map(c => c.o)).toFixed(2)})`);
  ok(!errs.length, `${tag} home picture: no page errors (${errs.slice(0, 2).join(' | ')})`); await ctx.close();
  for (const [how, hash, rm] of [['the system setting', '', true], ['#rm', '#rm', false]]) { ({ ctx, pg, errs } = await open(u, hash, { rm }));
    await pg.waitForTimeout(1000); const q = await film(); ok(q.run === 0 && q.building === 0 && !await pics(500), `${tag} home: still with reduced motion, by ${how} (${JSON.stringify(q)})`); await ctx.close(); }

  /* ---- the resume card is offered on every arrival until it is answered or the learner moves a step ---- */
  ({ ctx, pg, errs } = await open(u, '#watch', { init: `try { if (!localStorage.getItem('jet-lesson-place')) localStorage.setItem('jet-lesson-place', JSON.stringify({ ${JSON.stringify(id)}: 3 })) } catch (e) {}` }));
  const card = () => pg.locator('#u-resume').isVisible(), seg = async r => { await pg.click(`#u-seg a[data-part="${r}"]`); await pg.waitForTimeout(350); };
  const c1st = await card(); await seg('practise'); const away = await card(); await seg('watch'); const again = await card(); await pg.goBack(); await pg.waitForTimeout(300); await pg.goBack(); await pg.waitForTimeout(400); const byBack = await card();
  ok(c1st && !away && again && byBack && await place() === 3, `${tag} the resume card, left without an answer, is offered again (${[c1st, away, again, byBack]}, saved ${await place()})`);
  await pg.click('#next'); await pg.waitForTimeout(250); await seg('practise'); await seg('watch'); ok(!await card(), `${tag} after a step of the learner's own, the resume card is not offered again`);
  await ctx.close();

  });

  await part('moves', async () => {
  /* ---- every end button of Review, Practise and Do lands on its part, or on a page that exists ---- */
  const dead = [], went = [];
  for (const [r, state] of [['review', 0], ['practise', 0], ['practise', 1], ['do', 0], ['do', 1]].filter(([r]) => parts.includes(r))) {
    const all = JSON.stringify([...J.skills, ...(state ? J.deep || [] : [])]), st = `(() => { const S = {}; ${all}.forEach(i => S[i] = { stage: 2, streak: 3, mastered: true, box: 1, due: Date.now() + 9e8, right: 3, tries: 3 }); return S; })()`;
    const done = { ...(r === 'practise' && state ? { [id + '.design']: true } : {}) };
    ({ ctx, pg, errs } = await open(u, '#' + r, { init: `try { ${r === 'practise' || state ? `if (!localStorage.getItem('jet-course-skills')) localStorage.setItem('jet-course-skills', JSON.stringify({ v: 1, skills: ${st}, done: ${JSON.stringify(done)} }));` : ''} } catch (e) {}` }));
    const host = `.u-part[data-part="${r}"]`;
    if (r === 'review') for (let k = 0; k < 12 && !await pg.locator(`${host} .doneall`).count(); k++) {   // answered right, one after another
      const P = await pg.evaluate(() => ({ v: String(__practice.P.expr ?? __practice.P.ans), judge: [].concat(__practice.P.judge || []).map(q => q.ans) }));
      await pg.fill(`${host} form.final input`, P.v); await pg.press(`${host} form.final input`, 'Enter'); for (const [n, j] of P.judge.entries()) await pg.locator(`${host} .jq[data-n="${n}"] button`).nth(j).click();
      await pg.click(`${host} .item > .go`); await pg.waitForTimeout(150); }
    if (r === 'do') {   // the task's own end, drawn by the page: the answer that passes is found on its own model
      const send = async (f, v) => { await (await fillAll(`${host} ${f}`, v)).press('Enter'); await pg.waitForTimeout(150); };
      const [lo, hi, step] = await pg.evaluate(() => { const g = document.querySelector('#do input[type=range]'); return [+g.min, +g.max, +g.step || 1]; }); if (!await pick(state ? -1 : 0)) await send('form.predict', Math.round((lo + hi) / 2));
      const near = async (sel, a, z, d, ok) => { for (let v = a; v <= z; v += d) { await send(sel, +v.toFixed(2)); if (await ok()) return true; } return false; };
      if (await pg.locator(`${host} form.sense`).count()) { const T = await pg.evaluate(() => ({ hot: T1.hotC, cp: T1.cp, best: T1.wMax })).catch(() => null); if (T) { await send('form.sense', (T.hot + (lo + hi) / 2 * 1000 / T.cp).toFixed(1)); if (await pg.locator(`${host} #dfix:visible`).count()) { await pg.fill(`${host} #dfix`, String(T.best)); await pg.press(`${host} #dfix`, 'Enter'); await pg.waitForTimeout(200); } } }
      if (await pg.locator(HAND).count()) { const g = await hands(); if (!g[1]) { dead.push(`do: the hand steps do not open the model (${g})`); await ctx.close(); continue; } }
      const flips = () => pg.evaluate(() => { const g = document.querySelector('#do input[type=range]'), out = [], s = +g.step || 1, seen = () => [...document.querySelectorAll('#do .dread .rd')].map(e => (e.classList.contains('ok') ? 'y' : e.classList.contains('no') ? 'n' : '')).join(''); let was = null; for (let v = +g.min; v <= +g.max; v += s) { g.value = v; g.dispatchEvent(new Event('input', { bubbles: true })); const n = seen(); if (was !== null && n !== was) out.push(v - s, v); was = n; } return out; });
      /* the answer passed: the reason is asked, or the end is there. A task may first ask for a proof by hand below the answer (.proof, s1): then the answer's own box is locked, and the proof's first step is open */
      const passed = async () => await pg.locator(`${host} .whyq button, ${host} .endcard a`).first().isVisible() || await pg.locator(PROOF).count() > 0 && await pg.locator(`${host} form.final input`).last().isDisabled();
      const alt = await pg.locator('#do .stg button').count(), flip = [], two = await pg.evaluate(() => { const g = document.querySelectorAll('#do input[type=range]')[1], out = []; if (g) for (let v = +g.min; v <= +g.max; v += +g.step || 1) out.push(v); return out; });   // the model's other choice, when the answer has two boxes: each in turn. two: a second slider (m4: bleed), each of its steps in turn
      for (let k = 1; k <= Math.max(1, alt, two.length) && !await passed(); k++) { if (two.length) await pg.evaluate(v => { const g = document.querySelectorAll('#do input[type=range]')[1]; g.value = v; g.dispatchEvent(new Event('input', { bubbles: true })); }, two[k - 1]); if (alt) { await pg.locator('#do .stg button').nth(k - 1).click(); fillAll.other = k; } const F = await flips(); flip.push(...F); for (const v of F) { if (await passed()) break; await send('form.final', v); }
        /* .dread data-verdict="prediction": the readout compares with the learner's own prediction, so it need not flip at the answer. Only there is every slider step tried, and the mark has a price:
           no right or wrong of the readout's own, no pass on the very first step, and the unit's own test holds the verdict (MARKED) */
        const marked = await pg.locator('#do .dread[data-verdict="prediction"]').count() > 0;
        if (marked && k === 1) for (const m of await MARKED(u)) dead.push(m);
        if (marked && (F.length || await pg.locator('#do .dread .rd.ok, #do .dread .rd.no').count())) dead.push('do: data-verdict="prediction" is only for a readout without its own right or wrong (.rd.ok, .rd.no)');
        else if (!await passed() && await pg.locator('#do .dread[data-verdict="prediction"]').count()) { let n = 0; for (let v = lo; v <= hi + 1e-9 && !await passed(); v += step, n++) await send('form.final', +v.toFixed(6)); console.log(`NOTE ${tag} Do: the readout compares with the prediction (data-verdict), so every slider step was tried: ${await passed() ? 'passed' : 'none passed'} after ${n}`); if (n === 1 && await passed()) dead.push(`do: the first slider step, ${lo}, passes: the marking may accept anything`); } } fillAll.other = 0;
      if (!await passed()) { dead.push(`do: the task did not pass (tried ${flip})`); await ctx.close(); continue; }
      if (await pg.locator(PROOF).count()) { const why = await proven(); if (why) { dead.push(`do: the proof by hand: ${why}`); await ctx.close(); continue; } }
      for (let k = 0; k < 8 && !await pg.locator(`${host} .endcard a`).count(); k++) { const q = pg.locator(`${host} .whyq button:not([aria-disabled="true"]):visible`); if (await q.count()) await q.first().click(); await pg.waitForTimeout(200); } }
    const ends = await pg.locator(`${host} .doneall a.btn, ${host} .endcard a`).evaluateAll(A => A.filter(a => a.offsetParent).map(a => [a.textContent.trim(), a.getAttribute('href')]));
    if (!ends.length) dead.push(`${r}: no end button`);
    for (const [k, [label, href]] of ends.entries()) {
      const to = await pg.evaluate(([h, k]) => { const a = [...document.querySelectorAll(`${h} .doneall a.btn, ${h} .endcard a`)].filter(a => a.offsetParent)[k]; return decodeURIComponent(new URL(a.href).href.replace(/^file:\/\//, '')); }, [host, k]), [file, frag = ''] = to.split('#');
      if (file !== ROOT + u.out) { let there = false; try { readFileSync(file); there = true; } catch (e) {} if (!there) dead.push(`${r}: "${label}" -> ${href}`); else went.push(`${r}: ${label}`); continue; }
      await pg.locator(`${host} .doneall a.btn:visible, ${host} .endcard a:visible`).nth(k).click(); await pg.waitForTimeout(350);
      const now = await pg.evaluate(() => (window.JetUnit ? document.body.dataset.route : 'gone')), want = frag === '' || frag === 'gate' ? 'home' : frag.split('&')[0]; if (now !== want || frag && want !== 'home' && !(await pg.evaluate(() => JetUnit.parts())).concat('deep').includes(want)) dead.push(`${r}: "${label}" -> ${href} opened ${now}`); else went.push(`${r}: ${label}`);
      await pg.evaluate(h => { location.hash = h; }, r); await pg.waitForTimeout(300); }
    await ctx.close(); }
  ok(!dead.length && went.length >= parts.length - 1, `${tag} every end button lands (${went.join(', ')}${dead.length ? '; DEAD: ' + dead.join('; ') : ''})`);

  });

  await part('design', design);

  await part('moves', async () => {
  /* ---- the authored Watch page: a question passed over gets the note's dashed edge there too ---- */
  { const c = await b.newContext({ viewport: VP }); await c.route(/^https?:/, r => r.abort()); const p = await c.newPage(); await p.goto('file://' + ROOT + u.out.replace(/units\/([^/]+)\.html$/, 'lessons/$1/watch.html') + `#step=${asks[0].i + 1}`); await p.waitForTimeout(600); await p.click('#next'); await p.waitForTimeout(200);
    const n = await p.evaluate(() => { const f = document.querySelector('.ask .fb'), s = getComputedStyle(f); return [f.textContent.slice(0, 22), s.borderTopStyle, parseFloat(s.borderTopWidth), getComputedStyle(f, '::before').content]; }); ok(/^Try to answer/.test(n[0]) && n[1] === 'dashed' && n[2] >= 1 && /≈/.test(n[3]), `${tag} the authored Watch page shows a note as a note (${n})`); await c.close(); }
  });
}
await b.close();
console.log(`stage page${only ? ', part ' + only : ''}: ${units.length} unit(s) at ${W}: ${passes} passed, ${fails} failed`);
process.exitCode = fails ? 1 : 0;
