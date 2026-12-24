// build-voice.mjs failure handling, with a fake fetch, fake ffmpeg and a dummy key: no network, no real key, no ffmpeg.
// node docs/lessons/voice/test/build-voice.test.mjs → last line `build-voice: N passed, M failed`, exit 1 on any failure.
// Every run writes into a temp dir (cache + voice.js), removed at the end; the repo's cache and voice.js files are never touched.
import { mkdtempSync, rmSync, existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build, MAX_RETRIES } from '../build-voice.mjs';

const KEY = 'sk_DUMMY_test_key_0123456789abcdef';
let passed = 0, failed = 0;
const allOut = [];   // every line any run printed, for the key-leak check
const ok = (cond, name, extra = '') => { if (cond) passed++; else { failed++; console.log(`FAIL ${name}${extra ? ' — ' + extra : ''}`); } };

/* a tiny fake unit: sentences split on . ? !, spoken form = written form */
const LP = { sentences: s => s.match(/[^.?!]+[.?!]+/g).map(x => x.trim()), spoken: s => s };
const lesson = n => ({ LP, steps: Array.from({ length: n }, (_, i) => ({ say: `Line ${i + 1} is here. It has two sentences.` })) });

/* fake HTTP: `plan` is a list consumed one per call; each item is a status number, {status, body, headers}, or 'throw' */
const response = (status, body = '', headers = {}) => ({
  ok: status >= 200 && status < 300, status,
  headers: { get: k => headers[k.toLowerCase()] ?? null },
  text: async () => typeof body === 'string' ? body : JSON.stringify(body),
  json: async () => body,
});
function fakeFetch(plan) {
  const f = async (url, init) => {
    f.calls.push({ url, init });
    const p = plan.length ? plan.shift() : 200;
    if (p === 'throw') throw Error('ECONNRESET socket hang up');
    const { status, body, headers } = typeof p === 'number' ? { status: p } : p;
    if (status === 200) {
      const text = JSON.parse(init.body).text;
      return response(200, { audio_base64: Buffer.from('fake-mp3:' + text).toString('base64'), alignment: { characters: [...text], character_start_times_seconds: [...text].map((_, k) => k * 0.05) } }, headers || {});
    }
    return response(status, body ?? '', headers || {});
  };
  f.calls = [];
  return f;
}
const fakeFfmpeg = { available: () => true, encode: (buf, out) => writeFileSync(out, buf), duration: () => 2, level: file => Buffer.concat([Buffer.from('levelled:'), readFileSync(file)]) };

const tmp = mkdtempSync(join(tmpdir(), 'build-voice-test-'));
let n = 0;
/* one build run in a fresh (or given) cache dir, output captured */
async function run({ plan = [], steps = 3, argv = [], dir, readKey = () => KEY, ffmpeg = fakeFfmpeg, fetchFn } = {}) {
  dir ||= mkdtempSync(join(tmp, `run${++n}-`)) + '/';
  const out = [], errs = [], sleeps = [], fetch = fetchFn || fakeFetch(plan);
  let keyReads = 0;
  const r = await build({
    argv, lesson: lesson(steps), cacheDir: dir, outFile: dir + 'voice.js', fetch, ffmpeg,
    readKey: () => { keyReads++; return readKey(); }, sleep: async ms => { sleeps.push(ms); },
    log: (...a) => out.push(a.join(' ')), err: (...a) => errs.push(a.join(' ')),
  });
  allOut.push(...out, ...errs);
  return { r, out, errs, sleeps, fetch, dir, keyReads, voiceJs: existsSync(dir + 'voice.js') ? readFileSync(dir + 'voice.js', 'utf8') : null };
}
const one = (errs, code) => errs.length === 1 && errs[0].startsWith(`VOICE_${code}:`) && /Fix: /.test(errs[0]);

try {
  // (a) 429 then 200: retried once after 1 s, clip made, run completes
  { const t = await run({ plan: [429, 200, 200], steps: 2 });
    ok(t.r.ok && t.r.exit === 0, 'a: 429 then 200 succeeds', JSON.stringify(t.r));
    ok(t.fetch.calls.length === 3, 'a: one retry (3 fetches for 2 clips)', t.fetch.calls.length);
    ok(JSON.stringify(t.sleeps) === '[1000]', 'a: backoff 1 s', JSON.stringify(t.sleeps));
    ok(t.voiceJs && Object.keys(JSON.parse(t.voiceJs.match(/LESSON_VOICE = ([\s\S]*);\n$/)[1]).clips).length === 2, 'a: voice.js has both clips');
    ok(t.r.calls === 3 && t.r.done === 2, 'a: counts calls and clips', JSON.stringify(t.r)); }
  // (a2) 429 with Retry-After is honoured
  { const t = await run({ plan: [{ status: 429, body: 'rate limited', headers: { 'retry-after': '7' } }], steps: 1 });
    ok(t.r.ok && JSON.stringify(t.sleeps) === '[7000]', 'a2: Retry-After 7 → waits 7 s', JSON.stringify(t.sleeps)); }

  // (b) 401: no retry, VOICE_AUTH, one fetch, non-zero, voice.js not written
  { const t = await run({ plan: [{ status: 401, body: { detail: { status: 'invalid_api_key', message: `bad key ${KEY}; header xi-api-key: ${KEY}` } } }] });
    ok(!t.r.ok && t.r.exit === 1 && t.r.code === 'AUTH', 'b: 401 → AUTH exit 1', JSON.stringify(t.r));
    ok(t.fetch.calls.length === 1 && t.sleeps.length === 0, 'b: 401 not retried', t.fetch.calls.length);
    ok(one(t.errs, 'AUTH') && /clips done 0\/3/.test(t.errs[0]), 'b: one coded stderr line with clips done', t.errs.join(' | '));
    ok(t.voiceJs === null, 'b: no voice.js (no silent browser-voice fallback)');
    ok(t.out.some(l => /NOT written/.test(l)), 'b: says voice.js was not written'); }
  // (b2) 403 is final too
  { const t = await run({ plan: [403] });
    ok(t.r.code === 'AUTH' && t.fetch.calls.length === 1, 'b2: 403 → AUTH, no retry'); }

  // (c) quota: 401 quota_exceeded, 429 insufficient credits, 402 → VOICE_QUOTA, never retried
  for (const [name, p] of [
    ['401 quota_exceeded', { status: 401, body: { detail: { status: 'quota_exceeded', message: 'This request exceeds your quota of 10000.' } } }],
    ['429 insufficient credits', { status: 429, body: { detail: { message: 'Insufficient credits for this request' } } }],
    ['402', { status: 402, body: 'payment required' }],
  ]) {
    const t = await run({ plan: [p] });
    ok(t.r.code === 'QUOTA' && t.r.exit === 1 && one(t.errs, 'QUOTA'), `c: ${name} → QUOTA`, t.errs.join(' | '));
    ok(t.fetch.calls.length === 1 && t.sleeps.length === 0, `c: ${name} not retried`, t.fetch.calls.length);
  }

  // (d) 5xx/network ×4 after one good clip: gives up after 4 attempts (3 retries, 1-2-4 s), done/total printed
  { const t = await run({ plan: [200, 500, 'throw', 502, 503] });
    ok(t.r.code === 'RETRY_EXHAUSTED' && t.r.exit === 1, 'd: → RETRY_EXHAUSTED exit 1', JSON.stringify(t.r));
    ok(t.fetch.calls.length === 1 + MAX_RETRIES + 1, 'd: 4 attempts on the failing clip', t.fetch.calls.length);
    ok(JSON.stringify(t.sleeps) === '[1000,2000,4000]', 'd: exponential backoff', JSON.stringify(t.sleeps));
    ok(one(t.errs, 'RETRY_EXHAUSTED') && /clips done 1\/3/.test(t.errs[0]), 'd: clips done 1/3', t.errs.join(' | '));
    ok(readdirSync(t.dir).filter(f => f.endsWith('.webm')).length === 1, 'd: the finished clip stays cached'); }

  // (e) model rejected on clip 2: fail fast, clip 3 never requested
  { const t = await run({ plan: [200, { status: 422, body: { detail: { status: 'invalid_model_id', message: 'model_id eleven_v4_turbo does not exist' } } }], steps: 3 });
    ok(t.r.code === 'MODEL' && one(t.errs, 'MODEL'), 'e: → MODEL', t.errs.join(' | '));
    ok(t.fetch.calls.length === 2 && t.sleeps.length === 0, 'e: stops before clip 3, no retry', t.fetch.calls.length);
    ok(/clips done 1\/3/.test(t.errs[0]), 'e: clips done 1/3'); }
  // (e2) a 400 that is not about the model is a plain API error, not retried
  { const t = await run({ plan: [{ status: 400, body: { detail: 'text too long' } }] });
    ok(t.r.code === 'API' && t.fetch.calls.length === 1, 'e2: other 400 → API, no retry', t.errs.join(' | ')); }

  // (f) resume: run 1 makes clips 1–2 and fails on 3 of 5; run 2 (same cache) requests only clips 3–5
  { const r1 = await run({ plan: [200, 200, 401], steps: 5 });
    ok(r1.r.code === 'AUTH' && r1.r.done === 2 && /clips done 2\/5/.test(r1.errs[0]), 'f: run 1 stops at 2/5', r1.errs.join(' | '));
    const r2 = await run({ plan: [], steps: 5, dir: r1.dir });
    ok(r2.r.ok && r2.r.hits === 2 && r2.r.done === 5, 'f: run 2 completes 5/5 with 2 cache hits', JSON.stringify(r2.r));
    ok(r2.fetch.calls.length === 3, 'f: run 2 fetches only the 3 missing clips', r2.fetch.calls.length);
    const r3 = await run({ plan: ['throw'], steps: 5, dir: r1.dir, readKey: () => { throw Error('key must not be read'); } });
    ok(r3.r.ok && r3.fetch.calls.length === 0 && r3.keyReads === 0, 'f: run 3 all cached → no fetch, no key read', JSON.stringify(r3.r)); }

  // (g) --browser-voice: 0 fetches, no key needed, voice.js with no clips
  { const t = await run({ argv: ['--browser-voice'], readKey: () => null, fetchFn: Object.assign(async () => { throw Error('no fetch allowed'); }, { calls: [] }) });
    ok(t.r.ok && t.r.exit === 0 && t.keyReads === 0, 'g: browser voice ok without a key', JSON.stringify(t.r));
    ok(t.voiceJs && /"clips":\{\}/.test(t.voiceJs), 'g: voice.js has no clips');
    ok(t.out.some(l => /BROWSER VOICE/.test(l)), 'g: says it is the browser voice'); }

  // other coded failures: no key, no ffmpeg, --dry miss, budget, usage
  { const t = await run({ readKey: () => null });
    ok(t.r.code === 'NO_KEY' && t.fetch.calls.length === 0 && one(t.errs, 'NO_KEY'), 'no key → NO_KEY before any fetch'); }
  { const t = await run({ ffmpeg: { ...fakeFfmpeg, available: () => false } });
    ok(t.r.code === 'NO_FFMPEG' && t.fetch.calls.length === 0, 'no ffmpeg → NO_FFMPEG before any fetch'); }
  { const t = await run({ argv: ['--dry'] });
    ok(t.r.code === 'DRY_MISS' && t.r.exit === 1 && t.fetch.calls.length === 0 && t.keyReads === 0, '--dry miss → DRY_MISS, no fetch, no key'); }
  { const t = await run({ argv: ['--budget', '60'], steps: 3 });   // each line is 37 characters: one fits, the second would not
    ok(t.r.code === 'BUDGET' && t.r.done === 1 && t.fetch.calls.length === 1, 'budget → BUDGET after 1 clip', JSON.stringify(t.r)); }
  { const t = await run({ argv: ['--reserve'] });
    ok(t.r.code === 'USAGE' && t.r.exit === 2 && t.fetch.calls.length === 0, 'usage error → exit 2'); }
  { const t = await run({ argv: ['--nope'] });
    ok(t.r.code === 'USAGE' && t.r.exit === 2, 'unknown flag → exit 2'); }
  { const t = await run({ plan: [], ffmpeg: { ...fakeFfmpeg, encode: () => { throw Error('ffmpeg failed: boom'); } } });
    ok(t.r.code === 'FFMPEG' && t.r.exit === 1, 'ffmpeg encode failure → FFMPEG'); }

  // (i) credits: billed x-character-count × 0.5, set against --reserve
  { const t = await run({ plan: [{ status: 200, headers: { 'x-character-count': '100' } }, { status: 200, headers: { 'x-character-count': '61' } }], steps: 2, argv: ['--reserve', '500'] });
    const line = t.out.find(l => /^clips done/.test(l)) || '';
    ok(t.r.credits === 80.5, 'i: credits = (100 + 61) × 0.5', t.r.credits);
    ok(/clips done 2\/2; cache hits 0; API calls 2; characters sent 74; credits used 80\.5 of reserve 500 \(419\.5 left\)/.test(line), 'i: end line arithmetic', line); }
  { const t = await run({ plan: [], steps: 1 });   // no header → billed = characters sent
    ok(t.out.some(l => /characters sent 37; credits used 18\.5 of reserve 10000 \(9981\.5 left\)/.test(l)), 'i: default reserve, billed falls back to characters', t.out.join(' | ')); }

  // (j) review #49: a key that straddles the 300-character cut is still scrubbed (scrub first, then cut)
  { const t = await run({ plan: [{ status: 400, body: 'x'.repeat(290) + KEY + ' echoed back' }], steps: 1 });
    ok(t.r.code === 'API' && !t.errs.concat(t.out).some(l => l.includes(KEY.slice(0, 10))), 'j: a key across the cut is never printed, not even in part', t.errs.join(' | ').slice(-80)); }
  // (k) review #49: the cache's .json is written atomically, and a torn one is a miss, not a crash
  { const t = await run({ plan: [200, 200], steps: 2 }), dir = t.dir;
    const metas = readdirSync(dir).filter(f => /^[0-9a-f]{24}\.json$/.test(f));
    ok(t.r.ok && metas.length === 2 && !readdirSync(dir).some(f => f.endsWith('.tmp')), 'k: two .json written, no .tmp left', readdirSync(dir).join(' '));
    writeFileSync(dir + metas[0], '{"t":[0,1.2');   // a write cut off half way
    const t2 = await run({ plan: [200], steps: 2, dir });
    ok(t2.r.ok && t2.fetch.calls.length === 1 && JSON.parse(readFileSync(dir + metas[0], 'utf8')).t.length === 2, 'k: the torn .json is a cache miss: 1 clip made again, 1 hit', JSON.stringify(t2.r) + ' ' + t2.errs.join(' | ')); }

  // (l) voice.js carries the levelled clip, the cache keeps the recording, and a clip that cannot be levelled stops the build
  { const t = await run({ plan: [200], steps: 1 }), clip = t.voiceJs && Object.values(JSON.parse(t.voiceJs.match(/LESSON_VOICE = ([\s\S]*);\n$/)[1]).clips)[0];
    ok(clip && Buffer.from(clip.a, 'base64').toString().startsWith('levelled:fake-mp3:'), 'l: voice.js has the levelled clip');
    ok(readFileSync(t.dir + readdirSync(t.dir).find(f => f.endsWith('.webm')), 'utf8').startsWith('fake-mp3:'), 'l: the cached clip stays as recorded');
    const t2 = await run({ steps: 1, dir: t.dir, ffmpeg: { ...fakeFfmpeg, level: () => { throw Error('too quiet'); } } });
    ok(t2.r.code === 'LEVEL' && t2.r.exit === 1 && t2.fetch.calls.length === 0 && one(t2.errs, 'LEVEL'), 'l: → LEVEL, nothing paid for again', t2.errs.join(' | '));
    const t3 = await run({ steps: 1, dir: t.dir, ffmpeg: { ...fakeFfmpeg, available: () => false } });
    ok(t3.r.code === 'NO_FFMPEG', 'l: every clip cached but no ffmpeg → NO_FFMPEG', JSON.stringify(t3.r)); }

  // (h) the dummy key never appears in anything printed, though a response echoed it; it was sent only as the header
  ok(!allOut.some(l => l.includes(KEY)), 'h: key never printed', allOut.find(l => l.includes(KEY)));
  ok(!allOut.some(l => /xi-api-key/i.test(l)), 'h: request header never printed');
  { const t = await run({ plan: [200], steps: 1 });
    ok(t.fetch.calls[0].init.headers['xi-api-key'] === KEY, 'h: key sent as the xi-api-key header'); }
} catch (e) {
  failed++; console.log('FAIL threw: ' + (e?.stack || e));
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
console.log(`build-voice: ${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
