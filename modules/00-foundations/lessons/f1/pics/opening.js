/* f1 pictures · the opening (step 1, P.hook; owner-approved 2026-12-22; style: soft metal, one light from the upper left).
   Flight 143, a Boeing 767-200, gliding with both engines stopped and its wing tank open to see: empty. Under it the three
   readings, each on its own object. The aircraft is projected from its real sizes (metres), seen from 26° above.
   Sentence 0: ESN 011's fuel meter, in kg/s. 1: the truck in litres, the plan in pounds. 2: Flight 143 and both engines
   stopped. 3: the empty tanks. 4: the three units swell. The loop: clouds pass, the aircraft rocks gently. */
(function () {
'use strict';
const F = window.F1, G0 = F.G, P = window.F1P, { f } = P;
/* metal greys mixed from the stage's own ink and ground (the kit's JetPics.metal; f1 does not load that library) */
const g = v => `color-mix(in srgb,var(--tri-1,var(--ink)) ${v}%,var(--stage,var(--surface)))`;
const r1 = v => +v.toFixed(1), EL = 26 * Math.PI / 180, M = 6.7, X = x => r1((24 - x) * M), Y = (y, z) => r1((-z * Math.cos(EL) + y * Math.sin(EL)) * M);
const pg = a => 'M' + a.map(([x, y, z]) => `${X(x)} ${Y(y, z)}`).join('L') + 'Z', mir = a => a.map(([x, y, z]) => [x, -y, z]);
const le = y => 17 + (y - 2.4) * .68, te = y => y < 8 ? 28.2 + (y - 2.4) * .1 : 28.8 + (y - 8) * .315, wz = y => -1.6 + (y - 2.4) * .105 + Math.max(0, y - 6) ** 2 * .004, at = (y, c) => [le(y) + (te(y) - le(y)) * c, y, wz(y)];
const wing = [at(2, 0), at(8, 0), at(16, 0), at(22.8, 0), [le(23.8) + .8, 23.8, wz(23.8)], [te(23.8), 23.8, wz(23.8)], at(16, 1), at(8, 1), at(2, 1)];
const ys = [3.6, 7, 11, 15, 19, 22], tank = [...ys.map(y => at(y, .16)), ...[...ys].reverse().map(y => at(y, .66))];
const ribs = ys.slice(1, -1).map(y => { const [a, b] = [at(y, .16), at(y, .66)]; return `M${X(a[0])} ${Y(a[1], a[2])}L${X(b[0])} ${Y(b[1], b[2])}`; }).join('');
const stab = [[40, .8, .9], [46.2, 9.3, 1.8], [48.3, 9.3, 1.8], [45.8, .8, .9]];
const ln = (...a) => 'M' + a.map(([x, y, z]) => `${X(x)} ${Y(y, z)}`).join('L');
const wins = Array.from({ length: 44 }, (_, i) => i > 13 && i < 15 ? '' : `<rect x="${X(7.6 + i * .72)}" y="-6.8" width="2.1" height="3" rx=".8"/>`).join('');
/* a cloud drifts past inside the frame and fades at its ends, so the player's crop never moves; (rest) is where it stands still */
const cloud = (y, s, i, c, rest) => `<g class="${c}" style="--i:${i};transform:translate(${rest})"><g transform="translate(0 ${y}) scale(${s})"><use href="#f1c"/></g></g>`;
const CSS = `svg.f1n.f1n text{font:500 19px var(--f-ui);fill:var(--ink)}svg.f1n.f1n text.k{fill:${g(81)}}svg.f1n.f1n text.c{font-size:18.6px}svg.f1n.f1n text.s{font-weight:600}svg.f1n.f1n text.big{font:600 28px var(--f-ui)}svg.f1n.f1n text.d{font:600 27px var(--f-mono,monospace)}svg.f1n.f1n text.u{font-weight:600;font-style:italic}svg.f1n.f1n text.i{font-weight:600;font-style:italic;fill:${g(3)};font-size:18.6px}
/* dark words on a light part take no outline from the page; the phone picture's sizes keep every word at 14 px or more */
svg.f1n.f1n text.i{stroke:none}svg.f1n.f1n.nar text{font-size:17px}svg.f1n.f1n.nar text.big{font-size:26px}svg.f1n.f1n.nar :is(text.u,text.i){font-size:21px}svg.f1n.f1n.nar text.d{font-size:27px}
svg.f1n.f1n .f1f{animation:f1f 9s linear infinite;animation-delay:calc(var(--i)*-3s - 1.5s)}svg.f1n.f1n .f1r{animation:f1r 4.4s linear infinite;animation-delay:calc(var(--i)*-2.2s - .8s)}svg.f1n.f1n .f1a{transform:rotate(4.8deg);animation:f1a 6s ease-in-out infinite alternate}
@keyframes f1f{0%{transform:translate(406px,18px);opacity:0}16%,84%{opacity:1}100%{transform:translate(54px,-18px);opacity:0}}@keyframes f1r{0%{transform:translate(390px,14px);opacity:0}18%,82%{opacity:1}100%{transform:translate(70px,-14px);opacity:0}}@keyframes f1a{from{transform:translateY(-3px) rotate(4deg)}to{transform:translateY(4px) rotate(5.5deg)}}
@media (prefers-reduced-motion:reduce){svg.f1n.f1n *{animation:none!important}}html.rm svg.f1n.f1n *{animation:none!important}`;
const DEFS = `<defs><linearGradient id="f1b" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${g(89)}"/><stop offset=".22" stop-color="${g(100)}"/><stop offset=".55" stop-color="${g(69)}"/><stop offset="1" stop-color="${g(23)}"/></linearGradient>
<linearGradient id="f1w" x1="0" x2="1" y1="1" y2="0"><stop offset="0" stop-color="${g(89)}"/><stop offset=".6" stop-color="${g(58)}"/><stop offset="1" stop-color="${g(45)}"/></linearGradient><linearGradient id="f1t" x1="0" x2="1"><stop offset="0" stop-color="${g(89)}"/><stop offset="1" stop-color="${g(45)}"/></linearGradient>
<linearGradient id="f1d" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${g(35)}"/><stop offset=".5" stop-color="${g(16)}"/><stop offset="1" stop-color="${g(8)}"/></linearGradient><linearGradient id="f1pp" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="${g(100)}"/><stop offset="1" stop-color="${g(82)}"/></linearGradient>
<linearGradient id="f1g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${g(73)}" stop-opacity=".55"/><stop offset=".6" stop-color="${g(58)}" stop-opacity=".25"/><stop offset="1" stop-color="${g(45)}" stop-opacity="0"/></linearGradient><radialGradient id="f1fl"><stop offset="0" stop-color="${g(14)}"/><stop offset="1" stop-color="${g(14)}" stop-opacity="0"/></radialGradient>
<path id="f1c" d="M-64 14A11 11 0 0 1-54-4A17 17 0 0 1-27-16A25 25 0 0 1 17-19A17 17 0 0 1 42-7A12 12 0 0 1 62 14Z" fill="url(#f1g)"/></defs>`;
const SKY = `<g>${cloud(86, .8, 0, 'f1f', '330px,8px')}${cloud(108, .6, 1, 'f1f', '96px,-6px')}${cloud(94, .7, 2, 'f1f', '215px,0px')}</g>
<g transform="translate(222 104)"><g class="f1a">
<path d="${pg(mir(wing))}" fill="${g(45)}"/><path d="${pg(mir(stab))}" fill="${g(45)}"/>
<path d="M${X(35.5)} ${Y(0, 2.3)}L${X(38.5)} ${Y(0, 3.4)}L${X(44.8)} ${Y(0, 11.2)}L${X(48.4)} ${Y(0, 11.2)}L${X(46)} ${Y(0, 1.6)}Z" fill="url(#f1t)"/><path d="${ln([42.6, 0, 3], [47.2, 0, 11])}" stroke="${g(23)}" stroke-width=".9" fill="none"/>
<path d="M${X(0)} 4C${X(.6)} -3 ${X(2.6)} -11 ${X(5.6)} -15.5C${X(7)} -17.5 ${X(9)} -18 ${X(12)} -18H${X(34)}C${X(40)} -18 ${X(45)} -15 ${X(47.6)} -9C${X(47.8)} -7 ${X(47.2)} -6 ${X(46)} -4.5C${X(41)} 4 ${X(36)} 17 ${X(29)} 18H${X(8)}C${X(3.6)} 17.5 ${X(.4)} 11 ${X(0)} 4Z" fill="url(#f1b)"/>
<path d="M${X(1)} 3H${X(44)}" stroke="${g(37)}" stroke-width="2.2" opacity=".55"/><g fill="${g(8)}">${wins}<path d="M${X(2.5)} -7.5L${X(3.7)} -12.5L${X(5.9)} -12.5L${X(5.7)} -7.8Z"/></g><path d="M${X(6.6)} -9.5h-4.6v13h4.6zM${X(38.6)} -9.5h-4.2v12h4.2z" fill="none" stroke="${g(37)}" stroke-width=".7"/>
<path d="${pg(stab)}" fill="url(#f1w)"/>
<path d="${ln([19.6, 7.9, -1.5], [16.8, 7.9, -1.9], [23, 7.9, -2.6], [26, 7.9, -1.2])}Z" fill="${g(37)}"/>
<g transform="translate(${X(19)} ${Y(7.9, -3)})"><path d="M20-10.5C12-12.5-4-11.5-14-8L-15 7C-4 11.5 12 12.5 20 10.5Z" fill="url(#f1b)"/><path d="M-14-6.5L-24-4V3.5L-15 6Z" fill="${g(37)}"/><path d="M-24-2L-31 0L-24 2Z" fill="${g(58)}"/><ellipse cx="20" rx="3.2" ry="10.5" fill="${g(95)}"/><ellipse cx="20.4" rx="2.2" ry="8.5" fill="${g(3)}"/><path d="M4-12V12" stroke="${g(37)}" stroke-width=".8"/></g>
<path d="${pg(wing)}" fill="url(#f1w)" stroke="${g(23)}" stroke-width=".5"/><path d="${ln(at(4, .8), at(8, .8), at(21, .78))}" stroke="${g(23)}" stroke-width=".8" fill="none"/>
<g data-at="3"><path d="${pg(tank)}" fill="${g(3)}" stroke="${g(100)}" stroke-width=".9" stroke-linejoin="round"/><path d="${ribs}" stroke="${g(58)}" stroke-width="1"/></g>
</g></g>
<g>${cloud(158, 1.05, 0, 'f1r', '300px,6px')}${cloud(166, .8, 1, 'f1r', '110px,-8px')}</g>`;   // the clouds and the aircraft; its open tank comes with sentence 3
const METER = `<rect width="126" height="84" rx="12" fill="url(#f1b)"/><rect x="5" y="5" width="116" height="74" rx="8" fill="url(#f1d)"/><rect x="13" y="13" width="100" height="58" rx="4" fill="${g(0)}" stroke="${g(37)}"/><path d="M14 14H112L82 70H14Z" fill="${g(100)}" opacity=".05"/><text x="63" y="38" text-anchor="middle" class="d">${f(F.Wf, 3)}</text><g data-hi="4"><text x="63" y="62" text-anchor="middle" class="u">kg/s</text></g>`;
const TRUCK = `<path d="M4 66H146V74H4Z" fill="${g(23)}"/><rect y="12" width="106" height="54" rx="22" fill="url(#f1b)"/><path d="M16 14V64M91 14V64" stroke="${g(37)}" stroke-width="1.2" opacity=".7"/><rect x="40" y="7" width="26" height="6" rx="2" fill="${g(58)}"/><path d="M112 66V28Q112 22 118 22H134Q139 22 141 27L148 46V66Z" fill="url(#f1t)"/><path d="M120 28H133Q136 28 137 31L142 44H120Z" fill="${g(8)}"/><path d="M123 29H130L124 43H120V32Z" fill="${g(100)}" opacity=".18"/><rect x="143" y="54" width="6" height="5" rx="1" fill="${g(100)}"/>${[20, 42, 130].map(x => `<circle cx="${x}" cy="74" r="10.5" fill="${g(8)}" stroke="${g(35)}" stroke-width="2"/><circle cx="${x}" cy="74" r="4.5" fill="${g(73)}"/>`).join('')}<g data-hi="4"><text x="53" y="46" text-anchor="middle" class="i">litres, L</text></g>`;
const PLAN = `<rect width="118" height="90" rx="6" fill="url(#f1d)" stroke="${g(37)}"/><path d="M8 10H110V84H8Z" fill="url(#f1pp)"/><rect x="40" y="-5" width="38" height="13" rx="4" fill="url(#f1b)"/><path d="M18 24H76M18 34H98M18 70H88" stroke="${g(58)}" stroke-width="2.5" stroke-linecap="round" opacity=".6"/><g data-hi="4"><text x="59" y="58" text-anchor="middle" class="i">pounds, lb</text></g>`;
const LABEL = `Flight ${G0.flight}, a Boeing ${G0.type} at ${f(G0.alt)} ft in ${G0.year}: both engines stopped, the tanks empty, and it glides down through the clouds. Below, three readings in three units: ESN 011's fuel meter reads ${f(F.Wf, 3)} kg/s; a fuel truck counts litres, a flight plan pounds.`, W3 = [`Flight ${G0.flight} · ${G0.year}`, `${f(G0.alt)} ft`];
const pic = (w, h, cls, body) => `<svg class="f1n${cls}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${LABEL}">${DEFS}<style>${CSS}</style><rect width="${w}" height="${h}" fill="none"/>${body}</svg>`;
const t = (x, y, s, cls, a) => `<text x="${x}" y="${y}"${a ? ` text-anchor="${a}"` : ''} class="${cls}">${s}</text>`, put = (x, y, k, h) => `<g transform="translate(${x} ${y})${k === 1 ? '' : ` scale(${k})`}">${h}</g>`;
P.hook = pic(460, 352, '', `<g data-at="2">${SKY}${t(452, 24, W3[0], 'k', 'end')}${t(452, 56, W3[1], 'big', 'end')}${t(452, 204, 'both engines stopped', 's', 'end')}</g><g data-at="3">${t(8, 204, 'the tanks were empty', 's')}</g>
<ellipse cx="230" cy="315" rx="230" ry="7" fill="url(#f1fl)"/><g data-at="0">${put(16, 230, 1, METER)}${t(83, 345, 'ESN 011 fuel meter', 'k c', 'middle')}</g>
<g data-at="1">${put(160, 230, 1, TRUCK)}${put(334, 226, 1, PLAN)}${t(234, 345, 'fuel truck', 'k c', 'middle')}${t(393, 345, 'flight plan', 'k c', 'middle')}</g>`);
/* the same moment on a phone's short, wide Watch stage (lesson.js picNarrow): the same parts and words, closer together */
P.hookN = pic(400, 212, ' nar', `<g data-at="2">${put(-30, 0, .6, SKY)}${t(396, 18, W3[0], 'k', 'end')}${t(396, 47, W3[1], 'big', 'end')}${t(396, 74, 'both engines stopped', 's', 'end')}</g><g data-at="3">${t(396, 97, 'the tanks were empty', 's', 'end')}</g>
<g data-at="0">${put(27, 119, .8, METER)}${t(78, 208, 'ESN 011 fuel meter', 'k c', 'middle')}</g><g data-at="1">${put(162, 119, .8, TRUCK)}${put(298, 115, .8, PLAN)}${t(220, 208, 'fuel truck', 'k c', 'middle')}${t(345, 208, 'flight plan', 'k c', 'middle')}</g>`);
})();
