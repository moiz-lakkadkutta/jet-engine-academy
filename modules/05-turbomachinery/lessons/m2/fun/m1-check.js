/* made by fun/from-m1.mjs from m1's skills.js; do not edit. Only the two skills m2's check asks */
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

S['m1.euler'] = {
  title: "Work from Euler's equation", unit: 'm1',
  gen(r, o) {
    const k = pv('m1.euler', ['fan', 'axial', 'turbo', 'turbine'], o);
    if (k === 'fan') {
      const D = span(r, 1.6, 3.0, 0.02), N = Math.round(span(r, 330, 440, 1) * 60 / (PI * D) / 10) * 10, U = PI * D * N / 60, V2 = Math.round(U * span(r, 0.22, 0.33, 0.01)), dh = U * V2 / 1000;
      return { ctx: `A fan like ESN 011’s: tip diameter ${sig(D)} m, ${sig(N)} rpm. Air arrives with no swirl and leaves the blade tip with ${sig(V2)} m/s of swirl. How much work does the tip put into each kilogram?`,
        givens: [['tip diameter D', D, 'm'], ['speed N', N, 'rpm'], ['exit swirl Vθ₂', V2, 'm/s']],
        steps: [{ label: 'Tip speed U', show: `U = π × ${sig(D)} m × ${sig(N)} rev/min ÷ 60 s/min`, v: U, unit: 'm/s', traps: [[U * 2 * PI, 'That is 2π times too big: π × D is already the distance of one revolution.'], [U / 60, 'Divide by 60 once only: rpm ÷ 60 gives rev/s.']] },
                { label: 'Work per kg', show: `Δh₀ = U × Vθ₂ = ${sig(U)} m/s × ${sig(V2)} m/s ÷ 1,000 J/kJ`, v: dh, unit: 'kJ/kg' }],
        ask: 'Work Δh₀', ans: dh, unit: 'kJ/kg', tol: rel(dh, 0.006),
        traps: [[dh * 1000, 'Right number, wrong unit: m²/s² is J/kg. Divide by 1,000 for kJ/kg.'], [dh * 2, 'Twice the right value: π × D already gives one revolution; 2π goes with the radius.'], [dh * 60, '60 times too big: rpm is per minute, so divide by 60 s/min.'], [dh / 2, 'Half the right value: πD is one revolution; with the radius it would be 2πr.']],
        hints: ['No inlet swirl, so Euler is Δh₀ = U × Vθ₂.', 'U = πDN ÷ 60. m/s × m/s = J/kg.'],
        sense: 'ESN 011’s fan tip needs about 42 kJ/kg; fan tips need about 25 to 70 kJ/kg. Every 1 kJ/kg warms the air by about 1 K.' };
    }
    if (k === 'axial') {
      // realistic stage: blade speed 250 to 400 m/s, loading ψ = ΔVθ/U of 0.3 to 0.45
      const { rm, N, V1, U, V2 } = tries(() => { const rm = span(r, 0.2, 0.35, 0.01), N = Math.round(span(r, 240, 360, 1) * 60 / (2 * PI * rm) / 100) * 100, V1 = span(r, 30, 80, 1);
        const U = 2 * PI * rm * N / 60, V2 = V1 + Math.round(U * span(r, 0.3, 0.42, 0.01)); return { rm, N, V1, U, V2 }; }, q => q.U * (q.V2 - q.V1) <= 45000);
      const d = V2 - V1, dh = U * d / 1000;
      return { ctx: `An axial compressor stage has mean radius ${sig(rm)} m and runs at ${sig(N)} rpm. The air arrives with ${sig(V1)} m/s of swirl and leaves the rotor with ${sig(V2)} m/s. How much work does the rotor put into each kilogram?`,
        givens: [['mean radius r', rm, 'm'], ['speed N', N, 'rpm'], ['inlet swirl Vθ₁', V1, 'm/s'], ['exit swirl Vθ₂', V2, 'm/s']],
        steps: [{ label: 'Blade speed', show: `U = 2π × ${sig(rm)} m × ${sig(N)} rev/min ÷ 60 s/min`, v: U, unit: 'm/s' },
                { label: 'Change in swirl', show: `${sig(V2)} − ${sig(V1)} m/s`, v: d, unit: 'm/s', traps: [[V1 + V2, 'Change means subtract: Vθ₂ − Vθ₁.'], [V2, 'You used the exit swirl alone. Work comes from the change in swirl: Vθ₂ − Vθ₁.']] },
                { label: 'Work per kg', show: `Δh₀ = U × ΔVθ = ${sig(U)} m/s × ${sig(d)} m/s ÷ 1,000 J/kJ`, v: dh, unit: 'kJ/kg', traps: [[U * V2 / 1000, 'You used the exit swirl alone. Work comes from the change in swirl: Vθ₂ − Vθ₁.'], [U * d, 'Right number, wrong unit: m²/s² is J/kg. Divide by 1,000 for kJ/kg.']] }],
        ask: 'Work Δh₀', ans: dh, unit: 'kJ/kg', tol: rel(dh, 0.006),
        traps: [[dh * 1000, 'Right number, wrong unit: m²/s² is J/kg. Divide by 1,000 for kJ/kg.'], [U * V2 / 1000, 'You used the exit swirl alone. Work comes from the change in swirl: Vθ₂ − Vθ₁.'], [U * (V1 + V2) / 1000, 'Change means subtract: Vθ₂ − Vθ₁.'], [dh / 2, 'Half the right value: with the radius, one revolution is 2πr; πr is half of it.'], [dh * 60, '60 times too big: rpm is per minute, so divide by 60 s/min.'], [dh / (2 * PI), 'You left out 2π: U = 2πrN/60.'], [dh * 60 / (2 * PI), 'N is in rev/min, not rad/s: ω = 2πN/60, then U = ωr.'], [d * rm, 'You multiplied the change in swirl by the radius. Multiply it by the blade speed: U = 2πrN ÷ 60.']],
        hints: ['Euler: work per kg = U₂Vθ₂ − U₁Vθ₁. In an axial stage U₁ = U₂ = U.', 'Find U from rpm and radius: U = 2πrN ÷ 60. Then multiply by the change in swirl. m/s × m/s = J/kg.'],
        sense: 'One axial compressor stage typically adds 15 to 45 kJ/kg; about 1 kJ/kg raises the air temperature by 1 K.' };
    }
    if (k === 'turbo') {
      const D = span(r, 0.04, 0.08, 0.002), N = Math.round(span(r, 380, 520, 1) * 60 / (PI * D) / 1000) * 1000, sl = span(r, 0.86, 0.92, 0.01);
      const U2 = PI * D * N / 60, V2 = sl * U2, dh = U2 * V2 / 1000;
      return { ctx: `A car turbocharger’s compressor wheel is ${sig(D * 1000)} mm across (${sig(D, 3)} m) and spins at ${sig(N)} rpm. Here the wheel throws the air outwards, so the radius grows from inlet to exit. Its blades are radial at the tip. Air enters with no swirl and leaves the tip with swirl equal to ${sig(sl, 2)} × the tip speed: for radial blades, that fraction is the slip factor σ. Work per kilogram?`,
        givens: [['tip diameter', D, 'm'], ['speed N', N, 'rpm'], ['slip factor σ', sl, '']],
        steps: [{ label: 'Tip speed', show: `U₂ = π × ${sig(D)} m × ${sig(N)} rev/min ÷ 60 s/min`, v: U2, unit: 'm/s', traps: [[U2 * 1000, 'The diameter was in millimetres: ÷ 1,000 for metres.'], [U2 * 2, 'π × D is already the distance of one revolution; 2π goes with the radius.']] },
                { label: 'Exit swirl', show: `Vθ₂ = ${sig(sl, 2)} × ${sig(U2)} m/s`, v: V2, unit: 'm/s', traps: [[U2, 'That is the tip speed: the air leaves with only σ of it as swirl. Multiply by the slip factor σ.']] },
                { label: 'Work per kg', show: `Δh₀ = U₂Vθ₂ − 0 = ${sig(U2)} × ${sig(V2)} ÷ 1,000 J/kJ`, v: dh, unit: 'kJ/kg' }],
        ask: 'Work Δh₀', ans: dh, unit: 'kJ/kg', tol: rel(dh, 0.006),
        traps: [[dh * 1000, 'm²/s² is J/kg. Divide by 1,000 for kJ/kg.'], [U2 * U2 / 1000, 'You assumed the air leaves with the full tip speed as swirl. Multiply by the slip factor.'], [dh * 4, 'Twice the tip speed: you used the diameter as the radius.']],
        hints: ['No inlet swirl, so Euler is just U₂ × Vθ₂.', 'Tip speed from π D N ÷ 60, then swirl = σ × U₂.'],
        sense: 'A turbocharger wheel typically adds 120 to 250 kJ/kg, several times an axial stage, because the air leaves the wheel with nearly the full tip speed as swirl.' };
    }
    // turbine: blade speed 320 to 420 m/s, loading 1.2 to 1.8, exit swirl 0.1 to 0.3 U against rotation, relative flow speeds up
    const p = tries(() => { const rm = span(r, 0.3, 0.5, 0.01), N = Math.round(span(r, 320, 420, 1) * 60 / (2 * PI * rm) / 100) * 100, U = 2 * PI * rm * N / 60, V3 = -Math.round(U * span(r, 0.1, 0.3, 0.01) / 5) * 5, V2 = Math.round(U * span(r, 1.2, 1.8, 0.01) / 5) * 5 + V3; return { rm, N, U, V2, V3 }; }, q => q.U - q.V3 > Math.abs(q.V2 - q.U) && q.V2 < 700);
    const { rm, N, U, V2, V3 } = p, d = V2 - V3, dh = U * d / 1000;
    return { ctx: `A turbine works in the opposite direction: the gas loses its swirl and the blade takes the work. A turbine rotor (mean radius ${sig(rm)} m, ${sig(N)} rpm) receives gas with ${sig(V2)} m/s of swirl from the vanes. The gas leaves the rotor with ${sig(-V3)} m/s of swirl against the direction the blade moves, written as ${sig(V3)} m/s. How much work does each kilogram give the rotor?`,
      givens: [['mean radius r', rm, 'm'], ['speed N', N, 'rpm'], ['swirl in Vθ₂', V2, 'm/s'], ['swirl out Vθ₃', V3, 'm/s']],
      steps: [{ label: 'Blade speed', show: `U = 2π × ${sig(rm)} m × ${sig(N)} rev/min ÷ 60 s/min`, v: U, unit: 'm/s' },
              { label: 'Swirl given up, Vθ₂ − Vθ₃', show: `${sig(V2)} − (${sig(V3)}) m/s`, v: d, unit: 'm/s', traps: [[V2 + V3, 'Sign error: the exit swirl is negative, and subtracting a negative number adds its size.']] },
              { label: 'Work extracted per kg', show: `${sig(U)} m/s × ${sig(d)} m/s ÷ 1,000 J/kJ`, v: dh, unit: 'kJ/kg' }],
      ask: 'Work extracted', ans: dh, unit: 'kJ/kg', tol: rel(dh, 0.006),
      traps: [[U * (V2 + V3) / 1000, 'Sign error: the exit swirl is negative, and subtracting a negative number adds its size.'], [dh * 1000, 'm²/s² is J/kg. Divide by 1,000 for kJ/kg.'], [dh / 2, 'Half the right value: with the radius, one revolution is 2πr; πr is half of it.'], [dh * 60, '60 times too big: rpm is per minute, so divide by 60 s/min.'], [dh / (2 * PI), 'You left out 2π: U = 2πrN/60.'], [dh * 60 / (2 * PI), 'N is in rev/min, not rad/s: ω = 2πN/60, then U = ωr.']],
      hints: ['Same equation, opposite direction: work out = U × (Vθ in − Vθ out).', 'Keep the sign: Vθ₃ is negative.'],
      sense: 'A turbine stage typically extracts 120 to 320 kJ/kg, several times what one compressor stage adds, which is why one turbine stage can drive several compressor stages.' };
  },
  verify(p) { const g = Object.fromEntries(p.givens.map(([k, v]) => [k, v])); if (g['slip factor σ']) { const U = PI * g['tip diameter'] * g['speed N'] / 60; return U * U * g['slip factor σ'] / 1000; } if (g['tip diameter D']) return PI * g['tip diameter D'] * g['speed N'] / 60 * g['exit swirl Vθ₂'] / 1000; const U = 2 * PI * g['mean radius r'] * g['speed N'] / 60; return U * ((g['exit swirl Vθ₂'] ?? g['swirl in Vθ₂']) - (g['inlet swirl Vθ₁'] ?? g['swirl out Vθ₃'])) / 1000; }
};

S['m1.tri'] = {
  title: 'Exit velocity triangle', unit: 'm1',
  gen(r, o) {
    const form = pv('m1.tri', ['beta2', 'alpha2', 'swirl'], o), where = pick(r, ['a fan blade tip', 'a fan blade at mid-span', 'a compressor rotor at mid-span']);
    const tip = where === 'a fan blade tip';
    const { U, Cx, V2 } = tries(() => { const U = tip ? span(r, 330, 460, 1) : span(r, 260, 380, 1), Cx = span(r, 140, 200, 1), V2 = Math.round(U * (tip ? span(r, 0.22, 0.33, 0.01) : span(r, 0.25, 0.42, 0.01))); return { U, Cx, V2 }; },
      q => !nearLimit(Math.hypot(q.Cx, q.U - q.V2) / Math.hypot(q.Cx, q.U)) && (!tip || q.U * q.V2 <= 70000));
    const Wt = U - V2, W2 = Math.hypot(Cx, Wt), b2 = deg(Math.atan(Wt / Cx)), b1 = deg(Math.atan(U / Cx)), DH = W2 / Math.hypot(Cx, U);
    const senseT = `The inlet angle was tan⁻¹(U/Cx) = ${sigz(b1, 3)}°, so the blade turns the flow ${(b1 - b2).toFixed(1)}° towards the axis. W₂/W₁ = ${sigz(DH)}: ${DH >= DHMIN ? 'this passes de Haller’s rule of thumb.' : 'below about 0.72, so the flow on this section would be at risk of separating: a designer would lower the loading or raise the blade speed.'}`;
    if (form === 'alpha2') { const a2 = deg(Math.atan(V2 / Cx)), V2a = Math.hypot(Cx, V2);
      return { tri: { U, Cx, V1: 0, V2, ask: 'a2' }, ctx: `At ${where}: blade speed ${sig(U)} m/s, axial speed ${sig(Cx)} m/s, no swirl at inlet, and the rotor leaves ${sig(V2)} m/s of swirl in the air. The stator vanes behind it stand still. At what angle from the axis does the air arrive at the stator?`,
        givens: [['blade speed U', U, 'm/s'], ['axial speed Cx', Cx, 'm/s'], ['exit swirl Vθ₂', V2, 'm/s']],
        steps: [{ label: 'Swirl the stator sees', show: 'The stator stands still, so it sees the absolute velocity: swirl Vθ₂, not U − Vθ₂', v: V2, unit: 'm/s', traps: [[Wt, 'That is the swirl the moving blade sees. The stator stands still and sees the absolute swirl Vθ₂.']] },
                { label: 'Absolute speed V₂', show: `V₂ = √(${sig(Cx)}² + ${sig(V2)}²)`, v: V2a, unit: 'm/s', traps: [[W2, 'That is W₂, the speed the blade sees. The stator sees V₂ = √(Cx² + Vθ₂²).']] },
                { label: 'Absolute exit angle α₂', show: `α₂ = tan⁻¹(${sig(V2)} ÷ ${sig(Cx)})`, v: a2, unit: '°', traps: [[deg(Math.atan(Cx / V2)), 'Inverted: tan α₂ = swirl ÷ Cx (angles are measured from the axis).']] }],
        ask: 'Absolute angle α₂', ans: a2, unit: '°', tol: 0.2,
        traps: [[b2, 'That is β₂, the angle the moving blade sees. The stator stands still and sees the absolute swirl Vθ₂.'], [Math.atan(V2 / Cx), 'That is in radians. Use degrees.'], [90 - a2, 'Inverted: angles here are measured from the axis, tan α₂ = Vθ₂ ÷ Cx.']],
        hints: ['A vane that stands still sees the air’s absolute velocity: axial Cx and swirl Vθ₂.', 'α₂ = tan⁻¹(Vθ₂ ÷ Cx).'],
        sense: `The blade sees β₂ = ${sigz(b2, 3)}°; the stator sees α₂ = ${sigz(a2, 3)}°. The same air, seen from two frames, has two different angles. The stator turns it back to near axial.` }; }
    if (form === 'swirl') { const B2 = Math.round(b2 * 2) / 2, V2s = U - Cx * Math.tan(B2 * PI / 180), DHs = Math.hypot(Cx, U - V2s) / Math.hypot(Cx, U);
      return { tri: { U, Cx, V1: 0, V2: V2s, ask: 'V2', B2 }, ctx: `At ${where}: blade speed ${sig(U)} m/s, axial speed ${sig(Cx)} m/s, no swirl at inlet. The blade’s trailing edge sends the air off at β₂ = ${sig(B2, 3)}° from the axis, as the blade sees it. How much swirl does the air leave with, as a stationary vane sees it?`,
        givens: [['blade speed U', U, 'm/s'], ['axial speed Cx', Cx, 'm/s'], ['relative exit angle β₂', B2, '°']],
        steps: [{ label: 'Relative swirl Wθ₂ (its size)', show: `Cx tan β₂ = ${sig(Cx)} × tan ${sig(B2, 3)}°`, v: U - V2s, unit: 'm/s', traps: [[Cx / Math.tan(B2 * PI / 180), 'Inverted: tan β₂ = relative swirl ÷ Cx, so relative swirl = Cx × tan β₂.'], [Cx * Math.sin(B2 * PI / 180), 'That uses sin. In the triangle, the relative swirl is opposite β₂ and Cx is adjacent: use tan.'], [Cx * Math.tan(B2), 'Your calculator is in radians. Switch it to degrees.']] },
                { label: 'Absolute swirl Vθ₂', show: `U − Wθ₂ = ${sig(U)} − ${sig(U - V2s)} m/s`, v: V2s, unit: 'm/s', traps: [[U + (U - V2s), 'Relative to the blade the air lags by Wθ₂, so the absolute swirl is U minus it.']] }],
        ask: 'Exit swirl Vθ₂', ans: V2s, unit: 'm/s', tol: rel(V2s, 0.01),
        traps: [[U - V2s, 'That is the relative swirl Wθ₂, what the blade sees. A stationary vane sees U − Wθ₂.'], [Cx * Math.tan(B2 * PI / 180) + U, 'Relative to the blade the air lags: subtract Wθ₂ from U.']],
        hints: ['Relative swirl from the angle: Wθ₂ = Cx tan β₂.', 'The air lags the blade by Wθ₂, so its absolute swirl is Vθ₂ = U − Cx tan β₂.'],
        sense: `W₂/W₁ = ${sigz(DHs)}: ${DHs >= DHMIN ? 'this passes de Haller’s rule of thumb.' : 'below about 0.72, so this section is overloaded.'}` }; }
    return { tri: { U, Cx, V1: 0, V2, ask: 'b2' }, ctx: `At ${where}: blade speed ${sig(U)} m/s, axial speed ${sig(Cx)} m/s, no swirl at inlet, and the rotor leaves ${sig(V2)} m/s of swirl in the air. At what angle from the axis does the air leave the blade, as the blade sees it?`,
      givens: [['blade speed U', U, 'm/s'], ['axial speed Cx', Cx, 'm/s'], ['exit swirl Vθ₂', V2, 'm/s']],
      steps: [{ label: 'Relative swirl Wθ₂ (its size)', show: `U − Vθ₂ = ${sig(U)} − ${sig(V2)} m/s`, v: Wt, unit: 'm/s', traps: [[U + V2, 'Relative to the blade the air lags behind: its relative swirl is smaller than U, not larger.']] },
              { label: 'Relative speed W₂', show: `W₂ = √(${sig(Cx)}² + ${sig(Wt)}²)`, v: W2, unit: 'm/s', traps: [[Math.hypot(Cx, V2), 'That uses the absolute swirl Vθ₂. The blade sees the relative swirl U − Vθ₂.'], [Cx + Wt, 'Add the squares, then take the square root: W₂ = √(Cx² + Wθ₂²).']] },
              { label: 'Relative exit angle β₂', show: `β₂ = tan⁻¹(${sig(Wt)} ÷ ${sig(Cx)})`, v: b2, unit: '°', traps: [[deg(Math.atan(Cx / Wt)), 'Inverted: tan β₂ = relative swirl ÷ Cx (β is measured from the axis).']] }],
      ask: 'Exit angle β₂', ans: b2, unit: '°', tol: 0.2,
      traps: [[deg(Math.atan(V2 / Cx)), 'That is the absolute angle α₂ (what a stationary vane sees). The blade sees the relative swirl U − Vθ₂.'], [deg(Math.atan((U + V2) / Cx)), 'The air is swirled in the blade’s direction, so relative to the blade it lags behind: its relative swirl is smaller than U, not larger.'], [Math.atan(Wt / Cx), 'That is in radians. Use degrees.'], [b1, 'That is the inlet angle β₁ (blade speed over Cx). The question asks for the exit, after the swirl is added.'], [90 - b2, 'Inverted: that angle is measured from the direction the blade moves. β is measured from the axis: tan β₂ = relative swirl ÷ Cx.']],
      hints: ['The blade moves at U; the air now swirls at Vθ₂ in the same direction. Relative to the blade, the air’s swirl is U − Vθ₂.', 'β₂ = tan⁻¹((U − Vθ₂) ÷ Cx).'],
      sense: senseT };
  }
};

K.add(S);
})();
