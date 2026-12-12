/* ============================================================================
   Jet Engine Academy kit · ui/stage3d.js  (JetStage)
   The 3D stage shell every three r147 page shares (kit/DESIGN.md, "the stage").
   Jet3D (kit/3d/stage.js) draws the engine; this file is what sits around it:

   - Defaults: FOV 30, ACES Filmic at 1.05, sRGB output, RoomEnvironment 0.04
     (Jet3D.DEFAULTS). The stage is always dark, in both themes. No pan. Vertical
     orbit 38–122°. Air flows left to right on +x.
   - Pixel ratio capped at 2 on desktop and 1.5 on phone (pixelRatio).
   - No WebGL: the page's static poster and a one-line message; the lesson sheet
     still works. Loading: the poster shows until the first frame, then
     cross-fades (instant with reduced motion). WebGL context loss: the poster
     returns with a "Reload view" button.
   - Reduced motion: reducedMotion() is true; the page turns off autorotate and
     camera flights and makes view changes instant.
   - Frame-budget watchdog: after 30 consecutive frames over 33 ms the pixel
     ratio drops 0.25 (floor 1) and logs once; after 120 frames under 20 ms it
     recovers 0.25. Off (pixel ratio pinned) under the QA harness clock.
   - Keyboard orbit: the stage has tabindex 0, role "application" and an
     aria-label naming the arrow keys. Left/right turn 5° of azimuth (unbounded,
     wraps); up/down turn 5° of polar angle, clamped to 38–122°. Steps are
     instant. Arrow keys preventDefault only while the stage has focus. The
     key-to-angle step is the pure function keyOrbit (tested under node).
   - Orbit hint "Arrow keys turn the engine", bottom-left of the stage, on the
     first focus of the stage per page visit, hidden after the first key press.
   - An aria-live caption, driven by the lesson step, names what the stage shows.

   CSS variables it reads (with fallbacks, so it works before tokens.css has them):
   --stage, --ink, --f-ui, --t-med, --ease-out, --focus-ring, --z-stage, --z-hint, --ctl-h.

   Module 02 (three r160 ES modules) does not use this file: a recorded
   accessibility exception for its own lane.

   One UMD file. Browser: window.JetStage. Node: require('./stage3d.js') gives the
   pure parts (keyOrbit, pixelRatio, watchdog); mount() needs a DOM.
   Self-test: node kit/ui/stage3d.js   (exits non-zero on failure)
   ============================================================================ */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.JetStage = api;
  if (typeof require === 'function' && typeof module === 'object' && require.main === module) {
    const r = api.selfTest(); process.exitCode = r.fail.length ? 1 : 0;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';
  const VERSION = '1.0.0';
  const DEFAULTS = Object.freeze({
    fov: 30, exposure: 1.05, envBlur: 0.04, clear: 0x0c0f14,
    polarMin: 38, polarMax: 122, keyStep: 5,
    dprDesktop: 2, dprPhone: 1.5, phoneMaxWidth: 600,
    watchdog: { slowMs: 33, slowFrames: 30, fastMs: 20, fastFrames: 120, step: 0.25, floor: 1 },
    hint: 'Arrow keys turn the engine',
    label: '3D engine view. Arrow keys turn the engine: left and right go round it, up and down tilt it.',
    noWebGL: 'This device cannot show the 3D view, so here is a still picture. Everything else on the page works.',
    lost: 'The 3D view stopped.', reload: 'Reload view'
  });
  const DEG = Math.PI / 180;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const wrap360 = a => ((a % 360) + 360) % 360;

  /* ---------- pure parts ---------- */
  /* one arrow-key step of the orbit. orbit: { az, polar } in degrees. Returns the new orbit, or null
     when the key is not an arrow key. Azimuth wraps to [0, 360); polar is clamped to [polarMin, polarMax]. */
  function keyOrbit(orbit, key, opts) {
    const o = Object.assign({}, DEFAULTS, opts || {});
    const st = o.keyStep;
    let az = orbit.az, polar = orbit.polar;
    if (key === 'ArrowLeft') az -= st;
    else if (key === 'ArrowRight') az += st;
    else if (key === 'ArrowUp') polar -= st;
    else if (key === 'ArrowDown') polar += st;
    else return null;
    return { az: wrap360(az), polar: clamp(polar, o.polarMin, o.polarMax) };
  }
  const isPhone = (width, opts) => width <= ((opts && opts.phoneMaxWidth) || DEFAULTS.phoneMaxWidth);
  /* device pixel ratio capped at 2 on desktop and 1.5 on phone */
  function pixelRatio(dpr, phone) { return Math.min(dpr || 1, phone ? DEFAULTS.dprPhone : DEFAULTS.dprDesktop); }
  /* frame-budget watchdog. frame(ms) after each rendered frame; returns the new pixel ratio when it
     changes, else null. pin(v) fixes the ratio (QA harness) and turns the watchdog off. */
  function watchdog(opts) {
    opts = opts || {};
    const w = Object.assign({}, DEFAULTS.watchdog, opts);
    const max = opts.max != null ? opts.max : DEFAULTS.dprDesktop;
    const log = opts.log || (m => { try { console.info(m); } catch (e) {} });
    let dpr = opts.dpr != null ? opts.dpr : max, slow = 0, fast = 0, logged = false, pinned = false;
    const st = {
      get dpr() { return dpr; }, get pinned() { return pinned; },
      pin(v) { pinned = true; if (v != null) dpr = v; slow = fast = 0; return dpr; },
      frame(ms) {
        if (pinned || !(ms >= 0)) return null;
        if (ms > w.slowMs) { slow++; fast = 0; } else if (ms < w.fastMs) { fast++; slow = 0; } else { slow = 0; fast = 0; }
        if (slow >= w.slowFrames) {
          slow = 0;
          const nd = Math.max(w.floor, +(dpr - w.step).toFixed(4));
          if (nd < dpr) { dpr = nd; if (!logged) { logged = true; log('[stage3d] frames over ' + w.slowMs + ' ms: pixel ratio lowered to ' + dpr); } return dpr; }
        }
        if (fast >= w.fastFrames) {
          fast = 0;
          const nd = Math.min(max, +(dpr + w.step).toFixed(4));
          if (nd > dpr) { dpr = nd; return dpr; }
        }
        return null;
      }
    };
    return st;
  }
  /* true under the QA harness's frozen clock (tools/qa): the screenshot pass pins the pixel ratio */
  const underHarness = () => !!(root.__qaClock);
  function reducedMotion() {
    try { if (root.JetTheme && root.JetTheme.reducedMotion) return !!root.JetTheme.reducedMotion(); } catch (e) {}
    try { return !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
  }
  function webglAvailable() {
    try { const c = root.document.createElement('canvas'); return !!(root.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; }
  }

  /* ---------- orbit helpers over three's OrbitControls ---------- */
  /* OrbitControls with the course defaults: no pan, damping 0.08, rotate speed 0.6, polar 38–122° */
  function orbitControls(T3, cam, el, opts) {
    const o = Object.assign({}, DEFAULTS, opts || {});
    const c = new T3.OrbitControls(cam, el);
    c.enablePan = false; c.enableDamping = true; c.dampingFactor = .08; c.rotateSpeed = .6;
    c.minPolarAngle = o.polarMin * DEG; c.maxPolarAngle = o.polarMax * DEG;
    return c;
  }
  /* the camera's orbit about the controls' target, in degrees */
  function orbitOf(cam, target) {
    const dx = cam.position.x - target.x, dy = cam.position.y - target.y, dz = cam.position.z - target.z;
    const d = Math.hypot(dx, dy, dz) || 1;
    return { az: wrap360(Math.atan2(dx, dz) / DEG), polar: Math.acos(clamp(dy / d, -1, 1)) / DEG, dist: d };
  }
  /* put the camera on an orbit about target (instant) */
  function setOrbit(cam, target, orbit) {
    const d = orbit.dist || Math.hypot(cam.position.x - target.x, cam.position.y - target.y, cam.position.z - target.z);
    const ph = orbit.polar * DEG, th = orbit.az * DEG;
    cam.position.set(target.x + d * Math.sin(ph) * Math.sin(th), target.y + d * Math.cos(ph), target.z + d * Math.sin(ph) * Math.cos(th));
    cam.lookAt(target.x, target.y, target.z);
  }

  /* ---------- the stage shell (DOM) ---------- */
  const CSS = `
.js3d{position:relative;background:var(--stage,#0c0f14);color:var(--ink,#f4f1ea);overflow:hidden;z-index:var(--z-stage,0);color-scheme:dark}
.js3d:focus{outline:none}
.js3d:focus-visible{outline:2px solid var(--focus-ring,#f4f1ea);outline-offset:-4px}
.js3d-poster{position:absolute;inset:0;background:var(--stage,#0c0f14) center/cover no-repeat;opacity:1;transition:opacity var(--t-med,250ms) var(--ease-out,ease-out);pointer-events:none}
.js3d-poster.off{opacity:0}
.js3d-rm .js3d-poster{transition:none}
.js3d-msg{position:absolute;left:16px;right:16px;bottom:16px;margin:0;font:400 14px/1.4 var(--f-ui,system-ui,sans-serif);color:var(--ink,#f4f1ea);display:flex;gap:12px;align-items:center;flex-wrap:wrap;pointer-events:auto}
.js3d-msg[hidden]{display:none}
.js3d-msg button{min-height:var(--ctl-h,44px);padding:0 16px;border-radius:8px;border:1px solid var(--ink,#f4f1ea);background:transparent;color:inherit;font:inherit;cursor:pointer}
.js3d-msg button:focus-visible{outline:2px solid var(--focus-ring,#f4f1ea);outline-offset:2px}
.js3d-hint{position:absolute;left:16px;bottom:16px;z-index:var(--z-hint,1);padding:6px 10px;border-radius:6px;background:rgba(12,15,20,.72);font:400 14px/1.3 var(--f-ui,system-ui,sans-serif);color:var(--ink,#f4f1ea);pointer-events:none}
.js3d-hint[hidden]{display:none}
.js3d-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}`;
  function injectCSS(doc) {
    if (doc.getElementById('jet-stage3d-css')) return;
    const s = doc.createElement('style'); s.id = 'jet-stage3d-css'; s.textContent = CSS; doc.head.appendChild(s);
  }
  /* mount the shell on a stage element (the canvas goes inside it, or is it).
     opts: poster (image URL), label, hint, message, keys { get() -> {az, polar}, set({az, polar}) },
     onReload(), setPixelRatio(dpr), canvas (to watch for context loss), webgl (override detection).
     Returns the controller. */
  function mount(el, opts) {
    opts = opts || {};
    const doc = el.ownerDocument || root.document;
    injectCSS(doc);
    const rm = reducedMotion();
    el.classList.add('js3d'); if (rm) el.classList.add('js3d-rm');
    el.setAttribute('tabindex', '0'); el.setAttribute('role', 'application');
    el.setAttribute('aria-label', opts.label || DEFAULTS.label);
    el.setAttribute('aria-roledescription', '3D view');
    const mk = (tag, cls, txt) => { const n = doc.createElement(tag); n.className = cls; if (txt) n.textContent = txt; return n; };
    const poster = mk('div', 'js3d-poster'); if (opts.poster) poster.style.backgroundImage = 'url("' + String(opts.poster).replace(/"/g, '%22') + '")';
    poster.setAttribute('aria-hidden', 'true');
    const msg = mk('p', 'js3d-msg'); msg.hidden = true;
    const hint = mk('div', 'js3d-hint', opts.hint || DEFAULTS.hint); hint.hidden = true; hint.setAttribute('aria-hidden', 'true');
    const cap = mk('div', 'js3d-sr'); cap.setAttribute('role', 'status'); cap.setAttribute('aria-live', 'polite');
    el.appendChild(poster); el.appendChild(msg); el.appendChild(hint); el.appendChild(cap);
    const webgl = opts.webgl != null ? !!opts.webgl : webglAvailable();
    const showMsg = (text, button) => {
      msg.textContent = ''; msg.appendChild(doc.createTextNode(text));
      if (button) { const b = doc.createElement('button'); b.type = 'button'; b.textContent = DEFAULTS.reload; b.addEventListener('click', () => (opts.onReload ? opts.onReload() : root.location.reload())); msg.appendChild(b); }
      msg.hidden = false;
    };
    if (!webgl) showMsg(opts.message || DEFAULTS.noWebGL, false);

    /* keyboard orbit and the hint */
    let hinted = false, pressed = false;
    const onFocus = () => { if (!hinted && !pressed) { hinted = true; hint.hidden = false; } };
    const onBlur = () => { hint.hidden = true; };
    const onKey = e => {
      if (e.target !== el || e.altKey || e.ctrlKey || e.metaKey) return;
      if (!opts.keys) return;
      const next = keyOrbit(opts.keys.get(), e.key, opts);
      if (!next) return;
      e.preventDefault();
      pressed = true; hint.hidden = true;
      opts.keys.set(next);
    };
    el.addEventListener('focus', onFocus); el.addEventListener('blur', onBlur); el.addEventListener('keydown', onKey);

    /* context loss */
    const cv = opts.canvas || null;
    const onLost = e => { e.preventDefault(); ctl.lost(); };
    const onRestored = () => ctl.restored();
    if (cv) { cv.addEventListener('webglcontextlost', onLost, false); cv.addEventListener('webglcontextrestored', onRestored, false); }

    const dog = watchdog({ max: pixelRatio(root.devicePixelRatio || 1, isPhone(root.innerWidth || 1280)), dpr: opts.dpr });
    if (opts.pinned || underHarness()) dog.pin(opts.pinnedDpr);
    let lastT = 0;
    const ctl = {
      el, poster, webgl, reducedMotion: rm, watchdog: dog,
      /* call once the first frame is on screen: the poster fades out (instantly with reduced motion) */
      ready() { poster.classList.add('off'); },
      lost() { poster.classList.remove('off'); showMsg(DEFAULTS.lost, true); },
      restored() { msg.hidden = true; poster.classList.add('off'); },
      /* the aria-live line, driven by the lesson step */
      caption(text) { if (cap.textContent !== text) cap.textContent = text || ''; },
      /* after each rendered frame; t is the frame timestamp in ms */
      frame(t) {
        const ms = lastT ? t - lastT : -1; lastT = t;
        const nd = dog.frame(ms);
        if (nd != null && opts.setPixelRatio) opts.setPixelRatio(nd);
        return nd;
      },
      destroy() {
        el.removeEventListener('focus', onFocus); el.removeEventListener('blur', onBlur); el.removeEventListener('keydown', onKey);
        if (cv) { cv.removeEventListener('webglcontextlost', onLost); cv.removeEventListener('webglcontextrestored', onRestored); }
        [poster, msg, hint, cap].forEach(n => n.remove());
      }
    };
    return ctl;
  }

  /* ---------- self-test (node kit/ui/stage3d.js) ---------- */
  function selfTest(log) {
    const pass = [], fail = [];
    const ok = (name, c, info) => (c ? pass : fail).push(name + (c || info == null ? '' : '  (' + info + ')'));
    let o = { az: 0, polar: 80 }, lo = Infinity, hi = -Infinity;
    for (let i = 0; i < 40; i++) { o = keyOrbit(o, 'ArrowUp'); lo = Math.min(lo, o.polar); hi = Math.max(hi, o.polar); }
    ok('40 up presses stay within 38–122°', lo >= 38 && hi <= 122 && o.polar === 38, o.polar);
    for (let i = 0; i < 40; i++) { o = keyOrbit(o, 'ArrowDown'); lo = Math.min(lo, o.polar); hi = Math.max(hi, o.polar); }
    ok('then 40 down presses stay within 38–122°', lo >= 38 && hi <= 122 && o.polar === 122, o.polar);
    ok('up and down step 5°', keyOrbit({ az: 0, polar: 80 }, 'ArrowUp').polar === 75 && keyOrbit({ az: 0, polar: 80 }, 'ArrowDown').polar === 85);
    let a = { az: 0, polar: 90 }; for (let i = 0; i < 72; i++) a = keyOrbit(a, 'ArrowRight');
    ok('72 right presses go once round and wrap', Math.abs(a.az) < 1e-9 && a.polar === 90, a.az);
    ok('left from 0 wraps to 355', keyOrbit({ az: 0, polar: 90 }, 'ArrowLeft').az === 355);
    ok('azimuth is unbounded (any start angle)', keyOrbit({ az: 725, polar: 90 }, 'ArrowRight').az === 10);
    ok('a polar angle outside the range is pulled in', keyOrbit({ az: 0, polar: 10 }, 'ArrowLeft').polar === 38 && keyOrbit({ az: 0, polar: 170 }, 'ArrowRight').polar === 122);
    ok('other keys do nothing', keyOrbit({ az: 0, polar: 90 }, 'a') === null && keyOrbit({ az: 0, polar: 90 }, 'Enter') === null);
    ok('the step does not change its input', (() => { const s = { az: 10, polar: 50 }; keyOrbit(s, 'ArrowUp'); return s.az === 10 && s.polar === 50; })());
    ok('pixel ratio caps: 2 desktop, 1.5 phone', pixelRatio(3, false) === 2 && pixelRatio(3, true) === 1.5 && pixelRatio(1, true) === 1 && pixelRatio(0, false) === 1);
    ok('phone is 600 px wide or less', isPhone(390) && isPhone(600) && !isPhone(820));
    const logs = []; const w = watchdog({ max: 2, log: m => logs.push(m) });
    let ch = []; for (let i = 0; i < 29; i++) ch.push(w.frame(40));
    ok('watchdog: 29 slow frames change nothing', ch.every(v => v === null) && w.dpr === 2);
    ok('watchdog: the 30th slow frame lowers 0.25', w.frame(40) === 1.75 && w.dpr === 1.75);
    for (let k = 0; k < 10; k++) for (let i = 0; i < 30; i++) w.frame(40);
    ok('watchdog: never below 1', w.dpr === 1, w.dpr);
    ok('watchdog: logs once', logs.length === 1, logs.length);
    for (let i = 0; i < 119; i++) w.frame(10);
    ok('watchdog: 119 fast frames change nothing', w.dpr === 1);
    ok('watchdog: the 120th fast frame recovers 0.25', w.frame(10) === 1.25);
    for (let k = 0; k < 10; k++) for (let i = 0; i < 120; i++) w.frame(10);
    ok('watchdog: never above the cap', w.dpr === 2, w.dpr);
    for (let i = 0; i < 29; i++) w.frame(40); w.frame(25); for (let i = 0; i < 29; i++) w.frame(40);
    ok('watchdog: slow frames must be consecutive', w.dpr === 2);
    const p = watchdog({ max: 2 }); p.pin(1);
    for (let i = 0; i < 100; i++) p.frame(100);
    ok('watchdog: pinned (QA harness) never changes', p.dpr === 1 && p.pinned);
    const cam = { position: { x: 0, y: 0, z: 10, set(x, y, z) { this.x = x; this.y = y; this.z = z; } }, lookAt() {} }, tg = { x: 0, y: 0, z: 0 };
    setOrbit(cam, tg, { az: 30, polar: 60 });
    const back = orbitOf(cam, tg);
    ok('setOrbit and orbitOf agree', Math.abs(back.az - 30) < 1e-9 && Math.abs(back.polar - 60) < 1e-9 && Math.abs(back.dist - 10) < 1e-9);
    if (log !== false && typeof console !== 'undefined') {
      pass.forEach(x => console.log('  ok   ' + x)); fail.forEach(x => console.log('  FAIL ' + x));
      console.log('JetStage ' + VERSION + ': ' + pass.length + ' passed, ' + fail.length + ' failed');
    }
    return { pass, fail };
  }

  return Object.freeze({
    VERSION, DEFAULTS, keyOrbit, isPhone, pixelRatio, watchdog, reducedMotion, webglAvailable, underHarness,
    orbitControls, orbitOf, setOrbit, mount, selfTest
  });
});
