/* m2 pictures · the stage chart (a Smith-type chart): φ across, ψ up, lines of equal stage efficiency. Computed with
   Soderberg's correlation at zero exit swirl (calc.js eta), not Smith's measured data. Shared by the Watch and the Do. */
(function () {
'use strict';
const M = window.M2, P = window.M2P, { txt, arr, cue, svg, f, q1, q0 } = P;
const F0 = 0.4, F1 = 0.7, S0 = 0.5, S1 = 3.8, X0 = 62, X1 = 440, Y0 = 304, Y1 = 38;
const X = p => X0 + (p - F0) / (F1 - F0) * (X1 - X0), Y = s => Y0 - (s - S0) / (S1 - S0) * (Y0 - Y1);
/* ψ on the upper side of the line of equal efficiency e, at φ (the heavily loaded side: more loading, less efficiency) */
const upper = (e, p) => { let lo = 0.9, hi = S1; if (M.eta(p, lo) < e) return null; if (M.eta(p, hi) > e) return S1; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (M.eta(p, m) >= e) lo = m; else hi = m; } return lo; };
const line = e => { const pts = []; for (let i = 0; i <= 30; i++) { const p = F0 + (F1 - F0) * i / 30, s = upper(e, p); if (s !== null) pts.push([X(p), Y(s)]); } return pts; };
/* the lower side of the same line, where there is one on the chart: below a loading of about 0.8 the efficiency falls again,
   because the fixed losses are large beside so little work. It starts on the floor of the chart. */
const lower = (e, p) => { let lo = S0, hi = 0.65; if (M.eta(p, lo) >= e) return null; while (hi < 0.95 && M.eta(p, hi) < e) hi += 0.01; if (M.eta(p, hi) < e) return null; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (M.eta(p, m) >= e) hi = m; else lo = m; } return hi; };
const under = e => { const pts = []; for (let i = 0; i <= 120; i++) { const p = F0 + (F1 - F0) * i / 120, s = lower(e, p); if (s !== null) pts.push([X(p), Y(s)]); } return pts.length > 1 ? path(pts) : ''; };
const path = pts => 'M' + pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L');
const L90 = line(0.90), area90 = `${path(L90)}L${X1} ${Y0}L${X0} ${Y0}Z`;
const LEVELS = [0.86, 0.88, 0.92];
/* The Do’s chart (full) has every number. The Watch’s charts are read on a phone: only the numbers its lines need. */
const frame = (ys = [1, 2, 3], xs = [0.4, 0.5, 0.6, 0.7]) => `<path d="M${X0} ${Y1}V${Y0}H${X1}" class="ln2"/>
  ${ys.map(s => `<path d="M${X0 - 6} ${Y(s).toFixed(1)}h6" class="ln2"/>${txt(X0 - 12, Y(s) + 7, f(s), 'k sm', { anchor: 'end' })}`).join('')}
  ${xs.map(p => `<path d="M${X(p).toFixed(1)} ${Y0}v6" class="ln2"/>${txt(X(p), Y0 + 36, f(p, 1), 'k sm', { anchor: 'middle' })}`).join('')}
  ${txt(4, 22, 'ψ loading', 'b')}${txt(X1, Y0 + 66, 'φ flow coefficient', 'b', { anchor: 'end' })}`;
const lines = (named = LEVELS) => `<path d="${area90}" class="ok90"/>${LEVELS.map(e => `<path d="${path(line(e))}${under(e)}" class="ln2 lev"/>${named.includes(e) ? txt(X1 - 4, Math.min(...line(e).slice(-6).map(p => p[1])) - 6, `${f(e * 100)} %`, 'k sm', { anchor: 'end' }) : ''}`).join('')}
  <path d="${path(L90)}" class="ln"/>${txt(X1 - 4, L90[30][1] - 6, `${f(90)} %`, 'b sm', { anchor: 'end' })}`;
const CSS = 'svg.m2.m2 .ok90{fill:var(--tri-2,var(--ink-2));fill-opacity:.16;stroke:none}svg.m2.m2 .lev{stroke-width:1.5}svg.m2.m2 .pt{fill:var(--tri-1,var(--ink));stroke:var(--stage,var(--surface));stroke-width:3}svg.m2.m2 .pt.no{fill:var(--stage,var(--surface));stroke:var(--tri-1,var(--ink));stroke-width:4}';
const trail = (n, r0, r1) => { const p = []; for (let i = 0; i <= 20; i++) { const s = M.stage(n, r0 + (r1 - r0) * i / 20); p.push([X(s.phi), Y(s.psi)]); } return path(p); };
Object.assign(P, { chart: { X, Y, X0, X1, Y0, Y1, frame, lines, CSS, trail, W: 460, H: 378 } });

const h = M.hpt, px = X(h.phi), py = Y(h.psi);
/* SMITH. 0: the two axes, an address. 1: (Smith's measurements, said only). 2: the lines of equal efficiency. 3: said only.
   4: ESN 011's stage lands on it. 3 also: the arrow from the 90 % line up to the 86 % line. */
const dot = `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="9" class="pt"/>`;
P.smith = svg(460, 378, `A chart with the flow coefficient φ across and the loading ψ up. Lines join stages of equal efficiency; above a loading of about 1, efficiency falls as the loading rises. ESN 011’s turbine stage sits at φ ${f(h.phi, 2)} and ψ ${f(h.psi, 2)}, just inside the area of at least ${f(90)} percent.`,
  `${cue(0, frame([1, 2, 3], [0.4, 0.7]))}${cue(2, lines([0.86]))}${cue(3, arr(X(0.62), Y(1.85), X(0.62), Y(3.12)))}${cue(4, `<path d="M${X0} ${py.toFixed(1)}H${(px - 12).toFixed(1)}M${px.toFixed(1)} ${Y0}V${(py + 12).toFixed(1)}" class="dash"/>${dot}${txt(px + 16, py + 14, 'our stage', 'b')}`)}`, { css: CSS });
/* MOVE. The same chart as a question: which way does the point move at a larger radius? After the answer the point slides along its trail once,
   and a hollow dot stays where it started. Reduced motion: the end state at once. */
const far = M.stage(M.A.HPT_N, M.HI / 1000), fx = X(far.phi), fy = Y(far.psi);
const slideAt = Array.from({ length: 11 }, (_, i) => { const s = M.stage(M.A.HPT_N, M.A.HPT_R + (M.HI / 1000 - M.A.HPT_R) * i / 10); return `${i * 10}%{transform:translate(${(X(s.phi) - fx).toFixed(1)}px,${(Y(s.psi) - fy).toFixed(1)}px)}`; }).join('');
P.move = svg(460, 378, 'The same chart, with ESN 011’s turbine stage marked. Which way does the point move when the blades sit at a larger radius?',
  `${frame([1, 2, 3], [0.4, 0.7])}${lines([0.86])}${cue(undefined, `${q0(dot)}${txt(px + 16, py + 14, 'our stage', 'b')}`, 1)}${q1(`<path d="${trail(M.A.HPT_N, M.A.HPT_R, M.HI / 1000)}" class="ln2"/><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="8" class="pt no"/><circle cx="${fx.toFixed(1)}" cy="${fy.toFixed(1)}" r="9" class="pt slide"/>${txt(fx - 6, fy + 34, 'larger radius', 'b')}`).replace('class="', 'class="still ')}`,
  { css: `${CSS}@media (prefers-reduced-motion:no-preference){.slide{animation:m2slide 1.1s .3s cubic-bezier(.65,0,.35,1) both}}@keyframes m2slide{${slideAt}}`, done: 'The same chart. At a larger radius the point moves down and to the left: less loading, and a smaller flow coefficient.' });
})();
