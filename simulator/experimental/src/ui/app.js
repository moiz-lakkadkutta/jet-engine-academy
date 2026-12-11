/* Experimental engines lab · page logic */
(function () {
  'use strict';
  var X = window.XThermo, Mo = window.XModels, C = window.XCatalog, S = window.XScene;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var app = $('#app'), KEY = 'xlab-v1';
  var HIGH = { ramjet: 1, scramjet: 1, tbcc: 1, precooled: 1 };
  var CORR_Q = 50000; // Pa, constant dynamic pressure flight corridor for high-speed engines

  /* ---------------- state ---------------- */
  var st = { id: 'openRotor', params: {}, flight: {}, tab: 'learn', expert: false, theme: null, done: {}, seen: {}, pinned: {}, home: true, corridor: true, ladderM: 0.78, sweepX: {}, sweepY: {} };
  try { var saved = JSON.parse(localStorage.getItem(KEY) || 'null'); if (saved) for (var k in saved) st[k] = saved[k]; } catch (e) {}
  st.home = true;
  function save() { try { var o = {}; ['leverUsed', 'id', 'params', 'flight', 'expert', 'theme', 'done', 'seen', 'pinned', 'corridor', 'ladderM', 'sweepX', 'sweepY'].forEach(function (k) { o[k] = st[k]; }); localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function P(id) { id = id || st.id; var d = C.defaults(id), s = st.params[id] || {}; for (var k in s) if (k in d) d[k] = s[k]; return d; }
  function F(id) { id = id || st.id; var e = C.byId[id], f = {}, s = st.flight[id] || {}; for (var k in e.flight) f[k] = e.flight[k]; for (var q in s) f[q] = s[q]; if (HIGH[id] && st.corridor) f.alt = Mo.altForQ(f.M, CORR_Q); return f; }

  /* hash options: #engine=gtf&tab=tune&theme=light&nogl&home=0 */
  var H = {}; (location.hash || '').replace(/^#/, '').split('&').forEach(function (kv) { if (!kv) return; var a = kv.split('='); H[decodeURIComponent(a[0])] = a.length > 1 ? decodeURIComponent(a[1]) : '1'; });
  if (H.engine && C.byId[H.engine]) { st.id = H.engine; st.home = false; }
  if (H.home === '0') st.home = false; if (H.home === '1') st.home = true;
  if (H.tab) st.tab = H.tab;
  if (H.theme) st.theme = H.theme;
  if (H.M && st.id) { st.flight[st.id] = st.flight[st.id] || {}; st.flight[st.id].M = +H.M; }
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches || 'rm' in H;

  /* ---------------- run the physics ---------------- */
  var res = null, cmp = null;
  function run(id, p, f) { try { return Mo.engines[id](p, f); } catch (e) { console.error(e); return { ok: false, error: String(e), warnings: [{ level: 'danger', text: 'The model could not solve this combination: ' + e.message }], extras: [], stations: [], energy: { useful: 0, wake: 0, heat: 1, install: 0, losses: {} } }; } }
  function compute() {
    var id = st.id, p = P(id), f = F(id);
    res = run(id, p, f);
    var cid = C.comparator(id);
    cmp = null;
    if (st.pinned[id]) cmp = { label: 'your pinned design', r: run(id, st.pinned[id].p, f) };
    else if (cid) { var bp = C.defaults(cid); if (p.Freq) bp.Freq = p.Freq; cmp = { label: 'today\'s turbofan', r: run(cid, bp, f) }; }
    return res;
  }

  /* ---------------- formatting ---------------- */
  function fmt(v, d) { if (v == null || !isFinite(v)) return '–'; var a = Math.abs(v); if (d == null) d = a >= 1000 ? 0 : a >= 100 ? 0 : a >= 10 ? 1 : 2; return v.toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pct(v, d) { return fmt(v * 100, d == null ? 1 : d) + ' %'; }
  function dlt(v, ref, better) { // better: 'lower' | 'higher'
    if (ref == null || v == null || !isFinite(v) || !isFinite(ref) || ref === 0) return '';
    var q = v / ref - 1, good = better === 'lower' ? q < -0.0005 : q > 0.0005, bad = better === 'lower' ? q > 0.0005 : q < -0.0005;
    var cls = good ? 'good' : bad ? 'bad' : 'flat', sgn = q > 0 ? '+' : q < 0 ? '−' : '±';
    return '<div class="d ' + cls + '">' + sgn + fmt(Math.abs(q) * 100, 1) + ' %</div>';
  }
  var ICO = {
    warn: '<svg class="ico" viewBox="0 0 24 24"><path d="M12 3l10 18H2zM12 10v5M12 18v.5"/></svg>',
    info: '<svg class="ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
    tick: '<svg class="ico" viewBox="0 0 24 24" style="width:16px;height:16px"><path d="M5 12l5 5 9-10"/></svg>',
    pin: '<svg class="ico" viewBox="0 0 24 24" style="width:16px;height:16px"><path d="M9 4h6l-1 6 4 3H6l4-3zM12 13v7"/></svg>'
  };

  /* ---------------- layout ---------------- */
  var mode = 'wide', W = 0, Hh = 0;
  function layout() {
    W = window.innerWidth; Hh = window.innerHeight;
    var m = W >= 1180 ? 'wide' : W >= 700 ? 'pane' : 'phone';
    if (m !== mode) { mode = m; app.classList.remove('wide', 'pane', 'phone'); app.classList.add(m); renderTabs(); renderTab(); renderInst(); }
    app.classList.add(m);
    var cs = getComputedStyle(app), top = parseFloat(cs.getPropertyValue('--top')) || 60, lw = parseFloat(cs.getPropertyValue('--leftW')) || 392, rw = parseFloat(cs.getPropertyValue('--rightW')) || 356;
    var safe;
    if (st.home) {
      if (mode === 'phone') safe = { x: 0, y: 40, w: W, h: Math.min(300, Hh * 0.36) };
      else safe = { x: W * 0.5, y: top + 6, w: W * 0.48, h: 290 };
    } else if (app.classList.contains('focus') && mode !== 'phone') safe = { x: 16, y: top, w: W - 32, h: Hh - top - 16 };
    else if (mode === 'wide') safe = { x: lw + 32, y: top, w: W - lw - rw - 64, h: Hh - top - 96 };
    else if (mode === 'pane') safe = { x: lw + 24, y: top, w: W - lw - 40, h: Hh - top - 96 };
    else { var sh = app.classList.contains('focus') ? Hh : Math.round(Math.max(250, Math.min(Hh * 0.42, 380))); app.style.setProperty('--stageH', sh + 'px'); safe = { x: 0, y: top - 6, w: W, h: sh - top + 4 }; }
    lastSafe = safe;
    if (S.ready) { S.setSafe(safe, W, Hh); S.frame(); }
    var tag = $('#stageTag'), hint = $('#stageHint'), zb = $('#zoomBtns'), lv = $('#lever'), ei = $('#eicas'), ph = mode === 'phone';
    tag.style.left = (safe.x + 12) + 'px'; tag.style.top = (safe.y + 8) + 'px';
    hint.style.left = (safe.x + 12) + 'px'; hint.style.top = (safe.y + 34) + 'px'; hint.style.display = ph ? 'none' : '';
    var lx = safe.x + safe.w - (ph ? 58 : 76), lh = ph ? safe.h - 70 : Math.min(320, safe.h - 170);
    lv.style.left = lx + 'px'; lv.style.top = (safe.y + (ph ? 44 : 60)) + 'px'; lv.style.height = lh + 'px';
    if (ph) { zb.style.left = (safe.x + 8) + 'px'; zb.style.top = (safe.y + 40) + 'px'; }
    else { zb.style.left = (lx - 50) + 'px'; zb.style.top = (safe.y + 60) + 'px'; }
    ei.style.left = (safe.x + (ph ? 8 : 12)) + 'px'; ei.style.top = ''; ei.style.bottom = (Hh - (safe.y + safe.h) + (ph ? 8 : 10)) + 'px';
    var fb = $('#flyBtn'); fb.style.left = (safe.x + (ph ? 104 : 12)) + 'px'; fb.style.top = (safe.y + (ph ? 40 : 64)) + 'px';
    ei.classList.toggle('cmp', ph || (typeof fly !== 'undefined' && fly.on && safe.w < 900) || safe.w < 640);
    var mi = $('#mission');
    if (fly.on) { if (!ph) { var fr = mode === 'wide' && !app.classList.contains('focus') ? { l: lw + 32, r: rw + 32 } : app.classList.contains('focus') ? { l: 16, r: 16 } : { l: lw + 32, r: 16 }; mi.style.left = fr.l + 'px'; mi.style.right = fr.r + 'px'; mi.style.top = ''; mi.style.bottom = '16px'; ei.style.bottom = (mi.offsetHeight + 28) + 'px'; } else { mi.style.left = '0'; mi.style.right = '0'; mi.style.bottom = ''; mi.style.top = (safe.y + safe.h + 4) + 'px'; } }
    tag.style.display = zb.style.display = st.home ? 'none' : '';
    if (!S.ready) drawFlat();
  }
  var lastSafe = null;

  /* ---------------- header + tabs ---------------- */
  var TABS = [['learn', 'Learn'], ['tune', 'Tune'], ['numbers', 'Numbers'], ['challenge', 'Goals']];
  function tabsFor() { return mode === 'wide' ? TABS.filter(function (t) { return t[0] !== 'numbers'; }) : TABS; }
  function renderHead() {
    var e = C.byId[st.id], s = C.STATUS[e.status];
    $('#ehead').innerHTML = '<div class="meta"><span class="chip st-' + s.tone + '" title="' + esc(s.help) + '"><span class="dotc" style="background:currentColor"></span>' + s.label + '</span><span class="chip">' + esc(e.group) + '</span></div>' +
      '<h2>' + esc(e.name) + '</h2><p>' + esc(e.short) + '</p>';
    var tag = $('#stageTag'), f = F();
    tag.innerHTML = '<span class="dotc" style="background:' + e.color + '"></span><b>' + esc(e.name) + '</b> · Mach ' + fmt(f.M, 2) + ' · ' + fmt(f.alt / 1000, 1) + ' km';
  }
  function renderTabs() {
    var tb = tabsFor(); if (!tb.some(function (t) { return t[0] === st.tab; })) st.tab = 'learn';
    var e = C.byId[st.id], nd = e.challenges.filter(function (c, i) { return st.done[st.id + ':' + i]; }).length;
    $('#tabs').innerHTML = tb.map(function (t) { return '<button class="tab" role="tab" id="tab-' + t[0] + '" aria-selected="' + (st.tab === t[0]) + '" aria-controls="tabbody" data-tab="' + t[0] + '">' + t[1] + (t[0] === 'challenge' ? '<span class="badge">' + nd + '/' + e.challenges.length + '</span>' : '') + '</button>'; }).join('');
  }
  $('#tabs').addEventListener('click', function (ev) { var b = ev.target.closest('.tab'); if (!b) return; st.tab = b.dataset.tab; renderTabs(); renderTab(); $('#leftScroll').scrollTop = 0; });
  $('#tabs').addEventListener('keydown', function (ev) { if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft') return; var tb = tabsFor(), i = tb.findIndex(function (t) { return t[0] === st.tab; }); i = (i + (ev.key === 'ArrowRight' ? 1 : tb.length - 1)) % tb.length; st.tab = tb[i][0]; renderTabs(); renderTab(); $('#tab-' + st.tab).focus(); });

  /* ---------------- controls ---------------- */
  function ctlHTML(q, val, idp) {
    var id = (idp || 'c') + '-' + q.key, help = q.help ? '<div class="help">' + esc(q.help) + '</div>' : '';
    if (q.type === 'toggle') return '<div class="ctl"><button class="tgl" role="switch" aria-checked="' + !!val + '" data-k="' + q.key + '" id="' + id + '"><span>' + esc(q.label) + '</span><span class="sw"></span></button>' + help + '</div>';
    if (q.type === 'choice') return '<div class="ctl"><label id="' + id + '-l">' + esc(q.label) + '</label><div class="seg" role="group" aria-labelledby="' + id + '-l">' + q.options.map(function (o) { return '<button data-k="' + q.key + '" data-v="' + o[0] + '" aria-pressed="' + (val === o[0]) + '">' + esc(o[1]) + '</button>'; }).join('') + '</div>' + help + '</div>';
    var v = q.scale ? val / q.scale : val, fill = (v - q.min) / (q.max - q.min) * 100;
    return '<div class="ctl"><div class="row"><label for="' + id + '">' + esc(q.label) + '</label><output id="' + id + '-o">' + fmtCtl(q, v) + '</output></div>' +
      '<input type="range" id="' + id + '" data-k="' + q.key + '" min="' + q.min + '" max="' + q.max + '" step="' + q.step + '" value="' + v + '" style="--fill:' + fill + '%">' + help + '</div>';
  }
  function fmtCtl(q, v) { var d = q.step >= 1 ? 0 : q.step >= 0.1 ? 1 : q.step >= 0.01 ? 2 : 3; return fmt(v, d) + (q.unit ? ' ' + q.unit : ''); }
  function setParam(k, v) {
    var e = C.byId[st.id], q = e.params.filter(function (x) { return x.key === k; })[0];
    st.params[st.id] = st.params[st.id] || {}; st.params[st.id][k] = q && q.scale && typeof v === 'number' ? v * q.scale : v;
    schedule();
  }
  function onInput(ev) {
    var t = ev.target;
    if (t.matches('input[type=range][data-k]')) {
      var k = t.dataset.k, v = +t.value, isF = t.dataset.f;
      t.style.setProperty('--fill', ((v - t.min) / (t.max - t.min) * 100) + '%');
      if (isF) { setFlight(k, v); return; }
      var q = C.byId[st.id].params.filter(function (x) { return x.key === k; })[0];
      document.querySelectorAll('input[data-k="' + k + '"]:not([data-f])').forEach(function (o) { if (o !== t) { o.value = v; o.style.setProperty('--fill', t.style.getPropertyValue('--fill')); } });
      document.querySelectorAll('output[id$="-' + k + '-o"]').forEach(function (o) { o.textContent = fmtCtl(q, v); });
      setParam(k, v);
    }
  }
  function onClick(ev) {
    var b = ev.target.closest('.tgl[data-k], .seg button[data-k], [data-act]'); if (!b) return;
    if (b.dataset.act) { act(b.dataset.act, b); return; }
    var k = b.dataset.k;
    if (b.classList.contains('tgl')) { var nv = b.getAttribute('aria-checked') !== 'true'; document.querySelectorAll('.tgl[data-k="' + k + '"]').forEach(function (o) { o.setAttribute('aria-checked', nv); }); if (b.dataset.f) { setFlight(k, nv); return; } setParam(k, nv); }
    else { var v = b.dataset.v; document.querySelectorAll('.seg button[data-k="' + k + '"]').forEach(function (o) { o.setAttribute('aria-pressed', o.dataset.v === v); }); setParam(k, v); }
  }
  document.addEventListener('input', onInput);
  document.addEventListener('click', onClick);

  function act(a, el) {
    if (a === 'reset') { delete st.params[st.id]; delete st.flight[st.id]; renderAll(true); toast('Back to the starting design.'); }
    else if (a === 'expert') { st.expert = !st.expert; renderTab(); }
    else if (a === 'pin') { st.pinned[st.id] = { p: P() }; save(); compute(); renderInst(); renderLive(); toast('Pinned. Changes are now compared with this design.'); }
    else if (a === 'unpin') { delete st.pinned[st.id]; save(); compute(); renderInst(); renderLive(); }
    else if (a === 'open') { go(el.dataset.id); }
    else if (a === 'tab') { st.tab = el.dataset.tab; renderTabs(); renderTab(); $('#leftScroll').scrollTop = 0; }
    else if (a === 'corridor') { st.corridor = !st.corridor; schedule(); renderFlight(); }
  }

  /* ---------------- flight bar ---------------- */
  function flightHTML(idp) {
    var e = C.byId[st.id], f = F(), r = e.flightRange, hs = HIGH[st.id];
    var mq = { key: 'M', label: 'Flight Mach number', min: r.M[0], max: r.M[1], step: r.M[1] > 3 ? 0.1 : 0.01 };
    var h = '<div class="f"><div class="row"><label for="' + idp + '-M">Mach</label><output>' + fmt(f.M, 2) + '</output></div><input type="range" data-f="1" data-k="M" id="' + idp + '-M" min="' + mq.min + '" max="' + mq.max + '" step="' + mq.step + '" value="' + f.M + '" style="--fill:' + ((f.M - mq.min) / (mq.max - mq.min) * 100) + '%"></div>';
    if (hs && st.corridor) h += '<div class="f"><div class="row"><span>Altitude (corridor)</span><output>' + fmt(f.alt / 1000, 1) + ' km</output></div><button class="btn" data-act="corridor" style="height:32px;margin-top:2px;font-size:14px">Set altitude myself</button></div>';
    else h += '<div class="f"><div class="row"><label for="' + idp + '-alt">Altitude</label><output>' + fmt(f.alt / 1000, 1) + ' km</output></div><input type="range" data-f="1" data-k="alt" id="' + idp + '-alt" min="' + r.alt[0] + '" max="' + r.alt[1] + '" step="100" value="' + f.alt + '" style="--fill:' + ((f.alt - r.alt[0]) / (r.alt[1] - r.alt[0]) * 100) + '%">' + (hs ? '<button class="btn" data-act="corridor" style="height:30px;font-size:14px">Follow the corridor</button>' : '') + '</div>';
    return h;
  }
  function renderFlight() {
    var hs = HIGH[st.id];
    $('#flight').innerHTML = flightHTML('fl') + '<div class="rub">' + (hs ? 'Corridor: constant 50 kPa dynamic pressure' : 'Each point is a freshly sized "rubber" engine') + '</div>';
  }
  function setFlight(k, v) {
    st.flight[st.id] = st.flight[st.id] || {}; st.flight[st.id][k] = v;
    var f = F();
    document.querySelectorAll('input[data-f][data-k="M"]').forEach(function (o) { o.value = f.M; var out = o.parentNode.querySelector('output'); if (out) out.textContent = fmt(f.M, 2); });
    document.querySelectorAll('input[data-f][data-k="alt"]').forEach(function (o) { o.value = f.alt; });
    document.querySelectorAll('#flight output, .flightbox output').forEach(function (o) { var inp = o.parentNode.parentNode.querySelector('input'); if (inp && inp.dataset.k === 'alt') o.textContent = fmt(f.alt / 1000, 1) + ' km'; });
    if (HIGH[st.id] && st.corridor) document.querySelectorAll('#flight .f:nth-child(2) output, .flightbox .f:nth-child(2) output').forEach(function (o) { o.textContent = fmt(f.alt / 1000, 1) + ' km'; });
    schedule();
  }

  /* ---------------- tab bodies ---------------- */
  function primaryKnob(e) { var c = e.params.filter(function (q) { return q.key !== 'Freq' && !q.level; }); return c.filter(function (q) { return !q.type; })[0] || c[0]; }
  function renderTab() {
    var e = C.byId[st.id], p = P(), body = $('#tabbody'), h = '';
    if (st.tab === 'learn') {
      var pk = primaryKnob(e);
      h += '<p class="hook">' + esc(e.hook) + '</p>';
      h += '<div class="analogy"><b>Think of it like this</b>' + esc(e.analogy) + '</div>';
      if (pk) h += '<div class="tryit"><div class="lbl">Try it</div>' + ctlHTML(pk, p[pk.key], 'try').replace(/<div class="help">[\s\S]*?<\/div>/, '') + '<div class="msg" id="trymsg"></div></div>';
      h += '<h3>How it works</h3><ol class="how">' + e.how.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>';
      var s = C.STATUS[e.status];
      h += '<details class="more"><summary>How sure are we?</summary><p class="note"><b>' + s.label + '.</b> ' + esc(s.help) + '</p><p class="note"><b>What this model does and leaves out.</b> ' + esc(e.model) + '</p></details>';
      h += '<details class="more"><summary>Go deeper: sources</summary><ul class="src">' + e.sources.map(function (sr) { return '<li>' + (sr[1] ? '<a href="' + sr[1] + '" target="_blank" rel="noopener">' + esc(sr[0]) + '</a>' : esc(sr[0])) + '</li>'; }).join('') + '</ul></details>';
      h += '<div class="btnrow" style="margin-top:18px"><button class="btn acc" data-act="tab" data-tab="tune">Tune every knob</button><button class="btn" data-act="tab" data-tab="challenge">Take the challenge</button></div>';
    } else if (st.tab === 'tune') {
      if (mode !== 'wide') h += '<div class="flightbox" style="margin-bottom:6px">' + flightHTML('tf').replace(/class="f"/g, 'class="f ctl"') + '</div>';
      var hasExp = e.params.some(function (q) { return q.level; });
      if (hasExp) h += '<div class="lvl"><div class="seg" role="group" aria-label="Which knobs to show"><button data-act="expert" aria-pressed="' + !st.expert + '">Main knobs</button><button data-act="expert" aria-pressed="' + st.expert + '">All knobs</button></div></div>';
      e.params.forEach(function (q) { if (q.level && !st.expert) return; h += ctlHTML(q, p[q.key], 'k'); });
      h += '<div class="btnrow"><button class="btn" data-act="reset">Reset this engine</button>' + (st.pinned[st.id] ? '<button class="btn" data-act="unpin">Unpin</button>' : '<button class="btn" data-act="pin">' + ICO.pin + ' Pin as my baseline</button>') + '</div>';
    } else if (st.tab === 'numbers') {
      h += '<div id="inst2"></div>';
    } else if (st.tab === 'challenge') {
      h += e.challenges.map(function (c, i) { var d = st.done[st.id + ':' + i]; return '<div class="chal' + (d ? ' done' : '') + '" id="chal' + i + '"><div class="tick">' + ICO.tick + '</div><div><p>' + esc(c.text) + '</p><div class="st">' + (d ? 'Done. Nicely found.' : 'Watching your changes…') + '</div></div></div>'; }).join('');
      var nx = nextEngine();
      if (nx) h += '<div class="nextup"><div class="k">Next up</div><div style="font:400 22px/28px var(--f-serif);margin-top:4px">' + esc(nx.name) + '</div><div class="note">' + esc(nx.short) + '</div><button class="btn acc" data-act="open" data-id="' + nx.id + '">Open it</button></div>';
    }
    body.innerHTML = h;
    if (st.tab === 'numbers') renderInst();
    if (st.tab === 'learn') tryMsg();
  }
  function nextEngine() { var L = C.engines, i = L.findIndex(function (e) { return e.id === st.id; }); for (var k = 1; k < L.length; k++) { var e = L[(i + k) % L.length]; if (!st.seen[e.id] && e.id !== 'baseline') return e; } return L[(i + 1) % L.length]; }
  function tsfc(r) { return r.TSFCinst != null ? r.TSFCinst : r.TSFC; }   // fuel per thrust the aircraft actually gets (after nacelle drag and engine weight)
  function tryMsg() {
    var m = $('#trymsg'); if (!m || !res) return; var big = HIGH[st.id];
    var t = big ? 'Specific impulse now: <b>' + fmt(res.Isp, 0) + ' s</b>' : 'Fuel use now: <b>' + fmt(tsfc(res), 2) + ' g/kN/s</b>';
    if (cmp && cmp.r && cmp.r.ok && !big) { var q = tsfc(res) / tsfc(cmp.r) - 1; t += ', ' + (q < 0 ? '<span style="color:var(--ok)">' + fmt(-q * 100, 1) + ' % less</span>' : '<span style="color:var(--bad)">' + fmt(q * 100, 1) + ' % more</span>') + ' than ' + cmp.label + '.'; }
    if (!res.ok) t = '<span style="color:var(--bad)">' + esc((res.warnings[0] || {}).text || 'No thrust here.') + '</span>';
    m.innerHTML = t;
  }

  /* ---------------- instruments ---------------- */
  function tilesFor(r, c) {
    var big = HIGH[st.id], cr = c && c.r && c.r.ok ? c.r : null;
    if (big) return [
      { k: 'Specific impulse', s: 'Isp', v: fmt(r.Isp, 0), u: 's', d: dlt(r.Isp, cr && cr.Isp, 'higher') },
      { k: 'Thrust per kg/s of air', s: 'Thrust/air', v: fmt(r.specThrust, 0), u: 'N·s/kg', d: dlt(r.specThrust, cr && cr.specThrust, 'higher') },
      { k: 'Overall efficiency', s: 'Efficiency', v: fmt(r.etaO * 100, 1), u: '%', d: dlt(r.etaO, cr && cr.etaO, 'higher') }];
    if (st.id === 'adaptive') return [
      { k: 'Fuel use (TSFC)', s: 'TSFC', v: fmt(tsfc(r), 2), u: 'g/kN/s', d: dlt(tsfc(r), cr && tsfc(cr), 'lower') },
      { k: 'Most thrust available', s: 'Max thrust', v: fmt(r.Fmax / 1000, 1), u: 'kN', d: dlt(r.Fmax, cr && cr.Fmax, 'higher') },
      { k: 'Overall efficiency', s: 'Efficiency', v: fmt(r.etaO * 100, 1), u: '%', d: dlt(r.etaO, cr && cr.etaO, 'higher') }];
    return [
      { k: 'Fuel use (TSFC)', s: 'TSFC', v: fmt(tsfc(r), 2), u: 'g/kN/s', d: dlt(tsfc(r), cr && tsfc(cr), 'lower') },
      { k: 'Fuel burned per hour', s: 'Fuel / hour', v: fmt(r.Wf * 3600, 0), u: 'kg/h', d: dlt(r.Wf, cr && cr.Wf, 'lower') },
      { k: r.elecPower > 0 ? 'Overall efficiency (fuel + battery)' : 'Overall efficiency', s: 'Efficiency', v: fmt(r.etaO * 100, 1), u: '%', d: dlt(r.etaO, cr && cr.etaO, 'higher') }];
  }
  var ECOL = { useful: '#ff4f00', install: '#ffb24d', wake: '#5aa9ff', heat: '#8a6d55', gearbox: '#c8743c', electrical: '#ffd166', 'blade drag and swirl': '#45d0b4', 'fan blade losses': '#45d0b4' };
  var ELAB = { useful: 'Pushes the aircraft along', install: 'Pays for nacelle drag and engine weight', wake: 'Left behind as fast-moving wake', heat: 'Leaves as heat out of the back', gearbox: 'Gearbox heat', electrical: 'Electrical losses', 'blade drag and swirl': 'Blade drag and swirl', 'fan blade losses': 'Fan blade losses' };
  function instHTML() {
    var r = res, c = cmp; if (!r) return '';
    var h = '<div class="tiles">' + tilesFor(r, c).map(function (t) { return '<div class="tile"><div class="k">' + t.k + '</div><div class="v">' + t.v + '</div><div class="u">' + t.u + '</div>' + (t.d || '') + '</div>'; }).join('') + '</div>';
    h += '<div class="cmpline"><span>' + (c && c.r && c.r.ok ? 'Changes compared with ' + c.label + (st.id === 'hydrogen' ? ' (kerosene)' : '') + ', same thrust and flight' : HIGH[st.id] ? 'Higher specific impulse = more thrust per kg of fuel' : '') + '</span>' + (st.pinned[st.id] ? '<button data-act="unpin">Unpin</button>' : '<button data-act="pin">' + 'Pin this design</button>') + '</div>';
    (r.warnings || []).forEach(function (w) { h += '<div class="warn ' + w.level + '">' + (w.level === 'info' ? ICO.info : ICO.warn) + '<span>' + esc(w.text) + '</span></div>'; });
    if (r.ok) {
      // efficiency product
      h += '<div class="card"><h4>Efficiency <small>thermal × propulsive = overall</small></h4><div class="effrow"><div class="cell"><span>' + pct(r.etaTh) + '</span><span class="lab">thermal</span></div><span class="x">×</span><div class="cell"><span>' + pct(r.etaProp) + '</span><span class="lab">propulsive</span></div><span class="x">=</span><div class="cell"><span style="color:var(--p-acc)">' + pct(r.etaO) + '</span><span class="lab">overall</span></div></div>' +
        '<div class="note" style="font-size:14px;line-height:19px;margin-top:6px">Thermal: how much of the energy becomes jet motion. Propulsive: how much of that motion pushes the aircraft.</div></div>';
      // energy bar
      var E = r.energy || {}, seg = [['useful', E.useful], ['install', E.install], ['wake', E.wake], ['heat', E.heat]];
      for (var k in (E.losses || {})) seg.push([k, E.losses[k]]);
      seg = seg.filter(function (s) { return s[1] > 0.002; });
      h += '<div class="card"><h4>Where the energy goes</h4><div class="ebar" role="img" aria-label="Energy split">' + seg.map(function (s) { return '<i style="width:' + (s[1] * 100) + '%;background:' + (ECOL[s[0]] || '#999') + '"></i>'; }).join('') + '</div><div class="elegend">' + seg.map(function (s) { return '<span><i class="sq" style="background:' + (ECOL[s[0]] || '#999') + '"></i>' + (ELAB[s[0]] || s[0]) + '</span><span>' + fmt(s[1] * 100, 0) + ' %</span>'; }).join('') + '</div></div>';
      // along the engine
      var sts = (r.stations || []).filter(function (s) { return isFinite(s.Tt); }), Tmax = Math.max.apply(null, sts.map(function (s) { return s.Tt; }).concat([400]));
      h += '<div class="card"><h4>Along the engine <small>temperature · pressure</small></h4><div style="display:grid;gap:5px">' + sts.map(function (s) {
        return '<div style="display:grid;grid-template-columns:minmax(0,1fr) 92px;gap:8px;align-items:center;font-size:14px;line-height:18px"><div style="min-width:0"><div style="color:var(--p-ink-2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(s.name) + '</div><div style="height:7px;border-radius:4px;margin-top:3px;width:' + Math.max(3, s.Tt / Tmax * 100) + '%;background:' + S.tcss(s.Tt) + '"></div></div><div style="font-family:var(--f-mono);text-align:right;white-space:nowrap">' + fmt(s.Tt, 0) + ' K<br><span style="color:var(--p-ink-3)">' + fmt(s.Pt / 1e5, s.Pt > 1e6 ? 0 : 2) + ' bar</span></div></div>';
      }).join('') + '</div></div>';
      // explore sweep
      h += '<div class="card" id="sweepCard"><h4>Explore <small>the whole curve</small></h4>' + sweepControls() + '<div id="sweepPlot" style="min-height:170px"></div></div>';
      // extras
      if (r.extras && r.extras.length) h += '<div class="card"><h4>Inside this engine</h4><div class="extras">' + r.extras.map(function (x) { return '<div class="ex"><span class="l">' + esc(x.label) + '</span><span class="v">' + (typeof x.value === 'number' ? fmt(x.value, x.d) : esc(x.value)) + (x.unit ? ' ' + esc(x.unit) : '') + '</span>' + (x.note ? '<span class="n">' + esc(x.note) + '</span>' : '') + '</div>'; }).join('') + '</div></div>';
    }
    return h;
  }
  function renderInst() {
    var tgt = mode === 'wide' ? $('#inst') : $('#inst2'); if (!tgt) return;
    if (mode !== 'wide') $('#inst').innerHTML = '';
    var sc = tgt.closest('.scroll'), keep = sc ? sc.scrollTop : 0;
    tgt.innerHTML = instHTML(); if (sc) sc.scrollTop = keep;
    sweepSoon();
  }
  function renderLive() {
    var l = $('#live'); if (!res || mode === 'wide') { l.innerHTML = ''; return; }
    var t = tilesFor(res, cmp);
    l.innerHTML = t.map(function (x) { return '<div class="lv"><div class="k">' + (x.s || x.k) + '</div><div class="v">' + x.v + ' <span style="font:400 14px var(--f-ui);color:var(--p-ink-3)">' + x.u + '</span></div>' + (x.d ? x.d.replace('class="d', 'class="d') : '') + '</div>'; }).join('');
  }

  /* ---------------- explore sweep ---------------- */
  function sweepVars() {
    var e = C.byId[st.id], xs = [['M', 'Flight Mach number']];
    e.params.forEach(function (q) { if (q.type || q.key === 'Freq') return; xs.push([q.key, q.label]); });
    var ys = HIGH[st.id] ? [['Isp', 'Specific impulse (s)'], ['specThrust', 'Thrust per kg/s of air'], ['etaO', 'Overall efficiency']] : [['TSFCinst', 'Fuel use (TSFC)'], ['etaO', 'Overall efficiency'], ['etaProp', 'Propulsive efficiency'], ['etaTh', 'Thermal efficiency'], ['TSFC', 'Fuel use, engine alone']];
    return { xs: xs, ys: ys };
  }
  function sweepControls() {
    var v = sweepVars(), sx = st.sweepX[st.id] || (primaryKnob(C.byId[st.id]) || {}).key || 'M', sy = st.sweepY[st.id] || v.ys[0][0];
    if (!v.xs.some(function (x) { return x[0] === sx; })) sx = 'M';
    return '<div class="sel"><label for="swx">Change</label><select id="swx">' + v.xs.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === sx ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select><label for="swy">and watch</label><select id="swy">' + v.ys.map(function (y) { return '<option value="' + y[0] + '"' + (y[0] === sy ? ' selected' : '') + '>' + esc(y[1]) + '</option>'; }).join('') + '</select></div>';
  }
  document.addEventListener('change', function (ev) { if (ev.target.id === 'swx') { st.sweepX[st.id] = ev.target.value; sweepSoon(0); save(); } if (ev.target.id === 'swy') { st.sweepY[st.id] = ev.target.value; sweepSoon(0); save(); } });
  var swT = 0, swToken = 0;
  function sweepSoon(ms) { clearTimeout(swT); swT = setTimeout(sweep, ms == null ? 260 : ms); }
  function sweep() {
    var el = $('#sweepPlot'); if (!el) return;
    var sx = $('#swx').value, sy = $('#swy').value, e = C.byId[st.id], p = P(), f = F(), xs = [], N = 26, tok = ++swToken;
    var q = e.params.filter(function (z) { return z.key === sx; })[0], lo, hi, cur;
    if (sx === 'M') { lo = e.flightRange.M[0]; hi = e.flightRange.M[1]; cur = f.M; if (HIGH[st.id]) lo = Math.max(lo, e.id === 'scramjet' ? 4 : 0.5); }
    else { lo = q.min; hi = q.max; cur = q.scale ? p[sx] / q.scale : p[sx]; }
    for (var i = 0; i < N; i++) xs.push(lo + (hi - lo) * i / (N - 1));
    var pts = [], i2 = 0;
    (function chunk() {
      if (tok !== swToken) return; var t0 = performance.now();
      while (i2 < N && performance.now() - t0 < 12) {
        var x = xs[i2++], pp = {}, ff = {}; for (var a in p) pp[a] = p[a]; for (var b in f) ff[b] = f[b];
        if (sx === 'M') { ff.M = x; if (HIGH[st.id] && st.corridor) ff.alt = Mo.altForQ(x, CORR_Q); } else pp[sx] = q.scale ? x * q.scale : x;
        var r = run(st.id, pp, ff), y = r && r.ok ? r[sy] : null; if (y != null && /^eta/.test(sy)) y *= 100;
        pts.push([x, y != null && isFinite(y) ? y : null]);
      }
      if (i2 < N) { setTimeout(chunk, 0); return; }
      var ycur = res && res.ok ? res[sy] : null; if (ycur != null && /^eta/.test(sy)) ycur *= 100;
      el.innerHTML = lineChart(pts, cur, ycur, (q ? q.unit : ''), sy);
    })();
  }
  function lineChart(pts, xc, yc, xu, sy) {
    var w = 320, h = 170, l = 46, rpad = 10, t = 10, b = 30, good = pts.filter(function (p) { return p[1] != null; });
    if (good.length < 2) return '<div class="note" style="padding:20px 0">Not enough valid points to draw here: this engine stops working over most of that range.</div>';
    var x0 = pts[0][0], x1 = pts[pts.length - 1][0], ys = good.map(function (p) { return p[1]; }); if (yc != null) ys.push(yc);
    var y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys), pad = (y1 - y0) * 0.12 || Math.abs(y1) * 0.05 || 1; y0 -= pad; y1 += pad;
    var X_ = function (x) { return l + (x - x0) / (x1 - x0 || 1) * (w - l - rpad); }, Y_ = function (y) { return t + (1 - (y - y0) / (y1 - y0)) * (h - t - b); };
    var d = '', pen = false; pts.forEach(function (p) { if (p[1] == null) { pen = false; return; } d += (pen ? 'L' : 'M') + X_(p[0]).toFixed(1) + ' ' + Y_(p[1]).toFixed(1); pen = true; });
    var dd = function (v) { var a = Math.abs(v); return a >= 100 ? 0 : a >= 10 ? 1 : 2; };
    var best = good.reduce(function (a, p) { var lower = /TSFC/.test(sy); return a == null || (lower ? p[1] < a[1] : p[1] > a[1]) ? p : a; }, null);
    var s = '<svg class="chart" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Line chart">';
    s += '<line class="ax" x1="' + l + '" y1="' + (h - b) + '" x2="' + (w - rpad) + '" y2="' + (h - b) + '"/><line class="ax" x1="' + l + '" y1="' + t + '" x2="' + l + '" y2="' + (h - b) + '"/>';
    s += '<text x="' + (l - 6) + '" y="' + (Y_(y1 - pad) + 5) + '" text-anchor="end">' + fmt(y1 - pad, dd(y1)) + '</text><text x="' + (l - 6) + '" y="' + (Y_(y0 + pad) + 5) + '" text-anchor="end">' + fmt(y0 + pad, dd(y0)) + '</text>';
    s += '<text x="' + l + '" y="' + (h - 8) + '">' + fmt(x0, dd(x0)) + '</text><text x="' + (w - rpad) + '" y="' + (h - 8) + '" text-anchor="end">' + fmt(x1, dd(x1)) + (xu ? ' ' + esc(xu) : '') + '</text>';
    if (best) s += '<circle cx="' + X_(best[0]) + '" cy="' + Y_(best[1]) + '" r="4" fill="none" stroke="var(--ok)" stroke-width="2"/><text x="' + Math.min(w - 60, Math.max(l + 30, X_(best[0]))) + '" y="' + Math.max(t + 12, Y_(best[1]) - 9) + '" text-anchor="middle" style="fill:var(--ok)">best</text>';
    s += '<path class="ln" d="' + d + '"/>';
    if (xc != null && yc != null && isFinite(yc)) s += '<line x1="' + X_(xc) + '" x2="' + X_(xc) + '" y1="' + t + '" y2="' + (h - b) + '" stroke="var(--accent)" stroke-dasharray="3 3" opacity=".6"/><circle class="pt" cx="' + X_(xc) + '" cy="' + Y_(yc) + '" r="6"/><text x="' + Math.min(w - 40, X_(xc) + 8) + '" y="' + (h - b - 6) + '" style="fill:var(--p-acc)">you</text>';
    return s + '</svg>';
  }

  /* ---------------- challenges ---------------- */
  function checkChallenges() {
    var e = C.byId[st.id], p = P(), any = false;
    e.challenges.forEach(function (c, i) {
      var key = st.id + ':' + i; if (st.done[key] || !res || !res.ok) return;
      var ok = false; try { ok = !!c.check(res, p, cmp && cmp.r && cmp.r.ok ? cmp.r : null); } catch (er) {}
      if (ok) { st.done[key] = true; any = true; toast('Challenge done: ' + c.text.split('.')[0] + '.'); }
    });
    if (any) { save(); renderTabs(); if (st.tab === 'challenge') renderTab(); }
  }
  var tT = 0; function toast(m) { var t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tT); tT = setTimeout(function () { t.classList.remove('on'); }, 3200); }

  /* ---------------- update cycle ---------------- */
  var schT = 0, lastGeoKey = '';
  function schedule() { clearTimeout(schT); schT = setTimeout(update, 40); }
  function update(first) {
    if (fly.on) stopFly();
    compute(); save();
    renderHead(); renderLive();
    if (mode === 'wide' || st.tab === 'numbers') renderInst(); else sweepSoon();
    tryMsg(); checkChallenges();
    show3D(!!first);
    refreshLive();
  }
  function show3D(reframe) {
    if (S.ready) S.show(st.id, res, P(), F(), !reframe);
    else drawFlat();
  }
  function renderAll(reframe) { renderHead(); renderTabs(); renderTab(); renderFlight(); update(reframe); }
  function go(id) {
    if (fly.on) stopFly(); closeHot(); st.id = id; st.home = false; st.seen[id] = true; st.tab = 'learn'; app.classList.remove('home');
    try { history.replaceState(null, '', '#engine=' + id); } catch (e) {}
    layout(); renderAll(true); save();
    var l = $('#leftScroll'); if (l) l.scrollTop = 0;
  }

  /* ---------------- immersive stage: power lever, spool, gauges, hotspots, sound, focus ---------------- */
  var FAM = { baseline: 1, gtf: 1, hybrid: 1, bli: 1, hydrogen: 1, icr: 1, detonation: 1 };
  var lev = 1, spool = 1, liveRes = null, liveAt = -1, liveT = 0, spRaf = 0, spLast = 0;
  function powerOK(id) { return id !== 'turboelectric'; }
  function runLive(th) {
    var id = st.id, p = P(), f = F(), q, k, g = res && res.geo || {};
    if (!res || !res.ok) return res;
    if (th >= 0.999) return res;
    if (FAM[id]) { f.part = { W: g.Wtot, D: g.fanD, Pt: g.Pt0, Tt: g.Tt0, thr: th }; return run(id, p, f); }
    if (id === 'openRotor') { f.part = { k: g.k, Pt: g.Pt0, Tt: g.Tt0, thr: th }; return run(id, p, f); }
    q = {}; for (k in p) q[k] = p[k];
    if (id === 'adaptive') q.Freq = (p.Freq || 25000) * (0.25 + 0.75 * th);
    else if (id === 'scramjet') q.phi = Math.max(0.2, p.phi * (0.25 + 0.75 * th));
    else q.throttle = th;
    return run(id, q, f);
  }
  function spoolOf(th) { return 0.55 + 0.45 * th; } // same law as the model's part-power speed
  function setLever(v, instant) {
    lev = Math.max(0, Math.min(1, v)); var el = $('#lever');
    el.style.setProperty('--lv', (lev * 100) + '%'); el.setAttribute('aria-valuenow', Math.round(lev * 100)); el.setAttribute('aria-valuetext', Math.round(lev * 100) + ' % power' + (lev === 1 ? ', the design point' : lev === 0 ? ', idle' : ''));
    $('#levPct').textContent = Math.round(lev * 100);
    if (instant || reduced) spool = lev;
    spinUp(); sound.set();
  }
  function spinUp() { if (!spRaf) { spLast = performance.now(); spRaf = requestAnimationFrame(spTick); } }
  function spTick(now) {
    spRaf = 0; var dt = Math.min(0.1, (now - spLast) / 1000); spLast = now;
    var tau = lev > spool ? 1.5 : 0.8; spool += (lev - spool) * (1 - Math.exp(-dt / tau)); if (Math.abs(lev - spool) < 0.002) spool = lev;
    if (S.ready) S.setPower(spool);
    if (!fly.on && Math.abs(spool - liveAt) > 0.003 && now - liveT > 80) { liveT = now; liveAt = spool; liveRes = runLive(spool); renderEicas(); }
    sound.tick();
    if (spool !== lev || liveAt !== spool) spRaf = requestAnimationFrame(spTick);
  }
  function refreshLive() { $('#lever').classList.toggle('coach', !st.leverUsed); liveAt = -1; liveRes = null; if (!powerOK(st.id)) { lev = spool = 1; } var lv = $('#lever'); lv.hidden = !powerOK(st.id); $('#flyBtn').hidden = !FLYOK[st.id]; liveRes = runLive(spool); liveAt = spool; if (S.ready) S.setPower(spool); renderEicas(); }
  // lever input: drag, click, wheel, keys
  (function () {
    var el = $('#lever'), tr = el.querySelector('.track');
    function fromY(y) { var b = tr.getBoundingClientRect(); return 1 - (y - b.top) / b.height; }
    el.addEventListener('pointerdown', function (e) { coachDone(); el.setPointerCapture(e.pointerId); el.classList.add('drag'); setLever(fromY(e.clientY)); hideHint(); });
    el.addEventListener('pointermove', function (e) { if (el.classList.contains('drag')) setLever(fromY(e.clientY)); });
    el.addEventListener('pointerup', function () { el.classList.remove('drag'); if (lev > 0.97) setLever(1); });
    el.addEventListener('wheel', function (e) { e.preventDefault(); setLever(lev - Math.sign(e.deltaY) * 0.05); }, { passive: false });
    el.addEventListener('keydown', function (e) { coachDone(); var d = { ArrowUp: 0.05, ArrowRight: 0.05, ArrowDown: -0.05, ArrowLeft: -0.05, PageUp: 0.2, PageDown: -0.2 }[e.key]; if (e.key === 'Home') { setLever(0); e.preventDefault(); } else if (e.key === 'End') { setLever(1); e.preventDefault(); } else if (d) { setLever(lev + d); e.preventDefault(); } });
  })();
  function coachDone() { if (!st.leverUsed) { st.leverUsed = true; $('#lever').classList.remove('coach'); save(); } }
  function hideHint() { $('#stageHint').style.opacity = 0; }

  // gauges
  function arc(v, max, amber, col) {
    var a0 = -210, a1 = 30, u = Math.max(0, Math.min(1, v / max)), cx = 42, cy = 40, R = 32;
    function pt(a) { var r = a * Math.PI / 180; return (cx + R * Math.cos(r)).toFixed(1) + ' ' + (cy + R * Math.sin(r)).toFixed(1); }
    function path(f0, f1) { var x0 = a0 + (a1 - a0) * f0, x1 = a0 + (a1 - a0) * f1; return 'M' + pt(x0) + 'A' + R + ' ' + R + ' 0 ' + (x1 - x0 > 180 ? 1 : 0) + ' 1 ' + pt(x1); }
    var s = '<svg viewBox="0 0 84 56" aria-hidden="true"><path d="' + path(0, 1) + '" fill="none" stroke="#f4f1ea26" stroke-width="6" stroke-linecap="round"/>';
    if (amber != null && amber < max) s += '<path d="' + path(Math.min(1, amber / max), 1) + '" fill="none" stroke="#ffb24d" stroke-width="6" opacity=".5"/>';
    s += '<path d="' + path(0, Math.max(0.005, u)) + '" fill="none" stroke="' + col + '" stroke-width="6" stroke-linecap="round"/>';
    var na = (a0 + (a1 - a0) * u) * Math.PI / 180; s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + (R - 9) * Math.cos(na)).toFixed(1) + '" y2="' + (cy + (R - 9) * Math.sin(na)).toFixed(1) + '" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/><circle cx="' + cx + '" cy="' + cy + '" r="3.5" fill="#fff"/></svg>';
    return s;
  }
  function stTt(r, ids) { if (!r || !r.stations) return null; for (var j = 0; j < ids.length; j++) for (var i = 0; i < r.stations.length; i++) if (r.stations[i].id === ids[j]) return r.stations[i].Tt; return null; }
  function renderEicas() {
    var el = $('#eicas'); if (st.home) return;
    var r = liveRes || res; if (!r) { el.innerHTML = ''; return; }
    if (!r.ok) { el.innerHTML = '<div class="g dg"><div class="k">Engine</div><div class="v" style="color:#ff6b6b">Cannot run here</div></div>'; return; }
    var hs = HIGH[st.id], spin = !hs || st.id === 'tbcc' || st.id === 'precooled', egtIds = hs ? ['5', '4'] : ['5'], egt = stTt(r, egtIds), egtD = stTt(res, egtIds) || egt || 1000;
    var egtMax = Math.ceil(egtD * 1.3 / 100) * 100, n1 = spoolOf(spool) * 100;
    var h = '';
    if (spin && powerOK(st.id)) h += '<div class="g">' + arc(n1, 110, 100, '#45d0b4') + '<div class="v"><span class="p">N1 </span>' + fmt(n1, 1) + ' %</div><div class="k">Fan speed N1</div></div>';
    if (egt) h += '<div class="g">' + arc(egt, egtMax, egtD * 1.04, S.tcss(egt)) + '<div class="v"><span class="p">' + (hs && !stTt(r, ['5']) ? 'Burner ' : 'EGT ') + '</span>' + fmt(egt, 0) + ' K</div><div class="k">' + (hs && !stTt(r, ['5']) ? 'Burner exit' : 'Exhaust gas temp') + '</div></div>';
    if (hs) h += '<div class="g dg"><div class="k">Specific impulse</div><div class="v">' + fmt(r.Isp, 0) + ' s</div><div class="k">Thrust per kg/s of air</div><div class="v">' + fmt(r.specThrust, 0) + ' N·s/kg</div></div>';
    else { var Fn = r.Finst != null ? r.Finst : r.F; h += '<div class="g dg"><div class="k">Thrust</div><div class="v">' + fmt(Fn / 1000, 1) + ' kN</div><div class="k">Fuel flow</div><div class="v">' + fmt(r.Wf * 3600, 0) + ' kg/h</div></div>'; }
    if (powerOK(st.id) && spool < 0.995 && !hs && !fly.on) h += '<div class="note">Part power: same engine, slower spool. Fuel per kN rises at low power.</div>';
    el.innerHTML = h;
  }

  // hotspots inside the cutaway, live at the current power
  var HOTX = {
    '2': 'Air arrives at the fan, already a little warmer and higher in pressure from being rammed in by the flight speed.',
    '3': 'The hottest, densest air before the fire. Squeezing harder raises efficiency, but the last compressor blades must survive this temperature.',
    '4': 'Fuel burns here. This is the hottest gas in the engine, hotter than the turbine metal can stand without film cooling.',
    '5': 'After the turbines have taken the work they need. What heat is left leaves with the exhaust, which is the biggest loss in the engine.'
  }, openHot = null;
  function stationOf(r, id) { if (!r || !r.stations) return null; for (var i = 0; i < r.stations.length; i++) if (r.stations[i].id === id) return r.stations[i]; return null; }
  function placeHots() {
    var box = $('#hots'); if (st.home || !S.ready) { if (box.innerHTML) box.innerHTML = ''; return; }
    var tags = S.tagPos(W, Hh), r = liveRes || res, s = lastSafe || { x: 0, y: 0, w: W, h: Hh };
    if (box.dataset.id !== st.id || box.children.length !== tags.length) { box.dataset.id = st.id; box.innerHTML = tags.map(function (t) { return '<button data-hot="' + t.id + '" aria-expanded="false"><i></i><span></span></button>'; }).join(''); }
    tags.forEach(function (t, i) {
      var b = box.children[i], sn = stationOf(r, t.id), inside = t.vis && t.x > s.x + 20 && t.x < s.x + s.w - (mode === "phone" ? 90 : 160) && t.y > s.y + 30 && t.y < s.y + s.h - 20;
      b.style.left = t.x + 'px'; b.style.top = t.y + 'px'; b.style.opacity = inside && sn ? 1 : 0; b.style.pointerEvents = inside && sn ? 'auto' : 'none';
      if (sn) { var lbl = fmt(sn.Tt, 0) + ' K'; if (b.lastChild.textContent !== lbl) { b.lastChild.textContent = lbl; b.firstChild.style.color = S.tcss(sn.Tt); } b.setAttribute('aria-label', t.label + ': ' + lbl); }
    });
    // keep the labels from sitting on top of each other: push later ones down
    var placed = [];
    Array.prototype.forEach.call(box.children, function (b) {
      if (b.style.opacity === '0') return; var x = parseFloat(b.style.left), y = parseFloat(b.style.top), w = b.offsetWidth || 90;
      for (var k = 0; k < 4; k++) { var hit = placed.some(function (q) { return Math.abs(q.x - x) < (q.w + w) / 2 + 4 && Math.abs(q.y - y) < 34; }); if (!hit) break; y -= 36; }
      b.style.top = y + 'px'; placed.push({ x: x, y: y, w: w });
    });
    if (openHot) showHot(openHot, true);
  }
  function showHot(id, keep) {
    var card = $('#hotcard'), btn = $('#hots [data-hot="' + id + '"]'), r = liveRes || res, sn = stationOf(r, id);
    if (!btn || !sn) { card.hidden = true; openHot = null; return; }
    var tg = S.tagPos(W, Hh).filter(function (t) { return t.id === id; })[0];
    if (!keep || card.dataset.v !== id + fmt(sn.Tt, 0)) {
      card.dataset.v = id + fmt(sn.Tt, 0);
      card.innerHTML = '<button aria-label="Close" data-close="1"><svg class="ico" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h4>' + esc(tg ? tg.label : sn.name) + '</h4><div class="nums"><span style="color:' + S.tcss(sn.Tt) + '">' + fmt(sn.Tt, 0) + ' K</span><span>' + fmt(sn.Pt / 1e5, 1) + ' bar</span></div><p>' + esc(HOTX[id] || sn.name) + '</p>';
    }
    var sf = lastSafe || { x: 0, y: 0, w: W, h: Hh }, bx = parseFloat(btn.style.left), by = parseFloat(btn.style.top);
    var x = Math.min(sf.x + sf.w - 290, Math.max(sf.x + 8, bx + 24)), y = Math.min(sf.y + sf.h - card.offsetHeight - 8, Math.max(sf.y + 8, by + 22));
    if (mode === 'phone') { x = 8; y = Math.max(8, sf.y + sf.h - card.offsetHeight - 8); card.style.width = (W - 16) + 'px'; } else card.style.width = '';
    card.style.left = x + 'px'; card.style.top = y + 'px'; card.hidden = false;
    document.querySelectorAll('#hots button').forEach(function (b) { b.setAttribute('aria-expanded', b.dataset.hot === id); });
    openHot = id;
  }
  $('#hots').addEventListener('click', function (e) { var b = e.target.closest('[data-hot]'); if (!b) return; if (openHot === b.dataset.hot) { closeHot(); } else showHot(b.dataset.hot); });
  $('#hotcard').addEventListener('click', function (e) { if (e.target.closest('[data-close]')) closeHot(); });
  function closeHot() { $('#hotcard').hidden = true; openHot = null; document.querySelectorAll('#hots button').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); }); }

  // engine sound: synthesised (noise for the jet roar, a tone for the fan blade-passing whine); off until asked for
  var sound = (function () {
    var ctx = null, on = false, g, nf, tone, tf, whine, wg;
    function build() {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
      ctx = new AC(); g = ctx.createGain(); g.gain.value = 0; g.connect(ctx.destination);
      var len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0), last = 0;
      for (var i = 0; i < len; i++) { var w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
      var n = ctx.createBufferSource(); n.buffer = buf; n.loop = true; nf = ctx.createBiquadFilter(); nf.type = 'lowpass'; nf.frequency.value = 500; n.connect(nf); nf.connect(g); n.start();
      tone = ctx.createOscillator(); tone.type = 'sawtooth'; tf = ctx.createBiquadFilter(); tf.type = 'bandpass'; tf.Q.value = 6; var tg = ctx.createGain(); tg.gain.value = 0.05; tone.connect(tf); tf.connect(tg); tg.connect(g); tone.start();
      whine = ctx.createOscillator(); whine.type = 'sine'; wg = ctx.createGain(); wg.gain.value = 0.012; whine.connect(wg); wg.connect(g); whine.start();
      return true;
    }
    function set() {
      if (!ctx || !on) return; var s = spoolOf(spool), t = ctx.currentTime, hs = HIGH[st.id];
      nf.frequency.setTargetAtTime(300 + 1400 * spool, t, 0.1);
      tone.frequency.setTargetAtTime(hs ? 40 : 90 + 260 * s, t, 0.1); tf.frequency.setTargetAtTime(hs ? 60 : 120 + 320 * s, t, 0.1);
      whine.frequency.setTargetAtTime(hs ? 30 : 1500 + 2600 * s, t, 0.1); wg.gain.setTargetAtTime(hs || st.id === 'ramjet' ? 0 : 0.01 * s, t, 0.1);
      g.gain.setTargetAtTime(0.05 + 0.2 * spool, t, 0.15);
    }
    function toggle() {
      if (!ctx && !build()) { toast('Sound is not available in this browser.'); return; }
      on = !on; if (on) { if (ctx.resume) ctx.resume(); set(); } else g.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
      $('#soundBtn').setAttribute('aria-pressed', on);
    }
    function mute() { if (ctx && on) g.gain.setTargetAtTime(0, ctx.currentTime, 0.05); }
    return { toggle: toggle, set: set, tick: set, mute: mute, get on() { return on; } };
  })();
  $('#soundBtn').addEventListener('click', function () { sound.toggle(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) sound.mute(); else sound.set(); });

  // focus mode
  function setFocus(v) { app.classList.toggle('focus', v); $('#focusBtn').setAttribute('aria-pressed', v); $('#focusBtn').setAttribute('aria-label', v ? 'Show the panels again (F)' : 'Focus mode: hide the panels (F)'); layout(); if (S.ready) S.frame(); }
  $('#focusBtn').addEventListener('click', function () { setFocus(!app.classList.contains('focus')); });
  document.addEventListener('keydown', function (e) { if (st.home || e.target.closest('input,textarea,[role=slider]:not(#lever)')) return; if ((e.key === 'f' || e.key === 'F') && !e.metaKey && !e.ctrlKey) setFocus(!app.classList.contains('focus')); });
  S.onFrame = placeHots;

  /* ---------------- fly a flight: take-off, climb, cruise, descent, racing today's turbofan on fuel ---------------- */
  // Each engine is sized at top of climb with 25 % thrust margin (as real engines are), then flown at part power:
  // the lever is set by an "autothrottle" to give the thrust each phase needs.  Two engines per aircraft.
  var FLYOK = { baseline: 1, gtf: 1, openRotor: 1, hybrid: 1, bli: 1, hydrogen: 1, icr: 1, detonation: 1 };
  var fly = { on: false, play: false, t: 0, plan: null, raf: 0, last: 0 };
  var HCR = 10668;
  function flightPlan(Fcr) {
    var P_ = [], add = function (ph, tmin, alt, M, need, dsec) { P_.push({ ph: ph, tm: tmin, alt: alt, M: M, need: need, ds: dsec }); };
    add('Take-off', 0, 0, 0.2, 'full', 0); add('Take-off', 2, 450, 0.3, 'full', 4);
    for (var i = 1; i <= 8; i++) { var u = i / 8, alt = 450 + (HCR - 450) * Math.pow(u, 0.8); add('Climb', 2 + 22 * u, alt, 0.3 + 0.48 * u, Fcr * (1.2 + 1.6 * (1 - alt / HCR)), 10 / 8); }
    for (var c = 1; c <= 4; c++) add('Cruise', 24 + 70 * c / 4, HCR, 0.78, Fcr, 10 / 4);
    for (var d = 1; d <= 6; d++) { var v = d / 6; add(d === 6 ? 'Landing' : 'Descent', 94 + 26 * v, HCR * (1 - v), 0.78 - 0.5 * v, 'idle', 8 / 6); }
    var acc = 0; P_.forEach(function (q) { acc += q.ds; q.td = acc; }); return P_;
  }
  function sizeFor(id, Fcr) { var p = P(id); p.Freq = Fcr * 1.25; var d = run(id, p, { alt: HCR, M: 0.78, dT: 0 }); return { p: p, d: d }; }
  function flyPoint(id, sz, q) {
    var g = sz.d.geo || {}, base = { alt: q.alt, M: q.M, dT: 0 }, part = id === 'openRotor' ? { k: g.k, Pt: g.Pt0, Tt: g.Tt0 } : { W: g.Wtot, D: g.fanD, Pt: g.Pt0, Tt: g.Tt0 };
    function at(th) { var f = {}; for (var k in base) f[k] = base[k]; var pp = {}; for (var z in part) pp[z] = part[z]; pp.thr = th; f.part = pp; return run(id, sz.p, f); }
    if (q.need === 'full') return { thr: 1, r: at(1) };
    if (q.need === 'idle') return { thr: 0.05, r: at(0.05) };
    var lo = 0, hi = 1, rh = at(1); if (!rh.ok || rh.Finst < q.need) return { thr: 1, r: rh, short: !rh.ok || rh.Finst < 0.97 * q.need };
    for (var it = 0; it < 14; it++) { var mid = (lo + hi) / 2, rm = at(mid); if (rm.ok && rm.Finst >= q.need) hi = mid; else lo = mid; }
    return { thr: hi, r: at(hi) };
  }
  function planFlight() {
    var id = st.id, Fcr = P(id).Freq || 25000, cid = id === 'baseline' ? null : 'baseline';
    var plan = flightPlan(Fcr), me = sizeFor(id, Fcr), bs = cid ? sizeFor(cid, Fcr) : null;
    if (!me.d.ok) return null;
    plan.forEach(function (q) { q.me = flyPoint(id, me, q); if (bs) q.bs = flyPoint(cid, bs, q); });
    // fuel: trapezoid in real minutes, two engines
    var fm = 0, fb = 0; plan[0].fm = plan[0].fb = 0;
    for (var i = 1; i < plan.length; i++) { var a = plan[i - 1], b = plan[i], dt = (b.tm - a.tm) * 60 * 2;
      fm += dt * ((a.me.r.Wf || 0) + (b.me.r.Wf || 0)) / 2; b.fm = fm;
      if (bs) { fb += dt * ((a.bs.r.Wf || 0) + (b.bs.r.Wf || 0)) / 2; b.fb = fb; } }
    return { pts: plan, total: plan[plan.length - 1].td, fuelMe: fm, fuelBs: bs ? fb : null, cid: cid, h2: P(id).fuel === 'H2', short: plan.some(function (q) { return q.me.short; }) };
  }
  function flyAt(td) { var P_ = fly.plan.pts, i = 1; while (i < P_.length - 1 && P_[i].td < td) i++; var a = P_[i - 1], b = P_[i], u = Math.max(0, Math.min(1, (td - a.td) / Math.max(1e-6, b.td - a.td))); return { a: a, b: b, u: u, near: u < 0.5 ? a : b, L: function (k) { return a[k] + (b[k] - a[k]) * u; } }; }
  function startFly() {
    closeHot(); var plan = planFlight();
    if (!plan) { toast('This design cannot be sized for a flight. Try the default settings.'); return; }
    fly.plan = plan; fly.on = true; fly.play = true; fly.t = 0; app.classList.add('flying'); renderFly(); layout(); fly.last = performance.now(); flyLoop(fly.last);
  }
  function stopFly() { fly.on = false; fly.play = false; cancelAnimationFrame(fly.raf); fly.raf = 0; app.classList.remove('flying'); $('#mission').innerHTML = ''; layout(); setLever(1); renderHead(); refreshLive(); }
  function flyLoop(now) {
    fly.raf = 0; if (!fly.on) return;
    var dt = Math.min(0.1, (now - fly.last) / 1000); fly.last = now;
    if (fly.play) { fly.t = Math.min(fly.plan.total, fly.t + dt * (reduced ? 4 : 1)); }
    var w = flyAt(fly.t), thr = w.L.call ? w.a.me.thr + (w.b.me.thr - w.a.me.thr) * w.u : 1;
    if (Math.abs(thr - lev) > 0.004) { lev = thr; var el = $('#lever'); el.style.setProperty('--lv', (lev * 100) + '%'); $('#levPct').textContent = Math.round(lev * 100); el.setAttribute('aria-valuenow', Math.round(lev * 100)); spinUp(); }
    liveRes = w.near.me.r; renderEicas(); updateFly(w);
    if (fly.t >= fly.plan.total && fly.play) { fly.play = false; renderFly(true); }
    if (fly.on) fly.raf = requestAnimationFrame(flyLoop);
  }
  function tFmt(min) { var h = Math.floor(min / 60), m = Math.round(min - h * 60); return h + ':' + (m < 10 ? '0' : '') + m; }
  function renderFly(done) {
    var pl = fly.plan, e = C.byId[st.id], el = $('#mission');
    var svgW = 600, svgH = 70;
    var prof = pl.pts.map(function (q, i) { return (i ? 'L' : 'M') + (q.td / pl.total * svgW).toFixed(1) + ' ' + (svgH - 8 - q.alt / HCR * (svgH - 20)).toFixed(1); }).join('');
    var h = '<div class="mtop"><div class="mh"><span class="ph" id="mPh">Take-off</span><span class="mt" id="mT"></span></div><div class="sp"></div>' +
      (done ? '<button class="btn acc" data-fly="again">Fly again</button>' : '<button class="btn" data-fly="pause" aria-pressed="' + !fly.play + '">' + (fly.play ? 'Pause' : 'Play') + '</button>') + '<button class="btn ico1" data-fly="stop" aria-label="Back to the lab" title="Back to the lab"><svg class="ico" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
      '<svg class="mprof" viewBox="0 0 ' + svgW + ' ' + svgH + '" preserveAspectRatio="none" aria-hidden="true"><path d="' + prof + 'L' + svgW + ' ' + svgH + 'L0 ' + svgH + 'Z" fill="#ff4f0018"/><path d="' + prof + '" fill="none" stroke="#ff4f00" stroke-width="2" vector-effect="non-scaling-stroke"/><line id="mCur" x1="0" x2="0" y1="0" y2="' + svgH + '" stroke="#fff" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>' +
      '<div class="mbars"><div class="mb"><span class="nm"><i style="background:' + e.color + '"></i>This engine</span><span class="tr"><span class="fl" id="mBm" style="background:' + e.color + '"></span></span><span class="vv" id="mVm"></span></div>' +
      (pl.cid ? '<div class="mb"><span class="nm"><i style="background:#9aa3ad"></i>Today\'s turbofan</span><span class="tr"><span class="fl" id="mBb" style="background:#9aa3ad"></span></span><span class="vv" id="mVb"></span></div>' : '') + '</div>' +
      '<div class="mres" id="mRes"></div>';
    el.innerHTML = h; if (done) updateFly(flyAt(pl.total), true);
  }
  function updateFly(w, done) {
    var pl = fly.plan, q = w.near, tm = w.L('tm'), alt = w.L('alt'), M = w.L('M'), em = pl.h2 ? 120 / 43.1 : 1, fm = w.L('fm') * em, fb = pl.cid ? w.L('fb') : 0, max = Math.max(pl.fuelMe * em, pl.fuelBs || 0), un = pl.h2 ? ' GJ' : ' t', sc = pl.h2 ? 43.1 / 1000 : 1 / 1000;
    var ph = $('#mPh'); if (!ph) return;
    ph.textContent = q.ph; $('#mT').textContent = tFmt(tm) + ' h · ' + fmt(alt / 1000, 1) + ' km · Mach ' + fmt(M, 2) + ' · lever ' + Math.round(lev * 100) + ' %';
    $('#mCur').setAttribute('x1', fly.t / pl.total * 600); $('#mCur').setAttribute('x2', fly.t / pl.total * 600);
    $('#mBm').style.width = (fm / max * 100) + '%'; $('#mVm').textContent = fmt(fm * sc, pl.h2 ? 0 : 2) + un;
    if (pl.cid) { $('#mBb').style.width = (fb / max * 100) + '%'; $('#mVb').textContent = fmt(fb * sc, pl.h2 ? 0 : 2) + un; }
    var mi = $('#mission'); if (mode !== 'phone') $('#eicas').style.bottom = (mi.offsetHeight + 28) + 'px';
    var tag = $('#stageTag'), e = C.byId[st.id]; tag.innerHTML = '<span class="dotc" style="background:' + e.color + '"></span><b>' + esc(q.ph) + '</b> · Mach ' + fmt(M, 2) + ' · ' + fmt(alt / 1000, 1) + ' km';
    var res_ = $('#mRes');
    if (done || fly.t >= pl.total) {
      var t = 'Landed. Two engines used <b>' + fmt(pl.fuelMe / 1000, 2) + ' t</b> of ' + (pl.h2 ? 'hydrogen' : 'fuel');
      if (pl.cid) { var d = pl.fuelMe * (pl.h2 ? 120 / 43.1 : 1) / pl.fuelBs - 1; t += pl.h2 ? ', ' : ', '; t += (d < 0 ? '<b class="good">' + fmt(-d * 100, 1) + ' % less</b>' : '<b class="bad">' + fmt(d * 100, 1) + ' % more</b>') + (pl.h2 ? ' energy' : '') + ' than today\'s turbofan'; }
      t += pl.h2 ? '. Bars compare energy: hydrogen holds 2.8 times more per kg. No CO2, only water.' : '. About ' + fmt(pl.fuelMe * 3.16 / 1000, 1) + ' t of CO2' + (pl.cid ? ' (today\'s turbofan: ' + fmt(pl.fuelBs * 3.16 / 1000, 1) + ' t).' : '.');
      if (pl.short) t += ' At full power it could not climb as fast as planned.';
      res_.innerHTML = t;
    } else res_.innerHTML = q.ph === 'Take-off' ? 'Full power for take-off: watch the exhaust temperature peak.' : q.ph === 'Climb' ? 'The autothrottle moves the lever to give the thrust each part of the climb needs.' : q.ph === 'Cruise' ? 'Cruise is most of the flight, so this is where fuel use matters most.' : 'Near idle: the engine barely burns fuel on the way down.';
  }
  $('#mission').addEventListener('click', function (e) {
    var b = e.target.closest('[data-fly]'); if (!b) return; var a = b.dataset.fly;
    if (a === 'stop') stopFly(); else if (a === 'again') { fly.t = 0; fly.play = true; renderFly(); } else if (a === 'pause') { fly.play = !fly.play; renderFly(); fly.last = performance.now(); }
  });
  $('#flyBtn').addEventListener('click', startFly);

  /* ---------------- 2D fallback ---------------- */
  function drawFlat() {
    var svg = $('#flat'), r = st.home ? null : res; if (!svg) return;
    var s = lastSafe || { x: 0, y: 0, w: W, h: Hh };
    if (!r || !r.stations) { svg.innerHTML = ''; return; }
    var sts = r.stations, n = sts.length, x0 = s.x + 20, wv = s.w - 40, y = s.y + s.h / 2, hh = Math.min(120, s.h * 0.3), cw = wv / n;
    var g = '<text x="' + x0 + '" y="' + (y - hh - 18) + '" fill="#f4f1ea99" style="font:14px Inter Tight,system-ui">3D needs WebGL, so here is the flat version: the gas path, coloured by temperature.</text>';
    sts.forEach(function (st_, i) { var hx = hh * (0.55 + 0.45 * Math.min(1, st_.Pt / 3e6)); g += '<rect x="' + (x0 + i * cw + 2) + '" y="' + (y - hx / 2) + '" width="' + (cw - 4) + '" height="' + hx + '" rx="8" fill="' + S.tcss(st_.Tt) + '" opacity=".85"/><text x="' + (x0 + i * cw + cw / 2) + '" y="' + (y + hh / 2 + 26) + '" text-anchor="middle" fill="#f4f1eab8" style="font:14px Inter Tight,system-ui">' + fmt(st_.Tt, 0) + ' K</text>'; });
    svg.innerHTML = g;
  }

  /* ---------------- hangar: Mach ladder ---------------- */
  var LAD = [
    { id: 'baseline', label: "Today's turbofan", short: 'Turbofan', col: '#c9ced6', M: [0.3, 0.9], f: function (M) { return { alt: 10668, M: M }; } },
    { id: 'openRotor', label: 'Open rotor', short: 'Open rotor', col: '#45d0b4', M: [0.3, 0.86], f: function (M) { return { alt: 10668, M: M }; } },
    { id: 'hydrogen', label: 'Hydrogen turbofan', short: 'Hydrogen', col: '#8ee3ff', M: [0.3, 0.88], f: function (M) { return { alt: 10668, M: M }; } },
    { id: 'tbcc', label: 'Afterburning turbojet', short: 'Turbojet', col: '#ffa94d', M: [0.4, 3.6], f: function (M) { return { alt: Mo.altForQ(M, CORR_Q), M: M }; }, p: { handover: 9 } },
    { id: 'ramjet', label: 'Ramjet', short: 'Ramjet', col: '#ff9b3d', M: [1.5, 6.5], f: function (M) { return { alt: Mo.altForQ(M, CORR_Q), M: M }; }, p: { phi: 0.6 } },
    { id: 'precooled', label: 'Precooled (SABRE-type)', short: 'Precooled', col: '#a0e9ff', M: [0.6, 5.5], f: function (M) { return { alt: Mo.altForQ(M, CORR_Q), M: M }; } },
    { id: 'scramjet', label: 'Scramjet (hydrogen)', short: 'Scramjet', col: '#ff4f6d', M: [4.5, 15], f: function (M) { return { alt: Mo.altForQ(M, CORR_Q), M: M }; } }
  ];
  var ladData = null, LGEO = null;
  function mx(M) { return M <= 1 ? M * 0.3 : 0.3 + (M - 1) / 14 * 0.7; }
  function imx(u) { return u <= 0.3 ? u / 0.3 : 1 + (u - 0.3) / 0.7 * 14; }
  var LY0 = Math.log(300), LY1 = Math.log(30000);
  function computeLadder(done) {
    var out = LAD.map(function (L) { return { L: L, pts: [] }; }), jobs = [];
    out.forEach(function (o) { var n = o.L.id === 'scramjet' || o.L.id === 'ramjet' ? 22 : o.L.M[1] - o.L.M[0] > 2 ? 22 : 10; for (var i = 0; i < n; i++) jobs.push([o, o.L.M[0] + (o.L.M[1] - o.L.M[0]) * i / (n - 1)]); });
    var j = 0;
    (function chunk() {
      var t0 = performance.now();
      while (j < jobs.length && performance.now() - t0 < 14) {
        var o = jobs[j][0], M = jobs[j][1], p = C.defaults(o.L.id); if (o.L.p) for (var k in o.L.p) p[k] = o.L.p[k];
        var r = run(o.L.id, p, o.L.f(M)); if (r.ok && r.Isp > 0 && (o.L.id !== 'tbcc' || r.mode === 'turbo')) o.pts.push([M, r.Isp]); j++;
      }
      if (j < jobs.length) setTimeout(chunk, 0); else { ladData = out; done(); }
    })();
  }
  function drawLadder() {
    var svg = $('#ladderSvg'), cw = Math.round(svg.getBoundingClientRect().width) || 1000, nar = cw < 700, w = Math.max(320, cw), h = nar ? Math.round(Math.min(380, w * 0.95)) : Math.round(Math.max(380, Math.min(460, w * 0.42))), l = nar ? 46 : 64, rr = nar ? 10 : 20, t = 16, b = 46, M = st.ladderM;
    LGEO = { w: w, l: l, rr: rr }; svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    var X_ = function (m) { return l + mx(m) * (w - l - rr); }, Y_ = function (v) { return t + (1 - (Math.log(v) - LY0) / (LY1 - LY0)) * (h - t - b); };
    var s = '';
    [500, 1000, 2000, 5000, 10000, 20000].forEach(function (v) { s += '<line class="grid" x1="' + l + '" x2="' + (w - rr) + '" y1="' + Y_(v) + '" y2="' + Y_(v) + '"/><text x="' + (l - 8) + '" y="' + (Y_(v) + 5) + '" text-anchor="end">' + (v >= 1000 ? v / 1000 + 'k' : v) + '</text>'; });
    (nar ? [0, 0.5, 1, 3, 5, 10, 15] : [0, 0.5, 1, 2, 3, 4, 5, 6, 8, 10, 12, 15]).forEach(function (m) { s += '<line class="grid" x1="' + X_(m) + '" x2="' + X_(m) + '" y1="' + t + '" y2="' + (h - b) + '"/><text x="' + X_(m) + '" y="' + (h - b + 22) + '" text-anchor="middle">' + m + '</text>'; });
    s += '<text x="' + (w - rr) + '" y="' + (h - 4) + '" text-anchor="end">Flight Mach number →</text>' + (nar ? '' : '<text x="' + l + '" y="' + (h - 4) + '" text-anchor="start" style="fill:#f4f1ea66">← subsonic, stretched for detail</text>');
    // rocket reference
    s += '<line x1="' + l + '" x2="' + (w - rr) + '" y1="' + Y_(450) + '" y2="' + Y_(450) + '" stroke="#f4f1ea55" stroke-dasharray="6 6"/><text x="' + (w - rr - 4) + '" y="' + (Y_(450) - 8) + '" text-anchor="end" style="fill:#f4f1ea99">' + (nar ? 'Rocket, about 450 s' : 'Rocket, about 450 s (carries its own oxygen)') + '</text>';
    var best = null;
    if (ladData) ladData.forEach(function (o) {
      if (o.pts.length < 2) return; var d = o.pts.map(function (p, i) { return (i ? 'L' : 'M') + X_(p[0]).toFixed(1) + ' ' + Y_(p[1]).toFixed(1); }).join('');
      var on = M >= o.pts[0][0] - 1e-9 && M <= o.pts[o.pts.length - 1][0] + 1e-9, isp = on ? interp(o.pts, M) : null;
      if (isp && (!best || isp > best.isp)) best = { o: o, isp: isp };
      o._isp = isp;
      s += '<path d="' + d + '" fill="none" stroke="' + o.L.col + '" stroke-width="' + (on ? 3.5 : 2) + '" opacity="' + (on ? 1 : 0.45) + '" stroke-linecap="round"/>';
      if (nar) return;
      var LP = { baseline: [0.9, 6, 'start', 8], openRotor: [0.86, -2, 'start', 8], hydrogen: [0.3, -12, 'start'], tbcc: [0.4, -12, 'start'], ramjet: [5.2, 24, 'middle'], precooled: [3.4, -14, 'middle'], scramjet: [11, -14, 'middle'] }[o.L.id] || [o.pts[0][0], -10, 'start'];
      var yv = interp(o.pts, Math.max(o.pts[0][0], Math.min(o.pts[o.pts.length - 1][0], LP[0])));
      s += '<text class="lab" x="' + (X_(LP[0]) + (LP[3] || 0)) + '" y="' + (Y_(yv) + LP[1]) + '" style="fill:' + o.L.col + '" text-anchor="' + LP[2] + '">' + esc(o.L.label) + '</text>';
    });
    if (!ladData) s += '<text x="' + (w / 2) + '" y="' + (h / 2) + '" text-anchor="middle" style="fill:#f4f1eab8;font-size:16px">Working out thousands of engines…</text>';
    // scrubber
    s += '<line x1="' + X_(M) + '" x2="' + X_(M) + '" y1="' + t + '" y2="' + (h - b) + '" stroke="#ff4f00" stroke-width="2"/><circle cx="' + X_(M) + '" cy="' + (h - b) + '" r="9" fill="#ff4f00" stroke="#0c0f14" stroke-width="3"/>';
    if (ladData) ladData.forEach(function (o) { if (o._isp) s += '<circle cx="' + X_(M) + '" cy="' + Y_(o._isp) + '" r="' + (best && best.o === o ? 7 : 4.5) + '" fill="' + o.L.col + '" stroke="#0c0f14" stroke-width="2"/>'; });
    var lg = $('#lleg'); if (lg) { lg.hidden = !nar; if (nar) lg.innerHTML = LAD.map(function (L) { return '<span><i style="background:' + L.col + '"></i>' + esc(L.short) + '</span>'; }).join(''); }
    svg.innerHTML = s; svg.setAttribute('aria-valuenow', M.toFixed(2)); svg.setAttribute('aria-valuetext', 'Mach ' + M.toFixed(2) + (best ? ', best: ' + best.o.L.label : ''));
    var region = M < 0.9 ? 'Below the speed of sound, big gentle fans win: they push lots of air a little. Hydrogen sits highest only because each kilogram holds 2.8 times the energy.' : M < 3.3 ? 'Supersonic: fans shrink and the afterburning turbojet takes over, because only a fast jet can push faster than the air is already moving.' : M < 5.5 ? 'From about Mach 3.3 speed alone squeezes the air enough, so the compressor and turbine become dead weight: ramjets and precooled engines take over.' : 'Above Mach 5 slowing the air to burn it heats it too much. Only the scramjet, which burns in supersonic air, keeps breathing.';
    $('#lread').innerHTML = '<div><div style="font-size:14px;color:var(--ink-3)">Mach</div><div class="big">' + M.toFixed(2) + '</div></div><div class="txt">' + (best ? '<b style="color:' + best.o.L.col + '">' + esc(best.o.L.label) + '</b> gives the most thrust per kilogram here, about <b>' + fmt(best.isp, 0) + ' s</b>. ' : '') + region + '</div>' + (best ? '<button class="pill primary" data-act="open" data-id="' + (best.o.L.id === 'tbcc' ? 'tbcc' : best.o.L.id) + '">Open the ' + esc(best.o.L.label.toLowerCase()) + '</button>' : '');
    ladBest = best;
  }
  var ladBest = null, ladT = 0;
  function interp(pts, M) { for (var i = 1; i < pts.length; i++) if (M <= pts[i][0]) { var a = pts[i - 1], b = pts[i], u = (M - a[0]) / (b[0] - a[0] || 1); return Math.exp(Math.log(a[1]) + (Math.log(b[1]) - Math.log(a[1])) * u); } return pts[pts.length - 1][1]; }
  function ladderPick(ev) {
    var svg = $('#ladderSvg'), r = svg.getBoundingClientRect(), g = LGEO || { w: 1000, l: 64, rr: 20 }, u = ((ev.clientX - r.left) / r.width * g.w - g.l) / (g.w - g.l - g.rr);
    st.ladderM = Math.max(0, Math.min(15, imx(Math.max(0, Math.min(1, u))))); if (st.ladderM < 1) st.ladderM = Math.round(st.ladderM * 100) / 100; else st.ladderM = Math.round(st.ladderM * 10) / 10;
    drawLadder(); homeEngineSoon();
  }
  (function () {
    var svg = $('#ladderSvg'), drag = false;
    svg.addEventListener('pointerdown', function (e) { drag = true; svg.setPointerCapture(e.pointerId); ladderPick(e); });
    svg.addEventListener('pointermove', function (e) { if (drag) ladderPick(e); });
    svg.addEventListener('pointerup', function () { drag = false; save(); });
    svg.addEventListener('keydown', function (e) { var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; e.preventDefault(); var M = st.ladderM; M = M < 1 || (M === 1 && d < 0) ? Math.round((M + d * 0.05) * 100) / 100 : Math.round((M + d * 0.5) * 10) / 10; st.ladderM = Math.max(0, Math.min(15, M)); drawLadder(); homeEngineSoon(); });
  })();
  var homeShown = '';
  function homeEngineSoon() { clearTimeout(ladT); ladT = setTimeout(function () {
    if (!st.home || !ladBest) return; var id = ladBest.o.L.id; if (id === homeShown && !S.ready) return;
    var p = C.defaults(id), f = ladBest.o.L.f(st.ladderM), r = run(id, p, f);
    if (S.ready) { S.show(id, r, p, f, homeShown === id); }
    homeShown = id;
  }, 120); }
  function renderGroups() {
    var groups = {}; C.engines.forEach(function (e) { (groups[e.group] = groups[e.group] || []).push(e); });
    var order = ['Bigger, slower fans', 'Electric', 'New fuels', 'New cycles', 'Airframe & engine as one', 'Faster than sound', 'Reference'];
    $('#groups').innerHTML = order.filter(function (g) { return groups[g]; }).map(function (g) {
      return '<div class="group"><h3>' + esc(g) + '</h3><div class="cards">' + groups[g].map(function (e) {
        var s = C.STATUS[e.status], nd = e.challenges.filter(function (c, i) { return st.done[e.id + ':' + i]; }).length;
        return '<button class="ecard' + (e.id === 'openRotor' && !st.seen.openRotor ? ' start' : '') + '" data-act="open" data-id="' + e.id + '"><span class="nm"><span class="dotc" style="background:' + e.color + '"></span>' + esc(e.name) + '</span><span class="sh">' + esc(e.short) + '</span><span class="ft"><span class="chip st-' + s.tone + '">' + s.label + '</span><span class="chip">Mach ' + e.regime[0] + '–' + e.regime[1] + '</span>' + (e.id === 'openRotor' && !st.seen.openRotor ? '<span class="chip" style="color:#ff7a3d">Start here</span>' : '') + '</span>' + (nd ? '<span class="done">' + nd + '/' + e.challenges.length + ' done</span>' : '') + '</button>';
      }).join('') + '</div></div>';
    }).join('');
  }
  function openHangar() { if (fly.on) stopFly(); closeHot(); if (S.ready) S.setPower(1); st.home = true; app.classList.add('home'); renderGroups(); layout(); drawLadder(); homeShown = ''; homeEngineSoon(); try { history.replaceState(null, '', '#home=1'); } catch (e) {} $('#hangar').scrollTop = 0; }
  $('#hangarBtn').addEventListener('click', function () { if (st.home && st.seen[st.id]) go(st.id); else openHangar(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && st.home && st.seen[st.id]) go(st.id); });

  /* ---------------- theme ---------------- */
  function applyTheme() { var t = st.theme || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'); document.documentElement.classList.toggle('light', t === 'light'); }
  $('#themeBtn').addEventListener('click', function () { var cur = document.documentElement.classList.contains('light') ? 'light' : 'dark'; st.theme = cur === 'light' ? 'dark' : 'light'; applyTheme(); save(); });

  /* ---------------- zoom buttons ---------------- */
  $('#zin').addEventListener('click', function () { S.zoom(0.8); });
  $('#zout').addEventListener('click', function () { S.zoom(1.25); });
  $('#zfit').addEventListener('click', function () { S.frame(); });

  /* ---------------- boot ---------------- */
  applyTheme();
  var glOK = false;
  if (!('nogl' in H)) { try { glOK = S.init($('#gl'), { reduced: reduced, onInteract: function () { $('#stageHint').style.opacity = 0; } }); $('#gl').classList.add('on'); } catch (e) { console.warn('3D unavailable:', e); glOK = false; } }
  if (!glOK) app.classList.add('nogl');
  if (!st.home) { app.classList.remove('home'); st.seen[st.id] = true; }
  layout();
  renderAll(true);
  renderGroups();
  drawLadder();
  if (st.home) app.classList.add('home');
  computeLadder(function () { drawLadder(); homeEngineSoon(); });
  window.addEventListener('resize', function () { clearTimeout(window.__rz); window.__rz = setTimeout(function () { layout(); if (st.home) drawLadder(); }, 80); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && S.ready) S.frame && S.setSafe(lastSafe, W, Hh); });

  /* ---------------- test hooks (not visible to learners) ---------------- */
  window.__xlab = {
    fly: function (t) { if (!fly.on) startFly(); if (t != null) { fly.t = t * fly.plan.total; fly.play = false; renderFly(t >= 1); } return fly.plan && { me: fly.plan.fuelMe, bs: fly.plan.fuelBs }; },
    lever: function (v) { setLever(v, true); liveRes = runLive(spool); liveAt = spool; if (S.ready) S.setPower(spool); renderEicas(); }, get live() { return liveRes; }, focus: setFocus, hot: showHot,
    state: st, get result() { return res; }, get compare() { return cmp; }, go: go, home: openHangar, set: function (k, v) { setParam(k, v); update(); renderTab(); }, flight: function (k, v) { setFlight(k, v); update(); },
    tab: function (t) { st.tab = t; renderTabs(); renderTab(); }, mode: function () { return mode; }, gl: function () { return S.ready; }, stats: function () { return S.ready ? S.stats() : null; },
    ladder: function (M) { st.ladderM = M; drawLadder(); homeEngineSoon(); }, ladderReady: function () { return !!ladData; },
    selfTest: function () {
      var r = window.XSelfTest.run({ core: window.EngineSim || null }), ui = [];
      function u(n, ok, d) { ui.push({ name: n, pass: !!ok, detail: d }); }
      // every engine renders without errors, in 3D if available
      var errs = []; C.engines.forEach(function (e) { try { var rr = run(e.id, C.defaults(e.id), F(e.id)); if (S.ready) S.show(e.id, rr, C.defaults(e.id), F(e.id), false); } catch (ex) { errs.push(e.id + ': ' + ex.message); } });
      if (!st.home) show3D(true);
      u('Every engine builds its 3D model', errs.length === 0, errs.join('; ') || (S.ready ? 'WebGL' : '2D fallback'));
      // text size: nothing visible under 14 px
      var small = []; document.querySelectorAll('body *').forEach(function (el) { if (!el.childNodes.length) return; var hasText = Array.prototype.some.call(el.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); }); if (!hasText) return; var cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden' || !el.getClientRects().length) return; var fs = parseFloat(cs.fontSize); if (el.closest('svg')) { var sv = el.closest('svg'), sc = sv.getBoundingClientRect().width / (sv.viewBox && sv.viewBox.baseVal && sv.viewBox.baseVal.width || sv.getBoundingClientRect().width); fs *= sc || 1; } if (fs < 13.5) small.push((el.id || el.className || el.tagName) + ':' + fs.toFixed(1)); });
      u('No visible text smaller than 14 px', small.length === 0, small.slice(0, 6).join(', '));
      // panels fit inside the viewport
      var out = []; ['#left', '#right', '#flight', '#top'].forEach(function (s) { var el = $(s); if (!el || getComputedStyle(el).display === 'none') return; var b = el.getBoundingClientRect(); if (b.left < -1 || b.top < -1 || b.right > innerWidth + 1 || b.bottom > innerHeight + 1) out.push(s); });
      u('Panels stay inside the screen', out.length === 0, out.join(', '));
      // 3D area is not covered: safe rect at least 28 % of screen width on wide/pane, 230 px tall on phone
      var sr = lastSafe; u('The engine keeps a clear stage', st.home || (mode === 'phone' ? sr.h >= 180 : sr.w >= Math.min(320, innerWidth * 0.28)), JSON.stringify(sr));
      var all = r.results.concat(ui), passed = all.filter(function (x) { return x.pass; }).length, skipped = all.filter(function (x) { return x.skip; }).length;
      return { passed: passed, failed: all.length - passed - skipped, skipped: skipped, results: all };
    }
  };
})();
