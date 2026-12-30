/* m4 pictures · P.hook, the lever goes forward: the fuel jumps at once, the shaft speed needs seconds. P.stall, two ways the air gives up.
   P.bleed, the bleed valve. All three are drawn, not computed; the bleed share is calc.js's. */
(function () {
'use strict';
const M = window.M4, P = window.M4P, { txt, arr, cue, svg, f, mid, end, hot } = P;
/* data-obj names a thing, data-by its label: the layout check follows both in a narrow column (kit/lesson/test/layout.mjs, L10) */
const by = (o, t) => t.replace('<text ', `<text data-by="${o}" `);
const dial = (x, t, a, cls) => { const p = (d, r) => `${P.r1(x + r * Math.cos(d * Math.PI / 180))} ${P.r1(178 - r * Math.sin(d * Math.PI / 180))}`; return `<g data-obj="${cls}"><path d="M${p(200, 76)}A76 76 0 1 1 ${p(-20, 76)}" class="ln2"/>${[200, 156, 112, 68, 24, -20].map(d => `<path d="M${p(d, 66)}L${p(d, 76)}" class="ln2"/>`).join('')}<g class="${cls}" style="transform-origin:${x}px 178px"><path d="M${x} 178L${p(a, 58)}" class="edge"/></g><circle cx="${x}" cy="178" r="8" class="solid"/></g>${by(cls, txt(x, 242, t, 'b', mid))}`; };
/* 0: 30 % thrust. 1: the lever. 2: fuel. 3: rotor */
P.hook = svg(640, 270, 'A thrust lever and two dials. The lever goes forward. The fuel needle jumps up at once. The needle of the shaft speed creeps up slowly.',
  `<g data-obj="lever">${cue(0, `<path d="M40 214H176" class="ln"/><path d="M52 214A64 64 0 0 1 164 214" class="soft"/>`)}<g class="lever" style="transform-origin:108px 206px"><path d="M108 206V96" class="edge" style="stroke-width:9"/><rect x="82" y="72" width="52" height="28" rx="8" class="solid"/></g></g>${cue(1, by('lever', txt(108, 246, 'thrust lever', 'b', mid)))}
   ${cue(2, dial(320, 'fuel', 150, 'fuel'))}${cue(3, dial(530, 'shaft speed', 150, 'shaft'))}`,
  { css: '.lever{transform:rotate(26deg)}.fuel{transform:rotate(128deg)}.shaft{transform:rotate(30deg)}@media (prefers-reduced-motion:no-preference){.lever{animation:m4lev 7s ease-in-out infinite}.fuel{animation:m4fuel 7s ease-out infinite}.shaft{animation:m4shaft 7s linear infinite}}@keyframes m4lev{0%,12%{transform:rotate(-22deg)}18%,94%{transform:rotate(26deg)}100%{transform:rotate(-22deg)}}@keyframes m4fuel{0%,15%{transform:rotate(0)}20%,94%{transform:rotate(128deg)}100%{transform:rotate(0)}}@keyframes m4shaft{0%,18%{transform:rotate(0)}94%{transform:rotate(72deg)}100%{transform:rotate(0)}}' });
/* 1: the patch runs round. 3: the whole flow turns back */
{ const cx = 160, cy = 136, R = 96, r0 = 42, blades = Array.from({ length: 20 }, (_, i) => { const a = i * Math.PI / 10; return `M${P.r1(cx + r0 * Math.cos(a))} ${P.r1(cy + r0 * Math.sin(a))}L${P.r1(cx + R * Math.cos(a + .12))} ${P.r1(cy + R * Math.sin(a + .12))}`; }).join(''), a = .55, at = (d, r) => `${P.r1(cx + r * Math.cos(d))} ${P.r1(cy + r * Math.sin(d))}`;
  P.stall = svg(640, 290, 'Two pictures. Left, a compressor seen from the front: a patch of air that has given up runs round the ring. Right, the compressor from the side: the whole flow turns back towards the inlet.',
    `<circle cx="${cx}" cy="${cy}" r="${R}" class="ln2"/><circle cx="${cx}" cy="${cy}" r="${r0}" class="ln2"/><path d="${blades}" class="thinner"/>${cue(1, `<g class="patch" style="transform-origin:${cx}px ${cy}px"><path d="M${at(-a, R)}A${R} ${R} 0 0 1 ${at(a, R)}L${at(a, r0)}A${r0} ${r0} 0 0 0 ${at(-a, r0)}Z" class="slow"/></g>`)}${cue(2, txt(cx, 274, 'rotating stall', 'b', mid))}
     ${cue(3, `<path d="M360 56L600 96M360 216L600 176" class="ln"/><path d="M360 112L600 124V148L360 160Z" class="soft"/>${arr(580, 110, 392, 86)}${arr(580, 162, 392, 186)}`)}${cue(4, txt(480, 274, 'surge', 'b', mid))}`,
    { css: '@media (prefers-reduced-motion:no-preference){.patch{animation:m4run 5s linear infinite}}@keyframes m4run{to{transform:rotate(360deg)}}' }); }
/* 0: the valve lets air out. 1: less is left. 3: the number. The question: the price */
P.bleed = svg(640, 256, `Air leaves the compressor. A valve lets ${f(M.A.SHOW_B * 100)} percent of it out before the burner. The rest goes on through the burner to the turbine.`,
  `<path d="M20 78H250V34M290 34V78H620M20 178H620" class="ln"/>${txt(30, 214, 'compressor', 'k')}${txt(350, 214, 'burner', 'k')}${txt(620, 214, 'turbine', 'k', end)}<path d="M400 160Q388 134 408 112Q410 128 424 122Q436 146 420 160Z" style="fill:${hot(M.LO.T4)};stroke:none"/>
   ${arr(40, 128, 170, 128)}${cue(0, `${arr(270, 118, 270, 22)}${txt(306, 32, 'bleed valve', 'b')}`)}${cue(1, `${arr(470, 128, 590, 128)}`)}${cue(3, `${txt(306, 62, `${f(M.A.SHOW_B * 100)} %`)}`)}`);
})();
