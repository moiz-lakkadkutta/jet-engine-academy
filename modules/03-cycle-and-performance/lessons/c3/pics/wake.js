/* c3 pictures · jets and their wakes. P.one (the derivation; P.oneStill is Practise's copy): one jet with its symbols. P.two (the usual belief): the
   same thrust from a wide, slow jet and from a thin, fast one. Dash speeds are to one scale within a picture. */
(function () {
'use strict';
const C = window.C3, P = window.C3P, { cue, txt, svg, hatchDef, arrow, engine, lanes, split, f } = P;
const O = { defs: hatchDef('c3w') }, t = v => (36 / (v * .085)).toFixed(2);   // a dash pitch of 36 px passes in t seconds: faster jets run faster
const pc = v => `${f(100 * v)} %`, sp = v => `${f(v)} m/s`;
P.one = svg(480, 312, 'One jet. Air arrives at the flight speed V₀ and leaves at the jet speed Vj. The power added is half the mass flow times Vj squared minus V₀ squared. The part that pushes is the mass flow times Vj minus V₀, times V₀. The rest is left in the wake.',
  `${cue(0, engine(150, 74, 40), 0)}${cue(1, `${txt(24, 34, 'V₀', 'b')}${arrow(16, 74, 84, 74)}${txt(300, 34, 'Vj', 'b')}${arrow(250, 74, 440, 74)}`)}
  ${cue(2, `${txt(16, 158, 'added:')}${txt(128, 158, '½ṁ(Vj² − V₀²)', 'b')}<rect x="16" y="174" width="448" height="24" class="tint"/><rect x="16" y="174" width="448" height="24" class="ln2"/>`)}
  ${cue(3, `${split(16, 252, 448, 24, .62, 'c3w')}${txt(16, 236, 'pushes:')}${txt(128, 236, 'ṁ(Vj − V₀)V₀', 'b')}${txt(464, 304, 'wake', 'k', 'end')}`)}`, O);
/* the same for a phone's short stage (lesson.js picNarrow): the jet in one row, each formula on its bar */
P.oneN = svg(480, 204, P.one.match(/aria-label="([^"]*)"/)[1],
  `${cue(0, engine(112, 34, 28), 0)}${cue(1, `${txt(16, 42, 'V₀', 'b')}${arrow(48, 34, 100, 34)}${arrow(188, 34, 410, 34)}${txt(424, 42, 'Vj', 'b')}`)}
  ${cue(2, `${txt(16, 98, 'added:')}${txt(118, 98, '½ṁ(Vj² − V₀²)', 'b')}<rect x="16" y="108" width="448" height="20" class="tint"/><rect x="16" y="108" width="448" height="20" class="ln2"/>`)}
  ${cue(3, `${split(16, 180, 448, 20, .62, 'c3w')}${txt(16, 170, 'pushes:')}${txt(118, 170, 'ṁ(Vj − V₀)V₀', 'b')}${txt(464, 170, 'wake', 'k', 'end')}`)}`, O);
/* the same picture with every part shown, for Practise (which has no spoken sentences to follow) */
P.oneStill = P.one.replace(/ data-(at|hi)="\d+"/g, '');
/* the exam problems' figure: two jets with their symbols, still */
P.twoStill = svg(480, 176, 'A turbofan seen from the side. Air arrives at the flight speed V₀. The bypass jet leaves round the core at Vb, and the core jet leaves in the middle at Vc.',
  `${engine(130, 92, 62)}${txt(16, 74, 'V₀', 'b')}${arrow(16, 92, 100, 92)}${arrow(214, 48, 300, 48)}${arrow(222, 92, 300, 92)}${arrow(214, 136, 300, 136)}${txt(318, 56, 'bypass jet Vb', 'b')}${txt(318, 100, 'core jet Vc', 'b')}`, O);
{
  const B = (y, j) => `${split(262, y, 200 * j.add / C.tj.add, 28, j.eta, 'c3w')}`;
  P.two = svg(480, 312, `The same thrust at the same flight speed, made two ways. A wide fan throws ${f(C.one.m)} kilograms a second at ${sp(C.one.Vj)}. A narrow engine throws ${f(C.tj.m)} kilograms a second at ${sp(C.A.VTJ)}. Which needs more fuel is the question.`,
    `${cue(1, `${engine(8, 104, 50)}${lanes(98, 104, 38, 140, 5, 36, t(C.one.Vj))}${txt(8, 32, `${f(C.one.m)} kg/s at ${sp(C.one.Vj)}`)}`)}${cue(2, `${engine(8, 252, 20)}${lanes(98, 252, 9, 140, 2, 36, t(C.A.VTJ))}${txt(8, 210, `${f(C.tj.m)} kg/s at ${sp(C.A.VTJ)}`)}`)}
    <g class="q0">${txt(290, 112, 'fuel: ?', 'b')}${txt(290, 260, 'fuel: ?', 'b')}</g><g class="q1">${txt(262, 76, 'power added', 'k')}${B(88, C.one)}${txt(462, 144, `${pc(C.one.eta)} pushes`, 'b', 'end')}${txt(262, 226, `${f(C.moreFuel)} % more fuel`, 'b')}${B(238, C.tj)}${txt(462, 294, `${pc(C.tj.eta)} pushes`, 'b', 'end')}</g>`,
    { ...O, done: `The narrow, fast jet must be given ${f(C.tj.add, 1)} megawatts, the wide, slow one ${f(C.one.add, 1)}, for the same thrust. The difference is left in the wake.` });
}
})();
