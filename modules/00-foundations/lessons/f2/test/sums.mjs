// Every printed sum in the Watch and the Do, worked again from its own printed numbers: a learner who types the line into a
// calculator must get the number printed after the "=". It reads copy.md, the words of the built unit.
//   node modules/00-foundations/lessons/f2/test/sums.mjs [--list]
import { readFileSync } from 'node:fs';
const rows = readFileSync(new URL('../copy.md', import.meta.url), 'utf8').split('## All learner text')[1].split('\n').map(l => l.split(/(?<!\\)\|/).map(x => x.trim())).filter(c => /^(Watch|The Do|Unit page)/.test(c[1] || ''));
let sums = 0, bad = 0; const seen = new Set(), LIST = process.argv.includes('--list');
/* one side of an "=": numbers with their units taken off; null when it holds a letter or no number */
const side = t => { let s = t.replace(/(\d),(?=\d{3}(?!\d))/g, '$1').replace(/−|–/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/²/g, '**2').replace(/³/g, '**3');
  s = s.replace(/\b(?:kg\/s|kg\/km|m\/km|s\/min|km\/h|m\/s|kg|km|min|litres|seconds|s|m|h)\b/g, ' ').trim(); if (/[A-Za-zΔ°%?]/.test(s) || !/\d/.test(s)) return null;
  if (!/^[\d.\s()+\-*\/]+$/.test(s)) return null; try { const v = Function(`"use strict";return (${s})`)(); return Number.isFinite(v) ? { v, sum: /\d\s*\)?\s*(?:[+*\/]|-\s)/.test(s), d: (/^\s*-?\d+(?:\.(\d+))?\s*$/.exec(s) || [])[1]?.length || 0, plain: /^\s*-?[\d.]+\s*$/.test(s) } : null; } catch { return null; } };
for (const [, where, what, text] of rows) for (const line of (text || '').split(/(?<=[.:;!?])\s+(?=\S)|\s·\s|→|<br>/)) { if (!line.includes('=')) continue;
  const parts = line.replace(/[.:;]$/, '').split('='); for (let i = 0; i + 1 < parts.length; i++) {
    /* the sum may stand after words ("Take-off: 2.576 kg/s × 120 s"): keep the longest tail, or head, that is all numbers */
    const L = parts[i].split(/\s+/).filter(Boolean), R = parts[i + 1].split(/\s+/).filter(Boolean); let l = null, r = null;
    for (let k = 0; k < L.length && !l; k++) l = side(L.slice(k).join(' ')); for (let k = R.length; k > 0 && !r; k--) r = side(R.slice(0, k).join(' '));
    if (!l || !r || !l.sum) continue; const id = `${parts[i].trim()} = ${parts[i + 1].trim()}`; if (seen.has(id)) continue; seen.add(id); sums++;
    const tol = r.plain ? 0.5 * 10 ** -r.d * 1.0001 : Math.abs(r.v) * 5e-4, off = Math.abs(l.v - r.v) > tol; if (off) bad++; if (off || LIST) console.log(`${off ? 'FAIL' : 'ok  '} ${where} · ${what}: ${id}${off ? `  → ${l.v}` : ''}`); } }
if (sums < 25) { bad++; console.log(`FAIL only ${sums} sums found`); }
console.log(`f2 sums: ${sums} printed sums worked again, ${bad} wrong`); process.exit(bad ? 1 : 0);
