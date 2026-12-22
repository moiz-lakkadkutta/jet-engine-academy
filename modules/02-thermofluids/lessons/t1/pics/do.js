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
P.doModel = (wk, blank) => {   // blank: before the prediction, the limit and the two days only, no exit temperature
  const ts = T.exitT(wk, T.T2), th = T.exitT(wk, T.A.THOT), lim = T.A.T3MAX, y0 = 250, k = 200 / 800, Y = K => (y0 - (K - T.K0) * k).toFixed(1);
  const okS = ts <= lim + 1e-9, okH = th <= lim + 1e-9;
  const col = (x, Tin, Tout, ok, lab) => `<rect x="${x - 8}" y="${Y(T.K0 + 800)}" width="16" height="200" rx="8" class="tube"/>
    ${blank ? '' : `<rect x="${x - 4}" y="${Y(Tout)}" width="8" height="${((Tout - T.K0) * k).toFixed(1)}" style="fill:${JetTemp.css(Tout)}"/>`}<rect x="${x - 4}" y="${Y(Tin)}" width="8" height="${((Tin - T.K0) * k).toFixed(1)}" style="fill:${JetTemp.css(Tin)}"/>
    <text x="${x}" y="${y0 + 30}" text-anchor="middle" class="sm">${lab}</text>${blank ? '' : `<text x="${x + 16}" y="${(Math.abs(+Y(Tout) - +Y(lim)) < 22 ? +Y(lim) + 26 : +Y(Tout) + 6).toFixed(1)}" class="sm${ok ? '' : ' a'}">${fc(Tout)} °C ${ok ? '✓' : '✗'}</text>`}`;
  return P.svg(430, 290, blank ? `Two days, ${f(T.T2C)} °C and ${f(T.hotC)} °C, against the disc limit of ${f(lim - T.K0)} °C.` : `Compressor exit at ${f(wk)} kJ/kg: standard day ${fc(ts)} °C, ${okS ? 'under' : 'over'} the limit; hot day ${fc(th)} °C, ${okH ? 'under' : 'over'} the limit of ${f(lim - T.K0)} °C.`,
    `<line x1="4" y1="${Y(lim)}" x2="426" y2="${Y(lim)}" class="dash"/><text x="4" y="${(+Y(lim) - 10).toFixed(1)}" class="k sm">disc limit</text><text x="4" y="${(+Y(lim) + 22).toFixed(1)}" class="k sm">${f(lim - T.K0)} °C</text>
    ${col(170, T.T2, ts, okS, `${f(T.T2C)} °C day`)}${col(300, T.A.THOT, th, okH, `${f(T.hotC)} °C day`)}`,
    { css: SHEET }).replace(/<marker id="t1ah".*?<\/marker>/, '');   // no arrow here: the Watch's pictures keep the id to themselves
};
/* Practise: the problem's machine on the stage, symbols only (skill.stage, skills.js). comp: work in; cooled: work in, heat
   out; turb: work out; heat: heat in, no work; noz: the speed the air gains */
const WAVE = (x, y, up) => `<path d="M${x} ${y}q-8-8 0-14t0-14 0-14 0-8" class="ln2" style="stroke-width:3" ${up ? 'marker-end' : 'marker-start'}="url(#t1ah)"/>`;
const FLOW = {
  comp: ['A compressor: air in at T₁, out at T₂, the shaft’s work w going in.', 'M110 50L270 84L270 156L110 190Z', `<line x1="190" y1="4" x2="190" y2="62" class="a" marker-end="url(#t1ah)"/><text x="202" y="28" class="a lg">work w</text>`],
  cooled: ['A compressor that loses heat: air in at T₁, out at T₂, the shaft’s work w going in, heat q going out.', 'M110 50L270 84L270 156L110 190Z', `<line x1="190" y1="4" x2="190" y2="62" class="a" marker-end="url(#t1ah)"/><text x="202" y="28" class="a lg">work w</text>${WAVE(190, 232, false)}<text x="206" y="222" class="k lg">heat q</text>`],
  turb: ['A turbine: hot gas in at T₁, out at T₂, the shaft’s work w coming out.', 'M110 84L270 50L270 190L110 156Z', `<line x1="190" y1="62" x2="190" y2="4" class="a" marker-end="url(#t1ah)"/><text x="202" y="28" class="a lg">work w</text>`],
  heat: ['A heater: air in at T₁, out at T₂, heat q going in, no work.', 'M110 70L270 70L270 170L110 170Z', `${WAVE(190, 226, true)}<text x="206" y="216" class="k lg">heat q</text>`],
  noz: ['A nozzle: air in slowly at T₁, out at T₂ and speed V, with no work and no heat.', 'M110 50L270 90L270 150L110 190Z', `<text x="284" y="152" class="lg">V</text>`] };
P.flowPic = k => { const [label, d, extra] = FLOW[k] || FLOW.comp;
  return P.svg(380, 240, label, `<path d="${d}" class="ln" style="fill:var(--stage-raise,var(--tile))"/><line x1="24" y1="120" x2="104" y2="120" class="ln" marker-end="url(#t1ah)"/><line x1="276" y1="120" x2="356" y2="120" class="ln" marker-end="url(#t1ah)"/><text x="40" y="106" class="lg">T₁</text><text x="${k === 'noz' ? 300 : 306}" y="106" class="lg">T₂</text>${extra}`); };
})();
