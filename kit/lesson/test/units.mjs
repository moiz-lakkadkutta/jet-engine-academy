/* The units a shared test runs on: every unit in tools/pages.json "units", or the ones named on its command line.
     const units = pick(names);      pick(names, { skills: true }) for a test that reads the unit's skills.js
   A name that is not registered, or has no skills.js where the test needs one, ends the test at once with exit 1, also beside a good name:
   a unit nobody tested must never look like one that passed. Without names nothing is refused. */
import { existsSync, readFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
/* the parts of stage-page.mjs that can run side by side, each as its own program: --part <name>. Together they are the whole test */
export const STAGE_PARTS = ['page', 'moves', 'picture', 'design'];
export function pick(names, { skills = false } = {}) {
  const all = JSON.parse(readFileSync(ROOT + 'tools/pages.json', 'utf8')).units || [], has = u => !skills || existsSync(`${ROOT}${u.src}/skills.js`);
  const bad = names.flatMap(n => { const u = all.find(x => x.unit === n); return !u ? [`${n} is not in tools/pages.json`] : has(u) ? [] : [`${n} has no ${u.src}/skills.js`]; });
  if (bad.length) { console.log(bad.map(m => `FAIL ${m}: nothing was tested`).join('\n')); process.exit(1); }
  return all.filter(u => (!names.length || names.includes(u.unit)) && has(u));
}
