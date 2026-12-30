/* t4 pictures · moving air: P.follow (step 6) one cubic metre speeds up, and its pressure pays; P.mouth (step 7) the air stops in the tube; P.river
   (step 8) the straight and the bent tube in a stream; P.run (step 9) the aircraft's reading. The two bars of P.follow have one length together. */
(function () {
'use strict';
const C = window.T4, P = window.T4P, { cue, txt, svg, short, spd, push, water, span, nose, probe, dial, f } = P, A = C.A, HF = '½ρV²';
const box = (x, y, s) => `<path class="body" d="M${x} ${y}h${s}v${s}h${-s}Z"/><path class="ln2" d="M${x} ${y}l${s * .3} ${-s * .3}h${s}l${-s * .3} ${s * .3}M${x + s} ${y + s}l${s * .3} ${-s * .3}v${-s}"/>`;
const LF = 'One cubic metre of air moves from left to right. On the left its pressure is high and it is slow. On the right its pressure is lower and it is fast. Two bars stand for each place: the pressure and one half rho V squared. Together they are always equally long.';
const bars = (x, y, w, h, p, t) => `<rect x="${x}" y="${(y - h * p).toFixed(1)}" width="${w}" height="${(h * p).toFixed(1)}" class="bar"/>${t ? `<rect x="${x}" y="${y - h}" width="${w}" height="${(h * (1 - p)).toFixed(1)}" class="bar2"/>` : ''}`;
P.follow = svg(480, 316, LF, `${cue(0, `<path class="ax" d="M8 104H472"/>`)}${cue(1, box(40, 44, 44))}
  ${cue(2, `${spd(104, 142, 66)}${box(250, 44, 44)}${spd(314, 424, 66)}${txt(104, 48, 'slow', 'tv')}${txt(330, 48, 'fast', 'tv')}<rect x="60" y="158" width="52" height="118" class="bar"/><rect x="292" y="204" width="52" height="72" class="bar"/>${txt(126, 240, 'pressure', 'tp')}${txt(358, 254, 'pressure', 'tp')}`)}
  ${cue(3, `<rect x="60" y="144" width="52" height="14" class="bar2"/><rect x="292" y="144" width="52" height="60" class="bar2"/>${txt(358, 184, HF, 'tv b')}${txt(126, 170, HF, 'tv b')}`)}
  ${cue(5, `<path class="dash" d="M44 143H420"/>${txt(214, 134, 'the same sum', 'b', 'middle')}`)}<path class="ax" d="M44 276H420"/>${cue(6, txt(8, 306, 'steady · no friction · one path · same density', 'k'))}`);
P.followShort = short(80, LF, `${cue(1, box(2, 12, 18))}${cue(2, `${spd(30, 44, 20)}${box(142, 12, 18)}${spd(170, 212, 20)}${txt(52, 24, 'slow', 'tv')}${txt(222, 24, 'fast', 'tv')}<rect x="2" y="40" width="72" height="13" class="bar"/><rect x="142" y="40" width="44" height="13" class="bar"/>${txt(2, 68, 'pressure', 'tp')}${txt(142, 68, 'pressure', 'tp')}`)}
  ${cue(3, `<rect x="74" y="40" width="9" height="13" class="bar2"/><rect x="186" y="40" width="37" height="13" class="bar2"/>${txt(74, 68, HF, 'tv b')}${txt(212, 68, HF, 'tv b')}`)}${cue(5, `<path class="ln2" d="M2 36H83M142 36H223"/>`)}`);
const LM = 'The tube cut open, large. Its mouth faces the stream. The air in front of the mouth slows down and stands still in it. There the pressure is higher than in the air that flows past, by one half rho V squared.', DM = 'The speed is the square root of two times the pressure difference, divided by the density.';
P.mouth = svg(480, 316, LM, `${cue(0, `<path class="metal" d="M190 84H470V104H190ZM190 196H470V216H190Z"/>`)}
  ${cue(1, `${[40, 262].map(y => `<path class="air" d="M8 ${y}H470"/>`).join('')}<path class="air" d="M8 118C90 118 120 62 210 58H470M8 182C90 182 120 238 210 242H470"/>${spd(20, 78, 150)}${spd(100, 128, 150)}${txt(238, 157, 'V = 0', 'tv b')}`)}
  ${cue(2, `<circle cx="180" cy="150" r="20" class="bar"/>${txt(318, 157, `+ ${HF}`, 'tp big')}`)}
  ${cue(4, `<g class="q0">${txt(8, 304, 'difference D = ½ρV², so V = ?', 'b')}</g><g class="q1">${txt(8, 304, 'V = √(2D ÷ ρ)', 'b')}</g>`)}`, { done: DM });
P.mouthShort = short(76, LM, `${cue(0, `<path class="metal" d="M112 10H280V17H112ZM112 43H280V50H112Z"/>`)}${cue(1, `<path class="air" d="M0 4H280M0 56H280"/>${spd(4, 36, 30)}${spd(48, 70, 30)}${txt(126, 35, 'V = 0', 'tv b')}`)}
  ${cue(2, `<circle cx="102" cy="30" r="9" class="bar"/>${txt(186, 35, `+ ${HF}`, 'tp b')}`)}${cue(4, `<g class="q0">${txt(0, 73, 'D = ½ρV², so V = ?', 'b')}</g><g class="q1">${txt(0, 73, 'V = √(2D ÷ ρ)', 'b')}</g>`)}`, { done: DM });
const LR = `A river from the side with two open glass tubes in it. In the straight one the water stands as high as the river. In the bent one, which faces the stream, it stands ${f(A.HR)} millimetres higher. How fast is the river?`, DR = `The river runs at ${f(C.vR, 2)} metres per second.`;
/* a glass tube in the stream: x its middle, up to y0, the river's surface ys, its water at yw, down to y1; bent: its mouth looks to the left */
const pipe = (x, r, y0, yw, y1, bent) => bent ? `<path class="water" d="M${x - r} ${yw}H${x + r}V${y1}Q${x + r} ${y1 + 2 * r} ${x - r} ${y1 + 2 * r}H${x - 5 * r}V${y1}H${x - r}Z"/><path class="top" d="M${x - r} ${yw}h${2 * r}"/><path class="glass" d="M${x - r} ${y0}V${y1}H${x - 5 * r}M${x + r} ${y0}V${y1}Q${x + r} ${y1 + 2 * r} ${x - r} ${y1 + 2 * r}H${x - 5 * r}"/>`
  : `<rect x="${x - r}" y="${yw}" width="${2 * r}" height="${y1 - yw}" class="water"/><path class="top" d="M${x - r} ${yw}h${2 * r}"/><path class="glass" d="M${x - r} ${y0}V${y1}M${x + r} ${y0}V${y1}"/>`;
P.river = svg(480, 316, LR, `${cue(0, `${water(6, 150, 468, 300)}<path class="air slow" d="M14 190H120M14 258H60M330 200H466M330 246H466"/>${pipe(178, 11, 20, 150, 238)}${pipe(286, 11, 20, 84, 228, true)}`)}
  ${cue(1, `<path class="dash" d="M190 150H330M300 84H330"/>${span(322, 84, 150)}${txt(338, 124, `${f(A.HR)} mm`, 'tw b')}`)}
  ${cue(2, `${spd(24, 112, 224)}<g class="q0">${txt(24, 180, 'V = ?', 'tv b')}</g><g class="q1">${txt(24, 180, `${f(C.vR, 2)} m/s`, 'tv b')}</g>`)}`, { done: DR });
P.riverShort = short(105, LR, `${cue(0, `${water(0, 50, 280, 102)}<path class="air slow" d="M190 66H278M190 88H278"/>${pipe(110, 5, 3, 50, 82)}${pipe(164, 5, 3, 22, 80, true)}`)}${cue(1, `<path class="dash" d="M116 50H184M170 22H184"/>${span(180, 22, 50, 3)}${txt(188, 41, `${f(A.HR)} mm`, 'tw b')}`)}
  ${cue(2, `${spd(6, 66, 84)}<g class="q0">${txt(6, 72, 'V = ?', 'tv b')}</g><g class="q1">${txt(6, 72, `${f(C.vR, 2)} m/s`, 'tv b')}</g>`)}`, { done: DR });
const LA = `The aircraft’s nose on the runway. The tube reads ${f(A.READ / 1000, 2)} kilopascals above the air around it. How fast does the aircraft roll?`, DA = `The aircraft rolls at ${f(C.vA, 1)} metres per second.`, rd = `+ ${f(A.READ / 1000, 2)} kPa`;
P.run = svg(480, 300, LA, `${cue(0, `<path class="ax" d="M6 262H474"/><g data-obj="aircraft">${nose(214, 158, 1.26)}</g>${probe(196, 204, 1.26)}<path class="air fast" d="M6 204H166M6 228H150"/>`)}
  ${cue(1, `<circle cx="184" cy="204" r="13" class="bar"/><path class="ln2" d="M180 188L150 162"/>${txt(20, 152, rd, 'tp b')}`)}
  ${cue(2, `<path class="dash" d="M282 186V70H146"/><circle cx="84" cy="70" r="56" class="body"/><g class="q0">${txt(84, 80, '?', 'tv big', 'middle')}</g><g class="q1">${dial(84, 70, 56, .72)}${txt(152, 56, `${f(C.vA, 1)} m/s`, 'tv big')}</g>`)}`, { done: DA });
P.runShort = short(105, LA, `${cue(0, `<path class="ax" d="M0 98H280"/><g data-obj="aircraft">${nose(164, 52, .58)}</g>${probe(152, 74, .58)}<path class="air fast" d="M0 74H132M0 86H126"/>`)}${cue(1, `<circle cx="146" cy="74" r="6" class="bar"/>${txt(66, 62, rd, 'tp b')}`)}
  ${cue(2, `<circle cx="30" cy="32" r="28" class="body"/><g class="q0">${txt(30, 37, '?', 'tv b', 'middle')}</g><g class="q1">${dial(30, 32, 28, .72)}${txt(66, 22, `${f(C.vA, 1)} m/s`, 'tv b')}</g>`)}`, { done: DA });
})();
