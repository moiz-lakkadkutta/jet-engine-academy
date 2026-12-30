/* Module 06 without a browser: its engine points beside the course's reference engine, its numbers in words beside the model,
   the page's own checks of data, physics, stirred reactor and zone model, and planted faults that must be seen.
     node modules/06-combustion-fuels-emissions/tools/test/reference.mjs            (about 15 seconds) */
import { readFileSync } from 'node:fs'; import { createRequire } from 'node:module';
const M = new URL('../../', import.meta.url), read = f => readFileSync(new URL(f, M), 'utf8'), R = createRequire(import.meta.url)('../../../../kit/reference/reference.js').get;
const page = read('index.html'), data = JSON.parse(read('assets/b-data.json'));
const cut = (t, a, z) => { const i = t.indexOf(a), j = t.indexOf(z, i); if (i < 0 || j < 0) throw Error('not found in index.html: ' + (i < 0 ? a : z)); return t.slice(i, j); };
const near = (a, b, tol) => Math.abs(a - b) <= tol * Math.abs(b);
async function check(src, D) {
  const bad = [], ok = (name, pass, detail = '') => { n++; if (!pass) bad.push(`${name}: ${detail}`); }; let n = 0;
  const B = { data: structuredClone(D) };
  new Function('B', cut(src, "'use strict';\nconst P = B.phys = {};", '})(window.B = window.B || {});'))(B); const P = B.phys;
  new Function('P', cut(src, 'const tauCO = (T, Pb) =>', '/* exit counter for the Emissions layer */'))(P); P.calibratePSR();
  /* the engine: the course's reference */
  const ref = [['take-off T3', P.POINTS.to.T3, R('esn011.takeoff.T3')], ['take-off T4', P.POINTS.to.T4, R('esn011.takeoff.T4')], ['take-off fuel', P.LTO[3].fuel, R('esn011.takeoff.Wf')], ['take-off fuel ÷ air', P.LTO[3].far * P.LTO[3].ma, R('esn011.takeoff.Wf')],
    ['cruise T3', P.POINTS.cruise.T3, R('esn011.cruise.T3')], ['cruise T4', P.POINTS.cruise.T4, R('esn011.cruise.T4')], ['cruise fuel ÷ air', P.POINTS.cruise.far * P.POINTS.cruise.ma, R('esn011.cruise.Wf')]];
  const bar = k => { const v = R(k); return v > 1e5 ? v / 1e5 : v > 1e3 ? v / 1e2 : v; }, kN = v => v > 1e4 ? v / 1e3 : v, MJ = v => v > 1e6 ? v / 1e6 : v > 1e3 ? v / 1e3 : v, share = 1 - R('esn011.design.coolNGV') - R('esn011.design.coolRotor');
  ref.push(['take-off P3', P.POINTS.to.P3, bar('esn011.takeoff.P3')], ['cruise P3', P.POINTS.cruise.P3, bar('esn011.cruise.P3')], ['rated thrust', P.C.Foo, kN(R('esn011.takeoff.Fn'))], ['heating value', P.C.LHV / 1e6, MJ(R('const.LHV'))],
    ['take-off air', P.LTO[3].ma, R('esn011.takeoff.W2') / (1 + R('esn011.takeoff.BPR')) * share], ['cruise air', P.POINTS.cruise.ma, R('esn011.cruise.W2') / (1 + R('esn011.cruise.BPR')) * share]);
  for (const [k, a, b] of ref) ok(k, near(a, b, .003), `page ${a}, reference ${b}`);
  ok('the two take-off points agree', ['T3', 'P3', 'ma', 'far'].every(k => P.POINTS.to[k] === P.LTO[3][k])); ok('the table in the page is the table in assets', JSON.stringify(JSON.parse(cut(src, '{"meta":', '</script>'))) === JSON.stringify(D));
  /* the words: every number that hangs on the table or the engine */
  const far = P.LTO[3].far, phi = far / P.C.FARst, T = (...a) => P.tad(...a), c = P.certify({}), say = (t, v, tol) => { const m = [...src.matchAll(new RegExp(t.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{\}/, '([\\d.,]+)'), 'g'))]; ok(`says “${t}”`, m.length > 0 && m.every(x => near(+x[1].replace(/,/g, ''), v, tol)), `${m.map(x => x[1]).join(' / ') || 'not found'}, model ${v.toFixed(4)}`); };
  say('/ 0.0684 = {}.\'', phi, .012); say('engine uses {} % of its oxygen', 100 * phi, .012); say('take-off ({} kg of air)', 1 / far, .003); say('about <b>{} times the air', 1 / phi, .003); say('that give exactly {} K'.replace('give', 'gives'), R('esn011.takeoff.T4'), .003);
  say('(Cantera: {} K)', T(phi, 899.6, 40.41), .001); say('→ {} K at φ = 1, air at 900 K', T(1, 900, 40), .001); say('({} → 2,663 K', T(1, 900, 1), .001); say('Right: {} → ', T(1, 300, 1), .001); say('about {} K)', T(1.05, 900, 40), .003); say('{} K at φ 1.6 is not cold', T(1.6, 900, 40), .002);
  say('2,810 − 2,663 ≈ {} K', T(1, 900, 40, false) - T(1, 900, 40), .03); say('At 1 bar it is about {} K', T(1, 900, 1, false) - T(1, 900, 1), .03); say("about {} K'], ['At idle (overall", T(phi / .65, 900, 40), .003); say('is about {} g/kg.', P.ei(580e-6, far, 46.01), .012);
  say('<span class="v">{}</span><span class="u">MW', R('esn011.takeoff.Wf') * P.C.LHV / 1e6, .005); say('/ 306.6 ≈ {} g/kN', c.DpFoo, .03);
  /* the page's own checks */
  const st = cut(src, 'async function selfTest(opts)', '/* ---------- Rijke ---------- */') + 'return res;}';
  const res = await new Function('B', 'P', 'performance', `const near=(v,t,tol)=>Math.abs(v-t)<=tol,f3=v=>typeof v==='number'?v.toPrecision(4):String(v);${st};return selfTest({groups:['data','physics','psr','zones']})`)(B, P, performance);
  for (const x of res) ok(x.name, x.ok, x.detail); return { n, bad, own: res.length };
}
const r = await check(page, data); for (const b of r.bad) console.log('FAIL', b);
const vap = Object.fromEntries([...read('sources/cea66.txt').matchAll(/^vapour ([\d.]+): (\[.*\])$/gm)].map(m => [m[1], JSON.parse(m[2])])), add = (D, f) => { const d = structuredClone(D); d.eq.T.forEach((a, i) => a.forEach((b, j) => b.forEach((v, k) => { b[k] = v + f(i, j, k, d.eq); }))); return d; };
const hot = (i, j, k, E) => { const row = [.3, .4, .5, .6, .8, 1, 1.05, 1.1, 1.2, 1.4, 1.6, 2].reduce((a, b) => Math.abs(b - E.phi[k]) < Math.abs(a - E.phi[k]) ? b : a); return i === 3 && j === 4 ? (vap[row.toFixed(row % 1 ? String(row).split('.')[1].length : 1)] || vap[row])[4] - E.T[i][j][k] : 0; };
const plants = [['fuel as vapour, as hot as the air', page, add(data, hot), /66 values/], ['6 K too hot everywhere', page, add(data, () => 6), /66 values/], ['nitrogen oxides left in (15 K lower)', page, add(data, () => -15), /66 values/], ['the old air flow', page.replaceAll('ma: 84.8', 'ma: 83'), data, /take-off air/], ['the old thrust', page.replace('Foo: 306.6', 'Foo: 320'), data, /rated thrust/],
  ['the old constants', page.replace('kNO: 0.188', 'kNO: 0.1176'), data, /calibration targets/], ['an old number in the words', page.replace('/ 0.0684 = 0.44', '/ 0.0684 = 0.42'), data, /says/], ['the NO rate twice as steep', page, (() => { const d = structuredClone(data), k = d.no_rate.phi.indexOf(.9); d.no_rate.rate.forEach(a => a.forEach(b => { b[k] *= 2; })); return d; })(), /NO rate per mole/]];
let seen = 0; for (const [what, src, D, want] of plants) { const b = (await check(src, D)).bad.some(x => want.test(x) && !/table in the page/.test(x)); if (b) seen++; console.log(b ? 'ok  ' : 'FAIL', 'planted:', what, b ? 'seen' : 'NOT seen'); }
console.log(`module 06 (${r.own} of the page's own checks, ${plants.length} planted faults): ${r.n - r.bad.length + seen} passed, ${r.bad.length + plants.length - seen} failed`); process.exit(r.bad.length || seen < plants.length ? 1 : 0);
