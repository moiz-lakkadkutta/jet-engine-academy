/* c3 pictures · jets and their wakes. P.oneNum, P.one, P.oneAsk (the derivation; P.oneStill and P.oneOwn are Practise's): one jet, in numbers and in symbols. P.two (the usual belief): the
   same thrust from a wide, slow jet and from a thin, fast one. Dash speeds are to one scale within a picture. */
(function () {
'use strict';
const C = window.C3, P = window.C3P, { cue, txt, svg, hatchDef, arrow, engine, lanes, split, f } = P;
const O = { defs: hatchDef('c3w') }, t = v => (36 / (v * .085)).toFixed(2);   // a dash pitch of 36 px passes in t seconds: faster jets run faster
const pc = v => `${f(100 * v)} %`, sp = v => `${f(v)} m/s`;
/* v: what the arrows and the two bars say. Steps 7: the wide engine's numbers; 8: the same in symbols; 9 and 10: the symbols, still */
const ONE = (label, v, at, more = '', s = C.one.eta) => { const g = (n, h) => at ? cue(at[n], h) : h;
  return svg(480, 312, label, `${engine(150, 74, 40)}${g(0, `${txt(16, 34, v.V0, 'b')}${arrow(16, 74, 84, 74)}${txt(300, 34, v.Vj, 'b')}${arrow(250, 74, 440, 74)}${v.m ? txt(300, 116, v.m, 'b') : ''}`)}
  ${g(1, `${txt(16, 158, 'added:')}${v.add ? txt(v.x, 158, v.add, 'b') : ''}<rect x="16" y="174" width="448" height="24" class="tint"/><rect x="16" y="174" width="448" height="24" class="ln2"/>`)}
  ${g(2, `${split(16, 252, 448, 24, s, 'c3w')}${txt(16, 236, 'pushes:')}${v.push ? txt(v.x, 236, v.push, 'b') : ''}${txt(464, 304, 'wake', 'k', 'end')}`)}${more}`, { ...O, css: more && 'svg.c3.c3:has([data-at="4"].at) .why{display:none}' }); };   // more: why the energy goes with the speed squared; it leaves when the bars come
P.oneText = { num: { V0: sp(C.V0), Vj: sp(C.one.Vj), m: `${f(C.one.m)} kg/s`, add: `${f(C.one.add, 1)} MW`, push: `${f(C.push, 1)} MW`, x: 144 },
  sym: { V0: 'V₀', Vj: 'Vj', add: '½ṁ(Vj² − V₀²)', push: 'ṁ(Vj − V₀)V₀', x: 144 }, own: { V0: 'V₀', Vj: 'Vj' } };
const SYM = 'One jet. Air arrives at the flight speed V₀ and leaves at the jet speed Vj. The power added is half the mass flow times Vj squared minus V₀ squared. The part that pushes is the mass flow times Vj minus V₀, times V₀. The rest is left in the wake.';
const blocks = (n, y) => Array.from({ length: n }, (_, i) => `<rect x="${250 + 48 * i}" y="${y}" width="40" height="24" class="tint"/><rect x="${250 + 48 * i}" y="${y}" width="40" height="24" class="ln2"/>`).join('');
P.oneNum = ONE(`The wide engine as one jet. ${f(C.one.m)} kilograms of air a second arrive at ${sp(C.V0)} and leave at ${sp(C.one.Vj)}. The power added is ${f(C.one.add, 1)} megawatts, and ${f(C.push, 1)} of them push. The rest is left in the wake.`, P.oneText.num, [1, 4, 5], `<g class="why">${cue(2, `${arrow(16, 176, 76, 176)}${arrow(16, 226, 136, 226)}${txt(16, 270, '2 × speed', 'b')}`)}${cue(3, `${blocks(1, 164)}${blocks(4, 214)}${txt(250, 270, '4 × energy', 'b')}`)}</g>`);
P.one = ONE(SYM, P.oneText.sym, [null, 0, 1]);
P.oneAsk = ONE(SYM, P.oneText.sym);
/* Practise: a sketch for any jet, with the two formulas, and without them once the learner works alone */
P.oneStill = ONE(SYM, P.oneText.sym, null, '', .62);
P.oneOwn = ONE('One jet. Air arrives at the flight speed V₀ and leaves at the jet speed Vj. A bar shows the power added. Part of it pushes, and the rest is left in the wake.', P.oneText.own, null, '', .62);
/* the exam problems' figure: two jets with their symbols, still */
P.twoStill = svg(480, 176, 'A turbofan seen from the side. Air arrives at the flight speed V₀. The bypass jet leaves round the core at Vb. The core jet leaves in the middle at Vc, and its arrow is longer: it is faster.',
  `${engine(130, 92, 62)}${txt(16, 74, 'V₀', 'b')}${arrow(16, 92, 100, 92)}${arrow(214, 48, 266, 48)}${arrow(222, 92, 322, 92)}${arrow(214, 136, 266, 136)}${txt(284, 56, 'bypass jet Vb', 'b')}${txt(340, 100, 'core jet Vc', 'b')}`, O);
{
  const B = (y, j) => `${split(262, y, 200 * j.add / C.tj.add, 28, j.eta, 'c3w')}`;
  P.two = svg(480, 312, `The same thrust at the same flight speed, made two ways. A wide fan throws ${f(C.one.m)} kilograms a second at ${sp(C.one.Vj)}. A narrow engine throws ${f(C.tj.m)} kilograms a second at ${sp(C.A.VTJ)}. Which needs more fuel is the question.`,
    `${cue(2, `${engine(8, 104, 50)}${lanes(98, 104, 38, 140, 5, 36, t(C.one.Vj))}${txt(8, 32, `${f(C.one.m)} kg/s at ${sp(C.one.Vj)}`)}`)}${cue(3, `${engine(8, 252, 20)}${lanes(98, 252, 9, 140, 2, 36, t(C.A.VTJ))}${txt(8, 210, `${f(C.tj.m)} kg/s at ${sp(C.A.VTJ)}`)}`)}
    <g class="q0">${txt(290, 112, 'fuel: ?', 'b')}${txt(290, 260, 'fuel: ?', 'b')}</g><g class="q1">${txt(262, 76, 'power added', 'k')}${B(88, C.one)}${txt(462, 144, `${pc(C.one.eta)} pushes`, 'b', 'end')}${txt(262, 226, `${f(C.moreFuel)} % more fuel`, 'b')}${B(238, C.tj)}${txt(462, 294, `${pc(C.tj.eta)} pushes`, 'b', 'end')}</g>`,
    { ...O, done: `The narrow, fast jet must be given ${f(C.tj.add, 1)} megawatts, the wide, slow one ${f(C.one.add, 1)}, for the same thrust. The difference is left in the wake.` });
}
})();
