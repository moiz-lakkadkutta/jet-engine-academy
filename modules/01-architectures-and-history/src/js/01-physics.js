// ===== One Fire napkin model (copy exactly) =====
const CP = 1005, LHV = 43e6, GAM = 1.4, T3MAX = 950;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const ramp = (v, a, b) => clamp((v - a) / (b - a), 0, 1);

// Typical flight path: one lever sets speed, height follows.
function atmos(M) {
  const T = M < 0.8 ? lerp(288, 217, M / 0.8) : 217;                       // K, static
  const p = M <= 0.8 ? Math.exp(lerp(0, Math.log(0.2234), M / 0.8))         // p / sea level
          : M <= 1.6 ? 0.2234 : 0.2234 * Math.pow(1.6 / M, 2);
  const a = Math.sqrt(GAM * 287 * T);
  const altKm = M <= 0.8 ? 11 * M / 0.8 : M <= 1.6 ? 11 : 11 + 12.68 * Math.log(M / 1.6);   // 6.34 km scale height
  return { T, p, a, V0: M * a, altKm };
}
const recovery = M => M <= 1 ? 1 : M < 5 ? 1 - 0.075 * Math.pow(M - 1, 1.35) : 800 / (Math.pow(M, 4) + 935);   // intake pressure recovery (MIL-E-5008B)
const delta = M => { const A = atmos(M), tr = 1 + 0.2 * M * M; return A.p * recovery(M) * Math.pow(tr, 3.5) / Math.sqrt(A.T * tr / 288); };
const coreFlow = M => 50 * delta(M);                                        // kg/s of core air

const CORES = { today: { opr: 40, T4: 1700, k: 0.78 }, 1970: { opr: 24, T4: 1500, k: 0.75 },
                1958: { opr: 12.5, T4: 1150, k: 0.70 }, 1944: { opr: 3.1, T4: 1050, k: 0.62 } };

const KEYS_PHYS = [
  { id: 'turboshaft', name: 'Turboshaft', kind: 'shaft', beta: 0 },
  { id: 'turboprop',  name: 'Turboprop',  kind: 'prop',  beta: 60 },
  { id: 'openfan',    name: 'Open fan',   kind: 'open',  beta: 40 },
  { id: 'geared',     name: 'Geared fan', kind: 'duct',  beta: 12 },
  { id: 'turbofan',   name: 'Turbofan',   kind: 'duct',  beta: 8.6 },
  { id: 'lowbypass',  name: 'Low-bypass', kind: 'duct',  beta: 0.7 },
  { id: 'turbojet',   name: 'Turbojet',   kind: 'duct',  beta: 0 },
  { id: 'ramjet',     name: 'Ramjet',     kind: 'ram',   beta: 0 },
  { id: 'scramjet',   name: 'Scramjet',   kind: 'scram', beta: 0 } ];

// how well shaft power becomes jet power in the cold stream
function transferEff(kind, M) {
  if (kind === 'rotor') return 0.75 * (1 - ramp(M, 0.12, 0.30));
  if (kind === 'prop')  return 0.82 * (1 - 0.75 * ramp(M, 0.50, 0.85));
  if (kind === 'open')  return 0.86 * (1 - 0.75 * ramp(M, 0.78, 1.00));
  return 0.86;
}
// drag of the engine's own frontal area, as a fraction of flight speed per kg of air handled
function dragCoef(kind, beta, M) {
  if (kind === 'ram' || kind === 'scram') return 0.03;
  const base = (kind === 'prop' || kind === 'open' || kind === 'rotor') ? 0.004 : 0.035;
  return base + ramp(M, 0.85, 1.2) * (0.02 + 0.17 * Math.min(1, beta / 2));
}

// one architecture at one speed. o: {beta, core, reheat, load}
function perfKey(K, M, o) {
  o = o || {};
  const core = typeof o.core === 'object' ? o.core : CORES[o.core || 'today'];
  const A = atmos(M), T0 = A.T, V0 = A.V0, tr = 1 + 0.2 * M * M;
  let kind = K.kind, beta = o.beta != null ? o.beta : K.beta;
  if (kind === 'shaft' && o.load === 'rotor') { kind = 'rotor'; beta = 600; }
  let tau, q, kl, T3, oprEff = 1;
  if (kind === 'scram') {                       // air is slowed only to about a third of flight Mach
    const M3 = Math.max(1.2, M / 3); tau = tr / (1 + 0.2 * M3 * M3); T3 = T0 * tau;
    q = Math.min(CP * Math.max(0, 2700 - T3), 2.0e6); kl = 0.55 * ramp(M, 3.5, 5.5);
  } else if (kind === 'ram') {                  // air is slowed to rest: all the squeeze comes from speed
    tau = tr; T3 = T0 * tr;
    q = Math.min(CP * Math.max(0, 2300 - T3), 2.6e6); kl = 0.72 * (1 - 0.5 * ramp(M, 4.5, 7));
  } else {                                      // compressor, held back so its exit never passes T3MAX
    kl = core.k * (1 - 0.35 * ramp(M, 2, 4));
    const tcMax = Math.max(1, T3MAX / (T0 * tr));
    const tc = Math.min(Math.pow(core.opr, (GAM - 1) / GAM), tcMax);
    oprEff = Math.pow(tc, GAM / (GAM - 1)); tau = tr * tc; T3 = T0 * tau;
    q = CP * Math.max(0, core.T4 - T3);
  }
  const eth = kl * (1 - 1 / tau);               // thermal efficiency (ideal Brayton x loss factor)
  const w = eth * q;                            // J per kg of core air available to make jets or turn shafts
  let f = q / LHV;                              // kg fuel per kg core air
  const out = { id: K.id, kind, M, V0, T0, altKm: A.altKm, T3, oprEff, q, eth, w, beta,
                shaftkW: 0.82 * w / 1000, psfc: w > 0 ? f / (0.82 * w / 1000) * 3.6e6 : Infinity };   // kW per kg/s and g/kWh at the output shaft (0.82 = power turbine and gearbox)
  if (kind === 'shaft') return Object.assign(out, { f, Vj: V0, Fs: 0, tsfc: Infinity, etaP: 0, etaO: 0, ppf: 0, share: 0, Tjet: T0 + q * (1 - eth) / CP, Tcore: T0 + q * (1 - eth) / CP });
  const eT = Math.max(transferEff(kind, M), 1e-6);
  let Vj = Math.sqrt(V0 * V0 + 2 * w / (1 + beta / eT));     // both streams leave at one speed (napkin assumption)
  const c = dragCoef(kind, beta, M);
  let Tjet = T0 + q * (1 - eth) / (CP * (1 + beta)), Tcore = T0 + q * (1 - eth) / CP;
  if (o.reheat && kind === 'duct' && beta <= 2) {             // afterburner: reheat the mixed stream to about 2,000 K
    Vj *= 1.45; f += CP * 1100 / LHV * (1 + beta); Tjet = Tcore = 2000;
  }
  const Fs = (1 + beta) * ((Vj - V0) - c * V0);               // N per kg/s of core air, after engine drag
  const ok = Fs > 1;
  return Object.assign(out, { f, Vj, Fs: ok ? Fs : 0, tsfc: ok ? f / Fs : Infinity,
    etaP: V0 > 0 ? 2 / (1 + Vj / V0) : 0, etaO: ok ? Fs * V0 / (f * LHV) : 0,
    ppf: ok ? Fs / f : 0, share: beta / (1 + beta), Tjet, Tcore });
}

// the Dial: s in 0..8
function betaAt(s) { const i = Math.min(7, Math.floor(s)), t = s - i; return Math.exp(lerp(Math.log(1 + KEYS_PHYS[i].beta), Math.log(1 + KEYS_PHYS[i + 1].beta), t)) - 1; }
const BLEND = ['Vj', 'Fs', 'f', 'etaP', 'etaO', 'ppf', 'share', 'Tjet', 'Tcore', 'beta', 'shaftkW', 'eth', 'T3', 'oprEff'];
function perfAt(s, M, o) {
  o = o || {}; const i = Math.min(7, Math.floor(s)), t = s - i;
  if (t < 1e-6) return perfKey(KEYS_PHYS[i], M, o);
  if (s > 3 && s < 6) return perfKey(KEYS_PHYS[4], M, Object.assign({}, o, { beta: betaAt(s) }));   // the bypass continuum is real
  const a = perfKey(KEYS_PHYS[i], M, o), b = perfKey(KEYS_PHYS[i + 1], M, o), r = Object.assign({}, t < 0.5 ? a : b);
  BLEND.forEach(k => { r[k] = lerp(a[k], b[k], t); }); r.tsfc = r.Fs > 1 ? r.f / r.Fs : Infinity; return r;
}
const thrustKN = (s, M, o) => perfAt(s, M, o).Fs * coreFlow(M) / 1000;

// take-off noise relative to a turbojet with the same core, dB (jet-noise rule of thumb + a floor for fan or propeller noise)
function noiseDb(s, o) {
  const p = perfAt(s, 0, Object.assign({ load: 'rotor' }, o)), ref = perfKey(KEYS_PHYS[6], 0, { core: (o || {}).core });
  if (!(p.Fs > 0)) return null;
  const jet = 60 * Math.log10(Math.max(p.Vj, 20) / ref.Vj) + (o && o.reheat ? 12 : 0);
  const floor = s < 0.5 ? -25 : s < 1.5 ? -27 : s < 2.5 ? -30 : -33;
  return 10 * Math.log10(Math.pow(10, jet / 10) + Math.pow(10, floor / 10));
}
// size and weight for a given sea-level core flow mc (kg/s). Rules of thumb, "about".
function diaM(s, mc) { const b = betaAt(s), k = s < 1.5 ? 0.17 : s < 2.5 ? 0.093 : 0.086; return k * Math.sqrt(mc * (1 + b)); }
function weightKg(s, mc) { if (s >= 6.5) return 12 * mc; const b = betaAt(s), k = s < 2.5 ? 2.2 : 6; return mc * (25 + k * Math.pow(1 + b, 0.75)); }
// ===== end of model =====
