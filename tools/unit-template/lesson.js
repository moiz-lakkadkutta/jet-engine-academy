/* {{id}} · Watch: "{{title}}". SKELETON (tools/new-unit.mjs, {{date}}): every line that says Placeholder is replaced
   by the lane. Plan v2: at most {{watch}} minutes to listen, the learner computes or derives, every number computed.
   Numbers: calc.js (JetRef + declared assumptions). check.mjs enforces calc/lit, asserts, the referee and the M1C classes. */
(function () {
'use strict';
const LP = window.LP, M = window.{{ID}}, f = LP.f, P = window.{{ID}}P;   // P: the pictures, built in pics/*.js
const SRC = ['ESN 011 numbers: JetRef (kit/reference/), take-off mass flow',
  'Placeholder: the textbook chapters this unit follows'];

const B = [
{ ch: 0, pic: P.hook,
  say: `Placeholder hook. At take-off, our engine takes in ${f(M.W)} kilograms of air every second. What question does that number raise?` },
{ ch: 0, pic: P.hook, ask: { guess: true, q: 'Placeholder guess. Where does most of that air go after the fan?', choices: ['Round the core, through the bypass duct', 'Through the core', 'Out through the side of the engine'], ans: 0,
    whyNot: ['', 'Placeholder: why this choice is wrong.', 'Placeholder: why this choice is wrong.'],
    why: 'Placeholder: the explanation after the guess.' },
  say: 'Guess first. Where does most of the air go?' },
{ ch: 1, pic: P.hook,
  say: 'Placeholder. An ordinary step: it tells one thing and asks nothing.' },
{ ch: 1, pic: P.hook,   /* asks first: the question has choices, never a typed number (kit/lesson/test/find-reply.mjs) */
  find: 'Your turn first: one question about the air. Then comes the answer.',
  ask: { q: 'Placeholder question. The engine takes in twice as much air each second. What happens to the air in one minute?', choices: ['It doubles', 'It stays the same', 'It is four times as much'], ans: 0,
    whyNot: ['', 'Placeholder: why this choice is wrong.', 'Placeholder: why this choice is wrong.'],
    hints: ['Placeholder: what stays the same in the two cases?'],
    why: 'Placeholder: twice the flow, twice the air.' },
  say: 'Placeholder. The minute stays the same, so twice the flow gives twice the air.' },
{ ch: 1, pic: P.hook,
  ask: { q: `Placeholder question. The engine takes in ${f(M.W)} kg/s. How many kilograms of air pass through it in one minute?`, num: M.perMin, tol: M.perMin * 0.005, unit: 'kg',
    vals: [['mass flow', M.W, 'kg/s'], ['time', M.A.MIN, 's']],
    hints: ['Mass = mass flow × time.', 'kg/s × s = kg.'],
    traps: [[M.W / M.A.MIN, 'Multiply, do not divide: kg/s × s = kg.'], [M.W * M.A.MIN * M.A.MIN, 'One minute is 60 seconds, not an hour.']],
    why: `${f(M.W)} kg/s × ${f(M.A.MIN)} s = ${f(M.perMin)} kg.` },
  tone: 'encouraging', say: 'Placeholder. Mass flow times time gives the mass. A minute is sixty seconds.' },
{ ch: 1, pic: P.hook, card: { kick: 'Next', title: 'Practise, then the design task', body: 'Placeholder: what the learner does next.', cta: { href: 'index.html#practise', label: 'Start practising ›' } },
  tone: 'warmly', say: 'Placeholder ending. Now practise it, then try the design task.' }
];

window.LESSON = {
  id: '{{id}}-watch', v: 2, title: '{{title}}', tag: '{{id}} · Watch · {{watch}} min to listen',
  chapters: ['The question', 'Your turn'], steps: B, sources: SRC, back: 'index.html', backLabel: 'Back to the unit', keyHref: 'index.html#key',
  recap: ['Placeholder: the first thing to remember.', 'Placeholder: the second thing to remember.'],
  next: { label: 'Next', title: 'start practising', href: 'index.html#practise' },
  calc: { W: M.W, MIN: M.A.MIN, perMin: M.perMin },
  lit: [0, 1, 2],
  asserts: [['placeholder: one minute is 60 seconds', M.A.MIN === 60]],
  referee: []
};
})();
