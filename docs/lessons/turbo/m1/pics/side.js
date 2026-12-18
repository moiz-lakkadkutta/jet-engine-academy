/* m1 pictures · fan from the side (lane B). Step pictures: P.torque, P.noSwirl. */
(function () {
'use strict';
const LP = window.LP, M = window.M1, T = M.T, f = LP.f, P = window.M1P = window.M1P || {};
const { ARROW, PICSTYLE } = P;
const SIDE = (o = {}) => {
  const tipY = 52, hubY = 196, bx = 190, ys = [80, 124, 168], d = 2.4;
  const pathFor = y => `M14 ${y}L${bx - 14} ${y}` + Array.from({ length: 7 }, (_, j) => `Q${bx + 12 + j * 26} ${y + (j % 2 ? 16 : -16)} ${bx + 25 + j * 26} ${y}`).join('');
  const dots = ys.map(y => [0, 1, 2].map(k => `<circle r="4" class="air"><animateMotion dur="${d}s" begin="${(-k * d / 3 - y / 100).toFixed(2)}s" repeatCount="indefinite" path="${pathFor(y)}"/></circle>`).join('')).join('');
  const C = (cue, h) => cue == null ? h : `<g${cue.at == null ? '' : ` data-at="${cue.at}"`}${cue.hi == null ? '' : ` data-hi="${cue.hi}"`}>${h}</g>`;
  return `<svg viewBox="0 0 380 262" role="img" aria-label="${o.label}">${ARROW('ahS')}
  <style>.side ${PICSTYLE.replace(/}(?=.)/g, '}.side ')}.side .blade{fill:var(--tri-3,var(--ink-3));opacity:.55}.side .spin{transform-origin:${bx}px 124px;animation:sidespin 1.2s linear infinite}@keyframes sidespin{50%{transform:scaleX(.35)}}</style>
  <g class="side"><text x="190" y="18" text-anchor="middle" class="k">The same fan, from the side</text>
  <line x1="6" y1="${tipY}" x2="374" y2="${tipY}" class="case"/><line x1="6" y1="${hubY}" x2="374" y2="${hubY}" class="case"/><line x1="6" y1="${hubY + 34}" x2="374" y2="${hubY + 34}" class="ax"/><text x="8" y="${hubY + 28}" class="k">axis</text>
  <g class="spin"><rect x="${bx - 9}" y="${tipY + 3}" width="18" height="${hubY - tipY - 6}" rx="6" class="blade"/></g><text x="${bx}" y="${hubY + 22}" text-anchor="middle" class="k">fan</text>
  ${dots}
  ${C(o.inCue, `<text x="12" y="${tipY - 10}" class="k">${o.inText}</text>`)}${C(o.outCue, `<text x="372" y="${tipY - 10}" text-anchor="end" class="a">${o.outText}</text>`)}
  ${o.sameR ? C(o.sameR, `<line x1="14" y1="${tipY + 8}" x2="366" y2="${tipY + 8}" class="a" stroke-width="2" stroke-dasharray="6 5"/><text x="300" y="${tipY + 26}" text-anchor="middle" class="a">tip: r₁ = r₂</text>`) : ''}
  ${o.torque ? C(o.torque, `<path d="M${bx + 26} ${hubY - 30}A30 74 0 0 0 ${bx + 26} ${tipY + 34}" class="a" stroke-width="3" marker-end="url(#ahS)"/><text x="${bx + 40}" y="${hubY - 44}" class="a">${o.torqueText}</text>`) : ''}
  </g></svg>`;
};
P.torque = SIDE({ torque: { at: 0 }, torqueText: 'torque on the air', inCue: { at: 1 }, inText: 'spin in: r₁Vθ₁', outCue: { at: 1, hi: 2 }, outText: 'spin out: r₂Vθ₂',
    label: 'The fan seen from the side. Air flows in, passes the blades and leaves swirling round the axis. The blades push it round: that push is the torque on the air. Spin per kilogram in: r1 times V theta 1. Spin out: r2 times V theta 2.' });
P.noSwirl = SIDE({ inCue: { hi: 0 }, inText: 'no swirl in: Vθ₁ = 0', sameR: { at: 1 }, outCue: { at: 2 }, outText: 'swirl out: Vθ₂',
    label: 'The fan from the side. The air arrives straight, with no swirl. At the tip it enters and leaves at the same radius. It leaves swirling.' });
})();
