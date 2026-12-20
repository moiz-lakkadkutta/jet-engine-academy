/* m1 pictures · common: the arrowhead marker and the picture style every m1 picture shares. Classes: .k label ink-2,
   .n neutral ink (a quantity that is not 'now': torque, power), .a the accent: only what the voice is on now.
   Load order (watch.html, check.mjs): calc.js, pics/common.js, the other pics/*.js, lesson.js. Each file adds to window.M1P. */
(function () {
'use strict';
const LP = window.LP, M = window.M1, T = M.T, f = LP.f, P = window.M1P = window.M1P || {};
/* One arrow for every m1 picture: the marker is AHEAD × the line's stroke (markerUnits strokeWidth), every vector is drawn
   at ASTROKE, so every arrowhead is AHEAD × ASTROKE = 18 px of the picture. ARROW(id) is the whole <defs>; ARROWM(id) the
   bare marker, for a picture that has its own <defs>. */
const AHEAD = 6, ASTROKE = 3;
const ARROWM = id => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="${AHEAD}" markerHeight="${AHEAD}" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker>`;
const ARROW = id => `<defs>${ARROWM(id)}</defs>`;
const PICSTYLE = `text{font:18px var(--f-ui);paint-order:stroke;stroke:var(--stage,var(--surface));stroke-width:5px;stroke-linejoin:round}.k{fill:var(--tri-2,var(--ink-2))}line.k,path.k,circle.k{stroke:var(--tri-2,var(--ink-2));fill:none}.a{stroke:var(--accent);fill:var(--tri-a,var(--accent-text))}.n{stroke:var(--tri-1,var(--ink));fill:var(--tri-1,var(--ink))}path.a,line.a,path.n,line.n{fill:none}text.a,text.k,text.n{stroke:var(--stage,var(--surface))}.case{fill:none;stroke:var(--tri-2,var(--ink-2));stroke-width:3}.hub{fill:var(--stage,var(--surface));stroke:var(--tri-2,var(--ink-2));stroke-width:2}.air{fill:var(--accent);opacity:.6}.ax{stroke:var(--tri-l,var(--line));stroke-dasharray:4 5;stroke-width:1.5}`;
P.ARROW = ARROW; P.ARROWM = ARROWM; P.AHEAD = AHEAD; P.ASTROKE = ASTROKE; P.PICSTYLE = PICSTYLE;
})();
