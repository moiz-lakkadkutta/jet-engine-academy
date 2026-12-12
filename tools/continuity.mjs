#!/usr/bin/env node
/* Jet Engine Academy · continuity check
   The continuity audit's scans (kit/reference/CONTINUITY-AUDIT-WIP.md, rules drafted in qa-work/reports/reference.md
   §4) as rules over every registered page's sources (page.json "sources"). The words, symbols, stations, units and
   reference numbers they check are settled in kit/reference/GLOSSARY.md; ESN 011 and comparator numbers come from
   JetRef (kit/reference/reference-engine.json), never from constants in this file.

   Two modes, per page:
     report  the page is listed in tools/continuity-baseline.json (pages not yet migrated). Its hit count per rule
             may fall but never rise above the baseline: drift can never grow.
     strict  the page is not in the baseline (a migrated page): any hit fails.
   The baseline is shrink-only. `--shrink` lowers counts to what the pages have now; it never
   raises a count or adds a page. Lanes never edit the baseline; the conductor removes a page's entry at its merge.

   Exceptions: a per-file allow-list below (ALLOW, each with a reason), and a per-line waiver comment
   `continuity-ok: R<n> <reason>` in the source.

   Usage:
     node tools/continuity.mjs                 check every page (report or strict), print a summary
     node tools/continuity.mjs --report [page] list every hit as file:line (all pages, or one page folder)
     node tools/continuity.mjs --shrink        lower the baseline to today's counts (never raises one)
     node tools/continuity.mjs --init          write the baseline from today's counts (only if none exists)
     node tools/continuity.mjs --self-test     run the rules against fixed sample lines
*/
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT, readRegistry, registeredPages } from './registry.mjs';
import { expand, globRe } from './page-hash.mjs';

const BASELINE = 'tools/continuity-baseline.json';
const REF = JSON.parse(readFileSync(join(ROOT, 'kit/reference/reference-engine.json'), 'utf8')).values;

/* ---------------------------------------------------------------- what is scanned */
const SCAN_EXT = /\.(html?|js|mjs)$/;
const SKIP = [/\.min\.js$/, /(^|\/)(test|tests|node_modules|_out|dist)\//, /\.md$/, /math-cache/];
/* per-file exceptions: [rule or '*', glob, reason] */
const ALLOW = [
  ['*', 'simulator/shape-lab/cycle-fallback.js', 'a copy of knowledge-tree/src/physics-model.js, which is checked once in its own folder'],
  ['*', 'knowledge-tree/source/src/01-physics.js', 'a copy of knowledge-tree/src/physics-model.js'],
  ['R3', 'simulator/core/**', 'NL/NH are the core API names (NL_rpm, NH_rpm); GLOSSARY.md lists them as aliases. The core is not a page'],
  ['R1', 'modules/05-turbomachinery/src/54a-py.js', 'a Python exercise in textbook notation; the page bridge note covers it'],
  ['R12', 'simulator/experimental/**', 'flies its own candidate engines by design (Act VII)'],
  ['R12', 'simulator/sandbox/**', 'the finale: the learner\'s own engine, ESN 001'],
  ['R12', 'simulator/transients/**', 'names its CFM56-7-size airliner and a fighter; checked by R11 instead']
];
const allowed = (rule, file) => ALLOW.some(([r, g]) => (r === '*' || r === rule) && globRe(g).test(file));

/* ---------------------------------------------------------------- helpers */
const num = s => Number(String(s).replace(/[,\u202f\u00a0 ]/g, ''));
/* is position i of the line inside a string literal or HTML text (where a learner could see it)? */
function visible(line, i) {
  const pre = line.slice(0, i);
  for (const q of ["'", '"', '`']) { const n = (pre.match(new RegExp(`(?<!\\\\)${q === '`' ? '`' : q}`, 'g')) || []).length; if (n % 2) return true; }
  const gt = pre.lastIndexOf('>'), lt = pre.lastIndexOf('<');
  return gt > lt;
}
const NUM = String.raw`(\d{1,3}(?:[,\u202f\u00a0]\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)`;
/* values of the reference keys with a prefix, converted to the unit asked for */
function refValues(prefix, unit) {
  const out = [];
  for (const [k, e] of Object.entries(REF)) {
    if (!k.startsWith(prefix) || e.value === null) continue;
    if (e.unit === unit) out.push(e.value);
    else if (unit === '°C' && e.unit === 'K') out.push(e.value - 273.15);
    else if (unit === 'K' && e.unit === '°C') out.push(e.value + 273.15);
  }
  return out;
}
const close = (x, vals) => vals.some(v => Math.abs(x - v) <= Math.max(0.006 * Math.abs(v), 0.5));
/* positions of a mention on a line; near(i) is true within `span` characters of one */
const mentions = (l, re, span) => { const at = [...l.matchAll(re)].map(m => m.index); return i => at.some(a => Math.abs(a - i) <= span); };
const unitOf = u => u === 'kN' ? 'kN' : u === 'rpm' ? 'rpm' : u === 'K' ? 'K' : '°C';

/* ---------------------------------------------------------------- rules
   Each rule: id, what, and line(text, file, ctx) -> number of hits on that line. visibleOnly: count only matches
   inside strings or HTML text. page(files) rules run once per page. */
const RULES = [
  { id: 'R1', what: 'stagnation T0x / p0x notation; use Tt / Pt (GLOSSARY #totals)', visibleOnly: true,
    re: /\bT0[1-9]\d?\b|T_\{0\d+\}|T₀[₀-₉]+|T<sub>0\d+<\/sub>|\b[pP]0[1-9]\d?\b|[pP]_\{0\d+\}|[pP]₀[₀-₉]+|[pP]<sub>0\d+<\/sub>/g },
  { id: 'R2', what: 'T0 used for a stagnation value; T0 is free-stream static (GLOSSARY #totals)',
    re: /T_0(?![0-9])|T₀(?![₀-₉])|T<sub>0<\/sub>/g, when: l => /stagnation|total temperature/i.test(l) },
  { id: 'R3', what: 'NL / NH on screen; use N1 / N2 (GLOSSARY #spools)', visibleOnly: true,
    re: /\bN[LH](?:_rpm)?\b|N<sub>[LH]<\/sub>|\bN_\{?[LH]\}?(?![A-Za-z])/g },
  { id: 'R4', what: 'kerosene LHV other than 43.1 MJ/kg (GLOSSARY #lhv)',
    line(l) {
      if (/SAF|HHV|higher heating|hydrogen|\bH2\b|methane|ammonia|ethanol|CEA|bio/i.test(l)) return 0;
      let n = 0;
      for (const m of l.matchAll(/\b(4\d(?:\.\d+)?)\s*MJ\s*\/\s*kg/g)) if (num(m[1]) !== 43.1) n++;
      if (/LHV|heat|fuel|\bq_?R\b/i.test(l)) for (const m of l.matchAll(/(?<![\d.])(4[2-5](?:\.\d+)?)e6\b/g)) if (num(m[1]) !== 43.1) n++;
      return n;
    } },
  { id: 'R5', what: 'TSFC unit spelled other than g/(kN·s) (GLOSSARY #tsfc)', visibleOnly: true,
    re: /mg\s*\/\s*\(?\s*N\s*(?:·|\/|\s)\s*s|g\s*\/\s*kN\s*\/\s*s|g\s*\/\s*\(\s*kN\s+s\s*\)|g\s*\/\s*kN\s*·\s*s|g\s*\/\s*kN\s+s\b/g },
  { id: 'R6', what: 'turbine/combustor temperature outside the course statement (GLOSSARY #t4)',
    line(l) {
      if (!/turbine|combustor|\bT_?t?4\b|\bTIT\b|\bTET\b|entry/i.test(l)) return 0;
      if (/CFM56|LEAP|GE90|Trent|GTF|PW\d|F1[0-9]{2}\b|J79|flame|adiabatic|melt|stoich/i.test(l)) return 0;
      const okK = [1873, 1873.15, 1870, 1773, 1772.6, 1770, 1500, 1900, 2000], okC = [1600, 1227, 1499, 1500 - 273];
      let n = 0;
      for (const m of l.matchAll(new RegExp(String.raw`\b(1[,\u202f\u00a0 ]?[5-9]\d\d(?:\.\d+)?)\s*(°C|K)\b`, 'g'))) {
        const v = num(m[1]);
        if (!(m[2] === 'K' ? okK : okC).some(o => Math.abs(o - v) < 3)) n++;
      }
      return n;
    } },
  { id: 'R7', what: 'K and °C pair that does not differ by 273.15',
    line(l) {
      let n = 0;
      for (const m of l.matchAll(new RegExp(NUM + String.raw`\s*K\s*\((?:about\s*|≈\s*)?` + NUM + String.raw`\s*°C\)`, 'g'))) if (Math.abs(num(m[1]) - num(m[2]) - 273.15) > 3) n++;
      for (const m of l.matchAll(new RegExp(NUM + String.raw`\s*°C\s*\((?:about\s*|≈\s*)?` + NUM + String.raw`\s*K\)`, 'g'))) if (Math.abs(num(m[2]) - num(m[1]) - 273.15) > 3) n++;
      return n;
    } },
  { id: 'R8', what: 'EGT read at station 5 in code while the course uses Tt45 for ESN 011 (GLOSSARY #egt)',
    re: /\begt\w*\s*[:=][^;\n]*(?:T\(\s*['"]5['"]\s*\)|\[\s*['"]5['"]\s*\]|\bT5\b)/gi },
  { id: 'R9', what: 'station 8 / 18 called the nozzle exit; 8/18 is the throat, 9/19 the exit (GLOSSARY #stations)',
    when: l => !/throat/i.test(l),
    re: /\b(?:station|stn|[ATP]_?)\s?(?:8|18)\b[^.\n]{0,20}\bexit\b|nozzle exit[^.\n]{0,12}\b(?:station|stn)\s?(?:8|18)\b|\b(?:8|18)\s+(?:core |bypass )?nozzle exit\b/gi },
  { id: 'R10', what: 'a number next to "ESN 011" that is not in JetRef esn011.*',
    line(l) {
      if (!/ESN\s?011/.test(l)) return 0;
      const near = mentions(l, /ESN\s?011/g, 300);
      let n = 0;
      for (const m of l.matchAll(new RegExp(NUM + String.raw`\s*(kN|rpm|°C|K)\b`, 'g'))) {
        if (!near(m.index)) continue;
        const u = unitOf(m[2]); if (!close(num(m[1]), refValues('esn011.', u))) n++;
      }
      return n;
    } },
  { id: 'R11', what: 'a CFM56-7B number not in JetRef cfm56_7b.* or the TCDS list below',
    line(l) {
      if (!/CFM56/.test(l)) return 0;
      /* EASA TCDS E.004 Issue 07 values not stored as JetRef keys: 100 % N1/N2 derived from 104 % / 105 % (p. 19),
         max continuous and start EGT (p. 17), take-off thrust of the other ratings (p. 15) */
      const extra = { rpm: [5175, 14460], '°C': [925, 725], kN: [91.63, 100.97, 107.65, 116.99, 121.4, 121] };
      const near = mentions(l, /CFM56/g, 200), loose = mentions(l, /CFM56[- ]?(?:\w+[- ]?)?(?:like|class|size)/gi, 200);
      let n = 0;
      for (const m of l.matchAll(new RegExp(NUM + String.raw`\s*(kN|rpm|°C)\b`, 'g'))) {
        if (!near(m.index) || loose(m.index)) continue;
        const u = unitOf(m[2]); if (!close(num(m[1]), refValues('cfm56_7b.', u).concat(extra[u] || []))) n++;
      }
      return n;
    } },
  { id: 'R12', what: 'page never names its reference engine (ESN 011 or a named comparator)', page: true,
    pageHits(texts) { return texts.some(t => /ESN\s?011|CFM56-7B|GEnx/.test(t)) ? 0 : 1; } },
  { id: 'R13', what: 'stage stations 1-3 (rotor inlet/exit) without a "stage stations" note (GLOSSARY #stations)',
    fileWhen: t => !/stage station/i.test(t),
    re: /\b[123]\b[^.\n]{0,15}rotor (?:inlet|outlet|exit)|rotor (?:inlet|outlet|exit)[^.\n]{0,15}\b[123]\b/gi }
];

function lineHits(rule, l) {
  if (rule.when && !rule.when(l)) return 0;
  if (rule.line) return rule.line(l);
  let n = 0;
  for (const m of l.matchAll(rule.re)) if (!rule.visibleOnly || visible(l, m.index)) n++;
  return n;
}
const waived = (rule, l) => new RegExp(`continuity-ok:\\s*${rule}\\b`).test(l);

/* ---------------------------------------------------------------- scan */
export function pageFiles(folder) {
  const pj = JSON.parse(readFileSync(join(ROOT, folder, 'page.json'), 'utf8'));
  return expand(pj.sources, `${folder} sources`).filter(f => SCAN_EXT.test(f) && !SKIP.some(r => r.test(f)));
}
export function scanPage(folder) {
  const files = pageFiles(folder), counts = {}, hits = [], texts = [];
  for (const f of files) {
    const text = readFileSync(join(ROOT, f), 'utf8'); texts.push(text);
    const lines = text.split('\n');
    for (const rule of RULES) {
      if (rule.page || allowed(rule.id, f) || (rule.fileWhen && !rule.fileWhen(text))) continue;
      lines.forEach((l, i) => {
        const n = lineHits(rule, l);
        if (n && !waived(rule.id, lines[i])) { counts[rule.id] = (counts[rule.id] || 0) + n; hits.push({ rule: rule.id, file: f, line: i + 1, text: l.trim().slice(0, 160) }); }
      });
    }
  }
  for (const rule of RULES.filter(r => r.page)) {
    if (files.some(f => allowed(rule.id, f)) || !files.length) continue;
    const n = rule.pageHits(texts);
    if (n) { counts[rule.id] = (counts[rule.id] || 0) + n; hits.push({ rule: rule.id, file: folder, line: 0, text: rule.what }); }
  }
  return { counts, hits };
}

const readBaseline = () => existsSync(join(ROOT, BASELINE)) ? JSON.parse(readFileSync(join(ROOT, BASELINE), 'utf8')) : null;
const writeBaseline = pages => writeFileSync(join(ROOT, BASELINE), JSON.stringify({
  about: 'Shrink-only baseline for node tools/continuity.mjs: per page not yet migrated, the number of hits per rule it had when the baseline was written. A page here runs in report mode (its counts may fall, never rise); a page not here runs strict (zero hits). Only the conductor edits this file: --shrink lowers counts, and a page\'s entry is removed at its merge. Never raise a count.',
  pages
}, null, 2) + '\n');

function check(argv) {
  const pages = registeredPages(readRegistry()), base = readBaseline();
  if (!base) { console.log(`no ${BASELINE}; create it once with node tools/continuity.mjs --init`); return 1; }
  let bad = 0, total = 0, report = 0, strict = 0, canShrink = 0;
  for (const p of Object.keys(base.pages)) if (!pages.includes(p)) { console.log(`FAIL  ${BASELINE} lists ${p}, which is not a registered page`); bad++; }
  for (const p of pages) {
    const { counts, hits } = scanPage(p), b = base.pages[p];
    total += hits.length;
    if (b) {
      report++;
      for (const r of new Set([...Object.keys(counts), ...Object.keys(b)])) {
        const now = counts[r] || 0, was = b[r] || 0;
        if (now > was) { bad++; console.log(`FAIL  ${p} ${r}: ${now} hits, baseline ${was} (drift grew). See: node tools/continuity.mjs --report ${p}`); hits.filter(h => h.rule === r).slice(0, 5).forEach(h => console.log(`        ${h.file}:${h.line}  ${h.text}`)); }
        else if (now < was) canShrink++;
      }
    } else {
      strict++;
      if (hits.length) { bad++; console.log(`FAIL  ${p} (strict): ${hits.length} hits`); hits.slice(0, 10).forEach(h => console.log(`        ${h.rule} ${h.file}:${h.line}  ${h.text}`)); }
    }
  }
  if (canShrink) console.log(`note: ${canShrink} baseline count(s) can shrink; the conductor runs node tools/continuity.mjs --shrink`);
  console.log(`continuity: ${RULES.length} rules, ${pages.length} pages (${report} report, ${strict} strict), ${total} hits, ${bad ? bad + ' failure(s)' : 'no drift growth'}`);
  return bad ? 1 : 0;
}

function selfTest() {
  let pass = 0, fail = 0;
  const R = id => RULES.find(r => r.id === id);
  const t = (id, line, want) => { const got = lineHits(R(id), line); if (got === want) pass++; else { fail++; console.log(`FAIL  ${id} on ${JSON.stringify(line)}: ${got} hits, expected ${want}`); } };
  t('R1', 'label: "T₀₄ in front"', 1); t('R1', 'const T04 = 1600;', 0); t('R1', "s = 'Tt4 at the turbine'", 0);
  t('R2', 'the stagnation temperature T<sub>0</sub>', 1); t('R2', 'T<sub>0</sub> outside air', 0);
  t('R3', '"NH = 15,183 rpm"', 1); t('R3', 'const NL = 24;', 0); t('R3', '"N2 = 15,183 rpm"', 0);
  t('R4', '"about 43 MJ/kg of fuel"', 1); t('R4', '"43.1 MJ/kg"', 0); t('R4', '"SAF 44.0 MJ/kg"', 0); t('R4', 'const LHV = 43.2e6;', 1);
  t('R5', '"TSFC 15.4 g/kN/s"', 1); t('R5', '"15.4 g/(kN·s) [0.542 lb/(lbf·h)]"', 0); t('R5', "'16 mg/N·s'", 1);
  t('R6', '"turbine entry gas about 1,700 °C"', 1); t('R6', '"turbine entry 1,600 °C"', 0); t('R6', '"CFM56 turbine 1,430 K"', 0);
  t('R7', '"1,873 K (1,600 °C)"', 0); t('R7', '"1,600 K (1,600 °C)"', 1);
  t('R8', "EGT: T('5') || T('45')", 1); t('R8', "egt: st['45'].T", 0);
  t('R9', '18  bypass nozzle exit', 1); t('R9', 'station 8 nozzle throat', 0); t('R9', 'throat A8 and exit A9', 0); t('R4', 'shopVisit: 2.4e6, recoat: 0.45e6, fuel', 0);
  t('R10', '"ESN 011 makes 307 kN at take-off"', 0); t('R10', '"ESN 011: 120 kN, red line 950 °C"', 2);
  t('R11', '"CFM56-7B27: 121.4 kN, N1 5,382 rpm"', 0); t('R11', '"CFM56-7B N1 5,500 rpm"', 1); t('R11', '"CFM56-like 950 °C"', 0); t('R11', '"120 kN class (about CFM56-7 size)"', 0); t('R10', '"ESN 011 asks" + "' + 'x'.repeat(400) + ' 120 kN"', 0);
  t('R13', 'station 1 = rotor inlet, 2 = rotor outlet', 2); t('R13', 'rotor inlet velocity', 0);
  const vis = [visible('a = "x T04"', 7), !visible('T04 = 1', 0), visible('<p>T04</p>', 3)];
  vis.forEach((v, i) => v ? pass++ : (fail++, console.log(`FAIL  visible() case ${i}`)));
  if (R('R12').pageHits(['no engine here']) === 1 && R('R12').pageHits(['ESN 011 asks']) === 0) pass++; else { fail++; console.log('FAIL  R12'); }
  if (allowed('R3', 'simulator/core/src/engine-sim.js') && !allowed('R3', 'modules/01-architectures-and-history/src/js/x.js')) pass++; else { fail++; console.log('FAIL  allow-list'); }
  console.log(`continuity self-test: ${pass} passed, ${fail} failed`);
  return fail ? 1 : 0;
}

function main(argv) {
  if (argv.includes('--self-test')) { process.exitCode = selfTest(); return; }
  if (argv.includes('--report')) {
    const only = argv.filter(a => !a.startsWith('--')).map(a => a.replace(/\/+$/, ''));
    for (const p of only.length ? only : registeredPages(readRegistry())) {
      const { counts, hits } = scanPage(p);
      console.log(`\n${p}  ${JSON.stringify(counts)}`);
      hits.forEach(h => console.log(`  ${h.rule}  ${h.file}:${h.line}  ${h.text}`));
    }
    console.log('\nRules:'); RULES.forEach(r => console.log(`  ${r.id}  ${r.what}`));
    return;
  }
  if (argv.includes('--init') || argv.includes('--shrink')) {
    const base = readBaseline(), pages = registeredPages(readRegistry()), out = {};
    if (argv.includes('--init') && base) { console.log(`${BASELINE} exists; the baseline is shrink-only. Use --shrink.`); process.exitCode = 1; return; }
    if (argv.includes('--shrink') && !base) { console.log(`no ${BASELINE} to shrink`); process.exitCode = 1; return; }
    for (const p of pages) {
      if (base && !base.pages[p]) continue;                 /* never add a page */
      const { counts } = scanPage(p), row = {};
      for (const r of RULES.map(r => r.id)) {
        const now = counts[r] || 0, was = base ? (base.pages[p][r] || 0) : now;
        const v = Math.min(now, was); if (v) row[r] = v;
      }
      out[p] = row;                                         /* a page at zero stays listed (report mode) until its merge */
    }
    writeBaseline(out);
    console.log(`wrote ${BASELINE}: ${Object.keys(out).length} pages`);
    return;
  }
  process.exitCode = check(argv);
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
