/* ================================================================
   10 SIMs: pure simulation objects (no DOM, no three.js) (§6.3)
   ================================================================ */
const SIM = {};
function mkSim(id, params, get, extra) {
  const o = Object.assign({ params: Object.assign({}, params), set(p) { Object.assign(this.params, p); return this.get(); }, get() { return get(this.params, this); }, step() {}, golden() { return {}; } }, extra || {});
  SIM[id] = o; return o;
}
/* --- f1 tip speed --- */
const ENGINES = { ours: { name: 'Our engine', D: ENG.D, N: ENG.N1 }, cfm: { name: 'CFM56-7B', D: 1.55, N: 5175 }, ge90: { name: 'GE90-115B', D: 3.25, N: 2355 } };
mkSim('f1', { rpm: ENG.N1, r: ENG.rTip, eng: 'ours', unit: 'ms' }, p => {
  const w = p.rpm * 2 * PI / 60, v = w * p.r;
  return { w, v, mach: v / 340.3, kmh: v * 3.6, mph: v * 2.23694, rSonic: 340.3 / Math.max(w, 1e-9) };
}, { golden() { const g = this.set({ rpm: ENG.N1, r: ENG.rTip }); const c = this.set({ rpm: 5175, r: 0.775 }); this.set({ rpm: ENG.N1, r: ENG.rTip }); return { tip: g.v, mach: g.mach, omega: g.w, cfm: c.v }; } });

/* --- f2 flight fuel --- */
mkSim('f2', { to: ENG.mf, toT: 120, climb0: 2.0, climb1: 0.9, climbT: 1200, cruise: ENG.mfCr, cruiseH: 7, desc: 0.20, descT: 1500, t: 0 }, p => {
  const segs = [[0, p.to], [p.toT, p.to], [p.toT, p.climb0], [p.toT + p.climbT, p.climb1], [p.toT + p.climbT, p.cruise], [p.toT + p.climbT + p.cruiseH * 3600, p.cruise], [p.toT + p.climbT + p.cruiseH * 3600, p.desc], [p.toT + p.climbT + p.cruiseH * 3600 + p.descT, p.desc]];
  const T = segs[segs.length - 1][0];
  const flow = t => { for (let i = 1; i < segs.length; i++) { const a = segs[i - 1], b = segs[i]; if (t <= b[0] && b[0] > a[0]) return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]); } return t <= 0 ? p.to : 0; };
  const used = t => { let s = 0; for (let i = 1; i < segs.length; i++) { const a = segs[i - 1], b = segs[i]; if (b[0] <= a[0]) continue; const t1 = Math.min(t, b[0]); if (t1 <= a[0]) break; const fb = a[1] + (b[1] - a[1]) * (t1 - a[0]) / (b[0] - a[0]); s += (a[1] + fb) / 2 * (t1 - a[0]); } return s; };
  const total = used(T), toUse = p.to * p.toT;
  return { segs, T, flow, used, total, toUse, share: toUse / total, now: flow(p.t), usedNow: used(p.t), cruiseUse: p.cruise * p.cruiseH * 3600 };
}, { golden() { const keep = Object.assign({}, this.params); this.set({ to: ENG.mf, climb0: 2.0, cruise: ENG.mfCr, cruiseH: 7 }); const g = this.get(); this.set({ cruiseH: 5 }); const g5 = this.get(); this.params = keep; return { total: g.total, share: g.share * 100, five: g5.total }; } });

/* the f2 flight by hand: take-off, climb, cruise (7 h, or 5 h), descent, kg (the sim integrates the same trapezia) */
const F2T = (() => { const to = ENG.mf * 120, cl = .5 * (2.0 + .9) * 1200, cr = ENG.mfCr * 7 * 3600, cr5 = ENG.mfCr * 5 * 3600, de = .2 * 1500; return { to, cl, cr, cr5, de, total: to + cl + cr + de, five: to + cl + cr5 + de }; })();

/* --- f5 free body --- */
const mounts = T => { const W = WKN, a = 1.0, h = 1.2, L = 2.5; const B = (W * a + T * h) / L; return { A: W - B, B, H: T, W, Mw: W * a, Mt: T * h }; };
mkSim('f5', { T: 20, moments: false }, p => Object.assign(mounts(p.T), { T: p.T }), { golden() { const m = mounts(FKN); return { A: m.A, B: m.B, zero: WKN * 1.5 / 1.2 }; } });

/* --- f3 velocity triangle --- */
const tri = (r, rpm, c) => { const U = rpm * 2 * PI / 60 * r, w = Math.hypot(c, U); return { U, c, w, beta: Math.atan2(U, c) / DEG, mach: w / 340.3 }; };
mkSim('f3', { r: ENG.rTip, rpm: ENG.N1, c: 170 }, p => Object.assign(tri(p.r, p.rpm, p.c), { hub: tri(ENG.rHub, p.rpm, p.c), tip: tri(ENG.rTip, p.rpm, p.c) }), { golden() { const t = tri(ENG.rTip, ENG.N1, 170), h = tri(ENG.rHub, ENG.N1, 170), m = tri(ENG.rMid, ENG.N1, 170); return { w: t.w, beta: t.beta, hub: h.beta, mid: m.w }; } });

/* --- f4 spool-up --- */
const spoolN = (t, tau, N0 = 25, Nt = 100) => Nt + (N0 - Nt) * Math.exp(-t / tau);
/* thrust against fan speed: ESN 011's own model (knowledge-tree/src/physics-model.js, standing on the ground) follows speed to the power 2.4 from about half speed up; below that it gives less */
const TPOW = 2.4, thrPct = N => 100 * Math.pow(N / 100, TPOW), N95 = 100 * Math.pow(.95, 1 / TPOW);
const t95 = (tau, N0 = 25) => -tau * Math.log((100 - N95) / (100 - N0));
const tea = (now) => { const mix = (Tt, Tm) => (Tt * 200 + Tm * 25) / 225; return now ? 20 + (mix(90, 5) - 20) * Math.exp(-10 / 20) : mix(20 + 70 * Math.exp(-10 / 20), 5); };
mkSim('f4', { tau: 1.3, lever: 1, t: 0, N0: 25, running: false }, p => {
  const Nt = p.lever ? 100 : 25, N = spoolN(p.t, p.tau, p.N0, Nt);
  return { N, Nt, thrust: thrPct(N), t95: t95(p.tau, p.N0) };
}, { step(dt) { if (this.params.running) this.params.t = Math.min(this.params.t + dt, 10); }, golden() { return { t95: t95(1.3), th80: thrPct(80), teaNow: tea(true), teaLater: tea(false) }; } });

/* --- f6 resonance + Campbell --- */
const magn = (r, z) => 1 / Math.sqrt(Math.pow(1 - r * r, 2) + Math.pow(2 * z * r, 2));
const lagDeg = (r, z) => Math.atan2(2 * z * r, 1 - r * r) / DEG;
const bladeF = (N, f0, S) => Math.sqrt(f0 * f0 + S * Math.pow(N / 60, 2));
const crossing = (k, f0, S) => k * k > S ? 60 * f0 / Math.sqrt(k * k - S) : Infinity;
const rulerF = (t, L, E, rho) => 1.875104 * 1.875104 / (2 * PI * Math.sqrt(12)) * (t / (L * L)) * Math.sqrt(E / rho);
mkSim('f6', { r: 0.3, z: 0.002, f0: 60, S: 1.5, stiff: true, N: 2600 }, p => {
  const S = p.stiff ? p.S : 0;
  const cr = [1, 2, 3, 4].map(k => ({ k, N: crossing(k, p.f0, S) })).map(c => Object.assign(c, { inRange: c.N >= 650 && c.N <= 2600 }));
  return { M: magn(p.r, p.z), lag: lagDeg(p.r, p.z), f2600: bladeF(2600, p.f0, S), fN: bladeF(p.N, p.f0, S), cr };
}, { golden() { return { m1: magn(1, .02), m2: magn(2, .02), f2600: bladeF(2600, 60, 1.5), eo2: crossing(2, 60, 1.5), ruler: rulerF(.001, .25, 200e9, 7850) }; } });

/* --- f7 Weibull fleet --- */
const wF = (t, b, e) => 1 - Math.exp(-Math.pow(t / e, b));
const wT = (p, b, e) => e * Math.pow(-Math.log(1 - p), 1 / b);
const bayes = (prev, sens = .99, fa = .01) => sens * prev / (sens * prev + fa * (1 - prev));
mkSim('f7', { age: 0, beta: 3, eta: 20000, seed: 7, draw: 0 }, (p, self) => {
  const key = p.beta + '|' + p.eta + '|' + p.seed;
  if (self._key !== key) { const r = rng(p.seed * 9973 + 1); self._u = Array.from({ length: 100 }, () => Math.max(1e-9, r())); self._key = key; }
  const lives = self._u.map(u => p.eta * Math.pow(-Math.log(u), 1 / p.beta));
  const failed = lives.filter(l => l <= p.age).length;
  return { lives, failed, b10: wT(.1, p.beta, p.eta), b001: wT(.001, p.beta, p.eta), half: wT(.5, p.beta, p.eta), F: wF(p.age, p.beta, p.eta) };
}, { golden() { return { b10: wT(.1, 3, 2e4), b001: wT(.001, 3, 2e4), bayes: bayes(.001) * 100, bayes100: bayes(.01) * 100 }; } });

/* --- f9 standard atmosphere --- */
function isa(h) {
  let T, p;
  if (h <= 11000) { T = 288.15 - .0065 * h; p = 101325 * Math.pow(T / 288.15, 5.2559); }
  else { T = 216.65; p = 22632 * Math.exp(-(h - 11000) / 6341.6); }
  return { T, p, rho: p / (287.05 * T), a: Math.sqrt(1.4 * 287.05 * T) };
}
mkSim('f9', { rpm: ENG.N1, rTip: ENG.rTip, h: ENG.hCr, choice: -1 }, p => { const A = isa(p.h); const v = p.rpm * 2 * PI / 60 * p.rTip; return Object.assign({ v, tipMach: VTIP / A.a }, A); },
  { golden() { const a = isa(ENG.hCr); return { T: a.T, p: a.p, rho: a.rho, m11: VTIP / isa(11000).a, rho5: isa(5000).rho }; } });

/* --- f10 hot and cold --- */
const gapOf = (cold, N, Td, Tc) => cold - 13e-6 * 350 * Td - 0.30 * Math.pow(N / 100, 2) + 13e-6 * 350 * Tc;
/* the ROTOR blade (teaching model in the spirit of NASA Rotor 37): chord 56 mm, NACA-style thickness 10% at hub to 5% at tip */
const ROT = { rHub: 0.1764, rTip: 0.252, chord: 0.056, tcHub: 0.10, tcTip: 0.05, stagHub: 35, stagMid: 48, stagTip: 60, n: 36 };
const rotSec = s => ({ chord: ROT.chord * 1000, tmax: ROT.chord * 1000 * lerp(ROT.tcHub, ROT.tcTip, s), stagger: s < .5 ? lerp(ROT.stagHub, ROT.stagMid, s * 2) : lerp(ROT.stagMid, ROT.stagTip, s * 2 - 1) });
mkSim('f10', { explode: 0, slice: 0.5, view: '3d', N: 100, Td: 500, Tc: 400, cold: 1.25 }, p => Object.assign({ gap: gapOf(p.cold, p.N, p.Td, p.Tc) }, rotSec(p.slice)),
  { golden() { return { steady: gapOf(1.25, 100, 500, 400), steady2: gapOf(1.255, 100, 500, 400), reslam: gapOf(1.25, 100, 500, 100), clears: 1.25 - gapOf(1.25, 100, 500, 100), mid: rotSec(.5).tmax }; } });

/* --- f8 Newton on the area-Mach relation --- */
const AR = M => (1 / M) * Math.pow((1 + .2 * M * M) / 1.2, 3);
const dAR = M => AR(M) * (M * M - 1) / (M * (1 + .2 * M * M));
function newtonRun(target, M0, maxN = 30) {
  const seq = [M0]; let M = M0, end = 'nc';
  for (let k = 0; k < maxN; k++) {
    if (!(M > 0)) { end = 'fail'; break; }
    const d = dAR(M); if (d === 0) { end = 'fail'; break; }
    const s = (AR(M) - target) / d; M = M - s; seq.push(M);
    if (!(M > 0) || !isFinite(M)) { end = 'fail'; break; }
    if (Math.abs(s) < 1e-12) { end = 'ok'; break; }
  }
  return { seq, end, M };
}
const roots = target => { const bis = (a, b) => { for (let i = 0; i < 200; i++) { const m = (a + b) / 2; if ((AR(m) - target) * (AR(a) - target) <= 0) b = m; else a = m; } return (a + b) / 2; }; return target <= 1 ? [1, 1] : [bis(1e-4, 1), bis(1, 50)]; };
mkSim('f8', { target: 2, M: 2.0, k: 0 }, p => {
  const run = newtonRun(p.target, p.M);
  const [lo, hi] = roots(p.target);
  const cur = run.seq[Math.min(p.k, run.seq.length - 1)];
  return { run, lo, hi, cur, g: AR(cur) - p.target };
}, { golden() { const r = roots(2); return { lo: r[0], hi: r[1], first: newtonRun(2, 2).seq[1], n2: newtonPy(2, 2)[1], n05: newtonPy(2, .5)[1] }; } });
function newtonPy(target, M, tol = 1e-10) { for (let k = 0; k < 50; k++) { const step = (AR(M) - target) / dAR(M); M -= step; if (Math.abs(step) < tol) return [M, k + 1]; } return [NaN, -1]; }

/* --- f13 landscape --- */
const C35 = Math.cos(35 * DEG), S35 = Math.sin(35 * DEG);
const land = (x, y) => { const dx = x - .8, dy = y - .55, u = dx * C35 + dy * S35, v = -dx * S35 + dy * C35; return 100 + 14 * u * u + 140 * v * v - 4 * Math.exp(-((x - .3) * (x - .3) + (y - .2) * (y - .2)) / .012); };
const landG = (x, y) => { const h = 1e-6; return [(land(x + h, y) - land(x - h, y)) / (2 * h), (land(x, y + h) - land(x, y - h)) / (2 * h)]; };
/* f13's one-variable valley (Lane 2b): wasted jet power at JetRef's cruise point plus a toy size penalty, set so that the
   bottom of the valley is ESN 011's own fan. P_waste = F² / (2 ṁ), ṁ = ρ V₀ π D² / 4, so P_waste = A / D² with A below. */
const F13 = (() => {
  const A = 2 * ENG.Fcr * ENG.Fcr / (CR.rho * CR.V0 * PI) / 1e6;   /* MW·m² */
  const k = 2 * A / Math.pow(ENG.D, 3);                             /* MW per metre: f′(D) = 0 at today's fan */
  const WING = 2.6;                                                 /* the toy wing limit, m (below today's fan) */
  const f = D => A / (D * D) + k * D, df = D => -2 * A / (D * D * D) + k, d2 = D => 6 * A / Math.pow(D, 4);
  const etaP = D => 2 / (2 + ENG.Fcr / (CR.rho * CR.V0 * PI * D * D / 4) / CR.V0);   /* propulsive efficiency */
  return { A, k, WING, f, df, d2, etaP, Dopt: Math.cbrt(2 * A / k), fopt: f(ENG.D), alim: 2 / d2(ENG.D), cost: (f(WING) - f(ENG.D)) * 1000, price: -df(WING) * 1000 / 100 };
})();
const fD = F13.f, dfD = F13.df;
/* the terrain's design-variable axis: x = 0.8 is the valley floor (today's fan), x = 0.7 the wing limit */
const TD = x => ENG.D + (x - .8) * (ENG.D - F13.WING) / .1;
const TX = D => .8 + (D - ENG.D) * .1 / (ENG.D - F13.WING);
function descend1(alpha, D0 = 2, n = 12) { const s = [D0]; let D = D0; for (let i = 0; i < n; i++) { D = D - alpha * dfD(D); s.push(D); if (!isFinite(D) || D <= 0.05 || D > 50) break; } return s; }
const F13SEQ = descend1(.2, 2, 12);   /* the α = 0.2 steps the lesson quotes */
/* the capstone variant's wasted jet power x D^2, MW m^2: f13's formula with the variant's cruise thrust VAR.Fcr at ESN 011's cruise point */
const CAPA = 2 * VAR.Fcr ** 2 / (CR.rho * CR.V0 * PI) / 1e6;
const F13N = a => { const q = descend1(a, 2, 12); return q.findIndex(d => Math.abs(d - F13.Dopt) <= .01); };   /* steps to within 0.01 m */
function minLine(f, a, b) { for (let i = 0; i < 200; i++) { const m1 = a + (b - a) / 3, m2 = b - (b - a) / 3; if (f(m1) < f(m2)) b = m2; else a = m1; } return (a + b) / 2; }
mkSim('f13', { x: .1, y: .12, wall: false, method: 'gd', step: 6, mom: false }, p => ({ f: land(p.x, p.y), D: TD(p.x), OPR: 20 + 50 * p.y }), {
  golden() {
    const yw = minLine(y => land(.7, y), 0, 1);
    let fx = .32, fy = .21; for (let i = 0; i < 4000; i++) { const g = landG(fx, fy); fx -= .0004 * g[0]; fy -= .0004 * g[1]; }
    const Dopt = F13.Dopt;
    return { Dopt, fopt: fD(Dopt), seq: descend1(.2).slice(0, 4), glob: land(.8, .55), fx, fy, ff: land(fx, fy), yw, fw: land(.7, yw) };
  }
});

/* --- f11 stress element --- */
const rot2 = (sx, sy, t, th) => { const c = (sx + sy) / 2, r = (sx - sy) / 2, a = 2 * th * DEG; return { sxp: c + r * Math.cos(a) + t * Math.sin(a), syp: c - r * Math.cos(a) - t * Math.sin(a), txy: -r * Math.sin(a) + t * Math.cos(a) }; };
const princ = (sx, sy, t) => { const c = (sx + sy) / 2, R = Math.hypot((sx - sy) / 2, t), s1 = c + R, s2 = c - R; return { c, R, s1, s2, tmax: R, th: .5 * Math.atan2(2 * t, sx - sy) / DEG, vm: Math.sqrt(s1 * s1 - s1 * s2 + s2 * s2) }; };
/* the blade-root element: the fan blade's root pull over a 40 cm² root, plus 60 MPa of shear from twist and gas bending */
const SX11 = +(PULL / 40e-4 / 1e6).toFixed(1);   /* MPa */
const P11 = princ(SX11, 0, 60);
mkSim('f11', { sx: SX11, sy: 0, t: 60, th: 0 }, p => Object.assign(princ(p.sx, p.sy, p.t), rot2(p.sx, p.sy, p.t, p.th)), {
  golden() { const g = princ(SX11, 0, 60); return { s1: g.s1, s2: g.s2, tmax: g.tmax, th: g.th, vm: g.vm, ring: 8200 * Math.pow(ENG.N2 * 2 * PI / 60 * .3, 2) / 1e6 }; }
});

/* --- f12 heat in a wall --- */
const ALPHA = { coat: 0.4e-6, ni: 4e-6 };
const tau1 = (Lmm, a) => Math.pow(Lmm / 1000, 2) / (PI * PI * a);
function sineCoeffs(shape, n = 40, m = 400) { const b = []; for (let k = 1; k <= n; k++) { let s = 0; for (let i = 0; i <= m; i++) { const x = i / m, w = (i === 0 || i === m) ? .5 : 1; s += w * shape(x) * Math.sin(k * PI * x); } b.push(2 * s / m); } return b; }
const SHAPES = { hotfaces: x => -1, spot: x => Math.exp(-Math.pow((x - .5) / .08, 2)), step: x => x < .5 ? 1 : -1 };
function ftcs(r, n = 51, Lw = .1, a = 4e-6) {
  const dx = Lw / (n - 1), dt = r * dx * dx / a; let T = new Float64Array(n).fill(20); T[0] = T[n - 1] = 600; let t = 0;
  while (t < 253) { const N = T.slice(); for (let i = 1; i < n - 1; i++) N[i] = T[i] + a * dt / (dx * dx) * (T[i + 1] - 2 * T[i] + T[i - 1]); T = N; t += dt; }
  return { centre: T[(n - 1) / 2], t, T };
}
mkSim('f12', { L: 3, mat: 'ni', shape: 'hotfaces', tt: 0, waves: 40, running: false }, p => {
  const a = ALPHA[p.mat], t1 = tau1(p.L, a), b = sineCoeffs(SHAPES[p.shape] || SHAPES.hotfaces, 40);
  /* at t = 0 the start shape itself, not its 40-wave copy (whose ripples would read 29 °C, not 20, in the middle) */
  const prof = x => { if (p.tt <= 0) return x <= 0 || x >= 1 ? 0 : (SHAPES[p.shape] || SHAPES.hotfaces)(x); let s = 0; for (let k = 1; k <= 40; k++) s += b[k - 1] * Math.sin(k * PI * x) * Math.exp(-k * k * p.tt); return s; };
  return { tau1: t1, b, prof, time: p.tt * t1, centre: prof(.5) };
}, { step(dt) { if (this.params.running) { this.params.tt = Math.min(4, this.params.tt + dt * .25); if (this.params.tt >= 4) this.params.running = false; } },
  golden() { const b = sineCoeffs(SHAPES.hotfaces, 79); let s = 0; for (let k = 1; k <= 79; k++) s += b[k - 1] * Math.sin(k * PI / 2) * Math.exp(-k * k); return { t15: tau1(1.5, 4e-6), t100: tau1(100, 4e-6), centre: 600 + 580 * s, stable: .5 }; } });

/* --- capstone (§8) --- */
const CAP = (() => {
  const w = VAR.N1 * 2 * PI / 60, U = w * VAR.D / 2, F = VAR.m * w * w * VAR.rCg, sx = F / VAR.A / 1e6;
  const N2c = crossing(2, VAR.f0, VAR.S), Dopt = Math.cbrt(2 * CAPA / F13.k), g = D => CAPA / (D * D) + F13.k * D;
  const idle = 100 - (100 - N95) / Math.exp(-5 / VAR.tc);
  return { U, mach: U / 340.3, wm: Math.hypot(U, VAR.cx) / 340.3, beta: Math.atan2(U, VAR.cx) / DEG, F: F / 1e3, sx, vm: Math.sqrt(sx * sx + 3 * 50 * 50), N2: N2c, f0need: 1.1 * VAR.N1 / 60 * Math.sqrt(4 - VAR.S), t95: t95(VAR.tc), idle, idleThr: thrPct(idle), life: wT(.001, 3, 30000), Dopt, cost: (g(VAR.D) - g(Dopt)) * 1000, costPct: (g(VAR.D) - g(Dopt)) / g(Dopt) * 100, tau: VAR.L * VAR.L / (PI * PI * VAR.alpha), soak: 3 * VAR.L * VAR.L / (PI * PI * VAR.alpha) / 60 };
})();
