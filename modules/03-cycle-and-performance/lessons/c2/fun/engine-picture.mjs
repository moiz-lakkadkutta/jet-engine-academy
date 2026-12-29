/* c2's opening shows ESN 011 as the course's own 3D engine draws it: t1's picture of it (t1/fun/engine-picture.js, made there from the knowledge
   tree's engine; the smallest of the course's copies), under c2's own name, so that this lesson stands on its own files.
     node modules/03-cycle-and-performance/lessons/c2/fun/engine-picture.mjs      writes fun/engine-picture.js; run it again when t1's picture changes */
import { readFileSync, writeFileSync } from 'node:fs';
const from = new URL('../../../../02-thermofluids/lessons/t1/fun/engine-picture.js', import.meta.url), g = {}; new Function('window', readFileSync(from, 'utf8'))(g); const { w, h, src } = g.T1_ENGINE;
writeFileSync(new URL('engine-picture.js', import.meta.url), `/* made by fun/engine-picture.mjs from t1's picture of the course's 3D engine; do not edit */\nwindow.C2_ENGINE = { w: ${w}, h: ${h}, src: '${src}' };\n`); console.log(`engine-picture.js: ${w} x ${h}, ${Math.round(src.length / 1000)} kB`);
