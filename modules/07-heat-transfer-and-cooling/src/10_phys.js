/* ================================================================
   PHYS: one small set of pure functions drives everything
   (same equations as exercises/h12_blade_cooling_solution.py)
   ================================================================ */
const PHYS = (() => {
  const SIG = 5.67e-8;
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const sstep = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  function air(T) {
    const mu = 1.716e-5 * Math.pow(T / 273.15, 1.5) * (273.15 + 110.4) / (T + 110.4);
    const cp = 1005 + 0.17 * (T - 300);
    const k = mu * cp / 0.70;
    return { mu, cp, k, Pr: 0.70 };
  }
  const rho = (T, p) => p / (287 * T);
  function wallStack(o) {
    const Tg = o.Tg, Tc = o.Tc, eta = o.eta || 0;
    const hc = o.hc > 1e-9 ? o.hc : 1e-9;
    const Taw = Tg - eta * (Tg - Tc);
    const R = [1 / o.hg, (o.t_tbc || 0) / (o.k_tbc || 1), o.t_w / o.k_w, 1 / hc];
    const sR = R[0] + R[1] + R[2] + R[3];
    const q = (Taw - Tc) / sR;
    const T = [Taw]; for (let i = 0; i < 3; i++) T.push(T[i] - q * R[i]); T.push(Tc);
    const drops = R.map(r => q * r);
    return { Taw, R, sR, q, T, drops, eps: (Tg - T[2]) / (Tg - Tc) };
  }
  function channel(mdot, Dh, A, T, E) {
    const a = air(T); const Re = mdot * Dh / (A * a.mu);
    const Nu = 0.023 * Math.pow(Re, 0.8) * Math.pow(0.70, 0.4);
    return { Re, Nu, h: (E || 1) * Nu * a.k / Dh, hs: Nu * a.k / Dh };
  }
  const nuLam = (Re, Pr) => 0.332 * Math.sqrt(Re) * Math.cbrt(Pr);
  const nuLamAvg = (Re, Pr) => 0.664 * Math.sqrt(Re) * Math.cbrt(Pr);
  const nuTurb = (Re, Pr) => 0.0296 * Math.pow(Re, 0.8) * Math.cbrt(Pr);
  const nuCyl = (Re, Pr) => 1.14 * Math.sqrt(Re) * Math.pow(Pr, 0.4);
  const nuDB = (Re, Pr) => 0.023 * Math.pow(Re, 0.8) * Math.pow(Pr, 0.4);
  /* rib friction link (teaching fit): Ef = 2 + 4(E-1), blended to 1 for a smooth channel */
  const ribEf = E => E < 1.25 ? 1 + 8 * (E - 1) : 2 + 4 * (E - 1);
  function passageDp(mdot, Dh, A, E, L, T, p) {
    const a = air(T || 900), r = rho(T || 900, p || 4e6);
    const m = mdot / 4, V = m / (r * A), Re = m * Dh / (A * a.mu);
    const f = ribEf(E) * 0.184 * Math.pow(Re, -0.2);
    return { dp: f * ((L || 0.15) / Dh) * 0.5 * r * V * V, V, Re, f };
  }
  /* film cooling teaching model (shape of Bogard & Thole 2006) */
  function film(xd, M, shaped, DR, Pd) {
    DR = DR || 2; Pd = Pd || 3;
    if (M <= 0 || xd <= 0) return M <= 0 ? 0 : (shaped ? 0.70 : 0.42) * (1 - 0.65 * sstep(0.4, 1.5, (M * M / DR) / (shaped ? 6 : 1)));
    const I = M * M / DR, Ie = shaped ? I / 6 : I;
    const se = Math.PI / (4 * Pd);
    const xi = xd / (M * se);
    const att = Math.min(shaped ? 0.70 : 0.42, 1 / (1 + 0.1 * Math.pow(xi, 0.8)));
    return att * (1 - 0.65 * sstep(0.4, 1.5, Ie));
  }
  const filmI = (M, DR, shaped) => { const I = M * M / (DR || 2); return shaped ? I / 6 : I; };

  /* ---------- the blade network (port of the Python solution) ---------- */
  const BLADE = { Tg_mean: 1900, profile: 0.06, Tc_in: 900, hg: 4500, t_tbc: 150e-6, k_tbc: 1.0, t_w: 1.2e-3, k_w: 22,
    span: 0.050, perim: 0.085, n_ch: 4, Dh: 3.0e-3, A_ch: 12e-6, E_rib: 2.5, AR: 1.2, eta_max: 0.45, m_ref: 0.028 };
  const filmEff = (mdot, p) => mdot > 0 ? p.eta_max * (1 - Math.exp(-mdot / p.m_ref)) : 0;
  const tgProfile = (Tm, z, prof) => Tm * (1 + (prof == null ? 0.06 : prof) * (Math.sin(Math.PI * Math.pow(z, 0.9)) - 0.64));
  function march(mdot, over, N) {
    N = N || 20; const p = Object.assign({}, BLADE, over || {});
    const dA = p.perim * p.span / N, eta = filmEff(mdot, p);
    let Tc = p.Tc_in; const rows = [];
    for (let i = 0; i < N; i++) {
      const z = (i + 0.5) / N, Tg = tgProfile(p.Tg_mean, z, p.profile);
      if (mdot <= 0) { rows.push({ z, Tg, Taw: Tg, Ttbc: Tg, Tmo: Tg, Tmi: Tg, Tc: Tg, q: 0, Re: 0, hc: 0 }); continue; }
      const a = air(Tc);
      const Re = (mdot / p.n_ch) * p.Dh / (p.A_ch * a.mu);
      const Nu = 0.023 * Math.pow(Re, 0.8) * Math.pow(0.70, 0.4) * p.E_rib;
      const hc = Nu * a.k / p.Dh;
      const Taw = Tg - eta * (Tg - Tc);
      const R = 1 / p.hg + p.t_tbc / p.k_tbc + p.t_w / p.k_w + 1 / (hc * p.AR);
      const q = (Taw - Tc) / R;
      const Ttbc = Taw - q / p.hg, Tmo = Ttbc - q * p.t_tbc / p.k_tbc, Tmi = Tmo - q * p.t_w / p.k_w;
      rows.push({ z, Tg, Taw, Ttbc, Tmo, Tmi, Tc, q, Re, hc });
      Tc += q * dA / (mdot * a.cp);
    }
    rows.eta = eta; rows.p = p;
    rows.Tout = mdot > 0 ? rows[N - 1].Tc : p.Tc_in;
    return rows;
  }
  const maxMetal = (mdot, over) => { let m = -1e9; for (const r of march(mdot, over)) if (r.Tmo > m) m = r.Tmo; return m; };
  function requiredFlow(limit, over) {
    let lo = 1e-4, hi = 0.5;
    if (maxMetal(hi, over) > limit) return NaN;
    for (let i = 0; i < 60; i++) { const mid = 0.5 * (lo + hi); if (maxMetal(mid, over) > limit) lo = mid; else hi = mid; }
    return hi;
  }
  function allowableGas(mdot, limit, over) {
    let lo = 1000, hi = 3000;
    for (let i = 0; i < 50; i++) { const mid = 0.5 * (lo + hi); if (maxMetal(mdot, Object.assign({}, over, { Tg_mean: mid })) > limit) hi = mid; else lo = mid; }
    return lo;
  }
  function bladeSummary(mdot, over) {
    const rows = march(mdot, over);
    let hot = rows[0], qmax = 0, qsum = 0; rows.forEach(r => { if (r.Tmo > hot.Tmo) hot = r; if (r.q > qmax) qmax = r.q; qsum += r.q; });
    const p = rows.p, Tin = p.Tc_in;
    const Q = rows.reduce((s, r) => s + r.q * p.perim * p.span / rows.length, 0);
    return { rows, hot, Tmax: hot.Tmo, Tout: rows.Tout, qmax, qmean: qsum / rows.length, eta: rows.eta, Q,
      eps: mdot > 0 ? (hot.Tg - hot.Tmo) / (hot.Tg - Tin) : 0, Re: rows[0].Re, hc: rows[0].hc };
  }

  /* ---------- combustor liner (radiation after Lefebvre; convection/film are teaching fits) ---------- */
  const LINER = { slots: [0.80, 0.20, 1600], effusion: [0.90, 0.12, 4500], tile: [0.92, 0.08, 7000] };
  const epsGas = (PkPa, L, Tg, q, lb) => 1 - Math.exp(-290 * PkPa * L * Math.sqrt((q || 0.06) * (lb || 0.05)) * Math.pow(Tg, -1.5));
  function liner(scheme, f, o) {
    o = Object.assign({ P: 4000, Tg: 2200, T3: 900, L: 1, ew: 0.8 }, o || {});
    const [es, fs, h1] = LINER[scheme];
    const eg = epsGas(o.P, o.L, o.Tg);
    const sc = Math.pow(o.P / 4000, 0.8);
    const hg = 1500 * sc, hc = (1200 + h1 * Math.pow(Math.max(f, 0) / 0.3, 0.8)) * sc;
    const eta = es * (1 - Math.exp(-f / fs)), Taw = o.Tg - eta * (o.Tg - o.T3);
    const R1 = Tw => 0.5 * SIG * (1 + o.ew) * eg * Math.pow(o.Tg, 1.5) * (Math.pow(o.Tg, 2.5) - Math.pow(Tw, 2.5));
    const bal = Tw => R1(Tw) + hg * (Taw - Tw) - hc * (Tw - o.T3) - 0.4 * SIG * (Math.pow(Tw, 4) - Math.pow(o.T3, 4));
    let lo = o.T3, hi = o.Tg;
    for (let i = 0; i < 60; i++) { const m = 0.5 * (lo + hi); if (bal(m) > 0) lo = m; else hi = m; }
    const Tw = 0.5 * (lo + hi);
    return { Tw, eg, R1: R1(Tw), C1: hg * (Taw - Tw), C2: hc * (Tw - o.T3), R2: 0.4 * SIG * (Math.pow(Tw, 4) - Math.pow(o.T3, 4)), eta, Taw, hg, hc };
  }
  function linerNeed(scheme, limit, o) {
    let lo = 0, hi = 1;
    if (liner(scheme, hi, o).Tw > limit) return NaN;
    for (let i = 0; i < 50; i++) { const m = 0.5 * (lo + hi); if (liner(scheme, m, o).Tw > limit) lo = m; else hi = m; }
    return hi;
  }

  /* ---------- secondary air, cavities, exchangers, life ---------- */
  const preswirl = (T0, U, beta, cp) => T0 + U * U * (1 - 2 * beta) / (2 * (cp || 1107));
  function rimEps(ratio, Gc) {
    Gc = Gc || 0.5; if (ratio >= 1) return 1; if (ratio <= 0) return 0;
    const g = e => e / Math.pow(1 + Math.pow(Gc, -2 / 3) * Math.pow(1 - e, 2 / 3), 1.5);
    let lo = 0, hi = 1; for (let i = 0; i < 60; i++) { const m = 0.5 * (lo + hi); if (g(m) < ratio) lo = m; else hi = m; }
    return 0.5 * (lo + hi);
  }
  function discPump(rhoA, Om, b, mu) { const Re = rhoA * Om * b * b / mu; const Cw = 0.219 * Math.pow(Re, 0.8); return { Re, Cw, mdot: Cw * mu * b }; }
  function cavity(rpm, r, dT, L, T, p) {
    const Om = rpm * 2 * Math.PI / 60, a = air(T), rh = rho(T, p), nu = a.mu / rh;
    const g = Om * Om * r, Gr = g * (Math.abs(dT) / T) * L * L * L / (nu * nu), Ra = 0.7 * Gr;
    const NuA = 0.14 * Math.cbrt(Ra), NuR = 0.246 * Math.pow(Ra, 0.228);
    return { Om, g, gs: g / 9.81, Gr, Ra, NuA, NuR, nu, k: a.k, h: dT > 0 ? NuR * a.k / L : 0 };
  }
  function hxEps(NTU, Cr) {
    if (Math.abs(1 - Cr) < 1e-6) return NTU / (1 + NTU);
    const e = Math.exp(-NTU * (1 - Cr)); return (1 - e) / (1 - Cr * e);
  }
  function fohe(mf, Tf, opt) {
    opt = Object.assign({ UA: 1500, mo: 0.6, cpo: 2100, cpf: 2000, Toil: 420 }, opt || {});
    const Cf = mf * opt.cpf, Co = opt.mo * opt.cpo, Cmin = Math.min(Cf, Co), Cmax = Math.max(Cf, Co);
    const eps = hxEps(opt.UA / Cmin, Cmin / Cmax), Q = eps * Cmin * (opt.Toil - Tf);
    return { eps, Q, Tfo: Tf + Q / Cf, Too: opt.Toil - Q / Co, Cmin, Cf, Co };
  }
  /* thermal-management flight phase: solve oil hot temperature for a heat load */
  function flightPhase(mf, Qload, Tfin, Tair, UAair) {
    const Cf = mf * 2000, Co = 0.6 * 2100, Cmin = Math.min(Cf, Co), Cmax = Math.max(Cf, Co);
    const eps = hxEps(1500 / Cmin, Cmin / Cmax), eC = eps * Cmin;
    const Toil = (Qload + eC * Tfin + UAair * Tair) / (eC + UAair);
    const Qf = eC * (Toil - Tfin);
    return { Toil, Tfo: Tfin + Qf / Cf, Tret: Toil - Qload / Co, Qf, Qa: UAair * (Toil - Tair), eps };
  }
  const lumpedTau = (rhoC, t, h) => rhoC * t / h;
  const lmLife = (T, Tref, life) => { const P = (Tref || 1300) * (20 + Math.log10(life || 10000)); return Math.pow(10, P / T - 20); };
  const lifeFactor = T => lmLife(T) / 10000;
  function erfc(x) {
    const s = x < 0 ? -1 : 1; x = Math.abs(x);
    const t = 1 / (1 + 0.3275911 * x);
    const y = t * Math.exp(-x * x) * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
    return s > 0 ? y : 2 - y;
  }
  /* scaled erfc: exp(b^2) erfc(b), stable for large b */
  const erfcx = b => b < 4 ? Math.exp(b * b) * erfc(b) : 1 / (b * Math.sqrt(Math.PI)) * (1 - 1 / (2 * b * b));
  const lcTheta = b => 1 - erfcx(b);
  function lcTime(h, theta, eff) {
    theta = theta == null ? 0.375 : theta; eff = eff || 570;
    let lo = 0, hi = 20; for (let i = 0; i < 60; i++) { const m = 0.5 * (lo + hi); if (lcTheta(m) < theta) lo = m; else hi = m; }
    const b = 0.5 * (lo + hi); return Math.pow(b * eff / h, 2);
  }
  /* kitchen plate truth model */
  function plate(U, thick, black, T0C, TairC) {
    const L = 0.1, nu = 1.6e-5, k = 0.026, Pr = 0.71;
    const Re = U * L / nu;
    const hf = U > 0 ? 0.664 * Math.sqrt(Re) * Math.cbrt(Pr) * k / L : 0;
    const hn = 5, hconv = Math.cbrt(hf * hf * hf + hn * hn * hn);
    const Tm = 273.15 + 0.5 * ((T0C == null ? 60 : T0C) + (TairC == null ? 21.5 : TairC));
    const hrad = 4 * (black ? 0.95 : 0.05) * SIG * Tm * Tm * Tm;
    const h = hconv + hrad;
    return { Re, hf, hconv, hrad, h, tau: 2700 * 900 * thick / h };
  }
  return { SIG, air, rho, wallStack, channel, nuLam, nuLamAvg, nuTurb, nuCyl, nuDB, ribEf, passageDp, film, filmI, BLADE, filmEff, tgProfile,
    march, maxMetal, requiredFlow, allowableGas, bladeSummary, LINER, epsGas, liner, linerNeed, preswirl, rimEps, discPump, cavity,
    hxEps, fohe, flightPhase, lumpedTau, lmLife, lifeFactor, erfc, erfcx, lcTheta, lcTime, plate, sstep };
})();
