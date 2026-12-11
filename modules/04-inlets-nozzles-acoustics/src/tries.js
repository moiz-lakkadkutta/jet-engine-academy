/* ================================================================
   04 interactives: the hook and the 12 "Try it" labs
   ================================================================ */
const TRY = {};
const cw = () => { const c = $('#col'); const w = c ? c.clientWidth - (LAY.cls === 'phone' ? 32 : 48) : 560; return Math.max(300, Math.min(600, w || 560)); };
const GSET = (k, v) => W_.STAGE && STAGE.set(k, v);
function mkTry(cid, d) {
  const T = Object.assign({ set: null, dock: [], ctl: {} }, d);
  T.state = () => T.st;
  T.cid = cid;
  T.rebuild = () => { const sh = $('#shb'), y = sh ? sh.scrollTop : 0; if (S.view === 'concept' && S.cid === cid) { renderConcept(); applyStage(); computeSafe(); } else if (T.root) T.build(T.root, T.unlocked); if (sh) sh.scrollTop = y; };
  T.update = () => {
    safe('calc ' + cid, () => T.calc && T.calc(T.st));
    if (T.root && T.root.isConnected) safe('render ' + cid, () => T.render(T.st));
    if (S.view === 'concept' && S.cid === cid) {
      safe('push ' + cid, () => T.push(T.st, S.part));
      if (T.snd) AUD.scene(safe('snd ' + cid, () => T.snd(T.st, S.part)) || {});
      if (T.beatUpd) safe('beat ' + cid, () => T.beatUpd());
      if (T.onUpd) safe('doit ' + cid, () => T.onUpd());
      if (W_.HANDLES) HANDLES.sync();
    }
  };
  const b = T.build;
  T.build = (root, unlocked) => {
    T.root = root; T.unlocked = unlocked; root.innerHTML = ''; T.goals = null;
    b.call(T, root, T.st, unlocked);
    /* phone lab tabs: the status line and first readout row stay pinned */
    const r0 = Array.from(root.children).find(e => e.classList.contains('ros')); if (r0) r0.dataset.pane = 'pin';
    T.update();
  };
  TRY[cid] = T;
  return T;
}
/* bind a control from T.ctl into a container */
/* a docked control lives only in the dock once the lab is unlocked: one slider per quantity */
function C(T, parent, k, kind) {
  const c = T.ctl[k];
  if (T.unlocked && T.dock && T.dock.includes(k) && !c.opts && !c.toggle && S.view === 'concept') return null;
  const o = Object.assign({}, c, { k, st: T.st, label: (isBegC(T.cid) && BEGLBL[k]) || c.label, onInput: () => { T.touched = 1; if (c.rebuild) T.rebuild(); else T.update(); } });
  return kind === 'seg' || c.opts ? CT.seg(parent, o) : c.toggle ? CT.toggle(parent, o) : CT.slider(parent, o);
}
function goals(T, parent, list) {
  /* list: [{k, t, test(st), msg}]; shown one at a time as a mission next to the status line, all of them as chips below */
  const box = H('div', { class: 'chips', style: 'margin:0 0 14px' });
  box.innerHTML = list.map(g => `<span class="chip goal" data-g="${g.k}">${ico('flag')}${g.t}</span>`).join('');
  parent.appendChild(H('p', { class: 'ctitle', 'data-pane': 'goals' }, 'Goals'));
  box.dataset.pane = 'goals'; parent.appendChild(box);
  T.goals = list; T.goalBox = box; T.done = T.done || {};
  T.mis = H('div', { class: 'mission', 'data-pane': 'pin', 'aria-live': 'polite' });
  const after = T.stat && T.stat.parentNode === parent ? T.stat.nextSibling : parent.firstChild;
  parent.insertBefore(T.mis, after);
  paintMission(T);
}
function paintMission(T) {
  if (!T.mis || !T.goals) return;
  const n = T.goals.length, i = T.goals.findIndex(g => !T.done[g.k]);
  T.mis.classList.toggle('all', i < 0);
  T.mis.innerHTML = i < 0 ? `${ico('check')}<span><b>All ${n} missions done.</b> Keep exploring, or take the check.</span>` : `${ico('flag')}<span><b>Mission ${i + 1} of ${n}:</b> ${T.goals[i].t}</span>`;
}
function checkGoals(T) {
  if (!T.goals || !T.unlocked || !T.touched) return;
  T.goals.forEach(g => {
    if (!T.done[g.k] && safe('goal', () => g.test(T.st))) {
      T.done[g.k] = 1; toast((g.msg || 'Mission done: ' + g.t), 'flag');
      AUD.blip('chime'); haptic(25); if (STAGE.burst) STAGE.burst('ok');
    }
    const el = $(`[data-g="${g.k}"]`, T.goalBox); if (el) el.classList.toggle('done', !!T.done[g.k]);
  });
  paintMission(T);
}
const statusBox = parent => { const s = H('div', { class: 'status', 'aria-live': 'polite', 'data-pane': 'pin' }); parent.appendChild(s); return s; };
const chartBox = (parent, title, cap) => { if (title) parent.appendChild(H('p', { class: 'ctitle', 'data-pane': 'chart' }, title)); const d = H('div', { 'data-pane': 'chart' }); parent.appendChild(d); if (cap) parent.appendChild(H('p', { class: 'cap', 'data-pane': 'chart' }, cap)); return d; };
/* expert toggle: rebuild the whole lab so pinned rows and tabs stay consistent, keeping the scroll position */
const xpToggle = (T, parent, label) => { const b = CT.toggle(parent, { k: 'xp', st: T.st, label: label || 'Expert controls', onInput: () => T.rebuild() }); b.style.margin = '0 0 8px'; return b; };
const levelTone = lv => ['', '#8fd0ff', '#3f9cff', '#ffd9a0', '#ff9a3c', '#ff4f00'][lv];

/* ---------------- the hook: same push, quieter throw ---------------- */
const HOOK = {
  st: { U: 600, dragged: false, crossed: false },
  calc() { const U = this.st.U, D = PH.hookD(120000, U), dL = PH.hookDL(U); return { D, dL, P: PH.lighthill(U, D), N: Math.pow(10, -dL / 10) }; },
  /* the jet roar: pink noise band-passed at the jet's Strouhal peak 0.2·U/D, shifted up two octaves for small speakers */
  snd() { const r = this.calc(); return { jet: { kind: 'jet', gain: dbGain(r.dL * .6, .9), f: 4 * .2 * this.st.U / r.D, q: .8 } }; },
  push() {
    const U = this.st.U, r = this.calc();
    STAGE.set({ mode: 'hook', U, fat: clamp((r.D / PH.hookD(120000, 600) - 1) / 1.1, -.1, 1), jet: 1, rings: 1, ringMode: 'jet', ringLevel: clamp(1 + r.dL / 40, .08, 1), stream: 0, rs: 1, deploy: 0, dist: 0, liner: 0, chevron: 0, modeOn: 0, drag: 0, mic: 0, cut: 1 });
    if (S.view === 'home') AUD.scene(this.snd());
  },
  sentence() {
    const st = this.st, r = this.calc(), k = 600 / st.U;
    if (st.U > 600) return ['', `${(st.U / 600).toFixed(2)}× faster, same thrust: ${(1 / r.N).toFixed(1)} times more sound power (${sgn(r.dL, 0)} dB). The 1960s went this way; it did not end well for airports.`];
    if (st.U >= 595) return ['dim', 'Drag the jet speed down, or grab the glowing ring on the nozzle. The thrust stays at 120 kN, so the nozzle must grow. Watch the sound.'];
    const n = r.N >= 100 ? fmt(Math.round(r.N / 10) * 10) : r.N >= 10 ? fmt(Math.round(r.N)) : r.N.toFixed(1);
    if (Math.abs(st.U - 300) <= 5) return ['win', `Half the jet speed, same thrust: 64 times less sound power (−18 dB). That single trade is why airliners got fat engines.`];
    return [st.U < 300 ? 'win' : '', `${k.toFixed(1)}× slower, same thrust: ${n} times less sound power (${sgn(r.dL, 0)} dB).${st.U > 300 ? ' Keep going to 300 m/s.' : ' Today’s big fans live here.'}`];
  },
  render(col) {
    const first = !S.hookSeen;
    const st = this.st;
    const ticks = [[600, '1960s turbojet'], [280, 'today’s big fans']];
    col.innerHTML = `<div class="hook"><p class="eyebrow">Module 5 of 13 · Inlets, nozzles &amp; noise</p>
      <h1 class="serif" id="h1" tabindex="-1">Same push. Now throw the air slower.</h1>
      <p class="motto">Catch it gently. Throw it wisely. Keep it quiet.</p>
      <div class="ros hro" id="hookRO"></div>
      <div class="bigslider"><div class="top"><label for="hookU">Jet speed</label><span class="lock">${ico('lock')}Thrust: 120 kN, locked</span></div>
      <input type="range" id="hookU" min="150" max="700" step="5" value="${st.U}" aria-valuetext="${st.U} metres per second">
      <div class="hticks" aria-hidden="true">${ticks.map(([u, n]) => `<span style="left:${((u - 150) / 550 * 100).toFixed(1)}%">${n}</span>`).join('')}</div>
      <div class="ends"><span>← slower, wider</span><span>faster, narrower →</span></div></div>
      <p class="hookline on" id="hookLine" aria-live="polite"></p>
      <p class="hookline" id="hookNudge" style="border-left-color:var(--sound)">Eighth power of speed, sixth once the nozzle grows to keep the thrust. We'll build up to it.</p>
      <div class="cont">${hasAudio() ? `<button class="btn-s" type="button" id="hookAB">${ico('sound')}Hear 600 m/s, then yours</button>` : ''}<button class="btn-s" type="button" id="seeAll">${ico('eye')}See all 12 ideas</button></div>
      <p class="cap" id="hookCap">Cold-jet sketch: one 120 kN jet with sea-level air density, sound power from Lighthill's U⁸ law. ${hasAudio() ? 'The roar you hear is shifted up two octaves so phone speakers can play it; its level follows the model.' : ''}</p></div>
      <div id="homeMore"${first ? ' hidden' : ''}></div>`;
    const inp = $('#hookU', col);
    const upd = () => {
      const r = this.calc(); inp.style.setProperty('--p', ((st.U - 150) / 550 * 100) + '%'); inp.value = st.U;
      inp.setAttribute('aria-valuetext', st.U + ' metres per second, nozzle ' + r.D.toFixed(2) + ' metres, sound ' + r.dL.toFixed(0) + ' decibels');
      const at = st.U === 600;
      $('#hookRO', col).innerHTML = `<div class="ro big ${r.dL < -1 ? 'hl' : ''}"><div class="l">Sound power</div><div class="v">${at ? '0' : sgn(r.dL, 0)}<small>dB${at ? ' (start)' : r.N >= 1.05 ? ' · ' + (r.N >= 100 ? fmt(Math.round(r.N / 10) * 10) : r.N >= 10 ? fmt(Math.round(r.N)) : r.N.toFixed(1)) + '× less' : r.N < .95 ? ' · ' + (1 / r.N).toFixed(1) + '× more' : ''}</small></div></div><div class="ro"><div class="l">Jet speed</div><div class="v">${st.U}<small>m/s</small></div></div><div class="ro"><div class="l">Nozzle width</div><div class="v">${r.D.toFixed(2)}<small>m</small></div></div>`;
      const [cls, txt] = this.sentence(); const hl = $('#hookLine', col);
      hl.className = 'hookline on' + (cls === 'dim' ? ' dim' : cls === 'win' ? ' win' : ''); hl.textContent = txt; hl.hidden = !txt;
      $('#hookNudge', col).classList.toggle('on', st.dragged);
      if (st.U <= 300 && !st.crossed) { st.crossed = true; STAGE.bigState('−18 dB · 64× less sound power', 2200); AUD.blip('chime'); haptic(20); }
      if (st.U > 330) st.crossed = false;
      this.push();
      if (W_.HANDLES) HANDLES.sync();
    };
    this.upd = upd;
    inp.addEventListener('input', () => { st.U = +inp.value; this.touch(); upd(); });
    $('#seeAll', col).addEventListener('click', () => { const m = $('#homeMore', col); m.hidden = false; S.hookSeen = true; store.set('jet-mod-I-hook', '1'); m.scrollIntoView({ behavior: S.rm ? 'auto' : 'smooth', block: 'start' }); });
    const ab = $('#hookAB', col);
    if (ab) ab.addEventListener('click', () => {
      if (!AUD.on) AUD.setOn(true);
      const U = st.U, r = this.calc(), r6 = { D: PH.hookD(120000, 600) };
      const A = { jet: { kind: 'jet', gain: dbGain(0, .9), f: 4 * .2 * 600 / r6.D, q: .8 } }, B = this.snd();
      if (AUD.ab(A, B, 1200)) { STAGE.caption('Now: 600 m/s, the 1960s turbojet'); setTimeout(() => STAGE.caption(`Now: ${U} m/s, ${sgn(r.dL, 0)} dB`), 1200); setTimeout(() => STAGE.caption(''), 2600); }
    });
    renderHomeMore($('#homeMore', col));
    upd(); bindGo(col);
  },
  touch() { const st = this.st; if (!st.dragged && Math.abs(st.U - 600) >= 20) { st.dragged = true; if (!S.hookSeen) { S.hookSeen = true; store.set('jet-mod-I-hook', '1'); const m = $('#homeMore'); if (m) m.hidden = false; } } },
  /* the stage handle (scene) drives the same state */
  setU(U) { this.st.U = clamp(Math.round(U / 5) * 5, 150, 700); this.touch(); if (this.upd && S.view === 'home') this.upd(); }
};
function renderHomeMore(el) {
  const last = store.get('jet-mod-I-last'); const lr = last && parseHash(last);
  el.innerHTML = `<p class="slabel">Your path</p>
  <div class="path">${pathList().map((id, i) => `${i ? `<span class="ar">${ico('chevR')}</span>` : ''}<button class="pn${S.learned.has(id) ? ' done' : ''}" type="button" data-go="#${id}"><i>${i + 1}</i>${esc(META[id].short)}</button>`).join('')}</div>
  <p class="cap">${S.path === 'beg' ? 'The Beginner path: six ideas, sound first. Switch to "Show all" in the top bar for all 12.' : 'All 12 ideas in act order.'}</p>
  <p class="slabel">Four acts</p>
  <div class="acts">${ACTS.map((a, i) => `<button class="actc" type="button" data-go="#${a.ids[0]}"><span class="n">Act ${i + 1}</span><b>${a.n}</b><span>${a.sub}</span></button>`).join('')}</div>
  <p class="slabel">You already know this</p>
  <div class="bridge">${ORDER.map(id => `<button class="bcard" type="button" data-go="#${id}"><span class="h"><span class="lv lv${META[id].lv}" style="width:8px;height:8px;border-radius:50%;display:inline-block"></span>${esc(SPEC.C[id].name)}</span><span class="e">${SPEC.BR[id].e}</span><span class="c"><b>But:</b> ${SPEC.BR[id].c}</span></button>`).join('')}</div>
  <p class="slabel">Apply it</p>
  <div class="tiles">${[['lab', 'mic', 'Phone noise lab', 'Find a fan\'s speed from its sound'], ['build', 'nozzle', 'Build a nozzle', 'Choke airflow with a vacuum cleaner'], ['challenge', 'target', 'Size a nozzle', 'A real design brief, checked live'], ['python', 'code', 'Python', 'Three exercises with solutions']].map(([h, i, n, s]) => `<button class="tile" type="button" data-go="#${h}">${ico(i)}<b>${n}</b><span>${s}</span></button>`).join('')}</div>
  <p class="slabel">Where this fits</p>
  <p class="pt" style="font-size:16px">Builds on:</p>
  <div class="chips" style="margin:0 0 12px">${Object.keys(PRE).map(id => `<a class="chip" href="${TREE}#concept-${id}">${ico('tree')}${id} ${esc(PRE[id])}</a>`).join('')}</div>
  <p class="pt" style="font-size:16px">Leads to: controls and sensors (inlet and nozzle schedules), testing and certification (noise tests) and future propulsion (open fans, BLI aircraft).</p>
  <div class="chips"><a class="chip" href="${TREE}#module-k">${ico('tree')}Controls &amp; sensors</a><a class="chip" href="${TREE}#module-o">${ico('tree')}Testing &amp; certification</a><a class="chip" href="${TREE}#module-n">${ico('tree')}Future propulsion</a><button class="chip" type="button" data-go="#glossary">${ico('book')}Glossary</button></div>`;
  bindGo(el);
}
/* ---------------- shared Web Audio engine ----------------
   Off until the learner presses the speaker button (a user gesture), remembered in localStorage.
   Every sound has a visible twin on the stage or in the sheet, so nothing depends on hearing.
   Named voices: 'jet' (pink noise through a band-pass), 'tone' (sawtooth through a low-pass, with
   optional harmonics), 'hiss' (white noise band), 'rumble' (low noise). One-shots: chime, soft, thump, tick. */
const hasAudio = () => !!(W_.AudioContext || W_.webkitAudioContext);
const AUD = {
  ctx: null, master: null, on: false, v: {}, want: {}, failed: false,
  ensure() {
    if (this.ctx || this.failed || !hasAudio()) return this.ctx;
    try {
      const AC = W_.AudioContext || W_.webkitAudioContext, c = this.ctx = new AC();
      const comp = c.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 4;
      this.master = c.createGain(); this.master.gain.value = 0; this.master.connect(comp); comp.connect(c.destination);
      const buf = (pink) => { const n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); let b0 = 0, b1 = 0, b2 = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; if (pink) { b0 = .99765 * b0 + w * .099; b1 = .963 * b1 + w * .2965; b2 = .57 * b2 + w * 1.0527; d[i] = (b0 + b1 + b2 + w * .1848) * .22; } else d[i] = w * .35; } return b; };
      this.pink = buf(true); this.white = buf(false);
    } catch (e) { this.failed = true; this.ctx = null; errlog.length < 30 && console.warn('[modI] audio unavailable', e && e.message); }
    return this.ctx;
  },
  setOn(on) {
    this.on = !!on; store.set('jet-mod-I-snd', on ? '1' : '0');
    if (on && this.ensure()) { try { const p = this.ctx.resume && this.ctx.resume(); if (p && p.catch) p.catch(() => { this.on = false; this.paint(); toast('The browser blocked sound. Tap the speaker again to allow it.', 'sound'); }); } catch (e) {} }
    if (on && !this.ctx) { this.on = false; toast('Sound is not available in this browser. Every sound also has a picture on the stage.', 'sound'); }
    if (this.ctx) try { this.master.gain.setTargetAtTime(this.on ? .25 : 0, this.ctx.currentTime, .06); } catch (e) {}
    this.paint(); if (this.on) this.apply();
  },
  paint() {
    const b = $('#sndBtn'); if (!b) return;
    b.setAttribute('aria-pressed', String(this.on)); b.innerHTML = ico(this.on ? 'sound' : 'mute'); b.setAttribute('aria-label', this.on ? 'Sound on: turn it off' : 'Sound off: turn it on'); b.setAttribute('data-tip', this.on ? 'Sound on' : 'Sound off');
    $('#app').classList.toggle('snd-on', this.on);
  },
  /* make or fetch a voice; voices start silent and keep running while the context exists */
  voice(name, kind) {
    const c = this.ctx; if (!c) return null; let v = this.v[name]; if (v) return v;
    const g = c.createGain(); g.gain.value = 0; g.connect(this.master);
    if (kind === 'tone') {
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = .7; lp.connect(g);
      const oscs = [1, 2, 3].map((h, i) => { const o = c.createOscillator(); o.type = i ? 'sine' : 'sawtooth'; const og = c.createGain(); og.gain.value = i ? 0 : .5; o.connect(og); og.connect(lp); o.start(); return { o, g: og, h }; });
      v = { g, lp, oscs, kind };
    } else {
      const src = c.createBufferSource(); src.buffer = kind === 'hiss' ? this.white : this.pink; src.loop = true; src.loopStart = Math.random(); src.loopEnd = 2;
      const bp = c.createBiquadFilter(); bp.type = kind === 'rumble' ? 'lowpass' : 'bandpass'; bp.Q.value = kind === 'hiss' ? 1.2 : .7; bp.frequency.value = 400;
      src.connect(bp); bp.connect(g); src.start(0, Math.random() * 1.5); v = { g, bp, src, kind };
    }
    return (this.v[name] = v);
  },
  /* describe what should sound now: { name: {kind, gain, f, q, h2, h3} }; voices not named fade out */
  scene(spec) { this.want = spec || {}; this.apply(); },
  apply() {
    if (!this.on || !this.ctx) return;
    const c = this.ctx, t = c.currentTime, W = this.want;
    try {
      Object.keys(W).forEach(n => { const s = W[n], v = this.voice(n, s.kind); if (!v) return; v.g.gain.setTargetAtTime(clamp(s.gain || 0, 0, 1.2), t, .06);
        if (v.kind === 'tone') { v.oscs.forEach((o, i) => { o.o.frequency.setTargetAtTime(clamp(s.f || 440, 20, 12000) * o.h, t, .05); if (i) o.g.gain.setTargetAtTime(i === 1 ? (s.h2 || 0) : (s.h3 || 0), t, .08); }); v.oscs[0].g.gain.setTargetAtTime(s.h1 == null ? .5 : s.h1, t, .08); v.lp.frequency.setTargetAtTime(clamp((s.f || 440) * 4, 200, 16000), t, .05); }
        else { v.bp.frequency.setTargetAtTime(clamp(s.f || 400, 30, 12000), t, .05); if (s.q) v.bp.Q.setTargetAtTime(s.q, t, .05); } });
      Object.keys(this.v).forEach(n => { if (!W[n]) this.v[n].g.gain.setTargetAtTime(0, t, .08); });
    } catch (e) {}
  },
  silence() { this.scene({}); },
  blip(type) {
    if (!this.on || !this.ctx) return;
    try {
      const c = this.ctx, t = c.currentTime, g = c.createGain(); g.connect(this.master);
      const note = (f, t0, d, a, wave) => { const o = c.createOscillator(); o.type = wave || 'sine'; o.frequency.value = f; const e = c.createGain(); e.gain.setValueAtTime(0, t0); e.gain.linearRampToValueAtTime(a, t0 + .012); e.gain.exponentialRampToValueAtTime(.0005, t0 + d); o.connect(e); e.connect(g); o.start(t0); o.stop(t0 + d + .05); };
      if (type === 'chime') { note(880, t, .5, .35); note(1318.5, t + .09, .7, .28); }
      else if (type === 'soft') { note(523.3, t, .45, .3); note(392, t + .1, .6, .24); }
      else if (type === 'thump') { const o = c.createOscillator(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(38, t + .35); const e = c.createGain(); e.gain.setValueAtTime(.9, t); e.gain.exponentialRampToValueAtTime(.001, t + .5); o.connect(e); e.connect(g); o.start(t); o.stop(t + .55); }
      else if (type === 'tick') note(1600, t, .06, .15, 'square');
      else if (type === 'warn') { note(660, t, .18, .25, 'triangle'); note(660, t + .25, .18, .25, 'triangle'); }
    } catch (e) {}
  },
  /* A/B: play a fixed scene for `ms`, then return to the live one */
  ab(specA, specB, ms) { if (!this.on || !this.ctx) return false; const live = this.want; this.scene(specA); clearTimeout(this._ab); this._ab = setTimeout(() => { this.scene(specB); this._ab = setTimeout(() => this.scene(live), ms); }, ms); return true; }
};
AUD.on = false; /* off by default every visit until pressed; the stored choice only pre-arms the button */
/* level (dB, relative) to a gain, with a floor so -40 dB is still a whisper */
const dbGain = (dL, ref) => clamp(Math.pow(10, dL / 20), 0, 1.5) * (ref == null ? .6 : ref);

/* ---------------- i8 the decibel mixer ---------------- */
const NOISE_F = (() => { const a = []; for (let i = 0; i <= 120; i++) a.push(20 * Math.pow(1000, i / 120)); return a; })();
const absorb = (f, r) => 5 * Math.pow(f / 1000, 1.29) * r / 1000;
function srcSpectrum(kind, L, f0) {
  /* per-bin levels whose power sum equals L */
  const sh = NOISE_F.map(f => kind === 'jet' ? -Math.pow((Math.log10(f) - Math.log10(200)) / .42, 2) * 10 : kind === 'air' ? -Math.pow((Math.log10(f) - Math.log10(1500)) / .38, 2) * 10 : (Math.abs(Math.log10(f / f0)) < 1 / 240 + .0001 ? 0 : -60));
  if (kind === 'fan') { const k = NOISE_F.reduce((b, f, i) => Math.abs(Math.log10(f / f0)) < Math.abs(Math.log10(NOISE_F[b] / f0)) ? i : b, 0); return NOISE_F.map((f, i) => i === k ? L : -200); }
  const tot = 10 * Math.log10(sh.reduce((s, v) => s + Math.pow(10, v / 10), 0));
  return sh.map(v => v - tot + L);
}
mkTry('i8', {
  set: 'A',
  st: { fan: 95, fanF: 1157, jet: 100, air: 85, dist: 300, w: 'dB', eng: 1 },
  ctl: {
    dist: { label: 'Distance', min: 50, max: 3200, log: true, round: v => Math.round(v / 10) * 10, fmt: v => fmt(v) + ' m' },
    fan: { label: 'Fan tone', min: 70, max: 110, step: 1, fmt: v => v + ' dB' }, fanF: { label: 'Tone pitch', min: 200, max: 4000, log: true, round: v => Math.round(v), fmt: v => fmt(v) + ' Hz' },
    jet: { label: 'Jet roar', min: 70, max: 110, step: 1, fmt: v => v + ' dB' }, air: { label: 'Airframe hiss', min: 70, max: 110, step: 1, fmt: v => v + ' dB' },
    w: { label: 'Meter', opts: [['dB', 'dB (flat)'], ['dBA', 'dBA (ear)']] },
    eng: { label: 'Engines', min: 1, max: 4, step: 1, fmt: v => v + (v > 1 ? ' identical engines' : ' engine') }
  },
  dock: ['dist', 'eng'],
  calc(st) {
    const r = st.dist, dr = -20 * Math.log10(r / 300) + 10 * Math.log10(st.eng || 1);
    const S_ = { fan: srcSpectrum('fan', st.fan, st.fanF), jet: srcSpectrum('jet', st.jet), air: srcSpectrum('air', st.air) };
    const out = {}; let tot = 0; const pw = {};
    ['fan', 'jet', 'air'].forEach(k => { const arr = S_[k].map((L, i) => L + dr - absorb(NOISE_F[i], r) + (st.w === 'dBA' ? PH.Aweight(NOISE_F[i]) : 0)); out[k] = arr; pw[k] = arr.reduce((s, v) => s + Math.pow(10, v / 10), 0); tot += pw[k]; });
    st.res = { spec: out, total: 10 * Math.log10(tot), share: { fan: pw.fan / tot, jet: pw.jet / tot, air: pw.air / tot } };
  },
  build(root, st, un) {
    const c = H('div', { class: 'ctls' }); root.appendChild(c);
    ['eng', 'fan', 'fanF', 'jet', 'air', 'dist', 'w'].forEach(k => C(this, c, k));
    this.ro = CT.ros(root, [{ k: 't', l: 'Total at the mic', u: st.w }, { k: 'loud', l: 'Loudest source' }]);
    this.bars = H('div', { style: 'margin:0 0 14px' }); root.appendChild(this.bars);
    this.ch = chartBox(root, 'Spectrum at the microphone', 'Pitch along the bottom, loudness up the side. The tone is a spike, the jet and airframe are humps. Faders set each source per engine at 300 m; identical engines add their power.');
    root.appendChild(H('p', { class: 'pt', style: 'font-size:16px' }, 'Shock value: a source 10 dB below the loudest adds only 0.4 dB to the total, yet it still carries 9% of the sound power. Slide the airframe down to 90 dB next to a 100 dB jet and watch the share bar.'));
  },
  render(st) {
    const r = st.res, names = { fan: 'Fan tone', jet: 'Jet roar', air: 'Airframe hiss' };
    const loud = Object.keys(r.share).sort((a, b) => r.share[b] - r.share[a])[0];
    this.ro({ t: fmt(r.total, 1), loud: names[loud] });
    { const sm = $$('.ro .v small', $('#col') || this.root)[0]; if (sm) sm.textContent = st.w; }
    this.bars.innerHTML = `<p class="ctitle">Share of the sound power</p>` + Object.keys(names).map(k => `<div style="display:flex;align-items:center;gap:10px;min-height:32px;font:500 14px/18px var(--f-ui)"><span style="width:110px">${names[k]}</span><span class="bar" style="max-width:none"><i style="width:${(r.share[k] * 100).toFixed(1)}%;background:${k === 'fan' ? 'var(--sound-s)' : k === 'jet' ? 'var(--accent)' : 'var(--s-ink-3)'}"></i></span><span style="width:52px;text-align:right;font-family:var(--f-mono)">${(r.share[k] * 100).toFixed(0)}%</span></div>`).join('');
    const w = cw(), all = [].concat(r.spec.fan, r.spec.jet, r.spec.air).filter(v => v > -100); const top = Math.ceil((Math.max(...all) + 5) / 10) * 10;
    const c = chartSVG({ w, h: 230, x: [20, 20000, 1], y: [top - 70, top], xt: [50, 200, 1000, 5000], fx: t => t >= 1000 ? t / 1000 + 'k' : t, yt: [top - 60, top - 40, top - 20, top], xl: 'Frequency, Hz', yl: 'Level per band, ' + st.w });
    let s = c.open;
    const yv = v => c.Y(Math.max(top - 70, v));
    s += poly(NOISE_F.map((f, i) => [c.X(f), yv(r.spec.jet[i])]), 'acc');
    s += poly(NOISE_F.map((f, i) => [c.X(f), yv(r.spec.air[i])]), 'ref');
    const fi = r.spec.fan.findIndex(v => v > -100); if (fi >= 0) { const x = c.X(NOISE_F[fi]); s += `<line x1="${x}" x2="${x}" y1="${yv(top - 70)}" y2="${yv(r.spec.fan[fi])}" class="snd"/><circle cx="${x}" cy="${yv(r.spec.fan[fi])}" r="4" fill="var(--sound-s)"/><text x="${x + 6}" y="${Math.max(18, yv(r.spec.fan[fi]) + 4)}" fill="var(--sound-s)" style="fill:var(--sound-s)">tone</text>`; }
    const jk = r.spec.jet.indexOf(Math.max(...r.spec.jet)); s += `<text class="labacc" x="${c.X(NOISE_F[jk])}" y="${Math.max(18, yv(r.spec.jet[jk]) - 8)}" text-anchor="middle">jet</text>`;
    const ak = r.spec.air.indexOf(Math.max(...r.spec.air)); s += `<text class="lab" x="${c.X(NOISE_F[ak])}" y="${Math.max(18, yv(r.spec.air[ak]) - 8)}" text-anchor="middle">airframe</text>`;
    this.ch.innerHTML = s + c.close;
  },
  push(st, part) {
    const r = st.res || (this.calc(st), st.res);
    const tr = part === 'try' || part === 'deeper' || part === 'check';
    STAGE.set({ mode: 'i8', U: 450, fat: .4, jet: 1, rings: 1, ringMode: 'omni', ringLevel: clamp((r.total - 40) / 70, .08, 1), mic: 1, micDist: tr ? st.dist : 300, micSpec: r, stream: 0, deploy: 0, dist: 0, liner: 0, chevron: 0, modeOn: 0, drag: 0, rs: 1 });
  }
});

/* ---------------- i4 find the diamonds ---------------- */
const NOZ_AT = Math.PI * 0.2 * 0.2;
mkTry('i4', {
  set: 'C',
  st: { npr: 3, ar: 1.6875, Tt: 800, alt: 'sl', g: 1.4 },
  ctl: {
    npr: { label: 'NPR', min: 1.0, max: 20, log: true, round: v => Math.round(v * 100) / 100, fmt: v => v.toFixed(2) },
    ar: { label: 'Exit / throat', min: 1, max: 3, step: .0125, fmt: v => v.toFixed(3) },
    Tt: { label: 'Total temp.', min: 300, max: 2000, step: 10, fmt: v => fmt(v) + ' K' },
    alt: { label: 'Altitude', opts: [['sl', 'Sea level'], ['11', '11 km']] },
    g: { label: 'Gas', opts: [[1.4, 'Cold air γ 1.4'], [1.33, 'Hot gas γ 1.33']] }
  },
  dock: ['npr', 'ar'],
  calc(st) {
    const g = st.g, pa = st.alt === '11' ? 22600 : 101325;
    if (st._alt && st._alt !== st.alt) { const pt = st.npr * (st._alt === '11' ? 22600 : 101325); st.npr = clamp(pt / pa, 1, 20); CT.sync('npr'); }
    st._alt = st.alt;
    const npr = Math.max(1.0001, st.npr), N = PH.nozzle(npr, st.ar, g), pt = npr * pa;
    const Vi = PH.Videal(st.Tt, npr, g);
    const mdot = N.mdot * pt * NOZ_AT / Math.sqrt(PH.RG * st.Tt);
    const Te = st.Tt * PH.T_Tt(N.Me, g), Ve = N.Me * Math.sqrt(g * PH.RG * Te);
    const Fm = mdot * Ve, Fp = (N.pe * pt - pa) * NOZ_AT * st.ar;
    const Mj = PH.MfromPpt(1 / npr, g);
    st.res = { N, pa, pt, Vi, mdot, Ve, Fm, Fp, F: Fm + Fp, Mj, cross: PH.cdCrossing(1.6875, 1.4) };
  },
  regimeText(N) {
    return { sub: 'Not choked: subsonic everywhere, a venturi. The throat is below Mach 1.', conv: 'Choked convergent nozzle: Mach 1 at the exit, the rest of the pressure is released outside.', shock: 'Choked, with a normal shock standing inside the divergent cone.', over: 'Over-expanded: supersonic inside, exit pressure below ambient. Outside, shocks pinch the jet inwards.', ideal: 'Perfectly expanded: the jet leaves at exactly the outside pressure. Maximum thrust.', under: 'Under-expanded: exit pressure above ambient. The jet balloons outwards, then forms diamonds.' }[N.regime];
  },
  build(root, st) {
    const c = H('div', { class: 'ctls' }); root.appendChild(c);
    ['npr', 'ar', 'Tt', 'alt', 'g'].forEach(k => C(this, c, k));
    this.stat = statusBox(root);
    this.ro = CT.ros(root, [{ k: 'Me', l: 'Exit Mach' }, { k: 'pe', l: 'Exit / ambient p' }, { k: 'Ve', l: 'Jet speed', u: 'm/s' }, { k: 'm', l: 'Flow per throat m²', u: 'kg/s' }, { k: 'Fm', l: 'Momentum thrust', u: 'kN' }, { k: 'Fp', l: 'Pressure thrust', u: 'kN' }]);
    this.ch = chartBox(root, 'Thrust coefficient against NPR', 'Cfg = thrust ÷ the thrust of a perfectly expanded jet with the same flow. Throat area 0.126 m² for the kN figures.');
    goals(this, root, [
      { k: 'half', t: 'Make a normal shock stand halfway down the cone', test: s => s.res.N.regime === 'shock' && Math.abs(this.shockFrac(s) - .5) < .08 },
      { k: 'alt', t: 'Get perfect expansion at 11 km', test: s => s.alt === '11' && s.res.N.regime === 'ideal' },
      { k: 'beat', t: 'Find where the C-D nozzle beats the convergent one', test: s => Math.abs(s.ar - 1.6875) < .02 && Math.abs(s.npr - s.res.cross) < .3, msg: 'Found it: above NPR ≈ 4.4 the fixed C-D nozzle wins; below it, the convergent one does.' }
    ]);
  },
  shockFrac(st) { const N = st.res.N; if (!N.As) return 0; return (Math.sqrt(N.As) - 1) / (Math.sqrt(st.ar) - 1); },
  render(st) {
    const r = st.res, N = r.N;
    this.stat.innerHTML = `<b>${{ sub: 'Subsonic', conv: 'Choked', shock: 'Shock in nozzle', over: 'Over-expanded', ideal: 'Perfectly expanded', under: 'Under-expanded' }[N.regime]}.</b> ${this.regimeText(N).replace(/^[^:]*: /, '').replace(/^./, c => c.toUpperCase())}` + (st.npr >= 2.9 && st.npr <= 3.2 && Math.abs(st.ar - 1.6875) < .05 ? `<br>${predictVerdict('i4')} Cfg ${N.Cfg.toFixed(3)} against ${PH.Cfg(st.npr, 1, st.g).toFixed(3)} for a plain convergent nozzle.` : '');
    this.ro({ Me: N.Me.toFixed(2), pe: (N.pe * st.npr).toFixed(2), Ve: fmt(r.Ve), m: fmt(r.mdot / NOZ_AT), Fm: (r.Fm / 1000).toFixed(1), Fp: sgn(r.Fp / 1000, 1) }, { Fp: r.Fp < 0 ? 'warn' : '' });
    const w = cw(), c = chartSVG({ w, h: 250, x: [1, 20, 1], y: [.5, 1.02], xt: [1, 2, 5, 10, 20], yt: [.6, .7, .8, .9, 1], fy: t => t.toFixed(1), xl: 'Nozzle pressure ratio (log)', yl: 'Cfg' });
    const xs = []; for (let i = 0; i <= 160; i++) xs.push(Math.pow(20, i / 160));
    let s = c.open + poly(xs.map(n => [c.X(n), c.Y(1)]), 'refd');
    s += poly(xs.map(n => [c.X(n), c.Y(Math.max(.5, PH.Cfg(Math.max(1.0001, n), 1, st.g)))]), 'ref');
    s += poly(xs.map(n => [c.X(n), c.Y(Math.max(.5, PH.Cfg(Math.max(1.0001, n), st.ar, st.g)))]), 'acc');
    s += `<text x="${c.X(13)}" y="${c.Y(1) - 6}" text-anchor="middle">ideal, variable</text><text x="${c.X(9)}" y="${c.Y(PH.Cfg(9, 1, st.g)) + 20}" text-anchor="middle">convergent</text><text class="labacc" x="${c.X(1.9)}" y="${c.Y(Math.max(.5, PH.Cfg(1.9, st.ar, st.g))) + 18}">this C-D</text>`;
    const x = c.X(clamp(st.npr, 1, 20)), y = c.Y(Math.max(.5, N.Cfg));
    s += `<circle class="dot" cx="${x}" cy="${y}" r="6"/><text class="mono lab" x="${x + (x > w - 120 ? -10 : 10)}" y="${y - 10}" text-anchor="${x > w - 120 ? 'end' : 'start'}">${N.Cfg.toFixed(3)}</text>`;
    this.ch.innerHTML = s + c.close;
    checkGoals(this);
  },
  push(st, part) {
    if (!st.res) this.calc(st);
    const r = st.res, N = r.N;
    STAGE.set({ mode: 'i4', ar: st.ar, npr: st.npr, nz: N, Tt: st.Tt, Mj: r.Mj, F: r.F, Fm: r.Fm, Fp: r.Fp, g: st.g, petals: 0, reheat: 0, vec: 0, mixer: 0, nozMode: 'i4' });
  }
});

/* ---------------- i1 feed the fan ---------------- */
mkTry('i1', {
  set: 'A',
  st: { M0: 0.2, Mth: 0.72, cw: 0, lip: 1.3, ground: false, wasSep: false },
  ctl: {
    M0: { label: 'Flight Mach', min: 0, max: .85, step: .01, fmt: v => v < .005 ? '0 (parked)' : v.toFixed(2) },
    Mth: { label: 'Throttle', min: .30, max: .78, step: .01, fmt: v => 'throat M ' + v.toFixed(2) },
    cw: { label: 'Crosswind', min: 0, max: 35, step: 1, fmt: v => v + ' m/s' },
    lip: { label: 'Lip', opts: [[1.2, 'Thin, CR 1.2'], [1.3, 'Standard 1.3'], [1.35, 'Thick, CR 1.35']] },
    ground: { label: 'Ground', toggle: true }
  },
  dock: ['M0', 'Mth'],
  calc(st) {
    const V0 = st.M0 * 340, MFR = st.M0 < .005 ? Infinity : PH.MFR(st.M0, st.Mth, st.lip);
    /* two-branch lip model: diffusion separation at part power, shock separation at high power; latched with
       about 10% hysteresis so a separated lip needs a clear change before it reattaches */
    const lp = PH.lipPeak(st.Mth, st.lip, st.M0, st.cw);
    const was = st.sepKind || '';
    let kind = lp.shock ? 'shock' : lp.diff ? 'diff' : '';
    if (!kind && was === 'shock' && lp.Mpk > 1.38) kind = 'shock';
    if (!kind && was === 'diff' && lp.ratio < .55) kind = 'diff';
    st.sepKind = kind;
    const sep = !!kind;
    if (sep) st.wasSep = true;
    const stag = MFR > 1.05 ? 'outside the lip' : MFR >= .95 ? 'on the highlight' : 'inside the lip';
    /* ground vortex: highlight speed over wind speed above 24·(h/D) − 17 (h/D about 1 under a wing; constants to be checked) */
    const Vi = lp.Vth / st.lip, vortex = st.ground && Vi / Math.max(3, Math.hypot(V0, st.cw)) > 24 * 1.0 - 17;
    st.res = { V0, MFR, sep, kind, lp, stag, vortex, D0: isFinite(MFR) ? 2.16 * Math.sqrt(MFR) : Infinity };
  },
  build(root, st) {
    const c = H('div', { class: 'ctls' }); root.appendChild(c);
    ['M0', 'Mth', 'cw', 'lip', 'ground'].forEach(k => C(this, c, k));
    this.stat = statusBox(root);
    this.ro = CT.ros(root, [{ k: 'mfr', l: 'Mass-flow ratio' }, { k: 'd0', l: 'Capture tube dia.', u: 'm' }, { k: 'st', l: 'Stagnation point' }, { k: 'th', l: 'Throat Mach' }, { k: 'pk', l: 'Lip peak Mach' }, { k: 'lip', l: 'Lip flow' }]);
    this.ch = chartBox(root, 'Mass-flow ratio against flight Mach', 'At this throttle and lip. Above 1 the engine sucks a tube wider than its mouth; below 1 the rest spills round the outside.');
    goals(this, root, [
      { k: 'one', t: 'Make the streamtube exactly match the highlight (MFR = 1)', test: s => Math.abs(s.res.MFR - 1) < .03 },
      { k: 'fix', t: 'Separate the lip, then fix it without touching the throttle', test: s => s.wasSep && !s.res.sep && s.Mth === s._sepMth }
    ]);
    root.appendChild(H('p', { class: 'cap' }, 'Illustrative model: the lip peak speed is a closed-form estimate tuned to typical crosswind limits, and the ground-vortex boundary follows the velocity-ratio rule of Nakayama & Jones. Real limits come from wind-tunnel tests and CFD.'));
  },
  render(st) {
    const r = st.res;
    if (r.sep) st._sepMth = st.Mth;
    this.stat.innerHTML = r.V0 < 1 ? `<b>Parked at power.</b> The engine sucks from every direction, even from behind the lip. ${predictVerdict('i1')}` : r.MFR > 1.05 ? `<b>Sucking.</b> The engine wants more air than flies into its mouth, so it pulls a tube ${r.MFR.toFixed(2)} times its own area. Air whips round the lip inwards.` : r.MFR < .95 ? `<b>Spilling.</b> The gale offers more than the engine wants: the captured tube is ${(r.MFR * 100).toFixed(0)}% of the highlight and the air slows down before it even reaches the lip. The inlet is a brake.` : '<b>Matched.</b> The captured tube is exactly the size of the highlight.';
    if (r.sep) this.stat.innerHTML += r.kind === 'shock' ? ` <b>Separated: shock on the lip.</b> The air whipping round the windward lip reaches Mach ${r.lp.Mpk.toFixed(2)}; a shock forms and tears the flow off. Roll forward, or fit a thicker lip.` : ` <b>Separated: diffusion.</b> The air races round the lip, then must slow to a lazy throat speed, and it cannot. Add power or speed.`;
    if (r.vortex) this.stat.innerHTML += ' <b>Ground vortex:</b> a rope of air from the runway into the inlet. This is how engines pick up grit.';
    this.ro({ mfr: isFinite(r.MFR) ? r.MFR.toFixed(2) : '∞ (static)', d0: isFinite(r.D0) ? r.D0.toFixed(2) : 'all round', st: r.stag, th: st.Mth.toFixed(2) + (st.Mth >= .75 ? ' · choking soon' : ''), pk: r.lp.Mpk.toFixed(2), lip: r.sep ? (r.kind === 'shock' ? 'Separated (shock)' : 'Separated (diffusion)') : 'Attached' }, { pk: r.lp.Mpk > 1.3 ? 'warn' : '', lip: r.sep ? 'warn' : 'ok', th: st.Mth >= .75 ? 'warn' : '', mfr: Math.abs(r.MFR - 1) < .03 ? 'hl' : '' });
    const w = cw(), c = chartSVG({ w, h: 220, x: [0, .85], y: [0, 3], xt: [0, .2, .4, .6, .8], yt: [0, 1, 2, 3], fx: t => t.toFixed(1), xl: 'Flight Mach', yl: 'MFR' });
    const pts = []; for (let m = .08; m <= .85; m += .01) pts.push([c.X(m), c.Y(Math.min(3, PH.MFR(m, st.Mth, st.lip)))]);
    let s = c.open + `<line class="refd" x1="${c.X(0)}" x2="${c.X(.85)}" y1="${c.Y(1)}" y2="${c.Y(1)}"/><text x="${c.X(.84)}" y="${c.Y(1) - 6}" text-anchor="end">matched</text>` + poly(pts, 'acc');
    if (st.M0 >= .08) { const x = c.X(st.M0), y = c.Y(Math.min(3, r.MFR)); s += `<circle class="dot" cx="${x}" cy="${y}" r="6"/><text class="mono lab" x="${x + 10}" y="${y - 10}">${r.MFR.toFixed(2)}</text>`; }
    this.ch.innerHTML = s + c.close;
    checkGoals(this);
  },
  pose(st, part) { return st.ground && part === 'try' ? 'i1-ground' : 'i1'; },
  push(st, part) {
    if (!st.res) this.calc(st);
    const r = st.res;
    STAGE.set({ mode: 'i1', stream: 1, M0: st.M0, Mth: st.Mth, CR: st.lip, cw: st.cw, sep: r.sep ? 1 : 0, ground: st.ground ? 1 : 0, vortex: r.vortex ? 1 : 0, MFR: r.MFR, jet: 0, rings: 0, deploy: 0, dist: 0, liner: 0, chevron: 0, modeOn: 0, drag: 0, mic: 0, rs: 1, fat: 0 });
    if (STAGE.pose !== this.pose(st, part) && S.cid === 'i1') STAGE.show('A', this.pose(st, part));
  }
});

/* ---------------- i7 find the bucket ---------------- */
const POSMUL = { fwd: 1.0, tuck: 1.25, over: 1.1 };
mkTry('i7', {
  set: 'A',
  st: { fpr: 1.45, tech: 'classic', pos: 'fwd' },
  ctl: {
    fpr: { label: 'Fan pressure ratio', min: 1.15, max: 1.9, step: .01, fmt: v => v.toFixed(2) },
    tech: { label: 'Nacelle', opts: [['classic', 'Classic'], ['slim', 'Slim & light']] },
    pos: { label: 'Position', opts: [['fwd', 'Under wing, forward'], ['tuck', 'Tucked close'], ['over', 'Over wing']] }
  },
  dock: ['fpr'],
  calc(st) {
    const pm = POSMUL[st.pos];
    st.res = { cur: PH.fanTrade(st.fpr, st.tech, pm), min: PH.fanTradeMin(st.tech, pm) };
    st.res.curve = []; for (let f = 1.15; f <= 1.9001; f += .01) st.res.curve.push(PH.fanTrade(f, st.tech, pm));
  },
  build(root, st) {
    const c = H('div', { class: 'ctls' }); root.appendChild(c);
    ['fpr', 'tech', 'pos'].forEach(k => C(this, c, k));
    this.stat = statusBox(root);
    this.ro = CT.ros(root, [{ k: 'D', l: 'Fan diameter', u: 'm' }, { k: 'Vj', l: 'Jet speed', u: 'm/s' }, { k: 'ep', l: 'Propulsive eff.', u: '%' }, { k: 'Dn', l: 'Nacelle drag', u: 'N' }, { k: 'Wd', l: 'Weight drag', u: 'N' }, { k: 'fu', l: 'Fuel flow', u: 'kg/s' }]);
    this.ch = chartBox(root, 'Fuel burn against fan pressure ratio: the bucket', 'A sketch model: fan only, fixed core efficiency, one engine at Mach 0.78 and 11 km needing 18 kN plus its own drag.');
  },
  render(st) {
    const r = st.res, cur = r.cur, mn = r.min;
    const atMin = Math.abs(st.fpr - mn.FPR) < .03;
    if (atMin && !this.found) { this.found = 1; toast('You found the bottom of the bucket.', 'flag'); }
    this.stat.innerHTML = atMin ? '<b>The bottom of the bucket.</b> You just did, in ten seconds, the trade that set fan pressure ratios near 1.6 in the 1990s and near 1.4 to 1.5 today. ' + predictVerdict('i7') : st.fpr < mn.FPR ? `<b>Too big.</b> The slow jet is efficient (η<sub>p</sub> ${(cur.etaP * 100).toFixed(0)}%), but the ${cur.D.toFixed(2)} m nacelle drags and weighs more than it saves.` : `<b>Too small.</b> A fast, ${fmt(cur.Vj)} m/s jet wastes energy: propulsive efficiency is only ${(cur.etaP * 100).toFixed(0)}%.`;
    this.ro({ D: cur.D.toFixed(2), Vj: fmt(cur.Vj), ep: (cur.etaP * 100).toFixed(1), Dn: fmt(cur.Dnac), Wd: fmt(cur.Wdrag), fu: cur.fuel.toFixed(4) }, { fu: atMin ? 'ok' : '' });
    const w = cw(), lo = Math.min(...r.curve.map(p => p.fuel)), hi = Math.max(...r.curve.map(p => p.fuel));
    const c = chartSVG({ w, h: 230, x: [1.15, 1.9], y: [lo - .002, Math.min(hi, lo + .03) + .002], xt: [1.2, 1.4, 1.6, 1.8], yt: [Math.ceil(lo * 200) / 200, Math.ceil(lo * 200) / 200 + .01, Math.ceil(lo * 200) / 200 + .02], fy: t => t.toFixed(3), fx: t => t.toFixed(1), xl: 'Fan pressure ratio', yl: 'Fuel, kg/s' });
    let s = c.open + poly(r.curve.map(p => [c.X(p.FPR), c.Y(Math.min(p.fuel, lo + .032))]), 'acc');
    s += `<circle cx="${c.X(mn.FPR)}" cy="${c.Y(mn.fuel)}" r="5" fill="none" stroke="var(--s-ink-3)" stroke-width="2"/><text x="${c.X(mn.FPR)}" y="${c.Y(mn.fuel) + 24}" text-anchor="middle">best ${mn.FPR.toFixed(2)}</text>`;
    s += `<circle class="dot" cx="${c.X(st.fpr)}" cy="${c.Y(Math.min(cur.fuel, lo + .032))}" r="6"/>`;
    s += `<text x="${c.X(1.17)}" y="${c.m.t + 16}">big, slow fan</text><text x="${c.X(1.88)}" y="${c.m.t + 16}" text-anchor="end">small, fast</text>`;
    this.ch.innerHTML = s + c.close;
  },
  push(st, part) {
    if (!st.res) this.calc(st);
    const cur = st.res.cur;
    STAGE.set({ mode: 'i7', slim: st.tech === 'slim' ? 1 : 0, rs: cur.D / 2.0, pos: st.pos, gully: st.pos === 'tuck' ? 1 : 0, drag: 1, dragF: cur.Dnac, dragW: cur.Wdrag, stream: 1, M0: .78, Mth: .62, CR: 1.3, cw: 0, sep: 0, ground: 0, vortex: 0, MFR: PH.MFR(.78, .62, 1.3), jet: 1, U: cur.Vj, fat: 0, rings: 0, deploy: 0, dist: 0, liner: 0, chevron: 0, modeOn: 0, mic: 0 });
  }
});

/* ---------------- i6 stop the jet ---------------- */
mkTry('i6', {
  set: 'A',
  st: { deploy: 1, kt: 120, pwr: 1, rwy: 'dry', theta: 45, xp: false },
  ctl: {
    deploy: { label: 'Reverse lever', min: 0, max: 1, step: .01, fmt: v => v < .02 ? 'stowed' : v > .98 ? 'deployed' : (v * 100).toFixed(0) + '%' },
    kt: { label: 'Ground speed', min: 0, max: 140, step: 1, fmt: v => v + ' kt' },
    pwr: { label: 'Reverse power', min: 0, max: 1, step: .05, fmt: v => v < .03 ? 'idle' : v > .97 ? 'max' : (v * 100).toFixed(0) + '%' },
    rwy: { label: 'Runway', opts: [['dry', 'Dry'], ['wet', 'Wet'], ['icy', 'Icy']] },
    theta: { label: 'Efflux angle', min: 30, max: 60, step: 1, fmt: v => v + '°' }
  },
  dock: ['deploy', 'kt'],
  rev(v, p, th, dep) {
    const k = .45 + .55 * p, kv = .55 + .45 * p;
    const f = PH.reverser({ mf: 250 * k, vf: 230 * kv, mc: 45 * k, vc: 330 * kv, theta: th, v0: v });
    const e = smooth(clamp((dep - .15) / .85, 0, 1));
    return { fan: f.fan * e, ram: f.ram * e, core: f.core * e, total: (f.fan + f.ram - f.core) * e - (1 - e) * 4000 };
  },
  stop(st, useRev) {
    const m = 60000, mu = { dry: .4, wet: .2, icy: .05 }[st.rwy];
    let v = 140 * .5144, x = 0, t = 0; const dt = .05; const tr = [];
    while (v > .3 && t < 400) {
      /* 2 s from touchdown to full braking and reverse (spoilers, brakes, sleeve travel) */
      const ramp = clamp(t / 2, 0, 1), q = .5 * 1.225 * v * v;
      const rv = useRev && v > 60 * .5144 ? 2 * this.rev(v, st.pwr, st.theta, 1).total * ramp : 0;
      const a = (mu * Math.max(0, m * 9.81 - q * 25) * ramp + q * 12 + rv) / m; v -= a * dt; x += v * dt; t += dt; if (tr.length < 2000 && Math.round(t / dt) % 4 === 0) tr.push([t, x, v]);
    }
    return { x, t, tr };
  },
  calc(st) {
    const v = st.kt * .5144, m = 60000, mu = { dry: .4, wet: .2, icy: .05 }[st.rwy];
    const r1 = this.rev(v, st.pwr, st.theta, st.deploy);
    st.res = { r1, two: { fan: 2 * r1.fan, ram: 2 * r1.ram, core: 2 * r1.core, tot: 2 * r1.total }, brake: mu * Math.max(0, m * 9.81 - .5 * 1.225 * v * v * 25), aero: .5 * 1.225 * v * v * 12, d1: this.stop(st, true), d0: this.stop(st, false), reingest: st.kt < 60 && st.pwr > .7 && st.deploy > .5 };
  },
  build(root, st) {
    const c = H('div', { class: 'ctls' }); root.appendChild(c);
    ['deploy', 'kt', 'pwr', 'rwy'].forEach(k => C(this, c, k));
    xpToggle(this, c, 'Expert: efflux angle');
    if (st.xp) C(this, c, 'theta');
    this.stat = statusBox(root);
    this.bar = chartBox(root, 'What is slowing the aircraft (both engines)', 'm = 60 t, maximum braking. Brakes μ·(m·g − residual lift), residual lift ½ρV²·25 m² with spoilers up; aerodynamic drag ½ρV²·S·C_D with S·C_D = 12 m². Stops include 2 s from touchdown to full braking and reverse.');
    this.ro = CT.ros(root, [{ k: 'rev', l: 'Reverse force, 2 eng.', u: 'kN' }, { k: 'd1', l: 'Stop from 140 kt', u: 'm' }, { k: 'd0', l: 'Without reversers', u: 'm' }]);
    const rb = H('div', { class: 'cont' }); rb.innerHTML = `<button class="btn-s" type="button" id="runL">${ico('play')}Run landing</button>`; root.appendChild(rb);
    this.strip = H('div'); root.appendChild(this.strip);
    $('#runL', root).addEventListener('click', () => this.run());
  },
  render(st) {
    const r = st.res, t = r.two;
    this.stat.innerHTML = r.reingest ? '<b>Re-ingestion risk.</b> Below about 60 kt the reversed air curls forward into the inlet with grit and hot gas. Crews cancel reverse by now.' : st.deploy < .15 ? '<b>Stowed.</b> The sleeve is closed: the engine at idle still pushes forwards a little.' : `<b>Fan air thrown forwards at ${st.theta}°, ram drag finally showing, core still pushing forwards.</b> ${predictVerdict('i6')}`;
    const items = [['Brakes', r.brake, 'var(--s-ink-3)'], ['Fan reversed', t.fan, 'var(--cold-s)'], ['Ram drag', t.ram, '#7fb2ff'], ['Aero drag', r.aero, 'var(--s-line)']];
    const tot = items.reduce((s, i) => s + i[1], 0) + Math.max(0, -t.core) ; const mx = Math.max(300000, tot);
    const w = cw();
    let s = `<svg class="chart" viewBox="0 0 ${w} 150" role="img" aria-label="Stacked decelerating forces"><text x="12" y="24" class="lab">${fmt(tot / 1000 - t.core / 1000)} kN gross, minus core ${fmt(t.core / 1000)} kN</text>`;
    let x = 12; const sc = (w - 24) / mx;
    items.forEach(([n, v, col]) => { const ww = Math.max(0, v * sc); s += `<rect x="${x}" y="40" width="${ww}" height="34" fill="${col}" rx="3"/>`; if (ww > 60) s += `<text x="${x + 6}" y="96">${n}</text><text x="${x + 6}" y="116" class="mono">${fmt(v / 1000)} kN</text>`; x += ww; });
    const cx = x - t.core * sc; if (t.core > 0) s += `<rect x="${cx}" y="40" width="${t.core * sc}" height="34" fill="url(#hatch)" stroke="var(--accent)"/><defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3" height="6" fill="#ff4f0066"/></pattern></defs><text x="${Math.min(cx, w - 150)}" y="140" class="labacc">core pushes forwards −${fmt(t.core / 1000)}</text>`;
    this.bar.innerHTML = s + '</svg>';
    this.ro({ rev: fmt(t.tot / 1000, 1), d1: fmt(r.d1.x), d0: fmt(r.d0.x) }, { d0: r.d0.x > r.d1.x * 1.25 ? 'warn' : '' });
    this.drawStrip(null);
  },
  drawStrip(p) {
    const st = this.st, r = st.res, w = cw(), L = Math.max(r.d0.x, r.d1.x, 1500) * 1.05, X = v => 12 + v / L * (w - 24);
    let s = `<svg class="chart" viewBox="0 0 ${w} 120" role="img" aria-label="Stopping distances on a runway"><rect x="12" y="44" width="${w - 24}" height="30" rx="4" fill="var(--tile)"/>`;
    for (let k = 500; k < L; k += 500) s += `<line x1="${X(k)}" x2="${X(k)}" y1="44" y2="74" stroke="var(--s-line)"/><text x="${X(k)}" y="92" text-anchor="middle">${k}</text>`;
    s += `<line x1="${X(r.d1.x)}" x2="${X(r.d1.x)}" y1="34" y2="80" stroke="var(--accent)" stroke-width="3"/><text class="labacc" x="${X(r.d1.x)}" y="26" text-anchor="${X(r.d1.x) > w - 120 ? 'end' : 'middle'}">with reversers</text>`;
    s += `<line x1="${X(r.d0.x)}" x2="${X(r.d0.x)}" y1="40" y2="80" stroke="var(--s-ink-3)" stroke-width="3" stroke-dasharray="4 3"/><text x="${X(r.d0.x)}" y="112" text-anchor="${X(r.d0.x) > w - 120 ? 'end' : 'middle'}">brakes only</text>`;
    if (p != null) s += `<path d="M${X(p) - 10},52 l18,7 -18,7 z" fill="var(--s-ink)"/>`;
    this.strip.innerHTML = s + '</svg>';
  },
  run() {
    const st = this.st, tr = st.res.d1.tr; if (!tr.length) return;
    const T = tr[tr.length - 1][0], t0 = now(), dur = S.rm ? 0 : 4000;
    const step = () => {
      const k = dur ? clamp((now() - t0) / dur, 0, 1) : 1; const tt = k * T; let i = 0; while (i < tr.length - 1 && tr[i][0] < tt) i++;
      this.drawStrip(tr[i][1]); st.kt = Math.round(tr[i][2] / .5144); CT.sync('kt'); this.calc(st); this.push(st, 'try');
      if (k < 1) requestAnimationFrame(step); else this.update();
    };
    step();
  },
  push(st, part) {
    if (!st.res) this.calc(st);
    STAGE.set({ mode: 'i6', kt: st.kt, rwy: st.rwy, deploy: st.deploy, revP: st.pwr, reingest: st.res.reingest ? 1 : 0, jet: 1, U: 330, rings: 0, stream: 0, dist: 0, liner: 0, chevron: 0, modeOn: 0, drag: 0, mic: 0, rs: 1, fat: 0 });
  }
});
TRY.i6.pushIntro = true;

/* ---------------- i11 be the examiner ---------------- */
const PRESETS = { tri70: ['1970s tri-jet', 200, 3, 99.0, 99.8, 103.5], twin90: ['1990s twin', 75, 2, 92.5, 86.5, 96.0], twin20: ['2020s twin', 79, 2, 85.5, 81.0, 92.5] };
mkTry('i11', {
  set: 'D',
  st: { phase: 'to', t: .55, thr: 'full', M: 79, eng: 2, lat: 85.5, fly: 81.0, app: 92.5, tone: 2, dur: 20, xp: false },
  ctl: {
    phase: { label: 'Flight', opts: [['to', 'Take-off'], ['app', 'Approach']] },
    t: { label: 'Flight time', min: 0, max: 1, step: .005, fmt: v => (v * 100).toFixed(0) + '%' },
    thr: { label: 'Thrust', opts: [['full', 'Full'], ['cut', 'Cutback'], ['appr', 'Approach']] },
    M: { label: 'Max mass', min: 20, max: 600, log: true, round: v => Math.round(v), fmt: v => fmt(v) + ' t' },
    eng: { label: 'Engines', opts: [[2, '2'], [3, '3'], [4, '4']] },
    tone: { label: 'Tone penalty', min: 0, max: 6.7, step: .1, fmt: v => v.toFixed(1) + ' dB' },
    dur: { label: 'Time within 10 dB', min: 5, max: 40, step: 1, fmt: v => v + ' s' }
  },
  dock: ['t'],
  calc(st) {
    st.res = PH.certify(st.M, st.eng, { lat: st.lat, fly: st.fly, app: st.app });
    st.ep = PH.epnl(92, st.dur, st.tone);
    st.trace = FLIGHT.traces(st);
  },
  build(root, st) {
    root.appendChild(H('p', { class: 'ctitle' }, '1 · Fly the test (watch the stage)'));
    const c1 = H('div', { class: 'ctls' }); root.appendChild(c1);
    ['phase', 't', 'thr'].forEach(k => C(this, c1, k));
    this.trc = chartBox(root, null, 'Each microphone hears the aircraft swell and fade. The shaded window is the time within 10 dB of the peak, which EPNL integrates.');
    root.appendChild(H('p', { class: 'ctitle', style: 'margin-top:18px' }, '2 · Judge the aircraft'));
    const pr = H('div', { class: 'chips', style: 'margin:0 0 12px' }); pr.innerHTML = Object.keys(PRESETS).map(k => `<button class="chip" type="button" data-p="${k}">${PRESETS[k][0]}</button>`).join(''); root.appendChild(pr);
    $$('[data-p]', pr).forEach(b => b.addEventListener('click', () => { const p = PRESETS[b.getAttribute('data-p')]; Object.assign(st, { M: p[1], eng: p[2], lat: p[3], fly: p[4], app: p[5] }); this.touched = 1; CT.syncAll(); this.rebuild(); }));
    root.appendChild(H('p', { class: 'cap', style: 'margin:-4px 0 10px' }, 'Presets are illustrative, not certified values (those are in the EASA noise database).'));
    const c2 = H('div', { class: 'ctls' }); root.appendChild(c2);
    ['M', 'eng'].forEach(k => C(this, c2, k));
    this.lv = H('div'); root.appendChild(this.lv);
    this.lv.innerHTML = [['lat', 'Lateral'], ['fly', 'Flyover'], ['app', 'Approach']].map(([k, n]) => `<div class="ans" style="justify-content:space-between"><label for="lv_${k}" style="font:500 15px/20px var(--f-ui);width:96px">${n}</label><button class="sib" type="button" data-k="${k}" data-d="-0.1" aria-label="${n} minus 0.1">−</button><input id="lv_${k}" type="number" step="0.1" min="60" max="120" value="${st[k].toFixed(1)}" inputmode="decimal"><button class="sib" type="button" data-k="${k}" data-d="0.1" aria-label="${n} plus 0.1">+</button><span class="u">EPNdB</span></div>`).join('');
    $$('button[data-k]', this.lv).forEach(b => b.addEventListener('click', () => { const k = b.getAttribute('data-k'); this.touched = 1; st[k] = Math.round((st[k] + +b.getAttribute('data-d')) * 10) / 10; $('#lv_' + k).value = st[k].toFixed(1); this.update(); }));
    $$('input', this.lv).forEach(i => i.addEventListener('input', () => { const v = parseFloat(i.value); if (isFinite(v)) { st[i.id.slice(3)] = v; this.touched = 1; this.update(); } }));
    this.tbl = H('div'); root.appendChild(this.tbl);
    root.appendChild(H('p', { class: 'ctitle', style: 'margin-top:18px' }, '3 · Tones and duration'));
    const c3 = H('div', { class: 'ctls' }); root.appendChild(c3); ['tone', 'dur'].forEach(k => C(this, c3, k));
    this.epc = chartBox(root, 'One flyover, PNLT against time', 'A parabolic history peaking at 92 PNdB. D = 10·log10(Σ10^(PNLT/10)·Δt / 10 s) − PNLTM, Δt = 0.5 s.');
  },
  render(st) {
    const r = st.res, L = r.lim;
    const pill = (ok, n) => `<span class="pill ${ok ? 'ok' : 'bad'}">${ok ? ico('check') : ico('x')}${n}</span>`;
    this.tbl.innerHTML = `<table class="tbl" style="margin-top:10px"><thead><tr><th>Point</th><th>Limit</th><th>Measured</th><th>Margin</th></tr></thead><tbody>${[['Lateral', 'lat'], ['Flyover', 'fly'], ['Approach', 'app']].map(([n, k]) => `<tr><td style="font-family:var(--f-ui)">${n}</td><td>${L[k].toFixed(1)}</td><td>${st[k].toFixed(1)}</td><td style="color:${r.m[k] >= 0 ? 'var(--ok)' : 'var(--bad)'}">${sgn(r.m[k], 1)}</td></tr>`).join('')}<tr><td style="font-family:var(--f-ui);font-weight:600">Cumulative</td><td>${L.sum.toFixed(1)}</td><td>${(st.lat + st.fly + st.app).toFixed(1)}</td><td style="font-weight:600">${sgn(r.cum, 1)}</td></tr></tbody></table>
      <div class="chips" style="margin:0 0 6px">${pill(r.c3, 'Chapter 3 (1977)')}${pill(r.c4, 'Chapter 4 (2006): ≥ 10, any two ≥ 2')}${pill(r.c14, 'Chapter 14 (2017/2020): ≥ 17, ≥ 1 each')}</div><p class="cap" style="margin:6px 0 14px">Chapter 3 trade-offs between points are ignored in this sketch.</p>`;
    if (this.epc) {
      const e = st.ep, w = cw(), a = st.dur / 2, c = chartSVG({ w, h: 200, x: [-25, 25], y: [70, 100], xt: [-20, -10, 0, 10, 20], yt: [70, 80, 90, 100], xl: 'Time from peak, s', yl: 'PNLT, PNdB' });
      const pts = []; for (let t = -25; t <= 25; t += .5) pts.push([c.X(t), c.Y(Math.max(70, 92 + st.tone - 10 * (t / a) ** 2))]);
      let s = c.open + `<rect x="${c.X(-a)}" y="${c.m.t}" width="${c.X(a) - c.X(-a)}" height="${c.h - c.m.b - c.m.t}" fill="var(--accent)" opacity=".1"/>` + poly(pts, 'acc');
      s += `<text class="lab" x="${c.X(-24)}" y="${c.m.t + 16}">EPNL ${e.EPNL.toFixed(1)} = ${(92 + st.tone).toFixed(1)} ${e.D >= 0 ? '+' : '−'} ${Math.abs(e.D).toFixed(1)}</text><text x="${c.X(-24)}" y="${c.m.t + 36}">D ≈ 10·log10(t₁₀/17.7) = ${e.rule.toFixed(1)}</text>`;
      this.epc.innerHTML = s + c.close;
    }
    if (st.trace) this.drawTrace(st);
  },
  drawTrace(st) {
    const tr = st.trace, w = cw(), c = chartSVG({ w, h: 190, x: [0, 1], y: [50, 126], xt: [], yt: [60, 80, 100], xl: 'Flight time', yl: 'Level at each mic, dB' });
    let s = c.open; const cols = { lat: 'var(--accent)', fly: 'var(--sound-s)', app: 'var(--cold-s)' }, names = { lat: 'lateral', fly: 'flyover', app: 'approach' };
    Object.keys(tr).forEach(k => { const d = tr[k]; if (!d.on) return; const pk = Math.max(...d.L); const win = d.L.map((v, i) => v >= pk - 10 ? i : -1).filter(i => i >= 0); if (win.length) s += `<rect x="${c.X(win[0] / (d.L.length - 1))}" y="${c.m.t}" width="${c.X(win[win.length - 1] / (d.L.length - 1)) - c.X(win[0] / (d.L.length - 1))}" height="${c.h - c.m.b - c.m.t}" fill="${cols[k]}" opacity=".08"/>`; s += `<path d="M${d.L.map((v, i) => c.X(i / (d.L.length - 1)).toFixed(1) + ',' + c.Y(clamp(v, 50, 126)).toFixed(1)).join('L')}" fill="none" stroke="${cols[k]}" stroke-width="2.5"/>`; const im = d.L.indexOf(pk); s += `<text x="${clamp(c.X(im / (d.L.length - 1)), 70, w - 80)}" y="${Math.max(c.Y(pk) - 8, c.m.t + 34)}" text-anchor="middle" style="fill:${cols[k]};font-weight:600">${names[k]} ${pk.toFixed(0)}</text>`; });
    s += `<line x1="${c.X(st.t)}" x2="${c.X(st.t)}" y1="${c.m.t}" y2="${c.h - c.m.b}" stroke="var(--s-ink)" stroke-width="1.5"/>`;
    this.trc.innerHTML = s + c.close;
  },
  push(st) { if (!st.res) this.calc(st); STAGE.set({ mode: 'i11', phase: st.phase, ft: st.t, athr: st.thr, trace: st.trace }); }
});
/* flight paths for the airport (units: km, heights in km) */
const FLIGHT = {
  /* threshold and brake release at x = 0, runway 3 km toward +x; approach 2 km before the threshold,
     flyover 6.5 km from brake release, lateral 450 m to the side where the take-off is loudest */
  mics: { app: [-2.0, 0, 0], lat: [2.4, 0, .45], fly: [6.5, 0, 0] },
  dimZ: .34, micH: .18,
  /* the stage draws a schematic, not a map: distances along the runway are compressed piecewise
     (the labels carry the true distances), heights and side distances are stretched a little */
  KN: [[-4.2, -2.5], [-2, -1.3], [0, 0], [3, 2.0], [6.5, 3.7], [8.5, 4.6]], VY: 1.5, VZ: 1.5,
  vx(x) { const K = this.KN; let i = 1; while (i < K.length - 1 && x > K[i][0]) i++; const a = K[i - 1], b = K[i]; return a[1] + (x - a[0]) * (b[1] - a[1]) / (b[0] - a[0]); },
  V(p) { return [this.vx(p[0]), p[1] * this.VY, p[2] * this.VZ]; },
  vmic(k) { return this.V(this.mics[k]); },
  pos(phase, t) {
    if (phase === 'app') { const x = lerp(-4.2, 1.1, t), aim = .3; return [x, x < aim ? (aim - x) * Math.tan(3 * Math.PI / 180) : 0, 0]; }
    const x = lerp(.05, 8.0, t), u = x - 1.8; return [x, u <= 0 ? 0 : u < .5 ? .11 * u * u : Math.min(1.2, .11 * (u - .25)), 0];
  },
  srcLevel(phase, thr, x) { const base = { full: 104, cut: 99, appr: 97 }[thr]; return phase === 'to' && thr === 'full' && x > 5 ? base - 3 : base; },
  traces(st) {
    const out = {}; const N = 160;
    ['app', 'lat', 'fly'].forEach(k => { out[k] = { on: (st.phase === 'app') === (k === 'app'), L: [] }; });
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1), p = this.pos(st.phase, t);
      Object.keys(this.mics).forEach(k => { const m = this.mics[k]; const d = Math.max(.03, Math.hypot(p[0] - m[0], p[1] - m[1], p[2] - m[2])) * 1000; const L = this.srcLevel(st.phase, st.thr, p[0]) - 20 * Math.log10(d / 300) - 0.004 * d; out[k].L.push(L); });
    }
    return out;
  }
};

/* ---------------- i2 tame Mach 2 ---------------- */
mkTry('i2', {
  set: 'B',
  st: { M: 2, th1: 7, th2: 7, th3: 0, three: false, demand: .55, mode: 'ext', AtAc: .7, started: false },
  ctl: {
    M: { label: 'Flight Mach', min: 1.2, max: 3, step: .01, fmt: v => v.toFixed(2) },
    th1: { label: 'Ramp 1', min: 0, max: 20, step: .5, fmt: v => v.toFixed(1) + '°' },
    th2: { label: 'Ramp 2', min: 0, max: 20, step: .5, fmt: v => v.toFixed(1) + '°' },
    th3: { label: 'Ramp 3', min: 0, max: 20, step: .5, fmt: v => v.toFixed(1) + '°' },
    demand: { label: 'Engine demand', min: 0, max: 1, step: .01, fmt: v => v < .45 ? 'low · ' + (v * 100).toFixed(0) + '%' : v > .6 ? 'high · ' + (v * 100).toFixed(0) + '%' : 'matched · ' + (v * 100).toFixed(0) + '%' },
    mode: { label: 'Inlet type', opts: [['ext', 'External'], ['mix', 'Mixed compression']], rebuild: true },
    AtAc: { label: 'Throat At/Ac', min: .55, max: 1, step: .005, fmt: v => v.toFixed(3) }
  },
  dock: ['M', 'demand'],
  calc(st) {
    const angs = [st.th1, st.th2].concat(st.three ? [st.th3] : []);
    const I = PH.rampInlet(st.M, angs);
    let rec = I.rec, regime = 'critical', capture = INLET.capture(st, I), Mt = I.Mbeforeterm, buzz = false;
    if (!I.detached) {
      if (st.demand > .6) { const k = (st.demand - .6) / .4; Mt = I.Mbeforeterm * (1 + .35 * k); rec = I.rec / PH.NS(I.Mbeforeterm).pt21 * PH.NS(Mt).pt21; regime = 'supercritical'; }
      else if (st.demand < .45) { const k = (.45 - st.demand) / .45; capture *= (1 - .45 * k); regime = 'subcritical'; buzz = capture < .8; }
    } else regime = 'detached';
    /* mixed compression state machine with hysteresis */
    const K = Math.min(1, PH.kantrowitz(st.M)), Rn = PH.runningCR(st.M);
    let unstartNow = false;
    if (st.mode === 'mix') {
      if (!st.started && st.AtAc >= K) st.started = true;
      else if (st.started && (st.AtAc <= Rn || st.demand < .3)) { st.started = false; unstartNow = true; }
      if (st.started) { const Mth = PH.MfromAAs(Math.max(1.0001, PH.AAs(st.M) * st.AtAc), true); rec = PH.NS(Math.max(1.03, Mth)).pt21 * .97; regime = 'started'; capture = 1; }
      else { rec = PH.NS(st.M).pt21 * .97; regime = 'unstarted'; capture = Math.min(1, st.AtAc / Rn * .7); }
    }
    st.res = { I, rec, regime, capture, Mt, buzz, K, Rn, unstartNow, angs };
    if (unstartNow) st._unstart = now();
  },
  build(root, st) {
    const c = H('div', { class: 'ctls' }); root.appendChild(c);
    C(this, c, 'mode');
    ['M', 'th1', 'th2'].forEach(k => C(this, c, k));
    const tb = CT.toggle(c, { k: 'three', st, label: 'Add a third ramp', onInput: () => { if (st.three && !st.th3) st.th3 = 5; this.rebuild(); } });
    if (st.three) C(this, c, 'th3');
    C(this, c, 'demand');
    if (st.mode === 'mix') C(this, c, 'AtAc');
    this.stat = statusBox(root);
    this.ro = CT.ros(root, [{ k: 'rec', l: 'Pressure recovery' }, { k: 'mil', l: 'MIL-E-5008B line' }, { k: 'cap', l: 'Capture ratio' }, { k: 'kept', l: 'Ram pressure kept', u: 'atm' }]);
    this.tbl = H('div'); root.appendChild(this.tbl);
    this.ch = chartBox(root, 'Recovery against flight Mach', 'Pitot (one normal shock), the military yardstick, and your ramp settings swept across Mach.');
    if (st.mode === 'mix') this.map = chartBox(root, 'Starting map', 'Below the running line the inlet cannot run. Between the lines it runs only if it is already started. Above the Kantrowitz line it swallows its shock by itself.');
    else this.map = null;
    goals(this, root, [
      { k: 'b95', t: 'Beat 0.95 at Mach 2', test: s => Math.abs(s.M - 2) < .01 && s.mode === 'ext' && s.res.rec > .95 && s.res.regime === 'critical' },
      { k: 'lip16', t: 'Put both shocks on the lip at Mach 1.6', test: s => Math.abs(s.M - 1.6) < .02 && s.mode === 'ext' && !s.three && s.res.I.shocks.length === 2 && INLET.onLip(s, s.res.I) },
      { k: 'best25', t: 'Find the best pair of angles at Mach 2.5 (hint: equal shock strengths)', test: s => Math.abs(s.M - 2.5) < .02 && s.mode === 'ext' && !s.three && s.res.I.shocks.length === 2 && Math.abs(s.res.I.shocks[0].Mn - s.res.I.shocks[1].Mn) < .05 && s.res.rec > .865, msg: 'Found it: equal shock strengths, about 13.5° and 15.5°, keep 0.868 of the pressure. Two ramps can do no better at Mach 2.5.' }
    ]);
  },
  render(st) {
    const r = st.res, I = r.I;
    const words = { critical: 'Critical: the normal shock sits right at the cowl lip. Best recovery, no spillage.', supercritical: 'Supercritical: the engine sucks the normal shock deep into the duct, where the flow has re-accelerated, so it is stronger and wastes more.', subcritical: 'Subcritical: the engine wants less air, so the normal shock is pushed out ahead of the lip and air spills.' + (r.buzz ? ' The shock system is buzzing.' : ''), detached: 'Detached: a ramp is steeper than the flow can turn with an attached shock, so a curved bow shock stands ahead of it.', started: 'Started: the shocks are swallowed into the duct. High recovery, but fragile.', unstarted: 'Unstarted: a bow shock stands ahead of the inlet. Open the throat past the Kantrowitz line to swallow it again.' };
    this.stat.innerHTML = `<b>${r.regime[0].toUpperCase() + r.regime.slice(1)}.</b> ${words[r.regime].split(': ')[1] || words[r.regime]}` + (Math.abs(st.M - 2) < .02 && st.th1 > 0 && st.th2 > 0 && st.mode === 'ext' && !st.three ? '<br>' + predictVerdict('i2') : '');
    const ram = 1 / PH.p_pt(st.M);
    this.ro({ rec: r.rec.toFixed(3), mil: PH.milSpec(st.M).toFixed(3), cap: r.capture.toFixed(2), kept: (ram * r.rec).toFixed(1) + ' of ' + ram.toFixed(1) }, { rec: r.rec >= PH.milSpec(st.M) ? 'ok' : 'warn', cap: r.capture < .8 ? 'warn' : '' });
    this.tbl.innerHTML = `<table class="tbl"><thead><tr><th>Shock</th><th>β</th><th>pt ratio</th><th>Mach after</th></tr></thead><tbody>${I.shocks.map((s, i) => `<tr><td>Ramp ${i + 1} (${s.th.toFixed(1)}°)</td><td>${s.beta.toFixed(2)}°</td><td>${s.pt.toFixed(4)}</td><td>${s.Mout.toFixed(3)}</td></tr>`).join('')}<tr><td>${I.detached ? 'Bow shock' : 'Normal'}</td><td>90°</td><td>${PH.NS(r.Mt).pt21.toFixed(4)}</td><td>${PH.NS(r.Mt).M2.toFixed(3)}</td></tr></tbody></table>`;
    const w = cw(), c = chartSVG({ w, h: 230, x: [1.2, 3], y: [.4, 1], xt: [1.5, 2, 2.5, 3], yt: [.5, .6, .7, .8, .9, 1], fx: t => t.toFixed(1), fy: t => t.toFixed(1), xl: 'Flight Mach', yl: 'Recovery' });
    const ms = []; for (let m = 1.2; m <= 3.0001; m += .02) ms.push(m);
    let s = c.open + poly(ms.map(m => [c.X(m), c.Y(Math.max(.4, PH.NS(m).pt21))]), 'ref') + poly(ms.map(m => [c.X(m), c.Y(PH.milSpec(m))]), 'refd');
    s += poly(ms.map(m => [c.X(m), c.Y(Math.max(.4, PH.rampInlet(m, r.angs).rec))]), 'acc');
    s += `<text x="${c.X(2.9)}" y="${c.Y(PH.NS(2.9).pt21) - 8}" text-anchor="end">pitot</text><text x="${c.X(2.9)}" y="${c.Y(PH.milSpec(2.9)) + 20}" text-anchor="end">MIL-E-5008B</text>`;
    s += `<circle class="dot" cx="${c.X(st.M)}" cy="${c.Y(clamp(r.rec, .4, 1))}" r="6"/><text class="mono lab" x="${c.X(st.M) + (st.M > 2.6 ? -10 : 10)}" y="${c.Y(clamp(r.rec, .4, 1)) + 22}" text-anchor="${st.M > 2.6 ? 'end' : 'start'}">${r.rec.toFixed(3)}</text>`;
    this.ch.innerHTML = s + c.close;
    if (this.map) {
      const c2 = chartSVG({ w, h: 230, x: [1.2, 3], y: [.3, 1], xt: [1.5, 2, 2.5, 3], yt: [.4, .6, .8, 1], fx: t => t.toFixed(1), fy: t => t.toFixed(1), xl: 'Flight Mach', yl: 'Throat At/Ac' });
      const run = ms.map(m => [c2.X(m), c2.Y(Math.max(.3, PH.runningCR(m)))]), kan = ms.map(m => [c2.X(m), c2.Y(Math.min(1, PH.kantrowitz(m)))]);
      let t = c2.open + `<path d="M${run.map(p => p.join(',')).join('L')}L${c2.X(3)},${c2.Y(.3)}L${c2.X(1.2)},${c2.Y(.3)}Z" fill="var(--bad)" opacity=".12"/><path d="M${kan.map(p => p.join(',')).join('L')}L${c2.X(3)},${c2.Y(1)}L${c2.X(1.2)},${c2.Y(1)}Z" fill="var(--ok)" opacity=".12"/>` + poly(run, 'ref') + poly(kan, 'acc');
      t += `<text x="${c2.X(2.95)}" y="${c2.Y(PH.runningCR(2.95)) + 20}" text-anchor="end">can't run</text><text class="labacc" x="${c2.X(1.3)}" y="${c2.Y(.98) + 14}">self-starts</text><text x="${c2.X(2.95)}" y="${c2.Y((PH.runningCR(2.95) + PH.kantrowitz(2.95)) / 2) + 5}" text-anchor="end">runs if started</text>`;
      t += `<circle class="dot" cx="${c2.X(st.M)}" cy="${c2.Y(st.AtAc)}" r="6"/><text class="mono lab" x="${c2.X(st.M) + 10}" y="${c2.Y(st.AtAc) - 10}">${st.started ? 'started' : 'unstarted'}</text>`;
      this.map.innerHTML = t + c2.close;
    }
    checkGoals(this);
  },
  pose() { return 'i2'; },
  push(st) {
    if (!st.res) this.calc(st);
    const r = st.res;
    STAGE.set({ mode: 'i2', M: st.M, angs: r.angs, inlet: r.I, regime: r.regime, demand: st.demand, capture: r.capture, mixed: st.mode === 'mix' ? 1 : 0, AtAc: st.AtAc, started: st.started ? 1 : 0, buzz: r.buzz ? 1 : 0, unstartAt: st._unstart || 0 });
    if (r.unstartNow) { r.unstartNow = false; STAGE.bigState('UNSTART', 1600); STAGE.shake(); AUD.blip('thump'); haptic([30, 20, 30]); }
  }
});
/* shock geometry shared by the stage, the 2D view and the capture calculation */
const INLET = {
  lipDesign: (() => { const b1 = PH.OS(2, 10).beta * Math.PI / 180, b2 = (10 + PH.OS(PH.OS(2, 10).M2, 10).beta) * Math.PI / 180, h2 = [1.2, 1.2 * Math.tan(10 * Math.PI / 180)]; const x = (h2[1] - h2[0] * Math.tan(b2)) / (Math.tan(b1) - Math.tan(b2)); return [x, x * Math.tan(b1)]; })(),
  hinges(angs) { const H_ = [[0, 0]]; let d = 0; const segL = [1.2, .55, .4]; angs.forEach((a, i) => { d += a; if (i < angs.length - 1) { const p = H_[H_.length - 1]; H_.push([p[0] + segL[i] * Math.cos((d) * Math.PI / 180) / Math.cos(d * Math.PI / 180), p[1] + segL[i] * Math.tan(d * Math.PI / 180)]); } }); return H_; },
  rampPts(angs) { const h = this.hinges(angs); let d = angs.reduce((s, a) => s + a, 0); const last = h[h.length - 1]; const xe = this.lipDesign[0] + .25; return [[-0.8, 0]].concat(h, [[xe, last[1] + (xe - last[0]) * Math.tan(d * Math.PI / 180)]]); },
  shockLines(I, angs) { const h = this.hinges(angs); const out = []; let k = 0; I.shocks.forEach(s => { out.push({ p: h[s.idx] || h[h.length - 1], a: s.abs * Math.PI / 180, Mn: s.Mn }); }); return out; },
  capture(st, I) {
    const L = this.lipDesign, lines = this.shockLines(I, [st.th1, st.th2].concat(st.three ? [st.th3] : []));
    /* which shocks lie upstream of the lip? */
    let zone = 0; lines.forEach(l => { const dx = L[0] - l.p[0], dy = L[1] - l.p[1]; if (dx * Math.sin(l.a) - dy * Math.cos(l.a) > 0) zone++; });
    let p = L.slice(), dir = 0; const defl = [0]; let acc = 0; I.shocks.forEach(s => { acc += s.th; defl.push(acc); });
    for (let z = zone; z > 0; z--) {
      const l = lines[z - 1], d = defl[z] * Math.PI / 180;
      /* go upstream along -dir(d) until crossing line l */
      const ux = -Math.cos(d), uy = -Math.sin(d), lx = Math.cos(l.a), ly = Math.sin(l.a);
      const den = ux * ly - uy * lx; if (Math.abs(den) < 1e-9) break;
      const t = ((l.p[0] - p[0]) * ly - (l.p[1] - p[1]) * lx) / den; p = [p[0] + ux * t, p[1] + uy * t];
    }
    return clamp(p[1] / L[1], 0, 1.2);
  },
  onLip(st, I) { const L = this.lipDesign; return this.shockLines(I, [st.th1, st.th2]).every(l => { const dx = L[0] - l.p[0], dy = L[1] - l.p[1]; return Math.abs(dx * Math.sin(l.a) - dy * Math.cos(l.a)) < .06; }); }
};

/* ---------------- i3 shake the fan ---------------- */
mkTry('i3', {
  set: 'A',
  st: { d: .06, ang: 90, xp: false },
  ctl: { d: { label: 'Depth', min: 0, max: .15, step: .005, fmt: v => (v * 100).toFixed(1) + '%' }, ang: { label: 'Extent', min: 10, max: 180, step: 5, fmt: v => v + '°' } },
  dock: ['d', 'ang'],
  calc(st) { st.res = PH.distortion(st.d, st.ang); },
  build(root, st) {
    const c = H('div', { class: 'ctls' }); root.appendChild(c);
    ['d', 'ang'].forEach(k => C(this, c, k));
    const lk = H('div', { class: 'chips', style: 'margin:0 0 12px' }); lk.innerHTML = `<button class="chip" type="button" id="useLip">${ico('flip')}Use the separated lip from i1</button><button class="chip" type="button" id="cmp1">20° patch, 10% low</button><button class="chip" type="button" id="cmp2">120° patch, 10% low</button>`; root.appendChild(lk);
    $('#useLip', lk).addEventListener('click', () => { Object.assign(st, { d: .09, ang: 100 }); this.touched = 1; CT.syncAll(); this.update(); toast('A crosswind-separated lip starves about 100° of the fan face by roughly 9%.', 'flip'); });
    $('#cmp1', lk).addEventListener('click', () => { Object.assign(st, { d: .10, ang: 20 }); this.touched = 1; CT.syncAll(); this.update(); });
    $('#cmp2', lk).addEventListener('click', () => { Object.assign(st, { d: .10, ang: 120 }); this.touched = 1; CT.syncAll(); this.update(); });
    this.stat = statusBox(root);
    this.ro = CT.ros(root, [{ k: 'dc', l: 'DC60' }, { k: 'sm', l: 'Surge margin used', u: '%' }, { k: 'pr', l: 'Starved sector PR' }, { k: 'dprs', l: 'Surge PR lost', u: '%' }, { k: 'f1', l: 'Once-per-rev forcing' }]);
    this.ch = chartBox(root, 'Fan map: one speed line, two sectors', 'Parallel-compressor sketch (Pearson & McKenzie 1959), an illustrative model with a throttle match and a 25° blade-response lag. Both sectors exhaust to one pressure; the starved one climbs the steeper hill. Past 60° the patch also drags the average down, so at the same depth the fan sits lower on its map: the limit is a fixed DC60 of about 0.37, not a fixed depth.');
    xpToggle(this, root, 'Expert: blade lift round one revolution');
    this.ex = st.xp ? chartBox(root, 'Unsteady lift on one blade', 'Each blade dips into the low-pressure sector once per turn: engine order 1 forcing and its harmonics.') : null;
  },
  render(st) {
    const r = st.res;
    if (r.stall && !this._stalled) { STAGE.burst && STAGE.burst('surge'); STAGE.bigState('SURGE', 1300); }
    this._stalled = r.stall;
    this.stat.innerHTML = r.stall ? '<b>Surge.</b> The starved sector reached the top of its speed line and stalled; the stall spreads round the annulus and air bangs back out of the inlet.' : st.ang < 60 && st.d > .05 ? `<b>Narrow patch.</b> Each blade is through it before the flow can fully react: about ${(r.k * 100).toFixed(0)}% of its depth counts. ${(r.used * 100).toFixed(0)}% of the surge margin is gone.` + (st.ang <= 25 && Math.abs(st.d - .1) < .011 ? ' ' + predictVerdict('i3') : '') : `<b>Running.</b> The starved sector works harder than the clean one; ${(r.used * 100).toFixed(0)}% of the surge margin is gone.` + (st.ang >= 110 && Math.abs(st.d - .1) < .011 ? ' ' + predictVerdict('i3') : '');
    this.ro({ dc: r.DC60.toFixed(2), sm: r.stall ? '100+' : (r.used * 100).toFixed(0), pr: r.PRlow.toFixed(3), dprs: (r.dPRS * 100).toFixed(1), f1: (r.deff * 100).toFixed(1) + '% pt' }, { sm: r.used > .8 ? 'warn' : '' });
    const w = cw(), c = chartSVG({ w, h: 240, x: [.8, 1.12], y: [1.3, 1.75], xt: [.85, .9, .95, 1, 1.05, 1.1], yt: [1.4, 1.5, 1.6, 1.7], fx: t => t.toFixed(2), fy: t => t.toFixed(1), xl: 'Corrected flow (design = 1)', yl: 'Pressure ratio' });
    const sl = []; for (let W = .88; W <= 1.12; W += .005) sl.push([c.X(W), c.Y(PH.speedLine(W))]);
    let s = c.open + `<path class="ref" d="M${c.X(.82)},${c.Y(1.40)}L${c.X(.95)},${c.Y(1.88)}" stroke-dasharray="6 4"/><text x="${c.X(.835)}" y="${c.Y(1.5)}" >surge line</text>` + poly(sl, 'acc');
    const pt = (W, PR, lab, cls) => `<circle cx="${c.X(W)}" cy="${c.Y(Math.min(1.75, PR))}" r="6" class="${cls || 'dot'}"/><text class="mono lab" x="${c.X(W) + 10}" y="${c.Y(Math.min(1.75, PR)) + 5}">${lab}</text>`;
    s += pt(r.Wmean, r.PRmean, 'mean', '').replace('class=""', 'fill="var(--s-ink-3)"').replace(/(<text[^>]*?)y="([\d.]+)"/, (m, a, y) => a + 'y="' + (+y + 18) + '"') + pt(r.Whigh, r.PRhigh, 'clean') + pt(r.Wlow, r.PRlow, r.stall ? 'starved: STALL' : 'starved');
    this.ch.innerHTML = s + c.close;
    if (this.ex) {
      const c2 = chartSVG({ w, h: 170, x: [0, 360], y: [-1.2, 1.2], xt: [0, 90, 180, 270, 360], yt: [-1, 0, 1], xl: 'Blade position round the annulus, °', yl: 'Lift change' });
      const pts = []; const half = st.ang / 2; for (let a = 0; a <= 360; a += 2) { const d = Math.abs(((a - 180 + 540) % 360) - 180); const inS = d < half ? 1 : 0; const ramp = 1 / (1 + Math.exp((d - half) / 6)); pts.push([c2.X(a), c2.Y(clamp((ramp - st.ang / 360) * r.deff / .12, -1.2, 1.2))]); }
      this.ex.innerHTML = c2.open + poly(pts, 'acc') + c2.close;
    }
  },
  push(st) { if (!st.res) this.calc(st); STAGE.set({ mode: 'i3', dist: 1, dd: st.d, dang: st.ang, stall: st.res.stall ? 1 : 0, stream: 0, jet: 0, rings: 0, deploy: 0, liner: 0, chevron: 0, modeOn: 0, drag: 0, mic: 0, rs: 1, fat: 0, sep: 0, cw: 0 }); }
});

/* ---------------- i5 light the burner ---------------- */
mkTry('i5', {
  set: 'C',
  st: { Tt: 1000, noz: 'auto', mixer: false, bpr: 1, vec: 0 },
  ctl: {
    Tt: { label: 'Reheat', min: 1000, max: 2100, step: 10, fmt: v => v <= 1005 ? 'off · 1,000 K' : fmt(v) + ' K' },
    noz: { label: 'Nozzle', opts: [['auto', 'Auto'], ['stuck', 'Stuck at dry size']] },
    bpr: { label: 'Bypass ratio', min: .3, max: 6, step: .1, fmt: v => v.toFixed(1) },
    vec: { label: 'Vector angle', min: -20, max: 20, step: 1, fmt: v => (v > 0 ? '+' : '') + v + '°' }
  },
  dock: ['Tt', 'vec'],
  calc(st) {
    const lit = clamp((st.Tt - 1000) / 1000, 0, 1.1);
    const g = 1.33 - .03 * clamp(lit, 0, 1), pt = 300000 * (1 - .05 * Math.min(1, lit * 5)), dT = st.Tt - 1000;
    const fuelAB = 100 * 1300 * dT / (.90 * 43e6), m = 100 + fuelAB;
    const z = PH.sizeNozzle(m, st.Tt, pt, 101325, g), dry = PH.sizeNozzle(100, 1000, 300000, 101325, 1.33);
    const fuel = 1.59 + fuelAB;
    const back = Math.sqrt(st.Tt / 1000);
    const margin = st.noz === 'stuck' ? clamp(1 - (back - 1) / (Math.sqrt(1.25) - 1), 0, 1) : 1;
    const surge = st.noz === 'stuck' && margin <= 0;
    const F = surge ? dry.F * .4 : st.noz === 'stuck' ? dry.F * (1 + .25 * (back - 1)) : z.F;
    const mix = PH.mixGain(st.bpr, 800, 330);
    st.res = { z, dry, fuel, sfc: fuel / (F / 1000), sfcDry: 1.59 / (dry.F / 1000), F, Fx: F * Math.cos(st.vec * Math.PI / 180), Fy: F * Math.sin(st.vec * Math.PI / 180), margin, surge, mix, A8r: z.A8 / dry.A8, lit };
  },
  build(root, st) {
    const c = H('div', { class: 'ctls' }); root.appendChild(c);
    ['Tt', 'noz'].forEach(k => C(this, c, k));
    this.stat = statusBox(root);
    this.ro = CT.ros(root, [{ k: 'A8', l: 'Throat area needed', u: 'm²' }, { k: 'r', l: 'vs dry throat', u: '×' }, { k: 'Ve', l: 'Jet speed', u: 'm/s' }, { k: 'F', l: 'Thrust', u: 'kN' }, { k: 'fu', l: 'Fuel flow', u: 'kg/s' }, { k: 'sfc', l: 'Fuel per kN', u: 'g/s' }]);
    this.sm = H('div', { style: 'margin:0 0 14px' }); root.appendChild(this.sm);
    root.appendChild(H('p', { class: 'ctitle' }, 'Mixer'));
    const c2 = H('div', { class: 'ctls' }); root.appendChild(c2);
    CT.toggle(c2, { k: 'mixer', st, label: 'Lobed mixer fitted', onInput: () => this.update() });
    C(this, c2, 'bpr');
    this.mx = H('p', { class: 'pt', style: 'font-size:16px' }); root.appendChild(this.mx);
    root.appendChild(H('p', { class: 'ctitle' }, 'Vectoring'));
    const c3 = H('div', { class: 'ctls' }); root.appendChild(c3); C(this, c3, 'vec');
    this.vx = H('p', { class: 'pt', style: 'font-size:16px' }); root.appendChild(this.vx);
    root.appendChild(H('p', { class: 'cap' }, 'Engine: 100 kg/s at 1,000 K and 300 kPa into the nozzle, sea level, ideal expansion (the design challenge). Afterburner fuel from ṁ·cp·ΔTt/(0.90·43 MJ/kg), cp 1,300 (the mean for hot gas from 1,000 to 2,000 K); dry core fuel 1.59 kg/s. A real augmented turbofan also heats its cold bypass air, which is why the F100 needs 4.2× the fuel for +64%.'));
  },
  render(st) {
    const r = st.res, z = r.z;
    if (r.surge && !this._s) { STAGE.burst && STAGE.burst('surge'); STAGE.bigState('FAN SURGE', 1400); }
    this._s = r.surge;
    this.stat.innerHTML = r.surge ? `<b>The fan surges.</b> The hot gas needs a ${r.A8r.toFixed(2)}× bigger throat but the nozzle is stuck, so pressure backs up through the turbine to the fan. ${predictVerdict('i5')}` : st.noz === 'stuck' && r.lit > 0 ? `<b>Back-pressure rising.</b> Turbine exit pressure up ${((Math.sqrt(st.Tt / 1000) - 1) * 100).toFixed(0)}%: the fan's margin is draining.` : r.lit > 0 ? `<b>Reheat lit.</b> +${((r.F / r.dry.F - 1) * 100).toFixed(0)}% thrust for ${(r.fuel / 1.59).toFixed(1)}× the fuel. The petals open the throat ${r.A8r.toFixed(2)}× to swallow the hotter, thinner gas.` : '<b>Dry.</b> Slide reheat up: hotter gas leaves faster, but it is thinner, so the throat must grow.';
    this.ro({ A8: z.A8.toFixed(3), r: r.A8r.toFixed(2), Ve: fmt(z.Ve), F: (r.F / 1000).toFixed(1), fu: r.fuel.toFixed(2), sfc: (r.sfc * 1000).toFixed(0) }, { r: st.noz === 'stuck' && r.lit > 0 ? 'warn' : '', F: r.surge ? 'warn' : '' });
    this.sm.innerHTML = `<div style="display:flex;align-items:center;gap:10px;font:500 14px/18px var(--f-ui)"><span style="width:118px">Fan surge margin</span><span class="bar" style="max-width:none"><i style="width:${(r.margin * 100).toFixed(0)}%;background:${r.margin < .3 ? 'var(--bad)' : 'var(--ok)'}"></i></span><span style="width:44px;text-align:right;font-family:var(--f-mono)">${(r.margin * 100).toFixed(0)}%</span></div>`;
    this.mx.innerHTML = st.mixer ? `Stirring a ${st.bpr.toFixed(1)}:1 bypass stream (330 K) into the core (800 K): <b>+${((r.mix - 1) * 100).toFixed(1)}% gross thrust</b> from the same energy, ideally. Real mixers keep about half to three-quarters of it.` : 'Fit the mixer to stir the hot core into the cold bypass air.';
    this.vx.innerHTML = st.vec ? `Side force <b>${(Math.abs(r.Fy) / 1000).toFixed(1)} kN</b> (${(Math.abs(Math.sin(st.vec * Math.PI / 180)) * 100).toFixed(0)}% of thrust) for an axial loss of <b>${((1 - Math.cos(st.vec * Math.PI / 180)) * 100).toFixed(1)}%</b>.` : 'Tilt the petals to turn thrust into a steering force.';
  },
  pose() { return 'i5'; },
  push(st) {
    if (!st.res) this.calc(st);
    const r = st.res, N = PH.nozzle(r.z.NPR, st.noz === 'stuck' ? 1.103 : r.z.ar, 1.33);
    STAGE.set({ mode: 'i5', nozMode: 'i5', ar: st.noz === 'stuck' ? 1.103 : r.z.ar, npr: r.z.NPR, nz: N, Tt: st.Tt, Mj: r.z.Me, F: r.F, Fm: r.F, Fp: 0, petals: 1, reheat: r.lit, thr: st.noz === 'stuck' ? 1 : Math.sqrt(r.A8r), vec: st.vec, mixer: st.mixer ? 1 : 0, surge: r.surge ? 1 : 0 });
  }
});

/* ---------------- i9 the eighth-power dial ---------------- */
mkTry('i9', {
  set: 'A',
  st: { U: 600, mode: 'thrust', chev: false, ang: 40, dist: 300, trail: [] },
  ctl: {
    U: { label: 'Jet speed', min: 150, max: 700, step: 5, fmt: v => v + ' m/s' },
    mode: { label: 'Keep', opts: [['nozzle', 'Same nozzle'], ['thrust', 'Same thrust']] },
    ang: { label: 'Listener angle', min: 20, max: 150, step: 1, fmt: v => v + '° from jet' },
    dist: { label: 'Distance', min: 50, max: 3000, log: true, round: v => Math.round(v / 10) * 10, fmt: v => fmt(v) + ' m' }
  },
  dock: ['U'],
  calc(st) {
    const D = st.mode === 'thrust' ? PH.hookD(120000, st.U) : PH.hookD(120000, 600);
    let P = PH.lighthill(st.U, D); const chevdB = st.chev ? -1.4 : 0; P *= Math.pow(10, chevdB / 10);
    const A = Math.PI * D * D / 4, md = PH.RHO0 * A * st.U, Pj = .5 * md * st.U * st.U, F = md * st.U * (st.chev ? .9975 : 1);
    const Lw = PH.LwOf(P), dir = PH.directivity(st.U, st.ang), L = PH.LatR(Lw, st.dist) + dir;
    st.res = { D, P, eta: P / Pj, Lw, L, dir, f: .2 * st.U / D, F, chevdB };
    const last = st.trail[st.trail.length - 1];
    if (!last || Math.abs(last[0] - st.U) >= 25 || last[2] !== st.mode) { st.trail.push([st.U, P, st.mode]); if (st.trail.length > 24) st.trail.shift(); }
  },
  everyday(P) { return P >= 40000 ? 'the output of a car engine, as pure sound' : P >= 4000 ? 'a big rock-concert sound system, flat out' : P >= 400 ? 'a kettle\'s worth of power, as pure sound' : P >= 40 ? 'an old light bulb\'s worth of power' : 'about a phone charger'; },
  build(root, st) {
    const c = H('div', { class: 'ctls' }); root.appendChild(c);
    ['U', 'mode'].forEach(k => C(this, c, k));
    CT.toggle(c, { k: 'chev', st, label: 'Chevrons (saw-tooth edges)', onInput: () => this.update() });
    ['ang', 'dist'].forEach(k => C(this, c, k));
    this.stat = statusBox(root);
    this.ro = CT.ros(root, [{ k: 'P', l: 'Acoustic power' }, { k: 'eta', l: 'Efficiency', u: '%' }, { k: 'L', l: 'Level at listener', u: 'dB' }, { k: 'f', l: 'Peak pitch', u: 'Hz' }, { k: 'D', l: 'Nozzle dia.', u: 'm' }, { k: 'F', l: 'Thrust', u: 'kN' }]);
    this.ch = chartBox(root, 'Sound power against jet speed (log-log)', 'Guide lines: slope 8 (same nozzle) and slope 6 (same thrust). Dots are your trail. K = 4×10⁻⁵, ρ0 1.225, c0 340.');
  },
  render(st) {
    const r = st.res;
    this.stat.innerHTML = `<b>${r.P >= 1000 ? (r.P / 1000).toFixed(r.P >= 1e4 ? 0 : 1) + ' kW' : fmt(r.P) + ' W'} of sound:</b> ${this.everyday(r.P)}. Yet that is only ${(r.eta * 100).toFixed(r.eta < .001 ? 3 : 2)}% of the jet's power.` + (st.chev ? ` Chevrons: −2 dB of rumble below ${fmt(4 * r.f)} Hz, +1 dB of hiss above, ${r.chevdB} dB overall for 0.25% thrust.` : '') + (st.U <= 310 && st.mode === 'nozzle' ? ' ' + predictVerdict('i9') : '');
    this.ro({ P: r.P >= 1000 ? (r.P / 1000).toFixed(1) + ' kW' : fmt(r.P) + ' W', eta: (r.eta * 100).toFixed(3), L: r.L.toFixed(1), f: fmt(r.f), D: r.D.toFixed(2), F: (r.F / 1000).toFixed(0) });
    const w = cw(), c = chartSVG({ w, h: 250, x: [150, 700, 1], y: [1, 3e5, 1], xt: [150, 200, 300, 400, 600], yt: [10, 1e3, 1e5], fy: t => t >= 1000 ? fmt(t / 1000) + ' kW' : t + ' W', xl: 'Jet speed, m/s (log)', yl: '' });
    const P600 = PH.lighthill(600, PH.hookD(120000, 600)), us = [150, 700];
    let s = c.open + poly(us.map(u => [c.X(u), c.Y(clamp(P600 * Math.pow(u / 600, 8), 1, 3e5))]), 'refd') + poly(us.map(u => [c.X(u), c.Y(clamp(P600 * Math.pow(u / 600, 6), 1, 3e5))]), 'ref');
    s += `<text x="${c.X(200)}" y="${c.Y(P600 * Math.pow(200 / 600, 8)) - 8}">slope 8</text><text x="${c.X(170)}" y="${c.Y(P600 * Math.pow(170 / 600, 6)) - 8}">slope 6</text>`;
    st.trail.forEach(([u, p, m], i) => { s += `<circle cx="${c.X(u)}" cy="${c.Y(clamp(p, 1, 3e5))}" r="4" fill="${m === 'thrust' ? 'var(--accent)' : 'var(--sound-s)'}" opacity="${.3 + .7 * i / st.trail.length}"/>`; });
    s += `<circle class="dot" cx="${c.X(st.U)}" cy="${c.Y(clamp(r.P, 1, 3e5))}" r="7"/>`;
    this.ch.innerHTML = s + c.close;
  },
  push(st) {
    if (!st.res) this.calc(st);
    const r = st.res;
    STAGE.set({ mode: 'i9', U: st.U, fat: st.mode === 'thrust' ? clamp((r.D / PH.hookD(120000, 600) - 1) / 1.1, -.1, 1) : 0, jet: 1, rings: 1, ringMode: 'jet', ringLevel: clamp((r.Lw - 130) / 40, .08, 1), ringAng: st.ang, chevron: st.chev ? 1 : 0, stream: 0, deploy: 0, dist: 0, liner: 0, modeOn: 0, drag: 0, mic: 0, rs: 1 });
  }
});

/* ---------------- i10 cut it off, then soak it up ---------------- */
mkTry('i10', {
  set: 'A',
  st: { B: 18, V: 40, rpm: 3856, panel: 'modes', h: 25, por: 8, hd: 1.2, res: 1, xp: false },
  ctl: {
    B: { label: 'Blades', min: 12, max: 30, step: 1, fmt: v => v }, V: { label: 'Vanes', min: 8, max: 80, step: 1, fmt: v => v },
    rpm: { label: 'Fan speed', min: 1000, max: 5500, step: 10, fmt: v => fmt(v) + ' rpm' },
    panel: { label: 'Panel', opts: [['modes', 'A · Duct modes'], ['liner', 'B · Liner']] },
    h: { label: 'Cell depth', min: 10, max: 60, step: .5, fmt: v => v.toFixed(1) + ' mm' }, por: { label: 'Porosity', min: 3, max: 20, step: .5, fmt: v => v.toFixed(1) + '%' },
    hd: { label: 'Hole diameter', min: .5, max: 2.5, step: .05, fmt: v => v.toFixed(2) + ' mm' }, res: { label: 'Resistance', min: .3, max: 3, step: .05, fmt: v => v.toFixed(2) + ' ρc' }
  },
  dock: ['rpm', 'V'],
  calc(st) {
    const Mtip = st.rpm * 2 * Math.PI / 60 * 1.0 / 340, bpf = PH.BPF(st.B, st.rpm);
    const H_ = [1, 2, 3, 4].map(n => Object.assign(PH.tyler(n, st.B, st.V, Mtip), { f: n * bpf }));
    const Mrel = Math.hypot(Mtip, .5), buzz = Mrel > 1; /* relative tip Mach with an axial Mach of about 0.5 */
    const lin = { lumped: PH.linerLumped(st.por / 100, st.h / 1000, .001, st.hd / 1000), exact: PH.linerExact(st.por / 100, st.h / 1000, .001, st.hd / 1000) };
    const surv = H_.filter(h => h.cutOn); const loud = surv[0] || null;
    const alpha = f => { const a1 = PH.linerAlpha(f, st.por / 100, st.h / 1000, .001, st.hd / 1000, st.res); if (!st.xp) return a1; const a2 = PH.linerAlpha(f, st.por / 100, st.h * .55 / 1000, .001, st.hd / 1000, st.res); return 1 - (1 - a1) * (1 - .8 * a2); };
    st.r = { Mtip, Mrel, bpf, H: H_, buzz, lin, loud, alpha, absorbed: loud ? alpha(loud.f) : null, minV: PH.minVanesCutoff(st.B, Mtip) };
  },
  build(root, st) {
    const c0 = H('div', { class: 'ctls' }); root.appendChild(c0);
    CT.seg(c0, Object.assign({}, this.ctl.panel, { k: 'panel', st, onInput: () => { this.rebuild(); } }));
    const c = H('div', { class: 'ctls' }); root.appendChild(c);
    if (st.panel === 'modes') {
      ['B', 'V', 'rpm'].forEach(k => C(this, c, k));
      this.stat = statusBox(root);
      this.tbl = H('div'); root.appendChild(this.tbl);
      this.ch = chartBox(root, 'What leaves the inlet', 'Tones that are cut off are greyed: they decay inside the duct. Tip radius 1.0 m.');
      goals(this, root, [{ k: 'sil', t: 'Silence the first tone at 4,000 rpm with the fewest vanes', test: s => Math.abs(s.rpm - 4000) <= 50 && s.V === s.r.minV && !s.r.H[0].cutOn, msg: 'Yes: at 4,000 rpm the tip is supersonic, so the rule V > B·(1 + M_tip) needs 41 vanes.' }]);
    } else {
      ['h', 'por', 'hd', 'res'].forEach(k => C(this, c, k));
      xpToggle(this, c, 'Expert: two-layer liner');
      this.stat = statusBox(root);
      this.ro = CT.ros(root, [{ k: 'fl', l: 'Tuned (lumped)', u: 'Hz' }, { k: 'fe', l: 'Tuned (exact)', u: 'Hz' }, { k: 'ab', l: 'Tone absorbed', u: '%' }]);
      this.ch = chartBox(root, 'Absorption over the fan spectrum', 'Normal-incidence absorption α = 4θ/((1+θ)² + χ²), χ = kL\'/σ − cot(kh). Face sheet 1 mm thick; c = 343 m/s.');
      goals(this, root, [{ k: 'tune', t: 'Tune the liner to the loudest surviving tone', test: s => s.r.absorbed != null && s.r.absorbed >= .9 }]);
    }
  },
  render(st) {
    const r = st.r;
    if (st.panel === 'modes') {
      const first = r.H[0];
      this.stat.innerHTML = (first.cutOn ? `<b>The blade-passing tone escapes.</b> Its ${Math.abs(first.m)}-lobed pattern spins at ${Math.abs(first.spin).toFixed(2)}× shaft speed, so its lobes sweep the duct wall at Mach ${first.patternMach.toFixed(2)}: faster than sound, so it radiates. ` : `<b>The blade-passing tone is trapped.</b> Its ${Math.abs(first.m)}-lobed pattern spins ${first.spin < 0 ? 'backwards ' : ''}at only ${Math.abs(first.spin).toFixed(2)}× shaft speed (tip Mach ${first.patternMach.toFixed(2)}), so it fades inside the duct. `) + (r.buzz ? `<b>Buzz-saw:</b> the blade tips meet the air supersonically (relative Mach ${r.Mrel.toFixed(2)}), so shocks reach out of the inlet at every shaft order.` : `Tip speed Mach ${r.Mtip.toFixed(2)}, relative Mach ${r.Mrel.toFixed(2)}.`) + (st.B === 18 && (st.V === 16 || st.V === 40) ? ' ' + predictVerdict('i10') : '');
      this.tbl.innerHTML = `<table class="tbl stack"><thead><tr><th>Tone</th><th>Pitch</th><th>Mode m</th><th>Spin</th><th></th></tr></thead><tbody>${r.H.map(h => `<tr><td data-h="Tone">${h.n === 1 ? 'BPF' : h.n + '·BPF'}</td><td data-h="Pitch">${fmt(h.f)} Hz</td><td data-h="Mode m">${h.m}</td><td data-h="Spin">${isFinite(h.spin) ? Math.abs(h.spin).toFixed(2) + '× ' + (h.spin < 0 ? 'backwards' : 'with fan') : 'standing'}</td><td>${h.cutOn ? '<span class="pill snd">Cut-on</span>' : '<span class="pill mid">Cut-off</span>'}</td></tr>`).join('')}</tbody></table>`;
      this.drawSpec(this.ch, st, null);
      checkGoals(this);
    } else {
      this.stat.innerHTML = r.loud ? `<b>Loudest surviving tone: ${fmt(r.loud.f)} Hz</b> (${r.loud.n === 1 ? 'BPF' : r.loud.n + '·BPF'}). Deeper cells make a softer spring and a lower note; more holes raise it.` : '<b>No tones escape.</b> Every harmonic shown is cut off at this setting: the liner only has broadband noise to soak up.';
      this.ro({ fl: fmt(r.lin.lumped), fe: fmt(r.lin.exact), ab: r.absorbed == null ? '–' : (r.absorbed * 100).toFixed(0) }, { ab: r.absorbed >= .9 ? 'ok' : '' });
      this.drawSpec(this.ch, st, r.alpha);
      checkGoals(this);
    }
  },
  drawSpec(el, st, alpha) {
    const r = st.r, w = cw(), c = chartSVG({ w, h: 240, x: [200, 10000, 1], y: [40, 110], xt: [250, 500, 1000, 2000, 5000], fx: t => t >= 1000 ? t / 1000 + 'k' : t, yt: [60, 80, 100], xl: 'Frequency, Hz', yl: 'dB' });
    let s = c.open; const fs = []; for (let i = 0; i <= 120; i++) fs.push(200 * Math.pow(50, i / 120));
    s += `<path class="sndf" d="M${fs.map(f => c.X(f).toFixed(1) + ',' + c.Y(70 - 6 * Math.abs(Math.log10(f / 2000))).toFixed(1)).join('L')}L${c.X(10000)},${c.Y(40)}L${c.X(200)},${c.Y(40)}Z"/>`;
    if (r.buzz) { const sh = st.rpm / 60; for (let k = 1; k * sh < 10000; k++) if (k * sh >= 200 && k % st.B) s += `<line x1="${c.X(k * sh)}" x2="${c.X(k * sh)}" y1="${c.Y(40)}" y2="${c.Y(82 + 4 * Math.sin(k * 1.7))}" stroke="var(--accent)" stroke-width="1.5" opacity=".7"/>`; }
    r.H.forEach(h => { if (h.f > 10000 || h.f < 200) return; const L = 104 - 6 * (h.n - 1); s += `<line x1="${c.X(h.f)}" x2="${c.X(h.f)}" y1="${c.Y(40)}" y2="${c.Y(h.cutOn ? L : L - 25)}" stroke="${h.cutOn ? 'var(--sound-s)' : 'var(--s-ink-3)'}" stroke-width="3" opacity="${h.cutOn ? 1 : .45}"/><text x="${c.X(h.f)}" y="${c.Y(h.cutOn ? L : L - 25) - 8}" text-anchor="middle" style="fill:${h.cutOn ? 'var(--sound-s)' : 'var(--s-ink-3)'};font-weight:600">${h.n === 1 ? 'BPF' : h.n + '×'}</text>`; });
    if (alpha) {
      const Y2 = a => c.Y(40 + a * 70);
      s += poly(fs.map(f => [c.X(f), Y2(alpha(f))]), 'acc');
      s += `<text class="labacc" x="${c.X(9500)}" y="${Y2(alpha(9500)) - 8}" text-anchor="end">absorption α (0 to 1)</text>`;
    }
    el.innerHTML = s + c.close;
  },
  pose(st, part) { return part === 'try' && st.panel === 'liner' ? 'i10-liner' : 'i10'; },
  push(st, part) {
    if (!st.r) this.calc(st);
    const r = st.r, h = r.H.find(x => x.cutOn) || r.H[0];
    STAGE.set({ mode: 'i10', nB: st.B, nV: st.V, modeOn: part === 'try' && st.panel === 'liner' ? 0 : 1, mM: Math.abs(h.m), mSpin: h.spin, mCut: h.cutOn ? 1 : 0, fanRpm: st.rpm, liner: 1, linerExplode: part === 'try' && st.panel === 'liner' ? 1 : 0, rings: h.cutOn ? 1 : 0, ringMode: 'fan', ringLevel: .6, buzz: r.buzz ? 1 : 0, jet: 0, stream: 0, deploy: 0, dist: 0, chevron: 0, drag: 0, mic: 0, rs: 1, fat: 0, cut: 1 });
  }
});

/* ---------------- i12 fill the wake ---------------- */
mkTry('i12', {
  set: 'E',
  st: { f: .4, d: .15, Dv: 80, pen: 0, view: 'bli', xp: false },
  ctl: {
    f: { label: 'Boundary layer in intake', min: 0, max: 1, step: .01, fmt: v => (v * 100).toFixed(0) + '%' },
    d: { label: 'Speed deficit', min: .05, max: .25, step: .005, fmt: v => (v * 100).toFixed(1) + '%' },
    Dv: { label: 'Velocity rise Δ', min: 30, max: 150, step: .5, fmt: v => v.toFixed(1) + ' m/s' },
    pen: { label: 'Fan penalty', min: 0, max: 4, step: .1, fmt: v => v.toFixed(1) + '%' },
    view: { label: 'Layout', opts: [['pod', 'Podded'], ['bli', 'Tail fan (BLI)']] }
  },
  dock: ['f'],
  calc(st) { const b = PH.bli(230, st.Dv, st.f, st.d); b.net = 1 - b.ratio * (1 + st.pen / 100); b.breakEven = (1 / b.ratio - 1) * 100; st.res = b; },
  build(root, st) {
    const c = H('div', { class: 'ctls' }); root.appendChild(c);
    ['view', 'f', 'd', 'Dv'].forEach(k => C(this, c, k));
    xpToggle(this, c, 'Expert: distortion penalty on the fan');
    if (st.xp) C(this, c, 'pen');
    this.stat = statusBox(root);
    this.ro = CT.ros(root, [{ k: 'r', l: 'Power ratio' }, { k: 'psc', l: 'Power saving (PSC)', u: '%' }, { k: 'eta', l: 'Classical ηp', u: '%' }, { k: 'be', l: 'Break-even penalty', u: '%' }]);
    this.ch = chartBox(root, 'Behind the aircraft: velocity seen from the ground', 'Arrows show air left moving after the aircraft passes. Zero everywhere means no energy wasted in wake or jet.');
    goals(this, root, [{ k: 'still', t: 'Leave the air perfectly still behind the aircraft', test: s => s.f >= .98 && Math.abs(s.res.Vj - 230) < 1.5, msg: 'The ideal jet is no jet: the wake is filled exactly and the air behind is still.' }]);
  },
  render(st) {
    const r = st.res;
    this.stat.innerHTML = `<b>${r.ratio < 1 ? 'Less power for the same push' : 'No saving'}.</b> The fan takes in air at ${fmt(r.Vin, 1)} m/s instead of 230 and throws it out at ${fmt(r.Vj, 1)} m/s.` + (r.etaClassic > 1 ? ' <b style="color:var(--s-accent-text)">Classical efficiency above 100%: the definition, not the physics, has broken.</b>' : '') + (st.f > .3 ? ' ' + predictVerdict('i12') : '');
    this.ro({ r: r.ratio.toFixed(3), psc: (r.PSC * 100).toFixed(1), eta: (r.etaClassic * 100).toFixed(1), be: r.breakEven.toFixed(1) }, { eta: r.etaClassic > 1 ? 'warn' : '', psc: r.PSC > 0 ? 'ok' : '' });
    const w = cw(), h = 170, mid = 85;
    let s = `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Velocity profiles behind the aircraft"><line class="ax" x1="${w / 2}" x2="${w / 2}" y1="10" y2="${h - 10}"/><text x="12" y="22" class="lab">${st.view === 'bli' ? 'Tail fan (BLI)' : 'Podded engine'}</text>`;
    const sc = (w / 2 - 30) / 80;
    for (let i = 0; i < 13; i++) {
      const y = 22 + i * 11.5, yy = (y - mid) / 70;
      let u;
      const wake = 230 * st.d * 2 * Math.exp(-Math.pow(yy / .35, 2));
      if (st.view === 'pod') u = -wake + (Math.abs(yy + .65) < .12 ? r.Dv * .9 : 0);
      else u = -wake * (1 - st.f) + (Math.abs(yy) < .45 ? (r.Vj - 230) * Math.exp(-Math.pow(yy / .45, 2)) * 1.2 : 0);
      const x2 = w / 2 + clamp(u, -80, 80) * sc;
      s += `<line x1="${w / 2}" x2="${x2}" y1="${y}" y2="${y}" stroke="${u < -2 ? '#6b7a90' : u > 2 ? 'var(--accent)' : 'var(--s-ink-3)'}" stroke-width="2.5"/>` + (Math.abs(u) > 3 ? `<path d="M${x2},${y} l${u > 0 ? -7 : 7},-4 v8z" fill="${u < 0 ? '#6b7a90' : 'var(--accent)'}"/>` : '');
    }
    s += `<text x="${w / 2 - 8}" y="${h - 8}" text-anchor="end">dragged along (wake)</text><text x="${w / 2 + 8}" y="${h - 8}">thrown back (jet)</text>`;
    this.ch.innerHTML = s + '</svg>';
    checkGoals(this);
  },
  push(st) { if (!st.res) this.calc(st); STAGE.set({ mode: 'i12', bli: st.view === 'bli' ? 1 : 0, bf: st.f, bd: st.d, bDv: st.Dv, bVj: st.res.Vj }); }
});

/* ================================================================
   Lesson beats: every concept's Hook, Intuition and In-the-engine step
   sets the stage (state patch, camera pose, highlighted labels) and offers
   one live control; demo = the prediction played out on the model;
   doit = one "Check yourself" question answered on the model;
   snd = what the shared audio engine plays while the lab is on screen.
   ================================================================ */
const pct = v => (v * 100).toFixed(0) + '%';
const LESSON = {
  i8: {
    beats: {
      hook: { patch: { dist: 300, eng: 1 }, hl: ['Wavefront', 'Microphone'], ctl: 'dist', prompt: 'Move the microphone away. The rings spread over a bigger sphere, so each square metre gets less.', line: s => `At ${fmt(s.dist)} m the meter reads <b>${s.res.total.toFixed(1)} ${s.w}</b>. Twice as far: 6 dB quieter.` },
      intu: { patch: { dist: 300, eng: 1, fan: 80, air: 80, jet: 100 }, hl: ['Wavefront'], ctl: 'eng', prompt: 'Add identical engines. Each doubling of sound power adds only 3 dB.', line: s => `${s.eng} engine${s.eng > 1 ? 's' : ''}: <b>${s.res.total.toFixed(1)} ${s.w}</b> (${s.eng > 1 ? '+' + (10 * Math.log10(s.eng)).toFixed(1) + ' dB, not ×' + s.eng : 'the reference'}).` },
      eng: { patch: { eng: 1, fan: 95, jet: 100, air: 85, w: 'dBA' }, hl: ['Microphone'], ctl: 'fanF', prompt: 'The fan tone’s pitch. The meter is on dBA, which weights sound the way your ear hears it: most sensitive from 1 to 4 kHz.', line: s => `Tone at ${fmt(s.fanF)} Hz: total <b>${s.res.total.toFixed(1)} dBA</b>; the tone is ${pct(s.res.share.fan)} of what you hear.` }
    },
    demo: [
      { pre: s => Object.assign(s, { eng: 1, fan: 70, air: 70, jet: 100, dist: 300, w: 'dB' }), to: {}, dur: 0, hold: 1200, cap: 'One engine: about 100 dB at the microphone.' },
      { to: { eng: 2 }, dur: 600, hold: 2200, cap: s => `Two engines: ${s.res.total.toFixed(1)} dB. Twice the power is only +3 dB.` }
    ],
    doit: { t: 'With two engines running, make the total at the microphone read below 90 dB.', hint: 'Engines at 2, then use any control: distance, faders or the meter.', test: s => s.eng >= 2 && s.res.total < 90, msg: 'Every doubling of distance takes 6 dB off; the air soaks up the high pitches on top of that.' },
    snd: s => { const r = s.res, sp = r.spec, pk = k => 10 * Math.log10(sp[k].reduce((a, v) => a + Math.pow(10, v / 10), 0)); return { jet: { kind: 'jet', gain: dbGain((pk('jet') - 100) * .7, .7), f: 800, q: .6 }, fan: { kind: 'tone', gain: dbGain((pk('fan') - 100) * .7, .22), f: s.fanF }, air: { kind: 'hiss', gain: dbGain((pk('air') - 100) * .7, .35), f: 1500, q: 1.2 } }; }
  },
  i4: {
    beats: {
      hook: { patch: { ar: 1, npr: 1.3, alt: 'sl', g: 1.4 }, hl: ['Throat', 'Exit'], ctl: 'npr', prompt: 'Be the thumb on the hose: raise the pressure inside. The exit speed climbs, then sticks at Mach 1.', line: s => `Pressure in ÷ out ${s.npr.toFixed(2)}: exit Mach <b>${s.res.N.Me.toFixed(2)}</b>${s.res.N.Me > .995 ? ' · choked: more pressure no longer makes the exit faster' : ''}.` },
      intu: { patch: { ar: 1.2, npr: 7.8, alt: 'sl', g: 1.4 }, hl: ['Exit', 'Shock diamond'], ctl: 'ar', prompt: 'Now flare the exit. Past the throat a supersonic gas speeds up as the duct widens: the opposite of water in a hose.', line: s => `Exit ÷ throat ${s.ar.toFixed(2)}: exit Mach <b>${s.res.N.Me.toFixed(2)}</b>, ${{ sub: 'subsonic', conv: 'choked', shock: 'a shock inside', over: 'over-expanded', ideal: 'perfectly expanded', under: 'under-expanded' }[s.res.N.regime]}.` },
      eng: { patch: { ar: 1, npr: 1.6, alt: 'sl', g: 1.4 }, hl: ['Throat', 'Exit'], ctl: 'npr', prompt: 'An airliner’s bypass nozzle is plain and convergent: about NPR 1.6 at take-off, 2.4 at cruise. Slide between them.', line: s => s.npr >= 1.893 ? `NPR ${s.npr.toFixed(2)}: <b>choked</b>. At cruise the bypass nozzle runs choked and the extra pressure pushes on the exit plane.` : `NPR ${s.npr.toFixed(2)}: <b>not choked</b>, the exit is below Mach 1 (take-off).` }
    },
    demo: [
      { pre: s => Object.assign(s, { ar: 1.6875, alt: 'sl', g: 1.4 }), to: { npr: 7.8 }, log: true, dur: 700, hold: 1500, cap: 'Design point, NPR 7.8: perfectly expanded, maximum thrust.' },
      { to: { npr: 3 }, log: true, dur: 2200, hold: 2400, cap: s => `NPR 3: over-expanded. Pressure thrust ${sgn(s.res.Fp / 1000, 1)} kN; Cfg ${s.res.N.Cfg.toFixed(3)} against 0.994 for a plain convergent nozzle.` }
    ],
    doit: { t: 'Make the jet over-expanded: supersonic inside, exit pressure below the outside air.', hint: 'Exit ÷ throat above about 1.3, then lower the pressure ratio.', test: s => s.res.N.regime === 'over', msg: 'The exit pressure is below ambient, so the pressure thrust is negative and shocks pinch the jet inwards.' }
  },
  i1: {
    beats: {
      hook: { patch: { M0: 0, Mth: .72, cw: 0, ground: false }, hl: ['Capture streamtube', 'Stagnation point'], ctl: 'M0', prompt: 'Parked at power the engine sips from every direction. Roll forward and watch the captured tube shrink to a tidy cylinder.', line: s => isFinite(s.res.MFR) ? `Flight Mach ${s.M0.toFixed(2)}: the engine swallows a tube <b>${s.res.MFR.toFixed(2)}×</b> its mouth area.` : 'Parked: air arrives from all around, even from behind the lip.' },
      intu: { patch: { M0: .25, cw: 0, ground: false }, hl: ['Stagnation point', 'Highlight'], ctl: 'Mth', prompt: 'Throttle. More power sucks a wider tube, and the dividing point between in and round moves onto the outside of the lip.', line: s => `Mass-flow ratio <b>${s.res.MFR.toFixed(2)}</b>: stagnation point ${s.res.stag}.` },
      eng: { patch: { M0: .78, Mth: .62, cw: 0, ground: false }, hl: ['Highlight', 'Throat'], ctl: 'M0', prompt: 'At cruise the air arrives faster than the engine wants it. The captured tube is narrower than the mouth and the rest spills round.', line: s => isFinite(s.res.MFR) ? `MFR <b>${s.res.MFR.toFixed(2)}</b>: ${s.res.MFR < .95 ? 'spilling' : s.res.MFR > 1.05 ? 'sucking' : 'matched'}.` : 'Parked.' }
    },
    demo: [
      { pre: s => Object.assign(s, { Mth: .72, cw: 0, ground: false }), to: { M0: .3 }, dur: 500, hold: 900, cap: 'Rolling at Mach 0.3: a tidy captured tube.' },
      { to: { M0: 0 }, dur: 2000, hold: 2400, cap: 'Parked at power: the engine is a sink. Air arrives from every direction, even from behind the lip.' }
    ],
    doit: { t: 'Make the captured streamtube exactly the size of the highlight (MFR = 1).', hint: 'Flight speed and throttle both move it.', test: s => Math.abs(s.res.MFR - 1) < .03, msg: 'Matched: the stagnation point sits right on the lip’s leading edge.' }
  },
  i7: {
    beats: {
      hook: { patch: { fpr: 1.8, tech: 'classic', pos: 'fwd' }, hl: ['Nacelle'], ctl: 'fpr', prompt: 'Lower the fan pressure ratio. Same thrust, so the fan grows and throws the air slower.', line: s => `FPR ${s.fpr.toFixed(2)}: fan <b>${s.res.cur.D.toFixed(2)} m</b>, jet ${fmt(s.res.cur.Vj)} m/s, fuel ${s.res.cur.fuel.toFixed(4)} kg/s.` },
      intu: { patch: { tech: 'classic', pos: 'fwd' }, hl: ['Nacelle', 'Lip suction'], ctl: 'fpr', prompt: 'Two forces fight: a slower jet wastes less energy, a bigger pod drags and weighs more.', line: s => `Propulsive efficiency <b>${(s.res.cur.etaP * 100).toFixed(0)}%</b> · nacelle drag <b>${fmt(s.res.cur.Dnac)} N</b> · fuel ${s.res.cur.fuel.toFixed(4)} kg/s.` },
      eng: { patch: { fpr: 1.5, tech: 'classic' }, hl: ['Pylon', 'Gully'], ctl: 'pos', prompt: 'A big fan has to fit under the wing. Tuck it close and the gully between pod and wing adds drag.', line: s => `${{ fwd: 'Under wing, forward', tuck: 'Tucked close', over: 'Over wing' }[s.pos]}: nacelle drag <b>${fmt(s.res.cur.Dnac)} N</b>, best FPR ${s.res.min.FPR.toFixed(2)}.` }
    },
    demo: [
      { pre: s => Object.assign(s, { tech: 'classic', pos: 'fwd' }), to: { fpr: 1.9 }, dur: 400, hold: 600, cap: 'A small, fast fan.' },
      { to: { fpr: 1.59 }, dur: 1800, hold: 1200, cap: s => `Bigger fan: fuel falls to ${s.res.cur.fuel.toFixed(4)} kg/s…` },
      { to: { fpr: 1.22 }, dur: 1800, hold: 2200, cap: s => `…then rises again to ${s.res.cur.fuel.toFixed(4)} kg/s: drag and weight win.` }
    ],
    doit: { t: 'Find the bottom of the fuel bucket for the slim, light nacelle.', hint: 'Switch the nacelle to Slim & light, then slide the fan pressure ratio.', test: s => s.tech === 'slim' && Math.abs(s.fpr - s.res.min.FPR) < .03, msg: 'A lighter, lower-drag nacelle moves the best fan pressure ratio lower: a bigger fan pays.' }
  },
  i6: {
    beats: {
      hook: { patch: { deploy: 0, pwr: 1, kt: 120, rwy: 'dry' }, hl: ['Translating sleeve', 'Cascades'], ctl: 'deploy', prompt: 'Pull the reverse lever. The sleeve slides back and opens a ring of curved vanes.', line: s => s.deploy < .15 ? 'Stowed: the engine at idle still pushes forwards a little.' : `Sleeve ${pct(s.deploy)} open: reverse force <b>${fmt(s.res.two.tot / 1000)} kN</b> from both engines.` },
      intu: { patch: { deploy: 1, kt: 120, rwy: 'dry' }, hl: ['Cascades', 'Core jet (still forward)'], ctl: 'pwr', prompt: 'Add reverse power. Only the fan stream turns round; the hot core jet still leaves backwards and pushes you on.', line: s => `Fan stream back: <b>${fmt(s.res.two.fan / 1000)} kN</b> · core still forwards: <b>−${fmt(s.res.two.core / 1000)} kN</b>.` },
      eng: { patch: { deploy: 1, pwr: 1, rwy: 'dry' }, hl: ['Blocker doors'], ctl: 'kt', prompt: 'Slow down with full reverse. Below about 60 kt the turned air curls back into the inlet with grit and hot gas.', line: s => s.res.reingest ? `<b>${s.kt} kt: re-ingestion.</b> Crews cancel reverse by now.` : `${s.kt} kt: reverse force ${fmt(s.res.two.tot / 1000)} kN.` }
    },
    demo: [
      { pre: s => Object.assign(s, { pwr: 1, kt: 120, rwy: 'dry' }), to: { deploy: 0 }, dur: 0, hold: 700, cap: 'Touchdown, sleeve closed.' },
      { to: { deploy: 1 }, dur: 1800, hold: 2600, cap: s => `Deployed: the fan air is thrown forwards, but the hot core still pushes on with ${fmt(s.res.two.core / 1000)} kN.` }
    ],
    doit: { t: 'With full reverse, slow down until the re-ingestion warning appears.', hint: 'Reverse lever deployed, power above 70%, then lower the ground speed.', test: s => s.res.reingest, msg: 'Below about 60 kt the efflux curls forwards into the inlet, so reverse is cancelled before then.' }
  },
  i11: {
    beats: {
      hook: { patch: { phase: 'to', thr: 'full' }, hl: [], ctl: 't', prompt: 'Fly the take-off past the microphones. Each one hears the aircraft swell and fade.', line: s => `${pct(s.t)} of the way: the lateral, flyover and approach points are judged separately.` },
      intu: { patch: {}, hl: [], ctl: 'M', prompt: 'Heavier aircraft are allowed more noise. Change the maximum mass and watch the limits move.', line: s => `${fmt(s.M)} t: limits lateral ${s.res.lim.lat.toFixed(1)}, flyover ${s.res.lim.fly.toFixed(1)}, approach ${s.res.lim.app.toFixed(1)} EPNdB · cumulative margin <b>${sgn(s.res.cum, 1)}</b>.` },
      eng: { patch: { dur: 20 }, hl: [], ctl: 'tone', prompt: 'A fan whine sticks out of the noise. The rules add a tone penalty of up to 6.7 dB.', line: s => `Tone penalty ${s.tone.toFixed(1)} dB: EPNL <b>${s.ep.EPNL.toFixed(1)}</b> EPNdB for a pass peaking at 92 PNdB.` }
    },
    demo: [
      { pre: s => Object.assign(s, { tone: 0, dur: 10 }), to: {}, dur: 0, hold: 1300, cap: s => `Smooth roar, 10 s within 10 dB of the peak: EPNL ${s.ep.EPNL.toFixed(1)}.` },
      { to: { tone: 3, dur: 20 }, dur: 1800, hold: 2400, cap: s => `Fan whine (+3 dB tone penalty), twice as long: EPNL ${s.ep.EPNL.toFixed(1)}, same peak.` }
    ],
    doit: { t: 'Raise the flyover level until this aircraft fails Chapter 14 but still passes Chapter 4.', hint: 'Use the + button next to Flyover (2020s twin preset).', test: s => s.res.c4 && !s.res.c14, msg: 'Chapter 14 asks for at least 1 dB margin at every point; Chapter 4 only for a 10 dB total.' }
  },
  i2: {
    beats: {
      hook: { patch: { mode: 'ext', three: false, th1: 0, th2: 0, demand: .55 }, hl: ['Normal shock', 'Cowl lip'], ctl: 'th1', prompt: 'At Mach 2 a flat inlet gets one strong normal shock. Tilt the first ramp and a weak slanted shock takes part of the job.', line: s => `Pressure kept: <b>${pct(s.res.rec)}</b>${s.th1 < .5 ? ' (one normal shock)' : ''}.` },
      intu: { patch: { mode: 'ext', three: false, th1: 7, th2: 0, demand: .55 }, hl: ['Oblique shock', 'Ramp 1'], ctl: 'th2', prompt: 'Add the second ramp. Several weak shocks lose far less than one strong one.', line: s => `${s.res.angs.filter(a => a > .5).length} oblique shock${s.res.angs.filter(a => a > .5).length === 1 ? '' : 's'} + normal shock: <b>${pct(s.res.rec)}</b> of the pressure kept.` },
      eng: { patch: { mode: 'ext', three: false, th1: 7, th2: 7 }, hl: ['Normal shock', 'Cowl lip'], ctl: 'demand', prompt: 'The engine’s demand sets where the normal shock sits. Too little and the inlet spills and buzzes.', line: s => `${s.res.regime}: pressure kept ${pct(s.res.rec)}, capture ${pct(s.res.capture)}${s.res.buzz ? ' · <b>buzz</b>' : ''}.` }
    },
    demo: [
      { pre: s => Object.assign(s, { M: 2, mode: 'ext', three: false, demand: .55 }), to: { th1: 0, th2: 0 }, dur: 500, hold: 1500, cap: s => `One normal shock at Mach 2: ${pct(s.res.rec)} of the pressure kept.` },
      { to: { th1: 7, th2: 7 }, dur: 1800, hold: 2400, cap: s => `Two oblique shocks, then a weak normal one: ${pct(s.res.rec)} kept.` }
    ],
    doit: { t: 'Make the inlet buzz.', hint: 'Lower the engine demand until the inlet spills.', test: s => s.res.buzz, msg: 'Spilling too much lets the shock system oscillate violently at the lip: buzz.' }
  },
  i3: {
    beats: {
      hook: { patch: { d: 0, ang: 90 }, hl: ['Low-pressure sector', 'Fan'], ctl: 'd', prompt: 'Starve one patch of the fan face. Each blade dips into the low-pressure air once per turn.', line: s => `Patch ${pct(s.d)} low over ${s.ang}°: <b>${pct(s.res.used)}</b> of the surge margin used${s.res.stall ? ' · <b>stall</b>' : ''}.` },
      intu: { patch: { d: .10, ang: 20 }, hl: ['Low-pressure sector'], ctl: 'ang', prompt: 'Widen the patch at the same depth. A blade crosses a narrow patch too fast to feel it fully.', line: s => `${s.ang}° wide: felt at <b>${pct(s.res.k)}</b> of its depth, surge margin used ${pct(s.res.used)}.` },
      eng: { patch: { d: .06, ang: 90 }, hl: ['Fan'], ctl: 'd', prompt: 'Crosswinds, high angles of attack and S-ducts all starve a sector. Engines are tested with screens that do it on purpose.', line: s => `DC60 <b>${s.res.DC60.toFixed(2)}</b>: surge margin used ${pct(s.res.used)}.` }
    },
    demo: [
      { pre: s => Object.assign(s, { d: .10 }), to: { ang: 20 }, dur: 600, hold: 1600, cap: s => `20° patch, 10% low: ${pct(s.res.used)} of the surge margin used.` },
      { to: { ang: 120 }, dur: 1800, hold: 2400, cap: s => `120° patch, same depth: ${pct(s.res.used)} used.` }
    ],
    doit: { t: 'Stall the fan with the narrowest patch you can.', hint: 'Make it deep: the narrower the patch, the deeper it must be.', test: s => s.res.stall && s.ang <= 30, msg: 'A narrow patch needs a much deeper deficit to stall the fan, because each blade crosses it before the flow can react.' }
  },
  i5: {
    beats: {
      hook: { patch: { Tt: 1000, noz: 'auto', vec: 0 }, hl: ['Flame holder', 'Throat'], ctl: 'Tt', prompt: 'Light the afterburner. Hotter gas is thinner, so the same flow needs a bigger throat: watch it open.', line: s => `Reheat ${fmt(s.Tt)} K: throat <b>${s.res.A8r.toFixed(2)}×</b> the dry size, thrust ${fmt(s.res.F / 1000, 1)} kN.` },
      intu: { patch: { Tt: 1800, noz: 'auto', vec: 0 }, hl: ['Petals', 'Throat'], ctl: 'Tt', prompt: 'The petals open as the gas gets hotter. The engine behind never notices: same pressure, same flow.', line: s => `Fuel per kN <b>${(s.res.sfc * 1000).toFixed(0)} g/s</b> against ${(s.res.sfcDry * 1000).toFixed(0)} dry.` },
      eng: { patch: { Tt: 1800, noz: 'auto' }, hl: ['Petals'], ctl: 'vec', prompt: 'Tilt the whole nozzle: thrust vectoring trades a little push for a lot of turning.', line: s => `${sgn(s.vec, 0)}°: forward ${fmt(s.res.Fx / 1000, 1)} kN, sideways <b>${fmt(Math.abs(s.res.Fy) / 1000, 1)} kN</b>.` }
    },
    demo: [
      { pre: s => Object.assign(s, { noz: 'stuck', vec: 0 }), to: { Tt: 1000 }, dur: 0, hold: 900, cap: 'Dry, nozzle stuck at its dry size.' },
      { to: { Tt: 1400 }, dur: 2200, hold: 2600, cap: s => s.res.surge ? 'Reheat lit: pressure backs up through the turbine to the fan. Surge.' : `Surge margin left ${pct(s.res.margin)}.` }
    ],
    doit: { t: 'Light full reheat without surging the fan.', hint: 'Reheat above 1,900 K. What must the nozzle do?', test: s => s.Tt >= 1900 && !s.res.surge, msg: 'The nozzle opens with the reheat, so the fan sees the same back-pressure as when dry.' }
  },
  i9: {
    beats: {
      hook: { patch: { mode: 'nozzle', U: 600, chev: false }, hl: ['Mixing layer'], ctl: 'U', prompt: 'Same nozzle, slower jet. The noise comes from the turbulent mixing layer, and it hates slow jets.', line: s => `${s.U} m/s: acoustic power <b>${s.res.P >= 1000 ? fmt(s.res.P / 1000, 1) + ' kW' : fmt(s.res.P, 1) + ' W'}</b>, ${this_every(s.res.P)}.` },
      intu: { patch: { mode: 'nozzle', U: 400 }, hl: ['Loudest direction'], ctl: 'ang', prompt: 'Walk round the jet. Fast eddies beam their sound backwards, about 40° off the jet axis.', line: s => `${s.ang}° from the jet: ${sgn(s.res.dir, 1)} dB against the average.` },
      eng: { patch: { mode: 'thrust', U: 600 }, hl: ['Core jet', 'Bypass jet'], ctl: 'U', prompt: 'Keep the thrust, slow the jet: the nozzle grows. Sixth power instead of eighth, still huge.', line: s => `${s.U} m/s at 120 kN: nozzle ${s.res.D.toFixed(2)} m, level at the listener <b>${s.res.L.toFixed(1)} dB</b>.` }
    },
    demo: [
      { pre: s => Object.assign(s, { mode: 'nozzle', chev: false }), to: { U: 600 }, dur: 0, hold: 900, cap: s => `600 m/s: ${fmt(s.res.P / 1000, 1)} kW of sound.` },
      { to: { U: 300 }, dur: 2200, hold: 2600, cap: s => `300 m/s, same nozzle: ${fmt(s.res.P, 0)} W. 2⁸ = 256 times less, −24 dB.` }
    ],
    doit: { t: 'At the same thrust, get the level at the listener 20 dB below a 600 m/s jet.', hint: 'Keep: Same thrust. Then slow the jet.', test: s => s.mode === 'thrust' && PH.hookDL(s.U) <= -20, msg: 'Under the sixth-power rule at fixed thrust, −20 dB needs the jet about 2.15 times slower.' },
    snd: s => ({ jet: { kind: 'jet', gain: dbGain(10 * Math.log10(s.res.P / PH.lighthill(600, PH.hookD(120000, 600))) * .6, .9), f: 4 * s.res.f, q: .8 } })
  },
  i10: {
    beats: {
      hook: { patch: { panel: 'modes', B: 18, V: 40, rpm: 3856 }, hl: ['Fan', 'Spinning mode'], ctl: 'rpm', prompt: 'Spin the fan. Each blade passing makes a pulse: the blade-passing tone, blades × revolutions per second.', line: s => `${fmt(s.rpm)} rpm × ${s.B} blades ÷ 60 = <b>${fmt(s.r.bpf)} Hz</b>.` },
      intu: { patch: { panel: 'modes', B: 18, rpm: 3856 }, hl: ['Vanes', 'Spinning mode'], ctl: 'V', prompt: 'Change the vane count. Blade wakes hitting vanes make a spinning pattern with B − V lobes: few lobes spin fast and escape.', line: s => { const h = s.r.H[0]; return `${s.B} blades, ${s.V} vanes: pattern with <b>${Math.abs(h.m)} lobes</b>, ${h.cutOn ? 'escapes the inlet' : 'cut off: it dies inside the duct'}.`; } },
      eng: { patch: { panel: 'liner' }, hl: ['Liner'], ctl: 'h', prompt: 'The inlet wall is a honeycomb under a perforated skin. Tune the cell depth to the tone that escapes.', line: s => `Cell depth ${s.h.toFixed(1)} mm: tuned near <b>${fmt(s.r.lin.exact)} Hz</b>${s.r.absorbed != null ? `, absorbs ${pct(s.r.absorbed)} of the loudest tone` : ''}.` }
    },
    demo: [
      { pre: s => Object.assign(s, { panel: 'modes', B: 18, rpm: 3856 }), to: { V: 40 }, dur: 0, hold: 1300, cap: s => `40 vanes: ${Math.abs(s.r.H[0].m)} lobes, ${s.r.H[0].cutOn ? 'escapes' : 'cut off inside the duct'}.` },
      { to: { V: 16 }, dur: 2000, hold: 2600, cap: s => `16 vanes: ${Math.abs(s.r.H[0].m)} lobes, spinning faster than sound at the wall: ${s.r.H[0].cutOn ? 'it escapes' : 'cut off'}.` }
    ],
    doit: { t: 'At 18 blades, find the smallest vane count that keeps the first tone inside the duct.', hint: 'Watch the tone in the chart turn grey.', test: s => s.B === 18 && s.V === s.r.minV && !s.r.H[0].cutOn, msg: 'The rule of thumb is about twice the blade count plus a bit: V ≥ B(1 + M_tip).' },
    snd: s => { const r = s.r, h = r.H; return s.panel === 'modes' ? { fan: { kind: 'tone', gain: h[0].cutOn ? .22 : .05, f: r.bpf, h2: h[1] && h[1].cutOn ? .25 : .05, h3: h[2] && h[2].cutOn ? .15 : .03 }, air: { kind: 'jet', gain: .12, f: 900, q: .5 } } : { fan: { kind: 'tone', gain: .22 * (1 - (r.absorbed || 0) * .9), f: r.loud ? r.loud.f : r.bpf } }; }
  },
  i12: {
    beats: {
      hook: { patch: { view: 'pod', f: 0 }, hl: ['Boundary layer', 'Wake'], ctl: 'd', prompt: 'A fuselage drags a layer of slow air behind it: the wake. Deepen the speed deficit.', line: s => `Wake ${pct(s.d)} slower than the flight speed.` },
      intu: { patch: { view: 'bli', f: 0 }, hl: ['Tail fan', 'Boundary layer'], ctl: 'f', prompt: 'Put a fan in the tail and let it swallow that slow air. It pushes on air that is already moving with you.', line: s => `${pct(s.f)} of the boundary layer ingested: power <b>${s.res.ratio.toFixed(3)}×</b> a podded fan, saving ${(s.res.PSC * 100).toFixed(1)}%.` },
      eng: { patch: { view: 'bli', f: .4 }, hl: ['Tail fan', 'Jet'], ctl: 'f', prompt: 'NASA’s STARC-ABL and MIT’s D8 use this. The price: the fan breathes distorted air.', line: s => `Power saving ${(s.res.PSC * 100).toFixed(1)}%; it breaks even at a ${s.res.breakEven.toFixed(1)}% fan efficiency penalty.` }
    },
    demo: [
      { pre: s => Object.assign(s, { view: 'bli' }), to: { f: 0 }, dur: 0, hold: 1100, cap: s => `Fan in clean air: power ratio ${s.res.ratio.toFixed(3)}.` },
      { to: { f: .9 }, dur: 2000, hold: 2400, cap: s => `Swallowing the slow boundary layer: ${s.res.ratio.toFixed(3)}× the power for the same push.` }
    ],
    doit: { t: 'Leave the air perfectly still behind the aircraft.', hint: 'Swallow all of the boundary layer and match the jet to the wake.', test: s => s.f >= .98 && Math.abs(s.res.Vj - 230) < 1.5, msg: 'No wake and no jet: no kinetic energy left behind, so no power wasted.' }
  }
};
function this_every(P) { return TRY.i9.everyday ? TRY.i9.everyday(P) : ''; }
Object.keys(LESSON).forEach(cid => {
  const T = TRY[cid], L = LESSON[cid]; if (!T) return;
  Object.assign(T, { beats: L.beats, demo: L.demo, doit: L.doit });
  if (L.snd) T.snd = st => L.snd(st);
  T.beatUpd = () => { const B = T.beats && T.beats[S.part]; if (B && B.line && T.beatEl && T.beatEl.isConnected) T.beatEl.innerHTML = safe('line ' + cid, () => B.line(T.st)) || ''; };
});
