/* Jet Engine Academy · unit t3 skills (plan v2 §3): the ideal gas law and gas properties.
   Loaded after the runtime, kit/lesson/skills-runtime.js, which documents the problem format and the rules.
   Skill ids are frozen once learners have progress on them: a renamed id needs an entry in the migration map.
   Almost every answer is a product or a ratio, so values kept to 3 figures on the way still pass: test/routes.mjs draws thousands of
   problems and tries every taught route. fair() redraws a problem where a named mistake would land on, or near, a right value.
   Real-gas error: closed vessels stay at or below 2 MPa absolute, a hot aircraft tyre at or below 2.12 (nitrogen and air within about
   0.6 %, helium within 0.4 %). test/referee.mjs holds the figures the sense lines quote. */
(function () {
'use strict';
const K = window.JetSkillsRT, { cp, sig, cycle } = K, span = (...a) => +K.span(...a).toFixed(6);   // 0.105, never 0.10500000000000001
const S = {}, RG = K.LP.ref('const.R'), K0 = 273.15, PA = 101.3, JK = 'J/(kg·K)';
/* a running mission (kit/fun/short.js) says which type comes next: three types, easy to harder. Otherwise the worked example takes the first,
   and the rest come round in a cycle. The review page has no missions */
const pv = (key, a, o) => { const m = window.JetFun && window.JetFun.kind ? window.JetFun.kind(key, a) : -1, i = m >= 0 ? m : o && o.first ? 0 : -1; if (i < 0) return cycle(key, a);
  if (m >= 0) K.bags[key] = []; K.LASTV = key + ':' + i; K.LASTN = a.length; return a[i]; };
const rnd = (v, d) => +(Math.round(v / d) * d).toFixed(6), n5 = v => sig(v, 5);
const s3 = v => v === 0 ? 0 : 0.5 * 10 ** (Math.floor(Math.log10(Math.abs(v))) - 2), r3 = v => +v.toPrecision(3);
const tl = (v, p = 0.01) => Math.max(Math.abs(v) * p, s3(v) * 1.001);
/* a named mistake inside 1.5 tolerances of a right value, typed in full or to 3 figures: draw again. The same where a mistake would get
   another one's message, because the two read the same to 3 figures */
const mixed = T => T.some(([t, m]) => [t, r3(t)].some(y => T.reduce((a, b) => Math.abs(b[0] - y) < Math.abs(a[0] - y) ? b : a)[1] !== m));
const fair = make => { for (let i = 0; i < 500; i++) { const p = make(), hit = (v, tol, T) => (T || []).some(([t]) => Math.min(Math.abs(t - v), Math.abs(r3(t) - v)) <= 1.55 * tol);
  if (!p.redraw && !mixed(p.traps) && r3(p.ans) !== 1000 && !hit(p.ans, p.tol, p.traps) && !p.steps.some(s => hit(s.v, s.tol, s.traps) || s.key && s.traps && mixed(s.traps))) return p; } throw new Error('t3 skills: no fair draw'); };
/* right 3-figure working must land on the answer. Every mix is tried: each of n in-between values in full, to 4 or to 3 figures (q), and each of w
   conversions with 273.15, 273.2 or 273 (k; the °C values are whole numbers, so 273 is also the 3-figure kelvin). A draw where one mix would
   miss is drawn again */
const OFF = [273.15, 273.2, 273], late = (n, w, way, v, tol) => { for (let b = 0; b < 3 ** n; b++) for (let h = 0; h < 3 ** w; h++) for (const x of way(i => OFF[Math.floor(h / 3 ** i) % 3], (i, y) => { const f = Math.floor(b / 3 ** i) % 3; return f ? +y.toPrecision(5 - f) : y; })) if (Math.abs(x - v) > tol || Math.abs(r3(x) - v) > tol) return true; return false; };
const KEEP = 'Keep full precision, or at least 4 figures, until the last step. Give 3 figures.';
/* which story a problem tells. The runtime asks for the worked example, the first guided problem and a repeated one in the same way, so a
   type tells its next story each time the learner has finished a problem since (JetPractice's count); every draw for one problem keeps one
   story. Without a page (tests), o.story picks it; else 0 with help and 1 on your own. */
const TOLD = {}, tell = (id, k, o, n) => { if (o && o.story !== undefined) return o.story % n; const J = window.JetPractice, t = J && J.skill ? (J.skill(id) || {}).tries : undefined; if (typeof t !== 'number') return o && o.solo ? 1 % n : 0;
  const key = id + k, a = TOLD[key]; if (!a) TOLD[key] = { t, i: t % n }; else if (a.t !== t) { a.t = t; a.i = (a.i + 1) % n; } return TOLD[key].i; };
const CELS = 'That used °C. The gas law needs kelvin: add 273.15 first.', GAUGE = 'That used the gauge reading. A gauge reads only the part above the outside air: add the outside pressure first.';
const KPA = 'The pressure is in kPa. Multiply by 1,000 for Pa.', WRONGR = 'That used air’s gas constant. This gas has its own R, given in the problem.';
/* steps every vessel problem shares */
const kelvin = (c, label = 'Temperature in kelvin') => ({ label, show: `${sig(c)} °C + 273.15`, v: c + K0, unit: 'K', tol: 0.51, traps: [[c, CELS]] });
const absP = (g, label = 'Pressure from empty space') => ({ label, show: `${sig(g)} kPa + ${PA} kPa`, v: g + PA, unit: 'kPa', tol: tl(g + PA, 0.006), traps: [[g, GAUGE], [g - PA, 'The gauge leaves the outside pressure out: add it.']] });

S['t3.mass'] = {
  title: 'Count the gas in a space', unit: 't3',
  intro: `Every problem here uses pV = mRT, so m = pV ÷ (RT). Three habits save you. Pressure in Pa, counted from empty space: a gauge reading needs the outside pressure added. Temperature in kelvin. Volume in cubic metres: 1,000 litres make 1 m³. ${KEEP}`,
  gen(r, o) { const k = pv('t3.mass', ['tank', 'cabin', 'airship', 'bottle', 'tyre'], o); return fair(() => S['t3.mass'].make(r, k, o)); },
  make(r, k, o) {
    const he = k === 'airship', n2 = k === 'bottle', Rg = he ? 2077 : n2 ? 296.8 : RG, gas = he ? 'helium' : n2 ? 'nitrogen' : 'air', gauge = !he && k !== 'cabin';
    const V = { tank: () => span(r, 0.15, 0.5, 0.01), cabin: () => span(r, 150, 900, 10), airship: () => span(r, 5000, 8200, 100), bottle: () => span(r, 0.02, 0.05, 0.001), tyre: () => span(r, 28, 45, 1) }[k]();
    const p = { tank: () => span(r, 600, 1000, 10), cabin: () => span(r, 75, 82, 0.5), airship: () => span(r, 98, 102, 0.5), bottle: () => span(r, 1200, 1850, 10), tyre: () => span(r, 210, 260, 5) }[k]();
    const c = k === 'cabin' ? span(r, 20, 25, 0.5) : span(r, 8, 32, 1), Vm = k === 'tyre' ? V / 1000 : V, P = gauge ? p + PA : p, T = c + K0, m = P * 1000 * Vm / (Rg * T), Rt = `For ${gas}, R = ${n5(Rg)} ${JK}`;
    const redraw = late(4, 1, (k, q) => { const V3 = q(0, Vm), P3 = q(1, P), T = c + k(0), RT = q(2, Rg * T), pV = q(3, P3 * 1000 * V3); return [q(3, P3 * 1000 / RT) * V3, pV / RT, q(2, pV / Rg) / T, q(2, pV / T) / Rg]; }, m, tl(m));
    const at0 = `${PA} kPa`, ctx = { tank: [`A workshop’s air tank has a volume of ${sig(V)} m³. Its gauge reads ${sig(p)} kPa above the outside air, which is at ${PA} kPa. The air inside is at ${sig(c)} °C. How many kilograms of air are in the tank? ${Rt}.`, `A paint sprayer runs from a steel vessel with room for ${sig(V)} m³ of air. The gauge on the vessel shows ${sig(p)} kPa above the outside air, and the outside air is at ${at0}. A thermometer inside shows ${sig(c)} °C. What is the mass of the air in the vessel? ${Rt}.`,
        `A train’s doors are moved by air from a steel cylinder under the floor. It has room for ${sig(V)} m³. The air in it is at ${sig(c)} °C, and its gauge reads ${sig(p)} kPa above the outside air (${at0}). What mass of air does it hold? ${Rt}.`],
      cabin: [`An airliner’s cabin holds ${sig(V)} m³ of air. In flight the pressure in the cabin is ${sig(p)} kPa, counted from empty space, and the air is at ${sig(c)} °C. How many kilograms of air are in the cabin? ${Rt}.`, `During a flight test, an engineer wants the mass of the air inside an aircraft. The sealed space measures ${sig(V)} m³. A sensor that counts from empty space shows ${sig(p)} kPa, and the air is at ${sig(c)} °C. What is the mass of that air? ${Rt}.`],
      airship: [`An airship holds ${sig(V)} m³ of helium at ${sig(p)} kPa, counted from empty space, and ${sig(c)} °C. How many kilograms of helium is that? ${Rt}.`, `A blimp that films football matches is filled with ${sig(V)} m³ of helium. The helium is at ${sig(c)} °C and ${sig(p)} kPa, counted from empty space. What is its mass? ${Rt}.`],
      bottle: [`A mechanic wheels out a nitrogen bottle of ${sig(V)} m³ to top up the tyres of small aircraft. It is nearly empty: its gauge reads ${sig(p)} kPa above the outside air, which is at ${PA} kPa. The bottle is at ${sig(c)} °C. How many kilograms of nitrogen are left in it? ${Rt}.`, `A racing team uses nitrogen for its wheel guns. One steel bottle, with room for ${sig(V)} m³, is running low: it is at ${sig(c)} °C, and its gauge shows ${sig(p)} kPa above the outside air (${at0}). What mass of nitrogen is still inside? ${Rt}.`],
      tyre: [`A car tyre holds ${sig(V)} litres of air. Its gauge reads ${sig(p)} kPa above the outside air, which is at ${PA} kPa. The air inside is at ${sig(c)} °C. How many kilograms of air are in the tyre? ${Rt}.`, `A van’s spare wheel has room for ${sig(V)} litres of air. The air is at ${sig(c)} °C, and a gauge shows ${sig(p)} kPa above the outside air (${at0}). What is the mass of the air in it? ${Rt}.`] }[k], text = ctx[tell('t3.mass', k, o, ctx.length)];
    const LIT = `Check the litres: 1,000 litres make 1 m³, so ${sig(V)} L is ${sig(V / 1000)} m³.`;
    const sense = { tank: 'About 1 to 7 kg. A cubic metre of outside air is about 1.2 kg, and this air is squeezed 7 to 11 times.',
      cabin: `At this pressure a cubic metre of air is about 0.9 kg, so expect roughly 0.9 × ${sig(V)} = ${sig(0.9 * V, 2)} kg.`,
      airship: 'About 770 to 1,440 kg. Air in the same space would weigh about 7 times as much: that difference is the lift.',
      bottle: 'About 0.28 to 1.2 kg. Real nitrogen at these pressures is within about 0.6 % of the gas law.',
      tyre: 'About 0.09 to 0.2 kg. The air in one tyre weighs about as much as an apple.' }[k];
    return { redraw, ctx: text, givens: [[k === 'tyre' ? 'volume, litres' : 'volume V', V, k === 'tyre' ? 'L' : 'm³'], [gauge ? 'gauge' : 'pressure p', p, 'kPa'], ...(gauge ? [['outside', PA, 'kPa']] : []), ['temperature', c, '°C'], ['R', Rg, JK]],
      steps: [...(gauge ? [absP(p)] : []), kelvin(c), { label: 'Mass', show: `m = pV ÷ (RT) = ${sig(P)} × 1,000 Pa × ${sig(Vm)} m³ ÷ (${n5(Rg)} × ${sig(T)} K)`, v: m, unit: 'kg', tol: tl(m) }],
      ask: 'Mass m', ans: m, unit: 'kg', tol: tl(m), multi: true,
      traps: [[P * 1000 * Vm / (Rg * c), CELS], [m / 1000, KPA], ...(gauge ? [[p * 1000 * Vm / (Rg * T), GAUGE]] : []), ...(he || n2 ? [[m * Rg / RG, WRONGR]] : []), ...(k === 'tyre' ? [[m * 1000, LIT], [m * 10, LIT], [m * 100, LIT]] : []), [1 / m, 'Turned over: m = pV ÷ (RT).']],
      hints: [`m = pV ÷ (RT), with p in Pa, T in kelvin${k === 'tyre' ? ' and V in cubic metres' : ''}.`, gauge ? 'Add the outside pressure to the gauge reading first.' : 'This pressure is already counted from empty space: only change kPa into Pa.'], sense };
  }
};

S['t3.state'] = {
  title: 'The same gas in a new state', unit: 't3',
  intro: `If no gas gets in or out, m and R stay the same, so pV ÷ T stays the same: p₁V₁ ÷ T₁ = p₂V₂ ÷ T₂. Leave out what does not change. In a rigid tank V stays the same, so p₂ = p₁ × T₂ ÷ T₁. At one temperature, V₂ = V₁ × p₁ ÷ p₂. Pressures from empty space, temperatures in kelvin. ${KEEP}`,
  gen(r, o) { const k = pv('t3.state', ['bag', 'balloon', 'cold', 'sun', 'brakes'], o); return fair(() => S['t3.state'].make(r, k, o)); },
  make(r, k, o) {
    const say = (...a) => a[tell('t3.state', k, o, a.length)];
    const UP = 'The ratio is turned over.';
    if (k === 'bag') {
      let V = span(r, 0.6, 1.4, 0.05); if (V === 1) V = 1.05; const a = span(r, 98, 102, 0.5), b = span(r, 75, 82, 0.5), v = V * a / b, q = a / b;
      return { ctx: say(`A soft, sealed bag holds ${sig(V)} litres of air on the ground, where the pressure is ${sig(a)} kPa. In flight the cabin’s pressure falls to ${sig(b)} kPa. The bag stays loose, so the air inside has the same pressure as the cabin, and it stays at the same temperature. What is its volume now, in litres?`,
          `A traveller packs a sealed, loose pouch with ${sig(V)} litres of air in it. The airport is at ${sig(a)} kPa. At cruise the cabin is at ${sig(b)} kPa, and just as warm. The pouch is still loose, so its air is at the cabin’s pressure. How many litres does that air fill now?`,
          `A parcel is padded with a soft, sealed air cushion. It holds ${sig(V)} litres of air at ${sig(a)} kPa. In the hold of an aircraft the pressure is ${sig(b)} kPa. The film is not tight, so the air inside is at that pressure too, and its temperature has not changed. What is the cushion’s volume there, in litres?`),
        givens: [['volume V₁', V, 'L'], ['p₁, ground', a, 'kPa'], ['p₂, cabin', b, 'kPa']],
        steps: [{ label: 'Pressure ratio', show: `p₁ ÷ p₂ = ${sig(a)} ÷ ${sig(b)}`, v: q, unit: '', tol: tl(q, 0.006), traps: [[1 / q, `${UP} The pressure falls, so the volume must grow.`]] }, { label: 'New volume', show: `V₂ = V₁ × p₁ ÷ p₂ = ${sig(V)} L × ${sig(q)}`, v, unit: 'L', tol: tl(v) }],
        ask: 'Volume V₂', ans: v, unit: 'L', tol: tl(v), traps: [[V / q, `${UP} Lower pressure outside lets the air take more room.`], [v - V, 'That is the growth. The question asks for the new volume.'], [V, 'The pressure changed, so the volume must change too.']],
        hints: ['m, R and T stay the same, so pV stays the same: p₁V₁ = p₂V₂.', 'V₂ = V₁ × p₁ ÷ p₂. The litres can stay: it is a ratio.'], sense: 'About 0.7 to 1.9 litres: 1.2 to 1.4 times as much room. The air is the same.' };
    }
    if (k === 'balloon') {
      const V = span(r, 2, 5, 0.1), a = span(r, 98, 102, 0.5), b = span(r, 6, 20, 0.5), c1 = span(r, 8, 28, 1), c2 = span(r, -58, -50, 1), A = c1 + K0, B = c2 + K0, v = V * a / b * B / A;
      return { ctx: say(`A weather balloon is let go with ${sig(V)} m³ of helium in it, at ${sig(a)} kPa and ${sig(c1)} °C. High up, the pressure is ${sig(b)} kPa and the helium is at ${sig(c2)} °C. The balloon’s skin is soft: take the pressure inside as equal to the pressure outside. What is its volume there?`,
          `Students lift a camera with a helium balloon. On the field they fill it with ${sig(V)} m³, at ${sig(c1)} °C and ${sig(a)} kPa. It climbs until the pressure is ${sig(b)} kPa and its helium is at ${sig(c2)} °C. The skin is thin and loose, so the pressure is the same on both sides. How much room does the helium take up there?`),
        givens: [['volume V₁', V, 'm³'], ['p₁', a, 'kPa'], ['T₁', c1, '°C'], ['p₂', b, 'kPa'], ['T₂', c2, '°C']],
        steps: [kelvin(c1, 'T₁ in kelvin'), { ...kelvin(c2, 'T₂ in kelvin'), traps: [[c2, CELS], [K0 - c2, 'The temperature is below zero: −' + -c2 + ' + 273.15.']] }, { label: 'New volume', show: `V₂ = V₁ × (p₁ ÷ p₂) × (T₂ ÷ T₁) = ${sig(V)} × (${sig(a)} ÷ ${sig(b)}) × (${sig(B)} ÷ ${sig(A)})`, v, unit: 'm³', tol: tl(v) }],
        ask: 'Volume V₂', ans: v, unit: 'm³', tol: tl(v), multi: true,
        traps: [[V * a / b, 'You left out the cold. Colder gas takes less room: multiply by T₂ ÷ T₁.'], [V * a / b * A / B, 'The temperature ratio is turned over. Colder gas takes less room.'], [V * b / a * B / A, 'The pressure ratio is turned over. Lower pressure lets the gas take more room.'], [V * a / b * c2 / c1, CELS], [Math.abs(V * a / b * c2 / c1), CELS]],
        hints: ['p₁V₁ ÷ T₁ = p₂V₂ ÷ T₂, with kelvin.', 'V₂ = V₁ × (p₁ ÷ p₂) × (T₂ ÷ T₁).'], sense: 'About 7 to 70 m³. The falling pressure wins over the cold by far, so balloons swell until they burst.' };
    }
    if (k === 'brakes') {
      const V = span(r, 0.1, 0.4, 0.01), g = span(r, 1300, 1500, 10), c1 = span(r, 10, 30, 1), c2 = c1 + span(r, 60, 90, 1), Rg = 296.8, A = c1 + K0, B = c2 + K0, P = g + PA, m = P * 1000 * V / (Rg * A), m2 = P * 1000 * V / (Rg * B), v = m - m2, tb = tl(v, 0.015), al = m * Rg / RG;
      const redraw = late(5, 2, (k, q) => { const P3 = q(0, P), TA = c1 + k(0), TB = c2 + k(1), x = q(3, P3 * 1000 * V / q(1, Rg * TA)); return [x - q(4, P3 * 1000 * V / q(2, Rg * TB)), x - q(4, x * TA / TB), x * q(4, 1 - q(2, TA / TB))]; }, v, tb);
      return { redraw, ctx: say(`An airliner’s main tyre holds ${sig(V)} m³ of nitrogen (R = ${sig(Rg)} ${JK}). At ${sig(c1)} °C its gauge reads ${sig(g)} kPa above the outside air, which is at ${PA} kPa. After hard braking the nitrogen is at ${sig(c2)} °C; the tyre keeps its volume. Someone then wrongly lets nitrogen out of the hot tyre until the gauge reads ${sig(g)} kPa again, still at ${sig(c2)} °C. How many kilograms of nitrogen were let out?`,
          `A cargo aircraft has landed and stopped hard. One tyre, with room for ${sig(V)} m³ of nitrogen (R = ${sig(Rg)} ${JK}), was set at ${sig(c1)} °C to a gauge reading of ${sig(g)} kPa above the outside air (${PA} kPa). Now its nitrogen is at ${sig(c2)} °C, in the same volume. A new mechanic makes a mistake: he bleeds the hot tyre back to ${sig(g)} kPa on the gauge, while it is still at ${sig(c2)} °C. What mass of nitrogen has he let go?`),
        givens: [['volume V', V, 'm³'], ['gauge', g, 'kPa'], ['outside', PA, 'kPa'], ['cold', c1, '°C'], ['hot', c2, '°C'], ['R', Rg, JK]],
        steps: [{ label: 'Mass in the cold tyre', show: `m₁ = pV ÷ (RT₁) = ${sig(P)} × 1,000 × ${sig(V)} ÷ (${sig(Rg)} × ${sig(A)})`, v: m, unit: 'kg', tol: tl(m, 0.006), traps: [[g * 1000 * V / (Rg * A), GAUGE], [P * 1000 * V / (Rg * c1), CELS], [al, WRONGR], [m / 1000, KPA]] },
          { label: 'Mass left', show: `m₂ = ${sig(P)} × 1,000 × ${sig(V)} ÷ (${sig(Rg)} × ${sig(B)})`, v: m2, unit: 'kg', tol: tl(m2, 0.006), traps: [[m, 'That is the mass before. The nitrogen is hotter now, so less of it fills the tyre at this pressure.']] },
          { label: 'Mass let out', show: `m₁ − m₂ = ${n5(m)} − ${n5(m2)}`, v, unit: 'kg', tol: tb }],
        ask: 'Mass let out', ans: v, unit: 'kg', tol: tb, multi: true,
        traps: [[m2, 'That is the mass left in the tyre. Subtract it from the mass at the start.'], [m, 'That is the mass at the start. How much is left when the gauge is back?'], [m * (B / A - 1), 'That compares with the hot mass. The tyre started with m₁ and ended with m₁ × T₁ ÷ T₂.'], [v * Rg / RG, WRONGR], [v * g / P, GAUGE], [P * 1000 * V / Rg * (1 / c1 - 1 / c2), CELS], [v / 1000, KPA]],
        hints: ['Find the mass twice with m = pV ÷ (RT): cold, and hot at the same gauge reading.', 'Same pressure and volume, but hotter: m₂ = m₁ × T₁ ÷ T₂.'], sense: 'About 0.26 to 1.8 kg, a sixth to a quarter of the gas. Once cold, that tyre is far too soft. So crews set the pressure cold. With real nitrogen, about 3 % more has to be let out.' };
    }
    const cold = k === 'cold', g = cold ? span(r, 220, 260, 5) : span(r, 600, 900, 10), c1 = span(r, 18, 28, 1);
    if (cold) {
      const c2 = span(r, -20, -4, 1), A = c1 + K0, B = c2 + K0, P = g + PA, P2 = P * B / A, v = P2 - PA;
      const redraw = late(3, 2, (k, q) => { const P3 = q(0, P), a = c1 + k(0), b = c2 + k(1); return [q(1, P3 * b / a) - PA, q(1, P3 * q(2, b / a)) - PA, q(1, q(2, P3 / a) * b) - PA]; }, v, tl(v, 0.011));
      return { redraw, ctx: say(`A car’s tyres are filled in a warm garage at ${sig(c1)} °C, to a gauge reading of ${sig(g)} kPa above the outside air (${PA} kPa). The car then stands outside all night at ${sig(c2)} °C. The tyres keep their volume and lose no air. What does the gauge read in the morning?`,
          `A small trailer stands in a heated hall. The air in its tyre is at ${sig(c1)} °C, and the gauge shows ${sig(g)} kPa above the outside air (${PA} kPa). Then it is parked in the snow beside the hall, and the tyre cools to ${sig(c2)} °C. The outside air is still at ${PA} kPa. The tyre has the same volume and has lost no air. What does the gauge show now?`),
        givens: [['gauge', g, 'kPa'], ['outside', PA, 'kPa'], ['warm', c1, '°C'], ['cold', c2, '°C']],
        steps: [absP(g, 'p₁ from empty space'), { label: 'p₂ from empty space', show: `p₂ = p₁ × T₂ ÷ T₁ = ${sig(P)} × ${sig(B)} ÷ ${sig(A)}`, v: P2, unit: 'kPa', tol: tl(P2, 0.008), traps: [[P * A / B, `${UP} Colder gas pushes less.`], [g * B / A, GAUGE]] }, { label: 'Gauge reading', show: `${sig(P2)} − ${PA}`, v, unit: 'kPa', tol: tl(v, 0.011) }],
        ask: 'Gauge reading', ans: v, unit: 'kPa', tol: tl(v, 0.011), multi: true,
        traps: [[P2, 'That is counted from empty space. A gauge shows it minus the outside pressure.'], [g * B / A, 'The ratio works only with pressure from empty space: add the outside pressure, multiply, then take it off again.'], [P * A / B - PA, `${UP} Colder gas pushes less.`], [P * c2 / c1 - PA, CELS], [g, 'The volume stays the same, but the air is colder, so its pressure falls.']],
        hints: ['Same volume, same mass: p₂ = p₁ × T₂ ÷ T₁, from empty space and in kelvin.', 'Add the outside pressure, multiply, and take it off again.'], judge: { q: 'The gauge reads less than in the warm. Did air leak out?', choices: ['Yes: a lower reading means that some air has gone', 'No: the same air is colder, so it pushes less'], ans: 1, hint: 'You found this lower reading with the mass unchanged.' },
        sense: 'About 160 to 240 kPa: a loss of roughly 10 kPa for each 8 to 10 degrees. No air escaped.' };
    }
    const v0 = span(r, 1.06, 1.16, 0.005), A = c1 + K0, P = g + PA, lim = rnd(P * v0 - PA, 5), P2 = lim + PA, B = A * P2 / P, v = B - K0;
    const ts = 1.5, q3 = r3(r3(P2) / r3(P));   // a draw where 3-figure pressures miss the ratio is drawn again
    return { redraw: Math.abs(q3 - P2 / P) > 0.0055 || late(4, 2, (k, q) => { const T = c1 + k(0), a = q(0, P), b = q(1, P2); return [q(3, T * q(2, b / a)) - k(1), q(3, q(2, T * b) / a) - k(1), q(3, q(2, T / a) * b) - k(1)]; }, v, ts), ctx: say(`A sealed steel air tank stands in the sun. At ${sig(c1)} °C its gauge reads ${sig(g)} kPa above the outside air (${PA} kPa). Its safety valve opens when the gauge reads ${sig(lim)} kPa. The tank keeps its volume. At what air temperature, in °C, does the valve open?`,
          `On a flat roof, a closed steel vessel of air warms up in the summer sun. This morning its air was at ${sig(c1)} °C, and its gauge showed ${sig(g)} kPa above the outside air (${PA} kPa). A valve lets air out as soon as the gauge shows ${sig(lim)} kPa. The volume does not change. How hot, in °C, is the air when that happens?`),
      givens: [['temperature now', c1, '°C'], ['gauge now', g, 'kPa'], ['valve opens at', lim, 'kPa'], ['outside', PA, 'kPa']],
      steps: [kelvin(c1, 'T₁ in kelvin'), { label: 'Pressure ratio', show: `p₂ ÷ p₁ = (${sig(lim)} + ${PA}) ÷ (${sig(g)} + ${PA})`, v: P2 / P, unit: '', tol: 0.0076, traps: [[P / P2, UP], [lim / g, GAUGE]].filter(([t]) => Math.abs(t - P2 / P) > 0.0118) }, { label: 'Temperature', show: `T₂ = T₁ × p₂ ÷ p₁, then − 273.15 for °C: ${sig(A)} K × ${sig(P2 / P)} − 273.15`, v, unit: '°C', tol: ts }],
      ask: 'Temperature', ans: v, unit: '°C', tol: ts, multi: true,
      traps: [[B, 'That is in kelvin. The question asks for °C.'], [c1 * P2 / P, CELS], [B - A, 'That is the rise. Add it to the temperature now.'], [A * lim / g - K0, GAUGE]],
      hints: ['Same volume, same mass: T₂ = T₁ × p₂ ÷ p₁, from empty space and in kelvin.', 'Add the outside pressure to both gauge readings.'], sense: 'About 34 to 77 °C. Strong sun can make dark steel very hot. This is one reason tanks have safety valves.' };
  }
};

/* the exit of a real compressor: from standard sea-level air to p kPa, with this efficiency; cp as in the table AIR below. Its perfect
   exit temperature has ∫ cp dT/T = R ln(p₂/p₁); the real one needs 1 ÷ efficiency times the work */
const exitT = (p, eff) => { let T = 288.15, s = RG * Math.log(p / 101.325), h = 0; const dT = 0.5; while (s > 0) { const c = at(AIR, T + dT / 2); s -= c * dT / (T + dT / 2); h += c * dT; T += dT; } let w = h / eff; T = 288.15; while (w > 0) { w -= at(AIR, T + dT / 2) * dT; T += dT; } return Math.round(T); };
S['t3.rho'] = {
  title: 'Density from pressure and temperature', unit: 't3',
  intro: `Density is the mass in one cubic metre: ρ = p ÷ (RT), with p in Pa and T in kelvin. To compare two places, use ratios: more pressure packs the gas, and more heat spreads it. ${KEEP}`,
  gen(r, o) { const k = pv('t3.rho', ['cruise', 'hot', 'exit', 'helium', 'two'], o); return fair(() => S['t3.rho'].make(r, k, o)); },
  make(r, k, o) {
    const say = (...a) => a[tell('t3.rho', k, o, a.length)];
    const isa = h => { const T = 288.15 - 0.0065 * h; return [T, 101.325 * (T / 288.15) ** (9.80665 / (0.0065 * RG))]; };
    if (k === 'two') {
      const h1 = span(r, 300, 1500, 100), h2 = span(r, 5000, 10000, 100), [Ta, pa] = isa(h1), [Tb, pb] = isa(h2), T1 = rnd(Ta, 0.1), T2 = rnd(Tb, 0.1), p1 = rnd(pa, 0.1), p2 = rnd(pb, 0.1), wind = span(r, 12, 45, 1), a = p2 / p1, b = T1 / T2, v = a * b;
      return { ctx: `${say('A pilot notes the pressure and temperature outside at two heights.', 'A weather balloon sends back readings from two heights.')} At ${sig(h1)} m: ${sig(p1)} kPa and ${sig(T1)} K. At ${sig(h2)} m: ${sig(p2)} kPa and ${sig(T2)} K, with a wind of ${sig(wind)} m/s. How dense is the air at the top, as a share of the air at the bottom? Give a decimal: 0.5 means half as dense.`,
        givens: [['p, bottom', p1, 'kPa'], ['T, bottom', T1, 'K'], ['p, top', p2, 'kPa'], ['T, top', T2, 'K'], ['wind', wind, 'm/s']],
        steps: [{ label: 'Pressure’s factor', show: `p top ÷ p bottom = ${sig(p2)} ÷ ${sig(p1)}`, v: a, unit: '', tol: tl(a, 0.006), traps: [[1 / a, 'Top over bottom: this factor is below 1.']] }, { label: 'The cold’s factor', show: `T bottom ÷ T top = ${sig(T1)} ÷ ${sig(T2)}`, v: b, unit: '', tol: tl(b, 0.006), traps: [[1 / b, 'Colder air is denser at equal pressure, so this one is above 1: turn it over.']] }, { label: 'Density, top ÷ bottom', show: `${sig(a)} × ${sig(b)}`, v, unit: '', tol: tl(v) }],
        ask: 'Density ratio', ans: v, unit: '(ratio, no unit)', tol: tl(v), multi: true,
        traps: [[b, 'That is what the cold alone would do. Colder air is denser, unless its pressure falls by more. Here it fell by far more.'], [a, 'That is the pressure’s part. The cold packs the air a little: multiply by T bottom ÷ T top.'], [a / b, 'The temperature ratio is turned over: cold makes the air denser.'], [1 / v, 'That is bottom ÷ top. The question asks for top ÷ bottom.']],
        hints: ['ρ = p ÷ (RT). R is the same at both heights, so it cancels.', 'Density ratio = pressure ratio × temperature ratio turned over. The wind plays no part.'], sense: 'About 0.35 to 0.7. It is colder at the top, yet the air is thinner: the fall in pressure wins.' };
    }
    const he = k === 'helium', Rg = he ? 2077 : RG; let p, T, c = null, ctx, sense;
    if (k === 'cruise') { const h = span(r, 8500, 10900, 10), [Ta, pa] = isa(h); T = rnd(Ta, 0.1); p = rnd(pa, 0.01); ctx = `${say(`An airliner cruises at ${sig(h)} m, in air at ${sig(p)} kPa and ${sig(T)} K. How dense is the air outside?`, `A research balloon drifts at ${sig(h)} m. Its sensors show ${sig(p)} kPa and ${sig(T)} K. What is the density of the air around it?`, `A business jet flies at ${sig(h)} m. The pilot’s screen gives the outside air as ${sig(T)} K and ${sig(p)} kPa. What is the mass of one cubic metre of it, in other words its density?`)} For air, R = ${n5(RG)} ${JK}.`; sense = 'About 0.36 to 0.5 kg/m³, well under half of the 1.2 kg/m³ on a runway at sea level.'; }
    else if (k === 'hot') { p = span(r, 76, 88, 0.1); c = span(r, 26, 40, 1); T = c + K0; ctx = `${say(`An airport lies high in the mountains. On a hot afternoon the air is at ${sig(p)} kPa, counted from empty space, and ${sig(c)} °C. How dense is it?`, `A helicopter must land at a mountain hospital in summer. The weather station there shows ${sig(c)} °C and ${sig(p)} kPa, counted from empty space. What is the density of the air?`)} For air, R = ${n5(RG)} ${JK}.`; sense = 'About 0.84 to 1.03 kg/m³, up to a third less than on a cool day by the sea. Engines, wings and rotors all have less air to work with.'; }
    else if (k === 'exit') { p = span(r, 2000, 4200, 10); T = exitT(p, 0.82 + 0.08 * r()); ctx = `${say(`Air leaves an airliner’s compressor at ${sig(p)} kPa and ${sig(T)} K. How dense is it there?`, `On a test stand, sensors just before an engine’s burner show air at ${sig(T)} K and ${sig(p)} kPa. What is its density?`)} For air, R = ${n5(RG)} ${JK}.`; sense = 'About 9.4 to 17 kg/m³: 8 to 14 times as dense as outside, although it is very hot. That is why the last blades are so short. Real air here is up to about 1.5 % less dense than the gas law says.'; }
    else { p = span(r, 150, 400, 1); c = span(r, 15, 35, 1); T = c + K0; ctx = `${say(`A test chamber for finding leaks is filled with helium at ${sig(p)} kPa, counted from empty space, and ${sig(c)} °C. How dense is the helium?`, `Before a new pipe is used, it is filled with helium to look for leaks: ${sig(c)} °C, and ${sig(p)} kPa counted from empty space. What is the density of the helium?`)} For helium, R = ${sig(Rg)} ${JK}.`; sense = 'About 0.23 to 0.67 kg/m³. Air in the same space would be about 7 times as dense.'; }
    const v = p * 1000 / (Rg * T);
    return { ctx, givens: [['pressure p', p, 'kPa'], ['temperature', c === null ? T : c, c === null ? 'K' : '°C'], ['R', Rg, JK]],
      steps: [c === null ? { label: 'Pressure in Pa', show: `${sig(p)} kPa × 1,000`, v: p * 1000, unit: 'Pa', tol: tl(p * 1000, 0.006), traps: [[p, KPA]] } : kelvin(c), { label: 'Density', show: `ρ = p ÷ (RT) = ${n5(p * 1000)} ÷ (${n5(Rg)} × ${sig(T)})`, v, unit: 'kg/m³', tol: tl(v) }],
      ask: 'Density ρ', ans: v, unit: 'kg/m³', tol: tl(v), multi: true,
      traps: [[v / 1000, KPA], [p * 1000 / (Rg * (c === null ? T - K0 : c)), CELS], [1 / v, 'Turned over: ρ = p ÷ (RT). What you found is the volume of one kilogram.'], ...(k === 'cruise' ? [[p * 1000 / (Rg * 288.15), 'That used sea-level temperature. Use the temperature up there.'], [101325 / (Rg * T), 'That counts the cold but keeps sea-level pressure. Use the pressure up there.']] : []), ...(he ? [[v * Rg / RG, WRONGR]] : [])],
      hints: ['ρ = p ÷ (RT).', c === null ? 'Change kPa into Pa: × 1,000. The temperature is already in kelvin.' : 'Change kPa into Pa (× 1,000), and °C into kelvin (+ 273.15).'], sense,
      ...(k === 'cruise' ? { judge: { q: 'Can that be right? Air on a runway by the sea has about 1.2 kg/m³.', choices: ['Yes: so high up, it should be well under half of that', 'No: air this cold should be denser than on the runway'], ans: 0, hint: 'Colder air is denser only at the same pressure. Up there the pressure is about a quarter to a third of the runway’s.' } } : {}) };
  }
};

/* gases whose R is far from air's. Nitrogen is left out: its R is so close that air's would pass. Carbon dioxide's cp climbs with
   temperature (NIST WebBook, Shomate equation, 298 to 1,200 K), so its problems differ; burnt gas has almost air's R, so it does not test R */
const GAS = [['helium', 5193, 2077], ['argon', 520.3, 208.1], ['carbon dioxide', 844, 188.9], ['methane', 2232, 518.3]];
const co2 = T => { const t = T / 1000; return Math.round((24.99735 + 55.18696 * t - 33.69137 * t * t + 7.948387 * t ** 3 - 0.136638 / (t * t)) / 0.04401); };
const named = r => { const u = r(); if (u < 0.08) return [...GAS[u < 0.04 ? 0 : 1], '']; const T = span(r, 300, 900, 1); return ['carbon dioxide', co2(T), 188.9, `At ${sig(T)} K, `]; };
S['t3.gamma'] = {
  title: 'cp, cv, R and γ', unit: 't3',
  intro: `Two links join these four: cp − cv = R, and γ = cp ÷ cv. Put cv = cp ÷ γ into the first and you get cp = γR ÷ (γ − 1). In a rigid, sealed box one degree costs cv. When the gas can push its surroundings away, it costs cp. ${KEEP}`,
  gen(r, o) { const k = pv('t3.gamma', ['cpR', 'gR', 'lab', 'box'], o); return fair(() => S['t3.gamma'].make(r, k, o)); },
  make(r, k, o) {
    const say = (...a) => a[tell('t3.gamma', k, o, a.length)];
    /* burnt gas: cp at the temperature the problem gives, from the table BURNT; R is the course's, one value for air and burnt gas (JetRef const.R) */
    const burnt = () => { const T = span(r, 900, 1700, 1); return ['the hot gas behind a burner', Math.round(at(BURNT, T)), RG, `At ${sig(T)} K, `]; };
    const ADD = 'cv is smaller than cp: subtract R, do not add it.';
    if (k === 'cpR') {
      const hot = r() < 0.5, [n, c, R, when] = hot ? burnt() : named(r), cv = c - R, v = c / cv, N = when + n;
      return { ctx: say(`${N[0].toUpperCase() + N.slice(1)} has cp = ${sig(c)} ${JK} and R = ${n5(R)} ${JK}. What is its γ?`,
          `You want to know how much a gas warms when it is squeezed, so you need its γ. A data sheet gives only two numbers. ${N[0].toUpperCase() + N.slice(1)} has R = ${n5(R)} ${JK} and cp = ${sig(c)} ${JK}. Find γ.`,
          `A computer program asks for γ, but your table lists cp and R. ${N[0].toUpperCase() + N.slice(1)} has cp = ${sig(c)} ${JK}, with R = ${n5(R)} ${JK}. Which γ do you type in?`), givens: [['cp', c, JK], ['R', R, JK]],
        steps: [{ label: 'cv', show: `cp − R = ${sig(c)} − ${n5(R)}`, v: cv, unit: JK, tol: tl(cv, 0.006), traps: [[c + R, ADD]] }, { label: 'γ', show: `cp ÷ cv = ${sig(c)} ÷ ${sig(cv)}`, v, unit: '', tol: tl(v, 0.007) }],
        ask: 'γ', ans: v, unit: '(ratio, no unit)', tol: tl(v, 0.007), multi: true, traps: [[cv / c, 'Turned over: γ = cp ÷ cv, always above 1.'], [c / R, 'That is cp ÷ R. Find cv first, then take cp ÷ cv.'], [c / (c + R), ADD], ...(hot ? [] : [[c / (c - RG), WRONGR]])],
        hints: ['cv = cp − R.', 'γ = cp ÷ cv. It has no unit.'], sense: 'About 1.18 to 1.67. Single atoms, as in argon, give the most. Larger molecules store energy in more ways and give less.' + (hot ? ' Burnt gas has almost the same R as air.' : '') };
    }
    if (k === 'gR') {
      const hot = r() < 0.5, [n0, c, R, when] = hot ? burnt() : named(r), g = rnd(c / (c - R), 0.001), N = when + n0, n = N[0].toUpperCase() + N.slice(1), v = g * R / (g - 1);
      return { ctx: say(`${n} has γ = ${sig(g)} and R = ${n5(R)} ${JK}. What is its cp?`, `Someone has measured the speed of sound in a gas, and worked out γ from it. ${n} has γ = ${sig(g)}, and its R is ${n5(R)} ${JK}. How much energy does one kilogram take for each degree, at constant pressure?`), givens: [['γ', g, ''], ['R', R, JK]],
        steps: [{ label: 'γ − 1', show: `${sig(g)} − 1`, v: g - 1, unit: '', tol: tl(g - 1, 0.002) }, { label: 'cp', show: `γR ÷ (γ − 1) = ${sig(g)} × ${n5(R)} ÷ ${sig(g - 1)}`, v, unit: JK, tol: tl(v) }],
        ask: 'cp', ans: v, unit: JK, tol: tl(v), traps: [[R / (g - 1), 'That is cv. Multiply by γ for cp.'], [g * R, 'Divide by γ − 1 as well: cp = γR ÷ (γ − 1).'], [R * (g - 1) / g, 'Turned over: cp = γR ÷ (γ − 1).'], [g * R / (g + 1), 'It is γ − 1 below the line, not γ + 1.'], ...(hot ? [] : [[g * RG / (g - 1), WRONGR]])],
        hints: ['cp − cv = R, with cv = cp ÷ γ.', 'So cp(1 − 1/γ) = R, which gives cp = γR ÷ (γ − 1).'], sense: 'About 510 to 5,220 J/(kg·K). Helium is far above the rest: a kilogram of it holds many more atoms than a kilogram of the others holds molecules.' + (hot ? ' Burnt gas has almost the same R as air.' : '') };
    }
    if (k === 'lab') {
      const [n, c, R] = GAS[Math.floor(r() * GAS.length)], m = span(r, 0.2, 0.9, 0.01), d = span(r, 12, 30, 0.5), Q = rnd((c - R) * m * d / 1000, 0.01), cv = Q * 1000 / (m * d), v = cv + R;
      return { ctx: say(`A lab warms ${sig(m)} kg of ${n} in a rigid, sealed steel box. ${sig(Q)} kJ of heat reaches the gas, and it warms by ${sig(d)} K. For ${n}, R = ${n5(R)} ${JK}. What is its cp?`,
          `A sealed steel flask cannot swell. It holds ${sig(m)} kg of ${n}. A heater puts ${sig(Q)} kJ into the gas, and its temperature goes up by ${sig(d)} K. Its R is ${n5(R)} ${JK}. Find cp for ${n}.`), givens: [['mass', m, 'kg'], ['heat', Q, 'kJ'], ['rise', d, 'K'], ['R', R, JK]],
        steps: [{ label: 'cv, from the rigid box', show: `heat ÷ (m × ΔT) = ${sig(Q)} × 1,000 J ÷ (${sig(m)} × ${sig(d)})`, v: cv, unit: JK, tol: tl(cv, 0.006), traps: [[cv / 1000, 'The heat is in kJ. Multiply by 1,000 for J.'], [cv * m, 'Divide by the mass too: cv is for one kilogram.']] }, { label: 'cp', show: `cv + R = ${sig(cv)} + ${n5(R)}`, v, unit: JK, tol: tl(v, 0.007) }],
        ask: 'cp', ans: v, unit: JK, tol: tl(v, 0.007), multi: true, traps: [[cv, 'That is cv: the box is rigid. Add R for cp.'], [cv - R, 'cp is the larger one: add R.'], [cv * m + R, 'Divide by the mass too: cv is for one kilogram.'], [cv + RG, WRONGR]],
        hints: ['A rigid box cannot move, so this heat gives cv.', 'Then cp = cv + R.'], sense: 'About 510 to 5,250 J/(kg·K). cp is always the larger of the two.' };
    }
    const d = span(r, 10, 35, 0.5), m = span(r, 2.3, 25, 0.1), cv = cp - RG, v = m * cv * d / 1000;
    return { ctx: `${say(`A sealed, rigid equipment bay in an aircraft holds ${sig(m)} kg of air. A heater warms the air by ${sig(d)} K. How much heat goes into the air?`, `The sun warms the ${sig(m)} kg of air in a closed steel container by ${sig(d)} K. The walls do not move, and no air gets out. How much heat did the air take up?`)} For air, cp = ${n5(cp)} ${JK} and R = ${n5(RG)} ${JK}.`, givens: [['mass', m, 'kg'], ['rise', d, 'K'], ['cp', cp, JK], ['R', RG, JK]],
      steps: [{ label: 'cp or cv: the one for a rigid box', show: `cv = cp − R = ${n5(cp)} − ${n5(RG)}`, v: cv, unit: JK, tol: tl(cv, 0.006), traps: [[cp, 'The walls are rigid, so no work is done: use cv, not cp.'], [cp + RG, ADD]] }, { label: 'Heat', show: `m × cv × ΔT = ${sig(m)} × ${sig(cv)} × ${sig(d)} ÷ 1,000`, v, unit: 'kJ', tol: tl(v) }],
      ask: 'Heat', ans: v, unit: 'kJ', tol: tl(v), multi: true, traps: [[m * cp * d / 1000, 'That used cp. The walls are rigid, so the air pushes nothing away: use cv.'], [m * RG * d / 1000, 'That is only the work a sliding lid would take. The air’s own share is cv.'], [v * 1000, 'That is in J. Divide by 1,000 for kJ.'], [cv * d / 1000, 'That is for one kilogram. Multiply by the mass.']],
      hints: ['Rigid and sealed: the volume stays the same, so one degree costs cv.', 'cv = cp − R. Then heat = m × cv × ΔT.'], sense: 'About 16 to 630 kJ. With a sliding lid it would take 1.4 times as much.' };
  }
};

/* cp of air and of burnt gas (fuel-air ratio 0.02) at the ends of each problem, J/(kg·K): the course gas model's values at 100 K
   steps (test/referee.mjs compares them); a straight line between two of them is within 1 J/(kg·K) */
const AIR = { 200: 1002, 300: 1003.9, 400: 1013, 500: 1029.3, 600: 1050.7, 700: 1074.5, 800: 1098.4, 900: 1120.9, 1000: 1141.2 };
const BURNT = { 400: 1034.8, 500: 1054.7, 600: 1079, 700: 1105.2, 800: 1131.4, 900: 1156.1, 1000: 1178.5, 1100: 1198.3, 1200: 1215.9, 1300: 1231.3, 1400: 1245, 1500: 1257.1, 1600: 1268, 1700: 1277.7 };
const at = (tab, T) => { const a = Math.floor(T / 100) * 100, f = (T - a) / 100; return f ? tab[a] * (1 - f) + tab[a + 100] * f : tab[a]; };
S['t3.meancp'] = {
  title: 'Heating a gas whose cp climbs', unit: 't3',
  intro: `cp grows as a gas gets hot. Take its value at both ends and use the average: mean cp = (cp cold + cp hot) ÷ 2. Then the energy for each kilogram is mean cp × ΔT, as in unit t1. The average is close, not exact: the sense line says how close. ${KEEP}`,
  gen(r, o) { const k = pv('t3.meancp', ['comp', 'heater', 'turbine', 'exhaust'], o); return fair(() => S['t3.meancp'].make(r, k, o)); },
  make(r, k, o) {
    const burnt = k === 'turbine' || k === 'exhaust', tab = burnt ? BURNT : AIR;
    const lo = { comp: () => span(r, 285, 305, 1), heater: () => span(r, 290, 330, 1), turbine: () => span(r, 950, 1050, 1), exhaust: () => span(r, 420, 480, 1) }[k](), hi = { comp: () => span(r, 760, 920, 1), heater: () => span(r, 720, 900, 1), turbine: () => span(r, 1480, 1650, 5), exhaust: () => span(r, 800, 900, 5) }[k]();
    const a = Math.round(at(tab, lo)), b = Math.round(at(tab, hi)), c = (a + b) / 2, d = hi - lo, q = c * d / 1000, m = k === 'exhaust' ? span(r, 40, 90, 1) : k === 'comp' ? span(r, 40, 110, 1) : 0, v = m ? m * q / 1000 : q, u = m ? 'MW' : 'kJ/kg';
    const cps = `cp is ${sig(a)} ${JK} at ${sig(lo)} K and ${sig(b)} ${JK} at ${sig(hi)} K`;
    const ctx = { comp: [`An engine’s core compressor takes in ${sig(m)} kg/s of air at ${sig(lo)} K and delivers it at ${sig(hi)} K, with no heat through the casing. For air, ${cps}. What power, in MW, goes into the air?`,
        `On a test bed a compressor swallows ${sig(m)} kg of air every second. Its sensors show ${sig(lo)} K at the inlet and ${sig(hi)} K at the outlet. Its casing is insulated, so no heat gets out. For air, ${cps}. How many megawatts does the air take up?`,
        `The compressor of a power station’s gas turbine warms ${sig(m)} kg/s of air from ${sig(lo)} K to ${sig(hi)} K. No heat crosses its casing. For air, ${cps}. Find the power the air receives, in MW.`],
      heater: [`A test rig heats air from ${sig(lo)} K to ${sig(hi)} K before it reaches a trial combustor. No work is done. For air, ${cps}. How much heat does each kilogram take?`,
        `A tunnel for hot-air tests has an electric heater. Air goes in at ${sig(lo)} K and comes out at ${sig(hi)} K. The air does no work. For air, ${cps}. What heat must the heater give to each kilogram?`],
      turbine: [`Hot burnt gas enters an engine’s turbines at ${sig(hi)} K and leaves them at ${sig(lo)} K. No heat crosses the casing. Leave out the cooling air. For this gas, ${cps}. How much work does each kilogram give?`,
        `In the first stages of a power station’s turbine, burnt gas cools from ${sig(hi)} K to ${sig(lo)} K as it drives the blades. Take the casing as perfectly insulated, and leave out the cooling air. For this gas, ${cps}. Find the work from one kilogram.`],
      exhaust: [`A power station cools ${sig(m)} kg/s of exhaust gas from ${sig(hi)} K to ${sig(lo)} K to make steam. For this gas, ${cps}. How much heat does the gas give up each second, in MW?`,
        `Behind a ship’s gas turbine, ${sig(m)} kg/s of exhaust gas heats water. The gas goes in at ${sig(hi)} K and leaves at ${sig(lo)} K. For this gas, ${cps}. How much heat does the gas give to the water each second, in MW?`] }[k], text = ctx[tell('t3.meancp', k, o, ctx.length)];
    const sense = { comp: 'About 19 to 74 MW. With the cold cp all the way you would come out 3 to 5 % below the exact value. The average is within 1 % of it.', heater: 'About 400 to 650 kJ/kg. With the cold cp all the way you would come out 3 to 5 % below the exact value. The average is within 1 % of it.',
      turbine: 'About 520 to 870 kJ/kg. The average is within 1 % of the exact value.', exhaust: 'About 14 to 47 MW. The average is within 1 % of the exact value.' }[k];
    const tv = tl(v, k === 'turbine' ? 0.007 : 0.01), div = m ? 1e6 : 1e3, mm = m || 1, E = x => mm * x * d / div, ends = mm * (b * hi - a * lo) / div, avT = mm * c * (hi + lo) / 2 / div;
    return { redraw: (a + b) % 2 === 1 || Math.abs(ends - avT) <= 0.006 * avT, ctx: text,   /* an even sum: the mean is a whole number, so it reads the same in both lines */
      givens: [...(m ? [['mass flow ṁ', m, 'kg/s']] : []), ['T, cold end', lo, 'K'], ['T, hot end', hi, 'K'], ['cp, cold end', a, JK], ['cp, hot end', b, JK]],
      steps: [{ label: 'Mean cp', show: `(${sig(a)} + ${sig(b)}) ÷ 2`, v: c, unit: JK, tol: tl(c, 0.004), traps: [[a + b, 'That is the sum. Divide by 2 for the average.'], [(b - a) / 2, 'Add the two, then divide by 2.']] }, ...(m ? [{ label: 'Energy per kg', show: `mean cp × ΔT = ${n5(c)} × ${sig(d)} ÷ 1,000`, v: q, unit: 'kJ/kg', tol: tl(q, 0.006), traps: [[a * d / 1000, 'That used the cold cp all the way.'], [b * d / 1000, 'That used the hot cp all the way.'], [c * hi / 1000, 'Use the change in temperature, not one end.']] }] : []),
        { label: k === 'exhaust' ? 'Heat each second' : m ? 'Power' : k === 'turbine' ? 'Work' : 'Heat', show: m ? `ṁ × energy per kg = ${sig(m)} × ${sig(q)} ÷ 1,000` : `mean cp × ΔT = ${n5(c)} × ${sig(d)} ÷ 1,000`, v, unit: u, tol: tv }],
      ask: k === 'exhaust' ? 'Heat each second' : m ? 'Power' : k === 'turbine' ? 'Work' : 'Heat', ans: v, unit: u, tol: tv, multi: true,
      traps: [[E(a), 'That used the cold cp all the way. cp climbs as the gas heats: use the average.'], [E(b), 'That used the hot cp all the way. Use the average of the two.'], [E(a + b), 'You added the two cp values. Divide by 2 for the average.'], [mm * c * hi / div, 'Use the change in temperature, not the hot end alone.'], [ends, 'That is cp × T at each end, one minus the other. Take the average cp times the change in temperature.'], [avT, 'You averaged the temperatures too. Average cp, but take the change in temperature.'], ...(m ? [[v * 1000, 'That is in kW. Divide by 1,000 for MW.']] : [[v * 1000, 'That is in J/kg. Divide by 1,000 for kJ/kg.']])],
      hints: ['Mean cp = (cp cold + cp hot) ÷ 2.', m ? `Then ${k === 'exhaust' ? 'heat each second' : 'power'} = ṁ × mean cp × ΔT.` : 'Then energy per kilogram = mean cp × ΔT.'], sense };
  }
};

const open = s => (s.match(/\(/g) || []).length !== (s.match(/\)/g) || []).length;
S['t3.derive'] = {
  title: 'Rearrange the gas law', unit: 't3', kind: 'formula',
  intro: 'Every formula here comes from three lines of the Watch: pV = mRT, pV ÷ T staying the same in a sealed space, and cp − cv = R with γ = cp ÷ cv.',
  formulaHint: src => !open(src) && /(?<![A-Za-z])t\s*_?[12₁₂](?![A-Za-z])/.test(src) ? 'Type temperatures with a capital T: T1 and T2.' : null,
  gen(r, o) {
    const T1 = [250, 330], T2 = [340, 450], p = [90000, 900000], V = [0.1, 90], R = [180, 2100], g = [1.25, 1.67];
    /* the first problem of the skill (the runtime's stage 0) rearranges pV = mRT, and so does the worked example above it */
    const start = o && o.solo === false && o.proof === false, list = [
      { m: 'solve', ctx: 'A tank holds gas at pressure p in a volume V, at temperature T. The gas law is pV = mRT. Write the mass m.', ask: 'm =', expr: 'p*V/(R*T)', vars: { p, V, R, T: T1 },
        traps: [['R*T/(p*V)', 'Turned over: divide pV by RT.'], ['p*V/R*T', 'Brackets: divide by the whole of RT.'], ['p*V*R*T', 'Divide by RT, do not multiply.'], ['p*V/R', 'You left out T: divide by T too.'], ['p*V/T', 'You left out R: divide by R too.']], hints: ['Divide both sides by RT.'], work: ['m × RT = pV (the law, with m first)', 'Divide both sides by RT: m = pV ÷ (RT)'], show: 'm = pV ÷ (RT)' },
      { m: 'solve', ctx: 'You know the pressure p, volume V and mass m of the gas in a tank. From pV = mRT, write its temperature T.', ask: 'T =', expr: 'p*V/(m*R)', vars: { p, V, m: [0.2, 80], R },
        traps: [['m*R/(p*V)', 'Turned over: divide pV by mR.'], ['p*V/m*R', 'Brackets: divide by the whole of mR.'], ['p*V*m*R', 'Divide by mR, do not multiply.'], ['p*V/m', 'You left out R: divide by R too.'], ['p*V/R', 'You left out m: divide by m too.']], hints: ['Divide both sides by mR.'], work: ['T × mR = pV (the law, with T first)', 'Divide both sides by mR: T = pV ÷ (mR)'], show: 'T = pV ÷ (mR)' },
      { m: 'solve', ctx: 'You know the mass m, pressure p and temperature T of a gas. From pV = mRT, write the volume V it fills.', ask: 'V =', expr: 'm*R*T/p', vars: { m: [0.2, 80], R, T: T1, p },
        traps: [['p/(m*R*T)', 'Turned over: divide mRT by p.'], ['m*R*T*p', 'Divide by p, do not multiply.'], ['m*R/(T*p)', 'T belongs on top: hotter gas takes more room.'], ['m*R*T', 'You still have to divide by p.']], hints: ['Divide both sides by p.'], work: ['V × p = mRT (the law, with V first)', 'Divide both sides by p: V = mRT ÷ p'], show: 'V = mRT ÷ p' },
      { m: 'ratio', ctx: 'A sealed, rigid tank warms up from T₁ to T₂. Its pressure starts at p₁, counted from empty space. Write the new pressure p₂.', ask: 'p₂ =', expr: 'p1*T2/T1', vars: { p1: p, T1, T2 },
        traps: [['p1*T1/T2', 'Turned over: hotter gas pushes harder, so p₂ must be larger than p₁.'], ['p1*(T2 - T1)', 'Use the ratio of the temperatures, not the difference.'], ['T2/T1', 'That is the ratio. Multiply by p₁.']], hints: ['V does not change, so p ÷ T stays the same.'], work: ['p₁V ÷ T₁ = p₂V ÷ T₂', 'V cancels: p₁ ÷ T₁ = p₂ ÷ T₂', 'Multiply by T₂: p₂ = p₁ × T₂ ÷ T₁'], show: 'p₂ = p₁ × T₂ ÷ T₁' },
      { m: 'ratio', ctx: 'A soft balloon holds a volume V₁ at p₁ and T₁. It rises to p₂ and T₂ and loses no gas. Write its new volume. Type A for the first volume, V₁.', ask: 'New volume =', expr: 'A*p1*T2/(p2*T1)', vars: { A: V, p1: [90000, 102000], p2: [6000, 60000], T1: [280, 300], T2: [215, 260] },
        traps: [['A*p2*T2/(p1*T1)', 'The pressure ratio is turned over: lower pressure lets the gas take more room.'], ['A*p1*T1/(p2*T2)', 'The temperature ratio is turned over: colder gas takes less room.'], ['A*p1/p2', 'You left out the temperatures: multiply by T₂ ÷ T₁.'], ['A*p2*T1/(p1*T2)', 'Both ratios are turned over.']], hints: ['pV ÷ T stays the same: p₁A ÷ T₁ = p₂ × new volume ÷ T₂.'], hints1: ['First multiply both sides by T₂.'], work: ['p₁A ÷ T₁ = p₂ × new volume ÷ T₂', 'Multiply both sides by T₂: p₁A × T₂ ÷ T₁ = p₂ × new volume', 'Divide both sides by p₂: new volume = A × p₁T₂ ÷ (p₂T₁)'], show: 'A × p₁T₂ ÷ (p₂T₁)' },
      { m: 'ratio', ctx: 'Air is at p₁ and T₁ on a runway, and at p₂ and T₂ high above it. Density is ρ = p ÷ (RT). Write the density up there as a share of the runway’s, ρ₂ ÷ ρ₁.', ask: 'ρ₂ ÷ ρ₁ =', expr: 'p2*T1/(p1*T2)', vars: { p1: [90000, 102000], p2: [20000, 70000], T1: [280, 300], T2: [215, 260] },
        traps: [['p2*T2/(p1*T1)', 'The temperature ratio is turned over: cold makes the air denser.'], ['T1/T2', 'That is the cold alone. The pressure changed too.'], ['p2/p1', 'That is the pressure alone. The temperature changed too.'], ['p1*T2/(p2*T1)', 'That is ρ₁ ÷ ρ₂. Turn it over.']], hints: ['Write p₂ ÷ (RT₂) and divide it by p₁ ÷ (RT₁). R cancels.'], work: ['ρ₂ ÷ ρ₁ = (p₂ ÷ (RT₂)) ÷ (p₁ ÷ (RT₁))', 'To divide by a fraction, turn it over and multiply: ρ₂ ÷ ρ₁ = (p₂ ÷ (RT₂)) × (RT₁ ÷ p₁)', 'R cancels: ρ₂ ÷ ρ₁ = p₂T₁ ÷ (p₁T₂)'], show: 'ρ₂ ÷ ρ₁ = p₂T₁ ÷ (p₁T₂)' },
      { m: 'gamma', ctx: 'For any ideal gas cp − cv = R, and γ = cp ÷ cv. Write cp using only γ and R. Type g for γ.', ask: 'cp =', expr: 'g*R/(g - 1)', vars: { g, R },
        traps: [['R/(g - 1)', 'That is cv. Multiply by γ for cp.'], ['g*R', 'You still have to divide by γ − 1.'], ['g*R/g - 1', 'Brackets: divide by the whole of γ − 1.'], ['g*R/(1 - g)', 'Order: γ − 1, so that cp is above zero.'], ['g*R/(g + 1)', 'It is γ − 1 below the line, not γ + 1.']], hints: ['Put cv = cp ÷ γ into cp − cv = R, and take cp out as a factor.', 'After multiplying by γ: γ × cp − 1 × cp is (γ − 1) lots of cp.'], hints1: ['Multiply every term by γ. Then take cp out as a factor.', 'To take it out: γ × cp − 1 × cp is (γ − 1) lots of cp.'], work: ['cp − cp ÷ γ = R', 'Multiply every term by γ: γ × cp − cp = γR', 'Take cp out: cp(γ − 1) = γR', 'Divide by γ − 1: cp = γR ÷ (γ − 1)'], show: 'cp = γR ÷ (γ − 1)' },
      { m: 'gamma', ctx: 'For any ideal gas cp − cv = R, and γ = cp ÷ cv. Write γ using only cp and R.', ask: 'γ =', expr: 'cp/(cp - R)', vars: { cp: [2300, 5200], R },
        traps: [['cp/R', 'Divide by cv, not R: cv = cp − R.'], ['(cp - R)/cp', 'Turned over: γ = cp ÷ cv, above 1.'], ['cp/(cp + R)', 'cv is smaller than cp: subtract R.'], ['cp/cp - R', 'Brackets: divide by the whole of cp − R.']], hints: ['First write cv using cp and R.'], hints1: ['Put this cv into γ = cp ÷ cv.'], work: ['cv = cp − R', 'Put this into γ = cp ÷ cv: γ = cp ÷ (cp − R)'], show: 'γ = cp ÷ (cp − R)' },
      { m: 'gamma', ctx: 'For any ideal gas cp − cv = R, and γ = cp ÷ cv. Write cv using only γ and R. Type g for γ.', ask: 'cv =', expr: 'R/(g - 1)', vars: { g, R },
        traps: [['g*R/(g - 1)', 'That is cp. Divide by γ for cv.'], ['R/g', 'That divides by γ alone. But one cv is taken away: from γ lots of cv, γ − 1 lots are left.'], ['R/g - 1', 'Brackets: divide by the whole of γ − 1.'], ['R*(g - 1)', 'Divide by γ − 1, do not multiply.'], ['R/(1 - g)', 'Order: γ − 1, so that cv is above zero.'], ['R/(g + 1)', 'It is γ − 1 below the line, not γ + 1.']], hints: ['Put cp = γ × cv into cp − cv = R, and take cv out as a factor.', 'To take it out: γ × cv − 1 × cv is (γ − 1) lots of cv.'], hints1: ['Take cv out as a factor.', 'To take it out: γ × cv − 1 × cv is (γ − 1) lots of cv.'], work: ['γ × cv − cv = R', 'Take cv out: cv(γ − 1) = R', 'Divide by γ − 1: cv = R ÷ (γ − 1)'], show: 'cv = R ÷ (γ − 1)' }
    ];
    if (start) { const i = Math.floor(r() * 3); K.LASTV = 't3.derive:' + i; K.LASTN = list.length; return list[i]; }
    return pv('t3.derive', list, o);
  }
};

/* exam depth (optional, not part of mastery): R from a molar mass, density, cp from γ and R, then power. The gas constant cancels out of
   the power, so a wrong R would not show there: the density is asked too (key). γ is the mean over the range: air's from the table AIR,
   methane's and carbon dioxide's from their cp near 340 K (NIST WebBook), argon's a single atom's 5/3 */
/* enthalpy of dry air, kJ/kg, counted from 0 K: the course's engine model, which sets ESN 011's reference numbers. test/referee.mjs compares
   every value with the model, with the cp table AIR and with JetRef. The average of the two end cps gives a rise 0.6 to 0.9 % higher, and passes too */
const HAIR = { 280: 280.4, 290: 290.4, 300: 300.4, 310: 310.5, 700: 713.5, 750: 767.5, 800: 822.1, 850: 877.4, 900: 933.1 };
const RU = 8314, KMOL = 'J/(kmol·K)';
S['t3.exam'] = {
  title: 'Exam question: from molar mass to power', short: 'Molar mass to power', unit: 't3', depth: true,
  intro: `Four links make the chain. R = Ru ÷ M gives the gas constant from the molar mass M, with Ru = 8,314 ${KMOL}. Then ρ = p ÷ (RT), cp = γR ÷ (γ − 1), and power = mass flow × cp × the rise in total temperature. Mass flow = density × volume flow, and volume flow = area × speed. One question uses a table of enthalpy h instead: then no cp is needed. ${KEEP}`,
  gen(r, o) { const k = pv('t3.exam', ['works', 'bed', 'table'], o); return fair(() => S['t3.exam'].make(r, k)); },
  make(r, k) {
    const KJ = 'That is in kJ/(kg·K). Use Ru = 8,314 J/(kmol·K), so that R comes out in J/(kg·K).', DX = 'The density used the exit temperature. Use the pressure and the temperature going in.', DT = 'The density used the total temperature. Static pressure goes with static temperature: use the one in the question.', CV = 'That is cv = R ÷ (γ − 1). Multiply by γ for cp.';
    const Rstep = (M, R) => ({ label: 'Gas constant R', show: `Ru ÷ M = 8,314 ÷ ${sig(M)}`, v: R, unit: JK, tol: tl(R, 0.006), traps: [[R / 1000, KJ], [RU * M, 'Divide by the molar mass, do not multiply.'], [M / RU, 'Turned over: R = Ru ÷ M.']] });
    const cstep = (g, R, c) => ({ label: 'cp', show: `γR ÷ (γ − 1) = ${sig(g)} × ${sig(R)} ÷ ${sig(g - 1)}`, v: c, unit: JK, tol: tl(c, 0.008), traps: [[c / g, CV], [g * R, 'Divide by γ − 1 as well: cp = γR ÷ (γ − 1).'], [R * (g - 1) / g, 'Turned over: cp = γR ÷ (γ − 1).']] });
    if (k === 'works') {
      const [gas, M, g] = [['methane', 16.04, span(r, 1.275, 1.29, 0.001)], ['carbon dioxide', 44.01, span(r, 1.265, 1.28, 0.001)], ['argon', 39.95, 1.667]][Math.floor(r() * 3)];
      const p = span(r, 100, 120, 1), t1 = span(r, 10, 30, 1), t2 = t1 + span(r, 70, 120, 1), Q = span(r, 1, 2, 0.05), R = RU / M, T = t1 + K0, d = p * 1000 / (R * T), c = g * R / (g - 1), D = t2 - t1, v = d * Q * c * D / 1000, tol = tl(v, 0.02);
      return { redraw: late(5, 1, (k, q) => { const R3 = q(0, R), d3 = q(1, p * 1000 / q(2, R3 * (t1 + k(0)))), c3 = q(3, g * R3 / (g - 1)); return [q(4, d3 * Q) * c3 * D / 1000, d3 * Q * q(4, c3 * D) / 1000]; }, v, tol),
        ctx: `A compressor in a chemical works takes in ${sig(Q)} m³ of ${gas} every second. The ${gas} enters at ${sig(p)} kPa, counted from empty space, and ${sig(t1)} °C, and leaves at ${sig(t2)} °C. Its molar mass is ${sig(M)} kg/kmol, and over this range its mean γ is ${sig(g)}. The universal gas constant is 8,314 ${KMOL}. Ideal gas, no heat through the casing, low speeds in and out. Find the density going in, and the power that goes into the gas.`,
        givens: [['volume flow', Q, 'm³/s'], ['p in', p, 'kPa'], ['in', t1, '°C'], ['out', t2, '°C'], ['molar mass M', M, 'kg/kmol'], ['mean γ', g, ''], ['Ru', RU, KMOL]],
        steps: [Rstep(M, R), { label: 'Density going in', key: true, show: `p ÷ (RT) = ${sig(p)} × 1,000 ÷ (${sig(R)} × (${sig(t1)} + 273.15))`, v: d, unit: 'kg/m³', tol: tl(d, 0.012), traps: [[d / 1000, KPA], [p * 1000 / (R * t1), CELS], [d * R / RG, 'That used air’s gas constant. This gas has its own: R = Ru ÷ M.'], [d * 1000, 'R came out in kJ. Use Ru = 8,314 J/(kmol·K).'], [1 / d, 'Turned over: ρ = p ÷ (RT).'], [p * 1000 / (R * (t2 + K0)), DX]] },
          cstep(g, R, c), { label: 'Power', key: true, show: `ρ × volume flow × cp × ΔT = ${sig(d)} × ${sig(Q)} × ${sig(c)} × ${sig(D)} ÷ 1,000`, v, unit: 'kW', tol }],
        ask: 'Power', ans: v, unit: 'kW', tol, multi: true,
        traps: [[v / d, 'That took the volume flow as the mass flow. Multiply it by the density first.'], [v / g, 'That used cv. The gas flows through the machine, so use cp.'], [v * 1000, 'That is in W. Divide by 1,000 for kW.'], [v / 1000, 'That is 1,000 times too small. Use the pressure in Pa, then divide W by 1,000 once.'], [v / Q, 'That is for one cubic metre. Multiply by the volume flow.'], [v * (D + K0) / D, 'A change in temperature is the same number in °C and in K: do not add 273.15 to it.'], [d * Q * c * (t2 + K0) / 1000, 'Use the change in temperature, not the exit temperature.'], [v * T / (t2 + K0), DX]],
        hints: ['Start with R = Ru ÷ M. It goes into the density and into cp.', 'Mass flow = density × volume flow. Then power = mass flow × cp × ΔT.'], sense: 'About 55 to 480 kW. A quick check: put the formulas together, and R cancels. Power = p × volume flow × γ ÷ (γ − 1) × ΔT ÷ T. Real gas at this pressure is within about 1 % of the law.' };
    }
    /* the air comes from the room: its total pressure is the room's, 96 to 101 kPa, and the speed takes the static pressure below that */
    if (k === 'table') {
      const T1 = span(r, 280, 310, 10), lo = span(r, 700, 850, 50), hi = lo + 50, T2 = lo + (r() < 0.5 ? span(r, 14, 17, 1) : span(r, 33, 36, 1)), m = span(r, 40, 110, 1), loss = span(r, 22, 36, 0.5);
      const h1 = HAIR[T1], a = HAIR[lo], b = HAIR[hi], x = (T2 - lo) / 50, h2 = a + x * (b - a), rise = h2 - h1, w = rise + loss, v = m * w / 1000, tol = tl(v, 0.016);   // wide enough for the average of the two end cps, worked with 3 figures
      /* a wrong h (a row, halfway, the share turned over) with the heat added, left out or taken off: some of these pairs cancel in the power, so draw again */
      const near2 = [a, b, (a + b) / 2, b - x * (b - a), h2].some(h => [loss, 0, -loss].some(l => (h !== h2 || l !== loss) && Math.abs(m * (h - h1 + l) / 1000 - v) <= 1.15 * tol));
      return { redraw: late(4, 0, (k, q) => { const h = q(1, a + q(0, x * (b - a))), e = q(2, h - h1); return [m * q(3, e + loss) / 1000, m * (e + loss) / 1000]; }, v, tol) || near2,
        ctx: `A compressor takes in ${sig(m)} kg/s of air. The total temperature is ${sig(T1)} K going in and ${sig(T2)} K coming out. The casing is not insulated: each kilogram of air loses ${sig(loss)} kJ of heat through it. Take the enthalpy h of air from this table, made with the course’s engine model: ${n5(h1)} kJ/kg at ${sig(T1)} K, ${n5(a)} at ${sig(lo)} K and ${n5(b)} at ${sig(hi)} K. Find h at the exit, and the power that goes into the air as work.`,
        givens: [['mass flow ṁ', m, 'kg/s'], ['T in, total', T1, 'K'], ['T out, total', T2, 'K'], ['heat lost', loss, 'kJ/kg'], [`h at ${lo} K`, a, 'kJ/kg'], [`h at ${hi} K`, b, 'kJ/kg'], ['h in', h1, 'kJ/kg']],
        steps: [{ label: 'h at the exit', key: true, show: `share of the way up = (${sig(T2)} − ${sig(lo)}) ÷ 50 = ${sig(x)}, so h = lower row + share × gap = ${n5(a)} + ${sig(x)} × (${n5(b)} − ${n5(a)})`, v: h2, unit: 'kJ/kg', tol: tl(h2, 0.007), traps: [[a, 'That is the row below. The exit lies between two rows: go up by the right share of the gap.'], [b, 'That is the row above. The exit lies between two rows: take the right share of the gap.'], [b - x * (b - a), 'The share is turned over. Count it from the lower row: (T − T of that row) ÷ 50.'], [(a + b) / 2, 'That is halfway. The exit is not in the middle of the two rows.']] },
          { label: 'Rise in h', show: `${n5(h2)} − ${n5(h1)}`, v: rise, unit: 'kJ/kg', tol: tl(rise, 0.016), traps: [[h2 + h1, 'Subtract: the air already has h when it comes in.']] },
          { label: 'Work per kilogram', show: `heat in + work in = the rise in h, so work = ${n5(rise)} + ${sig(loss)}`, v: w, unit: 'kJ/kg', tol: tl(w, 0.016), traps: [[rise - loss, 'The heat goes out. So the work must cover the rise in h and the heat lost: add it.'], [rise, 'That leaves out the heat lost. The work must cover that too.']] },
          { label: 'Power', key: true, show: `ṁ × work = ${sig(m)} × ${n5(w)} ÷ 1,000`, v, unit: 'MW', tol }],
        ask: 'Power', ans: v, unit: 'MW', tol, multi: true,
        traps: [[m * rise / 1000, 'That leaves out the heat lost through the casing. The work must cover that too.'], [m * (rise - loss) / 1000, 'The heat goes out, so add it: work = the rise in h + the heat lost.'], [m * (h2 + loss) / 1000, 'Use the rise in h, not h at the exit alone.'], [m * h2 / 1000, 'Use the rise in h, not h at the exit alone.'], [m * (1.0045 * (T2 - T1) + loss) / 1000, 'That used one cold cp. Take h from the table.'], [v * 1000, 'That is in kW. Divide by 1,000 for MW.'], [w, 'That is for one kilogram, in kJ. Multiply by the mass flow.'], [m * (a - h1 + loss) / 1000, 'That used the row below the exit temperature. Take the right share of the gap between the rows.'], [m * (b - h1 + loss) / 1000, 'That used the row above the exit temperature. Take the right share of the gap between the rows.'], [m * (b - x * (b - a) - h1 + loss) / 1000, 'The share of the gap is turned over. Count it from the lower row.']],
        hints: ['Between two rows, h climbs almost in a straight line. Find how far along the exit is.', 'For each kilogram: heat in + work in = the rise in h. Here the heat goes out.'], sense: 'About 17 to 75 MW. The average of the two end values of cp gives a rise up to 0.9 % higher, and passes too: cp does not climb in a straight line, and the table follows its curve.' };
    }
    const M = 28.97, pt = span(r, 96, 101, 0.1), T = span(r, 265, 285, 1), V = span(r, 160, 200, 1), p = rnd(pt / Math.pow(1 + 0.2 * V * V / (1.4 * RG * T), 3.5), 0.5), A = span(r, 0.1, 0.2, 0.005), T2 = span(r, 440, 560, 1), R = RU / M, c0 = (at(AIR, T + 15) + at(AIR, T2)) / 2, g = rnd(c0 / (c0 - RG), 0.001), d = p * 1000 / (R * T), c = g * R / (g - 1), T01 = T + V * V / (2 * c), W = d * A * V, v = W * c * (T2 - T01) / 1e6, tol = tl(v, 0.02);
    return { redraw: late(6, 0, (k, q) => { const R3 = q(0, R), d3 = q(1, p * 1000 / (R3 * T)), c3 = q(2, g * R3 / (g - 1)), t3 = q(3, T + V * V / (2 * c3)); return [q(4, d3 * A * V) * q(5, c3 * (T2 - t3)) / 1e6, q(5, q(4, d3 * A * V) * c3) * (T2 - t3) / 1e6]; }, v, tol),
      ctx: `An engine’s compressor is on a test bed. Air enters through a ring of ${sig(A)} m² at ${sig(V)} m/s. Sensors that move with the air would read ${sig(p)} kPa and ${sig(T)} K there: these are static values. At the exit the total temperature is ${sig(T2)} K. Air has a molar mass of ${sig(M)} kg/kmol, and over this range its mean γ is ${sig(g)}. The universal gas constant is 8,314 ${KMOL}. Ideal gas, no heat through the casing. Find the density going in, and the power that goes into the air.`,
      givens: [['area A', A, 'm²'], ['speed in V', V, 'm/s'], ['p in, static', p, 'kPa'], ['T in, static', T, 'K'], ['T out, total', T2, 'K'], ['molar mass M', M, 'kg/kmol'], ['mean γ', g, ''], ['Ru', RU, KMOL]],
      steps: [Rstep(M, R), { label: 'Density going in', key: true, show: `p ÷ (RT) = ${sig(p)} × 1,000 ÷ (${sig(R)} × ${sig(T)})`, v: d, unit: 'kg/m³', tol: tl(d, 0.012), traps: [[d / 1000, KPA], [p * 1000 / (R * (T - K0)), 'That used °C. The gas law needs kelvin, and this temperature is in kelvin already.'], [d * 1000, 'R came out in kJ. Use Ru = 8,314 J/(kmol·K).'], [1 / d, 'Turned over: ρ = p ÷ (RT).'], [p * 1000 / (R * T2), 'That used the exit temperature. Use the static temperature going in.'], [p * 1000 / (R * T01), DT]] },
        cstep(g, R, c), { label: 'Total temperature going in', show: `T + V² ÷ (2cp) = ${sig(T)} + ${sig(V)}² ÷ (2 × ${sig(c)})`, v: T01, unit: 'K', tol: tl(T01, 0.004), traps: [[T + V * V / c, 'You left out the 2: the energy of motion is V² ÷ 2.'], [T - V * V / (2 * c), 'Add the energy of motion: the total temperature is above the static one.']] },
        { label: 'Power', key: true, show: `ρAV × cp × (total T out − total T in) = ${sig(d)} × ${sig(A)} × ${sig(V)} × ${sig(c)} × (${sig(T2)} − ${sig(T01)}) ÷ 1,000,000`, v, unit: 'MW', tol }],
      ask: 'Power', ans: v, unit: 'MW', tol, multi: true,
      traps: [[W * c * (T2 - T) / 1e6, 'That used the static temperature going in. The air already has energy of motion: use the total temperature, T + V² ÷ (2cp).'], [v / g, 'That used cv. The air flows through the machine, so use cp.'], [v / A, 'You left out the area. Mass flow = ρ × A × V.'], [v / W, 'That is for one kilogram. Multiply by the mass flow ρAV.'], [v / d, 'That took the volume flow as the mass flow. Multiply by the density.'], [v * 1000, 'That is in kW. Divide by 1,000 for MW.'], [v / 1000, 'That is 1,000 times too small. Use the pressure in Pa.'], [W * c * T2 / 1e6, 'Use the rise in total temperature, not the exit temperature.'],
        [W * c * (T2 - T - V * V / c) / 1e6, 'You left out the 2 in the total temperature: the energy of motion is V² ÷ 2.'], [W * c / g * (T2 - T - V * V * g / (2 * c)) / 1e6, 'That used cv. The air flows through the machine, so use cp.'], [v * T / T01, DT]],
      hints: ['Start with R = Ru ÷ M. It goes into the density and into cp.', 'The work is cp × the rise in total temperature. Going in, that is T + V² ÷ (2cp).'], sense: 'About 2 to 12 MW. The speed going in is worth about 12 to 20 K of temperature. Leave it out, and the power comes out too high. One mean γ is within 1 % here.' };
  }
};

K.add(S);
})();
