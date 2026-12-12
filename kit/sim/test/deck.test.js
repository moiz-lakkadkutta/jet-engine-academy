#!/usr/bin/env node
/* The engine deck (kit/sim/deck.js, deck-migrate.js, registry.js): the standard ESN 011 deck from JetRef, canonical
   encoding and exact round trip (fields and core results), and every hardening case of docs/designs/engine-deck.md §2:
   damaged link, bad checksum, newer version, older version migrated, prototype key, over 8 KB, out-of-range clamp
   with a named notice, unknown and non-finite fields, unsupported engine type, load order and storage keys.
   Usage: node kit/sim/test/deck.test.js   (prints "N passed, M failed"; exits 1 on a failure) */
'use strict';
const JetTest = require('../../test/harness.js');
const D = require('../deck.js'), M = require('../deck-migrate.js'), Reg = require('../registry.js'), JetRef = require('../../reference/reference.js');
const Sim = require('../../../simulator/core/engine-sim.js');
const t = JetTest.suite('JetDeck');
const B = D._bytes;
const enc = obj => { const b = B.utf8(JSON.stringify(obj)); return `${B.b64url(b)}.${B.crc32(b)}`; };   // raw, not canonical
const plain = d => JSON.parse(JSON.stringify(d));
const fakeStorage = (init = {}, throws = false) => { const m = new Map(Object.entries(init)); return { m, getItem: k => { if (throws) throw new Error('blocked'); return m.has(k) ? m.get(k) : null; }, setItem: (k, v) => { if (throws) throw new Error('blocked'); m.set(k, String(v)); } }; };

/* ---- bytes */
t.ok('CRC-32 of "123456789" is cbf43926 (IEEE check value)', B.crc32(B.utf8('123456789')) === 'cbf43926');
t.ok('base64url round trip of every length 0..20 and non-ASCII text', (() => { for (let n = 0; n <= 20; n++) { const s = 'é'.repeat(n) + 'x'.repeat(n % 3); const b = B.utf8(s); const r = B.unb64url(B.b64url(b)); if (!r || new TextDecoder().decode(r) !== s) return false; } return true; })());
t.ok('base64url rejects padding, + and / and stray low bits', B.unb64url('YQ==') === null && B.unb64url('a+b/') === null && B.unb64url('YR') === null);

/* ---- the standard ESN 011 deck */
const d0 = D.defaultDeck(), F = Reg.deckFields();
t.ok('default deck: v 1, arch turbofan2s, ESN 011', d0.v === 1 && d0.arch === 'turbofan2s' && d0.esn === '011' && d0.name === 'ESN 011');
t.ok('default deck: every registry field present, in registry order', JSON.stringify(Object.keys(d0.design)) === JSON.stringify(F.design.map(f => f.key)) && JSON.stringify(Object.keys(d0.cal)) === JSON.stringify(F.cal.map(f => f.key)) && Object.keys(d0.rated).join() === 'Fn_SLS_N');
for (const [k, ref] of [['alt_m', 'esn011.takeoff.alt'], ['mach', 'esn011.takeoff.M'], ['W_kgps', 'esn011.takeoff.W2'], ['BPR', 'esn011.takeoff.BPR'], ['FPR', 'esn011.takeoff.FPR'], ['OPR', 'esn011.takeoff.OPR'], ['T4_K', 'esn011.takeoff.T4'], ['N1_rpm', 'esn011.takeoff.N1'], ['N2_rpm', 'esn011.takeoff.N2'], ['PRbooster', 'esn011.takeoff.PRboost'], ['effFan', 'esn011.design.eFan'], ['effHPC', 'esn011.design.eHPC'], ['bleedCool_NGV', 'esn011.design.coolNGV'], ['limT4_K', 'esn011.takeoff.T4']])
  t.ok(`default deck design.${k} = JetRef ${ref} (${JetRef.get(ref)})`, d0.design[k] === Reg.round(JetRef.get(ref), Reg.field('design.' + k).precision));
t.ok('default deck design.dPburner = 1 - JetRef esn011.design.piBurner', d0.design.dPburner === Reg.round(1 - JetRef.get('esn011.design.piBurner'), 4));
t.ok('default deck cal is uncalibrated (all 0)', F.cal.every(f => d0.cal[f.key] === 0));
t.ok('default deck: every value inside its registry range', ['design', 'rated', 'cal'].every(b => F[b].every(f => d0[b][f.key] >= f.min && d0[b][f.key] <= f.max)));
t.ok('default deck spec passes the core range check', Sim.checkSpec(Reg.deckToSpec(d0)).length === 0, JSON.stringify(Sim.checkSpec(Reg.deckToSpec(d0))));
const eng0 = Sim.design(Reg.deckToSpec(d0)), dp0 = eng0.designPoint;
t.ok('default deck designs on the core at take-off (sea level, static)', dp0.converged && dp0.op.alt_m === 0 && dp0.op.mach === 0);
t.rel('core design-point thrust vs the tree model take-off (JetRef esn011.takeoff.Fn, kN), within 0.5 %', dp0.Fn_N / 1000, JetRef.get('esn011.takeoff.Fn'), 0.005);
t.rel('core design-point TSFC vs the tree model take-off (JetRef esn011.takeoff.TSFC), within 0.5 %', dp0.TSFC_mgNs, JetRef.get('esn011.takeoff.TSFC'), 0.005);
const cr0 = eng0.run({ alt_m: JetRef.get('esn011.cruise.alt'), mach: JetRef.get('esn011.cruise.M'), control: { mode: 'T4', value: JetRef.get('esn011.cruise.T4') } });
t.near('core OPR = deck OPR (hpc.PR derived through fan root, booster and duct)', dp0.OPR, d0.design.OPR, 1e-6);
t.near('core BPR = deck BPR', dp0.BPR, d0.design.BPR, 1e-9);
t.rel('core cruise off-design (T4 = esn011.cruise.T4) net thrust vs the tree model, within 2.5 %', cr0.Fn_N / 1000, JetRef.get('esn011.cruise.Fn'), 0.025);
t.rel('core cruise off-design TSFC vs the tree model, within 2.5 %', cr0.TSFC_mgNs, JetRef.get('esn011.cruise.TSFC'), 0.025);
const r0 = D.rate(d0);
t.ok(`rated.Fn_SLS_N is the core SLS rating of the frozen design (${d0.rated.Fn_SLS_N} N, limited by ${r0.binding})`, r0.Fn_SLS_N === d0.rated.Fn_SLS_N && d0.rated.Fn_SLS_N > 1e5);
t.ok('the standard deck rating is limited by turbine temperature (T4), as the tree model take-off is', r0.binding === 'turbine temperature', r0.binding);
t.rel('rated.Fn_SLS_N vs the tree model take-off thrust, within 0.5 %', d0.rated.Fn_SLS_N / 1000, JetRef.get('esn011.takeoff.Fn'), 0.005);

/* ---- canonical encoding, exact round trip */
const s0 = D.encode(d0), back = D.decode(s0);
t.ok(`default deck encodes to ${s0.length + 6} characters with #deck= (limit ${D.MAX_CHARS})`, s0.length + 6 < D.MAX_CHARS);
t.ok('round trip: decode(encode(deck)) equals the deck, field for field, no notices', back.ok && back.notices.length === 0 && JSON.stringify(plain(back.deck)) === JSON.stringify(plain(d0)));
t.ok('round trip: encode(decode(s)) === s', D.encode(back.deck) === s0);
t.ok('round trip: the decoded deck gives identical core results (design point and SLS rating)', (() => {
  const e1 = Sim.design(Reg.deckToSpec(back.deck)), a = e1.designPoint, b = dp0;
  const ra = e1.run(Object.assign({}, Reg.RATED_OP)), rb = Sim.design(Reg.deckToSpec(d0)).run(Object.assign({}, Reg.RATED_OP)); // fresh engine: a warm start from another point moves the last digits
  return a.Fn_N === b.Fn_N && a.Wf_kgps === b.Wf_kgps && a.stations['4'].Tt === b.stations['4'].Tt && ra.Fn_N === rb.Fn_N && ra.Wf_kgps === rb.Wf_kgps;
})());
t.ok('canonical: numbers beyond a field\'s precision are stored at it, and a second round trip changes nothing', (() => {
  const x = plain(d0); x.design.BPR = 10.4837545841; x.design.effFan = 0.91512345; x.cal.dEffFan = -0.0123456; x.name = 'My engine';
  const s1 = D.encode(D.decode(enc(x)).deck), r = D.decode(s1);
  return r.ok && r.deck.design.BPR === 10.484 && r.deck.design.effFan === 0.9151 && r.deck.cal.dEffFan === -0.0123 && D.encode(r.deck) === s1 && r.deck.name === 'My engine';
})());
t.ok('round trip of 50 random in-range decks is exact', (() => {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 50; i++) {
    const x = plain(d0);
    for (const b of ['design', 'rated', 'cal']) for (const f of F[b]) x[b][f.key] = f.min + rnd() * (f.max - f.min);
    const c = D.decode(enc(x)); if (!c.ok || c.notices.length) return false;
    const s = D.encode(c.deck), c2 = D.decode(s); if (!c2.ok || D.encode(c2.deck) !== s || JSON.stringify(plain(c2.deck)) !== JSON.stringify(plain(c.deck))) return false;
  }
  return true;
})());

/* ---- hardening */
const damaged = r => !r.ok && r.code === 'damaged' && r.notices.length === 1 && r.notices[0].text === D.MSG.damaged;
t.ok('damaged link: truncated', damaged(D.decode(s0.slice(0, 200))));
t.ok('damaged link: one character changed in the payload', damaged(D.decode((s0[10] === 'A' ? 'B' : 'A') ? s0.slice(0, 10) + (s0[10] === 'A' ? 'B' : 'A') + s0.slice(11) : s0)));
t.ok('damaged link: not base64url', damaged(D.decode('eyJ2Ijox*fQ.12345678')) && damaged(D.decode('no-dot-here')));
t.ok('damaged link: empty, or not a string', damaged(D.decode('')) && damaged(D.decode(null)));
t.ok('damaged link: base64url of something that is not JSON', damaged(D.decode((() => { const b = B.utf8('not json {'); return `${B.b64url(b)}.${B.crc32(b)}`; })())));
t.ok('damaged link: JSON that is not a deck (no design block, an array, v not an integer)', damaged(D.decode(enc({ v: 1, arch: 'turbofan2s' }))) && damaged(D.decode(enc([1, 2]))) && damaged(D.decode(enc(Object.assign(plain(d0), { v: '1' })))));
t.ok('bad checksum: rejected with the damaged message', (() => { const bad = s0.slice(0, -1) + (s0.slice(-1) === '0' ? '1' : '0'); const r = D.decode(bad); return damaged(r) && r.reason === 'checksum'; })());
t.ok('newer version: rejected with the newer-version message', (() => { const r = D.decode(enc(Object.assign(plain(d0), { v: D.CURRENT + 1 }))); return !r.ok && r.code === 'newer' && r.notices[0].text === D.MSG.newer; })());
t.ok('older version (v0, no cal block): migrated, notice names the fields that got defaults', (() => {
  const v0 = plain(d0); v0.v = 0; delete v0.cal;
  const r = D.decode(enc(v0));
  return r.ok && r.migratedFrom === 0 && r.deck.v === 1 && F.cal.every(f => r.deck.cal[f.key] === 0) && r.notices.length === 1 && r.notices[0].code === 'older'
    && r.notices[0].text === 'This engine was made with an older version of the course. These fields got default values: cal.dEffFan, cal.dBleedHPT, cal.dPburner, cal.dFlowFan, cal.dAreaBypass.'
    && JSON.stringify(plain(r.deck.design)) === JSON.stringify(plain(d0.design));
})());
t.ok('migration step 0 -> 1 on its own: version 1, cal zeros, input not mutated', (() => { const v0 = Object.assign(Object.create(null), { v: 0, arch: 'turbofan2s', design: {} }); const r = M.STEPS[0](v0); return r.deck.v === 1 && v0.v === 0 && v0.cal === undefined && r.defaulted.length === 5 && r.deck.cal.dEffFan === 0; })());
t.ok('migrate(): a current deck passes through untouched; an unknown version throws', (() => { const r = M.migrate({ v: 1 }); let threw = false; try { M.migrate({ v: 9 }); } catch (e) { threw = true; } return r.defaulted.length === 0 && threw; })());
t.ok('every version below CURRENT has a step', Array.from({ length: M.CURRENT }, (_, i) => typeof M.STEPS[i] === 'function').every(Boolean));
for (const key of ['__proto__', 'constructor', 'prototype']) {
  t.ok(`prototype key "${key}" in the design block: rejected as damaged, Object.prototype untouched`, (() => {
    const text = JSON.stringify(plain(d0)).replace('"design":{', `"design":{"${key}":{"polluted":1},`);
    const b = B.utf8(text), r = D.decode(`${B.b64url(b)}.${B.crc32(b)}`);
    return damaged(r) && r.reason === 'key' && ({}).polluted === undefined;
  })());
}
t.ok('prototype key at the top level: rejected', (() => { const b = B.utf8('{"__proto__":{"v":1},"v":1,"arch":"turbofan2s","design":{}}'); return damaged(D.decode(`${B.b64url(b)}.${B.crc32(b)}`)); })());
t.ok('over 8 KB: rejected before decoding (size)', (() => { const r = D.decode('A'.repeat(D.MAX_CHARS) + '.00000000'); return damaged(r) && r.reason === 'size'; })());
t.ok('over 8 KB by a valid-looking padded deck (a long name): rejected', (() => { const x = plain(d0); x.pad = 'x'.repeat(7000); const s = enc(x); return s.length > D.MAX_CHARS && damaged(D.decode(s)); })());
t.ok('out of range: clamped, one notice naming the field and both values', (() => {
  const x = plain(d0); x.design.T4_K = 2400; x.design.effFan = 0.5; x.cal.dEffFan = 0.2;
  const r = D.decode(enc(x)), n = r.notices.filter(q => q.code === 'clamp');
  return r.ok && r.deck.design.T4_K === 2000 && r.deck.design.effFan === 0.7 && r.deck.cal.dEffFan === 0.03 && n.length === 3
    && n[0].text === 'Design T4 (burner exit) was 2,400 K; set to 2,000 K, the nearest allowed value.'
    && n[1].text === 'Fan efficiency (polytropic) was 0.5; set to 0.7, the nearest allowed value.'
    && n[2].text === 'Fan efficiency was 0.2; set to 0.03, the nearest allowed value.';
})());
t.ok('unknown field: dropped, named; unknown top-level key too', (() => {
  const x = plain(d0); x.design.warpDrive = 9; x.extra = 1;
  const r = D.decode(enc(x)), texts = r.notices.map(q => q.text);
  return r.ok && r.deck.design.warpDrive === undefined && r.deck.extra === undefined && texts.includes('design.warpDrive was not recognised and was left out.') && texts.includes('extra was not recognised and was left out.');
})());
t.ok('non-finite field (1e999 parses to Infinity) and a string number: dropped, named, given the default', (() => {
  const text = JSON.stringify(plain(d0)).replace(/"BPR":[0-9.]+/, '"BPR":1e999').replace(/"FPR":[0-9.]+/, '"FPR":"1.5"');
  const b = B.utf8(text), r = D.decode(`${B.b64url(b)}.${B.crc32(b)}`), texts = r.notices.map(q => q.text);
  return r.ok && r.deck.design.BPR === d0.design.BPR && r.deck.design.FPR === d0.design.FPR && texts.includes('design.BPR was not recognised and was left out.') && texts.includes('design.FPR was not recognised and was left out.')
    && texts.some(x => x.startsWith('This engine was missing some fields. These fields got default values: design.BPR, design.FPR'));
})());
t.ok('a missing rated block is computed from this engine\'s design, not copied from ESN 011', (() => {
  const x = plain(d0); delete x.rated; x.design.W_kgps = 300;
  const r = D.decode(enc(x)); return r.ok && r.deck.rated.Fn_SLS_N !== d0.rated.Fn_SLS_N && Math.abs(r.deck.rated.Fn_SLS_N / d0.rated.Fn_SLS_N - 300 / 1060) < 0.02;
})());
t.ok('a bad name or ESN: dropped and defaulted, never written as markup', (() => { const x = plain(d0); x.name = '<img src=x onerror=alert(1)>'; x.esn = 7; const r = D.decode(enc(x)); return r.ok && r.deck.name === 'ESN 011' && r.deck.esn === '011'; })());
t.ok('unsupported engine type: "This engine type opens in the Workbench." and no deck', (() => { const r = D.decode(enc(Object.assign(plain(d0), { arch: 'turbojet' }))); return !r.ok && r.code === 'arch' && r.notices[0].text === D.MSG.arch && r.arch === 'turbojet'; })());

/* ---- fragment, storage, load order */
t.ok('readHash reads #jp=...&deck=...; withDeck keeps jp in place', (() => { const h = D.withDeck('#jp=abc&x=1', d0), p = D.readHash(h); return p.jp === 'abc' && p.x === '1' && p.deck === s0 && h.startsWith('#jp=abc&x=1&deck='); })());
t.ok('fragment() is deck=<encoded>', D.fragment(d0) === 'deck=' + s0);
const mine = (() => { const x = plain(d0); x.name = 'My engine'; x.design.BPR = 9.5; return D.decode(enc(x)).deck; })(), sMine = D.encode(mine);
t.ok('load: no fragment, no storage -> standard ESN 011 (source default)', (() => { const r = D.load({ hash: '', storage: fakeStorage() }); return r.source === 'default' && D.equal(r.deck, d0) && r.notices.length === 0; })());
t.ok('load: stored deck wins over default (key jet-deck)', (() => { const r = D.load({ hash: '#jp=1', storage: fakeStorage({ 'jet-deck': sMine }) }); return D.STORE_KEY === 'jet-deck' && r.source === 'stored' && D.equal(r.deck, mine); })());
t.ok('load: fragment wins over stored; fragment deck stored; replaced deck moves to jet-deck-previous', (() => {
  const st = fakeStorage({ 'jet-deck': s0 }), r = D.load({ hash: '#jp=1&deck=' + sMine, storage: st });
  return r.source === 'fragment' && D.equal(r.deck, mine) && st.m.get('jet-deck') === sMine && st.m.get('jet-deck-previous') === s0 && D.STORE_PREVIOUS === 'jet-deck-previous' && D.equal(D.previous(st), d0);
})());
t.ok('load: the same fragment twice does not overwrite the previous engine', (() => { const st = fakeStorage({ 'jet-deck': s0 }); D.load({ hash: '#deck=' + sMine, storage: st }); D.load({ hash: '#deck=' + sMine, storage: st }); return st.m.get('jet-deck-previous') === s0; })());
t.ok('load: damaged fragment -> standard ESN 011 with the damaged message; storage untouched', (() => { const st = fakeStorage({ 'jet-deck': sMine }), r = D.load({ hash: '#deck=garbage', storage: st }); return r.source === 'default' && D.equal(r.deck, d0) && r.notices[0].text === D.MSG.damaged && st.m.get('jet-deck') === sMine && !st.m.has('jet-deck-previous'); })());
t.ok('load: unsupported engine type -> default deck plus a link to the Workbench carrying the same deck', (() => { const s = enc(Object.assign(plain(d0), { arch: 'ramjet' })), r = D.load({ hash: '#deck=' + s, storage: fakeStorage() }); return r.source === 'default' && r.link && r.link.path === 'simulator/workbench/index.html' && r.link.hash === '#deck=' + s; })());
t.ok('load: storage that throws (private mode) still loads the fragment', (() => { const r = D.load({ hash: '#deck=' + sMine, storage: fakeStorage({}, true) }); return r.source === 'fragment' && D.equal(r.deck, mine); })());
t.ok('load: a damaged stored deck loads the default with the message, and is left in storage', (() => { const st = fakeStorage({ 'jet-deck': 'zzz' }), r = D.load({ storage: st }); return r.source === 'default' && r.notices[0].text === D.MSG.damaged && st.m.get('jet-deck') === 'zzz'; })());

/* ---- calibration */
const cal = D.withCal(d0, { dEffFan: -0.01, dBleedHPT: 0.005, dPburner: 0.01 });
t.ok('withCal writes only the cal block (design and rated unchanged)', JSON.stringify(plain(cal.design)) === JSON.stringify(plain(d0.design)) && cal.rated.Fn_SLS_N === d0.rated.Fn_SLS_N && cal.cal.dEffFan === -0.01);
t.ok('cal feeds core health: fan.dEff, cooling.extra, burner.dPqP', (() => { const h = Reg.deckHealth(cal); return h.fan.dEff === -0.01 && h.cooling.extra === 0.005 && h.burner.dPqP === 0.01 && Object.keys(Reg.deckHealth(d0)).length === 0; })());
t.ok('a calibrated deck burns more fuel at the same thrust on the core (worse fan, more bleed, more loss)', (() => {
  const op = { alt_m: 0, mach: 0, control: { mode: 'Fn', value: 0.85 * d0.rated.Fn_SLS_N } };
  const a = eng0.run(op), b = eng0.run(Object.assign({}, op, { health: Reg.deckHealth(cal) }));
  return a.converged && b.converged && b.Wf_kgps > a.Wf_kgps;
})());
t.ok('withCal clamps a calibration past its registry range', D.withCal(d0, { dBleedHPT: 0.5 }).cal.dBleedHPT === Reg.field('cal.dBleedHPT').max);

/* fromDesign: a learner's engine from another page (module 03 "Freeze your cycle") */
{
  const L = require('../../../modules/03-cycle-and-performance/_build/src/cyc.js'), FZ = require('../../../modules/03-cycle-and-performance/_build/src/freeze.js');
  for (const k of ['cfm', 'leap', 'gtf', 'ge90']) {
    const f = FZ.fields(L.CYC, L.CYC.designPreset(k)), r = f.ok && D.fromDesign(f.design, { name: 'My engine (Cycle)' });
    t.ok(`fromDesign: module 03 preset ${k} freezes with no notice, rated by T4, within 5 % of module 03's own take-off thrust`, !!(r && r.ok && r.notices.length === 0 && D.rate(r.deck).binding === 'turbine temperature' && Math.abs(r.deck.rated.Fn_SLS_N / f.takeoff.Fn_N - 1) < 0.05), r && r.ok ? `${r.deck.rated.Fn_SLS_N} vs ${Math.round(f.takeoff.Fn_N)}` : 'not ok');
  }
  t.ok('fromDesign: a mixed-exhaust cycle is refused with a message', (() => { const f = FZ.fields(L.CYC, L.CYC.designPreset('f135')); return !f.ok && /mixed exhaust/.test(f.why); })());
  t.ok('fromDesign: out of range is clamped with the named notice', (() => { const r = D.fromDesign({ BPR: 40 }); return r.ok && r.deck.design.BPR === 20 && r.notices.length === 1 && r.notices[0].text === 'Bypass ratio was 40; set to 20, the nearest allowed value.'; })());
  t.ok('fromDesign: the standard deck is not changed by it', D.defaultDeck().rated.Fn_SLS_N === d0.rated.Fn_SLS_N);
  t.ok('fromDesign: the frozen deck round-trips exactly', (() => { const f = FZ.fields(L.CYC, L.CYC.designPreset('cfm')), r = D.fromDesign(f.design), b = D.decode(D.encode(r.deck)); return b.ok && b.notices.length === 0 && D.encode(b.deck) === D.encode(r.deck); })());
}
const r = t.done(process.argv.includes('-v'));
if (r.failed) r.fail.forEach(x => console.log('FAIL ' + x));
console.log(`JetDeck: ${r.passed} passed, ${r.failed} failed`);
process.exitCode = r.failed ? 1 : 0;
