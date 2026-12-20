/* The quantity colours in kit/ui/tokens.css (--q-*, --s-q-*): every one is defined in each block, readable as text
   (AA 4.5:1) on the dark stage and on every sheet colour in both themes, and distinct from the accent and focus.
   Run: node kit/ui/test/quantity.test.js */
'use strict';
const fs = require('fs'), path = require('path');
const T = fs.readFileSync(path.join(__dirname, '..', 'tokens.css'), 'utf8');
let pass = 0, fail = 0;
const ok = (name, c) => { if (c) pass++; else { fail++; console.log('FAIL ' + name); } };
const Q = ['blade', 'swirl', 'axial', 'rel'];
const block = sel => { const i = T.lastIndexOf(sel); return i < 0 ? '' : T.slice(i, T.indexOf('}', i)); };
const val = (b, k) => (b.match(new RegExp('--' + k + ':(#[0-9a-f]{6})')) || [])[1];
const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(x => x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const qi = T.indexOf('Quantity colours'), qroot = T.slice(T.indexOf(':root{', qi), T.indexOf('}', T.indexOf(':root{', qi)));
const media = T.slice(T.indexOf('prefers-color-scheme:dark', qi)), mroot = media.slice(0, media.indexOf('}'));
const light = block('html.theme-light{--s-q'), dark = block('html.theme-dark{--s-q');
const stage = '#0c0f14', lightSheets = ['#ffffff', '#f7f5f0', '#efebe3'], darkSheets = ['#14171c', '#1c2027', '#242932'];
for (const q of Q) {
  const s = val(qroot, 'q-' + q), sl = val(qroot, 's-q-' + q), sm = val(mroot, 's-q-' + q), tl = val(light, 's-q-' + q), td = val(dark, 's-q-' + q);
  ok(`--q-${q} and --s-q-${q} defined in :root, the dark media block, theme-light and theme-dark`, s && sl && sm && tl && td);
  if (!(s && sl && sm && tl && td)) continue;
  ok(`theme-light --s-q-${q} equals the :root light value`, tl === sl);
  ok(`theme-dark --s-q-${q} equals the dark media value`, td === sm);
  ok(`--q-${q} is AA text on the stage (${cr(s, stage).toFixed(2)})`, cr(s, stage) >= 4.5);
  lightSheets.forEach(b => ok(`--s-q-${q} light is AA on ${b} (${cr(sl, b).toFixed(2)})`, cr(sl, b) >= 4.5));
  darkSheets.forEach(b => ok(`--s-q-${q} dark is AA on ${b} (${cr(sm, b).toFixed(2)})`, cr(sm, b) >= 4.5));
  ok(`--q-${q} is not the accent or the focus colour`, !['#ff4f00', '#ff7a3d', '#8a63ff'].includes(s));
}
const all = Q.map(q => val(qroot, 'q-' + q));
ok('the four stage quantity colours are distinct', new Set(all).size === 4);
console.log(`quantity colours: ${pass} passed, ${fail} failed`);
process.exitCode = fail ? 1 : 0;
