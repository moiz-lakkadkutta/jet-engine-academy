
/* ================================================================
   08 The flat view: one SVG per set from the same profiles and physics, used when WebGL is unavailable
   ================================================================ */
const FB = {
  name: '2d', svg: null, M: null,
  init(why) {
    this.why = why; this.svg = $('#fb'); app().classList.add('mode2d');
    this.resize();
  },
  show() { this.render(); },
  update() { this.render(); },
  fly() { this.render(); },
  resize() { this.render(); },
  map() {
    const st = $('#stage'), W = st.clientWidth || LAY.W, Hh = st.clientHeight || LAY.H, sf = LAY.safe || { x: 0, y: 0, w: W, h: Hh };
    const pose = poseFor(STAGE.key, STAGE.P), s = Math.min(sf.w / pose.w, sf.h / pose.h), cx = sf.x + sf.w / 2, cy = sf.y + sf.h / 2;
    return { W, H: Hh, s, X: x => cx + (x - pose.t[0]) * s, Y: y => cy - (y - pose.t[1]) * s };
  },
  project(p) { const m = this.M || this.map(); return [m.X(p[0]), m.Y(p[1] + (STAGE.cs === 'D' ? 0 : 0)), true]; },
  render() {
    if (!this.svg) return;
    const m = this.M = this.map(); this.svg.setAttribute('viewBox', `0 0 ${m.W} ${m.H}`);
    const P = STAGE.P, set = STAGE.cs;
    let s = `<defs><marker id="ah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker>
      <marker id="ahO" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#ff6a1a"/></marker>
      <marker id="ahB" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#3f9cff"/></marker>
      <marker id="ahW" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#cfd8e6"/></marker>
      <linearGradient id="gCore" x1="0" x2="1"><stop offset="0" stop-color="#ffb070" stop-opacity=".85"/><stop offset="1" stop-color="#8a5a40" stop-opacity="0"/></linearGradient>
      <linearGradient id="gBy" x1="0" x2="1"><stop offset="0" stop-color="#9cc4ff" stop-opacity=".45"/><stop offset="1" stop-color="#3a5a88" stop-opacity="0"/></linearGradient>
      <linearGradient id="gCold" x1="0" x2="1"><stop offset="0" stop-color="#cfe2ff" stop-opacity=".7"/><stop offset="1" stop-color="#4a6a9a" stop-opacity="0"/></linearGradient></defs>`;
    s += safe('fb.' + set, () => this['set' + set](m, P)) || '';
    this.svg.innerHTML = s;
    HANDLES.place(p => this.project(p), false);
    LBLS.place(p => this.project(p), false);
  },
  pl(pts, m, close) { return pts.map((p, i) => (i ? 'L' : 'M') + m.X(p[0]).toFixed(1) + ' ' + m.Y(p[1]).toFixed(1)).join('') + (close ? 'Z' : ''); },
  mirror(loop) { return loop.map(p => [p[0], -p[1]]); },
  line(a, b, m, attr) { return `<line x1="${m.X(a[0]).toFixed(1)}" y1="${m.Y(a[1]).toFixed(1)}" x2="${m.X(b[0]).toFixed(1)}" y2="${m.Y(b[1]).toFixed(1)}" ${attr}/>`; },
  flow(pts, m, col, w, op) { return `<path class="fl" pathLength="24" stroke-dasharray=".35 .65" d="${this.pl(pts, m)}" stroke="${col}" stroke-width="${w || 2}" opacity="${op == null ? .9 : op}"/>`; },
  /* ---------- Set A ---------- */
  setA(m, P) {
    const k = RIG.k(), o = RIG.engOff(), md = P.mode, T = (loop, dx) => loop.map(p => [p[0] + o[0] + (dx || 0), p[1] * k + o[1]]), Tm = (loop, dx) => loop.map(p => [p[0] + o[0] + (dx || 0), -p[1] * k + o[1]]);
    const Tc = (loop, dx) => loop.map(p => [p[0] + o[0] + (dx || 0), p[1] + o[1]]), Tcm = (loop, dx) => loop.map(p => [p[0] + o[0] + (dx || 0), -p[1] + o[1]]);
    let s = '';
    const sk = RIG.sleeveK(P.deploy || 0);
    const over = md === 'i7' && P.pos === 'over';
    if (md === 'i8' || md === 'i6' || md === 'hook' || (md === 'i1' && P.ground)) s += `<line x1="0" x2="${m.W}" y1="${m.Y(-1.75)}" y2="${m.Y(-1.75)}" stroke="#3a4250" stroke-width="2"/>`;
    /* plumes */
    if (P.jet) {
      const U = clamp(P.U || 300, 100, 750), sh = 1 / (1 + .55 * Math.max(0, P.fat || 0)), Lc = (2.5 + 6 * U / 700) * sh, Lb = (2.2 + 4 * U / 700) * sh;
      if (md !== 'i6') s += `<path d="${this.pl([[1.55 + o[0], .99 * k + o[1]], [1.55 + Lb + o[0], .99 * k + Lb * .1 + o[1]], [1.55 + Lb + o[0], -.99 * k - Lb * .1 + o[1]], [1.55 + o[0], -.99 * k + o[1]]], m, 1)}" fill="url(#gBy)"/>`;
      s += `<path d="${this.pl([[2.35 + o[0], .34 + o[1]], [2.35 + Lc + o[0], .34 + Lc * .11 + o[1]], [2.35 + Lc + o[0], -.34 - Lc * .11 + o[1]], [2.35 + o[0], -.34 + o[1]]], m, 1)}" fill="url(#gCore)" opacity="${.45 + .5 * U / 700}"/>`;
    }
    /* sound rings: arcs at three radii */
    if (P.rings && P.ringLevel > 0) {
      const rm = P.ringMode || 'jet', src = rm === 'omni' ? [.5, 0] : rm === 'fan' ? [-1.55, 0] : [4.5, 0], band = rm === 'omni' ? [5, 175] : rm === 'fan' ? [118, 172] : [20, 55];
      [1.8, 3.4, 5.0].forEach((R, i) => { [1, -1].forEach(sg => { const a0 = band[0] * DEG, a1 = band[1] * DEG, pts = []; for (let j = 0; j <= 20; j++) { const a = a0 + (a1 - a0) * j / 20; pts.push([src[0] + o[0] + R * Math.cos(a), o[1] + sg * R * Math.sin(a)]); } s += `<path d="${this.pl(pts, m)}" fill="none" stroke="#b9a7ff" stroke-width="${3 - i * .6}" opacity="${clamp(P.ringLevel, .1, 1) * (1 - i * .25)}"/>`; }); });
    }
    /* wing & pylon */
    if (md !== 'i3' && md !== 'i10') s += `<path d="${this.pl(PROF.wing, m, 1)}" fill="#a9a39a" stroke="#6f6a62"/>`;
    const py = PROF.pylon.map(p => [p[0] + o[0], (over ? -p[1] : p[1]) + o[1]]); s += `<path d="${this.pl(py, m, 1)}" fill="#b9b2a6" stroke="#6f6a62"/>`;
    /* nacelle section: cut walls in warm grey */
    const wall = (loop, dx, scaleK) => { const f = scaleK ? T : Tc, fm = scaleK ? Tm : Tcm; return `<path d="${this.pl(f(loop, dx), m, 1)}" fill="#8a8378" stroke="#b9b2a6" stroke-width="1.5"/><path d="${this.pl(fm(loop, dx), m, 1)}" fill="#8a8378" stroke="#b9b2a6" stroke-width="1.5"/>`; };
    /* inside of the duct (far wall) */
    s += `<path d="${this.pl(T([[-1.55, 1.08], [-.35, 1.0], [1.55, .98], [1.55, -.98], [-.35, -1.0], [-1.55, -1.08]]), m, 1)}" fill="#20252d"/>`;
    s += wall(PROF.core, 0, false) + wall(PROF.plug, 0, false) + wall(PROF.spinner, 0, true);
    /* fan & OGV */
    s += `<path d="${this.pl(T([[-.35, .3], [-.05, .3], [-.05, .985], [-.35, .985]]), m, 1)}" fill="#8f8a84" opacity=".75"/><path d="${this.pl(Tm([[-.35, .3], [-.05, .3], [-.05, .985], [-.35, .985]]), m, 1)}" fill="#8f8a84" opacity=".75"/>`;
    s += `<path d="${this.pl(T([[.3, .52], [.5, .52], [.5, 1.0], [.3, 1.0]]), m, 1)}" fill="#7d8189" opacity=".6"/><path d="${this.pl(Tm([[.3, .52], [.5, .52], [.5, 1.0], [.3, 1.0]]), m, 1)}" fill="#7d8189" opacity=".6"/>`;
    s += wall(PROF.front, 0, true) + wall(PROF.sleeve, .55 * sk, true);
    /* reverser */
    if ((P.deploy || 0) > .01) {
      [1, -1].forEach(sg => { s += `<path d="${this.pl([[.55 + o[0], sg * 1.0 * k + o[1]], [1.05 + o[0], sg * 1.0 * k + o[1]], [1.05 + o[0], sg * 1.26 * k + o[1]], [.55 + o[0], sg * 1.26 * k + o[1]]], m, 1)}" fill="none" stroke="#7d8189" stroke-dasharray="4 3"/>`;
        const a = RIG.doorA(P.deploy) * DEG, hx = .8 + .55 * sk + o[0], hy = sg * .975 * k + o[1]; s += this.line([hx, hy], [hx - .5 * Math.cos(a), hy - sg * .5 * Math.sin(a)], m, 'stroke="#4a4f58" stroke-width="5" stroke-linecap="round"');
        if (P.deploy > .3 && P.revP > .02) for (let j = 0; j < 3; j++) { const x0 = .65 + j * .15 + o[0], y0 = sg * 1.3 * k + o[1]; s += `<path d="${this.pl([[x0, y0], [x0 - .9, y0 + sg * .9]], m)}" stroke="#cfd8e6" stroke-width="2.5" marker-end="url(#ahW)" opacity="${.4 + .5 * P.revP}"/>`; } });
    }
    /* liner (i10) */
    if (P.liner && md === 'i10') { const ex = P.linerExplode || 0; [[-.14 * ex, '#c9c2b6'], [.03, '#d8b48a'], [.06 + .14 * ex, '#6b5a4d']].forEach(q => { s += `<path d="${this.pl(T([[LINER.x0, LINER.r + q[0]], [LINER.x1, LINER.r + q[0]], [LINER.x1, LINER.r + q[0] + .025], [LINER.x0, LINER.r + q[0] + .025]]), m, 1)}" fill="${q[1]}"/>`; }); }
    /* spinning mode stripes */
    if (P.modeOn) { const on = !!P.mCut; for (let j = 0; j < 9; j++) { const x = -.4 - j * .12; const a = on ? .8 : Math.exp(-(-.37 - x) / .1); if (a < .04) continue; s += this.line(T([[x, .93]])[0], Tm([[x - (on ? .25 : .06), .93]])[0], m, `stroke="#b9a7ff" stroke-width="3" opacity="${a.toFixed(2)}"`); } }
    /* chevrons */
    if ((P.chevron || 0) > .01) [[1.55, 1.0, .22, true], [2.35, .345, .12, false]].forEach(c => { [1, -1].forEach(sg => { const f = c[3] ? (sg > 0 ? T : Tm) : (sg > 0 ? Tc : Tcm); s += `<path d="${this.pl(f([[c[0], c[1]], [c[0] + c[2] * P.chevron, c[1] * .97], [c[0], c[1] * .94]]), m)}" fill="#b9b2a6"/>`; }); });
    /* inlet flow */
    if (P.stream && (md === 'i1' || md === 'i7')) s += this.streamA(m, P, k, o);
    if (md === 'i1' && P.sep) s += `<ellipse cx="${m.X(-1.15 + o[0])}" cy="${m.Y(-.88 * k + o[1])}" rx="${.28 * m.s}" ry="${.07 * m.s}" fill="#1f3a72" opacity=".85"/>`;
    if (md === 'i1' && P.ground && P.vortex) { const pts = []; for (let j = 0; j <= 60; j++) { const u = j / 60, a = u * 18; pts.push([lerp(-2.5, -1.6, u) + .08 * Math.cos(a), lerp(-1.72, -.3, u) + .05 * Math.sin(a)]); } s += `<path d="${this.pl(pts, m)}" fill="none" stroke="#3f9cff" stroke-width="2.5"/>`; }
    if (md === 'i1' && P.cw > 0) s += `<path d="${this.pl([[-2.4, .9], [-2.4 + .4 + P.cw / 20 * 1.2, .9]], m)}" stroke="#3f9cff" stroke-width="4" marker-end="url(#ahB)"/>`;
    /* i3: front-view inset of the total-pressure map */
    if (md === 'i3') {
      const c = [m.X(-2.9), m.Y(0)], R = .95 * m.s, a = (P.dang || 90) / 2 * DEG, cc = RIG.sectorC * DEG, dd = clamp((P.dd || 0) / .15, 0, 1);
      const pt = ang => [c[0] + R * Math.sin(ang), c[1] - R * Math.cos(ang)];
      const p0 = pt(cc - a), p1 = pt(cc + a);
      s += `<circle cx="${c[0]}" cy="${c[1]}" r="${R}" fill="#3f6fb8"/><path d="M${c[0]} ${c[1]}L${p0[0]} ${p0[1]}A${R} ${R} 0 ${2 * a > Math.PI ? 1 : 0} 1 ${p1[0]} ${p1[1]}Z" fill="#141a28" opacity="${.35 + .6 * dd}"/><circle cx="${c[0]}" cy="${c[1]}" r="${R * .31}" fill="#4a4f58"/>`;
      s += this.line([-2.0, .7], [-.5, .7], m, 'stroke="#5c6470" stroke-dasharray="4 4"');
    }
    /* drag arrows (i7) */
    if (md === 'i7' && P.drag) {
      const f = clamp((P.dragF || 1000) / 4000, .2, 1.6), sgn = over ? -1 : 1;
      s += `<path d="${this.pl([[-.2 + o[0], -1.38 * k * sgn + o[1]], [.3 + .7 * f + o[0], -1.38 * k * sgn + o[1]]], m)}" stroke="#ff6a1a" stroke-width="4" marker-end="url(#ahO)"/>`;
      s += `<path d="${this.pl([[1.0 + o[0], 1.42 * sgn + o[1]], [1.5 + (P.gully ? .6 : .3) + o[0], 1.42 * sgn + o[1]]], m)}" stroke="#ff6a1a" stroke-width="4" marker-end="url(#ahO)"/>`;
      s += `<path d="${this.pl([[-1.45 + o[0], 1.18 * k * sgn + o[1]], [-2.0 + o[0], 1.18 * k * sgn + o[1]]], m)}" stroke="#3f9cff" stroke-width="4" marker-end="url(#ahB)"/>`;
      if (P.gully) s += `<rect x="${m.X(.6 + o[0])}" y="${m.Y(1.72 + o[1])}" width="${1.6 * m.s}" height="${.35 * m.s}" fill="#ff6a1a" opacity=".25"/>`;
    }
    /* microphone (i8) */
    if (P.mic) { const mp = RIG.micPos(); s += `<line x1="${m.X(mp[0])}" x2="${m.X(mp[0])}" y1="${m.Y(-1.75)}" y2="${m.Y(mp[1])}" stroke="#7d8189" stroke-width="3"/><circle cx="${m.X(mp[0])}" cy="${m.Y(mp[1])}" r="9" fill="#b9a7ff"/>`;
      const sp = P.micSpec; if (sp && sp.spec) { const n = sp.spec.fan.length, x0 = m.X(mp[0]) - 70, y0 = m.Y(mp[1]) - 30; s += `<rect x="${x0 - 8}" y="${y0 - 70}" width="156" height="82" rx="10" fill="#0c0f14cc" stroke="#b9a7ff88"/>`; for (let i = 0; i < n; i++) { let tot = 0; ['fan', 'jet', 'air'].forEach(kk => tot += Math.pow(10, sp.spec[kk][i] / 10)); const h = clamp((10 * Math.log10(tot + 1e-12) - 10) / 70, 0, 1) * 60; s += `<rect x="${x0 + i * 140 / n}" y="${y0 + 4 - h}" width="${Math.max(2, 140 / n - 2)}" height="${h}" fill="#b9a7ff"/>`; } } }
    return s;
  },
  streamA(m, P, k, o) {
    let s = ''; const stat = P.M0 < .04;
    const stg = RIG.stag();
    if (!stat) {
      const R0 = Math.sqrt(Math.max(.15, P.MFR || 1)) * 1.08 * k;
      [1, -1].forEach(sg => { const pts = []; for (let i = 0; i <= 30; i++) { const x = -7.5 + (stg[0] + 7.5) * i / 30; pts.push([x + o[0], sg * (stg[1] + (R0 - stg[1]) * (1 - Math.exp((x - stg[0]) / 1.1))) + o[1]]); } s += `<path d="${this.pl(pts, m)}" fill="none" stroke="#3f9cff" stroke-width="2" opacity=".55"/>`; });
      /* streamlines from the same uniform-stream-plus-sink field */
      [.3, .65, .95, 1.5, 2.1, 2.8].forEach(f => [1, -1].forEach(sg => { const y0 = f * R0; let p = [-7.5, sg * y0, 0]; const pts = [[p[0] + o[0], p[1] + o[1]]]; const cap = y0 < R0;
        for (let i = 0; i < 260; i++) { const v = SETA.vel(p, P, k), sp = Math.hypot(v[0], v[1]) || 1; p = [p[0] + v[0] / sp * .06, p[1] + v[1] / sp * .06, 0]; const r = Math.abs(p[1]); if (p[0] > -1.55 && p[0] < 1.55) { const ro = PROF.outerR(p[0]) * k, ri = PROF.innerR(p[0]) * k; if (cap && r < ri) { pts.push([p[0] + o[0], p[1] + o[1]]); pts.push([-.4 + o[0], p[1] * .9 + o[1]]); break; } if (r < ro + .03) p[1] = Math.sign(p[1] || sg) * (ro + .03); } if (i % 3 === 0) pts.push([p[0] + o[0], p[1] + o[1]]); if (p[0] > 3) break; }
        s += this.flow(pts, m, cap ? '#3f9cff' : '#5c6470', cap ? 2.2 : 1.6, cap ? .95 : .55); }));
    } else {
      for (let j = 0; j < 12; j++) { const a = (15 + j * 150 / 11) * DEG; [1, -1].forEach(sg => { const pts = [[-.35 + 3.2 * Math.cos(Math.PI - a) + o[0], sg * 3.2 * Math.sin(a) + o[1]]]; let p = [pts[0][0] - o[0], pts[0][1] - o[1], 0]; for (let i = 0; i < 160; i++) { const v = SETA.vel(p, P, k), sp = Math.hypot(v[0], v[1]) || 1; p = [p[0] + v[0] / sp * .05, p[1] + v[1] / sp * .05, 0]; const r = Math.abs(p[1]); if (p[0] > -1.55 && p[0] < 1.55) { const ro = PROF.outerR(p[0]) * k; if (r > ro - .2 && r < ro + .03 && p[0] > -1.3) p[1] = Math.sign(p[1]) * (ro + .03); } if (p[0] > -.45 && Math.abs(p[1]) < 1) break; if (i % 3 === 0) pts.push([p[0] + o[0], p[1] + o[1]]); } s += this.flow(pts, m, '#3f9cff', 2, .8); }); }
    }
    [1, -1].forEach(sg => s += `<circle cx="${m.X(stg[0] + o[0])}" cy="${m.Y(sg * stg[1] + o[1])}" r="6" fill="#ff6a1a"/>`);
    return s;
  },
  /* ---------- Set B ---------- */
  setB(m, P) {
    const G = RIG.bGeo(), L = G.mixedLip || G.L; let s = '';
    const key = [G.angs.join(','), P.mixed, P.AtAc, G.reg, P.demand, P.M].join('|');
    if (key !== this.bKey) { this.bKey = key; this.bImg = machImage(G, P); }
    s += `<image href="${this.bImg}" x="${m.X(-1.8)}" y="${m.Y(3.4)}" width="${8 * m.s}" height="${4 * m.s}" preserveAspectRatio="none" opacity=".9"/>`;
    inletLanes(G, P.M || 2, 22).forEach(l => s += this.flow(l.pts, m, l.spill ? '#ff8a4c' : '#dbe8ff', 1.6, .75));
    const rp = G.pts.concat([[G.xf, G.floor(G.xf)], [G.xf, -.6], [-.8, -.6]]);
    s += `<path d="${this.pl(rp, m, 1)}" fill="#8a8378" stroke="#b9b2a6" stroke-width="1.5"/>`;
    const cp = [[L[0], L[1]]]; if (G.throat) cp.push(G.throat, [G.L[0] + 1.1, G.ceil(G.L[0] + 1.1)]); cp.push([G.xf, G.ceil(G.xf)], [G.xf, G.ceil(G.xf) + .32], [G.L[0] + .9, G.L[1] + .26], [L[0] + .25, L[1] + .07]);
    s += `<path d="${this.pl(cp, m, 1)}" fill="#8a8378" stroke="#b9b2a6" stroke-width="1.5"/>`;
    const top = G.L[1] + .38;
    if (!G.bow) G.lines.forEach(l => { const len = (top - l.p[1]) / Math.max(.05, Math.sin(l.a)); let e = [l.p[0] + len * Math.cos(l.a), l.p[1] + len * Math.sin(l.a)]; if (e[0] > G.xt && G.reg === 'subcritical') { const kk = (G.xt - l.p[0]) / (e[0] - l.p[0]); e = [G.xt, l.p[1] + (e[1] - l.p[1]) * kk]; } s += this.line(l.p, e, m, 'stroke="#fff1d6" stroke-width="3.5" stroke-linecap="round"'); });
    const ts = []; if (G.bow) { const yb = G.floor(G.xt + .2); for (let i = 0; i <= 16; i++) { const y = yb + (top + .4 - yb) * i / 16; ts.push([G.xt + .32 * Math.pow((y - yb) / 1.3, 2), y]); } } else { const y0 = G.floor(G.xt), y1 = Math.min(G.ceil(G.xt), G.L[1]) + (G.reg === 'subcritical' ? .18 : 0); ts.push([G.xt, y0], [G.xt, y1]); }
    s += `<path d="${this.pl(ts, m)}" fill="none" stroke="#fff1d6" stroke-width="4.5" stroke-linecap="round"/>`;
    const yc = (G.floor(G.xf) + G.ceil(G.xf)) / 2, rr = (G.ceil(G.xf) - G.floor(G.xf)) / 2 * .92;
    s += `<rect x="${m.X(G.xf - .06)}" y="${m.Y(yc + rr)}" width="${.12 * m.s}" height="${2 * rr * m.s}" fill="#4a4f58"/>`;
    return s;
  },
  /* ---------- Set C ---------- */
  setC(m, P) {
    const G = RIG.cG(), i5 = P.nozMode === 'i5', nz = P.nz; let s = '';
    const xs = []; for (let i = 0; i <= 70; i++) xs.push(G.x0 + (G.xe - G.x0) * i / 70);
    for (let i = 0; i < xs.length - 1; i++) { const x = xs[i], x2 = xs[i + 1], r = Math.min(G.r(x), G.r(x2)); s += `<rect x="${m.X(x).toFixed(1)}" y="${m.Y(r).toFixed(1)}" width="${((x2 - x) * m.s + .8).toFixed(1)}" height="${(2 * r * m.s).toFixed(1)}" fill="${machCss(nozMachAt((x + x2) / 2, nz, G))}" opacity=".85"/>`; }
    const pl = RIG.plume(), v = (P.vec || 0) * DEG, rot = (x, y) => [G.xe + (x - G.xe) * Math.cos(v) + y * Math.sin(v), -(x - G.xe) * Math.sin(v) + y * Math.cos(v)];
    if (pl.kind !== 'none') {
      const Ls = pl.kind === 'sub' ? 2.4 : Math.min(4.4, Math.max(2.6, 8 * (pl.L || .3))), up = [], lo = [];
      for (let i = 0; i <= 120; i++) { const sx = Ls * i / 120; let r = G.re * (1 + .035 * sx) + (pl.kind === 'sub' ? sx * .2 : 0); if (pl.kind === 'under' || pl.kind === 'over') { const c = Math.floor(sx / pl.L), f = sx / pl.L - c; r *= 1 + (pl.kind === 'over' ? -1 : 1) * pl.A * Math.sin(Math.PI * f) * Math.pow(.85, c); } up.push(rot(G.xe + sx, r)); lo.push(rot(G.xe + sx, -r)); }
      const hot = (P.Tt || 800) > 500; s += `<path d="${this.pl(up.concat(lo.reverse()), m, 1)}" fill="url(#${P.reheat || hot ? 'gCore' : 'gCold'})" opacity="${P.reheat ? 1 : .8}"/>`;
      if (pl.kind === 'under' || pl.kind === 'over') for (let i = 0; i < 8 && (i + 1) * pl.L < Ls; i++) { const x0 = G.xe + i * pl.L, h = G.re * .8 * Math.pow(.92, i); s += `<path d="${this.pl([rot(x0, 0), rot(x0 + pl.L / 2, h), rot(x0 + pl.L, 0), rot(x0 + pl.L / 2, -h)], m, 1)}" fill="none" stroke="#fff1d6" stroke-width="2" opacity="${.9 * Math.pow(.85, i)}"/>`; if (pl.disc && i < 3) s += `<path d="${this.pl([rot(x0 + .6 * pl.L, G.re * .3), rot(x0 + .6 * pl.L, -G.re * .3)], m)}" stroke="#fff" stroke-width="4"/>`; }
    }
    /* walls (upper and lower), section in warm grey */
    const xEnd = i5 ? 0 : G.xe, inn = [], out = []; for (let i = 0; i <= 48; i++) { const x = G.x0 + (xEnd - G.x0) * i / 48; inn.push([x, G.r(x)]); out.push([x, Math.max(G.r(x) + .05, x < -.5 ? .5 : G.r(x) + .05)]); }
    const loop = inn.concat(out.reverse()); s += `<path d="${this.pl(loop, m, 1)}" fill="#8a8378" stroke="#b9b2a6"/><path d="${this.pl(this.mirror(loop), m, 1)}" fill="#8a8378" stroke="#b9b2a6"/>`;
    if (i5) [1, -1].forEach(sg => s += `<path d="${this.pl([rot(0, sg * (G.rt + .03)), rot(G.xe, sg * (G.re + .03))], m)}" stroke="#8c7a6a" stroke-width="${.05 * m.s}" stroke-linecap="round"/>`);
    if (nz && nz.regime === 'shock') { const rs = G.rt * Math.sqrt(nz.As), x = G.xe * (Math.sqrt(nz.As) - 1) / (Math.sqrt(P.ar) - 1); s += this.line([x, rs], [x, -rs], m, 'stroke="#fff1d6" stroke-width="5"'); }
    if (i5) { s += [1, -1].map(sg => `<circle cx="${m.X(-.9)}" cy="${m.Y(sg * .27)}" r="${.04 * m.s}" fill="${P.reheat ? '#ff7a2e' : '#6b5a4d'}"/>`).join(''); if (P.mixer) for (let j = 0; j < 6; j++) s += this.line([-2.25, .3], [-1.85, .3 + (j % 2 ? .11 : -.11)], m, 'stroke="#9a948b" stroke-width="3"'); }
    /* thrust arrows */
    const Fm = Math.max(0, P.Fm || 0), Fp = P.Fp || 0, sc = x => 1.25 * Math.sqrt(Math.max(0, x) / 4e4), lm = clamp(sc(Fm), .05, 2.3), lp = clamp(sc(Math.abs(Fp) + Fm) - sc(Fm), 0, .9), y = -.98, x0 = i5 ? .4 : 1.1;
    s += `<rect x="${m.X(-2.3)}" y="${m.Y(-.82)}" width="${3.4 * m.s}" height="${.08 * m.s}" fill="#3b4048"/>`;
    s += `<path d="${this.pl([[x0, y], [x0 - lm, y]], m)}" stroke="#ff6a1a" stroke-width="5" marker-end="url(#ahO)"/>`;
    if (lp > .02) s += Fp >= 0 ? `<path d="${this.pl([[x0 - lm, y - .1], [x0 - lm - lp, y - .1]], m)}" stroke="#ffb27a" stroke-width="5" marker-end="url(#ahO)"/>` : `<path d="${this.pl([[x0 - lm, y - .1], [x0 - lm + lp, y - .1]], m)}" stroke="#3f9cff" stroke-width="5" marker-end="url(#ahB)"/>`;
    return s;
  },
  /* ---------- Set D: elevation (side view of the same airport) ---------- */
  setD(m, P) {
    const ph = P.phase || 'to', ft = clamp(P.ft, 0, 1), g = m.Y(0), col = { lat: '#ff7a3d', fly: '#b9a7ff', app: '#6fb4ff' };
    let s = `<rect x="0" y="${g}" width="${m.W}" height="${m.H - g}" fill="#161c22"/><line x1="0" x2="${m.W}" y1="${g}" y2="${g}" stroke="#3a4250" stroke-width="1.5"/>`;
    /* runway with threshold keys, approach lights */
    s += `<rect x="${m.X(0)}" y="${g - 2}" width="${2 * m.s}" height="4" fill="#4a505a"/>`;
    for (let i = 0; i < 4; i++) s += `<rect x="${m.X(.006) + i * 3}" y="${g - 2}" width="2" height="4" fill="#e9e6df"/>`;
    for (let x = -.9; x < -.02; x += .06) s += `<circle cx="${m.X(FLIGHT.vx(x))}" cy="${g - 1}" r="1.6" fill="#fff1c8"/>`;
    /* flight paths */
    ['to', 'app'].forEach(k => { const pts = []; for (let i = 0; i <= 80; i++) pts.push(FLIGHT.V(FLIGHT.pos(k, i / 80))); const on = k === ph; s += `<path d="${this.pl(pts, m)}" fill="none" stroke="${on ? '#ff6a1a' : '#5c6470'}" stroke-width="${on ? 2 : 1.2}" opacity="${on ? .45 : .5}"/>`; if (on) { const n = Math.round(ft * 80); s += `<path d="${this.pl(pts.slice(0, n + 1), m)}" fill="none" stroke="#ff8a4a" stroke-width="3"/>`; } });
    /* sound rings from the aircraft */
    const p = FLIGHT.V(FLIGHT.pos(ph, ft)), ax = m.X(p[0]), ay = m.Y(p[1]) - 6;
    [.35, .8, 1.25, 1.7].forEach((r, i) => { s += `<circle cx="${ax}" cy="${ay}" r="${r * m.s}" fill="none" stroke="#b9a7ff" stroke-width="2" opacity="${(.55 * (1 - i / 4)).toFixed(2)}"/>`; });
    s += `<rect x="0" y="${g + 1}" width="${m.W}" height="${m.H - g}" fill="#161c22"/>`;
    /* microphones: pole and head, coloured when in use */
    Object.keys(FLIGHT.mics).forEach(k => { const mc = FLIGHT.vmic(k), on = k === 'app' ? ph === 'app' : ph !== 'app', x = m.X(mc[0]), y1 = m.Y(FLIGHT.micH + .03); s += `<line x1="${x}" x2="${x}" y1="${g}" y2="${y1}" stroke="#7d8189" stroke-width="2"/><circle cx="${x}" cy="${y1}" r="5" fill="${on ? col[k] : '#5c6470'}"/>`; });
    /* certification distances under the ground line */
    const dy = g + 16, tick = x => `<line x1="${x}" x2="${x}" y1="${dy - 6}" y2="${dy + 6}" stroke="#cfd8e6" opacity=".6"/>`;
    s += `<line x1="${m.X(FLIGHT.vx(-2))}" x2="${m.X(FLIGHT.vx(6.5))}" y1="${dy}" y2="${dy}" stroke="#cfd8e6" opacity=".5"/>` + tick(m.X(FLIGHT.vx(-2))) + tick(m.X(0)) + tick(m.X(FLIGHT.vx(6.5)));
    /* aircraft side view, about 12 times life size */
    const L = .55 * m.s, pa = FLIGHT.V(FLIGHT.pos(ph, Math.max(0, ft - .004))), pb = FLIGHT.V(FLIGHT.pos(ph, Math.min(1, ft + .004))), ang = Math.atan2(pb[1] - pa[1], pb[0] - pa[0]) / DEG;
    s += `<g transform="translate(${ax} ${ay}) rotate(${(-ang).toFixed(1)}) scale(${(L / 100).toFixed(3)})"><path d="M50 0C46 -6 38 -9 30 -9H-30L-46 -26H-52L-50 -6C-52 -3 -52 0 -48 2H30C40 2 48 2 50 0Z" fill="#f2f1ee"/><path d="M-40 -25L-52 -26L-50 -8L-44 -8Z" fill="#ff5a14"/><path d="M10 0L-12 12H-20L-8 0Z" fill="#bfc5ce"/><rect x="-2" y="2" width="16" height="7" rx="3.5" fill="#9f998f"/></g>`;
    return s;
  },
  /* ---------- Set E ---------- */
  setE(m, P) {
    const bli = !!P.bli; let s = '';
    const body = [], bl = []; for (let i = 0; i <= 60; i++) { const x = -10 + 10.9 * i / 60; body.push([x, PROF.fus(x)]); } for (let i = 0; i <= 60; i++) { const x = -10 + 9.6 * i / 60; bl.push([x, PROF.fus(x) + PROF.blD(x)]); }
    s += `<path d="${this.pl(bl.concat(this.mirror(bl).reverse()), m, 1)}" fill="#6b7a99" opacity=".3"/>`;
    s += `<path d="${this.pl(body.concat(this.mirror(body).reverse()), m, 1)}" fill="#e6e1d8" stroke="#a9a39a"/>`;
    const duct = (zc) => [1, -1].map(sg => `<rect x="${m.X(-.75)}" y="${m.Y(zc + sg * .82 + .04)}" width="${.7 * m.s}" height="${.09 * m.s}" rx="4" fill="#b9b2a6"/>`).join('');
    if (bli) s += duct(0);
    const Vinf = 230, Vin = Vinf * (1 - P.bf * P.bd), Vj = Vin + (P.bDv || 80), prof = eta => eta >= 1 ? 1 : Math.pow(Math.max(.02, eta), 1 / 7);
    const arr = (x, y, u, c) => `<path d="${this.pl([[x, y], [x + Math.max(.05, 1.1 * u), y]], m)}" stroke="${c}" stroke-width="2.5" marker-end="url(#ah)"/>`;
    [-5.2, -2.6, -1.1].forEach(x => { const r = PROF.fus(x), dl = PROF.blD(x); for (let i = 0; i < 7; i++) { const yy = (i + .5) / 7 * dl * 1.4, u = prof(yy / dl); s += arr(x, r + yy, u, u < .85 ? '#6b7a99' : '#cfd8e6'); } });
    for (let i = 0; i < 9; i++) { const y = -.55 + 1.1 * i / 8, eta = Math.abs(y) / .55; let u, c; if (bli) { const uw = prof(eta) * (1 - (1 - P.bf) * .25 * (1 - eta)); u = Math.abs(y) < .42 ? Math.min(1.35, lerp(uw, Vj / Vinf, .9)) : uw; c = Math.abs(y) < .42 ? (u > 1.03 ? '#ff9a5c' : '#9cc4ff') : '#6b7a99'; } else { u = prof(eta) * .92 + .05; c = u < .85 ? '#6b7a99' : '#cfd8e6'; } s += arr(1.4, y, u, c); }
    if (!bli) { s += `<g opacity=".95"><rect x="${m.X(-.75)}" y="${m.Y(2.7)}" width="${.7 * m.s}" height="${.09 * m.s}" fill="#b9b2a6"/><rect x="${m.X(-.75)}" y="${m.Y(1.07)}" width="${.7 * m.s}" height="${.09 * m.s}" fill="#b9b2a6"/></g>`; for (let i = 0; i < 5; i++) { const y = 1.45 + i * .17; s += arr(1.2, y, Vj / Vinf, '#ff9a5c'); } }
    return s;
  }
};
/* the Set B Mach wall as an image, computed pixel by pixel from the same shock geometry */
function machImage(G, P) {
  const c = D_.createElement('canvas'), W = 256, Hh = 128; c.width = W; c.height = Hh; const x = c.getContext('2d'); if (!x) return '';
  const img = x.createImageData(W, Hh), d = img.data;
  for (let j = 0; j < Hh; j++) { const y = 3.4 - 4 * (j + .5) / Hh; for (let i = 0; i < W; i++) { const xx = -1.8 + 8 * (i + .5) / W; const rgb = machRGB(SETB.machAt(xx, y, G, P)); const o = (j * W + i) * 4; d[o] = rgb[0] * .62; d[o + 1] = rgb[1] * .62; d[o + 2] = rgb[2] * .62; d[o + 3] = 255; } }
  x.putImageData(img, 0, 0); try { return c.toDataURL(); } catch (e) { return ''; }
}
