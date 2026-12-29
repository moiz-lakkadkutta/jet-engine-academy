/* c2 pictures · P.curves: what a harder squeeze buys. Two panels over one pressure-ratio axis: the ideal efficiency, which
   always climbs, and the work per kilogram, which peaks and then falls. P.end: the two controls and the design task. */
(function () {
'use strict';
const C = window.C2, P = window.C2P, { cue, txt, svg, f } = P;
const RX = 60, X0 = 58, XW = 350, x = r => X0 + XW * r / RX;
/* top panel: efficiency 0 to 80 %; bottom panel: work per kilogram, 0 to 800 kJ: both from zero */
const ye = e => 150 - 112 * e / .8, yw = w => 340 - 96 * w / 800;
const pts = fn => [...Array.from({ length: 40 }, (_, i) => 1 + i / 10), ...Array.from({ length: 56 }, (_, i) => 5 + i)].map(r => fn(C.loop(r)));
const eta = P.d(pts(l => [x(l.r), ye(l.eta)])), wk = P.d(pts(l => [x(l.r), yw(l.w)]));
const L = C.L, pk = C.PK;
const frame = `<path class="ax" d="M${X0} 26V150H${x(RX) + 8}M${X0} 204V340H${x(RX) + 8}"/>${[20, 40, 60].map(r => `<path class="ax" d="M${x(r)} 340v6"/>${txt(x(r), 366, f(r), 'k', 'middle')}`).join('')}${txt(x(RX), 398, 'pressure ratio', 'k', 'end')}${[40, 80].map(v => `<path class="ax" d="M${X0 - 6} ${ye(v / 100)}h6"/>${txt(X0 - 10, ye(v / 100) + 8, f(v), 'k', 'end')}`).join('')}${[400, 800].map(v => `<path class="ax" d="M${X0 - 6} ${yw(v)}h6"/>${txt(X0 - 10, yw(v) + 8, f(v), 'k', 'end')}`).join('')}`;
const c1 = `<path class="ln draw" pathLength="1" d="${eta}"/>${txt(X0 + 12, 24, 'share turned into work, %')}`, c2 = `<path class="ln draw" pathLength="1" d="${wk}"/>${txt(X0 + 12, 188, 'work, kJ/kg')}`;
const peak = `<path class="lead" d="M${x(pk.r)} ${yw(pk.w)}V340"/><circle class="pt" cx="${x(pk.r).toFixed(1)}" cy="${yw(pk.w).toFixed(1)}" r="6.5"/>`, pkLab = `${txt(x(pk.r) + 10, yw(pk.w) + 38, `${f(pk.w)} kJ`, 'b')}${txt(x(pk.r) + 10, yw(pk.w) + 66, `at ${f(pk.r, 1)}`, 'b')}`;
const label = { curves: `Two curves against pressure ratio, for the flame temperature of ESN 011 at take-off. The ideal efficiency climbs all the way but flattens. The work from each kilogram peaks at ${f(pk.w)} kJ near pressure ratio ${f(pk.r, 1)}, then falls.`,
  past: `The same two curves. Left of the work peak T₃ is below T₉, right of it T₃ is above T₉, and at the peak they are equal. ESN 011 is marked at pressure ratio ${f(L.r)}, past the peak: ${f(C.etaPct, 1)} percent of the heat becomes work, and each kilogram makes ${f(L.w)} kJ.` };
P.curves = svg(480, 412, label.curves,
  `${frame}${cue(1, c1)}${cue(3, `<g class="told">${c2}${peak}${pkLab}</g>`)}`, { stage: 'curves' });   // .told: the work waits for the tap that this step asks for (fun/quiet.js)
P.past = svg(480, 412, label.past,
  `${frame}${c1}${c2}${cue(null, peak, 2)}
  ${cue(0, `${txt(x(3), 242, 'T₃ &lt; T₉')}${txt(x(RX), 242, 'T₃ &gt; T₉', '', 'end')}`)}${cue(2, txt(x(pk.r) - 10, yw(pk.w) + 52, 'T₃ = T₉', 'b', 'end'))}
  ${cue(3, `<path class="dash" d="M${x(L.r)} ${ye(L.eta)}V150M${x(L.r)} ${yw(L.w)}V340"/><circle cx="${x(L.r).toFixed(1)}" cy="${ye(L.eta).toFixed(1)}" r="6.5" class="pt"/><circle cx="${x(L.r).toFixed(1)}" cy="${yw(L.w).toFixed(1)}" r="6.5" class="pt"/>${txt(x(L.r) + 10, ye(L.eta) + 34, 'ESN 011', 'b')}${txt(x(L.r) + 10, ye(L.eta) + 60, `${f(C.etaPct, 1)} %`, 'b')}${txt(x(L.r) + 10, yw(L.w) + 52, `${f(L.w)} kJ`, 'b')}`)}`, { stage: 'curves' });

/* the same two pictures for a phone's short, wide stage (picNarrow): the panels stand side by side, on the same cues */
{
  const W = 180, L0 = 38, R0 = 292, B = 172, xl = r => L0 + W * r / RX, xr = r => R0 + W * r / RX, yl = e => B - 126 * e / .8, y2 = w => B - 126 * w / 900;
  const panel = (x0, x, ticks, y) => `<path class="ax" d="M${x0} 40V${B}H${x0 + W + 6}"/>${[20, 40, 60].map(r => `<path class="ax" d="M${x(r)} ${B}v5"/>${txt(x(r), B + 26, f(r), 'k', 'middle')}`).join('')}${ticks.map(v => `<path class="ax" d="M${x0 - 5} ${y(v).toFixed(1)}h5"/>${txt(x0 - 8, y(v) + 8, f(v), 'k', 'end')}`).join('')}`;
  const fr = `${panel(L0, xl, [40, 80], v => yl(v / 100))}${panel(R0, xr, [400, 800], y2)}${txt((L0 + R0 + W) / 2, B + 56, 'pressure ratio', 'k', 'middle')}`;
  const n1 = `<path class="ln draw" pathLength="1" d="${P.d(pts(l => [xl(l.r), yl(l.eta)]))}"/>${txt(L0, 22, 'share, %')}`, n2 = `<path class="ln draw" pathLength="1" d="${P.d(pts(l => [xr(l.r), y2(l.w)]))}"/>${txt(R0, 22, 'work, kJ/kg')}`;
  const pt = (x, y) => `<circle class="pt" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6.5"/>`, px = xr(pk.r), py = y2(pk.w), pkN = `<path class="lead" d="M${px} ${py}V${B}"/>${pt(px, py)}`;
  P.curvesNarrow = svg(480, 236, label.curves, `${fr}${cue(1, n1)}${cue(3, `<g class="told">${n2}${pkN}${txt(px + 10, py + 36, `${f(pk.w)} kJ`, 'b')}${txt(px + 10, py + 64, `at ${f(pk.r, 1)}`, 'b')}</g>`)}`, { stage: 'curves' });
  P.pastNarrow = svg(480, 236, label.past, `${fr}${n1}${n2}${cue(null, pkN, 2)}
    ${cue(0, `${txt(R0 + 8, 58, 'T₃ &lt; T₉')}${txt(R0 + W, 58, 'T₃ &gt; T₉', '', 'end')}`)}${cue(2, txt(px - 4, py + 80, 'T₃ = T₉', '', 'end'))}
    ${cue(3, `<path class="dash" d="M${xl(L.r)} ${yl(L.eta)}V${B}M${xr(L.r)} ${y2(L.w)}V${B}"/>${pt(xl(L.r), yl(L.eta))}${pt(xr(L.r), y2(L.w))}${txt(xl(L.r) - 8, yl(L.eta) + 46, 'ESN 011', 'b', 'end')}${txt(xl(L.r) - 8, yl(L.eta) + 74, `${f(C.etaPct, 1)} %`, 'b', 'end')}${txt(xr(L.r) + 6, y2(L.w) + 78, `${f(L.w)}`, 'b')}`)}`, { stage: 'curves' });
}

/* the unit page's "Going further": the work ÷ cpT₂ for three flame temperatures, its peak moving right (not in the Watch) */
P.family = () => { const ts = [5, 6, 7], w = (r, t) => { const a = Math.pow(r, C.k); return t - a - t / a + 1; }, yf = v => 300 - 95 * v, cur = t => P.d(Array.from({ length: 60 }, (_, i) => [x(i + 1), yf(w(i + 1, t))])), pr = t => Math.pow(t, 1 / (2 * C.k));
  return svg(480, 352, `Work divided by cp times T₂, against pressure ratio, for T₄/T₂ of 5, 6 and 7. Each curve peaks. The peak moves from pressure ratio ${f(pr(5), 1)} to ${f(pr(6), 1)} to ${f(pr(7), 1)} as the flame gets hotter.`,
    `<path class="ax" d="M${X0} 26V300H${x(RX) + 8}"/>${[20, 40, 60].map(r => `<path class="ax" d="M${x(r)} 300v6"/>${txt(x(r), 328, f(r), 'k', 'middle')}`).join('')}${txt(x(20) - 22, 328, 'pressure ratio', 'k', 'end')}${[1, 2].map(v => `<path class="ax" d="M${X0 - 6} ${yf(v)}h6"/>${txt(X0 - 10, yf(v) + 8, f(v), 'k', 'end')}`).join('')}${txt(X0 + 12, 24, 'work ÷ (cp × T₂)')}
    ${ts.map(t => `<path class="ln" d="${cur(t)}"/><circle class="pt" cx="${x(pr(t)).toFixed(1)}" cy="${yf(w(pr(t), t)).toFixed(1)}" r="6.5"/>${txt(x(RX) + 6, yf(w(RX, t)) + (t === 5 ? 34 : 32), t === 7 ? 'T₄/T₂ = 7' : f(t), 'b', 'end')}`).join('')}`); };
{
  /* two pairs of bars: the squeeze changes the share, the flame changes the work */
  /* kept to 226 high: beside the end card a phone gives the picture about 148 px, and its text must stay at 14 px or more */
  const lo = C.loop(10), BW = 96, bar = (px, y, e, full = 1) => `<rect x="${px}" y="${y}" width="${(BW * full).toFixed(1)}" height="20" class="heat"/><rect x="${px}" y="${y}" width="${(BW * e).toFixed(1)}" height="20" class="solid"/><rect x="${px}" y="${y}" width="${(BW * full).toFixed(1)}" height="20" class="ln2"/>`;
  const c2 = 250, tx = px => px + BW + 10, wo = L.w / C.H.w;
  P.end = svg(480, 226, `Two controls. The squeeze sets the share: pressure ratio 10 turns ${f(100 * lo.eta)} percent of the heat into work, pressure ratio ${f(L.r)} turns ${f(C.etaPct)} percent. The flame sets the work from each kilogram: ${f(L.w)} kJ, or ${f(C.H.w)} kJ with a flame ${f(C.A.HOTTER)} K hotter. The design task: the gentlest squeeze that turns ${f(100 * C.A.GOAL)} percent.`,
    `${cue(0, txt(8, 24, 'a harder squeeze: a bigger share', 'hd'))}${cue(1, `${bar(8, 36, lo.eta)}${txt(tx(8), 54, `at 10: ${f(100 * lo.eta)} %`)}${bar(c2, 36, L.eta)}${txt(tx(c2), 54, `at ${f(L.r)}: ${f(C.etaPct)} %`)}`)}
    ${cue(2, `${txt(8, 100, 'a hotter flame: more work per kilogram', 'hd')}${bar(8, 112, wo, wo)}${txt(tx(8), 130, `${f(L.w)} kJ`)}${bar(c2, 112, 1)}${txt(tx(c2), 130, `${f(C.H.w)} kJ`)}`)}
    ${cue(3, `${txt(8, 176, 'your design task', 'hd')}${bar(8, 188, C.A.GOAL)}${txt(tx(8), 206, `at least ${f(100 * C.A.GOAL)} %, gently`)}`)}`);
}
})();
