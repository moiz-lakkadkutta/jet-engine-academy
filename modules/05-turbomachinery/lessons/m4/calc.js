/* m4 · the numbers: ESN 011's high-pressure (HP) compressor on a map, at 30 % thrust and at take-off, sea level, standing still.
   Inputs: JetRef plus the declared values below. test/referee.mjs referees them against the engine model
   (knowledge-tree/src/physics-model.js). Used by lesson.js, skills.js' pictures, pics/*.js, fun/*.js and index.html (Do).
   Stations: 25 = compressor inlet, 3 = compressor exit, 4 = burner exit. Temperatures and pressures are totals. Bleed is a share of the compressor's air.
   THE MAP IS THE LESSON'S OWN, not measured and not a fact about ESN 011: the surge line, the speed lines' shape and where they end.
   Only the working line goes through the engine model's points. */
(function () {
'use strict';
const LP = window.LP, REF = LP.ref;
const A = {
  /* from the course engine model at 30 % of the take-off thrust, to 4 figures; not in JetRef (KCR.md). referee.mjs pins them */
  LO: { share: 0.30, F: 91.99, N2: 8615, W: 47.76, T25: 321.9, P25: 137.5, PR: 11.00, T4: 1317 },
  T25_TO: 377.6,                     // K, at take-off, from the same model (as in unit m3)
  /* the lesson's map */
  SM_LO: 0.14, SM_TO: 0.20,          // surge margin at 30 % thrust and at take-off
  END: 0.96, CHOKE: 1.02, PR_CHOKE: 6, // a speed line ends (surge) at 96 % of its working flow and falls steeply at 102 %
  /* the design task: the same engine, worn (invented) */
  WEAR: 0.035, RESERVE: 0.04, T_STEP: 10, T_FROM: 1320, B_MAX: 20,
  TRY_B: 0.08, SHOW_B: 0.05          // bleed of the Do's hand step, and of step 12
};
const Tref = 288.15, Pref = 101.325, g = REF('const.gamma_cold'), EX = g / (g - 1), eta = REF('esn011.design.eHPC'), fix = (v, d) => +v.toFixed(d);
const corr = (W, T, P) => W * Math.sqrt(T / Tref) / (P / Pref), corrN = (N, T) => N / Math.sqrt(T / Tref);
/* take-off: JetRef, and T25 above */
const TO = (() => { const PR = REF('esn011.takeoff.PRhpc'), P3 = REF('esn011.takeoff.P3'), W = REF('esn011.takeoff.W2') / (1 + REF('esn011.takeoff.BPR')); return { share: 1, F: REF('esn011.takeoff.Fn'), N2: REF('esn011.takeoff.N2'), W, T25: A.T25_TO, P25: P3 / PR, PR, T4: REF('esn011.takeoff.T4') }; })();
for (const p of [A.LO, TO]) { p.wc = fix(corr(p.W, p.T25, p.P25), 2); p.nc = corrN(p.N2, p.T25); p.tau = p.T4 / p.T25; }
const LO = A.LO, T_LIM = Math.floor(TO.T4);
/* choked turbine: PR ÷ (corrected flow × √(T4/T25)) is one number. line(): the working line's pressure ratio at another setting, from a known point */
const K = p => p.PR / (p.wc * Math.sqrt(p.tau)), line = (from, wc, tau) => from.PR * wc / from.wc * Math.sqrt(tau / from.tau);
/* the surge line PR = 1 + k·w^q through both declared margins */
const Q = Math.log((TO.PR * (1 + A.SM_TO) - 1) / (LO.PR * (1 + A.SM_LO) - 1)) / Math.log(TO.wc / LO.wc), k = (LO.PR * (1 + A.SM_LO) - 1) / LO.wc ** Q;
const surge = (w, wear = 0) => (1 - wear) * (1 + k * w ** Q), margin = (s, p) => s / p - 1;
/* a speed line through a working point: its end on the surge line, then a curve down to choke */
const speed = (p, wear = 0) => { const we = A.END * p.wc, pe = surge(we, wear), wk = A.CHOKE * p.wc, pk = p.PR * A.PR_CHOKE / LO.PR, m = Math.log((pe - p.PR) / (pe - pk)) / Math.log((p.wc - we) / (wk - we));
  return { we, pe, wk, pk, at: w => pe - (pe - pk) * Math.max(0, (w - we) / (wk - we)) ** m }; };
/* the gas temperature at which a step in fuel reaches the end of the speed line, bleed b: PR/w = const × (1 − b) × √T4 */
const hot = (T4, p0, w0, pe, we, b = 0) => T4 * ((pe / p0) * (w0 / we) / (1 - b)) ** 2;
/* where the point goes on its speed line at gas temperature T and bleed b. null: past the end, the compressor surges */
const step = (T, b = 0, wear = 0, from = LO) => { const S = speed(from, wear), n = (1 - b) * Math.sqrt(T / from.T4) * from.PR / from.wc; if (S.pe / S.we < n) return null;
  let lo = S.we, hi = S.wk; if (S.at(hi) / hi > n) return { w: hi, p: n * hi, SM: margin(surge(hi, wear), n * hi), choked: true, spare: spare(hi, n * hi, T, b, from) };
  for (let i = 0; i < 60; i++) { const z = (lo + hi) / 2; if (S.at(z) / z > n) lo = z; else hi = z; } const w = (lo + hi) / 2, p = S.at(w); return { w, p, SM: margin(surge(w, wear), p), spare: spare(w, p, T, b, from) }; };
/* spare turbine power, as a share of what the turbine gave before: gas flow × T4 (choked nozzles, the same pressure ratio across the turbine) minus the compressor's work */
const lift = p => p ** (1 / (EX * eta)) - 1, spare = (w, p, T, b, from) => w / from.wc * ((1 - b) * T / from.T4 - lift(p) / lift(from.PR));
/* the working line as drawn: a power law through the model's two points; a speed line between them for the picture (referee.mjs: within 1.5 % of the model) */
const QW = Math.log((TO.PR - 1) / (LO.PR - 1)) / Math.log(TO.wc / LO.wc), work = w => 1 + (LO.PR - 1) * (w / LO.wc) ** QW, MID = { wc: 45, PR: work(45) };
/* the fuel step the pictures show: gas at 1,500 K, not yet at surge */
/* the Watch's numbers, from the rounded figures it shows */
const JUMP = 1500, S0 = speed(LO), to = step(JUMP), end = { w: fix(S0.we, 2), p: fix(S0.pe, 2) }, sLO = fix(surge(LO.wc), 2), sm = margin(sLO, LO.PR), T4s = hot(LO.T4, LO.PR, LO.wc, end.p, end.w), T4b = hot(LO.T4, LO.PR, LO.wc, end.p, end.w, A.SHOW_B);
const lineLO = line(TO, LO.wc, LO.tau), flat = LO.T4 * (1 + sm) ** 2;   // flat: the tempting way at constant flow. Too hot
/* the Do, a worn engine */
const SW = speed(LO, A.WEAR), endW = { w: fix(SW.we, 2), p: fix(SW.pe, 2) }, sW = fix(surge(LO.wc, A.WEAR), 2);
const task = (T, b) => { const o = step(T, b / 100, A.WEAR); return o ? { ...o, okS: o.SM >= A.RESERVE, okT: T <= T_LIM, ok: o.SM >= A.RESERVE && T <= T_LIM } : { surge: true, okS: false, okT: T <= T_LIM, ok: false }; };
const temps = []; for (let T = A.T_FROM; T <= T_LIM + 3 * A.T_STEP; T += A.T_STEP) temps.push(T);
const hottest = b => { let r = null; for (const T of temps) { const o = task(T, b); if (o.ok) r = { T, b, ...o }; } return r; };
let best = null; const rows = []; for (let b = 0; b <= A.B_MAX; b++) { const r = hottest(b); rows.push(r); if (r && (!best || r.spare > best.spare)) best = r; }
const by = { sm: margin(sW, LO.PR), shut: hot(LO.T4, LO.PR, LO.wc, endW.p, endW.w), open: hot(LO.T4, LO.PR, LO.wc, endW.p, endW.w, A.TRY_B) };
/* the Do's hand steps, before its model opens. Each number with its named mistakes */
const hand = (() => { const F = LP.f, r = endW.p / LO.PR * LO.wc / endW.w, m = 100 * by.sm, keep = 1 - A.TRY_B, NEW = 'That is the new engine of the lesson. This one is worn: use the numbers of the task.', gap = sW - LO.PR, TWO = 'Two ratios belong in the bracket: the pressure ratios and the flows. And the whole bracket is squared.';   // no square, or no flow: both are 1,420 K to 3 figures, so one reply serves both
  return [
    { k: 'sm', head: 'The worn engine’s surge margin', label: 'Surge margin =', say: 'Surge margin, in percent', unit: '%', v: m, tol: 0.15, hint: 'Take surge minus working, then divide by the working pressure ratio, then × 100.', work: `(${F(sW, 2)} − ${F(LO.PR, 2)}) ÷ ${F(LO.PR, 2)} × 100 = ${F(m, 1)} %.`, right: `The margin is ${F(m, 1)} %. When the engine was new, it was ${F(100 * A.SM_LO)} %.`,
      traps: [[100 * gap / sW, 'You divided by the surge value. Divide by the working pressure ratio.'], [by.sm, 'That is the ratio. Give percent: × 100.'], [100 * (A.SM_LO - A.WEAR), 'Wear lowers the surge line, not the margin itself. Use the two pressure ratios.'], [100 * sW / LO.PR, 'That is surge as a percent of working. Take away 100.'], [100 * (endW.p / LO.PR - 1), `${F(endW.p, 2)} is the end of the speed line, at less flow. The margin looks straight up, at the same flow: use ${F(sW, 2)}.`], [gap, 'That is the gap. Divide it by the working pressure ratio, then × 100.'], [100 * A.SM_LO, NEW]] },
    { k: 'shut', head: 'The gas temperature at surge, bleed shut', label: 'T₄ at surge =', say: 'T₄ at surge, bleed shut, in kelvin', given: `PR = ${F(LO.PR, 2)}, w = ${F(LO.wc, 1)}, PRs = ${F(endW.p, 2)}, ws = ${F(endW.w, 2)}, T₄ = ${F(LO.T4)} K`, unit: 'K', v: by.shut, tol: 12, hint: 'T₄ at surge = T₄ × ((PRs ÷ PR) × (w ÷ ws))². Take PRs and ws at the end of the speed line.', work: `(${F(endW.p, 2)} ÷ ${F(LO.PR, 2)}) × (${F(LO.wc, 1)} ÷ ${F(endW.w, 2)}) = ${F(r, 4)}. Then ${F(LO.T4)} K × ${F(r, 4)}² = ${F(by.shut)} K.`, right: `So surge comes before the gas reaches its limit, ${F(T_LIM)} K.`,
      traps: [[LO.T4 * r, TWO], [LO.T4 * (endW.p / LO.PR) ** 2, TWO], [LO.T4 * (1 + by.sm) ** 2, 'That uses the surge margin, at the same flow. Use the end of the speed line.'], [LO.T4 * (endW.p / LO.PR * endW.w / LO.wc) ** 2, 'The flows are the wrong way round: flow now ÷ flow at surge.'], [T4s, NEW], [r * r, 'That is the temperature ratio. Multiply it by the gas temperature now.']] },
    { k: 'open', head: `The same with ${F(100 * A.TRY_B)} % bleed`, label: 'T₄ at surge =', say: `T₄ at surge, ${F(100 * A.TRY_B)} percent bleed, in kelvin`, unit: 'K', v: by.open, tol: 12, hint: `Only ${F(keep, 2)} of the air goes on to the turbine. Divide by that share, squared.`, work: `${F(by.shut)} K ÷ ${F(keep, 2)}² = ${F(by.open)} K.`, right: `With ${F(100 * A.TRY_B)} % bleed, surge comes at ${F(by.open)} K.`,
      traps: [[by.shut / keep, 'The share that stays is squared in the rule.'], [by.shut * keep * keep, 'Divide by the share, squared: with less air for the turbine, the gas may be hotter.'], [by.shut, 'That is with the valve shut.'], [by.shut / A.TRY_B ** 2, `${F(100 * A.TRY_B)} % is the share that leaves. The turbine gets the rest.`], [T4s / keep ** 2, NEW]] },
    { k: 'ok', q: `Can the gas go up to ${F(T_LIM)} K with ${F(100 * A.TRY_B)} % bleed?`, choices: ['Yes', 'No'], ans: by.open >= T_LIM ? 0 : 1, whyNot: [`Compare ${F(T_LIM)} K with the temperature at surge that you just found.`, ''], right: `The compressor surges before that. And ${F(100 * A.RESERVE)} % of margin must stay, so the gas must keep below surge.` }]; })();
/* a typed hand value: '' when right, else { msg, note } (note: a free reminder, not a miss) */
const judge = (h, raw) => { const c = LP.nums(raw); if (!c.length) return { msg: 'Type a number first.', note: true }; const v = c.reduce((a, b) => Math.abs(Math.log(Math.abs(b / h.v) || 1e-9)) < Math.abs(Math.log(Math.abs(a / h.v) || 1e-9)) ? b : a) /* 1,820 can be read as 1.82 or 1820: the reading nearer to the answer */, few = LP.fewFigures && LP.fewFigures(raw, v, h.v); if (few) return { msg: few, note: true };
  if (Math.abs(v - h.v) <= h.tol) return ''; const t = LP.nearestTrap(v, h.traps, h.tol); return t && Math.abs(v - t[0]) < Math.abs(v - h.v) ? { msg: t[1] } : { msg: h.hint }; };
window.M4 = { A, work, MID, JUMP, to, Tref, Pref, EX, eta, LO, TO, T_LIM, corr, corrN, K, line, lineLO, surge, margin, speed, hot, step, end, sLO, sm, T4s, T4b, flat, endW, sW, task, temps, hottest, rows, best, by, hand, judge, Q, k };
})();
