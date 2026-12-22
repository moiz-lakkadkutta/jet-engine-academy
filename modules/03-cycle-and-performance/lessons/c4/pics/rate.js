/* c4 pictures · fuel in, thrust out. P.rate (step 3) asks for the fuel of one kilonewton; P.units (step 4) gives it in both
   unit systems and takes it to the flight; P.both (step 5) sets the same engine at take-off beside itself at cruise;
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

const plate = (y, a, u) => `<rect x="214" y="${y}" width="252" height="44" rx="6" class="body"/>${txt(226, y + 30, a, 'b')}${txt(300, y + 30, u, 'k')}`;
L.units = `The same engine with two labels: ${f(C.tsfc, 2)} grams for each kilonewton and second, or ${f(C.tsfcLb, 3)} pounds for each pound of thrust and hour. Times the thrust, two engines and ${f(C.sec)} seconds, it is ${f(C.t, 1)} tonnes for the flight.`;
P.units = svg(480, 330, L.units,
  `${side(104, 66, 1.1)}${cue(0, plate(12, f(C.tsfc, 2), 'g/(kN·s)'))}${cue(1, plate(76, f(C.tsfcLb, 3), 'lb/(lbf·h)'))}${cue(2, txt(196, 152, `× ${f(C.LB, 4)}`, 'k', 'end'))}
  ${cue(3, `<path class="ax" d="M10 176H470"/>${txt(10, 208, `× ${f(C.F, 2)} kN`)}${txt(172, 208, `× ${f(C.A.ENGINES)} engines`)}${txt(324, 208, `× ${f(C.sec)} s`)}`)}
  ${cue(4, `<rect x="10" y="230" width="456" height="30" class="solid"/>${txt(10, 296, `${f(C.t, 1)} tonnes for the flight`, 'b')}`)}`);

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
P.link = svg(480, 316, L.link,
  `${cue(0, `${txt(20, 30, 'power in the fuel', 'b')}<rect x="20" y="46" width="${W}" height="34" class="soft"/><rect x="20" y="46" width="${W}" height="34" class="ln2"/>${txt(20, 110, 'fuel each second × H', 'k')}`)}
  ${cue(1, `<rect x="20" y="46" width="${w.toFixed(1)}" height="34" class="solid"/><path class="dash" d="M${(20 + w).toFixed(1)} 124V166"/>${txt(20 + w + 14, 152, 'the share η')}`)}
  ${cue(2, `<rect x="20" y="172" width="${w.toFixed(1)}" height="34" class="solid"/>${txt(20 + w + 14, 197, 'power of the push', 'b')}${txt(20, 238, 'thrust × flight speed', 'k')}`)}
  ${cue(3, `<g class="q0">${txt(20, 292, 'fuel ÷ thrust = ?', 'b')}</g><g class="q1">${txt(20, 292, `TSFC = V₀ ÷ (η × H) = ${f(C.tsfc, 2)}`, 'b')}</g>`)}`,
  { done: D.link }); }

/* the same moments for a phone's short, wide stage (picNarrow), on the same cues */
P.rateNarrow = svg(480, 232, L.rate,
  `${cue(0, side(318, 104, .92))}
  ${cue(1, `${drop(318, 2, 26)}${pipe(318, 34, 74)}${txt(340, 24, `${f(C.Wf, 4)} kg/s`, 'b')}${txt(340, 50, 'fuel', 'k')}`)}
  ${cue(2, `${thrust(238, 136, 104)}${txt(8, 94, `${f(C.F, 2)} kN`, 'b')}${txt(8, 120, 'net thrust', 'k')}`)}
  ${cue(3, `<path class="ax" d="M10 164H470"/>${thrust(118, 70, 204)}${txt(8, 212, '1 kN')}${drop(196, 188, 30)}<g class="q0">${txt(222, 212, '? grams each second', 'b')}</g><g class="q1">${txt(222, 212, `${f(C.tsfc, 2)} grams each second`, 'b')}</g>`)}`,
  { done: D.rate });
{ const pl = (y, a, u) => `<rect x="190" y="${y}" width="276" height="40" rx="6" class="body"/>${txt(204, y + 28, a, 'b')}${txt(300, y + 28, u, 'k')}`;
P.unitsNarrow = svg(480, 232, L.units,
  `${side(84, 44, .9)}${cue(0, pl(4, f(C.tsfc, 2), 'g/(kN·s)'))}${cue(1, pl(54, f(C.tsfcLb, 3), 'lb/(lbf·h)'))}${cue(2, txt(84, 112, `× ${f(C.LB, 4)}`, 'k', 'middle'))}
  ${cue(3, `<path class="ax" d="M10 126H470"/>${txt(10, 156, `× ${f(C.F, 2)} kN`)}${txt(172, 156, `× ${f(C.A.ENGINES)} engines`)}${txt(324, 156, `× ${f(C.sec)} s`)}`)}
  ${cue(4, `<rect x="10" y="170" width="456" height="24" class="solid"/>${txt(10, 222, `${f(C.t, 1)} tonnes for the flight`, 'b')}`)}`); }
{ const W = 440, w = W * C.etaO;
P.linkNarrow = svg(480, 224, L.link,
  `${cue(0, `${txt(20, 22, 'power in the fuel', 'b')}<rect x="20" y="34" width="${W}" height="26" class="soft"/><rect x="20" y="34" width="${W}" height="26" class="ln2"/>${txt(460, 22, 'fuel each second × H', 'k', 'end')}`)}
  ${cue(1, `<rect x="20" y="34" width="${w.toFixed(1)}" height="26" class="solid"/><path class="dash" d="M${(20 + w).toFixed(1)} 66V104"/>${txt(20 + w + 14, 92, 'the share η')}`)}
  ${cue(2, `<rect x="20" y="108" width="${w.toFixed(1)}" height="26" class="solid"/>${txt(20 + w + 14, 129, 'power of the push', 'b')}${txt(20, 162, 'thrust × flight speed', 'k')}`)}
  ${cue(3, `<g class="q0">${txt(20, 208, 'fuel ÷ thrust = ?', 'b')}</g><g class="q1">${txt(20, 208, `TSFC = V₀ ÷ (η × H) = ${f(C.tsfc, 2)}`, 'b')}</g>`)}`,
  { done: D.link }); }
})();
