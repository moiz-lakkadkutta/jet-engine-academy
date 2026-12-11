/* =====================================================================
   Phase 3 library (n9, n10, n13, capstone B): window.P3
   Pure helpers on top of PHYS. No DOM except the canvas painter.
     P3.rde            detonation ring numbers + paintRDE (spec §6.9)
     P3.cycles         Brayton / Humphrey states, injector-loss break-even
     P3.hyp            oblique-shock chain, ideal ramjet, handover model (§6.10)
     P3.mdo            fuel field, optimisers, Monte Carlo, robust search (§6.4, §8.2)
     P3.ramp(t)        the temperature colour ramp (§6.1)
     P3.iso            marching-squares isolines
   ===================================================================== */
(function () {
  const P = window.PHYS, C = P.C, clamp = P.clamp, lerp = P.lerp, TAU = Math.PI * 2;
  const P3 = window.P3 = window.P3 || {};

  /* ---------- colour ramp (§6.1): t = (T°C − 15)/1585 ---------- */
  const RAMP = [[0, 63, 156, 255], [.15, 143, 208, 255], [.37, 255, 217, 160], [.6, 255, 154, 60], [.82, 255, 79, 0], [1, 255, 241, 214]];
  P3.ramp = function (t) { t = clamp(t, 0, 1); for (let i = 1; i < RAMP.length; i++) if (t <= RAMP[i][0]) { const a = RAMP[i - 1], b = RAMP[i], k = (t - a[0]) / (b[0] - a[0]); return [lerp(a[1], b[1], k) / 255, lerp(a[2], b[2], k) / 255, lerp(a[3], b[3], k) / 255]; } return [1, .945, .84]; };
  P3.rampK = TK => P3.ramp((TK - 273.15 - 15) / 1585);
  P3.css = c => `rgb(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)})`;

  /* =================================================================
     Detonation ring (§6.9)
     ================================================================= */
  const FUEL = { H2: { D: 1970, name: 'hydrogen–air', pj: 15, q: 3.4e6, gm: 1.2 }, kerosene: { D: 1800, name: 'kerosene–air', pj: null, q: null, gm: null } };
  P3.rde = {
    FUEL, d: 0.15, lapScreen: 2.4,
    D: fuel => (FUEL[fuel] || FUEL.H2).D,
    freq: (n, fuel, d) => P.deton.freq(n, (FUEL[fuel] || FUEL.H2).D, d || 0.15),
    slow(fuel) { return this.lapScreen * this.D(fuel) / (Math.PI * this.d); }, /* screen lap / real lap */
    fill: (inj, n) => 0.32 * inj / n,  /* fill height as a share of the channel height */
    live: { th0: 0, n: 1, lit: true, born: 0, travelled: 99, omega: TAU / 2.4, t: 0 },
    /* pressure at a wall sensor (multiple of feed), for the probe trace */
    probe(thS, L) {
      L = L || this.live; if (!L.lit) return 1;
      const sp = TAU / L.n; let best = 1e9;
      for (let k = 0; k < L.n; k++) { const th = L.th0 + k * sp; let d = ((th - thS) % TAU + TAU) % TAU; /* how far past the sensor the wave is */ if (k === 0 && L.travelled < TAU && d > L.travelled) continue; best = Math.min(best, d); }
      if (best > 1e8) return 1;
      const ph = best / sp; return 1 + 14 * Math.exp(-ph / .07) + .9 * Math.exp(-ph / .35);
    }
  };
  /* paintRDE: x = angle 0…2π left→right (wave travels right), y = height, injector at the BOTTOM. */
  P3.paintRDE = function (g, W, H, s) {
    const n = s.n || 1, sp = TAU / n, h = H * P3.rde.fill(s.inj == null ? 1 : s.inj, n);
    const X = th => ((th % TAU) + TAU) % TAU / TAU * W;
    const kx = W / (TAU * 1.5), ky = H / 2.8; /* px per metre around and up */
    const fresh = s.fuel === 'kerosene' ? ['#f3dc9a', '#3f9cff'] : ['#8ff0e0', '#3f9cff'];
    g.save(); g.clearRect(0, 0, W, H);
    /* (1) burned gas: an ember glow at the bottom that dies away upward */
    const bg = g.createLinearGradient(0, H, 0, 0);
    if (s.lit === false) { bg.addColorStop(0, '#1a1210'); bg.addColorStop(1, '#000000'); }
    else { bg.addColorStop(0, '#8a3a14'); bg.addColorStop(.32, '#4a1c0a'); bg.addColorStop(.7, '#160904'); bg.addColorStop(1, '#050302'); }
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    /* (2) fresh mixture: column heights from time since each column was swept */
    const cols = 160, hs = new Float32Array(cols + 1);
    for (let i = 0; i <= cols; i++) {
      const th = i / cols * TAU;
      if (s.lit === false) { hs[i] = h; continue; }
      let dmin = 1e9;
      for (let k = 0; k < n; k++) { const tw = s.th0 + k * sp; let d = ((th - tw) % TAU + TAU) % TAU; /* distance ahead of wave k */ dmin = Math.min(dmin, d); }
      /* the wave ahead swept this column (sp − d)/ω ago: refill fraction = (sp − d)/sp */
      let f = (sp - dmin) / sp;
      if (n === 1 && s.travelled != null && s.travelled < TAU) { /* first lap after ignition: unswept columns are still full */ const behind = TAU - dmin; if (behind > s.travelled) f = 1; }
      hs[i] = h * clamp(f, 0, 1);
    }
    const fg = g.createLinearGradient(0, H, 0, H - h);
    fg.addColorStop(0, fresh[1]); fg.addColorStop(1, fresh[0]);
    g.globalAlpha = .82;
    g.fillStyle = fg; g.beginPath(); g.moveTo(0, H);
    for (let i = 0; i <= cols; i++) g.lineTo(i / cols * W, H - hs[i]);
    g.lineTo(W, H); g.closePath(); g.fill(); g.globalAlpha = 1;
    /* a fine top edge so the layer reads */
    g.strokeStyle = 'rgba(220,255,250,.55)'; g.lineWidth = 1.5; g.beginPath(); for (let i = 0; i <= cols; i++) { const y = H - hs[i]; i ? g.lineTo(i / cols * W, y) : g.moveTo(0, y); } g.stroke();
    if (s.lit !== false) for (let k = 0; k < n; k++) {
      if (k === 0 && false) continue;
      const tw = s.th0 + k * sp, x0 = X(tw);
      for (const off of [-W, 0, W]) {
        const x = x0 + off; if (x < -W * .4 || x > W * 1.4) continue;
        /* (6) the high-pressure burned gas just behind the front: a hot glow trailing back */
        const bw = Math.min(.3 * sp, 1.6) / TAU * W;
        const hb = g.createRadialGradient(x - 2, H - h * .55, 2, x - bw * .3, H - h * .75, bw);
        hb.addColorStop(0, 'rgba(255,250,235,.95)'); hb.addColorStop(.18, 'rgba(255,190,110,.8)'); hb.addColorStop(.5, 'rgba(255,90,10,.42)'); hb.addColorStop(1, 'rgba(255,60,0,0)');
        g.save(); g.beginPath(); g.rect(x - bw * 1.4, 0, bw * 1.4 + 5, H); g.clip(); g.fillStyle = hb; g.fillRect(x - bw * 1.4, H - h * 2.6, bw * 1.4, h * 2.6); g.restore();
        /* (4) oblique shock: up and back at ~55° in the world */
        const L = 1.25, sx = x - L * Math.cos(55 * Math.PI / 180) * kx, sy = H - h - L * Math.sin(55 * Math.PI / 180) * ky;
        g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, H - h); g.lineTo(sx, sy); g.stroke();
        /* (5) slip line: faint, trailing back nearly level */
        g.strokeStyle = 'rgba(255,230,200,.45)'; g.lineWidth = 2; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(x, H - h); g.quadraticCurveTo(x - .25 * sp / TAU * W, H - h * 1.15, x - .7 * sp / TAU * W, H - h * 1.35); g.stroke(); g.setLineDash([]);
        /* (3) the detonation front */
        g.shadowColor = '#fff1d6'; g.shadowBlur = 14; g.strokeStyle = '#ffffff'; g.lineWidth = 4;
        g.beginPath(); g.moveTo(x, H); g.lineTo(x, H - h); g.stroke(); g.shadowBlur = 0;
      }
    }
    g.restore();
    return { h: h / H };
  };

  /* =================================================================
     Brayton vs Humphrey (§6.9 and the n9 Try it harder variant)
     ================================================================= */
  const gm = 1.4, cp = C.cp, cv = C.cp / 1.4;
  P3.cycles = {
    brayton: r => P.deton.brayton(P.deton.tauOfR(r)),
    humphrey: r => P.deton.humphrey(P.deton.tauOfR(r)),
    /* p–v states for the sketch (per kg; v in m³/kg, p in bar) */
    states(r, dTp) {
      dTp = dTp || 1200; const T1 = 288, p1 = 1.01325e5, R = C.R, v1 = R * T1 / p1;
      const T2 = T1 * Math.pow(r, (gm - 1) / gm), p2 = p1 * r, v2 = R * T2 / p2;
      const T3b = T2 + dTp, v3b = R * T3b / p2;
      const T3h = T2 + gm * dTp, p3h = p2 * T3h / T2;
      const T4b = T3b * Math.pow(1 / r, (gm - 1) / gm), v4b = R * T4b / p1;
      const T4h = T3h * Math.pow(p1 / p3h, (gm - 1) / gm), v4h = R * T4h / p1;
      return { T1, p1, v1, T2, p2, v2, T3b, v3b, T3h, p3h, T4b, v4b, T4h, v4h };
    },
    /* efficiencies with losses: Humphrey expands from p3·(1 − loss); Brayton from p2·(1 − bLoss) */
    withLoss(r, loss, bLoss, dTp) {
      dTp = dTp || 1200; bLoss = bLoss == null ? .05 : bLoss; const T1 = 288, k = (gm - 1) / gm;
      const T2 = T1 * Math.pow(r, k);
      const T3b = T2 + dTp, T4b = T3b * Math.pow(1 / (r * (1 - bLoss)), k), etaB = 1 - (T4b - T1) / (T3b - T2);
      const T3h = T2 + gm * dTp, p3 = r * T3h / T2, T4h = T3h * Math.pow(1 / (p3 * (1 - loss)), k), etaH = 1 - cp * (T4h - T1) / (cv * (T3h - T2));
      return { etaB, etaH };
    },
    breakEven(r, bLoss) { /* injector loss at which the constant-volume burner stops winning */
      let lo = 0, hi = .95; const f = L => { const q = this.withLoss(r, L, bLoss); return q.etaH - q.etaB; };
      if (f(lo) <= 0) return 0; if (f(hi) > 0) return hi;
      for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (f(m) > 0) lo = m; else hi = m; }
      return (lo + hi) / 2;
    },
    rForGap(gap) { /* pressure ratio where η_H − η_B = gap (gap falls with r) */
      let lo = 1.01, hi = 200; const f = r => this.humphrey(r) - this.brayton(r) - gap;
      for (let i = 0; i < 80; i++) { const m = Math.sqrt(lo * hi); if (f(m) > 0) lo = m; else hi = m; }
      return Math.sqrt(lo * hi);
    }
  };

  /* =================================================================
     High speed (§6.10)
     ================================================================= */
  const H = P.hyper;
  P3.hyp = {
    T: 216.65,
    TtC: M => H.Tt(M) - 273.15,
    ramjetEta: M => 1 - 1 / (1 + 0.2 * M * M),
    machForTt: Tt => Math.sqrt((Tt / 216.65 - 1) / 0.2),
    /* oblique shock: downstream Mach for wedge delta, shock angle beta */
    after(M, beta, delta) { const Mn1 = M * Math.sin(beta), Mn2 = Math.sqrt((1 + 0.2 * Mn1 * Mn1) / (1.4 * Mn1 * Mn1 - 0.2)); return Mn2 / Math.sin(beta - delta); },
    /* the two-ramp chain: returns shock angles (rad, from the local flow), null where detached */
    chain(M, d1, d2) {
      if (M <= 1.02) return null;
      const b1 = H.shockBeta(M, d1); if (!b1) return { detached: true };
      const M1 = this.after(M, b1, d1);
      const b2 = M1 > 1.02 ? H.shockBeta(M1, d2) : null;
      return { b1, M1, b2, detached2: !b2 };
    },
    /* ---- "Fly the handover": a teaching model of thrust and drag (labelled illustrative) ---- */
    TJ_LIM: 700, TJ_LIM_PC: 1300,
    thrust(mode, M, pc) {
      const Tt = H.Tt(M), lim = pc ? this.TJ_LIM_PC : this.TJ_LIM;
      const tj = () => { const k = clamp((Tt - 216.65) / (lim - 216.65), 0, 1.2); return Math.max(0, 1.25 * (1 - Math.pow(Math.min(k, 1), pc ? 2.2 : 1.6))) + (pc ? .12 : 0) * (k < 1 ? 1 : 0); };
      const rj = () => M < 2.3 ? 0 : M < 4 ? 1.15 * P.smoothstep(2.3, 3.6, M) : M < 6.5 ? lerp(1.15, .45, (M - 4) / 2.5) : .45 - (M - 6.5) * .2;
      const sj = () => M < 5 ? 0 : M < 5.6 ? .95 * P.smoothstep(5, 5.6, M) : .95 - (M - 5.6) * .08;
      if (mode === 'turbojet') return tj();
      if (mode === 'ramjet') return Math.max(0, rj());
      if (mode === 'scramjet') return Math.max(0, sj());
      if (mode === 'both') return tj() * .7 + .7 * Math.max(0, rj());
      return 0;
    },
    drag: M => 0.32 + 0.38 * Math.exp(-Math.pow((M - 1.1) / .38, 2)) + 0.045 * M,
    limits(mode, M, pc) { /* returns null or a broken-limit message */
      const Tt = H.Tt(M), lim = pc ? this.TJ_LIM_PC : this.TJ_LIM;
      if ((mode === 'turbojet' || mode === 'both') && Tt > lim) return `Compressor inlet at ${Math.round(Tt)} K. Turbojet over temperature (limit ${lim} K).`;
      return null;
    }
  };

  /* =================================================================
     MDO (§6.4, §8.2)
     ================================================================= */
  const BOX = { B0: 6, B1: 30, F0: 1.2, F1: 1.7 };
  const M = P3.mdo = {
    BOX,
    fuel(B, F, o) { o = o || {}; const r = P.engine(B, F, o.p, o.installed !== false, { drag: o.drag !== false, weight: o.weight !== false }); return r ? r.fuel : null; },
    /* fuel grid: nb × nf over the box */
    grid(nb, nf, o) {
      const z = new Float64Array(nb * nf); let lo = Infinity, hi = -Infinity, li = -1;
      for (let j = 0; j < nf; j++) for (let i = 0; i < nb; i++) {
        const B = lerp(BOX.B0, BOX.B1, i / (nb - 1)), F = lerp(BOX.F0, BOX.F1, j / (nf - 1));
        const f = this.fuel(B, F, o); const k = j * nb + i; z[k] = f == null ? NaN : f;
        if (f != null) { if (f < lo) { lo = f; li = k; } if (f > hi) hi = f; }
      }
      return { nb, nf, z, lo, hi, li };
    },
    /* the best design for the current score (grid + local pattern search) */
    best(o) {
      let b = null;
      for (let B = BOX.B0; B <= BOX.B1 + 1e-9; B += .5) for (let F = BOX.F0; F <= BOX.F1 + 1e-9; F += .01) { const f = this.fuel(B, F, o); if (f != null && (!b || f < b.f)) b = { B, F, f }; }
      let sB = .25, sF = .005;
      for (let it = 0; it < 80 && sB > 1e-3; it++) {
        let moved = false;
        for (const [dB, dF] of [[sB, 0], [-sB, 0], [0, sF], [0, -sF], [sB, sF], [-sB, -sF], [sB, -sF], [-sB, sF]]) {
          const B = clamp(b.B + dB, BOX.B0, BOX.B1), F = clamp(b.F + dF, BOX.F0, BOX.F1), f = this.fuel(B, F, o);
          if (f != null && f < b.f - 1e-6) { b = { B, F, f }; moved = true; break; }
        }
        if (!moved) { sB /= 2; sF /= 2; }
      }
      return b;
    },
    /* normalised coordinates for the optimisers */
    toU: (B, F) => [(B - BOX.B0) / (BOX.B1 - BOX.B0), (F - BOX.F0) / (BOX.F1 - BOX.F0)],
    fromU: u => [lerp(BOX.B0, BOX.B1, u[0]), lerp(BOX.F0, BOX.F1, u[1])],
    /* projected gradient descent, forward differences, backtracking (Armijo). Returns the path and the count. */
    descend(B, F, o, maxSteps) {
      maxSteps = maxSteps || 60; let n = 0;
      const f = u => { n++; const [b, ff] = this.fromU(u); const v = this.fuel(b, ff, o); return v == null ? Infinity : v; };
      const proj = u => [clamp(u[0], 0, 1), clamp(u[1], 0, 1)];
      let u = this.toU(B, F), fu = f(u); const path = [[B, F, fu]];
      if (!isFinite(fu)) return { path, n, stuck: true };
      let step = .05;
      for (let it = 0; it < maxSteps; it++) {
        const h = 1e-4, g0 = (f([u[0] + h, u[1]]) - fu) / h, g1 = (f([u[0], u[1] + h]) - fu) / h;
        const gn = Math.hypot(g0, g1); if (!isFinite(gn) || gn < 1e-3) break;
        let a = step * 2 / 1, ok = false;
        for (let ls = 0; ls < 30; ls++) {
          const v = proj([u[0] - a * g0 / gn, u[1] - a * g1 / gn]), fv = f(v);
          if (fv < fu - 1e-4 * a * gn) { u = v; fu = fv; ok = true; step = a; break; }
          a /= 2;
        }
        if (!ok) break;
        const [b, ff] = this.fromU(u); path.push([b, ff, fu]);
        if (a < 1e-5) break;
      }
      return { path, n };
    },
    /* Nelder–Mead in normalised coordinates; returns the simplex history and the count */
    nelder(B, F, o, maxIt) {
      maxIt = maxIt || 80; let n = 0;
      const f = u => { n++; if (u[0] < 0 || u[0] > 1 || u[1] < 0 || u[1] > 1) return Infinity; const [b, ff] = this.fromU(u); const v = this.fuel(b, ff, o); return v == null ? Infinity : v; };
      const u0 = this.toU(B, F);
      let S = [u0, [u0[0] + .08, u0[1]], [u0[0], u0[1] + .08]].map(p => ({ p, f: f(p) }));
      const hist = [];
      for (let it = 0; it < maxIt; it++) {
        S.sort((a, b) => a.f - b.f);
        hist.push(S.map(s => { const [b, ff] = this.fromU(s.p); return [b, ff, s.f]; }));
        const size = Math.max(Math.hypot(S[1].p[0] - S[0].p[0], S[1].p[1] - S[0].p[1]), Math.hypot(S[2].p[0] - S[0].p[0], S[2].p[1] - S[0].p[1]));
        if (size < 2e-4 || Math.abs(S[2].f - S[0].f) < .05) break;
        const c = [(S[0].p[0] + S[1].p[0]) / 2, (S[0].p[1] + S[1].p[1]) / 2], w = S[2];
        const pt = k => [c[0] + k * (w.p[0] - c[0]), c[1] + k * (w.p[1] - c[1])];
        const r = pt(-1), fr = f(r);
        if (fr < S[0].f) { const e = pt(-2), fe = f(e); S[2] = fe < fr ? { p: e, f: fe } : { p: r, f: fr }; }
        else if (fr < S[1].f) S[2] = { p: r, f: fr };
        else { const ct = fr < w.f ? pt(-.5) : pt(.5), fc = f(ct); if (fc < Math.min(fr, w.f)) S[2] = { p: ct, f: fc }; else { for (let i = 1; i < 3; i++) { const p = [(S[0].p[0] + S[i].p[0]) / 2, (S[0].p[1] + S[i].p[1]) / 2]; S[i] = { p, f: f(p) }; } } }
      }
      S.sort((a, b) => a.f - b.f);
      return { hist, n, best: (() => { const [b, ff] = this.fromU(S[0].p); return [b, ff, S[0].f]; })() };
    },
    /* Monte Carlo (common random numbers: the same sample set for every design) */
    SIG0: { Egg: 0.015, etaF: 0.008, piDuct: 0.004, kn: 0.25, mref: 0.10 },
    INPUTS: [['kn', 'Nacelle drag'], ['piDuct', 'Bypass-duct loss'], ['mref', 'Engine weight'], ['etaF', 'Fan efficiency'], ['Egg', 'Core energy']],
    samples(sig, n) { return P.mcSamples(n || 400, 20261211, sig); },
    stats: (B, F, S) => P.mcStats(B, F, S),
    /* share of the variance from each input alone (others held at nominal), on the same random draws */
    sensitivity(B, F, sig) {
      const all = this.stats(B, F, this.samples(sig)); if (!all) return null;
      const out = this.INPUTS.map(([k, name]) => { const s1 = {}; for (const q in this.SIG0) s1[q] = q === k ? sig[q] : 0; const st = this.stats(B, F, this.samples(s1)); return { k, name, v: st ? st.sd * st.sd : 0 }; });
      const tot = all.sd * all.sd; out.forEach(o => o.share = o.v / tot); return out.sort((a, b) => b.share - a.share);
    },
    /* robust search, chunked so the page never freezes: calls onProgress(k, N) and onDone(res) */
    robust(sig, onProgress, onDone) {
      const S = this.samples(sig), designs = [];
      for (let B = 6; B <= 30 + 1e-9; B += 1) for (let F = 1.2; F <= 1.7 + 1e-9; F += .025) designs.push([B, +F.toFixed(3)]);
      let i = 0, bm = null, bp = null, stop = false; const N = designs.length;
      const consider = (B, F) => { const st = this.stats(B, F, S); if (!st || st.fails) return; if (!bm || st.mean < bm.mean) bm = { B, F, mean: st.mean, p90: st.p90, sd: st.sd }; if (!bp || st.p90 < bp.p90) bp = { B, F, mean: st.mean, p90: st.p90, sd: st.sd }; };
      const refine = () => { /* polish both winners on a finer local grid */
        const pol = (w, key) => { let b = w; for (let B = w.B - 1; B <= w.B + 1 + 1e-9; B += .25) for (let F = w.F - .025; F <= w.F + .0251; F += .005) { const st = this.stats(B, F, S); if (st && !st.fails && st[key] < b[key]) b = { B, F, mean: st.mean, p90: st.p90, sd: st.sd }; } return b; };
        return { mean: pol(bm, 'mean'), p90: pol(bp, 'p90') };
      };
      const tick = () => {
        if (stop) return; const t0 = performance.now();
        while (i < N && performance.now() - t0 < 24) { consider(designs[i][0], designs[i][1]); i++; }
        onProgress && onProgress(i, N);
        if (i < N) setTimeout(tick, 0); else setTimeout(() => { if (!stop) onDone && onDone(refine(), N); }, 0);
      };
      setTimeout(tick, 0);
      return () => { stop = true; };
    }
  };
  /* one cache shared by n13 and the capstone: keyed by the σ settings */
  P3.robustCache = {};
  P3.robustFor = function (sig, onProgress, onDone) {
    const key = JSON.stringify(sig); const c = P3.robustCache[key];
    if (c && c.res) { onDone && onDone(c.res); return () => {}; }
    if (c && c.wait) { c.wait.push([onProgress, onDone]); return () => {}; }
    const rec = P3.robustCache[key] = { wait: [[onProgress, onDone]] };
    M.robust(sig, (i, N) => rec.wait && rec.wait.forEach(w => w[0] && w[0](i, N)), res => { rec.res = res; const w = rec.wait; rec.wait = null; w.forEach(x => x[1] && x[1](res)); });
    return () => {};
  };

  /* ---------- marching squares: isoline segments of field z (nb × nf) at level L, in grid units ---------- */
  P3.iso = function (z, nb, nf, L) {
    const segs = [];
    const v = (i, j) => z[j * nb + i];
    const ip = (a, b) => (L - a) / (b - a);
    for (let j = 0; j < nf - 1; j++) for (let i = 0; i < nb - 1; i++) {
      const a = v(i, j), b = v(i + 1, j), c = v(i + 1, j + 1), d = v(i, j + 1);
      if (!(isFinite(a) && isFinite(b) && isFinite(c) && isFinite(d))) continue;
      const idx = (a > L ? 1 : 0) | (b > L ? 2 : 0) | (c > L ? 4 : 0) | (d > L ? 8 : 0);
      if (idx === 0 || idx === 15) continue;
      const e = [[i + ip(a, b), j], [i + 1, j + ip(b, c)], [i + ip(d, c), j + 1], [i, j + ip(a, d)]];
      const T = { 1: [[3, 0]], 2: [[0, 1]], 3: [[3, 1]], 4: [[1, 2]], 5: [[3, 0], [1, 2]], 6: [[0, 2]], 7: [[3, 2]], 8: [[2, 3]], 9: [[0, 2]], 10: [[0, 1], [2, 3]], 11: [[1, 2]], 12: [[1, 3]], 13: [[0, 1]], 14: [[0, 3]] }[idx];
      T.forEach(([p, q]) => segs.push([e[p], e[q]]));
    }
    return segs;
  };
})();

/* ---------- a small DPR-aware canvas for concept widgets (colours from the container's --w-* vars) ---------- */
(function () {
  const P3 = window.P3;
  const VARS = { ink: '--w-ink', ink2: '--w-ink2', ink3: '--w-ink3', line: '--w-line', air: '--w-air', hot: '--w-hot', h2: '--w-h2', ker: '--w-ker', ok: '--w-ok', acc: '--accent', bg: '--w-bg', tile: '--w-tile' };
  P3.canvas = function (o) {
    const root = document.createElement('div'); root.className = 'p3cv keep' + (o.cls ? ' ' + o.cls : '');
    const cv = document.createElement('canvas'); cv.setAttribute('role', 'img'); if (o.label) cv.setAttribute('aria-label', o.label); root.appendChild(cv);
    let W = 0, H = 0, dpr = 1, raf = 0, cols = null;
    const col = n => { if (!cols) { const cs = getComputedStyle(root); cols = {}; for (const k in VARS) cols[k] = cs.getPropertyValue(VARS[k]).trim() || '#888'; } return cols[n] || n; };
    function draw() {
      raf = 0; const w = root.clientWidth; if (!w) return;
      const h = Math.round(typeof o.h === 'function' ? o.h(w) : (o.h || 200));
      dpr = Math.min(2, window.devicePixelRatio || 1);
      if (w !== W || h !== H) { W = w; H = h; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; }
      const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      o.draw(g, W, H, col);
    }
    const redraw = () => { if (!raf) raf = requestAnimationFrame(draw); };
    if (window.ResizeObserver) new ResizeObserver(() => { cols = null; redraw(); }).observe(root);
    M12.on && M12.on('theme', () => { cols = null; redraw(); });
    setTimeout(redraw, 0);
    return { el: root, cv, redraw, now: draw, size: () => [W, H] };
  };
  /* text helpers for canvases (never below 14 px) */
  P3.txt = (g, s, x, y, o) => { o = o || {}; g.save(); g.font = `${o.w || 500} ${Math.max(14, o.size || 14)}px ${o.mono ? '"JetBrains Mono", ui-monospace, monospace' : '"Inter Tight", system-ui, sans-serif'}`; g.textAlign = o.align || 'left'; g.textBaseline = o.base || 'middle'; if (o.halo) { g.lineWidth = 4; g.strokeStyle = o.halo; g.lineJoin = 'round'; g.strokeText(s, x, y); } g.fillStyle = o.color || '#fff'; g.fillText(s, x, y); const w = g.measureText(s).width; g.restore(); return w; };
  P3.rr = (g, x, y, w, h, r) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); };
})();
