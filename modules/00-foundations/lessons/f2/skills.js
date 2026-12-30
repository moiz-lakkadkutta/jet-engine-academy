/* Jet Engine Academy · unit f2 skills (plan v2 §3): a rate from two readings, the slope at an instant, an area, an
   integral, two rates chained, and the power rule both ways in letters. Loaded after the runtime
   (kit/lesson/skills-runtime.js, which documents the problem format). Skill ids are frozen once merged.
   Every draw is built from rounded givens, so the working shown reproduces its result; test/skills.mjs works each one by every
   taught route, from the numbers as printed; ESN 011 is one machine of many.
   gen(r, o): o.first gives the Watch-like problem, used for the worked and guided items.
   f2.derive: m 'diff' = differentiate, m 'int' = integrate from 0, m 'between' = integrate between two times, each with its own method lines (method, methodMiss: kit/lesson/practice.js). */
(function () {
'use strict';
const K = window.JetSkillsRT;
const { PI, sig, pick, cycle, span, rel } = K;
const S = {};
/* a running mission (kit/fun/short.js) says which type comes next: three types, easy to harder. Otherwise the worked example takes the first,
   and the rest come round in a cycle. The review page has no missions */
const pv = (key, a, o) => { const m = window.JetFun && window.JetFun.kind ? window.JetFun.kind(key, a) : -1, i = m >= 0 ? m : o && o.first ? 0 : -1; if (i < 0) return cycle(key, a);
  if (m >= 0) K.bags[key] = []; K.LASTV = key + ':' + i; K.LASTN = a.length; return a[i]; };
const rnd = (v, q) => Math.round(v / q) * q;
/* A number skill's draw: the variant first, then numbers until the draw is sound. A slip must never be marked right, so no
   trap may equal its target or lie within twice its tolerance, in the final box or in a step's box (the shared runtime skips an
   exact match and then drops the trap: f2-KCR-5). The page's own tolerances: practice.js stepTol, skills-runtime.js sf3. */
const fig3 = v => 0.5 * 10 ** (Math.floor(Math.log10(Math.abs(v))) - 2), clear = (traps, v, tol) => (traps || []).every(([t]) => Math.abs(t - v) > 2 * tol && Math.abs(+t.toPrecision(3) - v) > 1.5 * tol);
/* Rounding on the way is never punished: three products kept to 3 figures move an answer by at most 1.5 % (TOL). A variant that
   subtracts two large numbers can lose more: TOL2, and a draw whose own 3-figure working (rough) would still miss is redrawn. */
/* TOLG: values read off a graph. The points to read stand where grid lines cross, and on a sloping line they are at least four squares apart both ways: one reading a fifth of a square off still passes, and no named slip comes near. */
const TOL = 0.015, TOL2 = 0.02, TOLG = 0.06, three = v => +v.toPrecision(3);
const sound = p => (!p.within || (p.ans >= p.within[0] && p.ans <= p.within[1])) && (p.rough || []).every(x => Math.abs(x - p.ans) <= p.tol && Math.abs(three(x) - p.ans) <= p.tol) && clear(p.traps, p.ans, Math.max(p.tol, fig3(p.ans))) && p.steps.slice(0, -1).every(s => clear(s.traps, s.v, s.tol || 0.01 * Math.abs(s.v)));
/* The working a learner reads must give the result it shows. A line that uses an in-between value has show and work as functions of
   q, the way that value is written: 4 figures, or as many more as the line needs for its own printed result, at most 6; a draw that needs more is redrawn. */
const whole = v => Math.abs(v) >= 10 && Math.abs(v - Math.round(v)) < 1e-9, last = v => (whole(v) ? 1 : 10 ** -Math.max(0, Math.min(6, 3 - Math.floor(Math.log10(Math.abs(v)))))), gives = (x, v) => Math.abs(x - +sig(v, whole(v) ? 12 : 4).replace(/,/g, '')) <= (whole(v) ? 0.4999 : 0.5001) * last(v);   // last: one step of the last digit printed
const written = s => { if (typeof s.show !== 'function') return true; const { show, work } = s; let n = 4; while (n < 7 && !gives(work(v => +sig(v, n).replace(/,/g, '')), s.v)) n++; s.show = show(v => sig(v, n)); delete s.work; return n < 7; };
const drawn = (key, kinds, make) => (r, o) => { const k = pv(key, kinds, o); let p; for (let n = 0; n < 500; n++) { p = make(k, r, o); if (p.steps.map(written).every(Boolean) && sound(p)) break; } return p; };
const an = (r, o, list) => (o && o.first ? list[0] : pick(r, list));

/* ---------- 1 · average rate from two readings ---------- */
S['f2.rate'] = {
  title: 'Average rate from two readings', unit: 'f2',
  gen: drawn('f2.rate', ['fuel', 'spool', 'oil'], (k, r, o) => {
    if (k === 'fuel') {
      const m = an(r, o, [{ what: 'One engine of an airliner in cruise', lo: 0.48, hi: 0.95, q: 1, m0: [9000, 26000] }, { what: 'A turboprop engine in cruise', lo: 0.08, hi: 0.15, q: 0.5, m0: [900, 2400] }, { what: 'A helicopter engine in forward flight', lo: 0.06, hi: 0.14, q: 0.5, m0: [500, 1000] }, { what: 'A business-jet engine in cruise', lo: 0.07, hi: 0.2, q: 0.5, m0: [1200, 3000] }]);
      const t1 = span(r, 5, 30, 1), dt = span(r, 20, 60, 1), t2 = t1 + dt, M1 = span(r, m.m0[0], m.m0[1], 5), dM = rnd(span(r, m.lo, m.hi, 0.001) * dt * 60, m.q), M2 = M1 - dM, s = dt * 60, w = dM / s;
      return { ctx: `${m.what}: its fuel gauge reads ${sig(M1, 5)} kg at ${t1} min and ${sig(M2, 5)} kg at ${t2} min. What is its average fuel flow in between, in kg/s?`,
        givens: [['first reading', M1, 'kg', sig(M1, 5)], ['second reading', M2, 'kg', sig(M2, 5)], ['earlier time', t1, 'min'], ['later time', t2, 'min']],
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
        givens: [['first speed', N1, 'rpm', sig(N1, 6)], ['last speed', N2, 'rpm', sig(N2, 6)], ['time', dt, 's']],
        steps: [{ label: 'Speed gained', show: `${sig(N2, 6)} rpm − ${sig(N1, 6)} rpm`, v: dN, unit: 'rpm' }, { label: 'Average rate', show: `${sig(dN)} rpm ÷ ${sig(dt)} s`, v: a, unit: 'rpm/s', traps: [[dN * dt, 'Divide by the time: rpm ÷ s = rpm/s.']] }],
        ask: 'Average rate', ans: a, unit: 'rpm/s', tol: rel(a, TOL),
        traps: [[N2 / dt, 'It was already turning: use the speed gained, not the last speed.'], [dN * dt, 'Divide by the time: rpm ÷ s = rpm/s.'], [dt / dN, 'Far too small. rpm goes on top, seconds underneath: rpm ÷ s.'], [dN / dt / 60, 'No factor of 60 here: the speed stays in rpm and the time is in seconds.']],
        hints: ['Rate = change in speed ÷ time taken.', 'rpm ÷ s = rpm/s: the speed gained each second.'],
        sense: 'An airliner engine’s core gains about 375 to 1,250 rpm each second, and small rotors gain 1,500 or more. A big power-station rotor gains only about 3 to 12.' };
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
  title: 'Slope at an instant with the power rule', unit: 'f2',
  gen: drawn('f2.slope', ['burn', 'now', 'run-up', 'graph'], (k, r, o) => {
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
    if (k === 'now') {   // the wrong belief again: the average so far is printed, and is not the rate at this moment
      const m = pick(r, [{ what: 'An airliner engine in the climb', a: [1.8, 3], T: 1200, fuel: 1 }, { what: 'A business-jet engine in the climb', a: [0.35, 0.6], T: 1000, fuel: 1 }, { what: 'An airliner on the runway', a: [3, 9], b: [0.8, 1.2], t: [14, 28] }, { what: 'A light propeller aircraft on the runway', a: [2, 5], b: [0.8, 1.2], t: [6, 12] }]);
      const u = m.fuel ? 'kg/s' : 'm/s', U = m.fuel ? 'kg' : 'm', sg = m.fuel ? -1 : 1, a = span(r, m.a[0], m.a[1], m.fuel ? 0.01 : 0.5), c = m.fuel ? Math.max(0.00003, rnd(a * span(r, 0.2, 0.3, 0.01) / m.T, 0.00001)) : span(r, m.b[0], m.b[1], 0.01), t = m.fuel ? span(r, 0.4 * m.T, 0.8 * m.T, 10) : span(r, m.t[0], m.t[1], 0.5);
      const g = 2 * c * t, w = a + sg * g, M = a * t + sg * c * t * t, av = M / t, S = m.fuel ? '−' : '+', L = m.fuel ? 'm' : 's';
      return { ctx: `${m.what} has ${m.fuel ? 'burned' : 'covered'} ${L} = ${sig(a)}t ${S} ${sig(c)}t² ${m.fuel ? 'kilograms of fuel' : 'metres'} after t seconds. At t = ${sig(t)} s that is ${sig(M)} ${U} so far, an average of ${sig(av)} ${u}. ${m.fuel ? 'What is its fuel flow' : 'How fast is it going'} at that moment?`,
        givens: [['number in front of t', a, u], ['number in front of t²', c, `${u}²`], ['time t', t, 's'], ['total so far', M, U, sig(M)], ['average so far', av, u, sig(av)]],
        steps: [{ label: 'From the t² term', show: `2 × ${sig(c)} ${u}² × ${sig(t)} s`, v: g, unit: u, traps: [[c * t, 'The power 2 comes down in front: 2 × the number × t.']] }, { label: m.fuel ? 'Fuel flow' : 'Speed', show: q => `${sig(a)} ${u} ${S} ${q(g)} ${u}`, work: q => a + sg * q(g), v: w, unit: u }],
        ask: m.fuel ? 'Fuel flow' : 'Speed', ans: w, unit: u, tol: rel(w, TOL),
        traps: [[av, 'That is the average so far, not the rate at this moment. Take the slope at t: the slope of t² is 2t, not t.'], [M, `That is the total so far, in ${m.fuel ? 'kilograms' : 'metres'}. The rate is its slope.`], [a - sg * g, `Keep the sign of the second term: it ${m.fuel ? 'takes away' : 'adds'}.`], [g, 'Keep the first term too: its slope is the number in front of t.']],
        hints: ['The question asks for one moment, so you need the slope there. Do you need every number given?', 'The slope of t is 1, and the slope of t² is 2t.'],
        sense: m.fuel ? 'The flow keeps falling, so the flow now is below the average so far.' : 'It keeps speeding up, so its speed now is above the average so far.' };
    }
    if (k === 'graph') {
      /* the line that touches the curve goes through two crossings of the grid, circled: its slope is read, not given. The curve is that line
         minus (or plus) b((t − t0)/t0)², so it starts at zero and touches the line at t0 */
      const m = pick(r, [{ what: 'an airliner engine has burned since its climb began', g: [[400, 200], [200, 100], [300, 200], [500, 200], [200, 200]], lo: 0.8, hi: 2.8 }, { what: 'a business-jet engine has burned since its climb began', g: [[50, 100], [40, 100], [20, 50], [100, 200], [30, 50]], lo: 0.25, hi: 0.7 }, { what: 'a turboprop engine has burned since its climb began', g: [[20, 100], [40, 200], [50, 200], [10, 50]], lo: 0.14, hi: 0.32 }, { what: 'a jet engine on a test stand has burned while its throttle opens', g: [[50, 20], [20, 10], [40, 20], [100, 50], [30, 20]], lo: 0.8, hi: 3.4, up: 1 }]), D = span(r, 0.776, 0.838, 0.0005); [m.y, m.x] = pick(r, m.g);
      const all = []; for (let i1 = 0; i1 < 3; i1++) for (let i2 = i1 + 4; i2 <= 6; i2++) for (let j1 = 0; j1 < 3; j1++) for (let j2 = j1 + 4; j2 <= 6; j2++) for (let i0 = 2; i0 <= 5; i0++) { const g = (j2 - j1) / (i2 - i1), b = j1 - g * i1, w = g * m.y / m.x, end = g - 2 * b * (6 - i0) / i0 / i0, first = g + 2 * b / i0, top = g * 6 + b - b * ((6 - i0) / i0) ** 2, off = b * ((i2 - i0) ** 2 - (i1 - i0) ** 2) / i0 / i0 / (i2 - i1);   // off: how far the curve between the circles' times is from the line's slope. In a climb the flow falls to no less than a third, as in a real one (ESN 011's falls 2.2 times)
       
        if (i0 !== i1 && i0 !== i2 && w >= m.lo && w <= m.hi && (m.up ? b < 0 : b > 0) && Math.abs(b) / i0 > 0.18 * g && Math.abs(j2 / i2 - g) > 0.15 * g && Math.abs(off) > 0.15 * g && Math.abs(b) >= 0.5 && end > 0.1 * g && first >= 0 && (m.up || first <= 3 * end) && top <= 6.6) all.push([i1, i2, j1, j2, i0, b]); }
      const [i1, i2, j1, j2, i0, b] = pick(r, all), y1 = j1 * m.y, y2 = j2 * m.y, x1 = i1 * m.x, x2 = i2 * m.x, t0 = i0 * m.x, dy = y2 - y1, dx = x2 - x1, g = dy / dx, w = g * D, av = ((j2 - j1) / (i2 - i1) * i0 + b) * m.y / t0, ch = g - b * ((i2 - i0) ** 2 - (i1 - i0) ** 2) / i0 / i0 / (i2 - i1) * m.y / m.x;
      return { tri: true, graph: { kind: 'slope', x: m.x, y: m.y, unit: 'L', name: 'fuel burned', i1, i2, j1, j2, i0, b, read: [y1, y2, x1, x2], says: `The fuel ${m.what}, in litres, against time in seconds. Grid lines stand every ${m.y} L and every ${m.x} s. The curve starts at zero and ${m.up ? 'gets steeper' : 'gets less steep'}. A straight line, the tangent, touches it at ${sig(t0)} s. The tangent goes through two circled points. First point: ${sig(x1)} s, ${sig(y1)} L. Second point: ${sig(x2)} s, ${sig(y2)} L. They are on the tangent.` },
        ctx: `A meter counts fuel in litres. The curve shows the fuel ${m.what}. One litre of this fuel has a mass of ${sig(D, 4)} kg. What is the fuel flow at t = ${sig(t0)} s, in kg/s? The straight line touches the curve there. Its two circles stand where grid lines cross.`,
        givens: [['mass of one litre', D, 'kg/L', sig(D, 4)], ['time t', t0, 's']],
        steps: [{ label: 'Rise between the circles', show: `${sig(y2)} L − ${sig(y1)} L`, v: dy, unit: 'L', tol: rel(dy, TOLG) }, { label: 'Flow in litres', show: `${sig(dy)} L ÷ (${sig(x2)} − ${sig(x1)}) s`, v: g, unit: 'L/s', tol: rel(g, TOLG), traps: [[y2 / x2, 'Use the rise between the two circles, and the time between them.']] }, { label: 'Fuel flow', show: q => `${q(g)} L/s × ${sig(D, 4)} kg/L`, work: q => q(g) * D, v: w, unit: 'kg/s', tol: rel(w, TOLG) }],
        ask: 'Fuel flow', ans: w, unit: 'kg/s', tol: rel(w, TOLG),
        traps: [[g, 'That is in litres each second. Multiply by the mass of one litre.'], [g / D, 'Multiply by the mass of one litre: L/s × kg/L = kg/s.'], [av * D, 'That is the average so far: the curve’s height ÷ the time. For the flow at this moment, use the slope of the straight line that touches it.'], [ch * D, 'That reads two points on the curve, which gives only an average. Read the two circles, on the straight line that touches it.'], [y2 / x2 * D, 'That divides one reading by its time. Use the rise between the two circles, and the time between them.'], [D / g, 'Wrong way up: litres go on top, seconds underneath.'], [dy * D, 'That is only the rise, in kilograms. Divide by the time between the circles.']],
        hints: ['The flow at one moment is the slope of the straight line that touches the curve there.', 'Read both circles. Slope = the rise between them ÷ the time between them, in L/s. Then L/s × kg/L = kg/s.'],
        sense: m.up ? 'The curve gets steeper, so the flow at this moment must be more than the average flow since the start.' : 'The curve gets less steep, so the flow at this moment must be less than the average flow since the start.' };
    }
    const m = pick(r, [{ what: 'An airliner engine’s core accelerates', a: [6500, 8000], d: [3500, 5000], T: [6, 9], q: 10 }, { what: 'A small helicopter engine accelerates', a: [26000, 30000], d: [10000, 14000], T: [3, 6], q: 100 }, { what: 'A turboprop’s gas generator accelerates', a: [20000, 24000], d: [9000, 13000], T: [4, 7], q: 100 }]);
    const N0 = span(r, m.a[0], m.a[1], m.q), T = span(r, m.T[0], m.T[1], 0.5), d = span(r, m.d[0], m.d[1], m.q), b = rnd(3 * d / T / T, 1), c = rnd(2 * b / (3 * T), 2 * b / (3 * T) < 999 ? 0.1 : 1), t = rnd(T * span(r, 0.25, 0.65, 0.05), 0.1), g1 = 2 * b * t, g2 = 3 * c * t * t, w = g1 - g2;
    return { ctx: `${m.what}. Its speed is N = ${sig(N0, 6)} + ${sig(b)}t² − ${sig(c)}t³ rpm, with t in seconds, for the first ${sig(T)} s. How fast is N rising at t = ${sig(t)} s?`,
      givens: [['speed at the start', N0, 'rpm', sig(N0, 6)], ['number in front of t²', b, 'rpm/s²'], ['number in front of t³', c, 'rpm/s³'], ['time t', t, 's']],
      steps: [{ label: 'Slope of the t² term', show: `2 × ${sig(b)} rpm/s² × ${sig(t)} s`, v: g1, unit: 'rpm/s', traps: [[b * t, 'The power 2 comes down in front.']] }, { label: 'Slope of the t³ term', show: `3 × ${sig(c)} rpm/s³ × (${sig(t)} s)²`, v: g2, unit: 'rpm/s', traps: [[c * t * t, 'The power 3 comes down in front: 3t².'], [3 * c * t, 'The new power is 2: t³ becomes 3t².']] }, { label: 'Rise in N', show: q => `${q(g1)} rpm/s − ${q(g2)} rpm/s`, work: q => q(g1) - q(g2), v: w, unit: 'rpm/s' }],
      ask: 'Rise in N', ans: w, unit: 'rpm/s', rough: [(q => q(g1) - q(q(3 * c) * q(t * t)))(three)], tol: rel(w, TOL2),
      traps: [[N0 + w, 'The start speed never changes, so its slope is 0.'], [N0 + b * t * t - c * t ** 3, 'That is the speed N itself. The question asks how fast it rises.'], [g1, 'The t³ term has a slope too: 3t² times its number.'], [g1 + g2, 'Keep the minus sign of the t³ term.'], [b * t - c * t * t, 'The powers come down in front: 2 for t², 3 for t³.']],
      hints: ['Take the terms one at a time. A plain number has slope 0.', 'The slope of t² is 2t, and the slope of t³ is 3t².'],
      sense: `The rise is quickest in the middle of the run-up and fades to about nothing at ${sig(T)} s, when the engine reaches its new speed.` };
  })
};

/* ---------- 3 · a rate added up as an area ---------- */
S['f2.area'] = {
  title: 'Add up a rate as an area', unit: 'f2',
  gen: drawn('f2.area', ['slope', 'steps', 'stop', 'graph'], (k, r, o) => {
    if (k === 'slope') {
      const m = an(r, o, [{ what: 'An airliner engine in the climb: its fuel flow', a: [1.8, 3], f: [0.4, 0.6], t: [900, 1500], q: 0.05, qt: 10, of: 'fuel' }, { what: 'A test-bed engine being throttled back: its fuel flow', a: [0.8, 2.8], f: [0.2, 0.6], t: [20, 90], q: 0.05, qt: 1, of: 'fuel' }, { what: 'A turbine’s cooling air as the engine slows down: its flow', a: [4, 12], f: [0.4, 0.7], t: [8, 40], q: 0.1, qt: 1, of: 'air' }, { what: 'A cooling-water pump being shut down slowly: its flow', a: [20, 90], f: [0.2, 0.6], t: [30, 120], q: 1, qt: 1, of: 'water' }]);
      const A = span(r, m.a[0], m.a[1], m.q), B = Math.max(m.q, rnd(A * span(r, m.f[0], m.f[1], 0.01), m.q)), t = span(r, m.t[0], m.t[1], m.qt), h = (A + B) / 2, M = h * t;
      return { ctx: `${m.what} falls in a straight line from ${sig(A)} kg/s to ${sig(B)} kg/s over ${sig(t)} s. How much ${m.of} flows in that time?`,
        givens: [['flow at the start', A, 'kg/s'], ['flow at the end', B, 'kg/s'], ['time', t, 's']],
        steps: [{ label: 'Average flow', show: `(${sig(A)} + ${sig(B)}) kg/s ÷ 2`, v: h, unit: 'kg/s', traps: [[A + B, 'Halve the sum: the average is halfway between.']] }, { label: 'Mass', show: q => `${q(h)} kg/s × ${sig(t)} s`, work: q => q(h) * t, v: M, unit: 'kg' }],
        ask: 'Mass', ans: M, unit: 'kg', tol: rel(M, TOL),
        traps: [[A * t, 'That holds the starting flow all the way. Use the average height.'], [B * t, 'That uses the lowest flow all the way. Use the average height.'], [(A + B) * t, 'Halve it: the average height is the sum of the two ends ÷ 2.'], [(A - B) / 2 * t, 'That is only the triangle on top. Add the rectangle under it.'], [h, 'Far too small for a total. The average flow still has to be multiplied by the time.']],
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
        givens: [['speed at the start', N, 'rpm', sig(N, 6)], ['time to stop', t, 's']],
        steps: [{ label: 'Turns each second', show: `${sig(N, 6)} rpm ÷ 60 s/min`, v: n, unit: 'rev/s', traps: [[N * 60, 'Divide: a second is shorter than a minute, so it holds fewer turns.']] }, { label: 'Turns', show: q => `${q(n)} rev/s × ${sig(t)} s ÷ 2`, work: q => q(n) * t / 2, v: R, unit: 'turns', traps: [[n * t, 'The area is a triangle: halve it.']] }],
        ask: 'Turns', ans: R, unit: 'turns', tol: rel(R, TOL),
        traps: [[2 * R, 'That is the whole rectangle. The speed falls to zero, so the area is a triangle: halve it.'], [N * t / 2, 'rpm × s does not give turns. Turn rpm into turns per second first: ÷ 60.'], [N * t, 'Two things: ÷ 60 for turns per second, and ÷ 2 for a triangle.']],
        hints: ['Turns = the area under the speed line, which is a triangle.', 'rpm ÷ 60 = turns each second. Then height × time ÷ 2.'],
        sense: 'The answer is half the turns it would make if it kept its full speed for the same time.' };
    }
    /* a level line, then a straight fall, every corner where grid lines cross: the learner reads three heights and times off the graph */
    const m = pick(r, [{ what: 'to a jet engine on a test stand', y: 0.5, x: 10 }, { what: 'to a business-jet engine on a test stand', y: 0.1, x: 20 }, { what: 'to a helicopter engine on a test stand', y: 0.02, x: 50 }, { what: 'from one tank of an airliner to another', y: 1, x: 50 }, { what: 'from a fuel truck into a tank', y: 5, x: 20 }]), D = span(r, 0.776, 0.838, 0.0005);
    const j1 = span(r, 4, 6, 1), j2 = span(r, 1, j1 - 2, 1), i1 = span(r, 1, 3, 1), i2 = span(r, Math.max(4, i1 + 2), 6, 1), A = rnd(j1 * m.y, 0.01), B = rnd(j2 * m.y, 0.01), t1 = i1 * m.x, t2 = i2 * m.x, dt = t2 - t1, m1 = A * t1, m2 = (A + B) / 2 * dt, V = m1 + m2, M = V * D;
    return { tri: true, graph: { kind: 'area', x: m.x, y: m.y, unit: 'L/s', name: 'fuel flow', i1, i2, j1, j2, read: [A, B, t1, t2], says: `The flow of fuel ${m.what}, in litres per second, against time in seconds. Grid lines stand every ${sig(m.y)} L/s and every ${m.x} s. The line has three corners. First: 0 s, ${sig(A)} L/s. Second: ${t1} s, ${sig(A)} L/s, so it is level up to here. Third: ${t2} s, ${sig(B)} L/s, after a straight fall; the graph ends here.` },
      ctx: `A meter measures fuel in litres. The graph shows the flow of fuel ${m.what}: level at first, then falling in a straight line. One litre of this fuel has a mass of ${sig(D, 4)} kg. How many kilograms flow in the whole time shown? Read the graph at its corners.`,
      givens: [['mass of one litre', D, 'kg/L', sig(D, 4)]],
      steps: [{ label: 'Level part', show: `${sig(A)} L/s × ${t1} s`, v: m1, unit: 'L', tol: rel(m1, TOLG) }, { label: 'Falling part', show: `(${sig(A)} + ${sig(B)}) L/s ÷ 2 × ${dt} s`, v: m2, unit: 'L', tol: rel(m2, TOLG), traps: [[(A + B) / 2 * t2, 'The fall starts at the end of the level part. Use only the time the fall takes.'], [(A + B) * dt, 'Halve the sum: the average is halfway between.'], [A * dt, 'That holds the first flow while it is falling. Use the average of the two ends.'], [B * dt, 'That uses the lowest flow for the whole fall. Use the average of the two ends.'], [(A - B) / 2 * dt, 'That is only the triangle on top. Add the rectangle under it.']] }, { label: 'Mass', show: q => `(${q(m1)} + ${q(m2)}) L × ${sig(D, 4)} kg/L`, work: q => (q(m1) + q(m2)) * D, v: M, unit: 'kg', tol: rel(M, TOLG) }],
      ask: 'Mass', ans: M, unit: 'kg', tol: rel(M, TOLG),
      traps: [[V, 'That is in litres. Multiply by the mass of one litre.'], [V / D, 'Multiply by the mass of one litre: L × kg/L = kg.'], [A * t2 * D, 'That holds the first flow all the way. The flow falls in the second part: use its average height there.'], [(A + B) / 2 * t2 * D, 'The average height fits only the falling part. The level part is a rectangle of its own.'], [m1 * D, 'That is the level part only. Add the area under the falling part.'], [m2 * D, 'That is the falling part only. Add the rectangle under the level part.'], [(m1 + (A + B) / 2 * t2) * D, 'The fall starts at the end of the level part. Use only the time the fall takes.'], [(m1 + (A - B) / 2 * dt) * D, 'Under the falling line there is a rectangle too, down to zero flow. Use the average height of the two ends.']],
      hints: ['Litres = area under the line. Cut it at the corner: a rectangle, then a shape with a sloping top.', 'For the sloping part: average height × the time it takes. Then litres × kg/L = kg.'],
      sense: 'In litres, the answer must be less than the first height held for the whole time, and more than the last height held for the whole time.' };
  })
};

/* ---------- 4 · an integral between two times ---------- */
S['f2.integ'] = {
  title: 'Integrate a curve between two times', unit: 'f2',
  gen: drawn('f2.integ', ['fall', 'ramp', 'square', 'run'], (k, r, o) => {
    /* the two ends: the running total at the later and the earlier time, then the difference */
    const ends = (what, u, terms, showAt, t1, t2, extra = []) => { const sum = (t, q = x => x) => q(terms(t).reduce((a, x) => a + q(x), 0)), F2 = sum(t2), F1 = sum(t1);
      return { F1, F2, D: F2 - F1, rough: [sum(t2, three) - sum(t1, three), three(F2) - three(F1)], steps: [{ label: `Total up to ${sig(t2)} s`, show: showAt(t2), v: F2, unit: u, tol: rel(F2, TOL), traps: extra }, { label: `Total up to ${sig(t1)} s`, show: showAt(t1), v: F1, unit: u, tol: rel(F1, TOL) }, { label: what, show: q => `${q(F2)} ${u} − ${q(F1)} ${u}`, work: q => q(F2) - q(F1), v: F2 - F1, unit: u }] }; };
    if (k === 'fall') {
      const m = an(r, o, [{ what: 'An airliner engine in the climb burns', of: 'fuel', a: [1.8, 3], T: 1200, qb: 0.0001 }, { what: 'A fighter engine in a fast climb burns', of: 'fuel', a: [2, 3.4], T: 300, qb: 0.001 }, { what: 'A tank being emptied loses', of: 'water', a: [12, 40], T: 400, qb: 0.01 }]);
      const a = span(r, m.a[0], m.a[1], 0.1), b = Math.max(m.qb, rnd(a * span(r, 0.4, 0.6, 0.01) / m.T, m.qb)), t1 = span(r, 0.15 * m.T, 0.35 * m.T, 10), t2 = span(r, 0.7 * m.T, m.T, 10);
      const e = ends(m.of === 'fuel' ? 'Fuel' : 'Water', 'kg', t => [a * t, -b * t * t / 2], t => `${sig(a)} × ${sig(t)} − ${sig(b)} × ${sig(t)}² ÷ 2`, t1, t2, [[a * t2 - b * t2 * t2, 'Divide by the new power: t becomes t²/2.']]);
      return { ctx: `${m.what} W = ${sig(a)} − ${sig(b)}t kilograms of ${m.of} each second, with t in seconds. How much ${m.of === 'fuel' ? 'is burned' : 'drains out'} between t = ${sig(t1)} s and t = ${sig(t2)} s?`,
        givens: [['plain number', a, 'kg/s'], ['number in front of t', b, 'kg/s²'], ['earlier time', t1, 's'], ['later time', t2, 's']], steps: e.steps,
        ask: m.of === 'fuel' ? 'Fuel' : 'Water', ans: e.D, unit: 'kg', rough: e.rough, tol: rel(e.D, TOL2),
        traps: [[e.F2, 'That is the total from zero. Take away what had gone by the earlier time.'], [e.F2 + e.F1, 'Subtract the total up to the earlier time: do not add it.'], [a * (t2 - t1) - b * (t2 * t2 - t1 * t1), 'Divide the t² term by 2: the integral of t is t²/2.'], [a * (t2 - t1) - b * (t2 - t1) ** 2 / 2, 'Square each time first, then subtract. (t₂ − t₁)² is not t₂² − t₁².'], [(a - b * t2) * (t2 - t1), 'That holds the last flow all the way. Integrate, because the flow keeps changing.'], [a * (t2 - t1), 'That holds the first number all the way. The flow falls: keep the second term.']],
        hints: ['Integrate each term: the plain number gives that number × t, and t gives t²/2.', 'Put in the later time, put in the earlier time, and subtract.'],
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
      return { ctx: `${m.what} W = ${sig(c)}t² kilograms of ${m.of} each second, with t in seconds. How much flows through between t = ${sig(t1)} s and t = ${sig(t2)} s?`,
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
  title: 'Chain two rates', unit: 'f2',
  gen: drawn('f2.chain', ['km', 'air', 'tip', 'grow'], (k, r, o) => {
    if (k === 'km') {
      const m = an(r, o, [{ what: 'An airliner engine in cruise', w: [0.5, 1.1], v: [225, 252], q: 0.001 }, { what: 'A turboprop engine in cruise', w: [0.08, 0.16], v: [125, 170], q: 0.001 }, { what: 'A helicopter engine in forward flight', w: [0.06, 0.14], v: [55, 80], q: 0.001 }, { what: 'A business-jet engine in cruise', w: [0.07, 0.2], v: [200, 245], q: 0.001 }]);
      const w = span(r, m.w[0], m.w[1], m.q), v = span(r, m.v[0], m.v[1], 1), y = w * (1000 / v);
      return { ctx: `${m.what} burns ${sig(w)} kg/s, and the aircraft flies at ${v} m/s. How much fuel does that engine burn for each kilometre?`,
        givens: [['fuel flow', w, 'kg/s'], ['speed', v, 'm/s'], ['1 km', 1000, 'm']],
        steps: [{ label: 'Fuel for 1 m', show: `${sig(w)} kg/s ÷ ${v} m/s`, v: w / v, unit: 'kg/m', traps: [[v / w, 'Wrong way up: kg/s goes on top, so that the seconds cancel and kg/m is left.'], [w * v, 'Divide by the speed, so that the seconds cancel.']] }, { label: 'Fuel for 1 km', show: q => `${q(w / v)} kg/m × 1,000 m/km`, work: q => q(w / v) * 1000, v: y, unit: 'kg' }],
        ask: 'Fuel per kilometre', ans: y, unit: 'kg/km', tol: rel(y, TOL),
        traps: [[w / v, 'Far too small for a kilometre. kg/s ÷ m/s gives the fuel for one metre: multiply by 1,000 m/km.'], [v / w, 'Wrong way up: that is metres for each kilogram.'], [w * v, 'Divide by the speed, so that the seconds cancel.'], [v / w / 1000, 'Wrong way up: that is kilometres for each kilogram.']],
        hints: ['kg/s ÷ m/s = kg/m: the seconds cancel.', 'Then 1 km is 1,000 m.'],
        sense: 'One airliner engine burns about 2 to 5 kg for each kilometre. A small engine burns about 0.3 to 2.5 kg.' };
    }
    if (k === 'air') {
      const m = pick(r, [{ what: 'An airliner climbs', v: [8, 16] }, { what: 'A business jet climbs', v: [14, 22] }, { what: 'A light propeller aircraft climbs', v: [2.5, 5.5] }, { what: 'A weather balloon rises', v: [4, 6.5] }]);
      const v = span(r, m.v[0], m.v[1], 0.01), L = span(r, 5.5, 7.5, 0.1), u = v * 60 / 1000, y = u * L;
      return { ctx: `${m.what} at ${sig(v)} m/s. Today the air gets ${sig(L)} K colder for each kilometre of height. By how many kelvin does the air outside get colder each minute, as it climbs?`,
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
        hints: ['Tip speed = one lap (πD) × laps per second. One lap is fixed, so only the laps per second change.', 'rpm/s ÷ 60 gives laps (turns) per second, gained each second.'],
        sense: 'Free fall is about 10 m/s each second. A helicopter’s rotor tips gain about 2 to 10 m/s each second, and the tips of an engine’s fan or a small wheel about 13 to 280.' };
    }
    const m = pick(r, [{ what: 'A turbine disc and its blade', g: [6, 9, 0.1], w: [1.3, 4, 0.1], u: 'grow outwards' }, { what: 'A turbine casing', g: [7, 12, 0.1], w: [1.3, 2.5, 0.1], u: 'grows outwards' }, { what: 'A combustor liner', g: [4, 8, 0.1], w: [8, 25, 0.5], u: 'grows longer' }]);
    const g = span(r, ...m.g), w = span(r, ...m.w), y = g * w, t = span(r, 5, 40, 1), T = y * t / 1000;
    return { ctx: `${m.what} ${m.u} by ${sig(g)} thousandths of a millimetre (µm) for each kelvin. ${m.u === 'grow outwards' ? 'They warm' : 'It warms'} at ${sig(w)} K/s for ${t} s. How much growth is that, in mm?`,
      givens: [['growth for each kelvin', g, 'µm/K'], ['warming rate', w, 'K/s'], ['time', t, 's'], ['1 mm', 1000, 'µm']],
      steps: [{ label: 'Growth rate', show: `${sig(g)} µm/K × ${sig(w)} K/s`, v: y, unit: 'µm/s', traps: [[g / w, 'Too small. Multiply: µm/K × K/s, so the kelvins cancel.']] }, { label: 'Growth', show: q => `${q(y)} µm/s × ${t} s ÷ 1,000 µm/mm`, work: q => q(y) * t / 1000, v: T, unit: 'mm', traps: [[y * t, 'That is in µm. Divide by 1,000 for mm.']] }],
      ask: 'Growth', ans: T, unit: 'mm', within: [0.1, 4], tol: rel(T, TOL),
      traps: [[y * t, 'That is in µm. Divide by 1,000 for mm.'], [y / 1000, 'That is the growth in one second. Multiply by the time.'], [g / w * t / 1000, 'Too small. Multiply the two rates, so that the kelvins cancel.']],
      hints: ['µm per kelvin × kelvin per second = µm per second.', 'Then × the seconds, and ÷ 1,000 for millimetres.'],
      sense: 'Hot parts grow by tenths of a millimetre up to a few millimetres. The gap at a blade tip is about half a millimetre, so this growth matters.' };
  })
};

/* ---------- 6 · letters: the power rule both ways ---------- */
/* the three methods, each with its own m: the line shown with it (method) and the line after a miss that has no name (methodMiss) */
const DIFF = { m: 'diff', method: 'Method: take the terms one at a time. The power comes down in front, and the new power is one less. A plain number has slope 0.', methodMiss: 'Check it line by line on the scratch pad: write each term, bring its power down in front, and make the new power one less.' };
const INT = { m: 'int', method: 'Method: take the terms one at a time. The power goes up by one, and you divide by the new power. Then put in the starting value, if there is one.', methodMiss: 'Check it line by line on the scratch pad: write each term, raise its power by one, and divide by the new power. Then ask: is there a starting value?' };
const BETWEEN = { m: 'between', method: 'Method: integrate each term. Put in the later time, put in the earlier time, and subtract.', methodMiss: 'Check it line by line on the scratch pad: write the integral up to time t, then the same formula up to time b. Then subtract the second from the first.' };
S['f2.derive'] = {
  title: 'Differentiate and integrate formulas', unit: 'f2', kind: 'formula',
  gen(r, o) {
    const t = [5, 60], tip = 'Type t^2 for t², t^3 for t³.', tip2 = n => `Type t^${n} for t${n === 2 ? '²' : '³'} and b^${n} for b${n === 2 ? '²' : '³'}.`;
    /* the skill's first problem, beside its worked example, has one term (one: true); the player asks for it with solo and proof both false */
    const first = o && o.solo === false && o.proof === false, all = [
      { ...DIFF, ctx: 'A truck has pumped V = at − bt² litres into a tank after t seconds. Write the flow dV/dt.', ask: 'dV/dt =', expr: 'a - 2*b*t', vars: { a: [20, 60], b: [0.01, 0.1], t },
        traps: [['a*t - b*t^2', 'That is the formula you started from. Take its slope: each power goes down by one.'], ['a*t^2/2 - b*t^3/3', 'That goes the other way: it adds up. Here you need the slope, so each power goes down by one.'], ['a - b*t', 'The power 2 comes down in front: the slope of t² is 2t.'], ['a*t - 2*b*t', 'The slope of a × t is just a.'], ['a - 2*b*t^2', 'The power goes down by one: t² becomes 2t.'], ['a + 2*b*t', 'Keep the minus sign in front of the b term.'], ['-2*b*t', 'Keep the a: the slope of a × t is a, not zero.'], ['a - 2*b', 'The slope of t² still has a t in it: 2t.']],
        hints: ['Take the terms one at a time. The letters a and b stay in front.'], hints1: ['The slope of a × t is a. The slope of t² is 2t.'],
        work: ['Slope of a × t: a', 'Slope of bt²: b × 2t', 'dV/dt = a − 2bt'], show: 'dV/dt = a − 2bt' },
      { ...DIFF, ctx: 'An aircraft already rolling at speed u accelerates along the runway: s = ut + at²/2. Write its speed ds/dt.', ask: 'ds/dt =', expr: 'u + a*t', vars: { u: [2, 12], a: [1.5, 4], t },
        traps: [['u*t + a*t^2/2', 'That is the formula you started from. Take its slope: each power goes down by one.'], ['u*t^2/2 + a*t^3/6', 'That goes the other way: it adds up. Here you need the slope, so each power goes down by one.'], ['u + a*t/2', 'The slope of t² is 2t, and half of 2t is t.'], ['u + 2*a*t', 'Keep the ÷ 2: a × 2t ÷ 2 = a × t.'], ['a*t', 'Keep the u: it was already rolling.'], ['u*t + a*t', 'The slope of ut is just u.'], ['u + a', 'The slope of t² is 2t: a t is left.']],
        hints: ['Take the terms one at a time. The slope of t² is 2t.'], hints1: ['The slope of ut is u. The slope of at²/2 is a × 2t ÷ 2.'],
        work: ['Slope of ut: u', 'Slope of at²/2: a × 2t ÷ 2 = a × t', 'ds/dt = u + at'], show: 'ds/dt = u + at' },
      { ...DIFF, ctx: `An engine accelerates: N = c + bt² − kt³, where c is its speed at the start. Write how fast it speeds up, dN/dt. ${tip}`, ask: 'dN/dt =', expr: '2*b*t - 3*k*t^2', vars: { c: [2000, 9000], b: [100, 500], k: [0.5, 5], t: [1, 9] },
        traps: [['c + b*t^2 - k*t^3', 'That is the formula you started from. Take its slope: each power goes down by one.'], ['c*t + b*t^3/3 - k*t^4/4', 'That goes the other way: it adds up. Here you need the slope, so each power goes down by one.'], ['c + 2*b*t - 3*k*t^2', 'The start speed c never changes, so its slope is 0.'], ['b*t - k*t^2', 'The powers come down in front: 2 for t², 3 for t³.'], ['2*b*t - 3*k*t', 'The new power is 2: t³ becomes 3t².'], ['2*b*t + 3*k*t^2', 'Keep the minus sign in front of the k term.'], ['2*b*t - 2*k*t^2', 'For t³ the power that comes down is 3.'], ['2*b*t^2 - 3*k*t^3', 'Each power goes down by one.']],
        hints: ['A plain number has slope 0. The slope of t³ is 3t².'], hints1: ['Slope of c: 0. Slope of bt²: 2bt. Slope of kt³: 3kt².'],
        work: ['Slope of c: 0', 'Slope of bt²: 2bt', 'Slope of kt³: 3kt²', 'dN/dt = 2bt − 3kt²'], show: 'dN/dt = 2bt − 3kt²' },
      { ...DIFF, one: true, ctx: 'The kinetic energy of an aircraft is E = mV²/2, with mass m and speed V. How much energy does each extra m/s cost? Write dE/dV. Here V plays the part that t had.', ask: 'dE/dV =', expr: 'm*V', vars: { m: [1000, 90000], V: [20, 250] },
        traps: [['m*V^2/2', 'That is the formula you started from. Take its slope: each power goes down by one.'], ['m*V^3/6', 'That goes the other way: it adds up. Here you need the slope, so each power goes down by one.'], ['m*V/2', 'The slope of V² is 2V, and half of 2V is V.'], ['2*m*V', 'Keep the ÷ 2: m × 2V ÷ 2 = mV.'], ['m*V^2', 'The power goes down by one: V² becomes 2V.'], ['m', 'The slope of V² is 2V: a V is left.']],
        hints: ['m/2 is a number in front: it stays. The slope of V² is 2V.'], hints1: ['m/2 stays in front: m/2 × 2V.'],
        work: ['Slope of V²: 2V', 'dE/dV = m × 2V ÷ 2', 'dE/dV = mV'], show: 'dE/dV = mV' },
      { ...DIFF, one: true, ctx: 'The power a fan needs grows with the cube of its speed: P = kN³. Write dP/dN, the extra power for each extra rpm. Here N plays the part that t had. Type N^2 for N².', ask: 'dP/dN =', expr: '3*k*N^2', vars: { k: [0.0001, 0.01], N: [500, 3000] },
        traps: [['k*N^3', 'That is the formula you started from. Take its slope: each power goes down by one.'], ['k*N^4/4', 'That goes the other way: it adds up. Here you need the slope, so each power goes down by one.'], ['k*N^2', 'The power 3 comes down in front.'], ['3*k*N^3', 'The power goes down by one: N³ becomes 3N².'], ['3*k*N', 'The new power is 2: 3N².'], ['2*k*N^2', 'The power that comes down is 3.'], ['3*N^2', 'The k stays in front.']],
        hints: ['The slope of t³ is 3t², so the slope of N³ is 3N².'], hints1: ['k stays in front: k × 3N².'],
        work: ['Slope of N³: 3N²', 'dP/dN = 3kN²'], show: 'dP/dN = 3kN²' },
      { ...DIFF, one: true, ctx: 'A round duct of radius r has area A = πr². Write dA/dr, the extra area for each extra bit of radius. Here r plays the part that t had.', ask: 'dA/dr =', expr: '2*pi*r', vars: { r: [0.1, 2] },
        traps: [['pi*r^3/3', 'That goes the other way: it adds up. Here you need the slope, so each power goes down by one.'], ['pi*r', 'The power 2 comes down in front: 2πr.'], ['2*pi*r^2', 'The power goes down by one: r² becomes 2r.'], ['pi*r^2', 'That is the area itself. Take its slope.'], ['2*r', 'The π stays in front.'], ['2*pi', 'The slope of r² is 2r: an r is left.']],
        hints: ['π is a number in front: it stays. The slope of r² is 2r.'], hints1: ['π stays in front: π × 2r.'],
        work: ['Slope of r²: 2r', 'dA/dr = 2πr'], show: 'dA/dr = 2πr' },

      { ...INT, ctx: `In a climb the fuel flow falls: W = a − bt. Write the fuel m burned from time 0 to time t. ${tip}`, ask: 'm =', expr: 'a*t - b*t^2/2', vars: { a: [1, 4], b: [0.0002, 0.01], t: [50, 300] },
        traps: [['a - b*t', 'That is the rate itself. Add it up: raise each power by one, and divide by the new power.'], ['a*t - b*t^2', 'Divide by the new power: the integral of t is t²/2.'], ['a - b*t^2/2', 'The integral of a plain number a is a × t.'], ['-b', 'That is the slope of W. Here you add W up: integrate.'], ['a*t - 2*b*t^2', 'Divide by the new power, do not multiply.'], ['a*t - b*t/2', 'The power goes up by one: t becomes t²/2.'], ['a*t + b*t^2/2', 'Keep the minus sign in front of the b term.'], ['(a - b*t)*t', 'That holds the last flow all the way. The flow was higher before: integrate each term.']],
        hints: ['Add up each term: the power goes up by one, and you divide by the new power.'], hints1: ['The integral of a is a × t. The integral of t is t²/2.'],
        work: ['Integral of a: a × t', 'Integral of bt: bt²/2', 'm = at − bt²/2'], show: 'm = at − bt²/2' },
      { ...INT, ctx: `An aircraft’s speed is V = u + at. Write the distance s it covers from time 0 to time t. ${tip}`, ask: 's =', expr: 'u*t + a*t^2/2', vars: { u: [2, 40], a: [1, 4], t },
        traps: [['u + a*t', 'That is the rate itself. Add it up: raise each power by one, and divide by the new power.'], ['u*t + a*t^2', 'Divide by the new power: the integral of t is t²/2.'], ['a', 'That is the slope of V. The distance adds V up: integrate.'], ['(u + a*t)*t', 'That holds the last speed all the way. It was slower before: integrate each term.'], ['u + a*t^2/2', 'The integral of a plain number u is ut.'], ['a*t^2/2', 'Keep the u: its integral is ut.']],
        hints: ['Distance is the area under the speed. Integrate each term.'], hints1: ['The integral of u is ut. The integral of t is t²/2.'],
        work: ['Integral of u: ut', 'Integral of a × t: at²/2', 's = ut + at²/2'], show: 's = ut + at²/2' },
      { ...INT, one: true, ctx: `A pump runs up, and its flow grows as W = kt². Write the mass m it delivers from time 0 to time t. ${tip}`, ask: 'm =', expr: 'k*t^3/3', vars: { k: [0.01, 3], t: [2, 20] },
        traps: [['k*t^2', 'That is the rate itself. Add it up: raise each power by one, and divide by the new power.'], ['k*t^3', 'Divide by the new power, 3.'], ['k*t^3/2', 'The new power is 3, so divide by 3.'], ['2*k*t', 'That is the slope of W. Here you add W up: integrate.'], ['k*t^2/3', 'The power goes up by one: t² becomes t³/3.'], ['3*k*t^3', 'Divide by the new power, do not multiply.']],
        hints: ['The power goes up by one, and you divide by the new power.'], hints1: ['The integral of t² is t³/3. The k stays in front.'],
        work: ['Integral of t²: t³/3', 'm = kt³/3'], show: 'm = kt³/3' },
      { ...INT, ctx: `On its take-off run an aircraft’s speed is V = bt − ct², because the thrust fades. Write the distance s from time 0 to time t. ${tip}`, ask: 's =', expr: 'b*t^2/2 - c*t^3/3', vars: { b: [2, 4], c: [0.01, 0.05], t: [5, 30] },
        traps: [['b*t - c*t^2', 'That is the rate itself. Add it up: raise each power by one, and divide by the new power.'], ['b*t^2 - c*t^3', 'Divide each term by its new power: 2 and 3.'], ['b - 2*c*t', 'That is the slope of V. The distance adds V up: integrate.'], ['b*t^2/2 - c*t^3/2', 'The second term’s new power is 3, so divide by 3.'], ['b*t^2/2 + c*t^3/3', 'Keep the minus sign in front of the c term.'], ['b*t/2 - c*t^2/3', 'Each power goes up by one.']],
        hints: ['Integrate each term: the power goes up by one, then divide by the new power.'], hints1: ['The integral of t is t²/2. The integral of t² is t³/3.'],
        work: ['Integral of bt: bt²/2', 'Integral of ct²: ct³/3', 's = bt²/2 − ct³/3'], show: 's = bt²/2 − ct³/3' },
      { ...INT, ctx: `A tank holds f kilograms at time 0. The engine burns W = a − bt each second. Write the fuel left, m, at time t. ${tip}`, ask: 'm =', expr: 'f - a*t + b*t^2/2', vars: { f: [5000, 20000], a: [1, 4], b: [0.001, 0.01], t: [50, 300] },
        traps: [['f - a*t - b*t^2/2', 'Take away the whole integral: minus a minus is a plus.'], ['a*t - b*t^2/2', 'That is the fuel burned. The fuel left is f minus that.'], ['f + a*t - b*t^2/2', 'The engine burns fuel, so take the integral away from f.'], ['f - a*t + b*t^2', 'Divide by the new power: the integral of t is t²/2.'], ['-a*t + b*t^2/2', 'Start from what the tank held at time 0: f.']],
        hints: ['Find the fuel burned first. Then take it away from what the tank held at the start.'], hints1: ['Burned: at − bt²/2. Left: f minus all of that.'],
        work: ['Left = f − burned', 'Burned: integral of a − bt = at − bt²/2', 'm = f − (at − bt²/2)', 'm = f − at + bt²/2'], show: 'm = f − at + bt²/2' },
      { ...INT, ctx: `Metal at temperature c warms at a rate that fades: a − bt kelvin each second. Write its temperature T at time t. ${tip}`, ask: 'T =', expr: 'c + a*t - b*t^2/2', vars: { c: [280, 600], a: [5, 20], b: [0.05, 0.5], t: [2, 20] },
        traps: [['a*t - b*t^2/2', 'That is the rise only. Add the temperature it started at, c.'], ['c + a - b*t', 'That adds the rate, not its integral.'], ['c + a*t - b*t^2', 'Divide by the new power: the integral of t is t²/2.'], ['c*t + a*t - b*t^2/2', 'The start temperature c is added once. It is not a rate, so no t.'], ['c - a*t + b*t^2/2', 'The metal warms, so add the rise.']],
        hints: ['The integral of the rate gives the rise. What was the temperature before it rose?'], hints1: ['Rise: at − bt²/2. Then add the start temperature c.'],
        work: ['T = start + rise', 'Rise: integral of a − bt = at − bt²/2', 'T = c + at − bt²/2'], show: 'T = c + at − bt²/2' },
      { ...BETWEEN, ctx: `A rotor speeds up from rest: n = kt turns per second. Write the number of turns R it makes between time b and a later time t. ${tip2(2)}`, ask: 'R =', expr: 'k*(t^2 - b^2)/2', vars: { k: [1, 9], b: [2, 10], t: [15, 40] },
        traps: [['k*t', 'That is the rate itself. Add it up: raise each power by one, and divide by the new power.'], ['k*t^2/2', 'That counts from time 0. Take away the turns made before time b.'], ['k*(t - b)^2/2', 'Square each time first, then subtract.'], ['k*(t^2 - b^2)', 'Divide by the new power: the integral of t is t²/2.'], ['k*(t - b)', 'That is the gain in speed. The turns are its integral.'], ['k*(b^2 - t^2)/2', 'Order: the later time first.']],
        hints: ['Integrate, put in the later time, put in the earlier time, and subtract.'], hints1: ['Up to time b, the same formula with b in place of t. Then subtract.'],
        work: ['Up to time t: R = kt²/2', 'Up to time b: kb²/2', 'Between: kt²/2 − kb²/2', 'R = k(t² − b²)/2'], show: 'R = k(t² − b²)/2' },
      { ...BETWEEN, ctx: `A pump runs up, and its flow grows as W = kt². Write the mass m it delivers between time b and a later time t. ${tip2(3)}`, ask: 'm =', expr: 'k*(t^3 - b^3)/3', vars: { k: [0.01, 3], b: [2, 6], t: [9, 20] },
        traps: [['k*t^2', 'That is the rate itself. Add it up: raise each power by one, and divide by the new power.'], ['k*t^3/3', 'That counts from time 0. Take away what was delivered before time b.'], ['k*(t - b)^3/3', 'Cube each time first, then subtract.'], ['k*(t^3 - b^3)', 'Divide by the new power, 3.'], ['k*(t^3 - b^3)/2', 'The new power is 3, so divide by 3.'], ['k*(t^2 - b^2)', 'That is the change in the flow. The mass is its integral.'], ['k*(b^3 - t^3)/3', 'Order: the later time first.']],
        hints: ['Integrate, put in the later time, put in the earlier time, and subtract.'], hints1: ['Up to time b, the same formula with b in place of t. Then subtract.'],
        work: ['Up to time t: m = kt³/3', 'Up to time b: kb³/3', 'Between: kt³/3 − kb³/3', 'm = k(t³ − b³)/3'], show: 'm = k(t³ − b³)/3' },
      { ...BETWEEN, ctx: `An aircraft’s speed is V = u + at. Write the distance s it covers between time b and a later time t. ${tip2(2)}`, ask: 's =', expr: 'u*(t - b) + a*(t^2 - b^2)/2', vars: { u: [2, 40], a: [1, 4], b: [2, 10], t: [15, 40] },
        traps: [['u + a*t', 'That is the rate itself. Add it up: raise each power by one, and divide by the new power.'], ['u*t + a*t^2/2', 'That counts from time 0. Take away the distance covered before time b.'], ['u*(t - b) + a*(t - b)^2/2', 'Square each time first, then subtract.'], ['u*(t - b) + a*(t^2 - b^2)', 'Divide by the new power: the integral of t is t²/2.'], ['a*(t^2 - b^2)/2', 'Keep the u: its integral is ut.'], ['a*(t - b)', 'That is the gain in speed. The distance is the integral of the speed.'], ['u*(b - t) + a*(b^2 - t^2)/2', 'Order: the later time first.']],
        hints: ['Integrate, put in the later time, put in the earlier time, and subtract.'], hints1: ['Up to time b, the same formula with b in place of t. Then subtract.'],
        work: ['Up to time t: s = ut + at²/2', 'Up to time b: ub + ab²/2', 's = (ut + at²/2) − (ub + ab²/2)', 's = u(t − b) + a(t² − b²)/2'], show: 's = u(t − b) + a(t² − b²)/2' }
    ];
    let P; for (let n = 0; n < 90; n++) { P = pv('f2.derive', all, o); if (!first || P.one) break; } return P;
  }
};

/* ---------- the graph a problem is read from ----------
   practice.js draws skill.pic(P) inside the problem whenever P.tri is set, and a unit page shows it on its stage. It is drawn here, not in pics/,
   because the shared review page loads only this file. Everything to read is on a crossing of the grid; the numbers themselves are only
   in the description for a reader who can't see the graph. */
const GW = 440, GH = 368, OX = 92, OY = 272, SX = 52, SY = 38;
const CSS = 'svg.f2g{display:block;width:100%;height:auto}svg.f2g text{font:18px var(--f-ui);stroke:none;fill:var(--tri-1,var(--ink))}svg.f2g .g{stroke:var(--tri-2,var(--ink-2));stroke-width:1;opacity:.45}svg.f2g .a{stroke:var(--tri-1,var(--ink));stroke-width:2;fill:none}svg.f2g .c{stroke:var(--tri-1,var(--ink));stroke-width:4;fill:none;stroke-linejoin:round;stroke-linecap:round}svg.f2g .t{stroke:var(--tri-1,var(--ink));stroke-width:2.5;stroke-dasharray:9 5;fill:none}svg.f2g .o{fill:none;stroke:var(--tri-1,var(--ink));stroke-width:3}svg.f2g .d{fill:var(--tri-1,var(--ink));stroke:none}'
  + ':is(.pic,.u-fig):has(>svg.f2g){container:f2-g/inline-size}@container f2-g (max-width:480px){svg.f2g text{font-size:24px}}';
/* on a small phone the letters are large: the first title starts at its axis, and "time, s" stands in the middle where the last number is a wide one (1,200) */
const graph = P => { const g = P.graph; if (!g) return ''; const X = i => +(OX + i * SX).toFixed(1), Y = j => +(OY - j * SY).toFixed(1), ln = (a, b, c, d, k) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" class="${k}"/>`, t = (x, y, s, a) => `<text x="${x}" y="${y}"${a ? ` text-anchor="${a}"` : ''}>${s}</text>`, n = v => sig(rnd(v, 0.01), 5);
  const net = [0, 1, 2, 3, 4, 5, 6].map(i => ln(X(i), Y(0), X(i), Y(6), i ? 'g' : 'a') + ln(X(0), Y(i), X(6), Y(i), i ? 'g' : 'a') + (i % 2 ? '' : t(X(i), OY + 46, n(i * g.x), 'middle')) + (i && i % 2 ? '' : t(OX - 20, Y(i) + 7, n(i * g.y), 'end'))).join('');
  let body = '';
  if (g.kind === 'area') body = `<path d="M${X(0)} ${Y(g.j1)}H${X(g.i1)}L${X(g.i2)} ${Y(g.j2)}" class="c flow"/>${[[0, g.j1], [g.i1, g.j1], [g.i2, g.j2]].map(([i, j]) => `<circle cx="${X(i)}" cy="${Y(j)}" r="6" class="d"/>`).join('')}`;
  else { const k = (g.j2 - g.j1) / (g.i2 - g.i1), line = i => g.b + k * i, at = Array.from({ length: 61 }, (_, i) => i / 10).map(i => [i, line(i) - g.b * ((i - g.i0) / g.i0) ** 2]).filter(q => q[1] <= 6.3 && q[1] >= -0.001), lo = Math.max(0, -g.b / k), hi = Math.min(6, (6.2 - g.b) / k);
    body = `<path d="M${at.map(([i, j]) => `${X(i)} ${Y(j)}`).join('L')}" class="c amount"/>${ln(X(lo), Y(line(lo)), X(hi), Y(line(hi)), 't')}<circle cx="${X(g.i0)}" cy="${Y(line(g.i0))}" r="6" class="d"/>${[[g.i1, g.j1], [g.i2, g.j2]].map(([i, j]) => `<circle cx="${X(i)}" cy="${Y(j)}" r="8" class="o"/>`).join('')}`; }
  return `<svg class="f2g" viewBox="0 0 ${GW} ${GH}" role="img" aria-label="${g.says}"><style>${CSS}</style>${net}${body}${t(OX, 23, `${g.name}, ${g.unit}`)}${6 * g.x > 999 ? t(X(3), OY + 90, 'time, s', 'middle') : t(X(6), OY + 90, 'time, s', 'end')}</svg>`; };
S['f2.slope'].pic = S['f2.area'].pic = graph;

K.add(S);
})();
