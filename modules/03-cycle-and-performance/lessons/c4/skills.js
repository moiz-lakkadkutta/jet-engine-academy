/* Jet Engine Academy · unit c4 skills (plan v2 §3): TSFC, specific thrust, trip fuel, and the link to the efficiencies.
   Loaded after the runtime (kit/lesson/skills-runtime.js, which documents the problem format and the rules).
   Skill ids are frozen once merged.
   Every number problem is one consistent machine: flight speed V₀, air flow W, specific thrust Fs and thermal efficiency give
     F = W·Fs, TSFC = (V₀ + Fs/2)/(thermal × H), fuel flow = TSFC·F, overall = V₀/(TSFC·H)   (one fully expanded jet).
   The printed values are rounded once, and the answer is worked out from the printed values.
   gen(r, o): o.first gives the Watch-like machine (a long-haul turbofan), used for the worked and first guided items. */
(function () {
'use strict';
const K = window.JetSkillsRT;
const { sig, cycle, span, rel } = K;
const S = {};
let PIN = null;   // a redraw keeps its variant: only the numbers change
const pv = (key, a, o) => { if (PIN !== null) { K.LASTV = key + ':' + PIN; K.LASTN = a.length; return a[PIN]; } if (o && o.first) { K.LASTV = key + ':0'; K.LASTN = a.length; return a[0]; } return cycle(key, a); };
const p4 = v => +v.toPrecision(4), p3 = v => +v.toPrecision(3), s3 = v => v === 0 ? 0 : 0.5 * 10 ** (Math.floor(Math.log10(Math.abs(v))) - 2);
const TU = 'g/(kN·s)', LU = 'lb/(lbf·h)', LB = 0.0353, FU = 'N·s/kg';   // LB as the Watch gives it, to 3 figures (0.035304)

/* the machines. V: flight speed m/s (0: standing still), Fs: N for each kg/s, W: air kg/s, th: thermal efficiency */
const M = {
  long: { name: 'A long-haul airliner’s turbofan', at: 'at cruise', V: [236, 250], Fs: [90, 140], W: [300, 450], th: [0.42, 0.45] },
  single: { name: 'A short-haul airliner’s turbofan', at: 'at cruise', V: [228, 238], Fs: [130, 170], W: [150, 180], th: [0.40, 0.43] },
  biz: { name: 'A business jet’s turbofan', at: 'at cruise', V: [225, 245], Fs: [180, 240], W: [20, 32], th: [0.38, 0.41] },
  old: { name: 'A 1950s airliner’s turbojet', at: 'at cruise', V: [235, 245], Fs: [480, 620], W: [35, 50], th: [0.38, 0.41] },
  fighter: { name: 'A fighter’s turbofan, with its afterburner off,', at: 'standing still at sea level', V: [0, 0], Fs: [600, 720], W: [75, 115], th: [0.36, 0.42] },
  stand: { name: 'An old fighter’s turbojet, with its afterburner off,', at: 'on a test stand at sea level', V: [0, 0], Fs: [600, 700], W: [70, 90], th: [0.30, 0.34] },
  sst: { name: 'A supersonic airliner’s turbojet', at: 'at twice the speed of sound', V: [585, 595], Fs: [420, 500], W: [85, 110], th: [0.54, 0.57] }
};
const draw = (r, key) => { const d = M[key], V = span(r, ...d.V, 1), Fs0 = span(r, ...d.Fs, 0.5), W = p4(span(r, ...d.W, d.W[1] < 100 ? 0.1 : 0.5)), th = p3(span(r, ...d.th, 0.005)), H = p3(span(r, 42.8, 43.4, 0.1));
  const F = p4(W * Fs0 / 1000), C0 = (V + Fs0 / 2) / (th * H), wf = p4(C0 * F / 1000), C = p4(C0); return { ...d, key, V, Fs0: p4(Fs0), W, th, H, F, wf, C }; };
const who = e => `${e.name} ${e.at}`;
/* a true line about where this machine's TSFC sits */
const place = { long: 'Modern airliner engines at cruise read about 14 to 19.', single: 'Modern airliner engines at cruise read about 14 to 19.', biz: 'Small engines with less bypass air read higher than large airliner engines at cruise.', old: 'A turbojet sends all its air through the core and throws it hard, so it burns much more than a modern turbofan at the same speed.', fighter: 'Standing still, a large airliner engine reads about 8. A fighter’s engine throws less air, much harder.', stand: 'Standing still, a large airliner engine reads about 8. An old turbojet throws a little air very hard.', sst: 'It flies more than twice as fast as other airliners, and TSFC grows with flight speed.' };

/* ---------- c4.tsfc ---------- */
S['c4.tsfc'] = {
  title: 'TSFC from fuel flow and thrust', unit: 'c4',
  gen(r, o) {
    const v = pv('c4.tsfc', ['tsfc:long', 'flow:old', 'unit:biz', 'pair:long', 'tsfc:fighter', 'flow:biz', 'back:stand', 'tsfc:sst', 'flow:single', 'unit:fighter', 'pair:single', 'tsfc:old', 'back:single'], o), [m, key] = v.split(':'), e = draw(r, key);
    if (m === 'flow') { const g = e.C * e.F, ans = g * 3.6;
      return { m: 'flow', ctx: `${who(e)} makes ${sig(e.F)} kN of net thrust. Its TSFC there is ${sig(e.C)} ${TU}. How many kilograms of fuel does it burn in one hour?`,
        givens: [['net thrust F', e.F, 'kN'], ['TSFC', e.C, TU]],
        steps: [{ label: 'Fuel each second = TSFC × thrust', show: `${sig(e.C)} ${TU} × ${sig(e.F)} kN`, v: g, unit: 'g/s', traps: [[e.F / e.C, 'Multiply: so many grams for each kilonewton, times the kilonewtons.'], [g / 1000, 'That is in kg/s. This box asks for g/s.']] },
          { label: 'In an hour, in kilograms', show: `${sig(g)} g/s × 3,600 s ÷ 1,000`, v: ans, unit: 'kg/h', via: c => [c(g) * 3.6, c(g / 1000) * 3600], traps: [[g * 3600, 'That is in grams. Divide by 1,000.'], [g * 0.06, 'That is for one minute. An hour has 3,600 seconds.']] }],
        ask: 'Fuel in one hour', ans, unit: 'kg/h', tol: rel(ans, 0.006), via: c => [c(g) * 3.6, c(g / 1000) * 3600],
        traps: [[g, 'That is grams each second. Now turn it into kilograms in an hour.'], [g / 1000, 'That is kilograms each second. An hour has 3,600 of them.'], [g * 3600, 'That is in grams. Divide by 1,000.'], [g * 0.06, 'That is for one minute. An hour has 3,600 seconds.'], [e.C * 3.6, 'That is for one kilonewton. Multiply by the thrust.'], [e.F / e.C * 3.6, 'Multiply TSFC by the thrust, do not divide.']],
        hints: ['Fuel each second = TSFC × net thrust, in grams.', 'Then × 3,600 seconds and ÷ 1,000 for kilograms.'],
        sense: `That is ${sig(g / 1000, 3)} kg every second.` }; }
    if (m === 'unit') { const c = 1000 * e.wf / e.F, ans = c * LB;
      return { m: 'unit', ctx: `${who(e)} burns ${sig(e.wf)} kg/s of fuel and makes ${sig(e.F)} kN of net thrust. An American manual wants its TSFC in ${LU}. One ${TU} is ${LB} ${LU}. What should the manual say?`,
        givens: [['fuel flow', e.wf, 'kg/s'], ['net thrust F', e.F, 'kN'], [`1 ${TU}`, LB, LU]],
        steps: [{ label: 'TSFC in grams', show: `${sig(1000 * e.wf)} g/s ÷ ${sig(e.F)} kN`, v: c, unit: TU, traps: [[c / 1000, 'That is in kilograms. Use grams: × 1,000.']] },
          { label: 'In the American unit', show: `${sig(c)} × ${LB}`, v: ans, unit: LU, via: k => [k(c) * LB], traps: [[c / LB, 'Multiply: one gram for each kN and second is only a small part of a pound for each lbf and hour.']] }],
        ask: 'TSFC', ans, unit: LU, tol: rel(ans, 0.006), via: k => [k(c) * LB, k(1000 * e.wf) / e.F * LB, k(k(1000 * e.wf) / e.F) * LB],
        traps: [[c, `That is in ${TU}. Multiply it by ${LB}.`], [c / LB, `Multiply by ${LB}, do not divide.`], [ans / 1000, 'The fuel flow is in kg/s: use grams, × 1,000.'], [e.F / e.wf * LB, 'Put the fuel on top.'], [e.F / e.wf / 1000 * LB, 'Put the fuel on top and the thrust below.']],
        hints: ['First TSFC in grams: fuel each second ÷ net thrust.', `Then × ${LB}.`],
        sense: `In this unit, jet engines without afterburners read from about 0.3 to 1.3. ${e.V ? '' : 'This engine stands still, so do not compare it with one in flight.'}`.trim() }; }
    if (m === 'back') { const lbf = Math.round(e.F * 224.809 / 10) * 10, lbh = Math.round(e.wf * 7936.64 / 10) * 10, a = lbh / lbf, ans = a / LB;
      return { m: 'back', ctx: `An American manual says: ${who(e).replace(/^An? /, x => x.toLowerCase())} makes ${sig(lbf, 6)} lbf of net thrust and burns ${sig(lbh, 6)} lb of fuel each hour. One ${TU} is ${LB} ${LU}. What is its TSFC in ${TU}?`,
        givens: [['net thrust F', lbf, 'lbf'], ['fuel flow', lbh, 'lb/h'], [`1 ${TU}`, LB, LU]],
        steps: [{ label: 'TSFC in the manual’s unit', show: `${sig(lbh, 6)} lb/h ÷ ${sig(lbf, 6)} lbf`, v: a, unit: LU, traps: [[lbf / lbh, 'Inverted: put the fuel on top.']] },
          { label: 'In grams', show: `${sig(a)} ÷ ${LB}`, v: ans, unit: TU, via: k => [k(a) / LB], traps: [[a * LB, 'Divide this time: you go from pounds and hours back to grams and seconds.']] }],
        ask: 'TSFC', ans, unit: TU, tol: rel(ans, 0.006), via: k => [k(a) / LB],
        traps: [[a, `That is in ${LU}. Divide it by ${LB}.`], [a * LB, `Divide by ${LB}, do not multiply.`], [lbf / lbh / LB, 'Inverted: put the fuel on top and the thrust below.']],
        hints: ['Pounds of fuel in an hour ÷ pounds of thrust.', `Then ÷ ${LB}: the number gets bigger.`],
        sense: place[key] }; }
    const c = 1000 * e.wf / e.F, step = [{ label: 'Fuel in grams each second', show: `${sig(e.wf)} kg/s × 1,000`, v: 1000 * e.wf, unit: 'g/s' }, { label: 'TSFC = fuel each second ÷ net thrust', show: `${sig(1000 * e.wf)} g/s ÷ ${sig(e.F)} kN`, v: c, unit: TU, traps: [[e.F / e.wf / 1000, 'Inverted: put the fuel on top.']] }];
    const traps = [[c / 1000, 'That is kilograms for each kilonewton. The question asks for grams: × 1,000.'], [e.F / e.wf, 'Inverted: that is thrust for each kg/s of fuel.'], [e.F / e.wf / 1000, 'Inverted: put the fuel on top and the thrust below.'], [1000 * e.wf / e.W, 'That divides by the air. TSFC divides by the thrust.'], [c * LB, `That is in ${LU}. The question asks for grams.`], [e.wf * e.F, 'Divide the fuel by the thrust, do not multiply.']];
    const base = { givens: [['fuel flow', e.wf, 'kg/s'], ['net thrust F', e.F, 'kN'], ['air flow ṁ', e.W, 'kg/s']], steps: step, ask: 'TSFC', ans: c, unit: TU, tol: rel(c, 0.006), via: k => [1000 * k(e.wf / e.F), k(1000 * e.wf) / e.F], traps, hints: ['TSFC = fuel each second ÷ net thrust.', 'Turn kg/s into g/s first. The air flow is not needed.'] };
    if (m === 'pair') { const same = r() < 0.5, c2 = p3(same ? c * (r() < 0.5 ? span(r, 0.9, 0.96, 0.01) : span(r, 1.04, 1.1, 0.01)) : span(r, 7.8, 9.4, 0.1)), low = c2 < c;
      return { ...base, m: 'pair', ctx: `${who(e)} burns ${sig(e.wf)} kg/s of fuel, takes in ${sig(e.W)} kg/s of air and makes ${sig(e.F)} kN of net thrust. What is its TSFC, in ${TU}?`,
        judge: same ? { q: `A second engine reads ${sig(c2)} at the same height and flight speed. Which one burns less fuel for the same thrust?`, choices: ['This one', 'The second one', 'You cannot compare them'], ans: low ? 1 : 0, hint: 'Same height, same speed: the comparison is fair. Lower means less fuel.' }
          : { q: `Standing still on the runway, this same engine reads ${sig(c2)}. What does the lower number tell you?`, choices: ['It is a better engine on the runway', 'It makes less thrust on the runway', 'Nothing about better or worse: the flight speed is different'], ans: 2, hint: 'What is different about the air that comes in? Still air is easier to push off from.' },
        sense: place[key] }; }
    return { ...base, m: 'tsfc', ctx: `${who(e)} takes in ${sig(e.W)} kg/s of air, burns ${sig(e.wf)} kg/s of fuel and makes ${sig(e.F)} kN of net thrust. What is its TSFC, in ${TU}?`, sense: place[key] };
  }
};

/* ---------- c4.specific ---------- */
const kind = { long: 'Low: a large engine that moves a lot of air gently.', single: 'Low: airliner engines move a lot of air gently.', biz: 'In the middle: a smaller fan than an airliner’s, for the thrust it makes.', old: 'High: a turbojet throws a little air hard, so it can be slim.', fighter: 'High: a small, light engine for its thrust, as a fighter needs. Standing still, a large airliner engine gives about 290.', stand: 'High: a small, light engine for its thrust, as a fighter needs. Standing still, a large airliner engine gives about 290.', sst: 'High: the engine must be slim, because it flies faster than sound.' };
S['c4.specific'] = {
  title: 'Specific thrust and air flow', unit: 'c4',
  gen(r, o) {
    const v = pv('c4.specific', ['fs:long', 'air:fighter', 'jet:old', 'thrust:biz', 'fs:stand', 'air:long', 'jet:sst', 'fs:biz', 'thrust:single', 'jet:long', 'air:old', 'thrust:fighter', 'fs:sst'], o), [m, key] = v.split(':'), e = draw(r, key), fs = 1000 * e.F / e.W;
    if (m === 'air') { const x = e.Fs0, ans = 1000 * e.F / x, low = r() < 0.5, x2 = p3(x * (low ? span(r, 0.6, 0.8, 0.05) : span(r, 1.25, 1.5, 0.05)));
      return { m: 'air', ctx: `${who(e)} has a specific thrust of ${sig(x)} ${FU} and burns ${sig(e.wf)} kg/s of fuel. It must make ${sig(e.F)} kN of net thrust. How much air must it take in each second?`,
        givens: [['net thrust F', e.F, 'kN'], ['specific thrust', x, FU], ['fuel flow', e.wf, 'kg/s']],
        steps: [{ label: 'Thrust in newtons', show: `${sig(e.F)} kN × 1,000`, v: 1000 * e.F, unit: 'N' }, { label: 'Air flow = thrust ÷ specific thrust', show: `${sig(1000 * e.F, 5)} N ÷ ${sig(x)} ${FU}`, v: ans, unit: 'kg/s', traps: [[x / (1000 * e.F), 'Inverted: put the thrust on top.'], [ans / 1000, 'Use newtons, not kilonewtons.']] }],
        ask: 'Air flow ṁ', ans, unit: 'kg/s', tol: rel(ans, 0.006), via: c => [1000 * c(e.F / x)],
        traps: [[ans / 1000, 'Specific thrust is in newtons: turn kilonewtons into newtons, × 1,000.'], [e.F * x, 'Divide the thrust by the specific thrust, do not multiply.'], [x / e.F, 'Inverted: put the thrust on top.'], [1000 * e.F / e.wf, 'That divides by the fuel. Divide by the specific thrust.']],
        hints: ['Each kg/s of air gives so many newtons. How many kg/s does the whole thrust need?', 'Air flow = net thrust in newtons ÷ specific thrust. The fuel flow is not needed.'],
        judge: { q: `A new engine for the same thrust has a specific thrust of ${sig(x2)} ${FU}. What happens to ${/turbojet/.test(e.name) ? 'the size of its air intake' : 'its fan'}?`, choices: ['It gets bigger: it needs more air', 'It gets smaller: it needs less air', 'It stays the same size: the thrust is the same'], ans: low ? 0 : 1, hint: 'The thrust in total stays the same. Each kilogram now gives ' + (low ? 'less' : 'more') + ': does the engine need more kilograms, or fewer?' },
        sense: kind[key] }; }
    if (m === 'thrust') { const x = e.Fs0, ans = e.W * x / 1000;
      return { m: 'thrust', ctx: `${who(e)} takes in ${sig(e.W)} kg/s of air and burns ${sig(e.wf)} kg/s of fuel. Its specific thrust is ${sig(x)} ${FU}. What net thrust does it make, in kN?`,
        givens: [['air flow ṁ', e.W, 'kg/s'], ['specific thrust', x, FU], ['fuel flow', e.wf, 'kg/s']],
        steps: [{ label: 'Thrust = air flow × specific thrust', show: `${sig(e.W)} kg/s × ${sig(x)} ${FU}`, v: e.W * x, unit: 'N' }, { label: 'In kilonewtons', show: `${sig(e.W * x)} N ÷ 1,000`, v: ans, unit: 'kN', via: c => [c(e.W * x) / 1000] }],
        ask: 'Net thrust F', ans, unit: 'kN', tol: rel(ans, 0.006), via: c => [c(e.W * x) / 1000],
        traps: [[ans * 1000, 'That is in newtons. Divide by 1,000 for kN.'], [x / e.W, 'Multiply: each kg/s of air gives that many newtons.'], [e.W / x, 'Multiply the air flow by the specific thrust.'], [e.wf * x / 1000, 'That uses the fuel flow. Specific thrust goes with the air flow.'], [e.wf * x, 'That uses the fuel flow. Specific thrust goes with the air flow.']],
        hints: ['Specific thrust = net thrust ÷ air flow. Turn it round.', 'Air flow × specific thrust gives newtons. ÷ 1,000 for kN.'], sense: `Check it backwards: ${sig(ans)} kN ÷ ${sig(e.W)} kg/s is ${sig(1000 * ans / e.W)} N for each kg/s.` }; }
    if (m === 'jet') { const ans = e.V + fs;
      return { m: 'jet', ctx: `${who(e)} flies at ${sig(e.V)} m/s, takes in ${sig(e.W)} kg/s of air and makes ${sig(e.F)} kN of net thrust. Treat its exhaust as one jet at the outside pressure, and ignore the fuel’s mass. How fast does the jet leave?`,
        givens: [['flight speed V₀', e.V, 'm/s'], ['air flow ṁ', e.W, 'kg/s'], ['net thrust F', e.F, 'kN']],
        steps: [{ label: 'Specific thrust = the speed added', show: `${sig(1000 * e.F, 5)} N ÷ ${sig(e.W)} kg/s`, v: fs, unit: 'm/s', traps: [[e.F / e.W, 'Use newtons: × 1,000.']] }, { label: 'Jet speed = flight speed + speed added', show: `${sig(e.V)} + ${sig(fs)} m/s`, v: ans, unit: 'm/s', via: c => [e.V + c(fs)], traps: [[Math.abs(fs - e.V), 'The engine adds this speed to the air: add it to the flight speed.']] }],
        ask: 'Jet speed Vj', ans, unit: 'm/s', tol: rel(ans, 0.005), via: c => [e.V + c(fs), e.V + 1000 * c(e.F / e.W)],
        traps: [[fs, 'That is the speed the engine adds. The air already came in at the flight speed: add it.'], [Math.abs(fs - e.V), 'Add the flight speed, do not subtract it.'], [e.V + e.F / e.W, 'Turn kilonewtons into newtons first.']],
        hints: ['For one jet, specific thrust is jet speed minus flight speed.', 'So jet speed = flight speed + net thrust ÷ air flow.'], sense: `The air leaves ${sig(ans / e.V, 3)} times as fast as it came in.` }; }
    return { m: 'fs', ctx: `${who(e)} takes in ${sig(e.W)} kg/s of air, burns ${sig(e.wf)} kg/s of fuel and makes ${sig(e.F)} kN of net thrust. What is its specific thrust, in ${FU}?`,
      givens: [['net thrust F', e.F, 'kN'], ['air flow ṁ', e.W, 'kg/s'], ['fuel flow', e.wf, 'kg/s']],
      steps: [{ label: 'Thrust in newtons', show: `${sig(e.F)} kN × 1,000`, v: 1000 * e.F, unit: 'N' }, { label: 'Specific thrust = net thrust ÷ air flow', show: `${sig(1000 * e.F, 5)} N ÷ ${sig(e.W)} kg/s`, v: fs, unit: FU, traps: [[e.W / e.F, 'Inverted: put the thrust on top.']] }],
      ask: 'Specific thrust', ans: fs, unit: FU, tol: rel(fs, 0.006), via: c => [1000 * c(e.F / e.W)],
      traps: [[fs / 1000, 'That is in kilonewtons. The question asks for newtons: × 1,000.'], [e.W / e.F, 'Inverted: put the thrust on top and the air flow below.'], [e.W / e.F / 1000, 'Inverted: put the thrust on top and the air flow below.'], [1000 * e.F / e.wf, 'That divides by the fuel. Specific thrust divides by the air.'], [e.F * e.W, 'Divide the thrust by the air flow, do not multiply.']],
      hints: ['Specific thrust = net thrust ÷ air flow.', 'Use newtons: 1 kN = 1,000 N. The fuel flow is not needed.'], sense: kind[key] };
  }
};

/* ---------- c4.trip ---------- */
const PL = {
  twin: { name: 'A long-haul aircraft', n: 2, F: [45, 75], h: [7, 14], C: [14.4, 16.2] },
  short: { name: 'A short-haul aircraft', n: 2, F: [20, 26], h: [1, 3], C: [15.6, 17.8] },
  jet: { name: 'A business jet', n: 2, F: [4, 7], h: [3, 7], C: [18, 21] },
  four: { name: 'A large aircraft', n: 4, F: [45, 60], h: [8, 13], C: [15.2, 17.6] }
};
const NUM = { 2: 'two', 4: 'four' };
S['c4.trip'] = {
  title: 'Fuel for a flight', unit: 'c4',
  gen(r, o) {
    const v = pv('c4.trip', ['trip:twin', 'save:four', 'limit:short', 'time:jet', 'trip:jet', 'save:twin', 'limit:four', 'time:twin', 'trip:short', 'save:short', 'limit:twin', 'trip:four', 'time:four'], o), [m, key] = v.split(':'), d = PL[key];
    const F = p4(span(r, ...d.F, key === 'jet' ? 0.05 : 0.1)), h = span(r, ...d.h, 0.5), C = p4(span(r, ...d.C, 0.05)), n = d.n, sec = h * 3600, kgs = n * C * F / 1000, t = kgs * sec / 1000;
    const plane = `${d.name} has ${NUM[n]} engines`, each = `Each engine makes ${sig(F)} kN of net thrust at cruise`, note = 'Climb and descent are not counted.';
    const s1 = { label: `Fuel each second, ${n === 2 ? 'both' : 'all four'} engines`, show: `${n} × ${sig(C)} ${TU} × ${sig(F)} kN ÷ 1,000`, v: kgs, unit: 'kg/s', via: c => [n * c(C * F) / 1000, n * c(C * F / 1000)], traps: [[kgs / n, `That is one engine. The aircraft has ${NUM[n]}.`], [kgs * 1000, 'That is in grams each second. Divide by 1,000.']] };
    const s2 = { label: 'Seconds in the cruise', show: `${sig(h)} h × 3,600`, v: sec, unit: 's', tol: 1, traps: [[h * 60, 'That is minutes. An hour has 3,600 seconds.']] };
    if (m === 'save') { const pc = span(r, 1, 9, 0.5), ans = 10 * t * pc;
      return { m: 'save', ctx: `${plane} and cruises for ${sig(h)} hours. ${each}, at a TSFC of ${sig(C)} ${TU}. New engines have a TSFC ${sig(pc)} % lower. How many kilograms of fuel does each flight save? ${note}`,
        givens: [['engines', n, ''], ['net thrust, each', F, 'kN'], ['TSFC', C, TU], ['time', h, 'h'], ['TSFC lower by', pc, '%']],
        steps: [s1, { label: 'Fuel for the flight now', show: `${sig(kgs)} kg/s × ${sig(sec, 6)} s`, v: 1000 * t, unit: 'kg', via: c => [c(kgs) * sec] }, { label: `${sig(pc)} % of it`, show: `${sig(1000 * t)} kg × ${sig(pc)} ÷ 100`, v: ans, unit: 'kg', via: c => [c(1000 * t) * pc / 100] }],
        ask: 'Fuel saved on each flight', ans, unit: 'kg', tol: rel(ans, 0.008), via: c => [c(c(kgs) * sec) * pc / 100, c(C * pc / 100) * n * F * sec / 1000],
        traps: [[1000 * t, 'That is all the fuel for the flight. The question asks how much is saved.'], [ans / n, `That is for one engine. The aircraft has ${NUM[n]}.`], [1000 * t - ans, 'That is what the new engines burn. The question asks for the saving.'], [ans * 100, 'Percent means out of 100: divide by 100.'], [ans / 1000, 'That is in tonnes. The question asks for kilograms.'], [ans / 60, 'Turn hours into seconds: × 3,600.'], [ans / 3600, 'TSFC counts seconds: turn hours into seconds, × 3,600.']],
        hints: ['First all the fuel for the flight: TSFC × thrust × engines × seconds.', `The same thrust with ${sig(pc)} % less fuel for each kilonewton: save ${sig(pc)} % of it.`], sense: `The whole flight burns ${sig(t, 3)} tonnes now. In real life the saving is a little more: the aircraft does not have to carry that fuel.` }; }
    if (m === 'limit') { const T = p3(t), ans = T * 1e6 / (n * F * sec);
      return { m: 'limit', ctx: `${plane} and must cruise for ${sig(h)} hours on at most ${sig(T)} tonnes of fuel. ${each}. What is the highest TSFC its engines may have, in ${TU}? ${note}`,
        givens: [['fuel limit', T, 't'], ['engines', n, ''], ['net thrust, each', F, 'kN'], ['time', h, 'h']],
        steps: [{ label: 'Fuel each second, one engine', show: `${sig(T)} t × 1,000,000 ÷ (${n} × ${sig(sec, 6)} s)`, v: T * 1e6 / (n * sec), unit: 'g/s', via: c => [c(T * 1e6 / sec) / n, c(T * 1e6 / n) / sec], traps: [[T * 1e6 / sec, `That is for ${n === 2 ? 'both' : 'all four'} engines. Divide by ${n}.`], [T * 1e3 / (n * sec), 'That is in kg/s. This box asks for g/s.']] },
          { label: 'TSFC = fuel each second ÷ net thrust', show: `${sig(T * 1e6 / (n * sec))} g/s ÷ ${sig(F)} kN`, v: ans, unit: TU, via: c => [c(T * 1e6 / (n * sec)) / F] }],
        ask: 'Highest TSFC', ans, unit: TU, tol: rel(ans, 0.006), via: c => [c(T * 1e6 / (n * sec)) / F, c(T * 1e6 / sec) / c(n * F), c(c(T * 1e6 / sec) / n) / F, 1e6 * T / c(n * F * sec), 1000 * c(1000 * T / (n * sec)) / F],
        traps: [[ans * n, `That treats the aircraft as if it had one engine. It has ${NUM[n]}: divide by ${n}.`], [ans * 3600, 'TSFC counts seconds: turn hours into seconds, × 3,600.'], [ans * 60, 'That uses minutes. An hour has 3,600 seconds.'], [ans / 1000, 'That is in kilograms. The question asks for grams: × 1,000.'], [ans * F, 'That is the fuel each second for one engine, in grams. Divide it by the thrust.']],
        hints: ['Turn it round: TSFC = fuel ÷ (thrust × engines × seconds).', '1 tonne is 1,000,000 g. Hours × 3,600 gives seconds.'], sense: 'An airline can turn its fuel limit into a number the engine maker must meet.' }; }
    if (m === 'time') { const T = p3(t), ans = T * 1000 / kgs / 3600;
      return { m: 'time', ctx: `${plane} and has ${sig(T)} tonnes of fuel to use at cruise. ${each}, at a TSFC of ${sig(C)} ${TU}. For how many hours can it cruise? Hold the thrust constant.`,
        givens: [['fuel', T, 't'], ['engines', n, ''], ['net thrust, each', F, 'kN'], ['TSFC', C, TU]],
        steps: [s1, { label: 'Seconds of cruise', show: `${sig(1000 * T)} kg ÷ ${sig(kgs)} kg/s`, v: 1000 * T / kgs, unit: 's', via: c => [1000 * T / c(kgs)] }, { label: 'In hours', show: `${sig(1000 * T / kgs)} s ÷ 3,600`, v: ans, unit: 'h', via: c => [c(1000 * T / kgs) / 3600] }],
        ask: 'Time at cruise', ans, unit: 'h', tol: rel(ans, 0.008), via: c => [c(1000 * T / c(kgs)) / 3600, 1000 * T / c(c(kgs) * 3600)],
        traps: [[ans * n, `That is with one engine burning. The aircraft has ${NUM[n]}.`], [ans * 3600, 'That is in seconds. Divide by 3,600 for hours.'], [ans * 60, 'That is in minutes. Divide by 60 once more.'], [ans / 1000, 'Check tonnes and grams: 1 tonne is 1,000 kg, and TSFC is in grams.']],
        hints: ['First the fuel each second for all the engines, in kg/s.', 'Then fuel ÷ fuel each second gives seconds. ÷ 3,600 for hours.'], sense: 'A real aircraft gets lighter as it burns fuel, so it needs less thrust and can fly a little longer than this.' }; }
    return { m: 'trip', ctx: `${plane} and cruises for ${sig(h)} hours. ${each}, at a TSFC of ${sig(C)} ${TU}. How many tonnes of fuel does it burn at cruise? ${note}`,
      givens: [['engines', n, ''], ['net thrust, each', F, 'kN'], ['TSFC', C, TU], ['time', h, 'h']],
      steps: [s1, s2, { label: 'Fuel for the flight, in tonnes', show: `${sig(kgs)} kg/s × ${sig(sec, 6)} s ÷ 1,000`, v: t, unit: 't', via: c => [c(kgs) * sec / 1000] }],
      ask: 'Fuel at cruise', ans: t, unit: 't', tol: rel(t, 0.006), via: c => [c(kgs) * sec / 1000, n * c(C * F) * sec / 1e6, n * c(c(C * F) * sec) / 1e6, n * c(c(C * F) * 3.6) * h / 1000, c(c(kgs) * 3600) * h / 1000, c(c(C * F) * n / 1000) * sec / 1000],
      traps: [[t / n, `That is one engine. The aircraft has ${NUM[n]}.`], [t / 3600, 'TSFC counts seconds: turn hours into seconds, × 3,600.'], [t / 60, 'That uses minutes. An hour has 3,600 seconds.'], [t * 1000, 'That is in kilograms. The question asks for tonnes: ÷ 1,000.'], [kgs, 'That is the fuel each second. Multiply by the seconds of cruise.']],
      hints: ['Fuel = TSFC × thrust × engines × seconds.', 'That gives grams. 1 tonne is 1,000,000 g.'], sense: `That is ${sig(kgs, 3)} kg every second from ${n === 2 ? 'both' : 'all four'} engines.` };
  }
};

/* ---------- c4.link ---------- */
S['c4.link'] = {
  title: 'TSFC, flight speed and overall efficiency', unit: 'c4',
  gen(r, o) {
    const v = pv('c4.link', ['tsfc:long', 'eff:old', 'chain:biz', 'need:long', 'tsfc:sst', 'eff:single', 'chain:old', 'need:single', 'eff:sst', 'chain:long', 'tsfc:biz', 'need:biz'], o), [m, key] = v.split(':'), e = draw(r, key), cr = `${who(e)} flies at ${sig(e.V)} m/s`, fuel = `Its fuel gives ${sig(e.H)} MJ/kg`, ug = 'm/s divided by MJ/kg comes out in g/(kN·s).';
    if (m === 'tsfc') { const n = p3(e.V / (e.C * e.H)), ans = e.V / (n * e.H), dbl = key === 'sst';
      return { m: 'tsfc', ctx: `${cr} and makes ${sig(e.F)} kN of net thrust. It turns ${sig(100 * n)} % of the fuel’s heat into useful power of the push: its overall efficiency. ${fuel}. What is its TSFC, in ${TU}?`,
        givens: [['flight speed V₀', e.V, 'm/s'], ['overall efficiency η', 100 * n, '%'], ['heat in the fuel H', e.H, 'MJ/kg'], ['net thrust F', e.F, 'kN']].map(g => [g[0], p4(g[1]), g[2]]),
        steps: [{ label: 'Useful heat from each kilogram, η × H', show: `${sig(n)} × ${sig(e.H)} MJ/kg`, v: n * e.H, unit: 'MJ/kg', traps: [[100 * n * e.H, 'Use the efficiency as a fraction: divide the percentage by 100.']] }, { label: 'TSFC = V₀ ÷ (η × H)', show: `${sig(e.V)} m/s ÷ ${sig(n * e.H)} MJ/kg`, v: ans, unit: TU, via: c => [e.V / c(n * e.H)], traps: [[n * e.H / e.V, 'Inverted: the flight speed goes on top.']] }],
        ask: 'TSFC', ans, unit: TU, tol: rel(ans, 0.006), via: c => [e.V / c(n * e.H), c(e.V / n) / e.H, c(e.V / e.H) / n],
        traps: [[ans / 100, 'Use the efficiency as a fraction: divide the percentage by 100.'], [n * e.H / e.V, 'Inverted: the flight speed goes on top.'], [e.V / e.H, 'That is a perfect engine. Divide by the overall efficiency too.'], [e.V * n / e.H, 'A better engine burns less: divide by the efficiency, do not multiply.'], [e.V / n, 'Divide by the heat in each kilogram as well.'], [ans * e.F, 'That is the fuel each second, in grams. TSFC is for one kilonewton.']],
        hints: ['TSFC = V₀ ÷ (η × H), with η as a fraction.', `${ug} The thrust is not needed.`],
        ...(dbl ? { judge: { q: 'Another engine has the same overall efficiency and the same fuel, but flies at half this speed. What is its TSFC?', choices: ['The same', 'Half of this one', 'Twice this one'], ans: 1, hint: 'TSFC = V₀ ÷ (η × H). Only V₀ changes.' } } : {}),
        sense: `At this speed even a perfect engine would need ${sig(e.V / e.H, 3)} ${TU}.` }; }
    if (m === 'eff') { const n = e.V / (e.C * e.H), ans = 100 * n;
      return { m: 'eff', ctx: `${cr} and makes ${sig(e.F)} kN of net thrust. Its TSFC there is ${sig(e.C)} ${TU}. ${fuel}. What is its overall efficiency, in percent?`,
        givens: [['flight speed V₀', e.V, 'm/s'], ['TSFC', e.C, TU], ['heat in the fuel H', e.H, 'MJ/kg'], ['net thrust F', e.F, 'kN']],
        steps: [{ label: 'Power in the fuel for each kN, TSFC × H', show: `${sig(e.C)} ${TU} × ${sig(e.H)} MJ/kg`, v: e.C * e.H, unit: 'kW/kN', traps: [[e.C / e.H, 'Multiply: grams each second, times the heat in each gram.']] }, { label: 'η = V₀ ÷ (TSFC × H)', show: `${sig(e.V)} ÷ ${sig(e.C * e.H)} × 100`, v: ans, unit: '%', via: c => [100 * e.V / c(e.C * e.H), 100 * c(e.V / c(e.C * e.H))], traps: [[100 / n, 'Inverted: that is more than 100 %.'], [n, 'That is the fraction. Multiply by 100.']] }],
        ask: 'Overall efficiency η', ans, unit: '%', tol: rel(ans, 0.006), via: c => [100 * e.V / c(e.C * e.H), 100 * c(e.V / c(e.C * e.H)), 100 * c(e.V / e.C) / e.H, 100 * c(e.V / e.H) / e.C],
        traps: [[n, 'That is the fraction. Multiply by 100 for a percentage.'], [100 - ans, 'That is the share that does not become useful power.'], [100 / n, 'Inverted: an efficiency cannot be more than 100 %.'], [100 * e.V / e.C / 1000, 'Divide by the heat in each kilogram, H, not by 1,000.']],
        hints: ['TSFC = V₀ ÷ (η × H). Turn it round for η.', 'One kilonewton at this speed is V₀ kilowatts of push. Its fuel brings TSFC × H kilowatts.'],
        sense: key === 'sst' ? 'Its TSFC is about twice an airliner’s because it flies more than twice as fast, but its overall efficiency is higher.' : `The other ${sig(100 - ans, 3)} % leaves as heat and as wind.` }; }
    if (m === 'chain') { const x = e.Fs0, q = x / e.V, p = 2 / (2 + q), n = e.th * p, ans = e.V / (n * e.H);
      return { m: 'chain', ctx: `${cr} with a specific thrust of ${sig(x)} m/s. Its thermal efficiency is ${sig(100 * e.th)} %. ${fuel}. Treat its exhaust as one jet at the outside pressure. What is its TSFC, in ${TU}?`,
        givens: [['flight speed V₀', e.V, 'm/s'], ['specific thrust Fs', x, 'm/s'], ['thermal efficiency', p4(100 * e.th), '%'], ['heat in the fuel H', e.H, 'MJ/kg']],
        steps: [{ label: 'Ratio Fs ÷ V₀', show: `${sig(x)} ÷ ${sig(e.V)}`, v: q, unit: '', traps: [[1 / q, 'Inverted: specific thrust goes on top.']] }, { label: 'Propulsive efficiency, 2 ÷ (2 + ratio)', show: `2 ÷ ${sig(2 + q)}`, v: p, unit: '', via: c => [2 / (2 + c(q)), 2 / c(2 + c(q))], traps: [[1 / (1 + q), 'Both twos stay: 2 ÷ (2 + ratio).'], [2 / (1 + q), 'It is 2 + ratio below the line.']] },
          { label: 'Overall = thermal × propulsive', show: `${sig(e.th)} × ${sig(p)}`, v: n, unit: '', via: c => [e.th * c(p)], traps: [[e.th + p, 'Multiply the two, do not add them.']] }, { label: 'TSFC = V₀ ÷ (overall × H)', show: `${sig(e.V)} ÷ (${sig(n)} × ${sig(e.H)})`, v: ans, unit: TU, via: c => [e.V / (c(n) * e.H), e.V / c(c(n) * e.H)] }],
        ask: 'TSFC', ans, unit: TU, tol: rel(ans, 0.007), via: c => { const a = c(q), b = c(2 / c(2 + a)), w = c(e.th * b); return [e.V / (w * e.H), e.V / c(w * e.H), c(e.V + x / 2) / c(e.th * e.H)]; },
        traps: [[e.V / (e.th * e.H), 'That leaves out the propulsive efficiency: some of the moving air’s energy is left behind as wind.'], [e.V / (p * e.H), 'That leaves out the thermal efficiency: multiply the two.'], [e.V / (e.th * e.H * (2 / (2 + 1 / q))), 'The ratio is inverted: specific thrust ÷ flight speed.'], [e.V / (e.th * e.H / (1 + q)), 'Both twos stay: 2 ÷ (2 + ratio).'], [ans / 100, 'Use the efficiencies as fractions.'], [n * e.H / e.V, 'Inverted: the flight speed goes on top.']],
        hints: ['Three links: propulsive efficiency = 2 ÷ (2 + Fs/V₀), then overall = thermal × propulsive, then TSFC = V₀ ÷ (overall × H).', `${ug}`], sense: `The propulsive efficiency is ${sig(100 * p, 3)} %. ${key === 'old' ? 'So much of the moving air’s energy is left behind: this is why turbofans took over.' : 'Lower specific thrust would raise it, with a bigger fan.'}` }; }
    const Cm = p4(e.C * span(r, 0.95, 0.99, 0.005)), n = e.V / (Cm * e.H), ans = 100 * n / e.th;
    return { m: 'need', ctx: `${cr}. An airline wants its TSFC to be no more than ${sig(Cm)} ${TU}. Its thermal efficiency is ${sig(100 * e.th)} %, and ${fuel.replace('Its', 'its')}. What propulsive efficiency does it need, in percent?`,
      givens: [['flight speed V₀', e.V, 'm/s'], ['TSFC limit', Cm, TU], ['thermal efficiency', p4(100 * e.th), '%'], ['heat in the fuel H', e.H, 'MJ/kg']],
      steps: [{ label: 'Overall efficiency, V₀ ÷ (TSFC × H)', show: `${sig(e.V)} ÷ (${sig(Cm)} × ${sig(e.H)})`, v: n, unit: '', via: c => [e.V / c(Cm * e.H)], traps: [[1 / n, 'Inverted: an efficiency is less than 1.']] }, { label: 'Propulsive = overall ÷ thermal', show: `${sig(n)} ÷ ${sig(e.th)} × 100`, v: ans, unit: '%', via: c => [100 * c(n) / e.th, 100 * c(c(n) / e.th)], traps: [[100 * n * e.th, 'Divide by the thermal efficiency, do not multiply.']] }],
      ask: 'Propulsive efficiency needed', ans, unit: '%', tol: rel(ans, 0.006), via: c => [100 * c(n) / e.th, 100 * c(c(n) / e.th), 100 * c(e.V / c(Cm * e.H)) / e.th, 100 * e.V / c(e.th * c(Cm * e.H))],
      traps: [[100 * n, 'That is the overall efficiency. Divide it by the thermal efficiency.'], [100 * n * e.th, 'Divide by the thermal efficiency, do not multiply.'], [ans / 100, 'That is the fraction. Multiply by 100 for a percentage.'], [100 * e.th / n, 'Inverted: overall ÷ thermal.'], [100 * (n - e.th), 'Overall is thermal × propulsive: divide, do not subtract.'], [100 - ans, 'That is the share left behind as wind.']],
      hints: ['First the overall efficiency the TSFC needs: V₀ ÷ (TSFC × H).', 'Overall = thermal × propulsive, so divide by the thermal efficiency.'], sense: 'The design task uses this step: from this efficiency you can find the specific thrust.' };
  }
};

/* ---------- c4.derive: rearrange and derive ---------- */
S['c4.derive'] = {
  title: 'Rearrange and derive (formulas)', unit: 'c4', kind: 'formula',
  gen(r, o) {
    /* efficiencies stay low in their ranges: the runtime's formula check draws its test values modulo 1 (kit change request) */
    const n = [0.3, 0.45], V0 = [100, 600], H = [40, 50], S_ = [80, 700], F = [5, 300];
    /* m is the method: solve (one plain rearrangement), sub (put one definition into another), eff (from the efficiencies). The
       runtime opens a formula skill with { first: false } and no solo or proof: that first pair is always two plain rearrangements. */
    const items = [
      { m: 'solve', ctx: 'TSFC is the fuel burned each second, divided by the net thrust: C = B/F. Here C is TSFC, B the fuel flow and F the net thrust. Write the net thrust F.', ask: 'F =', expr: 'B/C', vars: { B: [1, 9], C: [8, 35] },
        traps: [['C/B', 'Inverted: more fuel flow at the same TSFC means more thrust, so B goes on top.'], ['B*C', 'Multiply both sides by F, then divide by C.']], hints: ['Multiply both sides by F first: C × F = B.'],
        work: ['C = B/F', 'Multiply by F: C × F = B', 'Divide by C: F = B/C'], show: 'F = B/C' },
      { m: 'solve', ctx: 'Specific thrust S is the net thrust F divided by the air flow m. Write the air flow m an engine needs.', ask: 'm =', expr: 'F/S', vars: { F, S: S_ },
        traps: [['S/F', 'Inverted: more thrust needs more air, so F goes on top.'], ['F*S', 'Multiply both sides by m, then divide by S.']], hints: ['S = F/m. Multiply both sides by m.'],
        work: ['S = F/m', 'Multiply by m: S × m = F', 'Divide by S: m = F/S'], show: 'm = F/S: a low specific thrust needs a lot of air.' },
      { m: 'solve', ctx: 'TSFC follows from the flight speed: C = V₀/(η × H). Write the overall efficiency η using V₀, C and H.', ask: 'η =', expr: 'V0/(C*H)', vars: { V0, C: [8, 35], H },
        traps: [['C*H/V0', 'Inverted: that is more than 1.'], ['V0/C*H', 'Brackets: C and H both go below the line.'], ['V0*C/H', 'A lower TSFC means a better engine: C goes below the line.']], hints: ['Multiply both sides by η, then divide by C.'],
        work: ['C = V₀/(ηH)', 'Multiply by η: C × η = V₀/H', 'Divide by C: η = V₀/(CH)'], show: 'η = V₀/(CH)' },
      { m: 'solve', ctx: 'A flight’s fuel is M = C × F × E × t: TSFC, net thrust of one engine, number of engines and time. Write the TSFC C that a fuel limit M allows.', ask: 'C =', expr: 'M/(F*E*t)', vars: { M: [10, 90], F, E: [2, 4], t: [3, 14] },
        traps: [['F*E*t/M', 'Inverted: a bigger fuel limit allows a higher TSFC, so M goes on top.'], ['M*E/(F*t)', 'More engines burn more: E goes below the line too.'], ['M/F*E*t', 'Brackets: F, E and t all go below the line.'], ['M/(F*t)', 'Divide by the number of engines too.']], hints: ['Divide both sides by everything that multiplies C.'],
        work: ['M = C × F × E × t', 'Divide by F × E × t', 'C = M/(FEt)'], show: 'C = M/(FEt): you use this in the design task.' },
      { m: 'sub', ctx: 'An engine has TSFC C and specific thrust S. How much fuel does it burn for each kilogram of air? Fuel flow is C × F, and F = S × m, with m the air flow. Write fuel flow ÷ air flow.', ask: 'Fuel ÷ air =', expr: 'C*S', vars: { C: [8, 35], S: S_ },
        traps: [['C/S', 'Put F = S × m in: fuel flow = C × S × m.'], ['S/C', 'Fuel flow is C × F: C multiplies.'], ['C', 'That is fuel for each unit of thrust. Multiply by the thrust each kilogram gives.']], hints: ['Fuel flow = C × S × m. Now divide by m.'],
        work: ['Fuel flow = C × F', 'F = S × m, so fuel flow = C × S × m', 'Divide by m: C × S'], show: 'C × S: engineers call this the fuel–air ratio, here counted on all the engine’s air.' },
      { m: 'sub', ctx: 'Write the fuel flow of an engine from its TSFC C, its specific thrust S and its air flow m.', ask: 'Fuel flow =', expr: 'C*S*m', vars: { C: [8, 35], S: S_, m: [20, 900] },
        traps: [['C*S/m', 'Net thrust is S × m: the air flow multiplies.'], ['S*m', 'That is the net thrust. Multiply it by C.'], ['C*m', 'That leaves out the thrust each kilogram gives: multiply by S.'], ['S*m/C', 'C is fuel for each unit of thrust: multiply by it.']], hints: ['First the net thrust: S × m. Then the fuel for it.'],
        work: ['Net thrust F = S × m', 'Fuel flow = C × F', '= C × S × m'], show: 'C × S × m' },
      { m: 'sub', ctx: 'A flight covers the distance D at the speed V₀, so it takes the time D/V₀. Its fuel is TSFC × F × E × time, with F the net thrust of one engine and E the number of engines. TSFC is V₀/(η × H). Put both in and simplify: write the fuel. Use n for η.', ask: 'Fuel =', expr: 'F*E*D/(n*H)', vars: { F, E: [2, 4], D: [500, 9000], n, H },
        traps: [['F*E*D*n/H', 'A better engine burns less: η goes below the line.'], ['F*D/(n*H)', 'Count all the engines: multiply by E.'], ['F*E*D/H', 'Divide by the overall efficiency too.'], ['F*E*D/n*H', 'Brackets: divide by both η and H.']], hints: ['Fuel = V₀/(ηH) × F × E × D/V₀.', 'V₀ is above and below the line: cancel it.'],
        work: ['Fuel = V₀/(ηH) × F × E × D/V₀', 'V₀ cancels', '= FED/(ηH)'], show: 'FED/(ηH): force × distance is work. For the same thrust and distance, only the overall efficiency counts.' },
      { m: 'sub', ctx: 'An engine burns the fuel flow B and takes in the air flow m. Its specific thrust is S = F/m and its TSFC is C = B/F. Write the TSFC using only B, S and m.', ask: 'C =', expr: 'B/(S*m)', vars: { B: [1, 9], S: S_, m: [20, 900] },
        traps: [['B*S/m', 'Net thrust is S × m, and it goes below the line.'], ['B/S*m', 'Brackets: S and m both go below the line.'], ['S*m/B', 'Inverted: put the fuel on top.'], ['B/S', 'That leaves out the air flow: F = S × m.']], hints: ['Net thrust F = S × m.'],
        work: ['S = F/m, so F = S × m', 'C = B/F', 'C = B/(S × m)'], show: 'C = B/(Sm)' },
      { m: 'eff', ctx: 'Fuel brings the power B × H, and the push has the power F × V₀. The overall efficiency η is the second divided by the first. Write the fuel flow B. Use n for η.', ask: 'B =', expr: 'F*V0/(n*H)', vars: { F, V0, n, H },
        traps: [['n*F*V0/H', 'A better engine burns less: η goes below the line.'], ['F*V0/H', 'That is a perfect engine. Divide by η too.'], ['F*V0/n*H', 'Brackets: divide by both η and H.'], ['n*H/(F*V0)', 'Inverted: more thrust needs more fuel.'], ['F*V0/n', 'That is the power in the fuel. Divide it by H to get kilograms.']], hints: ['η × B × H = F × V₀.'],
        work: ['η = F × V₀ ÷ (B × H)', 'Multiply by B × H: η × B × H = F × V₀', 'B = F × V₀/(ηH)'], show: 'B = F × V₀/(ηH)' },
      { m: 'eff', ctx: 'For one jet, the propulsive efficiency is p = 2/(2 + S/V₀), where S is the specific thrust. Write S using p and V₀.', ask: 'S =', expr: 'V0*(2/p - 2)', vars: { V0, p: n },
        traps: [['V0*(2/p + 2)', 'Move the 2 across: S/V₀ = 2/p − 2.'], ['2/p - 2', 'That is S/V₀. Multiply it by V₀.'], ['(2/p - 2)/V0', 'Multiply by V₀, do not divide.'], ['V0*(1/p - 1)', 'Keep both twos: S/V₀ = 2/p − 2.'], ['V0*2/p - 2', 'Brackets: multiply the whole of 2/p − 2 by V₀.']], hints: ['Turn both sides over: 1/p = (2 + S/V₀)/2.', 'So 2/p = 2 + S/V₀.'],
        work: ['p = 2/(2 + S/V₀)', 'So 2 + S/V₀ = 2/p, and S/V₀ = 2/p − 2', 'S = V₀(2/p − 2)'], show: 'S = V₀(2/p − 2): you use this in the design task.' },
      { m: 'eff', ctx: 'TSFC is V₀ divided by k × p × H, with k the thermal and p the propulsive efficiency. A fuel limit sets the TSFC C. Write the propulsive efficiency p the engine needs.', ask: 'p =', expr: 'V0/(C*k*H)', vars: { V0, C: [8, 35], k: n, H },
        traps: [['V0*k/(C*H)', 'A better thermal efficiency needs less from the fan: k goes below the line.'], ['C*k*H/V0', 'Inverted: that is more than 1.'], ['V0/(C*H)', 'That is the overall efficiency. Divide it by k.'], ['V0/C*k*H', 'Brackets: C, k and H all go below the line.']], hints: ['C × k × p × H = V₀.'],
        work: ['C = V₀/(kpH)', 'Multiply by p: C × p = V₀/(kH)', 'Divide by C: p = V₀/(CkH)'], show: 'p = V₀/(CkH)' },
      { m: 'eff', ctx: 'TSFC is V₀/(k × p × H), with k the thermal efficiency. For one jet the propulsive efficiency is p = 2V₀/(2V₀ + S), where S is the specific thrust. Put p in and simplify: write the TSFC with V₀, S, k and H.', ask: 'C =', expr: '(V0 + S/2)/(k*H)', vars: { V0, S: S_, k: n, H },
        traps: [['V0/(k*H)', 'That leaves out p: some of the moving air’s energy is left behind as wind.'], ['(V0 + S)/(k*H)', 'Half of S: (2V₀ + S)/2 is V₀ + S/2.'], ['(2*V0 + S)/(k*H)', 'The 2 of 2V₀ stays below the line: divide by 2.'], ['V0*(2*V0 + S)/(k*H)', 'V₀ cancels, and a 2 stays below the line.'], ['(V0 + S/2)*k/H', 'A better core burns less: k goes below the line.']], hints: ['1/p = (2V₀ + S)/(2V₀).', 'V₀ × (2V₀ + S)/(2V₀): V₀ cancels.'],
        work: ['C = V₀/(kH) × 1/p, and 1/p = (2V₀ + S)/(2V₀)', 'V₀ cancels: C = (2V₀ + S)/(2kH)', 'C = (V₀ + S/2)/(kH)'], show: 'C = (V₀ + S/2)/(kH): this is the straight line of the trade.' }
    ];
    if (o && o.first === false && !o.solo && !o.proof) { const i = Math.floor(Math.random() * 3); K.LASTV = 'c4.derive:' + i; K.LASTN = items.length; return items[i]; }
    return pv('c4.derive', items, o);
  }
};

/* Rounding along the way (the course's one rule; c2 has the same code): full and 4-figure in-between values are always accepted, by every
   taught route, and so is the result typed to 3 figures. 3-figure in-between values are accepted too, unless that would bring a trap
   inside 1.5 times the tolerance (where the runtime throws the problem away): then the tolerance stays and that miss gets its own message.
   `via: c => [...]` lists the answer by every taught route, with c rounding each in-between value. */
const KEEP = 'That is what 3-figure values along the way give. Keep at least 4 figures until the last step.', figs = n => v => v ? +v.toPrecision(n) : 0;
const least = o => Math.max(o.tol || Math.abs(o.ans ?? o.v) * 0.01, s3(o.ans ?? o.v) * 1.001);
const fit = (o, ans) => { const typed = vs => vs.flatMap(v => [v, figs(4)(v), figs(3)(v), figs(3)(figs(4)(v))]), off = vs => Math.max(...vs.map(v => Math.abs(v - ans))) * 1.0001;
  const base = Math.max(least(o), off(typed(o.via(v => v))), off(typed(o.via(figs(4))))), v3 = typed(o.via(figs(3))), wide = Math.max(base, off(v3));
  const trapped = (o.traps || []).some(([x]) => Math.abs(x - ans) <= 1.51 * wide || Math.abs(figs(3)(x) - ans) <= 1.21 * wide);
  o.tol = trapped ? base : wide; o.keep = trapped ? [...new Set(v3.map(figs(12)))].filter(v => Math.abs(v - ans) > base).map(v => [v, KEEP]) : []; delete o.via; };
/* the message only replaces a miss (the course's rule; c2 has the same code): a value the page answers with a free note keeps that note.
   Free are the answer rounded to 1 to 3 figures or cut off at 2 or 3 and, in a box with boxes above it (`chain`), every value within
   1 % of the answer, unless a slip claims it. A trap claims what lies within 1 % of it, so a value that would claim a free one is left out.
   The problem's own traps serve the answer typed alone and the last box alike, and only the box gives that wider free note. So the list
   is made for the answer alone, and the box before the last carries the message at a value nobody types (NEVER): the page does not
   repeat a message a box above has, so the last box keeps its free notes (c4-KCR-5 asks for a trap that is checked after them). */
const NEVER = -1e9;
const claimed = (v, ans, tol, traps) => { const t = K.LP.nearestTrap(v, traps, tol); return !!t && Math.abs(v - t[0]) < Math.abs(v - ans); };
const fair = (keep, ans, tol, traps, chain) => { const q = n => 10 ** (Math.floor(Math.log10(Math.abs(ans))) - n + 1), near = chain ? [...Array(203).keys()].map(k => (Math.round(ans / q(4)) + k - 101) * q(4)).filter(x => Math.abs(x - ans) <= Math.abs(ans) * 0.01) : [];
  const free = [...[1, 2, 3].map(n => Math.round(ans / q(n)) * q(n)), ...[2, 3].map(n => Math.trunc(ans / q(n)) * q(n)), ...near, ...(chain ? keep.map(k => k[0]).filter(x => Math.abs(x - ans) <= Math.abs(ans) * 0.01) : [])].filter(x => Math.abs(x - ans) > tol && !claimed(x, ans, tol, traps));
  return keep.filter(([v]) => !free.some(x => Math.abs(x - v) <= Math.max(tol, Math.abs(v) * 0.01) && Math.abs(x - v) < Math.abs(x - ans))); };
/* a value held back must not fall to a slip instead: the learner would be told of a mistake they did not make. Such a problem is drawn again */
const blamed = p => [p, ...(p.steps || [])].some((o, i) => { if (!o.keep || !o.keep.length) return false; const a = o.ans ?? o.v, t = o.traps || [], k = fair(o.keep, a, o.tol, t, i > 1), all = [...t, ...k];
  return o.keep.some(([v]) => { const n = K.LP.nearestTrap(v, all, o.tol); return !!n && n[1] !== KEEP && Math.abs(v - n[0]) < Math.abs(v - a); }); });
/* no draw where a wrong method gives the right answer: the runtime drops such a trap without a word, so the problem is drawn again here, for the
   answer and for every guided box. `raw` is this output, before the runtime touches it (the tests count on it) */
const leaks = p => [p, ...(p.steps || [])].some(o => { const a = o.ans ?? o.v; return a !== undefined && (o.traps || []).some(([t]) => Math.abs(t - a) <= least(o) || (o.keep || []).some(([v]) => Math.abs(v - t) < 1e-6 * Math.abs(a)) || (o === p && Math.abs(figs(3)(t) - a) <= least(o))); });
Object.values(S).forEach(s => { const g0 = s.gen, one = (r, o) => { const p = g0(r, o); if (p.via) fit(p, p.ans); (p.steps || []).forEach(x => { if (x.via) fit(x, x.v); else x.tol = least(x); }); return p; };
  s.gen = s.raw = (r, o) => { let p = one(r, o); const again = q => leaks(q) || blamed(q); if (s.kind !== 'formula' && again(p)) { PIN = +String(K.LASTV).split(':').pop(); try { for (let n = 0; n < 200 && again(p); n++) p = one(r, o); } finally { PIN = null; } } return p; }; });
K.add(S);
/* where the unit's pictures are loaded, a number problem shows its own figure, symbols only (`tri` is the runtime's switch for `pic`).
   The "keep 4 figures" messages go on last: the runtime redraws a problem whose traps sit this close to the answer */
Object.keys(S).forEach(id => { const s = window.JetSkills[id], g1 = s.gen, sym = () => window.C4P && window.C4P.sym && window.C4P.sym[id.slice(3)]; s.pic = sym; s.gen = (r, o) => { const p = g1(r, o); if (sym()) p.tri = true; const st = p.steps || [], last = st.length - 1;
  [p, ...st].forEach((x, i) => { if (!x.keep) return; if (x.keep.length) { x.keepAt = x.keep.map(k => k[0]); /* for the tests */ if (i < 1 || i <= last) x.traps = [...(x.traps || []), ...fair(x.keep, x.ans ?? x.v, x.tol, x.traps || [], i > 1)]; } delete x.keep; });
  if (last > 0 && p.keepAt) st[last - 1].traps = [...(st[last - 1].traps || []), [NEVER, KEEP]];
  return p; }; });
})();
