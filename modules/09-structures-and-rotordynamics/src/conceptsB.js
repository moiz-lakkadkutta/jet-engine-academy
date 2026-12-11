/* ---------------- s7 Bearings, seals, dampers ---------------- */
K.s3.frame = function (t) { if (S.step === 1 && S.concept === 's3') { this.feelTick(t); this.update(); } };
K.s5.frame = function (t) { if (this.st.tapT && now() - this.st.tapT < 4000) rigFor(); if (LANIM.on && S.step === 4) this.update(); };
const MOUNTS = [['rigid', 'Rigid'], ['cage', 'Soft cage'], ['film', 'Cage + oil film']];
defK('s7', {
  st: { tab: 'damper', mount: 'film', cl: .25, force: false, P: 6, roller: false, fins: 5, scl: .25, pr: 2, brush: false, fmount: 'rigid' },
  anchors: ['brgF', 'brgF', 'brgF', 'seal'],
  feelHTML() { return `<div class="btnrow">${kit.btn('push', 'Push the shaft')}${kit.btn('heat', 'Heat the shaft')}</div>${kit.seg('fmount', 'Mounts (try with the lever near 40%)', [['rigid', 'Rigid'], ['film', 'Floating on oil']], this.st.fmount)}<p class="mini" id="toy7"></p>`; },
  acts: withReset({
    push() { this.thrustT = now(); const e = $('#toy7'); if (e) e.textContent = 'The ball bearing holds (balls ride a groove); the roller bearing lets the shaft slide. One bearing must locate the shaft. The other must let it grow.'; rigFor(); },
    heat() { this.heatT = now(); const e = $('#toy7'); if (e) e.textContent = `A 1.5 m steel shaft warmed by 400 C grows about ${fmt(PHYS.thermalGrowth(1.5, 400) * 1000, 1)} mm. The roller end slides; nothing jams. Fix both ends and something breaks.`; rigFor(); }
  }),
  tryHTML() {
    const s = this.st, T = s.tab; let h = kit.tabs('tab', [['damper', 'Damper'], ['bearing', 'Bearings'], ['seal', 'Seals']], T);
    if (T === 'damper') h += this.pred('s7:try', 'To make a spinning shaft run smoother, should its bearings be held as rigidly as possible?', ['yes, rigid is smooth', 'no, let them float on a cushion'], 1, 'Float them. Rigid mounts ring like a bell. A soft cage moves the peak down; an oil film then soaks it up.', 'Now compare the three mounts.') + kit.seg('mount', 'Mount', MOUNTS, s.mount) + `<div class="ctls">${kit.sl('cl', 'Film clearance', .06, .3, .005, s.cl, v => v.toFixed(3) + ' mm', '', { pulse: 'cl' })}</div>${kit.tg('force', 'Show force into the casing', s.force)}`;
    if (T === 'bearing') h += kit.seg('roller', 'Type', [[0, 'Ball'], [1, 'Roller']], s.roller ? 1 : 0) + `<div class="ctls">${kit.sl('P', 'Load', 2, 20, .5, s.P, v => v + ' kN')}</div><div class="btnrow">${kit.btn('push', 'Push thrust')}${kit.btn('heat', 'Heat shaft')}</div><p class="mini" id="toy7"></p>`;
    if (T === 'seal') h += `<div class="ctls">${kit.sl('fins', 'Fins', 1, 12, 1, s.fins, v => v)}${kit.sl('scl', 'Clearance', .1, 1, .01, s.scl, v => v.toFixed(2) + ' mm')}${kit.sl('pr', 'Pressure ratio', 1.2, 4, .1, s.pr, v => v.toFixed(1))}</div>${kit.tg('brush', 'Brush seal (bristles touching the rotor)', s.brush)}`;
    return h + `<p class="fb" id="fb"></p><div class="btnrow">${resetBtn}</div>`;
  },
  rpm100() { return 10000; },
  changed(k, v) { if (k === 'mount') { this.did('s7:try'); if (v === 'film') this.st.cl = this.st.cl; } if (k === 'roller') this.st.roller = !!v; if (k === 'tab' && v === 'damper' && S.speed < .2) Lever.set(40); },
  tryEnter() { if (S.speed < .2) Lever.set(40); },
  calc() {
    const s = this.st, rpm = Lever.rpm(), e = 20;
    if (s.tab === 'bearing' && S.step === 4) { const L = PHYS.L10h(150, s.P, s.roller, Math.max(rpm, 1)); return { T: 'b', rpm, L, DN: 150 * rpm }; }
    if (s.tab === 'seal' && S.step === 4) { let q = PHYS.martin(s.fins, s.scl, s.pr); if (s.brush) q *= .2; const ref = PHYS.martin(1, 1, s.pr); return { T: 's', q, ref }; }
    const mode = S.step === 1 ? s.fmount : s.mount;
    const X = PHYS.damperX(rpm, mode, s.cl), pk = PHYS.damperPeak(mode, s.cl);
    const F = PHYS.JR.k * X.keq * X.X * e * 1e-6;
    return { T: 'd', rpm, X, pk, A: X.X * e, F, mode, e };
  },
  vals() { const s = this.st; return { cl: s.cl.toFixed(3) + ' mm', P: s.P + ' kN', fins: s.fins, scl: s.scl.toFixed(2) + ' mm', pr: s.pr.toFixed(1) }; },
  cmps() { return { cl: this.st.mount === 'film' ? `Film damping about ${fmt(PHYS.sfd(this.st.cl))} N s/m` : 'Choose "Cage + oil film" to use the film' }; },
  scope(m) {
    const s = this.st;
    if (m.T === 'b') { const rpm = Math.max(m.rpm, 1); return { key: 's7b', title: 'Bearing life (L10) vs load', views: [{ id: 'b', label: 'Life', plots: [{ x: { label: 'Load', unit: 'kN', min: 2, max: 20, log: 1, ticks: [2, 5, 10, 20], tf: v => String(v) }, y: { label: 'L10 life', unit: 'h', min: 10, max: 1e7, log: 1 }, series: [{ id: 'l', label: s.roller ? 'roller' : 'ball', tone: 'accent', fn: P => PHYS.L10h(150, P, s.roller, rpm) }, { id: 'o', label: s.roller ? 'ball' : 'roller', tone: 'metal', alpha: .5, fn: P => PHYS.L10h(150, P, !s.roller, rpm) }], live: { x: s.P, y: clamp(m.L, 10, 1e7), label: fmt(m.L) + ' h' } }] }], readouts: [{ l: 'L10 life · 1 in 10 fail before', v: m.rpm < 10 ? '∞' : fmt(m.L), u: 'h' }, { l: 'Speed', v: fmt(m.rpm), u: 'rpm' }, { l: 'DN (bore 150 mm)', v: (m.DN / 1e6).toFixed(2), u: 'M' }, { l: m.DN < 1.5e6 ? 'routine' : m.DN <= 2.5e6 ? 'aero main-shaft territory' : m.DN > 3e6 ? 'research' : 'very high', v: m.DN < 1.5e6 ? '·' : '●' }], note: 'Slope −3 on log-log (ball): double the load, an eighth of the life.' }; }
    if (m.T === 's') { const r = m.q / m.ref; return { key: 's7s', title: 'Labyrinth seal', views: [{ id: 's', label: 'Section', html: sealSVG(s) }], readouts: [{ l: 'Leakage', v: m.q.toFixed(3), u: 'kg/s' }, { l: 'vs 1 fin at 1.0 mm', v: fmt(r * 100), u: '%' }, { l: 'Fins', v: s.fins }, { l: 'Clearance', v: s.scl.toFixed(2), u: 'mm' }], note: s.brush ? 'Brush seal: about a fifth or less of the leakage (typical published range 10-20%), but bristles wear and heat.' : 'Each fin trips the flow into a cavity and wastes its speed. Doubling the clearance doubles the leak.' }; }
    const cur = MOUNTS.map(([k]) => ({ id: k, label: k === m.mode ? (k === 'film' ? 'film' : k) : '', tone: k === m.mode ? 'accent' : 'metal', alpha: k === m.mode ? 1 : .4, w: k === m.mode ? 2.5 : 1.5, n: 160, fn: r => PHYS.damperX(r, k, s.cl).X * 20 }));
    const plots = [{ h: 1.6, noXTicks: s.force, x: { label: 'Speed', unit: 'rpm', min: 0, max: 10000 }, y: { label: 'Amplitude', unit: 'µm', min: 0, max: 520 }, series: cur, lines: [{ y: 20, label: 'offset e', tone: 'ink3', dash: 1 }], live: { x: m.rpm, y: Math.min(m.A, 520), label: fmt(m.A) + ' µm' } }];
    if (s.force) plots.push({ h: 1, x: { label: 'Speed', unit: 'rpm', min: 0, max: 10000 }, y: { label: 'Force', unit: 'kN', min: 0, max: 30 }, series: [{ id: 'f', tone: 'warm', n: 160, fn: r => { const X = PHYS.damperX(r, m.mode, s.cl); return PHYS.JR.k * X.keq * X.X * 20e-6 / 1000; } }], live: { x: m.rpm, y: Math.min(30, m.F / 1000) } });
    return { key: 's7d', title: 'Whirl amplitude vs speed, three mounts', views: [{ id: 'd', label: 'Damper', plots }], readouts: [{ l: `Peak, at ${fmt(m.pk.rpm)} rpm`, v: fmt(m.pk.X * 20), u: 'µm', hot: m.pk.X > 10, w: 'tall' }, { l: 'Amplitude now', v: fmt(m.A), u: 'µm' }, { l: 'Force now', v: fmt(m.F), u: 'N' }, { l: '= kg of shaking', v: fmt(m.F / 9.81), u: 'kg' }] };
  },
  fb(m) {
    if (m.T === 'b') return `L10 = (C/P)${this.st.roller ? '<sup>10/3</sup>' : '<sup>3</sup>'} million revolutions: ${fmt(m.L)} hours at ${fmt(m.rpm)} rpm. Double the load: ${this.st.roller ? 'about a tenth' : 'one eighth'} of the life.`;
    if (m.T === 's') return `${this.st.fins} fins at ${this.st.scl.toFixed(2)} mm leak ${m.q.toFixed(3)} kg/s.`;
    const s = this.st;
    if (m.mode === 'rigid') return ['Rigid: a sharp, tall peak. The engine would have to rush through 4,000 rpm.', 1];
    if (m.mode === 'cage') return 'Soft cage: the peak moved down and out of the way, but it is still tall.';
    if (s.cl < .075) return ['The film is now so stiff the bearing cannot move, so it cannot absorb anything. You have rebuilt the rigid mount.', 1];
    if (s.cl >= .085 && s.cl <= .13) return `Sweet spot. The film is working: peak cut ${fmt(25 / m.pk.X)}-fold.`;
    return `A loose film barely squeezes: peak ${m.pk.X.toFixed(1)} × e. Tighten the clearance.`;
  },
  say(m) { return m.T === 'd' ? `Whirl amplitude ${fmt(m.A)} microns` : ''; },
  rig(r, st) {
    r.pose = st === 4 && this.st.tab === 'seal' ? 'seal' : 'bearing'; r.damper = true; r.oil = .3;
    if (st === 1 || (st === 4 && this.st.tab === 'damper')) { const m = this.m; if (m.T === 'd') { r.whirl = { A: clamp(m.A * 1e-6 * 400, 0, .25), shape: 'bounce', lag: PHYS.jeffPhase(m.rpm / 4000, .05), heavy: 1 }; r.shake = clamp(m.F / 15000, 0, 1); r.film = m.mode === 'film' ? 1 : m.mode === 'cage' ? .5 : 0; r.tag = 'movement exaggerated × 400'; r.labels = [{ at: 'brgF', t: m.mode === 'rigid' ? 'Rigid mount' : m.mode === 'cage' ? 'Squirrel cage' : 'Cage + oil film', hot: m.F > 8000 }]; } }
    if (this.thrustT && now() - this.thrustT < 3000) r.thrust = 1;
    if (this.heatT && now() - this.heatT < 4000) { r.heatShaft = 1; r.labels = [{ at: 'brgR', t: 'Roller end slides 7 mm' }]; }
    if (st === 4 && this.st.tab === 'seal') { r.seal = { fins: this.st.fins, cl: this.st.scl, brush: this.st.brush }; r.labels = [{ at: 'seal', t: `${this.st.fins} fins` }]; }
    r.aria = 'Front bearing in its squirrel-cage damper; the shaft whirls on it';
  }
});
K.s7.frame = function () { if ((this.thrustT && now() - this.thrustT < 3200) || (this.heatT && now() - this.heatT < 4200)) rigFor(); };
function sealSVG(s) {
  const n = s.fins, W = 400, gap = 6 + s.scl * 22, fx = i => 40 + (i + .5) * 320 / n, rm = S.rm;
  let fins = ''; for (let i = 0; i < n; i++) fins += `<rect x="${(fx(i) - 3).toFixed(1)}" y="112" width="6" height="${(52 - gap).toFixed(1)}" fill="#b8b2a6"/>`;
  let flow = ''; for (let i = 0; i < n; i++) { const x = fx(i); flow += `<path d="M${x - 14} ${150 - gap / 2} q 14 -24 28 0" fill="none" stroke="#3f9cff" stroke-width="2" stroke-dasharray="4 6" ${rm ? '' : 'class="flow"'}/>`; }
  return `<svg viewBox="0 0 ${W} 240" role="img" aria-label="Labyrinth seal cross-section with ${n} fins"><rect x="20" y="60" width="360" height="40" fill="#5c5f66"/><text x="200" y="88" fill="#f4f1eaa8" font-size="14" text-anchor="middle" font-family="Inter Tight,sans-serif">static honeycomb land</text><rect x="20" y="164" width="360" height="36" fill="#8e8880"/><text x="200" y="188" fill="#16181d" font-size="14" text-anchor="middle" font-family="Inter Tight,sans-serif">rotating drum</text><rect x="20" y="100" width="360" height="12" fill="#5c5f6699"/>${fins.replace(/y="112"/g, 'y="' + (164 - (52 - gap)) + '"')}${flow}${s.brush ? `<g stroke="#ffb14a" stroke-width="1.5">${Array.from({ length: 14 }, (_, i) => `<line x1="${330 + i * 3}" y1="100" x2="${338 + i * 3}" y2="164"/>`).join('')}</g>` : ''}<text x="24" y="40" fill="#f4f1ea" font-size="14" font-family="JetBrains Mono,monospace">high p →</text><text x="376" y="40" fill="#f4f1ea" font-size="14" text-anchor="end" font-family="JetBrains Mono,monospace">→ low p</text><text x="200" y="230" fill="#f4f1eaa8" font-size="14" text-anchor="middle" font-family="Inter Tight,sans-serif">gap ${s.scl.toFixed(2)} mm (drawn larger)</text></svg>`;
}

/* ---------------- s8 Oil system ---------------- */
const SUMPS = ['Front bearing', 'Gearbox', 'Rear bearing'];
defK('s8', {
  st: { phase: 'cr', Tf: 5, air: false, clog: 0 },
  anchors: ['tank', 'tank', 'oilMid', 'brgR'],
  feelHTML() { return '<div id="feelRo"></div>'; },
  feelLive() { const o = PHYS.oil({ n: clamp(S.speedV, .25, 1.1), fuel: .45, Tf: 5 }); const h = kit.ro([{ l: 'Oil flow', v: (o.mo).toFixed(2), u: 'kg/s' }, { l: 'Heat carried', v: fmt(o.Q), u: 'kW' }, { l: 'Round trip', v: fmt(12 / Math.max(.05, o.mo) / 1.0), u: 's' }]); const e = $('#feelRo'); if (e && e.innerHTML !== h) e.innerHTML = h; },
  tryHTML() {
    const s = this.st;
    return this.pred('s8:try', 'Which phase runs the oil hottest?', ['Take-off', 'Cruise', 'Descent idle'], 2, 'Descent idle. Little fuel flows to soak up the heat, and the bearings are still hot. That is why many engines add an air-oil cooler.', 'Now step through the four flight phases.')
      + kit.seg('phase', 'Flight phase', [['to', 'Take-off'], ['cr', 'Cruise'], ['di', 'Descent idle'], ['gi', 'Ground idle']], s.phase)
      + `<div class="ctls">${kit.sl('Tf', 'Fuel temperature', -30, 40, 1, s.Tf, v => v + ' C')}</div>${kit.tg('air', 'Air-oil cooler', s.air)}`
      + kit.more('More controls', kit.sl('clog', 'Filter clog', 0, 90, 1, s.clog, v => v + '%'))
      + `<p class="mini">The model's cooler is idealised: it pulls the oil almost down to fuel temperature. Real oil to the bearings runs nearer 80-120 C, because the fuel arrives already warmed by pumps and other coolers, and the cooler is kept small and light.</p><p class="fb" id="fb"></p>` + kit.more('Game: find the failing bearing', `<p class="mini">One sump is shedding steel flakes. Pull each plug, then name the culprit.</p><div class="btnrow">${kit.btn('game', 'New game')}</div><div id="game"></div>`, !!this.game) + `<div class="btnrow">${resetBtn}</div>`;
  },
  changed(k, v) { if (k === 'phase') { const P = PHYS.PHASES[v]; Lever.set(P.n * 100); if (v === 'di') this.did('s8:try'); } },
  tryEnter() { Lever.set(PHYS.PHASES[this.st.phase].n * 100); },
  acts: withReset({
    game() { this.game = { bad: Math.floor(Math.random() * 3), pulled: [0, 0, 0], done: 0 }; this.paintGame(); },
  }),
  paintGame() {
    const g = this.game, e = $('#game'); if (!e || !g) return;
    e.innerHTML = SUMPS.map((n, i) => `<div class="btnrow" style="align-items:center"><span class="mini" style="min-width:110px;margin:0">${n}</span><button class="btn-o" type="button" data-plug="${i}">${g.pulled[i] ? (i === g.bad ? 'Plug: steel flakes' : 'Plug: clean') : 'Pull and inspect plug'}</button><button class="lnk" type="button" data-guess="${i}">It is this one</button></div>`).join('') + `<p class="fb${g.msg && g.ok === false ? ' hot' : ''}">${g.msg || ''}</p>`;
    $$('[data-plug]', e).forEach(b => b.addEventListener('click', () => { g.pulled[+b.dataset.plug] = 1; this.paintGame(); rigFor(); }));
    $$('[data-guess]', e).forEach(b => b.addEventListener('click', () => { const i = +b.dataset.guess; g.ok = i === g.bad; g.msg = g.ok ? 'Caught it. Chip detectors turn a surprise failure into a planned engine change.' : 'That sump\'s plug was clean. Each sump has its own return line, so the dirty plug points at the culprit.'; this.paintGame(); }));
  },
  bindExtra() { this.paintGame(); },
  calc() { const s = this.st, P = PHYS.PHASES[s.phase], n = clamp(S.speedV, .25, 1.1); const o = PHYS.oil({ n, fuel: P.fuel, Tf: s.Tf, air: s.air, clog: s.clog / 100 }); return { o, n, P }; },
  vals() { const s = this.st; return { Tf: s.Tf + ' C', clog: s.clog + '%' }; },
  scope(m) { const o = m.o; return { key: 's8', title: 'The oil system, live', views: [{ id: 'o', label: 'Schematic', html: oilSVG(o, this.st, this.game) }], readouts: [{ l: 'Oil hot (sumps out)', v: fmt(o.Tscav), u: 'C', hot: o.Tscav > 160, w: 'over temp' }, { l: 'Oil to bearings', v: fmt(o.Tcold), u: 'C' }, { l: 'Fuel out', v: fmt(o.fuelOut), u: 'C', hot: o.fuelOut > 130 || o.fuelOut < 0, w: o.fuelOut < 0 ? 'icing' : 'too hot' }, { l: 'Filter ΔP', v: o.dP.toFixed(2), u: 'bar', hot: o.dP >= 1.4, w: o.dP >= 2 ? 'bypass open' : 'impending bypass' }], note: 'Idealised cooler: real engines feed the bearings oil at about 80-120 C.' }; },
  fb(m) {
    const o = m.o, w = [];
    if (o.Tscav > 160) w.push('Oil over temperature: it cokes into varnish.'); if (o.fuelOut > 130) w.push('Fuel too hot: it lacquers the nozzles.'); if (o.fuelOut < 0) w.push('Ice can survive: filter icing risk.'); if (o.dP >= 2) w.push('Bypass open: unfiltered oil.'); else if (o.dP >= 1.4) w.push('Impending bypass.');
    if (w.length) return [w.join(' '), 1];
    return `${m.P.name}: ${fmt(o.Q)} kW of heat, ${fmt(o.Q - o.Qair)} kW of it into ${PHYS.PHASES[this.st.phase].fuel} kg/s of fuel (fuel warms ${fmt(o.fuelRise, 1)} C).`;
  },
  say(m) { return `Oil hot ${fmt(m.o.Tscav)} degrees`; },
  rig(r, st) {
    r.pose = 'oil'; r.oil = 1; r.lens = 'heat'; const m = this.m; r.oilHot = clamp((m.o.Tscav - 40) / 160, 0, 1.2); r.oilFlow = clamp(S.speedV, .2, 1.1);
    if (this.game) r.chips = this.game.bad;
    r.labels = [{ at: 'tank', t: 'Tank' }, { at: 'brgF', t: `${fmt(m.o.Tscav)} C out`, hot: m.o.Tscav > 160 }];
    r.aria = 'Oil lines from the tank through pump, filter and cooler to the bearings and gearbox';
  }
});
function oilSVG(o, s, g) {
  const col = T => T <= 30 ? '#3f9cff' : T < 90 ? '#b8b2a6' : T < 140 ? '#ffb14a' : '#ff5a3c';
  const dash = S.rm ? '' : 'class="flow"';
  const pipe = (d, T, lab, lx, ly) => `<path d="${d}" fill="none" stroke="${col(T)}" stroke-width="4" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#0c0f14" stroke-width="2" stroke-dasharray="2 10" ${dash}/>` + (lab ? `<text x="${lx}" y="${ly}" font-size="14" fill="${col(T)}" font-family="JetBrains Mono,monospace">${lab}</text>` : '');
  const box = (x, y, w, t, hot) => `<rect x="${x}" y="${y}" width="${w}" height="32" rx="8" fill="#1a1f27" stroke="${hot ? '#ff4f00' : '#f4f1ea3d'}"/><text x="${x + w / 2}" y="${y + 21}" font-size="14" fill="#f4f1ea" text-anchor="middle" font-family="Inter Tight,sans-serif">${t}</text>`;
  const Tsc = o.Tscav, Tc = o.Tcold, Tin = o.Tin;
  let h = `<svg viewBox="0 0 420 280" role="img" aria-label="Oil system schematic. Oil hot ${fmt(Tsc)} C, cold ${fmt(Tc)} C, fuel out ${fmt(o.fuelOut)} C">`;
  h += pipe('M60 52 H150', Tsc, '', 0, 0) + pipe('M210 52 H250', Tsc) + pipe(`M310 52 H350 V104`, Tin) + pipe('M350 136 V170', Tc, fmt(Tc) + ' C', 356, 160) + pipe('M350 170 H70', Tc) + pipe('M70 202 V230 H30 V68', Tsc, fmt(Tsc) + ' C', 76, 222);
  h += pipe('M380 120 H420', s.Tf, '', 0, 0) + `<path d="M300 120 H322" stroke="#3f9cff" stroke-width="3"/><text x="300" y="100" font-size="14" fill="#3f9cff" font-family="JetBrains Mono,monospace" text-anchor="end">fuel ${fmt(s.Tf)}→${fmt(o.fuelOut)} C</text>`;
  h += box(8, 36, 60, 'Tank') + box(150, 36, 60, 'Pump') + box(250, 36, 60, 'Filter', o.dP >= 1.4) + box(318, 104, 64, 'FOC') + (s.air ? box(236, 104, 76, 'Air cooler') : '');
  SUMPS.forEach((n, i) => { const x = 86 + i * 96; h += `<rect x="${x}" y="176" width="86" height="28" rx="8" fill="#1a1f27" stroke="${g && g.pulled[i] && i === g.bad ? '#ff4f00' : '#f4f1ea3d'}"/><text x="${x + 43}" y="195" font-size="14" fill="#f4f1ea" text-anchor="middle" font-family="Inter Tight,sans-serif">${n.split(' ')[0]}</text><circle cx="${x + 43}" cy="244" r="9" fill="${g && g.pulled[i] ? (i === g.bad ? '#ff5a3c' : '#b8b2a6') : '#5c5f66'}"/>`; });
  h += `<text x="210" y="272" font-size="14" fill="#f4f1eaa8" text-anchor="middle" font-family="Inter Tight,sans-serif">chip detector on each scavenge line</text></svg>`;
  return h;
}

/* ---------------- s9 Gearboxes ---------------- */
const GPRE = { gtf: { Zs: 32, Zp: 33, N: 5, mode: 'star' }, uf: { Zs: 30, Zp: 30, N: 5, mode: 'planetary' } };
defK('s9', {
  st: { preset: 'gtf', mode: 'star', Zs: 32, Zp: 33, N: 5, MW: 22, eff: 99.5 },
  anchors: ['gear', 'gear', 'gear', 'gear'],
  feelHTML() { return '<div id="feelRo"></div>'; },
  feelLive() { const g = PHYS.gear({ Zs: 32, Zp: 33, N: 5, mode: 'star', rpm: Lever.rpm() }); const h = kit.ro([{ l: 'Turbine', v: fmt(Lever.rpm()), u: 'rpm' }, { l: 'Fan (backwards)', v: fmt(g.outRpm), u: 'rpm' }, { l: 'Ratio', v: g.ratio.toFixed(2) }]); const e = $('#feelRo'); if (e && e.innerHTML !== h) e.innerHTML = h; },
  tryHTML() {
    const s = this.st;
    return this.pred('s9:try', 'Same gear set, same input. Hold a different part still and the output...', ['is identical', 'changes speed', 'changes speed and direction'], 2, 'Changes speed and direction. Hold the carrier (star): the ring turns backwards, ratio Z<sub>r</sub>/Z<sub>s</sub>. Hold the ring (planetary): the carrier turns forwards, ratio 1 + Z<sub>r</sub>/Z<sub>s</sub>.', 'Now switch between Star and Planetary.')
      + kit.seg('preset', 'Preset', [['gtf', 'GTF-like star 3.06'], ['uf', 'UltraFan-like planetary 4.0']], s.preset) + kit.seg('mode', 'Hold still', [['star', 'Carrier (star)'], ['planetary', 'Ring (planetary)']], s.mode)
      + kit.more('More controls', `<div class="ctls">${kit.sl('Zs', 'Sun teeth', 20, 40, 1, s.Zs, v => v)}${kit.sl('Zp', 'Planet teeth', 20, 50, 1, s.Zp, v => v)}${kit.sl('N', 'Planets', 3, 7, 1, s.N, v => v)}${kit.sl('MW', 'Power', 5, 65, 1, s.MW, v => v + ' MW')}${kit.sl('eff', 'Efficiency', 99, 99.8, .1, s.eff, v => v.toFixed(1) + '%')}</div>`)
      + `<p class="fb" id="fb"></p><div class="btnrow">${resetBtn}</div>`;
  },
  changed(k, v, o) { const s = this.st; if (k === 'preset') { Object.assign(s, GPRE[v]); renderBody(); } if (k === 'mode' && v !== o) this.did('s9:try'); },
  tryEnter() { if (S.speed < .3) Lever.set(100); },
  calc() { const s = this.st; return { g: PHYS.gear({ Zs: s.Zs, Zp: s.Zp, N: s.N, mode: s.mode, rpm: Lever.rpm(), MW: s.MW, eff: s.eff }) }; },
  vals() { const s = this.st; return { Zs: s.Zs, Zp: s.Zp + ` (ring ${s.Zs + 2 * s.Zp})`, N: s.N, MW: s.MW + ' MW', eff: s.eff.toFixed(1) + '%' }; },
  scope(m) {
    const g = m.g, tip = PHYS.fanTip(g.outRpm);
    const why = `<svg viewBox="0 0 400 230" role="img" aria-label="Fan tip speed ${fmt(tip)} m/s against a 460 m/s limit"><text x="10" y="24" font-size="14" fill="#f4f1eaa8" font-family="Inter Tight,sans-serif">Fan tip speed, 2.06 m fan</text><rect x="10" y="34" width="380" height="20" rx="4" fill="#f4f1ea1f"/><rect x="10" y="34" width="${clamp(tip / 1200 * 380, 2, 380)}" height="20" rx="4" fill="${tip > 460 ? '#ff5a3c' : '#ffb14a'}"/><line x1="${10 + 460 / 1200 * 380}" x2="${10 + 460 / 1200 * 380}" y1="28" y2="60" stroke="#f4f1ea" stroke-dasharray="3 3"/><text x="10" y="78" font-size="14" fill="${tip > 460 ? '#ff7a5c' : '#f4f1ea'}" font-family="JetBrains Mono,monospace">${fmt(tip)} m/s ${tip > 460 ? '· it would burst (s1)' : '· under the 460 limit'}</text><text x="10" y="114" font-size="14" fill="#f4f1eaa8" font-family="Inter Tight,sans-serif">Turbine blade speed vs a direct drive at fan speed</text><rect x="10" y="124" width="380" height="20" rx="4" fill="#f4f1ea1f"/><rect x="10" y="124" width="${clamp(g.ratio / 5 * 380, 2, 380)}" height="20" rx="4" fill="#ff4f00"/><text x="10" y="168" font-size="14" fill="#f4f1ea" font-family="JetBrains Mono,monospace">× ${g.ratio.toFixed(2)}: each stage can do about ${(g.ratio * g.ratio).toFixed(1)} × the work</text><text x="10" y="200" font-size="14" fill="#f4f1eaa8" font-family="Inter Tight,sans-serif">Direct-drive LEAP-1A: 7 LP turbine stages.</text><text x="10" y="222" font-size="14" fill="#f4f1eaa8" font-family="Inter Tight,sans-serif">Geared PW1100G: 3.</text></svg>`;
    return { key: 's9', title: 'Build the fan drive', views: [{ id: 'g', label: 'Gears', html: gearSVG(g) }, { id: 'w', label: 'Why gear it', html: why }],
      readouts: [{ l: 'Ratio', v: g.ratio.toFixed(4).replace(/0+$/, '').replace(/\.$/, '') }, { l: g.dir < 0 ? 'Fan rpm, opposite way ↺' : 'Fan rpm, same way ↻', v: fmt(g.outRpm) }, { l: 'Torque out / in', v: fmt(g.Tout / 1000, 1) + ' / ' + fmt(g.Tin / 1000, 1), u: 'kN m' }, { l: `Heat · ${fmt(g.heat / 2000)} kettles`, v: fmt(g.heat / 1000), u: 'kW' }], note: `Mesh frequency ${fmt(g.mesh)} Hz. Ring has ${g.Zr} teeth (Z_r = Z_s + 2 Z_p, handled for you).` };
  },
  fb(m) { const g = m.g; if (g.clash) return ['Planets collide: too many or too big.', 1]; if (!g.assembles) return [`${g.N} planets will not assemble: (sun teeth + ring teeth) ÷ planets must be a whole number.${g.suggest ? ` Try N = ${g.suggest}.` : ''}`, 1]; return `Fits. ${g.dir < 0 ? 'The fan turns opposite to the turbine.' : 'The fan turns the same way as the turbine.'} ${fmt(g.heat / 1000)} kW of heat at full power: the oil system's hardest customer.`; },
  say(m) { return `Ratio ${m.g.ratio.toFixed(2)}, fan ${fmt(m.g.outRpm)} rpm`; },
  rig(r, st) {
    r.pose = 'gear'; const g = st === 4 ? this.m.g : PHYS.gear({ Zs: 32, Zp: 33, N: 5, mode: 'star', rpm: 10000 });
    r.gear = { show: 1, mode: g.star ? 'star' : 'planetary', ratio: g.ratio, dir: g.dir, Zs: g.Zs, Zp: g.Zp, Zr: g.Zr, N: g.N };
    r.gearOpen = st === 1 || st === 4;
    r.labels = [{ at: 'gear', t: g.dir < 0 ? 'Fan counter-rotates' : 'Fan same way' }];
    r.aria = `Planetary gearbox driving the fan disc at ratio ${g.ratio.toFixed(2)}`;
  }
});
K.s9.frame = function () { if (S.step === 4 || S.step === 1) { const el = $('#gsv'); if (el) gearAnim(el); } };
const GA = { sun: 0, t: 0 };
function gearSVG(g) {
  const mod = 2.6, rs = g.Zs * mod / 2, rp = g.Zp * mod / 2, rr = g.Zr * mod / 2, sc = 100 / (rr + 8);
  const teeth = (r, z, cls) => { let d = ''; const n = Math.min(z, 120); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; d += `M${(Math.cos(a) * r * sc).toFixed(1)} ${(Math.sin(a) * r * sc).toFixed(1)}L${(Math.cos(a) * (r + (cls === 'in' ? -2 : 2)) * sc).toFixed(1)} ${(Math.sin(a) * (r + (cls === 'in' ? -2 : 2)) * sc).toFixed(1)}`; } return d; };
  let pl = ''; for (let i = 0; i < g.N; i++) pl += `<g class="gp" data-i="${i}"><circle r="${(rp * sc).toFixed(1)}" fill="#8e888033" stroke="#b8b2a6" stroke-width="1.5"/><path d="${teeth(rp, g.Zp)}" stroke="#b8b2a6"/><circle cx="${(rp * sc * .6).toFixed(1)}" r="3" fill="#ffb14a"/></g>`;
  return `<svg viewBox="-120 -112 240 224" id="gsv" data-zs="${g.Zs}" data-zp="${g.Zp}" data-zr="${g.Zr}" data-n="${g.N}" data-star="${g.star ? 1 : 0}" data-ratio="${g.ratio}" role="img" aria-label="Front view of the gear set: sun ${g.Zs}, ${g.N} planets of ${g.Zp}, ring ${g.Zr}"><g class="gr"><circle r="${(rr * sc).toFixed(1)}" fill="none" stroke="#a49a8a" stroke-width="3"/><path d="${teeth(rr, g.Zr, 'in')}" stroke="#a49a8a"/><circle cx="${(rr * sc - 8).toFixed(1)}" r="4" fill="#ff4f00"/></g><g class="gc"><circle r="${((rs + rp) * sc).toFixed(1)}" fill="none" stroke="#f4f1ea2e" stroke-dasharray="3 4"/></g>${pl}<g class="gs"><circle r="${(rs * sc).toFixed(1)}" fill="#5c5f6699" stroke="#f4f1ea" stroke-width="1.5"/><path d="${teeth(rs, g.Zs)}" stroke="#f4f1ea"/><circle cx="${(rs * sc * .55).toFixed(1)}" r="3.5" fill="#3f9cff"/></g><text x="0" y="108" font-size="14" fill="#f4f1eaa8" text-anchor="middle" font-family="Inter Tight,sans-serif">${g.star ? 'carrier held · ring drives fan' : 'ring held · carrier drives fan'}</text></svg>`;
}
function gearAnim(el) {
  const t = now(), dt = GA.t ? Math.min(.05, (t - GA.t) / 1000) : 0; GA.t = t;
  const zs = +el.dataset.zs, zp = +el.dataset.zp, zr = +el.dataset.zr, n = +el.dataset.n, star = el.dataset.star === '1';
  if (S.motion && !S.rm) GA.sun += dt * (SPIN.rps || 0) * 2 * Math.PI * .5;
  const ws = GA.sun, wc = star ? 0 : ws * zs / (zs + zr), wr = star ? -ws * zs / zr : 0, wp = -(ws - wc) * zs / zp + wc;
  const d = a => (a * 180 / Math.PI).toFixed(2);
  const sc = 100 / (zr * 1.3 + 8), rad = (zs + zp) * 1.3 * sc;
  el.querySelector('.gs').setAttribute('transform', `rotate(${d(ws)})`); el.querySelector('.gr').setAttribute('transform', `rotate(${d(wr)})`); el.querySelector('.gc').setAttribute('transform', `rotate(${d(wc)})`);
  el.querySelectorAll('.gp').forEach((p, i) => { const a = wc + i / n * Math.PI * 2; p.setAttribute('transform', `translate(${(Math.cos(a) * rad).toFixed(2)} ${(Math.sin(a) * rad).toFixed(2)}) rotate(${d(wp)})`); });
}

/* ---------------- s4 Creep ---------------- */
defK('s4', {
  st: { T: 950, s: 200, tie: false, years: 0, toMin: 2, toT: 1050, clMin: 20, clT: 980, crH: 2, crT: 900, derate: 0, fT: 950 },
  anchors: ['turbBlade', 'turbTip', 'turbBlade', 'turb'],
  feelHTML() { return `<div class="ctls">${kit.sl('years', 'Years in service', 0, 10, .1, this.st.years, v => v.toFixed(1))}</div><div class="btnrow">${kit.btn('cool', '−15 C')}${kit.btn('hot', '+15 C')}</div><div id="feelRo"></div>`; },
  feelLive() { const s = this.st, sg = Math.max(30, 200 * S.speedV * S.speedV), L = PHYS.lmLife(s.fT, sg), used = clamp(s.years * 2920 / L, 0, 1); const h = kit.ro([{ l: 'Metal temperature', v: fmt(s.fT), u: 'C' }, { l: 'Rupture life', v: fmt(L), u: 'h' }, { l: 'Life used', v: fmt(used * 100), u: '%', hot: used >= 1 }]); const e = $('#feelRo'); if (e && e.innerHTML !== h) e.innerHTML = h; this.used = used; },
  vals() { const s = this.st; return { years: s.years.toFixed(1), T: s.T + ' C', s: s.s + ' MPa', toMin: s.toMin + ' min', toT: s.toT + ' C', clT: s.clT + ' C', crH: s.crH + ' h', crT: s.crT + ' C', derate: s.derate + ' C' }; },
  tryHTML() {
    const s = this.st;
    return this.pred('s4:try', 'A turbine blade runs 15 C hotter than designed, about 1.2% in absolute terms. Its creep life drops by...', ['1.2%', '15%', 'half'], 2, 'Half. Creep is brutally sensitive to temperature: life depends exponentially on it.', 'Now press +15 C.')
      + `<div class="ctls">${kit.sl('T', 'Metal temperature', 800, 1150, 1, s.T, v => v + ' C')}${kit.sl('s', 'Stress', 100, 500, 5, s.s, v => v + ' MPa')}</div><div class="btnrow">${kit.btn('tcool', '−15 C')}${kit.btn('thot', '+15 C', { pulse: 'thot' })}</div>${kit.tg('tie', 'Tie stress to the lever (200 MPa × speed²)', s.tie)}<p class="mini">Larson-Miller fit, C = 20. ${kit.toy}</p>`
      + kit.more('One flight\'s damage', `<div class="ctls">${kit.sl('toMin', 'Take-off minutes', .5, 5, .5, s.toMin, v => v + ' min')}${kit.sl('toT', 'Take-off temperature', 950, 1100, 5, s.toT, v => v + ' C')}${kit.sl('crH', 'Cruise hours', 1, 14, .5, s.crH, v => v + ' h')}${kit.sl('derate', 'Derate take-off by', 0, 60, 5, s.derate, v => v + ' C')}</div><div id="fdmg"></div><p class="mini">Climb 20 min at ${s.clT} C, cruise at ${s.crT} C; 200 MPa throughout. Toy numbers for the hottest spot of the blade.</p>`)
      + `<p class="fb" id="fb"></p><div class="btnrow">${resetBtn}</div>`;
  },
  acts: withReset({ cool() { this.st.fT -= 15; this.update(); }, hot() { this.st.fT += 15; this.update(); }, tcool() { this.st.T = clamp(this.st.T - 15, 800, 1150); this.sync('T'); }, thot() { this.st.T = clamp(this.st.T + 15, 800, 1150); this.hotPressed = now(); this.did('s4:try'); this.sync('T'); } }),
  sync(k) { const i = $('#c-' + k); if (i) { i.value = this.st[k]; i.style.setProperty('--f', ((i.value - i.min) / (i.max - i.min) * 100) + '%'); } },
  changed(k, v, o) { if (k === 'derate' && v >= 30 && o < 30) this.derated = now(); },
  calc() {
    const s = this.st; if (s.tie) s.s = Math.max(100, Math.round(200 * S.speedV * S.speedV));
    const L = PHYS.lmLife(s.T, s.s), base = PHYS.lmLife(950, 200);
    const rows = [{ h: s.toMin / 60, T: s.toT - s.derate, s: 200 }, { h: s.clMin / 60, T: s.clT, s: 200 }, { h: s.crH, T: s.crT, s: 200 }];
    const fd = PHYS.flightDamage(rows), fd0 = PHYS.flightDamage([{ h: s.toMin / 60, T: s.toT, s: 200 }, rows[1], rows[2]]);
    return { L, base, fd, fd0, rows };
  },
  scope(m) {
    const s = this.st, P = (s.T + 273.15) * (20 + Math.log10(m.L)) / 1000;
    const lm = { x: { label: 'Larson-Miller P / 1000', unit: '', min: 22, max: 33 }, y: { label: 'Stress', unit: 'MPa', min: 80, max: 600, log: 1, ticks: [100, 200, 300, 500], tf: v => String(v) }, series: [{ id: 'lm', label: 'fit', tone: 'ink', w: 2, fn: p => Math.pow(10, (46.6 - p) / 7.7) }], live: { x: P, y: s.s, label: `P ${P.toFixed(1)}` } };
    const lt = { x: { label: 'Metal temperature', unit: 'C', min: 800, max: 1150 }, y: { label: 'Rupture life', unit: 'h', min: 1, max: 1e6, log: 1 }, series: [{ id: 'lt', label: `${s.s} MPa`, tone: 'warm', w: 2, fn: T => PHYS.lmLife(T, s.s) }], bands: [{ x0: s.T, x1: s.T + 15, tone: 'accent', alpha: .2, label: '+15 C = half', ly: 3 }], live: { x: s.T, y: clamp(m.L, 1, 1e6), label: fmt(m.L) + ' h' } };
    return { key: 's4', title: 'Larson-Miller life', view: 1, views: [{ id: 'lm', label: 'Larson-Miller', plots: [lm] }, { id: 'lt', label: 'Life vs temperature', plots: [lt] }],
      readouts: [{ l: 'Rupture life', v: fmt(m.L), u: 'h' }, { l: friendlyTime(m.L * 3600).replace(/^[\d,.]+ /, ''), v: friendlyTime(m.L * 3600).match(/^[\d,.]+/) ? friendlyTime(m.L * 3600).match(/^[\d,.]+/)[0] : '∞' }, { l: 'Years flying 8 h/day', v: (m.L / 2920).toFixed(1) }, { l: 'vs 950 C / 200 MPa', v: (m.L / m.base).toFixed(2), u: '×', hot: m.L / m.base < .6, w: 'much shorter' }] };
  },
  fb(m) {
    const e = $('#fdmg'); if (e) { const tones = ['#ff4f00', '#ffb14a', '#b8b2a6']; e.innerHTML = `<div class="bar">${m.fd.shares.map((x, i) => `<i style="width:${(x * 100).toFixed(1)}%;background:${tones[i]}"></i>`).join('')}</div><p class="mini">Damage per flight ${sci(m.fd.D)} · about ${fmt(m.fd.flights)} flights to rupture (${fmt(m.fd.flights * (m.rows[0].h + m.rows[1].h + m.rows[2].h))} h). Take-off ${fmt(m.fd.shares[0] * 100)}% · climb ${fmt(m.fd.shares[1] * 100)}% · cruise ${fmt(m.fd.shares[2] * 100)}%.</p>`; }
    if (this.hotPressed && now() - this.hotPressed < 6000) return ['Half the life gone for 15 degrees. This is why turbine cooling (module H) is worth a whole module.', 1];
    if (this.st.derate >= 30) { const r = (m.fd0.D * m.fd0.shares[0]) / (m.fd.D * m.fd.shares[0]); return `About ${r.toFixed(0)} times less take-off damage for ${this.st.derate} degrees.`; }
    return `At ${this.st.T} C and ${this.st.s} MPa: ${fmt(m.L)} hours to rupture.`;
  },
  say(m) { return `Rupture life ${fmt(m.L)} hours`; },
  rig(r, st) {
    r.pose = 'turbine'; r.lens = 'heat'; const T = st === 4 ? this.st.T : this.st.fT;
    r.turbHeat = clamp((T - 700) / 450, 0, 1); r.creep = st === 1 ? (this.used || 0) : 0; r.tip = true;
    if (r.creep > 0) r.tag = 'stretch exaggerated × 10';
    r.labels = [{ at: 'turbTip', t: r.creep >= 1 ? 'Tip rubs the casing' : 'Tip gap', hot: r.creep >= 1 }];
    r.aria = `Turbine disc, blades glowing at about ${fmt(T)} C`;
  }
});

/* ---------------- s11 Fracture ---------------- */
defK('s11', {
  st: { mat: 'ti64', ds: 500, tie: false, a0: .4, Y: .71, sf: 2, miss: false, N: 0, ff: 0 },
  anchors: ['bore', 'bladeRoot0', 'bore', 'bore'],
  feelHTML() { return `<div class="btnrow">${kit.btn('fly1k', 'Fly 1,000 flights', { ico: 'play' })}${kit.btn('freset', 'Start again')}</div><div id="feelRo"></div>`; },
  feelLive() { const c = PHYS.crack({ ds: 500, a0: .4 }), a = c.a(this.st.ff) * 1000; const h = kit.ro([{ l: 'Flights', v: fmt(this.st.ff) }, { l: 'Crack depth', v: isFinite(a) ? a.toFixed(2) : '∞', u: 'mm', hot: a >= c.ac * 1000 }, { l: 'Fast fracture at', v: (c.ac * 1000).toFixed(1), u: 'mm' }]); const e = $('#feelRo'); if (e && e.innerHTML !== h) e.innerHTML = h; },
  acts: withReset({
    fly1k() { const c = PHYS.crack({ ds: 500, a0: .4 }); if (this.st.ff >= c.N) return; this.st.ff = Math.min(this.st.ff + 1000, Math.ceil(c.N)); this.beach = (this.beach || []).concat(c.a(this.st.ff) * 1000); if (this.st.ff >= c.N) this.burstT = now(); },
    freset() { this.st.ff = 0; this.beach = []; this.burstT = 0; },
    eye() { const v = [.2, .4, .8]; this.st.a0 = v[(v.indexOf(this.st.a0) + 1) % 3] || .4; this.sync('a0'); },
  }),
  sync(k) { const i = $('#c-' + k); if (i) { i.value = this.st[k]; i.style.setProperty('--f', ((i.value - i.min) / (i.max - i.min) * 100) + '%'); } },
  tryHTML() {
    const s = this.st;
    return kit.seg('mat', 'Material', [['ti64', 'Ti-6Al-4V'], ['in718', 'IN718']], s.mat) + `<div class="ctls">${kit.sl('ds', 'Stress range per flight', 100, 800, 10, s.ds, v => v + ' MPa')}${kit.sl('a0', 'Smallest crack we can find', .1, 2, .05, s.a0, v => v.toFixed(2) + ' mm')}</div>${kit.seg('Y', 'Crack shape', [[.71, 'Surface (Y 0.71)'], [1.12, 'Edge (Y 1.12)']], s.Y)}`
      + kit.more('More controls', kit.seg('sf', 'Safety factor on interval', [[2, '2'], [3, '3']], s.sf) + kit.tg('miss', 'Miss one inspection', s.miss) + kit.tg('tie', 'Tie stress to the lever (500 MPa × speed²)', s.tie) + `<div class="btnrow">${kit.btn('eye', 'Inspector\'s eyesight: 0.2 / 0.4 / 0.8 mm')}</div>`)
      + `<p class="mini">Drag the orange point along the curve to fly the disc. Paris-law constants ${kit.toy}</p><p class="fb" id="fb"></p><div class="btnrow">${resetBtn}</div>`;
  },
  calc() {
    const s = this.st; if (s.tie) s.ds = Math.max(100, Math.round(500 * S.speedV * S.speedV / 10) * 10);
    const c = PHYS.crack({ mat: s.mat, ds: s.ds, a0: s.a0, Y: s.Y }); const I = c.N / s.sf;
    return { c, I, aNow: s.N ? c.a(s.N) : c.a0 };
  },
  vals() { const s = this.st; return { ds: s.ds + ' MPa', a0: s.a0.toFixed(2) + ' mm' }; },
  scope(m) {
    const c = m.c, s = this.st;
    if (c.below) return { key: 's11', title: 'Inspection planner', views: [{ id: 'a', label: 'Crack growth', plots: [{ x: { label: 'Flights', unit: '', min: 0, max: 50000 }, y: { label: 'Crack', unit: 'mm', min: .1, max: 30, log: 1, tf: v => String(v) }, series: [{ id: 'g', tone: 'accent', pts: [[0, s.a0], [50000, s.a0]], w: 2.5 }], lines: [{ y: s.a0, label: 'smallest we can find', tone: 'cold', dash: 1 }] }] }], readouts: [{ l: 'ΔK at a₀', v: c.dK0.toFixed(1), u: 'MPa√m' }, { l: 'Threshold', v: PHYS.PARIS[s.mat].th, u: 'MPa√m' }, { l: 'Life', v: '∞' }, { l: 'Crack grows below', v: '—' }] };
    const Nmax = c.N * 1.08, pts = Array.from({ length: 200 }, (_, i) => { const n = c.N * i / 199; return [n, Math.min(30, c.a(n) * 1000)]; });
    if (s.N > c.N) s.N = c.N;
    const ticks = []; for (let k = 1; k * m.I < c.N * 1.0001; k++) ticks.push(k * m.I);
    const draw = (ctx, M) => { ticks.forEach((n, i) => { const x = M.sx(n), y = M.y1 - 14; const missed = s.miss && i === 0; ctx.strokeStyle = missed ? '#f4f1ea5c' : '#3f9cff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.moveTo(x + 4, y + 4); ctx.lineTo(x + 9, y + 9); ctx.stroke(); if (missed) { ctx.beginPath(); ctx.moveTo(x - 8, y - 8); ctx.lineTo(x + 8, y + 8); ctx.stroke(); } }); };
    return { key: 's11', title: 'Inspection planner', views: [{ id: 'a', label: 'Crack growth', plots: [{ x: { label: 'Flights', unit: '', min: 0, max: Nmax }, y: { label: 'Crack', unit: 'mm', min: .1, max: 30, log: 1, ticks: [.1, 1, 10], tf: v => String(v) }, bands: [{ y0: .1, y1: s.a0, tone: 'metal', alpha: .12, label: 'invisible', ly: .13 }], series: [{ id: 'g', tone: 'accent', pts, w: 2.5 }], lines: [{ y: s.a0, label: 'smallest we can find', tone: 'cold', dash: 1, left: 1 }, { y: c.ac * 1000, label: 'fast fracture', tone: 'hot', dash: 1, left: 1 }], draw, points: [{ id: 'fl', x: s.N, y: clamp(m.aNow * 1000, .1, 30), drag: 'x', label: 'Flights scrubber', vt: `${fmt(s.N)} flights, crack ${(m.aNow * 1000).toFixed(2)} mm`, stepX: c.N / 50, on: x => { s.N = Math.round(x); if (s.N >= c.N * .999) this.burstT = this.burstT || now(); else this.burstT = 0; this.update(); } }] }] }],
      readouts: [{ l: 'Fast fracture size a_c', v: (c.ac * 1000).toFixed(2), u: 'mm' }, { l: 'Life', v: fmt(c.N), u: 'flights', hot: c.N < 5000, w: 'too short' }, { l: `Interval (÷${s.sf})`, v: fmt(m.I), u: 'flights' }, { l: 'Life spent under 1 mm', v: fmt(c.share1 * 100), u: '%' }], note: `ΔK at a₀ = ${c.dK0.toFixed(1)} MPa√m (threshold ${PHYS.PARIS[s.mat].th}).${s.miss ? ` Missed the first look: the second, at ${fmt(2 * m.I)} flights, still comes ${2 * m.I < c.N ? 'before' : 'after'} fast fracture.` : ''}` };
  },
  fb(m) {
    const c = m.c, s = this.st;
    if (c.below) return 'This crack never grows. Below the threshold the tip is not opened enough to advance.';
    if (this.burstT && s.N >= c.N * .999) return ['Fast fracture: K reached K_Ic.', 1];
    if (c.N < 5000) return ['Too short to be practical: lower the stress (thicker bore) or find smaller cracks.', 1];
    return `Inspect every ${fmt(m.I)} flights. A crack is lazy for most of its life: ${fmt(c.share1 * 100)}% of it is spent under 1 mm.`;
  },
  say(m) { return m.c.below ? 'Crack below threshold' : `Life ${fmt(m.c.N)} flights`; },
  rig(r, st) {
    r.pose = st === 4 || st === 1 ? 'bore' : 'discSection'; r.lens = 'stress'; r.stress = x => .25 + .6 * (1 - x);
    if (st === 1) { const c = PHYS.crack({ ds: 500, a0: .4 }); r.crack = Math.min(c.a(this.st.ff) * 1000, 8); r.beach = this.beach || []; r.burst = this.burstT || 0; }
    if (st === 4) { const m = this.m; r.crack = Math.min(30, m.aNow * 1000); r.burst = this.burstT || 0; r.labels = [{ at: 'bore', t: `Crack ${(m.aNow * 1000).toFixed(2)} mm`, hot: m.aNow >= m.c.ac }]; }
    r.aria = 'Close-up of the disc bore with a growing crack at a bolt hole';
  }
});
