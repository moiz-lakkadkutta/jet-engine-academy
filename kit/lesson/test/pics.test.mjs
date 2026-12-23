// The shared lesson pictures library (kit/lesson/pics.js, JetPics): every primitive draws well-formed SVG with its
// defaults in a bare vm context, cues pass through, the thermometer fills from JetTemp and clamps, the library holds
// no colour literal and no ESN 011 number, and the parts m1 moved here still draw what m1 drew.
//   node kit/lesson/test/pics.test.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const root = new URL('../../../', import.meta.url).pathname;
const SRC = readFileSync(root + 'kit/lesson/pics.js', 'utf8'), TEMP = readFileSync(root + 'kit/ui/temp.js', 'utf8');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };

/* a bare context: no window, no document; pics.js alone, then with JetTemp */
const bare = () => { const ctx = {}; vm.createContext(ctx); vm.runInContext(SRC, ctx, { filename: 'kit/lesson/pics.js' }); return ctx; };
const plain = bare(), JP0 = plain.JetPics;
ok(JP0 && typeof JP0 === 'object', 'pics.js sets JetPics in a bare vm context (no DOM at load)');
const ctx = {}; vm.createContext(ctx); vm.runInContext(TEMP, ctx); vm.runInContext(SRC, ctx);
const JP = ctx.JetPics, JT = ctx.JetTemp;
ok(JT && typeof JT.css === 'function', 'kit/ui/temp.js loads in the same context');
/* the way docs/lessons/check.mjs loads unit scripts: window = the context */
const wctx = { console, document: { readyState: 'loading', addEventListener() {} } }; wctx.window = wctx; vm.createContext(wctx);
vm.runInContext(TEMP, wctx); vm.runInContext(SRC, wctx);
ok(wctx.window.JetPics && wctx.window.JetTemp, 'window.JetPics and window.JetTemp in a check.mjs-style context');

/* a tiny XML well-formedness check: tags balance and nest, attributes are name="value" and unique, & is an entity */
function wellFormed(s) {
  const stack = [], re = /<(\/?)([A-Za-z][\w:.-]*)((?:\s+[\w:.-]+="[^"<]*")*)\s*(\/?)>|<!--[\s\S]*?-->/g;
  let i = 0, m;
  while ((m = re.exec(s))) {
    const between = s.slice(i, m.index);
    if (/[<>]/.test(between)) return `stray < or > before ${JSON.stringify(s.slice(m.index, m.index + 40))}`;
    if (/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[\da-f]+);)/i.test(between)) return 'bare & in text';
    i = re.lastIndex;
    if (m[0].startsWith('<!--')) continue;
    const [, close, name, attrs, self] = m, names = [...attrs.matchAll(/([\w:.-]+)="/g)].map(a => a[1]);
    if (new Set(names).size !== names.length) return `duplicate attribute in <${name}>`;
    if (/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[\da-f]+);)/i.test(attrs)) return `bare & in <${name}>`;
    if (close) { if (stack.pop() !== name) return `</${name}> closes the wrong tag`; }
    else if (!self) stack.push(name);
  }
  if (/[<>]/.test(s.slice(i))) return 'stray < or > at the end';
  return stack.length ? `unclosed <${stack.join('>, <')}>` : '';
}
ok(wellFormed('<g><text x="1">a</text></g>') === '' && wellFormed('<g><text>a</g>') !== '' && wellFormed('<g a="1" a="2"/>') !== '', 'the well-formedness check itself catches bad nesting and duplicates');

/* every primitive, with its defaults (the few required numbers given) */
const T0 = 900;
const calls = {
  vec: o => JP.vec([0, 0], [40, 10], o),
  label: o => JP.label(10, 20, 'Cx', o),
  angle: o => JP.angle([50, 50], 20, 0, 30, { label: 'β', ...o }),
  triangle: o => JP.triangle({ Cx: 150, U: 300, ...o }),
  'triangle exit': o => JP.triangle({ Cx: 150, U: 300, Vt: 120, exit: true, ...o }),
  gauge: o => JP.gauge({ value: .8, limit: .72, text: ['limit'], ...o }),
  counter: o => JP.counter({ x: 0, y: 0, w: 100, h: 40, value: 12.34, text: '12.3', ...o }),
  fan: o => JP.fan({ r: 100, rh: 30, ...o }),
  duct: o => JP.duct({ ax: 100, outer: [[0, 60], [100, 55]], inner: [[0, 20], [100, 25]], fill: true, ...o }),
  streams: o => JP.streams({ v0: 80, v19: 280, v9: 420, ...o }),
  cvBox: o => JP.cvBox({ ins: [{ label: 'ṁ in' }], outs: [{ label: 'ṁ out' }], work: { label: 'W', dir: 'in' }, heat: { label: 'Q' }, title: 'CV', ...o }),
  nozzleExit: o => JP.nozzleExit({ pe: 1.4, pa: 1, ...o }),
  thermometer: o => JP.thermometer({ T: T0, ...o }),
  revealed: () => JP.revealed('<text>v</text>'),
  asked: () => JP.asked('<text>?</text>'),
  cue: o => JP.cue('<path d="M0 0"/>', o)
};
for (const [name, fn] of Object.entries(calls)) {
  let s = '';
  try { s = fn({}); } catch (e) { ok(false, `${name}: throws with its defaults: ${e.message}`); continue; }
  ok(typeof s === 'string' && s.length > 0, `${name}: returns an SVG string`);
  const bad = wellFormed(s); ok(!bad, `${name}: well-formed (${bad})`);
}
/* the bare primitives need nothing but their numbers */
for (const [name, fn] of [['streams', () => JP0.streams({})], ['cvBox', () => JP0.cvBox({})], ['nozzleExit', () => JP0.nozzleExit({})], ['gauge', () => JP0.gauge({})], ['fan', () => JP0.fan({ r: 50, rh: 10 })], ['triangle', () => JP0.triangle({ Cx: 1, U: 1 })]]) {
  let s = ''; try { s = fn(); } catch (e) { s = 'THROW ' + e.message; }
  ok(!s.startsWith('THROW') && !wellFormed(s), `${name}: draws with empty options in a bare context`);
}
ok(!wellFormed(JP.svg(JP.cvBox({}), { label: 'a & b', viewBox: [0, 0, 300, 200] }).replace(/<style>[\s\S]*?<\/style>/, '')), 'svg(): a whole picture, well-formed (style aside)');
ok(JP.svg('', {}).includes(JP.PICSTYLE) && JP.svg('', {}).includes('<marker id="jpah"'), 'svg(): carries PICSTYLE and the arrowhead');

/* cue attributes pass through: whole, and per part for the composites */
for (const [name, fn] of Object.entries(calls)) {
  if (['revealed', 'asked'].includes(name)) continue;
  const s = fn({ at: 2, hi: 3 });
  ok(s.includes('data-at="2"') && s.includes('data-hi="3"'), `${name}: at / hi pass through as data-at / data-hi`);
  ok(!fn({}).includes('data-at') && !fn({}).includes('data-hi'), `${name}: no cue attributes when none is given`);
}
const parts = { triangle: ['Cx', 'U', 'W1', 'W2', 'Wt', 'Vt', 'V2'], streams: ['engine', 'v0', 'v19', 'v9'], nozzleExit: ['nozzle', 'pe', 'pa'] };
for (const [name, ks] of Object.entries(parts)) for (const k of ks) {
  const s = (name === 'triangle' ? calls['triangle exit'] : calls[name])({ at: { [k]: 4 }, hi: { [k]: 5 } });
  ok((s.match(/data-at="4"/g) || []).length === 1 && (s.match(/data-hi="5"/g) || []).length === 1, `${name}: the part ${k} takes its own cue`);
}
const cv = JP.cvBox({ ins: [{ label: 'a', at: 1 }], outs: [{ label: 'b', hi: 2 }], work: { label: 'W', at: 3 }, heat: { label: 'Q', dir: 'out', at: 4 } });
ok(['data-at="1"', 'data-hi="2"', 'data-at="3"', 'data-at="4"'].every(a => cv.includes(a)), 'cvBox: every arrow takes its own cue');
ok(JP.gauge({ value: .8, limit: .72, text: ['x'], limAt: 6, readAt: 7 }).includes('data-at="6"') && JP.gauge({ value: .8, limit: .72, readAt: 7 }).includes('data-at="7"'), 'gauge: the limit and the readout take their own cues');

/* the thermometer: every fill from JetTemp.css(T), clamped at the tube's ends */
const fills = s => [...s.matchAll(/style="fill:(#[0-9a-f]{6})"/g)].map(m => m[1]);
for (const T of [220, 288.15, 600, 900, 1234, 1650, 1873]) {
  const s = JP.thermometer({ T, min: 220, max: 1873 }), f = fills(s);
  ok(f.length === 2 && f.every(c => c === JT.css(T)), `thermometer: column and bulb fill JetTemp.css(${T}) = ${JT.css(T)} (got ${f})`);
  ok(s.includes(`>${JT.fmt(T)}</text>`), `thermometer: the value ${JT.fmt(T)} is drawn beside the colour`);
}
const col = s => { const m = /class="jp-col" x="[^"]*" y="([^"]*)" width="[^"]*" height="([^"]*)"/.exec(s); return m && [+m[1], +m[2]]; };
const hot = JP.thermometer({ T: 5000, min: 250, max: 1500, y: 20, h: 160 }), cold = JP.thermometer({ T: 100, min: 250, max: 1500, y: 20, h: 160 });
ok(fills(hot).every(c => c === JT.css(1873)) && fills(cold).every(c => c === JT.css(220)), 'thermometer: the colour clamps with JetTemp (above 1,873 K, below 220 K)');
ok(col(hot)[0] === 20 && col(cold)[0] === 180, `thermometer: the column clamps at the tube's ends (top ${col(hot)}, bottom ${col(cold)})`);
ok(JP.thermometer({ T: 900, unit: 'C' }).includes(`>${JT.fmt(900, 'C')}</text>`), 'thermometer: °C labels by JetTemp.fmt');
const th = JP.thermometer({ T: 900, min: 250, max: 1900 }), lm = JT.legendModel({ min: 250, max: 1900 });
ok(lm.ticks.every(t => th.includes(`>${t.primary}</text>`)), 'thermometer: its scale ticks are the shared legend\'s (JetTemp.legendModel)');
ok([...th.matchAll(/stop-color:(#[0-9a-f]{6})/g)].every(m => JT.ANCHORS.some(a => JT.css(a.K) === m[1]) || [250, 1900].some(K => JT.css(K) === m[1])), 'thermometer: the scale strip\'s stops are JetTemp colours at its ends and anchors');
let threw = ''; try { JP0.thermometer({ T: 900 }); } catch (e) { threw = e.message; }
ok(/kit\/ui\/temp\.js/.test(threw), 'thermometer without JetTemp: a clear error naming kit/ui/temp.js');
ok(fills(JP0.thermometer({ T: 900, JetTemp: JT })).every(c => c === JT.css(900)), 'thermometer: o.JetTemp is used when there is no global');

/* the q1 contract */
ok(JP.REVEAL === 'q1' && JP.ASKED === 'q0' && JP.ANSWERED === '.pic:has(~ .ask .go:not([hidden]))', 'q1 contract: REVEAL q1, ASKED q0, the player\'s answered selector');
ok(JP.revealed('X') === '<g class="q1">X</g>' && JP.asked('X') === '<g class="q0">X</g>', 'revealed / asked wrap a part in .q1 / .q0');
const player = readFileSync(root + 'kit/lesson/player.js', 'utf8');
ok(player.includes(JP.ANSWERED), 'the answered selector is the one player.js documents');
const rc = JP.revealCss('.x');
ok(rc.startsWith('.x .q1{display:none}') && rc.includes(`${JP.ANSWERED} .x .q1{display:inline}`) && rc.includes(`${JP.ANSWERED} .x .q0{display:none}`) && rc.includes('prefers-reduced-motion:no-preference'), 'revealCss: q1 hidden until answered, q0 gone after, the swell only without reduced motion');

/* the counter: counts only when CSS can spell the value; else the still fallback */
ok(JP.counter({ x: 0, y: 0, w: 1, h: 1, value: 40.46, text: '40.5', prefix: 'hk' }).includes('style="--hkto:405"'), 'counter: tenths, as a CSS count');
ok(!JP.counter({ x: 0, y: 0, w: 1, h: 1, value: 1234.5, text: '1,234.5' }).includes('foreignObject'), 'counter: a value the count cannot spell (a separator) falls back to a still text');
ok(JP.counter({ x: 0, y: 0, w: 1, h: 1, value: 3.07, decimals: 2, text: '3.07' }).includes('--jpcto:307') && JP.counterCss({ decimals: 2 }).includes('decimal-leading-zero'), 'counter: two decimals keep the leading zero');

/* the engine cut open from the side (c1's and m1's opening pictures) */
{ const E = JP.engineCut({ p: 'zz', spin: '.3s', tint: 'var(--q-blade)' }), all = E.defs + E.wall + E.core + E.front, ids = [...all.matchAll(/ id="([^"]+)"/g)].map(m => m[1]), used = [...all.matchAll(/(?:url\(#|href="#)([^)"]+)/g)].map(m => m[1]);
  let threw = false; try { JP.engineCut({}); } catch (e) { threw = true; }
  ok(threw, 'engineCut: refuses to draw without an id prefix');
  ok(!/NaN|undefined|Infinity/.test(all + E.css), 'engineCut: every number is a number');
  ok(ids.length > 5 && new Set(ids).size === ids.length && ids.every(i => i.startsWith('zz')), `engineCut: ids are unique and carry the prefix (${ids.length})`);
  ok(used.length > 5 && used.every(i => ids.includes(i)), 'engineCut: every gradient and blade it points at is in defs');
  ok((E.front.match(/class="zzb"/g) || []).length === 11 && (E.core.match(/class="zzlp"/g) || []).length === 3, 'engineCut: 11 blades on the near side, 3 low-pressure turbine rotor rows');
  /* no blade's height is ever 0: at 0 Chromium drops the fan for a frame (track B, 2026-12-23). Each blade's loop, read from the drawing and
     its keyframes: a step from + to - counts only when the keyframe before it holds (step-end) */
  const own = Object.fromEntries([...E.css.matchAll(/\[data-turn="(-?\d+)"\]\)\{animation-name:([\w-]+)\}/g)].map(m => [m[1], m[2]]));
  const loops = [...E.front.matchAll(/<use [^>]*class="zzb"[^>]*>/g)].map(([u]) => { const v = k => +u.match(new RegExp(`--${k}:(-?[\\d.]+)`))[1], t = (u.match(/data-turn="(-?\d+)"/) || [])[1];
    if (t === undefined || !own[t]) return [[v('b'), false], [v('d'), false]];
    const i = E.css.indexOf(`@keyframes ${own[t]}{`), j = E.css.indexOf('}}', i);
    return [...E.css.slice(i, j + 1).matchAll(/scaleY\((-?[\d.]+)\)([^}]*)\}/g)].map(m => [+m[1], m[2].includes('step-end')]); });
  const flat = loops.filter(L => L.length < 2 || L.some(([h, held], i) => Math.abs(h) < .01 || (i < L.length - 1 && !held && h * L[i + 1][0] <= 0)));
  ok(loops.length === 11 && !flat.length, `engineCut: no blade passes through a height of 0 (${flat.length} of ${loops.length} do${flat.length ? ': ' + JSON.stringify(flat) : ''})`);
  ok(loops.some(L => L[0][0] * L[L.length - 1][0] < 0), 'engineCut: a blade still turns past the axis, so the check above has something to check');
  ok(E.css.includes('.3s') && E.front.includes('var(--q-blade)') && !JP.engineCut({ p: 'zz' }).front.includes('--q-blade'), 'engineCut: spin and tint are the caller\'s'); }

/* the source: no colour literal (every colour is a token or JetTemp's), no ESN 011 number */
const code = SRC.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
const hex = SRC.match(/#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3})?(?:[0-9a-fA-F]{2})?(?![\w$-])/g);
ok(!hex, 'no hex colour literal in kit/lesson/pics.js' + (hex ? ': ' + hex.join(', ') : ''));
ok(!/\b(?:rgb|rgba|hsl|hsla)\(/.test(code), 'no rgb() or hsl() colour in kit/lesson/pics.js');
const ref = JSON.parse(readFileSync(root + 'kit/reference/reference-engine.json', 'utf8')), esn = new Set([1060, 899.6]);
(function walk(o, p) { if (o && typeof o === 'object') { if (/esn011/.test(p) && typeof o.value === 'number') esn.add(o.value); for (const k in o) walk(o[k], p + '.' + k); } })(ref, '');
const sig = v => { const t = String(Math.abs(v)); return (t.includes('.') ? t.replace('.', '') : t.replace(/0+$/, '')).replace(/^0+/, '').length; };   // significant digits: 300 has 1, 1060 has 3
const lits = [...code.matchAll(/(?<![\w.$#])\d+(?:\.\d+)?(?![\w.])/g)].map(m => +m[0]);
const hits = lits.filter(v => [...esn].some(e => sig(e) >= 3 && e === v));
ok(esn.size > 50, `ESN 011's numbers read from kit/reference/reference-engine.json (${esn.size})`);
ok(!hits.length, 'no ESN 011 number in kit/lesson/pics.js' + (hits.length ? ': ' + [...new Set(hits)].join(', ') : ''));

/* what m1 drew before the move (m1's test/svg-golden.mjs pins calc.js; its pictures are pinned by these parts) */
ok(JP.ARROWM('cah') === '<marker id="cah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker>', 'ARROWM: m1\'s arrowhead, byte for byte');
ok(JP.AHEAD * JP.ASTROKE === 18, 'every arrowhead is AHEAD × ASTROKE = 18 px');
ok(JP.PICSTYLE.length === 697 && JP.PICSTYLE.startsWith('text{font:18px var(--f-ui);') && JP.PICSTYLE.endsWith('.ax{stroke:var(--tri-l,var(--line));stroke-dasharray:4 5;stroke-width:1.5}'), `PICSTYLE: m1's style (${JP.PICSTYLE.length} characters)`);
ok(JP.revealCss('.cas', 'casswell') === `.cas .q1{display:none}.pic:has(~ .ask .go:not([hidden])) .cas .q0{display:none}.pic:has(~ .ask .go:not([hidden])) .cas .q1{display:inline}
@media (prefers-reduced-motion:no-preference){.pic:has(~ .ask .go:not([hidden])) .cas .q1{animation:casswell .9s cubic-bezier(.3,1.6,.5,1) both;transform-box:fill-box;transform-origin:0 50%}}
@keyframes casswell{0%{opacity:0;transform:scale(.4)}60%{opacity:1;transform:scale(1.25)}100%{transform:scale(1)}}`, 'revealCss: m1\'s answer CSS, byte for byte');
ok(JP.counterProps('hk') + JP.counterCss({ prefix: 'hk', unit: 'MW' }) === `@property --hkn{syntax:'&lt;integer>';inherits:false;initial-value:0}@property --hki{syntax:'&lt;integer>';inherits:false;initial-value:0}@property --hkd{syntax:'&lt;integer>';inherits:false;initial-value:0}.hkmw{font:600 38px/44px var(--f-mono,var(--f-ui));color:var(--tri-1,var(--ink));text-align:right;white-space:nowrap;--hkn:var(--hkto);--hki:calc((var(--hkn) - 5) / 10);--hkd:calc(var(--hkn) - var(--hki) * 10);counter-reset:hki var(--hki) hkd var(--hkd)}.hkmw::after{content:counter(hki) "." counter(hkd) "\\a0MW"}.at .hkmw{animation:hkcount 2.4s cubic-bezier(.2,.75,.3,1) .25s backwards}@keyframes hkcount{from{--hkn:0}}`, 'counter CSS: m1\'s, byte for byte');
const g = JP.triGeom({ le: [140, 200], te: [190, 210], Cx: 200, s: .3, U: 400, Vt: 100, Wt: 300 });
ok(g.q[0] === 80 && g.qu[1] === 320 && g.ex === 250 && g.h[1] === 120 && g.k[1] === 240 && Math.abs(g.a2 - Math.atan(.5) * 180 / Math.PI) < 1e-12, 'triGeom: the triangles to scale');

console.log(`pics: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
