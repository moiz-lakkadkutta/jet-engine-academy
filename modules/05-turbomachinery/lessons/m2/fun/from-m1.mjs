/* writes fun/m1-check.js: the two m1 skills that m2's check asks (m1.euler, m1.tri), cut out of m1's own skills.js word for word, so that this
   page need not carry the other nine: node modules/05-turbomachinery/lessons/m2/fun/from-m1.mjs [--check]. test/from-m1.mjs compares both, draw by draw. */
import { readFileSync, writeFileSync } from 'node:fs';
const src = readFileSync(new URL('../../m1/skills.js', import.meta.url), 'utf8'), out = new URL('./m1-check.js', import.meta.url), IDS = ['m1.euler', 'm1.tri'];
const head = src.slice(src.indexOf("const K = window.JetSkillsRT;"), src.indexOf('/* solidity that gives'));
const block = id => { const a = src.indexOf(`\nS['${id}'] = {`), z = src.indexOf('\n};\n', a); if (a < 0 || z < 0) throw new Error(`m1/skills.js: ${id} not found`); return src.slice(a, z + 4); };
if (new RegExp(IDS.map(i => `'${i}(:\\d+)?':`).join('|').replaceAll('.', '\\.')).test(src)) throw new Error('m1/skills.js wraps one of these skills after its definition: take that along too');
const text = `/* made by fun/from-m1.mjs from m1's skills.js; do not edit. Only the two skills m2's check asks */\n(function () {\n'use strict';\n${head}${IDS.map(block).join('')}\nK.add(S);\n})();\n`;
if (process.argv.includes('--check')) { const same = readFileSync(out, 'utf8') === text; console.log(same ? 'fun/m1-check.js is current' : 'STALE: node modules/05-turbomachinery/lessons/m2/fun/from-m1.mjs'); process.exit(same ? 0 : 1); }
writeFileSync(out, text); console.log('wrote fun/m1-check.js,', text.length);
