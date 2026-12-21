/* ============================================================================
   Jet Engine Academy · Transients Lab · user interface
   Wires the simulation (engine.js, fadec.js, sim.js), the lesson library
   (scenarios.js) and the 3D test cell (view3d.js) into one live page.
   ============================================================================ */
(function () {
  'use strict';
  const JT = window.JT, Sim = JT.Sim, Fd = JT.Fadec, E = JT.Engine, LIB = JT.Scenarios;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const f0 = (x) => isFinite(x) ? Math.round(x).toLocaleString('en-US') : '–';
  const f1 = (x) => isFinite(x) ? x.toFixed(1) : '–';
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } }
  };
  const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FN_MIL = { airliner: 117.1, fighter: 80.7 };
  const COMP_NAME = { fan: 'fan', boost: 'booster', hpc: 'core compressor' };

  /* ------------------------------------------------------------------ state */
  const S = {
    sim: null, meta: null, engineId: 'airliner', script: '',
    playing: true, speed: 1, replayT: null, busy: false,
    userFadec: Fd.defaults('airliner'),
    actions: [], evSeen: 0, feed: [], pinned: null, results: null, doneHandled: false,
    tab: 'learn', mapComp: 'hpc', trail: [], schedTrail: [],
    coach: { mode: 'intro', t0: null, best: null },
    done: store.get('jt-done', {}),
    traces: store.get('jt-traces', ['spools', 'temps', 'thrust', 'fuel', 'margin']),
    lastFlash: -9, surgeKick: false, lastLeverLog: null
  };

  /* ------------------------------------------------------------------ theme */
  const root = document.documentElement;
  function setTheme(t) {
    root.dataset.theme = t; store.set('jt-theme', t);
    if (view) view.setTheme(t === 'light');
    drawAllStatic();
  }
  setTheme(root.dataset.theme === 'light' || root.dataset.theme === 'dark' ? root.dataset.theme : store.get('jt-theme', (window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches) ? 'light' : 'dark'));
  $('#themeBtn').onclick = () => setTheme(root.dataset.theme === 'light' ? 'dark' : 'light');

  /* ------------------------------------------------------------------ 3D view */
  var view = null;
  try { view = JT.View3D && JT.View3D.create($('#cell'), { engine: 'airliner' }); } catch (e) { view = null; console.warn(e); }
  if (view) view.setTheme(root.dataset.theme === 'light');
  else showFallback();
  function showFallback() {
    $('#cell').style.display = 'none'; $('#fallback').hidden = false;
    $('#fb2d').innerHTML = '<g fill="none" stroke="currentColor" stroke-width="2" opacity=".55"><path d="M40 60 Q60 40 140 40 L420 60 L520 80 L520 140 L420 160 L140 180 Q60 180 40 160 Z"/><line x1="40" y1="110" x2="540" y2="110" stroke-dasharray="4 6"/></g><g id="fbFan"><rect x="118" y="44" width="10" height="132" rx="3" fill="var(--lp)"/></g><ellipse id="fbFlame" cx="300" cy="110" rx="40" ry="18" fill="var(--accent)" opacity="0"/><text x="300" y="214" text-anchor="middle" font-size="13" fill="currentColor" opacity=".7">3D needs WebGL. The instruments, map and charts below still run the full simulation.</text>';
  }
  function frameView() { if (view) { view.resize(); view.frame(innerWidth > 860 ? -1.3 : 0); } }
  addEventListener('resize', () => { frameView(); drawAllStatic(); });
  frameView();

  /* ------------------------------------------------------------------ gauges */
  function arcPath(cx, cy, r, a0, a1) {
    const p = (a) => [cx + r * Math.cos(a), cy - r * Math.sin(a)];
    const [x0, y0] = p(a0), [x1, y1] = p(a1);
    const large = Math.abs(a0 - a1) > Math.PI ? 1 : 0;
    return 'M' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' A' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1);
  }
  const A0 = Math.PI * 1.25, A1 = -Math.PI * 0.25;
  function makeGauge(el, o) {
    const ang = (v) => A0 + (A1 - A0) * clamp((v - o.min) / (o.max - o.min), 0, 1);
    el.innerHTML = '<svg viewBox="0 0 120 108" role="img" aria-label="' + o.label + '">' +
      '<path class="trk" d="' + arcPath(60, 56, 44, A0, A1) + '" fill="none" stroke-width="7" stroke-linecap="round"/>' +
      '<path class="amb" d="" fill="none" stroke-width="7"/>' +
      '<path class="red" d="" fill="none" stroke-width="7"/>' +
      '<path class="arc" d="" fill="none" stroke-width="3" stroke-linecap="round" opacity=".85"/>' +
      '<circle class="bug" r="3.6" cx="0" cy="0"/>' +
      '<line class="ndl" x1="60" y1="56" x2="60" y2="18"/>' +
      '<circle cx="60" cy="56" r="4.5" fill="var(--accent)"/>' +
      '<text class="lbl" x="60" y="103" text-anchor="middle">' + o.label + '</text>' +
      '<text x="60" y="86" text-anchor="middle"><tspan class="val">0</tspan><tspan class="unit" dx="1">' + o.unit + '</tspan></text></svg>';
    const g = { el, o, ang, val: $('.val', el), ndl: $('.ndl', el), arc: $('.arc', el), bug: $('.bug', el), red: $('.red', el), amb: $('.amb', el), last: null };
    g.setLimits = (amb, red) => {
      g.amb.setAttribute('d', amb != null ? arcPath(60, 56, 44, ang(amb), ang(red)) : '');
      g.red.setAttribute('d', arcPath(60, 56, 44, ang(red), ang(o.max)));
      g.redV = red;
    };
    g.set = (v, bug) => {
      const a = ang(v);
      const key = Math.round(v * 10) + ':' + Math.round((bug || 0) * 2);
      if (key === g.last) return; g.last = key;
      g.ndl.setAttribute('x2', (60 + 40 * Math.cos(a)).toFixed(1)); g.ndl.setAttribute('y2', (56 - 40 * Math.sin(a)).toFixed(1));
      g.arc.setAttribute('d', v > o.min + (o.max - o.min) * 0.004 ? arcPath(60, 56, 36, A0, a) : '');
      g.val.textContent = o.dec ? v.toFixed(o.dec) : Math.round(v);
      if (bug != null && isFinite(bug)) { const b = ang(bug); g.bug.setAttribute('cx', (60 + 44 * Math.cos(b)).toFixed(1)); g.bug.setAttribute('cy', (56 - 44 * Math.sin(b)).toFixed(1)); g.bug.style.display = ''; }
      else g.bug.style.display = 'none';
      g.el.classList.toggle('over', v >= g.redV);
    };
    return g;
  }
  const G = {
    N1: makeGauge($('#gN1'), { label: 'N1 · fan', unit: '%', min: 0, max: 115, dec: 1 }),
    N2: makeGauge($('#gN2'), { label: 'N2 · core', unit: '%', min: 0, max: 115, dec: 1 }),
    EGT: makeGauge($('#gEGT'), { label: 'EGT', unit: '°C', min: 0, max: 1200 })
  };
  function setGaugeLimits() {
    const L = S.sim.eng.D.limits;
    G.N1.setLimits(null, L.N1); G.N2.setLimits(null, L.N2);
    const starting = S.sim.fadec.mode === 'start' || S.sim.fadec.mode === 'off' || S.sim.fadec.mode === 'motor';
    G.EGT.setLimits(starting ? L.EGTstart - 75 : L.EGT - 75, starting ? L.EGTstart : L.EGT);
    G.EGT.starting = starting;
  }

  /* ------------------------------------------------------------------ thrust lever */
  const lever = $('#lever'), knob = $('#leverKnob');
  let leverMax = 100, leverV = 0;
  function leverHorizontal() { return lever.clientWidth > lever.clientHeight; }
  function layoutLever() {
    const fighter = S.engineId === 'fighter';
    leverMax = fighter ? 150 : 100;
    lever.setAttribute('aria-valuemax', leverMax);
    const marks = fighter ? [[0, 'IDLE'], [100, 'MIL'], [150, 'MAX AB']] : [[0, 'IDLE'], [80, 'CLB'], [100, 'TO']];
    $('#leverMarks').innerHTML = marks.map(([v, n]) => '<span data-v="' + v + '">' + n + '</span>').join('');
    paintLever();
  }
  function paintLever() {
    const f = leverV / leverMax, hz = leverHorizontal();
    const w = lever.clientWidth, h = lever.clientHeight;
    if (hz) {
      knob.style.left = (28 + f * (w - 56)) + 'px'; knob.style.bottom = '';
      $('#leverFill').style.width = (f * 100) + '%'; $('#leverFill').style.height = '';
      $('#leverAB').style.width = S.engineId === 'fighter' ? (100 / 3) + '%' : '0'; $('#leverAB').style.height = '';
    } else {
      knob.style.left = ''; knob.style.bottom = (10 + f * (h - 20)) + 'px';
      $('#leverFill').style.height = (f * 100) + '%'; $('#leverFill').style.width = '';
      $('#leverAB').style.height = S.engineId === 'fighter' ? (100 / 3) + '%' : '0'; $('#leverAB').style.width = '';
    }
    $$('#leverMarks span').forEach(sp => {
      const v = Number(sp.dataset.v) / leverMax;
      if (hz) { sp.style.left = (v * 100) + '%'; sp.style.bottom = '0'; }
      else { sp.style.bottom = (v * 100) + '%'; sp.style.left = ''; }
    });
    const fighter = S.engineId === 'fighter';
    $('#leverVal').textContent = leverV < 1 ? 'IDLE' : fighter && leverV > 100.5 ? 'AB ' + Math.round((leverV - 100) * 2) + '%' : Math.round(leverV) + '';
    lever.setAttribute('aria-valuenow', Math.round(leverV));
    lever.setAttribute('aria-valuetext', $('#leverVal').textContent);
  }
  function setLever(v, log) {
    v = clamp(v, 0, leverMax);
    for (const d of (S.engineId === 'fighter' ? [0, 100, 150] : [0, 80, 100])) if (Math.abs(v - d) < 2.2) v = d;
    const prev = leverV; leverV = v; paintLever();
    if (!S.sim) return;
    ensureLive();
    Sim.command(S.sim, 'tla', { _: [v] });
    coachLever(prev, v);
    if (log) logAction('tla ' + Math.round(v));
  }
  let dragging = false;
  function leverFromEvent(e) {
    const r = lever.getBoundingClientRect();
    const f = leverHorizontal() ? (e.clientX - r.left - 28) / (r.width - 56) : 1 - (e.clientY - r.top - 10) / (r.height - 20);
    return clamp(f, 0, 1) * leverMax;
  }
  lever.addEventListener('pointerdown', (e) => { dragging = true; lever.setPointerCapture(e.pointerId); lever.classList.add('drag'); lever.classList.remove('pulse'); setLever(leverFromEvent(e)); e.preventDefault(); });
  lever.addEventListener('pointermove', (e) => { if (dragging) setLever(leverFromEvent(e)); });
  const endDrag = () => { if (!dragging) return; dragging = false; lever.classList.remove('drag'); logAction('tla ' + Math.round(leverV)); };
  lever.addEventListener('pointerup', endDrag); lever.addEventListener('pointercancel', endDrag);
  lever.addEventListener('keydown', (e) => {
    const k = e.key; let v = leverV;
    if (k === 'ArrowUp' || k === 'ArrowRight') v += 5; else if (k === 'ArrowDown' || k === 'ArrowLeft') v -= 5;
    else if (k === 'PageUp') v += 25; else if (k === 'PageDown') v -= 25; else if (k === 'Home') v = 0; else if (k === 'End') v = leverMax; else return;
    e.preventDefault(); lever.classList.remove('pulse'); setLever(v, true);
  });

  /* ------------------------------------------------------------------ actions log (becomes a script) */
  function simT() { return S.sim ? S.sim.eng.t : 0; }
  function logAction(line) {
    const t = Math.round(simT() * 10) / 10;
    const last = S.actions[S.actions.length - 1];
    if (last && /^tla /.test(line) && /^tla /.test(last.line) && Math.abs(last.t - t) < 0.3) S.actions.pop();
    S.actions.push({ t, line });
  }
  function run(cmdLine, log) {
    if (!S.sim) return;
    ensureLive();
    const sc = Sim.parseScenario('at 0 ' + cmdLine);
    if (sc.errors.length || !sc.events.length) { toast(sc.errors[0] ? sc.errors[0].msg : 'Could not read ' + cmdLine); return; }
    const ev = sc.events[0];
    try { Sim.command(S.sim, ev.cmd, ev.args); if (log !== false) logAction(cmdLine); }
    catch (err) { toast(err.message); }
  }

  /* ------------------------------------------------------------------ loading runs */
  function freeScript(engine, init, flight) {
    return 'title Free run\nengine ' + engine + '\ninit ' + (init || 'idle') + (flight ? '\nflight ' + flight : '') + '\n';
  }
  function load(text, meta, opts) {
    opts = opts || {};
    const parsed = Sim.parseScenario(text);
    if (parsed.errors.length && !opts.force) { showScriptErrors(parsed.errors); selectTab('script'); return; }
    const engine = parsed.engine === 'fighter' ? 'fighter' : 'airliner';
    if (engine !== S.engineId) {
      S.engineId = engine; S.userFadec = Fd.defaults(engine);
      if (view) { view.setEngine(engine); frameView(); }
      $$('.seg button').forEach(b => b.setAttribute('aria-checked', b.dataset.engine === engine));
      layoutLever();
    }
    S.meta = meta || { free: true };
    S.script = text;
    if (!opts.keepEditor) $('#scSrc').value = text;
    S.busy = true; $('#busy').hidden = false;
    setTimeout(() => {
      let sim;
      try { sim = Sim.create({ scenario: parsed, fadec: S.userFadec }); }
      catch (err) { S.busy = false; $('#busy').hidden = true; toast('Could not start this run: ' + err.message); console.error(err); return; }
      if (S.meta.free || !parsed.expects.length && !/\bend\b/.test(text.replace(/#.*$/gm, ''))) { sim.sc.end = Infinity; }
      S.sim = sim; S.replayT = null; S.actions = []; S.evSeen = 0; S.feed = []; S.results = null; S.doneHandled = false;
      S.trail = []; S.schedTrail = []; S.lastFlash = -9; S.playing = !reduced; paintPlay();
      leverV = sim.pilot.tla; paintLever();
      $('#feed').innerHTML = ''; $('#replayBadge').hidden = true;
      S.busy = false; $('#busy').hidden = true;
      S.mapCache = null;
      renderNow(); renderLesson(); buildFadecPanel(); buildFaults(); buildEnvForm(); renderTraceChips(); updateUrlForLesson();
      setGaugeLimits();
      if (S.meta.free && sim.sc.init === 'idle' && S.coach.mode !== 'done') startCoach();
      else stopCoach();
      if (S.meta.lesson) $('#tagLoop').textContent = '';
    }, 30);
  }
  function restart() { if (S.script) load(S.script, S.meta, { keepEditor: true }); }

  /* ------------------------------------------------------------------ "Now" card, narration */
  function renderNow() {
    const m = S.meta, l = m.lesson;
    $('#nowEyebrow').textContent = l ? (l.kind === 'challenge' ? 'Challenge · ' : 'Lesson · ') + l.group : 'Free run · ' + (S.engineId === 'fighter' ? 'Afterburning fighter engine' : 'Airliner turbofan');
    $('#nowTitle').textContent = l ? l.title : (m.title || 'Fly a jet engine');
    $('#nowHook').textContent = l ? l.hook : (m.hook || 'This engine is idling on a test stand, fully simulated: two spinning spools, a fire, and a computer that guards both.');
  }
  function narrate(ev) {
    const comp = COMP_NAME[ev.comp] || 'compressor';
    switch (ev.type) {
      case 'stall': return { cls: 'bad', text: 'Stall in the ' + comp + ': the blades lost their grip on the air and the flow broke down. That bang is a surge.', flash: ['SURGE', 'the ' + comp + ' stalled'] };
      case 'unstall': return { cls: 'good', text: 'The ' + comp + ' has recovered: smooth flow again.' };
      case 'flameout': return { cls: 'bad', text: 'Flameout: ' + ({ fuel: 'no fuel reached the burner.', water: 'the rain drowned the flame (too much water for the fuel).', lean: 'too little fuel for the air, the flame blew out.', rich: 'far too much fuel for the air, the flame choked.', surge: 'the surge blew the flame backwards out of the burner.' }[ev.cause] || 'the flame went out.'), flash: ['FLAMEOUT', 'the fire went out'] };
      case 'lightoff': return null;
      case 'abLight': return { cls: 'good', text: 'Afterburner lit: fuel is burning in the jet pipe and the nozzle opens to make room.', flash: ['REHEAT', 'afterburner lit'] };
      case 'abBlowout': return { cls: 'bad', text: 'Afterburner blew out (' + ev.cause + '): ' + ({ lean: 'not enough fuel for the jet-pipe gas.', rich: 'too much fuel.', pressure: 'too little pressure in the jet pipe (too high, too slow).' }[ev.cause] || '') };
      case 'unstart': return { cls: 'bad', text: 'Inlet unstart: the shock wave was spat out of the intake. Pressure recovery collapses and the intake buzzes.', flash: ['UNSTART', 'the inlet shock was expelled'] };
      case 'restart': return { cls: 'good', text: 'Inlet restarted: the shock is swallowed again.' };
      case 'surge': case 'protect': case 'abort-hot': case 'abort-hung': case 'abort-wet': case 'shutdown': case 'custom':
        return { cls: 'bad', text: ev.text, flash: ev.type === 'protect' ? ['FUEL CUT', 'protection fired'] : /^abort/.test(ev.type) ? ['START ABORTED', ev.type.slice(6) + ' start'] : null };
      case 'flameout-fadec': return { cls: 'bad', text: ev.text };
      case 'idle': case 'relit': case 'lightoff-fadec': return { cls: 'good', text: ev.text };
      case 'fault': case 'sensor': return { cls: 'fault', text: ev.text };
      case 'error': return { cls: 'bad', text: ev.text };
      default: return ev.text ? { cls: '', text: ev.text } : null;
    }
  }
  function drainEvents() {
    const evs = S.sim.events;
    while (S.evSeen < evs.length) {
      const ev = evs[S.evSeen++];
      let e = ev;
      if (ev.src === 'fadec' && (ev.type === 'flameout' || ev.type === 'lightoff')) e = Object.assign({}, ev, { type: ev.type + '-fadec' });
      if (ev.type === 'stall') S.surgeKick = true;
      const n = narrate(e);
      if (!n) continue;
      pushFeed(ev.t, n.text, n.cls);
      if (n.flash && simT() - S.lastFlash > 1.5 && S.replayT == null) { flash(n.flash[0], n.flash[1], true); S.lastFlash = simT(); }
    }
  }
  function pushFeed(t, text, cls) {
    S.feed.push({ t, text, cls });
    const li = document.createElement('li'); li.className = cls || '';
    li.innerHTML = '<span class="t">' + t.toFixed(1) + 's</span><span>' + esc(text) + '</span>';
    const ol = $('#feed'); ol.prepend(li);
    while (ol.children.length > 4) ol.lastChild.remove();
  }
  let flashTimer = 0;
  function flash(big, small, bad) {
    const el = $('#flashMsg');
    el.innerHTML = esc(big) + (small ? '<small>' + esc(small) + '</small>' : '');
    el.classList.toggle('bad', !!bad); el.classList.add('on');
    clearTimeout(flashTimer); flashTimer = setTimeout(() => el.classList.remove('on'), 1500);
  }
  let toastTimer = 0;
  /* storage-off notice: shown once per page view when localStorage is blocked; progress then lasts for this page only */
  (function storageNote() {
    let ok = true;
    try { localStorage.setItem('jt-probe', '1'); localStorage.removeItem('jt-probe'); } catch (e) { ok = false; }
    const n = $('#storeNote'); if (ok || !n) return;
    n.hidden = false;
    n.querySelector('button').onclick = () => { n.hidden = true; const t = $('.tabs [aria-selected=true]'); if (t) t.focus(); };
  })();
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 2600); }

  /* ------------------------------------------------------------------ coach: the first 30 seconds */
  function startCoach() {
    S.coach.mode = 'intro'; S.coach.t0 = null;
    const c = $('#coach'); c.classList.add('on');
    c.innerHTML = '<b>Your move.</b> Slam the thrust lever to ' + (S.engineId === 'fighter' ? 'MIL' : 'TO') + ' and time the engine. A car answers at once. This takes seconds. Why?';
    lever.classList.add('pulse');
  }
  function stopCoach() { $('#coach').classList.remove('on'); lever.classList.remove('pulse'); }
  function coachLever(prev, v) {
    if (!S.meta || !S.meta.free) return;
    const full = S.engineId === 'fighter' ? 99 : 95;
    if (v >= full && (S.coach.mode === 'intro' || S.coach.mode === 'result') && S.sim.eng.out.N1pct < 45) {
      S.coach.mode = 'timing'; S.coach.t0 = simT(); S.coach.target = 0.95 * FN_MIL[S.engineId] * (v > 100.5 ? 1 : 1);
      S.coach.ab = v > 100.5;
      $('#coach').classList.add('on'); lever.classList.remove('pulse');
    }
  }
  function coachTick(o) {
    const c = S.coach;
    if (c.mode !== 'timing') return;
    const el = $('#coach');
    const dt = simT() - c.t0, fn = o.Fn / 1000;
    if (fn >= c.target) {
      c.mode = 'result'; c.best = c.best == null ? dt : Math.min(c.best, dt);
      const ok = dt <= 5;
      el.innerHTML = '<span class="big">' + dt.toFixed(1) + ' s</span>idle to 95% thrust. ' + (ok ? 'Inside the 5 second rule airliners are certified to.' : 'Slower than the 5 second certification rule.') +
        ' The fuel did not wait: the FADEC held it on the <b>acceleration schedule</b> so the compressor never crossed its surge line while the heavy spools caught up.' +
        '<div class="cta"><button class="btn sm" data-go="map">See it on the compressor map</button><button class="btn sm ghost" data-go="surge">Make it surge</button></div>';
      pushFeed(simT(), 'Idle to 95% thrust in ' + dt.toFixed(1) + ' s.', ok ? 'good' : 'bad');
      flash(dt.toFixed(1) + ' s', 'idle to 95% thrust', false);
    } else if (dt > 20) { c.mode = 'intro'; }
    else el.innerHTML = '<span class="big">' + dt.toFixed(1) + ' s</span>Thrust ' + fn.toFixed(0) + ' of ' + c.target.toFixed(0) + ' kN. Watch fuel flow jump first, then the core (N2), then the big fan (N1).';
  }
  $('#coach').addEventListener('click', (e) => {
    const b = e.target.closest('[data-go]'); if (!b) return;
    if (b.dataset.go === 'map') { selectTab('map'); setLever(0, true); toast('Lever back to idle. Now slam it again and watch the dot.'); }
    if (b.dataset.go === 'surge') { selectTab('fadec'); setLever(0, true); scaleSched('accel', 1.6); toast('Accel schedule raised 60%. Wait for idle, then slam the lever again.'); }
  });

  /* ------------------------------------------------------------------ live / replay state */
  function liveEnd() { return S.sim.recN ? S.sim.rec.t[S.sim.recN - 1] : 0; }
  /* reduced motion: a run waits paused until the learner acts (lever, command) or presses Play */
  function ensureLive() { if (S.replayT != null) takeOver(); if (reduced && !S.playing) { S.playing = true; paintPlay(); } }
  function takeOver() {
    const t = S.replayT; if (t == null) return;
    Sim.seek(S.sim, t);
    S.replayT = null; $('#replayBadge').hidden = true;
    S.actions = S.actions.filter(a => a.t <= t);
    S.evSeen = S.sim.events.length; S.feed = S.feed.filter(f => f.t <= t);
    S.results = null; S.doneHandled = false; S.trail = []; S.schedTrail = [];
    leverV = S.sim.pilot.tla; paintLever();
    pushFeed(t, 'You took over at ' + t.toFixed(1) + ' s. Everything after this point is new.', '');
  }
  function backLive() { S.replayT = null; $('#replayBadge').hidden = true; }
  $('#takeOver').onclick = takeOver; $('#backLive').onclick = backLive;
  function stateAt() {
    const sim = S.sim;
    if (S.replayT == null) {
      const o = sim.eng.out, F = sim.fadec;
      return {
        t: o.t, N1: o.N1pct, N2: o.N2pct, EGT: o.EGT - 273.15, T4: o.T4, Fn: o.Fn / 1000, Wf: o.Wf * 3600, WfAB: (o.WfAB || 0) * 3600,
        SMhpc: o.smHpc, SMfan: o.smFan, SMboost: o.smBoost, lit: o.lit, abLit: o.abLit, A8: o.A8, mode: F.mode, loop: F.active, tla: sim.pilot.tla,
        vib: Math.max(o.vibLP, o.vibHP), reverse: o.reverse, N1dem: F.lv ? F.lv.N1dem : null, live: true
      };
    }
    const r = sim.rec, i = clamp(Math.round(S.replayT / Sim.REC), 0, sim.recN - 1);
    return {
      t: r.t[i], N1: r.N1[i], N2: r.N2[i], EGT: r.EGT[i], T4: r.T4[i] + 273.15, Fn: r.Fn[i], Wf: r.Wf[i], WfAB: r.WfAB[i],
      SMhpc: r.SMhpc[i], SMfan: r.SMfan[i], SMboost: r.SMboost[i], lit: r.lit[i] > 0.5, abLit: r.abLit[i] > 0.5, A8: r.A8[i],
      mode: Sim.MODE_NAMES[r.mode[i]], loop: Sim.LOOP_NAMES[r.loop[i]], tla: r.tla[i], vib: Math.max(r.vibLP[i], r.vibHP[i]), reverse: r.W25[i] < 0, N1dem: null, live: false
    };
  }

  /* ------------------------------------------------------------------ cockpit readouts */
  const LOOP_LABEL = { gov: 'N1 governor', idle: 'Idle governor', accel: 'Accel schedule', decel: 'Decel floor', N1lim: 'N1 limiter', N2lim: 'N2 limiter', EGTlim: 'EGT limiter', P3lim: 'P3 limiter', surgeRec: 'Surge recovery', custom: 'Your fuel law', '': '—' };
  const MODE_LABEL = { off: 'OFF', motor: 'MOTORING', start: 'STARTING', run: 'RUNNING', abort: 'ABORTED', protect: 'PROTECTION' };
  function smText(x) { return x == null || !isFinite(x) ? '–' : x > 1 ? '>100%' : x < 0 ? 'STALL' : Math.round(x * 100) + '%'; }
  function smColor(x) { return !isFinite(x) || x < 0.05 ? css('--bad') : x < 0.12 ? css('--warn') : css('--good'); }
  let lastCockpit = 0;
  function updateCockpit(v, now) {
    G.N1.set(v.N1, v.N1dem); G.N2.set(v.N2); G.EGT.set(v.EGT);
    if (now - lastCockpit < 66) return; lastCockpit = now;
    const starting = v.mode === 'start' || v.mode === 'off' || v.mode === 'motor';
    if (starting !== G.EGT.starting) setGaugeLimits();
    $('#rFn').textContent = f1(Math.max(0, v.Fn));
    $('#rWf').textContent = f0(v.Wf + v.WfAB);
    const sm = v.SMhpc; $('#rSM').textContent = smText(sm);
    const bar = $('#rSMbar'); bar.style.width = clamp((sm || 0) / 0.35, 0.02, 1) * 100 + '%'; bar.style.background = smColor(sm);
    const env = S.sim.eng.env;
    $('#rEnv').textContent = (env.alt > 50 ? f0(env.alt) + ' m' : 'Sea level') + ' · ' + (env.mach > 0.02 ? 'Mach ' + env.mach.toFixed(2) : 'static') + ' · ' + (Math.abs(env.dISA) > 0.5 ? 'ISA' + (env.dISA > 0 ? '+' : '') + Math.round(env.dISA) : 'ISA') + (env.water > 0.001 ? ' · rain ' + (env.water * 100).toFixed(0) + '%' : '');
    const tm = $('#tagMode'); tm.textContent = MODE_LABEL[v.mode] || v.mode; tm.classList.toggle('alert', v.mode === 'abort' || v.mode === 'protect' || (!v.lit && v.mode === 'run'));
    if (!v.lit && v.mode === 'run') tm.textContent = 'FLAMEOUT';
    $('#tagLoop').textContent = v.mode === 'run' ? LOOP_LABEL[v.loop || ''] : (v.mode === 'start' ? 'Start schedule' : '');
    $('#tagLoop').style.display = $('#tagLoop').textContent ? '' : 'none';
    // start / stop button
    const b = $('#btnStart'), running = S.sim.pilot.fuel && (v.mode === 'run' || v.mode === 'start' || v.mode === 'motor');
    const inFlight = S.sim.inFlight;
    const label = running ? 'Shut down' : inFlight ? 'Relight' : 'Start engine';
    if (b.textContent !== label) { b.textContent = label; b.classList.toggle('stop', running); }
    $('#clock').textContent = (S.replayT != null ? S.replayT : v.t).toFixed(1) + ' s';
    if (!dragging && Math.abs(v.tla - leverV) > 0.4) { leverV = v.tla; paintLever(); }
  }
  $('#btnStart').onclick = () => {
    if (!S.sim) return;
    const label = $('#btnStart').textContent;
    if (label === 'Shut down') run('stop'); else if (label === 'Relight') run('airstart'); else run('start');
  };
  $('#btnIgn').onclick = () => {
    const on = S.sim.pilot.ign !== 'on';
    run('ign ' + (on ? 'on' : 'auto'));
    $('#btnIgn').setAttribute('aria-pressed', on); $('#btnIgn').textContent = 'Ignition: ' + (on ? 'on' : 'auto');
  };

  /* ------------------------------------------------------------------ transport */
  function paintPlay() {
    $('#playIco').setAttribute('d', S.playing ? 'M7 5h4v14H7zM13 5h4v14h-4z' : 'M8 5v14l11-7z');
    $('#btnPlay').setAttribute('aria-label', S.playing ? 'Pause' : 'Play');
  }
  $('#btnPlay').onclick = () => {
    if (S.sim && S.sim.done && S.replayT == null) { keepRunning(); return; }
    S.playing = !S.playing; paintPlay();
  };
  $('#btnRestart').onclick = restart;
  $$('.speed button').forEach(b => b.onclick = () => { S.speed = Number(b.dataset.speed); $$('.speed button').forEach(x => x.classList.toggle('on', x === b)); });
  const scrub = $('#scrub');
  function scrubTotal() { const e = S.sim.sc.end; return isFinite(e) ? Math.max(e, liveEnd()) : Math.max(liveEnd(), 1); }
  function scrubTo(e) {
    const r = scrub.getBoundingClientRect();
    const t = clamp((e.clientX - r.left) / r.width, 0, 1) * scrubTotal();
    goTo(t);
  }
  function goTo(t) {
    const le = liveEnd();
    if (t >= le - 0.05) { backLive(); return; }
    S.replayT = Math.max(0, t); $('#replayBadge').hidden = false;
  }
  let scrubbing = false;
  scrub.addEventListener('pointerdown', (e) => { if (!S.sim) return; scrubbing = true; scrub.setPointerCapture(e.pointerId); scrubTo(e); });
  scrub.addEventListener('pointermove', (e) => { if (scrubbing) scrubTo(e); });
  scrub.addEventListener('pointerup', () => { scrubbing = false; });
  scrub.addEventListener('keydown', (e) => {
    if (!S.sim) return; const cur = S.replayT == null ? liveEnd() : S.replayT;
    if (e.key === 'ArrowLeft') { goTo(cur - 1); e.preventDefault(); } else if (e.key === 'ArrowRight') { goTo(cur + 1); e.preventDefault(); } else if (e.key === 'End') backLive();
  });
  function keepRunning() { S.sim.sc.end = Infinity; S.sim.done = false; S.playing = true; paintPlay(); toast('Still running: the clock keeps going.'); }

  /* ------------------------------------------------------------------ canvas helpers */
  function prep(cv) {
    const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    const w = Math.max(10, Math.round(r.width)), h = Math.max(10, Math.round(r.height));
    if (cv.width !== w * dpr || cv.height !== h * dpr) { cv.width = w * dpr; cv.height = h * dpr; }
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    return { g, w, h };
  }
  function nice(lo, hi, n) {
    const span = hi - lo || 1, step0 = span / (n || 4), mag = Math.pow(10, Math.floor(Math.log10(step0)));
    const step = [1, 2, 2.5, 5, 10].map(m => m * mag).find(s => s >= step0) || 10 * mag;
    const out = []; for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) out.push(+v.toFixed(6)); return out;
  }
  const FONT = '500 11px "JetBrains Mono", ui-monospace, monospace';

  function drawScrub() {
    const cv = $('#scrubCv'); const { g, w, h } = prep(cv);
    const sim = S.sim; if (!sim || !sim.recN) return;
    const T = scrubTotal(), n = sim.recN, N1 = sim.rec.N1, t = sim.rec.t;
    g.strokeStyle = css('--ink-3'); g.lineWidth = 1.2; g.beginPath();
    const stepI = Math.max(1, Math.floor(n / w));
    for (let i = 0; i < n; i += stepI) { const x = t[i] / T * w, y = h - 4 - (N1[i] / 115) * (h - 8); i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke();
    for (const e of sim.events) {
      const bad = /stall|flameout|surge|protect|abort|unstart|fault|sensor|blowout/i.test(e.type);
      if (e.type === 'unstall' || e.type === 'note') continue;
      g.fillStyle = bad ? css('--bad') : css('--good'); g.fillRect(e.t / T * w - 1, 0, 2, 5);
    }
    if (isFinite(sim.sc.end)) { g.fillStyle = css('--line'); g.fillRect(liveEnd() / T * w, 0, w, h); }
    const cur = S.replayT != null ? S.replayT : liveEnd();
    $('#scrubHead').style.left = (cur / T * 100) + '%';
    scrub.setAttribute('aria-valuemax', T.toFixed(0)); scrub.setAttribute('aria-valuenow', cur.toFixed(1));
  }

  /* ------------------------------------------------------------------ compressor map */
  function mapData() {
    const comp = S.mapComp === 'boost' && !S.sim.eng.D.boost ? 'hpc' : S.mapComp;
    const key = comp + JSON.stringify(S.sim.eng.health[comp] || {});
    if (!S.mapCache || S.mapCache.key !== key) {
      const info = E.mapInfo(S.sim.eng, comp);
      let xmax = 0, ymax = 1;
      for (const L of info.lines) for (const p of L.pts) { if (p.Wc > xmax) xmax = p.Wc; if (p.PR > ymax) ymax = p.PR; }
      S.mapCache = { key, comp, info, xmax: xmax * 1.04, ymax: Math.max(ymax, info.design.PR) * 1.08 };
    }
    return S.mapCache;
  }
  function drawMap() {
    const cv = $('#mapCv'); const { g, w, h } = prep(cv);
    if (!S.sim) return;
    const M = mapData(), info = M.info;
    const padL = 40, padB = 30, padT = 14, padR = 14;
    const xmin = -0.12 * M.xmax, xmax = M.xmax, ymin = M.comp === 'hpc' ? 0.6 : 0.85, ymax = M.ymax;
    const X = (v) => padL + (v - xmin) / (xmax - xmin) * (w - padL - padR);
    const Y = (v) => h - padB - (v - ymin) / (ymax - ymin) * (h - padB - padT);
    g.font = FONT; g.lineWidth = 1;
    g.strokeStyle = css('--line'); g.fillStyle = css('--ink-3');
    for (const x of nice(0, xmax, 5)) { g.beginPath(); g.moveTo(X(x), padT); g.lineTo(X(x), h - padB); g.stroke(); g.textAlign = 'center'; g.fillText(x, X(x), h - padB + 14); }
    for (const y of nice(ymin, ymax, 5)) { g.beginPath(); g.moveTo(padL, Y(y)); g.lineTo(w - padR, Y(y)); g.stroke(); g.textAlign = 'right'; g.fillText(y, padL - 6, Y(y) + 4); }
    g.textAlign = 'left'; g.fillText('corrected flow, kg/s', padL + 4, h - 4);
    g.save(); g.translate(11, padT + 4); g.rotate(Math.PI / 2); g.fillText('pressure ratio', 0, 0); g.restore();
    // speed lines
    g.lineWidth = 1.4; g.strokeStyle = css('--ink-3');
    for (const L of info.lines) {
      g.beginPath(); L.pts.forEach((p, i) => { const x = X(p.Wc), y = Y(p.PR); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke();
      let top = L.pts[0]; for (const q of L.pts) if (q.PR > top.PR) top = q;
      g.fillStyle = css('--ink-3'); g.textAlign = 'right'; g.fillText(Math.round(L.n * 100) + '%', X(top.Wc) - 6, Y(top.PR) - 5);
    }
    // surge line
    g.strokeStyle = css('--bad'); g.lineWidth = 2.5; g.beginPath(); info.surge.forEach((p, i) => { const x = X(p.Wc), y = Y(p.PR); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke();
    const s0 = info.surge[Math.floor(info.surge.length * 0.42)]; g.fillStyle = css('--bad'); g.font = '600 12px "Inter Tight", system-ui'; g.textAlign = 'right'; g.fillText('SURGE LINE', X(s0.Wc) - 14, Y(s0.PR) - 4);
    // design point
    g.strokeStyle = css('--ink-2'); g.lineWidth = 1.5; const dx = X(info.design.Wc), dy = Y(info.design.PR);
    g.beginPath(); g.moveTo(dx - 5, dy); g.lineTo(dx + 5, dy); g.moveTo(dx, dy - 5); g.lineTo(dx, dy + 5); g.stroke();
    // trail and point
    const tr = S.trail;
    if (tr.length > 1) {
      g.lineWidth = 2;
      for (let i = 1; i < tr.length; i++) {
        g.strokeStyle = css('--accent'); g.globalAlpha = 0.15 + 0.85 * i / tr.length;
        g.beginPath(); g.moveTo(X(tr[i - 1].Wc), Y(tr[i - 1].PR)); g.lineTo(X(tr[i].Wc), Y(tr[i].PR)); g.stroke();
      }
      g.globalAlpha = 1;
    }
    const p = tr[tr.length - 1];
    if (p) {
      const x = X(clamp(p.Wc, xmin, xmax)), y = Y(clamp(p.PR, ymin, ymax));
      g.fillStyle = css('--accent'); g.globalAlpha = 0.25; g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); g.globalAlpha = 1;
      g.beginPath(); g.arc(x, y, 5.5, 0, 7); g.fill();
      g.font = '600 12px "JetBrains Mono", monospace'; g.fillStyle = css('--ink'); g.textAlign = 'left';
      const lbl = 'margin ' + smText(p.SM), lw = g.measureText(lbl).width;
      if (x + 14 + lw > w - padR) { g.textAlign = 'right'; g.fillText(lbl, x - 14, y + 4); } else g.fillText(lbl, x + 14, y + 4);
    }
    if (S.replayT != null) { g.fillStyle = css('--ink-3'); g.textAlign = 'right'; g.font = FONT; g.fillText('map shows the live engine', w - padR, padT + 10); }
  }
  function sampleTrail() {
    const op = E.opPoint(S.sim.eng, mapData().comp);
    if (!op) return;
    const tr = S.trail; tr.push(op); if (tr.length > 150) tr.shift();
  }
  $$('#mapChips button').forEach(b => b.onclick = () => {
    S.mapComp = b.dataset.c; S.trail = []; S.mapCache = null;
    $$('#mapChips button').forEach(x => x.classList.toggle('on', x === b));
  });
  function renderMargins(v) {
    const D = S.sim.eng.D, items = [['Fan', v.SMfan]];
    if (D.boost) items.push(['Booster', v.SMboost]);
    items.push(['Core', v.SMhpc]);
    const el = $('#margins');
    if (el.children.length !== items.length) el.innerHTML = items.map(() => '<div class="margin"><div class="k"></div><div class="v"></div><span class="smbar"><i></i></span></div>').join('');
    items.forEach(([k, x], i) => {
      const c = el.children[i]; c.querySelector('.k').textContent = k + ' margin'; c.querySelector('.v').textContent = smText(x);
      c.classList.toggle('low', isFinite(x) && x < 0.05);
      const bar = c.querySelector('i'); bar.style.width = clamp((x || 0) / 0.35, 0.02, 1) * 100 + '%'; bar.style.background = smColor(x);
    });
  }

  /* ------------------------------------------------------------------ traces */
  const TRACE_GROUPS = {
    spools: { name: 'Spool speeds', unit: '%', ch: [['N1', '--lp', 'N1'], ['N2', '--hp', 'N2']], lo: 0, hi: 110 },
    temps: { name: 'Temperatures', unit: '°C', ch: [['EGT', '--accent', 'EGT'], ['T4', '--bad', 'T4']], lo: 0 },
    thrust: { name: 'Thrust', unit: 'kN', ch: [['Fn', '--ink', 'Fn']], lo: 0 },
    fuel: { name: 'Fuel flow', unit: 'kg/h', ch: [['Wf', '--warn', 'core'], ['WfAB', '--accent', 'afterburner']], lo: 0 },
    margin: { name: 'Stall margin', unit: '%', ch: [['SMfan', '--lp', 'fan', 100], ['SMboost', '--sched', 'booster', 100], ['SMhpc', '--hp', 'core', 100]], lo: -10, hi: 60 },
    ratio: { name: 'Fuel ratio Wf/P3', unit: '', ch: [['RU', '--sched', 'RU']], lo: 0 },
    pressure: { name: 'Compressor delivery P3', unit: 'kPa', ch: [['P3', '--decel', 'P3']], lo: 0 },
    vib: { name: 'Vibration', unit: 'units', ch: [['vibLP', '--lp', 'LP'], ['vibHP', '--hp', 'HP']], lo: 0 },
    sensors: { name: 'What the FADEC sees vs truth', unit: '%', ch: [['N1', '--lp', 'true N1'], ['N1s', '--accent', 'sensed N1']], lo: 0, hi: 110 },
    flow: { name: 'Core airflow', unit: 'kg/s', ch: [['W25', '--decel', 'W25']] },
    lever: { name: 'Thrust lever', unit: '', ch: [['tla', '--ink-2', 'TLA']], lo: 0 }
  };
  function renderTraceChips() {
    $('#chChips').innerHTML = Object.entries(TRACE_GROUPS).map(([k, gp]) => '<button data-k="' + k + '" class="' + (S.traces.includes(k) ? 'on' : '') + '">' + gp.name + '</button>').join('');
    $$('#chChips button').forEach(b => b.onclick = () => {
      const k = b.dataset.k; S.traces = S.traces.includes(k) ? S.traces.filter(x => x !== k) : Object.keys(TRACE_GROUPS).filter(x => x === k || S.traces.includes(x));
      store.set('jt-traces', S.traces); renderTraceChips();
    });
  }
  function drawTraces() {
    const cv = $('#trCv'); const { g, w, h } = prep(cv);
    const sim = S.sim; if (!sim) return;
    const groups = S.traces.map(k => [k, TRACE_GROUPS[k]]).filter(x => x[1]);
    if (!groups.length) { g.fillStyle = css('--ink-3'); g.font = FONT; g.fillText('Pick a channel above', 16, 24); return; }
    const n = sim.recN, T = Math.max(scrubTotal(), S.pinned ? S.pinned.T : 0, 5);
    const padL = 46, padR = 10, gap = 8, top = 6, bottom = 22;
    const hh = (h - top - bottom - gap * (groups.length - 1)) / groups.length;
    const X = (t) => padL + t / T * (w - padL - padR);
    g.font = FONT;
    groups.forEach(([k, gp], gi) => {
      const y0 = top + gi * (hh + gap), y1 = y0 + hh;
      // range
      let lo = gp.lo != null ? gp.lo : Infinity, hi = gp.hi != null ? gp.hi : -Infinity;
      const series = [];
      for (const [ch, col, lbl, scale] of gp.ch) {
        if (!sim.rec[ch]) continue;
        const a = sim.rec[ch], sc = scale || 1;
        if (ch === 'SMboost' && !sim.eng.D.boost) continue;
        if (ch === 'WfAB' && !sim.eng.D.ab) continue;
        if (gp.hi == null) for (let i = 0; i < n; i++) { const v = a[i] * sc; if (isFinite(v)) { if (v > hi) hi = v; if (v < lo) lo = v; } }
        series.push({ a, sc, col: css(col), lbl, ch, pin: S.pinned && S.pinned.rec[ch] });
      }
      if (!isFinite(hi) || hi <= lo) hi = lo + 1;
      if (gp.hi == null) hi = hi + (hi - lo) * 0.08;
      const Y = (v) => y1 - (clamp(v, lo, hi) - lo) / (hi - lo) * hh;
      g.fillStyle = css('--panel'); g.globalAlpha = 0.5; g.fillRect(padL, y0, w - padL - padR, hh); g.globalAlpha = 1;
      g.strokeStyle = css('--line'); g.lineWidth = 1;
      const ticks = nice(lo, hi, 2);
      g.fillStyle = css('--ink-3'); g.textAlign = 'right';
      for (const y of ticks) { g.beginPath(); g.moveTo(padL, Y(y)); g.lineTo(w - padR, Y(y)); g.stroke(); g.fillText(y >= 1000 ? (y / 1000) + 'k' : y, padL - 5, Y(y) + 4); }
      // pinned ghost
      const px = w - padL - padR;
      for (const s of series) {
        if (s.pin) {
          const a = s.pin, tt = S.pinned.rec.t, m = S.pinned.n, st = Math.max(1, Math.floor(m / px));
          g.strokeStyle = s.col; g.globalAlpha = 0.45; g.setLineDash([4, 4]); g.lineWidth = 1.3; g.beginPath();
          let first = true; for (let i = 0; i < m; i += st) { const v = a[i] * s.sc; if (!isFinite(v)) { first = true; continue; } const x = X(tt[i]), y = Y(v); first ? g.moveTo(x, y) : g.lineTo(x, y); first = false; }
          g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
        }
        const st = Math.max(1, Math.floor(n / px)), tt = sim.rec.t;
        g.strokeStyle = s.col; g.lineWidth = 1.8; g.beginPath();
        let first = true; for (let i = 0; i < n; i += st) { const v = s.a[i] * s.sc; if (!isFinite(v)) { first = true; continue; } const x = X(tt[i]), y = Y(v); first ? g.moveTo(x, y) : g.lineTo(x, y); first = false; }
        g.stroke();
      }
      // labels
      g.textAlign = 'left'; g.font = '600 11.5px "Inter Tight", system-ui'; g.fillStyle = css('--ink-2');
      { let tw = g.measureText(gp.name + (gp.unit ? ' · ' + gp.unit : '')).width + 16; g.font = FONT; for (const s2 of series) tw += g.measureText(s2.lbl).width + 28; g.font = '600 11.5px "Inter Tight", system-ui';
        g.fillStyle = css('--panel-2'); g.globalAlpha = 0.85; g.fillRect(padL + 2, y0 + 1, tw, 18); g.globalAlpha = 1; g.fillStyle = css('--ink-2'); }
      let lx = padL + 6; g.fillText(gp.name + (gp.unit ? ' · ' + gp.unit : ''), lx, y0 + 13); lx += g.measureText(gp.name + (gp.unit ? ' · ' + gp.unit : '')).width + 10;
      g.font = FONT;
      for (const s of series) { g.fillStyle = s.col; g.fillRect(lx, y0 + 6, 8, 8); g.fillStyle = css('--ink-3'); g.fillText(s.lbl, lx + 11, y0 + 14); lx += g.measureText(s.lbl).width + 28; }
    });
    // events
    for (const e of sim.events) {
      if (e.type === 'note' || e.type === 'unstall') continue;
      const bad = /stall|flameout|surge|protect|abort|unstart|blowout/i.test(e.type), fault = /fault|sensor/.test(e.type);
      g.strokeStyle = bad ? css('--bad') : fault ? css('--warn') : css('--good'); g.globalAlpha = 0.5; g.lineWidth = 1;
      g.beginPath(); g.moveTo(X(e.t), top); g.lineTo(X(e.t), h - bottom); g.stroke(); g.globalAlpha = 1;
    }
    // time axis + cursor
    g.fillStyle = css('--ink-3'); g.textAlign = 'center'; g.font = FONT;
    for (const t of nice(0, T, 6)) g.fillText(t + 's', X(t), h - 6);
    const cur = S.replayT != null ? S.replayT : liveEnd();
    g.strokeStyle = css('--accent'); g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(cur), top); g.lineTo(X(cur), h - bottom); g.stroke();
    S.trX = { padL, padR, T, w };
  }
  (function () {
    const cv = $('#trCv'); let down = false;
    const go = (e) => { if (!S.trX || !S.sim) return; const r = cv.getBoundingClientRect(); const t = (e.clientX - r.left - S.trX.padL) / (r.width - S.trX.padL - S.trX.padR) * S.trX.T; goTo(clamp(t, 0, S.trX.T)); };
    cv.addEventListener('pointerdown', (e) => { down = true; go(e); });
    cv.addEventListener('pointermove', (e) => { if (down) go(e); });
    addEventListener('pointerup', () => { down = false; });
  })();
  $('#btnPin').onclick = () => {
    const sim = S.sim; if (!sim) return;
    const rec = {}; for (const k in sim.rec) rec[k] = sim.rec[k].slice(0, sim.recN);
    S.pinned = { rec, n: sim.recN, T: liveEnd() };
    $('#btnUnpin').hidden = false; toast('Run pinned. Change something and run again to compare.');
  };
  $('#btnUnpin').onclick = () => { S.pinned = null; $('#btnUnpin').hidden = true; };
  $('#btnCsv').onclick = async () => {
    const sim = S.sim; if (!sim) return;
    const keys = Object.keys(sim.rec);
    const rows = [keys.join(',')];
    for (let i = 0; i < sim.recN; i++) rows.push(keys.map(k => +sim.rec[k][i].toFixed(4)).join(','));
    try { await navigator.clipboard.writeText(rows.join('\n')); toast(sim.recN + ' rows of data copied as CSV'); }
    catch (e) { toast('Copying is blocked here'); }
  };

  /* ------------------------------------------------------------------ FADEC panel */
  function livP() { return S.sim.fadec.p; }
  function getPath(o, path) { return path.split('.').reduce((a, k) => a == null ? a : a[k], o); }
  function setPath(o, path, v) { const ks = path.split('.'); let x = o; for (let i = 0; i < ks.length - 1; i++) x = x[ks[i]]; x[ks[ks.length - 1]] = v; }
  function setFadec(path, v, log) {
    setPath(livP(), path, v); setPath(S.userFadec, path, v);
    if (path === 'custom') Fd.compileCustom(S.sim.fadec);
    markModified();
    if (log !== false && typeof v !== 'object') logAction('set ' + path + ' ' + (typeof v === 'boolean' ? (v ? 'on' : 'off') : v));
  }
  function markModified() {
    const mod = JSON.stringify(S.userFadec) !== JSON.stringify(Fd.defaults(S.engineId));
    $('#fadecMod').hidden = !mod;
    const tab = $('.tabs [data-tab=fadec]'); tab.innerHTML = 'FADEC' + (mod ? '<span class="dot" title="modified"></span>' : '');
  }
  function scaleSched(name, f) {
    const live = livP()[name], user = S.userFadec[name];
    for (let i = 0; i < live.length; i++) { live[i][1] = +(live[i][1] * f).toFixed(4); user[i][1] = +(user[i][1] * f).toFixed(4); }
    markModified(); logAction('set ' + name + ' x' + f);
  }
  $$('[data-sched]').forEach(b => b.onclick = () => scaleSched(b.dataset.sched, Number(b.dataset.f)));
  $('#fadecReset').onclick = () => {
    S.userFadec = Fd.defaults(S.engineId);
    const fresh = Fd.defaults(S.engineId), F = S.sim.fadec;
    for (const k in fresh) F.p[k] = fresh[k];
    Fd.compileCustom(F); buildFadecPanel(); markModified(); toast('FADEC reset to factory settings');
  };
  const FORM = [
    ['idleN2', 'Ground idle N2', '%', 'higher idle = faster spool-up, more fuel burnt'],
    ['flightIdleN2', 'Flight idle N2', '%', 'used in the air: keeps relight and accel margin'],
    ['gov.kp', 'Governor gain kp', '', 'how hard it reacts to N1 error'],
    ['gov.ki', 'Governor gain ki', '', 'how fast it removes steady error'],
    ['limits.N1', 'N1 limit', '%', ''], ['limits.N2', 'N2 limit', '%', ''],
    ['limits.EGT', 'EGT limit', '°C', 'red line the limiter holds'], ['limits.P3', 'P3 limit', 'kPa', 'casing pressure limit'],
    ['start.ruMax', 'Start fuel cap', 'Wf/P3', 'caps fuel during the start'], ['start.egtLimit', 'Start EGT limiter', '°C', ''],
    ['start.fuelN2', 'Fuel on at N2', '%', 'when fuel and igniters come on'], ['start.cutoutN2', 'Starter cut-out', '%', ''],
    ['minWf', 'Minimum fuel', 'kg/h', 'floor that prevents lean blow-out'], ['surge.rate', 'Surge detector', '×P3/s', 'how fast P3 must fall to call a surge']
  ];
  const FORM_AB = [['ab.minN2', 'Reheat allowed above N2', '%', ''], ['ab.fuelMax', 'Max reheat fuel', 'kg/s', ''], ['ab.a8Gain', 'Nozzle opening gain', '', '1 = opens just enough, 0 = nozzle stays shut']];
  const TOGGLES = [
    ['surge.detect', 'Surge detection', 'watches P3 for a collapse'],
    ['surge.recover', 'Surge recovery', 'cuts fuel and opens bleeds when a surge is detected'],
    ['relight.auto', 'Auto-relight', 'fires the igniters when a flameout is detected'],
    ['overspeed.protect', 'Overspeed protection', 'cuts fuel above 112% N1 or 110% N2'],
    ['shaftShear.protect', 'Shaft-shear protection', 'cuts fuel in milliseconds if the fan disconnects'],
    ['start.auto', 'Auto-start aborts', 'aborts hot, hung and wet starts for you'],
    ['flatRate.on', 'Flat rating', 'hot days get a lower N1 so EGT is protected']
  ];
  function buildFadecPanel() {
    if (!S.sim) return;
    const p = livP(), fighter = !!p.ab;
    $('#fadecForm').innerHTML = FORM.concat(fighter ? FORM_AB : []).map(([path, lbl, u, why]) =>
      '<label>' + lbl + (u ? ' (' + u + ')' : '') + '<input type="number" step="any" data-path="' + path + '" value="' + getPath(p, path) + '">' + (why ? '<span class="why">' + why + '</span>' : '') + '</label>').join('');
    $$('#fadecForm input').forEach(inp => inp.onchange = () => { const v = Number(inp.value); if (isFinite(v)) { setFadec(inp.dataset.path, v); toast(inp.closest('label').firstChild.textContent + ' set to ' + v); } });
    $('#fadecToggles').innerHTML = TOGGLES.map(([path, lbl, why]) => '<div class="tog"><div>' + lbl + '<small>' + why + '</small></div><button class="sw" role="switch" aria-label="' + lbl + '" aria-checked="' + !!getPath(p, path) + '" data-path="' + path + '"></button></div>').join('');
    $$('#fadecToggles .sw').forEach(b => b.onclick = () => { const v = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', v); setFadec(b.dataset.path, v); });
    const sel = p.sensors.select;
    $('#selChips').innerHTML = ['model', 'A', 'B', 'avg', 'high', 'low'].map(m => '<button data-m="' + m + '" class="' + (m === sel ? 'on' : '') + '">' + ({ model: 'Model vote', avg: 'Average', high: 'Highest', low: 'Lowest' }[m] || 'Channel ' + m) + '</button>').join('');
    $$('#selChips button').forEach(b => b.onclick = () => { setFadec('sensors.select', b.dataset.m); $$('#selChips button').forEach(x => x.classList.toggle('on', x === b)); });
    $('#customSrc').value = p.custom || CUSTOM_EXAMPLE;
    $('#customMsg').textContent = p.custom ? 'Your law is flying the engine.' : '';
    buildLoops(); markModified();
  }
  const CUSTOM_EXAMPLE = '// You get s (sensed N1, N2, EGT, P3, N1dem, N2c, tla, RU, accel, decel, dt),\n// p (all FADEC settings), mem (keeps values between calls) and util (interp, clamp).\n// Return a fuel ratio Wf/P3 to take command, or null to hand back to the FADEC.\n// Example: a bare governor with NO accel schedule or limiters. Slam the lever and see.\nmem.ru = (mem.ru || s.RU) + 0.004 * (s.N1dem - s.N1) * 50 * s.dt;\nreturn util.clamp(mem.ru, 0.3, 4);';
  $('#customOn').onclick = () => {
    const src = $('#customSrc').value;
    setFadec('custom', src, false); const F = S.sim.fadec;
    $('#customMsg').textContent = F.customErr ? 'Error: ' + F.customErr : 'Your law is flying the engine.';
    if (!F.customErr) toast('Your fuel law is in command');
  };
  $('#customOff').onclick = () => { setFadec('custom', '', false); $('#customMsg').textContent = 'Off: the normal FADEC is back.'; };
  const LOOP_ROWS = [['max', 'gov', 'N1 governor'], ['max', 'idle', 'Idle governor'], ['min', 'accel', 'Accel schedule'], ['min', 'N1lim', 'N1 limiter'], ['min', 'N2lim', 'N2 limiter'], ['min', 'EGTlim', 'EGT limiter'], ['min', 'P3lim', 'P3 limiter'], ['max', 'decel', 'Decel floor']];
  function buildLoops() {
    $('#loops').innerHTML = LOOP_ROWS.map(([op, k, n]) => '<div class="loop" data-k="' + k + '"><span class="op">' + op.toUpperCase() + '</span><span class="nm">' + n + '</span><span class="bar"><i></i></span><span class="vv">–</span></div>').join('') + '<div class="out"><span>Fuel command</span><span id="loopOut">–</span></div>';
  }
  function updateLoops() {
    const F = S.sim.fadec, lv = F.lv || {}, act = F.active;
    $$('#loops .loop').forEach(row => {
      const k = row.dataset.k, v = lv[k];
      const on = act === k || (act === 'surgeRec' && k === 'decel');
      row.classList.toggle('active', on && F.mode === 'run');
      row.classList.toggle('idle-out', !isFinite(v));
      row.querySelector('.vv').textContent = isFinite(v) ? v.toFixed(2) : 'not near';
      row.querySelector('i').style.width = isFinite(v) ? clamp(v / 3, 0, 1) * 100 + '%' : '0';
      if (k === 'decel') row.querySelector('.nm').textContent = act === 'surgeRec' ? 'Surge recovery (decel)' : 'Decel floor';
    });
    const o = S.sim.eng.out;
    $('#loopOut').textContent = F.mode === 'run' ? (act === 'custom' ? 'YOUR LAW · ' : '') + F.RU.toFixed(2) + ' × P3 = ' + f0(o.Wf * 3600) + ' kg/h' : (MODE_LABEL[F.mode] || F.mode);
  }
  // schedule editor
  let schedDrag = null;
  function schedGeom(w, h) {
    const p = livP(); let ymax = 0;
    for (const [, y] of p.accel) ymax = Math.max(ymax, y);
    ymax = Math.max(3, ymax * 1.2);
    const padL = 38, padB = 28, padT = 12, padR = 12;
    return { padL, padB, padT, padR, X: (x) => padL + (x - 35) / (110 - 35) * (w - padL - padR), Y: (y) => h - padB - y / ymax * (h - padB - padT), iY: (py) => (h - padB - py) / (h - padB - padT) * ymax, ymax };
  }
  function drawSched() {
    const cv = $('#schedCv'); const { g, w, h } = prep(cv);
    if (!S.sim) return;
    const p = livP(), Gm = schedGeom(w, h), X = Gm.X, Y = Gm.Y;
    g.font = FONT; g.strokeStyle = css('--line'); g.fillStyle = css('--ink-3'); g.lineWidth = 1;
    for (const x of [40, 50, 60, 70, 80, 90, 100, 110]) { g.beginPath(); g.moveTo(X(x), Gm.padT); g.lineTo(X(x), h - Gm.padB); g.stroke(); g.textAlign = 'center'; g.fillText(x, X(x), h - Gm.padB + 14); }
    for (const y of nice(0, Gm.ymax, 4)) { g.beginPath(); g.moveTo(Gm.padL, Y(y)); g.lineTo(w - Gm.padR, Y(y)); g.stroke(); g.textAlign = 'right'; g.fillText(y, Gm.padL - 5, Y(y) + 4); }
    g.textAlign = 'left'; g.fillText('corrected core speed N2, %', Gm.padL + 4, h - 3);
    const line = (tab, col, label) => {
      g.strokeStyle = col; g.lineWidth = 2.5; g.beginPath(); tab.forEach(([x, y], i) => i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))); g.stroke();
      g.fillStyle = col; for (const [x, y] of tab) { g.beginPath(); g.arc(X(x), Y(y), 6, 0, 7); g.fill(); }
      const [lx, ly] = tab[tab.length - 1]; g.font = '600 12px "Inter Tight", system-ui'; g.textAlign = 'right'; g.fillText(label, X(lx), Y(ly) - 10); g.font = FONT;
    };
    // fill the band between the schedules: where the FADEC may roam
    g.fillStyle = css('--sched'); g.globalAlpha = 0.08; g.beginPath();
    p.accel.forEach(([x, y], i) => i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)));
    for (let i = p.decel.length - 1; i >= 0; i--) g.lineTo(X(p.decel[i][0]), Y(p.decel[i][1]));
    g.fill(); g.globalAlpha = 1;
    line(p.accel, css('--sched'), 'ACCEL limit');
    line(p.decel, css('--decel'), 'DECEL floor');
    const tr = S.schedTrail;
    if (tr.length > 1) { g.strokeStyle = css('--accent'); g.lineWidth = 2; g.globalAlpha = 0.7; g.beginPath(); tr.forEach(([x, y], i) => i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))); g.stroke(); g.globalAlpha = 1; }
    const last = tr[tr.length - 1];
    if (last) { g.fillStyle = css('--accent'); g.beginPath(); g.arc(X(last[0]), Y(last[1]), 5, 0, 7); g.fill(); g.fillStyle = css('--ink'); const rt = X(last[0]) > w - 90; g.textAlign = rt ? 'right' : 'left'; g.fillText('engine now', X(last[0]) + (rt ? -9 : 9), Y(last[1]) + (rt ? -8 : 4)); }
  }
  (function () {
    const cv = $('#schedCv');
    const pick = (e) => {
      const r = cv.getBoundingClientRect(), Gm = schedGeom(r.width, r.height), px = e.clientX - r.left, py = e.clientY - r.top;
      let best = null, bd = 22;
      for (const name of ['accel', 'decel']) livP()[name].forEach(([x, y], i) => { const d = Math.hypot(Gm.X(x) - px, Gm.Y(y) - py); if (d < bd) { bd = d; best = { name, i }; } });
      return best;
    };
    cv.addEventListener('pointerdown', (e) => { if (!S.sim) return; schedDrag = pick(e); if (schedDrag) { cv.setPointerCapture(e.pointerId); e.preventDefault(); } });
    cv.addEventListener('pointermove', (e) => {
      if (!schedDrag) { cv.style.cursor = S.sim && pick(e) ? 'grab' : 'default'; return; }
      const r = cv.getBoundingClientRect(), Gm = schedGeom(r.width, r.height);
      const y = clamp(Gm.iY(e.clientY - r.top), 0.1, Gm.ymax);
      const live = livP()[schedDrag.name][schedDrag.i], user = S.userFadec[schedDrag.name][schedDrag.i];
      const ratio = live[1] ? user[1] / live[1] : 1;
      live[1] = +y.toFixed(3); user[1] = +(y * ratio).toFixed(3);
      markModified();
    });
    const up = () => { if (schedDrag) { const t = livP()[schedDrag.name]; logAction('set ' + schedDrag.name + ' ' + JSON.stringify(t)); schedDrag = null; } };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  })();

  /* ------------------------------------------------------------------ faults */
  const FAULTS = [
    ['bird', 'BRD', 'Bird strike', '2.5 kg goose into the fan', 'fault bird mass=2.5 core=0.3'],
    ['bladeoff', 'FBO', 'Fan blade-off', 'a fan blade lets go', 'fault bladeoff'],
    ['hptblade', 'HPT', 'Turbine blade loss', 'core turbine blade released', 'fault bladeoff stage=hpt'],
    ['shaftshear', 'SHR', 'LP shaft shear', 'fan disconnects from its turbine', 'fault shaftshear'],
    ['fod', 'FOD', 'Foreign object', 'a bolt through the core', 'fault fod'],
    ['fuelinterrupt', 'FUEL', 'Fuel interruption', 'no fuel for 2 s', 'fault fuelinterrupt dur=2'],
    ['fmvstuck', 'FMV', 'Fuel valve stuck', 'metering valve jams where it is', 'fault fmvstuck'],
    ['vsvmisrig', 'VSV', 'Vanes mis-rigged', 'stator vanes 12° too open', 'fault vsvmisrig deg=-12', 'airliner'],
    ['vbvstuck', 'VBV', 'Bleed valve stuck shut', 'booster cannot dump air', 'fault vbvstuck closed', 'airliner'],
    ['ice', 'ICE', 'Icing', 'ice builds on fan and booster', 'fault ice rate=0.06'],
    ['iceshed', 'SHED', 'Shed the ice', 'fling it off (and swallow some)', 'fault iceshed'],
    ['leak', 'LEAK', 'Burst bleed duct', '5% of core air escapes', 'fault leak frac=0.05'],
    ['deterioration', 'AGE', 'Worn engine', '10,000 cycles of wear', 'fault deterioration'],
    ['hotgas', 'GUN', 'Hot gas ingestion', 'gun or missile exhaust', 'fault hotgas dt=180', 'fighter'],
    ['distortion', 'DIST', 'Inlet distortion', 'disturbed air at the fan', 'fault distortion level=0.3', 'fighter'],
    ['unstart', 'UNST', 'Inlet unstart', 'the shock pops out (needs Mach > 1.4)', 'fault unstart', 'fighter'],
    ['a8stuck', 'A8', 'Nozzle stuck', 'the nozzle actuator jams', 'fault a8stuck', 'fighter'],
    ['starterweak', 'STRT', 'Weak starter', 'only 60% starter torque', 'fault starterweak factor=0.6']
  ];
  function buildFaults() {
    const eng = S.engineId;
    $('#faultGrid').innerHTML = FAULTS.filter(f => !f[5] || f[5] === eng).map(([id, ic, t, sub]) => '<button class="fault" data-f="' + id + '"><span class="ic" style="font:600 var(--fs-min) var(--f-mono);letter-spacing:.02em">' + ic + '</span><span><b>' + t + '</b><small>' + sub + '</small></span></button>').join('');
    $$('#faultGrid .fault').forEach(b => b.onclick = () => {
      const f = FAULTS.find(x => x[0] === b.dataset.f); run(f[4]);
      b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 1200);
    });
  }
  $('#clearFaults').onclick = () => run('clear');
  function buildEnvForm() {
    const fighter = S.engineId === 'fighter', env = S.sim.eng.env;
    const rows = [
      ['alt', 'Altitude', 0, fighter ? 15000 : 12000, 250, env.alt, (v) => f0(v) + ' m', 12],
      ['mach', 'Flight Mach', 0, fighter ? 2.0 : 0.9, 0.05, env.mach, (v) => v.toFixed(2), 6],
      ['disa', 'Day temperature (ISA +/−)', -30, 40, 1, env.dISA, (v) => (v > 0 ? '+' : '') + v.toFixed(0) + ' °C', 0],
      ['water', 'Rain and hail (water in core air)', 0, 12, 0.5, (env.water || 0) * 100, (v) => v.toFixed(1) + ' %', 0]
    ];
    if (fighter) rows.push(['aoa', 'Angle of attack', 0, 50, 1, env.aoa || 0, (v) => v.toFixed(0) + '°', 1]);
    rows.push(['bleed', 'Customer bleed (cabin air)', 0, 15, 1, (S.sim.pilot.bleed || 0) * 100, (v) => v.toFixed(0) + ' %', 0]);
    $('#envForm').innerHTML = rows.map(([k, l, a, b, st, v, fmt]) => '<label>' + l + '<span class="range"><input type="range" min="' + a + '" max="' + b + '" step="' + st + '" value="' + v + '" data-k="' + k + '"><output>' + fmt(Number(v)) + '</output></span></label>').join('') +
      '<div class="tog"><div>Engine anti-ice<small>hot air to the inlet lip: costs a little thrust</small></div><button class="sw" role="switch" aria-label="Engine anti-ice" aria-checked="' + !!S.sim.pilot.antiIce + '" id="antiIce"></button></div>';
    $$('#envForm input').forEach(inp => {
      const row = rows.find(r => r[0] === inp.dataset.k);
      inp.oninput = () => { inp.nextElementSibling.textContent = row[6](Number(inp.value)); };
      inp.onchange = () => {
        const v = Number(inp.value), k = inp.dataset.k;
        run(k === 'bleed' ? 'bleed ' + v : k + ' ' + v + (row[7] ? ' over ' + row[7] : ''));
      };
    });
    $('#antiIce').onclick = (e) => { const v = e.currentTarget.getAttribute('aria-checked') !== 'true'; e.currentTarget.setAttribute('aria-checked', v); run('antiice ' + (v ? 'on' : 'off')); };
  }
  $('#sfApply').onclick = () => {
    const n = $('#sfName').value, ch = $('#sfCh').value, m = $('#sfMode').value, v = $('#sfVal').value || 0;
    run('sensor ' + n + ' ' + ch + ' ' + m + ' ' + v);
  };

  /* ------------------------------------------------------------------ script panel */
  function showScriptErrors(errs) { $('#scErr').innerHTML = errs.map(e => 'Line ' + e.line + ': ' + esc(e.msg)).join('<br>'); }
  let parseTimer = 0;
  $('#scSrc').addEventListener('input', () => { clearTimeout(parseTimer); parseTimer = setTimeout(() => showScriptErrors(Sim.parseScenario($('#scSrc').value).errors), 300); });
  $('#scRun').onclick = () => {
    const text = $('#scSrc').value;
    const errs = Sim.parseScenario(text).errors; showScriptErrors(errs);
    if (errs.length) return;
    const meta = S.meta && S.meta.lesson && /^title /m.test(text) && text.match(/^title (.*)$/m)[1] === S.meta.lesson.title ? S.meta : { free: false, title: (text.match(/^title (.*)$/m) || [])[1] || 'Your scenario', hook: 'Your own scenario, running from the script.' };
    load(text, meta, { keepEditor: true });
  };
  $('#scMine').onclick = () => {
    const sim = S.sim; if (!sim) return;
    const sc = sim.sc, fl = sc.flight;
    const head = ['title My run', 'engine ' + S.engineId, 'init ' + sc.init];
    if (fl.alt || fl.mach || fl.disa) head.push('flight alt=' + (fl.alt || 0) + ' mach=' + (fl.mach || 0) + ' disa=' + (fl.disa || 0));
    const lines = S.actions.map(a => 'at ' + a.t + ' ' + a.line);
    const end = Math.ceil(liveEnd() + 2);
    $('#scSrc').value = head.concat(lines, ['at ' + end + ' end', '# add expect lines to turn this into a test, e.g.', '# expect never surge']).join('\n');
    toast(lines.length ? lines.length + ' actions written as a script' : 'No actions yet: move the lever or inject a fault first');
  };
  function savedScripts() { return store.get('jt-scripts', {}); }
  function refreshSaved() {
    const s = savedScripts();
    $('#scSaved').innerHTML = '<option value="">Saved scripts…</option>' + Object.keys(s).map(k => '<option>' + esc(k) + '</option>').join('');
  }
  $('#scSave').onclick = () => {
    const text = $('#scSrc').value, name = ((text.match(/^title (.*)$/m) || [])[1] || 'Script') + ' · ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const s = savedScripts(); s[name] = text; store.set('jt-scripts', s); refreshSaved(); toast('Saved as "' + name + '"');
  };
  $('#scSaved').onchange = (e) => { const s = savedScripts()[e.target.value]; if (s) $('#scSrc').value = s; };
  $('#scShare').onclick = async () => {
    try { await navigator.clipboard.writeText($('#scSrc').value); toast('Script copied. Paste it into the Script tab anywhere to rerun this exact scenario.'); }
    catch (e) { $('#scSrc').select(); toast('Select all and copy the script by hand'); }
  };
  function renderResults(el, results, done) {
    const exps = S.sim ? S.sim.sc.expects : [];
    if (!exps.length) { el.innerHTML = ''; return; }
    const rows = exps.map((ex, i) => {
      const r = results && results[i];
      const cls = !done ? 'wait' : r && r.pass ? 'pass' : 'fail';
      return '<div class="res ' + cls + '"><span class="ic">' + (cls === 'wait' ? '…' : cls === 'pass' ? '✓' : '✗') + '</span><span><code>' + esc(ex.src.replace(/^expect\s+/, '')) + '</code>' + (r ? '<span class="d">' + esc(r.detail) + '</span>' : '') + '</span></div>';
    }).join('');
    let verdict = '';
    if (done && results) {
      const nPass = results.filter(r => r.pass).length;
      verdict = '<div class="verdict ' + (nPass === results.length ? 'pass' : 'fail') + '">' + (nPass === results.length ? (results.length === 1 ? 'The check passed' : 'All ' + results.length + ' checks passed') : (results.length - nPass) + ' of ' + results.length + ' check' + (results.length === 1 ? '' : 's') + ' failed') + '</div>';
    }
    el.innerHTML = verdict + rows;
  }

  /* ------------------------------------------------------------------ learn panel */
  function renderLesson() {
    const m = S.meta, l = m.lesson, el = $('#lessonCard');
    if (!l) {
      el.innerHTML = '<div class="eb">Free run</div><h2>' + esc(m.title || 'Fly a jet engine') + '</h2>' +
        '<p>' + (m.free ? 'Everything here is live physics: gas in volumes, spools with inertia, a flame that can blow out, and a FADEC that you can rewrite. Things to try:' : esc(m.hook || '')) + '</p>' +
        (m.free ? '<ul><li>Slam the lever and time the spool-up.</li><li>Open <b>Faults</b> and hit it with a bird at full power.</li><li>Open <b>FADEC</b>, drag the purple accel line up, then slam again: surge.</li><li>Shut it down, then start it from cold and watch the light-off.</li><li>Climb to 10,000 m and fly into rain. Does it stay lit?</li></ul>' : '') +
        '<div class="results" id="lessonRes"></div>' +
        '<div class="acts"><button class="btn sm" id="lsCold">Start from cold</button><button class="btn sm ghost" id="lsFirst">Take the first lesson</button></div>';
      $('#lsCold').onclick = () => load(freeScript(S.engineId, 'off'), { free: true, title: 'Cold engine', hook: 'Fuel off, spools still. Press Start engine and watch the sequence.' });
      $('#lsFirst').onclick = () => loadLesson(S.engineId === 'fighter' ? 'fighter-slam' : 'spool-up');
    } else {
      el.innerHTML = '<div class="eb">' + (l.kind === 'challenge' ? 'Challenge' : 'Lesson') + ' · ' + esc(l.group) + ' · level ' + l.level + '</div><h2>' + esc(l.title) + '</h2>' +
        '<p>' + esc(l.hook) + '</p><p class="watch"><b>Watch:</b> ' + esc(l.watch) + '</p><p>' + esc(l.lessonText) + '</p>' +
        (l.tryThis && l.tryThis.length ? '<ul>' + l.tryThis.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '') +
        '<div class="results" id="lessonRes"></div>' +
        '<div class="acts"><button class="btn sm" id="lsAgain">Run again</button><button class="btn sm ghost" id="lsScript">Edit its script</button>' + (l.solution ? '<button class="btn sm ghost" id="lsSol">Show a solution</button>' : '') + '<button class="btn sm ghost" id="lsNext">Next lesson</button></div>';
      $('#lsAgain').onclick = restart;
      $('#lsScript').onclick = () => selectTab('script');
      if (l.solution) $('#lsSol').onclick = () => { $('#scSrc').value = S.script.replace(/\n?$/, '\n') + '# a solution:\n' + l.solution + '\n'; selectTab('script'); toast('Solution added to the script. Press Run script.'); };
      $('#lsNext').onclick = () => { const i = LIB.list.indexOf(l); const nx = LIB.list[(i + 1) % LIB.list.length]; loadLesson(nx.id); };
    }
    renderResults($('#lessonRes'), S.results, !!S.results);
    renderResults($('#scRes'), S.results, !!S.results);
    renderLib();
  }
  let libFilter = 'all';
  $$('#libChips button').forEach(b => b.onclick = () => { libFilter = b.dataset.f; $$('#libChips button').forEach(x => x.classList.toggle('on', x === b)); renderLib(); });
  function renderLib() {
    const list = LIB.list.filter(l => libFilter === 'all' || (libFilter === 'challenge' ? l.kind === 'challenge' : l.engine === libFilter));
    let html = '', grp = '';
    for (const l of list) {
      if (l.group !== grp) { grp = l.group; html += '<div class="lib-group">' + esc(grp) + '</div>'; }
      const cur = S.meta && S.meta.lesson === l;
      html += '<button class="lib-item' + (cur ? ' cur' : '') + '" data-id="' + l.id + '"><span class="ic" style="font:600 var(--fs-min) var(--f-mono)">' + (l.engine === 'fighter' ? 'F' : 'A') + l.level + '</span><span><b>' + esc(l.title) + (l.kind === 'challenge' ? '<span class="badge-ch">challenge</span>' : '') + '</b><span class="h">' + esc(l.hook) + '</span></span><span class="lv">' + (S.done[l.id] ? '<span class="done">✓</span>' : '') + '</span></button>';
    }
    $('#lib').innerHTML = html;
    $$('#lib .lib-item').forEach(b => b.onclick = () => { loadLesson(b.dataset.id); if (innerWidth <= 860) $('.stage').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); });
  }
  function loadLesson(id) {
    const l = LIB.byId(id); if (!l) return;
    load(l.script, { lesson: l });
  }
  function onDone() {
    S.doneHandled = true;
    const results = Sim.checkExpectations(S.sim); S.results = results;
    S.playing = false; paintPlay();
    const all = results.length && results.every(r => r.pass);
    const l = S.meta.lesson;
    if (l && all) { S.done[l.id] = true; store.set('jt-done', S.done); }
    if (results.length) {
      const nF = results.filter(r => !r.pass).length, pl = (n) => n + ' check' + (n === 1 ? '' : 's');
      flash(all ? (l && l.kind === 'challenge' ? 'Solved!' : 'Lesson complete') : 'Not yet', all ? (results.length === 1 ? 'the check passed' : 'all ' + pl(results.length) + ' passed') : nF + ' of ' + pl(results.length) + ' failed', !all);
      const c = $('#coach'); c.classList.add('on');
      c.innerHTML = (all ? '<b>' + (l && l.kind === 'challenge' ? 'Challenge solved.' : 'Run complete, all checks passed.') + '</b>' : '<b>' + results.filter(r => !r.pass).length + ' of ' + results.length + (results.length === 1 ? ' check' : ' checks') + ' failed.</b> ' + (l && l.kind === 'challenge' ? 'That is the challenge: change the FADEC or the script so it passes.' : '')) +
        '<div class="cta"><button class="btn sm" data-end="replay">Replay</button>' + (l ? '<button class="btn sm ghost" data-end="next">Next lesson</button>' : '') + '<button class="btn sm ghost" data-end="keep">Keep running</button></div>';
    }
    renderLesson();
  }
  $('#coach').addEventListener('click', (e) => {
    const b = e.target.closest('[data-end]'); if (!b) return;
    if (b.dataset.end === 'replay') { goTo(0); S.playing = true; paintPlay(); }
    if (b.dataset.end === 'next') $('#lsNext') && $('#lsNext').click();
    if (b.dataset.end === 'keep') { keepRunning(); $('#coach').classList.remove('on'); }
  });

  /* ------------------------------------------------------------------ tabs, engine switch, URL */
  function selectTab(t) {
    S.tab = t;
    $$('.tabs [role=tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === t));
    $$('.panel').forEach(p => p.hidden = p.dataset.panel !== t);
    drawAllStatic();
  }
  $$('.tabs [role=tab]').forEach(b => b.onclick = () => selectTab(b.dataset.tab));
  $('.tabs').addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const tabs = $$('.tabs [role=tab]'), i = tabs.findIndex(b => b.dataset.tab === S.tab);
    const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]; selectTab(n.dataset.tab); n.focus();
  });
  $$('.seg button').forEach(b => b.onclick = () => {
    if (b.dataset.engine === S.engineId && S.meta && S.meta.free) return;
    load(freeScript(b.dataset.engine, 'idle'), { free: true });
  });
  function updateUrlForLesson() {
    const l = S.meta && S.meta.lesson;
    const h = l ? '#' + l.id : '';
    if (!/^#run=/.test(location.hash) || l) try { history.replaceState(null, '', location.pathname + location.search + h); } catch (e) { /* sandboxed */ }
  }
  function drawAllStatic() {
    if (!S.sim) return;
    if (S.tab === 'map') drawMap(); if (S.tab === 'traces') drawTraces(); if (S.tab === 'fadec') drawSched();
    drawScrub(); paintLever();
  }

  /* ------------------------------------------------------------------ main loop */
  let last = performance.now(), lastPanel = 0, lastTrail = 0;
  function tick(now) {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    const sim = S.sim;
    if (sim && !S.busy) {
      try {
        if (S.replayT == null) { if (S.playing && !sim.done) Sim.advance(sim, dt * S.speed); }
        else if (S.playing) { S.replayT += dt * S.speed; if (S.replayT >= liveEnd()) backLive(); }
        drainEvents();
        if (sim.done && !S.doneHandled && S.replayT == null) onDone();
        const v = stateAt();
        if (S.replayT == null && now - lastTrail > 40) {
          lastTrail = now;
          sampleTrail();
          const F = sim.fadec; if (F.lv && F.mode === 'run') { S.schedTrail.push([F.lv.N2c, F.RU]); if (S.schedTrail.length > 200) S.schedTrail.shift(); }
          coachTick(sim.eng.out);
        }
        updateCockpit(v, now);
        if (view) view.update({ N1: v.N1, N2: v.N2, T4: v.T4, EGT: v.EGT, lit: v.lit, abLit: v.abLit, Fn: v.Fn, A8rel: v.A8, surgeKick: S.surgeKick, bladeOff: sim.eng.health.unbalLP > 5, vib: v.vib, reverse: v.reverse }, dt, reduced);
        S.surgeKick = false;
        if (now - lastPanel > 60) {
          lastPanel = now;
          drawScrub();
          if (S.tab === 'map') { drawMap(); renderMargins(v); }
          else if (S.tab === 'traces') drawTraces();
          else if (S.tab === 'fadec') { updateLoops(); drawSched(); }
        }
      } catch (err) { console.error(err); S.playing = false; paintPlay(); toast('Simulation error: ' + err.message); }
    } else if (view && !S.sim) view.update({ N1: 0, N2: 0 }, dt, reduced);
    requestAnimationFrame(tick);
  }

  /* ------------------------------------------------------------------ boot */
  layoutLever(); refreshSaved();
  (function boot() {
    const h = location.hash;
    let m;
    if ((m = h.match(/^#(?:lesson=)?([\w-]+)$/)) && LIB.byId(m[1])) { loadLesson(m[1]); selectTab('learn'); }
    else if ((m = h.match(/^#run=(.+)$/))) {
      try {
        const o = JSON.parse(decodeURIComponent(escape(atob(m[1]))));
        const eng = /engine\s+fighter/.test(o.s) ? 'fighter' : 'airliner';
        S.engineId = eng; if (view) { view.setEngine(eng); frameView(); } layoutLever();
        $$('.seg button').forEach(b => b.setAttribute('aria-checked', b.dataset.engine === eng));
        S.userFadec = o.f || Fd.defaults(eng);
        load(o.s, { free: false, title: (o.s.match(/^title (.*)$/m) || [])[1] || 'Shared scenario', hook: 'Someone shared this run with you. Open Script to see how it works.' });
      } catch (e) { load(freeScript('airliner', 'idle'), { free: true }); }
    } else load(freeScript('airliner', 'idle'), { free: true });
    requestAnimationFrame(tick);
  })();
  addEventListener('hashchange', () => { const id = location.hash.slice(1); if (LIB.byId(id) && !(S.meta && S.meta.lesson && S.meta.lesson.id === id)) loadLesson(id); });
  window.JTLab = S;   // handy for debugging and for the screenshot checks
})();
