/* m2 pictures · the design task's live chart (index.html, part 4): the stage chart with the learner's point, and the path the
   point takes as the radius changes. A point that misses a limit is hollow. Its label
   has a fixed place above the lines: beside the point it would lie on the 90 % line just where the answer is. Not used by the Watch. */
(function () {
'use strict';
const M = window.M2, P = window.M2P, C = P.chart, { txt, svg, f } = P;
/* drawn on the sheet: the root carries the sheet's colours (a built unit page swaps in the stage's: unit.css) */
const ROOT = ` style="--stage:var(--surface);--q-blade:var(--s-q-blade);--q-swirl:var(--s-q-swirl);--q-axial:var(--s-q-axial);--q-rel:var(--s-q-rel)"`;
P.doModel = (n, mm) => {
  const base = `${C.frame()}${C.lines()}`;
  if (!n) return svg(C.W, C.H, 'The stage chart: flow coefficient φ across, loading ψ up, with lines of equal efficiency. Your point appears when the model opens.', base, { css: C.CSS, root: ROOT });
  const s = M.stage(n, mm / 1000), x = C.X(s.phi), y = C.Y(s.psi);
  return svg(C.W, C.H, `The stage chart. ${f(n)} ${n > 1 ? 'stages' : 'stage'} at ${f(mm)} mm: φ ${f(s.phi, 2)}, ψ ${f(s.psi, 2)}, ${s.okE ? 'inside' : 'outside'} the area of at least ${f(M.A.ETA_MIN * 100)} percent.`,
    `${base}<path d="${C.trail(n, M.LO / 1000, M.HI / 1000)}" class="dash"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="10" class="pt${s.ok ? '' : ' no'}"/>${txt(C.X0 + 14, C.Y1 + 22, `${f(n)} ${n > 1 ? 'stages' : 'stage'}, ${f(mm)} mm`, 'b')}`, { css: C.CSS, root: ROOT });
};
})();
