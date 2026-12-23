/* c2 pictures · the same fire twice. P.hook (steps 1 and 2): in the open air, then inside ESN 011's core; how much becomes work is
   the question. P.eta (step 9): the core again, its bar split into work and heat thrown away once the question is answered. */
(function () {
'use strict';
const C = window.C2, P = window.C2P, T = window.JetTemp;
const { cue, txt, svg, f } = P, Qf = f(C.Q), BW = 214, BX = 250, n1 = v => +v.toFixed(1);
/* metal: one family of greys mixed from the stage's own ink and ground, lit from the upper left */
const mt = v => `color-mix(in srgb,var(--tri-1,var(--ink)) ${v}%,var(--stage,var(--surface)))`, INK = 'var(--tri-1,var(--ink))';
const lin = (id, at, stops) => `<linearGradient id="${id}" ${at}>${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a == null ? '' : ` stop-opacity="${a}"`}/>`).join('')}</linearGradient>`;
const US = (x1, y1, x2, y2) => `gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"`;
/* a pan of burning fuel (unchanged): a steel pan with a rim, three tongues of flame and a glow, base at (0, 0) */
const FLAME = lin('c2-fo', 'x1="0" y1="1" x2="0" y2="0"', [[0, T.css(1750)], [.45, T.css(1400)], [1, T.css(1150)]]) + lin('c2-fi', 'x1="0" y1="1" x2="0" y2="0"', [[0, T.css(2100)], [1, T.css(1700)]]);
const PAN = lin('c2-pan', 'x1="0" y1="0" x2="1" y2="0"', [[0, mt(48)], [.22, mt(88)], [.6, mt(42)], [1, mt(20)]]) + `<radialGradient id="c2-fg"><stop offset="0" stop-color="${T.css(1400)}" stop-opacity=".42"/><stop offset="1" stop-color="${T.css(1400)}" stop-opacity="0"/></radialGradient>`;
const tongue = 'M0 0C-17 -4 -20 -22 -11 -38C-8 -46 -4 -52 -5 -66C6 -54 16 -40 16 -22C16 -8 9 -1 0 0Z';
const fire = (x, y) => `<g transform="translate(${x} ${y})"><ellipse class="glow" cx="0" cy="-38" rx="84" ry="56" fill="url(#c2-fg)"/>
  <ellipse cx="0" cy="0" rx="50" ry="8" fill="${mt(16)}"/><g fill="url(#c2-fo)"><path d="${tongue}" transform="translate(-23 1) scale(.86 .82)"/><path d="${tongue}" transform="translate(24 1) scale(-.86 .76)"/></g>
  <g class="flick" data-obj="fire"><path d="${tongue}" transform="translate(0 4) scale(1.32 1.24)" fill="url(#c2-fo)"/><path d="${tongue}" transform="translate(1 3) scale(.68 .6)" fill="url(#c2-fi)"/></g>
  <path d="M-52 0A52 9 0 0 0 52 0L45 14Q0 25 -45 14Z" fill="url(#c2-pan)" data-obj="fire"/><path d="M-52 0A52 9 0 0 0 52 0" fill="none" stroke="${mt(92)}" stroke-width="2"/></g>`;
/* ESN 011's core cut open along its axis, not to scale. A straight round casing (r = 51); inside it the gas path narrows through the
   compressor, opens for the burner and widens through the turbine. The burner is drawn large, its flame the pan's own. */
const Ro = [[0, 43], [78, 31], [86, 43], [138, 43], [146, 32], [190, 42], [206, 39]], CR = 51, DR = 20;
const lerp = v => { for (let i = 1; i < Ro.length; i++) if (v <= Ro[i][0]) { const [a, p] = Ro[i - 1], [b, q] = Ro[i]; return p + (q - p) * (v - a) / (b - a); } return 39; };
const both = h => h(-1) + h(1), at = (s, l) => 'M' + l.map(([v, r]) => `${n1(v)} ${n1(s * r)}`).join('L');
/* a tapered streak, its head at (0, 0): the one air shape of the opening pictures */
const DEFS = `<path id="c2-s" d="M2 0C2 1.7-1 2-5 1.7L-22 0L-5-1.7C-1-2 2-1.7 2 0Z"/>`;
const coreDefs = FLAME + DEFS + lin('c2-gas', US(0, 0, 206, 0), [[0, C.L.T2], [.4, C.L.T3], [.5, 1400], [.64, C.L.T4], [.71, C.L.T4], [1, C.L.T9]].map(([o, t]) => [o, T.css(t)]))
  + lin('c2-drum', US(0, -DR, 0, DR), [[0, mt(44)], [.25, mt(92)], [.55, mt(52)], [1, mt(16)]]) + lin('c2-wt', US(0, -CR, 0, -30), [[0, mt(92)], [.3, mt(58)], [1, mt(30)]]) + lin('c2-wb', US(0, 30, 0, CR), [[0, mt(42)], [.7, mt(28)], [1, mt(15)]])
  + `<radialGradient id="c2-bg"><stop offset="0" stop-color="${T.css(1500)}" stop-opacity=".7"/><stop offset="1" stop-color="${T.css(1500)}" stop-opacity="0"/></radialGradient>`;
const core = (x, y, more = '') => {
  const blade = (v, i, hot) => `<path d="${both(s => at(s, [[v, DR], [v + .5, lerp(v + .5)], [v + 2.3, lerp(v + 2.3)], [v + 2.8, DR]]) + 'Z')}" fill="${mt((i + hot) % 2 ? 42 : 86)}"/>`;
  const rows = [4, 11.5, 19, 26.5, 34, 41.5, 49, 56.5, 64, 71.5].map((v, i) => blade(v, i, 0)).join('') + [149, 157, 165, 173, 181].map((v, i) => blade(v, i, 1)).join('');
  const gas = both(s => { const d = `${at(s, Ro)}L206 ${s * DR}H0Z`; return `<path d="${d}" fill="${mt(9)}" data-obj="core"/><path d="${d}" fill="url(#c2-gas)" opacity=".3"/>`; });
  /* fresh air: in at the front, behind the blades (between them), gone into the burner's front wall */
  const air = both(s => `<g transform="translate(-14 ${s * 33}) rotate(${s * -4.5})"><use href="#c2-s" class="air"/><use href="#c2-s" class="air a2"/></g>`);
  const wall = both(s => `<path d="${at(s, [[-2, CR - 4], [0, CR], [206, CR], ...[...Ro].reverse()])}Z" fill="url(#${s < 0 ? 'c2-wt' : 'c2-wb'})" data-obj="core"/><path d="${at(s, [[26, 46.5], [180, 46.5], [146, 37], [140, 45.5], [84, 45.5], [78, 36]])}Z" fill="${mt(8)}" opacity=".6"/>`);
  const burn = both(s => `<ellipse class="glow" cx="116" cy="${s * 31.5}" rx="34" ry="15" fill="url(#c2-bg)"/><path d="M142 ${s * 23}H94Q86 ${s * 23} 86 ${s * 32}Q86 ${s * 41} 94 ${s * 41}H138" fill="${mt(12)}" stroke="${mt(74)}" stroke-width="1.3" stroke-linecap="round"/>
<g class="flick3"><path d="${tongue}" transform="translate(88 ${s * 32}) rotate(90) scale(.5 .8)" fill="url(#c2-fo)"/><path d="${tongue}" transform="translate(89 ${s * 32}) rotate(90) scale(.28 .46)" fill="url(#c2-fi)"/></g>`);
  const drum = `<path d="M-9 0Q-7 -15 0 -${DR}H206Q219 -11 226 0Q219 11 206 ${DR}H0Q-7 15 -9 0Z" fill="url(#c2-drum)"/><path class="spin" d="M40 -${DR}V${DR}M82 -${DR}V${DR}M142 -${DR}V${DR}M206 -${DR}V${DR}"/>`;
  return `<g transform="translate(${x} ${y})">${gas}${air}${burn}${more}${rows}${drum}${wall}</g>`; };
/* tags for layout.mjs L10 and the player: data-obj names an object; a label says data-on (it stands on it) or data-by (beside it), and the player leaves it there */
const on = (o, h) => h.replace('<text ', `<text data-on="${o}" `), by = (o, h) => h.replace('<text ', `<text data-by="${o}" `);
const heatBar = (y, inner = '', o = 'heat') => `<rect x="${BX}" y="${y}" width="${BW}" height="26" class="heat" data-obj="${o}"/>${inner}<rect x="${BX}" y="${y}" width="${BW}" height="26" class="ln2"/>`;
/* heat on its way: the same number of streaks, at the same pace, from each fire into its bar. The open fire's stay fire-coloured
   to the end: it makes no work. The core's turn to ink as they reach the bar where part becomes work. The core's leave the way the gas does: between the turbine's blades and out at the back. */
const flow = (k, n = 4) => `<g class="fl ${k}">${`<use href="#c2-s"/>`.repeat(n)}</g>`;
/* without motion each streak stands on its path where its loop would start: same places, same colours, nothing at the corner */
const rest = (name, pts, s, L) => [0, 1, 2, 3].map(j => { const u = ((j * .75 + (/b$/.test(name) ? .575 : .2)) / 3 % 1) * L, i = Math.max(1, s.findIndex(v => v >= u)), a = pts[i - 1], b = pts[i], t = (u - s[i - 1]) / (s[i] - s[i - 1]), m = q => n1(a[q] + (b[q] - a[q]) * t);
  return `svg.c2.c2 .${name.slice(2)} use:nth-child(${j + 1}){transform:translate(${m(0)}px,${m(1)}px) rotate(${m(2)}deg);opacity:${m(3)};fill:${t < .5 ? a[4] : b[4]}}`; }).join('');
const key = (name, pts) => { let L = 0; const s = pts.map((p, i) => L += i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0);
  return rest(name, pts, s, L) + `@keyframes ${name}{${pts.map(([x, y, r, o, c], i) => `${n1(100 * s[i] / L)}%{transform:translate(${x}px,${y}px) rotate(${r}deg);opacity:${o};fill:${c}}`).join('')}}`; };
const F = T.css(1400), F2 = T.css(1650), end = (y, c) => [[278, y, 0, 1, c], [318, y, 0, 0, c]];
const FLOW = both(s => key(s < 0 ? 'c2fa' : 'c2fb', [[142, 86 + s * 7, -18, 0, F], [164, 78 + s * 7, -18, 1, F2], [200, 67 + s * 6, 0, 1, F2], ...end(67 + s * 6, F2)])
  + key(s < 0 ? 'c2ca' : 'c2cb', [[128, 238 + s * 32, 0, 0, F2], [152, 238 + s * 29, s * -7, 1, F2], [166, 238 + s * 28.5, s * 1, 1, F2], [184, 238 + s * 30, s * 6, 1, F2], [206, 238 + s * 32, s * 5, 1, F2], [224, 238 + s * 31, s * -14, 1, F2], [252, 235 + s * 7, s * -30, 1, INK], ...end(235 + s * 6, INK)]));
/* the share that becomes work is the question, so it has no edge to read: solid ink at the bar's left, thinning evenly to nothing at its
   right end, and a "?" at the bar's middle. It thickens and thins as a whole; it never moves or stops at a width. */
const ASK = `<rect class="c2-ask" data-obj="heat2" x="${BX}" y="222" width="${BW}" height="26" fill="url(#c2-w)"/><g class="c2-q">${on('heat2', txt(BX + BW / 2, 243, '?', 'b', 'middle'))}</g>`;
const MOVE = `svg.c2.c2 .spin{fill:none;stroke:var(--stage,var(--surface));stroke-width:1.2;opacity:.6}svg.c2.c2 .air{fill:${T.css(C.L.T2)};transform:translateX(30px)}svg.c2.c2 .a2{fill:${T.css(500)};transform:translateX(74px)}svg.c2.c2 :is(.flick,.flick3){transform-box:fill-box;transform-origin:50% 100%}svg.c2.c2 .flick3{transform-origin:0 50%}
svg.c2.c2 .air{animation:c2air 2.4s linear infinite}svg.c2.c2 .a2{animation-delay:-1.2s}svg.c2.c2 .glow{animation:c2glow 2.2s ease-in-out infinite alternate}svg.c2.c2 g.flick{animation:c2flick 1.7s ease-in-out infinite alternate}svg.c2.c2 .flick3{animation:c2flick 1.3s ease-in-out infinite alternate-reverse}
@media (prefers-reduced-motion:reduce){svg.c2.c2 *{animation-play-state:paused!important}}
@keyframes c2air{0%{transform:translateX(2px) scaleX(.1);opacity:0;fill:${T.css(C.L.T2)}}24%{transform:translateX(26px);opacity:1}80%{opacity:1}100%{transform:translateX(98px);opacity:0;fill:${T.css(C.L.T3)}}}@keyframes c2glow{from{opacity:.7}to{opacity:1}}@keyframes c2flick{0%{transform:none}35%{transform:scale(.96,.93) skewX(2deg)}70%{transform:scale(1.02,.97) skewX(-2deg)}100%{transform:scale(.98,.9)}}`;
const HEAT = `svg.c2.c2 .fl use{animation:3s linear infinite}${['fa', 'fb', 'ca', 'cb'].map(k => `svg.c2.c2 .${k} use{animation-name:c2${k}}`).join('')}${[0, 1, 2, 3].map(i => `svg.c2.c2 .fl use:nth-child(${i + 1}){animation-delay:-${+(i * .75 + .2).toFixed(2)}s}svg.c2.c2 :is(.fb,.cb) use:nth-child(${i + 1}){animation-delay:-${+(i * .75 + .575).toFixed(3)}s}`).join('')}
svg.c2.c2 .c2-ask{animation:c2ask 4s ease-in-out infinite}@keyframes c2ask{0%,40%,100%{opacity:1}70%{opacity:.2}}${FLOW}`;
/* in a narrow column (Review on a small desktop, 242 to 300 px) the labels stay 14 px while the drawing shrinks: the rows move
   apart, so every label keeps its place. The column decides, not the window; wider columns and phones show the picture as drawn. */
const NARROW = `:is(.pic,.u-fig):has(> svg.c2 .c2-lo){container:c2-pic/inline-size}@container c2-pic (max-width:300px){svg.c2.c2 .c2-up{translate:0 -14px}svg.c2.c2 .c2-dn{translate:0 6px}svg.c2.c2 .c2-dn2{translate:0 14px}svg.c2.c2 .c2-lo{translate:0 34px}svg.c2.c2 .c2-lup{translate:0 24px}svg.c2.c2 .c2-ldn{translate:-14px 46px}svg.c2.c2 .c2-lcap{translate:0 44px}svg.c2.c2 .c2-q{translate:0 2px}}`;
/* Watch in a low window (a phone on its side: 548 x 155 px): the two fires side by side, each with its bar, drawn at .62 */
const STRIP = `@media (min-width:600px) and (max-height:439.98px){@container c2-pic (min-width:480px){${[['>rect[aria-hidden]', 'width:592px;height:110px'], ['.c2-top', 'transform:translate(-12.2px,8px) scale(.62)'], ['.c2-lo', 'transform:translate(288.9px,-96px) scale(.62)'], ['.c2-ax', 'display:none'], ['.c2-v', 'display:inline'],
  ['.c2-open', 'transform:translate(-51.8px,-8px)'], ['.c2-up', 'transform:translate(-107px,-7px)'], ['.c2-dn', 'transform:translate(-107px,-30px)'], ['.c2-w0', 'transform:translate(-107px,-40px)'],
  ['.c2-lup', 'transform:translate(194px,-179px)'], ['.c2-ldn', 'transform:translate(194px,-196px)'], ['.c2-lcap', 'transform:translate(245px,-220px)'], ['text', 'font-size:16px'], ['.c2-q text', 'font-size:26px']].map(([k, v]) => `.u-watchstage svg.c2.c2${k[0] === '>' ? '' : ' '}${k}{${v}}`).join('')}}}`;
/* Watch on a small phone, either way up (328 x 113 px, 396 x 145 px): the drawing as it is, its words in the room at its sides */
const SMALL = `@media (max-width:599.98px) and (max-height:699.98px),(max-height:439.98px){@container c2-pic (min-width:320px) and (max-width:479.98px){${[['>rect[aria-hidden]', 'y:20px;height:272px'], ['text', 'font-size:37.5px'],
  ['.c2-open', 'transform:translate(-166px,84px)'], ['.c2-lcap', 'transform:translate(-259px,-68px)'], ['.c2-dn', 'transform:translate(0,7px)'], ['.c2-w0', 'transform:translate(266px,-56px)'], ['.c2-ax', 'transform:none'], ['.c2-ldn', 'transform:translate(0,12px)'], ['.c2-q', 'transform:translate(0,5px)']].map(([k, v]) => `:where(html:not(.u-lean)) .u-watchstage svg.c2.c2${k[0] === '>' ? '' : ' '}${k}{${v}}`).join('')}}}`;
const g = (k, h) => `<g class="${k}">${h}</g>`;
const hook = svg(480, 330, `The same ${Qf} megawatt fire twice. In the open air it makes hot air and no work. Inside ESN 011’s core, between the compressor and the turbine, part of the heat becomes work. How much is the question.`,
  `${cue(0, `${g('c2-top', fire(104, 124))}${g('c2-up', txt(BX, 40, `${f(C.Wf, 2)} kg/s of fuel`))}`)}
  ${cue(1, `${g('c2-top', heatBar(54, flow('fa') + flow('fb'), 'heat1'))}${g('c2-dn', by('heat1', txt(BX, 106, `${Qf} MW of heat`, 'b')))}`)}
  ${cue(2, `${g('c2-open', by('fire', txt(104, 28, 'in the open', 'k', 'middle')))}${g('c2-dn2 c2-w0', txt(BX, 136, 'work: 0', 'b'))}`)}
  ${cue(3, `${g('c2-dn2 c2-ax', '<path class="ax" d="M10 168H470"/>')}<path class="ax c2-v" d="M283 6V104" display="none"/>${g('c2-lo', `${core(14, 238, `<g transform="translate(-14 -238)">${flow('ca')}${flow('cb')}</g>`)}${heatBar(222, '', 'heat2')}`)}${g('c2-lcap', by('core', txt(116, 324, 'in ESN 011’s core', 'k', 'middle')))}${g('c2-lup', by('heat2', txt(BX, 212, 'the same heat')))}`)}
  ${cue(4, g('c2-lo', ASK) + g('c2-ldn', by('heat2', txt(BX, 270, 'part becomes work', 'b'))))}`, { defs: PAN + coreDefs + lin('c2-w', '', [[0, INK, .95], [1, INK, 0]]), css: MOVE + HEAT + NARROW + STRIP + SMALL });
/* step 9: the same core, today's words and bars */
const w = BW * C.L.eta;
const eta = svg(480, 236, `ESN 011’s core and its ${Qf} megawatts of heat as a bar. The share that a perfect core turns into work is the question.`,
  `${core(14, 116)}${txt(116, 200, `pressure ratio ${f(C.OPR)}`, 'k', 'middle')}
  ${txt(BX, 60, `${Qf} MW of heat`)}<g class="q0">${heatBar(76)}${txt(BX, 134, 'work: ? %', 'b')}</g>
  <g class="q1">${heatBar(76, `<rect x="${BX}" y="76" width="${w.toFixed(1)}" height="26" class="solid"/><rect x="${(BX + w).toFixed(1)}" y="76" width="${(BW - w).toFixed(1)}" height="26" fill="url(#c2h0)"/>`)}${txt(BX, 134, `work: ${f(C.etaPct, 1)} %`, 'b')}${txt(BX, 162, `that is ${f(C.Qwork, 1)} MW`)}${txt(BX, 194, `thrown away: ${f(C.Qlost, 1)} MW`, 'k')}</g>`,
  { defs: coreDefs + P.hatchDef('c2h0'), css: MOVE, done: `A perfect core at pressure ratio ${f(C.OPR)} turns ${f(C.etaPct, 1)} percent of the heat, ${f(C.Qwork, 1)} of the ${Qf} megawatts, into work and throws ${f(C.Qlost, 1)} away.` });
P.hook = hook; P.eta = eta;
})();
