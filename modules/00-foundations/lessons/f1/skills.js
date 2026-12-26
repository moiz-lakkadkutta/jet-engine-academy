/* Jet Engine Academy · unit f1 skills (plan v2 §3): units as factors, turning a formula round, tip speed both ways, and
   angles from two sides. Loaded after the runtime (kit/lesson/skills-runtime.js, which documents the problem
   format). New ids: the v1 ids f1.tip, f1.rpm, f1.units and f1.rel stay in docs/lessons/foundations/skills.js, so stored
   progress on them keeps working. Skill ids are frozen once shipped.
   gen(r, o): o.first gives the Watch-like problem (ESN 011-style numbers), used for the worked and guided items. */
(function () {
'use strict';
const K = window.JetSkillsRT;
const { PI, sig, sigz, pick, cycle, span, deg, rel } = K;
const S = {};
const LB = 2.2046, NLBF = 4.4482;   // the factors as shown, so every worked line reproduces its result
/* a running mission (fun/short.js) says which type comes next: three types, easy to harder, and for f1.factor not first the kg/s to lb/h that
   Watch has just done. Otherwise the worked example takes the first, and the rest come round in a cycle */
const pv = (key, a, o) => { const f = window.F1Short ? window.F1Short.kind(key, a) : -1, i = f >= 0 ? f : o && o.first ? 0 : -1; if (i < 0) return cycle(key, a);
  if (f >= 0) K.bags[key] = []; K.LASTV = key + ':' + i; K.LASTN = a.length; return a[i]; };
const rad = x => x * PI / 180;

S['f1.factor'] = {
  title: 'Convert with unit factors', unit: 'f1',
  gen(r, o) {
    const k = pv('f1.factor', ['fuel', 'thrust', 'uplift'], o);
    if (k === 'fuel') {
      const AL = { what: 'An airliner engine at take-off', lo: 1.6, hi: 3.4 }, m = o && o.first ? AL : pick(r, [AL, { what: 'A turboprop engine in cruise', lo: 0.09, hi: 0.15 }, { what: 'A business-jet engine in cruise', lo: 0.06, hi: 0.2 }, { what: 'A helicopter engine in a hover', lo: 0.05, hi: 0.2 }]);
      const w = span(r, m.lo, m.hi, m.hi > 1 ? 0.001 : 0.0001), h = w * 3600, lb = h * LB;
      return { ctx: `${m.what} burns ${sig(w)} kg of fuel each second. The flight planner works in pounds per hour. Convert it.`,
        givens: [['fuel flow', w, 'kg/s'], ['1 h', 3600, 's'], ['1 kg', LB, 'lb']],
        steps: [{ label: 'Per hour', show: `${sig(w)} kg/s × 3,600 s/h`, v: h, unit: 'kg/h', traps: [[w * 60, 'That is per minute. An hour is 3,600 s.'], [w / 3600, 'Wrong way up: seconds must cancel, so 3,600 s goes on top.']] },
                { label: 'Pounds per hour', show: `${sig(h)} kg/h × ${LB} lb/kg`, v: lb, unit: 'lb/h', traps: [[h / LB, 'Wrong way up: kilograms must cancel, so kg goes underneath.']] }],
        ask: 'Fuel flow', ans: lb, unit: 'lb/h', tol: rel(lb, 0.005),
        traps: [[h, `That is kg/h. One more factor: × ${LB} lb/kg.`], [h / LB, 'The pounds factor is the wrong way up: kilograms must cancel, so kg goes underneath.'], [w * LB, 'That is pounds per second. You still need × 3,600 s/h.'], [w * LB * 60, 'That is pounds per minute. An hour is 3,600 s, not 60.']],
        hints: ['Write each factor as a fraction equal to one, with its units. Which units must cancel?', `kg/s × (3,600 s / 1 h) × (${LB} lb / 1 kg).`],
        sense: 'An hour is 3,600 seconds and a kilogram is more than 2 pounds, so the number in lb/h is about 8,000 times the number in kg/s.' };
    }
    if (k === 'thrust') {
      const BIG = { what: 'A big airliner engine’s take-off thrust', lo: 200, hi: 480 }, m = o && o.first ? BIG : pick(r, [BIG, { what: 'A narrow-body engine’s take-off thrust', lo: 90, hi: 150 }, { what: 'A business-jet engine’s take-off thrust', lo: 25, hi: 70 }]);
      const F = span(r, m.lo, m.hi, 0.1), N = F * 1000, lbf = N / NLBF;
      return { ctx: `${m.what} is listed as ${sig(F)} kN. An American data sheet uses pounds-force (lbf). Convert it.`,
        givens: [['thrust', F, 'kN'], ['1 kN', 1000, 'N'], ['1 lbf', NLBF, 'N']],
        steps: [{ label: 'Thrust', show: `${sig(F)} kN × 1,000 N/kN`, v: N, unit: 'N' },
                { label: 'Thrust, US units', show: `${sig(N)} N ÷ ${NLBF} N/lbf`, v: lbf, unit: 'lbf', traps: [[N * NLBF, 'Wrong way up: newtons must cancel, so use 1 lbf / 4.4482 N.']] }],
        ask: 'Thrust', ans: lbf, unit: 'lbf', tol: rel(lbf, 0.005),
        traps: [[N * NLBF, 'Wrong way up: newtons must cancel, so use 1 lbf / 4.4482 N.'], [F / NLBF, 'Watch the k: kN to N first, × 1,000 N/kN.'], [F * NLBF, 'Two mistakes: the k (× 1,000), and the factor is the wrong way up.']],
        hints: ['Go kN → N → lbf. Write each factor with its units.', `kN × (1,000 N / 1 kN) × (1 lbf / ${NLBF} N).`],
        sense: 'One pound-force is about 4.4 N, so the lbf number is a little under a quarter of the newton number.' };
    }
    // uplift: the Flight 143 sum on other aircraft
    const TWIN = { what: 'A twin-engine airliner', need: [15000, 40000], on: [0.15, 0.4] }, m = o && o.first ? TWIN : pick(r, [TWIN, { what: 'A regional jet', need: [5000, 9000], on: [0.15, 0.4] }, { what: 'A large helicopter', need: [1500, 3000], on: [0.2, 0.5] }]);
    const need = span(r, m.need[0], m.need[1], 10), rho = span(r, 0.775, 0.84, 0.001), onL = Math.round(need / rho * span(r, m.on[0], m.on[1], 0.01) / 10) * 10;
    const onKg = onL * rho, more = need - onKg, addL = more / rho;
    return { ctx: `${m.what}: the dripsticks show ${sig(onL)} L on board. The flight plan needs ${sig(need)} kg. The delivery note gives today’s fuel a density of ${sig(rho, 3)} kg/L. How many litres must the truck add?`,
      givens: [['on board', onL, 'L'], ['plan needs', need, 'kg'], ['density', rho, 'kg/L']],
      steps: [{ label: 'On board', show: `${sig(onL)} L × ${sig(rho, 3)} kg/L`, v: onKg, unit: 'kg', traps: [[onL / rho, 'Multiply: L × kg/L, so litres cancel and kilograms are left.']] },
              { label: 'Still needed', show: `${sig(need)} kg − ${sig(onKg)} kg`, v: more, unit: 'kg', traps: [[need - onL, 'Units must match before you subtract: turn the litres into kilograms first.']] },
              { label: 'To add', show: `${sig(more)} kg ÷ ${sig(rho, 3)} kg/L`, v: addL, unit: 'L', traps: [[more * rho, 'Divide: kg ÷ (kg/L), so kilograms cancel and litres are left.'], [more, 'That is still kilograms. The truck counts litres: divide by the density.']] }],
      ask: 'Fuel to add', ans: addL, unit: 'L', tol: rel(addL, 0.005),
      traps: [[more, 'That is in kilograms. The truck counts litres: divide by the density.'], [more * rho, 'Multiply or divide? kg × kg/L leaves kg²/L. Divide by the density.'], [need / rho, 'That fills the plan from empty. Take off what is already on board first.'], [(need - onL) / rho, 'You took litres away from kilograms. Turn the dipstick litres into kilograms first.'], [(need - onL * 1.77) / 1.77, 'That is the 1983 mistake: 1.77 is pounds per litre.', { diff: true }]],
      hints: ['Three lines, units on each: on board in kg, still needed in kg, then that mass in litres.', 'L × kg/L = kg. Then kg ÷ kg/L = L.'],
      sense: 'Jet fuel is lighter than water, so the litres to add are more than the kilograms still needed.' };
  }
};

S['f1.solve'] = {
  title: 'Turn a formula round', unit: 'f1', kind: 'formula',
  gen(r, o) {
    return pv('f1.solve', [
      { m: 'two', ctx: 'Tip speed: v = πDN/60, with N in rpm. Write the diameter D that gives tip speed v at N rpm.', ask: 'D =', expr: '60*v/(pi*N)', vars: { v: [100, 500], N: [500, 20000] },
        traps: [['v/(pi*N)', 'You left out the 60: undo the ÷ 60 by multiplying both sides by 60.'], ['60*v/pi', 'N is missing: D was multiplied by N too, so divide by πN.'], ['v/(pi*N*60)', 'Undo ÷ 60 by multiplying by 60, not dividing again.'], ['60*v*pi*N', 'D was multiplied by πN, so divide by πN to undo it.'], ['pi*N/(60*v)', 'Wrong way up: v goes on top.'], ['60*v/pi*N', 'Brackets: divide by the whole of πN, so write 60*v/(pi*N).']],
        hints: ['D was multiplied by π and N, then divided by 60. Undo in reverse order.'], hints1: ['Multiply both sides by 60, then divide both sides by πN.'],
        work: ['v = πDN/60', 'Multiply both sides by 60: 60v = πDN', 'Divide both sides by πN: D = 60v/(πN)'], show: 'D = 60v/(πN)' },
      { m: 'one', easy: true, ctx: 'Power from a shaft: P = Tω, torque T times angular speed ω. Write ω using P and T (type w for ω).', ask: 'ω =', expr: 'P/T', vars: { P: [1e5, 5e7], T: [1000, 200000] },
        traps: [['T/P', 'Wrong way up: ω = P ÷ T.'], ['P*T', 'ω was multiplied by T, so divide by T.'], ['P - T', 'ω is multiplied by T, not added to it: divide.']],
        hints: ['ω is multiplied by T. Undo it on both sides.'], hints1: ['Divide both sides by T.'],
        work: ['P = Tω', 'Divide both sides by T:', 'ω = P/T'], show: 'ω = P/T' },
      { m: 'two', ctx: 'The ideal gas law: p = ρRT (pressure p, density ρ, gas constant R, temperature T). Write T using p, ρ and R (type rho for ρ).', ask: 'T =', expr: 'p/(rho*R)', vars: { p: [20000, 4e6], rho: [0.2, 20], R: [250, 300] },
        traps: [['p*rho*R', 'T was multiplied by ρR, so divide by ρR.'], ['p/rho*R', 'Brackets: divide by the whole of ρR, so write p/(rho*R).'], ['rho*R/p', 'Wrong way up: p goes on top.'], ['p/R', 'Divide by ρ too: T is multiplied by both ρ and R.']],
        hints: ['T is multiplied by ρ and by R. Undo both.'], hints1: ['Divide both sides by ρR.'],
        work: ['p = ρRT', 'Divide both sides by ρR:', 'T = p/(ρR)'], show: 'T = p/(ρR)' },
      { m: 'off', ctx: 'A pilot’s thermometer reads in °F: TF = 1.8 TC + 32. Write the Celsius temperature TC using TF.', ask: 'TC =', expr: '(TF - 32)/1.8', vars: { TF: [-60, 120] },
        traps: [['TF/1.8 - 32', 'Order: undo the + 32 first, then the × 1.8. Subtract 32 from the whole side before dividing.'], ['(TF - 32)*1.8', 'TC was multiplied by 1.8, so divide by 1.8.'], ['TF - 32/1.8', 'Brackets: divide the whole of (TF − 32) by 1.8.'], ['(TF + 32)/1.8', 'Undo + 32 by subtracting 32, on both sides.']],
        hints: ['To build TF from TC, TC was multiplied by 1.8, then 32 was added. Undo in reverse order.'], hints1: ['Subtract 32 from both sides, then divide both sides by 1.8.'],
        work: ['TF = 1.8 TC + 32', 'Subtract 32 from both sides: TF − 32 = 1.8 TC', 'Divide both sides by 1.8: TC = (TF − 32)/1.8'], show: 'TC = (TF − 32)/1.8' },
      { m: 'off', ctx: 'Net thrust of a jet standing still, with a pressure term: F = ṁV + A·dp, where dp is the pressure difference at the nozzle exit and A its area. Write the jet speed V using F, ṁ (type m), A and dp.', ask: 'V =', expr: '(F - A*dp)/m', vars: { F: [20000, 300000], m: [20, 500], A: [0.5, 3], dp: [0, 20000] },
        traps: [['F/m - A*dp', 'Brackets: divide the whole of (F − A·dp) by ṁ, not only F.'], ['(F - A*dp)*m', 'V was multiplied by ṁ, so divide by ṁ to undo it.'], ['(F + A*dp)/m', 'Undo + A·dp by subtracting it, on both sides.'], ['F/m', 'Keep the pressure term: subtract A·dp first.'], ['m/(F - A*dp)', 'Wrong way up: ṁ goes underneath.']],
        hints: ['V was multiplied by ṁ, then A·dp was added. Undo in reverse order.'], hints1: ['Subtract A·dp from both sides, then divide both sides by ṁ.'],
        work: ['F = ṁV + A·dp', 'Subtract A·dp from both sides: F − A·dp = ṁV', 'Divide both sides by ṁ: V = (F − A·dp)/ṁ'], show: 'V = (F − A·dp)/ṁ' },
      { m: 'one', easy: true, ctx: 'Mach number: M = V/a, the speed V divided by the speed of sound a. Write V using M and a.', ask: 'V =', expr: 'M*a', vars: { M: [0.1, 2.5], a: [280, 360] },
        traps: [['M/a', 'V was divided by a, so multiply by a to undo it.'], ['a/M', 'Multiply: V = M × a.']],
        hints: ['V is divided by a. Undo it on both sides.'], hints1: ['Multiply both sides by a.'],
        work: ['M = V/a', 'Multiply both sides by a:', 'V = Ma'], show: 'V = Ma' },
      { m: 'one', ctx: 'Blade speed from spin: U = ωr, the angular speed ω (rad/s) times the radius r. Write the radius r that gives blade speed U (type w for ω).', ask: 'r =', expr: 'U/w', vars: { U: [100, 500], w: [50, 1500] },
        traps: [['w/U', 'Wrong way up: U goes on top.'], ['U*w', 'r was multiplied by ω, so divide by ω.'], ['U - w', 'r is multiplied by ω, not added to it: divide.']],
        hints: ['r is multiplied by ω. Undo that on both sides.'], hints1: ['Divide both sides by ω.'],
        work: ['U = ωr', 'Divide both sides by ω:', 'r = U/ω'], show: 'r = U/ω' },
      { m: 'one', ctx: 'Specific fuel consumption: SFC = Wf/F, the fuel flow Wf for each newton of thrust F. Write the thrust F using Wf and SFC.', ask: 'F =', expr: 'Wf/SFC', vars: { Wf: [0.05, 3], SFC: [1e-5, 2e-5] },
        traps: [['Wf*SFC', 'F was dividing Wf. Multiply both sides by F first, then divide by SFC.'], ['SFC/Wf', 'Wrong way up: Wf goes on top.']],
        hints: ['F is underneath. Multiply both sides by F to bring it up, then get it on its own.'], hints1: ['Multiply both sides by F, then divide both sides by SFC.'],
        work: ['SFC = Wf/F', 'Multiply both sides by F: SFC·F = Wf', 'Divide both sides by SFC: F = Wf/SFC'], show: 'F = Wf/SFC' },
      { m: 'one', ctx: 'A compressor’s pressure ratio: PR = p3/p2, the exit pressure p3 over the inlet pressure p2. Write the inlet pressure p2 using PR and p3.', ask: 'p2 =', expr: 'p3/PR', vars: { p3: [2e5, 4e6], PR: [1.5, 45] },
        traps: [['p3*PR', 'p2 was dividing p3. Multiply both sides by p2 first, then divide by PR.'], ['PR/p3', 'Wrong way up: p3 goes on top.']],
        hints: ['p2 is underneath. Bring it up by multiplying both sides by p2.'], hints1: ['Multiply both sides by p2, then divide both sides by PR.'],
        work: ['PR = p3/p2', 'Multiply both sides by p2: PR·p2 = p3', 'Divide both sides by PR: p2 = p3/PR'], show: 'p2 = p3/PR' },
      { m: 'two', ctx: 'Mass flow through a duct: ṁ = ρAV (density ρ, area A, speed V). Write the area A that passes mass flow ṁ (type m for ṁ, rho for ρ).', ask: 'A =', expr: 'm/(rho*V)', vars: { m: [5, 1200], rho: [0.3, 1.3], V: [80, 250] },
        traps: [['m*rho*V', 'A was multiplied by ρV, so divide by ρV.'], ['m/rho*V', 'Brackets: divide by the whole of ρV, so write m/(rho*V).'], ['rho*V/m', 'Wrong way up: ṁ goes on top.'], ['m/V', 'Divide by ρ too: A is multiplied by both ρ and V.']],
        hints: ['A is multiplied by ρ and by V. Undo both.'], hints1: ['Divide both sides by ρV.'],
        work: ['ṁ = ρAV', 'Divide both sides by ρV:', 'A = ṁ/(ρV)'], show: 'A = ṁ/(ρV)' },
      { m: 'two', ctx: 'Shaft power from torque and rpm: P = 2πNT/60 (N in rpm, torque T). Write the torque T using P and N (type pi for π).', ask: 'T =', expr: '60*P/(2*pi*N)', vars: { P: [1e5, 6e7], N: [1000, 20000] },
        traps: [['P/(2*pi*N)', 'You left out the 60: undo the ÷ 60 by multiplying both sides by 60.'], ['60*P/2*pi*N', 'Brackets: divide by the whole of 2πN, so write 60*P/(2*pi*N).'], ['2*pi*N/(60*P)', 'Wrong way up: P goes on top.'], ['60*P*2*pi*N', 'T was multiplied by 2πN, so divide by 2πN.']],
        hints: ['T was multiplied by 2π and N, then divided by 60. Undo in reverse order.'], hints1: ['Multiply both sides by 60, then divide both sides by 2πN.'],
        work: ['P = 2πNT/60', 'Multiply both sides by 60: 60P = 2πNT', 'Divide both sides by 2πN: T = 60P/(2πN)'], show: 'T = 60P/(2πN)' },
      { m: 'two', ctx: 'Dynamic pressure: q = ρV²/2. Write the density ρ that gives dynamic pressure q at speed V (type rho for ρ, V*V for V²).', ask: 'ρ =', expr: '2*q/(V*V)', vars: { q: [500, 60000], V: [30, 300] },
        traps: [['q*V*V/2', 'That builds q again, it does not undo it: divide by V² and multiply by 2.'], ['2*q/V', 'Divide by V², the speed squared, not by V.'], ['q/(V*V)', 'You left out the 2: undo the ÷ 2 by multiplying both sides by 2.'], ['2*q/V*V', 'Brackets: divide by the whole of V², so write 2*q/(V*V).'], ['2*q*V*V', 'ρ was multiplied by V², so divide by V².'], ['V*V/(2*q)', 'Wrong way up: q goes on top.']],
        hints: ['ρ was multiplied by V², then divided by 2. Undo in reverse order.'], hints1: ['Multiply both sides by 2, then divide both sides by V².'],
        work: ['q = ρV²/2', 'Multiply both sides by 2: 2q = ρV²', 'Divide both sides by V²: ρ = 2q/V²'], show: 'ρ = 2q/V²' },
      { m: 'off', ctx: 'Fuel left in a tank: m = m0 − Wf·t (start mass m0, burn rate Wf, time t). Write the time t until the fuel left is m.', ask: 't =', expr: '(m0 - m)/Wf', vars: { m0: [20000, 90000], m: [1000, 15000], Wf: [0.5, 3] },
        traps: [['m0 - m/Wf', 'Brackets: divide the whole of (m0 − m) by Wf.'], ['(m - m0)/Wf', 'Check the sign: m0 − Wf·t = m, so Wf·t = m0 − m.'], ['(m0 - m)*Wf', 't was multiplied by Wf, so divide by Wf.'], ['(m0 + m)/Wf', 'Move m0 across by subtracting: Wf·t = m0 − m.']],
        hints: ['Get the Wf·t term on its own first, then undo the × Wf.'], hints1: ['Add Wf·t to both sides and subtract m: Wf·t = m0 − m. Then divide both sides by Wf.'],
        work: ['m = m0 − Wf·t', 'Add Wf·t and subtract m on both sides: Wf·t = m0 − m', 'Divide both sides by Wf: t = (m0 − m)/Wf'], show: 't = (m0 − m)/Wf' },
      { m: 'off', ctx: 'An aircraft speeding up on the runway: V = u + at (start speed u, acceleration a, time t). Write the time t to reach speed V.', ask: 't =', expr: '(V - u)/a', vars: { V: [60, 90], u: [0, 20], a: [1.5, 3.5] },
        traps: [['V/a - u', 'Order: undo the + u first, then the × a.'], ['V - u/a', 'Brackets: divide the whole of (V − u) by a.'], ['(V - u)*a', 't was multiplied by a, so divide by a.'], ['(V + u)/a', 'Undo + u by subtracting u, on both sides.']],
        hints: ['t was multiplied by a, then u was added. Undo in reverse order.'], hints1: ['Subtract u from both sides, then divide both sides by a.'],
        work: ['V = u + at', 'Subtract u from both sides: V − u = at', 'Divide both sides by a: t = (V − u)/a'], show: 't = (V − u)/a' }
    ], o);
  }
};

S['f1.spin'] = {
  title: 'Tip speed and rpm, both ways', unit: 'f1',
  gen(r, o) {
    const k = pv('f1.spin', ['tip', 'rpm', 'dia'], o);
    const m = o && o.first ? { what: 'an airliner fan', D: [2.0, 3.0, 0.02], v: [340, 420], q: 10 } : pick(r, [
      { what: 'an airliner fan', D: [1.6, 3.2, 0.01], v: [320, 460], q: 10 },
      { what: 'a turbocharger compressor wheel', D: [0.04, 0.09, 0.001], v: [380, 540], q: 1000 },
      { what: 'a wind-turbine rotor', D: [80, 170, 0.5], v: [60, 90], q: 0.5 },
      { what: 'a core compressor’s first rotor', D: [0.5, 0.9, 0.005], v: [300, 450], q: 100 }]);
    const D = span(r, ...m.D), N = Math.max(m.q, Math.round(span(r, m.v[0], m.v[1], 1) * 60 / (PI * D) / m.q) * m.q), lap = PI * D, n = N / 60, v = lap * n;
    if (k === 'tip' && m.what === 'an airliner fan' && !(o && o.first) && r() < 0.5) {
      /* every fan has its own 100 % rpm, from a tip speed at 100 % of 370 to 430 m/s (GEnx-1B 378, CFM56-7B 420), and runs at 80 to 104 % of it */
      const N100 = Math.round(span(r, 370, 430, 1) * 60 / (PI * D) / 10) * 10, pct = Number(span(r, 80, 104, 0.1).toPrecision(3)), Np = pct / 100 * N100, np = Np / 60, vp = lap * np;
      return { ctx: `The flight deck shows N1 = ${sig(pct, 3)} % for an airliner fan ${sig(D)} m across. On this engine, 100 % N1 is ${sig(N100)} rpm. How fast does the fan tip move?`,
        givens: [['N1', pct, '%'], ['100 % N1', N100, 'rpm'], ['diameter D', D, 'm']],
        steps: [{ label: 'Speed in rpm', show: `${sig(pct, 3)} % × ${sig(N100)} rpm ÷ 100`, v: Np, unit: 'rpm', traps: [[pct * N100, 'A percentage is per hundred: divide by 100.']] },
                { label: 'One lap', show: `π × ${sig(D)} m`, v: lap, unit: 'm', traps: [[2 * lap, 'With the diameter, one lap is πD. 2π goes with the radius.']] },
                { label: 'Laps each second', show: `${sig(Np)} rev/min ÷ 60 s/min`, v: np, unit: 'rev/s' },
                { label: 'Tip speed', show: `${sig(lap)} m × ${sig(np)} rev/s`, v: vp, unit: 'm/s' }],
        ask: 'Tip speed v', ans: vp, unit: 'm/s', tol: rel(vp, 0.005),
        traps: [[vp * 60, '60 times too big: rpm is per minute, so divide by 60 s/min.'], [vp * 2, 'Twice the right value: with the diameter, one lap is πD, not 2πD.'], [pct / 60 * lap, 'N1 is a percentage, not rpm: turn it into rpm first (× 100 % speed ÷ 100).']],
        hints: ['First turn the N1 percentage into rpm. Then the tip speed as usual.', 'rpm = N1 % × 100 % speed ÷ 100; v = πD × rpm ÷ 60.'],
        sense: `Sound travels at about 340 m/s in still sea-level air. ${vp > 340 ? 'This tip moves faster than that.' : 'This tip moves slower than that.'}` }; }
    if (k === 'tip') return { ctx: `How fast does the tip of ${m.what} move? Diameter ${sig(D)} m, ${sig(N)} rpm.`,
      givens: [['diameter D', D, 'm'], ['speed N', N, 'rpm']],
      steps: [{ label: 'One lap', show: `π × ${sig(D)} m`, v: lap, unit: 'm', traps: [[2 * lap, 'With the diameter, one lap is πD. 2π goes with the radius.']] },
              { label: 'Laps each second', show: `${sig(N)} rev/min ÷ 60 s/min`, v: n, unit: 'rev/s', traps: [[N * 60, 'Divide: rpm ÷ 60 s/min gives laps per second.']] },
              { label: 'Tip speed', show: `${sig(lap)} m × ${sig(n)} rev/s`, v, unit: 'm/s' }],
      ask: 'Tip speed v', ans: v, unit: 'm/s', tol: rel(v, 0.005),
      traps: [[v * 60, '60 times too big: rpm is per minute, so divide by 60 s/min.'], [v * 2, 'Twice the right value: with the diameter, one lap is πD, not 2πD.'], [v / 60, '60 times too small: you divided by 60 twice.'], [v / PI, 'You left out π: one lap is π × D.']],
      hints: ['Speed is distance per time. How far does the tip go in one lap?', 'v = πD × N ÷ 60.'],
      sense: `Sound travels at about 340 m/s in still sea-level air. ${v > 340 ? 'This tip moves faster than that.' : 'This tip moves slower than that.'}` };
    if (k === 'rpm') { const vl = Math.round(v), nl = vl / lap, Nl = nl * 60;
      return { ctx: `The tip of ${m.what} (diameter ${sig(D)} m) must not go faster than ${sig(vl)} m/s. What is the highest rpm allowed?`,
        givens: [['diameter D', D, 'm'], ['tip-speed limit v', vl, 'm/s']],
        steps: [{ label: 'One lap', show: `π × ${sig(D)} m`, v: lap, unit: 'm' },
                { label: 'Laps each second', show: `${sig(vl)} m/s ÷ ${sig(lap)} m`, v: nl, unit: 'rev/s', traps: [[lap / vl, 'Wrong way up: laps = distance ÷ lap length.']] },
                { label: 'Laps each minute', show: `${sig(nl)} rev/s × 60 s/min`, v: Nl, unit: 'rpm' }],
        ask: 'Highest speed N', limit: 'max', ans: Nl, unit: 'rpm', tol: rel(Nl, 0.005),
        traps: [[nl, 'That is laps per second. × 60 s/min for rpm.'], [Nl / 2, 'Half the answer: with the diameter, one lap is πD, not 2πD.'], [Nl * 60, 'You multiplied by 60 twice.'], [Nl * PI, 'You left out π: one lap is π × D.']],
        hints: ['N = 60v ÷ (πD): the tip-speed formula turned round.', 'How many laps of πD fit in the limit each second? Then × 60.'],
        sense: 'Check backwards: π × D × N ÷ 60 should give the limit again.' }; }
    const Nd = N, vd = Math.round(v), nd = Nd / 60, lapd = vd / nd, Dd = lapd / PI;
    return { ctx: `A designer wants the tip of ${m.what} to move at ${sig(vd)} m/s at ${sig(Nd)} rpm. What diameter does that need?`,
      givens: [['tip speed v', vd, 'm/s'], ['speed N', Nd, 'rpm']],
      steps: [{ label: 'Laps each second', show: `${sig(Nd)} rev/min ÷ 60 s/min`, v: nd, unit: 'rev/s' },
              { label: 'One lap', show: `${sig(vd)} m/s ÷ ${sig(nd)} rev/s`, v: lapd, unit: 'm' },
              { label: 'Diameter', show: `${sig(lapd)} m ÷ π`, v: Dd, unit: 'm', traps: [[lapd / (2 * PI), 'That is the radius: one lap is πD, so D = lap ÷ π.']] }],
      ask: 'Diameter D', ans: Dd, unit: 'm', tol: rel(Dd, 0.005),
      traps: [[Dd / 2, 'That is the radius. The question asks for the diameter.'], [Dd * 60, '60 times too big: rpm is per minute, so divide by 60 s/min first.'], [Dd * PI, 'Divide by π: one lap is πD.']],
      hints: ['D = 60v ÷ (πN): the tip-speed formula turned round for D.', 'Laps each second first, then the lap length, then ÷ π.'],
      sense: 'Check backwards: π × D × N ÷ 60 should give the tip speed again.' };
  }
};

S['f1.angle'] = {
  title: 'Angles from two sides', unit: 'f1',
  gen(r, o) {
    const k = pv('f1.angle', ['atan', 'side', 'hyp'], o);
    if (k === 'atan') {
      const m = o && o.first ? 'fan' : pick(r, ['fan', 'comp', 'swim', 'drift']);
      const T = { fan: () => { const U = span(r, 300, 460, 0.5), C = span(r, 140, 200, 0.5); return { a: C, b: U, ctx: `At a fan blade tip the air flows in along the axis at ${sig(C)} m/s, and the blade moves across it at ${sig(U)} m/s. At what angle from the axis does the air meet the blade, as the blade sees it?`, g: [['axial speed Cx', C, 'm/s'], ['blade speed U', U, 'm/s']], op: 'U', ad: 'Cx' }; },
        comp: () => { const U = span(r, 220, 380, 0.5), C = span(r, 130, 190, 0.5); return { a: C, b: U, ctx: `In a compressor, the air arrives along the axis at ${sig(C)} m/s and the blade moves across it at ${sig(U)} m/s. At what angle from the axis does the blade see the air arrive?`, g: [['axial speed Cx', C, 'm/s'], ['blade speed U', U, 'm/s']], op: 'U', ad: 'Cx' }; },
        swim: () => { const a = span(r, 0.6, 1.6, 0.01), b = span(r, 0.3, 1.2, 0.01); return { a, b, ctx: `A swimmer heads straight across a river at ${sig(a)} m/s, and the current carries her downstream at ${sig(b)} m/s. At what angle from her heading does she really move?`, g: [['across', a, 'm/s'], ['current', b, 'm/s']], op: 'the current', ad: 'her speed across' }; },
        drift: () => { const a = span(r, 40, 75, 0.5), b = span(r, 5, 20, 0.5); return { a, b, ctx: `A light aircraft flies at ${sig(a)} m/s through the air, and a wind from the side, at right angles, carries it across its path at ${sig(b)} m/s. By what angle does its track over the ground drift from its heading?`, g: [['airspeed', a, 'm/s'], ['crosswind', b, 'm/s']], op: 'the crosswind', ad: 'the airspeed' }; } }[m]();
      const t = T.b / T.a, b = deg(Math.atan(t));
      return { ctx: T.ctx, givens: T.g, fig: { t: m === 'comp' ? 'fan' : m, a: T.a, b: T.b, ang: b, ask: 'ang' },
        steps: [{ label: 'tan of the angle', show: `opposite ÷ adjacent = ${sig(T.b)} ÷ ${sig(T.a)}`, v: t, unit: '', tol: Math.abs(t) * 0.005, traps: [[T.a / T.b, `Wrong way up: opposite is ${T.op}, adjacent is ${T.ad}.`]] },
                { label: 'The angle', show: `tan⁻¹(${sigz(t, 4)})`, v: b, unit: '°', traps: [[Math.atan(t), 'That is in radians. Set the calculator to degrees.']] }],
        ask: 'Angle', ans: b, unit: '°', tol: 0.2,
        traps: [[90 - b, `That is the other angle. Here the opposite side is ${T.op}, and the adjacent side is ${T.ad}.`], [Math.atan(t), 'That is in radians. Use degrees.'], [t, 'That is the tangent, a ratio. Undo it with tan⁻¹ to get the angle.']],
        hints: [`Draw the right triangle. Which side is opposite the angle, which is next to it?`, `angle = tan⁻¹(${T.op} ÷ ${T.ad}).`],
        sense: Math.abs(T.b - T.a) < 1e-9 ? 'The two sides are equal, so the angle is exactly 45°.' : `The opposite side is ${T.b > T.a ? 'longer than' : 'shorter than'} the adjacent one, so the angle is ${T.b > T.a ? 'more' : 'less'} than 45°.` };
    }
    if (k === 'side') {
      const m = pick(r, ['cross', 'climb']);
      if (m === 'cross') { const V = span(r, 5, 20, 0.1), a = pick(r, [20, 25, 30, 35, 40, 50, 55, 60, 65, 70]), c = V * Math.sin(rad(a));
        return { ctx: `The wind blows at ${sig(V)} m/s from ${a}° to one side of the runway. How big is the crosswind: the part of the wind across the runway?`,
          givens: [['wind', V, 'm/s'], ['angle from the runway', a, '°']], fig: { t: 'cross', a: V * Math.cos(rad(a)), b: c, ang: a, ask: 'opp' },
          steps: [{ label: 'sin of the angle', show: `sin ${a}°`, v: Math.sin(rad(a)), unit: '', tol4: true, traps: [[Math.cos(rad(a)), 'That is cos. The crosswind is opposite the angle: sin.']] },
                  { label: 'Crosswind', show: `${sig(V)} m/s × ${sigz(Math.sin(rad(a)), 4)}`, v: c, unit: 'm/s' }],
          ask: 'Crosswind', ans: c, unit: 'm/s', tol: rel(c, 0.01),
          traps: [[V * Math.cos(rad(a)), 'That is the headwind, along the runway (cos). The crosswind is across it, opposite the angle: sin.'], [V * Math.tan(rad(a)), 'Use sin: the wind is the long side, and opposite ÷ long side is sin.'], [V * Math.sin(a), 'Your calculator is in radians. Switch it to degrees.']],
          hints: ['The wind is the long side (hypotenuse). The crosswind is opposite the angle.', 'crosswind = wind × sin(angle).'],
          sense: `The crosswind is smaller than the wind itself, and ${a < 45 ? 'smaller' : 'larger'} than the headwind part, because the angle is ${a < 45 ? 'under' : 'over'} 45°.` }; }
      /* a steep climb: at an airliner's 3° to 8° sin and tan give the same answer, the runtime threw every such draw away, and no learner ever met this problem */
      const V = span(r, 120, 200, 0.5), g = span(r, 15, 40, 1), h = V * Math.sin(rad(g));
      return { ctx: `A fighter jet climbs at ${sig(V)} m/s along a path tilted ${sig(g)}° above the horizontal. How fast does it gain height?`,
        givens: [['speed along the path', V, 'm/s'], ['climb angle', g, '°']], fig: { t: 'climb', a: V * Math.cos(rad(g)), b: h, ang: g, ask: 'opp' },
        steps: [{ label: 'sin of the angle', show: `sin ${sig(g)}°`, v: Math.sin(rad(g)), unit: '', tol4: true },
                { label: 'Rate of climb', show: `${sig(V)} m/s × ${sigz(Math.sin(rad(g)), 4)}`, v: h, unit: 'm/s' }],
        ask: 'Rate of climb', ans: h, unit: 'm/s', tol: rel(h, 0.01),
        traps: [[V * Math.cos(rad(g)), 'That is the speed along the ground (cos). Height is opposite the angle: sin.'], [V * Math.sin(g), 'Your calculator is in radians. Switch it to degrees.'], [V * Math.tan(rad(g)), 'The path is the long side: opposite ÷ long side is sin.']],
        hints: ['The path is the long side. Height gained is opposite the climb angle.', 'rate of climb = speed × sin(angle).'],
        sense: `The angle is under 45°, so the jet gains height more slowly than it moves forward: here ${sigz(Math.sin(rad(g)) * 100, 2)} % of its speed goes into height.` };
    }
    const m = pick(r, ['fan', 'swim']);
    const a = m === 'fan' ? span(r, 140, 200, 0.5) : span(r, 0.6, 1.6, 0.01), b = m === 'fan' ? span(r, 300, 460, 0.5) : span(r, 0.3, 1.2, 0.01), W = Math.hypot(a, b);
    return { ctx: m === 'fan' ? `At a fan blade tip the air flows in along the axis at ${sig(a)} m/s, and the blade moves across it at ${sig(b)} m/s. How fast does the air meet the blade, as the blade sees it?` : `A swimmer heads straight across a river at ${sig(a)} m/s, and the current carries her downstream at ${sig(b)} m/s. How fast does she really move?`,
      givens: [[m === 'fan' ? 'axial speed Cx' : 'across', a, 'm/s'], [m === 'fan' ? 'blade speed U' : 'current', b, 'm/s']], fig: { t: m, a, b, ang: deg(Math.atan(b / a)), ask: 'hyp' },
      steps: [{ label: 'Each speed squared, then added', show: `${sig(a)}² + ${sig(b)}²`, v: a * a + b * b, unit: 'm²/s²', traps: [[(a + b) ** 2, 'Square each side first, then add.'], [a + b, 'You added the two speeds. They are at right angles, so square each one first, then add the squares.']] },
              { label: 'The long side', show: `√${sig(a * a + b * b)}`, v: W, unit: 'm/s', traps: [[a + b, 'You added the two speeds. At right angles they do not simply add: take the square root of the line above.']] }],
      ask: 'Speed', ans: W, unit: 'm/s', tol: rel(W, 0.005),
      traps: [[a + b, 'You added the two speeds. At right angles they do not simply add: the long side is √(a² + b²).'], [a * a + b * b, 'That is the square. Take the square root.'], [Math.abs(b - a), 'Add the squares, do not subtract the speeds.']],
      hints: ['The two speeds are at right angles: Pythagoras.', 'long side = √(a² + b²).'],
      sense: 'The long side is longer than either speed alone, and shorter than the two added together.' };
  }
};

K.add(S);
})();
