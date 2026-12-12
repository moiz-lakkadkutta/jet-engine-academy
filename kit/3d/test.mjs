#!/usr/bin/env node
/* Jet Engine Academy kit · 3d/test.mjs
   Node checks for the shared 3D code, run by tools/test.mjs:
   - geom.js is pure: it loads in an empty context (no three.js, no DOM), adds only the JetGeom global,
     names no browser or three.js object, and its functions leave frozen inputs untouched.
   - stage.js loads before three.js, finds three.js at call time, and keeps page state out of module scope
     (two material libraries and two GL records do not share anything).
   - kit/ui/stage3d.js: 40 up and 40 down arrow presses keep the polar angle within 38–122°.
   - The pages on kit/3d (knowledge tree, module 10) inline it and no longer carry their own copies.
   Usage: node kit/3d/test.mjs   (prints "N passed, M failed"; exits non-zero on failure) */
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const read = p => readFileSync(resolve(ROOT, p), 'utf8');
const require = createRequire(import.meta.url);
const pass = [], fail = [];
const ok = (name, c, info) => { (c ? pass : fail).push(name + (c || info == null ? '' : '  (' + info + ')')); };

/* ---------- geom.js: pure ---------- */
const geomSrc = read('kit/3d/geom.js');
const ctx = vm.createContext({ Math, Object, Array, JSON, Number, String, Error, Map, Set, Infinity, NaN });
const before = new Set(Object.getOwnPropertyNames(ctx));
vm.runInContext(geomSrc, ctx, { filename: 'geom.js' });
const added = Object.getOwnPropertyNames(ctx).filter(k => !before.has(k));
ok('geom.js loads with no three.js and no DOM, adding only JetGeom', added.length === 1 && added[0] === 'JetGeom', added.join(','));
const code = geomSrc.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
const named = ['THREE', 'T3', 'document', 'window', 'navigator', 'requestAnimationFrame', 'localStorage'].filter(w => new RegExp('\\b' + w + '\\b').test(code));
ok('geom.js names no three.js or browser object', named.length === 0, named.join(','));
const G = ctx.JetGeom;
ok('JetGeom is frozen', Object.isFrozen(G));
const deepFreeze = o => { if (o && typeof o === 'object' && !Object.isFrozen(o)) { Object.freeze(o); Object.values(o).forEach(deepFreeze); } return o; };
const line = deepFreeze([[-3.2, .7], [-2.9, .7], [-2.3, .7], [-2.1, .62], [-1.9, .52], [-1.4, .58], [-.15, .68], [.05, .46], [.85, .46], [1, .62]]);
const fam = deepFreeze({ chord: [1, 1, 1], stagger: [30, 41, 52], camber: [30, 21, 12], tc: [.08, .06, .04] });
const tri = c => { const f = []; for (let i = 1; i < c.length - 1; i++) f.push([0, i, i + 1]); return f; };
let threw = null;
try {
  const sm = deepFreeze(G.smoothLine(line, deepFreeze([-.15, .05, .85])));
  G.radiusAt(sm, 0); G.sliceLine(sm, -2, 0); G.simplify(sm, .001); G.simplifyClosed(sm, .001); G.signedArea(sm);
  const ol = deepFreeze(G.offsetLoop(sm, .03, 1)); G.axisLoop(sm); G.bandLoop(G.sliceLine(sm, -2, 0), G.sliceLine(sm, -2, 0).map(p => [p[0], p[1] + .1]));
  G.loftBlade(fam, 4, 6, deepFreeze({ rootCap: false })); G.loftBlade(fam, 4, 6, deepFreeze({ wrap: true, x: .1 }));
  G.revolveArrays(ol, 0, 360, 32, deepFreeze({ gasTag: 'a' })); G.revolveArrays(ol, 150, 360, 32, deepFreeze({}), tri);
} catch (e) { threw = e.message; }
ok('geom functions leave frozen inputs untouched', threw === null, threw);
const a1 = JSON.stringify(G.revolveArrays(G.offsetLoop(line, .02, -1), 105, 360, 64, { gasTag: 'b' }, tri));
const a2 = JSON.stringify(G.revolveArrays(G.offsetLoop(line, .02, -1), 105, 360, 64, { gasTag: 'b' }, tri));
ok('geom functions are deterministic', a1 === a2);
const self = G.selfTest(false);
ok('JetGeom self-test (' + self.pass.length + ' checks)', self.fail.length === 0, self.fail.join('; '));

/* ---------- stage.js: three.js at call time, no shared page state ---------- */
const J = require(resolve(ROOT, 'kit/3d/stage.js'));
let msg = ''; try { J.three(); } catch (e) { msg = e.message; }
ok('stage.js loads before three.js and says so when it is missing', /three\.js is not loaded/.test(msg), msg);
/* a minimal stand-in for the three.js classes materials() touches */
class Color { constructor(h) { this.h = h; } clone() { return new Color(this.h); } }
class Mat { constructor(p) { Object.assign(this, p); this.userData = {}; } }
const FAKE = { Color, MeshStandardMaterial: Mat, MeshPhysicalMaterial: Mat, FrontSide: 0 };
J.use(FAKE);
const seenA = [], seenB = [];
const A = J.materials(J.MATDEF, { onMake: r => seenA.push(r) }), B = J.materials(J.MATDEF, { onMake: r => seenB.push(r) });
const m1 = A.make('steel', 'turbine', 'case', .5, 'HP'), m2 = A.make('steel', 'turbine', 'case', .5, 'HP'), m3 = B.make('steel', 'turbine', 'case', .5, 'HP');
ok('materials: one material per key, cached', m1 === m2 && seenA.length === 1 && A.cache.size === 1);
ok('materials: two libraries share nothing', m1 !== m3 && seenB.length === 1 && B.cache.size === 1);
ok('materials: the record carries base colour, heat and group', m1.userData.rec.key === 'steel' && m1.userData.rec.heatT === .5 && m1.userData.rec.grp === null && m1.userData.rec.base.h === '#7c838b');
A.clear(); ok('materials: clear() empties only its own cache', A.cache.size === 0 && B.cache.size === 1);
const g1 = J.createGL(), g2 = J.createGL();
ok('createGL: a fresh record each call', g1 !== g2 && g1.r === null && g1.composer === null && g1.lost === false);
ok('defaults: FOV 30, ACES exposure 1.05, environment 0.04, orbit 38–122°', J.DEFAULTS.fov === 30 && J.DEFAULTS.exposure === 1.05 && J.DEFAULTS.envBlur === .04 && J.DEFAULTS.polarMin === 38 && J.DEFAULTS.polarMax === 122);
ok('final pass: exposure 1.05, ACES, sRGB', /\*1\.05;c=aces\(c\)/.test(J.FinalShader.fragmentShader) && /toSRGB/.test(J.FinalShader.fragmentShader));
const stageCode = read('kit/3d/stage.js').replace(/\/\*[\s\S]*?\*\//g, '');
const pageGlobals = ['\\bE\\.', '\\bmatCache\\b', '\\bW_\\b', '\\bD_\\b', '\\berrlog\\b', '\\bS\\.tier\\b'].filter(w => new RegExp(w).test(stageCode));
ok('stage.js uses no page globals (E, matCache, W_, D_, errlog, S)', pageGlobals.length === 0, pageGlobals.join(','));

/* ---------- stage3d.js: keyboard orbit bounds ---------- */
const S = require(resolve(ROOT, 'kit/ui/stage3d.js'));
let o = { az: 0, polar: 90 }, lo = Infinity, hi = -Infinity;
for (let i = 0; i < 40; i++) { o = S.keyOrbit(o, 'ArrowUp'); lo = Math.min(lo, o.polar); hi = Math.max(hi, o.polar); }
for (let i = 0; i < 40; i++) { o = S.keyOrbit(o, 'ArrowDown'); lo = Math.min(lo, o.polar); hi = Math.max(hi, o.polar); }
ok('keyOrbit: 40 up then 40 down presses stay within 38–122°', lo === 38 && hi === 122, lo + '..' + hi);
const st = S.selfTest(false);
ok('JetStage self-test (' + st.pass.length + ' checks)', st.fail.length === 0, st.fail.join('; '));

/* ---------- the pages on kit/3d ---------- */
const COPIES = ['crPiece', 'smoothLine', 'radiusAt', 'offsetLoop', 'section', 'loftBlade', 'revolveSolid', 'packBuckets', 'mergeByMaterial', 'bladeGeo', 'makeMat', 'makeRenderer', 'setupComposer', 'disposeComposer', 'checkShaders'];
for (const [page, files, inl] of [
  ['knowledge tree', ['knowledge-tree/src/index.html'], f => /<script src="\.\.\/\.\.\/kit\/3d\/geom\.js" data-inline><\/script>\s*<script src="\.\.\/\.\.\/kit\/3d\/stage\.js" data-inline><\/script>/.test(read(f))],
  ['module 10', ['modules/10-controls-sensors-systems/src/lift.js', 'modules/10-controls-sensors-systems/src/scene.js'], () => /'kit\/3d\/geom\.js', 'kit\/3d\/stage\.js'/.test(read('modules/10-controls-sensors-systems/tools/build.js'))]
]) {
  const own = files.flatMap(f => COPIES.filter(n => new RegExp('^\\s*function ' + n + '\\s*\\(', 'm').test(read(f))));
  ok(page + ': no own copy of the kit/3d functions', own.length === 0, own.join(','));
  ok(page + ': inlines kit/3d/geom.js then kit/3d/stage.js', inl(files[0]));
}

pass.forEach(x => console.log('  ok   ' + x)); fail.forEach(x => console.log('  FAIL ' + x));
console.log(`kit 3D: ${pass.length} passed, ${fail.length} failed`);
process.exitCode = fail.length ? 1 : 0;
