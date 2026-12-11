/* Shape Lab physics adapter: maps the lab design (DESIGN.md 11.2, learner units) onto physics.js
   (window.ShapeLabPhysics) and the whole-engine bridge (window.ShapeLabBridge), and returns the result shape of
   DESIGN.md 11.3. It owns unit conversion, the preset designs, caching by design hash, try/catch and the
   part-now / engine-later scheduling. The UI and scene read only its output, never the libraries.
   UMD: browser installs ShapeLab.physics; Node: require('./sl-physics-adapter.js')(ShapeLab, P, Bridge, DATA). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory;
  else if (root.ShapeLab) {
    try { factory(root.ShapeLab, root.ShapeLabPhysics, root.ShapeLabBridge || null, root.ShapeLabData, root); }
    catch (e) { console.error('[ShapeLab] physics adapter failed to start', e); }
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (SL, P, Bridge, DATA, win) {
  'use strict';
  if (!P) throw new Error('Shape Lab needs physics.js (window.ShapeLabPhysics).');
  const U = SL.util, clone = U.clone, K0 = 273.15;
  const now = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());
  const r1 = (v, s) => Math.round(v / s) * s;
  const fin = v => typeof v === 'number' && isFinite(v);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const deg = Math.PI / 180;
  const SLS = { alt: 0, M: 0, dT: 0 };

  /* ------------------------------------------------------------------ physics presets merged with lab overrides */
  function deepMerge(a, b) { const o = Array.isArray(a) ? a.slice() : Object.assign({}, a); for (const k of Object.keys(b || {})) { const v = b[k]; o[k] = (v && typeof v === 'object' && !Array.isArray(v) && o[k] && typeof o[k] === 'object' && !Array.isArray(o[k])) ? deepMerge(o[k], v) : clone(v); } return o; }
  const PRESET_BY_ID = {}; for (const p of DATA.ENGINE_PRESETS) PRESET_BY_ID[p.id] = p;
  function baseArch(id) {
    const p = PRESET_BY_ID[id] || DATA.ENGINE_PRESETS[0];
    let a = deepMerge(clone(P.ARCH_DEFAULTS), P.preset(p.physics));
    if (p.override) a = deepMerge(a, p.override);
    if (p.override && p.override.stages) a.stages = Object.assign({ fan: 0, booster: 0, hpc: 1, hpt: 1, lpt: 0, ipt: 0 }, p.override.stages);
    a.fan = Object.assign({}, a.fan); a.hpcStage = Object.assign({}, a.hpcStage); a.hpt = Object.assign({}, a.hpt);
    /* engines with no fan still get a fan, sized for their airflow, in case the learner adds bypass */
    if (!(a.stages.fan > 0) || !a.fan.tipR) {
      const s = Math.sqrt(a.W2 / 1060);
      a.fan = Object.assign({}, P.BLADE_DEFAULTS.fan, { tipR: 1.41 * s, hubR: 0.423 * s, rpm: 2800 / s, chord: 0.45 * s, tipClearance: 0.0015 * s, designPR: 1.6, sweepDeg: 10, bladeCount: 22, material: 'titanium' });
    }
    return a;
  }
  const naturalCool = T4K => { const Ke = P.CONSTANTS.engine; return (T4K - Ke.coolT4Start) / (Ke.coolT4Ref - Ke.coolT4Start) * Ke.coolFracRef; };
  const techOf = y => DATA.TECH[y] || DATA.TECH[2000];
  const mat = (m, part) => { const ok = DATA.MATERIALS[part].map(x => x[0]); return ok.includes(m) ? m : ok[0]; };

  /* ------------------------------------------------------------------ preset -> lab design (extraction) */
  const presetCache = {};
  function presetDesign(id) {
    if (!PRESET_BY_ID[id]) id = DATA.ENGINE_PRESETS[0].id;
    if (presetCache[id]) return clone(presetCache[id]);
    const pre = PRESET_BY_ID[id], A = baseArch(id), tech = pre.tech || 2000;
    const eng = P.engine(A, SLS), det = (eng.cards && eng.cards._detail) || {};
    const fanDet = det.fan || P.bladeRow(Object.assign({}, A.fan, { kind: 'fan', massFlow: A.W2 }));
    const fanD = Object.assign({}, P.BLADE_DEFAULTS.fan, A.fan), hpcD = Object.assign({}, P.BLADE_DEFAULTS.compressor, A.hpcStage);
    const hpcDet = det.hpc ? det.hpc.stage : P.bladeRow(Object.assign({ kind: 'compressor', rpm: A.N2 }, A.hpcStage));
    const hptDet = det.hpt;
    const rowOf = (res, d, rpm, part) => {
      const g = res.geometry, secs = g.sections, span = d.tipR - d.hubR;
      return { stagger: Math.round(90 - g.stagger), camber: Math.round(g.camber), twist: Math.max(0, Math.round(secs[2].stagger - secs[0].stagger)), count: d.bladeCount,
        chord: Math.round(d.chord / span * 100), taper: 0.9, tc: r1(d.thicknessRatio * 100, 0.5), sweep: Math.round(d.sweepDeg || 0), lean: 0,
        hubTip: +(d.hubR / d.tipR).toFixed(2), clearance: +(d.tipClearance / span * 100).toFixed(1), tipSpeed: r1(rpm * 2 * Math.PI * d.tipR / 60, 5), material: mat(d.material, part) };
    };
    const fanRow = rowOf(fanDet, fanD, fanD.rpm, 'fan'), compRow = rowOf(hpcDet, hpcD, A.N2, 'comp');
    let turbRow;
    if (hptDet) {
      const d = hptDet.design, span = d.tipR - d.hubR, m = hptDet.mid, metal = Math.abs((m.beta2 + m.beta3) / 2);
      turbRow = { stagger: Math.round(90 - metal), camber: Math.round(m.beta2 - m.beta3), twist: Math.max(0, Math.round(Math.abs(hptDet.tip.beta3 - hptDet.hub.beta3))), count: d.bladeCount || hptDet.stage.bladeCount || 70,
        chord: Math.round(d.chord / span * 100), taper: 0.9, tc: 12, sweep: 0, lean: 0, hubTip: +(d.hubR / d.tipR).toFixed(2), clearance: +(d.tipClearance / span * 100).toFixed(1),
        tipSpeed: r1(d.rpm * 2 * Math.PI * d.tipR / 60, 5), material: mat(d.material, 'turb'), reaction: +(d.reaction).toFixed(2), phi: +(d.flowCoefficient).toFixed(2) };
    } else turbRow = { stagger: 38, camber: 88, twist: 12, count: 70, chord: 50, taper: 0.9, tc: 12, sweep: 0, lean: 0, hubTip: 0.82, clearance: 0.5, tipSpeed: 480, material: 'nickel-sx', reaction: 0.42, phi: 0.55 };
    const comb = det.combustor || P.combustor(A.combustor);
    const concept = comb.concept || 'conventional';
    const phiPZ0 = ({ conventional: 1.0, rql: 1.8, 'lean-premix': 0.6 })[concept];
    const nz = A.mixedExhaust ? A.nozzle.mixed : A.nozzle.core, ramps = (A.inlet && A.inlet.ramps) || [];
    const condId = pre.cond || 'takeoff', cond = clone((DATA.CONDITIONS.find(c => c.id === condId) || DATA.CONDITIONS[0]).cond);
    const opr = eng.OPR || (eng.cards ? eng.cards.fan.PRcore * eng.cards.booster.PR * P.CONSTANTS.engine.piICD * eng.cards.hpc.PR : 20);
    const T4C = A.T4 - K0;
    const cool = Math.max(0, Math.round(naturalCool(A.T4) * techOf(tech).coolFactor * 100));
    const isRamp = A.inlet && A.inlet.type === 'ramp';
    const design = {
      v: 1, preset: id, cond,
      arch: { spools: A.spools, bpr: +(A.bypassRatio || 0).toFixed(1), opr: r1(opr, 0.5), t4: r1(T4C, 10), fpr: +((fanD.designPR || 1.6)).toFixed(2), fprAuto: false,
        geared: !!A.gearedFan, gearRatio: A.gearRatio || 3, exhaust: A.mixedExhaust ? 'mixed' : 'separate', hpcType: A.lastStageCentrifugal ? 'centrifugal' : 'axial',
        stages: { fan: A.stages.fan || 0, lpc: A.spools === 3 ? 3 : (A.stages.booster || 0), ipc: A.spools === 3 ? (A.stages.booster || 6) : 6, hpc: A.stages.hpc, hpt: A.stages.hpt || 1, ipt: A.spools === 3 ? (A.stages.ipt || 1) : 1, lpt: A.stages.lpt || 0 },
        cooling: Math.min(30, cool), coolingAuto: true, afterburner: !!(pre.lab && pre.lab.afterburner), abT: 1700, flow: r1(A.W2, 5), tech },
      inlet: { type: isRamp ? (ramps.length > 1 ? 'ramp2' : 'ramp1') : 'pitot', ramp1: ramps[0] != null ? ramps[0] : 10, ramp2: ramps[1] != null ? ramps[1] : 12, throat: 80, demand: 100,
        lip: r1(1 + ((A.inlet && A.inlet.contractionRatio || 1.25) - 1.05) / 0.55 * 7, 0.5), ld: 1.5, bleed: 0 },
      rows: { fan: fanRow, comp: compRow, turb: turbRow },
      comb: { layout: comb.type || 'annular', strategy: concept, primaryAir: clamp(Math.round((comb.phiOverall || 0.45) / phiPZ0 * 100), 15, 85),
        length: +(A.combustor.linerLD || 3).toFixed(1), dp: +(((A.combustor.linerDpP || 0.03)) * 100).toFixed(1),
        nozzles: comb.type === 'annular' || !comb.type ? 18 : (A.combustor.nCans || 10), coolAir: clamp(Math.ceil((comb.coolingAirNeeded || comb.coolingAirFraction || 0.25) * 100) + 2, 10, 45), swirl: 0.8, fuel: 'jetA' },
      nozzle: { type: nz && nz.type === 'cd' ? 'cd' : 'conv', ar: nz && nz.type === 'cd' ? +(nz.AeAt || 1.5).toFixed(2) : 1.6, throat: 100, half: Math.round((nz && nz.divergentHalfAngleDeg) || 10), chev: 0, chevDepth: 8 },
      rig: { blade: { linked: true, speed: 100, flow: 100 }, comb: { linked: true, p3: null, t3: null, far: null } }
    };
    presetCache[id] = design;
    return clone(design);
  }

  /* ------------------------------------------------------------------ lab design -> physics architecture */
  const cache = { opr: new Map(), fpr: new Map(), engine: new Map(), phiOverall: new Map() };
  const lru = (m, k, v, n) => { m.set(k, v); if (m.size > (n || 60)) m.delete(m.keys().next().value); return v; };

  function rowDeltas(row, pre) {
    return { staggerDelta: -(row.stagger - pre.stagger), camberDelta: row.camber - pre.camber, twistFactor: pre.twist > 0.5 ? row.twist / pre.twist : 1 };
  }
  const taperFactor = t => 0.6 * (1 + 2 * t) / 2.8;
  /* architecture without the opr / fpr solves (those wrap it) */
  function archCore(d) {
    const pre = presetDesign(d.preset), A = baseArch(d.preset), a = d.arch;
    const bpr = a.bpr < 0.05 ? 0 : a.bpr, bpr0 = A.bypassRatio || 0;
    const s = Math.sqrt(a.flow / A.W2), sc = Math.sqrt((a.flow / (1 + bpr)) / (A.W2 / (1 + bpr0)));
    const T4K = a.t4 + K0;
    A.W2 = a.flow; A.T4 = T4K; A.bypassRatio = bpr; A.spools = a.spools;
    A.gearedFan = !!a.geared && bpr > 0; A.gearRatio = a.gearRatio; A.mixedExhaust = a.exhaust === 'mixed' && bpr > 0;
    A.lastStageCentrifugal = a.hpcType === 'centrifugal';
    if (A.lastStageCentrifugal && !(A.centrifugal && A.centrifugal.tipR)) A.centrifugal = { tipR: (A.hpcStage.tipR || 0.38) * 1.1, backsweepDeg: 30, bladeCount: 20, flowCoefficient: 0.25 };
    if (A.centrifugal && A.centrifugal.tipR) A.centrifugal = Object.assign({}, A.centrifugal, { tipR: A.centrifugal.tipR * sc });
    const st = a.stages;
    A.stages = { fan: bpr > 0 ? Math.max(1, (A.stages.fan || 0) || st.fan || 1) : 0, booster: a.spools === 3 ? st.ipc : st.lpc, hpc: st.hpc, hpt: st.hpt, lpt: st.lpt, ipt: a.spools === 3 ? Math.max(1, st.ipt) : 0 };
    if (a.spools === 3 && !A.ipRpm) A.ipRpm = A.N2 * 0.7;
    /* fan: scaled with airflow, then the learner's row */
    const fan = Object.assign({}, P.BLADE_DEFAULTS.fan, A.fan), fr = d.rows.fan;
    fan.tipR *= s; fan.hubR = fr.hubTip * fan.tipR; const fspan = fan.tipR - fan.hubR;
    fan.rpm = fr.tipSpeed / (2 * Math.PI * fan.tipR) * 60; fan.chord = fr.chord / 100 * fspan; fan.bladeCount = Math.round(fr.count);
    fan.thicknessRatio = fr.tc / 100; fan.sweepDeg = fr.sweep; fan.tipClearance = fr.clearance / 100 * fspan; fan.material = fr.material; fan.taperFactor = taperFactor(fr.taper);
    Object.assign(fan, rowDeltas(fr, pre.rows.fan));
    fan.designPR = a.fpr;
    A.fan = fan;
    /* core compressor rows scale with core airflow */
    const hpc = Object.assign({}, P.BLADE_DEFAULTS.compressor, A.hpcStage), cr = d.rows.comp;
    hpc.tipR *= sc; hpc.hubR = cr.hubTip * hpc.tipR; const cspan = hpc.tipR - hpc.hubR;
    A.N2 = cr.tipSpeed / (2 * Math.PI * hpc.tipR) * 60; if (A.ipRpm) A.ipRpm = A.ipRpm * (pre.rows.comp.tipSpeed ? 1 : 1) / sc;
    hpc.chord = cr.chord / 100 * cspan; hpc.bladeCount = Math.round(cr.count); hpc.thicknessRatio = cr.tc / 100; hpc.sweepDeg = cr.sweep;
    hpc.tipClearance = cr.clearance / 100 * cspan; hpc.material = cr.material; hpc.taperFactor = taperFactor(cr.taper);
    Object.assign(hpc, rowDeltas(cr, pre.rows.comp));
    A.hpcStage = hpc;
    if (A.boosterStage && A.boosterStage.tipR) A.boosterStage = Object.assign({}, A.boosterStage, { tipR: A.boosterStage.tipR * sc, hubR: A.boosterStage.hubR * sc, chord: (A.boosterStage.chord || 0.05) * sc });
    /* HP turbine: radius from the blade speed on the HP shaft */
    const tr = d.rows.turb, omega = A.N2 * 2 * Math.PI / 60, tTip = tr.tipSpeed / omega;
    A.hptMeanR = tTip * (1 + tr.hubTip) / 2;
    const tspan = tTip * (1 - tr.hubTip);
    A.hpt = Object.assign({}, A.hpt, { span: tspan, reaction: tr.reaction, flowCoefficient: tr.phi, chord: tr.chord / 100 * tspan, bladeCount: Math.round(tr.count), tipClearance: tr.clearance / 100 * tspan, material: tr.material, taperFactor: taperFactor(tr.taper) });
    A.lptMeanR = (A.lptMeanR || 0.6) * s; if (A.lpt && A.lpt.span) A.lpt = Object.assign({}, A.lpt, { span: A.lpt.span * s });
    A.iptMeanR = (A.iptMeanR || 0.45) * sc;
    /* combustor */
    const c = d.comb, phiOv = cache.phiOverall.get(d.preset) || 0.45;
    A.combustor = Object.assign({}, A.combustor, { type: c.layout, concept: c.strategy, linerLD: c.length, linerDpP: c.dp / 100, coolingFraction: c.coolAir / 100,
      nCans: c.layout === 'annular' ? (A.combustor.nCans || 10) : Math.max(1, c.nozzles), meanDiameter: (A.combustor.meanDiameter || 0.75) * sc, phiPZ: clamp(phiOv / (c.primaryAir / 100), 0.2, 3) });
    /* inlet */
    const i = d.inlet;
    A.inlet = Object.assign({}, A.inlet, { type: i.type === 'pitot' ? 'pitot' : 'ramp', ramps: i.type === 'ramp2' ? [i.ramp1, i.ramp2] : [i.ramp1], contractionRatio: 1.05 + (i.lip - 1) / 7 * 0.55, throatMach: throatMach(i.throat) });
    if (A.inlet.type === 'ramp' && !A.inlet.designMach) A.inlet.designMach = Math.max(1.2, d.cond.M || 2);
    /* nozzles */
    const n = d.nozzle, nd = { type: n.type === 'cd' ? 'cd' : 'convergent', AeAt: n.type === 'cd' ? n.ar : 1, divergentHalfAngleDeg: n.half, chevrons: { count: n.chev, penetrationDeg: n.chev > 0 ? n.chevDepth : 0 } };
    A.nozzle = A.mixedExhaust ? { mixed: nd } : { core: nd, bypass: (A.nozzle && A.nozzle.bypass) || { type: 'convergent' } };
    if (!A.mixedExhaust && !A.nozzle.bypass) A.nozzle.bypass = { type: 'convergent' };
    /* cooling: automatic = what this technology year needs; manual = your number */
    const need = naturalCool(T4K) * techOf(a.tech).coolFactor;
    A.coolingTech = a.coolingAuto ? techOf(a.tech).coolFactor : (naturalCool(T4K) > 0.001 ? (a.cooling / 100) / naturalCool(T4K) : 1);
    A.labCoolNeed = Math.max(0, need);
    return A;
  }
  function throatMach(throatPct) {
    const ar = P.areaRatio(0.6) * throatPct / 80;
    return ar <= 1 ? 1 : P.machFromAreaRatio(ar, false);
  }
  /* keys for the expensive solves: the architecture without row shapes, combustor, ends or flight */
  function archKey(d, extra) { const a = Object.assign({}, d.arch); delete a.fpr; delete a.fprAuto; return U.hashOf([d.preset, a, extra || '']); }

  /* pressure ratio: set the HP compressor's design loading so the take-off OPR matches the control */
  function solveOpr(d, A) {
    const key = archKey(d, [d.arch.fpr, d.arch.fprAuto, d.rows.comp.tipSpeed, d.rows.comp.hubTip, d.rows.fan.tipSpeed, d.rows.fan.hubTip]);
    if (cache.opr.has(key)) return cache.opr.get(key);
    const probe = clone(A);
    /* solve with the row shapes as designed (the learner's shape changes then move the real OPR) */
    Object.assign(probe.fan, { staggerDelta: 0, camberDelta: 0, twistFactor: 1 }); Object.assign(probe.hpcStage, { staggerDelta: 0, camberDelta: 0, twistFactor: 1 });
    /* the knob: HP compressor stage loading, or the impeller size when the compressor is one centrifugal stage */
    const cen = probe.lastStageCentrifugal && (probe.stages.hpc | 0) <= 1 && probe.centrifugal && probe.centrifugal.tipR;
    const cen0 = cen ? probe.centrifugal.tipR : 0, psi0 = probe.hpcStage.psiDesign || 0.38;
    const setK = k => { if (cen) probe.centrifugal = Object.assign({}, probe.centrifugal, { tipR: cen0 * k }); else probe.hpcStage = Object.assign({}, probe.hpcStage, { psiDesign: k }); };
    const oprAt = k => { setK(k); try { const c = P.buildCards(probe, SLS); const v = c.fan.PRcore * c.booster.PR * P.CONSTANTS.engine.piICD * c.hpc.PR; return fin(v) ? v : NaN; } catch (e) { return NaN; } };
    let lo = cen ? 0.6 : Math.min(0.12, psi0 * 0.5), hi = cen ? 1.6 : 0.75;
    const flo = oprAt(lo), fhi = oprAt(hi), target = d.arch.opr;
    let k, reached;
    if (!(fin(flo) && fin(fhi))) { k = cen ? 1 : psi0; reached = null; }
    else if (target <= flo) { k = lo; reached = flo; }
    else if (target >= fhi) { k = hi; reached = fhi; }
    else { for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2, fm = oprAt(m); if (!fin(fm)) { hi = m; continue; } if (fm < target) lo = m; else hi = m; } k = (lo + hi) / 2; reached = oprAt(k); }
    return lru(cache.opr, key, cen ? { knob: 'impeller', k, cenTipR: cen0 * k, psi: psi0, reached, target } : { knob: 'loading', psi: k, reached, target });
  }
  /* best fan pressure ratio for this bypass: golden-section on fuel per thrust (built-in cycle, take-off) */
  function solveFpr(d, A) {
    const key = archKey(d, [d.cond, d.rows.fan.tipSpeed]);
    if (cache.fpr.has(key)) return cache.fpr.get(key);
    const f = fpr => { const q = clone(A); q.fan = Object.assign({}, q.fan, { designPR: fpr, staggerDelta: 0, camberDelta: 0, twistFactor: 1 }); try { const r = P.engine(q, { alt: d.cond.alt, M: d.cond.M, dT: d.cond.dT }); return r.feasible && fin(r.TSFC) ? r.TSFC : 1e9; } catch (e) { return 1e9; } };
    let a = 1.15, b = Math.min(3.6, 1.25 + 2.4 / Math.max(0.3, A.bypassRatio)), g = 0.618;
    let c = b - g * (b - a), e = a + g * (b - a), fc = f(c), fe = f(e);
    for (let k = 0; k < 12; k++) { if (fc < fe) { b = e; e = c; fe = fc; c = b - g * (b - a); fc = f(c); } else { a = c; c = e; fc = fe; e = a + g * (b - a); fe = f(e); } }
    const best = +((a + b) / 2).toFixed(2);
    return lru(cache.fpr, key, best);
  }
  function toArch(d) {
    const A = archCore(d);
    if (d.arch.fprAuto && A.bypassRatio > 0) A.fan.designPR = solveFpr(d, A);
    const o = solveOpr(d, A);
    A.hpcStage = Object.assign({}, A.hpcStage, { psiDesign: o.psi });
    if (o.knob === 'impeller') A.centrifugal = Object.assign({}, A.centrifugal, { tipR: o.cenTipR });
    A.labOpr = o;
    return A;
  }

  /* ------------------------------------------------------------------ whole engine (bridge or fallback) */
  const flightOf = c => ({ alt_m: c.alt, mach: c.M, dT_K: c.dT || 0, throttle: c.throttle });
  function engineKey(d) { const x = clone(d); delete x.rig; x.inlet = Object.assign({}, x.inlet, { demand: 100, ld: 0, bleed: 0 }); x.nozzle = Object.assign({}, x.nozzle, { throat: 100 }); x.comb = Object.assign({}, x.comb, { swirl: 0, fuel: '' }); x.rows.fan.lean = x.rows.comp.lean = 0; return U.hashOf(x); }
  function runEngine(d) {
    const key = engineKey(d);
    if (cache.engine.has(key)) return cache.engine.get(key);
    const t0 = now(), A = toArch(d);
    let br;
    if (Bridge) br = Bridge.evaluate(A, flightOf(d.cond));
    else { const loc = P.engine(A, { alt: d.cond.alt, M: d.cond.M, dT: d.cond.dT }); br = { source: 'fallback', local: loc, feasible: loc.feasible, why: loc.why, thrust_N: loc.thrust_N, fuelFlow_kgps: loc.fuelFlow_kgps, TSFC_gkNs: loc.TSFC_gPerkNs, OPR: loc.OPR, BPR: loc.BPR, W2: loc.W2, T3: loc.T3, T4: loc.T4, T45: loc.T45, EGT: loc.EGT, etaThermal: loc.etaThermal, etaPropulsive: loc.etaPropulsive, etaOverall: loc.etaOverall, stations: loc.stations, warnings: (loc.warnings || []).map(m => ({ level: 'warn', message: m, from: 'lab' })), model: loc.model, limits: [] }; }
    const out = { A, br, ms: now() - t0 };
    const det = br.local && br.local.cards && br.local.cards._detail;
    if (det && det.combustor && fin(det.combustor.phiOverall)) cache.phiOverall.set(d.preset, det.combustor.phiOverall);
    return lru(cache.engine, key, out, 40);
  }

  /* ------------------------------------------------------------------ parts */
  const incWord = (i, lim) => i > lim ? 'stalled' : Math.abs(i) <= 3 ? 'good' : 'steep';
  function bladePart(kind, d, eng) {
    const partId = kind === 'fan' ? 'fan' : 'comp';
    const det = eng.br.local && eng.br.local.cards && eng.br.local.cards._detail;
    const A = eng.A, rig = d.rig.blade, linked = rig.linked !== false;
    let base;
    if (kind === 'fan') base = det && det.fan ? Object.assign({}, det.fan.design) : Object.assign({ kind: 'fan', massFlow: A.W2, Tt: 288.15, Pt: 101325 }, A.fan);
    else base = det && det.hpc ? Object.assign({}, det.hpc.stage.design) : Object.assign({ kind: 'compressor', rpm: A.N2, Tt: 380, Pt: 235000 }, A.hpcStage);
    /* current row shape (even while the engine block is stale) */
    const src = kind === 'fan' ? A.fan : A.hpcStage;
    for (const k of ['hubR', 'tipR', 'chord', 'bladeCount', 'thicknessRatio', 'sweepDeg', 'tipClearance', 'material', 'taperFactor', 'staggerDelta', 'camberDelta', 'twistFactor', 'designPR', 'psiDesign']) if (src[k] !== undefined) base[k] = src[k];
    if (kind === 'fan') { base.designRpm = base.designRpm || A.fan.rpm; }
    const sp = linked ? 1 : rig.speed / 100, fl = linked ? 1 : rig.flow / 100;
    if (!linked) {
      if (!base.designRpm) base.designRpm = base.rpm;
      base.rpm = base.rpm * sp;
      if (kind === 'fan') { base.designAxialVelocity = base.designAxialVelocity || null; base.massFlow = base.massFlow * fl * sp; }
      else { base.flowCoefficient = (base.flowCoefficient || 0.6) * fl; base.designAxialVelocity = (base.designAxialVelocity) || null; }
    }
    if (!linked && kind !== 'fan') { /* keep the geometry designed at 100 % flow and speed */ base.designRpm = base.designRpm || base.rpm / sp; }
    const r = P.bladeRow(base);
    const st = r.stage, secs = r.sections;
    const limPos = i => (secs[i].incidenceRange ? secs[i].incidenceRange[1] : 6);
    const span = secs.map((x, i) => ({ at: ['hub', 'mid', 'tip'][i], r: x.r, U: x.U, cx: x.Cx, w1: x.W1, beta1: x.beta1, c2: x.C2, alpha2: x.alpha2, w2: x.W2, beta2: x.beta2, c1: x.C1, alpha1: x.alpha1,
      incidence: x.incidence, incState: incWord(x.incidence, limPos(i)), incLimit: limPos(i), df: x.DF, mrel: x.Mrel, psi: x.psi, phi: x.phi, reaction: x.reaction, deHaller: x.deHaller,
      stagger: x.stagger, camber: x.camber, solidity: x.solidity, metalIn: x.metalIn, metalOut: x.metalOut, deviation: x.deviation }));
    const shock = 1 - Math.min(...secs.map(x => (x.loss && fin(x.loss.shockPtRatio)) ? x.loss.shockPtRatio : 1));
    const minHead = st.headroom ? Math.min(st.headroom.DF, st.headroom.deHaller, st.headroom.incidence) : 0.5;
    /* map: generic shape anchored on this blade's design point (compressor map) */
    let map = null;
    try {
      const nSt = kind === 'fan' ? 1 : Math.max(1, A.stages.hpc);
      const cm = P.compressorMap({ stage: Object.assign({}, base, { rpm: base.designRpm || base.rpm, massFlow: kind === 'fan' ? base.massFlow / (fl * sp) : base.massFlow, flowCoefficient: kind === 'fan' ? base.flowCoefficient : (base.flowCoefficient || 0.6) / fl }), nStages: nSt });
      const lines = cm.map.speedLines.map(l => ({ N: l.N, points: l.points.map(p => ({ flow: p.flow, pr: p.PR })) }));
      /* the operating point: on the speed line nearest the rig speed, at the rig flow */
      let op = { flow: cm.map.operatingPoint.flow, pr: cm.map.operatingPoint.PR };
      if (!linked) { const near = lines.reduce((b, l) => Math.abs(l.N - sp) < Math.abs(b.N - sp) ? l : b, lines[0]); const f = fl * near.N; const pts = near.points; let pr = pts[0].pr; for (let k = 1; k < pts.length; k++) if (pts[k].flow >= f) { const t = (f - pts[k - 1].flow) / ((pts[k].flow - pts[k - 1].flow) || 1); pr = pts[k - 1].pr + t * (pts[k].pr - pts[k - 1].pr); break; } else pr = pts[k].pr; op = { flow: f, pr }; }
      map = { speedLines: lines, stallLine: cm.map.surgeLine.map(p => ({ flow: p.flow, pr: p.PR })), workingLine: cm.map.workingLine.map(p => ({ flow: p.flow, pr: p.PR })), op, design: { flow: 1, pr: cm.map.operatingPoint.PR }, prOverall: cm.PR, stages: nSt };
    } catch (e) { map = null; }
    const pr = kind === 'fan' ? st.PRbypass || st.PR : st.PR;
    return {
      pr, eta: st.eta, stallMargin: st.stallMargin, stalled: !!r.flags.stall, stallLimiter: st.stallLimiter, mrelTip: st.MrelTip, shockLoss: Math.max(0, shock),
      sepStart: r.flags.stall ? 0 : clamp(0.25 + minHead * 1.5, 0, 1), work: st.psi, stress: st.stress.sigma, stressAllow: st.stress.allow, stressRatio: st.stress.ratio,
      flow: kind === 'fan' ? base.massFlow : (base.massFlow || null), flowCoef: st.phi, psi: st.psi, reaction: st.reaction, rpm: base.rpm, Utip: st.Utip, dTt: st.dT, chokeMargin: st.chokeMargin,
      maxDF: st.maxDF, minDeHaller: st.minDeHaller, solidityMid: secs[1].solidity, aspect: (base.tipR - base.hubR) / base.chord, tipGapPct: base.tipClearance / (base.tipR - base.hubR) * 100,
      span, map, flags: r.flags, rig: !linked, model: r.model, kind: partId, geometry: { stagger: 90 - r.geometry.stagger, camber: r.geometry.camber }
    };
  }
  function turbPart(d, eng) {
    const det = eng.br.local && eng.br.local.cards && eng.br.local.cards._detail, A = eng.A, rig = d.rig.blade, linked = rig.linked !== false;
    const base = det && det.hpt ? Object.assign({}, det.hpt.design) : Object.assign({ kind: 'turbine', rpm: A.N2, dh: 300000, Tt: 1750 }, A.hpt);
    const omega = A.N2 * 2 * Math.PI / 60, tr = d.rows.turb, tTip = tr.tipSpeed / omega;
    Object.assign(base, { rpm: A.N2, hubR: tTip * tr.hubTip, tipR: tTip, reaction: tr.reaction, flowCoefficient: tr.phi, bladeCount: Math.round(tr.count), chord: A.hpt.chord, tipClearance: A.hpt.tipClearance, material: tr.material, taperFactor: A.hpt.taperFactor });
    /* work per stage follows the engine: the compressor's need split over the stages (from the cycle) */
    const dhTot = (det && det.hpt && det.hpt.design.dh && eng.br.local.cards.hpt) ? eng.br.local.cards.hpt.dhPerStage * (eng.br.local.cards.hpt.stages || 1) : base.dh;
    base.dh = dhTot / Math.max(1, d.arch.stages.hpt);
    if (!linked) { base.rpm = base.rpm * rig.speed / 100; base.flowCoefficient = tr.phi * rig.flow / 100 / (rig.speed / 100); }
    const r = P.bladeRow(base), st = r.stage, secs = r.sections;
    const span = secs.map((x, i) => ({ at: ['hub', 'mid', 'tip'][i], r: x.r, U: x.U, cx: x.Cx, c1: x.C1, alpha1: x.alpha1, c2: x.C2, alpha2: x.alpha2, w2: x.W2, beta2: x.beta2, w3: x.W3, beta3: x.beta3, c3: x.C3, alpha3: x.alpha3,
      incidence: x.incidence || 0, incState: 'good', psi: x.psi, phi: x.phi, reaction: x.reaction, zweifel: x.zweifelRotor, mrel: x.Mrel, eta: x.eta }));
    return { pr: st.PR, eta: st.eta, work: st.psi, psi: st.psi, phi: st.phi, reaction: st.reaction, exitSwirl: Math.abs(secs[1].alpha3), stress: st.stress.sigma, stressAllow: st.stress.allow, stressRatio: st.stress.ratio,
      stressMargin: (1 - st.stress.ratio) * 100, stallMargin: null, stalled: false, mrelTip: st.MrelTip, shockLoss: 0, sepStart: clamp(1 - Math.max(0, st.psi - 2.2) / 1.2, 0, 1), dh: base.dh, Utip: st.Utip,
      zweifel: st.zweifelRotor, MvaneExit: st.MvaneExit, span, flags: r.flags, rig: !linked, model: r.model, kind: 'turb', geometry: null };
  }
  function inletPart(d, eng) {
    const A = eng.A, i = d.inlet, c = d.cond;
    const fs = P.flightState({ alt: c.alt, M: c.M, dT: c.dT });
    const W = (eng.br.W2 || A.W2) || 100;
    const des = Object.assign({}, A.inlet, { massFlow: W * i.demand / 100 });
    if (c.M > 0.3) des.captureArea = W / (fs.amb.rho * fs.V);
    const r = P.inlet(des, { alt: c.alt, M: c.M, dT: c.dT });
    const M0 = c.M, sup = M0 > 1.0;
    let mode = 'none';
    if (sup) mode = i.demand < 98 ? 'spill' : i.demand > 102 ? 'swallowed' : 'throat';
    if (sup && i.type === 'pitot') mode = i.demand > 102 ? 'swallowed' : 'spill';
    const words = { none: 'None', spill: 'Outside, spilling', throat: 'At the throat', swallowed: 'Swallowed' };
    const q0 = 0.5 * fs.amb.rho * fs.V * fs.V, capA = des.captureArea || 0;
    const spillDrag = capA ? q0 * capA * Math.max(0, 1 - r.massFlowRatio) * 0.35 / 1000 : 0;
    /* quasi-1D profile along the duct: free stream -> shocks -> throat -> fan face (x in 0..1) */
    const g = 1.4, prof = [], pt0 = 1;
    const shocks = r.shocks || [];
    let x = 0, pt = pt0, M = Math.max(0.02, M0);
    const push = (xx, MM, ptt, A_) => prof.push({ x: xx, M: MM, pt: ptt, p: ptt * P.p_pt(MM, g), T: P.T_Tt(MM, g), A: A_ });
    push(0, M, pt, 1.2);
    shocks.forEach((s, k) => { const xs = 0.08 + k * 0.1; push(xs, s.Mbefore, pt, 1.15 - k * 0.05); pt *= s.ptRatio; push(xs + 0.001, s.Mafter, pt, 1.15 - k * 0.05); M = s.Mafter; });
    const xt = 0.42, Mt = Math.min(r.throatMach || 0.6, 1);
    push(xt, Mt, pt * (1 - (r.lipLoss || 0)), 0.8);
    const ptFace = r.recovery, Mface = 0.5;
    push(0.75, (Mt + Mface) / 2, (pt + ptFace) / 2, 0.95);
    push(1, Mface, ptFace, 1.0);
    return { recovery: r.recovery, mfr: r.massFlowRatio, mfrMax: r.massFlowRatioMax, shock: { mode, word: words[mode], x: mode === 'spill' ? -0.05 : mode === 'throat' ? xt : mode === 'swallowed' ? 0.6 : null, angles: shocks.map(s => ({ kind: s.kind, theta: s.theta, beta: s.beta, M1: s.Mbefore, M2: s.Mafter, pt: s.ptRatio, detached: s.detached })) },
      spillDrag, unstarted: !!shocks.some(s => s.detached) && i.type !== 'pitot', buzz: sup && r.massFlowRatio < P.CONSTANTS.inlet.buzzMFR, throatChoked: !!r.throatChoked, throatMach: r.throatMach,
      milSpec: r.milSpec, profile: prof, model: r.model, M0 };
  }
  /* recovery curve for the chart: this inlet across flight Mach, plus the MIL-E-5008B reference */
  function inletCurve(d, eng) {
    const out = []; const A = eng.A;
    for (let M = 0; M <= 3.0001; M += 0.1) { let rec = NaN; try { rec = P.inlet(Object.assign({}, A.inlet, { designMach: A.inlet.type === 'ramp' ? Math.max(1.2, d.cond.M) : undefined }), { alt: d.cond.alt, M }).recovery; } catch (e) { /* skip */ } out.push({ M: +M.toFixed(2), rec, mil: P.milSpecRecovery(M) }); }
    return out;
  }
  function nozzleNPR(eng) {
    const st = eng.br.stations || {}, loc = eng.br.local;
    const s8 = st['8'], p0 = (st['0'] && (st['0'].Ps || null)) || null;
    if (eng.br.source === 'core' && s8 && s8.Pt) { const fs = s8.Ps && s8.M ? null : null; void fs; }
    if (loc && loc.nozzles && loc.nozzles[0]) return { NPR: loc.nozzles[0].NPR, Tt: loc.nozzles[0].Tt, W: loc.nozzles[0].W };
    return { NPR: 2, Tt: 900, W: 100 };
    void p0;
  }
  function nozzlePart(d, eng, ref) {
    const c = d.cond, n = d.nozzle, fs = P.flightState({ alt: c.alt, M: c.M, dT: c.dT });
    const base = nozzleNPR(eng);
    /* the core path knows the throttle: use its nozzle entry pressure when it ran */
    let NPR = base.NPR, Tt = base.Tt;
    const st = eng.br.stations;
    if (eng.br.source === 'core' && st) { const s = d.arch.exhaust === 'mixed' && d.arch.bpr >= 0.05 ? (st['7'] || st['8']) : st['8']; if (s && fin(s.Pt)) { NPR = s.Pt / fs.amb.P; Tt = s.Tt || Tt; } }
    const area = 0.25 * (base.W || 100) / 100 * n.throat / 100;
    const nd = { type: n.type === 'cd' ? 'cd' : 'convergent', AeAt: n.type === 'cd' ? n.ar : 1, throatArea: Math.max(0.01, area), divergentHalfAngleDeg: n.half, chevrons: { count: n.chev, penetrationDeg: n.chev > 0 ? n.chevDepth : 0 }, Tt, points: 60 };
    const r = P.nozzle(nd, NPR, { p: fs.amb.P, T: fs.amb.T });
    const regimeWord = { unchoked: 'Not choked', 'shock-in-divergent': 'Shock inside', overexpanded: 'Over-expanded', ideal: 'Perfectly expanded', underexpanded: 'Under-expanded' };
    const L = r.geometry.length || 1;
    const profile = (r.distribution || []).map(p => ({ x: p.x / L, A: p.A_At, M: p.M, p: p.p_pa, T: p.T_Tt, sep: p.separated }));
    const sc = r.shockCells || {};
    const cells = sc.visible && r.regime !== 'ideal' ? Math.min(8, Math.max(2, Math.round(8 * Math.min(1, Math.abs(r.pe_pa - 1) * 1.6 + 0.25)))) : 0;
    const cfgCurve = [];
    if (n.type === 'cd') for (let ar = 1; ar <= 6.0001; ar += 0.1) { try { const q = P.nozzle(Object.assign({}, nd, { AeAt: ar, points: 0 }), NPR, { p: fs.amb.P, T: fs.amb.T }); cfgCurve.push({ ar: +ar.toFixed(2), cfg: q.Cfg }); } catch (e) { /* skip */ } }
    const Vref = ref && ref.vj ? ref.vj : r.Ve;
    const noise = 80 * Math.log10(Math.max(1, r.Ve) / Math.max(1, Vref)) - (r.chevrons ? r.chevrons.noiseBenefit_dB || 0 : 0);
    return { choked: !!r.choked, me: r.Me, cfg: r.Cfg, pe_pa: r.pe_pa, regime: r.regime, regimeWord: regimeWord[r.regime] || r.regime, regimeText: r.regimeText, npr: NPR, nprDesign: r.designNPR, nprCritical: r.criticalNPR,
      shockX: r.shock ? clamp((r.shock.areaRatio - 1) / Math.max(0.01, (n.ar || 1) - 1), 0, 1) : null, vj: r.Ve, noise, chevPenalty: r.chevrons ? r.chevrons.thrustPenalty : 0,
      diamonds: { count: cells, spacing: sc.spacing || 0, strength: clamp(Math.abs(r.pe_pa - 1), 0, 1) }, profile, cfgCurve, separation: r.separation, model: r.model, Tt };
  }
  function combPart(d, eng) {
    const c = d.comb, rig = d.rig.comb, br = eng.br, st = br.stations || {}, A = eng.A;
    const s3 = st['3'] || {}, s4 = st['4'] || {};
    let T3 = s3.Tt || s3.T || br.T3 || 800, P3 = s3.Pt || s3.P || 3e6, W3 = s3.W || A.W2 / (1 + (A.bypassRatio || 0));
    let far = s4.FAR != null ? s4.FAR : (s4.far != null ? s4.far : null);
    if (rig.linked === false) { if (rig.p3 != null) P3 = rig.p3 * 1e5; if (rig.t3 != null) T3 = rig.t3 + K0; if (rig.far != null) far = rig.far; }
    const state = { T3, P3, W3: W3 * (1 - (eng.br.local && eng.br.local.cards ? eng.br.local.cards.cycle.coolFrac : 0.15)) };
    if (far != null) state.far = far; else state.T4 = A.T4;
    const phiOv = (far != null ? far : 0.028) / P.CONSTANTS.gas.FARstoich;
    const des = Object.assign({}, A.combustor, { phiPZ: clamp(phiOv / (c.primaryAir / 100), 0.15, 3) });
    const r = P.combustor(des, state);
    /* physics gives phi_pz / phi_LBO; below 1 the front zone is leaner than the blow-out limit */
    const blownOut = !(r.lboMargin >= 1), bom = fin(r.lboMargin) && r.lboMargin > 0 ? (1 - 1 / r.lboMargin) * 100 : -100;
    /* zones along the liner: front (primary), quench / intermediate, dilution, exit */
    const Kc = P.CONSTANTS.combustor, FARst = P.CONSTANTS.gas.FARstoich, LHV = P.CONSTANTS.gas.LHV;
    const Tof = phi => { if (blownOut) return T3; const eff = phi <= 1 ? phi : 1 - Kc.richDrop * (phi - 1); return T3 + Math.max(0, eff) * FARst * LHV / Kc.cpFlameEff; };
    const sh1 = c.primaryAir / 100, rest = Math.max(0, 1 - sh1 - c.coolAir / 100), sh2 = sh1 + rest * 0.5;
    const zones = [
      { id: 'front', label: 'Front', phi: r.phiPZ, T: blownOut ? T3 : (r.Tprimary || Tof(r.phiPZ)), share: sh1 },
      { id: 'quench', label: c.strategy === 'rql' ? 'Quench' : 'Middle', phi: r.phiOverall / sh2 * 1, T: Tof(r.phiOverall / sh2), share: sh2 },
      { id: 'dilution', label: 'Dilution', phi: r.phiOverall / Math.min(1, sh2 + rest * 0.5 + 0.0001), T: Tof(r.phiOverall / Math.min(1, sh2 + rest * 0.5 + 0.0001)), share: Math.min(1, sh2 + rest * 0.5) },
      { id: 'exit', label: 'Exit', phi: r.phiOverall, T: blownOut ? T3 : r.T4, share: 1 }
    ].map(z => Object.assign(z, { T: z.T - K0 }));
    /* exit plane drawn from the pattern factor: one hot lobe behind each fuel nozzle, radial profile peaked a little above mid */
    const nTheta = 72, nR = 16, T = new Float32Array(nTheta * nR), T4 = (blownOut ? T3 : r.T4) - K0, T3c = T3 - K0, pf = blownOut ? 0 : r.patternFactor;
    const lobes = c.layout === 'can' && c.nozzles <= 1 ? 1 : Math.max(1, Math.round(c.nozzles)), amp = pf * (T4 - T3c);
    let maxv = -1e9;
    for (let j = 0; j < nR; j++) for (let i = 0; i < nTheta; i++) {
      const th = i / nTheta * 2 * Math.PI, rr = j / (nR - 1), radial = Math.exp(-Math.pow((rr - 0.58) / 0.32, 2));
      const lobe = Math.pow(0.5 + 0.5 * Math.cos(lobes * th), 2.2);
      const v = T4 + amp * (radial * lobe - 0.32); T[j * nTheta + i] = v; if (v > maxv) maxv = v;
    }
    /* rescale so (Tmax - T4)/(T4 - T3) equals the physics pattern factor exactly */
    if (amp > 0 && maxv > T4) { const k = amp / (maxv - T4); for (let q = 0; q < T.length; q++) T[q] = T4 + (T[q] - T4) * k; }
    return { eta: r.etaB, pf: r.patternFactor, nox: r.EINOx, co: null, blowoutMargin: bom, blownOut, phiLBO: r.phiLBO, phiPZ: r.phiPZ, phiOverall: r.phiOverall, linerT: r.linerWallT - K0, tRes: r.residenceTime * 1000,
      coolNeed: r.coolingAirNeeded, coolGiven: r.coolingAirFraction, dPoP: r.dPoP, T3: T3c, P3: P3 / 1e5, T4, far: r.far, zones, exitPattern: { nTheta, nR, T, max: T4 + amp, mean: T4 }, model: r.model, rig: rig.linked === false };
  }

  /* ------------------------------------------------------------------ engine block in lab units */
  function engineBlock(d, eng) {
    const br = eng.br, st = br.stations || {}, A = eng.A, loc = br.local || {};
    const T = k => { const s = st[k]; return s ? (s.Tt != null ? s.Tt : s.T) : null; };
    const Pk = k => { const s = st[k]; return s ? (s.Pt != null ? s.Pt : s.P) : null; };
    const fs = P.flightState({ alt: d.cond.alt, M: d.cond.M, dT: d.cond.dT });
    const ids = ['0', '2', '21', '24', '25', '3', '4', '41', '45', '5', '8'];
    const stations = [];
    for (const id of ids) { const t = T(id); if (t == null) continue; const s = st[id]; stations.push({ id, x: DATA.STRIP.stations[id] != null ? DATA.STRIP.stations[id] : 0.5, T: t - K0, P: (Pk(id) || 0) / 1000, W: s.W, M: s.M != null ? s.M : null }); }
    if (!stations.some(s => s.id === '21') && st['13']) { const s = st['13']; stations.splice(2, 0, { id: '13', x: DATA.STRIP.stations['21'], T: (s.Tt || s.T) - K0, P: (s.Pt || s.P) / 1000, W: s.W, M: null }); }
    stations.sort((a, b) => a.x - b.x);
    const vjCore = st['9'] && st['9'].V ? st['9'].V : (loc.nozzles && loc.nozzles[0] ? loc.nozzles[0].Videal : null);
    const vjBypass = st['19'] && st['19'].V ? st['19'].V : (loc.nozzles && loc.nozzles[1] ? loc.nozzles[1].Videal : null);
    const spools = [];
    if (br.spools) for (const k of Object.keys(br.spools)) spools.push({ id: k, rpm: br.spools[k].N_rpm, rel: br.spools[k].NRel });
    else if (loc.cards) { spools.push({ id: 'LP', rpm: loc.cards.cycle.N1 }); spools.push({ id: 'HP', rpm: loc.cards.cycle.N2 }); }
    const thrust = br.thrust_N / 1000, wf = br.fuelFlow_kgps;
    const V0 = fs.V, LHV = P.CONSTANTS.gas.LHV;
    const fuelPower = wf * LHV, thrustPower = br.thrust_N * V0;
    const W = br.W2 || A.W2;
    return {
      thrust, tsfc: br.TSFC_gkNs, fuelFlow: wf, t3: (br.T3 || T('3') || 0) - K0, t4: (br.T4 || T('4') || A.T4) - K0, egt: (br.EGT || T('5') || 0) - K0, t45: (br.T45 || T('45') || 0) - K0,
      opr: br.OPR, bpr: br.BPR != null ? br.BPR : A.bypassRatio, airflow: W, fanDia: 2 * (A.bypassRatio > 0 ? A.fan.tipR : (A.hpcStage.tipR || 0.4)), n: spools,
      vjCore, vjBypass, vj: vjCore, etaThermal: br.etaThermal, etaPropulsive: br.etaPropulsive, etaOverall: br.etaOverall, stations, source: br.source, rematch: br.rematch || null,
      fuelSplit: fin(fuelPower) && fuelPower > 0 ? (() => { const jetKE = fuelPower * (br.etaThermal || 0.4); const useful = Math.max(0, thrustPower); return { useful: useful / fuelPower, jet: Math.max(0, jetKE - useful) / fuelPower, heat: Math.max(0, 1 - jetKE / fuelPower) }; })() : null,
      limits: br.limits || [], ts: tsPoints(stations), fprUsed: A.fan ? A.fan.designPR : null, coolingUsed: A.coolingTech != null ? Math.max(0, naturalCool(A.T4) * A.coolingTech * 100) : null, throttleApplied: !!br.throttleApplied, oprReached: A.labOpr ? A.labOpr.reached : null, oprTarget: A.labOpr ? A.labOpr.target : null
    };
  }
  /* T-s points from station T and P (perfect gas, relative entropy) */
  function tsPoints(stations) {
    const cp = 1100, R = 287;
    const s0 = stations[0]; if (!s0) return [];
    return stations.map(s => ({ id: s.id, T: s.T, s: cp * Math.log((s.T + K0) / (s0.T + K0)) - R * Math.log(Math.max(1e-6, s.P) / Math.max(1e-6, s0.P)) }));
  }

  /* ------------------------------------------------------------------ honesty: ranges, warnings, models */
  function rangesFrom(model, values, prefix, out, labels) {
    if (!model || !model.valid) return;
    for (const f of Object.keys(model.valid)) {
      const v = values[f]; if (!fin(v)) continue;
      const [lo, hi] = model.valid[f], w = hi - lo, key = labels[f] ? prefix + labels[f] : null;
      let state = null, why = '';
      const nm = (LABEL_WORDS[f] || f);
      if (v < lo || v > hi) { state = 'out'; why = `${nm} ${fmtN(v)} is outside the range this model was fitted on (${fmtN(lo)} to ${fmtN(hi)})`; }
      else if ((v > hi - 0.06 * w || v < lo + 0.06 * w) && !(v < lo + 0.06 * w && (lo === 0 || EDGE_LOW_OK.has(f)))) { state = 'edge'; why = `${nm} ${fmtN(v)} is near the ${v > hi - 0.06 * w ? 'top' : 'bottom'} of the range this model was fitted on (${fmtN(lo)} to ${fmtN(hi)}).`; }
      out.valid.push({ part: prefix, field: f, name: nm, lo, hi, value: v, state: state || 'ok' });
      if (state && key) { const prev = out.range[key]; if (!prev || (prev.state === 'edge' && state === 'out')) out.range[key] = { state, why }; }
      if (state && !key) { const k2 = prefix + '_model'; const prev = out.range[k2]; if (!prev || (prev.state === 'edge' && state === 'out')) out.range[k2] = { state, why }; }
    }
  }
  const EDGE_LOW_OK = new Set(['NPR', 'M0', 'sweepDeg', 'ramps', 'clearanceOverSpan', 'AeAt', 'P3', 'linerDpP']);
  const LABEL_WORDS = { flowCoefficient: 'Flow coefficient', psi: 'Stage loading', DF: 'Diffusion factor', MrelTip: 'Tip Mach', solidity: 'Solidity', sweepDeg: 'Sweep', incidence: 'Incidence', clearanceOverSpan: 'Tip gap / span',
    reaction: 'Reaction', zweifel: 'Zweifel loading', M0: 'Flight Mach', contractionRatio: 'Contraction ratio', ramps: 'Ramp angle', NPR: 'Nozzle pressure ratio', AeAt: 'Exit size', divergentHalfAngleDeg: 'Flare angle',
    P3: 'Inlet pressure (Pa)', T3: 'Inlet temperature (K)', linerDpP: 'Liner pressure drop', linerLD: 'Length', phiPZ: 'Front-zone mixture', T4: 'Turbine entry (K)', OPR: 'Pressure ratio', BPR: 'Bypass ratio' };
  function fmtN(v) { const a = Math.abs(v); return a >= 1000 ? Math.round(v).toLocaleString('en-GB') : a >= 100 ? v.toFixed(0) : a >= 10 ? v.toFixed(1) : a >= 1 ? v.toFixed(2) : v.toFixed(3); }

  function classify(msg) { if (/^Single spool|^Ram heating|^Mixer/.test(msg)) return 'model'; return /stall|surge|over its limit|above the .*limit|overstress|too high|chokes?\b|choked|blow|windmill|cannot|unstart|buzz|melt|too hot|no useful work|over temperature|overloaded/i.test(msg) ? 'physics' : 'model'; }

  function buildWarnings(d, res, eng) {
    const W = [], add = (id, kind, part, title, text, fix) => { if (!W.some(w => w.id === id)) W.push({ id, kind, part, title, text, fix: fix || DATA.FIXES.generic }); };
    const p = res.parts, F = DATA.FIXES;
    if (p.fan && p.fan.stalled) add('fanStall', 'physics', 'fan', 'Fan stalled', `The air cannot follow the fan blades (${p.fan.stallLimiter === 'incidence' ? 'the angle is too steep' : p.fan.stallLimiter === 'DF' ? 'they are asked to slow it down too much' : 'the passage slows the air too hard'}).`, F.fanStall);
    if (p.comp && p.comp.stalled) add('compStall', 'physics', 'comp', 'Compressor stage stalled', 'The air cannot follow this compressor stage\'s blades.', F.compStall);
    for (const k of ['fan', 'comp', 'turb']) if (p[k] && p[k].stressRatio > 1) add(k + 'Stress', 'physics', k, 'Blade stress over the limit', `The ${k === 'fan' ? 'fan' : k === 'comp' ? 'compressor' : 'turbine'} blade root carries ${Math.round(p[k].stressRatio * 100)} % of what its material can take.`, F.overstress);
    if (p.turb && p.turb.flags && p.turb.flags.overloaded) add('hptLoad', 'physics', 'turb', 'HP turbine overloaded', `Each stage must turn the gas so hard (loading ${p.turb.psi.toFixed(2)}) that losses soar.`, F.turbOverload);
    if (p.inlet && p.inlet.unstarted) add('unstart', 'physics', 'inlet', 'Inlet unstart', 'A ramp turns the air more than an attached shock can, so the shock pops out in front of the inlet.', F.unstart);
    if (p.inlet && p.inlet.buzz) add('buzz', 'physics', 'inlet', 'Inlet buzz', 'So little air is captured that the shock would oscillate at the lip.', F.unstart);
    if (p.nozzle && p.nozzle.regime === 'shock-in-divergent') add('shockInside', 'physics', 'nozzle', 'Shock inside the nozzle', 'The bell is too big for this pressure: a shock stands inside it and wastes thrust.', F.shockInside);
    if (p.comb && p.comb.blownOut) add('blowout', 'physics', 'comb', 'Flame blown out', 'The front zone is too lean for the flame to hold.', F.blowout);
    const T4C = d.arch.t4, tech = techOf(d.arch.tech);
    if (T4C > tech.t4Max + 5) add('t4Tech', 'physics', 'engine', 'Turbine too hot for its time', `About ${Math.round(tech.t4Max)} °C is the most ${tech.name} materials and cooling can take; you run ${Math.round(T4C)} °C.`, F.t4);
    if (eng && eng.A && !d.arch.coolingAuto && eng.A.labCoolNeed > 0 && d.arch.cooling / 100 < eng.A.labCoolNeed * 0.8) add('cooling', 'physics', 'turb', 'Turbine blades will overheat', `At ${Math.round(T4C)} °C with ${tech.name} cooling, the turbine needs about ${Math.round(eng.A.labCoolNeed * 100)} % cooling air; it gets ${Math.round(d.arch.cooling)} %.`, F.cooling);
    if (res.engine && eng && eng.br) {
      /* the core's T4, T45 and P3 ratings belong to its own reference engines, not to yours: the lab's technology rule covers temperature */
      for (const L of (eng.br.limits || [])) if (L.violated && !['T4', 'T45', 'P3', 'T3'].includes(L.id)) add('limit-' + L.id, 'physics', /SM_|surge/i.test(L.id) ? 'comp' : 'engine', /SM_/.test(L.id) ? `${({ FAN: 'Fan', LPC: 'Booster', HPC: 'HP compressor', IPC: 'IP compressor' })[L.label.replace(/ surge margin/i, '')] || L.label.replace(/ surge margin/i, '')} near surge` : `${L.label.replace(/ \(.*\)/, '')} over its limit`, L.min != null ? `Surge margin ${Math.round(L.value * 100)} % is under the ${Math.round(L.min * 100)} % a real engine keeps.` : `${fmtN(L.unit === 'K' ? L.value - K0 : L.value)}${L.unit === 'K' ? ' °C' : ''} against a limit of ${fmtN(L.unit === 'K' ? L.max - K0 : L.max)}${L.unit === 'K' ? ' °C' : ''}.`, F.limit);
      const lw = (eng.br.local && eng.br.local.warnings) || [];
      for (const m of lw) { const s = typeof m === 'string' ? m : m.message; if (/LP turbine stage loading/i.test(s)) add('lptLoad', 'physics', 'engine', 'LP turbine overloaded', s, F.turbOverload); }
    }
    /* free-text warnings from the physics library and the core */
    const msgs = [];
    const collect = (arr, part) => { for (const m of (arr || [])) { const s = typeof m === 'string' ? m : m && m.message; if (s && !msgs.some(x => x.s === s)) msgs.push({ s, part, level: m && m.level }); } };
    if (eng && eng.br) collect(eng.br.warnings, 'engine');
    for (const k of Object.keys(p)) if (p[k] && p[k].model) collect(p[k].model.warnings, k);
    for (const m of msgs) {
      if (/over its limit/i.test(m.s) && /T4|Compressor exit pressure|P3/.test(m.s)) continue;            // the lab's own T4 rule covers T4; P3 is a casing rating, noted in the card
      if (/LP turbine stage loading|surge margin is only|stall/i.test(m.s) && W.length) { if (W.some(w => /Stall|stall|surge/.test(w.title)) && /stall|surge/i.test(m.s)) continue; }
      if (m.level === 'info') continue;
      /* a blade row's meanline throat check off its design flight condition: the matched whole-engine model still runs it */
      if (/^Choke:/.test(m.s) && (m.part === 'fan' || m.part === 'comp') && res.engine && !(p[m.part] && p[m.part].stalled)) { add('rowChoke-' + m.part, 'model', m.part, `${m.part === 'fan' ? 'Fan' : 'Compressor'} near choke`, 'The blade model finds a passage at its sonic limit at this flight condition. The whole-engine model still runs the engine, so read it as a row working hard, not as a failure.', 'Treat this as a trend.'); continue; }
      const kind = m.level === 'danger' ? 'physics' : classify(m.s);
      const title = /^Mixer rematched/.test(m.s) ? 'Bypass ratio rematched' : firstWords(m.s);
      add('msg-' + U.hashOf(m.s), kind, m.part, title, m.s, kind === 'physics' ? (/cooling air/i.test(m.s) ? 'Try: more wall cooling air.' : F.generic) : 'Treat this number as a trend, not a value.');
    }
    for (const k of Object.keys(res.range)) { const r = res.range[k]; if (r.state === 'out') add('range-' + k, 'model', k.split('.')[1] || 'engine', 'Outside the model\'s range', r.why + '.', 'Treat the trend as a guess.'); }
    W.sort((a, b) => (a.kind === 'physics' ? 0 : 1) - (b.kind === 'physics' ? 0 : 1));
    return W;
  }
  const firstWords = s => { const t = s.split(/[.:;](?=\s|$)/)[0]; return t.length > 48 ? t.slice(0, 46).replace(/\s+\S*$/, '') + '…' : t; };

  function modelsFrom(res, eng) {
    const M = clone(DATA.MODELS), from = (key, m) => { if (m && m.assumptions && m.assumptions.length) M[key].assumesPhysics = m.assumptions.slice(0, 5); if (m && m.name) M[key].physicsName = m.name; };
    if (res.parts.fan) from('blade', res.parts.fan.model); else if (res.parts.comp && res.parts.comp.model) from('blade', res.parts.comp.model);
    if (res.parts.turb) from('turb', res.parts.turb.model);
    if (res.parts.nozzle) from('duct', res.parts.nozzle.model); else if (res.parts.inlet) from('duct', res.parts.inlet.model);
    if (res.parts.comb) from('comb', res.parts.comb.model);
    if (eng && eng.br && eng.br.model) { from('cycle', eng.br.model); M.cycle.source = eng.br.source; }
    for (const k of Object.keys(M)) M[k].valid = res.valid.filter(v => v.part === k || (k === 'blade' && (v.part === 'parts.fan.' || v.part === 'parts.comp.')) || (k === 'turb' && v.part === 'parts.turb.') || (k === 'duct' && (v.part === 'parts.inlet.' || v.part === 'parts.nozzle.')) || (k === 'comb' && v.part === 'parts.comb.') || (k === 'cycle' && v.part === 'engine.'));
    return M;
  }

  /* ------------------------------------------------------------------ evaluate (DESIGN 11.3) */
  const PART_OF_BENCH = { blade: ['fan', 'comp', 'turb'], duct: ['inlet', 'nozzle'], comb: ['comb'], engine: [] };
  let refNozzle = new Map();
  function evaluate(design, opts) {
    opts = opts || {};
    const t0 = now(), d = design, scope = opts.scope || 'all';
    let eng = opts.engine || null, res;
    try {
      if (!eng) eng = runEngine(d);
      const ok = !!eng.br.feasible && fin(eng.br.thrust_N) && !(eng.br.local && !eng.br.local.feasible && !fin(eng.br.local.thrustCycle_N));
      res = { ok, fail: null, engine: null, parts: {}, range: {}, warnings: [], models: {}, chain: null, ms: 0, scope, valid: [], engineStale: !!opts.engineStale };
      if (!ok) {
        const why = (eng.br.local && !eng.br.local.feasible && !fin(eng.br.local.thrustCycle_N)) ? eng.br.local.why : (eng.br.why || DATA.COPY.failThrow);
        res.fail = { id: 'noSteady', text: why || DATA.COPY.failThrow, part: /fan/i.test(why || '') ? 'fan' : /compressor/i.test(why || '') ? 'comp' : /turbine/i.test(why || '') ? 'turb' : 'engine' };
      }
      res.engine = ok ? engineBlock(d, eng) : null;
      const want = scope === 'part' && opts.part ? [opts.part] : ['fan', 'comp', 'turb', 'inlet', 'nozzle', 'comb'];
      const refKey = d.preset + '|' + JSON.stringify(d.cond);
      for (const k of want) {
        try {
          if (k === 'fan') { if (eng.A.bypassRatio > 0 || d.arch.bpr > 0) res.parts.fan = bladePart('fan', d, eng); }
          else if (k === 'comp') {
            if (d.arch.hpcType === 'centrifugal' && d.arch.stages.hpc <= 1) res.parts.comp = { unavailable: true, why: 'This engine\'s compressor is one centrifugal impeller. The blade model here covers axial rows only: add HP compressor stages on the Engine bench to shape one.' };
            else res.parts.comp = bladePart('compressor', d, eng);
          }
          else if (k === 'turb') res.parts.turb = turbPart(d, eng);
          else if (k === 'inlet') { res.parts.inlet = inletPart(d, eng); res.parts.inlet.curve = opts.light ? null : inletCurve(d, eng); }
          else if (k === 'nozzle') { if (!refNozzle.has(refKey)) { const pd = presetDesign(d.preset); pd.cond = clone(d.cond); try { const re = runEngine(pd); refNozzle.set(refKey, nozzlePart(pd, re, null)); } catch (e) { /* none */ } } res.parts.nozzle = nozzlePart(d, eng, refNozzle.get(refKey)); }
          else if (k === 'comb') res.parts.comb = combPart(d, eng);
        } catch (e) { if (typeof console !== 'undefined') console.warn('[ShapeLab] part ' + k + ' failed', e); }
      }
      /* ranges */
      const pr = { range: res.range, valid: res.valid };
      const bl = (pp, key) => { if (!pp) return; const v = { flowCoefficient: pp.flowCoef, psi: pp.psi, DF: pp.maxDF, MrelTip: pp.mrelTip, solidity: pp.solidityMid, sweepDeg: key === 'fan' ? d.rows.fan.sweep : d.rows.comp.sweep, incidence: pp.span ? pp.span.reduce((m, s) => Math.abs(s.incidence) > Math.abs(m) ? s.incidence : m, 0) : null, clearanceOverSpan: pp.tipGapPct / 100 };
        rangesFrom(pp.model, v, 'parts.' + key + '.', pr, { MrelTip: 'mrelTip', DF: 'stallMargin', incidence: 'stallMargin', flowCoefficient: 'eta', psi: 'pr', solidity: 'eta', sweepDeg: 'eta', clearanceOverSpan: 'eta' }); };
      bl(res.parts.fan, 'fan'); if (res.parts.comp && !res.parts.comp.unavailable) bl(res.parts.comp, 'comp');
      if (res.parts.turb) rangesFrom(res.parts.turb.model, { flowCoefficient: res.parts.turb.phi, psi: res.parts.turb.psi, reaction: res.parts.turb.reaction, zweifel: res.parts.turb.zweifel }, 'parts.turb.', pr, { psi: 'work', flowCoefficient: 'eta', reaction: 'eta', zweifel: 'eta' });
      if (res.parts.inlet) rangesFrom(res.parts.inlet.model, { M0: d.cond.M, contractionRatio: eng.A.inlet.contractionRatio, ramps: d.inlet.type === 'pitot' ? null : Math.max(d.inlet.ramp1, d.inlet.type === 'ramp2' ? d.inlet.ramp2 : 0) }, 'parts.inlet.', pr, { M0: 'recovery', contractionRatio: 'recovery', ramps: 'recovery' });
      if (res.parts.nozzle) rangesFrom(res.parts.nozzle.model, { NPR: res.parts.nozzle.npr, AeAt: d.nozzle.type === 'cd' ? d.nozzle.ar : null, divergentHalfAngleDeg: d.nozzle.type === 'cd' ? d.nozzle.half : null }, 'parts.nozzle.', pr, { NPR: 'cfg', AeAt: 'cfg', divergentHalfAngleDeg: 'cfg' });
      if (res.parts.comb) { const c = res.parts.comb; rangesFrom(c.model, { P3: c.P3 * 1e5, T3: c.T3 + K0, linerDpP: d.comb.dp / 100, linerLD: d.comb.length, phiPZ: c.phiPZ }, 'parts.comb.', pr, { P3: 'nox', T3: 'nox', linerDpP: 'pf', linerLD: 'pf', phiPZ: 'nox' }); }
      if (res.engine && eng.br.model && eng.br.model.valid) rangesFrom(eng.br.model, { T4: res.engine.t4 + K0, OPR: res.engine.opr, BPR: res.engine.bpr, M0: d.cond.M }, 'engine.', pr, { T4: 't4', OPR: 'thrust', BPR: 'tsfc', M0: 'thrust' });
      if (!eng.br.throttleApplied && d.cond.throttle < 0.999) res.range['engine.thrust'] = { state: 'out', why: 'Part throttle needs the matched whole-engine core, which is not loaded, so these numbers are at full power' };
      if (d.arch.afterburner) res.notes = ['The afterburner is drawn but not burned: numbers are dry thrust.'];
      res.warnings = buildWarnings(d, res, eng);
      res.models = modelsFrom(res, eng);
      res.source = eng.br.source;
    } catch (e) {
      if (typeof console !== 'undefined') console.error('[ShapeLab] physics threw', e);
      res = { ok: false, fail: { id: 'threw', text: DATA.COPY.failThrow, part: 'engine' }, engine: null, parts: {}, range: {}, warnings: [], models: clone(DATA.MODELS), chain: null, valid: [], scope };
    }
    res.ms = now() - t0;
    res.engineMs = eng ? eng.ms : null;
    return res;
  }

  function caps() {
    return { 'parts.fan.map': true, 'parts.comp.map': true, 'parts.turb.map': false, 'parts.nozzle.noise': true, 'parts.comb.loop': false, 'parts.comb.co': false, 'parts.inlet.curve': true, 'engine.ts': true, 'engine.fuelSplit': true, 'parts.fan.stress': true };
  }

  /* ------------------------------------------------------------------ scheduling: part now, engine later */
  const api = { evaluate, caps, presetDesign, toArch, runEngine, baseArch, engineKey, _cache: cache, PART_OF_BENCH };
  SL.physics = api;
  SL.presets.design = presetDesign;
  if (!SL.state.design) SL.state.design = presetDesign(DATA.ENGINE_PRESETS[0].id);
  SL.state.caps = caps();

  if (win) {
    let timer = null, lastEngMs = 0, raf = null, seq = 0;
    const benchPart = () => { const ui = SL.state.ui; return ui.workbench === 'engine' ? null : ui.part; };
    const emitResult = (res, transient) => { const prev = SL.state.result; if (transient) SL.state.resultLive = res; else { SL.state.result = res; SL.state.resultLive = null; } SL.emit('result', { result: res, prev, transient, scope: res.scope }); };
    const runAll = (transient, my) => {
      if (my !== seq) return;
      const res = evaluate(SL.state.design, { scope: 'all' });
      lastEngMs = res.engineMs || res.ms;
      emitResult(res, transient);
    };
    SL.on('design-change', ev => {
      const my = ++seq;
      clearTimeout(timer); if (raf) { cancelAnimationFrame(raf); raf = null; }
      if (ev.transient) {
        /* part block now, against the last engine result; the engine block follows */
        const last = SL.state.result, part = benchPart();
        const key = engineKey(SL.state.design);
        const cached = cache.engine.get(key);
        if (cached) { emitResult(evaluate(SL.state.design, { scope: 'all', engine: cached }), true); return; }
        if (part && last) {
          let eng; try { eng = runEngineLite(SL.state.design); } catch (e) { eng = null; }
          if (eng) { const res = evaluate(SL.state.design, { scope: 'part', part, engine: eng, engineStale: true, light: true }); res.engine = last.engine; res.ok = last.ok; res.fail = last.fail; res.engineStale = true; emitResult(res, true); }
        }
        if (lastEngMs < 12) raf = requestAnimationFrame(() => runAll(true, my));
        else timer = setTimeout(() => runAll(true, my), 120);
      } else {
        runAll(false, my);
      }
    });
    /* an engine stand-in for the part block during a drag: new architecture, last engine's operating point */
    function runEngineLite(d) {
      const last = SL.state.result && SL.state.result._eng;
      const A = toArch(d);
      const prev = lastEng; if (!prev) return null;
      return { A, br: prev.br, ms: 0 };
    }
    let lastEng = null;
    const origRun = runEngine;
    api.runEngine = function (d) { const e = origRun(d); lastEng = e; return e; };
    SL.on('result', ev => { if (!ev.transient) { try { lastEng = cache.engine.get(engineKey(SL.state.design)) || lastEng; } catch (e) { /* ignore */ } } });
    api.refresh = () => { const my = ++seq; runAll(false, my); };
  }
  return api;
});
