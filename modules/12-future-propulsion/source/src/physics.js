/* =====================================================================
   PHYS: the shared physics library (spec §6).
   Every number shown to a learner comes from here. Pure functions, no DOM.
   Runs in the page (window.PHYS, also M12.physics) and in node
   (module.exports) so `node test/physics.test.js` checks the vectors.
   ===================================================================== */
(function (root) {
  'use strict';
  const g = 9.81, gam = 1.4, cp = 1005, R = 287, gamG = 1.333, cpg = 1148;
  const T0 = 218.8, p0 = 23840, rho0 = 0.3796, M0 = 0.78;
  const a0 = Math.sqrt(gam * R * T0);            // 296.5 m/s
  const V0 = M0 * a0;                            // 231.3 m/s
  const q0 = 0.5 * rho0 * V0 * V0;               // ~10,150 Pa
  const Tt0 = T0 * (1 + 0.2 * M0 * M0);          // 245.4 K
  const ram = Math.pow(1 + 0.2 * M0 * M0, 3.5);  // 1.4947
  const C = {
    g, gam, cp, R, gamG, cpg, T0, p0, rho0, M0, a0, V0, q0, Tt0, ram,
    LHV_ker: 43.0e6, LHV_ker_Wh: 11940, rho_ker: 800, LHV_h2: 120e6, LHV_h2_Wh: 33300, rho_lh2: 70.85, latent_h2: 446e3,
    co2PerKg: 3.16, waterPerKgKer: 1.24, waterPerKgH2: 8.94, F: 96485,
    seatFuelPer100km: 2.4, aviationCO2_Mt: 950, jetFuel_Mt: 300
  };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  /* piecewise-linear interpolation in a [[x,y],...] table */
  function interp(tab, x) {
    if (x <= tab[0][0]) return tab[0][1];
    for (let i = 1; i < tab.length; i++) if (x <= tab[i][0]) {
      const a = tab[i - 1], b = tab[i]; return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0]));
    }
    return tab[tab.length - 1][1];
  }

  /* ---------- §6.2 fan stream and propulsive efficiency ---------- */
  function fanStream(FPR, o) {
    o = o || {};
    const open = !!o.open;
    const etaF = o.etaF != null ? o.etaF : (open ? 0.90 : 0.92);
    const piIn = o.piIn != null ? o.piIn : (open ? 1 : 0.997);
    const piD = o.piDuct != null ? o.piDuct : (open ? 1 : 0.985);
    const Ttb = Tt0 * Math.pow(FPR, (gam - 1) / (gam * etaF));
    const pr = ram * piIn * FPR * piD;
    const Vj = pr <= 1 ? 0 : Math.sqrt(2 * cp * Ttb * (1 - Math.pow(1 / pr, (gam - 1) / gam)));
    const etaP = 2 / (1 + Vj / V0);
    return { Vj, Ttb, etaP, wasted: 1 - etaP, pr };
  }
  const etaP = (Vj, V = V0) => 2 / (1 + Vj / V);
  /* the morph table (§5.3): bpr -> display geometry */
  const BPR_TAB = [
    // bpr, FPR, D, Vj, etaP, blades, Utip
    [5, 1.70, 1.67, 366, .775, 22, 450], [8, 1.60, 1.77, 352, .794, 22, 430], [11, 1.50, 1.89, 336, .815, 18, 404],
    [12.5, 1.42, 2.03, 323, .835, 20, 353], [15, 1.36, 2.16, 312, .852, 18, 330], [20, 1.28, 2.40, 296, .877, 16, 300],
    [30, 1.18, 2.75, 279, .907, 14, 270], [45, 1.11, 3.20, 262, .938, 12, 240], [60, 1.07, 3.95, 252, .958, 12, 215],
    [75, 1.05, 4.30, 246, .969, 12, 205]
  ];
  const col = i => BPR_TAB.map(r => [r[0], r[i]]);
  const T_FPR = col(1), T_D = col(2), T_U = col(6);
  /* everything the hook / Scene A needs from one bypass ratio */
  function propulsor(bpr) {
    const FPR = interp(T_FPR, bpr), D = interp(T_D, bpr), Utip = interp(T_U, bpr);
    const open = bpr >= 30;
    const s = fanStream(FPR, { open });
    /* blend the ducted/open stream across 25..30 so there is no jump */
    let Vj = s.Vj;
    if (bpr > 25 && bpr < 30) { const k = smoothstep(25, 30, bpr); Vj = lerp(fanStream(FPR).Vj, fanStream(FPR, { open: true }).Vj, k); }
    const ep = etaP(Vj);
    const rpm = 60 * Utip / (Math.PI * D);
    const ep11 = fanStream(1.5).etaP;
    return {
      bpr, FPR, D, Utip, rpm, Vj, etaP: ep, wasted: 1 - ep, fuel: 100 * ep11 / ep,
      era: bpr < 7 ? '1980s turbofan' : bpr < 10 ? '2000s turbofan' : bpr < 12.5 ? 'Today (direct drive)' : bpr < 15 ? 'Geared fan' : bpr < 20 ? 'Ultra-high bypass' : bpr < 27 ? 'Limit of the duct' : bpr < 40 ? 'Open fan (transition)' : 'Open fan'
    };
  }
  /* §6.2 actuator disc (Froude) */
  function froude(D, T = 20800, q = q0, hub = 0.3) {
    const A = Math.PI / 4 * D * D * (1 - hub * hub);
    const CT = T / (q * A);
    return { A, CT, eta: 2 / (1 + Math.sqrt(1 + CT)), speedup: Math.sqrt(1 + CT) - 1 /* far-wake ΔV/V0 */ };
  }
  /* §6.2 helical tip Mach */
  function tipMach(D, N, M = M0, a = a0) {
    const U = Math.PI * D * N / 60;
    return { U, Mrot: U / a, Mtip: Math.sqrt(M * M + (U / a) * (U / a)) };
  }
  function toneNoise(Mtip, B, Bref = 12) {
    return clamp(55 * Math.log10(Mtip / 1.0) + 10 * Math.log10(Bref / B), -6, 12);
  }

  /* ---------- §6.3 epicyclic gear ---------- */
  function gear(Zs, Zr, type) {
    const Zp = (Zr - Zs) / 2;
    const ratio = type === 'planetary' ? 1 + Zr / Zs : Zr / Zs;
    return { Zs, Zr, Zp, ratio, sameDir: type === 'planetary' };
  }
  /* angular speeds (rad/s, relative) of sun, ring, carrier and planet spin for a given sun speed */
  function gearSpeeds(Zs, Zr, type, ws) {
    const Zp = (Zr - Zs) / 2;
    let wr, wc;
    if (type === 'planetary') { wr = 0; wc = ws / (1 + Zr / Zs); }
    else { wc = 0; wr = -ws * Zs / Zr; }
    /* planet spin about its own pin (in the carrier frame): (ws - wc)·Zs/Zp, opposite sense */
    const wp = -(ws - wc) * Zs / Zp;
    return { ws, wr, wc, wp };
  }
  const gearHeat = (P, eta = 0.995) => P * (1 - eta);

  /* ---------- §6.4 engine + installation model ---------- */
  const ENG_DEF = { Egg: 497e3, f: 0.02055, etaF: 0.92, etaT: 0.92, piDuct: 0.985, kn: 110, mref: 3900, Dref: 1.98, w: 1.5, LD: 17, mMid: 72000, mLand: 64000, R: 3000e3, G: 77.3 };
  function engine(B, FPR, p, installed, opts) {
    p = p ? Object.assign({}, ENG_DEF, p) : ENG_DEF;
    if (installed === undefined) installed = true;
    opts = opts || {};
    const drag = opts.drag !== false, weight = opts.weight !== false;
    const s = fanStream(FPR, { etaF: p.etaF, piDuct: p.piDuct });
    const e = p.Egg - B * cp * (s.Ttb - Tt0) / p.etaT;
    if (e <= V0 * V0 / 2) return null;
    const Vc = Math.sqrt(2 * e), Vb = s.Vj;
    const Fs = (Vc - V0) + B * (Vb - V0);
    if (Fs <= 0) return null;
    const TSFC = p.f / Fs;
    const F0 = p.mMid * g / p.LD / 2;
    let F = F0, D = 0;
    for (let i = 0; i < 60; i++) {
      D = Math.sqrt(F / Fs * (1 + B) / p.G / 0.715);
      let Fn = F0;
      if (installed) {
        if (drag) Fn += p.kn * (D * D - p.Dref * p.Dref);
        if (weight) Fn += p.mref * (Math.pow(D / p.Dref, p.w) - 1) * g / p.LD;
      }
      F = 0.5 * F + 0.5 * Fn;
    }
    const fuel = p.mLand * (Math.exp(p.R * TSFC * 2 * F / (p.mMid * V0)) - 1);
    return { TSFC, tsfcMg: TSFC * 1e6, D, Vc, Vb, F, fuel };
  }
  /* best bypass ratio for a given FPR (grid + golden refine); used by n2 Try it */
  function bestB(FPR, installed, opts, p) {
    let best = null;
    for (let B = 3; B <= 40; B += 0.25) {
      const r = engine(B, FPR, p, installed, opts);
      if (r && (!best || r.fuel < best.r.fuel)) best = { B, r };
    }
    if (!best) return null;
    let a = Math.max(3, best.B - 0.25), b = best.B + 0.25;
    const f = x => { const r = engine(x, FPR, p, installed, opts); return r ? r.fuel : 1e12; };
    for (let i = 0; i < 30; i++) { const m1 = a + (b - a) * 0.382, m2 = a + (b - a) * 0.618; if (f(m1) < f(m2)) b = m2; else a = m1; }
    const B = (a + b) / 2; return { B, r: engine(B, FPR, p, installed, opts) };
  }
  /* seeded random numbers (spec: mulberry32, seed 20261211, Box–Muller) */
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function normals(rng) { let spare = null; return () => { if (spare != null) { const s = spare; spare = null; return s; } let u = 0, v = 0; while (u === 0) u = rng(); v = rng(); const m = Math.sqrt(-2 * Math.log(u)); spare = m * Math.sin(2 * Math.PI * v); return m * Math.cos(2 * Math.PI * v); }; }
  function mcSamples(n = 400, seed = 20261211, sig) {
    sig = Object.assign({ Egg: 0.015, etaF: 0.008, piDuct: 0.004, kn: 0.25, mref: 0.10 }, sig || {});
    const N = normals(mulberry32(seed)), out = [];
    for (let i = 0; i < n; i++) out.push({
      Egg: ENG_DEF.Egg * (1 + sig.Egg * N()), etaF: Math.min(0.95, ENG_DEF.etaF + sig.etaF * N()),
      piDuct: Math.min(0.998, ENG_DEF.piDuct + sig.piDuct * N()), kn: ENG_DEF.kn * Math.exp(sig.kn * N()), mref: ENG_DEF.mref * Math.exp(sig.mref * N())
    });
    return out;
  }
  function mcStats(B, FPR, samples) {
    const v = [];
    for (const s of samples) { const r = engine(B, FPR, s, true); if (r) v.push(r.fuel); }
    if (!v.length) return null;
    v.sort((a, b) => a - b);
    const mu = v.reduce((a, b) => a + b, 0) / v.length;
    const sd = Math.sqrt(v.reduce((a, b) => a + (b - mu) * (b - mu), 0) / Math.max(1, v.length - 1));
    const q = p => { const i = p * (v.length - 1), lo = Math.floor(i), hi = Math.ceil(i); return lerp(v[lo], v[hi], i - lo); };
    return { mean: mu, sd, p10: q(0.1), p90: q(0.9), n: v.length, fails: samples.length - v.length, values: v };
  }

  /* ---------- §6.5 hybrid-electric mission ---------- */
  const HYB_DEF = { OEW0: 11700, MTOW0: 18600, payload: 4750, LD: 16, etaProp: 0.85, PSFC: 0.279, etaE: 0.90, DoD: 0.80, eb: 250, pm: 5, kappa: 0.35, V: 140, grid: 250, rightSize: false };
  function hybrid(phi, eb, Rkm, payload, grid, p) {
    p = Object.assign({}, HYB_DEF, p || {});
    if (eb != null) p.eb = eb; if (payload != null) p.payload = payload; if (grid != null) p.grid = grid;
    let psfc = p.PSFC; if (p.rightSize) psfc *= (1 - 0.3 * Math.min(phi, 0.5));
    const c = psfc / 3.6e6, Rm = 1000 * Rkm, k0 = g * c / (p.etaProp * p.LD);
    const cRes = p.PSFC / 3.6e6, k0r = g * cRes / (p.etaProp * p.LD);
    let M = p.MTOW0, out = null;
    for (let it = 0; it < 400; it++) {
      const k = (1 - phi) * k0;
      const I = k > 1e-12 ? M * (1 - Math.exp(-k * Rm)) / k : M * Rm;
      const fuel = k * I;
      const Eb = phi * g / (p.etaProp * p.LD) * I / p.etaE;
      const mb = Eb / 3600 / (p.eb * p.DoD);
      const Pcr = M * g * p.V / (p.LD * p.etaProp) / 1000;
      const mem = phi * 2.2 * Pcr / p.pm;
      const res = M * (1 - Math.exp(-k0r * 200e3)) + Pcr * 1000 * cRes * 2700;
      const Mn = p.OEW0 + p.kappa * (M - p.MTOW0) + p.payload + fuel + res + mb + mem;
      out = { MTOW: M, fuel, mb, mem, res, EbkWh: Eb / 3.6e6, Pcr, growth: p.kappa * (M - p.MTOW0) };
      if (Math.abs(Mn - M) < 0.01) break;
      M = 0.5 * M + 0.5 * Mn;
      if (M > 60000) return null;
    }
    out.CO2 = 3.16 * out.fuel + out.EbkWh / 0.95 * p.grid / 1000;
    return out;
  }
  function hybridCrossover(phi, eb, payload, p) {
    let prev = null;
    for (let R = 50; R <= 3000; R += 10) {
      const b = hybrid(0, eb, R, payload, 250, p), h = hybrid(phi, eb, R, payload, 250, p);
      if (!h || h.fuel >= b.fuel) {
        if (!h || prev == null) return R;
        /* linear refine between R-10 and R */
        const d1 = prev, d2 = h.fuel - b.fuel; return R - 10 + 10 * (-d1) / (d2 - d1);
      }
      prev = h.fuel - b.fuel;
    }
    return null;
  }

  /* ---------- §6.6 electric machine ---------- */
  const motor = {
    syncRpm: (f, poles) => 120 * f / poles,
    torque: (sigma, d, l) => 2 * sigma * (Math.PI / 4) * d * d * l,
    tipSpeed: (rpm, d) => rpm * 2 * Math.PI / 60 * d / 2,
    loadAngle: load => Math.asin(clamp(load, -1, 1)),
    losses(Prated, T, Trated, N, Nrated) { const cu = 0.018 * Prated * Math.pow(T / Trated, 2), fe = 0.012 * Prated * Math.pow(N / Nrated, 1.5); return { cu, fe, total: cu + fe }; },
    step(o) {
      o = Object.assign({ V: 540, R: 0.01, L: 0.1e-3, k: 0.25, J: 0.5, c: 1e-4, dt: 0.2e-3, T: 1.5 }, o || {});
      let i = 0, w = 0; const out = [];
      const n = Math.round(o.T / o.dt);
      for (let s = 0; s <= n; s++) {
        if (s % 25 === 0) out.push([s * o.dt, w, i]);
        const di = (o.V - o.R * i - o.k * w) / o.L, dw = (o.k * i - o.c * w * w) / o.J;
        i += di * o.dt; w += dw * o.dt;
      }
      const T = o.k * i, P = T * w, Pcu = o.R * i * i;
      return { series: out, w, i, rpm: w * 60 / (2 * Math.PI), torque: T, power: P, copper: Pcu, eta: P / (P + Pcu) };
    },
    backpack: { kerosene: 11940 * 0.35, lh2Fuel: 33300 * 0.35, lh2Tank: 33300 * 0.35 * 0.35, lh2FC: 33300 * 0.50 * 0.35, battery: 200 * 0.90 }
  };

  /* ---------- §6.7 fuel cell ---------- */
  const fuelCell = {
    V: i => 1.229 - 0.030 * Math.log((i + 0.002) / 2.5e-6) - 0.16 * i - 2.0e-5 * Math.exp(4.2 * i),
    eta(i) { return this.V(i) / 1.254; },
    p(i) { return this.V(i) * i; },
    heatPerElec(i) { const v = this.V(i); return (1.254 - v) / v; },
    h2Flow: (Pel, V) => Pel / (V * 2 * C.F) * 2.016e-3,
    radiatorArea: (Q, dT = 50, h = 2000) => Q / (h * dT),
    systemEta(i) { return this.eta(i) * 0.88; }
  };

  /* ---------- §6.8 hydrogen combustion ---------- */
  const SL_H2 = [[0.4, .25], [0.5, .5], [0.6, .85], [0.8, 1.5], [1.0, 2.1], [1.4, 2.8], [1.8, 2.9], [2.5, 2.3]];
  const SL_KER = [[0.6, .12], [0.8, .28], [1.0, .38], [1.4, .25]];
  const flame = {
    SL(fuel, phi, T = 300) { const t = fuel === 'H2' ? SL_H2 : SL_KER; return interp(t, phi) * Math.pow(T / 300, 1.6); },
    gc(fuel, phi, T) { const S = this.SL(fuel, phi, T), al = fuel === 'H2' ? 3.5e-5 : 2.2e-5; return S * S / (10 * al); },
    wallGrad: (U, d) => 8 * U / d,
    flashback(fuel, phi, T, U, d) { return this.wallGrad(U, d) < this.gc(fuel, phi, T); },
    Tad: (fuel, phi) => 800 + (fuel === 'H2' ? 1700 : 1650) * Math.min(phi, 1),
    noxIndex(fuel, phi, tau) { const ref = 1 * Math.exp(-38000 / (800 + 1650)); return 100 * tau * Math.exp(-38000 / this.Tad(fuel, phi)) / ref; },
    swap: { h2PerKer: 43 / 120, waterKer: 1.24, waterH2: 43 / 120 * 8.94 }
  };

  /* ---------- §6.9 detonation ---------- */
  const deton = {
    brayton: tau => 1 - 1 / tau,
    humphrey(tau, dTp = 1200, T1 = 288, gm = 1.4) { const lam = 1 + gm * dTp / (tau * T1); return 1 - gm * (1 / tau) * (Math.pow(lam, 1 / gm) - 1) / (lam - 1); },
    tauOfR: r => Math.pow(r, (gam - 1) / gam),
    cj: (q, gm) => Math.sqrt(2 * (gm * gm - 1) * q),
    freq: (n, D, d) => n * D / (Math.PI * d)
  };

  /* ---------- §6.10 high speed ---------- */
  const hyper = {
    Tt: (M, T = 216.65) => T * (1 + 0.2 * M * M),
    ramIdeal: M => Math.pow(1 + 0.2 * M * M, 3.5),
    recovery: M => M <= 1 ? 1 : M < 5 ? 1 - 0.075 * Math.pow(M - 1, 1.35) : 800 / (Math.pow(M, 4) + 935),
    ramReal(M) { return this.ramIdeal(M) * this.recovery(M); },
    shockBeta(M, delta) {
      const f = b => Math.tan(delta) - 2 / Math.tan(b) * (M * M * Math.sin(b) ** 2 - 1) / (M * M * (gam + Math.cos(2 * b)) + 2);
      let lo = Math.asin(1 / M) + 1e-6, hi = 65 * Math.PI / 180;
      if (f(lo) * f(hi) > 0) return null;
      for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; }
      return (lo + hi) / 2;
    },
    mode: M => M < 2.5 ? 'turbojet' : M < 3.5 ? 'transition' : M < 5.5 ? 'ramjet' : 'scramjet',
    lowerOpen: M => smoothstep(2.3, 3.5, M),
    isp(kind, M) {
      if (kind === 'turbojet') return M <= 3.5 ? lerp(3800, 1800, M / 3.5) : null;
      if (kind === 'ramjet') return M < 1.5 ? null : M <= 3.5 ? lerp(900, 1700, (M - 1.5) / 2) : M <= 6 ? lerp(1700, 1300, (M - 3.5) / 2.5) : null;
      if (kind === 'scramjet') return M < 5 ? null : M <= 10 ? lerp(1400, 900, (M - 5) / 5) : null;
      if (kind === 'rocket') return 330;
      return null;
    }
  };

  /* ---------- §6.11 other small models ---------- */
  function dietPlan(o) {
    o = Object.assign({ g: 0.03, e: 0.015, S: 0.65, L: 0.70, Z: 0.05, E0: 950, efuel: 0 }, o || {});
    const rows = [];
    for (let y = 2025; y <= 2050; y++) {
      const n = y - 2025;
      const base = o.E0 * Math.pow(1 + o.g, n);                  // no action at all
      const eff = o.E0 * Math.pow((1 + o.g) * (1 - o.e), n);       // efficiency only
      const s = y < 2026 ? 0 : lerp(0.008, o.S, (y - 2026) / 24);
      const z = y < 2035 ? 0 : o.Z * (y - 2035) / 15;
      const saf = eff * (1 - s * o.L);
      const rest = saf * (1 - z);
      rows.push({ y, base, eff, saf, rest, s, z });
    }
    const last = rows[rows.length - 1];
    /* SAF tonnage in 2050: fuel = emissions-equivalent of fossil burn / 3.16, share s */
    const fuel2050 = last.eff / 3.16 * (1 - last.z); // Mt of fuel burned
    const safMt = fuel2050 * last.s;
    const twh = safMt * o.efuel * 1e9 * 25 / 1e9; // Mt -> kg (1e9) × 25 kWh/kg -> TWh (/1e9)
    return { rows, E2050: last.rest, traffic: Math.pow(1 + o.g, 25), vsToday: last.rest / o.E0 - 1, safMt, fuel2050, twh };
  }
  /* §6.11 simple / intercooled / recuperated cycle */
  function cycle(r, T4, eic, er, o) {
    o = Object.assign({ T1: 288, etaC: 0.88, etaT: 0.90 }, o || {});
    eic = eic || 0; er = er || 0;
    const ka = 0.2857, kg = 0.25, T1 = o.T1;
    const r1 = Math.sqrt(r), r2 = r / r1;
    const T2 = T1 * (1 + (Math.pow(r1, ka) - 1) / o.etaC), p2 = r1;
    const T2c = T2 - eic * (T2 - T1), p2c = p2 * (eic > 0 ? 0.97 : 1);
    const T3 = T2c * (1 + (Math.pow(r2, ka) - 1) / o.etaC), p3 = p2c * r2;
    const p3r = p3 * (er > 0 ? 0.97 : 1), p4 = p3r * 0.96, p5 = 1 / (er > 0 ? 0.97 : 1);
    const T5 = T4 * (1 - o.etaT * (1 - Math.pow(p5 / p4, kg)));
    const T3r = T3 + er * Math.max(0, T5 - T3);
    const Qrec = cp * (T3r - T3);
    const T6 = T5 - Qrec / cpg;
    const wc = cp * ((T2 - T1) + (T3 - T2c)), wt = cpg * (T4 - T5), q = cpg * (T4 - T3r);
    const s = (T, p) => cp * Math.log(T / T1) - R * Math.log(p / 1);
    const pts = { 1: [T1, 1], 2: [T2, p2], '2c': [T2c, p2c], 3: [T3, p3], '3r': [T3r, p3r], 4: [T4, p4], 5: [T5, p5], 6: [T6, 1] };
    const S = {}; for (const k in pts) S[k] = { T: pts[k][0], p: pts[k][1], s: s(pts[k][0], pts[k][1]) };
    return { T2, T2c, T3, T3r, T5, T6, wc: wc / 1e3, wt: wt / 1e3, wnet: (wt - wc) / 1e3, q: q / 1e3, eta: (wt - wc) / q, Qrec: Qrec / 1e3, exhaustLoss: 1 - (wt - wc) / q, pts: S, r1, r2 };
  }
  const cycleIdeal = { simple: r => 1 - Math.pow(r, -0.2857), recup: (r, T1 = 288, T4 = 1700) => 1 - (T1 / T4) * Math.pow(r, 0.2857) };
  function lh2Tank(Ekg_ker, dt, k, t, etaG) {
    const E = Ekg_ker * 43; const mH2 = E / 120; const V = mH2 / 70.85;
    const L = V / (Math.PI * dt * dt / 4), A = Math.PI * dt * L + Math.PI * dt * dt / 2;
    const Q = k * A * (288 - 20) / t, md = Q / 446000;
    return { mH2, V, Vker: Ekg_ker / 800, L, A, Q, kgph: md * 3600, pctDay: md * 86400 / mH2 * 100, mTank: etaG ? mH2 * (1 / etaG - 1) : null };
  }
  const distProp = {
    dN: (N, bw = 24) => Math.min(3.9, 0.92 * bw / N),
    froude(N) { const d = this.dN(N), A = N * Math.PI / 4 * d * d, q = 0.5 * 0.55 * 140 * 140, T = 2 * 9300, CT = T / (q * A); return { d, A, CT, eta: 2 / (1 + Math.sqrt(1 + CT)) }; },
    blown(N, CLmax = 1.0, VjV = 1.6) { const fb = N >= 8 ? 0.8 : 0.8 * N / 10; return CLmax * (1 + fb * (VjV * VjV - 1)); },
    bli: (Vin, dV = 60) => 0.5 * ((Vin + dV) ** 2 - Vin * Vin)
  };
  const efuel = { kWhPerKg: 25, worldTWh: 30000 };

  /* ---------- §6.12 self-test ---------- */
  function selfTest() {
    const res = [];
    const T = (name, got, want, tol) => { const ok = got != null && isFinite(got) && Math.abs(got - want) <= Math.abs(want) * tol + 1e-12; res.push({ name, got: got == null ? null : +(+got).toPrecision(5), want, ok }); };
    T('V0', V0, 231.3, .002); T('q0', q0, 10150, .003); T('Tt0', Tt0, 245.4, .002); T('ram', ram, 1.4947, .001);
    [[1.50, 336.1, .815], [1.36, 311.9, .852], [1.70, 365.7, .775]].forEach(([f, v, e]) => { const s = fanStream(f); T('fan Vj FPR ' + f, s.Vj, v, .005); T('fan ηp FPR ' + f, s.etaP, e, .005); });
    { const s = fanStream(1.07, { open: true }); T('open Vj 1.07', s.Vj, 251.6, .005); T('open ηp 1.07', s.etaP, .958, .005); }
    [[2, .717, .866], [3, .319, .931], [4, .179, .959]].forEach(([D, ct, e]) => { const f = froude(D); T('Froude CT D' + D, f.CT, ct, .01); T('Froude η D' + D, f.eta, e, .005); });
    { const t = tipMach(4, 1000); T('tip U 4m 1000', t.U, 209, .01); T('tip M 4m 1000', t.Mtip, 1.05, .01); T('tip M 4m 1100', tipMach(4, 1100).Mtip, 1.10, .01); }
    T('rpm bpr 11', propulsor(11).rpm, 4100, .03); T('rpm bpr 12.5', propulsor(12.5).rpm, 3300, .03); T('rpm bpr 60', propulsor(60).rpm, 1040, .03);
    T('star ratio', gear(32, 98, 'star').ratio, 3.06, .005); T('planetary ratio', gear(32, 98, 'planetary').ratio, 4.06, .005);
    T('gear heat 22MW', gearHeat(22e6), 110e3, .005); T('gear heat 64MW', gearHeat(64e6), 320e3, .005);
    [[5, 1.70, 17.75, 1.35, 717, 8534, 9095], [11, 1.50, 14.98, 1.80, 450, 7448, 7595], [12.5, 1.42, 14.86, 1.91, 472, 7469, 7528], [13.25, 1.44, 14.65, 1.95, 377, 7396, 7419], [15, 1.36, 14.56, 2.07, 434, 7445, 7369], [20, 1.28, 14.24, 2.39, 374, 7537, 7196], [28.5, 1.20, 14.10, 2.90, 322, 7940, 7125]].forEach(([B, F, ts, D, vc, fu, fu0]) => {
      const r = engine(B, F), u = engine(B, F, null, false);
      T(`engine ${B}/${F} TSFC`, r && r.tsfcMg, ts, .005); T(`engine ${B}/${F} D`, r && r.D, D, .006); T(`engine ${B}/${F} Vc`, r && r.Vc, vc, .005); T(`engine ${B}/${F} fuel`, r && r.fuel, fu, .005); T(`engine ${B}/${F} fuel uninst`, u && u.fuel, fu0, .005);
    });
    [[.2, 250, 400, 4750, 250, 16688, 369.0, 19766, 350.5, 1745], [.2, 250, 600, 4750, 250, 16998, 560.7, 22060, 584.1, 2908], [.2, 250, 1000, 4750, 250, 17644, 959.3, 28612, 1251, 6230], [.5, 250, 400, 4750, 250, 16688, 369.0, 27381, 304.4, 6062], [.2, 500, 800, 4750, 250, 17317, 757.4, 20443, 718.5, 1788], [.3, 400, 600, 4000, 50, 15716, 518.4, 20090, 466.2, 2487], [1, 250, 300, 4750, 250, 16536, 275.0, 41526, 0, 13867]].forEach(a => {
      const [phi, eb, Rk, pay, gr, bM, bF, hM, hF, hB] = a; const b = hybrid(0, eb, Rk, pay, gr), h = hybrid(phi, eb, Rk, pay, gr); const tag = `hybrid φ${phi} ${eb}Wh/kg ${Rk}km`;
      T(tag + ' base MTOW', b.MTOW, bM, .005); T(tag + ' base fuel', b.fuel, bF, .005); T(tag + ' MTOW', h && h.MTOW, hM, .005); if (hF) T(tag + ' fuel', h && h.fuel, hF, .005); T(tag + ' battery', h && h.mb, hB, .005);
    });
    res.push({ name: 'hybrid φ1 500km no solution', got: hybrid(1, 250, 500, 4750, 250) === null, want: true, ok: hybrid(1, 250, 500, 4750, 250) === null });
    T('crossover φ0.2 250Wh/kg', hybridCrossover(0.2, 250, 4750), 520, .03); T('crossover φ0.2 500Wh/kg', hybridCrossover(0.2, 500, 4750), 1030, .03);
    { const m = motor.step(); T('motor ω', m.w, 2090, .01); T('motor i', m.i, 1747, .01); T('motor torque', m.torque, 436.8, .01); T('motor power', m.power, 913e3, .01); T('motor η', m.eta, .968, .005); }
    [[.2, .858], [.6, .761], [1.0, .681], [1.4, .601], [1.8, .498]].forEach(([i, v]) => T('FC V(' + i + ')', fuelCell.V(i), v, .01));
    T('FC η(0.6)', fuelCell.eta(.6), .607, .01); T('FC heat/elec(1.0)', fuelCell.heatPerElec(1), .84, .015); T('FC p(1.8)', fuelCell.p(1.8), .896, .01);
    T('FC H2 1MW 0.7V g/s', fuelCell.h2Flow(1e6, .7) * 1000, 14.9, .01); T('FC radiator 1MW', fuelCell.radiatorArea(1e6), 10, .01);
    T('SL H2 φ1 800K', flame.SL('H2', 1, 800), 10.1, .01); T('gc H2 φ1 300K', flame.gc('H2', 1, 300), 12600, .01); T('gc H2 φ1 800K', flame.gc('H2', 1, 800), 291000, .01); T('gc ker φ1 800K', flame.gc('kerosene', 1, 800), 15200, .01);
    res.push({ name: 'flashback H2 800K d8 U60', got: flame.flashback('H2', 1, 800, 60, .008), want: true, ok: flame.flashback('H2', 1, 800, 60, .008) === true });
    T('NOx ker φ1', flame.noxIndex('kerosene', 1, 1), 100, .001);
    [[1.5, .333, .494], [2.0, .5, .604], [2.5, .6, .673], [3.0, .667, .721]].forEach(([t, b, h]) => { T('Brayton τ' + t, deton.brayton(t), b, .005); T('Humphrey τ' + t, deton.humphrey(t), h, .005); });
    T('CJ formula H2', deton.cj(3.4e6, 1.2), 1730, .01); T('RDE freq', deton.freq(1, 1970, .15), 4180, .01);
    [[2, 390, 7.8, .925], [3, 607, 36.7, .809], [5, 1300, 529, .513], [8, 2990, 9763, .159]].forEach(([M, tt, pr, rc]) => { T('Tt M' + M, hyper.Tt(M), tt, .005); T('ram M' + M, hyper.ramIdeal(M), pr, .01); T('recovery M' + M, hyper.recovery(M), rc, .005); });
    { const d = dietPlan({ S: 0, Z: 0 }); T('diet no fuels 2050', d.E2050, 1363, .005); T('diet default 2050', dietPlan().E2050, 706, .005); T('traffic ×', d.traffic, 2.09, .005); }
    [[30, 0, 0, .448, 440], [30, .7, 0, .424, 537], [12, 0, 0, .372, null], [12, 0, .8, .503, null], [12, .7, .8, .532, 480], [30, 0, .8, .436, null]].forEach(([r, i, e, eta, w]) => { const c = cycle(r, 1700, i, e); T(`cycle r${r} ic${i} rc${e} η`, c.eta, eta, .006); if (w) T(`cycle r${r} ic${i} rc${e} w`, c.wnet, w, .01); });
    T('cycle r30 T3', cycle(30, 1700).T3, 843, .005); T('cycle r30 T5', cycle(30, 1700).T5, 830, .005); T('cycle r12 rc T3', cycle(12, 1700, 0, .8).T3, 634, .005); T('cycle r12 rc T5', cycle(12, 1700, 0, .8).T5, 1013, .005);
    T('cycle r60 simple', cycle(60, 1700).eta, .477, .006); T('cycle r8 recup', cycle(8, 1700, 0, .8).eta, .510, .006);
    { const t = lh2Tank(15000, 3.6, .02, .15, .35); T('LH2 mass', t.mH2, 5375, .005); T('LH2 vol', t.V, 75.9, .005); T('LH2 L', t.L, 7.45, .01); T('LH2 A', t.A, 105, .01); T('LH2 foam Q', t.Q, 3750, .02); T('LH2 tank mass', t.mTank, 9980, .01); }
    T('BLI free stream W per kg/s', distProp.bli(231.3), 15660, .01); T('BLI wake', distProp.bli(196.6), 13596, .01);
    return { pass: res.filter(r => r.ok).length, fail: res.filter(r => !r.ok), total: res.length, all: res };
  }

  const PHYS = { C, clamp, lerp, smoothstep, interp, fanStream, etaP, propulsor, BPR_TAB, froude, tipMach, toneNoise, gear, gearSpeeds, gearHeat, ENG_DEF, engine, bestB, mulberry32, normals, mcSamples, mcStats, HYB_DEF, hybrid, hybridCrossover, motor, fuelCell, flame, deton, hyper, dietPlan, cycle, cycleIdeal, lh2Tank, distProp, efuel, selfTest };
  root.PHYS = PHYS;
  if (typeof module !== 'undefined' && module.exports) module.exports = PHYS;
})(typeof window !== 'undefined' ? window : globalThis);
