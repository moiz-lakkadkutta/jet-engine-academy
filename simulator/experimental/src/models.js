/* Jet Engine Academy · Experimental engines lab · engine models
   Pure functions (no DOM), browser + Node.  Every model takes (params, flight) and returns a Result:
   { ok, F, Fg, ramDrag, Wair, Wf, fuel, fuelPower, elecPower, energyIn, TSFC, Isp, etaTh, etaProp, etaO,
     specThrust, stations[], extras[], warnings[], energy{...}, geo{...} }
   All "design-point" (rubber engine) analyses: each setting is a freshly designed engine at that flight
   condition, sized to give the thrust asked for.  This is stated to learners on the page. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./xthermo.js'));
  else root.XModels = factory(root.XThermo);
})(typeof self !== 'undefined' ? self : this, function (X) {
  'use strict';
  var G0 = X.G0, clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };

  /* ---------- ledger: collects stations, powers, thrusts, warnings ---------- */
  function Ledger(fl) {
    this.fl = fl; this.st = []; this.ex = []; this.warn = []; this.fuelW = 0; this.fuelP = 0; this.fuel = 'jetA';
    this.elecIn = 0; this.jets = []; this.ram = 0; this.Wair = 0; this.props = []; this.losses = {}; this.extraDrag = 0;
  }
  Ledger.prototype.S = function (id, name, s, more) {
    var o = { id: id, name: name, Tt: s.Tt, Pt: s.Pt, W: s.W, FAR: s.FAR || 0 }; if (more) for (var k in more) o[k] = more[k];
    this.st.push(o); return s;
  };
  Ledger.prototype.E = function (key, label, value, unit, note, digits) { this.ex.push({ key: key, label: label, value: value, unit: unit || '', note: note || '', d: digits }); };
  Ledger.prototype.W = function (level, text) { this.warn.push({ level: level, text: text }); };
  Ledger.prototype.burnt = function (b) { this.fuelW += b.Wf; this.fuelP += b.fuelPower; this.fuel = b.out.fuel || this.fuel; };
  Ledger.prototype.jet = function (name, s, noz) { this.jets.push({ name: name, W: s.W, Fg: noz.Fg, Veff: noz.Veff, V: noz.V, choked: noz.choked, A: noz.A, Ts: noz.Ts }); };
  Ledger.prototype.loss = function (k, w) { this.losses[k] = (this.losses[k] || 0) + w; };

  // finish: thrust, efficiencies, energy breakdown
  Ledger.prototype.finish = function (scale) {
    var fl = this.fl, V0 = fl.V0, k = scale || 1, i;
    var Fg = 0, dKE = 0;
    for (i = 0; i < this.jets.length; i++) { var j = this.jets[i]; Fg += j.Fg; dKE += 0.5 * j.W * j.Veff * j.Veff; }
    var Fprop = 0; for (i = 0; i < this.props.length; i++) { Fprop += this.props[i].T; dKE += this.props[i].dKE; }
    dKE -= this.keIn != null ? this.keIn : 0.5 * this.Wair * V0 * V0;
    var F = Fg + Fprop - this.ram;              // engine net thrust (uninstalled)
    var Fi = F - this.extraDrag;                // what is left for the aircraft after nacelle drag and carrying the engine's weight
    var Ein = this.fuelP + this.elecIn;
    var r = {
      ok: true, F: F * k, Fg: Fg * k, Fprop: Fprop * k, ramDrag: this.ram * k, Wair: this.Wair * k, Wf: this.fuelW * k, fuel: this.fuel,
      fuelPower: this.fuelP * k, elecPower: this.elecIn * k, energyIn: Ein * k,
      TSFC: F > 0 && this.fuelW > 0 ? this.fuelW / F * 1e6 : null,                       // g/(kN s)  == mg/(N s)
      Isp: F > 0 && this.fuelW > 0 ? F / (this.fuelW * G0) : null,
      etaO: Ein > 0 ? Math.max(0, F * V0 / Ein) : 0,
      etaTh: Ein > 0 ? Math.max(0, dKE / Ein) : 0,
      etaProp: dKE > 0 ? clamp(F * V0 / dKE, 0, 1.5) : 0,
      Finst: Fi * k, TSFCinst: Fi > 0 && this.fuelW > 0 ? this.fuelW / Fi * 1e6 : null, etaOinst: Ein > 0 ? Math.max(0, Fi * V0 / Ein) : 0,
      specThrust: this.Wair > 0 ? F / this.Wair : 0,
      V0: V0, M: fl.M, alt: fl.alt,
      stations: this.st.map(function (s) { var o = {}; for (var q in s) o[q] = s[q]; o.W = s.W * k; return o; }),
      extras: this.ex, warnings: this.warn, jets: this.jets.map(function (j) { return { name: j.name, W: j.W * k, V: j.Veff, Fg: j.Fg * k }; }),
      props: this.props.map(function (p) { return { name: p.name, T: p.T * k, eta: p.eta, Vjet: p.Vjet }; })
    };
    // where the energy goes (fractions of energy in)
    var useful = Math.max(0, Fi * V0), wake = Math.max(0, dKE - useful), lossTot = 0, L = {};
    for (var q in this.losses) { L[q] = this.losses[q] / (Ein || 1); lossTot += this.losses[q]; }
    var inst = Math.max(0, (F - Fi) * V0);
    wake = Math.max(0, dKE - Math.max(0, F * V0));
    r.energy = { useful: useful / (Ein || 1), install: inst / (Ein || 1), wake: wake / (Ein || 1), heat: Math.max(0, Ein - dKE - lossTot) / (Ein || 1), losses: L };
    if (!(F > 0)) { r.ok = false; this.W('danger', 'This engine makes no net thrust here: the air leaves no faster than it arrived.'); }
    return r;
  };

  /* flight condition object */
  function flight(f) {
    var fs = X.freestream(f.alt || 0, f.M || 0, f.dT || 0);
    return { alt: f.alt || 0, M: f.M || 0, dT: f.dT || 0, V0: fs.V0, amb: fs.amb, Tt: fs.Tt, Pt: fs.Pt, q: 0.5 * fs.amb.rho * fs.V0 * fs.V0 };
  }

  /* simple turbine cooling model: fraction of HPC exit air used to cool the HP turbine.
     Grows as T4 rises above what uncooled metal tolerates (about 1350 K with coatings). */
  function coolingFrac(T4, T3, tech) {
    var Tm = 1300 + 120 * (tech == null ? 0.6 : tech);
    if (T4 <= Tm) return 0.02;
    return clamp(0.02 + 0.22 * (T4 - Tm) / Math.max(200, T4 - T3), 0.02, 0.30);
  }
  // ideal pressure gain of constant-volume (Humphrey) heat addition vs constant pressure, constant gamma
  function humphreyGain(T3, T4, g) {
    var cpR = g / (g - 1), cvR = 1 / (g - 1);
    var Tcv = T3 + (T4 - T3) / g; // same heat q: cv*(Tcv-T3) = cp*(T4-T3)/... -> q = cp (T4-T3) => Tcv = T3 + cp/cv (T4-T3)?
    Tcv = T3 + g * (T4 - T3);     // cv (Tcv - T3) = cp (T4 - T3)
    // entropy rise: Brayton cp ln(T4/T3); Humphrey cv ln(Tcv/T3). Equivalent Pt gain = exp((dsB - dsH)/R)
    return Math.exp(cpR * Math.log(T4 / T3) - cvR * Math.log(Tcv / T3));
  }
  // fan diameter from mass flow at the fan face (specific flow about 205 kg/s/m2 corrected, hub/tip 0.3)
  function fanDiameter(W, Tt, Pt, hub) {
    var Wc = W * Math.sqrt(Tt / 288.15) / (Pt / 101325);
    return Math.sqrt(4 * Wc / (Math.PI * 205 * (1 - Math.pow(hub || 0.3, 2))));
  }
  function nacelleDrag(D, q) { return q * 0.0055 * Math.PI * 1.6 * D * D; }        // skin friction x form factor + scrubbing, L = 1.6 D
  function engineMass(D) { return 3000 * Math.pow(D / 2.0, 2.8); }                 // about LEAP-class at 2.0 m fan (nacelle included)

  /* =====================================================================
     Generic configurable turbofan.  Used by the baseline and by many of the
     experimental engines through option blocks.
     ===================================================================== */
  // Part power (approximate): an engine already sized at full power (f.part = { W, D, thr }) keeps its size; spool
  // speed falls with the lever, so pressure ratios fall roughly with speed squared and mass flow with speed.
  function partSpeed(thr) { return 0.55 + 0.45 * clamp(thr, 0, 1); }
  function turbofan(p, f) {
    if (f && f.part && !p.fixedW) {
      var q0 = {}, kk, flp = flight(f); for (kk in p) q0[kk] = p[kk];
      // corrected speed and corrected flow: a fixed engine swallows more air in dense, cold air (take-off) than at cruise
      var th0 = f.part.Tt ? Math.sqrt(f.part.Tt / flp.Tt) : 1, sN = partSpeed(f.part.thr) * th0, s2N = sN * sN;
      q0.throttle = clamp(f.part.thr, 0, 1); q0.FPR = 1 + (p.FPR - 1) * s2N; q0.HPC = 1 + (p.HPC - 1) * s2N; if (p.LPC) q0.LPC = 1 + (p.LPC - 1) * s2N;
      if (p.PR3) q0.PR3 = 1 + (p.PR3 - 1) * s2N;
      q0.fixedW = f.part.W * sN * (f.part.Pt ? flp.Pt / f.part.Pt * th0 : 1); q0.partD = f.part.D; p = q0;
    }
    var fl = flight(f), L = new Ledger(fl), W = 100, a = fl.amb;
    var fuel = p.fuel || 'jetA', etaM = 0.99;
    var thr = p.throttle == null ? 1 : p.throttle;
    var T4 = p.T4 * (0.62 + 0.38 * thr);
    // ---- inlet (with optional boundary-layer ingestion) ----
    var s0 = X.airState(W, fl.Tt, fl.Pt), Vin = fl.V0, s2;
    L.S('0', 'Free stream', s0);
    if (p.bli && p.bli.frac > 0) {
      var b = p.bli, Wb = W * b.frac, Vb = fl.V0 * (1 - b.deficit);
      var Ttb = X.TofH(X.h(a.T) + 0.5 * Vb * Vb, X.AIR_Y, a.T), Ptb = a.P * Math.exp((X.phi(Ttb) - X.phi(a.T)) / X.Rmix(X.AIR_Y));
      var sb = X.airState(Wb, Ttb, Ptb), sc = X.airState(W - Wb, fl.Tt, fl.Pt);
      s2 = X.mix(sb, sc, 0); L.ram = Wb * Vb + (W - Wb) * fl.V0;
      L.keIn = 0.5 * Wb * Vb * Vb + 0.5 * (W - Wb) * fl.V0 * fl.V0;
      L.E('bliRam', 'Ram drag saved by swallowing slow air', (W - 0) * fl.V0 - L.ram, 'N', 'per 100 kg/s of air, before scaling');
    } else { s2 = X.clone(s0); L.ram = W * fl.V0; }
    L.Wair = W;
    s2 = X.duct(s2, 1 - X.inletRecovery(fl.M, p.inletRec || 0.995));
    L.S('2', 'Fan face', s2);
    var etaFan = (p.etaFan || 0.92) - (p.bli && p.bli.frac ? (p.bli.distortion || 0.015) * p.bli.frac / 0.4 : 0);
    // ---- third stream (adaptive) taken off the fan tip ----
    var BPR3 = p.BPR3 || 0, w3 = BPR3 / (1 + p.BPR + BPR3), sp = X.split(s2, w3), s3in = sp[0], rest = sp[1];
    var fanPower = 0, str3 = null;
    if (BPR3 > 0) {
      var c3 = X.compress(s3in, p.PR3 || 1.3, etaFan); fanPower += c3.power; str3 = X.duct(c3.out, 0.02);
      L.S('3S', 'Third stream', str3);
    }
    // ---- fan ----
    var cf = X.compress(rest, p.FPR, etaFan); fanPower += cf.power;
    var byp = p.BPR / (1 + p.BPR), sp2 = X.split(cf.out, byp), sB = sp2[0], sC = sp2[1];
    L.S('13', 'Bypass after fan', sB);
    // ---- core compression with optional intercooler / H2 precool ----
    var cl = X.compress(sC, p.LPC || 1, p.etaC || 0.91), s25 = cl.out;
    L.S('25', 'Booster exit', s25);
    var Qic = 0;
    if (p.ic && p.ic.eff > 0) {
      // cold side: bypass stream.  Q = eff * Cmin * dT
      var Cc = sC.W * X.cp(s25.Tt), Cb = sB.W * X.cp(sB.Tt), Cmin = Math.min(Cc, Cb);
      Qic = Math.max(0, p.ic.eff * Cmin * (s25.Tt - sB.Tt));
      s25 = X.heat(s25, -Qic, p.ic.dp || 0.03); sB = X.heat(sB, Qic, 0.01);
      L.S('26', 'After intercooler', s25);
    }
    var sHin = s25, hpcPower, s3, c3b;
    // H2 precool iteration needs fuel flow, which needs T3: iterate
    var WfGuess = 0, Qh2 = 0, recQ = 0, it, s4, b4, sT, s45, s5, coolF, burnIn, lptW, hptW;
    var nIt = (p.rec && p.rec.eff > 0) || (p.h2cool && fuel === 'H2') ? 12 : 1;
    for (it = 0; it < nIt; it++) {
      sHin = s25;
      if (p.h2cool && fuel === 'H2' && WfGuess > 0) {
        var Tapp = sHin.Tt - 40, sink = WfGuess * X.h2HeatSink(Math.max(60, Tapp));
        var want = p.h2cool * (X.h(sHin.Tt) - X.h(Math.max(150, (p.h2coolT || 220)))) * sHin.W;
        Qh2 = Math.max(0, Math.min(sink, want)); sHin = X.heat(sHin, -Qh2, 0.02);
      }
      c3b = X.compress(sHin, p.HPC, p.etaC || 0.91); s3 = c3b.out; hpcPower = c3b.power;
      coolF = p.cool == null ? coolingFrac(T4, s3.Tt, p.tech) : p.cool;
      var cs = X.split(s3, coolF), sCool = cs[0]; burnIn = cs[1];
      if (p.rec && p.rec.eff > 0 && s5) {
        var Ch = s5.W * X.cp(s5.Tt, s5.Y), Cco = burnIn.W * X.cp(burnIn.Tt), Cm = Math.min(Ch, Cco);
        recQ = Math.max(0, p.rec.eff * Cm * (s5.Tt - burnIn.Tt) * 0.7 + recQ * 0.3);
        burnIn = X.heat(burnIn, recQ, p.rec.dp || 0.03);
      }
      var pgc = p.pgc && p.pgc.on;
      b4 = X.burn(burnIn, { T4: T4, fuel: fuel, dPqP: pgc ? 0 : (p.burnerLoss == null ? 0.04 : p.burnerLoss), eta: 0.999, hfExtra: Qh2 > 0 && WfGuess > 0 ? Qh2 / WfGuess : 0 });
      s4 = b4.out;
      if (pgc) {
        var gI = humphreyGain(burnIn.Tt, T4, 1.33), ratio = p.pgc.ratio;
        if (ratio == null) ratio = 0.96 + (gI - 0.96) * (p.pgc.frac || 0);
        s4 = X.clone(s4, { Pt: burnIn.Pt * ratio });
        L.pgcIdeal = gI; L.pgcRatio = ratio;
      }
      WfGuess = b4.Wf;
      // cooling air re-joins before the HP turbine rotor (simple: full mixing)
      sT = X.mix(s4, sCool, 0);
      // HP turbine drives HPC (+ HP offtake)
      hptW = (hpcPower + (p.offHP || 0)) / etaM;
      var e1 = X.expandWork(sT, hptW / sT.W, p.etaT || 0.90); s45 = e1.out;
      // LP turbine drives fan + booster (+ gearbox loss + LP offtake - electric motor)
      var lpLoad = fanPower + cl.power, gearLoss = 0;
      if (p.gear) { gearLoss = fanPower * (1 / p.gear.eta - 1); }
      var motor = (p.hybrid || 0) * (lpLoad + gearLoss);
      var offLP = (p.offLP || 0) * (lpLoad + gearLoss);  // generator load as fraction of fan power (turboelectric)
      lptW = (lpLoad + gearLoss - motor + offLP) / etaM;
      if (lptW < 0) lptW = 0;
      var e2 = X.expandWork(s45, lptW / s45.W, p.etaLPT || 0.91); s5 = e2.out;
      if (!e2.ok || s5.Pt < a.P * 1.02) { L.infeasible = true; L.W('danger', 'The turbines cannot drive the fan and compressors at this setting: the core runs out of pressure. Lower the fan pressure ratio or bypass ratio, or raise turbine temperature.'); }
      L.gearLoss = gearLoss; L.motor = motor; L.offLP = offLP;
    }
    L.S('3', 'Compressor exit', s3);
    if (recQ > 0) L.S('35', 'After recuperator', burnIn);
    L.S('4', p.pgc && p.pgc.on ? 'Detonation combustor exit' : 'Combustor exit', s4);
    L.S('45', 'HP turbine exit', s45);
    L.S('5', 'LP turbine exit', s5);
    L.burnt(b4);
    if (recQ > 0) { s5 = X.heat(s5, -recQ, p.rec.dp || 0.03); L.S('55', 'After recuperator (hot side)', s5); }
    // ---- nozzles ----
    var nC = X.nozzle(X.duct(s5, 0.01), a.P, 'conv', 0.985), nB = X.nozzle(X.duct(sB, 0.015), a.P, 'conv', 0.99);
    L.jet('Core jet', s5, nC); L.jet('Bypass jet', sB, nB);
    if (str3) { var n3 = X.nozzle(str3, a.P, 'conv', 0.985); L.jet('Third-stream jet', str3, n3); }
    // losses ledger
    if (L.gearLoss) L.loss('gearbox', L.gearLoss);
    if (L.motor) { var eChain = p.elecEta || 0.90; L.elecIn = L.motor / eChain; L.loss('electrical', L.elecIn - L.motor); }
    // ---- scale to thrust demand, with installation drag ----
    var r0 = L.finish(1), Fper = r0.F;
    var k = 1, Freq = p.Freq || 25000, D, Dnac = 0, Dwt = 0, mEng = 0;
    if (p.fixedW) {
      k = p.fixedW / W; D = p.partD || fanDiameter(W * k, s2.Tt, s2.Pt, 0.3);
      if (p.partD && p.install !== false) { Dnac = nacelleDrag(D, fl.q); mEng = engineMass(D) * (p.massFactor || 1); Dwt = fl.V0 > 1 ? mEng * G0 / 17 : 0; }
    }
    for (var q = 0; q < 6 && Fper > 0 && !p.fixedW; q++) {
      k = (Freq + Dnac + Dwt) / Fper;   // engine must also pay for its own nacelle drag and weight
      D = fanDiameter(W * k * (1 - w3) + W * k * w3, s2.Tt, s2.Pt, 0.3);
      if (p.install !== false) { Dnac = nacelleDrag(D, fl.q); mEng = engineMass(D) * (p.massFactor || 1); Dwt = fl.V0 > 1 ? mEng * G0 / 17 : 0; }
    }
    L.extraDrag = (Dnac + Dwt) / k;
    if (p.spillN) { L.ram += p.spillN / k; L.E('spill', 'Spillage drag from air the intake turns away', p.spillN / 1000, 'kN', 'air that the closed third stream cannot swallow spills around the lip', 2); }
    var r = L.finish(k);
    if (L.infeasible) r.ok = false;   // energy cannot balance: never report numbers from an impossible engine
    r.uninstalled = { F: Fper * k, TSFC: r0.TSFC, etaO: r0.etaO };
    r.geo = { Pt0: fl.Pt, Tt0: fl.Tt, fanD: D, BPR: p.BPR, BPR3: BPR3, FPR: p.FPR, OPR: (p.FPR * (p.LPC || 1) * p.HPC), coreW: sC.W * k, Wtot: W * k };
    r.T4 = T4; r.T3 = s3.Tt; r.OPR = r.geo.OPR; r.coolFrac = coolF;
    r.install = { nacelle: Dnac, weight: Dwt, mass: mEng };
    r.powers = { fan: fanPower * k, hpc: hpcPower * k, gearLoss: (L.gearLoss || 0) * k, motor: (L.motor || 0) * k, offLP: (L.offLP || 0) * k, Qic: Qic * k, Qrec: recQ * k, Qh2: Qh2 * k };
    if (p.install !== false && fl.V0 > 1) r.extras.push({ key: 'instDrag', label: 'Nacelle + weight drag to overcome', value: (Dnac + Dwt) / 1000, unit: 'kN', note: 'A bigger fan means a bigger, heavier nacelle', d: 2 });
    if (L.pgcIdeal) { r.pgc = { ideal: L.pgcIdeal, ratio: L.pgcRatio }; }
    if (T4 > 2000) r.warnings.push({ level: 'warn', text: 'Turbine entry above 2000 K is beyond today\'s cooled-blade technology.' });
    if (s3.Tt > 980) r.warnings.push({ level: 'warn', text: 'Compressor exit above about 980 K: the last compressor discs would be too hot for today\'s alloys.' });
    return r;
  }

  /* ===================================================================== engines ===================================================================== */
  var E = {};

  /* 0. baseline: today's turbofan (LEAP / GTF class, open literature numbers) */
  E.baseline = function (p, f) {
    return turbofan({ Freq: p.Freq, BPR: p.BPR, FPR: p.FPR, LPC: 1.9, HPC: p.OPR / (p.FPR * 1.9), T4: p.T4, throttle: p.throttle, fuel: 'jetA' }, f);
  };

  /* 1. geared ultra-high-bypass turbofan */
  E.gtf = function (p, f) {
    var fpr = p.FPR === 'auto' || p.FPR == null ? autoFPR(p.BPR) : p.FPR;
    var r = turbofan({ Freq: p.Freq, BPR: p.BPR, FPR: fpr, LPC: 2.0, HPC: p.OPR / (fpr * 2.0), T4: p.T4, throttle: p.throttle,
      gear: p.geared ? { eta: p.gearEta } : null, etaFan: p.geared ? 0.935 : 0.92 - Math.max(0, p.BPR - 10) * 0.004, install: p.install, massFactor: p.geared ? 1.0 : 1.0 + Math.max(0, p.BPR - 9) * 0.04 }, f);
    r.geo.geared = !!p.geared; r.geo.FPR = fpr;
    var tipM = fanTipMach(fpr);
    r.extras.unshift({ key: 'fanD', label: 'Fan diameter', value: r.geo.fanD, unit: 'm', d: 2 });
    r.extras.push({ key: 'fpr', label: 'Fan pressure ratio (best for this BPR)', value: fpr, unit: '', d: 2 });
    if (p.geared) r.extras.push({ key: 'gearHeat', label: 'Gearbox heat to the oil', value: r.powers.gearLoss / 1000, unit: 'kW', note: 'about a few hundred kW at take-off on real geared fans', d: 0 });
    if (!p.geared && p.BPR > 10) r.warnings.push({ level: 'warn', text: 'Without a gearbox the big slow fan forces a slow LP turbine: it needs many more stages and gets heavy (modelled as a weight and efficiency penalty).' });
    r.extras.push({ key: 'tipM', label: 'Fan tip relative Mach (approx.)', value: tipM, unit: '', d: 2 });
    return r;
  };
  function autoFPR(BPR) { return clamp(1.15 + 4.2 / (BPR + 3), 1.2, 1.9); }   // passes through today's ~1.45 at BPR 11, falls toward 1.3 at BPR 25 (fan efficiency, tip speed and noise keep it below the pure-cycle optimum)
  function fanTipMach(FPR) { return clamp(0.85 + (FPR - 1.2) * 1.05, 0.7, 1.8); }

  /* 2. open rotor (counter-rotating propfan) */
  E.openRotor = function (p, f) {
    var fl = flight(f), a = fl.amb, L = new Ledger(fl), W = 10, fuel = p.fuel || 'jetA';
    var part = f && f.part, thr = part ? clamp(part.thr, 0, 1) : p.throttle == null ? 1 : p.throttle, T4 = p.T4 * (0.62 + 0.38 * thr), th0 = part && part.Tt ? Math.sqrt(part.Tt / fl.Tt) : 1, sN = part ? partSpeed(thr) * th0 : 1;
    var s0 = X.airState(W, fl.Tt, fl.Pt); L.S('0', 'Free stream', s0); L.Wair = W; L.ram = W * fl.V0;
    var s2 = X.duct(s0, 1 - X.inletRecovery(fl.M, 0.985)); L.S('2', 'Core intake (S-duct)', s2);
    var c1 = X.compress(s2, 1 + (p.OPR - 1) * sN * sN, 0.905); L.S('3', 'Compressor exit', c1.out);
    var cf = coolingFrac(T4, c1.out.Tt, 0.6), sp = X.split(c1.out, cf);
    var b = X.burn(sp[1], { T4: T4, fuel: fuel, dPqP: 0.04 }); L.burnt(b); L.S('4', 'Combustor exit', b.out);
    var sT = X.mix(b.out, sp[0], 0), e1 = X.expandWork(sT, c1.power / 0.99 / sT.W, 0.90); L.S('45', 'Gas-generator turbine exit', e1.out);
    // free power turbine expands to leave a modest jet (exit Pt about 1.25 x ambient)
    var prPT = Math.max(1.05, e1.out.Pt / (a.P * 1.25)), e2 = X.expandPR(e1.out, prPT, 0.91); L.S('5', 'Power turbine exit', e2.out);
    var shaft = e2.power * 0.99, gearEta = 0.985, Pprop = shaft * gearEta; L.loss('gearbox', shaft - Pprop);
    var nz = X.nozzle(e2.out, a.P, 'conv', 0.98); L.jet('Core jet', e2.out, nz);
    // two rotors share the power; contra-rotation recovers swirl
    var contra = p.contra !== false, Mh = Math.sqrt(fl.M * fl.M + Math.pow(p.tipSpeed / a.a, 2));
    var comp = clamp(1.4 * Math.max(0, Mh - 0.95) * Math.max(0, Mh - 0.95), 0, 0.5);
    var bladeEta = 0.905 - comp - (p.blades < 8 ? 0.02 : 0);
    var ad = X.actuatorDisk(Pprop, fl.V0, a.rho, p.D, { hub: 0.3, etaProfile: bladeEta, swirlLoss: contra ? 0.01 : 0.07 });
    L.props.push({ name: 'Propfan', T: ad.T, eta: ad.eta, Vjet: ad.Vjet, dKE: ad.T * fl.V0 + 0.5 * ad.mdot * Math.pow(2 * ad.vi, 2) });
    L.loss('blade drag and swirl', Pprop - ad.T * (fl.V0 + ad.vi));
    // scale: actuator disk is not linear in power, so iterate core flow to meet thrust
    var r0 = L.finish(1), Freq = p.Freq || 25000, k = part ? part.k * sN * (part.Pt ? fl.Pt / part.Pt * th0 : 1) : Freq / Math.max(1, r0.F), r;
    for (var it = 0; it < 8 && !part; it++) {
      var ad2 = X.actuatorDisk(Pprop * k, fl.V0, a.rho, p.D, { hub: 0.3, etaProfile: bladeEta, swirlLoss: contra ? 0.01 : 0.07 });
      var Fk = ad2.T + (nz.Fg - W * fl.V0) * k;
      k *= Freq / Fk; ad = ad2;
    }
    ad = X.actuatorDisk(Pprop * k, fl.V0, a.rho, p.D, { hub: 0.3, etaProfile: bladeEta, swirlLoss: contra ? 0.01 : 0.07 });
    L.props = [{ name: 'Propfan', T: ad.T / k, eta: ad.eta, Vjet: ad.Vjet, dKE: (ad.T * fl.V0 + 0.5 * ad.mdot * Math.pow(2 * ad.vi, 2)) / k }];
    L.losses['blade drag and swirl'] = (Pprop * k - ad.T * (fl.V0 + ad.vi)) / k;
    // installation: no nacelle around the blades; mass of big rotors + gearbox
    var mEng = 2400 + 260 * p.D * p.D * 0.5 * (contra ? 1 : 0.6);
    L.extraDrag = fl.V0 > 1 ? (mEng * G0 / 17 + nacelleDrag(1.4, fl.q)) / k : 0;
    // re-solve k including install drag
    for (var it2 = 0; it2 < (part ? 1 : 6); it2++) {
      var ad3 = X.actuatorDisk(Pprop * k, fl.V0, a.rho, p.D, { hub: 0.3, etaProfile: bladeEta, swirlLoss: contra ? 0.01 : 0.07 });
      var Fk2 = ad3.T + (nz.Fg - W * fl.V0) * k - L.extraDrag * k; if (!part) k *= Freq / Fk2;
      L.props = [{ name: 'Propfan', T: ad3.T / k, eta: ad3.eta, Vjet: ad3.Vjet, dKE: (ad3.T * fl.V0 + 0.5 * ad3.mdot * Math.pow(2 * ad3.vi, 2)) / k }]; ad = ad3;
    }
    r = L.finish(k);
    r.geo = { Pt0: fl.Pt, Tt0: fl.Tt, D: p.D, blades: p.blades, contra: contra, tipSpeed: p.tipSpeed, shaftPower: Pprop * k, k: k };
    r.extras.unshift({ key: 'shaft', label: 'Shaft power to the blades', value: Pprop * k / 1e6, unit: 'MW', d: 1 });
    r.extras.push({ key: 'propEta', label: 'Propfan efficiency', value: ad.eta * 100, unit: '%', d: 1 });
    r.extras.push({ key: 'Mh', label: 'Blade tip helical Mach', value: Mh, unit: '', note: 'above 1 the tips are supersonic: more noise and drag', d: 2 });
    r.extras.push({ key: 'thrustShare', label: 'Thrust from the blades', value: ad.T / (Freq) * 100, unit: '%', d: 0 });
    if (Mh > 1.15) r.warnings.push({ level: 'warn', text: 'Blade tips are well supersonic: shock losses and noise climb fast. Slow the tips or the aircraft.' });
    if (fl.M > 0.8) r.warnings.push({ level: 'info', text: 'Open rotors lose efficiency above about Mach 0.8, which is why designs aim to cruise a little slower than today\'s jets.' });
    r.T4 = T4; r.T3 = c1.out.Tt; r.OPR = p.OPR;
    return r;
  };

  /* 3. adaptive three-stream engine */
  E.adaptive = function (p, f) {
    var m = clamp(p.mode, 0, 1); // 0 = thrust mode (third stream shut), 1 = efficiency mode
    // core flow stays the same; the mode decides whether the outer air goes through the high-pressure fan stream
    // (thrust mode) or through the gentle third stream (efficiency mode)
    // the intake always captures p.W kg/s; the core flow is set by the inner bypass ratio, the outer fraction f3 is routed by mode.
    // Efficiency mode opens the third stream and passes the outer air through a gentle fan-tip stage;
    // thrust mode shuts it, and that air spills around the intake lip (spillage drag).
    // thrust mode: the outer air goes through the inner, high-pressure fan stream (more push per kg of air).
    // efficiency mode: the outer air goes through the gentle third stream (more air pushed more gently).
    var BPRin = p.BPR + (1 - m) * p.f3 * (1 + p.BPR) / (1 - p.f3), BPR3 = m * p.f3 * (1 + p.BPR) / (1 - p.f3);
    function run(th) { return turbofan({ fixedW: p.W, BPR: BPRin, FPR: p.FPR, LPC: 1.0, HPC: p.OPR / p.FPR, T4: p.T4, throttle: th,
      BPR3: BPR3, PR3: p.PR3, install: false, inletRec: 0.99 }, f); }
    var rMax = run(1), r = rMax, lo = -0.6, hi = 1;
    if (p.Freq && rMax.F > p.Freq) { // throttle back (lower T4) until thrust matches what the aircraft needs
      for (var k = 0; k < 30; k++) { var mid = 0.5 * (lo + hi), q = run(mid); if (q.ok && q.F > p.Freq) hi = mid; else lo = mid; }
      r = run(hi);
    } else if (p.Freq) r.warnings.push({ level: 'warn', text: 'Even at full turbine temperature this engine cannot give the thrust asked for in this mode.' });
    r.Fmax = rMax.F;
    var w3 = 0; r.jets.forEach(function (j) { if (j.name === 'Third-stream jet') w3 = j.W; });
    var cool = w3 * 1005 * 60; // kW of cooling available if third-stream air may warm by 60 K
    r.extras.unshift({ key: 'mode', label: 'Mode', value: m < 0.05 ? 'High thrust' : m > 0.95 ? 'Efficient cruise' : 'In between', unit: '' });
    r.extras.push({ key: 'Fmax', label: 'Most thrust this engine can give in this mode', value: rMax.F / 1000, unit: 'kN', d: 1 });
    r.extras.push({ key: 'T4', label: 'Turbine entry temperature needed', value: r.T4, unit: 'K', d: 0 });
    r.extras.push({ key: 'w3', label: 'Third-stream flow', value: w3, unit: 'kg/s', d: 1 });
    r.extras.push({ key: 'sink', label: 'Cooling it could give the aircraft (60 K rise)', value: cool / 1000, unit: 'kW', note: 'third stream as a heat sink for sensors and electronics', d: 0 });
    r.extras.push({ key: 'spT', label: 'Specific thrust', value: r.specThrust, unit: 'N per kg/s', d: 0 });
    r.geo.mode = m;
    return r;
  };

  /* 4. parallel hybrid-electric turbofan */
  E.hybrid = function (p, f) {
    var eChain = p.motorEta * p.invEta * p.battEta;
    var r = turbofan({ Freq: p.Freq, BPR: p.BPR, FPR: p.FPR, LPC: 2.0, HPC: p.OPR / (p.FPR * 2), T4: p.T4, throttle: p.throttle,
      hybrid: p.H, elecEta: eChain }, f);
    var Pm = r.powers.motor, Ebatt = Pm / p.battEta * p.minutes * 60; // J
    var mB = Ebatt / 3600 / p.Wh;   // kg
    r.extras.unshift({ key: 'motor', label: 'Electric motor power on the fan shaft', value: Pm / 1e6, unit: 'MW', d: 2 });
    r.extras.push({ key: 'batt', label: 'Battery mass for this many minutes', value: mB, unit: 'kg', note: 'pack-level specific energy', d: 0 });
    r.extras.push({ key: 'fuelEq', label: 'Kerosene holding the same energy', value: Ebatt / 43.1e6, unit: 'kg', d: 0 });
    r.extras.push({ key: 'eChain', label: 'Battery-to-shaft efficiency', value: eChain * 100, unit: '%', d: 1 });
    r.battMass = mB;
    r.geo.hybrid = p.H;
    if (p.H > 0.35) r.warnings.push({ level: 'info', text: 'At this much electric power the battery mass soon outweighs the fuel saved for anything but short boosts.' });
    return r;
  };

  /* 5. turboelectric distributed propulsion (+ optional boundary-layer ingestion on the fans) */
  E.turboelectric = function (p, f) {
    var fl = flight(f), a = fl.amb, L = new Ledger(fl), W = 10, fuel = p.fuel || 'jetA';
    var thr = p.throttle == null ? 1 : p.throttle, T4 = p.T4 * (0.62 + 0.38 * thr);
    var s0 = X.airState(W, fl.Tt, fl.Pt); L.S('0', 'Free stream', s0); L.Wair = W; L.ram = W * fl.V0;
    var s2 = X.duct(s0, 1 - X.inletRecovery(fl.M, 0.99)); L.S('2', 'Turbogenerator intake', s2);
    var c1 = X.compress(s2, p.OPR, 0.91); L.S('3', 'Compressor exit', c1.out);
    var cf = coolingFrac(T4, c1.out.Tt, 0.6), sp = X.split(c1.out, cf);
    var b = X.burn(sp[1], { T4: T4, fuel: fuel, dPqP: 0.04 }); L.burnt(b); L.S('4', 'Combustor exit', b.out);
    var sT = X.mix(b.out, sp[0], 0), e1 = X.expandWork(sT, c1.power / 0.99 / sT.W, 0.90); L.S('45', 'Gas-generator turbine exit', e1.out);
    var e2 = X.expandPR(e1.out, Math.max(1.05, e1.out.Pt / (a.P * 1.15)), 0.91); L.S('5', 'Power turbine exit', e2.out);
    var nz = X.nozzle(e2.out, a.P, 'conv', 0.98); L.jet('Turbine exhaust', e2.out, nz);
    var shaft = e2.power * 0.99, chain = p.genEta * p.pelEta * p.cableEta * p.motorEta, Pfan = shaft * chain;
    L.loss('electrical', shaft - Pfan);
    var n = Math.round(p.nFans), Dfan = p.Dfan;
    function fans(k) {
      var per = Pfan * k / n, rho = a.rho;
      // BLI: the fans swallow slow boundary-layer air, so they push on air moving slower than flight speed
      var Vin = fl.V0 * (1 - (p.bli ? p.bliDeficit : 0)), etaF = 0.93 - (p.bli ? 0.02 : 0);
      var ad = X.actuatorDisk(per, Vin, rho, Dfan, { hub: 0.3, etaProfile: etaF, swirlLoss: 0 });
      // thrust on the aircraft measured against flight speed: momentum deficit refilled counts as drag saved
      // force on the aircraft = mdot (Vjet - Vin): the fans' ram drag is charged at the slower inflow speed
      return { T: ad.T * n, ad: ad, Vin: Vin, ductDrag: nacelleDrag(Dfan, fl.q) * 0.5 * n };
    }
    var k = 1, Freq = p.Freq || 25000, fr;
    for (var it = 0; it < 12; it++) { fr = fans(k); var Fk = fr.T + (nz.Fg - W * fl.V0) * k - fr.ductDrag - (fl.V0 > 1 ? (p.sysMass * G0 / 17) : 0); k *= Freq / Math.max(1, Fk); }
    fr = fans(k);
    L.extraDrag = (fr.ductDrag + (fl.V0 > 1 ? p.sysMass * G0 / 17 : 0)) / k;
    var dKEfan = n * fr.ad.T * (fr.Vin + fr.ad.vi);   // power actually put into the air
    L.props = [{ name: 'Distributed fans', T: fr.T / k, eta: fr.T * fl.V0 / (Pfan * k), Vjet: fr.ad.Vjet, dKE: dKEfan / k }];
    L.loss('fan blade losses', (Pfan * k - (fr.ad.T * (fr.Vin + fr.ad.vi)) * n) / k);
    var r = L.finish(k);
    r.geo = { nFans: n, Dfan: Dfan, bli: !!p.bli, shaftPower: shaft * k };
    r.extras.unshift({ key: 'gen', label: 'Turbogenerator shaft power', value: shaft * k / 1e6, unit: 'MW', d: 2 });
    r.extras.push({ key: 'chain', label: 'Shaft-to-fan electrical efficiency', value: chain * 100, unit: '%', d: 1 });
    r.extras.push({ key: 'perFan', label: 'Power per fan', value: Pfan * k / n / 1e3, unit: 'kW', d: 0 });
    r.extras.push({ key: 'disk', label: 'Fan disk loading', value: fr.ad.diskLoading, unit: 'N/m²', note: 'lower = gentler push on more air = higher propulsive efficiency', d: 0 });
    if (p.bli) { r.extras.push({ key: 'bliGain', label: 'Speed of the air the fans swallow', value: fr.Vin / fl.V0 * 100, unit: '% of flight speed', note: 'pushing on slower air needs less power for the same push', d: 0 });
      if (r.etaProp > 1) r.warnings.push({ level: 'info', text: 'Propulsive efficiency above 100 % is not a mistake: with boundary-layer ingestion the fans re-use energy the airframe already gave the air. It is the reason BLI is studied.' }); }
    r.T4 = T4; r.T3 = c1.out.Tt; r.OPR = p.OPR;
    return r;
  };

  /* 6. boundary-layer-ingesting aft fan on a conventional turbofan aircraft: compare clean vs ingesting */
  E.bli = function (p, f) {
    return turbofan({ Freq: p.Freq, BPR: p.BPR, FPR: p.FPR, LPC: 1.9, HPC: p.OPR / (p.FPR * 1.9), T4: p.T4, throttle: p.throttle,
      bli: p.on ? { frac: p.frac, deficit: p.deficit, distortion: p.distortion } : null }, f);
  };

  /* 7. hydrogen turbofan */
  E.hydrogen = function (p, f) {
    var base = { Freq: p.Freq, BPR: p.BPR, FPR: p.FPR, LPC: 2.0, HPC: p.OPR / (p.FPR * 2), T4: p.T4, throttle: p.throttle };
    var cfg = {}; for (var k in base) cfg[k] = base[k];
    cfg.fuel = p.fuel; cfg.h2cool = p.fuel === 'H2' ? p.precool : 0; cfg.h2coolT = p.precoolT;
    cfg.massFactor = p.fuel === 'H2' ? 1.0 : 1.0;
    var r = turbofan(cfg, f);
    var F = X.FUELS[p.fuel], hours = 1;
    var mF = r.Wf * 3600 * hours, vol = mF / F.rhoLiquid;
    var water = 0; // kg/s of water vapour made by combustion
    water = r.Wf * (F.dm.H2O);
    r.extras.unshift({ key: 'fuelMass', label: 'Fuel burned per hour', value: mF, unit: 'kg', d: 0 });
    r.extras.push({ key: 'vol', label: 'Tank volume for that hour', value: vol, unit: 'm³', note: p.fuel === 'H2' ? 'liquid H2 is light but bulky' : '', d: 2 });
    r.extras.push({ key: 'water', label: 'Water vapour out of the exhaust', value: water * 3600, unit: 'kg/h', d: 0 });
    r.extras.push({ key: 'co2', label: 'CO₂ out of the exhaust', value: r.Wf * F.dm.CO2 * 3600, unit: 'kg/h', d: 0 });
    if (p.fuel === 'H2' && p.precool > 0) r.extras.push({ key: 'qh2', label: 'Heat soaked up by the cold fuel', value: r.powers.Qh2 / 1e6, unit: 'MW', d: 2 });
    r.fuelVolPerH = vol;
    return r;
  };

  /* 8. intercooled + recuperated turbofan */
  E.icr = function (p, f) {
    var r = turbofan({ Freq: p.Freq, BPR: p.BPR, FPR: p.FPR, LPC: p.LPC, HPC: p.OPR / (p.FPR * p.LPC), T4: p.T4, throttle: p.throttle,
      ic: p.ic ? { eff: p.icEff, dp: 0.03 } : null, rec: p.rec ? { eff: p.recEff, dp: 0.04 } : null, massFactor: 1 + (p.ic ? 0.06 : 0) + (p.rec ? 0.12 : 0) }, f);
    if (p.ic) r.extras.push({ key: 'qic', label: 'Heat dumped by the intercooler', value: r.powers.Qic / 1e6, unit: 'MW', d: 2 });
    if (p.rec) r.extras.push({ key: 'qrec', label: 'Exhaust heat recycled by the recuperator', value: r.powers.Qrec / 1e6, unit: 'MW', d: 2 });
    r.extras.unshift({ key: 'T3', label: 'Compressor exit temperature', value: r.T3, unit: 'K', d: 0 });
    return r;
  };

  /* 9. pressure-gain (detonation) core */
  E.detonation = function (p, f) {
    var r = turbofan({ Freq: p.Freq, BPR: p.BPR, FPR: p.FPR, LPC: 1.9, HPC: p.OPR / (p.FPR * 1.9), T4: p.T4, throttle: p.throttle,
      pgc: p.on ? { on: true, ratio: p.ratio } : null }, f);
    if (r.pgc) {
      r.extras.unshift({ key: 'pgc', label: 'Combustor total-pressure ratio', value: r.pgc.ratio, unit: '', d: 3 });
      r.extras.push({ key: 'ideal', label: 'Ideal (constant-volume) limit at this T3, T4', value: r.pgc.ideal, unit: '', d: 2 });
    } else r.extras.unshift({ key: 'pgc', label: 'Combustor total-pressure ratio', value: 0.96, unit: '', note: 'ordinary burner: a 4 % loss', d: 3 });
    r.geo.mode = p.mode;
    return r;
  };

  /* 10. ramjet */
  E.ramjet = function (p, f) {
    var fl = flight(f), a = fl.amb, L = new Ledger(fl), W = 10, fuel = p.fuel || 'jetA';
    var s0 = X.airState(W, fl.Tt, fl.Pt); L.S('0', 'Free stream', s0); L.Wair = W; L.ram = W * fl.V0;
    var rec = X.inletRecovery(fl.M, p.inletQ);
    var s2 = X.duct(s0, 1 - rec); L.S('2', 'After the shocks (diffuser exit)', s2, { note: 'recovery ' + rec.toFixed(2) });
    if (fl.M < 0.5) { var r0 = L.finish(1); r0.ok = false; r0.warnings.push({ level: 'danger', text: 'A ramjet needs speed to squeeze its air. Standing still it makes no thrust at all.' }); r0.geo = {}; return r0; }
    var thr = p.throttle == null ? 1 : p.throttle;
    var Wf = thr * p.phi * X.FUELS[fuel].FARst * W;
    var b = X.burn(s2, { Wf: Wf, fuel: fuel, dPqP: 0.05, eta: 0.97 });
    if (b.out.Tt > 2200) { // crude dissociation allowance: hot products hold back part of the heat
      var etaD = 0.97 * (1 - 0.18 * Math.pow((b.out.Tt - 2200) / 1000, 1.2)); b = X.burn(s2, { Wf: Wf, fuel: fuel, dPqP: 0.05, eta: Math.max(0.6, etaD) });
      L.W('info', 'Above about 2200 K the hot gas dissociates (molecules split) and holds back some heat. We allow for it roughly, so treat numbers here as approximate.');
    }
    L.burnt(b); L.S('4', 'Burner exit', b.out);
    var nz = X.nozzle(b.out, a.P, 'cd', 0.98); L.jet('Exhaust', b.out, nz); L.S('9', 'Nozzle exit', X.clone(b.out), { Ts: nz.Ts, M: nz.M });
    var r = L.finish(1);
    var Ac = W / (a.rho * fl.V0); r.geo = { capture: Ac, T4: b.out.Tt, M: fl.M };
    r.extras.unshift({ key: 'Isp', label: 'Specific impulse', value: r.Isp, unit: 's', note: 'seconds of 1 kg-weight of thrust per kg of fuel', d: 0 });
    r.extras.push({ key: 'rec', label: 'Inlet pressure recovery', value: rec, unit: '', d: 3 });
    r.extras.push({ key: 'T4', label: 'Burner exit temperature', value: b.out.Tt, unit: 'K', d: 0 });
    r.extras.push({ key: 'T2', label: 'Air temperature after the inlet', value: s2.Tt, unit: 'K', note: fl.M > 5 ? 'so hot that adding heat barely helps: time for supersonic combustion' : '', d: 0 });
    r.T4 = b.out.Tt; r.T3 = s2.Tt;
    if (fl.M > 5.5) r.warnings.push({ level: 'warn', text: 'Above about Mach 5.5, slowing the air to subsonic heats it so much that the burner can add little more: the scramjet takes over.' });
    return r;
  };

  /* 11. scramjet (supersonic combustion), after Heiser & Pratt's closed-cycle method, variable cp */
  E.scramjet = function (p, f) {
    var fl = flight(f), a = fl.amb, L = new Ledger(fl), W = 10, fuel = p.fuel || 'H2';
    var V0 = fl.V0, T0 = a.T, Y = X.AIR_Y; L.Wair = W; L.ram = W * V0;
    var s0 = X.airState(W, fl.Tt, fl.Pt); L.S('0', 'Free stream', s0, { Ts: T0, M: fl.M });
    if (fl.M < 3.5) { var rr = L.finish(1); rr.ok = false; rr.geo = {}; rr.warnings.push({ level: 'danger', text: 'Below about Mach 4 the inlet cannot compress the air enough for supersonic combustion. Scramjets need a booster (a rocket, or a turbojet and ramjet) to get going.' }); return rr; }
    // inlet: static temperature ratio psi with compression efficiency eta_c (kinetic-energy based)
    var psi = p.psi, T3 = T0 * psi;
    var V3 = Math.sqrt(Math.max(1, V0 * V0 - 2 * (X.h(T3) - X.h(T0))));
    var T3s = X.TofH(X.h(T0) + p.etaC * (X.h(T3) - X.h(T0)), Y, T3); // reversible temp reached with same pressure rise
    var p3 = a.P * Math.exp((X.phi(T3s) - X.phi(T0)) / X.Rmix(Y));
    var M3 = V3 / Math.sqrt(X.gamma(T3) * X.Rmix(Y) * T3);
    L.S('3', 'Combustor entry (still supersonic)', X.airState(W, T3 + V3 * V3 / 2 / X.cp(T3), p3), { Ts: T3, ps: p3, M: M3 });
    // combustor at constant pressure: momentum (1+f)V4 = V3*(1 - friction) + f*Vfx; energy balance with fuel
    var Wf = p.phi * X.FUELS[fuel].FARst * W, fr = 1 + Wf / W;
    var b = X.burntY(X.airState(W, T3, p3), Wf, fuel), Y4 = b.Y;
    var Vfx = 0.5 * V3; // fuel injected with an axial velocity about half the air's
    var V4 = (V3 * (1 - p.friction) + (Wf / W) * Vfx) / fr;
    var hf = X.fuelSensible(fuel, fuel === 'H2' ? 300 : 300);
    var ht4 = (X.h(T3, Y) + 0.5 * V3 * V3 + (Wf / W) * (p.etaB * X.FUELS[fuel].LHV * b.burntFrac + hf + 0.5 * Vfx * Vfx)) / fr;
    var T4 = X.TofH(ht4 - 0.5 * V4 * V4, Y4, 2000);
    var M4 = V4 / Math.sqrt(X.gamma(T4, Y4) * X.Rmix(Y4) * T4);
    var Wf_ = Wf; L.fuelW = Wf_; L.fuelP = Wf_ * X.FUELS[fuel].LHV; L.fuel = fuel;
    var s4 = { W: W + Wf, Tt: X.TofH(ht4, Y4, T4), Pt: p3 * Math.exp((X.phi(X.TofH(ht4, Y4, T4), Y4) - X.phi(T4, Y4)) / X.Rmix(Y4)), Y: Y4, FAR: Wf / W, fuel: fuel };
    L.S('4', 'Combustor exit', s4, { Ts: T4, ps: p3, M: M4 });
    if (M4 < 1) L.W('danger', 'So much heat was added that the flow choked down to subsonic in the combustor ("thermal choking"): a real engine would unstart. Lean out the fuel or compress less.');
    // expansion to ambient (or to p10/p0 ratio), efficiency eta_e
    var p10 = a.P * p.pExit, T10s = X.TsAtP(T4, Y4, p10, p3);
    var dh = p.etaE * (X.h(T4, Y4) - X.h(T10s, Y4)), T10 = X.TofH(X.h(T4, Y4) - dh, Y4, T10s);
    var V10 = Math.sqrt(V4 * V4 + 2 * dh), R10 = X.Rmix(Y4), A10 = (W + Wf) * R10 * T10 / (p10 * V10);
    var Fg = (W + Wf) * V10 + (p10 - a.P) * A10, A0 = W * X.Rmix(Y) * T0 / (a.P * V0);
    // the inlet starts at the capture area A0 and the exit is A10; pressure on the external nozzle surface counted in (p10-p0)A10 only
    L.jets.push({ name: 'Exhaust', W: W + Wf, Fg: Fg, Veff: Fg / (W + Wf), V: V10, choked: false, A: A10 });
    L.S('10', 'Nozzle exit', s4, { Ts: T10, ps: p10, M: V10 / Math.sqrt(X.gamma(T10, Y4) * R10 * T10) });
    var r = L.finish(1);
    r.geo = { M: fl.M, psi: psi, A10A0: A10 / A0, T3: T3, T4: T4 };
    r.extras.unshift({ key: 'Isp', label: 'Specific impulse', value: r.Isp, unit: 's', d: 0 });
    r.extras.push({ key: 'T3', label: 'Air temperature entering the combustor', value: T3, unit: 'K', d: 0 });
    r.extras.push({ key: 'M3', label: 'Mach number in the combustor', value: M3, unit: '', note: 'supersonic all the way through', d: 2 });
    r.extras.push({ key: 'T4', label: 'Burnt-gas temperature', value: T4, unit: 'K', d: 0 });
    r.extras.push({ key: 'transit', label: 'Time the air spends in a 1 m combustor', value: 1 / V3 * 1000, unit: 'ms', note: 'fuel must mix and burn in about a millisecond', d: 2 });
    r.T3 = T3; r.T4 = T4;
    if (T3 > 1600) r.warnings.push({ level: 'warn', text: 'Combustor entry above about 1600 K: the burnt gas dissociates and much of the heat never turns into thrust. Real scramjets compress less at high Mach.' });
    if (T3 < 900 && fuel === 'H2') r.warnings.push({ level: 'warn', text: 'Below about 900 K hydrogen may not self-ignite in the millisecond it has: you would need pilots or plasma igniters.' });
    if (T3 < 1100 && fuel === 'jetA') r.warnings.push({ level: 'warn', text: 'Hydrocarbon fuel ignites slowly: below about 1100 K combustor entry it will not burn in time.' });
    return r;
  };

  /* 12. turbine-based combined cycle: afterburning turbojet that hands over to a ramjet */
  E.tbcc = function (p, f) {
    var tj = tbccTurbojet(p, f), rj = E.ramjet({ phi: p.phiRam, inletQ: 0.97, fuel: p.fuel, throttle: p.throttle }, f);
    var mode = p.forceMode || (tj.ok && (!rj.ok || (tj.specThrust > rj.specThrust * 0.98 && f.M < p.handover)) ? 'turbo' : 'ram');
    if (p.forceMode == null) mode = f.M < p.handover ? 'turbo' : 'ram';
    var r = mode === 'turbo' ? tj : rj;
    if (!r.ok && mode === 'turbo' && rj.ok) { r = rj; mode = 'ram'; }
    r.mode = mode; r.other = { turbo: tj.ok ? { Isp: tj.Isp, sp: tj.specThrust } : null, ram: rj.ok ? { Isp: rj.Isp, sp: rj.specThrust } : null };
    r.extras = r.extras.filter(function (e) { return e.key !== 'mode'; });
    r.extras.unshift({ key: 'mode', label: 'Running on', value: mode === 'turbo' ? 'Turbojet + afterburner' : 'Ramjet', unit: '' });
    r.geo = r.geo || {}; r.geo.mode = mode; r.geo.M = f.M;
    return r;
  };
  function tbccTurbojet(p, f) {
    var fl = flight(f), a = fl.amb, L = new Ledger(fl), W = 10, fuel = p.fuel || 'jetA';
    var s0 = X.airState(W, fl.Tt, fl.Pt); L.S('0', 'Free stream', s0); L.Wair = W; L.ram = W * fl.V0;
    var s2 = X.duct(s0, 1 - X.inletRecovery(fl.M, 0.97)); L.S('2', 'Compressor face', s2);
    // compressor pressure ratio is cut back so its exit stays below the material limit
    var PR = p.PR, T3max = p.T3max, c = X.compress(s2, PR, 0.88);
    if (c.out.Tt > T3max) { var lo = 1.0, hi = PR; for (var k = 0; k < 40; k++) { var mid = 0.5 * (lo + hi); if (X.compress(s2, mid, 0.88).out.Tt > T3max) hi = mid; else lo = mid; } PR = lo; c = X.compress(s2, PR, 0.88); }
    if (PR < 1.3) { var rf = L.finish(1); rf.ok = false; rf.geo = {}; rf.warnings.push({ level: 'danger', text: 'The air arriving at the compressor is already so hot that it cannot squeeze it any more without melting: the turbojet has run out of room.' }); return rf; }
    L.S('3', 'Compressor exit', c.out, { note: 'PR ' + PR.toFixed(2) });
    var b = X.burn(c.out, { T4: Math.max(c.out.Tt + 50, p.T4 * (0.7 + 0.3 * (p.throttle == null ? 1 : p.throttle))), fuel: fuel, dPqP: 0.05 }); L.burnt(b); L.S('4', 'Combustor exit', b.out);
    var e = X.expandWork(b.out, c.power / 0.99 / b.out.W, 0.88); L.S('5', 'Turbine exit', e.out);
    var s6 = e.out;
    if (p.ab) { var ab = X.burn(e.out, { T4: p.T7, fuel: fuel, dPqP: 0.06, eta: 0.92 }); L.burnt(ab); s6 = ab.out; L.S('7', 'Afterburner exit', s6); }
    var nz = X.nozzle(s6, a.P, 'cd', 0.98); L.jet('Exhaust', s6, nz);
    var r = L.finish(1); r.geo = { PR: PR }; r.T3 = c.out.Tt; r.T4 = b.out.Tt;
    r.extras.unshift({ key: 'Isp', label: 'Specific impulse', value: r.Isp, unit: 's', d: 0 });
    r.extras.push({ key: 'PR', label: 'Compressor pressure ratio it can still use', value: PR, unit: '', d: 2 });
    return r;
  }

  /* 13. precooled hydrogen air-breather (SABRE-type concept, heavily simplified) */
  E.precooled = function (p, f) {
    var fl = flight(f), a = fl.amb, L = new Ledger(fl), W = 10;
    var s0 = X.airState(W, fl.Tt, fl.Pt); L.S('0', 'Free stream', s0); L.Wair = W; L.ram = W * fl.V0;
    var s1 = X.duct(s0, 1 - X.inletRecovery(fl.M, 0.98)); L.S('1', 'Intake exit (hot)', s1);
    // precooler: cool the air to Tc using H2 heat sink, approach 30 K above H2 inlet for effectiveness 1
    var Tc = Math.max(p.Tcool, 90), Qair = W * (X.h(s1.Tt) - X.h(Tc));
    if (Qair < 0) { Qair = 0; Tc = s1.Tt; }
    var s2 = X.heat(s1, -Qair, 0.05); L.S('2', 'After the precooler', s2);
    // compressor
    var c = X.compress(s2, p.PR, 0.87); L.S('3', 'Compressor exit', c.out);
    // H2 needed: (a) to absorb Qair (heated to about 0.85*Tt1), (b) to drive the compressor turbine as an expander, (c) stoichiometric for burning
    var TH2 = Math.min(0.85 * s1.Tt, 1100), sink = X.h2HeatSink(TH2);
    var WfCool = Qair / sink;
    // hydrogen expander turbine: expand H2 from TH2, pressure ratio 12, eff 0.85, cp about 14.8 kJ/kg/K, gamma 1.40
    var dhH2 = 0.85 * 14800 * TH2 * (1 - Math.pow(1 / 12, 0.4 / 1.4));
    var WfTurb = c.power / dhH2;
    var Wst = X.FUELS.H2.FARst * W;
    var Wf = Math.max(WfCool, WfTurb, Wst * p.phiMin);
    var Wcore = Math.min(Wf, Wst * Math.max(1, p.phiMin)), Wex = Wf - Wcore;
    var b = X.burn(c.out, { Wf: Wcore, fuel: 'H2', dPqP: 0.05, eta: 0.98, Tfuel: 250, hfExtra: Wcore > 0 ? Qair * Wcore / Wf / Wcore : 0 }); L.burnt(b); L.S('4', 'Combustion chamber', b.out);
    var nz = X.nozzle(b.out, a.P, 'cd', 0.98); L.jet('Main nozzle', b.out, nz);
    var spill = null;
    if (Wex > 0 && p.spill !== false) {   // left-over hydrogen burnt with spilled intake air in bypass ("spill") ramjets
      var ram = E.ramjet({ phi: 1, inletQ: 0.9, fuel: 'H2' }, f);
      if (ram.ok && ram.Isp > 0) { var Fsp = ram.Isp * G0 * Wex * 0.8; L.props.push({ name: 'Spill ramjets', T: Fsp, eta: 0, Vjet: 0, dKE: Fsp * fl.V0 / Math.max(0.05, ram.etaProp || 0.5) }); L.fuelW += Wex; L.fuelP += Wex * X.FUELS.H2.LHV; spill = Fsp; }
      else { L.fuelW += Wex; L.fuelP += Wex * X.FUELS.H2.LHV; L.W('info', 'Too slow for the spill ramjets to help: the extra hydrogen is simply dumped overboard.'); }
    } else if (Wex > 0) { L.fuelW += Wex; L.fuelP += Wex * X.FUELS.H2.LHV; L.W('info', 'The spare hydrogen is dumped overboard unburnt: it cooled the air, but gives no thrust.'); }
    var r = L.finish(1);
    r.geo = { M: fl.M, Tc: Tc };
    r.extras.unshift({ key: 'Isp', label: 'Specific impulse', value: r.Isp, unit: 's', d: 0 });
    r.extras.push({ key: 'T1', label: 'Air temperature before the precooler', value: s1.Tt, unit: 'K', d: 0 });
    r.extras.push({ key: 'Q', label: 'Heat pulled out of each kg/s of air', value: Qair / W / 1e3, unit: 'kW', d: 0 });
    r.extras.push({ key: 'phi', label: 'Hydrogen flow vs. what burning needs', value: Wf / Wst, unit: '×', note: Wf > Wst * 1.02 ? (WfCool >= WfTurb ? 'set by the precooler\'s appetite for cold' : 'set by the compressor\'s appetite for power') : 'set by combustion', d: 2 });
    if (spill) r.extras.push({ key: 'spill', label: 'Thrust from burning the spare hydrogen in spill ramjets', value: spill / r.F * 100, unit: '%', d: 0 });
    if (Tc < 250) r.warnings.push({ level: 'info', text: 'Cooling moist air below freezing grows frost on the precooler in seconds. The SABRE team developed a frost-control method; here we simply assume it works.' });
    r.T3 = c.out.Tt; r.T4 = b.out.Tt;
    return r;
  };

  /* ------------ envelope sweeps (Isp vs Mach etc.) ------------ */
  function sweep(id, p, base, key, values) {
    return values.map(function (v) {
      var fl = {}; for (var k in base) fl[k] = base[k]; var pp = {}; for (var q in p) pp[q] = p[q];
      if (key in fl || key === 'M' || key === 'alt') fl[key] = v; else pp[key] = v;
      var r; try { r = E[id](pp, fl); } catch (e) { r = { ok: false, error: String(e) }; }
      return { x: v, r: r };
    });
  }
  // altitude that keeps dynamic pressure q constant for a given Mach (the usual high-speed flight corridor)
  function altForQ(M, q) {
    var lo = 0, hi = 60000;
    for (var k = 0; k < 50; k++) { var mid = (lo + hi) / 2, a = X.atmosphere(mid), qq = 0.5 * a.rho * Math.pow(M * a.a, 2); if (qq > q) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  }

  return { version: '1.0.0', engines: E, turbofan: turbofan, flight: flight, sweep: sweep, altForQ: altForQ, humphreyGain: humphreyGain,
    coolingFrac: coolingFrac, fanDiameter: fanDiameter, autoFPR: autoFPR, Ledger: Ledger };
});
