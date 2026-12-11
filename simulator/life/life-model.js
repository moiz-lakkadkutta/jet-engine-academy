/*
 * Jet Engine Academy: Life & Thermal Lab, physics model
 * ------------------------------------------------------
 * One dependency-free UMD file. Browser: window.LifeModel. Node: require('./life-model.js').
 * Nothing here touches the DOM. Every function is pure except runLife's optional callbacks.
 *
 * What it does: given an HPT stage design (blade material, coating, thermal barrier coat,
 * cooling scheme, blade and disc shape, rotor supports) and a way of flying (mission, outside
 * air temperature, take-off derate, region, maintenance policy) it computes, flight by flight:
 *   - the engine operating point in every flight phase (built-in stand-in cycle, or the
 *     simulator core EngineSim when it is loaded),
 *   - blade metal temperatures through a 1D gas / TBC / bond coat / metal / coolant network,
 *   - centrifugal, gas-bending and thermal stresses in the blade and the disc,
 *   - creep (Larson-Miller + Robinson's rule), coating oxidation (Arrhenius), TBC spallation
 *     (thermally grown oxide + thermal cycles), LCF (Coffin-Manson-Basquin with Morrow mean
 *     stress + Miner's rule), HCF (Campbell crossings, forced response, Goodman), disc burst
 *     margin, rotor critical speed and unbalance response (Jeffcott rotor),
 *   - EGT margin deterioration, shop visits, cost per flight hour.
 *
 * EVERY number is a teaching approximation: realistic in size ("about"), calibrated to open
 * literature for a narrowbody-class turbofan, never a specific manufacturer's data.
 * The list of approximations is in LifeModel.ACCURACY.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.LifeModel = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var VERSION = '1.0.0';
  var R_GAS = 8.314;          // J/mol/K
  var LMP_C = 20;             // Larson-Miller constant
  var CP_AIR = 1150;          // J/kg/K, hot compressed air
  var NU = 0.3;               // Poisson's ratio (metals)

  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function interp(table, x) {               // table: [[x,y],...] ascending x, clamped ends
    if (x <= table[0][0]) return table[0][1];
    for (var i = 1; i < table.length; i++) {
      if (x <= table[i][0]) {
        var t = (x - table[i - 1][0]) / (table[i][0] - table[i - 1][0]);
        return lerp(table[i - 1][1], table[i][1], t);
      }
    }
    return table[table.length - 1][1];
  }
  function deepMerge(a, b) {
    var out = Array.isArray(a) ? a.slice() : {};
    var k;
    if (!Array.isArray(a)) for (k in a) out[k] = (a[k] && typeof a[k] === 'object' && !Array.isArray(a[k])) ? deepMerge(a[k], null) : a[k];   // never share nested objects
    if (b) for (k in b) {
      if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a && typeof a[k] === 'object' && a[k] !== null) out[k] = deepMerge(a[k], b[k]);
      else out[k] = b[k];
    }
    return out;
  }
  function C2K(c) { return c + 273.15; }
  function K2C(k) { return k - 273.15; }

  // ---------------------------------------------------------------------------
  // 1. Data: materials, coatings, cooling schemes, missions, regions
  // ---------------------------------------------------------------------------
  // Blade alloys. lmpA/lmpB: P = (T[K] (C + log10 t_r[h]))/1000 = A - B ln(sigma[MPa]).
  // CMSX-4 constants fitted to the open creep-rupture table in module 08 (creep_cmsx4_like.csv).
  // Other generations are shifted by their commonly quoted temperature advantage (about 25-35 C
  // per generation), not by their datasheets.
  var BLADE_MATERIALS = {
    in738: {
      name: 'Equiaxed cast nickel', short: 'Equiaxed', era: '1970s', level: 'Beginner',
      detail: 'IN-738LC class. Grains point every way, so grain boundaries cross the load and creep fails along them.',
      rho: 8110, E0: 200e9, Ehot: 150e9, alpha: 15.5e-6, k: 21, solidusC: 1230,
      lmpA: 46.2, lmpB: 3.48, utsHot: 900, endurance: 230,
      lcf: { sf: 1300, b: -0.085, ef: 0.10, c: -0.62 },
      cost: 0.35, density_note: 'about 8.1 g/cm3'
    },
    mm247ds: {
      name: 'Directionally solidified nickel', short: 'DS', era: '1980s', level: 'Intermediate',
      detail: 'MAR-M247 DS class. Grains grow along the blade, so no boundary lies across the pull.',
      rho: 8540, E0: 135e9, Ehot: 105e9, alpha: 15e-6, k: 21, solidusC: 1290,
      lmpA: 46.8, lmpB: 3.48, utsHot: 1000, endurance: 260,
      lcf: { sf: 1450, b: -0.085, ef: 0.16, c: -0.62 },
      cost: 0.6
    },
    cmsx4: {
      name: 'Single crystal, 2nd generation', short: 'SX gen 2', era: '1990s', level: 'Intermediate',
      detail: 'CMSX-4 class, about 3% rhenium. The whole blade is one crystal: no grain boundaries at all.',
      rho: 8700, E0: 130e9, Ehot: 100e9, alpha: 14.5e-6, k: 20, solidusC: 1320,
      lmpA: 47.7, lmpB: 3.48, utsHot: 1050, endurance: 280,
      lcf: { sf: 1500, b: -0.085, ef: 0.18, c: -0.62 },
      cost: 1.0
    },
    sx3: {
      name: 'Single crystal, 3rd generation', short: 'SX gen 3', era: '2000s', level: 'Advanced',
      detail: 'Rene N6 / CMSX-10 class, about 6% rhenium. Stronger when hot, but heavier, pricier and prone to brittle phases.',
      rho: 8980, E0: 132e9, Ehot: 102e9, alpha: 14.3e-6, k: 19, solidusC: 1340,
      lmpA: 48.3, lmpB: 3.48, utsHot: 1080, endurance: 290,
      lcf: { sf: 1520, b: -0.085, ef: 0.16, c: -0.62 },
      cost: 1.5
    },
    sx4: {
      name: 'Single crystal, 4th gen with ruthenium', short: 'SX gen 4', era: 'research', level: 'Graduate',
      detail: 'TMS-138 class. Ruthenium keeps the brittle phases away so more rhenium can go in. Mostly in research.',
      rho: 8950, E0: 132e9, Ehot: 102e9, alpha: 14.3e-6, k: 19, solidusC: 1350,
      lmpA: 48.8, lmpB: 3.48, utsHot: 1100, endurance: 295,
      lcf: { sf: 1540, b: -0.085, ef: 0.16, c: -0.62 },
      cost: 2.2
    },
    cmc: {
      name: 'SiC/SiC ceramic matrix composite', short: 'CMC', era: 'frontier', level: 'PhD / research',
      detail: 'A third of nickel\'s weight and happy 150-200 C hotter, but it cracks above about 160 MPa and steam eats it without an environmental barrier coat.',
      rho: 2800, E0: 230e9, Ehot: 210e9, alpha: 4.5e-6, k: 12, solidusC: 1480,   // "solidus" = max use temperature
      lmpA: 56.0, lmpB: 4.5, utsHot: 300, endurance: 140, propLimit: 160,
      lcf: { sf: 420, b: -0.04, ef: 0.002, c: -0.5 },
      cost: 2.8, ceramic: true
    }
  };

  // Bond / oxidation-resistant coatings. tRef = hours to use up the coating at 1100 C (1373 K).
  var COATINGS = {
    none:     { name: 'Bare metal', tRef: 40,   Q: 300e3, kpRef: 0.60, salt: 0.3, level: 'Beginner', detail: 'Nothing between the alloy and the hot gas. Aluminium in the alloy forms a thin oxide, then runs out.' },
    al:       { name: 'Aluminide', tRef: 500,  Q: 300e3, kpRef: 0.065, salt: 0.45, level: 'Intermediate', detail: 'Aluminium diffused into the surface. Grows a slow, protective alumina scale.' },
    ptal:     { name: 'Platinum aluminide', tRef: 1100, Q: 300e3, kpRef: 0.040, salt: 0.6, level: 'Intermediate', detail: 'A little platinum makes the alumina scale stick and grow slowly. The usual bond coat under a TBC.' },
    mcraly:   { name: 'MCrAlY overlay', tRef: 1400, Q: 300e3, kpRef: 0.050, salt: 0.8, level: 'Advanced', detail: 'A sprayed alloy layer (Ni, Co, Cr, Al, Y). The chromium fights salty hot corrosion.' },
    ebc:      { name: 'Environmental barrier (EBC)', tRef: 40000, Q: 200e3, kpRef: 0.020, salt: 0.8, level: 'PhD / research', detail: 'Rare-earth silicate layers that stop hot steam from turning the CMC\'s silicon carbide into gas.', ceramicOnly: true }
  };

  // Thermal barrier topcoats. k in W/m/K; dur = spallation durability; cmas = resistance to molten sand.
  var TBCS = {
    none:  { name: 'No TBC', k: 1, dur: 1, cmas: 1, level: 'Beginner', detail: 'No ceramic layer.' },
    aps:   { name: 'Plasma-sprayed YSZ', k: 0.9, dur: 0.6, cmas: 0.6, level: 'Intermediate', detail: 'Splats of yttria-stabilised zirconia. Insulates well, but splats crack apart under thermal cycling.' },
    ebpvd: { name: 'EB-PVD columnar YSZ', k: 1.5, dur: 1.0, cmas: 0.6, level: 'Intermediate', detail: 'Grown as tiny columns that flex like a bristle brush. Insulates less, survives cycling far better.' },
    gzo:   { name: 'Gadolinium zirconate + YSZ', k: 1.0, dur: 0.95, cmas: 0.9, level: 'Graduate', detail: 'A newer top layer that reacts with molten sand (CMAS) and seals it out. Lower conductivity too.' }
  };

  // Internal cooling schemes. enh = internal heat-transfer enhancement vs smooth channel; etaMax = best film effectiveness.
  var COOLING = {
    none:      { name: 'Uncooled, solid', enh: 0, etaMax: 0, maxFrac: 0, level: 'Beginner', detail: 'A solid blade. Fine below about 950 C gas, hopeless in a modern core.' },
    smooth:    { name: 'Smooth serpentine', enh: 1.0, etaMax: 0, level: 'Beginner', detail: 'Air snakes through smooth passages inside the blade, then leaves at the tip.' },
    ribbed:    { name: 'Ribbed serpentine', enh: 1.8, etaMax: 0.03, level: 'Intermediate', detail: 'Little ribs trip the air into swirls, scrubbing heat off the walls nearly twice as well.' },
    filmRound: { name: 'Impingement + round film holes', enh: 2.4, etaMax: 0.20, level: 'Intermediate', detail: 'Jets blast the inside of the leading edge, then air bleeds out through holes and blankets the surface.' },
    filmShaped:{ name: 'Impingement + shaped film holes', enh: 2.4, etaMax: 0.28, level: 'Advanced', detail: 'Fan-shaped hole exits slow the air so it hugs the surface instead of jetting off.' },
    effusion:  { name: 'Double-wall effusion', enh: 3.4, etaMax: 0.40, level: 'PhD / research', detail: 'A thin skin over pedestals with thousands of tiny holes: close to sweating. Superb, hard to make.' }
  };

  var DISC_MATERIALS = {
    in718:   { name: 'IN718 (cast and wrought)', rho: 8190, E: 200e9, uts: [[20, 1400], [400, 1300], [650, 1200], [700, 1000], [760, 750]], maxC: 650,
               lcf: { sf: 1850, b: -0.10, ef: 0.25, c: -0.75 }, cost: 0.6, level: 'Intermediate', detail: 'The workhorse superalloy. Its strengthening phase coarsens above about 650 C.' },
    wasp:    { name: 'Waspaloy', rho: 8190, E: 205e9, uts: [[20, 1300], [400, 1220], [650, 1150], [760, 1000], [815, 820]], maxC: 730,
               lcf: { sf: 1700, b: -0.10, ef: 0.25, c: -0.75 }, cost: 0.8, level: 'Intermediate', detail: 'Lower strength than IN718 cold, but keeps it to higher temperature.' },
    pm:      { name: 'Powder metallurgy (Rene 88DT class)', rho: 8300, E: 210e9, uts: [[20, 1550], [400, 1500], [650, 1450], [760, 1350], [815, 1150]], maxC: 760,
               lcf: { sf: 1990, b: -0.10, ef: 0.30, c: -0.75 }, cost: 1.0, level: 'Advanced', detail: 'Atomised powder hot-pressed into a disc: very uniform, very strong, but tiny ceramic inclusions start cracks.' },
    pmdual:  { name: 'Advanced PM, dual microstructure', rho: 8350, E: 215e9, uts: [[20, 1600], [400, 1560], [650, 1500], [760, 1420], [815, 1300]], maxC: 815,
               lcf: { sf: 2250, b: -0.10, ef: 0.32, c: -0.75 }, cost: 1.6, level: 'Graduate', detail: 'ME3 / RR1000 class. Fine grains at the bore for fatigue, coarse grains at the rim for creep.' }
  };

  // Missions. Phases: [label, hours, power (0 idle .. 1 full rated take-off), altitude fraction (0 ground .. 1 cruise), flags]
  var MISSIONS = {
    short: {
      name: 'Short hops', blurb: 'About 1 hour flights: lots of take-offs per flying hour.',
      phases: [['Taxi out', 0.15, 0, 0], ['Take-off', 0.025, 1, 0, 'to'], ['Climb', 0.30, 0.88, 0.5, 'climb'], ['Cruise', 0.35, 0.70, 1], ['Descent', 0.20, 0.05, 0.5], ['Taxi in', 0.10, 0, 0]],
      minor: []
    },
    medium: {
      name: 'Medium haul', blurb: 'About 2.5 hours: the typical narrowbody day.',
      phases: [['Taxi out', 0.15, 0, 0], ['Take-off', 0.025, 1, 0, 'to'], ['Climb', 0.33, 0.88, 0.5, 'climb'], ['Cruise', 1.65, 0.70, 1], ['Descent', 0.30, 0.05, 0.5], ['Taxi in', 0.10, 0, 0]],
      minor: []
    },
    long: {
      name: 'Long haul', blurb: 'About 11 hours: few cycles, long hot hours at cruise.',
      phases: [['Taxi out', 0.2, 0, 0], ['Take-off', 0.03, 1, 0, 'to'], ['Climb', 0.40, 0.88, 0.5, 'climb'], ['Cruise', 10.0, 0.72, 1], ['Descent', 0.40, 0.05, 0.5], ['Taxi in', 0.15, 0, 0]],
      minor: []
    },
    circuits: {
      name: 'Pilot training circuits', blurb: 'One 1.5 hour sortie with 8 touch-and-goes: 8 take-off power bursts per flight.',
      phases: [['Taxi out', 0.15, 0, 0], ['Take-offs (x8)', 0.20, 1, 0, 'to'], ['Circuits', 1.0, 0.65, 0.15], ['Approaches', 0.25, 0.2, 0.1], ['Taxi in', 0.1, 0, 0]],
      minor: [{ range: 0.75, count: 7 }]
    }
  };

  var REGIONS = {
    clean:  { name: 'Clean air', blurb: 'Temperate routes, away from deserts and sea spray.', erosion: 1.0, cmas: 0, salt: 0, vib: 1.0 },
    dusty:  { name: 'Dusty and sandy', blurb: 'Desert hubs: sand melts on hot parts as glassy CMAS and scours the blades.', erosion: 2.2, cmas: 1, salt: 0, vib: 2.5 },
    salty:  { name: 'Salty sea air', blurb: 'Island and coastal hops: sea salt plus sulphur from fuel attacks hot metal.', erosion: 1.2, cmas: 0, salt: 1, vib: 1.2 }
  };

  // ---------------------------------------------------------------------------
  // 2. Default design and operation
  // ---------------------------------------------------------------------------
  var DEFAULT_DESIGN = {
    name: 'Baseline HPT stage',
    engine: {
      N2max_rpm: 14500,    // HP spool at 100% (about CFM56-7 class)
      T4TO_K: 1760,        // combustor exit at rated take-off, ISA sea level (about)
      T4idle_K: 950,
      OPR_TO: 30, Wcore_TO: 45,   // overall pressure ratio, core mass flow kg/s at take-off
      flatRateC: 30,       // flat-rated to ISA+15
      egtRedlineC: 950,
      rtdf: 0.10,          // radial temperature distortion factor (hot streak strength)
      ngvCount: 21,        // upstream nozzle guide vanes (forcing for blade vibration)
      nozzleCount: 20      // fuel nozzles (hot-streak forcing)
    },
    blade: {
      material: 'cmsx4', coating: 'ptal', tbc: 'ebpvd', tbcThk_um: 150,
      cooling: 'filmShaped', coolFrac: 0.030,  // HPT rotor blade cooling, fraction of core flow
      wall_mm: 1.0, span_mm: 45, chord_mm: 35, tOverC: 0.22, hubR_mm: 270, taper: 0.7, count: 80,
      damper: true
    },
    disc: { material: 'pm', boreR_mm: 80, rimW_mm: 30, webRatio: 3.0 },
    rotor: { shaftOD_mm: 120, shaftID_mm: 90, span_mm: 900, mass_kg: 150, sfd: true, balanceGrade: 2.5 }
  };

  var DEFAULT_OPS = {
    mission: 'medium', oatC: 15, derate: 0.10, region: 'clean',
    policy: { washEvery: 400, bladeReplaceAt: 0.6, horizon: 60000, llpSoftTime: true },
    fuelPrice: 0.85     // USD per kg (about)
  };

  // ---------------------------------------------------------------------------
  // 3. Atmosphere and the stand-in cycle (replaced by EngineSim when available)
  // ---------------------------------------------------------------------------
  function isa(alt_m, dT) {
    var T, P;
    if (alt_m <= 11000) { T = 288.15 - 0.0065 * alt_m; P = 101325 * Math.pow(T / 288.15, 5.2559); }
    else { T = 216.65; P = 22632 * Math.exp(-(alt_m - 11000) / 6341.6); }
    return { T: T + (dT || 0), P: P };
  }

  var CRUISE_ALT = 10668, CRUISE_MACH = 0.78;

  // Health of the engine as the cycle sees it: dEGT (deg C of take-off EGT rise from wear).
  // A degraded engine needs a hotter combustor for the same thrust: dT4 ~= dEGT / 0.64.
  function standInCycle(d, phase, oatC, derate, health) {
    var e = d.engine;
    var p = phase.power;
    var isTO = phase.flag === 'to', isClimb = phase.flag === 'climb';
    if (isTO) p = p * (1 - derate);
    if (isClimb) p = p * (1 - 0.5 * derate);
    var altFrac = phase.alt;
    var alt = altFrac * CRUISE_ALT;
    var mach = altFrac > 0.9 ? CRUISE_MACH : altFrac > 0 ? 0.55 : (isTO ? 0.2 : 0);
    var dT = oatC - 15;
    var atm = isa(alt, dT);
    var T2 = atm.T * (1 + 0.2 * mach * mach);
    var P2 = atm.P * Math.pow(1 + 0.2 * mach * mach, 3.5);
    var OPR = Math.max(2.5, e.OPR_TO * (0.15 + 0.85 * Math.pow(p, 1.2)) * (1 + 0.17 * altFrac));
    var T3 = T2 * Math.pow(OPR, 0.311);
    var P3 = P2 * OPR;
    var oatTerm = altFrac === 0
      ? (1.6 * (Math.min(oatC, e.flatRateC) - 15) + 0.3 * Math.max(0, oatC - e.flatRateC)) * (0.4 + 0.6 * p)
      : 1.0 * dT * p;
    var coolPenalty = 1000 * (d.blade.coolFrac - 0.03) * (0.5 + 0.5 * p);   // 10 K per 1% extra cooling air
    var T4 = e.T4idle_K + (e.T4TO_K - e.T4idle_K) * Math.pow(Math.max(p, 0), 0.9) + oatTerm + coolPenalty + (health.dEGT || 0) * (0.3 + 0.7 * p);
    var N2 = e.N2max_rpm * (0.62 + 0.38 * p) * (1 + 0.0006 * dT) * (1 + 0.04 * altFrac);
    var W = e.Wcore_TO * (P3 / (101325 * e.OPR_TO)) * Math.sqrt(870 / T3);
    var EGT = 0.63 * T4 - 273.15 + 0.37 * (health.dEGT || 0) * (0.3 + 0.7 * p);
    return { T2: T2, P2: P2, T3: T3, P3: P3, T4: T4, N2: N2, W: W, EGT_C: EGT, power: p, alt_m: alt, mach: mach, source: 'stand-in' };
  }

  // Adapter for the simulator core (simulator/core/engine-sim.js, API v0.1).
  // The core does the real thermodynamic matching (component maps, flat rating, health deltas).
  // The life model's damage laws are calibrated at take-off, so the core's answers are ANCHORED:
  // every temperature is scaled so the core's ISA take-off point lands on this design's take-off T4,
  // and the off-design trends (phase, outside air, derate, wear) come from the core.
  // Wear is applied as an HPT efficiency loss (dEff = -dEGT/1250, about 25 K EGT per 2 points)
  // and solved at two health levels per phase; values in between (and beyond) are interpolated linearly.
  var coreAdapter = null;
  function useCore(Sim, presetName) {
    if (!Sim || !Sim.design || !Sim.presets) { coreAdapter = null; return false; }
    try {
      var eng = Sim.design(Sim.presets[presetName || 'highBypassTurbofan']);
      var ref = eng.run({ alt_m: 0, mach: 0.2, dT_K: 0, control: { mode: 'PLA', value: 1 } });
      if (!ref || !ref.converged) { coreAdapter = null; return false; }
      var cache = {};
      var refT45 = (ref.stations['45'] || ref.stations['5']).Tt;
      var solve = function (base, oatC, dEGT, extraCool, Fn) {
        var op = { alt_m: base.alt_m, mach: Math.max(base.mach, 0.05), dT_K: oatC - 15,
          control: Fn ? { mode: 'Fn', value: Fn } : { mode: 'PLA', value: clamp(base.power, 0.05, 1) },
          health: { hpt: { dEff: -dEGT / 1250 }, cooling: { extra: clamp(extraCool, -0.02, 0.05) } } };
        var r = eng.run(op);
        if (!r || !r.converged) { op.guess = 'design'; r = eng.run(op); }   // the last solution can be a poor start far away
        return r && r.converged ? r : null;
      };
      coreAdapter = {
        Sim: Sim, eng: eng, ref: ref, version: Sim.version,
        cycle: function (d, phase, oatC, derate, health) {
          var base = standInCycle(d, phase, oatC, derate, health);
          if (base.power < 0.3) return base;          // ground idle: the core's idle is outside its map range
          var key = [phase.label, phase.power, phase.alt, phase.flag, oatC, derate, d.blade.coolFrac].join('|');
          var c = cache[key];
          if (c === undefined) {
            var b0 = standInCycle(d, phase, oatC, derate, { dEGT: 0 });
            var r0 = solve(b0, oatC, 0, d.blade.coolFrac - 0.03), r1 = null, dh = 0;
            // a worn engine must still give the same thrust: solve it at fixed Fn
            [40, 25, 12].forEach(function (h) { if (r0 && !r1) { r1 = solve(b0, oatC, h, d.blade.coolFrac - 0.03, r0.Fn_N); dh = h; } });
            c = cache[key] = (r0 && r1) ? { r0: r0, r1: r1, dh: dh } : null;
          }
          if (!c) return base;
          var t = clamp((health.dEGT || 0) / c.dh, 0, 150 / c.dh);
          function pick(f) { var a = f(c.r0), b = f(c.r1); return a + (b - a) * t; }
          var kT4 = d.engine.T4TO_K / ref.stations['4'].Tt;
          var T4 = pick(function (r) { return r.stations['4'].Tt; }) * kT4 + 1000 * (d.blade.coolFrac - 0.03) * 0.5;
          var T45 = pick(function (r) { return (r.stations['45'] || r.stations['5']).Tt; });
          return {
            T2: c.r0.stations['2'].Tt, P2: c.r0.stations['2'].Pt,
            T3: pick(function (r) { return r.stations['3'].Tt; }), P3: pick(function (r) { return r.stations['3'].Pt; }),
            T4: T4, N2: pick(function (r) { return r.spools.HP.N_rpm; }) * d.engine.N2max_rpm / ref.spools.HP.N_rpm,
            W: pick(function (r) { return r.Wcore_kgps; }) * d.engine.Wcore_TO / ref.Wcore_kgps,
            EGT_C: T45 * (0.63 * d.engine.T4TO_K) / refT45 - 273.15,
            Fn_N: pick(function (r) { return r.Fn_N; }), Wf: pick(function (r) { return r.Wf_kgps; }),
            power: base.power, alt_m: base.alt_m, mach: base.mach, source: 'core'
          };
        }
      };
      return true;
    } catch (err) { coreAdapter = null; return false; }
  }
  function coreInfo() { return coreAdapter ? { version: coreAdapter.version } : null; }

  function cycleAt(d, phase, oatC, derate, health) {
    if (coreAdapter && d.engine.useCore) return coreAdapter.cycle(d, phase, oatC, derate, health);
    return standInCycle(d, phase, oatC, derate, health);
  }

  function phaseList(mission) {
    var m = MISSIONS[mission] || MISSIONS.medium;
    return m.phases.map(function (p) { return { label: p[0], hours: p[1], power: p[2], alt: p[3], flag: p[4] || '' }; });
  }

  // ---------------------------------------------------------------------------
  // 4. Blade geometry, mass and stress
  // ---------------------------------------------------------------------------
  function bladeGeom(d) {
    var b = d.blade, mat = BLADE_MATERIALS[b.material];
    var L = b.span_mm / 1000, rh = b.hubR_mm / 1000, c = b.chord_mm / 1000;
    var tmax = b.tOverC * c;
    var hollow = (b.cooling === 'none') ? 1.0 : clamp(0.35 + 0.65 * (b.wall_mm / (tmax * 1000 / 2)), 0.35, 1.0);
    var Aroot = 0.68 * c * tmax * hollow;                     // metal cross-section at the root
    var massAir = mat.rho * Aroot * L * (1 + b.taper) / 2;    // aerofoil mass
    var massBlade = massAir * 2.2;                            // + platform, shank, fir-tree (about)
    var surface = 2.1 * c * L;                                // wetted area of one aerofoil
    return { L: L, rh: rh, rt: rh + L, c: c, tmax: tmax, hollow: hollow, Aroot: Aroot, massAir: massAir, massBlade: massBlade, surface: surface };
  }

  // Centrifugal stress at span fraction x0, exact for a linear area taper (numerical integral).
  function centrifugalStress(d, N_rpm, x0) {
    var g = bladeGeom(d), rho = BLADE_MATERIALS[d.blade.material].rho, tau = d.blade.taper;
    var w = N_rpm * Math.PI / 30, n = 40, sum = 0;
    function A(x) { return 1 - (1 - tau) * x; }
    for (var i = 0; i < n; i++) {
      var x = x0 + (1 - x0) * (i + 0.5) / n;
      sum += A(x) * (g.rh + x * g.L) * g.L * (1 - x0) / n;
    }
    return rho * w * w * sum / A(x0) / 1e6;  // MPa
  }

  function gasBending(d, P3, x0) {            // MPa, about 30 MPa at the root at take-off
    return 30 * (P3 / 3.0e6) * Math.pow(1 - x0, 2) * (35 / d.blade.chord_mm) * Math.pow(d.blade.span_mm / 45, 2) / Math.max(0.5, d.blade.tOverC / 0.22);
  }

  // ---------------------------------------------------------------------------
  // 5. Blade thermal network: gas -> (film) -> TBC -> bond coat/metal -> coolant
  // ---------------------------------------------------------------------------
  // Returns temperatures at the hot spot (about 55% span, where the hot streak hits) and at the root.
  function bladeThermal(d, cyc, state) {
    var b = d.blade, e = d.engine, mat = BLADE_MATERIALS[b.material];
    var cool = COOLING[b.cooling], tbc = TBCS[b.tbc];
    var g = bladeGeom(d);
    var tbcThk = (b.tbc === 'none' || mat.ceramic) ? 0 : b.tbcThk_um * 1e-6;
    var spalled = state && state.tbcSpalled;
    var spall = spalled ? 1 : 0;
    var frac = cool.enh === 0 ? 0 : b.coolFrac;
    var mcb = frac * cyc.W / b.count;                          // kg/s of coolant per blade
    var mref = 0.03 * 45 / 80;
    var hc = cool.enh === 0 || mcb <= 0 ? 0 : 1100 * cool.enh * Math.pow(mcb / mref, 0.8) * Math.pow(35 / b.chord_mm, 0.2);
    var etaF = cool.etaMax * (1 - Math.exp(-frac / 0.012));
    var Tg = cyc.T4 - 40;                                     // rotor-relative gas temperature (after NGV cooling dilution)
    var spread = cyc.T4 - cyc.T3;
    var locs = {
      hot:  { x: 0.55, Tg: Tg + e.rtdf * spread, hg: 7000, pick: 0.6, label: 'Hot spot (about 55% span)' },
      root: { x: 0.0,  Tg: Tg - 0.12 * spread, hg: 5000, pick: 0.05, label: 'Root' }
    };
    var Tcin = cyc.T3 - 25;                                    // pre-swirled coolant
    var out = { hc: hc, etaF: etaF, mcb: mcb, Tcin: Tcin, Tg: Tg };
    var pickup = 0;
    var keys = ['hot', 'root'];
    for (var it = 0; it < 4; it++) {
      var qsum = 0;
      for (var k = 0; k < keys.length; k++) {
        var L = locs[keys[k]];
        var hg = L.hg * Math.pow(cyc.P3 / 3.0e6, 0.8) * Math.pow(35 / b.chord_mm, 0.2);
        var Tfilm = Tcin + pickup;
        var Taw = L.Tg - etaF * (L.Tg - Tfilm);
        var t = (keys[k] === 'hot') ? tbcThk * (1 - 0.7 * spall) : tbcThk;   // a spall leaves patches: about 30% of the insulation stays on average
        var Rg = 1 / hg, Rt = t / tbc.k, Rm = (b.cooling === 'none' ? 0 : b.wall_mm / 1000 / mat.k);
        var Tc = Tcin + L.pick * pickup;
        var q = hc > 0 ? (Taw - Tc) / (Rg + Rt + Rm + 1 / hc) : 0;
        var Ts = Taw - q * Rg, Tbc = Ts - q * Rt, Tmi = Tbc - q * Rm, Tcw = Tmi - (hc > 0 ? q / hc : 0);
        L.res = { hg: hg, Taw: Taw, Tc: Tc, q: q, tbc: t, Ts: Ts, Tbc: Tbc, Tmi: Tmi, Tcw: Tcw, Tmean: (Tbc + Tmi) / 2, dTwall: Tbc - Tmi,
          phi: (L.Tg - (Tbc + Tmi) / 2) / Math.max(1, L.Tg - Tcin), R: { gas: Rg, tbc: Rt, metal: Rm, cool: hc > 0 ? 1 / hc : 0 } };
        qsum += q;
      }
      var Q = (qsum / 2) * g.surface;                          // W per blade (average of the two stations)
      pickup = mcb > 0 ? clamp(Q / (mcb * CP_AIR), 0, 600) : 0;
    }
    out.hot = locs.hot.res; out.root = locs.root.res; out.pickup = pickup;
    out.hot.Tg = locs.hot.Tg; out.root.Tg = locs.root.Tg;
    out.hot.x = locs.hot.x; out.root.x = locs.root.x;
    return out;
  }

  // Thermal stress from the through-wall temperature difference (free-edge plate, about)
  function thermalStress(mat, dT) { return mat.Ehot * mat.alpha * dT / (2 * (1 - NU)) / 1e6; }

  // ---------------------------------------------------------------------------
  // 6. Damage laws
  // ---------------------------------------------------------------------------
  function lmp(T_K, t_h) { return T_K * (LMP_C + Math.log10(Math.max(t_h, 1e-9))) / 1000; }
  function lmpOfStress(mat, sMPa) { return mat.lmpA - mat.lmpB * Math.log(Math.max(sMPa, 1)); }
  function ruptureHours(mat, sMPa, T_K) {
    var P = lmpOfStress(mat, sMPa);
    return Math.pow(10, 1000 * P / T_K - LMP_C);
  }
  var CREEP_ALLOW = 0.3;  // hours to about 1% creep strain ~ 0.3 x rupture hours (Monkman-Grant style, about)
  function creepAllowHours(mat, sMPa, T_K) {
    if (T_K > C2K(mat.solidusC) - 20) return 1e-6;            // incipient melting
    if (mat.propLimit && sMPa > mat.propLimit) return 1e-6;     // CMC matrix cracking
    return CREEP_ALLOW * ruptureHours(mat, sMPa, T_K);
  }

  // Coating life (hours) at bond-coat temperature T, Arrhenius about 1373 K
  function coatingHours(coat, T_K, region) {
    var t = coat.tRef * Math.exp(coat.Q / R_GAS * (1 / T_K - 1 / 1373));
    var reg = REGIONS[region] || REGIONS.clean;
    if (reg.salt && T_K > 950 && T_K < 1250) t *= coat.salt;   // hot corrosion window (about 680-980 C)
    if (reg.erosion > 1) t /= Math.pow(reg.erosion, 0.3);
    return t;
  }
  // Thermally grown oxide growth constant, um^2/h
  function kp(coat, T_K) { return coat.kpRef * Math.exp(-330e3 / R_GAS * (1 / T_K - 1 / 1373)); }
  function tgoCritical(d, region) {   // um of oxide at which the TBC spalls
    var tbc = TBCS[d.blade.tbc];
    var reg = REGIONS[region] || REGIONS.clean;
    var thk = Math.max(50, d.blade.tbcThk_um);
    var cmasFactor = reg.cmas ? tbc.cmas : 1;
    var bond = d.blade.coating === 'none' ? 0.45 : d.blade.coating === 'al' ? 0.8 : 1;
    return 7.0 * tbc.dur * Math.pow(150 / thk, 0.5) * cmasFactor * bond;
  }
  function tbcCycleLife(d, region) {  // thermal-cycle-only spallation life (cycles)
    var tbc = TBCS[d.blade.tbc], reg = REGIONS[region] || REGIONS.clean;
    var thk = Math.max(50, d.blade.tbcThk_um);
    return 60000 * tbc.dur * Math.pow(150 / thk, 1.2) * (reg.cmas ? tbc.cmas : 1);
  }

  // Strain-life (Coffin-Manson-Basquin) with Morrow mean stress. Returns reversals-to-cycles N.
  function strainLife(p, E, epsAmp, meanMPa, hotFactor) {
    var sf = p.sf * (hotFactor || 1), ef = p.ef * (hotFactor || 1);
    if (epsAmp <= 0) return 1e12;
    var lo = 0, hi = 14;                // log10 N
    for (var i = 0; i < 80; i++) {
      var mid = (lo + hi) / 2, N = Math.pow(10, mid);
      var amp = Math.max(sf - meanMPa, 1) / (E / 1e6) * Math.pow(2 * N, p.b) + ef * Math.pow(2 * N, p.c);
      if (amp > epsAmp) lo = mid; else hi = mid;
    }
    return Math.pow(10, (lo + hi) / 2);
  }

  // ---------------------------------------------------------------------------
  // 7. Disc
  // ---------------------------------------------------------------------------
  function discTemps(cyc) {
    return { bore: 0.72 * cyc.T3 + 0.28 * 300, rim: cyc.T3 + 50 };
  }
  function discUTS(m, T_K) { return interp(m.uts, K2C(T_K)); }
  function discStress(d, N_rpm, r_m) {   // hoop stress (MPa) at radius r, uniform annulus + blade pull, with web correction at the bore
    var m = DISC_MATERIALS[d.disc.material], g = bladeGeom(d);
    var w = N_rpm * Math.PI / 30;
    var ro = g.rh - 0.025, ri = d.disc.boreR_mm / 1000, wr = d.disc.rimW_mm / 1000;
    var F = d.blade.count * g.massBlade * w * w * (g.rh + 0.4 * g.L - 0.01);
    var p = F / (2 * Math.PI * ro * wr);
    var rot = (3 + NU) / 8 * m.rho * w * w * (ri * ri + ro * ro + ri * ri * ro * ro / (r_m * r_m) - (1 + 3 * NU) / (3 + NU) * r_m * r_m);
    var rim = p * ro * ro / (ro * ro - ri * ri) * (1 + ri * ri / (r_m * r_m));
    var webT = Math.pow(d.disc.webRatio, 0.45);
    var wf = lerp(1 / webT, 1, clamp((r_m - ri) / (ro - ri), 0, 1));   // a thicker bore spreads the load
    return { hoop: (rot + rim) * wf / 1e6, rot: rot * wf / 1e6, rim: rim * wf / 1e6, pull: p / 1e6, F: F, ro: ro, ri: ri };
  }
  function discBurst(d, cyc) {
    var m = DISC_MATERIALS[d.disc.material], g = bladeGeom(d);
    var N = d.engine.N2max_rpm, w = N * Math.PI / 30;
    var s = discStress(d, N, (d.disc.boreR_mm / 1000 + g.rh - 0.025) / 2);
    var ro = s.ro, ri = s.ri;
    var avg = (m.rho * w * w * (ro * ro * ro - ri * ri * ri) / 3 + s.pull * 1e6 * ro) / (ro - ri) / Math.pow((1 + d.disc.webRatio) / 2, 0.7) / 1e6;
    var T = discTemps(cyc);
    var uts = discUTS(m, (T.bore + T.rim) / 2);
    var burstSpeed = Math.sqrt(0.85 * uts / avg);        // multiple of max speed (Robinson / average-hoop criterion, 0.85 utilisation)
    return { avgHoop: avg, uts: uts, burstSpeed: burstSpeed, pass: burstSpeed >= 1.22 };
  }

  // ---------------------------------------------------------------------------
  // 8. Vibration: blade Campbell diagram and rotor critical speed
  // ---------------------------------------------------------------------------
  function bladeModes(d, T_K) {
    var g = bladeGeom(d), mat = BLADE_MATERIALS[d.blade.material];
    var E = lerp(mat.E0, mat.Ehot, clamp((T_K - 293) / 1000, 0, 1));
    var r2 = g.tmax * g.tmax / 12 * 0.7 * (0.75 + 0.25 * g.hollow);
    var f1 = 0.5596 * Math.sqrt(E * r2 / (mat.rho * Math.pow(g.L, 4))) * (1 + 0.3 * (1 - d.blade.taper));
    return [
      { id: '1F', name: '1st flap', f0: f1, ks: 1.5, w: 1.0 },
      { id: '1T', name: '1st torsion', f0: f1 * 2.55, ks: 0.6, w: 0.7 },
      { id: '2F', name: '2nd flap', f0: f1 * 3.6, ks: 0.9, w: 0.5 }
    ];
  }
  function modeFreq(mode, N_rpm) { var n = N_rpm / 60; return Math.sqrt(mode.f0 * mode.f0 + mode.ks * n * n); }
  function forcingOrders(d) {
    var e = d.engine;
    return [
      { eo: 1, s: 2.0, src: 'distortion' }, { eo: 2, s: 2.0, src: 'distortion' }, { eo: 3, s: 1.6, src: 'distortion' }, { eo: 4, s: 1.4, src: 'distortion' },
      { eo: e.nozzleCount, s: 1.2, src: 'fuel nozzles' }, { eo: e.ngvCount, s: 2.2, src: 'vane wakes' }, { eo: 2 * e.ngvCount, s: 0.8, src: 'vane wakes x2' }
    ];
  }
  function bladeDamping(d) { return 0.003 + (d.blade.damper ? 0.012 : 0) + (BLADE_MATERIALS[d.blade.material].ceramic ? 0.004 : 0); }
  // Vibratory stress (MPa) at one steady speed, summed root-sum-square over modes and orders
  function vibStress(d, N_rpm, T_K) {
    var modes = bladeModes(d, T_K), orders = forcingOrders(d), z = bladeDamping(d);
    var tot = 0, worst = null;
    var spanScale = Math.pow(d.blade.span_mm / 45, 1.5) / Math.max(0.5, d.blade.tOverC / 0.22);
    for (var i = 0; i < modes.length; i++) {
      var f = modeFreq(modes[i], N_rpm);
      for (var j = 0; j < orders.length; j++) {
        var fe = orders[j].eo * N_rpm / 60, r = fe / f;
        var amp = 1 / Math.sqrt(Math.pow(1 - r * r, 2) + Math.pow(2 * z * r, 2));
        var s = orders[j].s * modes[i].w * amp * spanScale;
        tot += s * s;
        if (!worst || s > worst.s) worst = { s: s, mode: modes[i].id, eo: orders[j].eo, src: orders[j].src, r: r, f: f };
      }
    }
    return { sigma: Math.sqrt(tot), worst: worst, zeta: z };
  }
  function campbell(d, T_K) {
    var modes = bladeModes(d, T_K), orders = forcingOrders(d), Nmax = d.engine.N2max_rpm * 1.1;
    var crossings = [];
    modes.forEach(function (m) {
      orders.forEach(function (o) {
        // solve EO*N/60 = sqrt(f0^2 + ks (N/60)^2)  ->  n^2 (EO^2 - ks) = f0^2
        var den = o.eo * o.eo - m.ks;
        if (den <= 0) return;
        var N = 60 * m.f0 / Math.sqrt(den);
        if (N > 0 && N <= Nmax) crossings.push({ mode: m.id, eo: o.eo, src: o.src, N_rpm: N, f: o.eo * N / 60 });
      });
    });
    return { modes: modes, orders: orders, crossings: crossings, Nmax: Nmax };
  }
  function rotor(d) {
    var r = d.rotor;
    var E = 200e9, D = r.shaftOD_mm / 1000, di = r.shaftID_mm / 1000, L = r.span_mm / 1000;
    var I = Math.PI * (Math.pow(D, 4) - Math.pow(di, 4)) / 64;
    var ks = 48 * E * I / Math.pow(L, 3);
    var kb = r.sfd ? 1.5e7 : 2.0e8;
    var keff = 1 / (1 / ks + 1 / (2 * kb));
    var wcr = Math.sqrt(keff / r.mass_kg);
    var zeta = r.sfd ? 0.18 : 0.025;
    return { ks: ks, kb: kb, keff: keff, Ncr_rpm: wcr * 30 / Math.PI, zeta: zeta, wcr: wcr };
  }
  // Jeffcott response: vibration velocity (mm/s) at N for unbalance eccentricity e (m)
  function rotorVib(d, N_rpm, e_m) {
    var ro = rotor(d), w = N_rpm * Math.PI / 30, r = w / ro.wcr;
    var X = e_m * r * r / Math.sqrt(Math.pow(1 - r * r, 2) + Math.pow(2 * ro.zeta * r, 2));
    return X * w * 1000;  // mm/s
  }
  function initialEccentricity(d) { return d.rotor.balanceGrade * 1e-3 / (d.engine.N2max_rpm * Math.PI / 30); }
  var VIB_LIMIT = 25;
  var DWELL_BAND = 0.03;   // +-3% N2 dwell band per steady phase   // mm/s (about, a typical alarm-to-removal threshold)

  // ---------------------------------------------------------------------------
  // 9. One flight
  // ---------------------------------------------------------------------------
  function newState(d) {
    return {
      cycles: 0, hours: 0,
      creepHot: 0, creepRoot: 0, coat: 0, tgo: 0.5, tbcCyc: 0, tbcSpalled: false,
      lcfBlade: 0, hcf: 0, discBore: 0, discRim: 0,
      dEGTinit: 0, dEGTfoul: 0, dEGTero: 0, egtRestored: 0, sinceWash: 0,
      ecc: initialEccentricity(d), bladeCycles: 0, discCycles: 0
    };
  }
  function healthOf(s) { return { dEGT: s.dEGTinit + s.dEGTfoul + s.dEGTero + 8 * Math.min(s.coat, 1.5) }; }

  // Analyse one flight with the current state. Returns per-phase detail and per-flight damage rates.
  function flight(d, ops, state) {
    var mat = BLADE_MATERIALS[d.blade.material], coat = COATINGS[d.blade.coating];
    var dm = DISC_MATERIALS[d.disc.material];
    var region = ops.region, health = healthOf(state);
    var phases = phaseList(ops.mission);
    var m = MISSIONS[ops.mission] || MISSIONS.medium;
    var res = { phases: [], rates: {}, peak: null };
    var creepHot = 0, creepRoot = 0, coatD = 0, kpdt = 0, hcf = 0, vibMax = 0, vibAt = 0, worstGood = null;
    var TOphase = null;
    phases.forEach(function (ph) {
      var cyc = cycleAt(d, ph, ops.oatC, ops.derate, health);
      var th = bladeThermal(d, cyc, state);
      var sHot = centrifugalStress(d, cyc.N2, th.hot.x) + gasBending(d, cyc.P3, th.hot.x);
      var sRoot = centrifugalStress(d, cyc.N2, 0) + gasBending(d, cyc.P3, 0);
      var tHot = creepAllowHours(mat, sHot, th.hot.Tmean), tRoot = creepAllowHours(mat, sRoot, th.root.Tmean);
      creepHot += ph.hours / tHot; creepRoot += ph.hours / tRoot;
      var Tox = th.hot.Tbc;
      var coatIsExposed = mat.ceramic || d.blade.tbc === 'none' || state.tbcSpalled;
      var ch = coatingHours(mat.ceramic ? COATINGS.ebc : coat, Tox, region);
      // under an intact TBC the coating is consumed far more slowly (no erosion, lower oxygen access)
      coatD += ph.hours / ch * (coatIsExposed ? 1 : 0.25);
      kpdt += kp(coat, Tox) * ph.hours;
      // HCF at this steady speed
      // the engine sits at slightly different speeds from flight to flight (weight, altitude, temperature):
      // check the whole dwell band, N2 +-3%, and take the worst
      var vs = null, speeds = [];
      for (var vb = -6; vb <= 6; vb++) speeds.push(cyc.N2 * (1 + DWELL_BAND * vb / 6));
      campbell(d, th.hot.Tmean).crossings.forEach(function (cr) { if (Math.abs(cr.N_rpm / cyc.N2 - 1) <= DWELL_BAND) speeds.push(cr.N_rpm); });   // never step over an exact resonance
      speeds.forEach(function (N) { var v1 = vibStress(d, N, th.hot.Tmean); if (!vs || v1.sigma > vs.sigma) vs = v1; });
      var sm = sHot, uts = mat.utsHot * clamp(1 - (K2C(th.hot.Tmean) - 900) / 900, 0.3, 1.1);
      var se = mat.endurance * clamp(1 - (K2C(th.hot.Tmean) - 900) / 1200, 0.3, 1.1);
      var allow = Math.max(1, se * (1 - sm / uts));
      var margin = allow / Math.max(vs.sigma, 1e-6);
      if (margin < 1) {
        var Nf = 1e7 * Math.pow(margin, 12.5);
        var f = vs.worst ? vs.worst.f : 2000;
        hcf += ph.hours * 3600 * f / Nf;
      }
      if (!worstGood || margin < worstGood.margin) worstGood = { margin: margin, sigmaV: vs.sigma, allow: allow, sm: sm, uts: uts, se: se, phase: ph.label, worst: vs.worst, N2: cyc.N2 };
      var vib = rotorVib(d, cyc.N2, state.ecc) * (REGIONS[region] || REGIONS.clean).vib;
      if (vib > vibMax) { vibMax = vib; vibAt = cyc.N2; }
      var row = { label: ph.label, hours: ph.hours, flag: ph.flag, cyc: cyc, th: th, sHot: sHot, sRoot: sRoot, tHot: tHot, tRoot: tRoot, coatH: ch, vib: vs, hcfMargin: margin };
      res.phases.push(row);
      if (ph.flag === 'to') TOphase = row;
    });
    if (!TOphase) TOphase = res.phases[1];
    // Per-flight cycle loading (take-off is the peak of the major cycle)
    var c = TOphase.cyc, th = TOphase.th;
    var sRoot = TOphase.sRoot;
    var Tatt = c.T3 + 0.15 * (th.root.Tmean - c.T3);
    var hotF = clamp(1 - (K2C(Tatt) - 650) / 900, 0.4, 1.05);
    var Ebl = lerp(mat.E0, mat.Ehot, clamp((Tatt - 293) / 1000, 0, 1));
    var Kt = 2.3;
    var sNomAtt = sRoot * 1.3;                           // shank / fir-tree neck carries the platform too
    var thermRoot = thermalStress(mat, th.root.dTwall) * 0.5;
    var dSig = Kt * sNomAtt + thermRoot;
    var epsAmp = dSig / (Ebl / 1e6) / 2;
    var Nblade = strainLife(mat.lcf, Ebl, epsAmp, dSig / 2, hotF);
    // Disc
    var dt = discTemps(c);
    var sb = discStress(d, c.N2, d.disc.boreR_mm / 1000).hoop;
    var srim = discStress(d, c.N2, bladeGeom(d).rh - 0.025).hoop * 2.4; // slot-bottom concentration Kt about 2.4
    function hotFd(T) { var Tc = K2C(T); return Tc > dm.maxC ? Math.max(0.3, 1 - (Tc - dm.maxC) / 120) : clamp(discUTS(dm, T) / discUTS(dm, 293), 0.5, 1); }
    var Nbore = strainLife(dm.lcf, dm.E, sb / (dm.E / 1e6) / 2, sb / 2, hotFd(dt.bore));
    var Nrim = strainLife(dm.lcf, dm.E, srim / (dm.E / 1e6) / 2, srim / 2, hotFd(dt.rim));
    // minor cycles (touch-and-go): partial ranges, Miner sum
    var minorB = 0, minorBore = 0, minorRim = 0, minorTbc = 0;
    m.minor.forEach(function (mc) {
      minorB += mc.count / strainLife(mat.lcf, Ebl, epsAmp * mc.range, dSig * (1 - mc.range / 2), hotF);
      minorBore += mc.count / strainLife(dm.lcf, dm.E, sb * mc.range / (dm.E / 1e6) / 2, sb * (1 - mc.range / 2), hotFd(dt.bore));
      minorRim += mc.count / strainLife(dm.lcf, dm.E, srim * mc.range / (dm.E / 1e6) / 2, srim * (1 - mc.range / 2), hotFd(dt.rim));
      minorTbc += mc.count * Math.pow(mc.range, 2);
    });
    var cycLife = tbcCycleLife(d, region);
    var hcrit = tgoCritical(d, region);
    var hours = phases.reduce(function (a, p) { return a + p.hours; }, 0);
    // EGT deterioration rates (deg C per flight)
    var reg = REGIONS[region] || REGIONS.clean;
    var sev = Math.exp((c.T4 - 1690) / 100);
    res.rates = {
      creepHot: creepHot, creepRoot: creepRoot, coat: coatD, kpdt: kpdt,
      tbcCyc: (1 + minorTbc) / cycLife, hcrit: hcrit,
      lcfBlade: 1 / Nblade + minorB, discBore: 1 / Nbore + minorBore, discRim: 1 / Nrim + minorRim,
      hcf: hcf, hours: hours,
      egtFoul: 0.004 * reg.erosion, egtEro: 0.0036 * reg.erosion * sev * (hours / 2.5 * 0.3 + 0.7)
    };
    res.TO = TOphase; res.hcf = worstGood; res.vib = { max: vibMax, at: vibAt, limit: VIB_LIMIT };
    res.lcf = { Nblade: Nblade, Nbore: Nbore, Nrim: Nrim, sBore: sb, sRim: srim, dSig: dSig, Tatt: Tatt, discT: dt, thermRoot: thermRoot, Kt: Kt };
    res.burst = discBurst(d, c);
    // EGT margin at the certification corner: full rated take-off, OAT = flat-rate temperature
    var corner = cycleAt(d, { label: 'corner', hours: 0, power: 1, alt: 0, flag: 'to' }, d.engine.flatRateC, 0, health);
    res.egtMargin = d.engine.egtRedlineC - corner.EGT_C;
    res.fuelPenaltyPct = 0.1 * health.dEGT + 50 * Math.max(-0.02, d.blade.coolFrac - 0.03);
    return res;
  }

  // ---------------------------------------------------------------------------
  // 10. Whole life: fly thousands of cycles fast, with maintenance
  // ---------------------------------------------------------------------------
  var COSTS = { shopVisit: 2.4e6, bladeSet: 1.5e6, recoat: 0.35e6, disc: 0.45e6, unscheduled: 0.6e6, rebalance: 0.15e6, fuelKgPerEFH: 1250 };

  function runLife(designIn, opsIn, opt) {
    opt = opt || {};
    var d = normalizeDesign(designIn), ops = normalizeOps(opsIn);
    var mat = BLADE_MATERIALS[d.blade.material];
    var dm = DISC_MATERIALS[d.disc.material];
    var horizon = opt.horizon || ops.policy.horizon || 60000;
    var s = newState(d);
    var hist = [], events = [];
    var cost = { maint: 0, fuelExtra: 0, sv: 0, unscheduled: 0 };
    var first = flight(d, ops, s);
    var discCert = 1 / Math.max(first.rates.discBore, first.rates.discRim) / 3;    // certified LLP life (cycles): mean / 3
    discCert = Math.min(discCert, 40000);   // about: LLP lives are capped by certification test evidence
    discCert = Math.floor(discCert / 100) * 100;
    var lastSV = 0, svIntervals = [];
    var maxBlocks = 40000, blocks = 0;
    var lastFlight = first;
    function bladeLife(st) {
      var tbcOn = !(mat.ceramic || d.blade.tbc === 'none');
      return Math.max(st.creepHot, st.creepRoot, st.coat, st.lcfBlade * 3, st.hcf);
    }
    function record(fl) {
      hist.push({ c: s.cycles, h: s.hours, egt: fl.egtMargin, creep: Math.max(s.creepHot, s.creepRoot), coat: s.coat,
        tbc: (mat.ceramic || d.blade.tbc === 'none') ? null : (s.tbcSpalled ? 1 : Math.min(1, s.tgo / fl.rates.hcrit + s.tbcCyc)),
        lcfB: s.lcfBlade * 3, disc: s.discCycles / discCert, vib: fl.vib.max, hcf: s.hcf, Tm: fl.TO.th.hot.Tmean, Tbc: fl.TO.th.hot.Tbc, spalled: s.tbcSpalled });
    }
    var fl = first, grounded = false;
    while (s.cycles < horizon && blocks < maxBlocks && cost.sv < 400) {
      blocks++;
      if (blocks > 1) fl = flight(d, ops, s);
      lastFlight = fl;
      record(fl);
      if (opt.onBlock && opt.onBlock(s, hist[hist.length - 1]) === false) break;
      var r = fl.rates;
      // 1. removal decisions for the engine as it is now
      var reasons = [];
      if (fl.egtMargin <= 0) reasons.push({ k: 'egt', t: 'EGT margin used up' });
      if (s.creepHot >= 1 || s.creepRoot >= 1) reasons.push({ k: 'creep', t: 'Blade creep limit reached (blades stretching toward the casing)' });
      if (s.coat >= 1) reasons.push({ k: 'coat', t: 'Coating oxidised through: bare blade metal burning away' });
      if (s.lcfBlade * 3 >= 1) reasons.push({ k: 'lcfB', t: 'Blade root low-cycle-fatigue life reached' });
      if (s.hcf >= 1) reasons.push({ k: 'hcf', t: 'High-cycle fatigue crack: blade vibrating at resonance', unsched: true, danger: true });
      if (s.discCycles >= discCert) reasons.push({ k: 'llp', t: 'Disc reached its certified cycle limit (life-limited part)' });
      if (fl.vib.max >= VIB_LIMIT) reasons.push({ k: 'vib', t: 'Vibration over the limit: rotor unbalance', unsched: true });
      if (reasons.length && s.cycles > lastSV) {
        var unsched = reasons.some(function (x) { return x.unsched; });
        var interval = s.cycles - lastSV;
        svIntervals.push(interval);
        var work = ['performance restoration'];
        var c0 = COSTS.shopVisit;
        var replaceBlades = Math.max(s.creepHot, s.creepRoot) >= ops.policy.bladeReplaceAt || s.lcfBlade * 3 >= 0.9 || s.hcf >= 1;
        if (replaceBlades) {
          c0 += COSTS.bladeSet * mat.cost; work.push('new HPT blades');
          s.creepHot = 0; s.creepRoot = 0; s.lcfBlade = 0; s.hcf = 0; s.bladeCycles = 0;
        } else { c0 += COSTS.recoat; work.push('blades stripped and recoated'); }
        s.coat = 0; s.tgo = 0.5; s.tbcCyc = 0; s.tbcSpalled = false;
        var llpLeft = discCert - s.discCycles;
        if (llpLeft <= 0 || (ops.policy.llpSoftTime && llpLeft < 0.8 * interval)) {
          c0 += COSTS.disc * dm.cost; work.push('new HPT disc'); s.discCycles = 0; s.discBore = 0; s.discRim = 0;
        }
        s.ecc = initialEccentricity(d); work.push('rotor rebalanced');
        s.dEGTero *= 0.2; s.dEGTfoul = 0; s.dEGTinit = 0; lastSV = s.cycles;
        if (unsched) { c0 += COSTS.unscheduled; cost.unscheduled++; }
        cost.maint += c0; cost.sv++;
        events.push({ c: s.cycles, type: 'sv', sev: reasons.some(function (x) { return x.danger; }) ? 'danger' : unsched ? 'warn' : 'info',
          title: (unsched ? 'Unscheduled removal' : 'Shop visit') + ' ' + cost.sv + ' after ' + interval.toLocaleString('en-US') + ' flights',
          reasons: reasons, work: work, cost: c0 });
        if (reasons.some(function (x) { return x.k === 'hcf'; })) {
          grounded = true;
          events.push({ c: s.cycles, type: 'grounded', sev: 'danger', title: 'Fleet grounded: the blade design has a resonance',
            text: 'A blade cracked from vibration within ' + interval.toLocaleString('en-US') + ' flights. New blades of the same design would crack again, so the authorities would ground the fleet until the resonance is designed out: move the crossing, add damping, or change the vane count.' });
          break;
        }
        continue;   // re-evaluate the restored engine before flying on
      }
      // 2. fly a block of n identical flights
      var tbcOn = !(mat.ceramic || d.blade.tbc === 'none') && !s.tbcSpalled;
      var maxRate = Math.max(r.creepHot, r.creepRoot, r.coat, r.lcfBlade * 3, r.hcf, 1 / discCert,
        tbcOn ? (r.tbcCyc + r.kpdt / Math.max(1e-6, 2 * s.tgo * r.hcrit)) : 0, 1e-9);
      var egtRate = r.egtEro + r.egtFoul + 12 / 600 * Math.exp(-(s.cycles - lastSV) / 600);
      var n = Math.floor(clamp(Math.min(0.02 / maxRate, Math.max(1, fl.egtMargin) / Math.max(egtRate, 1e-9) * 0.25 + 1), 1, opt.maxBlock || 200));
      n = Math.min(n, horizon - s.cycles);
      if (ops.policy.washEvery > 0) n = Math.max(1, Math.min(n, ops.policy.washEvery - s.sinceWash));
      if (s.discCycles < discCert) n = Math.max(1, Math.min(n, discCert - s.discCycles));
      s.creepHot += r.creepHot * n; s.creepRoot += r.creepRoot * n; s.coat += r.coat * n;
      s.lcfBlade += r.lcfBlade * n; s.hcf += r.hcf * n;
      s.discBore += r.discBore * n; s.discRim += r.discRim * n;
      if (tbcOn) { s.tgo = Math.sqrt(s.tgo * s.tgo + r.kpdt * n); s.tbcCyc += r.tbcCyc * n; }
      s.dEGTinit = 12 * (1 - Math.exp(-(s.cycles - lastSV + n) / 600));
      s.dEGTfoul = Math.min(12, s.dEGTfoul + r.egtFoul * n);
      s.dEGTero += r.egtEro * n;
      s.ecc += 2.0e-10 * n * (REGIONS[ops.region] || REGIONS.clean).erosion;
      s.cycles += n; s.hours += r.hours * n; s.sinceWash += n; s.bladeCycles += n; s.discCycles += n;
      cost.fuelExtra += Math.max(0, fl.fuelPenaltyPct) / 100 * COSTS.fuelKgPerEFH * r.hours * n * ops.fuelPrice;
      if (ops.policy.washEvery > 0 && s.sinceWash >= ops.policy.washEvery) { s.dEGTfoul *= 0.3; s.sinceWash = 0; }
      if (tbcOn && (s.tgo / r.hcrit + s.tbcCyc) >= 1) {
        s.tbcSpalled = true;
        var after = flight(d, ops, s);
        events.push({ c: s.cycles, type: 'tbc', sev: 'warn', title: 'Thermal barrier coat spalled at the hot spot',
          dT: after.TO.th.hot.Tmean - fl.TO.th.hot.Tmean,
          text: 'The ceramic flaked off where the hot streak hits. Metal there jumped from about ' + Math.round(K2C(fl.TO.th.hot.Tmean)).toLocaleString('en-US') + ' to ' + Math.round(K2C(after.TO.th.hot.Tmean)).toLocaleString('en-US') + ' \u00b0C at take-off, so creep and oxidation now run much faster.' });
      }
    }
    if (s.cycles >= horizon) { lastFlight = flight(d, ops, s); record(lastFlight); }
    var efh = s.hours;
    var maintPerEFH = cost.maint / Math.max(1, efh);
    var fuelPerEFH = cost.fuelExtra / Math.max(1, efh);
    return {
      design: d, ops: ops, first: first, last: lastFlight, history: hist, events: events, state: s,
      discCert: discCert, cost: cost, maintPerEFH: maintPerEFH, fuelPerEFH: fuelPerEFH, totalPerEFH: maintPerEFH + fuelPerEFH,
      svIntervals: svIntervals, grounded: grounded,
      firstRun: svIntervals.length ? svIntervals[0] : s.cycles,
      firstReasons: events.filter(function (e) { return e.type === 'sv'; }).map(function (e) { return e.reasons; })[0] || [],
      summary: summarize(d, ops, first, discCert)
    };
  }

  // Life of each mechanism for a NEW part at the current conditions (cycles), and which limits first.
  function summarize(d, ops, fl, discCert) {
    var mat = BLADE_MATERIALS[d.blade.material], r = fl.rates;
    var tbcOn = !(mat.ceramic || d.blade.tbc === 'none');
    var tbcLife = null;
    if (tbcOn) {   // solve h(N)/hcrit + N*tbcCyc = 1 with h^2 = 0.25 + kpdt N
      var lo = 0, hi = 1e7;
      for (var i = 0; i < 80; i++) { var mid = (lo + hi) / 2; var v = Math.sqrt(0.25 + r.kpdt * mid) / r.hcrit + mid * r.tbcCyc; if (v < 1) lo = mid; else hi = mid; }
      tbcLife = lo;
    }
    var egtLife = (function () {
      if (fl.egtMargin <= 0) return 0;
      // initial loss + fouling(with wash) + erosion: invert numerically
      var m0 = fl.egtMargin + (d && 0);
      var c = 0, step = 50, wash = ops.policy.washEvery || 0;
      var foul = 0, ero = 0, since = 0;
      while (c < 2e5) {
        c += step; since += step;
        foul = Math.min(12, foul + r.egtFoul * step); ero += r.egtEro * step;
        if (wash > 0 && since >= wash) { foul *= 0.3; since = 0; }
        var loss = 12 * (1 - Math.exp(-c / 600)) + foul + ero;
        if (loss >= m0) return c;
      }
      return 2e5;
    })();
    var items = [
      { k: 'creep', name: 'Creep', life: 1 / Math.max(r.creepHot, r.creepRoot), where: r.creepHot > r.creepRoot ? 'hot spot' : 'root' },
      { k: 'coat', name: tbcOn ? 'Oxidation (under the TBC)' : 'Oxidation', life: 1 / r.coat },
      { k: 'tbc', name: 'TBC spallation', life: tbcLife },
      { k: 'lcfB', name: 'Blade root fatigue (LCF)', life: 1 / (r.lcfBlade * 3) },
      { k: 'hcf', name: 'Vibration fatigue (HCF)', life: r.hcf > 0 ? 1 / r.hcf : Infinity },
      { k: 'llp', name: 'Disc certified life', life: discCert },
      { k: 'egt', name: 'EGT margin', life: egtLife }
    ];
    var blade = items.filter(function (x) { return ['creep', 'coat', 'tbc', 'lcfB', 'hcf'].indexOf(x.k) >= 0 && x.life !== null; });
    var limit = blade.reduce(function (a, b) { return b.life < a.life ? b : a; });
    var all = items.filter(function (x) { return x.life !== null; }).reduce(function (a, b) { return b.life < a.life ? b : a; });
    return { items: items, bladeLimit: limit, firstLimit: all };
  }

  // ---------------------------------------------------------------------------
  // 11. Inputs: schema, normalisation, presets
  // ---------------------------------------------------------------------------
  var SCHEMA = [
    { path: 'blade.material', label: 'Blade alloy', type: 'choice', options: BLADE_MATERIALS, group: 'material' },
    { path: 'blade.coating', label: 'Bond / oxidation coat', type: 'choice', options: COATINGS, group: 'coat' },
    { path: 'blade.tbc', label: 'Thermal barrier coat', type: 'choice', options: TBCS, group: 'coat' },
    { path: 'blade.tbcThk_um', label: 'TBC thickness', unit: 'um', min: 0, max: 500, step: 10, group: 'coat', help: 'Thicker insulates more but stores more strain energy, so it flakes off sooner.' },
    { path: 'blade.cooling', label: 'Cooling scheme', type: 'choice', options: COOLING, group: 'cool' },
    { path: 'blade.coolFrac', label: 'Cooling air', unit: '% of core flow', min: 0, max: 0.08, step: 0.0025, scale: 100, group: 'cool', help: 'Air taken from the compressor that does no work in the turbine: every extra 1% costs about 0.5% fuel.' },
    { path: 'blade.wall_mm', label: 'Blade wall', unit: 'mm', min: 0.4, max: 2.5, step: 0.05, group: 'cool', help: 'Thinner walls let coolant reach the hot face, but leave less metal to oxidise and carry load.' },
    { path: 'blade.span_mm', label: 'Blade height', unit: 'mm', min: 25, max: 80, step: 1, group: 'shape', help: 'Taller blades pass more flow but pull harder on their roots and vibrate at lower frequencies.' },
    { path: 'blade.chord_mm', label: 'Blade chord', unit: 'mm', min: 20, max: 60, step: 1, group: 'shape' },
    { path: 'blade.tOverC', label: 'Thickness / chord', min: 0.12, max: 0.32, step: 0.01, group: 'shape' },
    { path: 'blade.taper', label: 'Taper (tip area / root area)', min: 0.3, max: 1.0, step: 0.05, group: 'shape', help: 'A thinner tip pulls less on the root.' },
    { path: 'blade.count', label: 'Number of blades', min: 40, max: 120, step: 1, group: 'shape' },
    { path: 'blade.damper', label: 'Under-platform friction damper', type: 'bool', group: 'vib' },
    { path: 'engine.ngvCount', label: 'Upstream vanes (forcing order)', min: 12, max: 50, step: 1, group: 'vib' },
    { path: 'engine.nozzleCount', label: 'Fuel nozzles', min: 10, max: 30, step: 1, group: 'vib' },
    { path: 'disc.material', label: 'Disc alloy', type: 'choice', options: DISC_MATERIALS, group: 'disc' },
    { path: 'disc.boreR_mm', label: 'Bore radius', unit: 'mm', min: 40, max: 140, step: 2, group: 'disc' },
    { path: 'disc.webRatio', label: 'Bore thickness / rim thickness', min: 1, max: 5, step: 0.1, group: 'disc', help: 'A fat bore spreads the hoop load: the classic "fir-tree to dumbbell" disc shape.' },
    { path: 'rotor.sfd', label: 'Squeeze-film damper bearing', type: 'bool', group: 'disc' },
    { path: 'rotor.shaftOD_mm', label: 'Shaft diameter', unit: 'mm', min: 60, max: 200, step: 2, group: 'disc' },
    { path: 'rotor.span_mm', label: 'Bearing span', unit: 'mm', min: 400, max: 1600, step: 10, group: 'disc' },
    { path: 'rotor.balanceGrade', label: 'Balance quality (grade)', unit: 'mm/s', min: 0.4, max: 16, step: 0.1, group: 'disc' },
    { path: 'engine.T4TO_K', label: 'Combustor exit at take-off', unit: 'K', min: 1400, max: 2100, step: 5, group: 'engine', help: 'Hotter means more thrust per kilogram of air and better efficiency, and a much harder life for the blade.' },
    { path: 'engine.N2max_rpm', label: 'HP spool max speed', unit: 'rpm', min: 10000, max: 20000, step: 50, group: 'engine' },
    { path: 'engine.rtdf', label: 'Combustor hot-streak factor', min: 0.02, max: 0.2, step: 0.005, group: 'engine' },
    { path: 'engine.OPR_TO', label: 'Overall pressure ratio', min: 15, max: 55, step: 0.5, group: 'engine', help: 'Higher pressure ratio makes the cooling air hotter.' }
  ];
  var OPS_SCHEMA = [
    { path: 'mission', label: 'Mission', type: 'choice', options: MISSIONS },
    { path: 'oatC', label: 'Outside air at take-off', unit: 'C', min: -20, max: 50, step: 1 },
    { path: 'derate', label: 'Take-off derate', unit: '%', min: 0, max: 0.25, step: 0.01, scale: 100 },
    { path: 'region', label: 'Where it flies', type: 'choice', options: REGIONS },
    { path: 'policy.washEvery', label: 'Engine wash every', unit: 'flights', min: 0, max: 2000, step: 50 },
    { path: 'policy.bladeReplaceAt', label: 'Replace blades at shop visit if creep used over', unit: '%', min: 0.2, max: 1.0, step: 0.05, scale: 100 }
  ];

  function getPath(o, p) { return p.split('.').reduce(function (a, k) { return a == null ? a : a[k]; }, o); }
  function setPath(o, p, v) {
    var ks = p.split('.'), x = o;
    for (var i = 0; i < ks.length - 1; i++) { if (typeof x[ks[i]] !== 'object' || x[ks[i]] === null) x[ks[i]] = {}; x = x[ks[i]]; }
    x[ks[ks.length - 1]] = v;
    return o;
  }
  function normalizeDesign(d) {
    var out = deepMerge(DEFAULT_DESIGN, d || {});
    SCHEMA.forEach(function (f) {
      var v = getPath(out, f.path);
      if (f.type === 'choice') { if (!f.options[v]) setPath(out, f.path, getPath(DEFAULT_DESIGN, f.path)); }
      else if (f.type === 'bool') setPath(out, f.path, !!v);
      else { v = Number(v); if (!isFinite(v)) v = getPath(DEFAULT_DESIGN, f.path); setPath(out, f.path, clamp(v, f.min, f.max)); }
    });
    if (BLADE_MATERIALS[out.blade.material].ceramic) { out.blade.coating = 'ebc'; out.blade.tbc = 'none'; }
    else if (out.blade.coating === 'ebc') out.blade.coating = 'ptal';
    if (out.blade.cooling === 'none') out.blade.coolFrac = 0;
    if (out.rotor.shaftID_mm >= out.rotor.shaftOD_mm - 10) out.rotor.shaftID_mm = out.rotor.shaftOD_mm * 0.75;
    return out;
  }
  function normalizeOps(o) {
    var out = deepMerge(DEFAULT_OPS, o || {});
    if (!MISSIONS[out.mission]) out.mission = DEFAULT_OPS.mission;
    if (!REGIONS[out.region]) out.region = DEFAULT_OPS.region;
    out.oatC = clamp(Number(out.oatC) || 0, -40, 55);
    out.derate = clamp(Number(out.derate) || 0, 0, 0.3);
    return out;
  }

  var PRESETS = {
    baseline: { name: 'Today\'s narrowbody blade', design: {}, ops: {} },
    seventies: { name: '1970s blade', design: { blade: { material: 'in738', coating: 'al', tbc: 'none', cooling: 'smooth', coolFrac: 0.045, wall_mm: 1.6, damper: false }, engine: { T4TO_K: 1450, OPR_TO: 22, N2max_rpm: 13500, egtRedlineC: 780 }, disc: { material: 'in718' }, rotor: { sfd: false } }, ops: {} },
    noTBC: { name: 'Same blade, TBC removed', design: { blade: { tbc: 'none' } }, ops: {} },
    desert: { name: 'Gulf hub: hot and dusty', design: {}, ops: { oatC: 40, region: 'dusty', derate: 0.15 } },
    cmc: { name: 'Frontier: CMC blade', design: { blade: { material: 'cmc', cooling: 'ribbed', coolFrac: 0.018, wall_mm: 1.6 }, engine: { T4TO_K: 1800 } }, ops: {} },
    resonance: { name: 'A resonance hiding in the climb', design: { engine: { ngvCount: 20 }, blade: { damper: false } }, ops: {} }
  };

  // ---------------------------------------------------------------------------
  // 12. Plot helpers for the UI
  // ---------------------------------------------------------------------------
  function lmpCurve(matKey) {
    var m = BLADE_MATERIALS[matKey], pts = [];
    for (var s = 60; s <= 900; s *= 1.08) pts.push([lmpOfStress(m, s), s]);
    return pts;
  }
  function discProfile(d, N_rpm) {
    var g = bladeGeom(d), ri = d.disc.boreR_mm / 1000, ro = g.rh - 0.025, pts = [];
    for (var i = 0; i <= 24; i++) { var r = ri + (ro - ri) * i / 24; pts.push([r, discStress(d, N_rpm, r).hoop]); }
    return pts;
  }
  function rotorCurve(d, e) {
    var pts = [], Nm = d.engine.N2max_rpm * 1.15;
    for (var i = 0; i <= 120; i++) { var N = Nm * i / 120; pts.push([N, rotorVib(d, N, e || initialEccentricity(d))]); }
    return pts;
  }

  var ACCURACY = [
    'Engine operating points come from a simple stand-in cycle calibrated to a narrowbody turbofan of about CFM56/LEAP class (take-off T4 about 1,720 K, OPR about 30), or from the simulator core when it is loaded. Neither is any manufacturer\'s data.',
    'Blade temperatures use a one-dimensional thermal network at two spots (hot spot near 55% span, and root). Real blades need 3D conjugate CFD; expect tens of degrees of error.',
    'Creep uses Larson-Miller rupture curves (C = 20) with the allowable time taken as 0.3 x rupture time to stand in for about 1% creep strain. CMSX-4 constants are fitted to the open table in module 08; other alloys are shifted by their quoted temperature advantage.',
    'Oxidation and TBC life use Arrhenius laws and a critical oxide thickness of about 7 um, scaled by coating type, thickness and region. Real spallation scatter is about 3x.',
    'Fatigue uses Coffin-Manson-Basquin with Morrow mean-stress correction and Miner\'s rule, elastic stresses with a notch factor, and certified disc life = mean life / 3 (capped at 40,000 cycles).',
    'Vibration uses a three-mode blade (1F, 1T, 2F) with centrifugal stiffening, single-degree forced response, a Goodman diagram, and a one-mode Jeffcott rotor. Real engines have many coupled modes and mistuning.',
    'EGT deterioration, shop-visit workscopes and costs are rules of thumb, in round numbers, to show the trade-offs, not to price a real engine.'
  ];

  // ---------------------------------------------------------------------------
  // 13. Self-test
  // ---------------------------------------------------------------------------
  function selfTest() {
    var results = [];
    function t(name, fn) {
      try { var r = fn(); results.push({ name: name, pass: r === true || (r && r.pass), detail: r && r.detail }); }
      catch (err) { results.push({ name: name, pass: false, detail: String(err && err.stack || err) }); }
    }
    var D = normalizeDesign({}), O = normalizeOps({});
    var S = newState(D);
    var base = flight(D, O, S);
    function with_(dp, op) { return flight(normalizeDesign(dp || {}), normalizeOps(op || {}), newState(normalizeDesign(dp || {}))); }

    t('Larson-Miller round trip', function () {
      var m = BLADE_MATERIALS.cmsx4, s = 200, T = 1250, th = ruptureHours(m, s, T);
      return { pass: Math.abs(lmp(T, th) - lmpOfStress(m, s)) < 1e-9, detail: th.toFixed(0) + ' h at 977 C / 200 MPa' };
    });
    t('CMSX-4 fit matches module 08 creep table within 2.5x', function () {
      var tests = [[850, 470, 1795.7], [900, 330, 1221.2], [950, 270, 721.1], [1000, 210, 654.2], [1050, 170, 222.8]];
      var worst = 0;
      tests.forEach(function (x) { var r = ruptureHours(BLADE_MATERIALS.cmsx4, x[1], C2K(x[0])) / x[2]; worst = Math.max(worst, r > 1 ? r : 1 / r); });
      return { pass: worst < 2.5, detail: 'worst ratio ' + worst.toFixed(2) };
    });
    t('Baseline take-off numbers are realistic', function () {
      var c = base.TO.cyc, h = base.TO.th.hot;
      var ok = c.T4 > 1550 && c.T4 < 1800 && c.T3 > 780 && c.T3 < 930 && K2C(h.Tmean) > 900 && K2C(h.Tmean) < 1100 && base.TO.sRoot > 150 && base.TO.sRoot < 350;
      return { pass: ok, detail: 'T4 ' + c.T4.toFixed(0) + ' K, T3 ' + c.T3.toFixed(0) + ' K, hot-spot metal ' + K2C(h.Tmean).toFixed(0) + ' C, root stress ' + base.TO.sRoot.toFixed(0) + ' MPa' };
    });
    t('Heat flux is continuous through every layer', function () {
      var h = base.TO.th.hot, q = h.q;
      var a = (h.Taw - h.Ts) / h.R.gas, b = h.R.tbc > 0 ? (h.Ts - h.Tbc) / h.R.tbc : q, c = (h.Tbc - h.Tmi) / h.R.metal;
      return Math.abs(a - q) / q < 1e-6 && Math.abs(b - q) / q < 1e-6 && Math.abs(c - q) / q < 1e-6;
    });
    t('Thicker TBC makes the metal cooler', function () {
      var a = with_({ blade: { tbcThk_um: 100 } }).TO.th.hot.Tmean, b = with_({ blade: { tbcThk_um: 300 } }).TO.th.hot.Tmean;
      return { pass: b < a - 10, detail: (a - b).toFixed(0) + ' K cooler' };
    });
    t('More cooling air: cooler metal, more fuel', function () {
      var a = with_({ blade: { coolFrac: 0.02 } }), b = with_({ blade: { coolFrac: 0.045 } });
      return { pass: b.TO.th.hot.Tmean < a.TO.th.hot.Tmean && b.fuelPenaltyPct > a.fuelPenaltyPct, detail: 'metal ' + (a.TO.th.hot.Tmean - b.TO.th.hot.Tmean).toFixed(0) + ' K cooler, fuel +' + (b.fuelPenaltyPct - a.fuelPenaltyPct).toFixed(2) + '%' };
    });
    t('Cooling effectiveness stays between 0 and 1', function () {
      var ok = true;
      ['none', 'smooth', 'ribbed', 'filmRound', 'filmShaped', 'effusion'].forEach(function (k) { var p = with_({ blade: { cooling: k } }).TO.th.hot.phi; if (!(p >= -0.01 && p < 1)) ok = false; });
      return ok;
    });
    t('Hot day: hotter, shorter creep life', function () {
      var a = summarize(D, O, base, 1e9).items[0].life, f = with_({}, { oatC: 40 }), b = summarize(D, normalizeOps({ oatC: 40 }), f, 1e9).items[0].life;
      return { pass: f.TO.cyc.T4 > base.TO.cyc.T4 && b < a, detail: 'creep life ' + Math.round(a) + ' -> ' + Math.round(b) + ' flights' };
    });
    t('Derate extends creep life', function () {
      var a = with_({}, { derate: 0 }).rates.creepHot, b = with_({}, { derate: 0.2 }).rates.creepHot;
      return { pass: b < a * 0.7, detail: 'creep rate x' + (b / a).toFixed(2) };
    });
    t('Better alloy, longer creep life', function () {
      var keys = ['in738', 'mm247ds', 'cmsx4', 'sx3', 'sx4'], prev = Infinity, ok = true;
      keys.forEach(function (k) { var r = with_({ blade: { material: k } }).rates.creepHot; if (r >= prev) ok = false; prev = r; });
      return ok;
    });
    t('Root stress scales with speed squared', function () {
      var a = centrifugalStress(D, 10000, 0), b = centrifugalStress(D, 20000, 0);
      return Math.abs(b / a - 4) < 1e-9;
    });
    t('Uniform-blade stress matches rho w^2 (rt^2 - rh^2) / 2', function () {
      var d = normalizeDesign({ blade: { taper: 1 } }), g = bladeGeom(d), w = 14500 * Math.PI / 30;
      var exact = BLADE_MATERIALS.cmsx4.rho * w * w * (g.rt * g.rt - g.rh * g.rh) / 2 / 1e6, num = centrifugalStress(d, 14500, 0);
      return { pass: Math.abs(num / exact - 1) < 1e-3, detail: num.toFixed(1) + ' vs ' + exact.toFixed(1) + ' MPa' };
    });
    t('Disc bore stress matches the Lame rotating-annulus formula', function () {
      var d = normalizeDesign({ disc: { webRatio: 1 }, blade: { count: 40 } });
      var m = DISC_MATERIALS.pm, w = 12000 * Math.PI / 30, ri = 0.08, ro = bladeGeom(d).rh - 0.025;
      var s = discStress(d, 12000, ri);
      var rotExact = (3 + NU) / 4 * m.rho * w * w * (ro * ro + (1 - NU) / (3 + NU) * ri * ri) / 1e6;
      return { pass: Math.abs(s.rot / rotExact - 1) < 1e-9, detail: s.rot.toFixed(0) + ' MPa' };
    });
    t('Strain-life solver inverts Coffin-Manson-Basquin', function () {
      var p = BLADE_MATERIALS.cmsx4.lcf, E = 120e9, N = 12345;
      var amp = p.sf / (E / 1e6) * Math.pow(2 * N, p.b) + p.ef * Math.pow(2 * N, p.c);
      return Math.abs(strainLife(p, E, amp, 0) / N - 1) < 1e-3;
    });
    t('Campbell crossings lie on both lines', function () {
      var cb = campbell(D, 1250), ok = cb.crossings.length > 0;
      cb.crossings.forEach(function (c) { var m = cb.modes.filter(function (x) { return x.id === c.mode; })[0]; if (Math.abs(modeFreq(m, c.N_rpm) - c.f) > 1e-6 * c.f) ok = false; });
      return { pass: ok, detail: cb.crossings.length + ' crossings below 110% speed' };
    });
    t('Friction damper cuts resonant stress', function () {
      var cb = campbell(D, 1250).crossings[0];
      var a = vibStress(normalizeDesign({ blade: { damper: false } }), cb.N_rpm, 1250).sigma, b = vibStress(normalizeDesign({ blade: { damper: true } }), cb.N_rpm, 1250).sigma;
      return { pass: b < a / 3, detail: a.toFixed(0) + ' -> ' + b.toFixed(0) + ' MPa' };
    });
    t('Jeffcott rotor peaks at its critical speed', function () {
      var d = normalizeDesign({ rotor: { sfd: false } }), ro = rotor(d), e = 1e-6;
      var at = rotorVib(d, ro.Ncr_rpm, e) / (ro.wcr * 1000), below = rotorVib(d, ro.Ncr_rpm * 0.7, e), above = rotorVib(d, ro.Ncr_rpm * 1.3, e), peak = rotorVib(d, ro.Ncr_rpm, e);
      return { pass: peak > below && peak > above && Math.abs(at / (e / (2 * ro.zeta)) - 1) < 1e-6, detail: 'critical ' + Math.round(ro.Ncr_rpm) + ' rpm' };
    });
    t('Burst margin falls when the disc is spun faster', function () {
      var a = discBurst(D, base.TO.cyc).burstSpeed, b = discBurst(normalizeDesign({ engine: { N2max_rpm: 18000 } }), base.TO.cyc).burstSpeed;
      return { pass: b < a && a > 1.22, detail: 'burst at ' + (a * 100).toFixed(0) + '% speed' };
    });
    t('Uncooled bare blade in a modern core dies almost at once', function () {
      var f = with_({ blade: { cooling: 'none', tbc: 'none', coating: 'none' } });
      var s = summarize(normalizeDesign({ blade: { cooling: 'none', tbc: 'none', coating: 'none' } }), O, f, 1e9);
      return { pass: s.bladeLimit.life < 50, detail: 'about ' + s.bladeLimit.life.toFixed(1) + ' flights, metal ' + K2C(f.TO.th.hot.Tmean).toFixed(0) + ' C' };
    });
    t('Dust shortens TBC life (CMAS)', function () {
      return tgoCritical(D, 'dusty') < tgoCritical(D, 'clean') && tbcCycleLife(D, 'dusty') < tbcCycleLife(D, 'clean');
    });
    t('Spalled TBC raises hot-spot metal temperature', function () {
      var s2 = newState(D); s2.tbcSpalled = true;
      var a = base.TO.th.hot.Tmean, b = flight(D, O, s2).TO.th.hot.Tmean;
      return { pass: b > a + 30, detail: '+' + (b - a).toFixed(0) + ' K' };
    });
    t('Baseline life is in the real-world range', function () {
      var L = runLife({}, {});
      var s = L.summary, blade = s.bladeLimit.life, egt = s.items.filter(function (x) { return x.k === 'egt'; })[0].life;
      var ok = blade > 10000 && blade < 60000 && L.discCert >= 15000 && L.discCert <= 40000 && base.egtMargin > 70 && base.egtMargin < 140 && egt > 6000 && egt < 30000;
      return { pass: ok, detail: 'blade ' + Math.round(blade) + ' (' + s.bladeLimit.name + '), disc ' + L.discCert + ', EGT margin new ' + base.egtMargin.toFixed(0) + ' C lasting about ' + egt + ' flights, first shop visit ' + L.firstRun };
    });
    t('Shop visit restores EGT margin', function () {
      var L = runLife({}, { policy: { horizon: 40000 } }), sv = L.events.filter(function (e) { return e.type === 'sv'; })[0];
      if (!sv) return { pass: false, detail: 'no shop visit in 40k flights' };
      var at = L.history.filter(function (h) { return h.c === sv.c; }), before = at[0], after = at[at.length - 1];
      return { pass: after.egt > before.egt + 15, detail: before.egt.toFixed(0) + ' -> ' + after.egt.toFixed(0) + ' C at flight ' + sv.c };
    });
    t('Block size does not change the answer (within 3%)', function () {
      var a = runLife({}, { policy: { horizon: 8000, washEvery: 0 } }, { maxBlock: 5 }).state, b = runLife({}, { policy: { horizon: 8000, washEvery: 0 } }, { maxBlock: 200 }).state;
      var r = b.creepHot / a.creepHot, r2 = b.dEGTero / a.dEGTero;
      return { pass: Math.abs(r - 1) < 0.03 && Math.abs(r2 - 1) < 0.03, detail: 'creep ratio ' + r.toFixed(4) + ', erosion ratio ' + r2.toFixed(4) };
    });
    t('Deterministic', function () { return JSON.stringify(runLife({}, { policy: { horizon: 5000 } }).history) === JSON.stringify(runLife({}, { policy: { horizon: 5000 } }).history); });
    t('No NaN across 150 random designs', function () {
      var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
      var bad = 0, first = '';
      for (var i = 0; i < 150; i++) {
        var dd = {}, oo = {};
        SCHEMA.forEach(function (f) {
          var v = f.type === 'choice' ? Object.keys(f.options)[Math.floor(rnd() * Object.keys(f.options).length)] : f.type === 'bool' ? rnd() > 0.5 : f.min + (f.max - f.min) * rnd();
          setPath(dd, f.path, v);
        });
        OPS_SCHEMA.forEach(function (f) { setPath(oo, f.path, f.type === 'choice' ? Object.keys(f.options)[Math.floor(rnd() * Object.keys(f.options).length)] : f.min + (f.max - f.min) * rnd()); });
        var L = runLife(dd, oo, { horizon: 2000 });
        var h = L.history[L.history.length - 1];
        var vals = [h.egt, h.creep, h.coat, h.lcfB, h.disc, h.vib, h.Tm, L.totalPerEFH, L.summary.bladeLimit.life];
        if (vals.some(function (v) { return typeof v !== 'number' || isNaN(v); })) { bad++; if (!first) first = JSON.stringify(dd).slice(0, 200); }
      }
      return { pass: bad === 0, detail: bad + ' bad' + (first ? ': ' + first : '') };
    });
    t('CMC blade uses an EBC and no TBC', function () {
      var d = normalizeDesign({ blade: { material: 'cmc', tbc: 'ebpvd' } });
      return d.blade.coating === 'ebc' && d.blade.tbc === 'none';
    });
    t('Every preset runs', function () {
      var ok = true, detail = [];
      Object.keys(PRESETS).forEach(function (k) { var L = runLife(PRESETS[k].design, PRESETS[k].ops, { horizon: 20000 }); detail.push(k + ': ' + Math.round(L.summary.bladeLimit.life) + ' (' + L.summary.bladeLimit.k + ')'); if (!isFinite(L.totalPerEFH)) ok = false; });
      return { pass: ok, detail: detail.join(', ') };
    });
    t('Preset "resonance" really has a damaging crossing; baseline does not', function () {
      var r = PRESETS.resonance, f = flight(normalizeDesign(r.design), normalizeOps(r.ops), newState(normalizeDesign(r.design)));
      return { pass: f.hcf.margin < 1 && base.hcf.margin > 1.3, detail: 'Goodman margin ' + f.hcf.margin.toFixed(2) + ' (baseline ' + base.hcf.margin.toFixed(2) + ')' };
    });
    t('Baseline rotor critical speed stays clear of the operating band', function () {
      var ro = rotor(D), idle = D.engine.N2max_rpm * 0.62;
      return { pass: ro.Ncr_rpm < idle * 0.8 || ro.Ncr_rpm > D.engine.N2max_rpm * 1.2, detail: Math.round(ro.Ncr_rpm) + ' rpm vs idle ' + Math.round(idle) };
    });
    var passed = results.filter(function (r) { return r.pass; }).length;
    return { passed: passed, failed: results.length - passed, results: results };
  }

  return {
    version: VERSION, ACCURACY: ACCURACY,
    BLADE_MATERIALS: BLADE_MATERIALS, COATINGS: COATINGS, TBCS: TBCS, COOLING: COOLING, DISC_MATERIALS: DISC_MATERIALS,
    MISSIONS: MISSIONS, REGIONS: REGIONS, PRESETS: PRESETS, SCHEMA: SCHEMA, OPS_SCHEMA: OPS_SCHEMA, COSTS: COSTS, VIB_LIMIT: VIB_LIMIT, DWELL_BAND: DWELL_BAND,
    DEFAULT_DESIGN: DEFAULT_DESIGN, DEFAULT_OPS: DEFAULT_OPS,
    normalizeDesign: normalizeDesign, normalizeOps: normalizeOps, getPath: getPath, setPath: setPath, deepMerge: deepMerge,
    isa: isa, standInCycle: standInCycle, useCore: useCore, coreInfo: coreInfo, cycleAt: cycleAt, phaseList: phaseList,
    bladeGeom: bladeGeom, centrifugalStress: centrifugalStress, bladeThermal: bladeThermal, thermalStress: thermalStress,
    ruptureHours: ruptureHours, creepAllowHours: creepAllowHours, lmp: lmp, lmpOfStress: lmpOfStress, lmpCurve: lmpCurve,
    coatingHours: coatingHours, kp: kp, tgoCritical: tgoCritical, tbcCycleLife: tbcCycleLife, strainLife: strainLife,
    discStress: discStress, discBurst: discBurst, discProfile: discProfile, discTemps: discTemps,
    bladeModes: bladeModes, modeFreq: modeFreq, campbell: campbell, vibStress: vibStress, bladeDamping: bladeDamping,
    rotor: rotor, rotorVib: rotorVib, rotorCurve: rotorCurve, initialEccentricity: initialEccentricity,
    newState: newState, flight: flight, runLife: runLife, summarize: summarize, selfTest: selfTest,
    C2K: C2K, K2C: K2C
  };
});

if (typeof module === 'object' && module.exports && require.main === module) {
  var r = module.exports.selfTest();
  r.results.forEach(function (x) { console.log((x.pass ? 'PASS ' : 'FAIL ') + x.name + (x.detail ? '  [' + x.detail + ']' : '')); });
  console.log('\n' + r.passed + ' passed, ' + r.failed + ' failed');
  process.exitCode = r.failed ? 1 : 0;
}
