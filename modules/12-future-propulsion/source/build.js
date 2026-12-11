#!/usr/bin/env node
/* Build: concatenates src/ into ONE self-contained dist/index.html.
   - src/template.html holds the markup with three placeholders: /*CSS*\/, <!--SCRIPTS-->, and the three.js <script> tags.
   - CSS: every file in src/styles/ in name order.
   - Scripts, in this order, each in its own <script> element so a runtime error in one
     concept or scene file cannot take the others down:
       1. src/physics.js                 (PHYS library)
       2. src/core/*.js  (name order)    (one block: the framework; exposes window.M12)
       3. src/scenes/*.js (name order)   (each registers with M12.scene(...))
       4. src/concepts/*.js (name order) (each registers with M12.concept(...))
       5. M12.boot()
   Usage: node build.js            -> dist/index.html
          node build.js --check    -> also runs `node --check` on every extracted script and the physics self-test */
const fs = require('fs'), path = require('path'), cp = require('child_process');
const SRC = path.join(__dirname, 'src'), OUT = path.join(__dirname, '..');
const ls = d => fs.existsSync(d) ? fs.readdirSync(d).filter(f => /\.(js|css)$/.test(f)).sort().map(f => path.join(d, f)) : [];
const read = f => fs.readFileSync(f, 'utf8');
const css = ls(path.join(SRC, 'styles')).map(f => `/* ---- ${path.basename(f)} ---- */\n` + read(f)).join('\n');
const guard = (name, code) => `<script data-src="${name}">\n(function(){try{\n${code}\n}catch(e){(window.__m12err=window.__m12err||[]).push('${name}: '+(e&&e.message));try{console.error('[m12] ${name}',e)}catch(_){}}})();\n</script>`;
const parts = [];
parts.push(`<script data-src="physics.js">\n${read(path.join(SRC, 'physics.js'))}\n</script>`);
const core = ls(path.join(SRC, 'core')).map(f => `/* ==== core/${path.basename(f)} ==== */\n` + read(f)).join('\n');
parts.push(`<script data-src="core">\n(function(){'use strict';\n${core}\n})();\n</script>`);
for (const f of ls(path.join(SRC, 'scenes'))) parts.push(guard('scenes/' + path.basename(f), read(f)));
for (const f of ls(path.join(SRC, 'concepts'))) parts.push(guard('concepts/' + path.basename(f), read(f)));
parts.push(`<script data-src="boot">\n(function(){var go=function(){try{M12.boot()}catch(e){(window.__m12err=window.__m12err||[]).push('boot: '+e.message);console.error(e);var b=document.getElementById('bootfail');if(b)b.hidden=false}};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();})();\n</script>`);
let html = read(path.join(SRC, 'template.html'));
html = html.replace('/*CSS*/', () => css).replace('<!--SCRIPTS-->', () => parts.join('\n'));
fs.mkdirSync(OUT, { recursive: true });
const oi = process.argv.indexOf('--out'), OUTF = oi > 0 ? path.resolve(process.argv[oi + 1]) : path.join(OUT, 'index.html');
fs.writeFileSync(OUTF, html);
console.log(`${path.relative(__dirname, OUTF)}  ${(html.length / 1024).toFixed(1)} KB  (${parts.length} scripts)`);
if (process.argv.includes('--check')) {
  const tmp = fs.mkdtempSync('/tmp/m12chk-'); let bad = 0;
  const re = /<script data-src="([^"]+)">([\s\S]*?)<\/script>/g; let m, i = 0;
  while ((m = re.exec(html))) { const f = path.join(tmp, (i++) + '.js'); fs.writeFileSync(f, m[2]); try { cp.execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' }); } catch (e) { bad++; console.log('SYNTAX', m[1], String(e.stderr).split('\n').slice(0, 5).join('\n')); } }
  console.log(bad ? `${bad} script(s) failed node --check` : `node --check: all ${i} scripts OK`);
  try { console.log(cp.execFileSync(process.execPath, [path.join(__dirname, 'test/physics.test.js')]).toString().trim()); } catch (e) { console.log(String(e.stdout)); bad++; }
  process.exit(bad ? 1 : 0);
}
