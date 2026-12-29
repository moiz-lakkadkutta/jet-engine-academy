// t4 referee: what calc.js computes the learner's way, checked by routes that share no formula with it. Water is weighed in thin layers; Bernoulli's
// sum is found by pushing one cubic metre along in small steps (force = mass × acceleration); the real tube and the duct are worked with the gas law
// for squeezed air by adding up small steps of pressure; ESN 011's cruise and air flow come from the course engine model
// (knowledge-tree/src/physics-model.js), the point JetRef's numbers come from. The design task is searched again over every size.
//   node modules/02-thermofluids/lessons/t4/test/referee.mjs
import { readFileSync } from 'node:fs'; import { createRequire } from 'node:module'; import vm from 'node:vm';
import { ROOT as root, RUNTIME_SCRIPTS } from '../../../../../kit/lesson/paths.mjs';
const require = createRequire(import.meta.url), here = new URL('.', import.meta.url).pathname;
const load = change => { const ctx = { JetRef: require(root + 'kit/reference/reference.js'), console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} }; ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext(readFileSync(root + RUNTIME_SCRIPTS[0], 'utf8'), ctx); vm.runInContext(change(readFileSync(here + '../calc.js', 'utf8')), ctx);
  for (const f of RUNTIME_SCRIPTS) if (/skills-runtime\.js$/.test(f)) vm.runInContext(readFileSync(root + f, 'utf8'), ctx); vm.runInContext(readFileSync(here + '../skills.js', 'utf8'), ctx); return ctx; };
const M = require(root + 'knowledge-tree/src/physics-model.js'), e = M.design(), cr = M.run(e, M.CONDS.cruise, 0.6, M.buildTable(e, M.CONDS.cruise)).perf;
const g = 9.81, gam = 1.4, R = 287.05;
/* the weight of a column on one square metre, layer by layer, N */
const weigh = (rho, h) => { let w = 0; const n = 5000; for (let i = 0; i < n; i++) w += rho * (h / n) * g; return w; };
/* one cubic metre of density rho from speed a to b in small pushes: each step dp gives it dv = dp / (rho v) (force = mass × acceleration, dt = dx / v). The pressure spent */
const push = (rho, a, b) => { let v = a, p = 0; const n = 200000, dv = (b - a) / n; for (let i = 0; i < n; i++) { p += rho * (v + dv / 2) * dv; v += dv; } return p; };
/* air that is stopped without friction, in small steps of speed: each kilogram gets warmer by v dv / cp, and the pressure follows the temperature as p^((γ−1)/γ) ~ T */
const stop = (V, p0, T0) => { let T = T0, lp = Math.log(p0), v = V; const cp = gam * R / (gam - 1), n = 20000, dv = V / n; for (let i = 0; i < n; i++) { const d = (v - dv / 2) * dv / cp; lp += gam / (gam - 1) * d / (T + d / 2); T += d; v -= dv; } return Math.exp(lp) - p0; };
/* air that starts from a still hall, in the same small steps, until it carries W kg/s through the area A */
const breathe = (W, A, p0, T0) => { let T = T0, lp = Math.log(p0), v = 0; const cp = gam * R / (gam - 1), dv = .002; for (;;) { const d = (v + dv / 2) * dv / cp; lp -= gam / (gam - 1) * d / (T - d / 2); T -= d; v += dv; if (Math.exp(lp) / (R * T) * v * A >= W) return { dp: p0 - Math.exp(lp), v }; } };
const judge = ctx => { const C = ctx.T4, A = C.A, out = []; const add = (...a) => out.push(a);
  add('10 m of water, weighed in layers', C.pDeep, weigh(1000, 10), 1e-6); add('the first U-tube', C.p1, weigh(1000, .1), 1e-6); add('the second U-tube', C.p2, weigh(1000, .4), 1e-6);
  add('the river: pushing water from rest to that speed takes its height of water', push(1000, 0, C.vR), weigh(1000, .115), 1e-4); add('the runway: the reading pushes air from rest to that speed', push(1.225, 0, C.vA), 3920, 1e-4);
  add('density of sea-level air', C.rho0, 101325 / (R * 288.15), 5e-4); add('the narrow part: speed', C.V2, 50, 1e-9); add('the fall there, pushed in small steps', C.drop, push(1.225, 30, 50), 1e-4);
  add('cruise speed, beside the engine model', C.Vc, cr.V0, .002); add('the real reading on the runway, stopped in small steps', C.real80, stop(80, 101325, 288.15), 2e-3); add('the real reading at cruise', C.realC, stop(C.Vc, C.pc, C.Tc), 2e-3);
  const v80 = Math.sqrt(2 * stop(80, 101325, 288.15) / 1.225), vc = Math.sqrt(2 * stop(C.Vc, C.pc, C.Tc) / (C.pc / (R * C.Tc))); add('the rule on the runway, percent too high + 1', 1 + C.off80, 1 + 100 * (v80 / 80 - 1), .05); add('the rule at cruise, percent too high', C.offC, 100 * (vc / C.Vc - 1), .02);
  add('cruise pressure, ISO 2533 at 35,000 ft', C.pc, 23842, .003); add('cruise temperature', C.Tc, 218.81, .001);
  const W = ctx.LP.ref('esn011.takeoff.W2'); add('take-off air flow is JetRef’s', C.W, W, 1e-12);
  let best = 0; for (let k = 28; k <= 46; k++) { const D = k / 10, slow = 1.225 * Math.PI * (D / 2) ** 2 * 100 >= W; if (slow && !best) best = D; } add('design task: the narrowest size that keeps 100 m/s', C.ANS, best, 0);
  for (const D of [2.8, 3.4, 4, 4.6]) { const o = C.duct(D), v = W / 1.225 / (Math.PI * (D / 2) ** 2); add(`duct ${D} m: fall`, o.dp, push(1.225, 0, v), 1e-4); add(`duct ${D} m: water that weighs as much`, weigh(1000, o.mm / 1000), push(1.225, 0, v), 1e-4); }
  { const q = C.squeezed(3.4), b = breathe(W, C.area(3.4), 101325, 288.15); add('duct 3.4 m with squeezed air, in small steps: fall', q.dp, b.dp, .002); add('its speed', q.v, b.v, .002); add('the flow our rule would report', q.W, 1.225 * C.area(3.4) * Math.sqrt(2 * b.dp / 1.225), .002); add('and it is over the true flow', q.W > W * 1.02 && q.W < W * 1.05 ? 1 : 0, 1, 0); }
  { /* Practise: every problem's printed numbers, put back into the physics */
    let s = 9; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, val = (q, n) => { const x = q.givens.find(y => y[0].startsWith(n)); return x && x[1]; }, worst = {}, n = {}; const see = (k, a, b) => { n[k] = (n[k] || 0) + 1; worst[k] = Math.max(worst[k] || 0, Math.abs(a / b - 1)); }; let hot = 0;
    for (let i = 0; i < 1500; i++) { let q = ctx.JetSkills['t4.depth'].gen(r, { solo: true }), h = val(q, 'depth'), rho = val(q, 'density');
      see('depth', q.unit === 'm' ? weigh(rho, q.ans) / 1000 : q.ans, q.unit === 'm' ? val(q, 'pressure') : weigh(rho, h) / 1000 + (val(q, 'outside') || 0));
      q = ctx.JetSkills['t4.column'].gen(r, { solo: true }); rho = (q.givens.find(y => /ρ/.test(y[0])) || [])[1]; const st = val(q, 'step'), each = val(q, 'each'); see('column', q.unit === 'mm' ? weigh(rho, q.ans / 1000) / 1000 : q.ans, q.unit === 'mm' ? val(q, 'difference') : weigh(rho, (each ? 2 * each : st) / 1000) / (q.unit === 'kPa' ? 1000 : 1));
      q = ctx.JetSkills['t4.speed'].gen(r, { solo: true }); if (q.ans > 100) hot++; const T = val(q, 'temperature'), p = val(q, 'pressure p'), D = val(q, 'difference'), H = val(q, 'height'), v1 = val(q, 'first speed'); rho = T ? p * 1000 / (R * T) : (q.givens.find(y => /^(air|water) ρ|^ρ up/.test(y[0])) || [])[1];
      if (v1) see('speed', (q.ans / v1) ** 2, val(q, 'new reading') / val(q, 'first reading')); else see('speed', rho * q.ans ** 2 / 2, H ? weigh(1000, H / 1000) : D); }
    for (let i = 0; i < 1500; i++) { const q = ctx.JetSkills['t4.throat'].gen(r, { solo: true }), k = +q.variant.split(':')[1], rho = (q.givens.find(y => /ρ/.test(y[0])) || [])[1], D = val(q, 'fall'), go = (a, b) => { let p = 0; const n = 500; for (let i = 0; i < n; i++) p += rho * (a + (b - a) * (i + .5) / n) * (b - a) / n; return p; }; let top;
      if (k === 0) { const a = val(q, 'speed V₁'); see('throat', q.ans, go(a, top = a / (val(q, 'area left') / 100))); } else if (k === 1) see('throat', D, go(0, top = q.ans / rho / val(q, 'duct area')));
      else if (k === 2) { const a = val(q, 'speed V₁'), w = val(q, 'wide'), n_ = val(q, 'narrow'); see('throat', q.ans * 1000, go(a, a * (w * w) / (n_ * n_))); if (q.ans > 60) hot++; } else if (k === 3) see('throat', q.ans * 1000, val(q, 'pressure') * 1000 - go(val(q, 'V₁'), top = val(q, 'V₂'))); else see('throat', D, go(q.ans / rho / val(q, 'duct A₁'), top = q.ans / rho / val(q, 'narrow A₂'))); if (top > 100.5) hot++; }
    for (const k of ['depth', 'column', 'speed', 'throat']) add(`Practise ${k}: ${n[k]} problems put back into the physics, largest gap + 1`, 1 + worst[k], 1, .001); add('no air faster than 100 m/s in Practise, and no pipe that loses over 60 kPa', hot, 0, 0); }
  return out.map(([k, a, b, tol]) => ({ ok: Math.abs(a - b) <= tol * Math.abs(b) + 1e-9, t: `${k}: calc ${+a.toPrecision(6)}, second route ${+b.toPrecision(6)} (allowed ${+(tol * 100).toPrecision(2)} %)` })); };
let bad = 0; const own = judge(load(s => s)); for (const x of own) { if (!x.ok) bad++; console.log(`${x.ok ? 'ok  ' : 'FAIL'} ${x.t}`); }
/* planted: each fault in calc.js must be seen */
for (const [what, a, z] of [['the half left out', 'rho * V * V / 2', 'rho * V * V'], ['another gravity', 'G: 9.81', 'G: 9.6'], ['the speed limit of the Do', 'o.v <= A_.VMAX', 'o.v <= A_.VMAX + 5'], ['the squeezed air forgotten', 'gam / (gam - 1)) - 1)', '1) - 1)']]) { let seen = 0; try { const src = readFileSync(here + '../calc.js', 'utf8'), had = src.includes(a) ? 0 : (what === 'the speed limit of the Do' && src.includes('v <= A_.VMAX') ? 1 : 2); if (had === 2) throw new Error('no place'); seen = judge(load(s => had ? s.replace('v <= A_.VMAX', 'v <= A_.VMAX + 5') : s.replaceAll(a, z))).filter(x => !x.ok).length; } catch (e) { console.log(`FAIL planted: ${what}: ${e.message}`); bad++; continue; } if (!seen) bad++; console.log(`${seen ? 'ok  ' : 'FAIL'} planted: ${what}: ${seen} checks see it`); }
console.log(bad ? `t4 referee: ${bad} failed` : `t4 referee: all ${own.length} match, 4 planted faults seen`); process.exitCode = bad ? 1 : 0;
