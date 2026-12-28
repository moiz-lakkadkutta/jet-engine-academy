/* c3 · makes the opening's picture of ESN 011 (fun/engine-picture.js) from the course's own 3D engine:
     node modules/03-cycle-and-performance/lessons/c3/fun/engine-picture.mjs [--try <file.png>]      --try: only the picture, on the opening's dark ground, to look at
   The same way as f2's (modules/00-foundations/lessons/f2/fun/engine-picture.mjs, which explains each step): the knowledge tree's engine, drawn once from ANGLE on black
   and on white, so that the picture has no ground of its own. Here the camera stands at the cut side: fan, compressor, fire and turbine lie open.
   Smaller than f2's, as c3’s page carries more: with the opening's recording it has to stay under 47 kB. ANGLE='{"az":40}' in the environment tries another view.
   Needs tools/qa/node_modules and tools/qa/vendor-cache (three.js), and cwebp. No network. */
import { chromium } from '../../../../../tools/qa/node_modules/playwright/index.mjs';
import { readFileSync, readdirSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs'; import { execFileSync } from 'node:child_process'; import { tmpdir } from 'node:os'; import path from 'node:path';
const ROOT = new URL('../../../../../', import.meta.url), CACHE = new URL('tools/qa/vendor-cache/', ROOT), n = process.argv.indexOf('--try'), TRY = n < 0 ? '' : process.argv[n + 1], MOST = 47000;   // the most bytes the WebP may have
const ANGLE = { az: 36, el: 11, dist: 13.2, target: [-.95, -.05, 0], fov: 30, glow: .15, air: .35, w: 900, h: 594, q: 50, ...JSON.parse(process.env.ANGLE || '{}') };   // degrees round and up, metres; how much of the page's glow and of its blue air lines; pixels; WebP quality
const cache = Object.fromEntries(readdirSync(CACHE).filter(f => /^[0-9a-f]{32}\.json$/.test(f)).map(f => [JSON.parse(readFileSync(new URL(f, CACHE), 'utf8')).url, f.replace('.json', '.bin')]));
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 800 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
await p.route('**/*', r => { const u = r.request().url(); return u === 'http://tree.test/' ? r.fulfill({ contentType: 'text/html', body: readFileSync(new URL('knowledge-tree/index.html', ROOT)) }) : cache[u] ? r.fulfill({ contentType: /css/.test(u) ? 'text/css' : 'application/javascript', body: readFileSync(new URL(cache[u], CACHE)) }) : r.abort(); });
await p.addInitScript(() => { try { localStorage.setItem('jet-tree-tier', 'high'); } catch (e) {} window.__JET_OPTS = { nointro: '1', rm: '1' }; });
await p.goto('http://tree.test/'); await p.waitForFunction(() => window.__jet && __jet._i().E.built && __jet._i().APP.mode === 'gl', null, { timeout: 90000 }); await p.evaluate(() => __jet.go(0)); await p.waitForTimeout(1500);
const png = await p.evaluate(A => { const { E, SC, GL, T3 } = __jet._i(), r = GL.r, W = A.w * 2, H = A.h * 2, D = Math.PI / 180, cam = SC.cam, t = A.target;
  cam.fov = A.fov; cam.aspect = A.w / A.h; cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.position.set(t[0] - Math.sin(A.az * D) * Math.cos(A.el * D) * A.dist, t[1] + Math.sin(A.el * D) * A.dist, t[2] + Math.cos(A.az * D) * Math.cos(A.el * D) * A.dist); cam.lookAt(...t); cam.updateMatrixWorld();
  E.fx.backdrop.visible = E.fx.floor.visible = false; SC.scene.background = null; r.setRenderTarget(null); r.setPixelRatio(1); r.setSize(W, H, false); GL.composer.setPixelRatio(1); GL.composer.setSize(W, H);
  const fu = GL.final.uniforms, was = [r.toneMapping, r.outputEncoding]; fu.uRes.value.set(W, H); fu.uCenter.value.set(W / 2, H / 2); fu.uGrain.value = 0; for (const q of GL.composer.passes) if ('strength' in q) q.strength *= A.glow;
  const shot = (c, page) => { r.setClearColor(c, 1); if (page) { [r.toneMapping, r.outputEncoding] = was; GL.composer.render(0); } else { r.toneMapping = T3.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.outputEncoding = T3.sRGBEncoding; r.setRenderTarget(null); r.clear(); r.render(SC.scene, cam); }
    const k = document.createElement('canvas'); k.width = A.w; k.height = A.h; const x = k.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(r.domElement, 0, 0, A.w, A.h); return { k, x, d: x.getImageData(0, 0, A.w, A.h) }; };
  /* the engine alone, and the engine in its air: the second is laid over the first as thinly as `air` says, which keeps the file small and the blades clear */
  const cut = () => { const B = shot(0x000000, true), k = shot(0x000000).d.data, w = shot(0xffffff).d.data, o = B.d.data;
    for (let i = 0; i < o.length; i += 4) { const a = Math.min(255, Math.max(0, 255 - (w[i] + w[i + 1] + w[i + 2] - k[i] - k[i + 1] - k[i + 2]) / 3, o[i], o[i + 1], o[i + 2])); if (a < 3) { o[i] = o[i + 1] = o[i + 2] = o[i + 3] = 0; continue; } for (let j = 0; j < 3; j++) o[i + j] = Math.min(255, o[i + j] * 255 / a); o[i + 3] = a; }
    for (let y = 0; y < A.h; y++) for (let x = 0; x < A.w; x++) { const f = Math.min(1, x / 60, (A.w - 1 - x) / 60, y / 30, (A.h - 1 - y) / 30); if (f < 1) o[(y * A.w + x) * 4 + 3] *= f; }
    B.x.putImageData(B.d, 0, 0); return B; };
  E.fx.ribbons.visible = true; const air = cut(); E.fx.ribbons.visible = false; const out = cut(); out.x.globalAlpha = A.air; out.x.drawImage(air.k, 0, 0);
  if (A.ground) { out.x.globalAlpha = 1; out.x.globalCompositeOperation = 'destination-over'; out.x.fillStyle = A.ground; out.x.fillRect(0, 0, A.w, A.h); } return { url: out.k.toDataURL('image/png'), errs: __jet.errors() }; }, { ...ANGLE, ground: TRY && '#14233b' });
await b.close(); if (errs.length || png.errs.length) console.log('page says:', errs, png.errs);
const bytes = Buffer.from(png.url.split(',')[1], 'base64');
if (TRY) { writeFileSync(TRY, bytes); console.log(TRY); process.exit(0); }
const T = mkdtempSync(path.join(tmpdir(), 'c3-engine-')), at = f => path.join(T, f); writeFileSync(at('e.png'), bytes); execFileSync('cwebp', ['-quiet', '-q', String(ANGLE.q), '-m', '6', '-alpha_q', '40', at('e.png'), '-o', at('e.webp')]);
const out = readFileSync(at('e.webp')); rmSync(T, { recursive: true }); console.log(`${ANGLE.w} x ${ANGLE.h}, WebP ${(out.length / 1000).toFixed(1)} kB`);
if (out.length > MOST) { console.log(`more than ${MOST / 1000} kB: nothing written; lower q or air`); process.exit(1); }
writeFileSync(new URL('engine-picture.js', import.meta.url), `/* made by fun/engine-picture.mjs from the knowledge tree's 3D engine; do not edit */\nwindow.C3_ENGINE = { w: ${ANGLE.w}, h: ${ANGLE.h}, src: 'data:image/webp;base64,${out.toString('base64')}' };\n`);
