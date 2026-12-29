/* Jet Engine Academy · unit b1 skills (plan v2 §3): count a fuel's molecules, weigh them, turn oxygen into air, compare a fire with its recipe,
   and write all of it for any fuel. Loaded after the runtime (kit/lesson/skills-runtime.js, which documents the problem format and the rules).
   Skill ids are frozen once merged.
   Every fuel is one (average) molecule CxHy that burns completely: CxHy + (x + y/4) O2 → x CO2 + (y/2) H2O. Weights C 12, H 1, O 16; air is
   23.3 % oxygen by mass. The printed values are rounded once, and the answer is worked out from the printed values. */
(function () {
'use strict';
const K = window.JetSkillsRT;
const { sig, cycle, span, rel, pick } = K;
const S = {};
/* a running mission (kit/fun/short.js) says which type comes next: three types, easy to harder; -1 when none runs. The review page has no missions */
const asked = (key, a) => window.JetFun && window.JetFun.kind ? window.JetFun.kind(key, a) : -1;
let PIN = null;   // a redraw keeps its variant: only the numbers change
const pv = (key, a, o) => { if (PIN !== null) { K.LASTV = key + ':' + PIN; K.LASTN = a.length; return a[PIN]; } const m = asked(key, a); if (m >= 0) { K.bags[key] = []; K.LASTV = key + ':' + m; K.LASTN = a.length; return a[m]; }
  if (o && o.first) { K.LASTV = key + ':0'; K.LASTN = a.length; return a[0]; } return cycle(key, a); };
const p3 = v => +v.toPrecision(3), p4 = v => +v.toPrecision(4), s3 = v => v === 0 ? 0 : 0.5 * 10 ** (Math.floor(Math.log10(Math.abs(v))) - 2);
const WC = 44, WH = 18, WO = 32, OX = 0.233;   // CO2, H2O and O2 from C 12, H 1, O 16; oxygen's share of the air's mass
const W3 = [['carbon atom', 12, ''], ['hydrogen atom', 1, ''], ['oxygen atom', 16, '']], SHARE = ['oxygen in air, by mass', 23.3, '%'];

const LOW = '₀₁₂₃₄₅₆₇₈₉', sub = n => n === 1 ? '' : String(n).split('').map(c => LOW[c]).join(''), fx = (x, y) => (x ? 'C' + sub(x) : '') + 'H' + sub(y);
/* the fuels. mol: the molecules a draw may take; a real kerosene or petrol is a mix, so it is given as its average molecule, and batches differ */
const FU = {
  kero: { n: 'kerosene', avg: true, mol: [[12, 23], [11, 21], [11, 22], [12, 24], [13, 25], [10, 20]] },
  petrol: { n: 'petrol', avg: true, mol: [[8, 18], [8, 16], [7, 14], [8, 15], [7, 13]] },
  gas: { n: 'methane', mol: [[1, 4]] },
  camp: { n: 'camping gas', mol: [[3, 8], [4, 10]], kind: { 3: 'propane', 4: 'butane' } },
  wax: { n: 'candle wax', avg: true, mol: [[25, 52], [24, 50], [27, 56]] },
  weld: { n: 'acetylene', mol: [[2, 2]] },
  h2: { n: 'hydrogen', mol: [[0, 2]] }
};
const fuel = (r, k, o) => { const d = FU[k], [x, y] = o && o.first ? d.mol[0] : pick(r, d.mol), m = 12 * x + y, n = x + y / 4;
  return { ...d, x, y, m, nO: n, f: fx(x, y), name: d.avg ? `${d.n}${k === 'kero' && y !== 23 ? ' from another delivery' : ''}, on average ${fx(x, y)}` : `${d.n}, ${d.kind ? `here ${d.kind[x]}, ` : ''}${fx(x, y)}`, ox: n * WO / m, co2: x * WC / m, h2o: y / 2 * WH / m, air: n * WO / m / OX }; };
const wt = e => `${e.x ? `${e.x === 1 ? '' : e.x + ' × '}12 + ` : ''}${e.y} × 1`;

/* ---------- b1.count: molecules in, molecules out ---------- */
S['b1.count'] = {
  title: 'Count what a fuel needs and makes', unit: 'b1',
  gen(r, o) {
    const [m, k] = pv('b1.count', ['oxygen:gas', 'water:camp', 'back:petrol', 'left:camp', 'oxygen:kero', 'water:h2', 'left:gas', 'oxygen:petrol', 'back:wax', 'water:kero', 'oxygen:h2', 'left:kero'], o).split(':');
    /* only so many fuel molecules that every count comes out whole: no half O₂ */
    const e = fuel(r, k, o), lot = e.y % 4 ? e.y % 2 ? 4 : 2 : 1, N = m === 'oxygen' && o && o.first ? Math.max(2, lot) : lot * span(r, Math.ceil(3 / lot), Math.floor((k === 'kero' && m === 'left' ? 196 : 360) / lot), 1), one = e.nO, all = N * one;
    const ctx = `${sig(N)} molecules of ${e.name}, burn completely.`;
    if (m === 'water') { const ans = N * e.y / 2;
      return { m, ctx: `${ctx} How many molecules of water, H₂O, come out?`, givens: [['fuel molecules', N, ''], ['H atoms in each', e.y, '']],
        steps: [{ label: 'Water from one fuel molecule', show: `${e.y} H atoms ÷ 2`, v: e.y / 2, unit: '', traps: [[e.y, 'Each H₂O takes two H atoms: divide by 2.']] }, { label: 'Water from all of them', show: `${sig(N)} × ${sig(e.y / 2)}`, v: ans, unit: 'molecules' }],
        ask: 'Water molecules', ans, unit: 'molecules', tol: s3(ans), traps: [[N * e.y, 'Those are all the H atoms. Two of them go into each H₂O: divide by 2.'], [e.y / 2, `That is for one fuel molecule. There are ${sig(N)}.`], [N * e.y / 4, 'That is the oxygen for the hydrogen. Water: one for every two H atoms.'], ...(e.x ? [[N * e.x, 'That counts the carbon, so it is the CO₂. Water comes from the hydrogen.']] : [])],
        hints: ['Look at the hydrogen only: H₂O holds two H atoms.', 'One fuel molecule first, then all of them.'], sense: `Every H atom is in the water now: ${sig(ans)} × 2 = ${sig(N * e.y)}.` }; }
    if (m === 'back') { const a = N * e.x, b = N * e.y / 2, ans = a + b / 2;
      return { m, ctx: `A fuel burns completely, and nothing is left over. ${sig(a)} molecules of CO₂ and ${sig(b)} molecules of H₂O come out. How many oxygen molecules, O₂, went in?`, givens: [['CO₂ molecules out', a, ''], ['H₂O molecules out', b, '']],
        steps: [{ label: 'Oxygen atoms that came out', show: `2 × ${sig(a)} + ${sig(b)}`, v: 2 * a + b, unit: '', traps: [[a + b, 'CO₂ holds two oxygen atoms, not one.'], [2 * (a + b), 'H₂O holds only one oxygen atom.']] }, { label: 'Oxygen molecules', show: `${sig(2 * a + b)} ÷ 2`, v: ans, unit: 'molecules' }],
        ask: 'O₂ molecules', ans, unit: 'molecules', tol: s3(ans), traps: [[2 * a + b, 'Those are oxygen atoms. An O₂ molecule holds two: divide by 2.'], [a + b, 'H₂O holds only one oxygen atom, so it needs half an O₂.'], [a, 'That is the oxygen in the CO₂. The water needs some too.'], [2 * a + 2 * b, 'Count the atoms: two in each CO₂, one in each H₂O. Then divide by 2.'], [(a + b) / 2, 'CO₂ holds two oxygen atoms, not one.']],
        hints: ['No atom is lost: count the oxygen atoms in what came out.', 'Two in each CO₂, one in each H₂O. An O₂ molecule holds two.'], sense: 'You did not need to know the fuel: what comes out tells you what went in.' }; }
    if (m === 'left') { const more = Math.max(1, Math.round(all * span(r, 0.2, 1.6, 0.1))), G = Math.ceil(all) + more, ans = G - all;
      return { m, ctx: `${sig(N)} molecules of ${e.name}, burn completely among ${sig(G)} molecules of oxygen, O₂. How many O₂ molecules are left over?`, givens: [['fuel molecules', N, ''], ['O₂ molecules at the start', G, '']],
        steps: [{ label: 'O₂ for one fuel molecule', show: `${e.x} + ${e.y} ÷ 4`, v: one, unit: '', traps: [[e.x + e.y / 2, 'Each H₂O needs one oxygen atom: half an O₂. So divide H by 4.'], [2 * one, 'Those are atoms. An O₂ molecule holds two.']] }, { label: 'O₂ used', show: `${sig(N)} × ${sig(one)}`, v: all, unit: 'molecules' }, { label: 'O₂ left', show: `${sig(G)} − ${sig(all)}`, v: ans, unit: 'molecules' }],
        ask: 'O₂ molecules left', ans, unit: 'molecules', tol: s3(ans), traps: [[all, 'That is the oxygen used. How much is left?'], [G - N, 'One fuel molecule needs more than one O₂: count its atoms.'], [G - one, `That is for one fuel molecule. There are ${sig(N)}.`], [G - N * (e.x + e.y / 2), 'Each H₂O needs half an O₂: divide H by 4.']],
        hints: ['First count the O₂ that one fuel molecule needs: C + H ÷ 4.', 'Then all the fuel molecules. Then take that away from the start.'], sense: `${sig(100 * ans / G, 2)} % of the oxygen goes out again, unused: this fire has oxygen to spare.` }; }
    return { m, ctx: `${ctx} How many molecules of oxygen, O₂, do they need?`, givens: [['fuel molecules', N, ''], ['C atoms in each', e.x, ''], ['H atoms in each', e.y, '']],
      steps: [...(o && o.first ? [{ label: 'O₂ for the carbon of one molecule', show: `${e.x} C, one O₂ each`, v: e.x, unit: '' }, { label: 'O₂ for its hydrogen', show: `${e.y} H ÷ 4`, v: e.y / 4, unit: '', traps: [[e.y / 2, 'Each H₂O needs one oxygen atom: half an O₂. So divide H by 4.']] }] : [{ label: 'O₂ for one fuel molecule', show: `${e.x} + ${e.y} ÷ 4`, v: one, unit: '', traps: [[e.x + e.y / 2, 'Each H₂O needs one oxygen atom: half an O₂. So divide H by 4.'], [2 * one, 'Those are atoms. An O₂ molecule holds two.']] }]), { label: 'O₂ for all of them', show: `${sig(N)} × ${sig(one)}`, v: all, unit: 'molecules' }],
      ask: 'O₂ molecules', ans: all, unit: 'molecules', tol: s3(all), traps: [[2 * all, 'Those are oxygen atoms. An O₂ molecule holds two: divide by 2.'], [N * (e.x + e.y / 2), 'Each H₂O needs one oxygen atom: half an O₂. So divide H by 4.'], [one, `That is for one fuel molecule. There are ${sig(N)}.`], [N * (e.x + e.y), 'Two H atoms share one oxygen atom, and an O₂ holds two: divide H by 4.'], ...(e.x ? [[N * e.x, 'That is enough for the carbon. The hydrogen needs oxygen too.']] : [])],
      hints: ['Each C takes one O₂. Every four H take one O₂.', 'One fuel molecule first, then all of them.'], sense: e.x ? `Of that, ${sig(N * e.x)} go into CO₂ and ${sig(N * e.y / 4)} into water.` : 'Hydrogen holds no carbon, so only water comes out.' };
  }
};

/* ---------- b1.weigh: kilograms in, kilograms out ---------- */
const USE = {
  jet: { k: 'kero', a: 'An airliner', F: [900, 5500, 10], when: 'on a short flight' }, car: { k: 'petrol', a: 'A car', F: [20, 48, 0.1], when: 'on one tank' }, cook: { k: 'gas', a: 'A gas cooker', F: [2, 14, 0.02], when: 'in a month' },
  stove: { k: 'camp', a: 'A camping stove', F: [0.2, 1.8, 0.005], when: 'on a trip' }, heli: { k: 'kero', a: 'A helicopter', F: [150, 600, 1], when: 'on a rescue flight' }, rocket: { k: 'h2', a: 'A rocket stage', F: [1500, 9000, 10], when: 'on its way up' }, candle: { k: 'wax', a: 'A large candle', F: [0.2, 1.2, 0.002], when: 'until it is gone' }
};
S['b1.weigh'] = {
  title: 'Weigh what goes in and comes out', unit: 'b1',
  gen(r, o) {
    const [m, k] = pv('b1.weigh', ['co2:jet', 'sum:car', 'back:heli', 'oxygen:cook', 'water:rocket', 'co2:car', 'sum:jet', 'oxygen:stove', 'back:stove', 'co2:candle', 'oxygen:rocket', 'water:cook'], o).split(':');
    const u = USE[k], e = fuel(r, u.k, o), F = +span(r, ...u.F).toFixed(3), head = `${u.a} burns ${sig(F)} kg of fuel ${u.when}. The fuel is ${e.name}.`;
    const mass = { label: 'Weight of one fuel molecule', show: wt(e), v: e.m, unit: '', traps: e.x ? [[e.x + e.y, 'That counts the atoms. A carbon atom weighs 12, not 1.']] : [] };
    if (m === 'sum') { const c = p4(F * e.co2), w = p4(F * e.h2o), ans = c + w - F;
      return { m, ctx: `${u.a} burns ${sig(F)} kg of ${e.n} ${u.when}. The fuel burns completely, and ${sig(c)} kg of CO₂ and ${sig(w)} kg of water come out. How many kilograms of oxygen did the fire take from the air?`, givens: [['fuel', F, 'kg'], ['CO₂ out', c, 'kg'], ['water out', w, 'kg']],
        steps: [{ label: 'All that came out', show: `${sig(c)} + ${sig(w)} kg`, v: c + w, unit: 'kg' }, { label: 'Oxygen = out − fuel', show: `${sig(c + w)} − ${sig(F)} kg`, v: ans, unit: 'kg', via: q => [q(c + w) - F] }],
        ask: 'Oxygen', ans, unit: 'kg', tol: rel(ans, 0.006), via: q => [q(c + w) - F], traps: [[c + w, 'That is all that came out. The fuel is in it too: take it away.'], [c - F, 'The water holds oxygen too: add it first.'], [c + w + F, 'Take the fuel away: it went in, beside the oxygen.'], [F, 'More oxygen than fuel goes in. Weigh what came out.']],
        hints: ['Nothing is lost: what goes in weighs as much as what comes out.', 'Fuel + oxygen = CO₂ + water.'], sense: `So ${sig(ans / F, 3)} kg of oxygen joined each kilogram of fuel. That is why the exhaust weighs more than the fuel.` }; }
    if (m === 'back') { const c = p3(F * e.co2), ans = c / e.co2;
      return { m, ctx: `${u.a} makes ${sig(c)} kg of CO₂ ${u.when}. The fuel is ${e.name}. It burns completely. How many kilograms of fuel is that?`, givens: [['CO₂', c, 'kg'], ...W3],
        steps: [mass, { label: 'CO₂ for each kg of fuel', show: `${e.x} × 44 ÷ ${sig(e.m)}`, v: e.co2, unit: 'kg', traps: [[12 * e.x / e.m, 'That is the carbon alone. A CO₂ weighs 12 + 2 × 16 = 44.']] }, { label: 'Fuel', show: `${sig(c)} ÷ ${sig(e.co2)}`, v: ans, unit: 'kg', via: q => [c / q(e.co2)] }],
        ask: 'Fuel', ans, unit: 'kg', tol: rel(ans, 0.006), via: q => [c / q(e.co2)], traps: [[c * e.co2, 'The fuel weighs less than its CO₂: divide.'], [c, 'The CO₂ weighs more than the fuel: oxygen joined the carbon.'], [c * 12 / 44, 'That is the carbon in the CO₂. The fuel holds hydrogen as well.'], [c * e.m / (12 * e.x), 'That is the carbon alone. A CO₂ weighs 12 + 2 × 16 = 44.']],
        hints: ['First find the CO₂ that one kilogram of this fuel makes.', 'Then ask how many times that goes into the CO₂ you have.'], sense: `The CO₂ weighs ${sig(e.co2, 3)} times as much as the fuel.` }; }
    const T = { co2: { q: 'How many kilograms of CO₂ come out?', ask: 'CO₂', n: e.x, w: WC, wf: '12 + 2 × 16', what: 'CO₂', per: e.co2, alone: 12 * e.x / e.m, aloneMsg: 'That is the carbon alone. Each carbon takes two oxygen atoms with it: 12 + 2 × 16 = 44.', bad: 28, badMsg: 'CO₂ holds two oxygen atoms: 12 + 2 × 16 = 44.' },
      water: { q: 'How many kilograms of water come out?', ask: 'Water', n: e.y / 2, w: WH, wf: '2 × 1 + 16', what: 'H₂O', per: e.h2o, alone: e.y / e.m, aloneMsg: 'That is the hydrogen alone. Every two H take one oxygen atom: 2 + 16 = 18.', bad: 17, badMsg: 'H₂O holds two H atoms: 2 × 1 + 16 = 18.' },
      oxygen: { q: 'How many kilograms of oxygen does it need?', ask: 'Oxygen', n: e.nO, w: WO, wf: '2 × 16', what: 'O₂', per: e.ox, alone: e.nO * 16 / e.m, aloneMsg: 'An O₂ molecule holds two atoms: it weighs 2 × 16 = 32.', bad: 8, badMsg: 'An oxygen atom weighs 16, and O₂ holds two: 32.' } }[m], ans = F * T.per;
    return { m, ctx: `${head} It burns completely. ${T.q}`, givens: [['fuel', F, 'kg'], ...W3],
      steps: [mass, { label: `Number of ${T.what} molecules ${m === 'oxygen' ? 'for' : 'from'} one fuel molecule`, show: m === 'co2' ? `one for each C` : m === 'water' ? `${e.y} H ÷ 2` : `${e.x} + ${e.y} ÷ 4`, v: T.n, unit: '', traps: [[T.n * T.w, `That is what they weigh together. Here only count the molecules: how many ${T.what}? The weight comes in the next step.`], [T.w, `That is the weight of one ${T.what}. Here count them.`], ...(m === 'oxygen' ? [[e.x + e.y / 2, 'Each H₂O needs half an O₂: divide H by 4.']] : m === 'water' ? [[e.y, 'Each H₂O takes two H atoms: divide by 2.']] : [])] },
        { label: `${T.ask} for each kg of fuel`, show: `${sig(T.n)} × ${T.w} ÷ ${sig(e.m)}`, v: T.per, unit: 'kg', traps: [[T.alone, T.aloneMsg], [1 / T.per, 'Inverted: the fuel goes below the line.'], [T.n / e.m, `That counts molecules. Each ${T.what} weighs ${T.w}: multiply by ${T.w}.`]] }, { label: T.ask, show: `${sig(F)} kg × ${sig(T.per)}`, v: ans, unit: 'kg', via: q => [F * q(T.per)] }],
      ask: T.ask, ans, unit: 'kg', tol: rel(ans, 0.006), via: q => [F * q(T.per)],
      traps: [[T.per, `That is for one kilogram of fuel. Multiply by ${sig(F)}.`], [F * T.alone, T.aloneMsg], [F * T.n, 'That compares molecules. They do not weigh the same: use their weights.'], ...(T.n === 1 ? [] : [[F * T.w / e.m, `One fuel molecule makes or needs ${sig(T.n)} of them, not one.`]]), [F, 'Fuel and exhaust do not weigh the same: oxygen joins in.'], [F * T.n * T.bad / e.m, T.badMsg], [F / T.per, 'Multiply: each kilogram of fuel has this much.']],
      hints: [`Weigh one fuel molecule. Then weigh all the ${T.what} that belongs to it: ${T.what} weighs ${T.wf} = ${T.w}.`, 'Divide the second by the first: that is for one kilogram of fuel. Then take all the fuel.'],
      sense: `That is ${sig(T.per, 3)} kg for each kilogram of fuel.${m === 'water' ? ' You do not see it: it leaves as a hot gas.' : m === 'co2' ? ' It weighs more than the fuel, because oxygen has joined the carbon.' : ''}` };
  }
};

/* ---------- b1.air: the air a fuel needs ---------- */
const FLOW = {
  air: { k: 'kero', a: 'An airliner’s engine at cruise', F: [0.4, 1.1, 0.005] }, biz: { k: 'kero', a: 'A business jet’s engine at take-off', F: [0.35, 0.7, 0.001] }, plant: { k: 'gas', a: 'A power station’s gas turbine', F: [5, 25, 0.05] }, ship: { k: 'kero', a: 'A ship’s gas turbine', F: [1.2, 2.6, 0.001] },
  heat: { k: 'gas', a: 'A factory’s furnace', F: [0.2, 1.4, 0.001] }, h2: { k: 'h2', a: 'A test burner', F: [0.02, 0.3, 0.001] }
};
S['b1.air'] = {
  title: 'Air for each kilogram of fuel', unit: 'b1',
  gen(r, o) {
    const [m, k] = pv('b1.air', ['per:kero', 'flow:plant', 'most:biz', 'fit:petrol', 'flow:air', 'per:camp', 'most:heat', 'per:petrol', 'flow:h2', 'fit:kero', 'most:ship', 'per:wax'], o).split(':');
    const PCT = 'A percent is a hundredth: 23.3 % is 0.233.', share = 'Air is 23.3 % oxygen by mass.', toAir = [[1, 'That is the oxygen. Less than a quarter of the air is oxygen, so it takes much more air.'], [OX * OX, 'Divide by 0.233: the fire needs more air than oxygen.'], [OX / 0.21, '21 % counts molecules. By mass, air is 23.3 % oxygen.'], [OX / 0.767, '76.7 % is the nitrogen. Oxygen is 23.3 %.'], [0.01, PCT]];
    if (m === 'per' || m === 'fit') { const e = fuel(r, k, o), fit = m === 'fit', Q = +span(r, ...(fit ? [40, 600, 1] : k === 'wax' ? [0.2, 1.6, 0.01] : [2, 40, 0.1])).toFixed(2), ans = fit ? Q / e.air : Q * e.air;
      const via = q => fit ? [Q / q(q(e.ox) / OX), Q * q(1 / q(q(e.ox) / OX)), q(Q * OX) / q(e.ox)] : [Q * q(q(e.ox) / OX), q(Q * q(e.ox)) / OX];
      return { m, ctx: `A burner runs on ${e.name}. ${share} ${fit ? `${sig(Q)} kg of air go in. How many kilograms of fuel burn completely with it, so that no fuel and no oxygen is left over?` : `How many kilograms of air do ${sig(Q)} kg of this fuel need, to burn completely?`}`, givens: [[fit ? 'air' : 'fuel', Q, 'kg'], ...W3, SHARE],
        steps: [{ label: 'Weight of one fuel molecule', show: wt(e), v: e.m, unit: '' }, { label: 'Oxygen for each kg of fuel', show: `(${e.x} + ${e.y} ÷ 4) × 32 ÷ ${sig(e.m)}`, v: e.ox, unit: 'kg', traps: [[e.ox / 2, 'An O₂ molecule weighs 2 × 16 = 32.'], [(e.x + e.y / 2) * WO / e.m, 'Each H₂O needs half an O₂: divide H by 4.'], [e.nO / e.m, 'That counts O₂ molecules. Each weighs 32: multiply by 32.'], [1 / e.ox, 'Inverted: the fuel goes below the line.']] }, { label: 'Air for each kg of fuel', show: `${sig(e.ox)} ÷ 0.233`, v: e.air, unit: 'kg', via: q => [q(e.ox) / OX], traps: toAir.slice(1).map(([c, t]) => [e.air * c, t]) }, { label: fit ? 'Fuel = air ÷ that' : 'Air', show: fit ? `${sig(Q)} ÷ ${sig(e.air)}` : `${sig(Q)} × ${sig(e.air)}`, v: ans, unit: 'kg', via }],
        ask: fit ? 'Fuel' : 'Air', ans, unit: 'kg', tol: rel(ans, 0.006), via,
        traps: fit ? [[Q * e.air, 'Fuel needs many times its own weight of air: divide.'], [Q / e.ox, 'That treats all the air as oxygen. Only 23.3 % of it is.'], [Q * 0.21 / e.ox, toAir[2][1]], [Q * OX, 'That is the oxygen in the air. How much fuel does it burn?'], [Q * 2 / e.air, 'An O₂ molecule weighs 2 × 16 = 32.'], [Q * 100 / e.air, PCT]] : [[Q * e.ox, toAir[0][1]], ...toAir.slice(1).map(([c, t]) => [ans * c, t]), [e.air, `That is for one kilogram of fuel. There are ${sig(Q)}.`], [Q * (e.x + e.y / 2) * WO / e.m / OX, 'Each H₂O needs half an O₂: divide H by 4.'], [ans / 2, 'An O₂ molecule weighs 2 × 16 = 32.']],
        hints: ['First the oxygen for one kilogram of fuel, from the weights.', fit ? 'Then the air that holds it: divide by 0.233. How many times does that go into the air you have?' : 'Then the air that holds it: divide by 0.233. Then take all the fuel.'],
        sense: `Each kilogram of this fuel needs ${sig(e.air, 3)} kg of air. Most fuels made of carbon and hydrogen need between about 13 and 17.2 kg. Methane has the most hydrogen, and needs the most.${fit ? ` Here the fuel–air ratio is ${sig(1 / e.air, 3)}.` : ''}` }; }
    const u = FLOW[k], e = fuel(r, u.k, o), ox = p3(e.ox), F = +span(r, ...u.F).toFixed(3), need = `One kilogram of ${e.n} needs ${sig(ox)} kg of oxygen.`;
    if (m === 'most') { const A = p3(F * ox / OX), ans = A * OX / ox, via = q => [q(A * OX) / ox, A / q(ox / OX)];
      return { m, ctx: `${u.a} runs on ${e.n}, and ${sig(A)} kg/s of air go into its flame. ${need} ${share} What is the most fuel that can burn completely, in kg/s?`, givens: [['air', A, 'kg/s'], ['oxygen for 1 kg of fuel', ox, 'kg'], SHARE],
        steps: [{ label: 'Oxygen in the air', show: `${sig(A)} kg/s × 0.233`, v: A * OX, unit: 'kg/s', traps: [[A * 0.21, toAir[2][1]], [A / OX, 'Oxygen is only a part of the air: multiply by 0.233.'], [A * 23.3, PCT]] }, { label: 'Fuel it can burn', show: `${sig(A * OX)} ÷ ${sig(ox)}`, v: ans, unit: 'kg/s', via }],
        ask: 'Fuel', ans, unit: 'kg/s', tol: rel(ans, 0.006), via, traps: [[A / ox, 'That treats all the air as oxygen. Only 23.3 % of it is.'], [A * OX, 'That is the oxygen. How much fuel does it burn?'], [A * OX * ox, 'Divide: each kilogram of fuel uses up this much oxygen.'], [A * 0.21 / ox, toAir[2][1]], [A * ox / OX, 'Inverted: fuel needs far more than its own weight of air.'], [A / OX / ox, 'Oxygen is only a part of the air: multiply by 0.233.'], [ans * 100, PCT]],
        hints: ['How much oxygen is in this air?', 'Then share it out: so many kilograms of oxygen for each kilogram of fuel.'], sense: `${sig(A / ans, 3)} kg of air for each kilogram of fuel. Real flames in gas turbines get more air than this.` }; }
    const ans = F * ox / OX, via = q => [q(F * ox) / OX, F * q(ox / OX)];
    return { m: 'flow', ctx: `${u.a} burns ${sig(F)} kg of ${e.n} every second. ${need} ${share} How much air does the fire need, in kg/s?`, givens: [['fuel flow', F, 'kg/s'], ['oxygen for 1 kg of fuel', ox, 'kg'], SHARE],
      steps: [{ label: 'Oxygen each second', show: `${sig(F)} × ${sig(ox)}`, v: F * ox, unit: 'kg/s', traps: [[F / ox, 'Multiply: each kilogram of fuel needs this much oxygen.']] }, { label: 'Air that holds it', show: `${sig(F * ox)} ÷ 0.233`, v: ans, unit: 'kg/s', via }],
      ask: 'Air', ans, unit: 'kg/s', tol: rel(ans, 0.006), via, traps: [...toAir.map(([c, t], i) => [i ? ans * c : F * ox, t]), [ox / OX, `That is for one kilogram of fuel. It burns ${sig(F)} every second.`], [F / OX, 'That is the air for as much oxygen as fuel. Each kilogram of fuel needs more oxygen than that.']],
      hints: ['First the oxygen for all the fuel of one second.', 'Then the air that holds it: divide by 0.233.'], sense: `${sig(ans / F, 3)} kg of air for each kilogram of fuel.` };
  }
};

/* ---------- b1.phi: lean or rich, and what is left ---------- */
const BURN = {
  biz: { a: 'A business jet’s engine at take-off', f: 'kerosene', L: 14.6, F: [0.35, 0.7, 0.01], p: [0.34, 0.47] }, air: { a: 'An airliner’s engine at cruise', f: 'kerosene', L: 14.6, F: [0.4, 1.1, 0.01], p: [0.28, 0.4] }, plant: { a: 'A power station’s gas turbine', f: 'methane', L: 17.2, F: [8, 18, 0.1], p: [0.4, 0.56] },
  old: { a: 'The front part of a 1960s combustor', f: 'kerosene', L: 14.6, F: [0.09, 0.16, 0.001], p: [1.3, 1.9] }, car: { a: 'A car’s engine, just after a cold start,', f: 'petrol', L: 14.7, F: [0.8, 2.4, 0.1], p: [1.08, 1.35], g: true }, idle: { a: 'An airliner’s engine at idle on the ground', f: 'kerosene', L: 14.6, F: [0.09, 0.14, 0.001], p: [0.18, 0.28] }
};
const RICH = { q: 'What leaves this flame?', choices: ['Oxygen that found no fuel', 'Fuel that is only partly burned', 'Neither: everything is used'], hint: 'Below 1 there is air to spare. Above 1 there is too much fuel.' };
S['b1.phi'] = {
  title: 'Lean or rich, and what is left', unit: 'b1',
  gen(r, o) {
    const [m, k] = pv('b1.phi', ['phi:biz', 'left:plant', 'core:air', 'phi:old', 'air:plant', 'left:idle', 'phi:car', 'core:biz', 'air:old', 'left:air', 'phi:plant', 'air:idle'], o).split(':');
    const d = BURN[k], F = +span(r, ...d.F).toFixed(3), P0 = span(r, ...d.p, 0.01), A = p3(F * d.L / P0), U = d.g ? 'g/s' : 'kg/s', L = d.L, need = F * L, phi = need / A, rec = ['air for 1 kg of fuel', L, 'kg'];
    const head = `${d.a} burns ${sig(F)} ${U} of ${d.f}`, says = `The recipe asks for ${sig(L)} kg of air for each kilogram.`, PHI = 'φ = air needed ÷ air there is', both = o && o.first ? ' You know φ as the fuel you have ÷ the fuel the air can burn. The air gives the same number: the air the fuel needs ÷ the air there is.' : '';
    const s1 = { label: 'Air the recipe asks for', show: `${sig(F)} × ${sig(L)}`, v: need, unit: U, traps: [[F / L, 'Multiply: each kilogram of fuel needs this much air.']] }, inv = 'Inverted: put the air the fuel needs on top. Then a lean flame comes out below 1.';
    if (m === 'left') { const ans = 100 * (1 - phi), via = q => [100 - 100 * q(q(need) / A), 100 * q(A - q(need)) / A, 100 - 100 * q(F / q(A / L))];
      return { m, ctx: `${head}, and ${sig(A)} ${U} of air go into the flame. ${says}${both} What share of the oxygen is left over, in percent?`, givens: [['fuel', F, U], ['air', A, U], rec],
        steps: [s1, { label: PHI, show: `${sig(need)} ÷ ${sig(A)}`, v: phi, unit: '(ratio)', traps: [[1 / phi, inv]] }, { label: 'Oxygen left', show: `100 % − ${sig(100 * phi)} %`, v: ans, unit: '%', via }],
        ask: 'Oxygen left', ans, unit: '%', tol: rel(ans, 0.006), via, traps: [[100 * phi, 'That is the share that is used. What is left?'], [1 - phi, 'That is the fraction. For percent, × 100.'], [ans * OX, 'The question asks what share of the oxygen is left, not how much oxygen the air holds.'], [100 * (1 - F / A), 'Compare the air with the air the recipe asks for, not with the fuel.']],
        hints: ['Find φ first: the air the fuel needs ÷ the air it has.', 'φ is the share of the oxygen that is used. The rest is left.'], sense: 'All that spare air is not waste: it keeps the gas cool enough for the turbine.' }; }
    if (m === 'air') { const p = +P0.toFixed(2), ans = need / p, via = q => [q(need) / p, q(F / p) * L];
      return { m, ctx: `${head}. ${says} The engineer wants φ = ${sig(p)}. How much air must go into the flame, in ${U}?`, givens: [['fuel', F, U], ['φ', p, ''], rec], steps: [s1, { label: 'Air for this φ', show: `${sig(need)} ÷ ${sig(p)}`, v: ans, unit: U, via }],
        ask: 'Air', ans, unit: U, tol: rel(ans, 0.006), via, traps: [[need, 'That is the air for φ = 1, with nothing left over.'], [need * p, p < 1 ? 'A lean flame gets more air than it needs: divide by φ.' : 'A rich flame gets less air than it needs: divide by φ.'], [F / p, 'That leaves out the recipe: each kilogram of fuel needs many kilograms of air.'], [need * (1 - p), 'φ compares the air needed with the air there is: divide by φ.']],
        hints: ['First the air for φ = 1: the recipe.', p < 1 ? 'Below 1 there is more air than that.' : 'Above 1 there is less air than that.'], sense: p < 1 ? `Lean: ${sig(ans / need, 3)} times the air that the fuel needs.` : `Rich: only ${sig(100 / p, 2)} % of the air that the fuel needs.` }; }
    if (m === 'core') { const c = span(r, 14, 24, 1), core = p3(A / (1 - c / 100)), a = core * (1 - c / 100), ans = need / a, via = q => [q(need) / q(a), F / q(q(a) / L)];
      return { m, ctx: `${head}. ${sig(core)} kg/s of air go through its core, but ${sig(c)} % of that is cooling air and goes round the combustor. ${says} What is φ in the combustor?`, givens: [['fuel', F, U], ['air through the core', core, U], ['cooling air', c, '%'], rec],
        steps: [{ label: 'Air into the combustor', show: `${sig(core)} × (1 − ${sig(c / 100)})`, v: a, unit: U, traps: [[core * c / 100, 'That is the cooling air. The rest goes into the combustor.']] }, s1, { label: 'φ', show: `${sig(need)} ÷ ${sig(a)}`, v: ans, unit: '(ratio)', via, traps: [[1 / ans, inv]] }],
        ask: 'φ', ans, unit: '(ratio)', tol: rel(ans, 0.006), via, traps: [[need / core, 'The cooling air never meets the fuel: take it away first.'], [1 / ans, inv], [need / (core * c / 100), 'That is the cooling air. Use the rest: it goes into the combustor.'], [F / a, 'That is the fuel–air ratio. Compare it with the recipe: × ' + sig(L) + '.']],
        hints: ['First the air that really goes into the combustor.', 'Then φ: the air the fuel needs ÷ that air.'], sense: `Lean: ${sig(100 * (1 - ans), 2)} % of the oxygen that enters the combustor is left.` }; }
    const rich = phi > 1, via = q => [q(need) / A, q(F / A) * L, F / q(A / L)];
    return { m: 'phi', ctx: `${head}, and ${sig(A)} ${U} of air go in with it. ${says}${both} What is φ?`, givens: [['fuel', F, U], ['air', A, U], rec], steps: [s1, { label: PHI, show: `${sig(need)} ÷ ${sig(A)}`, v: phi, unit: '(ratio)', via, traps: [[A / need, inv]] }],
      ask: 'φ', ans: phi, unit: '(ratio)', tol: rel(phi, 0.006), via, traps: [[A / need, inv], [F / A, `That is the fuel–air ratio. Compare it with the recipe: × ${sig(L)}.`], [A / F, 'That is the air for each kilogram of fuel. Compare it with the recipe.'], [Math.abs(1 - phi), rich ? 'That is how far φ is above 1. Give φ itself.' : 'That is the share that is left. φ is the share that is used.'], [100 * phi, 'That is in percent. Give φ itself.']],
      hints: ['First the air that this fuel needs, by the recipe.', 'φ = that air ÷ the air there is.'], judge: o && o.first ? undefined : { ...RICH, ans: rich ? 1 : 0 },
      sense: rich ? 'Above 1: rich. There is too little oxygen for all of this fuel.' : `Below 1: lean. ${sig(100 * (1 - phi), 2)} % of the oxygen is left.` };
  }
};

/* ---------- b1.derive: the recipe for any fuel ---------- */
const WAY = {
  solve: { method: 'Method: do the same thing to both sides until the quantity asked for stands alone.', methodMiss: 'Check it line by line on the scratch pad. Do one thing to both sides at a time.' },
  recipe: { method: 'Method: count for one fuel molecule first. Then give each molecule its weight.', methodMiss: 'Check it with a fuel you know. For methane put c = 1 and h = 4 into your formula: does it give what you counted?' },
  put: { method: 'Method: write the first formula, put the second one into it, then simplify.', methodMiss: 'Check it line by line on the scratch pad. Write the first formula, then put the second one into it.' }
};
S['b1.derive'] = {
  title: 'Write the recipe for any fuel', unit: 'b1', kind: 'formula', formulaHint: src => /φ|ϕ|phi/i.test(src) ? 'Type p for φ.' : null,
  /* each formula has the figure of its own quantities */
  stage: P => { const F = window.B1P && window.B1P.sym, i = +String(P.variant).split(':').pop(); return F ? F[['phi', 'phi', 'derive', 'weigh', 'weigh', 'weigh', 'deriveO', 'phi', 'phi', 'phi', 'air', 'deriveN'][i]] || '' : ''; },
  gen(r, o) {
    const c = [1, 16], h = [2, 34], mf = [0.1, 9], ma = [20, 90], L = [13, 18], p = [0.2, 1.9], s = [0.2, 0.9], key = t => ` <br>${t}`;
    const KF = 'mf: fuel each second', KA = 'ma: air each second', KL = 'L: air for 1 kg of fuel, by the recipe', FX = 'A fuel has c carbon atoms and h hydrogen atoms in each molecule.';
    const items = [
      { m: 'solve', ctx: `Lean or rich: φ = mf × L/ma. Write the air ma for a wanted φ. Type p for φ.${key(`${KF}. ${KA}. ${KL}.`)}`, ask: 'ma =', expr: 'mf*L/p', vars: { mf, L, p }, traps: [['mf*L*p', 'A leaner flame has a smaller φ and more air: p goes below the line.'], ['p/(mf*L)', 'Inverted: more fuel needs more air.'], ['mf*L', 'That is the air for φ = 1. Divide by p.']], hints: ['Multiply both sides by ma, then divide by φ.'], work: ['φ = mf × L/ma', 'Multiply by ma: φ × ma = mf × L', 'Divide by φ: ma = mf × L/φ'], show: 'ma = mf × L/φ' },
      { m: 'solve', ctx: `Lean or rich: φ = mf × L/ma. Write the fuel mf for a wanted φ. Type p for φ.${key(`${KF}. ${KA}. ${KL}.`)}`, ask: 'mf =', expr: 'p*ma/L', vars: { p, ma, L }, traps: [['p*ma*L', 'Each kilogram of fuel needs L kilograms of air: divide by L.'], ['L/(p*ma)', 'Inverted: more air can take more fuel.'], ['ma/L', 'That is the fuel for φ = 1. Multiply by p.'], ['ma/(L*p)', 'A richer flame has more fuel: p goes on top.']], hints: ['Multiply both sides by ma, then divide by L.'], work: ['φ = mf × L/ma', 'Multiply by ma: φ × ma = mf × L', 'Divide by L: mf = φ × ma/L'], show: 'mf = φ × ma/L' },
      { m: 'recipe', ctx: `${FX} It burns completely. Write the number of O₂ molecules that one fuel molecule needs.`, ask: 'O₂ =', expr: 'c + h/4', vars: { c, h }, traps: [['c + h/2', 'Two H share one oxygen atom, and an O₂ holds two: divide h by 4.'], ['2*c + h/2', 'Those are oxygen atoms. An O₂ holds two: divide by 2.'], ['c + h', 'Two H share one oxygen atom, and an O₂ holds two: divide h by 4.'], ['c', 'That is enough for the carbon. The hydrogen needs oxygen too.'], ['(c + h)/4', 'Only the hydrogen is divided by 4: each carbon takes a whole O₂.']], hints: ['Each C takes one O₂. How many H does one O₂ serve?'], work: ['c carbons make c CO₂: c O₂', 'h hydrogens make h/2 H₂O, half an O₂ each: h/4', 'O₂ = c + h/4'], show: 'O₂ = c + h/4' },
      { m: 'recipe', ctx: `${FX} A carbon atom weighs 12, a hydrogen atom 1, an oxygen atom 16. Write the kilograms of CO₂ from one kilogram of fuel.`, ask: 'CO₂ =', expr: '44*c/(12*c + h)', vars: { c, h }, traps: [['12*c/(12*c + h)', 'That is the carbon alone. A CO₂ weighs 12 + 2 × 16 = 44.'], ['44/(12*c + h)', 'c carbons make c CO₂: multiply by c.'], ['44*c/12*c + h', 'Brackets: the whole fuel molecule goes below the line.'], ['(12*c + h)/(44*c)', 'Inverted: the fuel goes below the line.'], ['28*c/(12*c + h)', 'CO₂ holds two oxygen atoms: 12 + 2 × 16 = 44.'], ['c/(12*c + h)', 'That counts CO₂ molecules. Each weighs 44.']], hints: ['One fuel molecule weighs 12c + h. How much does its CO₂ weigh?'], work: ['One fuel molecule weighs 12c + h', 'It makes c CO₂, and each weighs 44: 44c', 'CO₂ = 44c/(12c + h)'], show: 'CO₂ = 44c/(12c + h)' },
      { m: 'recipe', ctx: `${FX} A carbon atom weighs 12, a hydrogen atom 1, an oxygen atom 16. Write the kilograms of water from one kilogram of fuel.`, ask: 'Water =', expr: '9*h/(12*c + h)', vars: { c, h }, traps: [['18*h/(12*c + h)', 'Two H make one H₂O: h/2 of them, each weighs 18.'], ['h/(12*c + h)', 'That is the hydrogen alone. The oxygen weighs too: H₂O is 18.'], ['9*h/12*c + h', 'Brackets: the whole fuel molecule goes below the line.'], ['(12*c + h)/(9*h)', 'Inverted: the fuel goes below the line.'], ['h/(2*(12*c + h))', 'That counts water molecules. Each weighs 18.']], hints: ['h hydrogens make h/2 H₂O. Each weighs 2 + 16 = 18.'], work: ['One fuel molecule weighs 12c + h', 'It makes h/2 H₂O, and each weighs 18: 9h', 'Water = 9h/(12c + h)'], show: 'Water = 9h/(12c + h)' },
      { m: 'recipe', ctx: `${FX} A carbon atom weighs 12, a hydrogen atom 1, an O₂ molecule 32. Write the kilograms of oxygen that one kilogram of fuel needs.`, ask: 'Oxygen =', expr: '32*(c + h/4)/(12*c + h)', vars: { c, h }, traps: [['16*(c + h/4)/(12*c + h)', 'An O₂ molecule holds two atoms: it weighs 32.'], ['32*(c + h/2)/(12*c + h)', 'Each H₂O needs half an O₂: h/4, not h/2.'], ['32*c + h/4/(12*c + h)', 'Brackets: 32 multiplies the whole of c + h/4, and all of it is divided.'], ['(12*c + h)/(32*(c + h/4))', 'Inverted: the fuel goes below the line.'], ['(c + h/4)/(12*c + h)', 'That counts molecules. Each O₂ weighs 32.']], hints: ['The O₂ it needs is c + h/4. Each weighs 32.'], work: ['O₂ molecules: c + h/4, each weighs 32', 'One fuel molecule weighs 12c + h', 'Oxygen = 32(c + h/4)/(12c + h)'], show: 'Oxygen = 32(c + h/4)/(12c + h)' },
      { m: 'recipe', ctx: 'Alcohol brings some oxygen of its own: each molecule has c carbon, h hydrogen and n oxygen atoms. Write the number of O₂ molecules it still needs from the air.', ask: 'O₂ =', expr: 'c + h/4 - n/2', vars: { c: [2, 8], h: [6, 18], n: [1, 3] }, traps: [['c + h/4 + n/2', 'Its own oxygen helps: it needs less from the air. Take it away.'], ['c + h/4 - n', 'n counts atoms. An O₂ molecule holds two: take away n/2.'], ['c + h/4', 'That is the recipe without its own oxygen. Take that away.'], ['c + h/2 - n/2', 'Each H₂O needs half an O₂: h/4.']], hints: ['It needs c + h/4 in all. How many O₂ do n oxygen atoms make?'], work: ['In all it needs c + h/4 O₂', 'n oxygen atoms are worth n/2 O₂', 'From the air: c + h/4 − n/2'], show: 'O₂ = c + h/4 − n/2: this is why petrol with alcohol in it needs a little less air.' },
      { m: 'put', ctx: `φ is the share of the oxygen that a lean fire uses, and φ = mf × L/ma. Write the share that is left.${key(`${KF}. ${KA}. ${KL}.`)}`, ask: 'Left =', expr: '1 - mf*L/ma', vars: { mf: [0.1, 1], L, ma }, traps: [['mf*L/ma', 'That is the share that is used. Take it from 1.'], ['1 - ma/(mf*L)', 'Inverted: the air the fuel needs goes on top.'], ['mf*L/ma - 1', 'The other way round: 1 is all the oxygen, take φ from it.'], ['ma - mf*L', 'That is the air left, in kg/s. Divide by ma for the share.']], hints: ['All the oxygen is 1. What is used is φ.'], work: ['Left = 1 − φ', 'φ = mf × L/ma', 'Left = 1 − mf × L/ma'], show: 'Left = 1 − mf × L/ma' },
      { m: 'put', ctx: `All the fuel goes into the front of a combustor, but only the share s of the air. φ = mf × L/air. Write φ in the front.${key(`${KF}. ${KA} for the whole combustor. ${KL}.`)}`, ask: 'φ in the front =', expr: 'mf*L/(s*ma)', vars: { mf, L, s, ma }, traps: [['mf*L*s/ma', 'Less air makes it richer: s goes below the line.'], ['mf*L/ma', 'That is the whole combustor. The front gets only the share s of the air.'], ['mf*L/s*ma', 'Brackets: s and ma both go below the line.'], ['s*ma/(mf*L)', 'Inverted: the air the fuel needs goes on top.'], ['mf*L/((1 - s)*ma)', 'That is the air that joins later. The front gets s × ma.']], hints: ['The air in the front is s × ma.'], work: ['Air in the front: s × ma', 'φ = mf × L/air', 'φ = mf × L/(s × ma)'], show: 'φ in the front = mf × L/(s × ma)' },
      { m: 'put', ctx: `The front of a combustor gets all the fuel and the share s of the air. Its φ is p/s, where p is φ of the whole combustor. The front may reach φ = G at most. Write the smallest share s.`, ask: 's =', expr: 'p/G', vars: { p: [0.3, 0.6], G: [1.1, 1.6] }, traps: [['G/p', 'Inverted: that is more than all the air.'], ['p*G', 'Multiply both sides by s, then divide by G.'], ['1 - p/G', 'That is the air that joins later.']], hints: ['Set p/s equal to G. Then multiply both sides by s.'], work: ['p/s = G', 'Multiply by s: p = G × s', 'Divide by G: s = p/G'], show: 's = p/G: you use this in the design task.' },
      { m: 'put', ctx: `A fuel needs the mass n of oxygen for each kilogram, and the share g of the air’s mass is oxygen. A fire burns mf kilograms each second. Write the air it needs each second.`, ask: 'Air =', expr: 'mf*n/g', vars: { mf, n: [3, 8], g: [0.2, 0.25] }, traps: [['mf*n*g', 'Air is more than its oxygen: divide by g.'], ['mf*n', 'That is the oxygen. Divide by its share of the air.'], ['n/g', 'That is for one kilogram of fuel. Multiply by mf.'], ['mf/(n*g)', 'More oxygen for each kilogram means more air: n goes on top.'], ['mf*n/(1 - g)', '1 − g is the nitrogen. Divide by g.']], hints: ['Oxygen each second is mf × n. Which air holds that much?'], work: ['Oxygen each second: mf × n', 'Oxygen = g × air, so air = oxygen/g', 'Air = mf × n/g'], show: 'Air = mf × n/g' },
      { m: 'solve', ctx: 'You burn an unknown fuel. Each molecule has c carbon atoms and needs n molecules of O₂, so n = c + h/4. Write h, the number of its hydrogen atoms.', ask: 'h =', expr: '4*(n - c)', vars: { n: [17, 30], c: [1, 16] }, traps: [['4*n - c', 'Brackets: 4 multiplies the whole of n − c.'], ['(n - c)/4', 'h is divided by 4 in the recipe: multiply both sides by 4.'], ['n - c', 'That is h/4. Multiply it by 4.'], ['4*(c - n)', 'The other way round: take c from n.'], ['4*(n + c)', 'Take c away from both sides.']], hints: ['First take c from both sides. Then h/4 stands alone.'], work: ['n = c + h/4', 'Take away c: n − c = h/4', 'Multiply by 4: h = 4(n − c)'], show: 'h = 4(n − c)' }
    ];
    items.forEach(it => Object.assign(it, WAY[it.m]));
    /* the first pair (Your turn, then guided) are the two plain rearrangements; after that every type comes round. A mission asks by type */
    const Z = window.JetPractice && window.JetPractice.skill ? window.JetPractice.skill('b1.derive') : null, met = t => ((Z && Z.seen) || []).includes('m:' + t);
    const now = asked('b1.derive', items);
    /* a mission pins the problem, but not the formula worked above it (the kit asks for that one with neither first nor solo): there another one of the same method, else the answer stands over the question */
    if (now >= 0 && o && o.first === undefined && !o.solo) { const like = items.map((x, i) => i).filter(i => i !== now && items[i].m === items[now].m), i = like[Math.floor(Math.random() * like.length)]; K.LASTV = 'b1.derive:' + i; K.LASTN = items.length; return items[i]; }
    if (now >= 0) return pv('b1.derive', items, o);
    if (o && o.first === false && !o.solo && (!o.proof || (Z && Z.stage === 1 && !met('recipe') && !met('put')))) { let i = Math.floor(Math.random() * 2); if (o.proof && Z.w0 === 'b1.derive:' + i) i = 1 - i; K.LASTV = 'b1.derive:' + i; K.LASTN = items.length; return items[i]; }
    return pv('b1.derive', items, o);
  }
};

/* Rounding along the way (the course's one rule): full, 5-, 4- and 3-figure in-between values are all accepted, by every taught route, and so is the
   result typed to 3 figures. `via: q => [...]` lists the answer by every taught route, with q rounding each in-between value. A draw whose tolerance would
   come near a named mistake is drawn again (c4's way: modules/03-cycle-and-performance/lessons/c4/skills.js) */
const figs = n => v => v ? +v.toPrecision(n) : 0;
const ways = [v => v, ...[5, 4, 3].flatMap(n => [figs(n), v => figs(n)(v * (1 - 1e-12)), v => figs(n)(v * (1 + 1e-12))])];
const least = o => Math.max(o.tol || Math.abs(o.ans ?? o.v) * 0.01, s3(o.ans ?? o.v) * 1.001);
const fit = (o, ans) => { const typed = vs => vs.flatMap(v => [...ways.map(c => c(v)), figs(3)(figs(4)(v))]);
  o.tol = Math.max(least(o), ...ways.flatMap(c => typed(o.via(c))).map(v => Math.abs(v - ans) * 1.0001)); delete o.via;
  o.tight = (o.traps || []).some(([x]) => Math.abs(x - ans) <= 1.51 * o.tol || Math.abs(figs(3)(x) - ans) <= 1.21 * o.tol); };
const again = p => [p, ...(p.steps || [])].some((o, i, all) => { const a = o.ans ?? o.v; return o.tight || a !== undefined && [...(o.traps || []), ...(i && i === all.length - 1 ? p.traps || [] : [])].some(([t]) => Math.abs(t - a) <= least(o) || (o === p && Math.abs(figs(3)(t) - a) <= least(o))); });
Object.values(S).forEach(s => { const g0 = s.gen, one = (r, o) => { const p = g0(r, o), G = [[1000, 'That is in tonnes. Give kilograms: × 1,000.'], [.001, 'That is in grams. Give kilograms: ÷ 1,000.']]; if (/^kg/.test(p.unit || '')) p.traps = [...p.traps, ...G.map(([k, t]) => [p.ans / k, t])]; if (p.via) fit(p, p.ans); (p.steps || []).forEach(x => { if (x.via) fit(x, x.v); else x.tol = least(x); }); return p; };
  /* a count that comes out whole is printed and judged as one: 4 molecules, not 4.000 */
  s.gen = s.raw = (r, o) => { let p = one(r, o); if (s.kind !== 'formula' && again(p)) { PIN = +String(K.LASTV).split(':').pop(); try { for (let n = 0; n < 200 && again(p); n++) p = one(r, o); } finally { PIN = null; } } if (s === S['b1.count'] && Number.isInteger(p.ans)) p.whole = true; if (s.kind !== 'formula') (p.steps || []).slice(0, -1).forEach(x => { if (x.unit === '' && Number.isInteger(x.v)) x.whole = true; }); return p; }; });
K.add(S);
/* where the unit's pictures are loaded, a number problem shows its own figure, symbols only (`tri` is the runtime's switch for `pic`);
   a skill with `stage` chooses a figure for each formula, and an own `pic` would hide it */
Object.keys(S).forEach(id => { const s = window.JetSkills[id], g1 = s.gen, sym = () => window.B1P && window.B1P.sym && window.B1P.sym[id.slice(3)]; if (!s.stage) s.pic = sym; s.gen = (r, o) => { const p = g1(r, o); if (!s.stage && sym()) p.tri = true; [p, ...(p.steps || [])].forEach(x => { delete x.tight; }); return p; }; });
})();
