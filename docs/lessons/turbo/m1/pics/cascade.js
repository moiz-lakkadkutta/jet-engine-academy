/* m1 pictures · velocity triangles, later the unrolled blade row (lane C). Step pictures: P.triIn, P.triWt, P.triOut. */
(function () {
'use strict';
const LP = window.LP, M = window.M1, T = M.T, f = LP.f, P = window.M1P = window.M1P || {};
/* voice-synced triangles (player cuePic): the part appears, or blinks, when its sentence starts */
const TRI_IN = M.svg(T, { at: { U: 0, Cx: 1, W1: 2 } });
const TRI_WT = M.svg(T, { out: true, hideB2: true, noV2: true, wt: true, at: { Vt: 1, W2: 1, Wt: 1 }, hi: { U: 0 } });
const TRI_OUT = M.svg(T, { out: true, at: { V2: 4 }, hi: { W1: 1, W2: 1 } });
P.triIn = TRI_IN; P.triWt = TRI_WT; P.triOut = TRI_OUT;
})();
