/* Jet Engine Academy QA · harness-controlled time (determinism shim, plan E3)
   installQaClock(win, opts) replaces, in one window:
     performance.now, Date (constructor and Date.now)   frozen; they move only when the harness steps
     Math.random                                         seeded (mulberry32), same sequence on every load
     requestAnimationFrame / cancelAnimationFrame        queued; callbacks run only on step()
     setTimeout / setInterval / clear*, requestIdleCallback   virtual; they fire when stepped time reaches them
     smooth scrolling                                    instant: a smooth scroll runs on wall-clock time, outside
                                                         this clock, so a shot caught it at whatever point it had got
                                                         to. scrollTo / scrollBy / scrollIntoView get behavior 'auto'
                                                         and CSS scroll-behavior is forced to auto, so every shot shows
                                                         where the scroll ends.
   win.__qaClock.step(n) advances n frames of exactly FRAME ms. Each frame: time += FRAME, due timers fire in due
   order, then every rAF callback queued before the frame runs with the frame's timestamp. The async form yields one
   real macrotask between frames so promises, fetches and image decodes settle.
   The same source runs in node (unit test, tools/qa/test/units.mjs) and in the page (stringified by qa.mjs into an
   init script), so it must not reference anything outside its own body. */
function installQaClock(win, opts) {
  opts = opts || {};
  var FRAME = opts.frame || 1000 / 60;
  var EPOCH = opts.epoch != null ? opts.epoch : Date.UTC(2026, 0, 15, 12, 0, 0);
  var seed = (opts.seed != null ? opts.seed : 0x5eed1e55) >>> 0;
  var NativeDate = win.Date;
  var nativeSetTimeout = win.setTimeout.bind(win);
  /* each stepped frame waits for one real browser frame, so the browser's own rendering work (layout, ResizeObserver,
     IntersectionObserver) lands after the same stepped frame every run, not wherever wall-clock time puts it */
  var nativeRaf = typeof win.requestAnimationFrame === 'function' ? win.requestAnimationFrame.bind(win) : null;
  var t = 0, frames = 0, timerSeq = 0, rafSeq = 0;
  var timers = new Map();   /* id -> { due, fn, args, every } */
  var raf = new Map();      /* id -> callback, in insertion (request) order */

  /* time */
  var perf = win.performance;
  try { Object.defineProperty(perf, 'now', { configurable: true, value: function () { return t; } }); }
  catch (e) { perf.now = function () { return t; }; }
  function FakeDate(a, b, c, d, e, f, g) {
    var n = arguments.length;
    if (!(this instanceof FakeDate)) return new NativeDate(EPOCH + t).toString();
    var x = n === 0 ? new NativeDate(EPOCH + t) : n === 1 ? new NativeDate(a) : new NativeDate(a, b, c == null ? 1 : c, d || 0, e || 0, f || 0, g || 0);
    Object.setPrototypeOf(x, FakeDate.prototype);
    return x;
  }
  FakeDate.prototype = NativeDate.prototype;
  FakeDate.now = function () { return Math.floor(EPOCH + t); };
  FakeDate.parse = NativeDate.parse; FakeDate.UTC = NativeDate.UTC;
  win.Date = FakeDate;

  /* random: mulberry32 */
  win.Math.random = function () {
    seed = (seed + 0x6d2b79f5) >>> 0;
    var r = seed;
    r = Math.imul(r ^ (r >>> 15), r | 1);
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };

  /* timers */
  function addTimer(fn, ms, args, every) {
    var id = ++timerSeq;
    ms = Math.max(0, +ms || 0);
    timers.set(id, { due: t + ms, fn: fn, args: args, every: every ? Math.max(1, ms) : 0, seq: id });
    return id;
  }
  win.setTimeout = function (fn, ms) { return addTimer(fn, ms, [].slice.call(arguments, 2), false); };
  win.setInterval = function (fn, ms) { return addTimer(fn, ms, [].slice.call(arguments, 2), true); };
  win.clearTimeout = win.clearInterval = function (id) { timers.delete(id); };
  win.requestIdleCallback = function (fn) { return addTimer(function () { fn({ didTimeout: false, timeRemaining: function () { return 50; } }); }, 1, [], false); };
  win.cancelIdleCallback = function (id) { timers.delete(id); };

  /* smooth scrolling: instant */
  function instant(o) { if (o && typeof o === 'object' && o.behavior && o.behavior !== 'instant') { o = Object.assign({}, o); o.behavior = 'auto'; } return o; }
  function unsmooth(proto, name) {
    var f = proto && proto[name]; if (typeof f !== 'function') return;
    proto[name] = function (a) { var args = [].slice.call(arguments); if (args.length) args[0] = instant(a); return f.apply(this, args); };
  }
  if (win.Element) ['scrollTo', 'scroll', 'scrollBy', 'scrollIntoView'].forEach(function (n) { unsmooth(win.Element.prototype, n); });
  ['scrollTo', 'scroll', 'scrollBy'].forEach(function (n) { if (typeof win[n] === 'function') { var f = win[n]; win[n] = function (a) { var args = [].slice.call(arguments); if (args.length) args[0] = instant(a); return f.apply(win, args); }; } });
  var doc = win.document;
  if (doc && doc.createElement) {
    var css = doc.createElement('style'); css.setAttribute('data-qa-clock', '');
    css.textContent = 'html, html * { scroll-behavior: auto !important; }';
    var put = function () { var root = doc.head || doc.documentElement; if (!root) return false; if (!css.isConnected) root.appendChild(css); return true; };
    if (!put() && win.MutationObserver) { var mo = new win.MutationObserver(function () { if (put()) mo.disconnect(); }); mo.observe(doc, { childList: true, subtree: true }); }
    if (doc.addEventListener) doc.addEventListener('DOMContentLoaded', put);
  }

  /* frames */
  win.requestAnimationFrame = function (cb) { var id = ++rafSeq; raf.set(id, cb); return id; };
  win.cancelAnimationFrame = function (id) { raf.delete(id); };

  var errors = [];
  function call(fn, self, args) {
    try { if (typeof fn === 'function') fn.apply(self, args); else if (typeof fn === 'string') (0, eval)(fn); }
    catch (e) { errors.push(String(e && e.stack || e)); if (typeof win.reportError === 'function') win.reportError(e); }  /* reportError: the page sees an uncaught error, as it would without the shim */
  }
  function runTimers() {
    for (var guard = 0; guard < 10000; guard++) {
      var best = null;
      timers.forEach(function (v, id) { if (v.due <= t && (!best || v.due < best.v.due || (v.due === best.v.due && v.seq < best.v.seq))) best = { id: id, v: v }; });
      if (!best) return;
      if (best.v.every) { best.v.due += best.v.every; best.v.seq = ++timerSeq; } else timers.delete(best.id);
      call(best.v.fn, win, best.v.args);
    }
  }
  function frame() {
    t += FRAME; frames++;
    runTimers();
    var due = Array.from(raf.entries()); raf.clear();
    for (var i = 0; i < due.length; i++) call(due[i][1], win, [t]);
  }
  var api = {
    FRAME: FRAME,
    get now() { return t; },
    get frames() { return frames; },
    get pendingRaf() { return raf.size; },
    get pendingTimers() { return timers.size; },
    errors: errors,
    stepSync: function (n) { for (var i = 0; i < (n || 1); i++) frame(); return frames; },
    step: function (n) {
      n = n || 1;
      return new Promise(function (res) {
        var left = n;
        (function next() { if (left-- <= 0) return res(frames); frame(); if (nativeRaf) nativeRaf(function () { next(); }); else nativeSetTimeout(next, 0); })();
      });
    }
  };
  win.__qaClock = api;
  return api;
}
if (typeof module !== 'undefined' && module.exports) module.exports = { installQaClock: installQaClock };
