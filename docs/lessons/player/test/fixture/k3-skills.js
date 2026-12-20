/* Fixture skills for player/test/cues.mjs, section (k3). Not a course unit: check.mjs scans no skills under player/. */
(function () {
'use strict';
const K = window.JetSkillsRT;
K.add({
  'k3.thrust': { title: 'Net thrust', unit: 'k3',
    gen() { return { ctx: 'A jet has net thrust 9.504 kN. Type it.', givens: [], steps: [{ label: 'Net thrust', show: 'F = 9.504 kN', v: 9.504, unit: 'kN' }], ask: 'F', ans: 9.504, unit: 'kN', tol: 0.005, traps: [[9504, '1,000 times too big: kN, not N.']], hints: ['It is given.'], sense: 'About 10 kN.' }; } },
  'k3.derive': { title: 'Net thrust formula', unit: 'k3', kind: 'formula',
    gen() { return { ctx: 'Net thrust is the mass flow times the speed it gains. Write F using ṁ (type m), Vj and V0.', ask: 'F =', expr: 'm*(Vj - V0)', vars: { m: [100, 600], Vj: [200, 500], V0: [0, 150] }, traps: [], hints: ['Speed gained: Vj − V0.'], show: 'F = ṁ(Vj − V0)', work: ['F = ṁ(Vj − V0)'] }; } }
});
})();
