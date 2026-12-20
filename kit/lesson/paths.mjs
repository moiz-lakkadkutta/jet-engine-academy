// Node side of kit/lesson/paths.js (conductor-owned): the same LESSON_RUNTIME, read from that file so there is one
// source, and where the units and their skills files are. Used by docs/lessons/check.mjs, the voice tools and unit tests.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
export const ROOT = new URL('../../', import.meta.url).pathname;
const src = readFileSync(new URL('./paths.js', import.meta.url), 'utf8');
/* 'docs/lessons/player/' today; P2 re-points it in paths.js and every user follows */
export const LESSON_RUNTIME = (/const LESSON_RUNTIME = new URL\('([^']+)', ROOT\)/.exec(src) || [])[1];
if (!LESSON_RUNTIME) throw new Error('kit/lesson/paths.mjs: no LESSON_RUNTIME in kit/lesson/paths.js');
/* the fixed path a unit page under modules/NN/lessons/<unit>/ includes paths.js by */
export const PATHS_TAG = '../../../../kit/lesson/paths.js';
/* runtime scripts a node check loads, in page order, before any skills file */
export const RUNTIME_SCRIPTS = ['player.js', 'skills-runtime.js'].map(f => LESSON_RUNTIME + f);
/* folders, without dot-folders (a factory's temp or leftover copy is not a unit) */
const dirs = p => existsSync(ROOT + p) ? readdirSync(ROOT + p, { withFileTypes: true }).filter(d => d.isDirectory() && !d.name.startsWith('.')).map(d => d.name).sort() : [];
// units in the final layout: every folder modules/NN-name/lessons/<unit>/ (each must be a unit)
export const moduleUnits = () => dirs('modules').flatMap(m => dirs(`modules/${m}/lessons`).map(u => `modules/${m}/lessons/${u}/`));
/* units still in the old layout: docs/lessons/<area>/<unit>/ with a lesson.js */
export const legacyUnits = () => dirs('docs/lessons').filter(a => !['player', 'review', 'testing', 'voice'].includes(a))
  .flatMap(a => dirs(`docs/lessons/${a}`).map(u => `docs/lessons/${a}/${u}/`)).filter(d => existsSync(ROOT + d + 'lesson.js'));
/* legacy skills files (docs/lessons/<area>/skills.js, the v1 f1 skills): every unit page loads them */
export const legacySkills = () => dirs('docs/lessons').map(a => `docs/lessons/${a}/skills.js`).filter(f => existsSync(ROOT + f));
/* every skills file: the legacy ones, then each unit's own */
export const skillFiles = () => [...legacySkills(), ...[...legacyUnits(), ...moduleUnits()].map(d => d + 'skills.js').filter(f => existsSync(ROOT + f))];
/* the shared pictures library and the temperature scale it fills from, loaded before a unit's pics/ (kit/README.md,
   "Pictures library (JetPics)"); a unit page includes them by these paths, in this order */
export const PICS_SCRIPTS = ['kit/ui/temp.js', 'kit/lesson/pics.js'];
/* the files a unit's lesson needs in node, in page order: runtime, legacy skills, the unit's skills, calc.js, and for a
   unit with pics/: kit/ui/temp.js, kit/lesson/pics.js, pics/common.js, the other pics; then lesson.js */
export function unitScripts(dir) {
  const pics = existsSync(ROOT + dir + 'pics') ? ['common.js', ...readdirSync(ROOT + dir + 'pics').filter(f => f.endsWith('.js') && f !== 'common.js').sort()].filter(f => existsSync(ROOT + dir + 'pics/' + f)).map(f => dir + 'pics/' + f) : [];
  return [...RUNTIME_SCRIPTS, ...legacySkills(), ...[dir + 'skills.js', dir + 'calc.js'].filter(f => existsSync(ROOT + f)), ...(pics.length ? PICS_SCRIPTS : []), ...pics, dir + 'lesson.js'];
}
