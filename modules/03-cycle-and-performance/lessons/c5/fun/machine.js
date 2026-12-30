/* c5 · the engine of 1903, seen from the side, for the opening (open.js) and the missions (missions.js): six compressor wheels one behind the other, a fire,
   a turbine wheel, one shaft, on a bench. From the sources: six wheels, one after the other, and a turbine on the same shaft. Ours: every shape and place. The
   sources disagree about the turbine, so it is a plain wheel. 480 x 248; each part is one path, so that it can be an outline or metal. */
(function () {
'use strict';
const Y = 128, wheel = (x, r) => `M${x} ${Y - 11}Q${x + 13} ${Y - 14} ${x + 15} ${Y - r}H${x + 20}V${Y + r}H${x + 15}Q${x + 13} ${Y + 14} ${x} ${Y + 11}Z`;
const X = [74, 100, 126, 152, 178, 204], R = [46, 43, 40, 37, 34, 31];
window.C5Machine = { Y, X, R, wheel, wheels: X.map((x, i) => wheel(x, R[i])),
  shaft: `M52 ${Y - 5}H424V${Y + 5}H52Z`, bench: 'M24 196H456V208H24ZM48 208H62V240H48ZM418 208H432V240H418ZM52 146H70V196H52ZM238 146H256V196H238ZM404 146H422V196H404Z',
  casing: `M66 ${Y - 54}L230 ${Y - 38}V${Y - 28}L66 ${Y - 45}ZM66 ${Y + 54}L230 ${Y + 38}V${Y + 28}L66 ${Y + 45}Z`,
  can: 'M258 28H330Q344 28 344 44V60Q344 76 330 76H258Q244 76 244 60V44Q244 28 258 28Z', pipes: 'M230 92V66Q230 52 244 52M344 52Q364 52 364 66V82',
  flame: 'M262 52Q276 36 296 43Q316 36 334 52Q316 67 296 61Q276 67 262 52Z',
  turbine: `M352 ${Y - 40}H362Q366 ${Y - 14} 372 ${Y - 11}V${Y + 11}Q366 ${Y + 14} 362 ${Y + 40}H352Q356 ${Y} 352 ${Y - 40}Z`, exhaust: `M376 ${Y - 26}H440M376 ${Y + 26}H440`,
  meters: ['M56 62V94', 'M214 40V80'], hose: 'M222 164V176Q222 226 268 226H392', nozzle: 'M392 220H414L426 223V229L414 232H392Z' };
})();
