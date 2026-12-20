#!/usr/bin/env node
/* Lane rule 1 for unit lanes (CREW.md, "U-lane quick start"), run in the merge gate:
     node tools/lane-diff.mjs --base origin/main [--unit <id>] [--head HEAD] [--conductor]
   Applies the U-lane allowlist to `git diff --name-status --no-renames <base>...<head>` (the PR's own changes):
     - the lane's own unit folder, modules/NN-name/lessons/<unit>/ (anything inside it: added, changed or deleted);
     - add-only, hash-named voice clips in docs/lessons/voice/cache/ (<24 hex>.webm and <24 hex>.json, status A).
   Everything else fails, with units/ (the P2 build output) named on its own. The unit is --unit, or the one unit folder the
   diff touches; a diff that touches two unit folders fails. --conductor exempts a conductor PR (prints, exits 0).
   Exit 0 when every path is allowed, 1 when one is not, 2 on a usage or git error. Last line: "lane-diff: N passed, M failed". */
import { execFileSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2), opt = k => { const i = args.indexOf(k); return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : null; };
const base = opt('--base'), head = opt('--head') || 'HEAD', want = opt('--unit'), conductor = args.includes('--conductor');
const SELF_TEST = args.includes('--self-test');
if (!base && !SELF_TEST) { console.error('LANE_DIFF_USAGE: no --base. Fix: node tools/lane-diff.mjs --base origin/main [--unit <id>]'); process.exit(2); }

const UNIT_DIR = /^modules\/\d{2}-[a-z0-9-]+\/lessons\/([a-z0-9][a-z0-9-]*)\//;
const VOICE = /^docs\/lessons\/voice\/cache\/[0-9a-f]{24}\.(?:webm|json)$/;

export function classify(rows, unit) {
  const units = [...new Set(rows.map(([, p]) => (UNIT_DIR.exec(p) || [])[0]).filter(Boolean))];
  const own = unit ? units.find(u => UNIT_DIR.exec(u)[1] === unit) || null : units.length === 1 ? units[0] : null;
  const out = [];
  if (!unit && units.length > 1) out.push(['LANE_TWO_UNITS', '', units.join(', '), 'a unit lane changes one unit folder: split the PR, or name the unit with --unit']);
  for (const [st, p] of rows) {
    if (own && p.startsWith(own)) { out.push(['ok', st, p, 'own unit folder']); continue; }
    if (VOICE.test(p)) { out.push(st === 'A' ? ['ok', st, p, 'new voice clip (add-only cache)'] : ['LANE_VOICE_CACHE', st, p, 'the voice cache is add-only: never change or delete a clip, add a new one']); continue; }
    if (/^(?:modules\/[^/]+\/)?units\//.test(p) || /\/units\//.test(p)) { out.push(['LANE_UNITS_OUTPUT', st, p, 'units/ is the P2 build output: never edit it, the conductor rebuilds it']); continue; }
    if (UNIT_DIR.test(p)) { out.push(['LANE_OTHER_UNIT', st, p, `another unit's folder: only ${own || '(your unit)'} is yours`]); continue; }
    out.push(['LANE_OUTSIDE', st, p, 'outside the lane: ask the conductor with a kit change request (CREW.md), shared files are the conductor\'s']);
  }
  return { own, out };
}

/* --self-test: the allowlist on fixed diffs (tools/test.mjs runs it) */
if (SELF_TEST) {
  let pass = 0, fail = 0; const t = (name, ok) => { if (ok) pass++; else { fail++; console.log('FAIL ' + name); } };
  const codes = (rows, u) => classify(rows.map(r => r.split(' ')), u).out.map(o => o[0]);
  const U = 'modules/05-turbomachinery/lessons/t1/', H = 'a'.repeat(24);
  t('own unit folder, any status', codes([`A ${U}lesson.js`, `M ${U}skills.js`, `D ${U}old.js`]).every(c => c === 'ok'));
  t('new voice clip allowed', codes([`A ${U}x.js`, `A docs/lessons/voice/cache/${H}.webm`, `A docs/lessons/voice/cache/${H}.json`]).every(c => c === 'ok'));
  t('changed voice clip refused', codes([`M docs/lessons/voice/cache/${H}.webm`]).includes('LANE_VOICE_CACHE'));
  t('deleted voice clip refused', codes([`D docs/lessons/voice/cache/${H}.json`]).includes('LANE_VOICE_CACHE'));
  t('odd file in the cache refused', codes(['A docs/lessons/voice/cache/notes.txt']).includes('LANE_OUTSIDE'));
  t('units/ output refused', codes([`A ${U}a.js`, 'M modules/05-turbomachinery/units/t1.html']).includes('LANE_UNITS_OUTPUT'));
  t('shared runtime refused', codes([`A ${U}a.js`, 'M docs/lessons/player/player.js']).includes('LANE_OUTSIDE'));
  t('frozen skill ids refused', codes([`A ${U}a.js`, 'M docs/lessons/skill-ids.json']).includes('LANE_OUTSIDE'));
  t('kit refused', codes([`A ${U}a.js`, 'M kit/lesson/paths.js']).includes('LANE_OUTSIDE'));
  t('two unit folders refused', codes([`A ${U}a.js`, 'A modules/03-x/lessons/c1/a.js']).includes('LANE_TWO_UNITS'));
  t('--unit picks the own folder, the other is refused', codes([`A ${U}a.js`, 'A modules/03-x/lessons/c1/a.js'], 't1').includes('LANE_OTHER_UNIT'));
  t('module page sources refused', codes([`A ${U}a.js`, 'M modules/05-turbomachinery/src/body.html']).includes('LANE_OUTSIDE'));
  console.log(`lane-diff self-test: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let raw;
  try { raw = execFileSync('git', ['diff', '--name-status', '--no-renames', `${base}...${head}`], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); }
  catch (e) { console.error(`LANE_DIFF_GIT: git diff ${base}...${head} failed (${(e.stderr || e.message).toString().trim().split('\n')[0]}). Fix: git fetch origin, and check the --base and --head names`); process.exit(2); }
  const rows = raw.trim().split('\n').filter(Boolean).map(l => l.split('\t'));
  const { own, out } = classify(rows, want);
  if (want && !own && rows.length) console.log(`note: the diff does not touch modules/NN-name/lessons/${want}/`);
  console.log(`lane-diff ${base}...${head}: ${rows.length} path${rows.length === 1 ? '' : 's'}, unit folder ${own || '(none)'}${conductor ? ', conductor PR (exempt)' : ''}`);
  let pass = 0, fail = 0;
  for (const [code, st, p, why] of out) {
    if (code === 'ok') { pass++; continue; }
    if (conductor) { console.log(`exempt  [${code}] ${st} ${p}`); pass++; continue; }
    fail++; console.log(`FAIL [${code}] ${st} ${p} · fix: ${why}`);
  }
  console.log(`lane-diff: ${pass} passed, ${fail} failed`);
  process.exitCode = fail ? 1 : 0;
}
