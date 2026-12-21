/* ===== stage level 0: the engine, sectioned, painted by material (geometry from the knowledge tree) ===== */
const BL = { H: 48, sc1: 0.068, sc2: 0.108 }; // blade span (mm), world units per mm at levels 1 and 2
const PANC = { spinner: [-4.2, .3], lip: [-4.6, 2.05], cowl: [-2.6, 2.3], coreCowl: [-1.4, 1.27], fanBlades: [-3.55, 1.45], fanCase: [-3.0, 2.0], containment: [-3.5, 2.02], ogv: [-2.4, 1.6], fanDisc: [-3.5, .4], booster: [-2.6, .8], hpcFront: [-1.6, .7], hpcRear: [-.6, .66], combCase: [.4, 1.0], combLiner: [.45, .9], fuelNozzles: [.1, .9], hptVane: [1.04, .75], hptBlade: [1.13, .75], hptShroud: [1.2, .9], hptDisc: [1.13, .45], hptCase: [1.2, .95], lptBlades: [1.9, .85], lptLast: [2.5, .9], lptDisc: [2.0, .55], lptCase: [2.2, 1.1], lpShaft: [-.8, .11], hpShaft: [0.3, .2], bearings: [1.45, .24], exhaust: [3.6, .4] };
const PNAME = { lip: 'Intake lip', cowl: 'Nacelle cowl', coreCowl: 'Core cowl', ogv: 'Outlet guide vanes', fanDisc: 'Fan disc', combCase: 'Combustor case', hptCase: 'HP turbine case', lptDisc: 'LP turbine drum', lptCase: 'LP turbine case', hpShaft: 'HP shaft', containment: 'Fan case and containment' };
function buildL0(ctx) {
  const { T3, V, C3, lin, std, canvasTex } = ctx, G = ENGINE_GEO(T3), DEG = Math.PI / 180;
  const g = new T3.Group(), eng = new T3.Group(); g.add(eng);
  const LO = isPhone(); // lighter geometry on phones: the rows are a few pixels tall there anyway
  const SC = 1.08; eng.scale.setScalar(SC); eng.position.x = 0.2 * SC;
  const spinLP = new T3.Group(), spinHP = new T3.Group(); eng.add(spinLP, spinHP);
  const PA = 45 * DEG; // where the followed HP turbine blade parks (inside the cut, facing us)
  /* carbon weave normal map */
  const weave = canvasTex(128, 128, (x, w, hh) => {
    const H = (i, j) => { const c = 16, a = Math.floor(i / c), b = Math.floor(j / c), u = (i % c) / c, v = (j % c) / c, wp = (a + b) % 2 === 0; return Math.sin(Math.PI * (wp ? v : u)) * (wp ? 1 : .8); };
    const img = x.createImageData(w, hh);
    for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) { const dx = H((i + 1) % w, j) - H((i + w - 1) % w, j), dy = H(i, (j + 1) % hh) - H(i, (j + hh - 1) % hh), l = Math.hypot(dx * 1.6, dy * 1.6, 1), p = (j * w + i) * 4; img.data[p] = (-dx * 1.6 / l * .5 + .5) * 255; img.data[p + 1] = (-dy * 1.6 / l * .5 + .5) * 255; img.data[p + 2] = (1 / l * .5 + .5) * 255; img.data[p + 3] = 255; }
    x.putImageData(img, 0, 0);
  });
  weave.repeat.set(2, 2);
  /* one pair of materials per part: surface and painted cut face */
  const parts = {};
  const ENVK = { comp: .18, al: .5, ti: .7, steel: .7, ni: .75, cer: .45 };
  const GLOW = { combLiner: 1.4, hptVane: .5, hptBlade: .45, hptShroud: .4 };
  const rec = id => {
    if (parts[id]) return parts[id];
    const pm = PARTMAT[id], f = FAMC[pm[0]];
    const s = std({ metalness: f[1], roughness: f[2], envMapIntensity: ENVK[pm[0]] }), c = std({ metalness: 0, roughness: .85, envMapIntensity: .6 });
    if (pm[0] === 'comp') { s.normalMap = weave; s.normalScale = new T3.Vector2(.45, .45); }
    return (parts[id] = { id, s, c, fam: pm[0], proc: pm[1], T: pm[2], glow: GLOW[id] || 0, meshes: [] });
  };
  const addMesh = (id, mesh, node) => { mesh.userData.id = id; rec(id).meshes.push(mesh); (node || eng).add(mesh); return mesh; };
  /* shells and rotor bodies */
  const SHM = { lipRing: 'lip', fanCaseA: 'fanCase', fanCaseB: 'fanCase', fanCowl: 'cowl', boosterCase: 'booster', splitter: 'booster', combCaseOuter: 'combCase', combCaseInner: 'combCase', linerOuter: 'combLiner', linerInner: 'combLiner', linerDome: 'combLiner', turbCaseF: 'hptCase', turbCaseR: 'lptCase', coreNozzle: 'exhaust', plug: 'exhaust', spinner: 'spinner', fanDisc: 'fanDisc', boosterDrum: 'booster', boosterCone: 'booster', hpcDrum: 'hpcFront', hptDisc0: 'hptDisc', hptDisc1: 'hptDisc', lptDrum: 'lptDisc', lptCone: 'lptDisc', lpShaft: 'lpShaft', hpShaft: 'hpShaft' };
  const shells = G.SHELLS.filter(s => s.id !== 'hpcCase');
  shells.push({ id: 'hpcCaseF', loop: G.offsetLoop(G.sliceLine(G.L.coreOuter, -1.9, -1.0), .05, 1), wedge: 'inner', role: 'static' }, { id: 'hpcCaseR', loop: G.offsetLoop(G.sliceLine(G.L.coreOuter, -1.0, -0.15), .05, 1), wedge: 'inner', role: 'static' }, { id: 'shroud', loop: G.offsetLoop(G.sliceLine(G.L.coreOuter, 1.07, 1.41), .012, -1), wedge: 'inner', role: 'static' });
  shells.forEach(s => {
    let id = SHM[s.id] || (s.id.startsWith('coreCowl') ? 'coreCowl' : s.id.startsWith('race') ? 'bearings' : s.id.startsWith('hpcWeb') ? (+s.id.slice(6) < 4 ? 'hpcFront' : 'hpcRear') : s.id === 'hpcCaseF' ? 'hpcFront' : s.id === 'hpcCaseR' ? 'hpcRear' : s.id === 'shroud' ? 'hptShroud' : null);
    if (!id) return;
    const w = G.WEDGE[id === 'coreCowl' ? 'inner' : s.wedge], loop = { pts: G.simplifyClosed(s.loop.pts, 0.0015) };
    const geo = G.revolveSolid(loop, w[0], w[1], LO ? 56 : 72, {}); const r = rec(id);
    const m = new T3.Mesh(geo, [r.s, r.c, r.s]);
    addMesh(id, m, s.spool === 'LP' ? spinLP : s.spool === 'HP' ? spinHP : eng);
  });
  /* blade rows */
  const famGeo = {}; const ug = (arr, lead) => { const gg = new T3.BufferGeometry(); gg.setAttribute('position', new T3.Float32BufferAttribute(arr.pos, 3)); gg.setIndex(arr.idx); if (lead) { const c = []; arr.lead.forEach(v => c.push(v, v, v)); gg.setAttribute('lead', new T3.Float32BufferAttribute(c, 3)); gg.setAttribute('color', new T3.Float32BufferAttribute(c.slice(), 3)); } gg.computeVertexNormals(); return gg; };
  ['compR', 'compS', 'turbR', 'turbV', 'strut'].forEach(f => famGeo[f] = ug(G.loftBlade(G.BFAM[f], LO ? 3 : 4, LO ? 6 : 7, { rootCap: false })));
  const M4 = new T3.Matrix4(), R4 = new T3.Matrix4(), T4 = new T3.Matrix4(), S4 = new T3.Matrix4();
  const bins = new Map();
  const partOfRow = r => r.grp === 'gBooster' ? 'booster' : r.grp === 'gHPC' ? (r.x < -1.0 ? 'hpcFront' : 'hpcRear') : r.grp === 'gHPT' ? (r.rotor ? 'hptBlade' : 'hptVane') : r.grp === 'gLPT' ? (r.x < 2.2 ? 'lptBlades' : 'lptLast') : 'exhaust';
  const HP1 = G.ROWS.find(r => r.mesh === 'hptR' && Math.abs(r.x - 1.13) < .01), hp1q = G.rowRadii(HP1);
  G.ROWS.forEach(r => {
    const id = partOfRow(r), q = G.rowRadii(r), k = id + '|' + r.fam + '|' + (r.rotor ? r.spool : 'S');
    if (!bins.has(k)) bins.set(k, { id, fam: r.fam, spool: r.rotor ? r.spool : null, mats: [] });
    const phis = r.rotor ? Array.from({ length: r.count }, (_, i) => 360 * i / r.count) : G.staticPhis(r.count, 0);
    phis.forEach((phi, i) => { if (r === HP1 && i === 0) return; R4.makeRotationX(phi * DEG); T4.makeTranslation(r.x, q.hub, 0); S4.makeScale(r.chord, q.tip - q.hub, r.chord); bins.get(k).mats.push(M4.clone().copy(R4).multiply(T4).multiply(S4)); });
  });
  bins.forEach(b => { const rr = rec(b.id), im = new T3.InstancedMesh(famGeo[b.fam], rr.s, b.mats.length); b.mats.forEach((m, i) => im.setMatrixAt(i, m)); im.frustumCulled = false; addMesh(b.id, im, b.spool === 'LP' ? spinLP : b.spool === 'HP' ? spinHP : eng); });
  /* the followed blade: one HP turbine blade, picked out with a soft glow */
  const followMat = std({ color: C3(FAMC.ni[0]), metalness: .85, roughness: .3, emissive: C3('#ffb070'), emissiveIntensity: .6 });
  const follow = new T3.Mesh(famGeo.turbR, followMat); T4.makeTranslation(HP1.x, hp1q.hub, 0); S4.makeScale(HP1.chord, hp1q.tip - hp1q.hub, HP1.chord); follow.applyMatrix4(T4.multiply(S4)); spinHP.add(follow);
  /* fan: wide-chord swept blades, carbon body with a titanium leading edge */
  const fanG = ug(G.loftBlade(G.FANP, 9, 12, { wrap: true, x: G.FAN_X }), true);
  const fanR = rec('fanBlades'); fanR.v = std({ vertexColors: true, color: 0xffffff, metalness: .3, roughness: .5, normalMap: weave, normalScale: new T3.Vector2(.3, .3) });
  { const im = new T3.InstancedMesh(fanG, fanR.v, 20); for (let i = 0; i < 20; i++) { M4.makeRotationX(i / 20 * Math.PI * 2); im.setMatrixAt(i, M4); } im.frustumCulled = false; addMesh('fanBlades', im, spinLP); }
  { const q = G.ogvRadii(); const og = ug(G.loftBlade(Object.assign({}, G.OGVP, { radius: [q.hub - .005, (q.hub + q.tip) / 2, q.tip] }), 4, 7, { wrap: true, x: G.OGV_X })); const ph = G.staticPhis(44, 0); const im = new T3.InstancedMesh(og, rec('ogv').s, ph.length); ph.forEach((p, i) => { M4.makeRotationX(p * DEG); im.setMatrixAt(i, M4); }); im.frustumCulled = false; addMesh('ogv', im); }
  { const bg = new T3.SphereGeometry(.022, 8, 6), im = new T3.InstancedMesh(bg, rec('bearings').s, G.BEARINGS.length * 14); let k = 0; G.BEARINGS.forEach(([x, r]) => { for (let i = 0; i < 14; i++) { const ph = 2 * Math.PI * i / 14; M4.makeTranslation(x, (r - .022) * Math.cos(ph), (r - .022) * Math.sin(ph)); im.setMatrixAt(k++, M4); } }); addMesh('bearings', im); }
  { const fg = new T3.CylinderGeometry(.018, .018, 1, 10), a = [0.045, 1.05], b = [0.155, 0.745], len = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(b[0] - a[0], a[1] - b[1]); const phis = [0]; for (let i = 0; i < 17; i++) phis.push(105 + 255 * (i + .5) / 17);
    const im = new T3.InstancedMesh(fg, rec('fuelNozzles').s, phis.length); phis.forEach((ph, i) => { M4.makeRotationX(ph * DEG).multiply(T4.makeTranslation((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0)).multiply(R4.makeRotationZ(ang)).multiply(S4.makeScale(1, len, 1)); im.setMatrixAt(i, M4); }); addMesh('fuelNozzles', im); }
  /* combustor glow */
  const f1 = new T3.PointLight(0xff7a2e, 2.6, 3.0, 2); f1.position.set(.5, .72 * Math.cos(50 * DEG), .72 * Math.sin(50 * DEG)); eng.add(f1);
  /* airflow: cold bypass streaks, core streaks coloured by gas temperature */
  const streak = canvasTex(64, 8, (x, w, hh) => { const gr = x.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.75, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, hh); });
  const flowMat = new T3.MeshBasicMaterial({ map: streak, transparent: true, blending: T3.AdditiveBlending, depthWrite: false, toneMapped: false });
  flowMat.userData.tr = true;
  const NP = 340, fg2 = new T3.PlaneGeometry(1, 1); fg2.rotateX(-Math.PI / 2);
  const flow = new T3.InstancedMesh(fg2, flowMat, NP); flow.frustumCulled = false; eng.add(flow);
  const rnd = lnPrng(31), P = [];
  const R_ = (ln, x) => G.radiusAt(G.L[ln], x);
  const span = (p, x) => p.lane ? [x <= 2.7 ? R_('coreInner', x) : R_('plug', x), x <= 3.3 ? R_('coreOuter', x) : .96] : [x < -3.78 ? Math.max(.05, R_('spinner', x)) : x < -2.98 ? (x < -3.25 ? G.radiusAt(G.L.fanHub, x) : R_('coreInner', x)) : R_('coreCowlOut', x), x < -4.25 ? 1.86 : R_('fanCaseIn', x)];
  const spawn = (p, first) => { p.lane = rnd() < .45 ? 1 : 0; p.x0 = p.lane ? -2.95 : -5.3; p.x1 = p.lane ? 4.4 : 0.7; p.x = first ? lerp(p.x0, p.x1, rnd()) : p.x0 - rnd() * .5; p.f = .12 + .76 * rnd(); p.ph = (12 + 88 * rnd()) * DEG; p.v = (p.lane ? 1.05 : 1.5) * (.8 + .4 * rnd()); };
  for (let i = 0; i < NP; i++) { const p = {}; spawn(p, true); P.push(p); }
  const qq = new T3.Quaternion(), XA = V(1, 0, 0), cc = new T3.Color(), air = C3(TOK.air);
  function flowTick(dt) {
    P.forEach((p, i) => {
      p.x += p.v * dt * (S.rm ? 0 : 1); if (p.x > p.x1) spawn(p, false);
      const x = Math.max(p.x, p.x0), sp = span(p, x), r = lerp(sp[0], sp[1], p.f), fade = sstep(p.x0, p.x0 + .4, p.x) * (1 - sstep(p.x1 - .5, p.x1, p.x));
      qq.setFromAxisAngle(XA, p.ph); M4.compose(V(x, r * Math.cos(p.ph), r * Math.sin(p.ph)), qq, V(.22, 1, .014)); flow.setMatrixAt(i, M4);
      if (p.lane) { const c = rampRGB(G.coreTempAt(x, 1)), T = G.coreTempAt(x, 1); cc.setRGB(c[0] / 255, c[1] / 255, c[2] / 255).convertSRGBToLinear().multiplyScalar((T > 900 ? 2.2 : 1.1) * fade * .8); }
      else cc.copy(air).multiplyScalar(1.1 * fade * .8);
      flow.setColorAt(i, cc);
    });
    flow.instanceMatrix.needsUpdate = true; if (flow.instanceColor) flow.instanceColor.needsUpdate = true;
  }
  flowTick(0);
  /* paint: by material, temperature or process; a chosen family keeps its colour, the rest go pale and glassy */
  const grey = (c, k) => { const l = c.r * .3 + c.g * .59 + c.b * .11; return new T3.Color(lerp(l, c.r, k), lerp(l, c.g, k), lerp(l, c.b, k)); };
  const tempCol = T => { const c = rampRGB(T); return new T3.Color(c[0] / 255, c[1] / 255, c[2] / 255).convertSRGBToLinear(); };
  function selection() {
    let ids = S.mode === 'zoom' && S.colBy === 'proc' && S.procSel ? Object.keys(PARTMAT).filter(id => PARTMAT[id][1] === S.procSel) : S.mode === 'zoom' && S.fam ? FAM.find(f => f.id === S.fam).p : S.hi; const s = new Set(ids || []);
    if (s.has('containment')) s.add('fanCase'); if (s.has('lptBlades') && S.mode !== 'zoom') s.add('lptLast'); if (s.has('exhaust')) s.add('exhaust');
    return s;
  }
  function paint() {
    const mode = S.proc ? 'proc' : S.colBy || 'mat', sel = selection(), any = sel.size > 0;
    Object.values(parts).forEach(p => {
      const on = !any || sel.has(p.id);
      let base, met, rough, em = new T3.Color(0);
      if (mode === 'temp') { base = tempCol(p.T); met = .35; rough = .5; if (p.T > 650) em = lin(incJS(p.T)).multiplyScalar(.6); }
      else if (mode === 'proc') { base = C3(PROCC[p.proc][0]); met = .25; rough = .55; }
      else { const f = FAMC[p.fam]; base = C3(f[0]); met = f[1]; rough = f[2]; if (p.glow) em = C3('#ff6a2a').multiplyScalar(p.glow); }
      const surf = on ? base : grey(base, .25).multiplyScalar(.75), cut = (on ? base.clone().lerp(C3('#ffffff'), .12) : grey(base, .25).multiplyScalar(.8));
      [p.s, p.c].forEach((m, i) => { m.color.copy(i ? cut : surf); m.metalness = i ? 0 : met; m.roughness = i ? .85 : rough; m.emissive.copy(em).multiplyScalar(on ? (i ? .5 : 1) : .12); m.userData.op = on ? 1 : .3; m.userData.tr = !on; });
      if (p.v) { p.v.color.setScalar(on ? 1 : .55); p.v.userData.op = on ? 1 : .3; p.v.userData.tr = !on; const lead = fanG.attributes.lead.array, col = fanG.attributes.color.array, A = mode === 'mat' ? C3(FAMC.comp[0]) : surf, B = mode === 'mat' ? C3(FAMC.ti[0]).multiplyScalar(1.35) : surf; for (let i = 0; i < lead.length; i += 3) { const c = lead[i] ? B : A; col[i] = c.r; col[i + 1] = c.g; col[i + 2] = c.b; } fanG.attributes.color.needsUpdate = true; p.v.metalness = mode === 'mat' ? .45 : .3; }
    });
    followMat.color.copy(mode === 'temp' ? tempCol(1000) : mode === 'proc' ? C3(PROCC.cast[0]) : C3(FAMC.ni[0])); followMat.userData.op = !any || sel.has('hptBlade') ? 1 : .3; followMat.userData.tr = !(!any || sel.has('hptBlade'));
  }
  /* spools: slow idle spin; when zooming, the followed blade parks inside the cut */
  let thLP = 0, thHP = PA;
  const lvl = {
    g, u: SC / 0.75, r: (BL.H * BL.sc1) / ((hp1q.tip - hp1q.hub) * SC),
    def: () => ({ az: -0.62, el: 0.30, fov: 32, zoom: LAY.cls === 'wide' ? 1 : 1.1 }),
    anchor: () => { const p = V(HP1.x, (hp1q.hub + hp1q.tip) / 2 * Math.cos(PA), (hp1q.hub + hp1q.tip) / 2 * Math.sin(PA)); return eng.localToWorld(p); },
    reticle: () => follow.localToWorld(V(0, .5, 0)),
    sync: paint,
    tick(dt, t, active) {
      const idle = active && STG.z < 0.02 && !S.rm && S.mode === 'zoom';
      thLP += dt * (S.rm ? 0 : .45);
      if (idle) thHP += dt * .6; else { const n = Math.round((thHP - PA) / (Math.PI * 2)), tgt = PA + n * Math.PI * 2; thHP = lerp(thHP, tgt, Math.min(1, dt * 4)); }
      spinLP.rotation.x = thLP; spinHP.rotation.x = thHP;
      followMat.emissiveIntensity = .35 + .35 * (S.rm ? .5 : 0.5 + 0.5 * Math.sin(t * 3)); /* reduced motion: a steady glow, no pulse */
      flowTick(dt);
    },
    labels() {
      const out = [], at = id => { const a = PANC[id]; if (!a) return null; const ph = 62 * DEG; return eng.localToWorld(V(a[0], a[1] * Math.cos(ph), a[1] * Math.sin(ph))); };
      if (STG.cueLabels && S.mode === 'lesson') STG.cueLabels.forEach(([id, t], i) => { const p = at(id); if (p) out.push({ p, t, side: i % 2 ? -1 : 1 }); });
      else if (S.mode === 'zoom' && S.colBy === 'proc' && !S.proc) { (S.procSel ? [S.procSel] : isPhone() ? ['cast', 'lay'] : ['cast', 'lay', 'am']).forEach((k, i) => { const [id, t] = PROCL[k], p = at(id); if (p) out.push({ p, t, side: i % 2 ? -1 : 1 }); }); }
      else if (S.mode === 'lesson' && S.hi.length) { const id = S.hi[0], part = PARTS.find(p => p[0] === id), p = at(id); if (p) out.push({ p, t: part ? part[1] : PNAME[id] || id }); }
      return out;
    },
    legend() {
      const mode = S.proc ? 'proc' : S.colBy || 'mat';
      if (mode === 'temp') return `<p class="lgh">Metal temperature at take-off</p><div class="lgramp"></div><div class="lgax"><span>20 °C</span><span>700</span><span>1,300</span></div>`;
      if (mode === 'proc' && S.mode === 'zoom' && !S.proc) return '';
      if (mode === 'proc') return `<p class="lgh">How each part is made</p>${Object.values(PROCC).map(p => `<span class="lgi"><i style="background:${p[0]}"></i>${p[1]}</span>`).join('')}`;
      return '';
    }
  };
  paint();
  return lvl;
}
