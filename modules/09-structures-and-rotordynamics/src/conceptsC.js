/* ---------------- s6 Rotordynamics ---------------- */
const RATES = { slow: 200, brisk: 1000, snap: 5000 };
defK('s6', {
  st: { mu: 3.3, zeta: .05, orbit: true, rate: 'brisk', multi: false, cg: 0, ca: 0 },
  anchors: ['shaft', 'brgF', 'shaftMid', 'disc'],
  pulseFor: {},
  feelHTML() { if (!this.strobeSet) { this.strobeSet = 1; S.strobe = true; syncToggles(); } return `<div id="beat" class="mini"></div>${kit.tg('strobe6', 'Strobe: ride with the rotor', S.strobe).replace('data-tg=', 'data-x=')}`; },
  enter() { this.bal = null; this.run = null; },
  feelLive() {
    const r = Lever.rpm() / 4000, b = C.s6.feel.beats, i = r < .85 ? 0 : r < 1.15 ? 1 : 2;
    const e = $('#beat'); if (e) { const t0 = b[i].replace(/^[A-Za-z ]+: /, ''), h = `<p class="p"><b>${['Slow', 'Critical', 'Fast'][i]}:</b> ${t0.charAt(0).toLowerCase() + t0.slice(1)}</p>`; if (e.innerHTML !== h) e.innerHTML = h; }
    const t = $('[data-x="strobe6"]'); if (t) t.setAttribute('aria-pressed', S.strobe);
  },
  tryHTML() {
    const s = this.st;
    return this.pred('s6:try', 'Spin an unbalanced shaft faster and faster. Its vibration...', ['keeps growing', 'peaks at one speed, then gets smaller', 'stays the same'], 1, 'It peaks at the critical speed, then calms. Above it, the shaft swings its heavy side inward and spins around its own centre of mass. Engines live up there.', 'Now sweep the lever past 4,000 rpm, or press Run up.')
      + `<div class="ctls">${kit.sl('mu', 'Unbalance at 0.3 m', .5, 20, .1, s.mu, v => v.toFixed(1) + ' g')}${kit.sl('zeta', 'Damping ζ', .01, .3, .01, s.zeta, v => v.toFixed(2))}</div>${kit.seg('rate', 'Run-up rate', [['slow', 'Slow 200 rpm/s'], ['brisk', 'Brisk 1,000'], ['snap', 'Snap 5,000']], s.rate)}`
      + kit.more('Balance it', `<p class="mini">A hidden unbalance sits somewhere. Below critical the high spot points at the heavy spot. Put your weight opposite.</p><div class="btnrow">${kit.btn('newbal', 'New hidden unbalance')}</div><div class="ctls">${kit.sl('cg', 'Correction weight', 0, 10, .1, s.cg, v => v.toFixed(1) + ' g')}${kit.sl('ca', 'Its angle', 0, 355, 5, s.ca, v => v + '°')}</div><div id="balv"></div>`)
      + kit.more('A real rotor has several', kit.tg('multi', 'Show three modes: bounce, rock, bend', s.multi))
      + `<p class="fb" id="fb"></p><div class="btnrow">${kit.btn('runup', 'Run up', { ico: 'play', pulse: 'runup' })}${kit.tg('orbit', 'Orbit trace', s.orbit).replace('class="tg"', 'class="tg" style="width:auto;flex:1"')}${resetBtn}</div>`;
  },
  bindExtra(st, root) { const t = $('[data-x="strobe6"]', root); if (t) t.addEventListener('click', () => { toggle('strobe'); t.setAttribute('aria-pressed', S.strobe); }); },
  changed(k) { if (k === 'strobe6') { this.st.strobe6 = false; } },
  tryEnter() { if (S.speed < .2) Lever.set(40); },
  acts: withReset({
    runup() {
      const r1 = 2.2, alpha = RATES[this.st.rate] / 4000 / PHYS.wn(), res = PHYS.runUp(alpha, this.st.zeta, .4, r1, alpha > 1e-3 ? .02 : .05, true);
      const e = this.st.mu * 1e-3 * .3 / 50 * 1e6; this.run = { trace: res.trace.map(q => [q[0] * 4000, q[1] * e]), peak: res.peak * e, rPk: res.rPk, steady: PHYS.jeffA(PHYS.jeffPeakR(this.st.zeta), this.st.zeta) * e, rate: this.st.rate, t0: now() };
      const ms = S.rm ? 1 : 3500; leverAnim(k => .4 * 4000 / 10000 + (r1 * 4000 / 10000 - .16) * k, ms, () => { this.run.done = 1; this.update(); });
      this.did('s6:try');
    },
    newbal() { const g = PHYS.gauss(PHYS.mulberry32((Math.random() * 1e9) | 0)); this.bal = { m: 2 + 6 * Math.random(), a: Math.floor(Math.random() * 72) * 5 }; void g; this.update(); }
  }),
  calc() {
    const s = this.st, rpm = Lever.rpm(), r = rpm / 4000, eM = s.mu * 1e-3 * .3 / 50, e = eM * 1e6;
    let A = PHYS.jeffA(r, s.zeta) * e, ph = PHYS.jeffPhase(r, s.zeta);
    if (s.multi) A = PHYS.multiMode(rpm, e).A;
    const F = PHYS.JR.k * A * 1e-6;
    if (Math.abs(r - 1) < .03) this.did('s6:try'); if (r > 1.5 && this.sawCrit) this.did('s6:try'); if (Math.abs(r - 1) < .1) this.sawCrit = 1;
    let bal = null; if (this.bal) { const ux = this.bal.m * Math.cos(this.bal.a * Math.PI / 180) + s.cg * Math.cos(s.ca * Math.PI / 180), uy = this.bal.m * Math.sin(this.bal.a * Math.PI / 180) + s.cg * Math.sin(s.ca * Math.PI / 180); bal = { res: Math.hypot(ux, uy), ux, uy }; }
    return { rpm, r, e, A, ph, F, bal };
  },
  vals() { const s = this.st; return { mu: s.mu.toFixed(1) + ' g', zeta: s.zeta.toFixed(2), cg: s.cg.toFixed(1) + ' g', ca: s.ca + '°' }; },
  scope(m) {
    const s = this.st, e = m.e, amp = rpm => s.multi ? PHYS.multiMode(rpm, e).A : PHYS.jeffA(rpm / 4000, s.zeta) * e;
    const ymax = Math.max(e * 2.5, Math.min(e / (2 * s.zeta) * 1.15, e * 60));
    const series = [{ id: 'a', tone: 'accent', w: 2.5, n: 240, fn: amp, label: s.multi ? 'three modes' : 'steady' }];
    if (this.run) { const k = this.run.done ? 1 : clamp((now() - this.run.t0) / 3500, 0, 1), n = Math.max(2, Math.round(this.run.trace.length * k)); series.push({ id: 'run', tone: 'ink', w: 2, pts: this.run.trace.slice(0, n), label: 'run-up' }); }
    const plots = [{ h: 1.5, noXTicks: 1, x: { label: 'Speed', unit: 'rpm', min: 0, max: 10000 }, y: { label: 'Whirl', unit: 'µm', min: 0, max: Math.ceil(ymax / 10) * 10 }, series, lines: [{ y: e, label: 'offset e', tone: 'ink3', dash: 1, left: 1 }], live: { x: m.rpm, y: Math.min(m.A, ymax), label: fmt(m.A) + ' µm' } },
      { h: 1, x: { label: 'Speed', unit: 'rpm', min: 0, max: 10000 }, y: { label: 'Phase', unit: '°', min: 0, max: 180, ticks: [0, 90, 180] }, series: [{ id: 'p', tone: 'warm', w: 2, n: 200, fn: rpm => PHYS.jeffPhase(rpm / 4000, s.zeta) }], lines: [{ y: 90, tone: 'ink3', dash: 1 }], live: { x: m.rpm, y: m.ph } }];
    const word = m.r < .9 ? 'Subcritical: heavy side out' : m.r < 1.1 ? 'At critical' : 'Supercritical: heavy side in';
    const ro = [{ l: 'Whirl radius', v: fmt(m.A, m.A < 10 ? 1 : 0), u: 'µm', hot: m.A > e * 5, w: 'large' }, { l: 'Phase', v: fmt(m.ph), u: '°' }, { l: `Bearing force · ${fmt(m.F / 9.81)} kg`, v: fmt(m.F), u: 'N' }, { l: word, v: m.r < .9 ? '↗' : m.r < 1.1 ? '●' : '↘' }];
    return { key: 's6', title: 'Whirl: amplitude and phase', views: [{ id: 'w', label: 'Whirl', plots }], readouts: ro };
  },
  fb(m) {
    const s = this.st, b = $('#balv');
    if (b) { if (!this.bal) b.innerHTML = '<p class="mini">Press "New hidden unbalance" to start.</p>'; else { const ok = m.bal.res < .3; const sc = 9; b.innerHTML = `<svg viewBox="-50 -50 100 100" width="120" height="120" role="img" aria-label="Residual unbalance ${m.bal.res.toFixed(2)} g"><circle r="44" fill="none" stroke="#f4f1ea3d"/><line x1="0" y1="0" x2="${(m.bal.ux * sc / 2).toFixed(1)}" y2="${(-m.bal.uy * sc / 2).toFixed(1)}" stroke="#ff4f00" stroke-width="3"/><circle r="3" fill="#f4f1ea"/></svg><p class="mini">${ok ? '<b>Balanced.</b> Real rotors are trimmed to a fraction of a gram-centimetre the same way.' : `Residual ${m.bal.res.toFixed(2)} g. The high spot now points to ${fmt(((Math.atan2(m.bal.uy, m.bal.ux) * 180 / Math.PI) + 360) % 360)}°.`}</p>`; } }
    if (this.run && this.run.done) { const cut = (1 - this.run.peak / this.run.steady) * 100; return `${this.run.rate === 'snap' ? 'Racing through' : 'Running up at ' + RATES[this.run.rate] + ' rpm/s'} cut the peak by ${fmt(cut)}%: ${this.run.rate === 'slow' ? 'almost the full steady peak' : 'there was no time for the swing to build'}. And the peak arrives late, above 4,000 rpm.`; }
    if (s.zeta <= .011) return ['Almost no damping: the peak is 50 times the offset.', 1];
    if (m.rpm >= 3900 && m.rpm <= 4100) return [`Critical speed. Whirl radius ${fmt(m.A)} microns = e / (2 ζ). Do not linger.`, 1];
    if (m.rpm > 6000) return 'Smoother than at 3,000 rpm, at twice the speed.';
    if (s.multi) return 'Two soft bumps to hurry through, then a wide quiet road up to the red line. The dangerous bending mode is parked 30% above it.';
    return m.r < 1 ? 'Below critical: the heavy side pulls outward and the shaft follows it.' : 'Above critical: the heavy side has swung inward. Self-centring.';
  },
  say(m) { return `Whirl ${fmt(m.A)} microns, phase ${fmt(m.ph)} degrees`; },
  rig(r, st) {
    r.pose = 'shaftSide'; const m = this.m, e = m.e;
    if (st === 1 || st === 4) {
      r.whirl = { A: clamp(m.A * 1e-6 * 2000, 0, .42), shape: 'bend', lag: m.ph, heavy: 1, orbit: st === 1 || this.st.orbit };
      r.shake = clamp(m.F / 6000, 0, 1); r.tag = 'movement exaggerated × 2,000'; r.strobe = S.strobe || (st === 1 && S.rm);
      r.labels = [{ at: 'heavy', t: m.r < .9 ? 'Heavy spot outside the bow' : m.r < 1.1 ? 'Heavy spot ¼ turn ahead' : 'Heavy spot inside the bow', hot: m.r >= .9 && m.r < 1.1 }];
      sndHum(clamp(m.A / (e * 10), 0, 1));
    }
    r.aria = `Shaft with a heavy spot, whirling ${fmt(m.A)} microns, phase ${fmt(m.ph)} degrees`;
  },
  leave() { sndHum(0); }
});
K.s6.onStrobe = function () { rigFor(); };
K.s6.frame = function () { if (this.run && !this.run.done && S.step === 4) this.update(); };

/* ---------------- s10 Containment ---------------- */
const CASES = [['ti', 'Titanium hardwall'], ['al', 'Aluminium hardwall'], ['kev', 'Kevlar softwall']];
defK('s10', {
  st: { tab: 'off', m: 15, type: 'ti', t: 12, bm: 1.8, V: 100, N: 24 },
  anchors: ['ring', 'bladeTip0', 'stand', 'disc'],
  feelHTML() { return `<div class="btnrow">${kit.btn('release', 'Release a blade', { p: 1, ico: 'bolt' })}</div><div id="evstep"></div>`; },
  tryHTML() {
    const s = this.st; let h = kit.tabs('tab', [['off', 'Blade-off'], ['bird', 'Bird']], s.tab);
    if (s.tab === 'off') h += this.pred('s10:try', 'A blade breaks off a spinning fan. Seen from outside, it travels...', ['straight out along the radius', 'in a straight line along its direction of travel', 'in a spiral'], 1, 'Along the tangent. Nothing is "flung outward". The blade just stops being pulled round.', 'Now release a blade and watch the dotted path.') + kit.seg('type', 'Case', CASES, s.type) + `<div class="ctls">${kit.sl('t', s.type === 'kev' ? 'Kevlar wrap thickness' : 'Case thickness', 5, 40, .5, s.t, v => v.toFixed(1) + ' mm')}${kit.sl('m', 'Blade mass', 5, 25, .5, s.m, v => v + ' kg')}</div><p class="mini">Capacity constants ${kit.toy}</p>`;
    else h += `<div class="chiprow ortry">${[['0.08', 'starling 0.08 kg'], ['1', 'gull 1.0 kg'], ['3.65', 'goose 3.65 kg']].map(([v, t]) => `<button class="btn-o" type="button" data-bird="${v}">${t}</button>`).join('')}</div><div class="ctls">${kit.sl('bm', 'Bird mass', .1, 3.65, .05, s.bm, v => v.toFixed(2) + ' kg')}${kit.sl('V', 'Flight speed', 50, 150, 1, s.V, v => v + ' m/s')}${kit.sl('N', 'Blade count', 16, 36, 1, s.N, v => v)}</div>`;
    return h + `<p class="fb" id="fb"></p><div class="btnrow">${s.tab === 'off' ? kit.btn('release', 'Release a blade', { p: 1, ico: 'bolt' }) : ''}${resetBtn}</div><div id="evstep"></div>`;
  },
  bindExtra(st, root) { $$('[data-bird]', root).forEach(b => b.addEventListener('click', () => { this.st.bm = +b.dataset.bird; const i = $('#c-bm'); if (i) { i.value = this.st.bm; i.style.setProperty('--f', ((this.st.bm - .1) / 3.55 * 100) + '%'); } this.update(); this.paintVals(); })); this.paintStep(); },
  tryEnter() { if (S.speed < .5) Lever.set(100); },
  enter() { this.ev = null; },
  acts: withReset({
    release() {
      if (S.step === 1 && S.speed < .9) Lever.set(100, true);
      const m = this.calcOff(); this.did('s10:try');
      this.ev = { t0: now() + (S.rm ? 0 : 900), contained: m.contained, frame: 0, count: S.rm ? 0 : 3 };
      if (S.rm) this.ev.frame = 0; this.paintStep(); rigFor();
    },
    frame(b) { if (!this.ev) return; this.ev.frame = clamp(+b.dataset.f, 0, 2); this.paintStep(); rigFor(); }
  }),
  paintStep() { const e = $('#evstep'); if (!e) return; if (!S.rm || !this.ev) { e.innerHTML = ''; return; } e.innerHTML = `<div class="seg" role="group" aria-label="Event frames">${['Release', 'Impact', 'Outcome'].map((t, i) => `<button type="button" data-act="frame" data-f="${i}" aria-pressed="${this.ev.frame === i}">${t}</button>`).join('')}</div>`; $$('[data-act="frame"]', e).forEach(b => b.addEventListener('click', () => { this.acts.frame.call(this, b); this.update(); })); },
  calcOff() { const s = this.st; return PHYS.bladeOff({ m: s.m, rpm: Lever.rpm(), t: s.t, type: s.type }); },
  calc() { const s = this.st; if (s.tab === 'bird' && S.step === 4) return { T: 'b', b: PHYS.bird({ m: s.bm, V: s.V, N: s.N, rpm: Math.max(Lever.rpm(), 60) }) }; return { T: 'o', o: this.calcOff() }; },
  vals() { const s = this.st; return { t: s.t.toFixed(1) + ' mm', m: s.m + ' kg', bm: s.bm.toFixed(2) + ' kg', V: s.V + ' m/s', N: s.N }; },
  scope(m) {
    const s = this.st;
    if (m.T === 'b') { const b = m.b, n = Math.min(b.slices, 40); const w = 300, sl = w / Math.max(b.L / b.slice, 1); let stripes = ''; for (let i = 0; i < n; i++) stripes += `<rect x="${50 + i * sl}" y="70" width="${Math.max(1, sl - 2).toFixed(1)}" height="${(b.D / b.L * w).toFixed(1)}" rx="3" fill="${i % 2 ? '#e9dcb0' : '#ffb14a'}"/>`; return { key: 's10b', title: 'A bird meets 24 blades', views: [{ id: 'b', label: 'Slices', html: `<svg viewBox="0 0 400 230" role="img" aria-label="Bird cut into ${b.slices} slices"><text x="200" y="30" font-size="14" fill="#f4f1eaa8" text-anchor="middle" font-family="Inter Tight,sans-serif">Side view: the bird as a 2:1 cylinder, cut by passing blades</text>${stripes}<text x="200" y="${90 + b.D / b.L * w + 20}" font-size="14" fill="#f4f1ea" text-anchor="middle" font-family="JetBrains Mono,monospace">${b.slices} slices of ${(b.slice * 100).toFixed(1)} cm</text></svg>` }], readouts: [{ l: 'Slices', v: b.slices }, { l: 'Per blade', v: fmt(b.msl * 1000), u: 'g' }, { l: 'Relative speed', v: fmt(b.vrel), u: 'm/s' }, { l: 'Force, < 1 ms', v: (b.F / 9810).toFixed(1), u: 't' }], note: `Splash pressure about ${fmt(b.p / 1e6)} MPa. A bird is a splash, not a rock.` }; }
    const o = m.o, rpm100 = 2400, bo = r => PHYS.bladeOff({ m: s.m, rpm: r, t: s.t, type: s.type }), ymax = Math.max(.1, Math.ceil(bo(2640).KE * 10) / 10, Math.ceil(o.cap * 11) / 10);
    const P = { x: { label: 'Speed', unit: 'rpm', min: 0, max: 2640 }, y: { label: 'Energy', unit: 'MJ', min: 0, max: ymax } }; P.series = [{ id: 'k', label: "blade's total", tone: 'ink3', dash: 1, w: 1.5, fn: r => bo(r).KE, labelAt: .78 }, { id: 'd', label: 'reaches the case', tone: 'accent', w: 2.5, fn: r => bo(r).Ein, labelAt: .97 }, { id: 'c', label: 'case can take', tone: 'cold', w: 2, pts: [[0, o.cap], [2640, o.cap]], labelAt: .12 }];
    P.lines = [{ x: rpm100, label: '100%', tone: 'ink3', dash: 1 }]; if (o.capRpm < 2640) P.dots = [{ x: o.capRpm, y: o.cap, r: 5, tone: 'ink', label: `contained up to ${fmt(o.capRpm)} rpm` }];
    P.live = { x: Lever.rpm(), y: o.Ein };
    return { key: 's10o', title: 'Energy in vs case can take', views: [{ id: 'e', label: 'Energy', plots: [P] }], readouts: [{ l: `Blade energy · a car at ${fmt(o.carKmh)} km/h`, v: o.KE.toFixed(3), u: 'MJ' }, { l: `Reaches the case (${fmt(o.Ein / Math.max(o.KE, 1e-9) * 100)}%)`, v: o.Ein.toFixed(3), u: 'MJ' }, { l: 'Unbalance force', v: fmt(o.F / 9810), u: 't' }, { l: 'Margin', v: (o.cap / Math.max(o.Ein, 1e-9) * 100 - 100).toFixed(0), u: '%', hot: !o.contained, w: 'not contained' }, { l: 'Case mass', v: fmt(o.mass), u: 'kg' }] };
  },
  fb(m) {
    if (m.T === 'b') return S.speedV < .6 ? 'Slow the fan and the slices get thicker: each blade takes more bird.' : `A ${this.st.bm >= 3 ? 'goose' : 'bird'} at take-off speed still becomes ${m.b.slices} slices. The blade must bend, not break (FAR 33.76).`;
    const o = m.o, ev = this.ev;
    if (ev && now() > ev.t0 + 2600 || ev && S.rm && ev.frame === 2) return ev.contained ? 'Contained. The blade crumples against the ring; the bulge runs round like a wave. Now the shaking run-down: windmilling.' : ['Uncontained. In flight this fragment is now heading for the wing or the cabin. Thicken the case or change its material and try again.', 1];
    if (S.speedV > 1.05) return '10% overspeed needs 21% more capacity. Containment is why overspeed protection matters.';
    if (this.st.type === 'kev') return 'Lighter for the same catch. The wrap shares the blow round the whole hoop instead of taking it on one spot.';
    return o.contained ? `Contained at this speed, with ${fmt(o.mass)} kg of case.` : [`Not enough: needs about ${o.need.toFixed(1)} mm. Release it anyway to see.`, 1];
  },
  say(m) { return m.T === 'o' ? (m.o.contained ? 'Contained' : 'Not contained') : `${m.b.slices} slices`; },
  rig(r, st) {
    r.pose = 'ringCatch'; r.ringOp = 1; r.ringT = this.st.t / 12; r.kev = this.st.type === 'kev'; r.sel = 0;
    if (this.ev) { r.hold = true; r.off = { t0: this.ev.t0, contained: this.ev.contained, frame: S.rm ? this.ev.frame : null }; r.tag = S.rm ? 'three stills' : 'slow motion × 1/750'; }
    r.aria = 'Fan in its containment ring, ring cut away to show the blades';
  }
});
K.s10.frame = function (t) {
  const ev = this.ev; if (!ev) return;
  if (!S.rm && t > ev.t0 + 2600 && !ev.after) { ev.after = 1; this.update(); if (ev.contained) leverAnim(k => lerp(S.speedV, .2, k), 4000); }
  if (!S.rm && ev.after && t > ev.t0 + 2700 && t < ev.t0 + 7000) { R.shake = .8 * (1 - (t - ev.t0 - 2700) / 4300); }
};

/* ---------------- s12 Probabilistic ---------------- */
defK('s12', {
  st: { sa: .35, sC: .30, ss: 5, n: 1000, seed: 1, flag: null, insp: false, noise: false },
  anchors: ['disc', 'disc', 'bore', 'disc'],
  feelScope: true,
  feelHTML() { return `<div class="btnrow">${kit.btn('forge', 'Forge 100 discs', { p: 1 })}${kit.btn('fclear', 'Empty the box')}</div><p class="mini">Each small disc on the rig is one you forged, tinted by its life. Drag the orange flag on the histogram ("retire them here"): every disc that would burst before that flag drops out of the grid.</p>`; },
  enter() { this.feel = this.feel || { lives: [], seed: 7 }; },
  acts: withReset({
    forge() { const f = this.feel; const a = PHYS.mcSample(100, {}, f.seed++); this.drop = { t0: now(), from: f.lives.length }; f.lives = f.lives.concat(Array.from(a)); if (f.flag == null) f.flag = 10000; },
    fclear() { this.feel.lives = []; },
    reroll() { this.st.seed++; this.sample(); },
    noiseRun() { this.st.noise = true; const b = []; for (let i = 0; i < 20; i++) b.push(PHYS.mcStats(PHYS.mcSample(1000, this.opts(), 1000 + i)).b01); this.noise = b; }
  }),
  opts() { const s = this.st; return { sa: s.sa, sC: s.sC, ss: s.ss / 100 }; },
  tryHTML() {
    const s = this.st;
    return this.pred('s12:try', 'A disc design is retired at its declared safe life. A typical disc at that moment has used about how much of its own real life?', ['almost all', 'about half', 'under a third'], 2, 'Under a third. We throw away 999 healthy discs to be sure of the one that was not.', 'Now read "life used by a typical disc" with the flag at B0.1.')
      + `<div class="ctls">${kit.sl('sa', 'Flaw size scatter', .05, .6, .01, s.sa, v => v.toFixed(2))}${kit.sl('sC', 'Material scatter', .05, .5, .01, s.sC, v => v.toFixed(2))}${kit.sl('ss', 'Load scatter', 1, 10, .5, s.ss, v => v + '%')}</div>${kit.seg('n', 'Sample size', [[1000, '1,000'], [20000, '20,000'], [200000, '200,000']], s.n)}`
      + kit.more('More controls', kit.tg('insp', 'Add inspections (every flag ÷ 2)', s.insp) + `<div class="btnrow">${kit.btn('noiseRun', 'Show sampling noise (20 × 1,000)')}${kit.btn('reroll', 'Re-roll')}</div>`)
      + `<p class="mini">Lognormal scatter on flaw, metal and load; Paris growth from s11. ${kit.toy}</p><p class="fb" id="fb"></p><div class="btnrow">${resetBtn}</div>`;
  },
  changed(k) { if (k === 'sa' || k === 'sC' || k === 'ss' || k === 'n') { this.st.flag = null; this.sample(); if (k !== 'n') this.tight = 1; } },
  tryEnter() { if (!this.res) this.sample(); },
  sample() {
    const s = this.st, n = s.n, o = this.opts(), out = new Float64Array(n); this.res = null; this.job = { i: 0, n, out, o, seed: s.seed * 7919 + n };
    if (n <= 20000) { PHYS.mcSample(n, o, this.job.seed, out); this.finish(); }
  },
  finish() { const j = this.job; this.res = PHYS.mcStats(j.out); this.res.raw = Array.from(j.out.subarray(0, 100)); this.job = null; const s = this.st; if (s.flag == null) s.flag = this.res.b01; this.res.avgLife = PHYS.mcLife(PHYS.MC0.a0, PHYS.MC0.C, PHYS.MC0.s); this.update(); },
  hist(arr) { const B = 60, h = new Array(B).fill(0); for (let i = 0; i < arr.length; i++) { const b = Math.floor((Math.log10(arr[i]) - 3) / 3 * B); if (b >= 0 && b < B) h[b]++; } return h; },
  calc() {
    const s = this.st;
    if (S.step === 1) { const f = this.feel || { lives: [] }; const L = f.lives; let fail = 0; L.forEach(x => { if (x < (f.flag || 1e4)) fail++; }); return { feel: 1, L, fail }; }
    const r = this.res; if (!r) return { busy: 1 };
    const fl = s.flag, srt = r.sorted; let lo = 0, hi = srt.length; while (lo < hi) { const md = (lo + hi) >> 1; if (srt[md] < fl) lo = md + 1; else hi = md; }
    const fails = lo / srt.length * 1000;
    let insp = null; if (s.insp) insp = this.inspect(fl);
    return { r, fails, used: fl / r.median, insp };
  },
  inspect(flag) {
    const s = this.st, n = Math.min(s.n, 20000), g = PHYS.gauss(PHYS.mulberry32(s.seed * 31 + 5)), o = Object.assign({}, PHYS.MC0, this.opts()), I = flag / 2; let fail = 0, scrap = 0;
    for (let i = 0; i < n; i++) { const a0 = o.a0 * Math.exp(o.sa * g()), C = o.C * Math.exp(o.sC * g()), sg = o.s * (1 + o.ss * g()); const L = PHYS.mcLife(a0, C, sg); if (L >= flag) continue; const a1 = PHYS.parisA(I, a0, C, o.m, o.Y, sg); if (L > I && Math.random() < PHYS.POD(a1)) { scrap++; continue; } fail++; }
    return { fail: fail / n * 1000, scrap: scrap / n * 1000 };
  },
  frameJob() { const j = this.job; if (!j) return; const step = 5000, t0 = now(); const part = PHYS.mcSample(Math.min(step, j.n - j.i), j.o, j.seed + j.i); j.out.set(part, j.i); j.i += part.length; if (j.i >= j.n) this.finish(); else { this.prog = j.i / j.n; this.update(); } void t0; },
  vals() { const s = this.st; return { sa: s.sa.toFixed(2), sC: s.sC.toFixed(2), ss: s.ss + '%' }; },
  scope(m) {
    const s = this.st, X = { label: 'Life', unit: 'flights', min: 1e3, max: 1e6, log: 1 };
    if (m.feel) { const f = this.feel, h = this.hist(m.L), mx = Math.max(4, ...h); const pts = h.map((c, i) => [Math.pow(10, 3 + 3 * i / 60), c]); return { key: 's12feel', title: 'Fleet in a box', views: [{ id: 'h', label: 'Histogram', plots: [{ x: X, y: { label: 'Discs', unit: '', min: 0, max: mx * 1.2 }, series: [{ id: 'h', tone: 'metal', bars: 60, pts }], bands: [{ x0: 1e3, x1: f.flag || 1e4, tone: 'hot', alpha: .1 }], points: [{ id: 'flag', x: f.flag || 1e4, y: mx * 1.1, drag: 'x', label: 'Retire them here', vt: fmt(f.flag || 1e4) + ' flights', on: x => { f.flag = x; this.update(); } }] }] }], readouts: [{ l: 'Discs forged', v: fmt(m.L.length) }, { l: 'Failed before retirement', v: fmt(m.fail), hot: m.fail > 0, w: 'in service' }, { l: 'Retire at', v: fmt(f.flag || 1e4), u: 'flights' }] }; }
    if (m.busy) return { key: 's12', title: 'Fleet in a box', views: [{ id: 'h', label: 'Histogram', plots: [{ x: X, y: { label: 'Discs', unit: '', min: 0, max: 1 }, series: [] }] }], readouts: [{ l: 'Sampling', v: fmt((this.prog || 0) * 100), u: '%' }] };
    const r = m.r, h = this.hist(r.sorted), mx = Math.max(...h), pts = h.map((c, i) => [Math.pow(10, 3 + 3 * i / 60), c / mx]);
    const lines = [{ x: r.median, label: 'median', tone: 'ink' }, { x: r.avgLife, label: 'average inputs', tone: 'ink2', dash: 1, row: 1 }, { x: r.b01, label: 'B0.1', tone: 'accent', row: 2 }];
    const dots = this.noise && s.n === 1000 ? this.noise.map(b => ({ x: b, y: .04, r: 3, tone: 'warm' })) : [];
    return { key: 's12', title: 'Fleet in a box: life of every disc', views: [{ id: 'h', label: 'Histogram', plots: [{ x: X, y: { label: 'Share', unit: '', min: 0, max: 1.25, ticks: [0, 1], tf: v => v ? 'peak' : '0' }, series: [{ id: 'h', tone: 'metal', bars: 60, pts }], bands: [{ x0: 1e3, x1: s.flag, tone: 'hot', alpha: .1 }], lines, dots, points: [{ id: 'flag', x: s.flag, y: 1.15, drag: 'x', label: 'Declared life flag', vt: fmt(s.flag) + ' flights', on: x => { s.flag = x; this.update(); } }] }] }],
      readouts: [{ l: 'Median', v: fmt(r.median), u: 'flights' }, { l: 'B0.1 · median ÷ B0.1 ' + (r.median / r.b01).toFixed(1), v: fmt(r.b01), u: 'flights' }, { l: m.insp ? `Failures /1,000 · inspected ${m.insp.fail.toFixed(2)}` : 'Failures before retirement /1,000', v: m.fails.toFixed(m.fails < 10 ? 1 : 0), hot: m.fails > 1.5, w: 'too many' }, { l: 'Life used by a typical disc', v: fmt(m.used * 100), u: '%' }], note: m.insp ? `Inspections at flag ÷ 2 scrap ${m.insp.scrap.toFixed(1)} per 1,000 safely (retirement for cause).` : (this.noise && s.n === 1000 ? `20 runs of 1,000: B0.1 jumped between ${fmt(Math.min(...this.noise))} and ${fmt(Math.max(...this.noise))}.` : '') };
  },
  fb(m) {
    if (m.feel) return m.L.length ? `Same drawing. Same factory. Different luck: lives from ${fmt(Math.min(...m.L))} to ${fmt(Math.max(...m.L))} flights.` : 'Press Forge.';
    if (m.busy) return 'Sampling in chunks so nothing freezes...';
    const s = this.st, r = m.r;
    if (this.tight && (s.sa < .35 || s.sC < .3 || s.ss < 5)) { this.tight = 0; return 'You did not make the average disc any better. You made the worst one better. That is what quality control buys.'; }
    if (Math.abs(Math.log10(s.flag / r.median)) < .05) return ['Half your fleet has burst.', 1];
    if (Math.abs(Math.log10(s.flag / r.b01)) < .03) { this.did('s12:try'); return `One in a thousand. The typical disc here has used ${fmt(m.used * 100)}% of its life.`; }
    return `${m.fails.toFixed(1)} in 1,000 fail before the flag. The typical disc has used ${fmt(m.used * 100)}% of its life.`;
  },
  say(m) { return m.r ? `B 0.1 life ${fmt(m.r.b01)} flights` : ''; },
  /* 100 lives for the rig's 10 x 10 fleet grid: the latest forged batch (Intuition) or the first 100 sampled discs (Try it) */
  fleetLives(st) { if (st === 1) { const L = (this.feel || {}).lives || []; return L.length ? [L.slice(-100), this.feel.flag || 1e4] : null; } return st === 4 && this.res && this.res.raw ? [this.res.raw, this.st.flag] : null; },
  rig(r, st) {
    r.pose = 'discFront'; const fl = this.fleetLives(st), on = !!(fl && RIG.fleet);
    if (RIG.fleet) safe('fleet', () => fl ? RIG.fleet(fl[0], fl[1]) : RIG.fleet(null));
    if (on) { r.aria = 'A fleet of 100 discs in a 10 by 10 grid, each tinted by its life: orange died young, blue-grey lasted. Discs that would fail before the retirement flag drop out.'; return; }
    r.fleet = 12; if (st === 4 && this.res && this.st.flag > this.res.b01 * 1.05) { r.crack = 2; r.labels = [{ at: 'bore', t: 'An unlucky disc', hot: 1 }]; } r.aria = 'A fleet of discs, ghosted copies fading back';
  }
});
K.s12.frame = function () { if (this.job && S.concept === 's12') this.frameJob(); if (this.drop && now() - this.drop.t0 < 1200 && S.step === 1) this.update(); };

/* ---------------- s13 Mistuning ---------------- */
defK('s13', {
  st: { tab: 'mist', s: 0, kc: .01, zeta: .003, E: 3, fs: 0, Nn: 0, pat: 0 },
  anchors: ['disc', 'bladeRoot0', 'bladeMid0', 'bladeTip0'],
  feelHTML() { return `<div class="ctls">${kit.sl('fs', 'How different are the blades?', 0, 5, .1, this.st.fs, v => v.toFixed(1) + '%')}</div><div id="feelRo"></div>`; },
  feelLive() {
    const s = this.st, key = s.fs.toFixed(2); if (this.fkey !== key) { this.fkey = key; const r = PHYS.mistune({ kc: .01, zeta: .003, E: 3, s: s.fs / 100, nf: 160 }); this.fres = r; this.famp = r.solveAt(r.wWorst); }
    const r = this.fres, sv = s.fs, line = sv === 0 ? 'Perfect wave: every blade swings by the same amount.' : sv < 3 ? 'The wave breaks into lumps; a few blades swing wide (orange), others nearly still.' : 'Now go further. The worst blade gets <em>calmer</em> again: strong difference isolates each blade from its neighbours\' trouble.';
    const tn = r.AF - 1 < .005, h = kit.ro([{ l: 'Worst blade works', v: tn ? '0' : '+' + fmt((r.AF - 1) * 100), u: tn ? '% extra' : '%', hot: r.AF > 1.2 }, { l: 'Worst blade', v: tn ? 'none' : 'Blade ' + (r.worst + 1) }]) + `<p class="fb">${line}</p>`;
    const e = $('#feelRo'); if (e && e.innerHTML !== h) e.innerHTML = h;
  },
  tryHTML() {
    const s = this.st; let h = kit.tabs('tab', [['mist', 'Mistuned wheel'], ['fd', 'Friction damper']], s.tab);
    if (s.tab === 'mist') h += this.pred('s13:try', 'Make 24 blades differ by about 1% from each other. Compared with a perfect set, the worst blade\'s vibration is...', ['about 1% bigger', 'about the same', 'tens of percent bigger, sometimes double or more'], 2, 'Tens of percent in this model, and factors of two or more are reported on real rotors. Perfection is fragile.', 'Now drag mistuning to 1%.') + `<div class="ctls">${kit.sl('s', 'Mistuning strength', 0, 5, .1, s.s, v => v.toFixed(1) + '%')}${kit.sl('kc', 'Coupling (disc stiffness)', .005, .05, .001, s.kc, v => v.toFixed(3))}</div>` + kit.more('More controls', `<div class="ctls">${kit.sl('zeta', 'Damping ζ', .001, .01, .0005, s.zeta, v => v.toFixed(4))}${kit.sl('E', 'Engine order', 1, 11, 1, s.E, v => v)}</div><div class="btnrow">${kit.btn('reroll', 'Re-roll wheel')}${kit.btn('test50', 'Test 50 random wheels')}</div>`);
    else h += `<div class="ctls">${kit.sl('Nn', 'Clamp force N', 0, 1, .01, s.Nn, v => fmt(this.nOf(v), this.nOf(v) < 10 ? 1 : 0))}</div><p class="mini">Single blade, m = k = 1, damper stiffness 0.3, friction 0.5. ${kit.toy}</p>`;
    return h + `<p class="fb" id="fb"></p><div class="btnrow">${resetBtn}</div>`;
  },
  nOf(t) { return t <= 0 ? 0 : Math.pow(10, -1 + t * Math.log10(2000)) ; },
  vals() { const s = this.st; return { fs: s.fs.toFixed(1) + '%', s: s.s.toFixed(1) + '%', kc: s.kc.toFixed(3), zeta: s.zeta.toFixed(4), E: s.E, Nn: fmt(this.nOf(s.Nn), this.nOf(s.Nn) < 10 ? 1 : 0) }; },
  acts: withReset({ reroll() { this.st.pat++; }, test50() { const s = this.st, out = []; for (let i = 0; i < 50; i++) out.push(PHYS.mistune({ kc: s.kc, zeta: s.zeta, E: s.E, s: s.s / 100, pattern: PHYS.randPattern(500 + i), nf: 160 }).AF); this.t50 = out; this.view = 2; } }),
  changed(k, v, o) { if (k === 's') { if (v >= .95) this.did('s13:try'); this.sjump = o === 0 && v > 0 && v <= .6; } if (k === 'kc') this.kcUp = v > o; if (k === 'tab' && v === 'fd') this.fdU = null; },
  calc() {
    const s = this.st;
    if (S.step === 1) return {};
    if (s.tab === 'fd') { const N = this.nOf(s.Nn), pk = PHYS.fdPeak(N, 300); if (!this.fdU) this.fdU = Array.from({ length: 40 }, (_, i) => { const n = Math.pow(10, -1 + i / 39 * Math.log10(2000)); return [n, PHYS.fdPeak(n, 200).X]; }); return { T: 'fd', N, pk }; }
    const key = [s.s, s.kc, s.zeta, s.E, s.pat].join();
    if (this.mkey !== key) { this.mkey = key; this.mres = PHYS.mistune({ kc: s.kc, zeta: s.zeta, E: s.E, s: s.s / 100, pattern: s.pat ? PHYS.randPattern(s.pat) : PHYS.PAT, curves: true, nf: 240 }); this.amps = this.mres.solveAt(this.mres.wWorst); }
    return { T: 'm', r: this.mres };
  },
  scope(m) {
    const s = this.st;
    if (m.T === 'fd') { const N = m.N; return { key: 's13fd', title: 'Friction damper', views: [{ id: 'r', label: 'Response', plots: [{ x: { label: 'Frequency', unit: '× blade', min: .8, max: 1.4 }, y: { label: 'Amplitude', unit: '', min: 0, max: 260 }, series: [{ id: 'fr', tone: 'accent', w: 2.5, n: 160, fn: w => PHYS.fdX(w, N) }], live: { x: m.pk.w, y: m.pk.X, label: `peak ${fmt(m.pk.X)}` } }] }, { id: 'u', label: 'Peak vs clamp', plots: [{ x: { label: 'Clamp force N', unit: '', min: .1, max: 200, log: 1, ticks: [.1, 1, 10, 100], tf: v => String(v) }, y: { label: 'Peak', unit: '', min: 1, max: 300, log: 1, ticks: [1, 10, 100], tf: v => String(v) }, series: [{ id: 'u', tone: 'warm', w: 2, pts: this.fdU }], live: { x: clamp(N, .1, 200), y: m.pk.X } }] }],
      readouts: [{ l: 'Peak amplitude', v: fmt(m.pk.X, m.pk.X < 20 ? 1 : 0) }, { l: 'at frequency', v: m.pk.w.toFixed(3), u: '×' }, { l: 'vs loose', v: (250 / m.pk.X).toFixed(1), u: '× calmer' }, { l: 'Clamp force', v: fmt(N, N < 10 ? 1 : 0) }] }; }
    const r = m.r, wh = PHYS.whitehead(24);
    const ring = (ctx, M) => { const cx = (M.x0 + M.x1) / 2, cy = (M.y0 + M.y1) / 2, R0 = Math.min(M.x1 - M.x0, M.y1 - M.y0) / 2 * .32, sc = (Math.min(M.x1 - M.x0, M.y1 - M.y0) / 2 * .95 - R0) / 3;
      ctx.strokeStyle = '#f4f1ea5c'; ctx.setLineDash([4, 4]); [1, wh].forEach(v => { ctx.beginPath(); ctx.arc(cx, cy, R0 + v * sc, 0, 7); ctx.stroke(); }); ctx.setLineDash([]);
      ctx.font = '500 14px "JetBrains Mono",monospace'; ctx.fillStyle = '#f4f1eaa8'; ctx.textAlign = 'left'; ctx.fillText('perfect', cx + R0 + sc + 4, cy - 4); ctx.fillText('Whitehead ' + wh.toFixed(2), cx + R0 + wh * sc * .72, cy - (R0 + wh * sc) * .72);
      r.peak.forEach((p, j) => { const a = -Math.PI / 2 + j / 24 * Math.PI * 2; ctx.strokeStyle = p > 1.0001 ? '#ff4f00' : '#b8b2a6'; ctx.lineWidth = j === r.worst ? 5 : 3; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * R0, cy + Math.sin(a) * R0); ctx.lineTo(cx + Math.cos(a) * (R0 + p * sc), cy + Math.sin(a) * (R0 + p * sc)); ctx.stroke(); });
      ctx.fillStyle = '#f4f1ea'; ctx.textAlign = 'center'; ctx.font = '600 14px "JetBrains Mono",monospace'; if (r.AF - 1 >= .005) ctx.fillText('Blade ' + (r.worst + 1), cx, cy + 5); };
    const views = [{ id: 'ring', label: 'Blade ring', plots: [{ noXTicks: 1, padR: 10, x: { label: '', min: 0, max: 1, ticks: [] }, y: { label: 'Each blade\'s peak ÷ perfect', min: 0, max: 1, ticks: [] }, draw: ring }] },
      { id: 'fr', label: 'Response', plots: [{ x: { label: 'Frequency', unit: '× blade', min: r.freqs[0], max: r.freqs[r.freqs.length - 1] }, y: { label: 'Amplitude ÷ perfect peak', unit: '', min: 0, max: Math.max(1.6, Math.ceil(r.AF * 5) / 5 + .2) }, series: r.curves.map((c, j) => ({ id: 'c' + j, tone: j === r.worst ? 'accent' : 'metal', alpha: j === r.worst ? 1 : .35, w: j === r.worst ? 2.5 : 1, pts: Array.from(c, (v, q) => [r.freqs[q], v]) })).concat([{ id: 't', label: 'perfect', tone: 'ink', w: 1.5, dash: 1, pts: Array.from(r.freqs, w => [w, 1 / (r.tuned * Math.hypot(1 + 2 * s.kc * (1 - Math.cos(2 * Math.PI * s.E / 24)) - w * w, 2 * s.zeta * w))]) }]) }] }];
    if (this.t50) { const h = new Array(16).fill(0); this.t50.forEach(v => { const b = Math.floor((v - 1) / 1.5 * 16); h[clamp(b, 0, 15)]++; }); views.push({ id: 't50', label: '50 wheels', plots: [{ x: { label: 'Amplification', unit: '', min: 1, max: 2.5 }, y: { label: 'Wheels', unit: '', min: 0, max: Math.max(...h) + 2 }, series: [{ id: 'h', tone: 'warm', bars: 16, pts: h.map((c, i) => [1 + i * 1.5 / 16, c]) }], lines: [{ x: this.t50.reduce((a, b) => a + b, 0) / 50, label: 'mean', tone: 'ink' }] }] }); }
    const out = { key: 's13m' + (this.t50 ? 't' : ''), title: 'Mistuned wheel', views, readouts: [{ l: 'Amplification factor', v: r.AF.toFixed(2), u: '×', hot: r.AF > 1.3, w: 'worst blade' }, { l: 'Worst blade', v: r.AF - 1 < .005 ? 'none' : 'Blade ' + (r.worst + 1) }, { l: 'Its extra stress', v: r.AF - 1 < .005 ? '0' : '+' + fmt((r.AF - 1) * 100), u: '%' }, { l: 'Whitehead limit', v: wh.toFixed(2) }], note: r.AF > 1.2 ? `On the Goodman diagram (s3), ${fmt((r.AF - 1) * 100)}% more vibration stress can turn "forever" into minutes.` : '' };
    if (this.view != null) { out.view = this.view; out.forceView = 1; this.view = null; }
    return out;
  },
  fb(m) {
    if (S.step === 1) return '';
    if (m.T === 'fd') { const N = m.N; if (N < .5) return 'Loose: no rubbing force, no damping.'; if (N > 150) return ['Clamped solid. No slip, no heat, no damping. You have just made a stiffer blade.', 1]; if (m.pk.X < 20) return `It slips on every cycle and turns vibration into heat: ${fmt(250 / m.pk.X)} times calmer. The same shape of curve as the oil film in s7: the best damper is the one that moves.`; return N < 5 ? 'Getting there: more clamp, more rubbing.' : 'Too tight: it sticks for more of each cycle and rubs less.'; }
    const s = this.st;
    if (this.sjump && s.s <= .6 && s.s > 0) return 'Half a percent of difference: one blade is already working a third harder.';
    if (s.s >= 4) return 'Past the peak. Strongly different blades stop sharing each other\'s energy.';
    if (this.kcUp) return 'A stiffer disc couples the blades more tightly and shares the load better.';
    return s.s === 0 ? 'A perfect wheel: all 24 blades swing exactly alike.' : `Worst blade, Blade ${m.r.worst + 1}, works ${fmt((m.r.AF - 1) * 100)}% harder than in a perfect wheel.`;
  },
  say(m) { return m.T === 'm' ? `Amplification ${m.r.AF.toFixed(2)}` : ''; },
  rig(r, st) {
    r.pose = 'discFront'; r.lens = 'vib'; r.strobe = true;
    let amps = null; if (st === 1 && this.famp) amps = this.famp; if (st === 4 && this.st.tab === 'mist' && this.amps) amps = this.amps;
    if (amps && Math.min(...amps.map(a => a.a)) > .98 * Math.max(...amps.map(a => a.a))) amps = null;
    if (amps) { const mx = Math.max(...amps.map(a => a.a)); r.vib = { per: amps.map(a => a.a / Math.max(mx, 1e-9)), ph: amps.map(a => a.ph), mode: '1F' }; const w = amps.reduce((b, a, j) => a.a > amps[b].a ? j : b, 0); r.sel = w; r.labels = [{ at: 'bladeTip' + w, t: 'Blade ' + (w + 1), hot: 1 }]; }
    else r.vib = { amp: .5, mode: '1F', travel: 3 };
    if (st === 4 && this.st.tab === 'fd') { r.damper = true; r.vib = { amp: clamp(this.m.pk.X / 250, .05, 1), mode: '1F' }; }
    r.ghost = true; r.tag = 'movement exaggerated';
    r.aria = 'Front view of 24 blades vibrating in a travelling wave';
  }
});
K.s13.frame = function () { if (S.step === 1 && S.concept === 's13') { const s = this.st.fs.toFixed(2); if (this._fk !== s) { this._fk = s; this.update(); } } };
