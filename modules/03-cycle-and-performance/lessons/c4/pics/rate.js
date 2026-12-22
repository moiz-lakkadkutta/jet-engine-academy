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
{ const pl = (y, a, u) => `<rect x="190" y="${y}" width="282" height="38" rx="6" class="body"/>${txt(204, y + 28, a, 'b')}${txt(300, y + 28, u, 'k')}`, BW = 456, n = C.A.HOURS;
P.units = svg(480, 244, `The same engine with two labels: ${f(C.tsfc, 2)} grams for each kilonewton and second, or ${f(C.tsfcLb, 3)} pounds for each pound of thrust and hour. Times the thrust, two engines and the seconds in an hour: how many tonnes is that each hour? A bar of ${n} parts stands for the ${n} hours; one part is filled.`,
  `${side(84, 42, .86)}${cue(0, pl(4, f(C.tsfc, 2), 'g/(kN·s)'))}${cue(2, txt(84, 106, `× ${f(C.LB, 4)}`, 'k', 'middle'))}${cue(3, pl(50, f(C.tsfcLb, 3), 'lb/(lbf·h)'))}
  ${cue(4, `<path class="ax" d="M8 116H472"/>${txt(8, 146, `× ${f(C.F, 2)} kN`)}${txt(172, 146, `× ${f(C.A.ENGINES)} engines`)}${txt(472, 146, `× ${f(C.A.SH)} s`, '', 'end')}`)}
  ${cue(5, `<rect x="8" y="160" width="${BW}" height="20" class="soft"/><rect x="8" y="160" width="${BW / n}" height="20" class="solid"/>${Array.from({ length: n - 1 }, (_, i) => `<path class="ax" d="M${8 + BW / n * (i + 1)} 160v20"/>`).join('')}<g class="q0">${txt(8, 210, '? tonnes each hour', 'b')}</g><g class="q1">${txt(8, 208, `${f(C.tph, 2)} tonnes each hour`, 'b')}${txt(8, 238, `× ${n} hours = ${f(C.t, 1)} tonnes`)}</g>`)}`,
  { done: `Two engines burn ${f(C.tph, 2)} tonnes each hour, so ${n} hours of cruise take ${f(C.t, 1)} tonnes.` }); }

/* the same engine twice, bars to one scale */
{ const S = 200 / 16, row = (y, name, v, air, c) => `${txt(8, y - 54, name, 'b')}${txt(8, y - 24, v, 'k')}${side(214, y, .78)}${air}<rect x="298" y="${y - 12}" width="${(c * S * .82).toFixed(1)}" height="24" class="solid"/>${txt(298, y - 24, f(c, 1), 'b')}`;
P.both = svg(480, 316, `ESN 011 twice. At take-off it stands still, and its TSFC is ${f(C.tsfcTO, 1)}. At cruise the air comes in at ${f(C.V0)} metres per second, and its TSFC is ${f(C.tsfc, 1)}, in grams for each kilonewton and second.`,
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
})();
