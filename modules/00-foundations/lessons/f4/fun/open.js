/* f4 · the opening. The player is kit/fun/open.js. An everyday go-around, not one real flight (the brief says so on purpose: no accident, no person).
   Facts: 14 CFR 25.119 (landing climb) counts the thrust that is there 8 seconds after the levers start to move: ecfr.gov, text of 1 January 2026,
   read on 29 December 2026. The levers' half second is module 00's own. No hint at the answer: nothing here says heavy, slow or fade. */
(function () {
'use strict';
const { lin, svg } = window.JetOpen.draw, c = n => `fill="var(--jo-${n})"`, u = n => `fill="url(#jo-${n})"`, s = (n, w) => `stroke="var(--jo-${n})" stroke-width="${w}"`, big = 'text-anchor="middle" style="font-size:22px"', range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const wide = 'x="-900" width="2200"';
/* an airliner from the side, 260 long, nose to the left */
const plane = gear => `<path d="M206 22L230-16H250L243 27Z" ${c('tail')}/><path d="M0 40C5 29 22 21 46 20H192C216 20 240 24 254 27C240 37 214 45 188 45H32C12 45 1 45 0 40Z" ${u('hull')} class="edge"/><path d="M16 31L27 25L40 24V31Z" ${c('ink')}/><path d="M56 29H196" ${s('metal-3', 4)} stroke-dasharray="4 5"/>
  <path d="M222 28L254 20L262 24L236 34Z" ${c('metal-2')}/><path d="M88 38L144 37L184 58L170 61L100 47Z" ${c('metal-2')} class="edge"/><rect x="92" y="47" width="42" height="17" rx="8" ${c('metal-1')} class="edge"/><path d="M134 50L144 53V59L134 62Z" ${c('metal-3')}/>
  ${gear ? `<path d="M42 45V60M152 52V66" ${s('metal-2', 3)}/><circle cx="42" cy="62" r="5" ${c('ink')}/><circle cx="148" cy="68" r="6" ${c('ink')}/><circle cx="158" cy="68" r="6" ${c('ink')}/>` : ''}<circle cx="96" cy="46" r="3" ${c('text')} class="glow"/>`;
const field = `<rect ${wide} y="-700" height="970" ${u('dusk')}/><g ${c('hill')}><path d="M-900 262L-500 232L-220 250L40 226L250 248L480 230L900 252L1300 238V270H-900Z"/></g><rect ${wide} y="262" height="900" ${u('ground')}/><path d="M-300 306H250L330 286H-120Z" ${c('metal-4')}/><path d="M-40 297H20M60 296H120M160 295H214" ${s('text', 3)}/>${range(9, i => `<circle cx="${-60 + i * 48}" cy="${311 - i * 2.4}" r="3" ${c('sun')} class="glow"/>`)}`;
const DEFS = `<defs>${lin('dusk', [['0%', 'top'], ['62%', 'high'], ['88%', 'tail', .75], ['100%', 'sun']])}${lin('ground', [['0%', 'metal-4'], ['40%', 'top']])}${lin('hull', [['0%', 'text'], ['45%', 'metal-1'], ['100%', 'metal-3']])}${lin('knob', [['0%', 'metal-1'], ['100%', 'metal-3']])}</defs>`;
const DOWN = svg('down', 'Evening at an airport. An airliner with its wheels down sinks towards the runway lights.', `${DEFS}${field}<g class="fly"><g transform="translate(96 132) rotate(-3 130 30)">${plane(1)}</g></g>`);
/* the levers: two, on a curved box; they turn from idle to full */
const lever = (x, o) => `<g class="lev" style="transform-origin:${x}px 262px"><path d="M${x} 262V128" ${s(o ? 'metal-3' : 'metal-2', 13)} stroke-linecap="round"/><rect x="${x - 25}" y="100" width="50" height="34" rx="14" ${u('knob')} class="edge"/></g>`;
const LEVERS = svg('levers', 'Two levers between the pilots’ seats. They move from idle at the back all the way forward.', `<path d="M66 262A134 134 0 0 1 334 262Z" ${c('metal-4')} class="edge"/><path d="M96 262A104 104 0 0 1 304 262" fill="none" ${s('metal-3', 3)} stroke-dasharray="2 11"/>${lever(216, 1)}${lever(190)}<rect x="40" y="258" width="320" height="58" rx="12" ${c('metal-3')} class="edge"/><text x="86" y="294" text-anchor="middle">full</text><text x="314" y="294" text-anchor="middle">idle</text>`);
/* the fan from the front, and a count of the seconds */
const blade = `<path d="M-5-27C-20-60-14-92 4-108C20-104 24-98 25-94C10-80 8-52 7-26Z"/>`;
const FAN = svg('fan', 'The front of an engine. Its big fan turns. The seconds are counted: one, two, three.', `<circle cx="200" cy="138" r="130" ${c('metal-3')}/><circle cx="200" cy="138" r="130" fill="none" ${s('metal-1', 11)}/><circle cx="200" cy="138" r="114" ${c('top')}/><g transform="translate(200 138)"><g class="rot">${range(18, i => `<g transform="rotate(${i * 20})" ${c(i % 2 ? 'metal-2' : 'metal-1')}>${blade}</g>`)}<circle r="30" ${c('metal-4')}/><path d="M0-16A16 16 0 0 1 16 0A8 8 0 0 1 0 0A8 8 0 0 0-16 0" fill="none" ${s('text', 5)} stroke-linecap="round"/></g></g>
  ${[1, 2, 3].map((n, i) => `<g class="o-on k-s${n}"><circle cx="${116 + i * 84}" cy="306" r="25" ${c('paper')}/><text class="w" x="${116 + i * 84}" y="316" text-anchor="middle" style="font-size:28px">${n}</text></g>`).join('')}`);
const AWAY = svg('away', 'The airliner climbs away from the runway, its wheels up.', `${field}<g class="up"><g transform="translate(70 96) rotate(13 130 30)">${plane(0)}</g></g>`);
const ASK = svg('ask', 'A clock face with eight seconds marked, and a question mark.', `<circle cx="200" cy="158" r="118" ${c('metal-4')}/><circle cx="200" cy="158" r="118" fill="none" ${s('metal-1', 8)}/>${range(12, i => `<path d="M200 54V${i % 3 ? 64 : 72}" ${s('metal-1', 4)} transform="rotate(${i * 30} 200 158)"/>`)}<path class="o-on k-eight" d="M200 158V62A96 96 0 0 1 ${(200 + 96 * Math.sin(48 * Math.PI / 180)).toFixed(1)} ${(158 - 96 * Math.cos(48 * Math.PI / 180)).toFixed(1)}Z" ${c('sun')}/><text class="o-on k-eight" x="200" y="312" ${big}>8 seconds</text>
  <g class="o-on k-ask"><circle cx="200" cy="158" r="52" ${c('paper')}/><text class="w" x="200" y="184" text-anchor="middle" style="font:400 74px var(--f-serif)">?</text></g>`);

/* the one table of times; a recording brings its own. moves: seconds after the sentence's start, at the word the thing belongs to */
const LINES = [
  { t: 0, scene: 'down', say: 'An airliner comes in to land. The runway is close.', moves: { fly: 0.21 } },
  { t: 3.81, scene: 'down', say: 'Then the pilot decides: not this time. We climb away and try again.' },
  { t: 8.81, scene: 'levers', say: 'The levers go forward, all the way. That takes half a second.', moves: { push: 0.79 } },
  { t: 12.82, scene: 'fan', say: 'But the full thrust is not there yet. One... two... three...', moves: { turn: 0.14, s1: 2.48, s2: 3.55, s3: 4.4 } },
  { t: 18.57, scene: 'away', say: 'Then it comes, and the aircraft climbs away.', moves: { up: 0.09 } },
  { t: 21.84, scene: 'ask', say: 'The rules for airliners even plan for this wait: eight seconds.', moves: { eight: 2.71 } },
  { t: 26.24, scene: 'ask', say: 'So what is the engine doing all that time?', moves: { ask: 0.43 } }];
const CSS = `.jo .edge{stroke:var(--jo-top);stroke-width:1.2;stroke-linejoin:round}.jo{--jo-hill:color-mix(in srgb,var(--jo-high) 55%,var(--jo-top))}
.jo .fly{transform:translate(150px,-58px)}.jo.m-fly .fly{transform:none;transition:transform 8.5s linear}
.jo .lev{transform:rotate(38deg)}.jo.m-push .lev{transform:rotate(-34deg);transition:transform .5s ease-in-out}
.jo.m-turn .rot{animation:f4-turn 7s cubic-bezier(.5,0,.8,.6) both}@keyframes f4-turn{to{transform:rotate(1500deg)}}
.jo .up{transform:translate(70px,46px)}.jo.m-up .up{transform:translate(-26px,-22px);transition:transform 4s ease-in}
@media (max-height:480px) and (min-width:560px){.jo:not(.o-end) .o-words{--pan:color-mix(in srgb,var(--jo-top) 82%,transparent);background:var(--pan);box-shadow:0 0 0 10px var(--pan);border-radius:2px}}`;   /* a phone held sideways: the words stand beside the picture, on the bright evening sky, so they get a dark panel */

window.JetOpen.make({ id: 'f4', lines: LINES, end: 28.6, css: CSS, voice: () => window.F4_OPEN_VOICE, scenes: { down: DOWN, levers: LEVERS, fan: FAN, away: AWAY, ask: ASK },
  safe: { from: 1, to: 4, text: 'Normal and safe. Every crew practises it.' },
  card: { title: 'Meet ESN 011', who: 'This is ESN 011, the airliner engine you help to build and test in this course. A rule says how fast it must answer the levers.', can: 'At the end you can work out how long an engine takes to answer, and choose how slowly its fan may turn before a landing.' } });
})();
