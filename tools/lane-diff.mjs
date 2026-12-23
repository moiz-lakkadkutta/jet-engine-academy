#!/usr/bin/env node
/* Lane rule 1 for unit lanes (CREW.md, "U-lane quick start"), run in the merge gate:
     node tools/lane-diff.mjs --base origin/main [--unit <id>] [--head HEAD] [--conductor]
   Applies the U-lane allowlist to `git diff --raw --no-renames <base>...<head>` (the PR's own changes):
     - the lane's own unit folder, modules/NN-name/lessons/<unit>/ (anything inside it: added, changed or deleted);
     - add-only, hash-named voice clips in docs/lessons/voice/cache/ (<24 hex>.webm and <24 hex>.json, status A).
   Everything else fails, with units/ (the P2 build output) named on its own. Inside the own folder two things fail too: a
   symlink anywhere (mode 120000: LANE_SYMLINK) and a change to the unit's check-allow.json (LANE_WAIVER: waivers are the
   conductor's call). The unit is --unit, or the one unit folder the
   diff touches; a diff that touches two unit folders fails. --conductor exempts a conductor PR (prints, exits 0).
   Exit 0 when every path is allowed, 1 when one is not, 2 on a usage or git error. Last line: "lane-diff: N passed, M failed". */
import { execFileSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2), opt = k => { const i = args.indexOf(k); return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : null; };
const base = opt('--base'), head = opt('--head') || 'HEAD', want = opt('--unit'), conductor = args.includes('--conductor');
const SELF_TEST = args.includes('--self-test');
if (!base && !SELF_TEST) { console.error('LANE_DIFF_USAGE: no --base. Fix: node tools/lane-diff.mjs --base origin/main [--unit <id>]'); process.exit(2); }

const UNIT_DIR = /^modules\/\d{2}-[a-z0-9-]+\/lessons\/([a-z0-9][a-z0-9-]*)\//;
const VOICE = /^docs\/lessons\/voice\/cache\/[0-9a-f]{24}\.(?:webm|json)$/;

/* git diff --raw: ":<old mode> <new mode> <old sha> <new sha> <status>\t<path>" → [status, path, new mode] (120000: a symlink) */
export const parseRaw = raw => raw.trim().split('\n').filter(Boolean).map(l => { const [meta, p] = l.split('\t'), f = meta.replace(/^:/, '').split(' '); return [f[4][0], p, f[1]]; });

export function classify(rows, unit) {
  const units = [...new Set(rows.map(([, p]) => (UNIT_DIR.exec(p) || [])[0]).filter(Boolean))];
  const own = unit ? units.find(u => UNIT_DIR.exec(u)[1] === unit) || null : units.length === 1 ? units[0] : null;
  const out = [];
  if (!unit && units.length > 1) out.push(['LANE_TWO_UNITS', '', units.join(', '), 'a unit lane changes one unit folder: split the PR, or name the unit with --unit']);
  for (const [st, p, mode] of rows) {
    if (mode === '120000') { out.push(['LANE_SYMLINK', st, p, 'no symlinks: a link can point at the runtime or outside the repo. Commit the real file']); continue; }
    if (mode === '160000') { out.push(['LANE_GITLINK', st, p, 'no submodules (gitlinks): a lane commits real files only']); continue; }
    if (own && p === own + 'check-allow.json') { out.push(['LANE_WAIVER', st, p, 'a waiver is the conductor\'s call: ask in the PR (the conductor reviews it and merges it as a conductor PR)']); continue; }
    if (own && p.startsWith(own)) { out.push(['ok', st, p, 'own unit folder']); continue; }
    if (VOICE.test(p)) { out.push(st === 'A' ? ['ok', st, p, 'new voice clip (add-only cache)'] : ['LANE_VOICE_CACHE', st, p, 'the voice cache is add-only: never change or delete a clip, add a new one']); continue; }
    if (/^(?:modules\/[^/]+\/)?units\//.test(p) || /\/units\//.test(p)) { out.push(['LANE_UNITS_OUTPUT', st, p, 'units/ is the P2 build output: never edit it, the conductor rebuilds it']); continue; }
    if (UNIT_DIR.test(p)) { out.push(['LANE_OTHER_UNIT', st, p, `another unit's folder: only ${own || '(your unit)'} is yours`]); continue; }
    if (p === 'docs/lessons/review/index.html') { out.push(['LANE_REVIEW_PAGE', st, p, 'the Review page is written from each lesson\'s own review.json at the merge (tools/build-review.mjs): take main\'s version (git checkout origin/main -- ' + p + ') and keep your entry in your folder']); continue; }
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
  t('shared runtime refused', codes([`A ${U}a.js`, 'M kit/lesson/player.js']).includes('LANE_OUTSIDE'));
  t('frozen skill ids refused', codes([`A ${U}a.js`, 'M docs/lessons/skill-ids.json']).includes('LANE_OUTSIDE'));
  t('the lesson\'s own review entry allowed', codes([`A ${U}review.json`]).every(c => c === 'ok'));
  t('the Review page refused', codes([`A ${U}review.json`, 'M docs/lessons/review/index.html']).join() === 'ok,LANE_REVIEW_PAGE');
  t('kit refused', codes([`A ${U}a.js`, 'M kit/lesson/paths.js']).includes('LANE_OUTSIDE'));
  t('two unit folders refused', codes([`A ${U}a.js`, 'A modules/03-x/lessons/c1/a.js']).includes('LANE_TWO_UNITS'));
  t('--unit picks the own folder, the other is refused', codes([`A ${U}a.js`, 'A modules/03-x/lessons/c1/a.js'], 't1').includes('LANE_OTHER_UNIT'));
  t('a symlink in the own folder refused', classify([['A', `${U}practice.js`, '120000']], 't1').out.some(o => o[0] === 'LANE_SYMLINK'));
  t('a gitlink (submodule) in the own folder refused', classify([['A', `${U}vendor`, '160000']], 't1').out.some(o => o[0] === 'LANE_GITLINK'));
  t('a symlink in the voice cache refused', classify([['A', `docs/lessons/voice/cache/${H}.json`, '120000']]).out.some(o => o[0] === 'LANE_SYMLINK'));
  t('the lane\'s own check-allow.json refused', codes([`A ${U}a.js`, `M ${U}check-allow.json`]).includes('LANE_WAIVER'));
  t('--raw parsed: status, path, new mode', JSON.stringify(parseRaw(`:000000 120000 ${'0'.repeat(40)} ${'1'.repeat(40)} A\t${U}x.js\n:100644 100644 ${'2'.repeat(40)} ${'3'.repeat(40)} M\t${U}y.js\n`)) === JSON.stringify([['A', U + 'x.js', '120000'], ['M', U + 'y.js', '100644']]));
  t('module page sources refused', codes([`A ${U}a.js`, 'M modules/05-turbomachinery/src/body.html']).includes('LANE_OUTSIDE'));
  console.log(`lane-diff self-test: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
}

if (process.argv[1] && realpathSync(resolve(process.argv[1])) === realpathSync(fileURLToPath(import.meta.url))) {   // realpath: /var and /private/var are one folder on macOS
  let raw;
  try { raw = execFileSync('git', ['diff', '--raw', '--no-renames', '--no-abbrev', `${base}...${head}`], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); }
  catch (e) { console.error(`LANE_DIFF_GIT: git diff ${base}...${head} failed (${(e.stderr || e.message).toString().trim().split('\n')[0]}). Fix: git fetch origin, and check the --base and --head names`); process.exit(2); }
  const rows = parseRaw(raw);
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
