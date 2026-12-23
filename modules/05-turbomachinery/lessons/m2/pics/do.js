/* m2 pictures · the design task's live chart (index.html, part 4): the stage chart with the learner's point, and the path the
   point takes as the radius changes. A point that misses a limit is hollow; the speed limit is marked on the path. Its label
   has a fixed place above the chart: beside the point it would lie on the 90 % line just where the answer is. Not used by the Watch. */
(function () {
'use strict';
const M = window.M2, P = window.M2P, C = P.chart, { txt, svg, f } = P;
/* drawn on the sheet: the root carries the sheet's colours (a built unit page swaps in the stage's: unit.css) */
const ROOT = P.ROOT = ` style="--stage:var(--surface);--q-blade:var(--s-q-blade);--q-swirl:var(--s-q-swirl);--q-axial:var(--s-q-axial);--q-rel:var(--s-q-rel)"`;
/* before the model opens: the learner's prediction, hollow, and what the hand work has found so far: { pred: { n, r }, psi, whose, phi } */
const inside = s => s.phi >= C.F0 && s.phi <= C.F1 && s.psi >= C.S0 && s.psi <= C.S1;
P.doWork = w => {
  const p = w.pred && M.stage(w.pred.n, w.pred.r / 1000), on = p && inside(p), y = w.psi && C.Y(w.psi), x = w.phi && C.X(w.phi), say = [];
  if (p) say.push(on ? `The hollow dot is your prediction: φ ${f(p.phi, 2)}, ψ ${f(p.psi, 2)}.` : `Your prediction lies outside the chart: φ ${f(p.phi, 2)}, ψ ${f(p.psi, 2)}.`);
  if (w.phi) say.push(`The full dot is your design so far: φ ${f(w.phi, 2)}, ψ ${f(w.psi, 2)}.`); else if (w.psi) say.push(`The dashed line is the loading of ${w.whose}: ψ ${f(w.psi, 2)}.`);
  const R = C.X1, dotX = on && C.X(p.phi), dotY = on && C.Y(p.psi), near = on && y && Math.abs(dotY - y) < 34, same = x && near && Math.hypot(dotX - x, dotY - y) < 22;   // same: the prediction is a ring around the design
  return svg(C.W, C.H, `The stage chart: flow coefficient φ across, loading ψ up, with lines of equal efficiency. ${say.join(' ')}`,
    `${C.frame()}${C.lines()}${on ? `<circle cx="${dotX.toFixed(1)}" cy="${dotY.toFixed(1)}" r="${same ? 16 : 9}" class="pt no"/>` : ''}${y ? `<path d="M${C.X0} ${y.toFixed(1)}H${(x || C.X(0.95)).toFixed(1)}" class="dash"/>${x ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="10" class="pt"/>` : ''}${txt(R, 22, x ? 'full dot: your design' : `${w.whose}: ψ ${f(w.psi, 2)}`, 'b sm', { anchor: 'end' })}` : ''}${p ? (on ? `${txt(dotX + 16, dotY + (near ? 34 : 7), 'your prediction', 'sm')}` : txt(R, C.Y0 - 14, 'your prediction is off the chart', 'sm', { anchor: 'end' })) : ''}`, { css: C.CSS, root: ROOT });
};
P.doModel = (n, mm) => {
  const base = `${C.frame()}${C.lines()}`;
  const s = M.stage(n, mm / 1000), x = C.X(s.phi), y = C.Y(s.psi);
  /* the other limit, blade speed: a short line across the path where U reaches it; beyond it the path is fainter */
  const rU = M.A.U_MAX / M.om, at = r => { const k = M.stage(n, r); return [C.X(k.phi), C.Y(k.psi)]; }, [ux, uy] = at(rU), [vx, vy] = at(rU + 0.004), L = Math.hypot(vx - ux, vy - uy), nx = (vy - uy) / L * 13, ny = -(vx - ux) / L * 13;
  return svg(C.W, C.H, `The stage chart. ${f(n)} ${n > 1 ? 'stages' : 'stage'} at ${f(mm)} mm: φ ${f(s.phi, 2)}, ψ ${f(s.psi, 2)}, ${s.okE ? 'inside' : 'outside'} the area of at least ${f(M.A.ETA_MIN * 100)} percent. A short line across the path marks the blade speed limit, ${f(M.A.U_MAX)} metres per second: the point is ${s.okU ? 'within' : 'beyond'} it.`,
    `${base}<path d="${C.trail(n, M.LO / 1000, rU)}" class="dash"/><path d="${C.trail(n, rU, M.HI / 1000)}" class="dash" opacity=".45"/><path d="M${(ux - nx).toFixed(1)} ${(uy - ny).toFixed(1)}L${(ux + nx).toFixed(1)} ${(uy + ny).toFixed(1)}" class="ln"/>${txt(ux + (n > 2 ? 24 : 14), uy + (n > 2 ? 24 : 36), `${f(M.A.U_MAX)} m/s`, 'sm')}<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="10" class="pt${s.ok ? '' : ' no'}"/>${txt(C.X1, 22, `${f(n)} ${n > 1 ? 'stages' : 'stage'}, ${f(mm)} mm`, 'b', { anchor: 'end' })}`, { css: C.CSS, root: ROOT });
};
})();
