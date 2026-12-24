// f1's pictures, in node: an angle written in a picture is the angle drawn. Step 14 (P.end): the two small triangles and
// the five blade slices, from hub to tip, against the angles the text gives.   node modules/00-foundations/lessons/f1/test/pics.mjs
import vm from 'node:vm'; import { readFileSync } from 'node:fs'; import { createRequire } from 'node:module';
import { ROOT, RUNTIME_SCRIPTS } from '../../../../../kit/lesson/paths.mjs';
const JetRef = createRequire(import.meta.url)(ROOT + 'kit/reference/reference.js');
const ctx = { JetRef, console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} }; ctx.window = ctx; vm.createContext(ctx);
for (const f of RUNTIME_SCRIPTS) if (/player\.js$/.test(f)) vm.runInContext(readFileSync(ROOT + f, 'utf8'), ctx, { filename: f });
for (const f of ['calc.js', 'pics/common.js', 'pics/tip.js']) vm.runInContext(readFileSync(new URL('../' + f, import.meta.url), 'utf8'), ctx, { filename: f });
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const F = ctx.F1, svg = ctx.F1P.end, deg = x => x * 180 / Math.PI;
const lines = [...svg.matchAll(/<line ([^>]*)>/g)].map(m => Object.fromEntries([...m[1].matchAll(/([\w-]+)="([^"]*)"/g)].map(x => [x[1], x[2]])));
const angle = l => deg(Math.atan2(l.y1 - l.y2, l.x2 - l.x1));
const slices = lines.filter(l => l['stroke-width'] === '5'), rel = lines.filter(l => l.stroke === 'var(--q-rel)');
ok(slices.length === 5 && rel.length === 2, `5 slices and 2 triangles found (${slices.length}, ${rel.length})`);
slices.sort((a, b) => b.y1 - a.y1).forEach((l, i) => { const r = F.rh + i / 4 * (F.rt - F.rh), want = deg(Math.atan(F.U * r / F.rt / F.Cx)); ok(Math.abs(angle(l) - want) < 0.3, `slice ${i + 1} of 5 from the hub: drawn at ${angle(l).toFixed(1)}°, true ${want.toFixed(1)}°`); });
[['hub', F.bh], ['tip', F.b1]].forEach(([n, want], i) => { ok(Math.abs(angle(rel[i]) - want) < 0.3, `${n} triangle: drawn at ${angle(rel[i]).toFixed(1)}°, true ${want.toFixed(1)}°`); ok(svg.includes(`${n} ${want.toFixed(1)}°`), `the picture says ${n} ${want.toFixed(1)}°`); });
console.log(`f1 pictures: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
