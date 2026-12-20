// The velocity-triangle drawing calc.js svg() is shared by the lesson, the practice sheets and the Do page's design
// model. This pins its output for every option set in use today, so a new option (lane C) cannot change an old picture.
//   node modules/05-turbomachinery/lessons/m1/test/svg-golden.mjs           check (docs/lessons/check.mjs runs this check too)
//   node modules/05-turbomachinery/lessons/m1/test/svg-golden.mjs --write   record, only for a change the conductor has approved
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import vm from 'node:vm';
import { ROOT as root, RUNTIME_SCRIPTS } from '../../../../../kit/lesson/paths.mjs';
const require = createRequire(import.meta.url);
const here = new URL('.', import.meta.url).pathname;
export function outputs() {
  const ctx = { JetRef: require(root + 'kit/reference/reference.js'), console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} };
  ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext(readFileSync(root + RUNTIME_SCRIPTS[0], 'utf8'), ctx);
  vm.runInContext(readFileSync(here + '../calc.js', 'utf8'), ctx);
  const M = ctx.M1, T = M.T, out = {};
  const sets = {
    'default': [T, {}],
    'out': [T, { out: true }],
    'lesson inlet': [T, { at: { U: 0, Cx: 1, W1: 2 } }],
    'lesson relative swirl': [T, { out: true, hideB2: true, noV2: true, wt: true, at: { Vt: 1, W2: 1, Wt: 1 }, hi: { U: 0 } }],
    'lesson exit': [T, { out: true, at: { V2: 4 }, hi: { W1: 1, W2: 1 } }],
    'hideB2 noV2 wt': [T, { out: true, hideB2: true, noV2: true, wt: true }]
  };
  for (const N of [2400, 3000, 3600, Math.round(M.N1)]) sets[`Do model N=${N}`] = [M.tip(N), { out: true }];
  for (const [k, [t, o]] of Object.entries(sets)) out[k] = createHash('sha256').update(M.svg(t, o)).digest('hex').slice(0, 16);
  return out;
}
export function check() {
  const want = JSON.parse(readFileSync(here + 'svg-golden.json', 'utf8')), got = outputs(), bad = [];
  for (const k of new Set([...Object.keys(want), ...Object.keys(got)])) if (want[k] !== got[k]) bad.push(k);
  return bad;
}
if (process.argv[1] && process.argv[1].endsWith('svg-golden.mjs')) {
  if (process.argv.includes('--write')) { writeFileSync(here + 'svg-golden.json', JSON.stringify(outputs(), null, 2) + '\n'); console.log('recorded'); }
  else { const bad = check(); console.log(bad.length ? 'FAIL svg() output changed: ' + bad.join(', ') : 'svg() golden: all match'); process.exitCode = bad.length ? 1 : 0; }
}
