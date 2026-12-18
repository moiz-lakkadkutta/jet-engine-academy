/* m1 pictures · fan from the front (lane B). The step pictures built from it: P.front, P.spin, P.power, P.tip, P.slow. */
(function () {
'use strict';
const LP = window.LP, M = window.M1, T = M.T, f = LP.f, P = window.M1P = window.M1P || {};
const { ARROW, PICSTYLE } = P;
/* Engine pictures (owner, 2026-12-18: tie every idea to the engine, animate torque and power too).
   FAN: ESN 011's fan from the front, turning. SIDE: the same fan from the side, air flowing through it.
   Hub-to-tip ratio from calc.js; the blade count is drawn, not ESN 011's. Parts marked data-at / data-hi build with the
   narration (player cuePic). */
const FAN = (o = {}) => {
  const cx = 130, cy = 148, R = 112, rh = R * M.rh / M.rt, nB = 18, P = (r, a) => [cx + r * Math.cos(a), cy - r * Math.sin(a)], S = (r, a) => P(r, a).map(v => v.toFixed(1)).join(' ');
  const blades = Array.from({ length: nB }, (_, i) => { const a = i * 2 * Math.PI / nB; return `<path d="M${S(rh, a)}Q${S((rh + R) / 2, a + 0.10)} ${S(R - 4, a + 0.26)}"/>`; }).join('');
  const air = [[62, 0.6], [62, 2.7], [62, 4.8], [92, 1.4], [92, 3.5], [92, 5.6], [102, 0.2], [102, 2.3], [102, 4.4]].map(([r, a]) => `<circle cx="${P(r, a)[0].toFixed(1)}" cy="${P(r, a)[1].toFixed(1)}" r="4" class="air"/>`).join('');
  const turn = o.slow ? 4.8 : 1.6, px = cx + 86, tip = P(R - 4, 0.26);
  const om = `<path d="M${S(rh + 14, -0.5)}A${(rh + 14).toFixed(1)} ${(rh + 14).toFixed(1)} 0 0 0 ${S(rh + 14, 1.3)}" class="a" stroke-width="3" marker-end="url(#ahF)"/>`;
  return `<svg viewBox="0 0 360 275" role="img" aria-label="${o.label}">${ARROW('ahF')}
  <style>.fan ${PICSTYLE.replace(/}(?=.)/g, '}.fan ')}.fan .bl path{fill:none;stroke:var(--tri-3,var(--ink-3));stroke-width:8;stroke-linecap:round;opacity:.5}.fan .bl,.fan .orb{transform-origin:${cx}px ${cy}px;animation:fanturn ${turn}s linear infinite}.fan .orb{animation-duration:6s}@keyframes fanturn{to{transform:rotate(-360deg)}}</style>
  <g class="fan"><text x="${cx}" y="18" text-anchor="middle" class="k">${o.title || 'ESN 011’s fan, from the front'}</text>
  <circle cx="${cx}" cy="${cy}" r="${R + 4}" class="case"/><g class="bl">${blades}${o.tip ? `<g${o.tip.at == null ? '' : ` data-at="${o.tip.at}"`}><line x1="${cx}" y1="${cy}" x2="${tip[0].toFixed(1)}" y2="${tip[1].toFixed(1)}" class="k" stroke-width="2.5"/><circle cx="${tip[0].toFixed(1)}" cy="${tip[1].toFixed(1)}" r="7" class="a"/><line x1="${tip[0].toFixed(1)}" y1="${tip[1].toFixed(1)}" x2="${(tip[0] - 70 * Math.sin(0.26)).toFixed(1)}" y2="${(tip[1] - 70 * Math.cos(0.26)).toFixed(1)}" class="a" stroke-width="3" marker-end="url(#ahF)"/></g>` : ''}</g>
  <circle cx="${cx}" cy="${cy}" r="${rh.toFixed(1)}" class="hub"/><text x="${cx}" y="${cy + 5}" text-anchor="middle" class="k" style="stroke:none">axis</text>
  ${o.air ? `<g data-at="${o.air.at}"><g class="orb">${air}</g></g>` : ''}
  ${o.omega ? `<g${o.omega.at == null ? '' : ` data-at="${o.omega.at}"`}${o.omega.hi == null ? '' : ` data-hi="${o.omega.hi}"`}>${om}<text x="${cx + rh + 6}" y="${cy - rh - 10}" class="a">ω</text></g>` : ''}
  ${o.parcel ? `<g data-at="${o.parcel.r}"><line x1="${cx}" y1="${cy}" x2="${px}" y2="${cy}" class="k" stroke-width="2.5"/><text x="${cx + 52}" y="${cy + 20}" class="k">r</text></g>
  <g data-at="${o.parcel.at}" data-hi="${o.parcel.r}"><circle cx="${px}" cy="${cy}" r="9" class="a"/><line x1="${px}" y1="${cy}" x2="${px}" y2="${cy - 78}" class="a" stroke-width="3" marker-end="url(#ahF)"/><text x="${px + 10}" y="${cy - 60}" class="a">Vθ, the swirl</text>
  <text x="${px + 14}" y="${cy + 6}" class="k">a parcel of air</text><text x="${px + 14}" y="${cy + 26}" class="k">leaving the fan</text></g>` : ''}
  ${(o.notes || []).map(([at, y, t, c]) => `<text x="252" y="${y}" class="${c || 'k'}"${at == null ? '' : ` data-at="${at}"`}>${t}</text>`).join('')}</g></svg>`;
};
const SPIN = FAN({ air: { at: 1 }, parcel: { at: 1, r: 2 }, label: 'ESN 011’s fan seen from the front, turning. The air leaving the blades swirls round the axis the same way, more slowly. A parcel of that air at radius r from the axis moves round it at swirl speed V theta. Its spin per kilogram is r times V theta.' });
P.front = FAN({ label: 'ESN 011’s fan seen from the front, turning.' });
P.power = FAN({ omega: { at: 1 }, notes: [[1, 196, 'power ='], [1, 218, 'torque × ω', 'a']], label: 'ESN 011’s fan from the front, turning at angular speed omega. Power is torque times omega.' });
P.tip = FAN({ omega: {}, tip: { at: 0 }, notes: [[0, 196, 'U = ω × r', 'a'], [0, 218, 'at the tip']], label: 'ESN 011’s fan from the front, turning at omega. A point on a blade at radius r moves at U, omega times r: the blade speed.' });
P.slow = FAN({ slow: true, title: 'The same fan, turning slower', label: 'ESN 011’s fan from the front, turning more slowly.' });
P.spin = SPIN;
})();
