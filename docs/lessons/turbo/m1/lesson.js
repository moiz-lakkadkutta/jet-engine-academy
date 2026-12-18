/* m1 · Watch: "One equation runs every fan". Plan v2: at most 4 minutes, the learner derives a line, every number computed.
   Numbers: calc.js (JetRef + declared assumptions). check.mjs enforces calc/lit, asserts and the referee. */
(function () {
'use strict';
const LP = window.LP, M = window.M1, T = M.T, f = LP.f;
const MW = M.P / 1e6, KJ = M.dh / 1000;
const SRC = ['ESN 011 numbers: JetRef (kit/reference/), take-off: fan diameter, N1, mass flow, bypass ratio, fan pressure ratio and fan efficiency',
  'Assumptions: take-off from rest at ISA sea level (288.15 K, 101,325 Pa); hub-to-tip ratio 0.30, from the course engine model',
  'Checked against the course engine model’s fan triangles',
  'Dixon & Hall, Fluid Mechanics and Thermodynamics of Turbomachinery, ch. 1 and 5 (Euler’s equation, de Haller)'];

/* a parcel of air at radius r, swirling around the axis at Vθ: what "spin per kilogram" means */
/* Engine pictures (owner, 2026-12-18: tie every idea to the engine, animate torque and power too).
   FAN: ESN 011's fan from the front, turning. SIDE: the same fan from the side, air flowing through it.
   Hub-to-tip ratio from calc.js; the blade count is drawn, not ESN 011's. Parts marked data-at / data-hi build with the
   narration (player cuePic). */
const ARROW = id => `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs>`;
const PICSTYLE = `text{font:18px var(--f-ui);paint-order:stroke;stroke:var(--stage,var(--surface));stroke-width:5px;stroke-linejoin:round}.k{fill:var(--tri-2,var(--ink-2))}line.k,path.k,circle.k{stroke:var(--tri-2,var(--ink-2));fill:none}.a{stroke:var(--accent);fill:var(--tri-a,var(--accent-text))}path.a,line.a{fill:none}text.a,text.k{stroke:var(--stage,var(--surface))}.case{fill:none;stroke:var(--tri-2,var(--ink-2));stroke-width:3}.hub{fill:var(--stage,var(--surface));stroke:var(--tri-2,var(--ink-2));stroke-width:2}.air{fill:var(--accent);opacity:.6}.ax{stroke:var(--tri-l,var(--line));stroke-dasharray:4 5;stroke-width:1.5}`;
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
/* HOOK (owner, 2026-12-18: "the first slide lost me"): the whole engine from the side, air pouring through it. Sentence 0: the
   bypass air brightens as it passes the fan, and the power appears on it. Sentence 1: the cars pop in, one per 100 kW.
   Sentence 2: the question sits where the bypass air leaves. Engine outline drawn, not to ESN 011's scale. */
const HOOK = (o = {}) => {
  const T0 = 50, ax = 104, fx = 96, nTop = 34, cTop = 74, d = 2.6, n = Math.round(M.cars), cols = 27;
  const flow = (y0, y1, k, cls, end = 400) => `<circle r="3.5" class="${cls}"><animateMotion dur="${d}s" begin="${(-k * d / 4).toFixed(2)}s" repeatCount="indefinite" path="M-6 ${y0}L${fx - 10} ${y0}Q${fx + 30} ${y1} ${end} ${y1}"/>${cls === 'byp' ? `<animate attributeName="r" values="3;3;5.5;5.5" keyTimes="0;.24;.36;1" dur="${d}s" begin="${(-k * d / 4).toFixed(2)}s" repeatCount="indefinite"/><animate attributeName="opacity" values=".35;.35;1;1" keyTimes="0;.24;.36;1" dur="${d}s" begin="${(-k * d / 4).toFixed(2)}s" repeatCount="indefinite"/>` : ''}</circle>`;
  const byp = [0, 1, 2, 3].map(k => flow(nTop + 12, nTop + 16, k, 'byp') + flow(2 * ax - nTop - 12, 2 * ax - nTop - 16, k, 'byp') + flow(nTop + 26, nTop + 28, k + .5, 'byp') + flow(2 * ax - nTop - 26, 2 * ax - nTop - 28, k + .5, 'byp')).join('');
  const core = [0, 1, 2, 3].map(k => flow(ax - 14, ax - 14, k + .3, 'cor', 150) + flow(ax + 14, ax + 14, k + .7, 'cor', 150)).join('');
  const cars = Array.from({ length: n }, (_, i) => { const c = i % cols, r = Math.floor(i / cols); return `<use href="#hkcar" x="${(26 + c * 13).toFixed(1)}" y="${T0 + 2 * ax - nTop + 86 + r * 9}" style="--d:${c * 50 + r * 6}"/>`; }).join('');
  return `<svg viewBox="0 0 400 ${T0 + 2 * ax - nTop + 86 + Math.ceil(n / cols) * 9 + 4}" role="img" aria-label="${o.label}">${ARROW('ahH')}
  <defs><g id="hkcar"><path d="M0 6V3.6L2.2 3 4 .6h3.6L9.4 3H10v3z"/></g></defs>
  <style>.hook ${PICSTYLE.replace(/}(?=.)/g, '}.hook ')}.hook .nac{fill:none;stroke:var(--tri-2,var(--ink-2));stroke-width:7;stroke-linecap:round}.hook .core{fill:var(--tri-3,var(--ink-3));opacity:.35}.hook .blade{fill:var(--tri-3,var(--ink-3));opacity:.6;transform-origin:${fx}px ${ax}px;animation:hkspin 1s linear infinite}@keyframes hkspin{50%{transform:scaleX(.3)}}.hook .byp{fill:var(--accent)}.hook .cor{fill:var(--tri-3,var(--ink-3));opacity:.5}.hook .cars use{fill:var(--accent)}.hook .big{font:600 30px var(--f-mono,var(--f-ui))}.hook .q{font:700 54px var(--f-serif,var(--f-ui))}.hook .cars.at use{animation:hkpop .35s cubic-bezier(.3,1.6,.6,1) backwards;animation-delay:calc(var(--d) * 1ms)}@keyframes hkpop{from{opacity:0;transform:translateY(-6px)}}</style>
  <g class="hook"><text x="8" y="18" class="a" style="font-size:15px;letter-spacing:.08em">ESN 011 · TAKE-OFF</text><text x="8" y="42" class="k">Power the fan puts into the bypass air alone</text><g transform="translate(0 ${T0})">
  <path d="M30 ${nTop + 8}Q60 ${nTop - 4} 120 ${nTop}L300 ${nTop + 10}" class="nac"/><path d="M30 ${2 * ax - nTop - 8}Q60 ${2 * ax - nTop + 4} 120 ${2 * ax - nTop}L300 ${2 * ax - nTop - 10}" class="nac"/>
  <path d="M${fx + 22} ${ax}C${fx + 22} ${cTop + 8} ${fx + 50} ${cTop} ${fx + 80} ${cTop}L330 ${cTop + 6}L372 ${ax - 10}L372 ${ax + 10}L330 ${2 * ax - cTop - 6}L${fx + 80} ${2 * ax - cTop}C${fx + 50} ${2 * ax - cTop} ${fx + 22} ${2 * ax - cTop - 8} ${fx + 22} ${ax}Z" class="core"/>
  <text x="250" y="${ax + 6}" text-anchor="middle" class="k" style="stroke:none">core</text>
  ${core}${byp}
  <rect x="${fx - 7}" y="${nTop + 4}" width="14" height="${2 * (ax - nTop) - 8}" rx="6" class="blade"/><path d="M${fx - 6} ${ax - 14}Q${fx - 30} ${ax} ${fx - 6} ${ax + 14}Z" class="hub"/>
  <text x="${fx}" y="${2 * ax - nTop + 24}" text-anchor="middle" class="k">fan</text>
  <g data-at="0"><text x="392" y="${2 * ax - nTop + 24}" text-anchor="end" class="a">bypass air:</text><text x="392" y="${2 * ax - nTop + 46}" text-anchor="end" class="k">${f(M.BPR)} kg round the core for every 1 kg in it</text></g>
  <g data-at="0" data-hi="0"><text x="200" y="${nTop - 8}" text-anchor="middle" class="a big">${f(MW, 1)} MW</text></g>
  <g data-at="2"><text x="352" y="${nTop - 2}" text-anchor="middle" class="a q">?</text></g>
  </g><g data-at="1"><text x="200" y="${T0 + 2 * ax - nTop + 76}" text-anchor="middle" class="k">≈ ${f(M.cars)} car engines at full power, ${f(M.A.CAR_KW)} kW each</text></g>
  <g class="cars" data-at="1">${cars}</g>
  </g></svg>`;
};
const SPIN = FAN({ air: { at: 1 }, parcel: { at: 1, r: 2 }, label: 'ESN 011’s fan seen from the front, turning. The air leaving the blades swirls round the axis the same way, more slowly. A parcel of that air at radius r from the axis moves round it at swirl speed V theta. Its spin per kilogram is r times V theta.' });
/* voice-synced triangles (player cuePic): the part appears, or blinks, when its sentence starts */
const TRI_IN = M.svg(T, { at: { U: 0, Cx: 1, W1: 2 } });
const TRI_WT = M.svg(T, { out: true, hideB2: true, noV2: true, wt: true, at: { Vt: 1, W2: 1, Wt: 1 }, hi: { U: 0 } });
const TRI_OUT = M.svg(T, { out: true, at: { V2: 4 }, hi: { W1: 1, W2: 1 } });

const B = [
{ ch: 0,
  pic: HOOK({ label: `ESN 011 from the side. Air pours in; the fan turns at the front. Most of the air goes around the core: the bypass air, brightening as it passes the fan. It carries ${f(MW, 1)} megawatts, the power of about ${f(M.cars)} car engines, drawn as a grid of cars. A question mark sits where the bypass air leaves: where does that power go?` }),
  say: `At take-off, our engine's fan puts ${f(MW, 1)} megawatts into the bypass air alone. That is about ${f(M.cars)} car engines at full power. Where does it go?` },
{ ch: 0, pic: FAN({ label: 'ESN 011’s fan seen from the front, turning.' }), ask: { guess: true, q: 'A fan blade pushes on the air as it sweeps past. What does that push mostly change?', choices: ['The air is thrown backwards faster', 'The air is spun around the axis', 'The air is heated by friction'], ans: 1,
  whyNot: ['Most of the backward speed comes later, when the air expands through the nozzle. The blade moves across the flow, so it pushes across the flow.', '', 'Friction and shock losses heat the air a little, under a tenth of the work. The blade is built to push, not to rub.'],
  why: 'A blade is a wing moving across the flow. It pushes the air the way it moves: around the axis. The fan adds swirl, and the change in swirl measures the work. In the rotor, the static pressure rises as the air slows relative to the blade. The vanes behind it straighten the flow and raise the pressure a little more. Throwing the air backwards faster is mostly the nozzle’s job, later.' },
  say: 'Guess first. What does the blade’s push mostly change?' },

{ ch: 1, pic: SPIN, eq: [['L|spin per kg|v'], ['r|r|v', 'x|×|o', 'vt|Vθ|v']],
  say: 'Two symbols first. Vθ is the air’s speed around the axis: its swirl. ṁ is the mass flow: kilograms of air per second. The spin carried by each kilogram is its radius times its swirl, r times Vθ.',
  more: 'Look along the engine’s axis. A parcel of air sits a distance r from the centre and moves round it at Vθ. Its angular momentum per kilogram is r × Vθ. Further out, or swirling faster, means more spin. Speed along the axis does not count: it carries no spin.' },
{ ch: 1, pic: SIDE({ torque: { at: 0 }, torqueText: 'torque on the air', inCue: { at: 1 }, inText: 'spin in: r₁Vθ₁', outCue: { at: 1, hi: 2 }, outText: 'spin out: r₂Vθ₂',
    label: 'The fan seen from the side. Air flows in, passes the blades and leaves swirling round the axis. The blades push it round: that push is the torque on the air. Spin per kilogram in: r1 times V theta 1. Spin out: r2 times V theta 2.' }),
  eq: [['T|torque|v'], ['m|ṁ|v', 'p1|(|o', 'r2|r₂Vθ₂|v', 'mi|−|o', 'r1|r₁Vθ₁|v', 'p2|)|o']], hl: ['r2', 'r1'],
  say: 'Torque is the rate at which the blade changes that spin. Each second, ṁ kilograms arrive with r₁Vθ₁ and leave with r₂Vθ₂. So the torque on the air is ṁ times the change in spin: spin out minus spin in.',
  more: 'This is Newton’s second law for turning: torque equals the rate of change of angular momentum. In a steady flow that rate is the mass flow times the change in r × Vθ from inlet, station 1, to exit, station 2.' },
{ ch: 1, pic: FAN({ omega: { at: 1 }, notes: [[1, 196, 'power ='], [1, 218, 'torque × ω', 'a']], label: 'ESN 011’s fan from the front, turning at angular speed omega. Power is torque times omega.' }),
  eq: [['P|P|v'], ['T|ṁ(r₂Vθ₂ − r₁Vθ₁)|v', 'x|×|o', 'w|ω|v']],
  more: 'Power is torque times angular speed ω, in radians per second. The board shows the torque from the last step. Divide both sides by ṁ to get the power per kilogram of air.',
  ask: { q: 'Power is torque × ω. Write the power per kilogram, P/ṁ, using ω, r₁, r₂, Vθ₁ and Vθ₂.', expr: 'w*(r2*V2 - r1*V1)', placeholder: 'e.g. ω × (…)', vars: { w: [50, 1500], r1: [0.1, 0.6], r2: [0.2, 1.4], V1: [0, 80], V2: [80, 300] },
    hints: ['Substitute the torque into P = torque × ω, then divide by ṁ.', 'ṁ cancels, leaving ω times the bracket.'],
    traps: [['w*(r2*V2 + r1*V1)', 'Change means out minus in: subtract.'], ['w*r2*V2', 'You left out what the air brings in: subtract ω r₁Vθ₁ (the change is out minus in).'], ['w*(r1*V1 - r2*V2)', 'Order: the change is out minus in. In minus out is the torque on the blade, not on the air.'], ['r2*V2 - r1*V1', 'You left out ω. Power is torque times angular speed.'], ['w*r2*V2 - r1*V1', 'Brackets: ω multiplies both terms, not only the first.']],
    why: 'P/ṁ = ω(r₂Vθ₂ − r₁Vθ₁). You just derived it.' },
  say: 'Your turn. Power is torque times the angular speed, omega. Type the power per kilogram.' },
{ ch: 1, pic: FAN({ omega: {}, tip: { at: 0 }, notes: [[0, 196, 'U = ω × r', 'a'], [0, 218, 'at the tip']], label: 'ESN 011’s fan from the front, turning at omega. A point on a blade at radius r moves at U, omega times r: the blade speed.' }),
  eq: [['dh|Δh₀|v'], ['U2|U₂|v', 'V2|Vθ₂|v', 'mi|−|o', 'U1|U₁|v', 'V1|Vθ₁|v']], hl: ['U2', 'U1'],
  say: 'Omega times radius is just the blade speed, U. That is Euler’s equation. Work per kilogram is blade speed times swirl, out minus in. Every fan, compressor and turbine obeys it.',
  more: 'Euler’s equation needs nothing about the blade’s shape. Only the swirl the air carries in and out, and the blade speed where it happens. The shape decides how efficiently the swirl is made; Euler decides how much work it is.' },
{ ch: 1, pic: SIDE({ inCue: { hi: 0 }, inText: 'no swirl in: Vθ₁ = 0', sameR: { at: 1 }, outCue: { at: 2 }, outText: 'swirl out: Vθ₂',
    label: 'The fan from the side. The air arrives straight, with no swirl. At the tip it enters and leaves at the same radius. It leaves swirling.' }),
  eq: [['dh|Δh₀|v'], ['U2|U|v', 'V2|Vθ₂|v']], st: [],
  say: 'In our fan the air arrives with no swirl. At the tip, the air enters and leaves at the same radius, so U is the same at inlet and exit. So the work is simply U times the swirl the blade leaves in the air.',
  more: 'Why only the exit? The air arrives with no swirl, so the inlet term U₁Vθ₁ is zero. And at one radius U₁ = U₂, so a single U is enough. Whatever swirl the blade leaves in the air, times the blade speed, is the work per kilogram.' },

{ ch: 2, pic: TRI_IN, eq: [['U2|U|v'], [`u|${f(T.U, 1)}|n`, 'ms|m/s|u']],
  say: `At the tip the blade moves at ${f(T.U, 1)} metres per second. The air comes straight in at ${f(M.Cx, 1)} metres per second; in the Practise part you will work that out from continuity. Seen from the blade, the air arrives at ${f(T.W1, 1)} metres per second, angled ${f(T.b1, 1)} degrees from the axis.`,
  more: `Why does the blade see the air arriving at a slant? Think of walking forward through rain that falls straight down: to you, the rain comes at your face at a slant. Here the air comes straight along the axis at ${f(M.Cx, 1)} m/s, and the blade moves across it, down the page, at ${f(T.U, 1)} m/s. To the blade, the air comes towards it both along the axis and from the side the blade is moving towards. Add the two: that slanted arrow is W₁, and the angle between it and the axis is β₁, ${f(T.b1, 1)} degrees.` },
{ ch: 2, pic: TRI_IN, eq: [['dh|Δh₀|v'], [`k|${f(KJ, 2)}|n`, 'kj|kJ/kg|u']],
  ask: { q: `Pressure ratio ${f(M.FPR, 2)} needs ${f(KJ, 2)} kJ/kg at the tip. U at the tip is ${f(T.U, 1)} m/s. How much swirl Vθ₂ must the blade leave in the air?`, num: T.Vt, tol: 0.6, unit: 'm/s',
    vals: [['work', M.dh, 'J/kg'], ['U', T.U, 'm/s']],
    hints: ['Δh₀ = U × Vθ₂. Which one do you want alone?', 'Use the work in J/kg: J/kg is m²/s², so dividing by m/s leaves m/s.'],
    traps: [[KJ / T.U, 'That used kJ/kg. Convert to J/kg first (× 1,000 J/kJ).'], [M.dh * T.U, 'Multiply or divide? Vθ₂ = Δh₀ ÷ U.'], [M.dh / M.Cx, 'Euler uses the blade speed U, not the axial speed.'], [KJ * T.U, 'Multiply or divide? Vθ₂ = Δh₀ ÷ U, with the work in J/kg.']],
    why: `Vθ₂ = ${f(KJ, 2)} kJ/kg × 1,000 J/kJ ÷ ${f(T.U, 1)} m/s = ${f(T.Vt, 1)} m/s. Sense check: less than a third of the blade speed.` },
  say: `The fan pressure ratio of ${f(M.FPR, 2)} needs ${f(KJ, 2)} kilojoules per kilogram. Work out the swirl.`,
  more: `The work comes from the pressure ratio and the fan’s losses. ESN 011’s fan has a polytropic efficiency of ${f(M.eFan, 3)}, which gives ${f(KJ, 2)} kJ/kg. The Practise problems use isentropic efficiency instead: the same losses, measured over the whole compression rather than step by step.` },
{ ch: 2, pic: TRI_WT,
  say: `At the inlet the blade overtakes the air by the full blade speed, ${f(T.U, 1)} metres per second. At the exit the air has picked up swirl, so the blade overtakes it by less: the relative swirl Wθ₂, which is U minus Vθ₂, is ${f(T.Wt, 1)} metres per second.`,
  more: `Relative swirl is what the blade sees. The blade moves round at U, ${f(T.U, 1)} m/s. The air now also moves round, at Vθ₂, ${f(T.Vt, 1)} m/s, in the same direction. So the blade overtakes the air by only U − Vθ₂, ${f(T.Wt, 1)} m/s, which we call Wθ₂. Think of one car overtaking another: the faster the car in front goes, the slower the overtaking car seems to pass it. In the picture, the orange arrow W₂ is the air as the blade sees it at exit, and β₂ is its angle from the axis.` },
{ ch: 2, pic: TRI_WT,
  ask: { q: `U is ${f(T.U, 1)} m/s, Vθ₂ is ${f(T.Vt, 1)} m/s and Cx is ${f(M.Cx, 1)} m/s. At what angle β₂ from the axis does the air leave the blade, as the blade sees it?`, num: T.b2, tol: 0.3, unit: '°',
    vals: [['relative swirl', T.Wt, 'm/s'], ['Cx', M.Cx, 'm/s']],
    hints: ['Draw the exit triangle: relative swirl up the page, axial speed along the axis.', 'β₂ = tan⁻¹(relative swirl ÷ Cx).'],
    traps: [[90 - T.b2, 'That angle is measured from the direction the blade moves. β₂ is measured from the axis: tan β₂ = relative swirl ÷ Cx.'], [Math.atan(T.Vt / M.Cx) * 180 / Math.PI, 'That is the angle a stationary vane sees, α₂. The blade sees the relative swirl U − Vθ₂.'], [Math.atan(T.Wt / M.Cx), 'That is in radians. Use degrees.'], [T.b1, 'That is the inlet angle β₁.']],
    why: `tan⁻¹(${f(T.Wt, 1)} ÷ ${f(M.Cx, 1)}) = ${f(T.b2, 1)}°. It came in at ${f(T.b1, 1)}°. The blade turns the flow just ${f(T.turn, 1)}°, and small turns like this, made by every blade across the whole fan, are what put the ${f(MW, 1)} megawatts into the bypass air.` },
  say: 'Now the exit angle, as the blade sees it.' },

{ ch: 3, pic: TRI_OUT, eq: [[LP.fr(['w2|W₂|v'], ['w1|W₁|v'])], [`r|${f(T.DH, 2)}|n`]],
  say: `Most people expect the blade to speed the air up relative to itself. In fact the blade slows the air, as the blade sees it: from W₁, ${f(T.W1, 1)} metres per second, to W₂, ${f(T.W2, 1)} metres per second. Slowing the relative flow is how the rotor raises the static pressure. If the blade slows it too much against that rising pressure, the flow separates from the blade surface. The new grey arrow, V₂ at α₂, is the same exit air seen from the stator, which stands still.`,
  more: `In the blade’s own view, the passage between two blades is a duct that widens: a diffuser. Air entering a diffuser slows down, and its static pressure rises. If the duct widens too fast, the slow air next to the walls (the boundary layer) stops and turns back: that is separation, and the losses rise sharply. The ratio W₂/W₁, here ${f(T.DH, 2)}, measures how much the blade passage slows the flow. At this tip the relative flow arrives faster than sound (relative Mach number about ${f(T.Mrel, 2)}), so much of the slowing happens suddenly, across a shock wave in the passage. The de Haller rule comes from slower, subsonic blades: at a supersonic tip the shock sets much of the loss, and designers use W₂/W₁ only as a first check.` },
{ ch: 3, pic: FAN({ slow: true, title: 'The same fan, turning slower', label: 'ESN 011’s fan from the front, turning more slowly.' }), eq: [[LP.fr(['w2|W₂|v'], ['w1|W₁|v'])], [`r|${f(T.DH, 2)}|n`]],
  ask: { q: `de Haller’s rule of thumb: below about W₂/W₁ = ${f(M.A.DH_MIN, 2)} the flow tends to separate. Our tip is at ${f(T.DH, 2)}. Spin the fan slower but demand the same work. The ratio…`, choices: ['rises', 'falls', 'stays the same'], ans: 1, hints: ['Same work, smaller U: Δh₀ = UVθ₂, so what must the swirl Vθ₂ do? And what happens to the gap U − Vθ₂?'],
    whyNot: ['A slower blade needs more swirl for the same work, so more turning and more slow-down, not less.', '', 'The work is the same, but it is now made with a lower U, so the swirl, and the triangle, must change.'],
    why: 'Slower blade, same work: the swirl Δh₀ ÷ U must grow. More turning, more slow-down, a lower W₂/W₁. In the design task you will find how slow it can go.' },
  say: 'So what happens if we spin slower but ask for the same work?' },
{ ch: 3, card: { kick: 'Next', title: 'Practise, then design', body: 'Fans, turbochargers and turbines with fresh numbers each time. Then find the slowest fan that still works.', cta: { href: 'index.html#practise', label: 'Start practising ›' } },
  say: 'One equation set the swirl, the angles and the limit. Now practise it on other machines, then design the slowest fan that still works.' }
];

window.LESSON = {
  id: 'm1-watch', v: 2, title: 'One equation runs every fan', tag: 'm1 · Watch · 4 min to listen, about 10 with the questions',
  chapters: [`${f(MW, 1)} MW`, 'Derive it', 'The tip', 'What the blade feels'], steps: B, sources: SRC, back: 'index.html', backLabel: 'Back to the unit', keyHref: 'index.html#key',
  recap: ['Euler: Δh₀ = U₂Vθ₂ − U₁Vθ₁. You derived it from torque × ω.', 'Swirl needed = work ÷ blade speed.', 'Relative swirl = U − Vθ₂ sets the angle the blade sees.', `The blade slows the relative flow; below about W₂/W₁ = ${f(M.A.DH_MIN, 2)} the flow tends to separate (de Haller’s rule of thumb).`],
  next: { label: 'Next', title: 'start practising', href: 'index.html#practise' },
  calc: { MW, BPR: M.BPR, cars: M.cars, carKW: M.A.CAR_KW, eFan: M.eFan, U: T.U, Cx: M.Cx, W1: T.W1, b1: T.b1, FPR: M.FPR, KJ, Vt: T.Vt, dh: M.dh, Wt: T.Wt, b2: T.b2, turn: T.turn, W2: T.W2, DH: T.DH, DHmin: M.A.DH_MIN, Vt_frac: T.Vt / T.U, Mrel: T.Mrel, a2: Math.atan(T.Vt / M.Cx) * 180 / Math.PI },
  lit: [0, 1, 2, 4, 30, 0.72, 1000],
  asserts: [['less than a third of the blade speed', T.Vt < T.U / 3], ['the tip relative flow is just supersonic', T.Mrel > 1 && T.Mrel < 1.5], ['the blade slows the relative flow', T.W2 < T.W1], ['the tip passes de Haller', T.DH >= M.A.DH_MIN], ['the tip is supersonic relative to the blade', T.Mrel > 1]],
  referee: [['Cx', 'fan.Cx', 0.01], ['U', 'fan.Utip', 0.001], ['Vt', 'fan.dCt', 0.01], ['W1', 'fan.W1', 0.01], ['W2', 'fan.W2', 0.01], ['b1', 'fan.beta1', 0.01], ['b2', 'fan.beta2', 0.01], ['MW', 'powerFanBypassMW', 0.005]]
};
})();
