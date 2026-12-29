const fs = require('fs'), path = require('path');
const src = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
/* the course's progress (kit/course): inlined so that a concept can show its unit's card; order matters */
const kit = f => fs.readFileSync(path.join(__dirname, '../../../kit/course', f), 'utf8');
const KIT = ['../story/story.js', 'concepts.js', 'course.js', 'unit-card.js'].map(f => '<script>\n' + kit(f).replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--') + '\n</script>').join('\n');   // as tools/build.mjs safeJs
const OUT = path.join(__dirname, '..', 'index.html');
const js = ['phys.js', 'data.js', 'core.js', 'scope.js', 'rig.js', 'conceptsA.js', 'conceptsB.js', 'conceptsC.js', 'rig2d.js', 'rig3d.js', 'boot.js']
  .filter(f => fs.existsSync(path.join(__dirname, f))).map(f => `/* ---- ${f} ---- */\n` + src(f)).join('\n');
const T = 'https://cdn.jsdelivr.net/npm/three@0.147.0/';
const libs = ['build/three.min.js', 'examples/js/controls/OrbitControls.js', 'examples/js/environments/RoomEnvironment.js', 'examples/js/shaders/CopyShader.js', 'examples/js/shaders/LuminosityHighPassShader.js', 'examples/js/postprocessing/EffectComposer.js', 'examples/js/postprocessing/RenderPass.js', 'examples/js/postprocessing/ShaderPass.js', 'examples/js/postprocessing/UnrealBloomPass.js']
  .map(p => `<script defer src="${T}${p}" onerror="window.__jetCdnFail=1"></script>`).join('\n');
/* Pack the lesson copy (the CON array in data.js: pure JSON, ~86 KB of prose) as raw DEFLATE + base64,
   unpacked synchronously at load by the tiny inflater below, so script order and timing are unchanged.
   Transfer size is about the same (servers gzip anyway); file size drops ~38 KB. PLAIN=1 skips packing. */
const UNPACK = `const unpack=b=>{const s=Uint8Array.from(atob(b),c=>c.charCodeAt(0));let p=0,bb=0,bc=0;const o=[];
const bits=n=>{while(bc<n){bb|=(s[p++]|0)<<bc;bc+=8}const v=bb&((1<<n)-1);bb>>>=n;bc-=n;return v};
const mk=l=>{const c=new Uint16Array(16),y=new Uint16Array(l.length),f=new Uint16Array(16);l.forEach(x=>c[x]++);c[0]=0;for(let i=1;i<16;i++)f[i]=f[i-1]+c[i-1];l.forEach((x,i)=>{if(x)y[f[x]++]=i});return[c,y]};
const dec=h=>{let d=0,f=0,x=0;for(let n=1;n<16;n++){d|=bits(1);const k=h[0][n];if(d-k<f)return h[1][x+d-f];x+=k;f+=k;f<<=1;d<<=1}throw Error('inflate')};
const LE=[],LB=[3],DE=[],DB=[1];for(let i=0;i<29;i++){LE[i]=i<8||i>27?0:(i-4)>>2;LB[i+1]=LB[i]+(1<<LE[i])}LB[28]=258;for(let i=0;i<30;i++){DE[i]=i<4?0:(i-2)>>1;DB[i+1]=DB[i]+(1<<DE[i])}
let last;do{last=bits(1);const t=bits(2);if(!t){bb=bc=0;let n=s[p]|s[p+1]<<8;p+=4;while(n--)o.push(s[p++]);continue}
let L,D;if(t===1){const l=[];for(let i=0;i<288;i++)l[i]=i<144?8:i<256?9:i<280?7:8;L=mk(l);D=mk(new Array(30).fill(5))}
else{const nl=bits(5)+257,nd=bits(5)+1,nc=bits(4)+4,O=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15],cl=new Array(19).fill(0);for(let i=0;i<nc;i++)cl[O[i]]=bits(3);const C=mk(cl),l=[];
while(l.length<nl+nd){const y=dec(C);if(y<16)l.push(y);else{const r=y===16?3+bits(2):y===17?3+bits(3):11+bits(7),v=y===16?l[l.length-1]:0;for(let i=0;i<r;i++)l.push(v)}}L=mk(l.slice(0,nl));D=mk(l.slice(nl))}
for(;;){let y=dec(L);if(y<256){o.push(y);continue}if(y===256)break;y-=257;const n=LB[y]+bits(LE[y]),q=dec(D),d=DB[q]+bits(DE[q]);for(let i=0;i<n;i++)o.push(o[o.length-d])}}while(!last);
return new TextDecoder().decode(Uint8Array.from(o))};`;
function packData(code) {
  const a = code.indexOf('const CON = ['), b = a < 0 ? -1 : code.indexOf('\n];', a);
  if (a < 0 || b < 0 || process.env.PLAIN) return code;
  const lit = code.slice(a + 'const CON = '.length, b + 2);
  const val = new Function('return ' + lit)(), json = JSON.stringify(val);
  if (JSON.stringify(JSON.parse(json)) !== JSON.stringify(val)) return code;
  const b64 = require('zlib').deflateRawSync(Buffer.from(json, 'utf8'), { level: 9 }).toString('base64');
  return UNPACK + '\n' + code.slice(0, a) + `const CON = JSON.parse(unpack("${b64}"));` + code.slice(b + 3);
}
// IIFE (not a bare block): function declarations stay local, so terser can mangle every top-level name
let JS = `(() => {\n${packData(js)}\n})();`, CSS = src('style.css') + kit('unit-card.css') + '.ucard{--focus:var(--s-focus)}\n', BODY = src('body.html');
/* shorten CSS custom properties that no script or markup touches (--accent-text -> --F); names set from JS (--f, --sheetH...) are kept */
function shortVars(css) {
  const other = fs.readdirSync(__dirname).filter(f => /\.(js|html)$/.test(f) && f !== 'build.js').map(src).join('\n');
  const re = n => new RegExp(n.replace(/[-]/g, '\\-') + '(?![\\w-])', 'g');
  const names = [...new Set(css.match(/--[a-zA-Z][\w-]*(?=\s*:)/g) || [])].filter(n => !re(n).test(other));
  const cnt = n => (css.match(re(n)) || []).length; names.sort((a, b) => cnt(b) - cnt(a));
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  names.forEach((n, i) => { css = css.replace(re(n), '--' + (i < 26 ? A[i] : A[(i / 26 | 0) - 1] + A[i % 26])); });
  return css;
}
async function main() {
let terser = null, CleanCSS = null;
for (const d of [process.env.TOOLS || '', '/tmp/tools/node_modules', path.join(__dirname, 'node_modules')]) { try { terser = terser || require(path.join(d, 'terser')); CleanCSS = CleanCSS || require(path.join(d, 'clean-css')); } catch (e) {} }
if (terser && !process.env.NOMIN) {
  const r = await terser.minify(JS, { compress: { passes: 3, unsafe: true, unsafe_arrows: true, pure_getters: true, keep_fargs: true, keep_fnames: false }, ecma: 2020, mangle: true, format: { comments: false, ascii_only: false } });
  JS = r.code;
  if (CleanCSS) CSS = new CleanCSS({ level: 2 }).minify(shortVars(CSS)).styles;
  BODY = BODY.replace(/>\s+</g, '><').trim();
} else console.log('(not minified: terser not found or NOMIN set)');
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Holding it together: mechanical design, structures and rotordynamics</title><meta name="claude:search" content="An interactive 3D lesson on how jet engine rotors stay in one piece: a spinning test rig you speed up to explore blade stress, vibration and Campbell diagrams, whirling shafts, bearings, fatigue, creep, cracks and blade containment. Each topic has sliders, live charts and quizzes, from beginner to research level.">
<meta name="description" content="Module S of the jet engine course: a spin rig you drive with one lever. Centrifugal stress, finite elements, fatigue, blade vibration, bearings, oil, gearboxes, creep, fracture, rotordynamics, containment, probabilistic lifing and mistuning, from a bucket on a rope to research.">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="dark light">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@500&display=swap">
<style>
${CSS}
</style>
${libs}
</head>
<body>
${KIT}
${BODY}
<script>
${JS}
</script>
</body>
</html>
`;
fs.writeFileSync(OUT, html);
console.log('wrote', OUT, (Buffer.byteLength(html) / 1024).toFixed(1) + ' KB');
}
main();
