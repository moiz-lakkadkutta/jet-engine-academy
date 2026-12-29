/* Jet Engine Academy · unit s1 skills (plan v2 §3): the pull of a spinning part, the stress at its root, what speed does to
   both, the ring that holds the blades, and turning the formulas round. Loaded after the runtime
   (kit/lesson/skills-runtime.js, which documents the problem format). Skill ids are frozen once merged.
   The wrong beliefs of the Watch come back here as numbers that nobody needs: a blade's thickness (s1.root), the distance to its
   tip (s1.pull), twice the speed (s1.speed), the pull of half the blades on half a ring (s1.ring). */
(function () {
'use strict';
const K = window.JetSkillsRT;
const { PI, sig, pick, cycle, span, rel } = K;
const S = {};
/* the types of a skill in turn. A mission asks for its own three (kit/fun/short.js, order in fun/missions.js), the full practice draws as always */
const pv = (key, a, o) => { const m = window.JetFun && window.JetFun.kind ? window.JetFun.kind(key, a) : -1, i = m >= 0 ? m : o && o.first ? 0 : -1; if (i < 0) return cycle(key, a); if (m >= 0) K.bags[key] = []; K.LASTV = key + ':' + i; K.LASTN = a.length; return a[i]; };
/* how close an answer must be, rel(answer, share): wide enough for honest working to 3 figures (ω is squared, so its rounding counts twice), and narrow
   enough that no wrong method passes. test/routes.mjs tries both in every type of problem */
const G = 9.81, TAU = 2 * PI, r2 = (v, d) => Math.round(v / d) * d, om = n => TAU * n / 60;
/* rpm for a tip that moves at v m/s, round numbers only */
const rpmFor = (v, tip, d) => r2(v / tip * 60 / TAU, d);
const omega = n => ({ label: 'Angle each second, ω', show: `2π × ${sig(n)} ÷ 60`, v: om(n), unit: 'rad/s', traps: [[n / 60, 'That is turns each second. One turn is 2π radians: × 2π.'], [TAU * n, 'That is the angle in one minute. Divide by 60.']] });

S['s1.pull'] = {
  title: 'The pull of a spinning part', unit: 's1',
  gen(r, o) {
    const FAN = { what: 'A fan blade', m: [5, 14, .1], c: [.6, 1, .01], tip: 1.53, v: [330, 430], d: 10 }, TURB = { what: 'A turbine blade', m: [.2, .6, .01], c: [.3, .45, .005], tip: 1.12, v: [380, 480], d: 50 }, HELI = { what: 'A helicopter’s rotor blade', m: [60, 110, 1], c: [3.4, 4.2, .05], tip: 2, v: [195, 215], d: 1 }, WASH = { what: 'A wet towel in a washing machine', m: [.6, 2, .05], c: [.2, .26, .005], tip: 1, v: [22, 34], d: 20 };
    const draw = a => { const k = o && o.first ? FAN : pick(r, a), m = span(r, ...k.m), c = span(r, ...k.c), n = rpmFor(span(r, k.v[0], k.v[1], 1), c * k.tip, k.d), w = om(n); return { k, m, c, n, w, F: m * c * w * w / 1000 }; };
    const base = q => [[q.m * q.c * q.w / 1000, 'ω counts twice: multiply by ω × ω.'], [q.m * q.c * q.n * q.n / 1000, 'Turn rpm into rad/s first: × 2π ÷ 60.'], [q.m * q.c * (q.n / 60) ** 2 / 1000, 'That uses turns each second. ω is in radians each second: × 2π.'], [q.m * q.w * q.w / 1000, 'The distance from the axis is missing.'], [q.F * 1000, 'That is in newtons. The question asks for kN: ÷ 1,000.'], [2 * q.F, 'Take the distance from the axis, not twice that distance.']];
    const step = q => ({ label: 'Pull F = m × r × ω²', show: `${sig(q.m)} kg × ${sig(q.c)} m × (${sig(q.w)} rad/s)² ÷ 1,000`, v: q.F, unit: 'kN' });
    const giv = q => [['mass m', q.m, 'kg'], ['axis to centre of mass, r', q.c, 'm'], ['speed', q.n, 'rpm']];
    const hints = ['First turn rpm into rad/s: × 2π ÷ 60.', 'Then F = m × r × ω². ω is squared, r goes to the centre of mass.'];
    return pv('s1.pull', [
      () => { const q = draw([FAN, TURB, HELI, WASH]); return { ctx: `${q.k.what} has a mass of ${sig(q.m)} kg. Its centre of mass is ${sig(q.c)} m from the axis. It turns at ${sig(q.n)} rpm. How hard does it pull outwards?`,
        givens: giv(q), steps: [omega(q.n), step(q)], ask: 'Pull', ans: q.F, unit: 'kN', tol: rel(q.F, .015), traps: base(q), hints, sense: q.k === WASH ? 'The pull is hundreds of times the towel’s own weight: that is how the water gets out.' : `The pull is ${q.k === HELI ? 'hundreds' : 'thousands'} of times the part’s own weight: ω² is a big number.` }; },
      () => { const q = draw([FAN, TURB, HELI]), t = q.F / G; return { ctx: `${q.k.what} of ${sig(q.m)} kg turns at ${sig(q.n)} rpm. Its centre of mass is ${sig(q.c)} m from the axis. How many tonnes, hanging from its root, would pull just as hard?`,
        givens: [...giv(q), ['gravity g', G, 'm/s²']],
        steps: [omega(q.n), step(q), { label: 'The same pull, hanging', show: `${sig(q.F)} kN ÷ ${G} m/s²`, v: t, unit: 't', traps: [[q.F * G, 'Divide by g: a mass × g gives a pull.']] }],
        ask: 'Hanging mass', ans: t, unit: 't', tol: rel(t, .018),
        traps: [[q.F, 'That is the pull in kN. How many tonnes make that pull? Divide by g.'], [t * 1000, 'That is in kilograms. The question asks for tonnes: ÷ 1,000.'], [q.F * G, 'Divide by g: a mass × g gives a pull.'], [t * q.w ** -1, 'ω counts twice: multiply by ω × ω.'], [2 * t, 'Take the distance from the axis, not twice that distance.']],
        hints: ['Find the pull first: F = m × r × ω², with ω in rad/s.', 'One tonne hanging pulls with 9.81 kN.'], sense: 'One tonne pulls with about 10 kN, so the answer is about a tenth of the pull in kN.' }; },
      () => { const c = span(r, .25, .6, .01), n = span(r, 3000, 9000, 50), w = om(n), m = span(r, .2, 3, .05), F = +(m * c * w * w / 1000).toPrecision(4), M = F * 1000 / (c * w * w); return { ctx: `A rig tests how strong a blade’s root is. It spins a steel block, with its centre ${sig(c)} m from the axis, at ${sig(n)} rpm. The block must pull with ${sig(F)} kN. What mass must it have?`,
        givens: [['pull F', F, 'kN'], ['axis to the block’s centre, r', c, 'm'], ['speed', n, 'rpm']],
        steps: [omega(n), { label: 'Mass = F ÷ (r × ω²)', show: `${sig(F)} kN × 1,000 ÷ (${sig(c)} m × (${sig(w)} rad/s)²)`, v: M, unit: 'kg' }],
        ask: 'Mass', ans: M, unit: 'kg', tol: rel(M, .015),
        traps: [[M / 1000, 'Turn kN into newtons first: × 1,000.'], [M * w, 'ω counts twice: divide by ω × ω.'], [F * 1000 / (c * n * n), 'Turn rpm into rad/s first: × 2π ÷ 60.'], [M * c, 'The distance from the axis is missing: divide by r too.'], [M * c * c, 'Divide by r, do not multiply.'], [F / G * 1000, 'That is the mass that would hang still. This one spins: F = m × r × ω².']],
        hints: ['Turn F = m × r × ω² round, so that m stands alone.', 'm = F ÷ (r × ω²), with F in newtons and ω in rad/s.'], sense: 'A small block is enough: at this speed each kilogram pulls with tonnes.' }; },
      () => { const q = draw([FAN, HELI]), tip = r2(q.c * (q.k === FAN ? span(r, 1.45, 1.6, .01) : span(r, 1.9, 2.1, .01)), .01), P = q.m * tip * q.w * q.w / 1000; return { ctx: `${q.k.what} has a mass of ${sig(q.m)} kg. Its tip is ${sig(tip)} m from the axis, and its centre of mass is ${sig(q.c)} m from the axis. It turns at ${sig(q.n)} rpm. How hard does it pull on its root?`,
        givens: [['mass m', q.m, 'kg'], ['axis to tip', tip, 'm'], ['axis to centre of mass', q.c, 'm'], ['speed', q.n, 'rpm']], steps: [omega(q.n), step(q)], ask: 'Pull', ans: q.F, unit: 'kN', tol: rel(q.F, .015),
        traps: [[P, 'Not all the blade is at the tip. Use the distance to its centre of mass.'], [q.m * (tip - q.c) * q.w * q.w / 1000, 'Measure r from the axis, not from the tip.'], ...base(q)], hints: ['Two distances are given. The pull of the whole blade uses its centre of mass.', hints[1]], sense: 'The blade pulls as if all its mass were at its centre of mass.' }; }
    ], o)();
  }
};

/* straight blades: L long, the middle at rm, the tip at a speed that is usual for the machine */
const MAT = { ti: ['titanium', 4430], st: ['steel', 7850], al: ['aluminium', 2800], cf: ['carbon-fibre', 1600], ni: ['nickel alloy', 8200] };
S['s1.root'] = {
  title: 'Stress at the root', unit: 's1',
  gen(r, o) {
    const area = 'Stress in MPa is the pull in newtons ÷ the area in mm². 1 cm² is 100 mm².';
    return pv('s1.root', [
      () => { const k = o && o.first ? 0 : Math.floor(r() * 3), Q = [{ what: 'fan blade', mat: MAT.ti, L: [.5, 1, .01], h: .42, v: [340, 430], d: 10, th: [15, 30, 1] }, { what: 'compressor blade', mat: pick(r, [MAT.ti, MAT.st]), L: [.05, .12, .005], h: 3, v: [300, 380], d: 50, th: [2, 6, .5] }, { what: 'wind-turbine blade', mat: ['glass-fibre', 1900], L: [40, 60, 1], h: .05, v: [70, 85], d: .1, th: [300, 600, 10] }][k];
        const L = span(r, ...Q.L), rm = r2(L * (Q.h + .5), k === 2 ? .5 : .005), tip = rm + L / 2, n = +rpmFor(span(r, Q.v[0], Q.v[1], 1), tip, Q.d).toFixed(1), w = om(n), rho = Q.mat[1], s = rho * w * w * L * rm / 1e6, t = span(r, ...Q.th);
        return { ctx: `A straight ${Q.mat[0]} ${Q.what} is ${sig(L)} m long and ${sig(t)} mm thick. Its middle is ${sig(rm)} m from the axis. It turns at ${sig(n)} rpm. What is the stress at its root?`,
          givens: [['density ρ', rho, 'kg/m³'], ['length L', L, 'm'], ['axis to its middle, r', rm, 'm'], ['speed', n, 'rpm'], ['thickness', t, 'mm']],
          steps: [omega(n), { label: 'Stress at the root', show: `${sig(rho)} kg/m³ × (${sig(w)} rad/s)² × ${sig(L)} m × ${sig(rm)} m ÷ 1,000,000`, v: s, unit: 'MPa' }],
          ask: 'Stress', ans: s, unit: 'MPa', tol: rel(s, .015),
          traps: [[s * t / 1000, 'The thickness is not needed. A thicker blade has more area, and just as much more pull.'], [s / (t / 1000), 'The thickness is not needed. A thicker blade has more area, and just as much more pull.'], [rho * w * w * L * tip / 1e6, 'Use the distance to the blade’s middle, not to its tip.'], [s / w, 'ω counts twice: multiply by ω × ω.'], [rho * n * n * L * rm / 1e6, 'Turn rpm into rad/s first: × 2π ÷ 60.'], [rho * (n / 60) ** 2 * L * rm / 1e6, 'That uses turns each second. ω is in radians each second: × 2π.'], [s * 1e6, 'That is in Pa. The question asks for MPa: ÷ 1,000,000.'], [s / L, 'The blade’s length is missing.'], [s / rm, 'The distance from the axis to the middle is missing.']],
          hints: ['A straight blade: the area cancels, so no thickness is needed. First turn rpm into rad/s.', 'σ = ρ × ω² × L × r, with r to the blade’s middle.'], sense: k === 2 ? 'A wind turbine turns slowly, so its blades carry only a few MPa like this.' : 'Metal fan and compressor blades carry a few hundred MPa like this.' }; },
      () => { const k = o && o.first ? 0 : Math.floor(r() * 2), m = k ? span(r, .1, .5, .01) : span(r, 6, 15, .1), c = k ? span(r, .25, .4, .005) : span(r, .65, .95, .01), n = rpmFor(k ? span(r, 280, 340, 1) : span(r, 240, 290, 1), c, k ? 50 : 10), w = om(n), F = m * c * w * w / 1000, A = r2(F * 10 / span(r, 130, 280, 1), k ? .05 : .5), s = F * 10 / A;
        return { ctx: `A ${k ? 'compressor' : 'fan'} blade gets slimmer towards its tip. Its mass is ${sig(m)} kg, and its centre of mass is ${sig(c)} m from the axis. It turns at ${sig(n)} rpm. Its root has an area of ${sig(A)} cm². What is the stress there?`,
          givens: [['mass m', m, 'kg'], ['axis to centre of mass, r', c, 'm'], ['speed', n, 'rpm'], ['root area', A, 'cm²']],
          steps: [omega(n), { label: 'Pull F = m × r × ω²', show: `${sig(m)} kg × ${sig(c)} m × (${sig(w)} rad/s)² ÷ 1,000`, v: F, unit: 'kN' }, { label: 'Stress = pull ÷ area', show: `${sig(F)} kN × 1,000 ÷ (${sig(A)} cm² × 100)`, v: s, unit: 'MPa', traps: [[F / A, 'Units: kN to N is × 1,000, and cm² to mm² is × 100.']] }],
          ask: 'Stress', ans: s, unit: 'MPa', tol: rel(s, .017),
          traps: [[F, 'That is the pull in kN. Now divide it by the area.'], [s / 10, 'Units: kN to N is × 1,000, and cm² to mm² is × 100.'], [s * 10, '1 cm² is 100 mm², not 10.'], [s * 100, 'Turn cm² into mm²: × 100.'], [s / w, 'ω counts twice: multiply by ω × ω.'], [m * c * n * n / 100 / A, 'Turn rpm into rad/s first: × 2π ÷ 60.'], [F * A / 10, 'Divide by the area, do not multiply.']],
          hints: ['Two parts: the pull F = m × r × ω², then the pull ÷ the root’s area.', area], sense: 'Newtons ÷ mm² gives MPa. Blade roots carry a few hundred MPa at most like this.' }; },
      () => { const [a, b] = (([x, y]) => [MAT[x], MAT[y]])(pick(r, [['ti', 'cf'], ['st', 'ti'], ['al', 'ti'], ['cf', 'ti'], ['ti', 'al'], ['ni', 'ti']])), q = b[1] / a[1], s1 = span(r, 60, Math.min(300, 340 / q), 1), x = span(r, 1.2, 2, .1), s = s1 * q;
        return { ctx: `A straight ${a[0]} blade carries ${sig(s1)} MPa at its root. A new blade is made of ${b[0]} and is ${sig(x)} times as thick. It is just as long and turns just as fast. What stress does its root carry?`,
          givens: [['old stress', s1, 'MPa'], [`density, ${a[0]}`, a[1], 'kg/m³'], [`density, ${b[0]}`, b[1], 'kg/m³'], ['thickness, new ÷ old', x, '']],
          steps: [{ label: 'New density ÷ old density', show: `${sig(b[1])} ÷ ${sig(a[1])}`, v: q, unit: '' }, { label: 'New stress', show: `${sig(s1)} MPa × ${sig(q)}`, v: s, unit: 'MPa', traps: [[s1 / q, 'The new density goes on top: a heavier material gives more stress.']] }],
          ask: 'New stress', ans: s, unit: 'MPa', tol: rel(s, .008),
          traps: [[s / x, 'The thickness changes nothing: more area, and just as much more pull. Only the density counts.'], [s * x, 'The thickness changes nothing: more pull, and just as much more area. Only the density counts.'], [s1 / x, 'The thickness changes nothing. The density does.'], [s1 / q, 'The new density goes on top: a heavier material gives more stress.'], [s1, 'The thickness changes nothing, but the density does.'], [s1 * q * q, 'The density counts once.']],
          hints: ['Look at σ = ρ × ω² × L × r. Which of the changes is in it?', 'Only ρ changes: old stress × new density ÷ old density.'], sense: 'A lighter material gives less stress, a heavier one more.' }; },
      () => { const k = pick(r, [['A fan blade', 300, 900, 10, .5], ['A compressor blade', 15, 60, 1, .05], ['A turbine blade', 40, 140, 1, .05]]), F = span(r, k[1], k[2], k[3]), A = r2(F * 10 / span(r, 120, 320, 1), k[4]), s = F * 10 / A;
        return { ctx: `${k[0]} pulls on its root with ${sig(F)} kN. The root has an area of ${sig(A)} cm². What is the stress there?`,
          givens: [['pull', F, 'kN'], ['root area', A, 'cm²']], steps: [{ label: 'Pull', show: `${sig(F)} kN × 1,000`, v: F * 1000, unit: 'N' }, { label: 'Area', show: `${sig(A)} cm² × 100`, v: A * 100, unit: 'mm²', traps: [[A * 10, '1 cm² is 10 mm × 10 mm: 100 mm².']] }, { label: 'Stress = pull ÷ area', show: `${sig(F * 1000)} N ÷ ${sig(A * 100)} mm²`, v: s, unit: 'MPa' }],
          ask: 'Stress', ans: s, unit: 'MPa', tol: rel(s, .006),
          traps: [[s / 10, 'Units: kN to N is × 1,000, and cm² to mm² is × 100.'], [s * 10, '1 cm² is 100 mm², not 10.'], [s * 100, 'Turn cm² into mm²: × 100.'], [s / 1000, 'Turn kN into N: × 1,000.'], [A / F, 'Inverted: the pull goes on top.'], [F * A, 'Divide by the area, do not multiply.'], [F * A / 10, 'Divide by the area, do not multiply.']],
          hints: ['Stress = pull ÷ area.', area], sense: 'Newtons ÷ mm² gives MPa. Blade roots carry a few hundred MPa at most like this.' }; }
    ], o)();
  }
};

S['s1.speed'] = {
  title: 'Speed and pull', unit: 's1',
  gen(r, o) {
    const FAN = ['A fan blade', 2200, 3400, 10, 300, 900, 10], TC = ['A turbocharger’s turbine blade', 60000, 120000, 500, 1, 4, .1], HP = ['A turbine blade', 9000, 14000, 50, 40, 140, 1], k = o && o.first ? FAN : pick(r, [FAN, TC, HP]), n1 = span(r, k[1], k[2], k[3]);
    return pv('s1.speed', [
      () => { const F1 = span(r, k[4], k[5], k[6]), up = r() < .5, n2 = r2(n1 * (up ? span(r, 1.13, 1.35, .01) : span(r, .5, .87, .01)) /* far enough from 1 that doubling the change is never within the limit */, k[3]), q = n2 / n1, F2 = F1 * q * q;
        return { ctx: `${k[0]} pulls on its root with ${sig(F1)} kN at ${sig(n1)} rpm. How hard does it pull at ${sig(n2)} rpm?`,
          givens: [['pull', F1, 'kN'], ['old speed', n1, 'rpm'], ['new speed', n2, 'rpm']],
          steps: [{ label: 'New speed ÷ old speed', show: `${sig(n2)} ÷ ${sig(n1)}`, v: q, unit: '' }, { label: 'New pull', show: `${sig(F1)} kN × ${sig(q)}²`, v: F2, unit: 'kN', traps: [[F1 * q, 'The pull grows with the speed squared: multiply by the ratio twice.']] }],
          ask: 'New pull', ans: F2, unit: 'kN', tol: rel(F2, .01),
          traps: [[F1 * q, 'The pull grows with the speed squared: multiply by the ratio twice.'], [F1 / q / q, 'Inverted: new speed ÷ old speed.'], [F1 / q, 'Inverted, and the ratio counts twice: new speed ÷ old speed, squared.'], [F1 * q ** 3, 'Squared, not cubed.'], [F1 * (1 + 2 * (q - 1)), 'Doubling the change is only nearly right. Square the ratio.', { soft: true }]],
          hints: ['First the ratio: new speed ÷ old speed.', 'F = m × r × ω²: the pull changes with the ratio squared.'], sense: 'Faster means more pull, slower means less, and always by more than the speed itself.' }; },
      () => { const x = span(r, 1.2, 3, .1), n2 = n1 * Math.sqrt(x);
        return { ctx: `${k[0]} runs at up to ${sig(n1)} rpm. A test must pull on its root ${sig(x)} times as hard as that. How fast must the rig turn?`,
          givens: [['highest speed', n1, 'rpm'], ['pull, test ÷ highest', x, '']],
          steps: [{ label: 'Test speed ÷ highest speed', show: `√${sig(x)}`, v: Math.sqrt(x), unit: '', traps: [[x / 2, 'Take the square root, not half.']] }, { label: 'Test speed', show: `${sig(n1)} rpm × ${sig(Math.sqrt(x))}`, v: n2, unit: 'rpm' }],
          ask: 'Test speed', ans: n2, unit: 'rpm', tol: rel(n2, .01),
          traps: [[n1 * x, `${sig(x)} times the speed gives far more than ${sig(x)} times the pull. Take the square root.`], [n1 * x * x, 'The other way round: take the square root, do not square.'], [n1 / Math.sqrt(x), 'More pull needs more speed: multiply.'], [n1 * x / 2, 'Take the square root, not half.'], [n1 * x ** (1 / 3), 'The square root, not the cube root.']],
          hints: ['The pull changes with the speed squared. So the speed changes with a square root.', 'Test speed = highest speed × √(pull ratio).'], sense: 'Four times the pull needs only twice the speed.' }; },
      () => { const s1 = span(r, 80, 260, 1), lim = r2(s1 * span(r, 1.15, 2.2, .01), 5), q = lim / s1, n2 = n1 * Math.sqrt(q);
        return { ctx: `At ${sig(n1)} rpm, the root of ${k[0].replace(/^A /, 'a ')} carries ${sig(s1)} MPa. It may carry at most ${sig(lim)} MPa. What is the highest speed?`,
          givens: [['speed', n1, 'rpm'], ['stress at that speed', s1, 'MPa'], ['limit', lim, 'MPa']],
          steps: [{ label: 'Limit ÷ stress', show: `${sig(lim)} ÷ ${sig(s1)}`, v: q, unit: '' }, { label: 'Highest speed', show: `${sig(n1)} rpm × √${sig(q)}`, v: n2, unit: 'rpm', traps: [[n1 * q, 'The stress grows with the speed squared. Take the square root of the ratio.']] }],
          ask: 'Highest speed', ans: n2, unit: 'rpm', tol: rel(n2, .012),
          traps: [[n1 * q, 'The stress grows with the speed squared. Take the square root of the ratio.'], [n1 / Math.sqrt(q), 'Inverted: the limit is higher than the stress now, so the speed may rise.'], [n1 / q, 'Inverted, and a square root is missing.'], [n1 * q * q, 'The other way round: take the square root, do not square.']],
          hints: ['Stress and pull change alike: with the speed squared.', 'Highest speed = speed × √(limit ÷ stress).'], sense: 'The speed may rise by less than the stress: a square root is smaller than its ratio.' }; }
    ], o)();
  }
};

S['s1.ring'] = {
  title: 'The ring that holds the blades', unit: 's1',
  gen(r, o) {
    const FAN = ['fan', 16, 24, 500, 900, 10], TUR = ['turbine', 60, 80, 50, 130, 1], COM = ['compressor', 28, 44, 15, 60, 1], k = o && o.first ? FAN : pick(r, [FAN, TUR, COM]);
    const n = span(r, k[1], k[2], 1), F = span(r, k[3], k[4], k[5]), T = n * F / TAU, A = r2(T * 10 / span(r, 90, 220, 1), 1), s = T * 10 / A;
    const face = { label: 'Force on each cut face', show: `${n} × ${sig(F)} kN ÷ (2π)`, v: T, unit: 'kN', traps: [[n * F / 2, 'That is the pull of half the blades. About a third of it points across and cancels, and two faces share the rest: ÷ (2π).'], [n * F / PI, 'Two cut faces share it: ÷ (2π), not ÷ π.'], [n * F / 2 * PI, 'Put 2π in brackets: ÷ (2 × π). Without them, the calculator multiplies by π.']] };
    const half = [[n * F / 2, 'That is the pull of half the blades. About a third of it points across and cancels, and two faces share the rest: ÷ (2π).'], [n * F, 'That adds up all the pulls. They point in all directions: ÷ (2π).'], [n * F / PI, 'Two cut faces share it: ÷ (2π), not ÷ π.'], [n * F / 4, 'The pulls point in all directions: ÷ (2π), not ÷ 4.'], [F / TAU, 'All the blades pull on the ring: multiply by their number.'], [n * F / 2 * PI, 'Put 2π in brackets: ÷ (2 × π). Without them, the calculator multiplies by π.']];
    const at = f => half.map(([v, t]) => [v * f, t]);
    return pv('s1.ring', [
      () => ({ ctx: `A ${k[0]} has ${n} blades. Each one pulls on the ring that holds them with ${sig(F)} kN. Cut the ring in half in your mind. How much force does each of the two cut faces carry?`,
        givens: [['blades N', n, ''], ['pull of each, F', F, 'kN']], steps: [{ label: 'All the pulls', show: `${n} × ${sig(F)} kN`, v: n * F, unit: 'kN' }, { ...face, show: `${sig(n * F)} kN ÷ (2π)` }],
        ask: 'Force on each face', ans: T, unit: 'kN', tol: rel(T, .01), traps: half,
        hints: ['Each pull points outwards. In half a ring, the pulls to the left and to the right cancel.', 'What is left for each face: N × F ÷ (2π).'], sense: 'Each face carries about a sixth of all the pulls added up.' }),
      () => ({ ctx: `The ring of a ${k[0]} holds ${n} blades. Each pulls with ${sig(F)} kN. The ring’s section has an area of ${sig(A)} cm². What stress do the blades put in the ring?`,
        givens: [['blades N', n, ''], ['pull of each, F', F, 'kN'], ['section of the ring', A, 'cm²']], steps: [face, { label: 'Stress = force ÷ area', show: `${sig(T)} kN × 1,000 ÷ (${sig(A)} cm² × 100)`, v: s, unit: 'MPa', traps: [[T / A, 'Units: kN to N is × 1,000, and cm² to mm² is × 100.']] }],
        ask: 'Stress', ans: s, unit: 'MPa', tol: rel(s, .011), traps: [...at(10 / A), [T, 'That is the force in kN. Now divide it by the section.'], [s / 10, 'Units: turn kN into N, and cm² into mm².'], [s * 10, 'Check the area: how many mm² has one cm²?'], [s * 100, 'Turn cm² into mm².']],
        hints: ['First the force on each cut face: N × F ÷ (2π).', 'Then ÷ the section: newtons ÷ mm² gives MPa.'], sense: 'That is only what the blades add. The ring’s own speed puts more stress in it.' }),
      () => { const m = pick(r, [['titanium', 4430], ['steel', 7850], ['nickel alloy', 8200]]), v = span(r, 90, 230, 1), rad = span(r, .15, .6, .01), rpm = rpmFor(v, rad, 10), w = om(rpm), u = w * rad, own = m[1] * u * u / 1e6;
        return { ctx: `A thin ${m[0]} ring has a radius of ${sig(rad)} m and turns at ${sig(rpm)} rpm. It holds no blades. What stress does its own pull put in it?`,
          givens: [['density ρ', m[1], 'kg/m³'], ['radius', rad, 'm'], ['speed', rpm, 'rpm']], steps: [omega(rpm), { label: 'Rim speed v = ω × r', show: `${sig(w)} rad/s × ${sig(rad)} m`, v: u, unit: 'm/s' }, { label: 'Stress σ = ρ × v²', show: `${sig(m[1])} kg/m³ × (${sig(u)} m/s)² ÷ 1,000,000`, v: own, unit: 'MPa', traps: [[m[1] * u / 1e6, 'v counts twice: multiply by v × v.']] }],
          ask: 'Stress', ans: own, unit: 'MPa', tol: rel(own, .018), traps: [[own / 2, 'No half here: σ = ρ × v². The half belongs to energy.'], [own * 1e6, 'That is in Pa. The question asks for MPa: ÷ 1,000,000.'], [m[1] * u / 1e6, 'v counts twice: multiply by v × v.'], [m[1] * w * w / 1e6, 'The radius is missing: v = ω × r.'], [m[1] * w * w * rad / 1e6, 'The radius is squared too: square the whole of v.'], [m[1] * (rpm / 60 * rad) ** 2 / 1e6, 'That uses turns each second. ω is in radians each second: × 2π.'], [own * 4, 'Use the radius, not the diameter.'], [m[1] * (rpm * rad) ** 2 / 1e6, 'Turn rpm into rad/s first: × 2π ÷ 60.']],
          hints: ['First the speed of the rim: v = ω × r, with ω in rad/s.', 'Then σ = ρ × v², and ÷ 1,000,000 for MPa.'], sense: 'At 100 m/s a steel ring carries about 80 MPa. Twice the speed makes it four times as much.' }; },
      () => { const v = span(r, 90, 180, 1), own = 4430 * v * v / 1e6, all = s + own;
        return { ctx: `A titanium ring holds the ${n} blades of a ${k[0]}. Each blade pulls with ${sig(F)} kN. The ring’s section is ${sig(A)} cm², and the ring moves at ${sig(v)} m/s. What is the whole stress in the ring?`,
          givens: [['blades N', n, ''], ['pull of each, F', F, 'kN'], ['section', A, 'cm²'], ['speed of the ring v', v, 'm/s'], ['density ρ', 4430, 'kg/m³']],
          steps: [face, { label: 'Stress from the blades', show: `${sig(T)} kN × 1,000 ÷ (${sig(A)} cm² × 100)`, v: s, unit: 'MPa' }, { label: 'Stress from the ring itself, ρ × v²', show: `4,430 kg/m³ × (${sig(v)} m/s)² ÷ 1,000,000`, v: own, unit: 'MPa' }, { label: 'Together', show: `${sig(s)} MPa + ${sig(own)} MPa`, v: all, unit: 'MPa' }],
          ask: 'Whole stress', ans: all, unit: 'MPa', tol: rel(all, .01), traps: [[s, 'That is only what the blades do. The ring pulls on itself too: + ρ × v².'], [own, 'That is only the ring’s own part. Add what the blades do.'], [s * PI + own, 'Half the blades is not the answer. About a third of their pull points across and cancels, and two faces share the rest: ÷ (2π).'], [s * PI * PI + own, 'Put 2π in brackets: ÷ (2 × π). Without them, the calculator multiplies by π.'], [2 * s + own, 'Two cut faces share the force: ÷ (2π), not ÷ π.'], [s + own / 2, 'No half here: σ = ρ × v².'], [Math.abs(s - own), 'Both parts pull the ring apart: add them.']],
          hints: ['Two parts: what the blades do, and what the ring does to itself.', 'N × F ÷ (2π) ÷ section, plus ρ × v².'], sense: 'The blades usually do more than the ring itself, but not always.' }; }
    ], o)();
  }
};

/* d stands for the density ρ, w for ω: said in every problem that has them */
const own = src => /ρ|\brho\b/i.test(src) ? 'Type d for ρ.' : null, V = { d: [1500, 8000], w: [100, 900], L: [.1, 2], r: [.2, 3], m: [1, 20], F: [1000, 90000], s: [50, 400], N: [12, 80], A: [.5, 9], T: [100, 900], n: [1000, 9000], k: [1.2, 4] }, vars = t => Object.fromEntries(t.split(' ').map(k => [k, V[k]]));
S['s1.derive'] = {
  title: 'Derive and turn round', unit: 's1', kind: 'formula', formulaHint: own,
  gen(r, o) {
    const list = [
      { m: 'join', ctx: 'A straight blade has mass m = d × A × L. It pulls with F = m × r × ω². Its root has the area A. Write the stress s = F ÷ A using d, ω, L and r. (d is the density ρ.)', ask: 's =', expr: 'd*w^2*L*r', vars: vars('d w L r'),
        traps: [['d*w*L*r', 'ω is squared in the pull.'], ['d*L*r', 'The speed is missing: ω².'], ['d*w^2*r', 'The length is missing: the mass is d × A × L.'], ['d*w^2*L', 'The distance r is missing.']], hints: ['Put d × A × L in the place of m.', 'Then divide by A. What happens to A?'], work: ['F = d × A × L × r × ω²', 'Divide by A, and A cancels:', 's = d × ω² × L × r'], show: 's = d × ω² × L × r' },
      { m: 'solve', ctx: 'A spinning part pulls with F = m × r × ω². Write the mass m using F, r and ω.', ask: 'm =', expr: 'F/(r*w^2)', vars: vars('F r w'),
        traps: [['F*r*w^2', 'Divide by r and ω², do not multiply.'], ['F/(r*w)', 'ω is squared.'], ['F/r*w^2', 'Brackets: r and ω² both go below the line.'], ['r*w^2/F', 'Inverted: F goes on top.']], hints: ['Divide both sides by r and by ω².'], work: ['F = m × r × ω²', 'Divide both sides by r × ω²:', 'm = F ÷ (r × ω²)'], show: 'm = F ÷ (r × ω²)' },
      { m: 'root', ctx: 'A straight blade’s root carries the stress s = d × ω² × L × r. Write the speed ω at which it carries s, using s, d, L and r. (d is the density ρ.)', ask: 'ω =', expr: 'sqrt(s/(d*L*r))', vars: vars('s d L r'),
        traps: [['s/(d*L*r)', 'That is ω². Take the square root.'], ['sqrt(d*L*r/s)', 'Inverted: the stress goes on top.'], ['sqrt(s)/(d*L*r)', 'The root covers everything, not only s.'], ['sqrt(s*d*L*r)', 'Divide by d, L and r, do not multiply.']], hints: ['First get ω² alone: divide by d, L and r.', 'Then take the square root of the whole side.'], work: ['s = d × ω² × L × r', 'Divide both sides by d × L × r: ω² = s ÷ (d × L × r)', 'Take the square root: ω = √(s ÷ (d × L × r))'], show: 'ω = √(s ÷ (d × L × r))' },
      { m: 'solve', ctx: 'A ring holds N blades, and each pulls with F. Each cut face of the ring carries T = N × F ÷ (2π). Write the pull F using T and N.', ask: 'F =', expr: '2*pi*T/N', vars: vars('T N'),
        traps: [['T/(2*pi*N)', 'Multiply by 2π: it stood below the line.'], ['T*N/(2*pi)', 'Turn it round: 2π goes up, N goes down.'], ['N/(2*pi*T)', 'Inverted: T goes on top.'], ['pi*T/N', 'Keep the 2.']], hints: ['Multiply both sides by 2π.', 'Then divide both sides by N.'], work: ['T = N × F ÷ (2π)', 'Multiply both sides by 2π: 2π × T = N × F', 'Divide both sides by N: F = 2π × T ÷ N'], show: 'F = 2π × T ÷ N' },
      { m: 'root', ctx: 'A spinning part pulls with F = m × r × ω². Write the speed ω using F, m and r.', ask: 'ω =', expr: 'sqrt(F/(m*r))', vars: vars('F m r'),
        traps: [['F/(m*r)', 'That is ω². Take the square root.'], ['sqrt(m*r/F)', 'Inverted: the pull goes on top.'], ['sqrt(F)/(m*r)', 'The root covers everything, not only F.'], ['sqrt(F/m*r)', 'Brackets: m and r both go below the line.']], hints: ['First get ω² alone: divide by m and by r.', 'Then take the square root of the whole side.'], work: ['F = m × r × ω²', 'Divide both sides by m × r: ω² = F ÷ (m × r)', 'Take the square root: ω = √(F ÷ (m × r))'], show: 'ω = √(F ÷ (m × r))' },
      { m: 'join', ctx: 'A thin ring puts the stress s = d × v² in itself. Its rim moves at v = ω × r. Write s using d, ω and r. (d is the density ρ.)', ask: 's =', expr: 'd*w^2*r^2', vars: vars('d w r'),
        traps: [['d*w^2*r', 'Square the whole of v: r is squared too.'], ['d*w*r^2', 'Square the whole of v: ω is squared too.'], ['d*w*r', 'v is squared.'], ['d*w^2*r^2/2', 'No half here: that belongs to energy.']], hints: ['Put ω × r in the place of v.', 'The square covers both ω and r.'], work: ['s = d × v²', 'Put in v = ω × r:', 's = d × ω² × r²'], show: 's = d × ω² × r²' },
      { m: 'solve', ctx: 'A straight blade’s root carries the stress s = d × ω² × L × r. Write the length L using s, d, ω and r. (d is the density ρ.)', ask: 'L =', expr: 's/(d*w^2*r)', vars: vars('s d w r'),
        traps: [['s*d*w^2*r', 'Divide, do not multiply.'], ['s/(d*w*r)', 'ω is squared.'], ['d*w^2*r/s', 'Inverted: the stress goes on top.'], ['s/d*w^2*r', 'Brackets: d, ω² and r all go below the line.']], hints: ['Divide both sides by d, by ω² and by r.'], work: ['s = d × ω² × L × r', 'Divide both sides by d × ω² × r:', 'L = s ÷ (d × ω² × r)'], show: 'L = s ÷ (d × ω² × r)' },
      { m: 'root', ctx: 'The pull grows with the speed squared. At n rpm a blade pulls with F. A test needs k times that pull. Write the test’s speed in rpm, using n and k.', ask: 'test speed =', expr: 'n*sqrt(k)', vars: vars('n k'),
        traps: [['n*k', 'The pull grows with the speed squared. Take the root of k.'], ['n*k^2', 'The other way round: take the root of k.'], ['sqrt(n*k)', 'Only k goes under the root.'], ['n/sqrt(k)', 'More pull needs more speed: multiply.']], hints: ['Say the test turns x times as fast. Then the pull is x² times as big.', 'So x² = k. What is x?'], work: ['x times the speed gives x² times the pull', 'x² = k, so x = √k', 'test speed = n × √k'], show: 'test speed = n × √k' },
      { m: 'join', ctx: 'A ring holds N blades that each pull with F. Each cut face of the ring carries T = N × F ÷ (2π), and has the area A. Write the stress s = T ÷ A using N, F and A.', ask: 's =', expr: 'N*F/(2*pi*A)', vars: vars('N F A'),
        traps: [['N*F/(2*A)', 'Keep π: the pulls point in all directions.'], ['N*F*A/(2*pi)', 'Divide by the area A, do not multiply.'], ['N*F/(pi*A)', 'Keep the 2: two cut faces share the force.'], ['F/(2*pi*A)', 'All N blades pull on the ring.']], hints: ['Put N × F ÷ (2π) in the place of T.', 'Then divide by A: it goes below the line too.'], work: ['s = T ÷ A', 'Put in T = N × F ÷ (2π):', 's = N × F ÷ (2π × A)'], show: 's = N × F ÷ (2π × A)' }
    ];
    /* asked with no wishes at all while a mission runs: this is the worked example beside the question. The mission has no say in it, or the example would be the question itself (as in t4) */
    const plain = !o || !Object.keys(o).length;   // the question itself always comes with a wish, be it first: false
    if (plain && window.JetFun && window.JetFun.kind && window.JetFun.kind('s1.derive', list) >= 0) { const i = Math.floor(r() * list.length); K.LASTV = 's1.derive:' + i; K.LASTN = list.length; return list[i]; }
    return pv('s1.derive', list, o);
  }
};

K.add(S);
})();
