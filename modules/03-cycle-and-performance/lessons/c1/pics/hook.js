/* c1 pictures · the opening (steps 1 and 2, P.hook; owner-approved 2026-12-22; style: soft metal, one light from the upper left).
   ESN 011 cut open at cruise, hanging from its pylon (the kit's JetPics.engineCut). Air comes in at V₀; the bypass and core jets
   leave faster. One scale of speed for every streak: its pace and its length follow the air's speed there, and a row of streaks
   starts level across the page, so the jets pull ahead of the air outside. Below, the forces to one scale: gross = ram drag + net.
   Sentence 0: the air in. 1: the jets and the gross thrust. 2: what the pylon feels. 3: the gap, and why. */
(function () {
'use strict';
const C = window.C1, P = window.C1P, J = window.JetPics, { f } = P, { r1, lerp, metal: g } = J, kN = v => f(v / 1000, 1);
const N = { V0: C.V0, V19: C.A.V19, V9: C.A.V9, Fg: C.Fg / 1000, Fn: C.Fn / 1000 };
const e = J.engineCut({ p: 'c1e' }), K = .92, S = .32, X0 = -146, T = 1;       // K: the engine's scale; S: px a second per m/s; T: seconds between rows
const ease = u => u * u * (3 - 2 * u);
const lane = (n, ys, a, b, V) => { const v = x => x <= a ? N.V0 : x >= b ? V : N.V0 + (V - N.V0) * ease((x - a) / (b - a)), dt = .01; let x = X0, t = 0; const tr = [[0, x]];
  while (x < 352 || Math.abs(t / T - Math.round(t / T)) > dt) { x += v(x) * S * dt; t += dt; tr.push([t, x]); }
  const D = Math.round(t), stops = [X0, X0 + 24, ...ys.map(q => q[0]), ...(V > N.V0 ? [.25, .5, .75, 1].map(k => a + (b - a) * k) : []), 312, 350].filter((q, i, l) => q > X0 - 1 && q < 351 && l.indexOf(q) === i).sort((p, q) => p - q);
  const k = stops.map((q, i) => { const m = tr.find(z => z[1] >= q); return `${r1(100 * m[0] / D)}%{transform:translate(${Math.round(q)}px,${r1(lerp(ys, q))}px) scaleX(${(v(q) / N.V0).toFixed(2)});opacity:${i && q < 350 ? r1(V > N.V0 ? .5 + .5 * (v(q) - N.V0) / (V - N.V0 || 1) : .4) : 0}}`; }).join('');
  return { D, css: `@keyframes c1${n}{${k}100%{transform:translate(${Math.round(tr[tr.length - 1][1])}px,${r1(ys[ys.length - 1][1])}px) scaleX(${(V / N.V0).toFixed(2)});opacity:0}}svg.c1n.c1n .c1${n} use{animation:c1${n} ${D}s linear infinite}`,
    svg: `<g class="c1${n}">${Array.from({ length: D }, (_, i) => { const x = tr.find(z => z[0] >= (i * T + .35) % D)[1], end = Math.min(1, (x - X0) / 24, Math.max(0, (350 - x) / 38));   // where it stands still, the same streak
      return `<use href="#c1s" style="transform:translate(${r1(x)}px,${r1(lerp(ys, x))}px) scaleX(${(v(x) / N.V0).toFixed(2)});opacity:${r1(end * (V > N.V0 ? .5 + .5 * (v(x) - N.V0) / (V - N.V0) : .4))}"/>`; }).join('')}</g>` }; };
const A = lane('0', [[X0, -112]], 0, 1, N.V0), B1 = lane('1', [[X0, -66], [-40, -67], [40, -73], [130, -72], [172, -70]], 20, 176, N.V19), B2 = lane('2', [[X0, -49], [-10, -51], [34, -54], [70, -63], [130, -63], [172, -60]], 20, 176, N.V19),
  D = lane('3', [[X0, -30], [0, -32], [38, -34], [84, -28], [140, -24], [186, -25], [220, -31], [244, -25], [290, -18]], 140, 248, N.V9);
const two = h => `<g>${h}</g><g transform="scale(1 -1)">${h}</g>`;
/* a force as a broad arrow from x1 to x2 at y, half height h, its head hd long */
const bar = (x1, x2, y, a, h = 15, hd = 15) => { const d = Math.sign(x2 - x1); return `<path d="M${r1(x1)} ${y - h}H${r1(x2 - hd * d)}L${r1(x2)} ${y}L${r1(x2 - hd * d)} ${y + h}H${r1(x1)}Z" ${a}/>`; };
const SOLID = 'fill="url(#c1f)"', GAP = `fill="url(#c1h)" stroke="${g(73)}" stroke-width="1.8" stroke-dasharray="6 4"`;
const CSS = `svg.c1n.c1n text{font:500 19px var(--f-ui);fill:var(--ink)}svg.c1n.c1n text.k{fill:${g(81)}}svg.c1n.c1n text.on{stroke:none;fill:${g(0)};font-weight:600}svg.c1n.c1n text.p{stroke:none;fill:${g(0)};font-weight:700}svg.c1n.c1n text.hl{paint-order:stroke;stroke:${g(3)};stroke-width:5px;stroke-linejoin:round}svg.c1n.c1n.nar text{font-size:17px}
${[A, B1, B2, D].map(l => l.css).join('\n')}
${[...Array(9)].map((_, i) => `svg.c1n.c1n use:nth-child(${i + 1}){animation-delay:${-(i * T + .35)}s}`).join('')}${e.css}
@media (prefers-reduced-motion:reduce){svg.c1n.c1n *{animation:none!important}}html.rm svg.c1n.c1n *{animation:none!important}`;
const DEFS = `<defs>${e.defs}<linearGradient id="c1sg" x1="0" x2="1"><stop offset="0" stop-color="var(--q-axial)" stop-opacity="0"/><stop offset=".75" stop-color="var(--q-axial)"/><stop offset="1" stop-color="${g(100)}"/></linearGradient><path id="c1s" d="M4 0C4 2.4-1 2.8-7 2.3L-30 0L-7-2.3C-1-2.8 4-2.4 4 0Z" fill="url(#c1sg)"/>
<linearGradient id="c1j" x1="0" x2="1"><stop offset="0" stop-color="var(--q-axial)" stop-opacity=".2"/><stop offset=".9" stop-color="var(--q-axial)" stop-opacity="0"/></linearGradient>
<linearGradient id="c1w" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${g(89)}"/><stop offset=".5" stop-color="${g(58)}"/><stop offset="1" stop-color="${g(23)}"/></linearGradient><linearGradient id="c1p" x1="0" x2="1"><stop offset="0" stop-color="${g(89)}"/><stop offset=".62" stop-color="${g(82)}"/><stop offset="1" stop-color="${g(37)}"/></linearGradient>
<linearGradient id="c1f" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${g(100)}"/><stop offset="1" stop-color="${g(82)}"/></linearGradient>
<linearGradient id="c1kg" gradientUnits="userSpaceOnUse" x1="250" x2="355" y1="0" y2="0"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="c1k" maskUnits="userSpaceOnUse" x="90" y="-170" width="280" height="60"><path d="M90-170H370V-110H90Z" fill="url(#c1kg)"/></mask><pattern id="c1h" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V9" stroke="${g(58)}" stroke-width="3" opacity=".4"/></pattern></defs>`;
const SCENE = `<g>${A.svg}</g><g transform="scale(1 -1)">${A.svg}</g>
<path d="M8-94C40-112 74-124 112-131L262-126C232-112 196-98 168-80Q90-88 8-94Z" fill="url(#c1p)" data-obj="pylon"/>
<path d="M96-140C97-152 128-162 178-162C250-162 320-150 363-141V-128C300-124 230-122 178-124C128-125 98-129 96-140Z" fill="url(#c1w)" mask="url(#c1k)"/><path d="M106-144C126-154 160-157 190-157" fill="none" stroke="${g(100)}" stroke-width="1.5" opacity=".6"/>
${e.wall}<path d="M172-78L363-74V-48L242-32L172-51Z" fill="url(#c1j)"/><path d="M172 78L363 74V48L242 32L172 51Z" fill="url(#c1j)"/><path d="M242-31L363-26V26L242 31Z" fill="url(#c1j)"/>
${e.core}${two(D.svg)}${two(B1.svg + B2.svg)}${e.front}`;
const LABEL = `ESN 011 cut open at cruise, flying left at Mach ${f(C.M0, 1)}, hanging from its pylon. Air comes in at ${f(C.V0, 1)} m/s; the bypass jets leave at ${f(C.A.V19, 1)} m/s and the core jet at ${f(C.A.V9, 1)} m/s, so they pull ahead of the air outside. Below, three forces to one scale: the jets push forward with ${kN(C.Fg)} kN (gross thrust), something pulls back ${kN(C.ram)} kN, and the pylon feels ${kN(C.Fn)} kN forward (net thrust).`, GROSS = `jets give (gross): ${kN(C.Fg)} kN`, WHY = `${kN(C.ram)} kN back: why?`, NET = `pylon feels: ${kN(C.Fn)} kN`, MACH = `flying at Mach ${f(C.M0, 1)}`;
/* a narrow column (Review and Practise on a small desktop, 242 to 360 px): a tall drawing of its own, so every label keeps its size and
   its object. .lo shows only there, .wi everywhere else, .mv moves there (--c). The column decides, not the window.
   data-obj names an object; a label says data-on (it stands on it) or data-by (beside it): layout.mjs L10 checks both */
const COL = `.pic:has(> svg.c1n){container:c1-pic/inline-size}@media (min-width:600px){@container c1-pic (max-width:360px){svg.c1n .lo{display:inline}svg.c1n:not(.nar) .wi{display:none}svg.c1n .mv{transform:var(--c)}}}@media (min-width:600px) and (max-height:439.98px){@container c1-pic (max-width:479.98px){svg.c1n .lo{display:inline}svg.c1n:not(.nar) .wi{display:none}svg.c1n .mv{transform:var(--c)}}
/* .st: the phone drawing as a strip, for Watch in a low, wide window (548 x 83 px under the equation) (--s) */
@container c1-pic (min-width:480px){svg.c1n.nar .wi{display:none}svg.c1n.nar .st{display:inline}svg.c1n.nar .sv{transform:var(--s)}svg.c1n.c1n.nar .st text{font-size:17.2px}}}
@media (min-width:600px) and (max-height:439.98px){@container c1-pic (max-width:479.98px){svg.c1n.nar .wi{display:none}svg.c1n.nar .xs{display:inline}svg.c1n.nar .sv{transform:var(--x)}}}
/* .xs on a small phone held upright too; .ms on the smallest, under 700 px high (328 x 75 px and up): the forces carry their words, as in the strip (--m) */
@media (max-width:599.98px) and (max-height:779.98px){@container c1-pic (min-width:320px) and (max-width:479.98px){:where(html:not(.u-lean)) svg.c1n.nar .wi{display:none}:where(html:not(.u-lean)) svg.c1n.nar .xs{display:inline}:where(html:not(.u-lean)) svg.c1n.nar .sv{transform:var(--x)}}}
@media (max-width:599.98px) and (max-height:699.98px){@container c1-pic (min-width:320px) and (max-width:479.98px){:where(html:not(.u-lean)) svg.c1n.nar :is(.wi,.xs){display:none}:where(html:not(.u-lean)) svg.c1n.nar .ms{display:inline}:where(html:not(.u-lean)) svg.c1n.nar .sv{transform:var(--m)}:where(html:not(.u-lean)) svg.c1n.c1n.nar .ms text{font-size:21px}}}
/* the drawn picture on a small screen: the flight's line above the wing, clear of it */
@media (max-width:374.98px),(max-width:599.98px) and (max-height:799.98px),(min-width:600px) and (max-height:439.98px){svg.c1n:not(.nar) .wi .fly{transform:translate(-8px,-16px)}}`;
const pic = (w, h, cls, body) => `<svg class="c1n${cls}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${LABEL}">${DEFS}<style>${CSS}${COL}</style>${body}</svg>`, frame = (w, h, a = '') => `<rect width="${w}" height="${h}" fill="none"${a}/>`;
const t = (x, y, s, cls, a, on = '') => `<text x="${r1(x)}" y="${y}"${a ? ` text-anchor="${a}"` : ''}${cls ? ` class="${cls}"` : ''}${on}>${s}</text>`, ahead = (x, y) => `<path d="M${x + 56} ${y}H${x + 10}" stroke="var(--tri-1,var(--ink))" stroke-width="3"/><path d="M${x} ${y}l13-7v14z" fill="var(--tri-1,var(--ink))"/>`;
const on = o => ` data-on="${o}"`, by = o => ` data-by="${o}"`, obj = o => ` data-obj="${o}"`, LO = 'class="lo" display="none"', WI = 'class="wi"';
/* one layout's parts; F: px per kN; XR: where the forces start; y1, y2: their two rows */
const side = ({ mach, ins, outs, pylon, F, XR, y1, y2, gross, why }) => { const xG = XR - N.Fg * F, xN = XR - N.Fn * F; return [
  `<g class="fly">${ahead(mach[0], mach[1])}${t(mach[0] + 68, mach[1] + 7, MACH, 'k')}</g>${t(...ins, 'air in', '', '', by('engine'))}`, t(...pylon, 'pylon', 'p', '', on('pylon')),
  `${t(...outs, 'jets out', '', 'end', by('engine'))}${bar(XR, xG, y1, SOLID + obj('gross'))}${t(xG + gross, y1 + 7, GROSS, 'on', '', on('gross'))}`,
  `${bar(xG, xN, y2, GAP + obj('gap'))}${t(xG + why, y2 + 7, WHY, 'hl', '', on('gap'))}`,
  `${bar(XR, xN, y2, SOLID + obj('net'))}${t(XR, y2 + 40, NET, '', 'end', by('net'))}`]; };
const w = side({ mach: [10, 26], ins: [8, 90], outs: [472, 90], pylon: [238, 77], F: 2.9, XR: 434, y1: 298, y2: 336, gross: 32, why: 24 });
const l = side({ mach: [4, 13], ins: [4, 240], outs: [294, 240], pylon: [122, 77], F: 2.1, XR: 294, y1: 272, y2: 310, gross: 24, why: 9 }), part = i => `<g ${WI}>${w[i]}</g><g ${LO}>${l[i]}</g>`;
P.hook = pic(480, 388, '', `${frame(480, 388, ' ' + WI)}${frame(298, 358, ' ' + LO)}<g transform="translate(146 168) scale(${K})" class="mv" style="--c:translate(52px,143px) scale(.67)"${obj('engine')}>${SCENE}</g>
<g data-at="0">${part(0)}</g>${part(1)}<g data-at="1">${part(2)}</g><g data-at="3" data-hi="3">${part(3)}</g><g data-at="2">${part(4)}</g>`);
/* the same moment on a phone's short, wide Watch stage (lesson.js picNarrow): the engine on the left, the forces beside it */
{ const force = (F, XR, y1, y2, h, inBar, dy = 29) => { const xG = XR - N.Fg * F, xN = XR - N.Fn * F; return [
  `${bar(XR, xG, y1, SOLID + obj('gross'), h, h + 1)}${inBar ? t(xG + 20, y1 + 6, GROSS, 'on', '', on('gross')) : t(XR + 2, 26, GROSS, '', 'end', by('gross'))}`,
  `${bar(xG, xN, y2, GAP + obj('gap'), h, h + 1)}${inBar ? t(xG + 9, y2 + 6, WHY, 'hl', '', on('gap')) : t(xG, 102, WHY, '', '', by('gap'))}`,
  `${bar(XR, xN, y2, SOLID + obj('net'), h, h + 1)}${t(XR + 2, inBar ? y2 + dy : 134, NET, '', 'end', inBar ? by('net') : '')}`]; };
const a = force(1.42, 400, 46, 74, 9), b = force(2.2, 640, 13, 39, 11, true), m = force(2.32, 514, 12, 39, 12, true, 34), st = (x, y, z, s) => `<g ${WI}>${x}</g><g class="st" display="none">${y}</g><g class="xs" display="none">${z}</g><g class="ms" display="none">${s}</g>`,
  /* .xs: the same in a small phone's Watch (323 x 105 px) */ XS = { gross: 382 - N.Fg * 1.6, net: 382 - N.Fn * 1.6 }, LINE = 'stroke="var(--tri-2,var(--ink-2))" stroke-width="1.5"';
P.hookN = pic(404, 162, ' nar', `${frame(404, 162, ' ' + WI)}${frame(642, 78, ' class="st" display="none"')}${frame(384, 108, ' class="xs" display="none"')}${frame(516, 94, ' class="ms" display="none"')}<g transform="translate(62 90) scale(.4)" class="sv" style="--s:translate(163px,46px) scale(.28);--x:translate(37px,42px) scale(.255);--m:translate(76px,37px) scale(.22)"${obj('engine')}>${SCENE}</g>
<g data-at="0">${st(`<g transform="translate(0 12) scale(.6)">${ahead(4, 0)}</g>${t(42, 18, MACH, 'k')}${t(4, 156, 'air in')}`, `<g transform="translate(0 9) scale(.6)">${ahead(4, 0)}</g><text x="44" y="14" class="k">flying at <tspan x="44" dy="17">Mach ${f(C.M0, 1)}</tspan></text>${t(116, 60, 'air in', '', 'end', by('engine'))}`, `<g transform="translate(0 99) scale(.6)">${ahead(4, 0)}</g>${t(42, 105, MACH, 'k')}${t(0, 85, 'air in', '', '', by('engine'))}`, `<g transform="translate(0 88) scale(.6)">${ahead(4, 0)}</g>${t(42, 94, MACH, 'k')}${t(0, 70, 'air in', '', '', by('engine'))}`)}</g>${st(`<path d="M84 38L103 45" ${LINE}/>${t(40, 42, 'pylon')}`, `<path d="M263 13L198 19" ${LINE}/>${t(266, 16, 'pylon', '', '', by('pylon'))}`, `<path d="M36 14L50 19" ${LINE}/>${t(-8, 12, 'pylon', '', '', by('pylon'))}`, `<path d="M57 9L88 13" ${LINE}/>${t(0, 15, 'pylon', '', '', by('pylon'))}`)}<g data-at="1">${st(t(198, 156, 'jets out', '', 'end'), t(268, 56, 'jets out', '', '', by('engine')), t(134, 85, 'jets out', '', 'end', by('engine')), t(178, 70, 'jets out', '', 'end', by('engine')))}
${st(a[0], b[0], `${bar(382, XS.gross, 26, SOLID + obj('gross'), 7, 8)}${t(384, 14, GROSS, '', 'end', by('gross'))}`, m[0])}</g><g data-at="3" data-hi="3">${st(a[1], b[1], `${bar(XS.gross, XS.net, 43, GAP + obj('gap'), 7, 8)}${t(XS.gross, 67, WHY, '', '', by('gap'))}`, m[1])}</g><g data-at="2">${st(a[2], b[2], `${bar(382, XS.net, 43, SOLID + obj('net'), 7, 8)}${t(384, 87, NET, '', 'end')}`, m[2])}</g>`); }
})();
