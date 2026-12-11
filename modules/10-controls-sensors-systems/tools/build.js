const fs = require('fs'), path = require('path');
const MIN = !process.argv.includes('--raw');
const S = p => fs.readFileSync(path.join(__dirname, '../src', p), 'utf8');
const order = ['util', 'lift', 'data1', 'data2', 'data3', 'sim', 'chart', 'ui', 'lesson', 'benches1', 'benches2', 'benches3', 'scene', 'schematic', 'app'];
const js = order.map(f => `/* ---- ${f}.js ---- */\n` + S(f + '.js')).join('\n');
(async () => {
let code = '"use strict";\n{\n' + js + '\n}\n', css = S('style.css');
if (MIN) {
  const terser = require('./min/node_modules/terser'), csso = require('./min/node_modules/csso');
  const r = await terser.minify(code, { ecma: 2020, compress: { passes: 1 }, mangle: true, format: { comments: false } });
  code = r.code; css = csso.minify(css, { restructure: false }).css;
}
let html = S('shell.html');
html = html.replace('/*CSS*/', () => css).replace('//SCRIPT', () => code);
if (/<\/script/i.test(js) || /<\/script/i.test(code)) throw new Error('script contains </script');
const out = path.join(__dirname, '../index.html');
fs.writeFileSync(out, html);
fs.writeFileSync(path.join(__dirname, '../test/bundle.js'), '"use strict";\n{\n' + js + '\n}\n');
console.log('wrote', out, (Buffer.byteLength(html) / 1024).toFixed(1) + ' KB');
})();
