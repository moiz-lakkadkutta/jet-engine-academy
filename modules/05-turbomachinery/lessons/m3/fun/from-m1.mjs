/* writes fun/m1-check.js: the three m1 skills that m3's check asks, cut out of m1's own skills.js word for word, so that this page need not carry
   the other eight: node modules/05-turbomachinery/lessons/m3/fun/from-m1.mjs [--check]. test/from-m1.mjs compares both, draw by draw. */
import { readFileSync, writeFileSync } from 'node:fs';
const src = readFileSync(new URL('../../m1/skills.js', import.meta.url), 'utf8'), out = new URL('./m1-check.js', import.meta.url), IDS = ['m1.pr', 'm1.dh', 'm1.cont'];
const cut = (from, to, more = 0) => { const a = src.indexOf(from), z = src.indexOf(to, a); if (a < 0 || z < 0) throw new Error(`m1/skills.js: "${from}" not found`); return src.slice(a, z + more); };
const head = cut('const K = window.JetSkillsRT;', '/* solidity that gives'), block = id => cut(`\nS['${id}'] = {`, '\n};\n', 4), prm = cut('/* pressure ratio skill:', "S['m1.pr'] = {");
/* the soft note on 3-figure values: of the three, m1.pr has it */
const ways = cut('/* 3-figure values along the way', "\n  'm1.inv:1':").replace(/,\s*$/, '') + '\n};\n', last = cut('for (const id of new Set(Object.keys(WAYS)', '\n})();');
if (/'m1\.(dh|cont)(:\d+)?':/.test(src.slice(src.indexOf('const WAYS')))) throw new Error('m1/skills.js wraps one more of these skills after its definition: take that along too');
const text = `/* made by fun/from-m1.mjs from m1's skills.js; do not edit. Only the three skills m3's check asks */\n(function () {\n'use strict';\n${head}\n${prm}${IDS.map(block).join('')}\nK.add(S);\n${ways}${last}\n})();\n`;
if (process.argv.includes('--check')) { const same = readFileSync(out, 'utf8') === text; console.log(same ? 'fun/m1-check.js is current' : 'STALE: node modules/05-turbomachinery/lessons/m3/fun/from-m1.mjs'); process.exit(same ? 0 : 1); }
writeFileSync(out, text); console.log('wrote fun/m1-check.js,', text.length);
