const fs = require('fs'), path = require('path');
const src = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const OUT = path.join(__dirname, '..', 'index.html');
const js = ['phys.js', 'data.js', 'core.js', 'scope.js', 'rig.js', 'conceptsA.js', 'conceptsB.js', 'conceptsC.js', 'rig2d.js', 'rig3d.js', 'boot.js']
  .filter(f => fs.existsSync(path.join(__dirname, f))).map(f => `/* ---- ${f} ---- */\n` + src(f)).join('\n');
const T = 'https://cdn.jsdelivr.net/npm/three@0.147.0/';
const libs = ['build/three.min.js', 'examples/js/controls/OrbitControls.js', 'examples/js/environments/RoomEnvironment.js', 'examples/js/shaders/CopyShader.js', 'examples/js/shaders/LuminosityHighPassShader.js', 'examples/js/postprocessing/EffectComposer.js', 'examples/js/postprocessing/RenderPass.js', 'examples/js/postprocessing/ShaderPass.js', 'examples/js/postprocessing/UnrealBloomPass.js']
  .map(p => `<script defer src="${T}${p}" onerror="window.__jetCdnFail=1"></script>`).join('\n');
let JS = `{\n${js}\n}`, CSS = src('style.css');
async function main() {
let terser = null, CleanCSS = null;
for (const d of [process.env.TOOLS || '', path.join(__dirname, 'node_modules')]) { try { terser = terser || require(path.join(d, 'terser')); CleanCSS = CleanCSS || require(path.join(d, 'clean-css')); } catch (e) {} }
if (terser && !process.env.NOMIN) {
  const r = await terser.minify(JS, { compress: { passes: 3, unsafe: true, unsafe_arrows: true, pure_getters: true, keep_fargs: true, keep_fnames: false }, mangle: true, format: { comments: false, ascii_only: false } });
  JS = r.code;
  if (CleanCSS) CSS = new CleanCSS({ level: 2 }).minify(CSS).styles;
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
${src('body.html')}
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
