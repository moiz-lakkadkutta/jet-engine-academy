/* Jet Engine Academy · legacy v1 skills of unit f1 (f1.tip, f1.rpm, f1.units, f1.rel), split out of the old shared
   docs/lessons/player/skills.js (P1a). Ids and back links are kept, so stored progress (jet-lessons-practice) carries over.
   They stay here until the f1 re-cut. Loaded after the runtime, docs/lessons/player/skills-runtime.js.
   back: a unit address from the site root; the runtime resolves it through kit/lesson/paths.js. */
(function () {
'use strict';
const K = window.JetSkillsRT;
const { PI, sig, sigz, pick, span, deg, rel } = K;
const LB_PER_KG = 2.2046, N_PER_LBF = 4.4482;   // the factors as shown to the learner, so every worked line reproduces its result
const S = {};

S['f1.tip'] = {
  title: 'Tip speed from rpm', unit: 'f1', back: 'docs/lessons/foundations/f1-1/index.html',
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
  title: 'rpm for a target tip speed', unit: 'f1', back: 'docs/lessons/foundations/f1-1/index.html',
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
  title: 'Chain unit factors', unit: 'f1', back: 'docs/lessons/foundations/f1-2/index.html',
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
  title: 'Relative velocity and its angle', unit: 'f1', back: 'docs/lessons/foundations/f1-3/index.html',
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

K.add(S);
})();
