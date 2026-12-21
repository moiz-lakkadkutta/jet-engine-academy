/* c1 pictures · common: the arrowhead, the picture style, ESN 011 from the side, and the cue wrapper every c1 picture shares.
   The engine flies to the LEFT: air arrives from the left, the jets leave to the right, thrust points left (forward).
   Colours (DESIGN.md §1, §3): a quantity colour keeps one meaning course-wide, so c1 uses only --q-axial (green), and only
   for the air's axial speed arrows. Forces are ink weights: forward pushes solid ink, ram drag dashed ink-2, the net a
   heavier ink line; pressures are an ink ramp. Labels are ink. The accent is never baked in: the player's data-at/data-hi
   cue adds it to the part the voice is on now.
   Load order (watch.html, check.mjs): calc.js, pics/common.js, the other pics/*.js, lesson.js. Each file adds to window.C1P. */
(function () {
'use strict';
const LP = window.LP, P = window.C1P = window.C1P || {};
const AHEAD = 6, ASTROKE = 3;
const ARROWM = id => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="${AHEAD}" markerHeight="${AHEAD}" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker>`;
/* every rule is scoped to c1's own pictures (svg.c1); the doubled class outranks the player's .pic svg text */
const STYLE = `<style>svg.c1.c1 text{font:23px var(--f-ui);paint-order:stroke;stroke:var(--stage,var(--surface));stroke-width:5px;stroke-linejoin:round}
svg.c1.c1 .k{fill:var(--tri-2,var(--ink-2))}
svg.c1.c1 .n{fill:var(--tri-1,var(--ink))}
svg.c1.c1 .sm{font-size:22px}
svg.c1.c1 .big{font-size:27px}
svg.c1.c1 .hd{font-size:34px;font-weight:600}   /* a picture's headline, above its 27 px row labels */
svg.c1.c1 .case{fill:none;stroke:var(--tri-2,var(--ink-2));stroke-width:3;stroke-linejoin:round}
svg.c1.c1 .core{fill:var(--stage-raise,var(--surface));stroke:var(--tri-2,var(--ink-2));stroke-width:2}
svg.c1.c1 .fan{stroke:var(--tri-2,var(--ink-2));stroke-width:4;stroke-dasharray:2 5}
svg.c1.c1 .air{stroke:var(--q-axial,var(--ink-2));fill:var(--q-axial,var(--ink-2))}
svg.c1.c1 text.air{stroke:var(--stage,var(--surface));fill:var(--tri-1,var(--ink))}
svg.c1.c1 .fwd{stroke:var(--tri-1,var(--ink));fill:var(--tri-1,var(--ink))}
svg.c1.c1 text.fwd{stroke:var(--stage,var(--surface))}
svg.c1.c1 .drag{stroke:var(--tri-2,var(--ink-2));fill:var(--tri-2,var(--ink-2))}
svg.c1.c1 line.drag{stroke-dasharray:10 7}
svg.c1.c1 text.drag{stroke:var(--stage,var(--surface))}
svg.c1.c1 .net{stroke:var(--tri-1,var(--ink));fill:var(--tri-1,var(--ink))}
svg.c1.c1 line.net{stroke-width:5}
svg.c1.c1 text.net{stroke:var(--stage,var(--surface))}
svg.c1.c1 .a{stroke:var(--accent);fill:var(--tri-a,var(--accent-text))}
svg.c1.c1 text.a{stroke:var(--stage,var(--surface))}
svg.c1.c1 line.v,svg.c1.c1 path.v{stroke-width:${ASTROKE};fill:none}
svg.c1.c1 .bar{stroke:none}
svg.c1.c1 .box{fill:none;stroke:var(--tri-1,var(--ink));stroke-width:2;stroke-dasharray:7 6}
svg.c1.c1 .ax{stroke:var(--tri-l,var(--line));stroke-dasharray:4 5;stroke-width:1.5}
svg.c1.c1 .dp{fill:none;stroke:var(--tri-1,var(--ink));stroke-width:2;stroke-dasharray:5 4}
svg.c1.c1 .ep{stroke:var(--tri-2,var(--ink-2));stroke-width:5;stroke-dasharray:8 5}
svg.c1.c1 .sbar.fwd,svg.c1.c1 .shead.fwd{fill:var(--tri-1,var(--ink));stroke:none}
svg.c1.c1 .sbar.net,svg.c1.c1 .shead.net{fill:var(--tri-1,var(--ink));stroke:none}
svg.c1.c1 .sbar.drag{fill:none;stroke:var(--tri-2,var(--ink-2));stroke-width:2.5;stroke-dasharray:7 5}
svg.c1.c1 .shead.drag{fill:var(--tri-2,var(--ink-2));stroke:none}
svg.c1.c1 .tick{stroke:var(--tri-3,var(--ink-3));stroke-width:2}
svg.c1.c1 .track{fill:none;stroke:var(--tri-2,var(--ink-2));stroke-width:1.5}
svg.c1.c1 .pp{stroke-width:2.5}
svg.c1.c1 .dir{stroke:var(--tri-2,var(--ink-2));fill:var(--tri-2,var(--ink-2))}
svg.c1.c1 text.dir{stroke:var(--stage,var(--surface))}
svg.c1.c1 .amb{fill:var(--tri-3,var(--ink-3));stroke:none}
svg.c1.c1 .okline{fill:none;stroke:var(--tri-1,var(--ink));stroke-width:3}
svg.c1.c1 line.added{stroke-width:8;stroke-linecap:butt}   /* the Do: the speed added above V₀, the part that makes thrust */
svg.c1.c1 .zero{stroke:var(--tri-1,var(--ink));stroke-width:2}</style>`;
/* a part the voice draws in (data-at) or points at (data-hi): the player owns the timing (player.js cuePic) */
const cue = (at, hi, h) => at == null && hi == null ? h : `<g${at == null ? '' : ` data-at="${at}"`}${hi == null ? '' : ` data-hi="${hi}"`}>${h}</g>`;
/* an arrow from (x1,y1) to (x2,y2), class cls, with its marker */
const arr = (x1, y1, x2, y2, cls, id = 'ah') => `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="v ${cls}" marker-end="url(#${id})"/>`;
const txt = (x, y, s, cls = 'k', anchor) => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" class="${cls}"${anchor ? ` text-anchor="${anchor}"` : ''}>${s}</text>`;
/* ESN 011 from the side, flying left: nacelle (the bypass duct's outer wall), fan, core cowl and the core nozzle's plug.
   Geometry in px (viewBox 480 wide); the exits are returned so the jets start there. A drawing, not to scale. */
const G = { FAN: 108, BYX: 262, COREX: 318, AX: 150, NT: 84, NB: 216, CT: 124, CB: 176 };
const engine = (o = {}) => {
  const { FAN, BYX, COREX, AX, NT, NB, CT, CB } = G;
  return `<g class="eng"${o.dim ? ' opacity=".45"' : ''}>
  <path d="M70 ${NT + 10}Q74 ${NT} 96 ${NT}L${BYX - 20} ${NT + 2}L${BYX} ${NT + 12}" class="case"/>
  <path d="M70 ${NB - 10}Q74 ${NB} 96 ${NB}L${BYX - 20} ${NB - 2}L${BYX} ${NB - 12}" class="case"/>
  <line x1="${FAN}" y1="${NT + 4}" x2="${FAN}" y2="${NB - 4}" class="fan"/>
  <path d="M${FAN + 14} ${AX}Q${FAN + 20} ${CT} ${FAN + 50} ${CT}L${COREX - 30} ${CT + 4}L${COREX} ${CT + 14}L${COREX} ${CB - 14}L${COREX - 30} ${CB - 4}L${FAN + 50} ${CB}Q${FAN + 20} ${CB} ${FAN + 14} ${AX}Z" class="core"/>
  <path d="M${COREX} ${AX - 9}L${COREX + 24} ${AX}L${COREX} ${AX + 9}Z" class="core"/>
  </g>`;
};
/* speeds to arrow lengths: one scale for every air speed in a picture (px per m/s) */
const VS = 0.25;
P.cue = cue; P.arr = arr; P.txt = txt; P.engine = engine; P.G = G; P.VS = VS; P.STYLE = STYLE; P.ARROWM = ARROWM; P.f = LP.f;
/* o.frame: the four pictures of ESN 011 from the side (P.hook, P.box, P.boxYou, P.names, P.streams) share one invisible frame,
   so the player's crop to the content (LP.crop) gives them one viewBox and the engine keeps its size and place from step to step */
const FRAME = '<rect x="-10" y="0" width="502" height="384" fill="none" stroke="none" aria-hidden="true"/>';
P.svg = (label, body, o = {}) => `<svg class="c1" viewBox="${o.frame ? '-10 0 502 384' : `0 0 ${o.w || 480} ${o.h || 300}`}" role="img" aria-label="${label}"${o.stage ? ` data-stage="${o.stage}"` : ''}${o.done ? ` data-label-done="${o.done}"` : ''}><defs>${ARROWM('ah')}</defs>${STYLE}${o.frame ? FRAME : ''}${body}</svg>`;
})();
