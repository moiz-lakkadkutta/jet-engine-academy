/* made by fun/from-m1.mjs from m1's skills.js; do not edit. Only the three skills m3's check asks */
(function () {
'use strict';
const K = window.JetSkillsRT;
const { PI, cp, gam, sig, sigz, pick, cycle, span, deg, rel } = K;
const S = {};

/* ---------- m1 core. gen(r, o): o.first gives the Watch-like machine (the ESN 011-style fan), used for worked and guided items ---------- */
const pv = (key, a, o) => { const m = window.JetFun && window.JetFun.kind ? window.JetFun.kind(key, a) : -1, i = m >= 0 ? m : o && o.first ? 0 : -1; if (i < 0) return cycle(key, a); if (m >= 0) K.bags[key] = []; K.LASTV = key + ':' + i; K.LASTN = a.length; return a[i]; };   // JetFun.kind (kit/fun/short.js): the type a mission asks for; without missions the draw is as before
const nearLimit = x => Math.abs(x - 0.72) < 0.006;   // a verdict this close to the limit would hang on rounding: draw again
const tries = (f, ok) => { let p; for (let i = 0; i < 3000; i++) { p = f(); if (ok(p)) return p; } return p; };   // a draw that breaks the limits is a last resort (check.mjs counts them)
const DHMIN = 0.72;

/* pressure ratio skill: each machine has its own efficiency and range, and the sense check quotes the range this set can produce */
const PRM = {
  fan: { name: 'fan', dh: [28, 52, 0.5], T1: [250, 310, 0.5], eta: [0.86, 0.92], real: 'Real fans make a pressure ratio of about 1.3 to 1.9.' },
  stage: { name: 'compressor stage', dh: [18, 40, 0.5], T1: [300, 420, 5], eta: [0.85, 0.91], real: 'One axial core stage makes a pressure ratio of about 1.1 to 1.5.' },
  turbo: { name: 'turbocharger', dh: [100, 190, 1], T1: [280, 310, 1], eta: [0.72, 0.8], real: 'A turbocharger wheel makes a pressure ratio of about 2 to 4.5.' }
};

S['m1.pr'] = {
  title: 'Work to pressure ratio', unit: 'm1', oneMethod: true,
  intro: 'New idea, not in the Watch, in two short steps.<br>1. Work heats the air: ΔTt = Δh₀ ÷ cp (J/kg ÷ J/(kg·K) = K).<br>2. Temperature gives pressure: with no losses, Pt₂/Pt₁ = (Tt₂/Tt₁)^3.5 for air. Real blades have losses, so only the fraction η (the isentropic efficiency) of the temperature rise is used for pressure.',
  gen(r, o) {
    const form = pv('m1.pr', ['work', 'measured', 'exitp'], o), M = PRM[form === 'work' && o && o.first ? 'fan' : pick(r, ['fan', 'stage', 'turbo'])];
    let dh = span(r, ...M.dh); const T1 = span(r, ...M.T1), eta = span(r, ...M.eta, 0.01), ex = gam / (gam - 1);
    const T2m = form === 'measured' ? Math.round(T1 + dh * 1000 / cp) : 0; if (form === 'measured') dh = (T2m - T1) * cp / 1000;
    const p1 = form === 'exitp' ? (M.name === 'fan' ? Math.round(101.325 * Math.pow(T1 / 288.15, ex) * span(r, 0.55, 1, 0.01)) : M.name === 'turbocharger' ? span(r, 95, 102, 1) : Math.round(101.325 * Math.pow(T1 / 288.15, ex) * span(r, 0.5, 0.95, 0.01))) : 0;   // inlet pressure that fits the machine (fan: cruise to sea level; core stage: from its inlet temperature)
    const dT = dh * 1000 / cp, base = 1 + eta * dT / T1, PR = Math.pow(base, ex);
    const ask0 = form === 'measured' ? `In a ${M.name}, the air arrives at ${sig(T1)} K and leaves at ${sig(T2m)} K (total temperatures, measured by probes).` : `A ${M.name} adds ${sig(dh)} kJ/kg to air arriving at ${sig(T1)} K (total temperature).`;
    const first = form === 'measured' ? { label: 'Temperature rise ΔTt', show: `ΔTt = ${sig(T2m)} K − ${sig(T1)} K`, v: dT, unit: 'K', traps: [[dT * eta, 'Multiply by η in the next step, not here: the measured rise is the whole rise.']] }
      : { label: 'Temperature rise ΔTt', show: `ΔTt = ${sig(dh)} kJ/kg × 1,000 J/kJ ÷ ${sig(cp, 5)} J/(kg·K)`, v: dT, unit: 'K', traps: [[dh / cp, 'The work was in kJ/kg: multiply by 1,000 J/kJ before dividing by cp in J/(kg·K).'], [dT * eta, 'Not yet: η goes on the temperature ratio in the next step. This step is the whole temperature rise, Δh₀ ÷ cp.']] };
    return { ctx: `${ask0} Its isentropic efficiency is ${sig(eta, 2)}. ${form === 'exitp' ? `The air arrives at ${sig(p1)} kPa total pressure. What total pressure Pt₂ does it leave at?` : 'What pressure ratio does it make?'} Use cold-air values cp = ${sig(cp, 5)} J/(kg·K) and γ = ${sig(gam, 2)}.`,
      givens: [...(form === 'measured' ? [['inlet Tt₁', T1, 'K'], ['exit Tt₂', T2m, 'K']] : [['work Δh₀', dh, 'kJ/kg'], ['inlet Tt₁', T1, 'K']]), ...(form === 'exitp' ? [['inlet Pt₁', p1, 'kPa']] : []), ['efficiency η', eta, '', eta.toFixed(2)], ['cp', cp, 'J/(kg·K)'], ['γ/(γ−1)', ex, '']],
      steps: [first,
              { label: 'Ideal temperature ratio (4 decimals)', show: `1 + ${sig(eta, 2)} × ${sig(dT)} K ÷ ${sig(T1)} K`, v: base, unit: '', tol4: true, traps: [[1 + dT / T1, 'You left out η: only the fraction η of the temperature rise is used for pressure.'], [1 + dT / (eta * T1), 'Multiply by η, do not divide.'], [dT / T1, 'Add 1: the ratio is (Tt₁ + η ΔTt) ÷ Tt₁.'], [1 / base, 'Inverted: exit over inlet, so the ratio is above 1.']] },
              { label: form === 'exitp' ? 'Pressure ratio (4 decimals)' : 'Pressure ratio', show: `${base.toFixed(4)} ^ ${sig(ex, 2)}`, v: PR, unit: '', tol4: true, traps: [[base * ex, 'Use 3.5 as an exponent (^3.5); do not multiply by 3.5.'], [Math.pow(base, 1 / ex), 'The exponent is 3.5, not 1/3.5: pressure rises faster than temperature.'], [1 / PR, 'Inverted: the exit pressure is the higher one, so the ratio is above 1.']] },
              ...(form === 'exitp' ? [{ label: 'Exit pressure Pt₂', show: `${sig(p1)} kPa × ${PR.toFixed(4)}`, v: p1 * PR, unit: 'kPa', traps: [[p1 / PR, 'Multiply: a compressor raises the pressure.']] }] : [])],
      ...(form === 'exitp' ? {} : { ask: 'Pressure ratio Pt₂/Pt₁', ans: PR, unit: '(ratio, no unit)', tol: rel(PR - 1, 0.01) + 0.001 }),
      traps: [[Math.pow(1 + dT / T1, ex), 'You left out the efficiency. Losses mean only η of the temperature rise is used for pressure.'], [1 + eta * dT / T1, 'That is the temperature ratio. Use γ/(γ−1) = 3.5 as the exponent for pressure.'], [Math.pow(1 + eta * dh / cp / T1, ex), 'The work was in kJ/kg: multiply by 1,000 before dividing by cp in J/(kg·K).'], [Math.pow(1 + dT / (eta * T1), ex), 'Multiply by η, do not divide: losses give less pressure, not more.']],
      hints: ['Work → temperature rise (÷ cp) → ideal temperature ratio (× η) → pressure ratio (exponent 3.5).', 'Pt₂/Pt₁ = (1 + η ΔTt/Tt₁)^(γ/(γ−1)).'],
      sense: M.real,
      ...(form === 'exitp' ? { ask: 'Exit pressure Pt₂', ans: p1 * PR, unit: 'kPa', tol: rel(p1 * (PR - 1), 0.01) + p1 * 0.001,
        traps: [[p1 * Math.pow(1 + dT / T1, ex), 'You left out the efficiency. Losses mean only η of the temperature rise is used for pressure.'], [p1 * (1 + eta * dT / T1), 'That used the temperature ratio. Use 3.5 as the exponent for pressure.'], [p1 / PR, 'Multiply by the pressure ratio: a compressor raises the pressure.'], [p1 * (PR - 1), 'That is the rise. The question asks for the exit pressure: Pt₁ × ratio.']],
        hints: ['Work → temperature rise → pressure ratio, as before. Then exit pressure = inlet pressure × ratio.', 'Pt₂ = Pt₁ × (1 + η ΔTt/Tt₁)^3.5.'], sense: M.real } : {}) };
  }
};

S['m1.dh'] = {
  title: 'de Haller check (diffusion limit)', unit: 'm1',
  gen(r, o) {
    const k = pv('m1.dh', ['fan', 'core', 'limit'], o);
    if (k === 'limit') {
      // backwards: the most swirl, and so the most work, a fan section can take before it reaches de Haller's limit
      const { U, Cx } = tries(() => ({ U: span(r, 300, 460, 1), Cx: span(r, 150, 200, 1) }), q => { const w = DHMIN * Math.hypot(q.Cx, q.U); return q.U * (q.U - Math.sqrt(w * w - q.Cx * q.Cx)) <= 70000; }), W1 = Math.hypot(Cx, U), W2 = DHMIN * W1, Wt = Math.sqrt(W2 * W2 - Cx * Cx), V2 = U - Wt, dh = U * V2 / 1000;
      return { ctx: `A fan section: blade speed ${sig(U)} m/s, axial speed ${sig(Cx)} m/s, no swirl at inlet. de Haller’s rule of thumb asks for W₂/W₁ ≥ ${DHMIN}. What is the most work per kg this section can add before it reaches the limit?`,
        givens: [['blade speed U', U, 'm/s'], ['axial speed Cx', Cx, 'm/s'], ['limit W₂/W₁', DHMIN, '']],
        steps: [{ label: 'Relative speed in W₁', show: `√(${sig(Cx)}² + ${sig(U)}²)`, v: W1, unit: 'm/s' },
                { label: 'Lowest W₂ allowed', show: `${DHMIN} × ${sig(W1)} m/s`, v: W2, unit: 'm/s', traps: [[W1 / DHMIN, 'Multiply by 0.72: the relative flow may slow to 72 % of W₁, so W₂ is smaller.']] },
                { label: 'Relative swirl out Wθ₂', show: `√(${sig(W2)}² − ${sig(Cx)}²)`, v: Wt, unit: 'm/s', traps: [[W2 - Cx, 'Subtract the squares, then take the square root.']] },
                { label: 'Largest exit swirl Vθ₂', show: `U − Wθ₂ = ${sig(U)} − ${sig(Wt)} m/s`, v: V2, unit: 'm/s', traps: [[Wt, 'That is the relative swirl. The absolute swirl is what is left of U: U − Wθ₂.']] },
                { label: 'Largest work Δh₀', show: `${sig(U)} m/s × ${sig(V2)} m/s ÷ 1,000 J/kJ`, v: dh, unit: 'kJ/kg' }],
        ask: 'Largest work Δh₀', limit: 'max', ans: dh, unit: 'kJ/kg', tol: rel(dh, 0.01),
        traps: [[U * Wt / 1000, 'That used the relative swirl. Euler uses the absolute swirl Vθ₂ = U − Wθ₂.'], [dh * 1000, 'm²/s² is J/kg. Divide by 1,000 for kJ/kg.'], [U * (U - Math.sqrt(Math.max(0, (W1 / DHMIN) ** 2 - Cx * Cx))) / 1000, 'W₂ is the smaller speed: 0.72 × W₁, not W₁ ÷ 0.72.']],
        hints: ['Work backwards: the limit sets W₂, W₂ and Cx set the relative swirl, and U minus that is the absolute swirl.', 'W₂ = 0.72 W₁; Wθ₂ = √(W₂² − Cx²); Vθ₂ = U − Wθ₂; Δh₀ = UVθ₂.'],
        sense: `At most ${sigz(LP.limitTo(dh, 'max', 3), 3)} kJ/kg at this section. A faster blade raises this limit, which is why slowing a fan down eventually fails de Haller (the design task). At fan tips the relative flow is often faster than sound; there de Haller is only a first check.` };
    }
    const fan = k === 'fan', U = fan ? span(r, 300, 470, 1) : span(r, 260, 380, 1), Cx = fan ? span(r, 150, 200, 1) : span(r, 140, 180, 1);
    let V1 = fan ? 0 : span(r, 20, 60, 1), dh = fan ? span(r, 25, 60, 0.5) : span(r, 18, 42, 0.5);
    for (let i = 0; i < 50 && nearLimit(Math.hypot(Cx, U - V1 - dh * 1000 / U) / Math.hypot(Cx, U - V1)); i++) dh = fan ? span(r, 25, 60, 0.5) : span(r, 18, 42, 0.5);
    const dV = dh * 1000 / U, V2 = V1 + dV, W1 = Math.hypot(Cx, U - V1), W2 = Math.hypot(Cx, U - V2), DH = W2 / W1;
    const steps = fan ? [{ label: 'Swirl needed', show: `Vθ₂ = ${sig(dh)} × 1,000 J/kJ ÷ ${sig(U)} m/s`, v: V2, unit: 'm/s' }]
      : [{ label: 'Swirl change', show: `ΔVθ = ${sig(dh)} × 1,000 J/kJ ÷ ${sig(U)} m/s`, v: dV, unit: 'm/s' }, { label: 'Exit swirl', show: `Vθ₂ = ${sig(V1)} m/s + ${sig(dV)} m/s`, v: V2, unit: 'm/s' }];
    steps.push({ label: 'Relative speed in', show: `W₁ = √(${sig(Cx)}² + (${sig(U)} − ${sig(V1)})²)`, v: W1, unit: 'm/s' },
               { label: 'Relative speed out', show: `W₂ = √(${sig(Cx)}² + (${sig(U)} − ${sig(V2)})²)`, v: W2, unit: 'm/s', traps: [[Math.hypot(Cx, V2), 'For W₂ use the relative swirl U − Vθ₂, not the absolute swirl Vθ₂.']] },
               { label: 'de Haller number', show: `W₂ ÷ W₁ = ${sig(W2)} ÷ ${sig(W1)}`, v: DH, unit: '' });
    return { ctx: fan ? `A fan section must add ${sig(dh)} kJ/kg. Blade speed ${sig(U)} m/s, axial speed ${sig(Cx)} m/s, no swirl at inlet. Find its de Haller number W₂/W₁, then judge it against the rule of thumb W₂/W₁ ≥ 0.72.`
        : `A core compressor rotor at mid-span must add ${sig(dh)} kJ/kg. Blade speed ${sig(U)} m/s, axial speed ${sig(Cx)} m/s, and the vanes in front give ${sig(V1)} m/s of swirl at inlet. Find its de Haller number W₂/W₁, then judge it against the rule of thumb W₂/W₁ ≥ 0.72.`,
      givens: [['work Δh₀', dh, 'kJ/kg'], ['blade speed U', U, 'm/s'], ['axial speed Cx', Cx, 'm/s'], ...(fan ? [] : [['inlet swirl Vθ₁', V1, 'm/s']])],
      steps, ask: 'de Haller number W₂/W₁', ans: DH, unit: '(ratio, no unit)', tol: 0.004,
      traps: [[W1 / W2, 'Inverted: W₂ ÷ W₁, out over in. It must be below 1, because the blade slows the relative flow.'], [Math.hypot(Cx, V2) / W1, 'For W₂ use the relative swirl U − Vθ₂, not the absolute swirl Vθ₂.'], [Math.hypot(Cx, U - V1 - dh / U) / W1, 'The work was in kJ/kg: × 1,000 before dividing by U, or the swirl comes out 1,000 times too small.'], ...(fan ? [] : [[Math.hypot(Cx, U - V2) / Math.hypot(Cx, U), 'The inlet has swirl: W₁ uses U − Vθ₁, not U.']])],
      hints: ['First the swirl the work needs (Euler), then the relative speeds in and out.', 'W = √(Cx² + (U − Vθ)²) at inlet and at exit.'],
      judge: { q: 'Does this section pass the rule of thumb?', choices: ['Passes: W₂/W₁ ≥ 0.72', 'Fails: W₂/W₁ < 0.72'], ans: DH >= DHMIN ? 0 : 1 },
      sense: `W₂/W₁ = ${sigz(DH)}, so it ${DH >= DHMIN ? 'passes' : 'fails'} the rule.${fan && W1 > 340 ? ' Here W₁ is faster than sound, so the passage also has a shock; de Haller is only a first check.' : ''} Below about 0.72 the slow layer of air next to the blade surface (the boundary layer) tends to separate from it. It is a rule of thumb; designers also use the diffusion factor, which you meet later.` };
  }
};

S['m1.cont'] = {
  title: 'Axial speed from continuity', unit: 'm1', oneMethod: true,
  intro: 'New idea, not in the Watch. Mass is not created or lost: every second, the mass flow ṁ = ρ × A × Cx passes through the ring between hub and tip (the annulus). So Cx = ṁ ÷ (ρA). The hub blocks the middle, so A = π(r<sub>tip</sub>² − r<sub>hub</sub>²).',
  gen(r, o) {
    const k = pv('m1.cont', ['fan', 'core', 'mdot'], o), fan = k !== 'core';
    if (k === 'mdot') {
      // the other way round: from a chosen axial speed to the mass flow the fan swallows
      const rt = span(r, 0.6, 1.6, 0.01), ht = span(r, 0.28, 0.4, 0.01), rho = span(r, 1.0, 1.15, 0.005), Cx = span(r, 150, 190, 1), rh = rt * ht, A = PI * (rt * rt - rh * rh), md = rho * A * Cx;
      return { ctx: `A fan of tip radius ${sig(rt)} m and hub-to-tip ratio ${sig(ht, 2)} runs with an axial speed of ${sig(Cx)} m/s at its face, where the air density is ${sig(rho)} kg/m³. How much air does it take in each second?`,
        givens: [['tip radius', rt, 'm'], ['hub/tip ratio', ht, ''], ['axial speed Cx', Cx, 'm/s'], ['density ρ', rho, 'kg/m³']],
        steps: [{ label: 'Hub radius', show: `${sig(ht, 2)} × ${sig(rt)} m`, v: rh, unit: 'm', traps: [[ht, 'That is the ratio itself. The hub radius is the ratio times the tip radius.']] },
                { label: 'Annulus area', show: `π × (${sig(rt)}² − ${sig(rh)}²) m²`, v: A, unit: 'm²', traps: [[PI * rt * rt, 'That is the whole disc. The hub blocks the middle: subtract the hub’s circle.'], [PI * (rt - rh) ** 2, 'Square each radius first, then subtract.']] },
                { label: 'Mass flow', show: `ṁ = ρACx = ${sig(rho)} kg/m³ × ${sig(A)} m² × ${sig(Cx)} m/s`, v: md, unit: 'kg/s' }],
        ask: 'Mass flow ṁ', ans: md, unit: 'kg/s', tol: rel(md, 0.006),
        traps: [[rho * PI * rt * rt * Cx, 'You used the whole disc. The hub blocks the middle.'], [A * Cx, 'The density is missing: mass flow is density × area × speed (that is the volume flow).'], [rho * PI * (rt * rt - ht * ht) * Cx, 'Use the hub radius (ratio × tip radius), not the ratio itself.']],
        hints: ['Mass flow = density × area × speed.', 'The area is the annulus: π(r<sub>tip</sub>² − r<sub>hub</sub>²).'],
        sense: `About ${sigz(md, 3)} kg/s. Large airliner fans take in from several hundred to about 1,500 kg/s; a business-jet fan takes in less than 100.` };
    }
    const rt = fan ? span(r, 0.6, 1.6, 0.01) : span(r, 0.25, 0.45, 0.005), ht = fan ? span(r, 0.28, 0.4, 0.01) : span(r, 0.5, 0.7, 0.01);
    const rho = fan ? span(r, 1.0, 1.15, 0.005) : span(r, 1.4, 2.2, 0.01), Cxw = fan ? span(r, 150, 190, 1) : span(r, 130, 170, 1);
    const rh = rt * ht, A = PI * (rt * rt - rh * rh), mdot = Math.round(rho * A * Cxw), Cx = mdot / (rho * A);
    return { ctx: fan ? `A fan of tip radius ${sig(rt)} m and hub-to-tip ratio ${sig(ht, 2)} (hub radius ÷ tip radius) takes in ${sig(mdot)} kg/s. The air density at the fan face is ${sig(rho)} kg/m³. What is the axial speed?`
        : `Behind the fan and the booster (the low-pressure compressor), the core compressor’s first rotor has tip radius ${sig(rt)} m and hub-to-tip ratio ${sig(ht, 2)}. It takes in ${sig(mdot)} kg/s of air that is already compressed: density ${sig(rho)} kg/m³. What is the axial speed?`,
      givens: [['tip radius', rt, 'm'], ['hub/tip ratio', ht, ''], ['mass flow ṁ', mdot, 'kg/s'], ['density ρ', rho, 'kg/m³']],
      steps: [{ label: 'Hub radius', show: `${sig(ht, 2)} × ${sig(rt)} m`, v: rh, unit: 'm', traps: [[rt / ht, 'Multiply: the hub is smaller than the tip, so hub radius = ratio × tip radius.'], [ht, 'That is the ratio itself. The hub radius is the ratio times the tip radius.']] },
              { label: 'Annulus area (the ring the air flows through)', show: `π × (${sig(rt)}² − ${sig(rh)}²) m²`, v: A, unit: 'm²', traps: [[PI * rt * rt, 'That is the whole disc. The hub blocks the middle: subtract the hub’s circle.'], [PI * (rt - rh) ** 2, 'Square each radius first, then subtract: π(r<sub>tip</sub>² − r<sub>hub</sub>²) is not π(r<sub>tip</sub> − r<sub>hub</sub>)².'], [PI * (rt * rt - ht * ht), 'Use the hub radius (ratio × tip radius), not the ratio itself.'], [PI * (2 * rt) ** 2 - PI * (2 * rh) ** 2, 'Those are diameters. Use radii in πr².']] },
              { label: 'Axial speed', show: `Cx = ṁ ÷ (ρA) = ${sig(mdot)} kg/s ÷ (${sig(rho)} kg/m³ × ${sig(A)} m²)`, v: Cx, unit: 'm/s', traps: [[mdot / A, 'The density is missing: mass flow is density × area × speed.'], [mdot / rho * A, 'The area should divide, not multiply.']] }],
      ask: 'Axial speed Cx', ans: Cx, unit: 'm/s', tol: rel(Cx, 0.006),
      traps: [[mdot / (rho * PI * rt * rt), 'You used the whole disc. The hub blocks the middle: area = π(r<sub>tip</sub>² − r<sub>hub</sub>²).'], [mdot / (rho * PI * (rt * rt - ht * ht)), 'The hub radius is ratio × tip radius, not the ratio itself.'], [mdot / (rho * PI * (rt - rh) ** 2), 'Square each radius first, then subtract: r<sub>tip</sub>² − r<sub>hub</sub>², not (r<sub>tip</sub> − r<sub>hub</sub>)².']],
      hints: ['Mass flow = density × area × speed. Which area does the air pass through?', 'The annulus: π(r<sub>tip</sub>² − r<sub>hub</sub>²).'],
      sense: fan ? 'Fan faces run at about 150 to 200 m/s axially (axial Mach number about 0.45 to 0.6). A faster axial speed means more loss in the intake; a slower one needs a bigger fan.' : 'Core compressors run at about 130 to 180 m/s axially. The air is denser after compression, so the core is much smaller than the fan for the same flow.' };
  }
};

K.add(S);
/* 3-figure values along the way that miss the tolerance: say so (c2 does the same). Wording approved by the owner 2026-12-22. One route per line, from the
   problem's givens; f keeps 3 figures. The message is soft: practice.js gives it only in place of a plain miss, so a right answer,
   a free note and a named slip always come first. */
const KEEP3 = 'That is what 3-figure values along the way can give. Keep at least 4 figures until the last step.', f = v => v ? +v.toPrecision(3) : 0;
const soft = (vs, ans, tol) => [...new Set(vs.flatMap(v => [v, f(v)]).map(v => +v.toPrecision(5)))].filter(v => Math.abs(v - ans) > tol && Math.abs(f(v) - ans) > tol).map(v => [v, KEEP3, { soft: true }]);
const WAYS = {
  'm1.pr': (g, p) => { const ex = g[g.length - 1], c = g[g.length - 2], eta = g[g.length - 3], meas = p.variant === 'm1.pr:1', ep = p.variant === 'm1.pr:2', T = meas ? g[0] : g[1], d = f(meas ? g[1] - g[0] : g[0] * 1000 / c), end = v => ep ? g[2] * f(v) : v, T2 = f(T + eta * d);
    return [f(1 + eta * d / T), 1 + eta * d / T, f(T2 / T), T2 / T, 1 + f(eta * d) / T, 1 + f(eta * d / T)].map(b => end(Math.pow(b, ex))); }
};
for (const id of new Set(Object.keys(WAYS).map(v => v.split(':')[0]))) { const s = window.JetSkills[id], gen = s.gen; s.gen = (r, o) => { const p = gen(r, o), way = WAYS[p.variant] || WAYS[id]; if (way) p.traps = [...p.traps, ...soft(way(p.givens.map(g => g[1]), p), p.ans, p.tol)]; return p; }; }
})();
