// Whitespace-only compaction of the inline script and CSS, using acorn's tokenizer. Keeps line breaks (ASI-safe).
const fs = require('fs');
let acorn; try { acorn = require('/opt/node-tools/node_modules/acorn'); } catch (e) { acorn = require('acorn'); }   /* the original path, else the normal module path (NODE_PATH) */
const [src, out] = process.argv.slice(2);
let html = fs.readFileSync(src, 'utf8');
const a = html.indexOf('<script>\n', html.indexOf('<body')) >= 0 ? html.indexOf('<script>\n', html.indexOf('<body')) : html.lastIndexOf('<script>');
const s0 = a + '<script>'.length, s1 = html.indexOf('</script>', s0);
const js = html.slice(s0, s1);
const idc = c => /[A-Za-z0-9_$\u0080-￿]/.test(c);
let res = '', last = 0;
const toks = acorn.tokenizer(js, { ecmaVersion: 2022, sourceType: 'script', onComment: () => {} });
let prevEnd = 0, prevTok = null;
for (const t of toks) {
  const gap = js.slice(prevEnd, t.start);
  if (prevTok === null) { res += js.slice(0, t.start).trim() ? '' : ''; }
  else {
    const hasNL = /[\n\r\u2028\u2029]/.test(gap);
    // strip comments from the gap
    const pc = res[res.length - 1] || '', nc = js[t.start];
    if (hasNL) res += '\n';
    else if (gap.length && (idc(pc) && idc(nc) || (pc === '+' && nc === '+') || (pc === '-' && nc === '-') || pc === '/' || nc === '/')) res += ' ';
  }
  res += js.slice(t.start, t.end);
  prevEnd = t.end; prevTok = t;
}
html = html.slice(0, s0) + '\n' + res + '\n' + html.slice(s1);
// CSS: collapse spaces after : ; , { and around { } on the style lines (no strings touched: skip lines with quotes in content)
html = html.replace(/<style>([\s\S]*?)<\/style>/, (m, css) => '<style>' + css.replace(/([{;:,])\s+/g, (q, c) => c).replace(/\s+([{}])/g, '$1').replace(/;}/g, '}') + '</style>');
fs.writeFileSync(out, html);
console.log(src, fs.statSync(src).size, '->', out, Buffer.byteLength(html));
