/* m4 · Watch: "The line a compressor must never cross". At most 4 minutes to listen; the learner corrects a flow, finds the surge margin, says where the
   point goes when the fuel jumps, derives how hot the gas is at surge, and computes it. Numbers: calc.js (JetRef, the course engine model's 30 % thrust
   point, and this lesson's own map). test/referee.mjs referees them. In one voice clip a step; step 8 (find:) stays silent until the learner has answered. */
(function () {
'use strict';
const LP = window.LP, M = window.M4, A = M.A, f = LP.f, P = window.M4P, L = M.LO, T = M.TO, E = M.end, p100 = v => v * 100;
const q = Math.sqrt(L.T25 / M.Tref), d = L.P25 / M.Pref, qT = Math.sqrt(T.T25 / M.Tref), dT = T.P25 / M.Pref, n = E.p / L.PR * L.wc / E.w, keep = 1 - A.SHOW_B, wx = +T.wc.toFixed(1), kT = T.PR / (wx * Math.sqrt(T.tau)), lineX = kT * L.wc * Math.sqrt(L.tau);
const SRC = ['ESN 011 at take-off and at 30 % of its take-off thrust, at sea level and standing still: the course’s reference engine and the course engine model',
  `The map is this lesson’s own, not measured and not a fact about ESN 011: a surge margin of ${f(p100(A.SM_LO))} % at 30 % thrust and ${f(p100(A.SM_TO))} % at take-off, and speed lines that end at ${f(p100(A.END))} % of their working flow`,
  'NASA fact sheet FS-022, F-15 HIDEC, and An Overview of Integrated Flight-Propulsion Controls Flight Research on the NASA F-15 (NTRS 19950026589): the opening',
  'NASA, NTRS 19850007420: a fan with a surge margin of 22 %, of which 14 % is needed',
  'FAA, Turbofan Engine Malfunction Recognition and Response, final report, 2009: what the crew hears and sees',
  'MIT OpenCourseWare 16.50, lecture 25: rotating stall, surge and Greitzer’s B',
  'Saravanamuttoo, Rogers & Cohen, Gas Turbine Theory, ch. 5 and the chapters on off-design running'];
const tie = [['p|PR|v', 'a|÷|o', 'w|(w × √(T₄/T₂₅))|v', 'e|=|o', 'k|fixed|u']];
const T4r = LP.fr(['s|T₄ at surge|v'], ['n|T₄ now|v']);
const corrB = [['c|w|v', 'e|=|o', 'w|W|v', 'x|×|o', LP.fr(['t|√(T/288.15)|v'], ['p|P/101.325|v'])]];

const B = [
{ ch: 0, pic: P.hook, tone: ['serious', null, null, null, 'curious'],
  say: 'Our engine runs on the test stand, at 30 percent of its thrust. Now the test asks for full power, at once! The fuel can rise in a moment. But the heavy rotor needs a few seconds to speed up. So how much fuel is too much?',
  more: `At 30 % thrust, the high-pressure shaft turns at ${f(L.N2)} rpm. At take-off it turns at ${f(T.N2)} rpm. Heavy parts can’t gain that speed in a moment: the turbine must first give them the energy. A fuel valve has no such delay. So for a short time the engine burns fuel for a fast shaft while the shaft is still slow. This lesson is about that moment. How long it lasts is a question for another lesson.` },
{ ch: 0, pic: P.hook,
  ask: { guess: true, q: 'Too much fuel, too soon. What gives up first?', choices: ['The turbine’s metal: it gets too hot', 'The flame: it goes out', 'The air in the compressor: it turns back'], ans: 2,
    whyNot: ['That is a real limit too, but in this engine another one comes earlier.', 'Too little fuel puts a flame out more easily than too much.', ''],
    why: 'The air gives up first. NASA’s engine went over the same edge: its air turned back. Next: why.' },
  tone: 'curious', say: 'Guess first. Too much fuel, too soon: what gives up first?' },

{ ch: 1, pic: P.read,
  say: 'This is a compressor map. Across: how much air flows. Up: the pressure ratio. Each curve is one shaft speed. Close the exit a little, and you climb the curve: less flow, more pressure. At its end, the air turns back. Join all the ends, and you have the surge line.',
  more: 'The pressure ratio is the pressure behind the compressor divided by the pressure in front of it. On a test stand, a valve behind the compressor makes the exit smaller or larger. The shaft speed is held, so the point stays on one curve. Why is there an end? Unit m3 showed it: when each stage has to raise the pressure too much, the slow layer of air on the blades turns back. With less flow, the air meets the blades at a steeper angle, and that brings the moment closer. The curves of this map are ours, made for this lesson. Real maps look like it, but every compressor has its own.' },
{ ch: 1, pic: P.day, eq: corrB, eqDone: [[...corrB[0].slice(0, 2), `r|${f(L.wc, 1)} kg/s|n`]],
  eqAt: { 0: [['c|corrected flow w|v', 'e|=|o', 'h|?|u']], 2: corrB },
  ask: { q: `At 30 % thrust, ${f(L.W, 2)} kg/s of air reach our high-pressure compressor, at ${f(L.T25, 1)} K and ${f(L.P25, 1)} kPa. The standard day has ${f(M.Tref, 2)} K and ${f(M.Pref, 3)} kPa. What is the corrected flow?`, num: L.wc, tol: 0.3, unit: 'kg/s',
    vals: [['W', L.W, 'kg/s'], ['T', L.T25, 'K'], ['P', L.P25, 'kPa']],
    hints: ['Two ratios, each today’s value over the standard day’s. The temperature ratio goes under a square root.', `√(${f(L.T25, 1)} ÷ ${f(M.Tref, 2)}) is ${f(q, 4)}. The pressure ratio is ${f(L.P25, 1)} ÷ ${f(M.Pref, 3)} = ${f(d, 3)}. Multiply by the first, divide by the second.`],
    traps: [[L.W * q * d, 'Divide by the pressure ratio: squeezed air packs more kilograms into the same room.'], [L.W / q / d, 'Multiply by the square root of the temperature ratio.'], [L.W * q * q / d, 'Take the square root of the temperature ratio.'], [L.W / d, 'You left out the temperature.'], [L.W * q, 'You left out the pressure.']],
    why: `${f(L.W, 2)} × ${f(q, 4)} ÷ ${f(d, 3)} = ${f(L.wc, 1)} kg/s. The booster has already squeezed this air, so the corrected flow is smaller than the measured one.` },
  tone: ['encouraging', null, null, null, null, null, 'curious'],
  say: 'On a hot day, air is thinner. So we correct the flow to a standard day. Multiply by the square root of the temperature, over the standard one. Then divide by the pressure, over the standard one. The shaft speed is only divided by that root. Now one map fits every day! What is our corrected flow?',
  more: `What decides how the air meets a blade is its speed compared with the speed of sound. The speed of sound goes with the square root of the temperature. So the same point on the map means the same Mach numbers in the compressor, on a hot day, on a mountain, or behind a booster. The corrected shaft speed at 30 % thrust is ${f(L.N2)} rpm ÷ ${f(q, 4)} = ${f(L.nc)} rpm. And the rule works backwards. At take-off, our map gives a corrected flow of ${f(wx, 1)} kg/s. The air in front of the compressor has ${f(T.T25, 1)} K and ${f(T.P25, 1)} kPa: that is √(${f(T.T25, 1)} ÷ ${f(M.Tref, 2)}) = ${f(qT, 4)} and ${f(dT, 3)}. So the measured flow is ${f(wx, 1)} × ${f(dT, 3)} ÷ ${f(qT, 4)} = ${f(wx * +dT.toFixed(3) / +qT.toFixed(4), 1)} kg/s. T and P are totals, measured in front of the compressor.` },
{ ch: 1, pic: P.tie, eq: tie,
  eqAt: { 0: [['p|PR|v']], 2: tie, 4: [[`a|${f(T.PR, 2)}|n`, 'x|×|o', LP.fr([`b|${f(L.wc, 1)}|n`], [`c|${f(wx, 1)}|n`]), 'y|×|o', LP.fr([`d|√${f(L.tau, 3)}|n`], [`g|√${f(T.tau, 3)}|n`]), 'e|=|o', `r|${f(lineX, 1)}|n`]] },
  say: 'Behind the burner, the turbine’s nozzles are choked. They can’t take more flow, unless the pressure rises. So in steady running, they tie the pressure ratio to the flow and the gas temperature. Each steady speed gives one point. Join them: that is the working line.',
  more: `PR is the pressure ratio, w the corrected flow, T₄ the gas temperature behind the burner and T₂₅ the air temperature in front of the compressor. The sum on the board, step by step: at take-off PR is ${f(T.PR, 2)}, w is ${f(wx, 1)} kg/s and T₄ ÷ T₂₅ is ${f(T.tau, 3)}. At 30 % thrust, w is ${f(L.wc, 1)} kg/s and T₄ ÷ T₂₅ is ${f(L.tau, 3)}. So the new pressure ratio is ${f(T.PR, 2)} × (${f(L.wc, 1)} ÷ ${f(wx, 1)}) × √(${f(L.tau, 3)} ÷ ${f(T.tau, 3)}) = ${f(lineX, 1)}. The course engine model says ${f(L.PR, 2)}: our rule is within about 1 %. It leaves out the fuel’s mass and small changes of the pressure lost in the burner. Choked means that the gas reaches the speed of sound in the narrowest part, as in unit t2’s nozzle.` },
{ ch: 1, pic: P.margin, eq: [['m|margin|v', 'e|=|o', LP.fr(['s|PR surge|v', 'x|−|o', 'p|PR|v'], ['q|PR|v'])]], eqDone: [['m|margin|v', 'e|=|o', `r|${f(p100(M.sm))} %|n`]],
  eqAt: { 0: [['m|surge margin|v']], 2: [['m|margin|v', 'e|=|o', LP.fr(['s|PR surge|v', 'x|−|o', 'p|PR|v'], ['q|PR|v'])]] },
  ask: { q: `At our corrected flow, the compressor works at a pressure ratio of ${f(L.PR, 2)}. On this map it surges at ${f(M.sLO, 2)}. What is the surge margin, in percent?`, num: p100(M.sm), tol: 0.2, unit: '%',
    vals: [['PR', L.PR, ''], ['PR surge', M.sLO, '']],
    hints: ['First the gap: surge minus working.', `The gap is ${f(M.sLO, 2)} − ${f(L.PR, 2)} = ${f(M.sLO - L.PR, 2)}. Divide it by the working pressure ratio, then × 100.`],
    traps: [[p100(M.sLO - L.PR) / M.sLO, 'You divided by the surge value. Divide by the working value.'], [M.sm, 'That is the ratio. The question asks for percent: × 100.'], [p100(M.sLO / L.PR), 'That is surge as a percent of working. Take away 100.'], [M.sLO - L.PR, 'That is the gap. Divide it by the working pressure ratio.']],
    why: `(${f(M.sLO, 2)} − ${f(L.PR, 2)}) ÷ ${f(L.PR, 2)} = ${f(p100(M.sm))} %. It works backwards too: ${f(M.sLO, 2)} ÷ ${f(1 + A.SM_LO, 2)} = ${f(M.sLO / (1 + A.SM_LO), 2)}. That is the highest pressure ratio that keeps ${f(p100(M.sm))} %.` },
  tone: [null, null, null, null, 'encouraging'],
  say: 'The gap up to the surge line is the surge margin. Take the two pressure ratios at the same corrected flow. Subtract the working one from the surge one. Then divide by the working one. How large is our margin?',
  more: `At take-off, this map leaves ${f(p100(A.SM_TO))} %. So the reserve is smaller at low power, and low power is where a fast start begins. Other books define the margin in other ways: at the same shaft speed, or with the change of the flow in it as well. So always ask which margin a number means. This course uses the one here: at the same corrected flow, divided by the working value.` },

{ ch: 2, pic: P.power, tone: ['curious'],
  say: 'Now, more fuel! The gas gets hotter at once, so the turbine gives more power than the compressor takes. This spare power will speed up the shaft. But for now, the shaft still turns at the old speed.',
  more: `In steady running, the turbine gives just what the compressor takes, and the speed stays the same. More spare power means a quicker start. The bars are drawn for gas at ${f(M.JUMP)} K: the spare power is then ${f(p100(M.to.spare))} % of what the turbine gave before. For this we take the pressure ratio across the turbine as unchanged, because the flow behind it is choked too, and we leave out the small losses in the bearings.` },
/* the learner says where the point goes; the explanation (and "Explain again") waits for that tap: kit/fun/find.js */
{ ch: 2, pic: P.climb, find: 'Your turn first: where does our point go?',
  eq: [['a|hotter gas|v', 'b|→|o', 'c|?|u']], eqDone: [['a|hotter gas|v', 'b|→|o', 'p|PR ↑|v', 'n|and|u', 'w|flow ↓|v']],
  ask: { q: 'The gas gets hotter at once. The shaft still turns at the old speed. Where does the point go on the map?', choices: ['Down its speed line, to more flow', 'Up its speed line, to less flow', 'Nowhere, until the shaft speeds up'], ans: 1,
    whyNot: ['More fuel doesn’t pull in more air at once. The nozzles behind the burner are choked: can they take more hot gas?', '', 'The shaft speed stays, so the point stays on its speed line. But it can move along it.'],
    hints: ['The shaft speed hasn’t changed. So the point can only move along its speed line.', 'Hot gas takes more room. Think of the nozzles, which are already full.'],
    why: 'Up the line: less flow, more pressure, closer to surge.' },
  say: 'Hot gas takes up more room, so less of it fits through the nozzles. Air piles up behind the compressor. The pressure rises, and the flow falls. So the point climbs its speed line, towards surge.',
  more: `At the same pressure, the flow through choked nozzles goes with 1 ÷ √T₄. Take gas that jumps from ${f(L.T4)} K to ${f(M.JUMP)} K. The root of the temperature ratio is ${f(Math.sqrt(M.JUMP / L.T4), 3)}. So PR ÷ w must grow by that factor. On this map, the point moves from ${f(L.PR, 2)} up to ${f(M.to.p, 2)}, and the corrected flow falls from ${f(L.wc, 1)} to ${f(M.to.w, 1)} kg/s. Later, when the shaft speeds up, the point moves to a faster speed line and comes back to the working line. In a real engine, the air behind the compressor needs a few hundredths of a second to pile up. We leave that out.` },
{ ch: 2, pic: P.rule, eq: [[T4r, 'e|=|o', 'h|?|u']], eqDone: [[T4r, 'e|=|o', 'r|((PRs/PR) × (w/ws))²|v']],
  eqAt: { 0: tie, 2: [[T4r, 'e|=|o', 'h|?|u']] },
  ask: { q: 'PR ÷ (w × √T₄) is the same now and at surge. Now, the point has PR and w. At surge, it has PRs and ws. Type T₄ at surge ÷ T₄ now.', expr: '((PRs/PR)*(w/ws))^2', placeholder: 'e.g. (… ÷ …)^2', vars: { PRs: [6, 26], PR: [5, 20], w: [20, 120], ws: [18, 110] },
    hints: ['Write the rule for both points: PR ÷ (w√T₄ now) = PRs ÷ (ws√T₄ at surge).', 'Get √(T₄ at surge ÷ T₄ now) on its own. It is (PRs ÷ PR) × (w ÷ ws). Then square it.'],
    traps: [['(PRs/PR)*(w/ws)', 'That is the square root of the temperature ratio. Square it.'], ['(PRs/PR)^2', 'The flow changes along the speed line too. Put w ÷ ws in.'], ['((PRs/PR)*(ws/w))^2', 'The flows are the wrong way round: less flow at surge leaves room for hotter gas.'], ['((PR/PRs)*(ws/w))^2', 'Inverted: at surge the gas is hotter than now, so the ratio is above 1.']],
    why: '√(T₄ at surge ÷ T₄ now) = (PRs ÷ PR) × (w ÷ ws). Square both sides.' },
  tone: [null, null, 'encouraging'],
  say: 'The nozzles fix one number: the pressure ratio, divided by the corrected flow and by the root of the gas temperature. It is the same now and at surge. So how many times hotter is the gas at surge? Type the temperature ratio.',
  more: 'T₂₅ is missing here, because it stays nearly the same: the fan in front of the compressor hasn’t changed its speed yet. So it cancels when you divide one point by the other. A short way uses only the surge margin: square 1 + margin. That way assumes that the flow stays the same, but along a speed line the flow falls. So use the end of the speed line. The surge margin is a safety number for steady running, not a point the engine goes to.' },
{ ch: 2, pic: P.edge, eq: [['s|T₄ at surge|v', 'e|=|o', 'h|?|u']], eqDone: [['s|T₄ at surge|v', 'e|=|o', `r|${f(M.T4s)} K|n`]],
  ask: { q: `On this map, our speed line ends at a pressure ratio of ${f(E.p, 2)} and a corrected flow of ${f(E.w, 2)} kg/s. Now the point has ${f(L.PR, 2)}, ${f(L.wc, 1)} kg/s and gas of ${f(L.T4)} K. How hot is the gas at surge?`, num: M.T4s, tol: 12, unit: 'K',
    vals: [['PR', L.PR, ''], ['PRs', E.p, ''], ['w', L.wc, 'kg/s'], ['ws', E.w, 'kg/s'], ['T₄', L.T4, 'K']],
    hints: ['Put the numbers into your formula: ((PRs ÷ PR) × (w ÷ ws))².', `(${f(E.p, 2)} ÷ ${f(L.PR, 2)}) × (${f(L.wc, 1)} ÷ ${f(E.w, 2)}) is ${f(n, 4)}. Square it, then multiply by ${f(L.T4)} K.`],
    traps: [[L.T4 * n, 'Square the ratio before you multiply by the temperature.'], [L.T4 * (E.p / L.PR) ** 2, 'You left out the flow: it falls along the speed line, so hotter gas still fits.'], [M.flat, 'That uses the surge margin, at the same flow. Use the end of the speed line: both numbers change there.'], [L.T4 * (E.p / L.PR * E.w / L.wc) ** 2, 'The flows are the wrong way round: flow now ÷ flow at surge.'], [n * n, 'That is the temperature ratio. Multiply it by the gas temperature now.'], [M.T4s - L.T4, 'That is how much hotter it gets. Add the gas temperature now.']],
    why: `${f(L.T4)} K × ${f(n, 4)}² = ${f(M.T4s)} K. ESN 011’s gas may have ${f(M.T_LIM)} K at take-off. So on this map, the compressor gives up long before the gas reaches that.` },
  tone: [null, null, null, 'encouraging'],
  say: `Our speed line ends at a corrected flow of ${f(E.w, 2)}. The pressure ratio there is ${f(E.p, 2)}. The gas is at ${f(L.T4)} kelvin now. How hot is it at surge?`,
  more: `The end of the speed line belongs to this lesson’s map: ${f(p100(A.END))} % of the working flow. With another shape, the answer moves by some tens of kelvin. The method stays. Three small things are left out: the mass of the extra fuel, the change of the pressure lost in the burner, and the time the air needs to pile up. An engine maker measures them, then stays well below the edge.` },

{ ch: 3, pic: P.stall, tone: ['serious'],
  say: 'What happens at the line? Sometimes a patch of stalled air runs around the ring. That is rotating stall. Or the whole flow turns back, with a very loud bang, and sometimes flames at both ends. That is surge. It can come again and again.',
  more: 'Stalled air no longer follows the blade. In rotating stall, the patch runs round more slowly than the blades, and the compressor still delivers some air. In surge, the squeezed air behind the compressor rushes out through the front, the pressure falls, the flow starts again, and it all repeats, several times in a second. The aircraft shakes and may turn a little to one side. It is rare, and pilots train for it: they pull the lever back, and most engines recover at once. One surge seldom does great harm. Many of them can overheat the turbine and break blades. Many aviation texts use the two words for the same event. We keep them apart. Whether a compressor does the one or the other depends on how much squeezed air stands behind it. That is a question in the exam depth.' },
{ ch: 3, pic: P.bleed, eq: [['s|T₄ at surge|v', 'x|÷|o', 'b|(1 − b)²|v']], eqAt: { 0: [['b|bleed b|v']], 2: [['s|T₄ at surge|v', 'x|÷|o', 'b|(1 − b)²|v']], 3: [[`a|${f(M.T4s)} K|n`, 'x|÷|o', `b|${f(keep, 2)}²|n`, 'e|=|o', `r|${f(M.T4b)} K|n`]] },
  ask: { q: 'So bleed moves surge away. Why not leave the valve open all the time?', choices: ['That air was squeezed with work, and then does no work in the turbine', 'The turbine would get too much air', 'The compressor would be closer to surge'], ans: 0,
    whyNot: ['', 'It is the other way round: with the valve open, the turbine gets less air.', 'It is the other way round: with the valve open, more air can leave the compressor, so surge is farther away.'],
    hints: ['Follow the air that leaves through the valve. What did it cost to squeeze it?', 'Only the air that goes on to the turbine gives work back.'],
    why: 'The compressor has done work on that air, and the turbine never gets it. So an open valve costs power and fuel. Engines open it for a start, then close it.' },
  tone: [null, null, null, null, 'curious'],
  say: `A bleed valve lets some air out before the burner. Less is left for the turbine, so the gas may be hotter. Divide the temperature at surge by the square of the share that stays. With ${f(p100(A.SHOW_B))} percent bleed, on this map, surge comes at ${f(M.T4b)} kelvin. But what does that air cost us?`,
  more: `b is the share of the compressor’s air that leaves. The nozzles get 1 − b of it. In the rule, put w × (1 − b) in place of w at surge. Then T₄ at surge is divided by (1 − b)²: ${f(M.T4s)} K ÷ ${f(keep, 2)}² = ${f(M.T4b)} K on this map. The valve does not move the end of the speed line. It lets the compressor pass more air than the nozzles can take. Many engines also turn the front vanes at low speed, which helps in another way.` },
{ ch: 3, pic: P.reserve,
  say: 'The reserve isn’t waste. Crosswind disturbs the air at the inlet. Worn blades lower the surge line. A fast lever pushes our point up. So the engine’s computer lets the fuel rise only as fast as the margin allows.',
  more: 'In the opening, NASA’s computer did a smart thing with this reserve. On a calm flight there is no crosswind to fear, so it used part of the margin for more thrust. That was the margin of the fan, and the point moved because the nozzle at the back closed a little. Ours is the margin of the high-pressure compressor, and the point moves because the gas gets hotter. The idea is the same. One NASA example, for a fan: a margin of 22 percent, of which 14 is needed for bad moments. An engine shop cares about the same number: clean, sharp blades and tight gaps at the tips keep the surge line high.' },
{ ch: 3, pic: P.close, card: { kick: 'Next', title: 'Practise, then start a worn engine', body: 'Correct flows, find surge margins and find how hot the gas may get, with fresh numbers each time. Then set the fuel and the bleed valve of a worn engine for the quickest safe start.', cta: { href: 'index.html#practise', label: 'Start practising ›' } },
  tone: 'warmly', say: 'So the line isn’t far away, and now you can find it. Practise first. Then give a worn engine full power, without the bang!' }
];

window.LESSON = {
  id: 'm4-watch', v: 2, title: 'The line a compressor must never cross', tag: 'm4 · Watch · 4 min to listen, about 14 with the questions',
  chapters: ['Full power, now!', 'Read the map', 'Too much fuel', 'Keep away from it'], steps: B, sources: SRC, back: 'index.html', backLabel: 'Back to the unit', keyHref: 'index.html#key',
  recap: ['A compressor map shows the corrected flow across and the pressure ratio up. Each curve is one shaft speed; their ends make the surge line.', 'Corrected flow = W√(T/288.15) ÷ (P/101.325). One map fits every day.', 'Surge margin = (PR at surge − PR) ÷ PR, at the same corrected flow.', 'More fuel makes the gas hotter before the shaft speeds up. The choked nozzles push the point up its speed line, towards surge.', 'T₄ at surge = T₄ × ((PRs/PR)(w/ws))². You derived it. Bleed divides it by (1 − b)², and costs power.'],
  next: { label: 'Next', title: 'start practising', href: 'index.html#practise' },
  calc: { N2: L.N2, N2T: T.N2, W: L.W, T25: L.T25, P25: L.P25, wc: L.wc, nc: L.nc, q, d, T25T: T.T25, P25T: T.P25, qT, dT, back: wx * +dT.toFixed(3) / +qT.toFixed(4), Tref: M.Tref, Pref: M.Pref, PRT: T.PR, wT: wx, tauT: T.tau, tauL: L.tau, lineX, PR: L.PR, sLO: M.sLO, sm: p100(M.sm), sm1: 1 + A.SM_LO, gap: M.sLO - L.PR, smT: p100(A.SM_TO), T4: L.T4, JUMP: M.JUMP, spare: p100(M.to.spare), jr: Math.sqrt(M.JUMP / L.T4), pj: M.to.p, wj: M.to.w, pe: E.p, we: E.w, n, T4s: M.T4s, lim: M.T_LIM, end: p100(A.END), b: p100(A.SHOW_B), keep, T4b: M.T4b, share: p100(L.share) },
  /* 1 %: how near our rule comes to the model (referee.mjs); 22 and 14: NASA's example; 1: the surge temperature ratio's 1 + margin; 100: percent; 2: powers and units m2, t2 */
  lit: [0, 1, 2, 14, 22, 30, 100],
  asserts: [['the start is at 30 % thrust', Math.abs(L.F / T.F - 0.3) < 0.001], ['the compressor surges before the gas reaches its take-off temperature', M.T4s < M.T_LIM - 100], ['after the jump the point is higher, at less flow, and not yet at surge', M.to.p > L.PR && M.to.w < L.wc && M.JUMP < M.T4s], ['the short way at constant flow is too hot', M.flat > M.T4s + 40],
    ['the rule is within about 1 % of the model', Math.abs(lineX / L.PR - 1) < 0.0125], ['the margin is smaller at low power', A.SM_LO < A.SM_TO], ['with bleed, surge comes later, still below the limit', M.T4b > M.T4s && M.T4b < M.T_LIM], ['the turned rule gives the working point back', Math.abs(M.sLO / (1 + A.SM_LO) - L.PR) < 0.005]],
  referee: []
};
})();
