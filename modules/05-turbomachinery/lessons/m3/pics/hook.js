/* m3 pictures · P.hook, the opening: the high-pressure shaft with its casing cut open. Eleven compressor rotors turn at the
   front, two turbine rotors at the back, on one shaft. Radii are to one scale: the mean radius (0.34 m and 0.41 m) and each
   compressor blade's height come from calc.js; the turbine's blade height and all lengths along the shaft are drawn, not computed.
   The loop: every rotor's blades pass by at the same speed (one shaft), one blade gap per loop, so there is no seam; the air's
   dots move one gap. The air is coloured by its temperature (--temp-*), cool at the front and hot at the back.
   0: the shaft. 1: the turbine. 2: the compressor. 3, 4: the two counts. */
(function () {
'use strict';
const M = window.M3, P = window.M3P, { txt, cue, svg, f, r1, mid } = P;
const CY = 158, S = 228, X0 = 34, PX = 21, RW = 12, XT = [352, 384], WT = 17, HT = 0.052;
/* each label names the object it stands beside: the player then leaves it there, in any column width */
const by = (o, t, side) => t.replace('<text ', `<text data-by="${o}" data-side="${side}" `);
/* in a narrow picture column (Review, Practise and Do on a small laptop) the player draws the letters larger: the labels then stand a little
   farther from the casing. It asks for the column's own width, not the window's */
const NARROW = `:is(.pic,.u-fig):has(> svg.m3 [data-side]){container:m3-pic/inline-size}@container m3-pic (max-width:360px){svg.m3.m3 [data-side=lo]{translate:0 24px}svg.m3.m3 [data-side=hi]{translate:0 -10px}}`;
const rm = M.A.RM * S, rt = M.hpt.r * S;
const comp = M.stages.map((s, i) => ({ x: X0 + i * PX, tip: rm + s.h * S / 2, hub: rm - s.h * S / 2 }));
/* only the blades that fit, and one more for the loop: the player measures the parts, cropped or not, when it places a label */
const edges = (w, h) => Array.from({ length: Math.ceil((h + 3) / 9) + 1 }, (_, i) => `M0 ${i * 9 - 9}L${w} ${i * 9 - 3}`).join('');
/* one rotor from the side: a column of blade edges that moves down, shaded round like a drum */
const rotor = (x, w, tip, cls = '') => `<svg x="${r1(x)}" y="${r1(CY - tip)}" width="${w}" height="${r1(2 * tip)}" overflow="hidden"><rect width="${w}" height="${r1(2 * tip)}" fill="url(#m3${cls}bed)"/><path class="turn" d="${edges(w, 2 * tip)}" fill="none" stroke="#2b3038" stroke-width="2.6"/><rect width="${w}" height="${r1(2 * tip)}" fill="url(#m3sh)"/></svg>`;
const wall = (s) => { const y = r => r1(CY - s * r), T = comp.map(c => `L${r1(c.x + RW / 2)} ${y(c.tip + 5)}`).join(''), O = 122;
  return `<path d="M14 ${y(comp[0].tip + 9)}${T}L${X0 + 11 * PX + 8} ${y(comp[10].tip + 5)}Q300 ${y(comp[10].tip + 6)} 312 ${y(104)}L338 ${y(rt + 12)}H410V${y(rt + 20)}H336L306 ${y(O - 6)}Q270 ${y(102)} ${X0 + 11 * PX} ${y(comp[10].tip + 13)}L${r1(comp[5].x)} ${y(comp[5].tip + 13)}L14 ${y(comp[0].tip + 18)}Z" fill="url(#m3met)" stroke="none"/>`; };
const vanes = s => comp.map((c, i) => { const n = comp[i + 1] || c, h = Math.max(n.tip - n.hub, 5); return `<rect x="${r1(c.x + RW + 2)}" y="${r1(s > 0 ? CY - n.tip - 4 : CY + n.tip + 4 - h)}" width="4.5" height="${r1(h)}" fill="url(#m3van)"/>`; }).join('');
const flow = s => { const y = r => r1(CY - s * r); return `<path d="M-6 ${y(rm)}H${X0 + 11 * PX}Q300 ${y(rm)} 318 ${y(rm + 8)}T346 ${y(rt)}H446" class="lane"/>`; };
P.hook = svg(460, 316, `ESN 011’s high-pressure shaft, with its casing cut open. At the front, the compressor this lesson designs: ${f(M.N)} rows of moving blades that get shorter towards the back. At the back, a turbine with ${f(M.hpt.n)} rows of moving blades. All of them turn together on one shaft, and air flows through from left to right.`,
  `<defs><linearGradient id="m3met" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#d9d8d2"/><stop offset=".5" stop-color="#8b9098"/><stop offset="1" stop-color="#4a515c"/></linearGradient>
   <linearGradient id="m3van" x1="0" x2="1"><stop offset="0" stop-color="#6d747f"/><stop offset="1" stop-color="#3c424c"/></linearGradient>
   <linearGradient id="m3bed" x1="0" x2="1"><stop offset="0" stop-color="#59606b"/><stop offset=".4" stop-color="#a5a9ae"/><stop offset="1" stop-color="#3c424c"/></linearGradient>
   <linearGradient id="m3hbed" x1="0" x2="1"><stop offset="0" stop-color="#59606b"/><stop offset=".4" stop-color="#a5a9ae"/><stop offset="1" stop-color="#3c424c"/></linearGradient>
   <linearGradient id="m3sh" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#0c0f14" stop-opacity=".72"/><stop offset=".3" stop-color="#fff" stop-opacity=".2"/><stop offset=".55" stop-color="#0c0f14" stop-opacity=".12"/><stop offset="1" stop-color="#0c0f14" stop-opacity=".82"/></linearGradient>
   <linearGradient id="m3drum" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#3c424c"/><stop offset=".3" stop-color="#c9c9c4"/><stop offset=".55" stop-color="#8b9098"/><stop offset="1" stop-color="#2b3038"/></linearGradient>
   <linearGradient id="m3air" gradientUnits="userSpaceOnUse" x1="0" x2="450" y1="0" y2="0"><stop offset="0" stop-color="var(--temp-1)" stop-opacity="0"/><stop offset=".08" stop-color="var(--temp-1)"/><stop offset=".6" stop-color="var(--temp-3)"/><stop offset=".72" stop-color="var(--temp-5)"/><stop offset=".92" stop-color="var(--temp-4)"/><stop offset="1" stop-color="var(--temp-4)" stop-opacity="0"/></linearGradient></defs>
   ${cue(0, `<rect x="24" y="${CY - 16}" width="404" height="32" rx="6" fill="url(#m3drum)"/><path d="M${X0 - 6} ${r1(CY - comp[0].hub)}${comp.map(c => `L${r1(c.x + RW)} ${r1(CY - c.hub)}`).join('')}L276 ${CY - 60}V${CY + 60}${comp.slice().reverse().map(c => `L${r1(c.x + RW)} ${r1(CY + c.hub)}`).join('')}L${X0 - 6} ${r1(CY + comp[0].hub)}Z" fill="url(#m3drum)"/><rect x="${XT[0] - 3}" y="${r1(CY - rt + 4)}" width="${XT[1] + WT - XT[0] + 6}" height="${r1(2 * rt - 8)}" fill="url(#m3drum)"/>
   ${flow(1)}${flow(-1)}${vanes(1)}${vanes(-1)}<g data-obj="compressor">${comp.map(c => rotor(c.x, RW, c.tip)).join('')}</g><g data-obj="turbine">${XT.map((x, i) => rotor(x, WT, rt + (HT + i * .012) * S / 2, 'h')).join('')}</g>${wall(1)}${wall(-1)}`)}
   ${cue(1, by('turbine', txt(387, 306, 'turbine', '', mid), 'lo'))}${cue(2, by('compressor', txt(150, 306, 'compressor', '', mid), 'lo'))}${cue(3, by('compressor', txt(150, 28, `${f(M.N)} stages`, 'b', mid), 'hi'))}${cue(4, by('turbine', txt(387, 28, `${f(M.hpt.n)} stages`, 'b', mid), 'hi'))}`,
  { cls: 'hook', css: `${NARROW}svg.m3.m3 svg{overflow:hidden}.hook .turn{animation:m3turn .9s linear infinite}@keyframes m3turn{to{translate:0 9px}}.hook .lane{fill:none;stroke:url(#m3air);stroke-width:6;stroke-linecap:round;stroke-dasharray:0 26;animation:m3lane 1.5s linear infinite}@keyframes m3lane{to{stroke-dashoffset:-26px}}@media (prefers-reduced-motion:reduce){.hook .turn,.hook .lane{animation:none}}` });
})();
