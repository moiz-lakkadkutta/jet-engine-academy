S['{{sid}}'] = {
  title: {{stitle}}, unit: '{{id}}',
  /* placeholder generator (mass = mass flow × time) with three types, easy to harder; replace with this skill's own problems */
  gen(r, o) {
    const m = span(r, 20, 1500, 1), t = span(r, 10, 600, 1), M = m * t, hints = ['Mass = mass flow × time.', 'kg/s × s = kg.'];
    return pv('{{sid}}', [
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
