// The short browser tests of m3 at one width, one after the other, all of them even after a failure. Build the page first.
//   node tools/build-units.mjs m3 && ~/jet/swarm/slot.sh node modules/05-turbomachinery/lessons/m3/test/short.mjs 390      (or 1280)
import { spawnSync } from 'node:child_process';
const W = process.argv[2] || '390', here = new URL('.', import.meta.url).pathname, bad = [];
for (const [f, ...a] of [['cues.mjs'], ['keys.mjs', '--width', W], ['keyboard.mjs', '--width', W], ['keyboard.mjs', '--width', W, '--built'], ['labels.mjs', '--width', W], ['do-view.mjs'], ['unit-page.mjs']]) {
  if (f === 'cues.mjs' && W !== '390') continue;   // it runs both widths itself
  const r = spawnSync(process.execPath, [here + f, ...a], { encoding: 'utf8', env: { ...process.env, QA_VIEWPORT: W }, maxBuffer: 1e8 }), out = (r.stdout + r.stderr).trim().split('\n');
  out.filter(l => /FAIL|Error|REPORT no key/.test(l)).forEach(l => console.log('  ' + l)); console.log(`${f} ${a.join(' ')}: exit ${r.status}; ${out[out.length - 1]}`); if (r.status) bad.push(f);
}
console.log(bad.length ? `m3 short tests (${W}): failed: ${bad.join(', ')}` : `m3 short tests (${W}): all passed`); process.exit(bad.length ? 1 : 0);
