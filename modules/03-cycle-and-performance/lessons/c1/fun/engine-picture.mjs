/* c1's opening shows ESN 011 as the course's own 3D engine draws it: f2's picture of it (f2/fun/engine-picture.js, made there from the knowledge
   tree's engine), under c1's own name, so that this lesson stands on its own files. At full size: a phone has three pixels to a point.
     node modules/03-cycle-and-performance/lessons/c1/fun/engine-picture.mjs      writes fun/engine-picture.js; run it again when f2's picture changes */
import { readFileSync, writeFileSync } from 'node:fs';
const from = new URL('../../../../00-foundations/lessons/f2/fun/engine-picture.js', import.meta.url), g = {}; new Function('window', readFileSync(from, 'utf8'))(g); const { w, h, src } = g.F2_ENGINE;
writeFileSync(new URL('engine-picture.js', import.meta.url), `/* made by fun/engine-picture.mjs from f2's picture of the course's 3D engine; do not edit */\nwindow.C1_ENGINE = { w: ${w}, h: ${h}, src: '${src}' };\n`); console.log(`engine-picture.js: ${w} x ${h}, ${Math.round(src.length / 1000)} kB`);
