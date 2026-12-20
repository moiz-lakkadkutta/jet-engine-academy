/* Fixture for player/test/cues.mjs: a tiny lesson that exercises the picture cue contract (player.js, above cuePic).
   Steps 1-3 share data-stage "rig" (matched data-k line, path, circles; unmatched parts; data-at cues). Step 3 has eqAt.
   Step 4 is another stage. Steps 5 and 6 show the same picture, with a CSS loop and a SMIL loop. Step 7 highlights
   (data-hi) a swirl part (data-q) and a part with no quantity, under a board with a Vθ and a U term. Step 8 has a CSS
   animation keyed on .at at sentence 0. Step 9 colours its board terms by quantity. Steps 10 and 11 share data-stage "slow":
   step 11 sets its own morph (data-mo 1800 ms, data-mo-hold 300 ms) and brings a new label. Step 12 asks, and its answer
   lands in the picture. Not a course lesson:
   check.mjs skips docs/lessons/player/. */
(function () {
'use strict';
const rig = o => `<svg viewBox="0 0 400 260" data-stage="rig" role="img" aria-label="fixture rig ${o.n}">
  <text x="20" y="30" class="title">Rig ${o.n}</text>
  <line data-k="arm" ${o.armAt == null ? '' : `data-at="${o.armAt}" `}x1="20" y1="100" x2="${o.x2}" y2="100" stroke="currentColor" stroke-width="4"/>
  <path data-k="curve" d="M20 160 Q${(20 + o.x2) / 2} ${o.qy} ${o.x2} 160" fill="none" stroke="currentColor" stroke-width="3"/>
  <circle data-k="dot" cx="${o.x2}" cy="100" r="${o.r}" fill="currentColor"/>
  <circle data-k="hub" cx="20" cy="100" r="6" fill="currentColor"/>
  ${o.only}
  <g data-at="1" class="cue1"><text x="20" y="220">first cue</text></g>
  <g data-at="2" class="cue2"><rect x="${o.x2 - 30}" y="190" width="60" height="30" fill="none" stroke="currentColor"/></g>
</svg>`;
const A = rig({ n: 'A', x2: 120, qy: 120, r: 8, only: '<text class="onlyA" x="200" y="60">only in A</text>' });
const Bp = rig({ n: 'B', x2: 260, qy: 100, r: 12, armAt: 1, only: '<rect class="onlyB" x="300" y="40" width="40" height="30" fill="currentColor"/>' });
const C = rig({ n: 'C', x2: 340, qy: 80, r: 16, only: '' });
const D = `<svg viewBox="0 0 300 200" data-stage="other" role="img" aria-label="fixture other"><line data-k="arm" x1="10" y1="10" x2="290" y2="190" stroke="currentColor" stroke-width="4"/><circle data-at="1" class="cueD" cx="150" cy="100" r="20" fill="currentColor"/></svg>`;
const E = `<svg viewBox="0 0 300 200" role="img" aria-label="fixture loops"><style>@keyframes fxspin{to{transform:rotate(360deg)}}.spin{transform-origin:150px 100px;animation:fxspin 3s linear infinite}</style>
  <rect class="spin" x="120" y="70" width="60" height="60" fill="currentColor"/>
  <circle class="smil" cx="40" cy="100" r="10" fill="currentColor"><animate attributeName="cx" values="40;260;40" dur="4s" repeatCount="indefinite"/></circle></svg>`;
const H = `<svg viewBox="0 0 300 200" role="img" aria-label="fixture highlight">
  <line class="hiq" data-q="swirl" data-hi="1" x1="30" y1="60" x2="270" y2="60" stroke="var(--q-swirl)" stroke-width="4"/>
  <g class="hip" data-hi="2"><circle cx="150" cy="140" r="30" fill="none" stroke="var(--q-axial)" stroke-width="3"/></g></svg>`;
/* step 8: a CSS animation keyed on .at (the way pics/hook.js counts up), which must start again whenever sentence 0 does */
const R = `<svg viewBox="0 0 300 200" role="img" aria-label="fixture restart"><style>@keyframes fxrise{from{opacity:.4}to{opacity:1}}.rise.at{animation:fxrise 20s linear}</style>
  <rect class="rise" data-at="0" x="100" y="60" width="100" height="80" fill="currentColor"/><g data-at="1" class="cueR"><circle cx="40" cy="100" r="10" fill="currentColor"/></g></svg>`;
/* steps 10-11: a long morph with a hold (player.js moOf): the arm holds at 120 for 300 ms, then grows to 300 by 1800 ms; the
   label .slowB is new and fades in over the last 30 % */
const slow = o => `<svg viewBox="0 0 400 200" data-stage="slow"${o.mo ? ` data-mo="${o.mo}" data-mo-hold="${o.hold}"` : ''} role="img" aria-label="fixture slow ${o.n}">
  <line data-k="arm" x1="20" y1="100" x2="${o.x2}" y2="100" stroke="currentColor" stroke-width="4"/>
  <circle data-k="hub" cx="20" cy="100" r="6" fill="currentColor"/>${o.only}</svg>`;
const S1 = slow({ n: 'A', x2: 120, only: '' }), S2 = slow({ n: 'B', x2: 300, mo: 1800, hold: 300, only: '<text class="slowB" x="200" y="150">opened</text>' });
const W = `<svg viewBox="0 0 300 200" role="img" aria-label="fixture answer: a wheel" data-label-done="fixture answer: the wheel turns right"><style>.won{opacity:0}.pic:has(~ .ask .go:not([hidden])) .won{opacity:1}</style>
  <circle cx="150" cy="100" r="60" fill="none" stroke="currentColor" stroke-width="4"/><text class="won" x="150" y="190" text-anchor="middle">right</text></svg>`;
const steps = [
  { ch: 0, pic: A, say: 'The rig starts short. Here is the first cue. And here is the second cue.' },
  { ch: 0, pic: Bp, say: 'Now the arm grows longer. The arm itself was already shown. The box moves with it.' },
  { ch: 1, pic: C, eq: [['P|P|v'], ['T|T|v', 'x|×|o', 'w|ω|v']],
    eqAt: { 0: [['P|P|v'], ['q|?|v']], 2: [['P|P|v'], ['T|T|v']] },
    more: 'The board says it again, whole.',
    say: 'The board starts with a question. It stays for one more sentence. Then the torque arrives. Finally omega joins it.' },
  { ch: 1, pic: D, say: 'A different stage cuts. Its part builds on cue.' },
  { ch: 2, pic: E, say: 'Loops run here. They keep running.' },
  { ch: 2, pic: E, say: 'The same picture again. Still running.' },
  { ch: 2, pic: H, eq: [['dh|Δh₀|v'], ['U|U|v', 'V|Vθ₂|v']], say: 'Now watch the swirl. The swirl line swells. Then the ring swells.' },
  { ch: 2, pic: R, say: 'The block rises from the start. Then a dot joins it.' },
  /* step 9: board quantity colours (player.js qOf): ωr₂ blade, r₂Vθ₂ swirl (a product takes its velocity's colour), Cx axial,
     W₁ rel, ṁ and Δh₀ ink; r₂Vθ₂ and Δh₀ highlighted ("now"), which keeps their colours */
  { ch: 2, pic: H, eq: [['dh|Δh₀|v'], ['U|ωr₂|v', 'V|r₂Vθ₂|v', 'mi|−|o', 'c|Cx|v', 'w|W₁|v', 'm|ṁ|v']], hl: ['V', 'dh'], say: 'Every term in its colour. The highlight keeps it.' },
  { ch: 2, pic: S1, say: 'A short arm.' },
  { ch: 2, pic: S2, say: 'It opens slowly, after a pause.' },
  /* step 12 (round 4, S1): a question whose answer lands in the picture: the part .won shows once Continue does (the answer
     reward selector), and the picture's words for a screen reader change from the pre-answer aria-label to data-label-done */
  { ch: 2, pic: W, say: 'Which way does it turn?', ask: { q: 'Which way?', choices: ['Left', 'Right'], ans: 1, why: 'It turns right.' } }
];
window.LESSON = {
  id: 'cues-fixture', v: 2, title: 'Cue fixture', tag: 'player test fixture',
  chapters: ['Morph', 'Board', 'Loops'], steps,
  recap: ['Pictures change in place.'], sources: ['player/test/cues.mjs']
};
})();
