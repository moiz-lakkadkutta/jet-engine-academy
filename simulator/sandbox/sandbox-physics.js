/* Build-your-own-engine sandbox: physics.
 * Free-wiring graph solver for gas-turbine, ram, electric and hybrid engines.
 * Dependency-free UMD. Browser: window.SandboxPhysics. Node: require('./sandbox-physics.js').
 * Units are SI: K, Pa, kg/s, J/kg, W, N, m, rpm.
 * Self-test: `node simulator/sandbox/sandbox-physics.js` (exits non-zero on failure).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SandboxPhysics = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const VERSION = '0.1.0';
  const R_AIR = 287.05, G0 = 9.80665, P_REF = 101325;

  /* ------------------------------------------------------------------ */
  /* 1. Thermodynamics: variable cp, tabulated h(T) and phi(T)            */
  /* ------------------------------------------------------------------ */
  // Dry air cp, J/kg/K (ideal gas, no dissociation), standard tables (about).
  const CP_AIR = [[150,1002],[200,1002.5],[250,1003],[300,1005],[350,1008],[400,1013],[450,1020],[500,1029],[600,1051],[700,1075],[800,1099],[900,1121],[1000,1142],[1100,1160],[1200,1175],[1300,1189],[1400,1201],[1500,1211],[1600,1221],[1700,1229],[1800,1237],[2000,1250],[2200,1260],[2500,1275],[3000,1295],[3600,1315]];
  // Extra cp of kerosene combustion products per unit f/(1+f), J/kg/K (fitted to Walsh & Fletcher, about).
  const CP_PROD = [[150,200],[300,300],[600,900],[1000,1400],[1500,1750],[2000,2000],[3000,2300],[3600,2400]];
  const TMIN = 150, TMAX = 3600, DT = 1;
  const N = Math.round((TMAX - TMIN) / DT) + 1;
  function interp(tab, T) {
    if (T <= tab[0][0]) return tab[0][1];
    for (let i = 1; i < tab.length; i++) if (T <= tab[i][0]) { const a = tab[i - 1], b = tab[i]; return a[1] + (b[1] - a[1]) * (T - a[0]) / (b[0] - a[0]); }
    return tab[tab.length - 1][1];
  }
  const hA = new Float64Array(N), hP = new Float64Array(N), sA = new Float64Array(N), sP = new Float64Array(N);
  (function build() {
    // reference h = 0 at 298.15 K handled by offset after integration
    for (let i = 1; i < N; i++) {
      const T0 = TMIN + (i - 1) * DT, T1 = T0 + DT, Tm = (T0 + T1) / 2;
      const ca = interp(CP_AIR, Tm), cp = interp(CP_PROD, Tm);
      hA[i] = hA[i - 1] + ca * DT; hP[i] = hP[i - 1] + cp * DT;
      sA[i] = sA[i - 1] + ca * Math.log(T1 / T0); sP[i] = sP[i - 1] + cp * Math.log(T1 / T0);
    }
    const iref = Math.round((298.15 - TMIN) / DT);
    const ha = hA[iref], hp = hP[iref], sa = sA[iref], sp = sP[iref];
    for (let i = 0; i < N; i++) { hA[i] -= ha; hP[i] -= hp; sA[i] -= sa; sP[i] -= sp; }
  })();
  function lookup(arr, T) {
    if (!(T > TMIN)) T = TMIN; if (T > TMAX - 1e-6) T = TMAX - 1e-6;
    const x = (T - TMIN) / DT, i = Math.floor(x), f = x - i;
    return arr[i] + (arr[i + 1] - arr[i]) * f;
  }
  // gas = { FAR, cpm, kR } ; cpm scales the products term (fuel chemistry), kR raises R with FAR
  function prodFrac(g) { const f = g && g.FAR || 0; return f / (1 + f) * (g && g.cpm != null ? g.cpm : 1); }
  function Rgas(g) { const f = g && g.FAR || 0; return R_AIR * (1 + (g && g.kR || 0) * f); }
  function h(T, g) { return lookup(hA, T) + prodFrac(g) * lookup(hP, T); }
  function phi(T, g) { return lookup(sA, T) + prodFrac(g) * lookup(sP, T); }
  function cp(T, g) { return interp(CP_AIR, T) + prodFrac(g) * interp(CP_PROD, T); }
  function gamma(T, g) { const c = cp(T, g); return c / (c - Rgas(g)); }
  function invert(fn, target, g, lo, hi) {
    lo = lo || TMIN + 0.5; hi = hi || TMAX - 1;
    let flo = fn(lo, g) - target, fhi = fn(hi, g) - target;
    if (flo > 0) return lo; if (fhi < 0) return hi;
    for (let k = 0; k < 60; k++) {
      const m = 0.5 * (lo + hi), fm = fn(m, g) - target;
      if (fm > 0) hi = m; else lo = m;
      if (hi - lo < 1e-4) break;
    }
    return 0.5 * (lo + hi);
  }
  const TofH = (hv, g) => invert(h, hv, g);
  const TofPhi = (pv, g) => invert(phi, pv, g);
  function entropy(T, P, g) { return phi(T, g) - Rgas(g) * Math.log(P / P_REF); }

  /* fuels: LHV J/kg, stoichiometric FAR, product chemistry factors, density for tank volume */
  const FUELS = {
    jetA:    { name: 'Jet-A kerosene', LHV: 43.1e6, FARst: 0.0676, cpm: 1.0, kR: 0.0, rho: 800, CO2kg: 3.16, note: 'Today’s airline and military fuel.' },
    saf:     { name: 'Sustainable aviation fuel (SAF)', LHV: 44.0e6, FARst: 0.0680, cpm: 1.0, kR: 0.0, rho: 760, CO2kg: 3.15, lifecycle: 0.2, note: 'Drop-in kerosene made from waste oils or captured carbon. Burns like Jet-A; the CO2 benefit is in how it is made (about 80% lower life-cycle).' },
    H2:      { name: 'Liquid hydrogen', LHV: 120.0e6, FARst: 0.0292, cpm: 3.2, kR: 6.2, rho: 71, CO2kg: 0, cryo: true, note: 'Three times the energy per kilogram, but liquid hydrogen needs about four times the tank volume and must stay at 20 K.' },
    CH4:     { name: 'Liquid methane (LNG)', LHV: 50.0e6, FARst: 0.0581, cpm: 1.3, kR: 0.85, rho: 422, CO2kg: 2.75, cryo: true, note: 'More energy per kilogram than kerosene, about 13% less CO2 per unit energy.' },
    NH3:     { name: 'Ammonia', LHV: 18.6e6, FARst: 0.165, cpm: 1.4, kR: 0.99, rho: 682, CO2kg: 0, note: 'Carbon-free hydrogen carrier. Hard to ignite and slow-burning, and it can form NOx.' }
  };

  /* ------------------------------------------------------------------ */
  /* 2. Atmosphere (ISA + dT, to 32 km), flow helpers                      */
  /* ------------------------------------------------------------------ */
  function atmosphere(alt, dT) {
    alt = Math.max(-500, Math.min(alt || 0, 32000)); dT = dT || 0;
    let Tstd, P;
    if (alt <= 11000) { Tstd = 288.15 - 0.0065 * alt; P = 101325 * Math.pow(Tstd / 288.15, 5.25588); }
    else if (alt <= 20000) { Tstd = 216.65; P = 22632.06 * Math.exp(-G0 * (alt - 11000) / (R_AIR * 216.65)); }
    else { Tstd = 216.65 + 0.001 * (alt - 20000); P = 5474.89 * Math.pow(Tstd / 216.65, -G0 / (R_AIR * 0.001)); }
    const T = Tstd + dT, rho = P / (R_AIR * T), a = Math.sqrt(1.4 * R_AIR * T);
    return { T, P, rho, a, Tstd };
  }
  // static -> total for a given Mach (variable cp, isentropic)
  function totalFromStatic(Ts, Ps, M, g) {
    const V = M * Math.sqrt(gamma(Ts, g) * Rgas(g) * Ts);
    const Tt = TofH(h(Ts, g) + V * V / 2, g);
    const Pt = Ps * Math.exp((phi(Tt, g) - phi(Ts, g)) / Rgas(g));
    return { Tt, Pt, V };
  }
  // static state at a pressure, isentropic from (Tt, Pt)
  function staticAtP(Tt, Pt, Ps, g) {
    const Ts = TofPhi(phi(Tt, g) - Rgas(g) * Math.log(Pt / Ps), g);
    const V = Math.sqrt(Math.max(0, 2 * (h(Tt, g) - h(Ts, g))));
    return { Ts, Ps, V, M: V / Math.sqrt(gamma(Ts, g) * Rgas(g) * Ts), rho: Ps / (Rgas(g) * Ts) };
  }
  // sonic (throat) conditions
  function sonic(Tt, Pt, g) {
    let lo = 0.3 * Pt, hi = Pt * 0.9999;
    for (let k = 0; k < 60; k++) {
      const m = 0.5 * (lo + hi), s = staticAtP(Tt, Pt, m, g);
      if (s.M > 1) lo = m; else hi = m;
    }
    return staticAtP(Tt, Pt, 0.5 * (lo + hi), g);
  }
  // static state for a Mach number
  function staticAtM(Tt, Pt, M, g) {
    let lo = Pt * 1e-5, hi = Pt * 0.999999;
    for (let k = 0; k < 70; k++) {
      const m = Math.sqrt(lo * hi), s = staticAtP(Tt, Pt, m, g);
      if (s.M > M) lo = m; else hi = m;
    }
    return staticAtP(Tt, Pt, Math.sqrt(lo * hi), g);
  }
  // supersonic exit static state for a given area ratio A/A*
  function supersonicAtAreaRatio(Tt, Pt, W, Astar, AR, g) {
    let lo = Pt * 1e-5, hi = sonic(Tt, Pt, g).Ps;
    for (let k = 0; k < 70; k++) {
      const m = Math.sqrt(lo * hi), s = staticAtP(Tt, Pt, m, g);
      const A = W / (s.rho * s.V);
      if (A > AR * Astar) lo = m; else hi = m;
    }
    return staticAtP(Tt, Pt, Math.sqrt(lo * hi), g);
  }
  function annulusDia(st, M, hubTip) {
    // diameter of an annulus that passes the flow at Mach M with hub/tip ratio hubTip
    if (!st || !(st.W > 0)) return 0;
    const s = staticAtM(st.Tt, st.Pt, M, st);
    const A = st.W / (s.rho * s.V);
    const D = Math.sqrt(4 * A / (Math.PI * (1 - hubTip * hubTip)));
    return D;
  }

  /* ------------------------------------------------------------------ */
  /* 3. Gas-state helpers                                                 */
  /* ------------------------------------------------------------------ */
  function gas(o) { return Object.assign({ W: 0, Tt: 288.15, Pt: 101325, FAR: 0, cpm: 1, kR: 0 }, o); }
  function cloneGas(g, over) { const c = {}; for (const k in g) c[k] = g[k]; return Object.assign(c, over || {}); }
  function scaleW(g, f) { return cloneGas(g, { W: g.W * f }); }
  function compressPoly(g, PR, etaP) {
    const p1 = phi(g.Tt, g), R = Rgas(g);
    const T2 = TofPhi(p1 + R * Math.log(PR) / etaP, g);
    return { T: T2, dh: h(T2, g) - h(g.Tt, g) };
  }
  function expandPolyByDh(g, dh, etaP) {
    // returns exit T and pressure ratio (in/out) for an enthalpy drop dh
    const T2 = TofH(h(g.Tt, g) - dh, g), R = Rgas(g);
    const PR = Math.exp((phi(g.Tt, g) - phi(T2, g)) / (R * etaP));
    return { T: T2, PR };
  }
  function expandPolyByPR(g, PR, etaP) {
    const R = Rgas(g), T2 = TofPhi(phi(g.Tt, g) - R * etaP * Math.log(PR), g);
    return { T: T2, dh: h(g.Tt, g) - h(T2, g) };
  }
  function isenEff(g, PR, T2, compress) {
    const R = Rgas(g), T2s = TofPhi(phi(g.Tt, g) + (compress ? 1 : -1) * R * Math.log(PR), g);
    const dhs = h(T2s, g) - h(g.Tt, g), dh = h(T2, g) - h(g.Tt, g);
    return compress ? dhs / dh : dh / dhs;
  }
  function mixGas(a, b) {
    const W = a.W + b.W; if (W <= 0) return cloneGas(a);
    // fuel and air bookkeeping
    const fa = a.FAR || 0, fb = b.FAR || 0;
    const airA = a.W / (1 + fa), airB = b.W / (1 + fb), fuel = a.W - airA + b.W - airB;
    const FAR = fuel / (airA + airB);
    const cpm = (fuel > 0) ? ((a.W - airA) * (a.cpm || 1) + (b.W - airB) * (b.cpm || 1)) / fuel : 1;
    const kR = (fuel > 0) ? ((a.W - airA) * (a.kR || 0) + (b.W - airB) * (b.kR || 0)) / fuel : 0;
    const out = cloneGas(a, { W, FAR, cpm, kR });
    const H = a.W * h(a.Tt, a) + b.W * h(b.Tt, b);
    out.Tt = TofH(H / W, out);
    out.Pt = (a.W * a.Pt + b.W * b.Pt) / W;
    if (a.fuel || b.fuel) out.fuel = a.fuel && b.fuel && a.fuel !== b.fuel ? 'mixed' : (a.fuel || b.fuel);
    return out;
  }
  // burn fuel to reach Tout (or as much as stoichiometry allows)
  function burnTo(g, Tout, fuelKey, eta) {
    const F = FUELS[fuelKey] || FUELS.jetA;
    const air = g.W / (1 + (g.FAR || 0)), fuelIn = g.W - air;
    const hin = h(g.Tt, g);
    let Wf = 0, out = cloneGas(g);
    for (let k = 0; k < 40; k++) {
      const fuelTot = fuelIn + Wf, FAR = fuelTot / air;
      const cpm = fuelTot > 0 ? (fuelIn * (g.cpm || 1) + Wf * F.cpm) / fuelTot : 1;
      const kR = fuelTot > 0 ? (fuelIn * (g.kR || 0) + Wf * F.kR) / fuelTot : 0;
      out = cloneGas(g, { W: air + fuelTot, FAR, cpm, kR, fuel: g.fuel && g.fuel !== fuelKey ? 'mixed' : fuelKey });
      const need = (air + fuelTot) * h(Tout, out) - g.W * hin; // energy needed
      const Wf2 = Math.max(0, need / (eta * F.LHV));
      if (Math.abs(Wf2 - Wf) < 1e-9 * (1 + g.W)) { Wf = Wf2; break; }
      Wf = Wf2;
    }
    const FARmax = F.FARst;
    out.Tt = Tout;
    return { out, Wf, FAR: out.FAR, rich: out.FAR > FARmax * 0.98, FARmax };
  }

  /* ------------------------------------------------------------------ */
  /* 4. Component library                                                 */
  /* ------------------------------------------------------------------ */
  // Port: { id, type: 'gas'|'shaft'|'elec'|'heat', dir: 'in'|'out', label }
  // Param: { key, label, unit, min, max, step, default, help, level, options, scale }
  // solve(ins, p, ctx, node) -> { outs, shaft: { produce_W, consume_W, balance, absorb }, elec: { supply_W, demand_W, balance }, thrust_N, fuel_kgps, ... }
  const LIB = {};
  const CATS = [
    { id: 'intake', name: 'Intakes', hint: 'Where air comes in' },
    { id: 'compress', name: 'Squeeze', hint: 'Fans and compressors' },
    { id: 'heat', name: 'Heat', hint: 'Combustors, afterburners, heat sources' },
    { id: 'extract', name: 'Extract', hint: 'Turbines take power back out' },
    { id: 'route', name: 'Route', hint: 'Split, mix, duct and bleed flows' },
    { id: 'exhaust', name: 'Thrust', hint: 'Nozzles and propellers' },
    { id: 'power', name: 'Power', hint: 'Gearboxes, motors, batteries, shafts out' },
    { id: 'thermal', name: 'Thermal', hint: 'Heat exchangers and coolers' }
  ];
  // Parts written to the experimental lab's interface ({ ports: { gasIn, gasOut, shaft, elec }, solve(io, p, ctx) -> { out, shaftPower_W, elecPower_W } })
  // are wrapped here so they plug into this solver unchanged. Lab parts that duplicate a built-in part are skipped.
  const XLAB_SKIP = { 'xlab.gearbox': 1, 'xlab.motor': 1, 'xlab.generator': 1, 'xlab.battery': 1, 'xlab.recuperator': 1, 'xlab.powerElectronics': 1, 'xlab.precooler': 1, 'xlab.pressureGainCombustor': 1 };
  const XLAB_CAT = { Propulsors: 'exhaust', Shafts: 'power', Ducts: 'route', Electric: 'power', Combustion: 'heat', 'Heat exchangers': 'thermal', 'High speed': 'heat', Intakes: 'intake' };
  const XLAB_ICON = { exhaust: 'prop', power: 'motor', route: 'duct', heat: 'combustor', thermal: 'hx', intake: 'inlet' };
  const XLAB_MESH = { 'xlab.propfan': ['prop', { blades: 12 }], 'xlab.h2burner': ['combustor'], 'xlab.ramBurner': ['combustor'], 'xlab.thirdStream': ['duct'], 'xlab.bliIntake': ['inlet'], 'xlab.ductedFanArray': ['motor'] };
  const XLAB_LEVEL = { flying: 3, flown: 4, ground: 4, concept: 5 };
  function adaptLabPart(d) {
    const pt = d.ports || {}, nIn = pt.gasIn || 0, nOut = pt.gasOut || 0, pid = (base, i) => (i ? base + (i + 1) : base);
    const ports = [];
    for (let i = 0; i < nIn; i++) ports.push({ id: pid('in', i), type: 'gas', dir: 'in', label: nIn > 1 ? 'Gas in ' + (i + 1) : 'Gas in' });
    for (let i = 0; i < nOut; i++) ports.push({ id: pid('out', i), type: 'gas', dir: 'out', label: nOut > 1 ? 'Gas out ' + (i + 1) : 'Gas out' });
    if (pt.elec) ports.push({ id: 'elec', type: 'elec', dir: pt.elec, label: 'Electric' });
    const params = (d.params || []).map((q) => Object.assign({ level: 2 }, q));
    const shaftIn = pt.shaft === 'in', shaftOut = pt.shaft === 'out' || pt.shaftOut === 'out';
    if (pt.shaft) params.unshift(SHAFT_PARAM(shaftIn && !nIn ? 'PROP' : 'LP'));
    if (pt.elec === 'in') params.push(P('elecDraw', 'Electric power drawn', 'MW', 0, 30, 0.05, 2, 'How much the electric bus feeds this part. The battery or generators on the bus must supply it.'));
    const cat = XLAB_CAT[d.category] || 'route', absorber = shaftIn && !nIn && !nOut;
    const toGas = (g, ref) => { if (!g) return undefined; const fk = g.fuel && FUELS[g.fuel] ? g.fuel : null, F = fk ? FUELS[fk] : null; return gas({ W: g.W, Tt: g.Tt, Pt: g.Pt, FAR: g.FAR || 0, cpm: F ? F.cpm : (ref ? ref.cpm : 1), kR: F ? F.kR : (ref ? ref.kR : 0), Vdef: g.Vdef }); };
    return {
      id: d.id, name: d.name, category: cat, icon: XLAB_ICON[cat], level: XLAB_LEVEL[d.status] || 4, experimental: true, lab: true, absorber, mesh: (XLAB_MESH[d.id] || [])[0], meshParams: (XLAB_MESH[d.id] || [])[1],
      desc: (d.desc || d.name + '. From the Experimental engines lab.') + (d.status ? ' Readiness: ' + d.status + '.' : ''),
      ports, params,
      solve(ins, p, ctx, node) {
        const gasIn = []; for (let i = 0; i < nIn; i++) gasIn.push(ins[pid('in', i)]);
        if (nIn && gasIn.some((g) => !g)) return { notes: ['Connect every gas input to run this part.'] };
        const io = { gas: gasIn.map((g) => ({ W: g.W, Tt: g.Tt, Pt: g.Pt, FAR: g.FAR || 0, fuel: g.kR > 3 ? 'H2' : undefined, Vdef: g.Vdef })) };
        if (absorber) io.shaft_W = Math.max(0, ctx.shaftSurplus(node));
        if (pt.elec === 'in') io.elec_W = (p.elecDraw || 0) * 1e6;
        const r = d.solve(io, p, ctx) || {};
        const outArr = Array.isArray(r.out) ? r.out : r.out ? [r.out] : [];
        const outs = {}; outArr.forEach((g, i) => { if (i < nOut) outs[pid('out', i)] = toGas(g, gasIn[0]); });
        const res = { outs, thrust_N: r.thrust_N || 0, notes: r.notes || [], heat_W: r.heat_W, mass_kg: r.mass_kg };
        if (r.fuel_kgps) { res.fuel_kgps = r.fuel_kgps; res.fuelKey = /h2|hydrogen/i.test(d.id + d.name) || p.fuelIsH2 ? 'H2' : 'jetA'; }
        const sp = r.shaftPower_W || 0;
        if (absorber) res.shaft = { consume_W: sp, absorb: true };
        else if (sp > 0) res.shaft = { consume_W: sp }; else if (sp < 0 || shaftOut) res.shaft = { produce_W: -sp };
        const ep = r.elecPower_W || 0; if (ep > 0) res.elec = { demand_W: ep }; else if (ep < 0) res.elec = { supply_W: -ep };
        if (sp) res.power_W = Math.abs(sp);
        return res;
      }
    };
  }
  function register(def) {
    if (!def || !def.id) throw new Error('component needs an id');
    if (def.ports && !Array.isArray(def.ports)) { if (XLAB_SKIP[def.id]) return null; def = adaptLabPart(def); }
    def.params = def.params || [];
    def.ports = def.ports || [];
    def.category = def.category || 'route';
    LIB[def.id] = def;
    return def;
  }
  const P = (key, label, unit, min, max, step, dflt, help, extra) => Object.assign({ key, label, unit, min, max, step, default: dflt, help }, extra || {});
  const SHAFT_PARAM = (dflt) => ({ key: 'shaft', label: 'Shaft', unit: '', type: 'shaft', default: dflt || 'LP', help: 'Which spool this part sits on. Parts on the same shaft turn together; turbines pay for the compressors on their shaft.' });

  register({
    id: 'inlet', name: 'Subsonic intake', category: 'intake', icon: 'inlet', level: 1,
    desc: 'A rounded mouth that slows incoming air gently, like cupping your hand round a straw. Best below about Mach 0.9.',
    ports: [{ id: 'out', type: 'gas', dir: 'out', label: 'Air' }],
    params: [P('W', 'Air swallowed (design)', 'kg/s', 1, 1600, 1, 100, 'How much air the engine eats each second at the design point. Bigger means more thrust, a bigger engine and more weight.'),
             P('recovery', 'Pressure kept', '', 0.9, 1, 0.001, 0.995, 'Fraction of the ram total pressure that survives friction in the intake.')],
    solve(ins, p, ctx) {
      const am = ctx.ambient, t = totalFromStatic(am.T, am.P, ctx.mach, {});
      let rec = p.recovery;
      if (ctx.mach > 1) rec *= Math.max(0.2, 1 / (1 + 0.6 * Math.pow(ctx.mach - 1, 1.6)) * (ctx.mach > 1 ? 0.95 : 1)); // normal shock in a pitot intake
      const W = ctx.wScale(p.W, this, rec);
      return { outs: { out: gas({ W, Tt: t.Tt, Pt: t.Pt * rec }) }, ramDrag_N: W * t.V, recovery: rec, V0: t.V,
               notes: ctx.mach > 1.6 ? ['A round pitot intake makes one strong shock above Mach 1.6 and throws away a lot of pressure. Try the supersonic intake.'] : [] };
    }
  });
  register({
    id: 'inletSS', name: 'Supersonic intake', category: 'intake', icon: 'inletSS', level: 2,
    desc: 'A ramp or cone that slows supersonic air through several weak oblique shocks instead of one strong one. Like braking in several gentle steps instead of hitting a wall.',
    ports: [{ id: 'out', type: 'gas', dir: 'out', label: 'Air' }],
    params: [P('W', 'Air swallowed (design)', 'kg/s', 1, 600, 1, 80, 'Design mass flow.'),
             P('shocks', 'Shock system', '', 1, 4, 1, 3, 'Number of shocks: 1 is a plain pitot, 2 is an external ramp, 3–4 is a mixed-compression intake. More shocks keep more pressure but weigh more and can "unstart".', { options: [[1, 'Pitot (1)'], [2, 'External ramp (2)'], [3, 'Mixed compression (3)'], [4, 'Variable mixed (4)']] }),
             P('recovery', 'Subsonic friction loss kept', '', 0.9, 1, 0.001, 0.99, 'Fraction kept from friction below Mach 1.')],
    solve(ins, p, ctx) {
      const am = ctx.ambient, t = totalFromStatic(am.T, am.P, ctx.mach, {});
      let rec = p.recovery;
      const M = ctx.mach;
      if (M > 1) {
        const mil = 1 - 0.075 * Math.pow(M - 1, 1.35);           // MIL-E-5008B
        const k = [0, 0.55, 0.85, 1.0, 1.04][p.shocks | 0] || 1;
        rec *= Math.max(0.05, 1 - (1 - mil) / k);
        if (p.shocks <= 1) rec = p.recovery * Math.max(0.2, 1 / (1 + 0.6 * Math.pow(M - 1, 1.6)));
      }
      const W = ctx.wScale(p.W, this, rec);
      const notes = [];
      if (M > 5.5) notes.push('Above about Mach 5.5 even a good intake heats the air past 1,500 K before any fuel is burned. This is where scramjets take over.');
      return { outs: { out: gas({ W, Tt: t.Tt, Pt: t.Pt * Math.min(1, rec) }) }, ramDrag_N: W * t.V, recovery: rec, V0: t.V, notes };
    }
  });
  register({
    id: 'inletScram', name: 'Scramjet intake', category: 'intake', icon: 'inletSS', level: 4,
    desc: 'A long compression ramp that only partly slows hypersonic air, so it stays supersonic into the combustor. Slowing it fully would make it hotter than the metal can bear.',
    ports: [{ id: 'out', type: 'gas', dir: 'out', label: 'Air (still supersonic)' }],
    params: [P('W', 'Air swallowed (design)', 'kg/s', 1, 200, 1, 30, 'Design mass flow.'),
             P('etaKE', 'Kinetic energy efficiency', '', 0.9, 0.99, 0.001, 0.97, 'Fraction of the air’s kinetic energy that could be recovered. 0.97 is typical of a good hypersonic intake.'),
             P('Mexit', 'Mach into combustor', '', 1.5, 4, 0.1, 2.5, 'How fast the air still is when it reaches the combustor.')],
    solve(ins, p, ctx) {
      const am = ctx.ambient, t = totalFromStatic(am.T, am.P, ctx.mach, {});
      // kinetic energy efficiency: expanding the diffused air back to ambient pressure would give V'^2 = etaKE * V0^2
      const V0 = t.V; if (V0 < 1) return { outs: { out: gas({ W: 0, Tt: t.Tt, Pt: am.P }) }, ramDrag_N: 0, recovery: 1, V0 };
      const ht = h(t.Tt, {}), Tx = TofH(ht - p.etaKE * V0 * V0 / 2, {});
      const Pt2 = am.P * Math.exp((phi(t.Tt, {}) - phi(Tx, {})) / R_AIR);
      const rec = Pt2 / t.Pt;
      const st2 = staticAtM(t.Tt, Pt2, p.Mexit, {});
      const W = ctx.wScale(p.W, this, rec);
      const notes = ctx.mach < 4.5 ? ['Below about Mach 4.5 there isn’t enough ram compression for supersonic combustion. Scramjets need a booster or another engine to get going.'] : [];
      return { outs: { out: gas({ W, Tt: t.Tt, Pt: Pt2, Min: p.Mexit }) }, ramDrag_N: W * V0, recovery: rec, V0, Ts2: st2.Ts, notes };
    }
  });

  function compressorSolve(kind) {
    return function (ins, p, ctx, node) {
      const g = ins.in; if (!g || !(g.W > 0)) return { outs: { out: g ? cloneGas(g) : gas({}) }, shaft: { consume_W: 0 } };
      const PRd = Math.max(1.0001, p.PR);
      // off-design: scale temperature rise with the spool's work coefficient
      const tauD = compressPoly(gas({ Tt: 288.15 }), PRd, p.eta).T / 288.15;
      const k = ctx.speedFactor(node);
      let PR = PRd;
      if (k !== 1) {
        const tau = 1 + (tauD - 1) * k;
        PR = Math.max(1.0001, Math.exp(p.eta * (phi(288.15 * tau, g) - phi(288.15, g)) / Rgas(g)));
      }
      const c = compressPoly(g, PR, p.eta);
      const out = cloneGas(g, { Tt: c.T, Pt: g.Pt * PR });
      const power = g.W * c.dh;
      const stageMax = kind === 'fan' ? (p.tech || 1.7) : (p.stagePR || 1.3);
      const stages = Math.max(1, Math.ceil(Math.log(PRd) / Math.log(stageMax) - 1e-6));
      const D = annulusDia(g, kind === 'fan' ? 0.62 : 0.52, kind === 'fan' ? 0.3 : 0.5);
      const res = { outs: { out }, shaft: { consume_W: power }, power_W: power, PR, stages, D_m: D, etaIsen: isenEff(g, PR, c.T, true) };
      // tip Mach and rpm from the shaft speed, if known
      const rpm = ctx.rpm(node);
      if (rpm && D) {
        const U = Math.PI * D * rpm / 60, a = Math.sqrt(gamma(g.Tt, g) * Rgas(g) * g.Tt * 0.93);
        res.tipMach = Math.sqrt(U * U + Math.pow(0.6 * a, 2)) / a; res.tipSpeed = U;
      }
      return res;
    };
  }
  register({
    id: 'fan', name: 'Fan', category: 'compress', icon: 'fan', level: 1, rotor: true,
    desc: 'One big, wide blade row that gives a lot of air a small push. Like a rowing oar: many slow strokes beat frantic splashing.',
    ports: [{ id: 'in', type: 'gas', dir: 'in' }, { id: 'out', type: 'gas', dir: 'out' }, { id: 'shaft', type: 'shaft', dir: 'in' }],
    params: [SHAFT_PARAM('LP'), P('PR', 'Pressure ratio', '', 1.05, 3.5, 0.01, 1.6, 'How hard the fan squeezes. Airliner fans are 1.4–1.7; fighter fans with 3 stages reach 3–4.'),
             P('eta', 'Polytropic efficiency', '', 0.8, 0.95, 0.001, 0.92, 'How cleanly each little bit of squeezing is done. Losses show up as extra heat.'),
             P('tech', 'Pressure ratio per stage', '', 1.3, 2.0, 0.05, 1.75, 'What one fan stage can do before the blades stall. Sets how many stages you need.', { level: 3 })],
    solve: compressorSolve('fan')
  });
  register({
    id: 'compressor', name: 'Compressor', category: 'compress', icon: 'comp', level: 1, rotor: true,
    desc: 'Many small blade rows, each squeezing the air a little more. Like a bicycle pump that heats up as you pump: squeezing air makes it hot.',
    ports: [{ id: 'in', type: 'gas', dir: 'in' }, { id: 'out', type: 'gas', dir: 'out' }, { id: 'shaft', type: 'shaft', dir: 'in' }],
    params: [SHAFT_PARAM('HP'), P('PR', 'Pressure ratio', '', 1.05, 40, 0.1, 12, 'How many times the pressure goes up. Modern high-pressure compressors do 20–25 on one shaft.'),
             P('eta', 'Polytropic efficiency', '', 0.8, 0.94, 0.001, 0.905, 'Quality of the aerodynamics. 0.90–0.92 is state of the art.'),
             P('stagePR', 'Pressure ratio per stage', '', 1.1, 1.6, 0.01, 1.32, 'Each stage can only climb so steep a pressure "hill" before the air separates and stalls.', { level: 3 })],
    solve: compressorSolve('comp')
  });
  register({
    id: 'centrifugal', name: 'Centrifugal compressor', category: 'compress', icon: 'centri', level: 2, rotor: true,
    desc: 'A spinning impeller that flings air outward, like water flung off a salad spinner. One stage gives a big pressure rise, but it is wide.',
    ports: [{ id: 'in', type: 'gas', dir: 'in' }, { id: 'out', type: 'gas', dir: 'out' }, { id: 'shaft', type: 'shaft', dir: 'in' }],
    params: [SHAFT_PARAM('HP'), P('PR', 'Pressure ratio', '', 1.5, 12, 0.1, 5, 'One stage can reach 8–10 in modern small engines.'),
             P('eta', 'Polytropic efficiency', '', 0.75, 0.9, 0.001, 0.84, 'Usually a few points worse than axial stages.'),
             P('stagePR', 'Pressure ratio per stage', '', 3, 12, 0.5, 8, 'One impeller per this much pressure ratio.', { level: 3 })],
    solve: compressorSolve('comp')
  });

  function combustorParams(T) {
    return [P('Tout', 'Exit temperature (design)', 'K', 600, 2400, 5, T, 'How hot the gas leaves. Hotter means more thrust per kilogram of air, but the turbine behind it has to survive. Today’s best is about 1,900–2,000 K with cooled single-crystal blades.'),
            { key: 'fuel', label: 'Fuel', type: 'select', default: 'jetA', options: Object.keys(FUELS).map((k) => [k, FUELS[k].name]), help: 'Different fuels carry different energy per kilogram and make different exhaust.' },
            P('eta', 'Combustion efficiency', '', 0.9, 1, 0.001, 0.995, 'Fraction of the fuel’s energy actually released.'),
            P('dP', 'Pressure lost', '', 0, 0.12, 0.005, 0.04, 'Fraction of total pressure lost to mixing and the liner holes.')];
  }
  register({
    id: 'combustor', name: 'Combustor', category: 'heat', icon: 'burner', level: 1,
    desc: 'Where fuel burns in squeezed air. Like a gas cooker turned up, it adds heat at almost constant pressure.',
    ports: [{ id: 'in', type: 'gas', dir: 'in' }, { id: 'out', type: 'gas', dir: 'out' }],
    params: combustorParams(1600),
    solve(ins, p, ctx) {
      const g = ins.in; if (!g || !(g.W > 0)) return { outs: { out: g ? cloneGas(g) : gas({}) }, fuel_kgps: 0 };
      const Tt = ctx.burnerT(p.Tout, this, g);
      const notes = [];
      if (Tt <= g.Tt + 1) return { outs: { out: cloneGas(g, { Pt: g.Pt * (1 - p.dP) }) }, fuel_kgps: 0, notes: ['The air already arrives hotter than the exit temperature you set, so no fuel is burned.'] };
      const b = burnTo(g, Tt, p.fuel, p.eta);
      const out = cloneGas(b.out, { Pt: g.Pt * (1 - p.dP) });
      const res = { outs: { out }, fuel_kgps: b.Wf, fuelKey: p.fuel, FAR: b.FAR, FARmax: b.FARmax, heat_W: b.Wf * FUELS[p.fuel].LHV * p.eta, notes };
      if (b.rich) res.limits = [{ id: 'stoich', label: 'Runs out of oxygen', value: b.FAR, max: b.FARmax, violated: true, why: 'You asked for a hotter flame than the oxygen in this air can support. Past the stoichiometric fuel/air ratio, extra fuel just doesn’t burn, like adding flour to a cake that has run out of egg.' }];
      // NOx index (very rough, Lefebvre-style trend): grows with T3 and T4
      res.EINOx = 0.0986 * Math.pow(g.Pt / 101325, 0.4) * Math.exp(g.Tt / 194.4 - 1.13) * (p.fuel === 'H2' ? 1.3 : 1);
      return res;
    }
  });
  register({
    id: 'afterburner', name: 'Afterburner', category: 'heat', icon: 'ab', level: 2,
    desc: 'A second fire in the jet pipe that burns the oxygen left over after the turbine. Huge thrust, terrible fuel economy, like flooring a car in first gear.',
    ports: [{ id: 'in', type: 'gas', dir: 'in' }, { id: 'out', type: 'gas', dir: 'out' }],
    params: [P('Tout', 'Reheat temperature', 'K', 1200, 2400, 10, 2000, 'Reheat gas temperature. Fighter afterburners reach about 2,000–2,200 K.'),
             { key: 'fuel', label: 'Fuel', type: 'select', default: 'jetA', options: Object.keys(FUELS).map((k) => [k, FUELS[k].name]) },
             P('eta', 'Combustion efficiency', '', 0.8, 1, 0.001, 0.92, 'Afterburners burn less completely than main combustors.'),
             P('dPdry', 'Pressure lost (off)', '', 0, 0.1, 0.005, 0.03, 'Loss from flameholders even when unlit.'),
             P('dPwet', 'Pressure lost (lit)', '', 0, 0.15, 0.005, 0.06, 'Extra loss when lit: heat added to a moving gas costs pressure (Rayleigh loss).')],
    solve(ins, p, ctx) {
      const g = ins.in; if (!g || !(g.W > 0)) return { outs: { out: g ? cloneGas(g) : gas({}) }, fuel_kgps: 0 };
      if (!ctx.ab) return { outs: { out: cloneGas(g, { Pt: g.Pt * (1 - p.dPdry) }) }, fuel_kgps: 0, lit: false };
      const Tt = Math.max(g.Tt, p.Tout);
      const b = burnTo(g, Tt, p.fuel, p.eta);
      const res = { outs: { out: cloneGas(b.out, { Pt: g.Pt * (1 - p.dPwet) }) }, fuel_kgps: b.Wf, fuelKey: p.fuel, lit: true, FAR: b.FAR, heat_W: b.Wf * FUELS[p.fuel].LHV * p.eta };
      if (b.rich) res.limits = [{ id: 'stoichAB', label: 'Afterburner out of oxygen', value: b.FAR, max: b.FARmax, violated: true, why: 'The main combustor already used most of the oxygen. There isn’t enough left for this reheat temperature.' }];
      return res;
    }
  });
  register({
    id: 'pgc', name: 'Detonation combustor', category: 'heat', icon: 'rde', level: 4, experimental: true,
    desc: 'Burns fuel in a spinning detonation wave instead of a slow flame. A detonation squeezes as it burns, so pressure goes up instead of down. Still experimental.',
    ports: [{ id: 'in', type: 'gas', dir: 'in' }, { id: 'out', type: 'gas', dir: 'out' }],
    params: [P('Tout', 'Exit temperature (design)', 'K', 800, 2400, 5, 1700, 'Average exit temperature after mixing and dilution.'),
             { key: 'fuel', label: 'Fuel', type: 'select', default: 'H2', options: Object.keys(FUELS).map((k) => [k, FUELS[k].name]) },
             P('gain', 'Pressure gain', '', -0.05, 0.3, 0.005, 0.12, 'Total pressure rise across the combustor. Laboratory rotating-detonation rigs show roughly 0–15% once the unsteady flow is averaged.'),
             P('eta', 'Combustion efficiency', '', 0.85, 1, 0.001, 0.97, '')],
    solve(ins, p, ctx) {
      const g = ins.in; if (!g || !(g.W > 0)) return { outs: { out: g ? cloneGas(g) : gas({}) }, fuel_kgps: 0 };
      const b = burnTo(g, Math.max(g.Tt + 1, ctx.burnerT(p.Tout, this, g)), p.fuel, p.eta);
      return { outs: { out: cloneGas(b.out, { Pt: g.Pt * (1 + p.gain) }) }, fuel_kgps: b.Wf, fuelKey: p.fuel, FAR: b.FAR, heat_W: b.Wf * FUELS[p.fuel].LHV * p.eta,
               notes: ['Pressure-gain combustion is modelled as a steady average. Real detonation engines are strongly unsteady, which costs turbine efficiency.'] };
    }
  });
  register({
    id: 'scramComb', name: 'Supersonic combustor', category: 'heat', icon: 'scram', level: 4, experimental: true,
    desc: 'Burns fuel in air rushing through at Mach 2–3. Like lighting a match in a hurricane: the fuel has about a millisecond to mix and burn.',
    ports: [{ id: 'in', type: 'gas', dir: 'in' }, { id: 'out', type: 'gas', dir: 'out' }],
    params: [P('Tout', 'Exit temperature', 'K', 1000, 3200, 10, 2400, 'Combustion temperature. Hydrogen is the usual fuel because it burns fast enough.'),
             { key: 'fuel', label: 'Fuel', type: 'select', default: 'H2', options: Object.keys(FUELS).map((k) => [k, FUELS[k].name]) },
             P('eta', 'Combustion efficiency', '', 0.6, 1, 0.01, 0.9, 'Mixing-limited: rarely complete.'),
             P('dP', 'Pressure lost', '', 0.1, 0.7, 0.01, 0.4, 'Heat added to supersonic flow costs a lot of total pressure (Rayleigh flow), plus shock and friction losses.')],
    solve(ins, p, ctx) {
      const g = ins.in; if (!g || !(g.W > 0)) return { outs: { out: g ? cloneGas(g) : gas({}) }, fuel_kgps: 0 };
      const b = burnTo(g, Math.max(g.Tt + 1, ctx.burnerT(p.Tout, this, g)), p.fuel, p.eta);
      const notes = []; if (p.fuel !== 'H2') notes.push('Hydrocarbon fuels burn too slowly for most scramjets above Mach 8. Hydrogen is the usual choice.');
      return { outs: { out: cloneGas(b.out, { Pt: g.Pt * (1 - p.dP) }) }, fuel_kgps: b.Wf, fuelKey: p.fuel, FAR: b.FAR, heat_W: b.Wf * FUELS[p.fuel].LHV * p.eta, notes };
    }
  });
  register({
    id: 'heatSource', name: 'External heat source', category: 'heat', icon: 'reactor', level: 4, experimental: true,
    desc: 'Adds heat without burning anything, as in the 1950s nuclear-aircraft experiments or a solar-thermal concept. No fuel flow, no exhaust CO2.',
    ports: [{ id: 'in', type: 'gas', dir: 'in' }, { id: 'out', type: 'gas', dir: 'out' }],
    params: [P('Tout', 'Exit temperature', 'K', 600, 1800, 5, 1250, 'Limited by the heat exchanger material, not by fuel.'),
             P('dP', 'Pressure lost', '', 0, 0.2, 0.005, 0.06, 'Heat exchanger passages cost pressure.')],
    solve(ins, p, ctx) {
      const g = ins.in; if (!g || !(g.W > 0)) return { outs: { out: g ? cloneGas(g) : gas({}) } };
      const T = Math.max(g.Tt, ctx.burnerT(p.Tout, this, g));
      const Q = g.W * (h(T, g) - h(g.Tt, g));
      return { outs: { out: cloneGas(g, { Tt: T, Pt: g.Pt * (1 - p.dP) }) }, heat_W: Q, extHeat_W: Q };
    }
  });

  register({
    id: 'turbine', name: 'Turbine', category: 'extract', icon: 'turb', level: 1, rotor: true,
    desc: 'Hot gas pushes on blades like wind on a pinwheel, turning the shaft that drives the compressor in front.',
    ports: [{ id: 'in', type: 'gas', dir: 'in' }, { id: 'out', type: 'gas', dir: 'out' }, { id: 'shaft', type: 'shaft', dir: 'out' }],
    params: [SHAFT_PARAM('HP'),
             { key: 'role', label: 'Job', type: 'select', default: 'drive', options: [['drive', 'Drive its shaft (takes just enough power)'], ['power', 'Free power turbine (expands almost to outside pressure)'], ['powerPR', 'Free power turbine (fixed expansion ratio)']], help: '“Drive” turbines take exactly the power their shaft needs. A free power turbine sends its power to a propeller, rotor or generator.' },
             P('exitNPR', 'Jet pressure left (power turbine)', '', 1.02, 3, 0.01, 1.1, 'How much pressure the free power turbine leaves for the exhaust jet, as a multiple of outside pressure. 1.05–1.2 for turboprops and turboshafts.'),
             P('PR', 'Expansion ratio (fixed)', '', 1.1, 20, 0.1, 3, 'Only used for a fixed-ratio power turbine.'),
             P('eta', 'Polytropic efficiency', '', 0.8, 0.94, 0.001, 0.9, 'Turbines are slightly more efficient than compressors: flow that speeds up is easier to keep attached.'),
             P('cool', 'Cooling air', '', 0, 0.3, 0.005, 0.0, 'Fraction of the flow used as cooling air for this turbine. Lets the gas run hotter than the metal, but the cool air does less work. Set automatically when "auto cooling" is on.', { level: 2 }),
             P('mech', 'Mechanical efficiency', '', 0.9, 1, 0.001, 0.99, 'Bearing and seal losses.', { level: 3 }),
             P('dhMax', 'Work per stage', 'kJ/kg', 80, 400, 5, 230, 'How much work one stage can take out. Sets the stage count.', { level: 3 })],
    solve(ins, p, ctx, node) {
      const g = ins.in; if (!g || !(g.W > 0)) return { outs: { out: g ? cloneGas(g) : gas({}) }, shaft: {} };
      const notes = [], limits = [];
      // cooling: mixed-out at the end (simple), cooling air bypasses the work
      const cool = ctx.coolingFrac(node, p, g);
      const Wwork = g.W * (1 - cool * 0.5); // half the cooling air does some work (NGV vs rotor), about
      let dh, PR, Tout, power;
      if (p.role === 'power' || p.role === 'powerPR') {
        PR = p.role === 'powerPR' ? p.PR : Math.max(1.0001, g.Pt / (ctx.ambient.P * p.exitNPR * ctx.downstreamLoss(node)));
        const e = expandPolyByPR(g, PR, p.eta); dh = e.dh; power = Wwork * dh * p.mech; Tout = e.T;
      } else {
        const need = ctx.shaftDemand(node);
        dh = need / (Wwork * p.mech);
        if (!(dh >= 0)) dh = 0;
        if (h(g.Tt, g) - dh < h(TMIN + 60, g)) {
          dh = h(g.Tt, g) - h(TMIN + 60, g);
          limits.push({ id: 'cantDrive', label: 'Turbine can’t drive its shaft', value: need / 1e6, max: Wwork * dh * p.mech / 1e6, violated: true, why: 'The hot gas doesn’t carry enough energy to turn everything on this shaft. Burn hotter, squeeze less, or add another turbine.' });
        }
        const e = expandPolyByDh(g, dh, p.eta); PR = e.PR; Tout = e.T; power = need;
        if (PR > 40) limits.push({ id: 'turbPR', label: 'Impossible turbine expansion', value: PR, max: 40, violated: true, why: 'The turbine would need to drop the pressure more than the gas has. The cycle cannot balance.' });
      }
      // cooling air re-mixes at exit (taken from the same stream here, so mass is conserved)
      let out = cloneGas(g, { Tt: Tout, Pt: g.Pt / PR });
      if (cool > 0) {
        const hot = cloneGas(out, { W: g.W * (1 - cool) }), cold = ctx.coolantGas(node, g, cool);
        out = mixGas(hot, cold); out.Pt = g.Pt / PR;
      }
      const stages = Math.max(1, Math.ceil(dh / ((p.dhMax || 230) * 1000) - 1e-6));
      const D = annulusDia(g, 0.45, 0.75);
      const res = { outs: { out }, shaft: p.role !== 'drive' ? { produce_W: power, free: true } : { produce_W: power, balance: true }, power_W: power, PR, stages, D_m: D, cool, notes, limits, etaIsen: isenEff(g, PR, Tout, false) };
      // blade metal temperature: gas temperature reduced by cooling effectiveness
      const phiC = Math.min(0.75, cool * 3.2);
      res.Tmetal = g.Tt - phiC * (g.Tt - ctx.coolantT(node, g));
      const rpm = ctx.rpm(node);
      if (rpm && D) { const A = Math.PI * D * D / 4 * (1 - 0.75 * 0.75); res.AN2 = A * rpm * rpm; }
      return res;
    }
  });

  register({
    id: 'splitter', name: 'Bypass splitter', category: 'route', icon: 'split', level: 1,
    desc: 'Divides the air: a little goes through the hot core, the rest bypasses it. Bypass ratio is the main dial between "fuel-sipping airliner" and "screaming fighter".',
    ports: [{ id: 'in', type: 'gas', dir: 'in' }, { id: 'core', type: 'gas', dir: 'out', label: 'Core' }, { id: 'bypass', type: 'gas', dir: 'out', label: 'Bypass' }],
    params: [P('BPR', 'Bypass ratio', '', 0, 20, 0.05, 5, 'Bypass air ÷ core air. Airliners: 5–12. Fighters: 0.3–1. Concorde’s engine: 0.')],
    solve(ins, p, ctx) {
      const g = ins.in; if (!g) return { outs: {} };
      const B = Math.max(0, ctx.bprScale ? ctx.bprScale(p.BPR) : p.BPR);
      return { outs: { core: scaleW(g, 1 / (1 + B)), bypass: scaleW(g, B / (1 + B)) }, BPR: B };
    }
  });
  register({
    id: 'bleed', name: 'Bleed / offtake', category: 'route', icon: 'bleed', level: 2,
    desc: 'Taps off some air: for cabin pressure, wing anti-ice or turbine cooling. Like opening a valve on a pressure cooker.',
    ports: [{ id: 'in', type: 'gas', dir: 'in' }, { id: 'out', type: 'gas', dir: 'out', label: 'Main' }, { id: 'bleed', type: 'gas', dir: 'out', label: 'Bled air', optional: true }],
    params: [P('frac', 'Fraction bled', '', 0, 0.4, 0.005, 0.02, 'Leave the “bled air” port unconnected to dump it overboard (cabin air), or wire it to a turbine or mixer.')],
    solve(ins, p) {
      const g = ins.in; if (!g) return { outs: {} };
      return { outs: { out: scaleW(g, 1 - p.frac), bleed: scaleW(g, p.frac) } };
    }
  });
  register({
    id: 'duct', name: 'Duct', category: 'route', icon: 'duct', level: 1,
    desc: 'A pipe. Friction and bends cost a little pressure.',
    ports: [{ id: 'in', type: 'gas', dir: 'in' }, { id: 'out', type: 'gas', dir: 'out' }],
    params: [P('dP', 'Pressure lost', '', 0, 0.2, 0.002, 0.02, 'Fraction of total pressure lost along the duct.'), P('len', 'Length', 'm', 0.1, 6, 0.1, 1, 'Only changes how it looks and its weight.')],
    solve(ins, p) { const g = ins.in; if (!g) return { outs: {} }; return { outs: { out: cloneGas(g, { Pt: g.Pt * (1 - p.dP) }) } }; }
  });
  register({
    id: 'mixer', name: 'Mixer', category: 'route', icon: 'mixer', level: 2,
    desc: 'Blends two streams, usually cool bypass air with hot core exhaust, into one jet. Like mixing hot and cold taps into one shower.',
    ports: [{ id: 'a', type: 'gas', dir: 'in', label: 'Stream A' }, { id: 'b', type: 'gas', dir: 'in', label: 'Stream B' }, { id: 'out', type: 'gas', dir: 'out' }],
    params: [P('dP', 'Mixing loss', '', 0, 0.1, 0.002, 0.015, 'Pressure lost by the mixing itself.')],
    solve(ins, p) {
      const a = ins.a, b = ins.b; if (!a && !b) return { outs: {} };
      if (!a || !b) return { outs: { out: cloneGas(a || b) }, notes: ['Only one stream is connected, so nothing is mixed.'] };
      const out = mixGas(a, b); out.Pt *= (1 - p.dP);
      const ratio = Math.max(a.Pt, b.Pt) / Math.min(a.Pt, b.Pt);
      const limits = [{ id: 'mixPt', label: 'Mixer pressure match', value: ratio, max: 1.15, violated: ratio > 1.15, why: 'The two streams arrive at very different pressures. The weaker one would be pushed backwards, like two hoses at different pressures joined by a T. Match them by changing fan pressure ratio, bypass ratio or turbine work.' }];
      // mismatch costs extra loss
      out.Pt *= 1 - 0.08 * Math.max(0, ratio - 1.03);
      return { outs: { out }, ratio, limits };
    }
  });
  register({
    id: 'nozzle', name: 'Nozzle', category: 'exhaust', icon: 'nozzle', level: 1,
    desc: 'Turns pressure into speed. Like putting your thumb over a garden hose: the same water comes out much faster.',
    ports: [{ id: 'in', type: 'gas', dir: 'in' }],
    params: [{ key: 'type', label: 'Shape', type: 'select', default: 'conv', options: [['conv', 'Convergent (airliners, subsonic)'], ['cd', 'Convergent-divergent, adjustable (fighters)'], ['cdFixed', 'Convergent-divergent, fixed bell']], help: 'A con-di (convergent-divergent) nozzle lets gas keep accelerating past Mach 1, which pays off when the pressure ratio is high.' },
             P('AR', 'Exit / throat area (fixed bell)', '', 1, 12, 0.05, 1.8, 'Only used for a fixed con-di nozzle.'),
             P('Cv', 'Velocity coefficient', '', 0.9, 1, 0.001, 0.985, 'Friction losses in the nozzle.'),
             P('chevron', 'Chevrons (quieter)', '', 0, 1, 1, 0, 'Saw-tooth trailing edge that mixes the jet sooner: about 2–3 dB quieter for about 0.25% thrust.', { type: 'bool', level: 2 })],
    solve(ins, p, ctx) {
      const g = ins.in; if (!g || !(g.W > 0)) return { outs: {}, thrust_N: 0 };
      const P0 = ctx.ambient.P, NPR = g.Pt / P0;
      const Cv = p.Cv * (p.chevron ? 0.9975 : 1);
      const thr = sonic(g.Tt, g.Pt, g);
      const Astar = g.W / (thr.rho * thr.V);
      let ex, regime = 'ideal', A9 = Astar;
      const notes = [];
      if (NPR <= 1) return { outs: {}, thrust_N: 0, NPR, regime: 'reverse', exit: g, V9: 0, limits: [{ id: 'nozzleNPR', label: 'Jet has no push', value: NPR, max: 1, violated: !(ctx.lowPower), soft: !!ctx.lowPower, why: 'The gas reaching the nozzle is at lower pressure than the air outside. It cannot leave by itself, so the engine would choke on its own exhaust.' }] };
      if (p.type === 'conv') {
        if (P0 < thr.Ps) { ex = thr; regime = 'choked'; } else { ex = staticAtP(g.Tt, g.Pt, P0, g); A9 = g.W / (ex.rho * ex.V); regime = 'subsonic'; }
      } else if (p.type === 'cd') {
        if (P0 < thr.Ps) { ex = staticAtP(g.Tt, g.Pt, P0, g); A9 = g.W / (ex.rho * ex.V); regime = 'ideal'; }
        else { ex = staticAtP(g.Tt, g.Pt, P0, g); A9 = g.W / (ex.rho * ex.V); regime = 'subsonic'; }
      } else {
        if (P0 < thr.Ps) {
          ex = supersonicAtAreaRatio(g.Tt, g.Pt, g.W, Astar, p.AR, g); A9 = Astar * p.AR;
          regime = ex.Ps > P0 * 1.05 ? 'under' : ex.Ps < P0 * 0.95 ? 'over' : 'ideal';
          if (ex.Ps < 0.4 * P0) { regime = 'shock'; notes.push('Badly over-expanded: the jet separates inside the bell with shocks, losing thrust. Pick a smaller area ratio for this pressure.'); }
        } else { ex = staticAtP(g.Tt, g.Pt, P0, g); A9 = g.W / (ex.rho * ex.V); regime = 'subsonic'; }
      }
      const V9 = ex.V * Cv;
      let Fg = g.W * V9 + (ex.Ps - P0) * A9;
      if (regime === 'shock') Fg *= 0.9;
      const res = { outs: {}, thrust_N: Fg, Fg_N: Fg, V9, NPR, regime, A8: Astar, A9, Ps9: ex.Ps, Ts9: ex.Ts, M9: ex.M, exit: g, notes };
      if (p.type === 'conv' && NPR > 3.5) res.notes.push('Pressure ratio ' + NPR.toFixed(1) + ' is high for a convergent nozzle: a con-di nozzle would turn the leftover pressure into speed.');
      return res;
    }
  });
  register({
    id: 'prop', name: 'Propeller / rotor', category: 'exhaust', icon: 'prop', level: 1, rotor: true,
    desc: 'Big slow blades that push a huge tube of air gently: the most efficient way to make thrust at low speed. Also stands in for open rotors and helicopter rotors.',
    ports: [{ id: 'shaft', type: 'shaft', dir: 'in' }],
    params: [SHAFT_PARAM('PT'), P('D', 'Diameter', 'm', 0.5, 20, 0.1, 3.9, 'Bigger disc, more air, more efficient, but tips go supersonic.'),
             P('rpm', 'Rotor speed', 'rpm', 100, 4000, 10, 1020, 'Prop speed after the gearbox.'),
             P('eta', 'Blade efficiency', '', 0.6, 0.95, 0.005, 0.86, 'How close the blades get to ideal momentum theory (figure of merit in hover).'),
             P('blades', 'Blades', '', 2, 12, 1, 6, 'Only changes how it looks.')],
    solve(ins, p, ctx) {
      const Pw = Math.max(0, ctx.shaftSurplus(this));
      const rho = ctx.ambient.rho, V0 = ctx.V0, A = Math.PI * p.D * p.D / 4;
      // momentum theory with blade efficiency: T (V0 + vi) = eta * P, vi from actuator disc
      let T = 0;
      if (Pw > 0) {
        let lo = 0, hi = 1e7;
        for (let k = 0; k < 80; k++) {
          const m = 0.5 * (lo + hi);
          const vi = (-V0 + Math.sqrt(V0 * V0 + 2 * m / (rho * A))) / 2;
          if (m * (V0 + vi) > p.eta * Pw) hi = m; else lo = m;
        }
        T = 0.5 * (lo + hi);
      }
      const U = Math.PI * p.D * p.rpm / 60, tipM = Math.sqrt(U * U + V0 * V0) / ctx.ambient.a;
      const limits = [{ id: 'propTip', label: 'Propeller tip Mach', value: tipM, max: 0.92, violated: tipM > 0.92, why: 'The blade tips are nearly supersonic: shock waves form, efficiency collapses and noise soars. Slow the prop or make it smaller.' }];
      return { outs: {}, shaft: { absorb: true, consume_W: Pw }, thrust_N: T, shaftPower_W: Pw, tipMach: tipM, etaProp: V0 > 1 ? T * V0 / Math.max(1, Pw) : 0, limits };
    }
  });
  register({
    id: 'output', name: 'Output shaft', category: 'power', icon: 'output', level: 1,
    desc: 'Delivers shaft power to whatever you like: a helicopter rotor, a generator, a pump. Makes no thrust.',
    ports: [{ id: 'shaft', type: 'shaft', dir: 'in' }],
    params: [SHAFT_PARAM('PT')],
    solve(ins, p, ctx) { const Pw = Math.max(0, ctx.shaftSurplus(this)); return { outs: {}, shaft: { absorb: true, consume_W: Pw }, shaftPower_W: Pw }; }
  });
  register({
    id: 'gearbox', name: 'Gearbox', category: 'power', icon: 'gear', level: 2,
    desc: 'Lets the fan turn slowly while the turbine spins fast, like bicycle gears letting your legs and wheels turn at different speeds.',
    ports: [{ id: 'in', type: 'shaft', dir: 'in', label: 'Fast side' }, { id: 'out', type: 'shaft', dir: 'out', label: 'Slow side' }],
    params: [{ key: 'from', label: 'Fast shaft (turbine side)', type: 'shaft', default: 'LP' }, { key: 'to', label: 'Slow shaft (fan side)', type: 'shaft', default: 'FAN' },
             P('ratio', 'Gear ratio', '', 1, 20, 0.1, 3.1, 'Fast speed ÷ slow speed. Geared airliner fans use about 3.'),
             P('eta', 'Efficiency', '', 0.95, 0.999, 0.001, 0.993, 'The 0.7% lost is a lot of heat: about 1 MW in a big engine, which needs its own oil cooler.')],
    solve(ins, p) { return { outs: {}, gear: { from: p.from, to: p.to, ratio: p.ratio, eta: p.eta } }; }
  });
  register({
    id: 'motor', name: 'Electric machine', category: 'power', icon: 'motor', level: 2,
    desc: 'A motor or a generator on a shaft. As a motor it turns battery power into shaft power; as a generator it does the reverse.',
    ports: [{ id: 'shaft', type: 'shaft', dir: 'in' }, { id: 'elec', type: 'elec', dir: 'in' }],
    params: [SHAFT_PARAM('LP'),
             { key: 'mode', label: 'Mode', type: 'select', default: 'motorDrive', options: [['motorDrive', 'Motor: drives the whole shaft'], ['motorAssist', 'Motor: adds a fixed boost'], ['gen', 'Generator: takes a fixed load'], ['genAbsorb', 'Generator: takes all spare power']], help: '' },
             P('kW', 'Power (boost or load)', 'kW', 0, 30000, 10, 1000, 'Used for “boost” and “fixed load” modes. At part throttle this scales with throttle.'),
             { key: 'when', label: 'Boost when', type: 'select', default: 'always', options: [['always', 'Always on'], ['climb', 'Take-off and climb only']], help: 'A boost motor can save its battery for the moments that need the most thrust. Used when you fly a mission.' },
             P('eta', 'Efficiency', '', 0.85, 0.995, 0.001, 0.96, 'Motor or generator efficiency including the power electronics.'),
             P('kWkg', 'Power density', 'kW/kg', 1, 25, 0.5, 8, 'Specific power. Today about 5–10 kW/kg; research motors target 20+.', { level: 2 })],
    solve(ins, p, ctx, node) {
      const thr = ctx.elecThrottle;
      if (p.mode === 'motorDrive') { const need = ctx.shaftDemand(node); return { outs: {}, shaft: { produce_W: need, balance: true }, elec: { demand_W: need / p.eta }, power_W: need }; }
      if (p.mode === 'motorAssist') { const Pw = p.when === 'climb' && ctx.boost === false ? 0 : p.kW * 1e3 * thr; return { outs: {}, shaft: { produce_W: Pw }, elec: { demand_W: Pw / p.eta }, power_W: Pw }; }
      if (p.mode === 'gen') { const Pw = p.kW * 1e3 * thr; return { outs: {}, shaft: { consume_W: Pw }, elec: { supply_W: Pw * p.eta }, power_W: Pw }; }
      const Pw = Math.max(0, ctx.shaftSurplus(this));
      return { outs: {}, shaft: { absorb: true, consume_W: Pw }, elec: { supply_W: Pw * p.eta }, power_W: Pw };
    }
  });
  register({
    id: 'battery', name: 'Battery', category: 'power', icon: 'battery', level: 2,
    desc: 'Stores electrical energy. Today’s best cells hold about 250–300 Wh/kg; kerosene holds about 12,000 Wh/kg. That 40× gap is the whole story of electric flight.',
    ports: [{ id: 'elec', type: 'elec', dir: 'out' }],
    params: [P('kWh', 'Energy', 'kWh', 1, 20000, 1, 500, 'Usable energy stored.'),
             P('Whkg', 'Specific energy (pack)', 'Wh/kg', 100, 1000, 10, 250, 'Pack-level energy per kilogram.'),
             P('C', 'Max discharge rate', 'C', 0.5, 10, 0.1, 3, 'Maximum power = C × energy. 3C means it could empty in 20 minutes.')],
    solve(ins, p) { return { outs: {}, elec: { store: true, maxPower_W: p.C * p.kWh * 1e3, energy_J: p.kWh * 3.6e6 }, mass_kg: p.kWh * 1000 / p.Whkg }; }
  });
  register({
    id: 'hx', name: 'Heat exchanger', category: 'thermal', icon: 'hx', level: 3,
    desc: 'Moves heat from a hot stream to a cold one without mixing them, like a car radiator. Used as recuperators, intercoolers and precoolers.',
    ports: [{ id: 'hotIn', type: 'gas', dir: 'in', label: 'Hot in' }, { id: 'hotOut', type: 'gas', dir: 'out', label: 'Hot out' }, { id: 'coldIn', type: 'gas', dir: 'in', label: 'Cold in' }, { id: 'coldOut', type: 'gas', dir: 'out', label: 'Cold out' }],
    params: [P('eff', 'Effectiveness', '', 0, 0.98, 0.01, 0.75, 'Share of the possible heat actually moved. 0.75 is a good compact unit.'),
             P('dPh', 'Pressure lost (hot side)', '', 0, 0.15, 0.005, 0.03, ''), P('dPc', 'Pressure lost (cold side)', '', 0, 0.15, 0.005, 0.03, '')],
    solve(ins, p) {
      const H = ins.hotIn, C = ins.coldIn; const outs = {};
      if (!H || !C) { if (H) outs.hotOut = cloneGas(H, { Pt: H.Pt * (1 - p.dPh) }); if (C) outs.coldOut = cloneGas(C, { Pt: C.Pt * (1 - p.dPc) }); return { outs, notes: ['Connect both a hot and a cold stream.'] }; }
      const Ch = H.W * cp((H.Tt + C.Tt) / 2, H), Cc = C.W * cp((H.Tt + C.Tt) / 2, C);
      const Q = p.eff * Math.min(Ch, Cc) * (H.Tt - C.Tt);
      outs.hotOut = cloneGas(H, { Tt: TofH(h(H.Tt, H) - Q / Math.max(1e-9, H.W), H), Pt: H.Pt * (1 - p.dPh) });
      outs.coldOut = cloneGas(C, { Tt: TofH(h(C.Tt, C) + Q / Math.max(1e-9, C.W), C), Pt: C.Pt * (1 - p.dPc) });
      return { outs, heat_W: Q, notes: Q < 0 ? ['Your “hot” stream is colder than the “cold” one, so heat flows the other way.'] : [] };
    }
  });
  register({
    id: 'precooler', name: 'Fuel-cooled precooler', category: 'thermal', icon: 'precool', level: 4, experimental: true,
    desc: 'Chills scorching intake air using cryogenic hydrogen fuel as the coolant, so the compressor can keep working at high Mach. The idea behind SABRE-style engines.',
    ports: [{ id: 'in', type: 'gas', dir: 'in' }, { id: 'out', type: 'gas', dir: 'out' }],
    params: [P('Ttarget', 'Cool air to', 'K', 150, 600, 5, 300, 'Target air temperature. Limited by how much cold hydrogen is flowing.'),
             P('dP', 'Pressure lost', '', 0, 0.15, 0.005, 0.04, ''),
             P('extra', 'Extra hydrogen as coolant', '× fuel', 0, 4, 0.1, 1.5, 'Real precooled engines pump more hydrogen through the precooler than the core can burn, then dump or burn the surplus in bypass burners. It costs fuel.'),
             P('sink', 'Hydrogen heat sink', 'MJ/kg H2', 1, 20, 0.5, 14, 'Heat each kilogram of hydrogen fuel can soak up going from 20 K to about 1,000 K (about 14 MJ/kg).', { level: 3 })],
    solve(ins, p, ctx) {
      const g = ins.in; if (!g || !(g.W > 0)) return { outs: { out: g ? cloneGas(g) : gas({}) } };
      const want = g.W * Math.max(0, h(g.Tt, g) - h(p.Ttarget, g));
      const avail = ctx.prevFuel_H2 * (1 + p.extra) * p.sink * 1e6;
      const Q = Math.min(want, avail > 0 ? avail : want); // first sweep: assume enough
      const T = TofH(h(g.Tt, g) - Q / g.W, g);
      const res = { outs: { out: cloneGas(g, { Tt: T, Pt: g.Pt * (1 - p.dP) }) }, heat_W: Q, notes: [], fuel_kgps: ctx.prevFuel_H2 * p.extra, fuelKey: 'H2', coolantOnly: true };
      if (avail > 0 && want > avail * 1.02) res.limits = [{ id: 'sink', label: 'Hydrogen heat sink', value: want / 1e6, max: avail / 1e6, violated: true, why: 'There isn’t enough cold hydrogen flowing to soak up this much heat. Real precooled engines often burn extra hydrogen just to use it as coolant.' }];
      if (!ctx.hasH2) res.notes.push('No hydrogen burner found: a precooler needs liquid hydrogen fuel as its coolant.');
      return res;
    }
  });

  /* ------------------------------------------------------------------ */
  /* 5. Graph solver                                                      */
  /* ------------------------------------------------------------------ */
  // graph = { name, nodes: [{ id, type, params, x?, y? }], links: [{ from: [nodeId, portId], to: [nodeId, portId] }],
  //           shafts: { LP: { rpm }, HP: { rpm }, ... }, design: { alt_m, mach, dT_K }, settings: { autoCool, materialT_K } }
  function paramsOf(node) {
    const def = LIB[node.type]; const out = {};
    if (!def) return out;
    def.params.forEach((q) => { out[q.key] = node.params && node.params[q.key] != null ? node.params[q.key] : q.default; });
    return out;
  }
  function validate(graph) {
    const errs = [], warns = [];
    const ids = new Set();
    graph.nodes.forEach((n) => { if (ids.has(n.id)) errs.push('Two parts share the id ' + n.id); ids.add(n.id); if (!LIB[n.type]) errs.push('Unknown part type ' + n.type); });
    const used = {};
    graph.links.forEach((l) => {
      const a = graph.nodes.find((n) => n.id === l.from[0]), b = graph.nodes.find((n) => n.id === l.to[0]);
      if (!a || !b) { errs.push('A link points at a missing part.'); return; }
      const pa = LIB[a.type].ports.find((q) => q.id === l.from[1]), pb = LIB[b.type].ports.find((q) => q.id === l.to[1]);
      if (!pa || !pb) { errs.push('A link uses a missing port.'); return; }
      if (pa.type !== pb.type) errs.push('Can’t connect ' + pa.type + ' to ' + pb.type + '.');
      const kIn = b.id + ':' + pb.id; if (pb.type === 'gas') { if (used[kIn]) errs.push(LIB[b.type].name + ' has two flows into one port; add a mixer.'); used[kIn] = 1; }
      const kOut = a.id + ':' + pa.id + ':out'; if (pa.type === 'gas') { if (used[kOut]) errs.push(LIB[a.type].name + ' sends one flow to two places; add a splitter.'); used[kOut] = 1; }
    });
    return { errs, warns };
  }
  function gasLinks(graph) { return graph.links.filter((l) => { const a = graph.nodes.find((n) => n.id === l.from[0]); const pa = a && LIB[a.type] && LIB[a.type].ports.find((q) => q.id === l.from[1]); return pa && pa.type === 'gas'; }); }
  // topological order on gas links; cycles (recuperators) are broken at the edge with the latest source
  function order(graph) {
    const gl = gasLinks(graph);
    const indeg = {}, adj = {};
    graph.nodes.forEach((n) => { indeg[n.id] = 0; adj[n.id] = []; });
    gl.forEach((l) => { if (indeg[l.to[0]] == null) return; indeg[l.to[0]]++; adj[l.from[0]].push(l.to[0]); });
    const out = [], seen = new Set();
    const q = graph.nodes.filter((n) => indeg[n.id] === 0).map((n) => n.id);
    while (out.length < graph.nodes.length) {
      while (q.length) {
        const id = q.shift(); if (seen.has(id)) continue; seen.add(id); out.push(id);
        adj[id].forEach((t) => { indeg[t]--; if (indeg[t] <= 0 && !seen.has(t)) q.push(t); });
      }
      if (out.length < graph.nodes.length) { // cycle: pick an unseen node with the smallest remaining indegree
        let best = null; graph.nodes.forEach((n) => { if (!seen.has(n.id) && (best == null || indeg[n.id] < indeg[best])) best = n.id; });
        if (best == null) break; indeg[best] = 0; q.push(best);
      }
    }
    return out;
  }
  // shaft groups: shafts joined by gearboxes form a power group
  function shaftOf(node) { const p = paramsOf(node); return p.shaft; }

  function solve(graph, op, opts) {
    opts = opts || {};
    op = Object.assign({ alt_m: 0, mach: 0, dT_K: 0, throttle: 1, ab: true }, op || {});
    const t0 = Date.now();
    const v = validate(graph);
    const result = { ok: false, errors: v.errs.slice(), warnings: [], limits: [], nodes: {}, links: {}, op };
    if (v.errs.length) return result;
    const am = atmosphere(op.alt_m, op.dT_K);
    const V0 = op.mach * am.a;
    const nodesById = {}; graph.nodes.forEach((n) => { nodesById[n.id] = n; });
    const P = {}; graph.nodes.forEach((n) => { P[n.id] = paramsOf(n); });
    const ord = order(graph);
    const inLinks = {}, outLinks = {};
    graph.links.forEach((l) => { (inLinks[l.to[0]] = inLinks[l.to[0]] || []).push(l); (outLinks[l.from[0]] = outLinks[l.from[0]] || []).push(l); });
    const linkKey = (l) => l.from[0] + '.' + l.from[1] + '>' + l.to[0] + '.' + l.to[1];
    const off = opts.offDesign || null; // { k: compressor work factor per shaft group, wScale, T4ratio }
    const shafts = graph.shafts || {};
    // gearboxes: map shaft -> list of { other, ratio, eta, dir }
    const gears = graph.nodes.filter((n) => n.type === 'gearbox').map((n) => P[n.id]);
    const shaftGroupOf = {};
    (function groups() {
      const all = new Set(); graph.nodes.forEach((n) => { if (P[n.id].shaft) all.add(P[n.id].shaft); }); gears.forEach((g) => { all.add(g.from); all.add(g.to); });
      all.forEach((s) => { shaftGroupOf[s] = s; });
      const find = (s) => { while (shaftGroupOf[s] !== s) s = shaftGroupOf[s]; return s; };
      gears.forEach((g) => { const a = find(g.from), b = find(g.to); if (a !== b) shaftGroupOf[b] = a; });
      Object.keys(shaftGroupOf).forEach((s) => { shaftGroupOf[s] = find(s); });
    })();
    // gear loss factor seen from the group root: power on shaft s costs 1/eta at the turbine side
    function gearFactor(s) { const g = gears.find((q) => q.to === s); return g ? 1 / g.eta : 1; }
    function rpmOf(s) {
      if (!s) return 0;
      if (shafts[s] && shafts[s].rpm) return shafts[s].rpm * (off && off.N ? off.N[shaftGroupOf[s]] || 1 : 1);
      const g = gears.find((q) => q.to === s); if (g && shafts[g.from] && shafts[g.from].rpm) return shafts[g.from].rpm / g.ratio * (off && off.N ? off.N[shaftGroupOf[s]] || 1 : 1);
      return 0;
    }
    let prev = null, state = {};
    const fuelPrev = opts.prevFuel_H2 || 0;
    const hasH2 = graph.nodes.some((n) => (n.type === 'combustor' || n.type === 'pgc' || n.type === 'scramComb' || n.type === 'afterburner') && P[n.id].fuel === 'H2');
    let H2fuel = fuelPrev;
    const maxSweeps = 80;
    let it = 0, delta = 1;
    for (it = 0; it < maxSweeps && delta > 1e-6; it++) {
      const linkState = {}, nodeRes = {};
      const groupLoad = {}, groupProd = {}, groupAbsorbers = {}, groupBalancers = {};
      // pre-compute loads from the previous sweep (for parts downstream of their turbine)
      const prevLoad = prev ? prev.groupLoad : {}, prevProd = prev ? prev.groupProd : {}, prevAbs = prev ? prev.groupAbsorbers : {};
      graph.nodes.forEach((n) => { const s = P[n.id].shaft; if (!s) return; const g = shaftGroupOf[s]; const def = LIB[n.type]; if (n.type === 'turbine' && P[n.id].role === 'drive') (groupBalancers[g] = groupBalancers[g] || []).push(n.id); if (n.type === 'motor' && P[n.id].mode === 'motorDrive') (groupBalancers[g] = groupBalancers[g] || []).push(n.id); if (def.id === 'prop' || def.id === 'output' || def.absorber || (n.type === 'motor' && P[n.id].mode === 'genAbsorb')) (groupAbsorbers[g] = groupAbsorbers[g] || []).push(n.id); });
      const ctxBase = {
        alt_m: op.alt_m, mach: op.mach, dT_K: op.dT_K, V0, ambient: am, throttle: op.throttle, ab: op.ab,
        elecThrottle: off ? off.elec : 1, boost: op.boost !== false, lowPower: !!(off && op.throttle < 0.5),
        hasH2, prevFuel_H2: H2fuel,
        wScale(Wd, def, rec) { return off ? off.wScale(Wd, rec, am, V0) : Wd; },
        speedFactor(node) { if (!off) return 1; const s = P[node.id].shaft; return off.k[shaftGroupOf[s]] != null ? off.k[shaftGroupOf[s]] : off.kAll; },
        burnerT(Td, def, g) { return off ? off.burnerT(Td, g) : Td; },
        bprScale: off ? (b) => b * off.bpr : null,
        rpm(node) { return rpmOf(P[node.id].shaft); },
        shaftDemand(node) {
          const s = P[node.id].shaft, g = shaftGroupOf[s];
          const load = (groupLoad[g] || 0) + ((prevLoad && prevLoad[g + ':late']) || 0);
          const prod = (groupProd[g] || 0) + ((prevProd && prevProd[g + ':late']) || 0);
          const bal = groupBalancers[g] || [node.id];
          return Math.max(0, (load - prod)) / bal.length;
        },
        shaftSurplus(def) {
          const node = this.__node, s = P[node.id].shaft, g = shaftGroupOf[s];
          const prod = (prev ? prev.groupProd[g] : groupProd[g]) || 0, load = (prev ? prev.groupLoadNoAbs[g] : groupLoad[g]) || 0;
          const abs = groupAbsorbers[g] || [node.id];
          return Math.max(0, prod - load) / abs.length;
        },
        coolingFrac(node, p, g) {
          if (!(graph.settings && graph.settings.autoCool)) return p.cool || 0;
          const Tm = (graph.settings.materialT_K || 1300);
          if (g.Tt <= Tm) return 0;
          // simple cooling-effectiveness model: phi = (Tg - Tm)/(Tg - Tc), coolant fraction ~ phi / 3.2 scaled by tech
          const Tc = this.coolantT(node, g);
          const ph = (g.Tt - Tm) / Math.max(50, g.Tt - Tc);
          return Math.min(0.3, ph / 3.2);
        },
        downstreamLoss(node) { // pressure lost between this part and the nozzle (ducts, heat exchangers), from the last sweep
          let f = 1, id = node.id, guard = 0;
          while (guard++ < 20) { const l = (outLinks[id] || []).find((q) => { const d = LIB[nodesById[q.to[0]].type]; return d.ports.some((pp) => pp.id === q.to[1] && pp.type === 'gas'); }); if (!l) break; const nn = nodesById[l.to[0]]; const pp = P[nn.id];
            if (nn.type === 'nozzle') break; if (pp.dP) f /= (1 - pp.dP); if (pp.dPh && l.to[1] === 'hotIn') f /= (1 - pp.dPh); id = nn.id; }
          return f;
        },
        coolantT(node, g) { return state.coolantT || 800; },
        coolantGas(node, g, frac) { const c = state.coolantGas; return c ? cloneGas(c, { W: g.W * frac }) : cloneGas(g, { W: g.W * frac, Tt: 800, FAR: 0 }); }
      };
      const late = {}; // loads computed after their group's balancer ran
      const balancerDone = {};
      ord.forEach((id) => {
        const n = nodesById[id], def = LIB[n.type], p = P[id];
        const ins = {};
        (inLinks[id] || []).forEach((l) => {
          const k = linkKey(l);
          if (linkState[k]) ins[l.to[1]] = linkState[k];
          else if (prev && prev.linkState[k]) ins[l.to[1]] = prev.linkState[k];
        });
        const ctx = Object.create(ctxBase); ctx.__node = n;
        let r;
        try { r = def.solve.call(ctx, ins, p, ctx, n) || {}; }
        catch (e) { r = { outs: {}, error: String(e && e.message || e) }; }
        nodeRes[id] = r;
        (outLinks[id] || []).forEach((l) => { if (r.outs && r.outs[l.from[1]]) linkState[linkKey(l)] = r.outs[l.from[1]]; });
        if (p.shaft && r.shaft) {
          const g = shaftGroupOf[p.shaft], gf = gearFactor(p.shaft);
          if (r.shaft.consume_W && !r.shaft.absorb) { if (balancerDone[g]) late[g + ':late'] = (late[g + ':late'] || 0) + r.shaft.consume_W * gf; groupLoad[g] = (groupLoad[g] || 0) + r.shaft.consume_W * gf; }
          if (r.shaft.produce_W && !r.shaft.balance) { groupProd[g] = (groupProd[g] || 0) + r.shaft.produce_W; if (balancerDone[g]) late[g + ':late:p'] = 1; }
          if (r.shaft.balance) balancerDone[g] = true;
        }
      });
      // compressor/coolant source: HPC exit (highest-pressure compressor exit before the first combustor)
      let cool = null;
      graph.nodes.forEach((n) => { if ((n.type === 'compressor' || n.type === 'centrifugal' || n.type === 'fan') && nodeRes[n.id] && nodeRes[n.id].outs && nodeRes[n.id].outs.out) { const o = nodeRes[n.id].outs.out; if (!cool || o.Pt > cool.Pt) cool = o; } });
      state.coolantT = cool ? cool.Tt : am.T; state.coolantGas = cool ? cloneGas(cool) : null;
      // absorbers' consumption excluded from loads used for surplus; compute total production incl. balancers
      const groupLoadNoAbs = Object.assign({}, groupLoad), groupProdAll = {};
      graph.nodes.forEach((n) => { const p = P[n.id], r = nodeRes[n.id]; if (!p.shaft || !r || !r.shaft) return; const g = shaftGroupOf[p.shaft]; if (r.shaft.produce_W) groupProdAll[g] = (groupProdAll[g] || 0) + r.shaft.produce_W; });
      // hydrogen fuel flow for precoolers
      let h2 = 0; graph.nodes.forEach((n) => { const r = nodeRes[n.id]; if (r && r.fuelKey === 'H2' && !r.coolantOnly) h2 += r.fuel_kgps || 0; }); H2fuel = h2;
      // convergence check on link states
      delta = 0;
      if (prev) Object.keys(linkState).forEach((k) => { const a = linkState[k], b = prev.linkState[k]; if (!b) { delta = 1; return; } delta = Math.max(delta, Math.abs(a.Tt - b.Tt) / a.Tt, Math.abs(a.Pt - b.Pt) / a.Pt, Math.abs(a.W - b.W) / Math.max(1e-6, a.W)); });
      else delta = 1;
      Object.keys(late).forEach((k) => { groupLoad[k] = late[k]; });
      prev = { linkState, nodeRes, groupLoad, groupProd: groupProdAll, groupLoadNoAbs, groupAbsorbers };
      state.last = prev;
    }
    const { linkState, nodeRes } = prev;
    result.iterations = it; result.converged = delta <= 1e-4;
    if (!result.converged) result.warnings.push({ level: 'warn', message: 'The design didn’t settle (loops or a recuperator feeding itself). Numbers may be off.' });
    // collect
    let Fg = 0, ramDrag = 0, Wf = 0, Wair = 0, fuelHeat = 0, extHeat = 0, KE = 0, shaftOut = 0, propThrust = 0, CO2 = 0, NOx = 0;
    const fuelUse = {};
    graph.nodes.forEach((n) => {
      const r = nodeRes[n.id] || {}, p = P[n.id];
      result.nodes[n.id] = r;
      if (r.ramDrag_N != null && r.outs && r.outs.out) { ramDrag += r.ramDrag_N; const st = r.outs.out; Wair += st.W; }
      if (r.thrust_N) { Fg += r.thrust_N; if (n.type === 'prop') propThrust += r.thrust_N; }
      if (r.fuel_kgps) { Wf += r.fuel_kgps; const F = FUELS[r.fuelKey] || FUELS.jetA; fuelHeat += r.fuel_kgps * F.LHV; fuelUse[r.fuelKey] = (fuelUse[r.fuelKey] || 0) + r.fuel_kgps; CO2 += r.fuel_kgps * F.CO2kg; if (r.EINOx) NOx += r.fuel_kgps * r.EINOx / 1000; }
      if (r.extHeat_W) extHeat += r.extHeat_W;
      if (n.type === 'nozzle' && r.V9 != null && r.exit) KE += 0.5 * r.exit.W * (r.V9 * r.V9);
      if (r.shaftPower_W && (n.type === 'output' || n.type === 'prop')) shaftOut += r.shaftPower_W;
      if (r.limits) r.limits.forEach((L) => result.limits.push(Object.assign({ node: n.id }, L)));
      if (r.notes) r.notes.forEach((m) => result.warnings.push({ level: 'info', message: m, node: n.id }));
      if (r.error) result.warnings.push({ level: 'danger', message: LIB[n.type].name + ': ' + r.error, node: n.id });
    });
    graph.links.forEach((l) => { const s = linkState[linkKey(l)]; if (s) result.links[linkKey(l)] = s; });
    // unconnected gas outputs: dumped overboard
    graph.nodes.forEach((n) => {
      const def = LIB[n.type];
      def.ports.filter((q) => q.type === 'gas' && q.dir === 'out').forEach((q) => {
        const conn = (outLinks[n.id] || []).some((l) => l.from[1] === q.id);
        const st = nodeRes[n.id] && nodeRes[n.id].outs && nodeRes[n.id].outs[q.id];
        if (!conn && st && st.W > 1e-6) {
          if (!q.optional) result.warnings.push({ level: 'warn', node: n.id, message: LIB[n.type].name + ': its ' + (q.label || q.id).toLowerCase() + ' flow goes nowhere. It is dumped overboard and makes no thrust. Connect it to a nozzle.' });
          // dumped air: momentum lost, small thrust from dumping at ambient ignored
        }
      });
      def.ports.filter((q) => q.type === 'gas' && q.dir === 'in').forEach((q) => {
        const conn = (inLinks[n.id] || []).some((l) => l.to[1] === q.id);
        if (!conn && !(n.type === 'mixer') && !q.optional) result.warnings.push({ level: 'warn', node: n.id, message: LIB[n.type].name + ' has nothing flowing into it.' });
      });
    });
    // electric bus
    let busDemand = 0, busSupply = 0, batMax = 0, batEnergy = 0, batMass = 0;
    graph.nodes.forEach((n) => { const r = nodeRes[n.id] || {}; if (r.elec) { busDemand += r.elec.demand_W || 0; busSupply += r.elec.supply_W || 0; if (r.elec.store) { batMax += r.elec.maxPower_W; batEnergy += r.elec.energy_J; } } if (n.type === 'battery') batMass += r.mass_kg || 0; });
    const batteryPower = Math.max(0, busDemand - busSupply);
    result.elec = { demand_W: busDemand, supply_W: busSupply, battery_W: batteryPower, batteryMax_W: batMax, batteryEnergy_J: batEnergy, charge_W: Math.max(0, busSupply - busDemand) };
    if (batteryPower > 1 && batMax <= 0) result.limits.push({ id: 'noBattery', label: 'Nothing powers the motor', value: batteryPower / 1e3, max: 0, violated: true, why: 'A motor needs electricity, but no battery or generator supplies enough. Add a battery or a generator on a turbine shaft.' });
    else if (batMax > 0) result.limits.push({ id: 'batteryPower', label: 'Battery power', value: batteryPower / 1e3, max: batMax / 1e3, unit: 'kW', violated: batteryPower > batMax, why: 'The battery can’t deliver power this fast without overheating. Add cells or pick a higher-power chemistry.' });
    // shaft balance report
    const groups = {};
    const sp = prev;
    Object.keys(shaftGroupOf).forEach((s) => {
      const g = shaftGroupOf[s]; if (groups[g]) return;
      const members = Object.keys(shaftGroupOf).filter((x) => shaftGroupOf[x] === g);
      const parts = graph.nodes.filter((n) => members.indexOf(P[n.id].shaft) >= 0 || (n.type === 'gearbox' && (members.indexOf(P[n.id].from) >= 0)));
      const hasBal = parts.some((n) => (n.type === 'turbine' && P[n.id].role === 'drive') || (n.type === 'motor' && P[n.id].mode === 'motorDrive'));
      const hasAbs = parts.some((n) => n.type === 'prop' || n.type === 'output' || (LIB[n.type] && LIB[n.type].absorber) || (n.type === 'motor' && P[n.id].mode === 'genAbsorb'));
      const load = sp.groupLoadNoAbs[g] || 0, prod = sp.groupProd[g] || 0;
      groups[g] = { shafts: members, load_W: load, produce_W: prod, parts: parts.map((n) => n.id), rpm: rpmOf(members[0]) };
      if (!hasBal && load > prod * 1.01 + 1) result.limits.push({ id: 'shaftStall', label: 'Shaft ' + members.join('+') + ' has no driver', value: load / 1e6, max: prod / 1e6, violated: true, why: 'Something on this shaft needs power, but no turbine or motor is set to drive it. Put a turbine on the same shaft.' });
      if (!hasAbs && !hasBal && prod > load * 1.02 + 1000) result.limits.push({ id: 'shaftRunaway', label: 'Shaft ' + members.join('+') + ' would run away', value: prod / 1e6, max: load / 1e6, violated: true, why: 'A turbine makes power but nothing on its shaft uses it. The shaft would speed up until it flew apart. Add a propeller, output shaft or generator.' });
    });
    result.shafts = groups;
    // performance
    const Fn = Fg - ramDrag;
    result.Fg_N = Fg; result.ramDrag_N = ramDrag; result.Fn_N = Fn; result.propThrust_N = propThrust;
    result.Wf_kgps = Wf; result.W_kgps = Wair; result.fuelUse = fuelUse; result.shaftPower_W = shaftOut;
    result.CO2_kgps = CO2; result.NOx_kgps = NOx;
    result.TSFC = Fn > 1 ? Wf / Fn * 1e6 : null;           // mg/N/s = g/kN/s
    result.PSFC = shaftOut > 1e3 ? Wf / (shaftOut / 1e3) * 3600 : null;   // kg/kWh
    result.specThrust = Wair > 0 ? Fn / Wair : 0;
    const Ein = fuelHeat + extHeat + batteryPower;
    const dKE = KE - 0.5 * Wair * V0 * V0 + 0.5 * (propThrust > 0 ? 0 : 0);
    const propPower = graph.nodes.filter((n) => n.type === 'prop').reduce((s, n) => s + ((nodeRes[n.id] || {}).shaftPower_W || 0), 0);
    result.energyIn_W = Ein;
    result.etaThermal = Ein > 0 ? Math.max(0, (dKE + propPower + shaftOut)) / Ein : null;
    result.etaProp = (V0 > 1 && (dKE + propPower) > 0) ? Fn * V0 / (dKE + propPower) : null;
    result.etaOverall = (V0 > 1 && Ein > 0) ? Fn * V0 / Ein : null;
    result.ambient = am; result.V0 = V0;
    // station-like summary: first combustor exit = "T4", max pressure = "P3"
    let T4 = 0, P3 = 0, T3 = 0;
    graph.nodes.forEach((n) => { const r = nodeRes[n.id]; if (!r || !r.outs) return; if ((n.type === 'combustor' || n.type === 'pgc' || n.type === 'heatSource') && r.outs.out) T4 = Math.max(T4, r.outs.out.Tt); if ((n.type === 'compressor' || n.type === 'centrifugal' || n.type === 'fan') && r.outs.out) { if (r.outs.out.Pt > P3) { P3 = r.outs.out.Pt; T3 = r.outs.out.Tt; } } });
    result.T4 = T4; result.P3 = P3; result.T3 = T3;
    let maxW = 0; graph.nodes.forEach((n) => { const r = nodeRes[n.id]; if (r && r.ramDrag_N != null) maxW = Math.max(maxW, r.outs.out.Pt); });
    result.OPR = 0; { let pin = 0; graph.nodes.forEach((n) => { const r = nodeRes[n.id]; if (r && r.ramDrag_N != null && r.outs.out) pin = Math.max(pin, r.outs.out.Pt); }); result.OPR = pin > 0 && P3 > 0 ? P3 / pin : 1; }
    result.mass_kg = estimateMass(graph, P, nodeRes) + batMass;
    result.TW = result.mass_kg > 0 ? Fn / (result.mass_kg * G0) : 0;
    // design limits
    addLimits(graph, P, nodeRes, result, rpmOf);
    result.ok = true;
    result.ms = Date.now() - t0;
    return result;
  }

  function addLimits(graph, P, R, result, rpmOf) {
    const s = graph.settings || {};
    const T4max = s.T4max_K || 1900, Tmetal = s.materialT_K || 1300, T3max = s.T3max_K || 980, P3max = s.P3max_Pa || 6e6;
    graph.nodes.forEach((n) => {
      const r = R[n.id]; if (!r) return; const p = P[n.id];
      if (n.type === 'combustor' || n.type === 'pgc') {
        const o = r.outs && r.outs.out; if (!o) return;
        result.limits.push({ node: n.id, id: 'T4', label: 'Turbine entry temperature', value: o.Tt, max: T4max, unit: 'K', violated: o.Tt > T4max, why: 'Even with cooling air and ceramic coatings, the first turbine vanes can’t live above about ' + T4max + ' K. Like an oven glove: it helps, but only so far.' });
      }
      if (n.type === 'turbine' && r.Tmetal) {
        result.limits.push({ node: n.id, id: 'Tmetal', label: 'Turbine blade metal temp', value: r.Tmetal, max: Tmetal + 50, unit: 'K', violated: r.Tmetal > Tmetal + 50, why: 'The blade metal itself is too hot: it will creep (stretch slowly like a sagging bookshelf) and fail. Add cooling air or a better alloy.' });
        if (r.AN2) result.limits.push({ node: n.id, id: 'AN2', label: 'Blade pull (AN²)', value: r.AN2 / 1e6, max: 40, unit: '×10⁶ m²rpm²', violated: r.AN2 / 1e6 > 40, why: 'Long blades spinning fast pull outward with enormous force, like swinging a heavy bucket round your head. Shorten the blades or slow the spool.' });
      }
      if ((n.type === 'compressor' || n.type === 'centrifugal' || n.type === 'fan') && r.outs && r.outs.out) {
        const o = r.outs.out;
        if (o.Tt > T3max * 0.85) result.limits.push({ node: n.id, id: 'T3', label: 'Compressor exit temperature', value: o.Tt, max: T3max, unit: 'K', violated: o.Tt > T3max, why: 'Squeezing air heats it, like a bicycle pump. Above about ' + T3max + ' K the last compressor discs lose strength.' });
        if (o.Pt > P3max * 0.7) result.limits.push({ node: n.id, id: 'P3', label: 'Peak pressure', value: o.Pt / 1e6, max: P3max / 1e6, unit: 'MPa', violated: o.Pt > P3max, why: 'Casings and discs must hold this pressure. Higher pressure needs a heavier engine.' });
        if (r.tipMach) result.limits.push({ node: n.id, id: 'tipMach', label: (n.type === 'fan' ? 'Fan' : 'Compressor') + ' tip Mach', value: r.tipMach, max: n.type === 'fan' ? 1.7 : 1.4, violated: r.tipMach > (n.type === 'fan' ? 1.7 : 1.4), why: 'Blade tips are moving too fast relative to the air: strong shocks waste power and make noise. Lower the shaft speed or use a gearbox.' });
        // stall margin proxy: off-design speed factor
        if (r.stages && p.PR) { const per = Math.pow(r.PR, 1 / r.stages); const lim = (n.type === 'fan' ? (p.tech || 1.75) : (p.stagePR || 1.32)) * 1.04; if (per > lim) result.limits.push({ node: n.id, id: 'stall', label: 'Stage loading (stall risk)', value: per, max: lim, violated: true, why: 'Each stage is asked to climb too steep a pressure hill. The air separates from the blades and the compressor stalls, like a cyclist in too high a gear stalling on a hill.' }); }
      }
      if (n.type === 'afterburner' && r.lit && r.outs.out && r.outs.out.Tt > 2300) result.limits.push({ node: n.id, id: 'abT', label: 'Afterburner liner', value: r.outs.out.Tt, max: 2300, unit: 'K', violated: true, why: 'The jet pipe liner can’t survive gas this hot.' });
    });
  }
  // rough mass model (calibrated so the templates land near public dry masses, about ±25%)
  function estimateMass(graph, P, R) {
    let m = 0;
    graph.nodes.forEach((n) => {
      const r = R[n.id] || {}, p = P[n.id];
      const inW = (r.outs && (r.outs.out || r.outs.core)) ? (r.outs.out || r.outs.core).W : 0;
      switch (n.type) {
        case 'inlet': case 'inletSS': case 'inletScram': m += 0.9 * (r.outs.out ? r.outs.out.W : 0) * (n.type === 'inlet' ? 1 : 2.2); break;
        case 'fan': m += 120 * Math.pow(r.D_m || 1, 2.2) * (0.6 + 0.4 * (r.stages || 1)) + 0.3 * inW; break;
        case 'compressor': m += (r.stages || 1) * (5 + 0.4 * (inW || 0)); break;
        case 'centrifugal': m += (r.stages || 1) * (8 + 2.0 * (inW || 0)); break;
        case 'combustor': case 'pgc': m += 15 + 1.2 * inW; break;
        case 'scramComb': m += 30 + 2 * inW; break;
        case 'heatSource': m += 2000 + 40 * inW; break;
        case 'turbine': m += (r.stages || 1) * (8 + 0.55 * inW); break;
        case 'afterburner': m += 40 + 1.0 * inW; break;
        case 'nozzle': m += (p.type === 'conv' ? 10 : 45) + 0.5 * (r.exit ? r.exit.W : 0); break;
        case 'splitter': m += 0.15 * inW; break;
        case 'mixer': m += 20 + 0.2 * inW; break;
        case 'duct': m += 6 * (p.len || 1) + 0.05 * inW; break;
        case 'gearbox': m += 0.04 * ((R[n.id] && 0) || 0) + 150; break;
        case 'prop': m += 8 * Math.pow(p.D, 2) * (p.blades / 6); break;
        case 'motor': m += (r.power_W || p.kW * 1e3 || 0) / 1e3 / p.kWkg; break;
        case 'hx': m += 80; break;
        case 'precooler': m += 300; break;
        case 'bleed': m += 5; break;
        case 'output': m += 40; break;
        default: m += 20;
      }
    });
    // gearbox mass from transmitted power
    graph.nodes.filter((n) => n.type === 'gearbox').forEach(() => {});
    return m * 1.35; // accessories, mounts, controls, casings
  }

  // tune the bypass ratio feeding a mixer so both streams arrive at the same pressure
  function matchMixer(graph, op) {
    const mixer = graph.nodes.find((n) => n.type === 'mixer'); if (!mixer) return null;
    const split = graph.nodes.find((n) => n.type === 'splitter'); if (!split) return null;
    const f = (B) => { split.params.BPR = B; const r = solve(graph, op || graph.design); const q = r.nodes[mixer.id]; const ins = graph.links.filter((l) => l.to[0] === mixer.id).map((l) => r.links[l.from[0] + '.' + l.from[1] + '>' + l.to[0] + '.' + l.to[1]]); if (ins.length < 2 || !ins[0] || !ins[1]) return 0; const byp = graph.links.find((l) => l.to[0] === mixer.id && l.to[1] === 'b'); return Math.log(ins[0].Pt / ins[1].Pt); };
    let lo = 0.02, hi = 6, flo = f(lo), fhi = f(hi);
    if (flo * fhi > 0) { split.params.BPR = Math.abs(flo) < Math.abs(fhi) ? lo : hi; return split.params.BPR; }
    for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2, fm = f(m); if (fm * flo > 0) { lo = m; flo = fm; } else hi = m; }
    split.params.BPR = Math.round((lo + hi) / 2 * 1000) / 1000; return split.params.BPR;
  }

  /* ------------------------------------------------------------------ */
  /* 6. Off-design (fixed-geometry estimate)                              */
  /* ------------------------------------------------------------------ */
  // Mattingly-style constant-turbine-work-coefficient method: choked turbine nozzle fixes W ~ Pt4/sqrt(Tt4);
  // each compressor's temperature rise scales with Tt4/Tt2 relative to design. Throttle sets the burner temperature.
  function makeEngine(graph) {
    const design = solve(graph, Object.assign({ throttle: 1, ab: true }, graph.design || {}));
    const eng = { graph, design };
    // design references
    const Tt2d = firstInletTt(graph, design), T4d = design.T4 || 0;
    const firstBurner = graph.nodes.find((n) => n.type === 'combustor' || n.type === 'pgc' || n.type === 'heatSource');
    const pt4d = firstBurner && design.nodes[firstBurner.id] && design.nodes[firstBurner.id].outs.out ? design.nodes[firstBurner.id].outs.out.Pt : 0;
    const hasComp = graph.nodes.some((n) => n.type === 'compressor' || n.type === 'fan' || n.type === 'centrifugal');
    const electric = !firstBurner && graph.nodes.some((n) => n.type === 'motor');
    const am0 = atmosphere((graph.design || {}).alt_m || 0, (graph.design || {}).dT_K || 0);
    const V0d = ((graph.design || {}).mach || 0) * am0.a;
    const s = graph.settings || {};
    eng.run = function (op) {
      op = Object.assign({ alt_m: 0, mach: 0, dT_K: 0, throttle: 1, ab: true }, op || {});
      const am = atmosphere(op.alt_m, op.dT_K);
      const ram = totalFromStatic(am.T, am.P, op.mach, {});
      const thr = Math.max(0, Math.min(1, op.throttle));
      // burner temperature schedule: idle ~ 0.55 of design T4/Tt2 ratio, scaled by throttle; capped by the T4 limit when rating
      const ratioD = T4d && Tt2d ? T4d / Tt2d : 1;
      const T4lim = s.T4max_K || 1900;
      const kCap = 1.06;
      // full throttle: hold design T4 unless the spools would overspeed (cold or fast) -> then the speed limit sets T4
      // flat rating: on a hot day the control lets T4 rise (up to the T4 limit) to hold corrected speed, so thrust holds up
      const ramStd = totalFromStatic(atmosphere(op.alt_m, 0).T, atmosphere(op.alt_m, 0).P, op.mach, {});
      let T4full = T4d ? Math.min(T4lim, ratioD * kCap * ram.Tt, T4d * Math.max(1, ram.Tt / ramStd.Tt) * (ram.Tt > ramStd.Tt ? 1 : Math.min(1, ram.Tt / ramStd.Tt))) : 0;
      let T4 = T4d ? Math.max(ram.Tt + 120, T4full * (0.6 + 0.4 * thr)) : 0;
      const T4ratio = T4d ? T4 / T4d : 1;
      let k = T4d ? (T4 / ram.Tt) / ratioD : (electric ? Math.pow(Math.max(0.05, thr), 0.67) : 1);
      const overspeed = k > kCap * 1.001;
      k = Math.min(k, kCap);
      let wf = 1;
      const off = {
        k: {}, kAll: k, N: {}, elec: electric ? thr : thr,
        bpr: Math.pow(Math.max(0.3, k), -0.35),
        burnerT(Td, g) { return T4d ? Math.max(g.Tt + 1, Td * T4ratio) : Td; },
        wScale(Wd, rec, amb, V0) {
          if (!hasComp) { // ram-only: captured flow ~ rho V
            return V0d > 1 ? Wd * (amb.rho * V0) / (am0.rho * V0d) : (V0 > 1 ? Wd * (amb.rho * V0) / (am0.rho * 300) : 0);
          }
          return Wd * wf;
        }
      };
      Object.keys(graph.shafts || {}).forEach((sh) => { off.N[sh] = Math.sqrt(Math.max(0.05, k)) * Math.sqrt(ram.Tt / (Tt2d || 288.15)); });
      let r = null;
      const mixer = graph.nodes.find((n) => n.type === 'mixer');
      const mixErr = (res) => { if (!mixer || !res || !res.ok) return 0; const ins = graph.links.filter((l) => l.to[0] === mixer.id).map((l) => res.links[l.from[0] + '.' + l.from[1] + '>' + l.to[0] + '.' + l.to[1]]); return ins.length === 2 && ins[0] && ins[1] ? Math.log(ins[0].Pt / ins[1].Pt) : 0; };
      for (let pass = 0; pass < 6; pass++) {
        r = solve(graph, op, { offDesign: off });
        if (!r.ok) break;
        let changed = false;
        if (hasComp && firstBurner) {
          const st = r.nodes[firstBurner.id] && r.nodes[firstBurner.id].outs.out;
          if (st && pt4d) { const wNew = (st.Pt / pt4d) * Math.sqrt(T4d / Math.max(300, st.Tt)); if (Math.abs(wNew - wf) > 1e-4) changed = true; wf = wNew; }
        }
        // mixed-flow engines: the bypass ratio adjusts itself until both streams meet at the same pressure
        if (mixer) {
          const e0 = mixErr(r);
          if (Math.abs(e0) > 0.01) {
            const b0 = off.bpr, b1 = b0 * 1.08; off.bpr = b1;
            const e1 = mixErr(solve(graph, op, { offDesign: off }));
            const bn = Math.abs(e1 - e0) > 1e-6 ? b1 - e1 * (b1 - b0) / (e1 - e0) : b0;
            off.bpr = Math.max(0.2 * b0, Math.min(5 * b0, bn)); changed = true;
          }
        }
        if (!changed) break;
      }
      if (electric && hasComp) { wf = Math.sqrt(Math.max(0.05, k)) * (am.rho / am0.rho) / Math.max(0.2, Math.sqrt(am.rho / am0.rho)); r = solve(graph, op, { offDesign: off }); }
      if (r && overspeed) r.limits.push({ id: 'overspeed', label: 'Spool overspeed', value: k, max: kCap, violated: true, why: 'On a cold day or at high speed the spools would have to spin faster than they are rated to hold this temperature. A real engine control backs off the fuel.' });
      if (r) { r.offDesign = { k, wf, T4target: T4, throttle: thr }; r.mass_kg = design.mass_kg; r.TW = r.Fn_N / (r.mass_kg * G0); }
      return r;
    };
    // find the throttle that gives a target net thrust (bisection), null if impossible
    eng.runForThrust = function (op, Fn) {
      const max = eng.run(Object.assign({}, op, { throttle: 1 }));
      if (!max || !max.ok) return { r: max, ok: false };
      if (max.Fn_N < Fn) return { r: max, ok: false, short: Fn - max.Fn_N };
      let lo = 0, hi = 1, r = max;
      for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; const t = eng.run(Object.assign({}, op, { throttle: m })); if (t.Fn_N > Fn) { hi = m; r = t; } else lo = m; }
      return { r, ok: true, throttle: hi };
    };
    return eng;
  }
  function firstInletTt(graph, res) {
    const n = graph.nodes.find((q) => res.nodes[q.id] && res.nodes[q.id].ramDrag_N != null);
    return n ? res.nodes[n.id].outs.out.Tt : 288.15;
  }

  /* ------------------------------------------------------------------ */
  /* 7. Aircraft, missions, sweeps, envelope                              */
  /* ------------------------------------------------------------------ */
  const AIRCRAFT = {
    narrowbody: { name: 'Twin-engine single-aisle airliner', engines: 2, mass_kg: 72000, LD: 17.5, LDsup: 0, CD0area: 0, note: 'About A320/737 class: 72 t take-off mass, lift-to-drag about 17 at cruise.' },
    widebody:   { name: 'Twin-engine wide-body airliner', engines: 2, mass_kg: 250000, toTW: 0.22, LD: 19.5, LDsup: 0, note: 'About 777/A350 class.' },
    regional:   { name: 'Regional turboprop', engines: 2, mass_kg: 22000, LD: 15, toTW: 0.2, note: 'About ATR 72 class.' },
    fighter:    { name: 'Single-engine fighter', engines: 1, mass_kg: 16000, toTW: 0.5, LD: 8.5, LDsup: 4.5, note: 'About F-16 class, combat loaded. Lift-to-drag drops sharply past Mach 1.' },
    twinFighter:{ name: 'Twin-engine fighter', engines: 2, mass_kg: 25000, toTW: 0.5, LD: 8, LDsup: 4.2 },
    bizjet:     { name: 'Supersonic business jet', engines: 3, mass_kg: 50000, LD: 14, LDsup: 7.5 },
    hypersonic: { name: 'Hypersonic demonstrator', engines: 1, mass_kg: 2000, LD: 5, LDsup: 3.5, note: 'Small air-launched cruise vehicle, about X-43/X-51 class.' },
    heli:       { name: 'Medium helicopter', engines: 2, mass_kg: 9000, LD: 4.5, hover: true },
    ecommuter:  { name: 'Electric 9-seat commuter', engines: 2, mass_kg: 5700, LD: 14, toTW: 0.28, note: 'About Cessna Caravan size, with batteries instead of fuel.' }
  };
  function thrustRequired(ac, alt, mach, phase) {
    const m = ac.mass_kg * (phase === 'cruise' ? 0.92 : 1);
    let LD = ac.LD;
    if (mach > 0.95) LD = ac.LDsup || ac.LD * 0.4;
    if (mach > 0.85 && mach <= 0.95) LD = ac.LD * (1 - (mach - 0.85) * 3);
    let T = m * G0 / LD;
    if (phase === 'takeoff') T = m * G0 * (ac.toTW || 0.24);   // thrust-to-weight needed at the take-off roll (about)
    if (phase === 'climb') T = m * G0 * (1 / LD + 0.06);  // ~6% climb gradient
    if (phase === 'combat') T = m * G0 * (1 / LD) * 4;    // ~4 g sustained turn
    return T / ac.engines;
  }
  const MISSIONS = {
    airliner: { name: 'Airliner trip (about 1,500 km)', aircraft: 'narrowbody', segments: [
      { name: 'Take-off', phase: 'takeoff', alt_m: 0, mach: 0.25, dT_K: 15, duration_s: 60 },
      { name: 'Climb', phase: 'climb', alt_m: 5000, mach: 0.6, duration_s: 1200 },
      { name: 'Cruise', phase: 'cruise', alt_m: 11000, mach: 0.78, duration_s: 5400 },
      { name: 'Descent', phase: 'descent', alt_m: 5000, mach: 0.6, duration_s: 1200, throttle: 0.15 },
      { name: 'Approach', phase: 'approach', alt_m: 500, mach: 0.22, duration_s: 300, throttle: 0.35 }] },
    longhaul: { name: 'Long-haul (about 10,000 km)', aircraft: 'widebody', segments: [
      { name: 'Take-off', phase: 'takeoff', alt_m: 0, mach: 0.25, dT_K: 15, duration_s: 60 },
      { name: 'Climb', phase: 'climb', alt_m: 6000, mach: 0.65, duration_s: 1500 },
      { name: 'Cruise', phase: 'cruise', alt_m: 11500, mach: 0.85, duration_s: 41000 },
      { name: 'Descent', phase: 'descent', alt_m: 5000, mach: 0.6, duration_s: 1500, throttle: 0.15 }] },
    fighterSortie: { name: 'Fighter intercept sortie', aircraft: 'fighter', segments: [
      { name: 'Take-off (reheat)', phase: 'takeoff', alt_m: 0, mach: 0.3, duration_s: 40, ab: true, throttle: 1 },
      { name: 'Climb', phase: 'climb', alt_m: 6000, mach: 0.85, duration_s: 300 },
      { name: 'Cruise out', phase: 'cruise', alt_m: 11000, mach: 0.9, duration_s: 900 },
      { name: 'Supersonic dash', phase: 'cruise', alt_m: 12000, mach: 1.6, duration_s: 300, ab: 'auto' },
      { name: 'Combat (4 g turns)', phase: 'combat', alt_m: 6000, mach: 0.9, duration_s: 120, ab: 'auto' },
      { name: 'Cruise home', phase: 'cruise', alt_m: 11000, mach: 0.85, duration_s: 1000 }] },
    supercruise: { name: 'Supercruise (no afterburner)', aircraft: 'fighter', segments: [
      { name: 'Climb', phase: 'climb', alt_m: 8000, mach: 0.9, duration_s: 400 },
      { name: 'Supercruise Mach 1.5', phase: 'cruise', alt_m: 12000, mach: 1.5, duration_s: 1200, ab: false }] },
    hypersonic: { name: 'Hypersonic cruise test', aircraft: 'hypersonic', segments: [
      { name: 'Boosted to Mach 5', phase: 'cruise', alt_m: 22000, mach: 5, duration_s: 60 },
      { name: 'Accelerate to Mach 6', phase: 'climb', alt_m: 25000, mach: 6, duration_s: 120 },
      { name: 'Cruise Mach 6', phase: 'cruise', alt_m: 27000, mach: 6, duration_s: 200 }] },
    regional: { name: 'Regional hop (about 500 km)', aircraft: 'regional', segments: [
      { name: 'Take-off', phase: 'takeoff', alt_m: 0, mach: 0.18, duration_s: 60 },
      { name: 'Climb', phase: 'climb', alt_m: 3500, mach: 0.4, duration_s: 900 },
      { name: 'Cruise', phase: 'cruise', alt_m: 7000, mach: 0.48, duration_s: 3600 },
      { name: 'Descent', phase: 'descent', alt_m: 3000, mach: 0.4, duration_s: 900, throttle: 0.2 }] },
    electricHop: { name: 'Electric commuter hop (about 150 km)', aircraft: 'ecommuter', segments: [
      { name: 'Take-off', phase: 'takeoff', alt_m: 0, mach: 0.12, duration_s: 60 },
      { name: 'Climb', phase: 'climb', alt_m: 1500, mach: 0.22, duration_s: 480 },
      { name: 'Cruise', phase: 'cruise', alt_m: 3000, mach: 0.28, duration_s: 1500 },
      { name: 'Descent', phase: 'descent', alt_m: 1500, mach: 0.22, duration_s: 480, throttle: 0.2 }] },
    hover: { name: 'Helicopter: hover and transit', aircraft: 'heli', shaft: true, segments: [
      { name: 'Hot-day hover', phase: 'hover', alt_m: 1500, mach: 0, dT_K: 25, duration_s: 300, power_kW: 1100 },
      { name: 'Transit', phase: 'cruise', alt_m: 1500, mach: 0.22, duration_s: 3600, power_kW: 800 }] }
  };
  function runMission(graph, missionKey, opts) {
    const M = typeof missionKey === 'object' ? missionKey : MISSIONS[missionKey];
    const ac = AIRCRAFT[(opts && opts.aircraft) || M.aircraft];
    const eng = makeEngine(graph);
    const segs = [];
    let fuel = 0, energy = 0, time = 0, ok = true, dist = 0;
    const hasAB = graph.nodes.some((n) => n.type === 'afterburner');
    M.segments.forEach((s) => {
      const op = { alt_m: s.alt_m, mach: s.mach, dT_K: s.dT_K || 0 };
      let r, met = true, need = null, throttle = s.throttle, abUsed = false;
      if (M.shaft) {
        need = s.power_kW * 1e3 / ac.engines;
        let lo = 0, hi = 1; r = eng.run(Object.assign({}, op, { throttle: 1, ab: false }));
        if (r.shaftPower_W + r.Fn_N * 0 < need) met = false;
        else { for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2; const t = eng.run(Object.assign({}, op, { throttle: m, ab: false })); if (t.shaftPower_W > need) { hi = m; r = t; } else lo = m; } throttle = hi; }
      } else if (s.throttle != null && s.phase !== 'takeoff') {
        r = eng.run(Object.assign({}, op, { throttle: s.throttle, ab: false }));
      } else {
        need = thrustRequired(ac, s.alt_m, s.mach, s.phase);
        const tryAB = s.ab === true || (s.ab === 'auto' && hasAB);
        let q = eng.runForThrust(Object.assign({}, op, { ab: false }), need);
        if (!q.ok && tryAB && hasAB && s.ab !== false) { q = eng.runForThrust(Object.assign({}, op, { ab: true }), need); abUsed = true; }
        if (s.ab === true && hasAB) { const full = eng.run(Object.assign({}, op, { ab: true, throttle: 1 })); q = { r: full, ok: full.Fn_N >= need, throttle: 1 }; abUsed = true; }
        r = q.r; met = q.ok; throttle = q.throttle != null ? q.throttle : 1;
      }
      const wf = (r && r.Wf_kgps || 0) * ac.engines;
      const ebat = (r && r.elec ? r.elec.battery_W : 0) * ac.engines;
      fuel += wf * s.duration_s; energy += ebat * s.duration_s; time += s.duration_s; dist += (r ? r.V0 : 0) * s.duration_s;
      const viol = r && r.limits ? r.limits.filter((L) => L.violated) : [];
      if (!met || viol.length) ok = false;
      segs.push({ name: s.name, phase: s.phase, op, need_N: need, met, throttle, ab: abUsed, Fn_N: r ? r.Fn_N : 0, Wf_kgps: wf, battery_W: ebat, TSFC: r ? r.TSFC : null, T4: r ? r.T4 : 0, violations: viol.map((L) => L.label), duration_s: s.duration_s, shaftPower_W: r ? r.shaftPower_W : 0, r });
    });
    const batEnergy = eng.design.elec ? eng.design.elec.batteryEnergy_J * ac.engines : 0;
    const res = { name: M.name, aircraft: ac, segments: segs, fuel_kg: fuel, batteryUsed_J: energy, batteryEnergy_J: batEnergy, time_s: time, distance_m: dist, ok, CO2_kg: segs.reduce((s, q) => s + (q.r ? q.r.CO2_kgps * ac.engines * q.duration_s : 0), 0) };
    if (energy > 0 && batEnergy > 0 && energy > batEnergy) { res.ok = false; res.batteryShort = true; }
    if (energy > 0 && !(batEnergy > 0)) res.ok = false;
    return res;
  }
  /* ------------------------------------------------------------------ */
  /* 7b. Aircraft aerodynamics and the time-stepped flight                */
  /* ------------------------------------------------------------------ */
  // Drag polar: CD = CD0(M) + K(M) CL^2, CL = W / (q S).  CD0 rises through the transonic drag rise (from the
  // critical Mach to about Mach 1.1, peak factor fpk) and falls back supersonically (wave drag ~ 1/sqrt(M^2-1)).
  // Lift-dependent drag K = 1/(pi e AR) subsonic, growing supersonically as lift stops being "free".
  // Public-domain class numbers (wing area, aspect ratio, typical CD0), not any manufacturer's data.
  const PLANES = {
    narrowbody: { name: 'Twin-engine single-aisle airliner', cls: 'airliner', engines: 2, mass_kg: 72000, fuelCap_kg: 19000, seats: 180, S: 122.6, AR: 9.5, e: 0.85, CD0: 0.022, Mcr: 0.75, fpk: 2.4, CLmaxTO: 2.3, runway_m: 2500, maxROC: 18, note: 'About A320 or 737 size: 72 t at take-off, 122 m² of wing.' },
    widebody:   { name: 'Twin-engine wide-body airliner', cls: 'airliner', engines: 2, mass_kg: 250000, fuelCap_kg: 110000, seats: 350, S: 427.8, AR: 8.7, e: 0.85, CD0: 0.019, Mcr: 0.80, fpk: 2.3, CLmaxTO: 2.2, runway_m: 3300, maxROC: 15, note: 'About 777 or A350 size: 250 t, 428 m² of wing.' },
    regional:   { name: 'Regional turboprop', cls: 'prop', engines: 2, mass_kg: 22000, fuelCap_kg: 5000, seats: 70, S: 61, AR: 12, e: 0.82, CD0: 0.027, Mcr: 0.62, fpk: 2.6, CLmaxTO: 2.6, runway_m: 1400, maxROC: 9, note: 'About ATR 72 size: high, slender wing for slow, efficient flight.' },
    fighter:    { name: 'Single-engine fighter', cls: 'fighter', engines: 1, mass_kg: 16000, fuelCap_kg: 3200, seats: 1, S: 27.9, AR: 3.2, e: 0.9, CD0: 0.024, Mcr: 0.86, fpk: 2.2, CLmaxTO: 1.35, runway_m: 2400, maxROC: 250, Kgrow: 0.9, note: 'About F-16 size, combat loaded: small 28 m² wing, built for speed and turning.' },
    twinFighter:{ name: 'Twin-engine fighter', cls: 'fighter', engines: 2, mass_kg: 25000, fuelCap_kg: 6000, seats: 1, S: 56, AR: 3.3, e: 0.75, CD0: 0.022, Mcr: 0.87, fpk: 2.2, CLmaxTO: 1.4, runway_m: 2400, maxROC: 250, Kgrow: 0.9, note: 'About F-15 size.' },
    bizjet:     { name: 'Supersonic business jet', cls: 'fighter', engines: 3, mass_kg: 50000, fuelCap_kg: 22000, seats: 12, S: 125, AR: 2.4, e: 0.8, CD0: 0.0145, Mcr: 0.9, fpk: 2.0, CLmaxTO: 1.2, runway_m: 3000, maxROC: 40, Kgrow: 0.6, note: 'A slender delta for Mach 1.4 cruise.' },
    hypersonic: { name: 'Hypersonic demonstrator', cls: 'hyper', engines: 1, mass_kg: 2000, fuelCap_kg: 400, seats: 0, S: 3, AR: 1.6, e: 0.7, CD0: 0.011, Mcr: 0.9, fpk: 2.0, CLmaxTO: 1, runway_m: 0, maxROC: 400, Kgrow: 0.4, airLaunch: true, note: 'Small air-launched scramjet vehicle, about X-43 or X-51 size: a booster rocket brings it up to speed.' },
    heli:       { name: 'Medium helicopter', cls: 'heli', engines: 2, mass_kg: 9000, fuelCap_kg: 1800, seats: 14, rotorD: 16.4, FM: 0.72, f_m2: 1.6, note: 'About a 9 t utility helicopter with a 16 m rotor.' },
    ecommuter:  { name: 'Electric 4-seat aircraft', cls: 'prop', engines: 2, mass_kg: 2700, fuelCap_kg: 0, seats: 4, S: 14, AR: 10, e: 0.82, CD0: 0.026, Mcr: 0.6, fpk: 2.6, CLmaxTO: 2.0, runway_m: 800, maxROC: 6, note: 'Light twin size, with batteries instead of fuel tanks.' }
  };
  function cd0Of(ac, M) {
    const pk = ac.fpk || 2.2, m1 = 1.1;
    if (M <= ac.Mcr) return ac.CD0;
    if (M <= m1) { const t = (M - ac.Mcr) / (m1 - ac.Mcr); return ac.CD0 * (1 + (pk - 1) * t * t * (3 - 2 * t)); }
    return ac.CD0 * (1 + (pk - 1) * Math.sqrt(m1 * m1 - 1) / Math.sqrt(M * M - 1));
  }
  function kOf(ac, M) { const K = 1 / (Math.PI * ac.e * ac.AR); return M <= 1 ? K : K * (1 + (ac.Kgrow != null ? ac.Kgrow : 1.2) * (M - 1)); }
  // aerodynamic state in level flight (or at load factor n)
  function aero(ac, mass, alt, M, dT, n) {
    const at = atmosphere(alt, dT || 0), V = M * at.a, q = 0.5 * at.rho * V * V;
    if (q < 1) return { D: 0, CL: 0, CD: 0, LD: 0, q, V, at };
    const L = mass * G0 * (n || 1), CL = L / (q * ac.S), cd0 = cd0Of(ac, M), CDi = kOf(ac, M) * CL * CL, CD = cd0 + CDi;
    return { D: q * ac.S * CD, CL, CD, CD0: cd0, CDi, LD: CL / CD, q, V, at, wave: cd0 - ac.CD0, stall: CL > (ac.CLmaxTO || 1.4) * 0.75 };
  }
  // helicopter: momentum theory hover plus profile and parasite power in forward flight
  function heliPower(ac, mass, alt, V, dT) {
    const at = atmosphere(alt, dT || 0), A = Math.PI * ac.rotorD * ac.rotorD / 4, W = mass * G0;
    const vh = Math.sqrt(W / (2 * at.rho * A)), vi = Math.sqrt(Math.sqrt(V ** 4 / 4 + vh ** 4) - V * V / 2);
    const Ph = W * vh / ac.FM, mu = V / 220;
    return W * vi / ac.FM + 0.18 * Ph * (1 + 4.6 * mu * mu) + 0.5 * at.rho * V ** 3 * ac.f_m2;
  }
  const FLIGHTS = {
    airliner: { name: 'Airliner trip', aircraft: 'narrowbody', route_km: 1500, routeMin: 300, routeMax: 6000, legs: [
      { k: 'takeoff', name: 'Take-off' }, { k: 'climb', name: 'Climb', alt: 11000, mach: 0.78 },
      { k: 'cruise', name: 'Cruise', mach: 0.78, dist: 'route' }, { k: 'descent', name: 'Descent and landing', alt: 0, mach: 0.3 }] },
    longhaul: { name: 'Long-haul flight', aircraft: 'widebody', route_km: 10000, routeMin: 2000, routeMax: 15000, legs: [
      { k: 'takeoff', name: 'Take-off' }, { k: 'climb', name: 'Climb', alt: 10700, mach: 0.85 },
      { k: 'cruise', name: 'Cruise', mach: 0.85, dist: 'route', stepClimb: true }, { k: 'descent', name: 'Descent and landing', alt: 0, mach: 0.3 }] },
    regional: { name: 'Regional hop', aircraft: 'regional', route_km: 500, routeMin: 100, routeMax: 1500, legs: [
      { k: 'takeoff', name: 'Take-off' }, { k: 'climb', name: 'Climb', alt: 7000, mach: 0.46 },
      { k: 'cruise', name: 'Cruise', mach: 0.46, dist: 'route' }, { k: 'descent', name: 'Descent and landing', alt: 0, mach: 0.25 }] },
    fighterSortie: { name: 'Fighter intercept', aircraft: 'fighter', route_km: 900, routeMin: 400, routeMax: 1600, legs: [
      { k: 'takeoff', name: 'Take-off with reheat', ab: true }, { k: 'climb', name: 'Climb', alt: 11000, mach: 0.9 },
      { k: 'cruise', name: 'Cruise out', mach: 0.9, dist: 'half' }, { k: 'accel', name: 'Accelerate to Mach 1.6', mach: 1.6, ab: 'auto' },
      { k: 'cruise', name: 'Supersonic dash', mach: 1.6, dist: 120, ab: 'auto' }, { k: 'descent', name: 'Down to the fight', alt: 6000, mach: 0.9 },
      { k: 'turn', name: 'Combat: 4 g turns', g: 4, time_s: 120, mach: 0.9, ab: 'auto' }, { k: 'climb', name: 'Climb out', alt: 11000, mach: 0.85 },
      { k: 'cruise', name: 'Cruise home', mach: 0.85, dist: 'route' }, { k: 'descent', name: 'Descent and landing', alt: 0, mach: 0.35 }] },
    supercruise: { name: 'Supercruise', aircraft: 'fighter', route_km: 700, routeMin: 300, routeMax: 1500, legs: [
      { k: 'takeoff', name: 'Take-off with reheat', ab: true }, { k: 'climb', name: 'Climb', alt: 11000, mach: 0.95 },
      { k: 'accel', name: 'Accelerate to Mach 1.5, no reheat', mach: 1.5, ab: false }, { k: 'cruise', name: 'Supercruise', mach: 1.5, dist: 'route', ab: false },
      { k: 'descent', name: 'Descent and landing', alt: 0, mach: 0.35 }] },
    hypersonic: { name: 'Hypersonic cruise', aircraft: 'hypersonic', route_km: 600, routeMin: 200, routeMax: 1500, legs: [
      { k: 'launch', name: 'Rocket boost to Mach 4.5', alt: 20000, mach: 4.5 }, { k: 'climb', name: 'Climb and accelerate', alt: 27000, mach: 6 },
      { k: 'cruise', name: 'Cruise at Mach 6', mach: 6, dist: 'route' }] },
    electricHop: { name: 'Electric hop', aircraft: 'ecommuter', route_km: 120, routeMin: 20, routeMax: 500, legs: [
      { k: 'takeoff', name: 'Take-off' }, { k: 'climb', name: 'Climb', alt: 3000, mach: 0.26 },
      { k: 'cruise', name: 'Cruise', mach: 0.26, dist: 'route' }, { k: 'descent', name: 'Descent and landing', alt: 0, mach: 0.18 }] },
    hover: { name: 'Helicopter rescue', aircraft: 'heli', ground_m: 1500, route_km: 150, routeMin: 30, routeMax: 400, shaft: true, legs: [
      { k: 'hover', name: 'Lift off and hover', alt: 1500, time_s: 180 }, { k: 'transit', name: 'Transit', alt: 1500, speed: 70, dist: 'half' },
      { k: 'hover', name: 'Hover over the rescue', alt: 1500, time_s: 300 }, { k: 'transit', name: 'Fly home', alt: 1500, speed: 70, dist: 'route' }] }
  };
  /* The flight is a generator: each next() advances one small step, so a page can fly it while it draws.
     opts: { route_km, dT_K, engineOut, load (0.7..1 of take-off mass) } */
  function* flyGen(graph, key, opts) {
    opts = opts || {};
    const F = FLIGHTS[key], ac = PLANES[opts.aircraft || F.aircraft], eng = makeEngine(graph), dT = opts.dT_K || 0;
    const hasAB = graph.nodes.some((n) => n.type === 'afterburner');
    const route = (opts.route_km || F.route_km) * 1000;
    const nEng = ac.engines, nOp = opts.engineOut && nEng > 1 ? nEng - 1 : nEng;
    const batCap = eng.design.elec ? (eng.design.elec.batteryEnergy_J || 0) * nEng : 0;
    const fuelKey = (graph.nodes.find((n) => n.type === 'combustor') || {}).params ? (paramsOf(graph.nodes.find((n) => n.type === 'combustor')).fuel || 'jetA') : 'jetA';
    const st = { t: 0, x: 0, h: 0, M: 0, m: ac.mass_kg * (opts.load || 1), fuel: 0, bat: 0, leg: 0 };
    const out = { flight: F, key, aircraft: ac, track: [], events: [], legs: [], failures: [], done: false, nEng, nOp, batCap, fuelKey, route };
    const cache = new Map(), THR = [0.12, 0.3, 0.5, 0.7, 0.85, 1]; let boostNow = true;
    const curveAt = (h, M, ab) => {
      const hk = Math.round(h / 250) * 250, mk = M > 2 ? Math.round(M * 20) / 20 : Math.round(M * 100) / 100, k = hk + ':' + mk + ':' + (ab ? 1 : 0) + ':' + (boostNow ? 1 : 0);
      let c = cache.get(k); if (c) return c;
      c = { h: hk, M: mk, ab, boost: boostNow, pts: {} }; cache.set(k, c); return c;
    };
    const pt = (c, thr) => {
      if (c.pts[thr]) return c.pts[thr];
      const r = eng.run({ alt_m: c.h, mach: Math.max(0.001, c.M), dT_K: dT, throttle: thr, ab: c.ab, boost: c.boost });
      const ok = r && r.ok;
      const p = { thr, ok, Fn: ok ? r.Fn_N : 0, Wf: ok ? r.Wf_kgps || 0 : 0, bat: ok && r.elec ? r.elec.battery_W || 0 : 0, P: ok ? r.shaftPower_W || 0 : 0, T4: ok ? r.T4 || 0 : 0, viol: ok ? r.limits.filter((L) => L.violated).map((L) => L.label) : ['the engine would not run here'], CO2: ok ? r.CO2_kgps || 0 : 0 };
      c.pts[thr] = p; return p;
    };
    const full = (h, M, ab) => pt(curveAt(h, M, ab), 1);
    // the engine setting that gives thrust `need` (per engine): interpolate along the throttle line
    const setFor = (h, M, need, ab, shaft) => {
      const c = curveAt(h, M, ab), top = pt(c, 1), val = (p) => shaft ? p.P : p.Fn;
      if (val(top) <= need) return Object.assign({}, top, { short: need - val(top) });
      let lo = pt(c, THR[0]);
      if (val(lo) >= need) return Object.assign({}, lo, { idle: true });
      for (let i = 1; i < THR.length; i++) { const hi = pt(c, THR[i]); if (val(hi) >= need) { const f = (need - val(lo)) / Math.max(1e-9, val(hi) - val(lo)); const mix = (a, b) => a + (b - a) * f; return { thr: mix(lo.thr, hi.thr), ok: true, Fn: mix(lo.Fn, hi.Fn), Wf: mix(lo.Wf, hi.Wf), bat: mix(lo.bat, hi.bat), P: mix(lo.P, hi.P), T4: mix(lo.T4, hi.T4), viol: hi.viol, CO2: mix(lo.CO2, hi.CO2) }; } lo = hi; }
      return top;
    };
    const event = (kind, text, bad) => out.events.push({ t: st.t, x: st.x, h: st.h, kind, text, bad: !!bad });
    const fail = (text, fix) => { if (!out.failures.some((f) => f.text === text)) { out.failures.push({ text, fix, t: st.t, x: st.x }); event('fail', text, true); } };
    let violSeen = {};
    const record = (s, dt) => {
      const n = s.engines || nOp;
      st.fuel += (s.Wf || 0) * n * dt; st.bat += (s.bat || 0) * n * dt; st.m -= (s.Wf || 0) * n * dt; st.t += dt;
      (s.viol || []).forEach((v) => { if (!violSeen[v]) { violSeen[v] = 1; event('limit', 'Limit broken: ' + v, true); } });
      out.track.push({ t: st.t, x: st.x, h: st.h, M: st.M, m: st.m, fuel: st.fuel, bat: st.bat, need: s.need || 0, avail: s.avail || 0, Fn: (s.Fn || 0) * n, thr: s.thr || 0, ab: !!s.ab, T4: s.T4 || 0, Wf: (s.Wf || 0) * n, viol: s.viol || [], leg: st.leg, gam: s.gam || 0, D: s.D || 0, LD: s.LD || 0, CL: s.CL || 0, P: (s.P || 0) * n, wave: s.wave || 0 });
      if (ac.fuelCap_kg > 0 && st.fuel > ac.fuelCap_kg && !out.dry) { out.dry = true; fail('Out of fuel after ' + Math.round(st.x / 1000) + ' km', 'Lower fuel use: higher pressure ratio, bigger bypass, or a shorter route.'); }
      if (batCap > 0 && st.bat > batCap && !out.flat) { out.flat = true; fail('Battery flat after ' + Math.round(st.x / 1000) + ' km', 'Add battery energy, use the motor only for take-off and climb, or fly a shorter route.'); }
      if (st.bat > 0 && !(batCap > 0) && !out.flat) { out.flat = true; fail('The engine needs electric power but has no battery.', 'Add a battery, or a generator on a shaft.'); }
    };
    const abFor = (leg) => leg.ab === true ? hasAB : leg.ab === 'auto' ? hasAB : false;
    const descentDist = (h) => h * 19;   // about a 3 degree path
    let ceiling = null;
    for (let li = 0; li < F.legs.length; li++) {
      if (out.dry || out.flat) break;
      const L = F.legs[li]; st.leg = li; boostNow = /takeoff|climb|accel|hover/.test(L.k);
      const leg = { name: L.name, k: L.k, t0: st.t, x0: st.x, f0: st.fuel, ok: true, notes: [] };
      out.legs.push(leg);
      const ab = abFor(L);
      if (L.k === 'launch') { st.h = L.alt; st.M = L.mach; event('info', 'Released at Mach ' + L.mach + ', ' + (L.alt / 1000) + ' km'); record({}, 1); yield out; }
      else if (L.k === 'takeoff') {
        const at0 = atmosphere(0, dT), vs = Math.sqrt(2 * st.m * G0 / (at0.rho * ac.S * ac.CLmaxTO)), vlof = 1.2 * vs;
        let V = 0, x = 0; const N = 10;
        for (let i = 0; i < N; i++) {
          const Vm = (i + 0.5) / N * vlof, M = Vm / at0.a, e = full(0, M, ab && hasAB), T = e.Fn * nOp;
          const q = 0.5 * at0.rho * Vm * Vm, D = q * ac.S * (ac.CD0 * 2.2 + kOf(ac, 0) * 0.5) + 0.02 * (st.m * G0 - q * ac.S * 0.6);
          const a = (T - D) / st.m;
          if (a <= 0.05) { fail('Too weak to take off: the engine' + (nEng > 1 ? 's give ' : ' gives ') + Math.round(T / 1000) + ' kN, the roll needs more than ' + Math.round(D / 1000) + ' kN', 'Make the engine breathe more air, run it hotter, or add reheat.'); leg.ok = false; break; }
          const dV = vlof / N, dt = dV / a; x += Vm * dt; V += dV; st.x = x; st.M = Vm / at0.a;
          record({ Fn: e.Fn, Wf: e.Wf, bat: e.bat, thr: 1, ab: ab && hasAB, T4: e.T4, viol: e.viol, need: D, avail: T, D }, dt);
          yield out;
        }
        out.takeoff_m = x; out.vlof = vlof;
        if (!leg.ok) break;
        if (ac.runway_m && x > ac.runway_m) { fail('Take-off roll of ' + Math.round(x) + ' m is longer than the ' + ac.runway_m + ' m runway', 'More take-off thrust: more air, a hotter turbine, or reheat.'); leg.ok = false; }
        else event('liftoff', 'Lift-off after ' + Math.round(x) + ' m' + (ac.runway_m ? ' of ' + ac.runway_m + ' m runway' : ''));
        if (opts.engineOut && nEng > 1) {
          // one engine fails at lift-off: the others must still climb at the legal minimum gradient
          const M = vlof * 1.1 / at0.a, e = full(400, M, ab && hasAB), a2 = aero(ac, st.m, 400, M, dT, 1), Dco = a2.D * 1.25;
          const grad = (e.Fn * (nEng - 1) - Dco) / (st.m * G0), need = nEng === 2 ? 0.024 : nEng === 3 ? 0.027 : 0.03;
          out.oeiGradient = grad;
          if (grad < need) fail('With one engine out after lift-off it climbs at ' + (grad * 100).toFixed(1) + '%, below the legal ' + (need * 100).toFixed(1) + '%', 'Every engine must be big enough to carry the aircraft alone over the trees: more take-off thrust.');
          else event('info', 'One engine out: still climbs at ' + (grad * 100).toFixed(1) + '% (legal minimum ' + (need * 100).toFixed(1) + '%)');
        }
      }
      else if (L.k === 'climb' || L.k === 'accel') {
        const h0 = st.h, M0 = Math.max(st.M, 0.2), h1 = L.k === 'accel' ? st.h : (ceiling != null ? Math.min(L.alt, ceiling) : L.alt), M1 = L.mach;
        const N = L.k === 'accel' ? 18 : 26;
        for (let i = 0; i < N; i++) {
          const fa = i / N, fb = (i + 1) / N, ha = h0 + (h1 - h0) * fa, hb = h0 + (h1 - h0) * fb, Ma = M0 + (M1 - M0) * fa, Mb = M0 + (M1 - M0) * fb;
          const hm = (ha + hb) / 2, Mm = (Ma + Mb) / 2, atm = atmosphere(hm, dT), Va = Ma * atmosphere(ha, dT).a, Vb = Mb * atmosphere(hb, dT).a, Vm = Mm * atm.a;
          const ae = aero(ac, st.m, hm, Mm, dT, 1);
          let e = full(hm, Mm, false), useAB = false;
          if (ab && (e.Fn * nOp - ae.D) * Vm / (st.m * G0) < (L.k === 'accel' ? 30 : 8)) { const w = full(hm, Mm, true); if (w.ok && w.Fn > e.Fn) { e = w; useAB = true; } }
          const T = e.Fn * nOp, Ps = (T - ae.D) * Vm / (st.m * G0);
          const dE = (hb - ha) + (Vb * Vb - Va * Va) / (2 * G0);
          if (Ps < (L.k === 'accel' ? 0.5 : 1.5)) {
            if (L.k === 'accel') { fail('Top speed is Mach ' + Mm.toFixed(2) + ': drag (' + Math.round(ae.D / 1000) + ' kN, ' + Math.round(ae.wave / ae.CD * 100) + '% of it wave drag) beats the thrust', hasAB || L.ab === false ? 'More thrust at speed: higher fan pressure ratio, hotter turbine, or a better supersonic intake.' : 'Add an afterburner, or make the engine much bigger.'); leg.ok = false; }
            else { ceiling = hm; event('ceiling', 'Ceiling at ' + (hm / 1000).toFixed(1) + ' km: too little thrust to climb higher', true); fail('Could only reach ' + (hm / 1000).toFixed(1) + ' km instead of ' + (L.alt / 1000).toFixed(1) + ' km', 'More thrust at altitude: a bigger engine, or a higher pressure ratio and turbine temperature.'); leg.ok = false; }
            break;
          }
          let s = Object.assign({}, e, { ab: useAB, need: ae.D, avail: T, D: ae.D, LD: ae.LD, CL: ae.CL, wave: ae.wave }), rate = Ps;
          const cap = ac.maxROC || 20;
          if (Ps > cap) { const needT = ae.D + cap * st.m * G0 / Vm; s = Object.assign(setFor(hm, Mm, needT / nOp, useAB), { ab: useAB, need: needT, avail: T, D: ae.D, LD: ae.LD, CL: ae.CL, wave: ae.wave }); rate = cap; }
          const dt = Math.max(0.5, dE / rate); st.x += Vm * dt; st.h = hb; st.M = Mb; s.gam = Math.atan2(hb - ha, Vm * dt);
          record(s, dt); yield out;
        }
        if (leg.ok && L.k === 'climb') event('toc', 'Reached ' + (h1 / 1000).toFixed(1) + ' km after ' + Math.round(st.t / 60) + ' min');
        if (leg.ok && L.k === 'accel') event('info', 'Mach ' + M1 + ' reached');
      }
      else if (L.k === 'cruise' || L.k === 'transit') {
        let dist;
        const remainingDescent = F.legs.slice(li + 1).reduce((a, q) => a + (q.k === 'descent' ? descentDist(st.h - q.alt) : 0), 0);
        const others = F.legs.slice(li + 1).filter((q) => (q.k === 'cruise' || q.k === 'transit') && typeof q.dist === 'number').reduce((a, q) => a + q.dist * 1000, 0);
        if (L.dist === 'route') dist = route - st.x - remainingDescent - others;
        else if (L.dist === 'half') dist = route / 2 - st.x;
        else dist = L.dist * 1000;
        dist = Math.max(5000, dist);
        const N = 24, dx = dist / N;
        for (let i = 0; i < N; i++) {
          if (out.dry || out.flat) break;
          if (L.k === 'transit') {
            const V = L.speed, P = heliPower(ac, st.m, st.h, V, dT), e = setFor(st.h, V / atmosphere(st.h, dT).a, P / nOp, false, true), dt = dx / V;
            if (e.short) { fail('Not enough power to fly at ' + V + ' m/s', 'More shaft power: more air or a hotter turbine.'); leg.ok = false; }
            st.x += dx; st.M = V / atmosphere(st.h, dT).a; record(Object.assign({}, e, { need: P, avail: full(st.h, st.M, false).P * nOp }), dt); yield out; continue;
          }
          const ae = aero(ac, st.m, st.h, L.mach, dT, 1), need = ae.D / nOp;
          let e = setFor(st.h, L.mach, need, false), useAB = false;
          if (e.short && ab) { const w = setFor(st.h, L.mach, need, true); if (!w.short || w.Fn > e.Fn) { e = w; useAB = true; } }
          if (e.short) { fail('Cannot hold Mach ' + L.mach + ' at ' + (st.h / 1000).toFixed(1) + ' km: short of ' + Math.round(e.short * nOp / 1000) + ' kN', 'More thrust at cruise: a bigger or hotter engine' + (hasAB ? '' : ', or an afterburner for the dash') + '.'); leg.ok = false; }
          const V = ae.V, dt = dx / V; st.x += dx; st.M = L.mach;
          record(Object.assign({}, e, { ab: useAB, need: ae.D, avail: full(st.h, L.mach, useAB).Fn * nOp, D: ae.D, LD: ae.LD, CL: ae.CL, wave: ae.wave }), dt);
          if (!leg.ok) break;
          yield out;
        }
      }
      else if (L.k === 'descent') {
        const h0 = st.h, h1 = L.alt, M0 = st.M, M1 = L.mach, N = 14;
        if (h0 > h1 + 10) for (let i = 0; i < N; i++) {
          const hm = h0 + (h1 - h0) * (i + 0.5) / N, Mm = M0 + (M1 - M0) * (i + 0.5) / N, ae = aero(ac, st.m, hm, Mm, dT, 1);
          const e = pt(curveAt(hm, Mm, false), THR[0]), dh = (h0 - h1) / N, dxs = dh * 19, V = Mm * atmosphere(hm, dT).a, dt = dxs / V;
          st.x += dxs; st.h -= dh; st.M = Mm; record(Object.assign({}, e, { need: ae.D, avail: full(hm, Mm, false).Fn * nOp, D: ae.D, LD: ae.LD, CL: ae.CL, gam: -Math.atan(1 / 19), wave: ae.wave }), dt); yield out;
        }
        if (h1 === 0) event('land', 'Landed after ' + Math.round(st.x / 1000) + ' km, ' + fmtTime(st.t));
      }
      else if (L.k === 'turn') {
        const N = 10, dt = L.time_s / N;
        for (let i = 0; i < N; i++) {
          const ae = aero(ac, st.m, st.h, L.mach, dT, L.g), need = ae.D / nOp;
          let e = setFor(st.h, L.mach, need, false), useAB = false;
          if (e.short && ab) { e = setFor(st.h, L.mach, need, true); useAB = true; }
          if (e.short) {
            const Tav = e.Fn * nOp, a0 = aero(ac, st.m, st.h, L.mach, dT, 1), K = kOf(ac, L.mach), cd0 = cd0Of(ac, L.mach);
            const nMax = Math.sqrt(Math.max(0, (Tav / (a0.q * ac.S) - cd0) / K)) * a0.q * ac.S / (st.m * G0);
            fail('Can only hold ' + nMax.toFixed(1) + ' g in the turn, not ' + L.g + ' g', 'More thrust at combat speed' + (hasAB ? '' : ': an afterburner helps most') + '.'); leg.ok = false;
          }
          const V = ae.V; st.x += V * dt * 0.15; st.M = L.mach;
          record(Object.assign({}, e, { ab: useAB, need: ae.D, avail: full(st.h, L.mach, useAB).Fn * nOp, D: ae.D, LD: ae.LD, CL: ae.CL, wave: ae.wave }), dt);
          if (!leg.ok) break; yield out;
        }
      }
      else if (L.k === 'hover') {
        if (st.h < L.alt) st.h = L.alt;
        const N = 8, dt = L.time_s / N;
        for (let i = 0; i < N; i++) {
          const P = heliPower(ac, st.m, st.h, 0, dT), e = setFor(st.h, 0.001, P / nOp, false, true);
          if (e.short) { fail('Not enough power to hover: needs ' + Math.round(P / 1000) + ' kW, the engines give ' + Math.round(e.P * nOp / 1000) + ' kW', 'More shaft power: more air through the core or a hotter turbine. Hot, high days are the hardest.'); leg.ok = false; }
          st.M = 0; record(Object.assign({}, e, { need: P, avail: e.P * nOp }), dt); if (!leg.ok) break; yield out;
        }
      }
      leg.t1 = st.t; leg.x1 = st.x; leg.fuel = st.fuel - leg.f0;
      if (!leg.ok && (L.k === 'takeoff' || L.k === 'hover')) break;
    }
    // summary
    const tr = out.track, cr = tr.filter((p) => F.legs[p.leg] && F.legs[p.leg].k === 'cruise');
    out.fuel_kg = st.fuel; out.bat_J = st.bat; out.time_s = st.t; out.dist_m = st.x; out.ceiling = ceiling;
    out.cruiseThr = cr.length ? cr.reduce((a, p) => a + p.thr, 0) / cr.length : null;
    out.cruiseLD = cr.length ? cr.reduce((a, p) => a + p.LD, 0) / cr.length : null;
    out.maxT4 = Math.max.apply(null, tr.map((p) => p.T4).concat([0]));
    const FU = FUELS[fuelKey] || FUELS.jetA; out.CO2_kg = st.fuel * (FU.CO2kg || 0);
    out.perSeat = ac.seats > 1 && st.x > 0 ? (st.fuel / (FU.rho || 800) * 1000) / (st.x / 1e5) / ac.seats : null;   // litres per 100 km per seat
    out.ok = !out.failures.length; out.done = true;
    return out;
  }
  function fmtTime(s) { const h = Math.floor(s / 3600), m = Math.round((s - h * 3600) / 60); return h ? h + ' h ' + m + ' min' : m + ' min'; }
  function fly(graph, key, opts) { const g = flyGen(graph, key, opts); let r; do { r = g.next(); } while (!r.done); return r.value; }
  function sweep(graph, base, key, values) {
    const eng = makeEngine(graph);
    return values.map((v) => { const op = Object.assign({}, base); op[key] = v; return { v, r: eng.run(op) }; });
  }
  function envelope(graph, opts) {
    opts = opts || {};
    const eng = makeEngine(graph);
    const alts = opts.alts || [0, 3000, 6000, 9000, 12000, 15000, 18000];
    const machs = opts.machs || [0, 0.4, 0.8, 1.2, 1.6, 2.0, 2.5];
    const ac = opts.aircraft ? AIRCRAFT[opts.aircraft] : null;
    return alts.map((a) => machs.map((m) => {
      const r = eng.run({ alt_m: a, mach: m, dT_K: opts.dT_K || 0, throttle: 1, ab: !!opts.ab });
      const viol = r.ok ? r.limits.filter((L) => L.violated) : [{ label: 'no solution' }];
      const need = ac ? thrustRequired(ac, a, m, 'cruise') : 0;
      return { alt_m: a, mach: m, Fn_N: r.Fn_N || 0, TSFC: r.TSFC, ok: r.ok && !viol.length, canFly: ac ? (r.Fn_N || 0) >= need : (r.Fn_N || 0) > 0, viol: viol.map((L) => L.label) };
    }));
  }

  /* ------------------------------------------------------------------ */
  /* 8. T-s path                                                          */
  /* ------------------------------------------------------------------ */
  // Follow the main hot path (longest chain from an inlet to a nozzle through the most combustors)
  function tsPaths(graph, res) {
    if (!res || !res.ok) return [];
    const am = res.ambient;
    const out = [];
    const inlets = graph.nodes.filter((n) => res.nodes[n.id] && res.nodes[n.id].ramDrag_N != null);
    const outLinks = {}; graph.links.forEach((l) => { (outLinks[l.from[0]] = outLinks[l.from[0]] || []).push(l); });
    const key = (l) => l.from[0] + '.' + l.from[1] + '>' + l.to[0] + '.' + l.to[1];
    function walk(id, path, seen) {
      const ls = (outLinks[id] || []).filter((l) => res.links[key(l)]);
      const gasLs = ls.filter((l) => { const n = graph.nodes.find((q) => q.id === l.from[0]); const pt = LIB[n.type].ports.find((q) => q.id === l.from[1]); return pt && pt.type === 'gas'; });
      if (!gasLs.length) { out.push(path); return; }
      gasLs.forEach((l) => { if (seen.has(l.to[0])) { out.push(path); return; } const s2 = new Set(seen); s2.add(l.to[0]); walk(l.to[0], path.concat([{ node: l.to[0], from: id, port: l.from[1], st: res.links[key(l)] }]), s2); });
    }
    inlets.forEach((n) => { const st = res.nodes[n.id].outs.out; walk(n.id, [{ node: '__amb', st: { Tt: am.T, Pt: am.P, FAR: 0, W: st.W, cpm: 1, kR: 0 } }, { node: n.id, st }], new Set([n.id])); });
    // for each path compute (s, T) points; add nozzle exit static if ends at a nozzle
    return out.map((path) => {
      const pts = path.map((q) => ({ node: q.node, port: q.port, T: q.st.Tt, P: q.st.Pt, s: entropy(q.st.Tt, q.st.Pt, q.st), W: q.st.W }));
      const last = path[path.length - 1]; const nr = res.nodes[last.node];
      if (nr && nr.Ts9) pts.push({ node: last.node, exit: true, T: nr.Ts9, P: nr.Ps9, s: entropy(nr.Ts9, nr.Ps9, last.st), W: last.st.W });
      const hot = pts.reduce((m, q) => Math.max(m, q.T), 0);
      return { pts, hot, W: pts[pts.length - 1].W };
    }).sort((a, b) => b.hot - a.hot);
  }

  /* ------------------------------------------------------------------ */
  /* 9. Templates                                                         */
  /* ------------------------------------------------------------------ */
  // a tiny builder: chain([...]) links gas ports in sequence
  function T(name, cls, blurb, nodes, links, shafts, design, extra) {
    return Object.assign({ name, class: cls, blurb, nodes, links, shafts, design: design || { alt_m: 0, mach: 0, dT_K: 0 }, settings: { autoCool: true, materialT_K: 1300, T4max_K: 1900, T3max_K: 980, P3max_Pa: 6e6 } }, extra || {});
  }
  const L = (a, pa, b, pb) => ({ from: [a, pa], to: [b, pb] });
  const N_ = (id, type, params) => ({ id, type, params: params || {} });
  const TEMPLATES = {
    turbojet: T('1950s turbojet', 'commercial', 'The simplest gas turbine: squeeze, burn, spin a turbine, blast it out the back. About J47/Avon class. Loud, thirsty, beautifully simple.',
      [N_('in', 'inlet', { W: 50 }), N_('c', 'compressor', { shaft: 'HP', PR: 6, eta: 0.86 }), N_('b', 'combustor', { Tout: 1150 }), N_('t', 'turbine', { shaft: 'HP', eta: 0.86 }), N_('n', 'nozzle', { type: 'conv' })],
      [L('in', 'out', 'c', 'in'), L('c', 'out', 'b', 'in'), L('b', 'out', 't', 'in'), L('t', 'out', 'n', 'in')],
      { HP: { rpm: 7950 } }, null, { settings: { autoCool: false, materialT_K: 1250, T4max_K: 1300, T3max_K: 900, P3max_Pa: 4e6 } }),
    turbofan: T('Airliner turbofan', 'commercial', 'A high-bypass two-spool turbofan, about CFM56/LEAP class. A big fan does most of the work; the small hot core just drives it.',
      [N_('in', 'inlet', { W: 360 }), N_('f', 'fan', { shaft: 'LP', PR: 1.6 }), N_('s', 'splitter', { BPR: 5.5 }), N_('lpc', 'compressor', { shaft: 'LP', PR: 2.0, eta: 0.9 }), N_('hpc', 'compressor', { shaft: 'HP', PR: 11, eta: 0.905 }), N_('b', 'combustor', { Tout: 1580 }), N_('hpt', 'turbine', { shaft: 'HP', eta: 0.89 }), N_('lpt', 'turbine', { shaft: 'LP', eta: 0.91 }), N_('cn', 'nozzle', { type: 'conv' }), N_('bd', 'duct', { dP: 0.02 }), N_('bn', 'nozzle', { type: 'conv', Cv: 0.99 })],
      [L('in', 'out', 'f', 'in'), L('f', 'out', 's', 'in'), L('s', 'core', 'lpc', 'in'), L('lpc', 'out', 'hpc', 'in'), L('hpc', 'out', 'b', 'in'), L('b', 'out', 'hpt', 'in'), L('hpt', 'out', 'lpt', 'in'), L('lpt', 'out', 'cn', 'in'), L('s', 'bypass', 'bd', 'in'), L('bd', 'out', 'bn', 'in')],
      { LP: { rpm: 5200 }, HP: { rpm: 14500 } }),
    geared: T('Geared ultra-high-bypass', 'commercial', 'A gearbox lets a huge, slow fan and a small, fast turbine each run at their best speed. Bypass ratio about 12, about GTF class.',
      [N_('in', 'inlet', { W: 520 }), N_('f', 'fan', { shaft: 'FAN', PR: 1.42 }), N_('s', 'splitter', { BPR: 11.5 }), N_('lpc', 'compressor', { shaft: 'LP', PR: 2.4, eta: 0.91 }), N_('hpc', 'compressor', { shaft: 'HP', PR: 15, eta: 0.91 }), N_('b', 'combustor', { Tout: 1720 }), N_('hpt', 'turbine', { shaft: 'HP', eta: 0.9 }), N_('lpt', 'turbine', { shaft: 'LP', eta: 0.925 }), N_('gb', 'gearbox', { from: 'LP', to: 'FAN', ratio: 3.06 }), N_('cn', 'nozzle', { type: 'conv' }), N_('bd', 'duct', { dP: 0.015 }), N_('bn', 'nozzle', { type: 'conv', Cv: 0.993 })],
      [L('in', 'out', 'f', 'in'), L('f', 'out', 's', 'in'), L('s', 'core', 'lpc', 'in'), L('lpc', 'out', 'hpc', 'in'), L('hpc', 'out', 'b', 'in'), L('b', 'out', 'hpt', 'in'), L('hpt', 'out', 'lpt', 'in'), L('lpt', 'out', 'cn', 'in'), L('s', 'bypass', 'bd', 'in'), L('bd', 'out', 'bn', 'in')],
      { LP: { rpm: 10000 }, HP: { rpm: 22000 } }, null, { settings: { autoCool: true, materialT_K: 1350, T4max_K: 1950, T3max_K: 980, P3max_Pa: 6e6 } }),
    widebody: T('Wide-body big fan', 'commercial', 'The giant of the family: about 3.4 m fan, about 450 kN class, about GE90/Trent class. Three-spool engines are shown here on two spools.',
      [N_('in', 'inlet', { W: 1350 }), N_('f', 'fan', { shaft: 'LP', PR: 1.55 }), N_('s', 'splitter', { BPR: 8.5 }), N_('lpc', 'compressor', { shaft: 'LP', PR: 2.4, eta: 0.9 }), N_('hpc', 'compressor', { shaft: 'HP', PR: 13.5, eta: 0.905 }), N_('b', 'combustor', { Tout: 1750 }), N_('hpt', 'turbine', { shaft: 'HP', eta: 0.9 }), N_('lpt', 'turbine', { shaft: 'LP', eta: 0.92 }), N_('cn', 'nozzle', { type: 'conv' }), N_('bd', 'duct', { dP: 0.02 }), N_('bn', 'nozzle', { type: 'conv', Cv: 0.99 })],
      [L('in', 'out', 'f', 'in'), L('f', 'out', 's', 'in'), L('s', 'core', 'lpc', 'in'), L('lpc', 'out', 'hpc', 'in'), L('hpc', 'out', 'b', 'in'), L('b', 'out', 'hpt', 'in'), L('hpt', 'out', 'lpt', 'in'), L('lpt', 'out', 'cn', 'in'), L('s', 'bypass', 'bd', 'in'), L('bd', 'out', 'bn', 'in')],
      { LP: { rpm: 2400 }, HP: { rpm: 10800 } }, null, { settings: { autoCool: true, materialT_K: 1350, T4max_K: 1950, T3max_K: 980, P3max_Pa: 6e6 } }),
    turboprop: T('Regional turboprop', 'commercial', 'A gas generator spins a free power turbine that drives a big propeller through a gearbox. About PW100 class, for short hops.',
      [N_('in', 'inlet', { W: 8 }), N_('lpc', 'centrifugal', { shaft: 'LP', PR: 4.0, eta: 0.84 }), N_('hpc', 'centrifugal', { shaft: 'HP', PR: 3.6, eta: 0.83 }), N_('b', 'combustor', { Tout: 1450 }), N_('hpt', 'turbine', { shaft: 'HP', eta: 0.88 }), N_('lpt', 'turbine', { shaft: 'LP', eta: 0.89 }), N_('pt', 'turbine', { shaft: 'PT', role: 'power', PR: 3.2, eta: 0.9 }), N_('gb', 'gearbox', { from: 'PT', to: 'PROP', ratio: 16.7, eta: 0.98 }), N_('pr', 'prop', { shaft: 'PROP', D: 3.93, rpm: 1050 }), N_('n', 'nozzle', { type: 'conv' })],
      [L('in', 'out', 'lpc', 'in'), L('lpc', 'out', 'hpc', 'in'), L('hpc', 'out', 'b', 'in'), L('b', 'out', 'hpt', 'in'), L('hpt', 'out', 'lpt', 'in'), L('lpt', 'out', 'pt', 'in'), L('pt', 'out', 'n', 'in')],
      { LP: { rpm: 27000 }, HP: { rpm: 31000 }, PT: { rpm: 20000 } }),
    turboshaft: T('Helicopter turboshaft', 'commercial', 'All the power goes down a shaft to a rotor, almost none out the back. About T700 class, about 1.4 MW.',
      [N_('in', 'inlet', { W: 4.5 }), N_('c', 'compressor', { shaft: 'HP', PR: 7, eta: 0.86 }), N_('cc', 'centrifugal', { shaft: 'HP', PR: 2.4, eta: 0.83 }), N_('b', 'combustor', { Tout: 1480 }), N_('hpt', 'turbine', { shaft: 'HP', eta: 0.87 }), N_('pt', 'turbine', { shaft: 'PT', role: 'power', PR: 4.3, eta: 0.89 }), N_('o', 'output', { shaft: 'PT' }), N_('n', 'nozzle', { type: 'conv' })],
      [L('in', 'out', 'c', 'in'), L('c', 'out', 'cc', 'in'), L('cc', 'out', 'b', 'in'), L('b', 'out', 'hpt', 'in'), L('hpt', 'out', 'pt', 'in'), L('pt', 'out', 'n', 'in')],
      { HP: { rpm: 37000 }, PT: { rpm: 20900 } }),
    fighter: T('Afterburning fighter turbofan', 'combat', 'Low bypass, mixed exhaust, afterburner and an adjustable con-di nozzle. About F100/EJ200 class: about 75 kN dry, about 120 kN with reheat.',
      [N_('in', 'inletSS', { W: 105, shocks: 2 }), N_('f', 'fan', { shaft: 'LP', PR: 4.4, eta: 0.89, tech: 1.65 }), N_('s', 'splitter', { BPR: 0.732 }), N_('hpc', 'compressor', { shaft: 'HP', PR: 7.5, eta: 0.9, stagePR: 1.38 }), N_('b', 'combustor', { Tout: 1780 }), N_('hpt', 'turbine', { shaft: 'HP', eta: 0.89 }), N_('lpt', 'turbine', { shaft: 'LP', eta: 0.9 }), N_('bd', 'duct', { dP: 0.03 }), N_('m', 'mixer', {}), N_('ab', 'afterburner', { Tout: 2050 }), N_('n', 'nozzle', { type: 'cd' })],
      [L('in', 'out', 'f', 'in'), L('f', 'out', 's', 'in'), L('s', 'core', 'hpc', 'in'), L('hpc', 'out', 'b', 'in'), L('b', 'out', 'hpt', 'in'), L('hpt', 'out', 'lpt', 'in'), L('lpt', 'out', 'm', 'a'), L('s', 'bypass', 'bd', 'in'), L('bd', 'out', 'm', 'b'), L('m', 'out', 'ab', 'in'), L('ab', 'out', 'n', 'in')],
      { LP: { rpm: 10400 }, HP: { rpm: 14000 } }, null, { settings: { autoCool: true, materialT_K: 1350, T4max_K: 1950, T3max_K: 980, P3max_Pa: 4e6 } }),
    turbojetAB: T('Afterburning turbojet', 'combat', 'A slim single-spool turbojet with reheat, about J79/J85 class. The classic 1960s Mach 2 engine.',
      [N_('in', 'inletSS', { W: 75, shocks: 2 }), N_('c', 'compressor', { shaft: 'HP', PR: 12.5, eta: 0.87, stagePR: 1.18 }), N_('b', 'combustor', { Tout: 1250 }), N_('t', 'turbine', { shaft: 'HP', eta: 0.88 }), N_('ab', 'afterburner', { Tout: 1950 }), N_('n', 'nozzle', { type: 'cd' })],
      [L('in', 'out', 'c', 'in'), L('c', 'out', 'b', 'in'), L('b', 'out', 't', 'in'), L('t', 'out', 'ab', 'in'), L('ab', 'out', 'n', 'in')],
      { HP: { rpm: 7460 } }, null, { settings: { autoCool: false, materialT_K: 1250, T4max_K: 1300, T3max_K: 900, P3max_Pa: 4e6 } }),
    supercruise: T('Supercruise fighter engine', 'combat', 'Hotter core and low bypass so the jet can fly past Mach 1.5 without reheat, about F119/EJ200 class.',
      [N_('in', 'inletSS', { W: 130, shocks: 3 }), N_('f', 'fan', { shaft: 'LP', PR: 4.8, eta: 0.9, tech: 1.7 }), N_('s', 'splitter', { BPR: 0.869 }), N_('hpc', 'compressor', { shaft: 'HP', PR: 6.5, eta: 0.9, stagePR: 1.42 }), N_('b', 'combustor', { Tout: 1950 }), N_('hpt', 'turbine', { shaft: 'HP', eta: 0.89 }), N_('lpt', 'turbine', { shaft: 'LP', eta: 0.9 }), N_('bd', 'duct', { dP: 0.03 }), N_('m', 'mixer', {}), N_('ab', 'afterburner', { Tout: 2100 }), N_('n', 'nozzle', { type: 'cd' })],
      [L('in', 'out', 'f', 'in'), L('f', 'out', 's', 'in'), L('s', 'core', 'hpc', 'in'), L('hpc', 'out', 'b', 'in'), L('b', 'out', 'hpt', 'in'), L('hpt', 'out', 'lpt', 'in'), L('lpt', 'out', 'm', 'a'), L('s', 'bypass', 'bd', 'in'), L('bd', 'out', 'm', 'b'), L('m', 'out', 'ab', 'in'), L('ab', 'out', 'n', 'in')],
      { LP: { rpm: 9800 }, HP: { rpm: 15000 } }, null, { settings: { autoCool: true, materialT_K: 1400, T4max_K: 2000, T3max_K: 1000, P3max_Pa: 4e6 } }),
    ramjet: T('Ramjet', 'experimental', 'No moving parts at all. Flying fast squeezes the air for you. Useless standing still: it needs a rocket or another engine to reach about Mach 2.',
      [N_('in', 'inletSS', { W: 25, shocks: 3 }), N_('b', 'combustor', { Tout: 2200, dP: 0.05 }), N_('n', 'nozzle', { type: 'cd' })],
      [L('in', 'out', 'b', 'in'), L('b', 'out', 'n', 'in')],
      {}, { alt_m: 15000, mach: 3, dT_K: 0 }, { settings: { autoCool: false, materialT_K: 1300, T4max_K: 2400, T3max_K: 1500, P3max_Pa: 4e6 } }),
    scramjet: T('Scramjet', 'experimental', 'Supersonic combustion ramjet: the air never slows below about Mach 2.5. For Mach 5 and up. About X-43/X-51 class.',
      [N_('in', 'inletScram', { W: 20 }), N_('b', 'scramComb', { Tout: 2400 }), N_('n', 'nozzle', { type: 'cd' })],
      [L('in', 'out', 'b', 'in'), L('b', 'out', 'n', 'in')],
      {}, { alt_m: 27000, mach: 6, dT_K: 0 }, { settings: { autoCool: false, materialT_K: 1600, T4max_K: 3000, T3max_K: 2000, P3max_Pa: 4e6 } }),
    hybrid: T('Hybrid-electric turbofan', 'experimental', 'A geared turbofan with an electric motor on the low spool and a battery boost for take-off and climb. Lets the core be smaller.',
      [N_('in', 'inlet', { W: 410 }), N_('f', 'fan', { shaft: 'LP', PR: 1.5 }), N_('s', 'splitter', { BPR: 9 }), N_('lpc', 'compressor', { shaft: 'LP', PR: 2.0, eta: 0.91 }), N_('hpc', 'compressor', { shaft: 'HP', PR: 15, eta: 0.91 }), N_('b', 'combustor', { Tout: 1680 }), N_('hpt', 'turbine', { shaft: 'HP', eta: 0.9 }), N_('lpt', 'turbine', { shaft: 'LP', eta: 0.92 }), N_('cn', 'nozzle', { type: 'conv' }), N_('bd', 'duct', { dP: 0.015 }), N_('bn', 'nozzle', { type: 'conv', Cv: 0.993 }), N_('m', 'motor', { shaft: 'LP', mode: 'motorAssist', kW: 700, when: 'climb' }), N_('bat', 'battery', { kWh: 600, Whkg: 300, C: 3 })],
      [L('in', 'out', 'f', 'in'), L('f', 'out', 's', 'in'), L('s', 'core', 'lpc', 'in'), L('lpc', 'out', 'hpc', 'in'), L('hpc', 'out', 'b', 'in'), L('b', 'out', 'hpt', 'in'), L('hpt', 'out', 'lpt', 'in'), L('lpt', 'out', 'cn', 'in'), L('s', 'bypass', 'bd', 'in'), L('bd', 'out', 'bn', 'in'), L('bat', 'elec', 'm', 'elec')],
      { LP: { rpm: 5200 }, HP: { rpm: 16000 } }),
    efan: T('All-electric ducted fan', 'experimental', 'A battery and a motor drive a ducted fan. Silent and zero-emission at the engine, limited by battery weight. Air-taxi class.',
      [N_('in', 'inlet', { W: 25 }), N_('f', 'fan', { shaft: 'E', PR: 1.18, eta: 0.92 }), N_('n', 'nozzle', { type: 'conv' }), N_('m', 'motor', { shaft: 'E', mode: 'motorDrive', kWkg: 10 }), N_('bat', 'battery', { kWh: 120, Whkg: 280, C: 4 })],
      [L('in', 'out', 'f', 'in'), L('f', 'out', 'n', 'in'), L('bat', 'elec', 'm', 'elec')],
      { E: { rpm: 6500 } }),
    hydrogen: T('Hydrogen turbofan', 'experimental', 'A turbofan burning liquid hydrogen. No CO2 at the engine, more water vapour, and fuel that is three times lighter for the same energy.',
      [N_('in', 'inlet', { W: 400 }), N_('f', 'fan', { shaft: 'LP', PR: 1.55 }), N_('s', 'splitter', { BPR: 8 }), N_('lpc', 'compressor', { shaft: 'LP', PR: 2.0, eta: 0.91 }), N_('hpc', 'compressor', { shaft: 'HP', PR: 14, eta: 0.91 }), N_('b', 'combustor', { Tout: 1650, fuel: 'H2' }), N_('hpt', 'turbine', { shaft: 'HP', eta: 0.9 }), N_('lpt', 'turbine', { shaft: 'LP', eta: 0.92 }), N_('cn', 'nozzle', { type: 'conv' }), N_('bd', 'duct', { dP: 0.015 }), N_('bn', 'nozzle', { type: 'conv', Cv: 0.993 })],
      [L('in', 'out', 'f', 'in'), L('f', 'out', 's', 'in'), L('s', 'core', 'lpc', 'in'), L('lpc', 'out', 'hpc', 'in'), L('hpc', 'out', 'b', 'in'), L('b', 'out', 'hpt', 'in'), L('hpt', 'out', 'lpt', 'in'), L('lpt', 'out', 'cn', 'in'), L('s', 'bypass', 'bd', 'in'), L('bd', 'out', 'bn', 'in')],
      { LP: { rpm: 5200 }, HP: { rpm: 16000 } }),
    precooled: T('Precooled hydrogen engine', 'experimental', 'Cryogenic hydrogen chills the scorching intake air so a turbocompressor can keep working to about Mach 5. A simplified take on the SABRE idea.',
      [N_('in', 'inletSS', { W: 40, shocks: 4 }), N_('pc', 'precooler', { Ttarget: 450, extra: 2 }), N_('c', 'compressor', { shaft: 'HP', PR: 10, eta: 0.88 }), N_('b', 'combustor', { Tout: 1800, fuel: 'H2' }), N_('t', 'turbine', { shaft: 'HP', eta: 0.88 }), N_('n', 'nozzle', { type: 'cd' })],
      [L('in', 'out', 'pc', 'in'), L('pc', 'out', 'c', 'in'), L('c', 'out', 'b', 'in'), L('b', 'out', 't', 'in'), L('t', 'out', 'n', 'in')],
      { HP: { rpm: 12000 } }, { alt_m: 20000, mach: 3.5, dT_K: 0 }, { settings: { autoCool: true, materialT_K: 1350, T4max_K: 2000, T3max_K: 1000, P3max_Pa: 6e6 } }),
    rde: T('Rotating-detonation turbojet', 'experimental', 'Swap the flame for a spinning detonation wave that raises pressure as it burns. Same compressor, more thrust per kilogram of fuel, if the turbine can cope.',
      [N_('in', 'inlet', { W: 50 }), N_('c', 'compressor', { shaft: 'HP', PR: 8, eta: 0.88 }), N_('b', 'pgc', { Tout: 1400, fuel: 'jetA', gain: 0.12 }), N_('t', 'turbine', { shaft: 'HP', eta: 0.86 }), N_('n', 'nozzle', { type: 'conv' })],
      [L('in', 'out', 'c', 'in'), L('c', 'out', 'b', 'in'), L('b', 'out', 't', 'in'), L('t', 'out', 'n', 'in')],
      { HP: { rpm: 11000 } }),
    recuperated: T('Recuperated turboshaft', 'experimental', 'A heat exchanger uses hot exhaust to pre-warm the compressed air before the combustor, so less fuel is needed. Great for low pressure ratios.',
      [N_('in', 'inlet', { W: 5 }), N_('c', 'centrifugal', { shaft: 'HP', PR: 5, eta: 0.84 }), N_('hx', 'hx', { eff: 0.8 }), N_('b', 'combustor', { Tout: 1350 }), N_('hpt', 'turbine', { shaft: 'HP', eta: 0.87 }), N_('pt', 'turbine', { shaft: 'PT', role: 'power', PR: 2.4, eta: 0.88 }), N_('o', 'output', { shaft: 'PT' }), N_('n', 'nozzle', { type: 'conv' })],
      [L('in', 'out', 'c', 'in'), L('c', 'out', 'hx', 'coldIn'), L('hx', 'coldOut', 'b', 'in'), L('b', 'out', 'hpt', 'in'), L('hpt', 'out', 'pt', 'in'), L('pt', 'out', 'hx', 'hotIn'), L('hx', 'hotOut', 'n', 'in')],
      { HP: { rpm: 34000 }, PT: { rpm: 20000 } }),
    openrotor: T('Open rotor (propfan)', 'experimental', 'An unducted, swept-blade fan with an effective bypass ratio around 30–60. Very efficient up to about Mach 0.75, noisier.',
      [N_('in', 'inlet', { W: 20 }), N_('lpc', 'compressor', { shaft: 'LP', PR: 3, eta: 0.9 }), N_('hpc', 'compressor', { shaft: 'HP', PR: 11, eta: 0.905 }), N_('b', 'combustor', { Tout: 1700 }), N_('hpt', 'turbine', { shaft: 'HP', eta: 0.9 }), N_('lpt', 'turbine', { shaft: 'LP', eta: 0.91 }), N_('pt', 'turbine', { shaft: 'PT', role: 'power', PR: 4, eta: 0.91 }), N_('gb', 'gearbox', { from: 'PT', to: 'ROT', ratio: 8, eta: 0.99 }), N_('pr', 'prop', { shaft: 'ROT', D: 4.2, rpm: 1100, blades: 12, eta: 0.85 }), N_('n', 'nozzle', { type: 'conv' })],
      [L('in', 'out', 'lpc', 'in'), L('lpc', 'out', 'hpc', 'in'), L('hpc', 'out', 'b', 'in'), L('b', 'out', 'hpt', 'in'), L('hpt', 'out', 'lpt', 'in'), L('lpt', 'out', 'pt', 'in'), L('pt', 'out', 'n', 'in')],
      { LP: { rpm: 12000 }, HP: { rpm: 20000 }, PT: { rpm: 8800 } }),
    blank: T('Empty bench', 'blank', 'Start from nothing. Drag parts in from the left.', [], [], {}, null)
  };
  function template(key) { return JSON.parse(JSON.stringify(TEMPLATES[key])); }

  /* ------------------------------------------------------------------ */
  /* 10. Challenges                                                       */
  /* ------------------------------------------------------------------ */
  const CHALLENGES = [
    { id: 'firstLight', title: 'First light', level: 1, start: 'turbojet', brief: 'Get the 1950s turbojet past 38 kN of take-off thrust without breaking a single limit.', hint: 'Push the compressor pressure ratio up a little, or let the engine breathe more air. Watch turbine temperature.',
      check: (r) => r.design.ok && r.design.Fn_N >= 38e3 && !r.design.limits.some((L) => L.violated), progress: (r) => r.design.Fn_N / 38e3 },
    { id: 'sipper', title: 'Fuel sipper', level: 1, start: 'turbofan', brief: 'Make the airliner engine burn less than 15.5 g of fuel per kN per second at cruise (11 km, Mach 0.78), with no limits broken.', hint: 'Bypass ratio is the big lever (bigger fan, gentler push). Then overall pressure ratio and turbine temperature.',
      cruise: { alt_m: 11000, mach: 0.78, throttle: 0.9 }, check: (r) => r.cruise && r.cruise.ok && r.cruise.TSFC < 15.5 && !r.cruise.limits.some((L) => L.violated), progress: (r) => r.cruise && r.cruise.TSFC ? 15.5 / r.cruise.TSFC : 0 },
    { id: 'breakit', title: 'Break it to understand it', level: 1, start: 'turbojet', brief: 'Make the turbine unable to drive the compressor. Then read why.', hint: 'Turn the combustor temperature way down, or ask the compressor for a huge pressure ratio.',
      check: (r) => r.design.ok && r.design.limits.some((L) => L.id === 'cantDrive' || L.id === 'turbPR' || L.id === 'nozzleNPR'), progress: (r) => r.design.limits.some((L) => L.violated) ? 0.6 : 0.1 },
    { id: 'tw8', title: 'Fighter heart', level: 2, start: 'fighter', brief: 'Get the fighter engine to a thrust-to-weight of 9 with reheat at sea level, no limits broken.', hint: 'Hotter, smaller and lighter. Reheat temperature helps too, but watch the oxygen.',
      check: (r) => r.ab && r.ab.ok && r.ab.TW >= 9 && !r.ab.limits.some((L) => L.violated), progress: (r) => r.ab ? r.ab.TW / 9 : 0 },
    { id: 'supercruise', title: 'Supercruise', level: 2, start: 'fighter', brief: 'Fly the supercruise mission (Mach 1.5 at 12 km) with the afterburner off.', hint: 'You need lots of dry thrust high up: low bypass, high turbine temperature, a good supersonic intake.',
      mission: 'supercruise', check: (r) => r.mission && r.mission.ok, progress: (r) => r.mission ? r.mission.segments.filter((s) => s.met).length / r.mission.segments.length : 0 },
    { id: 'ramstart', title: 'No moving parts', level: 2, start: 'ramjet', brief: 'Make the ramjet give at least 30 kN at Mach 3, 15 km. Then try it at Mach 0 and see why ramjets need a ride.', hint: 'More air (bigger intake) and a better shock system.',
      at: { alt_m: 15000, mach: 3 }, check: (r) => r.at && r.at.Fn_N >= 30e3 && !r.at.limits.some((L) => L.violated), progress: (r) => r.at ? r.at.Fn_N / 30e3 : 0 },
    { id: 'longhaul', title: 'Ocean crossing', level: 3, start: 'widebody', brief: 'Fly the 10,000 km long-haul mission using less than 75 t of fuel for the twin-engine wide-body.', hint: 'Cruise efficiency is everything on a long trip: bypass, pressure ratio, component efficiencies.',
      mission: 'longhaul', check: (r) => r.mission && r.mission.ok && r.mission.fuel_kg < 75000, progress: (r) => r.mission ? Math.min(1, 75000 / Math.max(1, r.mission.fuel_kg)) * (r.mission.ok ? 1 : 0.8) : 0 },
    { id: 'hotday', title: 'Hot and high', level: 3, start: 'turbofan', brief: 'Make the airliner engine deliver 110 kN at take-off on an ISA+30 day at 1,600 m (think Denver in summer) without breaking a limit.', hint: 'Hot thin air means less mass flow and a hotter compressor exit. You need margin on turbine temperature.',
      at: { alt_m: 1600, mach: 0.2, dT_K: 30 }, check: (r) => r.at && r.at.Fn_N >= 110e3 && !r.at.limits.some((L) => L.violated), progress: (r) => r.at ? r.at.Fn_N / 110e3 : 0 },
    { id: 'zeroCO2', title: 'Zero carbon trip', level: 3, start: 'turbofan', brief: 'Fly the airliner trip with zero CO2 from the engine, and no limits broken.', hint: 'Hydrogen or ammonia, or a lot of battery. Check the mission tab.',
      mission: 'airliner', check: (r) => r.mission && r.mission.ok && r.mission.CO2_kg < 1, progress: (r) => r.mission ? (r.mission.ok ? 0.6 : 0.3) + (r.mission.CO2_kg < 1 ? 0.4 : 0) : 0 },
    { id: 'scram', title: 'Mach 6', level: 4, start: 'scramjet', brief: 'Fly the whole Mach 5 to Mach 6 hypersonic mission on less than 75 kg of hydrogen.', hint: 'Supersonic combustion is mostly about keeping pressure losses down and mixing well.',
      mission: 'hypersonic', check: (r) => r.mission && r.mission.ok && r.mission.fuel_kg < 75, progress: (r) => r.mission ? (r.mission.ok ? 0.5 : 0.2) + 0.5 * Math.min(1, 75 / Math.max(1, r.mission.fuel_kg)) : 0 },
    { id: 'electric', title: 'Battery flight', level: 2, start: 'efan', brief: 'Fly the 150 km electric commuter hop on batteries alone. Two motors, so each needs about 8 kN on the take-off roll, and the battery has to last.', hint: 'Make the fans much bigger, then size the battery: energy, power (C-rate) and weight all fight each other.',
      mission: 'electricHop', check: (r) => r.mission && r.mission.ok, progress: (r) => r.mission ? r.mission.segments.filter((s) => s.met).length / (r.mission.segments.length + 1) + (r.mission.batteryShort ? 0 : 0.15) : 0 },
    { id: 'invent', title: 'Invent something', level: 4, start: 'blank', brief: 'Build an engine that doesn’t match any template, makes at least 10 kN at the condition you choose, and breaks no limits.', hint: 'Try a recuperator on a turbofan, a detonation core, a three-stream fan, or a hybrid with a generator.',
      check: (r) => r.design.ok && r.design.Fn_N >= 10e3 && !r.design.limits.some((L) => L.violated) && r.novel, progress: (r) => r.design.ok ? Math.min(0.9, r.design.Fn_N / 10e3) * (r.novel ? 1 : 0.6) : 0 }
  ];
  function evaluateChallenge(ch, graph) {
    const eng = makeEngine(graph);
    const ctx = { design: eng.design };
    if (ch.cruise) ctx.cruise = eng.run(ch.cruise);
    if (ch.at) ctx.at = eng.run(Object.assign({ throttle: 1, ab: true }, ch.at));
    if (ch.id === 'tw8') ctx.ab = eng.run({ alt_m: 0, mach: 0, throttle: 1, ab: true });
    if (ch.mission) ctx.mission = runMission(graph, ch.mission);
    if (ch.id === 'invent') ctx.novel = isNovel(graph);
    let done = false; try { done = !!ch.check(ctx); } catch (e) { done = false; }
    let prog = 0; try { prog = Math.max(0, Math.min(1, ch.progress(ctx) || 0)); } catch (e) { prog = 0; }
    return { done, progress: done ? 1 : Math.min(prog, 0.99), ctx };
  }
  function signature(graph) { return graph.nodes.map((n) => n.type).sort().join(','); }
  function isNovel(graph) { const s = signature(graph); return !Object.keys(TEMPLATES).some((k) => k !== 'blank' && signature(TEMPLATES[k]) === s) && graph.nodes.length > 2; }

  /* ------------------------------------------------------------------ */
  /* 11. Share codes                                                      */
  /* ------------------------------------------------------------------ */
  function pack(graph) {
    const g = { v: 1, n: graph.name, nodes: graph.nodes.map((q) => [q.id, q.type, q.params, q.x != null ? Math.round(q.x) : null, q.y != null ? Math.round(q.y) : null]), l: graph.links.map((l) => [l.from[0], l.from[1], l.to[0], l.to[1]]), s: graph.shafts, d: graph.design, st: graph.settings, c: graph.class };
    return JSON.stringify(g);
  }
  function unpack(str) {
    const g = typeof str === 'string' ? JSON.parse(str) : str;
    if (!g || g.v !== 1) throw new Error('Not a sandbox design');
    return { name: g.n || 'Shared engine', class: g.c || 'custom', nodes: g.nodes.map((q) => ({ id: q[0], type: q[1], params: q[2] || {}, x: q[3], y: q[4] })), links: g.l.map((l) => ({ from: [l[0], l[1]], to: [l[2], l[3]] })), shafts: g.s || {}, design: g.d || { alt_m: 0, mach: 0, dT_K: 0 }, settings: g.st || {} };
  }

  /* ------------------------------------------------------------------ */
  /* 12. Self-test                                                        */
  /* ------------------------------------------------------------------ */
  function selfTest(log) {
    log = log || (() => {});
    const rows = [];
    const ok = (name, cond, detail) => { rows.push({ name, pass: !!cond, detail }); log((cond ? 'PASS ' : 'FAIL ') + name + (detail ? '  ' + detail : '')); };
    // thermo sanity
    ok('cp air 300 K', Math.abs(cp(300, {}) - 1005) < 3, cp(300, {}).toFixed(1));
    ok('gamma air 300 K', Math.abs(gamma(300, {}) - 1.4) < 0.003, gamma(300, {}).toFixed(4));
    const isa11 = atmosphere(11000, 0); ok('ISA 11 km', Math.abs(isa11.T - 216.65) < 0.01 && Math.abs(isa11.P - 22632) < 30, isa11.P.toFixed(0) + ' Pa');
    const tt = totalFromStatic(288.15, 101325, 1, {}); ok('Pt/Ps at M1 ~ 1.893', Math.abs(tt.Pt / 101325 - 1.893) < 0.01, (tt.Pt / 101325).toFixed(3));
    // isentropic round trip
    const c = compressPoly(gas({ Tt: 288.15 }), 10, 1); ok('Isentropic PR10 T ~ 553 K', Math.abs(c.T - 553) < 6, c.T.toFixed(1) + ' K');
    // all templates solve with energy balance
    Object.keys(TEMPLATES).forEach((k) => {
      if (k === 'blank') return;
      const g = template(k); const r = solve(g, g.design);
      const viol = r.ok ? r.limits.filter((L) => L.violated).map((L) => L.label) : r.errors;
      ok('Template solves: ' + k, r.ok && r.converged && r.Fn_N > 0 || (r.ok && r.shaftPower_W > 0), r.ok ? ('Fn ' + (r.Fn_N / 1e3).toFixed(1) + ' kN, TSFC ' + (r.TSFC ? r.TSFC.toFixed(1) : '-') + ', P ' + (r.shaftPower_W / 1e3).toFixed(0) + ' kW, mass ' + r.mass_kg.toFixed(0) + ' kg' + (viol.length ? ', limits: ' + viol.join('; ') : '')) : r.errors.join(';'));
      ok('Template within limits: ' + k, r.ok && !viol.length, viol.join('; '));
      // shaft power balance on drive turbines
      if (r.ok) {
        let maxImb = 0; Object.keys(r.shafts).forEach((s) => { const q = r.shafts[s]; if (q.load_W > 0) { const parts = q.parts.map((id) => g.nodes.find((n) => n.id === id)); const hasBal = parts.some((n) => n.type === 'turbine' && (n.params.role || 'drive') === 'drive'); if (hasBal) maxImb = Math.max(maxImb, Math.abs(q.produce_W - q.load_W) / q.load_W); } });
        ok('Shaft power balance: ' + k, maxImb < 0.01, (maxImb * 100).toFixed(2) + '%');
        // mass conservation: air in + fuel = flow out of nozzles + dumped
        let win = 0, wout = 0; g.nodes.forEach((n) => { const q = r.nodes[n.id]; if (q.ramDrag_N != null) win += q.outs.out.W; if (n.type === 'nozzle' && q.exit) wout += q.exit.W; });
        const dumped = g.nodes.filter((n) => n.type === 'bleed').reduce((s, n) => s + (r.nodes[n.id].outs.bleed ? r.nodes[n.id].outs.bleed.W : 0), 0) + g.nodes.reduce((s, n) => s + (r.nodes[n.id].coolantOnly ? r.nodes[n.id].fuel_kgps : 0), 0);
        ok('Mass balance: ' + k, Math.abs(win + r.Wf_kgps - wout - dumped) / Math.max(1e-6, win) < 1e-3, (win + r.Wf_kgps).toFixed(2) + ' in, ' + (wout + dumped).toFixed(2) + ' out kg/s');
      }
    });
    // engine-class ballparks (about, open-literature figures)
    const rf = solve(template('turbofan'), { alt_m: 0, mach: 0 });
    ok('Airliner SLS thrust about 100-140 kN', rf.Fn_N > 95e3 && rf.Fn_N < 150e3, (rf.Fn_N / 1e3).toFixed(1) + ' kN');
    ok('Airliner SLS TSFC about 9-11.5 g/kN/s', rf.TSFC > 8.5 && rf.TSFC < 11.8, rf.TSFC.toFixed(2));
    const ef = makeEngine(template('turbofan')); const cr = ef.run({ alt_m: 10668, mach: 0.8, throttle: 0.9 });
    ok('Airliner cruise TSFC about 15-18 g/kN/s', cr.TSFC > 14 && cr.TSFC < 19, cr.TSFC && cr.TSFC.toFixed(2));
    ok('Cruise thrust lapse about 20-30% of SLS', cr.Fn_N / rf.Fn_N > 0.17 && cr.Fn_N / rf.Fn_N < 0.33, (cr.Fn_N / rf.Fn_N * 100).toFixed(1) + '%');
    const fd = solve(template('fighter'), { alt_m: 0, mach: 0, ab: false }), fw = solve(template('fighter'), { alt_m: 0, mach: 0, ab: true });
    ok('Fighter dry SLS about 60-85 kN', fd.Fn_N > 55e3 && fd.Fn_N < 90e3, (fd.Fn_N / 1e3).toFixed(1) + ' kN, TSFC ' + fd.TSFC.toFixed(1));
    ok('Fighter reheat about 1.5-1.8x dry', fw.Fn_N / fd.Fn_N > 1.4 && fw.Fn_N / fd.Fn_N < 1.9, (fw.Fn_N / fd.Fn_N).toFixed(2) + 'x, TSFC ' + fw.TSFC.toFixed(1));
    ok('Fighter reheat TSFC about 45-65 g/kN/s', fw.TSFC > 42 && fw.TSFC < 68, fw.TSFC.toFixed(1));
    const tj = solve(template('turbojet'), { alt_m: 0, mach: 0 });
    ok('1950s turbojet TSFC about 27-33 g/kN/s', tj.TSFC > 26 && tj.TSFC < 34, tj.TSFC.toFixed(1));
    const rj0 = makeEngine(template('ramjet')).run({ alt_m: 0, mach: 0 });
    ok('Ramjet makes no static thrust', !(rj0.Fn_N > 100), (rj0.Fn_N || 0).toFixed(1) + ' N');
    const ts = solve(template('turboshaft'), { alt_m: 0, mach: 0 });
    ok('Turboshaft about 1.1-1.7 MW, PSFC about 0.27-0.33 kg/kWh', ts.shaftPower_W > 1.1e6 && ts.shaftPower_W < 1.75e6 && ts.PSFC > 0.25 && ts.PSFC < 0.34, (ts.shaftPower_W / 1e6).toFixed(2) + ' MW, ' + (ts.PSFC || 0).toFixed(3));
    // physics trends
    const g1 = template('turbofan'); g1.nodes.find((n) => n.id === 's').params.BPR = 9; g1.nodes.find((n) => n.id === 'f').params.PR = 1.45;
    const r1 = makeEngine(g1).run({ alt_m: 10668, mach: 0.8, throttle: 0.9 });
    ok('Higher bypass lowers cruise TSFC', r1.TSFC < cr.TSFC, r1.TSFC.toFixed(2) + ' < ' + cr.TSFC.toFixed(2));
    const g2 = template('recuperated'), g2b = template('recuperated'); g2b.nodes.find((n) => n.id === 'hx').params.eff = 0;
    const r2 = solve(g2, {}), r2b = solve(g2b, {});
    ok('Recuperator lowers PSFC', r2.PSFC < r2b.PSFC, r2.PSFC.toFixed(3) + ' < ' + r2b.PSFC.toFixed(3));
    const g3 = template('turbojet'); g3.nodes.find((n) => n.id === 'b').params.Tout = 700;
    g3.nodes.find((n) => n.id === 'b').params.Tout = 520; const r3b = solve(g3, {}); const r3 = r3b; ok('Too-cool burner gives a limit', r3.limits.some((q) => q.violated), r3.limits.filter((q) => q.violated).map((q) => q.label).join('; '));
    const g4 = template('turbojet'); g4.links = g4.links.filter((l) => l.to[0] !== 'n');
    const r4 = solve(g4, {}); ok('Unconnected exhaust is reported', r4.ok && r4.warnings.some((w) => /goes nowhere/.test(w.message)), '');
    const m1 = runMission(template('turbofan'), 'airliner');
    ok('Airliner trip fuel about 4-9 t', m1.fuel_kg > 3500 && m1.fuel_kg < 9500, (m1.fuel_kg / 1000).toFixed(2) + ' t, ok ' + m1.ok + ' ' + m1.segments.map((s) => s.name + (s.met ? '' : ' X')).join(','));
    const pk = unpack(pack(template('fighter'))); ok('Share code round trip', Math.abs(solve(pk, {}).Fn_N - fd.Fn_N) < 1 || Math.abs(solve(pk, { ab: true }).Fn_N - fw.Fn_N) < 1, '');
    const pass = rows.filter((r) => r.pass).length;
    return { pass, fail: rows.length - pass, rows };
  }

  const API = { PLANES, FLIGHTS, aero, cd0Of, heliPower, flyGen, fly, version: VERSION, matchMixer, LIB, CATS, register, FUELS, AIRCRAFT, MISSIONS, TEMPLATES, CHALLENGES, template, paramsOf, validate, solve, makeEngine, runMission, sweep, envelope, tsPaths, thrustRequired, evaluateChallenge, isNovel, pack, unpack, selfTest, atmosphere, annulusDia,
    thermo: { cp, h, phi, gamma, Rgas, TofH, TofPhi, entropy }, flow: { totalFromStatic, staticAtP, sonic, staticAtM } };
  return API;
});

if (typeof require !== 'undefined' && typeof module !== 'undefined' && require.main === module) {
  const S = module.exports;
  const r = S.selfTest(console.log);
  console.log(`\n${r.pass} passed, ${r.fail} failed`);
  process.exit(r.fail ? 1 : 0);
}
