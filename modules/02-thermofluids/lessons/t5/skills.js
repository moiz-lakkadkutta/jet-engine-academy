/* Jet Engine Academy · unit t5 skills (plan v2 §3). SKELETON (tools/new-unit.mjs, 2026-12-29): each generator below is a
   placeholder that passes the checks; replace it with the skill's own problems on many machines (rule 7).
   Loaded after the runtime, kit/lesson/skills-runtime.js, which documents the problem format and the rules.
   Skill ids are frozen once merged: a renamed id needs an entry in the migration map. */
(function () {
'use strict';
const K = window.JetSkillsRT;
const { sig, span, cycle, rel } = K;
const S = {};
/* the types of a skill in turn: gen(r, o) { return pv('key', [() => …, () => …], o)(); } A mission asks for its own three (kit/fun/short.js, order in fun/missions.js), the full practice draws as always */
const pv = (key, a, o) => { const m = window.JetFun && window.JetFun.kind ? window.JetFun.kind(key, a) : -1, i = m >= 0 ? m : o && o.first ? 0 : -1; if (i < 0) return cycle(key, a); if (m >= 0) K.bags[key] = []; K.LASTV = key + ':' + i; K.LASTN = a.length; return a[i]; };

S['t5.mass'] = {
  title: "Balance the kilograms", unit: 't5',
  /* placeholder generator (mass = mass flow × time) with three types, easy to harder; replace with this skill's own problems */
  gen(r, o) {
    const m = span(r, 20, 1500, 1), t = span(r, 10, 600, 1), M = m * t, hints = ['Mass = mass flow × time.', 'kg/s × s = kg.'];
    return pv('t5.mass', [
      () => ({ ctx: `Placeholder problem. A duct passes ${sig(m)} kg/s of air for ${sig(t)} s. How many kilograms of air pass?`,
        givens: [['mass flow ṁ', m, 'kg/s'], ['time t', t, 's']],
        steps: [{ label: 'Mass', show: `${sig(m)} kg/s × ${sig(t)} s`, v: M, unit: 'kg' }],
        ask: 'Mass', ans: M, unit: 'kg', tol: rel(M, 0.005),
        traps: [[m / t, 'Multiply, do not divide: kg/s × s = kg.'], [M * 60, 'The time is already in seconds: no factor of 60.']],
        hints, sense: 'Placeholder sense check: answers here run from 100 to 1,000,000 kg.' }),
      () => ({ ctx: `Placeholder problem. A duct passes ${sig(m)} kg/s of air. In what time do ${sig(M)} kg pass?`,
        givens: [['mass flow ṁ', m, 'kg/s'], ['mass M', M, 'kg']],
        steps: [{ label: 'Time', show: `${sig(M)} kg ÷ ${sig(m)} kg/s`, v: t, unit: 's' }],
        ask: 'Time', ans: t, unit: 's', tol: rel(t, 0.005),
        traps: [[m / M, 'Inverted: divide the mass by the mass flow.'], [t / 60, 'That is in minutes. Give it in seconds.']],
        hints, sense: 'Placeholder sense check: answers here run from 9 to 601 s.' }),
      () => ({ ctx: `Placeholder problem. ${sig(M)} kg of air pass through a duct in ${sig(t)} s. What is the mass flow?`,
        givens: [['mass M', M, 'kg'], ['time t', t, 's']],
        steps: [{ label: 'Mass flow', show: `${sig(M)} kg ÷ ${sig(t)} s`, v: m, unit: 'kg/s' }],
        ask: 'Mass flow', ans: m, unit: 'kg/s', tol: rel(m, 0.005),
        traps: [[t / M, 'Inverted: divide the mass by the time.'], [m * 60, 'That is for one minute. Give it for one second.']],
        hints, sense: 'Placeholder sense check: answers here run from 19 to 1,501 kg/s.' })
    ], o)();
  }
};

S['t5.turn'] = {
  title: "Push from a stream that is turned", unit: 't5',
  /* placeholder generator (mass = mass flow × time) with three types, easy to harder; replace with this skill's own problems */
  gen(r, o) {
    const m = span(r, 20, 1500, 1), t = span(r, 10, 600, 1), M = m * t, hints = ['Mass = mass flow × time.', 'kg/s × s = kg.'];
    return pv('t5.turn', [
      () => ({ ctx: `Placeholder problem. A duct passes ${sig(m)} kg/s of air for ${sig(t)} s. How many kilograms of air pass?`,
        givens: [['mass flow ṁ', m, 'kg/s'], ['time t', t, 's']],
        steps: [{ label: 'Mass', show: `${sig(m)} kg/s × ${sig(t)} s`, v: M, unit: 'kg' }],
        ask: 'Mass', ans: M, unit: 'kg', tol: rel(M, 0.005),
        traps: [[m / t, 'Multiply, do not divide: kg/s × s = kg.'], [M * 60, 'The time is already in seconds: no factor of 60.']],
        hints, sense: 'Placeholder sense check: answers here run from 100 to 1,000,000 kg.' }),
      () => ({ ctx: `Placeholder problem. A duct passes ${sig(m)} kg/s of air. In what time do ${sig(M)} kg pass?`,
        givens: [['mass flow ṁ', m, 'kg/s'], ['mass M', M, 'kg']],
        steps: [{ label: 'Time', show: `${sig(M)} kg ÷ ${sig(m)} kg/s`, v: t, unit: 's' }],
        ask: 'Time', ans: t, unit: 's', tol: rel(t, 0.005),
        traps: [[m / M, 'Inverted: divide the mass by the mass flow.'], [t / 60, 'That is in minutes. Give it in seconds.']],
        hints, sense: 'Placeholder sense check: answers here run from 9 to 601 s.' }),
      () => ({ ctx: `Placeholder problem. ${sig(M)} kg of air pass through a duct in ${sig(t)} s. What is the mass flow?`,
        givens: [['mass M', M, 'kg'], ['time t', t, 's']],
        steps: [{ label: 'Mass flow', show: `${sig(M)} kg ÷ ${sig(t)} s`, v: m, unit: 'kg/s' }],
        ask: 'Mass flow', ans: m, unit: 'kg/s', tol: rel(m, 0.005),
        traps: [[t / M, 'Inverted: divide the mass by the time.'], [m * 60, 'That is for one minute. Give it for one second.']],
        hints, sense: 'Placeholder sense check: answers here run from 19 to 1,501 kg/s.' })
    ], o)();
  }
};

S['t5.bolts'] = {
  title: "Force on a part with pressure at its openings", unit: 't5',
  /* placeholder generator (mass = mass flow × time) with three types, easy to harder; replace with this skill's own problems */
  gen(r, o) {
    const m = span(r, 20, 1500, 1), t = span(r, 10, 600, 1), M = m * t, hints = ['Mass = mass flow × time.', 'kg/s × s = kg.'];
    return pv('t5.bolts', [
      () => ({ ctx: `Placeholder problem. A duct passes ${sig(m)} kg/s of air for ${sig(t)} s. How many kilograms of air pass?`,
        givens: [['mass flow ṁ', m, 'kg/s'], ['time t', t, 's']],
        steps: [{ label: 'Mass', show: `${sig(m)} kg/s × ${sig(t)} s`, v: M, unit: 'kg' }],
        ask: 'Mass', ans: M, unit: 'kg', tol: rel(M, 0.005),
        traps: [[m / t, 'Multiply, do not divide: kg/s × s = kg.'], [M * 60, 'The time is already in seconds: no factor of 60.']],
        hints, sense: 'Placeholder sense check: answers here run from 100 to 1,000,000 kg.' }),
      () => ({ ctx: `Placeholder problem. A duct passes ${sig(m)} kg/s of air. In what time do ${sig(M)} kg pass?`,
        givens: [['mass flow ṁ', m, 'kg/s'], ['mass M', M, 'kg']],
        steps: [{ label: 'Time', show: `${sig(M)} kg ÷ ${sig(m)} kg/s`, v: t, unit: 's' }],
        ask: 'Time', ans: t, unit: 's', tol: rel(t, 0.005),
        traps: [[m / M, 'Inverted: divide the mass by the mass flow.'], [t / 60, 'That is in minutes. Give it in seconds.']],
        hints, sense: 'Placeholder sense check: answers here run from 9 to 601 s.' }),
      () => ({ ctx: `Placeholder problem. ${sig(M)} kg of air pass through a duct in ${sig(t)} s. What is the mass flow?`,
        givens: [['mass M', M, 'kg'], ['time t', t, 's']],
        steps: [{ label: 'Mass flow', show: `${sig(M)} kg ÷ ${sig(t)} s`, v: m, unit: 'kg/s' }],
        ask: 'Mass flow', ans: m, unit: 'kg/s', tol: rel(m, 0.005),
        traps: [[t / M, 'Inverted: divide the mass by the time.'], [m * 60, 'That is for one minute. Give it for one second.']],
        hints, sense: 'Placeholder sense check: answers here run from 19 to 1,501 kg/s.' })
    ], o)();
  }
};

S['t5.energy'] = {
  title: "Balance the energy of several streams", unit: 't5',
  /* placeholder generator (mass = mass flow × time) with three types, easy to harder; replace with this skill's own problems */
  gen(r, o) {
    const m = span(r, 20, 1500, 1), t = span(r, 10, 600, 1), M = m * t, hints = ['Mass = mass flow × time.', 'kg/s × s = kg.'];
    return pv('t5.energy', [
      () => ({ ctx: `Placeholder problem. A duct passes ${sig(m)} kg/s of air for ${sig(t)} s. How many kilograms of air pass?`,
        givens: [['mass flow ṁ', m, 'kg/s'], ['time t', t, 's']],
        steps: [{ label: 'Mass', show: `${sig(m)} kg/s × ${sig(t)} s`, v: M, unit: 'kg' }],
        ask: 'Mass', ans: M, unit: 'kg', tol: rel(M, 0.005),
        traps: [[m / t, 'Multiply, do not divide: kg/s × s = kg.'], [M * 60, 'The time is already in seconds: no factor of 60.']],
        hints, sense: 'Placeholder sense check: answers here run from 100 to 1,000,000 kg.' }),
      () => ({ ctx: `Placeholder problem. A duct passes ${sig(m)} kg/s of air. In what time do ${sig(M)} kg pass?`,
        givens: [['mass flow ṁ', m, 'kg/s'], ['mass M', M, 'kg']],
        steps: [{ label: 'Time', show: `${sig(M)} kg ÷ ${sig(m)} kg/s`, v: t, unit: 's' }],
        ask: 'Time', ans: t, unit: 's', tol: rel(t, 0.005),
        traps: [[m / M, 'Inverted: divide the mass by the mass flow.'], [t / 60, 'That is in minutes. Give it in seconds.']],
        hints, sense: 'Placeholder sense check: answers here run from 9 to 601 s.' }),
      () => ({ ctx: `Placeholder problem. ${sig(M)} kg of air pass through a duct in ${sig(t)} s. What is the mass flow?`,
        givens: [['mass M', M, 'kg'], ['time t', t, 's']],
        steps: [{ label: 'Mass flow', show: `${sig(M)} kg ÷ ${sig(t)} s`, v: m, unit: 'kg/s' }],
        ask: 'Mass flow', ans: m, unit: 'kg/s', tol: rel(m, 0.005),
        traps: [[t / M, 'Inverted: divide the mass by the time.'], [m * 60, 'That is for one minute. Give it for one second.']],
        hints, sense: 'Placeholder sense check: answers here run from 19 to 1,501 kg/s.' })
    ], o)();
  }
};

S['t5.derive'] = {
  title: "Rearrange and derive", unit: 't5', kind: 'formula',
  /* placeholder pool: 8 rearrangements, one method; replace with this skill's own derivations */
  gen(r, o) {
    return pv('t5.derive', [
      { m: 'solve', ctx: 'Placeholder. Power is force times speed: P = FV. Write the speed V using P and F.', ask: 'V =', expr: 'P/F', vars: { P: [1000, 900000], F: [100, 90000] },
        traps: [['F/P', 'Inverted: divide the power by the force.'], ['P*F', 'Divide, do not multiply.']], hints: ['Divide both sides of P = FV by F.'],
        work: ['P = FV', 'Divide both sides by F:', 'V = P/F'], show: 'V = P/F' },
      { m: 'solve', ctx: 'Placeholder. Power is force times speed: P = FV. Write the force F using P and V.', ask: 'F =', expr: 'P/V', vars: { P: [1000, 900000], V: [10, 900] },
        traps: [['V/P', 'Inverted: divide the power by the speed.'], ['P*V', 'Divide, do not multiply.']], hints: ['Divide both sides of P = FV by V.'],
        work: ['P = FV', 'Divide both sides by V:', 'F = P/V'], show: 'F = P/V' },
      { m: 'solve', ctx: 'Placeholder. Volume flow is area times speed: Q = AV. Write the speed V using Q and A.', ask: 'V =', expr: 'Q/A', vars: { Q: [1, 900], A: [0.1, 9] },
        traps: [['A/Q', 'Inverted: divide the volume flow by the area.'], ['Q*A', 'Divide, do not multiply.']], hints: ['Divide both sides of Q = AV by A.'],
        work: ['Q = AV', 'Divide both sides by A:', 'V = Q/A'], show: 'V = Q/A' },
      { m: 'solve', ctx: 'Placeholder. Volume flow is area times speed: Q = AV. Write the area A using Q and V.', ask: 'A =', expr: 'Q/V', vars: { Q: [1, 900], V: [10, 900] },
        traps: [['V/Q', 'Inverted: divide the volume flow by the speed.'], ['Q*V', 'Divide, do not multiply.']], hints: ['Divide both sides of Q = AV by V.'],
        work: ['Q = AV', 'Divide both sides by V:', 'A = Q/V'], show: 'A = Q/V' },
      { m: 'solve', ctx: 'Placeholder. Distance is speed times time: s = vt. Write the time t using s and v.', ask: 't =', expr: 's/v', vars: { s: [100, 90000], v: [10, 900] },
        traps: [['v/s', 'Inverted: divide the distance by the speed.'], ['s*v', 'Divide, do not multiply.']], hints: ['Divide both sides of s = vt by v.'],
        work: ['s = vt', 'Divide both sides by v:', 't = s/v'], show: 't = s/v' },
      { m: 'solve', ctx: 'Placeholder. Distance is speed times time: s = vt. Write the speed v using s and t.', ask: 'v =', expr: 's/t', vars: { s: [100, 90000], t: [1, 900] },
        traps: [['t/s', 'Inverted: divide the distance by the time.'], ['s*t', 'Divide, do not multiply.']], hints: ['Divide both sides of s = vt by t.'],
        work: ['s = vt', 'Divide both sides by t:', 'v = s/t'], show: 'v = s/t' },
      { m: 'solve', ctx: 'Placeholder. Speed after a steady push: v = u + at. Write the push a using v, u and t.', ask: 'a =', expr: '(v - u)/t', vars: { v: [100, 900], u: [0, 90], t: [1, 90] },
        traps: [['v - u/t', 'Brackets: the whole change v − u is divided by t.'], ['(u - v)/t', 'Order: the change is v − u.']], hints: ['Subtract u from both sides, then divide by t.'],
        work: ['v = u + at', 'Subtract u from both sides: v − u = at', 'Divide both sides by t: a = (v − u)/t'], show: 'a = (v − u)/t' },
      { m: 'solve', ctx: 'Placeholder. Speed after a steady push: v = u + at. Write the time t using v, u and a.', ask: 't =', expr: '(v - u)/a', vars: { v: [100, 900], u: [0, 90], a: [1, 90] },
        traps: [['v - u/a', 'Brackets: the whole change v − u is divided by a.'], ['(u - v)/a', 'Order: the change is v − u.']], hints: ['Subtract u from both sides, then divide by a.'],
        work: ['v = u + at', 'Subtract u from both sides: v − u = at', 'Divide both sides by a: t = (v − u)/a'], show: 't = (v − u)/a' }
    ], o);
  }
};


K.add(S);
})();
