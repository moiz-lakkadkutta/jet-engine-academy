/* c2 pictures · the same fire twice. P.hook (steps 1 and 2): in the open air, then inside ESN 011's core; the bars say what
   each makes. P.eta (step 8): the core again, its bar split into work and heat thrown away once the question is answered.
   A cutaway drawing of the core, not to scale; every part the air touches is coloured with JetTemp at the ideal loop's temperatures. */
(function () {
'use strict';
const C = window.C2, P = window.C2P, T = window.JetTemp, { cue, txt, svg, f } = P;
const Qf = f(C.Q), BW = 214, BX = 250;
/* metal: one family of greys mixed from the stage's own ink and ground, lit from the upper left */
const mt = v => `color-mix(in srgb,var(--tri-1,var(--ink)) ${v}%,var(--stage,var(--surface)))`;
const lin = (id, at, stops) => `<linearGradient id="${id}" ${at}>${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const US = (x1, y1, x2, y2) => `gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"`;
/* a pan of burning fuel: a steel pan with a rim, three tongues of flame and a glow, base at (0, 0) */
const FIRE = lin('c2-fo', 'x1="0" y1="1" x2="0" y2="0"', [[0, T.css(1750)], [.45, T.css(1400)], [1, T.css(1150)]]) + lin('c2-fi', 'x1="0" y1="1" x2="0" y2="0"', [[0, T.css(2100)], [1, T.css(1700)]])
  + lin('c2-pan', 'x1="0" y1="0" x2="1" y2="0"', [[0, mt(48)], [.22, mt(88)], [.6, mt(42)], [1, mt(20)]]) + `<radialGradient id="c2-fg"><stop offset="0" stop-color="${T.css(1400)}" stop-opacity=".42"/><stop offset="1" stop-color="${T.css(1400)}" stop-opacity="0"/></radialGradient>`;
const tongue = 'M0 0C-17 -4 -20 -22 -11 -38C-8 -46 -4 -52 -5 -66C6 -54 16 -40 16 -22C16 -8 9 -1 0 0Z';
const fire = (x, y) => `<g transform="translate(${x} ${y})"><ellipse class="glow" cx="0" cy="-38" rx="84" ry="56" fill="url(#c2-fg)"/>
  <ellipse cx="0" cy="0" rx="50" ry="8" fill="${mt(16)}"/><g fill="url(#c2-fo)"><path d="${tongue}" transform="translate(-23 1) scale(.86 .82)"/><path d="${tongue}" transform="translate(24 1) scale(-.86 .76)"/></g>
  <g class="flick"><path d="${tongue}" transform="translate(0 4) scale(1.32 1.24)" fill="url(#c2-fo)"/><path d="${tongue}" transform="translate(1 3) scale(.68 .6)" fill="url(#c2-fi)"/></g>
  <path d="M-52 0A52 9 0 0 0 52 0L45 14Q0 25 -45 14Z" fill="url(#c2-pan)"/><path d="M-52 0A52 9 0 0 0 52 0" fill="none" stroke="${mt(92)}" stroke-width="2"/></g>`;
/* ESN 011's core cut open along its axis, not to scale: the casing's cut walls, the compressor's blade rows closing up to the
   burner, the turbine's opening out, and the drum on the shaft. Air in the cut gas path carries the perfect loop's temperatures. */
const Ro = [[0, 46], [46, 34], [92, 25], [100, 31], [130, 31], [136, 27], [186, 40], [206, 34]], Ri = [[0, 24], [46, 21], [92, 17], [100, 15], [130, 15], [136, 17], [186, 21], [206, 18]], Rw = [[2, 54], [50, 43], [90, 36], [115, 40], [140, 38], [186, 48], [207, 39]];
/* a smooth wall through the points of t (Catmull-Rom), so the casing curves instead of turning corners */
const lerp = (t, v) => { for (let i = 1; i < t.length; i++) if (v <= t[i][0]) { const [a, p] = t[i - 1], [b, q] = t[i]; const u = (v - a) / (b - a), h = b - a, m = j => j < 1 || j > t.length - 2 ? 0 : (t[j + 1][1] - t[j - 1][1]) / (t[j + 1][0] - t[j - 1][0]); return p * (1 + 2 * u) * (1 - u) ** 2 + h * m(i - 1) * u * (1 - u) ** 2 + q * u * u * (3 - 2 * u) + h * m(i) * u * u * (u - 1); } return t[t.length - 1][1]; };
const along = (t, a = 0, b = 206) => Array.from({ length: 25 }, (_, i) => { const v = a + (b - a) * i / 24; return [v, lerp(t, v)]; });
const n1 = v => +v.toFixed(1), at = (s, l) => l.map(([v, h]) => `${n1(v)} ${n1(s * h)}`).join('L');
const core = (x, y) => { const both = h => h(-1) + h(1);
  const g = lin('c2-gas', US(0, 0, 206, 0), [[0, C.L.T2], [.45, C.L.T3], [.53, 1400], [.62, C.L.T4], [.67, C.L.T4], [1, C.L.T9]].map(([o, t]) => [o, T.css(t)])) + lin('c2-drum', US(0, -24, 0, 24), [[0, mt(44)], [.25, mt(92)], [.55, mt(52)], [1, mt(16)]])
    + lin('c2-wt', US(0, -56, 0, -26), [[0, mt(86)], [.5, mt(50)], [1, mt(28)]]) + lin('c2-wb', US(0, 26, 0, 56), [[0, mt(46)], [1, mt(18)]]) + `<radialGradient id="c2-bg"><stop offset="0" stop-color="${T.css(1500)}" stop-opacity=".75"/><stop offset="1" stop-color="${T.css(1500)}" stop-opacity="0"/></radialGradient>`;
  const row = (v, w, f) => `<path d="${both(s => `M${at(s, [[v, lerp(Ri, v)], [v + .8, lerp(Ro, v + .8)], [v + w - .8, lerp(Ro, v + w - .8)], [v + w, lerp(Ri, v + w)]])}Z`)}" fill="${f}"/>`;
  const rows = [5, 14, 23, 32, 41, 50, 59, 68, 77, 85].map((v, i) => row(v, 4.6, mt(i % 2 ? 40 : 84))).join('') + [139, 149, 159, 169, 179].map((v, i) => row(v, 5.4, mt(i % 2 ? 84 : 40))).join('');
  const gas = both(s => `<path d="M${at(s, along(Ro))}L${at(s, along(Ri).reverse())}Z" fill="${mt(9)}"/><path d="M${at(s, along(Ro))}L${at(s, along(Ri).reverse())}Z" fill="url(#c2-gas)" opacity=".34"/>`);
  const mid = k => [[-12, lerp(Ri, 0) + k * 22], ...along(Ri).map(([v]) => [v, lerp(Ri, v) + k * (lerp(Ro, v) - lerp(Ri, v))]), [219, 18 + k * 14]];
  const air = both(s => [.5].map((k, i) => `<path class="air" style="animation-delay:${-(i * .7 + (s > 0 ? .35 : 0))}s" stroke="url(#c2-gas)" d="M${at(s, mid(k))}"/>`).join(''));
  const wall = both(s => `<path d="M${at(s, [[-3, 47], ...along(Rw, 2, 207), ...along(Ro).reverse()])}Z" fill="url(#${s < 0 ? 'c2-wt' : 'c2-wb'})"/>`);
  const burn = both(s => `<ellipse class="glow" cx="115" cy="${s * 23}" rx="24" ry="15" fill="url(#c2-bg)"/><rect x="101" y="${s * 23 - 6}" width="28" height="12" rx="6" fill="${mt(14)}" stroke="${mt(72)}" stroke-width="1.2"/><path class="flick3" d="M105 ${s * 23}Q112 ${s * 23 - 6} 126 ${s * 23}Q112 ${s * 23 + 6} 105 ${s * 23}Z" fill="${T.css(1900)}"/>`);
  const drum = `<path d="M-9 0Q-7 -19 0 -24L${at(-1, along(Ri))}Q217 -11 222 0Q217 11 206 18L${at(1, along(Ri).reverse())}L0 24Q-7 19 -9 0Z" fill="url(#c2-drum)"/><path class="spin" d="M46 -21V21M92 -17V17M136 -17V17M186 -21V21"/>`;
  return { g, h: `<g transform="translate(${x} ${y})">${gas}${rows}${air}${burn}${drum}${wall}</g>` }; };
const heatBar = (y, inner = '') => `<rect x="${BX}" y="${y}" width="${BW}" height="26" class="heat"/>${inner}<rect x="${BX}" y="${y}" width="${BW}" height="26" class="ln2"/>`;
/* the picture's own gentle loop: the flames flicker from their base, the shaft's bolts turn, and the air runs through the core,
   blue in front of the squeeze and hot behind the fire. Without motion (reduced motion) the same picture stands still, whole. */
const MOVE = `svg.c2.c2 .air{fill:none;stroke-width:3;stroke-linecap:round;stroke-dasharray:9 21}svg.c2.c2 .spin{fill:none;stroke:var(--stage,var(--surface));stroke-width:2;stroke-dasharray:4 5}svg.c2.c2 :is(.flick,.flick3){transform-box:fill-box;transform-origin:50% 100%}svg.c2.c2 .flick3{transform-origin:0 50%}
@media (prefers-reduced-motion:no-preference){svg.c2.c2 .air{animation:c2air 1.8s linear infinite}svg.c2.c2 .spin{animation:c2spin .9s linear infinite}svg.c2.c2 .glow{animation:c2glow 2.2s ease-in-out infinite alternate}svg.c2.c2 g.flick{animation:c2flick 1.7s ease-in-out infinite alternate}svg.c2.c2 .flick3{animation:c2flick 1.3s ease-in-out infinite alternate-reverse}}
@keyframes c2air{to{stroke-dashoffset:-60}}@keyframes c2spin{to{stroke-dashoffset:-9}}@keyframes c2glow{from{opacity:.7}to{opacity:1}}@keyframes c2flick{0%{transform:none}35%{transform:scale(.96,.93) skewX(2deg)}70%{transform:scale(1.02,.97) skewX(-2deg)}100%{transform:scale(.98,.9)}}`;
const K = core(14, 252);
P.hook = svg(480, 330, `The same ${Qf} megawatt fire twice. In the open air it makes hot air and no work. Inside ESN 011’s core, between the compressor and the turbine, part of the heat becomes work. How much is the question.`,
  `${cue(0, `${fire(104, 124)}${txt(BX, 40, `${f(C.Wf, 2)} kg/s of fuel`)}`)}
  ${cue(1, `${heatBar(54)}${txt(BX, 106, `${Qf} MW of heat`, 'b')}`)}
  ${cue(2, `${txt(104, 28, 'in the open', 'k', 'middle')}${txt(BX, 136, 'work: 0', 'b')}`)}
  ${cue(3, `<path class="ax" d="M10 168H470"/>${K.h}${txt(116, 324, 'in ESN 011’s core', 'k', 'middle')}${heatBar(222)}${txt(BX, 212, 'the same heat')}`)}
  ${cue(4, txt(BX, 276, 'part becomes work', 'b'))}`, { defs: FIRE + K.g, css: MOVE });
{
  const K2 = core(14, 120), w = BW * C.L.eta;
  P.eta = svg(480, 236, `ESN 011’s core and its ${Qf} megawatts of heat as a bar. The share that a perfect core turns into work is the question.`,
    `${K2.h}${txt(116, 200, `pressure ratio ${f(C.OPR)}`, 'k', 'middle')}
    ${txt(BX, 60, `${Qf} MW of heat`)}<g class="q0">${heatBar(76)}${txt(BX, 134, 'work: ? %', 'b')}</g>
    <g class="q1">${heatBar(76, `<rect x="${BX}" y="76" width="${w.toFixed(1)}" height="26" class="solid"/><rect x="${(BX + w).toFixed(1)}" y="76" width="${(BW - w).toFixed(1)}" height="26" fill="url(#c2h0)"/>`)}${txt(BX, 134, `work: ${f(C.etaPct, 1)} %`, 'b')}${txt(BX, 162, `that is ${f(C.Qwork, 1)} MW`)}${txt(BX, 194, `thrown away: ${f(C.Qlost, 1)} MW`, 'k')}</g>`,
    { defs: K2.g + P.hatchDef('c2h0'), css: MOVE, done: `A perfect core at pressure ratio ${f(C.OPR)} turns ${f(C.etaPct, 1)} percent of the heat, ${f(C.Qwork, 1)} of the ${Qf} megawatts, into work and throws ${f(C.Qlost, 1)} away.` });
}
})();
