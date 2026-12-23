/* m2 · one thing the shared formula box does not read yet (KCR.md, m2-KCR-24; delete this file then): Vθ typed as vt1, vt2, VT1
   or VT2. The player reads Vt1 and Vθ₁, and every other symbol in either case. Loaded after player.js, by watch.html and
   index.html. */
(function () {
'use strict';
const LP = window.LP, match = LP.formulaMatch;
LP.formulaMatch = (src, expr, vars) => match(String(src).replace(/(?<![A-Za-z])v_?t_?(?=[\d₀-₉])/gi, 'Vθ'), expr, vars);
})();
