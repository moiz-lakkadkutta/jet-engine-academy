#!/usr/bin/env node
/* JetTemp (kit/ui/temp.js) and the design tokens it feeds (kit/ui/tokens.css).
   Every contrast and colour-vision number here is computed, never typed in.
   Usage: node kit/ui/test/temp.test.js   (prints "N passed, M failed"; exits 1 on a failure) */
'use strict';
const fs = require('fs');
const path = require('path');
const JetTest = require('../../test/harness.js');
const JetTemp = require('../temp.js');
const C = require('./color-science.js');

const t = JetTest.suite('JetTemp and design tokens');
const ROOT = path.resolve(__dirname, '../../..');
const TOKENS = fs.readFileSync(path.join(ROOT, 'kit/ui/tokens.css'), 'utf8');
const A = JetTemp.ANCHORS;

/* ---------- the colour maths itself, against published values ---------- */
/* Sharma, Wu & Dalal (2005) test data, pairs 1, 7 and 17 */
t.near('CIEDE2000 matches Sharma 2005 pair 1', C.deltaE2000([50, 2.6772, -79.7751], [50, 0, -82.7485]), 2.0425, 1e-4);
t.near('CIEDE2000 matches Sharma 2005 pair 7', C.deltaE2000([50, 0, 0], [50, -1, 2]), 2.3669, 1e-4);
t.near('CIEDE2000 matches Sharma 2005 pair 17', C.deltaE2000([50, 2.5, 0], [73, 25, -18]), 27.1492, 1e-4);
t.near('WCAG contrast black on white is 21', C.contrast('#000000', '#ffffff'), 21, 1e-9);
for (const v of ['protanopia', 'deuteranopia', 'tritanopia']) {
  const w = C.labOf('#ffffff', v);
  t.ok(`CVD ${v} keeps white white (L* ${w[0].toFixed(2)})`, Math.abs(w[0] - 100) < 0.5 && Math.hypot(w[1], w[2]) < 1);
}

/* ---------- anchors exact ---------- */
t.ok('seven anchors at 220, 288, 600, 900, 1400, 1650, 1873 K (g2b)', A.map(a => a.K).join() === '220,288,600,900,1400,1650,1873');
A.forEach((a, i) => t.ok(`css(${a.K}) is anchor ${i} ${a.fill}`, JetTemp.css(a.K) === a.fill));
t.ok('take-off tour unchanged: inlet 288 K is the tree #3f9cff', JetTemp.css(288) === '#3f9cff');
t.ok('take-off tour unchanged: T4 1873 K is the tree #fff1d6', JetTemp.css(1873) === '#fff1d6');
const TREE = ['#2f6fd0', '#3f9cff', '#8fd0ff', '#ffd9a0', '#fff1d6'];
t.ok('five anchors are existing knowledge-tree colours', TREE.every(h => A.some(a => a.fill === h)));
t.ok('clamps below 220 K', JetTemp.css(100) === A[0].fill && JetTemp.css(-5) === A[0].fill);
t.ok('clamps above 1873 K', JetTemp.css(2500) === A[6].fill);
t.ok('NaN gives the coldest colour, no throw', JetTemp.css(NaN) === A[0].fill);
t.ok('interpolates linearly in sRGB (midpoint 288–600 K)', (() => {
  const m = JetTemp.rgb(444), a = C.hex2(A[1].fill), b = C.hex2(A[2].fill);
  return m.every((v, j) => Math.abs(v - (a[j] + b[j]) / 2) < 1e-12);
})());
/* three.js gets linear light, from the same 8-bit colour the CSS shows */
A.forEach(a => {
  const c = JetTemp.color(a.K), want = C.hex2(a.fill).map(C.toLin);
  t.ok(`color(${a.K}) is the linear form of ${a.fill}`, Math.abs(c.r - want[0]) < 1e-12 && Math.abs(c.g - want[1]) < 1e-12 && Math.abs(c.b - want[2]) < 1e-12);
});
t.ok('color(T, target) calls target.setRGB with linear values', (() => {
  let got = null; const tgt = { setRGB(r, g, b) { got = [r, g, b]; return this; } };
  const back = JetTemp.color(1400, tgt), w = C.hex2('#ff7a2e').map(C.toLin);
  return back === tgt && got.every((v, j) => Math.abs(v - w[j]) < 1e-12);
})());

/* ---------- accent is "selected" only (d8a) ---------- */
t.ok('accent #ff4f00 is not an anchor', A.every(a => a.fill !== JetTemp.ACCENT));
{
  let min = Infinity, at = 0;
  for (let T = 220; T <= 1873; T++) { const d = C.dE(JetTemp.css(T), JetTemp.ACCENT); if (d < min) { min = d; at = T; } }
  t.ok(`no temperature colour within ΔE00 8 of the accent (closest ${min.toFixed(1)} at ${at} K)`, min >= 8);
}

/* ---------- monotone lightness ---------- */
const Lstar = T => C.labOf(JetTemp.css(T))[0];
for (let i = 0; i < A.length - 1; i++) {
  const a = A[i].K, b = A[i + 1].K, dir = Math.sign(Lstar(b) - Lstar(a));
  let ok = true, prev = Lstar(a);
  for (let T = a + 1; T <= b; T++) { const L = Lstar(T); if ((L - prev) * dir < -0.05) ok = false; prev = L; }
  t.ok(`L* monotone inside ${a}–${b} K (${Lstar(a).toFixed(1)} → ${Lstar(b).toFixed(1)}), no interpolation bump`, ok);
}
const rising = (ks) => ks.every((k, i) => i === 0 || Lstar(k) > Lstar(ks[i - 1]));
t.ok('cold branch gets lighter with temperature: 220 → 288 → 600 → 900 K', rising([220, 288, 600, 900]));
t.ok('hot branch gets lighter with temperature: 1400 → 1650 → 1873 K (hot-body order)', rising([1400, 1650, 1873]));

/* ---------- contrast ---------- */
const tok = (name, block) => {
  const m = new RegExp('--' + name + ':#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})[;}]').exec(block);
  if (!m) return null;
  const h = m[1].toLowerCase();
  return '#' + (h.length === 3 ? h.split('').map(c => c + c).join('') : h);
};
/* every top-level :root block (media-query and theme-class blocks removed) */
const ROOT1 = (TOKENS.replace(/@media[^{]*\{[^{}]*\{[^}]*\}\}/g, '').match(/:root\{[^}]*\}/g) || []).join('\n');
const DARKBLOCK = (TOKENS.match(/html\.theme-dark\{[^}]*\}/g) || []).join('\n');
const STAGE = tok('stage', ROOT1);
t.ok('stage colour read from tokens.css', STAGE === '#0c0f14');
t.ok('JetTemp light sheets are tokens.css --sheet/--surface/--tile', JetTemp.SHEETS.light.join() === [tok('sheet', ROOT1), tok('surface', ROOT1), tok('tile', ROOT1)].join());
t.ok('JetTemp dark sheets are tokens.css dark --sheet/--surface/--tile and the stage', JetTemp.SHEETS.dark.join() === [tok('sheet', DARKBLOCK), tok('surface', DARKBLOCK), tok('tile', DARKBLOCK), STAGE].join());
const worst = (c, bgs) => Math.min(...bgs.map(b => C.contrast(c, b)));
A.forEach(a => t.ok(`fill ${a.K} K ${a.fill} on the stage ≥ 3:1 for graphics (${C.contrast(a.fill, STAGE).toFixed(2)})`, C.contrast(a.fill, STAGE) >= 3));
A.forEach(a => t.ok(`light-sheet text ${a.K} K ${a.light} ≥ 4.5:1 on every light sheet (min ${worst(a.light, JetTemp.SHEETS.light).toFixed(2)})`, worst(a.light, JetTemp.SHEETS.light) >= 4.5));
A.forEach(a => t.ok(`dark-sheet text ${a.K} K ${a.dark} ≥ 4.5:1 on every dark sheet (min ${worst(a.dark, JetTemp.SHEETS.dark).toFixed(2)})`, worst(a.dark, JetTemp.SHEETS.dark) >= 4.5));
for (const theme of ['light', 'dark']) {
  let min = Infinity, at = 0;
  for (let T = 200; T <= 1900; T++) { const c = worst(JetTemp.text(T, theme), JetTemp.SHEETS[theme]); if (c < min) { min = c; at = T; } }
  t.ok(`text(T, '${theme}') ≥ 4.5:1 at every kelvin 200–1900 (min ${min.toFixed(2)} at ${at} K)`, min >= 4.5);
}
A.forEach(a => t.ok(`text(${a.K}) is the anchor's text variant in both themes`, JetTemp.text(a.K, 'light') === a.light && JetTemp.text(a.K, 'dark') === a.dark));
const FOCUS = tok('focus', ROOT1);
t.ok('focus ring token exists', !!FOCUS);
for (const bg of [STAGE, ...JetTemp.SHEETS.dark, ...JetTemp.SHEETS.light]) {
  const c = C.contrast(FOCUS, bg);
  t.ok(`focus ring ${FOCUS} on ${bg} ≥ 3:1 (${c.toFixed(2)})`, c >= 3);
}

/* ---------- colour-vision deficiency: adjacent anchors stay distinguishable ---------- */
const CVD_MIN = 10;   /* ΔE00 between neighbouring anchors, for every vision type */
for (const v of Object.keys(C.CVD)) {
  const ds = A.slice(1).map((a, i) => C.dE(A[i].fill, a.fill, v));
  const min = Math.min(...ds), i = ds.indexOf(min);
  t.ok(`${v}: every pair of adjacent anchors ΔE00 ≥ ${CVD_MIN} (closest ${A[i].K}/${A[i + 1].K} K at ${min.toFixed(1)})`, min >= CVD_MIN);
}

/* ---------- tokens.css agrees with temp.js ---------- */
A.forEach((a, i) => {
  t.ok(`tokens.css --temp-${i} is ${a.fill}`, tok('temp-' + i, ROOT1) === a.fill);
  t.ok(`tokens.css --s-temp-${i} is ${a.light} (light) and ${a.dark} (theme-dark)`, tok('s-temp-' + i, ROOT1) === a.light && tok('s-temp-' + i, DARKBLOCK) === a.dark);
});
{
  const mediaDark = /@media \(prefers-color-scheme:dark\)\{:root\{[^}]*--s-temp-0[^}]*\}\}/.exec(TOKENS);
  const lightBlock = /html\.theme-light\{[^}]*--s-temp-0[^}]*\}/.exec(TOKENS);
  t.ok('dark --s-temp-* also under prefers-color-scheme:dark', !!mediaDark && A.every((a, i) => tok('s-temp-' + i, mediaDark[0]) === a.dark));
  t.ok('light --s-temp-* also under html.theme-light', !!lightBlock && A.every((a, i) => tok('s-temp-' + i, lightBlock[0]) === a.light));
}
t.ok('cssVars() values all appear in tokens.css', JetTemp.cssVars().split('\n').slice(1, -1).every(l => TOKENS.includes(l.trim())));
t.ok('no --t-* temperature token (that prefix is the motion timings)', !/--t-\d/.test(TOKENS));
for (const [name, want] of [['ctl-h', '44px'], ['bar-h', '52px'], ['fs-min', '14px'], ['fs-body', '16px'], ['fs-h3', '20px'], ['fs-display', '28px'], ['sheet-peek', '120px'], ['side-min', '320px'], ['side-max', '380px']]) {
  t.ok(`--${name} is ${want}`, new RegExp('--' + name + ':' + want + '[;}]').test(ROOT1));
}
t.ok('display size is 36px from 600 px wide', /@media \(min-width:600px\)\{:root\{--fs-display:36px\}\}/.test(TOKENS));
t.ok('spacing 4/8/12/16/24/32', [4, 8, 12, 16, 24, 32].every((v, i) => ROOT1.includes(`--sp-${i + 1}:${v}px`)));
{
  const z = n => +new RegExp('--z-' + n + ':(\\d+)').exec(ROOT1)[1];
  const order = ['stage', 'hint', 'sheet', 'bar', 'panel', 'dialog'];
  t.ok('z-layers: stage < hint < sheet < course bar < all-variables panel < dialogs', order.every((n, i) => i === 0 || z(n) > z(order[i - 1])));
}
t.ok('existing One Breath values unchanged (accent, stage, light sheet)', ROOT1.includes('--accent:#ff4f00') && ROOT1.includes('--stage:#0c0f14') && ROOT1.includes('--sheet:#f7f5f0'));

/* ---------- gradient and GLSL ---------- */
{
  const g = JetTemp.gradient(288, 1873);
  t.ok('gradient(288, 1873) starts and ends at the range colours', g.startsWith('linear-gradient(to right,#3f9cff 0%') && g.endsWith('#fff1d6 100%)'));
  t.ok('gradient places 900 K at its exact fraction', g.includes('#ffd9a0 ' + +((900 - 288) / (1873 - 288) * 100).toFixed(3) + '%'));
}
{
  /* run the GLSL source as JS (vec3 → arrays) and compare with color(T) */
  const V = (...a) => a, op = f => (x, y) => (Array.isArray(x) ? x.map((v, i) => f(v, Array.isArray(y) ? y[i] : y)) : f(x, y));
  const mix = (a, b, f) => a.map((v, i) => v + (b[i] - v) * (Array.isArray(f) ? f[i] : f));
  const step = (e, x) => x.map(v => (v >= e ? 1 : 0)), pow = (x, y) => x.map((v, i) => Math.pow(v, y[i]));
  const src = JetTemp.glsl('jt')
    .replace('vec3 jt(float K){', 'return function(K){')
    .replace('vec3 c;', 'let c;')
    .replace(/vec3\(/g, 'V(')
    .replace('c/12.92', 'op((a,b)=>a/b)(c,12.92)')
    .replace('(c+0.055)/1.055', 'op((a,b)=>a/b)(op((a,b)=>a+b)(c,0.055),1.055)')
    .replace('V(2.4)', 'V(2.4,2.4,2.4)');
  let fn = null; try { fn = new Function('V', 'mix', 'step', 'pow', 'op', src)(V, mix, step, pow, op); } catch (e) { /* reported below */ }
  let worstErr = Infinity;
  if (fn) { worstErr = 0; for (let T = 150; T <= 2000; T += 7) { const g = fn(T), c = JetTemp.rgb(T).map(C.toLin); worstErr = Math.max(worstErr, ...g.map((v, i) => Math.abs(v - c[i]))); } }
  /* compared before 8-bit rounding; the GLSL source carries 5 decimals */
  t.ok(`glsl() gives the linear form of rgb(T) at every 7 K, 150–2000 K (worst ${worstErr.toExponential(1)})`, worstErr < 2e-5);
}

/* ---------- legend ---------- */
{
  const m = JetTemp.legendModel({ min: 288, max: 1873, label: 'Gas temperature' });
  t.ok('legend: ends of the bar are labelled with the range ends', m.ticks[0].K === 288 && m.ticks[m.ticks.length - 1].K === 1873);
  t.ok('legend: every tick sits at its exact fraction of the bar', m.ticks.every(k => Math.abs(k.pos - (k.K - 288) / (1873 - 288)) < 1e-12));
  t.ok('legend: tick colours are css(K)', m.ticks.every(k => k.color === JetTemp.css(k.K)));
  t.ok('legend: K primary with °C secondary', m.ticks[0].primary === '288 K' && m.ticks[0].secondary === '15 °C' && m.ticks[m.ticks.length - 1].secondary === '1600 °C');
  t.ok('legend: unit label in the caption', m.caption === 'Gas temperature (K)');
  t.ok('legend: bar gradient spans the same range as the ticks', m.gradient === JetTemp.gradient(288, 1873));
  t.ok('legend: default ticks are never closer than 12% of the bar', m.ticks.every((k, i) => i === 0 || k.pos - m.ticks[i - 1].pos >= 0.12 - 1e-12));
  /* module 08's bug: labels 20/700/1300 °C on a bar spanning 15–1600 °C. Labels come from the range, so they cannot drift. */
  const c = JetTemp.legendModel({ min: JetTemp.C2K(15), max: JetTemp.C2K(1600), unit: 'C', ticks: [JetTemp.C2K(15), JetTemp.C2K(700), JetTemp.C2K(1600), 99999] });
  t.ok('legend in °C: labels sit where their temperature is on the bar', c.ticks.map(k => k.primary).join() === '15 °C,700 °C,1600 °C' && Math.abs(c.ticks[1].pos - 685 / 1585) < 1e-12);
  t.ok('legend: ticks outside the range are dropped', c.ticks.length === 3);
  t.ok('legend: a reversed range is put in order', JetTemp.legendModel({ min: 1000, max: 300 }).min === 300);
  t.ok('legend: aria text names both units', /288 K \(15 °C\) to 1873 K \(1600 °C\)/.test(m.aria));
}
{
  /* render into a minimal DOM */
  function el(tag) {
    return { tagName: tag, children: [], attrs: {}, dataset: {}, className: '', _text: null, ownerDocument: doc,
      get firstChild() { return this.children[0] || null; },
      appendChild(c) { this.children.push(c); return c; }, removeChild(c) { this.children.splice(this.children.indexOf(c), 1); },
      setAttribute(k, v) { this.attrs[k] = String(v); },
      set textContent(v) { this._text = String(v); this.children = []; },
      get textContent() { return this._text != null ? this._text : this.children.map(c => c.textContent).join(' '); } };
  }
  const doc = { createElement: el };
  const host = el('div'); host.appendChild(el('span'));
  const m = JetTemp.legend(host, { min: 220, max: 1873 });
  const fig = host.children[0];
  t.ok('legend(): replaces the host content with one figure', host.children.length === 1 && fig.tagName === 'figure' && fig.className === 'jet-temp-legend');
  t.ok('legend(): role img with the aria label', fig.attrs.role === 'img' && fig.attrs['aria-label'] === m.aria);
  t.ok('legend(): caption, bar, then one element per tick', fig.children[0].tagName === 'figcaption' && fig.children[1].attrs.style.includes(m.gradient) && fig.children[2].children.length === m.ticks.length);
  t.ok('legend(): tick text is K then °C', fig.children[2].children[0].textContent === '220 K -53 °C');
  t.ok('legend(): styled with kit tokens (sheet ink, line, mono font)', /var\(--s-ink\)/.test(JSON.stringify(fig)) && fig.children[1].attrs.style.includes('var(--s-line)'));
  const srcText = fs.readFileSync(path.join(ROOT, 'kit/ui/temp.js'), 'utf8');
  t.ok('temp.js never writes innerHTML', !/innerHTML/.test(srcText));
}

const r = t.done(true);
process.exitCode = r.failed ? 1 : 0;
