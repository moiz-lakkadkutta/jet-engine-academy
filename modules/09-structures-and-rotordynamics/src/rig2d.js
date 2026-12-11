/* ================================================================
   RIG 2D: complete inline-SVG fallback (side section + front view)
   world units: metres, y up; svg y = -world y
   ================================================================ */
const FX = 5.6; // front view centre x
const POSE2 = {
  overview: ['both', -0.2, 0, 6.4, 3.4], discFront: ['front', FX, 0, 3.0, 3.0], discSection: ['side', -1, .45, 1.6, 1.3], blade: ['front', FX, .92, 1.2, 1.5],
  shaftSide: ['side', 0, 0, 5.4, 2.4], bearing: ['side', -1.9, 0, 1.3, 1.2], seal: ['side', .55, .22, .9, .7], oil: ['side', -.2, -.4, 6.0, 3.6],
  gear: ['front', FX, 0, 3.0, 3.0], turbine: ['side', 1.25, .45, 1.2, 1.3], ringCatch: ['front', FX, 0, 3.4, 3.2], bore: ['side', -1, .22, .7, .6]
};
const ANCH2 = {
  side: { bladeTip0: [-1, 1.2], bladeMid0: [-1, .92], bladeRoot0: [-1, .6], rim: [-1, .55], web: [-1, .4], bore: [-1, .19], disc: [-1, .3], ring: [-1, 1.36], brgF: [-1.9, .14], brgR: [2.0, .14], seal: [.55, .26], gear: [-2.75, .5], tank: [0, -1.1], oilMid: [-1, -.75], turb: [1.25, .5], turbBlade: [1.25, .64], turbTip: [1.25, .74], shaft: [.3, .09], shaftMid: [0, .09], heavy: [-1, .3], stand: [-1.9, -1.2] },
  front: { bladeTip0: [FX, 1.2], bladeMid0: [FX, .92], bladeRoot0: [FX, .62], rim: [FX + .41, .41], web: [FX - .3, .3], bore: [FX + .12, .12], disc: [FX - .35, -.35], ring: [FX + .94, .94], heavy: [FX, .3], gear: [FX + .6, .6], stand: [FX, -1.5] }
};
const STRESS_RAMP = [[0, [142, 136, 128]], [.35, [142, 136, 128]], [.6, [232, 162, 90]], [.85, [255, 79, 0]], [1, [255, 42, 26]]];
const HEAT_RAMP = [[0, [63, 156, 255]], [.3, [142, 136, 128]], [.65, [255, 120, 30]], [1, [255, 236, 210]]];
function ramp(R_, x) { x = clamp(x, 0, 1.2); let a = R_[0], b = R_[R_.length - 1]; for (let i = 0; i < R_.length - 1; i++) if (x >= R_[i][0] && x <= R_[i + 1][0]) { a = R_[i]; b = R_[i + 1]; break; } if (x > 1) return 'rgb(255,42,26)'; const t = (x - a[0]) / Math.max(1e-9, b[0] - a[0]); return `rgb(${a[1].map((v, i) => Math.round(lerp(v, b[1][i], t))).join(',')})`; }
const R2 = {
  vb: null, vbFrom: null, vbTo: null, t0: 0, built: false, poseKey: '',
  build() {
    const s = $('#r2d'); if (!s) return;
    const P = (d, c, x) => `<path d="${d}" fill="${c}" ${x || ''}/>`;
    let h = `<defs><linearGradient id="g2m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a49a8a"/><stop offset="1" stop-color="#6d675f"/></linearGradient><pattern id="kev" width=".05" height=".05" patternUnits="userSpaceOnUse"><rect width=".05" height=".05" fill="#c9b36a"/><path d="M0 .05 L.05 0" stroke="#8a7a40" stroke-width=".012"/></pattern></defs>`;
    // floor glow line + stand
    h += `<g id="s2stand">${[-1.9, 2.0].map(x => `<path d="M${x - .32} 1.45 L${x - .05} .18 M${x + .32} 1.45 L${x + .05} .18 M${x - .36} 1.45 H${x + .36}" stroke="#5c5f66" stroke-width=".04" fill="none" data-part="brgF"/>`).join('')}<line x1="-3.3" x2="2.8" y1="1.47" y2="1.47" stroke="#f4f1ea1f" stroke-width=".01"/></g>`;
    // oil
    h += `<g id="s2oil" data-part="oil"><rect x="-.28" y="1.0" width=".56" height=".26" rx=".05" fill="#2a2f38" stroke="#e0a030" stroke-width=".015"/><path id="s2oilF" d="M-.28 1.1 H-1.9 V.2 M-1.9 1.1 H-2.75 V.6 M.28 1.1 H2.0 V.2" fill="none" stroke="#e0a030" stroke-width=".024"/><path id="s2oilS" d="M-1.82 .26 V.95 H-.2 M2.08 .26 V.95 H.2 M-2.66 .62 V1.02 H-1.9" fill="none" stroke="#e9dcb0" stroke-width=".018" stroke-dasharray=".04 .06"/></g>`;
    // gearbox side
    h += `<g id="s2gear" data-part="gear"><rect x="-3.05" y="-.55" width=".55" height="1.1" rx=".08" fill="#3a3f48" stroke="#a49a8a" stroke-width=".015"/><path d="M-3.0 -.3 H-2.55 M-3.0 .3 H-2.55 M-3 0 H-2.55" stroke="#b8b2a6" stroke-width=".012"/></g>`;
    // shaft (polyline for whirl)
    h += `<polyline id="s2shaft" data-part="shaft" fill="none" stroke="#5c5f66" stroke-width=".18" stroke-linecap="round"/><polyline id="s2shaftHi" fill="none" stroke="#8e888055" stroke-width=".05"/><line id="s2hp" x1=".2" x2="1.9" y1="0" y2="0" stroke="#6d6f76" stroke-width=".32" opacity="0"/>`;
    // bearings side
    h += ['F', 'R'].map((k, i) => { const x = i ? 2.0 : -1.9; return `<g id="s2brg${k}" data-part="brg${k}"><rect x="${x - .1}" y="-.3" width=".2" height=".6" fill="none" stroke="#a49a8a" stroke-width=".02"/><rect id="s2film${k}" x="${x - .11}" y="-.33" width=".22" height=".66" fill="none" stroke="#e0a030" stroke-width=".018" opacity=".7"/>${[-.2, .2].map(y => `<circle cx="${x}" cy="${y}" r=".055" fill="#b8b2a6"/>`).join('')}</g>`; }).join('');
    // seal
    h += `<g id="s2seal" data-part="seal"><rect x=".35" y="-.24" width=".4" height=".48" fill="#5c5f66"/><rect x=".33" y="-.34" width=".44" height=".06" fill="#3a3f48"/><rect x=".33" y=".28" width=".44" height=".06" fill="#3a3f48"/><g id="s2fins"></g></g>`;
    // disc section (cotton reel) in bands
    h += `<g id="s2disc" data-part="disc"><g id="s2discBands"></g><g id="s2bladeSide" data-part="blades"></g></g>`;
    // turbine
    h += `<g id="s2turb" data-part="turb"><g id="s2turbBands"></g><rect id="s2tblade" x="1.2" y="-.72" width=".1" height=".17" fill="#a49a8a"/><rect id="s2tbladeB" x="1.2" y=".55" width=".1" height=".17" fill="#a49a8a"/><path id="s2tgap" d="M1.1 -.8 H1.4" stroke="#f4f1ea8c" stroke-width=".015"/></g>`;
    // ring side
    h += `<g id="s2ringS" data-part="ring"><rect x="-1.35" y="-1.36" width=".7" height=".06" fill="#8e8880"/><rect x="-1.35" y="1.3" width=".7" height=".06" fill="#8e8880"/></g>`;
    // crack
    h += `<g id="s2crack"></g>`;
    // whirl marks
    h += `<g id="s2heavyG"><circle id="s2heavy" r=".05" fill="#ff4f00"/></g>`;
    // ---------- front view ----------
    h += `<g id="f2" transform="translate(${FX} 0)"><g id="f2fleet"></g><circle id="f2ring" r="1.33" fill="none" stroke="#8e8880" stroke-width=".05" data-part="ring"/><path id="f2ringB" fill="none" stroke="#ff4f00" stroke-width=".05" opacity="0"/><g id="f2rot"></g><g id="f2gear" opacity="0"></g><path id="f2tan" fill="none" stroke="#f4f1ea" stroke-width=".012" stroke-dasharray=".03 .04" opacity="0"/><g id="f2off" opacity="0"><path d="M-.1 0 L.1 0 L.07 .67 L-.06 .67Z" fill="#ff4f00"/></g><g id="f2debris"></g></g>`;
    h += `<text id="s2lab1" font-size=".12" fill="#f4f1ea8c" font-family="Inter Tight,sans-serif" x="-3.2" y="-1.55">Side section</text><text id="s2lab2" font-size=".12" fill="#f4f1ea8c" font-family="Inter Tight,sans-serif" x="${FX - 1.5}" y="-1.55">Front view</text>`;
    s.innerHTML = h;
    // front rotor: 3 sectors (burst) of disc + 8 blades each
    let rot = '';
    for (let q = 0; q < 3; q++) {
      rot += `<g class="sec" data-q="${q}">`;
      const a0 = q * 120 - 90 - 7.5, a1 = a0 + 120;
      const arc = (r0, r1) => { const p = (r, a) => `${(r * Math.cos(a * Math.PI / 180)).toFixed(3)} ${(r * Math.sin(a * Math.PI / 180)).toFixed(3)}`; return `M${p(r0, a0)} L${p(r1, a0)} A${r1} ${r1} 0 0 1 ${p(r1, a1)} L${p(r0, a1)} A${r0} ${r0} 0 0 0 ${p(r0, a0)}Z`; };
      for (let b = 0; b < 12; b++) { const r0 = .06 + b * (.52 / 12), r1 = r0 + .52 / 12 + .002; rot += `<path class="db" data-b="${b}" d="${arc(r0, r1)}" fill="#8e8880" data-part="disc"/>`; }
      for (let i = q * 8; i < q * 8 + 8; i++) rot += `<g class="bl" data-i="${i}" data-part="blades">${Array.from({ length: 8 }, (_, k) => `<path class="bs" data-k="${k}" fill="#8e8880"/>`).join('')}</g>`;
      rot += '</g>';
    }
    rot += `<circle id="f2bore" r=".06" fill="#0c0f14"/><circle id="f2heavy" cx="0" cy="-.3" r=".045" fill="#ff4f00" opacity="0"/>`;
    $('#f2rot').innerHTML = rot;
    // disc side bands
    let db = ''; for (let b = 0; b < 12; b++) db += `<path class="sb" data-b="${b}" fill="#8e8880"/>`;
    $('#s2discBands').innerHTML = db; $('#s2turbBands').innerHTML = Array.from({ length: 2 }, (_, i) => `<path class="tb" fill="#a49a8a" d="M1.13 ${i ? '.06' : '-.55'} h.24 v.49 h-.24Z"/>`).join('');
    $('#s2bladeSide').innerHTML = Array.from({ length: 8 }, (_, k) => `<path class="ss" data-k="${k}" fill="#8e8880"/>`).join('') + Array.from({ length: 8 }, (_, k) => `<path class="ssb" data-k="${k}" fill="#7a746c"/>`).join('');
    this.built = true; this.bind();
  },
  bind() {
    const s = $('#r2d');
    s.addEventListener('click', e => { const p = e.target.closest('[data-part]'); if (!p) return; pickPart(p.getAttribute('data-part'), e.shiftKey); });
    s.addEventListener('pointermove', e => { const p = e.target.closest('[data-part]'); hoverPart(p ? p.getAttribute('data-part') : null, e.clientX, e.clientY); });
    s.addEventListener('pointerleave', () => hoverPart(null));
  },
  discProfile(b) { // cotton reel profile half (upper), radial band b of 12 -> polygon in svg coords (y = -r)
    const real = R.disc === 'real', ring = R.disc === 'ring';
    const a = ring ? .5 : real ? .18 : Math.max(.001, R.bore * 2.2), B = ring ? .58 : real ? .58 : R.discB * 2.3;
    const w = r => ring ? .12 : real ? (r < .30 ? .34 : r < .50 ? .09 : .26) : .12;
    const r0 = a + (B - a) * b / 12, r1 = a + (B - a) * (b + 1) / 12, wm = w((r0 + r1) / 2);
    return [r0, r1, wm];
  },
  apply() {
    if (!this.built) this.build();
    const P = POSE2[R.pose] || POSE2.overview; const key = R.pose + LAY.cls + LAY.W + 'x' + LAY.H + (S.sheet || '') + S.step + S.view;
    if (key !== this.poseKey) { this.poseKey = key; this.vbTo = this.fit(P); this.vbFrom = this.vb || this.vbTo; this.t0 = now(); if (S.rm || !this.vb) this.vbFrom = this.vbTo; ['#s2lab1', '#s2lab2'].forEach(id => { const e = $(id); if (e) { e.setAttribute('font-size', (14 / this.vbTo.sc).toFixed(4)); e.setAttribute('opacity', P[0] === 'both' ? 1 : 0); } }); }
    const show = (id, on, op) => { const e = $(id); if (e) e.setAttribute('opacity', on ? (op == null ? 1 : op) : 0); };
    const front = P[0] !== 'side', side = P[0] !== 'front';
    show('#f2', true); show('#s2gear', true, R.gear && R.gear.show ? 1 : .35);
    show('#s2oil', R.oil > 0 || S.view === 'home', R.oil || .3); show('#s2ringS', true, R.ringOp); show('#f2ring', true, Math.max(R.ringOp, .4));
    $('#f2ring').setAttribute('stroke-width', (.05 * R.ringT).toFixed(3)); $('#f2ring').setAttribute('stroke', R.kev ? 'url(#kev)' : '#8e8880');
    show('#s2hp', R.hp, .9); show('#f2gear', R.gear && !R.gear.small && R.pose === 'gear'); show('#f2rot', true, R.gear && !R.gear.small && R.pose === 'gear' ? .18 : 1);
    if (R.gear && !R.gear.small && R.pose === 'gear') this.gearFront();
    // fleet
    $('#f2fleet').innerHTML = R.fleet && !FLEET.lives ? Array.from({ length: R.fleet }, (_, i) => `<circle cx="${(.07 * (i + 1)).toFixed(2)}" cy="${(-.05 * (i + 1)).toFixed(2)}" r="1.25" fill="none" stroke="#f4f1ea" stroke-opacity="${(.22 - i * .015).toFixed(3)}" stroke-width=".01"/>`).join('') : '';
    // seal fins
    const n = R.seal ? R.seal.fins : 5; let f = ''; for (let i = 0; i < n; i++) { const x = .37 + (i + .5) * .36 / n; f += `<rect x="${(x - .008).toFixed(3)}" y="-.28" width=".016" height=".04" fill="#b8b2a6"/><rect x="${(x - .008).toFixed(3)}" y=".24" width=".016" height=".04" fill="#b8b2a6"/>`; } $('#s2fins').innerHTML = f;
    this.paintLens();
    // close-up focus (s11, s1 In the engine): ghost everything but the disc section
    const gh = this.ghostOn = S.view === 'lesson' && (R.pose === 'discSection' || R.pose === 'bore') && (S.concept === 's11' || (S.concept === 's1' && S.step === 2)) && !R.burst;
    ['#s2bladeSide', '#s2ringS', '#s2shaft', '#s2shaftHi', '#s2brgF', '#s2brgR', '#s2seal', '#s2turb', '#s2gear', '#s2oil', '#s2stand'].forEach(id => { const e = $(id); if (!e) return; e.style.opacity = gh ? '.12' : ''; });
  },
  /* fleet grid (RIG.fleet) in the front view: 10 x 10 discs, tinted by life */
  fleetFrame() {
    const on = !!FLEET.lives && FLEET.owner === fleetOwner(), f2 = $('#f2'); if (!f2) return;
    let g = $('#f2grid'); if (!g) { g = D_.createElementNS('http://www.w3.org/2000/svg', 'g'); g.id = 'f2grid'; f2.insertBefore(g, $('#f2ring')); }
    if (!on) { if (this.flVer != null) { this.flVer = null; g.innerHTML = ''; $('#f2rot').style.opacity = ''; $('#f2ring').style.opacity = ''; } return; }
    $('#f2rot').style.opacity = '0'; $('#f2ring').style.opacity = '0';
    const sp = .27, tf = (i, k, ap) => { const x = (i % 10 - 4.5) * sp, y = (Math.floor(i / 10) - 4.5) * sp + .06 * k, sc = Math.max(.001, ap * (1 - .38 * k)); return `translate(${x.toFixed(3)}px,${y.toFixed(3)}px) rotate(${(k * 32).toFixed(1)}deg) scale(${sc.toFixed(3)})`; };
    if (this.flVer !== FLEET.ver) {
      this.flVer = FLEET.ver; this.flCut = null;
      g.innerHTML = FLEET.lives.map((v, i) => `<g class="fd" data-i="${i}" style="transform:${tf(i, 0, S.rm ? 1 : 0)};transition:transform .5s cubic-bezier(.2,.8,.2,1),opacity .5s;transition-delay:${S.rm ? 0 : i * 8}ms"><path d="M-.116 0a.116 .116 0 1 0 .232 0a.116 .116 0 1 0 -.232 0ZM-.036 0a.036 .036 0 1 1 .072 0a.036 .036 0 1 1 -.072 0Z" fill-rule="evenodd" fill="${ramp(FLEET_RAMP, fleetK(v))}"/><path d="M-.09 0a.09 .09 0 1 0 .18 0a.09 .09 0 1 0 -.18 0" fill="none" stroke="#0c0f14" stroke-opacity=".35" stroke-width=".008"/></g>`).join('');
      void g.getBoundingClientRect(); clearTimeout(this.flTo); this.flTo = setTimeout(() => $$('#f2grid .fd').forEach(e => { e.style.transitionDelay = '0ms'; }), 1400);
    }
    if (this.flCut !== FLEET.cut) { this.flCut = FLEET.cut; $$('#f2grid .fd').forEach(e => { const i = +e.dataset.i, k = FLEET.lives[i] < FLEET.cut ? 1 : 0; e.style.transform = tf(i, k, 1); e.style.opacity = k ? .2 : 1; }); }
  },
  fit(P) {
    const s = insetSafe(LAY.safe); let [v, cx, cy, w, h] = P;
    if (v === 'both') { if (s.w / s.h > 1.5) { cx = 1.4; w = 9.6; h = 3.6; } else { cx = -.2; } }
    if (LAY.cls === 'phone' && R.pose === 'shaftSide') { w = 5.0; h = 3.2; }
    const sc = Math.min(s.w / w, s.h / h); // px per unit
    const W = LAY.W, H = LAY.H;
    return { x: cx - (s.x + s.w / 2) / sc, y: -cy - (s.y + s.h / 2) / sc, w: W / sc, h: H / sc, sc, box: [cx, cy, w, h] };
  },
  paintLens() {
    const st = R.stress, lens = R.lens;
    const colS = x => lens === 'stress' && st ? ramp(STRESS_RAMP, st(x)) : lens === 'heat' ? ramp(HEAT_RAMP, R.oilHot * .8) : '#8e8880';
    $$('#f2rot .db').forEach(p => { const b = +p.dataset.b; p.setAttribute('fill', R.disc === 'ring' && b < 10 ? '#0c0f1400' : colS((b + .5) / 12)); });
    $$('#s2discBands .sb').forEach(p => { const b = +p.dataset.b, [r0, r1, w] = this.discProfile(b); p.setAttribute('d', `M${-1 - w / 2} ${-r1}h${w}v${r1 - r0}h${-w}Z M${-1 - w / 2} ${r0}h${w}v${r1 - r0}h${-w}Z`); p.setAttribute('fill', colS((b + .5) / 12)); });
    const bs = R.bladeStress;
    $$('#s2bladeSide .ss').forEach(p => { const k = +p.dataset.k, r0 = .58 + k * .67 / 8, r1 = r0 + .67 / 8 + .002, w = .3 - .08 * k / 8; p.setAttribute('d', `M${-1 - w / 2} ${-r1}h${w}v${r1 - r0}h${-w}Z`); p.setAttribute('fill', bs && lens === 'stress' ? ramp(STRESS_RAMP, bs((k + .5) / 8)) : R.sel === 0 ? '#ff4f00' : '#8e8880'); });
    $$('#s2bladeSide .ssb').forEach(p => { const k = +p.dataset.k, r0 = .58 + k * .67 / 8, r1 = r0 + .67 / 8 + .002, w = .3 - .08 * k / 8; p.setAttribute('d', `M${-1 - w / 2} ${r0}h${w}v${r1 - r0}h${-w}Z`); p.setAttribute('opacity', R.iso ? .2 : 1); });
    const th = R.turbHeat; $$('#s2turbBands .tb').forEach(p => p.setAttribute('fill', R.lens === 'heat' ? ramp(HEAT_RAMP, .3 + th * .7) : '#a49a8a'));
    ['#s2tblade', '#s2tbladeB'].forEach(id => $(id).setAttribute('fill', R.lens === 'heat' ? ramp(HEAT_RAMP, .3 + th * .7) : '#a49a8a'));
  },
  frame(t, dt) {
    if (!this.built) return;
    // viewBox tween
    if (this.vbTo) { const k = S.rm ? 1 : easeIO(clamp((t - this.t0) / 1100, 0, 1)); const a = this.vbFrom, b = this.vbTo; this.vb = { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), w: lerp(a.w, b.w, k), h: lerp(a.h, b.h, k) }; $('#r2d').setAttribute('viewBox', `${this.vb.x.toFixed(4)} ${this.vb.y.toFixed(4)} ${this.vb.w.toFixed(4)} ${this.vb.h.toFixed(4)}`); $('#r2d').setAttribute('preserveAspectRatio', 'none'); }
    const ang = SPIN.a * (R.gear && !R.gear.small ? R.gear.dir / R.gear.ratio : 1);
    // whirl
    const W = R.whirl; let pts = [], heavyY = 0;
    const psi = ang - (W ? W.lag * Math.PI / 180 : 0), shapeA = x => { const xi = (x + 1.9) / 3.9; if (!W) return 0; return W.shape === 'bounce' ? 1 : W.shape === 'rock' ? 2 * xi - 1 : Math.sin(Math.PI * clamp(xi, 0, 1)); };
    const dispY = x => W ? W.A * shapeA(x) * Math.cos(W && R.strobe ? -W.lag * Math.PI / 180 : psi) : 0;
    for (let i = 0; i <= 48; i++) { const x = -2.3 + 4.6 * i / 48; pts.push(`${x.toFixed(3)},${(-dispY(x)).toFixed(4)}`); }
    $('#s2shaft').setAttribute('points', pts.join(' ')); $('#s2shaftHi').setAttribute('points', pts.join(' '));
    const dY = dispY(-1), th = R.heatShaft ? .035 : 0, ax = R.thrust ? .03 * Math.sin(t / 120) : 0;
    $('#s2disc').setAttribute('transform', `translate(${(th * .3 + ax).toFixed(4)} ${(-dY).toFixed(4)})`);
    $('#s2turb').setAttribute('transform', `translate(${(th).toFixed(4)} ${(-dispY(1.25)).toFixed(4)})`);
    $('#s2seal').setAttribute('transform', `translate(${(th * .6).toFixed(4)} ${(-dispY(.55)).toFixed(4)})`);
    $('#s2brgR').setAttribute('transform', `translate(${th.toFixed(4)} 0)`);
    const hv = W && W.heavy; $('#s2heavyG').setAttribute('opacity', hv ? 1 : 0);
    if (hv) { const ha = R.strobe ? 0 : ang; $('#s2heavy').setAttribute('cx', -1 + .02); $('#s2heavy').setAttribute('cy', (-(dY + .3 * Math.cos(ha))).toFixed(4)); }
    $('#s2shaft').setAttribute('stroke', R.heatShaft ? '#ff784a' : '#5c5f66');
    // stand shake
    const sh = R.shake * (S.rm ? 0 : 1); $('#s2stand').setAttribute('transform', `translate(${(sh * .02 * Math.sin(t / 23)).toFixed(4)} 0)`);
    // film pulse
    ['F', 'R'].forEach(k => $('#s2film' + k).setAttribute('opacity', R.damper || R.film ? (.4 + .4 * (R.film || .5) * (S.rm ? 1 : .5 + .5 * Math.sin(t / 150))).toFixed(2) : .15));
    // oil dashes
    if (R.oil && !S.rm) { const o = (-(t / 1000) * .3 * R.oilFlow) % 1; $('#s2oilS').setAttribute('stroke-dashoffset', o.toFixed(3)); }
    $('#s2oilF').setAttribute('stroke', R.lens === 'heat' && R.oil ? ramp(HEAT_RAMP, .15 + R.oilHot * .4) : '#e0a030'); $('#s2oilS').setAttribute('stroke', R.lens === 'heat' && R.oil ? ramp(HEAT_RAMP, .3 + R.oilHot * .7) : '#e9dcb0');
    // turbine creep
    const cr = clamp(R.creep, 0, 1); $('#s2tblade').setAttribute('height', (.17 * (1 + cr * .6)).toFixed(3)); $('#s2tblade').setAttribute('y', (-.72 - .17 * cr * .6).toFixed(3)); $('#s2tgap').setAttribute('opacity', R.tip ? 1 : 0); $('#s2tgap').setAttribute('stroke', cr >= 1 ? '#ff4f00' : '#f4f1ea8c');
    // crack at bore (side section, upper half)
    if (R.crack) { const ar = mm => .016 + .11 * Math.pow(clamp(mm, 0, 30) / 30, .4), el = a => { const w = Math.min(.165, a * 1.3); return `M${(-1 - w).toFixed(4)} -.18 A${w.toFixed(4)} ${a.toFixed(4)} 0 0 1 ${(-1 + w).toFixed(4)} -.18`; }, a = ar(R.crack); let c = `<path d="${el(a)} Z" fill="#0c0f14" fill-opacity=".55"/>`; (R.beach || []).forEach(b => { if (b > 0 && b < R.crack - 1e-6) c += `<path d="${el(ar(b))}" fill="none" stroke="#ffd7a8" stroke-opacity=".85" stroke-width="1" vector-effect="non-scaling-stroke"/>`; }); c += `<path d="${el(a)}" fill="none" stroke="#0c0f14" stroke-opacity=".7" stroke-width="4" vector-effect="non-scaling-stroke"/><path d="${el(a)}" fill="none" stroke="#ff4f00" stroke-width="2" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`; if (c !== this.crackH) { this.crackH = c; $('#s2crack').innerHTML = c; } } else if (this.crackH) { this.crackH = ''; $('#s2crack').innerHTML = ''; }
    this.front(t, ang); this.fleetFrame();
  },
  front(t, ang) {
    const deg = ang * 180 / Math.PI, rot = $('#f2rot');
    let burst = 0; if (R.burst) burst = R.rm || S.rm ? 1 : clamp((t - R.burst) / 2500, 0, 1);
    rot.setAttribute('transform', `rotate(${(R.strobe || R.hold ? 0 : deg).toFixed(2)})`);
    $$('#f2rot .sec').forEach(g => { const q = +g.dataset.q, a = (q * 120 - 90 + 60 - 7.5) * Math.PI / 180, tg = a + Math.PI / 2; const d = burst ? (S.rm ? .3 : burst * 2.2) : 0; g.setAttribute('transform', `translate(${(Math.cos(a) * d * .3 + Math.cos(tg) * d).toFixed(3)} ${(Math.sin(a) * d * .3 + Math.sin(tg) * d).toFixed(3)})`); g.setAttribute('opacity', burst > .85 && !S.rm ? (1 - (burst - .85) / .15).toFixed(2) : 1); });
    const V = R.vib, bs = R.bladeStress, lens = R.lens;
    const off = R.off; let offK = -1; if (off) offK = off.frame != null ? [0.15, .55, 1][off.frame] : clamp((t - off.t0) / 2500, 0, 1);
    $$('#f2rot .bl').forEach(g => {
      const i = +g.dataset.i, a0 = -90 + i * 15; let amp = 0;
      if (V) { const sh = V.mode === '2F' ? -.6 : 1; const per = V.per ? V.per[i] : (i === R.sel || R.sel < 0 ? 1 : (V.others != null ? V.others : 1)); const ph = V.ph ? V.ph[i] : V.travel ? -i * V.travel * 2 * Math.PI / 24 : 0; amp = (V.amp != null ? V.amp : 1) * per * .1 * sh * (S.rm ? 1 : Math.sin(t / 1000 * 2 * Math.PI * 2.2 + ph)); }
      const gone = off && i === 0 && offK >= 0; g.setAttribute('opacity', gone ? 0 : R.iso && i !== 0 ? .15 : 1);
      $$('.bs', g).forEach(p => { const k = +p.dataset.k, s0 = k / 8, s1 = (k + 1) / 8; const r0 = .58 + s0 * .67, r1 = .58 + s1 * .67, w0 = .15 - .04 * s0, w1 = .15 - .04 * s1; const d0 = amp * s0 * s0 * (3 - s0) / 2, d1 = amp * s1 * s1 * (3 - s1) / 2; const c = Math.cos(a0 * Math.PI / 180), s = Math.sin(a0 * Math.PI / 180), pt = (r, x) => `${(c * r - s * x).toFixed(4)} ${(s * r + c * x).toFixed(4)}`; p.setAttribute('d', `M${pt(r0, -w0 / 2 + d0)} L${pt(r1, -w1 / 2 + d1)} L${pt(r1, w1 / 2 + d1)} L${pt(r0, w0 / 2 + d0)}Z`); const sel = i === R.sel; p.setAttribute('fill', lens === 'stress' && bs && (sel || R.sel < 0) ? ramp(STRESS_RAMP, bs((k + .5) / 8)) : lens === 'vib' && Math.abs(amp) > .02 && k < 2 ? ramp(STRESS_RAMP, .4 + Math.abs(amp) * 4) : sel ? '#ff4f00' : '#8e8880'); });
    });
    $('#f2heavy').setAttribute('opacity', R.whirl && R.whirl.heavy ? 1 : 0);
    // blade-off set piece
    const fo = $('#f2off'), tan = $('#f2tan'), rb = $('#f2ringB');
    if (off && offK >= 0) {
      const a = (-90 + (R.strobe ? 0 : deg)) * Math.PI / 180; this.offA = this.offA == null ? a : this.offA; const A = this.offA;
      const reach = Math.sqrt(1.3 * 1.3 - 1), dist = offK * (off.contained ? reach : 2.2), px = Math.cos(A) * 1 - Math.sin(A) * dist, py = Math.sin(A) * 1 + Math.cos(A) * dist;
      fo.setAttribute('opacity', 1); fo.setAttribute('transform', `translate(${px.toFixed(3)} ${py.toFixed(3)}) rotate(${(A * 180 / Math.PI + 90 + offK * 50).toFixed(1)}) translate(0 -.33)`);
      tan.setAttribute('d', `M${(Math.cos(A)).toFixed(3)} ${(Math.sin(A)).toFixed(3)} l${(-Math.sin(A) * 2.4).toFixed(3)} ${(Math.cos(A) * 2.4).toFixed(3)}`); tan.setAttribute('opacity', .8);
      const hit = offK > .6; const ha = Math.atan2(py, px); rb.setAttribute('opacity', hit ? 1 : 0);
      if (hit) { const bul = off.contained ? .06 : 0; rb.setAttribute('d', `M${(1.33 * Math.cos(ha - .35)).toFixed(3)} ${(1.33 * Math.sin(ha - .35)).toFixed(3)} Q${((1.33 + bul * 3) * Math.cos(ha)).toFixed(3)} ${((1.33 + bul * 3) * Math.sin(ha)).toFixed(3)} ${(1.33 * Math.cos(ha + .35)).toFixed(3)} ${(1.33 * Math.sin(ha + .35)).toFixed(3)}`); rb.setAttribute('stroke', off.contained ? '#ffb14a' : '#ff4f00'); }
    } else { fo.setAttribute('opacity', 0); tan.setAttribute('opacity', 0); rb.setAttribute('opacity', 0); this.offA = null; }
    if (R.gear && !R.gear.small && R.pose === 'gear') { const el = $('#f2gear svg'); if (el) gearAnim(el); }
  },
  gearFront() { const g = R.gear; const k = [g.Zs, g.Zp, g.N, g.mode].join(); if (this.gk === k) return; this.gk = k; const G = PHYS.gear({ Zs: g.Zs || 32, Zp: g.Zp || 33, N: g.N || 5, mode: g.mode, rpm: 1 }); $('#f2gear').innerHTML = `<foreignObject x="-1.3" y="-1.25" width="2.6" height="2.5"><div xmlns="http://www.w3.org/1999/xhtml" style="width:100%;height:100%"></div></foreignObject>` ; $('#f2gear').innerHTML = gearSVG(G).replace('<svg ', '<svg x="-1.3" y="-1.21" width="2.6" height="2.42" '); },
  screenOf(name) {
    if (!this.vb) return null; const P = POSE2[R.pose] || POSE2.overview; const v = P[0] === 'side' ? 'side' : P[0] === 'front' ? 'front' : 'side';
    let a = (ANCH2[v] || {})[name] || ANCH2.side[name]; if (!a && /^bladeTip(\d+)$/.test(name)) { const i = +name.slice(8), an = (-90 + i * 15) * Math.PI / 180; a = v === 'front' ? [FX + 1.2 * Math.cos(an), -1.2 * Math.sin(an)] : ANCH2.side.bladeTip0; }
    if (!a) return null; const vb = this.vb; return { x: (a[0] - vb.x) / vb.w * LAY.W, y: (-a[1] - vb.y) / vb.h * LAY.H };
  }
};
const PICK = { blades: 's1', disc: 's1', ring: 's10', shaft: 's6', brgF: 's7', brgR: 's7', seal: 's7', oil: 's8', tank: 's8', gear: 's9', turb: 's4' };
function pickPart(part, alt) { if (S.view !== 'home' && !(S.view === 'lesson' && S.step === 2)) return; const id = PICK[part]; if (!id) return; if (alt && (part === 'blades' || part === 'disc')) return openConcept('s5'); if (part === 'seal') { K.s7.st.tab = 'seal'; } openConcept(id); }
function hoverPart(part, x, y) { const t = $('#tipx'); if (!t) return; if (!part || !PICK[part] || !(S.view === 'home' || S.step === 2)) { t.classList.remove('on'); return; } const c = C[PICK[part]]; t.innerHTML = `<b>${esc(c.full)}</b> · ${esc(c.every.toLowerCase())}`; t.style.left = clamp(x + 14, 8, LAY.W - 300) + 'px'; t.style.top = clamp(y + 14, 8, LAY.H - 60) + 'px'; t.classList.add('on'); }
