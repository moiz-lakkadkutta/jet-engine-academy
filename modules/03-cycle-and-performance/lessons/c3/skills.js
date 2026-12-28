/* Jet Engine Academy · unit c3 skills (plan v2 §3): where the fuel's power goes. Loaded after the runtime
   (kit/lesson/skills-runtime.js, which documents the problem format and the rules). Skill ids are frozen once merged.
   Every problem is one consistent machine: its speeds and flows are drawn together, the power added, thrust or fuel flow that a
   learner reads is worked out from them and printed to 4 figures, and the answer is worked from the printed figures.
   One jet unless a problem says two; every jet speed is the one reached once the jet has spread out to the outside pressure;
   the fuel's own mass is ignored; propellers and water jets are ideal (no swirl, no friction).
   gen(r, o): o.first gives the Watch-like machine, used for the worked and first guided items. */
(function () {
'use strict';
const K = window.JetSkillsRT;
const { sig, cycle, span } = K;
const S = {};
let PIN = null;   // a redraw keeps its variant: only the numbers change
/* a running mission (kit/fun/short.js) says which type comes next: three types, easy to harder. Otherwise the worked example takes the first,
   and the rest come round in a cycle. The review page has no missions */
const kind = (key, a) => window.JetFun && window.JetFun.kind ? window.JetFun.kind(key, a) : -1;
const pv = (key, a, o) => { if (PIN !== null) { K.LASTV = key + ':' + PIN; K.LASTN = a.length; return a[PIN]; } const m = kind(key, a), i = m >= 0 ? m : o && o.first ? 0 : -1; if (i < 0) return cycle(key, a);
  if (m >= 0) K.bags[key] = []; K.LASTV = key + ':' + i; K.LASTN = a.length; return a[i]; };
const figs = n => v => v ? +v.toPrecision(n) : 0, g4 = figs(4), s3 = v => v === 0 ? 0 : 0.5 * 10 ** (Math.floor(Math.log10(Math.abs(v))) - 2);
const pc = n => +(100 * n).toFixed(1);
const WATTS = 'That is in watts. A megawatt is 1,000,000 W: divide by 1,000,000.', KILO = 'That is in kilowatts. Divide by 1,000 for megawatts.';
const FULL = 'That is the jet’s speed once it has spread out to the outside pressure.', EVEN = 'Treat it as one even jet, already spread out to the outside pressure.', full = k => k === 'fan' || k === 'biz' ? EVEN : FULL;   // a turbofan has two jets: a problem that gives one speed says so
/* `unfinished` for the three questions that say cancel or simplify (Watch step 10, wake ÷ thrust power, share left in the wake): does
   something with Vj still cancel in the typed formula? Then its top and its bottom are both zero where that something is zero, at Vj = V₀ or at
   Vj = −V₀. So the formula is worked out at those two points, and a 0 ÷ 0 (or 0 × ∞, ∞ ÷ ∞) inside it means yes. How often Vj stands in it, or a
   power, does not matter: 1 − 2V₀/(Vj + V₀) and 2V₀(Vj + V₀)^−1 are finished. Anything it cannot read is false: no false alarm. It takes the
   text after LP.normFormula or before it, and returns only true or false (the player's option `unfinished`, c3-KCR-36) */
const unfinished = src => { try {
  const s = String(src).split('=').pop().toLowerCase().replace(/(\d),(\d)/g, '$1.$2').replace(/v\s*_?\s*j/g, 'a').replace(/v\s*_?\s*[0₀]/g, 'b').replace(/[−–—]/g, '-').replace(/[·⋅×]/g, '*').replace(/[÷:]/g, '/').replace(/²/g, '^2').replace(/\*\*/g, '^').replace(/[[{]/g, '(').replace(/[\]}]/g, ')').replace(/\s+/g, '');
  const T = s.match(/\d*\.?\d+|[ab()+\-*/^]|./g) || [], Z = v => Math.abs(v) < 1e-9, I = v => Math.abs(v) === Infinity;
  const work = (A, B) => { let i = 0, un = false;
    const mul = (x, y) => { if (Z(x) && I(y) || I(x) && Z(y)) un = true; return x * y; }, div = (x, y) => { if (Z(x) && Z(y) || I(x) && I(y)) un = true; return Z(y) ? (x < 0 ? -Infinity : Infinity) : x / y; };
    const atom = () => { const t = T[i++]; if (t === 'a') return A; if (t === 'b') return B; if (t === '(') { const v = sum(); if (T[i++] !== ')') throw 0; return v; } if (/^[\d.]+$/.test(t || '')) return +t; throw 0; };
    const pow = () => { const x = atom(); if (T[i] !== '^') return x; i++; const y = sign(pow); return y < 0 ? div(1, x ** -y) : x ** y; };
    const sign = next => { let k = 1; while (T[i] === '-' || T[i] === '+') if (T[i++] === '-') k = -k; return k * next(); };
    const prod = () => { let x = sign(pow); for (;;) { if (T[i] === '*') { i++; x = mul(x, sign(pow)); } else if (T[i] === '/') { i++; x = div(x, sign(pow)); } else if (/^[\dab(.]/.test(T[i] || '')) x = mul(x, pow()); else return x; } };
    const sum = () => { let x = prod(); while (T[i] === '+' || T[i] === '-') x += T[i++] === '+' ? prod() : -prod(); return x; };
    sum(); if (i < T.length) throw 0; return un; };
  return [[1, 1], [-1, 1]].some(([a, b]) => work(a, b)); } catch (e) { return false; } };
window.C3Unfinished = unfinished;

/* the machines. V0: speed through the air or water, m/s; x: jet speed ÷ that speed; m: flow, kg/s; th: thermal efficiency; ov: overall */
const MACH = {
  fan: { a: 'A turbofan airliner engine at cruise', V0: [225, 250], x: [1.35, 1.55], m: [150, 450], th: [0.40, 0.48], ov: [0.32, 0.38], F: [20, 70], n: [0.78, 0.87], D: [1.6, 3.2], flux: [56, 68] },
  tj: { a: 'An early turbojet at cruise', V0: [205, 245], x: [2.35, 2.8], m: [20, 45], th: [0.30, 0.40], ov: [0.17, 0.22], F: [6, 20] },
  biz: { a: 'A small business-jet engine at cruise', V0: [205, 235], x: [1.6, 1.9], m: [16, 30], th: [0.33, 0.40] },
  prop: { a: 'A turboprop’s propeller at cruise', V0: [130, 170], x: [1.14, 1.25], m: [350, 900], ov: [0.24, 0.32], F: [8, 20], n: [0.88, 0.94], D: [2.8, 4.2], flux: [80, 105] },
  boat: { a: 'A fast boat’s water jet', V0: [10, 20], x: [1.5, 2.2], m: [500, 3000], F: [8, 40], n: [0.63, 0.78] }
};
const med = k => k === 'boat' ? { fluid: 'water', go: 'boat speed', flow: 'water flow ṁ' } : { fluid: 'air', go: 'flight speed', flow: 'air flow ṁ' };
const draw = (r, k) => { const d = MACH[k], boat = k === 'boat', V0 = span(r, ...d.V0, boat ? 0.1 : 1), Vj = +(V0 * span(r, ...d.x, 0.005)).toFixed(boat ? 1 : 0), m = k === 'prop' ? span(r, d.m[0], Math.min(d.m[1], Math.floor(20000 / (Vj - V0))), 1) /* a cruise thrust up to 20 kN */ : span(r, ...d.m, d.m[1] < 50 ? 0.1 : d.m[1] > 1000 ? 10 : 1);
  return { ...d, ...med(k), key: k, V0, Vj, m, big: k !== 'boat' && k !== 'prop', eta: 2 * V0 / (Vj + V0), F: m * (Vj - V0) }; };
const HV = r => span(r, 42.8, 43.4, 0.1);
/* the power a jet is given, W, by each taught route: out − in, squares first, or the difference times the sum */
const adds = (c, m, Vj, V0) => [c(m * Vj * Vj / 2) - c(m * V0 * V0 / 2), m * c(c(Vj * Vj) - c(V0 * V0)) / 2, c(m * c(Vj - V0)) * c(Vj + V0) / 2];
const both = (c, a) => [...a, ...a.map(c)];
const vs = q => [[q.go + ' V₀', q.V0, 'm/s'], ['jet speed Vj', q.Vj, 'm/s']];

/* ---------- c3.thermal: from fuel to moving air ---------- */
S['c3.thermal'] = {
  title: 'Fuel power and thermal efficiency', unit: 'c3',
  gen(r, o) {
    const v = pv('c3.thermal', ['eta:fan', 'jet:tj', 'waste:fan', 'fuel:biz', 'jet:biz', 'eta:tj', 'waste:tj', 'fuel:fan'], o), [m, key] = v.split(':');
    const q = draw(r, key), H = HV(r), th = span(r, ...q.th, 0.002), P = q.m * (q.Vj ** 2 - q.V0 ** 2) / 2e6, B = g4(P), wf = g4(B / th / H), Q = wf * H, hv = ['heating value H', H, 'MJ/kg'];
    const sQ = { label: 'Fuel power = fuel flow × heating value', show: `${sig(wf)} kg/s × ${sig(H)} MJ/kg`, v: Q, unit: 'MW', traps: [[wf / H, 'Multiply: each second brings that many kilograms, and each gives H.']] };
    const sP = { label: 'Power added, ½ṁ(Vj² − V₀²)', show: `½ × ${sig(q.m)} × (${sig(q.Vj)}² − ${sig(q.V0)}²) ÷ 1,000,000`, v: P, unit: 'MW', via: c => adds(c, q.m, q.Vj, q.V0).map(x => x / 1e6),
      traps: [[1e6 * P, WATTS], [1e3 * P, KILO], [q.m * (q.Vj - q.V0) ** 2 / 2e6, 'Square each speed first, then subtract. That is not the square of the difference.'], [q.m * q.Vj ** 2 / 2e6, 'Subtract what the air brought in, ½ṁV₀².'], [2 * P, 'Kinetic energy has a half in it.'], [q.m * q.V0 * (q.Vj - q.V0) / 1e6, 'That is the thrust power. The power added is ½ṁ(Vj² − V₀²).']] };
    const sense = 'Jet engines at cruise turn about 30 to 50 % of the fuel’s power into moving air. ';
    if (m === 'eta') { const e = 100 * B / Q;
      return { m: 'eta', ctx: `${q.a} burns ${sig(wf)} kg of fuel a second, and each kilogram gives ${sig(H)} MJ. ${key === 'tj' ? `Its thrust power is ${sig(q.m * (q.Vj - q.V0) * q.V0 / 1e6)} MW. ` : ''}The power added to the air is ${sig(B)} MW. What is its thermal efficiency?`,
        givens: [['fuel flow', wf, 'kg/s'], hv, ...(key === 'tj' ? [['thrust power', g4(q.m * (q.Vj - q.V0) * q.V0 / 1e6), 'MW']] : []), ['power added', B, 'MW']],
        steps: [sQ, { label: 'ηth = power added ÷ fuel power', show: `${sig(B)} ÷ ${sig(Q)} × 100`, v: e, unit: '%', via: c => [100 * B / c(Q)], traps: [[100 * Q / B, 'Inverted: the power added goes on top.'], [B / wf, 'You divided by the fuel flow alone. Divide by the fuel’s power, from the step above.']] }],
        ask: 'Thermal efficiency', ans: e, unit: '%', via: c => [100 * B / c(Q), 100 * c(B / c(Q)), 100 * c(B / wf) / H],
        traps: [[100 - e, 'That is the share that leaves as heat. Take it from 100 %.'], [e / 100, 'That is the fraction. Multiply by 100 for a percentage.'], [100 * Q / B, 'Inverted: the power added goes on top.'], [Q, 'That is the fuel’s power in MW. Divide the power added by it.'], [100 * B / H, 'You divided by the heat in one whole kilogram. Multiply it by the fuel flow first.'], [B / wf, 'You divided by the fuel flow alone. That gives megajoules for each kilogram. Divide by the fuel’s power: fuel flow × H.'], ...(key === 'tj' ? [[100 * q.m * (q.Vj - q.V0) * q.V0 / 1e6 / Q, 'That uses the thrust power, so it is the overall efficiency. Thermal efficiency uses the power added to the air.']] : [])],
        hints: ['First the fuel’s power: kg/s × MJ/kg = MW.', 'Then power added ÷ fuel power, × 100.', 'Only two powers are needed: what the fuel gives, and what the air gains.'],
        sense: `${sense}The other ${sig(Q - B, 3)} MW leave as heat.` }; }
    if (m === 'jet') { const e = 100 * P / Q, F = g4(q.F / 1000), biz = key === 'biz';
      return { m: 'jet', ctx: `${q.a} takes in ${sig(q.m)} kg/s of air at ${sig(q.V0)} m/s and sends it out at ${sig(q.Vj)} m/s. ${full(key)} ${biz ? `Its thrust is ${sig(F)} kN. ` : ''}It burns ${sig(wf)} kg/s of fuel at ${sig(H)} MJ/kg. What is its thermal efficiency?`,
        givens: [[q.flow, q.m, 'kg/s'], ...vs(q), ...(biz ? [['thrust F', F, 'kN']] : []), ['fuel flow', wf, 'kg/s'], hv],
        steps: [sQ, sP, { label: 'ηth = power added ÷ fuel power', show: `${sig(P)} ÷ ${sig(Q)} × 100`, v: e, unit: '%', via: c => [100 * c(P) / c(Q)] }],
        ask: 'Thermal efficiency', ans: e, unit: '%', via: c => both(c, adds(c, q.m, q.Vj, q.V0)).map(x => 100 * x / 1e6 / c(Q)),
        traps: [[100 - e, 'That is the share that leaves as heat. Take it from 100 %.'], [e / 100, 'That is the fraction. Multiply by 100 for a percentage.'], [100 * q.F * q.V0 / 1e6 / Q, 'That uses thrust × flight speed, so it is the overall efficiency. Thermal efficiency uses the power added to the air.'], [100 * q.m * q.Vj ** 2 / 2e6 / Q, 'Subtract what the air brought in with it, ½ṁV₀².'], [100 * q.m * (q.Vj - q.V0) ** 2 / 2e6 / Q, 'Square each speed first, then subtract.'], [2 * e, 'Kinetic energy has a half in it.']],
        hints: ['Two powers: what the fuel gives, and what the air gains.', 'The air gains ½ṁ(Vj² − V₀²), in watts. Divide by 1,000,000 for MW.', 'Fuel power is kg/s × MJ/kg = MW.'],
        sense: `${sense}Here the air gains ${sig(P, 3)} MW and ${sig(Q - P, 3)} MW leave as heat.` }; }
    if (m === 'waste') { const n = pc(th), w = figs(3)(wf), QQ = w * H, L = QQ * (1 - n / 100);
      return { m: 'waste', ctx: `${q.a} burns ${sig(w)} kg/s of fuel at ${sig(H)} MJ/kg. Its thermal efficiency is ${sig(n)} %. How much of the fuel’s power leaves as heat, in MW?`,
        givens: [['fuel flow', w, 'kg/s'], hv, ['thermal efficiency', n, '%']],
        steps: [{ ...sQ, show: `${sig(w)} kg/s × ${sig(H)} MJ/kg`, v: QQ, traps: [] }, { label: 'Share that leaves as heat, 100 % − ηth', show: `100 − ${sig(n)}`, v: +(100 - n).toFixed(1), unit: '%', traps: [[n, 'That is the share that becomes moving air.'], [1 - n / 100, 'That is the fraction. Multiply by 100 for a percentage.']] }, { label: 'Heat = share × fuel power', show: `${sig(1 - n / 100)} × ${sig(QQ)} MW`, v: L, unit: 'MW', via: c => [c(QQ) * c(1 - n / 100)] }],
        ask: 'Power that leaves as heat', ans: L, unit: 'MW', via: c => [c(QQ) * c(1 - n / 100), c(QQ) - c(c(QQ) * n / 100)],
        traps: [[QQ * n / 100, 'That is the power added to the air. The question asks for the rest.'], [QQ, 'That is all of the fuel’s power. Take away the share that becomes moving air.'], [100 - n, 'That is a percentage. Take that share of the fuel’s power in MW.'], [QQ / (n / 100), 'That is more than the fuel gives. Take a share of the fuel’s power.']],
        hints: ['Everything that is not added to the air’s motion leaves as heat.', 'The share is 100 % − ηth. Take that share of the fuel’s power.', 'Fuel power is kg/s × MJ/kg = MW.'],
        sense: `The air gets the other ${sig(QQ - L, 3)} MW. In a jet engine more than half of the fuel’s power leaves as heat.` }; }
    const n = pc(th), fl = P / (n / 100) / H, kg = 3600 * fl;
    return { m: 'fuel', ctx: `${q.a} takes in ${sig(q.m)} kg/s of air at ${sig(q.V0)} m/s and sends it out at ${sig(q.Vj)} m/s. ${full(key)} Its thermal efficiency is ${sig(n)} %, and its fuel gives ${sig(H)} MJ/kg. How much fuel does it burn in an hour, in kg?`,
      givens: [[q.flow, q.m, 'kg/s'], ...vs(q), ['thermal efficiency', n, '%'], hv],
      steps: [sP, { label: 'Fuel power = power added ÷ ηth', show: `${sig(P)} ÷ ${sig(n / 100)}`, v: P / (n / 100), unit: 'MW', via: c => [c(P) / (n / 100)], traps: [[P * n / 100, 'The fuel must give more than the air gets: divide by ηth.']] }, { label: 'Fuel flow = fuel power ÷ H', show: `${sig(P / (n / 100))} ÷ ${sig(H)}`, v: fl, unit: 'kg/s', via: c => [c(P / (n / 100)) / H] }, { label: 'In an hour, × 3,600 s', show: `${sig(fl)} × 3,600`, v: kg, unit: 'kg', via: c => [c(fl) * 3600], traps: [[60 * fl, 'An hour is 3,600 seconds, not 60.']] }],
      ask: 'Fuel in an hour', ans: kg, unit: 'kg', via: c => both(c, adds(c, q.m, q.Vj, q.V0)).map(x => 3600 * c(c(x / 1e6 / (n / 100)) / H)),
      traps: [[fl, 'That is in one second. An hour has 3,600 of them.'], [60 * fl, 'That is one minute. An hour is 3,600 seconds.'], [kg * (n / 100) ** 2, 'The fuel must give more than the air gets: divide by ηth, do not multiply.'], [kg * n / 100, 'That is the fuel if every bit of its heat became moving air. Divide by ηth.'], [3600 * q.F * q.V0 / 1e6 / (n / 100) / H, 'That uses the thrust power. Thermal efficiency goes with the power added, ½ṁ(Vj² − V₀²).'], [2 * kg, 'Kinetic energy has a half in it.']],
      hints: ['Start from the power added to the air: ½ṁ(Vj² − V₀²).', 'Divide by ηth for the fuel’s power, then by H for kg/s.', 'Then × 3,600 for one hour.'],
      sense: key === 'biz' ? 'A small business-jet engine burns from about one hundred to several hundred kilograms an hour at cruise.' : 'Airliner engines burn from about half a tonne to a little over four tonnes an hour at cruise.' };
  }
};

/* ---------- c3.propulsive: from moving air to push ---------- */
S['c3.propulsive'] = {
  title: 'Propulsive efficiency from the speeds', unit: 'c3',
  gen(r, o) {
    const v = pv('c3.propulsive', ['eta:tj', 'two:fan', 'wake:prop', 'eta:boat', 'eta:prop', 'wake:tj', 'two:biz', 'eta:fan', 'wake:boat'], o), [m, key] = v.split(':');
    if (m === 'two') {   // two streams, each at its fully expanded speed: the powers themselves, never the one-jet formula
      const biz = key === 'biz', V0 = biz ? span(r, 205, 235, 1) : span(r, 225, 250, 1), mc = biz ? span(r, 4, 7, 0.1) : span(r, 20, 45, 0.5), br = biz ? span(r, 2.5, 4.5, 0.1) : span(r, 7, 11, 0.1), mb = biz ? +(mc * br).toFixed(1) : Math.round(mc * br), Vb = Math.round(V0 * (biz ? span(r, 1.42, 1.58, 0.01) : span(r, 1.32, 1.42, 0.005))), Vc = Math.round(V0 * (biz ? span(r, 1.95, 2.25, 0.01) : span(r, 1.65, 1.95, 0.01)));
      const F = mc * (Vc - V0) + mb * (Vb - V0), T = F * V0 / 1e6, P = (mc * (Vc * Vc - V0 * V0) + mb * (Vb * Vb - V0 * V0)) / 2e6, e = 100 * T / P, u = 'MW';
      const pw = c => { const a = [0, 1, 2].map(i => c(adds(c, mc, Vc, V0)[i]) + c(adds(c, mb, Vb, V0)[i])), z = c(mc * Vc * Vc / 2) + c(mb * Vb * Vb / 2) - c((mc + mb) * V0 * V0 / 2); return [...a, z].map(c); };
      return { m: 'two', ctx: `${MACH[key].a} flies at ${sig(V0)} m/s. Its core sends out ${sig(mc)} kg/s at ${sig(Vc)} m/s and its bypass duct ${sig(mb)} kg/s at ${sig(Vb)} m/s. Both jets spread out to the outside pressure. What is its propulsive efficiency?`,
        givens: [['flight speed V₀', V0, 'm/s'], ['core flow', mc, 'kg/s'], ['core jet speed', Vc, 'm/s'], ['bypass flow', mb, 'kg/s'], ['bypass jet speed', Vb, 'm/s']],
        steps: [{ label: 'Thrust, each jet’s ṁ(Vj − V₀) added', show: `${sig(mc)} × (${sig(Vc)} − ${sig(V0)}) + ${sig(mb)} × (${sig(Vb)} − ${sig(V0)})`, v: F, unit: 'N', via: c => [c(mc * (Vc - V0)) + c(mb * (Vb - V0))], traps: [[mc * Vc + mb * Vb, 'Subtract the flight speed from each jet’s speed.']] },
          { label: 'Thrust power = F × V₀', show: `${sig(F)} N × ${sig(V0)} m/s ÷ 1,000,000`, v: T, unit: u, via: c => [c(F) * V0 / 1e6], traps: [[1e6 * T, WATTS]] },
          { label: 'Power added, each jet’s ½ṁ(Vj² − V₀²) added', show: `(½ × ${sig(mc)} × (${sig(Vc)}² − ${sig(V0)}²) + ½ × ${sig(mb)} × (${sig(Vb)}² − ${sig(V0)}²)) ÷ 1,000,000`, v: P, unit: u, via: c => pw(c).map(x => x / 1e6), traps: [[2 * P, 'Kinetic energy has a half in it.'], [P - T, 'That is the wake: the part left behind.']] },
          { label: 'Propulsive efficiency', show: `${sig(T)} ÷ ${sig(P)} × 100`, v: e, unit: '%', via: c => [100 * c(T) / c(P)] }],
        ask: 'Propulsive efficiency', ans: e, unit: '%', via: c => pw(c).map(x => 100 * c(c(c(mc * (Vc - V0)) + c(mb * (Vb - V0))) * V0) / x),
        traps: [[100 - e, 'That is the share left in the wake. Take it from 100 %.'], [e / 100, 'That is the fraction. Multiply by 100 for a percentage.'], [200 * V0 / (V0 + Vc), 'That is the core jet alone. Most of the air goes through the bypass: add up both jets.'], [200 * V0 / (V0 + Vb), 'That is the bypass jet alone. Add the core jet’s thrust and power too.'], [e / 2, 'Kinetic energy has a half in it.'], [200 * V0 / (V0 + (Vb + Vc) / 2), 'The plain average of the two speeds counts both jets the same, but the bypass carries far more air. Add up the powers.']],
        hints: ['Two jets, so work with powers: thrust power ÷ power added.', 'Thrust is ṁ(Vj − V₀) for each jet, added. Power added is ½ṁ(Vj² − V₀²) for each jet, added.', 'Keep both powers in the same unit before you divide.'],
        sense: `It lies between the two jets on their own: ${sig(200 * V0 / (V0 + Vc), 3)} % for the core jet and ${sig(200 * V0 / (V0 + Vb), 3)} % for the bypass jet.` };
    }
    const q = draw(r, key), Vj = q.Vj, V0 = q.V0, boat = key === 'boat', extra = key !== 'tj';
    if (m === 'eta') { const e = 100 * q.eta, turn = Math.floor(r() * 3), say3 = ['It rises', 'It stays the same', 'It falls'], ask = key === 'fan' || boat;
      return { m: 'eta', ctx: `${q.a} ${boat ? 'moves' : 'flies'} at ${sig(V0)} m/s. It sends out ${extra ? `${sig(q.m)} kg of ${q.fluid} a second` : `its ${q.fluid}`} in one jet at ${sig(Vj)} m/s${boat || key === 'prop' ? ', with no other losses' : ''}. ${key === 'tj' || key === 'fan' ? full(key) + ' ' : ''}What is its propulsive efficiency?`,
        givens: [...vs(q), ...(extra ? [[q.flow, q.m, 'kg/s']] : [])],
        ...(ask ? { judge: { q: `Now the jet leaves faster, at the same ${q.go}. What happens to the propulsive efficiency?`, choices: say3.map((_, i) => say3[(i + turn) % 3]), ans: (5 - turn) % 3, hint: 'Vj is under the line in 2/(1 + Vj/V₀). A faster jet leaves more behind in the wake.' } } : {}),
        steps: [{ label: 'Speed ratio Vj ÷ V₀', show: `${sig(Vj)} ÷ ${sig(V0)}`, v: Vj / V0, unit: '', traps: [[V0 / Vj, 'Inverted: the jet speed goes on top.']] }, { label: 'Propulsive efficiency, 2/(1 + ratio)', show: `2 ÷ (1 + ${sig(Vj / V0)}) × 100`, v: e, unit: '%', via: c => [200 / (1 + c(Vj / V0))], traps: [[100 / (1 + Vj / V0), 'There is a 2 on top.']] }],
        ask: 'Propulsive efficiency', ans: e, unit: '%', via: c => [200 / c(1 + c(Vj / V0)), 200 * V0 / c(V0 + Vj)],
        traps: [[e / 100, 'That is the fraction. Multiply by 100 for a percentage.'], [100 - e, 'That is the share left in the wake. Take it from 100 %.'], [e / 2, 'There is a 2 on top: 2/(1 + Vj/V₀).'], [100 * V0 / Vj, 'Close, but the formula is 2/(1 + Vj/V₀).'], [200 / (1 + V0 / Vj), 'The ratio is inverted: jet speed ÷ speed of the machine.']],
        hints: ['Only the two speeds matter.', 'ηp = 2/(1 + Vj/V₀).', extra ? `The ${q.flow.replace(' ṁ', '')} is not needed: it cancels.` : 'Find the ratio first, add 1, then divide 2 by it.'],
        sense: { tj: 'A turbojet’s fast jet leaves a lot behind: more than two fifths of the added power.', fan: 'A turbofan’s gentler jet puts about four fifths of the added power into push.', prop: 'An ideal propeller moves so much air so gently that about nine tenths of the power pushes. Real blades lose some more.', boat: 'Water jets on boats lie between: more than half of the added power pushes, before pump and pipe losses.' }[key] }; }
    const W = q.m * (Vj - V0) ** 2 / 2, u = W > 1e6 ? 'MW' : 'kW', d = W > 1e6 ? 1e6 : 1e3, A = q.m * (Vj * Vj - V0 * V0) / 2 / d, T = q.F * V0 / d;
    return { m: 'wake', ctx: `${q.a} ${boat ? 'moves' : 'flies'} at ${sig(V0)} m/s and sends ${sig(q.m)} kg of ${q.fluid} a second out in one jet at ${sig(Vj)} m/s. ${key === 'tj' ? FULL + ' ' : ''}How much power does it leave behind in the wake, in ${u}?`,
      givens: [...vs(q), [q.flow, q.m, 'kg/s']],
      steps: [{ label: 'Power added, ½ṁ(Vj² − V₀²)', show: `½ × ${sig(q.m)} × (${sig(Vj)}² − ${sig(V0)}²) ÷ ${sig(d)}`, v: A, unit: u, via: c => adds(c, q.m, Vj, V0).map(x => x / d), traps: [[2 * A, 'Kinetic energy has a half in it.'], [q.m * Vj * Vj / 2 / d, `Subtract what the ${q.fluid} brought in.`]] }, { label: 'Thrust power, ṁ(Vj − V₀) × V₀', show: `${sig(q.m)} × (${sig(Vj)} − ${sig(V0)}) × ${sig(V0)} ÷ ${sig(d)}`, v: T, unit: u, via: c => [c(q.F) * V0 / d], traps: [[q.F * Vj / d, 'Thrust power is thrust × the speed of the machine, not of the jet.']] }, { label: 'Wake = added − thrust power', show: `${sig(A)} − ${sig(T)}`, v: W / d, unit: u, via: c => [c(A) - c(T)] }],
      ask: 'Power left in the wake', ans: W / d, unit: u, via: c => [...both(c, adds(c, q.m, Vj, V0)).flatMap(x => [c(x / d) - c(c(q.F) * V0 / d), (c(x) - c(c(q.F) * V0)) / d]), q.m * c((Vj - V0) ** 2) / 2 / d],
      traps: [[A, 'That is all the power added. Take away the thrust power.'], [T, 'That is the thrust power, the part that pushes. The wake is the rest.'], [q.m * Vj * Vj / 2 / d, `Seen from still ${q.fluid}, the wake moves at Vj − V₀, not at Vj.`], [2 * W / d, 'Kinetic energy has a half in it.'], [W / (d === 1e6 ? 1e3 : 1e6), `Check the prefix: 1 ${u} is ${d === 1e6 ? '1,000,000' : '1,000'} W.`]],
      hints: ['The wake is what is left: power added − thrust power.', 'Power added is ½ṁ(Vj² − V₀²). Thrust power is ṁ(Vj − V₀)V₀.', `Seen from still ${q.fluid}, the wake moves at Vj − V₀, so you can check with ½ṁ(Vj − V₀)².`],
      sense: `The part that pushes is ${sig(T, 3)} ${u}, ${T > W / d ? 'more' : 'less'} than the wake. Together they are the power added.` };
  }
};

/* ---------- c3.overall: from the fuel to the aircraft ---------- */
S['c3.overall'] = {
  title: 'Thrust power and overall efficiency', unit: 'c3',
  gen(r, o) {
    const v = pv('c3.overall', ['power:fan', 'product:tj', 'fuel:prop', 'power:tj', 'thrust:fan', 'power:prop', 'product:fan', 'fuel:fan', 'thrust:tj'], o), [m, key] = v.split(':');
    const d = MACH[key], who = key === 'prop' ? 'A turboprop engine with its propeller, at cruise,' : d.a, H = HV(r), hv = ['heating value H', H, 'MJ/kg'], V0 = span(r, ...d.V0, 1), F = span(r, ...d.F, 0.1), ov = span(r, ...d.ov, 0.002), T = F * V0 / 1000, wf = g4(T / ov / H), Q = wf * H;
    const sT = { label: 'Thrust power = F × V₀', show: `${sig(F)} kN × ${sig(V0)} m/s ÷ 1,000`, v: T, unit: 'MW', traps: [[F * V0, 'kN × m/s = kW. Divide by 1,000 for MW.'], [1e6 * T, WATTS]] };
    if (m === 'power') { const e = 100 * T / Q, q = draw(r, key), Vj = key === 'tj' ? Math.round(V0 * span(r, 2.35, 2.8, 0.01)) : 0;
      return { m: 'power', ctx: `${who} makes ${sig(F)} kN of thrust at ${sig(V0)} m/s. ${Vj ? `Its jet leaves at ${sig(Vj)} m/s. ` : ''}It burns ${sig(wf)} kg/s of fuel at ${sig(H)} MJ/kg. What is its overall efficiency?`,
        givens: [['thrust F', F, 'kN'], ['flight speed V₀', V0, 'm/s'], ...(Vj ? [['jet speed Vj', Vj, 'm/s']] : []), ['fuel flow', wf, 'kg/s'], hv],
        steps: [sT, { label: 'Fuel power = fuel flow × H', show: `${sig(wf)} × ${sig(H)}`, v: Q, unit: 'MW' }, { label: 'Overall efficiency', show: `${sig(T)} ÷ ${sig(Q)} × 100`, v: e, unit: '%', via: c => [100 * c(T) / c(Q)], traps: [[100 * Q / T, 'Inverted: thrust power goes on top.']] }],
        ask: 'Overall efficiency', ans: e, unit: '%', via: c => [100 * c(T) / c(Q), 100 * c(c(T) / c(Q))],
        traps: [[e / 100, 'That is the fraction. Multiply by 100 for a percentage.'], [100 - e, 'That is the share lost on the way. Take it from 100 %.'], [100 * Q / T, 'Inverted: thrust power goes on top.'], [1000 * e, 'kN × m/s = kW, and the fuel’s power is in MW. Put both in the same unit.'], ...(Vj ? [[100 * F * Vj / 1000 / Q, 'Thrust power is thrust × the flight speed. The jet speed is not needed here.'], [200 * V0 / (V0 + Vj), 'That is the propulsive efficiency, the second job only. Overall is thrust power ÷ fuel power.']] : [])],
        hints: ['What you want is thrust power. What you pay is fuel power.', 'Thrust power = F × V₀. Fuel power = fuel flow × H.', 'kN × m/s = kW, so divide by 1,000 for MW.'],
        sense: `${{ fan: 'Modern turbofans at cruise get about a third of the fuel’s power through to the aircraft, or a little more.', tj: 'Early turbojets got only about a fifth of the fuel’s power through to the aircraft.', prop: 'Turboprops get about a quarter to a third of the fuel’s power through to the aircraft.' }[key]}` }; }
    if (m === 'product') { const th = pc(span(r, ...d.th, 0.002)), q = draw(r, key), V = q.V0, Vj = q.Vj, p = q.eta, e = th * p;
      return { m: 'product', ctx: `${who} has a thermal efficiency of ${sig(th)} %. It takes in ${sig(q.m)} kg/s of air at ${sig(V)} m/s and sends it out in one jet at ${sig(Vj)} m/s. ${full(key)} What is its overall efficiency?`,
        givens: [['thermal efficiency', th, '%'], [q.flow, q.m, 'kg/s'], ...vs(q)],
        steps: [{ label: 'Propulsive efficiency, 2/(1 + Vj/V₀)', show: `2 ÷ (1 + ${sig(Vj)} ÷ ${sig(V)}) × 100`, v: 100 * p, unit: '%', via: c => [200 / (1 + c(Vj / V))], traps: [[50 * p, 'There is a 2 on top.'], [100 * V / Vj, 'The formula is 2/(1 + Vj/V₀).']] }, { label: 'Overall = thermal × propulsive', show: `${sig(th / 100)} × ${sig(p)} × 100`, v: e, unit: '%', via: c => [th * c(p)], traps: [[(th + 100 * p) / 2, 'That is the average. One job follows the other: multiply.']] }],
        ask: 'Overall efficiency', ans: e, unit: '%', via: c => [th * c(2 / c(1 + c(Vj / V))), th * c(2 * V / (V + Vj))],
        traps: [[100 * p, 'That is the propulsive efficiency, the second job only. Multiply it by the thermal efficiency.'], [e / 100, 'That is the fraction. Multiply by 100 for a percentage.'], [(th + 100 * p) / 2, 'That is the average. One job follows the other: multiply.'], [th + 100 * p, 'One job follows the other: multiply, do not add.'], [th / p, 'You divided. A share of a share is a product.'], [e / 2, 'There is a 2 on top: 2/(1 + Vj/V₀).'], [100 - e, 'That is the share lost on the way. Take it from 100 %.'], [100 * e, 'Turn both percentages into fractions before you multiply.']],
        hints: ['Find the second job’s share from the two speeds.', 'Propulsive efficiency for one jet: 2/(1 + Vj/V₀).', 'Then multiply the two shares.'],
        sense: 'The overall efficiency is always smaller than either share: each job loses some of what it is given.' }; }
    const n = pc(ov);
    if (m === 'fuel') { const N = n / 100, f = T / N / H, kg = 3600 * f;
      return { m: 'fuel', ctx: `${who} makes ${sig(F)} kN of thrust at ${sig(V0)} m/s with an overall efficiency of ${sig(n)} %. Its fuel gives ${sig(H)} MJ/kg. How much fuel does it burn in an hour, in kg?`,
        givens: [['thrust F', F, 'kN'], ['flight speed V₀', V0, 'm/s'], ['overall efficiency', n, '%'], hv],
        steps: [sT, { label: 'Fuel power = thrust power ÷ ηo', show: `${sig(T)} ÷ ${sig(N)}`, v: T / N, unit: 'MW', via: c => [c(T) / N], traps: [[T * N, 'The fuel must give more than the aircraft gets: divide by ηo.']] }, { label: 'Fuel flow = fuel power ÷ H', show: `${sig(T / N)} ÷ ${sig(H)}`, v: f, unit: 'kg/s', via: c => [c(T / N) / H] }, { label: 'In an hour, × 3,600 s', show: `${sig(f)} × 3,600`, v: kg, unit: 'kg', via: c => [c(f) * 3600], traps: [[60 * f, 'An hour is 3,600 seconds, not 60.']] }],
        ask: 'Fuel in an hour', ans: kg, unit: 'kg', via: c => [3600 * c(c(c(T) / N) / H), 3600 * c(c(T) / c(N * H))],
        traps: [[f, 'That is in one second. An hour has 3,600 of them.'], [60 * f, 'That is one minute. An hour is 3,600 seconds.'], [kg * N * N, 'The fuel must give more than the aircraft gets: divide by ηo, do not multiply.'], [kg * N, 'That is the fuel if all of its power pushed. Divide by ηo.'], [1000 * kg, 'kN × m/s = kW. Divide by 1,000 for MW.']],
        hints: ['Start from what the aircraft gets: thrust power = F × V₀.', 'Divide by ηo for the fuel’s power, then by H for kg/s.', 'Then × 3,600 for one hour.'],
        sense: key === 'prop' ? 'A turboprop of this size burns from about a quarter of a tonne to a little over a tonne an hour.' : 'Airliner engines burn from about half a tonne to a little over four tonnes an hour at cruise.' }; }
    const w = figs(3)(wf), N = n / 100, X = N * w * H * 1000 / V0;
    return { m: 'thrust', ctx: `${who} burns ${sig(w)} kg/s of fuel at ${sig(H)} MJ/kg. It flies at ${sig(V0)} m/s with an overall efficiency of ${sig(n)} %. How much thrust does it make, in kN?`,
      givens: [['fuel flow', w, 'kg/s'], hv, ['flight speed V₀', V0, 'm/s'], ['overall efficiency', n, '%']],
      steps: [{ label: 'Fuel power = fuel flow × H', show: `${sig(w)} × ${sig(H)}`, v: w * H, unit: 'MW' }, { label: 'Thrust power = ηo × fuel power', show: `${sig(N)} × ${sig(w * H)}`, v: N * w * H, unit: 'MW', via: c => [N * c(w * H)], traps: [[w * H / N, 'The aircraft gets less than the fuel gives: multiply by ηo.']] }, { label: 'Thrust = thrust power ÷ V₀', show: `${sig(N * w * H)} MW × 1,000 ÷ ${sig(V0)} m/s`, v: X, unit: 'kN', via: c => [c(N * w * H) * 1000 / V0], traps: [[N * w * H * V0, 'Power = force × speed, so force = power ÷ speed.']] }],
      ask: 'Thrust F', ans: X, unit: 'kN', via: c => [1000 * c(N * c(w * H)) / V0],
      traps: [[X / N, 'That uses all of the fuel’s power. Only the share ηo pushes.'], [X / 1000, 'MW ÷ m/s = MN. Multiply by 1,000 for kN.'], [X / N / N, 'The aircraft gets less than the fuel gives: multiply by ηo, do not divide.'], [N * w * H, 'That is the thrust power in MW. Divide it by the flight speed.'], [X / N * (1 - N), 'That uses the share that is lost. Use ηo itself.']],
      hints: ['First the fuel’s power, then the share ηo of it.', 'That share is the thrust power, F × V₀.', 'MW × 1,000 = kW, and kW ÷ (m/s) = kN.'],
      sense: key === 'fan' ? 'Airliner engines make some tens of kilonewtons each at cruise, far less than at take-off.' : 'Early airliner turbojets made roughly five to twenty kilonewtons each at cruise.' };
  }
};

/* ---------- c3.size: from a target efficiency back to the machine ---------- */
S['c3.size'] = {
  title: 'Jet speed and air flow for a target', unit: 'c3',
  gen(r, o) {
    const v = pv('c3.size', ['jet:fan', 'flow:boat', 'scale:fan', 'jet:prop', 'flow:prop', 'scale:prop', 'flow:fan', 'jet:boat'], o), [m, key] = v.split(':');
    const d = MACH[key], q = med(key), boat = key === 'boat', who = { fan: 'A new turbofan', prop: 'A new propeller', boat: 'A new water jet for a fast boat' }[key];
    if (m === 'scale') {   // the same flow for each square metre: flow grows with diameter squared
      const D0 = span(r, ...d.D, 0.01), m0 = Math.round(span(r, ...d.flux, 0.5) * Math.PI / 4 * D0 * D0), k = span(r, 1.12, 1.5, 0.01), m1 = Math.round(m0 * k), D = D0 * Math.sqrt(m1 / m0), part = key === 'fan' ? 'fan' : 'propeller', Dt = ` ${sig(D0)}`;
      return { m: 'scale', ctx: `A ${part}${Dt} m across takes in ${sig(m0)} kg/s of air at cruise. The next one must take in ${sig(m1)} kg/s, with the same air flow for each square metre. How wide must it be, in metres?`,
        givens: [['old diameter', D0, 'm'], ['old air flow', m0, 'kg/s'], ['new air flow', m1, 'kg/s']],
        steps: [{ label: 'Area ratio = air flow ratio', show: `${sig(m1)} ÷ ${sig(m0)}`, v: m1 / m0, unit: '', traps: [[m0 / m1, 'Inverted: the new one takes in more air.']] }, { label: 'Diameter ratio = its square root', show: `√${sig(m1 / m0)}`, v: Math.sqrt(m1 / m0), unit: '', via: c => [Math.sqrt(c(m1 / m0))], traps: [[(m1 / m0) ** 2, 'Area is diameter squared. To go back, take the square root.']] }, { label: 'New diameter', show: `${sig(D0)} × ${sig(Math.sqrt(m1 / m0))}`, v: D, unit: 'm', via: c => [D0 * c(Math.sqrt(m1 / m0))] }],
        ask: 'New diameter', ans: D, unit: 'm', via: c => [D0 * c(Math.sqrt(c(m1 / m0))), Math.sqrt(c(c(D0 * D0) * c(m1 / m0)))],
        traps: [[D0 * m1 / m0, 'Air flow grows with the area, so with diameter squared. Take the square root of the ratio.'], [D0 * (m1 / m0) ** 2, 'The area grows with diameter squared. Going back to the diameter needs a square root.'], [Math.sqrt(m1 / m0), 'That is how many times as wide. Multiply the old diameter by it.'], [D0 * Math.sqrt(m0 / m1), 'More air needs a wider one, not a narrower one.']],
        hints: ['The same flow for each square metre: the area grows as much as the air flow.', 'Area goes with diameter squared.', 'New diameter = old diameter × √(new flow ÷ old flow).'],
        sense: `Check it: (${sig(D)} ÷ ${sig(D0)})² × ${sig(m0)} kg/s = ${sig((g4(D) / D0) ** 2 * m0)} kg/s.` };
    }
    const V0 = span(r, ...d.V0, boat ? 0.1 : 1), n = pc(span(r, ...d.n, 0.005)), N = n / 100, x = 2 / N - 1, Vj = V0 * x;
    const sX = { label: 'Speed ratio Vj/V₀, from ηp = 2/(1 + Vj/V₀)', show: `Turn both sides over: 1 + Vj/V₀ = 2/ηp<br>Take away 1: Vj/V₀ = 2/ηp − 1<br>2 ÷ ${sig(N)} − 1`, v: x, unit: '', via: c => [c(2 / N) - 1], traps: [[2 / N, 'Now take away 1.'], [2 / (1 + N), 'Turn 2/(1 + ratio) = ηp over first: 1 + ratio = 2/ηp.'], [1 / N, 'There is a 2 on top: 1 + ratio = 2/ηp.']] }, sV = { label: 'Jet speed = V₀ × ratio', show: `${sig(V0)} × ${sig(x)}`, v: Vj, unit: 'm/s', via: c => [V0 * c(x)] };
    const goal = `It should turn ${sig(n)} % of the power it adds into push, with one jet${boat || key === 'prop' ? '' : ' that spreads out to the outside pressure'}.`;
    if (m === 'jet') { const F = boat ? span(r, ...d.F, 0.5) : span(r, ...d.F, 0.1);
      return { m: 'jet', ctx: `${who} is for a ${q.go} of ${sig(V0)} m/s${key === 'fan' ? '' : ` and a thrust of ${sig(F)} kN`}. ${goal} What must the jet speed be?`,
        givens: [[q.go + ' V₀', V0, 'm/s'], ...(key === 'fan' ? [] : [['thrust F', F, 'kN']]), ['propulsive efficiency', n, '%']], steps: [sX, sV],
        ask: 'Jet speed Vj', ans: Vj, unit: 'm/s', via: c => [V0 * c(c(2 / N) - 1), V0 * c(2 / N) - V0, c(c(2 * V0) / N) - V0],
        traps: [[x, 'That is the ratio of the speeds. Multiply it by V₀.'], [V0 * 2 / N, 'Take away 1 from 2/ηp before you multiply.'], [V0 / N, 'The formula is 2/(1 + Vj/V₀): undo it step by step.'], [V0 * N, 'The jet must be faster than the machine, or there is no push.'], [Vj - V0, 'That is the speed gained. Add V₀ for the jet speed.'], [V0 * (2 / n - 1), 'Turn the percentage into a fraction first.']],
        hints: ['Start from ηp = 2/(1 + Vj/V₀).', 'Turn it over: 1 + Vj/V₀ = 2/ηp.', key === 'fan' ? 'So Vj = V₀ × (2/ηp − 1).' : 'So Vj = V₀ × (2/ηp − 1). The thrust is not needed for this.'],
        sense: `Check it forwards: 2 ÷ (1 + ${sig(Vj)} ÷ ${sig(V0)}) = ${sig(N)}. The jet is faster than the machine, as it must be.` }; }
    const F = key === 'fan' ? span(r, 20, 45, 0.1) : span(r, ...d.F, boat ? 0.5 : 0.1), dV = Vj - V0, M = 1000 * F / dV;
    return { m: 'flow', ctx: `${who} must make ${sig(F)} kN at ${sig(V0)} m/s. ${goal} How many kilograms of ${q.fluid} must it move each second?`,
      givens: [['thrust F', F, 'kN'], [q.go + ' V₀', V0, 'm/s'], ['propulsive efficiency', n, '%']],
      steps: [sX, { ...sV, traps: [[V0 * 2 / N, 'Take away 1 from 2/ηp first.']] }, { label: 'Flow = thrust ÷ (Vj − V₀)', show: `${sig(F)} × 1,000 N ÷ (${sig(Vj)} − ${sig(V0)}) m/s`, v: M, unit: 'kg/s', via: c => [1000 * F / c(c(Vj) - V0)], traps: [[1000 * F / Vj, 'Thrust is ṁ(Vj − V₀): divide by the speed gained.'], [F / dV, 'Turn kN into N: × 1,000.']] }],
      ask: `${boat ? 'Water' : 'Air'} flow ṁ`, ans: M, unit: 'kg/s', via: c => [1000 * F / c(c(V0 * c(c(2 / N) - 1)) - V0), 1000 * F / c(V0 * c(c(2 / N) - 2))],
      traps: [[1000 * F / Vj, 'Thrust is ṁ(Vj − V₀): divide by the speed gained, not the whole jet speed.'], [M / 1000, 'Turn kN into N: × 1,000.'], [1000 * F / V0, 'Divide by the speed the jet gains, Vj − V₀.'], [1000 * F / (V0 * 2 / N), 'The jet speed is V₀ × (2/ηp − 1). Subtract V₀ from that for the speed gained.'], [1000 * F / x, 'That divides by the speed ratio. Find the jet speed first, then Vj − V₀.']],
      hints: ['First the jet speed: Vj = V₀ × (2/ηp − 1).', 'Then thrust = ṁ(Vj − V₀), so ṁ = F ÷ (Vj − V₀).', 'Use newtons: 1 kN = 1,000 N.'],
      sense: `Each kilogram gains only ${sig(dV, 3)} m/s. ${{ fan: 'A gentle push on a lot of air: that is why the fan is wide.', prop: 'A propeller moves a lot of air very gently.', boat: 'Water is about 800 times as dense as air, so even this much fits through a small nozzle.' }[key]}` };
  }
};

/* ---------- c3.derive: rearrange and derive ---------- */
/* what the box's one-letter names stand for, beside every question that has one (the page's own line lists the letters, not their meaning) */
const inBox = p => { const N = { n: p.n, W: 'the fuel flow', m: 'the mass flow ṁ', k: 'Vj/V₀' }, a = Object.keys(N).filter(x => x in p.vars).map(x => `${x} for ${N[x]}`); return a.length ? ` <span class="fkey">In the box, type ${K.LP.andList(a)}.</span>` : ''; };
let tries = 0;
S['c3.derive'] = {
  title: 'Rearrange and derive (formulas)', unit: 'c3', kind: 'formula',
  methodMiss: 'Check it line by line on the scratch pad. Then test it: put easy numbers into your formula and into the first line. The two must agree.',
  gen(r, o) {
    /* nn: a thermal or an overall efficiency, np: a propulsive one */
    const V = { V0: [200, 260], Vj: [300, 650] }, nn = [0.3, 0.45], np = [0.55, 0.9], G = { F: [10, 70], m: [40, 450], H: [40, 50], W: [0.2, 1.4], n: nn };
    /* m is the method, so a worked example and the learner's formula are solved the same way: solve (rearrange), alg (write it from the
       definitions), sub (substitute, then cancel). The runtime opens a formula skill with { first: false } and no solo or proof:
       that first pair is always two plain rearrangements. */
    const items = [
      { m: 'solve', ctx: 'An engine makes a thrust F at a flight speed V₀. Its fuel gives H for each kilogram, and its overall efficiency is n. All are in basic SI units. Write the fuel it burns each second.', n: 'the overall efficiency ηo', ask: 'Fuel flow =', expr: 'F*V0/(n*H)', vars: { F: G.F, V0: V.V0, n: nn, H: G.H },
        traps: [['F*V0*n/H', 'Your formula gives a poorer engine less fuel. It needs more: divide by the efficiency.'], ['F*V0/H', 'That turns all the fuel’s power into push. Only the share n pushes.'], ['n*H/(F*V0)', 'Inverted: more thrust needs more fuel, so F goes on top.'], ['F/(n*H)', 'Thrust power is thrust × flight speed.']], hints: ['n = thrust power ÷ fuel power = F V₀ ÷ (fuel flow × H).'],
        work: ['n = F × V₀ ÷ (fuel flow × H)', 'Multiply by fuel flow, divide by n: fuel flow = F × V₀ ÷ (n × H)'], show: 'F × V₀/(n × H)' },
      { m: 'solve', ctx: 'An engine burns W kilograms of fuel a second, and each gives H. Its overall efficiency is n and it flies at V₀. All are in basic SI units. Write its thrust F.', n: 'the overall efficiency ηo', ask: 'F =', expr: 'n*W*H/V0', vars: { n: nn, W: G.W, H: G.H, V0: V.V0 },
        traps: [['W*H/V0', 'Only the share n of the fuel’s power pushes.'], ['n*W*H*V0', 'Power is force × speed, so force is power ÷ speed.'], ['W*H/(n*V0)', 'The aircraft gets less than the fuel gives: multiply by n.'], ['n*W*H', 'That is the thrust power. Divide it by the flight speed.']], hints: ['Thrust power is F V₀, and it is the share n of the fuel’s power W H.'],
        work: ['F × V₀ = n × W × H', 'Divide by V₀: F = n × W × H ÷ V₀'], show: 'F = n × W × H/V₀' },
      { m: 'solve', ctx: 'For one jet, propulsive efficiency is n = 2V₀/(Vj + V₀). Write the jet speed Vj.', n: 'the propulsive efficiency ηp', ask: 'Vj =', expr: 'V0*(2/n - 1)', vars: { V0: V.V0, n: np },
        traps: [['2*V0/n', 'That is Vj + V₀. Take V₀ away.'], ['V0*(2/n + 1)', 'V₀ moves across with a minus sign.'], ['2*V0*n - V0', 'To free Vj + V₀, divide 2V₀ by n.'], ['V0*(1 - 2/n)', 'The signs are the wrong way round: that is below zero.']], hints: ['Multiply by (Vj + V₀) and divide by n: Vj + V₀ = 2V₀/n.'],
        work: ['n = 2V₀/(Vj + V₀)', 'So Vj + V₀ = 2V₀/n', 'Vj = 2V₀/n − V₀ = V₀(2/n − 1)'], show: 'Vj = V₀(2/n − 1): you use this in the design task.' },
      { m: 'solve', easy: true, ctx: 'One jet makes a thrust F = ṁ(Vj − V₀). Write the air flow ṁ.', ask: 'ṁ =', expr: 'F/(Vj - V0)', vars: { F: G.F, ...V },
        traps: [['F/Vj', 'Divide by the speed gained, Vj − V₀.'], ['(Vj - V0)/F', 'Inverted: more thrust needs more air.'], ['F/Vj - V0', 'Brackets: divide by the whole difference (Vj − V₀).']], hints: ['Divide both sides by (Vj − V₀).'],
        work: ['F = ṁ(Vj − V₀)', 'Divide by (Vj − V₀): ṁ = F/(Vj − V₀)'], show: 'ṁ = F/(Vj − V₀)' },
      { m: 'alg', ctx: 'A jet is given the power ½ṁ(Vj² − V₀²). The part ṁ(Vj − V₀)V₀ pushes. Write the power left in the wake.', ask: 'Wake power =', expr: 'm*(Vj - V0)^2/2', vars: { m: G.m, ...V },
        traps: [['m*(Vj^2 - V0^2)/2', 'That is all the power added. Take away the part that pushes.'], ['m*(Vj - V0)*V0', 'That is the part that pushes. The wake is the rest.'], ['m*(Vj - V0)^2', 'Nearly: kinetic energy has a half in it.'], ['m*Vj^2/2', 'Seen from still air, the wake moves at Vj − V₀, not at Vj.']], hints: ['Added minus thrust power. Take ½ṁ(Vj − V₀) outside a bracket.'],
        work: ['½ṁ(Vj − V₀)(Vj + V₀) − ṁ(Vj − V₀)V₀', '= ½ṁ(Vj − V₀)(Vj + V₀ − 2V₀)', '= ½ṁ(Vj − V₀)²'], show: '½ṁ(Vj − V₀)²: the kinetic energy of the wake, seen from still air.' },
      { m: 'alg', ctx: 'An engine burns W kilograms of fuel a second, and each gives H. The share n of that power is added to the air. Write the power that leaves as heat.', n: 'the thermal efficiency ηth', ask: 'Heat =', expr: 'W*H*(1 - n)', vars: { W: G.W, H: G.H, n: nn },
        traps: [['W*H*n', 'That is the power added to the air. The heat is the rest.'], ['W*H - n', 'n is a share: take away n × W × H, not n.'], ['W*H/(1 - n)', 'That is more than the fuel gives. Take a share of it.']], hints: ['The share that leaves as heat is 1 − n.'],
        work: ['Fuel power: W × H', 'Added to the air: n × W × H', 'The rest: W × H × (1 − n)'], show: 'W × H × (1 − n)' },
      { m: 'alg', ctx: 'An engine with one jet has a thermal efficiency n. Its speeds are Vj and V₀. Write its overall efficiency.', n: 'the thermal efficiency ηth', ask: 'Overall efficiency =', expr: 'n*2*V0/(Vj + V0)', vars: { n: nn, ...V },
        traps: [['n + 2*V0/(Vj + V0)', 'One job follows the other: multiply the two shares.'], ['n*V0/(Vj + V0)', 'Propulsive efficiency has a 2 on top.'], ['2*V0/(Vj + V0)/n', 'You divided by n. A share of a share is a product.'], ['n*(Vj + V0)/(2*V0)', 'The propulsive part is inverted.'], ['2*V0/(Vj + V0)', 'That is the second job only. Multiply by n.']], hints: ['Overall = thermal × propulsive, and propulsive = 2V₀/(Vj + V₀).'],
        work: ['Propulsive: 2V₀/(Vj + V₀)', 'Overall = n × 2V₀/(Vj + V₀)'], show: '2 × n × V₀/(Vj + V₀)' },
      { m: 'alg', ctx: 'A jet makes a thrust F = ṁ(Vj − V₀), and is given the power ½ṁ(Vj² − V₀²). Write that power using only F, Vj and V₀.', ask: 'Power added =', expr: 'F*(Vj + V0)/2', vars: { F: G.F, ...V },
        traps: [['F*(Vj - V0)/2', 'Split the squares: (Vj − V₀)(Vj + V₀). The difference went into F, so the sum is left.'], ['F*(Vj + V0)', 'Keep the half.'], ['F*V0', 'That is the thrust power. The power added is larger.'], ['F*Vj', 'Thrust times the average of the two speeds, not times the jet speed.']], hints: ['Write Vj² − V₀² as (Vj − V₀)(Vj + V₀), and find F inside it.'],
        work: ['½ṁ(Vj² − V₀²) = ½ × ṁ(Vj − V₀) × (Vj + V₀)', 'ṁ(Vj − V₀) is F', '= F(Vj + V₀)/2'], show: 'F(Vj + V₀)/2: the thrust times the average of the two speeds.' },
      { m: 'sub', ctx: 'Propulsive efficiency is 2V₀/(Vj + V₀). Call the speed ratio k, so Vj = k × V₀. Put that in and simplify: write the efficiency using only k.', ask: 'ηp =', expr: '2/(1 + k)', vars: { k: [1.2, 2.9] },
        traps: [['2/k', 'V₀ below the line leaves a 1: k + 1.'], ['1/(1 + k)', 'Keep the 2 on top.'], ['(1 + k)/2', 'Inverted: the 2 is on top.'], ['2*k/(1 + k)', 'V₀ on top divides to 1, not to k.']], hints: ['The line below becomes k × V₀ + V₀ = V₀(k + 1). Then V₀ cancels.'],
        work: ['2V₀/(k × V₀ + V₀)', '= 2V₀/[V₀(k + 1)]', 'V₀ cancels: 2/(1 + k)'], show: '2/(1 + k): only the ratio of the speeds matters.' },
      { m: 'sub', unfinished, ctx: 'The share left in the wake is ½ṁ(Vj − V₀)² divided by ½ṁ(Vj² − V₀²). Split the squares and simplify: write the share with only Vj and V₀.', ask: 'Share =', expr: '(Vj - V0)/(Vj + V0)', vars: V,
        traps: [['2*V0/(Vj + V0)', 'That is the share that pushes. The wake gets the rest.'], ['(Vj + V0)/(Vj - V0)', 'Inverted: that is more than 1, and a share cannot be.'], ['(Vj - V0)/Vj', 'Below the line, the sum Vj + V₀ is left.'], ['Vj - V0/(Vj + V0)', 'Brackets: put (Vj − V₀) in brackets.']], hints: ['Below the line: (Vj − V₀)(Vj + V₀). One (Vj − V₀) cancels.'],
        work: ['½ṁ cancels, and Vj² − V₀² splits: (Vj − V₀)² ÷ [(Vj − V₀)(Vj + V₀)]', 'One (Vj − V₀) cancels: (Vj − V₀)/(Vj + V₀)'], show: '(Vj − V₀)/(Vj + V₀): add 2V₀/(Vj + V₀) and you get 1.' },
      { m: 'sub', unfinished, ctx: 'Compare what is wasted with what pushes: divide the wake’s power ½ṁ(Vj − V₀)² by the thrust power ṁ(Vj − V₀)V₀. Simplify.', ask: 'Wake ÷ thrust power =', expr: '(Vj - V0)/(2*V0)', vars: V,
        traps: [['(Vj - V0)/V0', 'Keep the half.'], ['2*V0/(Vj - V0)', 'Inverted: the wake goes on top.'], ['(Vj - V0)/2', 'The V₀ below the line stays.'], ['(Vj - V0)/2*V0', 'Brackets: divide by all of (2V₀).']], hints: ['ṁ and one (Vj − V₀) are above and below the line.'],
        work: ['½ṁ(Vj − V₀)² ÷ [ṁ(Vj − V₀)V₀]', 'ṁ and one (Vj − V₀) cancel: ½(Vj − V₀)/V₀', '= (Vj − V₀)/(2V₀)'], show: '(Vj − V₀)/(2V₀): the faster the jet, the more is wasted for each unit of push.' },
      { m: 'sub', ctx: 'A jet must make a thrust F = ṁ(Vj − V₀) at a propulsive efficiency n, which needs Vj = V₀(2/n − 1). Put that in: write the air flow ṁ using F, V₀ and n.', n: 'the propulsive efficiency ηp', ask: 'ṁ =', expr: 'F/(V0*(2/n - 2))', vars: { F: G.F, V0: V.V0, n: np },
        traps: [['F/(V0*(2/n - 1))', 'That divides by Vj. The thrust needs Vj − V₀, so take one more V₀ away.'], ['F*V0*(2/n - 2)', 'Divide the thrust by the speed gained.'], ['F/(2/n - 2)', 'The V₀ stays: the speed gained is V₀(2/n − 2).']], hints: ['Vj − V₀ = V₀(2/n − 1) − V₀ = V₀(2/n − 2).'],
        work: ['Vj − V₀ = V₀(2/n − 1) − V₀ = V₀(2/n − 2)', 'ṁ = F ÷ (Vj − V₀) = F/[V₀(2/n − 2)]'], show: 'ṁ = F/[V₀(2/n − 2)]: as n gets close to 1, the air flow grows without limit.' }
    ];
    items.forEach(p => { p.ctx += inBox(p); });
    { const i = kind('c3.derive', items); if (i >= 0) { K.LASTV = 'c3.derive:' + i; K.LASTN = items.length; return items[i]; } }   // a running mission chooses first
    if (o && o.first === false && !o.solo && !o.proof) { const i = Math.floor(Math.random() * 3); K.LASTV = 'c3.derive:' + i; K.LASTN = items.length; return items[i]; }
    /* the opening rearrangements are done: the next guided formula is the shortest one that cancels (V₀, with k), before the harder ones */
    const J = window.JetPractice; if (o && o.proof && !o.solo && J && J.skill && ++tries % 100 < 60) {   /* the page draws up to 60 times for one problem; when it looks for another type it draws on, and gets it */ const d = J.skill('c3.derive'), i = items.findIndex(p => p.expr === '2/(1 + k)'); if (!(d.recent || []).some(v => +String(v).split(':').pop() >= 4)) { K.LASTV = 'c3.derive:' + i; K.LASTN = items.length; return items[i]; } }
    return pv('c3.derive', items, o);
  }
};

/* ---------- exam depth (the unit page's optional part 5; it does not count for mastery) ----------
   Two jets, every kilogram counted. Vc, Vb: core and bypass jet speeds once spread out; c: a rounding, so `via` can work each
   box as a learner does, from the boxes above it and straight from the printed data. */
const isa = h => { const T = 288.15 - 0.0065 * h; return { a: Math.sqrt(K.gam * 287.05 * T), T, p: 101325 * (T / 288.15) ** 5.2559 }; };
/* net thrust, N, and power added, W, of two jets: whole flows (leaving minus arriving), or stream by stream */
const push2 = (c, q, Vb) => [c(q.mj * q.Vc) + c(q.mb * Vb) - c((q.W || q.mc + q.mb) * q.V0), c(c(q.mj * q.Vc) - c(q.mc * q.V0)) + c(q.mb * c(Vb - q.V0))].map(c);
const gain2 = (c, q, Vb) => [c(q.mj * q.Vc * q.Vc / 2) + c(q.mb * Vb * Vb / 2) - c((q.mc + q.mb) * q.V0 * q.V0 / 2), c(c(q.mj * q.Vc * q.Vc / 2) - c(q.mc * q.V0 * q.V0 / 2)) + c(q.mb * c(c(Vb * Vb) - c(q.V0 * q.V0)) / 2)].map(c);
const cross = (a, b, fn) => a.flatMap(x => b.map(y => fn(x, y)));
const only = v => [[100 - v, 'That is the share that is lost. Take it from 100 %.'], [v / 100, 'That is the fraction. Multiply by 100 for a percentage.']];
S['c3.exam'] = {
  title: 'Exam question: a turbofan, from its data to three efficiencies', short: 'Turbofan, full question', unit: 'c3', depth: true,
  gen(r, o) {
    const m = pv('c3.exam', ['choked', 'back'], o), H = HV(r), id = v => v, hv = ['heating value H', H, 'MJ/kg'];
    if (m === 'choked') {   // the bypass jet from a fan pressure ratio, its nozzle at the speed of sound; the area then follows from the flow
      const at = isa(span(r, 10000, 11000, 100)), M = span(r, 0.78, 0.84, 0.01), V0 = Math.round(M * at.a), p0 = g4(at.p / 1000), PR = span(r, 1.42, 1.6, 0.01), Tt = at.T * (1 + 0.2 * M * M), T19 = Tt * (1 + (PR ** (1 / 3.5) - 1) / 0.9) / 1.2;
      const V19 = Math.round(Math.sqrt(1.4 * 287.05 * T19)), p = g4(at.p / 1000 * (1 + 0.2 * M * M) ** 3.5 * PR * 0.98 / 1.89293), mc = span(r, 20, 42, 0.5), mb = Math.round(mc * span(r, 6, 11, 0.1)), A = figs(3)(mb * 287.05 * T19 / (p * 1000) / V19);
      const X = A * (p - p0) * 1000, Vb = V19 + X / mb, Vc = Math.round(Vb / span(r, 0.76, 0.86, 0.01)), th0 = span(r, 0.42, 0.47, 0.002), w = figs(3)((mc * (Vc * Vc - V0 * V0) + mb * (Vb * Vb - V0 * V0)) / 2e6 / th0 / H), q = { V0, mc, mb, mj: mc + w, Vc };
      const F = push2(id, q, Vb)[0], P = gain2(id, q, Vb)[0], Q = w * H * 1e6, T = F * V0, th = 100 * P / Q, pr = 100 * T / P, ov = 100 * T / Q, W = mc + mb, F9 = push2(id, q, V19)[0], P9 = gain2(id, q, V19)[0], ram = W * V0 * V0 / 2;
      const eff = c => [c(V19 + c(c(X) / mb)), c(c(c(mb * V19) + c(X)) / mb)], Fs = c => [...eff(c).flatMap(v => push2(c, q, v)), c(c(q.mj * Vc) + c(mb * V19) + c(X) - c(W * V0))], Ps = c => eff(c).flatMap(v => gain2(c, q, v)), noP = 'The bypass jet still has pressure to spend. Add the pressure thrust, (p − p₀)A.';
      return { multi: true, m: 'choked', ctx: `<strong>Exam question.</strong> A turbofan flies at ${sig(V0)} m/s, where the outside air is at ${sig(p0)} kPa. Its core takes in ${sig(mc)} kg/s of air and burns ${sig(w)} kg/s of fuel at ${sig(H)} MJ/kg. Air and fuel leave the core together at ${sig(Vc)} m/s, already spread out to the outside pressure. The bypass duct takes in ${sig(mb)} kg/s. Its nozzle is choked: the jet leaves at ${sig(V19)} m/s and ${sig(p)} kPa, through an area of ${sig(A)} m². Count the bypass jet at its effective speed: its whole push divided by its flow. Find the net thrust, then the thermal, propulsive and overall efficiency.`,
        givens: [['flight speed V₀', V0, 'm/s'], ['outside pressure p₀', p0, 'kPa'], ['core air flow ṁc', mc, 'kg/s'], ['fuel flow ṁf', w, 'kg/s'], hv, ['core jet speed Vc', Vc, 'm/s'], ['bypass air flow ṁb', mb, 'kg/s'], ['bypass nozzle speed', V19, 'm/s'], ['bypass nozzle pressure p', p, 'kPa'], ['bypass nozzle area A', A, 'm²']],
        steps: [{ label: 'Effective bypass jet speed, Vb', show: `${sig(V19)} + (${sig(p)} − ${sig(p0)}) × 1,000 × ${sig(A)} ÷ ${sig(mb)}`, v: Vb, unit: 'm/s', via: eff, traps: [[V19, 'That is the speed at the nozzle. The jet still has pressure to spend: add (p − p₀)A ÷ ṁb.'], [V19 + p * 1000 * A / mb, 'Only the pressure above the outside air pushes: use p − p₀.']] },
          { label: 'Net thrust, jets − arriving air', key: true, show: `(${sig(q.mj)} × ${sig(Vc)} + ${sig(mb)} × ${sig(Vb)} − ${sig(W)} × ${sig(V0)}) ÷ 1,000`, v: F / 1000, unit: 'kN', via: c => [...push2(c, q, c(Vb)), ...Fs(c)].map(x => x / 1000), traps: [[F9 / 1000, noP], [(F + W * V0) / 1000, 'Subtract what the air arrived with, (ṁc + ṁb)V₀.'], [F, 'That is in newtons. Divide by 1,000 for kN.'], [(F + mb * V0) / 1000, 'The bypass air arrived with V₀ too. Subtract it for both flows.']] },
          { label: 'Power added, jets − arriving air', show: `½ × (${sig(q.mj)} × ${sig(Vc)}² + ${sig(mb)} × ${sig(Vb)}² − ${sig(W)} × ${sig(V0)}²) ÷ 1,000,000`, v: P / 1e6, unit: 'MW', via: c => [...gain2(c, q, c(Vb)), ...Ps(c)].map(x => x / 1e6), traps: [[P9 / 1e6, 'That uses the speed at the nozzle. Use the effective speed, or the power in the pressure is lost.'], [(P + ram) / 1e6, 'Subtract what the air arrived with, ½(ṁc + ṁb)V₀².'], [2 * P / 1e6, 'Kinetic energy has a half in it.']] },
          { label: 'Thermal efficiency', key: true, show: `${sig(P / 1e6)} ÷ (${sig(w)} × ${sig(H)}) × 100`, v: th, unit: '%', via: c => [c(P), ...Ps(c)].map(x => 100 * x / c(Q)), traps: [[100 * P9 / Q, 'That uses the bypass speed at the nozzle. Use the effective speed.'], [ov, 'That is the overall efficiency. Thermal efficiency uses the power added.'], [100 * (P + ram) / Q, 'Subtract the power the air arrived with.'], [2 * th, 'Kinetic energy has a half in it.'], ...only(th)] },
          { label: 'Propulsive efficiency', key: true, show: `${sig(F / 1000)} × ${sig(V0)} ÷ 1,000 ÷ ${sig(P / 1e6)} × 100`, v: pr, unit: '%', via: c => [100 * c(c(F) * V0) / c(P), ...cross(Fs(c), Ps(c), (x, y) => 100 * c(x * V0) / y)], traps: [[100 * T / P9, 'More than the power added cannot push. Count the bypass jet at its effective speed.'], [200 * V0 / (V0 + Vb), 'That is the bypass jet alone. Use the thrust and the power of both jets.'], [200 * V0 / (V0 + Vc), 'That is the core jet alone. Use the thrust and the power of both jets.'], ...only(pr)] },
          { label: 'Overall efficiency', key: true, show: `${sig(th / 100)} × ${sig(pr / 100)} × 100`, v: ov, unit: '%', via: c => [c(th) * c(pr) / 100, 100 * c(c(F) * V0) / c(Q)] }],
        ask: 'Overall efficiency', ans: ov, unit: '%', via: c => [...Fs(c).map(x => 100 * c(x * V0) / c(Q)), ...cross(Fs(c), Ps(c), (x, y) => c(100 * y / c(Q)) * c(100 * c(x * V0) / y) / 100)],
        traps: [[100 * F9 * V0 / Q, noP], [(th + pr) / 2, 'That is the average. One job follows the other: multiply.'], [th + pr, 'One job follows the other: multiply, do not add.'], [100 * (F + W * V0) * V0 / Q, 'Use the net thrust: subtract what the air arrived with.'], ...only(ov)],
        hints: ['The bypass jet’s whole push is ṁb × its nozzle speed + (p − p₀)A. Divide by ṁb for its effective speed Vb.', 'Net thrust: (ṁc + ṁf)Vc + ṁbVb − (ṁc + ṁb)V₀. The power added has the same three parts, each ½ṁV².', 'Then three ratios of three powers: fuel power, power added, thrust power.'],
        sense: `The pressure adds ${sig(X / 1000, 3)} kN, or ${sig(Vb - V19, 3)} m/s to the bypass jet. The ${sig(100 - ov, 3)} % that is lost leaves as heat (${sig(100 - th, 3)} %) and in the wake (${sig(th - ov, 3)} %).` }; }
    /* back: from the fuel to the size of the engine */
    const V0 = span(r, 228, 250, 1), B = span(r, 6, 11, 0.1), Vb = Math.round(V0 * span(r, 1.3, 1.42, 0.005)), Vc = Math.round(Vb / span(r, 0.76, 0.86, 0.01)), n = pc(span(r, 0.41, 0.47, 0.002)), w = span(r, 0.35, 0.8, 0.005), Q = +(w * H).toFixed(9) * 1e6, P = Q * n / 100, e = (Vc * Vc + B * Vb * Vb - (1 + B) * V0 * V0) / 2, mc = (P - w * Vc * Vc / 2) / e, W = mc * (1 + B), q = { V0, mc, mb: B * mc, mj: mc + w, Vc };
    const F = push2(id, q, Vb)[0], T = F * V0, pr = 100 * T / P, ov = pr * n / 100, m1 = c => { const top = c(c(c(Q) * n / 100) - c(w * Vc * Vc / 2)); return [c(top / c(c(c(Vc * Vc) + c(B * Vb * Vb) - c((1 + B) * V0 * V0)) / 2)), c(top / c(c(Vc * Vc / 2) + c(B * Vb * Vb / 2) - c((1 + B) * V0 * V0 / 2)))]; };
    const Fof = (c, x) => [0, x * (1 + B)].flatMap(W1 => push2(c, { V0, mc: x, mb: c(B * x), W: W1, mj: x + w, Vc }, Vb)), Fs = c => m1(c).flatMap(x => Fof(c, x));
    return { multi: true, m: 'back', ctx: `<strong>Exam question.</strong> A turbofan flies at ${sig(V0)} m/s. It burns ${sig(w)} kg/s of fuel at ${sig(H)} MJ/kg, with a thermal efficiency of ${sig(n)} %. Its bypass ratio is ${sig(B)}: for each kilogram of air through the core, ${sig(B)} kg go round it. Once spread out to the outside pressure, the core jet moves at ${sig(Vc)} m/s and the bypass jet at ${sig(Vb)} m/s. The fuel’s mass leaves with the core jet. Find the whole air flow, the net thrust, and the propulsive and overall efficiency.`,
      givens: [['flight speed V₀', V0, 'm/s'], ['fuel flow ṁf', w, 'kg/s'], hv, ['thermal efficiency', n, '%'], ['bypass ratio', B, ''], ['core jet speed Vc', Vc, 'm/s'], ['bypass jet speed Vb', Vb, 'm/s']],
      steps: [{ label: 'Power added = ηth × fuel power', show: `${sig(n / 100)} × ${sig(w)} × ${sig(H)}`, v: P / 1e6, unit: 'MW', via: c => [c(Q / 1e6) * n / 100], traps: [[Q / 1e6, 'That is the fuel’s power. The air gains the share ηth of it.'], [Q / 1e4 / n, 'The air gains less than the fuel gives: multiply by ηth.']] },
        { label: 'Power for each kg/s of core air, with its bypass air', show: `½ × (${sig(Vc)}² + ${sig(B)} × ${sig(Vb)}² − ${sig(1 + B)} × ${sig(V0)}²) ÷ 1,000`, v: e / 1000, unit: 'kW', via: c => [c(c(Vc * Vc) + c(B * Vb * Vb) - c((1 + B) * V0 * V0)) / 2000, (c(Vc * Vc / 2) + c(B * Vb * Vb / 2) - c((1 + B) * V0 * V0 / 2)) / 1000], traps: [[2 * e / 1000, 'Kinetic energy has a half in it.'], [(Vc * Vc + B * Vb * Vb) / 2000, 'Subtract what the air arrived with, ½(1 + bypass ratio)V₀².']] },
        { label: 'Whole air flow', key: true, show: `The fuel’s own mass leaves with the core jet and takes ½ṁfVc² of the power. The rest is for the air.<br>Divide it by the power for each kg/s of core air, and you have the core’s air flow. Times 1 + bypass ratio, that is the whole air flow:<br>(${sig(P / 1000)} − ½ × ${sig(w)} × ${sig(Vc)}² ÷ 1,000) ÷ ${sig(e / 1000)} × ${sig(1 + B)}`, v: W, unit: 'kg/s', via: c => [c(c(P) - c(w * Vc * Vc / 2)) / c(e) * (1 + B), ...m1(c).map(x => x * (1 + B))], traps: [[mc, 'That is the core’s air alone. The bypass adds its share: multiply by 1 + bypass ratio.'], [B * mc, 'That is the bypass air alone. Add the core’s air.'], [(Q - w * Vc * Vc / 2) / e * (1 + B), 'That uses all of the fuel’s power. The air gains the share ηth of it.'], [2 * (P - w * Vc * Vc / 2) / ((Vc * Vc + B * Vb * Vb)) * (1 + B), 'Subtract what the air arrived with, ½(1 + bypass ratio)V₀² for each kg/s of core air.']] },
        { label: 'Net thrust, jets − arriving air', key: true, show: `(${sig(q.mj)} × ${sig(Vc)} + ${sig(q.mb)} × ${sig(Vb)} − ${sig(W)} × ${sig(V0)}) ÷ 1,000`, v: F / 1000, unit: 'kN', via: c => [...Fof(c, c(c(W) / (1 + B))), ...Fs(c)].map(x => x / 1000), traps: [[(F + W * V0) / 1000, 'Subtract what the air arrived with, (ṁc + ṁb)V₀.'], [F, 'That is in newtons. Divide by 1,000 for kN.']] },
        { label: 'Propulsive efficiency', key: true, show: `${sig(F / 1000)} × ${sig(V0)} ÷ 1,000 ÷ ${sig(P / 1e6)} × 100`, v: pr, unit: '%', via: c => [100 * c(c(F) * V0) / c(P), ...Fs(c).map(x => 100 * c(x * V0) / c(c(Q) * n / 100))], traps: [[200 * V0 / (V0 + Vb), 'That is the bypass jet alone. Use the thrust and the power of both jets.'], [200 * V0 / (V0 + Vc), 'That is the core jet alone. Use the thrust and the power of both jets.'], ...only(pr)] },
        { label: 'Overall efficiency', key: true, show: `${sig(n / 100)} × ${sig(pr / 100)} × 100`, v: ov, unit: '%', via: c => [n * c(pr) / 100, 100 * c(c(F) * V0) / c(Q)] }],
      ask: 'Overall efficiency', ans: ov, unit: '%', via: c => Fs(c).flatMap(x => [100 * c(x * V0) / c(Q), n * c(100 * c(x * V0) / c(c(Q) * n / 100)) / 100]),
      traps: [[(n + pr) / 2, 'That is the average. One job follows the other: multiply.'], [n + pr, 'One job follows the other: multiply, do not add.'], [100 * n / pr, 'You divided. A share of a share is a product.'], ...only(ov)],
      hints: ['The fuel and ηth give the power added. The speeds say how much power each kilogram a second of core air needs, with its bypass air.', 'For 1 kg/s of core air: ½[Vc² + B × Vb² − (1 + B)V₀²], where B is the bypass ratio. The fuel’s own mass takes ½ṁfVc² first.', 'With the air flow known, thrust is (ṁc + ṁf)Vc + ṁbVb − (ṁc + ṁb)V₀.'],
      sense: `That is ${sig(mc, 3)} kg/s through the core and ${sig(B * mc, 3)} kg/s round it. The propulsive efficiency lies between the core jet’s own ${sig(200 * V0 / (V0 + Vc), 3)} % and the bypass jet’s ${sig(200 * V0 / (V0 + Vb), 3)} %.` };
  }
};
/* the best split. The core gas can give the power E. The core jet carries ½ṁcVc² of it; the rest goes to the fan, and the share N of
   that reaches the bypass air, which gains ½ṁb(Vb² − V₀²). Extra push for extra power is 1/Vc in the core jet and N/Vb in the
   bypass jet, so the thrust is greatest at Vb = N × Vc. The fuel's mass is ignored here, as the problem says. */
S['c3.split'] = {
  title: 'Exam question: the best split between two jets', short: 'Best split', unit: 'c3', depth: true,
  gen(r, o) {
    const m = pv('c3.split', ['best', 'thrust'], o), id = v => v, V0 = span(r, 225, 250, 1), mc = span(r, 20, 45, 0.5), mb = Math.round(mc * span(r, 5, 11, 0.1)), nt = Math.round(100 * span(r, 0.78, 0.88, 0.01)), N = nt / 100, W = mc + mb, V1 = V0 * span(r, 1.3, 1.45, 0.005) / N, U = mc + N * mb;
    const lead = `<strong>Exam question.</strong> A turbofan flies at ${sig(V0)} m/s. Its core takes in ${sig(mc)} kg/s of air and its bypass duct ${sig(mb)} kg/s. Both jets spread out to the outside pressure, and the fuel’s mass is ignored.`, rule = `Part of the hot gas’s power becomes the core jet’s motion, ½ṁcVc². The rest goes to the fan, and ${sig(nt)} % of that reaches the bypass air.`;
    const G = [['flight speed V₀', V0, 'm/s'], ['core air flow ṁc', mc, 'kg/s'], ['bypass air flow ṁb', mb, 'kg/s'], ['transfer efficiency ηt', nt, '%']], equal = 'That gives both jets the same speed. The way to the fan loses some power, so the best bypass jet is slower: Vb = ηt × Vc.', turned = 'Vb and Vc are the wrong way round: the best bypass jet is the slower one, Vb = ηt × Vc.';
    if (m === 'best') {
      const E = g4((mc * V1 * V1 / 2 + mb * (N * N * V1 * V1 - V0 * V0) / 2 / N) / 1e6), Z = 2e6 * E + mb * V0 * V0 / N, Vc = Math.sqrt(Z / U), Vb = N * Vc, q = { V0, mc, mb, mj: mc, Vc }, F = push2(id, q, Vb)[0], P = gain2(id, q, Vb)[0], pr = 100 * F * V0 / P;
      const vc = c => [c(Math.sqrt(c(c(2e6 * E + c(mb * V0 * V0 / N)) / c(U)))), c(Math.sqrt(c(c(1e6 * E + c(mb * V0 * V0 / 2 / N)) / c(U / 2))))], w2 = (c, x) => ({ ...q, Vc: x }), Fs = c => vc(c).flatMap(x => push2(c, w2(c, x), c(N * x))), FP = c => vc(c).flatMap(x => cross(push2(c, w2(c, x), c(N * x)), gain2(c, w2(c, x), c(N * x)), (a, b) => 100 * c(a * V0) / b));
      return { multi: true, m: 'best', ctx: `${lead} The hot gas in the core can give ${sig(E)} MW. ${rule} The power is split so that the thrust is as large as it can be. Find the two jet speeds, the net thrust and the propulsive efficiency.`,
        givens: [...G, ['power of the hot gas', E, 'MW']],
        steps: [{ label: 'Core jet speed Vc', key: true, show: `Make a jet faster by a little, dV: its push grows by ṁ × dV and its power by ṁV × dV. So one more watt in the core jet gives 1/Vc of push.<br>Send that watt to the fan, and only ηt of it arrives: it gives ηt/Vb.<br>The split is best when moving a watt gains nothing: 1/Vc = ηt/Vb, so Vb = ηt × Vc.<br>Put that into E = ½ṁcVc² + ½ṁb(Vb² − V₀²)/ηt, and solve for Vc:<br>√[(2 × ${sig(E)} × 1,000,000 + ${sig(mb)} × ${sig(V0)}² ÷ ${sig(N)}) ÷ (${sig(mc)} + ${sig(N)} × ${sig(mb)})]`, v: Vc, unit: 'm/s', via: vc, traps: [[Math.sqrt(Z / (mc + mb / N)), equal], [Math.sqrt(Z / (mc + mb / N ** 3)), turned], [Math.sqrt(2e6 * E / U), 'The bypass air arrives with V₀ already. The fan only pays for the gain, ½ṁb(Vb² − V₀²).']] },
          { label: 'Bypass jet speed Vb', key: true, show: `${sig(N)} × ${sig(Vc)}`, v: Vb, unit: 'm/s', via: c => [N * c(Vc), ...vc(c).map(x => N * x)], traps: [[Math.sqrt(Z / (mc + mb / N)), equal], [Vc / N, turned]] },
          { label: 'Net thrust of both jets', key: true, show: `(${sig(mc)} × (${sig(Vc)} − ${sig(V0)}) + ${sig(mb)} × (${sig(Vb)} − ${sig(V0)})) ÷ 1,000`, v: F / 1000, unit: 'kN', via: c => [...push2(c, w2(c, c(Vc)), c(Vb)), ...Fs(c)].map(x => x / 1000), traps: [[(F + W * V0) / 1000, 'Subtract what the air arrived with, (ṁc + ṁb)V₀.'], [F, 'That is in newtons. Divide by 1,000 for kN.']] },
          { label: 'Power added to both flows', show: `½ × (${sig(mc)} × (${sig(Vc)}² − ${sig(V0)}²) + ${sig(mb)} × (${sig(Vb)}² − ${sig(V0)}²)) ÷ 1,000,000`, v: P / 1e6, unit: 'MW', via: c => gain2(c, w2(c, c(Vc)), c(Vb)).map(x => x / 1e6), traps: [[2 * P / 1e6, 'Kinetic energy has a half in it.'], [E, 'That is what the hot gas gives. Some is lost on the way to the fan, and the core air arrived with some.']] },
          { label: 'Propulsive efficiency', key: true, show: `${sig(F / 1000)} × ${sig(V0)} ÷ 1,000 ÷ ${sig(P / 1e6)} × 100`, v: pr, unit: '%', via: c => [100 * c(c(F) * V0) / c(P)] }],
        ask: 'Propulsive efficiency', ans: pr, unit: '%', via: FP,
        traps: [[100 * F * V0 / 1e6 / E, 'That divides by the power of the hot gas. Divide by the power added to the two flows.'], [200 * V0 / (V0 + Vb), 'That is the bypass jet alone. Use the thrust and the power of both jets.'], [200 * V0 / (V0 + Vc), 'That is the core jet alone. Use the thrust and the power of both jets.'], ...only(pr)],
        hints: ['A little more power gives a jet an extra push of 1 ÷ its speed for each watt. The fan’s air gets only the share ηt, so the split is best at Vb = ηt × Vc.', 'Power of the hot gas = ½ṁcVc² + ½ṁb(Vb² − V₀²) ÷ ηt. Put in Vb = ηt × Vc and solve for Vc.', 'Then thrust is ṁ(Vj − V₀) for each jet, and power added is ½ṁ(Vj² − V₀²) for each jet.'],
        sense: `The bypass jet is slower than the core jet, by just the share lost on the way to the fan: ${sig(Vb)} ÷ ${sig(Vc)} = ${sig(N)}.` }; }
    const F = figs(3)((U * V1 - W * V0) / 1000), Y = 1000 * F + W * V0, Vc = Y / U, Vb = N * Vc, E = (mc * Vc * Vc / 2 + mb * (Vb * Vb - V0 * V0) / 2 / N) / 1e6;
    const vc = c => [c(c(1000 * F + c(W * V0)) / c(U))], Es = (c, x, y) => [c(mc * x * x / 2) + c(c(mb * c(c(y * y) - c(V0 * V0)) / 2) / N), c(mc * x * x / 2) + c(c(c(mb * y * y / 2) - c(mb * V0 * V0 / 2)) / N)].map(v => v / 1e6);
    return { multi: true, m: 'thrust', ctx: `${lead} It must make ${sig(F)} kN. ${rule} The power is split so that this thrust needs as little of the hot gas’s power as possible. Find the two jet speeds, and the power the hot gas must give.`,
      givens: [...G, ['net thrust F', F, 'kN']],
      steps: [{ label: 'Push of both jets, F + arriving air', show: `${sig(F)} + ${sig(W)} × ${sig(V0)} ÷ 1,000`, v: Y / 1000, unit: 'kN', via: c => [F + c(W * V0 / 1000)], traps: [[W * V0 / 1000, 'That is what the air arrived with. Add the net thrust.']] },
        { label: 'Core jet speed Vc', key: true, show: `The split is best when one more watt gives the same push in both jets: 1/Vc = ηt/Vb, so Vb = ηt × Vc.<br>Both jets together push ṁcVc + ṁbVb = (ṁc + ηt × ṁb) × Vc. So divide the push by ṁc + ηt × ṁb:<br>${sig(Y / 1000)} × 1,000 ÷ (${sig(mc)} + ${sig(N)} × ${sig(mb)})`, v: Vc, unit: 'm/s', via: c => [1000 * c(Y / 1000) / c(U), ...vc(c)], traps: [[Y / W, equal], [Y / (mc + mb / N), turned], [1000 * F / U, 'Net thrust is what the jets push minus what the air arrived with. Add (ṁc + ṁb)V₀ first.']] },
        { label: 'Bypass jet speed Vb', key: true, show: `${sig(N)} × ${sig(Vc)}`, v: Vb, unit: 'm/s', via: c => [N * c(Vc), ...vc(c).map(x => N * x)], traps: [[Y / W, equal], [Vc / N, turned]] },
        { label: 'Power of the hot gas', key: true, show: `(½ × ${sig(mc)} × ${sig(Vc)}² + ½ × ${sig(mb)} × (${sig(Vb)}² − ${sig(V0)}²) ÷ ${sig(N)}) ÷ 1,000,000`, v: E, unit: 'MW', via: c => Es(c, c(Vc), c(Vb)) }],
      ask: 'Power of the hot gas', ans: E, unit: 'MW', via: c => vc(c).flatMap(x => Es(c, x, c(N * x))),
      traps: [[(mc * Vc * Vc + mb * (Vb * Vb - V0 * V0)) / 2e6, 'The fan’s air gets only the share ηt of what is sent. Divide its gain by ηt.'], [(mc * Vc * Vc + mb * (Vb * Vb - V0 * V0) * N) / 2e6, 'The core must send more than the bypass air gets: divide by ηt, do not multiply.'], [(mc * Vc * Vc + mb * Vb * Vb / N) / 2e6, 'The bypass air arrives with V₀ already. The fan only pays for the gain.'], [2 * E, 'Kinetic energy has a half in it.'], [mc * Vc * Vc / 2e6, 'That is the core jet alone. Add what goes to the fan.']],
      hints: ['A little more power gives a jet an extra push of 1 ÷ its speed for each watt. The fan’s air gets only the share ηt, so the split is best at Vb = ηt × Vc.', 'The jets push with ṁcVc + ṁbVb. That is the net thrust plus what the air arrived with, (ṁc + ṁb)V₀.', 'Power of the hot gas = ½ṁcVc² + ½ṁb(Vb² − V₀²) ÷ ηt.'],
      sense: `Of the ${sig(E, 3)} MW, ${sig(mc * Vc * Vc / 2e6, 3)} MW leave as the core jet’s motion and ${sig(E - mc * Vc * Vc / 2e6, 3)} MW go to the fan.` };
  }
};

/* Rounding along the way (the course's one rule; c2's helper): full and 4-figure in-between values are always accepted, by every taught
   route, and so is the result typed to 3 figures. 3-figure in-between values are accepted too, unless that would bring a trap inside 1.5
   times the tolerance, or widen it past 1.2 %: then the tolerance stays and that miss gets its own message. */
const KEEP = 'That is what 3-figure values along the way can give. Keep at least 4 figures until the last step.';
const least = o => Math.max(o.tol || Math.abs(o.ans ?? o.v) * 0.005, s3(o.ans ?? o.v) * 1.001);
/* a value that lies exactly between two roundings may go either way, on a calculator or in the head: try both, in every mix over the first four values */
const ways = (o, n) => Array.from({ length: 16 }, (_, p) => { let i = 0; return o.via(v => figs(n)(v * (p >> (i++ % 4) & 1 ? 1 + 1e-9 : 1 - 1e-9))); }).flat();
const fit = (o, ans) => { const typed = a => a.flatMap(v => [v, figs(4)(v), figs(3)(v * (1 + 1e-9)), figs(3)(v * (1 - 1e-9)), figs(3)(figs(4)(v))]), off = a => Math.max(...a.map(v => Math.abs(v - ans))) * 1.0001;
  const base = Math.max(least(o), off(typed(o.via(v => v))), off(typed(ways(o, 4)))), v3 = typed(ways(o, 3)), wide = Math.max(base, off(v3));
  const tight = wide > Math.max(base, Math.abs(ans) * 0.012) || (o.traps || []).some(([x]) => Math.abs(x - ans) <= 1.51 * wide || Math.abs(figs(3)(x) - ans) <= 1.21 * wide);
  o.tol = tight ? base : wide; o.keep = tight ? [...new Set(v3.map(figs(12)))].filter(v => Math.abs(v - ans) > base).map(v => [v, KEEP]) : []; delete o.via; };
/* no draw where a wrong method gives the right answer: the problem is drawn again here, for the answer and for every guided box. So is one
   where 3-figure working lands nearer a slip than the answer, or reads the same to 3 figures: the learner would be told of a slip they did not make.
   And one where such a value is right to 3 figures and wrong in full: nothing would say why (within 1 %, the page's free note does). `raw` is this output,
   before the runtime touches it (the tests count on it) */
const leaks = p => { const st = p.steps || []; return [p, ...st].some((o, i) => { const a = o.ans ?? o.v, own = o.traps || [], all = i > 1 && i === st.length ? [...own, ...(p.traps || [])] : own; return a !== undefined && (own.some(([t]) => Math.abs(t - a) <= 1.5 * least(o) || Math.abs(figs(3)(t) - a) <= least(o)) || (o.keep || []).some(([v]) => { const n = K.LP.nearestTrap(v, all, o.tol); return !!n && Math.abs(v - n[0]) < Math.abs(v - a) || all.some(([t]) => Math.abs(t - v) < 2 * s3(a)) || Math.abs(figs(3)(v) - a) <= o.tol && !(i > 1 && Math.abs(v - a) <= 0.01 * Math.abs(a)); })); }); };
/* the "keep 4 figures" message is soft: the page gives it only in place of a plain miss, so a right answer, a free note and a named slip
   always come first. It is left out where the value is right once typed to 3 figures
   (check-m1c.mjs, M1C-03). keepAt: every value that misses, for the tests */
const soften = p => { [p, ...(p.steps || [])].forEach(o => { if (o.keep && o.keep.length) { const a = o.ans ?? o.v; o.keepAt = o.keep.map(k => k[0]);
  o.traps = [...(o.traps || []), ...o.keep.filter(([v]) => Math.abs(figs(3)(v) - a) > o.tol).map(([v, m]) => [v, m, { soft: true }])]; } delete o.keep; }); return p; };
Object.values(S).forEach(s => { const g0 = s.gen, one = (r, o) => { const p = g0(r, o); if (p.via) fit(p, p.ans); (p.steps || []).forEach(x => { if (x.via) fit(x, x.v); else x.tol = least(x); });
  const e = (p.steps || []).slice(-1)[0]; if (e) { e.tol = p.tol = Math.max(e.tol, p.tol || 0); [e, p].forEach(x => { if (x.keep) x.keep = x.keep.filter(([v]) => Math.abs(v - p.ans) > p.tol); }); }   /* the last box holds the answer: the page marks it with the answer's tolerance */
  return p; };
  s.gen = s.raw = (r, o) => { let p = one(r, o); const again = q => leaks(q) || Math.abs(q.ans - 3600) <= 2 * s3(3600);   /* 3,600 s in an hour stands in the hints: never the answer */
    if (s.kind !== 'formula' && again(p)) { PIN = +String(K.LASTV).split(':').pop(); try { for (let n = 0; n < 200 && again(p); n++) p = one(r, o); } finally { PIN = null; } } return soften(p); }; });
K.add(S);
/* where the unit's pictures are loaded, a problem shows the figure that fits it, with names and symbols only (`tri` is the runtime's switch for
   `pic`): the fuel's power and its heat; the whole chain; one jet, or two; an old and a wider fan. A formula goes by its letters. On your own (p.own), the one-jet figure names its two powers and leaves their formulas out */
const FIG = p => { const one = p.own ? 'oneOwn' : 'oneStill'; return ({ 'c3.thermal': 'heatStill', 'c3.overall': 'chainStill', 'c3.propulsive': p.m === 'two' ? 'twoStill' : one, 'c3.size': p.m === 'scale' ? 'fansStill' : one, 'c3.derive': p.vars && ('H' in p.vars || 'W' in p.vars) || /^Overall/.test(p.ask) ? 'chainStill' : one }[p.c3] || 'twoStill'); };
Object.keys(S).forEach(id => { const s = window.JetSkills[id], g1 = s.gen; s.pic = p => { const k = FIG({ ...p, c3: id }), P = window.C3P; return matchMedia('(max-width:599px)').matches && P[k + 'S'] || P[k]; }; s.gen = (r, o) => { const p = g1(r, o); if (window.C3P && window.C3P.one) p.tri = true; if (o && (o.solo || o.review)) p.own = true; return p; }; });
})();
