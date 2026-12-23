/* m2 pictures · the opening and the first two numbers: P.hook (two wheels and their energy per kilogram, one scale),
   P.norm (two triangles divided by their blade speeds), P.phi, P.load (the learner's line), P.area and P.split. */
(function () {
'use strict';
const M = window.M2, P = window.M2P, { txt, arr, cue, svg, f, q1, q0 } = P, F = M.fan, H = M.hpt, KJ = v => v / 1000;

/* HOOK. The opening loop: each wheel, seen at an angle, turns, and the flow passes through its blades: outside air in the fan
   (--temp-1), gas at the turbine's inlet (--temp-5). Wheel radius, rpm and axial speed are all to scale between the two
   machines, and all four motions are slowed by one factor, SLOW (the turbine turns once in 2 s). Every loop ends where it
   began: a wheel after a whole turn, a lane of dots after one gap. Reduced motion: the same picture, still.
   The two wheels are drawn to one scale of radius and turn at one scale of speed; the two bars are to one scale of
   energy per kilogram. 0: the fan. 1: the turbine stage. 2: the turbine's bar measured in fan bars. 3: the question. */
{
  const S = 0.62, RS = 40, yb = 322, hF = KJ(F.dh) * S, hT = KJ(H.dh) * S, xF = 60, xT = 262, bw = 92;
  const SLOW = 2 * M.N2 / 60, GAP = 28, turnS = N => (SLOW * 60 / N).toFixed(3), laneS = v => (GAP * SLOW / (v * RS)).toFixed(3);   // seconds for one turn; for one gap between dots
  const wheel = (cx, cy, r, n, cls) => `<g data-obj="${cls === 'w1' ? 'fan' : 'turbine'}" transform="translate(${cx} ${cy}) scale(.5 1)"><circle r="${r.toFixed(1)}" class="ln2 rim"/><g class="${cls}">${Array.from({ length: n }, (_, i) => { const a = i * 2 * Math.PI / n, p = k => `${(r * k * Math.cos(a)).toFixed(1)} ${(r * k * Math.sin(a)).toFixed(1)}`; return `<path d="M${p(.3)}L${p(1)}" class="ln2 rim"/>`; }).join('')}</g></g>`;
  const lanes = (cx, cy, half, ys, cls) => ys.map((y, i) => `<path d="M${cx - half - (i * 11) % GAP} ${(cy + y).toFixed(1)}H${cx + half}" class="lane ${cls}"/>`).join('');
  const fade = (id, cx, half, c) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${cx - half}" x2="${cx + half}" y1="0" y2="0">${[[0, 0], [.2, 1], [.8, 1], [1, 0]].map(([o, a]) => `<stop offset="${o}" stop-color="var(--temp-${c})" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
  const segs = Array.from({ length: Math.floor(M.ratio) }, (_, i) => `<path d="M${xT} ${(yb - hF * (i + 1)).toFixed(1)}h${bw}" class="seg"/>`).join('');
  P.hook = svg(460, 372, `Two machines in ESN 011 at take-off, both turning, with the flow passing through their blades. The large, slow fan puts ${f(KJ(F.dh))} kJ into each kilogram of air at its tip. The small, fast turbine wheel takes ${f(KJ(H.dh))} kJ out of each kilogram of gas in one stage: ${f(M.ratio)} times as much.`,
    `<defs>${fade('m2air', xF + 46, 84, 1)}${fade('m2gas', xT + 46, 84, 5)}</defs><g data-at="0" class="flow">${lanes(xF + 46, 130, 84, [-34, -22, 22, 34], 'air')}</g>${cue(0, `${wheel(xF + 46, 130, F.r * RS, 18, 'w1')}<rect data-obj="fan bar" x="${xF}" y="${(yb - hF).toFixed(1)}" width="${bw}" height="${hF.toFixed(1)}" class="solid"/>${txt(xF + 46, 32, 'fan tip', 'b', { anchor: 'middle', by: 'fan' })}${txt(xF + 46, yb - hF - 14, `${f(KJ(F.dh))} kJ in`, '', { anchor: 'middle', by: 'fan bar' })}`)}
     <path data-obj="scale" d="M20 ${yb}H440" class="ln2"/>${txt(230, yb + 34, 'energy for each kilogram', 'k', { anchor: 'middle', by: 'scale' })}
     <g data-at="1" class="flow">${lanes(xT + 46, 64, 84, [-13, 13], 'gas')}</g>${cue(1, `${wheel(xT + 46, 64, M.A.HPT_R * RS, 12, 'w2')}<rect data-obj="turbine bar" x="${xT}" y="${(yb - hT).toFixed(1)}" width="${bw}" height="${hT.toFixed(1)}" class="solid"/>${txt(xT + 46, 32, 'one turbine stage', 'b', { anchor: 'middle', by: 'turbine' })}${txt(xT + 46, yb - hT - 11, `${f(KJ(H.dh))} kJ out`, '', { anchor: 'middle', by: 'turbine bar' })}`)}
     ${cue(2, `${segs}${txt(xT + bw + 12, yb - hT / 2 + 10, `${f(M.ratio)} ×`, 'big', { by: 'turbine bar' })}`)}`,
    { cls: 'hook row', css: `svg.m2.m2.hook text{font-size:25px}svg.m2.m2.hook text.big{font-size:32px}.pic:has(.hook){container:m2-hook/inline-size}@container m2-hook (max-width:280px){svg.m2.m2.hook text{font-size:28px}svg.m2.m2.hook text.big{font-size:36px}}svg.m2.m2 .seg{stroke:var(--stage,var(--surface));stroke-width:3;fill:none}.hook .rim{vector-effect:non-scaling-stroke}.hook .lane{fill:none;stroke-width:6;stroke-linecap:round;stroke-dasharray:0 ${GAP};animation:m2lane ${laneS(F.Cx)}s linear infinite}.hook .air{stroke:url(#m2air)}.hook .gas{stroke:url(#m2gas);animation-duration:${laneS(H.Cx)}s}.hook .w1{animation:m2spin ${turnS(F.N)}s linear infinite}.hook .w2{animation:m2spin ${turnS(M.N2)}s linear infinite}@keyframes m2spin{to{transform:rotate(360deg)}}@keyframes m2lane{to{stroke-dashoffset:-${GAP}px}}@media (prefers-reduced-motion:reduce){.hook .lane,.hook .w1,.hook .w2{animation:none}}` });
}

/* A velocity triangle divided by U, for a rotor with no inlet swirl, u px for one blade speed. A is the tail of the air's
   axial speed. Cx to the right; from its tip the blade speed U runs down to the axis; W₁ goes from A up to U's tail; the swirl the
   blade adds, Vθ₂, runs down beside the top of U. */
const tri = (x, y, u, m, o = {}) => { const bx = x + m.phi * u, ty = y - u;
  return `<path d="M${x - 10} ${y}H${(bx + 26).toFixed(1)}" class="ax"/>${arr(x, y, bx, ty, { q: 'rel' })}${arr(x, y, bx, y, { q: 'axial' })}${arr(bx, ty, bx, y, { q: 'blade' })}${o.noV ? '' : arr(bx + 14, ty, bx + 14, ty + m.psi * u, { q: 'swirl' })}`; };
/* NORM. 0: a fast fan and a slow test fan (a quarter of the speed), drawn to one scale of speed. 1: divide by U: the slow
   fan's triangle grows until its U is also 1. 2: the same shape. 3: what is left. */
{
  const u = 190, y = 262, xa = 50, xb = 288, bx = xa + F.phi * u, bx2 = xb + F.phi * u;
  P.norm = svg(460, 330, `Two velocity triangles: ESN 011’s fan tip with a blade speed of ${f(F.U)} m/s, and a slow test fan at ${f(F.U * M.A.RIG)} m/s. Divided by their blade speeds, both have a blade speed of 1 and the same shape.`,
    `${cue(0, `${txt(xa - 40, 30, 'our fan tip', 'b')}${txt(xb - 40, 30, 'a slow test fan', 'b')}${tri(xa, y, u, F)}<g class="rig" style="transform-origin:${xb}px ${y}px">${tri(xb, y, u, F)}</g><g class="raw"><g class="wee">${tri(xb, y, u * M.A.RIG, F).replaceAll('url(#m2ah)', 'url(#m2ahw)')}</g>${txt(bx + 28, y - 60, `U ${f(F.U)}`, '', { q: 'blade' })}${txt(xb + F.phi * u * M.A.RIG + 30, y - 16, `U ${f(F.U * M.A.RIG)}`, '', { q: 'blade' })}${txt(xa - 40, y + 44, 'speeds in m/s', 'k')}</g>`)}
     ${cue(1, `${txt(bx + 28, y - 60, 'U = 1', 'b', { q: 'blade' })}<g class="late">${txt(bx2 + 28, y - 60, 'U = 1', 'b', { q: 'blade' })}</g>`)}
     ${cue(2, `<g class="same">${txt(230, y + 60, 'the same shape', 'b', { anchor: 'middle' })}</g>`)}
     ${cue(3, `${txt(bx + 32, y - 150, 'swirl', '', { q: 'swirl' })}${txt(xa + 4, y + 44, 'axial', '', { q: 'axial' })}`)}`,
    { cls: 'fr', css: `svg.m2.m2 .wee line{stroke-width:2}.rig{visibility:hidden;transform:scale(${M.A.RIG});transition:transform 1.4s cubic-bezier(.65,0,.35,1)}svg.m2.m2 .rig line{stroke-width:8;transition:stroke-width 1.4s cubic-bezier(.65,0,.35,1)}svg.m2.m2:has([data-at="1"].at) .rig line{stroke-width:3}svg:has([data-at="1"].at) .rig{visibility:visible;transform:none}svg:has([data-at="1"].at) .raw,svg:has([data-at="3"].at) .same{display:none}svg:has([data-at="1"].at) .late{animation:m2late 1.4s step-end}@keyframes m2late{from{opacity:0}to{opacity:1}}@media (prefers-reduced-motion:reduce){.rig,svg.m2.m2 .rig line{transition:none}svg:has([data-at="1"].at) .late{animation:none}}` });
}

/* PHI. Two triangles with U = 1: the axial speed is the flow coefficient. 0: the definition. 1: what it says: the slant.
   2: the fan tip. 3: the turbine stage. */
{
  const u = 170, y = 232, xa = 50, xb = 280, one = (x, m, lab) => { const bx = x + m.phi * u; return `${arr(x, y, bx, y - u, { q: 'rel' })}${arr(x, y, bx, y, { q: 'axial' })}${arr(bx, y - u, bx, y, { q: 'blade' })}${txt(bx + 12, y - 74, 'U = 1', '', { q: 'blade' })}${txt(x - 34, 34, lab, 'b')}`; };
  P.phi = svg(460, 310, `Two velocity triangles with the blade speed set to 1: the air going into the fan rotor at its tip, and the gas coming out of the turbine rotor. The axial speed is then the flow coefficient φ: ${f(F.phi, 2)} at the fan tip and ${f(H.phi, 2)} in the turbine stage.`,
    `${cue(0, one(xa, F, 'fan tip: in') + one(xb, H, 'turbine: out') + txt(xb + H.phi * u / 2 - 14, y - u / 2, 'W', '', { q: 'rel', anchor: 'end' }), 1)}${cue(2, txt(xa - 10, y + 46, `φ = ${f(F.phi, 2)}`, 'b', { q: 'axial' }))}${cue(3, txt(xb - 10, y + 46, `φ = ${f(H.phi, 2)}`, 'b', { q: 'axial' }))}`);
}

/* LOAD, for the learner's line. 0: a rotor row moving down at U. 1: the swirl before and after it: the change is the work.
   After the answer: ψ. */
{
  const row = [70, 138, 206].map(y => `<path d="${P.blade(196, y, 60, 48, 20, 7).d}" class="blade"/>`).join('');
  P.load = svg(524, 300, 'A row of rotor blades moving down the page at the blade speed U. The air arrives with swirl Vθ₁ and leaves with more swirl, Vθ₂. The loading ψ is the unknown.',
    `${cue(0, `${row}${arr(226, 216, 226, 280, { q: 'blade' })}${txt(208, 266, 'U', 'b', { q: 'blade', anchor: 'end' })}`)}
     ${cue(1, `${arr(110, 96, 110, 130, { q: 'swirl' })}${txt(60, 80, 'Vθ₁ in', '', { q: 'swirl' })}${arr(330, 60, 330, 166, { q: 'swirl' })}${txt(344, 120, 'Vθ₂ out', '', { q: 'swirl' })}${arr(40, 170, 130, 170, { q: 'axial' })}${txt(40, 210, 'flow', '', { q: 'axial' })}`)}
     ${q0(txt(344, 268, 'ψ = ?', 'b'))}${q1(txt(248, 268, 'ψ = (Vθ₂ − Vθ₁)/U', 'b'))}`,
    { done: 'A row of rotor blades moving at the blade speed U. The loading is the change in swirl divided by the blade speed: ψ = (Vθ₂ − Vθ₁)/U.', cls: 'fr ans' });
}

/* The answer's bar comes in without the swell: caught while it is larger, it makes the shell move the label under it for good. */
/* AREA. Work = U² × ψ, so each machine is a rectangle: U² wide, ψ high, and its area is the work per kilogram, all to
   scale. P.area asks for the turbine's height; P.split measures the two sides: wider, and taller. */
{
  const WK = 92 / (F.U * F.U), HK = 150, yb = 292, xF = 50, xT = 220, wF = F.U ** 2 * WK, wT = H.U ** 2 * WK, hF = F.psi * HK, hT = H.psi * HK;
  const box = (x, w, h, cls) => `<rect x="${x}" y="${(yb - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" class="${cls}"/>`;
  const base = `<path d="M30 ${yb}H440" class="ln2"/>${txt(xF + wF / 2, yb + 28, 'fan tip', '', { anchor: 'middle' })}${txt(xT + wT / 2, yb + 28, 'turbine stage', '', { anchor: 'middle' })}`, rule = txt(230, yb + 70, 'width U², height ψ, area = work', 'k', { anchor: 'middle' });
  P.area = svg(460, 374, `Two rectangles, each as wide as U squared and as high as the loading ψ, so the area is the work per kilogram. The fan tip’s is ${f(F.psi, 2)} high. The turbine stage’s height is the unknown.`,
    `${base}${rule}${cue(0, `${box(xF, wF, hF, 'soft')}${txt(xF + wF / 2, yb - hF - 12, `ψ ${f(F.psi, 2)}`, '', { anchor: 'middle' })}`)}
     ${cue(1, `${q0(`<path d="M${xT} ${yb}V74M${(xT + wT).toFixed(1)} ${yb}V74" class="dash"/>${txt(xT + wT / 2, 160, 'ψ = ?', 'b', { anchor: 'middle' })}`)}${q1(`${box(xT, wT, hT, 'soft')}${txt(xT + wT / 2, yb - hT - 16, `ψ ${f(H.psi, 2)}`, 'b', { anchor: 'middle' })}`).replace('class="', 'class="still ')}`)}`,
    { done: `Two rectangles, each as wide as U squared and as high as the loading. The fan tip’s loading is ${f(F.psi, 2)}, the turbine stage’s ${f(H.psi, 2)}.`, cls: 'ans' });
  P.split = svg(460, 334, `The same two rectangles. The turbine stage’s is ${f(M.ratU2, 1)} times as wide, because its width is U² and its blade is ${f(H.U / F.U, 2)} times as fast, and ${f(M.ratPsi)} times as high, because it is loaded harder. Together: ${f(M.ratio)} times the work.`,
    `${base}${box(xF, wF, hF, 'soft')}${txt(xF + wF / 2, yb - hF - 12, `ψ ${f(F.psi, 2)}`, '', { anchor: 'middle' })}${box(xT, wT, hT, 'soft')}<rect x="${xT}" y="${(yb - hF).toFixed(1)}" width="${wF.toFixed(1)}" height="${hF.toFixed(1)}" class="solid" opacity=".55"/>
     ${cue(1, `<path d="M${xT} ${(yb - hT - 12).toFixed(1)}h${wT.toFixed(1)}m0 -7v14M${xT} ${(yb - hT - 19).toFixed(1)}v14" class="ln"/>${txt(xT + wT / 2, yb - hT - 32, `U²: ${f(M.ratU2, 1)} ×`, '', { anchor: 'middle' })}`)}
     ${cue(2, `<path d="M${(xT + wT + 14).toFixed(1)} ${yb}V${(yb - hT).toFixed(1)}m-7 0h14M${(xT + wT + 7).toFixed(1)} ${yb}h14" class="ln"/>${txt(xT + wT + 26, yb - hT / 2 - 10, 'height ψ:', '')}${txt(xT + wT + 26, yb - hT / 2 + 24, `${f(M.ratPsi)} ×`, 'big')}`)}`, { cls: 'row' });
}
})();
