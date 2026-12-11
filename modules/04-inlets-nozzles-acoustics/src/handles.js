/* ================================================================
   Direct manipulation on the stage: glowing grips you drag on the model.
   Each grip is a DOM element placed over a 3D point (same projection as the
   labels, so it works on the 3D model and on the flat 2D fallback alike).
   Dragging searches the control's range for the value whose point lies
   nearest the finger, so a grip follows any path: a rim that grows, a lip
   that slides, a shock that moves down a cone. Every grip is also a
   keyboard slider (arrow keys, Page Up/Down, Home/End) and mirrors a
   slider in the lesson panel.
   ================================================================ */
const HANDLES = {
  defs: [], els: {}, box: null, svg: null, key: '', drag: null, used: false, dirty: true,
  add(d) { this.defs.push(d); },
  init() {
    const st = $('#stage'); if (!st || this.box) return;
    this.box = H('div', { id: 'handles' });
    this.box.innerHTML = '<svg class="htrk" aria-hidden="true"></svg>';
    st.insertBefore(this.box, $('#labels').nextSibling);
    this.svg = this.box.firstChild;
    this.used = store.get('jet-mod-I-grips') === '1';
  },
  active() { return this.defs.filter(d => STAGE.cs === d.stg && !!safe('hdl.when', () => d.when())); },
  sync() { this.dirty = true; if (W_.STAGE) STAGE.dirty = true; },
  /* rebuild the DOM when the set of active grips changes */
  build(list) {
    const key = list.map(d => d.id).join('|'); if (key === this.key) return;
    this.key = key;
    Object.keys(this.els).forEach(id => { if (!list.find(d => d.id === id)) { this.els[id].remove(); delete this.els[id]; } });
    list.forEach(d => {
      if (this.els[d.id]) return;
      const e = H('div', { class: 'hdl' + (this.used ? '' : ' hdl-fresh'), role: 'slider', tabindex: '0', 'aria-label': d.label, 'aria-valuemin': String(d.min), 'aria-valuemax': String(d.max) });
      e.innerHTML = `<i class="hdl-g"></i><span class="hdl-t">${d.hint}</span>`;
      this.box.appendChild(e); this.els[d.id] = e; this.bind(e, d);
    });
  },
  val(d) { return safe('hdl.get', () => d.get()); },
  /* value nearest to the pointer along the grip's path */
  nearest(d, px, py, project) {
    const N = 48, lo = d.min, hi = d.max, lg = !!d.log;
    const vAt = k => lg ? lo * Math.pow(hi / lo, k) : lo + (hi - lo) * k;
    const dist = k => { const p = safe('hdl.at', () => d.at(vAt(k))); if (!p) return 1e9; const s = project(p); if (!s || s[2] === false) return 1e9; return (s[0] - px) ** 2 + (s[1] - py) ** 2; };
    let bk = 0, bd = 1e18; for (let i = 0; i <= N; i++) { const dd = dist(i / N); if (dd < bd) { bd = dd; bk = i / N; } }
    let a = Math.max(0, bk - 1 / N), b = Math.min(1, bk + 1 / N);
    for (let i = 0; i < 14; i++) { const m1 = a + (b - a) / 3, m2 = b - (b - a) / 3; if (dist(m1) < dist(m2)) b = m2; else a = m1; }
    return vAt((a + b) / 2);
  },
  project() { const be = STAGE.be; return be && be.project ? p => be.project(p) : null; },
  setVal(d, v) {
    v = clamp(v, d.min, d.max);
    if (d.round) v = d.round(v); else if (d.step) v = Math.round(v / d.step) * d.step;
    safe('hdl.set', () => d.set(v));
    this.sync();
  },
  firstUse() { if (this.used) return; this.used = true; store.set('jet-mod-I-grips', '1'); Object.values(this.els).forEach(e => e.classList.remove('hdl-fresh')); },
  bind(e, d) {
    const move = ev => {
      if (!this.drag || this.drag.id !== d.id) return;
      ev.preventDefault();
      const r = $('#stage').getBoundingClientRect(), pr = this.project(); if (!pr) return;
      /* short paths (a lip that moves 20 px over its whole range) get a gentler gain, so the grip stays controllable */
      const D = this.drag, g = D.gain || 1; D.px = D.gx + (ev.clientX - r.left - D.sx) * g; D.py = D.gy + (ev.clientY - r.top - D.sy) * g;
      if (this.drag.raf) return;
      this.drag.raf = requestAnimationFrame(() => { if (!this.drag) return; this.drag.raf = 0; this.setVal(d, this.nearest(d, this.drag.px, this.drag.py, pr)); });
    };
    const up = ev => {
      if (!this.drag || this.drag.id !== d.id) return;
      try { e.releasePointerCapture(ev.pointerId); } catch (x) {}
      if (this.drag.raf) cancelAnimationFrame(this.drag.raf);
      this.drag = null; e.classList.remove('hdl-on'); this.box.classList.remove('dragging'); this.sync();
      if (d.end) safe('hdl.end', () => d.end());
    };
    e.addEventListener('pointerdown', ev => {
      if (ev.button > 0) return;
      ev.preventDefault(); ev.stopPropagation();
      if (DEMO.cur) DEMO.cancel();
      try { e.setPointerCapture(ev.pointerId); } catch (x) {}
      const r = $('#stage').getBoundingClientRect(), pr = this.project();
      const D = this.drag = { id: d.id, sx: ev.clientX - r.left, sy: ev.clientY - r.top, gain: 1 };
      if (pr) { const s0 = pr(d.at(this.val(d))); D.gx = s0 ? s0[0] : D.sx; D.gy = s0 ? s0[1] : D.sy; let L = 0, last = null; for (let i = 0; i <= 24; i++) { const k = i / 24, v = d.log ? d.min * Math.pow(d.max / d.min, k) : d.min + (d.max - d.min) * k, q = safe('hdl.at', () => d.at(v)), sq = q ? pr(q) : null; if (sq && last) L += Math.hypot(sq[0] - last[0], sq[1] - last[1]); if (sq) last = sq; } D.gain = clamp(L / 160, .15, 1); }
      else { D.gx = D.sx; D.gy = D.sy; }
      e.classList.add('hdl-on'); this.box.classList.add('dragging'); this.firstUse(); e.focus({ preventScroll: true });
      if (d.start) safe('hdl.start', () => d.start());
    });
    e.addEventListener('pointermove', move);
    e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up);
    e.addEventListener('keydown', ev => {
      const v = this.val(d), lg = !!d.log, k = ev.key;
      const stp = d.kstep || d.step || (d.max - d.min) / 100;
      let nv = null;
      if (k === 'ArrowRight' || k === 'ArrowUp') nv = lg ? v * 1.03 : v + stp;
      else if (k === 'ArrowLeft' || k === 'ArrowDown') nv = lg ? v / 1.03 : v - stp;
      else if (k === 'PageUp') nv = lg ? v * 1.25 : v + stp * 10;
      else if (k === 'PageDown') nv = lg ? v / 1.25 : v - stp * 10;
      else if (k === 'Home') nv = d.min; else if (k === 'End') nv = d.max;
      if (nv == null) return;
      ev.preventDefault(); ev.stopPropagation(); this.firstUse(); this.setVal(d, nv);
    });
  },
  /* called every rendered frame by both renderers, right after the labels */
  place(project, hidden) {
    if (!this.box) this.init(); if (!this.box) return;
    const list = hidden ? [] : this.active();
    this.build(list);
    const W = $('#stage').clientWidth, sf = LAY.safe || { x: 0, y: 0, w: W, h: 400 };
    let paths = '', lead = false;
    /* screen rectangles of the grips and the visible hint pill: the label pass keeps clear of them */
    const rects = [], vis = [];
    list.forEach(d => {
      const e = this.els[d.id]; if (!e) return;
      const v = this.val(d), p = safe('hdl.at', () => d.at(v)), s = p ? project(p) : null;
      const ok = !!s && s[2] !== false && s[0] > sf.x - 10 && s[0] < sf.x + sf.w + 10 && s[1] > sf.y + 6 && s[1] < sf.y + sf.h - 6;
      e.classList.toggle('hdl-h', !ok);
      e.classList.toggle('hdl-lead', ok && !lead); if (ok) lead = true;
      if (!ok) return;
      e.style.transform = `translate(${Math.round(s[0] - 22)}px,${Math.round(s[1] - 22)}px)`;
      const r = { x: s[0] - 17, y: s[1] - 17, w: 34, h: 34, grip: 1 }; rects.push(r);
      vis.push({ d, e, s, v, r });
      e.setAttribute('aria-valuenow', String(Math.round(v * 1000) / 1000)); e.setAttribute('aria-valuetext', d.fmt ? d.fmt(v) : String(v));
      /* dotted track of where this grip can go */
      const pts = []; for (let i = 0; i <= 24; i++) { const k = i / 24, vv = d.log ? d.min * Math.pow(d.max / d.min, k) : d.min + (d.max - d.min) * k; const q = safe('hdl.at', () => d.at(vv)); const sq = q ? project(q) : null; if (sq && sq[2] !== false) pts.push(sq[0].toFixed(1) + ',' + sq[1].toFixed(1)); }
      if (pts.length > 1) paths += `<polyline class="${this.drag && this.drag.id === d.id ? 'hdl-act' : ''}" points="${pts.join(' ')}"/>`;
    });
    /* the hint pill goes on whichever side of its grip is clear of the other grips and inside the stage */
    const right = sf.x + sf.w + (LAY.cls === 'phone' ? 40 : 64);
    vis.forEach(o => {
      const t = o.e.lastChild, shown = t && getComputedStyle(t).display !== 'none';
      const w = shown ? t.offsetWidth : 140, h = 26, x = o.s[0], y = o.s[1] - h / 2;
      const C = [{ x: x + 18, y, w, h, l: 40, t: 9 }, { x: x - 18 - w, y, w, h, l: 4 - w, t: 9 }, { x: x - w / 2, y: y - 30, w, h, l: 22 - w / 2, t: -26 }, { x: x - w / 2, y: y + 30, w, h, l: 22 - w / 2, t: 44 }];
      const hit = r => rects.reduce((a, q) => a + (q === o.r ? 0 : LBLS.ov(r, q)), 0) + (r.x < 2 ? 1e5 : 0) + (r.x + r.w > right ? 1e5 : 0) + (r.y < sf.y - 6 ? 1e5 : 0) + (r.y + r.h > sf.y + sf.h + 6 ? 1e5 : 0);
      if (x > sf.x + sf.w * .62) C.unshift(C.splice(1, 1)[0]);
      let best = C[0], bs = hit(C[0]); C.slice(1).forEach(c => { const v = hit(c) + 1; if (v < bs) { bs = v; best = c; } });
      if (t) { t.style.left = best.l + 'px'; t.style.top = best.t + 'px'; }
      if (shown) rects.push(Object.assign({ hint: 1 }, best));
    });
    this.rects = rects;
    this.svg.innerHTML = paths;
    this.dirty = false;
  }
};
W_.HANDLES = HANDLES;

/* ---------- the grips ---------- */
{
  const lessonOn = (cid, k) => {
    if (S.view !== 'concept' || S.cid !== cid || (DEMO.cur)) return false;
    const T = TRY[cid], B = T.beats && T.beats[S.part];
    if (B && B.ctl === k && (S.part === 'hook' || S.part === 'intu' || S.part === 'eng')) return true;
    const d = $('#dock'); return !!(d && d.classList.contains('on') && (S.part === 'try' || S.part === 'check' || S.part === 'deeper'));
  };
  /* a grip bound to one lab control */
  const ctlGrip = (cid, k, o) => {
    const T = TRY[cid], c = T.ctl[k];
    HANDLES.add(Object.assign({
      id: cid + '.' + k, label: (o.label || c.label) + ' (drag on the model)', min: c.min, max: c.max, step: c.step, log: c.log, round: c.round, fmt: c.fmt,
      get: () => T.st[k],
      set: v => { if (T.st[k] === v) return; T.st[k] = v; T.touched = 1; CT.sync(k); T.update(); },
      when: () => lessonOn(cid, k) && (!o.also || o.also(T.st))
    }, o));
  };
  const C135 = Math.cos(135 * DEG), S135 = Math.sin(135 * DEG);

  /* S1 the hook: the bypass-nozzle rim. Wider means slower, thrust locked */
  const D600 = PH.hookD(120000, 600);
  HANDLES.add({
    id: 'hook.U', stg: 'A', label: 'Jet speed: drag the nozzle rim', hint: 'Drag the rim wider', min: 150, max: 700, step: 5, kstep: 5,
    fmt: v => v + ' metres per second',
    get: () => HOOK.st.U, set: v => { if (HOOK.st.U !== v) HOOK.setU(v); },
    at: U => { const fat = clamp((PH.hookD(120000, U) / D600 - 1) / 1.1, -.1, 1), k = 1 + .9 * fat, oy = -(k - 1) * 1.3; return [1.55, oy + 1.02 * k * C135, 1.02 * k * S135]; },
    when: () => S.view === 'home'
  });

  /* S2 the nozzle rig: the exit lip sets the area ratio; the plenum column sets the pressure; a standing shock can be dragged */
  ctlGrip('i4', 'ar', { stg: 'C', hint: 'Drag the lip', at: ar => [.6, .2 * Math.sqrt(ar) + .02, 0] });
  ctlGrip('i4', 'npr', { stg: 'C', hint: 'Pressure: drag up', label: 'Nozzle pressure ratio', at: n => [-.95, .5 + .95 * Math.log(Math.max(1, n)) / Math.log(20), 0] });
  {
    const T = TRY.i4;
    HANDLES.add({
      id: 'i4.shock', stg: 'C', label: 'Normal shock: drag it along the cone', hint: 'Drag the shock', log: true,
      get min() { return PH.nozzleBounds(T.st.ar, T.st.g).n1 * 1.002; }, get max() { return PH.nozzleBounds(T.st.ar, T.st.g).n2 * .998; },
      fmt: v => 'pressure ratio ' + v.toFixed(2),
      get: () => T.st.npr, set: v => { v = Math.round(v * 100) / 100; if (T.st.npr === v) return; T.st.npr = v; T.touched = 1; CT.sync('npr'); T.update(); },
      at: n => { const N = PH.nozzle(n, T.st.ar, T.st.g); if (!N.As) return null; const xe = .6, f = (Math.sqrt(N.As) - 1) / (Math.sqrt(T.st.ar) - 1); return [xe * f, -.2 * Math.sqrt(N.As) - .02, 0]; },
      when: () => lessonOn('i4', 'npr') && T.st.res && T.st.res.N.regime === 'shock'
    });
  }

  /* S3 inlet: drag the edge of the captured streamtube; a wider tube means a slower aircraft */
  ctlGrip('i1', 'M0', { stg: 'A', hint: 'Drag the airflow tube', label: 'Flight speed', at: M => { const st = TRY.i1.st, R = Math.sqrt(Math.min(1.9, Math.max(.2, M < .005 ? 3 : PH.MFR(M, st.Mth, st.lip)))) * 1.08; return sph(-4.6, R, 150); }, also: st => !st.ground });

  /* i7: grab the nacelle lip; a bigger fan is a lower fan pressure ratio */
  ctlGrip('i7', 'fpr', {
    stg: 'A', hint: 'Drag the lip to resize the fan', label: 'Fan pressure ratio',
    at: f => { const st = TRY.i7.st, k = PH.fanTrade(f, st.tech, POSMUL[st.pos]).D / 2.0; const o = st.pos === 'tuck' ? [.7, .28 - (k - 1) * 1.3] : st.pos === 'over' ? [0, 4.15 + (k - 1) * 1.3] : [0, -(k - 1) * 1.3]; return [-1.55 + o[0], o[1] + 1.08 * k * Math.cos(120 * DEG), 1.08 * k * Math.sin(120 * DEG)]; }
  });

  /* S4 reverser: pull the translating sleeve back */
  ctlGrip('i6', 'deploy', { stg: 'A', hint: 'Pull the sleeve back', label: 'Reverse lever', at: d => [1.15 + .55 * RIG.sleeveK(d), 1.24 * C135, 1.24 * S135] });

  /* S5 decibels: slide the microphone along the ground (log distance) */
  ctlGrip('i8', 'dist', { stg: 'A', hint: 'Drag the microphone', label: 'Distance to the microphone', at: d => [RIG.micX(d), -.85, 2.2] });

  /* S6 certification: drag the aircraft along its flight path */
  ctlGrip('i11', 't', { stg: 'D', hint: 'Drag the aircraft', label: 'Flight time', at: t => { const p = FLIGHT.V(FLIGHT.pos(TRY.i11.st.phase, t)); return [p[0], p[1] + .36 * SETD.scale(), p[2]]; } });

  /* S8 supersonic inlet: tilt the ramps, push the normal shock */
  ctlGrip('i2', 'th1', { stg: 'B', hint: 'Tilt ramp 1', label: 'Ramp 1 angle', at: a => { const st = TRY.i2.st, h = INLET.hinges([a, st.th2].concat(st.three ? [st.th3] : [])); return [h[1][0], h[1][1], .8]; } });
  ctlGrip('i2', 'th2', { stg: 'B', hint: 'Tilt ramp 2', label: 'Ramp 2 angle', at: a => { const st = TRY.i2.st, h = INLET.hinges([st.th1, a].concat(st.three ? [st.th3] : [])), d = (st.th1 + a) * DEG; return [h[1][0] + .5, h[1][1] + .5 * Math.tan(d), .8]; } });
  ctlGrip('i2', 'demand', {
    stg: 'B', hint: 'Push the shock', label: 'Engine demand (moves the normal shock)',
    at: dm => { const L = INLET.lipDesign; let xt = L[0]; if (dm < .45) xt = L[0] - .7 * clamp((.45 - dm) / .45, 0, 1) - .05; else if (dm > .6) xt = L[0] + .9 * clamp((dm - .6) / .4, 0, 1) + .05; return [xt, L[1] + .28, .8]; },
    also: st => st.mode === 'ext' && st.res && st.res.regime !== 'detached'
  });
}
