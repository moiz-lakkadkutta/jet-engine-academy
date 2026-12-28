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
/* a running mission (kit/fun/short.js) says which type comes next: three types, easy to harder; -1 when none runs. The review page has no missions */
const asked = (key, a) => window.JetFun && window.JetFun.kind ? window.JetFun.kind(key, a) : -1;
let PIN = null;   // a redraw keeps its variant: only the numbers change
const pv = (key, a, o) => { if (PIN !== null) { K.LASTV = key + ':' + PIN; K.LASTN = a.length; return a[PIN]; } const m = asked(key, a); if (m >= 0) { K.bags[key] = []; K.LASTV = key + ':' + m; K.LASTN = a.length; return a[m]; }
  if (o && o.first) { K.LASTV = key + ':0'; K.LASTN = a.length; return a[0]; } return cycle(key, a); };
const p5 = v => +v.toPrecision(5), p4 = v => +v.toPrecision(4), p3 = v => +v.toPrecision(3), s3 = v => v === 0 ? 0 : 0.5 * 10 ** (Math.floor(Math.log10(Math.abs(v))) - 2);
const TU = 'g/(kN·s)', LU = 'lb/(lbf·h)', LB = 0.0353, FU = 'N·s/kg';   // LB as the Watch gives it, to 3 figures (0.035304)

/* the machines. V: flight speed m/s (0: standing still), Fs: N for each kg/s, W: air kg/s, th: thermal efficiency */
const M = {
  long: { name: 'A long-haul airliner’s turbofan', at: 'at cruise', V: [236, 250], Fs: [90, 140], W: [300, 450], th: [0.42, 0.45] },
  single: { name: 'A short-haul airliner’s turbofan', at: 'at cruise', V: [228, 238], Fs: [130, 170], W: [150, 180], th: [0.40, 0.43] },
  biz: { name: 'A business jet’s turbofan', at: 'at cruise', V: [225, 245], Fs: [180, 240], W: [20, 32], th: [0.38, 0.41] },
  old: { name: 'A 1950s airliner’s turbojet', at: 'at cruise', V: [235, 245], Fs: [400, 440], W: [36, 48], th: [0.39, 0.42] },   // TSFC about 24 to 28 g/(kN·s); c3 gives early turbojets 30 to 40 %. Published for the Pratt & Whitney JT3C-7: 0.909 lb/(lbf·h) = 25.7, at Mach 0.85 and 35,000 ft (Wikipedia, “Pratt & Whitney J57”, citing Flight)
  fighter: { name: 'A fighter’s turbofan, with its afterburner off,', at: 'standing still at sea level', V: [0, 0], Fs: [600, 720], W: [75, 115], th: [0.36, 0.42] },
  stand: { name: 'An old fighter’s turbojet, with its afterburner off,', at: 'on a test stand at sea level', V: [0, 0], Fs: [600, 700], W: [70, 90], th: [0.30, 0.34] },
  sst: { name: 'A supersonic airliner’s turbojet', at: 'at twice the speed of sound', V: [585, 595], Fs: [420, 500], W: [85, 110], th: [0.54, 0.57] }
};
const draw = (r, key) => { const d = M[key], V = span(r, ...d.V, 1), Fs0 = span(r, ...d.Fs, 0.5), W = p4(span(r, ...d.W, d.W[1] < 100 ? 0.1 : 0.5)), th = p3(span(r, ...d.th, 0.005)), H = p3(span(r, 42.8, 43.4, 0.1));
  const F = p4(W * Fs0 / 1000), C0 = (V + Fs0 / 2) / (th * H), wf = p4(C0 * F / 1000), C = p4(C0); return { ...d, key, V, Fs0: p4(Fs0), W, th, H, F, wf, C }; };
const who = e => `${e.name} ${e.at}`;
/* a true line about where this machine's TSFC sits */
const place = { long: 'Modern airliner engines at cruise read about 14 to 19.', single: 'Modern airliner engines at cruise read about 14 to 19.', biz: 'Small engines with less bypass air read higher than large airliner engines at cruise.', old: 'A turbojet sends all its air through the core and gives it much more speed, so it needs much more fuel than a modern turbofan at the same speed.', fighter: 'Standing still, a large airliner engine reads about 8. A fighter’s engine uses less air and adds much more speed to it.', stand: 'Standing still, a large airliner engine reads about 8. An old turbojet uses little air and adds much more speed to it.', sst: 'It flies more than twice as fast as other airliners, and TSFC grows with flight speed.' };

/* a second question comes with its choices in a new order each time; the unit question is a different one for each machine */
const mixed = (r, j) => { const o = j.choices.map((_, i) => i); for (let i = o.length - 1; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [o[i], o[k]] = [o[k], o[i]]; } return { ...j, choices: o.map(i => j.choices[i]), ans: o.indexOf(j.ans) }; };
const uq = (fuel, force, right, a, b, words) => ({ q: `Now give the fuel flow in ${fuel} and the thrust in ${force}. Which unit does fuel ÷ thrust have then?`, choices: [right, a, b], ans: 0, hint: `Fuel goes on top: ${words}. What is counted “for each” goes below the line.` });
const UQ = { fighter: uq('kg/h', 'newtons', 'kg/(N·h)', 'kg·h/N', 'N·h/kg', 'kilograms for each newton, in each hour'), sst: uq('lb/h', 'lbf', 'lb/(lbf·h)', 'lb·h/lbf', 'lbf·h/lb', 'pounds of fuel for each lbf, in each hour'), old: uq('g/s', 'newtons', 'g/(N·s)', 'g·s/N', 'N·s/g', 'grams for each newton, in each second') };

/* ---------- c4.tsfc ---------- */
S['c4.tsfc'] = {
  title: 'TSFC from fuel flow and thrust', unit: 'c4',
  gen(r, o) {
    const v = pv('c4.tsfc', ['tsfc:long', 'flow:old', 'unit:biz', 'tsfc:single', 'tsfc:fighter', 'flow:biz', 'back:stand', 'tsfc:sst', 'flow:single', 'unit:fighter', 'tsfc:old', 'back:single'], o), [m, key] = v.split(':'), e = draw(r, key);
    if (m === 'flow') { const g = e.C * e.F, ans = g * 3.6;
      return { m: 'flow', ctx: `${who(e)} makes ${sig(e.F)} kN of net thrust. Its TSFC there is ${sig(e.C)} ${TU}. What is its fuel flow, in kg/h?`,
        givens: [['net thrust F', e.F, 'kN'], ['TSFC', e.C, TU]],
        steps: [{ label: 'Fuel each second = TSFC × thrust', show: `${sig(e.C)} ${TU} × ${sig(e.F)} kN`, v: g, unit: 'g/s', traps: [[e.F / e.C, 'Multiply: so many grams for each kilonewton, times the kilonewtons.'], [g / 1000, 'That is in kg/s. This box asks for g/s.']] },
          { label: 'Fuel flow in kg/h', show: `${sig(g)} g/s × 3,600 s ÷ 1,000`, v: ans, unit: 'kg/h', via: c => [c(g) * 3.6, c(g / 1000) * 3600], traps: [[g * 3600, 'That is in grams. Divide by 1,000.'], [g * 0.06, 'That is for one minute. An hour has 3,600 seconds.']] }],
        ask: 'Fuel flow', ans, unit: 'kg/h', tol: rel(ans, 0.006), via: c => [c(g) * 3.6, c(g / 1000) * 3600],
        traps: [[g, 'That is grams each second. Now turn it into kg/h.'], [g / 1000, 'That is kilograms each second. An hour has 3,600 of them.'], [g * 3600, 'That is in grams. Divide by 1,000.'], [g * 0.06, 'That is for one minute. An hour has 3,600 seconds.'], [e.C * 3.6, 'That is for one kilonewton. Multiply by the thrust.'], [e.F / e.C * 3.6, 'Multiply TSFC by the thrust, do not divide.']],
        hints: ['Fuel each second = TSFC × net thrust, in grams.', 'Then × 3,600 seconds and ÷ 1,000 for kilograms.'],
        sense: `That is ${sig(g / 1000, 3)} kg every second.` }; }
    if (m === 'unit') { const c = 1000 * e.wf / e.F, ans = c * LB;
      return { m: 'unit', ctx: `${who(e)} burns ${sig(e.wf)} kg/s of fuel and makes ${sig(e.F)} kN of net thrust. An American manual wants its TSFC in ${LU}. One ${TU} is ${LB} ${LU}. What should the manual say?`,
        givens: [['fuel flow', e.wf, 'kg/s'], ['net thrust F', e.F, 'kN'], [`1 ${TU}`, LB, LU]],
        steps: [{ label: `TSFC in ${TU}`, show: `${sig(1000 * e.wf)} g/s ÷ ${sig(e.F)} kN`, v: c, unit: TU, traps: [[c / 1000, 'That is in kilograms. Use grams: × 1,000.']] },
          { label: 'In the American unit', show: `${sig(c)} × ${LB}`, v: ans, unit: LU, via: k => [k(c) * LB], traps: [[c / LB, 'Multiply: one gram for each kN and second is only a small part of a pound for each lbf and hour.']] }],
        ask: 'TSFC', ans, unit: LU, tol: rel(ans, 0.006), via: k => [k(c) * LB, k(1000 * e.wf) / e.F * LB, k(k(1000 * e.wf) / e.F) * LB],
        traps: [[c, `That is in ${TU}. Multiply it by ${LB}.`], [c / LB, `Multiply by ${LB}, do not divide.`], [ans / 1000, 'The fuel flow is in kg/s: use grams, × 1,000.'], [e.F / e.wf * LB, 'Put the fuel on top.'], [e.F / e.wf / 1000 * LB, 'Put the fuel on top and the thrust below.']],
        hints: [`First TSFC in ${TU}: fuel each second ÷ net thrust.`, `Then × ${LB}.`],
        sense: `In this unit, jet engines without afterburners read from about 0.3 to 1.3. ${e.V ? '' : 'This engine stands still, so do not compare it with one in flight.'}`.trim() }; }
    if (m === 'back') { const lbf = Math.round(e.F * 224.809 / 10) * 10, lbh = Math.round(e.wf * 7936.64 / 10) * 10, a = lbh / lbf, ans = a / LB;
      return { m: 'unit', ctx: `An American manual says: ${who(e).replace(/^An? /, x => x.toLowerCase())} makes ${sig(lbf, 6)} lbf of net thrust and burns ${sig(lbh, 6)} lb of fuel each hour. One ${TU} is ${LB} ${LU}. What is its TSFC in ${TU}?`,
        givens: [['net thrust F', lbf, 'lbf'], ['fuel flow', lbh, 'lb/h'], [`1 ${TU}`, LB, LU]],
        steps: [{ label: 'TSFC in the manual’s unit', show: `${sig(lbh, 6)} lb/h ÷ ${sig(lbf, 6)} lbf`, v: a, unit: LU, traps: [[lbf / lbh, 'Inverted: put the fuel on top.']] },
          { label: `In ${TU}`, show: `${sig(a)} ÷ ${LB}`, v: ans, unit: TU, via: k => [k(a) / LB], traps: [[a * LB, 'Divide this time: you go from pounds and hours back to grams and seconds.']] }],
        ask: 'TSFC', ans, unit: TU, tol: rel(ans, 0.006), via: k => [k(a) / LB],
        traps: [[a, `That is in ${LU}. Divide it by ${LB}.`], [a * LB, `Divide by ${LB}, do not multiply.`], [lbf / lbh / LB, 'Inverted: put the fuel on top and the thrust below.']],
        hints: ['Pounds of fuel in an hour ÷ pounds of thrust.', `Then ÷ ${LB}: the number gets bigger.`],
        sense: place[key] }; }
    /* the change into grams is its own box only in the worked example and the problem after it; later it is part of the calculation, with its own message */
    const c = 1000 * e.wf / e.F, last = { label: 'TSFC = fuel each second ÷ net thrust', show: `${sig(1000 * e.wf)} g/s ÷ ${sig(e.F)} kN`, v: c, unit: TU, via: k => [1000 * k(e.wf / e.F), k(1000 * e.wf) / e.F], traps: [[e.F / e.wf / 1000, 'Inverted: put the fuel on top.']] };
    const steps = o && o.first ? [{ label: 'Fuel in grams each second', show: `${sig(e.wf)} kg/s × 1,000`, v: 1000 * e.wf, unit: 'g/s', traps: [[e.wf, 'That is still in kg/s. 1 kg is 1,000 g: × 1,000.']] }, last] : [last];
    /* another engine's cruise reading is one an airliner's engine can have: 14 to 19, as the sense check says, so a draw near an end goes the other way */
    const flying = key === 'long' || key === 'single', same = flying && r() < 0.5, up = c * 0.96 < 14 || (c * 1.04 < 19 && r() < 0.5), other = () => (up ? Math.min(19, c * span(r, 1.04, 1.1, 0.01)) : Math.max(14, c * span(r, 0.9, 0.96, 0.01))), c2 = p3(same ? other() : span(r, 0.6, 0.8, 0.02) * c), low = c2 < c, V2 = Math.round(e.V * 0.6 / 5) * 5, quote = p3(Math.max(14, c * span(r, 0.92, 0.98, 0.01)));
    /* the worked example and the problem after it end at the number, so the first right answer says “Right” at once; the second question comes later */
    const judge = o && o.first ? undefined : same ? { q: `A second engine reads ${sig(c2)} at the same height and flight speed. Which one needs less fuel for the same thrust?`, choices: ['This one', 'The second one', 'You cannot compare them'], ans: low ? 1 : 0, hint: 'Same height, same speed: the comparison is fair. Lower means less fuel.' }
      : flying ? { q: `Lower and slower, at ${sig(V2)} m/s after take-off, this same engine reads ${sig(c2)}. A maker of another engine quotes ${sig(quote)} for cruise. Which engine needs less fuel?`, choices: ['This one: it has the lowest reading of the three', 'The other one: compare the two cruise readings', 'You cannot tell: no two of the readings match'], ans: 1, hint: 'Compare two engines only at the same height and flight speed. Which two readings are like that?' }
      : mixed(r, UQ[key] || UQ.fighter);
    return { m: 'tsfc', ctx: `${who(e)} takes in ${sig(e.W)} kg/s of air, burns ${sig(e.wf)} kg/s of fuel and makes ${sig(e.F)} kN of net thrust. What is its TSFC, in ${TU}?`,
      givens: [['fuel flow', e.wf, 'kg/s'], ['net thrust F', e.F, 'kN'], ['air flow ṁ', e.W, 'kg/s']], steps, ask: 'TSFC', ans: c, unit: TU, tol: rel(c, 0.006), via: k => [1000 * k(e.wf / e.F), k(1000 * e.wf) / e.F],
      traps: [[c / 1000, 'That is kilograms for each kilonewton. The question asks for grams: × 1,000.'], [e.F / e.wf, 'Inverted: that is thrust for each kg/s of fuel.'], [e.F / e.wf / 1000, 'Inverted: put the fuel on top and the thrust below.'], [1000 * e.wf / e.W, 'That divides by the air. TSFC divides by the thrust.'], [c * LB, `That is in ${LU}. The question asks for grams.`], [e.wf * e.F, 'Divide the fuel by the thrust, do not multiply.']],
      hints: ['TSFC = fuel each second ÷ net thrust.', 'Turn kg/s into g/s first. The air flow is not needed.'], judge, sense: place[key] };
  }
};

/* ---------- c4.specific ---------- */
const kind = { long: 'Low: a large engine that moves a lot of air gently.', single: 'Low: airliner engines move a lot of air gently.', biz: 'In the middle: a smaller fan than an airliner’s, for the thrust it makes.', old: 'High: a turbojet adds much speed to little air, so it can be slim.', fighter: 'High: a small, light engine for its thrust, as a fighter needs. Standing still, a large airliner engine gives about 290.', stand: 'High: a small, light engine for its thrust, as a fighter needs. Standing still, a large airliner engine gives about 290.', sst: 'High: the engine must be slim, because it flies faster than sound.' };
S['c4.specific'] = {
  title: 'Specific thrust and air flow', unit: 'c4',
  gen(r, o) {
    const v = pv('c4.specific', ['fs:long', 'air:fighter', 'jet:old', 'fs:stand', 'air:long', 'jet:sst', 'fs:biz', 'air:single', 'jet:long', 'air:old', 'fs:fighter', 'fs:sst'], o), [m, key] = v.split(':'), e = draw(r, key), fs = 1000 * e.F / e.W;
    if (m === 'air') { const x = e.Fs0, ans = 1000 * e.F / x, low = r() < 0.5, x2 = p3(x * (low ? span(r, 0.6, 0.8, 0.05) : span(r, 1.25, 1.5, 0.05)));
      return { m: 'air', ctx: `${who(e)} has a specific thrust of ${sig(x)} ${FU} and burns ${sig(e.wf)} kg/s of fuel. It must make ${sig(e.F)} kN of net thrust. What air flow does it need, in kg/s?`,
        givens: [['net thrust F', e.F, 'kN'], ['specific thrust', x, FU], ['fuel flow', e.wf, 'kg/s']],
        steps: [{ label: 'Air flow = thrust in newtons ÷ specific thrust', show: `${sig(1000 * e.F, 5)} N ÷ ${sig(x)} ${FU}`, v: ans, unit: 'kg/s', via: c => [1000 * c(e.F / x)], traps: [[x / (1000 * e.F), 'Inverted: put the thrust on top.'], [ans / 1000, 'Use newtons, not kilonewtons.']] }],
        ask: 'Air flow ṁ', ans, unit: 'kg/s', tol: rel(ans, 0.006), via: c => [1000 * c(e.F / x)],
        traps: [[ans / 1000, 'Specific thrust is in newtons: turn kilonewtons into newtons, × 1,000.'], [e.F * x, 'Divide the thrust by the specific thrust, do not multiply.'], [x / e.F, 'Inverted: put the thrust on top.'], [1000 * e.F / e.wf, 'That divides by the fuel. Divide by the specific thrust.']],
        hints: ['Each kg/s of air gives so many newtons. How many kg/s does the whole thrust need?', 'Air flow = net thrust in newtons ÷ specific thrust. The fuel flow is not needed.'],
        judge: { q: `A new engine for the same thrust has a specific thrust of ${sig(x2)} ${FU}. What happens to ${/turbojet/.test(e.name) ? 'the size of its air intake' : 'its fan'}?`, choices: ['It gets bigger: it needs more air', 'It gets smaller: it needs less air', 'It stays the same size: the thrust is the same'], ans: low ? 0 : 1, hint: 'The thrust in total stays the same. Each kilogram now gives ' + (low ? 'less' : 'more') + ': does the engine need more kilograms, or fewer?' },
        sense: kind[key] }; }
    if (m === 'jet') { const ans = e.V + fs;
      return { m: 'jet', ctx: `${who(e)} flies at ${sig(e.V)} m/s, takes in ${sig(e.W)} kg/s of air and makes ${sig(e.F)} kN of net thrust. Treat its exhaust as one jet at the outside pressure, and ignore the fuel’s mass. How fast does the jet leave?`,
        givens: [['flight speed V₀', e.V, 'm/s'], ['air flow ṁ', e.W, 'kg/s'], ['net thrust F', e.F, 'kN']],
        steps: [{ label: 'Specific thrust = the speed added', show: `${sig(1000 * e.F, 5)} N ÷ ${sig(e.W)} kg/s`, v: fs, unit: 'm/s', traps: [[e.F / e.W, 'Use newtons: × 1,000.']] }, { label: 'Jet speed = flight speed + speed added', show: `${sig(e.V)} + ${sig(fs)} m/s`, v: ans, unit: 'm/s', via: c => [e.V + c(fs)], traps: [[Math.abs(fs - e.V), 'The engine adds this speed to the air: add it to the flight speed.']] }],
        ask: 'Jet speed Vj', ans, unit: 'm/s', tol: rel(ans, 0.005), via: c => [e.V + c(fs), e.V + 1000 * c(e.F / e.W)],
        traps: [[fs, 'That is the speed the engine adds. The air already came in at the flight speed: add it.'], [Math.abs(fs - e.V), 'Add the flight speed, do not subtract it.'], [e.V + e.F / e.W, 'Turn kilonewtons into newtons first.']],
        hints: ['For one jet, specific thrust is jet speed minus flight speed.', 'So jet speed = flight speed + net thrust ÷ air flow.'], sense: `The air leaves ${sig(ans / e.V, 3)} times as fast as it came in.` }; }
    return { m: 'fs', ctx: `${who(e)} takes in ${sig(e.W)} kg/s of air, burns ${sig(e.wf)} kg/s of fuel and makes ${sig(e.F)} kN of net thrust. What is its specific thrust, in ${FU}?`,
      givens: [['net thrust F', e.F, 'kN'], ['air flow ṁ', e.W, 'kg/s'], ['fuel flow', e.wf, 'kg/s']],
      steps: [...(o && o.first ? [{ label: 'Thrust in newtons', show: `${sig(e.F)} kN × 1,000`, v: 1000 * e.F, unit: 'N', traps: [[e.F, 'That is still in kN. 1 kN is 1,000 N: × 1,000.']] }] : []), { label: 'Specific thrust = net thrust ÷ air flow', show: `${sig(1000 * e.F, 5)} N ÷ ${sig(e.W)} kg/s`, v: fs, unit: FU, via: c => [1000 * c(e.F / e.W)], traps: [[e.W / e.F, 'Inverted: put the thrust on top.']] }],
      ask: 'Specific thrust', ans: fs, unit: FU, tol: rel(fs, 0.006), via: c => [1000 * c(e.F / e.W)],
      traps: [[fs / 1000, 'That is in kilonewtons. The question asks for newtons: × 1,000.'], [e.W / e.F, 'Inverted: put the thrust on top and the air flow below.'], [e.W / e.F / 1000, 'Inverted: put the thrust on top and the air flow below.'], [1000 * e.F / e.wf, 'That divides by the fuel. Specific thrust divides by the air.'], [e.F * e.W, 'Divide the thrust by the air flow, do not multiply.']],
      hints: ['Specific thrust = net thrust ÷ air flow.', 'Use newtons: 1 kN = 1,000 N. The fuel flow is not needed.'],
      ...(e.V || (o && o.first) ? {} : { judge: mixed(r, { q: 'One newton is 1 kg·m/s². Which unit is the same as N·s/kg?', choices: ['m/s²', 'kg/s', 'm/s'], ans: 2, hint: 'Put kg·m/s² in place of N. Then the kilograms cancel, and one of the seconds.' }) }), sense: kind[key] };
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
/* A highest TSFC is a limit (limit: 'max', kit/lesson/player.js LP.LIMIT): the page rounds it down, and no value above it is right. What is
   accepted reaches up to the limit itself and no further, and down to a little under the limit cut to 3 figures (as far below that value as
   the limit is above it), so that working with 3-figure values still counts. The page takes no other rounding, so the
   draw keeps limits a little over half a unit up (where ordinary rounding goes over), and every taught route, to 3, 4 or 5 figures, stays under. */
const unit3 = v => 10 ** (Math.floor(Math.log10(v)) - 2);
const lim = (T, n, F, sec) => { const top = T * 1e6 / (n * F * sec), u = unit3(top), ans = +(Math.floor(top / u) * u).toFixed(6), part = (top - ans) / u; if (part < 0.51 || part > 0.64 || p4(top) > top) return null;
  const by = c => [c(T * 1e6 / (n * sec)) / F, c(T * 1e6 / sec) / c(n * F), c(c(T * 1e6 / sec) / n) / F, 1e6 * T / c(n * F * sec), 1000 * c(1000 * T / (n * sec)) / F], w = [...by(p4), ...by(p3)].flatMap(v => [v, p4(v)]);
  return [...by(p4).flatMap(v => [v, p4(v)]), ...by(p5)].every(v => v <= top + 1e-9 && v >= 2 * ans - top) && w.every(v => v <= top + 1e-9 || v > ans + u * 0.75) ? { top, ans, tol: 2 * (top - ans) + 9e-7 } : null; };
S['c4.trip'] = {
  title: 'Fuel for a flight', unit: 'c4',
  gen(r, o) {
    const v = pv('c4.trip', ['trip:twin', 'save:four', 'limit:short', 'trip:jet', 'save:twin', 'limit:four', 'trip:short', 'save:short', 'limit:twin', 'trip:four'], o), [m, key] = v.split(':'), d = PL[key];
    const hours = () => `${sig(h)} hour${h === 1 ? '' : 's'}`;
    let F, h, C, n = d.n, sec, kgs, t, cap = null;
    const draw = () => { F = p4(span(r, ...d.F, key === 'jet' ? 0.05 : 0.1)); h = span(r, ...d.h, 0.5); C = p4(span(r, ...d.C, 0.05)); sec = h * 3600; kgs = n * C * F / 1000; t = kgs * sec / 1000; };
    draw(); for (let k = 0; m === 'limit' && k < 20000 && !(cap = lim(p3(t), n, F, sec)); k++) draw();
    const plane = `${d.name} has ${NUM[n]} engines`, each = `Each engine makes ${sig(F)} kN of net thrust at cruise`, note = 'Climb and descent are not counted.';
    const s1 = { label: `Fuel each second, ${n === 2 ? 'both' : 'all four'} engines`, show: `${n} × ${sig(C)} ${TU} × ${sig(F)} kN ÷ 1,000`, v: kgs, unit: 'kg/s', via: c => [n * c(C * F) / 1000, n * c(C * F / 1000)], traps: [[kgs / n, `That is one engine. The aircraft has ${NUM[n]}.`], [kgs * 1000, 'That is in grams each second. Divide by 1,000.']] };
    if (m === 'save') { const pc = span(r, 1, 9, 0.5), ans = 10 * t * pc;
      return { m: 'save', ctx: `${plane} and cruises for ${hours()}. ${each}, at a TSFC of ${sig(C)} ${TU}. New engines have a TSFC ${sig(pc)} % lower. How many kilograms of fuel does each flight save? ${note}`,
        givens: [['engines', n, ''], ['net thrust, each', F, 'kN'], ['TSFC', C, TU], ['time', h, 'h'], ['TSFC lower by', pc, '%']],
        steps: [s1, { label: 'Fuel for the flight now', show: `${sig(kgs)} kg/s × ${sig(sec, 6)} s`, v: 1000 * t, unit: 'kg', via: c => [c(kgs) * sec], traps: [[kgs * h, 'The fuel flow is for each second: turn the hours into seconds, × 3,600.'], [kgs * h * 60, 'That uses minutes. An hour has 3,600 seconds.']] }, { label: `${sig(pc)} % of it`, show: `${sig(1000 * t)} kg × ${sig(pc)} ÷ 100`, v: ans, unit: 'kg', via: c => [c(1000 * t) * pc / 100] }],
        ask: 'Fuel saved on each flight', ans, unit: 'kg', tol: rel(ans, 0.008), via: c => [c(c(kgs) * sec) * pc / 100, c(C * pc / 100) * n * F * sec / 1000],
        traps: [[1000 * t, 'That is all the fuel for the flight. The question asks how much is saved.'], [ans / n, `That is for one engine. The aircraft has ${NUM[n]}.`], [1000 * t - ans, 'That is what the new engines burn. The question asks for the saving.'], [ans * 100, 'Percent means out of 100: divide by 100.'], [ans / 1000, 'That is in tonnes. The question asks for kilograms.'], [ans / 60, 'Turn hours into seconds: × 3,600.'], [ans / 3600, 'TSFC counts seconds: turn hours into seconds, × 3,600.']],
        hints: ['First all the fuel for the flight: TSFC × thrust × engines × seconds.', `The same thrust with ${sig(pc)} % less fuel for each kilonewton: save ${sig(pc)} % of it.`], sense: `The whole flight burns ${sig(t, 3)} tonnes now. In real life the saving is a little more: the aircraft does not have to carry that fuel.` }; }
    if (m === 'limit') { const T = p3(t), { top, tol } = cap;
      return { m: 'limit', ctx: `${plane} and must cruise for ${hours()} on at most ${sig(T)} tonnes of fuel. ${each}. What is the highest TSFC its engines may have, in ${TU}? ${note}`,
        givens: [['fuel limit', T, 't'], ['engines', n, ''], ['net thrust, each', F, 'kN'], ['time', h, 'h']],
        steps: [{ label: 'Fuel each second, one engine', show: `${sig(T)} t × 1,000,000 ÷ (${n} × ${sig(sec, 6)} s)`, v: T * 1e6 / (n * sec), unit: 'g/s', via: c => [c(T * 1e6 / sec) / n, c(T * 1e6 / n) / sec], traps: [[T * 1e6 / sec, `That is for ${n === 2 ? 'both' : 'all four'} engines. Divide by ${n}.`], [T * 1e3 / (n * sec), 'That is in kg/s. This box asks for g/s.']] },
          { label: 'TSFC = fuel each second ÷ net thrust', show: `${sig(T * 1e6 / (n * sec))} g/s ÷ ${sig(F)} kN`, v: top, unit: TU, tol }],
        ask: 'Highest TSFC', limit: 'max', ans: top, unit: TU, tol,
        traps: [[top * n, `That treats the aircraft as if it had one engine. It has ${NUM[n]}: divide by ${n}.`], [top * 3600, 'TSFC counts seconds: turn hours into seconds, × 3,600.'], [top * 60, 'That uses minutes. An hour has 3,600 seconds.'], [top / 1000, 'That is in kilograms. The question asks for grams: × 1,000.'], [top * F, 'That is the fuel each second for one engine, in grams. Divide it by the thrust.']],
        hints: ['Rearrange the formula: TSFC = fuel ÷ (thrust × engines × seconds). 1 tonne is 1,000,000 g.', 'Your result is a limit, so round it down: rounded up, the flight burns too much.'], sense: `An airline can turn its fuel limit into a number the engine maker must meet.` }; }
    return { m: 'trip', ctx: `${plane} and cruises for ${hours()}. ${each}, at a TSFC of ${sig(C)} ${TU}. How many tonnes of fuel does it burn at cruise? ${note}`,
      givens: [['engines', n, ''], ['net thrust, each', F, 'kN'], ['TSFC', C, TU], ['time', h, 'h']],
      steps: [s1, { label: 'Fuel for the flight, in tonnes', show: `${sig(kgs)} kg/s × ${sig(h)} × 3,600 s ÷ 1,000`, v: t, unit: 't', via: c => [c(kgs) * sec / 1000], traps: [[kgs * h, 'Turn the hours into seconds too: × 3,600. Then ÷ 1,000 for tonnes.']] }],
      ask: 'Fuel at cruise', ans: t, unit: 't', tol: rel(t, 0.006), via: c => [c(kgs) * sec / 1000, n * c(C * F) * sec / 1e6, n * c(c(C * F) * sec) / 1e6, n * c(c(C * F) * 3.6) * h / 1000, c(c(kgs) * 3600) * h / 1000, c(c(C * F) * n / 1000) * sec / 1000],
      traps: [[t / n, `That is one engine. The aircraft has ${NUM[n]}.`], [t / 3600, 'TSFC counts seconds: turn hours into seconds, × 3,600.'], [t / 60, 'That uses minutes. An hour has 3,600 seconds.'], [t * 1000, 'That is in kilograms. The question asks for tonnes: ÷ 1,000.'], [kgs * h, 'Turn the hours into seconds too: × 3,600. Then ÷ 1,000 for tonnes.'], [kgs, 'That is the fuel each second. Multiply by the seconds of cruise.']],
      hints: ['Fuel = TSFC × thrust × engines × seconds.', 'That gives grams. 1 tonne is 1,000,000 g.'], sense: `That is ${sig(kgs, 3)} kg every second from ${n === 2 ? 'both' : 'all four'} engines.` };
  }
};

/* ---------- c4.link ---------- */
S['c4.link'] = {
  title: 'TSFC, flight speed and overall efficiency', unit: 'c4',
  gen(r, o) {
    const v = pv('c4.link', ['tsfc:long', 'chain:biz', 'need:long', 'tsfc:sst', 'chain:old', 'need:single', 'tsfc:single', 'chain:long', 'tsfc:biz', 'need:biz', 'tsfc:old', 'chain:single'], o), [m, key] = v.split(':'), e = draw(r, key), cr = `${who(e)} flies at ${sig(e.V)} m/s`, fuel = `Its fuel gives ${sig(e.H)} MJ/kg`, ug = 'm/s divided by MJ/kg comes out in g/(kN·s).';
    if (m === 'tsfc') { const n = p3(e.V / (e.C * e.H)), ans = e.V / (n * e.H), dbl = key === 'sst';
      return { m: 'tsfc', ctx: `${cr} and makes ${sig(e.F)} kN of net thrust. It turns ${sig(100 * n)} % of the fuel’s heat into useful power of the push: its overall efficiency. ${fuel}. What is its TSFC, in ${TU}?`,
        givens: [['flight speed V₀', e.V, 'm/s'], ['overall efficiency η', 100 * n, '%'], ['heat in the fuel H', e.H, 'MJ/kg'], ['net thrust F', e.F, 'kN']].map(g => [g[0], p4(g[1]), g[2]]),
        steps: [{ label: 'Useful heat from each kilogram, η × H', show: `${sig(n)} × ${sig(e.H)} MJ/kg`, v: n * e.H, unit: 'MJ/kg', traps: [[100 * n * e.H, 'Use the efficiency as a fraction: divide the percentage by 100.']] }, { label: 'TSFC = V₀ ÷ (η × H)', show: `${sig(e.V)} m/s ÷ ${sig(n * e.H)} MJ/kg`, v: ans, unit: TU, via: c => [e.V / c(n * e.H)], traps: [[n * e.H / e.V, 'Inverted: the flight speed goes on top.']] }],
        ask: 'TSFC', ans, unit: TU, tol: rel(ans, 0.006), via: c => [e.V / c(n * e.H), c(e.V / n) / e.H, c(e.V / e.H) / n],
        traps: [[ans / 100, 'Use the efficiency as a fraction: divide the percentage by 100.'], [n * e.H / e.V, 'Inverted: the flight speed goes on top.'], [e.V / e.H, 'That is a perfect engine. Divide by the overall efficiency too.'], [e.V * n / e.H, 'A better engine burns less: divide by the efficiency, do not multiply.'], [e.V / n, 'Divide by the heat in each kilogram as well.'], [ans * e.F, 'That is the fuel each second, in grams. TSFC is for one kilonewton.']],
        hints: ['TSFC = V₀ ÷ (η × H), with η as a fraction.', `${ug} The thrust is not needed.`],
        ...(dbl ? { judge: { q: 'Another engine has the same overall efficiency and the same fuel, but flies at half this speed. What is its TSFC?', choices: ['The same', 'Half of this one', 'Twice this one'], ans: 1, hint: 'TSFC = V₀ ÷ (η × H). Only V₀ changes.' } } : {}),
        sense: `At this speed even a perfect engine would need ${sig(e.V / e.H, 3)} ${TU}.${dbl ? ' The TSFC is high because the aircraft is fast, not because the engine is poor: its overall efficiency is higher than a slower airliner’s.' : ''}` }; }
    if (m === 'chain') { const x = e.Fs0, q = x / e.V, p = 2 / (2 + q), n = e.th * p, ans = e.V / (n * e.H);
      return { m: 'chain', ctx: `${cr} with a specific thrust of ${sig(x)} m/s. Its thermal efficiency is ${sig(100 * e.th)} %. ${fuel}. Treat its exhaust as one jet at the outside pressure. What is its TSFC, in ${TU}?`,
        givens: [['flight speed V₀', e.V, 'm/s'], ['specific thrust Fs', x, 'm/s'], ['thermal efficiency', p4(100 * e.th), '%'], ['heat in the fuel H', e.H, 'MJ/kg']],
        steps: [{ label: 'Ratio Fs ÷ V₀', show: `${sig(x)} ÷ ${sig(e.V)}`, v: q, unit: '', traps: [[1 / q, 'Inverted: specific thrust goes on top.']] }, { label: 'Propulsive efficiency, 2 ÷ (2 + ratio)', show: `2 ÷ ${sig(2 + q)}`, v: p, unit: '', via: c => [2 / (2 + c(q)), 2 / c(2 + c(q))], traps: [[1 / (1 + q), 'Both twos stay: 2 ÷ (2 + ratio).'], [2 / (1 + q), 'It is 2 + ratio below the line.']] },
          { label: 'Overall = thermal × propulsive', show: `${sig(e.th)} × ${sig(p)}`, v: n, unit: '', via: c => [e.th * c(p)], traps: [[e.th + p, 'Multiply the two, do not add them.']] }, { label: 'TSFC = V₀ ÷ (overall × H)', show: `${sig(e.V)} ÷ (${sig(n)} × ${sig(e.H)})`, v: ans, unit: TU, via: c => [e.V / (c(n) * e.H), e.V / c(c(n) * e.H)] }],
        ask: 'TSFC', ans, unit: TU, tol: rel(ans, 0.007), via: c => { const a = c(q), b = c(2 / c(2 + a)), w = c(e.th * b); return [e.V / (w * e.H), e.V / c(w * e.H), c(e.V + x / 2) / c(e.th * e.H)]; },
        traps: [[e.V / (e.th * e.H), 'That leaves out the propulsive efficiency: some of the moving air’s energy is left behind as wind.'], [e.V / (p * e.H), 'That leaves out the thermal efficiency: multiply the two.'], [e.V / (e.th * e.H * (2 / (2 + 1 / q))), 'The ratio is inverted: specific thrust ÷ flight speed.'], [e.V / (e.th * e.H / (1 + q)), 'Both twos stay: 2 ÷ (2 + ratio).'], [ans / 100, 'Use the efficiencies as fractions.'], [n * e.H / e.V, 'Inverted: the flight speed goes on top.']],
        hints: ['Three links: propulsive efficiency = 2 ÷ (2 + Fs/V₀), then overall = thermal × propulsive, then TSFC = V₀ ÷ (overall × H).', `${ug}`], sense: `The propulsive efficiency is ${sig(100 * p, 3)} %. ${key === 'old' ? 'So much of the moving air’s energy is left behind: this is why turbofans took over.' : 'Lower specific thrust would raise it, with a bigger fan.'}` }; }
    const Cm = p4(e.C * span(r, 0.95, 0.99, 0.005)), n = e.V / (Cm * e.H), ans = 100 * n / e.th;
    return { m: 'need', ctx: `${cr}. An airline wants its TSFC to be ${sig(Cm)} ${TU}. Its thermal efficiency is ${sig(100 * e.th)} %, and ${fuel.replace('Its', 'its')}. What propulsive efficiency gives that TSFC, in percent?`,
      givens: [['flight speed V₀', e.V, 'm/s'], ['TSFC wanted', Cm, TU], ['thermal efficiency', p4(100 * e.th), '%'], ['heat in the fuel H', e.H, 'MJ/kg']],
      steps: [{ label: 'Overall efficiency, V₀ ÷ (TSFC × H)', show: `${sig(e.V)} ÷ (${sig(Cm)} × ${sig(e.H)})`, v: n, unit: '', via: c => [e.V / c(Cm * e.H)], traps: [[1 / n, 'Inverted: an efficiency is less than 1.']] }, { label: 'Propulsive = overall ÷ thermal', show: `${sig(n)} ÷ ${sig(e.th)} × 100`, v: ans, unit: '%', via: c => [100 * c(n) / e.th, 100 * c(c(n) / e.th)], traps: [[100 * n * e.th, 'Divide by the thermal efficiency, do not multiply.']] }],
      ask: 'Propulsive efficiency needed', ans, unit: '%', tol: rel(ans, 0.006), via: c => [100 * c(n) / e.th, 100 * c(c(n) / e.th), 100 * c(e.V / c(Cm * e.H)) / e.th, 100 * e.V / c(e.th * c(Cm * e.H))],
      traps: [[100 * n, 'That is the overall efficiency. Divide it by the thermal efficiency.'], [100 * n * e.th, 'Divide by the thermal efficiency, do not multiply.'], [ans / 100, 'That is the fraction. Multiply by 100 for a percentage.'], [100 * e.th / n, 'Inverted: overall ÷ thermal.'], [100 * (n - e.th), 'Overall is thermal × propulsive: divide, do not subtract.'], [100 - ans, 'That is the share left behind as wind.']],
      hints: ['First the overall efficiency the TSFC needs: V₀ ÷ (TSFC × H).', 'Overall = thermal × propulsive, so divide by the thermal efficiency.'], sense: 'The design task uses this step: from this efficiency you can find the specific thrust.' };
  }
};

/* ---------- c4.derive: rearrange and derive ---------- */
const WAY = {
  sub: { method: 'Method: the formula has a quantity that your answer must not have. Replace it with its own formula, then simplify.', methodMiss: 'Check it line by line on the scratch pad. Write the first formula, put the second one into it, then simplify.' },
  eff: { method: 'Method: start from the formula with the efficiency in it. Do the same thing to both sides until the quantity asked for stands alone.', methodMiss: 'Check it line by line on the scratch pad. Write the formula with the efficiency in it, then do one thing to both sides at a time.' }
};
S['c4.derive'] = {
  title: 'Rearrange and derive (formulas)', unit: 'c4', kind: 'formula', formulaHint: src => /η|\beta\b/i.test(src) ? 'Type n for η.' : null,
  /* the unit page's stage shows the figure of the quantities the formula is about, symbols only (the same four as in the number problems), in the
     order of `items`: never the opening picture with its question about 1 % less fuel */
  stage: P => { const F = window.C4P && window.C4P.sym, i = +String(P.variant).split(':').pop(); return F ? F[['tsfc', 'specific', 'link', 'trip', 'specific', 'specific', 'trip', 'specific', 'link', 'specific', 'link', 'specific'][i]] || '' : ''; },
  gen(r, o) {
    const n = [0.25, 0.45], p = [0.55, 0.95], k = [0.35, 0.55], V0 = [100, 600], H = [40, 50], Fs = [80, 700], F = [5, 300], TSFC = [8, 35], mf = [1, 9], m = [20, 900], key = t => ` <br>${t}`;
    /* m is the method: solve (one plain rearrangement), sub (put one definition into another), eff (from the efficiencies). The names are
       the lesson's own, and each question ends with a key of its letters. The runtime opens a formula skill with { first: false } and no
       solo or proof: that first pair is always two plain rearrangements. */
    const KT = 'F: net thrust', KM = 'm: air flow', KF = 'mf: fuel flow', KH = 'H: heat in 1 kg of fuel', KV = 'V₀: flight speed', KN = 'n: overall efficiency η';
    /* the last formula asks to simplify, and its value alone cannot show that: V₀ three times or more on the side after the last "=" is p put in
       but not cancelled. Every finished form has V₀ once or twice. A few unfinished ones have it twice too, and pass: better than a finished one refused */
    const uncancelled = t => (String(t).split('=').pop().match(/v\s*_?\s*[0₀]/gi) || []).length >= 3;
    const items = [
      { m: 'solve', ctx: `TSFC is the fuel burned each second, divided by the net thrust: TSFC = mf/F. Write the net thrust F.${key(`${KF}. ${KT}.`)}`, ask: 'F =', expr: 'mf/TSFC', vars: { mf, TSFC },
        traps: [['TSFC/mf', 'Inverted: more fuel flow at the same TSFC means more thrust, so mf goes on top.'], ['mf*TSFC', 'Multiply both sides by F, then divide by TSFC.']], hints: ['Multiply both sides by F first: TSFC × F = mf.'],
        work: ['TSFC = mf/F', 'Multiply by F: TSFC × F = mf', 'Divide by TSFC: F = mf/TSFC'], show: 'F = mf/TSFC' },
      { m: 'solve', ctx: `Specific thrust is the net thrust divided by the air flow: Fs = F/m. Write the air flow m an engine needs.${key(`Fs: specific thrust. ${KT}. ${KM}.`)}`, ask: 'm =', expr: 'F/Fs', vars: { F, Fs },
        traps: [['Fs/F', 'Inverted: more thrust needs more air, so F goes on top.'], ['F*Fs', 'Multiply both sides by m, then divide by Fs.']], hints: ['Multiply both sides by m: Fs × m = F.'],
        work: ['Fs = F/m', 'Multiply by m: Fs × m = F', 'Divide by Fs: m = F/Fs'], show: 'm = F/Fs: a low specific thrust needs a lot of air.' },
      { m: 'solve', ctx: `TSFC follows from the flight speed: TSFC = V₀/(n × H). Write the overall efficiency n.${key(`${KN}. ${KV}. ${KH}.`)}`, ask: 'n =', expr: 'V0/(TSFC*H)', vars: { V0, TSFC, H },
        traps: [['TSFC*H/V0', 'Inverted: that is more than 1.'], ['V0/TSFC*H', 'Brackets: TSFC and H both go below the line.'], ['V0*TSFC/H', 'A lower TSFC means a better engine: TSFC goes below the line.']], hints: ['Multiply both sides by n, then divide by TSFC.'],
        work: ['TSFC = V₀/(n × H)', 'Multiply by n: TSFC × n = V₀/H', 'Divide by TSFC: n = V₀/(TSFC × H)'], show: 'n = V₀/(TSFC × H)' },
      { m: 'solve', ctx: `The fuel for a flight with two engines is M = 2 × TSFC × F × t. Write the TSFC that a fuel limit M allows.${key(`${KT} of one engine. t: time.`)}`, ask: 'TSFC =', expr: 'M/(2*F*t)', vars: { M: [10, 90], F, t: [3, 14] },
        traps: [['2*F*t/M', 'Inverted: a bigger fuel limit allows a higher TSFC, so M goes on top.'], ['2*M/(F*t)', 'Two engines burn more: the 2 goes below the line too.'], ['M/2*F*t', 'Brackets: 2, F and t all go below the line.'], ['M/(F*t)', 'Divide by the number of engines too.']], hints: ['Divide both sides by everything that multiplies TSFC.'],
        work: ['M = 2 × TSFC × F × t', 'Divide by 2 × F × t', 'TSFC = M/(2 × F × t)'], show: 'TSFC = M/(2 × F × t): you use this in the design task.' },
      { m: 'sub', ctx: `How much fuel does an engine burn for each kilogram of air? Fuel flow is TSFC × F, and F = Fs × m. Write fuel flow ÷ air flow.${key(`Fs: specific thrust. ${KT}. ${KM}.`)}`, ask: 'Fuel ÷ air =', expr: 'TSFC*Fs', vars: { TSFC, Fs },
        traps: [['TSFC/Fs', 'Put F = Fs × m in: fuel flow = TSFC × Fs × m.'], ['Fs/TSFC', 'Fuel flow is TSFC × F: TSFC multiplies.'], ['TSFC', 'That is fuel for each unit of thrust. Multiply by the thrust each kilogram gives.']], hints: ['Fuel flow = TSFC × Fs × m. Now divide by m.'],
        work: ['Fuel flow = TSFC × F', 'F = Fs × m, so fuel flow = TSFC × Fs × m', 'Divide by m: TSFC × Fs'], show: 'TSFC × Fs: books call this the fuel–air ratio f, here counted on all the engine’s air. Rearranged, it is SFC = f/Fs.' },
      { m: 'sub', ctx: `Write the fuel flow of an engine from its TSFC, its specific thrust Fs and its air flow m.${key(`Fs is net thrust ÷ air flow. TSFC is fuel flow ÷ net thrust.`)}`, ask: 'Fuel flow =', expr: 'TSFC*Fs*m', vars: { TSFC, Fs, m },
        traps: [['TSFC*Fs/m', 'Net thrust is Fs × m: the air flow multiplies.'], ['Fs*m', 'That is the net thrust. Multiply it by TSFC.'], ['TSFC*m', 'That leaves out the thrust each kilogram gives: multiply by Fs.'], ['Fs*m/TSFC', 'TSFC is fuel for each unit of thrust: multiply by it.']], hints: ['First the net thrust: Fs × m. Then the fuel for it.'],
        work: ['Net thrust F = Fs × m', 'Fuel flow = TSFC × F', '= TSFC × Fs × m'], show: 'TSFC × Fs × m' },
      { m: 'sub', ctx: `A flight covers the distance d at the speed V₀, so it takes the time d/V₀. With two engines its fuel is 2 × TSFC × F × time, and TSFC is V₀/(n × H). Put both in and simplify: write the fuel.${key(`${KT} of one engine. ${KN}. ${KH}.`)}`, ask: 'Fuel =', expr: '2*F*d/(n*H)', vars: { F, d: [500, 9000], n, H },
        traps: [['2*F*d*n/H', 'A better engine burns less: n goes below the line.'], ['F*d/(n*H)', 'Count both engines: multiply by 2.'], ['2*F*d/H', 'Divide by the overall efficiency too.'], ['2*F*d/n*H', 'Brackets: divide by both n and H.']], hints: ['Fuel = 2 × V₀/(n × H) × F × d/V₀.', 'V₀ is above and below the line: cancel it.'],
        work: ['Fuel = 2 × V₀/(n × H) × F × d/V₀', 'V₀ cancels', '= 2 × F × d/(n × H)'], show: '2 × F × d/(n × H): force × distance is work. For the same thrust and distance, only the overall efficiency counts.' },
      { m: 'sub', ctx: `Specific thrust is Fs = F/m and TSFC = mf/F. Write the TSFC using only mf, Fs and m.${key(`${KF}. ${KM}. ${KT}.`)}`, ask: 'TSFC =', expr: 'mf/(Fs*m)', vars: { mf, Fs, m },
        traps: [['mf*Fs/m', 'Net thrust is Fs × m, and it goes below the line.'], ['mf/Fs*m', 'Brackets: Fs and m both go below the line.'], ['Fs*m/mf', 'Inverted: put the fuel on top.'], ['mf/Fs', 'That leaves out the air flow: F = Fs × m.']], hints: ['Net thrust F = Fs × m.'],
        work: ['Fs = F/m, so F = Fs × m', 'TSFC = mf/F', 'TSFC = mf/(Fs × m)'], show: 'TSFC = mf/(Fs × m)' },
      { m: 'eff', ctx: `Fuel brings the power mf × H, and the push has the power F × V₀. The overall efficiency n is the second divided by the first. Write the fuel flow mf.${key(`${KT}. ${KV}. ${KH}.`)}`, ask: 'mf =', expr: 'F*V0/(n*H)', vars: { F, V0, n, H },
        traps: [['n*F*V0/H', 'A better engine burns less: n goes below the line.'], ['F*V0/H', 'That is a perfect engine. Divide by n too.'], ['F*V0/n*H', 'Brackets: divide by both n and H.'], ['n*H/(F*V0)', 'Inverted: more thrust needs more fuel.'], ['F*V0/n', 'That is the power in the fuel. Divide it by H to get kilograms.']], hints: ['n × mf × H = F × V₀.'],
        work: ['n = F × V₀ ÷ (mf × H)', 'Multiply by mf × H: n × mf × H = F × V₀', 'mf = F × V₀/(n × H)'], show: 'mf = F × V₀/(n × H)' },
      { m: 'eff', ctx: `For one jet, the propulsive efficiency is p = 2/(2 + Fs/V₀). Write the specific thrust Fs using p and V₀.${key(KV + '.')}`, ask: 'Fs =', expr: 'V0*(2/p - 2)', vars: { V0, p },
        traps: [['V0*(2/p + 2)', 'Move the 2 across: Fs/V₀ = 2/p − 2.'], ['2/p - 2', 'That is Fs/V₀. Multiply it by V₀.'], ['(2/p - 2)/V0', 'Multiply by V₀, do not divide.'], ['V0*(1/p - 1)', 'Keep both twos: Fs/V₀ = 2/p − 2.'], ['V0*2/p - 2', 'Brackets: multiply the whole of 2/p − 2 by V₀.']], hints: ['Take 1 ÷ each side first: 1/p = (2 + Fs/V₀)/2.', 'Then 2/p = 2 + Fs/V₀. Take away 2, and multiply by V₀.'],
        work: ['p = 2/(2 + Fs/V₀)', 'So 2 + Fs/V₀ = 2/p, and Fs/V₀ = 2/p − 2', 'Fs = V₀(2/p − 2)'], show: 'Fs = V₀(2/p − 2): you use this in the design task.' },
      { m: 'eff', ctx: `TSFC is V₀ divided by k × p × H. A fuel limit sets the TSFC. Write the propulsive efficiency p the engine needs.${key(`k: thermal efficiency. ${KV}. ${KH}.`)}`, ask: 'p =', expr: 'V0/(TSFC*k*H)', vars: { V0, TSFC, k, H },
        traps: [['V0*k/(TSFC*H)', 'A better thermal efficiency needs less from the fan: k goes below the line.'], ['TSFC*k*H/V0', 'Inverted: that is more than 1.'], ['V0/(TSFC*H)', 'That is the overall efficiency. Divide it by k.'], ['V0/TSFC*k*H', 'Brackets: TSFC, k and H all go below the line.']], hints: ['TSFC × k × p × H = V₀.'],
        work: ['TSFC = V₀/(k × p × H)', 'Multiply by p: TSFC × p = V₀/(k × H)', 'Divide by TSFC: p = V₀/(TSFC × k × H)'], show: 'p = V₀/(TSFC × k × H)' },
      { m: 'eff', ctx: `TSFC is V₀/(k × p × H). For one jet the propulsive efficiency is p = 2V₀/(2V₀ + Fs). Put p in and simplify: write the TSFC with V₀, Fs, k and H.${key(`k: thermal efficiency. Fs: specific thrust. ${KV}. ${KH}.`)}`, ask: 'TSFC =', expr: '(V0 + Fs/2)/(k*H)', vars: { V0, Fs, k, H }, unfinished: uncancelled,
        traps: [['V0/(k*H)', 'That leaves out p: some of the moving air’s energy is left behind as wind.'], ['(V0 + Fs)/(k*H)', 'Half of Fs: (2V₀ + Fs)/2 is V₀ + Fs/2.'], ['(2*V0 + Fs)/(k*H)', 'The 2 of 2V₀ stays below the line: divide by 2.'], ['V0*(2*V0 + Fs)/(k*H)', 'V₀ cancels, and a 2 stays below the line.'], ['(V0 + Fs/2)*k/H', 'A better thermal efficiency needs less fuel: k goes below the line.']], hints: ['Dividing by a fraction is multiplying by its inverse. So first write 1/p: swap the top and the bottom of p.', 'TSFC = V₀/(k × H) × (2V₀ + Fs)/(2V₀). V₀ is above and below the line: cancel it.'],
        work: ['TSFC = V₀/(k × H) × 1/p, and 1/p = (2V₀ + Fs)/(2V₀)', 'V₀ cancels: TSFC = (2V₀ + Fs)/(2 × k × H)', 'TSFC = (V₀ + Fs/2)/(k × H)'], show: 'TSFC = (V₀ + Fs/2)/(k × H): this is the straight line of the trade.' }
    ];
    /* the skill's own line for a method the runtime's general lines do not fit. The last efficiency formula is a substitution too */
    items.forEach((it, i) => Object.assign(it, i === 11 ? WAY.sub : WAY[it.m]));
    /* the order: plain rearrangements for the first two problems (Your turn, then guided), then one short substitution or efficiency
       formula at a time; the two hard ones (HARD) wait until the learner has met a problem of both those types. Every type can still
       come up at any time, so the runtime's count of types does not change. A page with no record yet (a test) draws from all */
    const z = window.JetPractice && window.JetPractice.skill ? window.JetPractice.skill('c4.derive') : null, seen = (z && z.seen) || [], met = t => seen.includes('m:' + t), HARD = [9, 11];
    if (asked('c4.derive', items) >= 0) return pv('c4.derive', items, o);
    if (o && o.first === false && !o.solo && (!o.proof || (z && z.stage === 1 && !met('sub') && !met('eff')))) { let i = Math.floor(Math.random() * 3); if (o.proof && z.w0 === 'c4.derive:' + i) i = (i + 1) % 3; K.LASTV = 'c4.derive:' + i; K.LASTN = items.length; return items[i]; }
    let it = pv('c4.derive', items, o); if (z && z.stage && !z.mastered && !(met('sub') && met('eff'))) for (let k = 0; k < 40 && HARD.includes(items.indexOf(it)); k++) it = pv('c4.derive', items, o);
    return it;
  }
};

/* ---------- exam depth (optional; it does not count for mastery): c4.exam and c4.range ---------- */
/* An engine with one converging nozzle that is choked at cruise: the jet leaves at the speed of sound of the gas, its pressure still above
   the outside's. The draw goes from the gas in the jet pipe (total temperature Tj, pressure np times the outside's) to a jet speed, a jet
   pressure and an area that belong together, and the fuel follows from the energy the gas is given at a plausible thermal efficiency.
   The printed values are rounded once, and every answer is worked out from the printed values. */
const EX = {
  old: { name: 'A 1950s airliner’s turbojet', V: [232, 242], W: [32, 44], Tj: [800, 890], np: [3.6, 4.4], th: [0.43, 0.45], D: [75, 95], h: [3, 7] },
  biz: { name: 'An early business jet’s turbojet', V: [215, 235], W: [6.5, 10], Tj: [820, 920], np: [3.2, 3.9], th: [0.35, 0.38], D: [6.5, 9], h: [1.5, 3.5] },
  mix: { name: 'A 1960s airliner’s turbofan with one mixed jet', V: [230, 240], W: [55, 70], Tj: [560, 640], np: [2.9, 3.4], th: [0.4, 0.43], D: [42, 62], h: [1.5, 4] }
};
const GH = 1.333, RG = 287, PC = ((GH + 1) / 2) ** (GH / (GH - 1));   // the hot gas, and the pressure ratio at which its nozzle chokes
S['c4.exam'] = {
  title: 'Exam question: jet to trip fuel', unit: 'c4', depth: true,
  gen(r, o) {
    const key = pv('c4.exam', ['old', 'mix', 'biz'], o), d = EX[key], V = span(r, ...d.V, 1), W = p3(span(r, ...d.W, 0.1)), Tj = span(r, ...d.Tj, 1), np = span(r, ...d.np, 0.01), th = span(r, ...d.th, 0.001), p0 = p3(span(r, 22.6, 26.4, 0.1)), h = span(r, ...d.h, 0.5), D = p3(span(r, ...d.D, 0.1));
    const Ts = Tj * 2 / (GH + 1), Vj = Math.round(Math.sqrt(GH * RG * Ts)), pj = p3(np * p0 / PC), A = p3(1.013 * W * RG * Ts / (pj * 1000 * Vj));
    const est = 1.013 * Vj - V + 1000 * (pj - p0) * A / W, wf = p3(W * (((V + est) ** 2 - V * V) / 2) / (th * 43e6));   // the fuel gives the gas the energy of a jet that expands fully
    const f = wf / W, mom = (1 + f) * Vj - V, pr = 1000 * (pj - p0) * A / W, fs = mom + pr, c = 1e6 * f / fs, t = c * D * h * 3600 / 1e6;
    const NOP = 'The pressure term is missing, or its pressures are in kPa. Use pascals: (pj − p₀) × A is a force in newtons. Then divide by the air flow.', NOF = 'That leaves out the fuel’s mass: 1 + f kilograms leave for each kilogram of air.';
    /* the taught routes: for one kg/s of air, or the whole engine in newtons first; then the TSFC, then the fuel */
    const fsBy = k => { const press = [k(1000 * k(pj - p0) * A)]; return press.flatMap(q => [k(k(k(1 + k(f)) * Vj) - V + k(q / W)), k(k(k(k(W + wf) * Vj) - k(W * V) + q) / W)]); }, cBy = k => fsBy(k).map(x => 1e6 * k(f) / x), tBy = k => cBy(k).flatMap(x => [k(x) * D * h * 3600 / 1e6, k(k(x) * D / 1000) * h * 3.6]);
    const fsOf = { p: mom, f: Vj - V + pr }, last = x => 1e6 * f / x;
    return { m: 'exam', multi: true,
      ctx: `Exam style. ${d.name} flies at ${sig(V)} m/s. Each second it takes in ${sig(W)} kg of air and burns ${sig(wf)} kg of fuel. The convergent nozzle is choked: the jet leaves at ${sig(Vj)} m/s, through an area of ${sig(A)} m². The jet’s pressure there is ${sig(pj)} kPa and the outside pressure is ${sig(p0)} kPa. Count the fuel’s mass and the pressure term. The aircraft needs ${sig(D)} kN of net thrust in all, for ${sig(h)} hours. Find the fuel–air ratio, the specific thrust, the TSFC and the fuel for the cruise.`,
      givens: [['flight speed V₀', V, 'm/s'], ['air flow ṁ', W, 'kg/s'], ['fuel flow', wf, 'kg/s'], ['jet speed Vj', Vj, 'm/s'], ['nozzle area A', A, 'm²'], ['jet pressure pj', pj, 'kPa'], ['outside pressure p₀', p0, 'kPa'], ['net thrust, all engines', D, 'kN'], ['time', h, 'h']],
      steps: [
        { label: 'Fuel–air ratio f', key: true, show: `${sig(wf)} ÷ ${sig(W)}`, v: f, unit: '', tol: rel(f, 0.006), traps: [[W / wf, 'Inverted: fuel ÷ air.'], [100 * f, 'That is in percent. Give the ratio itself.']] },
        { label: 'Specific thrust Fs', key: true, show: `(1 + ${sig(f)}) × ${sig(Vj)} − ${sig(V)} + ${sig(1000 * (pj - p0))} Pa × ${sig(A)} m² ÷ ${sig(W)} kg/s`, v: fs, unit: FU, tol: rel(fs, 0.006), via: fsBy,
          traps: [[fsOf.p, NOP], [fsOf.f, NOF], [mom + pr * W, 'Divide the pressure term by the air flow too: this is thrust for each kg/s.'], [fs * W, 'That is the whole net thrust in newtons. Divide by the air flow.'], [fs * W / 1000, 'That is the whole net thrust in kN. Divide it, in newtons, by the air flow.'], [mom - pr, 'The jet’s pressure is higher than the outside’s: the term pushes forward, so add it.'], [mom + 1000 * pj * A / W, 'Use the difference pj − p₀: the outside pressure pushes back.'], [fs + V, 'Take away the flight speed: the air already came in with it.']] },
        { label: 'TSFC = f ÷ Fs', key: true, show: `${sig(f)} ÷ ${sig(fs)} × 1,000,000`, v: c, unit: TU, tol: rel(c, 0.006), via: cBy,
          traps: [[last(fsOf.p), NOP], [c / 1000, 'That is in kg/(kN·s). For grams, × 1,000.'], [1000 * c, 'f ÷ Fs is in kg/(N·s). For g/(kN·s), multiply by 1,000,000.'], [1e6 * wf / fs, 'Use the fuel–air ratio f, not the fuel flow: Fs is for one kg/s of air.']] },
        { label: 'Fuel for the cruise', key: true, show: `${sig(c)} × ${sig(D)} kN × ${sig(h)} × 3,600 s ÷ 1,000,000`, v: t, unit: 't', via: tBy,
          traps: [] }],
      ask: 'Fuel for the cruise', ans: t, unit: 't', tol: rel(t, 0.006), via: tBy,
      traps: [[wf * h * 3.6, 'That is the fuel of one engine. Use the TSFC and the thrust of all of them.'], [t * 1000, 'That is in kilograms. The question asks for tonnes: ÷ 1,000.'], [t / 60, 'An hour has 3,600 seconds, not 60.'], [t / 3600, 'TSFC counts seconds: turn hours into seconds, × 3,600.'], [last(fsOf.p) * D * h * 3.6 / 1000, NOP]],
      hints: ['f = fuel flow ÷ air flow. Then Fs = (1 + f) × Vj − V₀ + (pj − p₀) × A ÷ ṁ, with the pressures in pascals.', 'TSFC = f ÷ Fs, in kg/(N·s): × 1,000,000 gives g/(kN·s). Fuel = TSFC × thrust × seconds.'],
      sense: `The pressure term gives ${sig(100 * pr / fs, 2)} % of the thrust, and the fuel’s mass ${sig(100 * f * Vj / fs, 2)} %. ${key === 'mix' ? 'Some bypass air is mixed into the jet, so its TSFC is lower than a turbojet’s.' : 'A modern turbofan at cruise reads about 14 to 19: that is one reason why airlines left turbojets.'}` };
  }
};
/* the Breguet range: thrust = weight ÷ (L/D) at every moment, constant V₀, TSFC and L/D. K_ = V₀ ÷ (g × TSFC), in km, TSFC in kg/(N·s) */
const BR = {
  twin: { name: 'A long-haul twin-jet', V: [240, 252], C: [14.4, 16], LD: [17.5, 20], m: [200, 300], x: [0.24, 0.38] },
  short: { name: 'A short-haul airliner', V: [226, 236], C: [15.8, 17.6], LD: [16, 18], m: [62, 78], x: [0.1, 0.2] },
  jet: { name: 'A business jet', V: [225, 240], C: [18, 21], LD: [14, 16.5], m: [16, 40], x: [0.18, 0.34] },
  four: { name: 'A 1960s airliner with four turbojets', V: [236, 246], C: [24, 27], LD: [16.5, 18], m: [128, 145], x: [0.24, 0.34] }
};
S['c4.range'] = {
  title: 'The Breguet range equation', unit: 'c4', depth: true,
  gen(r, o) {
    const [m, key] = pv('c4.range', ['range:twin', 'fuel:short', 'range:jet', 'fuel:twin', 'range:four', 'fuel:jet', 'range:short', 'fuel:four'], o).split(':'), d = BR[key], G = 9.81;
    const V = span(r, ...d.V, 1), C = p3(span(r, ...d.C, 0.1)), LD = p3(span(r, ...d.LD, 0.1)), m1 = p3(span(r, ...d.m, d.m[1] < 100 ? 0.1 : 1)), x = span(r, ...d.x, 0.005), K_ = 1000 * V / (G * C);
    const s1 = { label: 'V₀ ÷ (g × TSFC), in km', show: `${sig(V)} ÷ (9.81 × ${sig(C)} ÷ 1,000,000) ÷ 1,000`, v: K_, unit: 'km', traps: [[1000 * V / C, 'Divide by g = 9.81 as well: the equation uses weight.'], [K_ * 1000, 'That is in metres. Divide by 1,000 for km.'], [K_ / 1000, 'TSFC must be in kg/(N·s): divide g/(kN·s) by 1,000,000.']] };
    const head = `${d.name} cruises at ${sig(V)} m/s with a TSFC of ${sig(C)} ${TU} and a lift-to-drag ratio of ${sig(LD)}.`, use = 'Use the Breguet range equation: range = V₀ ÷ (g × TSFC) × (L/D) × ln(m₁ ÷ m₂), with g = 9.81 m/s².';
    if (m === 'range') { const m2 = p3(m1 * (1 - x)), L = Math.log(m1 / m2), ans = K_ * LD * L;
      return { m: 'range', ctx: `Exam style. ${head} It starts the cruise at a mass of ${sig(m1)} t and ends it at ${sig(m2)} t. ${use} How far does it fly, in km?`,
        givens: [['flight speed V₀', V, 'm/s'], ['TSFC', C, TU], ['lift ÷ drag, L/D', LD, ''], ['mass at the start m₁', m1, 't'], ['mass at the end m₂', m2, 't']],
        steps: [s1, { label: 'ln(m₁ ÷ m₂)', show: `ln(${sig(m1)} ÷ ${sig(m2)})`, v: L, unit: '', tol: rel(L, 0.006), via: k => [Math.log(k(m1 / m2))], traps: [[Math.log10(m1 / m2), 'That is log with base 10. Use the natural logarithm, ln.'], [m1 / m2, 'That is the ratio. Now take its natural logarithm.']] },
          { label: 'Range', show: `${sig(K_)} km × ${sig(LD)} × ${sig(L)}`, v: ans, unit: 'km', via: k => [k(K_) * LD * k(L)] }],
        ask: 'Range', ans, unit: 'km', tol: rel(ans, 0.008), via: k => [k(K_) * LD * k(L), k(k(K_) * LD) * k(L), k(K_) * LD * k(Math.log(k(m1 / m2))), k(k(K_) * LD) * k(Math.log(k(m1 / m2)))],
        traps: [[K_ * LD * Math.log10(m1 / m2), 'That uses log with base 10. Use the natural logarithm, ln.'], [ans * G, 'Divide by g = 9.81: the equation uses weight, not mass.'], [ans * 1000, 'That is in metres. The question asks for km.'], [K_ * L, 'Multiply by the lift-to-drag ratio too.'], [K_ * LD * (m1 - m2) / m1, 'That keeps the thrust constant. The aircraft gets lighter, so the equation uses ln(m₁ ÷ m₂).'], [ans / 1000, 'TSFC must be in kg/(N·s): divide g/(kN·s) by 1,000,000.']],
        hints: ['TSFC in kg/(N·s) is the g/(kN·s) number ÷ 1,000,000.', 'V₀ ÷ (g × TSFC) comes out in metres. Then × L/D and × ln(m₁ ÷ m₂).'],
        sense: `With constant thrust the answer would be ${sig(100 * (1 - (m1 - m2) / m1 / L), 2)} % shorter: the aircraft needs less thrust as it gets lighter.` }; }
    const R_ = p3(K_ * LD * -Math.log(1 - x)), q = R_ / (K_ * LD), ans = m1 * (1 - Math.exp(-q));
    return { m: 'fuel', ctx: `Exam style. ${head} It starts the cruise at a mass of ${sig(m1)} t and must fly ${sig(R_)} km. ${use} How many tonnes of fuel does it burn?`,
      givens: [['flight speed V₀', V, 'm/s'], ['TSFC', C, TU], ['lift ÷ drag, L/D', LD, ''], ['mass at the start m₁', m1, 't'], ['range', R_, 'km']],
      steps: [s1, { label: 'ln(m₁ ÷ m₂) = range ÷ (that × L/D)', show: `${sig(R_)} ÷ (${sig(K_)} × ${sig(LD)})`, v: q, unit: '', tol: rel(q, 0.006), via: k => [R_ / k(k(K_) * LD), R_ / (k(K_) * LD)], traps: [[1 / q, 'Inverted: the range goes on top.'], [q * LD, 'Divide by the lift-to-drag ratio too.']] },
        { label: 'Fuel = m₁ − m₂', show: `${sig(m1)} − ${sig(m1)} ÷ e^${sig(q)}`, v: ans, unit: 't', via: k => [m1 - k(m1 / k(Math.exp(k(q)))), m1 * (1 - k(Math.exp(-k(q))))] }],
      ask: 'Fuel for the cruise', ans, unit: 't', tol: rel(ans, 0.01), via: k => { const a = [k(R_ / (k(K_) * LD)), k(R_ / k(k(K_) * LD))]; return a.flatMap(y => [m1 - k(m1 / k(Math.exp(y))), m1 * (1 - k(Math.exp(-y)))]); },
      traps: [[m1 - ans, 'That is the mass at the end, m₂. The fuel is m₁ − m₂.'], [m1 * q, 'That keeps the thrust constant. The aircraft gets lighter: m₂ = m₁ ÷ e^(…).'], [m1 * (1 - 10 ** -q), 'That uses 10^(…) to undo ln. Use e^(…).'], [m1 * (Math.exp(q) - 1), 'm₁ is the mass at the start, so divide by e^(…): m₂ = m₁ ÷ e^(…).']],
      hints: ['Rearrange the equation: ln(m₁ ÷ m₂) = range ÷ (V₀ ÷ (g × TSFC) × L/D). Put TSFC in kg/(N·s) and the range in the same unit.', 'Then m₂ = m₁ ÷ e^(that number), and the fuel is m₁ − m₂.'],
      sense: `That is ${sig(100 * ans / m1, 2)} % of the mass at the start.` };
  }
};

/* Rounding along the way (the course's one rule): full, 5-figure, 4-figure and 3-figure in-between values are all accepted, by every taught route, and
   so is the result typed to 3 figures. `via: c => [...]` lists the answer by every taught route, with c rounding each in-between value.
   A few draws would need so wide a tolerance that a named mistake comes within 1.5 times of it (where the runtime throws the problem away):
   such a problem is drawn again, so no 3-figure working is ever a miss here and c4 needs no message about it. */
const figs = n => v => v ? +v.toPrecision(n) : 0;
/* a value that ends in an exact 5, such as 1,125 to 3 figures, may be rounded up or down (and the computer's last digit can send it either way):
   both count as right, so each route is worked with both */
const ways = [v => v, ...[5, 4, 3].flatMap(n => [figs(n), v => figs(n)(v * (1 - 1e-12)), v => figs(n)(v * (1 + 1e-12))])];
const least = o => Math.max(o.tol || Math.abs(o.ans ?? o.v) * 0.01, s3(o.ans ?? o.v) * 1.001);
const fit = (o, ans) => { const typed = vs => vs.flatMap(v => [...ways.map(c => c(v)), figs(3)(figs(4)(v))]);
  o.tol = Math.max(least(o), ...ways.flatMap(c => typed(o.via(c))).map(v => Math.abs(v - ans) * 1.0001)); delete o.via;
  o.tight = (o.traps || []).some(([x]) => Math.abs(x - ans) <= 1.51 * o.tol || Math.abs(figs(3)(x) - ans) <= 1.21 * o.tol); };
/* no draw where a wrong method gives the right answer: the runtime drops such a trap without a word, so the problem is drawn again here, for the
   answer and for every guided box (the last box also reads the answer's own traps). `raw` is this output, before the runtime touches it (the tests count on it) */
const again = p => [p, ...(p.steps || [])].some((o, i, all) => { const a = o.ans ?? o.v; return o.tight || a !== undefined && [...(o.traps || []), ...(i && i === all.length - 1 ? p.traps || [] : [])].some(([t]) => Math.abs(t - a) <= least(o) || (o === p && Math.abs(figs(3)(t) - a) <= least(o))); });
Object.values(S).forEach(s => { const g0 = s.gen, one = (r, o) => { const p = g0(r, o); if (p.via) fit(p, p.ans); (p.steps || []).forEach(x => { if (x.via) fit(x, x.v); else x.tol = least(x); }); return p; };
  s.gen = s.raw = (r, o) => { let p = one(r, o); if (s.kind !== 'formula' && again(p)) { PIN = +String(K.LASTV).split(':').pop(); try { for (let n = 0; n < 200 && again(p); n++) p = one(r, o); } finally { PIN = null; } } return p; }; });
K.add(S);
/* where the unit's pictures are loaded, a number problem shows its own figure, symbols only (`tri` is the runtime's switch for `pic`) */
Object.keys(S).forEach(id => { const s = window.JetSkills[id], g1 = s.gen, sym = () => window.C4P && window.C4P.sym && window.C4P.sym[id.slice(3)]; s.pic = sym; s.gen = (r, o) => { const p = g1(r, o); if (sym()) p.tri = true; [p, ...(p.steps || [])].forEach(x => { delete x.tight; }); return p; }; });
})();
