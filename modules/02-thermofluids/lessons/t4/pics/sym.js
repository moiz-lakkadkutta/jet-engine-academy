/* t4 pictures · P.sym: the figure beside each Practise problem (and beside a formula on the stage): the quantities by their names, no numbers and no
   answer. skills.js picks one by the problem's kind. */
(function () {
'use strict';
const P = window.T4P, { txt, svg, spd, push, water, uTube: utube, span, ductWall: duct } = P;
/* a tube in a stream: x its left wall, a its half width */
const pipe = (x, a, y0, yw, y1, bent) => bent ? `<path class="water" d="M${x - a} ${yw}H${x + a}V${y1}Q${x + a} ${y1 + 2 * a} ${x - a} ${y1 + 2 * a}H${x - 5 * a}V${y1}H${x - a}Z"/><path class="top" d="M${x - a} ${yw}h${2 * a}"/><path class="glass" d="M${x - a} ${y0}V${y1}H${x - 5 * a}M${x + a} ${y0}V${y1}Q${x + a} ${y1 + 2 * a} ${x - a} ${y1 + 2 * a}H${x - 5 * a}"/>`
  : `<rect x="${x - a}" y="${yw}" width="${2 * a}" height="${y1 - yw}" class="water"/><path class="top" d="M${x - a} ${yw}h${2 * a}"/><path class="glass" d="M${x - a} ${y0}V${y1}M${x + a} ${y0}V${y1}"/>`;
P.sym = {
  depth: svg(480, 190, 'A tank with liquid of the density rho. The outside air presses on the surface. At the depth h the liquid adds rho times g times h.',
    `${water(20, 40, 210, 176)}<path class="glass" d="M20 24V176H230V24"/>${push(80, 4, 80, 34)}${txt(96, 26, 'outside air', 'k')}${txt(76, 100, 'ρ', 'big')}${span(252, 40, 170)}${txt(270, 112, 'depth h', 'b')}<circle cx="190" cy="168" r="6" class="bar"/>${txt(270, 172, 'adds ρgh', 'tp b')}`),
  column: svg(480, 200, 'A U-tube with liquid of the density rho. The higher pressure pushes on the left side. The step h goes from the lower surface to the higher one.',
    `${utube(70, 30, 140, 24, 44, 128, 66)}${push(82, 2, 82, 60)}${txt(56, 54, 'push', 'tp', 'end')}<path class="dash" d="M96 128H190M164 66H190"/>${span(190, 66, 128)}${txt(210, 104, 'step h', 'b')}${txt(210, 176, 'liquid ρ', 'tw')}`),
  speed: svg(480, 170, 'A tube, open to the front, in a stream of air with the speed V and the density rho. The air stops in its mouth. There the pressure is higher by the difference D.',
    `<path class="metal" d="M210 58H470V74H210ZM210 112H470V128H210Z"/><path class="air" d="M8 24H470M8 160H470"/>${spd(20, 82, 93)}${spd(104, 166, 93)}${txt(20, 76, 'V, ρ', 'tv b')}<circle cx="200" cy="93" r="14" class="bar"/>${txt(234, 101, 'higher by D', 'tp b')}`),
  river: svg(480, 190, 'A straight and a bent tube in water that flows with the speed V. In the bent tube, which faces the stream, the water stands higher by h.',
    `${water(6, 86, 468, 180)}<path class="air slow" d="M14 112H110M330 126H466M330 160H466"/>${spd(24, 104, 148)}${txt(24, 138, 'V', 'tv b')}${pipe(170, 9, 6, 86, 150)}${pipe(276, 9, 6, 34, 142, true)}<path class="dash" d="M180 86H330M288 34H330"/>${span(318, 34, 86)}${txt(336, 68, 'h', 'b')}`),
  throat: svg(480, 176, 'A duct that gets narrow. Before it the area is A one, the speed V one and the pressure p one. In the narrow part they are A two, V two and p two.',
    `${duct(8, 472, 88, 64, 34, 210, 320)}${spd(20, 66, 116)}${spd(214, 306, 104)}${txt(20, 62, 'A₁, V₁', 'tv b')}${txt(20, 92, 'p₁', 'tp b')}${txt(214, 82, 'A₂, V₂', 'tv b')}${txt(300, 82, 'p₂', 'tp b')}`),
  room: svg(480, 176, 'Air goes from a still room into a duct of the area A. In the duct it has the speed V, and the pressure at the wall is below the room’s by the difference D.',
    `<path class="glass" d="M150 4C150 40 176 54 210 54H470M150 172C150 136 176 122 210 122H470"/>${txt(8, 80, 'still room', 'k')}<path class="air slow" d="M20 100H200"/>${spd(230, 316, 104)}${txt(230, 88, 'A, V', 'tv b')}<path class="ln2" d="M380 54V28"/>${txt(330, 22, 'lower by D', 'tp b')}`)
};
})();
