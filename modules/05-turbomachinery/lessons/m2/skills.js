/* Jet Engine Academy · unit m2 skills (plan v2 §3): flow coefficient φ, loading ψ and reaction R. Loaded after the runtime
   (kit/lesson/skills-runtime.js, which documents the problem format and the rules). Skill ids are frozen once merged.
   gen(r, o): o.first gives the first variant, used for the worked and guided items.
   Draws start from φ, ψ and R in the ranges real stages use, so every problem is a stage that could be built; the numbers
   shown are rounded first, and the answer is computed from the rounded numbers.
   Stations: 1 = rotor inlet, 2 = rotor exit, for both machines. Swirl is positive the way the blade moves. ψ is positive. */
(function () {
'use strict';
const K = window.JetSkillsRT;
const { PI, sig, sigz, pick, cycle, span, rel, deg } = K;
const RATIO = '(ratio, no unit)';   // the course's unit for a number without one (m1)
const S = {};
const pv = (key, a, o) => { const m = window.JetFun && window.JetFun.kind ? window.JetFun.kind(key, a) : -1, i = m >= 0 ? m : o && o.first ? 0 : -1; if (i < 0) return cycle(key, a); if (m >= 0) K.bags[key] = []; K.LASTV = key + ':' + i; K.LASTN = a.length; return a[i]; };   // JetFun.kind (kit/fun/short.js): the type a mission asks for; without missions the draw is as before
const rnd = (v, s = 1) => Math.round(v / s) * s, fix = (v, d) => +v.toFixed(d);
const at = x => deg(Math.atan(x));
/* the rpm that gives about the blade speed U at radius r, to the nearest `s` */
const rpmFor = (U, r, s = 10) => rnd(U * 60 / (2 * PI * r), s);

/* ---------- how every number problem is made (test/routes.mjs checks all of it on the generators' own output) ----------
   1. Drawn again while a named mistake lands on the right value, or so near it that it would be marked right, in the answer
      or in any step box; also while two different mistakes give the same number, so that the reply names the right one.
      The runtime skips a mistake that equals the answer exactly, so this is done here. The variant is chosen once, before
      the draws, so every variant still comes round.
   2. How many figures to keep stands in the line under every answer box (practice.js), so no question says it.
   3. A compressor whose rotor slows the flow below de Haller's limit is drawn again (problems that give the axial speed).
   4. The relation itself is printed only in the worked and the guided problem (`solo` is false). On the learner's own problem
      it is one of the hints. */
const half3 = v => v === 0 ? 0 : 0.5 * 10 ** (Math.floor(Math.log10(Math.abs(v))) - 2);   // half a unit in the third figure
const stepTol = s => s.tol ? s.tol : s.unit === '°' ? 0.2 : Math.max(Math.abs(s.v) * 0.01, 1e-9);   // the player's, for a step box
const HALLER = 0.72, slows = (b1, b2) => Math.cos(b1 * PI / 180) / Math.cos(b2 * PI / 180);   // a compressor rotor's speed out over speed in, as the blade sees it (the de Haller number)
const muddled = p => {
  if (p.slows < HALLER) return true;   // a rotor that slows the flow this much would stall: not a stage that could be built
  const hit = (traps, v, tol) => (traps || []).some(([t]) => Math.abs(t - v) <= tol || Math.abs(+t.toPrecision(3) - v) <= tol);
  const twins = traps => (traps || []).some(([a, m], i) => traps.some(([b, n], j) => j > i && m !== n && Math.abs(a - b) < 2 * half3(a)));
  const T = 1.5 * Math.max(p.tol, half3(p.ans) * 1.001);   // the runtime's own tolerance, and the margin it keeps
  return hit(p.traps, p.ans, T) || twins(p.traps) || p.steps.some((s, i) => hit(s.traps, s.v, i === p.steps.length - 1 ? T : 1.2 * stepTol(s)) || twins(s.traps));
};
const problems = (key, kinds, make) => (r, o) => { const k = pv(key, kinds, o); let p; for (let n = 0; n < 400; n++) { p = make(k, r, !!(o && (o.solo || o.review))); if (!muddled(p)) break; } return p; };

/* slips that several skills name: the tangent typed as the angle, and R typed in percent (soft: the right idea in another form) */
const tanT = t => [t, 'That is the tangent. The tan⁻¹ key turns it into the angle, in degrees.'];
const pctR = R => [100 * R, 'That is R in percent. Here R is a ratio: divide it by 100.', { soft: true }];
/* on your own the swirl out is given as a size, with its direction in words: the learner supplies the sign */
const swirlOut = (V2, solo) => solo && V2 < 0 ? ['swirl out, against the rotation', -V2, 'm/s'] : ['swirl out Vθ₂', V2, 'm/s'];
const NOW12 = ' Here 1 and 2 are just before and just after the rotor.';

const RPM = 'The shaft speed is in rev/min. Multiply it by 2π and divide by 60 to get ω in rad/s, then U = ωr.';

/* ---------- m2.phi: φ = Cx/U ---------- */
const PHI = {
  fan: r => ({ name: 'A fan', d: fix(span(r, 1.6, 3.0, 0.02), 2), U: span(r, 330, 430, 1), p: span(r, 0.36, 0.52, 0.01), g: 'air' }),
  comp: r => ({ name: 'A compressor stage', r: fix(span(r, 0.18, 0.36, 0.01), 2), U: span(r, 280, 380, 1), p: span(r, 0.4, 0.65, 0.01), g: 'air' }),
  lpt: r => ({ name: 'A low-pressure turbine stage', r: fix(span(r, 0.5, 0.9, 0.01), 2), U: span(r, 150, 230, 1), p: span(r, 0.8, 1.1, 0.01), g: 'gas' }),
  pump: r => ({ name: 'An axial water pump', d: fix(span(r, 0.4, 1.2, 0.02), 2), U: span(r, 12, 19, 0.1), p: span(r, 0.2, 0.34, 0.01), g: 'water' })
};
S['m2.phi'] = {
  title: 'Flow coefficient from speed and radius', unit: 'm2',
  gen: problems('m2.phi', ['fan', 'comp', 'lpt', 'pump', 'axFan', 'axLpt', 'axComp'], (k, r) => {
    const back = k.startsWith('ax');
    const q = PHI[back ? k.slice(2).toLowerCase() : k](r), rad = q.r || q.d / 2, N = rpmFor(q.U, rad), U = 2 * PI * rad * N / 60;
    const where = q.d ? `is ${sig(q.d)} m in diameter at the blade tips` : `has its blades at a mean radius of ${sig(q.r)} m`, size = q.d ? ['diameter D', q.d, 'm'] : ['mean radius r', q.r, 'm'];
    const uShow = q.d ? `π × ${sig(q.d)} m × ${sig(N)} rev/min ÷ 60 s/min` : `2π × ${sig(q.r)} m × ${sig(N)} rev/min ÷ 60 s/min`;
    const uTraps = [[U * 60, 'The shaft speed is per minute. Divide by 60 to get metres per second.'], q.d ? [2 * U, 'π × D is already the whole circle. A factor of 2 goes with the radius, not the diameter.'] : [U / 2, 'One turn is 2π × the radius. You used π × the radius.'], [rad * N / 60, 'You left out 2π: in one turn a blade travels the whole circle.'], [rad * N, RPM]];
    const uStep = { label: 'Blade speed U', show: uShow, v: U, unit: 'm/s', tol: rel(U, 0.012), traps: uTraps };
    const bad = [[q.d ? 2 * U : U / 2, q.d ? 'The blade speed used is twice too large: π × D is already the whole circle.' : 'The blade speed used is half the true one: one turn is 2π × the radius.'], [U * 60, 'The shaft speed is per minute: divide by 60 for the blade speed in m/s.'], [rad * N / 60, 'The blade speed is missing its 2π: one turn is the whole circle.'], [rad * N, RPM]];
    if (!back) {
      const Cx = q.U < 30 ? fix(q.p * U, 1) : rnd(q.p * U), phi = Cx / U;
      return { m: 'phi', ctx: `${q.name} ${where} and turns at ${sig(N)} rpm. The ${q.g} comes through at an axial speed of ${sig(Cx)} m/s. What is the flow coefficient φ?`,
        givens: [size, ['shaft speed N', N, 'rpm'], ['axial speed Cx', Cx, 'm/s']],
        steps: [uStep, { label: 'Flow coefficient φ = Cx/U', show: `${sig(Cx)} m/s ÷ ${sig(U)} m/s`, v: phi, unit: '', traps: [[U / Cx, 'Inverted: the axial speed goes on top.']] }],
        ask: 'φ', ans: phi, unit: RATIO, tol: rel(phi, 0.012),
        traps: [[U / Cx, 'Inverted: the axial speed goes on top, the blade speed below.'], ...bad.map(([u, t]) => [Cx / u, t])],
        hints: ['φ compares the axial speed with the blade speed.', `Find the blade speed first: ${q.d ? 'π × diameter' : '2π × radius'} × turns per second.`, 'Then divide the axial speed by the blade speed. The units cancel.'],
        sense: { fan: 'Fan tips lie near 0.3 to 0.6: the tip is much faster than the air coming in.', comp: 'Compressor stages lie near 0.3 to 0.7.', lpt: 'Low-pressure turbines lie near 0.7 to 1.2: the blades are slow, so the gas is about as fast.', pump: 'Axial pumps lie near 0.1 to 0.4.' }[k] };
    }
    const phi = fix(q.p, 2), Cx = phi * U;
    return { m: 'axial', ctx: `${q.name} ${where} and turns at ${sig(N)} rpm. It is designed for a flow coefficient of ${sig(phi)}. What axial speed must the ${q.g} have?`,
      givens: [size, ['shaft speed N', N, 'rpm'], ['flow coefficient φ', phi, '']],
      steps: [uStep, { label: 'Axial speed Cx = φU', show: `${sig(phi)} × ${sig(U)} m/s`, v: Cx, unit: 'm/s', traps: [[U / phi, 'φ = Cx/U, so multiply U by φ.']] }],
      ask: 'Axial speed Cx', ans: Cx, unit: 'm/s', tol: rel(Cx, 0.012),
      traps: [[U / phi, 'φ = Cx/U, so Cx is φ times U. You divided.'], [U, 'That is the blade speed. Multiply it by φ.'], ...bad.map(([u, t]) => [phi * u, t])],
      hints: ['Rearrange φ = Cx/U: the axial speed is φ times the blade speed.', `Find the blade speed first: ${q.d ? 'π × diameter' : '2π × radius'} × turns per second.`, 'Then multiply the blade speed by φ.'],
      sense: `The axial speed is ${sig(phi * 100, 3)} % of the blade speed.` };
  })
};

/* a slip that can come out negative: the value as the learner's calculator shows it, and the same without its sign */
const signed = (v, msg) => v < 0 ? [[v, msg], [-v, msg]] : [[v, msg]];

/* ---------- m2.psi: ψ = Δh₀/U², also the swirl change over U ---------- */
/* the slip that uses the temperature: cp × T as the work (cp as air’s usual value, or JetRef const.cp_hot) */
const HOT = 'That uses the gas temperature. Euler’s equation has no temperature in it: the work is already given, so divide it by U².', CPS = [1005, 1148];
const HOTS = 'That uses the temperature. Euler’s equation has no temperature in it: divide the change in swirl by U.';
S['m2.psi'] = {
  title: 'Loading from work and blade speed', unit: 'm2',
  gen: problems('m2.psi', ['fan', 'hpt', 'turbo', 'lpt', 'hpc', 'swComp', 'swTurb'], (k, r, solo) => {
    if (k === 'swComp' || k === 'swTurb') {
      const comp = k === 'swComp', U = comp ? span(r, 290, 390, 1) : span(r, 340, 470, 1), p0 = comp ? span(r, 0.28, 0.44, 0.01) : span(r, 1.45, 1.95, 0.01), R0 = comp ? span(r, 0.5, 0.68, 0.01) : span(r, 0.33, 0.5, 0.01);
      const V1 = rnd(U * (1 - R0 + (comp ? -1 : 1) * p0 / 2)), V2 = rnd(U * (1 - R0 + (comp ? 1 : -1) * p0 / 2)), d = comp ? V2 - V1 : V1 - V2, psi = d / U;
      const out = Math.abs(V2), T = comp ? span(r, 320, 620, 10) : span(r, 1500, 1750, 10);   // T: a number the learner does not need (the wrong guess of Watch step 2, asked again)
      return { m: 'swirl', tri: { kind: 'swirl', comp, U, V1, V2, size: solo }, ctx: comp ? `A compressor rotor moves at ${sig(U)} m/s at mid-span. The air is at ${sig(T)} K. It arrives with ${sig(V1)} m/s of swirl and leaves with ${sig(V2)} m/s, both the way the blade moves. What is the loading ψ?`
          : `A turbine rotor moves at ${sig(U)} m/s at mid-span. The gas is at ${sig(T)} K. It arrives with ${sig(V1)} m/s of swirl the way the blade moves. It leaves with ${sig(out)} m/s of swirl against the rotation.${solo ? '' : NOW12} What is the loading ψ?`,
        givens: [['blade speed U', U, 'm/s'], ['swirl in Vθ₁', V1, 'm/s'], swirlOut(V2, solo), [comp ? 'air temperature' : 'gas temperature', T, 'K']],
        steps: [{ label: 'Change in swirl', show: comp ? `${sig(V2)} m/s − ${sig(V1)} m/s` : `${sig(V1)} m/s − (−${sig(out)} m/s)`, v: d, unit: 'm/s', traps: [[comp ? V2 + V1 : V1 - out, comp ? 'Both swirls point the same way: subtract them.' : 'The swirl out points against the rotation, so it is negative. The change is the sum of the two sizes.']] },
          { label: 'Loading ψ = change in swirl ÷ U', show: `${sig(d)} m/s ÷ ${sig(U)} m/s`, v: psi, unit: '', traps: [[U / d, 'Inverted: the change in swirl goes on top.']] }],
        ask: 'ψ', ans: psi, unit: RATIO, tol: rel(psi, 0.01),
        traps: [[(comp ? V2 + V1 : V1 - out) / U, comp ? 'Both swirls point the same way: subtract them.' : 'The gas leaves against the rotation, so Vθ₂ is negative and the change is larger: add the two sizes.'], [(comp ? V2 : V1) / U, comp ? 'Take away the swirl the air already had, Vθ₁.' : 'Count the swirl out too: the change is Vθ₁ − Vθ₂.'], [d * U, 'That is the work per kilogram, in J/kg. The loading is that work divided by U².'], [d / (U * U), 'Euler’s work is U × the change in swirl, so only one U is left below.'], [U / d, 'Inverted: the change in swirl goes on top.'], ...CPS.map(c => [c * T / (U * U), HOTS])],
        hints: ['Euler: the work per kilogram is U × the change in swirl.', comp ? 'Both swirls point the way the blade moves, so subtract them.' : 'The swirl out is against the rotation: give it a minus sign.', 'Divide the change in swirl by the blade speed.'],
        sense: comp ? `Compressor stages lie near 0.2 to 0.5. A higher loading needs more turning than rising pressure allows. You did not need the ${sig(T)} K: Euler’s equation has no temperature in it.` : `Turbine stages lie near 1 to 2.5: falling pressure lets them turn the flow a long way. You did not need the ${sig(T)} K: Euler’s equation has no temperature in it.` };
    }
    const D = { fan: () => ({ rad: fix(span(r, 1.6, 3.0, 0.02), 2) / 2, dia: true, U: span(r, 330, 430, 1), p: span(r, 0.24, 0.34, 0.01), n: 1 }),
      hpt: () => ({ rad: fix(span(r, 0.3, 0.5, 0.01), 2), U: span(r, 400, 480, 1), p: span(r, 1.35, 1.9, 0.01), n: 1 }),
      turbo: () => ({ rad: span(r, 20, 40, 1) / 1000, mm: true, U: span(r, 330, 480, 1), p: span(r, 0.62, 0.82, 0.01), n: 1, step: 100 }),
      lpt: () => ({ rad: fix(span(r, 0.55, 0.9, 0.01), 2), U: span(r, 160, 240, 1), p: span(r, 1.7, 2.4, 0.01), n: pick(r, [5, 6, 7]) }),   // not 4: forgetting the stages would give the same number as half the blade speed
     
      hpc: () => ({ rad: fix(span(r, 0.24, 0.36, 0.01), 2), U: span(r, 330, 410, 1), p: span(r, 0.29, 0.42, 0.01), n: pick(r, [8, 9, 10, 11]) }) }[k]();
    const N = rpmFor(D.U, D.rad, D.step || 10), U = 2 * PI * D.rad * N / 60, tot = fix(D.p * U * U * D.n / 1000, D.n > 1 ? 0 : 1), one = tot / D.n, psi = one * 1000 / (U * U), multi = D.n > 1, T = k === 'hpt' ? span(r, 1500, 1750, 10) : 0;   // T: not needed, as above
    const size = D.dia ? ['tip diameter D', fix(2 * D.rad, 2), 'm'] : D.mm ? ['wheel radius r', D.rad * 1000, 'mm'] : ['mean radius r', D.rad, 'm'];
    const ctx = { fan: `A fan is ${sig(2 * D.rad)} m in diameter at the blade tips and turns at ${sig(N)} rpm. At the tip it puts ${sig(tot)} kJ into each kilogram of air. What is the loading ψ at the tip?`,
      hpt: `One stage of a high-pressure turbine has a mean radius of ${sig(D.rad)} m and turns at ${sig(N)} rpm. The gas reaches it at ${sig(T)} K. The stage takes ${sig(tot)} kJ out of each kilogram of gas. What is its loading ψ?`,
      turbo: `A car turbocharger’s compressor wheel has a radius of ${sig(D.rad * 1000)} mm at its rim and turns at ${sig(N)} rpm. It puts ${sig(tot)} kJ into each kilogram of air. What is the loading ψ, using the rim speed?`,
      lpt: `A low-pressure turbine has ${sig(D.n)} equal stages at a mean radius of ${sig(D.rad)} m. It turns at ${sig(N)} rpm and takes ${sig(tot)} kJ out of each kilogram of gas in all. What is the loading ψ of one stage?`,
      hpc: `A high-pressure compressor has ${sig(D.n)} equal stages at a mean radius of ${sig(D.rad)} m. It turns at ${sig(N)} rpm and puts ${sig(tot)} kJ into each kilogram of air in all. What is the loading ψ of one stage?` }[k];
    const J = one * 1000, uT = D.dia ? 2 : 0.5;
    return { m: multi ? 'stages' : 'work', ctx, givens: [size, ['shaft speed N', N, 'rpm'], [multi ? 'total work' : 'work Δh₀', tot, 'kJ/kg'], ...(multi ? [['stages', D.n, '']] : []), ...(T ? [['gas temperature', T, 'K']] : [])],
      steps: [{ label: 'Blade speed U', show: D.dia ? `π × ${sig(2 * D.rad)} m × ${sig(N)} rev/min ÷ 60 s/min` : `2π × ${sig(D.rad)} m × ${sig(N)} rev/min ÷ 60 s/min`, v: U, unit: 'm/s', tol: rel(U, 0.012), traps: [[U * 60, 'The shaft speed is per minute. Divide by 60.'], [uT * U, D.dia ? 'π × D is already the whole circle.' : 'One turn is 2π × the radius.'], ...(D.mm ? [[U * 1000, 'The radius is in millimetres. Divide by 1,000 for metres.']] : [])] },
        ...(multi ? [{ label: 'Work of one stage', show: `${sig(tot)} kJ/kg ÷ ${sig(D.n)}`, v: one, unit: 'kJ/kg' }] : []),
        { label: 'Loading ψ = Δh₀/U²', show: `${sig(J, 5)} J/kg ÷ (${sig(U)} m/s)²`, v: psi, unit: '', traps: [[one / (U * U), 'Use J/kg: multiply the kJ by 1,000.'], [J / U, 'Square the blade speed before you divide.']] }],
      ask: 'ψ', ans: psi, unit: RATIO, tol: rel(psi, 0.016),
      traps: [...(multi ? [[psi * D.n, 'That is the whole machine’s work. Divide it by the number of stages first.']] : []), [one / (U * U), 'Use J/kg, not kJ/kg: multiply by 1,000.'], [J / U, 'Square the blade speed before you divide.'], [psi * 2, 'That is twice the loading. This course divides by U², not by ½U².'], [psi / (uT * uT), D.dia ? 'The blade speed used is twice too large: π × D is already the whole circle.' : 'The blade speed used is half the true one: one turn is 2π × the radius.'], [1 / psi, 'Inverted: the work goes on top, U² below.'], [J / (D.rad * N) ** 2, RPM], ...(T ? [...CPS.map(c => [c * T / (U * U), HOT]), [T / (U * U), HOT]] : [])],
      hints: ['ψ is the work per kilogram of one stage, divided by the blade speed squared.', multi ? 'Share the work between the stages first, and find the blade speed from the radius and the rpm.' : `Find the blade speed first: ${D.dia ? 'π × diameter' : '2π × radius'} × turns per second.`, 'Turn kJ/kg into J/kg, then divide by U². J/kg is the same as m²/s², so the units cancel.'],
      sense: { fan: 'Fan tips lie near 0.2 to 0.4: the tip is fast, so its loading is low.', hpt: `High-pressure turbine stages lie near 1.2 to 2.2. You did not need the ${sig(T)} K: Euler’s equation has no temperature in it.`, turbo: 'Turbocharger wheels lie near 0.5 to 0.9: they push the air outwards, to a radius where the blade is faster, and that adds work.', lpt: 'Low-pressure turbine stages lie near 1.5 to 2.6: their blades are slow, so the loading is high.', hpc: 'Compressor stages lie near 0.2 to 0.5, so a compressor needs many of them.' }[k] };
  })
};

/* ---------- m2.react: R = 1 − (Vθ₁ + Vθ₂)/(2U) ---------- */
S['m2.react'] = {
  title: 'Reaction from the swirl in and out', unit: 'm2',
  gen: problems('m2.react', ['comp', 'turb', 'impulse', 'psiComp', 'psiTurb'], (k, r, solo) => {
    const rep = 'The stage repeats: the axial speed stays the same, and the flow leaves the whole stage with the velocity it had when it entered.';
    if (k === 'comp' || k === 'turb') {
      const comp = k === 'comp', U = comp ? span(r, 290, 390, 1) : span(r, 340, 470, 1), p0 = comp ? span(r, 0.28, 0.44, 0.01) : span(r, 1.5, 1.95, 0.01), R0 = comp ? span(r, 0.5, 0.7, 0.01) : span(r, 0.32, 0.5, 0.01);
      const V1 = rnd(U * (1 - R0 + (comp ? -1 : 1) * p0 / 2)), V2 = rnd(U * (1 - R0 + (comp ? 1 : -1) * p0 / 2)), sum = V1 + V2, R = 1 - sum / (2 * U), out = Math.abs(V2);
      return { m: 'swirl', tri: { kind: 'swirl', comp, U, V1, V2, size: solo }, ctx: comp ? `A compressor stage’s blades move at ${sig(U)} m/s. The air reaches the rotor with ${sig(V1)} m/s of swirl and leaves it with ${sig(V2)} m/s, both the way the blade moves. ${rep} What is the reaction R?`
          : `A turbine stage’s blades move at ${sig(U)} m/s. The gas reaches the rotor with ${sig(V1)} m/s of swirl the way the blade moves. It leaves with ${sig(out)} m/s of swirl against the rotation.${solo ? '' : NOW12} ${rep} What is the reaction R?`,
        givens: [['blade speed U', U, 'm/s'], ['swirl in Vθ₁', V1, 'm/s'], swirlOut(V2, solo)],
        steps: [{ label: 'Average swirl (Vθ₁ + Vθ₂)/2', show: comp ? `(${sig(V1)} + ${sig(V2)}) m/s ÷ 2` : `(${sig(V1)} − ${sig(out)}) m/s ÷ 2`, v: sum / 2, unit: 'm/s', traps: [[sum, 'That is the sum. The average is half of it.'], ...(comp ? [] : [[(V1 + out) / 2, 'The swirl out points against the rotation, so it is negative: subtract it.']])] },
          { label: 'Reaction R = 1 − average swirl ÷ U', show: `1 − ${sig(sum / 2)} m/s ÷ ${sig(U)} m/s`, v: R, unit: '', traps: [[sum / (2 * U), 'That is the share of the still vanes. Subtract it from 1.'], pctR(R)] }],
        ask: 'R', ans: R, unit: RATIO, tol: rel(R, 0.017),
        traps: [[sum / (2 * U), 'That is the share of the still vanes. The rotor’s share is 1 minus it.'], pctR(R), ...signed(1 - sum / U, 'Use the average swirl: divide the sum by 2U, not by U.'), ...signed(1 - (comp ? V2 - V1 : V1 + out) / (2 * U), comp ? 'Reaction uses the sum of the two swirls. The change in swirl gives the loading.' : 'The swirl out is against the rotation, so it takes away from the sum. The change in swirl gives the loading, not R.')],
        hints: ['R is 1 minus the average swirl, counted in blade speeds.', comp ? 'Both swirls point the way the blade moves, so both are positive.' : 'Swirl against the rotation is negative.', 'Add the two swirls with their signs, divide by 2U, and subtract the result from 1.'],
        sense: comp ? 'Compressor stages lie near 0.4 to 0.8: the rotor makes about half of the pressure rise or more.' : 'High-pressure turbine stages lie near 0.2 to 0.6: the nozzle vanes make about half of the enthalpy fall or more.' };
    }
    if (k === 'impulse') {
      const steam = r() < 0.5, U = steam ? span(r, 180, 300, 1) : span(r, 330, 430, 1), out = span(r, 10, 60, 1), V1 = 2 * U + out;
      return { m: 'impulse', tri: { kind: 'swirl', comp: false, U, V1: null, V2: -out, size: solo }, judge: { q: 'In which row does the static enthalpy fall?', choices: ['In the rotor only', 'In the nozzle vanes only', 'Half in each row'], ans: 1, hint: 'R is the rotor’s share of the change in static enthalpy. Here R is zero.' }, ctx: `An impulse wheel in ${steam ? 'a steam turbine' : 'a rocket’s turbopump'} has zero reaction. Its blades move at ${sig(U)} m/s. The ${steam ? 'steam' : 'gas'} leaves the wheel with ${sig(out)} m/s of swirl against the rotation. The axial speed stays the same. How much swirl must the nozzles give it?`,
        givens: [['blade speed U', U, 'm/s'], swirlOut(-out, solo), ['reaction R', 0, '']],
        steps: [{ label: 'Sum of the swirls when R = 0', show: `Vθ₁ + Vθ₂ = 2 × ${sig(U)} m/s`, v: 2 * U, unit: 'm/s', traps: [[U, 'With R = 0, the average swirl equals U, so the sum is 2U.']] },
          { label: 'Swirl in Vθ₁', show: `${sig(2 * U)} m/s − (−${sig(out)} m/s)`, v: V1, unit: 'm/s', traps: [[2 * U - out, 'The swirl out is negative. Taking a negative away adds it.']] }],
        ask: 'Swirl in Vθ₁', ans: V1, unit: 'm/s', tol: rel(V1, 0.004),
        traps: [[2 * U - out, 'The swirl out is against the rotation, so it is negative: Vθ₁ = 2U plus its size.'], [2 * U, 'That is the sum of the two swirls. The gas leaves with some swirl against the rotation, so Vθ₁ is larger.'], [U + out, 'With R = 0 the average swirl is U, so the sum of the two is 2U.'], [U, 'With R = 0 the average swirl is U. The swirl in is about twice that.']],
        hints: ['Put R = 0 into R = 1 − (Vθ₁ + Vθ₂)/(2U).', 'The fraction must be 1, so the two swirls add up to 2U.', 'Take Vθ₂ from 2U. Swirl against the rotation is negative, so its size is added.'],
        sense: 'An impulse wheel needs gas that swirls at a little more than twice the blade speed. Zero reaction is not quite equal pressure: losses still make the pressure fall a little through the wheel.' };
    }
    const comp = k === 'psiComp', psi = comp ? fix(span(r, 0.24, 0.46, 0.002), 3) : fix(span(r, 1.1, 1.74, 0.002), 3), R = 1 - psi / 2;
    const where = comp ? pick(r, ['A fan tip', 'The first stage of a compressor', 'A ventilation fan’s blade tip']) : pick(r, ['A high-pressure turbine stage', 'The last stage of a turbine', 'A turbine stage in a power station']);
    return { m: 'loading', judge: comp ? { q: 'What does this R mean for the pressure?', choices: ['Most of the pressure rise happens in the rotor', 'Most of the pressure rise happens in the still vanes', 'The pressure falls through the rotor'], ans: 0, hint: 'R is the rotor’s share of the rise in static enthalpy, and the pressure rises with it. Compare R with one half.' }
        : { q: 'What does this R mean for the pressure?', choices: ['The pressure rises through the rotor', 'Most of the pressure fall happens in the rotor', 'Most of the pressure fall happens in the nozzle vanes'], ans: 2, hint: 'R is the rotor’s share of the fall in static enthalpy, and the pressure falls with it. Compare R with one half.' }, ctx: comp ? `${where} has a loading of ${sig(psi)}. The air arrives without swirl. ${rep} What is the reaction R?` : `${where} has a loading of ${sig(psi)}. The gas leaves the rotor without swirl. ${rep} What is the reaction R?`,
      givens: [['loading ψ', psi, ''], [comp ? 'swirl in Vθ₁' : 'swirl out Vθ₂', 0, 'm/s']],
      steps: [{ label: comp ? 'Average swirl over U: ψ = Vθ₂/U, so it is ψ/2' : 'Average swirl over U: ψ = Vθ₁/U, so it is ψ/2', show: `${sig(psi)} ÷ 2`, v: psi / 2, unit: '' }, { label: 'Reaction R = 1 − ψ/2', show: `1 − ${sig(psi / 2)}`, v: R, unit: '', traps: [...signed(1 - psi, 'Halve the loading first: the average of ψ and 0 is ψ/2.'), pctR(R)] }],
      ask: 'R', ans: R, unit: RATIO, tol: rel(R, 0.006),
      traps: [[psi / 2, 'That is the share of the still vanes. The rotor has the rest: subtract it from 1.'], pctR(R), ...signed(1 - psi, 'Halve the loading first: one of the two swirls is zero, so their average is half.'), [1 + psi / 2, 'Subtract: more swirl means less reaction.']],
      hints: ['With no swirl on one side, the loading is the other swirl over U.', 'The average swirl over U is then half the loading.', 'Subtract half the loading from 1.'],
      sense: comp ? 'With no swirl in, fan and compressor stages lie near 0.7 to 0.9: the rotor makes most of the pressure rise.' : 'With no swirl out, turbine stages lie near 0.1 to 0.5: more loading, less reaction.' };
  })
};

/* ---------- m2.angles: the flow angles from φ, ψ and R ---------- */
/* a type of its own, so that mastery needs it once: the whole chain, from what a test bench gives to the rotor's turning. No relation is printed */
const chain = r => {
  const rad = fix(span(r, 0.2, 0.34, 0.01), 2), N = rpmFor(span(r, 300, 380, 1), rad), U = 2 * PI * rad * N / 60, Cx = rnd(span(r, 0.45, 0.62, 0.01) * U), dh = fix(span(r, 0.3, 0.42, 0.01) * U * U / 1000, 1);
  const phi = Cx / U, psi = dh * 1000 / (U * U), R = 1 - psi / 2, t1 = (R + psi / 2) / phi, t2 = (R - psi / 2) / phi, b1 = at(t1), b2 = at(t2), T = b1 - b2, a2 = at(psi / phi);
  return { m: 'chain', slows: slows(b1, b2), tri: { kind: 'angle', comp: true }, ctx: `The first stage of a compressor has its blades at a mean radius of ${sig(rad)} m and turns at ${sig(N)} rpm. It puts ${sig(dh)} kJ into each kilogram of air. The axial speed is ${sig(Cx)} m/s, and the air arrives without swirl. Treat it as a repeating stage. Through how many degrees does the rotor turn the flow, as the blade sees it?`,
    givens: [['mean radius r', rad, 'm'], ['shaft speed N', N, 'rpm'], ['work Δh₀', dh, 'kJ/kg'], ['axial speed Cx', Cx, 'm/s'], ['swirl in Vθ₁', 0, 'm/s']],
    steps: [{ label: 'Blade speed U', show: `2π × ${sig(rad)} m × ${sig(N)} rev/min ÷ 60 s/min`, v: U, unit: 'm/s', tol: rel(U, 0.012), traps: [[rad * N, RPM], [U * 60, 'The shaft speed is per minute. Divide by 60.']] },
      { label: 'Flow coefficient φ', show: `${sig(Cx)} m/s ÷ ${sig(U)} m/s`, v: phi, unit: '', tol: rel(phi, 0.015) }, { label: 'Loading ψ', show: `${sig(dh * 1000, 5)} J/kg ÷ (${sig(U)} m/s)²`, v: psi, unit: '', tol: rel(psi, 0.016), traps: [[psi / 1000, 'Use J/kg: multiply the kJ by 1,000.']] },
      { label: 'Reaction R = 1 − ψ/2', show: `1 − ${sig(psi)}/2`, v: R, unit: '', tol: rel(R, 0.01), traps: [[1 - psi, 'With no swirl in, the average swirl is half the loading.'], pctR(R)] },
      { label: 'Inlet angle β₁', show: `tan⁻¹((${sig(R)} + ${sig(psi)}/2)/${sig(phi)})`, v: b1, unit: '°', tol: 0.5, traps: [tanT(t1)] }, { label: 'Exit angle β₂', show: `tan⁻¹((${sig(R)} − ${sig(psi)}/2)/${sig(phi)})`, v: b2, unit: '°', tol: 0.5, traps: [tanT(t2)] }, { label: 'Turning', show: `${sigz(b1, 4)}° − ${sigz(b2, 4)}°`, v: T, unit: '°' }],
    ask: 'Turning', ans: T, unit: '°', tol: 0.4,
    traps: [[b1 + b2, 'Both angles are on the same side of the axis: subtract them.'], [T * PI / 180, 'That is the angle in radians. Set the calculator to degrees.'], [b1, 'That is the inlet angle β₁. The turning needs the exit angle too.'], [b2, 'That is the exit angle β₂. The turning needs the inlet angle too.'], [a2, 'That is the angle the still vanes meet. The question asks what the moving blade sees.'], [at((1 - psi / 2) / phi) - at((1 - 3 * psi / 2) / phi), 'With no swirl in, the average swirl is half the loading: R = 1 − ψ/2.'], [b1 - at((R - psi) / phi), 'Use half the loading, ψ/2, on each side of R.']],
    hints: ['Find the three numbers first: φ and ψ need the blade speed, in m/s.', 'The air arrives without swirl, so R = 1 − ψ/2.', 'tan β₁ = (R + ψ/2)/φ and tan β₂ = (R − ψ/2)/φ. The turning is β₁ − β₂.'],
    sense: `φ is ${sig(phi, 3)}, ψ is ${sig(psi, 3)} and R is ${sig(R, 3)}. Compressor rotors turn the flow by about 5 to 35°.` };
};
/* the other way round: from the two rotor angles to the loading or the reaction */
const back = r => {
  const comp = r() < 0.5, wantR = r() < 0.5, U = comp ? span(r, 290, 390, 1) : span(r, 340, 470, 1), Cx = rnd(U * span(r, 0.42, 0.66, 0.01)), phi = Cx / U;
  const p0 = comp ? span(r, 0.3, 0.46, 0.01) : span(r, 1.4, 1.95, 0.01), R0 = comp ? span(r, 0.5, 0.75, 0.01) : span(r, 0.3, 0.5, 0.01);
  const b1 = fix(at((comp ? R0 + p0 / 2 : p0 / 2 - R0) / phi), 1), b2 = fix(at((comp ? R0 - p0 / 2 : p0 / 2 + R0) / phi), 1), t1 = Math.tan(b1 * PI / 180), t2 = Math.tan(b2 * PI / 180);
  const psi = phi * (comp ? t1 - t2 : t1 + t2), R = phi * (comp ? t1 + t2 : t2 - t1) / 2, v = wantR ? R : psi, other = wantR ? psi : R, tan = (n, b, t) => ({ label: `Tangent of β${n}`, show: `tan(${sigz(b, 3)}°)`, v: t, unit: '', tol: rel(t, 0.012) });
  const plus = comp === wantR;   // the wanted number comes from the sum of the two tangents
  return { m: 'back', slows: comp ? slows(b1, b2) : 1, tri: { kind: 'angle', comp }, ctx: `The rotor of a repeating ${comp ? 'compressor' : 'turbine'} stage moves at ${sig(U)} m/s, with an axial speed of ${sig(Cx)} m/s. As the blade sees it, the flow arrives at ${sigz(b1, 3)}° from the axis and leaves at ${sigz(b2, 3)}°, on ${comp ? 'the same side' : 'the opposite side'}. What is the ${wantR ? 'reaction R' : 'loading ψ'}?`,
    givens: [['blade speed U', U, 'm/s'], ['axial speed Cx', Cx, 'm/s'], ['inlet angle β₁', b1, '°'], ['exit angle β₂', b2, '°']],
    steps: [{ label: 'Flow coefficient φ', show: `${sig(Cx)} m/s ÷ ${sig(U)} m/s`, v: phi, unit: '', traps: [[1 / phi, 'Inverted: the axial speed goes on top.']] }, tan('₁', b1, t1), tan('₂', b2, t2),
      { label: wantR ? 'Reaction R' : 'Loading ψ', show: wantR ? `${sig(phi)} × (${comp ? `${sig(t1)} + ${sig(t2)}` : `${sig(t2)} − ${sig(t1)}`}) ÷ 2` : `${sig(phi)} × (${sig(t1)} ${comp ? '−' : '+'} ${sig(t2)})`, v, unit: '' }],
    ask: wantR ? 'R' : 'ψ', ans: v, unit: RATIO, tol: rel(v, plus ? 0.015 : 0.03),
    traps: [[wantR ? other / 2 : 2 * other, plus ? (comp ? 'Add the two tangents here: φ × their sum is 2R.' : 'The flow crosses the axis, so the two swirls add up: add the two tangents.') : comp ? 'Both angles are on the same side of the axis: subtract the two tangents.' : 'Subtract here: the inlet has ψ/2 − R and the exit ψ/2 + R, so the difference leaves 2R.'], ...(wantR ? [pctR(v)] : []), [other, wantR ? 'That is the loading ψ. The other combination of the two tangents gives R.' : 'That is the reaction R. The other combination of the two tangents gives ψ.'], [wantR ? 2 * v : v / 2, wantR ? 'That is 2R: halve it.' : 'The two halves of ψ add up to a whole ψ: do not halve it.'], [v / phi, 'Multiply by φ: each tangent is a swirl divided by φ.'], ...signed(phi * (wantR ? (comp ? b1 + b2 : b2 - b1) / 2 : comp ? b1 - b2 : b1 + b2), 'Take the tangent of each angle first.')],
    hints: ['Find φ first. Then φ × tan β is the swirl the blade sees, counted in blade speeds.', comp ? 'In a compressor rotor that swirl is R + ψ/2 at the inlet and R − ψ/2 at the exit.' : 'In a turbine rotor that swirl is ψ/2 − R at the inlet and ψ/2 + R at the exit.', plus ? `Add the two: that leaves ${wantR ? '2R' : 'ψ'}.` : `Subtract the two: that leaves ${wantR ? '2R' : 'ψ'}.`],
    sense: comp ? 'Compressor stages lie near 0.2 to 0.5 in ψ and 0.4 to 0.8 in R.' : 'Turbine stages lie near 1 to 2.5 in ψ and 0.2 to 0.6 in R.' };
};
S['m2.angles'] = {
  title: 'Flow angles from φ, ψ and R', unit: 'm2',
  gen: problems('m2.angles', ['comp', 'turb', 'vaneTurb', 'vaneComp', 'back', 'chain'], (k, r, solo) => {
    if (k === 'back') return back(r);
    if (k === 'chain') return chain(r);
    const comp = /omp/.test(k);
    const phi = fix(span(r, 0.42, 0.68, 0.01), 2), psi = fix(comp ? span(r, 0.28, 0.44, 0.01) : span(r, 1.4, 1.95, 0.01), 2), R = fix(comp ? span(r, 0.5, 0.78, 0.01) : span(r, 0.3, 0.5, 0.01), 2);
    const giv = [['flow coefficient φ', phi, ''], ['loading ψ', psi, ''], ['reaction R', R, '']], st = `flow coefficient ${sig(phi)}, loading ${sig(psi)} and reaction ${sig(R)}`;
    const pl = R + psi / 2, mi = Math.abs(R - psi / 2);
    const radT = a => [a * PI / 180, 'That is the angle in radians. Set the calculator to degrees.'];
    if (k === 'comp' || k === 'turb') {
      const t1 = (comp ? pl : mi) / phi, t2 = (comp ? mi : pl) / phi, b1 = at(t1), b2 = at(t2), T = comp ? b1 - b2 : b1 + b2;
      return { m: comp ? 'comp' : 'turb', slows: comp ? slows(b1, b2) : 1, tri: { kind: 'angle', comp }, ctx: comp ? `A repeating compressor stage has ${st}.${solo ? '' : ' For its rotor, tan β₁ = (R + ψ/2)/φ and tan β₂ = (R − ψ/2)/φ, both on the same side of the axis.'} Through how many degrees does the rotor turn the flow?`
          : `A repeating turbine stage has ${st}.${solo ? '' : ' For its rotor, tan β₁ = (ψ/2 − R)/φ and tan β₂ = (ψ/2 + R)/φ, on opposite sides of the axis.'} Through how many degrees does the rotor turn the flow?`,
        givens: giv,
        steps: [{ label: 'Inlet angle β₁', show: comp ? `tan⁻¹((${sig(R)} + ${sig(psi)}/2)/${sig(phi)})` : `tan⁻¹((${sig(psi)}/2 − ${sig(R)})/${sig(phi)})`, v: b1, unit: '°', tol: 0.4, traps: [radT(b1), tanT(t1), [90 - b1, 'Angles are from the axial direction: the axial part, φ, goes below.']] },
          { label: 'Exit angle β₂', show: comp ? `tan⁻¹((${sig(R)} − ${sig(psi)}/2)/${sig(phi)})` : `tan⁻¹((${sig(psi)}/2 + ${sig(R)})/${sig(phi)})`, v: b2, unit: '°', tol: 0.4, traps: [radT(b2), tanT(t2), [90 - b2, 'Angles are from the axial direction: the axial part, φ, goes below.']] },
          { label: 'Turning', show: `${sigz(b1, 4)}° ${comp ? '−' : '+'} ${sigz(b2, 4)}°`, v: T, unit: '°' }],
        ask: 'Turning', ans: T, unit: '°', tol: T >= 100 ? 1 : comp ? 0.3 : 0.5,   // 3 figures are whole degrees from 100° up
        traps: [...signed(comp ? b1 + b2 : b1 - b2, comp ? 'Both angles are on the same side of the axis: subtract them.' : 'The flow crosses the axis: add the two angles.'), radT(T), [b1, 'That is the inlet angle β₁. The turning needs the exit angle too.'], [b2, 'That is the exit angle β₂. The turning needs the inlet angle too.'], [comp ? at((R + psi) / phi) - at(Math.max(R - psi, 0) / phi) : at((psi - R) / phi) + at((psi + R) / phi), 'Use half the loading, ψ/2, in both formulas.'], [at(comp ? (pl - mi) / phi : (pl + mi) / phi), 'Find each angle first. You cannot combine the tangents and then take one angle.']],
        hints: ['Find the two flow angles first, each from its tangent.', comp ? 'tan β₁ = (R + ψ/2)/φ and tan β₂ = (R − ψ/2)/φ. Take each inverse tangent in degrees.' : 'tan β₁ = (ψ/2 − R)/φ and tan β₂ = (ψ/2 + R)/φ. Take each inverse tangent in degrees.', comp ? 'Both angles are on the same side of the axis, so the turning is β₁ − β₂.' : 'The angles are on opposite sides of the axis, so the turning is β₁ + β₂.'],
        sense: comp ? 'Compressor rotors turn the flow by about 5 to 35°: the blades are gently curved.' : 'Turbine rotors turn the flow by about 75 to 130°: the blades are strongly curved.' };
    }
    const t = (1 - R + psi / 2) / phi, a = at(t);
    return { m: 'vane', slows: comp ? slows(at(pl / phi), at(mi / phi)) : 1, tri: { kind: 'angle', comp, vane: true }, ctx: comp ? `A repeating compressor stage has ${st}.${solo ? '' : ' The swirl after the rotor, over U, is 1 − R + ψ/2.'} At what angle from the axis does the air reach the still vanes?` : `A repeating turbine stage has ${st}.${solo ? '' : ' The swirl after the nozzle vanes, over U, is 1 − R + ψ/2.'} At what angle from the axis must the vanes send the gas to the rotor?`,
      givens: giv,
      steps: [{ label: 'Swirl over U', show: `1 − ${sig(R)} + ${sig(psi)}/2`, v: 1 - R + psi / 2, unit: '', traps: [[1 - R + psi, 'Use half the loading, ψ/2.'], ...signed(1 - R - psi / 2, 'Add ψ/2: this is the station with more swirl.')] }, { label: 'Tangent of the angle', show: `${sig(1 - R + psi / 2)} ÷ ${sig(phi)}`, v: t, unit: '', tol: rel(t, 0.015) }, { label: comp ? 'Angle α₂' : 'Angle α₁', show: `tan⁻¹(${sig(t)})`, v: a, unit: '°', traps: [radT(a), tanT(t)] }],
      ask: comp ? 'α₂' : 'α₁', ans: a, unit: '°', tol: 0.35,
      traps: [radT(a), tanT(t), [90 - a, 'Angles are from the axial direction: swirl on top, φ below.'], [at((1 - R) / phi), 'That uses the average swirl alone. On this side of the rotor the swirl is higher, by half the loading.'], [at((1 - R + psi) / phi), 'Use half the loading, ψ/2.'], ...signed(at((1 - R - psi / 2) / phi), 'That is the other side of the rotor. Here the swirl is higher: add ψ/2.'), ...[pl, mi].map(x => [at(x / phi), 'That is an angle the moving blade sees. The vanes stand still, so start from the swirl itself: its average is 1 − R.'])],
      hints: ['An angle from the axis has the swirl on top of its tangent and the axial speed below.', 'Both are counted in blade speeds: the axial one is φ, and the average swirl is 1 − R. The larger swirl is ψ/2 above the average.', 'Divide 1 − R + ψ/2 by φ, then take the inverse tangent, in degrees.'],
      sense: comp ? 'Air reaches compressor vanes at about 25 to 60° from the axis.' : 'Turbine nozzle vanes send the gas out at about 60 to 78°: very steeply, to give it a lot of swirl.' };
  })
};

/* ---------- m2.size: from a target loading back to stages, speed and radius ---------- */
S['m2.size'] = {
  title: 'Blade speed or stage count for a target loading', unit: 'm2',
  gen: problems('m2.size', ['lptN', 'hpcN', 'hptU', 'hptR', 'hpcU'], (k, r) => {
    if (k === 'lptN' || k === 'hpcN') {
      const lpt = k === 'lptN', name = lpt ? 'low-pressure turbine' : 'high-pressure compressor';
      const U = lpt ? span(r, 170, 240, 1) : span(r, 340, 420, 1), psi = fix(lpt ? span(r, 1.8, 2.4, 0.05) : span(r, 0.3, 0.42, 0.01), 2), one = psi * U * U / 1000;
      const n = lpt ? pick(r, [3, 4, 5, 6]) : pick(r, [7, 8, 9, 10]), tot = rnd(one * (n + span(r, 0.25, 0.75, 0.05))), x = tot / one, ans = Math.ceil(x);
      return { m: 'stages', ctx: `A ${name} must ${lpt ? `take ${sig(tot)} kJ out of each kilogram of gas` : `put ${sig(tot)} kJ into each kilogram of air`}. Its blades move at ${sig(U)} m/s at the mean radius. No stage may have a loading above ${sig(psi)}. What is the smallest number of stages it can have?`,
        givens: [['total work', tot, 'kJ/kg'], ['blade speed U', U, 'm/s'], ['highest loading ψ', psi, '']],
        steps: [{ label: 'Most work one stage may do, ψU²', show: `${sig(psi)} × (${sig(U)} m/s)² ÷ 1,000 J/kJ`, v: one, unit: 'kJ/kg', tol: rel(one, 0.015), traps: [[one * 1000, 'That is in J/kg. Divide by 1,000 for kJ/kg.'], [psi * U / 1000, 'Square the blade speed.'], [psi * U, 'Square the blade speed, then divide by 1,000.']] },
          { label: 'Stages before rounding', show: `${sig(tot)} kJ/kg ÷ ${sig(one)} kJ/kg`, v: x, unit: 'stages', tol: rel(x, 0.015), traps: [[1 / x, 'Inverted: total work on top.']] }, { label: 'Whole stages', show: `round ${sig(x, 3)} up`, v: ans, unit: 'stages', tol: 0.01, traps: [[ans - 1, 'Round up: with fewer stages, each one would be loaded above the limit.']] }],
        ask: 'Fewest stages', ans, unit: 'stages', whole: true, tol: 0.01,
        traps: [[ans - 1, 'Round up: with one stage fewer, each would be loaded above the limit.'], [x, 'You cannot build part of a stage. Round up to a whole number.'], [ans + 1, 'That works, but one stage fewer also stays within the limit.']],
        hints: ['Find the most work one stage may do: rearrange ψ = Δh₀/U².', 'Divide the total work by the work of one stage, in the same units.', 'Round up to a whole stage: rounding down puts every stage above the limit.'],
        sense: lpt ? 'Low-pressure turbines have about 3 to 8 stages.' : 'High-pressure compressors have about 6 to 14 stages: each one may do only a little.' };
    }
    const comp = k === 'hpcU', dh = comp ? span(r, 34, 62, 0.5) : span(r, 220, 340, 1), psi = fix(comp ? span(r, 0.3, 0.42, 0.01) : span(r, 1.4, 1.9, 0.01), 2), U = Math.sqrt(dh * 1000 / psi);
    const uStep = { label: 'Blade speed U = √(Δh₀/ψ)', show: `√(${sig(dh * 1000, 6)} J/kg ÷ ${sig(psi)})`, v: U, unit: 'm/s', traps: [[U * U, 'That is U². Take the square root.'], [Math.sqrt(dh / psi), 'Use J/kg: multiply the kJ by 1,000.'], [Math.sqrt(dh * 1000 * psi), 'Divide by ψ, do not multiply.']] };
    const job = comp ? `One compressor stage must put ${sig(dh)} kJ into each kilogram of air` : `One high-pressure turbine stage must take ${sig(dh)} kJ out of each kilogram of gas`;
    if (k !== 'hptR') return { m: 'speed', ctx: `${job}, with a loading of ${sig(psi)}. What blade speed does it need?`, givens: [['work Δh₀', dh, 'kJ/kg'], ['loading ψ', psi, '']],
      steps: [{ label: 'U² = Δh₀/ψ', show: `${sig(dh * 1000, 6)} J/kg ÷ ${sig(psi)}`, v: U * U, unit: 'm²/s²', traps: [[dh / psi, 'Use J/kg: multiply the kJ by 1,000.']] }, { label: 'Blade speed U', show: `√(${sig(U * U, 6)} m²/s²)`, v: U, unit: 'm/s' }],
      ask: 'Blade speed U', ans: U, unit: 'm/s', tol: rel(U, 0.005),
      traps: [[U * U, 'That is U². Take the square root.'], [Math.sqrt(dh / psi), 'Use J/kg, not kJ/kg: multiply by 1,000.'], [Math.sqrt(dh * 1000 * psi), 'ψ = Δh₀/U², so U² = Δh₀/ψ: divide by ψ.'], [Math.sqrt(2 * dh * 1000 / psi), 'This course divides by U², not by ½U²: no factor of 2.']],
      hints: ['Rearrange ψ = Δh₀/U² to get U² on its own.', 'Turn the work into J/kg first, because J/kg is the same as m²/s².', 'Divide the work by the loading, then take the square root.'],
      sense: comp ? 'Compressor blades move at about 270 to 470 m/s.' : 'Turbine blades move at about 330 to 510 m/s. Disc stress sets the upper end.' };
    const N = rpmFor(U, span(r, 0.32, 0.48, 0.01), 100), rad = U * 60 / (2 * PI * N);
    return { m: 'radius', ctx: `${job}, with a loading of ${sig(psi)}. The shaft turns at ${sig(N)} rpm. At what mean radius must its blades sit?`, givens: [['work Δh₀', dh, 'kJ/kg'], ['loading ψ', psi, ''], ['shaft speed N', N, 'rpm']],
      steps: [uStep, { label: 'Angle turned each second ω', show: `2π × ${sig(N)} rev/min ÷ 60 s/min`, v: 2 * PI * N / 60, unit: 'rad/s', tol: rel(2 * PI * N / 60, 0.012), traps: [[N / 60, 'That is turns per second. Multiply by 2π.'], [2 * PI * N, 'The shaft speed is per minute. Divide by 60.']] }, { label: 'Mean radius r = U/ω', show: `${sig(U)} m/s ÷ ${sig(2 * PI * N / 60)} rad/s`, v: rad, unit: 'm' }],
      ask: 'Mean radius r', ans: rad, unit: 'm', tol: rel(rad, 0.012),
      traps: [[2 * rad, 'That is the mean diameter. The question asks for the radius.'], [2 * PI * rad, 'You divided by turns per second. One turn is 2π × the radius.'], [rad / 60, 'The shaft speed is per minute: divide it by 60.'], [U / N, 'The shaft speed is in rev/min. Multiply it by 2π and divide by 60 to get ω, then r = U/ω.'], [rad * Math.sqrt(1 / 1000), 'Use J/kg, not kJ/kg: multiply by 1,000.'], [rad * psi, 'ψ = Δh₀/U², so U² = Δh₀/ψ: divide by ψ.']],
      hints: ['Find the blade speed first: U² is the work over the loading.', 'Then use U = ωr, with ω in radians per second.', 'Take √(work in J/kg ÷ ψ), then divide it by 2π × rpm ÷ 60.'],
      sense: 'High-pressure turbines of large engines have a mean radius of about 0.3 to 0.55 m.' };
  })
};

/* ---------- m2.derive: Euler, loading, reaction, angles ---------- */
const v = { U: [200, 500], psi: [0.2, 2.2], phi: [0.3, 1.1], R: [0.1, 0.9], V1: [10, 120], V2: [130, 400], dh: [20000, 300000], Cx: [100, 260], w: [200, 1500], r: [0.2, 1.4], t1: [1.2, 2.4], t2: [0.2, 1.1] };
const vs = (...a) => Object.fromEntries(a.map(k => [k, v[k]]));
S['m2.derive'] = {
  title: 'Derive and rearrange the three numbers', unit: 'm2', kind: 'formula',
  gen(r, o) {
    return pv('m2.derive', [
      { m: 'solve', easy: true, ctx: 'The loading is ψ = Δh₀/U². Write the blade speed U that a stage needs, using Δh₀ and ψ.', ask: 'U =', expr: 'sqrt(dh/psi)', vars: vs('dh', 'psi'),
        traps: [['dh/psi', 'That is U². Take the square root.'], ['sqrt(dh)/psi', 'Brackets: the root covers the whole fraction, √(Δh₀/ψ).'], ['sqrt(dh*psi)', 'Divide by ψ, do not multiply.'], ['sqrt(psi/dh)', 'Inverted: the work goes on top.']], hints: ['Get U² on its own first.', 'Multiply both sides by U², then divide both sides by ψ.', 'Then take the square root of both sides.'],
        work: ['ψ = Δh₀/U²', 'Multiply by U² and divide by ψ: U² = Δh₀/ψ', 'Square root: U = √(Δh₀/ψ)'], show: 'U = √(Δh₀/ψ): four times the work needs twice the blade speed.' },
      { m: 'sub', ctx: 'A compressor stage has a loading ψ. The air arrives without swirl, so ψ = Vθ₂/U. The reaction is R = 1 − (Vθ₁ + Vθ₂)/(2U). Write R using only ψ.', ask: 'R =', expr: '1 - psi/2', vars: vs('psi'),
        traps: [['1 - psi', 'The 2 in 2U stays: the average of the two swirls is half.'], ['psi/2', 'That is the share of the still vanes. Subtract it from 1.'], ['1 + psi/2', 'Subtract: more swirl, less reaction.']], hints: ['Put Vθ₁ = 0 into the reaction.', 'What is left is Vθ₂ over 2U.', 'Vθ₂ over U is the loading. Put it in, and keep the 2.'],
        work: ['Vθ₁ = 0, so R = 1 − Vθ₂/(2U)', 'Vθ₂/U = ψ', 'R = 1 − ψ/2'], show: 'R = 1 − ψ/2. A turbine whose gas leaves without swirl gives the same line.' },
      { m: 'solve', ctx: 'The reaction is R = 1 − (Vθ₁ + Vθ₂)/(2U). Write the swirl Vθ₁ the vanes must give, using R, U and Vθ₂.', ask: 'Vθ₁ =', expr: '2*U*(1 - R) - V2', vars: { R: [0.1, 0.4], U: [300, 500], V2: [10, 120] },
        traps: [['2*U*(1 - R) + V2', 'Vθ₂ changes sides, so it changes sign.'], ['U*(1 - R) - V2', 'Keep the 2 from 2U.'], ['2*U*R - V2', 'It is 1 − R that multiplies 2U.'], ['2*U*(1 - R - V2)', 'Only 1 − R is multiplied by 2U. Vθ₂ stays outside the bracket.']], hints: ['Get the fraction on its own first: it equals 1 − R.', 'Multiply both sides by 2U.', 'You now have the sum of the two swirls. Take Vθ₂ away from it.'],
        work: ['R = 1 − (Vθ₁ + Vθ₂)/(2U)', 'So (Vθ₁ + Vθ₂)/(2U) = 1 − R', 'Vθ₁ + Vθ₂ = 2U(1 − R)', 'Vθ₁ = 2U(1 − R) − Vθ₂'], show: 'Vθ₁ = 2U(1 − R) − Vθ₂: less reaction needs more swirl from the vanes.' },
      { m: 'solve', easy: true, ctx: 'The loading is ψ = Δh₀/U². Write the work per kilogram Δh₀ of a stage, using ψ and U.', ask: 'Δh₀ =', expr: 'psi*U^2', vars: vs('psi', 'U'),
        traps: [['psi*U', 'U is squared in the definition.'], ['psi/U^2', 'Multiply by U², do not divide.'], ['psi*U^2/2', 'This course uses U², not ½U².']], hints: ['Δh₀ is divided by U². Undo that.', 'Multiply both sides by the same thing.', 'That thing is the blade speed squared.'],
        work: ['ψ = Δh₀/U²', 'Multiply both sides by U²:', 'Δh₀ = ψU²'], show: 'Δh₀ = ψU²' },
      { m: 'sub', ctx: 'A compressor stage has ψ = (Vθ₂ − Vθ₁)/U and R = 1 − (Vθ₁ + Vθ₂)/(2U). Write the swirl after the rotor, Vθ₂, using U, R and ψ.', ask: 'Vθ₂ =', expr: 'U*(1 - R + psi/2)', vars: { U: [250, 450], R: [0.4, 0.8], psi: [0.2, 0.5] },
        traps: [['U*(1 - R - psi/2)', 'That is Vθ₁, the lower swirl. Add ψ/2 for Vθ₂.'], ['U*(1 - R + psi)', 'Half the change lies on each side of the average: ψ/2.'], ['U*(R + psi/2)', 'The average swirl over U is 1 − R, not R.'], ['1 - R + psi/2', 'That is the swirl over U. Multiply by U.']], hints: ['R gives the average of the two swirls. ψ gives their difference.', 'The average swirl over U is 1 − R. The difference over U is ψ.', 'The higher swirl is the average plus half of the difference. Multiply by U at the end.'],
        work: ['Sum: (Vθ₁ + Vθ₂)/(2U) = 1 − R', 'Difference: (Vθ₂ − Vθ₁)/(2U) = ψ/2', 'Add them: Vθ₂/U = 1 − R + ψ/2', 'Vθ₂ = U(1 − R + ψ/2)'], show: 'Vθ₂ = U(1 − R + ψ/2)' },
      { m: 'solve', ctx: 'The flow coefficient is φ = Cx/U, and the blade speed is U = ωr. Write the radius r that gives a chosen φ, using Cx, ω and φ.', ask: 'r =', expr: 'Cx/(w*phi)', vars: vs('Cx', 'w', 'phi'),
        traps: [['Cx*phi/w', 'φ goes below the line: U = Cx/φ.'], ['Cx/w', 'That is φ × r. Divide by φ too.'], ['w*phi/Cx', 'Inverted.'], ['Cx*w/phi', 'Divide by ω: r = U/ω.']], hints: ['Put U = ωr into the flow coefficient.', 'r is now below the line. Multiply both sides by r.', 'Then divide both sides by φ.'],
        work: ['φ = Cx/(ωr)', 'Multiply by r: φr = Cx/ω', 'Divide by φ: r = Cx/(ωφ)'], show: 'r = Cx/(ωφ)' },
      { m: 'sub', ctx: 'In a compressor rotor, the swirl the blade sees at the inlet is U − Vθ₁, and tan β₁ = (U − Vθ₁)/Cx. Use Vθ₁ = U(1 − R − ψ/2) and φ = Cx/U. Write tan β₁ using R, ψ and φ.', ask: 'tan β₁ =', expr: '(R + psi/2)/phi', vars: { R: [0.4, 0.8], psi: [0.2, 0.5], phi: [0.4, 0.7] },
        traps: [['(R - psi/2)/phi', 'Two minus signs make a plus: U − U(1 − R − ψ/2).'], ['(1 - R - psi/2)/phi', 'That is tan α₁, the angle the still vanes see. The moving blade sees U − Vθ₁.'], ['R + psi/2/phi', 'Brackets: the whole sum is divided by φ.'], ['(R + psi)/phi', 'Keep the half: ψ/2.']], hints: ['Put Vθ₁ into U − Vθ₁ and open the bracket.', 'The two U’s without R or ψ cancel. Watch the signs.', 'Divide the top and the bottom by U. Cx over U is φ.'],
        work: ['U − Vθ₁ = U − U(1 − R − ψ/2)', '= U(R + ψ/2)', 'Divide by Cx = φU:', 'tan β₁ = (R + ψ/2)/φ'], show: 'tan β₁ = (R + ψ/2)/φ' },
      { m: 'solve', ctx: 'A turbine must take the work Δh₀ out of each kilogram in all. Every stage has the loading ψ and the blade speed U. Write the number of stages n, before rounding.', ask: 'n =', expr: 'dh/(psi*U^2)', vars: vs('dh', 'psi', 'U'),
        traps: [['psi*U^2/dh', 'Inverted: the total work goes on top.'], ['dh/(psi*U)', 'One stage does ψU²: square the blade speed.'], ['dh*psi/U^2', 'ψ goes below: a higher loading needs fewer stages.']], hints: ['Find the work of one stage first, from the loading.', 'n stages do n times that work, and that must equal the total.', 'Divide the total work by the work of one stage.'],
        work: ['One stage: ψU²', 'n stages: nψU² = Δh₀', 'n = Δh₀/(ψU²)'], show: 'n = Δh₀/(ψU²), then round up.' },
      { m: 'sub', ctx: 'In a compressor rotor, tan β₁ = (R + ψ/2)/φ and tan β₂ = (R − ψ/2)/φ. Write the loading ψ using φ and the two tangents.', ask: 'ψ =', expr: 'phi*(t1 - t2)', vars: vs('phi', 't1', 't2'),
        traps: [['phi*(t1 + t2)', 'The sum gives 2R/φ. The difference gives the loading.'], ['(t1 - t2)/phi', 'Multiply by φ to clear it from below the line.'], ['phi*(t1 - t2)/2', 'The two halves of ψ add up to a whole ψ.'], ['phi*(t2 - t1)', 'Order: β₁ is the larger angle.']], hints: ['Which combination of the two lines makes R cancel?', 'Subtract the second line from the first. Half of ψ and half of ψ make one ψ.', 'You now have ψ over φ. Multiply both sides by φ.'],
        work: ['tan β₁ − tan β₂ = (R + ψ/2 − R + ψ/2)/φ', '= ψ/φ', 'ψ = φ(tan β₁ − tan β₂)'], show: 'ψ = φ(tan β₁ − tan β₂): more turning, more loading.' },
      { m: 'sub', ctx: 'In a compressor rotor, tan β₁ = (R + ψ/2)/φ and tan β₂ = (R − ψ/2)/φ. Write the reaction R using φ and the two tangents.', ask: 'R =', expr: 'phi*(t1 + t2)/2', vars: vs('phi', 't1', 't2'),
        traps: [['phi*(t1 - t2)/2', 'The difference gives the loading. Add the lines to keep R.'], ['phi*(t1 + t2)', 'Adding gives 2R/φ: halve it.'], ['(t1 + t2)/(2*phi)', 'Multiply by φ to clear it from below the line.']], hints: ['Which combination of the two lines makes ψ cancel?', 'Add the two lines. R appears twice.', 'Multiply by φ, then halve.'],
        work: ['tan β₁ + tan β₂ = (R + ψ/2 + R − ψ/2)/φ', '= 2R/φ', 'R = φ(tan β₁ + tan β₂)/2'], show: 'R = φ(tan β₁ + tan β₂)/2' },
      { m: 'sub', ctx: 'Air reaches a compressor rotor without swirl. It leaves at the angle β₂ from the axis, as the blade sees it. The axial speed is Cx and the blade speed is U. Start from Euler’s equation, Δh₀ = U × Vθ₂. Write the loading ψ using φ and tan β₂.', ask: 'ψ =', expr: '1 - phi*t2', vars: vs('phi', 't2'),
        traps: [['phi*t2', 'That is the swirl the blade still sees, over U. The air’s own swirl is the rest: subtract it from 1.'], ['1 + phi*t2', 'The blade moves faster than the air swirls: subtract.'], ['1 - t2/phi', 'tan β₂ = (U − Vθ₂)/Cx. Multiply it by Cx, and Cx/U is φ.'], ['1 - t2', 'Count the axial speed too: the swirl the blade sees is Cx × tan β₂.']], hints: ['Divide Euler’s equation by U²: ψ is Vθ₂ over U.', 'Draw the exit triangle. The blade sees U − Vθ₂ of swirl, and tan β₂ = (U − Vθ₂)/Cx.', 'So Vθ₂ = U − Cx × tan β₂. Divide by U.'],
        work: ['Δh₀ = U × Vθ₂, so ψ = Δh₀/U² = Vθ₂/U', 'Exit triangle: tan β₂ = (U − Vθ₂)/Cx', 'Vθ₂ = U − Cx tan β₂', 'Divide by U: ψ = 1 − φ tan β₂'], show: 'ψ = 1 − φ tan β₂: with more axial flow, the same blade does less work.' },
      { m: 'sub', ctx: 'In a compressor’s repeating stage, the static enthalpy rises by U(Vθ₂ − Vθ₁) in all: the whole work. In the rotor it rises by U(Vθ₂ − Vθ₁) − (Vθ₂² − Vθ₁²)/2, because part of the work makes the air faster. The reaction is the rotor’s rise divided by the whole rise. Write R using Vθ₁, Vθ₂ and U.', ask: 'R =', expr: '1 - (V1 + V2)/(2*U)', vars: { V1: [10, 120], V2: [130, 400], U: [250, 500] },
        traps: [['(V1 + V2)/(2*U)', 'That is the part that changes the speed. The rotor’s share is 1 minus it.'], ['1 - (V2 - V1)/(2*U)', 'Vθ₂² − Vθ₁² is (Vθ₂ − Vθ₁)(Vθ₂ + Vθ₁): after dividing, the sum is left.'], ['1 - (V1 + V2)/U', 'Keep the half of the speed’s part: 2U goes below.'], ['1 + (V1 + V2)/(2*U)', 'Subtract: the air’s speed takes a part of the work.']], hints: ['Divide each of the two parts by U(Vθ₂ − Vθ₁).', 'A difference of two squares splits: Vθ₂² − Vθ₁² = (Vθ₂ − Vθ₁)(Vθ₂ + Vθ₁).', 'The change in swirl cancels. The first part becomes 1.'],
        work: ['R = [U(Vθ₂ − Vθ₁) − (Vθ₂² − Vθ₁²)/2] ÷ [U(Vθ₂ − Vθ₁)]', 'Vθ₂² − Vθ₁² = (Vθ₂ − Vθ₁)(Vθ₂ + Vθ₁)', 'The change in swirl cancels:', 'R = 1 − (Vθ₁ + Vθ₂)/(2U)'], show: 'R = 1 − (Vθ₁ + Vθ₂)/(2U): the more the flow swirls, the smaller the rotor’s share.' },
      { m: 'solve', ctx: 'A turbine stage takes the swirl from Vθ₁ to Vθ₂, and its loading is ψ = (Vθ₁ − Vθ₂)/U. Write the swirl that leaves, Vθ₂, using Vθ₁, ψ and U.', ask: 'Vθ₂ =', expr: 'V1 - psi*U', vars: { V1: [400, 900], psi: [0.8, 2.2], U: [300, 500] },
        traps: [['psi*U - V1', 'Order: the swirl falls in a turbine, so take ψU away from Vθ₁.'], ['V1 + psi*U', 'A turbine takes swirl out of the gas: subtract.'], ['V1 - psi/U', 'Multiply both sides by U first: the change in swirl is ψ × U.'], ['V1 - psi', 'ψ is counted in blade speeds: multiply it by U.']], hints: ['Multiply both sides by U to get the change in swirl.', 'The change is the swirl in minus the swirl out.', 'Move the swirl out to one side on its own, and watch its sign.'],
        work: ['ψ = (Vθ₁ − Vθ₂)/U', 'Multiply by U: ψU = Vθ₁ − Vθ₂', 'Vθ₂ = Vθ₁ − ψU'], show: 'Vθ₂ = Vθ₁ − ψU. A negative value means the gas leaves against the rotation.' }
    ], o);
  }
};

/* ---------- Exam depth (optional, not counted for mastery) ----------
   Soderberg's correlation for the loss of a turbine blade row, from the problem sheet linked in Exam depth (UC3M, Problema 3.2): ζ = 0.04 + 0.06(ε/100)², ε the turning
   in degrees; ζ is a share of the kinetic energy that leaves the row. Blade aspect ratio and Reynolds number at their
   standard values. The small change in temperature between the rows is ignored, and each problem says so. */
const zeta = e => 0.04 + 0.06 * (e / 100) ** 2, CPH = K.LP.ref('const.cp_hot'), GH = K.LP.ref('const.gamma_hot'), pct = v => sigz(v, 3);
/* one repeating turbine stage from its work (J/kg), blade speed, axial speed and swirl out (negative: against the rotation) */
const turbine = (dh, U, Cx, V2) => {
  const V1 = dh / U + V2, b1 = at((V1 - U) / Cx), b2 = at((U - V2) / Cx), a1 = at(V1 / Cx), a2 = at(V2 / Cx), zN = zeta(Math.abs(a1 - a2)), zR = zeta(Math.abs(b1 + b2)), eN = (Cx * Cx + V1 * V1) / 2, eR = (Cx * Cx + (U - V2) ** 2) / 2;
  return { phi: Cx / U, psi: dh / (U * U), V1, R: 1 - (V1 + V2) / (2 * U), a1, a2, b1, b2, tN: a1 - a2, tR: b1 + b2, zN, zR, eN, eR, loss: zN * eN + zR * eR, eta: 100 * dh / (dh + zN * eN + zR * eR) };
};
const SOD = 'Soderberg’s correlation gives the loss of a blade row: ζ = 0.04 + 0.06(ε/100)². Here ε is how far the row turns the flow, in degrees. The loss is ζ × the kinetic energy of the flow that leaves the row, as that row sees it.', SMALL = 'Ignore the small change in temperature between the rows.';
const ONE = 'Give the efficiency in percent: multiply by 100.';
const say = t => `<span class="tell">${t}</span> `;   // a sentence above a step's working: where a number in it comes from
S['m2.eff'] = {
  title: 'Stage efficiency from the losses', unit: 'm2', depth: true,
  gen: problems('m2.eff', ['loss', 'corr', 'static'], (k, r, solo) => {
    const U = span(r, 300, k === 'static' ? 370 : 430, 1), t = turbine(span(r, 1.3, 1.85, 0.01) * U * U, U, span(r, 0.46, 0.72, 0.01) * U, 0);
    if (k === 'loss') {
      const dh = fix(t.psi * U * U / 1000, 1), V1 = rnd(Math.sqrt(2 * t.eN)), W2 = rnd(Math.sqrt(2 * t.eR)), zN = fix(t.zN * 100 * span(r, 0.9, 1.15, 0.01), 1), zR = fix(t.zR * 100 * span(r, 0.9, 1.15, 0.01), 1);
      const lN = zN / 100 * V1 * V1 / 2000, lR = zR / 100 * W2 * W2 / 2000, L = lN + lR, eta = 100 * dh / (dh + L);
      return { m: 'loss', ctx: `A turbine stage takes ${sig(dh)} kJ out of each kilogram of gas. The gas leaves the still vanes at ${sig(V1)} m/s. It leaves the moving blades at ${sig(W2)} m/s, as the blades see it. The vanes lose ${sig(zN)} % of the kinetic energy that leaves them, and the moving blades lose ${sig(zR)} % of theirs. ${SMALL}${solo ? '' : ' The efficiency is the work, divided by the work plus the losses.'} What is the total-to-total efficiency?`,
        givens: [['work Δh₀', dh, 'kJ/kg'], ['speed out of the vanes V₁', V1, 'm/s'], ['speed out of the blades W₂', W2, 'm/s'], ['loss in the vanes', zN, '%'], ['loss in the blades', zR, '%']],
        steps: [{ label: 'Loss in the vanes', show: `${sig(zN / 100)} × (${sig(V1)} m/s)² ÷ 2 ÷ 1,000 J/kJ`, v: lN, unit: 'kJ/kg', traps: [[2 * lN, 'Kinetic energy is half of the speed squared.'], [1000 * lN, 'That is in J/kg. Divide by 1,000.']] },
          { label: 'Loss in the moving blades', show: `${sig(zR / 100)} × (${sig(W2)} m/s)² ÷ 2 ÷ 1,000 J/kJ`, v: lR, unit: 'kJ/kg', traps: [[2 * lR, 'Kinetic energy is half of the speed squared.'], [1000 * lR, 'That is in J/kg. Divide by 1,000.']] },
          { label: 'Efficiency', show: `${sig(dh)} kJ/kg ÷ (${sig(dh)} + ${sig(lN)} + ${sig(lR)}) kJ/kg × 100`, v: eta, unit: '%' }],
        ask: 'Efficiency', ans: eta, unit: '%', tol: 0.5,
        traps: [[eta / 100, ONE], [100 * dh / (dh + 2 * L), 'Kinetic energy is half of the speed squared.'], [100 * (dh - L) / dh, 'The work given is already what the stage delivers. A loss-free stage would do that work plus the losses, so those go below.'], [100 * dh / (dh + lN), 'You left out the loss in the moving blades.'], [100 * dh / (dh + lR), 'You left out the loss in the vanes.'], [100 - zN - zR, 'The two percentages belong to two different kinetic energies. Find each loss in kJ/kg first.']],
        hints: ['Each loss is its percentage of ½ × speed², in J/kg.', 'A loss-free stage would do the real work plus both losses.', 'Divide the real work by that sum, in the same units.'],
        sense: `The two losses add up to ${pct(L)} kJ/kg. Uncooled turbine stages lie near 85 to 93 % without the leak over the blade tips.` };
    }
    if (k === 'corr') {
      const phi = fix(t.phi, 2), psi = fix(t.psi, 2), q = turbine(psi, 1, phi, 0), L = q.loss, dir = 'Angles are from the axial direction: φ goes below.';
      const wrongV = q.zN * q.eN + q.zR * phi * phi / 2;
      return { m: 'corr', ctx: `A repeating turbine stage has a flow coefficient of ${sig(phi)} and a loading of ${sig(psi)}. Assume that the gas enters the vanes and leaves the rotor without swirl. ${SOD} ${SMALL}${solo ? '' : ' Counted in blade speeds, the work is ψ and the axial speed is φ. The efficiency is ψ ÷ (ψ + the losses).'} What is the total-to-total efficiency?`,
        givens: [['flow coefficient φ', phi, ''], ['loading ψ', psi, ''], ['swirl out Vθ₂', 0, 'm/s']],
        steps: [{ label: 'Turning in the vanes', show: `tan⁻¹(${sig(psi)}/${sig(phi)})`, v: q.a1, unit: '°', tol: 0.4, traps: [[90 - q.a1, dir], tanT(psi / phi), [q.b1, 'That is the angle the moving blade sees. The vanes stand still.']] },
          { label: 'Loss coefficient ζ of the vanes', show: `0.04 + 0.06 × (${sigz(q.a1, 4)}/100)²`, v: q.zN, unit: '', tol: rel(q.zN, 0.012), traps: [[0.04 + 0.06 * q.a1 / 100, 'Square ε/100.']] },
          { label: 'Turning in the moving blades', show: `tan⁻¹((${sig(psi)} − 1)/${sig(phi)}) + tan⁻¹(1/${sig(phi)}) = ${sigz(q.b1, 4)}° + ${sigz(q.b2, 4)}°`, v: q.tR, unit: '°', tol: 1, traps: [[q.b2 - q.b1, 'The flow crosses the axis in a turbine rotor: add the two angles.']] },
          { label: 'Loss coefficient ζ of the moving blades', show: `0.04 + 0.06 × (${sigz(q.tR, 4)}/100)²`, v: q.zR, unit: '', tol: rel(q.zR, 0.02), traps: [[0.04 + 0.06 * q.tR / 100, 'Square ε/100.']] },
          { label: 'Both losses, divided by U²', show: `${sigz(q.zN)} × (${sig(phi)}² + ${sig(psi)}²)/2 + ${sigz(q.zR)} × (${sig(phi)}² + 1²)/2`, v: L, unit: '', tol: rel(L, 0.02), traps: [[2 * L, 'Kinetic energy is half of the speed squared.'], [wrongV, 'The moving blade sees more than the axial speed at its exit: the gas has no swirl, so the blade sees all of U.']] },
          { label: 'Efficiency', show: `${sig(psi)} ÷ (${sig(psi)} + ${sig(L)}) × 100`, v: q.eta, unit: '%' }],
        ask: 'Efficiency', ans: q.eta, unit: '%', tol: 0.5,
        traps: [[q.eta / 100, ONE], [100 * psi / (psi + 2 * L), 'Kinetic energy is half of the speed squared.'], [100 * psi / (psi + L + phi * phi / 2), 'That also counts the speed the gas leaves with as lost: it is the total-to-static efficiency.'], [100 * psi / (psi + wrongV), 'The moving blade sees more than the axial speed at its exit: the gas has no swirl, so the blade sees all of U.'], [100 * psi / (psi + q.zN * q.eN), 'You left out the loss in the moving blades.']],
        hints: ['Count every speed in blade speeds. The vanes give the gas a swirl of ψ, and the moving blade sees ψ − 1 of it.', 'At the exit the gas has no swirl, so the moving blade sees a swirl of 1. Its two angles lie on opposite sides of the axis.', 'Each loss is ζ × (φ² + swirl²)/2, with the swirl that row sees at its exit. Then η = ψ ÷ (ψ + losses).'],
        sense: `The vanes turn the gas by ${pct(q.tN)}° and the moving blades by ${pct(q.tR)}°. Uncooled turbine stages lie near 85 to 93 % without the leak over the blade tips.` };
    }
    const dh = fix(t.psi * U * U / 1000, 1), C = rnd(t.phi * U), tt = fix(t.eta, 1), ideal = dh / (tt / 100), ke = C * C / 2000, eta = 100 * dh / (ideal + ke);
    return { m: 'static', ctx: `The last stage of a turbine takes ${sig(dh)} kJ out of each kilogram of gas, with a total-to-total efficiency of ${sig(tt)} %. The gas leaves it at ${sig(C)} m/s, straight along the axis, and nothing uses that speed. ${SMALL}${solo ? '' : ' The total-to-static efficiency counts the kinetic energy that leaves as lost.'} What is the total-to-static efficiency?`,
      givens: [['work Δh₀', dh, 'kJ/kg'], ['total-to-total efficiency', tt, '%'], ['speed out V₂', C, 'm/s']],
      steps: [{ label: 'Work of a loss-free stage', show: `${sig(dh)} kJ/kg ÷ ${sig(tt / 100)}`, v: ideal, unit: 'kJ/kg', tol: rel(ideal, 0.006), traps: [[dh * tt / 100, 'A loss-free stage does more work, not less: divide by the efficiency.']] },
        { label: 'Kinetic energy that leaves', show: `(${sig(C)} m/s)² ÷ 2 ÷ 1,000 J/kJ`, v: ke, unit: 'kJ/kg', traps: [[2 * ke, 'Kinetic energy is half of the speed squared.'], [1000 * ke, 'That is in J/kg. Divide by 1,000.']] },
        { label: 'Total-to-static efficiency', show: `${sig(dh)} kJ/kg ÷ (${sig(ideal)} + ${sig(ke)}) kJ/kg × 100`, v: eta, unit: '%' }],
      ask: 'Total-to-static efficiency', ans: eta, unit: '%', tol: 0.5,
      traps: [[eta / 100, ONE], [100 * dh / (ideal + 2 * ke), 'Kinetic energy is half of the speed squared.'], [100 * dh / (dh + ke), 'The losses inside the stage count too. Start from the work of a loss-free stage.'], [100 * (dh - ke) / ideal, 'The stage still delivers all of its work. The kinetic energy goes below, with the work of a loss-free stage.'], [100 * dh / (dh * tt / 100 + ke), 'A loss-free stage does more work, not less: divide by the efficiency.']],
      hints: ['Find the work a loss-free stage would do between the same total pressures.', 'The gas carries ½ × speed² away. A stage that wasted none of it could do that much more work.', 'Divide the real work by the sum of the two.'],
      sense: `It is ${pct(tt - eta)} points below the total-to-total value. The gap grows with the square of the speed that leaves.` };
  })
};

/* a full exam question: a generator's turbine with its own numbers, never ESN 011. Every result asked for has key: true */
S['m2.exam'] = {
  title: 'Exam question: turbine stage', unit: 'm2', depth: true,
  gen: problems('m2.exam', ['axial', 'swirl'], (k, r, solo) => {
    const sw = k === 'swirl', rad = fix(span(r, 0.46, 0.7, 0.01), 2), N = rpmFor(span(r, 300, 370, 1), rad), U = 2 * PI * rad * N / 60, Cx = rnd(span(r, 0.48, 0.66, 0.01) * U), V2 = sw ? -rnd(span(r, 0.12, 0.22, 0.01) * U) : 0;
    const n = 3, m = span(r, 60, 140, 1), P = fix(span(r, sw ? 1.55 : 1.35, sw ? 1.85 : 1.7, 0.01) * U * U * n * m / 1e6, 1), T = span(r, 1150, 1350, 5), dh = P * 1e6 / m / n, q = turbine(dh, U, Cx, V2), ex = GH / (GH - 1);
    const ratio = (w, e) => Math.pow(1 - w / (e / 100 * CPH * T), -ex), PR = ratio(dh, q.eta), out = Math.abs(V2);
    /* slips made early, carried through to every result asked for (the exam's boxes are marked together) */
    const early = [[turbine(dh * n, U, Cx, V2), `The ${n} stages share the work. Divide it by ${n} first.`], [turbine(dh, U / 2, Cx, V2), 'Check the blade speed: one turn is 2π × the radius, not π × the radius.'],
      ...(sw ? [[turbine(dh, U, Cx, 0), 'The gas leaves with swirl in this question: use the given Vθ₂.'], [turbine(dh, U, Cx, -V2), 'The swirl out is against the rotation, so Vθ₂ is negative.']] : [])];
    const carried = f => early.map(([e, t]) => [f(e), t]).filter(([v]) => Number.isFinite(v) && Math.abs(v - f(q)) > 1e-6 * Math.abs(f(q)));   // a slip that does not touch this result is no slip here
    const AX = 'Angles are from the axial direction: the axial speed goes below.', SEE = 'That is the angle seen from the still vanes. The moving blade sees the swirl minus U.';
    return { multi: true, m: k, tri: { kind: 'angle' },
      ctx: `<strong>Exam question.</strong> For the middle stage of a generator’s turbine, find φ, ψ and R. Find the angle α₁ at which the vanes send out the gas, and the rotor angles β₁ and β₂. Then find the total-to-total efficiency and the total pressure ratio, before ÷ after. Give each angle from the axial direction, as a positive number.<br>The turbine has ${sig(n)} equal stages, which together give ${sig(P)} MW from ${sig(m)} kg/s of gas. The blades have a mean radius of ${sig(rad)} m and turn at ${sig(N)} rpm. The axial speed is ${sig(Cx)} m/s everywhere. The stage repeats: the gas reaches its vanes with the same velocity as it leaves its rotor. ${sw ? `Assume that the gas leaves the rotor with ${sig(out)} m/s of swirl, against the rotation.` : 'Assume that the gas leaves the rotor without swirl.'} The total temperature before the stage is ${sig(T)} K. Use cp = ${sig(CPH)} J/(kg·K) and γ = ${sig(GH)}. ${SOD} ${SMALL}`,
      givens: [['power of all stages', P, 'MW'], ['mass flow', m, 'kg/s'], ['stages', n, ''], ['mean radius r', rad, 'm'], ['shaft speed N', N, 'rpm'], ['axial speed Cx', Cx, 'm/s'], swirlOut(V2, solo), ['total temperature before', T, 'K'], ['cp', CPH, 'J/(kg·K)'], ['γ', GH, '']],
      steps: [{ label: 'Blade speed U', show: `2π × ${sig(rad)} m × ${sig(N)} rev/min ÷ 60 s/min`, v: U, unit: 'm/s', tol: rel(U, 0.012), traps: [[rad * N, RPM], [U * 60, 'The shaft speed is per minute. Divide by 60.'], [U / 2, 'One turn is 2π × the radius.']] },
        { label: 'Work of one stage', show: `${sig(P * 1000, 6)} kW ÷ ${sig(m)} kg/s ÷ ${sig(n)}`, v: dh / 1000, unit: 'kJ/kg', traps: [[dh * n / 1000, `The ${n} stages share the work. Divide it by ${n}.`]] },
        { label: 'Flow coefficient φ', show: `${sig(Cx)} m/s ÷ ${sig(U)} m/s`, v: q.phi, unit: '', key: true, tol: rel(q.phi, 0.012), traps: [[1 / q.phi, 'Inverted: the axial speed goes on top.'], [Cx / (rad * N), RPM], ...carried(e => e.phi)] },
        { label: 'Loading ψ', show: `${sig(dh, 6)} J/kg ÷ (${sig(U)} m/s)²`, v: q.psi, unit: '', key: true, tol: rel(q.psi, 0.014), traps: [[2 * q.psi, 'This course divides by U², not by ½U².'], [q.psi / 1000, 'Use J/kg: multiply the kJ by 1,000.'], ...carried(e => e.psi)] },
        { label: 'Swirl out of the vanes Vθ₁', show: `${sig(dh, 6)} J/kg ÷ ${sig(U)} m/s ${sw ? '− ' : '+ '}${sig(out)} m/s`, v: q.V1, unit: 'm/s', traps: carried(e => e.V1) },
        { label: 'Reaction R', show: `1 − (${sig(q.V1)} ${sw ? '− ' : '+ '}${sig(out)}) m/s ÷ (2 × ${sig(U)} m/s)`, v: q.R, unit: '', key: true, tol: 0.012, traps: [[1 - q.R, 'That is the share of the vanes. The rotor has the rest.'], [1 - 2 * (1 - q.R), 'Use the average of the two swirls: divide their sum by 2U.'], pctR(q.R), ...carried(e => e.R).map(t => sw && /so Vθ₂ is negative/.test(t[1]) ? [...t, { diff: true }] : t)] },
        { label: 'Angle out of the vanes α₁', show: `tan⁻¹(${sig(q.V1)}/${sig(Cx)})`, v: q.a1, unit: '°', key: true, tol: 0.5, traps: [[90 - q.a1, AX], tanT(q.V1 / Cx), [q.b1, 'That is the angle the moving blade sees. The vanes stand still: use the whole swirl.'], ...carried(e => e.a1)] },
        { label: 'Angle into the rotor β₁', show: `tan⁻¹((${sig(q.V1)} − ${sig(U)})/${sig(Cx)})`, v: q.b1, unit: '°', key: true, tol: 1, traps: [[90 - q.b1, AX], tanT((q.V1 - U) / Cx), [q.a1, SEE], [q.b2, 'That is the angle after the rotor.'], ...carried(e => e.b1)] },
        { label: 'Angle out of the rotor β₂', show: `tan⁻¹((${sig(U)} + ${sig(out)})/${sig(Cx)})`, v: q.b2, unit: '°', key: true, tol: 0.5, traps: [[90 - q.b2, AX], tanT((U - V2) / Cx), [q.b1, 'That is the angle before the rotor.'], ...carried(e => e.b2)] },
        { label: 'Loss coefficient ζ of the vanes', show: sw ? `${say(`The gas reaches the vanes at tan⁻¹(${sig(out)}/${sig(Cx)}) = ${sigz(Math.abs(q.a2), 4)}°, on the other side of the axis from α₁. So the vanes turn it by both angles together.`)}0.04 + 0.06 × ((${sigz(q.a1, 4)} + ${sigz(Math.abs(q.a2), 4)})/100)²` : `${say('The gas reaches the vanes along the axis, so they turn it by α₁.')}0.04 + 0.06 × (${sigz(q.a1, 4)}/100)²`, v: q.zN, unit: '', tol: rel(q.zN, 0.015), traps: [[0.04 + 0.06 * q.tN / 100, 'Square ε/100.'], ...(sw ? [[zeta(q.a1), 'The gas reaches the vanes with swirl against the rotation, so they turn it further: add that angle.']] : [])] },
        { label: 'Loss coefficient ζ of the rotor', show: `0.04 + 0.06 × ((${sigz(q.b1, 4)} + ${sigz(q.b2, 4)})/100)²`, v: q.zR, unit: '', tol: rel(q.zR, 0.02), traps: [[0.04 + 0.06 * q.tR / 100, 'Square ε/100.'], [zeta(q.b2 - q.b1), 'The two rotor angles lie on opposite sides of the axis: add them.']] },
        { label: 'Total-to-total efficiency', show: `${say(`First the kinetic energy behind each row. V₁²/2 = (${sig(Cx)}² + ${sig(q.V1, 5)}²)/2 ÷ 1,000 = ${sig(q.eN / 1000)} kJ/kg. W₂²/2 = (${sig(Cx)}² + ${sw ? `(${sig(U, 5)} + ${sig(out)})` : sig(U, 5)}²)/2 ÷ 1,000 = ${sig(q.eR / 1000)} kJ/kg.`)}${sig(dh / 1000)} ÷ (${sig(dh / 1000)} + ${sigz(q.zN)} × ${sig(q.eN / 1000)} + ${sigz(q.zR)} × ${sig(q.eR / 1000)}) × 100, each in kJ/kg`, v: q.eta, unit: '%', key: true, tol: 0.5, traps: [[q.eta / 100, ONE], [100 * dh / (dh + 2 * q.loss), 'Kinetic energy is half of the speed squared.'], [100 * dh / (dh + q.loss + (Cx * Cx + V2 * V2) / 2), 'That also counts the speed the gas leaves with as lost: it is the total-to-static efficiency.'], [100 * dh / (dh + q.zN * q.eN + q.zR * (Cx * Cx + V2 * V2) / 2), 'The rotor’s loss goes with the speed that the moving blade sees at its exit.']] },
        { label: 'Total pressure ratio, before ÷ after', show: `${say(`γ/(γ − 1) = ${sig(GH)}/${sig(GH - 1)} = ${sig(ex)}. Between the same two pressures, a loss-free stage would cool the gas by Δh₀/(η cp). So η goes below.`)}(1 − ${sig(dh, 6)} J/kg ÷ (${sig(q.eta / 100)} × ${sig(CPH)} J/(kg·K) × ${sig(T)} K))^(−${sig(ex)})`, v: PR, unit: '', key: true }],
      ask: 'Total pressure ratio', ans: PR, unit: RATIO, tol: rel(PR, 0.015),
      traps: [[1 / PR, 'Inverted: the higher pressure, before the stage, goes on top.'], [ratio(dh, 100), 'You left out the efficiency. With losses, the same work needs a larger fall in pressure.'], [ratio(dh, 1e4 / q.eta), 'The efficiency is on the wrong side: divide the fall in temperature by it.'], [ratio(dh * n, q.eta), `The ${n} stages share the work. Divide it by ${n} first.`], [Math.pow(1 - dh / (q.eta / 100 * CPH * T), -1), 'Raise the temperature ratio to the power γ/(γ − 1).']].filter(([v]) => Number.isFinite(v)),
      hints: ['Start with two numbers: the blade speed, from 2πrN/60, and the work of one stage, which is power ÷ mass flow ÷ stages.', 'Euler: U × (Vθ₁ − Vθ₂) is the work, with Vθ₂ negative when it is against the rotation. The moving blade sees the swirl minus U.', 'η is the work ÷ (the work + the losses): ζ × V₁²/2 for the vanes and ζ × W₂²/2 for the rotor. The fall in temperature without losses is Δh₀/(η × cp), and the pressure ratio is a temperature ratio to the power γ/(γ − 1).'],
      judge: { q: 'In which row does more of the static enthalpy fall?', choices: ['In the still vanes', 'In the rotor'], ans: 0, hint: 'R is the rotor’s share. Compare your R with one half.' },
      sense: `R is ${pct(q.R)}, so the vanes do ${pct((1 - q.R) * 100)} % of the static enthalpy change. The total temperature falls by ${pct(dh / CPH)} K. ${sw ? 'Swirl against the rotation at the exit raises the reaction, but the gas carries more kinetic energy away.' : 'With no swirl at the exit, the gas carries away as little kinetic energy as this axial speed allows.'}` };
  })
};

/* the exam's pressure ratio is a temperature ratio to the power 4, so 3-figure values along the way can miss it: say so. Soft: the
   player gives it only in place of a plain miss (as m1's exam does, whose approved words these are) */
const KEEP3 = 'That is what 3-figure values along the way can give. Keep at least 4 figures until the last step.';
const threes = g => { const f = v => v ? +v.toPrecision(3) : 0, z = e => f(0.04 + 0.06 * f(e / 100) ** 2), [P, m, n, rad, N, C, V2, T, c, gam] = g.map(x => /against/.test(x[0]) ? -x[1] : x[1]), out = [];
  for (const u of [f(f(2 * PI * rad) * N / 60), f(f(2 * PI * N / 60) * rad), f(f(N / 60) * f(2 * PI * rad))]) { const J = f(P * 1000 / m / n) * 1000, V1 = f(J / u + V2), a = (p, q) => f(at(f(p / q))), loss = f(z(f(a(V1, C) + a(-V2, C))) * f(C * C + V1 * V1) / 2) + f(z(f(a(V1 - u, C) + a(u - V2, C))) * f(C * C + (u - V2) ** 2) / 2), eta = f(J / f(J + loss)), x = f(gam / (gam - 1));
    for (const t of [f(J / f(eta * c)), f(J / (eta * c))]) out.push(f(T / f(T - t)) ** x, (1 / f(1 - f(t / T))) ** x, (1 / f((T - t) / T)) ** x); }
  return [...new Set(out.flatMap(v => [v, f(v)]).map(v => +v.toPrecision(5)))]; };
{ const s = S['m2.exam'], gen = s.gen; s.gen = (r, o) => { const p = gen(r, o); p.traps = [...p.traps, ...threes(p.givens).filter(v => Math.abs(v - p.ans) > p.tol).map(v => [v, KEEP3, { soft: true }])]; return p; }; }

K.add(S);
})();
