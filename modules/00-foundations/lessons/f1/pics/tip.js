/* f1 pictures · chapters 2 and 3: the tip's lap, the balance that turns a formula round, the units check, the right
   triangle at ESN 011's fan tip, and why the blade twists. Every number from calc (window.F1). The triangle is drawn to
   scale in m1's convention (axial to the right, the blade moving down the page, the air as the blade sees it slanting up),
   so the learner meets the same picture again in m1. */
(function () {
'use strict';
const F = window.F1, P = window.F1P, { T, G, chain, svg, f } = P;
const W = 460, H = 260;

/* step 8 · one lap is πD. 0: the fan and its diameter. 1: the tip runs round, one lap = πD. 2: N/60 laps each second.
   3: v = πDN/60, ESN 011's tip speed. The tip dot runs round for ever (a loop the player pauses). */
const cx = 120, cy = 116, r = 98;
const disc = (cx, cy, r, w = 5) => `<circle cx="${cx}" cy="${cy}" r="${r}" class="ln"/><circle cx="${cx}" cy="${cy}" r="${r * F.HT}" class="box"/>${[...Array(F.blades)].map((_, i) => { const a = i * 2 * Math.PI / F.blades; return `<line x1="${(cx + r * F.HT * Math.cos(a)).toFixed(1)}" y1="${(cy + r * F.HT * Math.sin(a)).toFixed(1)}" x2="${(cx + (r - 4) * Math.cos(a + .3)).toFixed(1)}" y2="${(cy + (r - 4) * Math.sin(a + .3)).toFixed(1)}" class="ln" style="stroke-width:${w};stroke-linecap:round;stroke:var(--fun-fan,var(--tri-1,var(--ink)))"/>`; }).join('')}<circle cx="${cx}" cy="${cy}" r="${r * F.HT * 0.6}" fill="var(--ink-2)" opacity=".5"/>`;   // the fan from the front
P.fan = svg(W, H, `ESN 011's fan, ${f(F.D, 2)} m across. One lap of the tip is π × D = ${f(F.lap, 2)} m; at ${f(F.N1)} rpm that is ${f(F.nps, 1)} laps each second.`,
  `<style>.spin{animation:f1spin 2.4s linear infinite;transform-origin:${cx}px ${cy}px;transform-box:view-box}@keyframes f1spin{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.spin{animation:none}}</style>`
  + G(`${disc(cx, cy, r)}
    <line x1="${cx - r}" y1="${cy + r + 14}" x2="${cx + r}" y2="${cy + r + 14}" class="ln" marker-end="url(#f1ah)" marker-start="url(#f1ah)"/>${T(cx, cy + r + 40, `D ${f(F.D, 2)} m`, "k sm", "middle")}`, 0)
  + G(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--tri-1,var(--ink))" stroke-width="3"/><g class="spin"><circle cx="${cx + r}" cy="${cy}" r="7" fill="var(--q-blade)"/></g>${T(256, 50, 'one lap = πD', 'n')}${T(256, 76, `= ${f(F.lap, 2)} m`, 'a')}`, 1, 1)
  + G(`${T(256, 120, `${f(F.N1)} laps a minute`, 'n sm')}${T(256, 144, `÷ ${F.A.S_PER_MIN} s/min = ${f(F.nps, 1)} a second`, 'n sm')}${T(256, 168, `flight deck: N1 ≈ ${f(F.N1pct)} %`, 'k sm')}`, 2)
  + G(`${T(256, 196, 'v = πD × N ÷ 60', 'n')}${T(256, 224, `= ${f(F.U, 1)} m/s`, 'a big')}`, 3));

/* step 9 · how to turn a formula round, on a shorter one: x = 3N ÷ 5. 0: ESN 011's fan. 1: how fast may it turn? 2: the short formula as
   a balance. 3: × 5 on both sides. 4: ÷ 3 on both sides. */
const pan = (x, s) => `<line x1="${x}" y1="120" x2="${x}" y2="96" class="ln"/><rect x="${x - 70}" y="56" width="140" height="40" rx="6" class="box"/>${T(x, 83, s, 'ser', 'middle')}`;
const beam = r => `<path d="M230 120L214 150L246 150Z" class="box"/><line x1="60" y1="120" x2="400" y2="120" class="ln" stroke-width="4"/>${pan(r ? 110 : 90, r ? 'v' : 'x')}${pan(r ? 350 : 370, r || '3N ÷ 5')}`;
const both = (y, s) => T(90, y, s, 'a', 'middle') + T(370, y, s, 'a', 'middle');
P.rearr = svg(W, H, 'ESN 011’s fan: how fast may it turn? A shorter formula shows the way: x on one pan, 3N ÷ 5 on the other, level. First times 5 on both sides, then divided by 3 on both sides, and N stands alone.',
  G(disc(230, 60, 46, 3), 0) + G(T(230, 182, 'how fast may it turn: N = ?', 'n', 'middle'), 1) + G(beam(''), 2)
  + G(both(216, '1st: × 5') + T(230, 216, 'both sides', 'k sm', 'middle'), 3) + G(both(246, '2nd: ÷ 3') + T(230, 246, 'N is alone', 'k sm', 'middle'), 4));

/* step 10 · the same balance as the learner's own turn: the two undo steps show only once N is written. */
P.rearr2 = svg(W, H, 'The balance again: v on one pan, πDN ÷ 60 on the other. Undo what was done to N, in reverse order, on both sides.',
  `${beam('πDN ÷ 60')}${T(230, 36, 'get N on its own', 'k sm', 'middle')}`
  + `<g class="unrev">${T(230, 218, 'undo, last done first: ?', 'a', 'middle')}</g><g class="rev">${T(110, 218, '1st: × 60', 'a', 'middle')}${T(350, 218, '1st: × 60', 'a', 'middle')}${T(110, 246, '2nd: ÷ πD', 'a', 'middle')}${T(350, 246, '2nd: ÷ πD', 'a', 'middle')}</g>`);

/* step 11 · the units check of N = 60v/(πD). 1: each symbol's unit. 2: s and m cancel, per minute is left.
   3: ESN 011's tip at take-off. 4: against the speed of sound in the still air outside. */
const sx = v => 30 + 380 * v / 450;
P.units = svg(W, H, `Units of 60v ÷ (πD): seconds per minute × metres per second ÷ metres leaves per minute. ESN 011 at ${f(F.N1)} rpm: tip ${f(F.U, 1)} m/s, faster than sound outside, ${f(F.a0, 1)} m/s.`,
  G(T(20, 26, 'the same formula, in units:', 'k sm'), 0)
  + G(chain(20, 76, [{ t: ['60', 's'], b: ['1', 'min'], cut: { t: 2 } }, '×', { t: ['v', 'm'], b: ['1', 's'], cut: { t: 2, b: 2 } }, '÷', { n: 'πD', u: 'm', cut: 2 }, '=']).h, 1)
  + G(T(chain(20, 76, [{ t: ['60', 's'], b: ['1', 'min'] }, '×', { t: ['v', 'm'], b: ['1', 's'] }, '÷', { n: 'πD', u: 'm' }, '=']).x + 4, 82, 'per minute', 'u'), 2)
  + G(`<rect x="30" y="150" width="${sx(F.U) - 30}" height="22" rx="4" fill="var(--q-blade)"/>${T(30, 136, `ESN 011's tip at ${f(F.N1)} rpm: ${f(F.U, 1)} m/s`, 'n sm')}`, 3)
  + G(`<line x1="${sx(F.a0)}" y1="146" x2="${sx(F.a0)}" y2="196" class="need"/>${T(30, 222, `sound in the still air outside: ${f(F.a0, 1)} m/s`, 'k sm')}`, 4));

/* steps 12 and 13 · the right triangle at the tip, to scale (m1's scale, 230 px for 470 m/s).
   o.at / o.hi: sentence cues for U, Cx, W, the angle, the names opposite/adjacent and the m1 note. */
const tri = o => {
  const s = 230 / 470, ox = 70, oy = 236, X = v => ox + v * s, Y = v => oy - v * s, c = X(F.Cx), u = Y(F.U);
  const at = o.at || {}, hi = o.hi || {}, a = F.b1 * Math.PI / 180, ar = 40;
  return svg(W, H, `Right triangle at ESN 011's fan tip, to scale: axial speed Cx ${f(F.Cx, 1)} m/s along the axis, blade speed U ${f(F.U, 1)} m/s across it, the air as the blade sees it, W₁, the long side, at angle β from the axis${o.ans ? `, ${f(F.b1, 1)}°` : ''}.`,
    `<line x1="${ox - 40}" y1="${oy}" x2="${W - 10}" y2="${oy}" class="ax"/>${T(ox - 50, oy + 22, 'axis →', 'k sm')}`
    + G(`<g data-q="blade"><line x1="${c}" y1="${u}" x2="${c}" y2="${oy}" marker-end="url(#f1ah)"/>${T(c + 10, u + 40, `U ${f(F.U, 1)} m/s`)}${T(c + 10, u + 62, '↓ blade moves', 'sm')}</g>`, at.U, hi.U)
    + G(`<g data-q="axial"><line x1="${ox}" y1="${oy}" x2="${c}" y2="${oy}" marker-end="url(#f1ah)"/>${T(ox + 4, oy + 44, `Cx ${f(F.Cx, 1)} m/s`)}</g>`, at.Cx, hi.Cx)
    + G(`<g data-q="rel"><line x1="${ox}" y1="${oy}" x2="${c}" y2="${u}" marker-end="url(#f1ah)"/>${T(ox - 64, u + 60, 'W₁')}${T(ox - 64, u + 84, `${f(F.W1, 1)} m/s`, 'sm')}</g><path d="M${ox + ar} ${oy}A${ar} ${ar} 0 0 0 ${(ox + ar * Math.cos(a)).toFixed(1)} ${(oy - ar * Math.sin(a)).toFixed(1)}" class="ln" style="stroke:var(--tri-1,var(--ink));stroke-width:2.5"/>${o.tan != null ? `<g class="unrev">${T(ox + 46, oy - 58, 'β = ?', 'a')}</g><g class="rev">${T(ox + 46, oy - 58, 'β', 'a')}</g>` : T(ox + 46, oy - 58, 'β = ?', 'a')}`, at.W, hi.W)
    + (o.names ? G(`${T(c + 10, u + 92, 'opposite β', 'k sm')}${T(ox + 92, oy + 22, 'adjacent', 'k sm')}`, o.names) : '')
    + (o.m1 != null ? G(`${T(290, 150, 'full velocity triangles,', 'k sm')}${T(290, 172, 'in and out of the blade:', 'k sm')}${T(290, 194, 'unit m1', 'n')}`, o.m1) : '')
    + (o.tan != null ? G(`<g class="rev q1">${T(316, 118, `β = ${f(F.b1, 1)}°`, 'a')}</g>${T(300, 146, 'tan β = U ÷ Cx', 'n')}<g class="rev">${T(300, 172, `= ${f(F.ratio, 3)}`, 'n')}</g>${T(300, 196, 'm/s ÷ m/s:', 'k sm')}${T(300, 218, 'no unit', 'k sm')}`, o.tan) : ''));
};
P.tri = tri({ at: { U: 0, Cx: 1, W: 2 }, m1: 3 });
P.tri2 = tri({ hi: { U: 1, Cx: 1 }, names: 1, tan: 3 });

/* step 14 · why the blade twists: the same axial speed meets a slower blade near the hub. 0: hub and tip triangles,
   their angles. 1: the blade's sections from hub to tip, each set at its own angle. */
const s2 = 150 / 470, mini = (x0, Ub, b, lab, k) => { const c = x0 + F.Cx * s2, oy = 230, u = oy - Ub * s2, a = b * Math.PI / 180;
  return `<line x1="${x0}" y1="${oy}" x2="${c}" y2="${oy}" stroke="var(--q-axial)" stroke-width="3" marker-end="url(#f1ah)"/><line x1="${c}" y1="${u}" x2="${c}" y2="${oy}" stroke="var(--q-blade)" stroke-width="3" marker-end="url(#f1ah)"/><line x1="${x0}" y1="${oy}" x2="${c}" y2="${u}" stroke="var(--q-rel)" stroke-width="3" marker-end="url(#f1ah)"/><path d="M${x0 + 28} ${oy}A28 28 0 0 0 ${(x0 + 28 * Math.cos(a)).toFixed(1)} ${(oy - 28 * Math.sin(a)).toFixed(1)}" class="ln"/>${T(x0, 256, `${lab} ${f(b, 1)}°`, 'n')}`; };
const slices = [0, 0.25, 0.5, 0.75, 1].map(t => { const rr = F.rh + t * (F.rt - F.rh), b = Math.atan(F.Cx === 0 ? 0 : (F.U * rr / F.rt) / F.Cx), y = 214 - t * 166, L = 30;   // the angles are drawn true: test/pics.mjs
  return `<line x1="${(390 - L * Math.cos(b)).toFixed(1)}" y1="${(y + L * Math.sin(b)).toFixed(1)}" x2="${(390 + L * Math.cos(b)).toFixed(1)}" y2="${(y - L * Math.sin(b)).toFixed(1)}" stroke="var(--fun-fan,var(--tri-1,var(--ink)))" stroke-width="5" stroke-linecap="round"/>`; }).join('');
P.end = svg(W, H, `Near the hub the blade moves at ${f(F.Uh, 1)} m/s and meets the air at ${f(F.bh, 1)}°; at the tip, ${f(F.b1, 1)}°. So the blade's sections twist from hub to tip.`,
  G(`${mini(20, F.Uh, F.bh, 'hub', 'h')}${mini(140, F.U, F.b1, 'tip', 't')}`, 0)
  + G(`<line x1="390" y1="236" x2="390" y2="30" class="ax"/>${slices}${T(296, 250, 'hub', 'n')}${T(296, 30, 'tip', 'n')}${T(278, 140, 'twist', 'a')}`, 1)
  + G(T(20, 22, 'same axial speed', 'n'), 0));
})();
