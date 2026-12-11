/* ================================================================
   CONCEPTS: one controller per concept (K[id]); control kit
   ================================================================ */
const K = {};
const MPa = v => v / 1e6;
const kit = {
  sl(k, label, min, max, step, v, show, cmp, o) {
    o = o || {}; const f = ((v - min) / (max - min) * 100).toFixed(1);
    return `<div class="sl${o.inert ? ' inert' : ''}" data-pulse="${o.pulse || k}"><label for="c-${k}">${label}</label><span class="val" id="v-${k}">${show(v)}</span><input id="c-${k}" type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${v}" style="--f:${f}%" aria-valuetext="${esc(String(show(v)).replace(/<[^>]+>/g, ''))}">${cmp != null ? `<div class="cmp" id="m-${k}">${cmp}</div>` : ''}</div>`;
  },
  seg(k, label, opts, cur, o) { o = o || {}; return `<div class="segw" data-pulse="${o.pulse || k}">${label ? `<div class="sgl" id="sg-${k}">${label}</div>` : ''}<div class="seg" role="group"${label ? ` aria-labelledby="sg-${k}"` : ''}>${opts.map(([v, t]) => `<button type="button" data-seg="${k}" data-v="${v}" aria-pressed="${String(cur) === String(v)}">${t}</button>`).join('')}</div></div>`; },
  tg(k, label, on) { return `<button class="tg" type="button" data-tg="${k}" aria-pressed="${!!on}"><span>${label}</span><span class="sw"></span></button>`; },
  btn(act, label, o) { o = o || {}; return `<button class="${o.p ? 'btn-p' : 'btn-o'}" type="button" data-act="${act}" data-pulse="${o.pulse || act}"${o.id ? ` id="${o.id}"` : ''}>${o.ico ? ico(o.ico) : ''}${label}</button>`; },
  tabs(k, list, cur) { return `<div class="tabs" role="tablist">${list.map(([v, t]) => `<button type="button" role="tab" data-tab="${k}" data-v="${v}" aria-selected="${cur === v}">${t}</button>`).join('')}</div>`; },
  ro(list) { return `<div class="ro4">${list.map(r => `<div class="${r.hot ? 'hot' : ''}"><div class="v" ${r.id ? `id="${r.id}"` : ''}>${r.v}${r.u ? `<small>${r.u}</small>` : ''}</div><div class="l">${r.l}</div></div>`).join('')}</div>`; },
  more(label, inner, open) { return `<details class="more"${open ? ' open' : ''}><summary>${label}</summary>${inner}</details>`; },
  toy: '<span class="toy">illustrative, not for design</span>'
};
const KB = {
  st: null, done: {},
  rpm100() { return C[this.id].rpm100; },
  get m() { return this._m || (this._m = this.calc ? this.calc() : {}); },
  bind(step, root) {
    const k = this;
    $$('input[data-k]', root).forEach(i => i.addEventListener('input', () => {
      const key = i.dataset.k, old = k.st[key]; let v = +i.value; if (k.map && k.map[key]) v = k.map[key](v);
      k.st[key] = v; i.style.setProperty('--f', ((i.value - i.min) / (i.max - i.min) * 100) + '%');
      k.changed && k.changed(key, v, old); k.update(); k.paintVals(root);
    }));
    $$('[data-seg]', root).forEach(b => b.addEventListener('click', () => {
      const key = b.dataset.seg, old = k.st[key]; let v = b.dataset.v; if (/^-?[\d.]+$/.test(v)) v = +v;
      k.st[key] = v; $$(`[data-seg="${key}"]`, root).forEach(x => x.setAttribute('aria-pressed', x === b));
      k.changed && k.changed(key, v, old); k.update(); k.paintVals(root);
    }));
    $$('[data-tg]', root).forEach(b => b.addEventListener('click', () => {
      const key = b.dataset.tg, old = k.st[key]; k.st[key] = !old; b.setAttribute('aria-pressed', k.st[key]);
      k.changed && k.changed(key, k.st[key], old); k.update(); k.paintVals(root);
    }));
    $$('[data-tab]', root).forEach(b => b.addEventListener('click', () => {
      const key = b.dataset.tab, old = k.st[key]; k.st[key] = b.dataset.v; if (old === k.st[key]) return;
      k.changed && k.changed(key, k.st[key], old); renderBody(); Lever.draw(); Lever.drawBands(); k.update(); setTimeout(() => $(`[data-tab="${key}"][data-v="${k.st[key]}"]`) && APP.kbd && $(`[data-tab="${key}"][data-v="${k.st[key]}"]`).focus(), 20);
    }));
    $$('[data-act]', root).forEach(b => b.addEventListener('click', () => { const a = k.acts && k.acts[b.dataset.act]; if (a) { a.call(k, b); k.update(); k.paintVals(root); } }));
    k.bindExtra && k.bindExtra(step, root);
    k.update();
    k.paintVals(root);
  },
  paintVals(root) {
    root = root || D_; if (!this.vals) return; const V = this.vals();
    Object.keys(V).forEach(key => { const e = $('#v-' + key, root); if (e && e.innerHTML !== String(V[key])) e.innerHTML = V[key]; const i = $('#c-' + key, root); if (i) i.setAttribute('aria-valuetext', String(V[key]).replace(/<[^>]+>/g, '')); });
    if (this.cmps) { const M = this.cmps(); Object.keys(M).forEach(key => { const e = $('#m-' + key, root); if (e && e.innerHTML !== M[key]) e.innerHTML = M[key]; }); }
  },
  update() {
    if (S.view !== 'lesson' || S.concept !== this.id) return;
    this._m = null; const m = this.m;
    if ((S.step === 4 || (S.step === 1 && this.feelScope)) && this.scope) safe('scope:' + this.id, () => Scope.show(this.scope(m)));
    const fb = $('#fb'); if (fb && this.fb) { const t = this.fb(m) || ''; const txt = typeof t === 'string' ? t : t[0], hot = typeof t !== 'string' && t[1]; if (fb.innerHTML !== txt) { fb.innerHTML = txt; } fb.classList.toggle('hot', !!hot); }
    if (S.step === 1 && this.feelLive) safe('feelLive', () => this.feelLive(m));
    if (this.say) { const s = this.say(m); if (s && s !== this._said) { this._said = s; announce(s); } }
    rigFor();
  },
  did(key) { if (this.done[key]) return; this.done[key] = 1; const p = $(`.pred[data-pred="${key}"]`); if (p && PRED[key] != null && PREDQ[key]) { const Q = PREDQ[key], n = D_.createElement('div'); n.innerHTML = predHTML(key, Q[0], Q[1], Q[2], Q[3]); const np = n.firstChild; np.classList.toggle('col', p.classList.contains('col')); p.replaceWith(np); bindPred(np); } },
  pred(key, q, opts, ans, reveal, testHint) {
    PREDV[key] = i => this.done[key] ? `<p class="verdict">${i === ans ? 'Yes, you called it.' : `You guessed <b>${opts[i]}</b>.`}</p><span class="pq">${reveal}</span>` : `<p class="verdict">Noted: <b>${opts[i]}</b>. ${testHint}</p>`;
    return predHTML(key, q, opts, ans, 'Predict first');
  },
  onPredict(key) { const el = $(`[data-pulse="${this.pulseFor && this.pulseFor[key] || ''}"]`); if (el && !S.rm) { el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse'); } },
  reset() { this.st = JSON.parse(JSON.stringify(this.st0)); renderBody(); this.update(); },
  enter() {}, leave() { this.stopAnim && this.stopAnim(); }
};
function defK(id, d) { const k = Object.assign(Object.create(KB), d, { id, done: {} }); k.st0 = JSON.parse(JSON.stringify(d.st || {})); k.st = JSON.parse(JSON.stringify(k.st0)); K[id] = k; return k; }
const mpa = v => fmt(v / 1e6) ;
const resetBtn = '<button class="lnk" type="button" data-act="reset">Reset</button>';
KB.acts = { reset() { this.reset(); } };
const withReset = a => Object.assign({ reset() { this.reset(); } }, a);
/* animate the lever from a to b over ms; used by Fly a flight, Run up, wind-down */
const LANIM = { on: false };
function leverAnim(path, ms, done) { LANIM.on = true; LANIM.t0 = now(); LANIM.ms = ms; LANIM.path = path; LANIM.done = done; }
function leverAnimTick(t) {
  if (!LANIM.on) return; const k = clamp((t - LANIM.t0) / LANIM.ms, 0, 1); const p = LANIM.path(k); S.speed = p; S.speedV = p; S.speedVel = 0; Lever.draw();
  if (k >= 1) { LANIM.on = false; const d = LANIM.done; LANIM.done = null; d && d(); }
}

/* ---------------- s1 Centrifugal stress ---------------- */
const MATSEG = [['ti64', 'Titanium'], ['in718', 'Nickel'], ['steel', 'Steel'], ['al7075', 'Alum.'], ['cfrp', 'Carbon']];
defK('s1', {
  st: { tab: 'ring', mat: 'ti64', r: .30, t: 20, a: .06, b: .25, srim: 0, rh: .25, rt: .775, k: 1, th: 100, fm: 'ti64' },
  rpm100() { return S.step === 4 ? (this.st.tab === 'blade' ? 5175 : 15000) : 2400; },
  pulseFor: { 's1:ring': 't', 's1:disc': 'a', 's1:blade': 'k' },
  anchors: ['bladeRoot0', 'rim', 'web', 'bore'],
  feelHTML() { return kit.seg('fm', 'Same rim, different metal', [['steel', 'Steel'], ['ti64', 'Titanium'], ['cfrp', 'Carbon']], this.st.fm) + `<div id="feelRo"></div>`; },
  feelLive() {
    const rpm = Lever.rpm(), M = PHYS.MAT[this.st.fm], v = PHYS.W(rpm) * 1.0, s = PHYS.ringStress(M.rho, v), tn = PHYS.tonnes(PHYS.pull(15, 1, rpm));
    const h = kit.ro([{ l: 'Pull on blade 1', v: tn < 10 ? tn.toFixed(1) : fmt(tn), u: 't' }, { l: `Rim stress, ${M.short.toLowerCase()}`, v: mpa(s), u: 'MPa' }, { l: 'of its strength', v: fmt(s / M.uts * 100), u: '%', hot: s >= M.uts * .9 }]);
    const e = $('#feelRo'); if (e && e.innerHTML !== h) e.innerHTML = h;
  },
  tryHTML() {
    const s = this.st, T = s.tab; let h = kit.tabs('tab', [['ring', 'Ring'], ['disc', 'Disc'], ['blade', 'Blade']], T);
    if (T === 'ring') h += this.pred('s1:ring', 'To stop a spinning ring bursting, you make it twice as thick. Its burst speed...', ['doubles', 'goes up a bit', 'does not change'], 2, 'Does not change. Twice the metal carries twice the load, but it also <em>is</em> twice the load. A spinning part is its own cargo.', 'Now drag the thickness slider and watch the burst speed.')
      + kit.seg('mat', '', MATSEG, s.mat) + `<div class="ctls">${kit.sl('r', 'Ring radius', .1, 1.6, .01, s.r, v => v.toFixed(2) + ' m')}${kit.sl('t', 'Thickness', 5, 80, 1, s.t, v => v + ' mm', 'Proves it does nothing', { inert: 1 })}</div>`;
    if (T === 'disc') h += this.pred('s1:disc', 'Solid disc or disc with a small hole: which has the lower peak stress?', ['solid', 'with a small hole', 'the same'], 0, 'The solid disc. Drill the tiniest hole through the centre and the stress there doubles: the hole has nowhere to pass its hoop load.', 'Now move the bore slider off zero.')
      + kit.seg('mat', '', MATSEG, s.mat) + `<div class="ctls">${kit.sl('a', 'Bore radius', 0, .15, .005, s.a, v => v ? (v * 1000).toFixed(0) + ' mm' : 'solid')}${kit.sl('b', 'Outer radius', .15, .45, .005, s.b, v => (v * 1000).toFixed(0) + ' mm')}</div>${kit.more('More controls', kit.sl('srim', 'Blade load at rim', 0, 200, 5, s.srim, v => v + ' MPa'))}`;
    if (T === 'blade') h += this.pred('s1:blade', 'Which helps more: a blade twice as thick, or one tapered to 30% at the tip?', ['twice as thick', 'tapered to 30%'], 1, 'The taper. A thicker blade carries more but weighs more, so its root stress does not move. Taking metal off the outer span removes load the root no longer has to hold.', 'Now try both: the thickness slider and the taper slider.')
      + kit.seg('mat', '', MATSEG, s.mat) + `<div class="ctls">${kit.sl('k', 'Taper (tip area ÷ root area)', .2, 1, .05, s.k, v => v.toFixed(2))}${kit.sl('th', '"Thickness"', 50, 200, 5, s.th, v => v + '%', null, { inert: 1 })}</div>${kit.more('More controls', kit.sl('rh', 'Hub radius', .15, .6, .01, s.rh, v => v.toFixed(2) + ' m') + kit.sl('rt', 'Tip radius', .4, 1.7, .01, s.rt, v => v.toFixed(3) + ' m'))}`;
    return h + `<p class="fb" id="fb"></p><div class="btnrow">${T === 'ring' ? kit.btn('spin', 'Spin it to 100%') : ''}${resetBtn}</div><p class="src">Materials: typical handbook values (MMPDS-style, ASM), about; real design uses certified minimums at temperature.</p>`;
  },
  changed(k, v, o) {
    if (k === 't' || k === 'r') { this.did('s1:ring'); this.burst = 0; }
    if (k === 'a') { if (o === 0 && v > 0) this.pinhole = 1; this.did('s1:disc'); }
    if (k === 'th') { this.thMoved = 1; if (this.kMoved) this.did('s1:blade'); }
    if (k === 'k') { this.kMoved = 1; if (this.thMoved) this.did('s1:blade'); }
    if (k === 'tab') { this.burst = 0; if (v !== 'blade' && S.speed < .3) Lever.set(70); if (v === 'disc' && !this.matPicked) this.st.mat = 'in718'; if (v !== 'disc' && !this.matPicked) this.st.mat = 'ti64'; }
    if (k === 'mat') this.matPicked = 1;
    if (k === 'rt' && this.st.rt <= this.st.rh + .1) this.st.rt = this.st.rh + .1;
    if (k === 'mat') this.burst = 0;
  },
  acts: withReset({ spin() { leverAnim(k => lerp(S.speedV, 1, easeIO(k)), 2500); } }),
  tryEnter() { if (S.speed < .3) Lever.set(70); },
  calc() {
    const s = this.st, rpm = Lever.rpm(), M = PHYS.MAT[s.mat], w = PHYS.W(rpm);
    if (S.step !== 4 || s.tab === 'ring') { const v = w * s.r, sg = M.rho * v * v, vb = PHYS.burstRim(M.uts, M.rho); return { T: 'ring', rpm, M, v, sg, pct: sg / M.uts, vb, bRpm: PHYS.RPM(vb / s.r) }; }
    if (s.tab === 'disc') { const d = PHYS.disc(s.mat, rpm, s.a, s.b, s.srim); const solid = PHYS.disc(s.mat, rpm, 0, s.b, s.srim); return { T: 'disc', rpm, M, d, solid, w }; }
    const span = PHYS.bladeSpan(M.rho, rpm, s.rh, s.rt, s.k, 100); return { T: 'blade', rpm, M, span, root: span[0][1], vt: w * s.rt };
  },
  vals() { const s = this.st; return { r: s.r.toFixed(2) + ' m', t: s.t + ' mm', a: s.a ? (s.a * 1000).toFixed(0) + ' mm' : 'solid', b: (s.b * 1000).toFixed(0) + ' mm', srim: s.srim + ' MPa', k: s.k.toFixed(2), th: s.th + '%', rh: s.rh.toFixed(2) + ' m', rt: s.rt.toFixed(3) + ' m' }; },
  scope(m) {
    const s = this.st;
    if (m.T === 'ring') {
      if (m.pct >= 1 && !this.burst && S.step === 4) { this.burst = now(); }
      const series = PHYS.MATKEYS.map(k => { const M = PHYS.MAT[k], vb = PHYS.burstRim(M.uts, M.rho); return { id: k, label: M.short, tone: k === s.mat ? 'accent' : 'metal', alpha: k === s.mat ? 1 : .55, w: k === s.mat ? 2.5 : 1.5, fn: null, pts: Array.from({ length: 41 }, (_, i) => { const v = vb * i / 40; return [v, M.rho * v * v / 1e6]; }) }; });
      const dots = PHYS.MATKEYS.map(k => { const M = PHYS.MAT[k], vb = PHYS.burstRim(M.uts, M.rho); return { x: vb, y: M.uts / 1e6, r: 5, ring: 1, tone: k === s.mat ? 'accent' : 'metal' }; });
      return { key: 's1ring', title: 'Hoop stress vs rim speed: five metals', views: [{ id: 'v', label: 'Ring', plots: [{ x: { label: 'Rim speed', unit: 'm/s', min: 0, max: 1100 }, y: { label: 'Stress', unit: 'MPa', min: 0, max: 1600 }, series, dots, live: { x: Math.min(m.v, 1100), y: MPa(m.sg), label: `${fmt(m.v)} m/s` } }] }],
        readouts: [{ l: m.v > 343 ? "Rim speed · faster than sound" : "Rim speed", v: fmt(m.v), u: "m/s" }, { l: 'Hoop stress', v: mpa(m.sg), u: 'MPa' }, { l: 'of strength', v: fmt(m.pct * 100), u: '%', hot: m.pct >= .9, w: m.pct >= 1 ? 'burst' : 'near the limit' }, { l: 'Burst speed', v: fmt(m.bRpm), u: 'rpm' }], note: 'Each line ends where that metal bursts. Same rim speed, same stress, whatever the radius.' };
    }
    if (m.T === 'disc') {
      const a = s.a, b = s.b, M = m.M, rr = Array.from({ length: 81 }, (_, i) => a + (b - a) * i / 80);
      const st = rr.map(r => [r * 1000, MPa(PHYS.discSt(M.rho, m.w, a, b, a > 0 ? r : r, s.srim * 1e6))]), sr = rr.map(r => [r * 1000, MPa(PHYS.discSr(M.rho, m.w, a, b, a > 0 ? Math.max(r, a) : r, s.srim * 1e6))]);
      const ymax = Math.max(M.uts / 1e6 * 1.15, MPa(m.d.bore) * 1.1);
      return { key: 's1disc', title: 'Stress across a flat disc', views: [{ id: 'v', label: 'Disc', plots: [{ x: { label: 'Radius', unit: 'mm', min: 0, max: 450 }, y: { label: 'Stress', unit: 'MPa', min: 0, max: Math.ceil(ymax / 200) * 200 }, series: [{ id: 'st', label: 'hoop', tone: 'accent', pts: st, w: 2.5 }, { id: 'sr', label: 'radial', tone: 'metal', pts: sr }], lines: [{ y: M.ys ? M.ys / 1e6 : null, label: 'yield', tone: 'warm', dash: 1 }, { y: M.uts / 1e6, label: 'UTS', tone: 'hot', dash: 1 }, { y: MPa(m.d.avg), label: 'average hoop', tone: 'ink2', dash: 1, left: 1 }].filter(l => l.y != null), live: { x: a * 1000, y: MPa(m.d.bore), label: `bore ${mpa(m.d.bore)} MPa` } }] }],
        readouts: [{ l: a ? 'Bore hoop stress' : 'Centre stress', v: mpa(m.d.bore), u: 'MPa', hot: M.ys && m.d.bore > M.ys, w: 'over yield' }, { l: 'Average hoop', v: mpa(m.d.avg), u: 'MPa' }, { l: 'Burst', v: fmt(m.d.burstRpm), u: 'rpm' }, { l: 'Burst margin', v: (m.d.burstRpm / 15000).toFixed(2), u: '×', hot: m.d.burstRpm / 15000 < 1.2, w: 'under 1.2' }] };
    }
    const sp = m.span.map(q => [q[0], MPa(q[1])]), ys = m.M.ys || m.M.uts;
    return { key: 's1blade', title: 'Stress along the blade', views: [{ id: 'v', label: 'Blade', plots: [{ x: { label: 'Radius', unit: 'm', min: 0, max: 1.75 }, y: { label: 'Stress', unit: 'MPa', min: 0, max: Math.max(1000, Math.ceil(MPa(m.root) * 1.15 / 100) * 100) }, series: [{ id: 'sp', label: '', tone: 'accent', pts: sp, w: 2.5, fill: 1 }], lines: [{ y: ys / 1e6, label: m.M.ys ? 'yield' : 'UTS', tone: 'warm', dash: 1 }], dots: [{ x: s.rh, y: MPa(m.root), r: 5, tone: 'accent', label: `root ${mpa(m.root)} MPa` }], live: null }] }],
      readouts: [{ l: 'Root stress', v: mpa(m.root), u: 'MPa', hot: m.root > ys, w: 'over yield' }, { l: 'of yield', v: fmt(m.root / ys * 100), u: '%' }, { l: 'Tip speed', v: fmt(m.vt), u: 'm/s' }, { l: '"Thickness"', v: this.st.th, u: '%' }] };
  },
  fb(m) {
    if (S.step !== 4) return '';
    if (m.T === 'ring') { const p = m.pct; if (p >= 1) return [`Burst at ${fmt(m.vb)} m/s rim speed. Change the radius and try again: it bursts at the same rim speed.`, 1]; if (p >= .9) return ['Past yield: it is stretching for good.', 1]; if (p >= .6) return 'Working hard. Real discs live here.'; return this.done['s1:ring'] ? `Thickness ${this.st.t} mm and the stress has not moved: the extra metal is extra cargo.` : 'Comfortable.'; }
    if (m.T === 'disc') { if (this.pinhole && this.st.a > 0) return `You just drilled a pinhole. Centre stress went from ${mpa(m.solid.bore)} to ${mpa(m.d.bore)} MPa.`; return m.d.burstRpm < 15000 * 1.2 ? ['Burst margin under 1.2: rules want burst above about 120% of maximum speed.', 1] : 'A flat disc wastes metal at the rim and overloads the bore. Hence the cotton-reel shape.'; }
    if (this.thMoved && Math.abs(this.st.th - 100) > 1) return `Thickness ${this.st.th}%: root stress still ${mpa(m.root)} MPa. A fatter blade is not a safer blade.`;
    return this.st.k < .95 ? `Tapered to ${this.st.k.toFixed(2)}: root stress down to ${mpa(m.root)} MPa. A <em>tapered</em> blade is a safer blade.` : 'A uniform blade: no area in the root-stress formula at all.';
  },
  say(m) { if (S.step !== 4) return ''; if (m.T === 'ring') return `Hoop stress ${mpa(m.sg)} megapascals, ${fmt(m.pct * 100)} percent of strength`; if (m.T === 'disc') return `Bore stress ${mpa(m.d.bore)} megapascals`; return `Root stress ${mpa(m.root)} megapascals`; },
  rig(r, st) {
    const m = this.m, s = this.st; r.sel = 0; r.lens = 'stress';
    const ys = 880e6;
    r.stress = x => .15 + .85 * S.speedV * S.speedV * (1 - .55 * x); r.bladeStress = q => S.speedV * S.speedV * .45 * (1 - q);
    if (st === 1) { r.labels = [{ at: 'bladeTip0', t: 'Pull: ' + (PHYS.tonnes(PHYS.pull(15, 1, Lever.rpm()))).toFixed(1) + ' t', hot: S.speedV > .9 }, { at: 'rim', t: 'Hoop stress' }]; }
    if (st === 4) {
      if (m.T === 'ring') { r.disc = 'ring'; r.stress = () => m.pct * m.M.uts / (m.M.ys || m.M.uts); r.bladeStress = null; r.burst = this.burst || 0; r.labels = [{ at: 'rim', t: `Hoop ${mpa(m.sg)} MPa`, hot: m.pct >= .9 }]; }
      else if (m.T === 'disc') { r.disc = 'flat'; r.bore = s.a; r.discB = s.b; const Y = m.M.ys || m.M.uts; r.stress = x => { const rr = s.a + (s.b - s.a) * x; return PHYS.discSt(m.M.rho, m.w, s.a, s.b, rr, s.srim * 1e6) / Y; }; r.bladeStress = null; r.labels = [{ at: 'bore', t: `Bore ${mpa(m.d.bore)} MPa`, hot: m.d.bore > Y }, { at: 'rim', t: 'Hoop stress' }]; }
      else { r.iso = true; const Y = m.M.ys || m.M.uts; r.bladeStress = q => { const i = Math.round(q * 99); return m.span[i] ? m.span[i][1] / Y : 0; }; r.labels = [{ at: 'bladeRoot0', t: `Root ${mpa(m.root)} MPa`, hot: m.root > Y }]; r.pose = 'blade'; }
    }
    r.aria = 'Disc and 24 blades, coloured by stress' + (st === 4 && m.T === 'disc' ? `; bore at ${fmt(m.d.bore / (m.M.ys || m.M.uts) * 100)} percent of yield` : '');
  }
});

/* ---------------- s2 Finite elements ---------------- */
defK('s2', {
  st: { n: 1, quad: 0, taper: false, sup: false, fn: 1 },
  pulseFor: { 's2:try': 'n' },
  anchors: ['bore', 'web', 'bladeRoot0', 'bladeMid0'],
  feelHTML() { return kit.seg('fn', 'Bricks in blade 1', [[1, '1'], [2, '2'], [4, '4'], [8, '8']], this.st.fn) + '<div id="feelRo"></div>'; },
  feelLive() { const f = PHYS.fe(this.st.fn, false, 1, 5175); const h = kit.ro([{ l: 'Root stress, FE', v: mpa(f.root), u: 'MPa' }, { l: 'Exact', v: mpa(f.exact.root), u: 'MPa' }, { l: 'Error', v: (f.errRoot * 100).toFixed(1), u: '%', hot: Math.abs(f.errRoot) > .1 }]); const e = $('#feelRo'); if (e && e.innerHTML !== h) e.innerHTML = h; },
  tryEnter() { if (S.speed < .5) Lever.set(100); },
  tryHTML() {
    const s = this.st;
    return this.pred('s2:try', 'A model with <em>one</em> element gets the blade\'s tip movement...', ['badly wrong', 'roughly right', 'exactly right'], 2, 'Exactly right. And its root stress is 41% too low. An FE model can be perfect where you are not looking and wrong where you are.', 'Now read the tip and root errors, then add bricks.')
      + kit.seg('n', 'Elements', [1, 2, 4, 8, 16, 32].map(n => [n, n]), s.n) + kit.seg('quad', 'Element type', [[0, 'Linear'], [1, 'Quadratic']], s.quad)
      + kit.more('More controls', kit.tg('taper', 'Tapered blade (k = 0.4)', s.taper) + kit.tg('sup', 'Show where FE is most accurate', s.sup))
      + `<p class="fb" id="fb"></p><div class="btnrow">${resetBtn}</div>`;
  },
  changed(k, v) { if (k === 'n' && v > 1) this.did('s2:try'); },
  calc() {
    const s = this.st, rpm = Math.max(Lever.rpm(), 50), kk = s.taper ? .4 : 1;
    const f = PHYS.fe(s.n, !!s.quad, kk, rpm);
    const conv = [1, 2, 4, 8, 16, 32].map(n => { const g = PHYS.fe(n, !!s.quad, kk, rpm); return [n, Math.abs(g.errRoot) * 100, Math.abs(g.errTip) * 100]; });
    return { f, conv, rpm, kk };
  },
  scope(m) {
    const f = m.f, ex = f.exact, s = this.st, rr = Array.from({ length: 61 }, (_, i) => .25 + .525 * i / 60);
    const exact = rr.map(r => [r, MPa(ex.sig(r))]), fe = f.stress.map(q => [q[0], MPa(q[1])]);
    const ymax = Math.max(50, Math.ceil(MPa(ex.root) * 1.2 / 50) * 50);
    const dots = [{ x: .25, y: MPa(f.root), r: 5, tone: 'accent', label: `${(f.errRoot * 100).toFixed(1)}%` }];
    if (s.sup && !s.quad) { const h = .525 / s.n; for (let e = 0; e < s.n; e++) { const xm = .25 + h * (e + .5); dots.push({ x: xm, y: MPa(ex.sig(xm)), r: 4, tone: 'cold' }); } }
    const pts = m.conv.filter(q => q[1] > 1e-6), tip = m.conv.filter(q => q[2] > 1e-6);
    const g0 = pts[0] ? pts[0][1] : 40;
    return { key: 's2', title: 'Lego blade: FE vs exact', views: [
      { id: 'st', label: 'Stress', plots: [{ x: { label: 'Radius', unit: 'm', min: .2, max: .8 }, y: { label: 'Stress', unit: 'MPa', min: 0, max: ymax }, series: [{ id: 'ex', label: 'exact', tone: 'ink', pts: exact, labelAt: .1 }, { id: 'fe', label: s.quad ? 'FE quadratic' : 'FE linear', tone: 'accent', pts: fe, w: 2.5, labelAt: .55 }], dots }] },
      { id: 'cv', label: 'Error', plots: [{ x: { label: 'Elements', unit: '', min: 1, max: 32, log: 1, ticks: [1, 2, 4, 8, 16, 32], tf: v => String(v) }, y: { label: 'Error', unit: '%', min: .001, max: 100, log: 1, tf: v => v >= 1 ? fmt(v) : v >= .01 ? String(v) : '10' + supd(Math.round(Math.log10(v))) }, series: [{ id: 'g1', label: 'halves each time', tone: 'ink3', dash: 1, w: 1, pts: [[1, g0], [32, g0 / 32]] }, { id: 'g2', label: 'quarters each time', tone: 'ink3', dash: 1, w: 1, pts: [[1, g0], [32, g0 / 1024]] }, { id: 'rt', label: 'root stress', tone: 'accent', pts, w: 2 }, { id: 'rd', tone: 'accent', dots: 1, pts, r: 4 }, { id: 'tp', label: tip.length ? 'tip movement' : '', tone: 'cold', pts: tip }, { id: 'td', tone: 'cold', dots: 1, pts: tip, r: 4 }], lines: [{ x: s.n, tone: 'accent' }] }], note: tip.length ? '' : 'Tip movement error is zero for every n here: a 1D quirk, so it does not appear on a log scale.' }
    ], readouts: [{ l: 'Root stress, FE', v: mpa(f.root), u: 'MPa' }, { l: 'Exact', v: mpa(ex.root), u: 'MPa' }, { l: 'Error', v: (f.errRoot * 100 >= 0 ? '+' : '') + (f.errRoot * 100).toFixed(1), u: '%', hot: Math.abs(f.errRoot) > .1, w: 'too coarse' }, { l: 'Root pull ✓ balances', v: fmt(f.rN / 1000), u: 'kN' }], note: `On a 6 cm² root the reaction, ${fmt(f.rN / 1000)} kN (${fmt(f.rN / 9810, 1)} tonnes), equals the total spin load, ${fmt(f.tN / 1000)} kN ✓` };
  },
  fb(m) { const f = m.f, s = this.st; if (s.quad && s.n >= 4) return 'Smarter bricks beat more bricks: 4 quadratic elements match 32 linear ones.'; if (s.n === 1 && !s.quad && !s.taper) return `One brick. Tip movement is spot on. Root stress is ${Math.abs(f.errRoot * 100).toFixed(1)}% low. The brick can only hold one stress, so it reports its average.`; if (s.n >= 8 && !s.quad) return 'Error halves every time you double the bricks. That steady pattern is how you know to trust it.'; if (s.taper) return `Tapered: now even the tip is off (${(f.errTip * 100).toFixed(2)}%). The 1D quirk only holds for a uniform bar.`; return `${s.n} bricks: root stress error ${(f.errRoot * 100).toFixed(1)}%. Keep doubling.`; },
  say(m) { return `Root stress error ${(m.f.errRoot * 100).toFixed(1)} percent`; },
  rig(r, st) {
    r.sel = 0; r.lens = 'stress'; r.iso = st === 4 || st === 1;
    if (st === 1 || st === 4) { const n = st === 1 ? this.st.fn : this.st.n, f = st === 1 ? PHYS.fe(n, false, 1, 5175) : this.m.f; r.bricks = n; r.nodes = true; const ys = 880e6; r.bladeStress = q => { const e = Math.min(n - 1, Math.floor(q * n)); const p = f.stress[e * 2] || f.stress[0]; return (p ? p[1] : 0) / ys * Math.max(S.speedV * S.speedV, st === 1 ? 1 : 0); }; r.stretch = st === 4 ? 1 : 0; r.tag = st === 4 ? 'stretch exaggerated × 200' : ''; }
    r.aria = 'Blade 1 split into finite-element bricks, coloured by element stress';
  }
});

/* ---------------- s3 Fatigue ---------------- */
defK('s3', {
  st: { mat: 'ti64', sm: 400, sa: 150, rate: 'hcf', tie: true, rows: [[760, 1], [450, 1], [300, 30]], vib: false },
  pulseFor: {},
  feelScope: true,
  anchors: ['bore', 'bladeRoot0', 'bladeRoot0', 'turb'],
  feelHTML() { return `<div class="btnrow">${kit.btn('fly', 'Fly a flight', { ico: 'play' })}</div>${kit.tg('vib', 'Add vibration', this.st.vib)}<p class="mini" id="flights">Flights: ${this.flights || 0}</p>`; },
  enter() { this.trace = []; },
  acts: withReset({ fly() { leverAnim(k => Math.sin(Math.PI * k) ** 2 * (k < .5 ? 1 : 1), 3000, () => { this.flights = (this.flights || 0) + 1; const e = $('#flights'); if (e) e.textContent = 'Flights: ' + this.flights; }); } }),
  feelTick(t) { if (!this.trace) this.trace = []; const s = 400 * S.speedV * S.speedV + (this.st.vib ? 40 * Math.sin(t / 1000 * 2 * Math.PI * 9) * Math.min(1, S.speedV * 3) : 0); this.trace.push([t / 1000, s]); while (this.trace.length && this.trace[0][0] < t / 1000 - 6) this.trace.shift(); },
  tryEnter() { if (S.speed < .5) Lever.set(100); },
  tryHTML() {
    const s = this.st, F = PHYS.FAT[s.mat];
    return `${kit.seg('mat', 'Material', [['ti64', 'Ti-6Al-4V'], ['in718', 'IN718']], s.mat)}${kit.seg('rate', 'Cycle rate', [['lcf', '1 per flight (4 a day)'], ['hcf', '1,200 Hz vibration']], s.rate)}<div class="ctls">${kit.sl('sa', 'Vibration (alternating) stress', 0, 800, 5, s.sa, v => v + ' MPa')}</div>${kit.tg('tie', 'Tie mean stress to speed (400 MPa × speed²)', s.tie)}<p class="mini">Drag the orange point on the Goodman diagram too. ${kit.toy}</p>`
      + kit.more('Flight mix (Miner)', `<table class="minitbl"><tr><th>Cycle</th><th>σ<sub>ar</sub> MPa</th><th>per flight</th></tr>${['Full take-off cycle', 'Reverse-thrust blip', 'Gust / throttle ripple'].map((n, i) => `<tr><td>${n}</td><td><input type="number" inputmode="decimal" data-row="${i}" data-c="0" value="${s.rows[i][0]}" aria-label="${n} stress"></td><td><input type="number" inputmode="decimal" data-row="${i}" data-c="1" value="${s.rows[i][1]}" aria-label="${n} cycles per flight"></td></tr>`).join('')}</table><div id="miner"></div>`)
      + `<p class="fb" id="fb"></p><div class="btnrow">${resetBtn}</div>`;
  },
  bindExtra(st, root) { $$('input[data-row]', root).forEach(i => i.addEventListener('input', () => { const v = +i.value; if (v > 0) { this.st.rows[+i.dataset.row][+i.dataset.c] = v; this.update(); } })); },
  changed(k, v) { if (k === 'sa') this.st.sa = v; },
  calc() {
    const s = this.st, F = PHYS.FAT[s.mat];
    if (s.tie) s.sm = Math.round(400 * S.speedV * S.speedV);
    const L = PHYS.fatigueLife(s.mat, s.sm, s.sa), rateHz = s.rate === 'hcf' ? 1200 : 4 / 86400;
    const mi = PHYS.miner(s.rows.map(r => ({ sar: r[0], n: r[1] })), s.mat);
    return { F, L, secs: L.N / rateHz, mi };
  },
  vals() { return { sa: this.st.sa + ' MPa' }; },
  scope(m) {
    if (S.step === 1) { const tr = this.trace || [], t1 = tr.length ? tr[tr.length - 1][0] : 6; return { key: 's3feel', title: 'Stress at the blade root over time', views: [{ id: 't', label: 'Trace', plots: [{ x: { label: 'Time', unit: 's', min: t1 - 6, max: t1, tf: v => '' }, y: { label: 'Stress', unit: 'MPa', min: 0, max: 500 }, series: [{ id: 'tr', tone: 'accent', pts: tr.slice(), w: 2 }] }] }], readouts: [{ l: 'Flights', v: this.flights || 0 }, { l: 'Root stress now', v: fmt(400 * S.speedV * S.speedV), u: 'MPa' }], note: 'One push of the lever up and back = one big slow cycle: one flight. The ripple on top is vibration.' }; }
    const s = this.st, F = m.F, L = m.L;
    const life = N => { const sar = F.A * Math.pow(N, F.b); return { id: 'c' + N, label: N === 1e4 ? '10⁴' : N === 1e5 ? '10⁵' : '10⁶', labelAt: .04, tone: 'warm', alpha: .6, w: 1, dash: 1, pts: [[0, sar], [F.uts, 0]] }; };
    const gd = { x: { label: 'Mean stress', unit: 'MPa', min: 0, max: F.uts }, y: { label: 'Alternating', unit: 'MPa', min: 0, max: 800 },
      bands: [{ poly: [[0, 0], [0, F.se], [F.uts, 0]], tone: 'cold', alpha: .16, label: 'infinite life', ly: 60 }, { poly: [[0, F.se], [0, 800], [F.uts, 800], [F.uts, 0]], tone: 'warm', alpha: .06 }],
      series: [life(1e4), life(1e5), life(1e6), { id: 'gl', label: 'Goodman', tone: 'ink', pts: [[0, F.se], [F.uts, 0]], w: 2, labelAt: .25 }, { id: 'yl', label: 'yield', tone: 'hot', dash: 1, pts: [[0, F.ys], [F.ys, 0]], labelAt: .5 }],
      points: [{ id: 'op', x: s.sm, y: s.sa, drag: 'xy', label: 'Operating point: mean and alternating stress', vt: `mean ${s.sm} MPa, alternating ${s.sa} MPa`, on: (x, y) => { s.tie = false; const t = $('[data-tg="tie"]'); t && t.setAttribute('aria-pressed', 'false'); s.sm = Math.round(x / 5) * 5; s.sa = Math.round(y / 5) * 5; const i = $('#c-sa'); if (i) { i.value = s.sa; i.style.setProperty('--f', s.sa / 8 + '%'); } this.update(); this.paintVals(); } }] };
    const sn = { x: { label: 'Cycles to failure', unit: '', min: 1e3, max: 1e9, log: 1 }, y: { label: 'σ fully reversed', unit: 'MPa', min: 0, max: 1200 }, series: [{ id: 'sn', label: 'S-N', tone: 'ink', fn: N => F.A * Math.pow(N, F.b), w: 2 }], lines: [{ y: F.se, label: 'endurance (10⁷)', tone: 'cold', dash: 1 }], live: isFinite(L.sar) ? { x: clamp(L.N, 1e3, 1e9), y: Math.min(L.sar, 1200), label: L.N > 1e9 ? '> 10⁹' : sci(L.N) } : null };
    const friendly = friendlyTime(m.secs);
    return { key: 's3', title: 'Goodman playground', views: [{ id: 'g', label: 'Goodman', plots: [gd] }, { id: 'sn', label: 'S-N curve', plots: [sn] }],
      readouts: [{ l: 'σ fully reversed', v: isFinite(L.sar) ? fmt(L.sar) : '∞', u: 'MPa' }, { l: 'Cycles to failure', v: L.N > 1e9 ? '> 10⁹' : sci(L.N) }, { l: 'Time to failure', v: friendly.replace(/ (seconds|minutes|hours|days|years)$/, ''), u: (friendly.match(/(seconds|minutes|hours|days|years)$/) || [''])[0], hot: L.N < 1e7 && s.rate === 'hcf', w: 'finite' }, { l: 'Safety factor', v: L.sf.toFixed(2), u: '×', hot: L.sf < 1, w: 'below 1' }] };
  },
  fb(m) {
    const L = m.L, mi = m.mi; const e = $('#miner'); if (e) { const tones = ['#ff4f00', '#ffb14a', '#b8b2a6']; e.innerHTML = `<div class="bar">${mi.shares.map((x, i) => `<i style="width:${(x * 100).toFixed(1)}%;background:${tones[i]}"></i>`).join('')}</div><p class="mini">Damage per flight ${sci(mi.D)}; flights to failure about ${fmt(mi.flights)}. Shares: ${mi.shares.map(x => fmt(x * 100) + '%').join(' · ')}. The single big cycle dominates.</p>`; }
    if (L.yields) return ['It yields on the first cycle.', 1];
    if (this.st.sa <= L.allow) return 'Below the line: this blade will outlive the aircraft.';
    return [`Finite life: ${friendlyTime(m.secs)}. ${this.st.rate === 'hcf' ? 'In HCF that means redesign, not "inspect".' : 'In LCF that is a counted, declared life.'}`, 1];
  },
  say(m) { return S.step === 4 ? `Cycles to failure ${m.L.N > 1e9 ? 'more than a billion' : sci(m.L.N)}` : ''; },
  rig(r, st) {
    r.sel = 0; r.lens = 'stress'; r.pose = 'blade';
    const sa = st === 4 ? this.st.sa : (this.st.vib ? 150 : 0);
    r.bladeStress = q => (400 * S.speedV * S.speedV + sa * .5) / 880 * (1 - q) ; r.vib = sa ? { amp: clamp(sa / 500, 0, 1), mode: '1F', others: 0 } : null;
    if (st === 4 && this.m.secs < 3600) { r.crack = .3; r.labels = [{ at: 'bladeRoot0', t: 'Crack starting', hot: 1 }]; }
    if (sa) r.tag = 'movement exaggerated';
    r.aria = 'Blade 1 with its root coloured by stress' + (sa ? ', shivering' : '');
  }
});

/* ---------------- s5 Campbell ---------------- */
defK('s5', {
  st: { scale: 1, zeta: .005, exc: 'clean', tapT: 0 },
  pulseFor: { 's5:try': 'scale' },
  anchors: ['ring', 'bladeMid0', 'bladeTip0', 'bladeTip0'],
  feelHTML() { return `<div class="btnrow">${kit.btn('tap', 'Tap the blade', { ico: 'bolt' })}</div><div id="metro" class="mini"></div>`; },
  acts: withReset({ tap() { this.st.tapT = now(); sndTap([110, 320, 410]); }, runup() { this.trace = []; leverAnim(k => k, 8000); } }),
  feelLive() {
    const rpm = Lever.rpm(), push = 3 * rpm / 60, f = PHYS.modeF(110, 2.5, rpm), near = Math.abs(push - f) / f < .05;
    const e = $('#metro'); if (!e) return;
    const h = `${kit.ro([{ l: 'Pushes per second (3 per turn)', v: fmt(push), u: 'Hz' }, { l: 'Blade note (1F)', v: fmt(f), u: 'Hz', hot: near }])}<p class="p">${near ? '<b>That is resonance: the pushes arrive in step with the swing.</b> Like pushing a child on a swing at exactly the right moment.' : push < f ? 'Pushes too slow for the note. Speed up.' : 'Pushes now faster than the note: out of step again.'}</p>`;
    if (e.innerHTML !== h) e.innerHTML = h;
  },
  tryHTML() {
    const s = this.st;
    return this.pred('s5:try', 'A blade resonates dangerously at one engine speed. You make the blade stiffer. Is it safer?', ['yes', 'no', 'depends where the resonance moves'], 2, 'Depends. Stiffer moves every crossing to a higher speed: out of the start-up range, maybe, and straight into cruise.', 'Now drag the blade stiffness up past 147%.')
      + `<div class="ctls">${kit.sl('scale', 'Blade stiffness', .7, 1.7, .01, s.scale, v => fmt(v * 100) + '%')}</div>${kit.seg('exc', 'Excitation', [['clean', 'Clean inlet'], ['struts', '5 struts'], ['xwind', 'Crosswind']], s.exc)}`
      + kit.more('More controls', kit.sl('zeta', 'Damping ζ', .002, .02, .001, s.zeta, v => v.toFixed(3)))
      + `<p class="fb" id="fb"></p><div class="btnrow">${kit.btn('runup', 'Run up', { ico: 'play' })}${resetBtn}</div>`;
  },
  changed(k, v) { if (k === 'scale' && (v > 1.47 || v < .93)) this.did('s5:try'); },
  enter() { this.trace = []; this.lastRpm = 0; },
  calc() {
    const s = this.st, rpm = Lever.rpm(), ex = PHYS.EXC[s.exc];
    const X = PHYS.bladeResponse(rpm, s.scale, s.zeta, ex);
    const cross = []; PHYS.MODES.forEach(m => { for (let n = 1; n <= 10; n++) { const c = PHYS.crossRpm(m.f0 * s.scale, m.S, n); if (c < 5500) cross.push({ m: m.id, n, rpm: c, f: n * c / 60, F: ex[n] }); } });
    const near = cross.filter(c => c.F >= .2).sort((a, b) => Math.abs(a.rpm - rpm) - Math.abs(b.rpm - rpm))[0];
    const c2 = PHYS.crossRpm(110 * s.scale, 2.5, 2), c3 = PHYS.crossRpm(110 * s.scale, 2.5, 3);
    if (LANIM.on && this.trace) this.trace.push([rpm, X.disp]);
    let passed = null; const lo = Math.min(this.lastRpm || 0, rpm), hi = Math.max(this.lastRpm || 0, rpm);
    if (hi - lo > 1) passed = cross.find(c => c.m === '1F' && c.F >= .3 && c.rpm > lo && c.rpm <= hi);
    if (passed) this.passed = { c: passed, t: now() };
    this.lastRpm = rpm;
    return { rpm, X, cross, near, c2, c3, ex };
  },
  vals() { return { scale: fmt(this.st.scale * 100) + '%', zeta: this.st.zeta.toFixed(3) }; },
  scope(m) {
    const s = this.st, modes = PHYS.MODES.map(md => ({ id: md.id, label: md.id, tone: 'warm', w: 2.5, fn: rpm => PHYS.modeF(md.f0, md.S, rpm, s.scale) }));
    const eos = []; for (let n = 1; n <= 10; n++) eos.push({ id: 'e' + n, label: n * 5500 / 60 <= 600 ? n + 'EO' : '', tone: 'ink3', w: 1, ltone: 'ink2', pts: [[0, 0], [Math.min(5500, 600 * 60 / n), Math.min(600, n * 5500 / 60)]] });
    const dots = m.cross.map(c => ({ x: c.rpm, y: c.f, r: 3 + 7 * c.F, ring: 1, tone: c.m === '1F' ? 'accent' : 'warm' }));
    const resp = Array.from({ length: 221 }, (_, i) => { const r = 5500 * i / 220; return [r, PHYS.bladeResponse(r, s.scale, s.zeta, m.ex).disp]; });
    const series2 = [{ id: 'rs', tone: 'accent', pts: resp, w: 1.5, fill: 1, alpha: .8 }]; if (this.trace && this.trace.length > 1) series2.push({ id: 'tr', tone: 'ink', pts: this.trace.slice(), w: 2 });
    return { key: 's5', title: 'Campbell diagram', views: [{ id: 'c', label: 'Campbell', plots: [
      { h: 2.2, noXTicks: 1, x: { label: 'Speed', unit: 'rpm', min: 0, max: 5500 }, y: { label: 'Frequency', unit: 'Hz', min: 0, max: 600 }, bands: [{ x0: 3800, x1: 4600, tone: 'cold', alpha: .14, label: 'cruise', ly: 580 }], series: eos.concat(modes), dots, lines: [{ x: 5000, label: 'red line', tone: 'hot', row: 1 }], live: { x: m.rpm, y: PHYS.modeF(110, 2.5, m.rpm, s.scale), label: fmt(m.rpm) + ' rpm' } },
      { h: 1, x: { label: 'Speed', unit: 'rpm', min: 0, max: 5500 }, y: { label: 'Tip swing', unit: '', min: 0, max: 1, ticks: [0, 1], tf: v => v ? 'big' : '0' }, series: series2, live: { x: m.rpm, y: m.X.disp } }] }],
      readouts: [{ l: 'Speed', v: fmt(m.rpm), u: 'rpm' }, { l: m.near ? `nearest: ${m.near.n}EO × ${m.near.m}` : 'nearest crossing', v: m.near ? fmt(m.near.rpm) : '-', u: 'rpm' }, { l: '1F/2EO above red line', v: isFinite(m.c2) ? fmt((m.c2 / 5000 - 1) * 100, 1) : '-', u: '%', hot: m.c2 < 5000, w: 'inside range' }, { l: 'Tip swing', v: fmt(m.X.disp * 100), u: '%', hot: m.X.disp > .5, w: 'resonant' }] };
  },
  fb(m) {
    const s = this.st;
    if (this.passed && now() - this.passed.t < 3500) return [`You just flew through ${this.passed.c.n}EO. Passing quickly is fine. Sitting here is not.`, 1];
    if (s.scale < .93) return [`2EO now crosses at ${fmt(m.c2)} rpm: inside the running range. Too soft.`, 1];
    if (m.c3 >= 3800 && m.c3 <= 4600) return ['3EO has climbed into the cruise band. Stiffer made it worse.', 1];
    const inBand = m.cross.some(c => c.F >= .3 && c.rpm >= 3800 && c.rpm <= 4600);
    if (!inBand && m.c2 > 5000) return 'Between the lines across the whole cruise band. That is a tuned blade.';
    return 'Rings mark crossings: an engine order meeting a blade note. Bigger rings push harder.';
  },
  say(m) { return m.near ? `Nearest crossing ${m.near.n} E O by ${m.near.m} at ${fmt(m.near.rpm)} rpm` : ''; },
  rig(r, st) {
    r.sel = 0; r.lens = 'vib'; r.pose = 'blade';
    if (st === 1) { const tap = this.st.tapT ? Math.exp(-(now() - this.st.tapT) / 900) : 0, rpm = Lever.rpm(); const X = PHYS.bladeResponse(rpm, 1, .005, { 1: 0, 2: 0, 3: 1, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0, 10: 0 }); r.vib = { amp: Math.max(tap, X.disp * 2.2), mode: '1F', others: .2 }; r.strobe = true; }
    if (st === 4) { const X = this.m.X; r.vib = { amp: X.disp, mode: X.dom.mode || '1F', others: .2 }; r.ghost = true; r.labels = [{ at: 'bladeTip0', t: `${X.dom.n || 1}EO × ${X.dom.mode || '1F'}`, hot: X.disp > .5 }]; }
    if (r.vib) r.tag = 'movement exaggerated';
    r.aria = 'Blade 1 vibrating in its ' + ((r.vib && r.vib.mode) || '1F') + ' mode';
  }
});
