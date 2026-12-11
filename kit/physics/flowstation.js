/* ============================================================================
   Jet Engine Academy kit · physics/flowstation.js  (JetFlowStation)
   An NPSS / pyCycle-style flow station: the complete thermodynamic state of a gas
   stream at one engine station, with its static state resolved from a Mach number
   or a flow area. Elements (inlet, compressor, burner, turbine, nozzle, duct, bleed)
   read and write FlowStations, so every simulator and lesson names stations the
   same way (SAE ARP 755 numbering: 0, 2, 13, 21, 25, 3, 4, 41, 45, 5, 8, 18).

   Depends on JetGas.  Browser: window.JetFlowStation.  Node: require('./flowstation.js').

   Fields (SI):  W kg/s, Tt K, Pt Pa, FAR (fuel-air ratio of the gas), ht J/kg,
                 s J/kg/K (zero at ISA sea level), and when resolved:
                 MN, Ts, Ps, V m/s, rho kg/m3, A m2, gamS (static gamma).
   Totals are the state; statics are derived and recomputed by setMach / setArea / setStatic.
   ============================================================================ */
(function (root, factory) {
  const G = (typeof module === 'object' && module.exports) ? require('./gas.js') : root.JetGas;
  const api = factory(G);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.JetFlowStation = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (G) {
  'use strict';
  const { R, h, gamma, TofH, phi, entropy, expandTo, staticFromTotal } = G;

  class FlowStation {
    constructor({ W = 0, Tt = G.T_STD, Pt = G.P_STD, FAR = 0, name = '' } = {}) {
      this.name = name; this.W = W; this.Tt = Tt; this.Pt = Pt; this.FAR = FAR;
      this._statics(null);
    }
    get ht() { return h(this.Tt, this.FAR); }
    get s() { return entropy(this.Tt, this.Pt, this.FAR); }
    get gamt() { return gamma(this.Tt, this.FAR); }
    /* corrected flow and speed reference terms */
    get theta() { return this.Tt / G.T_STD; }
    get delta() { return this.Pt / G.P_STD; }
    get Wc() { return this.W * Math.sqrt(this.theta) / this.delta; }
    _statics(o) {
      if (!o) { this.MN = this.Ts = this.Ps = this.V = this.rho = this.A = this.gamS = undefined; return this; }
      Object.assign(this, o); this.gamS = gamma(this.Ts, this.FAR); return this;
    }
    /* set totals directly (keeps W and FAR unless given) */
    setTotalTP(Tt, Pt) { this.Tt = Tt; this.Pt = Pt; return this._statics(null); }
    setTotal_hP(ht, Pt) { this.Tt = TofH(ht, this.FAR, this.Tt); this.Pt = Pt; return this._statics(null); }
    /* resolve statics at a given Mach number */
    setMach(MN) {
      if (MN <= 0) return this._statics({ MN: 0, Ts: this.Tt, Ps: this.Pt, V: 0, rho: this.Pt / (R * this.Tt), A: Infinity });
      // find the static pressure whose isentropic expansion gives Mach MN (bisection in ln P)
      let lo = Math.log(this.Pt * 1e-4), hi = Math.log(this.Pt), e;
      for (let i = 0; i < 100; i++) {
        const mid = 0.5 * (lo + hi); e = expandTo(this.Tt, this.Pt, Math.exp(mid), this.FAR);
        if (e.M > MN) lo = mid; else hi = mid;
        if (hi - lo < 1e-13) break;
      }
      e = expandTo(this.Tt, this.Pt, Math.exp(0.5 * (lo + hi)), this.FAR);
      return this._statics({ MN: e.M, Ts: e.Ts, Ps: e.ps, V: e.V, rho: e.rho, A: this.W / (e.rho * e.V) });
    }
    /* resolve statics for a given flow area (subsonic branch unless supersonic = true) */
    setArea(A, supersonic = false) {
      const r = staticFromTotal(this.Tt, this.Pt, this.W, A, this.FAR, supersonic);
      return this._statics({ MN: r.M, Ts: r.Ts, Ps: r.Ps, V: r.V, rho: r.rho, A, choked: r.choked, overflow: r.over });
    }
    /* resolve statics for a given static pressure */
    setStatic(Ps) {
      const e = expandTo(this.Tt, this.Pt, Ps, this.FAR);
      return this._statics({ MN: e.M, Ts: e.Ts, Ps, V: e.V, rho: e.rho, A: this.W / (e.rho * e.V) });
    }
    copy(name = this.name) { const c = new FlowStation({ W: this.W, Tt: this.Tt, Pt: this.Pt, FAR: this.FAR, name }); return c; }
    /* split off a fraction of the flow (a bleed); returns the bled stream, this keeps the rest */
    bleed(frac, name = 'bleed') { const b = this.copy(name); b.W = this.W * frac; this.W -= b.W; return b; }
    toJSON() {
      const o = { name: this.name, W: this.W, Tt: this.Tt, Pt: this.Pt, FAR: this.FAR, ht: this.ht, s: this.s };
      if (this.MN !== undefined) Object.assign(o, { MN: this.MN, Ts: this.Ts, Ps: this.Ps, V: this.V, rho: this.rho, A: this.A });
      return o;
    }
  }
  const create = o => new FlowStation(o);
  /* free stream: static T, P and flight Mach -> station with totals */
  function fromStatic(Ts, Ps, MN, W = 0, FAR = 0) {
    const t = G.totalFromStatic(Ts, Ps, MN, FAR);
    return new FlowStation({ W, Tt: t.Tt, Pt: t.Pt, FAR }).setMach(MN);
  }
  function freeStream(alt_m, MN, W = 0, dT = 0) { const a = G.atmosphere(alt_m, dT); return fromStatic(a.T, a.P, MN, W); }
  /* adiabatic constant-pressure enthalpy mix of streams (fuel tracked by mass); Pt = flow-weighted unless given */
  function mix(...streams) {
    let P = null; if (typeof streams[streams.length - 1] === 'number') P = streams.pop();
    let W = 0, Wf = 0, H = 0, WP = 0;
    streams.forEach(s => { W += s.W; Wf += s.W * s.FAR / (1 + s.FAR); H += s.W * s.ht; WP += s.W * s.Pt; });
    const Wa = W - Wf, FAR = Wa > 0 ? Wf / Wa : 0, ht = H / W;
    const out = new FlowStation({ W, Tt: streams[0].Tt, Pt: P == null ? WP / W : P, FAR });
    out.Tt = TofH(ht, FAR, streams.reduce((a, s) => a + s.W * s.Tt, 0) / W);
    return out;
  }
  return Object.freeze({ FlowStation, create, fromStatic, freeStream, mix });
});
