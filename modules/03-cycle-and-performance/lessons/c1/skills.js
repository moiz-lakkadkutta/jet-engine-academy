/* Jet Engine Academy · unit c1 skills (plan v2 §3): the thrust equation. Loaded after the runtime
   (kit/lesson/skills-runtime.js, which documents the problem format and the rules). Skill ids are frozen.
   gen(r, o): o.first gives the Watch-like machine (a turbofan or turbojet at cruise), used for worked and guided items.
   Forces: N for small machines (a hose, a drone), kN for engines; every factor carries its unit (rule 4). */
(function () {
'use strict';
const K = window.JetSkillsRT;
const { sig, sigz, pick, cycle, span, rel } = K;
const S = {};
/* a running mission (kit/fun/short.js) says which type comes next: three types, easy to harder. Otherwise the worked example takes the first,
   and the rest come round in a cycle. The review page has no missions */
const pv = (key, a, o) => { const m = window.JetFun && window.JetFun.kind ? window.JetFun.kind(key, a) : -1, i = m >= 0 ? m : o && o.first ? 0 : -1; if (i < 0) return cycle(key, a);
  if (m >= 0) K.bags[key] = []; K.LASTV = key + ':' + i; K.LASTN = a.length; return a[i]; };
const kN = v => v / 1000;

/* ---------- c1.net: one jet, F = ṁ(Vj − V₀) ---------- */
S['c1.net'] = {
  title: 'Net thrust of one jet', unit: 'c1',
  gen(r, o) {
    const k = pv('c1.net', ['turbojet', 'jetski', 'hose', 'rocket', 'drone', 'mdot', 'vjet'], o);
    if (k === 'turbojet' || k === 'jetski') {
      const tj = k === 'turbojet';
      const m = tj ? span(r, 20, 120, 1) : span(r, 200, 350, 5), V0 = tj ? span(r, 150, 260, 1) : span(r, 8, 16, 1), Vj = tj ? span(r, 480, 800, 5) : span(r, 26, 35, 1);   // a jet-ski adds at most about 200 kW to its water
      const Fg = m * Vj, Fr = m * V0, F = Fg - Fr;
      const ctx = tj ? `A turbojet at cruise swallows ${sig(m)} kg/s of air while flying at ${sig(V0)} m/s, and throws it out at ${sig(Vj)} m/s (ignore the fuel). What is its net thrust, in kN?`
        : `A jet-ski’s pump takes in ${sig(m)} kg/s of water through the hull while the craft moves at ${sig(V0)} m/s, and throws it out of the back at ${sig(Vj)} m/s. What is the net thrust, in kN?`;
      return { m: 'moving', ctx, givens: [['mass flow ṁ', m, 'kg/s'], ['speed in V₀', V0, 'm/s'], ['jet speed Vj', Vj, 'm/s']],
        steps: [{ label: 'Gross thrust ṁVj', show: `${sig(m)} kg/s × ${sig(Vj)} m/s ÷ 1,000 N/kN`, v: kN(Fg), unit: 'kN', traps: [[Fg, 'That is in newtons. Divide by 1,000 for kN.']] },
                { label: 'Ram drag ṁV₀', show: `${sig(m)} kg/s × ${sig(V0)} m/s ÷ 1,000 N/kN`, v: kN(Fr), unit: 'kN', traps: [[Fr, 'That is in newtons. Divide by 1,000 for kN.'], [kN(Fg), 'That is ṁVj, the gross thrust. Ram drag uses the speed the flow arrives at, V₀.']] },
                { label: 'Net thrust', show: `${sig(kN(Fg))} kN − ${sig(kN(Fr))} kN`, v: kN(F), unit: 'kN', traps: [[kN(Fg + Fr), 'Ram drag pulls back: subtract it.']] }],
        ask: 'Net thrust F', ans: kN(F), unit: 'kN', tol: rel(kN(F), tj ? 0.006 : 0.008),   // jet-ski: room for both forces rounded to 3 figures
        traps: [[kN(Fg), `That is the gross thrust. The ${tj ? 'air' : 'water'} comes in already moving at ${sig(V0)} m/s: subtract the ram drag ṁV₀.`], [F, 'That is in newtons. Divide by 1,000 for kN.'], [kN(Fg + Fr), 'Ram drag pulls back: subtract ṁV₀, do not add it.'], [kN(m * (Vj - V0) ** 2 / 2), 'That is power (½ṁΔV², in kW), not force. Force is ṁ × (Vj − V₀).']],
        hints: ['F = ṁ(Vj − V₀): momentum out each second minus momentum in.', 'kg/s × m/s = N. Divide by 1,000 for kN.'],
        sense: tj ? `The jet is ${sig(Vj - V0)} m/s faster than the air arrived. Each kg/s of air gives ${sig(Vj - V0)} N of thrust.` : `Water is about 800 times denser than air, so even a slow water jet throws a lot of mass each second.` };
    }
    if (k === 'hose' || k === 'drone' || k === 'rocket') {
      if (k === 'rocket') {
        const m = span(r, 60, 420, 5), Ve = span(r, 2400, 3400, 10), V0 = span(r, 200, 900, 10), F = m * Ve;
        return { m: 'still', ctx: `A rocket engine burns ${sig(m)} kg/s of propellant it carries on board and throws the exhaust out at ${sig(Ve)} m/s. The rocket is climbing at ${sig(V0)} m/s. Ignore any pressure term. What is its thrust, in kN?`,
          givens: [['propellant flow ṁ', m, 'kg/s'], ['exhaust speed Vj', Ve, 'm/s'], ['climb speed', V0, 'm/s']],
          steps: [{ label: 'Momentum the propellant brings in each second (ram drag)', show: 'The propellant rides with the rocket: it arrives with no speed relative to the engine, so ṁV₀ = 0', v: 0, unit: 'kN', tol: 0.001, traps: [[kN(m * V0), 'The propellant is not swallowed from outside: it rides with the rocket, so it arrives with no speed relative to the engine. The ram drag is 0.'], [m * V0, 'The propellant rides with the rocket, so it brings no momentum in: the ram drag is 0.']] },
                  { label: 'Thrust ṁVj', show: `${sig(m)} kg/s × ${sig(Ve)} m/s ÷ 1,000 N/kN`, v: kN(F), unit: 'kN', traps: [[F, 'That is in newtons. Divide by 1,000 for kN.']] }],
          ask: 'Thrust F', ans: kN(F), unit: 'kN', tol: rel(kN(F), 0.006),
          traps: [[kN(m * (Ve - V0)), 'A rocket swallows no air: its propellant rides with it, so there is no ram drag to subtract.'], [F, 'That is in newtons. Divide by 1,000 for kN.'], [kN(m * V0), 'That is ṁV₀, a ram drag. A rocket swallows nothing from outside: its propellant rides along, so the ram drag is 0 and the thrust is ṁVj.']],
          hints: ['Ram drag is the momentum of what the engine takes in from outside. What does a rocket take in?', 'F = ṁVj, with ṁ in kg/s and Vj in m/s, then ÷ 1,000.'],
          sense: 'No ram drag, so a rocket’s thrust hardly changes with speed. That is why rockets suit very high speeds and jets do not.' };
      }
      const hose = k === 'hose', m = hose ? span(r, 4, 12, 0.5) : span(r, 3, 14, 0.5), Vj = hose ? span(r, 18, 35, 1) : span(r, 12, 32, 1), F = m * Vj;
      return { m: 'still', ctx: hose ? `A firefighter holds a hose that throws ${sig(m)} kg/s of water at ${sig(Vj)} m/s. The firefighter stands still. Use the firefighters’ rule of thumb: the nozzle reaction is ṁVj (the water already moving in the hose is ignored). How hard does the hose push back on their hands, in N?`
        : `A delivery drone hovers on one ducted fan that pulls in still air and throws ${sig(m)} kg/s of it down at ${sig(Vj)} m/s. What thrust holds it up, in N?`,
        givens: [['mass flow ṁ', m, 'kg/s'], ['jet speed Vj', Vj, 'm/s']],
        steps: [{ label: 'Speed of what comes in, V₀', show: hose ? 'By the rule of thumb, the water in the hose counts as arriving at rest: V₀ = 0' : 'Hovering, the air arrives from rest: V₀ = 0', v: 0, unit: 'm/s', tol: 0.001 },
                { label: 'Thrust ṁ(Vj − V₀)', show: `${sig(m)} kg/s × (${sig(Vj)} − 0) m/s`, v: F, unit: 'N' }],
        ask: 'Thrust F', ans: F, unit: 'N', tol: rel(F, 0.006),
        traps: [[F / 1000, 'The question asks for newtons: kg/s × m/s is already N.'], [m * Vj * Vj / 2, 'That is power (½ṁVj², in W), not force. Force is ṁ × Vj.'], [m * Vj * 9.81, 'No g here: kg/s × m/s is already a force in newtons.']],
        hints: ['Nothing arrives moving, so there is no ram drag: F = ṁVj.', 'kg/s × m/s = kg·m/s² = N.'],
        sense: hose ? `${sig(F)} N is the weight of about ${sig(F / 9.81, 2)} kg: a fire hose really does need firm hands.` : `${sig(F)} N holds up about ${sig(F / 9.81, 2)} kg.` };
    }
    // inverse: find the mass flow, or the jet speed, that gives a net thrust
    const tj = k === 'mdot', V0 = span(r, 150, 250, 1), Vj = span(r, 500, 850, 5), m = span(r, 30, 140, 1), F = kN(m * (Vj - V0));
    const Fr = Math.round(F * 10) / 10;
    if (tj) {
      const mm = Fr * 1000 / (Vj - V0);
      return { m: 'inv', ctx: `A turbojet must make ${sig(Fr)} kN of net thrust while flying at ${sig(V0)} m/s. Its jet leaves at ${sig(Vj)} m/s (ignore the fuel). How much air must it swallow each second?`,
        givens: [['net thrust F', Fr, 'kN'], ['flight speed V₀', V0, 'm/s'], ['jet speed Vj', Vj, 'm/s']],
        steps: [{ label: 'Speed added Vj − V₀', show: `${sig(Vj)} − ${sig(V0)} m/s`, v: Vj - V0, unit: 'm/s', traps: [[Vj + V0, 'The air arrives at V₀ already: the speed added is Vj − V₀.']] },
                { label: 'Mass flow ṁ = F ÷ (Vj − V₀)', show: `${sig(Fr)} kN × 1,000 N/kN ÷ ${sig(Vj - V0)} m/s`, v: mm, unit: 'kg/s' }],
        ask: 'Mass flow ṁ', ans: mm, unit: 'kg/s', tol: rel(mm, 0.006),
        traps: [[Fr * 1000 / Vj, 'That ignores the ram drag: divide by the speed added, Vj − V₀.'], [Fr / (Vj - V0), 'Convert kN to N first (× 1,000).'], [Fr * 1000 * (Vj - V0), 'Divide, do not multiply: ṁ = F ÷ (Vj − V₀).']],
        hints: ['F = ṁ(Vj − V₀). Get ṁ alone.', 'Use F in newtons: N ÷ (m/s) = kg/s.'],
        sense: `Each kilogram gains ${sig(Vj - V0)} m/s, so each kg/s gives ${sig(Vj - V0)} N of thrust.` };
    }
    const vj = V0 + Fr * 1000 / m;
    return { m: 'inv', ctx: `An engine swallows ${sig(m)} kg/s of air while flying at ${sig(V0)} m/s and must make ${sig(Fr)} kN of net thrust (ignore the fuel). How fast must its jet leave?`,
      givens: [['mass flow ṁ', m, 'kg/s'], ['flight speed V₀', V0, 'm/s'], ['net thrust F', Fr, 'kN']],
      steps: [{ label: 'Speed added F ÷ ṁ', show: `${sig(Fr)} kN × 1,000 N/kN ÷ ${sig(m)} kg/s`, v: Fr * 1000 / m, unit: 'm/s', traps: [[Fr / m, 'Convert kN to N first (× 1,000).']] },
              { label: 'Jet speed Vj = V₀ + F ÷ ṁ', show: `${sig(V0)} + ${sig(Fr * 1000 / m)} m/s`, v: vj, unit: 'm/s' }],
      ask: 'Jet speed Vj', ans: vj, unit: 'm/s', tol: rel(vj, 0.006),
      traps: [[Fr * 1000 / m, 'That is only the speed added. The air arrived at V₀ already: add it back.'], [Fr * 1000 / m - V0, 'Add V₀, do not subtract it: Vj = V₀ + F ÷ ṁ.']],
      hints: ['F = ṁ(Vj − V₀). First find Vj − V₀ = F ÷ ṁ.', 'Then add the flight speed back.'],
      sense: `The jet must leave ${sig(vj - V0)} m/s faster than the air arrived.` };
  }
};

/* ---------- c1.ram: gross thrust, ram drag and net ---------- */
S['c1.ram'] = {
  title: 'Gross thrust, ram drag and net', unit: 'c1',
  gen(r, o) {
    const k = pv('c1.ram', ['net', 'speed', 'gross', 'share'], o);
    const m = span(r, 150, 900, 5), Vj = span(r, 300, 420, 1), Fg = m * Vj;
    if (k === 'net') {
      const V0 = span(r, 200, 260, 1), Fr = m * V0, F = Fg - Fr;
      return { m: 'net', ctx: `A turbofan’s jets give ${sig(kN(Fg))} kN of gross thrust at cruise. It swallows ${sig(m)} kg/s of air while flying at ${sig(V0)} m/s. What is its net thrust, in kN?`,
        givens: [['gross thrust', kN(Fg), 'kN'], ['mass flow ṁ₀', m, 'kg/s'], ['flight speed V₀', V0, 'm/s']],
        steps: [{ label: 'Ram drag ṁ₀V₀', show: `${sig(m)} kg/s × ${sig(V0)} m/s ÷ 1,000 N/kN`, v: kN(Fr), unit: 'kN', traps: [[Fr, 'That is in newtons. Divide by 1,000 for kN.']] },
                { label: 'Net = gross − ram drag', show: `${sig(kN(Fg))} − ${sig(kN(Fr))} kN`, v: kN(F), unit: 'kN' }],
        ask: 'Net thrust', ans: kN(F), unit: 'kN', tol: rel(kN(F), 0.012),   // a small difference of two large forces: room for a ram drag rounded to 3 figures
        traps: [[kN(Fg + Fr), 'Ram drag pulls back: subtract it.'], [kN(Fg) - Fr, 'Units: the ram drag came out in N. Divide it by 1,000 before subtracting kN.'], [kN(Fr), 'That is the ram drag alone. Net = gross − ram drag.']],
        hints: ['Ram drag = ṁ₀V₀: the momentum the air brings in.', 'Net = gross − ram drag, both in kN.'],
        sense: `At cruise the ram drag (${sig(kN(Fr))} kN) cancels ${sig(100 * Fr / Fg, 2)} % of the gross thrust: net is ${sig(100 * F / Fg, 2)} % of gross.` };
    }
    if (k === 'speed') {
      const V0 = Vj / 2;
      return { m: 'speed', ctx: `An engine swallows ${sig(m)} kg/s and throws it out at ${sig(Vj)} m/s; take both as fixed. At what flight speed is its net thrust half of its thrust standing still?`,
        givens: [['mass flow ṁ', m, 'kg/s'], ['jet speed Vj', Vj, 'm/s']],
        steps: [{ label: 'Thrust standing still (V₀ = 0)', show: `${sig(m)} × ${sig(Vj)} ÷ 1,000`, v: kN(Fg), unit: 'kN' },
                { label: 'Half of it', show: `${sig(kN(Fg))} ÷ 2`, v: kN(Fg) / 2, unit: 'kN' },
                { label: 'V₀ where ṁ(Vj − V₀) is half: V₀ = Vj ÷ 2', show: `${sig(Vj)} m/s ÷ 2`, v: V0, unit: 'm/s' }],
        ask: 'Flight speed V₀', ans: V0, unit: 'm/s', tol: rel(V0, 0.006),
        traps: [[Vj, 'At V₀ = Vj the net thrust is zero, not half.'], [kN(Fg) / 2, 'That is the half thrust in kN. The question asks for the flight speed.']],
        hints: ['Standing still, F = ṁVj. Moving, F = ṁ(Vj − V₀).', 'Set ṁ(Vj − V₀) = ṁVj ÷ 2 and solve for V₀: ṁ cancels.'],
        sense: 'A real engine’s mass flow and jet speed rise with flight speed (ram compression), so its net thrust falls more slowly than this.' };
    }
    if (k === 'gross') {
      const V0 = span(r, 200, 260, 1), Fr = m * V0, F = Fg - Fr;
      const Fn = Math.round(kN(F) * 10) / 10, G = Fn + kN(Fr);
      return { m: 'gross', ctx: `A turbofan makes ${sig(Fn)} kN of net thrust while swallowing ${sig(m)} kg/s of air at ${sig(V0)} m/s. How much gross thrust do its jets give, in kN?`,
        givens: [['net thrust', Fn, 'kN'], ['mass flow ṁ₀', m, 'kg/s'], ['flight speed V₀', V0, 'm/s']],
        steps: [{ label: 'Ram drag ṁ₀V₀', show: `${sig(m)} kg/s × ${sig(V0)} m/s ÷ 1,000 N/kN`, v: kN(Fr), unit: 'kN' },
                { label: 'Gross = net + ram drag', show: `${sig(Fn)} + ${sig(kN(Fr))} kN`, v: G, unit: 'kN' }],
        ask: 'Gross thrust', ans: G, unit: 'kN', tol: rel(G, 0.006),
        traps: [[Fn - kN(Fr), 'Gross is bigger than net: add the ram drag back.', { diff: true }], [Fn + Fr, 'Units: the ram drag is in N. Divide by 1,000 before adding.']],
        hints: ['Net = gross − ram drag, so gross = net + ram drag.', 'Ram drag = ṁ₀V₀, ÷ 1,000 for kN.'],
        sense: `The gross thrust is ${sig(G / Fn, 2)} times the net thrust the aircraft gets.` };
    }
    const V0 = span(r, 200, 260, 1), Fr = m * V0, pct = 100 * Fr / Fg;
    return { m: 'share', ctx: `At cruise an engine swallows ${sig(m)} kg/s of air at ${sig(V0)} m/s, and its jets give ${sig(kN(Fg))} kN of gross thrust. What percentage of the gross thrust does the ram drag cancel?`,
      givens: [['mass flow ṁ₀', m, 'kg/s'], ['flight speed V₀', V0, 'm/s'], ['gross thrust', kN(Fg), 'kN']],
      steps: [{ label: 'Ram drag ṁ₀V₀', show: `${sig(m)} × ${sig(V0)} ÷ 1,000`, v: kN(Fr), unit: 'kN' },
              { label: 'Share of gross', show: `${sig(kN(Fr))} ÷ ${sig(kN(Fg))} × 100`, v: pct, unit: '%' }],
      ask: 'Ram drag ÷ gross thrust', ans: pct, unit: '%', tol: rel(pct, 0.006),
      traps: [[100 - pct, 'That is the share left as net thrust. The question asks what the ram drag cancels.'], [pct / 100, 'Times 100 for a percentage.'], [100 * Fg / Fr, 'Inverted: ram drag ÷ gross.']],
      hints: ['Ram drag = ṁ₀V₀.', 'Divide by the gross thrust, in the same units, × 100.'],
      sense: 'At cruise the ram drag cancels a large share of the gross thrust, because the air arrives at the flight speed: ESN 011’s cancels about 70 %.' };
  }
};

/* ---------- c1.two: a two-stream turbofan, fuel added to the core ---------- */
S['c1.two'] = {
  title: 'Net thrust of a turbofan', unit: 'c1', oneMethod: true,
  gen(r, o) {
    const k = pv('c1.two', ['airliner', 'regional', 'military'], o);
    const [W, B, V0, Vb, Vc] = k === 'airliner' ? [span(r, 300, 500, 1), span(r, 8, 12, 0.1), span(r, 225, 250, 1), span(r, 320, 360, 1), span(r, 380, 460, 1)]
      : k === 'regional' ? [span(r, 120, 260, 1), span(r, 4.5, 7.5, 0.1), span(r, 200, 235, 1), span(r, 300, 360, 1), span(r, 420, 520, 1)]
      : [span(r, 60, 120, 1), span(r, 0.3, 1.0, 0.05), span(r, 230, 280, 1), span(r, 480, 620, 5), span(r, 520, 700, 5)];
    const far = span(r, 0.018, 0.022, 0.001), Wc = W / (1 + B), Wb = W - Wc, Wf = far * Wc, W9 = Wc + Wf;
    const Gb = Wb * Vb, Gc = W9 * Vc, Fr = W * V0, F = Gb + Gc - Fr;
    const name = { airliner: 'An airliner turbofan', regional: 'A regional-jet turbofan', military: 'A low-bypass military turbofan (separate jets)' }[k];
    return { ctx: `${name} at cruise, ${sig(V0)} m/s: it swallows ${sig(W)} kg/s of air, bypass ratio ${sig(B)}. The bypass jet leaves at ${sig(Vb)} m/s. The core burns fuel at ${sig(far)} kg per kg of core air, and the core jet leaves at ${sig(Vc)} m/s. Take both nozzles as ideal: each expands its jet fully to the outside pressure, so there is no pressure term. Net thrust, in kN?`,
      givens: [['air in ṁ₀', W, 'kg/s'], ['bypass ratio', B, ''], ['fuel–air ratio f', far, 'kg/kg'], ['V₀', V0, 'm/s'], ['bypass jet V₁₉', Vb, 'm/s'], ['core jet V₉', Vc, 'm/s']],
      steps: [{ label: 'Core air ṁ₀ ÷ (1 + bypass ratio)', show: `${sig(W)} ÷ (1 + ${sig(B)})`, v: Wc, unit: 'kg/s', traps: [[W / B, 'The bypass ratio is bypass ÷ core, so the core is ṁ₀ ÷ (1 + bypass ratio).'], [W * B / (1 + B), 'That is the bypass air. The core takes ṁ₀ ÷ (1 + bypass ratio).']] },
              { label: 'Bypass air ṁ₁₉', show: `${sig(W)} − ${sig(Wc)}`, v: Wb, unit: 'kg/s' },
              { label: 'Core jet flow ṁ₉ = core air × (1 + f)', show: `${sig(Wc)} × (1 + ${sig(far)})`, v: W9, unit: 'kg/s' },
              { label: 'Gross thrust ṁ₁₉V₁₉ + ṁ₉V₉', show: `(${sig(Wb)} × ${sig(Vb)} + ${sig(W9)} × ${sig(Vc)}) ÷ 1,000`, v: kN(Gb + Gc), unit: 'kN' },
              { label: 'Net thrust = gross − ṁ₀V₀', show: `${sig(kN(Gb + Gc))} − ${sig(W)} × ${sig(V0)} ÷ 1,000`, v: kN(F), unit: 'kN', traps: [[kN(Gb + Gc - (W + Wf) * V0), 'The fuel is carried on board: it brings no ram drag. Use the air alone, ṁ₀V₀.']] }],
      ask: 'Net thrust F', ans: kN(F), unit: 'kN', tol: Math.max(rel(kN(F), 0.003), 0.5005 * 10 ** (Math.floor(Math.log10(kN(F))) - 2)),   // fuel in the ram drag is 0.2 to 0.9 % off: a wider tolerance marks it right. The 3-figure floor is the runtime's own, stated here so that its slip check sees it
      traps: [[kN(Gb + Gc), 'That is the gross thrust: subtract the ram drag ṁ₀V₀.'], [kN(Gb + Wc * Vc - Fr), 'You left out the fuel: the core jet carries the core air plus its fuel.'], [kN(Gb - Wb * V0), 'You left out the core jet.'], [kN(Gb + Gc - (W + Wf) * V0), 'The fuel is carried on board: it brings no ram drag. Use the air alone, ṁ₀V₀.'], [kN(Gb + Gc - Wb * V0), 'The core air arrived at V₀ too: the ram drag is all the air, ṁ₀V₀, not just the bypass air.'], [kN(W * B / (1 + B) * Vc + W / (1 + B) * (1 + far) * Vb - Fr), 'The speeds are swapped: the bypass air leaves at V₁₉, the core at V₉.']],
      hints: ['Split the air: core = ṁ₀ ÷ (1 + bypass ratio), bypass = the rest. Fuel adds f × core air to the core jet.', 'F = ṁ₁₉V₁₉ + ṁ₉V₉ − ṁ₀V₀, then ÷ 1,000 for kN.'],
      sense: `The bypass jet gives ${sig(100 * Gb / (Gb + Gc), 2)} % of the gross thrust.${k === 'military' ? ' At low bypass ratio the core jet matters much more.' : ' At high bypass ratio most of the push comes from the fan’s air.'}` };
  }
};

/* ---------- c1.pres: the pressure term of a choked nozzle ---------- */
S['c1.pres'] = {
  title: 'Pressure term of a choked nozzle', unit: 'c1',
  gen(r, o) {
    const k = pv('c1.pres', ['term', 'gross', 'net'], o);
    /* every problem is one consistent nozzle: pick the flight condition and the nozzle's total temperature and pressure;
       a choked convergent nozzle then leaves at its critical state (T* = Tt·2/(γ+1), p* = Pt/((γ+1)/2)^(γ/(γ−1)), V = √(γRT*)),
       and continuity fixes the exit area A = ṁ/(ρV) with ρ = p/(RT). Cold (fan) air γ = 1.4, hot (core) gas γ = 1.33. */
    const R = 287, cold = k === 'gross' || (k === 'term' && span(r, 0, 1, 1) === 1);
    const g = cold ? 1.4 : 1.33, crit = Math.pow((g + 1) / 2, g / (g - 1));
    // flight condition: a fan nozzle chokes only at cruise (its pressure ratio is too low at take-off); a turbojet chokes at both
    const fl = cold ? { where: 'at cruise height', p0: span(r, 20, 30, 0.1), V0: span(r, 220, 250, 1) }
      : pick(r, [{ where: 'at cruise height', p0: span(r, 20, 30, 0.1), V0: span(r, 200, 250, 1) }, { where: 'during the take-off run at sea level', p0: 101.3, V0: span(r, 50, 80, 1) }]);
    const Tt = cold ? span(r, 255, 290, 1) : span(r, 850, 1050, 10), npr = cold ? span(r, 2.0, 2.6, 0.01) : span(r, 2.0, 3.2, 0.01);
    const T = Tt * 2 / (g + 1), V = Math.round(Math.sqrt(g * R * T)), pe = Math.round(fl.p0 * npr / crit * 10) / 10, p0 = fl.p0;
    const m = cold ? span(r, 150, 400, 1) : span(r, 20, 80, 1), far = span(r, 0.015, 0.022, 0.001);
    const A0 = m * (cold ? 1 : 1 + far) / (pe * 1000 / (R * T) * V), A = A0 < 1 ? Math.round(A0 * 1000) / 1000 : Math.round(A0 * 100) / 100;   // the hot jet carries the fuel too
    const Fp = (pe - p0) * A;   // kPa × m² = kN
    const what = cold ? 'A choked fan (bypass) nozzle' : 'A turbojet’s choked nozzle';
    if (k === 'term') {
      return { m: 'term', ctx: `${what} ${fl.where}: in its exit plane the static pressure is ${sig(pe)} kPa, while outside it is ${sig(p0)} kPa. The exit area is ${sig(A)} m². What is the pressure term, in kN?`,
        givens: [['exit pressure Pe', pe, 'kPa'], ['outside pressure P₀', p0, 'kPa'], ['exit area Ae', A, 'm²']],
        steps: [{ label: 'Extra pressure Pe − P₀', show: `${sig(pe)} − ${sig(p0)} kPa`, v: pe - p0, unit: 'kPa' },
                { label: 'Pressure term (Pe − P₀)Ae', show: `${sig(pe - p0)} kPa × ${sig(A)} m²`, v: Fp, unit: 'kN' }],
        ask: 'Pressure term', ans: Fp, unit: 'kN', tol: rel(Fp, 0.006),
        traps: [...(Math.abs(A - 1) > 0.05 ? [[pe - p0, 'That is the extra pressure, in kPa. Multiply it by the exit area: kPa × m² = kN.']] : []), [pe * A, 'Only the extra over the outside pressure pushes: subtract P₀ first.'], [Fp * 1000, 'kPa × m² is already kN.'], [(pe - p0) / A, 'Force = pressure × area: multiply.'], [(pe + p0) * A, 'Subtract the outside pressure, do not add it.']],
        hints: ['Force = pressure × area, and only the pressure above the outside air counts.', 'kPa × m² = kN.'],
        sense: `The jet leaves ${sig(100 * (pe / p0 - 1), 2)} % above the outside pressure: a choked convergent nozzle cannot expand it further.` };
    }
    const Gm = kN(m * V), G = Gm + Fp;
    if (k === 'gross') {
      return { m: 'gross', ctx: `${what} ${fl.where} throws ${sig(m)} kg/s at the local speed of sound in the exit plane, ${sig(V)} m/s. Its exit pressure is ${sig(pe)} kPa against ${sig(p0)} kPa outside, over ${sig(A)} m². What gross thrust does it give, in kN?`,
        givens: [['mass flow ṁ', m, 'kg/s'], ['jet speed Vj', V, 'm/s'], ['exit pressure Pe', pe, 'kPa'], ['outside P₀', p0, 'kPa'], ['exit area Ae', A, 'm²']],
        steps: [{ label: 'Momentum term ṁVj', show: `${sig(m)} × ${sig(V)} ÷ 1,000`, v: Gm, unit: 'kN' },
                { label: 'Pressure term (Pe − P₀)Ae', show: `(${sig(pe)} − ${sig(p0)}) × ${sig(A)}`, v: Fp, unit: 'kN', traps: [[pe * A, 'Only the extra over P₀ pushes.'], ...(Math.abs(A - 1) > 0.05 ? [[pe - p0, 'That is the extra pressure, in kPa. Multiply it by the exit area.']] : [])] },
                { label: 'Gross thrust', show: `${sig(Gm)} + ${sig(Fp)} kN`, v: G, unit: 'kN' }],
        ask: 'Gross thrust', ans: G, unit: 'kN', tol: rel(G, 0.006),
        traps: [[Gm, 'You left out the pressure term: a choked jet leaves above the outside pressure.'], [Gm + pe * A, 'Only the extra over the outside pressure pushes: (Pe − P₀)Ae.'], [Gm - Fp, 'The extra pressure pushes the engine forward: add it.']],
        hints: ['Gross thrust = ṁVj + (Pe − P₀)Ae.', 'kg/s × m/s ÷ 1,000 = kN; kPa × m² = kN.'],
        sense: `The pressure term is ${sig(100 * Fp / G, 2)} % of the gross thrust. It is not a bonus: a nozzle that expanded the jet fully would give a little more in total, but it would be longer and heavier.` };
    }
    const V0 = fl.V0, m9 = m * (1 + far), F = kN(m9 * V - m * V0) + Fp;
    return { m: 'net', ctx: `${what} ${fl.where}: it flies at ${sig(V0)} m/s, swallows ${sig(m)} kg/s of air and adds fuel at ${sig(far)} kg per kg of air. The jet leaves at the local speed of sound, ${sig(V)} m/s, with ${sig(pe)} kPa in the exit plane against ${sig(p0)} kPa outside, over ${sig(A)} m². Net thrust, in kN?`,
      givens: [['air in ṁ₀', m, 'kg/s'], ['fuel–air ratio f', far, 'kg/kg'], ['V₀', V0, 'm/s'], ['jet speed Vj', V, 'm/s'], ['Pe', pe, 'kPa'], ['P₀', p0, 'kPa'], ['Ae', A, 'm²']],
      steps: [{ label: 'Jet momentum ṁ₀(1 + f)Vj', show: `${sig(m)} × (1 + ${sig(far)}) × ${sig(V)} ÷ 1,000`, v: kN(m9 * V), unit: 'kN' },
              { label: 'Pressure term (Pe − P₀)Ae', show: `(${sig(pe)} − ${sig(p0)}) × ${sig(A)}`, v: Fp, unit: 'kN', traps: [[pe * A, 'Only the extra over P₀ pushes.'], ...(Math.abs(A - 1) > 0.05 ? [[pe - p0, 'That is the extra pressure, in kPa. Multiply it by the exit area.']] : [])] },
              { label: 'Ram drag ṁ₀V₀', show: `${sig(m)} × ${sig(V0)} ÷ 1,000`, v: kN(m * V0), unit: 'kN' },
              { label: 'Net thrust', show: `${sig(kN(m9 * V))} + ${sig(Fp)} − ${sig(kN(m * V0))} kN`, v: F, unit: 'kN' }],
      ask: 'Net thrust F', ans: F, unit: 'kN', tol: rel(F, 0.006),
      traps: [[F - Fp, 'You left out the pressure term.'], [F + 2 * kN(m * V0), 'Ram drag pulls back: subtract it, do not add it.'], [kN(m * V - m * V0) + Fp, 'You left out the fuel: the jet carries the air plus its fuel.'], [kN(m9 * V - m9 * V0) + Fp, 'The fuel is carried on board: it brings no ram drag. Use the air alone, ṁ₀V₀.'], [F - Fp + pe * A, 'Only the extra over the outside pressure pushes: (Pe − P₀)Ae.']],
      hints: ['F = ṁ₀(1 + f)Vj + (Pe − P₀)Ae − ṁ₀V₀.', 'Work each term in kN: kg/s × m/s ÷ 1,000, and kPa × m².'],
      sense: `Here the pressure term is ${sig(100 * Fp / F, 2)} % of the net thrust: big enough that leaving it out is a real error.` };
  }
};

/* ---------- c1.derive: rearrange and extend the thrust equation ---------- */
S['c1.derive'] = {
  title: 'Rearrange and derive (formulas)', unit: 'c1', kind: 'formula',
  gen(r, o) {
    return pv('c1.derive', [
      { m: 'solve', easy: true, ctx: 'One jet, F = ṁ(Vj − V₀). Write the jet speed Vj needed to make a net thrust F. Use m for ṁ.', ask: 'Vj =', expr: 'V0 + F/m', vars: { F: [1000, 300000], m: [10, 1000], V0: [0, 280] },
        traps: [['F/m', 'That is only the speed added: add the flight speed V₀ back.'], ['F/m - V0', 'Add V₀, do not subtract it.'], ['(F + V0)/m', 'Only F is divided by ṁ: V₀ stays outside the fraction.']], hints: ['Divide both sides by ṁ, then add V₀ to both sides.'],
        work: ['F = ṁ(Vj − V₀)', 'Divide by ṁ: F/ṁ = Vj − V₀', 'Add V₀: Vj = V₀ + F/ṁ'], show: 'Vj = V₀ + F/ṁ' },
      { m: 'solve', ctx: 'One jet, F = ṁ(Vj − V₀). Write the mass flow ṁ an engine must swallow to make F. ', ask: 'ṁ =', expr: 'F/(Vj - V0)', vars: { F: [1000, 300000], Vj: [300, 1500], V0: [0, 280] },
        traps: [['F/Vj - V0', 'Brackets: F is divided by the whole speed change (Vj − V₀).'], ['F/Vj', 'Keep the ram drag: divide by Vj − V₀.'], ['F*(Vj - V0)', 'Divide, do not multiply.']], hints: ['Treat (Vj − V₀) as one block and divide both sides by it.'],
        work: ['F = ṁ(Vj − V₀)', 'Divide both sides by (Vj − V₀):', 'ṁ = F/(Vj − V₀)'], show: 'ṁ = F/(Vj − V₀): a slower jet needs more air for the same push.' },
      { m: 'sub', ctx: 'The core adds fuel: f kilograms per kilogram of air. The fuel rides on board, so it brings no ram drag. Write the net thrust of one jet with ṁ (air), f, Vj and V₀. Use m for ṁ.', ask: 'F =', expr: 'm*((1 + f)*Vj - V0)', vars: { m: [10, 200], f: [0.01, 0.03], Vj: [300, 1000], V0: [0, 280] },
        traps: [['m*(1 + f)*(Vj - V0)', 'The fuel rides on board: it brings no ram drag. Only the air’s momentum, ṁV₀, comes in.'], ['m*(Vj - V0)', 'You left out the fuel: the jet carries ṁ(1 + f).'], ['m*(f*Vj - V0)', 'The jet carries the air plus the fuel: ṁ(1 + f).']], hints: ['Out: the air and the fuel, ṁ(1 + f), at Vj. In: only the air, ṁ, at V₀.'],
        work: ['Momentum out each second: ṁ(1 + f)Vj', 'Momentum in each second: ṁV₀ (the fuel arrives with no speed)', 'F = ṁ((1 + f)Vj − V₀)'], show: 'F = ṁ((1 + f)Vj − V₀)' },
      { m: 'sub', easy: true, ctx: 'A choked jet leaves at pressure pe, above the outside p0, through the area A. Write the net thrust of one jet with the pressure term. Use m for ṁ.', ask: 'F =', expr: 'm*(Vj - V0) + (pe - p0)*A', vars: { m: [10, 500], Vj: [300, 600], V0: [0, 280], pe: [20000, 150000], p0: [10000, 100000], A: [0.1, 3] },
        traps: [['m*(Vj - V0) + pe*A', 'Only the extra over the outside pressure pushes: (pe − p0)A.'], ['m*(Vj - V0) - (pe - p0)*A', 'The extra pressure pushes the engine forward: add it.'], ['m*(Vj - V0) + (pe - p0)/A', 'Force = pressure × area.']], hints: ['Momentum term as before, plus (extra pressure) × (exit area).'],
        work: ['Momentum: ṁ(Vj − V₀)', 'Pressure: (pe − p0) × A', 'F = ṁ(Vj − V₀) + (pe − p0)A'], show: 'F = ṁ(Vj − V₀) + (pe − p0)A' },
      { m: 'sub', ctx: 'A turbofan: mb kg/s leave the bypass nozzle at Vb, mc kg/s the core at Vc (ignore fuel). All the air arrived at V₀. Write the net thrust.', ask: 'F =', expr: 'mb*Vb + mc*Vc - (mb + mc)*V0', vars: { mb: [50, 900], mc: [10, 120], Vb: [250, 400], Vc: [350, 700], V0: [0, 280] },
        traps: [['mb*Vb + mc*Vc - mb*V0', 'The core air arrived at V₀ too: subtract (mb + mc)V₀.'], ['(mb + mc)*(Vb + Vc) - (mb + mc)*V0', 'Each stream has its own speed: mbVb + mcVc.'], ['mb*Vb + mc*Vc', 'Subtract the ram drag of all the air.']], hints: ['One gross term per jet; one ram drag for all the air that came in.'],
        work: ['Gross: mbVb + mcVc', 'Ram drag: (mb + mc)V₀', 'F = mbVb + mcVc − (mb + mc)V₀'], show: 'F = mbVb + mcVc − (mb + mc)V₀' },
      { m: 'sub', ctx: 'An engine swallows m kg/s with bypass ratio B (bypass air ÷ core air). Write the bypass mass flow.', ask: 'mb =', expr: 'm*B/(1 + B)', vars: { m: [50, 1200], B: [0.3, 12] },
        traps: [['m/(1 + B)', 'That is the core air. The bypass gets B times as much.'], ['m*B', 'B is bypass ÷ core, not bypass ÷ total.'], ['m/B', 'B is bypass ÷ core: bypass = B × core. Write the core air first.']], hints: ['Core = m/(1 + B). Bypass = B × core.'],
        work: ['Core + bypass = m, and bypass = B × core', 'So core × (1 + B) = m: core = m/(1 + B)', 'Bypass = mB/(1 + B)'], show: 'mb = mB/(1 + B)' },
      { m: 'solve', ctx: 'One jet, F = ṁ(Vj − V₀). Write the flight speed V₀ at which this engine’s net thrust falls to F. Use m for ṁ.', ask: 'V₀ =', expr: 'Vj - F/m', vars: { F: [1000, 300000], m: [10, 1000], Vj: [300, 1500] },
        traps: [['F/m - Vj', 'Order: the jet speed minus the speed added.'], ['Vj - F', 'Divide F by ṁ first: F/ṁ is the speed added.'], ['Vj + F/m', 'The air arrives slower than it leaves: subtract the speed added.']], hints: ['Divide both sides by ṁ, then move V₀ to one side on its own.'],
        work: ['F = ṁ(Vj − V₀)', 'Divide by ṁ: F/ṁ = Vj − V₀', 'Swap: V₀ = Vj − F/ṁ'], show: 'V₀ = Vj − F/ṁ: the faster the aircraft flies, the less thrust the same jet gives.' },
      { m: 'solve', ctx: 'Specific thrust is net thrust per kg/s of air, F/ṁ. For one jet with no fuel or pressure term, write it.', ask: 'F/ṁ =', expr: 'Vj - V0', vars: { Vj: [300, 1500], V0: [0, 280] },
        traps: [['Vj', 'Keep the ram drag: subtract V₀.'], ['V0 - Vj', 'Order: jet speed minus flight speed.']], hints: ['Divide F = ṁ(Vj − V₀) by ṁ.'],
        work: ['F = ṁ(Vj − V₀)', 'Divide by ṁ:', 'F/ṁ = Vj − V₀'], show: 'F/ṁ = Vj − V₀: specific thrust is just the speed added (c4 uses it).' }
    ], o);
  }
};

K.add(S);
/* 3-figure values along the way that miss the tolerance: say so (c2 does the same). Wording approved by the owner 2026-12-22. One route per line, from the
   problem's givens; f keeps 3 figures. The message is soft: practice.js gives it only in place of a plain miss, so a right answer,
   a free note and a named slip always come first. */
const KEEP3 = 'That is what 3-figure values along the way can give. Keep at least 4 figures until the last step.', f = v => v ? +v.toPrecision(3) : 0;
const soft = (vs, ans, tol) => [...new Set(vs.flatMap(v => [v, f(v)]).map(v => +v.toPrecision(5)))].filter(v => Math.abs(v - ans) > tol && Math.abs(f(v) - ans) > tol).map(v => [v, KEEP3, { soft: true }]);
const WAYS = {
  'c1.two': ([W, B, far, V0, Vb, Vc]) => { const c = f(W / (1 + B)), b = f(W - c), j = f(c * (1 + far)), wf = f(far * c), D = f(kN(W * V0));
    return [f(kN(b * Vb + j * Vc)) - D, f(kN(b * Vb)) + f(kN(j * Vc)) - D, f(kN(f(W * B / (1 + B)) * Vb)) + f(kN(f(c + wf) * Vc)) - D, f(kN(b * (Vb - V0))) + f(kN(c * (Vc - V0))) + f(kN(wf * Vc)), f(kN(b * (Vb - V0))) + f(kN(j * Vc - c * V0))]; }
};
for (const id of new Set(Object.keys(WAYS).map(v => v.split(':')[0]))) { const s = window.JetSkills[id], gen = s.gen; s.gen = (r, o) => { const p = gen(r, o), way = WAYS[p.variant] || WAYS[id]; if (way) p.traps = [...p.traps, ...soft(way(p.givens.map(g => g[1]), p), p.ans, p.tol)]; return p; }; }
})();
