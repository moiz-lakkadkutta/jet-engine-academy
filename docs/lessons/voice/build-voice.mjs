// Recorded narration for a lesson unit: node docs/lessons/voice/build-voice.mjs [unit dir] [--voice <id>] [--print] [--dry] [--prune] [--budget N] [--reserve N] [--browser-voice]
//   default unit: modules/05-turbomachinery/lessons/m1. Writes <unit>/voice.js (window.LESSON_VOICE), which the unit's Watch page loads.
// Owner's choice (2026-12-17): voice Alice, model eleven_v4_turbo, the "V4" recipe from the round-2 A/B (samples2/):
//   one request per step's `say` line, the neighbouring lines sent as previous_text/next_text, stability 0.4, style 0.3,
//   speaker boost, speech-only punctuation, and the step's optional `tone` as audio tags (spoken form only, never shown).
// /with-timestamps gives each sentence's start time, so the player still highlights the caption sentence by sentence.
// Each clip is converted to ~24 kbps mono Opus (WebM) with ffmpeg and cached in docs/lessons/voice/cache/<hash>.webm
// (+ <hash>.json: sentence times, characters billed), hash = sha256 of every request parameter. The cache is committed:
// a line is paid for once, on any machine, and editing one line regenerates only that line. --prune deletes cache files
// this unit no longer uses (only safe while m1 is the only voiced unit).
// Into voice.js every clip goes at the course's level, -16 LUFS with a true peak of at most -1 dB (level.mjs): the cache
// keeps the clip as recorded, and a rerun levels it again, free. test/loudness.test.mjs fails a lesson outside -17 to -15.
// The API key is read at run time from ~/.config/elevenlabs/key and is never written or printed anywhere.
// Failure (P1b hardening): every failure prints one stderr line `VOICE_<CODE>: what happened. Fix: what to do — clips done D/T`
//   and exits 1 (API/runtime) or 2 (usage). Each clip is cached the moment it is made, so a rerun resumes where it stopped;
//   voice.js is only written when every line has a clip, and a failure never falls back to the browser voice.
//   429/5xx/network errors are retried at most 3 times (backoff 1s, 2s, 4s, or the server's Retry-After); 401/403, quota
//   and a rejected model id are never retried, and a rejected model id stops the run before any further clip.
//   --browser-voice (explicit, never automatic) writes voice.js with no clips, so the player uses the browser voice; no key, no API call.
// Credits: eleven_v4_turbo bills 0.5 credit per character billed (x-character-count); the end line sets this run's credits
//   against the reserve (--reserve N, default 10,000 credits: the plan keeps ~25% of the monthly quota in reserve).
// Everything is injectable (fetch, readKey, ffmpeg, sleep, log, the unit's steps, cache dir, output file), so
//   test/build-voice.test.mjs runs it with fakes: no network, no key, no ffmpeg.
import { readFileSync, writeFileSync, existsSync, mkdirSync, renameSync, readdirSync, unlinkSync, realpathSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { unitScripts } from '../../../kit/lesson/paths.mjs';
import { level } from './level.mjs';

const require = createRequire(import.meta.url);
const root = new URL('../../../', import.meta.url).pathname;
const here = new URL('./', import.meta.url).pathname;

export const VOICES = { Xb7hH8MSUJpSbSDYk0k2: 'Alice', JBFqnCBsd6RMkjVDRZzb: 'George', Gfpl8Yo74Is0W6cPUWWT: 'Max' };
export const MODEL = 'eleven_v4_turbo';   // priced like Flash ($0.04 per 1K characters, 0.5 credit/char), with audio tags
export const CREDITS_PER_CHAR = 0.5;
export const RESERVE = 10000;             // credits held back (plan: 25% reserve ≈ 10,000 credits)
export const MAX_RETRIES = 3;             // so at most 4 attempts per clip
const SETTINGS = { stability: 0.4, similarity_boost: 0.75, style: 0.3, use_speaker_boost: true, speed: 1 };
const FORMAT = 'mp3_44100_128>opus24k-mono-webm';
const MIME = 'audio/webm;codecs=opus';
const DEFAULT_UNIT = 'modules/05-turbomachinery/lessons/m1';
const RESUME = 'rerun the same command: finished clips are cached, so it resumes';

/* a coded failure: code → `VOICE_<code>`, fix = the one-line remedy, exit 1 (API/runtime) or 2 (usage) */
export class VoiceError extends Error {
  constructor(code, message, fix, exit = 1) { super(message); this.code = code; this.fix = fix; this.exit = exit; }
}

/* the command line; a value flag eats the next word, one optional unit dir, anything else is a usage error */
const VALUE_FLAGS = ['--voice', '--budget', '--reserve'], BOOL_FLAGS = ['--print', '--dry', '--prune', '--browser-voice'];
export function parseArgs(argv = []) {
  const o = { unit: null, voiceId: 'Xb7hH8MSUJpSbSDYk0k2', budget: 10000, reserve: RESERVE, print: false, dry: false, prune: false, browserVoice: false };
  const usage = m => new VoiceError('USAGE', m, 'node docs/lessons/voice/build-voice.mjs [unit dir] [--voice <id>] [--print] [--dry] [--prune] [--budget N] [--reserve N] [--browser-voice]', 2);
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (VALUE_FLAGS.includes(a)) {
      const v = argv[++i];
      if (v == null || v.startsWith('--')) throw usage(`${a} needs a value.`);
      if (a === '--voice') o.voiceId = v;
      else { const n = +v; if (!Number.isFinite(n) || n < 0) throw usage(`${a} must be a number ≥ 0, got "${v}".`); o[a.slice(2)] = n; }
    } else if (BOOL_FLAGS.includes(a)) o[a === '--browser-voice' ? 'browserVoice' : a.slice(2)] = true;
    else if (a.startsWith('--')) throw usage(`unknown flag ${a}.`);
    else if (o.unit) throw usage(`one unit dir only (got "${o.unit}" and "${a}").`);
    else o.unit = a;
  }
  o.unit = (o.unit || DEFAULT_UNIT).replace(/\/$/, '');
  return o;
}

/* the unit's narration, loaded the way check.mjs loads it (no DOM) */
export function loadUnit(unit) {
  const ctx = { JetRef: require(root + 'kit/reference/reference.js'), console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} };
  ctx.window = ctx; vm.createContext(ctx);
  // the runtime (kit/lesson/paths.mjs, where kit/lesson/paths.js points), the skills, calc.js, the pictures and lesson.js, in page order (check.mjs does the same)
  for (const f of unitScripts(unit + '/')) {
    if (!existsSync(root + f)) throw new VoiceError('NO_UNIT', `${unit}: ${f} not found.`, 'give a unit dir relative to the repo root, e.g. modules/05-turbomachinery/lessons/m1', 2);
    vm.runInContext(readFileSync(root + f, 'utf8'), ctx, { filename: f });
  }
  const { LP, LESSON } = ctx;
  if (!LESSON?.steps?.length) throw new VoiceError('NO_STEPS', unit + ': the lesson has no steps.', 'check that lesson.js sets window.LESSON with steps', 2);
  return { LP, steps: LESSON.steps };
}

/* the spoken form of a line, sentence by sentence; offsets say where each sentence starts in the text sent */
const tidy = t => t.replace(/\s+([.,?!:;])/g, '$1').replace(/\s{2,}/g, ' ').trim();
const tonesOf = b => !b.tone ? [] : typeof b.tone === 'string' ? [b.tone] : b.tone;
function spokenLine(LP, b, tags) {
  const parts = LP.sentences(b.say).map(s => tidy(LP.spoken(s)).replace(/:\s/g, ' — ')), tones = tags ? tonesOf(b) : [];
  let text = '';
  const offsets = parts.map((p, k) => {
    // a closing question after statements gets a beat before it
    if (k) text += k === parts.length - 1 && k > 0 && /\?$/.test(p) && /[.!]$/.test(parts[k - 1]) ? ' … ' : ' ';
    const at = text.length;
    text += (tones[k] ? `[${tones[k]}] ` : '') + p;
    return at;
  });
  return { text, offsets };
}

/* the real outside world; the test swaps each of these for a fake */
const realReadKey = () => {
  const p = homedir() + '/.config/elevenlabs/key';
  return existsSync(p) ? readFileSync(p, 'utf8').replace(/\s+/g, '') : null;
};
const realFfmpeg = {
  available: () => spawnSync('ffmpeg', ['-version']).status === 0,
  encode(mp3, out) {   // mp3 bytes → ~24 kbps mono Opus WebM at `out`
    const ff = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', 'pipe:0', '-c:a', 'libopus', '-b:a', '24k', '-ac', '1', '-application', 'voip', '-f', 'webm', out], { input: mp3 });
    if (ff.status !== 0) throw Error('ffmpeg failed: ' + ff.stderr);
  },
  duration: file => +spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).stdout.toString(),
  level,   // the cached clip → the bytes voice.js carries
};

const voiceJs = (voiceId, clips) => `/* generated by docs/lessons/voice/build-voice.mjs: do not edit. Recorded narration, one Opus clip per step's say line, at -16 LUFS.
   Voice ${VOICES[voiceId] || voiceId} (${voiceId}), model ${MODEL}. Keys are the say text; t holds each sentence's start (s) for the caption highlight.
   A line without a clip uses the browser voice. */
window.LESSON_VOICE = ${JSON.stringify({ voice: VOICES[voiceId] || voiceId, voiceId, model: MODEL, mime: MIME, clips }).replace(/\},"/g, '},\n"')};
`;

/* build({ argv | args, fetch, readKey, ffmpeg, sleep, log, err, lesson: { LP, steps }, cacheDir, outFile })
   → { ok, exit, code?, done, total, hits, calls, chars, credits }. Never throws; prints, never exits. */
export async function build(o = {}) {
  const log = o.log || console.log, err = o.err || console.error;
  const fetchFn = o.fetch || globalThis.fetch, readKey = o.readKey || realReadKey, ffmpeg = o.ffmpeg || realFfmpeg;
  const sleep = o.sleep || (ms => new Promise(r => setTimeout(r, ms)));
  const st = { done: 0, total: 0, hits: 0, calls: 0, chars: 0, credits: 0 };
  let apiKey = null, a = null;
  // nothing printed may carry the key or a request header, even if a response body echoes them
  const scrub = s => { s = String(s); if (apiKey) s = s.split(apiKey).join('[key]'); return s.replace(/xi-api-key\W*\S*/gi, '[header]'); };
  const report = () => log(`clips done ${st.done}/${st.total}; cache hits ${st.hits}; API calls ${st.calls}; characters sent ${st.chars}; ` +
    `credits used ${st.credits} of reserve ${a?.reserve ?? RESERVE} (${(a?.reserve ?? RESERVE) - st.credits} left)` + (st.credits > (a?.reserve ?? RESERVE) ? ' — OVER THE RESERVE' : ''));
  try {
    a = o.args || parseArgs(o.argv || []);
    const { unit, voiceId } = a;
    const { LP, steps } = o.lesson || loadUnit(unit);
    st.total = steps.length;
    const outFile = o.outFile || root + unit + '/voice.js';

    if (a.print) { steps.forEach((b, i) => log(i + 1, spokenLine(LP, b, true).text)); return { ok: true, exit: 0, ...st }; }   // what would be sent, free

    if (a.browserVoice) {   // only on request: no clips, so the player speaks every line with the browser voice
      writeFileSync(outFile, voiceJs(voiceId, {}));
      log(`${unit}: BROWSER VOICE (--browser-voice): wrote ${outFile.replace(root, '')} with no clips; no key read, no API call`);
      return { ok: true, exit: 0, browserVoice: true, ...st };
    }

    const cacheDir = o.cacheDir || here + 'cache/';
    mkdirSync(cacheDir, { recursive: true });
    const used = new Set();
    let ready = false;
    const key = () => apiKey || (apiKey = readKey() || (() => { throw new VoiceError('NO_KEY', 'no ElevenLabs API key found.', 'put it in ~/.config/elevenlabs/key (outside the repo), or pass --browser-voice to ship without recorded narration'); })());
    const ensureReady = () => {   // checked only when a clip must be made, before the first credit is spent
      if (ready) return;
      if (!ffmpeg.available()) throw new VoiceError('NO_FFMPEG', 'ffmpeg is needed to make Opus clips.', 'brew install ffmpeg');
      key(); ready = true;
    };

    // one POST, retried on 429/5xx/network at most MAX_RETRIES times; auth, quota and model errors are final
    async function request(i, url, init) {
      for (let attempt = 1; ; attempt++) {
        let res = null, why, wait = null;
        try { res = await fetchFn(url, init); } catch (e) { why = 'network error: ' + (e?.message || e); }
        st.calls++;
        if (res?.ok) return res;
        if (res) {
          const s = res.status, body = scrub(await res.text().catch(() => '')).slice(0, 300)   /* scrub, then cut: a cut first can split the key so scrub misses it */, what = `ElevenLabs ${s} on step ${i + 1}: ${body}`;
          if (s === 402 || /quota|insufficient[ _-]?credits/i.test(body)) throw new VoiceError('QUOTA', what, 'the account is out of credits: wait for the monthly reset or raise the plan, then rerun (no retry was made)');
          if (s === 401 || s === 403) throw new VoiceError('AUTH', what, 'the API key was refused: replace ~/.config/elevenlabs/key with a valid key, then rerun (no retry was made)');
          if ((s === 400 || s === 422) && /\bmodel/i.test(body)) throw new VoiceError('MODEL', `model ${MODEL} rejected — ${what}`, `check MODEL in build-voice.mjs against the ElevenLabs model list; stopped before any further clip`);
          if (s !== 429 && s < 500) throw new VoiceError('API', what, 'fix the request the message names, then ' + RESUME);
          why = what;
          const ra = +res.headers?.get?.('retry-after');
          if (ra > 0) wait = Math.min(ra, 60) * 1000;
        }
        if (attempt > MAX_RETRIES) throw new VoiceError('RETRY_EXHAUSTED', `gave up after ${attempt} attempts — ${why}`, 'the service is busy or down: wait a few minutes, then ' + RESUME);
        const ms = wait ?? 1000 * 2 ** (attempt - 1);
        log(`  step ${i + 1}: ${scrub(why).slice(0, 160)} — retry ${attempt}/${MAX_RETRIES} in ${ms / 1000}s`);
        await sleep(ms);
      }
    }

    async function clip(i) {
      const { text, offsets } = spokenLine(LP, steps[i], true);
      const body = { text, model_id: MODEL, voice_settings: SETTINGS, previous_text: i > 0 ? spokenLine(LP, steps[i - 1]).text : undefined, next_text: i < steps.length - 1 ? spokenLine(LP, steps[i + 1]).text : undefined };
      const h = createHash('sha256').update(JSON.stringify({ voice: voiceId, body, endpoint: 'with-timestamps', format: FORMAT })).digest('hex').slice(0, 24);
      const file = cacheDir + h + '.webm', meta = cacheDir + h + '.json';
      used.add(h + '.webm'); used.add(h + '.json');
      let known = null;   // a torn or unreadable .json is a cache miss: the clip is made again
      if (existsSync(file) && existsSync(meta)) try { known = JSON.parse(readFileSync(meta, 'utf8')); } catch { known = null; }
      if (known && Array.isArray(known.t)) { st.hits++; return { file, ...known }; }   // a clip without sentence times (an A/B sample) is made again
      if (a.dry) throw new VoiceError('DRY_MISS', `--dry: no cached clip for step ${i + 1}.`, 'run without --dry to make the missing clips (this uses credits)');
      if (st.chars + text.length > a.budget) throw new VoiceError('BUDGET', `this run would send more than ${a.budget} characters (step ${i + 1} needs ${text.length} more).`, '--budget N to allow more on purpose, then ' + RESUME);
      ensureReady();
      const res = await request(i, `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/with-timestamps?output_format=mp3_44100_128`, {
        method: 'POST', headers: { 'xi-api-key': key(), 'content-type': 'application/json' }, body: JSON.stringify(body)
      });
      const billed = +(res.headers?.get?.('x-character-count') || text.length);
      st.chars += text.length; st.credits += billed * CREDITS_PER_CHAR;
      const j = await res.json(), al = j.alignment;
      // sentence start times from the character alignment of the text sent; proportional to length if it does not line up
      const aligned = !!(al && al.characters && al.characters.join('') === text);
      const times = offsets.map(o => aligned ? +al.character_start_times_seconds[o].toFixed(2) : null);
      try { ffmpeg.encode(Buffer.from(j.audio_base64 || '', 'base64'), file + '.tmp'); }
      catch (e) { throw new VoiceError('FFMPEG', `step ${i + 1}: ${e?.message || e}`.slice(0, 300), 'check the ffmpeg install (brew reinstall ffmpeg); this clip was paid for but not cached'); }
      renameSync(file + '.tmp', file);
      const dur = ffmpeg.duration(file);
      const info = { t: aligned ? times : offsets.map(o => +(dur * o / text.length).toFixed(2)), aligned, dur, billed };
      writeFileSync(meta + '.tmp', JSON.stringify(info)); renameSync(meta + '.tmp', meta);   // cached now, atomically: a later failure does not lose this clip
      return { file, ...info };
    }

    const clips = {};
    for (let i = 0; i < steps.length; i++) {
      const c = await clip(i);
      if (!ffmpeg.available()) throw new VoiceError('NO_FFMPEG', 'ffmpeg is needed to bring the clips to the course\'s level.', 'brew install ffmpeg');
      let loud;
      try { loud = ffmpeg.level(c.file); }
      catch (e) { throw new VoiceError('LEVEL', `step ${i + 1}: ${e?.message || e}`.slice(0, 300), 'measure the cached clip with docs/lessons/voice/level.mjs; it is still in the cache, so nothing is paid for again'); }
      st.done++;
      // keyed by the line as written (what the player is asked to say); t = each sentence's start, in seconds
      clips[steps[i].say] = { a: loud.toString('base64'), t: c.t };
    }
    writeFileSync(outFile, voiceJs(voiceId, clips));
    log(`${unit}: ${steps.length} lines → ${outFile.replace(root, '')}`);
    report();
    if (a.prune) {
      const dead = readdirSync(cacheDir).filter(f => !used.has(f));
      dead.forEach(f => unlinkSync(cacheDir + f));
      log(`pruned ${dead.length} unused cache files`);
    }
    return { ok: true, exit: 0, ...st };
  } catch (e) {
    const ve = e instanceof VoiceError ? e : new VoiceError('RUNTIME', String(e?.message || e), RESUME);
    if (st.total && !a?.print) { log(`voice.js NOT written (no browser-voice fallback; --browser-voice does that on purpose)`); report(); }
    err(scrub(`VOICE_${ve.code}: ${ve.message} Fix: ${ve.fix} — clips done ${st.done}/${st.total || '?'}`).replace(/\s*\n\s*/g, ' '));
    return { ok: false, exit: ve.exit, code: ve.code, ...st };
  }
}

/* run directly: the CLI */
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const r = await build({ argv: process.argv.slice(2) });
  process.exitCode = r.exit;
}
