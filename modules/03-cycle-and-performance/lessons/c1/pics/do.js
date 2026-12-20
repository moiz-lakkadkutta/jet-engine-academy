/* c1 pictures · the Do's live model (index.html): all of ESN 011's air thrown as one jet at speed Vj, at cruise. The jet
   arrow grows with Vj, to one speed scale; the bar below compares the net thrust ṁ(Vj − V₀) with the target (JetRef cruise
   Fn). Drawn on the page (the light or dark sheet), so it uses the sheet's quantity colours (--s-q-*). */
(function () {
'use strict';
const C = window.C1, P = window.C1P, { arr, txt, f } = P;
P.doSvg = Vj => {
  const F = C.W2 * (Vj - C.V0), ok = F >= C.FnRef, S = 0.42, FS = 4.2, x0 = 130, yJ = 96, yF = 196;
  const xT = 20 + C.FnRef / 1000 * FS, xF = 20 + Math.max(0, F) / 1000 * FS, xV = x0 + C.V0 * S;
  return `<svg viewBox="0 0 480 260" role="img" style="--q-blade:var(--s-q-blade);--q-swirl:var(--s-q-swirl);--q-axial:var(--s-q-axial);--stage:var(--surface);--stage-raise:var(--surface)" aria-label="All ${f(C.W2, 1)} kg/s of air thrown as one jet at ${f(Vj)} m/s, against a flight speed of ${f(C.V0, 1)} m/s. Net thrust ${f(F / 1000, 2)} kN against the ${f(C.FnRef / 1000, 2)} kN needed: ${ok ? 'enough' : 'not enough'}."><defs>${P.ARROWM('ahd')}</defs>${P.STYLE}
  ${txt(4, 28, `air in at V₀ ${f(C.V0, 1)} m/s`, 'air')}${arr(4, yJ, x0 - 64, yJ, 'air', 'ahd')}
  <rect x="${x0 - 60}" y="${yJ - 30}" width="60" height="60" rx="12" class="core"/>
  <line x1="${xV}" y1="${yJ - 30}" x2="${xV}" y2="${yJ + 30}" class="ax"/>${txt(xV, yJ + 54, 'V₀', 'k', 'middle')}
  ${arr(x0, yJ, x0 + Vj * S, yJ, 'air', 'ahd')}${txt(Math.min(x0 + Vj * S, 470), yJ - 16, `Vj ${f(Vj)} m/s`, 'air', 'end')}
  <rect x="20" y="${yF - 14}" width="${Math.max(0, xF - 20).toFixed(1)}" height="28" class="bar ${ok ? 'fwd' : 'drag'}" opacity=".85"/>
  <line x1="${xT}" y1="${yF - 30}" x2="${xT}" y2="${yF + 30}" class="v net"/>${txt(xT + 6, yF - 20, `needed ${f(C.FnRef / 1000, 2)} kN`, 'n')}
  ${txt(20, yF + 52, `net ${f(F / 1000, 2)} kN: ${ok ? '✓ enough' : '✗ not enough'}`, ok ? 'fwd' : 'drag')}</svg>`;
};
})();
