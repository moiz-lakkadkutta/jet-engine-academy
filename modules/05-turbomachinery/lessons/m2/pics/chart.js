/* m2 pictures · the stage chart (a Smith-type chart): φ across, ψ up, lines of equal stage efficiency. Computed with
   Soderberg's correlation at zero exit swirl (calc.js eta), not Smith's measured data. Shared by the Watch and the Do. */
(function () {
'use strict';
const M = window.M2, P = window.M2P, { txt, arr, cue, svg, f, q1, q0 } = P;
const F0 = 0.4, F1 = 1.2, S0 = 0.5, S1 = 3.8, X0 = 62, X1 = 440, Y0 = 304, Y1 = 38;
const X = p => X0 + (p - F0) / (F1 - F0) * (X1 - X0), Y = s => Y0 - (s - S0) / (S1 - S0) * (Y0 - Y1);
/* the line of equal efficiency e: at each φ, the efficiency has one best loading (about 1); the line passes above it and, where
   the efficiency falls below e again at a small loading, under it. Where the best is already below e, the line has closed. */
const best = p => { let lo = 0.6, hi = 1.6; for (let i = 0; i < 40; i++) { const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3; if (M.eta(p, a) < M.eta(p, b)) lo = a; else hi = b; } return (lo + hi) / 2; };
const root = (e, p, inn, out) => { if (M.eta(p, out) >= e) return out; for (let i = 0; i < 40; i++) { const m = (inn + out) / 2; if (M.eta(p, m) >= e) inn = m; else out = m; } return inn; };
const side = (e, out) => { const pts = []; for (let i = 0; i <= 240; i++) { const p = F0 + (F1 - F0) * i / 240, b = best(p); if (M.eta(p, b) >= e) pts.push([X(p), Y(root(e, p, b, out))]); } return pts; };
const path = pts => 'M' + pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L');
const up = e => side(e, S1), low = e => side(e, S0).reverse(), at90 = [...up(0.90), ...low(0.90)], area90 = `${path(at90)}Z`;
/* the drawn line leaves out the part that would run along the chart's floor */
const curve = e => { const q = low(e).filter(p => p[1] < Y0 - 0.5), u = up(e); return u[u.length - 1][0] < X1 - 1 ? path([...u, ...q]) : path(u) + (q.length > 1 ? path(q) : ''); };
const onLine = (e, p) => Y(root(e, p, best(p), S1));
const LEVELS = [0.86, 0.88];   // with the 90 % line: every line drawn has its number
const frame = (ys = [1, 2, 3], xs = [0.4, 0.8, 1.2]) => `<path d="M${X0} ${Y1}V${Y0}H${X1}" class="ln2"/>
  ${ys.map(s => `<path d="M${X0 - 6} ${Y(s).toFixed(1)}h6" class="ln2"/>${txt(X0 - 12, Y(s) + 7, f(s), 'k sm', { anchor: 'end' })}`).join('')}
  ${xs.map(p => `<path d="M${X(p).toFixed(1)} ${Y0}v6" class="ln2"/>${txt(X(p), Y0 + 36, f(p, 1), 'k sm', { anchor: 'middle' })}`).join('')}
  ${txt(4, 22, 'ψ loading', 'b')}${txt(X1, Y0 + 66, 'φ flow coefficient', 'b', { anchor: 'end' })}`;
/* the other lines come back at a small loading and a high φ, in the chart's lower corner: left out, they would be two loose ends */
const lines = () => `<path d="${area90}" class="ok90"/>${LEVELS.map(e => `<path d="${path(up(e))}" class="ln2 lev"/>${txt(X1 - 4, onLine(e, 1.06) - 9, `${f(e * 100)} %`, 'k sm', { anchor: 'end' })}`).join('')}
  <path d="${curve(0.90)}" class="ln"/>${txt(X(0.98), onLine(0.90, 0.9) - 9, `${f(90)} %`, 'b sm')}`;
const CSS = 'svg.m2.m2 .ok90{fill:var(--tri-2,var(--ink-2));fill-opacity:.16;stroke:none}svg.m2.m2 .lev{stroke-width:1.5}svg.m2.m2 .pt{fill:var(--tri-1,var(--ink));stroke:var(--stage,var(--surface));stroke-width:3}svg.m2.m2 .pt.no{fill:var(--stage,var(--surface));stroke:var(--tri-1,var(--ink));stroke-width:4}';
const trail = (n, r0, r1) => { const p = []; for (let i = 0; i <= 20; i++) { const s = M.stage(n, r0 + (r1 - r0) * i / 20); p.push([X(s.phi), Y(s.psi)]); } return path(p); };
Object.assign(P, { chart: { X, Y, F0, F1, S0, S1, X0, X1, Y0, Y1, frame, lines, CSS, trail, W: 460, H: 378 } });

const h = M.hpt, px = X(h.phi), py = Y(h.psi);
/* SMITH. 0: the two axes, an address (out to φ 1.2: low-pressure turbines sit near 1). 1: (Smith's measurements, said only). 2: the lines of equal efficiency. 3: said only.
   5: ESN 011's stage. 4: a small arrow to a higher φ, out of the good area. 3 also: the arrow across the lines, towards less efficiency. */
const dot = `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="9" class="pt"/>`;
P.smith = svg(460, 378, `A chart with the flow coefficient φ across and the loading ψ up. Lines join stages of equal efficiency; above a loading of about 1, efficiency falls as the loading rises, shown by an arrow. The lines bend down a little at a high φ. ESN 011’s turbine stage sits at φ ${f(h.phi, 2)} and ψ ${f(h.psi, 2)}, just below the ${f(90)} percent line.`,
  `${cue(0, frame())}${cue(2, lines())}${cue(3, `${arr(X(0.5), Y(1.85), X(0.5), Y(3.12))}${txt(X(0.5) + 24, Y(2.77), 'less efficient', 'sm')}`)}${cue(4, arr(X(0.93), Y(0.95), X(1.18), Y(0.95)))}${cue(5, `<path d="M${X0} ${py.toFixed(1)}H${(px - 12).toFixed(1)}M${px.toFixed(1)} ${Y0}V${(py + 12).toFixed(1)}" class="dash"/>${dot}${txt(px + 16, py + 14, 'our stage', 'b')}`)}`, { css: CSS });
/* MOVE. The same chart as a question: which way does the point move at a larger radius? After the answer the point slides along its trail once,
   and a hollow dot stays where it started. Reduced motion: the end state at once. */
const far = M.stage(M.A.HPT_N, M.HI / 1000), fx = X(far.phi), fy = Y(far.psi);
const slideAt = Array.from({ length: 11 }, (_, i) => { const s = M.stage(M.A.HPT_N, M.A.HPT_R + (M.HI / 1000 - M.A.HPT_R) * i / 10); return `${i * 10}%{transform:translate(${(X(s.phi) - fx).toFixed(1)}px,${(Y(s.psi) - fy).toFixed(1)}px)}`; }).join('');
P.move = svg(460, 378, 'The same chart, with ESN 011’s turbine stage marked. Which way does the point move when the blades sit at a larger radius?',
  `${frame()}${lines()}${cue(undefined, `${q0(dot)}${txt(px + 16, py + 14, 'our stage', 'b')}`, 1)}${q1(`<path d="${trail(M.A.HPT_N, M.A.HPT_R, M.HI / 1000)}" class="ln2"/><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="8" class="pt no"/><circle cx="${fx.toFixed(1)}" cy="${fy.toFixed(1)}" r="9" class="pt slide"/>${txt(fx + 20, fy + 28, 'larger radius', 'b')}`).replace('class="', 'class="still ')}`,
  { cls: 'move', css: `${CSS}body:has(.u-watchstage svg.m2.move) .u-cap p{min-height:3lh}@media (prefers-reduced-motion:no-preference){.slide{animation:m2slide 1.1s .3s cubic-bezier(.65,0,.35,1) both}}@keyframes m2slide{${slideAt}}`, done: 'The same chart. At a larger radius the point moves down and to the left: less loading, and a smaller flow coefficient.' });
})();
