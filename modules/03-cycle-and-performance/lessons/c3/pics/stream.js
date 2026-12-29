/* c3 pictures · the fuel's power as one stream, to scale, that splits twice. One frame and one data-stage for the family: the
   stream keeps its place from step to step. P.first: fuel power → power added to the air, and heat. P.askTh: how large is the
   added share? P.second: added power → thrust power, and the wake. P.askOv: the two shares, and the whole. */
(function () {
'use strict';
const C = window.C3, P = window.C3P, { cue, txt, svg, hatchDef, arrow, engine, f } = P;
const S = 5.6, Y = 66, hF = C.fuel * S, hA = C.add * S, hP = C.push * S, hW = hA - hP, hH = C.heat * S;
const X0 = 8, X1 = 122, X2 = 300, yH = Y + hA + 30, yW = Y + hP + 12, n = v => v.toFixed(1), two = v => `${f(v, 2)} MW`;
const WAKE = `M${X2} ${n(Y + hP)}C${X2 + 18} ${n(Y + hP)} ${X2 + 12} ${n(yW)} ${X2 + 30} ${n(yW)}H420V${n(yW + hW)}H${X2 + 30}C${X2 + 12} ${n(yW + hW)} ${X2 + 18} ${n(Y + hA)} ${X2} ${n(Y + hA)}Z`;
const band = { fuel: `<rect data-k="fuel" x="${X0}" y="${Y}" width="${X1 - X0}" height="${n(hF)}" class="tint"/><rect x="${X0}" y="${Y}" width="${X1 - X0}" height="${n(hF)}" class="ln2"/>`,
  add: `<path data-k="add" d="M${X1} ${Y}H${X2}V${n(Y + hA)}H${X1}Z" class="tint"/><path d="M${X1} ${Y}H${X2}M${X1} ${n(Y + hA)}H${X2}" class="ln2"/>`,
  heat: `<path data-k="heat" d="M${X1} ${n(Y + hA)}C${X1 + 34} ${n(Y + hA)} ${X1 + 22} ${n(yH)} ${X1 + 56} ${n(yH)}H${X2}V${n(yH + hH)}H${X1 + 56}C${X1 + 22} ${n(yH + hH)} ${X1 + 34} ${n(Y + hF)} ${X1} ${n(Y + hF)}Z" fill="url(#c3h)"/><path d="M${X1} ${n(Y + hA)}C${X1 + 34} ${n(Y + hA)} ${X1 + 22} ${n(yH)} ${X1 + 56} ${n(yH)}H${X2}V${n(yH + hH)}H${X1 + 56}C${X1 + 22} ${n(yH + hH)} ${X1 + 34} ${n(Y + hF)} ${X1} ${n(Y + hF)}" class="ln2"/>`,
  push: `<path data-k="push" d="M${X2} ${Y}H440V${Y - 9}L474 ${n(Y + hP / 2)}L440 ${n(Y + hP + 9)}V${n(Y + hP)}H${X2}Z" class="solid pu"/>`,
  wake: `<path class="wk" d="${WAKE}"/><path data-k="wake" d="M${X2} ${n(Y + hP)}C${X2 + 18} ${n(Y + hP)} ${X2 + 12} ${n(yW)} ${X2 + 30} ${n(yW)}H420V${n(yW + hW)}H${X2 + 30}C${X2 + 12} ${n(yW + hW)} ${X2 + 18} ${n(Y + hA)} ${X2} ${n(Y + hA)}Z" fill="url(#c3h)"/><path d="M${X2} ${n(Y + hP)}C${X2 + 18} ${n(Y + hP)} ${X2 + 12} ${n(yW)} ${X2 + 30} ${n(yW)}H420V${n(yW + hW)}H${X2 + 30}C${X2 + 12} ${n(yW + hW)} ${X2 + 18} ${n(Y + hA)} ${X2} ${n(Y + hA)}" class="ln2"/>` };
const pair = (x, y, a, b) => `${txt(x, y, a, 'k')}${txt(x, y + 26, b, 'b')}`;
const lab = { fuel: pair(X0, 24, 'fuel', two(C.fuel)), add: pair(X1 + 24, 24, 'added to the air', two(C.add)), heat: pair(X2 + 12, yH + hH / 2 - 6, 'left as heat', two(C.heat)), push: pair(X2 + 24, 24, 'thrust power', two(C.push)), wake: pair(X2 + 12, yW + hW + 26, 'left in the wake', two(C.wake)) };
const O = { stage: 'stream', defs: hatchDef('c3h') }, H = 262;

P.first = svg(480, H, `The fuel’s ${f(C.fuel, 2)} megawatts as one stream, to scale. ${f(C.add, 2)} megawatts are added to the air as motion. The other ${f(C.heat, 2)} leave as heat.`,
  `${band.fuel}${lab.fuel}<g class="jets">${cue(1, `${engine(150, 140, 50)}${arrow(240, 140, 350, 140)}${txt(362, 148, 'core jet', 'b')}`)}${cue(2, `${arrow(226, 104, 300, 104)}${arrow(226, 176, 300, 176)}${txt(312, 112, 'bypass jet', 'b')}`)}</g>${cue(3, `<g class="rise">${band.add}</g>`)}${cue(4, lab.add)}${cue(5, `<g class="rise">${band.heat}</g>${lab.heat}`)}`, { ...O, css: 'svg.c3.c3:has([data-at="3"].at) .jets{display:none}' });   // the two jets show while the voice names them; then the stream takes their place
P.askTh = svg(480, H, `The fuel’s ${f(C.fuel, 1)} megawatts, and the ${f(C.add, 2)} megawatts added to the air. The added share is the question.`,
  `${band.fuel}${txt(X0, 24, 'fuel', 'k')}${band.add}${lab.add}${band.heat}${txt(X2 + 12, yH + hH / 2 + 8, 'left as heat', 'k')}<g class="q0">${txt(X2 + 24, Y + hA / 2 + 12, '? %', 'big')}</g><g class="q1">${txt(X2 + 24, Y + hA / 2 + 12, `${f(100 * C.th, 1)} %`, 'big')}</g>`,
  { ...O, done: `${f(100 * C.th, 1)} percent of the fuel’s power is added to the air.` });
/* Practise's own figures: the same stream with names only. No values (the problem has its own), no sentence cues */
const SK = 'A sketch: the widths are ESN 011’s, not this problem’s.';
P.heatStill = svg(480, 236, `The fuel’s power as one stream. Part of it is added to the air as motion. The rest leaves as heat. ${SK}`,
  `${band.fuel}${txt(X0, 50, 'fuel power')}${band.add}${txt(X1 + 38, 50, 'added to the air', 'b')}${band.heat}${txt(X2 + 12, yH + hH / 2 + 8, 'left as heat', 'k')}`, O);
P.chainStill = svg(480, 236, `The fuel’s power as one stream. Part of it is added to the air as motion, and the rest leaves as heat. Of the added part, most is thrust power, and the rest is left in the wake. ${SK}`,
  `${band.fuel}${txt(X0, 50, 'fuel power')}${band.add}${txt(X1 + 38, 50, 'added', 'b')}${band.heat}${txt(X2 + 12, yH + hH / 2 + 8, 'left as heat', 'k')}${band.push}${txt(X2 + 12, 50, 'thrust power', 'b')}${band.wake}${txt(X2 + 12, yW + hW + 26, 'left in the wake', 'k')}`, O);
P.second = svg(480, H, `The added power splits again. One part is thrust power: it pushes the aircraft along. How large it is, is the question.`,
  `${band.fuel}${txt(X0, 24, 'fuel', 'k')}${band.add}${txt(X1 + 24, 24, 'added', 'k')}${txt(X1 + 24, 50, two(C.add), 'b')}${band.heat}${cue(2, `<g class="rise">${band.push}</g>${txt(X2 + 24, 24, 'thrust power', 'k')}`)}<g class="q0">${cue(2, txt(X2 + 24, 50, '? MW', 'b'))}</g><g class="q1">${txt(X2 + 24, 50, two(C.push), 'b')}${band.wake}${lab.wake}</g>`,
  { ...O, done: `${f(C.push, 2)} megawatts are thrust power. ${f(C.wake, 2)} megawatts are left in the wake, the air that still moves behind the engine.` });
P.askOv = svg(480, H, `The whole stream. The first job adds ${f(100 * C.th, 1)} percent of the fuel’s power to the air. The second turns ${f(C.push, 2)} megawatts of that into thrust power. The share that reaches the aircraft is the question.`,
  `${band.fuel}${txt(X0, 24, 'fuel', 'k')}${band.add}${txt(X1 + 24, 24, 'first job', 'k')}${txt(X1 + 24, 50, `${f(100 * C.th, 1)} %`, 'b')}${band.heat}${band.push}${band.wake}${txt(X2 + 24, 24, 'second job', 'k')}<g class="q0">${txt(X2 + 24, 50, two(C.push), 'b')}</g><g class="q1">${txt(X2 + 24, 50, `${f(100 * C.pr, 1)} %`, 'b')}</g>${txt(X2 + 12, 200, 'share of the fuel', 'k')}<g class="q0">${txt(X2 + 12, 236, '? %', 'big')}</g><g class="q1">${txt(X2 + 12, 236, `${f(100 * C.ov, 1)} %`, 'big')}</g>`,
  { ...O, done: `${f(100 * C.ov, 1)} percent of the fuel’s power reaches the aircraft as thrust power.` });
})();
