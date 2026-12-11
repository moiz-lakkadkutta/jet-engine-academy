/* Shape Lab: numbers and honesty regression tests (node, no browser).
   Run: node tests/numbers.mjs     Prints one line per check and "N passed, M failed"; exits non-zero on failure.
   Each block names the CRITIQUE-1.md item it protects. Uses the real libraries: sl-data, sl-state, physics.js,
   core-bridge.js (with ../core/engine-sim.js when it is on disk) and the physics adapter. */
import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
const LAB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = require(path.join(LAB, 'sl-data.js'));
const SL = require(path.join(LAB, 'sl-state.js'));
const P = require(path.join(LAB, 'physics.js'));
const B = require(path.join(LAB, 'core-bridge.js'));
const api = require(path.join(LAB, 'sl-physics-adapter.js'))(SL, P, B, DATA, null);

let pass = 0, fail = 0;
const fmt = v => typeof v === 'number' ? (Math.abs(v) >= 100 ? v.toFixed(1) : v.toPrecision(4)) : String(v);
function ok(name, cond, detail) { cond ? pass++ : fail++; console.log((cond ? 'ok    ' : 'FAIL  ') + name + (detail != null ? '  (' + detail + ')' : '')); }
function within(name, v, lo, hi) { ok(name, typeof v === 'number' && isFinite(v) && v >= lo && v <= hi, `${fmt(v)} in [${lo}, ${hi}]`); }
const clone = o => JSON.parse(JSON.stringify(o));
const COND = id => clone(DATA.CONDITIONS.find(c => c.id === id).cond);
const design = (preset, cond, patch) => { const d = api.presetDesign(preset); if (cond) d.cond = typeof cond === 'string' ? COND(cond) : cond; for (const k of Object.keys(patch || {})) SL.util.setPath(d, k, patch[k]); return d; };
const run = (preset, cond, patch) => api.evaluate(design(preset, cond, patch));
const PRESETS = DATA.ENGINE_PRESETS.map(p => p.id);
const hasCore = B.hasCore();
console.log('core loaded:', hasCore);

/* ---- protected numbers ("What to keep"), within a few % of the reviewed values ---- */
{
  const a = run('airliner', 'takeoff'), ac = run('airliner', 'cruise'), g = run('geared', 'takeoff'), e = run('early', 'takeoff');
  within('keep: airliner take-off thrust kN (319)', a.engine.thrust, 319 * 0.97, 319 * 1.03);
  within('keep: airliner take-off fuel per thrust (8.66)', a.engine.tsfc, 8.66 * 0.97, 8.66 * 1.03);
  within('keep: airliner cruise fuel per thrust (16.1)', ac.engine.tsfc, 16.1 * 0.96, 16.1 * 1.04);
  within('keep: geared take-off thrust kN (159)', g.engine.thrust, 159 * 0.97, 159 * 1.03);
  within('keep: geared take-off fuel per thrust (7.65)', g.engine.tsfc, 7.65 * 0.97, 7.65 * 1.03);
  within('keep: 1940s turbojet thrust kN (13.9)', e.engine.thrust, 13.9 * 0.97, 13.9 * 1.03);
  within('keep: 1940s turbojet fuel per thrust (28.5)', e.engine.tsfc, 28.5 * 0.97, 28.5 * 1.03);
  within('keep: 1940s turbojet OPR (4.0)', e.engine.opr, 3.9, 4.1);
  within('keep: 1940s turbojet turbine entry °C (810)', e.engine.t4, 805, 815);
}

/* ---- 1. efficiencies from jet kinetic power: 0..1, overall = thermal x propulsive, static -> no propulsive ---- */
for (const id of PRESETS) for (const c of ['takeoff', 'cruise', 'super']) {
  const r = run(id, c); if (!r.ok) continue; const E = r.engine;
  within(`1 eff ${id} ${c}: thermal in 0..1`, E.etaThermal, 0, 1);
  if (c === 'takeoff') ok(`1 eff ${id} ${c}: propulsive and overall need flight speed (null when static)`, E.etaPropulsive == null && E.etaOverall == null, `${E.etaPropulsive}, ${E.etaOverall}`);
  else if (E.etaPropulsive != null) {
    within(`1 eff ${id} ${c}: propulsive in 0..1`, E.etaPropulsive, 0, 1);
    within(`1 eff ${id} ${c}: overall = thermal x propulsive`, Math.abs(E.etaOverall - E.etaThermal * E.etaPropulsive), 0, 1e-9);
    ok(`1 eff ${id} ${c}: overall <= thermal`, E.etaOverall <= E.etaThermal + 1e-12);
  }
}
{
  const to = run('airliner', 'takeoff').engine, cr = run('airliner', 'cruise').engine;
  ok('1 eff: airliner thermal efficiency does not fall from take-off to cruise', cr.etaThermal >= to.etaThermal - 0.02, `${fmt(to.etaThermal)} -> ${fmt(cr.etaThermal)}`);
  within('1 eff: airliner cruise propulsive efficiency (big fan, 0.55..0.85)', cr.etaPropulsive, 0.55, 0.85);
  const b2 = run('airliner', 'takeoff', { 'arch.bpr': 2 }).engine, b9 = to;
  within('1 eff: thermal efficiency barely moves with bypass ratio alone (BPR 2 vs 9, points)', Math.abs(b9.etaThermal - b2.etaThermal) * 100, 0, 6);
  const fs = run('fighter', 'super').engine;
  if (fs.etaPropulsive != null) within('1 eff: fighter at Mach 2 propulsive in 0..1', fs.etaPropulsive, 0, 1);
}
{ // the definitions themselves
  const e = B.efficiencies([{ name: 'core', W: 100, Fg: 100 * 600 }], 99, 250, 100 * 600 - 99 * 250, 5e7);
  within('1 eff: definition, overall = F V0 / fuel power', Math.abs(e.etaOverall - (100 * 600 - 99 * 250) * 250 / 5e7), 0, 1e-12);
  const s = B.efficiencies([{ name: 'core', W: 100, Fg: 60000 }], 100, 0, 60000, 5e7);
  ok('1 eff: definition, static gives no propulsive efficiency', s.etaPropulsive === null && s.etaOverall === null);
}

/* ---- 2. turbojets keep their compressor; the supersonic preset is an engine; solves are deterministic ---- */
if (hasCore) {
  const st = run('supersonic', 'takeoff'), ss = run('supersonic', 'super'), d = design('supersonic', 'takeoff');
  within('2 turbojet: supersonic preset OPR at take-off (12..16)', st.engine.opr, 12, 16);
  within('2 turbojet: supersonic preset OPR within 1 % of its slider', st.engine.opr / d.arch.opr, 0.99, 1.01);
  within('2 turbojet: supersonic preset static dry fuel per thrust (18..26)', st.engine.tsfc, 18, 26);
  within('2 turbojet: supersonic turbine entry at Mach 2 within 100 °C of the slider', d.arch.t4 - ss.engine.t4, -1, 100);
  within('2 turbojet: supersonic OPR at Mach 2 (not a collapsed branch)', ss.engine.opr, 5, 16);
  const e = api.runEngine(design('supersonic', 'super'));
  ok('2 turbojet: two-spool turbojet uses the core turbojet2 arch (no fan cards)', e.br.coreArch === 'turbojet2' && !B.coreCards(e.br.local.cards, 'turbojet2').some(c => c.kind === 'fan'), e.br.coreArch);
  const e1 = api.runEngine(design('early', 'takeoff'));
  ok('2 turbojet: one-spool turbojet uses the core turbojet arch', e1.br.coreArch === 'turbojet', e1.br.coreArch);
  const z = run('airliner', 'takeoff', { 'arch.bpr': 0 });
  ok('2 turbojet: airliner dragged to bypass 0 still runs', z.ok);
  if (z.ok) within('2 turbojet: airliner at bypass 0 keeps its pressure ratio (within 5 %)', z.engine.opr / 37.5, 0.95, 1.05);
  if (z.ok) within('2 turbojet: airliner at bypass 0 fuel per thrust like a turbojet (15..35)', z.engine.tsfc, 15, 35);
  /* determinism: the same design gives the same answer whatever was solved before */
  const x = design('airliner', 'cruise', { 'cond.throttle': 0.7 }), r0 = api.evaluate(x).engine;
  for (const id of PRESETS) for (const c of ['takeoff', 'super']) api.evaluate(design(id, c, { 'cond.throttle': 0.5 }));
  api._cache.engine.clear();
  const r1 = api.evaluate(x).engine;
  ok('2 determinism: same design, same answer after a long path', Math.abs(r1.thrust - r0.thrust) < 1e-9 && Math.abs(r1.t4 - r0.t4) < 1e-9, `${r0.thrust} vs ${r1.thrust}`);
  const f2 = run('fighter', 'super');
  within('2 fighter at Mach 2: OPR stays an engine (not 1.9)', f2.engine.opr, 5, 30);
}

/* ---- 3. afterburner is wired to the core ---- */
if (hasCore) {
  const dry = run('fighter', 'takeoff'), wet = run('fighter', 'takeoff', { 'arch.afterburner': true }), hot = run('fighter', 'takeoff', { 'arch.afterburner': true, 'arch.abT': 1900 });
  within('3 afterburner: fighter thrust gain lit (40..80 %)', (wet.engine.thrust / dry.engine.thrust - 1) * 100, 40, 80);
  within('3 afterburner: fighter fuel per thrust lit (35..65)', wet.engine.tsfc, 35, 65);
  ok('3 afterburner: hotter afterburner gives more thrust', hot.engine.thrust > wet.engine.thrust, `${fmt(wet.engine.thrust)} -> ${fmt(hot.engine.thrust)}`);
  ok('3 afterburner: result says it is lit', wet.engine.afterburnerLit === true && dry.engine.afterburnerLit === false);
  const tj = run('supersonic', 'super', { 'arch.afterburner': true }), tjd = run('supersonic', 'super');
  ok('3 afterburner: turbojet at Mach 2 gains thrust lit', tj.engine.thrust > tjd.engine.thrust * 1.3, `${fmt(tjd.engine.thrust)} -> ${fmt(tj.engine.thrust)}`);
  const ctl = DATA.CONTROLS.engine.find(c => c.id === 'afterburner');
  ok('3 afterburner: control is not "shape only"', !ctl.drawnOnly && !DATA.CONTROLS.engine.find(c => c.id === 'abT').drawnOnly);
  ok('3 afterburner: control disabled with a reason on a separate-exhaust turbofan', !!ctl.disabled(design('airliner')) && !ctl.disabled(design('fighter')) && !ctl.disabled(design('early')));
  const al = run('airliner', 'takeoff', { 'arch.afterburner': true }), a0 = run('airliner', 'takeoff');
  ok('3 afterburner: never silently changes a separate-exhaust turbofan', al.engine.thrust === a0.engine.thrust && !al.engine.afterburnerLit);
}

/* ---- 4. sliders vs readouts: take-off values match; elsewhere "now X at cruise" ---- */
if (hasCore) for (const id of PRESETS) {
  const d = design(id, 'takeoff'), r = api.evaluate(d);
  within(`4 sliders ${id}: OPR at take-off within 1 % of the slider`, r.engine.opr / d.arch.opr, 0.99, 1.01);
  if (d.arch.bpr >= 0.05) within(`4 sliders ${id}: bypass ratio at take-off within 1 %`, r.engine.bpr / d.arch.bpr, 0.99, 1.01);
  within(`4 sliders ${id}: turbine entry at take-off within 1 °C`, Math.abs(r.engine.t4 - d.arch.t4), 0, 1);
  ok(`4 sliders ${id}: no "now" line at take-off`, !Object.values(r.engine.now || {}).some(n => n.text), JSON.stringify(r.engine.now));
  if (d.arch.bpr >= 0.05 && d.arch.exhaust !== 'mixed') { const f = r.parts.fan && r.engine.fprUsed; if (f) within(`4 sliders ${id}: fan pressure ratio matches its slider (1 %)`, r.engine.fprUsed / d.arch.fpr, 0.99, 1.01); }
}
if (hasCore) {
  const r = run('airliner', 'cruise');
  ok('4 sliders: airliner at cruise says "now ... at cruise" for OPR, BPR and T4', ['arch.opr', 'arch.bpr', 'arch.t4'].every(k => r.engine.now[k] && /^now .* at cruise$/.test(r.engine.now[k].text || '')), JSON.stringify(Object.values(r.engine.now).map(n => n.text)));
  const f = run('fighter', 'takeoff');
  ok('4 sliders: mixed exhaust fan ratio is set by the mixer and reported', f.engine.fprSetByMixer && f.engine.fprUsed > 2, fmt(f.engine.fprUsed));
  ok('4 sliders: fan ratio control disabled with a reason for mixed exhaust', !!DATA.CONTROLS.engine.find(c => c.id === 'fpr').disabled(design('fighter')));
}

/* ---- 5. every engine preset opens clean at its own default condition ---- */
for (const p of DATA.ENGINE_PRESETS) {
  const d = api.presetDesign(p.id), r = api.evaluate(d);
  ok(`5 preset ${p.id} at its default condition (${p.cond || 'takeoff'}): runs`, r.ok);
  ok(`5 preset ${p.id}: zero warnings`, r.warnings.length === 0, r.warnings.map(w => w.title).join(' | '));
  if (hasCore) ok(`5 preset ${p.id}: the matched core answers`, r.source === 'core', r.source);
}

/* ---- 6. jet speeds come from the live result and respond ---- */
if (hasCore) {
  const v = th => run('airliner', 'takeoff', { 'cond.throttle': th }).engine;
  const a = v(1), b = v(0.6), c = v(0.3);
  ok('6 jets: bypass jet speed falls with throttle', a.vjBypass > b.vjBypass && b.vjBypass > c.vjBypass, [a, b, c].map(e => fmt(e.vjBypass)).join(' > '));
  ok('6 jets: core jet speed falls with throttle', a.vjCore > b.vjCore && b.vjCore > c.vjCore, [a, b, c].map(e => fmt(e.vjCore)).join(' > '));
  const cr = run('airliner', 'cruise').engine;
  ok('6 jets: bypass jet faster at cruise than at take-off (ram)', cr.vjBypass > a.vjBypass, `${fmt(a.vjBypass)} -> ${fmt(cr.vjBypass)}`);
  const g = run('geared', 'takeoff').engine;
  ok('6 jets: geared bypass jet differs from the airliner\'s', Math.abs(g.vjBypass - a.vjBypass) > 5, `${fmt(g.vjBypass)} vs ${fmt(a.vjBypass)}`);
  /* compare: thrust per stream adds up to the net thrust */
  const r = api.runEngine(design('airliner', 'takeoff')).br, W0 = r.W2;
  const sum = r.jetsEff.reduce((s, j) => s + j.W * j.Veff, 0) - W0 * 0;
  within('6 jets: sum W Vj = static thrust (within 0.5 %)', sum / r.thrust_N, 0.995, 1.005);
  const weak = run('airliner', 'takeoff', { 'arch.bpr': 12, 'arch.opr': 50 });
  if (weak.ok) ok('6 jets: a spent core jet is a warning, never a silent 0', (weak.engine.vjCore > 50) || weak.warnings.some(w => w.id === 'coreJetWeak'), `vj ${fmt(weak.engine.vjCore)}`);
}

/* ---- 7. the model chip names the model that answered; fallback is visible; three spools honest ---- */
{
  const r = run('airliner', 'takeoff');
  if (hasCore) ok('7 model: core answer named', r.modelAnswer && r.modelAnswer.chip === 'Whole-engine core (matched)' && !r.modelAnswer.fallback, r.modelAnswer && r.modelAnswer.chip);
  const fb = run('airliner', 'super');
  if (hasCore && fb.source === 'fallback') {
    ok('7 model: fallback answer named', fb.modelAnswer.chip === 'Simple 0-D cycle (fallback)' && fb.modelAnswer.fallback && /simple design-point cycle/.test(fb.modelAnswer.reason));
    ok('7 model: fallback is a counted notice in the warning list', fb.warnings.some(w => w.id === 'fallbackModel'));
  }
  const t3 = run('threeSpool', 'takeoff');
  ok('7 model: three-spool says it is folded onto two shafts', (t3.notes || []).some(n => /two-shaft/.test(n)), (t3.notes || []).join(' | '));
  ok('7 model: three-spool shaft list is two shafts', t3.engine.n.length === 2);
  ok('7 model: model card says what it leaves out (a third spool)', DATA.MODELS.cycle.leaves.some(l => /third spool/i.test(l)));
  ok('7 model: model card states the validation as numbers', /0\.7 %/.test(DATA.MODELS.cycle.trust) && /2\.2 %/.test(DATA.MODELS.cycle.trust));
  const asm = (r.models && r.models.cycle && r.models.cycle.assumesPhysics) || [];
  ok('7 model: no "exact for the stated inputs" claim', !asm.some(a => /exact for the stated inputs/i.test(a)) && !JSON.stringify(DATA.MODELS).includes('exact for the stated'));
  /* warnings: plain titles of at most five words, never cut */
  const all = [];
  for (const id of PRESETS) for (const c of ['takeoff', 'cruise', 'super']) for (const th of [1, 0.4]) { const q = run(id, c, { 'cond.throttle': th }); for (const w of q.warnings) all.push(w); }
  const long = all.filter(w => w.title.split(/\s+/).length > 5 || /…/.test(w.title) || /=|\(/.test(w.title));
  ok('7 warnings: every title is at most five plain words', long.length === 0, [...new Set(long.map(w => w.title))].join(' | '));
  const jargon = all.filter(w => /theta break|phi_|psi =|core\/bypass/.test(w.text));
  ok('7 warnings: the plain sentence carries no jargon (it lives under Detail)', jargon.length === 0, [...new Set(jargon.map(w => w.text))].slice(0, 3).join(' | '));
  ok('7 warnings: notes (single spool, ram heating) are not counted as warnings', !all.some(w => /single spool|ram heating/i.test(w.title + w.text)));
}

/* ---- 8. throttle: turbine entry and thrust rise with throttle; blow-out only when the flame goes out ---- */
if (hasCore) for (const id of PRESETS) for (const c of ['takeoff', 'cruise']) {
  let pT4 = -1e9, pF = -1e9, mono = true, flameOK = true, msg = [];
  for (const th of [0.2, 0.4, 0.6, 0.8, 1]) {
    const r = run(id, c, { 'cond.throttle': th });
    if (!r.ok) { if (r.fail && r.fail.id === 'blowout') { flameOK = false; msg.push(th + ': blew out'); } continue; }
    if (r.engine.t4 < pT4 - 0.5 || r.engine.thrust < pF - 0.01) { mono = false; msg.push(`${th}: T4 ${fmt(r.engine.t4)} F ${fmt(r.engine.thrust)}`); }
    pT4 = r.engine.t4; pF = r.engine.thrust;
    if (r.warnings.some(w => w.id === 'blowout')) { flameOK = false; msg.push(th + ': blowout warning on a running engine'); }
  }
  ok(`8 throttle ${id} ${c}: turbine entry and thrust rise with throttle`, mono, msg.join('; '));
  ok(`8 throttle ${id} ${c}: the flame holds across the throttle range`, flameOK, msg.join('; '));
}
{
  /* a flame that does go out stops the engine: thrust collapses, the fail says why */
  const r = run('bizjet', 'takeoff', { 'comb.primaryAir': 85, 'comb.strategy': 'lean-premix' });
  const lean = run('airliner', 'takeoff', { 'comb.primaryAir': 85 });
  const out = [r, lean].find(q => q.parts.comb && q.parts.comb.blownOut);
  if (out) ok('8 blow-out: a blown-out flame is the failed state with no engine numbers', !out.ok && !out.engine && out.fail.id === 'blowout', out.fail && out.fail.text);
  const rig = design('airliner', 'takeoff'); rig.rig.comb = { linked: false, p3: 10, t3: 400, far: 0.004 };
  const rr = api.evaluate(rig);
  ok('8 blow-out: on the test rig only the rig goes out (engine keeps its numbers)', rr.parts.comb.blownOut ? rr.ok && rr.warnings.some(w => w.id === 'blowout') : true);
}

/* ---- 13. the fan map tile and its chart are one number ---- */
for (const id of ['airliner', 'geared', 'fighter']) {
  const r = run(id, 'takeoff'), f = r.parts.fan;
  within(`13 map ${id}: chart operating point = tile pressure ratio`, Math.abs(f.map.op.pr - f.pr), 0, 1e-6);
}
{
  const d = design('airliner', 'takeoff'); d.rig.blade = { linked: false, speed: 90, flow: 95 };
  const f = api.evaluate(d).parts.fan;
  within('13 map: also on the test rig', Math.abs(f.map.op.pr - f.pr), 0, 1e-6);
}

/* ---- 19. why did this change: causes, not symptoms ---- */
{
  const a = api.evaluate(design('airliner', 'takeoff')), b = api.evaluate(design('airliner', 'takeoff', { 'arch.bpr': 5 }));
  const ch = api.whyChain(a, b, ['arch.bpr']);
  ok('19 why: leads with the control you moved', ch && /^Bypass ratio 9(\.0)? → 5(\.0)?/.test(ch[0]), ch && ch[0]);
  ok('19 why: says how it acts (the fan / air round the core)', ch && /air goes round the core/.test(ch[1]), ch && ch[1]);
  ok('19 why: names the jet speed', ch && ch.some(s => /jet speed/.test(s)), ch && ch.join(' / '));
  ok('19 why: ends with the result', ch && /fuel per thrust rose/.test(ch[ch.length - 1]), ch && ch[ch.length - 1]);
  ok('19 why: sentence case on every line', ch && ch.every(s => s[0] === s[0].toUpperCase()));
  const c2 = api.whyChain(a, api.evaluate(design('airliner', 'takeoff', { 'cond.throttle': 0.6 })), ['cond.throttle']);
  ok('19 why: throttle chain names turbine entry', c2 && c2.some(s => /Turbine entry fell/.test(s)), c2 && c2.join(' / '));
}

/* ---- missions: E4 requires no warnings and is reachable; E1 is reachable ---- */
{
  const M = id => DATA.MISSIONS.find(m => m.id === id);
  const rbC = {}; function rb0(d) { const k = JSON.stringify(d); return rbC[k] || (rbC[k] = api.evaluate(d)); }
  const e4 = M('E4'), base = design('early', 'takeoff'), r0 = api.evaluate(base), s = {};
  e4.start(r0, base, s);
  const good = clone(base); Object.assign(good.arch, { tech: 2025, t4: 1450, opr: 8, bpr: 6, spools: 2 }); good.arch.stages.lpt = 1;
  const rg = api.evaluate(good), ctx = { changedCount: SL.changedCount };
  ok('E4 mission: a six-control modernisation with no warnings passes', e4.check(rg, good, s, ctx), `tsfc ${fmt(rg.engine && rg.engine.tsfc)} vs ${fmt(s.tsfc)}, ${rg.warnings.map(w => w.title).join(', ')}`);
  const bad = clone(good); bad.arch.tech = 1945;
  ok('E4 mission: that design is 40 % better but shows a warning without the technology year', rb0(bad).engine.tsfc <= 0.6 * s.tsfc && rb0(bad).warnings.some(w => w.kind === 'physics'));
  const rb = rb0(bad);
  ok('E4 mission: the same gain with a physical warning does not pass', !e4.check(rb, bad, s, ctx), rb.warnings.map(w => w.title).join(', '));
  const seven = clone(good); seven.arch.flow = base.arch.flow * 1.2;
  ok('E4 mission: a seventh control does not pass', !e4.check(api.evaluate(seven), seven, s, ctx));
  ok('E4 mission: goal says "with no warnings"', /no warnings/.test(e4.goal));
  const e1 = M('E1'), d1 = design('airliner', 'takeoff', { 'arch.bpr': 1 }), r1 = api.evaluate(d1), s1 = {}; e1.start(r1, d1, s1);
  const d10 = design('airliner', 'takeoff', { 'arch.bpr': 10 });
  ok('E1 mission: bypass 1 -> 10 passes', e1.check(api.evaluate(d10), d10, s1));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
