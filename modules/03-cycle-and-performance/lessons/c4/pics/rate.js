/* c4 pictures · fuel in, thrust out. P.rate (step 3) asks for the fuel of one kilonewton; P.units (step 4) gives it in both
   unit systems and asks for the fuel each hour; P.both (step 5) sets the same engine at take-off beside itself at cruise;
   P.link (step 8) sets the fuel's power against the power of the push. */
(function () {
'use strict';
const C = window.C4, P = window.C4P, { cue, txt, svg, thrust, arr, bar, side, drop, f } = P;
const L = {}, D = {};   // the words of a picture and of its answered state, shared with its phone drawing
const pipe = (x, y, y2) => `<path class="ln" d="M${x} ${y}V${y2}" marker-end="url(#c4-ah)"/>`;
L.rate = `ESN 011 from the side at cruise. ${f(C.Wf, 4)} kilograms of fuel go in every second, and ${f(C.F, 2)} kilonewtons of net thrust push forward. How many grams does each kilonewton cost?`;
D.rate = `Each kilonewton of ESN 011’s net thrust at cruise costs ${f(C.tsfc, 2)} grams of fuel every second.`;
P.rate = svg(480, 316, L.rate,
  `${cue(0, side(300, 132, 1.12))}
  ${cue(1, `${drop(300, 16, 30)}${pipe(300, 52, 100)}${txt(322, 42, `${f(C.Wf, 4)} kg/s`, 'b')}${txt(322, 68, 'fuel', 'k')}`)}
  ${cue(2, `${thrust(204, 96, 132)}${txt(8, 86, `${f(C.F, 2)} kN`, 'b')}${txt(8, 112, 'net thrust', 'k')}`)}
  ${cue(3, `<path class="ax" d="M10 212H470"/>${thrust(118, 70, 262)}${txt(8, 270, '1 kN')}${drop(196, 246, 30)}<g class="q0">${txt(222, 270, '? grams each second', 'b')}</g><g class="q1">${txt(222, 270, `${f(C.tsfc, 2)} grams each second`, 'b')}</g>`)}`,
  { done: D.rate });

/* one drawing for every screen from here on: labels have room at 27 units (see trade.js) */
{ /* the factor stands between the two units, on an arrow from one to the other */
  const box = y => `<rect x="190" y="${y}" width="282" height="38" rx="6" class="body"/>`, pl = (y, a, u) => `${txt(204, y + 28, a, 'b')}${txt(300, y + 28, u, 'k')}`, BW = 464, n = C.A.HOURS;
L.units = `The same engine with two labels: ${f(C.tsfc, 2)} grams for each kilonewton and second, or ${f(C.tsfcLb, 3)} pounds for each pound of thrust and hour. Times the thrust, two engines and the seconds in an hour: how many tonnes is that each hour? A bar of ${n} parts stands for the ${n} hours; one part is filled.`;
D.units = `Two engines burn ${f(C.tph, 2)} tonnes each hour, so ${n} hours of cruise take ${f(C.t, 1)} tonnes.`;
P.units = svg(480, 250, L.units,
  `${side(84, 57, .86)}${cue(0, box(4) + pl(4, f(C.tsfc, 2), 'g/(kN·s)'))}${cue(1, box(74))}${cue(2, `<path class="ln2" d="M214 46V66" marker-end="url(#c4-ah)"/>${txt(236, 66, `× ${f(C.LB, 4)}`, 'k')}`)}${cue(3, pl(74, f(C.tsfcLb, 3), 'lb/(lbf·h)'))}
  ${cue(4, `<path class="ax" d="M8 124H472"/>${txt(8, 153, `× ${f(C.F, 2)} kN`)}${txt(172, 153, `× ${f(C.A.ENGINES)} engines`)}${txt(472, 153, `× ${f(C.A.SH)} s`, '', 'end')}`)}
  ${cue(5, `<rect x="8" y="166" width="${BW}" height="20" class="soft"/><rect x="8" y="166" width="${BW / n}" height="20" class="solid"/>${Array.from({ length: n - 1 }, (_, i) => `<path class="ax" d="M${8 + BW / n * (i + 1)} 166v20"/>`).join('')}<g class="q0">${txt(8, 216, '? tonnes each hour', 'b')}</g><g class="q1">${txt(8, 214, `${f(C.tph, 2)} tonnes each hour`, 'b')}${txt(8, 244, `× ${n} hours = ${f(C.t, 1)} tonnes`)}</g>`)}`,
  { done: D.units }); }

/* the same engine twice, bars to one scale */
{ const S = 200 / 16, row = (y, name, v, air, c) => `${txt(8, y - 54, name, 'b')}${txt(8, y - 24, v, 'k')}${side(214, y, .78)}${air}<rect x="298" y="${y - 12}" width="${(c * S * .82).toFixed(1)}" height="24" class="solid"/>${txt(298, y - 24, f(c, 1), 'b')}`;
L.both = `ESN 011 twice. At take-off it stands still, and its TSFC is ${f(C.tsfcTO, 1)}. At cruise the air comes in at ${f(C.V0)} metres per second, and its TSFC is ${f(C.tsfc, 1)}, in grams for each kilonewton and second.`;
P.both = svg(480, 316, L.both,
  `${cue(0, row(76, 'at cruise', `air: ${f(C.V0)} m/s`, [-6, 12, 30].map(d => `<path class="air fast" d="M8 ${76 + d}H${146}"/>`).join(''), C.tsfc))}
  <path class="ax" d="M10 142H470"/>
  ${cue(1, `${row(230, 'at take-off', 'air: 0 m/s', `<path class="ax" d="M150 272H290"/><path class="ln2" d="M196 262v10M236 262v10"/>`, C.tsfcTO)}`)}${txt(470, 304, 'TSFC, g/(kN·s)', 'k', 'end')}`); }

/* two bars: the fuel's power and the share of it that pushes. Symbols first: the learner writes the line */
{ const W = 440, w = W * C.etaO;
L.link = 'Two bars. The long one is the power in the fuel: the fuel each second times the heat in one kilogram. The short one, inside it, is the power of the push: thrust times flight speed. The share is the overall efficiency.';
D.link = `TSFC is flight speed divided by overall efficiency times the heat in one kilogram of fuel: ${f(C.tsfc, 2)} for ESN 011 at cruise.`;
P.link = svg(480, 226, L.link,
  `${cue(0, `${txt(20, 26, 'power in the fuel', 'b')}${txt(460, 26, 'fuel flow × H', 'k', 'end')}<rect x="20" y="38" width="${W}" height="24" class="soft"/><rect x="20" y="38" width="${W}" height="24" class="ln2"/>`)}
  ${cue(1, `<rect x="20" y="38" width="${w.toFixed(1)}" height="24" class="solid"/><path class="dash" d="M${(20 + w).toFixed(1)} 64V112"/>${txt(20 + w + 14, 94, 'the share η')}`)}
  ${cue(2, `<rect x="20" y="114" width="${w.toFixed(1)}" height="24" class="solid"/>${txt(20 + w + 14, 134, 'power of the push', 'b')}${txt(20, 168, 'thrust × flight speed', 'k')}`)}
  ${cue(3, `<g class="q0">${txt(20, 212, 'fuel ÷ thrust = ?', 'b')}</g><g class="q1">${txt(20, 212, `TSFC = V₀ ÷ (η × H) = ${f(C.tsfc, 2)}`, 'b')}</g>`)}`,
  { done: D.link }); }

/* the same moments for a phone's short, wide stage (picNarrow), on the same cues */
P.rateNarrow = svg(480, 232, L.rate,
  `${cue(0, side(318, 104, .92))}
  ${cue(1, `${drop(318, 2, 26)}${pipe(318, 34, 74)}${txt(340, 24, `${f(C.Wf, 4)} kg/s`, 'b')}${txt(340, 50, 'fuel', 'k')}`)}
  ${cue(2, `${thrust(238, 136, 104)}${txt(8, 94, `${f(C.F, 2)} kN`, 'b')}${txt(8, 120, 'net thrust', 'k')}`)}
  ${cue(3, `<path class="ax" d="M10 164H470"/>${thrust(118, 70, 204)}${txt(8, 212, '1 kN')}${drop(196, 188, 30)}<g class="q0">${txt(222, 212, '? grams each second', 'b')}</g><g class="q1">${txt(222, 212, `${f(C.tsfc, 2)} grams each second`, 'b')}</g>`)}`,
  { done: D.rate });

/* the same moments on a short phone (common.js `short`), on the same cues */
P.rateShort = P.short(68, L.rate,
  `${cue(0, side(160, 34, .4))}
  ${cue(1, `${drop(160, 0, 9)}<path class="ln" d="M160 11V22"/>${txt(172, 12, `${f(C.Wf, 4)} kg/s fuel`, 'b')}`)}
  ${cue(2, `${thrust(126, 78, 34)}${txt(0, 29, `${f(C.F, 2)} kN`, 'b')}${txt(0, 46, 'net thrust', 'k')}`)}
  ${cue(3, `${txt(0, 65, '1 kN')}${thrust(70, 44, 60)}${drop(94, 53, 13)}<g class="q0">${txt(106, 65, '? grams each second', 'b')}</g><g class="q1">${txt(106, 65, `${f(C.tsfc, 2)} grams each second`, 'b')}</g>`)}`,
  { done: D.rate });
{ const n = C.A.HOURS, w = 280 / n;
P.unitsShort = P.short(69, L.units,
  `${cue(0, txt(0, 9, `${f(C.tsfc, 2)} g/(kN·s)`, 'b'))}${cue(2, txt(134, 9, `× ${f(C.LB, 4)}`, 'k', 'middle'))}${cue(3, txt(280, 9, `${f(C.tsfcLb, 3)} lb/(lbf·h)`, 'b', 'end'))}
  ${cue(4, `${txt(0, 26.5, `× ${f(C.F, 2)} kN`)}${txt(142, 26.5, `× ${f(C.A.ENGINES)} engines`, '', 'middle')}${txt(280, 26.5, `× ${f(C.A.SH)} s`, '', 'end')}`)}
  ${cue(5, `<rect x="0" y="35" width="280" height="5" class="soft"/><rect x="0" y="35" width="${w}" height="5" class="solid"/>${Array.from({ length: n - 1 }, (_, i) => `<path class="ax" d="M${w * (i + 1)} 35v5"/>`).join('')}<g class="q0">${txt(0, 57, '? tonnes each hour', 'b')}</g><g class="q1">${txt(0, 52, `${f(C.tph, 2)} tonnes each hour`, 'b')}${txt(0, 67, `× ${n} hours = ${f(C.t, 1)} tonnes`)}</g>`)}`,
  { done: D.units }); }
{ const row = (y, name, v, air, c) => `${txt(0, y + 13, name, 'b')}${txt(0, y + 30, v, 'k')}${side(154, y + 22, .4)}${air}<rect x="198" y="${y + 20}" width="${(c * 5.2).toFixed(1)}" height="11" class="solid"/>${txt(198, y + 15, f(c, 1), 'b')}`;
P.bothShort = P.short(107, L.both,
  `${cue(0, row(0, 'at cruise', `air: ${f(C.V0)} m/s`, [10, 22, 34].map(y => `<path class="air fast" d="M88 ${y}H119"/>`).join(''), C.tsfc))}<path class="ax" d="M0 46H280"/>
  ${cue(1, row(50, 'at take-off', 'air: 0 m/s', '<path class="ax" d="M124 94H186"/><path class="ln2" d="M144 89v5M164 89v5"/>', C.tsfcTO))}${txt(280, 104, 'TSFC, g/(kN·s)', 'k', 'end')}`); }
{ const w = 280 * C.etaO, by = (o, ...a) => txt(...a).replace('<text ', `<text data-by="${o}" `);   // data-by: four lines in 69 px leave no room for the player to move one
P.linkShort = P.short(69, L.link,
  `${cue(0, `${txt(0, 11, 'power in the fuel', 'b')}${txt(280, 11, 'fuel flow × H', 'k', 'end')}<rect data-obj="fuel power" x="0" y="15" width="280" height="4" class="soft"/><rect x="0" y="15" width="280" height="4" class="ln2"/>`)}
  ${cue(1, `<rect x="0" y="15" width="${w.toFixed(1)}" height="4" class="solid"/>${by('fuel power', w + 8, 32.5, 'the share η')}`)}
  ${cue(2, `<rect data-obj="push power" x="0" y="23" width="${w.toFixed(1)}" height="5" class="solid"/>${by('push power', 0, 47, 'power of the push', 'b')}${by('push power', 280, 47, 'thrust × flight speed', 'k', 'end')}`)}
  ${cue(3, `<g class="q0">${txt(0, 64.5, 'fuel ÷ thrust = ?', 'b')}</g><g class="q1">${txt(0, 64.5, `TSFC = V₀ ÷ (η × H) = ${f(C.tsfc, 2)}`, 'b')}</g>`)}`,
  { done: D.link }); }
})();
