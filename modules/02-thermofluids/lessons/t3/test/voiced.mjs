/* t3's built page in its two states, for the tests that share it:
     BARE     without a recording: the browser's own voice reads everything
     VOICED   with one. REAL: the page's own recording. As long as the page has none, a stand-in takes its place: silent clips under the lesson's own
              lines, put where tools/build-units.mjs and fun/open-voice.js put the real ones. It shows how the page behaves, not how it sounds
   Run by itself (node modules/02-thermofluids/lessons/t3/test/voiced.mjs) it checks these two states, without a browser, and plants three faults. */
import { readFileSync } from 'node:fs'; import { pathToFileURL } from 'node:url';
const root = new URL('../../../../../', import.meta.url), HTML = readFileSync(new URL('modules/02-thermofluids/units/t3.html', root), 'utf8');
const { loadUnit } = await import(new URL('docs/lessons/voice/build-voice.mjs', root)), { LP, steps } = loadUnit('modules/02-thermofluids/lessons/t3');
export const swap = (h, a, z) => { const n = h.split(a).length - 1; if (n !== 1) throw new Error(`found ${n} times, not once: ${a}`); return h.replace(a, () => z); };
const OPEN = /window\.T3_OPEN_VOICE *= *\{ *mime: *'audio\/webm;codecs=opus'[^}]*\}, *a: *'[A-Za-z0-9+\/=]+' *\};?/, WATCH = /<script type="application\/json" id="u-voice">[^<]*<\/script>/, NONE = /window\.T3_OPEN_VOICE *= *null;?/;
const real = h => { const o = OPEN.test(h), w = WATCH.test(h); if (o !== w) throw new Error('only one of the opening and the Watch has a recording'); return o; };
export const SILENCE = /SILENCE = \{ a: '([A-Za-z0-9+\/=]+)'/.exec(readFileSync(new URL('../fun/quiet.js', import.meta.url), 'utf8'))[1];
export const REAL = real(HTML), PAGE = HTML, BARE = REAL ? swap(swap(swap(HTML, OPEN, 'window.T3_OPEN_VOICE = null;'), WATCH, ''), '"voice":true', '"voice":false') : HTML;
const standIn = h => { const a = SILENCE, T = [...readFileSync(new URL('../fun/open.js', import.meta.url), 'utf8').matchAll(/\{ t: ([\d.]+), scene: '\w+', say: '/g)].map(m => +m[1]);
  const clips = Object.fromEntries(steps.map(b => { const n = LP.sentences(b.say).length; return [b.say, { a, t: Array.from({ length: n }, (_, i) => +(i * 2.8 / n).toFixed(2)) }]; }));
  return swap(swap(swap(h, NONE, `window.T3_OPEN_VOICE = { mime: 'audio/webm;codecs=opus', t: ${JSON.stringify(T)}, end: ${/end: ([\d.]+), css/.exec(h)[1]}, moves: {}, a: '${a}' };`), '</body>\n</html>', `<script type="application/json" id="u-voice">${JSON.stringify({ voice: 'stand-in', mime: 'audio/webm;codecs=opus', clips }).replace(/</g, '\\u003c')}</script>\n</body>\n</html>`), '"voice":false', '"voice":true'); };
export const VOICED = REAL ? HTML : standIn(HTML), LEAST = REAL ? 5e4 : 2e3;   // LEAST: the letters a clip has at least
const clipsOf = h => JSON.parse(WATCH.exec(h)[0].replace(/^<[^>]*>|<\/script>$/g, '')).clips;
export const CLIPS = clipsOf(VOICED), STEPS = steps, sentences = LP.sentences;

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } }, throws = f => { try { f(); return ''; } catch (e) { return e.message; } };
  ok(!OPEN.test(BARE) && !WATCH.test(BARE) && NONE.test(BARE) && BARE.includes('"voice":false'), 'BARE still has a recording'); ok(real(VOICED) && VOICED.includes('"voice":true') && !NONE.test(VOICED), 'VOICED has no recording');
  ok(steps.every(s => CLIPS[s.say]?.a.length > (REAL ? 5e3 : 1e3)) && Object.keys(CLIPS).length === steps.length, `${Object.keys(CLIPS).length} clips for ${steps.length} lines`); ok(REAL || Object.values(CLIPS).every(c => c.a === SILENCE), 'the stand-in is not silent');
  ok(/only one/.test(throws(() => real(VOICED.replace(WATCH, '')))), 'planted: a page whose opening alone is recorded is not seen'); ok(/found 0 times/.test(throws(() => standIn(BARE.replace(NONE, '')))), 'planted: a page without a place for the opening’s voice is not seen'); ok(/found 2 times/.test(throws(() => standIn(BARE + '</body>\n</html>'))), 'planted: a second end of the page is not seen');
  console.log(`t3 voiced, ${REAL ? 'the page’s own recording' : 'a silent stand-in: the page has no recording'}: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
}
