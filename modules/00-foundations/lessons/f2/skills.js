/* Jet Engine Academy · unit f2 skills (plan v2 §3): a rate from two readings, the slope at an instant, an area, an
   integral, two rates chained, and the power rule both ways in letters. Loaded after the runtime
   (kit/lesson/skills-runtime.js, which documents the problem format). Skill ids are frozen once merged.
   Every draw is built from rounded givens, so the working shown reproduces its result; test/skills.mjs works each one by every
   taught route, from the numbers as printed; ESN 011 is one machine of many.
   gen(r, o): o.first gives the Watch-like problem, used for the worked and guided items.
   f2.derive: m 'sub' = differentiate, m 'alg' = integrate. The shared method lines exist only for solve / sub / alg
   (kit/lesson/practice.js); LOG.md asks for lines of their own (f2-KCR-1). */
(function () {
'use strict';
const K = window.JetSkillsRT;
const { PI, sig, pick, cycle, span, rel } = K;
const S = {};
const BACK = 'modules/00-foundations/lessons/f2/index.html';
const pv = (key, a, o) => { if (o && o.first) { K.LASTV = key + ':0'; K.LASTN = a.length; return a[0]; } return cycle(key, a); };
const rnd = (v, q) => Math.round(v / q) * q;
/* A number skill's draw: the variant first, then numbers until the draw is sound. A slip must never be marked right, so no
   trap may equal its target or lie within twice its tolerance, in the final box or in a step's box (the shared runtime skips an
   exact match and then drops the trap: f2-KCR-5). The page's own tolerances: practice.js stepTol, skills-runtime.js sf3. */
const fig3 = v => 0.5 * 10 ** (Math.floor(Math.log10(Math.abs(v))) - 2), clear = (traps, v, tol) => (traps || []).every(([t]) => Math.abs(t - v) > 2 * tol && Math.abs(+t.toPrecision(3) - v) > 1.5 * tol);
/* Rounding on the way is never punished: three products kept to 3 figures move an answer by at most 1.5 % (TOL). A variant that
   subtracts two large numbers can lose more: TOL2, and a draw whose own 3-figure working (rough) would still miss is redrawn. */
const TOL = 0.015, TOL2 = 0.02, three = v => +v.toPrecision(3);
const sound = p => (!p.within || (p.ans >= p.within[0] && p.ans <= p.within[1])) && (p.rough || []).every(x => Math.abs(x - p.ans) <= p.tol && Math.abs(three(x) - p.ans) <= p.tol) && clear(p.traps, p.ans, Math.max(p.tol, fig3(p.ans))) && p.steps.slice(0, -1).every(s => clear(s.traps, s.v, s.tol || 0.01 * Math.abs(s.v)));
/* The working a learner reads must give the result it shows. A line that uses an in-between value has show and work as functions of
   q, the way that value is written: 4 figures, or as many more as the line needs for its own printed result, at most 6; a draw that needs more is redrawn. */
const whole = v => Math.abs(v) >= 10 && Math.abs(v - Math.round(v)) < 1e-9, last = v => (whole(v) ? 1 : 10 ** -Math.max(0, Math.min(6, 3 - Math.floor(Math.log10(Math.abs(v)))))), gives = (x, v) => Math.abs(x - +sig(v, whole(v) ? 12 : 4).replace(/,/g, '')) <= 0.5001 * last(v);   // last: one step of the last digit printed
const written = s => { if (typeof s.show !== 'function') return true; const { show, work } = s; let n = 4; while (n < 7 && !gives(work(v => +sig(v, n).replace(/,/g, '')), s.v)) n++; s.show = show(v => sig(v, n)); delete s.work; return n < 7; };
const FOUR = ' Keep at least 4 figures until the last step.';
const drawn = (key, kinds, make) => (r, o) => { const k = pv(key, kinds, o); let p; for (let n = 0; n < 500; n++) { p = make(k, r, o); if (p.steps.map(written).every(Boolean) && sound(p)) break; } if (p.steps.length > 1) p.ctx += FOUR; return p; };
const an = (r, o, list) => (o && o.first ? list[0] : pick(r, list));

/* ---------- 1 · average rate from two readings ---------- */
S['f2.rate'] = {
  title: 'Average rate from two readings', unit: 'f2', back: BACK,
  gen: drawn('f2.rate', ['fuel', 'spool', 'heat', 'climb', 'oil'], (k, r, o) => {
    if (k === 'fuel') {
      const m = an(r, o, [{ what: 'One engine of an airliner in cruise', lo: 0.48, hi: 0.95, q: 1, m0: [9000, 26000] }, { what: 'A turboprop engine in cruise', lo: 0.08, hi: 0.15, q: 0.5, m0: [900, 2400] }, { what: 'A helicopter engine in forward flight', lo: 0.06, hi: 0.14, q: 0.5, m0: [500, 1000] }, { what: 'A business-jet engine in cruise', lo: 0.07, hi: 0.2, q: 0.5, m0: [1200, 3000] }]);
      const t1 = span(r, 5, 30, 1), dt = span(r, 20, 60, 1), t2 = t1 + dt, M1 = span(r, m.m0[0], m.m0[1], 5), dM = rnd(span(r, m.lo, m.hi, 0.001) * dt * 60, m.q), M2 = M1 - dM, s = dt * 60, w = dM / s;
      return { ctx: `${m.what}: its fuel gauge reads ${sig(M1, 5)} kg at ${t1} min and ${sig(M2, 5)} kg at ${t2} min. What is its average fuel flow in between, in kg/s?`,
        givens: [['first reading', M1, 'kg', `${sig(M1, 5)} kg`], ['second reading', M2, 'kg', `${sig(M2, 5)} kg`], ['earlier time', t1, 'min'], ['later time', t2, 'min']],
        steps: [{ label: 'Fuel gone', show: `${sig(M1, 5)} kg − ${sig(M2, 5)} kg`, v: dM, unit: 'kg' },
                { label: 'Time between', show: `(${t2} − ${t1}) min × 60 s/min`, v: s, unit: 's', traps: [[dt, 'That is in minutes. Multiply by 60 s/min.'], [t2 * 60, 'Use the time between the readings, not the clock time of the second one.']] },
                { label: 'Average flow', show: `${sig(dM)} kg ÷ ${sig(s)} s`, v: w, unit: 'kg/s', traps: [[s / dM, 'Wrong way up: kilograms go on top.']] }],
        ask: 'Average flow', ans: w, unit: 'kg/s', tol: rel(w, TOL),
        traps: [[dM / dt, 'That is kilograms per minute. Divide by the time in seconds.'], [dM / (t2 * 60), 'Divide by the time between the readings, not by the second clock time.'], [s / dM, 'Wrong way up: kilograms go on top, seconds underneath.'], [M2 / (t2 * 60), 'Use the change in the fuel, not what is left.']],
        hints: ['Rate = change in fuel ÷ time between the readings.', 'Minutes × 60 s/min = seconds. Then kg ÷ s = kg/s.'],
        sense: 'An airliner engine in cruise burns around half a kilogram to a kilogram each second; a small engine burns about 0.06 to 0.2 kg.' };
    }
    if (k === 'spool') {
      const m = pick(r, [{ what: 'An airliner engine’s core speeds up for a go-around', a: [6500, 8000], d: [3000, 5000], t: [4, 8], q: 10 }, { what: 'A helicopter engine’s gas generator speeds up', a: [25000, 30000], d: [9000, 14000], t: [2.5, 6], q: 50 }, { what: 'A turbocharger spools up', a: [30000, 60000], d: [40000, 90000], t: [0.8, 2.4], q: 100 }, { what: 'A power-station gas turbine is cranked up to speed', a: [600, 900], d: [1500, 2100], t: [180, 480], q: 10 }]);
      const N1 = span(r, m.a[0], m.a[1], m.q), dN = span(r, m.d[0], m.d[1], m.q), N2 = N1 + dN, dt = span(r, m.t[0], m.t[1], m.t[1] > 100 ? 5 : 0.1), a = dN / dt;
      return { ctx: `${m.what}: from ${sig(N1, 6)} rpm to ${sig(N2, 6)} rpm in ${sig(dt)} s. How fast does its speed rise, on average, in rpm per second?`,
        givens: [['first speed', N1, 'rpm', `${sig(N1, 6)} rpm`], ['last speed', N2, 'rpm', `${sig(N2, 6)} rpm`], ['time', dt, 's']],
        steps: [{ label: 'Speed gained', show: `${sig(N2, 6)} rpm − ${sig(N1, 6)} rpm`, v: dN, unit: 'rpm' }, { label: 'Average rate', show: `${sig(dN)} rpm ÷ ${sig(dt)} s`, v: a, unit: 'rpm/s', traps: [[dN * dt, 'Divide by the time: rpm ÷ s = rpm/s.']] }],
        ask: 'Average rate', ans: a, unit: 'rpm/s', tol: rel(a, TOL),
        traps: [[N2 / dt, 'It was already turning: use the speed gained, not the last speed.'], [dN * dt, 'Divide by the time: rpm ÷ s = rpm/s.'], [dt / dN, 'Wrong way up: rpm on top, seconds underneath.'], [dN / dt / 60, 'No factor of 60 here: the speed stays in rpm and the time is in seconds.']],
        hints: ['Rate = change in speed ÷ time taken.', 'rpm ÷ s = rpm/s: the speed gained each second.'],
        sense: 'An airliner engine’s core gains about 375 to 1,250 rpm each second, and small rotors gain 1,500 or more. A big power-station rotor gains only about 3 to 12.' };
    }
    if (k === 'heat') {
      const m = pick(r, [{ what: 'A turbine blade during engine start', a: [20, 60], d: [380, 620], t: [15, 45] }, { what: 'A turbine disc’s rim after take-off power is set', a: [250, 320], d: [180, 310], t: [60, 180] }, { what: 'A combustor liner when the fuel lights', a: [80, 200], d: [400, 650], t: [4, 12] }, { what: 'A car’s brake disc in a hard stop', a: [30, 90], d: [180, 350], t: [3, 7] }]);
      const A = span(r, m.a[0], m.a[1], 1), d = span(r, m.d[0], m.d[1], 1), B = A + d, dt = span(r, m.t[0], m.t[1], m.t[1] < 20 ? 0.1 : 1), w = d / dt;
      return { ctx: `${m.what}: the metal goes from ${A} °C to ${B} °C in ${sig(dt)} s. How fast does it warm up, on average, in K/s? (A rise of 1 °C is a rise of 1 K.)`,
        givens: [['first temperature', A, '°C'], ['last temperature', B, '°C'], ['time', dt, 's']],
        steps: [{ label: 'Temperature rise', show: `${B} °C − ${A} °C`, v: d, unit: 'K' }, { label: 'Average rate', show: `${sig(d)} K ÷ ${sig(dt)} s`, v: w, unit: 'K/s', traps: [[d * dt, 'Divide by the time: K ÷ s = K/s.']] }],
        ask: 'Warming rate', ans: w, unit: 'K/s', tol: rel(w, TOL),
        traps: [[B / dt, 'It was already warm: use the rise, not the last temperature.'], [(d + 273.15) / dt, 'A rise is the same number in K and in °C. Do not add 273.'], [d * dt, 'Divide by the time: K ÷ s = K/s.'], [dt / d, 'Wrong way up: kelvin on top, seconds underneath.']],
        hints: ['Rate = temperature rise ÷ time taken.', 'A rise of 1 °C is a rise of 1 K, so the answer is in K/s.'],
        sense: 'A turbine disc’s rim warms by about 1 to 5 K each second; a blade, a liner or a brake disc by about 8 to 160. In an engine, fast warming uses up the metal’s life.' };
    }
    if (k === 'climb') {
      const m = pick(r, [{ what: 'An airliner', a: [600, 2400], v: [9.1, 15.9], s: '9 to 16' }, { what: 'A light propeller aircraft', a: [150, 900], v: [2.6, 4.9], s: '2.5 to 5' }, { what: 'A business jet', a: [900, 3000], v: [14.1, 21.9], s: '14 to 22' }, { what: 'A helicopter', a: [100, 600], v: [4.1, 7.9], s: '4 to 8' }]);
      const h1 = span(r, m.a[0], m.a[1], 10), dt = span(r, 2, 9, 0.5), d = rnd(span(r, m.v[0], m.v[1], 0.1) * dt * 60, 10), h2 = h1 + d, s = dt * 60, w = d / s;
      return { ctx: `${m.what} climbs from ${sig(h1, 5)} m to ${sig(h2, 5)} m in ${sig(dt)} min. What is its average climb rate, in m/s?`,
        givens: [['first height', h1, 'm', `${sig(h1, 5)} m`], ['last height', h2, 'm', `${sig(h2, 5)} m`], ['time', dt, 'min']],
        steps: [{ label: 'Height gained', show: `${sig(h2, 5)} m − ${sig(h1, 5)} m`, v: d, unit: 'm' }, { label: 'Time', show: `${sig(dt)} min × 60 s/min`, v: s, unit: 's' }, { label: 'Climb rate', show: `${sig(d)} m ÷ ${sig(s)} s`, v: w, unit: 'm/s' }],
        ask: 'Climb rate', ans: w, unit: 'm/s', tol: rel(w, TOL),
        traps: [[d / dt, 'That is metres per minute. Divide by the time in seconds.'], [h2 / s, 'It did not start from the ground: use the height gained.'], [s / d, 'Wrong way up: metres on top, seconds underneath.']],
        hints: ['Rate = height gained ÷ time taken.', 'Turn the minutes into seconds first: × 60 s/min.'],
        sense: `${m.what} climbs at about ${m.s} m/s.` };
    }
    const m = pick(r, [{ what: 'An airliner engine', a: [16, 24], w: [0.1, 0.35], t: [5, 13] }, { what: 'A turboprop engine', a: [9, 14], w: [0.08, 0.3], t: [4, 9] }, { what: 'A business-jet engine', a: [7, 11], w: [0.05, 0.25], t: [4, 8] }]);
    const A = span(r, m.a[0], m.a[1], 0.1), dt = span(r, m.t[0], m.t[1], 0.5), d = Math.max(0.3, rnd(span(r, m.w[0], m.w[1], 0.01) * dt, 0.1)), B = A - d, w = d / dt;
    return { ctx: `${m.what} starts a flight with ${sig(A)} L of oil. After ${sig(dt)} h it has ${sig(B)} L. What is its average oil use, in litres per hour?`,
      givens: [['oil at the start', A, 'L'], ['oil at the end', B, 'L'], ['time', dt, 'h']],
      steps: [{ label: 'Oil used', show: `${sig(A)} L − ${sig(B)} L`, v: d, unit: 'L' }, { label: 'Average use', show: `${sig(d)} L ÷ ${sig(dt)} h`, v: w, unit: 'L/h' }],
      ask: 'Oil use', ans: w, unit: 'L/h', tol: rel(w, TOL),
      traps: [[B / dt, 'Use the oil that has gone, not the oil that is left.'], [A / dt, 'Use the oil that has gone, not what it started with.'], [dt / d, 'Wrong way up: litres on top, hours underneath.'], [d / (dt * 60), 'That is litres per minute. The question asks for litres per hour.']],
      hints: ['Rate = oil used ÷ time taken.', 'Litres ÷ hours = L/h. No conversion is needed.'],
      sense: 'A healthy engine uses well under half a litre of oil an hour. A sudden change in this rate is a warning.' };
  })
};

/* ---------- 2 · slope at an instant ---------- */
S['f2.slope'] = {
  title: 'Slope at an instant with the power rule', unit: 'f2', back: BACK,
  gen: drawn('f2.slope', ['burn', 'turns', 'runway', 'run-up', 'now'], (k, r, o) => {
    if (k === 'burn') {
      const m = an(r, o, [{ what: 'An airliner engine in the climb', a: [1.8, 3], T: 1200 }, { what: 'A business-jet engine in the climb', a: [0.35, 0.6], T: 1000 }, { what: 'A fighter engine in a fast climb', a: [2, 3.2], T: 240 }]);
      const a = span(r, m.a[0], m.a[1], 0.01), q = m.T < 500 ? 0.0001 : 0.00001, c = Math.max(3 * q, rnd(a * span(r, 0.18, 0.28, 0.01) / m.T, q)), t = span(r, 0.35 * m.T, 0.8 * m.T, 10), g = 2 * c * t, w = a - g;
      return { ctx: `${m.what} has burned m = ${sig(a)}t − ${sig(c)}t² kilograms of fuel, with t in seconds. What is its fuel flow at t = ${sig(t)} s?`,
        givens: [['number in front of t', a, 'kg/s'], ['number in front of t²', c, 'kg/s²'], ['time t', t, 's']],
        steps: [{ label: 'Slope of the t² term', show: `2 × ${sig(c)} kg/s² × ${sig(t)} s`, v: g, unit: 'kg/s', traps: [[c * t, 'The power 2 comes down in front: 2ct.'], [c * t * t, 'The power goes down by one: t² becomes 2t.']] },
                { label: 'Fuel flow', show: q => `${sig(a)} kg/s − ${q(g)} kg/s`, work: q => a - q(g), v: w, unit: 'kg/s' }],
        ask: 'Fuel flow', ans: w, unit: 'kg/s', tol: rel(w, TOL),
        traps: [[a - c * t, 'That is the average flow since the start, or a missing 2: the slope of t² is 2t.'], [a * t - c * t * t, 'That is the fuel burned, in kilograms. The flow is its slope.'], [a + g, 'Keep the minus sign: the second term takes away.'], [g, 'Keep the first term too: its slope is the number in front of t.']],
        hints: ['Flow = slope of m. Take the terms one at a time.', 'The slope of t is 1, and the slope of t² is 2t.'],
        sense: `The flow at this moment must be less than ${sig(a)} kg/s, the flow at the start, because the second term takes away.` };
    }
    if (k === 'turns') {
      const m = pick(r, [{ what: 'An engine’s core rotor', b: [2, 5], t: [10, 25], q: 0.1 }, { what: 'A turbocharger wheel', b: [250, 600], t: [0.6, 1.6], q: 10 }, { what: 'A helicopter’s main rotor', b: [0.05, 0.12], t: [18, 35], q: 0.005 }, { what: 'A big fan on a test stand', b: [0.8, 2], t: [8, 18], q: 0.05 }]);
      const b = span(r, m.b[0], m.b[1], m.q), t = span(r, m.t[0], m.t[1], m.t[1] < 3 ? 0.05 : 0.5), n = 2 * b * t, N = n * 60;
      return { ctx: `${m.what} starts from rest. After t seconds it has made ${sig(b)}t² turns. How fast is it turning at t = ${sig(t)} s, in rpm?`,
        givens: [['number in front of t²', b, 'rev/s²'], ['time t', t, 's']],
        steps: [{ label: 'Turns each second', show: `2 × ${sig(b)} rev/s² × ${sig(t)} s`, v: n, unit: 'rev/s', traps: [[b * t, 'The power 2 comes down in front: 2bt.'], [b * t * t, 'That is the number of turns so far. The speed is its slope.']] }, { label: 'Speed', show: q => `${q(n)} rev/s × 60 s/min`, work: q => q(n) * 60, v: N, unit: 'rpm', traps: [[n / 60, 'Multiply: a minute holds 60 seconds, so there are more turns in it.']] }],
        ask: 'Speed', ans: N, unit: 'rpm', tol: rel(N, TOL),
        traps: [[n, 'That is turns per second. Multiply by 60 for rpm.'], [N / 2, 'The slope of t² is 2t: the power 2 comes down in front.'], [b * t * t, 'That is the number of turns so far. The speed is its slope.'], [b * t * t * 60, 'Take the slope first: t² becomes 2t.']],
        hints: ['Turns each second = slope of the turns. The slope of t² is 2t.', 'Then × 60 s/min gives rpm.'],
        sense: 'Starting from rest with a steady push, the speed now is twice the average speed so far.' };
    }
    if (k === 'runway') {
      const m = pick(r, [{ what: 'An airliner', b: [0.8, 1.2], u: [3, 9], t: [12, 28] }, { what: 'A business jet', b: [1.3, 1.9], u: [3, 9], t: [8, 18] }, { what: 'A light propeller aircraft', b: [0.8, 1.2], u: [2, 5], t: [6, 12] }, { what: 'A fighter with its afterburner lit', b: [2.5, 3.7], u: [4, 10], t: [6, 10] }]);
      const b = span(r, m.b[0], m.b[1], 0.01), u = span(r, m.u[0], m.u[1], 0.5), t = span(r, m.t[0], m.t[1], 0.5), g = 2 * b * t, v = u + g;
      return { ctx: `${m.what} rolls on to the runway and accelerates. After t seconds it has covered s = ${sig(u)}t + ${sig(b)}t² metres. How fast is it going at t = ${sig(t)} s?`,
        givens: [['number in front of t', u, 'm/s'], ['number in front of t²', b, 'm/s²'], ['time t', t, 's']],
        steps: [{ label: 'Slope of the t² term', show: `2 × ${sig(b)} m/s² × ${sig(t)} s`, v: g, unit: 'm/s', traps: [[b * t, 'The power 2 comes down in front: 2bt.']] }, { label: 'Speed', show: q => `${sig(u)} m/s + ${q(g)} m/s`, work: q => u + q(g), v, unit: 'm/s' }],
        ask: 'Speed', ans: v, unit: 'm/s', tol: rel(v, TOL),
        traps: [[u + b * t, 'That is the average speed so far, or a missing 2: the slope of t² is 2t.'], [u * t + b * t * t, 'That is the distance covered. The speed is its slope.'], [g, 'It was already rolling: add the slope of the first term.'], [u * t + g, 'The slope of the first term is only the number in front of t.']],
        hints: ['Speed = slope of the distance. Take the terms one at a time.', 'The slope of t is 1, and the slope of t² is 2t.'],
        sense: 'Aircraft leave the ground at about 30 m/s (light aircraft) to 85 m/s (airliners), so a take-off run should give a speed up to about that.' };
    }
    if (k === 'now') {   // the wrong belief again: the average so far is printed, and is not the rate at this moment
      const m = pick(r, [{ what: 'An airliner engine in the climb', a: [1.8, 3], T: 1200, fuel: 1 }, { what: 'A business-jet engine in the climb', a: [0.35, 0.6], T: 1000, fuel: 1 }, { what: 'An airliner on the runway', a: [3, 9], b: [0.8, 1.2], t: [14, 28] }, { what: 'A light propeller aircraft on the runway', a: [2, 5], b: [0.8, 1.2], t: [6, 12] }]);
      const u = m.fuel ? 'kg/s' : 'm/s', U = m.fuel ? 'kg' : 'm', sg = m.fuel ? -1 : 1, a = span(r, m.a[0], m.a[1], m.fuel ? 0.01 : 0.5), c = m.fuel ? Math.max(0.00003, rnd(a * span(r, 0.2, 0.3, 0.01) / m.T, 0.00001)) : span(r, m.b[0], m.b[1], 0.01), t = m.fuel ? span(r, 0.4 * m.T, 0.8 * m.T, 10) : span(r, m.t[0], m.t[1], 0.5);
      const g = 2 * c * t, w = a + sg * g, M = a * t + sg * c * t * t, av = M / t, S = m.fuel ? '−' : '+', L = m.fuel ? 'm' : 's';
      return { ctx: `${m.what} has ${m.fuel ? 'burned' : 'covered'} ${L} = ${sig(a)}t ${S} ${sig(c)}t² ${m.fuel ? 'kilograms of fuel' : 'metres'} after t seconds. At t = ${sig(t)} s that is ${sig(M)} ${U} so far, an average of ${sig(av)} ${u}. ${m.fuel ? 'What is its fuel flow' : 'How fast is it going'} at that moment?`,
        givens: [['number in front of t', a, u], ['number in front of t²', c, `${u}²`], ['time t', t, 's'], ['total so far', M, U, sig(M)], ['average so far', av, u, sig(av)]],
        steps: [{ label: 'Slope of the t² term', show: `2 × ${sig(c)} ${u}² × ${sig(t)} s`, v: g, unit: u, traps: [[c * t, 'The power 2 comes down in front: 2 × the number × t.']] }, { label: m.fuel ? 'Fuel flow' : 'Speed', show: q => `${sig(a)} ${u} ${S} ${q(g)} ${u}`, work: q => a + sg * q(g), v: w, unit: u }],
        ask: m.fuel ? 'Fuel flow' : 'Speed', ans: w, unit: u, tol: rel(w, TOL),
        traps: [[av, 'That is the average so far, not the rate at this moment. Take the slope at t: the slope of t² is 2t, not t.'], [M, `That is the total so far, in ${m.fuel ? 'kilograms' : 'metres'}. The rate is its slope.`], [a - sg * g, `Keep the sign of the second term: it ${m.fuel ? 'takes away' : 'adds'}.`], [g, 'Keep the first term too: its slope is the number in front of t.']],
        hints: ['The question asks for one moment, so you need the slope there. Do you need every number given?', 'The slope of t is 1, and the slope of t² is 2t.'],
        sense: m.fuel ? 'The flow keeps falling, so the flow now is below the average so far.' : 'It keeps speeding up, so its speed now is above the average so far.' };
    }
    const m = pick(r, [{ what: 'An airliner engine’s core accelerates', a: [6500, 8000], d: [3500, 5000], T: [6, 9], q: 10 }, { what: 'A small helicopter engine accelerates', a: [26000, 30000], d: [10000, 14000], T: [3, 6], q: 100 }, { what: 'A turboprop’s gas generator accelerates', a: [20000, 24000], d: [9000, 13000], T: [4, 7], q: 100 }]);
    const N0 = span(r, m.a[0], m.a[1], m.q), T = span(r, m.T[0], m.T[1], 0.5), d = span(r, m.d[0], m.d[1], m.q), b = rnd(3 * d / T / T, 1), c = rnd(2 * b / (3 * T), 2 * b / (3 * T) < 999 ? 0.1 : 1), t = rnd(T * span(r, 0.25, 0.65, 0.05), 0.1), g1 = 2 * b * t, g2 = 3 * c * t * t, w = g1 - g2;
    return { ctx: `${m.what}. Its speed is N = ${sig(N0, 6)} + ${sig(b)}t² − ${sig(c)}t³ rpm, with t in seconds, for the first ${sig(T)} s. How fast is N rising at t = ${sig(t)} s?`,
      givens: [['speed at the start', N0, 'rpm', `${sig(N0, 6)} rpm`], ['number in front of t²', b, 'rpm/s²'], ['number in front of t³', c, 'rpm/s³'], ['time t', t, 's']],
      steps: [{ label: 'Slope of the t² term', show: `2 × ${sig(b)} rpm/s² × ${sig(t)} s`, v: g1, unit: 'rpm/s', traps: [[b * t, 'The power 2 comes down in front.']] }, { label: 'Slope of the t³ term', show: `3 × ${sig(c)} rpm/s³ × (${sig(t)} s)²`, v: g2, unit: 'rpm/s', traps: [[c * t * t, 'The power 3 comes down in front: 3t².'], [3 * c * t, 'The new power is 2: t³ becomes 3t².']] }, { label: 'Rise in N', show: q => `${q(g1)} rpm/s − ${q(g2)} rpm/s`, work: q => q(g1) - q(g2), v: w, unit: 'rpm/s' }],
      ask: 'Rise in N', ans: w, unit: 'rpm/s', rough: [(q => q(g1) - q(q(3 * c) * q(t * t)))(three)], tol: rel(w, TOL2),
      traps: [[N0 + w, 'The start speed never changes, so its slope is 0.'], [N0 + b * t * t - c * t ** 3, 'That is the speed N itself. The question asks how fast it rises.'], [g1, 'The t³ term has a slope too: 3t² times its number.'], [g1 + g2, 'Keep the minus sign of the t³ term.'], [b * t - c * t * t, 'The powers come down in front: 2 for t², 3 for t³.']],
      hints: ['Take the terms one at a time. A plain number has slope 0.', 'The slope of t² is 2t, and the slope of t³ is 3t².'],
      sense: `The rise is quickest in the middle of the run-up and fades to about nothing at ${sig(T)} s, when the engine reaches its new speed.` };
  })
};

/* ---------- 3 · a rate added up as an area ---------- */
S['f2.area'] = {
  title: 'Add up a rate as an area', unit: 'f2', back: BACK,
  gen: drawn('f2.area', ['slope', 'steps', 'stop', 'speed'], (k, r, o) => {
    if (k === 'slope') {
      const m = an(r, o, [{ what: 'An airliner engine in the climb: its fuel flow', a: [1.8, 3], f: [0.4, 0.6], t: [900, 1500], q: 0.05, qt: 10, of: 'fuel' }, { what: 'A test-bed engine being throttled back: its fuel flow', a: [0.8, 2.8], f: [0.2, 0.6], t: [20, 90], q: 0.05, qt: 1, of: 'fuel' }, { what: 'A turbine’s cooling air as the engine slows down: its flow', a: [4, 12], f: [0.4, 0.7], t: [8, 40], q: 0.1, qt: 1, of: 'air' }, { what: 'A cooling-water pump being shut down slowly: its flow', a: [20, 90], f: [0.2, 0.6], t: [30, 120], q: 1, qt: 1, of: 'water' }]);
      const A = span(r, m.a[0], m.a[1], m.q), B = Math.max(m.q, rnd(A * span(r, m.f[0], m.f[1], 0.01), m.q)), t = span(r, m.t[0], m.t[1], m.qt), h = (A + B) / 2, M = h * t;
      return { ctx: `${m.what} falls in a straight line from ${sig(A)} kg/s to ${sig(B)} kg/s over ${sig(t)} s. How much ${m.of} flows in that time?`,
        givens: [['flow at the start', A, 'kg/s'], ['flow at the end', B, 'kg/s'], ['time', t, 's']],
        steps: [{ label: 'Average flow', show: `(${sig(A)} + ${sig(B)}) kg/s ÷ 2`, v: h, unit: 'kg/s', traps: [[A + B, 'Halve the sum: the average is halfway between.']] }, { label: 'Mass', show: q => `${q(h)} kg/s × ${sig(t)} s`, work: q => q(h) * t, v: M, unit: 'kg' }],
        ask: 'Mass', ans: M, unit: 'kg', tol: rel(M, TOL),
        traps: [[A * t, 'That holds the starting flow all the way. Use the average height.'], [B * t, 'That uses the lowest flow all the way. Use the average height.'], [(A + B) * t, 'Halve it: the average height is the sum of the two ends ÷ 2.'], [(A - B) / 2 * t, 'That is only the triangle on top. Add the rectangle under it.'], [h, 'That is the average flow. Multiply by the time.']],
        hints: ['The mass is the area under the flow line. The top slopes in a straight line, so use the average height.', 'Average height = (start + end) ÷ 2. Then kg/s × s = kg.'],
        sense: `The answer lies between two rectangles: ${sig(B)} kg/s all the way (too little) and ${sig(A)} kg/s all the way (too much).` };
    }
    if (k === 'steps') {
      const m = pick(r, [{ what: 'An airliner engine burns', a: [2, 3.4], ta: [60, 150], b: [0.5, 0.9], tb: [30, 90], q: 0.05, on: 'at take-off', then: 'in cruise' }, { what: 'A fighter engine burns', a: [3.5, 5.5], ta: [30, 90], b: [0.6, 1.1], tb: [10, 40], q: 0.05, on: 'with its afterburner lit', then: 'with it off' }, { what: 'A helicopter engine burns', a: [0.12, 0.2], ta: [120, 300], b: [0.06, 0.1], tb: [20, 60], q: 0.005, on: 'in a hover', then: 'in forward flight' }]);
      const A = span(r, m.a[0], m.a[1], m.q), ta = span(r, m.ta[0], m.ta[1], 5), B = span(r, m.b[0], m.b[1], m.q), tb = span(r, m.tb[0], m.tb[1], 1), sb = tb * 60, m1 = A * ta, m2 = B * sb, M = m1 + m2;
      return { ctx: `${m.what} ${sig(A)} kg/s ${m.on} for ${ta} s, then ${sig(B)} kg/s ${m.then} for ${tb} min. How much fuel is that in all?`,
        givens: [['first flow', A, 'kg/s'], ['time at the first flow', ta, 's'], ['second flow', B, 'kg/s'], ['time at the second flow', tb, 'min']],
        steps: [{ label: 'First rectangle', show: `${sig(A)} kg/s × ${ta} s`, v: m1, unit: 'kg' }, { label: 'Second rectangle', show: `${sig(B)} kg/s × ${tb} min × 60 s/min`, v: m2, unit: 'kg', traps: [[B * tb, 'The minutes must become seconds: × 60 s/min.']] }, { label: 'Total fuel', show: q => `${q(m1)} kg + ${q(m2)} kg`, work: q => q(m1) + q(m2), v: M, unit: 'kg' }],
        ask: 'Total fuel', ans: M, unit: 'kg', tol: rel(M, TOL),
        traps: [[m1 + B * tb, 'The second time is in minutes. Turn it into seconds first.'], [m2, 'Add the first rectangle too.'], [m1, 'Add the second rectangle too.'], [(A + B) / 2 * (ta + sb), 'The two times differ, so the flows do not average like that. Add two rectangles.']],
        hints: ['Two steady flows make two rectangles. Fuel = the two areas added.', 'kg/s × s = kg, so turn the minutes into seconds.'],
        sense: 'A short time at high power can cost as much fuel as many minutes of quiet flight, so check both parts are there.' };
    }
    if (k === 'stop') {
      const m = pick(r, [{ what: 'An airliner engine’s core is shut down', N: [6000, 8000], t: [60, 150], q: 100 }, { what: 'A turbocharger loses its exhaust gas', N: [60000, 140000], t: [15, 45], q: 1000 }, { what: 'A power-station turbine is shut down', N: [3000, 3600], t: [600, 1500], q: 600 }, { what: 'A big fan is shut down', N: [600, 1000], t: [60, 140], q: 10 }]);
      const N = span(r, m.N[0], m.N[1], m.q), t = span(r, m.t[0], m.t[1], 5), n = N / 60, R = n * t / 2;
      return { ctx: `${m.what} at ${sig(N, 6)} rpm. Its speed falls in a straight line to zero in ${sig(t)} s. How many turns does it make before it stops?`,
        givens: [['speed at the start', N, 'rpm', `${sig(N, 6)} rpm`], ['time to stop', t, 's']],
        steps: [{ label: 'Turns each second', show: `${sig(N, 6)} rpm ÷ 60 s/min`, v: n, unit: 'rev/s', traps: [[N * 60, 'Divide: a second is shorter than a minute, so it holds fewer turns.']] }, { label: 'Turns', show: q => `${q(n)} rev/s × ${sig(t)} s ÷ 2`, work: q => q(n) * t / 2, v: R, unit: 'turns', traps: [[n * t, 'The area is a triangle: halve it.']] }],
        ask: 'Turns', ans: R, unit: 'turns', tol: rel(R, TOL),
        traps: [[2 * R, 'That is the whole rectangle. The speed falls to zero, so the area is a triangle: halve it.'], [N * t / 2, 'rpm × s does not give turns. Turn rpm into turns per second first: ÷ 60.'], [N * t, 'Two things: ÷ 60 for turns per second, and ÷ 2 for a triangle.']],
        hints: ['Turns = the area under the speed line, which is a triangle.', 'rpm ÷ 60 = turns each second. Then height × time ÷ 2.'],
        sense: 'The answer is half the turns it would make if it kept its full speed for the same time.' };
    }
    const m = pick(r, [{ what: 'An airliner brakes on the runway', a: [60, 75], b: [8, 15], d: [1.5, 2.6] }, { what: 'A business jet brakes on the runway', a: [48, 60], b: [6, 12], d: [1.8, 3] }, { what: 'A high-speed train slows down', a: [70, 85], b: [25, 45], d: [0.55, 0.9] }, { what: 'A light aircraft brakes on the runway', a: [26, 32], b: [4, 9], d: [1.2, 1.9] }]);
    const A = span(r, m.a[0], m.a[1], 1), B = span(r, m.b[0], m.b[1], 1), t = Math.round((A - B) / span(r, m.d[0], m.d[1], 0.05)), h = (A + B) / 2, D = h * t;
    return { ctx: `${m.what}. Its speed falls in a straight line from ${A} m/s to ${B} m/s in ${t} s. How far does it travel in that time?`,
      givens: [['speed at the start', A, 'm/s'], ['speed at the end', B, 'm/s'], ['time', t, 's']],
      steps: [{ label: 'Average speed', show: `(${A} + ${B}) m/s ÷ 2`, v: h, unit: 'm/s' }, { label: 'Distance', show: `${sig(h)} m/s × ${t} s`, v: D, unit: 'm' }],
      ask: 'Distance', ans: D, unit: 'm', tol: rel(D, TOL),
      traps: [[A * t, 'That holds the starting speed all the way. Use the average speed.'], [(A - B) / 2 * t, 'That is only the triangle on top. Add the rectangle under it.'], [(A + B) * t, 'Halve it: the average is the sum of the two ends ÷ 2.'], [A * t / 2, 'It does not stop: the line ends above zero, so the area is more than a triangle.']],
      hints: ['Distance = the area under the speed line. The top is straight, so use the average height.', 'Average speed = (start + end) ÷ 2. Then m/s × s = m.'],
      sense: `At ${A} m/s all the way it would cover ${sig(A * t)} m, so the answer must be less than that and more than half of it.` };
  })
};

/* ---------- 4 · an integral between two times ---------- */
S['f2.integ'] = {
  title: 'Integrate a curve between two times', unit: 'f2', back: BACK,
  gen: drawn('f2.integ', ['fall', 'ramp', 'square', 'run'], (k, r, o) => {
    /* the two ends: the running total at the later and the earlier time, then the difference */
    const ends = (what, u, terms, showAt, t1, t2, extra = []) => { const sum = (t, q = x => x) => q(terms(t).reduce((a, x) => a + q(x), 0)), F2 = sum(t2), F1 = sum(t1);
      return { F1, F2, D: F2 - F1, rough: [sum(t2, three) - sum(t1, three), three(F2) - three(F1)], steps: [{ label: `Total up to ${sig(t2)} s`, show: showAt(t2), v: F2, unit: u, tol: rel(F2, TOL), traps: extra }, { label: `Total up to ${sig(t1)} s`, show: showAt(t1), v: F1, unit: u, tol: rel(F1, TOL) }, { label: what, show: q => `${q(F2)} ${u} − ${q(F1)} ${u}`, work: q => q(F2) - q(F1), v: F2 - F1, unit: u }] }; };
    if (k === 'fall') {
      const m = an(r, o, [{ what: 'An airliner engine in the climb burns', of: 'fuel', a: [1.8, 3], T: 1200, qb: 0.0001 }, { what: 'A fighter engine in a fast climb burns', of: 'fuel', a: [2, 3.4], T: 300, qb: 0.001 }, { what: 'A tank being emptied loses', of: 'water', a: [12, 40], T: 400, qb: 0.01 }]);
      const a = span(r, m.a[0], m.a[1], 0.1), b = Math.max(m.qb, rnd(a * span(r, 0.4, 0.6, 0.01) / m.T, m.qb)), t1 = span(r, 0.15 * m.T, 0.35 * m.T, 10), t2 = span(r, 0.7 * m.T, m.T, 10);
      const e = ends(m.of === 'fuel' ? 'Fuel' : 'Water', 'kg', t => [a * t, -b * t * t / 2], t => `${sig(a)} × ${sig(t)} − ${sig(b)} × ${sig(t)}² ÷ 2`, t1, t2, [[a * t2 - b * t2 * t2, 'Divide by the new power: t becomes t²/2.']]);
      return { ctx: `${m.what} W = ${sig(a)} − ${sig(b)}t kilograms of ${m.of} each second, with t in seconds. How much goes between t = ${sig(t1)} s and t = ${sig(t2)} s?`,
        givens: [['plain number', a, 'kg/s'], ['number in front of t', b, 'kg/s²'], ['earlier time', t1, 's'], ['later time', t2, 's']], steps: e.steps,
        ask: m.of === 'fuel' ? 'Fuel' : 'Water', ans: e.D, unit: 'kg', rough: e.rough, tol: rel(e.D, TOL2),
        traps: [[e.F2, 'That is the total from zero. Take away what had gone by the earlier time.'], [e.F2 + e.F1, 'Subtract the total up to the earlier time: do not add it.'], [a * (t2 - t1) - b * (t2 * t2 - t1 * t1), 'Divide the t² term by 2: the integral of t is t²/2.'], [a * (t2 - t1) - b * (t2 - t1) ** 2 / 2, 'Square each time first, then subtract. (t₂ − t₁)² is not t₂² − t₁².'], [(a - b * t2) * (t2 - t1), 'That holds the last flow all the way. Integrate, because the flow keeps changing.'], [a * (t2 - t1), 'That holds the first number all the way. The flow falls: keep the second term.']],
        hints: ['Integrate each term: the plain number a gives at, and t gives t²/2.', 'Put in the later time, put in the earlier time, and subtract.'],
        sense: `The flow is always below ${sig(a)} kg/s, so the answer must be less than ${sig(a)} kg/s × ${sig(t2 - t1)} s.` };
    }
    if (k === 'ramp') {
      const m = pick(r, [{ what: 'An engine’s core rotor starts from rest', k: [4, 9], q: 0.1, T: [15, 28] }, { what: 'A turbocharger wheel starts from rest', k: [500, 1200], q: 10, T: [1, 2] }, { what: 'A helicopter’s main rotor starts from rest', k: [0.13, 0.2], q: 0.01, T: [22, 35] }]);
      const c = span(r, m.k[0], m.k[1], m.q), qT = m.T[1] < 5 ? 0.1 : 1, t2 = span(r, m.T[0], m.T[1], qT), t1 = rnd(t2 * span(r, 0.3, 0.6, 0.05), qT);
      const e = ends('Turns', 'turns', t => [c * t * t / 2], t => `${sig(c)} × ${sig(t)}² ÷ 2`, t1, t2, [[c * t2 * t2, 'Divide by the new power: t becomes t²/2.'], [c * t2, 'That is the speed at that moment. The turns are its integral.']]);
      return { ctx: `${m.what}. Its speed is n = ${sig(c)}t turns per second, with t in seconds. How many turns does it make between t = ${sig(t1)} s and t = ${sig(t2)} s?`,
        givens: [['number in front of t', c, 'rev/s²'], ['earlier time', t1, 's'], ['later time', t2, 's']], steps: e.steps,
        ask: 'Turns', ans: e.D, unit: 'turns', rough: e.rough, tol: rel(e.D, TOL),
        traps: [[e.F2, 'That counts from the start. Take away the turns made before the earlier time.'], [e.F2 + e.F1, 'Subtract the total up to the earlier time: do not add it.'], [2 * e.D, 'Divide by the new power: the integral of t is t²/2.'], [c * (t2 - t1) ** 2 / 2, 'Square each time first, then subtract. (t₂ − t₁)² is not t₂² − t₁².'], [c * (t2 - t1), 'That is the gain in speed. The turns are the area under the speed.']],
        hints: ['The integral of t is t²/2.', 'Put in the later time, put in the earlier time, and subtract.'],
        sense: 'The speed keeps rising, so the turns between the two times lie between first speed × time and last speed × time.' };
    }
    if (k === 'square') {
      const m = pick(r, [{ what: 'A fuel pump running up delivers', of: 'fuel', k: [0.02, 0.06], q: 0.001, T: [5, 9] }, { what: 'A cooling-water pump running up delivers', of: 'water', k: [0.8, 2.4], q: 0.05, T: [4, 8] }, { what: 'An air-start valve opening passes', of: 'air', k: [0.05, 0.15], q: 0.005, T: [3, 6] }]);
      const c = span(r, m.k[0], m.k[1], m.q), t2 = span(r, m.T[0], m.T[1], 0.5), t1 = rnd(t2 * span(r, 0.35, 0.6, 0.05), 0.5);
      const e = ends('Mass', 'kg', t => [c * t ** 3 / 3], t => `${sig(c)} × ${sig(t)}³ ÷ 3`, t1, t2, [[c * t2 ** 3, 'Divide by the new power: t² becomes t³/3.'], [c * t2 ** 3 / 2, 'The new power is 3, so divide by 3.']]);
      return { ctx: `${m.what} W = ${sig(c)}t² kilograms of ${m.of} each second, with t in seconds. How much goes through between t = ${sig(t1)} s and t = ${sig(t2)} s?`,
        givens: [['number in front of t²', c, 'kg/s³'], ['earlier time', t1, 's'], ['later time', t2, 's']], steps: e.steps,
        ask: 'Mass', ans: e.D, unit: 'kg', rough: e.rough, tol: rel(e.D, TOL),
        traps: [[e.F2, 'That counts from zero. Take away what went through before the earlier time.'], [e.F2 + e.F1, 'Subtract the total up to the earlier time: do not add it.'], [3 * e.D, 'Divide by the new power: the integral of t² is t³/3.'], [1.5 * e.D, 'The new power is 3, so divide by 3, not by 2.'], [c * (t2 - t1) ** 3 / 3, 'Cube each time first, then subtract.'], [2 * c * (t2 - t1), 'That goes the other way: a slope. Here the power goes up, not down.']],
        hints: ['The power goes up by one, and you divide by the new power: t² gives t³/3.', 'Put in the later time, put in the earlier time, and subtract.'],
        sense: 'The flow keeps rising, so most of it goes through near the end: more than half in the second half of the time.' };
    }
    const m = pick(r, [{ what: 'An airliner on its take-off run', b: [2.2, 3], T: [24, 32] }, { what: 'A business jet on its take-off run', b: [3, 4], T: [14, 20] }, { what: 'An electric car starting hard', b: [5, 7], T: [5, 8] }]);
    const b = span(r, m.b[0], m.b[1], 0.1), t2 = span(r, m.T[0], m.T[1], 1), c = Math.max(0.01, rnd(b * span(r, 0.12, 0.25, 0.01) / t2, 0.01)), t1 = rnd(t2 * span(r, 0.35, 0.6, 0.05), 1);
    const e = ends('Distance', 'm', t => [b * t * t / 2, -c * t ** 3 / 3], t => `${sig(b)} × ${sig(t)}² ÷ 2 − ${sig(c)} × ${sig(t)}³ ÷ 3`, t1, t2, [[b * t2 * t2 - c * t2 ** 3, 'Divide each term by its new power: t²/2 and t³/3.']]);
    return { ctx: `${m.what}: its speed is V = ${sig(b)}t − ${sig(c)}t² metres per second, with t in seconds. How far does it go between t = ${sig(t1)} s and t = ${sig(t2)} s?`,
      givens: [['number in front of t', b, 'm/s²'], ['number in front of t²', c, 'm/s³'], ['earlier time', t1, 's'], ['later time', t2, 's']], steps: e.steps,
      ask: 'Distance', ans: e.D, unit: 'm', rough: e.rough, tol: rel(e.D, TOL2),
      traps: [[e.F2, 'That is the distance from the start. Take away the distance covered before the earlier time.'], [e.F2 + e.F1, 'Subtract the total up to the earlier time: do not add it.'], [b * (t2 * t2 - t1 * t1) - c * (t2 ** 3 - t1 ** 3), 'Divide each term by its new power: t²/2 and t³/3.'], [(b * t2 - c * t2 * t2) * (t2 - t1), 'That holds the last speed all the way. The speed keeps changing: integrate.'], [b * (t2 * t2 - t1 * t1) / 2, 'Keep the second term: it takes away its integral, t³/3 times its number.']],
      hints: ['Integrate each term: t gives t²/2, and t² gives t³/3.', 'Put in the later time, put in the earlier time, and subtract.'],
      sense: 'The speed is still rising, so the answer lies between first speed × time and last speed × time.' };
  })
};

/* ---------- 5 · two rates chained ---------- */
S['f2.chain'] = {
  title: 'Chain two rates', unit: 'f2', back: BACK,
  gen: drawn('f2.chain', ['km', 'air', 'tip', 'grow'], (k, r, o) => {
    if (k === 'km') {
      const m = an(r, o, [{ what: 'An airliner engine in cruise', w: [0.5, 1.1], v: [225, 252], q: 0.001 }, { what: 'A turboprop engine in cruise', w: [0.08, 0.16], v: [125, 170], q: 0.001 }, { what: 'A helicopter engine in forward flight', w: [0.06, 0.14], v: [55, 80], q: 0.001 }, { what: 'A business-jet engine in cruise', w: [0.07, 0.2], v: [200, 245], q: 0.001 }]);
      const w = span(r, m.w[0], m.w[1], m.q), v = span(r, m.v[0], m.v[1], 1), s = 1000 / v, y = w * s;
      return { ctx: `${m.what} burns ${sig(w)} kg/s, and the aircraft flies at ${v} m/s. How much fuel does that engine burn for each kilometre?`,
        givens: [['fuel flow', w, 'kg/s'], ['speed', v, 'm/s'], ['1 km', 1000, 'm']],
        steps: [{ label: 'Time for 1 km', show: `1,000 m ÷ ${v} m/s`, v: s, unit: 's', traps: [[v / 1000, 'Wrong way up: metres ÷ (m/s) = seconds.']] }, { label: 'Fuel for 1 km', show: q => `${sig(w)} kg/s × ${q(s)} s`, work: q => w * q(s), v: y, unit: 'kg' }],
        ask: 'Fuel per kilometre', ans: y, unit: 'kg/km', tol: rel(y, TOL),
        traps: [[w / v, 'That is for one metre. Multiply by 1,000 m/km.'], [v / w, 'Wrong way up: that is metres for each kilogram.'], [w * v, 'Divide by the speed, so that the seconds cancel.'], [v / w / 1000, 'Wrong way up: that is kilometres for each kilogram.']],
        hints: ['kg/s ÷ m/s = kg/m: the seconds cancel. Or find the time for one kilometre first.', 'Then 1 km is 1,000 m.'],
        sense: 'One airliner engine burns about 2 to 5 kg for each kilometre. A small engine burns about 0.3 to 2.5 kg.' };
    }
    if (k === 'air') {
      const m = pick(r, [{ what: 'An airliner climbs', v: [8, 16] }, { what: 'A business jet climbs', v: [14, 22] }, { what: 'A light propeller aircraft climbs', v: [2.5, 5.5] }, { what: 'A weather balloon rises', v: [4, 6.5] }]);
      const v = span(r, m.v[0], m.v[1], 0.01), L = span(r, 5.5, 7.5, 0.1), u = v * 60 / 1000, y = u * L;
      return { ctx: `${m.what} at ${sig(v)} m/s. Today the air gets ${sig(L)} K colder for each kilometre of height. How many kelvin does the outside air cool each minute?`,
        givens: [['climb rate', v, 'm/s'], ['cooling with height', L, 'K/km'], ['1 min', 60, 's'], ['1 km', 1000, 'm']],
        steps: [{ label: 'Climb each minute', show: `${sig(v)} m/s × 60 s/min ÷ 1,000 m/km`, v: u, unit: 'km/min', traps: [[v * 60, 'That is in metres each minute. Divide by 1,000 m/km.']] }, { label: 'Cooling each minute', show: q => `${q(u)} km/min × ${sig(L)} K/km`, work: q => q(u) * L, v: y, unit: 'K/min', traps: [[L / u, 'Multiply: km/min × K/km, so the kilometres cancel.']] }],
        ask: 'Cooling rate', ans: y, unit: 'K/min', tol: rel(y, TOL),
        traps: [[v * L, 'The units do not cancel: metres against kilometres, seconds against minutes.'], [y / 60, 'That is each second. The question asks for each minute.'], [y * 1000, 'Kilometres, not metres: divide by 1,000.'], [L / u, 'Multiply the two rates, so that the kilometres cancel.']],
        hints: ['Kelvin per kilometre × kilometres per minute = kelvin per minute.', 'First turn m/s into km/min: × 60, ÷ 1,000.'],
        sense: 'In a light aircraft or a balloon, expect about 0.8 to 3 K each minute. A jet climbs faster, so expect about 2.5 to 10.' };
    }
    if (k === 'tip') {
      const m = pick(r, [{ what: 'An airliner fan', D: [1.6, 3.2, 0.01], a: [150, 400, 1] }, { what: 'A turbocharger wheel', D: [0.04, 0.09, 0.001], a: [20000, 60000, 500] }, { what: 'A helicopter’s main rotor', D: [10, 16, 0.1], a: [4, 12, 0.1] }, { what: 'An engine’s first core rotor', D: [0.5, 0.9, 0.01], a: [500, 1200, 5] }]);
      const D = span(r, ...m.D), a = span(r, ...m.a), lap = PI * D, n = a / 60, y = lap * n;
      return { ctx: `${m.what}, ${sig(D)} m across, gains ${sig(a)} rpm every second. How fast does its tip speed rise, in m/s each second?`,
        givens: [['diameter', D, 'm'], ['gain in speed', a, 'rpm/s'], ['1 min', 60, 's']],
        steps: [{ label: 'One lap of the tip', show: `π × ${sig(D)} m`, v: lap, unit: 'm', traps: [[2 * lap, 'With the diameter, one lap is πD. The 2π goes with the radius.']] }, { label: 'Gain in laps per second', show: `${sig(a)} rpm/s ÷ 60 s/min`, v: n, unit: 'rev/s²', traps: [[a * 60, 'Divide: rpm ÷ 60 = laps per second.']] }, { label: 'Rise in tip speed', show: q => `${q(lap)} m × ${q(n)} rev/s²`, work: q => q(lap) * q(n), v: y, unit: 'm/s²' }],
        ask: 'Rise in tip speed', ans: y, unit: 'm/s²', tol: rel(y, TOL),
        traps: [[lap * a, 'rpm counts laps each minute. Divide by 60.'], [D * n, 'One lap is π × D, not D.'], [2 * y, 'With the diameter, one lap is πD. The 2π goes with the radius.'], [n / lap, 'Multiply: each extra lap per second adds one lap’s length per second.']],
        hints: ['Tip speed = one lap (πD) × laps per second. One lap is fixed, so only the laps per second change.', 'rpm/s ÷ 60 gives laps per second, gained each second.'],
        sense: 'Free fall is about 10 m/s each second. A helicopter’s rotor tips gain about 2 to 10 m/s each second, and the tips of an engine’s fan or a small wheel about 13 to 280.' };
    }
    const m = pick(r, [{ what: 'A turbine disc and its blade', g: [6, 9, 0.1], w: [1.3, 4, 0.1], u: 'grow outwards' }, { what: 'A turbine casing', g: [7, 12, 0.1], w: [1.3, 2.5, 0.1], u: 'grows outwards' }, { what: 'A combustor liner', g: [4, 8, 0.1], w: [8, 25, 0.5], u: 'grows longer' }]);
    const g = span(r, ...m.g), w = span(r, ...m.w), y = g * w, t = span(r, 5, 40, 1), T = y * t / 1000;
    return { ctx: `${m.what} ${m.u} by ${sig(g)} thousandths of a millimetre (µm) for each kelvin. ${m.u === 'grow outwards' ? 'They warm' : 'It warms'} at ${sig(w)} K/s for ${t} s. How much growth is that, in mm?`,
      givens: [['growth for each kelvin', g, 'µm/K'], ['warming rate', w, 'K/s'], ['time', t, 's'], ['1 mm', 1000, 'µm']],
      steps: [{ label: 'Growth rate', show: `${sig(g)} µm/K × ${sig(w)} K/s`, v: y, unit: 'µm/s', traps: [[g / w, 'Multiply: µm/K × K/s, so the kelvins cancel.']] }, { label: 'Growth', show: q => `${q(y)} µm/s × ${t} s ÷ 1,000 µm/mm`, work: q => q(y) * t / 1000, v: T, unit: 'mm', traps: [[y * t, 'That is in µm. Divide by 1,000 for mm.']] }],
      ask: 'Growth', ans: T, unit: 'mm', within: [0.1, 4], tol: rel(T, TOL),
      traps: [[y * t, 'That is in µm. Divide by 1,000 for mm.'], [y / 1000, 'That is the growth in one second. Multiply by the time.'], [g / w * t / 1000, 'Multiply the two rates, so that the kelvins cancel.']],
      hints: ['µm per kelvin × kelvin per second = µm per second.', 'Then × the seconds, and ÷ 1,000 for millimetres.'],
      sense: 'Hot parts grow by tenths of a millimetre up to a few millimetres. The gap at a blade tip is about half a millimetre, so this growth matters.' };
  })
};

/* ---------- 6 · letters: the power rule both ways ---------- */
S['f2.derive'] = {
  title: 'Differentiate and integrate letters', unit: 'f2', kind: 'formula', back: BACK,
  gen(r, o) {
    const t = [5, 60], tip = 'Type t^2 for t², t^3 for t³.';
    return pv('f2.derive', [
      { m: 'sub', ctx: 'A truck has pumped V = at − bt² litres into a tank after t seconds. Write the flow dV/dt.', ask: 'dV/dt =', expr: 'a - 2*b*t', vars: { a: [20, 60], b: [0.01, 0.1], t },
        traps: [['a - b*t', 'The power 2 comes down in front: the slope of t² is 2t.'], ['a*t - 2*b*t', 'The slope of at is just a.'], ['a - 2*b*t^2', 'The power goes down by one: t² becomes 2t.'], ['a + 2*b*t', 'Keep the minus sign in front of the b term.'], ['-2*b*t', 'Keep the a: the slope of at is a, not zero.'], ['a - 2*b', 'The slope of t² still has a t in it: 2t.']],
        hints: ['Take the terms one at a time. The letters a and b stay in front.'], hints1: ['The slope of at is a. The slope of t² is 2t.'],
        work: ['V = at − bt²', 'Slope of at: a', 'Slope of bt²: b × 2t', 'dV/dt = a − 2bt'], show: 'dV/dt = a − 2bt' },
      { m: 'sub', easy: true, ctx: 'In steady cruise an engine has burned m = kt kilograms after t seconds. Write the fuel flow dm/dt.', ask: 'dm/dt =', expr: 'k', vars: { k: [0.2, 3], t },
        traps: [['k*t', 'That is the fuel burned. Its slope is the number in front of t.'], ['t', 'The slope of t is 1, and the k stays in front.']],
        hints: ['A straight line has one slope: the number in front of t.'], hints1: ['The slope of t is 1. The k stays in front.'],
        work: ['m = kt', 'Slope of t: 1', 'dm/dt = k'], show: 'dm/dt = k' },
      { m: 'sub', ctx: 'An aircraft already rolling at speed u accelerates along the runway: s = ut + at²/2. Write its speed ds/dt.', ask: 'ds/dt =', expr: 'u + a*t', vars: { u: [2, 12], a: [1.5, 4], t },
        traps: [['u + a*t/2', 'The slope of t² is 2t, and half of 2t is t.'], ['u + 2*a*t', 'Keep the ÷ 2: a × 2t ÷ 2 = at.'], ['a*t', 'Keep the u: it was already rolling.'], ['u*t + a*t', 'The slope of ut is just u.'], ['u + a', 'The slope of t² is 2t: a t is left.']],
        hints: ['Take the terms one at a time. The slope of t² is 2t.'], hints1: ['The slope of ut is u. The slope of at²/2 is a × 2t ÷ 2.'],
        work: ['s = ut + at²/2', 'Slope of ut: u', 'Slope of at²/2: a × 2t ÷ 2 = at', 'ds/dt = u + at'], show: 'ds/dt = u + at' },
      { m: 'sub', ctx: `An engine accelerates: N = c + bt² − kt³, where c is its speed at the start. Write how fast it speeds up, dN/dt. ${tip}`, ask: 'dN/dt =', expr: '2*b*t - 3*k*t^2', vars: { c: [2000, 9000], b: [100, 500], k: [0.5, 5], t: [1, 9] },
        traps: [['c + 2*b*t - 3*k*t^2', 'The start speed c never changes, so its slope is 0.'], ['b*t - k*t^2', 'The powers come down in front: 2 for t², 3 for t³.'], ['2*b*t - 3*k*t', 'The new power is 2: t³ becomes 3t².'], ['2*b*t + 3*k*t^2', 'Keep the minus sign in front of the k term.'], ['2*b*t - 2*k*t^2', 'For t³ the power that comes down is 3.'], ['2*b*t^2 - 3*k*t^3', 'Each power goes down by one.']],
        hints: ['A plain number has slope 0. The slope of t³ is 3t².'], hints1: ['Slope of c: 0. Slope of bt²: 2bt. Slope of kt³: 3kt².'],
        work: ['N = c + bt² − kt³', 'Slope of c: 0', 'Slope of bt²: 2bt', 'Slope of kt³: 3kt²', 'dN/dt = 2bt − 3kt²'], show: 'dN/dt = 2bt − 3kt²' },
      { m: 'sub', ctx: 'The kinetic energy of an aircraft is E = mV²/2, with mass m and speed V. How much energy does each extra m/s cost? Write dE/dV. Here V plays the part that t had.', ask: 'dE/dV =', expr: 'm*V', vars: { m: [1000, 90000], V: [20, 250] },
        traps: [['m*V/2', 'The slope of V² is 2V, and half of 2V is V.'], ['2*m*V', 'Keep the ÷ 2: m × 2V ÷ 2 = mV.'], ['m*V^2', 'The power goes down by one: V² becomes 2V.'], ['m', 'The slope of V² is 2V: a V is left.']],
        hints: ['m/2 is a number in front: it stays. The slope of V² is 2V.'], hints1: ['m/2 stays in front: m/2 × 2V.'],
        work: ['E = mV²/2', 'Slope of V²: 2V', 'dE/dV = m × 2V ÷ 2', 'dE/dV = mV'], show: 'dE/dV = mV' },
      { m: 'sub', ctx: 'The power a fan needs grows with the cube of its speed: P = kN³. Write dP/dN, the extra power for each extra rpm. Here N plays the part that t had. Type N^2 for N².', ask: 'dP/dN =', expr: '3*k*N^2', vars: { k: [0.0001, 0.01], N: [500, 3000] },
        traps: [['k*N^2', 'The power 3 comes down in front.'], ['3*k*N^3', 'The power goes down by one: N³ becomes 3N².'], ['3*k*N', 'The new power is 2: 3N².'], ['2*k*N^2', 'The power that comes down is 3.'], ['3*N^2', 'The k stays in front.']],
        hints: ['The slope of t³ is 3t², so the slope of N³ is 3N².'], hints1: ['k stays in front: k × 3N².'],
        work: ['P = kN³', 'Slope of N³: 3N²', 'dP/dN = 3kN²'], show: 'dP/dN = 3kN²' },
      { m: 'sub', ctx: 'A round duct of radius r has area A = πr². Write dA/dr, the extra area for each extra bit of radius. Here r plays the part that t had.', ask: 'dA/dr =', expr: '2*pi*r', vars: { pi: [PI, PI], r: [0.1, 2] },
        traps: [['pi*r', 'The power 2 comes down in front: 2πr.'], ['2*pi*r^2', 'The power goes down by one: r² becomes 2r.'], ['pi*r^2', 'That is the area itself. Take its slope.'], ['2*r', 'The π stays in front.'], ['2*pi', 'The slope of r² is 2r: an r is left.']],
        hints: ['π is a number in front: it stays. The slope of r² is 2r.'], hints1: ['π stays in front: π × 2r.'],
        work: ['A = πr²', 'Slope of r²: 2r', 'dA/dr = 2πr'], show: 'dA/dr = 2πr' },

      { m: 'alg', ctx: `In a climb the fuel flow falls: W = a − bt. Write the fuel m burned from time 0 to time t. ${tip}`, ask: 'm =', expr: 'a*t - b*t^2/2', vars: { a: [1, 4], b: [0.0002, 0.01], t: [50, 300] },
        traps: [['a*t - b*t^2', 'Divide by the new power: the integral of t is t²/2.'], ['a - b*t^2/2', 'The integral of a plain number a is at.'], ['-b', 'That is the slope of W. Here you add W up: integrate.'], ['a*t - 2*b*t^2', 'Divide by the new power, do not multiply.'], ['a*t - b*t/2', 'The power goes up by one: t becomes t²/2.'], ['a*t + b*t^2/2', 'Keep the minus sign in front of the b term.'], ['(a - b*t)*t', 'That holds the last flow all the way. The flow was higher before: integrate each term.']],
        hints: ['Add up each term: the power goes up by one, and you divide by the new power.'], hints1: ['The integral of a is at. The integral of t is t²/2.'],
        work: ['W = a − bt', 'Integral of a: at', 'Integral of bt: bt²/2', 'm = at − bt²/2'], show: 'm = at − bt²/2' },
      { m: 'alg', easy: true, ctx: 'A fuel pump delivers a steady flow of k kilograms per second. Write the mass m delivered from time 0 to time t.', ask: 'm =', expr: 'k*t', vars: { k: [0.1, 5], t },
        traps: [['k/t', 'Multiply: kg/s × s = kg.'], ['k', 'That is the flow. Add it up over the time.'], ['k*t^2/2', 'The flow is steady, so the area is a rectangle: k × t.']],
        hints: ['A steady flow makes a rectangle: height × width.'], hints1: ['The integral of a plain number k is kt.'],
        work: ['W = k', 'Integral of k: kt', 'm = kt'], show: 'm = kt' },
      { m: 'alg', ctx: `An aircraft’s speed is V = u + at. Write the distance s it covers from time 0 to time t. ${tip}`, ask: 's =', expr: 'u*t + a*t^2/2', vars: { u: [2, 40], a: [1, 4], t },
        traps: [['u*t + a*t^2', 'Divide by the new power: the integral of t is t²/2.'], ['a', 'That is the slope of V. The distance adds V up: integrate.'], ['(u + a*t)*t', 'That holds the last speed all the way. It was slower before: integrate each term.'], ['u + a*t^2/2', 'The integral of a plain number u is ut.'], ['a*t^2/2', 'Keep the u: its integral is ut.']],
        hints: ['Distance is the area under the speed. Integrate each term.'], hints1: ['The integral of u is ut. The integral of t is t²/2.'],
        work: ['V = u + at', 'Integral of u: ut', 'Integral of at: at²/2', 's = ut + at²/2'], show: 's = ut + at²/2' },
      { m: 'alg', ctx: `A pump runs up, and its flow grows as W = kt². Write the mass m it delivers from time 0 to time t. ${tip}`, ask: 'm =', expr: 'k*t^3/3', vars: { k: [0.01, 3], t: [2, 20] },
        traps: [['k*t^3', 'Divide by the new power, 3.'], ['k*t^3/2', 'The new power is 3, so divide by 3.'], ['2*k*t', 'That is the slope of W. Here you add W up: integrate.'], ['k*t^2/3', 'The power goes up by one: t² becomes t³/3.'], ['3*k*t^3', 'Divide by the new power, do not multiply.']],
        hints: ['The power goes up by one, and you divide by the new power.'], hints1: ['The integral of t² is t³/3. The k stays in front.'],
        work: ['W = kt²', 'Integral of t²: t³/3', 'm = kt³/3'], show: 'm = kt³/3' },
      { m: 'alg', ctx: `On its take-off run an aircraft’s speed is V = bt − ct², because the push fades. Write the distance s from time 0 to time t. ${tip}`, ask: 's =', expr: 'b*t^2/2 - c*t^3/3', vars: { b: [2, 4], c: [0.01, 0.05], t: [5, 30] },
        traps: [['b*t^2 - c*t^3', 'Divide each term by its new power: 2 and 3.'], ['b - 2*c*t', 'That is the slope of V. The distance adds V up: integrate.'], ['b*t^2/2 - c*t^3/2', 'The second term’s new power is 3, so divide by 3.'], ['b*t^2/2 + c*t^3/3', 'Keep the minus sign in front of the c term.'], ['b*t/2 - c*t^2/3', 'Each power goes up by one.']],
        hints: ['Integrate each term: the power goes up by one, then divide by the new power.'], hints1: ['The integral of t is t²/2. The integral of t² is t³/3.'],
        work: ['V = bt − ct²', 'Integral of bt: bt²/2', 'Integral of ct²: ct³/3', 's = bt²/2 − ct³/3'], show: 's = bt²/2 − ct³/3' },
      { m: 'alg', ctx: `A tank holds f kilograms at time 0. The engine burns W = a − bt each second. Write the fuel left, m, at time t. ${tip}`, ask: 'm =', expr: 'f - a*t + b*t^2/2', vars: { f: [5000, 20000], a: [1, 4], b: [0.001, 0.01], t: [50, 300] },
        traps: [['f - a*t - b*t^2/2', 'Take away the whole integral: minus a minus is a plus.'], ['a*t - b*t^2/2', 'That is the fuel burned. The fuel left is f minus that.'], ['f + a*t - b*t^2/2', 'The engine burns fuel, so take the integral away from f.'], ['f - a*t + b*t^2', 'Divide by the new power: the integral of t is t²/2.'], ['-a*t + b*t^2/2', 'Start from what the tank held at time 0: f.']],
        hints: ['Find the fuel burned first. Then take it away from what the tank held at the start.'], hints1: ['Burned: at − bt²/2. Left: f minus all of that.'],
        work: ['Left = f − burned', 'Burned: integral of a − bt = at − bt²/2', 'm = f − (at − bt²/2)', 'm = f − at + bt²/2'], show: 'm = f − at + bt²/2' },
      { m: 'alg', ctx: `Metal at temperature c warms at a rate that fades: a − bt kelvin each second. Write its temperature T at time t. ${tip}`, ask: 'T =', expr: 'c + a*t - b*t^2/2', vars: { c: [280, 600], a: [5, 20], b: [0.05, 0.5], t: [2, 20] },
        traps: [['a*t - b*t^2/2', 'That is the rise only. Add the temperature it started at, c.'], ['c + a - b*t', 'That adds the rate, not its integral.'], ['c + a*t - b*t^2', 'Divide by the new power: the integral of t is t²/2.'], ['c*t + a*t - b*t^2/2', 'The start temperature c is added once. It is not a rate, so no t.'], ['c - a*t + b*t^2/2', 'The metal warms, so add the rise.']],
        hints: ['The integral of the rate gives the rise. What was the temperature before it rose?'], hints1: ['Rise: at − bt²/2. Then add the start temperature c.'],
        work: ['T = start + rise', 'Rise: integral of a − bt = at − bt²/2', 'T = c + at − bt²/2'], show: 'T = c + at − bt²/2' },
      { m: 'alg', ctx: `A rotor speeds up from rest: n = kt turns per second. Write the number of turns R it makes between time b and a later time t. ${tip}`, ask: 'R =', expr: 'k*(t^2 - b^2)/2', vars: { k: [1, 9], b: [2, 10], t: [15, 40] },
        traps: [['k*t^2/2', 'That counts from time 0. Take away the turns made before time b.'], ['k*(t - b)^2/2', 'Square each time first, then subtract.'], ['k*(t^2 - b^2)', 'Divide by the new power: the integral of t is t²/2.'], ['k*(t - b)', 'That is the gain in speed. The turns are its integral.'], ['k*(b^2 - t^2)/2', 'Order: the later time first.']],
        hints: ['Integrate, put in the later time, put in the earlier time, and subtract.'], hints1: ['Up to t: kt²/2. Up to b: kb²/2.'],
        work: ['n = kt', 'Integral of kt: kt²/2', 'Up to t: kt²/2. Up to b: kb²/2', 'R = k(t² − b²)/2'], show: 'R = k(t² − b²)/2' }
    ], o);
  }
};

K.add(S);
})();
