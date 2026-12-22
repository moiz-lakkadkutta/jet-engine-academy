/* c1 pictures · the Do's live model (index.html): all of ESN 011's air thrown as one jet at speed Vj, at cruise. The jet
   arrow grows with Vj, to one speed scale; the bar below compares the net thrust ṁ(Vj − V₀) with the target (JetRef cruise
   Fn). The inflow arrow is drawn to the same speed scale as the jet, whole (x0 leaves room for it). When the
   thrust is enough the bar turns solid with a heavy outline, so the met state reads without the table. Drawn on the page (the light or dark sheet), so it uses the sheet's quantity colours (--s-q-*). */
(function () {
'use strict';
const C = window.C1, P = window.C1P, { arr, txt, f } = P;
P.doSvg = (Vj, blank) => {   // blank: before the prediction, the speeds and the thrust needed, not the thrust it makes
  const F = C.W2 * (Vj - C.V0), ok = C.enough(F / 1000), S = 0.42, FS = 2.2, x0 = 170, yJ = 96, yF = 220, W = 430, XG = 20 + 145 * FS;
  const xT = 20 + C.FnRef / 1000 * FS, xF = Math.min(XG, 20 + Math.max(0, F) / 1000 * FS), xV = x0 + C.V0 * S;
  return `<svg class="c1" viewBox="0 0 ${W} 276" role="img" style="max-width:${W}px;--q-blade:var(--s-q-blade);--q-swirl:var(--s-q-swirl);--q-axial:var(--s-q-axial);--stage:var(--surface);--stage-raise:var(--surface)" aria-label="All ${f(C.W2, 1)} kg/s of air thrown as one jet at ${f(Vj)} m/s, against a flight speed of ${f(C.V0, 1)} m/s. ${blank ? '' : `Net thrust ${f(F / 1000, 1)} kN against the `}${f(C.FnRef / 1000, 1)} kN needed${blank ? '' : `: ${ok ? 'enough' : 'not enough'}`}."><defs>${P.ARROWM('ahd')}</defs>${P.STYLE}
  ${txt(4, 56, `air in at V₀ ${f(C.V0, 1)} m/s`, 'air')}${arr(x0 - 64 - C.V0 * S, yJ, x0 - 64, yJ, 'air', 'ahd')}
  <rect x="${x0 - 60}" y="${yJ - 30}" width="60" height="60" rx="12" class="core"/>
  <line x1="${xV}" y1="${yJ}" x2="${xV}" y2="${yJ + 30}" class="tick"/>${txt(xV, yJ + 52, 'flight speed V₀', 'k sm', 'middle')}
  ${arr(x0, yJ, x0 + Vj * S, yJ, 'air', 'ahd')}${Vj > C.V0 ? `<line x1="${xV.toFixed(1)}" y1="${yJ}" x2="${(x0 + Vj * S - 8).toFixed(1)}" y2="${yJ}" class="air added"/>` : ''}${txt(Math.min(x0 + Vj * S, W - 4), yJ - 16, `Vj ${f(Vj)} m/s`, 'air', 'end')}
  ${txt(20, yF - 26, 'net thrust', 'n')}<rect x="20" y="${yF - 14}" width="${(XG - 20).toFixed(1)}" height="28" class="track"/>
  ${blank ? '' : `<rect x="20" y="${yF - 14}" width="${Math.max(0, xF - 20).toFixed(1)}" height="28" class="bar net" opacity="${ok ? 1 : 0.55}"/>`}${ok && !blank ? `<rect x="20" y="${yF - 14}" width="${(xF - 20).toFixed(1)}" height="28" class="okline"/>` : ''}
  <line x1="${xT}" y1="${yF - 22}" x2="${xT}" y2="${yF + 22}" class="v net"/>${txt(xT, yF + 46, `needed ${f(C.FnRef / 1000, 1)} kN`, 'n sm', 'middle')}</svg>`;
};
})();
