/* s1 pictures · chapters 1 and 2: P.hook (the guess), P.turn (who pulls whom), P.omega (the angle each second), P.pull (F = m r ω²).
   The blade is ESN 011's own, to scale along its length. No picture shows a number before its question is answered. */
(function () {
'use strict';
const C = window.S1, P = window.S1P, { cue, q0, q1, txt, arrow: pull, disc, neck, blade, fan, two, f, mix, r1, INK, STAGE } = P;
/* the opening picture names its objects (data-obj) and what each label belongs to: by, beside it; on, upon it. layout.mjs L10 reads them */
const by = (o, h) => h.replace('<text ', `<text data-by="${o}" `), on = (o, h) => h.replace('<text ', `<text data-on="${o}" `), obj = (o, h) => `<g data-obj="${o}">${h}</g>`;
/* an airliner from the side, 200 wide, its nose to the left */
const plane = `<path class="edge" fill="url(#s1-ti)" d="M0 21C2 11 14 5 32 4H150L174-24H190L184 5C196 6 202 9 202 12C190 21 168 27 148 28H26C9 28 1 26 0 21Z"/><path class="edge" fill="url(#s1-hub)" d="M72 18H112L152 42H136ZM160 9H186L202 0H190Z"/><path class="edge" fill="url(#s1-hub)" d="M82 27H106V38H82Q77 32 82 27Z"/><path d="M30 13H142" style="stroke:${mix(8)};stroke-width:3.5;stroke-dasharray:3.5 4;fill:none"/><path d="M8 13L18 9V14Z" style="fill:${mix(8)}"/>`;
two('hook', 312, `The fan of ESN 011 from the front, turning, with one of its ${f(C.N)} blades marked. Beside it, the same blade hangs from its root. What mass, hanging from it, would pull just as hard?`, 'The same blade with an airliner of about 80 tonnes hanging from it: that pulls just as hard.', g => { const s = g.short, x = s ? 174 : 354, k = s ? .34 : 1;
  return `${cue(0, obj('fan', fan(s ? 46 : 112, s ? 48 : 138, s ? 43 : 102)))}${s ? '' : cue(2, by('fan', txt(112, 282, `${f(C.rpm / 60)} turns a second`, 'k', 'middle')))}
  ${cue(1, `<path class="edge" fill="url(#s1-hub)" d="M${x - 56 * k} ${4 * k}H${x + 56 * k}V${20 * k}H${x - 56 * k}Z"/><g data-obj="blade" transform="translate(${x} ${20 * k}) rotate(90) scale(${k})">${blade(0, 128, 0, 27)}</g>${by('blade', txt(x + (s ? 22 : 40), s ? 30 : 70, `${f(C.m)} kg`, 'b'))}`)}
  ${cue(3, `<path class="ln" d="M${x} ${148 * k}V${194 * k}"/>${q0(`<rect data-obj="weight" x="${x - 48 * k}" y="${194 * k}" width="${96 * k}" height="${76 * k}" rx="${6 * k}" class="edge" fill="url(#s1-hub)"/>${on('weight', txt(x, s ? 85 : 242, '?', 'big', 'middle'))}`)}${q1(`<path class="ln" d="M${x - 30 * k} ${222 * k}L${x} ${194 * k}L${x + 34 * k} ${222 * k}"/><g data-obj="airliner" transform="translate(${x - 100 * k} ${(s ? 214 : 218) * k}) scale(${k})">${plane}</g>${by('airliner', s ? txt(x + 38, 84, 'about 80 t', 'b') : txt(x, 294, 'about 80 tonnes', 'b', 'middle'))}`)}`)}`; });

two('turn', 292, 'One blade, its root in a disc. A dashed line shows where the blade would go: straight on. An arc shows where it goes: round. On the blade an arrow points inwards, to the axis. On the disc an arrow points outwards.', '', g => { const s = g.short, y = s ? 52 : 146, R = C.r * g.px, c = g.X(C.r), h = s ? 12 : 23, H = C.hub * g.px, a = s ? .5 : .47, X = v => r1(g.ax + R * Math.cos(v)), Y = v => r1(y - R * Math.sin(v));
  return `${disc(g.ax, y, H)}${blade(g.X(C.hub), g.X(C.tip), y, h)}
  ${cue(0, `<path class="dash" d="M${c} ${y - h}V${s ? 8 : 20}" marker-end="url(#s1-ah)"/>${txt(c + (s ? 7 : 12), s ? 18 : 44, 'straight on', 'k')}`)}
  ${cue(2, `<path class="ln" d="M${c} ${y}A${r1(R)} ${r1(R)} 0 0 0 ${X(a)} ${Y(a)}" marker-end="url(#s1-ah)"/>${s ? txt(X(a) - 6, 18, 'round', 'b', 'end') : txt(X(a) - 14, Y(a) + 4, 'round', 'b', 'end')}<circle cx="${c}" cy="${y}" r="${s ? 3.5 : 6}" style="fill:${INK};stroke:${STAGE};stroke-width:1.5"/>`)}
  ${cue(3, `${pull(g.X(.8), y, g.X(.46), y, s ? 7 : 13)}${s ? txt(g.X(.5), 92, 'root pulls blade', 'k') : `${txt(g.X(.47), 208, 'the root pulls', 'b')}${txt(g.X(.47), 236, 'the blade inwards')}`}`)}
  ${cue(4, `${pull(g.X(.1), y, g.X(.39), y, s ? 7 : 13)}${s ? txt(16, 82, 'and back', 'b') : `${txt(6, 282, 'the blade pulls the root outwards', 'b')}<path class="ax" d="M${g.X(.25)} ${y + 16}V258"/>`}`)}`; });

two('omega', 250, `A circle with its angle marked in radians. One full turn is 2π radians. The fan turns at ${f(C.rpm)} revolutions per minute. What angle is that each second?`, `The fan turns by ${f(C.w)} radians each second.`, g => { const s = g.short, x = s ? 48 : 112, y = s ? 50 : 124, r = s ? 38 : 92, p = (a, k = 1) => `${r1(x + r * k * Math.cos(a))} ${r1(y - r * k * Math.sin(a))}`, tx = s ? 106 : 236;
  return `<circle cx="${x}" cy="${y}" r="${r}" class="ln2"/>${Array.from({ length: 6 }, (_, i) => `<path class="ax" d="M${p(i + 1, .9)}L${p(i + 1, 1.08)}"/>`).join('')}<path class="ln2" d="M${x} ${y}H${x + r}"/>
  ${cue(1, `<path class="soft" d="M${x} ${y}L${p(0)}A${r} ${r} 0 0 0 ${p(1)}Z"/><path class="ln" d="M${x} ${y}L${p(1)}M${p(0)}A${r} ${r} 0 0 0 ${p(1)}"/>`)}${cue(3, txt(x + r * .34, y - r * .14, s ? '1' : '1 rad', 'b'))}
  ${cue(0, txt(tx, s ? 20 : 50, `${f(C.rpm)} rpm`, 'b'))}${cue(3, `<path class="dash" d="M${p(.12, 1.16)}A${r1(r * 1.16)} ${r1(r * 1.16)} 0 1 0 ${p(-.12, 1.16)}" marker-end="url(#s1-ah)"/>${txt(tx, s ? 46 : 104, '1 turn = 2π radians', 'k')}`)}
  ${cue(5, `${q0(txt(tx, s ? 80 : 176, 'ω = ? rad/s', 'big'))}${q1(txt(tx, s ? 80 : 176, `ω = ${f(C.w)} rad/s`, 'big'))}`)}`; });

two('pull', 268, `The blade in its disc. Its mass is ${f(C.m)} kilograms, and its centre of mass is ${f(C.r, 2)} metres from the axis. How hard does it pull?`, `The blade pulls on the disc with ${f(C.FkN)} kilonewtons, outwards.`, g => { const s = g.short, y = s ? 40 : 104, h = s ? 13 : 26, c = g.X(C.r), H = C.hub * g.px, b = s ? 80 : 214;
  return `${neck(g.ax + (s ? 34 : 84), g.X(C.hub) + 1, y, h * .9)}${disc(g.ax, y, s ? 38 : 92)}${blade(g.X(C.hub), g.X(C.tip), y, h)}
  ${cue(1, `<path class="ln2" d="M${g.ax} ${b}H${c}M${g.ax} ${b - (s ? 4 : 7)}v${s ? 8 : 14}M${c} ${b - (s ? 4 : 7)}v${s ? 8 : 14}"/><path class="dash" d="M${c} ${y}V${b}"/>${txt((g.ax + c) / 2 + (s ? 14 : 24), b + (s ? 14 : 30), `r = ${f(C.r, 2)} m`, '', 'middle')}`)}
  ${cue(2, `<circle cx="${c}" cy="${y}" r="${s ? 4 : 7}" style="fill:${INK};stroke:${STAGE};stroke-width:${s ? 1.5 : 2.5}"/>`)}${cue(1, txt(c + (s ? 8 : 14), s ? 72 : 172, `m = ${f(C.m)} kg`))}
  ${cue(3, `${pull(g.X(.1), y, g.X(.41), y, s ? 8 : 15)}${s ? `${q0(txt(272, 18, 'F = ?', 'big', 'end'))}${q1(txt(272, 18, `F = ${f(C.FkN)} kN`, 'big', 'end'))}` : `${q0(txt(g.X(.44), 40, 'F = ?', 'big'))}${q1(txt(g.X(.44), 40, `F = ${f(C.FkN)} kN`, 'big'))}`}`)}`; });
})();
