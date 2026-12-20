#!/usr/bin/env node
/* Jet Engine Academy · JetRef generator and drift test
   kit/reference/reference-engine.json is the one table of reference numbers every page reads (through
   kit/reference/reference.js, global JetRef). It has two halves:
     model       ESN 011's take-off and cruise tables, computed here from knowledge-tree/src/physics-model.js
                 (owner gate g3a: the tree model's buildTable/run output is canonical). Each carries `sig`, the
                 number of significant figures it is stored to.
     cited and   kit/reference/reference-cited.json, kept by hand: comparator engines from type certificates and
     convention  the ICAO emissions databank (kind "cited"), and constants that follow kit/physics/gas.js
                 (kind "convention").
   The generator also writes the same data into kit/reference/reference.js between its DATA markers, so a page
   that inlines reference.js (data-inline) carries the table with it.

   Usage:
     node tools/reference.mjs           regenerate reference-engine.json and the data block in reference.js
     node tools/reference.mjs --check   drift test (writes nothing): recompute the model entries and compare them,
                                        exactly after rounding to each key's sig; every value has a source; no
                                        orphan or missing keys; cited values are numbers or explicitly PENDING;
                                        conventions equal JetGas, or (esn011.design.*) carry a derivation note and a
                                        GLOSSARY.md entry; reference.js carries the same data.
*/
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const P = p => resolve(ROOT, p);
const OUT = 'kit/reference/reference-engine.json', CITED = 'kit/reference/reference-cited.json', JS = 'kit/reference/reference.js';
const REGEN = 'node tools/reference.mjs';
const KINDS = new Set(['model', 'cited', 'convention']);

export const round = (x, sig) => Number(Number(x).toPrecision(sig));

/* ---------------------------------------------------------------- the model half (ESN 011) */
const MODEL_FILE = 'knowledge-tree/src/physics-model.js';
/* [symbol, unit, sig, read(point), field] for both conditions */
const PERF = [
  ['Fn', 'kN', 4, p => p.perf.F / 1000, 'perf.F / 1000'],
  ['TSFC', 'g/(kN·s)', 4, p => p.perf.tsfc, 'perf.tsfc'],
  ['TSFC_lbh', 'lb/(lbf·h)', 3, p => p.perf.tsfc * 3600 * 9.80665 / 1e6, 'perf.tsfc × 3600 × 9.80665 / 1e6'],
  ['BPR', '-', 4, p => p.perf.bpr, 'perf.bpr'],
  ['FPR', '-', 4, p => p.perf.fpr, 'perf.fpr (bypass side, 2 to 13)'],
  ['OPR', '-', 4, p => p.perf.opr, 'perf.opr (Pt3 / Pt2)'],
  ['T3', 'K', 5, p => p.st['3'].T, "st['3'].T (Tt3)"],
  ['P3', 'kPa', 4, p => p.st['3'].P / 1000, "st['3'].P / 1000 (Pt3)"],
  ['T4', 'K', 5, p => p.perf.T4, 'perf.T4 (Tt4, combustor exit)'],
  ['T41', 'K', 5, p => p.perf.T41, 'perf.T41 (HPT rotor inlet)'],
  ['T45', 'K', 5, p => p.perf.T45, 'perf.T45 (LPT inlet; the model\'s EGT)'],
  ['N1', 'rpm', 4, p => p.perf.N1, 'perf.N1'],
  ['N2', 'rpm', 4, p => p.perf.N2, 'perf.N2'],
  ['W2', 'kg/s', 4, p => p.perf.W2, 'perf.W2 (total airflow)'],
  ['Wf', 'kg/s', 4, p => p.perf.Wf, 'perf.Wf (fuel flow)'],
  /* the compression split at each condition (read by the default engine deck, kit/sim/deck.js) */
  ['FPRroot', '-', 4, p => p.st['21'].P / p.st['2'].P, "st['21'].P / st['2'].P (fan root, core side, 2 to 21)"],
  ['PRboost', '-', 4, p => p.st['24'].P / p.st['21'].P, "st['24'].P / st['21'].P (booster, 21 to 24)"],
  ['PRhpc', '-', 4, p => p.perf.piHPC, 'perf.piHPC (HP compressor, 25 to 3)']
];
/* ESN 011's hardware constants (BASE): efficiencies, losses, cooling and bleed fractions. They hold at every
   condition (the model's one part-speed droop term aside) and seed the default engine deck (kit/sim/deck.js).
   [symbol, unit, BASE key, what] */
const HARDWARE = [
  ['eFan', '-', 'eFan', 'fan polytropic efficiency, bypass side'], ['eBooster', '-', 'eBooster', 'booster polytropic efficiency'],
  ['eHPC', '-', 'eHPC', 'HP compressor polytropic efficiency'], ['eHPT', '-', 'eHPT', 'HP turbine polytropic efficiency'],
  ['eLPT', '-', 'eLPT', 'LP turbine polytropic efficiency'], ['piInlet', '-', 'piInlet', 'inlet total-pressure recovery'],
  ['piBypass', '-', 'piBypass', 'bypass duct total-pressure ratio (13 to 18)'], ['piICD', '-', 'piICD', 'inter-compressor duct total-pressure ratio (24 to 25)'],
  ['piBurner', '-', 'piBurner', 'combustor total-pressure ratio'], ['piITD', '-', 'piITD', 'inter-turbine duct total-pressure ratio (44 to 45)'],
  ['piTailpipe', '-', 'piTailpipe', 'tail pipe total-pressure ratio (5 to 8)'], ['etaBurner', '-', 'etaBurner', 'combustion efficiency'],
  ['etaMechHP', '-', 'etaMechHP', 'HP shaft mechanical efficiency'], ['etaMechLP', '-', 'etaMechLP', 'LP shaft mechanical efficiency'],
  ['coolNGV', '-', 'coolNGV', 'HPT vane cooling air, fraction of W25, rejoins before the rotor'], ['coolRotor', '-', 'coolRotor', 'HPT blade, disc and LPT cooling air, fraction of W25, rejoins after the HP rotor'],
  ['bleedCabin', '-', 'bleedCabin', 'customer bleed, fraction of W25'], ['powerOfftake', 'W', 'powerOfftake', 'HP shaft power offtake'],
  ['cvCore', '-', 'cvCore', 'core nozzle velocity coefficient'], ['cvBypass', '-', 'cvBypass', 'bypass nozzle velocity coefficient']
];
const CONDS = [
  ['takeoff', 'takeoff', 1, 'lever 1 (take-off, limited by gas temperature)'],
  ['cruise', 'cruise', 0.6, 'lever 0.60 (Cruise detent, T4cruise; not thrust-matched)']
];

export function computeModel() {
  delete require.cache[P(MODEL_FILE)];
  const J = require(P(MODEL_FILE));
  const eng = J.design(), out = {};
  const put = (key, unit, sig, raw, ref) => { out[key] = { value: round(raw, sig), unit, sig, source: { kind: 'model', ref } }; };
  for (const [cond, condKey, lever, how] of CONDS) {
    const c = J.CONDS[condKey], pt = J.run(eng, c, lever, J.buildTable(eng, c));
    if (!pt.ok) throw new Error(`${MODEL_FILE}: ${cond} point did not solve`);
    const at = `${MODEL_FILE} run(design(), CONDS.${condKey}, ${lever}, buildTable(design(), CONDS.${condKey})), ${how}`;
    put(`esn011.${cond}.alt`, 'm', 5, c.alt, `${MODEL_FILE} CONDS.${condKey}.alt`);
    put(`esn011.${cond}.M`, '-', 3, c.M, `${MODEL_FILE} CONDS.${condKey}.M`);
    for (const [sym, unit, sig, f, field] of PERF) put(`esn011.${cond}.${sym}`, unit, sig, f(pt), `${at}: ${field}`);
  }
  put('esn011.design.fanD', 'm', 3, 2 * J.BASE.fanTipR, `${MODEL_FILE} BASE.fanTipR × 2`);
  put('esn011.design.fanHubTip', '-', 2, J.BASE.fanHubTip, `${MODEL_FILE} BASE.fanHubTip (fan hub radius ÷ tip radius)`);
  for (const [sym, unit, key, what] of HARDWARE) put(`esn011.design.${sym}`, unit, 4, J.BASE[key], `${MODEL_FILE} BASE.${key} (${what})`);
  return out;
}

/* ---------------------------------------------------------------- merge */
export function generate() {
  const cited = JSON.parse(readFileSync(P(CITED), 'utf8'));
  const model = computeModel(), values = {};
  for (const k of Object.keys(cited.values)) if (model[k]) throw new Error(`${CITED}: ${k} is also a model key`);
  const all = Object.assign({}, model, cited.values);
  for (const k of Object.keys(all).sort()) values[k] = all[k];
  return {
    about: 'JetRef: the one table of reference numbers for Jet Engine Academy. Generated by node tools/reference.mjs from ' + MODEL_FILE + ' (kind "model") and kit/reference/reference-cited.json (kinds "cited" and "convention"). Do not edit by hand. Keys are <engine>.<condition>.<symbol>; constants are const.<name>. See kit/reference/GLOSSARY.md.',
    esn011: 'ESN 011 is the knowledge tree\'s 307 kN two-spool high-bypass turbofan (owner gate g5a). Named comparators: GEnx-1B67/P2 (same class) and CFM56-7B (narrowbody).',
    docs: cited.docs,
    values
  };
}

const stringify = o => JSON.stringify(o, null, 2) + '\n';
const BEGIN = '/* JETREF-DATA-BEGIN (generated by node tools/reference.mjs; do not edit) */', END = '/* JETREF-DATA-END */';
function jsWithData(js, data) {
  const a = js.indexOf(BEGIN), b = js.indexOf(END);
  if (a < 0 || b < a) throw new Error(`${JS}: data markers not found`);
  return js.slice(0, a) + BEGIN + '\n  const DATA = ' + JSON.stringify(data, null, 2).replace(/\n/g, '\n  ') + ';\n  ' + js.slice(b);
}
function dataInJs(js) {
  const a = js.indexOf(BEGIN), b = js.indexOf(END);
  if (a < 0 || b < a) return null;
  const body = js.slice(a + BEGIN.length, b).trim().replace(/^const DATA = /, '').replace(/;\s*$/, '');
  try { return JSON.parse(body); } catch (e) { return null; }
}

/* ---------------------------------------------------------------- drift test */
export function check() {
  let pass = 0, fail = 0;
  const bad = msg => { fail++; console.log('FAIL  ' + msg); };
  const ok = () => { pass++; };
  let stored, cited;
  try { stored = JSON.parse(readFileSync(P(OUT), 'utf8')); } catch (e) { bad(`${OUT} missing or not JSON (${e.message})`); return { pass, fail }; }
  cited = JSON.parse(readFileSync(P(CITED), 'utf8'));
  const model = computeModel(), sv = stored.values || {};
  const G = require(P('kit/physics/gas.js'));
  /* every value has a source of a known kind, a unit, and a number (or an explicit PENDING) */
  for (const [k, e] of Object.entries(sv)) {
    if (!e || !e.source || !KINDS.has(e.source.kind) || !e.source.ref) { bad(`${k}: no source, or source.kind/ref missing`); continue; }
    if (!e.unit) { bad(`${k}: no unit`); continue; }
    if (!/^(esn011|const|[a-z0-9_]+)\.[A-Za-z0-9_]+(\.[A-Za-z0-9_]+)?$/.test(k)) { bad(`${k}: key is not <engine>.<condition>.<symbol> or const.<name>`); continue; }
    if (e.value === null) {
      if (e.source.kind === 'cited' && /^PENDING: \S/.test(e.source.ref)) ok();
      else bad(`${k}: value is null but it is not a cited entry marked "PENDING: <what is needed>"`);
      continue;
    }
    if (typeof e.value !== 'number' || !isFinite(e.value)) { bad(`${k}: value is not a finite number`); continue; }
    if (e.source.kind === 'cited' && (!e.source.doc || !(stored.docs || {})[e.source.doc])) { bad(`${k}: cited value names no document in docs`); continue; }
    ok();
  }
  /* model entries: exactly equal after rounding to sig */
  for (const [k, m] of Object.entries(model)) {
    const s = sv[k];
    if (!s) { bad(`${k}: missing (the model computes it)`); continue; }
    if (s.source.kind !== 'model') { bad(`${k}: stored as ${s.source.kind}, model computes it`); continue; }
    if (s.sig !== m.sig || s.unit !== m.unit) { bad(`${k}: sig/unit ${s.sig} ${s.unit} vs ${m.sig} ${m.unit}`); continue; }
    if (round(s.value, s.sig) !== m.value || s.value !== m.value) { bad(`${k}: stored ${s.value}, model gives ${m.value} at ${m.sig} significant figures`); continue; }
    ok();
  }
  /* cited/convention entries: identical to reference-cited.json; no orphans */
  for (const [k, c] of Object.entries(cited.values)) {
    if (JSON.stringify(sv[k]) !== JSON.stringify(c)) bad(`${k}: differs from ${CITED}`); else ok();
  }
  for (const k of Object.keys(sv)) if (!model[k] && !cited.values[k]) bad(`${k}: orphan (neither the model nor ${CITED} makes it)`);
  for (const [k, e] of Object.entries(sv)) if (e.source && e.source.kind === 'model' && !model[k]) bad(`${k}: kind model but the model does not compute it`);
  if (JSON.stringify(stored.docs) !== JSON.stringify(cited.docs)) bad(`docs differ from ${CITED}`); else ok();
  /* conventions follow JetGas */
  const conv = { 'const.LHV': G.LHV / 1e6, 'const.R': G.R, 'const.cp_cold': G.COLD.cp, 'const.gamma_cold': G.COLD.gamma, 'const.cp_hot': G.HOT.cp, 'const.gamma_hot': G.HOT.gamma, 'const.rho_fuel': G.RHO_FUEL };
  for (const [k, v] of Object.entries(conv)) { if (!sv[k] || sv[k].value !== v) bad(`${k}: ${sv[k] && sv[k].value} but JetGas has ${v}`); else ok(); }
  /* a convention is either a JetGas constant (above) or an ESN 011 design value no public source gives (Lane 2b, owner
     decision 2026-12-20): that one must say how it was derived (source.note) and point to its GLOSSARY.md entry, which
     must exist */
  const glossary = readFileSync(P('kit/reference/GLOSSARY.md'), 'utf8');
  for (const [k, e] of Object.entries(sv)) {
    if (!e.source || e.source.kind !== 'convention' || k in conv) continue;
    const anchor = (/^GLOSSARY\.md#([a-z0-9-]+)/.exec(e.source.ref) || [])[1];
    if (!/^esn011\.design\./.test(k)) bad(`${k}: convention not tied to JetGas in tools/reference.mjs`);
    else if (!e.source.note || e.source.note.length < 40) bad(`${k}: an ESN 011 convention must say how it was derived (source.note)`);
    else if (!anchor || !glossary.includes(`{#${anchor}}`)) bad(`${k}: an ESN 011 convention must point to a GLOSSARY.md entry (ref "GLOSSARY.md#<anchor>")`);
    else if (!glossary.includes('`' + k + '`')) bad(`${k}: GLOSSARY.md does not list it`);
    else ok();
  }
  /* reference.js carries the same table */
  const inJs = dataInJs(readFileSync(P(JS), 'utf8'));
  if (JSON.stringify(inJs) !== JSON.stringify(stored)) bad(`${JS}: data block differs from ${OUT}`); else ok();
  /* the whole file is what the generator would write */
  if (fail === 0) { const fresh = generate(); if (stringify(fresh) !== readFileSync(P(OUT), 'utf8')) bad(`${OUT} is not byte-identical to a fresh generation`); else ok(); }
  return { pass, fail };
}

function main(argv) {
  if (argv.includes('--check')) {
    const { pass, fail } = check();
    if (fail) console.log(`JetRef drift: regenerate with \`${REGEN}\` (after checking why the model moved)`);
    console.log(`JetRef: ${pass} passed, ${fail} failed`);
    process.exitCode = fail ? 1 : 0;
    return;
  }
  const data = generate();
  writeFileSync(P(OUT), stringify(data));
  writeFileSync(P(JS), jsWithData(readFileSync(P(JS), 'utf8'), data));
  const n = Object.values(data.values).reduce((a, e) => (a[e.source.kind] = (a[e.source.kind] || 0) + 1, a), {});
  console.log(`wrote ${OUT} and the data block of ${JS}: ${Object.keys(data.values).length} keys (${Object.entries(n).map(([k, v]) => `${v} ${k}`).join(', ')})`);
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
