/* t4 pictures · P.hook (steps 1 and 2; also beside Check, Practise and Do): the nose of an airliner on the runway, its tube, and a dial. P.end (step 13): the same
   nose, its tube filled with still air and the dial at the speed of step 9. */
(function () {
'use strict';
const C = window.T4, P = window.T4P, { cue, txt, svg, short, spd, nose, probe, dial, f } = P;
const strip = (y, x0, x1, step = 60) => `<path class="ax" d="M${x0} ${y}H${x1}"/><path class="ax t4-run" stroke-dasharray="${step / 2} ${step / 2}" d="M${x0} ${y + 10}H${x1}"/>`;
const CSS = `@media (prefers-reduced-motion:no-preference){svg.t4.t4 .t4-run{animation:t4run .8s linear infinite}svg.t4.t4 .t4-hand{animation:t4hand 4s cubic-bezier(.3,0,.5,1) both}}@keyframes t4run{to{stroke-dashoffset:-60}}@keyframes t4hand{from{transform:rotate(-168deg)}}`;
const L = 'The nose of ESN 011’s aircraft on the runway, seen from the side. A thin tube sits low on the nose, open to the front. A line runs from it to a dial in the cockpit, and the dial’s hand climbs.';
/* tags for the shared layout check: data-obj names an object (the tube is a part of the aircraft), and a label says data-by for the object it stands beside */
const by = (o, h) => h.replace('<text ', `<text data-by="${o}" `), obj = (o, h) => `<g data-obj="${o}">${h}</g>`, tube = (...a) => obj('aircraft', obj('tube', probe(...a)));
const still = s => s.replace(/ t4-hand/, '');
P.hook = svg(480, 300, L, `${cue(0, `${strip(262, 6, 474)}<g data-obj="aircraft">${nose(214, 158, 1.26)}</g>`)}
  ${cue(1, `${obj('dial', dial(80, 74, 56, .72, 't4-hand'))}${by('dial', txt(80, 158, 'speed', 'k', 'middle'))}`)}
  ${cue(2, `<path class="dash" d="M262 186V74H142"/>${tube(196, 204, 1.26)}${by('tube', txt(186, 212, 'the tube', 'b', 'end'))}`)}`, { css: CSS });
P.hookShort = short(105, L, `${cue(0, `${strip(94, 0, 280, 30)}<g data-obj="aircraft">${nose(164, 52, .58)}</g>`)}
  ${cue(1, `${obj('dial', dial(30, 32, 28, .72, 't4-hand'))}${by('dial', txt(64, 18, 'speed', 'k'))}`)}${cue(2, `<path class="dash" d="M182 66V32H64"/>${tube(152, 74, .58)}${by('tube', txt(146, 79, 'the tube', 'b', 'end'))}`)}`, { css: CSS });
const LE = `The same nose. The air in front of the tube stands still and pushes harder there, and the dial shows ${f(C.A.VTO)} metres per second.`;
P.end = svg(480, 300, LE, `${strip(262, 6, 474)}<g data-obj="aircraft">${nose(214, 158, 1.26)}</g>${probe(196, 204, 1.26)}
  ${cue(1, `<path class="air" d="M6 204H150"/><circle cx="184" cy="204" r="13" class="bar"/>${txt(6, 244, 'the air stops', 'tp b w')}`)}${cue(0, `<path class="dash" d="M262 186V74H142"/>${still(dial(80, 74, 56, .72, 't4-hand'))}${txt(152, 60, `${f(C.A.VTO)} m/s`, 'tv big w')}`)}`, { css: CSS + 'svg.t4.t4 text.w{font-size:30px}' });
P.endShort = short(105, LE, `${strip(94, 0, 280, 30)}<g data-obj="aircraft">${nose(164, 52, .58)}</g>${probe(152, 74, .58)}
  ${cue(1, `<path class="air" d="M0 74H128"/><circle cx="146" cy="74" r="6" class="bar"/>${txt(0, 90, 'the air stops: a push', 'tp b')}`)}${cue(0, `${still(dial(30, 32, 28, .72, 't4-hand'))}${txt(66, 26, `${f(C.A.VTO)} m/s`, 'tv b')}`)}`, { css: CSS });
})();
