// Every recorded clip a lesson carries is as loud as the course asks: -17 to -15 LUFS, true peak at most -1 dB, and its
// sentence times lie inside it. Measures each clip of every modules/*/lessons/*/voice.js with ffmpeg; plays nothing, needs
// no key and no network. Without ffmpeg it fails and says so: an unmeasured clip is not a passed one.
//   node docs/lessons/voice/test/loudness.test.mjs [--plant quiet|loud|peak]
// The three planted clips are tried in every run and must each be refused; --plant puts one into the first lesson, so the
// whole run fails.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { measure, faults } from '../level.mjs';

const ROOT = fileURLToPath(new URL('../../../../', import.meta.url)), plant = process.argv.includes('--plant') ? process.argv[process.argv.indexOf('--plant') + 1] : '';
let passed = 0, failed = 0; const ok = (c, m) => { if (c) passed++; else { failed++; console.log('FAIL ' + m); } };
const done = () => { console.log(`voice loudness: ${passed} passed, ${failed} failed`); process.exit(failed ? 1 : 0); };
if (spawnSync('ffmpeg', ['-version']).status !== 0) { ok(false, 'ffmpeg is needed to measure the clips. Fix: brew install ffmpeg'); done(); }

const lessons = readdirSync(ROOT + 'modules').flatMap(m => { const d = `modules/${m}/lessons/`; return existsSync(ROOT + d) ? readdirSync(ROOT + d).map(u => `${d}${u}/voice.js`).filter(f => existsSync(ROOT + f)) : []; });
const clipsOf = f => { const w = { window: {} }; vm.runInNewContext(readFileSync(ROOT + f, 'utf8'), w, { filename: f }); return Object.entries((w.window.LESSON_VOICE || {}).clips || {}); };
ok(lessons.length > 0, 'there are recorded lessons to measure');

/* a clip changed on purpose, from a real one: 8 dB down as the recordings were, 4 dB up, or one click at full level */
const change = { quiet: 'volume=-8dB', loud: 'volume=4dB,alimiter=limit=-2dB:level=false', peak: "aeval='if(between(t,1,1.002),0.99,val(0))'" };
const spoil = (a, how) => spawnSync('ffmpeg', ['-loglevel', 'error', '-i', 'pipe:0', '-af', change[how], '-c:a', 'pcm_f32le', '-f', 'wav', 'pipe:1'], { input: a, maxBuffer: 1 << 28 }).stdout;
if (plant && !change[plant]) { ok(false, 'no such fault: ' + plant); done(); }

let first = null;
for (const f of lessons) for (const [i, [say, c]] of clipsOf(f).entries()) {
  let a = Buffer.from(c.a, 'base64'); first ||= a; if (plant && a === first) a = spoil(a, plant);
  const m = measure(a), bad = faults(m);
  ok(!bad.length, `${f} clip ${i + 1} ("${say.slice(0, 40)}…"): ${bad.join('; ')}. Fix: node docs/lessons/voice/build-voice.mjs ${f.replace('/voice.js', '')} --dry`);
  ok(c.t.every((t, k) => t >= 0 && t < m.dur && (!k || t > c.t[k - 1])), `${f} clip ${i + 1}: its sentence times ${JSON.stringify(c.t)} lie inside its ${m.dur.toFixed(2)} s, in order`);
}
if (first) for (const how of Object.keys(change)) { const m = measure(spoil(first, how)), bad = faults(m).join('; ');
  ok(how === 'peak' ? /peak/.test(bad) : /LUFS/.test(bad), `a clip made wrong on purpose (${how}) is refused: ${m.lufs} LUFS, peak ${m.peak} dB`); }
done();
