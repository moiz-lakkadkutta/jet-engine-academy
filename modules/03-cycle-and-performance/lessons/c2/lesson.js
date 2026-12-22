/* c2 · Watch: "Squeeze first, then burn". Plan v2: at most 4 minutes to listen, the learner derives a line, every number
   computed. Numbers: calc.js (JetRef take-off + declared assumptions). check.mjs enforces calc/lit, asserts and the M1C
   classes; test/referee.mjs checks the ideal loop by a second route and against the engine model's stations. */
(function () {
'use strict';
const LP = window.LP, C = window.C2, f = LP.f, P = window.C2P, L = C.L, H = C.H;
const EX = f(C.k, 4), K2 = f(C.T2, 2), T3 = f(L.T3), PCT = f(C.etaPct, 1), GOAL = f(100 * C.A.GOAL);
const SRC = ['ESN 011 numbers: JetRef (kit/reference/), take-off: pressure ratio, combustor exit temperature, fuel flow; fuel heating value 43.1 MJ/kg'.replace('43.1', f(C.LHV, 1)),
  'Assumptions: the International Standard Atmosphere at sea level; a perfect cycle (no losses), cold-air cp and γ all the way round, fuel mass ignored',
  'Saravanamuttoo et al., Gas Turbine Theory, ch. 2 (shaft power cycles); Cumpsty and Heyes, Jet Propulsion, ch. 4; Çengel and Boles, Thermodynamics, the chapter on gas power cycles'];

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
  say: `Follow one kilogram of air through a perfect core. First, squeeze it: the air gets hot before any fuel burns. Then burn the fuel, at that same high pressure. Then let the hot gas expand, pushing as it goes, back down to the outside pressure. Last, it leaves still warm, and the sky cools it.`,
  more: `Each side of the loop is a part you know. The compressors squeeze. The combustor burns. The turbines and the nozzle let the gas expand. The last side is the sky’s: the exhaust mixes away, and fresh cool air comes in at the front. Engineers call this loop the ideal Brayton cycle. Up the page is temperature. Along the page is entropy, s, which grows when heat goes in. A perfect squeeze adds no heat, so its line goes straight up.` },
{ ch: 1, pic: P.squeeze,
  eq: [['a|T₃|v', 'e|=|o', 'b|T₂|v', 'x|×|o', `r|r<sup>${EX}</sup>|v`]],
  ask: { q: `The air starts at T₂ = ${K2} K. ESN 011 squeezes it to ${f(C.OPR)} times the pressure, r = ${f(C.OPR)}. With no losses, T₃ = T₂ × r^${EX}. How hot is the air after the squeeze, in kelvin?`, num: L.T3, tol: 2, unit: 'K',
    vals: [['T₂', C.T2, 'K'], ['pressure ratio r', C.OPR, ''], ['exponent', C.k, '']],
    hints: ['The pressure ratio goes to a small power first, then multiplies the temperature.', `Type ${f(C.OPR)}^${EX} in the calculator, then multiply by T₂.`],
    traps: [[L.tau, 'That is how many times hotter the air gets. Multiply it by the starting temperature.'], [L.T3 - C.K0, 'That is in °C. The question asks for kelvin.'], [L.T3 - C.T2, 'That is only the rise. Give the temperature itself.'], [C.T2 * C.OPR, `The pressure goes up ${f(C.OPR)} times, but the temperature goes up much less. Raise ${f(C.OPR)} to the power ${EX} first.`],
      [C.T2 * C.OPR * C.k, `${EX} is a power, not a multiplier: ${f(C.OPR)}^${EX}.`], [(C.T2 - C.K0) * L.tau, 'Use kelvin for T₂: a temperature ratio only works from absolute zero.']],
    why: `${f(C.OPR)}^${EX} = ${f(L.tau, 3)}, and ${K2} K × ${f(L.tau, 3)} = ${T3} K, or ${f(L.T3 - C.K0)} °C, with no fuel burned yet. ESN 011’s real compressors deliver ${f(C.T3real, 1)} K. They need more work than perfect ones, and that extra work ends up as heat in the air. Unit c5 does those losses.` },
  tone: 'encouraging', say: 'Your turn. How hot does the squeeze alone make the air?' },

{ ch: 2, pic: P.books,
  eq: [['w|w|v', 'e|=|o', 'i|q<sub>in</sub>|v', 'm|−|o', 'o|q<sub>out</sub>|v']],
  eqAt: { 0: [['w|w|v', 'e|=|o', 'q|?|o']], 1: [['i|q<sub>in</sub>|v', 'e|=|o', 'c|cp(T₄ − T₃)|v']], 2: [['o|q<sub>out</sub>|v', 'e|=|o', 'd|cp(T₉ − T₂)|v']], 3: [['w|w|v', 'e|=|o', 'i|q<sub>in</sub>|v', 'm|−|o', 'o|q<sub>out</sub>|v']] },
  say: `Now do the books for that kilogram. The fire adds heat, from the squeezed temperature up to the flame’s. The exhaust throws heat away, all the way down to the outside air. What goes in and is not thrown away has become work.`,
  more: `Heating a kilogram costs cp for each kelvin, and here cp is ${f(C.cp, 4)} kJ/(kg·K). Heat in: ${f(C.cp, 4)} × (${f(L.T4, 1)} − ${f(L.T3, 1)}) = ${f(L.qin)} kJ. The expansion divides the temperature by the same ${f(L.tau, 3)} the squeeze multiplied it by, so the gas leaves at T₉ = ${f(L.T9)} K. Heat thrown away: ${f(C.cp, 4)} × (${f(L.T9, 1)} − ${f(L.T2, 1)}) = ${f(L.qout)} kJ. The rest, ${f(L.w)} kJ, is work. On this diagram, area is heat, so you can see the shares.` },
{ ch: 2, pic: P.eff,
  eq: [['n|η|v', 'e|=|o', 'w|work ÷ heat in|v', 'e2|=|o', 'q|?|o']],
  more: 'Efficiency, η (eta), is the share of the heat in that becomes work. Work is heat in minus heat out. Divide both by heat in and you get 1 minus a fraction. cp is on the top and the bottom of that fraction, so it cancels.',
  ask: { q: 'Efficiency η is the work divided by the heat in. Heat in is cp(T₄ − T₃). Heat thrown away is cp(T₉ − T₂). Type η using the four temperatures.', expr: '1 - (T9 - T2)/(T4 - T3)', placeholder: 'e.g. 1 − (…)/(…)', vars: { T2: [220, 310], T3: [500, 950], T4: [1300, 2000], T9: [400, 900] },
    hints: ['η = (heat in − heat out) ÷ heat in = 1 − heat out ÷ heat in.', 'cp cancels. Put T₉ − T₂ over T₄ − T₃, each in brackets.'],
    traps: [['(T9 - T2)/(T4 - T3)', 'That is the share thrown away. The share that becomes work is 1 minus this.'], ['1 - (T4 - T3)/(T9 - T2)', 'Inverted: heat out goes on top, heat in goes below.'], ['1 - T9 - T2/T4 - T3', 'Brackets: divide the whole difference T₉ − T₂ by the whole difference T₄ − T₃.'], ['1 - T2/T4', 'That is Carnot’s limit, for heat that all goes in at T₄. Here the heat goes in along the way, from T₃ up to T₄.'], ['1 - T9/T4', 'Those are two temperatures, not two heats. Each heat is a difference: T₄ − T₃ in, T₉ − T₂ out.'], ['(T4 - T3) - (T9 - T2)', 'That is the work (without cp). Now divide it by the heat in, T₄ − T₃.']],
    why: 'η = 1 − (T₉ − T₂)/(T₄ − T₃). The next step makes it much shorter.' },
  tone: 'encouraging', say: 'Your turn. Type the share of the heat that becomes work.' },
{ ch: 2, pic: P.cancel,
  eq: [['n|η|v', 'e|=|o', '1|1|n', 'm|−|o', `r|1/r<sup>${EX}</sup>|v`]],
  eqAt: { 0: [['n|η|v', 'e|=|o', '1|1|n', 'm|−|o', 'x|(T₉ − T₂)/(T₄ − T₃)|v']], 1: [['a|T₃/T₂|v', 'e|=|o', 'b|T₄/T₉|v']], 3: [['n|η|v', 'e|=|o', '1|1|n', 'm|−|o', 'y|T₂/T₃|v']], 4: [['n|η|v', 'e|=|o', '1|1|n', 'm|−|o', `r|1/r<sup>${EX}</sup>|v`]] },
  tone: ['curious'],
  say: `Here is the surprise. The squeeze multiplies the temperature, and the expansion divides it by the same number. So the flame temperature cancels out. What is left is the outside temperature over the squeezed temperature. That depends on one thing only: how hard you squeeze.`,
  more: `Call that number τ (tau): τ = r^${EX}, which is ${f(L.tau, 3)} for ESN 011. Then T₉ = T₄/τ and T₂ = T₃/τ. So T₉ − T₂ = (T₄ − T₃)/τ. The heat thrown away is always the heat in divided by τ, whatever the flame temperature. That leaves η = 1 − 1/τ, and 1/τ is T₂/T₃. A bigger pressure ratio makes τ bigger and the wasted share smaller.` },
{ ch: 2, pic: P.eta,
  eq: [['n|η|v', 'e|=|o', '1|1|n', 'm|−|o', `r|1/r<sup>${EX}</sup>|v`]],
  ask: { q: `η = 1 − 1/r^${EX}. ESN 011’s pressure ratio at take-off is ${f(C.OPR)}. What percentage of the heat could a perfect core turn into work?`, num: C.etaPct, tol: 0.25, unit: '%',
    vals: [['pressure ratio r', C.OPR, ''], ['exponent', C.k, '']],
    hints: [`Work out ${f(C.OPR)}^${EX} first. You met it when you squeezed the air.`, 'Then 1 minus 1 over that number, times 100 for a percentage.'],
    traps: [[C.lostPct, 'That is the share thrown away. Take it from 100 %.'], [L.eta, 'That is the fraction. Multiply by 100 for a percentage.'], [100 * (1 - 1 / C.OPR), `You divided by the pressure ratio itself. Raise it to the power ${EX} first.`], [100 * (1 - C.T2 / C.T4), 'That uses the flame temperature, Carnot’s limit. The flame temperature cancelled: use the pressure ratio.'], [100 * (L.tau - 1), `η = 1 − 1 ÷ ${f(C.OPR)}^${EX}: divide 1 by that number, then subtract.`]],
    why: `1 − 1 ÷ ${f(L.tau, 3)} = ${f(L.eta, 3)}, so ${PCT} %. Of the ${f(C.Q, 1)} MW fire, a perfect core could turn ${f(C.Qwork, 1)} MW into work. The other ${f(C.Qlost, 1)} MW leaves in the exhaust. A real core does worse, because its parts are not perfect.` },
  say: 'So, back to the fire. What share could ESN 011 turn into work, at best?' },

{ ch: 3, pic: P.hotter,
  ask: { q: `Keep the pressure ratio at ${f(C.OPR)}, but make the flame ${f(C.A.HOTTER)} K hotter. In the perfect loop, what happens to the efficiency?`, choices: ['It rises: a hotter fire is a better fire', 'It stays the same', 'It falls: more heat is thrown away'], ans: 1,
    hints: ['Look at the formula you just used. Is the flame temperature in it?'],
    whyNot: ['This is the usual guess. But the flame temperature cancelled out of η: only the pressure ratio is left.', '', 'More heat is thrown away, but more heat goes in too, in the same proportion.'],
    why: `It stays at ${PCT} %. The loop gets bigger, but the shares stay the same. What the hotter flame buys is work from each kilogram: ${f(H.w)} kJ instead of ${f(L.w)} kJ. So a smaller, lighter core can do the same job. In a real engine, with losses, a hotter flame does raise the efficiency a little (unit c5).` },
  tone: 'curious', say: 'Now make the flame hotter, with the same squeeze. Is the loop more efficient?' },
{ ch: 3, pic: P.curves,
  eq: [['a|T₃|v', 'e|=|o', 'b|√(T₂T₄)|v']],
  eqAt: { 0: [[`r|r|v`, 'q|?|o']], 1: [['n|η|v', 'e|=|o', '1|1|n', 'm|−|o', `r|1/r<sup>${EX}</sup>|v`]], 3: [['w|w|v', 'e|=|o', 'i|q<sub>in</sub>|v', 'm|−|o', 'o|q<sub>out</sub>|v']], 4: [['a|T₃|v', 'e|=|o', 'b|√(T₂T₄)|v']] },
  say: `So why not squeeze for ever? Each extra squeeze buys less than the one before. It also makes the air reach the flame hotter, which leaves less room to add heat. So the work from each kilogram peaks, then falls. At the peak, the squeezed air and the exhaust are equally hot. ESN 011 sits past its peak: it gives up ${f(C.workGiven, 1)} percent of the work to waste less fuel.`,
  more: `At the peak T₃ = T₉. Since T₃/T₂ = T₄/T₉, that means T₃² = T₂T₄, so T₃ = √(T₂T₄). For ESN 011 that is √(${f(C.T2, 2)} × ${f(C.T4, 1)}) = ${f(C.T3pk)} K, a pressure ratio of ${f(C.rPk, 1)}. Squeeze less and the exhaust wastes heat. Squeeze more and there is little room left to burn fuel. The top of the curve is flat, so going on to ${f(C.OPR)} costs little work and lifts the efficiency from ${f(100 * C.PK.eta, 1)} % to ${PCT} %.` },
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
    hotter: C.A.HOTTER, wH: H.w, T3pk: C.T3pk, rPk: C.rPk, etaPk: 100 * C.PK.eta, given: C.workGiven, goal: 100 * C.A.GOAL, eta10: 100 * C.loop(10).eta },
  lit: [0, 1, 2, 3, 4, 9, 10, 20, 40, 60, 100],
  asserts: [['the best share is about two thirds', C.etaPct > 60 && C.etaPct < 70], ['the hotter flame leaves the efficiency unchanged', Math.abs(H.eta - L.eta) < 1e-12], ['the hotter flame gives more work per kilogram', H.w > L.w],
    ['ESN 011 sits past the peak of work per kilogram', C.OPR > C.rPk && L.w < C.PK.w], ['at the peak the squeezed air and the exhaust are equally hot', Math.abs(C.PK.T3 - C.PK.T9) < 1e-6],
    ['the real compressor exit is hotter than the ideal one', C.T3real > L.T3], ['heat in is heat out plus work', Math.abs(L.qin - L.qout - L.w) < 1e-9]],
  referee: []   // the ideal loop has no counterpart in the engine model (which has losses): test/referee.mjs checks it by a second route
};
})();
