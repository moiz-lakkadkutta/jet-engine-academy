/* Jet Engine Academy · unit f4 skills (plan v2 §3): spare torque to speed-up, a rate from a gap and τ, the value after a time, the time
   until a value, and the rules in letters. Loaded after the runtime (kit/lesson/skills-runtime.js, which documents the problem format).
   Skill ids are frozen once merged. Every draw is built from rounded givens, so the working shown reproduces its result; ESN 011 is one
   machine of many. gen(r, o): o.first gives the Watch-like problem, used for the worked and guided items. */
(function () {
'use strict';
const K = window.JetSkillsRT;
const { sig, pick, span, cycle, rel } = K;
/* how close the final answer must be: 0.8 %. Honest work with 3 figures hardly ever misses by more, and a draw where it would is drawn again
   (rough); so a wrong value 0.9 % away is not marked right (kit/lesson/test/exam-stage.mjs asks for that) */
const S = {}, E = 2.718, TOL = 0.008, RPM = 2 * Math.PI / 60;
/* the types of a skill in turn: a mission asks for its own three (kit/fun/short.js, order in fun/missions.js), the full practice draws as always */
const pv = (key, a, o) => { const m = window.JetFun && window.JetFun.kind ? window.JetFun.kind(key, a) : -1, i = m >= 0 ? m : o && o.first ? 0 : -1; if (i < 0) return cycle(key, a); if (m >= 0) K.bags[key] = []; K.LASTV = key + ':' + i; K.LASTN = a.length; return a[i]; };
/* a draw is sound when no named slip lies near its target, the answer is in reach, and three figures kept on the way still pass (rough) */
const three = v => +v.toPrecision(3), fig3 = v => 0.5 * 10 ** (Math.floor(Math.log10(Math.abs(v))) - 2);
const clear = (traps, v, tol) => (traps || []).every(([t]) => Math.abs(t - v) > 2 * tol && Math.abs(three(t) - v) > 1.5 * tol);
const sound = p => (!p.within || (p.ans >= p.within[0] && p.ans <= p.within[1])) && (p.rough || []).every(x => Math.abs(x - p.ans) <= p.tol && Math.abs(three(x) - p.ans) <= p.tol) && clear(p.traps, p.ans, Math.max(p.tol, fig3(p.ans))) && p.steps.slice(0, -1).every(s => clear(s.traps, s.v, 0.01 * Math.abs(s.v)));
/* a line that uses an in-between value writes it with 4 figures, or as many more as its own printed result needs, at most 6 */
const num = s => +s.replace(/,/g, '').replace('−', '-'), last = v => 10 ** -Math.max(0, Math.min(6, 3 - Math.floor(Math.log10(Math.abs(v)))));
const written = s => { if (typeof s.show !== 'function') return true; const { show, work } = s; let n = 4; while (n < 7 && Math.abs(work(v => num(sig(v, n))) - num(sig(s.v))) > 0.5001 * last(s.v)) n++; s.show = show(v => sig(v, n)); delete s.work; return n < 7; };
const drawn = (key, kinds, make) => (r, o) => { const k = pv(key, kinds, o); let p; for (let n = 0; n < 500; n++) { p = make(k, r, o); if (p.steps.map(written).every(Boolean) && sound(p)) break; } delete p.within; delete p.rough; return p; };
const one = (r, o, list) => (o && o.first ? list[0] : pick(r, list));

/* ---------- 1 · spare torque to rate of speed-up ---------- */
const SPIN = [{ n: 'The fan shaft of a large airliner engine', J: [150, 400, 10], a: [20, 50, 1], u: 'kN·m', k: 1000, N: [200, 900, 10] }, { n: 'A helicopter’s main rotor', J: [4000, 9000, 100], a: [0.8, 2.5, 0.1], u: 'kN·m', k: 1000, N: [40, 120, 5] },
  { n: 'A steel flywheel', J: [40, 300, 5], a: [1, 6, 0.1], u: 'N·m', k: 1, N: [100, 900, 10] }, { n: 'The rotor of a cooling-water pump', J: [0.5, 4, 0.1], a: [15, 60, 1], u: 'N·m', k: 1, N: [200, 1400, 10] }, { n: 'A locomotive’s turbocharger', J: [0.1, 0.6, 0.02], a: [60, 250, 5], u: 'N·m', k: 1, N: [2000, 9000, 100] }];
S['f4.torque'] = {
  title: 'Spare torque to rate of speed-up', unit: 'f4',
  gen: drawn('f4.torque', ['spare', 'two', 'time'], (kind, r, o) => {
    const m = o && o.first ? SPIN[{ spare: 0, two: 1, time: 2 }[kind]] : pick(r, SPIN), J = +span(r, ...m.J).toFixed(2), T = three(J * span(r, ...m.a) / m.k), a = T * m.k / J, big = m.k > 1, U = m.u, N = v => `${sig(v)} ${U}`, inNm = v => (big ? `${sig(v)} × 1,000 N·m` : `${sig(v)} N·m`);
    const slips = (x, q) => [[x / a * T / J, 'That is with kilonewton metres. Change them into newton metres: × 1,000.', big], [x / a * J / (T * m.k), 'Inverted: put the torque on top and the inertia below.', true]].filter(t => t[2] && q).map(t => t.slice(0, 2));
    const hints = ['Speed-up = spare torque ÷ inertia.', big ? 'Change kN·m into N·m first: × 1,000.' : 'N·m ÷ kg·m² gives rad/s, every second.'];
    if (kind === 'spare') return { ctx: `${m.n} has an inertia of ${sig(J)} kg·m². The spare torque is ${N(T)}. How fast does its speed grow?`,
      givens: [['spare torque', T, U], ['inertia J', J, 'kg·m²']], steps: [{ label: 'Speed-up', show: `${inNm(T)} ÷ ${sig(J)} kg·m²`, v: a, unit: 'rad/s²' }],
      ask: 'Speed-up', ans: a, unit: 'rad/s²', tol: rel(a, TOL), traps: [...slips(a, 1), [T * m.k * J, 'Divide, do not multiply: more inertia means a slower speed-up.']], hints, sense: 'More spare torque makes it quicker, more inertia makes it slower. rad/s² means rad/s more, every second.' };
    if (kind === 'two') { const H = three(T * span(r, 1.2, 4, 0.1)), D = +(H + T).toPrecision(4), sp = D - H, b = sp * m.k / J;
      return { ctx: `${m.n} has an inertia of ${sig(J)} kg·m². It is driven with ${N(D)}, and the load holds it back with ${N(H)}. How fast does its speed grow?`,
        givens: [['driving torque', D, U], ['torque that holds back', H, U], ['inertia J', J, 'kg·m²']],
        steps: [{ label: 'Spare torque', show: `${sig(D)} ${U} − ${sig(H)} ${U}`, v: sp, unit: U, traps: [[D + H, 'The load holds back: take it away, do not add it.']] }, { label: 'Speed-up', show: q => `${big ? `${q(sp)} × 1,000 N·m` : `${q(sp)} N·m`} ÷ ${sig(J)} kg·m²`, work: q => q(sp) * m.k / J, v: b, unit: 'rad/s²' }],
        ask: 'Speed-up', ans: b, unit: 'rad/s²', tol: rel(b, TOL), rough: [three(sp) * m.k / J], traps: [[D * m.k / J, 'That uses the whole driving torque. Only the spare part speeds it up.'], [(D + H) * m.k / J, 'The load holds back: take it away, do not add it.'], ...slips(b, 1)],
        hints: ['First find the spare torque: driving torque − torque that holds back.', ...hints], sense: 'Only the torque that is left over speeds a shaft up. With none left, the speed stays the same.' }; }
    const dN = span(r, ...m.N), dw = dN * RPM, t = dw / a;
    return { ctx: `${m.n} has an inertia of ${sig(J)} kg·m². A steady spare torque of ${N(T)} speeds it up. How long does it take to gain ${sig(dN)} rpm?`,
      givens: [['spare torque', T, U], ['inertia J', J, 'kg·m²'], ['speed gained', dN, 'rpm']],
      steps: [{ label: 'Speed-up', show: `${inNm(T)} ÷ ${sig(J)} kg·m²`, v: a, unit: 'rad/s²', traps: slips(a, 1) }, { label: 'Speed gained', show: `${sig(dN)} rpm × 2π ÷ 60`, v: dw, unit: 'rad/s', traps: [[dN, 'That is still in rpm: × 2π ÷ 60.'], [dN / 60, 'That is turns each second. Multiply by 2π for rad/s.'], [dN * 2 * Math.PI, 'That is for one minute. Divide by 60.']] },
        { label: 'Time', show: q => `${q(dw)} rad/s ÷ ${q(a)} rad/s²`, work: q => q(dw) / q(a), v: t, unit: 's' }],
      ask: 'Time', ans: t, unit: 's', tol: rel(t, TOL), within: [0.3, 300], rough: [three(dw) / three(a)], traps: [[dN / a, 'The speed is still in rpm. Change it into rad/s: × 2π ÷ 60.'], [dN / 60 / a, 'That is turns each second. Multiply by 2π for rad/s.'], [a / dw, 'Inverted: speed gained ÷ speed-up.']],
      hints: ['First the speed-up: spare torque ÷ inertia.', 'Change the speed gained into rad/s: × 2π ÷ 60. Then divide it by the speed-up.'], sense: 'Twice the inertia takes twice the time. Twice the spare torque takes half.' };
  })
};

/* ---------- 2, 3, 4 · things that close a gap. dir −1: it falls to its goal, +1: it rises ---------- */
const TH = [{ n: 'A cup of tea', it: 'the tea', v: 'temperature', g: 'the room', u: '°C', tu: 'min', tw: 'minutes', dir: -1, goal: [16, 26, 1], gap: [40, 72, 1], tau: [15, 35, 1] },
  { n: 'A fan near its new speed', it: 'the fan', v: 'speed', up: 'speeds up', g: 'the new speed', u: '%', tu: 's', tw: 'seconds', dir: 1, goal: [80, 100, 1], gap: [8, 18, 1], tau: [1.2, 2.4, 0.1] },
  { n: 'A turbine blade in hot gas', it: 'the blade', v: 'temperature', up: 'heats up', g: 'its final temperature', u: '°C', tu: 's', tw: 'seconds', dir: 1, goal: [820, 1000, 10], gap: [200, 600, 10], tau: [2, 9, 0.5] },
  { n: 'The oil of a stopped engine', it: 'the oil', v: 'temperature', g: 'the air outside', u: '°C', tu: 'min', tw: 'minutes', dir: -1, goal: [5, 28, 1], gap: [60, 100, 1], tau: [40, 95, 5] },
  { n: 'A temperature sensor in an engine’s inlet', it: 'the sensor', v: 'reading', up: 'warms', g: 'the air', u: '°C', tu: 's', tw: 'seconds', dir: 1, goal: [18, 45, 1], gap: [10, 17, 1], tau: [1.5, 6, 0.5] },
  { n: 'A turbine disc in a stopped engine', it: 'the disc', v: 'temperature', g: 'the air around it', u: '°C', tu: 'min', tw: 'minutes', dir: -1, goal: [15, 35, 1], gap: [250, 480, 10], tau: [25, 80, 5] }];
/* the first problems of a mission: tea once in each skill, then another thing for each type */
const thing = (r, o, i = 0) => { const m = o && o.first ? TH[i] : pick(r, TH), goal = span(r, ...m.goal), gap = span(r, ...m.gap), tau = +span(r, ...m.tau).toFixed(1); return { ...m, goal, gap, tau, now: goal - m.dir * gap, diff: (a, b) => (m.dir < 0 ? `${sig(a)} − ${sig(b)}` : `${sig(b)} − ${sig(a)}`), U: m.tu === 'min' ? 'min' : 's' }; };
const at = m => `${m.n} is at ${sig(m.now)} ${m.u}. ${m.g[0].toUpperCase() + m.g.slice(1)} is ${m.g.startsWith('the new') || m.g.startsWith('its') ? '' : 'at '}${sig(m.goal)} ${m.u}.`;
const goalGiven = m => [m.g, m.goal, m.u];
S['f4.rate'] = {
  title: 'Rate from the gap and τ', unit: 'f4',
  gen: drawn('f4.rate', ['rate', 'tau', 'where'], (kind, r, o) => {
    const m = thing(r, o, { rate: 0, tau: 2, where: 1 }[kind]), R = m.gap / m.tau, ru = `${m.u}/${m.U}`, gapStep = { label: 'Gap', show: `${m.diff(m.now, m.goal)} ${m.u}`, v: m.gap, unit: m.u, traps: [[m.now + m.goal, 'The gap is the difference: subtract, do not add.']] };
    const hints = ['First the gap: the difference between the value now and the goal.', 'Rate = gap ÷ τ.'];
    if (kind === 'rate') return { ctx: `${at(m)} The time constant τ is ${sig(m.tau)} ${m.tw}. How fast does the ${m.v} change now?`,
      givens: [[`${m.v} now`, m.now, m.u], goalGiven(m), ['τ', m.tau, m.U]], steps: [gapStep, { label: 'Rate', show: `${sig(m.gap)} ${m.u} ÷ ${sig(m.tau)} ${m.U}`, v: R, unit: ru }],
      ask: 'Rate, without a sign', absOK: true, ans: R, unit: ru, tol: rel(R, TOL), traps: [[m.now / m.tau, `Use the gap to ${m.g}, not the ${m.v} itself.`], [m.tau / m.gap, 'Inverted: the gap goes on top.'], [m.gap, 'That is the gap. Now divide it by τ.'], [m.gap * m.tau, 'Divide the gap by τ, do not multiply.']], hints, sense: 'A wide gap changes fast, a small one slowly. A long τ makes everything slower.' };
    const R3 = three(R);
    if (kind === 'tau') { const tau = m.gap / R3; return { ctx: `${at(m)} At this moment the ${m.v} changes by ${sig(R3)} ${m.u} each ${m.U === 's' ? 'second' : 'minute'}. What is the time constant τ?`,
      givens: [[`${m.v} now`, m.now, m.u], goalGiven(m), ['rate now', R3, ru]], steps: [gapStep, { label: 'τ', show: `${sig(m.gap)} ${m.u} ÷ ${sig(R3)} ${ru}`, v: tau, unit: m.U }],
      ask: 'τ', ans: tau, unit: m.U, tol: rel(tau, TOL), traps: [[R3 / m.gap, 'Inverted: gap ÷ rate gives a time.'], [m.now / R3, `Use the gap to ${m.g}, not the ${m.v} itself.`], [m.gap, 'That is the gap. Now divide it by the rate.'], [m.gap * R3, 'Divide the gap by the rate, do not multiply.']], hints: [hints[0], 'Rate = gap ÷ τ, so τ = gap ÷ rate.'], sense: 'τ is the time the whole change would take, if the rate never slowed down.' }; }
    const g2 = Math.max(1, Math.round(m.gap * span(r, 0.25, 0.7, 0.05))), Rw = three(g2 / m.tau), gw = Rw * m.tau, V = m.goal - m.dir * gw;
    return { ctx: `${m.n} ${m.dir < 0 ? 'cools' : m.up} towards ${sig(m.goal)} ${m.u} with a time constant τ of ${sig(m.tau)} ${m.tw}. At what ${m.v} does it change by ${sig(Rw)} ${m.u} each ${m.U === 's' ? 'second' : 'minute'}?`,
      givens: [['goal', m.goal, m.u], ['τ', m.tau, m.U], ['rate', Rw, ru]], steps: [{ label: 'Gap at that moment', show: `${sig(Rw)} ${ru} × ${sig(m.tau)} ${m.U}`, v: gw, unit: m.u, traps: [[Rw / m.tau, 'Rate = gap ÷ τ, so gap = rate × τ.']] },
        { label: m.v[0].toUpperCase() + m.v.slice(1), show: q => `${sig(m.goal)} ${m.dir < 0 ? '+' : '−'} ${q(gw)} ${m.u}`, work: q => m.goal - m.dir * q(gw), v: V, unit: m.u }],
      ask: m.v[0].toUpperCase() + m.v.slice(1), ans: V, unit: m.u, tol: rel(V, TOL), rough: [m.goal - m.dir * three(gw)], within: [1, 5000], traps: [[gw, `That is the gap. ${m.dir < 0 ? 'Add it to' : 'Take it from'} the goal.`], [m.goal + m.dir * gw, m.dir < 0 ? 'It comes from above: add the gap to the goal.' : 'It comes from below: take the gap from the goal.']],
      hints: ['Rate = gap ÷ τ, so gap = rate × τ.', m.dir < 0 ? 'It is still above its goal by that gap: add it.' : 'It is still below its goal by that gap: subtract it.'], sense: 'The slower the change, the closer it is to its goal.' };
  })
};
S['f4.after'] = {
  title: 'Value after a given time', unit: 'f4',
  gen: drawn('f4.after', ['gap', 'value', 'gained'], (kind, r, o) => {
    const m = thing(r, o, { gap: 0, value: 2, gained: 4 }[kind]), q0 = m.tau >= 10 ? 1 : 0.1, t = +(Math.max(q0, Math.round(m.tau * span(r, 0.3, 2.2, 0.1) / q0) * q0)).toFixed(1), x = t / m.tau, s = E ** -x, s3 = three(E ** -three(x)), left = m.gap * s, V = m.goal - m.dir * left;
    const share = { label: 'Share that is left', show: `2.718^(−${sig(t)}/${sig(m.tau)})`, v: s, unit: '', traps: [[1 / s, 'The power needs its minus: the gap shrinks.'], [E ** -(1 / x), 'Inverted: the time goes on top, τ below.'], [1 - s, 'That is the share that is gone.']] };
    const gl = { label: 'Gap that is left', show: q => `${sig(m.gap)} ${m.u} × ${q(s)}`, work: q => m.gap * q(s), v: left, unit: m.u }, gapStep = { label: 'First gap', show: `${m.diff(m.now, m.goal)} ${m.u}`, v: m.gap, unit: m.u, traps: [[m.now + m.goal, 'The gap is the difference: subtract, do not add.']] };
    const hints = ['Share left = 2.718^(−time/τ). Put the power in brackets.', 'Gap left = first gap × share left.'];
    if (kind === 'gap') return { ctx: `${m.n} is ${sig(m.gap)} ${m.u} away from its final ${m.v}. The time constant τ is ${sig(m.tau)} ${m.tw}. How far away is it ${sig(t)} ${m.tw} later?`,
      givens: [['first gap', m.gap, m.u], ['τ', m.tau, m.U], ['time', t, m.U], ['e', E, '']], steps: [share, { ...gl, label: 'Gap that is left' }], ask: 'Gap that is left', ans: left, unit: m.u, tol: rel(left, TOL), rough: [m.gap * three(s), m.gap * s3],
      traps: [[m.gap * (1 - s), 'That is the part that is gone. You want the part that is left.'], [m.gap / s, 'The power needs its minus: the gap shrinks.'], [m.gap * E ** -(1 / x), 'Inverted: the time goes on top, τ below.'], ...(x < 1 ? [[m.gap * (1 - x), 'That keeps the first rate all the time. The rate falls as the gap shrinks.']] : [])], hints, sense: 'After one τ about 37 % of the gap is left, after two about 14 %.' };
    if (kind === 'value') return { ctx: `${at(m)} The time constant τ is ${sig(m.tau)} ${m.tw}. What is the ${m.v} after ${sig(t)} ${m.tw}?`,
      givens: [[`${m.v} now`, m.now, m.u], goalGiven(m), ['τ', m.tau, m.U], ['time', t, m.U], ['e', E, '']],
      steps: [gapStep, share, gl, { label: `${m.v[0].toUpperCase() + m.v.slice(1)} then`, show: q => `${sig(m.goal)} ${m.dir < 0 ? '+' : '−'} ${q(left)} ${m.u}`, work: q => m.goal - m.dir * q(left), v: V, unit: m.u }],
      ask: `${m.v[0].toUpperCase() + m.v.slice(1)} then`, ans: V, unit: m.u, tol: rel(V, TOL), rough: [three(s), s3].map(q => m.goal - m.dir * three(m.gap * q)), within: [1, 5000],
      traps: [[left, `That is the gap that is left. ${m.dir < 0 ? 'Add it to' : 'Take it from'} the goal.`], [m.goal - m.dir * m.gap * (1 - s), 'That uses the part that is gone. The gap that is left is what counts.'], [m.now * s, `Shrink the gap, not the ${m.v} itself.`], [m.goal + m.dir * left, m.dir < 0 ? 'It is still above its goal: add the gap.' : 'It is still below its goal: subtract the gap.']],
      hints: ['First the gap to the goal.', ...hints, m.dir < 0 ? 'It is still above its goal by the gap that is left.' : 'It is still below its goal by the gap that is left.'], sense: `The answer lies between the ${m.v} now and the goal.` };
    const w = m.gap - left; return { ctx: `${at(m)} The time constant τ is ${sig(m.tau)} ${m.tw}. By how much does the ${m.v} change in the first ${sig(t)} ${m.tw}?`,
      givens: [[`${m.v} now`, m.now, m.u], goalGiven(m), ['τ', m.tau, m.U], ['time', t, m.U], ['e', E, '']], steps: [gapStep, share, gl, { label: 'Change', show: q => `${sig(m.gap)} − ${q(left)} ${m.u}`, work: q => m.gap - q(left), v: w, unit: m.u }],
      ask: 'Change, without a sign', absOK: true, ans: w, unit: m.u, tol: rel(w, TOL), rough: [three(s), s3].map(q => m.gap - three(m.gap * q)), traps: [[left, 'That is the gap that is left. The change is the part that is gone.'], ...(x < 1 ? [[m.gap * x, 'That keeps the first rate all the time. The rate falls as the gap shrinks.']] : []), [V, `That is the ${m.v} then. The question asks for the change.`]],
      hints: ['First the gap to the goal.', ...hints, 'Change = first gap − gap that is left.'], sense: 'After one τ about 63 % of the gap is gone. It can never change by more than the first gap.' };
  })
};
const PLANT = [{ n: 'A large airliner engine', c: [10, 16, 0.5], tau: [1, 1.5, 0.1], from: [25, 50, 1] }, { n: 'A helicopter engine', c: [14, 22, 0.5], tau: [0.7, 1.1, 0.1], from: [40, 62, 1] }, { n: 'A business-jet engine', c: [12, 20, 0.5], tau: [0.8, 1.2, 0.1], from: [30, 55, 1] }, { n: 'A ship’s gas turbine, made from an aircraft engine,', c: [5, 9, 0.5], tau: [1.2, 2, 0.1], from: [45, 65, 1] }];
S['f4.wait'] = {
  title: 'Time until a value is reached', unit: 'f4',
  gen: drawn('f4.wait', ['gaps', 'values', 'climb'], (kind, r, o) => {
    if (kind === 'climb') { const m = one(r, o, PLANT), c = +span(r, ...m.c).toFixed(1), tau = +span(r, ...m.tau).toFixed(1), n0 = span(r, ...m.from), g1 = span(r, 1, 4, 0.5), h = +(c * tau).toFixed(4), tc = (100 - n0 - h) / c, q = h / g1, tl = tau * Math.log(q), t = tc + tl;
      return { ctx: `${m.n} speeds up from ${sig(n0)} % to within ${sig(g1)} % of full speed. First it climbs steadily by ${sig(c)} % each second. When the gap ÷ τ is down to that same rate, the last stretch begins, with τ = ${sig(tau)} s. How long does it take in all?`,
        givens: [['start', n0, '%'], ['steady climb', c, '%/s'], ['τ', tau, 's'], ['last gap', g1, '%']],
        steps: [{ label: 'Gap where the last stretch begins', show: `${sig(c)} %/s × ${sig(tau)} s`, v: h, unit: '%', traps: [[c / tau, 'Gap ÷ τ = climb, so gap = climb × τ.']] }, { label: 'Time of the climb', show: q1 => `(100 − ${sig(n0)} − ${q1(h)}) ÷ ${sig(c)} %/s`, work: q1 => (100 - n0 - q1(h)) / c, v: tc, unit: 's', traps: [[(100 - n0) / c, 'The climb stops where the last stretch begins: take that gap away too.'], [100 - n0, 'That is the whole way to full speed. Take the last stretch’s gap away, then divide by the climb rate.'], [100 - n0 - h, 'That is how far it climbs. Divide it by the climb rate.'], [tl, 'That is the last stretch. This step asks for the climb.']] },
          { label: 'Time of the last stretch', show: q1 => `${sig(tau)} s × ln(${q1(h)}/${sig(g1)})`, work: q1 => tau * Math.log(q1(h) / g1), v: tl, unit: 's', traps: [[tau * Math.log10(q), 'That is the log key. Use ln.']] }, { label: 'In all', show: q1 => `${q1(tc)} + ${q1(tl)} s`, work: q1 => q1(tc) + q1(tl), v: t, unit: 's' }],
        ask: 'Time in all', ans: t, unit: 's', tol: rel(t, TOL), within: [1, 200], rough: [three(tc) + three(tl), (100 - n0 - three(h)) / c + tau * Math.log(three(h) / g1), three(three(100 - n0 - three(h)) / c) + three(tau * three(Math.log(three(three(h) / g1))))], traps: [[tc, 'That is only the climb. Add the last stretch.'], [tl, 'That is only the last stretch. Add the climb.'], [(100 - n0 - g1) / c, 'That climbs steadily to the end. Near full speed the rate falls.'], [tc + tau * Math.log10(q), 'That is the log key. Use ln.'], [(100 - n0) / c + tl, 'The climb stops where the last stretch begins: take that gap away too.']],
        hints: ['The two parts meet where gap ÷ τ = the steady climb. So that gap = climb × τ.', 'Climb: distance to that gap ÷ rate.', 'Last stretch: τ × ln(first gap ÷ last gap).'], sense: 'The last stretch covers less speed than the climb, but it is slow for its size.' }; }
    const m = thing(r, o, kind === 'values' ? 3 : 1), g1 = Math.max(1, Math.round(m.gap * span(r, 0.12, 0.6, 0.02))), q = m.gap / g1, t = m.tau * Math.log(q), end = m.goal - m.dir * g1;
    const lnStep = { label: 'ln of the ratio', show: `ln(${sig(m.gap)}/${sig(g1)})`, v: Math.log(q), unit: '', traps: [[Math.log10(q), 'That is the log key. Use ln.'], [q, 'That is the ratio. Now press ln.']] }, tStep = { label: 'Time', show: q1 => `${sig(m.tau)} ${m.U} × ${q1(Math.log(q))}`, work: q1 => m.tau * q1(Math.log(q)), v: t, unit: m.U };
    const traps = [[Math.log(q), 'That is in time constants. Multiply by τ.'], [m.tau * Math.log10(q), 'That is the log key. Use ln.'], [m.tau * q, 'Press ln on the ratio before you multiply by τ.'], [m.tau * (1 - g1 / m.gap), 'That keeps the first rate all the time. The rate falls as the gap shrinks.']], hints = ['Divide the first gap by the last gap.', 'Press ln on that, then multiply by τ.'];
    if (kind === 'gaps') return { ctx: `${m.n} is ${sig(m.gap)} ${m.u} away from its final ${m.v}. The time constant τ is ${sig(m.tau)} ${m.tw}. How long until it is only ${sig(g1)} ${m.u} away?`,
      givens: [['first gap', m.gap, m.u], ['last gap', g1, m.u], ['τ', m.tau, m.U]], steps: [lnStep, tStep], ask: 'Time', ans: t, unit: m.U, tol: rel(t, TOL), rough: [m.tau * three(Math.log(q)), m.tau * Math.log(three(q)), m.tau * three(Math.log(three(q)))], traps, hints, sense: 'Every halving of the gap takes the same time, about 0.7 τ.' };
    return { ctx: `${at(m)} The time constant τ is ${sig(m.tau)} ${m.tw}. How long until the ${m.v} is ${sig(end)} ${m.u}?`,
      givens: [[`${m.v} now`, m.now, m.u], goalGiven(m), [`${m.v} wanted`, end, m.u], ['τ', m.tau, m.U]], steps: [{ label: 'First gap', show: `${m.diff(m.now, m.goal)} ${m.u}`, v: m.gap, unit: m.u, traps: [[m.now + m.goal, 'The gap is the difference: subtract, do not add.']] }, { label: 'Last gap', show: `${m.diff(end, m.goal)} ${m.u}`, v: g1, unit: m.u, traps: [[Math.abs(m.now - end), 'That is how far it moves. The last gap is what is still missing at the end.']] }, lnStep, tStep],
      ask: 'Time', ans: t, unit: m.U, tol: rel(t, TOL), within: [0.1, 1000], rough: [m.tau * three(Math.log(q)), m.tau * Math.log(three(q)), m.tau * three(Math.log(three(q)))], traps: [...traps, [m.tau * Math.abs(Math.log(m.now / end)), `Use the gaps to ${m.g}, not the ${m.v} itself.`]], hints: [`First both gaps to ${m.g}: at the start and at the end.`, ...hints], sense: 'Every halving of the gap takes the same time, about 0.7 τ.' };
  })
};

/* ---------- 5 · the rules in letters: a rate (m rate), a curve (m curve), a time (m time) ---------- */
const e = [E, E], T = [2, 30], t = [1, 40], EXP = src => (/exp/i.test(src) ? 'Write exp(…) as e^(…).' : null), TT = 'Type T for τ.', KEEPS = 'That keeps the first rate all the time. The rate falls as the gap shrinks.';
/* writing a rule down is not rearranging one: these two kinds have their own method line (kit/lesson/practice.js, method and methodMiss) */
const HOW = { rate: { method: 'Method: say the rule in words first, then put the letters in. What belongs together goes in brackets.', methodMiss: 'Check it on the scratch pad: write the rule in words, then replace each word with its letters.' },
  curve: { method: 'Method: the first gap, times the share that is left. If a speed or a temperature is asked for, then start from the goal and add or take away that gap.', methodMiss: 'Check it line by line on the scratch pad: the first gap, the gap that is left, then the quantity asked for.' } };
S['f4.derive'] = {
  title: 'Write and rearrange rate rules and curves', unit: 'f4', kind: 'formula', formulaHint: EXP,
  gen(r, o) {
    return pv('f4.derive', [
      { m: 'rate', ctx: `A drink at the temperature H stands in a room at the temperature R. Its time constant is τ. Write how fast it cools now, without a sign. ${TT}`, ask: 'rate =', expr: '(H - R)/T', vars: { H: [50, 95], R: [15, 28], T },
        traps: [['H/T', 'Use the gap to the room, H − R.'], ['(R - H)/T', 'The drink is the hotter one: H − R.'], ['H - R/T', 'Brackets: the whole gap is divided by τ.'], ['(H - R)*T', 'Divide the gap by τ, do not multiply.'], ['T/(H - R)', 'Inverted: the gap goes on top.']], hints: ['The gap is H − R.', 'Rate = gap ÷ τ.'], work: ['The gap to the room is H − R.', 'Rate = gap ÷ τ', 'rate = (H − R)/τ'], show: 'rate = (H − R)/τ' },
      { m: 'curve', ctx: `A fan is a gap G below its new speed. The gap closes with the time constant τ. Write the gap that is left after a time t. ${TT}`, ask: 'gap =', expr: 'G*e^(-t/T)', vars: { G: [10, 60], e, t, T },
        traps: [['G*e^(t/T)', 'Without the minus the gap grows.'], ['G*e^(-T/t)', 'Inverted: the time goes on top, τ below.'], ['G*(1 - e^(-t/T))', 'That is the part that is gone.'], ['G*e^-t/T', 'Put the whole power in brackets: e^(−t/T).'], ['e^(-t/T)', 'That is only the share. Multiply it by G.'], ['G-G*t/T', KEEPS]], hints: ['Gap left = first gap × share left.', 'Share left = e to the power −t/τ.'], work: ['Share left = e^(−t/τ)', 'Multiply by the first gap: gap = G × e^(−t/τ)'], start: 'Gap left = first gap × share left', show: 'gap = G × e^(−t/τ)' },
      { m: 'time', ctx: `A gap shrinks from G to g with the time constant τ. Write the time this takes. Use ln. ${TT}`, ask: 't =', expr: 'T*ln(G/g)', vars: { G: [40, 90], g: [2, 30], T },
        traps: [['T*ln(g/G)', 'Inverted: the first gap goes on top, or the time is negative.'], ['ln(G/g)/T', 'Multiply by τ, do not divide.'], ['ln(G/g)', 'That is in time constants. Multiply by τ.'], ['T*log(G/g)', 'Use ln, not log.'], ['T*G/g', 'Press ln on the ratio first.'], ['T*ln(G)/g', 'Put the ratio in brackets: ln(G/g).'], ['T*ln(G - g)', 'Divide the gaps, do not subtract them.']], hints: ['Start from g = G × e^(−t/τ) and divide by G.', 'ln undoes e. Then multiply by τ.'], work: ['g = G × e^(−t/τ)', 'Turn it round: G/g = e^(t/τ)', 'Use ln on both sides: ln(G/g) = t/τ', 'Multiply by τ: t = τ × ln(G/g)'], show: 't = τ × ln(G/g)' },
      { m: 'rate', ctx: 'A turbine drives a shaft with the torque A. The fan holds it back with the torque B. The inertia is J. Write how fast the shaft speeds up.', ask: 'speed-up =', expr: '(A - B)/J', vars: { A: [20, 90], B: [2, 18], J: [2, 40] },
        traps: [['A/J', 'Only the spare torque speeds it up: A − B.'], ['A - B/J', 'Brackets: the whole spare torque is divided by J.'], ['(A + B)/J', 'The fan holds back: subtract B.'], ['(B - A)/J', 'The turbine is the stronger one here: A − B.'], ['J/(A - B)', 'Inverted: put the torque on top.']], hints: ['The spare torque is A − B.', 'Speed-up = spare torque ÷ inertia.'], work: ['Spare torque = A − B', 'Divide by the inertia: speed-up = (A − B)/J'], show: 'speed-up = (A − B)/J' },
      { m: 'curve', ctx: `A drink starts at the temperature H in a room at R. Its time constant is τ. Write its temperature after a time t. ${TT}`, ask: 'temperature =', expr: 'R + (H - R)*e^(-t/T)', vars: { R: [15, 28], H: [50, 95], e, t, T },
        traps: [['(H - R)*e^(-t/T)', 'That is the gap. Add the room’s temperature.'], ['H*e^(-t/T)', 'Shrink the gap, not the temperature. Then add the room.'], ['R + H*e^(-t/T)', 'The first gap is H − R, not H.'], ['R + (H - R)*e^(t/T)', 'Without the minus the gap grows.'], ['H - (H - R)*e^(-t/T)', 'Start from the room and add the gap that is left.'], ['H-(H-R)*t/T', KEEPS]], hints: ['The first gap is H − R. It shrinks by e^(−t/τ).', 'The drink is warmer than the room by the gap that is left.'], work: ['First gap = H − R', 'Gap left = (H − R) × e^(−t/τ)', 'Add the room’s temperature: R + (H − R) × e^(−t/τ)'], show: 'temperature = R + (H − R) × e^(−t/τ)' },
      { m: 'time', ctx: `Oil at the temperature H cools in air at R, with the time constant τ. Write the time until it is at L. Use ln. ${TT}`, ask: 't =', expr: 'T*ln((H - R)/(L - R))', vars: { H: [90, 130], R: [5, 25], L: [35, 80], T },
        traps: [['T*ln(H/L)', 'Use the gaps to the air: H − R and L − R.'], ['T*ln((L - R)/(H - R))', 'Inverted: the first gap goes on top.'], ['ln((H - R)/(L - R))', 'That is in time constants. Multiply by τ.'], ['T*ln((H - R)/(H - L))', 'The last gap is what is still missing: L − R.'], ['T*log((H - R)/(L - R))', 'Use ln, not log.']], hints: ['The first gap is H − R, the last gap is L − R.', 'Time = τ × ln(first gap ÷ last gap).'], work: ['First gap = H − R, last gap = L − R', 'Time = τ × ln(first gap ÷ last gap)', 't = τ × ln((H − R)/(L − R))'], show: 't = τ × ln((H − R)/(L − R))' },
      { m: 'rate', ctx: `A fan turns at the speed n. Its new speed is S, which is higher. The time constant is τ. Write how fast it speeds up now. ${TT}`, ask: 'rate =', expr: '(S - n)/T', vars: { S: [80, 100], n: [40, 70], T },
        traps: [['S/T', 'Use the gap to the new speed, S − n.'], ['n/T', 'That is the speed now. Only the gap that is still open counts: S − n.'], ['(n - S)/T', 'The new speed is the higher one: S − n.'], ['S - n/T', 'Brackets: the whole gap is divided by τ.'], ['(S - n)*T', 'Divide the gap by τ, do not multiply.'], ['T/(S - n)', 'Inverted: the gap goes on top.']], hints: ['The gap is S − n.', 'Rate = gap ÷ τ.'], work: ['The gap to the new speed is S − n.', 'Rate = gap ÷ τ', 'rate = (S − n)/τ'], show: 'rate = (S − n)/τ' },
      { m: 'time', ctx: `A sensor is a gap G away from the air’s temperature. At that moment its reading changes at the rate r. Write its time constant τ.`, ask: 'τ =', expr: 'G/r', vars: { G: [5, 40], r: [0.5, 9] },
        traps: [['r/G', 'Inverted: a gap ÷ a rate gives a time.'], ['G*r', 'Divide the gap by the rate, do not multiply.']], hints: ['Rate = gap ÷ τ. Multiply both sides by τ, then divide by r.'], work: ['r = G/τ', 'Multiply both sides by τ: rτ = G', 'Divide both sides by r: τ = G/r'], show: 'τ = G/r' },
      { m: 'curve', ctx: `A fan starts at the speed n. Its new speed is S, which is higher. The time constant is τ. Write its speed after a time t. ${TT}`, ask: 'speed =', expr: 'S - (S - n)*e^(-t/T)', vars: { S: [80, 100], n: [40, 70], e, t, T },
        traps: [['(S - n)*e^(-t/T)', 'That is the gap. Take it away from S.'], ['S + (S - n)*e^(-t/T)', 'The fan is still below S: subtract the gap.'], ['S - n*e^(-t/T)', 'The first gap is S − n, not n.'], ['n + (S - n)*e^(-t/T)', 'Start from S and take away the gap that is left.'], ['S*(1 - e^(-t/T))', 'That starts from a standstill. This fan starts at n: the first gap is S − n.'], ['n+(S-n)*t/T', KEEPS]], hints: ['The first gap is S − n. It shrinks by e^(−t/τ).', 'The fan is slower than S by the gap that is left.'], work: ['First gap = S − n', 'Gap left = (S − n) × e^(−t/τ)', 'Take it away from S: S − (S − n) × e^(−t/τ)'], show: 'speed = S − (S − n) × e^(−t/τ)' },
      { m: 'time', ctx: 'A gap shrinks from G to g in the time t. Write the time constant τ. Use ln.', ask: 'τ =', expr: 't/ln(G/g)', vars: { G: [40, 90], g: [2, 30], t },
        traps: [['t*ln(G/g)', 'Divide the time by ln(G/g), do not multiply.'], ['ln(G/g)/t', 'Inverted: the time goes on top.'], ['t/ln(g/G)', 'The first gap goes on top, or τ is negative.'], ['t/log(G/g)', 'Use ln, not log.'], ['t*g/G', 'Use ln on the ratio of the gaps.']], hints: ['Start from t = τ × ln(G/g).', 'Divide both sides by ln(G/g).'], work: ['t = τ × ln(G/g)', 'Divide both sides by ln(G/g): τ = t/ln(G/g)'], show: 'τ = t/ln(G/g)' }
    ].map(p => ({ ...HOW[p.m], ...p })), o);
  }
};
K.add(S);
})();
