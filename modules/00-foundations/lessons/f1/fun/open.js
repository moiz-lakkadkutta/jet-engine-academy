/* f1 · the opening (sample "fun to learn", owner's yes 2026-12-24): about 31 s before the lesson, on the first "Start the unit".
   Hope's words (fun/open-voice.js) over three drawn scenes, then a card: who ESN 011 is and what the learner can do at the end.
   - LINES is the one table of times: a sentence, when it starts in the recording (s), its scene, its moves. The sound is the clock.
     window.F1_OPEN_VOICE = { mime, a: base64 }; another recording may bring its own times: t: [a start for each line], end: s.
   - It sounds only after the tap that opens it (arm() starts the sound inside that tap, as a phone asks). Muted, refused, or with the lesson's Voice
     off it is silent at the same pace: the words stand on the screen, and no phone voice reads them.
   - It lies over #watch (the button still goes there first). Skip is one tap, Escape too; Pause stops everything, and so does a hidden tab.
   - Reduced motion: the scenes change with the sentences, nothing moves in them.
   - Shown once, and never when there is progress or on a deep link. F1Open.play() shows it again.
   Numbers from calc.js (window.F1). Flight 143 flew west in the evening of 23 July: the low sun is ahead. The left engine stopped first. */
(function () {
'use strict';
const F = window.F1, G = F.G, D = document, n = v => window.LP.f(v), KEY = 'jet-f1-opening';
/* moves: what changes in the drawing at a word inside the sentence, and how long after the sentence's start (s) */
const LINES = [
  { t: 0, scene: 'fly', say: 'Okay, so... picture this.' },
  { t: 2.54, scene: 'fly', say: `It’s ${G.year}.`, moves: { year: .2 } },
  { t: 4.35, scene: 'fly', say: `Brand-new plane, ${n(G.alt)} feet up.`, moves: { alt: 1.13 } },
  { t: 7.61, scene: 'fly', say: 'And one engine just... stops.', moves: { off1: 1.07 } },
  { t: 10.26, scene: 'fly', say: 'Okay. Not great.' },
  { t: 12.72, scene: 'fly', say: 'And then the OTHER one stops.', moves: { off2: 1.34 } },
  { t: 15.07, scene: 'fly', say: 'Everybody got out fine, by the way.' },
  { t: 17.15, scene: 'fly', say: 'But here’s the crazy part:' },
  { t: 19.01, scene: 'sum', say: 'nobody forgot the fuel!' },
  { t: 20.84, scene: 'sum', say: 'Somebody just... mixed up two units.', moves: { units: 1.36 } },
  { t: 23.16, scene: 'sum', say: 'One tiny little sum.', moves: { ring: .26 } },
  { t: 24.9, scene: 'sum', say: 'So... wanna find the mistake with me? Come on.', moves: { lens: 1.08 } },
  { t: 27.81, scene: 'esn', say: 'And then we’ll try the same trick on our own jet engine.' }];
const END = 30.6, SAFE = { from: 5, to: 7, text: `All ${G.people} people landed safely.` };
const CARD = { title: 'Meet ESN 011', who: 'This is ESN 011, the airliner engine you help to build and test in this course.', can: 'At the end you can do four things: change one unit into another, turn a formula round, work out how fast the tips of its fan move, and find the angle at which the air meets them.' };

/* every colour of the opening, named once. --fun-* (fun/look.css) wins where it is set */
const TOKENS = `--f1o-top:var(--fun-sky,#0b1526);--f1o-high:var(--fun-sky-3,#2a4a78);--f1o-low:#a4503f;--f1o-sun:var(--fun-go,#ffb443);--f1o-text:#fff8ec;
--f1o-cold:var(--temp-1);--f1o-cool:var(--temp-2);--f1o-hot:var(--temp-4);--f1o-white-hot:var(--temp-5);
--f1o-metal-1:var(--fun-case,#dfe9f7);--f1o-metal-2:#a9b6cc;--f1o-metal-3:#5b6b8a;--f1o-metal-4:#1a2944;--f1o-paper:var(--fun-paper,#fff0cf);--f1o-ink:#232a45;--f1o-pen:#b93a00;--f1o-truck:var(--fun-truck,#ffc02e);--f1o-truck-2:#b97a00;--f1o-cab:var(--fun-cab,#ff7d5c);--f1o-tail:var(--fun-tail,#ff7d5c);--f1o-port:#ff5a4e;--f1o-star:#3ddc84`;

const CSS = `.f1o{${TOKENS};position:fixed;inset:0;z-index:9000;display:grid;grid-template-rows:auto minmax(0,1fr) auto;color:var(--f1o-text);font-family:var(--f-ui);background:linear-gradient(var(--f1o-top),var(--f1o-high) 27%,var(--f1o-low) 48%,var(--f1o-high) 70%,var(--f1o-top));padding:max(8px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left));overflow:auto;overscroll-behavior:contain;outline:none}
.f1o .o-bar{display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:48px;position:relative;z-index:2}
.f1o button{font:600 16px var(--f-ui);min-height:44px;border-radius:999px;cursor:pointer;color:var(--f1o-text);background:color-mix(in srgb,var(--f1o-top) 72%,transparent);border:1px solid color-mix(in srgb,var(--f1o-text) 55%,transparent);padding:0 18px}
.f1o button:focus-visible{outline:none;box-shadow:0 0 0 2px var(--f1o-top),0 0 0 5px var(--f1o-text)}
.f1o .o-go{background:var(--f1o-text);color:var(--f1o-ink);border-color:var(--f1o-text);min-height:52px;font-size:17px;width:100%}
.f1o .o-stage{position:relative;min-height:0}.f1o .o-stage svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;opacity:0;visibility:hidden;transition:opacity .5s,visibility 0s .5s}
.f1o[data-scene=fly] .s-fly,.f1o[data-scene=sum] .s-sum,.f1o[data-scene=esn] .s-esn{opacity:1;visibility:visible;transition:opacity .5s}
.f1o svg text{font:600 17.8px var(--f-ui);fill:var(--f1o-text);paint-order:stroke;stroke:var(--f1o-top);stroke-width:4px;stroke-linejoin:round}
.f1o svg text.w{fill:var(--f1o-ink);stroke:none}
.f1o .o-words{max-width:34em;margin:0 auto;width:100%;text-align:center;position:relative;z-index:2}
.f1o .o-say{font:400 30px/1.18 var(--f-serif);margin:0;min-height:3.6em;display:flex;align-items:center;justify-content:center;text-wrap:balance}
.f1o .o-say span{animation:o-in .45s both}
.f1o .o-safe{margin:0 auto 8px;min-height:36px;font-size:16px;font-weight:600}.f1o .o-safe span{display:inline-block;padding:7px 14px;border-radius:999px;background:var(--f1o-top);border:1px solid var(--f1o-star);animation:o-in .45s both}
.f1o .o-safe span::before{content:"✓ ";color:var(--f1o-star)}
.f1o .o-line{height:4px;border-radius:2px;background:color-mix(in srgb,var(--f1o-text) 28%,transparent);overflow:hidden;margin-top:8px}.f1o .o-line i{display:block;height:100%;background:var(--f1o-sun);transform-origin:0 50%;transform:scaleX(0)}
.f1o .o-card{display:none;text-align:left}.f1o.o-end .o-card{display:block}.f1o.o-end :is(.o-say,.o-safe,.o-line,.o-pause,.o-skip){display:none}
.f1o .o-card h2{font:400 32px/1.1 var(--f-serif);margin:0 0 8px;outline:none}.f1o .o-card p{font-size:17px;line-height:1.45;margin:0 0 10px}.f1o .o-again{width:100%;margin-top:10px}
.f1o .o-top{display:flex;align-items:baseline;justify-content:space-between;gap:12px}.f1o .o-card .o-time{margin:0;white-space:nowrap}
.f1o .o-on{opacity:0;transition:opacity .5s}
.m-year:not(.m-alt) .k-year,.m-alt .k-alt,.m-off1 .k-off1,.m-off2 .k-off2,.m-units .k-units,.m-ring .k-ring,.m-lens .k-lens{opacity:1}
.f1o .k-run{transition:opacity .9s}.m-off1 .e1 .k-run,.m-off2 .e2 .k-run{opacity:0}
/* both engines stopped on the way down, not at the height of the cruise */
.m-alt.m-off1 .k-alt{opacity:0}
.f1o .k-plane{transition:transform 2.4s ease-in-out}.m-off2 .k-plane{transform:translateY(16px) rotate(-3deg)}
.f1o .k-lens{transform:translate(70px,40px);transition:opacity .4s,transform 1.4s ease-out}.m-lens .k-lens{transform:none}
.f1o .a{animation-play-state:running}.f1o .cl{animation:o-cloud 9s linear infinite;animation-delay:calc(var(--i)*-1.5s);transform-origin:200px 222px}
.f1o .bob{animation:o-bob 3.6s ease-in-out infinite alternate}.f1o .glow{animation:o-glow 1.4s ease-in-out infinite alternate}
.f1o .spin{animation:o-spin 2.6s linear infinite}.f1o .in{animation:o-air 2s linear infinite;animation-delay:calc(var(--i)*-.66s)}.f1o .out{animation:o-jet 1.5s linear infinite;animation-delay:calc(var(--i)*-.5s)}
@keyframes o-in{from{opacity:0;transform:translateY(8px)}}@keyframes o-cloud{0%{transform:scale(.12);opacity:0}15%{opacity:.75}75%{opacity:.75}100%{transform:scale(2.1);opacity:0}}
@keyframes o-bob{from{transform:translateY(-3px)}to{transform:translateY(3px)}}@keyframes o-glow{from{opacity:.75}to{opacity:1}}@keyframes o-spin{to{transform:rotate(360deg)}}
@keyframes o-air{from{transform:translateX(-34px);opacity:0}40%{opacity:1}to{transform:translateX(14px);opacity:0}}@keyframes o-jet{from{transform:translateX(-10px);opacity:0}35%{opacity:1}to{transform:translateX(40px);opacity:0}}
.f1o.o-hold *{animation-play-state:paused!important}
@media (min-width:700px){.f1o .o-say{font-size:40px;min-height:2.5em}.f1o .o-card{max-width:30em;margin:0 auto}}
@media (max-height:700px) and (max-width:699px){.f1o .o-say{font-size:26px;min-height:2.5em}.f1o .o-card h2{font-size:28px}.f1o .o-card p{font-size:16px;line-height:1.38;margin-bottom:8px}}
@media (max-height:480px) and (min-width:560px){.f1o{grid-template-rows:auto minmax(0,1fr);grid-template-columns:1fr 1fr;column-gap:20px}.f1o .o-bar{grid-column:1/3}.f1o .hz{display:none}.f1o .o-words{align-self:center}.f1o .o-say{font-size:26px;min-height:3.6em}.f1o .o-card h2{font-size:26px}.f1o .o-card p{font-size:16px;line-height:1.35;margin-bottom:6px}.f1o .o-go{min-height:44px}.f1o .o-again{margin-top:6px}}
@media (prefers-reduced-motion:reduce){.f1o *{animation:none!important;transition:none!important}.f1o .cl{transform:scale(calc(.5 + var(--i)*.24));opacity:.6}.f1o .in,.f1o .out{opacity:1}}html.rm .f1o *{animation:none!important;transition:none!important}`;

/* --- the drawings, all in a 400 x 340 frame --- */
const lin = (id, stops, a = 'x1="0" x2="0" y1="0" y2="1"') => `<linearGradient id="f1o-${id}" ${a}>${stops.map(([o, c, op]) => `<stop offset="${o}" stop-color="var(--f1o-${c})"${op == null ? '' : ` stop-opacity="${op}"`}/>`).join('')}</linearGradient>`;
const rad = (id, stops) => lin(id, stops, '').replace(/linear/g, 'radial'), ACROSS = 'x1="0" x2="1" y1="0" y2="0"';
const svg = (cls, label, body) => `<svg class="${cls}" viewBox="0 0 400 340" role="img" aria-label="${label}">${body}</svg>`;

/* a 767 from behind, 7 px to the metre: span 47.6 m, body 5 m, engines 7.9 m out */
const cloud = i => { const [x, y, s] = [[60, 250, 1], [345, 262, .9], [150, 292, 1.1], [270, 246, .7], [-10, 300, 1.2], [420, 300, 1.2]][i]; return `<g class="cl" style="--i:${i}"><path transform="translate(${x} ${y}) scale(${s})" d="M-40 10A10 10 0 0 1-33-6A15 15 0 0 1-10-13A20 20 0 0 1 20-10A12 12 0 0 1 42 10Z" fill="url(#f1o-cl)"/></g>`; };
const engine = (x, c) => `<g class="${c}"><g class="k-run"><path d="M${x - 6} 22L${x + (x < 0 ? -46 : -14)} 168H${x + (x < 0 ? 14 : 46)}L${x + 6} 22Z" fill="url(#f1o-tr)"/></g><path d="M${x - 3} 4H${x + 3}V14H${x - 3}Z" fill="var(--f1o-metal-3)"/><circle cx="${x}" cy="20" r="12" fill="var(--f1o-tail)"/><circle cx="${x}" cy="20" r="8.5" fill="var(--f1o-metal-4)"/><g class="k-run"><circle class="glow" cx="${x}" cy="20" r="19" fill="url(#f1o-gl)"/><circle cx="${x}" cy="20" r="7" fill="var(--f1o-white-hot)"/></g></g>`;
const half = s => `<g transform="scale(${s} 1)"><path d="M14 2L166-24L167-20L16 14Z" fill="url(#f1o-wg)"/><path d="M16 14L167-20L166-18L16 17Z" fill="var(--f1o-metal-4)"/><path d="M8-12L65-20L66-17L9-5Z" fill="url(#f1o-wg)"/></g>`;
const FLY = svg('s-fly', `An airliner from behind, flying into a low sun above the clouds. First its left engine stops glowing, then the right one.`,
  `<defs>${lin('cl', [[0, 'text', .7], [1, 'low', .1]])}${lin('tr', [[0, 'sun', .75], [.25, 'text', .4], [1, 'text', 0]])}${lin('bd', [[0, 'metal-1'], [.5, 'metal-2'], [1, 'metal-3']])}${lin('wg', [[0, 'metal-2'], [1, 'metal-1']], ACROSS)}${rad('gl', [[0, 'white-hot', .95], [.4, 'hot', .65], [1, 'hot', 0]])}${rad('sn', [[0, 'white-hot', 1], [.16, 'sun', .8], [1, 'sun', 0]])}</defs>
<circle cx="200" cy="222" r="150" fill="url(#f1o-sn)"/><path class="hz" d="M-400 222H800" stroke="var(--f1o-sun)" stroke-width="1.5" opacity=".7"/>${[0, 1, 2, 3, 4, 5].map(cloud).join('')}
<g transform="translate(200 142)"><g class="k-plane"><g class="bob">${engine(-55, 'e1')}${engine(55, 'e2')}${half(1)}${half(-1)}<path d="M-3.5-16L-1.5-80H1.5L3.5-16Z" fill="var(--f1o-tail)"/><circle r="18" fill="url(#f1o-bd)"/><circle r="6" cy="-1" fill="var(--f1o-metal-3)"/><circle cx="-166" cy="-22" r="3" fill="var(--f1o-port)"/><circle cx="166" cy="-22" r="3" fill="var(--f1o-star)"/></g></g></g>
<text class="o-on k-year" x="200" y="34" text-anchor="middle" style="font:400 54px var(--f-serif)">${G.year}</text><text class="o-on k-alt" x="200" y="28" text-anchor="middle" style="font-size:20px">${n(G.alt)} ft</text>
<text class="o-on k-off1" x="104" y="206" text-anchor="middle">stopped</text><text class="o-on k-off2" x="296" y="206" text-anchor="middle">stopped</text>`);

/* the truck did come, and the sheet was filled in. The sum stays open: the lesson finds the number */
const row = (y, a, b) => `<text x="22" y="${y}" class="w">${a}</text><text x="196" y="${y}" class="w" text-anchor="end">${b}</text>`;
const SUM = svg('s-sum', `A fuel truck, and the fuel sheet: in the tanks ${n(G.onL)} L, needed ${n(G.needKg)} kg, add: a question mark. A magnifying glass moves over it.`,
  `<defs>${lin('tk', [[0, 'metal-1'], [.45, 'truck'], [1, 'truck-2']])}${lin('gs', [[0, 'cool', .35], [1, 'text', .12]])}</defs><ellipse cx="200" cy="300" rx="190" ry="10" fill="var(--f1o-top)" opacity=".5"/>
<g transform="translate(16 214)"><rect x="0" y="66" width="164" height="9" fill="var(--f1o-metal-4)"/><rect width="116" height="66" y="4" rx="28" fill="url(#f1o-tk)"/><path d="M122 70V22Q122 14 130 14H144Q152 14 154 21L164 46V70Z" fill="var(--f1o-cab)"/><path d="M131 23H143L151 45H131Z" fill="var(--f1o-top)"/><text x="58" y="45" text-anchor="middle" class="w">FUEL</text>${[24, 50, 142].map(x => `<circle cx="${x}" cy="78" r="14" fill="var(--f1o-metal-4)"/><circle cx="${x}" cy="78" r="6" fill="var(--f1o-metal-2)"/>`).join('')}</g>
<g transform="translate(164 2) rotate(3)"><rect width="218" height="196" rx="10" fill="var(--f1o-paper)"/><rect x="78" y="-9" width="62" height="20" rx="6" fill="var(--f1o-metal-3)"/><g><text x="22" y="38" class="w">Fuel sheet</text><path d="M22 49H196" stroke="var(--f1o-ink)" stroke-width="1.5"/>${row(79, 'in the tanks', `${n(G.onL)} L`)}${row(109, 'needed', `${n(G.needKg)} kg`)}<path d="M22 123H196" stroke="var(--f1o-ink)" stroke-width="1.5"/>${row(160, 'add', '? L')}</g><path class="o-on k-units" d="M184 84H198M174 114H198" stroke="var(--f1o-pen)" stroke-width="4" stroke-linecap="round"/>
<path class="o-on k-ring" transform="translate(5 -28)" d="M150 184C148 164 204 158 208 180C211 204 156 208 150 184C149 176 158 167 172 165" fill="none" stroke="var(--f1o-pen)" stroke-width="4" stroke-linecap="round"/></g>
<g class="o-on k-lens"><g transform="translate(-10 -56)"><circle cx="355" cy="226" r="31" fill="url(#f1o-gs)" stroke="var(--f1o-metal-1)" stroke-width="7"/><path d="M332 249L304 280" stroke="var(--f1o-metal-3)" stroke-width="15" stroke-linecap="round"/><path d="M332 249L304 280" stroke="var(--f1o-sun)" stroke-width="7" stroke-linecap="round"/></g></g>`);

/* ESN 011 on its stand: cold air in on the left, hot gas out on the right. The fan has its real number of blades */
const blade = i => `<path transform="rotate(${360 * i / F.blades})" d="M-3-24C-10-44-9-66 1-84L13-81C5-64 4-44 6-23Z" fill="url(#f1o-fb)"/>`;
const arrow = (x, y, c, k, i) => `<g class="${c}" style="--i:${i}"><path d="M${x} ${y}h26m-9-7l9 7l-9 7" fill="none" stroke="var(--f1o-${k})" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const ESN = svg('s-esn', 'ESN 011, a big airliner engine on its test stand: the fan turns, cold air goes in at the front and hot gas comes out at the back.',
  `<defs>${lin('fb', [[0, 'cool'], [1, 'cold']])}${lin('nc', [[0, 'metal-1'], [.3, 'metal-2'], [1, 'metal-4']])}${lin('cr', [[0, 'metal-2'], [1, 'hot']], ACROSS)}${lin('pl', [[0, 'white-hot', .95], [.35, 'hot', .7], [1, 'hot', 0]], ACROSS)}${lin('by', [[0, 'cool', .5], [1, 'cool', 0]], ACROSS)}</defs>
<path d="M168-900H250V84H176Z" fill="var(--f1o-metal-4)" stroke="var(--f1o-metal-3)" stroke-width="2"/>
<path d="M282 112L400 100V240L282 228Z" fill="url(#f1o-by)"/><path class="glow" d="M318 146L420 138V202L318 194Z" fill="url(#f1o-pl)"/>
<path d="M270 122C296 126 312 138 322 146V194C312 202 296 214 270 218Z" fill="url(#f1o-cr)"/><path d="M322 154L350 170L322 186Z" fill="var(--f1o-metal-3)"/>
<path d="M106 72C180 66 244 82 286 110V230C244 258 180 274 106 268Z" fill="url(#f1o-nc)"/><text x="213" y="160" text-anchor="middle" class="w" style="font-size:20px">ESN 011</text>
<ellipse cx="106" cy="170" rx="42" ry="98" fill="var(--f1o-metal-1)"/><ellipse cx="106" cy="170" rx="37" ry="88" fill="var(--f1o-top)"/><g transform="translate(106 170) scale(.42 1)"><g class="spin">${Array.from({ length: F.blades }, (_, i) => blade(i)).join('')}<circle r="26" fill="var(--f1o-metal-3)"/><path d="M2 5C-13 6-17-12-3-17C9-20 19-10 16 2" fill="none" stroke="var(--f1o-metal-1)" stroke-width="5" stroke-linecap="round"/></g></g>
${arrow(20, 118, 'in', 'cool', 0)}${arrow(12, 170, 'in', 'cool', 1)}${arrow(20, 222, 'in', 'cool', 2)}${arrow(356, 170, 'out', 'white-hot', 0)}
<text x="36" y="272" text-anchor="middle">cold in</text><text x="360" y="272" text-anchor="middle">hot out</text>`);

/* --- the clock and the card --- */
let live = null;
/* a phone lets sound start only inside a tap, and the opening comes a moment after it: the tap starts it, play() takes it over */
let armed = null;
const arm = () => { armed = null; const V = window.F1_OPEN_VOICE, v = D.getElementById('voice');
  if (!V || !V.a || /[?&]mute\b/.test(location.search) || navigator.webdriver || /Headless/i.test(navigator.userAgent) || v && !v.disabled && !v.checked) return;   // who never speaks: as in the lesson's player
  const a = armed = new Audio(`data:${V.mime};base64,${V.a}`); a.ready = a.play(); if (a.ready) a.ready.catch(() => {}); };
const seen = () => { try { return !!localStorage.getItem(KEY); } catch (e) { return live !== null; } };
function play(done) {
  if (live && live.el.isConnected) return live;
  const V = window.F1_OPEN_VOICE, T = V && V.t && V.t.length === LINES.length ? V.t : LINES.map(l => l.t), end = V && V.end || END;
  const back = D.activeElement, el = D.createElement('div'), off = [...D.body.children].filter(e => !e.inert && !/^(SCRIPT|STYLE)$/.test(e.tagName));
  el.className = 'f1o'; el.tabIndex = -1; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'The opening');
  el.innerHTML = `<style>${CSS}</style><div class="o-bar"><button type="button" class="o-pause">Pause</button><button type="button" class="o-skip">Skip</button></div><div class="o-stage">${FLY}${SUM}${ESN}</div>
<div class="o-words"><p class="o-safe" role="status"></p><p class="o-say" aria-live="polite"></p><div class="o-line" aria-hidden="true"><i></i></div><div class="o-card"><div class="o-top"><h2 tabindex="-1">${CARD.title}</h2><p class="o-time">about ${window.JetCourse.UNITS.f1.minutes} min in all</p></div><p>${CARD.who}</p><p>${CARD.can}</p><button type="button" class="o-go">Let’s go</button><button type="button" class="o-again">See it again</button></div></div>`;
  D.body.appendChild(el); off.forEach(e => { e.inert = true; }); const over = D.documentElement.style.overflow; D.documentElement.style.overflow = 'hidden';
  const $ = s => el.querySelector(s), bar = $('.o-line i'), pause = $('.o-pause');
  if (!armed) arm(); let audio = armed; armed = null; let at = -1, clock = 0, last = 0, held = false, over_ = false, raf = 0;
  if (audio) { audio.onerror = () => { audio = null; }; audio.onpause = () => { if (audio && audio.paused && !audio.ended) hold(); }; }   // a phone call pauses it too
  const sound = () => { const a = audio; if (!a) return; const p = a.ready || a.play(); a.ready = null; if (p) p.catch(e => { if (e.name !== 'AbortError' && a === audio) audio = null; }); };   // AbortError: Pause or Skip came first
  const move = () => { LINES.forEach((l, i) => { for (const k in l.moves) el.classList.toggle('m-' + k, clock >= T[i] + l.moves[k]); }); };
  const show = i => { at = i; el.dataset.at = i; el.dataset.scene = LINES[i].scene; $('.o-say').innerHTML = `<span>${LINES[i].say}</span>`; const s = $('.o-safe'), on = i >= SAFE.from && i <= SAFE.to; if (on !== !!s.firstChild) s.innerHTML = on ? `<span>${SAFE.text}</span>` : ''; };
  const card = () => { if (over_) return; over_ = true; cancelAnimationFrame(raf); if (audio) audio.pause(); el.classList.remove('o-hold'); el.dataset.at = LINES.length; el.dataset.scene = 'esn'; el.classList.add('o-end'); try { localStorage.setItem(KEY, '1'); } catch (e) {} $('.o-card h2').focus({ preventScroll: true }); };
  const tick = now => { if (audio && !audio.paused) clock = audio.currentTime; else if (!audio) clock += Math.min(.25, (now - last) / 1000); last = now;
    let i = 0; while (i + 1 < T.length && clock >= T[i + 1]) i++; if (i !== at) show(i); move(); bar.style.transform = `scaleX(${Math.min(1, clock / end)})`;
    if (clock >= end || audio && audio.ended) return card(); raf = requestAnimationFrame(tick); };
  const run = () => { held = false; el.classList.remove('o-hold'); pause.textContent = 'Pause'; last = performance.now(); sound(); raf = requestAnimationFrame(tick); };
  const hold = () => { if (held || over_) return; held = true; cancelAnimationFrame(raf); if (audio) audio.pause(); el.classList.add('o-hold'); pause.textContent = 'Play'; };
  const start = () => { over_ = false; at = -1; clock = 0; if (audio && !audio.ready) audio.currentTime = 0; el.classList.remove('o-end'); show(0); move(); run(); };
  const hid = () => { if (D.hidden) hold(); };
  const close = () => { cancelAnimationFrame(raf); if (audio) audio.pause(); removeEventListener('hashchange', left); D.removeEventListener('visibilitychange', hid); el.remove(); off.forEach(e => { e.inert = false; }); D.documentElement.style.overflow = over; };
  const go = () => { close(); if (done) return done(); const h = [...D.querySelectorAll('.u-part:not([hidden]) :is(.u-ph,h2)')].find(e => e.offsetParent); (h || back).focus({ preventScroll: true }); };   // where the page puts it on every other way into a part
  const left = () => { if (location.hash !== '#watch') close(); };   // the browser's Back leaves the opening too
  pause.onclick = () => held ? run() : hold(); $('.o-skip').onclick = card; $('.o-go').onclick = go; $('.o-again').onclick = () => { start(); el.focus({ preventScroll: true }); };
  el.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); if (over_) go(); else card(); } });
  D.addEventListener('visibilitychange', hid); setTimeout(() => addEventListener('hashchange', left), 0);
  start(); el.focus({ preventScroll: true }); return live = { el, close, card };
}
/* the first tap on the home's start button: it goes to #watch as ever, and the opening lies over it */
D.addEventListener('click', e => { const a = e.target.closest && e.target.closest('#u-primary'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || a.textContent.trim() !== 'Start the unit' || seen()) return; arm(); addEventListener('hashchange', () => play(), { once: true }); });
window.F1Open = { play, arm, seen, LINES, END, KEY };
})();
