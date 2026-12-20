S['{{sid}}'] = {
  title: {{stitle}}, unit: '{{id}}',
  /* placeholder generator (mass = mass flow × time); replace with this skill's own problems */
  gen(r) {
    const m = span(r, 20, 1500, 1), t = span(r, 10, 600, 1), M = m * t;
    return { ctx: `Placeholder problem. A duct passes ${sig(m)} kg/s of air for ${sig(t)} s. How many kilograms of air pass?`,
      givens: [['mass flow ṁ', m, 'kg/s'], ['time t', t, 's']],
      steps: [{ label: 'Mass', show: `${sig(m)} kg/s × ${sig(t)} s`, v: M, unit: 'kg' }],
      ask: 'Mass', ans: M, unit: 'kg', tol: rel(M, 0.005),
      traps: [[m / t, 'Multiply, do not divide: kg/s × s = kg.'], [M * 60, 'The time is already in seconds: no factor of 60.']],
      hints: ['Mass = mass flow × time.', 'kg/s × s = kg.'],
      sense: 'Placeholder sense check: answers here run from 100 to 1,000,000 kg.' };
  }
};
