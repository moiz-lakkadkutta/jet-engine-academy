/* c2 · Watch: "Squeeze first, then burn". Plan v2: at most 4 minutes to listen, the learner derives a line, every number
   computed. Numbers: calc.js (JetRef take-off + declared assumptions). check.mjs enforces calc/lit, asserts and the M1C
   classes; test/referee.mjs checks the ideal loop by a second route and against the engine model's stations. */
(function () {
'use strict';
const LP = window.LP, C = window.C2, f = LP.f, P = window.C2P, L = C.L, H = C.H;
const EX = f(C.k, 4), K2 = f(C.T2, 2), T3 = f(L.T3), PCT = f(C.etaPct, 1), GOAL = f(100 * C.A.GOAL);
const SRC = ['ESN 011 numbers: JetRef (kit/reference/), take-off: pressure ratio, combustor exit temperature, fuel flow; fuel heating value 43.1 MJ/kg'.replace('43.1', f(C.LHV, 1)),
  'Assumptions: the International Standard Atmosphere at sea level; a perfect cycle (no losses), cold-air cp and γ all the way round, fuel mass ignored',
  'Saravanamuttoo et al., Gas Turbine Theory, ch. 2 (shaft power cycles); Walsh and Fletcher, Gas Turbine Performance (cp of real air); Cumpsty and Heyes, Jet Propulsion, ch. 4; Çengel and Boles, Thermodynamics, the chapter on gas power cycles'];

const B = [
{ ch: 0, pic: P.hook, tone: ['warmly', null, null, null, 'curious'],
  say: `At take-off, ESN 011 burns ${f(C.Wf, 2)} kilograms of fuel every second. That is a fire of ${f(C.Q)} megawatts. Light the same fire in the open air, and you get hot air but no work. Inside the engine, part of the heat becomes work. How much could even a perfect engine turn into work?`,
  more: `Burning fuel gives heat: ${f(C.Wf, 3)} kg/s × ${f(C.LHV, 1)} MJ/kg = ${f(C.Q)} MW. Work is the useful part: it turns the fan and speeds up the air. A bonfire warms the air around it and pushes nothing along. An engine does something to the air before it lights the fire, and something after. This unit finds what, and how large the useful share can ever be.` },
{ ch: 0, pic: P.hook,
  ask: { guess: true, q: 'With no losses anywhere, how much of the fire’s heat could ESN 011’s core turn into work?', choices: ['About a third', 'About two thirds', 'Nearly all of it'], ans: 1,
    whyNot: ['Real engines manage less than the perfect limit, so this is a sensible guess. The perfect limit is higher.', '', 'Even with no friction and no leaks, the exhaust must leave hot. That heat is lost to the sky.'],
    why: 'The best share is about two thirds. It is not all of it, even with perfect parts: the exhaust has to leave, and it leaves hot. What sets the share is the next question.' },
  tone: 'encouraging', say: 'Guess first. How much could become work, at best?' },

{ ch: 1, pic: P.loop,
  say: `Follow one kilogram of air. Squeeze it, and it gets hot before any fuel burns. Burn fuel at that high pressure: heat goes in, so entropy, the bottom axis, grows. Let the hot gas expand, pushing as it goes. It leaves still hot, and the sky cools it.`,
  more: `Each side of the loop is a part you know. The compressors squeeze. The combustor burns. The turbines and the nozzle let the gas expand. The last side is the sky’s: the exhaust mixes away, and fresh cool air comes in at the front. Engineers call this loop the ideal Brayton cycle. Up the page is temperature. Along the page is entropy, s, which grows when heat goes in. A perfect squeeze adds no heat, so its line goes straight up.` },
{ ch: 1, pic: P.squeeze,
  eq: [['a|T₃|v', 'e|=|o', 'b|T₂|v', 'x|×|o', `r|r<sup>${EX}</sup>|v`]],
  eqAt: { 0: [['a|T₃|v', 'e|=|o', 'b|T₂|v', 'x|×|o', 'r|r<sup>power</sup>|v']], 1: [['p|the power|v', 'e|=|o', 'g|(γ − 1)/γ|v', 'h|=|o', `k|${EX}|v`]], 2: [['a|T₃|v', 'e|=|o', 'b|T₂|v', 'x|×|o', `r|r<sup>${EX}</sup>|v`]] },
  ask: { q: `ESN 011 stands still at take-off, so the air starts at T₂ = ${K2} K. The engine squeezes it to ${f(C.OPR)} times the pressure, r = ${f(C.OPR)}. With no losses, T₃ = T₂ × r^${EX}. How hot is the air after the squeeze, in kelvin?`, num: L.T3, tol: 2, unit: 'K',
    vals: [['T₂', C.T2, 'K'], ['pressure ratio r', C.OPR, ''], ['exponent', C.k, '']],
    hints: ['The pressure ratio goes to a small power first, then multiplies the temperature.', `Type ${f(C.OPR)}^${EX} in the calculator, then multiply by T₂.`],
    traps: [[L.tau, 'That is how many times hotter the air gets. Multiply it by the starting temperature.'], [C.T3real, 'That is the real compressor, with its losses. The question asks for a perfect squeeze.'], [L.T3 - C.K0, 'That is in °C. The question asks for kelvin.'], [L.T3 - C.T2, 'That is only the rise. Give the temperature itself.'], [C.T2 * C.OPR, `The pressure goes up ${f(C.OPR)} times, but the temperature goes up much less. Raise ${f(C.OPR)} to the power ${EX} first.`],
      [C.T2 * C.OPR * C.k, `${EX} is a power, not a multiplier: ${f(C.OPR)}^${EX}.`], [(C.T2 - C.K0) * L.tau, 'Use kelvin for T₂: a temperature ratio only works from absolute zero.']],
    why: `${f(C.OPR)}^${EX} = ${f(L.tau, 3)}, and ${K2} K × ${f(L.tau, 3)} = ${T3} K, or ${f(L.T3 - C.K0)} °C, with no fuel burned yet. ESN 011’s real compressors deliver ${f(C.T3real, 1)} K. They need more work than perfect ones, and that extra work leaves the air hotter. Unit c5 does those losses.` },
  tone: 'encouraging', say: 'Forty times the pressure does not make air forty times hotter. A small power links the two: gamma minus one, over gamma, where gamma belongs to the gas. Your turn. How hot does the squeeze alone make the air?',
  more: `Squeeze air quickly and it warms, because the squeeze puts work into it. How much it warms depends on the gas, through γ (gamma), which is ${f(C.g, 1)} for cool air. The power is (γ − 1)/γ = ${f(C.g - 1, 1)} ÷ ${f(C.g, 1)} = ${EX}. A power smaller than 1 makes a big ratio much smaller. So the temperature grows far less than the pressure.` },

{ ch: 2, pic: P.books,
  eq: [['w|w|v', 'e|=|o', 'i|q<sub>in</sub>|v', 'm|−|o', 'o|q<sub>out</sub>|v']],
  eqAt: { 0: [['w|work|v', 'e|=|o', 'q|heat in − heat out|v']], 1: [['q|heat|v', 'e|=|o', 'd|cp × temperature rise|v']], 2: [['i|q<sub>in</sub>|v', 'e|=|o', 'c|cp(T₄ − T₃)|v']], 3: [['o|q<sub>out</sub>|v', 'e|=|o', 'd|cp(T₉ − T₂)|v']], 4: [['w|w|v', 'e|=|o', 'i|q<sub>in</sub>|v', 'm|−|o', 'o|q<sub>out</sub>|v']] },
  say: `Now do the books. Warming one kilogram by one kelvin takes a fixed heat, called cp. The fire heats the squeezed air up to T four, the flame temperature. The exhaust carries heat away as it cools to the outside temperature. What is not thrown away has become work.`,
  more: `T₄ is the temperature of the mixed gas as it leaves the combustor. The burning itself is hotter still, but this is what leaves for the turbine. (The perfect loop has no cooling air. In the real ESN 011, cooling air brings the gas down to ${f(C.T41)} K by the first spinning blades.) Heating a kilogram costs cp for each kelvin, and here cp is ${f(C.cp, 4)} kJ/(kg·K). Heat in: ${f(C.cp, 4)} × (${f(L.T4, 1)} − ${f(L.T3, 1)}) = ${f(L.qin)} kJ. The expansion divides the temperature by the same ${f(L.tau, 3)} the squeeze multiplied it by, so the gas leaves at T₉ = ${f(L.T9)} K. Heat thrown away: ${f(C.cp, 4)} × (${f(L.T9, 1)} − ${f(L.T2, 1)}) = ${f(L.qout)} kJ. The rest, ${f(L.w)} kJ, is work. On this diagram, area is heat, so you can see the shares.` },
{ ch: 2, pic: P.eff,
  eq: [['n|η|v', 'e|=|o', 'w|work ÷ heat in|v']],
  more: 'Efficiency, η (eta), is the share of the heat in that becomes work. Work is heat in minus heat out. Divide both by heat in and you get 1 minus a fraction. cp is on the top and the bottom of that fraction, so it cancels.',
  ask: { q: 'Efficiency η is the work divided by the heat in. Heat in is cp(T₄ − T₃). Heat thrown away is cp(T₉ − T₂). Type η using the four temperatures.', expr: '1 - (T9 - T2)/(T4 - T3)', placeholder: 'your formula', vars: { T2: [220, 310], T3: [500, 950], T4: [1300, 2000], T9: [400, 900] },
    hints: ['η = (heat in − heat out) ÷ heat in = 1 − heat out ÷ heat in.', 'cp cancels. Put T₉ − T₂ over T₄ − T₃, each in brackets.'],
    traps: [['(T9 - T2)/(T4 - T3)', 'That is the share thrown away. The share that becomes work is 1 minus this.'], ['1 - (T4 - T3)/(T9 - T2)', 'Inverted: heat out goes on top, heat in goes below.'], ['1 - (T9 - T2)/T4 - T3', 'Brackets: put T₄ − T₃ in brackets, so you divide by all of it.'], ['1 - T9 - T2/(T4 - T3)', 'Brackets: put T₉ − T₂ in brackets, so you divide all of it.'], ['1 - T9 - T2/T4 - T3', 'Brackets: divide the whole difference T₉ − T₂ by the whole difference T₄ − T₃.'], ['1 - T2/T4', 'That is Carnot’s limit, for heat that all goes in at T₄. Here the heat goes in along the way, from T₃ up to T₄.'], ['1 - T9/T4', 'That is true for a perfect loop, but show it from the two heats first: T₄ − T₃ in, T₉ − T₂ out.'], ['1 - T2/T3', 'That is true, and it is where the next step ends. Start from the two heats: T₄ − T₃ in, T₉ − T₂ out.'], ['(T4 - T3) - (T9 - T2)', 'That is the work (without cp). Now divide it by the heat in, T₄ − T₃.']],
    why: 'η = 1 − (T₉ − T₂)/(T₄ − T₃). The next step makes it much shorter.' },
  tone: 'encouraging', say: 'Your turn. Type the share of the heat that becomes work.' },
{ ch: 2, pic: P.same,
  eq: [['a|T₃/T₂|v', 'e|=|o', 'b|T₄/T₉|v', 'g|=|o', 't|τ|v']],
  eqAt: { 0: [['a|T₃/T₂|v', 'g|=|o', 't|τ|v']], 1: [['a|T₃/T₂|v', 'e|=|o', 'b|T₄/T₉|v', 'g|=|o', 't|τ|v']] },
  ask: { q: `The shared number is τ (tau), ${f(L.tau, 2)} here: T₃ = τ × T₂ and T₄ = τ × T₉. Use both to shorten η = 1 − (T₉ − T₂)/(T₄ − T₃). Type η using only T₂ and T₃.`, expr: '1 - T2/T3', placeholder: 'your formula', vars: { T2: [220, 310], T3: [500, 950] },
    hints: ['Take one from the other: T₄ − T₃ = τ × T₉ − τ × T₂ = τ × (T₉ − T₂). Put that under the line.', 'T₉ − T₂ is now above and below the line, so it cancels and leaves 1/τ. And τ = T₃/T₂.'],
    traps: [['T2/T3', 'That is the fraction: the share thrown away. η is 1 minus it.'], ['1 - T3/T2', 'Inverted: that is below zero. The fraction is 1/τ, the cold temperature over the hot one.'], ['T3/T2', 'That is τ itself. η is 1 − 1/τ.'], ['T3 - T2', 'That is a difference. The fraction left over is a ratio of the two.']],
    why: 'T₄ − T₃ = τ × (T₉ − T₂), so T₉ − T₂ cancels and the fraction is 1/τ. Since τ = T₃/T₂, that is T₂/T₃. So η = 1 − T₂/T₃: four temperatures became two.' },
  more: 'Look at the two upright lines. The left one is the squeeze: it takes T₂ up to T₃. The right one is the expansion: it takes T₄ down to T₉. Both cross the same two pressures, so both have the same temperature ratio. That one fact makes the long formula short.',
  say: 'The squeeze multiplies the temperature by a number we call tau. The expansion divides it by the same number. Your turn. Use that to make your formula shorter.' },
{ ch: 2, pic: P.cancel,
  eq: [['n|η|v', 'e|=|o', '1|1|n', 'm|−|o', `r|1/r<sup>${EX}</sup>|v`]],
  eqAt: { 0: [['n|η|v', 'e|=|o', '1|1|n', 'm|−|o', 'y|T₂/T₃|v']], 3: [['n|η|v', 'e|=|o', '1|1|n', 'm|−|o', `r|1/r<sup>${EX}</sup>|v`]] },
  tone: ['curious'],
  say: `Look at what is missing. The flame temperature has cancelled out. What is left is the outside temperature over the squeezed temperature. With one cp all the way round, that depends only on how hard you squeeze.`,
  more: `The shared number is τ (tau): τ = r^${EX}, which is ${f(L.tau, 3)} for ESN 011. The heat thrown away is always the heat in divided by τ, whatever the flame temperature. That leaves η = 1 − 1/τ, and 1/τ is T₂/T₃. A bigger pressure ratio makes τ bigger and the wasted share smaller.` },
{ ch: 2, pic: P.eta,
  eq: [['n|η|v', 'e|=|o', '1|1|n', 'm|−|o', `r|1/r<sup>${EX}</sup>|v`]],
  ask: { q: `η = 1 − 1/r^${EX}. ESN 011’s pressure ratio at take-off is ${f(C.OPR)}. What percentage of the heat could a perfect core turn into work?`, num: C.etaPct, tol: 0.25, unit: '%',
    vals: [['pressure ratio r', C.OPR, ''], ['exponent', C.k, '']],
    hints: [`Work out ${f(C.OPR)}^${EX} first. You met it when you squeezed the air.`, 'Then 1 minus 1 over that number, times 100 for a percentage.'],
    traps: [[C.lostPct, 'That is the share thrown away. Take it from 100 %.'], [L.eta, 'That is the fraction. Multiply by 100 for a percentage.'], [100 * (1 - 1 / C.OPR), `You divided by the pressure ratio itself. Raise it to the power ${EX} first.`], [100 * (1 - C.T2 / C.T4), 'That uses the flame temperature, Carnot’s limit. The flame temperature cancelled: use the pressure ratio.'], [100 * (L.tau - 1), `η = 1 − 1 ÷ ${f(C.OPR)}^${EX}: divide 1 by that number, then subtract.`]],
    why: `1 − 1 ÷ ${f(L.tau, 3)} = ${f(L.eta, 3)}, so ${PCT} %. Of the ${f(C.Q, 1)} MW fire, a perfect core could turn ${f(C.Qwork, 1)} MW into work. The other ${f(C.Qlost, 1)} MW leaves in the exhaust. Hot air takes more heat to warm than cold air. Count that, and perfect parts reach about ${f(C.etaReal)} %. Real parts lose more (unit c5).` },
  say: 'So, back to the fire. What share could ESN 011 turn into work, at best?' },

{ ch: 3, pic: P.hotter,
  ask: { q: `Keep the pressure ratio at ${f(C.OPR)}, but make the flame ${f(C.A.HOTTER)} K hotter. In the perfect loop, what happens to the efficiency?`, choices: ['It rises: a hotter fire is a better fire', 'It stays the same', 'It falls: more heat is thrown away'], ans: 1,
    hints: ['Look at the formula you just used. Is the flame temperature in it?'],
    whyNot: ['This is the usual guess. But the flame temperature cancelled out of η: only the pressure ratio is left.', '', 'More heat is thrown away, but more heat goes in too, in the same proportion.'],
    why: `It stays at ${PCT} %. The loop gets bigger, but the shares stay the same. What the hotter flame buys is work from each kilogram: ${f(H.w)} kJ instead of ${f(L.w)} kJ. So a smaller, lighter core can do the same job. In a real core, with losses, a hotter flame does raise the core’s efficiency a little (unit c5). The whole engine gains only if the extra work drives a bigger fan (unit c6).` },
  tone: 'curious', say: 'Now make the flame hotter, with the same squeeze. Is the loop more efficient?' },
/* the learner says first what happens to the work; the line (and "Explain again") waits for that tap: kit/fun/find.js, fun/quiet.js */
{ ch: 3, pic: P.curves, picNarrow: P.curvesNarrow, find: 'Your turn first: what happens to the work from each kilogram?',
  ask: { q: 'Keep the flame as it is, and squeeze harder and harder. What happens to the work you get from each kilogram of air?', choices: ['It keeps growing', 'It grows, then falls', 'It stays the same'], ans: 1,
    whyNot: ['The share keeps growing, but the share of what? Think how hot the air is when it reaches the flame.', '', 'That is what the flame did to the share. Here the squeeze changes, and with it the heat you can still add.'],
    hints: ['Work is a share of the heat you put in. The squeeze makes the share bigger. What does it do to the heat in?', 'The flame stays at the same temperature. The air arrives hotter and hotter. How much room is left to add heat?'],
    why: 'It grows, then falls. A bigger share of less and less heat gives less work in the end.' },
  eq: [['w|w|v', 'e|=|o', 'i|q<sub>in</sub>|v', 'm|−|o', 'o|q<sub>out</sub>|v']],
  eqAt: { 0: [['n|η|v', 'e|=|o', '1|1|n', 'm|−|o', `r|1/r<sup>${EX}</sup>|v`]], 3: [['w|w|v', 'e|=|o', 'i|q<sub>in</sub>|v', 'm|−|o', 'o|q<sub>out</sub>|v']] },
  say: `So why not squeeze for ever? Each extra squeeze buys less than the one before. The air also arrives at the flame already hotter, which leaves less room to add heat. So the work from each kilogram peaks, then falls slowly: the top is nearly flat.`,
  more: `Squeeze very little and almost all the heat leaves in the exhaust. Squeeze very hard and the air arrives nearly as hot as the flame, so there is little room left to burn fuel. The most work lies between. For ESN 011’s flame it is ${f(C.PK.w)} kJ from each kilogram, at a pressure ratio of ${f(C.rPk, 1)}.` },
{ ch: 3, pic: P.past, picNarrow: P.pastNarrow,
  eq: [['a|at the peak: T₃|v', 'e|=|o', 'b|√(T₂T₄)|v']],
  eqAt: { 0: [['a|T₃ × T₉|v', 'e|=|o', 'b|T₂ × T₄|v']], 1: [['a|2 + 8|v', 'g|&gt;|o', 'b|4 + 4|v']], 2: [['a|at the peak: T₃|v', 'e|=|o', 'b|√(T₂T₄)|v']] },
  say: `Squeezed temperature times exhaust temperature is fixed. Two times eight and four times four both make sixteen, but two plus eight is the bigger sum. The work is most when the sum is least: when the two are equal. ESN 011 sits well past this perfect loop’s peak, but the top is flat.`,
  more: `Why equal? The work is w = cp(T₄ + T₂ − (T₃ + T₉)). T₂ and T₄ are fixed, so the work is most when T₃ + T₉ is least. The product T₃ × T₉ always equals T₂ × T₄. Two numbers with a fixed product have the smallest sum when they are equal: 2 × 8 and 4 × 4 both make 16, but 2 + 8 is 10 and 4 + 4 is 8. So T₃ = T₉ = √(T₂T₄). For ESN 011 that is √(${f(C.T2, 2)} × ${f(C.T4, 1)}) = ${f(C.T3pk)} K. Going on to ${f(C.OPR)} gives up ${f(C.workGiven, 1)} % of the work and lifts the efficiency from ${f(100 * C.PK.eta, 1)} % to ${PCT} %. Those are the numbers for this perfect loop: real losses move the peak (unit c5).` },
{ ch: 3, pic: P.end, card: { kick: 'Next', title: 'Practise, then design', body: 'Loops for the first jets, power stations, helicopter engines and helium turbines, with fresh numbers each time. Then find the gentlest squeeze that does ESN 011’s job.', cta: { href: 'index.html#practise', label: 'Start practising ›' } },
  tone: 'warmly',
  say: `Squeeze first, then burn. The squeeze sets the share of the fire that becomes work. The flame sets how much work each kilogram carries. Now practise on other engines, then find the gentlest squeeze that turns ${GOAL} percent into work.` }
];

window.LESSON = {
  id: 'c2-watch', v: 2, title: 'Squeeze first, then burn', tag: 'c2 · Watch · 4 min to listen, about 12 with the questions',
  chapters: [`A ${f(C.Q)} MW fire`, 'The loop', 'The books', 'Hotter, or harder?'], steps: B, sources: SRC, back: 'index.html', backLabel: 'Back to the unit', keyHref: 'index.html#key',
  recap: [`Squeeze, burn, expand, and let the sky cool it: the ideal Brayton cycle. A perfect squeeze alone takes the air to T₃ = T₂ × r^${EX}.`, `Its efficiency is η = 1 − 1/r^${EX}. You derived it. The flame temperature cancels out.`, 'A hotter flame gives more work from each kilogram, not a bigger share.', 'Squeeze harder and the share keeps climbing, but the work from each kilogram peaks at T₃ = √(T₂T₄).'],
  next: { label: 'Next', title: 'start practising', href: 'index.html#practise' },
  calc: { Wf: C.Wf, LHV: C.LHV, Q: C.Q, OPR: C.OPR, k: C.k, T2: C.T2, T3: L.T3, T3C: L.T3 - C.K0, T3real: C.T3real, T4: C.T4, T9: L.T9, tau: L.tau, cp: C.cp, qin: L.qin, qout: L.qout, w: L.w, eta: L.eta, etaPct: C.etaPct, Qwork: C.Qwork, Qlost: C.Qlost,
    hotter: C.A.HOTTER, wH: H.w, g: C.g, g1: C.g - 1, T3pk: C.T3pk, rPk: C.rPk, wPk: C.PK.w, etaPk: 100 * C.PK.eta, given: C.workGiven, goal: 100 * C.A.GOAL, etaReal: C.etaReal, T41: C.T41, eta10: 100 * C.loop(10).eta },
  lit: [0, 1, 2, 3, 4, 8, 9, 10, 16, 20, 40, 60, 80, 100, 400, 800],   // the last three with 40: axis ticks
  asserts: [['the best share is about two thirds', C.etaPct > 60 && C.etaPct < 70], ['the hotter flame leaves the efficiency unchanged', Math.abs(H.eta - L.eta) < 1e-12], ['the hotter flame gives more work per kilogram', H.w > L.w],
    ['ESN 011 sits past the peak of work per kilogram', C.OPR > C.rPk && L.w < C.PK.w], ['at the peak the squeezed air and the exhaust are equally hot', Math.abs(C.PK.T3 - C.PK.T9) < 1e-6],
    ['the real compressor exit is hotter than the ideal one', C.T3real > L.T3], ['squeezed and exhaust temperatures multiply to T2 × T4 at any squeeze', [5, 20, 60].every(r => Math.abs(C.loop(r).T3 * C.loop(r).T9 / (C.T2 * C.T4) - 1) < 1e-9)], ['heat in is heat out plus work', Math.abs(L.qin - L.qout - L.w) < 1e-9]],
  referee: []   // the ideal loop has no counterpart in the engine model (which has losses): test/referee.mjs checks it by a second route
};
})();
