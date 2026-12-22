/* Fixture for player/test/cues.mjs, section (k3): the shared runtime fixes from the f1, t1 and c1 panels (lane K3).
   Step 1 asks a number in kN (a typed unit is read; 9.50 has 3 significant figures). Step 2 asks a formula that is not
   m1's P/ṁ (the P/ṁ note must not show; Vo for V₀ is named). Step 3 is a choice question (the arrow keys on an unanswered
   question say why they wait). Step 4 asks a number whose rounded form is a close note (focus goes to the note). Step 5's
   picture sets its own text styles, which must win over player.css. Not a course lesson: check.mjs skips docs/lessons/player/. */
(function () {
'use strict';
const OWN = `<svg viewBox="0 0 300 120" role="img" aria-label="fixture own styles"><style>text{font-size:22px}.mine{font-family:monospace;font-size:31px;fill:rgb(1,2,3)}</style>
  <text class="plain" x="10" y="40">plain</text><text class="mine" x="10" y="100">mine</text></svg>`;
const steps = [
  { ch: 0, say: 'A number with a unit.', ask: { q: 'The net thrust, in kN?', num: 9.504, tol: 0.01, unit: 'kN', traps: [], why: 'It is 9.504 kN.' } },
  { ch: 0, say: 'A formula.', ask: { q: 'Write the net thrust F using ṁ, Vj and V₀.', expr: 'm*(Vj - V0)', vars: { m: [100, 600], Vj: [200, 500], V0: [0, 150] }, why: 'F = ṁ(Vj − V₀).' } },
  { ch: 0, say: 'A choice.', ask: { q: 'Which way?', choices: ['Left', 'Right'], ans: 1, why: 'It turns right.' } },
  { ch: 0, say: 'A number to round.', ask: { q: 'The tip speed, in m/s?', num: 51.64, tol: 0.06, unit: 'm/s', traps: [], why: 'It is 51.64 m/s.' } },
  { ch: 1, pic: OWN, say: 'A picture with its own styles.' }
];
window.LESSON = { id: 'k3-fixture', v: 2, title: 'Runtime fixes fixture', tag: 'player test fixture', chapters: ['Asks', 'Picture'], steps, recap: ['Answers are read as typed.'], sources: ['player/test/cues.mjs'] };
})();
