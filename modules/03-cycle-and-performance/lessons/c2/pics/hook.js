/* c2 pictures · the same fire twice. P.hook (steps 1 and 2): in the open air, then inside ESN 011's core; the bars say what
   each makes. P.eta (step 8): the core again, its bar split into work and heat thrown away once the question is answered.
   A cutaway drawing of the core, not to scale; every metal-free part is filled with JetTemp at the ideal loop's temperatures. */
(function () {
'use strict';
const C = window.C2, P = window.C2P, T = window.JetTemp, { cue, txt, svg, f } = P;
const Qf = f(C.Q), BW = 214, BX = 250;
const flame = (x, y, s, cls = '') => `<g class="${cls}" transform="translate(${x} ${y}) scale(${s})"><g class="flick"><path d="M0 0C-26 -8 -28 -34 -12 -52C-12 -40 -4 -38 -2 -46C0 -60 -6 -70 4 -84C6 -66 26 -50 24 -26C23 -10 14 -2 0 0Z" fill="${T.css(1400)}"/><path class="flick2" d="M1 -3C-12 -8 -12 -24 -3 -34C0 -24 12 -26 11 -14C10 -7 7 -4 1 -3Z" fill="${T.css(1650)}"/></g></g>`;
/* the core along its axis: compressor (tall to short), combustor, turbine and nozzle (short to tall) */
const core = (x, y) => { const X = v => x + v, top = [[0, 46], [84, 17], [92, 25], [128, 25], [134, 17], [184, 40], [206, 30]];
  const poly = [...top.map(([a, h]) => `${X(a)} ${y - h}`), ...top.slice().reverse().map(([a, h]) => `${X(a)} ${y + h}`)].join('L');
  const g = `<linearGradient id="c2core" gradientUnits="userSpaceOnUse" x1="${X(0)}" y1="0" x2="${X(206)}" y2="0">${[[0, C.L.T2], [.41, C.L.T3], [.53, 1400], [.62, C.L.T4], [.66, C.L.T4], [1, C.L.T9]].map(([o, t]) => `<stop offset="${o}" stop-color="${T.css(t)}"/>`).join('')}</linearGradient>`;
  const hAt = v => { for (let i = 1; i < top.length; i++) if (v <= top[i][0]) { const [a, p] = top[i - 1], [b, q] = top[i]; return p + (q - p) * (v - a) / (b - a); } return 30; };
  const bl = [...[8, 20, 32, 44, 56, 67, 77].map(v => [v, hAt(v)]), ...[142, 154, 167, 180].map(v => [v, hAt(v)])].map(([v, h]) => `<line x1="${X(v)}" y1="${(y - h + 2).toFixed(1)}" x2="${X(v)}" y2="${(y + h - 2).toFixed(1)}" class="blade spin"/>`).join('');
  /* the air: three streams of short dashes that follow the walls, slow at the front and drawn at one gentle pace */
  const air = [-.55, 0, .55].map((k, i) => `<path class="air" style="animation-delay:${-i * .37}s" d="M${top.map(([a, h]) => `${X(a)} ${(y + k * h).toFixed(1)}`).join('L')}"/>`).join('');
  return { g, h: `<path d="M${poly}Z" fill="url(#c2core)"/>${bl}${air}<rect class="glow" x="${X(94)}" y="${y - 23}" width="34" height="46" rx="8" fill="${T.css(1650)}"/><path d="M${poly}Z" class="shell"/>` }; };
const heatBar = (y, inner = '') => `<rect x="${BX}" y="${y}" width="${BW}" height="26" class="heat"/>${inner}<rect x="${BX}" y="${y}" width="${BW}" height="26" class="ln2"/>`;
/* the picture's own gentle loop: the flame flickers from its base, the blades turn, the air flows through and the fire glows.
   Without motion (reduced motion) the same picture stands still, whole. */
const MOVE = `svg.c2.c2 .air{fill:none;stroke:var(--tri-1,var(--ink));stroke-opacity:.75;stroke-width:2;stroke-linecap:round;stroke-dasharray:9 21}svg.c2.c2 .glow{opacity:.25}svg.c2.c2 .spin{stroke-dasharray:14 3}
@media (prefers-reduced-motion:no-preference){svg.c2.c2 .air{animation:c2air 1.5s linear infinite}svg.c2.c2 .spin{animation:c2spin 1.1s linear infinite}svg.c2.c2 .glow{animation:c2glow 2.2s ease-in-out infinite alternate}svg.c2.c2 .flick{transform-origin:0 0;animation:c2flick 1.7s ease-in-out infinite alternate}svg.c2.c2 .flick2{transform-origin:0 0;animation:c2flick 1.1s ease-in-out infinite alternate-reverse}}
@keyframes c2air{to{stroke-dashoffset:-60}}@keyframes c2spin{to{stroke-dashoffset:-17}}@keyframes c2glow{from{opacity:.12}to{opacity:.5}}@keyframes c2flick{0%{transform:none}35%{transform:scale(.96,.93) skewX(2deg)}70%{transform:scale(1.02,.97) skewX(-2deg)}100%{transform:scale(.98,.9)}}`;
const K = core(14, 252);
P.hook = svg(480, 330, `The same ${Qf} megawatt fire twice. In the open air it makes hot air and no work. Inside ESN 011’s core, between the compressor and the turbine, part of the heat becomes work. How much is the question.`,
  `${cue(0, `${flame(104, 128, 1.05)}<path class="ln2" d="M70 132H138"/>${txt(BX, 40, `${f(C.Wf, 2)} kg/s of fuel`)}`)}
  ${cue(1, `${heatBar(54)}${txt(BX, 106, `${Qf} MW of heat`, 'b')}`)}
  ${cue(2, `${txt(104, 28, 'in the open', 'k', 'middle')}${txt(BX, 136, 'work: 0', 'b')}`)}
  ${cue(3, `<path class="ax" d="M10 168H470"/>${K.h}${txt(116, 324, 'in ESN 011’s core', 'k', 'middle')}${heatBar(222)}${txt(BX, 212, 'the same heat')}`)}
  ${cue(4, txt(BX, 276, 'part becomes work', 'b'))}`, { defs: K.g, css: MOVE });
{
  const K2 = core(14, 120), w = BW * C.L.eta;
  P.eta = svg(480, 236, `ESN 011’s core and its ${Qf} megawatts of heat as a bar. The share that a perfect core turns into work is the question.`,
    `${K2.h}${txt(116, 200, `pressure ratio ${f(C.OPR)}`, 'k', 'middle')}
    ${txt(BX, 60, `${Qf} MW of heat`)}<g class="q0">${heatBar(76)}${txt(BX, 134, 'work: ? %', 'b')}</g>
    <g class="q1">${heatBar(76, `<rect x="${BX}" y="76" width="${w.toFixed(1)}" height="26" class="solid"/><rect x="${(BX + w).toFixed(1)}" y="76" width="${(BW - w).toFixed(1)}" height="26" fill="url(#c2h0)"/>`)}${txt(BX, 134, `work: ${f(C.etaPct, 1)} %`, 'b')}${txt(BX, 162, `that is ${f(C.Qwork, 1)} MW`)}${txt(BX, 194, `thrown away: ${f(C.Qlost, 1)} MW`, 'k')}</g>`,
    { defs: K2.g + P.hatchDef('c2h0'), css: MOVE, done: `A perfect core at pressure ratio ${f(C.OPR)} turns ${f(C.etaPct, 1)} percent of the heat, ${f(C.Qwork, 1)} of the ${Qf} megawatts, into work and throws ${f(C.Qlost, 1)} away.` });
}
})();
