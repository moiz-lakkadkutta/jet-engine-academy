/* Jet Engine Academy · skill bank (plan v2 §3). Loaded after player.js; sets window.JetSkills.
   One generator per skill. gen(r) takes a seeded random source and returns a problem:
     { ctx, givens: [[label, value, unit]], steps: [{ label, show, v, unit }], ask, ans, unit, tol, traps: [[value, message]], hints, sense }
   or, for a formula skill, { ctx, ask, expr, vars, traps: [[formula, message]], hints, show }.
   Rules: fresh numbers every time, many machines (rule 7), units on every factor (rule 4), the last step equals ans.
   check.mjs runs every generator 300 times and checks each problem. */
(function () {
'use strict';
const LP = window.LP;
const PI = Math.PI;
const cp = LP.ref('const.cp_cold'), gam = LP.ref('const.gamma_cold');
const LB_PER_KG = 1 / 0.45359237, N_PER_LBF = 4.4482216152605;
const sig = (v, n = 4) => { if (!Number.isFinite(v)) return '–'; if (v === 0) return '0'; const d = Math.max(0, Math.min(6, n - 1 - Math.floor(Math.log10(Math.abs(v))))); return (v < 0 ? '−' : '') + Math.abs(v).toLocaleString('en-GB', { maximumFractionDigits: d }); };
const pick = (r, a) => a[Math.floor(r() * a.length)];
/* variants come round in a shuffled cycle, so every machine and every derivation turns up before any repeats */
const bags = {};
const cycle = (key, a) => { const b = bags[key] || (bags[key] = []); if (!b.length) b.push(...a.map((_, i) => i).sort(() => Math.random() - 0.5)); return a[b.pop()]; };
const span = (r, lo, hi, step) => lo + Math.round((r() * (hi - lo)) / step) * step;
const deg = x => x * 180 / PI;
const rel = (v, p) => Math.abs(v) * p;   // tolerance helper
const S = {};

S['f1.tip'] = {
  title: 'Tip speed from rpm', unit: 'f1', back: '../../foundations/f1-1/index.html',
  gen(r) {
    const m = pick(r, [
      { what: 'a fan', D: span(r, 1.2, 3.2, 0.02), v: span(r, 300, 480, 1), q: 50 },
      { what: 'a turbocharger compressor wheel', D: span(r, 0.04, 0.09, 0.002), v: span(r, 350, 540, 1), q: 1000 },
      { what: 'a wind-turbine rotor', D: span(r, 80, 170, 1), v: span(r, 55, 90, 1), q: 0.5 },
      { what: 'an HP compressor rotor blade', D: span(r, 0.5, 0.9, 0.01), v: span(r, 280, 450, 1), q: 100 }
    ]);
    m.N = Math.max(m.q, Math.round(m.v * 60 / (PI * m.D) / m.q) * m.q);   // realistic tip speeds: pick the speed, derive the rpm
    const rr = m.D / 2, C = 2 * PI * rr, n = m.N / 60, v = C * n;
    return {
      ctx: `How fast does the tip of ${m.what} move?`,
      givens: [['diameter D', m.D, 'm'], ['speed N', m.N, 'rpm']],
      steps: [
        { label: 'Radius', show: `r = D ÷ 2 = ${sig(m.D)} m ÷ 2`, v: rr, unit: 'm' },
        { label: 'One revolution (circumference)', show: `2π × ${sig(rr)} m`, v: C, unit: 'm' },
        { label: 'Revolutions per second', show: `${sig(m.N)} rev/min ÷ 60 s/min`, v: n, unit: 'rev/s' },
        { label: 'Tip speed', show: `${sig(C)} m × ${sig(n)} rev/s`, v, unit: 'm/s' }
      ],
      ask: 'Tip speed v', ans: v, unit: 'm/s', tol: rel(v, 0.005),
      traps: [[v * 60, 'That is 60 times too big: rpm is per minute, so divide by 60 s/min to get revolutions per second.'],
              [v * 2, 'Twice too big: you used the diameter where the formula needs the radius.'],
              [v / 60, 'That is 60 times too small: you divided by 60 twice.']],
      hints: ['Speed is distance per time. What distance does the tip cover in one revolution?', 'One revolution is 2πr. Revolutions per second is rpm ÷ 60 s/min. Multiply them.'],
      sense: `For scale: sound travels at about 340 m/s, a car on a fast road at about 30 m/s. ${v > 340 ? 'This tip moves faster than sound travels in sea-level air.' : 'This tip moves slower than sound travels in sea-level air.'} Whether the flow is supersonic depends on the local air temperature: hot air carries sound faster.`
    };
  },
  verify: p => PI * p.givens[0][1] * p.givens[1][1] / 60
};

S['f1.rpm'] = {
  title: 'rpm for a target tip speed', unit: 'f1', back: '../../foundations/f1-1/index.html',
  gen(r) {
    const m = pick(r, [
      { what: 'fan', rr: span(r, 0.6, 1.6, 0.01), v: span(r, 300, 470, 5) },
      { what: 'centrifugal impeller', rr: span(r, 0.02, 0.05, 0.001), v: span(r, 350, 550, 5) },
      { what: 'grinding wheel', rr: span(r, 0.05, 0.15, 0.005), v: span(r, 25, 60, 1) }
    ]);
    const C = 2 * PI * m.rr, n = m.v / C, N = n * 60;
    return {
      ctx: `A ${m.what} of radius ${sig(m.rr)} m must not exceed a tip speed of ${sig(m.v)} m/s. What is its maximum rpm?`,
      givens: [['radius r', m.rr, 'm'], ['tip-speed limit v', m.v, 'm/s']],
      steps: [
        { label: 'One revolution', show: `2π × ${sig(m.rr)} m`, v: C, unit: 'm' },
        { label: 'Revolutions per second', show: `${sig(m.v)} m/s ÷ ${sig(C)} m`, v: n, unit: 'rev/s' },
        { label: 'Revolutions per minute', show: `${sig(n)} rev/s × 60 s/min`, v: N, unit: 'rpm' }
      ],
      ask: 'Maximum speed N', ans: N, unit: 'rpm', tol: rel(N, 0.005),
      traps: [[n, 'That is revolutions per second. Multiply by 60 s/min for rpm.'], [N / 2, 'Half the answer: you used the diameter for the circumference (or halved the radius).'], [N * 60, 'You multiplied by 60 twice.']],
      hints: ['How many revolutions per second does the limit allow? Revolutions = distance ÷ circumference.', 'N = v ÷ (2πr) × 60 s/min.'],
      sense: 'Check backwards: N ÷ 60 × 2πr should give the limit again.'
    };
  },
  verify: p => p.givens[1][1] / (2 * PI * p.givens[0][1]) * 60
};

S['f1.units'] = {
  title: 'Chain unit factors', unit: 'f1', back: '../../foundations/f1-2/index.html',
  gen(r) {
    const k = pick(r, ['fuel', 'thrust', 'speed']);
    if (k === 'fuel') {
      const w = span(r, 0.3, 3.5, 0.01), h = w * 3600, lb = h * LB_PER_KG;
      return { ctx: `An engine burns ${sig(w)} kg/s of fuel. Airline planners work in pounds per hour. Convert it.`, givens: [['fuel flow', w, 'kg/s'], ['1 h', 3600, 's'], ['1 kg', LB_PER_KG, 'lb']],
        steps: [{ label: 'Per hour', show: `${sig(w)} kg/s × 3,600 s/h`, v: h, unit: 'kg/h' }, { label: 'In pounds', show: `${sig(h)} kg/h × 2.205 lb/kg`, v: lb, unit: 'lb/h' }],
        ask: 'Fuel flow', ans: lb, unit: 'lb/h', tol: rel(lb, 0.005),
        traps: [[h, 'That is kg/h. One more factor: × 2.205 lb/kg.'], [h / LB_PER_KG, 'The kg/lb factor is inverted: kilograms must cancel, so kg goes on the bottom.'], [w * LB_PER_KG, 'That is pounds per second. You still need × 3,600 s/h.']],
        hints: ['Write each factor as a fraction equal to 1, with units. Which units must cancel?', 'kg/s × (3,600 s / 1 h) × (2.205 lb / 1 kg).'], sense: 'A pound is less than half a kilogram and an hour is 3,600 seconds, so the number grows a lot.' };
    }
    if (k === 'thrust') {
      const F = span(r, 60, 480, 0.5), N = F * 1000, lbf = N / N_PER_LBF;
      return { ctx: `A type certificate lists take-off thrust as ${sig(F)} kN. The airline's charts use pounds-force. Convert it.`, givens: [['thrust', F, 'kN'], ['1 kN', 1000, 'N'], ['1 lbf', N_PER_LBF, 'N']],
        steps: [{ label: 'In newtons', show: `${sig(F)} kN × 1,000 N/kN`, v: N, unit: 'N' }, { label: 'In pounds-force', show: `${sig(N)} N ÷ 4.448 N/lbf`, v: lbf, unit: 'lbf' }],
        ask: 'Thrust', ans: lbf, unit: 'lbf', tol: rel(lbf, 0.005),
        traps: [[N * N_PER_LBF, 'Inverted: newtons must cancel, so use 1 lbf / 4.448 N.'], [F / N_PER_LBF, 'You skipped kN to N: × 1,000 N/kN first.']],
        hints: ['Go kN to N to lbf. Write each factor with its units.', 'kN × (1,000 N / 1 kN) × (1 lbf / 4.448 N).'], sense: 'One lbf is about 4.4 N, so the lbf number is about a quarter of the newton number.' };
    }
    const v = span(r, 70, 85, 1), kmh = v * 3.6;
    return { ctx: `A take-off speed is ${sig(v)} m/s. Convert it to km/h.`, givens: [['speed', v, 'm/s'], ['1 h', 3600, 's'], ['1 km', 1000, 'm']],
      steps: [{ label: 'Per hour', show: `${sig(v)} m/s × 3,600 s/h`, v: v * 3600, unit: 'm/h' }, { label: 'In km/h', show: `${sig(v * 3600)} m/h ÷ 1,000 m/km`, v: kmh, unit: 'km/h' }],
      ask: 'Speed', ans: kmh, unit: 'km/h', tol: rel(kmh, 0.005),
      traps: [[v / 3.6, 'Inverted: there are more km/h than m/s for the same speed (× 3.6).'], [v * 3600, 'That is metres per hour. Divide by 1,000 m/km.']],
      hints: ['m/s to m/h, then m to km.', '× 3,600 s/h, ÷ 1,000 m/km. Together that is × 3.6.'], sense: 'Airliners lift off at roughly 250 to 300 km/h.' };
  }
};

S['f1.rel'] = {
  title: 'Relative velocity and its angle', unit: 'f1', back: '../../foundations/f1-3/index.html',
  gen(r) {
    const Cx = span(r, 120, 220, 1), U = span(r, 150, 480, 1), W = Math.hypot(Cx, U), b = deg(Math.atan(U / Cx));
    return {
      ctx: `Air flows into a rotor axially at ${sig(Cx)} m/s. The blade moves sideways at ${sig(U)} m/s. At what angle from the axis does the air arrive, as the blade sees it?`,
      givens: [['axial speed Cx', Cx, 'm/s'], ['blade speed U', U, 'm/s']],
      steps: [{ label: 'Relative speed', show: `√(${sig(Cx)}² + ${sig(U)}²)`, v: W, unit: 'm/s' }, { label: 'Angle from the axis', show: `tan⁻¹(${sig(U)} ÷ ${sig(Cx)})`, v: b, unit: '°' }],
      ask: 'Relative flow angle β', ans: b, unit: '°', tol: 0.2,
      traps: [[90 - b, 'That is the angle from the blade direction. β is measured from the axis: opposite (U) over adjacent (Cx).'], [Math.atan(U / Cx), 'That is in radians. Use degrees.']],
      hints: ['Draw it: axial speed along the axis, blade speed sideways. Which angle is β?', 'tan β = opposite ÷ adjacent = U ÷ Cx.'],
      sense: `The faster the blade relative to the flow, the closer β gets to 90°. Here U/Cx = ${sig(U / Cx, 3)}.`
    };
  }
};

/* ---------- m1 core. gen(r, o): o.first gives the Watch-like machine (the ESN 011-style fan), used for worked and guided items ---------- */
const pv = (key, a, o) => (o && o.first) ? a[0] : cycle(key, a);
const tries = (f, ok) => { let p; for (let i = 0; i < 200; i++) { p = f(); if (ok(p)) return p; } return p; };
const DHMIN = 0.72;

S['m1.euler'] = {
  title: "Work from Euler's equation", unit: 'm1',
  gen(r, o) {
    const k = pv('m1.euler', ['fan', 'axial', 'turbo', 'turbine'], o);
    if (k === 'fan') {
      const D = span(r, 1.6, 3.0, 0.02), N = Math.round(span(r, 330, 440, 1) * 60 / (PI * D) / 10) * 10, U = PI * D * N / 60, V2 = Math.round(U * span(r, 0.22, 0.35, 0.01)), dh = U * V2 / 1000;
      return { ctx: `A fan like ESN 011’s: tip diameter ${sig(D)} m, ${sig(N)} rpm. Air arrives with no swirl and leaves the blade tip with ${sig(V2)} m/s of swirl. How much work does the tip put into each kilogram?`,
        givens: [['tip diameter D', D, 'm'], ['speed N', N, 'rpm'], ['exit swirl Vθ₂', V2, 'm/s']],
        steps: [{ label: 'Tip speed', show: `U = π × ${sig(D)} m × ${sig(N)} rev/min ÷ 60 s/min`, v: U, unit: 'm/s' },
                { label: 'Work per kg', show: `Δh₀ = U × Vθ₂ = ${sig(U)} m/s × ${sig(V2)} m/s ÷ 1,000 J/kJ`, v: dh, unit: 'kJ/kg' }],
        ask: 'Work Δh₀', ans: dh, unit: 'kJ/kg', tol: rel(dh, 0.006),
        traps: [[dh * 1000, 'Right number, wrong unit: m²/s² is J/kg. Divide by 1,000 for kJ/kg.'], [dh * 2, 'Twice too big: π × D already gives one revolution; 2π goes with the radius.'], [dh * 60, '60 times too big: rpm is per minute, so divide by 60 s/min.']],
        hints: ['No inlet swirl, so Euler is Δh₀ = U × Vθ₂.', 'U = πDN ÷ 60. m/s × m/s = J/kg.'],
        sense: 'ESN 011’s fan tip needs about 42 kJ/kg; fan tips need about 25 to 70 kJ/kg. Every 1 kJ/kg warms the air by about 1 K.' };
    }
    if (k === 'axial') {
      // realistic stage: blade speed 250 to 400 m/s, loading ψ = ΔVθ/U of 0.3 to 0.45
      const rm = span(r, 0.2, 0.35, 0.01), N = Math.round(span(r, 250, 400, 1) * 60 / (2 * PI * rm) / 100) * 100, V1 = span(r, 30, 80, 1);
      const U = 2 * PI * rm * N / 60, V2 = V1 + Math.round(U * span(r, 0.3, 0.45, 0.01)), d = V2 - V1, dh = U * d / 1000;
      return { ctx: `An axial compressor stage has mean radius ${sig(rm)} m and runs at ${sig(N)} rpm. The air arrives with ${sig(V1)} m/s of swirl and leaves the rotor with ${sig(V2)} m/s. How much work does the rotor put into each kilogram?`,
        givens: [['mean radius r', rm, 'm'], ['speed N', N, 'rpm'], ['inlet swirl Vθ₁', V1, 'm/s'], ['exit swirl Vθ₂', V2, 'm/s']],
        steps: [{ label: 'Blade speed', show: `U = 2π × ${sig(rm)} m × ${sig(N)} rev/min ÷ 60 s/min`, v: U, unit: 'm/s' },
                { label: 'Change in swirl', show: `${sig(V2)} − ${sig(V1)} m/s`, v: d, unit: 'm/s' },
                { label: 'Work per kg', show: `Δh₀ = U × ΔVθ = ${sig(U)} m/s × ${sig(d)} m/s ÷ 1,000 J/kJ`, v: dh, unit: 'kJ/kg' }],
        ask: 'Work Δh₀', ans: dh, unit: 'kJ/kg', tol: rel(dh, 0.006),
        traps: [[dh * 1000, 'Right number, wrong unit: m²/s² is J/kg. Divide by 1,000 for kJ/kg.'], [U * V2 / 1000, 'You used the exit swirl alone. Work comes from the change in swirl: Vθ₂ − Vθ₁.'], [U * (V1 + V2) / 1000, 'Change means subtract: Vθ₂ − Vθ₁.']],
        hints: ['Euler: work per kg = U₂Vθ₂ − U₁Vθ₁. In an axial stage U₁ = U₂ = U.', 'Find U from rpm and radius, then multiply by the change in swirl. m/s × m/s = J/kg.'],
        sense: 'One axial compressor stage typically adds 20 to 75 kJ/kg; about 1 kJ/kg raises the air temperature by 1 K.' };
    }
    if (k === 'turbo') {
      const D = span(r, 0.04, 0.08, 0.002), N = Math.round(span(r, 380, 520, 1) * 60 / (PI * D) / 1000) * 1000, sl = span(r, 0.86, 0.92, 0.01);
      const U2 = PI * D * N / 60, V2 = sl * U2, dh = U2 * V2 / 1000;
      return { ctx: `A car turbocharger’s compressor wheel is ${sig(D * 1000)} mm across and spins at ${sig(N)} rpm. Here the air is flung outwards, so the radius grows from inlet to exit. Its blades are radial at the tip. Air enters with no swirl and leaves the tip with swirl equal to ${sig(sl, 2)} × the tip speed: for radial blades, that fraction is the slip factor σ. Work per kilogram?`,
        givens: [['tip diameter', D, 'm'], ['speed N', N, 'rpm'], ['slip factor σ', sl, '']],
        steps: [{ label: 'Tip speed', show: `U₂ = π × ${sig(D)} m × ${sig(N)} rev/min ÷ 60 s/min`, v: U2, unit: 'm/s' },
                { label: 'Exit swirl', show: `Vθ₂ = ${sig(sl, 2)} × ${sig(U2)} m/s`, v: V2, unit: 'm/s' },
                { label: 'Work per kg', show: `Δh₀ = U₂Vθ₂ − 0 = ${sig(U2)} × ${sig(V2)} ÷ 1,000 J/kJ`, v: dh, unit: 'kJ/kg' }],
        ask: 'Work Δh₀', ans: dh, unit: 'kJ/kg', tol: rel(dh, 0.006),
        traps: [[dh * 1000, 'm²/s² is J/kg. Divide by 1,000 for kJ/kg.'], [U2 * U2 / 1000, 'You assumed the air leaves with the full tip speed as swirl. Multiply by the slip factor.'], [dh * 4, 'Twice the tip speed: you used the diameter as the radius.']],
        hints: ['No inlet swirl, so Euler is just U₂ × Vθ₂.', 'Tip speed from π D N ÷ 60, then swirl = σ × U₂.'],
        sense: 'A turbocharger wheel typically adds 120 to 250 kJ/kg, several times an axial stage, because the air leaves almost fully spun up at a high tip speed.' };
    }
    // turbine: blade speed 320 to 420 m/s, loading 1.2 to 1.8, exit swirl 0.1 to 0.3 U against rotation, relative flow speeds up
    const p = tries(() => { const rm = span(r, 0.3, 0.5, 0.01), N = Math.round(span(r, 320, 420, 1) * 60 / (2 * PI * rm) / 100) * 100, U = 2 * PI * rm * N / 60, V3 = -Math.round(U * span(r, 0.1, 0.3, 0.01) / 5) * 5, V2 = Math.round(U * span(r, 1.2, 1.8, 0.01) / 5) * 5 + V3; return { rm, N, U, V2, V3 }; }, q => q.U - q.V3 > Math.abs(q.V2 - q.U) && q.V2 < 700);
    const { rm, N, U, V2, V3 } = p, d = V2 - V3, dh = U * d / 1000;
    return { ctx: `A turbine works the other way round: the gas gives up its swirl and the blade takes the work. A turbine rotor (mean radius ${sig(rm)} m, ${sig(N)} rpm) receives gas with ${sig(V2)} m/s of swirl from the vanes. It leaves with ${sig(-V3)} m/s of swirl the other way, written as ${sig(V3)} m/s. How much work does each kilogram give the rotor?`,
      givens: [['mean radius r', rm, 'm'], ['speed N', N, 'rpm'], ['swirl in Vθ₂', V2, 'm/s'], ['swirl out Vθ₃', V3, 'm/s']],
      steps: [{ label: 'Blade speed', show: `U = 2π × ${sig(rm)} m × ${sig(N)} rev/min ÷ 60 s/min`, v: U, unit: 'm/s' },
              { label: 'Change in swirl', show: `${sig(V2)} − (${sig(V3)}) m/s`, v: d, unit: 'm/s' },
              { label: 'Work extracted per kg', show: `${sig(U)} m/s × ${sig(d)} m/s ÷ 1,000 J/kJ`, v: dh, unit: 'kJ/kg' }],
      ask: 'Work extracted', ans: dh, unit: 'kJ/kg', tol: rel(dh, 0.006),
      traps: [[U * (V2 + V3) / 1000, 'Sign error: the exit swirl is negative, and subtracting a negative adds. From +' + sig(V2) + ' to ' + sig(V3) + ' is a change of ' + sig(d) + ' m/s.'], [dh * 1000, 'm²/s² is J/kg. Divide by 1,000 for kJ/kg.']],
      hints: ['Same equation, opposite direction: work out = U × (Vθ in − Vθ out).', 'Keep the sign: Vθ₃ is negative.'],
      sense: 'A turbine stage typically extracts 120 to 320 kJ/kg, several times what one compressor stage adds, which is why one turbine stage can drive several compressor stages.' };
  },
  verify(p) { const g = Object.fromEntries(p.givens.map(([k, v]) => [k, v])); if (g['slip factor σ']) { const U = PI * g['tip diameter'] * g['speed N'] / 60; return U * U * g['slip factor σ'] / 1000; } if (g['tip diameter D']) return PI * g['tip diameter D'] * g['speed N'] / 60 * g['exit swirl Vθ₂'] / 1000; const U = 2 * PI * g['mean radius r'] * g['speed N'] / 60; return U * ((g['exit swirl Vθ₂'] ?? g['swirl in Vθ₂']) - (g['inlet swirl Vθ₁'] ?? g['swirl out Vθ₃'])) / 1000; }
};

S['m1.tri'] = {
  title: 'Exit velocity triangle', unit: 'm1',
  gen(r, o) {
    const where = pv('m1.tri', ['a fan blade tip', 'a fan blade at mid-span', 'a compressor rotor at mid-span'], o);
    const U = where === 'a fan blade tip' ? span(r, 330, 460, 1) : span(r, 260, 380, 1), Cx = span(r, 140, 200, 1), V2 = Math.round(U * span(r, 0.25, 0.42, 0.01));
    const Wt = U - V2, W2 = Math.hypot(Cx, Wt), b2 = deg(Math.atan(Wt / Cx)), b1 = deg(Math.atan(U / Cx)), DH = W2 / Math.hypot(Cx, U);
    return { ctx: `At ${where}: blade speed ${sig(U)} m/s, axial speed ${sig(Cx)} m/s, no swirl at inlet, and the rotor leaves ${sig(V2)} m/s of swirl in the air. At what angle from the axis does the air leave the blade, as the blade sees it?`,
      givens: [['blade speed U', U, 'm/s'], ['axial speed Cx', Cx, 'm/s'], ['exit swirl Vθ₂', V2, 'm/s']],
      steps: [{ label: 'Relative swirl (its size)', show: `U − Vθ₂ = ${sig(U)} − ${sig(V2)} m/s`, v: Wt, unit: 'm/s' },
              { label: 'Relative speed', show: `W₂ = √(${sig(Cx)}² + ${sig(Wt)}²)`, v: W2, unit: 'm/s' },
              { label: 'Relative exit angle', show: `β₂ = tan⁻¹(${sig(Wt)} ÷ ${sig(Cx)})`, v: b2, unit: '°' }],
      ask: 'Exit angle β₂', ans: b2, unit: '°', tol: 0.2,
      traps: [[deg(Math.atan(V2 / Cx)), 'That is the absolute angle α₂ (what a stationary vane sees). The blade sees the relative swirl U − Vθ₂.'], [deg(Math.atan((U + V2) / Cx)), 'The air is swirled in the blade’s direction, so relative to the blade it lags: U − Vθ₂, not U + Vθ₂.'], [Math.atan(Wt / Cx), 'That is in radians. Use degrees.'], [b1, 'That is the inlet angle β₁ (blade speed over Cx). The question asks for the exit, after the swirl is added.'], [90 - b2, 'That is measured from the blade direction. β is measured from the axis.']],
      hints: ['The blade moves at U; the air now swirls at Vθ₂ in the same direction. Relative to the blade, the air’s swirl is U − Vθ₂.', 'β₂ = tan⁻¹((U − Vθ₂) ÷ Cx).'],
      sense: `The inlet angle was tan⁻¹(U/Cx) = ${sig(b1, 3)}°, so the blade turns the flow ${sig(b1 - b2, 3)}° towards the axis. W₂/W₁ = ${sig(DH, 3)}: ${DH >= DHMIN ? 'this passes de Haller’s rule of thumb.' : 'below about 0.72, so this section would be at risk of separating: a designer would lower the loading or raise the blade speed.'}` };
  }
};

/* pressure ratio skill: each machine has its own efficiency and range, and the sense check quotes the range this set can produce */
const PRM = {
  fan: { name: 'fan', dh: [28, 52, 0.5], T1: [250, 310, 0.5], eta: [0.86, 0.92], real: 'Real fans make about 1.3 to 1.9.' },
  stage: { name: 'compressor stage', dh: [18, 40, 0.5], T1: [300, 420, 5], eta: [0.85, 0.91], real: 'One axial core stage makes about 1.1 to 1.5.' },
  turbo: { name: 'turbocharger', dh: [100, 190, 1], T1: [280, 310, 1], eta: [0.72, 0.8], real: 'A turbocharger wheel makes about 2 to 4.5.' }
};
S['m1.pr'] = {
  title: 'Work to pressure ratio', unit: 'm1',
  gen(r, o) {
    const M = PRM[pv('m1.pr', ['fan', 'stage', 'turbo'], o)];
    const dh = span(r, ...M.dh), T1 = span(r, ...M.T1), eta = span(r, ...M.eta, 0.01), ex = gam / (gam - 1);
    const dT = dh * 1000 / cp, base = 1 + eta * dT / T1, PR = Math.pow(base, ex);
    return { ctx: `Work heats the air: dividing by cp turns J/kg into kelvin. Because of losses, only the fraction η of that temperature rise counts towards pressure. A ${M.name} adds ${sig(dh)} kJ/kg to air arriving at ${sig(T1)} K (total temperature). Its isentropic efficiency is ${sig(eta, 2)}. What pressure ratio does it make? Use cold-air values cp = ${sig(cp, 5)} J/(kg·K) and γ = ${sig(gam, 2)}.`,
      givens: [['work Δh₀', dh, 'kJ/kg'], ['inlet T₀₁', T1, 'K'], ['efficiency η', eta, ''], ['cp', cp, 'J/(kg·K)'], ['γ/(γ−1)', ex, '']],
      steps: [{ label: 'Temperature rise', show: `ΔT₀ = ${sig(dh)} × 1,000 J/kJ ÷ ${sig(cp, 5)} J/(kg·K)`, v: dT, unit: 'K' },
              { label: 'Ideal temperature ratio', show: `1 + ${sig(eta, 2)} × ${sig(dT)} K ÷ ${sig(T1)} K`, v: base, unit: '' },
              { label: 'Pressure ratio', show: `${sig(base, 5)} ^ ${sig(ex, 2)}`, v: PR, unit: '' }],
      ask: 'Pressure ratio p₀₂/p₀₁', ans: PR, unit: '(ratio, no unit)', tol: rel(PR - 1, 0.01) + 0.001,
      traps: [[Math.pow(1 + dT / T1, ex), 'You left out the efficiency. Losses mean only η of the temperature rise counts towards pressure.'], [1 + eta * dT / T1, 'That is the temperature ratio. Raise it to the power γ/(γ−1) = 3.5 for pressure.'], [Math.pow(1 + eta * dh / cp / T1, ex), 'The work was in kJ/kg: multiply by 1,000 before dividing by cp in J/(kg·K).'], [Math.pow(1 + dT / (eta * T1), ex), 'Multiply by η, do not divide: losses give less pressure, not more.']],
      hints: ['Work → temperature rise (÷ cp) → ideal temperature ratio (× η) → pressure ratio (power 3.5).', 'p₀₂/p₀₁ = (1 + η ΔT₀/T₀₁)^(γ/(γ−1)).'],
      sense: M.real };
  }
};

S['m1.dh'] = {
  title: 'de Haller check (diffusion limit)', unit: 'm1',
  gen(r, o) {
    const k = pv('m1.dh', ['fan', 'core'], o);
    const fan = k === 'fan', U = fan ? span(r, 300, 470, 1) : span(r, 260, 380, 1), Cx = fan ? span(r, 150, 200, 1) : span(r, 140, 180, 1);
    const V1 = fan ? 0 : span(r, 20, 60, 1), dh = fan ? span(r, 25, 60, 0.5) : span(r, 18, 42, 0.5);
    const dV = dh * 1000 / U, V2 = V1 + dV, W1 = Math.hypot(Cx, U - V1), W2 = Math.hypot(Cx, U - V2), DH = W2 / W1;
    const steps = fan ? [{ label: 'Swirl needed', show: `Vθ₂ = ${sig(dh)} × 1,000 J/kJ ÷ ${sig(U)} m/s`, v: V2, unit: 'm/s' }]
      : [{ label: 'Swirl change', show: `ΔVθ = ${sig(dh)} × 1,000 J/kJ ÷ ${sig(U)} m/s`, v: dV, unit: 'm/s' }, { label: 'Exit swirl', show: `Vθ₂ = ${sig(V1)} + ${sig(dV)} m/s`, v: V2, unit: 'm/s' }];
    steps.push({ label: 'Relative speed in', show: `W₁ = √(${sig(Cx)}² + (${sig(U)} − ${sig(V1)})²)`, v: W1, unit: 'm/s' },
               { label: 'Relative speed out', show: `W₂ = √(${sig(Cx)}² + (${sig(U)} − ${sig(V2)})²)`, v: W2, unit: 'm/s' },
               { label: 'de Haller number', show: `W₂ ÷ W₁ = ${sig(W2)} ÷ ${sig(W1)}`, v: DH, unit: '' });
    return { ctx: fan ? `A fan section must add ${sig(dh)} kJ/kg. Blade speed ${sig(U)} m/s, axial speed ${sig(Cx)} m/s, no swirl at inlet. Find its de Haller number W₂/W₁, then judge it against the rule of thumb W₂/W₁ ≥ 0.72.`
        : `A core compressor rotor at mid-span must add ${sig(dh)} kJ/kg. Blade speed ${sig(U)} m/s, axial speed ${sig(Cx)} m/s, and the vanes in front give ${sig(V1)} m/s of swirl at inlet. Find its de Haller number W₂/W₁, then judge it against the rule of thumb W₂/W₁ ≥ 0.72.`,
      givens: [['work Δh₀', dh, 'kJ/kg'], ['blade speed U', U, 'm/s'], ['axial speed Cx', Cx, 'm/s'], ...(fan ? [] : [['inlet swirl Vθ₁', V1, 'm/s']])],
      steps, ask: 'de Haller number W₂/W₁', ans: DH, unit: '(ratio, no unit)', tol: 0.004,
      traps: [[W1 / W2, 'Inverted: W₂ ÷ W₁, out over in. It must be below 1, because the blade slows the relative flow.'], [Math.hypot(Cx, V2) / W1, 'For W₂ use the relative swirl U − Vθ₂, not the absolute swirl Vθ₂.'], [Math.hypot(Cx, U - V1 - dh / U) / W1, 'The work was in kJ/kg: × 1,000 before dividing by U, or the swirl comes out 1,000 times too small.'], ...(fan ? [] : [[Math.hypot(Cx, U - V2) / Math.hypot(Cx, U), 'The inlet has swirl: W₁ uses U − Vθ₁, not U.']])],
      hints: ['First the swirl the work needs (Euler), then the relative speeds in and out.', 'W = √(Cx² + (U − Vθ)²) at inlet and at exit.'],
      judge: { q: 'Does this section pass the rule of thumb?', choices: ['Passes: W₂/W₁ ≥ 0.72', 'Fails: W₂/W₁ < 0.72'], ans: DH >= DHMIN ? 0 : 1 },
      sense: `${DH >= DHMIN ? 'Passes' : 'Fails'}: below about 0.72 the boundary layer on the blade tends to separate under the slow-down, and the blade stalls. It is a rule of thumb: at transonic speeds designers use the diffusion factor, which you meet later.` };
  }
};

S['m1.cont'] = {
  title: 'Axial speed from continuity', unit: 'm1',
  gen(r, o) {
    const k = pv('m1.cont', ['fan', 'core'], o), fan = k === 'fan';
    const rt = fan ? span(r, 0.6, 1.6, 0.01) : span(r, 0.25, 0.45, 0.005), ht = fan ? span(r, 0.28, 0.4, 0.01) : span(r, 0.5, 0.7, 0.01);
    const rho = fan ? span(r, 1.0, 1.15, 0.005) : span(r, 1.4, 2.2, 0.01), Cxw = fan ? span(r, 150, 190, 1) : span(r, 130, 170, 1);
    const rh = rt * ht, A = PI * (rt * rt - rh * rh), mdot = Math.round(rho * A * Cxw), Cx = mdot / (rho * A);
    return { ctx: fan ? `A fan of tip radius ${sig(rt)} m and hub-to-tip ratio ${sig(ht, 2)} takes in ${sig(mdot)} kg/s. The air density at the fan face is ${sig(rho)} kg/m³. What is the axial speed?`
        : `Behind the fan and booster, the core compressor’s first rotor has tip radius ${sig(rt)} m and hub-to-tip ratio ${sig(ht, 2)}. It takes in ${sig(mdot)} kg/s of air that is already compressed: density ${sig(rho)} kg/m³. What is the axial speed?`,
      givens: [['tip radius', rt, 'm'], ['hub/tip ratio', ht, ''], ['mass flow ṁ', mdot, 'kg/s'], ['density ρ', rho, 'kg/m³']],
      steps: [{ label: 'Hub radius', show: `${sig(ht, 2)} × ${sig(rt)} m`, v: rh, unit: 'm' },
              { label: 'Annulus area (the ring the air flows through)', show: `π × (${sig(rt)}² − ${sig(rh)}²) m²`, v: A, unit: 'm²' },
              { label: 'Axial speed', show: `Cx = ṁ ÷ (ρA) = ${sig(mdot)} kg/s ÷ (${sig(rho)} kg/m³ × ${sig(A)} m²)`, v: Cx, unit: 'm/s' }],
      ask: 'Axial speed Cx', ans: Cx, unit: 'm/s', tol: rel(Cx, 0.006),
      traps: [[mdot / (rho * PI * rt * rt), 'You used the whole disc. The hub blocks the middle: area = π(r_tip² − r_hub²).'], [mdot / (rho * PI * (rt * rt - ht * ht)), 'The hub radius is ratio × tip radius, not the ratio itself.'], [mdot / (rho * PI * (rt - rh) ** 2), 'Square each radius first, then subtract: r_tip² − r_hub², not (r_tip − r_hub)².']],
      hints: ['Mass flow = density × area × speed. Which area does the air pass through?', 'The annulus: π(r_tip² − r_hub²).'],
      sense: fan ? 'Fan faces run at about 150 to 200 m/s axially (axial Mach about 0.5 to 0.6). Faster wastes the intake; slower needs a bigger fan.' : 'Core compressors run at about 130 to 180 m/s axially. The air is denser after compression, so the core is much smaller than the fan for the same flow.' };
  }
};

/* formula skills: each item has work (the derivation lines); stage 0 shows another item worked in full, stage 1 gives the first line */
S['m1.derive'] = {
  title: 'Rearrange and derive (formulas)', unit: 'm1', kind: 'formula',
  gen(r, o) {
    return pv('m1.derive', [
      { ctx: 'Torque on the air = ṁ(r₂Vθ₂ − r₁Vθ₁), and power = torque × ω. Write the power per unit mass flow, P/ṁ.', ask: 'P/ṁ =', expr: 'w*(r2*V2 - r1*V1)', vars: { w: [50, 1500], r1: [0.1, 0.6], r2: [0.2, 1.4], V1: [0, 80], V2: [80, 300] },
        traps: [['w*(r2*V2 + r1*V1)', 'Change means subtract: out minus in.'], ['r2*V2 - r1*V1', 'You dropped ω. Power = torque × angular speed.'], ['w*r2*V2 - r1*V1', 'Brackets: ω multiplies both terms, so write ω(r₂Vθ₂ − r₁Vθ₁).']], hints: ['Divide both sides of P = torque × ω by ṁ.'],
        work: ['P = torque × ω = ṁ(r₂Vθ₂ − r₁Vθ₁) × ω', 'Divide both sides by ṁ:', 'P/ṁ = ω(r₂Vθ₂ − r₁Vθ₁)'], show: 'P/ṁ = ω(r₂Vθ₂ − r₁Vθ₁) = U₂Vθ₂ − U₁Vθ₁, because ωr = U. That is Euler’s equation.' },
      { ctx: 'Euler: Δh₀ = U₂Vθ₂ − U₁Vθ₁. Solve for the exit swirl Vθ₂.', ask: 'Vθ₂ =', expr: '(dh + U1*V1)/U2', vars: { dh: [10000, 90000], U1: [100, 400], U2: [150, 500], V1: [0, 80] },
        traps: [['(dh - U1*V1)/U2', 'Sign: move −U₁Vθ₁ across and it becomes +.'], ['dh/U2 + U1*V1', 'Divide the whole of (Δh₀ + U₁Vθ₁) by U₂: use brackets.'], ['dh + U1*V1/U2', 'Brackets: the whole of Δh₀ + U₁Vθ₁ is divided by U₂.']], hints: ['Add U₁Vθ₁ to both sides, then divide by U₂.'],
        work: ['Δh₀ = U₂Vθ₂ − U₁Vθ₁', 'Add U₁Vθ₁ to both sides: Δh₀ + U₁Vθ₁ = U₂Vθ₂', 'Divide both sides by U₂: Vθ₂ = (Δh₀ + U₁Vθ₁)/U₂'], show: 'Vθ₂ = (Δh₀ + U₁Vθ₁)/U₂' },
      { ctx: 'In an axial stage the blade speed is the same in and out: U₁ = U₂ = U. Write Euler’s Δh₀ with U, Vθ₁ and Vθ₂ only.', ask: 'Δh₀ =', expr: 'U*(V2 - V1)', vars: { U: [100, 500], V1: [0, 100], V2: [100, 300] },
        traps: [['U*(V1 - V2)', 'Out minus in: Vθ₂ − Vθ₁.'], ['U*V2', 'Keep the inlet swirl: it reduces the work.'], ['U*V2 - V1', 'Brackets: U multiplies both swirls.']], hints: ['Put U in for both U₁ and U₂ and take it out as a common factor.'],
        work: ['Δh₀ = U₂Vθ₂ − U₁Vθ₁', 'Put U₁ = U₂ = U: Δh₀ = UVθ₂ − UVθ₁', 'Take U out as a common factor: Δh₀ = U(Vθ₂ − Vθ₁)'], show: 'Δh₀ = U(Vθ₂ − Vθ₁)' },
      { ctx: 'Fan section, no inlet swirl: Vθ₂ = Δh₀/U, and the relative swirl is U − Vθ₂. Write tan β₂ = (relative swirl)/Cx using U, Δh₀ and Cx only.', ask: 'tan β₂ =', expr: '(U - dh/U)/Cx', vars: { U: [200, 500], dh: [10000, 60000], Cx: [120, 220] },
        traps: [['(dh/U)/Cx', 'That is the absolute swirl over Cx: the angle a stationary vane sees, α₂.'], ['(U + dh/U)/Cx', 'Relative swirl is U minus the absolute swirl.'], ['U - dh/U/Cx', 'Brackets: the whole relative swirl (U − Δh₀/U) is divided by Cx.']], hints: ['Substitute Vθ₂ = Δh₀/U into (U − Vθ₂)/Cx.'],
        work: ['tan β₂ = (U − Vθ₂)/Cx', 'Substitute Vθ₂ = Δh₀/U:', 'tan β₂ = (U − Δh₀/U)/Cx'], show: 'tan β₂ = (U − Δh₀/U)/Cx. More work at the same U means a smaller β₂: more turning.' },
      { ctx: 'A rotor with no inlet swirl. The relative speed is W = √(Cx² + (relative swirl)²): at inlet the relative swirl is U, at exit U − Vθ₂. Write the de Haller ratio W₂/W₁ using Cx, U and Vθ₂. √ and ^ are on the keys.', ask: 'W₂/W₁ =', expr: 'sqrt(Cx^2 + (U - V2)^2)/sqrt(Cx^2 + U^2)', vars: { Cx: [120, 220], U: [250, 480], V2: [50, 200] },
        traps: [['sqrt(Cx^2 + U^2)/sqrt(Cx^2 + (U - V2)^2)', 'Inverted: out over in, W₂ ÷ W₁.'], ['sqrt(Cx^2 + V2^2)/sqrt(Cx^2 + U^2)', 'The exit uses the relative swirl U − Vθ₂, not the absolute swirl Vθ₂.'], ['(Cx^2 + (U - V2)^2)/(Cx^2 + U^2)', 'Those are the squares: take the square root of each.']], hints: ['W₁ = √(Cx² + U²). W₂ uses the relative swirl U − Vθ₂.'],
        work: ['W₁ = √(Cx² + U²)', 'W₂ = √(Cx² + (U − Vθ₂)²)', 'W₂/W₁ = √(Cx² + (U − Vθ₂)²) / √(Cx² + U²)'], show: 'W₂/W₁ = √(Cx² + (U − Vθ₂)²) / √(Cx² + U²)' }
    ], o);
  }
};

/* ---------- exam depth (optional part of m1) ---------- */
const stageDraw = r => tries(() => {
  const U = span(r, 250, 400, 1), Cx = Math.round(U * span(r, 0.45, 0.7, 0.01)), V1 = Math.round(U * span(r, 0.1, 0.3, 0.01)), V2 = V1 + Math.round(U * span(r, 0.3, 0.45, 0.01));
  const R = 1 - (V1 + V2) / (2 * U), DH = Math.hypot(Cx, U - V2) / Math.hypot(Cx, U - V1);
  return { U, Cx, V1, V2, R, DH };
}, q => q.DH >= DHMIN && q.R >= 0.5 && q.R <= 0.7);
const tand = x => Math.tan(x * PI / 180);

S['m1.stage'] = {
  title: 'Stage shape: φ, ψ and reaction', unit: 'm1', depth: true,
  gen(r, o) {
    const k = pv('m1.stage', ['swirl', 'psi', 'react'], o), q = stageDraw(r), { U, Cx, V1, V2 } = q;
    if (k === 'swirl') {
      const ph = Cx / U, ps = (V2 - V1) / U, mean = (V1 + V2) / 2, R = 1 - mean / U;
      return { ctx: `A repeating axial compressor stage at mid-span: blade speed ${sig(U)} m/s, axial speed ${sig(Cx)} m/s all the way through, swirl ${sig(V1)} m/s into the rotor and ${sig(V2)} m/s out of it. Work out the flow coefficient φ and the loading ψ on the way, then enter the degree of reaction R: the share of the stage’s static enthalpy rise that happens in the rotor.`,
        givens: [['blade speed U', U, 'm/s'], ['axial speed Cx', Cx, 'm/s'], ['inlet swirl Vθ₁', V1, 'm/s'], ['exit swirl Vθ₂', V2, 'm/s']],
        steps: [{ label: 'Flow coefficient', show: `φ = Cx ÷ U = ${sig(Cx)} ÷ ${sig(U)}`, v: ph, unit: '' },
                { label: 'Loading', show: `ψ = (Vθ₂ − Vθ₁) ÷ U = (${sig(V2)} − ${sig(V1)}) ÷ ${sig(U)}`, v: ps, unit: '' },
                { label: 'Mean swirl', show: `(Vθ₁ + Vθ₂) ÷ 2 = (${sig(V1)} + ${sig(V2)}) ÷ 2`, v: mean, unit: 'm/s' },
                { label: 'Reaction', show: `R = 1 − ${sig(mean)} ÷ ${sig(U)}`, v: R, unit: '' }],
        ask: 'Reaction R', ans: R, unit: '(ratio, no unit)', tol: 0.005,
        traps: [[mean / U, 'That is 1 − R, the stator’s share. R = 1 − mean swirl ÷ U.'], [1 - V2 / U, 'Use the mean of the swirl in and out, not the exit swirl.'], [1 - ps / 2, 'That drops the inlet swirl: R = 1 − Vθ₁/U − ψ/2.'], [1 - (V1 + V2) / U, 'The mean swirl is half the sum: divide by 2U.']],
        hints: ['With constant Cx and U, R = 1 − (Vθ₁ + Vθ₂)/(2U).', 'Find the mean swirl first, then divide by U.'],
        sense: `Here φ = ${sig(Cx / U, 3)}, ψ = ${sig((V2 - V1) / U, 3)}, R = ${sig(R, 3)}, and the rotor’s W₂/W₁ = ${sig(q.DH, 3)}. Compressor stages usually sit at φ 0.4 to 0.7, ψ 0.3 to 0.45 and R 0.5 to 0.7. At R = 0.5 the rotor and stator triangles are mirror images.` };
    }
    // angle-given forms, as exam papers set them: blade-relative angles from the axis, Wθ = Cx tan β
    const b1 = Math.round(deg(Math.atan((U - V1) / Cx)) * 10) / 10, b2 = Math.round(deg(Math.atan((U - V2) / Cx)) * 10) / 10, ph = Math.round(Cx / U * 1000) / 1000;
    const t1 = tand(b1), t2 = tand(b2), psi = ph * (t1 - t2), R = ph / 2 * (t1 + t2);
    const base = { givens: [['flow coefficient φ', ph, ''], ['rotor inlet angle β₁', b1, '°'], ['rotor exit angle β₂', b2, '°']],
      stepsT: [{ label: 'tan β₁', show: `tan ${sig(b1, 3)}°`, v: t1, unit: '' }, { label: 'tan β₂', show: `tan ${sig(b2, 3)}°`, v: t2, unit: '' }] };
    if (k === 'psi') return { ctx: `Exam style. A compressor rotor has flow coefficient φ = ${sig(ph, 3)}. The relative flow enters at β₁ = ${sig(b1, 3)}° and leaves at β₂ = ${sig(b2, 3)}°, both from the axis. Constant Cx. The relative swirl is Wθ = Cx tan β, so the swirl change is Cx(tan β₁ − tan β₂). Find the loading ψ = Δh₀/U².`,
      givens: base.givens, steps: [...base.stepsT, { label: 'Loading', show: `ψ = φ(tan β₁ − tan β₂) = ${sig(ph, 3)} × (${sig(t1)} − ${sig(t2)})`, v: psi, unit: '' }],
      ask: 'Loading ψ', ans: psi, unit: '(ratio, no unit)', tol: 0.004,
      traps: [[t1 - t2, 'Multiply by φ: ψ = ΔVθ/U = (Cx/U)(tan β₁ − tan β₂).'], [ph * (t2 - t1), 'Sign: the blade turns the flow towards the axis, so tan β₁ > tan β₂ and ψ is positive.'], [ph * (Math.tan(b1) - Math.tan(b2)), 'Your calculator was in radians. Use degrees.']],
      hints: ['ψ = ΔVθ/U, and ΔVθ = Cx(tan β₁ − tan β₂).', 'Divide by U: ψ = φ(tan β₁ − tan β₂).'], sense: `ψ = ${sig(psi, 3)}: in the usual range 0.3 to 0.45 for a compressor stage.` };
    return { ctx: `Exam style. A repeating compressor stage has flow coefficient φ = ${sig(ph, 3)}. The rotor’s relative flow enters at β₁ = ${sig(b1, 3)}° and leaves at β₂ = ${sig(b2, 3)}°, from the axis. Constant Cx. Since Vθ = U − Cx tan β, R = 1 − (Vθ₁ + Vθ₂)/(2U) becomes R = (φ/2)(tan β₁ + tan β₂). Find R.`,
      givens: base.givens, steps: [...base.stepsT, { label: 'Reaction', show: `R = (${sig(ph, 3)} ÷ 2) × (${sig(t1)} + ${sig(t2)})`, v: R, unit: '' }],
      ask: 'Reaction R', ans: R, unit: '(ratio, no unit)', tol: 0.004,
      traps: [[ph * (t1 + t2), 'Halve it: R = (φ/2)(tan β₁ + tan β₂).'], [1 - R, 'That is the stator’s share, 1 − R.'], [ph / 2 * (Math.tan(b1) + Math.tan(b2)), 'Your calculator was in radians. Use degrees.']],
      hints: ['Start from R = 1 − (Vθ₁ + Vθ₂)/(2U) and put Vθ = U − Cx tan β.', 'The U terms cancel the 1, leaving (Cx/2U)(tan β₁ + tan β₂).'], sense: `R = ${sig(R, 3)}: compressor stages usually sit at 0.5 to 0.7.` };
  }
};

/* turbine: blade speed 320 to 420, loading 1.2 to 1.8, exit swirl 0.1 to 0.3 U against rotation; the relative flow speeds up (positive reaction) */
const turbDraw = r => tries(() => {
  const U = span(r, 320, 420, 1), Cx = Math.round(U * span(r, 0.5, 0.9, 0.01)), V3 = -Math.round(U * span(r, 0.1, 0.3, 0.01) / 5) * 5, V2 = Math.round(U * span(r, 1.2, 1.8, 0.01)) + V3;
  return { U, Cx, V2, V3, R: 1 - (V2 + V3) / (2 * U) };
}, q => q.R >= 0.2 && q.R <= 0.55 && Math.hypot(q.Cx, q.V2) < 750);
S['m1.turb'] = {
  title: 'Turbine rotor triangle', unit: 'm1', depth: true,
  gen(r, o) {
    const k = pv('m1.turb', ['angle', 'react'], o), { U, Cx, V2, V3, R } = turbDraw(r);
    const W2t = V2 - U, b2 = deg(Math.atan(W2t / Cx)), W3t = V3 - U, b3 = deg(Math.atan(-W3t / Cx));
    if (k === 'react') {
      const ps = (V2 - V3) / U, mean = (V2 + V3) / 2;
      return { ctx: `A turbine stage at mid-span, constant Cx: blade speed ${sig(U)} m/s, swirl into the rotor ${sig(V2)} m/s, swirl out ${sig(V3)} m/s (against the rotation). Swirls are counted positive in the direction the blade moves. Find the loading ψ = Δh₀/U² on the way, then the degree of reaction R.`,
        givens: [['blade speed U', U, 'm/s'], ['swirl in Vθ₂', V2, 'm/s'], ['swirl out Vθ₃', V3, 'm/s']],
        steps: [{ label: 'Loading', show: `ψ = (Vθ₂ − Vθ₃) ÷ U = (${sig(V2)} − (${sig(V3)})) ÷ ${sig(U)}`, v: ps, unit: '' },
                { label: 'Mean swirl', show: `(Vθ₂ + Vθ₃) ÷ 2 = (${sig(V2)} + (${sig(V3)})) ÷ 2`, v: mean, unit: 'm/s' },
                { label: 'Reaction', show: `R = 1 − ${sig(mean)} ÷ ${sig(U)}`, v: R, unit: '' }],
        ask: 'Reaction R', ans: R, unit: '(ratio, no unit)', tol: 0.005,
        traps: [[1 - (V2 - V3) / (2 * U), 'Sign: the mean swirl is (Vθ₂ + Vθ₃)/2, and Vθ₃ is negative.'], [mean / U, 'That is 1 − R.']],
        hints: ['The same form as the compressor: R = 1 − (mean swirl)/U, with signs kept.', 'Vθ₃ is negative, so the mean swirl is smaller than half of Vθ₂.'],
        sense: `ψ = ${sig(ps, 3)}, R = ${sig(R, 3)}. Turbine stages carry loading 1.2 to 2 and reaction about 0.2 to 0.5. With positive reaction the relative flow speeds up through the rotor, which keeps the boundary layer healthy.` };
    }
    return { ctx: `A turbine rotor at mid-span: blade speed ${sig(U)} m/s, axial speed ${sig(Cx)} m/s. Swirl is counted positive in the direction the blade moves. The vanes deliver ${sig(V2)} m/s of swirl; the gas leaves with Vθ₃ = ${sig(V3)} m/s. Relative swirl here is Wθ = Vθ − U, signs kept. At what angle from the axis does the gas leave the rotor, as the blade sees it? Give its size; a minus sign is also accepted.`,
      givens: [['blade speed U', U, 'm/s'], ['axial speed Cx', Cx, 'm/s'], ['swirl in Vθ₂', V2, 'm/s'], ['swirl out Vθ₃', V3, 'm/s']],
      steps: [{ label: 'Relative swirl in', show: `Wθ₂ = Vθ₂ − U = ${sig(V2)} − ${sig(U)}`, v: W2t, unit: 'm/s' },
              { label: 'Relative inlet angle', show: `β₂ = tan⁻¹(${sig(W2t)} ÷ ${sig(Cx)})`, v: b2, unit: '°' },
              { label: 'Relative swirl out (negative: the other side of the axis)', show: `Wθ₃ = Vθ₃ − U = ${sig(V3)} − ${sig(U)}`, v: W3t, unit: 'm/s' },
              { label: 'Relative exit angle, its size', show: `β₃ = tan⁻¹(${sig(-W3t)} ÷ ${sig(Cx)})`, v: b3, unit: '°' }],
      ask: 'Exit angle β₃', ans: b3, unit: '°', tol: 0.2, absOK: true,
      traps: [[deg(Math.atan(-V3 / Cx)), 'That is the absolute exit angle α₃, what a stationary vane sees. The blade sees Wθ₃ = Vθ₃ − U.'], [deg(Math.atan((U + V3) / Cx)), 'Sign error: Vθ₃ is negative, so Vθ₃ − U is larger than U in size, not smaller.'], [b2, 'That is the rotor inlet angle β₂.'], [Math.atan(-W3t / Cx), 'That is in radians. Use degrees.']],
      hints: ['Relative swirl = absolute swirl − U, with signs kept, at inlet and at exit.', 'Wθ₃ = Vθ₃ − U is negative: the gas leaves on the other side of the axis. Use its size in tan⁻¹.'],
      sense: `The blade turns the relative flow from ${sig(b2, 3)}° on one side of the axis to ${sig(b3, 3)}° on the other: ${sig(b2 + b3, 3)}° in all. Turbine blades turn the flow far more than compressor blades, because the pressure falls through them and the boundary layer is not pushed backwards.` };
  }
};

S['m1.derive2'] = {
  title: 'Derive stage relations (formulas)', unit: 'm1', kind: 'formula', depth: true,
  gen(r, o) {
    return pv('m1.derive2', [
      { ctx: 'Stage loading is ψ = Δh₀/U². For an axial stage with no inlet swirl, write ψ using Vθ₂ and U.', ask: 'ψ =', expr: 'V2/U', vars: { V2: [50, 300], U: [150, 500] },
        traps: [['U/V2', 'Inverted: Δh₀/U² = UVθ₂/U².'], ['V2/U^2', 'Δh₀ = UVθ₂, and one U cancels.']], hints: ['Put Δh₀ = UVθ₂ into Δh₀/U² and cancel.'],
        work: ['ψ = Δh₀/U²', 'No inlet swirl: Δh₀ = UVθ₂', 'ψ = UVθ₂/U² = Vθ₂/U'], show: 'ψ = Vθ₂/U' },
      { ctx: 'Degree of reaction for a repeating axial stage with constant Cx: R = 1 − (mean swirl) ÷ U, where the mean swirl is the average of Vθ₁ and Vθ₂. Write R using Vθ₁, Vθ₂ and U.', ask: 'R =', expr: '1 - (V1 + V2)/(2*U)', vars: { V1: [0, 100], V2: [100, 250], U: [250, 450] },
        traps: [['(V1 + V2)/(2*U)', 'That is 1 − R, the stator’s share.'], ['1 - (V1 + V2)/U', 'The mean swirl is half the sum: divide by 2U.'], ['1 - V1 + V2/(2*U)', 'Brackets: the whole sum Vθ₁ + Vθ₂ is divided by 2U.'], ['1 - (V1 + V2)/2*U', 'Brackets: write ÷(2U). Typed as /2*U, the U multiplies instead of divides.']], hints: ['Mean swirl = (Vθ₁ + Vθ₂)/2. Divide it by U and take it from 1.'],
        work: ['mean swirl = (Vθ₁ + Vθ₂)/2', 'R = 1 − mean swirl ÷ U', 'R = 1 − (Vθ₁ + Vθ₂)/(2U)'], show: 'R = 1 − (Vθ₁ + Vθ₂)/(2U)' },
      { ctx: 'A turbine rotor: gas enters with swirl Vθ₂ and leaves with Vθ₃, both counted positive in the direction the blade moves (Vθ₃ is usually negative). Write the work extracted per kg using U, Vθ₂ and Vθ₃.', ask: 'Work extracted per kg =', expr: 'U*(V2 - V3)', vars: { U: [250, 500], V2: [300, 800], V3: [-150, -10] },
        traps: [['U*(V3 - V2)', 'That is the work put in. Extracted work is swirl in minus swirl out.'], ['U*(V2 + V3)', 'Keep Vθ₃ with its sign and subtract it.']], hints: ['Euler with the signs kept: U(Vθ in − Vθ out).'],
        work: ['Work put in = U(Vθ₃ − Vθ₂)', 'Work extracted is its negative:', 'U(Vθ₂ − Vθ₃)'], show: 'Work extracted = U(Vθ₂ − Vθ₃)' },
      { ctx: 'Constant Cx. The blade-relative swirl is Wθ = Cx tan β, and Vθ = U − Wθ. Write Δh₀ = U(Vθ₂ − Vθ₁) using U, Cx, tan β₁ and tan β₂.', ask: 'Δh₀ =', expr: 'U*Cx*(t1 - t2)', vars: { U: [200, 450], Cx: [120, 220], t1: [1.2, 2.5], t2: [0.4, 1.1] },
        traps: [['U*Cx*(t2 - t1)', 'Sign: Vθ₂ − Vθ₁ = Cx tan β₁ − Cx tan β₂.'], ['Cx*(t1 - t2)', 'Multiply by U: Δh₀ = U × ΔVθ.']], hints: ['Vθ₂ − Vθ₁ = (U − Cx tan β₂) − (U − Cx tan β₁).'],
        work: ['Vθ₁ = U − Cx tan β₁, Vθ₂ = U − Cx tan β₂', 'Vθ₂ − Vθ₁ = Cx(tan β₁ − tan β₂)', 'Δh₀ = UCx(tan β₁ − tan β₂)'], show: 'Δh₀ = UCx(tan β₁ − tan β₂)' },
      { ctx: 'From Δh₀ = UCx(tan β₁ − tan β₂), write the loading ψ = Δh₀/U² using the flow coefficient φ = Cx/U and the two angles.', ask: 'ψ =', expr: 'phi*(t1 - t2)', vars: { phi: [0.4, 0.8], t1: [1.2, 2.5], t2: [0.4, 1.1] },
        traps: [['phi*(t2 - t1)', 'Sign: tan β₁ − tan β₂.'], ['(t1 - t2)/phi', 'Cx/U is φ, and it multiplies.']], hints: ['Divide UCx(tan β₁ − tan β₂) by U².'],
        work: ['ψ = UCx(tan β₁ − tan β₂)/U²', '= (Cx/U)(tan β₁ − tan β₂)', '= φ(tan β₁ − tan β₂)'], show: 'ψ = φ(tan β₁ − tan β₂)' }
    ], o);
  }
};

S['m1.inv'] = {
  title: 'Work backwards: speed and work from a target', unit: 'm1', depth: true,
  gen(r, o) {
    if (pv('m1.inv', [1, 0], o)) {
      const V2 = span(r, 70, 160, 1), rt = span(r, 0.6, 1.5, 0.01), dh = Math.round(span(r, 300, 480, 1) * V2 / 500) / 2;
      const U = dh * 1000 / V2, n = U / (2 * PI * rt), N = n * 60;
      return { ctx: `A fan must add ${sig(dh)} kJ/kg at its tip, radius ${sig(rt)} m. Air arrives with no swirl. The stators behind can take at most ${sig(V2)} m/s of swirl. A slower fan needs more swirl for the same work, so what is the lowest shaft speed that works?`,
        givens: [['work Δh₀', dh, 'kJ/kg'], ['tip radius r', rt, 'm'], ['largest exit swirl Vθ₂', V2, 'm/s']],
        steps: [{ label: 'Blade speed', show: `U = Δh₀ ÷ Vθ₂ = ${sig(dh)} × 1,000 J/kJ ÷ ${sig(V2)} m/s`, v: U, unit: 'm/s' },
                { label: 'Revolutions per second', show: `${sig(U)} m/s ÷ (2π × ${sig(rt)} m)`, v: n, unit: 'rev/s' },
                { label: 'Shaft speed', show: `${sig(n)} rev/s × 60 s/min`, v: N, unit: 'rpm' }],
        ask: 'Lowest shaft speed N', ans: N, unit: 'rpm', tol: rel(N, 0.005),
        traps: [[n, 'That is rev/s. Multiply by 60 s/min.'], [N / 1000, 'The work was in kJ/kg: × 1,000 J/kJ first.'], [N / 2, 'Half: one revolution is 2πr, with the radius.'], [U / rt, 'That is ω in rad/s. For rpm: N = ω × 60 ÷ (2π).']],
        hints: ['Euler with no inlet swirl: Δh₀ = U × Vθ₂. Solve for U.', 'Then N = U ÷ (2πr) × 60 s/min.'],
        sense: `U = ${sig(U, 3)} m/s. Fan tips run at about 300 to 480 m/s.` };
    }
    const T1 = span(r, 250, 300, 0.5), eta = span(r, 0.86, 0.92, 0.01), PR = span(r, 1.3, 1.7, 0.01), ex = gam / (gam - 1);
    const tr = Math.pow(PR, 1 / ex), dTi = T1 * (tr - 1), dT = dTi / eta, dh = cp * dT / 1000;
    return { ctx: `A fan must make a pressure ratio of ${sig(PR, 3)} from ${sig(T1)} K with isentropic efficiency ${sig(eta, 2)}. How much work per kilogram must the blades put in? Use cold-air values cp = ${sig(cp, 5)} J/(kg·K) and γ = ${sig(gam, 2)}.`,
      givens: [['pressure ratio', PR, ''], ['inlet T₀₁', T1, 'K'], ['efficiency η', eta, ''], ['cp', cp, 'J/(kg·K)'], ['γ/(γ−1)', ex, '']],
      steps: [{ label: 'Ideal temperature ratio', show: `${sig(PR, 3)} ^ (1 ÷ ${sig(ex, 2)})`, v: tr, unit: '' },
              { label: 'Ideal temperature rise', show: `${sig(T1)} K × (${sig(tr, 5)} − 1)`, v: dTi, unit: 'K' },
              { label: 'Actual temperature rise', show: `${sig(dTi)} K ÷ ${sig(eta, 2)}`, v: dT, unit: 'K' },
              { label: 'Work per kg', show: `${sig(cp, 5)} J/(kg·K) × ${sig(dT)} K ÷ 1,000 J/kJ`, v: dh, unit: 'kJ/kg' }],
      ask: 'Work Δh₀', ans: dh, unit: 'kJ/kg', tol: rel(dh, 0.006),
      traps: [[cp * dTi / 1000, 'That is the ideal work. Losses mean the real work is larger: divide by η.'], [cp * dTi * eta / 1000, 'Divide by η, do not multiply: the real compressor needs more work than the ideal one.'], [cp * T1 * (Math.pow(PR, ex) - 1) / eta / 1000, 'The power is 1/3.5 = (γ−1)/γ, going from pressure to temperature.']],
      hints: ['Run the pressure-ratio chain backwards: pressure ratio → ideal temperature ratio → temperature rise → work.', 'T₀₂/T₀₁ ideal = PR^((γ−1)/γ). Real ΔT₀ = ideal ΔT₀ ÷ η.'],
      sense: 'Fans need about 20 to 60 kJ/kg. Every 1 kJ/kg is about 1 K of temperature rise.' };
  }
};

S['m1.exam'] = {
  title: 'Exam question: booster stage', unit: 'm1', depth: true,
  gen(r) {
    const ex = gam / (gam - 1);
    const q = tries(() => {
      const U0 = span(r, 220, 300, 1), D = span(r, 0.5, 0.9, 0.01), N = Math.round(U0 * 60 / (PI * D) / 100) * 100, U = PI * D * N / 60;
      const Cx = span(r, 120, 170, 1), V1 = span(r, 20, 50, 1), lam = span(r, 0.95, 0.98, 0.01), eta = span(r, 0.86, 0.92, 0.01), T1 = span(r, 290, 330, 1);
      const PR = Math.round(Math.pow(1 + eta * lam * span(r, 0.3, 0.48, 0.01) * U * U / cp / T1, ex) * 1000) / 1000;
      return { D, N, U, Cx, V1, lam, eta, T1, PR };
    }, q => q.PR >= 1.12 && q.PR <= 1.4);
    const { D, N, U, Cx, V1, lam, eta, T1, PR } = q;
    const dT = T1 * (Math.pow(PR, 1 / ex) - 1) / eta, dh = cp * dT, dV = dh / (lam * U), V2 = V1 + dV;
    const b1 = deg(Math.atan((U - V1) / Cx)), b2 = deg(Math.atan((U - V2) / Cx)), a2 = deg(Math.atan(V2 / Cx));
    const W1 = Math.hypot(Cx, U - V1), W2 = Math.hypot(Cx, U - V2), DH = W2 / W1, C2 = Math.hypot(Cx, V2), C3 = Math.hypot(Cx, V1), DHs = C3 / C2;
    const noLam = Math.hypot(Cx, U - V1 - dh / U) / W1, noV1 = Math.hypot(Cx, U - V2) / Math.hypot(Cx, U), lamWrong = Math.hypot(Cx, U - V1 - dh * lam / U) / W1, noIGV = Math.hypot(Cx, U - dV) / Math.hypot(Cx, U);
    return { multi: true,
      ctx: `<strong>Exam question.</strong> One stage of a booster (low-pressure compressor), repeating, at mid-span: mean diameter ${sig(D)} m, ${sig(N)} rpm, axial speed ${sig(Cx)} m/s throughout. The air reaches the rotor with ${sig(V1)} m/s of swirl, and the stator returns it to that swirl. The stage must make a total pressure ratio of ${sig(PR, 4)} from ${sig(T1)} K with isentropic efficiency ${sig(eta, 2)}. Work-done factor λ = ${sig(lam, 2)}: the blades deliver only λ of their Euler work, so the swirl change must be Δh₀ ÷ (λU). Work through the stage: blade angles, the absolute exit angle, both de Haller numbers, and a verdict.`,
      givens: [['mean diameter D', D, 'm'], ['speed N', N, 'rpm'], ['axial speed Cx', Cx, 'm/s'], ['inlet swirl Vθ₁', V1, 'm/s'], ['pressure ratio', PR, ''], ['efficiency η', eta, ''], ['inlet T₀₁', T1, 'K'], ['work-done factor λ', lam, ''], ['cp', cp, 'J/(kg·K)'], ['γ/(γ−1)', ex, '']],
      steps: [{ label: 'Blade speed U', show: `U = π × ${sig(D)} m × ${sig(N)} rev/min ÷ 60 s/min`, v: U, unit: 'm/s' },
              { label: 'Temperature rise ΔT₀', show: `ΔT₀ = ${sig(T1)} K × (${sig(PR, 4)}^(1 ÷ ${sig(ex, 2)}) − 1) ÷ ${sig(eta, 2)}`, v: dT, unit: 'K' },
              { label: 'Work per kg Δh₀', show: `Δh₀ = ${sig(cp, 5)} J/(kg·K) × ${sig(dT)} K`, v: dh, unit: 'J/kg' },
              { label: 'Swirl change ΔVθ', show: `ΔVθ = Δh₀ ÷ (λU) = ${sig(dh)} ÷ (${sig(lam, 2)} × ${sig(U)})`, v: dV, unit: 'm/s' },
              { label: 'Exit swirl Vθ₂', show: `Vθ₂ = ${sig(V1)} + ${sig(dV)} m/s`, v: V2, unit: 'm/s' },
              { label: 'Rotor inlet angle β₁', show: `β₁ = tan⁻¹((${sig(U)} − ${sig(V1)}) ÷ ${sig(Cx)})`, v: b1, unit: '°' },
              { label: 'Rotor exit angle β₂', show: `β₂ = tan⁻¹((${sig(U)} − ${sig(V2)}) ÷ ${sig(Cx)})`, v: b2, unit: '°' },
              { label: 'Stator inlet angle α₂', show: `α₂ = tan⁻¹(${sig(V2)} ÷ ${sig(Cx)})`, v: a2, unit: '°' },
              { label: 'Stator de Haller V₃/V₂', show: `√(${sig(Cx)}² + ${sig(V1)}²) ÷ √(${sig(Cx)}² + ${sig(V2)}²)`, v: DHs, unit: '' },
              { label: 'Relative speed in W₁', show: `W₁ = √(${sig(Cx)}² + (${sig(U)} − ${sig(V1)})²)`, v: W1, unit: 'm/s' },
              { label: 'Relative speed out W₂', show: `W₂ = √(${sig(Cx)}² + (${sig(U)} − ${sig(V2)})²)`, v: W2, unit: 'm/s' },
              { label: 'Rotor de Haller W₂/W₁', show: `W₂ ÷ W₁ = ${sig(W2)} ÷ ${sig(W1)}`, v: DH, unit: '' }],
      ask: 'Rotor de Haller number W₂/W₁', ans: DH, unit: '(ratio, no unit)', tol: 0.004,
      traps: [[1 / DH, 'Inverted: W₂ ÷ W₁, out over in.'], [noLam, 'You left out the work-done factor: the swirl change is Δh₀ ÷ (λU).'], [lamWrong, 'λ goes the other way: the blades deliver only λ of Euler work, so divide by λ (the swirl change gets bigger).'], [noV1, 'The inlet has swirl: the relative swirl at inlet is U − Vθ₁, not U.'], [noIGV, 'You dropped the inlet swirl everywhere. It enters W₁ (U − Vθ₁) and Vθ₂ (Vθ₁ + ΔVθ).']],
      hints: ['Chain: U → ΔT₀ from the pressure ratio → Δh₀ → swirl change (Euler with λ) → Vθ₂ → angles → W₁, W₂.', 'Relative swirl is U − Vθ at both inlet and exit; W = √(Cx² + (U − Vθ)²). The stator sees absolute speeds V = √(Cx² + Vθ²).'],
      judge: { q: 'Verdict on the rotor', choices: ['Passes de Haller (W₂/W₁ ≥ 0.72)', 'Fails de Haller (W₂/W₁ < 0.72)'], ans: DH >= DHMIN ? 0 : 1 },
      sense: `Rotor W₂/W₁ = ${sig(DH, 3)}: ${DH >= DHMIN ? 'passes' : 'fails'}. Stator V₃/V₂ = ${sig(DHs, 3)}: ${DHs >= DHMIN ? 'passes' : 'fails'}. The rotor turns the flow ${sig(b1 - b2, 3)}°. In an exam, write each line like this chain, with units, and state each verdict in words.` };
  }
};

/* an answer right to 3 significant figures is right (the learner is told to give 3) */
const sf3 = v => v === 0 ? 0 : 0.5 * 10 ** (Math.floor(Math.log10(Math.abs(v))) - 2);
Object.values(S).forEach(k => { const g = k.gen; k.gen = (r, o) => { const p = g(r, o); if (p.ans !== undefined) { p.tol = Math.max(p.tol, sf3(p.ans) * 1.001); if (p.traps) p.traps = p.traps.filter(([t]) => Math.abs(t - p.ans) > p.tol); } return p; }; });
window.JetSkills = S;
})();
