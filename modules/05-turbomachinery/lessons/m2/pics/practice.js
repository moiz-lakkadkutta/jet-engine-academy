/* m2 pictures · practice: a sketch of the row the problem is about, for the swirl, reaction and angle problems (skills.js sets
   `tri` on them). It shows where each number belongs and never the answer: a swirl that is asked for is drawn at a fixed
   length with a question mark, a swirl whose sign the learner supplies (size: true) is given as a size, and the angle sketches keep one fixed shape whatever the numbers are. Loaded by index.html
   only; the review page has no picture then. The runtime draws it (kit/lesson/practice.js, S.pic and P.tri). */
(function () {
'use strict';
const P = window.M2P, SK = window.JetSkills, { txt, arr, svg, f, blade, ROOT } = P;
const row = (x, y, c, a0, a1, th) => `<path d="${blade(x, y, c, a0, a1, th).d}" class="blade"/>`;
const moves = (x, y, L) => arr(x, y, x, y + L, { q: 'blade' });
/* the swirl before and after a rotor: { comp, U, V1, V2 }; null: asked for */
const swirl = t => {
  const top = Math.max(t.U, Math.abs(t.V1 ?? 0), Math.abs(t.V2 ?? 0)), k = 92 / top, y0 = 146;
  const side = (x, V, name, anchor) => { const lx = anchor === 'end' ? 452 : 8, L = V === null ? 70 : Math.sign(V) * Math.max(Math.abs(V) * k, 26);   // short ones stay readable
   
    return `${txt(lx, 28, name, 'k', { anchor })}${txt(lx, 56, V === null ? '? m/s' : V === 0 ? 'no swirl' : `${f(t.size ? Math.abs(V) : V)} m/s`, 'b', { anchor, q: V === 0 ? undefined : 'swirl' })}${V === 0 ? '' : arr(x, y0, x, y0 + L, { q: 'swirl' })}<circle cx="${x}" cy="${y0}" r="4" class="solid"/>`; };
  const say = V => V === null ? 'unknown' : V === 0 ? 'none' : `${f(Math.abs(V))} metres per second, ${V > 0 ? 'the way the blade moves' : 'against the rotation'}`;
  return svg(460, 256, `A sketch of the rotor from above. The flow goes to the right and the blade moves down the page. Swirl before the rotor: ${say(t.V1)}. Swirl after it: ${say(t.V2)}. The arrows are not to scale.`,
    `${side(70, t.V1, 'before: Vθ₁', 'start')}${side(390, t.V2, 'after: Vθ₂', 'end')}${t.comp ? row(182, 178, 84, 58, 34, 6) : row(182, 142, 84, -38, 60, 12)}${moves(230, 186, 58)}${txt(246, 232, 'U', 'b', { q: 'blade' })}`, { root: ROOT });
};
/* the two angles of one row, each from the axial direction: { comp, vane } */
const SHAPE = { rotorC: [58, 34, 6], rotorT: [-40, 60, 12], vaneC: [-48, -16, 8], vaneT: [15, -66, 12] };
const angle = t => {
  const key = (t.vane ? 'vane' : 'rotor') + (t.comp ? 'C' : 'T'), [a0, a1, th] = SHAPE[key], c = 84, L = 76, r = a => a / 57.29578, x = 184, G = t.vane ? 'α' : 'β', q = t.vane ? undefined : 'rel';
  const [ex, e0] = blade(x, 0, c, a0, a1, th).te, ix = x - 8, i0 = Math.tan(r(a0)) * 8, sx = ix - Math.cos(r(a0)) * L, s0 = i0 + Math.sin(r(a0)) * L, ox = ex + Math.cos(r(a1)) * L, o0 = e0 - Math.sin(r(a1)) * L;
  const y = 146 - (Math.min(0, s0, o0, e0) + Math.max(0, s0, o0, e0)) / 2, iy = y + i0, sy = y + s0, ey = y + e0, oy = y + o0;   // the row in the middle of the picture
  const arc = (px, py, a) => `<path d="M${(px + 34).toFixed(1)} ${py.toFixed(1)}A34 34 0 0 ${a > 0 ? 0 : 1} ${(px + 34 * Math.cos(r(a))).toFixed(1)} ${(py - 34 * Math.sin(r(a))).toFixed(1)}" class="ln2"/>`;   // from the axis to the arrow
  const lab = (px, py, a, n, anchor) => txt(px, py + (a > 0 ? -10 : 26), `${G}${n}`, 'b', { q, anchor });
  /* a compressor's vane is met at α₂; a turbine's vane sends the gas out at α₁ */
  const inA = t.vane ? (t.comp ? '₂' : '') : '₁', outA = t.vane ? (t.comp ? '' : '₁') : '₂';
  return svg(460, 256, `A sketch of the ${t.vane ? 'still vane' : 'rotor blade'} from above, not to scale. The flow goes to the right${t.vane ? '' : ' and the blade moves down the page'}. Each angle is measured from the axial direction, the dashed line. ${t.vane ? `The angle asked for is alpha ${t.comp ? '2, where the air arrives' : '1, where the gas leaves'}.` : `Beta 1 is where the flow arrives and beta 2 where it leaves, as the moving blade sees it${t.comp ? ', on the same side of the axis' : ', on opposite sides of the axis'}.`}`,
    `<path d="${a0 ? `M${sx.toFixed(1)} ${sy.toFixed(1)}h104` : ''}M${ex.toFixed(1)} ${ey.toFixed(1)}h112" class="dash"/>${row(x, y, c, a0, a1, th)}${arr(sx, sy, ix, iy, { q })}${arr(ex + 3, ey, ox, oy, { q })}
     ${inA ? arc(sx, sy, a0) + lab(sx + 70, sy, a0, inA, 'start') : ''}${outA ? arc(ex + 3, ey, a1) + lab(ex + 62, ey, a1, outA, 'start') : ''}${t.vane ? txt(8, 26, 'still vane', 'k') : `${moves(30, 110, 58)}${txt(46, 146, 'U', 'b', { q: 'blade' })}`}${txt(452, 26, 'not to scale', 'k', { anchor: 'end' })}`, { root: ROOT });
};
P.tri = t => t.kind === 'swirl' ? swirl(t) : angle(t);
['m2.psi', 'm2.react', 'm2.angles', 'm2.exam'].forEach(id => { if (SK && SK[id]) SK[id].pic = Q => P.tri(Q.tri); });
})();
