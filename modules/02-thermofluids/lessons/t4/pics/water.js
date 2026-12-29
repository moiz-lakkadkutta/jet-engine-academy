/* t4 pictures · still water: P.depth (step 3) one deep tank and what its water adds; P.tanks (step 4) a wide and a thin tank; P.utube (step 5) a known
   and an asked step in a U-tube. Heights are to scale inside each picture. */
(function () {
'use strict';
const C = window.T4, P = window.T4P, { cue, txt, svg, short, push, water, uTube: utube, span, f } = P, A = C.A, atm = C.A.PSL / 1000, k1 = v => f(v / 1000, 1);
const L = `A tank of water, ${f(A.DEEP)} metres deep. The deeper you go, the longer the arrow of extra pressure. At the bottom the water adds ${k1(C.pDeep)} kilopascals, almost as much as the outside air’s ${f(atm, 1)}.`;
P.depth = svg(480, 316, L, `${cue(0, `${water(20, 40, 210, 290)}<path class="glass" d="M20 24V290H230V24"/>`)}
  ${cue(1, [[92, 34], [150, 68], [208, 102], [266, 136]].map(([y, w]) => push(36, y, 36 + w, y)).join(''))}
  ${cue(2, `${span(252, 40, 266)}${txt(268, 160, 'h', 'b')}`)}
  ${cue(3, `${txt(296, 70, `${f(A.DEEP)} m deep`, 'tw')}<rect x="300" y="${290 - C.pDeep / 1000 * 1.3}" width="56" height="${(C.pDeep / 1000 * 1.3).toFixed(1)}" class="bar"/>${txt(300, 100, 'water adds', 'k')}${txt(300, 130, `${k1(C.pDeep)} kPa`, 'tp b')}`)}
  ${cue(4, `<rect x="404" y="${(290 - atm * 1.3).toFixed(1)}" width="56" height="${(atm * 1.3).toFixed(1)}" class="soft"/>${txt(432, 226, 'air', '', 'middle')}`)}`);
P.depthShort = short(69, L, `${cue(0, `${water(1, 8, 74, 68)}<path class="glass" d="M1 3V68H75V3"/>`)}${cue(1, [[22, 14], [38, 28], [54, 42]].map(([y, w]) => push(6, y, 6 + w, y)).join(''))}${cue(2, `${span(82, 8, 66, 3)}${txt(88, 40, 'h', 'b')}`)}
  ${cue(3, `${txt(108, 13, `${f(A.DEEP)} m deep: water adds`, 'tw')}<rect x="108" y="21" width="${(C.pDeep / 1000).toFixed(1)}" height="16" class="bar"/>${txt(214, 34, `${k1(C.pDeep)} kPa`, 'tp b')}`)}${cue(4, `<rect x="108" y="46" width="${atm.toFixed(1)}" height="16" class="soft"/>${txt(214, 59, 'the air', 'k')}`)}`);
const LT = 'Two open tanks, filled with water to the same height. One is wide, the other as thin as a pipe. At which bottom is the pressure higher?', DT = 'The same two tanks. Both arrows at the bottom are equally long: the pressure is the same.';
P.tanks = svg(480, 286, LT, `${cue(0, `<path class="dash" d="M10 50H470"/>${txt(310, 40, 'same height', 'k', 'middle')}`)}${cue(1, `${water(20, 50, 210, 226)}<path class="glass" d="M20 26V226H230V26"/>${water(402, 50, 26, 226)}<path class="glass" d="M402 26V226H428V26"/>`)}
  ${cue(2, `<g class="q0">${txt(125, 268, '?', 'big', 'middle')}${txt(415, 268, '?', 'big', 'middle')}</g><g class="q1">${push(125, 188, 125, 262)}${push(415, 188, 415, 262)}${txt(270, 262, 'the same', 'tp b', 'middle')}</g>`)}`, { done: DT });
P.tanksShort = short(105, LT, `${cue(0, `<path class="dash" d="M0 16H280"/>${txt(177, 11, 'same height', 'k', 'middle')}`)}${cue(1, `${water(4, 16, 130, 84)}<path class="glass" d="M4 6V84H134V6"/>${water(240, 16, 12, 84)}<path class="glass" d="M240 6V84H252V6"/>`)}
  ${cue(2, `<g class="q0">${txt(69, 102, '?', 'b', 'middle')}${txt(246, 102, '?', 'b', 'middle')}</g><g class="q1">${push(69, 68, 69, 101)}${push(246, 68, 246, 101)}${txt(158, 101, 'the same', 'tp b', 'middle')}</g>`)}`, { done: DT });
const LU = `Two U-tubes with water, both open at the right. Something pushes on the left side. In the first the step between the surfaces is ${f(A.MM1)} millimetres, which is ${f(C.p1)} pascals. In the second it is ${f(A.MM2)} millimetres. How many kilopascals is that?`, DU = `A step of ${f(A.MM2)} millimetres of water is ${f(C.p2 / 1000, 2)} kilopascals, four times the first one.`;
const S = .4, one = (x, mm, at) => { const m = 150, h = mm * S / 2; return `${at != null ? cue(at, utube(x, 44, 240, 26, 40, m + h, m - h)) : utube(x, 44, 240, 26, 40, m + h, m - h)}`; };
P.utube = svg(480, 316, LU, `${cue(0, utube(24, 44, 240, 26, 40, 150, 150).replace(/<path class="(water|top)"[^>]*>/g, ''))}${one(24, A.MM1, 1)}${cue(1, `${push(37, 6, 37, 78)}${txt(58, 26, 'push', 'tp')}`)}
  ${cue(2, `<path class="dash" d="M52 170H132M116 130H136"/>${span(136, 130, 170)}`)}${cue(3, `${txt(150, 148, `${f(A.MM1)} mm`, 'tw b')}${txt(150, 178, `${f(C.p1)} Pa`, 'tp b')}`)}
  ${cue(4, `${one(264, A.MM2)}${push(277, 6, 277, 78)}<path class="dash" d="M292 230H376"/>${span(376, 70, 230)}${txt(390, 140, `${f(A.MM2)} mm`, 'tw b')}<g class="q0">${txt(390, 170, '? kPa', 'tp b')}</g><g class="q1">${txt(390, 170, `${f(C.p2 / 1000, 2)} kPa`, 'tp b')}</g>`)}`, { done: DU });
const two = (x, mm) => { const h = mm * .13 / 2; return utube(x, 4, 52, 8, 14, 32 + h, 32 - h); };
P.utubeShort = short(76, LU, `${cue(0, utube(10, 4, 52, 8, 14, 32, 32).replace(/<path class="(water|top)"[^>]*>/g, ''))}${cue(1, `${two(10, A.MM1)}${push(14, 0, 14, 16)}`)}${cue(2, span(47, 32 - A.MM1 * .065, 32 + A.MM1 * .065, 3))}
  ${cue(3, `${txt(54, 30, `${f(A.MM1)} mm`, 'tw b')}${txt(54, 48, `${f(C.p1)} Pa`, 'tp b')}`)}${cue(4, `${two(146, A.MM2)}${push(150, 0, 150, 16)}${span(183, 32 - A.MM2 * .065, 32 + A.MM2 * .065, 3)}${txt(192, 30, `${f(A.MM2)} mm`, 'tw b')}<g class="q0">${txt(192, 48, '? kPa', 'tp b')}</g><g class="q1">${txt(192, 48, `${f(C.p2 / 1000, 2)} kPa`, 'tp b')}</g>`)}`, { done: DU });
})();
