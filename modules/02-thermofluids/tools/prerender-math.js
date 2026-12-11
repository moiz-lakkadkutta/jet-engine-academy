#!/usr/bin/env node
/* Pre-render TeX to KaTeX HTML + MathML (DESIGN.md 5.6).
   stdin: JSON array of { key, tex, display, file }. stdout: JSON object key -> markup.
   A TeX error exits non-zero naming the file and expression. */
'use strict';
let katex;
try { katex = require('./node_modules/katex'); } catch (e) {
  try { katex = require('katex'); } catch (e2) { console.error('katex is not installed: run "npm install" in tools/'); process.exit(2); }
}
let buf = '';
process.stdin.on('data', d => buf += d);
process.stdin.on('end', () => {
  const items = JSON.parse(buf || '[]'), out = {}, errs = [];
  for (const it of items) {
    try {
      let h = katex.renderToString(normalise(it.tex), { displayMode: !!it.display, output: process.env.TF_MATH_OUTPUT || 'mathml', throwOnError: true, strict: 'warn' });
      h = h.replace(/<annotation[^>]*>[\s\S]*?<\/annotation>/g, '');
      out[it.key] = h;
    } catch (e) {
      errs.push('TeX error in src/' + it.file + ':\n  ' + it.tex + '\n  ' + e.message);
    }
  }
  if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
  process.stdout.write(JSON.stringify(out));
});

/* Unicode middle dots are common in units (J/kg·K). KaTeX cannot set them in text mode, so typeset them as \cdot. */
function normalise(tex) {
  let out = '', i = 0, depth = 0, inText = [];
  while (i < tex.length) {
    const m = /^\\(text|mathrm|textrm|textit|textbf)\s*\{/.exec(tex.slice(i));
    if (m) { out += m[0]; i += m[0].length; depth++; inText.push(depth); continue; }
    const ch = tex[i];
    if (ch === '{') { depth++; out += ch; i++; continue; }
    if (ch === '}') { if (inText.length && inText[inText.length - 1] === depth) inText.pop(); depth--; out += ch; i++; continue; }
    if (ch === '\u00b7') { out += inText.length ? '$\\cdot$' : '\\cdot '; i++; continue; }
    out += ch; i++;
  }
  return out;
}
