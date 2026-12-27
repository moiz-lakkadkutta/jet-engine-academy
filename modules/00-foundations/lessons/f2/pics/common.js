/* f2 pictures · common: the picture style, a graph's axes, the round instrument and the aircraft every f2 picture shares.
   Classes: .k label ink-2, .n ink, .big / .mid mono numbers, .cv the curve, .ch a chord, .tg the tangent, .ar an area,
   .gh a dashed guide. Colours are tokens; the accent is never drawn in: only the player's highlight of what the voice is on.
   Moving parts: a picture's CSS reads which sentence is reached from empty marker groups (mark(n) → class s<n>, .at set by
   the player), so the voice drives every move, a paused picture rests in its end state, and reduced motion cuts straight
   to each state (player.css stops transitions).
   data-curve on a picture says what its curve is, an amount of fuel (amount) or a flow (flow), and a dial stands in a group .dl of that kind: fun/look.css
   gives the two their colours on the stage.
   Load order (watch.html, check.mjs): calc.js, pics/common.js, the other pics/*.js, lesson.js. Each file adds to window.F2P. */
(function () {
'use strict';
const LP = window.LP, J = window.JetPics, f = LP.f, P = window.F2P = window.F2P || {};
const r1 = J.r1;
const RULES = [['text', 'font:18px var(--f-ui);stroke:none;paint-order:normal;fill:var(--tri-1,var(--ink))'],
  ['text.k', 'fill:var(--tri-2,var(--ink-2))'], ['text.m', 'font-family:var(--f-mono,monospace)'], ['text.mid', 'font:500 20px var(--f-mono,monospace)'], ['text.big', 'font:600 24px var(--f-mono,monospace)'], ['text.b', 'font-weight:600'],
  ['.ln', 'stroke:var(--tri-2,var(--ink-2));stroke-width:2;fill:none'], ['.fr', 'stroke:none;fill:none'], ['.ax', 'stroke:var(--tri-2,var(--ink-2));stroke-width:1.5;fill:none'],
  ['.cv', 'stroke:var(--tri-1,var(--ink));stroke-width:4;fill:none;stroke-linecap:round;stroke-linejoin:round'],
  ['.ch', 'stroke:var(--tri-2,var(--ink-2));stroke-width:2;fill:none'], ['.tg', 'stroke:var(--tri-1,var(--ink));stroke-width:3;fill:none;stroke-linecap:round'],
  ['.gh', 'stroke:var(--tri-2,var(--ink-2));stroke-width:2;fill:none;stroke-dasharray:6 5'],
  ['.ar', 'fill:var(--tri-2,var(--ink-2));fill-opacity:.32;stroke:var(--tri-2,var(--ink-2));stroke-width:1.5'], ['.ar2', 'fill:var(--tri-2,var(--ink-2));fill-opacity:.6;stroke:none'],
  ['.dot', 'fill:var(--tri-1,var(--ink));stroke:var(--stage,var(--surface));stroke-width:2'],
  ['.box', 'fill:var(--stage-raise,var(--tile));stroke:var(--tri-2,var(--ink-2));stroke-width:2'], ['.body', 'fill:var(--stage-raise,var(--tile));stroke:var(--tri-1,var(--ink));stroke-width:2;stroke-linejoin:round'], ['.ink', 'fill:var(--tri-1,var(--ink));stroke:none'],
  ['.lp-hi text,text.lp-hi', 'fill:var(--tri-a,var(--accent-text))']];
const sc = (s, d) => s.split(',').map(x => `svg.f2p ${x},.pic svg.f2p ${x}`).join(',') + `{${d}}`;
const STYLE = RULES.map(([s, d]) => sc(s, d)).join('') + '.item svg.f2p .body{fill:var(--surface)}'   /* on the light sheet of the source page the stage's dark fill would hide the drawing */
  + J.revealCss('.f2p', 'f2swell')
  /* a narrow column (a phone, or the 284 to 400 px beside Review and Practise on a desktop): a 440-wide picture renders at about
     0.65 to 0.9 scale there, so its labels grow to stay above 14 px on screen (DESIGN §13). Chosen by the picture's own column, never
     by the window. text.m starts at that size too, so a label never jumps when the unit page sets its 14 px floor */
  + ':is(.pic,.u-fig,.dpic):has(>svg.f2p){container:f2-pic/inline-size}'
  + '@container f2-pic (max-width:480px){' + [['text', 22.4], ['text.mid', 22.4], ['text.big', 25], ['text.m', 22.4]].map(([s, z]) => sc(s, `font-size:${z}px`)).join('') + '}';
/* a <text>; x, y, words, class, anchor, more attributes */
const T = (x, y, s, cls = '', a = '', ex = '') => `<text x="${r1(x)}" y="${r1(y)}"${cls ? ` class="${cls}"` : ''}${a ? ` text-anchor="${a}"` : ''}${ex}>${s}</text>`;
const L = (x1, y1, x2, y2, cls = 'ln', ex = '') => `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" class="${cls}"${ex}/>`;
/* a group cued to the voice: at = the sentence that draws it in, hi = the sentence that highlights it (default: the same) */
const G = (h, at, hi, ex = '') => { if (hi === undefined && at > 0) hi = at; return `<g${at == null ? '' : ` data-at="${at}"`}${hi == null ? '' : ` data-hi="${hi}"`}${ex}>${h}</g>`; };
const mark = (...ns) => ns.map(n => `<g data-at="${n}" class="s${n}"></g>`).join('');
const now = h => `<g class="q0">${h}</g>`, done = h => `<g class="q1">${h}</g>`;   // before / after the step's question is answered
/* a graph: x0, y0 the origin on the page, w × h px for xm × ym (xl, yl: the axes' low ends) */
const plot = o => { const xl = o.xl || 0, yl = o.yl || 0, kx = o.w / (o.xm - xl), ky = o.h / (o.ym - yl), X = v => o.x0 + (v - xl) * kx, Y = v => o.y0 - (v - yl) * ky;
  return { kx, ky, X, Y, path: (fn, a, b, n = 60) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n).map((t, i) => `${i ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(fn(t)).toFixed(1)}`).join(''),
    axes: `<path d="M${o.x0} ${r1(o.y0 - o.h - 8)}V${o.y0}H${r1(o.x0 + o.w + 8)}" class="ax"/>`,
    xt: (v, s, a = 'middle') => L(X(v), o.y0, X(v), o.y0 + 6, 'ax') + T(X(v), o.y0 + 27, s, 'k', a) }; };
/* a round aircraft instrument: bezel, scale over 240°, a needle that turns to `--a` (degrees), a hub, and its name on the
   face (bare: no words; few: only the middle mark, for a small gauge). o: x, y, r, min, max, major [[value, label, degrees and px to move the label by]], minor (count between majors), title, value, cls (the needle's class), rim, hub (a painted case and hub in place of the plain ones), shade (the needle's shadow on the face) */
const ang = (o, v) => -120 + 240 * (v - o.min) / (o.max - o.min);
const dial = o => { const { x, y, r } = o, at = (a, rr) => [x + rr * Math.sin(a * Math.PI / 180), y - rr * Math.cos(a * Math.PI / 180)];
  const tick = (a, l, w) => { const [x1, y1] = at(a, r - 9), [x2, y2] = at(a, r - 9 - l); return `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" class="ax" style="stroke-width:${w}"/>`; };
  const n = (o.major.length - 1) * (o.minor || 1), minor = Array.from({ length: n + 1 }, (_, i) => tick(-120 + 240 * i / n, 7, 1.5)).join('');
  const lab = o.bare ? '' : o.major.filter(m => !o.few || m[0] > o.min && m[0] < o.max).map(([v, s, da = 0, dr = 0]) => { if (o.few) da *= 1.7; const [lx, ly] = at(ang(o, v) + da, r - 34 - dr); return tick(ang(o, v), 13, 3) + T(lx, ly + 7, s, 'n', 'middle'); }).join('');
  const needle = `<g class="nd ${o.cls || ''}" style="--a:${r1(ang(o, o.value || 0))}deg;transform-origin:${x}px ${y}px"><path d="M${x - 4} ${y + 12}L${x - 1.5} ${r1(y - r + 20)}L${x + 1.5} ${r1(y - r + 20)}L${x + 4} ${y + 12}Z" class="ink"/></g>`;
  return `<g class="dl ${/left/.test(o.title) ? 'amount' : 'flow'}">${o.rim || `<circle cx="${x}" cy="${y}" r="${r}" class="box rg" style="stroke-width:4"/><circle cx="${x}" cy="${y}" r="${r - 6}" class="ax" style="opacity:.5"/>`}${minor}${lab}${o.bare || o.few ? '' : T(x, y + r * (o.low || .62), o.title, 'k', 'middle')}
  ${o.value == null ? '' : `${o.shade ? `<g transform="translate(2.5 3.5)" class="shade">${needle}</g>` : ''}${needle}${o.hub || `<circle cx="${x}" cy="${y}" r="7" class="ink"/>`}`}</g>`; };
/* ESN 011's tank gauge (value: the share left, 0 to 1) */
const TANK = (x, y, r, value, cls) => ({ x, y, r, min: 0, max: 1, major: [[0, '0'], [.5, '½', -26], [1, 'full', -32, 5]], minor: 4, low: .76, title: 'fuel left', value, cls });
const DIALCSS = 'svg.f2p .nd{transform-box:view-box;transform:rotate(var(--a));transition:transform 1.8s cubic-bezier(.45,0,.2,1)}';
/* a twin-engine airliner from the side, nose to the right, about 150 px long at s = 1; (x, y) its middle. o.fuel: the
   wing tank drawn in */
const plane = (s = 1) => `<g transform="scale(${s})"><path d="M-70-7L-86-37C-87-40-84-41-81-41L-73-41L-48-12Z" class="body"/><path d="M-74 1C-64-9-54-12-42-12L46-12C60-12 70-6 76 1C70 7 58 10 44 10L-40 10C-56 10-68 6-74 1Z" class="body"/><path d="M58-7C64-5 68-3 71-1L57-1Z" class="ink"/>${Array.from({ length: 11 }, (_, i) => `<rect x="${-46 + i * 9}" y="-6" width="4" height="5" rx="1.5" class="ink" style="opacity:.6"/>`).join('')}<path d="M-76-1L-92-9L-83-9L-60-1Z" class="body"/><path d="M12 9L46 9C49 9 50 11 48 13L44 19C43 21 41 22 38 22L14 20C10 19 9 11 12 9Z" class="body"/><path d="M24 3L-6 3L-40 21L-29 21Z" class="body"/></g>`;
/* data-label-done (o.done): what a screen reader hears once the question is answered. The frame holds the picture's size:
   the player crops a picture to what is drawn, and a moving part must not change that */
/* each picture gets its own arrowhead id: on the unit page a hidden picture's marker would win over a shown one's */
let MK = 0;
const svg = (w, h, label, body, o = {}) => { const id = 'f2ah' + (++MK); return `<svg class="f2p" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}"${o.done ? ` data-label-done="${o.done}"` : ''}${o.stage ? ` data-stage="${o.stage}"` : ''}${o.q ? ` data-curve="${o.q}"` : ''}><defs>${J.ARROWM(id)}${o.defs || ''}</defs><style>${STYLE}${o.css || ''}</style><rect x="0" y="0" width="${w}" height="${h}" class="fr"/>${body}</svg>`.replace(/url\(#f2ah\)/g, `url(#${id})`); };
Object.assign(P, { T, L, G, mark, now, done, plot, dial, ang, TANK, DIALCSS, plane, svg, f, r1, STYLE });
})();
