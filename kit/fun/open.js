/* kit/fun · an opening before a lesson: a few spoken sentences over drawn scenes, then a card with the way in.
   This file is the player; a lesson brings its own words, times, scenes and card. How f2 does it: modules/00-foundations/lessons/f2/fun/open.js.
     window.JetOpen.page = JetOpen.make({ id, lines, end, safe, card, scenes, css, voice })
     id      the lesson; the one record "shown" is jet-<id>-opening
     lines   the one table of times: [{ t: starts at (s), scene, say, moves: { name: s after the sentence's start } }]; end: the whole length (s)
     safe    { from, to, text }: the good news, and the sentences it stands under (counted from 0)
     card    { title, who, can }; the minutes come from kit/course (JetCourse.UNITS[id].minutes)
     scenes  { name: svg }, made with JetOpen.draw; css: the scenes' own rules; a move `x` puts the class m-x on the opening and shows .o-on.k-x
     voice   () => null, or a recording { mime, a: base64, t: [a start for each line], end, moves: { name: s } }; t, end and moves may be left out
   What a learner may rely on:
   - It opens on the first "Start the unit" and lies over the part that button leads to. Shown once; never on a deep link, never when there is progress. play() shows it again.
   - Sound only after the tap: arm() starts it inside that tap, as a phone asks. A recording is the clock. Without one the browser's own voice reads,
     sentence by sentence, and each picture waits for its sentence. Muted, refused, no voice, or the lesson's Voice off: silent, at the pace of the table.
   - Skip is one tap, Escape too. Pause stops everything, and so does a hidden tab. Reduced motion: the scenes change with the sentences, nothing moves in them. */
(function () {
'use strict';
const D = document;
/* every colour, named once; --fun-* (the page's look) wins where it is set */
const TOKENS = `--jo-top:var(--fun-sky,#0b1526);--jo-high:var(--fun-sky-3,#2a4a78);--jo-sun:var(--fun-go,#ffb443);--jo-text:#fff8ec;--jo-ink:#232a45;--jo-ok:#3ddc84;--jo-port:#ff5a4e;
--jo-cold:var(--temp-1);--jo-cool:var(--temp-2);--jo-hot:var(--temp-4);--jo-white-hot:var(--temp-5);--jo-metal-1:var(--fun-case,#dfe9f7);--jo-metal-2:#a9b6cc;--jo-metal-3:#5b6b8a;--jo-metal-4:#1a2944;--jo-paper:var(--fun-paper,#fff0cf);--jo-tail:var(--fun-tail,#ff7d5c);--jo-back:linear-gradient(var(--jo-top),var(--jo-high) 60%,var(--jo-top))`;
const CSS = `.jo{${TOKENS};position:fixed;inset:0;z-index:9000;display:grid;grid-template-rows:auto minmax(0,1fr) auto;color:var(--jo-text);font-family:var(--f-ui);background:var(--jo-back);padding:max(8px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left));overflow:auto;overscroll-behavior:contain;outline:none}
.jo .o-bar{display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:48px;position:relative;z-index:2}
.jo button{font:600 16px var(--f-ui);min-height:44px;border-radius:999px;cursor:pointer;color:var(--jo-text);background:color-mix(in srgb,var(--jo-top) 72%,transparent);border:1px solid color-mix(in srgb,var(--jo-text) 55%,transparent);padding:0 18px}
.jo button:focus-visible{outline:none;box-shadow:0 0 0 2px var(--jo-top),0 0 0 5px var(--jo-text)}
.jo .o-go{background:var(--jo-text);color:var(--jo-ink);border-color:var(--jo-text);min-height:52px;font-size:17px;width:100%}
.jo .o-stage{position:relative;min-height:0}.jo .o-stage>svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;opacity:0;visibility:hidden;transition:opacity .5s,visibility 0s .5s}
.jo svg text{font:600 17.8px var(--f-ui);fill:var(--jo-text);paint-order:stroke;stroke:var(--jo-top);stroke-width:4px;stroke-linejoin:round}.jo svg text.w{fill:var(--jo-ink);stroke:none}
.jo .o-words{max-width:34em;margin:0 auto;width:100%;text-align:center;position:relative;z-index:2}
.jo .o-say{font:400 30px/1.18 var(--f-serif);margin:0;min-height:3.6em;display:flex;align-items:center;justify-content:center;text-wrap:balance}
.jo .o-say span{animation:jo-in .45s both}
.jo .o-safe{margin:0 auto 8px;min-height:36px;font-size:16px;font-weight:600}.jo .o-safe span{display:inline-block;padding:7px 14px;border-radius:999px;background:var(--jo-top);border:1px solid var(--jo-ok);animation:jo-in .45s both}.jo .o-safe span::before{content:"✓ ";color:var(--jo-ok)}
.jo .o-line{height:4px;border-radius:2px;background:color-mix(in srgb,var(--jo-text) 28%,transparent);overflow:hidden;margin-top:8px}.jo .o-line i{display:block;height:100%;background:var(--jo-sun);transform-origin:0 50%;transform:scaleX(0)}
.jo .o-card{display:none;text-align:left}.jo.o-end .o-card{display:block}.jo.o-end :is(.o-say,.o-safe,.o-line,.o-pause,.o-skip){display:none}
.jo .o-card h2{font:400 32px/1.1 var(--f-serif);margin:0 0 8px;outline:none}.jo .o-card p{font-size:17px;line-height:1.45;margin:0 0 10px}.jo .o-again{width:100%;margin-top:10px}
.jo .o-top{display:flex;align-items:baseline;justify-content:space-between;gap:12px}.jo .o-card .o-time{margin:0;white-space:nowrap}
.jo .o-on{opacity:0;transition:opacity .5s}
.jo .glow{animation:jo-glow 1.4s ease-in-out infinite alternate}.jo .bob{animation:jo-bob 3.6s ease-in-out infinite alternate}
.jo .spin{animation:jo-spin 2.6s linear infinite}.jo .in{animation:jo-air 2s linear infinite;animation-delay:calc(var(--i)*-.66s)}.jo .out{animation:jo-jet 1.5s linear infinite;animation-delay:calc(var(--i)*-.5s)}
@keyframes jo-in{from{opacity:0;transform:translateY(8px)}}@keyframes jo-glow{from{opacity:.7}to{opacity:1}}@keyframes jo-bob{from{transform:translateY(-3px)}to{transform:translateY(3px)}}@keyframes jo-spin{to{transform:rotate(360deg)}}
@keyframes jo-air{from{transform:translateX(-34px);opacity:0}40%{opacity:1}to{transform:translateX(14px);opacity:0}}@keyframes jo-jet{from{transform:translateX(-10px);opacity:0}35%{opacity:1}to{transform:translateX(40px);opacity:0}}
.jo.o-hold *{animation-play-state:paused!important}
@media (min-width:700px){.jo .o-say{font-size:40px;min-height:2.5em}.jo .o-card{max-width:30em;margin:0 auto}}
@media (max-height:700px) and (max-width:699px){.jo .o-say{font-size:26px;min-height:2.5em}.jo .o-card h2{font-size:28px}.jo .o-card p{font-size:16px;line-height:1.38;margin-bottom:8px}}
@media (max-height:480px) and (min-width:560px){.jo{grid-template-rows:auto minmax(0,1fr);grid-template-columns:1fr 1fr;column-gap:20px}.jo .o-bar{grid-column:1/3}.jo .hz{display:none}.jo .o-words{align-self:center}.jo .o-say{font-size:26px;min-height:3.6em}.jo .o-card h2{font-size:26px}.jo .o-card p{font-size:16px;line-height:1.35;margin-bottom:6px}.jo .o-go{min-height:44px}.jo .o-again{margin-top:6px}}`;
const STILL = `@media (prefers-reduced-motion:reduce){.jo *{animation:none!important;transition:none!important}.jo .in,.jo .out{opacity:1}}html.rm .jo *{animation:none!important;transition:none!important}`;

/* --- drawing: every scene stands in a 400 x 340 frame; gradient ids carry the prefix jo- --- */
const lin = (id, stops, a = 'x1="0" x2="0" y1="0" y2="1"') => `<linearGradient id="jo-${id}" ${a}>${stops.map(([o, c, op]) => `<stop offset="${o}" stop-color="var(--jo-${c})"${op == null ? '' : ` stop-opacity="${op}"`}/>`).join('')}</linearGradient>`;
const rad = (id, stops) => lin(id, stops, '').replace(/linear/g, 'radial'), ACROSS = 'x1="0" x2="1" y1="0" y2="0"';
const svg = (name, label, body) => `<svg class="s-${name}" viewBox="0 0 400 340" role="img" aria-label="${label}">${body}</svg>`;
const arrow = (x, y, c, k, i) => `<g class="${c}" style="--i:${i}"><path d="M${x} ${y}h26m-9-7l9 7l-9 7" fill="none" stroke="var(--jo-${k})" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>`;
/* ESN 011 on its stand: cold air in on the left, hot gas out on the right; the fan with its real number of blades. more: what a lesson adds, and says */
const esn = (blades, more = '', says = '') => svg('esn', `ESN 011, a big airliner engine on its test stand: the fan turns, cold air goes in at the front and hot gas comes out at the back.${says}`,
  `<defs>${lin('fb', [[0, 'cool'], [1, 'cold']])}${lin('nc', [[0, 'metal-1'], [.3, 'metal-2'], [1, 'metal-4']])}${lin('cr', [[0, 'metal-2'], [1, 'hot']], ACROSS)}${lin('pl', [[0, 'white-hot', .95], [.35, 'hot', .7], [1, 'hot', 0]], ACROSS)}${lin('by', [[0, 'cool', .5], [1, 'cool', 0]], ACROSS)}</defs>
<path d="M168-900H250V84H176Z" fill="var(--jo-metal-4)" stroke="var(--jo-metal-3)" stroke-width="2"/><path d="M282 112L400 100V240L282 228Z" fill="url(#jo-by)"/><path class="glow" d="M318 146L420 138V202L318 194Z" fill="url(#jo-pl)"/>
<path d="M270 122C296 126 312 138 322 146V194C312 202 296 214 270 218Z" fill="url(#jo-cr)"/><path d="M322 154L350 170L322 186Z" fill="var(--jo-metal-3)"/><path d="M106 72C180 66 244 82 286 110V230C244 258 180 274 106 268Z" fill="url(#jo-nc)"/><text x="213" y="160" text-anchor="middle" class="w" style="font-size:20px">ESN 011</text>
<ellipse cx="106" cy="170" rx="42" ry="98" fill="var(--jo-metal-1)"/><ellipse cx="106" cy="170" rx="37" ry="88" fill="var(--jo-top)"/><g transform="translate(106 170) scale(.42 1)"><g class="spin">${Array.from({ length: blades }, (_, i) => `<path transform="rotate(${360 * i / blades})" d="M-3-24C-10-44-9-66 1-84L13-81C5-64 4-44 6-23Z" fill="url(#jo-fb)"/>`).join('')}<circle r="26" fill="var(--jo-metal-3)"/><path d="M2 5C-13 6-17-12-3-17C9-20 19-10 16 2" fill="none" stroke="var(--jo-metal-1)" stroke-width="5" stroke-linecap="round"/></g></g>
${arrow(20, 118, 'in', 'cool', 0)}${arrow(12, 170, 'in', 'cool', 1)}${arrow(20, 222, 'in', 'cool', 2)}${arrow(356, 170, 'out', 'white-hot', 0)}<text x="36" y="272" text-anchor="middle">cold in</text><text x="360" y="272" text-anchor="middle">hot out</text>${more}`);

/* --- the two sounds. Both have play(i), stop(), and at(): seconds in the table, or null when they leave the time to the player --- */
/* who never speaks: as in the lesson's player (kit/lesson/player.js), the learner's Voice switch included */
const quiet = () => { const v = D.getElementById('voice'); return /[?&]mute\b/.test(location.search) || navigator.webdriver || /Headless/i.test(navigator.userAgent) || !!v && !v.disabled && !v.checked; };
function recording(V, lost, stopped) {
  const a = new Audio(`data:${V.mime};base64,${V.a}`); let on = true;
  const gone = () => { if (on) { on = false; lost(); } };
  a.onerror = gone; a.onpause = () => { if (on && a.paused && !a.ended) stopped(); };   // a phone call pauses it too
  return { rec: true, play() { const p = a.play(); if (p) p.catch(e => { if (e.name !== 'AbortError') gone(); }); }, seek(t) { a.currentTime = t; }, stop() { a.pause(); }, at: () => a.paused ? null : a.currentTime, over: () => a.ended };   // AbortError: Pause or Skip came first
}
/* the browser's voice: one sentence at a time. said(i) comes when sentence i is over; lost() when the browser will not speak */
function reader(lines, said, lost) {
  const S = window.speechSynthesis; if (!S || typeof SpeechSynthesisUtterance === 'undefined') return null;
  let my = 0, watch = 0, u = null, tries = 0;   // u is kept: Chrome drops an utterance nobody holds, and its end never comes
  const stop = () => { my++; clearTimeout(watch); u = null; S.cancel(); };
  const play = i => { stop(); const n = my, len = lines[i].say.split(/\s+/).length / 2.4, r = D.getElementById('rate'); let from = 0;
    u = new SpeechSynthesisUtterance(lines[i].say); const v = S.getVoices().filter(x => /^en/i.test(x.lang)); u.voice = v.find(x => /Daniel|Samantha|Google UK English|Serena|Karen/i.test(x.name)) || v[0] || null; u.lang = u.voice ? u.voice.lang : 'en-GB'; u.rate = r && +r.value || 1;
    const out = () => { if (n === my) { stop(); lost(); } };
    /* the page stops all speech when it changes parts, which can cut the first sentence off: it is read once more */
    const end = () => { if (n !== my) return; clearTimeout(watch); if ((!from || performance.now() - from < len / u.rate * 250) && tries++ < 2) return play(i); u = null; said(i); };
    u.onstart = () => { if (n !== my) return; from = performance.now(); clearTimeout(watch); watch = setTimeout(out, (len / u.rate * 2.5 + 4) * 1000); };
    u.onend = end; u.onerror = e => { if (/interrupted|canceled/.test(e.error)) end(); else out(); };
    watch = setTimeout(out, 2500); S.speak(u); };
  return { play, stop, seek() {}, at: () => null, over: () => false };
}

let page = null;
function make(cfg) {
  const { id, lines: LINES, end: END, safe: SAFE, card: CARD } = cfg, KEY = `jet-${id}-opening`, names = Object.keys(cfg.scenes), moves = LINES.flatMap(l => Object.keys(l.moves || {}));
  const css = `${CSS}\n${names.map(n => `.jo[data-scene=${n}] .s-${n}`).join()}{opacity:1;visibility:visible;transition:opacity .5s}\n${moves.map(m => `.m-${m} .k-${m}`).join() || '.m-none'}{opacity:1}\n${cfg.css || ''}\n${STILL}`;
  let live = null, armed = null;
  const recorded = () => { const V = cfg.voice && cfg.voice(); return V && V.a ? V : null; };
  /* a phone lets sound start only inside a tap, and the opening comes a moment after it: the tap starts the sound, play() takes it over */
  const sound = () => { if (quiet()) return null; const on = { lost() {}, said() {}, stopped() {} }, V = recorded(), s = V ? recording(V, () => on.lost(), () => on.stopped()) : reader(LINES, i => on.said(i), () => on.lost()); if (!s) return null; s.on = on; s.done = -1; on.said = i => { s.done = i; }; on.lost = () => { s.dead = true; }; s.play(0); return s; };
  const arm = () => { if (armed) armed.stop(); armed = sound(); };
  const seen = () => { try { return !!localStorage.getItem(KEY); } catch (e) { return live !== null; } };
  function play(done) {
    if (live && live.el.isConnected) return live;
    const V = recorded(), T = V && V.t && V.t.length === LINES.length ? V.t : LINES.map(l => l.t), end = V && V.end || END, when = (l, k) => V && V.moves && V.moves[k] != null ? V.moves[k] : l.moves[k];
    const back = D.activeElement, el = D.createElement('div'), off = [...D.body.children].filter(e => !e.inert && !/^(SCRIPT|STYLE)$/.test(e.tagName)), hash = location.hash;
    el.className = 'jo'; el.tabIndex = -1; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'The opening');
    el.innerHTML = `<style>${css}</style><div class="o-bar"><button type="button" class="o-pause">Pause</button><button type="button" class="o-skip">Skip</button></div><div class="o-stage">${names.map(n => cfg.scenes[n]).join('')}</div>
<div class="o-words"><p class="o-safe" role="status"></p><p class="o-say" aria-live="polite"></p><div class="o-line" aria-hidden="true"><i></i></div><div class="o-card"><div class="o-top"><h2 tabindex="-1">${CARD.title}</h2><p class="o-time">about ${window.JetCourse.UNITS[id].minutes} min in all</p></div><p>${CARD.who}</p><p>${CARD.can}</p><button type="button" class="o-go">Let’s go</button><button type="button" class="o-again">See it again</button></div></div>`;
    D.body.appendChild(el); off.forEach(e => { e.inert = true; }); const over = D.documentElement.style.overflow; D.documentElement.style.overflow = 'hidden';
    const $ = s => el.querySelector(s), bar = $('.o-line i'), pause = $('.o-pause');
    let S = armed || sound(), at = -1, clock = 0, last = 0, held = false, over_ = false, raf = 0; armed = null;
    if (S && S.dead) S = null;
    const cut = i => i + 1 < T.length ? T[i + 1] : end;   // where sentence i ends in the table
    /* the voice is through with sentence i: on to the next one, after a breath */
    const said = i => { if (S) S.done = i; if (i === at) clock = Math.max(clock, cut(i) - .35); };
    if (S) { S.on.lost = () => { S = null; }; S.on.stopped = () => hold(); S.on.said = said; }
    const move = () => { LINES.forEach((l, i) => { for (const k in l.moves) el.classList.toggle('m-' + k, clock >= T[i] + when(l, k)); }); };
    const show = i => { at = i; el.dataset.at = i; el.dataset.scene = LINES[i].scene; $('.o-say').innerHTML = `<span>${LINES[i].say}</span>`; const s = $('.o-safe'), on = !!SAFE && i >= SAFE.from && i <= SAFE.to; if (on !== !!s.firstChild) s.innerHTML = on ? `<span>${SAFE.text}</span>` : ''; };
    const card = () => { if (over_) return; over_ = true; cancelAnimationFrame(raf); if (S) S.stop(); el.classList.remove('o-hold'); el.dataset.at = LINES.length; el.dataset.scene = LINES.at(-1).scene; el.classList.add('o-end'); try { localStorage.setItem(KEY, '1'); } catch (e) {} $('.o-card h2').focus({ preventScroll: true }); };
    const tick = now => { const step = Math.min(.25, (now - last) / 1000); last = now;
      if (S && S.rec) { const t = S.at(); if (t != null) clock = t; } else { clock += step; if (S && S.done < at) clock = Math.min(clock, cut(at) - .01); }   // the picture waits for its sentence
      let i = 0; while (i + 1 < T.length && clock >= T[i + 1]) i++; if (i !== at) { show(i); if (S && !S.rec) S.play(i); } move(); bar.style.transform = `scaleX(${Math.min(1, clock / end)})`;
      if (clock >= end || S && S.over()) return card(); raf = requestAnimationFrame(tick); };
    const run = () => { held = false; el.classList.remove('o-hold'); pause.textContent = 'Pause'; last = performance.now(); raf = requestAnimationFrame(tick); };
    const hold = () => { if (held || over_) return; held = true; cancelAnimationFrame(raf); if (S) S.stop(); el.classList.add('o-hold'); pause.textContent = 'Play'; };
    /* Play goes on where a recording stopped; the browser's voice reads its sentence again, unless it was through with it */
    const on = () => { if (S && S.rec) S.play(); else if (S && S.done < at) { clock = T[at]; S.play(at); } run(); };
    const again = () => { over_ = false; at = -1; clock = 0; el.classList.remove('o-end'); if (!S) S = sound(); else { S.seek(0); S.done = -1; S.play(0); } if (S) { S.on.lost = () => { S = null; }; S.on.stopped = () => hold(); S.on.said = said; } show(0); move(); run(); el.focus({ preventScroll: true }); };
    const hid = () => { if (D.hidden) hold(); };
    const close = () => { cancelAnimationFrame(raf); over_ = true; if (S) S.stop(); removeEventListener('hashchange', left); D.removeEventListener('visibilitychange', hid); el.remove(); off.forEach(e => { e.inert = false; }); D.documentElement.style.overflow = over; };
    const go = () => { close(); if (done) return done(); const h = [...D.querySelectorAll('.u-part:not([hidden]) :is(.u-ph,h2)')].find(e => e.offsetParent); (h || back).focus({ preventScroll: true }); };   // where the page puts it on every other way into a part
    const left = () => { if (location.hash !== hash) close(); };   // the browser's Back leaves the opening too
    pause.onclick = () => held ? on() : hold(); $('.o-skip').onclick = card; $('.o-go').onclick = go; $('.o-again').onclick = again;
    el.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); if (over_) go(); else card(); } });
    D.addEventListener('visibilitychange', hid); setTimeout(() => { if (el.isConnected) addEventListener('hashchange', left); }, 0);
    show(0); if (S && S.done >= 0) said(S.done); move(); run(); el.focus({ preventScroll: true }); return live = { el, close, card };
  }
  /* the first tap on the home's start button: it goes to its part as ever, and the opening lies over it */
  D.addEventListener('click', e => { const a = e.target.closest && e.target.closest('#u-primary'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || a.textContent.trim() !== 'Start the unit' || seen()) return; arm(); addEventListener('hashchange', () => play(), { once: true }); });
  return page = { play, arm, seen, LINES, END, KEY };
}
window.JetOpen = { make, draw: { lin, rad, svg, arrow, esn, ACROSS }, get page() { return page; } };
})();
