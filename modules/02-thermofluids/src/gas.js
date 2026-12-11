/* gas.js: TF.gas, TF.atm, TF.mu, TF.nasa, TF.bl, TF.foil, TF.cascade, TF.q1d, TF.cycle.
   Normative code copied verbatim from DESIGN.md section 6 (6.1 and 6.2). Do not change behaviour. */
/* TF.gas — normative reference implementation (perfect gas, default gamma 1.4). Angles in radians. */
(function (TF) {
  const G = 1.4, sq = Math.sqrt, ln = Math.log, pow = Math.pow;
  function bisect(f, a, b, n) { let fa = f(a); for (let i = 0; i < (n || 80); i++) { const m = 0.5 * (a + b), fm = f(m); if ((fm > 0) === (fa > 0)) { a = m; fa = fm; } else b = m; } return 0.5 * (a + b); }
  const gas = {
    G, R: 287.05, bisect,
    a: (T, g = G, R = 287.05) => sq(g * R * T),
    // isentropic ratios (static/total)
    T_T0: (M, g = G) => 1 / (1 + 0.5 * (g - 1) * M * M),
    p_p0: (M, g = G) => pow(1 + 0.5 * (g - 1) * M * M, -g / (g - 1)),
    rho_rho0: (M, g = G) => pow(1 + 0.5 * (g - 1) * M * M, -1 / (g - 1)),
    A_Astar: (M, g = G) => (1 / M) * pow((2 / (g + 1)) * (1 + 0.5 * (g - 1) * M * M), (g + 1) / (2 * (g - 1))),
    M_from_A: (ar, supersonic, g = G) => ar <= 1 ? 1 : supersonic ? bisect(M => gas.A_Astar(M, g) - ar, 1, 60) : bisect(M => gas.A_Astar(M, g) - ar, 1e-6, 1),
    M_from_p: (p_p0, g = G) => sq((2 / (g - 1)) * (pow(p_p0, -(g - 1) / g) - 1)),
    // mass flow per unit area: mdot/A = p0/sqrt(T0) * flowFn(M)   [SI, R in J/kg/K]
    flowFn: (M, g = G, R = 287.05) => sq(g / R) * M * pow(1 + 0.5 * (g - 1) * M * M, -(g + 1) / (2 * (g - 1))),
    // normal shock
    shock(M1, g = G) {
      const m2 = M1 * M1, p = 1 + (2 * g / (g + 1)) * (m2 - 1), r = (g + 1) * m2 / ((g - 1) * m2 + 2);
      return { M2: sq((1 + 0.5 * (g - 1) * m2) / (g * m2 - 0.5 * (g - 1))), p: p, rho: r, T: p / r, p0: pow(r, g / (g - 1)) * pow(1 / p, 1 / (g - 1)), ds_R: -ln(pow(r, g / (g - 1)) * pow(1 / p, 1 / (g - 1))) };
    },
    // oblique shock
    theta: (M, beta, g = G) => Math.atan(2 / Math.tan(beta) * (M * M * Math.sin(beta) ** 2 - 1) / (M * M * (g + Math.cos(2 * beta)) + 2)),
    thetaMax(M, g = G) { const mu = Math.asin(1 / M); let lo = mu, hi = Math.PI / 2; for (let i = 0; i < 80; i++) { const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3; if (gas.theta(M, a, g) < gas.theta(M, b, g)) lo = a; else hi = b; } const beta = 0.5 * (lo + hi); return { theta: gas.theta(M, beta, g), beta }; },
    beta(M, theta, strong, g = G) { const mx = gas.thetaMax(M, g); if (theta > mx.theta) return NaN; const mu = Math.asin(1 / M); return strong ? bisect(b => gas.theta(M, b, g) - theta, mx.beta, Math.PI / 2) : bisect(b => gas.theta(M, b, g) - theta, mu + 1e-9, mx.beta); },
    oblique(M1, theta, strong, g = G) { const beta = gas.beta(M1, theta, strong, g); if (isNaN(beta)) return null; const s = gas.shock(M1 * Math.sin(beta), g); return { beta, Mn1: M1 * Math.sin(beta), M2: s.M2 / Math.sin(beta - theta), p: s.p, rho: s.rho, T: s.T, p0: s.p0 }; },
    // Prandtl-Meyer
    nu: (M, g = G) => sq((g + 1) / (g - 1)) * Math.atan(sq((g - 1) / (g + 1) * (M * M - 1))) - Math.atan(sq(M * M - 1)),
    M_from_nu: (nu, g = G) => bisect(M => gas.nu(M, g) - nu, 1, 50),
    // Fanno (f = Fanning friction factor; 4fL*/D)
    fanno(M, g = G) { const m2 = M * M, k = 2 + (g - 1) * m2; return { fLD: (1 - m2) / (g * m2) + (g + 1) / (2 * g) * ln((g + 1) * m2 / k), T: (g + 1) / k, p: (1 / M) * sq((g + 1) / k), p0: (1 / M) * pow(k / (g + 1), (g + 1) / (2 * (g - 1))), s_R: ln(M * pow((g + 1) / k, (g + 1) / (2 * (g - 1)))) }; },
    M_from_fLD: (fLD, supersonic, g = G) => supersonic ? bisect(M => gas.fanno(M, g).fLD - fLD, 1, 60) : bisect(M => gas.fanno(M, g).fLD - fLD, 1e-3, 1),
    // Rayleigh
    rayleigh(M, g = G) { const m2 = M * M, d = 1 + g * m2; return { T0: 2 * (g + 1) * m2 * (1 + 0.5 * (g - 1) * m2) / (d * d), T: pow((1 + g) * M / d, 2), p: (1 + g) / d, p0: (1 + g) / d * pow((2 + (g - 1) * m2) / (g + 1), g / (g - 1)), s_cp: ln(m2 * pow((g + 1) / d, (g + 1) / g)) }; },
    M_from_T0(T0r, supersonic, g = G) { return T0r >= 1 ? 1 : supersonic ? bisect(M => gas.rayleigh(M, g).T0 - T0r, 1, 60) : bisect(M => gas.rayleigh(M, g).T0 - T0r, 1e-4, 1); },
    // C-D nozzle: ar = Ae/At, pb = back pressure / upstream total pressure
    nozzle(ar, pb, g = G) {
      const Msub = gas.M_from_A(ar, false, g), Me = gas.M_from_A(ar, true, g);
      const pb1 = gas.p_p0(Msub, g), pb3 = gas.p_p0(Me, g), pb2 = pb3 * gas.shock(Me, g).p;
      const out = { pb1, pb2, pb3, Me_design: Me, choked: pb < pb1 };
      if (pb >= pb1) { // fully subsonic (venturi)
        const Mx = gas.M_from_p(Math.min(pb, 1), g); out.regime = 'subsonic'; out.Me = Mx; out.Astar_At = 1 / (gas.A_Astar(Math.max(Mx, 1e-9), g) / ar); out.mdot = out.Astar_At; return out;
      }
      out.mdot = 1; out.Astar_At = 1;
      if (pb > pb2) { // normal shock inside the diverging part
        const K = pow(2 / (g + 1), (g + 1) / (g - 1)) / (pb * ar * pb * ar);
        const MeS = sq(-1 / (g - 1) + sq(1 / ((g - 1) * (g - 1)) + 2 / (g - 1) * K));
        const p0r = pb / gas.p_p0(MeS, g), M1 = bisect(M => gas.shock(M, g).p0 - p0r, 1, Me);
        out.regime = 'shock-inside'; out.Me = MeS; out.p0r = p0r; out.Mshock = M1; out.As_At = gas.A_Astar(M1, g); return out;
      }
      out.Me = Me; out.pe = pb3;
      if (pb > pb3 * 1.0005) { out.regime = 'overexpanded'; const Mn = sq(1 + (g + 1) / (2 * g) * (pb / pb3 - 1)); out.beta = Math.asin(Math.min(1, Mn / Me)); out.Mj = gas.M_from_p(pb, g); return out; }
      if (pb >= pb3 * 0.9995) { out.regime = 'design'; out.Mj = Me; return out; }
      out.regime = 'underexpanded'; out.Mj = gas.M_from_p(pb, g); out.turn = gas.nu(out.Mj, g) - gas.nu(Me, g); return out;
    },
    // distribution along a nozzle: areaFn(x) gives A/At on [x0,x1], throat at xt. Returns arrays M, p (p/p01), T (T/T0).
    nozzleProfile(areaFn, xs, xt, pb, g = G) {
      const ar = areaFn(xs[xs.length - 1]), st = gas.nozzle(ar, pb, g), M = [], p = [], T = [];
      xs.forEach(x => {
        const a = areaFn(x); let m, p0 = 1;
        if (st.regime === 'subsonic') m = gas.M_from_A(a / st.Astar_At, false, g);
        else if (x <= xt) m = gas.M_from_A(a, false, g);
        else if (st.regime === 'shock-inside') { if (a < st.As_At) m = gas.M_from_A(a, true, g); else { p0 = st.p0r; m = gas.M_from_A(a * st.p0r, false, g); } }
        else m = gas.M_from_A(a, true, g);
        M.push(m); p.push(p0 * gas.p_p0(m, g)); T.push(gas.T_T0(m, g));
      });
      return { M, p, T, state: st };
    }
  };
  // ISA atmosphere to 20 km: returns {T [K], p [Pa], rho, a}
  TF.atm = h => { const T = h < 11000 ? 288.15 - 0.0065 * h : 216.65, p = h < 11000 ? 101325 * pow(T / 288.15, 5.25588) : 22632.1 * Math.exp(-(h - 11000) / 6341.62); return { T, p, rho: p / (287.05 * T), a: sq(1.4 * 287.05 * T) }; };
  TF.mu = T => 1.458e-6 * pow(T, 1.5) / (T + 110.4); // Sutherland, air, Pa s
  // NASA 7-coefficient polynomials (GRI-Mech 3.0 thermo data): [W g/mol, Tmid, low[5], high[5]]
  const SP = {
    N2: [28.0134, 1000, [3.298677, 1.4082404e-3, -3.963222e-6, 5.641515e-9, -2.444854e-12], [2.92664, 1.4879768e-3, -5.68476e-7, 1.0097038e-10, -6.753351e-15]],
    O2: [31.9988, 1000, [3.78245636, -2.99673416e-3, 9.84730201e-6, -9.68129509e-9, 3.24372837e-12], [3.28253784, 1.48308754e-3, -7.57966669e-7, 2.09470555e-10, -2.16717794e-14]],
    AR: [39.948, 1000, [2.5, 0, 0, 0, 0], [2.5, 0, 0, 0, 0]],
    CO2: [44.0095, 1000, [2.35677352, 8.98459677e-3, -7.12356269e-6, 2.45919022e-9, -1.43699548e-13], [3.85746029, 4.41437026e-3, -2.21481404e-6, 5.23490188e-10, -4.72084164e-14]],
    H2O: [18.01528, 1000, [4.19864056, -2.0364341e-3, 6.52040211e-6, -5.48797062e-9, 1.77197817e-12], [3.03399249, 2.17691804e-3, -1.64072518e-7, -9.7041987e-11, 1.68200992e-14]]
  };
  const RU = 8.314462618;
  TF.nasa = {
    SP, AIR: { N2: 0.7808, O2: 0.2095, AR: 0.0097 },
    cpR: (sp, T) => { const s = SP[sp], a = T < s[1] ? s[2] : s[3]; return a[0] + T * (a[1] + T * (a[2] + T * (a[3] + T * a[4]))); },
    // mole fractions X -> {cp, R [J/kg/K], gamma, W}
    mix(X, T) { let W = 0, c = 0; for (const k in X) { W += X[k] * SP[k][0]; c += X[k] * TF.nasa.cpR(k, T); } const R = RU / W * 1000, cp = c * RU / W * 1000; return { cp, R, gamma: cp / (cp - R), W }; },
    // lean kerosene (C12H23) products at equivalence ratio phi <= 1, complete combustion: {X, far}
    products(phi) { const o = 17.75 / phi, n = o * 0.7808 / 0.2095, ar = o * 0.0097 / 0.2095, m = { CO2: 12, H2O: 11.5, O2: o - 17.75, N2: n, AR: ar }; let t = 0; for (const k in m) t += m[k]; const X = {}; for (const k in m) X[k] = m[k] / t; return { X, far: 167.315 / (o * 31.9988 + n * 28.0134 + ar * 39.948) }; },
    dh(X, T1, T2, n = 400) { let s = 0; const d = (T2 - T1) / n; for (let i = 0; i < n; i++) s += TF.nasa.mix(X, T1 + (i + 0.5) * d).cp * d; return s; }
  };
  TF.gas = gas;
})(typeof window !== 'undefined' ? (window.TF = window.TF || {}) : (globalThis.TF = globalThis.TF || {}));
/* TF.bl, TF.foil, TF.cascade, TF.q1d, TF.cycle — normative reference implementations. */
(function (TF) {
  const sq = Math.sqrt, ln = Math.log, pow = Math.pow, PI = Math.PI;
  // ---------- boundary layers ----------
  TF.bl = {
    lam: (x, U, nu) => { const r = sq(U * x / nu); return { Re: r * r, d99: 5.0 * x / r, dstar: 1.7208 * x / r, theta: 0.664 * x / r, cf: 0.664 / r, H: 2.59 }; },
    turb: (x, U, nu) => { const Re = U * x / nu, d = 0.37 * x / pow(Re, 0.2); return { Re, d99: d, dstar: d / 8, theta: 7 * d / 72, cf: 0.0592 / pow(Re, 0.2), H: 9 / 7 }; },
    // Thwaites' method. xs: stations (m), Ue: edge speed at each (m/s). Returns arrays and the separation index (or -1).
    thwaites(xs, Ue, nu) {
      const n = xs.length, theta = [0], lam = [0], H = [2.61], cf = [0]; let I = 0, sep = -1;
      for (let i = 1; i < n; i++) {
        const dx = xs[i] - xs[i - 1]; I += 0.5 * (pow(Ue[i], 5) + pow(Ue[i - 1], 5)) * dx;
        const t2 = 0.45 * nu * I / pow(Ue[i], 6), dU = (Ue[Math.min(i + 1, n - 1)] - Ue[i - 1]) / (xs[Math.min(i + 1, n - 1)] - xs[i - 1]);
        const l = Math.max(-0.1, Math.min(0.1, t2 * dU / nu));
        theta.push(sq(t2)); lam.push(l);
        H.push(l >= 0 ? 2.61 - 3.75 * l + 5.24 * l * l : 2.088 + 0.0731 / (l + 0.14));
        const S = l >= 0 ? 0.22 + 1.57 * l - 1.8 * l * l : 0.22 + 1.402 * l + 0.018 * l / (l + 0.107);
        cf.push(2 * nu * S / (Ue[i] * sq(t2)));
        if (sep < 0 && l <= -0.09) sep = i;
      }
      return { theta, lam, H, cf, sep };
    },
    // March a boundary layer along a wall. xs (m), Ue (m/s) arrays; opts.trip = 'auto' | 'laminar' | 'turbulent' | x position (m).
    // Laminar by Thwaites; transition at Re_x = 5e5 ('auto'); turbulent by the momentum-integral equation with H = 1.4 and
    // cf = 0.0251 Re_theta^-1/4 (the 1/7-power law); turbulent separation by Buri's criterion (theta/Ue)(dUe/dx) Re_theta^1/4 < -0.06.
    // Returns per-station arrays: state (0 laminar, 1 turbulent, 2 separated), theta, delta, H, cf, lam, plus xTrans and xSep (or null).
    march(xs, Ue, nu, opts = {}) {
      const n = xs.length, L = TF.bl.thwaites(xs, Ue, nu), trip = opts.trip === undefined ? 'auto' : opts.trip;
      const out = { state: [], theta: [], delta: [], H: [], cf: [], lam: L.lam, xTrans: null, xSep: null }; let turb = false, sep = false, th = 0;
      for (let i = 0; i < n; i++) {
        const dU = i === 0 ? 0 : (Ue[Math.min(i + 1, n - 1)] - Ue[i - 1]) / (xs[Math.min(i + 1, n - 1)] - xs[i - 1]);
        if (!turb && !sep && i > 0) {
          const want = trip === 'turbulent' ? xs[i] > 0.02 * xs[n - 1] : trip === 'laminar' ? false : trip === 'auto' ? Ue[i] * xs[i] / nu > 5e5 : xs[i] >= trip;
          if (want) { turb = true; th = L.theta[i]; out.xTrans = xs[i]; }
          else if (L.sep >= 0 && i >= L.sep) { sep = true; out.xSep = xs[i]; }
        }
        if (sep) { const j = out.theta.length - 1; out.state.push(2); out.theta.push(out.theta[j]); out.delta.push(out.delta[j] + 0.25 * (xs[i] - xs[i - 1])); out.H.push(4); out.cf.push(0); continue; }
        if (!turb) { out.state.push(0); out.theta.push(L.theta[i]); out.delta.push(L.theta[i] * 7.53); out.H.push(L.H[i]); out.cf.push(L.cf[i]); continue; }
        const dx = xs[i] - xs[i - 1], Rt = Math.max(Ue[i] * th / nu, 1), cf = 0.0251 / pow(Rt, 0.25);
        if (out.xTrans !== xs[i]) th += dx * (cf / 2 - 3.4 * th / Ue[i] * dU);
        if (th / Ue[i] * dU * pow(Rt, 0.25) < -0.06) { sep = true; out.xSep = xs[i]; }
        out.state.push(sep ? 2 : 1); out.theta.push(th); out.delta.push(th * 72 / 7); out.H.push(sep ? 2.8 : 1.4); out.cf.push(sep ? 0 : cf);
      }
      return out;
    },
    // laminar profile shape u/U at eta = y/delta, from Thwaites lambda (Pohlhausen quartic, Lambda scaled so that lambda = -0.09 gives zero wall shear)
    lamProfile: (eta, lam) => { if (eta >= 1) return 1; const L = Math.max(-12, Math.min(12, lam / 0.09 * 12)); return 2 * eta - 2 * pow(eta, 3) + pow(eta, 4) + L / 6 * eta * pow(1 - eta, 3); },
    turbProfile: eta => eta >= 1 ? 1 : pow(Math.max(eta, 0), 1 / 7),
    // law of the wall (Spalding's single formula, kappa = 0.41, B = 5.0): returns u+ for a given y+
    uplus(yp) { const k = 0.41, B = 5.0, f = u => u + Math.exp(-k * B) * (Math.exp(k * u) - 1 - k * u - pow(k * u, 2) / 2 - pow(k * u, 3) / 6) - yp; return TF.gas.bisect(f, 0, Math.max(30, yp)); }
  };
  // ---------- Joukowski airfoil (exact potential flow) ----------
  // e: thickness parameter (0.02..0.15), k: camber parameter (0..0.2), alpha in radians. Unit free-stream speed.
  TF.foil = {
    setup(e, k) { const cx = -e, cy = k, a = Math.hypot(1 + e, k), beta = Math.asin(k / a); return { cx, cy, a, beta }; },
    // complex velocity (u, v) at a point zeta=(X,Y) of the circle plane, mapped to the airfoil plane
    vel(f, alpha, X, Y) {
      const G = 4 * PI * f.a * Math.sin(alpha + f.beta), dx = X - f.cx, dy = Y - f.cy, r2 = dx * dx + dy * dy;
      // W = e^{-i al} - e^{i al} a^2/(d^2) + i G/(2 pi d)
      const ca = Math.cos(alpha), sa = Math.sin(alpha), d2r = dx * dx - dy * dy, d2i = 2 * dx * dy, m4 = r2 * r2, a2 = f.a * f.a;
      let wr = ca - a2 * (ca * d2r + sa * d2i) / m4 + (G / (2 * PI)) * dy / r2;
      let wi = -sa - a2 * (sa * d2r - ca * d2i) / m4 + (G / (2 * PI)) * dx / r2;
      // divide by dz/dzeta = 1 - 1/zeta^2
      const z2r = X * X - Y * Y, z2i = 2 * X * Y, zm = z2r * z2r + z2i * z2i, qr = 1 - z2r / zm, qi = z2i / zm, qm = qr * qr + qi * qi;
      const ur = (wr * qr + wi * qi) / qm, ui = (wi * qr - wr * qi) / qm;
      return { u: ur, v: -ui };            // W = u - i v
    },
    map: (X, Y) => { const m = X * X + Y * Y; return [X + X / m, Y - Y / m]; },
    // illustrative stall model shared by the stage and the widget: the section stalls when the inviscid lift coefficient passes clMax
    clMax: k => 1.4 + 3 * k,
    alphaStall(e, k) { const f = TF.foil.setup(e, k), chord = TF.foil.surface(e, k, 0, 90).chord; return Math.asin(Math.min(1, TF.foil.clMax(k) * chord / (8 * PI * f.a))) - f.beta; },
    // surface: n points round the circle from the trailing edge. Returns x, y (airfoil plane), cp, and chord-normalised xc.
    surface(e, k, alpha, n = 180) {
      const f = TF.foil.setup(e, k), pts = []; let xmin = 1e9, xmax = -1e9;
      for (let i = 0; i < n; i++) {
        const th = -f.beta + 2 * PI * (i + 0.5) / n, X = f.cx + f.a * Math.cos(th), Y = f.cy + f.a * Math.sin(th), z = TF.foil.map(X, Y), w = TF.foil.vel(f, alpha, X, Y);
        pts.push({ x: z[0], y: z[1], cp: 1 - (w.u * w.u + w.v * w.v), upper: i < n / 2 }); xmin = Math.min(xmin, z[0]); xmax = Math.max(xmax, z[0]);
      }
      const chord = xmax - xmin; pts.forEach(p => p.xc = (p.x - xmin) / chord);
      return { pts, chord, cl: 8 * PI * f.a * Math.sin(alpha + f.beta) / chord, f };
    }
  };
  // ---------- compressor cascade, mean-line (angles in degrees from axial, incompressible, constant axial velocity) ----------
  TF.cascade = function ({ stagger = 35, camber = 30, solidity = 1.2, incidence = 0 }) {
    const r = PI / 180, k1 = stagger + camber / 2, k2 = stagger - camber / 2, a1 = k1 + incidence;
    const a2 = (k2 + 0.23 * camber / sq(solidity)) / (1 - 0.002 * camber / sq(solidity));      // Carter's rule, circular-arc camber
    const dH = Math.cos(a1 * r) / Math.cos(a2 * r), DF = 1 - dH + Math.cos(a1 * r) * (Math.tan(a1 * r) - Math.tan(a2 * r)) / (2 * solidity);
    const omega = 0.02 + 0.15 * pow(incidence / 8, 2) + 0.6 * Math.max(0, DF - 0.6);       // illustrative loss bucket
    return { a1, a2, turning: a1 - a2, deviation: a2 - k2, deHaller: dH, Cp: 1 - dH * dH - omega, CpIdeal: 1 - dH * dH, DF, omega, stalled: DF > 0.6 };
  };
  // ---------- quasi-1D Euler nozzle solver (finite volume, Rusanov flux, local time stepping) ----------
  // Non-dimensional: p0 = rho0 = 1, R = 1, so T0 = 1 and a0 = sqrt(g). area(x) on [0, L].
  TF.q1d = function ({ N = 100, L = 3, area = x => 1 + 2.2 * (x - 1.5) * (x - 1.5), pb = 0.6784, cfl = 0.8, order = 1, g = 1.4 }) {
    const dx = L / N, xc = [], Af = [], Ac = []; for (let i = 0; i <= N; i++) Af.push(area(i * dx)); for (let i = 0; i < N; i++) { xc.push((i + 0.5) * dx); Ac.push(area((i + 0.5) * dx)); }
    let W = []; for (let i = 0; i < N; i++) { const p = 1 - (1 - pb) * xc[i] / L; W.push([pow(p, 1 / g), 0.1, p]); }   // [rho, u, p]
    const cons = w => [w[0], w[0] * w[1], w[2] / (g - 1) + 0.5 * w[0] * w[1] * w[1]];
    const prim = U => { const u = U[1] / U[0]; return [U[0], u, (g - 1) * (U[2] - 0.5 * U[0] * u * u)]; };
    const flux = w => { const E = w[2] / (g - 1) + 0.5 * w[0] * w[1] * w[1]; return [w[0] * w[1], w[0] * w[1] * w[1] + w[2], w[1] * (E + w[2])]; };
    const sp = w => Math.abs(w[1]) + sq(g * w[2] / w[0]);
    const rus = (l, r) => { const fl = flux(l), fr = flux(r), ul = cons(l), ur = cons(r), s = Math.max(sp(l), sp(r)); return [0, 1, 2].map(k => 0.5 * (fl[k] + fr[k]) - 0.5 * s * (ur[k] - ul[k])); };
    const lim = (a, b) => a * b <= 0 ? 0 : a * b * (a + b) / (a * a + b * b + 1e-12);        // van Albada
    let faceMdot = [];
    function rhs(W) {
      const u1 = Math.max(W[0][1], 0), T = 1 - (g - 1) / (2 * g) * u1 * u1, pin = pow(T, g / (g - 1)), gin = [pin / T, u1, pin];   // inlet: p0, T0 fixed, u extrapolated
      const e = W[N - 1], gout = e[1] >= sq(g * e[2] / e[0]) ? e.slice() : [e[0], e[1], pb];                                 // outlet: fix p if subsonic
      const G = [gin].concat(W, [gout]), F = [];
      for (let f = 0; f <= N; f++) {
        let l = G[f], r = G[f + 1];
        if (order === 2 && f >= 1 && f <= N - 1) { l = [0, 1, 2].map(k => G[f][k] + 0.5 * lim(G[f][k] - G[f - 1][k], G[f + 1][k] - G[f][k])); r = [0, 1, 2].map(k => G[f + 1][k] - 0.5 * lim(G[f + 1][k] - G[f][k], G[f + 2][k] - G[f + 1][k])); }
        F.push(rus(l, r).map(v => v * Af[f]));
      }
      faceMdot = F.map(f => f[0]);
      return W.map((w, i) => { const R = [0, 1, 2].map(k => -(F[i + 1][k] - F[i][k]) / dx); R[1] += w[2] * (Af[i + 1] - Af[i]) / dx; return R; });
    }
    let r0 = null, it = 0, res = 1, alive = true;
    function step() {
      if (!alive) return false;
      const R = rhs(W), dt = W.map(w => cfl * dx / sp(w)), U = W.map(cons), adv = (U0, Rr) => U0.map((u, i) => prim(u.map((v, k) => v + dt[i] * Rr[i][k] / Ac[i])));
      let Wn = adv(U, R);
      if (order === 2 && Wn.every(w => w[0] > 0 && w[2] > 0)) { const R1 = rhs(Wn), U1 = Wn.map(cons); Wn = U.map((u, i) => prim(u.map((v, k) => 0.5 * v + 0.5 * (U1[i][k] + dt[i] * R1[i][k] / Ac[i])))); }
      const rn = sq(R.reduce((s, r, i) => s + pow(r[0] / Ac[i], 2), 0) / N); if (r0 === null) r0 = rn; res = rn / r0; it++;
      if (!Wn.every(w => w[0] > 0 && w[2] > 0 && isFinite(w[1]))) { alive = false; return false; }
      W = Wn; return true;
    }
    return {
      step, xc, Ac,
      get iter() { return it; }, get residual() { return res; }, get alive() { return alive; },
      mach: () => W.map(w => w[1] / sq(g * w[2] / w[0])), pressure: () => W.map(w => w[2]), density: () => W.map(w => w[0]),
      temperature: () => W.map(w => w[2] / w[0]), mdot: () => faceMdot.slice(),
      shockX() { const M = this.mach(); let j = 1, best = 0; for (let i = 1; i < N; i++) if (M[i - 1] - M[i] > best) { best = M[i - 1] - M[i]; j = i; } return best > 0.05 ? 0.5 * (xc[j] + xc[j - 1]) : null; },
      setPb(v) { pb = v; r0 = null; }, setCfl(v) { cfl = v; }
    };
  };
  // ---------- cold-air-standard turbofan with an exergy audit (per kg/s of core air) ----------
  TF.cycle = function ({ BPR = 10, FPR = 1.5, OPR = 40, T04 = 1600, M0 = 0.8, Ta = 216.65, pa = 22632, ef = 0.90, ec = 0.88, et = 0.90, pin = 0.99, pb = 0.96, LHV = 43.1e6, cp = 1005, g = 1.4 }) {
    const R = cp * (g - 1) / g, k = (g - 1) / g, V0 = M0 * sq(g * R * Ta), s = (T2, T1, p2, p1) => cp * ln(T2 / T1) - R * ln(p2 / p1);
    const T02 = Ta * (1 + 0.5 * (g - 1) * M0 * M0), p0a = pa * pow(T02 / Ta, 1 / k), p02 = pin * p0a;
    const T013 = T02 * (1 + (pow(FPR, k) - 1) / ef), p013 = p02 * FPR;
    const T03 = T013 * (1 + (pow(OPR / FPR, k) - 1) / ec), p03 = p02 * OPR;
    const q = cp * (T04 - T03), p04 = p03 * pb;
    const w = cp * (T03 - T013) + (1 + BPR) * cp * (T013 - T02), T05 = T04 - w / cp, p05 = p04 * pow((T04 - (T04 - T05) / et) / T04, 1 / k);
    if (!(q > 0) || !(p05 > pa) || !(p013 > pa)) return { ok: false };
    const T9 = T05 * pow(pa / p05, k), V9 = sq(2 * cp * (T05 - T9)), T19 = T013 * pow(pa / p013, k), V19 = sq(2 * cp * (T013 - T19));
    const F = V9 - V0 + BPR * (V19 - V0), exh = (T, m) => m * (cp * (T - Ta) - Ta * cp * ln(T / Ta));
    const J = {   // joules per kg of core air
      inlet: Ta * (1 + BPR) * s(T02, T02, p02, p0a), fan: Ta * (1 + BPR) * s(T013, T02, p013, p02), compressor: Ta * s(T03, T013, p03, p013),
      combustor: Ta * s(T04, T03, p04, p03), turbines: Ta * s(T05, T04, p05, p04),
      exhaustHeat: exh(T9, 1) + exh(T19, BPR), jetKE: 0.5 * (V9 - V0) * (V9 - V0) + BPR * 0.5 * (V19 - V0) * (V19 - V0), thrust: F * V0
    };
    const pct = {}; let sum = 0; for (const key in J) { pct[key] = 100 * J[key] / q; sum += pct[key]; }
    return { ok: true, pct, sum, q, f: q / LHV, V0, V9, V19, T02, T013, T03, p03, T05, p05, T9, T19, specificThrust: F / (1 + BPR), tsfc: q / LHV / F, etaOverall: F * V0 / q,
      etaThermal: (0.5 * V9 * V9 + BPR * 0.5 * V19 * V19 - (1 + BPR) * 0.5 * V0 * V0) / q, etaPropulsive: F * V0 / (0.5 * V9 * V9 + BPR * 0.5 * V19 * V19 - (1 + BPR) * 0.5 * V0 * V0) };
  };
})(typeof window !== 'undefined' ? window.TF : globalThis.TF);
