/* Jet Engine Academy QA · render-loop probe (plan E7)
   installLoopProbe(win, opts) wraps requestAnimationFrame in one window (live time, real frames) and watches every
   callback the page queues. A frame is the set of callbacks the browser runs with one timestamp.

   It fails on the first of:
     dup      the same callback function runs while another request of it is still pending: it was queued a second
              time before the first request ran (a loop queued twice: module 07's bug). One chain that requests itself
              inside each run is never pending twice, even when the browser gives two successive frames one
              timestamp (headless Chrome does during load), so that passes.
     growth   after the first `warm` frames, the callbacks in one frame exceed 2 x the steady count (the most seen in
              the first `warm` frames), or rise above it on 3 frames in a row, each more than the last
              (a closure fork, requestAnimationFrame(() => loop()) queued twice, makes new functions each frame,
              so only the count shows it). A second steady loop that starts later (count steady + 1, flat) passes.
     runaway  more than `cap` callbacks in one frame, at any time (a fork from the first frame)
   report().pending says whether a callback is still queued: 0 means the page went idle, more means frames are slow.
   Two distinct loops in one frame are allowed. Recording stops after `frames` frames. After a failure the wrapper
   drops every queued callback, so a forking page stops instead of hanging the harness.

   The same source runs in node (unit test) and in the page (stringified by qa.mjs into an init script). */
function installLoopProbe(win, opts) {
  opts = opts || {};
  var MAX = opts.frames || 300, WARM = opts.warm || 30, CAP = opts.cap || 64;
  var nativeRaf = win.requestAnimationFrame.bind(win);
  var st = { frames: 0, counts: [], stamps: [], fail: null, done: false, steady: 0, rising: 0, cur: null };
  var callbacks = 0;
  function closeFrame() {
    var c = st.cur; if (!c) return;
    st.frames++; st.counts.push(c.n); st.stamps.push(c.ts);
    if (st.frames <= WARM) st.steady = Math.max(st.steady, c.n);
    if (st.frames >= MAX) st.done = true;
    st.prev = c.n; st.cur = null;
  }
  function failWith(kind, detail) { if (!st.fail) st.fail = { kind: kind, frame: st.frames + 1, detail: detail }; }
  function record(cb, ts, twin) {
    callbacks++;
    if (st.done || st.fail) return;
    if (!st.cur || st.cur.ts !== ts) { closeFrame(); if (st.done) return; st.cur = { ts: ts, n: 0 }; }
    var c = st.cur;
    if (twin) failWith('dup', 'callback ' + (cb.name || '(anonymous)') + ' queued twice: request ' + twin.other + ' was still pending when request ' + twin.self + ' ran at t=' + ts);
    c.n++;
    if (c.n > CAP) failWith('runaway', c.n + ' callbacks in one frame (cap ' + CAP + ')');
    if (st.frames >= WARM) {
      var steady = Math.max(1, st.steady);
      if (c.n > 2 * steady) failWith('growth', c.n + ' callbacks in one frame, steady count ' + st.steady + ' over the first ' + WARM + ' frames');
    }
  }
  /* rising check runs when a frame closes, on the finished count */
  var baseClose = closeFrame;
  closeFrame = function () {
    var c = st.cur; var prev = st.counts.length ? st.counts[st.counts.length - 1] : null;
    baseClose();
    if (!c || st.fail || st.frames <= WARM) return;
    if (c.n > Math.max(1, st.steady) && prev != null && c.n > prev) st.rising++; else st.rising = 0;
    if (st.rising >= 3) failWith('growth', 'callbacks per frame rose 3 frames in a row to ' + c.n + ', steady count ' + st.steady);
  };
  /* pending: native id -> { cb, seq }, every request not yet run or cancelled; seq numbers requests in order */
  var pending = new Map(), seq = 0, nativeCancel = win.cancelAnimationFrame ? win.cancelAnimationFrame.bind(win) : null;
  win.requestAnimationFrame = function (cb) {
    if (st.fail) return 0;
    var me = { cb: cb, seq: ++seq };
    var id = nativeRaf(function (ts) {
      pending.delete(id);
      if (st.fail) return;
      /* another request of this function still pending: both were queued at once */
      var twin = null;
      pending.forEach(function (p) { if (!twin && p.cb === cb) twin = { self: me.seq, other: p.seq }; });
      record(cb, ts, twin);
      if (st.fail) return;
      return cb(ts);
    });
    pending.set(id, me);
    return id;
  };
  if (nativeCancel) win.cancelAnimationFrame = function (id) { pending.delete(id); return nativeCancel(id); };
  var api = {
    state: st,
    report: function () {
      var d = []; for (var i = 1; i < st.stamps.length; i++) d.push(st.stamps[i] - st.stamps[i - 1]);
      var s = d.slice().sort(function (a, b) { return a - b; });
      return { frames: st.frames, pending: pending.size, done: st.done, fail: st.fail, steady: st.steady, callbacks: callbacks,
        maxPerFrame: st.counts.reduce(function (a, b) { return Math.max(a, b); }, 0),
        medianFrameMs: s.length ? +s[Math.floor(s.length / 2)].toFixed(2) : null, deltas: d.length };
    }
  };
  /* a frame closes when the next one starts, so report() counts closed frames only */
  win.__qaProbe = api;
  return api;
}
if (typeof module !== 'undefined' && module.exports) module.exports = { installLoopProbe: installLoopProbe };
