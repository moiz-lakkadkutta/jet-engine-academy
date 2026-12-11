/* Experimental engines lab: self-tests shared by Node (test/run.js) and the page (__xlab.selfTest()). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./xthermo.js'), require('./models.js'), require('./catalog.js'), require('../../../kit/physics/gas.js'));
  else root.XSelfTest = factory(root.XThermo, root.XModels, root.XCatalog, root.JetGas);
})(typeof self !== 'undefined' ? self : this, function (X, M, C, J) {
  'use strict';
  function near(a, b, tol) { return Math.abs(a - b) <= tol * Math.abs(b); }
  function run(opts) {
    opts = opts || {}; var out = [], E = M.engines;
    function t(name, fn) {
      try { var r = fn(); if (r === 'skip') out.push({ name: name, skip: true }); else out.push({ name: name, pass: r === true || (r && r.pass), detail: r && r.detail }); }
      catch (e) { out.push({ name: name, pass: false, detail: 'threw ' + e.message }); }
    }
    function eng(id, over, fl) { var p = C.defaults(id); for (var k in over || {}) p[k] = over[k]; var f = {}, d = C.byId[id].flight; for (var q in d) f[q] = d[q]; for (var z in fl || {}) f[z] = fl[z]; return E[id](p, f); }
    var CR = { alt: 10668, M: 0.78 };

    /* ---------- gas properties ---------- */
    t('Air cp at 300 K is 1005 J/kg/K (0.5 %)', function () { var c = X.cp(300); return { pass: near(c, 1005, 0.005), detail: c.toFixed(1) }; });
    t('Air cp at 1000 K is 1141 J/kg/K (1 %)', function () { var c = X.cp(1000); return { pass: near(c, 1141, 0.01), detail: c.toFixed(1) }; });
    t('Air gamma 1.400 and R 287.05', function () { return near(X.gamma(300), 1.4, 0.002) && near(X.Rmix(X.AIR_Y), 287.05, 0.001); });
    t('Enthalpy and entropy-function inverses round-trip', function () { var ok = true; [250, 700, 1500, 2800].forEach(function (T) { ok = ok && Math.abs(X.TofH(X.h(T)) - T) < 1e-3 && Math.abs(X.TofPhi(X.phi(T)) - T) < 1e-3; }); return ok; });
    t('ISA: 11 km is 216.65 K and 22 632 Pa; 20 km is 5 475 Pa', function () { var a = X.atmosphere(11000), b = X.atmosphere(20000); return near(a.T, 216.65, 1e-4) && near(a.P, 22632, 1e-3) && near(b.P, 5474.9, 1e-3); });
    t('Stoichiometric fuel/air: kerosene 0.068, hydrogen 0.0292', function () { return { pass: near(X.FUELS.jetA.FARst, 0.068, 0.03) && near(X.FUELS.H2.FARst, 0.0292, 0.02), detail: X.FUELS.jetA.FARst.toFixed(4) + ', ' + X.FUELS.H2.FARst.toFixed(4) }; });
    t('Burner conserves energy (kerosene and hydrogen)', function () {
      var ok = true, d = [];
      ['jetA', 'H2'].forEach(function (f) { var s = X.airState(10, 800, 3e6), b = X.burn(s, { T4: 1700, fuel: f, eta: 1, Tfuel: 298.15 });
        var Ein = s.W * X.h(800) + b.Wf * X.FUELS[f].LHV, Eout = b.out.W * X.h(1700, b.out.Y); d.push(((Eout - Ein) / Ein * 100).toFixed(3) + '%'); ok = ok && Math.abs(Eout - Ein) / Ein < 1e-4; });
      return { pass: ok, detail: d.join(', ') };
    });
    t('Ideal compressor then ideal turbine returns to the start', function () { var s = X.airState(1, 288.15, 101325), c = X.compress(s, 30, 1), e = X.expandPR(c.out, 30, 1); return Math.abs(e.out.Tt - 288.15) < 0.01 && near(e.dh, c.dh, 1e-6); });
    t('Convergent nozzle chokes at Mach 1 above the critical pressure ratio', function () { var n = X.nozzle(X.airState(10, 800, 4e5), 101325, 'conv', 1); return n.choked && Math.abs(n.M - 1) < 1e-3; });
    t('Actuator disk matches momentum theory', function () { var ad = X.actuatorDisk(5e6, 200, 0.4, 4, { hub: 0, etaProfile: 1, swirlLoss: 0 });
      var A = Math.PI * 4, ideal = 2 / (1 + Math.sqrt(1 + ad.T / (0.5 * 0.4 * 200 * 200 * A))); return { pass: near(ad.eta, ideal, 1e-6), detail: (ad.eta * 100).toFixed(2) + ' % vs ' + (ideal * 100).toFixed(2) + ' %' }; });
    t('Humphrey (constant-volume) ideal gives a pressure gain', function () { var g = M.humphreyGain(850, 1650, 1.33); return { pass: g > 1.15 && g < 1.6, detail: g.toFixed(3) }; });

    /* ---------- the reference engine against published figures ---------- */
    var base = eng('baseline', {}, CR);
    t('Reference turbofan cruise TSFC about 14 to 16.5 g/kN/s', function () { return { pass: base.TSFC > 14 && base.TSFC < 16.5, detail: base.TSFC.toFixed(2) }; });
    t('Reference turbofan thermal efficiency about 45 to 56 %', function () { return { pass: base.etaTh > 0.45 && base.etaTh < 0.56, detail: (base.etaTh * 100).toFixed(1) }; });
    t('Reference turbofan sea-level static TSFC about 6.5 to 9 g/kN/s', function () { var r = eng('baseline', { Freq: 120000, T4: 1800 }, { alt: 0, M: 0 }); return { pass: r.TSFC > 6.5 && r.TSFC < 9, detail: r.TSFC.toFixed(2) }; });
    t('Thrust lands on the target', function () { return near(base.Finst, 25000, 0.005); });
    t('Energy shares add up to 100 %', function () { var e = base.energy, s = e.useful + e.install + e.wake + e.heat; for (var k in e.losses) s += e.losses[k]; return { pass: Math.abs(s - 1) < 0.02, detail: (s * 100).toFixed(1) + ' %' }; });

    /* ---------- each experiment behaves the way the literature says ---------- */
    t('Every engine runs at its default settings with finite numbers', function () {
      var bad = []; C.engines.forEach(function (e) { var r = eng(e.id); if (!r.ok || !isFinite(r.F) || !(r.F > 0) || !isFinite(r.Wf)) bad.push(e.id); });
      return { pass: bad.length === 0, detail: bad.join(', ') || 'all ' + C.engines.length };
    });
    t('Geared fan: uninstalled TSFC keeps falling with bypass ratio', function () { var a = eng('gtf', { BPR: 8, install: false }, CR), b = eng('gtf', { BPR: 22, install: false }, CR); return a.TSFC > b.TSFC; });
    t('Geared fan: installed fuel use has a best bypass ratio inside 12 to 26', function () {
      var best = 0, bv = 1e9; for (var B = 6; B <= 28; B += 1) { var r = eng('gtf', { BPR: B }, CR); if (r.TSFCinst < bv) { bv = r.TSFCinst; best = B; } }
      return { pass: best >= 12 && best <= 26, detail: 'best BPR ' + best };
    });
    t('Power lever: a sized engine at full lever gives its design thrust', function () { var d = eng('baseline', {}, CR), r = eng('baseline', {}, { alt: CR.alt, M: CR.M, part: { W: d.geo.Wtot, D: d.geo.fanD, thr: 1 } }); return Math.abs(r.Finst / d.Finst - 1) < 0.01; });
    t('Power lever: less lever gives less thrust and higher fuel per kN (every turbofan)', function () {
      return ['baseline', 'gtf', 'hybrid', 'bli', 'hydrogen', 'icr', 'detonation'].every(function (id) { var d = eng(id, {}, CR), prevF = Infinity, prevT = 0; return [1, 0.7, 0.4, 0.1].every(function (th) { var r = eng(id, {}, { alt: CR.alt, M: CR.M, part: { W: d.geo.Wtot, D: d.geo.fanD, thr: th } }); var ok = r.ok && r.Finst < prevF + 1 && r.TSFCinst >= prevT - 0.01; prevF = r.Finst; prevT = r.TSFCinst; return ok; }); });
    });
    t('Fixed engine at take-off gives 3.5 to 5.5 times its cruise thrust (corrected flow)', function () { var d = eng('baseline', {}, CR), g = d.geo, r = eng('baseline', {}, { alt: 0, M: 0.2, part: { W: g.Wtot, D: g.fanD, Pt: g.Pt0, Tt: g.Tt0, thr: 1 } }), q = r.Finst / d.Finst; return q > 3.5 && q < 5.5; });
    t('Geared fan beats the same fan without a gearbox', function () { return eng('gtf', { BPR: 16, geared: true }, CR).TSFCinst < eng('gtf', { BPR: 16, geared: false }, CR).TSFCinst; });
    t('Open rotor saves 15 to 30 % fuel against the reference at Mach 0.75', function () { var b = eng('baseline', {}, { alt: 10668, M: 0.75 }), o = eng('openRotor', {}, { alt: 10668, M: 0.75 }), s = 1 - o.TSFC / b.TSFC; return { pass: s > 0.15 && s < 0.30, detail: (s * 100).toFixed(1) + ' %' }; });
    t('Open rotor loses efficiency faster than the turbofan as Mach rises', function () { var o1 = eng('openRotor', {}, { M: 0.7 }), o2 = eng('openRotor', {}, { M: 0.86 }), b1 = eng('baseline', {}, { alt: 10668, M: 0.7 }), b2 = eng('baseline', {}, { alt: 10668, M: 0.86 }); return o2.TSFC / o1.TSFC > b2.TSFC / b1.TSFC; });
    t('Single rotor (swirl lost) is worse than counter-rotating', function () { return eng('openRotor', { contra: false }).TSFC > eng('openRotor').TSFC; });
    t('Adaptive: thrust mode gives more thrust, efficiency mode less fuel in cruise', function () {
      var tm = eng('adaptive', { mode: 0 }), em = eng('adaptive', { mode: 1 }); return { pass: tm.Fmax > em.Fmax && em.TSFC < tm.TSFC, detail: 'max ' + (tm.Fmax / 1e3).toFixed(1) + ' vs ' + (em.Fmax / 1e3).toFixed(1) + ' kN; TSFC ' + tm.TSFC.toFixed(2) + ' vs ' + em.TSFC.toFixed(2) };
    });
    t('Hybrid: more electric share means less fuel flow', function () { return eng('hybrid', { H: 0.3 }).Wf < eng('hybrid', { H: 0 }).Wf; });
    t('Hybrid: counting battery energy, overall efficiency does not jump', function () { var a = eng('hybrid', { H: 0 }), b = eng('hybrid', { H: 0.3 }); return { pass: b.etaO < a.etaO * 1.02, detail: (a.etaO * 100).toFixed(1) + ' -> ' + (b.etaO * 100).toFixed(1) + ' %' }; });
    t('Battery mass falls as specific energy rises', function () { return eng('hybrid', { Wh: 250 }).battMass > eng('hybrid', { Wh: 800 }).battMass; });
    t('Turboelectric: BLI improves fuel use', function () { return eng('turboelectric', { bli: true }, CR).TSFC < eng('turboelectric', { bli: false }, CR).TSFC; });
    t('Turboelectric: worse electrical chain costs fuel', function () { return eng('turboelectric', { motorEta: 0.92, genEta: 0.92 }, CR).TSFC > eng('turboelectric', {}, CR).TSFC; });
    t('BLI saves about 3 to 12 % against the clean intake', function () { var a = eng('bli', { on: false }, CR), b = eng('bli', { on: true }, CR), s = 1 - b.TSFC / a.TSFC; return { pass: s > 0.03 && s < 0.12, detail: (s * 100).toFixed(1) + ' %' }; });
    t('Hydrogen: 2.5 to 3.0 times less fuel mass than kerosene', function () { var k = eng('hydrogen', { fuel: 'jetA' }, CR), h = eng('hydrogen', { fuel: 'H2' }, CR), q = k.Wf / h.Wf; return { pass: q > 2.5 && q < 3.0, detail: q.toFixed(2) }; });
    t('Hydrogen: energy efficiency within 3 % of kerosene', function () { var k = eng('hydrogen', { fuel: 'jetA' }, CR), h = eng('hydrogen', { fuel: 'H2' }, CR); return { pass: Math.abs(h.etaO / k.etaO - 1) < 0.03, detail: (k.etaO * 100).toFixed(2) + ' vs ' + (h.etaO * 100).toFixed(2) + ' %' }; });
    t('Hydrogen: precooling with the cold fuel lowers compressor exit temperature by 50 K or more', function () { var a = eng('hydrogen', { fuel: 'H2', precool: 1 }, CR), b = eng('hydrogen', { fuel: 'H2', precool: 0 }, CR); return { pass: a.T3 < b.T3 - 50, detail: b.T3.toFixed(0) + ' -> ' + a.T3.toFixed(0) + ' K' }; });
    t('Hydrogen: no CO2 in the exhaust, and more water', function () { var h = eng('hydrogen', { fuel: 'H2' }, CR), k = eng('hydrogen', { fuel: 'jetA' }, CR), g = function (r, key) { return r.extras.filter(function (e) { return e.key === key; })[0].value; }; return g(h, 'co2') === 0 && g(h, 'water') > g(k, 'water'); });
    t('Recuperator helps at a low pressure ratio (25)', function () { return eng('icr', { ic: false, rec: true, OPR: 25 }, CR).TSFC < eng('icr', { ic: false, rec: false, OPR: 25 }, CR).TSFC; });
    t('Recuperator helps less (or hurts) at a high pressure ratio (60)', function () { var lo = eng('icr', { ic: false, rec: false, OPR: 25 }, CR).TSFC / eng('icr', { ic: false, rec: true, OPR: 25 }, CR).TSFC, hi = eng('icr', { ic: false, rec: false, OPR: 60 }, CR).TSFC / eng('icr', { ic: false, rec: true, OPR: 60 }, CR).TSFC; return { pass: hi < lo, detail: 'gain ' + ((lo - 1) * 100).toFixed(1) + ' % at 25, ' + ((hi - 1) * 100).toFixed(1) + ' % at 60' }; });
    t('Intercooler lowers compressor exit temperature', function () { return eng('icr', { ic: true, rec: false, OPR: 60 }, CR).T3 < eng('icr', { ic: false, rec: false, OPR: 60 }, CR).T3 - 40; });
    t('Detonation: a pressure gain saves fuel; a loss costs fuel', function () { var g = eng('detonation', { ratio: 1.15 }, CR), l = eng('detonation', { ratio: 0.9 }, CR); return g.TSFC < base.TSFC && l.TSFC > base.TSFC; });
    t('Ramjet makes no thrust standing still', function () { return !eng('ramjet', {}, { alt: 0, M: 0 }).ok; });
    t('Kerosene ramjet Isp peaks between Mach 2.5 and 4.5, about 1100 to 1900 s', function () {
      var best = 0, bm = 0; for (var m = 1.5; m <= 6; m += 0.25) { var r = eng('ramjet', {}, { M: m, alt: M.altForQ(m, 50000) }); if (r.ok && r.Isp > best) { best = r.Isp; bm = m; } }
      return { pass: bm >= 2.5 && bm <= 4.5 && best > 1100 && best < 1900, detail: best.toFixed(0) + ' s at Mach ' + bm };
    });
    t('Hydrogen scramjet Isp falls with Mach (6 -> 14), 2000 to 3600 s at Mach 8', function () { var a = eng('scramjet', {}, { M: 6, alt: M.altForQ(6, 50000) }), b = eng('scramjet', {}, { M: 8, alt: M.altForQ(8, 50000) }), c = eng('scramjet', {}, { M: 14, alt: M.altForQ(14, 50000) }); return { pass: a.Isp > b.Isp && b.Isp > c.Isp && b.Isp > 2000 && b.Isp < 3600, detail: [a.Isp, b.Isp, c.Isp].map(function (v) { return v.toFixed(0); }).join(' > ') }; });
    t('Scramjet warns of thermal choking with too much fuel and compression at Mach 5', function () { return eng('scramjet', { psi: 9, phi: 1.2 }, { M: 5, alt: M.altForQ(5, 50000) }).warnings.some(function (w) { return w.level === 'danger'; }); });
    t('Hydrogen beats hydrocarbon in the scramjet', function () { return eng('scramjet', { fuel: 'H2' }).Isp > eng('scramjet', { fuel: 'jetA' }).Isp; });
    t('TBCC hands over from turbojet to ramjet', function () { return eng('tbcc', {}, { M: 1.5, alt: 12000 }).mode === 'turbo' && eng('tbcc', {}, { M: 3.5, alt: 22000 }).mode === 'ram'; });
    t('Turbojet compressor is cut back as flight Mach rises', function () { var a = eng('tbcc', { handover: 4 }, { M: 0.5, alt: 5000 }), b = eng('tbcc', { handover: 4 }, { M: 2.5, alt: 18000 }); return a.geo.PR > b.geo.PR; });
    t('Precooled engine needs more hydrogen than it can burn at Mach 4.5', function () { var r = eng('precooled'), e = r.extras.filter(function (x) { return x.key === 'phi'; })[0]; return { pass: e.value > 1.3, detail: e.value.toFixed(2) + ' x stoichiometric' }; });
    t('Precooled engine: spill ramjets raise specific impulse', function () { return eng('precooled', { spill: true }).Isp > eng('precooled', { spill: false }).Isp; });

    /* ---------- cross-check against the core simulator, when it is loaded ---------- */
    var core = opts.core;
    t('Air matches the shared kit (JetGas) within 0.2 % in cp, 220 to 2000 K', function () {
      var w = 0; for (var T = 220; T <= 2000; T += 20) w = Math.max(w, Math.abs(X.cp(T) / J.cp(T, 0) - 1));
      return { pass: w < 0.002, detail: 'worst ' + (w * 100).toFixed(2) + ' %' };
    });
    t('Kerosene products match the shared kit within 0.5 % in cp, 400 to 2000 K', function () {
      var w = 0; [0.01, 0.02, 0.03].forEach(function (f) { var Y = X.burntY(X.airState(1, 300, 1e5), f, 'jetA').Y; for (var T = 400; T <= 2000; T += 100) w = Math.max(w, Math.abs(X.cp(T, Y) / J.cp(T, f) - 1)); });
      return { pass: w < 0.005, detail: 'worst ' + (w * 100).toFixed(2) + ' %' };
    });
    t('Atmosphere is the shared kit ISA, including above 32 km', function () { return [0, 11000, 40000, 60000].every(function (z) { var a = X.atmosphere(z), b = J.atmosphere(z); return near(a.T, b.T, 1e-9) && near(a.P, b.P, 1e-9); }); });
    t('Matches core simulator gas properties (cp within 0.5 %)', function () {
      if (!core || !core.thermo) return 'skip';
      var worst = 0; [300, 600, 1000, 1400, 1800].forEach(function (T) { worst = Math.max(worst, Math.abs(X.cp(T) / core.thermo.cp(T, 0) - 1)); });
      var Y = X.burn(X.airState(1, 800, 1e6), { Wf: 0.025, Tfuel: 298.15 }).out.Y;
      [1000, 1600, 2000].forEach(function (T) { worst = Math.max(worst, Math.abs(X.cp(T, Y) / core.thermo.cp(T, 0.025) - 1)); });
      return { pass: worst < 0.005, detail: 'worst ' + (worst * 100).toFixed(2) + ' %' };
    });
    t('Matches core simulator atmosphere', function () { if (!core || !core.atmosphere) return 'skip'; var a = core.atmosphere(9000, 0), b = X.atmosphere(9000); return near(a.T, b.T, 1e-4) && near(a.P, b.P, 1e-3); });

    var passed = out.filter(function (r) { return r.pass; }).length, skipped = out.filter(function (r) { return r.skip; }).length;
    return { results: out, passed: passed, skipped: skipped, failed: out.length - passed - skipped };
  }
  return { run: run };
});
