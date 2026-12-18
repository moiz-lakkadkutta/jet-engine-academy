/* m1 pictures · the opening scene (lane E). Step picture: P.hook. */
(function () {
'use strict';
const LP = window.LP, M = window.M1, T = M.T, f = LP.f, P = window.M1P = window.M1P || {};
const { ARROW, PICSTYLE } = P, MW = M.P / 1e6;
/* HOOK (owner, 2026-12-18: "the first slide lost me"): the whole engine from the side, air pouring through it. Sentence 0: the
   bypass air brightens as it passes the fan, and the power appears on it. Sentence 1: the cars pop in, one per 100 kW.
   Sentence 2: the question sits where the bypass air leaves. Engine outline drawn, not to ESN 011's scale. */
const HOOK = (o = {}) => {
  const T0 = 50, ax = 104, fx = 96, nTop = 34, cTop = 74, d = 2.6, n = Math.round(M.cars), cols = 27;
  const flow = (y0, y1, k, cls, end = 400) => `<circle r="3.5" class="${cls}"><animateMotion dur="${d}s" begin="${(-k * d / 4).toFixed(2)}s" repeatCount="indefinite" path="M-6 ${y0}L${fx - 10} ${y0}Q${fx + 30} ${y1} ${end} ${y1}"/>${cls === 'byp' ? `<animate attributeName="r" values="3;3;5.5;5.5" keyTimes="0;.24;.36;1" dur="${d}s" begin="${(-k * d / 4).toFixed(2)}s" repeatCount="indefinite"/><animate attributeName="opacity" values=".35;.35;1;1" keyTimes="0;.24;.36;1" dur="${d}s" begin="${(-k * d / 4).toFixed(2)}s" repeatCount="indefinite"/>` : ''}</circle>`;
  const byp = [0, 1, 2, 3].map(k => flow(nTop + 12, nTop + 16, k, 'byp') + flow(2 * ax - nTop - 12, 2 * ax - nTop - 16, k, 'byp') + flow(nTop + 26, nTop + 28, k + .5, 'byp') + flow(2 * ax - nTop - 26, 2 * ax - nTop - 28, k + .5, 'byp')).join('');
  const core = [0, 1, 2, 3].map(k => flow(ax - 14, ax - 14, k + .3, 'cor', 150) + flow(ax + 14, ax + 14, k + .7, 'cor', 150)).join('');
  const cars = Array.from({ length: n }, (_, i) => { const c = i % cols, r = Math.floor(i / cols); return `<use href="#hkcar" x="${(26 + c * 13).toFixed(1)}" y="${T0 + 2 * ax - nTop + 86 + r * 9}" style="--d:${c * 50 + r * 6}"/>`; }).join('');
  return `<svg viewBox="0 0 400 ${T0 + 2 * ax - nTop + 86 + Math.ceil(n / cols) * 9 + 4}" role="img" aria-label="${o.label}">${ARROW('ahH')}
  <defs><g id="hkcar"><path d="M0 6V3.6L2.2 3 4 .6h3.6L9.4 3H10v3z"/></g></defs>
  <style>.hook ${PICSTYLE.replace(/}(?=.)/g, '}.hook ')}.hook .nac{fill:none;stroke:var(--tri-2,var(--ink-2));stroke-width:7;stroke-linecap:round}.hook .core{fill:var(--tri-3,var(--ink-3));opacity:.35}.hook .blade{fill:var(--tri-3,var(--ink-3));opacity:.6;transform-origin:${fx}px ${ax}px;animation:hkspin 1s linear infinite}@keyframes hkspin{50%{transform:scaleX(.3)}}.hook .byp{fill:var(--accent)}.hook .cor{fill:var(--tri-3,var(--ink-3));opacity:.5}.hook .cars use{fill:var(--accent)}.hook .big{font:600 30px var(--f-mono,var(--f-ui))}.hook .q{font:700 54px var(--f-serif,var(--f-ui))}.hook .cars.at use{animation:hkpop .35s cubic-bezier(.3,1.6,.6,1) backwards;animation-delay:calc(var(--d) * 1ms)}@keyframes hkpop{from{opacity:0;transform:translateY(-6px)}}</style>
  <g class="hook"><text x="8" y="18" class="a" style="font-size:15px;letter-spacing:.08em">ESN 011 · TAKE-OFF</text><text x="8" y="42" class="k">Power the fan puts into the bypass air alone</text><g transform="translate(0 ${T0})">
  <path d="M30 ${nTop + 8}Q60 ${nTop - 4} 120 ${nTop}L300 ${nTop + 10}" class="nac"/><path d="M30 ${2 * ax - nTop - 8}Q60 ${2 * ax - nTop + 4} 120 ${2 * ax - nTop}L300 ${2 * ax - nTop - 10}" class="nac"/>
  <path d="M${fx + 22} ${ax}C${fx + 22} ${cTop + 8} ${fx + 50} ${cTop} ${fx + 80} ${cTop}L330 ${cTop + 6}L372 ${ax - 10}L372 ${ax + 10}L330 ${2 * ax - cTop - 6}L${fx + 80} ${2 * ax - cTop}C${fx + 50} ${2 * ax - cTop} ${fx + 22} ${2 * ax - cTop - 8} ${fx + 22} ${ax}Z" class="core"/>
  <text x="250" y="${ax + 6}" text-anchor="middle" class="k" style="stroke:none">core</text>
  ${core}${byp}
  <rect x="${fx - 7}" y="${nTop + 4}" width="14" height="${2 * (ax - nTop) - 8}" rx="6" class="blade"/><path d="M${fx - 6} ${ax - 14}Q${fx - 30} ${ax} ${fx - 6} ${ax + 14}Z" class="hub"/>
  <text x="${fx}" y="${2 * ax - nTop + 24}" text-anchor="middle" class="k">fan</text>
  <g data-at="0"><text x="392" y="${2 * ax - nTop + 24}" text-anchor="end" class="a">bypass air:</text><text x="392" y="${2 * ax - nTop + 46}" text-anchor="end" class="k">${f(M.BPR)} kg round the core for every 1 kg in it</text></g>
  <g data-at="0" data-hi="0"><text x="200" y="${nTop - 8}" text-anchor="middle" class="a big">${f(MW, 1)} MW</text></g>
  <g data-at="2"><text x="352" y="${nTop - 2}" text-anchor="middle" class="a q">?</text></g>
  </g><g data-at="1"><text x="200" y="${T0 + 2 * ax - nTop + 76}" text-anchor="middle" class="k">≈ ${f(M.cars)} car engines at full power, ${f(M.A.CAR_KW)} kW each</text></g>
  <g class="cars" data-at="1">${cars}</g>
  </g></svg>`;
};
P.hook = HOOK({ label: `ESN 011 from the side. Air pours in; the fan turns at the front. Most of the air goes around the core: the bypass air, brightening as it passes the fan. It carries ${f(MW, 1)} megawatts, the power of about ${f(M.cars)} car engines, drawn as a grid of cars. A question mark sits where the bypass air leaves: where does that power go?` });
})();
