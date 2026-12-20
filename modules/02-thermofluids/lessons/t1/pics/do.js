/* t1 pictures · the design task's live model (index.html, part 4): two thermometers for the compressor exit, on a
   standard day and on a hot day, against the disc alloy's limit. Every number from calc.js. Not used by the Watch. */
(function () {
'use strict';
const LP = window.LP, T = window.T1, f = LP.f, P = window.T1P;
/* wk: work per kilogram, kJ/kg. Scale: 0 to 800 °C over the tube. */
/* the model sits on the light sheet, not the dark stage: ink text on a surface halo (these rules come after the shared ones) */
const SHEET = ['svg text,.pic svg text{fill:var(--ink);stroke:var(--surface)}', 'svg text.k,.pic svg text.k{fill:var(--ink-2)}', 'svg text.a,.pic svg text.a{fill:var(--accent-text);font-weight:600}', 'svg .dash,.pic svg .dash{stroke:var(--ink-2)}', 'svg .metal,.pic svg .metal{fill:var(--tile);stroke:var(--ink-2)}'].join('');
P.doModel = wk => {
  const ts = T.exitT(wk, T.T2), th = T.exitT(wk, T.A.THOT), lim = T.A.T3MAX, y0 = 250, k = 200 / 800, Y = K => (y0 - (K - T.K0) * k).toFixed(1);
  const okS = ts <= lim + 1e-9, okH = th <= lim + 1e-9;
  const col = (x, Tin, Tout, ok, lab) => `<rect x="${x - 8}" y="${Y(T.K0 + 800)}" width="16" height="200" rx="8" class="metal"/>
    <rect x="${x - 4}" y="${Y(Tout)}" width="8" height="${((Tout - T.K0) * k).toFixed(1)}" style="fill:var(${Tout > 900 ? '--temp-3' : '--temp-2'})"/><rect x="${x - 4}" y="${Y(Tin)}" width="8" height="${((Tin - T.K0) * k).toFixed(1)}" style="fill:var(--temp-1)"/>
    <text x="${x}" y="${y0 + 30}" text-anchor="middle" class="sm">${lab}</text><text x="${x + 16}" y="${(+Y(Tout) + 6).toFixed(1)}" class="sm${ok ? '' : ' a'}">${f(Tout - T.K0)} °C ${ok ? '✓' : '✗'}</text>`;
  return P.svg(430, 290, `Compressor exit at ${f(wk)} kJ/kg: standard day ${f(ts - T.K0)} °C, ${okS ? 'under' : 'over'} the limit; hot day ${f(th - T.K0)} °C, ${okH ? 'under' : 'over'} the limit of ${f(lim - T.K0)} °C.`,
    `<line x1="4" y1="${Y(lim)}" x2="426" y2="${Y(lim)}" class="dash"/><text x="4" y="${(+Y(lim) - 10).toFixed(1)}" class="k sm">disc limit</text><text x="4" y="${(+Y(lim) + 22).toFixed(1)}" class="k sm">${f(lim - T.K0)} °C</text>
    ${col(170, T.T2, ts, okS, `${f(T.T2C)} °C day`)}${col(300, T.A.THOT, th, okH, `${f(T.hotC)} °C day`)}`,
    { css: SHEET });
};
})();
