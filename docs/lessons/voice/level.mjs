// How loud a recorded clip is, and the one way to bring it to the course's level: -16 LUFS (the podcast level), true peak
// at most -1 dB. build-voice.mjs levels every clip on its way from the cache into voice.js; the cache keeps the clip as it
// was recorded. test/loudness.test.mjs measures what the lessons carry. Needs ffmpeg (ebur128, alimiter, libopus).
//   node docs/lessons/voice/level.mjs <file.webm> …   prints each file's loudness and peak
import { mkdtempSync, readFileSync, rmSync, realpathSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const TARGET = -16, RANGE = [-17, -15], PEAK = -1;   // LUFS, LUFS, dBTP
const NEAR = 0.3, ROOM = 0.3;   // the level aims closer than the range asks, and stays this far under the peak
const run = (args, input) => { const p = spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...args], { input, maxBuffer: 1 << 28 }); if (p.status !== 0) throw Error('ffmpeg failed: ' + (p.stderr || p.error)); return p; };

/* a clip (its path or its bytes) → { lufs, peak (dBTP), dur (s) }, decoded as a browser does */
export function measure(clip) {
  const file = typeof clip === 'string', log = run(['-i', file ? clip : 'pipe:0', '-af', 'ebur128=peak=true', '-f', 'null', '-'], file ? undefined : clip).stderr.toString();
  const sum = log.slice(log.lastIndexOf('Summary:')), n = re => { const m = re.exec(sum); return m ? +m[1] : NaN; };
  const pcm = run(['-loglevel', 'error', '-i', file ? clip : 'pipe:0', '-ac', '1', '-ar', '48000', '-f', 's16le', 'pipe:1'], file ? undefined : clip).stdout.length;
  return { lufs: n(/I:\s+(-?[\d.]+) LUFS/), peak: n(/Peak:\s+(-?[\d.]+) dBFS/), dur: pcm / 2 / 48000 };
}
/* what is wrong with a measured clip; [] when it is right */
export function faults({ lufs, peak }) {
  const out = [];
  if (!(lufs >= RANGE[0] && lufs <= RANGE[1])) out.push(`${lufs} LUFS, not ${RANGE[0]} to ${RANGE[1]}`);
  if (!(peak <= PEAK)) out.push(`peak ${peak} dB, over ${PEAK}`);
  return out;
}
/* the clip at `file` → the bytes of the same clip at the course's level: one gain for the whole clip, so what was quiet
   stays quieter than what was loud, and a limiter for the few peaks that would then pass -1 dB. It works at 192 kHz so
   that it sees the peaks between the samples, and gives its look-ahead back (latency=1), so no word moves. The encoder
   moves both figures a little, so the encoded clip is measured and the two settings corrected until it is right. */
export function level(file) {
  const dir = mkdtempSync(join(tmpdir(), 'level-')), out = join(dir, 'clip.webm');
  try {
    const was = measure(file); let gain = TARGET - was.lufs, limit = PEAK - 1, now = null;
    if (!Number.isFinite(gain)) throw Error('no loudness: the clip is silent or cannot be read');
    for (let i = 0; i < 8; i++) {
      run(['-loglevel', 'error', '-y', '-i', file, '-af', `aresample=192000,volume=${gain.toFixed(2)}dB,alimiter=limit=${limit.toFixed(2)}dB:attack=5:release=60:level=false:latency=1,aresample=48000`,
        '-c:a', 'libopus', '-b:a', '24k', '-ac', '1', '-application', 'voip', '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact', '-f', 'webm', out]);
      now = measure(out);
      if (Math.abs(now.dur - was.dur) > 0.021) throw Error(`the clip's length changed from ${was.dur} to ${now.dur} s`);   // one Opus frame
      if (Math.abs(now.lufs - TARGET) <= NEAR && now.peak <= PEAK - ROOM) return readFileSync(out);
      gain += TARGET - now.lufs; limit -= Math.max(0, now.peak - (PEAK - ROOM));
    }
    throw Error(`could not bring the clip to ${TARGET} LUFS (${now.lufs} LUFS, peak ${now.peak} dB)`);
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url))
  for (const f of process.argv.slice(2)) { const m = measure(f); console.log(`${f}  ${m.lufs} LUFS  peak ${m.peak} dB  ${m.dur.toFixed(2)} s  ${faults(m).join('; ') || 'ok'}`); }
