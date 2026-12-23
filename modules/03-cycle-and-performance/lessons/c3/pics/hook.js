/* c3 pictures · P.hook, the opening (steps 1 and 2, and the unit home): ESN 011 at cruise, cut open along its axis, in the
   style of the swarm's VISUALS.md. Fuel runs down a pipe into the combustor; cold air streams in, most of it round the core;
   moving air and a hot jet leave behind. One bar beside it: the fuel's power, not split until the guess is made, because the split is the question.
   Not to scale. Metal is neutral grey, lit from the upper left; temperatures are the kit's --temp tokens only. Everything
   loops by CSS and ends each loop where it began. Reduced motion: the same picture, whole and still. */
(function () {
'use strict';
const C = window.C3, P = window.C3P, { cue, txt, svg, hatchDef, f } = P, BW = 448 * C.ov;
const Y = 140, R = 74;   // axis height, fan radius
const both = h => `${h}<g transform="matrix(1 0 0 -1 0 ${2 * Y})">${h}</g>`;
const stops = a => a.map(([o, c, k]) => `<stop offset="${o}" stop-color="${c}"${k == null ? '' : ` stop-opacity="${k}"`}/>`).join('');
const lin = (id, a, v) => `<linearGradient id="${id}" x1="0" y1="0" x2="${v ? 0 : 1}" y2="${v ? 1 : 0}">${stops(a)}</linearGradient>`;
const DEFS = lin('c3me', [[0, '#d9d8d3'], [.4, '#9298a0'], [1, '#3c424c']], 1) + lin('c3lo', [[0, '#3c424c'], [.45, '#757c86'], [1, '#2b313b']], 1)
  + lin('c3co', [[0, '#8c9198'], [.3, '#c9c8c3'], [.62, '#6b727e'], [1, '#2b313b']], 1) + lin('c3bl', [[0, '#e9e7e0'], [.5, '#8c9198'], [1, '#3c424c']])
  + lin('c3sh', [[0, '#0c0f14', .1], [.35, '#0c0f14', 0], [1, '#0c0f14', .62]], 1)
  + lin('c3pl', [[0, 'var(--temp-4)', .85], [.35, 'var(--temp-3)', .5], [1, 'var(--temp-3)', 0]])
  + lin('c3hot', [[0, 'var(--temp-2)'], [.3, 'var(--temp-5)'], [.55, 'var(--temp-5)'], [1, 'var(--temp-4)']])
  + `<radialGradient id="c3gl">${stops([[0, 'var(--temp-6)'], [.4, 'var(--temp-5)', .9], [1, 'var(--temp-4)', 0]])}</radialGradient><radialGradient id="c3fl">${stops([[0, '#262d38'], [1, '#262d38', 0]])}</radialGradient>
  <clipPath id="c3fan"><rect x="92" y="${Y - R}" width="20" height="${2 * R}"/></clipPath><clipPath id="c3lp"><path d="M242 ${Y - 24}L270 ${Y - 36}V${Y + 36}L242 ${Y + 24}Z"/></clipPath><clipPath id="c3hp"><path d="M130 ${Y - 30}L186 ${Y - 17}V${Y + 17}L130 ${Y + 30}Z"/></clipPath>`;
/* the fan seen edge-on: slanted blades pass from top to bottom; one pitch is one loop */
const blades = (x, w, top, h, pitch, tilt) => Array.from({ length: Math.ceil(h / pitch) + 2 }, (_, i) => { const y = top + (i - 1) * pitch; return `<path d="M${x} ${y + tilt}L${x + w} ${y}V${y + pitch * .62}L${x} ${y + tilt + pitch * .62}Z" fill="url(#c3bl)"/>`; }).join('');
const row = (x, n, gap, h0, h1) => Array.from({ length: n }, (_, i) => `<rect x="${x + i * gap}" y="${(Y - (h0 + (h1 - h0) * i / (n - 1))).toFixed(1)}" width="${(gap * .5).toFixed(1)}" height="${(2 * (h0 + (h1 - h0) * i / (n - 1))).toFixed(1)}" fill="url(#c3bl)"/>`).join('');
/* the nacelle's upper wall, and the core's upper casing: closed shapes, mirrored below with darker metal */
const cowl = `M62 ${Y - R - 3}C62 ${Y - R - 17} 84 ${Y - R - 27} 128 ${Y - R - 26}C186 ${Y - R - 25} 232 ${Y - R - 14} 262 ${Y - 60}L262 ${Y - 57}C222 ${Y - R + 4} 176 ${Y - R - 3} 112 ${Y - R - 2}L84 ${Y - R - 1}C72 ${Y - R} 64 ${Y - R + 3} 62 ${Y - R - 3}Z`;
const lower = `M62 ${Y + R + 3}C62 ${Y + R + 17} 84 ${Y + R + 27} 128 ${Y + R + 26}C186 ${Y + R + 25} 232 ${Y + R + 14} 262 ${Y + 60}L262 ${Y + 57}C222 ${Y + R - 4} 176 ${Y + R + 3} 112 ${Y + R + 2}L84 ${Y + R + 1}C72 ${Y + R} 64 ${Y + R - 3} 62 ${Y + R + 3}Z`;
const caseUp = `M124 ${Y - 36}C160 ${Y - 40} 190 ${Y - 42} 216 ${Y - 42}C254 ${Y - 42} 284 ${Y - 36} 304 ${Y - 23}L304 ${Y - 20}L270 ${Y - 36}L242 ${Y - 25}L196 ${Y - 27}L186 ${Y - 17}L130 ${Y - 30}Z`;
const caseLo = caseUp.replace(new RegExp(`(\\d+) (\\d+)`, 'g'), (_, a, b) => `${a} ${2 * Y - b}`);
/* cold air: lanes into the fan, round the core and out; they follow the duct */
const lane = (d, cls, t, del = 0) => `<path class="${cls}" style="animation-duration:${t}s;animation-delay:-${del}s" d="${d}"/>`;
const air = [[.86, 1.05, 0], [.68, 1.05, .4], [.5, 1.05, .75]].map(([k, t, del]) => both(lane(`M4 ${(Y - R * k).toFixed(1)}H112C160 ${(Y - R * k).toFixed(1)} 214 ${(Y - 45 - (k - .5) * 58).toFixed(1)} 262 ${(Y - 42 - (k - .5) * 34).toFixed(1)}`, 'aw', t, del))).join('');
const out = [[56, 0], [48, .3], [40, .55]].map(([h, del]) => both(lane(`M266 ${Y - h}H476`, 'aw go', .8, del))).join('');
const FUEL = `M236 20V${Y - 58}C236 ${Y - 44} 219 ${Y - 48} 219 ${Y - 32}V${Y - 24}`;
const CSS = `:is(.pic,.u-fig):has(svg.c3hook){container:c3hook/inline-size}@container c3hook (max-width:399px){svg.c3.c3.c3hook text{font-size:25px}}
svg.c3.c3 .aw{fill:none;stroke:var(--temp-1);stroke-width:2.6;stroke-linecap:round;stroke-dasharray:16 20;stroke-opacity:.85}svg.c3.c3 .go{stroke-width:3.4;stroke-dasharray:26 10}svg.c3.c3 .jet{fill:none;stroke:var(--temp-3);stroke-width:3.2;stroke-linecap:round;stroke-dasharray:22 14;stroke-opacity:.9}
svg.c3.c3 .pipe{fill:none;stroke:#1a1e25;stroke-width:11;stroke-linecap:round}svg.c3.c3 .pipe2{fill:none;stroke:#8c9198;stroke-width:8;stroke-linecap:round}svg.c3.c3 .liq{fill:none;stroke:var(--ink);stroke-width:4;stroke-linecap:round;stroke-dasharray:2 16}svg.c3.c3 .fuelbar{fill:var(--tri-1,var(--ink))}
@media (prefers-reduced-motion:no-preference){svg.c3.c3 .aw,svg.c3.c3 .jet{animation:c3air 1s linear infinite}svg.c3.c3 .liq{animation:c3liq .9s linear infinite}svg.c3.c3 .fanb{animation:c3fan .5s linear infinite}svg.c3.c3 .turb{animation:c3tur .3s linear infinite}svg.c3.c3 .fire{transform-origin:219px ${Y}px;animation:c3fire 1.3s ease-in-out infinite alternate}svg.c3.c3 .plume{transform-origin:304px ${Y}px;animation:c3plume 1.7s ease-in-out infinite alternate}}
html.rm svg.c3.c3 :is(.aw,.jet,.liq,.fanb,.turb,.fire,.plume){animation:none}
@keyframes c3air{to{stroke-dashoffset:-36px}}@keyframes c3liq{to{stroke-dashoffset:-18px}}@keyframes c3fan{to{transform:translateY(18px)}}@keyframes c3tur{to{transform:translateY(9px)}}@keyframes c3fire{from{opacity:.72;transform:scale(.94)}to{opacity:1;transform:scale(1.05)}}@keyframes c3plume{from{opacity:.75;transform:scaleX(.95)}to{opacity:1;transform:none}}`;
const ENGINE = `<ellipse cx="230" cy="${Y}" rx="236" ry="104" fill="url(#c3fl)"/>
  <path class="plume" d="M300 ${Y - 21}C350 ${Y - 24} 410 ${Y - 27} 476 ${Y - 28}V${Y + 28}C410 ${Y + 27} 350 ${Y + 24} 300 ${Y + 21}Z" fill="url(#c3pl)"/>${both(lane(`M330 ${Y - 11}H474`, 'jet', .62))}
  ${air}${out}<g data-obj="engine">
  <path d="M112 ${Y - 26}L130 ${Y - 30}L186 ${Y - 17}L196 ${Y - 25}H242L270 ${Y - 36}L302 ${Y - 21}V${Y + 21}L270 ${Y + 36}L242 ${Y + 25}H196L186 ${Y + 17}L130 ${Y + 30}L112 ${Y + 26}Z" fill="#12161d"/>
  <path d="M196 ${Y - 24}H242L270 ${Y - 35}L302 ${Y - 20}V${Y + 20}L270 ${Y + 35}L242 ${Y + 24}H196Z" fill="url(#c3hot)" opacity=".62"/>
  <g clip-path="url(#c3hp)">${row(132, 7, 8, 32, 17)}</g><g clip-path="url(#c3lp)"><g class="turb">${blades(244, 7, Y - 40, 80, 9, 3)}${blades(257, 8, Y - 40, 80, 9, -3)}</g></g>
  <g class="fire"><ellipse cx="219" cy="${Y - 15}" rx="21" ry="11" fill="url(#c3gl)"/><ellipse cx="219" cy="${Y + 15}" rx="21" ry="11" fill="url(#c3gl)"/></g>
  <rect x="108" y="${Y - 6}" width="164" height="12" fill="url(#c3co)"/><path d="M270 ${Y - 12}C288 ${Y - 11} 306 ${Y - 5} 322 ${Y}C306 ${Y + 5} 288 ${Y + 11} 270 ${Y + 12}Z" fill="url(#c3co)"/>
  <path d="${caseUp}" fill="url(#c3me)"/><path d="${caseLo}" fill="url(#c3lo)"/>
  <g clip-path="url(#c3fan)"><rect x="92" y="${Y - R}" width="20" height="${2 * R}" fill="#1c2027"/><g class="fanb">${blades(92, 20, Y - R, 2 * R, 18, 7)}</g><rect x="92" y="${Y - R}" width="20" height="${2 * R}" fill="url(#c3sh)"/></g>
  <path d="M68 ${Y}C74 ${Y - 14} 84 ${Y - 22} 96 ${Y - 24}H113V${Y + 24}H96C84 ${Y + 22} 74 ${Y + 14} 68 ${Y}Z" fill="url(#c3co)"/>
  <path d="M196 ${Y - R - 22}L206 16H276L262 ${Y - 62}Z" fill="url(#c3lo)" opacity=".9"/><path d="${cowl}" fill="url(#c3me)"/><path d="${lower}" fill="url(#c3lo)"/>
  <g data-obj="pipe"><path class="pipe" d="${FUEL}"/><path class="pipe2" d="${FUEL}"/><path class="liq" d="${FUEL}"/></g></g>`;
/* tags for the shared layout check: data-obj names an object, and a label says data-by for the object it stands beside */
const by = (o, h) => h.replace('<text ', `<text data-by="${o}" `);
/* One low frame for every place the picture stands: the home, the Watch's first steps, and beside the questions in Review, Practise
   and Do, where a desktop's column is only 284 to 400 px wide. So the labels are sized by the picture's own column, never by the
   window: in a column under 400 px they are drawn larger (at least 14 px on the screen). What pushes is asked, never told: the
   answer is a .q1 part, which shows only once step 2 is answered */
const hook = svg(480, 301, `ESN 011 at cruise, cut open. Fuel runs down a pipe into the combustor. Air streams in at the front, most of it round the core. Moving air and a hot jet leave behind. A bar shows the fuel’s ${f(C.fuel, 1)} megawatts. How much of it pushes the aircraft is the question.`,
  `<g transform="translate(0 -14)">${ENGINE}${cue(0, `<path data-obj="pipe" d="M242 30H283" class="ln2" style="fill:none"/>${by('pipe', txt(288, 36, `fuel ${f(C.Wf, 2)} kg/s`))}`)}
  <g transform="translate(0 -5)">${cue(1, `<g class="q0">${by('bar', txt(16, 283, `fuel ${f(C.fuel, 1)} MW`, 'b'))}</g><rect data-obj="bar" x="16" y="290" width="448" height="26" rx="3" class="fuelbar"/>`)}${cue(3, `<g class="q0">${by('bar', txt(464, 283, 'to push: ?', 'b', 'end'))}</g>`)}<g class="q1">${by('bar', txt(16, 283, 'pushes', 'b'))}${by('bar', txt(464, 283, 'does not push', 'k', 'end'))}<rect x="${(16 + BW).toFixed(1)}" y="288" width="${(449 - BW).toFixed(1)}" height="30" style="fill:var(--stage,var(--surface))"/><rect x="${(16 + BW).toFixed(1)}" y="291" width="${(447 - BW).toFixed(1)}" height="24" fill="url(#c3k)" class="ln2" style="fill:url(#c3k)"/></g></g></g>`,
  { cls: 'c3hook', defs: DEFS + hatchDef('c3k'), css: CSS, done: `About a third of the fuel’s ${f(C.fuel, 1)} megawatts pushes the aircraft. The rest does not.` });
P.hook = hook; P.hookParts = { ENGINE, DEFS, CSS, by };
})();
