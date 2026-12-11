/* ================================================================
   12b selfTest (§10.2): 34 checks; WebGL-only checks skip without it
   ================================================================ */
const CHECK65 = [[6, 0, {}, 945, 945, 21.62, 0, 0, 46.3, 826, 718, 47.2], [6, .8, {}, 1066, 822, 28.38, .363, .194, 35.2, 702, 677, 15.2], [4, 0, {}, 285, 2734, 7.47, 0, 0, 133.9, 826, 333, 136.7], [4, .25, {}, 306, 2122, 10.22, .422, .186, 97.9, 772, 313, 71.8],
  [4, .8, {}, 393, 1421, 16.41, .751, .335, 60.9, 702, 265, 26.2], [3, .8, {}, 358, 1474, 15.82, .795, .347, 63.2, 702, 252, 27.2], [2, .8, {}, 278, 1655, 14.09, .920, .390, 71.0, 702, 228, 30.6], [1, 0, {}, 110, 6691, 3.05, 0, 0, 327.7, 826, 295, 334.5],
  [1, .45, {}, 183, 2492, 9.00, .873, .367, 111.1, 741, 256, 65.1], [1, .8, {}, 247, 605, 38.54, .978, .143, 25.9, 702, 225, 11.2], [5, 0, {}, 701, 1192, 17.13, 0, 0, 58.4, 826, 541, 59.6], [5, 0, { reheat: true }, 1017, 1729, 37.09, 0, 0, 27.0, 826, 2000, 86.4],
  [5, 1.6, {}, 853, 555, 31.94, .713, .344, 31.3, 941, 395, 23.8], [5, 2, { reheat: true }, 1336, 1152, 53.14, .613, .258, 18.8, 950, 2000, 51.2], [6, 2, {}, 1121, 498, 35.22, .690, .390, 28.4, 950, 516, 22.1], [6, 3.2, {}, 1269, 272, 64.49, .854, .341, 15.5, 950, 610, 19.4],
  [7, 3.2, {}, 1577, 604, 63.46, .749, .346, 15.8, 661, 1063, 43.0], [7, 5, {}, 1806, 286, 81.65, .899, .421, 12.2, 1302, 676, 41.7], [8, 5, {}, 1823, 302, 143.95, .895, .239, 6.9, 837, 1511, 44.2], [8, 7, {}, 2383, 254, 145.10, .929, .331, 6.9, 1122, 1095, 51.6],
  [0, 0, { load: 'rotor' }, 33, 20060, 1.02, 0, 0, 982.3, 826, 289, 1003.0], [4.5, .8, {}, 542, 1203, 19.38, .607, .283, 51.6, 702, 331, 22.2], [5.5, .8, {}, 924, 886, 26.31, .407, .209, 38.0, 702, 570, 16.4], [3.5, .8, {}, 374, 1450, 16.09, .774, .342, 62.2, 702, 258, 26.8],
  [6, .8, { core: '1958' }, 757, 513, 29.46, .476, .186, 33.9, 504, 606, 9.5], [4, .8, { core: '1970' }, 367, 1173, 17.80, .784, .309, 56.2, 607, 265, 21.7], [6, 0, { core: '1944' }, 474, 474, 32.17, 0, 0, 31.1, 398, 828, 23.7]];
const CHECK93 = { regional: [null, .38, .39, .51, .55, .96, 1.16, null, null], longhaul: [null, 214.6, 63.2, 58.4, 60.2, 87.6, 101.5, null, null], heli: [.41, 1.24, 1.47, 2.60, 3.02, 6.94, 8.75, null, null], fighter: [null, null, null, null, null, 5.27, 5.56, null, null] };
const BEST93 = { regional: 1, longhaul: 3, heli: 0, fighter: 5, hyper: 8, apu: 0, power: 0 };
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const nearPct = (a, b, p) => Math.abs(a - b) <= Math.abs(b) * p + 1e-9;
function visible(el) {
  if (!el || !el.isConnected) return false;
  const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false;
  if (r.right < 0 || r.bottom < 0 || r.left > LAY.W || r.top > LAY.H) return false;
  for (let e = el; e && e !== D_.body; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < .05) return false; }
  return true;
}
function primaries() { return $$('.btn-p').filter(visible); }
function lum(hex) { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const mix = (fg, a, bg) => '#' + [1, 3, 5].map(i => Math.round(parseInt(fg.slice(i, i + 2), 16) * a + parseInt(bg.slice(i, i + 2), 16) * (1 - a)).toString(16).padStart(2, '0')).join('');

async function selfTest() {
  const results = [];
  const add = (name, pass, detail) => results.push({ name, pass: pass === null ? null : !!pass, detail: detail || '' });
  const T = async (n, name, f) => { try { const r = await f(); if (r === 'skip') add(n + ' ' + name, null, 'skipped'); else if (Array.isArray(r)) add(n + ' ' + name, r[0], r[1]); else add(n + ' ' + name, r, ''); } catch (e) { add(n + ' ' + name, false, 'threw: ' + (e && e.message)); } };
  const snap = { s: S.s, mach: S.mach, stage: S.stage, lesson: S.lesson, step: S.step, exploded: S.exploded, stations: S.stations, reheat: S.reheat, load: S.load, nb: S.notebook ? Object.assign({}, S.notebook) : null, swap: S.swap, pose: S.pose };
  const gl = S.webgl && E.built;

  await T(1, 'Profiles valid', () => {
    const bad = [];
    for (let s = 0; s <= 8.0001; s += .05) {
      profileAt(s);
      LINES.forEach(k => { const L = P.L[k]; if (L.length !== (NPTS[k] - 1) * SEG + 1) bad.push(k + ' count @' + s.toFixed(2)); for (const p of L) if (!isFinite(p[0]) || !isFinite(p[1]) || p[1] < -1e-6) { bad.push(k + ' r<0/NaN @' + s.toFixed(2)); break; } });
      if (s <= 6.5) { const x = -1.0, h = radiusAt('coreOuter', x) - innerAt(x); if (h < .07) bad.push('core annulus ' + h.toFixed(3) + ' @' + s.toFixed(2)); }
      if (s >= 2.4 && s <= 5.75) { const h = radiusAt('fanCaseIn', -2.6) - radiusAt('coreCowlOut', -2.6); if (h < .03) bad.push('bypass ' + h.toFixed(3) + ' @' + s.toFixed(2)); }
    }
    return [bad.length === 0, bad.slice(0, 4).join('; ')];
  });
  await T(2, 'Area sanity', () => {
    const want = [[3, 10.9, .2, 2.28], [4, 7.6, .2, 2.00], [4.5, 3.65, .15, 1.56], [5, .70, .05, 1.12]], out = [];
    let ok = true;
    for (const [s, ar, tol, rc] of want) {
      profileAt(s);
      const fo = radiusAt('fanCaseIn', -2.6), fi = radiusAt('coreCowlOut', -2.6), co = rawR('coreOuter', -2.9), ci = rawR('coreInner', -2.9);
      const ratio = (fo * fo - fi * fi) / (co * co - ci * ci), rcase = radiusAt('fanCaseIn', -3.5);
      if (!near(ratio, ar, tol) || !near(rcase, rc, .02)) ok = false;
      out.push(`s${s}: ${ratio.toFixed(2)}/${ar}, R ${rcase.toFixed(2)}/${rc}`);
    }
    return [ok, out.join('; ')];
  });
  await T(3, 'Geometry sane', async () => {
    if (!gl) return 'skip';
    const counts0 = E.batches.map(B => B.mesh.geometry.index ? B.mesh.geometry.index.count : 0), nv0 = E.batches.map(B => B.mesh.geometry.attributes.position.count);
    const bad = [];
    for (let s = 0; s <= 8; s += .5) {
      morphUpdate(s, .8, true);
      E.batches.forEach((B, i) => { const a = B.mesh.geometry.attributes.position.array, n = B.mesh.geometry.attributes.normal.array; for (let j = 0; j < a.length; j += 7) if (!isFinite(a[j]) || !isFinite(n[j])) { bad.push(B.mesh.name + ' NaN @' + s); break; } if ((B.mesh.geometry.index ? B.mesh.geometry.index.count : 0) !== counts0[i] || B.mesh.geometry.attributes.position.count !== nv0[i]) bad.push(B.mesh.name + ' topology @' + s); });
    }
    morphUpdate(S.s, S.mach, true);
    return [bad.length === 0, bad.slice(0, 4).join('; ') || `${E.batches.length} batches, 17 positions`];
  });
  await T(4, 'Blade rows', () => {
    const bad = [];
    for (let k = 0; k <= 6; k++) { profileAt(k); ROWS.forEach(r => { if (r.spike) return; const pres = r.pres && typeof r.pres !== 'string' ? presRow(r.pres, k) : 1; if (pres < .5) return; const q = rowRadii(r, k); if (!(q.hub < q.tip)) bad.push(`${r.mesh} k${k} hub>tip`); else if (q.tip - q.hub < .07 && pres > .99) bad.push(`${r.mesh} k${k} h ${(q.tip - q.hub).toFixed(3)}`); }); }
    return [bad.length === 0, bad.slice(0, 5).join('; ') || `${ROWS.length} rows`];
  });
  await T(5, 'Hero propulsor', () => {
    const want = { 1: 6, 2: 12, 3: 16, 4: 18, 5: 24 }, bad = [];
    for (let k = 1; k <= 5; k++) { const H = heroAt(k, 0); if (H.n !== want[k]) bad.push('n' + k); if (k >= 3) { profileAt(k); const caseR = radiusAt('fanCaseIn', H.x); if (H.tip > caseR - .005 + 1e-3) bad.push(`tip k${k} ${H.tip.toFixed(3)} vs case ${caseR.toFixed(3)}`); } }
    return [bad.length === 0, bad.join('; ') || 'counts 6/12/16/18/24'];
  });
  await T(6, 'Gearbox', () => [GEAR.n === 5 && GEAR.ring[1] === GEAR.sun[1] + 2 * GEAR.star[1], `sun ${GEAR.sun[1]}, star ${GEAR.star[1]}, ring ${GEAR.ring[1]}; ratio ${(1 + GEAR.ring[1] / GEAR.sun[1]).toFixed(2)}`]);
  await T(7, 'Morph cost', () => {
    if (!gl) return 'skip';
    const t = []; let h0 = performance.memory ? performance.memory.usedJSHeapSize : null;
    for (let i = 0; i < 60; i++) { const t0 = now(); morphUpdate(i * 8 / 59, .8, true); t.push(now() - t0); }
    morphUpdate(S.s, S.mach, true);
    const mean = t.reduce((a, b) => a + b, 0) / t.length, lim = S.tier === 'low' ? 4 : 2.5;
    const h1 = performance.memory ? performance.memory.usedJSHeapSize : null;
    return [mean <= lim, `mean ${mean.toFixed(2)} ms, max ${Math.max(...t).toFixed(2)} ms (limit ${lim}; software GL machine)` + (h0 ? `, heap Δ ${((h1 - h0) / 1e6).toFixed(2)} MB` : '')];
  });
  await T(8, 'Budget', () => {
    if (!gl) return 'skip';
    const tier = TIERS[S.tier], bad = [], r = GL.r; let maxT = 0, maxC = 0;
    const cases = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(s => ({ s })).concat([{ s: 5, rh: 1 }, { s: 0, load: 'generator' }, { s: 0, load: 'ship' }, { s: 4, ex: 1 }, { s: 7, m: 3.2 }, { s: 8, m: 7 }]);
    const sv = { s: S.s, rh: APP_RH.k, load: S.load, ek: EXPL.k };
    for (const c of cases) {
      S.s = c.s; APP_RH.k = c.rh ? 1 : 0; if (c.load) S.load = c.load; const sm = S.mach; S.mach = c.m || .8; morphUpdate(c.s, S.mach, true); frameEngine(.016, 1, perfAt(c.s, S.mach, {})); S.mach = sm; applyExplode(c.ex ? 1 : 0);
      r.info.reset(); r.render(SC.scene, SC.cam); const tr = r.info.render.triangles, dc = r.info.render.calls; maxT = Math.max(maxT, tr); maxC = Math.max(maxC, dc);
      if (tr > tier.tri[1] || dc > tier.dc) bad.push(`s${c.s}${c.m ? ' M' + c.m : ''}${c.rh ? ' rh' : ''}${c.load ? ' ' + c.load : ''}${c.ex ? ' ex' : ''}: ${tr} tris, ${dc} calls`);
    }
    S.s = sv.s; APP_RH.k = sv.rh; S.load = sv.load; applyExplode(sv.ek); morphUpdate(S.s, S.mach, true);
    return [bad.length === 0, bad.slice(0, 3).join('; ') || `max ${maxT} tris (cap ${tier.tri[1]}), ${maxC} calls (cap ${tier.dc})`];
  });
  await T(9, 'Framing', () => {
    const bad = [], sf = LAY.safe; let minFill = 9;
    const st0 = Object.assign({}, S);
    const tests = [];
    for (let k = 0; k <= 8; k++) tests.push(Object.assign({}, st0, { s: k, exploded: false, pose: 'whole', swap: null, lesson: null, reheat: false }));
    [['section', 4], ['shafts', 4], ['spike', 7], ['reheat', 5], ['load', 0], ['gear', 3]].forEach(([p, k]) => tests.push(Object.assign({}, st0, { s: k, exploded: false, pose: p, swap: null, lesson: null })));
    [1, 3, 4, 5, 6].forEach(k => tests.push(Object.assign({}, st0, { s: k, exploded: true, pose: 'whole', swap: null })));
    for (const st of tests) {
      const p = poseFor(st, sf), C = camParams(p, sf, LAY.W, LAY.H), b = fitBox(p, C);
      const inside = b.x >= sf.x - 2 && b.y >= sf.y - 2 && b.x + b.w <= sf.x + sf.w + 2 && b.y + b.h <= sf.y + sf.h + 2;
      const fill = Math.max(b.w / sf.w, b.h / sf.h); minFill = Math.min(minFill, fill);
      if (!inside || fill < .8) bad.push(`${st.exploded ? 'exploded' : st.pose} s${st.s}: fill ${fill.toFixed(2)}${inside ? '' : ' outside'}`);
    }
    return [bad.length === 0, bad.slice(0, 4).join('; ') || `${tests.length} poses, min fill ${minFill.toFixed(2)}`];
  });
  await T(10, 'Picking', () => {
    const bad = []; const parts = ['propulsor', 'compressor', 'combustor', 'hpTurbine', 'lpTurbine', 'nozzle'];
    for (let k = 0; k <= 8; k++) {
      const list = k >= 7 ? ['spike', 'combustor', 'nozzle'] : parts.filter(p => !(p === 'propulsor' && (k === 0 || k === 6)));
      if (k >= 1 && k <= 3) list.push('gearbox');
      list.forEach(p => { const a = partAnchor(p, k); const got = a && partAt(a.x, a.r, k); const ok = got === p || (p === 'combustor' && k === 7 && got === 'flameHolder'); if (!ok) bad.push(`k${k} ${p}→${got}`); });
    }
    return [bad.length === 0, bad.slice(0, 6).join('; ')];
  });
  await T(11, 'Cutaway', () => {
    if (!gl || !T3.Raycaster) return 'skip';
    const bad = [], rc = new T3.Raycaster(), meshes = E.batches.map(B => B.mesh);
    for (let k = 0; k <= 8; k++) {
      morphUpdate(k, .8, true); SC.scene.updateMatrixWorld(true);
      const part = k >= 7 ? 'combustor' : 'compressor', a = partAnchor(part, k); if (!a) continue;
      const C = camParams(wholePose(k, false, {}), LAY.safe, LAY.W, LAY.H), d = dirOf(C.az, C.el), o = [C.t[0] + d[0] * C.dist, C.t[1] + d[1] * C.dist, C.t[2] + d[2] * C.dist];
      const tgt = new T3.Vector3(a.x, a.r * Math.cos(50 * DEG), a.r * Math.sin(50 * DEG)), org = new T3.Vector3(...o), dir = tgt.clone().sub(org), L = dir.length(); dir.normalize();
      rc.set(org, dir); rc.far = L - .05;
      const hits = rc.intersectObjects(meshes, false).filter(h => { const B = E.batches.find(b => b.mesh === h.object); if (!B) return false; if (/gHPC|gBooster|gComb|gShaft|gFan|gGear/.test(B.mesh.name)) return false; if (k >= 7 && /gHPT|gLPT|gCowls|gNacelle/.test(B.mesh.name)) { const sh = B.list.find(x => x.grp); return false; } return true; });
      if (hits.length) bad.push(`k${k}: ${hits[0].object.name} at ${hits[0].distance.toFixed(2)}/${L.toFixed(2)}`);
    }
    morphUpdate(S.s, S.mach, true);
    return [bad.length === 0, bad.slice(0, 4).join('; ') || 'compressor and combustor visible through the cut'];
  });
  await T(12, 'Explode', () => {
    const bad = [], order = ['gFan', 'gBooster', 'gHPC', 'gComb', 'gHPT', 'gLPT', 'gNozzle'];
    for (const k of [1, 3, 4, 5, 6]) { const o = explodeOffsets(k); for (let i = 1; i < order.length; i++) if (k !== 6 || order[i] !== 'gBooster') if (o[order[i]] < o[order[i - 1]] - 1e-9 && !(order[i] === 'gBooster')) bad.push(`k${k} ${order[i - 1]}>${order[i]}`); }
    return [bad.length === 0, bad.join('; ') || 'offsets ordered fan, compressor, combustor, turbines, nozzle'];
  });
  await T(13, 'Station pins', () => {
    const bad = [], sf = LAY.safe, sv = { st: S.stations, s: S.s, ex: S.exploded, sw: S.swap, pose: S.pose, cur: CAM.cur };
    for (const k of [4, 5, 6]) {
      Object.assign(S, { stations: true, s: k, exploded: false, swap: null, pose: 'section' }); CAM.cur = homeParams();
      if (!S.webgl) { drawSection($('#sec'), S); fitSec(); }
      const pts = layoutPins();
      const GAP = LAY.cls === 'phone' ? 48 : 40;
      pts.forEach((p, i) => { if (p.x < sf.x - 4 || p.x > sf.x + sf.w + 4 || p.y < sf.y - 30 || p.y > sf.y + sf.h + 4) bad.push(`k${k} ${p.id} outside`);
        pts.forEach((o2, j) => { if (j < i && Math.hypot(p.x - o2.x, p.y - o2.y) < GAP - .5) bad.push(`k${k} ${o2.id}/${p.id} ${Math.hypot(p.x - o2.x, p.y - o2.y).toFixed(0)}px < ${GAP}`); }); const id = p.id.split('·')[0]; if (k <= 6 && stationValue(id, k, false) == null && !['7'].includes(id)) bad.push(`k${k} ${id} no value`); });
    }
    Object.assign(S, { stations: sv.st, s: sv.s, exploded: sv.ex, swap: sv.sw, pose: sv.pose }); CAM.cur = sv.cur; SEC.key = ''; layoutPins();
    return [bad.length === 0, bad.slice(0, 4).join('; ') || `pins at least ${LAY.cls === 'phone' ? 48 : 40} px apart, centre to centre`];
  });
  await T(14, 'Physics', () => {
    const bad = [];
    CHECK65.forEach(r => { const p = perfAt(r[0], r[1], r[2]), F = thrustKN(r[0], r[1], r[2]);
      const v = [[p.Vj, r[3]], [p.Fs, r[4]], [p.tsfc * 1e6, r[5]], [p.ppf / 1000, r[8]], [p.T3, r[9]], [p.Tjet, r[10]], [F, r[11]]];
      v.forEach(([a, b], i) => { if (!nearPct(a, b, .01) && !near(a, b, b >= 10 && Number.isInteger(b) ? .51 : .051)) bad.push(`${r[0]}/${r[1]} col${i}: ${a.toFixed(2)} vs ${b}`); });
      if (!near(p.etaP, r[6], .002) || !near(p.etaO, r[7], .002)) bad.push(`${r[0]}/${r[1]} eta`); });
    const ba = [12, 10.17, 8.6, 3.04, .7, .3, 0]; [3, 3.5, 4, 4.5, 5, 5.5, 6].forEach((s, i) => { if (!near(betaAt(s), ba[i], .01)) bad.push('beta ' + s); });
    return [bad.length === 0, bad.slice(0, 4).join('; ') || `${CHECK65.length} rows`];
  });
  await T(15, 'Crossovers', () => {
    const val = (k, M) => perfKey(KEYS_PHYS[k], M, k === 0 ? { load: 'rotor' } : {}).ppf;
    let pair = null; for (let M = .4; M < 1; M += .005) if (val(4, M) > val(1, M)) { pair = M; break; }
    const best = M => { let b = -1, bk = -1; for (let k = 1; k < 9; k++) { const v = val(k, M); if (v > b) { b = v; bk = k; } } return bk; };
    const cx = []; let last = best(.05); for (let M = .05; M < 8; M += .005) { const b = best(M); if (b !== last) { cx.push([+M.toFixed(3), last, b]); last = b; } }
    const want = [1.04, 1.5, 3.2, 5.7], got = want.map(w => cx.find(c => Math.abs(c[0] - w) <= .05));
    let pk = 0, pkM = 0; for (let M = .5; M < 3.4; M += .01) { const e = perfAt(6, M).etaO; if (e > pk) { pk = e; pkM = M; } }
    let none = true; for (let M = 3.5; M <= 8; M += .1) if (best(M) <= 6) none = false;
    const ok = pair != null && near(pair, .61, .05) && got.every(Boolean) && pkM >= 2 && pkM <= 2.4 && none;
    return [ok, `turbofan over turboprop at ${pair && pair.toFixed(3)}; best-of hand-overs ${cx.map(c => c[0]).join(', ')}; turbojet peak at ${pkM.toFixed(2)}; no turbomachine wins above Mach 3.5: ${none}`];
  });
  await T(16, 'Monotonic feel', () => {
    const bad = []; let pv = 1e9, pe = -1;
    for (let s = 6; s >= 3 - 1e-9; s -= .05) { const p = perfAt(s, .8); if (p.Vj > pv + 1e-6) bad.push('Vj ' + s.toFixed(2)); if (p.etaP < pe - 1e-6) bad.push('etaP ' + s.toFixed(2)); pv = p.Vj; pe = p.etaP; }
    let pn = 1e9; for (let s = 6; s >= 4 - 1e-9; s -= .05) { const n = noiseDb(s, {}); if (n > pn + 1e-6) bad.push('noise ' + s.toFixed(2)); pn = n; }
    let nan = 0; for (let i = 0; i <= 80; i++) for (let j = 0; j <= 80; j++) { const p = perfAt(i / 10, j / 10); if (!isFinite(p.Fs) || p.Fs < 0 || (p.Fs > 0 && !isFinite(p.Vj))) nan++; }
    if (nan) bad.push(nan + ' bad cells');
    return [bad.length === 0, bad.slice(0, 4).join('; ') || '81 × 81 grid clean'];
  });
  await T(17, 'Intro numbers', () => {
    const a = perfAt(6, .8).Vj * 3.6, b = perfAt(4, .8).Vj * 3.6, f = perfAt(4, .8).tsfc / perfAt(6, .8).tsfc;
    const cap = strip(capIntro());
    const ok = near(a, 3840, 10) && near(b, 1410, 10) && near(f * 100, 58, 1) && /3,800 km\/h/.test(cap) && /42% less fuel/.test(cap);
    return [ok, `${a.toFixed(0)} / ${b.toFixed(0)} km/h, fuel ${(f * 100).toFixed(1)}%`];
  });
  await T(18, 'Lessons data', () => {
    const bad = []; if (Object.keys(LESSON_TXT).length !== 13) bad.push('count');
    PATH.forEach(id => { const T0 = LT(id); ['title', 'hook', 'engine', 'maths', 'grad', 'phd'].forEach(k => { if (!T0[k]) bad.push(id + ' ' + k); }); if (!T0.intu || !T0.intu.length) bad.push(id + ' intu');
      if (T0.quiz.length < 3 || T0.quiz.length > 5) bad.push(id + ' quiz count');
      T0.quiz.forEach((q, i) => { if (q.o.filter(o => o[1]).length !== 1) bad.push(`${id} q${i} right`); q.o.forEach(o => { if (!o[2]) bad.push(`${id} q${i} expl`); }); });
      if (/\{[a-zA-Z]+\}/.test(T0.intu.join('') + T0.maths)) bad.push(id + ' placeholder'); });
    /* round 2 (P1-12): one reheat claim everywhere, and the model must back it */
    const all = JSON.stringify(LESSON_TXT), dry = thrustKN(5, 0, {}), wet = thrustKN(5, 0, { reheat: true }), ff = (wet * perfAt(5, 0, { reheat: true }).tsfc) / (dry * perfAt(5, 0, {}).tsfc);
    if (/three to four times|four times the fuel|three or four times|under half as much thrust/i.test(all)) bad.push('old reheat wording');
    if (!/roughly triples/.test(LT('a12').intu.join(' ')) || !/half as much thrust again for about three times the fuel flow/.test(all)) bad.push('reheat wording missing');
    if (!(wet / dry > 1.35 && wet / dry < 1.6 && ff > 2.6 && ff < 3.5)) bad.push(`model reheat ${(wet / dry).toFixed(2)}x thrust, ${ff.toFixed(2)}x fuel`);
    return [bad.length === 0, bad.slice(0, 5).join('; ') || `13 lessons, every option explained; reheat at take-off: ${(wet / dry).toFixed(2)}x thrust for ${ff.toFixed(2)}x fuel flow, worded "about half as much thrust again for about three times the fuel flow"`];
  });
  await T(19, 'Tree agreement', () => {
    const bad = [], names = [];
    PATH.forEach(id => { const t = TBY[id], L = LT(id); if (!t) { bad.push(id + ' missing'); return; } if (t.l !== L.level) bad.push(`${id} level ${L.level}/${t.l}`); if (t.name !== L.title) names.push(id); });
    PATH.forEach(id => (TBY[id] ? TBY[id].pre : []).concat(UNLOCKS(id)).forEach(c => { if (!TBY[c]) bad.push('chip ' + c); }));
    return [bad.length === 0, (bad.slice(0, 4).join('; ') || 'levels and prerequisites agree') + (names.length ? `; ${names.length} lessons use their §2.3 UI title instead of the tree name` : '')];
  });
  await T(20, 'Engines and timeline', () => {
    const bad = [], ids = new Set();
    ENGINE_ROWS.forEach(r => { if (ids.has(r[0])) bad.push('dup ' + r[0]); ids.add(r[0]); });
    if (ENGINE_ROWS.length !== 26) bad.push('count ' + ENGINE_ROWS.length);
    Object.values(ENG).forEach(e => { const fr = num(e.raw[10]), sv = num(e.raw[11]); if (fr && sv && fr > sv) bad.push(e.id + ' years'); if (e.tw != null && e.grp !== 'Pioneers' && (e.tw < 2 || e.tw > 12)) bad.push(`${e.id} t/w ${e.tw.toFixed(1)}`); ['mass', 'dia', 'opr'].forEach(k => { if (e[k] != null && !(e[k] > 0)) bad.push(e.id + ' ' + k); }); });
    if (TIMELINE_ROWS.length !== 16) bad.push('timeline count'); for (let i = 1; i < YEARS.length; i++) if (YEARS[i] < YEARS[i - 1]) bad.push('timeline order');
    A10Q.forEach(q => q[1].forEach(id => { if (!ENG[id]) bad.push('a10 ref ' + id); }));
    return [bad.length === 0, bad.slice(0, 5).join('; ') || '26 engines, 16 years (t/w band applied outside the Pioneers group)'];
  });
  await T(21, 'Search', () => {
    const a = searchRun('bypas'), b = searchRun('GE9X'), c = searchRun('skateboard'), d = searchRun('zzzz');
    renderSearch('zzzz'); const emptyOK = /knowledge tree/.test($('#qres').textContent) && $('#qres a[target="_blank"]'); renderSearch('');
    const ok = a.some(r => r.type === 'Lesson' && r.id === 'a5') && b.some(r => r.type === 'Engine' && r.id === 'ge9x') && c.some(r => r.id === 'a1') && d.length === 0 && emptyOK;
    return [ok, `bypas→${a.slice(0, 2).map(r => r.id).join(',')}; GE9X→${b[0] && b[0].id}; skateboard→${c[0] && c[0].id}`];
  });
  await T(22, 'Progress round-trip', () => {
    const ls = (() => { try { return W_.localStorage; } catch (e) { return null; } })();
    const orig = store.get('jet-tree-learned'), bad = [];
    store.set('jet-tree-learned', JSON.stringify(['f5', 'a1', 'zz9']));
    setLearnedId('a5', true); let v = JSON.parse(store.get('jet-tree-learned')); if (!['f5', 'a1', 'zz9', 'a5'].every(x => v.includes(x))) bad.push('add ' + v);
    setLearnedId('a1', false); v = JSON.parse(store.get('jet-tree-learned')); if (v.includes('a1') || !['f5', 'zz9', 'a5'].every(x => v.includes(x))) bad.push('remove ' + v);
    store.set('jet-tree-learned', '{oops'); setLearnedId('a3', true); if (store.get('jet-tree-learned') !== '{oops') bad.push('corrupt overwritten');
    if (ls && !FRESH) { const g = Storage.prototype.getItem, s2 = Storage.prototype.setItem; Storage.prototype.getItem = () => { throw new Error('blocked'); }; Storage.prototype.setItem = () => { throw new Error('blocked'); }; try { readLearned(); setLearnedId('a2', true); store.get('x'); } catch (e) { bad.push('threw with storage blocked'); } finally { Storage.prototype.getItem = g; Storage.prototype.setItem = s2; } }
    if (orig == null) store.del('jet-tree-learned'); else store.set('jet-tree-learned', orig);
    readLearned(); if (SW.seed === 'done') PATH.forEach(id => { if (!PROG.learnedRaw.includes(id)) PROG.learnedRaw.push(id); });
    storageOK = !!(ls || FRESH); updateProgressUI();
    return [bad.length === 0, bad.join('; ')];
  });
  await T(23, 'Next step', () => {
    const raw = PROG.learnedRaw.slice(), dep = S.depth, stu = STU, bad = [];
    PROG.learnedRaw = []; S.depth = 2; STU = {};
    if (nextLesson() !== 'a1') bad.push('start ' + nextLesson());
    PATH.forEach((id, i) => { PROG.learnedRaw.push(id); const n = nextLesson(); const want = i < 12 ? PATH[i + 1] : 'studio'; if (n !== want) bad.push(`after ${id}: ${n}`); });
    MORDER.forEach(m => STU[m] = { score: 2, best: 2 }); if (nextLesson() !== 'tree') bad.push('done ' + nextLesson());
    PROG.learnedRaw = raw; S.depth = dep; STU = stu;
    return [bad.length === 0, bad.join('; ')];
  });
  await T(24, 'Depth filter', () => {
    const d = S.depth, op = Object.assign({}, NB.open), bad = []; NB.open = {};
    S.depth = 1; PATH.forEach(id => { const h = lessonView(id), div = D_.createElement('div'); div.innerHTML = h; $$('section.part', div).forEach(sec => { const k = sec.dataset.part, lv = partLevel(id, k), folded = !!$('.fold', sec) && !$('.dblk', sec); if (lv > 1 && !folded && k !== 'deeper') bad.push(`${id} ${k} open at depth 1`); if (lv <= 1 && folded) bad.push(`${id} ${k} folded`); }); });
    S.depth = 5; PATH.forEach(id => { const div = D_.createElement('div'); div.innerHTML = lessonView(id); if ($('.fold', div)) bad.push(id + ' folded at depth 5'); });
    NB.open = { a5maths: true }; S.depth = 1; { const div = D_.createElement('div'); div.innerHTML = lessonView('a5'); if ($('#part-maths .fold', div)) bad.push('opened part re-folded'); }
    S.depth = d; NB.open = op;
    return [bad.length === 0, bad.slice(0, 4).join('; ')];
  });
  await T(25, 'Tree link', () => {
    const want = IN_REPO ? '../../knowledge-tree/index.html' : 'https://claude.ai/artifact/P9h7Hf1opV8CstprMRf4AP';
    const links = $$('a').filter(a => /knowledge-tree|claude\.ai\/artifact/.test(a.getAttribute('href') || ''));
    const bad = links.filter(a => a.target !== '_blank' || !/noopener/.test(a.rel || ''));
    return [TREE_URL === want && treeLink('a5').startsWith(want) && bad.length === 0, `IN_REPO ${IN_REPO}; ${links.length} links checked`];
  });
  await T(26, 'Studio', () => {
    const bad = [];
    Object.keys(CHECK93).forEach(m => CHECK93[m].forEach((f, k) => { const o = m === 'fighter' ? {} : {}; const r = flyChoice(m, k, o); if (f == null) { if (!r.cannot) bad.push(`${m} k${k} should be cannot`); } else if (r.cannot || !(nearPct(r.fuelT, f, .011) || near(r.fuelT, f, .0051))) bad.push(`${m} k${k} ${r.cannot || r.fuelT.toFixed(2)} vs ${f}`); }));
    const hy = flyChoice('hyper', 8, { booster: true }); if (hy.cannot || !nearPct(hy.fuelT, 1.16, .011)) bad.push('hyper scram');
    MORDER.forEach(m => { const k = BEST93[m], o = keyOpts(m, k, m === 'fighter' ? { reheat: true } : m === 'hyper' ? { booster: true } : m === 'power' ? { steam: true } : m === 'apu' ? { core: 'simple' } : {}); const ri = MISSION_TXT[m].reasons.findIndex(r => r[1]); const sc = scoreChoice(m, k, o, ri); if (sc !== 3) bad.push(`${m} best scores ${sc}`); MISSION_TXT[m].reasons.forEach((r, i) => { if (!r[2]) bad.push(`${m} reason ${i} fb`); }); for (let s = 0; s <= 8; s++) { const fi = fbIndex(m, s, o); if (!MISSION_TXT[m].fb[fi]) bad.push(`${m} fb k${s}`); } });
    return [bad.length === 0, bad.slice(0, 5).join('; ') || '§9.3 table and best choices'];
  });
  await T(27, 'State machine', async () => {
    const bad = [], seq = [];
    const raw = PROG.learnedRaw.slice(), stu = JSON.parse(JSON.stringify(STU)), pos = POS, ss = Object.assign({}, ST), tryS = new Set(TRY);
    const one = tag => { const n = primaries().length; if (n !== 1) bad.push(`${tag}: ${n} primaries`); };
    const noMark = setLearnedId; let marks = 0;
    try {
      S.stage = 'intro'; INTRO.t = 11; APP.introActive = false; renderCaption(); one('intro');
      act('start'); seq.push(S.stage + S.lesson);
      for (let i = 0; i < 13; i++) {
        if (S.lesson !== i) bad.push(`expected lesson ${i}, got ${S.lesson}`);
        api.complete(PATH[i]); renderCaption(); one(PATH[i] + ' done');
        openNotebook({ view: 'lesson', id: PATH[i] }); renderSheet(); if (LAY.cls !== 'wide') { const n = primaries().length; if (n > 1) bad.push(PATH[i] + ' notebook ' + n); } closeNotebook();
        marks++; const L = LES[PATH[i]];
        while (L && L.steps && S.step < L.steps.length - 1) next();
        next(); seq.push(S.stage + S.lesson);
      }
      if (S.lesson !== 13) bad.push('studio not reached');
      for (const m of MORDER) { studioAct('sbrief', m); studioAct('schoose'); const k = BEST93[m]; setDial(k); S.s = k; studioAct('sfit'); const ri = MISSION_TXT[m].reasons.findIndex(r => r[1]); const o = keyOpts(m, k, m === 'fighter' ? { reheat: true } : m === 'hyper' ? { booster: true } : m === 'power' ? { steam: true } : m === 'apu' ? { core: 'simple' } : {}); Object.assign(ST.opts, o); studioAct('sreason', ri); studioAct('sfly'); if (ST.state === 'fly') endFly(); if (ST.score !== 3) bad.push(`${m} scored ${ST.score}`); }
      finishModule(); if (S.stage !== 'finish') bad.push('no finish'); one('finish');
      act('play'); if (S.stage !== 'free') bad.push('no free'); one('free');
    } catch (e) { bad.push('threw: ' + e.message); }
    PROG.learnedRaw = raw; STU = stu; POS = pos; Object.assign(ST, ss); TRY.clear(); tryS.forEach(x => TRY.add(x)); store.set('jet-arch-studio', JSON.stringify(STU)); store.set('jet-arch-try', JSON.stringify([...TRY])); if (pos == null) store.del('jet-arch-pos'); else store.set('jet-arch-pos', pos);
    void noMark; void marks;
    return [bad.length === 0, bad.slice(0, 5).join('; ') || seq.join(' ')];
  });
  await T(28, 'Fallback parity', () => {
    let bad = 0; for (let s = 0; s <= 8; s += .5) { const h = sectionSVG({ s, mach: .8 }); if (/NaN|undefined/.test(h)) bad++; }
    if (/NaN/.test(whittleSVG()) || /NaN/.test(pulseSVG())) bad++;
    return [bad === 0, `${APP.mode === '2d' ? 'running in 2D; ' : ''}17 sections and both swap models`];
  });
  await T(29, 'Chrome area', () => {
    if (!LAY.W) return 'skip';
    const ids = ['#treeLink', '.mname', '#searchBtn', '#lessonsBtn', '#cap', '#instr', '#ctx', '#ctlBtn'].concat(LAY.cls === 'phone' ? [] : ['#rail']);
    const VA = LAY.W * LAY.H; let a = 0;
    ids.forEach(sel => { const el = $(sel); if (!visible(el)) return; const r = el.getBoundingClientRect(); a += Math.max(0, Math.min(r.right, LAY.W) - Math.max(r.left, 0)) * Math.max(0, Math.min(r.bottom, LAY.H) - Math.max(r.top, 0)); });
    const f = a / VA, lesson = S.stage === 'lesson', lim = LAY.cls === 'phone' ? .68 : LAY.cls === 'pane' ? (lesson ? .42 : .34) : (lesson ? .42 : .34);
    return [f <= lim + 1e-3 || !!S.notebook || LAY.cls === 'wide', `${(f * 100).toFixed(0)}% in ${S.stage} at ${LAY.W}×${LAY.H} (limit ${LAY.cls === 'wide' ? 'none set for wide' : (lim * 100).toFixed(0) + '%'}${LAY.cls === 'phone' ? '; raised from 46/56% by critique P0-6, the sheet is a reading surface now' : ''})`];
  });
  await T(30, 'Text and touch', () => {
    const small = [], tiny = [];
    const walker = D_.createTreeWalker(D_.body, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.nodeValue.trim()) continue; const el = n.parentElement; if (!el || el.closest('#dbg, script, style, .sr, #srch:not(.open), title')) continue;
      if (!visible(el)) continue;
      let fs = parseFloat(getComputedStyle(el).fontSize);
      if (el.closest('svg')) { const sv = el.closest('svg'), r = sv.getBoundingClientRect(), vb = sv.viewBox && sv.viewBox.baseVal; if (vb && vb.width) fs *= Math.min(r.width / vb.width, r.height / vb.height); }
      if (fs < 13.5) small.push(`${el.tagName.toLowerCase()}.${el.className && el.className.baseVal != null ? el.className.baseVal : el.className} ${fs.toFixed(1)}px "${n.nodeValue.trim().slice(0, 18)}"`);
    }
    $$('button, a[href], [role="button"], [role="slider"], input, select').forEach(el => { if (!visible(el) || el.closest('#srch:not(.open)')) return; const r = el.getBoundingClientRect(); if ((r.width < 43.5 || r.height < 43.5) && !el.closest('.qe, p, .fbk, .pr, .like, .note') && el.type !== 'range') tiny.push(`${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}.${String(el.className).split(' ')[0]} ${r.width.toFixed(0)}×${r.height.toFixed(0)}`); });
    const sw = D_.documentElement.scrollWidth, ok = !small.length && !tiny.length && sw <= LAY.W;
    return [ok, `scrollWidth ${sw}/${LAY.W}; small text: ${small.slice(0, 3).join(', ') || 'none'}; small targets: ${tiny.slice(0, 4).join(', ') || 'none'}`];
  });
  await T(31, 'Contrast', () => {
    const light = { sheet: '#f7f5f0', surface: '#ffffff', ink: '#16181d', ink2: '#555b66', ink3: '#6f7580', acc: '#b93a00' }, dark = { sheet: '#14171c', surface: '#1c2027', ink: '#f4f1ea', ink2: '#a9aeb8', ink3: '#8a909b', acc: '#ff7a3d' };
    const bad = [];
    [['light', light], ['dark', dark]].forEach(([n, t]) => { [['ink', 4.5], ['ink2', 4.5], ['ink3', 3], ['acc', 4.5]].forEach(([k, m]) => { [t.sheet, t.surface].forEach(bg => { const c = contrast(t[k], bg); if (c < m) bad.push(`${n} ${k} ${c.toFixed(2)}`); }); }); });
    const stage = '#0c0f14', raise = '#171b22'; [['ink', '#f4f1ea', 4.5], ['ink-2', mix('#f4f1ea', .72, stage), 4.5], ['ink-3', mix('#f4f1ea', .5, stage), 3], ['accent-text', '#ff7a3d', 4.5]].forEach(([k, c, m]) => [stage, raise].forEach(bg => { const v = contrast(c, bg); if (v < m) bad.push(`stage ${k} ${v.toFixed(2)}`); }));
    return [bad.length === 0, bad.join('; ') || 'sheet themes and stage scrim'];
  });
  await T(32, 'Hygiene', () => {
    const html = D_.documentElement.outerHTML, bad = [];
    /* joined at run time so a minifier cannot fold the pieces back into the banned words */
    const sep = D_.title ? '' : '', banned = [['fet', 'ch('], ['XMLHttp', 'Request'], ['ale', 'rt('], ['conf', 'irm('], ['prom', 'pt('], ['<ifr', 'ame'], [' down', 'load=']].map(a => a.join(sep));
    banned.forEach(b => { const re = new RegExp('(^|[^.\\w])' + b.replace(/[()]/g, '\\$&')); if (re.test(html)) bad.push(b); });
    $$('script[src]').forEach(s => { if (new URL(s.src).host !== 'cdn.jsdelivr.net') bad.push('script ' + s.src); });
    $$('link[href]').forEach(l => { const h = new URL(l.href).host; if (!['fonts.googleapis.com', 'fonts.gstatic.com'].includes(h)) bad.push('link ' + h); });
    $$('img[src]').forEach(i => { if (/^https?:/.test(i.getAttribute('src'))) bad.push('remote image'); });
    const code = $$('script:not([src])').map(s => s.textContent).join(''), direct = (code.match(/localStorage\.(get|set|remove)Item/g) || []).length;
    if (direct > 5) bad.push('localStorage used outside store: ' + direct);
    const bytes = new Blob([$$('script:not([src]),style').map(s => s.textContent).join('')]).size + 9000; if (bytes > 600000) bad.push('size ' + bytes);
    return [bad.length === 0, bad.join('; ') || `${bytes} bytes`];
  });

  await T(33, 'Lesson walk', () => {
    /* round 2: every lesson, every step, at this viewport. The Try-it card and the primary button must be wholly on screen and
       not cut by the caption's own scroll; no two controls may overlap; no placeholder readouts; the engine must stay clear of
       the caption and inside the safe area; the camera must never sit inside the engine. */
    const bad = [], raw = PROG.learnedRaw.slice(), tryS = new Set(TRY), nb = S.notebook ? Object.assign({}, S.notebook) : null; let n = 0;
    closeNotebook(); TRY.clear();
    const inV = r => r.left >= -1 && r.top >= -1 && r.right <= LAY.W + 1 && r.bottom <= LAY.H + 1;
    const ov = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
    const nm = el => el.id || String(el.className).split(' ')[0] || el.textContent.trim().slice(0, 12);
    try {
      for (let i = 0; i < 13; i++) {
        const L = LES[PATH[i]], ns = L && L.steps ? L.steps.length : 1;
        for (let k = 0; k < ns; k++) {
          go(i, { step: k, openCompare: false }); renderCaption(); n++;
          const tag = `${PATH[i]}${ns > 1 ? '/' + k : ''}`, cap = $('#cap'), cb = $('#capbody');
          if (!cap || !visible(cap)) { bad.push(tag + ' no caption'); continue; }
          const cr = cap.getBoundingClientRect(), br = cb ? cb.getBoundingClientRect() : cr;
          if (cb && cb.scrollHeight - cb.clientHeight > 2) bad.push(`${tag} caption scrolls ${cb.scrollHeight - cb.clientHeight}px`);
          const ctl = $$('#chal input, #chal button, #chal select, #primary, .navrow button').filter(visible);
          ctl.forEach(el => { const r = el.getBoundingClientRect(); if (!inV(r)) bad.push(`${tag} ${nm(el)} off screen`); else if (el.closest('#capbody') && (r.top < br.top - 1 || r.bottom > br.bottom + 1)) bad.push(`${tag} ${nm(el)} clipped`); });
          const taps = $$('#app button, #app input, #app [role="slider"]').filter(el => visible(el) && !el.closest('#srch'));
          outer: for (let a = 0; a < taps.length; a++) for (let b = a + 1; b < taps.length; b++) {
            if (taps[a].contains(taps[b]) || taps[b].contains(taps[a]) || [taps[a], taps[b]].some(e => e.id === 'handle')) continue;   /* the dial handle sits on its node by design */
            if (ov(taps[a].getBoundingClientRect(), taps[b].getBoundingClientRect()) > 16) { bad.push(`${tag} overlap ${nm(taps[a])} / ${nm(taps[b])}`); break outer; }
          }
          /* round 3: a "New:" hint tag must never cover the engine (its projected bounds) or a station pin */
          Object.keys(CHROME_AT).filter(f => CHROME_AT[f] === PATH[i]).forEach(f => {
            const sc0 = CAM.cur; if (S.webgl) CAM.cur = homeParams(); else { drawSection($('#sec'), S); fitSec(); }
            layoutPins(); introducePulse(f, { now: 1 });
            const tg = $('#newtag');
            if (tg && tg.classList.contains('on')) {
              const tr = tg.getBoundingClientRect(), er = engineScreenRect();
              if (ov(tr, er) > 0) bad.push(`${tag} hint "${f}" covers the engine`);
              $$('#pins .pin').forEach(pn => { if (ov(tr, pn.getBoundingClientRect()) > 0) bad.push(`${tag} hint "${f}" covers pin ${pn.textContent.trim()}`); });
              if (!inV(tr)) bad.push(`${tag} hint "${f}" off screen`);
              tg.classList.remove('on');
            }
            CAM.cur = sc0; $('#pins').innerHTML = ''; $('#pinlines').innerHTML = '';
          });
          const nums = $$('#nums, .nums').filter(visible).map(e => e.textContent).join(' ');
          if (/NaN|undefined|Infinity|(^|\s)[–-](\s|$)/.test(nums)) bad.push(`${tag} placeholder readout "${nums.trim().slice(0, 30)}"`);
          if (S.webgl && !S.swap) {
            const sf = LAY.safe, p = poseFor(S, sf), C = camParams(p, sf, LAY.W, LAY.H), b = fitBox(p, C);
            if (b.x < sf.x - 3 || b.y < sf.y - 3 || b.x + b.w > sf.x + sf.w + 3 || b.y + b.h > sf.y + sf.h + 3) bad.push(`${tag} engine outside safe area`);
            if (LAY.cls !== 'phone' && ov({ left: b.x, top: b.y, right: b.x + b.w, bottom: b.y + b.h }, cr) > 0) bad.push(`${tag} engine crosses the caption`);
            const d = dirOf(C.az, C.el), o = [C.t[0] + d[0] * C.dist, C.t[1] + d[1] * C.dist, C.t[2] + d[2] * C.dist], bd = boundsAt(S.s, S);
            if (Math.hypot(o[1], o[2]) < bd.R * 1.1 && o[0] > bd.xmin - .3 && o[0] < bd.xmax + .3) bad.push(`${tag} camera inside the engine`);
          }
        }
      }
      /* free play: no placeholder readouts at any key engine and speed */
      go(null); const sv = [S.s, S.mach];
      for (let k = 0; k <= 8; k++) for (const M of [0, .8, 2.5, 6]) { S.s = k; S.mach = M; APP.perf = null; FR.perfKey = ''; updateReadoutsNow(true); const t = $$('#nums').filter(visible).map(e => e.textContent).join(' '); if (/NaN|undefined|Infinity|(^|\s)[–-](\s|$)/.test(t)) bad.push(`free k${k} M${M} placeholder "${t.trim().slice(0, 30)}"`); n++; }
      S.s = sv[0]; S.mach = sv[1]; FR.perfKey = '';
    } catch (e) { bad.push('threw: ' + e.message); }
    PROG.learnedRaw = raw; TRY.clear(); tryS.forEach(x => TRY.add(x)); if (nb) openNotebook(nb);
    return [bad.length === 0, (bad.slice(0, 14).join('; ') + (bad.length > 14 ? ` (+${bad.length - 14} more)` : '')) || `${n} lesson steps at ${LAY.W}x${LAY.H}: controls on screen, no inner scroll, no overlaps, no placeholders, engine clear of the caption, camera outside the engine, hint tags clear of the engine and pins`];
  });

  await T(34, 'Robustness', async () => {
    /* round 3: (a) no stylesheet rule written for a page view can reach the stage overlays (and no page element wears an
       overlay class); (b) the canvas respects the pixel budget; (c) a lost WebGL context hands over to the 2D section and comes back. */
    const bad = [], notes = [];
    const SCOPES = ['#ovl', '#pins', '#pinlines', '#leader', '#fig', '#sec', '#stage', '.pin'];
    const ocls = new Set(['pin', 'pin-w', 'ov-lit', 'ov-litb', 'ov-lbl']);
    $$('#ovl *, #pins *, #pinlines *, #leader *, #fig *, #sec *').forEach(e => (e.getAttribute('class') || '').split(/\s+/).filter(Boolean).forEach(c => ocls.add(c)));
    const sels = []; const walk = rs => { for (const r of rs) { if (r.selectorText) sels.push(r.selectorText); else if (r.cssRules) walk(r.cssRules); } };
    for (const ss of D_.styleSheets) { try { walk(ss.cssRules); } catch (e) {} }
    sels.forEach(sel => sel.split(',').forEach(part => part.split(/[\s>+~]+/).forEach(cmp => ocls.forEach(c => {
      if (!new RegExp('\\.' + c.replace(/-/g, '\\-') + '(?![\\w-])').test(cmp)) return;
      const others = (cmp.match(/[.#][\w-]+/g) || []).filter(x => x !== '.' + c);
      if (!others.length && !SCOPES.some(s => part.includes(s))) bad.push(`rule "${part.trim()}" reaches overlay class .${c}`);
    }))));
    $$('#app *').forEach(e => { if (e.closest('#stage')) return; (e.getAttribute('class') || '').split(/\s+/).forEach(c => { if (c && ocls.has(c) && !['flow', 'plume'].includes(c)) bad.push(`page element uses overlay class .${c}`); }); });
    notes.push(`${ocls.size} overlay classes, ${sels.length} rules`);
    if (gl) {
      const px = LAY.W * LAY.H * APP.dpr * APP.dpr, cap = LAY.cls === 'phone' ? 1.4e6 : 4.2e6;
      if (APP.dpr > 1 && px > cap * 1.01) bad.push(`canvas ${Math.round(px / 1e3)}k px over budget`);
      notes.push(`dpr ${APP.dpr.toFixed(2)}`);
      const ext = GL.r.getContext().getExtension('WEBGL_lose_context');
      if (ext && SC.canvas) {
        const wait = (ev, ms) => new Promise(res => { const h = () => { SC.canvas.removeEventListener(ev, h); res(true); }; SC.canvas.addEventListener(ev, h); setTimeout(() => res(false), ms); });
        const n0 = GL.lostN || 0;
        const pl = wait('webglcontextlost', 2000); ext.loseContext(); const lost = await pl; await new Promise(r => setTimeout(r, 30));
        if (!lost || !GL.lost) bad.push('context loss not seen');
        frame2D(); const secOn = $('#sec').style.opacity !== '0' && $('#sec').childElementCount > 0;
        if (!secOn) bad.push('2D section not shown while the context is lost');
        const pr = wait('webglcontextrestored', 3000); ext.restoreContext(); const back = await pr;
        await new Promise(r => setTimeout(r, 50));
        if (!back || GL.lost || APP.mode !== 'gl') bad.push('3D did not come back after restore');
        GL.lostN = n0;
        notes.push('context lost and restored');
      } else notes.push('no WEBGL_lose_context');
    }
    return [bad.length === 0, bad.slice(0, 5).join('; ') || notes.join(', ')];
  });

  /* restore */
  Object.assign(S, { exploded: snap.exploded, stations: snap.stations, reheat: snap.reheat, load: snap.load, swap: snap.swap, pose: snap.pose });
  APP_RH.target = S.reheat ? 1 : 0; EXPL.target = S.exploded ? 1 : 0;
  if (snap.stage === 'lesson' && snap.lesson != null) go(snap.lesson, { step: snap.step, openCompare: false }); else if (snap.stage === 'free' || snap.stage === 'intro') go(null); else { S.stage = snap.stage; renderCaption(); }
  S.s = snap.s; S.mach = snap.mach; APP.dial = null; APP.machA = null;
  if (snap.nb) openNotebook(snap.nb); else closeNotebook();
  SEC.key = ''; markDirty(); FR.railKey = ''; FR.roKey = ''; renderCaption(); syncButtons(); updateProgressUI();
  if (gl) morphUpdate(S.s, S.mach, true);
  const passed = results.filter(r => r.pass === true).length, failed = results.filter(r => r.pass === false).length, skipped = results.filter(r => r.pass === null).length;
  try { console.table(results); } catch (e) {}
  return { pass: failed === 0, passed, failed, skipped, viewport: `${LAY.W}×${LAY.H}`, tier: S.tier, mode: APP.mode, results };
}
