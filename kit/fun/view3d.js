/* kit/fun/view3d.js · something in 3D to play with, over a Watch step (window.JetView3D).
   A button on the stage opens a panel: over the whole page below the bar on a phone, over the stage on a desktop, where the
   sheet stays in use. In it a three.js scene to turn with a finger, pinch, double tap to reset, with buttons and keys for the
   same, and below it whatever the lesson puts there. The lesson brings the scene, the words and the rules; this file brings
   the panel, the hands and the drawing loop. The look of the scene comes from kit/3d/stage.js (Jet3D), which loads first.
   The step's own drawing stays the lesson: the button comes only once three.js is there and WebGL works.
   three.js r147 comes from the CDN the other pages use, asked for at the first step that has a button and not before.
   Nothing is drawn while the panel is closed, scrolled away, in a hidden tab, or while nothing moves.
   panel(o) → { open, close, ask, look, state, ... }, o:
     id, title, label (the scene, for a screen reader), button, closeLabel
     say, side     the HTML right under the scene (it stays beside it), and the HTML after that
     css           the lesson's own rules
     when()        a key while the step on the screen has this panel, else null; a new key closes the panel
     home(key)     the first view { az, pol, zoom }
     build(ctx)    fills ctx.scene; ctx: { T, r, scene, cam, view, box }
     place(ctx, v) puts the camera; frame(ctx, dt) moves things on by dt ms and says whether anything still moves
     drawn(ctx)    after each frame (labels); tap(ctx, ray) a tap; opened(key, box), closed()
   The rules without a screen are pure functions, for node. */
(function (root) {
'use strict';
const DEG = Math.PI / 180, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const POLAR = [38, 100], ZOOM = [1, 4];
const orbit = (v, daz, dpol) => ({ ...v, az: ((v.az + daz + 180) % 360 + 360) % 360 - 180, pol: clamp(v.pol + dpol, POLAR[0], POLAR[1]) });
const zoomBy = (v, k) => ({ ...v, zoom: clamp(v.zoom * k, ZOOM[0], ZOOM[1]) });
/* one key on the scene, the way a finger would push it: the new view, or null when the key is not the scene's */
const keyView = (v, key) => ({ ArrowLeft: () => orbit(v, 5, 0), ArrowRight: () => orbit(v, -5, 0), ArrowUp: () => orbit(v, 0, 5), ArrowDown: () => orbit(v, 0, -5),
  '+': () => zoomBy(v, 1.25), '=': () => zoomBy(v, 1.25), '-': () => zoomBy(v, 1 / 1.25) }[key] || (() => null))();
/* 30 slow frames in a row lower the pixel ratio, 120 quick ones raise it (kit/DESIGN.md §10) */
const watchdog = (s, ms, cap) => { s = ms > 33 ? { ...s, slow: s.slow + 1, fast: 0 } : ms < 20 ? { ...s, slow: 0, fast: s.fast + 1 } : { ...s, slow: 0, fast: 0 };
  if (s.slow >= 30) return { dpr: Math.max(1, s.dpr - .25), slow: 0, fast: 0 };
  if (s.fast >= 120) return { dpr: Math.min(cap, s.dpr + .25), slow: 0, fast: 0 }; return s; };
/* how far away the camera stands so that a box of half-width w and half-height h fits a view of this shape */
const fit = (w, h, aspect, fov) => Math.max(w / aspect, h) / Math.tan(fov / 2 * DEG);
const PURE = { POLAR, ZOOM, orbit, zoomBy, keyView, watchdog, fit };
if (typeof document === 'undefined') { root.JetView3D = PURE; return; }

const D = document, CDN = 'https://cdn.jsdelivr.net/npm/three@0.147.0/';
const LIBS = [['build/three.min.js', 'sha384-vV17nr/rMaJqmeZkFUzXLpHdQ+ME5QHKdydaqqN+3Ga39RJlNrTatJxHwGV4ml2C'],
  ['examples/js/environments/RoomEnvironment.js', 'sha384-NG9Vjao8FDKsRPhzsQGvMRSCrkgzJlysZlYZ69P52mH1tEpkurCHq0M8jbSP7/gl']];
const script = ([path, integrity]) => new Promise((res, rej) => { const s = D.createElement('script'); s.src = CDN + path; s.integrity = integrity; s.crossOrigin = 'anonymous'; s.onload = res; s.onerror = () => { s.remove(); rej(new Error('three.js did not load')); }; D.head.append(s); });
const webgl = () => { try { const g = D.createElement('canvas').getContext('webgl2'); if (!g) return false; const x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); return true; } catch (e) { return false; } };
let asked = null;
const ready = () => asked = asked || (async () => { if (!webgl()) return false; try { if (!root.THREE) await script(LIBS[0]); if (!root.THREE.RoomEnvironment) await script(LIBS[1]); return true; } catch (e) { asked = null; return false; } })();
const RM = () => matchMedia('(prefers-reduced-motion:reduce)').matches || D.documentElement.classList.contains('rm');
const phone = () => matchMedia('(max-width:599.98px),(max-height:520px)').matches;
const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

const CSS = `
.jv-open{position:absolute;top:0;right:var(--sp-3);z-index:var(--z-hint);display:flex;align-items:center;min-height:var(--ctl-h);padding:0;border:0;background:none;color:var(--ink);font:500 15px var(--f-ui);cursor:pointer;border-radius:var(--r-pill)}
.jv-open span{display:flex;align-items:center;gap:var(--sp-2);height:34px;box-sizing:border-box;padding:0 var(--sp-3);border-radius:inherit;border:1px solid var(--fun-go,var(--ink-2));background:var(--stage-raise)}
.jv-open[hidden],.jv[hidden],.jv [hidden]{display:none!important}
.jv-open svg,.jv button svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}
.jv{position:absolute;top:0;left:0;bottom:0;width:calc(100% - var(--u-sheet-w));z-index:var(--z-panel);display:flex;flex-direction:column;overflow-y:auto;overscroll-behavior:contain;background:var(--stage);color:var(--ink);font:16px/1.4 var(--f-ui)}
.jv-top{display:flex;align-items:center;justify-content:space-between;gap:var(--sp-2);padding:var(--sp-1) var(--sp-3) 0 var(--sp-4)}
.jv h2{margin:0;font:600 18px/1.3 var(--f-ui);color:var(--ink)}.jv h2:focus{outline:none}
.jv button{display:inline-flex;align-items:center;justify-content:center;gap:var(--sp-2);min-width:var(--ctl-h);min-height:var(--ctl-h);padding:0 var(--sp-3);border-radius:var(--r-pill);border:1px solid var(--ink-2);background:transparent;color:var(--ink);font:500 15px var(--f-ui);cursor:pointer;touch-action:manipulation}
.jv button.ic{padding:0}
.jv button.go{background:var(--fun-go,var(--ink));border-color:var(--fun-go,var(--ink));color:var(--fun-on-go,var(--stage));font-weight:600}
.jv-fix{position:sticky;top:0;z-index:1;flex:1 0 auto;display:flex;flex-direction:column;background:var(--stage)}
.jv-side{display:contents}
.jv-view{position:relative;flex:1 0 170px;min-height:170px;margin:0 var(--sp-2);border-radius:var(--r-m);overflow:hidden;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.jv-view:active{cursor:grabbing}
.jv-view canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.jv :is(button,input,.jv-view):focus-visible,.jv-open:focus-visible{outline:3px solid var(--focus);outline-offset:-1px}
.jv-lost{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:var(--sp-3);background:var(--stage)}.jv-lost p{margin:0}
.jv-turn{display:flex;flex-wrap:wrap;justify-content:center;gap:4px;padding:var(--sp-2) var(--sp-3) var(--sp-4)}
.jv{scroll-padding-top:240px}
@media (max-width:599.98px),(max-height:520px){.jv{width:100%}}
@media (max-width:599.98px){.jv-open{align-items:flex-start;font-size:14px;right:var(--sp-2)}.jv-open span{height:28px;margin-top:3px;padding:0 10px;gap:6px}}
@media (max-height:520px){.jv{scroll-padding-top:200px}.jv-view{flex-basis:120px;min-height:112px}}
@media (max-height:520px) and (min-width:560px){.jv{display:grid;overflow:hidden;grid-template:auto minmax(0,1fr) / minmax(0,1fr) minmax(0,1fr);grid-template-areas:"top top" "fix side"}.jv-top{grid-area:top}.jv-fix{grid-area:fix;position:static;min-height:0}.jv-side{grid-area:side;display:flex;flex-direction:column;overflow-y:auto;overscroll-behavior:contain}}`;
const TURNS = [['left', 'Turn left', 'M15 5l-7 7 7 7', 'ArrowLeft'], ['right', 'Turn right', 'M9 5l7 7-7 7', 'ArrowRight'], ['up', 'Tip up', 'M5 15l7-7 7 7', 'ArrowUp'], ['down', 'Tip down', 'M5 9l7 7 7-7', 'ArrowDown'],
  ['out', 'Zoom out', 'M5 12h14', '-'], ['in', 'Zoom in', 'M5 12h14M12 5v14', '+'], ['reset', 'Back to the first view', 'M4 5v5h5M4.6 10A8 8 0 1 1 4 13', 'Home']];
let styled = false;

function panel(o) {
  const main = D.getElementById('u-main'), stage = D.getElementById('u-stage'), sheet = D.getElementById('u-sheet'); if (!main || !stage || !sheet) return null;   // the unit page only
  if (!styled) { styled = true; const s = D.createElement('style'); s.textContent = CSS; D.head.append(s); }
  if (o.css) { const s = D.createElement('style'); s.textContent = o.css; D.head.append(s); }
  let box = null, view, canvas, ctx = null, v = null, key = null, openB = null, broken = false, raf = 0, tPrev = 0, seen = true, dog = null, frames = 0, ms = [], cost = [];
  const $ = s => box.querySelector(s), isOpen = () => !!box && !box.hidden, cap = () => Math.min(root.devicePixelRatio || 1, phone() ? 1.5 : 2);
  const awake = () => ctx && isOpen() && !D.hidden && seen;

  /* ---------- drawing ---------- */
  function build() {
    const T = root.THREE, J = root.Jet3D, GL = J.createGL(); canvas = D.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true'); view.prepend(canvas);
    const { r } = J.makeRenderer(GL, canvas, 'low', { clear: new T.Color(getComputedStyle(box).backgroundColor) }); J.toneMap(r);   // the stage's colour, whatever look the page wears
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(J.DEFAULTS.fov, 1, .1, 80); J.environment(r, scene);
    ctx = { T, J, r, scene, cam, view, box }; dog = { dpr: cap(), slow: 0, fast: 0 };
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); if (ctx && ctx.r === r) { stop(); $('.jv-lost').hidden = false; } });
    o.build(ctx); size();
  }
  function drop() { if (!ctx) return; stop(); const c = ctx; ctx = null; c.scene.traverse(x => { if (x.geometry) x.geometry.dispose(); if (x.material) [].concat(x.material).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); }); if (c.scene.environment) c.scene.environment.dispose(); c.r.dispose(); canvas.remove(); }
  function size() { if (!ctx) return; const w = view.clientWidth, h = view.clientHeight; if (!w || !h) return; ctx.r.setPixelRatio(dog.dpr); ctx.r.setSize(w, h, false); ctx.cam.aspect = w / h; ask(); }
  const place = () => { o.place(ctx, v); ctx.cam.zoom = v.zoom; ctx.cam.updateProjectionMatrix(); ctx.cam.updateMatrixWorld(); };
  function frame(t) {
    raf = 0; if (!awake()) return;
    const dt = tPrev ? Math.min(t - tPrev, 100) : 0, gap = tPrev ? t - tPrev : 0, was = dog.dpr, t0 = performance.now(); tPrev = t;
    const on = o.frame(ctx, dt); place(); ctx.r.render(ctx.scene, ctx.cam); if (o.drawn) o.drawn(ctx); frames++;
    cost.push(performance.now() - t0); if (cost.length > 240) cost.shift();
    if (on && gap) { ms.push(gap); if (ms.length > 240) ms.shift(); dog = watchdog(dog, gap, cap()); if (dog.dpr !== was) size(); }
    if (on) { if (!raf) raf = requestAnimationFrame(frame); } else tPrev = 0;
  }
  const ask = () => { if (!raf && awake()) raf = requestAnimationFrame(frame); };
  const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0; tPrev = 0; };
  const look = n => { if (n) { v = n; ask(); } }, home = () => ({ ...o.home(key) });
  const press = k => k === 'Home' || k === '0' ? home() : keyView(v, k);

  /* ---------- fingers, mouse and keys ---------- */
  function hands() {
    const on = new Map(); let start = null, moved = false, last = null;
    const gap = () => { const [a, b] = [...on.values()]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; };
    const reset = () => { last = null; look(home()); if (o.reset) o.reset(); };
    view.addEventListener('pointerdown', e => { if (e.button || e.target.closest('button')) return; try { view.setPointerCapture(e.pointerId); } catch (x) { /* a finger already gone */ } on.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (on.size === 1) { start = { x: e.clientX, y: e.clientY }; moved = false; } else moved = true; });
    view.addEventListener('pointermove', e => { const p = on.get(e.pointerId); if (!p) return; const n = { x: e.clientX, y: e.clientY };
      if (on.size === 2) { const was = gap(); on.set(e.pointerId, n); look(zoomBy(v, gap() / was)); return; }
      if (!moved && Math.hypot(n.x - start.x, n.y - start.y) < 8) return;   // a tap may tremble
      const k = 200 / Math.max(260, view.clientHeight) / v.zoom; moved = true; on.set(e.pointerId, n); look(orbit(v, -(n.x - p.x) * k, -(n.y - p.y) * k)); });
    const up = e => { if (!on.delete(e.pointerId)) return; if (e.type !== 'pointerup' || moved || on.size || !ctx) return;
      const n = { x: e.clientX, y: e.clientY, t: e.timeStamp };
      if (last && n.t - last.t < 320 && Math.hypot(n.x - last.x, n.y - last.y) < 28) { reset(); return; }
      last = n; if (!o.tap) return; const b = view.getBoundingClientRect(), ray = new ctx.T.Raycaster(); place(); ctx.scene.updateMatrixWorld();
      ray.setFromCamera(new ctx.T.Vector2((n.x - b.left) / b.width * 2 - 1, 1 - (n.y - b.top) / b.height * 2), ctx.cam); o.tap(ctx, ray); };
    view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
    view.addEventListener('dblclick', e => { if (!e.target.closest('button') && ctx) reset(); });   // Safari on a phone sends a quick double tap as one touch and this
    view.addEventListener('wheel', e => { if (!e.ctrlKey && D.activeElement !== view) return; e.preventDefault(); look(zoomBy(v, Math.exp(-e.deltaY * .003))); }, { passive: false });   // a plain wheel scrolls, until the scene is chosen
    view.addEventListener('gesturestart', e => e.preventDefault());   // Safari's own page zoom
    view.addEventListener('keydown', e => { if (e.target !== view || e.ctrlKey || e.metaKey || e.altKey) return; const n = press(e.key); if (n) { e.preventDefault(); look(n); if ((e.key === 'Home' || e.key === '0') && o.reset) o.reset(); } });
  }

  /* ---------- open and close ---------- */
  function make() {
    box = D.createElement('section'); box.className = 'jv ' + o.id; box.id = o.id; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-labelledby', o.id + '-h');
    box.innerHTML = `<div class="jv-top"><h2 id="${o.id}-h" tabindex="-1">${o.title}</h2><button type="button" class="ic jv-x" aria-label="${o.closeLabel}">${icon('M6 6l12 12M18 6L6 18')}</button></div>
    <div class="jv-fix"><div class="jv-view" tabindex="0" role="application" aria-label="${o.label} Arrow keys turn it, plus and minus zoom, Home goes back to the first view."><div class="jv-lost" hidden><p>The 3D view stopped.</p><button type="button">Reload view</button></div></div>${o.say}</div>
    <div class="jv-side">${o.side}<div class="jv-turn" role="group" aria-label="Turn and zoom">${TURNS.map(([id, name, d]) => `<button type="button" class="ic" data-t="${id}" aria-label="${name}">${icon(d)}</button>`).join('')}</div></div>`;
    main.append(box); view = $('.jv-view'); hands();
    $('.jv-x').onclick = () => close(true);
    box.querySelectorAll('[data-t]').forEach(b => { const k = TURNS.find(t => t[0] === b.dataset.t)[3]; b.onclick = () => { for (let i = 0; i < (k.startsWith('Arrow') ? 3 : 1); i++) v = press(k) || v; look(v); if (k === 'Home' && o.reset) o.reset(); }; });   // a press turns 15°
    $('.jv-lost button').onclick = () => { drop(); $('.jv-lost').hidden = true; build(); view.focus({ preventScroll: true }); };
    box.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); } });
    new ResizeObserver(() => { cover(); size(); }).observe(view);
    new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; if (seen) ask(); else stop(); }).observe(view);
    D.addEventListener('visibilitychange', () => { if (D.hidden) stop(); else ask(); });
    if (o.made) o.made(box);
  }
  /* on a phone the panel lies over the sheet, so the sheet is out of reach until it closes; the stage under it always is */
  const cover = () => { const on = isOpen(); stage.inert = on; sheet.inert = on && phone(); };
  function open() {
    const k = o.when(); if (k == null) return; if (!box) make(); if (root.__lesson) root.__lesson.pause();
    key = k; box.hidden = false; v = home(); cover(); box.scrollTop = 0;
    try { o.opened(key, box); if (!ctx) build(); else size(); ask(); } catch (e) { console.warn('3D view: ' + e.message); drop(); close(true); broken = true; openB.remove(); openB = null; return; }   // the drawing is still there
    $('h2').focus({ preventScroll: true });
  }
  function close(back) { if (!isOpen()) return; box.hidden = true; stop(); cover(); if (o.closed) o.closed(); if (back && openB && !openB.hidden) openB.focus({ preventScroll: true }); }

  /* ---------- which step: the button follows the picture ---------- */
  function sync() {
    const k = o.when(); if (isOpen() && k !== key) close(false);
    if (k == null) { if (openB) openB.hidden = true; return; }
    ready().then(ok => { if (!ok || broken || o.when() == null) return;
      if (!openB) { openB = D.createElement('button'); openB.type = 'button'; openB.className = 'jv-open'; openB.setAttribute('aria-haspopup', 'dialog'); openB.onclick = open; stage.append(openB); }
      openB.innerHTML = `<span>${icon('M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5')}${o.button(o.when())}</span>`;   // the pill is lower than the 44 px a finger gets, so it stays off the equation under it
      openB.hidden = false; });
  }
  const pic = D.querySelector('#u-ws .pic'); if (!pic) return null;
  new MutationObserver(sync).observe(pic, { childList: true, attributes: true, attributeFilter: ['hidden'] });
  new MutationObserver(sync).observe(D.body, { attributes: true, attributeFilter: ['data-route'] });
  addEventListener('hashchange', sync); sync();
  return { open, close, ask, look, isOpen, view: () => ({ ...v }), ctx: () => ctx, state: () => ({ open: isOpen(), key, v: { ...v }, frames, running: !!raf, ms: ms.slice(), cost: cost.slice(), dpr: dog && dog.dpr, tris: ctx ? ctx.r.info.render.triangles : 0, calls: ctx ? ctx.r.info.render.calls : 0 }) };
}
/* the picture of the step on the screen, or null outside the Watch */
const step = () => { const l = root.__lesson; if (!l || l.ended() || D.body.dataset.route !== 'watch') return null; const b = l.B[l.idx()] || {}; return b.drawn || b.pic || null; };
const start = fn => { if (D.readyState === 'complete') fn(); else addEventListener('load', () => setTimeout(fn, 0)); };
root.JetView3D = { ...PURE, panel, step, start, ready, icon, RM, phone };
})(typeof window !== 'undefined' ? window : globalThis);
