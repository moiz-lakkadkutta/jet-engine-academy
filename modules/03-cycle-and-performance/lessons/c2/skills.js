/* Jet Engine Academy · unit c2 skills (plan v2 §3): the ideal Brayton cycle. Loaded after the runtime
   (kit/lesson/skills-runtime.js, which documents the problem format and the rules). Skill ids are frozen once merged.
   Every problem is one perfect loop: T₃ = T₂·r^k up, T₉ = T₄/r^k down, k = (γ − 1)/γ given as "the exponent". Air uses the
   course's cold-air cp and γ (JetRef const.*); helium (γ = 5/3) gives its own exponent and cp.
   gen(r, o): o.first gives the Watch-like machine (an airliner core), used for the worked and first guided items. */
(function () {
'use strict';
const K = window.JetSkillsRT;
const { cp, gam, sig, cycle, span, rel } = K;
const S = {};
let PIN = null;   // a redraw keeps its variant: only the numbers change
const pv = (key, a, o) => { if (PIN !== null) { K.LASTV = key + ':' + PIN; K.LASTN = a.length; return a[PIN]; } const m = window.JetFun && window.JetFun.kind ? window.JetFun.kind(key, a) : -1, i = m >= 0 ? m : o && o.first ? 0 : -1; if (i < 0) return cycle(key, a);
  if (m >= 0) K.bags[key] = []; K.LASTV = key + ':' + i; K.LASTN = a.length; return a[i]; };   // a running mission (kit/fun/short.js) says which type comes next: three types, easy to harder. The review page has no missions
/* two slips the panel made: the air exponent used on helium, and an exponent cut to 2 figures (0.29). Left out where the slip lands inside the tolerance: there it is right enough */
const slipK = (g, ans, tol, fn) => { const o = [], add = (k, m) => { const v = fn(k); if (Math.abs(v - ans) > 1.7 * Math.max(tol, 0.5 * 10 ** (Math.floor(Math.log10(Math.abs(ans))) - 2))) o.push([v, m]); };
  if (g.gas === 'helium') add(AIR.k, `${AIR.k} is the exponent for air. Helium has its own: 0.4, from (γ − 1)/γ.`); else add(0.29, `Keep all the figures of the exponent: ${AIR.k}, not 0.29.`); return o; };
const r4 = v => Math.round(v * 1e4) / 1e4, r0 = Math.round, r1 = v => Math.round(v * 10) / 10;
const AIR = { k: r4((gam - 1) / gam), cp: cp / 1000, gas: 'air' }, HE = { k: 0.4, cp: 5.193, gas: 'helium' };
/* a step or answer on air's cp: 0.2 %, never tighter than 3 significant figures; taking cp as exactly 1 kJ/(kg·K) is 0.45 % off, outside this (t1's rule) */
const s3 = v => v === 0 ? 0 : 0.5 * 10 ** (Math.floor(Math.log10(Math.abs(v))) - 2);
const tc = v => Math.max(Math.abs(v) * 0.002, s3(v) * 1.001);
const tcp = (g, v, what) => g.cp > 2 ? [v / g.cp, `That is the temperature difference. Multiply it by cp to get ${what}.`] : [v / g.cp, `Use the cp given, ${sig(g.cp, 5)} kJ/(kg·K). Taking it as 1 (or using the temperature difference alone) is 0.45 % off.`];

/* ---------- c2.squeeze: temperature from pressure ratio, up, down and back ---------- */
S['c2.squeeze'] = {
  title: 'Temperature from pressure ratio', unit: 'c2',
  gen(r, o) {
    const m = pv('c2.squeeze', ['core', 'turbine', 'ratio', 'turbo', 'shop', 'hestage', 'heratio'], o);
    if (m === 'turbine') {
      const T4 = span(r, 1250, 1850, 10), pr = T4 > 1550 ? span(r, 20, 42, 0.5) : span(r, 8, 20, 0.5), tau = Math.pow(pr, AIR.k), T9 = T4 / tau;
      return { m: 'down', ctx: `Hot gas at ${sig(T4)} K expands through a perfect turbine and nozzle to 1/${sig(pr)} of its pressure. Take the exponent as ${AIR.k}. How hot is it after the expansion?`,
        givens: [['T₄ before', T4, 'K'], ['pressure ratio r', pr, ''], ['exponent', AIR.k, '']],
        steps: [{ label: 'Temperature ratio r^exponent', show: `${sig(pr)}^${AIR.k}`, v: tau, unit: '', traps: [[pr * AIR.k, `${AIR.k} is a power, not a multiplier.`]] },
                { label: 'Expanding cools: T₉ = T₄ ÷ ratio', show: `${sig(T4)} K ÷ ${sig(tau)}`, v: T9, unit: 'K', traps: [[T4 * tau, 'Expansion cools the gas: divide, do not multiply.']] }],
        ask: 'Temperature after the expansion T₉', ans: T9, unit: 'K', tol: rel(T9, 0.006),
        traps: [[tau, 'That is how many times cooler the gas gets. Divide T₄ by it.'], [T4 * tau, 'That is hotter than it started. Expanding gas cools: divide by the ratio.'], [T4 / pr, `The pressure falls ${sig(pr)} times, but the temperature falls much less: raise r to the power ${AIR.k} first.`], [T4 - T9, 'That is the fall in temperature. The question asks for the temperature after it.'], [T9 - 273.15, 'That is in °C. The question asks for kelvin.']],
        slips: k => T4 / Math.pow(pr, k), via: c => { const t = c(Math.pow(pr, AIR.k)); return [T4 / t, T4 * c(1 / t)]; }, hints: ['The same rule as the squeeze, the other way round.', 'T₉ = T₄ ÷ r^exponent.'],
        sense: `The gas cools by ${sig(T4 - T9, 3)} K but is still at ${sig(T9 - 273.15, 3)} °C: that heat is what the exhaust carries away.` };
    }
    if (m === 'ratio' || m === 'heratio') {
      const he = m === 'heratio', g = he ? HE : AIR, T2 = he ? span(r, 300, 320, 1) : span(r, 250, 305, 1), pr = he ? span(r, 1.8, 3.2, 0.05) : span(r, 8, 45, 0.5), T3 = r0(T2 * Math.pow(pr, g.k)), tau = T3 / T2, ans = Math.pow(tau, 1 / g.k);
      return { m: 'ratio', ctx: he ? `A helium compressor in a closed-loop power plant takes gas in at ${sig(T2)} K and may not heat it past ${sig(T3)} K. For helium the exponent is ${g.k}. With no losses, what pressure ratio can it reach?`
          : `A jet engine’s compressors take air in at ${sig(T2)} K. The designer wants the air to leave at ${sig(T3)} K. With no losses and an exponent of ${g.k}, what pressure ratio is that?`,
        givens: [['T₂ in', T2, 'K'], ['T₃ out', T3, 'K'], ['exponent', g.k, '']],
        steps: [{ label: 'Temperature ratio T₃ ÷ T₂', show: `${sig(T3)} K ÷ ${sig(T2)} K`, v: tau, unit: '', tol: Math.max(tau * 0.002, 0.0051), traps: [[T2 / T3, 'Inverted: the squeezed temperature goes on top.']] },
                { label: 'Undo the power: r = ratio^(1 ÷ exponent)', show: `${sig(tau)}^(1 ÷ ${g.k})`, v: ans, unit: '', tol: rel(ans, 0.012), traps: [[Math.pow(tau, g.k), 'That raises to the exponent again. To undo a power, raise to 1 ÷ the exponent.']] }],
        ask: 'Pressure ratio r', ans, unit: '(ratio)', tol: rel(ans, 0.012),
        traps: [[tau, 'That is the temperature ratio. The pressure ratio is larger: undo the power.'], [Math.pow(tau, g.k), 'To undo a power, raise to 1 ÷ the exponent, not to the exponent.'], [tau / g.k, 'The exponent is a power: undo it with another power, not a division.'], [T3 - T2, 'That is the rise in kelvin. Start from the ratio T₃ ÷ T₂.']],
        slips: k => Math.pow(tau, 1 / k), g, via: c => [Math.pow(c(T3 / T2), 1 / g.k), Math.pow(c(T3 / T2), c(1 / g.k))], hints: ['Start from T₃ ÷ T₂ = r^exponent.', `Raise both sides to 1 ÷ ${g.k}. Keep 4 figures in T₃ ÷ T₂.`],
        sense: `Check it forwards: ${sig(ans)}^${g.k} × ${sig(T2)} K = ${sig(T3)} K.` };
    }
    const he = m === 'hestage', g = he ? HE : AIR;
    const T2 = m === 'core' ? span(r, 275, 305, 1) : m === 'turbo' ? span(r, 288, 312, 1) : he ? span(r, 300, 320, 1) : span(r, 283, 303, 1);
    const pr = m === 'core' ? span(r, 20, 48, 0.5) : m === 'turbo' ? span(r, 1.6, 2.8, 0.05) : he ? span(r, 1.8, 3.2, 0.05) : span(r, 7, 10, 0.1);
    const tau = Math.pow(pr, g.k), T3 = T2 * tau;
    const gm = m === 'shop' ? 1.4 : he ? 1.667 : 0;   // these two give γ, as exam papers do: the learner works out the exponent
    const ctx = { core: `An airliner’s compressors take air in at ${sig(T2)} K and squeeze it to ${sig(pr)} times the pressure.`, turbo: `A car’s turbocharger takes air in at ${sig(T2)} K and squeezes it to ${sig(pr)} times the pressure.`, shop: `A workshop air compressor takes air in at ${sig(T2)} K and squeezes it to ${sig(pr)} times the pressure in one go.`, hestage: `A helium compressor in a closed-loop power plant takes gas in at ${sig(T2)} K and squeezes it to ${sig(pr)} times the pressure.` }[m];
    return { m: 'up', ctx: `${ctx} ${gm ? `For ${he ? 'helium' : 'air'} γ = ${gm}, and the exponent is (γ − 1)/γ.` : `Take the exponent as ${g.k}.`} With no losses, how hot is the gas after the squeeze?`,
      givens: [['T₂ before', T2, 'K'], ['pressure ratio r', pr, ''], gm ? ['γ', gm, ''] : ['exponent', g.k, '']],
      steps: [...(gm ? [{ label: 'Exponent, (γ − 1)/γ', show: `(${gm} − 1) ÷ ${gm}`, v: g.k, unit: '', tol: 0.0011, traps: [[gm - 1, 'Divide by γ as well.'], [1 / gm, 'γ − 1 goes on top, not 1.']] }] : []), { label: 'Temperature ratio r^exponent', show: `${sig(pr)}^${g.k}`, v: tau, unit: '', traps: [[pr * g.k, `${g.k} is a power, not a multiplier.`]] },
              { label: 'T₃ = T₂ × ratio', show: `${sig(T2)} K × ${sig(tau)}`, v: T3, unit: 'K' }],
      ask: 'Temperature after the squeeze T₃', ans: T3, unit: 'K', tol: rel(T3, 0.006),
      traps: [[tau, 'That is how many times hotter the gas gets. Multiply T₂ by it.'], ...(gm ? [[T2 * Math.pow(pr, gm), 'The exponent is (γ − 1)/γ, not γ.'], [T2 * Math.pow(pr, 1 / gm), 'The exponent is (γ − 1)/γ, not 1/γ.'], [T2 * Math.pow(pr, gm - 1), 'Divide γ − 1 by γ to get the exponent.']] : []), [T2 * pr, `The pressure rises ${sig(pr)} times, but the temperature rises much less: raise r to the power ${g.k} first.`], [T2 * pr * g.k, `${g.k} is a power, not a multiplier.`], [T3 - T2, 'That is only the rise. Give the temperature after the squeeze.'], [T3 - 273.15, 'That is in °C. The question asks for kelvin.'], [(T2 - 273.15) * tau, 'Use kelvin: a temperature ratio only works from absolute zero.'], [T2 / tau, 'Squeezing heats the gas: multiply by the ratio.']],
      slips: k => T2 * Math.pow(pr, k), g, via: c => [T2 * c(Math.pow(pr, gm ? c((gm - 1) / gm) : g.k))], hints: [gm ? 'T₃ = T₂ × r^exponent, and the exponent is (γ − 1)/γ.' : 'T₃ = T₂ × r^exponent.', 'Work out the power first, then multiply by T₂.'],
      sense: `The squeeze alone adds ${sig(T3 - T2, 3)} K, with no fuel burned. ${m === 'shop' ? 'A real workshop compressor is cooled as it squeezes, so its air can leave cooler than this.' : 'A real compressor, with losses, delivers it hotter still, by a tenth of that rise or more.'}` };
  }
};

/* `via: c => [...]` lists the answer by every taught route, with c rounding each in-between value (used by `fit`, below).
   net: the work per kilogram by its taught routes */
const net = (c, cp, T2, T3, T4, T9) => { const q = c(cp * (T4 - T3)), out = c(cp * (T9 - T2)), w = [q - out, c(cp * (T4 - T9)) - c(cp * (T3 - T2)), cp * c(c(T4 - T3) - c(T9 - T2)), cp * (c(T4 - T3) - c(T9 - T2)), q * c(1 - c(T2 / T3))]; return [...w, ...w.map(c)]; };
/* one consistent loop. T₃ and T₉ are printed to 0.1 K: at whole kelvin the taught short route, cp(T₄ − T₃)(1 − T₂/T₃), missed the tolerance (test/routes.mjs) */
const LOOPS = {
  core: { name: 'An airliner’s engine core', g: AIR, T2: [250, 300], T4: [1500, 1850], pr: [25, 45], md: [30, 110] },
  power: { name: 'A power station’s gas turbine', g: AIR, T2: [278, 308], T4: [1450, 1800], pr: [14, 24], md: [400, 800] },
  micro: { name: 'A small generator’s gas turbine, with no heat recovery,', g: AIR, T2: [283, 303], T4: [1100, 1250], pr: [4, 8], md: [0.6, 3] },
  heli: { name: 'A helicopter’s turbine engine', g: AIR, T2: [270, 303], T4: [1350, 1600], pr: [10, 18], md: [4, 14] },
  he: { name: 'A closed-loop helium turbine, with no heat recovery,', g: HE, T2: [300, 315], T4: [1050, 1200], pr: [2, 3.2], md: [90, 320] }
};
const draw = (r, key) => { const d = LOOPS[key], T2 = span(r, ...d.T2, 1), T4 = span(r, ...d.T4, 10), pr = span(r, ...d.pr, d.pr[1] < 10 ? 0.1 : 0.5), tau = Math.pow(pr, d.g.k), T3 = r1(T2 * tau), T9 = r1(T4 / tau);
  const md = span(r, ...d.md, d.md[1] < 5 ? 0.1 : d.md[1] < 20 ? 0.5 : 1); return { ...d, T2, T4, pr, tau, T3, T9, md, qin: d.g.cp * (T4 - T3), qout: d.g.cp * (T9 - T2) }; };
const temps = l => [['T₂ into the squeeze', l.T2, 'K'], ['T₃ after it', l.T3, 'K'], ['T₄ after the heating', l.T4, 'K'], ['T₉ after the expansion', l.T9, 'K']];
const loopTxt = l => `${l.name} runs a perfect loop: ${sig(l.T2)} K before the squeeze, ${sig(l.T3)} K after it, ${sig(l.T4)} K after the ${l.g.gas === 'air' ? 'burning' : 'heating'} and ${sig(l.T9)} K after the expansion.`;

/* ---------- c2.books: heat in, heat out, work and efficiency from the loop's four temperatures ---------- */
S['c2.books'] = {
  title: 'Heat, work and efficiency of a loop', unit: 'c2',
  gen(r, o) {
    const v = pv('c2.books', ['work:core', 'eff:power', 'power:heli', 'work:he', 'eff:micro', 'power:power', 'work:micro', 'eff:core', 'power:he', 'cycle:core', 'cycle:heli'], o), [m, key] = v.split(':');
    const l = draw(r, key), c = l.g.cp, w = l.qin - l.qout, cpt = sig(c, 5);
    const sIn = { label: 'Heat in, cp(T₄ − T₃)', show: `${cpt} × (${sig(l.T4)} − ${sig(l.T3)}) K`, v: l.qin, unit: 'kJ/kg', tol: tc(l.qin), traps: [tcp(l.g, l.qin, 'the heat'), [c * (l.T4 - l.T2), l.g.gas === 'air' ? 'The air is already hot after the squeeze: the fire only heats it from T₃ to T₄.' : 'The helium is already hot after the squeeze: the heater only takes it from T₃ to T₄.']] };
    const sOut = { label: 'Heat thrown away, cp(T₉ − T₂)', show: `${cpt} × (${sig(l.T9)} − ${sig(l.T2)}) K`, v: l.qout, unit: 'kJ/kg', tol: tc(l.qout), traps: [tcp(l.g, l.qout, 'the heat')] };
    const sW = { label: 'Work = in − out', show: `${sig(l.qin)} − ${sig(l.qout)} kJ/kg`, v: w, unit: 'kJ/kg', tol: tc(w), via: c => [c(l.qin) - c(l.qout)], traps: [[l.qin + l.qout, 'The heat thrown away is lost: subtract it.']] };
    if (m === 'eff') { const e = 100 * w / l.qin;
      return { m: 'eff', ctx: `${loopTxt(l)} What percentage of the heat becomes work?`, givens: temps(l),
        steps: [{ label: 'Heating in the combustor, T₄ − T₃', show: `${sig(l.T4)} − ${sig(l.T3)} K`, v: l.T4 - l.T3, unit: 'K', tol: 1 }, { label: 'Cooling in the outside air, T₉ − T₂', show: `${sig(l.T9)} − ${sig(l.T2)} K`, v: l.T9 - l.T2, unit: 'K', tol: 1 },
          { label: 'η = 1 − cooling ÷ heating (cp cancels)', show: `(1 − ${sig(l.T9 - l.T2)} ÷ ${sig(l.T4 - l.T3)}) × 100`, v: e, unit: '%' }].map((s, i) => i < 2 && l.g.gas !== 'air' ? { ...s, label: i ? 'Cooling in the cooler, T₉ − T₂' : 'Heating in the heater, T₄ − T₃' } : s),
        ask: 'Efficiency η', ans: e, unit: '%', tol: rel(e, 0.007), via: k => { const q = k(c * (l.T4 - l.T3)); return [100 * (1 - k((l.T9 - l.T2) / (l.T4 - l.T3))), 100 * (1 - k(l.T2 / l.T3)), 100 * (1 - k(l.T9 / l.T4)), 100 * k(k(q - k(c * (l.T9 - l.T2))) / q)]; },
        traps: [[100 - e, 'That is the share thrown away. Take it from 100 %.'], [e / 100, 'That is the fraction. Multiply by 100 for a percentage.'], [100 * (1 - l.T2 / l.T4), 'That is Carnot’s limit, for heat that all goes in at T₄. Here it goes in from T₃ up to T₄.']],
        hints: ['η = work ÷ heat in = 1 − heat out ÷ heat in.', 'cp is on the top and the bottom, so it cancels: 1 − (T₉ − T₂) ÷ (T₄ − T₃).'],
        sense: `Check it the short way: 1 − T₂ ÷ T₃ = 1 − ${sig(l.T2)} ÷ ${sig(l.T3)} = ${sig(100 * (1 - l.T2 / l.T3), 3)} %, the same apart from rounding.` }; }
    if (m === 'work') return { m: 'work', ctx: `${loopTxt(l)} Take cp = ${cpt} kJ/(kg·K). How much work does each kilogram of ${l.g.gas} make?`, givens: [...temps(l), ['cp', c, 'kJ/(kg·K)']],
      steps: [sIn, sOut, sW], ask: 'Work per kilogram', ans: w, unit: 'kJ/kg', tol: tc(w), via: k => net(k, c, l.T2, l.T3, l.T4, l.T9),
      traps: [[l.qin, `That is the heat in. Take away the heat thrown out in the ${l.g.gas === 'air' ? 'exhaust' : 'cooler'}.`], [w / c, l.g.cp > 2 ? 'That is in kelvin: multiply by cp.' : `Use the cp given, ${cpt} kJ/(kg·K): taking it as 1 is 0.45 % off.`], [c * (l.T4 - l.T9), 'That is all the work the expansion gives. The squeeze must be paid for out of it.'], [l.qin + l.qout, 'The heat thrown away is lost: subtract it.'], [c * (l.T4 - l.T2) - l.qout, `The ${l.g.gas === 'air' ? 'fire' : 'heater'} only heats the gas from T₃ to T₄: the squeeze did the rest.`]],
      hints: ['Heat in: cp(T₄ − T₃). Heat thrown away: cp(T₉ − T₂).', 'Work is the difference between the two.'],
      sense: `Check it as machines: expansion work ${sig(c * (l.T4 - l.T9), 4)} minus squeezing work ${sig(c * (l.T3 - l.T2), 4)} gives the same work, apart from rounding.` };
    if (m === 'cycle') {   // the exam question: two temperatures, the pressure ratio and the gas, nothing else
      const T3 = l.T2 * l.tau, T9 = l.T4 / l.tau, wx = c * (l.T4 - T3 - T9 + l.T2), PW = l.md * wx / 1000, up = c * (T3 - l.T2), dn = c * (l.T4 - T9), tk = t => Math.max(1, t * 0.004), TW = 0.0028;   // 0.28 %: wide enough for T₃ and T₉ kept to whole kelvin, tight enough that cp taken as 1 (0.45 % off) is redrawn clear of it
      return { m: 'cycle', ctx: `${l.name} runs a perfect loop. Air goes in at ${sig(l.T2)} K, is squeezed to ${sig(l.pr)} times the pressure and leaves the combustor at ${sig(l.T4)} K. It passes ${sig(l.md)} kg/s. Take γ = 1.4 and cp = ${cpt} kJ/(kg·K). What power does the loop make, in MW?`,
        givens: [['T₂ into the squeeze', l.T2, 'K'], ['pressure ratio r', l.pr, ''], ['T₄ after the burning', l.T4, 'K'], ['γ', 1.4, ''], ['cp', c, 'kJ/(kg·K)'], ['mass flow ṁ', l.md, 'kg/s']],
        steps: [{ label: 'Temperature ratio r^((γ − 1)/γ)', show: `${sig(l.pr)}^(0.4 ÷ 1.4)`, v: l.tau, unit: '', traps: [[Math.pow(l.pr, 1.4), 'The exponent is (γ − 1)/γ, not γ.'], [Math.pow(l.pr, 1 / 1.4), 'The exponent is (γ − 1)/γ, not 1/γ.']] },
          { label: 'After the squeeze, T₃ = T₂ × ratio', show: `${sig(l.T2)} × ${sig(l.tau)}`, v: T3, unit: 'K', tol: tk(T3) }, { label: 'After the expansion, T₉ = T₄ ÷ ratio', show: `${sig(l.T4)} ÷ ${sig(l.tau)}`, v: T9, unit: 'K', tol: tk(T9) },
          { label: 'Work = cp[(T₄ − T₃) − (T₉ − T₂)]', show: `${cpt} × [(${sig(l.T4)} − ${sig(T3)}) − (${sig(T9)} − ${sig(l.T2)})]`, v: wx, unit: 'kJ/kg', tol: wx * TW, via: k => [net(k, c, l.T2, k(T3), l.T4, k(T9))[2]], traps: [tcp(l.g, wx, 'the work'), [dn, 'That is the expansion work. The squeeze must be paid for out of it.'], [c * (l.T4 - T3), 'That is the heat in. Take away the heat thrown out.']] },
          { label: 'Power = ṁ × work', show: `${sig(l.md)} kg/s × ${sig(wx)} kJ/kg ÷ 1,000`, v: PW, unit: 'MW', tol: PW * TW, via: k => [l.md * k(wx) / 1000] }],
        ask: 'Power', ans: PW, unit: 'MW', tol: PW * TW, via: k => { const t = k(Math.pow(l.pr, k(0.4 / 1.4))), a = k(l.T2 * t), b = k(l.T4 / t); return net(k, c, l.T2, a, l.T4, b).map(x => l.md * x / 1000); }, slips: k => { const t = Math.pow(l.pr, k); return l.md * c * (l.T4 - l.T2 * t - l.T4 / t + l.T2) / 1000; },
        traps: [[l.md * c * (l.T4 - T3) / 1000, 'That is the heat put in each second. Take away the heat thrown out.'], [l.md * dn / 1000, 'That is all the power the expansion gives. The squeeze must be paid for out of it.'], [PW * 1000, 'kg/s × kJ/kg = kW. Divide by 1,000 for MW.'], [wx, 'That is the work from each kilogram. Multiply by the kilograms each second.'], [PW / c, `Use the cp given, ${cpt} kJ/(kg·K): taking it as 1 is 0.45 % off.`]],
        hints: ['Go round the loop: first T₃ = T₂ × r^exponent and T₉ = T₄ ÷ r^exponent, with exponent (γ − 1)/γ.', 'Then work = cp[(T₄ − T₃) − (T₉ − T₂)], and power = ṁ × work.'],
        sense: `The expansion makes ${sig(dn, 3)} kJ/kg and the squeeze takes ${sig(up, 3)} kJ/kg of it. The efficiency is 1 − T₂ ÷ T₃ = ${sig(100 * (1 - 1 / l.tau), 3)} %.` };
    }
    const W = l.md * w, big = W > 5000, u = big ? 'MW' : 'kW', q = big ? 1000 : 1, PW = W / q;
    return { m: 'power', ctx: `${loopTxt(l)} It passes ${sig(l.md)} kg/s, with cp = ${cpt} kJ/(kg·K). What power does the loop make, in ${u}?`, givens: [...temps(l), ['cp', c, 'kJ/(kg·K)'], ['mass flow ṁ', l.md, 'kg/s']],
      steps: [sIn, sOut, sW, { label: 'Power = ṁ × work', show: `${sig(l.md)} kg/s × ${sig(w)} kJ/kg${big ? ' ÷ 1,000' : ''}`, v: PW, unit: u, tol: tc(PW), via: k => [l.md * k(w) / q], traps: [[W * (big ? 1 : 1 / 1000), big ? 'kg/s × kJ/kg = kW. Divide by 1,000 for MW.' : 'kg/s × kJ/kg is already kW.']] }],
      ask: 'Power', ans: PW, unit: u, tol: tc(PW), via: k => net(k, c, l.T2, l.T3, l.T4, l.T9).map(x => l.md * x / q),
      traps: [[l.md * l.qin / q, 'That is the heat put in each second. Only the work part is power: take away the heat thrown out.'], [w, 'That is the work from each kilogram. Multiply by the kilograms each second.'], [W * (big ? 1 : 1 / 1000), big ? 'kg/s × kJ/kg = kW. Divide by 1,000 for MW.' : 'kg/s × kJ/kg is already kW.'], [PW / c, l.g.cp > 2 ? 'You left out cp: heat is cp × the temperature difference.' : `Use the cp given, ${cpt} kJ/(kg·K): taking it as 1 is 0.45 % off.`], [l.md * c * (l.T4 - l.T9) / q, 'That is all the power the expansion gives. The squeeze must be paid for out of it.']],
      hints: ['First the work per kilogram: cp(T₄ − T₃) − cp(T₉ − T₂).', 'Then × kg/s: kg/s × kJ/kg = kW.'],
      sense: `The expansion makes ${sig(l.md * c * (l.T4 - l.T9) / q, 3)} ${u}. The squeeze takes ${sig(l.md * c * (l.T3 - l.T2) / q, 3)} ${u} of it, and the rest is left to use.` };
  }
};

/* ---------- c2.eff: efficiency from the pressure ratio alone ---------- */
S['c2.eff'] = {
  title: 'Efficiency from pressure ratio', unit: 'c2',
  gen(r, o) {
    const v = pv('c2.eff', ['share:core', 'target:power', 'waste:heli', 'share:first', 'target:core', 'waste:power', 'share:he', 'target:micro', 'waste:micro'], o), [m, key] = v.split(':');
    const g = key === 'he' ? HE : AIR, k = g.k;
    const pr = { core: () => span(r, 28, 52, 0.05), power: () => span(r, 14, 24, 0.05), heli: () => span(r, 9, 18, 0.1), first: () => span(r, 2.8, 4.4, 0.01), he: () => span(r, 1.8, 3.2, 0.01), micro: () => span(r, 3.5, 8, 0.05) }[key]();
    const who = { core: 'A modern airliner engine’s core', power: 'A power station’s gas turbine', heli: 'A helicopter’s turbine engine', first: 'One of the first jet engines, from the 1940s,', he: 'A closed-loop helium turbine, with no heat recovery,', micro: 'A small generator’s gas turbine, with no heat recovery,' }[key];
    const tau = Math.pow(pr, k), e = 100 * (1 - 1 / tau);
    const sT = { label: 'Temperature ratio r^exponent', show: `${sig(pr)}^${k}`, v: tau, unit: '', tol: Math.max(tau * 0.005, 0.0051), traps: [[pr * k, `${k} is a power, not a multiplier.`]] };
    /* the belief the Watch meets, that a hotter flame gives a bigger share: some of these give a flame temperature nobody needs, some ask what changing only T₄ does */
    const hot = LOOPS[key], extra = m !== 'share' || key === 'core', T2 = extra ? span(r, ...hot.T2, 1) : 0, T4 = extra ? span(r, ...hot.T4, 10) : 0, air = extra ? `Air goes in at ${sig(T2)} K and the flame takes it to ${sig(T4)} K. ` : '', more = extra ? [['T₂ in', T2, 'K'], ['T₄ at its hottest', T4, 'K']] : [];
    const ask = key === 'first' || key === 'he', turn = ask ? Math.floor(r() * 3) : 0, say3 = ['It rises', 'It stays the same', 'It falls'];
    if (m === 'share') return { m: 'share', ctx: `${who} works at a pressure ratio of ${sig(pr)}. ${air}The exponent for ${g.gas} is ${k}. If every part were perfect, what percentage of its heat would become work?`,
      givens: [['pressure ratio r', pr, ''], ...more, ['exponent', k, '']],
      ...(ask ? { judge: { q: `Now only the ${key === 'he' ? 'heater' : 'flame'} is made 100 K hotter. What happens to this efficiency?`, choices: say3.map((_, i) => say3[(i + turn) % 3]), ans: (4 - turn) % 3, hint: 'Look at the formula you used: is T₄ in it? More heat goes in, and more is thrown away, in the same proportion.' } } : {}),
      steps: [sT, { label: 'Share thrown away, 1 ÷ ratio', show: `1 ÷ ${sig(tau)}`, v: 1 / tau, unit: '' }, { label: 'η = 1 − that share', show: `(1 − ${sig(1 / tau)}) × 100`, v: e, unit: '%' }],
      ask: 'Efficiency η', ans: e, unit: '%', tol: rel(e, 0.007),
      traps: [...(T4 ? [[100 * (1 - T2 / T4), 'That uses the flame temperature, and it is Carnot’s limit. In this loop T₄ cancels: only the pressure ratio sets the share.']] : []), [100 / tau, 'That is the share thrown away. Take it from 100 %.'], [e / 100, 'That is the fraction. Multiply by 100 for a percentage.'], [100 * (1 - 1 / pr), `Raise the pressure ratio to the power ${k} before you divide.`], [100 * (1 - 1 / (pr * k)), `${k} is a power, not a multiplier.`, { diff: true }]],
      slips: k => 100 * (1 - Math.pow(pr, -k)), g, via: c => { const t = c(Math.pow(pr, k)); return [100 * (1 - c(1 / t)), 100 * (1 - 1 / t)]; }, hints: ['η = 1 − 1/r^exponent.', 'Work out the power, take 1 over it, take that from 1, then × 100.'],
      sense: key === 'first' ? 'Even perfect parts would stay under 35 %, and real parts did much worse: the first jets burned a lot of fuel.' : key === 'he' ? 'Helium heats up more for the same squeeze, so a small pressure ratio already gives a useful share.' : 'This is the perfect limit. A real engine gets less, because its compressors and turbines lose some.' };
    const Q = key === 'power' ? span(r, 300, 900, 10) : key === 'core' ? span(r, 70, 130, 1) : r4(key === 'heli' ? span(r, 3, 12, 0.1) : span(r, 0.6, 3, 0.05));
    if (m === 'target') { const W = +(Q * e / 100).toPrecision(3), n = W / Q, th = 1 / (1 - n), ans = Math.pow(th, 1 / k);
      return { m: 'target', ctx: `${who} burns fuel that gives ${sig(Q)} MW of heat and should make ${sig(W)} MW of work. ${air}If every part were perfect, what pressure ratio would that need? The exponent is ${k}.`,
        givens: [['heat in', Q, 'MW'], ['work', W, 'MW'], ...more, ['exponent', k, '']],
        steps: [{ label: 'Efficiency η = work ÷ heat in', show: `${sig(W)} ÷ ${sig(Q)}`, v: n, unit: '', tol: 0.0026, traps: [[Q / W, 'Inverted: work goes on top.'], [100 * n, 'That is the percentage. Here, type it as a fraction: divide by 100.']] }, { label: 'Temperature ratio, 1 ÷ (1 − η)', show: `1 ÷ (1 − ${sig(n)})`, v: th, unit: '', tol: Math.max(th * 0.004, 0.0051), traps: [[1 / n, 'Use the share thrown away, 1 − η, not η itself.']] },
          { label: 'Undo the power: r = ratio^(1 ÷ exponent)', show: `${sig(th)}^(1 ÷ ${k})`, v: ans, unit: '', tol: rel(ans, 0.02), traps: [[Math.pow(th, k), 'To undo a power, raise to 1 ÷ the exponent.']] }],
        ask: 'Pressure ratio r', ans, unit: '(ratio)', tol: rel(ans, 0.02),
        traps: [[Math.pow(T4 / T2, 1 / k), 'That squeezes the air all the way to the flame temperature. T₄ is not needed here: start from the efficiency.'], [th, 'That is the temperature ratio. Undo the power to get the pressure ratio.'], [Math.pow(th, k), 'To undo a power, raise to 1 ÷ the exponent, not to the exponent.'], [Math.pow(1 / n, 1 / k), 'Use the share thrown away, 1 − η, not η itself.'], [th / k, 'The exponent is a power: undo it with another power, not a division.']],
        slips: k => Math.pow(th, 1 / k), g, via: c => [c(1 / c(1 - c(W / Q))), c(Q / c(Q - W))].flatMap(t => [Math.pow(t, 1 / k), Math.pow(t, c(1 / k))]), hints: ['First the efficiency: work ÷ heat in. Then use η = 1 − 1/r^exponent.', 'r^exponent = 1 ÷ (1 − η). Then raise both sides to 1 ÷ the exponent. Keep 4 figures on the way.'],
        sense: `Check it forwards: (1 − 1 ÷ ${sig(ans)}^${k}) × ${sig(Q)} MW = ${sig(W)} MW.` }; }
    const lost = Q / tau;
    return { m: 'waste', ctx: `${who} burns fuel that gives ${sig(Q)} MW of heat, at a pressure ratio of ${sig(pr)}. ${air}If every part were perfect, how much heat would still leave in the exhaust, in MW? The exponent is ${k}.`,
      givens: [['heat in', Q, 'MW'], ['pressure ratio r', pr, ''], ...more, ['exponent', k, '']],
      steps: [sT, { label: 'Share thrown away, 1 ÷ ratio', show: `1 ÷ ${sig(tau)}`, v: 1 / tau, unit: '' }, { label: 'Heat thrown away', show: `${sig(Q)} MW × ${sig(1 / tau)}`, v: lost, unit: 'MW' }],
      ask: 'Heat in the exhaust', ans: lost, unit: 'MW', tol: rel(lost, 0.007),
      traps: [[Q * T2 / T4, 'That uses the flame temperature, and it is Carnot’s limit. In this loop T₄ cancels: only the pressure ratio sets the share.'], [Q - lost, 'That is the work. The question asks for the heat that leaves in the exhaust.'], [Q / pr, `Raise the pressure ratio to the power ${k} before you divide.`], [Q * tau, 'That is more than went in. The exhaust gets the heat in divided by the ratio.'], [100 / tau, 'That is a percentage of the heat in. Take that share of the MW given.']],
      slips: k => Q * Math.pow(pr, -k), g, via: c => { const t = c(Math.pow(pr, k)); return [Q / t, Q * c(1 / t), Q - c(Q * c(1 - c(1 / t)))]; }, hints: ['The share thrown away is 1/r^exponent.', 'Multiply that share by the heat in.'],
      sense: `The other ${sig(Q - lost, 3)} MW is work. ${{ power: 'Many power stations use the hot exhaust again, to boil water for a steam turbine.', heli: 'In a helicopter most of it goes to the shaft that turns the rotor.', micro: 'Small generators often use the hot exhaust to heat the building.' }[key]}` };
  }
};

/* ---------- c2.peak: the squeeze that gives the most work from each kilogram ---------- */
S['c2.peak'] = {
  title: 'The squeeze that gives the most work', unit: 'c2',
  gen(r, o) {
    const v = pv('c2.peak', ['temp:core', 'ratio:heli', 'most:power', 'ratio:core', 'temp:he', 'most:heli', 'temp:micro', 'ratio:power', 'most:he'], o), [m, key] = v.split(':');
    const d = LOOPS[key], g = d.g, T2 = span(r, ...d.T2, 1), T4 = span(r, ...d.T4, 10), T3 = Math.sqrt(T2 * T4), tau = T3 / T2, pr = Math.pow(tau, 1 / g.k), w = g.cp * (T4 - 2 * T3 + T2), hot = g.gas === 'air' ? 'flame' : 'heater';
    const base = `${d.name} takes ${g.gas} in at ${sig(T2)} K and its ${hot} takes it to ${sig(T4)} K. Every part is perfect.`;
    const s1 = { label: 'Temperature after the squeeze at the peak, √(T₂T₄)', show: `√(${sig(T2)} × ${sig(T4)})`, v: T3, unit: 'K', tol: rel(T3, 0.003), traps: [[(T2 + T4) / 2, 'That is the average. The peak is at the square root of the product.']] };
    if (m === 'temp') return { m: 'temp', ctx: `${base} For the most work from each kilogram, how hot should the gas be after the squeeze?`, givens: [['T₂ in', T2, 'K'], ['T₄ at its hottest', T4, 'K']],
      steps: [{ label: 'Multiply the two temperatures', show: `${sig(T2)} × ${sig(T4)}`, v: T2 * T4, unit: 'K²' }, { ...s1, label: 'Square root', show: `√${sig(T2 * T4, 6)}` }],
      ask: 'Temperature after the squeeze T₃', ans: T3, unit: 'K', tol: rel(T3, 0.005), via: c => [Math.sqrt(c(T2 * T4)), T2 * c(Math.sqrt(c(T4 / T2)))],
      traps: [[(T2 + T4) / 2, 'That is the average. At the peak T₃ = √(T₂T₄), which is lower.'], [T2 * T4, 'Take the square root of the product.'], [T3 - 273.15, 'That is in °C. The question asks for kelvin.'], [T4 / T2, 'That is a ratio. Multiply the two temperatures and take the square root.'], [Math.sqrt(T4 / T2) , 'That is how many times hotter the gas gets. Multiply it by T₂.']],
      hints: ['At the peak, the squeezed gas and the exhaust are equally hot.', 'T₃ = √(T₂ × T₄), in kelvin.'],
      judge: { q: 'Why is the work most there?', ...(() => { const c = ['The exhaust is as cold as it can be', 'T₃ + T₉ is as small as it can be', 'The gas is squeezed as hard as it can be'], n = Math.floor(r() * 3); return { choices: c.map((_, i) => c[(i + n) % 3]), ans: (4 - n) % 3 }; })(), hint: 'The work is cp × (T₄ + T₂ − T₃ − T₉). T₂ and T₄ are fixed. Squeezing harder cools the exhaust but heats T₃.' },
      sense: `Then the exhaust leaves at T₄ ÷ (T₃ ÷ T₂) = ${sig(T4 / tau, 4)} K too: equally hot, as it should be.` };
    if (m === 'ratio') return { m: 'ratio', ctx: `${base} What pressure ratio gives the most work from each kilogram? The exponent is ${g.k}.`, givens: [['T₂ in', T2, 'K'], ['T₄ at its hottest', T4, 'K'], ['exponent', g.k, '']],
      steps: [s1, { label: 'Temperature ratio T₃ ÷ T₂', show: `${sig(T3)} ÷ ${sig(T2)}`, v: tau, unit: '', tol: Math.max(tau * 0.003, 0.0051) }, { label: 'Undo the power: r = ratio^(1 ÷ exponent)', show: `${sig(tau)}^(1 ÷ ${g.k})`, v: pr, unit: '', tol: rel(pr, 0.015), traps: [[Math.pow(tau, g.k), 'To undo a power, raise to 1 ÷ the exponent.']] }],
      ask: 'Pressure ratio r', ans: pr, unit: '(ratio)', tol: rel(pr, 0.015),
      traps: [[tau, 'That is the temperature ratio. Undo the power to get the pressure ratio.'], [Math.pow(T4 / T2, 1 / g.k), 'That squeezes the air all the way to the flame temperature, with no room left to burn fuel. Use T₃ = √(T₂T₄).'], [Math.pow(tau, g.k), 'To undo a power, raise to 1 ÷ the exponent, not to the exponent.'], [T4 / T2, 'That is T₄ ÷ T₂. Start from T₃ = √(T₂T₄).']],
      slips: k => Math.pow(tau, 1 / k), g, via: c => { const a = c(Math.sqrt(c(T2 * T4))), t = c(a / T2), h = c(T4 / T2); return [Math.pow(t, 1 / g.k), Math.pow(t, c(1 / g.k)), Math.pow(h, 1 / (2 * g.k)), Math.pow(h, c(1 / (2 * g.k)))]; }, hints: ['First find T₃ = √(T₂T₄).', 'Then r = (T₃ ÷ T₂)^(1 ÷ exponent).'],
      sense: key === 'core' ? 'The curve is flat near its top, so airliner designers go well past this ratio: they lose little work and save fuel.' : 'The curve is flat near its top, so a designer can move some way from this ratio and lose little work.' };
    return { m: 'most', ctx: `${base} Squeezed for the most work, how much work does each kilogram make? Take cp = ${sig(g.cp, 5)} kJ/(kg·K).`, givens: [['T₂ in', T2, 'K'], ['T₄ at its hottest', T4, 'K'], ['cp', g.cp, 'kJ/(kg·K)']],
      steps: [s1, { label: 'Heat in, cp(T₄ − T₃)', show: `${sig(g.cp, 5)} × (${sig(T4)} − ${sig(T3)})`, v: g.cp * (T4 - T3), unit: 'kJ/kg', tol: Math.max(tc(g.cp * (T4 - T3)), g.cp * 0.6), traps: [[g.cp * (T4 - T2), `The squeeze already heated the gas to T₃: the ${g.gas === 'air' ? 'fire' : 'heater'} only heats it from there.`]] },
        { label: 'Heat thrown away, cp(T₃ − T₂): the exhaust is as hot as T₃', show: `${sig(g.cp, 5)} × (${sig(T3)} − ${sig(T2)})`, v: g.cp * (T3 - T2), unit: 'kJ/kg', tol: Math.max(tc(g.cp * (T3 - T2)), g.cp * 0.6) },
        { label: 'Work = in − out', show: `${sig(g.cp * (T4 - T3))} − ${sig(g.cp * (T3 - T2))}`, v: w, unit: 'kJ/kg', tol: Math.max(tc(w), g.cp * 1.1), via: c => [c(g.cp * (T4 - T3)) - c(g.cp * (T3 - T2))] }],
      ask: 'Work per kilogram', ans: w, unit: 'kJ/kg', tol: Math.max(tc(w), g.cp * 1.1), via: c => { const a = c(Math.sqrt(c(T2 * T4))); return net(c, g.cp, T2, a, T4, a); },
      traps: [[g.cp * (T4 - T3), 'That is the heat in. Take away the heat thrown out.'], [w / g.cp, g.cp > 2 ? 'That is in kelvin: multiply by cp.' : `Use the cp given, ${sig(g.cp, 5)} kJ/(kg·K): taking it as 1 is 0.45 % off.`], [g.cp * (T4 - T2), 'That heats the gas from T₂ to T₄. The squeeze does the first part, and the exhaust takes some away.']],
      hints: ['At the peak, T₃ = T₉ = √(T₂T₄).', 'Work = cp(T₄ − T₃) − cp(T₉ − T₂).'],
      sense: 'No other pressure ratio gets more work from each kilogram between these two temperatures.' };
  }
};

/* ---------- c2.derive: rearrange and derive ---------- */
S['c2.derive'] = {
  title: 'Rearrange and derive (formulas)', unit: 'c2', kind: 'formula',
  gen(r, o) {
    /* n and k stay inside 0 to 1 for the runtime's formula check, which draws its test values modulo 1 (kit change request c2-KCR-1) */
    const vT = { T2: [220, 310], T3: [500, 950], T4: [1300, 2000], T9: [400, 900] };
    /* m is the method, so a worked example and the learner's formula are solved the same way: solve (one plain rearrangement),
       power (undo a power), alg (write it out from the definitions), sub (substitute, then cancel). The runtime opens a formula
       skill with { first: false } and no solo or proof: that first pair is always two plain rearrangements. */
    const items = [
      { m: 'solve', ctx: 'The squeeze and the expansion have the same temperature ratio: T₃/T₂ = T₄/T₉. Write the exhaust temperature T₉.', ask: 'T₉ =', expr: 'T4*T2/T3', vars: { T2: vT.T2, T3: vT.T3, T4: vT.T4 },
        traps: [['T4*T3/T2', 'That is hotter than the flame. The expansion cools: divide T₄ by the ratio T₃/T₂.'], ['T3/(T2*T4)', 'Turn both sides over first: T₉/T₄ = T₂/T₃.'], ['T4 - (T3 - T2)', 'The ratio is the same, not the difference: the hot side falls by more kelvin than the cold side rose.']], hints: ['T₉ is T₄ divided by the ratio T₃/T₂.'],
        work: ['T₃/T₂ = T₄/T₉', 'Turn both sides over: T₂/T₃ = T₉/T₄', 'Multiply by T₄: T₉ = T₄T₂/T₃'], show: 'T₉ = T₄T₂/T₃' },
      { m: 'solve', ctx: 'The fire adds q kJ to each kilogram: q = cp(T₄ − T₃). Write the flame temperature T₄. Type cp as c.', ask: 'T₄ =', expr: 'T3 + q/c', vars: { q: [500, 1300], c: [0.9, 1.3], T3: vT.T3 },
        traps: [['q/c', 'That is only the rise. The air was already at T₃: add it.'], ['q/c - T3', 'Add T₃, do not subtract it: the fire heats the air from T₃ up.'], ['(T3 + q)/c', 'Only q is divided by cp.'], ['T3 + q*c', 'Divide the heat by cp to get kelvin.']], hints: ['Divide by cp, then move T₃ across.'],
        work: ['q = cp(T₄ − T₃)', 'Divide by cp: q/cp = T₄ − T₃', 'Add T₃: T₄ = T₃ + q/cp'], show: 'T₄ = T₃ + q/cp' },
      { m: 'solve', ctx: 'A loop turns the share η of its heat into work. Its fuel gives H megajoules for each kilogram, and it must make W megawatts of work. Write the fuel it burns each second, in kg/s. Use n for η.', ask: 'Fuel flow =', expr: 'W/(n*H)', vars: { W: [1, 90], n: [0.3, 0.45], H: [40, 50] },
        traps: [['W*n/H', 'That is less fuel for a poorer engine. Work is η times the heat: divide by η.'], ['W/H', 'That turns all the heat into work. Only the share η becomes work.'], ['n*H/W', 'Inverted: more work needs more fuel, so W goes on top.'], ['W/n', 'That is the heat needed, in MW. Divide it by H to get kilograms each second.']], hints: ['Heat needed each second = fuel flow × H. Work = η × that heat.'],
        work: ['W = η × fuel flow × H', 'Divide both sides by ηH: fuel flow = W/(ηH)'], show: 'W/(ηH)' },
      { m: 'solve', easy: true, ctx: 'For a perfect loop, η = 1 − T₂/T₃. Write T₃, the temperature the squeeze must reach, using n for η.', ask: 'T₃ =', expr: 'T2/(1 - n)', vars: { T2: [220, 310], n: [0.3, 0.45] },
        traps: [['T2*(1 - n)', 'That is colder than T₂. The squeeze heats the air: divide by 1 − η.'], ['T2/n', 'Take η to the other side first: T₂/T₃ = 1 − η.'], ['1 - T2/n', 'Get T₂/T₃ alone first: T₂/T₃ = 1 − η.']], hints: ['Move T₂/T₃ to one side: T₂/T₃ = 1 − η.'],
        work: ['η = 1 − T₂/T₃', 'So T₂/T₃ = 1 − η', 'T₃ = T₂/(1 − η)'], show: 'T₃ = T₂/(1 − η)' },
      { m: 'alg', ctx: 'The net work from each kilogram is the heat in minus the heat thrown away. Write it with cp and all four temperatures. Type cp as c.', ask: 'w =', expr: 'c*((T4 - T3) - (T9 - T2))', vars: { c: [0.9, 5.3], ...vT },
        traps: [['c*(T4 - T3)*(1 - T2/T3)', 'True for a perfect loop, and shorter. Here, write the two heats out, with all four temperatures.'], ['c*((T4 - T3) + (T9 - T2))', 'The heat thrown away is lost: subtract it.'], ['c*(T4 - T9)', 'That is all the work the expansion gives. Take off the squeezing work, cp(T₃ − T₂).'], ['c*(T4 - T3 - T9 - T2)', 'Brackets: subtract the whole difference (T₉ − T₂), so T₂ is added back.'], ['c*(T4 - T3)', 'That is only the heat in.']], hints: ['Heat in: cp(T₄ − T₃). Heat out: cp(T₉ − T₂).'],
        work: ['Heat in: cp(T₄ − T₃)', 'Heat thrown away: cp(T₉ − T₂)', 'w = cp[(T₄ − T₃) − (T₉ − T₂)]'], show: 'w = cp[(T₄ − T₃) − (T₉ − T₂)]: the same as expansion work minus squeezing work.' },
      { m: 'power', ctx: 'A perfect squeeze gives T₃ = T₂ × r^k, where k is the exponent. Write the pressure ratio r.', ask: 'r =', expr: '(T3/T2)^(1/k)', vars: { T2: [220, 310], T3: [500, 950], k: [0.25, 0.4] },
        traps: [['(T3/T2)^k', 'To undo a power k, raise to 1/k.'], ['T3/T2/k', 'k is a power: undo it with a power, not a division.'], ['(T2/T3)^(1/k)', 'Inverted: the squeezed temperature goes on top.'], ['T3/T2', 'That is r^k. Undo the power as well.']], hints: ['Divide by T₂, then raise both sides to the power 1/k.'],
        work: ['T₃ = T₂ × r^k', 'Divide by T₂: r^k = T₃/T₂', 'Raise both sides to 1/k: r = (T₃/T₂)^(1/k)'], show: 'r = (T₃/T₂)^(1/k)' },
      { m: 'power', ctx: 'A perfect loop has η = 1 − 1/r^k, where k is the exponent. Write the pressure ratio r that gives an efficiency η. Use n for η.', ask: 'r =', expr: '(1/(1 - n))^(1/k)', vars: { n: [0.3, 0.45], k: [0.25, 0.4] },
        traps: [['(1/(1 - n))^k', 'To undo a power k, raise to 1/k.'], ['(1/n)^(1/k)', 'Get 1/r^k alone first: it is 1 − η, not η.'], ['1/(1 - n)', 'That is r^k. Undo the power as well.'], ['(1 - n)^(1/k)', 'That is 1/r. Turn it over.']], hints: ['First 1/r^k = 1 − η, so r^k = 1/(1 − η).'],
        work: ['η = 1 − 1/r^k', 'So 1/r^k = 1 − η, and r^k = 1/(1 − η)', 'r = (1/(1 − η))^(1/k)'], show: 'r = (1/(1 − η))^(1/k): you use this in the design task.' },
      { m: 'alg', ctx: 'A fire gives Q megawatts of heat, and a share η of it becomes work. Write the megawatts thrown away. Use n for η.', ask: 'Heat thrown away =', expr: 'Q*(1 - n)', vars: { Q: [1, 900], n: [0.3, 0.45] },
        traps: [['Q*n', 'That is the work. The rest is thrown away.'], ['Q - n', 'η is a share of Q: take away ηQ, not η.'], ['Q/(1 - n)', 'That is more than Q. The share thrown away is 1 − η of it.']], hints: ['The share thrown away is 1 − η.'],
        work: ['Work: ηQ', 'The rest: Q − ηQ', '= Q(1 − η)'], show: 'Q(1 − η)' },
      { m: 'alg', ctx: 'A perfect loop turns the share 1 − T₂/T₃ of its heat into work. The heat in is cp(T₄ − T₃). Write the work per kilogram using only cp, T₂, T₃ and T₄. Type cp as c.', ask: 'w =', expr: 'c*(T4 - T3)*(1 - T2/T3)', vars: { c: [0.9, 5.3], T2: vT.T2, T3: vT.T3, T4: vT.T4 },
        traps: [['c*(T4 - T3)*T2/T3', 'That is the heat thrown away. The work is the share 1 − T₂/T₃.'], ['c*(T4 - T3)', 'That is the heat in. Multiply by the share that becomes work.'], ['c*(T4 - T3)/(1 - T2/T3)', 'Work is a share of the heat: multiply by it, do not divide.']], hints: ['Work = heat in × efficiency.'],
        work: ['Heat in: cp(T₄ − T₃)', 'Share that becomes work: 1 − T₂/T₃', 'w = cp(T₄ − T₃)(1 − T₂/T₃)'], show: 'w = cp(T₄ − T₃)(1 − T₂/T₃)' },
      { m: 'power', ctx: 'At the squeeze that gives the most work, the squeezed air and the exhaust are equally hot: T₉ = T₃. In a perfect loop T₃ × T₉ = T₂ × T₄. Write T₃ at the peak.', ask: 'T₃ =', expr: '(T2*T4)^(1/2)', vars: { T2: vT.T2, T4: vT.T4 },
        traps: [['T2*T4', 'That is T₃². Take the square root.'], ['(T4/T2)^(1/2)', 'That is T₃/T₂ at the peak. Multiply it by T₂.'], ['(T2 + T4)/2', 'That is the average. Put T₃ in place of T₉: T₃ × T₃ = T₂ × T₄.']], hints: ['Put T₃ in place of T₉.'],
        work: ['T₃ × T₉ = T₂ × T₄, and T₉ = T₃', 'So T₃² = T₂T₄', 'T₃ = √(T₂T₄)'], show: 'T₃ = √(T₂T₄): the squeezed air and the exhaust are equally hot.' },
      { m: 'power', ctx: 'At the squeeze that gives the most work per kilogram, T₃² = T₂T₄, and T₃ = T₂ × r^k. Write the pressure ratio r at the peak using T₂, T₄ and k.', ask: 'r =', expr: '(T4/T2)^(1/(2*k))', vars: { T2: vT.T2, T4: vT.T4, k: [0.25, 0.4] },
        traps: [['(T4/T2)^(1/k)', 'That squeezes the air all the way to T₄. The peak is at the square root of T₄/T₂: halve the power.'], ['(T4/T2)^(2/k)', 'A square root halves the power: 1/(2k).'], ['(T4/T2)^(k/2)', 'To undo the power k, use 1/k: the power is 1/(2k).']], hints: ['T₃/T₂ = √(T₄/T₂) = (T₄/T₂)^(1/2). Then undo the power k.'],
        work: ['T₃² = T₂T₄, so (T₃/T₂)² = T₄/T₂', 'T₃/T₂ = r^k, so r^(2k) = T₄/T₂', 'r = (T₄/T₂)^(1/(2k))'], show: 'r = (T₄/T₂)^(1/(2k))' },
      { m: 'sub', ctx: 'The turbines must first pay for the squeeze. The squeeze takes the share (T₃ − T₂)/(T₄ − T₉) of the expansion work. In a perfect loop T₉ = T₄T₂/T₃. Put that in and simplify: write the share with only two temperatures.', ask: 'Share =', expr: 'T3/T4', vars: vT,
        traps: [['(T3 - T2)/(T4 - T9)', 'True, but not simplified yet. Put T₉ = T₄T₂/T₃ in: T₄ − T₉ = T₄(T₃ − T₂)/T₃.'], ['T4/T3', 'Inverted: that is more than 1. The squeeze takes less than the expansion gives.'], ['1 - T3/T4', 'That is the share left over. The question asks what the squeeze takes.'], ['T2/T3', 'That is the share of the heat thrown away. Here you compare two works.']], hints: ['Put T₉ in below the line: T₄ − T₉ = T₄ − T₄T₂/T₃. Take T₄/T₃ outside a bracket.', 'T₄ − T₉ = (T₄/T₃)(T₃ − T₂). Now T₃ − T₂ is above and below the line: cancel it.'],
        work: ['T₄ − T₉ = T₄(1 − T₂/T₃) = T₄(T₃ − T₂)/T₃', 'Share: (T₃ − T₂) ÷ [T₄(T₃ − T₂)/T₃]', 'T₃ − T₂ cancels: T₃/T₄'], show: 'T₃/T₄: engineers call this the back-work ratio. A hotter flame leaves more work over.' },
      { m: 'sub', ctx: 'The share of the heat thrown away is (T₉ − T₂)/(T₄ − T₃). In a perfect loop T₉ = T₄T₂/T₃. Put that in and simplify: write the share with only two temperatures.', ask: 'Share =', expr: 'T2/T3', vars: vT,
        traps: [['(T9 - T2)/(T4 - T3)', 'True, but not simplified yet. Put T₉ = T₄T₂/T₃ in.'], ['1 - T2/T3', 'That is the share that becomes work. The question asks for the share thrown away.'], ['T3/T2', 'Inverted: that is more than 1, and a share cannot be.'], ['T9/T4', 'True, and the same number. The question wants it with the two temperatures of the squeeze: T₉/T₄ = T₂/T₃.']], hints: ['Put T₉ in above the line: T₉ − T₂ = T₄T₂/T₃ − T₂. Take T₂/T₃ outside a bracket.', 'T₉ − T₂ = (T₂/T₃)(T₄ − T₃). Now T₄ − T₃ is above and below the line: cancel it.'],
        work: ['T₉ − T₂ = T₄T₂/T₃ − T₂ = (T₂/T₃)(T₄ − T₃)', 'Share: (T₂/T₃)(T₄ − T₃) ÷ (T₄ − T₃)', 'T₄ − T₃ cancels: T₂/T₃'], show: 'T₂/T₃: the flame temperature has gone.' },
      { m: 'sub', ctx: 'In a perfect loop the net work is cp(T₄ − T₃)(T₃ − T₂)/T₃. The squeeze takes cp(T₃ − T₂). Divide the net work by the squeezing work and simplify: use only T₃ and T₄.', ask: 'Net work ÷ squeezing work =', expr: '(T4 - T3)/T3', vars: { T3: vT.T3, T4: vT.T4 },
        traps: [['T4/T3', 'That is the whole expansion work over the squeezing work. Net work is what is left after the squeeze is paid for: 1 less.'], ['T3/(T4 - T3)', 'Inverted: the net work goes on top.'], ['T4 - T3', 'The T₃ below the line stays.']], hints: ['Write it as one fraction: cp(T₄ − T₃)(T₃ − T₂)/T₃ over cp(T₃ − T₂).', 'cp and T₃ − T₂ are above and below the line: cancel both.'],
        work: ['cp(T₄ − T₃)(T₃ − T₂)/T₃ ÷ [cp(T₃ − T₂)]', 'cp cancels: (T₄ − T₃)(T₃ − T₂)/T₃ ÷ (T₃ − T₂)', 'T₃ − T₂ cancels: (T₄ − T₃)/T₃'], show: '(T₄ − T₃)/T₃: above 1, the engine has more work left over than its squeeze takes.' }
    ];
    if (o && o.first === false && !o.solo && !o.proof && !(window.JetFun && window.JetFun.kind && window.JetFun.kind('c2.derive', items) >= 0)) { const i = Math.floor(Math.random() * 3); K.LASTV = 'c2.derive:' + i; K.LASTN = items.length; return items[i]; }
    return pv('c2.derive', items, o);
  }
};

/* Rounding along the way (the course's one rule): full and 4-figure in-between values are always accepted, by every taught route, and so
   is the result typed to 3 figures. 3-figure in-between values are accepted too, unless that would bring a trap inside 1.5 times the
   tolerance (where the runtime throws the problem away): then the tolerance stays and that miss gets its own message. */
const KEEP = 'That is what 3-figure values along the way can give. Keep at least 4 figures until the last step.', figs = n => v => v ? +v.toPrecision(n) : 0;
const least = o => Math.max(o.tol || Math.abs(o.ans ?? o.v) * 0.01, s3(o.ans ?? o.v) * 1.001);   // never tighter than 3 figures, in the answer and in every guided box
const fit = (o, ans) => { const typed = vs => vs.flatMap(v => [v, figs(4)(v), figs(3)(v), figs(3)(figs(4)(v))]), off = vs => Math.max(...vs.map(v => Math.abs(v - ans))) * 1.0001;
  const base = Math.max(least(o), off(typed(o.via(v => v))), off(typed(o.via(figs(4))))), v3 = typed(o.via(figs(3))), wide = Math.max(base, off(v3));
  const trapped = (o.traps || []).some(([x]) => Math.abs(x - ans) <= 1.51 * wide || Math.abs(figs(3)(x) - ans) <= 1.21 * wide);
  o.tol = trapped ? base : wide; o.keep = trapped ? [...new Set(v3.map(figs(12)))].filter(v => Math.abs(v - ans) > base).map(v => [v, KEEP]) : []; delete o.via; };
/* `slips` (above) becomes one more trap, on the final answer; then the tolerances are fitted */
/* the message only replaces a miss (the course's rule; t1 carries the same): a value the page answers with a free note keeps that note.
   Free are the answer rounded to 1 to 3 figures or cut off at 2 or 3 and, in a box with boxes above it (`chain`), every value within
   1 % of the answer, unless a slip claims it. A trap claims what lies within 1 % of it, so a value that would claim a free one is left out.
   The problem's own traps serve the answer typed alone and the last box alike, and only the box gives that wider free note. So the list
   is made for the answer alone, and the box before the last carries the message at a value nobody types (NEVER): the page does not
   repeat a message a box above has, so the last box keeps its free notes (KCR 14 asks for a trap that is checked after them). */
const NEVER = -1e9;
const claimed = (v, ans, tol, traps) => { const t = K.LP.nearestTrap(v, traps, tol); return !!t && Math.abs(v - t[0]) < Math.abs(v - ans); };
const fair = (keep, ans, tol, traps, chain) => { const q = n => 10 ** (Math.floor(Math.log10(Math.abs(ans))) - n + 1), near = chain ? [...Array(203).keys()].map(k => (Math.round(ans / q(4)) + k - 101) * q(4)).filter(x => Math.abs(x - ans) <= Math.abs(ans) * 0.01) : [];
  const free = [...[1, 2, 3].map(n => Math.round(ans / q(n)) * q(n)), ...[2, 3].map(n => Math.trunc(ans / q(n)) * q(n)), ...near, ...(chain ? keep.map(k => k[0]).filter(x => Math.abs(x - ans) <= Math.abs(ans) * 0.01) : [])].filter(x => Math.abs(x - ans) > tol && !claimed(x, ans, tol, traps));
  return keep.filter(([v]) => !free.some(x => Math.abs(x - v) <= Math.max(tol, Math.abs(v) * 0.01) && Math.abs(x - v) < Math.abs(x - ans))); };
/* a value held back must not fall to a slip instead: the learner would be told of a mistake they did not make. Such a problem is drawn again */
const blamed = p => [p, ...(p.steps || [])].some((o, i) => { if (!o.keep || !o.keep.length) return false; const a = o.ans ?? o.v, t = o.traps || [], k = fair(o.keep, a, o.tol, t, i > 1), all = [...t, ...k];
  return o.keep.some(([v]) => { const n = K.LP.nearestTrap(v, all, o.tol); return !!n && n[1] !== KEEP && Math.abs(v - n[0]) < Math.abs(v - a); }); });
/* no draw where a wrong method gives the right answer: the runtime drops such a trap without a word, so the problem is drawn again here,
   for the answer and for every guided box; so is one where 3-figure working lands on another mistake's value. `raw` is this output, before the runtime touches it (the tests count on it) */
const leaks = p => [p, ...(p.steps || [])].some(o => { const a = o.ans ?? o.v; return a !== undefined && (o.traps || []).some(([t]) => Math.abs(t - a) <= least(o) || (o.keep || []).some(([v]) => Math.abs(v - t) < 1e-6 * Math.abs(a)) || (o === p && Math.abs(figs(3)(t) - a) <= least(o))); });
Object.values(S).forEach(s => { const g0 = s.gen, one = (r, o) => { const p = g0(r, o); if (p.slips) p.traps = [...p.traps, ...slipK(p.g || AIR, p.ans, p.tol, p.slips)]; delete p.slips; delete p.g;
  if (p.via) fit(p, p.ans); (p.steps || []).forEach(x => { if (x.via) fit(x, x.v); else x.tol = least(x); }); return p; };
  s.gen = s.raw = (r, o) => { let p = one(r, o); const again = q => leaks(q) || blamed(q); if (s.kind !== 'formula' && again(p)) { PIN = +String(K.LASTV).split(':').pop(); try { for (let n = 0; n < 200 && again(p); n++) p = one(r, o); } finally { PIN = null; } } return p; }; });
K.add(S);
/* where the unit's pictures are loaded, a problem shows the loop with its symbols, no values (`tri` is the runtime's switch for `pic`) */
/* the "keep 4 figures" messages go on last: the runtime redraws a problem whose traps sit this close to the answer */
Object.keys(S).forEach(id => { const s = window.JetSkills[id], g1 = s.gen; s.pic = p => window.C2P.symbols(/helium/i.test(p.ctx || ''), id === 'c2.peak'); s.gen = (r, o) => { const p = g1(r, o); if (window.C2P && window.C2P.eff) p.tri = true; const st = p.steps || [], last = st.length - 1;
  [p, ...st].forEach((x, i) => { if (!x.keep) return; if (x.keep.length) { x.keepAt = x.keep.map(k => k[0]); /* for the tests */ if (i < 1 || i <= last) x.traps = [...(x.traps || []), ...fair(x.keep, x.ans ?? x.v, x.tol, x.traps || [], i > 1)]; } delete x.keep; });
  if (last > 0 && p.keepAt) st[last - 1].traps = [...(st[last - 1].traps || []), [NEVER, KEEP]];
  return p; }; });
})();
