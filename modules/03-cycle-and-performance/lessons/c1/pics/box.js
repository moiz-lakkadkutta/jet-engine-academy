/* c1 pictures · the control volume. P.box: a box drawn round an engine, riding with it; each second ṁ kg of air
   crosses in at V₀ and out at Vj, and the air pushes the engine forward by the momentum it gains. P.names: the same box
   with the two terms named, gross thrust (out) and ram drag (in). P.end: same push, different throw: ESN 011's big gentle
   jet beside a turbojet that throws only the core's air. Symbols only in P.box and P.names: no numbers yet. */
(function () {
'use strict';
const C = window.C1, P = window.C1P, { cue, arr, txt, engine, G, f } = P;
const BX0 = 46, BX1 = 380, BY0 = 60, BY1 = 240;
const box = `<rect x="${BX0}" y="${BY0}" width="${BX1 - BX0}" height="${BY1 - BY0}" rx="10" class="box"/>`;
const inA = [110, 150, 190].map(y => arr(2, y, 62, y, 'air')).join(''), outA = arr(330, 150, 470, 150, 'air') + arr(266, 112, 350, 112, 'air') + arr(266, 188, 350, 188, 'air');
const force = arr(300, 276, 160, 276, 'net');   // the net force: the same heavy ink as the hook's net arrow
/* the in-label sits under the box (as P.names's ṁV₀ does), clear of the box's edge */
const BOXL = 'A dashed box drawn round an engine, riding along with it. Each second, ṁ kilograms of air cross into the box at the flight speed V₀ and leave it at the jet speed Vj, faster. The air pushes the engine forward with a force F.';
const boxPic = c => P.svg(BOXL,
  `${engine({ dim: true })}${c(0, null, `${box}${txt(BX0 + 6, BY0 - 10, 'a box that rides with the engine', 'n')}`)}
  ${c(1, 1, `${inA}${txt(2, 268, 'ṁ at V₀', 'air')}`)}
  ${c(2, 1, `${outA}${txt(392, 136, 'ṁ at Vj', 'air')}`)}
  ${c(3, 2, `${force}${txt(310, 282, 'F on the engine', 'net')}`)}`, { frame: true, stage: 'box' });
/* P.box draws the parts in with the voice (data-at). P.boxYou is the same box, already drawn, for the question that follows:
   the voice points (data-hi) at the air's momentum in and out ("mass times speed"), then at the force ("the momentum gained") */
P.box = boxPic((at, hi, h) => cue(at, null, h));
P.boxYou = boxPic((at, hi, h) => cue(null, hi, h));
/* .told: the two names wait for the tap that this step asks for (fun/quiet.js) */
P.names = P.svg('The same box. The momentum leaving each second, ṁVj, is the gross thrust. The momentum arriving each second, ṁV₀, is the ram drag. Net thrust F is gross thrust minus ram drag.',
  `${engine({ dim: true })}${box}
  ${cue(null, 0, `${outA}${txt(392, 136, 'ṁVj', 'fwd')}<g class="told">${txt(392, 176, 'gross', 'fwd sm')}${txt(392, 200, 'thrust', 'fwd sm')}</g>`)}
  <g data-hi="3">${cue(null, 1, `${inA}${txt(2, 268, 'ṁV₀', 'drag')}<g class="told">${txt(2, 294, 'ram drag', 'drag sm')}</g>`)}</g>
  ${cue(null, 2, `${force}${txt(310, 282, 'net F = ṁVj − ṁV₀', 'net')}`)}`, { frame: true, stage: 'box' });

/* same push, different throw: two jets that make the same net thrust at the same flight speed, to one speed scale.
   The inlet square's area is to scale with how much air each throws (side ∝ √ṁ); each mass label sits under its own square
   and each speed just right of its own arrow tip. The wake sentence points at the fast core-only jet */
{
  const S = 0.16, xe = 100, yA = 84, yB = 214, SA = 80, SB = SA * Math.sqrt(C.Wc / C.W2);
  const jetA = `${arr(xe, yA, xe + C.VjAll * S, yA, 'air')}`;
  const jetB = `${arr(xe, yB, xe + C.VjCore * S, yB, 'air')}`;
  P.end = P.svg(`Same push, different throw. Both make ${f(C.FnRef / 1000, 1)} kN at cruise. Top: all of ESN 011's ${f(C.W2, 1)} kg/s thrown at ${f(C.VjAll)} m/s. Bottom: only the core's ${f(C.Wc, 1)} kg/s, which must be thrown at ${f(C.VjCore)} m/s.`,
    `${txt(10, 30, `same push: ${f(C.FnRef / 1000, 1)} kN`, 'n hd')}
    ${cue(1, null, `<rect x="${xe - SA}" y="${yA - SA / 2}" width="${SA}" height="${SA}" rx="12" class="core"/>${jetA}${txt(xe + C.VjAll * S + 12, yA + 9, `${f(C.VjAll)} m/s`, 'air big')}${txt(xe - SA, yA + SA / 2 + 30, `${f(C.W2, 1)} kg/s, gently`, 'air big')}`)}
    ${cue(2, null, `<g data-hi="3"><rect x="${(xe - SB).toFixed(1)}" y="${(yB - SB / 2).toFixed(1)}" width="${SB.toFixed(1)}" height="${SB.toFixed(1)}" rx="5" class="core"/>${jetB}</g>${txt(xe + C.VjCore * S + 12, yB + 9, `${f(C.VjCore)} m/s`, 'air big')}${txt(xe - SA, yB + SB / 2 + 30, `${f(C.Wc, 1)} kg/s, hard`, 'air big')}`)}`, { w: 480, h: 268 });
}
})();
