/* t1 pictures · the design task's live model (index.html, part 4): two thermometers for the compressor exit, on a
   standard day and on a hot day, against the disc alloy's limit. Every number from calc.js. Not used by the Watch. */
(function () {
'use strict';
const LP = window.LP, T = window.T1, f = LP.f, P = window.T1P;
/* a temperature in °C to one decimal, rounded down, as on the Do's readout: never a pass shown at the limit */
const fc = K => f(Math.floor((K - T.K0) * 10) / 10, 1);
/* wk: work per kilogram, kJ/kg. Scale: 0 to 800 °C over the tube. */
/* the model sits on the light sheet, not the dark stage: ink text on a surface halo (these rules come after the shared ones) */
/* the Do's chart sits on the sheet, which follows the theme: sheet tokens, no stage halo, temperatures from the sheet's
   JetTemp tokens. .dpic svg.t1 outranks the stage rules (svg.t1 …) and player.css's .pic svg text. */
const SHEET = [['text', 'fill:var(--s-ink);stroke:var(--surface);stroke-width:5px;paint-order:stroke;font-size:17px'], ['text.k', 'fill:var(--s-ink-2)'], ['text.a', 'fill:var(--s-ink);font-weight:600'], ['text.hot', 'fill:var(--s-ink)'], ['text.cold', 'fill:var(--s-ink)'],
  ['.dash', 'stroke:var(--s-ink-2)'], ['.metal', 'fill:var(--tile);stroke:var(--s-ink-3)'], ['.tube', 'fill:var(--stage);stroke:var(--s-ink-3);stroke-width:2'], ['.ln', 'stroke:var(--s-ink)'], ['.ln2', 'stroke:var(--s-ink-2)']].map(([x, d]) => `.dpic svg.t1 ${x}{${d}}`).join('') + '@media (max-width:600px){.dpic svg.t1 text{font-size:23px}}';   /* 430 wide at about 0.72 on a phone: ≥ 16 px on screen */
P.doModel = wk => {
  const ts = T.exitT(wk, T.T2), th = T.exitT(wk, T.A.THOT), lim = T.A.T3MAX, y0 = 250, k = 200 / 800, Y = K => (y0 - (K - T.K0) * k).toFixed(1);
  const okS = ts <= lim + 1e-9, okH = th <= lim + 1e-9;
  const col = (x, Tin, Tout, ok, lab) => `<rect x="${x - 8}" y="${Y(T.K0 + 800)}" width="16" height="200" rx="8" class="tube"/>
    <rect x="${x - 4}" y="${Y(Tout)}" width="8" height="${((Tout - T.K0) * k).toFixed(1)}" style="fill:${JetTemp.css(Tout)}"/><rect x="${x - 4}" y="${Y(Tin)}" width="8" height="${((Tin - T.K0) * k).toFixed(1)}" style="fill:${JetTemp.css(Tin)}"/>
    <text x="${x}" y="${y0 + 30}" text-anchor="middle" class="sm">${lab}</text><text x="${x + 16}" y="${(Math.abs(+Y(Tout) - +Y(lim)) < 22 ? +Y(lim) + 26 : +Y(Tout) + 6).toFixed(1)}" class="sm${ok ? '' : ' a'}">${fc(Tout)} °C ${ok ? '✓' : '✗'}</text>`;
  return P.svg(430, 290, `Compressor exit at ${f(wk)} kJ/kg: standard day ${fc(ts)} °C, ${okS ? 'under' : 'over'} the limit; hot day ${fc(th)} °C, ${okH ? 'under' : 'over'} the limit of ${f(lim - T.K0)} °C.`,
    `<line x1="4" y1="${Y(lim)}" x2="426" y2="${Y(lim)}" class="dash"/><text x="4" y="${(+Y(lim) - 10).toFixed(1)}" class="k sm">disc limit</text><text x="4" y="${(+Y(lim) + 22).toFixed(1)}" class="k sm">${f(lim - T.K0)} °C</text>
    ${col(170, T.T2, ts, okS, `${f(T.T2C)} °C day`)}${col(300, T.A.THOT, th, okH, `${f(T.hotC)} °C day`)}`,
    { css: SHEET });
};
})();
