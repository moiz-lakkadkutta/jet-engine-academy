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
const LB_PER_KG = 2.2046, N_PER_LBF = 4.4482;   // the factors as shown to the learner, so every worked line reproduces its result
/* sense lines quote a ratio or an angle to n figures, zeros kept: 0.740, 12.0° */
const sigz = (v, n = 3) => { if (!Number.isFinite(v)) return '–'; const t = Math.abs(v).toPrecision(n); return Math.abs(v) >= 1000 || /e/.test(t) ? sig(v, n) : (v < 0 ? '−' : '') + t; };
const sig = (v, n = 4) => { if (!Number.isFinite(v)) return '–'; if (v === 0) return '0'; const d = Math.max(0, Math.min(6, n - 1 - Math.floor(Math.log10(Math.abs(v))))); return (v < 0 ? '−' : '') + Math.abs(v).toLocaleString('en-GB', { maximumFractionDigits: d }); };
const pick = (r, a) => a[Math.floor(r() * a.length)];
/* variants come round in a shuffled cycle, so every machine and every derivation turns up before any repeats */
const bags = {};
let LASTV = null, LASTN = 1;   // the variant the last generator call chose, as 'key:index'
const cycle = (key, a) => { LASTN = a.length; const b = bags[key] || (bags[key] = []); if (!b.length) b.push(...a.map((_, i) => i).sort(() => Math.random() - 0.5)); const i = b.pop(); LASTV = key + ':' + i; return a[i]; };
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
      { what: 'an HP compressor rotor’s blades', D: span(r, 0.5, 0.9, 0.01), v: span(r, 280, 450, 1), q: 100 }
    ]);
    m.N = Math.max(m.q, Math.round(m.v * 60 / (PI * m.D) / m.q) * m.q);   // realistic tip speeds: pick the speed, derive the rpm
    const rr = m.D / 2, C = 2 * PI * rr, n = m.N / 60, v = C * n;
    return {
      ctx: `How fast does the tip of ${m.what} move?`,
      givens: [['tip diameter D', m.D, 'm'], ['speed N', m.N, 'rpm']],
      steps: [
        { label: 'Radius', show: `r = D ÷ 2 = ${sig(m.D)} m ÷ 2`, v: rr, unit: 'm' },
        { label: 'One revolution (circumference)', show: `2π × ${sig(rr)} m`, v: C, unit: 'm' },
        { label: 'Revolutions per second', show: `${sig(m.N)} rev/min ÷ 60 s/min`, v: n, unit: 'rev/s' },
        { label: 'Tip speed', show: `${sig(C)} m × ${sig(n)} rev/s`, v, unit: 'm/s' }
      ],
      ask: 'Tip speed v', ans: v, unit: 'm/s', tol: rel(v, 0.005),
      traps: [[v * 60, 'That is 60 times too big: rpm is per minute, so divide by 60 s/min to get revolutions per second.'],
              [v * 2, 'Twice the right value: you used the diameter where the formula needs the radius.'],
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
        steps: [{ label: 'Per hour', show: `${sig(w)} kg/s × 3,600 s/h`, v: h, unit: 'kg/h' }, { label: 'In pounds', show: `${sig(h)} kg/h × 2.2046 lb/kg`, v: lb, unit: 'lb/h' }],
        ask: 'Fuel flow', ans: lb, unit: 'lb/h', tol: rel(lb, 0.005),
        traps: [[h, 'That is kg/h. One more factor: × 2.2046 lb/kg.'], [h / LB_PER_KG, 'The kg/lb factor is inverted: kilograms must cancel, so kg goes on the bottom.'], [w * LB_PER_KG, 'That is pounds per second. You still need × 3,600 s/h.']],
        hints: ['Write each factor as a fraction equal to 1, with units. Which units must cancel?', 'kg/s × (3,600 s / 1 h) × (2.2046 lb / 1 kg).'], sense: 'A pound is less than half a kilogram and an hour is 3,600 seconds, so the number grows a lot.' };
    }
    if (k === 'thrust') {
      const F = span(r, 60, 480, 0.5), N = F * 1000, lbf = N / N_PER_LBF;
      return { ctx: `A type certificate lists take-off thrust as ${sig(F)} kN. The airline's charts use pounds-force. Convert it.`, givens: [['thrust', F, 'kN'], ['1 kN', 1000, 'N'], ['1 lbf', N_PER_LBF, 'N']],
        steps: [{ label: 'In newtons', show: `${sig(F)} kN × 1,000 N/kN`, v: N, unit: 'N' }, { label: 'In pounds-force', show: `${sig(N)} N ÷ 4.4482 N/lbf`, v: lbf, unit: 'lbf' }],
        ask: 'Thrust', ans: lbf, unit: 'lbf', tol: rel(lbf, 0.005),
        traps: [[N * N_PER_LBF, 'Inverted: newtons must cancel, so use 1 lbf / 4.4482 N.'], [F / N_PER_LBF, 'You skipped kN to N: × 1,000 N/kN first.']],
        hints: ['Go kN to N to lbf. Write each factor with its units.', 'kN × (1,000 N / 1 kN) × (1 lbf / 4.4482 N).'], sense: 'One lbf is about 4.4 N, so the lbf number is about a quarter of the newton number.' };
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
      ctx: `Air flows into a rotor axially at ${sig(Cx)} m/s. The blade moves across the flow at ${sig(U)} m/s. At what angle from the axis does the air arrive, as the blade sees it?`,
      givens: [['axial speed Cx', Cx, 'm/s'], ['blade speed U', U, 'm/s']],
      steps: [{ label: 'Relative speed', show: `√(${sig(Cx)}² + ${sig(U)}²)`, v: W, unit: 'm/s' }, { label: 'Angle from the axis', show: `tan⁻¹(${sig(U)} ÷ ${sig(Cx)})`, v: b, unit: '°' }],
      ask: 'Relative flow angle β', ans: b, unit: '°', tol: 0.2,
      traps: [[90 - b, 'That angle is measured from the direction the blade moves. β is measured from the axis: opposite (U) over adjacent (Cx).'], [Math.atan(U / Cx), 'That is in radians. Use degrees.']],
      hints: ['Draw it: axial speed along the axis, blade speed across it. Which angle is β?', 'tan β = opposite ÷ adjacent = U ÷ Cx.'],
      sense: `The faster the blade relative to the flow, the closer β gets to 90°. Here U/Cx = ${sigz(U / Cx, 3)}.`
    };
  }
};

/* ---------- m1 core. gen(r, o): o.first gives the Watch-like machine (the ESN 011-style fan), used for worked and guided items ---------- */
const pv = (key, a, o) => { if (o && o.first) { LASTV = key + ':0'; LASTN = a.length; return a[0]; } return cycle(key, a); };
const nearLimit = x => Math.abs(x - 0.72) < 0.006;   // a verdict this close to the limit would hang on rounding: draw again
const tries = (f, ok) => { let p; for (let i = 0; i < 3000; i++) { p = f(); if (ok(p)) return p; } return p; };   // a draw that breaks the limits is a last resort (check.mjs counts them)
const DHMIN = 0.72;
/* solidity that gives a diffusion factor drawn around a limit, so about a third of sections fail; rounded to 0.05 and kept away from the limit */
const solFor = (r, W1, W2, dV, lim, lo, hi) => { let sol = 1; for (let i = 0; i < 80; i++) { const tgt = span(r, lo, hi, 0.005), d = tgt - 1 + W2 / W1; if (d <= 0.02) continue; sol = Math.round(dV / (2 * W1 * d) * 20) / 20; const DF = 1 - W2 / W1 + dV / (2 * sol * W1); if (sol >= 0.5 && sol <= 2.2 && Math.abs(DF - lim) >= 0.012) return sol; } return sol; };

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
        traps: [[dh * 1000, 'Right number, wrong unit: m²/s² is J/kg. Divide by 1,000 for kJ/kg.'], [U * V2 / 1000, 'You used the exit swirl alone. Work comes from the change in swirl: Vθ₂ − Vθ₁.'], [U * (V1 + V2) / 1000, 'Change means subtract: Vθ₂ − Vθ₁.'], [dh / 2, 'Half the right value: with the radius, one revolution is 2πr; πr is half of it.'], [dh * 60, '60 times too big: rpm is per minute, so divide by 60 s/min.'], [dh / (2 * PI), 'You left out 2π: U = 2πrN/60.'], [dh * 60 / (2 * PI), 'N is in rev/min, not rad/s: ω = 2πN/60, then U = ωr.']],
        hints: ['Euler: work per kg = U₂Vθ₂ − U₁Vθ₁. In an axial stage U₁ = U₂ = U.', 'Find U from rpm and radius, then multiply by the change in swirl. m/s × m/s = J/kg.'],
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
              { label: 'Ideal temperature ratio', show: `1 + ${sig(eta, 2)} × ${sig(dT)} K ÷ ${sig(T1)} K`, v: base, unit: '', tol4: true, traps: [[1 + dT / T1, 'You left out η: only the fraction η of the temperature rise is used for pressure.'], [1 + dT / (eta * T1), 'Multiply by η, do not divide.'], [dT / T1, 'Add 1: the ratio is (Tt₁ + η ΔTt) ÷ Tt₁.'], [1 / base, 'Inverted: exit over inlet, so the ratio is above 1.']] },
              { label: 'Pressure ratio', show: `${base.toFixed(4)} ^ ${sig(ex, 2)}`, v: PR, unit: '', tol4: true, traps: [[base * ex, 'Use 3.5 as an exponent (^3.5); do not multiply by 3.5.'], [Math.pow(base, 1 / ex), 'The exponent is 3.5, not 1/3.5: pressure rises faster than temperature.'], [1 / PR, 'Inverted: the exit pressure is the higher one, so the ratio is above 1.']] },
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
        ask: 'Largest work Δh₀', ans: dh, unit: 'kJ/kg', tol: rel(dh, 0.01),
        traps: [[U * Wt / 1000, 'That used the relative swirl. Euler uses the absolute swirl Vθ₂ = U − Wθ₂.'], [dh * 1000, 'm²/s² is J/kg. Divide by 1,000 for kJ/kg.'], [U * (U - Math.sqrt(Math.max(0, (W1 / DHMIN) ** 2 - Cx * Cx))) / 1000, 'W₂ is the smaller speed: 0.72 × W₁, not W₁ ÷ 0.72.']],
        hints: ['Work backwards: the limit sets W₂, W₂ and Cx set the relative swirl, and U minus that is the absolute swirl.', 'W₂ = 0.72 W₁; Wθ₂ = √(W₂² − Cx²); Vθ₂ = U − Wθ₂; Δh₀ = UVθ₂.'],
        sense: `At most ${sigz(dh, 3)} kJ/kg at this section. A faster blade raises this limit, which is why slowing a fan down eventually fails de Haller (the design task). At fan tips the relative flow is often faster than sound; there de Haller is only a first check.` };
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

/* formula skills: each item has work (the derivation lines); stage 0 shows another item worked in full, stage 1 gives the first line */
S['m1.derive'] = {
  title: 'Rearrange and derive (formulas)', unit: 'm1', kind: 'formula',
  gen(r, o) {
    return pv('m1.derive', [
      { m: 'solve', ctx: 'Blade speed and shaft speed: U = ωr, and ω = 2πN/60 for N in rpm. Write the shaft speed N (rpm) using U and the diameter D.', ask: 'N =', expr: '60*U/(pi*D)', vars: { U: [150, 500], D: [0.3, 3] },
        traps: [['60*U/(2*pi*D)', 'The diameter is already 2r: check the factor 2.'], ['U/(pi*D)', 'That is rev/s. Multiply by 60 s/min for rpm.'], ['60*U*pi*D', 'Divide by πD: one revolution moves the tip πD metres.']], hints: ['Start from U = πDN/60 and get N alone.'], hints1: ['Multiply both sides by 60, then divide both sides by πD.'],
        work: ['U = ωr = (2πN/60)(D/2) = πDN/60', 'Multiply both sides by 60: 60U = πDN', 'Divide both sides by πD: N = 60U/(πD)'], show: 'N = 60U/(πD)' },
      { m: 'sub', easy: true, ctx: 'Fan section, no inlet swirl. The relative speed at inlet is W₁ = √(Cx² + U²). At exit the relative swirl is U − Vθ₂. Write W₂ using Cx, U and Vθ₂.', ask: 'W₂ =', expr: 'sqrt(Cx^2 + (U - V2)^2)', vars: { Cx: [120, 220], U: [250, 480], V2: [50, 200] },
        traps: [['sqrt(Cx^2 + V2^2)', 'That is the absolute speed V₂. The blade sees the relative swirl U − Vθ₂.'], ['sqrt(Cx^2 + (U + V2)^2)', 'Relative swirl is U minus the absolute swirl.'], ['Cx + U - V2', 'Add the squares, then take the root.']], hints: ['Same form as W₁, with the exit relative swirl in place of U.'],
        work: ['W² = Cx² + (relative swirl)²', 'At exit, relative swirl = U − Vθ₂', 'W₂ = √(Cx² + (U − Vθ₂)²)'], show: 'W₂ = √(Cx² + (U − Vθ₂)²)' },
      { m: 'solve', easy: true, ctx: 'Euler for a fan section with no inlet swirl: Δh₀ = UVθ₂. Find the blade speed U that gives the work Δh₀ at the exit swirl Vθ₂.', ask: 'U =', expr: 'dh/V2', vars: { dh: [10000, 90000], V2: [50, 250] },
        traps: [['V2/dh', 'Inverted: divide the work by the swirl.'], ['dh*V2', 'Divide, do not multiply.']], hints: ['Divide both sides of Δh₀ = UVθ₂ by Vθ₂.'],
        work: ['Δh₀ = UVθ₂', 'Divide both sides by Vθ₂:', 'U = Δh₀/Vθ₂'], show: 'U = Δh₀/Vθ₂. More swirl allowed means a slower fan.' },
      { m: 'sub', easy: true, ctx: 'An axial rotor with inlet swirl Vθ₁. The relative inlet swirl is U − Vθ₁. Write tan β₁ (β₁ from the axis) using U, Vθ₁ and Cx.', ask: 'tan β₁ =', expr: '(U - V1)/Cx', vars: { U: [200, 450], V1: [0, 100], Cx: [120, 220] },
        traps: [['U/Cx', 'Keep the inlet swirl: the blade sees U − Vθ₁.'], ['Cx/(U - V1)', 'Inverted: tan β = swirl ÷ axial speed, with β from the axis.'], ['V1/Cx', 'That is the absolute angle α₁.']], hints: ['tan β₁ = (relative swirl at inlet) ÷ Cx.'],
        work: ['tan β = (relative swirl) ÷ Cx', 'At inlet, relative swirl = U − Vθ₁', 'tan β₁ = (U − Vθ₁)/Cx'], show: 'tan β₁ = (U − Vθ₁)/Cx' },
      { m: 'solve', ctx: 'An axial stage: Δh₀ = U(Vθ₂ − Vθ₁). Solve for the inlet swirl Vθ₁.', ask: 'Vθ₁ =', expr: 'V2 - dh/U', vars: { V2: [100, 300], dh: [10000, 45000], U: [200, 450] },
        traps: [['V2 + dh/U', 'Sign: you subtracted from one side only. Do the same thing to both sides, then check the sign of each term.'], ['(V2 - dh)/U', 'Only Δh₀ is divided by U.'], ['dh/U - V2', 'Sign: your answer is the negative of the right one. Check which term is subtracted from which.']], hints: ['Divide by U, then move Vθ₁ to one side on its own.'],
        work: ['Δh₀ = U(Vθ₂ − Vθ₁)', 'Divide both sides by U: Δh₀/U = Vθ₂ − Vθ₁', 'Rearrange: Vθ₁ = Vθ₂ − Δh₀/U'], show: 'Vθ₁ = Vθ₂ − Δh₀/U' },
      { m: 'solve', easy: true, ctx: 'Torque on the air = ṁ(r₂Vθ₂ − r₁Vθ₁), and power = torque × ω. Write the power per unit mass flow, P/ṁ.', ask: 'P/ṁ =', expr: 'w*(r2*V2 - r1*V1)', vars: { w: [50, 1500], r1: [0.1, 0.6], r2: [0.2, 1.4], V1: [0, 80], V2: [80, 300] },
        traps: [['w*(r2*V2 + r1*V1)', 'Change means subtract: out minus in.'], ['r2*V2 - r1*V1', 'You left out ω. Power = torque × angular speed.'], ['w*r2*V2 - r1*V1', 'Brackets: ω multiplies both terms, not only the first.']], hints: ['Divide both sides of P = torque × ω by ṁ.'],
        work: ['P = torque × ω = ṁ(r₂Vθ₂ − r₁Vθ₁) × ω', 'Divide both sides by ṁ:', 'P/ṁ = ω(r₂Vθ₂ − r₁Vθ₁)'], show: 'P/ṁ = ω(r₂Vθ₂ − r₁Vθ₁) = U₂Vθ₂ − U₁Vθ₁, because ωr = U. That is Euler’s equation.' },
      { m: 'solve', ctx: 'Euler: Δh₀ = U₂Vθ₂ − U₁Vθ₁. Solve for the exit swirl Vθ₂.', ask: 'Vθ₂ =', expr: '(dh + U1*V1)/U2', vars: { dh: [10000, 90000], U1: [100, 400], U2: [150, 500], V1: [0, 80] },
        traps: [['(dh - U1*V1)/U2', 'Sign: you subtracted from one side only. Do the same thing to both sides.'], ['dh/U2 + U1*V1', 'You divided only one term by U₂. Divide the whole side, using brackets.'], ['dh + U1*V1/U2', 'You divided only one term by U₂. Divide the whole side, using brackets.'], ['dh/U2 - U1*V1', 'Two mistakes: the sign of the moved term, and dividing only one term.']], hints: ['Add U₁Vθ₁ to both sides, then divide by U₂.'],
        work: ['Δh₀ = U₂Vθ₂ − U₁Vθ₁', 'Add U₁Vθ₁ to both sides: Δh₀ + U₁Vθ₁ = U₂Vθ₂', 'Divide both sides by U₂: Vθ₂ = (Δh₀ + U₁Vθ₁)/U₂'], show: 'Vθ₂ = (Δh₀ + U₁Vθ₁)/U₂' },
      { m: 'sub', easy: true, ctx: 'In an axial stage the blade speed is the same in and out: U₁ = U₂ = U. Write Euler’s Δh₀ with U, Vθ₁ and Vθ₂ only.', ask: 'Δh₀ =', expr: 'U*(V2 - V1)', vars: { U: [100, 500], V1: [0, 100], V2: [100, 300] },
        traps: [['U*(V1 - V2)', 'Order: a change is out minus in.'], ['U*V2', 'Keep the inlet swirl: it reduces the work.'], ['U*V2 - V1', 'Brackets: U multiplies both swirls.']], hints: ['Put U in for both U₁ and U₂ and take it out as a common factor.'],
        work: ['Δh₀ = U₂Vθ₂ − U₁Vθ₁', 'Put U₁ = U₂ = U: Δh₀ = UVθ₂ − UVθ₁', 'Take U out as a common factor: Δh₀ = U(Vθ₂ − Vθ₁)'], show: 'Δh₀ = U(Vθ₂ − Vθ₁)' },
      { m: 'sub', ctx: 'Fan section, no inlet swirl: Vθ₂ = Δh₀/U, and the relative swirl is U − Vθ₂. Write tan β₂ = (relative swirl)/Cx using U, Δh₀ and Cx only.', ask: 'tan β₂ =', expr: '(U - dh/U)/Cx', vars: { U: [200, 500], dh: [10000, 60000], Cx: [120, 220] },
        traps: [['(dh/U)/Cx', 'That is the absolute swirl over Cx: the angle a stationary vane sees, α₂.'], ['(U + dh/U)/Cx', 'Relative swirl is U minus the absolute swirl.'], ['U - dh/U/Cx', 'Brackets: the whole relative swirl (U − Δh₀/U) is divided by Cx.']], hints: ['Substitute Vθ₂ = Δh₀/U into (U − Vθ₂)/Cx.'],
        work: ['tan β₂ = (U − Vθ₂)/Cx', 'Substitute Vθ₂ = Δh₀/U:', 'tan β₂ = (U − Δh₀/U)/Cx'], show: 'tan β₂ = (U − Δh₀/U)/Cx. More work at the same U means a smaller β₂: more turning.' },
      { m: 'sub', ctx: 'A rotor with no inlet swirl. The relative speed is W = √(Cx² + (relative swirl)²): at inlet the relative swirl is U, at exit U − Vθ₂. Write the de Haller ratio W₂/W₁ using Cx, U and Vθ₂. √ and ^ are on the keys.', ask: 'W₂/W₁ =', expr: 'sqrt(Cx^2 + (U - V2)^2)/sqrt(Cx^2 + U^2)', vars: { Cx: [120, 220], U: [250, 480], V2: [50, 200] },
        traps: [['sqrt(Cx^2 + U^2)/sqrt(Cx^2 + (U - V2)^2)', 'Inverted: out over in, W₂ ÷ W₁.'], ['sqrt(Cx^2 + V2^2)/sqrt(Cx^2 + U^2)', 'The exit uses the relative swirl U − Vθ₂, not the absolute swirl Vθ₂.'], ['(Cx^2 + (U - V2)^2)/(Cx^2 + U^2)', 'Those are the squares: take the square root of each.']], hints: ['W₁ = √(Cx² + U²). W₂ uses the relative swirl U − Vθ₂.'],
        work: ['W₁ = √(Cx² + U²)', 'W₂ = √(Cx² + (U − Vθ₂)²)', 'W₂/W₁ = √(Cx² + (U − Vθ₂)²) / √(Cx² + U²)'], show: 'W₂/W₁ = √(Cx² + (U − Vθ₂)²) / √(Cx² + U²)' },
      { m: 'solve', ctx: 'An axial stage: Δh₀ = U(Vθ₂ − Vθ₁). The design fixes the work and both swirls. Write the blade speed U it needs.', ask: 'U =', expr: 'dh/(V2 - V1)', vars: { dh: [10000, 45000], V1: [0, 80], V2: [150, 300] },
        traps: [['dh/V2 - V1', 'Brackets: Δh₀ is divided by the whole change in swirl (Vθ₂ − Vθ₁).'], ['dh/(V1 - V2)', 'Order: the change in swirl is out minus in, Vθ₂ − Vθ₁.'], ['dh*(V2 - V1)', 'Divide by the change in swirl, do not multiply.']], hints: ['Treat (Vθ₂ − Vθ₁) as one block and divide both sides by it.'],
        work: ['Δh₀ = U(Vθ₂ − Vθ₁)', 'Divide both sides by (Vθ₂ − Vθ₁):', 'U = Δh₀/(Vθ₂ − Vθ₁)'], show: 'U = Δh₀/(Vθ₂ − Vθ₁). More swirl change allowed means a slower blade.' },
      { m: 'sub', ctx: 'An axial stage with inlet swirl Vθ₁. Euler gives the exit swirl Vθ₂ = Vθ₁ + Δh₀/U. Write tan α₂ = Vθ₂/Cx (α₂ from the axis) using Vθ₁, Δh₀, U and Cx.', ask: 'tan α₂ =', expr: '(V1 + dh/U)/Cx', vars: { V1: [0, 80], dh: [10000, 45000], U: [200, 450], Cx: [120, 220] },
        traps: [['(dh/U)/Cx', 'Keep the inlet swirl: Vθ₂ = Vθ₁ + Δh₀/U.'], ['V1 + dh/U/Cx', 'Brackets: the whole swirl Vθ₁ + Δh₀/U is divided by Cx.'], ['(V1 - dh/U)/Cx', 'Sign: the rotor adds swirl, so Vθ₂ = Vθ₁ + Δh₀/U.'], ['(U - V1 - dh/U)/Cx', 'That is the relative angle β₂. α₂ uses the absolute swirl Vθ₂.']], hints: ['First write Vθ₂ with Vθ₁, Δh₀ and U, then divide the whole of it by Cx.'], hints1: ['Divide the whole of Vθ₂ by Cx, using brackets.'],
        work: ['Vθ₂ = Vθ₁ + Δh₀/U', 'tan α₂ = Vθ₂/Cx', 'tan α₂ = (Vθ₁ + Δh₀/U)/Cx'], show: 'tan α₂ = (Vθ₁ + Δh₀/U)/Cx' },
      { m: 'solve', ctx: 'A radial wheel: Δh₀ = U₂Vθ₂ − U₁Vθ₁, with U₁ = ωr₁ and U₂ = ωr₂. Write the shaft speed ω (rad/s) that gives the work Δh₀.', ask: 'ω =', expr: 'dh/(r2*V2 - r1*V1)', vars: { dh: [20000, 90000], r1: [0.05, 0.2], r2: [0.25, 0.6], V1: [0, 60], V2: [200, 400] },
        traps: [['dh/(r2*V2 + r1*V1)', 'Change means subtract: out minus in.'], ['dh/r2*V2 - r1*V1', 'Brackets: Δh₀ is divided by the whole r₂Vθ₂ − r₁Vθ₁.'], ['dh*(r2*V2 - r1*V1)', 'Divide by (r₂Vθ₂ − r₁Vθ₁), do not multiply.'], ['dh/(r2*V2)', 'Keep the inlet term r₁Vθ₁.']], hints: ['Put ωr₂ and ωr₁ in for U₂ and U₁, take ω out as a common factor, then divide.'], hints1: ['Take ω out as a common factor, then divide both sides by what is left.'],
        work: ['Δh₀ = ωr₂Vθ₂ − ωr₁Vθ₁', 'Take ω out: Δh₀ = ω(r₂Vθ₂ − r₁Vθ₁)', 'Divide both sides by (r₂Vθ₂ − r₁Vθ₁): ω = Δh₀/(r₂Vθ₂ − r₁Vθ₁)'], show: 'ω = Δh₀/(r₂Vθ₂ − r₁Vθ₁)' },
      { m: 'sub', ctx: 'Repeating stage, constant Cx: reaction R = 1 − (Vθ₁ + Vθ₂)/(2U), and Euler gives Vθ₂ = Vθ₁ + Δh₀/U. Write R using U, Vθ₁ and Δh₀ only.', ask: 'R =', expr: '1 - V1/U - dh/(2*U^2)', vars: { U: [200, 450], V1: [0, 80], dh: [10000, 45000] },
        traps: [['1 - V1/U - dh/U^2', 'Keep the 2: Δh₀/U is divided by 2U, which gives Δh₀/(2U²).'], ['1 - (V1 + dh/U)/(2*U)', 'Vθ₁ appears twice: Vθ₁ + Vθ₂ = 2Vθ₁ + Δh₀/U.'], ['1 - V1/U + dh/(2*U^2)', 'Sign: the whole sum is subtracted, so both terms get a minus.']], hints: ['Put Vθ₂ into the sum: Vθ₁ + Vθ₂ = 2Vθ₁ + Δh₀/U.', 'Divide each term by 2U.'], hints1: ['Divide each term of the sum by 2U.'],
        work: ['Vθ₁ + Vθ₂ = 2Vθ₁ + Δh₀/U', 'R = 1 − (2Vθ₁ + Δh₀/U)/(2U)', 'R = 1 − Vθ₁/U − Δh₀/(2U²)'], show: 'R = 1 − Vθ₁/U − Δh₀/(2U²): more work at the same U lowers the reaction.' }
    ], o);
  }
};

/* ---------- exam depth (optional part of m1) ---------- */
const stageDraw = r => tries(() => {
  const U = span(r, 250, 360, 1), Cx = span(r, 130, 200, 1), V1 = Math.round(U * span(r, 0.1, 0.3, 0.01)), V2 = V1 + Math.round(U * span(r, 0.3, 0.42, 0.01));
  const R = 1 - (V1 + V2) / (2 * U), DH = Math.hypot(Cx, U - V2) / Math.hypot(Cx, U - V1);
  return { U, Cx, V1, V2, R, DH };
}, q => q.DH >= DHMIN && q.R >= 0.5 && q.R <= 0.7 && q.U * (q.V2 - q.V1) <= 45000 && q.Cx / q.U >= 0.4 && q.Cx / q.U <= 0.75);
const tand = x => Math.tan(x * PI / 180);

S['m1.stage'] = {
  title: 'Stage shape: φ, ψ and reaction', unit: 'm1', depth: true,
  gen(r, o) {
    const k = pv('m1.stage', ['swirl', 'psi', 'react', 'alpha', 'vortex', 'df'], o), q = stageDraw(r), { U, Cx, V1, V2 } = q;
    if (k === 'alpha') {
      // given the absolute inlet angle α₁ and the rotor exit angle β₂, as exam papers often set it
      const a1 = Math.round(deg(Math.atan(V1 / Cx)) * 10) / 10, b2 = Math.round(deg(Math.atan((U - V2) / Cx)) * 10) / 10;
      const Vt1 = Cx * tand(a1), t1 = (U - Vt1) / Cx, Vt2 = U - Cx * tand(b2), dh = U * (Vt2 - Vt1) / 1000;
      return { ctx: `Exam style. An axial compressor stage at mid-span: blade speed ${sig(U)} m/s, axial speed ${sig(Cx)} m/s throughout. The inlet guide vanes deliver the air at α₁ = ${sig(a1, 3)}° from the axis; the rotor’s relative flow leaves at β₂ = ${sig(b2, 3)}°. Find the work per kilogram.`,
        givens: [['blade speed U', U, 'm/s'], ['axial speed Cx', Cx, 'm/s'], ['inlet angle α₁', a1, '°'], ['rotor exit angle β₂', b2, '°']],
        steps: [{ label: 'Inlet swirl Vθ₁', show: `Cx tan α₁ = ${sig(Cx)} × tan ${sig(a1, 3)}°`, v: Vt1, unit: 'm/s', traps: [[Cx * Math.tan(a1), 'Your calculator was in radians. Use degrees.']] },
                { label: 'Exit swirl Vθ₂', show: `U − Cx tan β₂ = ${sig(U)} − ${sig(Cx)} × tan ${sig(b2, 3)}°`, v: Vt2, unit: 'm/s', traps: [[Cx * tand(b2), 'That is the relative swirl Wθ₂. The absolute swirl is U − Wθ₂.']] },
                { label: 'Work per kg', show: `Δh₀ = U(Vθ₂ − Vθ₁) = ${sig(U)} × (${sig(Vt2)} − ${sig(Vt1)}) ÷ 1,000 J/kJ`, v: dh, unit: 'kJ/kg' }],
        ask: 'Work Δh₀', ans: dh, unit: 'kJ/kg', tol: rel(dh, 0.006),
        traps: [[U * Vt2 / 1000, 'Keep the inlet swirl: Δh₀ = U(Vθ₂ − Vθ₁).'], [U * (Cx * tand(b2) - Vt1) / 1000, 'Cx tan β₂ is the relative swirl. The absolute exit swirl is U − Cx tan β₂.']],
        hints: ['α is an absolute angle: Vθ = Cx tan α. β is relative: Wθ = Cx tan β, and Vθ = U − Wθ.', 'Then Euler: Δh₀ = U(Vθ₂ − Vθ₁).'],
        sense: `Δh₀ = ${sigz(dh, 3)} kJ/kg: a typical core stage (15 to 45 kJ/kg). Absolute angles (α) and relative angles (β) are the most common exam mistake.` };
    }
    if (k === 'vortex') {
      // free vortex: rVθ is the same at every radius, so the hub needs more swirl and turns the flow more
      const z = tries(() => { const q2 = stageDraw(r), ht = span(r, 0.8, 0.92, 0.01), Uh = q2.U * ht, V1h = q2.V1 / ht, V2h = q2.V2 / ht, Wh1 = Math.hypot(q2.Cx, Uh - V1h), Wh2 = Math.hypot(q2.Cx, Uh - V2h);
        return { ...q2, ht, Uh, V1h, V2h, Wh1, Wh2, DHh: Wh2 / Wh1, Rh: 1 - (V1h + V2h) / (2 * Uh) }; },
        z => z.V2h < z.Uh && z.Rh >= 0.1 && z.DHh < z.DH && !nearLimit(z.DHh));
      const { U, Cx, V1, V2, ht, Uh, V1h, V2h, Wh1, Wh2, DHh, Rh } = z;
      return { ctx: `A compressor rotor designed as a free vortex: r × Vθ is the same at every radius, and Cx is constant. At mid-span: blade speed ${sig(U)} m/s, swirl in ${sig(V1)} m/s, swirl out ${sig(V2)} m/s, Cx ${sig(Cx)} m/s. The hub radius is ${sig(ht, 2)} × the mid-span radius. Find the de Haller number W₂/W₁ at the hub, then judge the hub against 0.72.`,
        givens: [['mid-span blade speed U', U, 'm/s'], ['axial speed Cx', Cx, 'm/s'], ['swirl in Vθ₁', V1, 'm/s'], ['swirl out Vθ₂', V2, 'm/s'], ['radius ratio r<sub>hub</sub>/r<sub>mid</sub>', ht, '']],
        steps: [{ label: 'Hub blade speed', show: `${sig(U)} m/s × ${sig(ht, 2)}`, v: Uh, unit: 'm/s', traps: [[U / ht, 'Blade speed is ωr: a smaller radius means a slower blade. Multiply by the ratio.']] },
                { label: 'Hub swirl in', show: `${sig(V1)} ÷ ${sig(ht, 2)} (rVθ constant)`, v: V1h, unit: 'm/s', traps: [[V1 * ht, 'Free vortex: rVθ is constant, so at a smaller radius the swirl is larger, not smaller.']] },
                { label: 'Hub swirl out', show: `${sig(V2)} ÷ ${sig(ht, 2)}`, v: V2h, unit: 'm/s', traps: [[V2 * ht, 'Free vortex: rVθ is constant, so at a smaller radius the swirl is larger, not smaller.']] },
                { label: 'Hub W₁', show: `√(${sig(Cx)}² + (${sig(Uh)} − ${sig(V1h)})²)`, v: Wh1, unit: 'm/s' },
                { label: 'Hub W₂', show: `√(${sig(Cx)}² + (${sig(Uh)} − ${sig(V2h)})²)`, v: Wh2, unit: 'm/s' },
                { label: 'Hub de Haller', show: `${sig(Wh2)} ÷ ${sig(Wh1)}`, v: DHh, unit: '' }],
        ask: 'Hub W₂/W₁', ans: DHh, unit: '(ratio, no unit)', tol: 0.004,
        traps: [[z.DH, 'That is the mid-span value. At the hub, U is smaller and the swirl is larger.'], [Math.hypot(Cx, Uh - V2 * ht) / Math.hypot(Cx, Uh - V1 * ht), 'Free vortex: rVθ is constant, so at the hub the swirl is larger, not smaller.'], [Wh1 / Wh2, 'Inverted: W₂ ÷ W₁, out over in.']],
        hints: ['At the hub: U scales with radius, Vθ scales with 1 ÷ radius.', 'Then W = √(Cx² + (U − Vθ)²) at inlet and exit.'],
        judge: { q: 'Does the hub pass de Haller’s rule of thumb?', choices: ['Passes: W₂/W₁ ≥ 0.72', 'Fails: W₂/W₁ < 0.72'], ans: DHh >= DHMIN ? 0 : 1 },
        sense: `Mid-span ${sigz(z.DH, 3)}, hub ${sigz(DHh, 3)}: ${DHh >= DHMIN ? 'the hub passes' : 'the hub fails, so a designer would change the swirl distribution (not a pure free vortex) or the hub radius'}. The hub moves slower but must turn the flow more, so it is usually the hardest section in a free-vortex rotor; its reaction falls from ${sigz(1 - (V1 + V2) / (2 * U), 2)} at mid-span to ${sigz(Rh, 2)} here${Rh < 0.4 ? ', which is low: the hub rotor does little of the stage’s pressure rise' : ''}.` };
    }
    if (k === 'df') {
      // Lieblein's diffusion factor: de Haller's ratio plus a turning term that depends on solidity
      // its own section: real solidity (tip 1.0 to 1.4, mid-span 0.9 to 1.6); about a third fail, through the loading, not through σ
      const dhMiss = r() < 0.12, tip = dhMiss || r() < 0.45, lim = tip ? 0.45 : 0.6, wantFail = dhMiss || r() < 0.26;   // some tip sections pass de Haller clearly and still fail DF
      let U, Cx, V1, V2, sol, W1, W2, dWt, DF;
      let found = false;
      for (let pass = 0; pass < 25 && !found; pass++) for (let i = 0; i < (dhMiss ? 2000 : 400); i++) {   // never the last draw by default: drawn until it keeps every limit the sense line quotes. A tip that passes de Haller and fails DF is rare inside real limits (Δh₀ ≤ 70 kJ/kg, σ ≥ 1): it always sits near both limits
        U = tip ? span(r, 320, 430, 1) : span(r, 250, 360, 1); Cx = dhMiss ? span(r, 180, 230, 1) : span(r, 130, 200, 1); V1 = span(r, 0, wantFail ? 110 : 60, 1); V2 = V1 + Math.round(U * span(r, 0.25, 0.48, 0.01));
        W1 = Math.hypot(Cx, U - V1); W2 = Math.hypot(Cx, U - V2); dWt = V2 - V1; sol = tip ? span(r, 1.0, 1.4, 0.05) : span(r, 0.9, 1.6, 0.05); DF = 1 - W2 / W1 + dWt / (2 * sol * W1);
        if (V2 < 0.85 * U && W2 / W1 > 0.6 && U * dWt / 1000 <= (tip ? 70 : 45) && (DF > lim) === wantFail && (!dhMiss || W2 / W1 >= 0.73) && Math.abs(DF - lim) >= 0.012 && Cx / U >= 0.4 && Cx / U <= 0.75 && (1 - (V1 + V2) / (2 * U)) >= 0.45) { found = true; break; }
      }
      return { ctx: `A compressor rotor ${tip ? 'tip section' : 'at mid-span'}: blade speed ${sig(U)} m/s, Cx ${sig(Cx)} m/s, swirl in ${sig(V1)} m/s and out ${sig(V2)} m/s. Its solidity σ (chord ÷ blade spacing; here σ is not the slip factor) is ${sig(sol, 3)}. Find Lieblein’s diffusion factor DF = 1 − W₂/W₁ + ΔWθ/(2σW₁), then judge it: the usual limit is about 0.45 at a rotor tip and about 0.6 at mid-span and hub sections.`,
        judge: { q: `Is this ${tip ? 'tip' : 'mid-span'} section inside the usual limit of about ${lim}?`, choices: [`Inside: DF ≤ ${lim}`, `Too high: DF > ${lim}, high loss`], ans: DF <= lim ? 0 : 1, hint: `Compare your DF with ${lim}: at or below is inside the limit, above is too high. For DF a larger number is worse.` },
        givens: [['blade speed U', U, 'm/s'], ['axial speed Cx', Cx, 'm/s'], ['swirl in Vθ₁', V1, 'm/s'], ['swirl out Vθ₂', V2, 'm/s'], ['solidity σ', sol, '', sigz(sol, 3)]],
        steps: [{ label: 'W₁', show: `√(${sig(Cx)}² + (${sig(U)} − ${sig(V1)})²)`, v: W1, unit: 'm/s' },
                { label: 'W₂', show: `√(${sig(Cx)}² + (${sig(U)} − ${sig(V2)})²)`, v: W2, unit: 'm/s' },
                { label: 'Change in relative swirl ΔWθ', show: `(U − Vθ₁) − (U − Vθ₂) = ${sig(V2)} − ${sig(V1)}`, v: dWt, unit: 'm/s' },
                { label: 'Diffusion factor', show: `1 − ${sig(W2)} ÷ ${sig(W1)} + ${sig(dWt)} ÷ (2 × ${sig(sol, 3)} × ${sig(W1)})`, v: DF, unit: '' }],
        ask: 'Diffusion factor DF', ans: DF, unit: '(ratio, no unit)', tol: 0.004,
        traps: [[1 - W2 / W1, 'You left out the turning term ΔWθ/(2σW₁).'], [1 - W2 / W1 + dWt / (sol * W1), 'The turning term has 2σ below it.'], [W2 / W1 + dWt / (2 * sol * W1), 'It starts 1 − W₂/W₁.']],
        hints: ['Find W₁ and W₂ as for de Haller.', 'ΔWθ equals the change in absolute swirl when U is the same in and out.'],
        sense: `DF = ${sigz(DF, 3)}, ${DF <= lim ? 'inside' : 'above'} the usual ${tip ? 'tip' : 'mid-span'} limit of about ${lim}${DF > lim ? ': high loss. More blades (a higher σ) would bring it down' : ''}.${W2 / W1 >= DHMIN && DF > lim ? ' It passes de Haller, yet DF fails: the turning is large for this solidity, so the blade surface has to slow the air hard. This is the case de Haller alone misses.' : ''}${W2 / W1 < DHMIN && DF <= lim ? ` Its W₂/W₁ is ${sigz(W2 / W1, 3)}, below de Haller’s 0.72, yet DF passes: DF also counts the turning and the solidity. DF predicts the loss better, but designers check both, and a ratio this low would worry them.` : ''} The tip limit is lower mainly because of the leakage flow over the blade tip and the slow air on the casing wall; at tips running near or above the speed of sound, shocks add to the loss. Unlike de Haller’s ratio, DF rewards more blades (higher σ), because each blade then carries less of the load.` };
    }
    if (k === 'swirl') {
      const ph = Cx / U, ps = (V2 - V1) / U, mean = (V1 + V2) / 2, R = 1 - mean / U;
      return { ctx: `A repeating axial compressor stage at mid-span: blade speed ${sig(U)} m/s, axial speed ${sig(Cx)} m/s all the way through, swirl ${sig(V1)} m/s into the rotor and ${sig(V2)} m/s out of it. Find the degree of reaction R: the share of the stage’s static enthalpy rise that happens in the rotor. (φ and ψ are in the sense check afterwards.)`,
        givens: [['blade speed U', U, 'm/s'], ['axial speed Cx', Cx, 'm/s'], ['inlet swirl Vθ₁', V1, 'm/s'], ['exit swirl Vθ₂', V2, 'm/s']],
        steps: [{ label: 'Mean swirl', show: `(Vθ₁ + Vθ₂) ÷ 2 = (${sig(V1)} + ${sig(V2)}) ÷ 2`, v: mean, unit: 'm/s' },
                { label: 'Reaction', show: `R = 1 − ${sig(mean)} ÷ ${sig(U)}`, v: R, unit: '' }],
        ask: 'Reaction R', ans: R, unit: '(ratio, no unit)', tol: 0.005,
        traps: [[mean / U, 'That is 1 − R, the stator’s share. R = 1 − mean swirl ÷ U.'], [1 - V2 / U, 'Use the mean of the swirl in and out, not the exit swirl.'], [1 - ps / 2, 'That leaves out the inlet swirl: R = 1 − Vθ₁/U − ψ/2.'], [1 - (V1 + V2) / U, 'The mean swirl is half the sum: divide by 2U.']],
        hints: ['With constant Cx and U, R = 1 − (Vθ₁ + Vθ₂)/(2U).', 'Find the mean swirl first, then divide by U.'],
        sense: `Here φ = ${sigz(Cx / U, 3)}, ψ = ${sigz((V2 - V1) / U, 3)}, R = ${sigz(R, 3)}, and the rotor’s W₂/W₁ = ${sigz(q.DH, 3)}. Compressor stages usually work at φ about 0.4 to 0.75, ψ about 0.3 to 0.5 and R 0.5 to 0.7. At R = 0.5 the rotor and stator triangles are mirror images.` };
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
      hints: ['ψ = ΔVθ/U, and ΔVθ = Cx(tan β₁ − tan β₂).', 'Divide by U: ψ = φ(tan β₁ − tan β₂).'], sense: `ψ = ${sigz(psi)}: ${+sigz(psi) < 0.3 ? 'a little below the usual range of about 0.3 to 0.5: a lightly loaded stage' : 'in the usual range of about 0.3 to 0.5 for a compressor stage'}.` };
    return { ctx: `Exam style. A repeating compressor stage has flow coefficient φ = ${sig(ph, 3)}. The rotor’s relative flow enters at β₁ = ${sig(b1, 3)}° and leaves at β₂ = ${sig(b2, 3)}°, from the axis. Constant Cx. Find the degree of reaction R.`,
      givens: base.givens, steps: [...base.stepsT, { label: 'Reaction', show: `R = (${sig(ph, 3)} ÷ 2) × (${sig(t1)} + ${sig(t2)})`, v: R, unit: '' }],
      ask: 'Reaction R', ans: R, unit: '(ratio, no unit)', tol: 0.004,
      traps: [[ph * (t1 + t2), 'Halve it: R = (φ/2)(tan β₁ + tan β₂).'], [1 - R, 'That is the stator’s share, 1 − R.'], [ph / 2 * (Math.tan(b1) + Math.tan(b2)), 'Your calculator was in radians. Use degrees.']],
      hints: ['Start from R = 1 − (Vθ₁ + Vθ₂)/(2U) and put Vθ = U − Cx tan β.', 'The U terms cancel the 1, leaving (Cx/2U)(tan β₁ + tan β₂) = (φ/2)(tan β₁ + tan β₂).'], sense: `R = ${sigz(R, 3)}: compressor stages usually have 0.5 to 0.7. At R = 0.5 the stage is symmetric: α₁ = β₂ and α₂ = β₁.` };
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
    const k = pv('m1.turb', ['angle', 'react', 'design'], o), { U, Cx, V2, V3, R } = turbDraw(r);
    const W2t = V2 - U, b2 = deg(Math.atan(W2t / Cx)), W3t = V3 - U, b3 = deg(Math.atan(-W3t / Cx));
    if (k === 'design') {
      // the textbook design problem: from φ, ψ and R to the blade angles (repeating stage, constant Cx)
      const ph = Math.round(Cx / U * 100) / 100, ps = Math.round((V2 - V3) / U * 100) / 100, Rr = Math.round(R * 100) / 100;
      const v2u = ps / 2 + 1 - Rr, v3u = 1 - Rr - ps / 2, a2 = deg(Math.atan(v2u / ph)), bb3 = deg(Math.atan((ps / 2 + Rr) / ph));
      return { ctx: `Exam style. A repeating turbine stage at mid-span, constant Cx, swirl counted positive in the direction the blade moves: flow coefficient φ = ${sig(ph, 2)}, loading ψ = Δh₀/U² = ${sig(ps, 3)}, reaction R = ${sig(Rr, 2)}. Using ψ = (Vθ₂ − Vθ₃)/U and R = 1 − (Vθ₂ + Vθ₃)/(2U), find the nozzle exit angle α₂ and the rotor’s relative exit angle β₃ (its size), both from the axis.`,
        givens: [['flow coefficient φ', ph, ''], ['loading ψ', ps, ''], ['reaction R', Rr, '']],
        steps: [{ label: 'Vθ₂/U', show: `ψ/2 + 1 − R = ${sig(ps, 3)} ÷ 2 + 1 − ${sig(Rr, 2)}`, v: v2u, unit: '', traps: [[ps / 2 + Rr, 'That is the relative exit swirl ratio. Solve the two equations for Vθ₂ first: add them.']] },
                { label: 'Nozzle exit angle α₂', show: `tan⁻¹(${sig(v2u)} ÷ ${sig(ph, 2)})`, v: a2, unit: '°', key: true, traps: [[deg(Math.atan(ph / v2u)), 'Inverted: tan α = swirl ÷ axial speed (from the axis).']] },
                { label: 'Vθ₃/U', show: `1 − R − ψ/2 = 1 − ${sig(Rr, 2)} − ${sig(ps, 3)} ÷ 2`, v: v3u, unit: '' },
                { label: 'Relative exit swirl Wθ₃/U, its size', show: `|${sig(v3u)} − 1|`, v: ps / 2 + Rr, unit: '' },
                { label: 'Rotor exit angle β₃, its size', show: `tan⁻¹(${sig(ps / 2 + Rr)} ÷ ${sig(ph, 2)})`, v: bb3, unit: '°', key: true, traps: [[a2, 'That is the nozzle exit angle α₂. The rotor sees the relative swirl Vθ₃ − U.'], [deg(Math.atan(Math.abs(v3u) / ph)), 'That is the absolute exit angle α₃. The blade sees Wθ₃ = Vθ₃ − U.']] }],
        multi: true, ask: 'Rotor exit angle β₃', ans: bb3, unit: '°', tol: 0.2, absOK: true,
        traps: [[a2, 'That is the nozzle exit angle α₂.'], [deg(Math.atan(Math.abs(v3u) / ph)), 'That is the absolute exit angle α₃. The blade sees Wθ₃ = Vθ₃ − U.'], [Math.atan((ps / 2 + Rr) / ph), 'That is in radians. Use degrees.']],
        hints: ['Add the two equations to get Vθ₂/U, subtract them to get Vθ₃/U.', 'Relative swirl = Vθ − U, signs kept; tan β = its size ÷ Cx, and Cx/U = φ.'],
        sense: `α₂ = ${sigz(a2, 3)}° and β₃ = ${sigz(bb3, 3)}°: both large, as in real turbine stages (about 50° to 75°). Higher loading turns the flow further.` };
    }
    if (k === 'react') {
      const ps = (V2 - V3) / U, mean = (V2 + V3) / 2;
      return { ctx: `A turbine stage at mid-span, constant Cx: blade speed ${sig(U)} m/s, swirl into the rotor ${sig(V2)} m/s, swirl out ${sig(V3)} m/s (against the rotation). Swirls are counted positive in the direction the blade moves. First find the loading ψ = Δh₀/U², then the degree of reaction R.`,
        givens: [['blade speed U', U, 'm/s'], ['swirl in Vθ₂', V2, 'm/s'], ['swirl out Vθ₃', V3, 'm/s']],
        steps: [{ label: 'Loading', show: `ψ = (Vθ₂ − Vθ₃) ÷ U = (${sig(V2)} − (${sig(V3)})) ÷ ${sig(U)}`, v: ps, unit: '', traps: [[(V2 + V3) / U, 'Sign error: Vθ₃ is negative, and subtracting a negative number adds its size.']] },
                { label: 'Mean swirl', show: `(Vθ₂ + Vθ₃) ÷ 2 = (${sig(V2)} + (${sig(V3)})) ÷ 2`, v: mean, unit: 'm/s' },
                { label: 'Reaction', show: `R = 1 − ${sig(mean)} ÷ ${sig(U)}`, v: R, unit: '' }],
        ask: 'Reaction R', ans: R, unit: '(ratio, no unit)', tol: 0.005,
        traps: [[1 - (V2 - V3) / (2 * U), 'Sign: the mean swirl is (Vθ₂ + Vθ₃)/2, and Vθ₃ is negative.'], [mean / U, 'That is 1 − R.']],
        hints: ['The same form as the compressor: R = 1 − (mean swirl)/U, with signs kept.', 'Vθ₃ is negative, so the mean swirl is smaller than half of Vθ₂.'],
        sense: `ψ = ${sigz(ps, 3)}, R = ${sigz(R, 3)}. Turbine stages carry loading 1.2 to 2 and reaction about 0.2 to 0.55. With positive reaction the relative flow speeds up through the rotor, so the layer of gas next to the blade (the boundary layer) stays attached.` };
    }
    return { ctx: `A turbine rotor at mid-span: blade speed ${sig(U)} m/s, axial speed ${sig(Cx)} m/s. Swirl is counted positive in the direction the blade moves. The vanes deliver ${sig(V2)} m/s of swirl; the gas leaves with Vθ₃ = ${sig(V3)} m/s. Relative swirl here is Wθ = Vθ − U, signs kept. At what angle from the axis does the gas leave the rotor, as the blade sees it? Give its size; a minus sign is also accepted.`,
      givens: [['blade speed U', U, 'm/s'], ['axial speed Cx', Cx, 'm/s'], ['swirl in Vθ₂', V2, 'm/s'], ['swirl out Vθ₃', V3, 'm/s']],
      steps: [{ label: 'Relative swirl in', show: `Wθ₂ = Vθ₂ − U = ${sig(V2)} − ${sig(U)}`, v: W2t, unit: 'm/s' },
              { label: 'Relative inlet angle', show: `β₂ = tan⁻¹(${sig(W2t)} ÷ ${sig(Cx)})`, v: b2, unit: '°' },
              { label: 'Relative swirl out Wθ₃ (negative: the other side of the axis)', show: `Wθ₃ = Vθ₃ − U = ${sig(V3)} − ${sig(U)}`, v: W3t, unit: 'm/s' },
              { label: 'Relative exit angle, its size', show: `β₃ = tan⁻¹(${sig(-W3t)} ÷ ${sig(Cx)})`, v: b3, unit: '°' }],
      ask: 'Exit angle β₃', ans: b3, unit: '°', tol: 0.2, absOK: true,
      traps: [[deg(Math.atan(-V3 / Cx)), 'That is the absolute exit angle α₃, what a stationary vane sees. The blade sees Wθ₃ = Vθ₃ − U.'], [deg(Math.atan((U + V3) / Cx)), 'Sign error: Vθ₃ is negative, so Vθ₃ − U is larger than U in size, not smaller.'], [b2, 'That is the rotor inlet angle β₂.'], [Math.atan(-W3t / Cx), 'That is in radians. Use degrees.']],
      hints: ['Relative swirl = absolute swirl − U, with signs kept, at inlet and at exit.', 'Wθ₃ = Vθ₃ − U is negative: the gas leaves on the other side of the axis. Use its size in tan⁻¹.'],
      sense: `The blade turns the relative flow from ${sigz(b2, 3)}° on one side of the axis to ${sigz(b3, 3)}° on the other: ${sigz(b2 + b3, 3)}° in all. Turbine blades turn the flow far more than compressor blades, because the pressure falls through them and the boundary layer is not pushed backwards.` };
  }
};

S['m1.derive2'] = {
  title: 'Derive stage relations (formulas)', unit: 'm1', kind: 'formula', depth: true,
  gen(r, o) {
    return pv('m1.derive2', [
      { ctx: 'Stage loading is ψ = Δh₀/U². For an axial stage with no inlet swirl, write ψ using Vθ₂ and U.', ask: 'ψ =', expr: 'V2/U', vars: { V2: [50, 300], U: [150, 500] },
        traps: [['U/V2', 'Inverted: check which quantity is on top in ψ = Δh₀/U².'], ['V2/U^2', 'Δh₀ = UVθ₂, and one U cancels.']], hints: ['Put Δh₀ = UVθ₂ into Δh₀/U² and cancel.'],
        work: ['ψ = Δh₀/U²', 'No inlet swirl: Δh₀ = UVθ₂', 'ψ = UVθ₂/U² = Vθ₂/U'], show: 'ψ = Vθ₂/U', m: 'sub', easy: true },
      { ctx: 'Repeating stage (the flow leaves the stage as it entered). Degree of reaction R = (static enthalpy rise in the rotor) ÷ (stage rise Δh₀). In the rotor the relative total enthalpy is constant, so the rotor’s static rise is (W₁² − W₂²)/2. Constant Cx, so W² = Cx² + Wθ² and the Cx² terms cancel. Write R using W₁, W₂, U, Vθ₁ and Vθ₂.', ask: 'R =', expr: '(W1^2 - W2^2)/(2*U*(V2 - V1))', vars: { W1: [300, 450], W2: [200, 300], U: [250, 450], V1: [0, 100], V2: [100, 250] },
        traps: [['(W2^2 - W1^2)/(2*U*(V2 - V1))', 'The rotor slows the relative flow, so its static rise is (W₁² − W₂²)/2: in minus out.'], ['(W1^2 - W2^2)/(U*(V2 - V1))', 'The static rise is (W₁² − W₂²)/2: keep the 2.'], ['(W1 - W2)^2/(2*U*(V2 - V1))', 'Square each speed first, then subtract.']], hints: ['Δh₀ = U(Vθ₂ − Vθ₁) is the denominator.'],
        m: 'sub', easy: true, work: ['Rotor static rise = (W₁² − W₂²)/2', 'Stage rise = Δh₀ = U(Vθ₂ − Vθ₁)', 'R = (W₁² − W₂²) / (2U(Vθ₂ − Vθ₁))'], show: 'R = (W₁² − W₂²)/(2U(Vθ₂ − Vθ₁)). With Wθ = U − Vθ this becomes R = 1 − (Vθ₁ + Vθ₂)/(2U).' },
      { ctx: 'Repeating stage, constant Cx. Start from R = (Wθ₁² − Wθ₂²)/(2U(Vθ₂ − Vθ₁)) and use Wθ = U − Vθ at inlet and exit. Write R using Vθ₁, Vθ₂ and U only.', ask: 'R =', expr: '1 - (V1 + V2)/(2*U)', vars: { V1: [0, 100], V2: [100, 250], U: [250, 450] },
        traps: [['(V1 + V2)/(2*U)', 'That is 1 − R, the stator’s share.'], ['1 - (V1 + V2)/U', 'The mean swirl is half the sum: divide by 2U.'], ['1 - V1 + V2/(2*U)', 'Brackets: the whole sum Vθ₁ + Vθ₂ is divided by 2U.'], ['1 - (V1 + V2)/2*U', 'Brackets: write ÷(2U). Typed as /2*U, the U multiplies instead of divides.']], hints: ['Factor the top as a difference of squares, a² − b² = (a − b)(a + b). What is Wθ₁ − Wθ₂?', 'Wθ₁ − Wθ₂ = Vθ₂ − Vθ₁ cancels with the bottom; then Wθ₁ + Wθ₂ = 2U − (Vθ₁ + Vθ₂).'], hints1: ['Wθ₁ − Wθ₂ = Vθ₂ − Vθ₁ cancels with the bottom; then Wθ₁ + Wθ₂ = 2U − (Vθ₁ + Vθ₂).'],
        m: 'alg', work: ['Wθ₁² − Wθ₂² = (Wθ₁ − Wθ₂)(Wθ₁ + Wθ₂)', 'Wθ₁ − Wθ₂ = Vθ₂ − Vθ₁ cancels with the bottom: R = (Wθ₁ + Wθ₂)/(2U) = (2U − Vθ₁ − Vθ₂)/(2U)', 'R = 1 − (Vθ₁ + Vθ₂)/(2U)'], show: 'R = 1 − (Vθ₁ + Vθ₂)/(2U)' },
      { ctx: 'A stage with 50 % reaction: R = 0.5. Using R = 1 − (Vθ₁ + Vθ₂)/(2U), write the exit swirl Vθ₂ using U and Vθ₁.', ask: 'Vθ₂ =', expr: 'U - V1', vars: { U: [250, 450], V1: [0, 120] },
        traps: [['V1 - U', 'Sign: your answer is the negative of the right one. Check which term is subtracted.'], ['2*U - V1', 'Check the step where you multiply both sides by 2U: what is 2U × 0.5?']], hints: ['Set R = 0.5 and solve.'], hints1: ['Multiply both sides by 2U, then move Vθ₁ across.'], m: 'solve',
        work: ['0.5 = 1 − (Vθ₁ + Vθ₂)/(2U)', '(Vθ₁ + Vθ₂)/(2U) = 0.5, so Vθ₁ + Vθ₂ = U', 'Vθ₂ = U − Vθ₁'], show: 'Vθ₂ = U − Vθ₁ = Wθ₁: the stator triangle mirrors the rotor’s (α₂ = β₁).' },
      { ctx: 'A turbine stage: Δh₀ extracted = U(Vθ₂ − Vθ₃), and the loading is ψ = Δh₀/U². Write ψ using Vθ₂, Vθ₃ and U.', ask: 'ψ =', expr: '(V2 - V3)/U', vars: { V2: [300, 800], V3: [-150, -10], U: [250, 500] },
        traps: [['(V2 + V3)/U', 'Keep the sign of Vθ₃ and subtract it.'], ['(V2 - V3)/U^2', 'One U cancels.']], hints: ['Divide U(Vθ₂ − Vθ₃) by U².'], m: 'sub', easy: true,
        work: ['ψ = Δh₀/U²', '= U(Vθ₂ − Vθ₃)/U²', '= (Vθ₂ − Vθ₃)/U'], show: 'ψ = (Vθ₂ − Vθ₃)/U' },
      { ctx: 'A turbine rotor: gas enters with swirl Vθ₂ and leaves with Vθ₃, both counted positive in the direction the blade moves (Vθ₃ is usually negative). Write the work extracted per kg using U, Vθ₂ and Vθ₃.', ask: 'Work extracted per kg =', expr: 'U*(V2 - V3)', vars: { U: [250, 500], V2: [300, 800], V3: [-150, -10] },
        traps: [['U*(V3 - V2)', 'That is the work put in. Extracted work is swirl in minus swirl out.'], ['U*(V2 + V3)', 'Keep Vθ₃ with its sign and subtract it.']], hints: ['Euler with the signs kept: U(Vθ in − Vθ out).'], m: 'sub', easy: true,
        work: ['Work put in = U(Vθ₃ − Vθ₂)', 'Work extracted is its negative:', 'U(Vθ₂ − Vθ₃)'], show: 'Work extracted = U(Vθ₂ − Vθ₃)' },
      { ctx: 'Constant Cx. The blade-relative swirl is Wθ = Cx tan β, and Vθ = U − Wθ. Write Δh₀ = U(Vθ₂ − Vθ₁) using U, Cx, tan β₁ and tan β₂.', ask: 'Δh₀ =', expr: 'U*Cx*(t1 - t2)', vars: { U: [200, 450], Cx: [120, 220], t1: [1.2, 2.5], t2: [0.4, 1.1] },
        traps: [['U*Cx*(t2 - t1)', 'Sign: check which tangent belongs to the inlet and which to the exit, and which one is subtracted.'], ['Cx*(t1 - t2)', 'Multiply by U: Δh₀ = U × ΔVθ.']], hints: ['Vθ₂ − Vθ₁ = (U − Cx tan β₂) − (U − Cx tan β₁).'], m: 'sub',
        work: ['Vθ₁ = U − Cx tan β₁, Vθ₂ = U − Cx tan β₂', 'Vθ₂ − Vθ₁ = Cx(tan β₁ − tan β₂)', 'Δh₀ = UCx(tan β₁ − tan β₂)'], show: 'Δh₀ = UCx(tan β₁ − tan β₂)' },
      { easy: true, ctx: 'From Δh₀ = UCx(tan β₁ − tan β₂), write the loading ψ = Δh₀/U² using the flow coefficient φ = Cx/U and the two angles.', ask: 'ψ =', expr: 'phi*(t1 - t2)', vars: { phi: [0.4, 0.8], t1: [1.2, 2.5], t2: [0.4, 1.1] },
        traps: [['phi*(t2 - t1)', 'Sign: tan β₁ − tan β₂.'], ['(t1 - t2)/phi', 'Cx/U is φ, and it multiplies.']], hints: ['Divide UCx(tan β₁ − tan β₂) by U².'], hints1: ['Cancel one U: what is Cx/U called?'], m: 'sub',
        work: ['ψ = UCx(tan β₁ − tan β₂)/U²', '= (Cx/U)(tan β₁ − tan β₂)', '= φ(tan β₁ − tan β₂)'], show: 'ψ = φ(tan β₁ − tan β₂)' },
      { ctx: 'Repeating compressor stage, constant Cx. Start from the definitions only: R = 1 − (Vθ₁ + Vθ₂)/(2U), and the relative swirl Wθ = U − Vθ = Cx tan β. Write R using φ = Cx/U, tan β₁ and tan β₂.', ask: 'R =', expr: 'phi/2*(t1 + t2)', vars: { phi: [0.4, 0.8], t1: [1.2, 2.5], t2: [0.4, 1.1] },
        traps: [['phi*(t1 + t2)', 'Keep the 2 from the mean swirl: divide by 2.'], ['1 - phi/2*(t1 + t2)', 'Check the 1: write Vθ₁ + Vθ₂ using U and Cx tan β, put it into R, and see what happens to the 1.'], ['phi/2*(t1 - t2)', 'Both swirls are added in R, so the tangents add.']], hints: ['Write Vθ₁ and Vθ₂ each in terms of U, Cx and tan β.', 'Add them, put the sum into R, and simplify: watch what happens to the 1.'], hints1: ['Put the sum into R and simplify: watch what happens to the 1.'], m: 'alg',
        work: ['Vθ₁ + Vθ₂ = 2U − Cx(tan β₁ + tan β₂)', 'R = 1 − [2U − Cx(tan β₁ + tan β₂)]/(2U) = Cx(tan β₁ + tan β₂)/(2U)', 'R = (φ/2)(tan β₁ + tan β₂)'], show: 'R = (φ/2)(tan β₁ + tan β₂)' },
      { ctx: 'Repeating compressor stage, constant Cx. Start from the definitions only: R = 1 − (Vθ₁ + Vθ₂)/(2U), ψ = (Vθ₂ − Vθ₁)/U, and the inlet swirl set by the absolute angle, Vθ₁ = Cx tan α₁. Write ψ using R, φ = Cx/U and tan α₁ (type tan α₁ as tan(a1) or ta1).', ask: 'ψ =', expr: '2*(1 - R - phi*ta1)', vars: { R: [0.4, 0.8], phi: [0.4, 0.8], ta1: [0.1, 0.6] },
        traps: [['2*(1 - R) - phi*ta1', 'Vθ₁ is inside Vθ₂ as well as subtracted. Count the Vθ₁/U terms: each becomes φ tan α₁.'], ['1 - R - phi*ta1', 'Keep the factor 2 from the mean swirl.'], ['2*(R - phi*ta1)', 'Check the first step: solve the R equation for Vθ₁ + Vθ₂ again, keeping the 1.']], hints: ['Solve the R equation for Vθ₁ + Vθ₂, then write Vθ₂ alone.', 'Put that Vθ₂ into ψ = (Vθ₂ − Vθ₁)/U, then replace Vθ₁/U using φ and tan α₁.'], hints1: ['Put this Vθ₂ into ψ = (Vθ₂ − Vθ₁)/U, then replace Vθ₁/U using φ and tan α₁.'], m: 'alg',
        work: ['Vθ₂ = 2U(1 − R) − Vθ₁', 'ψ = (Vθ₂ − Vθ₁)/U = 2(1 − R) − 2Vθ₁/U', 'Vθ₁/U = φ tan α₁, so ψ = 2(1 − R − φ tan α₁)'], show: 'ψ = 2(1 − R − φ tan α₁)' },
      { ctx: 'A stage’s loading is ψ = (Vθ₂ − Vθ₁)/U. The design fixes ψ, U and the inlet swirl. Write the exit swirl Vθ₂ using ψ, U and Vθ₁ (type ψ as psi).', ask: 'Vθ₂ =', expr: 'V1 + psi*U', vars: { psi: [0.3, 0.5], U: [250, 450], V1: [0, 120] }, m: 'solve', easy: true,
        traps: [['psi*U - V1', 'Sign: moving −Vθ₁ to the other side makes it +Vθ₁.'], ['V1 + psi/U', 'Multiply both sides by U.']], hints: ['Multiply both sides by U, then move Vθ₁ across.'],
        work: ['ψU = Vθ₂ − Vθ₁', 'Add Vθ₁ to both sides', 'Vθ₂ = Vθ₁ + ψU'], show: 'Vθ₂ = Vθ₁ + ψU' },
      { ctx: 'Repeating stage: R = 1 − (Vθ₁ + Vθ₂)/(2U). The design fixes R, U and the exit swirl. Write the inlet swirl Vθ₁ using R, U and Vθ₂.', ask: 'Vθ₁ =', expr: '2*U*(1 - R) - V2', vars: { R: [0.4, 0.8], U: [250, 450], V2: [100, 250] }, m: 'solve',
        traps: [['U*(1 - R) - V2', 'Multiply both sides by 2U: the mean swirl is half the sum.'], ['2*U*(1 - R) + V2', 'Sign: Vθ₂ changes sign when it moves to the other side.'], ['2*U*R - V2', 'Check the first step: (Vθ₁ + Vθ₂)/(2U) = 1 − R, not R.']], hints: ['Get (Vθ₁ + Vθ₂)/(2U) alone, multiply by 2U, then move Vθ₂ across.'], hints1: ['Multiply both sides by 2U, then move Vθ₂ across.'],
        work: ['(Vθ₁ + Vθ₂)/(2U) = 1 − R', 'Multiply both sides by 2U: Vθ₁ + Vθ₂ = 2U(1 − R)', 'Subtract Vθ₂ from both sides: Vθ₁ = 2U(1 − R) − Vθ₂'], show: 'Vθ₁ = 2U(1 − R) − Vθ₂' },
      { ctx: 'Constant Cx: the loading is ψ = φ(tan β₁ − tan β₂), with φ = Cx/U. The design fixes ψ, φ and the inlet angle. Write tan β₂ using ψ, φ and tan β₁.', ask: 'tan β₂ =', expr: 't1 - psi/phi', vars: { psi: [0.3, 0.5], phi: [0.4, 0.8], t1: [1.2, 2.5] }, m: 'solve',
        traps: [['psi/phi - t1', 'Sign: your answer is the negative of the right one.'], ['t1 - psi*phi', 'Divide by φ, do not multiply.'], ['t1 + psi/phi', 'Sign: ψ/φ is subtracted from tan β₁.']], hints: ['Divide both sides by φ, then get tan β₂ alone.'], hints1: ['Get tan β₂ alone: move it to one side and ψ/φ to the other.'],
        work: ['ψ/φ = tan β₁ − tan β₂', 'Add tan β₂ and subtract ψ/φ on both sides', 'tan β₂ = tan β₁ − ψ/φ'], show: 'tan β₂ = tan β₁ − ψ/φ. More loading at the same φ means a smaller β₂: more turning.' },
      { ctx: 'Repeating stage, constant Cx. The inlet swirl is set by the vanes in front, Vθ₁ = Cx tan α₁, and the rotor exit has Vθ₂ = U − Cx tan β₂. Start from R = 1 − (Vθ₁ + Vθ₂)/(2U) and write R using φ = Cx/U, tan α₁ and tan β₂ (type tan α₁ as ta1).', ask: 'R =', expr: '(1 + phi*(t2 - ta1))/2', vars: { phi: [0.4, 0.8], ta1: [0.1, 0.6], t2: [0.4, 1.1] }, m: 'alg',
        traps: [['1 + phi*(t2 - ta1)/2', 'Brackets: the whole 1 + φ(tan β₂ − tan α₁) is halved.'], ['(1 + phi*(ta1 - t2))/2', 'Sign: Vθ₂ = U − Cx tan β₂, so tan β₂ ends up with a plus.']], hints: ['Add the two swirls: Vθ₁ + Vθ₂ = U + Cx(tan α₁ − tan β₂).', 'Put the sum into R and divide each term by 2U.'], hints1: ['Put this sum into R and divide each term by 2U.'],
        work: ['Vθ₁ + Vθ₂ = U + Cx(tan α₁ − tan β₂)', 'R = 1 − ½ − (φ/2)(tan α₁ − tan β₂)', 'R = (1 + φ(tan β₂ − tan α₁))/2'], show: 'R = (1 + φ(tan β₂ − tan α₁))/2' },
      { ctx: 'A stage has loading ψ = (Vθ₂ − Vθ₁)/U and reaction R = 1 − (Vθ₁ + Vθ₂)/(2U). Write the exit swirl as a fraction of blade speed, Vθ₂/U, using R and ψ only (type ψ as psi).', ask: 'Vθ₂/U =', expr: '1 - R + psi/2', vars: { R: [0.4, 0.8], psi: [0.3, 0.5] }, m: 'alg',
        traps: [['1 - R - psi/2', 'That is Vθ₁/U: the exit swirl is the larger one, so ψ/2 is added.'], ['2*(1 - R) + psi', 'Halve it: adding the two equations gives 2Vθ₂.'], ['1 - R + psi', 'Only half of ψ: adding the two equations gives 2Vθ₂.']], hints: ['Write both as equations: Vθ₁ + Vθ₂ = 2U(1 − R) and Vθ₂ − Vθ₁ = ψU.', 'Add the two equations: Vθ₁ cancels.'], hints1: ['Add the two equations: Vθ₁ cancels.'],
        work: ['Vθ₁ + Vθ₂ = 2U(1 − R), and Vθ₂ − Vθ₁ = ψU', 'Add them: 2Vθ₂ = 2U(1 − R) + ψU', 'Vθ₂/U = 1 − R + ψ/2'], show: 'Vθ₂/U = 1 − R + ψ/2' },
      { ctx: 'Constant Cx: the rotor exit angle is set by tan β₂ = (U − Vθ₂)/Cx. The design fixes β₂, U and Cx. Write the exit swirl Vθ₂ using U, Cx and tan β₂.', ask: 'Vθ₂ =', expr: 'U - Cx*t2', vars: { U: [250, 450], Cx: [120, 220], t2: [0.4, 1.1] }, m: 'solve', easy: true,
        traps: [['Cx*t2 - U', 'Sign: your answer is the negative of the right one. The swirl is U minus the relative swirl.'], ['U - t2/Cx', 'Multiply by Cx, do not divide: the relative swirl is Cx tan β₂.'], ['U + Cx*t2', 'Sign: the relative swirl is subtracted from U.']], hints: ['Multiply both sides by Cx, then get Vθ₂ alone.'],
        work: ['tan β₂ = (U − Vθ₂)/Cx', 'Multiply both sides by Cx: Cx tan β₂ = U − Vθ₂', 'Add Vθ₂ and subtract Cx tan β₂ on both sides: Vθ₂ = U − Cx tan β₂'], show: 'Vθ₂ = U − Cx tan β₂. A smaller β₂ (more turning) means more swirl, so more work.' },
      { ctx: 'Repeating stage: R = 1 − (Vθ₁ + Vθ₂)/(2U), and the stage loading is ψ = (Vθ₂ − Vθ₁)/U. The design fixes R, ψ and the inlet swirl Vθ₁. Write the blade speed U that gives them, using R, ψ and Vθ₁.', ask: 'U =', expr: 'V1/(1 - R - psi/2)', vars: { V1: [60, 120], R: [0.45, 0.6], psi: [0.3, 0.45] }, m: 'solve',
        traps: [['V1/(1 - R + psi/2)', 'Sign: ψ/2 is subtracted. Vθ₂ = Vθ₁ + ψU adds to the swirl sum, so it lowers R.'], ['V1/(1 - R - psi)', 'The loading term is ψ/2: the swirl sum is divided by 2U.'], ['V1*(1 - R - psi/2)', 'Inverted: U is on the bottom of Vθ₁/U, so it ends up dividing.'], ['(1 - R - psi/2)/V1', 'Upside down: that is 1/U. Vθ₁/U = 1 − R − ψ/2, so U = Vθ₁ ÷ (1 − R − ψ/2).'], ['V1/(1 - R)', 'Keep the loading: Vθ₂ = Vθ₁ + ψU brings in −ψ/2.'], ['V1/(R - psi/2)', 'Check the first step: (Vθ₁ + Vθ₂)/(2U) = 1 − R, not R.']], hints: ['Replace Vθ₂ with Vθ₁ + ψU in R, split the fraction, then get Vθ₁/U alone.'], hints1: ['Split the fraction into Vθ₁/U and ψ/2, get Vθ₁/U alone, then turn it over to get U.'],
        work: ['Vθ₂ = Vθ₁ + ψU, so R = 1 − (2Vθ₁ + ψU)/(2U)', 'Split the fraction: R = 1 − Vθ₁/U − ψ/2', 'Vθ₁/U = 1 − R − ψ/2, so U = Vθ₁/(1 − R − ψ/2)'], show: 'U = Vθ₁/(1 − R − ψ/2). More inlet swirl at the same R and ψ needs a faster blade.' },
      { ctx: 'Constant Cx. The blade sees W = √(Cx² + Wθ²), with Wθ = Cx tan β. Write the de Haller ratio W₂/W₁ using tan β₁ and tan β₂ only.', ask: 'W₂/W₁ =', expr: 'sqrt(1 + t2^2)/sqrt(1 + t1^2)', vars: { t1: [1.2, 2.5], t2: [0.4, 1.1] },
        traps: [['sqrt(1 + t1^2)/sqrt(1 + t2^2)', 'Inverted: out over in, W₂ ÷ W₁.'], ['t2/t1', 'That is Wθ₂/Wθ₁: the axial part Cx counts too.'], ['(1 + t2^2)/(1 + t1^2)', 'Those are the squares: take the square root.']], hints: ['Write W = Cx√(1 + tan²β), then divide: Cx cancels.'], hints1: ['Divide W₂ by W₁: Cx cancels.'], m: 'sub',
        work: ['W = √(Cx² + Cx² tan²β) = Cx√(1 + tan²β)', 'W₂/W₁ = Cx√(1 + tan²β₂) ÷ Cx√(1 + tan²β₁)', 'W₂/W₁ = √(1 + tan²β₂)/√(1 + tan²β₁)'], show: 'W₂/W₁ = √(1 + tan²β₂)/√(1 + tan²β₁), which is cos β₁/cos β₂.' },
      { ctx: 'Constant Cx. A stationary vane sees Vθ = Cx tan α. Write the loading ψ = (Vθ₂ − Vθ₁)/U using φ = Cx/U, tan α₁ and tan α₂.', ask: 'ψ =', expr: 'phi*(ta2 - ta1)', vars: { phi: [0.4, 0.9], ta1: [0, 0.6], ta2: [0.8, 1.6] },
        traps: [['phi*(ta1 - ta2)', 'Sign: a change is out minus in, tan α₂ − tan α₁.'], ['(ta2 - ta1)/phi', 'Cx/U is φ, and it multiplies.'], ['ta2 - ta1', 'Keep φ: the swirls carry Cx, and dividing by U leaves Cx/U.']], hints: ['Write Vθ₁ = Cx tan α₁ and Vθ₂ = Cx tan α₂, then put them into ψ.'], hints1: ['Put both swirls into ψ = (Vθ₂ − Vθ₁)/U and use Cx/U = φ.'], m: 'sub',
        work: ['Vθ₁ = Cx tan α₁, Vθ₂ = Cx tan α₂', 'ψ = (Vθ₂ − Vθ₁)/U = (Cx/U)(tan α₂ − tan α₁)', 'ψ = φ(tan α₂ − tan α₁)'], show: 'ψ = φ(tan α₂ − tan α₁)' }
    ], o);
  }
};

S['m1.inv'] = {
  title: 'Work backwards: speed and work from a target', unit: 'm1', depth: true,
  gen(r, o) {
    if (pv('m1.inv', [1, 0], o)) {
      const V2 = span(r, 70, 160, 1), rt = span(r, 0.6, 1.5, 0.01), dh = Math.min(70, Math.round(span(r, 300, 480, 1) * V2 / 500) / 2);   // inside the quoted 25 to 70 kJ/kg
      const U = dh * 1000 / V2, n = U / (2 * PI * rt), N = n * 60;
      return { ctx: `A fan must add ${sig(dh)} kJ/kg at its tip, radius ${sig(rt)} m. Air arrives with no swirl. The stators behind are designed for at most ${sig(V2)} m/s of swirl. A slower fan needs more swirl for the same work, so what is the lowest shaft speed that works?`,
        givens: [['work Δh₀', dh, 'kJ/kg'], ['tip radius r', rt, 'm'], ['largest exit swirl Vθ₂', V2, 'm/s']],
        steps: [{ label: 'Blade speed', show: `U = Δh₀ ÷ Vθ₂ = ${sig(dh)} × 1,000 J/kJ ÷ ${sig(V2)} m/s`, v: U, unit: 'm/s' },
                { label: 'Revolutions per second', show: `${sig(U)} m/s ÷ (2π × ${sig(rt)} m)`, v: n, unit: 'rev/s' },
                { label: 'Shaft speed', show: `${sig(n)} rev/s × 60 s/min`, v: N, unit: 'rpm' }],
        ask: 'Lowest shaft speed N', ans: N, unit: 'rpm', tol: rel(N, 0.005),
        traps: [[n, 'That is rev/s. Multiply by 60 s/min.'], [n * 2 * PI, 'That is ω in rad/s. For rpm: N = ω × 60 ÷ (2π).'], [N / 1000, 'The work was in kJ/kg: × 1,000 J/kJ first.'], [N / 2, 'Half the right value: one revolution is 2πr, with the radius.'], [U / rt, 'That is ω in rad/s. For rpm: N = ω × 60 ÷ (2π).']],
        hints: ['Euler with no inlet swirl: Δh₀ = U × Vθ₂. Solve for U.', 'Then N = U ÷ (2πr) × 60 s/min.'],
        sense: `U = ${sigz(U, 3)} m/s. Fan tips run at about 300 to 480 m/s.` };
    }
    const T1 = span(r, 250, 300, 0.5), eta = span(r, 0.86, 0.92, 0.01), PR = span(r, 1.3, 1.7, 0.01), ex = gam / (gam - 1);
    const tr = Math.pow(PR, 1 / ex), dTi = T1 * (tr - 1), dT = dTi / eta, dh = cp * dT / 1000;
    return { ctx: `A fan must make a pressure ratio of ${sig(PR, 3)} from an inlet total temperature Tt₁ of ${sig(T1)} K, with isentropic efficiency ${eta.toFixed(2)}. How much work per kilogram must the blades put in? Use cold-air values cp = ${sig(cp, 5)} J/(kg·K) and γ = ${sig(gam, 2)}.`,
      givens: [['pressure ratio', PR, '', sigz(PR, 3)], ['inlet Tt₁', T1, 'K'], ['efficiency η', eta, '', eta.toFixed(2)], ['cp', cp, 'J/(kg·K)'], ['γ/(γ−1)', ex, '']],
      steps: [{ label: 'Ideal temperature ratio', show: `${sig(PR, 3)} ^ (1 ÷ ${sig(ex, 2)})`, v: tr, unit: '', tol4: true, traps: [[Math.pow(PR, ex), 'The exponent goes the other way: from pressure to temperature it is 1 ÷ 3.5.']] },
              { label: 'Ideal temperature rise', show: `${sig(T1)} K × (${tr.toFixed(4)} − 1)`, v: dTi, unit: 'K', traps: [[T1 * tr, 'That is the ideal exit temperature. Subtract 1 from the ratio for the rise.']] },
              { label: 'Actual temperature rise', show: `${sig(dTi)} K ÷ ${sig(eta, 2)}`, v: dT, unit: 'K', traps: [[dTi * eta, 'Divide by η, do not multiply: the real compressor heats the air more than the ideal one.']] },
              { label: 'Work per kg', show: `${sig(cp, 5)} J/(kg·K) × ${sig(dT)} K ÷ 1,000 J/kJ`, v: dh, unit: 'kJ/kg' }],
      ask: 'Work Δh₀', ans: dh, unit: 'kJ/kg', tol: rel(dh, 0.006),
      traps: [[cp * dTi / 1000, 'That is the ideal work. Losses mean the real work is larger: divide by η.'], [cp * dTi * eta / 1000, 'Divide by η, do not multiply: the real compressor needs more work than the ideal one.'], [cp * T1 * (Math.pow(PR, ex) - 1) / eta / 1000, 'The power is 1/3.5 = (γ−1)/γ, going from pressure to temperature.']],
      hints: ['Run the pressure-ratio chain backwards: pressure ratio → ideal temperature ratio → temperature rise → work.', 'Tt₂/Tt₁ ideal = PR^((γ−1)/γ). Real ΔTt = ideal ΔTt ÷ η.'],
      sense: 'Fan tips need about 25 to 70 kJ/kg. Every 1 kJ/kg is about 1 K of temperature rise.' };
  }
};

S['m1.exam'] = {
  title: 'Exam question: compressor stage', unit: 'm1', depth: true,
  gen(r, o) {
    const ex = gam / (gam - 1), form = pv('m1.exam', ['angles', 'annulus'], o), annFail = form === 'annulus' && r() < 0.08, anglesPass = form === 'angles' && r() < 0.25, statorOnly = form === 'angles' && !anglesPass && r() < 0.06;   // about a third of annulus sections fail DF, at real solidity (passing draws clash with the stator-speed trap more often, so fewer fails are asked for)
    const q = tries(() => {
      const U0 = span(r, 220, 300, 1), D = span(r, 0.6, 0.9, 0.01), N = Math.round(U0 * 60 / (PI * D) / 100) * 100, U = PI * D * N / 60;
      const Cx = form === 'annulus' ? (annFail ? span(r, 135, 185, 1) : span(r, 120, 190, 1)) : span(r, 120, 170, 1), V1 = form === 'annulus' ? span(r, 55, 90, 1) : r() < 0.4 ? span(r, 80, 130, 1) : span(r, 20, 50, 1), mdot = Math.round(span(r, 45, 80, 0.5) * D * D * 2) / 2, lam = span(r, 0.88, 0.95, 0.01), eta = span(r, 0.86, 0.9, 0.01), T1 = span(r, 283, 303, 1);
      const PR = Math.round(Math.pow(1 + eta * lam * span(r, 0.3, 0.48, 0.01) * U * U / cp / T1, ex) * 1000) / 1000;
      return { D, N, U, Cx, V1, lam, eta, T1, PR, mdot };
    }, q => { if (q.PR < 1.12 || q.PR > 1.4 || q.N > 9000) return false; const ex_ = gam / (gam - 1), dh_ = cp * q.T1 * (Math.pow(q.PR, 1 / ex_) - 1) / q.eta, V2_ = q.V1 + dh_ / (q.lam * q.U);
      const W1_ = Math.hypot(q.Cx, q.U - q.V1), DH_ = Math.hypot(q.Cx, q.U - V2_) / W1_, sStar_ = (V2_ - q.V1) / (2 * W1_ * (DH_ - 0.4));
      if (W1_ / Math.sqrt(gam * (cp / ex_) * (q.T1 - (q.Cx * q.Cx + q.V1 * q.V1) / (2 * cp))) > 0.85) return false;   // relative inlet Mach at mid-span of an IP stage stays subsonic, about 0.85 at most
      if (form === 'annulus' && (DH_ < 0.65 || (annFail ? !(sStar_ >= 1.02) : !(sStar_ <= 1.5)) || 1 - (q.V1 + V2_) / (2 * q.U) > 0.75 || (!annFail && (Math.hypot(q.Cx, q.V1) / Math.hypot(q.Cx, V2_) < 0.72 || V2_ / q.Cx > Math.tan(52 * PI / 180))))) return false;   // a failing mid-span section needs heavy loading for its solidity, and does not run at top efficiency; a healthy repeating stage keeps its stator near de Haller (V₃/V₂ ≥ 0.72) and α₂ ≤ 52°
      if (form === 'angles' && (DH_ < 0.72 || Math.hypot(q.Cx, q.V1) / Math.hypot(q.Cx, V2_) < 0.72) && q.eta > 0.9) return false;
      if (form === 'angles' && (1 - (q.V1 + V2_) / (2 * q.U) > 0.75 || q.V1 / q.Cx > Math.tan(40 * PI / 180))) return false;   // usual reaction, up to 0.75   // an overloaded stage does not run at top efficiency
      if (statorOnly && !(DH_ >= 0.73 && Math.hypot(q.Cx, q.V1) / Math.hypot(q.Cx, V2_) < 0.71)) return false;   // a share where only the stator is overloaded: the second verdict is a judgement of its own
      if (anglesPass && !(DH_ >= 0.73 && Math.hypot(q.Cx, q.V1) / Math.hypot(q.Cx, V2_) >= 0.73)) return false;
      if (form === 'angles' && DH_ >= 0.72 && Math.hypot(q.Cx, q.V1) / Math.hypot(q.Cx, V2_) >= 0.72 && V2_ / q.Cx > Math.tan(52 * PI / 180)) return false;   // a passing repeating stage keeps α₂ ≤ 52°
      return V2_ <= 0.85 * q.U && 1 - (q.V1 + V2_) / (2 * q.U) >= 0.35 && !nearLimit(Math.hypot(q.Cx, q.U - V2_) / Math.hypot(q.Cx, q.U - q.V1)) && !nearLimit(Math.hypot(q.Cx, q.V1) / Math.hypot(q.Cx, V2_)); });   // no exit swirl near blade speed, no reaction below 0.35
    const { D, N, U, Cx, V1, lam, eta, T1, PR, mdot } = q;
    const dT = T1 * (Math.pow(PR, 1 / ex) - 1) / eta, dh = cp * dT, dV = dh / (lam * U), V2 = V1 + dV, Pw = mdot * dh / 1e6;
    const b1 = deg(Math.atan((U - V1) / Cx)), b2 = deg(Math.atan((U - V2) / Cx)), a2 = deg(Math.atan(V2 / Cx));
    const W1 = Math.hypot(Cx, U - V1), W2 = Math.hypot(Cx, U - V2), DH = W2 / W1, C2 = Math.hypot(Cx, V2), C3 = Math.hypot(Cx, V1), DHs = C3 / C2, C2_ = C2, C3_ = C3;
    const noLam = Math.hypot(Cx, U - V1 - dh / U) / W1, noV1 = Math.hypot(Cx, U - V2) / Math.hypot(Cx, U), lamWrong = Math.hypot(Cx, U - V1 - dh * lam / U) / W1, noIGV = Math.hypot(Cx, U - dV) / Math.hypot(Cx, U);
    if (form === 'annulus') {
      // the second exam shape: mass flow → density → blade height; then reaction and the diffusion factor
      const Rg = cp / ex, C1 = Math.hypot(Cx, V1), T1s = T1 - C1 * C1 / (2 * cp), p01 = span(r, 0.92, 1, 0.01) * 101.325, p1 = Math.round(p01 * Math.pow(T1s / T1, ex)), rho = p1 * 1000 / (Rg * T1s);   // the air arrives near ambient: Pt₁ 0.92 to 1 atm, Tt₁ 283 to 303 K
      const am = Math.round(rho * span(r, D / 9, D / 5, 0.001) * Cx * PI * D * 2) / 2   /* a front stage: hub-to-tip about 0.67 to 0.8 */, h = am / (rho * Cx * PI * D), Rx = 1 - (V1 + V2) / (2 * U);   // blade height D/9 to D/5; this form's mass flow follows from it
      const dfOf = sl => 1 - W2 / W1 + dV / (2 * sl * W1), sol = (() => { const sStar = dV / (2 * W1 * (DH - 0.4)); return annFail && sStar >= 0.96 ? span(r, 0.9, Math.min(1.6, Math.floor((sStar - 0.06) * 20) / 20), 0.05) : (lo => span(r, lo, Math.min(1.6, Math.max(lo, Math.ceil((sStar + 0.5) * 20) / 20)), 0.05))(Math.min(1.6, Math.max(0.9, Math.ceil((sStar + 0.06) * 20) / 20))); })()   /* a passing section is not heavily over-bladed: σ within about 0.5 of what it needs */, DF = dfOf(sol), sMin = dV / (2 * W1 * (DH - 0.4)), rhoT0 = p1 * 1000 / (Rg * T1), DFabs = 1 - C3_ / C2_ + dV / (2 * sol * C2_);
      return { multi: true,
        ctx: `<strong>Exam question.</strong> A compressor test-rig stage (the air arrives near ambient conditions, and inlet guide vanes give it its swirl), treated as a repeating stage, at mid-span: mean diameter ${sig(D)} m, ${sig(N)} rpm, axial speed ${sig(Cx)} m/s throughout, mass flow ${sig(am)} kg/s. At the rotor inlet the static pressure is ${sig(p1)} kPa and the total temperature Tt₁ is ${sig(T1)} K; the air arrives with ${sig(V1)} m/s of swirl. The stage makes a total pressure ratio of ${sigz(PR, 4)} with isentropic efficiency ${eta.toFixed(2)}; work-done factor λ = ${sig(lam, 2)} (Δh₀ = λUΔVθ). Rotor solidity σ = ${sigz(sol, 3)}. Use cp = ${sig(cp, 5)} J/(kg·K), γ = ${sig(gam, 2)}, and R<sub>gas</sub> = cp(γ − 1)/γ. Find the inlet density and the blade height at the rotor inlet, the degree of reaction (use the triangle form R = 1 − (Vθ₁ + Vθ₂)/(2U)), the smallest solidity at which the rotor’s DF would be 0.6, and the rotor’s diffusion factor, then judge the diffusion factor against the usual mid-span limit of about 0.6.`,
        givens: [['mean diameter D', D, 'm'], ['speed N', N, 'rpm'], ['axial speed Cx', Cx, 'm/s'], ['mass flow ṁ', am, 'kg/s'], ['inlet static p₁', p1, 'kPa'], ['inlet Tt₁', T1, 'K'], ['inlet swirl Vθ₁', V1, 'm/s'], ['pressure ratio', PR, '', sigz(PR, 4)], ['efficiency η', eta, '', eta.toFixed(2)], ['work-done factor λ', lam, ''], ['solidity σ', sol, '', sigz(sol, 3)], ['cp', cp, 'J/(kg·K)'], ['γ/(γ−1)', ex, '']],
        steps: [{ label: 'Inlet static temperature T₁', show: `T₁ = Tt₁ − V₁²/(2cp) = ${sig(T1)} K − (${sig(Cx)}² + ${sig(V1)}²) ÷ (2 × ${sig(cp, 5)})`, v: T1s, unit: 'K', tol: 0.5, traps: [[T1 - Cx * Cx / (2 * cp), 'Use the whole inlet speed V₁ = √(Cx² + Vθ₁²): the swirl is part of the kinetic energy too.']] },
                { label: 'Inlet density ρ₁', show: `ρ₁ = p₁ ÷ (R<sub>gas</sub> × T₁) = ${sig(p1)} × 1,000 Pa/kPa ÷ (${sig(Rg)} J/(kg·K) × ${sig(T1s)} K)`, v: rho, unit: 'kg/m³', key: true, tol: rho * 0.005, traps: [[rhoT0, 'Static pressure goes with static temperature: use T₁, not Tt₁.'], ...([[p1 * 1000 / (Rg * (T1 - Cx * Cx / (2 * cp))), 'Use the whole inlet speed V₁ = √(Cx² + Vθ₁²) for T₁: the swirl is part of the kinetic energy too.']]), [p1 / (Rg * T1s), 'The pressure was in kPa: multiply by 1,000 for Pa.']] },
                { label: 'Blade height h', show: `h = ṁ ÷ (ρ₁ Cx πD) = ${sig(am)} kg/s ÷ (${sig(rho)} kg/m³ × ${sig(Cx)} m/s × π × ${sig(D)} m) × 1,000 mm/m`, v: h * 1000, unit: 'mm', key: true, tol: h * 5, traps: [[h, 'That is in metres. The box asks for mm.'], [am / (rhoT0 * Cx * PI * D) * 1000, 'Static pressure goes with static temperature: use T₁, not Tt₁.'], ...([[am / (p1 * 1000 / (Rg * (T1 - Cx * Cx / (2 * cp))) * Cx * PI * D) * 1000, 'Use the whole inlet speed V₁ = √(Cx² + Vθ₁²) for T₁: the swirl is part of the kinetic energy too.']]), [4 * am / (rho * Cx) / (PI * D) * 1000, 'The annulus area at the mean diameter is πDh exactly: there is no ÷ 4 (that belongs to a disc, πD²/4).'], [Math.sqrt(4 * am / (rho * Cx) / PI) * 1000, 'That treats the annulus as a disc of diameter h. It is a ring around the mean diameter D: area = πDh, so h = A ÷ (πD).']] },
                { label: 'Blade speed U', show: `U = π × ${sig(D)} m × ${sig(N)} rev/min ÷ 60 s/min`, v: U, unit: 'm/s', traps: [[U / PI, 'You left out π: U = πDN/60.'], [N * D / 2, 'N is in rev/min, not rad/s: ω = 2πN/60, then U = ω × D/2.']] },
                { label: 'Work per kg Δh₀', show: `Δh₀ = ${sig(cp, 5)} J/(kg·K) × ${sig(T1)} K × (${sigz(PR, 4)}^(1 ÷ ${sig(ex, 2)}) − 1) ÷ ${eta.toFixed(2)} ÷ 1,000 J/kJ`, v: dh / 1000, unit: 'kJ/kg' },
                { label: 'Exit swirl Vθ₂', show: `Vθ₂ = Vθ₁ + Δh₀ ÷ (λU) = ${sig(V1)} m/s + ${sig(dh)} J/kg ÷ (${sig(lam, 2)} × ${sig(U)} m/s)`, v: V2, unit: 'm/s', traps: [[V1 + dh / U, 'You left out the work-done factor λ in the swirl change.']] },
                { label: 'Reaction R', show: `R = 1 − (Vθ₁ + Vθ₂) ÷ (2U) = 1 − (${sig(V1)} + ${sig(V2)}) ÷ (2 × ${sig(U)})`, v: Rx, unit: '', key: true, tol: 0.004, traps: [...[[U / PI, 'Check U first: you left out π in U = πDN/60.'], [N * D / 2, 'Check U first: N is in rev/min, not rad/s (ω = 2πN/60, U = ωD/2).'], [2 * U, 'Check U first: U = ω × D/2, not ω × D (D is the diameter).']].map(([u, m]) => [1 - (2 * V1 + dh / (lam * u)) / (2 * u), m]), [(V1 + V2) / (2 * U), 'That is 1 − R, the stator’s share.'], [(W1 * W1 - W2 * W2) / 2 / dh, 'That is the rotor’s share of the real work Δh₀, which includes λ. This question asks for the triangle form, 1 − (Vθ₁ + Vθ₂)/(2U).'], [1 - (V1 + V1 + dh / U) / (2 * U), 'You left out the work-done factor λ in the swirl change.']] },
                { label: 'Relative speed in W₁', show: `W₁ = √(${sig(Cx)}² + (${sig(U)} − ${sig(V1)})²)`, v: W1, unit: 'm/s' },
                { label: 'Relative speed out W₂', show: `W₂ = √(${sig(Cx)}² + (${sig(U)} − ${sig(V2)})²)`, v: W2, unit: 'm/s', traps: [[C2, 'That is V₂, the absolute speed. The rotor sees the relative swirl U − Vθ₂.']] },
                { label: 'Smallest solidity for DF = 0.6', show: `σ<sub>min</sub> = ΔVθ ÷ (2W₁(W₂/W₁ − 0.4)) = (${sig(V2)} − ${sig(V1)}) ÷ (2 × ${sig(W1)} × (${sig(W2)} ÷ ${sig(W1)} − 0.4))`, v: sMin, unit: '', key: true, tol: Math.max(0.01, sMin * 0.006), traps: [...[[U / PI, 'Check U first: you left out π in U = πDN/60.'], [N * D / 2, 'Check U first: N is in rev/min, not rad/s (ω = 2πN/60, U = ωD/2).'], [2 * U, 'Check U first: U = ω × D/2, not ω × D (D is the diameter).']].map(([u, m]) => { const dv = dh / (lam * u), w1 = Math.hypot(Cx, u - V1), w2 = Math.hypot(Cx, u - V1 - dv); return [dv / (2 * w1 * (w2 / w1 - 0.4)), m]; }), [sMin * 2, 'Keep the 2 below: the turning term is ΔVθ/(2σW₁).'], [dV / (2 * W1 * (DH - 0.6)), 'Set DF = 0.6 and solve: 0.6 = 1 − W₂/W₁ + ΔVθ/(2σW₁) gives σ = ΔVθ ÷ (2W₁(W₂/W₁ − 0.4)).'], [dV / (2 * W2 * (DH - 0.4)), 'W₁ goes below: the turning term is ΔVθ/(2σW₁), with the inlet speed.'], [V2 / (2 * W1 * (DH - 0.4)), 'ΔVθ is the change in swirl, Vθ₂ − Vθ₁: the air already had Vθ₁ at the inlet.'], ...((l => Math.abs(l - sMin) > 2 * Math.max(0.01, sMin * 0.006) ? [[l, 'You left out the work-done factor λ in the swirl change.']] : [])((dh / U) / (2 * W1 * (Math.hypot(Cx, U - V1 - dh / U) / W1 - 0.4))))] },   /* the λ slip only when it is clearly apart from a rounding */
                { label: 'Diffusion factor DF', show: `DF = 1 − ${sig(W2)} ÷ ${sig(W1)} + (${sig(V2)} − ${sig(V1)}) ÷ (2 × ${sigz(sol, 3)} × ${sig(W1)})`, v: DF, unit: '', key: true, tol: 0.004, traps: [[DFabs, 'Those are the stator’s absolute speeds V. The rotor’s diffusion factor uses the relative speeds W₁ and W₂.']] }],
        ask: 'Rotor diffusion factor DF', ans: DF, unit: '(ratio, no unit)', tol: 0.004,
        traps: [[1 - W2 / W1, 'You left out the turning term ΔWθ/(2σW₁).'], [1 - W2 / W1 + dV / (sol * W1), 'The turning term has 2σ below it.'], [1 - Math.hypot(Cx, U - V1 - dh / U) / W1 + dh / U / (2 * sol * W1), 'You left out the work-done factor λ in the swirl change.'], [DFabs, 'Those are the stator’s absolute speeds V. The rotor’s diffusion factor uses the relative speeds W₁ and W₂.']],
        hints: ['Two chains. Mass flow: T₁ from Tt₁ and V₁ → ρ₁ = p₁/(RT₁) → h = ṁ/(ρ₁CxπD). Stage: U → Δh₀ from the pressure ratio → Vθ₂ (with λ) → R and DF.', 'Static pressure needs static temperature. DF = 1 − W₂/W₁ + ΔVθ/(2σW₁), with ΔWθ = ΔVθ when U is the same in and out.'],
        judge: { q: 'Verdict on the rotor’s diffusion factor', choices: ['Inside the usual limit (DF ≤ 0.6)', 'Too high (DF > 0.6): high loss'], ans: DF <= 0.6 ? 0 : 1, hint: 'Compare your DF with 0.6: at or below is inside the limit, above is too high. For DF a larger number is worse.' },
        sense: `Blade height ${sigz(h * 1000, 3)} mm on a mean diameter of ${sigz(D * 1000, 3)} mm (hub-to-tip ratio about ${sigz((D - h) / (D + h), 2)}); reaction ${sigz(Rx, 3)}${Rx < 0.5 ? ` (below the usual 0.5 because of the inlet swirl${dh / (U * U) > 0.45 ? ' and the heavy loading' : ''}: R = 1 − Vθ₁/U − ΔVθ/(2U), here 1 − ${(V1 / U).toFixed(3)} − ${(dV / (2 * U)).toFixed(3)}${dh / (U * U) > 0.45 ? `, with ψ = Δh₀/U² = ${sigz(dh / (U * U), 3)}, so ΔVθ/(2U) = ψ/(2λ)` : ''})` : ''}; DF ${sigz(DF, 3)}, ${DF <= 0.6 ? `inside the usual limit (σ = ${sigz(sol, 3)}, above the ${sigz(sMin, 3)} needed).` : `above the usual limit: too few blades for this loading (σ = ${sigz(sol, 3)}, below the ${sigz(sMin, 3)} needed); more blades or less turning would bring it down.${DH < DHMIN ? ` Rotor W₂/W₁ = ${DH.toFixed(3)} is below de Haller’s 0.72 too: both rules say this section is overloaded.` : ''}${DHs < DHMIN ? ` The stator is overloaded as well: V₃/V₂ = √(Cx² + Vθ₁²) ÷ √(Cx² + Vθ₂²) = ${DHs.toFixed(3)}: the whole stage is asked for too much work at this axial speed. A designer would raise the axial speed or add a stage.` : ''}`}${DH < DHMIN && DF <= 0.6 ? ` Rotor W₂/W₁ is ${sigz(DH)}, below de Haller’s 0.72, yet DF passes: DF also counts the turning and the solidity (more blades share the load). DF predicts the loss better, but designers check both, and a ratio this low would worry them.` : ''} A full exam question often goes on to the exit annulus: the density rises through the stage, so the blades get shorter.` };
    }
    return { multi: true,
      ctx: `<strong>Exam question.</strong> A compressor test-rig stage (the air arrives near ambient conditions, and inlet guide vanes give it its swirl), treated as a repeating stage, at mid-span: mean diameter ${sig(D)} m, ${sig(N)} rpm, axial speed ${sig(Cx)} m/s throughout, mass flow ${sig(mdot)} kg/s. The air reaches the rotor with ${sig(V1)} m/s of swirl, and the stator returns it to that swirl. The stage must make a total pressure ratio of ${sigz(PR, 4)} from an inlet total temperature Tt₁ of ${sig(T1)} K, with isentropic efficiency ${eta.toFixed(2)}. Work-done factor λ = ${sig(lam, 2)}, defined by Δh₀ = λUΔVθ (it corrects the mean-line Euler estimate for the slower flow near the hub and casing walls). Find the shaft power, the rotor angles β₁ and β₂, the absolute exit angle α₂, both de Haller numbers (rotor W₂/W₁, stator V₃/V₂), and give a verdict on each.`,
      givens: [['mean diameter D', D, 'm'], ['speed N', N, 'rpm'], ['axial speed Cx', Cx, 'm/s'], ['mass flow ṁ', mdot, 'kg/s'], ['inlet swirl Vθ₁', V1, 'm/s'], ['pressure ratio', PR, '', sigz(PR, 4)], ['efficiency η', eta, '', eta.toFixed(2)], ['inlet Tt₁', T1, 'K'], ['work-done factor λ', lam, ''], ['cp', cp, 'J/(kg·K)'], ['γ/(γ−1)', ex, '']],
      steps: [{ label: 'Blade speed U', show: `U = π × ${sig(D)} m × ${sig(N)} rev/min ÷ 60 s/min`, v: U, unit: 'm/s', traps: [[U / PI, 'You left out π: U = πDN/60.'], [N * D / 2, 'N is in rev/min, not rad/s: ω = 2πN/60, then U = ω × D/2.']] },
              { label: 'Temperature rise ΔTt', show: `ΔTt = ${sig(T1)} K × (${sigz(PR, 4)}^(1 ÷ ${sig(ex, 2)}) − 1) ÷ ${eta.toFixed(2)}`, v: dT, unit: 'K' },
              { label: 'Work per kg Δh₀', show: `Δh₀ = ${sig(cp, 5)} J/(kg·K) × ${sigz(dT, 4)} K ÷ 1,000 J/kJ`, v: dh / 1000, unit: 'kJ/kg' },
              { label: 'Shaft power', show: `P = ṁΔh₀ = ${sig(mdot)} kg/s × ${sig(dh)} J/kg ÷ 10⁶ W/MW`, v: Pw, unit: 'MW', key: true, traps: [[Pw * 1000, 'That is in kW. Divide by 1,000 for MW.'], [mdot * dh / lam / 1e6, 'Δh₀ from the temperature rise is already the real work: no λ here.']] },
              { label: 'Swirl change ΔVθ', show: `ΔVθ = Δh₀ ÷ (λU) = ${sig(dh)} J/kg ÷ (${sig(lam, 2)} × ${sig(U)} m/s)`, v: dV, unit: 'm/s', traps: [[dh / U, 'You left out the work-done factor λ in the swirl change.'], [dh * lam / U, 'λ is on the wrong side: check whether it multiplies or divides the swirl change.']] },
              { label: 'Exit swirl Vθ₂', show: `Vθ₂ = ${sig(V1)} m/s + ${sig(dV)} m/s`, v: V2, unit: 'm/s' },
              { label: 'Rotor inlet angle β₁', show: `β₁ = tan⁻¹((${sig(U)} − ${sig(V1)}) ÷ ${sig(Cx)})`, v: b1, unit: '°', key: true, traps: [[deg(Math.atan((U / PI - V1) / Cx)), 'Check U first: you left out π in U = πDN/60.'], [deg(Math.atan((N * D / 2 - V1) / Cx)), 'Check U first: N is in rev/min, not rad/s (ω = 2πN/60, U = ωD/2).'], [deg(Math.atan((2 * U - V1) / Cx)), 'Check U first: U = ω × D/2, not ω × D (D is the diameter).']] },
              { label: 'Rotor exit angle β₂', show: `β₂ = tan⁻¹((${sig(U)} − ${sig(V2)}) ÷ ${sig(Cx)})`, v: b2, unit: '°', key: true, traps: [[a2, 'That is the absolute angle α₂. The rotor sees the relative swirl U − Vθ₂.'], [deg(Math.atan((U - V1 - dh / U) / Cx)), 'You left out the work-done factor λ in the swirl change.']] },
              { label: 'Absolute exit angle α₂ (the stator’s inlet)', show: `α₂ = tan⁻¹(${sig(V2)} ÷ ${sig(Cx)})`, v: a2, unit: '°', key: true, traps: [[deg(Math.atan(V1 / Cx)), 'That uses the inlet swirl Vθ₁. α₂ is at the rotor exit: use Vθ₂.'], [deg(Math.atan(dV / Cx)), 'Use the whole exit swirl Vθ₂ = Vθ₁ + ΔVθ, not the change alone.'], [b2, 'That is the relative angle β₂. The stator sees the absolute swirl Vθ₂.'], [deg(Math.atan((V1 + dh / U) / Cx)), 'You left out the work-done factor λ in the swirl change.']] },
              { label: 'Stator de Haller V₃/V₂', show: `V₃/V₂ = √(${sig(Cx)}² + ${sig(V1)}²) ÷ √(${sig(Cx)}² + ${sig(V2)}²)`, v: DHs, unit: '', key: true, tol: 0.003, traps: [[1 / DHs, 'Inverted: V₃ ÷ V₂, out over in. The stator slows the flow, so it is below 1.'], [Math.hypot(Cx, V1) / Math.hypot(Cx, V1 + dh / U), 'You left out the work-done factor λ in the swirl change.']] },
              { label: 'Relative speed in W₁', show: `W₁ = √(${sig(Cx)}² + (${sig(U)} − ${sig(V1)})²)`, v: W1, unit: 'm/s' },
              { label: 'Relative speed out W₂', show: `W₂ = √(${sig(Cx)}² + (${sig(U)} − ${sig(V2)})²)`, v: W2, unit: 'm/s' },
              { label: 'Rotor de Haller W₂/W₁', show: `W₂ ÷ W₁ = ${sig(W2)} ÷ ${sig(W1)}`, v: DH, unit: '', key: true }],
      ask: 'Rotor de Haller number W₂/W₁', ans: DH, unit: '(ratio, no unit)', tol: 0.004,
      traps: [[1 / DH, 'Inverted: W₂ ÷ W₁, out over in.'], [noLam, 'You left out the work-done factor λ in the swirl change.'], [lamWrong, 'λ is on the wrong side: check whether it multiplies or divides the swirl change.'], [noV1, 'The inlet has swirl: the relative swirl at inlet is U − Vθ₁, not U.'], [noIGV, 'You dropped the inlet swirl everywhere. It enters W₁ (U − Vθ₁) and Vθ₂ (Vθ₁ + ΔVθ).']],
      hints: ['Chain: U → ΔTt from the pressure ratio → Δh₀ (and power ṁΔh₀) → swirl change (Euler with λ) → Vθ₂ → angles → W₁, W₂.', 'Relative swirl is U − Vθ at both inlet and exit; W = √(Cx² + (U − Vθ)²). The stator sees absolute speeds V = √(Cx² + Vθ²).'],
      judge: [{ q: 'Verdict on the rotor', choices: ['Passes de Haller (W₂/W₁ ≥ 0.72)', 'Fails de Haller (W₂/W₁ < 0.72)'], ans: DH >= DHMIN ? 0 : 1 },
              { q: 'Verdict on the stator', choices: ['Passes de Haller (V₃/V₂ ≥ 0.72)', 'Fails de Haller (V₃/V₂ < 0.72)'], ans: DHs >= DHMIN ? 0 : 1 }],
      sense: `Rotor W₂/W₁ = ${sigz(DH)}: ${DH >= DHMIN ? 'passes' : 'fails'}. Stator V₃/V₂ = ${sigz(DHs)}: ${DHs >= DHMIN ? 'passes' : 'fails'}.${DH < DHMIN || DHs < DHMIN ? ` ${DH >= DHMIN ? `Only the stator is overloaded: the low reaction (R = ${sigz(1 - (V1 + V2) / (2 * U), 2)}, from the large inlet swirl) puts the diffusion on the stator. Less inlet swirl, so a higher R, would move the load back to the rotor, but at this work the rotor would then be near or past its limit: a higher axial or blade speed, less work per stage, or another stage relieves both rows.` : 'This stage is asked to do too much work for one stage at this blade speed: a designer would add a stage and share the pressure ratio, or raise the blade speed so less turning is needed.'}` : ''} The rotor turns the flow ${(b1 - b2).toFixed(1)}°. In an exam, write each line like this chain, with units, and state each verdict in words.` };
  }
};

/* an answer right to 3 significant figures is right (the learner is told to give 3) */
const sf3 = v => v === 0 ? 0 : 0.5 * 10 ** (Math.floor(Math.log10(Math.abs(v))) - 2);
/* every generator: a wrong method that lands on the right answer would be marked right, in the final box or in any marked box: draw again (same form, new numbers) */
const stepTolOf = s => s.tol ? s.tol : s.tol4 ? 6e-4 : s.unit === '°' ? 0.2 : Math.max(Math.abs(s.v) * 0.01, 1e-9);
const clash = p => {
  const near = (t, v, tol) => Math.abs(t - v) <= 1.2 * tol && Math.abs(t - v) > 1e-9 * Math.abs(v);
  if (p.ans !== undefined && p.traps && p.traps.some(([t]) => near(t, p.ans, 1.25 * Math.max(p.tol, sf3(p.ans))) || near(+t.toPrecision(3), p.ans, p.tol))) return true;
  const twins = (traps, v) => traps.some(([a, ma], i) => traps.some(([b, mb], j) => j > i && ma !== mb && Math.abs(a - b) < 2 * sf3(v) && Math.abs(a - v) > sf3(v)));   // which mistake was it? both read the same
  if (p.multi && p.steps && p.steps.some(st => st.key && st.traps && twins(st.traps, st.v))) return true;
  return !!(p.multi && p.steps && p.steps.some(st => st.traps && st.traps.some(([t]) => near(t, st.v, stepTolOf(st)) || near(+t.toPrecision(3), st.v, stepTolOf(st)))));   // a slip typed to 3 figures, as the page asks, must not land inside either   // every step: a slip inside a step's tolerance would be marked right
};
Object.values(S).forEach(k => { const g = k.gen; k.gen = (r, o) => { let p, forms = 1; for (let n = 0; n < 150; n++) { LASTV = null; LASTN = 1; p = g(r, o); const v = LASTV; forms = LASTN; if (!clash(p)) { LASTV = v; break; } if (v) { const [key, i] = v.split(':'); (bags[key] || (bags[key] = [])).push(+i); } }
  p.variant = LASTV || 'one'; p.nForms = forms; p.kind = k.oneMethod ? 'one' : p.m ? 'm:' + p.m : p.variant;   /* kind: a different method, not only a different machine name */
  if (p.ans !== undefined) { p.tol = Math.max(p.tol, sf3(p.ans) * 1.001); if (p.traps) p.traps = p.traps.filter(([t]) => Math.abs(t - p.ans) > p.tol); } return p; }; });
window.JetSkills = S;
})();
