/* Jet Engine Academy · unit t1 skills (plan v2 §3): the first law for a flowing gas.
   Loaded after the runtime, kit/lesson/skills-runtime.js, which documents the problem format and the rules.
   Skill ids are frozen once learners have progress on them: a renamed id needs an entry in the migration map.
   Every problem is steady flow: one kilogram through a machine, w = cp ΔT (no heat through the casing) unless the problem
   says otherwise. Air uses the course's cold-air cp (JetRef const.cp_cold); other gases give their own cp. */
(function () {
'use strict';
const K = window.JetSkillsRT;
const { cp, sig, span, rel, cycle } = K;
const S = {};
const RG = K.LP.ref('const.R'), CV = cp - RG, CPH = K.LP.ref('const.cp_hot'), K0 = 273.15;
/* o.first gives the Watch-like machine (ESN 011's core compression), used for the worked example */
/* a running mission (kit/fun/short.js) says which type comes next: three types, easy to harder. Otherwise the worked example takes the first,
   and the rest come round in a cycle. The review page has no missions */
const pv = (key, a, o) => { const m = window.JetFun && window.JetFun.kind ? window.JetFun.kind(key, a) : -1, i = m >= 0 ? m : o && o.first ? 0 : -1; if (i < 0) return cycle(key, a);
  if (m >= 0) K.bags[key] = []; K.LASTV = key + ':' + i; K.LASTN = a.length; return a[i]; };
const cpTxt = `cp = ${sig(cp, 5)} J/(kg·K)`;
/* a step on air's cp: 0.2 %, but never tighter than 3 significant figures (the runtime's own rule for answers). With cp
   1,004.5 J/(kg·K), the rise typed for the work (or cp taken as exactly 1 kJ/(kg·K)) is 0.45 % off: outside this. */
const s3 = v => v === 0 ? 0 : 0.5 * 10 ** (Math.floor(Math.log10(Math.abs(v))) - 2);
const tc = v => Math.max(Math.abs(v) * 0.002, s3(v) * 1.001);
/* one message for the commonest mistake: cp taken as exactly 1 kJ/(kg·K) (or the rise used as the work) */
const CP1 = 'You used cp = 1 kJ/(kg·K), or the rise alone. Close, but 0.45 % off: use the cp given.';
/* the same slip with another gas is far off, not close: natural gas has more than twice air's cp */
const RISE = 'That is the rise alone, as if cp were 1 kJ/(kg·K). Multiply it by the cp given: this gas needs more than twice as much work as air.';

S['t1.work'] = {
  title: 'Work per kilogram from a temperature rise', unit: 't1',
  gen(r, o) {
    const k = pv('t1.work', ['core', 'turbo', 'pipeline', 'shop', 'fan'], o);
    let ctx, givens, Tin, Tout, c = cp, gas = 'air', inC = false, sense;
    if (k === 'core') { Tin = span(r, 280, 300, 1); Tout = Tin + span(r, 480, 640, 1);
      ctx = `An airliner’s core compressor takes air in at ${sig(Tin)} K and delivers it at ${sig(Tout)} K. No heat crosses its casing. How much work does it put into each kilogram of air?`;
      sense = 'An airliner’s whole core compression puts in roughly 450 to 700 kJ/kg: about 1 kJ/kg for each kelvin of rise.'; }
    else if (k === 'turbo') { inC = true; Tin = span(r, 12, 35, 0.5); Tout = Tin + span(r, 60, 98, 0.5);
      ctx = `A car turbocharger’s compressor takes in air at ${sig(Tin)} °C and blows it into the engine at ${sig(Tout)} °C. Treat it as having no heat loss. Work per kilogram of air?`;
      sense = 'A turbocharger wheel adds about 60 to 170 kJ/kg. A rise in °C is the same number of kelvin.'; }
    else if (k === 'pipeline') { inC = true; gas = 'natural gas'; c = span(r, 2100, 2300, 10); Tin = span(r, 8, 30, 1); Tout = Tin + span(r, 28, 60, 1);
      ctx = `A gas-pipeline compressor station squeezes natural gas (cp = ${sig(c)} J/(kg·K)) from ${sig(Tin)} °C to ${sig(Tout)} °C. No heat crosses the casing. Work per kilogram of gas?`;
      sense = 'Natural gas has about twice the cp of air, so each degree of rise costs about 2 kJ/kg.'; }
    else if (k === 'shop') { inC = true; Tin = span(r, 15, 28, 0.5); Tout = Tin + span(r, 70, 98, 0.5);
      ctx = `The first stage of a workshop air compressor takes air at ${sig(Tin)} °C and delivers it at ${sig(Tout)} °C, before its cooler. Ignore the heat its fins lose inside the stage. Work per kilogram?`;
      sense = 'The first stage of a shop compressor adds roughly 70 to 100 kJ/kg, and the air leaves near 100 °C: that is why compressors have cooling fins and coolers.'; }
    else { Tin = span(r, 280, 300, 0.5); Tout = Tin + span(r, 30, 50, 0.5);
      ctx = `A big turbofan’s fan takes air in at ${sig(Tin)} K and sends it down the bypass duct at ${sig(Tout)} K. Work per kilogram of bypass air?`;
      sense = 'A fan adds only about 30 to 55 kJ/kg, about a tenth of a core compressor: it squeezes gently and moves a lot of air.'; }
    const u = inC ? '°C' : 'K', dT = Tout - Tin, w = c * dT / 1000;
    givens = [['in', Tin, u], ['out', Tout, u], ['cp', c, 'J/(kg·K)']];
    const traps = [[c * (dT + K0) / 1000, 'You added 273.15 to the rise. A difference is the same in kelvin and in °C: no conversion.'], [w * 1000, 'That is in J/kg. Divide by 1,000 for kJ/kg.'],
      [c * (Tout + (inC ? K0 : 0)) / 1000, 'That is cp × the exit temperature alone. The work goes with the rise, out minus in.'], [dT * 1000 / c, 'Multiply by cp, do not divide.'],
      [dT, gas === 'air' ? CP1 : RISE]];
    if (gas === 'air') traps.push([CV * dT / 1000, `That used cv (${sig(CV, 4)} J/(kg·K)). Flowing air also carries the push pv, so it takes cp.`]);
    else traps.push([cp * dT / 1000, 'That used air’s cp. This gas has its own cp, given in the problem.']);
    return { ctx, givens,
      steps: [{ label: 'Temperature rise', show: `ΔT = ${sig(Tout)} − ${sig(Tin)} ${u}`, v: dT, unit: 'K', traps: [[dT + K0, 'A difference needs no conversion: a rise in °C is the same number of kelvin.']] },
              { label: 'Work per kg', show: `w = cp × ΔT = ${sig(c, 5)} J/(kg·K) × ${sig(dT)} K ÷ 1,000 J/kJ`, v: w, unit: 'kJ/kg', tol: tc(w), traps: [[dT, gas === 'air' ? CP1 : RISE]] }],
      ask: 'Work w', ans: w, unit: 'kJ/kg', tol: rel(w, 0.002), traps,
      hints: ['First law for steady flow, no heat: w = h₂ − h₁ = cp(T₂ − T₁).', 'Find the rise, multiply by cp, then ÷ 1,000 for kJ/kg.'], sense };
  },
  verify: p => p.givens[2][1] * (p.givens[1][1] - p.givens[0][1]) / 1000
};

S['t1.dT'] = {
  title: 'Temperature rise from the work', unit: 't1',
  gen(r, o) {
    const k = pv('t1.dT', ['core', 'power', 'turbo', 'stage', 'pipeline'], o);
    if (k === 'stage') {
      const w = span(r, 15, 50, 0.1), dT = w * 1000 / cp;
      return { ctx: `One stage of an axial compressor puts ${sig(w)} kJ into each kilogram of air. By how much does the air’s temperature rise across the stage? ${cpTxt}.`,
        givens: [['work', w, 'kJ/kg'], ['cp', cp, 'J/(kg·K)']],
        steps: [{ label: 'In J/kg', show: `${sig(w)} kJ/kg × 1,000 J/kJ`, v: w * 1000, unit: 'J/kg' }, { label: 'Rise', show: `ΔT = w ÷ cp = ${sig(w * 1000)} ÷ ${sig(cp, 5)}`, v: dT, unit: 'K', tol: tc(dT), traps: [[w, CP1]] }],
        ask: 'Rise ΔT', ans: dT, unit: 'K', tol: rel(dT, 0.002),
        traps: [[w, CP1], [w / cp, 'The work was in kJ/kg. Convert to J/kg first (× 1,000), so the units cancel with cp.'], [w * cp / 1000, 'Divide by cp, do not multiply.'], [w * 1000 / CV, 'That used cv. Flowing air takes cp.'], [dT + K0, 'The rise is a difference: do not add 273.15.']],
        hints: ['w = cp × ΔT, so ΔT = w ÷ cp.', 'Use the work in J/kg: J/kg ÷ J/(kg·K) = K.'], sense: 'About 1 K for each kJ/kg: a stage of 15 to 50 kJ/kg warms the air by about 14 to 50 K.' };
    }
    if (k === 'power') {
      const m = span(r, 50, 130, 0.5), wk = span(r, 420, 620, 1), P = Math.round(m * wk / 100) / 10, w = P * 1e6 / m, dT = w / cp, Tin = span(r, 10, 35, 1), Tout = Tin + dT;
      return { ctx: `An engine’s core compressor absorbs ${sig(P)} MW from its shaft and passes ${sig(m)} kg/s of air, which arrives at ${sig(Tin)} °C. No heat crosses the casing. At what temperature, in °C, does the air leave? ${cpTxt}.`,
        givens: [['shaft power', P, 'MW'], ['mass flow ṁ', m, 'kg/s'], ['in', Tin, '°C'], ['cp', cp, 'J/(kg·K)']],
        steps: [{ label: 'Work per kg', show: `w = P ÷ ṁ = ${sig(P)} × 10⁶ W ÷ ${sig(m)} kg/s`, v: w, unit: 'J/kg', traps: [[P / m, 'The power was in MW: × 10⁶ for watts, so the work comes out in J/kg.']] },
                { label: 'Rise', show: `ΔT = w ÷ cp = ${sig(w)} ÷ ${sig(cp, 5)}`, v: dT, unit: 'K', tol: tc(dT), traps: [[w / 1000, CP1]] },
                { label: 'Exit temperature', show: `${sig(Tin)} °C + ${sig(dT)} K`, v: Tout, unit: '°C', tol: tc(Tout), traps: [[Tin + w / 1000, 'That adds the work’s number, as if cp were 1. Add the rise from the box above.']] }],
        ask: 'Exit temperature', ans: Tout, unit: '°C', tol: rel(Tout, 0.002), multi: true,
        traps: [[Tin + w / 1000, CP1], [dT, 'That is the rise. Add it to the inlet temperature.'], [Tout + K0, 'That is in kelvin. The question asks for °C.'], [Tin + w / CV, 'That used cv. Flowing air takes cp.'], [Tin + P * 1e6 * m / cp, 'Divide the power by the mass flow, do not multiply.']],
        hints: ['Power ÷ mass flow gives the work per kilogram.', 'Then ΔT = w ÷ cp, and add the rise to the inlet temperature.'], sense: 'Core compressors typically leave the air at 400 to 650 °C at take-off: about 1 K of rise for each kJ/kg.' };
    }
    const core = k === 'core' || o?.first, gas = k === 'pipeline';
    const c = gas ? span(r, 2100, 2300, 10) : cp;
    const w = k === 'core' ? span(r, 480, 660, 1) : k === 'turbo' ? span(r, 170, 240, 1) : span(r, 50, 120, 1);
    const inC = !core, Tin = core ? span(r, 280, 305, 0.5) : span(r, 8, 35, 0.5), dT = w * 1000 / c, Tout = Tin + dT, u = inC ? '°C' : 'K';
    const ctx = core ? `An airliner’s core compression puts ${sig(w)} kJ into each kilogram of air, which arrives at ${sig(Tin)} K. No heat crosses the casing. What is the air’s temperature, in K, at the compressor exit? ${cpTxt}.`
      : k === 'turbo' ? `A racing car’s turbocharger compressor puts ${sig(w)} kJ into each kilogram of air, which arrives at ${sig(Tin)} °C. Treat it as having no heat loss. At what temperature, in °C, does the air reach the engine’s intercooler? ${cpTxt}.`
      : `A pipeline compressor puts ${sig(w)} kJ into each kilogram of natural gas (cp = ${sig(c)} J/(kg·K)), which arrives at ${sig(Tin)} °C. No heat crosses the casing. Exit temperature, in °C?`;
    const traps = [[dT, 'That is the rise. Add it to the inlet temperature.'], [Tin + w / c, 'The work was in kJ/kg: × 1,000 for J/kg, so that the units cancel with cp.'], [Tin + w * c / 1000, 'Divide the work by cp, do not multiply.'],
      inC ? [Tout + K0, 'That is in kelvin. The question asks for °C.'] : [Tout - K0, 'That is in °C. The question asks for kelvin.']];
    traps.push(gas ? [Tin + w * 1000 / cp, 'That used air’s cp. This gas has its own, given in the problem.'] : [Tin + w * 1000 / CV, 'That used cv. Flowing air takes cp.']);
    traps.push([Tin + w, gas ? 'You added the work’s number in kJ/kg. The rise is w ÷ cp: divide by the cp given.' : CP1]);
    return { ctx, givens: [['work', w, 'kJ/kg'], ['in', Tin, u], ['cp', c, 'J/(kg·K)']],
      steps: [{ label: 'Rise', show: `ΔT = w ÷ cp = ${sig(w)} × 1,000 J/kJ ÷ ${sig(c, 5)} J/(kg·K)`, v: dT, unit: 'K', tol: tc(dT), traps: [[w / c, 'Convert the work to J/kg first (× 1,000).'], ...(gas ? [] : [[w, CP1]])] },
              { label: 'Exit temperature', show: `${sig(Tin)} ${u} + ${sig(dT)} K`, v: Tout, unit: u, tol: tc(Tout), ...(gas ? {} : { traps: [[Tin + w, 'That adds the work’s number, as if cp were 1. Add the rise from the box above.']] }) }],
      ask: 'Exit temperature', ans: Tout, unit: u, tol: rel(Tout, k === 'turbo' ? 0.0025 : 0.0015), traps,   // turbo: room for a rise kept to 4 figures; the cp = 1 slip is 0.4 % off
      hints: ['First law, no heat: w = cp × ΔT, so ΔT = w ÷ cp.', 'Use the work in J/kg. Then add the rise to the inlet temperature (a rise in K is the same in °C).'],
      sense: core ? 'About 1 K of rise for each kJ/kg of work: an airliner’s core compressor delivers air at roughly 750 to 970 K.' : gas ? 'Natural gas has about twice air’s cp, so the same work warms it about half as much.' : 'A hard-working turbocharger’s air reaches about 170 to 280 °C, which is why engines have intercoolers.' };
  }
};

S['t1.power'] = {
  title: 'Shaft power from mass flow and temperature rise', unit: 't1',
  gen(r, o) {
    const k = pv('t1.power', ['core', 'dryer', 'massflow', 'turbo'], o);
    if (k === 'massflow') {
      const P = span(r, 200, 900, 10), dT = span(r, 40, 99, 1), m = P * 1000 / (cp * dT);
      return { ctx: `A test-cell air heater delivers ${sig(P)} kW to a steady flow of air and warms it by ${sig(dT)} K. No work is done on the air. What mass flow of air is it heating? ${cpTxt}.`,
        givens: [['heat input', P, 'kW'], ['rise ΔT', dT, 'K'], ['cp', cp, 'J/(kg·K)']],
        steps: [{ label: 'Per kg', show: `cp × ΔT = ${sig(cp, 5)} × ${sig(dT)}`, v: cp * dT, unit: 'J/kg', tol: tc(cp * dT), traps: [[1000 * dT, CP1]] }, { label: 'Mass flow', show: `ṁ = ${sig(P)} × 1,000 W ÷ ${sig(cp * dT)} J/kg`, v: m, unit: 'kg/s', tol: tc(m) }],
        ask: 'Mass flow ṁ', ans: m, unit: 'kg/s', tol: tc(m),
        traps: [[P / dT, CP1], [P / (cp * dT), 'The heat input was in kW: × 1,000 for watts.'], [P * 1000 * cp * dT, 'Divide the power by cp × ΔT, do not multiply.'], [P * 1000 / (CV * dT), 'That used cv. Flowing air takes cp.']],
        hints: ['Heat in = ṁ × cp × ΔT, the same first law as for work.', 'ṁ = P ÷ (cp × ΔT), with P in watts.'], sense: 'Each kilogram per second warmed by 100 K takes about 100 kW.' };
    }
    let m, Tin, Tout, unitP, ctx, sense, inC = true;
    if (k === 'core') { inC = false; m = span(r, 62, 130, 1); Tin = span(r, 280, 300, 1); Tout = Tin + span(r, 480, 640, 1); unitP = 'MW';
      ctx = `An airliner’s core passes ${sig(m)} kg/s of air, squeezed from ${sig(Tin)} K to ${sig(Tout)} K with no heat through the casing. What power, in MW, does the core compression take? ${cpTxt}.`;
      sense = 'A big airliner’s core compression takes 30 to 90 MW: hundreds of car engines.'; }
    else if (k === 'dryer') { m = span(r, 0.022, 0.03, 0.001); Tin = span(r, 18, 25, 0.5); Tout = Tin + span(r, 50, 70, 0.5); unitP = 'kW';
      ctx = `A hair dryer blows ${sig(m)} kg/s of air, warming it from ${sig(Tin)} °C to ${sig(Tout)} °C. Its heater does the warming (heat, not work, but the same first law). What power, in kW, goes into the air? ${cpTxt}.`;
      sense = 'Hair dryers are rated at about 1 to 2.5 kW, and most of it reaches the air.'; }
    else { m = span(r, 0.08, 0.25, 0.01); Tin = span(r, 15, 30, 1); Tout = Tin + span(r, 90, 150, 1); unitP = 'kW';
      ctx = `A car turbocharger’s compressor passes ${sig(m)} kg/s of air, from ${sig(Tin)} °C to ${sig(Tout)} °C, with no heat loss. What power, in kW, does its turbine supply? ${cpTxt}.`;
      sense = 'A car turbocharger’s compressor takes about 8 to 40 kW.'; }
    const dT = Tout - Tin, Pw = m * cp * dT, div = unitP === 'MW' ? 1e6 : 1e3, ans = Pw / div, u = inC ? '°C' : 'K';
    return { ctx, givens: [['mass flow ṁ', m, 'kg/s'], ['in', Tin, u], ['out', Tout, u], ['cp', cp, 'J/(kg·K)']],
      steps: [{ label: 'Rise', show: `ΔT = ${sig(Tout)} − ${sig(Tin)}`, v: dT, unit: 'K' }, { label: 'Power', show: `P = ṁ × cp × ΔT = ${sig(m)} × ${sig(cp, 5)} × ${sig(dT)} ÷ ${unitP === 'MW' ? '10⁶ W/MW' : '1,000 W/kW'}`, v: ans, unit: unitP, tol: tc(ans) }],
      ask: 'Power P', ans, unit: unitP, tol: tc(ans),
      traps: [[m * dT / (div / 1000), CP1], [ans * 1000, unitP === 'MW' ? 'That is in kW. Divide by 1,000 for MW.' : 'That is in W. Divide by 1,000 for kW.'], ...(unitP === 'MW' ? [[ans * 1e6, 'That is in W. Divide by 10⁶ for MW.']] : []), [m * cp * (Tout + (inC ? K0 : 0)) / div, 'That used the exit temperature alone. Power goes with the rise, out minus in.'], [m * CV * dT / div, 'That used cv. Flowing air takes cp.'], [cp * dT / div, 'That is the work for one kilogram. Multiply by the mass flow.']],
      hints: ['Power = mass flow × work per kilogram = ṁ × cp × ΔT.', `kg/s × J/(kg·K) × K = W. Then convert to ${unitP}.`], sense };
  }
};

S['t1.sfee'] = {
  title: 'Keep the right terms in the energy equation', unit: 't1',
  gen(r, o) {
    const k = pv('t1.sfee', ['nozzle', 'heater', 'cooled', 'turbine'], o);
    if (k === 'nozzle') {
      const Tin = span(r, 320, 340, 0.5), dT = Math.round(Tin * span(r, 0.09, 0.12, 0.0005) * 10) / 10, V = Math.sqrt(2 * cp * dT);
      return { ctx: `Air from a turbofan’s fan reaches the bypass nozzle slowly (take its speed there as zero), at ${sig(Tin)} K. The nozzle does no work and loses no heat. At the exit its static temperature, the one a thermometer moving with the air would read, is ${sig(dT)} K lower than at the inlet. How fast is it going? ${cpTxt}.`,
        givens: [['in', Tin, 'K'], ['temperature fall', dT, 'K'], ['cp', cp, 'J/(kg·K)']],
        steps: [{ label: 'Enthalpy given up', show: `h₁ = h₂ + V²/2, so V²/2 = cp × ΔT = ${sig(cp, 5)} × ${sig(dT)}`, v: cp * dT, unit: 'J/kg', tol: tc(cp * dT), traps: [[1000 * dT, CP1]] }, { label: 'Exit speed', show: `V = √(2 × ${sig(cp * dT)} J/kg)`, v: V, unit: 'm/s', tol: tc(V) }],
        ask: 'Exit speed V', ans: V, unit: 'm/s', tol: tc(V),
        traps: [[Math.sqrt(cp * dT), 'Kinetic energy per kilogram is V²/2: V = √(2 × cp × ΔT). You left out the 2.'], [2 * cp * dT, 'That is V². Take the square root.'], [cp * dT, 'That is V²/2, the energy per kilogram. Double it, then take the square root.'], [Math.sqrt(2 * cp * dT / 1000), 'Keep cp in J/(kg·K): J/kg is m²/s², so the root comes out in m/s.'], [Math.sqrt(2 * CV * dT), 'That used cv. Flowing air takes cp.']],
        hints: ['No work, no heat: h₁ = h₂ + V²/2, with h₂ from the static temperature. The enthalpy the air gives up becomes speed.', 'V²/2 = cp × ΔT, so V = √(2 cp ΔT).'], sense: 'A bypass nozzle throws the air out at roughly 200 to 300 m/s. Its total temperature does not change: the static temperature falls as the speed rises.' };
    }
    if (k === 'heater') {
      const Tin = span(r, 285, 320, 1), q = span(r, 200, 300, 1), Tout = Tin + q * 1000 / cp;
      return { ctx: `An electric preheater on a combustor test rig adds ${sig(q)} kJ of heat to each kilogram of air flowing through it. No work is done and the speed barely changes. The air arrives at ${sig(Tin)} K. Exit temperature, in K? ${cpTxt}.`,
        givens: [['heat q', q, 'kJ/kg'], ['in', Tin, 'K'], ['cp', cp, 'J/(kg·K)']],
        steps: [{ label: 'Rise', show: `ΔT = q ÷ cp = ${sig(q)} × 1,000 ÷ ${sig(cp, 5)}`, v: q * 1000 / cp, unit: 'K', tol: tc(q * 1000 / cp), traps: [[q, CP1]] }, { label: 'Exit', show: `${sig(Tin)} K + ${sig(q * 1000 / cp)} K`, v: Tout, unit: 'K' }],
        ask: 'Exit temperature', ans: Tout, unit: 'K', tol: rel(Tout, 0.0012),
        traps: [[Tin + q, CP1], [Tin - q * 1000 / cp, 'Heat goes in, so the temperature rises: add.', { diff: true }], [q * 1000 / cp, 'That is the rise. Add it to the inlet temperature.'], [Tin + q * 1000 / CV, 'That used cv. Flowing air takes cp.']],
        hints: ['Heat in, no work: q = h₂ − h₁ = cp ΔT. The same books as for work.', 'ΔT = q ÷ cp (q in J/kg), then add it to T₁.'], sense: 'About 1 K for each kJ/kg, whether the energy arrives as heat or as work.' };
    }
    if (k === 'cooled') {
      const Tin = span(r, 288, 300, 1), w = span(r, 280, 360, 1), q = span(r, 20, 60, 1), Tout = Tin + (w - q) * 1000 / cp;
      return { ctx: `A process compressor puts ${sig(w)} kJ of work into each kilogram, while its casing loses ${sig(q)} kJ/kg as heat. Air arrives at ${sig(Tin)} K. Exit temperature, in K? ${cpTxt}.`,
        givens: [['work in w', w, 'kJ/kg'], ['heat out q', q, 'kJ/kg'], ['in', Tin, 'K'], ['cp', cp, 'J/(kg·K)']],
        steps: [{ label: 'Energy kept', show: `w − q = ${sig(w)} − ${sig(q)}`, v: w - q, unit: 'kJ/kg', traps: [[w + q, 'The heat leaves the air: subtract it from the work.']] }, { label: 'Rise', show: `ΔT = ${sig(w - q)} × 1,000 ÷ ${sig(cp, 5)}`, v: (w - q) * 1000 / cp, unit: 'K', tol: tc((w - q) * 1000 / cp), traps: [[w - q, CP1]] }, { label: 'Exit', show: `${sig(Tin)} + ${sig((w - q) * 1000 / cp)}`, v: Tout, unit: 'K' }],
        ask: 'Exit temperature', ans: Tout, unit: 'K', tol: rel(Tout, 0.0012), multi: true,
        traps: [[Tin + w - q, CP1], [Tin + (w + q) * 1000 / cp, 'The heat leaves the air: subtract it from the work.'], [Tin + w * 1000 / cp, 'You left out the heat the casing loses.'], [(w - q) * 1000 / cp, 'That is the rise. Add the inlet temperature.']],
        hints: ['Energy in = energy out: h₁ + w = h₂ + q.', 'So cp(T₂ − T₁) = w − q.'], sense: 'Heat lost through the casing lowers the exit temperature: part of the work leaves again. Machines that must run cool, like workshop compressors, are cooled much harder.' };
    }
    const Tin = span(r, 1250, 1500, 5), w = span(r, 250, 420, 1), Tout = Tin - w * 1000 / CPH;
    return { ctx: `Hot gas enters a turbine at ${sig(Tin)} K. The turbine takes ${sig(w)} kJ of work out of each kilogram, with no heat loss. For the hot gas, cp = ${sig(CPH)} J/(kg·K). Exit temperature, in K?`,
      givens: [['in', Tin, 'K'], ['work out', w, 'kJ/kg'], ['cp (hot gas)', CPH, 'J/(kg·K)']],
      steps: [{ label: 'Temperature fall', show: `ΔT = ${sig(w)} × 1,000 ÷ ${sig(CPH)}`, v: w * 1000 / CPH, unit: 'K', traps: [[w, 'You used cp = 1 kJ/(kg·K). Hot gas has the larger cp given.'], [w * 1000 / cp, 'That used cold air’s cp. Use the hot-gas cp given.']] }, { label: 'Exit', show: `${sig(Tin)} − ${sig(w * 1000 / CPH)}`, v: Tout, unit: 'K' }],
      ask: 'Exit temperature', ans: Tout, unit: 'K', tol: rel(Tout, 0.008),   // room for a fall rounded to 3 figures; the nearest slip (cp = 1) is over 2 % off
      traps: [[Tin + w * 1000 / CPH, 'Work leaves the gas in a turbine: the temperature falls.'], [Tin - w * 1000 / cp, 'That used cold air’s cp. Hot combustion gas has the larger cp given.'], [w * 1000 / CPH, 'That is the temperature fall. Subtract it from the inlet temperature.']],
      hints: ['A turbine is a compressor run backwards: work comes out, so h₂ = h₁ − w.', 'ΔT = w ÷ cp with the hot-gas cp, then subtract.'], sense: 'Each turbine takes a few hundred kelvin out of the gas: that fall in temperature is the shaft’s work.' };
  }
};

S['t1.derive'] = {
  title: 'Rearrange the energy equation (formulas)', unit: 't1', kind: 'formula',
  gen(r, o) {
    return pv('t1.derive', [
      { m: 'solve', ctx: 'A compressor with no heat loss: the work per kilogram is Δh₀ = cp(T₂ − T₁). Write the exit temperature T₂ using T₁, Δh₀ and cp.', ask: 'T₂ =', expr: 'T1 + dh/cp', vars: { T1: [250, 400], dh: [20000, 700000], cp: [900, 2300] },
        traps: [['T1 - dh/cp', 'Sign: work in raises the temperature. Add.'], ['dh/cp', 'That is the rise. Add T₁.'], ['(T1 + dh)/cp', 'Brackets: only Δh₀ is divided by cp.'], ['T1 + dh*cp', 'Divide by cp, do not multiply.']],
        hints: ['Divide both sides by cp, then add T₁ to both sides.'], hints1: ['Divide both sides by cp: Δh₀/cp = T₂ − T₁.'],
        work: ['Δh₀ = cp(T₂ − T₁)', 'Divide both sides by cp: Δh₀/cp = T₂ − T₁', 'Add T₁ to both sides: T₂ = T₁ + Δh₀/cp'], show: 'T₂ = T₁ + Δh₀/cp' },
      { m: 'solve', ctx: 'Power into a flow: P = ṁ cp (T₂ − T₁). Write the mass flow ṁ using P, cp, T₁ and T₂.', ask: 'ṁ =', expr: 'P/(cp*(T2 - T1))', vars: { P: [1000, 9e7], cp: [900, 2300], T1: [250, 400], T2: [450, 950] },
        traps: [['P/cp*(T2 - T1)', 'Brackets: divide P by the whole product cp(T₂ − T₁).'], ['P*cp*(T2 - T1)', 'Divide, do not multiply.'], ['P/(cp*(T1 - T2))', 'Order: the rise is out minus in.'], ['P/(cp*T2)', 'Use the rise T₂ − T₁, not the exit temperature.']],
        hints: ['Divide both sides by cp(T₂ − T₁).'], hints1: ['Treat cp(T₂ − T₁) as one block.'],
        work: ['P = ṁ cp(T₂ − T₁)', 'Treat cp(T₂ − T₁) as one block', 'Divide both sides by it: ṁ = P / (cp(T₂ − T₁))'], show: 'ṁ = P / (cp(T₂ − T₁))' },
      { m: 'solve', ctx: 'A nozzle: no work, no heat, and the air arrives almost at rest. The energy books say cp T₁ = cp T₂ + V²/2, with T₂ the static temperature at the exit. Write the exit speed V using cp, T₁ and T₂. √ is on the keys.', ask: 'V =', expr: 'sqrt(2*cp*(T1 - T2))', vars: { cp: [900, 1200], T1: [500, 900], T2: [300, 480] },
        traps: [['sqrt(cp*(T1 - T2))', 'V²/2 means V² = 2 × …: keep the 2.'], ['2*cp*(T1 - T2)', 'That is V². Take the square root.'], ['sqrt(2*cp*T1)', 'Only the fall T₁ − T₂ turns into speed.']],
        hints: ['Move cp T₂ to the left, multiply by 2, then take the square root.'], hints1: ['Subtract cp T₂ from both sides: V²/2 = cp(T₁ − T₂).'],
        work: ['cp T₁ = cp T₂ + V²/2', 'Subtract cp T₂: V²/2 = cp(T₁ − T₂)', 'Multiply by 2 and take the root: V = √(2cp(T₁ − T₂))'], show: 'V = √(2cp(T₁ − T₂))' },
      { m: 'solve', easy: true, ctx: 'A duct heater: heat q per kilogram in, no work, speed unchanged: q = cp(T₂ − T₁). Write the exit temperature T₂ using T₁, q and cp.', ask: 'T₂ =', expr: 'T1 + q/cp', vars: { T1: [250, 400], q: [10000, 200000], cp: [900, 1200] },
        traps: [['T1 - q/cp', 'Heat in raises the temperature: add.'], ['q/cp', 'That is the rise. Add T₁.'], ['T1 + q*cp', 'Divide by cp.']],
        hints: ['The same as for work: divide by cp, then add T₁.'], hints1: ['Divide both sides by cp.'],
        work: ['q = cp(T₂ − T₁)', 'Divide by cp: q/cp = T₂ − T₁', 'Add T₁: T₂ = T₁ + q/cp'], show: 'T₂ = T₁ + q/cp. Heat and work count the same in the books.' },
      { m: 'solve', ctx: 'A cooled compressor: shaft work w in, and heat q that leaves through its fins, per kilogram (here q counts the heat going out). The books: h₁ + w = h₂ + q, with h₂ − h₁ = cp(T₂ − T₁). Write the work per kilogram using cp, T₁, T₂ and q.', ask: 'w =', expr: 'cp*(T2 - T1) + q', vars: { T1: [250, 400], T2: [420, 650], q: [5000, 80000], cp: [900, 1200] },
        traps: [['cp*(T2 - T1) - q', 'The heat leaves the air, so the shaft must pay for it as well as for the rise: add q.'], ['cp*(T2 - T1)', 'Keep the heat that leaves, q: the shaft pays for it too.'], ['cp*T2 - T1 + q', 'Brackets: cp multiplies the whole rise.'], ['cp*(T1 - T2) + q', 'Order: the rise is out minus in.']],
        hints: ['Subtract h₁ from both sides, then write h₂ − h₁ as cp(T₂ − T₁).'], hints1: ['Subtract h₁ from both sides: w = h₂ − h₁ + q.'],
        work: ['h₁ + w = h₂ + q', 'Subtract h₁: w = h₂ − h₁ + q', 'Write h₂ − h₁ = cp(T₂ − T₁): w = cp(T₂ − T₁) + q'], show: 'w = cp(T₂ − T₁) + q. A cooled compressor needs more work for the same rise.' }
,
      { m: 'solve', ctx: 'A turbine: hot gas in at T₁, out at T₂, no heat crosses its casing, and the shaft takes the work out. The books: h₁ = h₂ + w, and for a gas each change in enthalpy is cp times the change in temperature. Write the work per kilogram the shaft takes out, using cp, T₁ and T₂.', ask: 'w =', expr: 'cp*(T1 - T2)', vars: { T1: [1100, 1600], T2: [700, 1050], cp: [1100, 1250] },
        traps: [['cp*(T2 - T1)', 'Order: the gas cools, so the work out is in minus out, T₁ − T₂.'], ['T1 - T2', 'That is the temperature fall. Multiply by cp for energy.'], ['(T1 - T2)/cp', 'Multiply by cp, do not divide.'], ['cp*T1 - T2', 'Brackets: cp multiplies the whole fall.']],
        hints: ['Subtract h₂ from both sides, then write the enthalpy difference with cp and the two temperatures.'], hints1: ['Subtract h₂ from both sides: w = h₁ − h₂.'],
        work: ['h₁ = h₂ + w', 'Subtract h₂: w = h₁ − h₂', 'Write h₁ − h₂ = cp(T₁ − T₂): w = cp(T₁ − T₂)'], show: 'w = cp(T₁ − T₂). A turbine is a compressor run backwards.' },
      { m: 'solve', ctx: 'A nozzle: no work, no heat, and the air arrives almost at rest. The books: cp T₁ = cp T₂ + V²/2, with T₂ the static temperature at the exit. Write T₂ using T₁, V and cp.', ask: 'T₂ =', expr: 'T1 - V^2/(2*cp)', vars: { T1: [300, 900], V: [100, 500], cp: [900, 1250] },
        traps: [['T1 + V^2/(2*cp)', 'Sign: the speed is paid for from the enthalpy, so the air gets colder. Subtract.'], ['T1 - V^2/cp', 'Kinetic energy per kilogram is V²/2: keep the 2.'], ['T1 - V/(2*cp)', 'Square the speed: V².'], ['(T1 - V^2/2)/cp', 'Divide only the V²/2 term by cp.']],
        hints: ['Subtract V²/2 from both sides, then divide by cp.'], hints1: ['Subtract V²/2 from both sides: cp T₂ = cp T₁ − V²/2.'],
        work: ['cp T₁ = cp T₂ + V²/2', 'Subtract V²/2: cp T₂ = cp T₁ − V²/2', 'Divide by cp: T₂ = T₁ − V²/(2cp)'], show: 'T₂ = T₁ − V²/(2cp)' },
      { m: 'solve', ctx: 'A compressor with no heat loss: Δh₀ = cp(T₂ − T₁). You know the exit temperature T₂ and the work per kilogram Δh₀. Write the inlet temperature T₁ using T₂, Δh₀ and cp.', ask: 'T₁ =', expr: 'T2 - dh/cp', vars: { T2: [450, 950], dh: [20000, 700000], cp: [900, 2300] },
        traps: [['T2 + dh/cp', 'Sign: the air came in colder than it left. Subtract the rise.'], ['dh/cp - T2', 'Order: T₁ = T₂ − rise.'], ['(T2 - dh)/cp', 'Brackets: only Δh₀ is divided by cp.'], ['T2 - dh*cp', 'Divide by cp, do not multiply.']],
        hints: ['Divide both sides by cp, then move T₁ to the left.'], hints1: ['Divide both sides by cp: Δh₀/cp = T₂ − T₁.'],
        work: ['Δh₀ = cp(T₂ − T₁)', 'Divide by cp: Δh₀/cp = T₂ − T₁', 'Add T₁ and subtract Δh₀/cp: T₁ = T₂ − Δh₀/cp'], show: 'T₁ = T₂ − Δh₀/cp' }
    ], o);
  }
};

K.add(S);
/* 3-figure values along the way that miss the tolerance: say so (c2 does the same). Wording approved by the owner 2026-12-22. One route per line, from the
   problem's givens; f keeps 3 figures. The message is soft: practice.js gives it only in place of a plain miss, so a right answer,
   a free note and a named slip always come first. */
const KEEP3 = 'That is what 3-figure values along the way can give. Keep at least 4 figures until the last step.', f = v => v ? +v.toPrecision(3) : 0;
const soft = (vs, ans, tol) => [...new Set(vs.flatMap(v => [v, f(v)]).map(v => +v.toPrecision(5)))].filter(v => Math.abs(v - ans) > tol && Math.abs(f(v) - ans) > tol).map(v => [v, KEEP3, { soft: true }]);
/* only where it helps: in t1.work, t1.dT, t1.power and the other t1.sfee types a rounded value is right, or a slip fits it too */
const WAYS = { 't1.sfee:0': ([T, d, c]) => [Math.sqrt(2 * f(c * d)), Math.sqrt(f(2 * c * d)), Math.sqrt(2000 * (f(c * T / 1000) - f(c * (T - d) / 1000))), f(Math.sqrt(2 * c)) * Math.sqrt(d)] };
for (const id of new Set(Object.keys(WAYS).map(v => v.split(':')[0]))) { const s = window.JetSkills[id], gen = s.gen; s.gen = (r, o) => { const p = gen(r, o), way = WAYS[p.variant] || WAYS[id]; if (way) p.traps = [...p.traps, ...soft(way(p.givens.map(g => g[1]), p), p.ans, p.tol)]; return p; }; }
/* the problem's machine for a unit page's stage (practice.js skill.stage; drawn in pics/do.js), read from the problem's own words */
const machine = P => { const c = P.ctx; return /nozzle/i.test(c) ? 'noz' : /heater|dryer/i.test(c) ? 'heat' : /enters a turbine|^A turbine/i.test(c) ? 'turb' : /casing loses|cooled compressor/i.test(c) ? 'cooled' : 'comp'; };
for (const id of Object.keys(S)) if (/^t1\./.test(id)) S[id].stage = P => (window.T1P && window.T1P.flowPic ? window.T1P.flowPic(machine(P)) : '');
})();
