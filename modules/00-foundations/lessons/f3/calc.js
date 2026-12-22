/* f3 · the numbers. SKELETON (tools/new-unit.mjs, 2026-12-22): replace the placeholder quantity with the unit's own.
   Every number the unit shows is computed here from JetRef (kit/reference/) or a declared assumption (plan v2 rule 10).
   Used by lesson.js (Watch), pics/ and index.html (Do). */
(function () {
'use strict';
const LP = window.LP, R = LP.ref;
const A_ = {                         // declared assumptions (plan v2 rule 10)
  MIN: 60                            // placeholder: seconds in one minute
};
const W = R('esn011.takeoff.W2');    // placeholder input: ESN 011's take-off mass flow, kg/s (JetRef)
const perMin = W * A_.MIN;           // placeholder result: kilograms of air in one minute
window.F3 = { A: A_, W, perMin };
})();
