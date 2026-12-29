/* Jet Engine Academy · unit c5 skills (plan v2 §3): what a real squeeze or expansion costs. Loaded after the runtime
   (kit/lesson/skills-runtime.js, which documents the problem format and the rules). Skill ids are frozen once merged.
   One model: constant cp and γ (JetRef const.*), total temperatures. k is the exponent (γ − 1)/γ, given to 4 decimals.
   η is the efficiency of the whole machine (isentropic), e that of one very small step (polytropic).
   gen(r, o): o.first gives the Watch-like machine, for the worked and first guided items. */
(function () {
'use strict';
const K = window.JetSkillsRT;
const { cp, sig, cycle, span, rel, LP } = K;
const S = {};
let PIN = null;   // a redraw keeps its variant: only the numbers change
/* a running mission (kit/fun/short.js) says which type comes next: three types, easy to harder. The review page has no missions */
const pv = (key, a, o) => { if (PIN !== null) { K.LASTV = key + ':' + PIN; K.LASTN = a.length; return a[PIN]; } const m = window.JetFun && window.JetFun.kind ? window.JetFun.kind(key, a) : -1, i = m >= 0 ? m : o && o.first ? 0 : -1; if (i < 0) return cycle(key, a);
  if (m >= 0) K.bags[key] = []; K.LASTV = key + ':' + i; K.LASTN = a.length; return a[i]; };
const r4 = v => Math.round(v * 1e4) / 1e4, r1 = v => Math.round(v * 10) / 10, figs = n => v => v ? +v.toPrecision(n) : 0;
const gh = LP.ref('const.gamma_hot'), g = LP.ref('const.gamma_cold');
const AIR = { k: r4((g - 1) / g), cp: cp / 1000 }, HOT = { k: r4((gh - 1) / gh), cp: LP.ref('const.cp_hot') / 1000 };
const one = v => v.toFixed(1), eff = v => v.toFixed(3).replace(/0$/, '');   // a measured temperature keeps its 0.1 K; an efficiency 2 or 3 decimals
const C = 'That is in °C. The question asks for kelvin.', KEEP = 'That is what 3-figure values along the way can give. Keep at least 4 figures until the last step.';
const sT = v => sig(v, v >= 1000 ? 5 : 4);   // in a line that works on: above 1,000 K a rounded whole kelvin would not give the printed result
const cpG = c => ['cp', c, 'kJ/(kg·K)', sig(c, 5)];
/* the box where 3-figure working never misses by more than 0.65 %: a wrong value 1 % away is not marked right */
const FINE = 0.008;
/* a highest value keeps its limit: rounded down to n figures, as the page prints it (limit: 'max', kit/lesson/player.js LP.LIMIT) */
const down = (v, n) => { const p = 10 ** (Math.floor(Math.log10(v) + 1e-12) - n + 1); return +(Math.floor(v / p + 1e-9) * p).toPrecision(12); };
const step = (label, show, v, unit, traps = [], x = {}) => ({ label, show, v, unit, traps, ...x });
/* the perfect exit, in one box: compressor up, turbine down */
const sTs = (T, r, k) => step('Perfect exit temperature Ts', `${sig(T)} K × ${sig(r)}^${k}`, T * Math.pow(r, k), 'K', [[T * r, `The pressure rises ${sig(r)} times, the temperature much less: raise ${sig(r)} to the power ${k}.`], [T * r * k, `${k} is an exponent, not a multiplier.`], [T / Math.pow(r, k), 'A squeeze heats the air: multiply.']]);
const sTd = (T, r, k) => step('Perfect exit, Ts = T₁ ÷ PR^k', `${sig(T)} K ÷ ${sig(r)}^${k}`, T / Math.pow(r, k), 'K', [[T / r, `The pressure falls ${sig(r)} times, the temperature much less: raise ${sig(r)} to the power ${k}.`], [T * Math.pow(r, k), 'The gas cools as it pushes: divide.'], [T / Math.pow(r, AIR.k), `${AIR.k} is the exponent of cold air. This hot gas has its own: ${k}.`]]);

/* machines: inlet temperature, pressure ratio (its step), whole efficiency, small-step efficiency, kg/s */
const UP = {
  core: { n: 'An airliner engine’s high-pressure compressor', T: [340, 400], r: [10, 20], s: 0.5, h: [0.82, 0.87], e: [0.87, 0.92], m: [40, 110] },
  igt: { n: 'The compressor of a power station’s gas turbine', T: [278, 308], r: [14, 24], s: 0.5, h: [0.82, 0.87], e: [0.87, 0.92], m: [300, 700] },
  heli: { n: 'A helicopter engine’s compressor', T: [270, 305], r: [8, 14], s: 0.5, h: [0.77, 0.83], e: [0.82, 0.88], m: [4, 14] },
  turbo: { n: 'A car’s turbocharger', T: [288, 312], r: [1.8, 2.8], s: 0.05, h: [0.68, 0.78], m: [0.1, 0.4] },
  rig: { n: 'A compressor on a test bench', T: [284, 300], r: [3, 6], s: 0.1, h: [0.8, 0.88], m: [5, 25] },
  fan: { n: 'A fan on a test bench', T: [284, 300], r: [1.5, 1.8], s: 0.01, h: [0.86, 0.92], m: [100, 400] }
};
const DOWN = {
  hp: { n: 'An airliner engine’s high-pressure turbine', T: [1500, 1800], r: [3.5, 5], s: 0.1, h: [0.86, 0.92], m: [40, 110] },
  power: { n: 'The last turbine of a helicopter engine, which drives the rotor,', T: [950, 1150], r: [2.5, 4], s: 0.1, h: [0.86, 0.91], m: [4, 14] },
  turbo: { n: 'The turbine of a car’s turbocharger', T: [900, 1100], r: [1.8, 2.6], s: 0.05, h: [0.66, 0.76], m: [0.1, 0.4] },
  igt: { n: 'The whole turbine of a power station', T: [1450, 1700], r: [13, 20], s: 0.5, h: [0.88, 0.92], e: [0.84, 0.89], m: [300, 700] },
  jet: { n: 'All the turbines of an airliner engine, taken as one,', T: [1500, 1800], r: [14, 26], s: 0.5, e: [0.85, 0.9], m: [40, 110] }
};
const draw = (r, d) => ({ n: d.n, T: span(r, ...d.T, 1), r: +span(r, ...d.r, d.s).toFixed(2), h: +span(r, ...d.h || d.e, 0.01).toFixed(2), e: +span(r, ...d.e || d.h, 0.005).toFixed(3), m: +span(r, ...d.m, d.m[1] < 1 ? 0.01 : d.m[1] < 30 ? 0.5 : 1).toFixed(2) });

/* ---------- c5.exit: a real compressor's exit temperature, its work, and two steps one after the other ---------- */
S['c5.exit'] = {
  title: 'Exit temperature of a real compressor', unit: 'c5',
  gen(r, o) {
    const [m, key] = pv('c5.exit', ['exit:core', 'work:igt', 'two:rig', 'exit:turbo', 'work:heli', 'exit:igt', 'two:lab', 'work:core', 'exit:heli'], o).split(':');
    if (m === 'two') {
      const d = { n: key === 'rig' ? 'Two compressor steps stand one behind the other on a test bench.' : 'A laboratory puts two small compressors in line. The air is not cooled between them.', T: span(r, 284, 312, 1), r: +span(r, 2.6, 4.4, 0.1).toFixed(1), h: +span(r, 0.8, 0.9, 0.01).toFixed(2) };
      const q = Math.pow(d.r, AIR.k), a = d.T * (1 + (q - 1) / d.h), rise = a * (q - 1) / d.h, T3 = a + rise, up1 = a - d.T;
      return { m, ctx: `${d.n} Each one multiplies the pressure by ${sig(d.r)} and has an isentropic efficiency of ${eff(d.h)}. Air enters the first at ${sig(d.T)} K. How hot is it after the second? Use k = ${AIR.k}.`,
        givens: [['T₁ in', d.T, 'K'], ['pressure ratio of each', d.r, ''], ['η of each', d.h, '', eff(d.h)], ['k', AIR.k, '']],
        steps: [step('Temperature after compressor 1', `${sig(d.T)} + (${sig(d.T)} × ${sig(d.r)}^${AIR.k} − ${sig(d.T)}) ÷ ${eff(d.h)}`, a, 'K', [[d.T * q, 'That is a perfect first step. Divide its rise by the efficiency.'], [d.T + (q - 1) * d.T * d.h, 'A real step heats the air more, not less: divide the rise by the efficiency.']]),
          step('Rise in compressor 2', `(${sig(a)} × ${sig(d.r)}^${AIR.k} − ${sig(a)}) ÷ ${eff(d.h)}`, rise, 'K', [[up1, 'That is the rise of the first step. The second starts hotter, so it rises more.'], [a * (q - 1), 'That is a perfect second step. Divide by the efficiency.']]),
          step('Temperature after compressor 2', `${sig(a)} + ${sig(rise)}`, T3, 'K')],
        ask: 'Temperature after the second', ans: T3, unit: 'K', tol: rel(T3, 0.005),
        traps: [[d.T + 2 * up1, 'That adds the first rise twice. The second step starts hotter, so its rise is larger.'], [d.T * q * q, 'That is two perfect steps. Divide each rise by the efficiency.'], [a, 'That is after the first. The air goes through a second one.'], [a * d.r, `The temperature rises much less than the pressure: raise ${sig(d.r)} to the power ${AIR.k} first.`], [T3 - 273.15, C]],
        via: c => [c(q), q].flatMap(p => [c(c(d.T * p) - d.T), c(d.T * c(p - 1))].flatMap(u => { const b = c(d.T + c(u / d.h)); return [c(b + c(c(c(b * p) - b) / d.h)), b * c(1 + c(c(p - 1) / d.h))]; })),
        hints: ['Do the first step completely, then start again with its exit temperature.', 'Each step: perfect rise ÷ efficiency = real rise.'], sense: `The second step adds ${sig(rise, 3)} K, the first only ${sig(up1, 3)} K, for the same pressure ratio.` };
    }
    const d = draw(r, UP[key]), Ts = d.T * Math.pow(d.r, AIR.k), up = (Ts - d.T) / d.h, T2 = d.T + up, w = AIR.cp * up;
    const base = `${d.n} takes in air at ${sig(d.T)} K and multiplies its pressure by ${sig(d.r)}. Its isentropic efficiency is ${eff(d.h)}.`, two = [sTs(d.T, d.r, AIR.k), step('Real rise, perfect rise ÷ η', `(${sT(Ts)} − ${sig(d.T)}) ÷ ${eff(d.h)}`, up, 'K', [[(Ts - d.T) * d.h, 'A real compressor heats the air more than a perfect one: divide by the efficiency.'], [Ts / d.h, 'Divide the rise by the efficiency, not the temperature itself.'], [Ts - d.T, 'That is the perfect rise. Divide it by the efficiency.']])];
    if (m === 'work') return { m, ctx: `${base} How much work does it do on each kilogram of air? Use k = ${AIR.k} and cp = ${sig(AIR.cp, 5)} kJ/(kg·K).${key === 'core' ? ` It passes ${sig(d.m)} kg/s.` : ''} Keep at least 4 figures.`,
      givens: [['T₁ in', d.T, 'K'], ['pressure ratio', d.r, ''], ['η', d.h, '', eff(d.h)], ['k', AIR.k, ''], cpG(AIR.cp), ...(key === 'core' ? [['air flow', d.m, 'kg/s']] : [])],
      steps: [...two, step('Work = cp × real rise', `${sig(AIR.cp, 5)} × ${sig(up)}`, w, 'kJ/kg', [], { tol: rel(w, 0.0022) })],
      ask: 'Work on each kilogram', ans: w, unit: 'kJ/kg', tol: rel(w, 0.0022),
      traps: [[AIR.cp * (Ts - d.T), 'That is the work of a perfect compressor. Divide by the efficiency.'], [AIR.cp * (Ts - d.T) * d.h, 'A real compressor needs more work than a perfect one: divide by the efficiency.'], [up, `That is the rise in kelvin. Multiply it by cp, ${sig(AIR.cp, 5)}.`], [AIR.cp * T2, 'Work follows the rise in temperature, not the temperature itself.'], ...(key === 'core' ? [[w * d.m, 'That is the power for all the air. The question asks for one kilogram.'], [w * d.m / 1000, 'That is the power for all the air, in megawatts. The question asks for one kilogram.']] : [])],
      via: c => [c(Math.pow(d.r, AIR.k)), Math.pow(d.r, AIR.k)].flatMap(p => [AIR.cp * c(c(c(d.T * p) - d.T) / d.h), c(AIR.cp * c(c(d.T * p) - d.T)) / d.h, AIR.cp * c(c(d.T * c(p - 1)) / d.h)]),
      hints: ['Find the perfect rise first, then the real one.', 'Work on each kilogram = cp × real rise.'], sense: `A perfect compressor would need ${sig(AIR.cp * (Ts - d.T), 3)} kJ/kg. The rest is the price of the losses.` };
    return { m, ctx: `${base} How hot does the air leave? Use k = ${AIR.k}.`, givens: [['T₁ in', d.T, 'K'], ['pressure ratio', d.r, ''], ['η', d.h, '', eff(d.h)], ['k', AIR.k, '']],
      steps: [...two, step('Exit T₂ = T₁ + real rise', `${sig(d.T)} + ${sig(up)}`, T2, 'K')], ask: 'Exit temperature T₂', ans: T2, unit: 'K', tol: rel(T2, 0.005),
      traps: [[Ts, 'That is a perfect compressor. A real one heats the air more: divide the rise by the efficiency.'], [d.T + (Ts - d.T) * d.h, 'That is cooler than perfect. Divide the rise by the efficiency, do not multiply.'], [Ts / d.h, 'Divide the rise by the efficiency, not the temperature itself.'], [up, 'That is the rise. Add the temperature going in.'], [d.T * d.r, `The temperature rises much less than the pressure: raise ${sig(d.r)} to the power ${AIR.k} first.`], [T2 - 273.15, C]],
      via: c => [c(Math.pow(d.r, AIR.k)), Math.pow(d.r, AIR.k)].flatMap(p => [d.T + c(c(c(d.T * p) - d.T) / d.h), d.T + c(c(d.T * c(p - 1)) / d.h), d.T * c(1 + c(c(p - 1) / d.h))]),
      hints: [`Perfect exit: T₁ × (pressure ratio)^${AIR.k}.`, 'Real rise = perfect rise ÷ efficiency. Then add T₁.'], sense: `The real air is ${sig(T2 - Ts, 3)} K hotter than perfect. A real compressor always leaves the air hotter.` };
  }
};

/* ---------- c5.meas: from thermometers to an efficiency ---------- */
S['c5.meas'] = {
  title: 'Efficiency from measured temperatures', unit: 'c5',
  gen(r, o) {
    const [m, key] = pv('c5.meas', ['comp:rig', 'extra:core', 'turb:power', 'comp:turbo', 'turb:hp', 'comp:core', 'extra:igt', 'turb:turbo', 'comp:fan'], o).split(':'), tb = m === 'turb', G = tb ? HOT : AIR, d = draw(r, (tb ? DOWN : UP)[key]);
    const h = +(d.h + (r() - 0.5) * 0.018).toFixed(4), Ts = d.T * Math.pow(d.r, tb ? -G.k : G.k), T2 = r1(tb ? d.T - (d.T - Ts) * h : d.T + (Ts - d.T) / h), p = Math.abs(Ts - d.T), a = Math.abs(T2 - d.T), eta = 100 * (tb ? a / p : p / a);
    const giv = [['T₁ in', d.T, 'K'], ['T₂ out', T2, 'K', one(T2)], [tb ? 'pressure in ÷ out' : 'pressure ratio', d.r, ''], ['k', G.k, '']], sP = tb ? sTd(d.T, d.r, G.k) : sTs(d.T, d.r, G.k);
    const see = tb ? `${d.n} is measured. Hot gas enters at ${sig(d.T)} K and leaves at ${one(T2)} K. Its pressure falls to 1/${sig(d.r)}.` : `${d.n} is measured. Air enters at ${sig(d.T)} K and leaves at ${one(T2)} K, at ${sig(d.r)} times the pressure.`;
    if (m === 'extra') { const x = T2 - Ts;
      return { m, ctx: `${see} How many kelvin hotter is the air than after a perfect compressor? Use k = ${G.k} and one cp for all temperatures. Keep at least 4 figures.`, givens: giv, steps: [sP, step('Extra = real exit − perfect exit', `${one(T2)} − ${sT(Ts)}`, x, 'K', [], { tol: rel(x, 0.02) })], ask: 'Extra heating', ans: x, unit: 'K', tol: rel(x, 0.02),
        traps: [[a, 'That is the whole rise. Part of it is needed even by a perfect compressor.'], [p, 'That is the perfect rise. How much hotter is the real air?'], [100 * p / a, 'That is the efficiency in percent. The question asks for kelvin.'], [Ts, 'That is the perfect exit temperature. How far is the measured one above it?']],
        via: c => [c(Math.pow(d.r, G.k)), Math.pow(d.r, G.k)].map(q => T2 - c(d.T * q)), hints: ['Find the perfect exit temperature first.', 'Extra = measured exit − perfect exit.'], sense: `The measured rise is ${sig(a, 4)} K. So about ${sig(100 * x / a, 2)} % of it is the price of the losses.` }; }
    const box = key === 'core' ? FINE : 0.012;
    return { m, ctx: `${see} What is its isentropic efficiency, in percent? Use k = ${G.k} and one cp for all temperatures.`, givens: giv,
      steps: [sP, step(tb ? 'Efficiency = real fall ÷ perfect fall' : 'Efficiency = perfect rise ÷ real rise', tb ? `(${sig(d.T)} − ${one(T2)}) ÷ (${sig(d.T)} − ${sT(Ts)}) × 100` : `(${sT(Ts)} − ${sig(d.T)}) ÷ (${one(T2)} − ${sig(d.T)}) × 100`, eta, '%', [], { tol: rel(eta, box) })], ask: 'Isentropic efficiency', ans: eta, unit: '%', tol: rel(eta, box),
      traps: [[1e4 / eta, tb ? 'More than 100 % is not possible. For a turbine: the real fall ÷ the perfect fall.' : 'More than 100 % is not possible. For a compressor: the perfect rise ÷ the real rise.'], [eta / 100, 'That is the share. Multiply by 100 for a percentage.'], [100 * (tb ? T2 / d.T : Ts / T2), `Compare the ${tb ? 'falls' : 'rises'}, not the temperatures themselves.`], [100 * p / (tb ? d.T : T2), `Divide by the ${tb ? 'perfect fall' : 'real rise'}, not by a temperature.`], [100 - eta, 'That is the share lost. The efficiency is the rest.'],
        ...(tb ? [[100 * a / (d.T * (1 - Math.pow(d.r, -AIR.k))), `That used ${AIR.k}, the exponent of cold air. This hot gas has its own: ${G.k}.`]] : [])],
      via: c => [c(Math.pow(d.r, G.k)), Math.pow(d.r, G.k)].flatMap(q => { const t = c(tb ? d.T / q : d.T * q), P = Math.abs(t - d.T); return [[c(P), c(a)], [P, a]].map(([P, A]) => 100 * (tb ? A / P : P / A)); }),
      hints: ['Find the perfect exit temperature first.', tb ? 'A real turbine takes out less work: real fall ÷ perfect fall.' : 'A real compressor needs more work: perfect rise ÷ real rise.'], sense: tb ? `The gas leaves ${sig(T2 - Ts, 3)} K hotter than after a perfect turbine: work that was not taken out.` : `The air leaves ${sig(T2 - Ts, 3)} K hotter than after a perfect compressor.` };
  }
};

/* ---------- c5.poly: small steps, the whole, and the rule turned round ---------- */
S['c5.poly'] = {
  title: 'From small-step efficiency to the whole', unit: 'c5',
  gen(r, o) {
    const [m, key] = pv('c5.poly', ['exit:core', 'whole:igt', 'limit:core', 'exit:igt', 'limit:heli', 'whole:core', 'exit:heli', 'limit:igt', 'whole:heli'], o).split(':'), d = draw(r, UP[key]), k = AIR.k, x = k / d.e, A = Math.pow(d.r, k), B = Math.pow(d.r, x), T2 = d.T * B;
    const sx = step('Exponent, k ÷ e', `${k} ÷ ${eff(d.e)}`, x, '', [[k * d.e, 'Losses heat the air more, so the exponent must grow: divide k by e.'], [d.e / k, 'That is for finding the pressure ratio. Here the pressure ratio is known: k ÷ e.']]);
    if (m === 'whole') { const w = 100 * (A - 1) / (B - 1);
      return { m, ctx: `${d.n} multiplies the pressure by ${sig(d.r)}. Its small-step (polytropic) efficiency is ${eff(d.e)}. Air enters at ${sig(d.T)} K. What is the isentropic efficiency of the whole, in percent? Use k = ${k}.`, givens: [['pressure ratio', d.r, ''], ['e', d.e, '', eff(d.e)], ['k', k, ''], ['T₁ in', d.T, 'K']],
        steps: [step('Perfect temperature ratio', `${sig(d.r)}^${k}`, A, '', [[d.r * k, `${k} is an exponent, not a multiplier.`]]), step('Real temperature ratio', `${sig(d.r)}^(${k} ÷ ${eff(d.e)})`, B, '', [[Math.pow(d.r, k * d.e), 'Losses heat the air more: divide k by e.']]), step('Whole = perfect rise ÷ real rise', `(${sig(A)} − 1) ÷ (${sig(B)} − 1) × 100`, w, '%', [], { tol: rel(w, 0.011) })],
        ask: 'Isentropic efficiency of the whole', ans: w, unit: '%', tol: rel(w, 0.011),
        traps: [[100 * d.e, 'That is the efficiency of one small step. Every step passes its waste on, so the whole is lower.'], [1e4 / w, 'More than 100 % is not possible: perfect rise ÷ real rise.'], [100 * A / B, 'Subtract 1 from each ratio first: a rise is T₁ × (ratio − 1).'], [w / 100, 'That is the share. Multiply by 100 for a percentage.'], [100 - w, 'That is the share lost. The efficiency is the rest.']],
        via: c => { const a = c(A), b = c(Math.pow(d.r, c(x))), t = c(d.T * a), u = c(d.T * b); return [100 * c(a - 1) / c(b - 1), 100 * c(t - d.T) / c(u - d.T)]; },
        hints: ['You need two temperature ratios: a perfect one and the real one.', 'A rise is the ratio minus 1, times T₁. T₁ cancels.'], sense: `The whole must be below its steps, ${sig(100 * d.e)} %.` }; }
    if (m === 'limit') { const L = Math.round(T2), tau = L / d.T, y = d.e / k, R = Math.pow(tau, y);
      return { m, ctx: `${d.n} takes in air at ${sig(d.T)} K. Behind it the air may be at most ${sig(L)} K, or the last disc gets too hot. The small-step (polytropic) efficiency is ${eff(d.e)}. What is the highest pressure ratio? Use k = ${k}. Keep at least 4 figures.`, givens: [['T₁ in', d.T, 'K'], ['T₂ at most', L, 'K'], ['e', d.e, '', eff(d.e)], ['k', k, '']],
        steps: [step('Temperature ratio', `${sig(L)} ÷ ${sig(d.T)}`, tau, '', [[1 / tau, 'Inverted: the hot exit goes on top.']], { tol: Math.max(tau * 0.002, 0.0051) }), step('Exponent', `${eff(d.e)} ÷ ${k}`, y, '', [[k / d.e, 'That is for finding a temperature. Here the temperature is known: turn the exponent over, e ÷ k.'], [1 / k, 'The efficiency belongs in the exponent: e ÷ k.']]), step('Pressure ratio', `${sig(tau)}^${sig(y)}`, R, '', [], { tol: rel(R, 0.014) })],
        ask: 'Highest pressure ratio', limit: 'max', ans: R, unit: '(ratio)', tol: rel(R, 0.014),
        traps: [[Math.pow(tau, 1 / k), 'That is a perfect compressor. Losses heat the air, so it can squeeze less: the exponent is e ÷ k.'], [Math.pow(tau, k / d.e), 'To go from temperature to pressure, turn the exponent over: e ÷ k.'], [Math.pow(1 + (tau - 1) * d.e, 1 / k), `${eff(d.e)} is the efficiency of a small step, not of the whole. It goes into the exponent.`], [tau, 'That is the temperature ratio. Raise it to the power e ÷ k.'], [Math.pow(tau, 1 / (k * d.e)), 'Losses lower the pressure ratio: e goes on top, e ÷ k.']],
        via: c => [Math.pow(c(tau), c(y)), Math.pow(c(tau), y)], hints: ['Start from the temperature ratio T₂ ÷ T₁.', 'Then raise it to the power e ÷ k.'], sense: `Check it forwards: ${sig(down(R, 4))}^(${k} ÷ ${eff(d.e)}) × ${sig(d.T)} K gives the limit again.` }; }
    return { m, ctx: `${d.n} takes in air at ${sig(d.T)} K and multiplies its pressure by ${sig(d.r)}. Its small-step (polytropic) efficiency is ${eff(d.e)}. How hot does the air leave? Use k = ${k}.`, givens: [['T₁ in', d.T, 'K'], ['pressure ratio', d.r, ''], ['e', d.e, '', eff(d.e)], ['k', k, '']],
      steps: [sx, step('Temperature ratio', `${sig(d.r)}^${sig(x)}`, B, ''), step('Exit T₂', `${sig(d.T)} K × ${sig(B)}`, T2, 'K')], ask: 'Exit temperature T₂', ans: T2, unit: 'K', tol: rel(T2, 0.005),
      traps: [[d.T * A, 'That is a perfect compressor. The efficiency goes into the exponent: k ÷ e.'], [d.T * (1 + (A - 1) / d.e), `${eff(d.e)} is the efficiency of a small step, not of the whole. It goes into the exponent: k ÷ e.`], [d.T * Math.pow(d.r, k * d.e), 'That is cooler than perfect. Divide k by e, do not multiply.'], [d.T * A / d.e, 'The efficiency goes into the exponent, not under the temperature.'], [T2 - d.T, 'That is the rise. The question asks for the exit temperature.'], [T2 - 273.15, C]],
      via: c => [d.T * c(Math.pow(d.r, c(x))), d.T * c(B)], hints: ['The efficiency of a small step goes into the exponent.', 'T₂ = T₁ × (pressure ratio)^(k ÷ e).'], sense: `A perfect compressor would stop at ${sig(d.T * A, 3)} K. The real air must be hotter.` };
  }
};

/* ---------- c5.turb: a real turbine ---------- */
S['c5.turb'] = {
  title: 'Turbine exit temperature with losses', unit: 'c5',
  gen(r, o) {
    const [m, key] = pv('c5.turb', ['isen:hp', 'work:power', 'poly:igt', 'isen:turbo', 'poly:jet', 'work:hp', 'isen:power', 'work:igt'], o).split(':'), d = draw(r, DOWN[key]), k = HOT.k, Ts = d.T / Math.pow(d.r, k), dr = (d.T - Ts) * d.h, T2 = d.T - dr, w = HOT.cp * dr;
    if (m === 'poly') { const y = k * d.e, B = Math.pow(d.r, y), X = d.T / B;
      return { m, ctx: `${d.n} takes in hot gas at ${sig(d.T)} K. Its pressure falls to 1/${sig(d.r)}. The small-step (polytropic) efficiency is ${eff(d.e)}. How hot does the gas leave? Use k = ${k} for this gas.`, givens: [['T₁ in', d.T, 'K'], ['pressure in ÷ out', d.r, ''], ['e', d.e, '', eff(d.e)], ['k', k, '']],
        steps: [step('Exponent', `${k} × ${eff(d.e)}`, y, '', [[k / d.e, 'That is the compressor’s rule. A real turbine cools the gas less, so the exponent gets smaller: k × e.']]), step('Temperature ratio', `${sig(d.r)}^${sig(y)}`, B, ''), step('Exit T₂', `${sig(d.T)} K ÷ ${sig(B)}`, X, 'K', [[d.T * B, 'The gas cools as it pushes: divide.']])], ask: 'Exit temperature T₂', ans: X, unit: 'K', tol: rel(X, 0.005),
        traps: [[Ts, 'That is a perfect turbine. The efficiency goes into the exponent: k × e.'], [d.T / Math.pow(d.r, k / d.e), 'That is colder than perfect. In a turbine the efficiency multiplies the exponent.'], [d.T - (d.T - Ts) * d.e, `${eff(d.e)} is the efficiency of a small step, not of the whole. It goes into the exponent: k × e.`], [d.T * B, 'The gas cools as it pushes: divide, do not multiply.'], [d.T - X, 'That is the fall. The question asks for the exit temperature.'], [X - 273.15, C], [d.T / Math.pow(d.r, AIR.k * d.e), `That used ${AIR.k}, the exponent of cold air. This hot gas has its own: ${k}.`]],
        via: c => [d.T / c(Math.pow(d.r, c(y))), d.T * c(Math.pow(d.r, -c(y)))], hints: ['In a turbine the efficiency of a small step multiplies the exponent.', 'T₂ = T₁ ÷ (pressure in ÷ out)^(k × e).'], sense: `A perfect turbine would cool the gas to ${sig(Ts, 3)} K. The real gas leaves hotter.` }; }
    const base = `${d.n} takes in hot gas at ${sig(d.T)} K. Its pressure falls to 1/${sig(d.r)}. The isentropic efficiency is ${eff(d.h)}.`, two = [sTd(d.T, d.r, k), step('Real fall, perfect fall × η', `(${sig(d.T)} − ${sT(Ts)}) × ${eff(d.h)}`, dr, 'K', [[(d.T - Ts) / d.h, 'A real turbine takes out less than a perfect one: multiply by the efficiency.'], [d.T - Ts, 'That is the perfect fall. Multiply it by the efficiency.']], { tol: rel(dr, 0.015) })];
    if (m === 'work') return { m, ctx: `${base} How much work does each kilogram of gas give? Use k = ${k} and cp = ${sig(HOT.cp)} kJ/(kg·K) for this gas.${key === 'hp' ? ` It passes ${sig(d.m)} kg/s.` : ''}`, givens: [['T₁ in', d.T, 'K'], ['pressure in ÷ out', d.r, ''], ['η', d.h, '', eff(d.h)], ['k', k, ''], cpG(HOT.cp), ...(key === 'hp' ? [['gas flow', d.m, 'kg/s']] : [])],
      steps: [...two, step('Work = cp × real fall', `${sig(HOT.cp)} × ${sig(dr)}`, w, 'kJ/kg')], ask: 'Work from each kilogram', ans: w, unit: 'kJ/kg', tol: rel(w, key === 'igt' ? FINE : 0.01),
      traps: [[HOT.cp * (d.T - Ts), 'That is a perfect turbine. A real one gives less: multiply by the efficiency.'], [HOT.cp * (d.T - Ts) / d.h, 'A real turbine gives less than a perfect one: multiply by the efficiency, do not divide.'], [dr, `That is the fall in kelvin. Multiply it by cp, ${sig(HOT.cp)}.`], [AIR.cp * dr, `That used the cp of cold air. This hot gas has its own: ${sig(HOT.cp)}.`], [HOT.cp * T2, 'Work follows the fall in temperature, not the temperature itself.'], ...(key === 'hp' ? [[w * d.m, 'That is the power of all the gas. The question asks for one kilogram.'], [w * d.m / 1000, 'That is the power of all the gas, in megawatts. The question asks for one kilogram.']] : [])],
      via: c => [c(Math.pow(d.r, k)), Math.pow(d.r, k)].flatMap(p => { const t = c(d.T - c(d.T / p)); return [HOT.cp * c(t * d.h), c(HOT.cp * t) * d.h]; }), hints: ['Find the perfect fall first, then the real one.', 'Work from each kilogram = cp × real fall.'], sense: `A perfect turbine would give ${sig(HOT.cp * (d.T - Ts), 3)} kJ/kg. The real one must give less.` };
    return { m, ctx: `${base} How hot does the gas leave? Use k = ${k} for this gas.`, givens: [['T₁ in', d.T, 'K'], ['pressure in ÷ out', d.r, ''], ['η', d.h, '', eff(d.h)], ['k', k, '']],
      steps: [...two, step('Exit T₂ = T₁ − real fall', `${sig(d.T)} − ${sig(dr)}`, T2, 'K')], ask: 'Exit temperature T₂', ans: T2, unit: 'K', tol: rel(T2, 0.005),
      traps: [[Ts, 'That is a perfect turbine. A real one cools the gas less: multiply the fall by the efficiency.'], [d.T - (d.T - Ts) / d.h, 'That is the compressor’s rule. A real turbine takes out less: multiply the fall by the efficiency.'], [dr, 'That is the fall. Take it from the temperature going in.'], [d.T + dr, 'The gas cools as it pushes: subtract the fall.'], [d.T / d.r, `The temperature falls much less than the pressure: raise ${sig(d.r)} to the power ${k} first.`], [T2 - 273.15, C], [d.T - d.T * (1 - Math.pow(d.r, -AIR.k)) * d.h, `That used ${AIR.k}, the exponent of cold air. This hot gas has its own: ${k}.`]],
      via: c => [c(Math.pow(d.r, k)), Math.pow(d.r, k)].map(p => d.T - c(c(d.T - c(d.T / p)) * d.h)), hints: [`Perfect exit: T₁ ÷ (pressure in ÷ out)^${k}.`, 'Real fall = perfect fall × efficiency. Then subtract it from T₁.'], sense: `The gas leaves ${sig(T2 - Ts, 3)} K hotter than after a perfect turbine.` };
  }
};

/* ---------- c5.derive: the four rules, turned every way ---------- */
const RNG = { T1: [280, 400], Ts: [500, 700], T2: [720, 950], T3: [1400, 1800], T4: [900, 1100], PR: [4, 24], k: [0.24, 0.29], n: [0.78, 0.92], e: [0.85, 0.95], cp: [1, 1.2] }, vs = (...a) => Object.fromEntries(a.map(x => [x, RNG[x]])), TN = ' Type n for η.';
S['c5.derive'] = {
  title: 'Rearrange and derive', unit: 'c5', kind: 'formula',
  gen(r, o) {
    return pv('c5.derive', [
      { m: 'whole', ctx: `A compressor takes air in at T₁. A perfect one would let it out at Ts. The isentropic efficiency is η. Write the real exit temperature T₂ using T₁, Ts and η.${TN}`, ask: 'T₂ =', expr: 'T1 + (Ts - T1)/n', vars: vs('T1', 'Ts', 'n'),
        traps: [['T1 + (Ts - T1)*n', 'A real compressor heats the air more: divide the rise by η.'], ['T1 + Ts - T1/n', 'Brackets: the whole rise Ts − T₁ is divided by η.'], ['Ts/n', 'Divide the rise by η, not the temperature.'], ['(Ts - T1)/n', 'That is the rise. Add T₁.'], ['Ts', 'That is the perfect exit. Divide the rise by η.']], hints: ['Efficiency = perfect rise ÷ real rise.', 'Real rise = perfect rise ÷ η.', 'Exit = T₁ + real rise.'], work: ['η = (Ts − T₁)/(T₂ − T₁)', 'T₂ − T₁ = (Ts − T₁)/η', 'T₂ = T₁ + (Ts − T₁)/η'], show: 'T₂ = T₁ + (Ts − T₁)/η' },
      { m: 'small', ctx: 'A compressor squeezes air in very small steps, each with the efficiency e. Air enters at T₁, the pressure ratio is PR and the exponent of air is k. Write the exit temperature T₂ using T₁, PR, k and e.', ask: 'T₂ =', expr: 'T1*PR^(k/e)', vars: vs('T1', 'PR', 'k', 'e'),
        traps: [['T1*PR^k', 'That is a perfect compressor. The efficiency goes into the exponent.'], ['T1*PR^(k*e)', 'Losses heat the air more: divide k by e.'], ['T1*PR^k/e', 'Brackets: the whole k ÷ e is the exponent.'], ['T1*PR^(e/k)', 'Turned over: from pressure to temperature the exponent is k ÷ e.'], ['PR^(k/e)', 'That is the temperature ratio. Multiply by T₁.']], hints: ['A perfect squeeze gives T₁ × PR^k.', 'With losses, the exponent is larger. Put e below the k.'], work: ['Perfect: T₂ = T₁ × PR^k', 'Small steps, each with e: the exponent becomes k/e', 'T₂ = T₁ × PR^(k/e)'], show: 'T₂ = T₁ × PR^(k/e)' },
      { m: 'turbine', ctx: `A turbine takes in gas at T₁. A perfect one would let it out at Ts, which is colder. The isentropic efficiency is η. Write the real exit temperature T₂ using T₁, Ts and η.${TN}`, ask: 'T₂ =', expr: 'T1 - n*(T1 - Ts)', vars: { T1: RNG.T3, Ts: RNG.T4, n: RNG.n },
        traps: [['T1 - (T1 - Ts)/n', 'That is the compressor’s rule. A real turbine takes out less: multiply the fall by η.'], ['n*(T1 - Ts)', 'That is the fall. Take it from T₁.'], ['T1 - n*T1 - Ts', 'Brackets: η multiplies the whole fall T₁ − Ts.'], ['T1 + n*(T1 - Ts)', 'The gas cools: subtract the fall.'], ['n*Ts', 'η multiplies the fall, not the temperature.']], hints: ['For a turbine: efficiency = real fall ÷ perfect fall.', 'Real fall = η × perfect fall.', 'Exit = T₁ − real fall.'], work: ['η = (T₁ − T₂)/(T₁ − Ts)', 'T₁ − T₂ = η(T₁ − Ts)', 'T₂ = T₁ − η(T₁ − Ts)'], show: 'T₂ = T₁ − η(T₁ − Ts)' },
      { m: 'whole', ctx: `A compressor takes air in at T₁ and lets it out at T₂. Its isentropic efficiency is η. Write the exit temperature Ts of a perfect compressor using T₁, T₂ and η.${TN}`, ask: 'Ts =', expr: 'T1 + n*(T2 - T1)', vars: vs('T1', 'T2', 'n'),
        traps: [['T1 + (T2 - T1)/n', 'That is hotter than the real exit. A perfect compressor heats the air less: multiply the real rise by η.'], ['n*(T2 - T1)', 'That is the perfect rise. Add T₁.'], ['n*T2', 'η multiplies the rise, not the temperature.']], hints: ['Efficiency = perfect rise ÷ real rise.', 'Perfect rise = η × real rise.', 'Exit = T₁ + perfect rise.'], work: ['Start: η = (Ts − T₁)/(T₂ − T₁)', 'Multiply both sides by T₂ − T₁: Ts − T₁ = η(T₂ − T₁)', 'Add T₁ to both sides: Ts = T₁ + η(T₂ − T₁)'], show: 'Ts = T₁ + η(T₂ − T₁)' },
      { m: 'small', ctx: 'The metal behind a compressor allows air at T₂ at most. Air enters at T₁. Each very small step has the efficiency e, and the exponent of air is k. Write the highest pressure ratio PR using T₁, T₂, k and e.', ask: 'PR =', expr: '(T2/T1)^(e/k)', vars: vs('T1', 'T2', 'k', 'e'),
        traps: [['(T2/T1)^(k/e)', 'From temperature to pressure, the exponent is turned over: e ÷ k.'], ['(T2/T1)^(1/k)', 'That is a perfect compressor. e goes into the exponent.'], ['(T1/T2)^(e/k)', 'The hot exit goes on top.'], ['(T2/T1)^e/k', 'Brackets: the whole e ÷ k is the exponent.'], ['(T2/T1)^(1/(k*e))', 'Losses lower the pressure ratio: e goes on top.']], hints: ['Start from T₂/T₁ = PR^(k/e).', 'To undo an exponent, raise to one over it.'], work: ['T₂/T₁ = PR^(k/e)', 'Raise both sides to e/k', 'PR = (T₂/T₁)^(e/k)'], show: 'PR = (T₂/T₁)^(e/k)' },
      { m: 'turbine', ctx: 'A turbine lets the pressure fall by the ratio PR, in very small steps with the efficiency e. Gas enters at T₁ and its exponent is k. PR is the pressure in over the pressure out. Write the exit temperature T₂ using T₁, PR, k and e.', ask: 'T₂ =', expr: 'T1/PR^(k*e)', vars: { T1: RNG.T3, PR: RNG.PR, k: RNG.k, e: RNG.e },
        traps: [['T1/PR^(k/e)', 'That is the compressor’s rule. A real turbine cools the gas less: multiply k by e.'], ['T1*PR^(k*e)', 'The gas cools: divide.'], ['T1/PR^k', 'That is a perfect turbine. e goes into the exponent.'], ['T1/PR^k*e', 'Brackets: the whole k × e is the exponent.']], hints: ['A perfect turbine gives T₁/PR^k.', 'A real one cools the gas less, so the exponent is smaller.'], work: ['Perfect: T₂ = T₁/PR^k', 'Small steps, each with e: the exponent becomes k × e', 'T₂ = T₁/PR^(k × e)'], show: 'T₂ = T₁/PR^(k × e)' },
      { m: 'whole', ctx: `A compressor takes air in at T₁. A perfect one would let it out at Ts. The isentropic efficiency is η, and cp warms one kilogram by one kelvin. Write the work w on each kilogram using cp, T₁, Ts and η.${TN}`, ask: 'w =', expr: 'cp*(Ts - T1)/n', vars: vs('cp', 'T1', 'Ts', 'n'),
        traps: [['cp*(Ts - T1)*n', 'A real compressor needs more work: divide by η.'], ['cp*(Ts - T1)', 'That is perfect work. Divide by η.'], ['cp*Ts - T1/n', 'Brackets: cp multiplies the whole rise.'], ['(Ts - T1)/n', 'That is the rise. Multiply by cp.']], hints: ['Work = cp × real rise.', 'Real rise = perfect rise ÷ η.'], work: ['Perfect work: cp(Ts − T₁)', 'Real work = perfect work ÷ η', 'w = cp(Ts − T₁)/η'], show: 'w = cp(Ts − T₁)/η' },
      { m: 'small', ctx: 'A compressor has the pressure ratio PR, small steps with the efficiency e, and the exponent k. Write the isentropic efficiency η of the whole using PR, k and e.', ask: 'η =', expr: '(PR^k - 1)/(PR^(k/e) - 1)', vars: vs('PR', 'k', 'e'),
        traps: [['(PR^(k/e) - 1)/(PR^k - 1)', 'Turned over: the perfect rise goes on top.'], ['PR^k/PR^(k/e)', 'Compare the rises: subtract 1 from each ratio.'], ['(PR^k - 1)/(PR^(k*e) - 1)', 'The real exponent is k ÷ e.'], ['e', 'That is one small step. The whole is lower.']], hints: ['Efficiency = perfect rise ÷ real rise.', 'A rise is T₁ × (temperature ratio − 1). T₁ cancels.'], work: ['Perfect rise: T₁(PR^k − 1)', 'Real rise: T₁(PR^(k/e) − 1)', 'η = (PR^k − 1)/(PR^(k/e) − 1)'], show: 'η = (PR^k − 1)/(PR^(k/e) − 1)' },
      { m: 'turbine', ctx: 'A turbine takes in gas at T₁ and lets it out at T₂. A perfect one would let it out at Ts, which is colder. Write its isentropic efficiency η using T₁, T₂ and Ts.', ask: 'η =', expr: '(T1 - T2)/(T1 - Ts)', vars: { T1: RNG.T3, T2: [1000, 1150], Ts: [850, 960] },
        traps: [['(T1 - Ts)/(T1 - T2)', 'That is the compressor’s way round. A real turbine gives less, so its fall goes on top.'], ['Ts/T2', 'Compare the falls, not the temperatures.'], ['(T2 - Ts)/(T1 - Ts)', 'That is the share lost. The efficiency is the rest.'], ['T1 - T2/T1 - Ts', 'Brackets: put each fall in its own brackets.']], hints: ['A real turbine takes out less work than a perfect one.', 'Efficiency = real fall ÷ perfect fall.'], work: ['Real fall: T₁ − T₂', 'Perfect fall: T₁ − Ts', 'η = (T₁ − T₂)/(T₁ − Ts)'], show: 'η = (T₁ − T₂)/(T₁ − Ts)' }
    ], o);
  }
};

/* ---------- the marking rule for all number skills ----------
   Every taught route (via), worked in full and to 5, 4 and 3 figures. 3-figure working is right unless the tolerance would then let a slip
   through; then it gets the KEEP message instead. A draw where a wrong method gives the right answer is drawn again, with the same type */
const s3 = v => 0.5 * 10 ** (Math.floor(Math.log10(Math.abs(v))) - 2);
const leaks = p => { const T = Math.max(p.tol, s3(p.ans) * 1.001), hit = (t, v, tol) => Math.abs(t - v) <= 1.5 * tol || Math.abs(figs(3)(t) - v) <= 1.1 * tol; return p.traps.some(([t]) => hit(t, p.ans, T)) || p.steps.some(x => x.traps.some(([t]) => hit(t, x.v, x.tol || Math.abs(x.v) * 0.01))); };
Object.values(S).forEach(s => { const g0 = s.gen; if (s.kind === 'formula') { s.raw = s.gen; return; }
  const fresh = (r, o) => { const p = g0(r, o), typed = v => [v, figs(5)(v), figs(4)(v), figs(3)(v)], off = n => p.via(figs(n)).flatMap(typed); p.keep = [...new Set(off(3).map(figs(12)))].filter(v => Math.abs(v - p.ans) > Math.max(p.tol, s3(p.ans) * 1.001)); p.miss4 = [...off(5), ...off(4)].some(v => Math.abs(v - p.ans) > Math.max(p.tol, s3(p.ans) * 1.001)) || !!p.limit && [5, 4].some(n => p.via(figs(n)).some(v => down(v, 3) !== down(p.ans, 3)));   /* with a limit, 4-figure working rounded down is the same number as the answer rounded down */
    return p; };
  const near = p => p.keep.some(v => p.traps.some(([t]) => Math.abs(v - t) <= Math.max(p.tol, s3(p.ans)) || Math.abs(v - t) < Math.abs(v - p.ans) && Math.abs(v - t) <= Math.max(p.tol, t * 0.01)));
  s.gen = s.raw = (r, o) => { let p = fresh(r, o); const again = q => leaks(q) || q.miss4 || near(q); if (again(p)) { PIN = +String(K.LASTV).split(':').pop(); try { for (let n = 0; n < 300 && again(p); n++) p = fresh(r, o); } finally { PIN = null; } } return p; }; });
K.add(S);
/* the KEEP messages go on last: the runtime draws a problem again whose traps sit this close to the answer */
Object.keys(S).forEach(id => { const s = S[id], g1 = s.gen; if (s.kind !== 'formula') s.gen = (r, o) => { const p = g1(r, o); p.traps.push(...p.keep.map(v => [v, KEEP, { soft: true }])); return p; }; });
})();
