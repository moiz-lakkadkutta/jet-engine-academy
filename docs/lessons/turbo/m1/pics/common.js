/* m1 pictures · common: the arrowhead marker and the picture style every m1 picture shares.
   Load order (watch.html, check.mjs): calc.js, pics/common.js, the other pics/*.js, lesson.js. Each file adds to window.M1P. */
(function () {
'use strict';
const LP = window.LP, M = window.M1, T = M.T, f = LP.f, P = window.M1P = window.M1P || {};
const ARROW = id => `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs>`;
const PICSTYLE = `text{font:18px var(--f-ui);paint-order:stroke;stroke:var(--stage,var(--surface));stroke-width:5px;stroke-linejoin:round}.k{fill:var(--tri-2,var(--ink-2))}line.k,path.k,circle.k{stroke:var(--tri-2,var(--ink-2));fill:none}.a{stroke:var(--accent);fill:var(--tri-a,var(--accent-text))}path.a,line.a{fill:none}text.a,text.k{stroke:var(--stage,var(--surface))}.case{fill:none;stroke:var(--tri-2,var(--ink-2));stroke-width:3}.hub{fill:var(--stage,var(--surface));stroke:var(--tri-2,var(--ink-2));stroke-width:2}.air{fill:var(--accent);opacity:.6}.ax{stroke:var(--tri-l,var(--line));stroke-dasharray:4 5;stroke-width:1.5}`;
P.ARROW = ARROW; P.PICSTYLE = PICSTYLE;
})();
