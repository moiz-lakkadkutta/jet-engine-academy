/* Round 3 build: concatenate the split sources, then minify the script (terser) and the stylesheet (clean-css).
   `node build.js --plain` writes the unminified page (round 2 behaviour) for debugging. */
const fs = require('fs');
const path = require('path');
const src = path.join(__dirname, '../src'), out = path.join(__dirname, '../index.html');
const plain = process.argv.includes('--plain');
const order = fs.readdirSync(src + '/js').filter(f => f.endsWith('.js')).sort((a, b) => { const k = f => f.startsWith('02b') ? '00a' : f.startsWith('01') ? '00b' + f : f.startsWith('00') ? '00c' : f; return k(a) < k(b) ? -1 : 1; });
const js = order.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(src + '/js/' + f, 'utf8')).join('\n');
fs.writeFileSync(require('os').tmpdir() + '/arch-all.js', '{\n' + js + '\n}');
let head = fs.readFileSync(src + '/head.html', 'utf8');
const body = fs.readFileSync(src + '/body.html', 'utf8');
(async () => {
  let code = '{\n' + js + '\n}';
  if (!plain) {
    const { minify } = require('terser');
    const CleanCSS = require('clean-css');
    /* the block becomes a function scope so terser can rename every top-level name; nothing is read from window by name */
    const r = await minify('(function(){\n' + js + '\n})();', { ecma: 2020, compress: { passes: 2, keep_fargs: true }, mangle: true, format: { comments: false } });
    code = r.code;
    head = head.replace(/<style>([\s\S]*?)<\/style>/, (m, css) => '<style>' + new CleanCSS({ level: 1 }).minify(css).styles + '</style>');
  }
  const html = head + body + '<script>\n' + code + '\n</script>\n</body>\n</html>\n';
  fs.writeFileSync(out, html);
  console.log('order', order.join(' ')); console.log('bytes', Buffer.byteLength(html), plain ? '(plain)' : '(minified)');
})();
