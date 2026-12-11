/* ================================================================
   SCENE: the 3D world (spec 4). The home page's engine as the stage
   set, plus this module's nervous system: components, pipes with
   flow, the dual harness, the wireframe twin, and live reactions.
   ================================================================ */
const SCN = { ready: false, tier: 'medium', fly: null, ghost: 0, ghostT: 0, cowl: 1, cowlT: 1 };
W_.SCN = SCN;
/* id, label name, one-line meaning, stop, anchor [x, r, phi] */
const CDEF = [
  ['eec', 'FADEC (the brain)', 'Two identical computers in one box: they run the engine.', 'k3', [-2.6, 2.12, 129]],
  ['agb', 'Accessory gearbox', 'The core drives every pump and generator through this.', 'k8', [-2.0, 2.2, 160]],
  ['rds', 'Radial drive shaft', 'One thin shaft links the core to the gearbox, both ways.', 'k8', [-1.95, 1.3, 165]],
  ['gen', 'Generator', 'The aircraft\'s electricity, taken from the core.', 'k9', [-1.30, 2.20, 124]],
  ['pump', 'Fuel pump (two stages)', 'Makes far more pressure and flow than the engine needs.', 'k4', [-1.36, 2.20, 148]],
  ['fohe', 'Fuel-oil heat exchanger', 'Fuel cools the oil; the oil warms the fuel.', 'k4', [-0.95, 1.30, 150]],
  ['filter', 'Fuel filter', 'Catches dirt before it reaches the metering valve.', 'k4', [-1.10, 2.10, 158]],
  ['hmu', 'Fuel metering unit', 'The valve I set: my one real lever on the engine.', 'k4', [-1.05, 2.20, 168]],
  ['fm', 'Fuel flow meter', 'Measures what actually went to the engine.', 'k4', [-0.60, 1.28, 152]],
  ['sov', 'Shut-off valve', 'Fuel on, fuel off. Nothing in between.', 'k4', [-0.40, 1.26, 152]],
  ['manifold', 'Fuel manifold', 'A ring that shares fuel between 20 nozzles.', 'k4', [0.10, 0.98, 120]],
  ['nozzles', 'Fuel nozzles (20)', 'Spray fuel as a fine mist into the flame.', 'k4', [0.12, 0.86, 96]],
  ['starter', 'Air starter', 'An air turbine that spins the core up to light it.', 'k8', [-1.34, 2.20, 176]],
  ['sav', 'Starter air valve', 'Lets air into the starter, and stops it at cut-out.', 'k8', [-1.10, 2.45, 160]],
  ['pma', 'FADEC\'s own generator', 'Powers me from the engine, not the aircraft.', 'k8', [-1.52, 2.20, 190]],
  ['ign', 'Igniters (2)', 'Spark plugs: about 2 sparks a second during start.', 'k8', [0.22, 0.90, 60]],
  ['vsv', 'Variable vanes', 'Front compressor vanes that turn to match the speed.', 'k5', [-1.58, 0.92, 100]],
  ['vsvram', 'Vane actuator', 'A fuel-powered ram that turns the vane rings.', 'k5', [-1.6, 1.08, 100]],
  ['vbv', 'Bleed doors (12)', 'Let air spill out between booster and core.', 'k5', [-2.0, 0.93, 80]],
  ['bleed5', 'Bleed port, stage 5', 'Cool, cheap air for the cabin.', 'k9', [-1.05, 0.86, 40]],
  ['bleed9', 'Bleed port, stage 9', 'Hotter, dearer air when pressure runs low.', 'k9', [-0.40, 0.76, 40]],
  ['prsov', 'Bleed valve', 'Regulates and shuts off the bleed air.', 'k9', [-0.6, 1.75, 24]],
  ['aiduct', 'Anti-ice duct', 'Carries hot air forward to the inlet lip.', 'k12', [-3.0, 2.08, 40]],
  ['lip', 'Inlet lip', 'Where ice wants to grow first.', 'k12', [-4.92, 2.0, 60]],
  ['fan', 'Fan', 'Makes most of the thrust; balanced to grams.', 'k7', [-3.5, 1.3, 90]],
  ['sT12', 'Inlet temperature (T12)', 'How cold the air is coming in.', 'k6', [-3.7, 1.97, 60]],
  ['sN1', 'Fan speed sensor (N1)', 'Counts teeth on a ring on the fan shaft.', 'k6', [-2.85, 0.60, 100]],
  ['sT25', 'Compressor inlet temp (T25)', 'Air temperature entering the core.', 'k6', [-1.95, 0.95, 80]],
  ['sPS3', 'Compressor pressure (PS3)', 'How hard the compressor is squeezing.', 'k6', [-0.10, 0.90, 95]],
  ['sT3', 'Compressor exit temp (T3)', 'Air temperature at the combustor.', 'k6', [-0.12, 0.90, 70]],
  ['sEGT', 'Exhaust temperature probes (8)', 'Eight thermocouples, averaged: the engine\'s fever.', 'k13', [1.55, 0.84, 90]],
  ['sN2', 'Core speed sensor (N2)', 'The speed I control most directly.', 'k1', [-1.58, 2.2, 136]],
  ['sVib1', 'Vibration pickup, front', 'Feels the fan bearing shake.', 'k7', [-2.9, 0.50, 20]],
  ['sVib2', 'Vibration pickup, rear', 'Feels the turbine frame shake.', 'k7', [2.95, 1.16, 0]],
  ['chip', 'Magnetic chip detector', 'Catches metal flakes in the oil.', 'k7', [-1.70, 2.36, 196]],
  ['oil', 'Oil tank and pump', 'Feeds the bearings and gears.', 'k7', [-1.9, 2.2, 204]],
  ['tla', 'Thrust lever signal', 'The pilot\'s request, as two wires.', 'k2', [-1.2, 2.16, 14]]
];
const COMP = {}; CDEF.forEach(([id, name, mean, k, a]) => COMP[id] = { id, name, mean, k, a });
const SYS = {
  fuel: ['pump', 'fohe', 'filter', 'hmu', 'fm', 'sov', 'manifold', 'nozzles'],
  sens: ['sT12', 'sN1', 'sT25', 'sPS3', 'sT3', 'sEGT', 'sN2', 'sVib1', 'sVib2'],
  start: ['starter', 'sav', 'rds', 'agb', 'ign', 'pma'],
  vg: ['vsv', 'vsvram', 'vbv'], bleed: ['bleed5', 'bleed9', 'prsov', 'gen'], ice: ['aiduct', 'lip'], vib: ['sVib1', 'sVib2', 'chip', 'oil', 'sN1', 'fan']
};
/* presets (spec 4.6). b: bright ids; pipes: level per fluid; hz: harness level; ghost; cowls; twin */
const PRESET = {
  intro: { b: [], dim: .6, pipes: { fuel: 1, oil: .5, air: .5, bleed: .5, servo: .5, ai: .5, elec: .5 }, hz: 0, ghost: 0, cowls: 1 },
  k6: { b: SYS.sens.concat(['eec', 'tla']), pipes: { fuel: .25, oil: .25, air: .25, bleed: .25, servo: .25, ai: .25, elec: .25 }, hz: 1, ghost: 1, cowls: 0 },
  k4: { b: SYS.fuel.concat(['oil']), pipes: { fuel: 1, oil: 1, air: .25, bleed: .25, servo: .6, ai: .25, elec: .25 }, hz: .25, ghost: 1, cowls: 0 },
  k8: { b: SYS.start.concat(['nozzles']), pipes: { fuel: .6, oil: .25, air: 1, bleed: .25, servo: .25, ai: .25, elec: .6 }, hz: .4, ghost: 1, cowls: 0 },
  k1: { b: ['sN2', 'eec', 'hmu', 'manifold', 'nozzles'], pipes: { fuel: 1, oil: .2, air: .2, bleed: .2, servo: .2, ai: .2, elec: .2 }, hz: .7, ghost: 1, cowls: 0 },
  k13: { b: ['sEGT'], pipes: { fuel: .25, oil: .2, air: .2, bleed: .2, servo: .2, ai: .2, elec: .2 }, hz: .5, ghost: 1, cowls: 0 },
  k2: { b: ['sPS3', 'eec', 'hmu', 'manifold', 'nozzles', 'tla', 'sN1'], pipes: { fuel: 1, oil: .25, air: .25, bleed: .25, servo: .5, ai: .25, elec: .25 }, hz: .5, ghost: 1, cowls: 0 },
  k5: { b: SYS.vg.concat(['hmu']), pipes: { fuel: .25, oil: .25, air: .25, bleed: .25, servo: 1, ai: .25, elec: .25 }, hz: .4, ghost: 1, cowls: 0 },
  k3: { b: ['eec', 'hmu', 'pma', 'tla'].concat(SYS.sens), pipes: { fuel: .25, oil: .2, air: .2, bleed: .2, servo: .4, ai: .2, elec: .5 }, hz: 1, ghost: 1, cowls: 0, open: 1 },
  k9: { b: SYS.bleed.concat(['rds', 'agb']), pipes: { fuel: .25, oil: .25, air: .25, bleed: 1, servo: .25, ai: .6, elec: 1 }, hz: .25, ghost: 1, cowls: 0 },
  k12: { b: SYS.ice.concat(['prsov']), pipes: { fuel: .2, oil: .2, air: .2, bleed: .6, servo: .2, ai: 1, elec: .2 }, hz: .2, ghost: 1, cowls: 0 },
  k7: { b: SYS.vib, pipes: { fuel: .25, oil: 1, air: .25, bleed: .25, servo: .25, ai: .25, elec: .25 }, hz: .4, ghost: 1, cowls: 0 },
  k11: { b: ['eec'], pipes: { fuel: .2, oil: .2, air: .2, bleed: .2, servo: .2, ai: .2, elec: .2 }, hz: .5, ghost: 1, cowls: 0, open: 1 },
  k10: { b: ['eec'], dim: .4, pipes: { fuel: .4, oil: .4, air: .4, bleed: .4, servo: .4, ai: .4, elec: .4 }, hz: .4, ghost: 0, cowls: 1, twin: 1 }
};
PRESET.overview = PRESET.intro; PRESET.finish = PRESET.intro;
/* poses (spec 4.3): [target, az, el, fitW, fitH, portrait: [target|null, az, fitW, fitH]] */
const POSES = {
  overview: [[-0.25, 0, 0], 22, 8, 10.4, 5.2, [[-0.6, 0, 0], 64, 7.6, 5.2]],
  k6: [[-0.4, 0, 0], 14, 10, 9.6, 4.6, [null, 58, 7.4, 5.0]],
  k4: [[-0.8, -0.9, 1.0], 10, -4, 5.2, 3.4, [null, 34, 4.0, 3.8]],
  k8: [[-1.0, -0.8, 1.0], 20, -7, 5.0, 3.4, [null, 40, 3.8, 3.8]],
  k1: [[-1.0, -0.2, 0.6], 12, 6, 7.0, 3.8, [null, 50, 5.4, 4.4]],
  k13: [[2.0, 0.9, 0.5], -14, 14, 2.2, 1.6, [null, -30, 2.0, 2.0]],
  k2: [[-0.3, 0.3, 0], 8, 12, 8.4, 4.2, [null, 52, 6.4, 4.6]],
  k5: [[-1.5, 0.75, 0.3], 6, 16, 2.6, 1.6, [null, 20, 2.2, 2.0]],
  k3: [[-2.55, -1.3, 1.6], 22, -30, 3.6, 2.6, [null, 26, 2.6, 3.0]],
  k9: [[-1.0, 0.5, 0.8], 6, 18, 5.0, 3.6, [null, 30, 4.0, 4.0]],
  k12: [[-4.5, 0.9, 0.6], 52, 10, 3.6, 3.4, [null, 62, 3.2, 3.6]],
  k7: [[-2.9, 0, 0], 40, 8, 5.0, 4.6, [null, 60, 4.6, 4.8]],
  k11: [[-2.75, -1.3, 1.6], 16, -34, 2.3, 1.6, [null, 20, 1.6, 1.9]],
  k10: [[-0.25, 0, 0], 22, 12, 11.0, 5.6, [null, 64, 8.0, 5.6]]
};
POSES.intro = POSES.overview; POSES.finish = POSES.overview;
const SIGA = '#b58cff', SIGB = '#ff8fcf', FUELC = '#c9f24b', OILC = '#c9963a';
let scene = null, cam = null, ctr = null, rayc = null;
const SYSM = { comps: {}, pipes: [], wires: [], proxies: [], vanes: [], doors: [], spin: [], fx: {} };
function P3(x, r, ph) { return new T3.Vector3(x, r * Math.cos(ph * DEG), r * Math.sin(ph * DEG)); }
const PA = a => P3(a[0], a[1], a[2]);
function basisAt(ph) { const n = new T3.Vector3(0, Math.cos(ph * DEG), Math.sin(ph * DEG)), t = new T3.Vector3(0, -Math.sin(ph * DEG), Math.cos(ph * DEG)); return new T3.Matrix4().makeBasis(new T3.Vector3(1, 0, 0), n, t); }
/* geometry placed at (x, r, phi) with local x = axial, y = radial out, z = tangential */
function at(g, x, r, ph, lx, ly, lz) { if (lx || ly || lz) g.translate(lx || 0, ly || 0, lz || 0); g.applyMatrix4(basisAt(ph)); const p = P3(x, r, ph); g.translate(p.x, p.y, p.z); return g; }
const gBox = (a, b, c) => new T3.BoxGeometry(a, b, c);
const gCylX = (r, l, s) => { const g = new T3.CylinderGeometry(r, r, l, s || 16); g.rotateZ(Math.PI / 2); return g; };
const gCylR = (r, l, s) => new T3.CylinderGeometry(r, r, l, s || 12);
function mergeG(list) { /* keeps position, normal, uv */
  const pos = [], nor = [], uv = [], idx = []; let vb = 0;
  list.forEach(g => { if (!g.index) g = g.toNonIndexed ? (() => { const n = g.attributes.position.count; g.setIndex([...Array(n).keys()]); return g; })() : g; const a = g.attributes; for (let i = 0; i < a.position.array.length; i++) pos.push(a.position.array[i]); for (let i = 0; i < a.normal.array.length; i++) nor.push(a.normal.array[i]); if (a.uv) for (let i = 0; i < a.uv.array.length; i++) uv.push(a.uv.array[i]); else for (let i = 0; i < a.position.count * 2; i++) uv.push(0); const ix = g.index.array; for (let i = 0; i < ix.length; i++) idx.push(ix[i] + vb); vb += a.position.count; g.dispose(); });
  const o = new T3.BufferGeometry(); o.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); o.setAttribute('normal', new T3.Float32BufferAttribute(nor, 3)); o.setAttribute('uv', new T3.Float32BufferAttribute(uv, 2)); o.setIndex(vb > 65535 ? new T3.Uint32BufferAttribute(idx, 1) : new T3.Uint16BufferAttribute(idx, 1)); o.computeBoundingSphere(); o.computeBoundingBox(); return o;
}
function cMat(hex, o) { o = o || {}; const m = new T3.MeshStandardMaterial({ color: col(hex), metalness: o.m == null ? .55 : o.m, roughness: o.r == null ? .42 : o.r, emissive: col(o.e || '#000000'), emissiveIntensity: o.ek || 0 }); m.envMapIntensity = .9; m.userData.base = m.color.clone(); m.userData.ek = o.ek || 0; return m; }
const ENC = `
 #include <tonemapping_fragment>
 #include <encodings_fragment>`;
function pipeMat(hex) {
  return new T3.ShaderMaterial({
    uniforms: { uT: U.time, uSpd: { value: 0 }, uOn: { value: 0 }, uLen: { value: 1 }, uLvl: { value: 1 }, uC: { value: col(hex) }, uRev: { value: 0 } },
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: `uniform float uT;uniform float uSpd;uniform float uOn;uniform float uLen;uniform float uLvl;uniform vec3 uC;uniform float uRev;varying vec2 vUv;
void main(){float u=uRev>0.5?1.0-vUv.x:vUv.x;float f=fract(u*uLen/0.12-uT*uSpd);float d=smoothstep(0.0,0.15,f)*(1.0-smoothstep(0.5,0.65,f))*uOn;
 vec3 body=vec3(0.106,0.125,0.153)+uC*0.10*uOn;vec3 c=mix(body,uC*1.5,d);float a=mix(0.55,1.0,d);
 c*=mix(0.3,1.0,uLvl);gl_FragColor=vec4(c,a*mix(0.35,1.0,uLvl));${ENC}
}`,
    transparent: true, depthWrite: false
  });
}
function wireMat(hex, dashed) {
  return new T3.ShaderMaterial({
    uniforms: { uT: U.time, uRate: { value: 2 }, uLen: { value: 1 }, uLvl: { value: 1 }, uC: { value: col(hex) }, uDash: { value: dashed ? 1 : 0 }, uFail: { value: 0 }, uOut: { value: 0 }, uSeed: { value: Math.random() }, uHot: { value: 0 } },
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: `uniform float uT;uniform float uRate;uniform float uLen;uniform float uLvl;uniform vec3 uC;uniform float uDash;uniform float uFail;uniform float uOut;uniform float uSeed;uniform float uHot;varying vec2 vUv;
void main(){float u=uOut>0.5?1.0-vUv.x:vUv.x;float p=fract(uT*uRate+uSeed);float q=(u-p)*uLen/0.18;float pulse=exp(-q*q)*(1.0-uFail);
 float dash=uDash>0.5?step(0.45,fract(vUv.x*uLen/0.07)):1.0;
 vec3 c=mix(uC,vec3(0.45),uFail);float a=(0.35+0.65*pulse+0.3*uHot)*dash*uLvl;
 if(uFail>0.5){a=0.5*step(0.5,fract(vUv.x*uLen/0.04))*uLvl;}
 gl_FragColor=vec4(c*(0.7+1.6*pulse+uHot),a);${ENC}
}`,
    transparent: true, depthWrite: false
  });
}
function addComp(id, geos, mat, parent) {
  const g = mergeG(geos); const m = new T3.Mesh(g, mat); m.name = 'comp:' + id; m.userData.comp = id;
  (parent || scene).add(m);
  const C = SYSM.comps[id] = SYSM.comps[id] || { id, meshes: [], mats: [], lvl: 1, cur: 1, hi: 0 };
  C.meshes.push(m); if (!C.mats.includes(mat)) C.mats.push(mat);
  return m;
}
function compProxy(id) {
  const C = SYSM.comps[id]; if (!C) return; const bb = new T3.Box3(); C.meshes.forEach(m => { m.updateMatrixWorld(true); bb.expandByObject(m); });
  const sz = new T3.Vector3(); bb.getSize(sz); const c = new T3.Vector3(); bb.getCenter(c);
  const px = new T3.Mesh(new T3.BoxGeometry(Math.max(.12, sz.x), Math.max(.12, sz.y), Math.max(.12, sz.z)), new T3.MeshBasicMaterial({ visible: false }));
  px.position.copy(c); px.userData.comp = id; px.visible = false; scene.add(px); SYSM.proxies.push(px); C.center = c;
  const A = COMP[id] && COMP[id].a; if (A && A[1] > .5 && Math.hypot(c.y, c.z) < .4 * A[1]) { C.center = P3(A[0], A[1], A[2]); px.userData.low = 1; }
}
function tubeAlong(pts, r, seg) { const curve = new T3.CatmullRomCurve3(pts, false, 'catmullrom', .3); const g = new T3.TubeGeometry(curve, seg || Math.max(16, Math.round(curve.getLength() * 14)), r, 8, false); g.userData = { len: curve.getLength() }; return g; }
function arcPts(x, r, ph0, ph1, n) { const o = []; for (let i = 0; i <= n; i++) o.push(P3(x, r, lerp(ph0, ph1, i / n))); return o; }
function addPipe(fluid, hex, pts, r, key, rev) {
  const g = tubeAlong(pts, r || .022); const m = pipeMat(hex); m.uniforms.uLen.value = g.userData.len; m.uniforms.uRev.value = rev ? 1 : 0;
  const mesh = new T3.Mesh(g, m); mesh.renderOrder = 6; mesh.name = 'pipe:' + key; scene.add(mesh);
  SYSM.pipes.push({ fluid, key, mesh, m }); return mesh;
}
/* harness route from an anchor to the FADEC: out to a cable run, along, then in */
function wireRoute(a, ch, out) {
  const [x, r, ph] = a, off = ch ? 2.2 : -2.2; const eec = COMP.eec.a; const pts = [];
  pts.push(P3(x, r, ph + off * .3));
  if (r < 1.5) { pts.push(P3(x, 1.33, ph + off)); const xm = Math.max(-2.25, Math.min(x, -1.0)); pts.push(P3(xm, 1.33, lerp(ph, 135, .4) + off)); pts.push(P3(-2.3, 1.36, 132 + off)); pts.push(P3(-2.4, 2.0, 131 + off)); }
  else { pts.push(P3(x, 2.05, ph + off)); pts.push(P3(lerp(x, -2.3, .5), 2.06, lerp(ph, 131, .6) + off)); }
  pts.push(P3(eec[0] + .36, eec[1] - .02, eec[2] + off * .5));
  return pts;
}
function addWire(id, a, ch, out) {
  const g = tubeAlong(wireRoute(a, ch, out), SCN.tier === 'low' ? .007 : .0055, 64); const m = wireMat(ch ? SIGB : SIGA, ch);
  m.uniforms.uLen.value = g.userData.len; m.uniforms.uOut.value = out ? 1 : 0; m.uniforms.uRate.value = out ? 1.6 : 2;
  const mesh = new T3.Mesh(g, m); mesh.renderOrder = 7; mesh.name = 'wire:' + id + ':' + (ch ? 'B' : 'A'); scene.add(mesh);
  SYSM.wires.push({ id, ch, out, mesh, m });
}

/* ---------- the systems ---------- */
function buildSystems() {
  const dev = () => cMat('#59616b', { m: .6, r: .38 });
  const pin = () => cMat('#dfe3e8', { m: .8, r: .25, e: '#ffffff', ek: 0 });
  /* FADEC: tray, lid, two boards, connectors, status light (replaces the home page's box) */
  { const [x, r, ph] = COMP.eec.a; const body = cMat('#1d2126', { m: .3, r: .55 });
    const g = [at(gBox(.62, .09, .46), x, r - .04, ph)];
    [-.15, -.05, .05, .15, -.1, .1].forEach((o, i) => g.push(at(gCylX(.026, .08, 10), x + .35, r - .03 + (i > 3 ? .045 : 0), ph, 0, 0, o)));
    for (let i = 0; i < 4; i++) g.push(at(gBox(.05, .06, .05), x + (i < 2 ? -.26 : .26), r - .11, ph + (i % 2 ? 5.5 : -5.5)));
    addComp('eec', g, body);
    const lid = addComp('eec', [at(gBox(.62, .07, .46), 0, 0, 0)].concat([0, 1, 2, 3].map(i => at(gBox(.56, .025, .02), 0, .045, 0, 0, 0, -.15 + .1 * i))), body);
    lid.geometry.translate(0, 0, 0); lid.userData.lid = { x, r: r + .04, ph };
    lid.applyMatrix4(basisAt(ph)); lid.position.copy(P3(x, r + .04, ph)); SYSM.fx.lid = lid;
    const bA = cMat('#1b2a22', { m: .2, r: .6, e: SIGA, ek: .5 }), bB = cMat('#2a1b22', { m: .2, r: .6, e: SIGB, ek: .5 });
    const brd = (dz, m) => { const q = new T3.Mesh(mergeG([at(gBox(.52, .012, .19), x, r + .005, ph, 0, 0, 0)]), m); q.geometry.applyMatrix4(new T3.Matrix4()); scene.add(q); return q; };
    const off = .105; const nT = new T3.Vector3(0, -Math.sin(ph * DEG), Math.cos(ph * DEG));
    SYSM.fx.boardA = brd(0, bA); SYSM.fx.boardA.position.copy(nT.clone().multiplyScalar(-off)); SYSM.fx.boardB = brd(0, bB); SYSM.fx.boardB.position.copy(nT.clone().multiplyScalar(off));
    SYSM.fx.boardMats = [bA, bB];
    /* traces as thin emissive lines (lit by coverage at stop 12) */
    const trG = []; for (let i = 0; i < 8; i++) trG.push(at(gBox(.42 * (.5 + .5 * ((i * 37) % 10) / 10), .004, .006), x - .03, r + .013, ph, 0, 0, -.08 + i * .022));
    const trM = cMat('#222', { m: 0, r: .6, e: '#ff4f00', ek: 0 }); SYSM.fx.traces = [];
    [-off, off].forEach(o => { const q = new T3.Mesh(mergeG(trG.map(g0 => g0.clone())), trM); q.position.copy(nT.clone().multiplyScalar(o)); scene.add(q); SYSM.fx.traces.push(q); }); trG.forEach(g0 => g0.dispose());
    SYSM.fx.traceMat = trM;
    const st = new T3.Mesh(new T3.SphereGeometry(.028, 12, 8), cMat('#123322', { m: 0, r: .4, e: '#f4f1ea', ek: 1.5 })); st.position.copy(P3(x + .2, r + .09, ph + 4)); scene.add(st); SYSM.fx.status = st;
    COMP.eec.c = P3(x, r, ph); }
  /* gearbox crescent */
  { const g = []; for (let ph = 118; ph < 200; ph += 6) g.push(at(gBox(.9, .26, .26), -2.0, 2.2, ph + 3)); addComp('agb', g, cMat('#4a5058', { m: .6, r: .45 })); }
  /* radial drive shaft (spins about its own axis) */
  { const g = gCylR(.025, 1.61, 10); const m = new T3.Mesh(g, cMat('#9aa1a8', { m: 1, r: .3 })); m.applyMatrix4(basisAt(165)); m.position.copy(P3(-1.95, 1.255, 165)); scene.add(m); m.name = 'comp:rds'; m.userData.comp = 'rds';
    SYSM.comps.rds = { id: 'rds', meshes: [m], mats: [m.material], lvl: 1, cur: 1, hi: 0 }; SYSM.fx.rds = m; }
  /* generator, finned */
  { const g = [at(gCylX(.19, .5, 20), -1.30, 2.20, 124)]; for (let i = 0; i < 5; i++) g.push(at(gCylX(.205, .025, 20), -1.48 + i * .09, 2.20, 124)); addComp('gen', g, dev()); }
  /* fuel pump: boost cylinder + gear box with visible gears */
  { const g = [at(gCylX(.15, .30, 18), -1.52, 2.20, 148), at(gBox(.26, .26, .26), -1.25, 2.20, 148)]; addComp('pump', g, cMat('#5d6450', { m: .55, r: .4 }));
    const gear = (dz) => { const gg = []; gg.push(at(gCylX(.06, .03, 16), 0, 0, 0)); for (let i = 0; i < 12; i++) { const b = gBox(.03, .022, .02); b.translate(0, .07, 0); b.rotateX(i * Math.PI / 6); gg.push(b); } return mergeG(gg); };
    SYSM.fx.gears = [-.055, .055].map((dz, i) => { const m = new T3.Mesh(gear(), cMat('#c9ced4', { m: 1, r: .25 })); const p = P3(-1.12, 2.20, 148 + (i ? 3 : -3)); m.position.copy(p); scene.add(m); return m; }); }
  addComp('fohe', [at(gBox(.34, .16, .22), -0.95, 1.30, 150)].concat([0, 1, 2, 3, 4].map(i => at(gBox(.35, .02, .225), -0.95, 1.24 + i * .03, 150))), cMat('#6a5a3c', { m: .6, r: .4 }));
  addComp('filter', [at(gCylR(.07, .22, 14), -1.10, 2.10, 158), at(gCylR(.08, .03, 14), -1.10, 2.22, 158)], cMat('#5d6450', { m: .5, r: .4 }));
  /* metering unit with a glowing slot whose length follows the valve */
  { addComp('hmu', [at(gBox(.36, .26, .30), -1.05, 2.20, 168), at(gCylR(.04, .08, 12), -1.15, 2.37, 168), at(gCylR(.04, .08, 12), -0.95, 2.37, 168)], cMat('#5d6450', { m: .55, r: .4 }));
    const slot = new T3.Mesh(gBox(.26, .03, .02), new T3.MeshBasicMaterial({ color: col(FUELC) })); slot.applyMatrix4(basisAt(168)); slot.position.copy(P3(-1.05, 2.2, 168).add(new T3.Vector3(0, -Math.sin(168 * DEG), Math.cos(168 * DEG)).multiplyScalar(.155))); scene.add(slot); SYSM.fx.slot = slot; }
  addComp('fm', [at(gCylX(.06, .16, 14), -0.60, 1.28, 152)], dev());
  addComp('sov', [at(gBox(.09, .09, .09), -0.40, 1.26, 152), at(gBox(.02, .09, .02), -0.40, 1.33, 152)], dev());
  { const t = new T3.TorusGeometry(.98, .018, 8, SCN.tier === 'low' ? 64 : 96); t.rotateY(Math.PI / 2); t.translate(.10, 0, 0); addComp('manifold', [t], cMat('#9aa86a', { m: .8, r: .3 }));
    const g = []; for (let i = 0; i < 20; i++) g.push(at(gCylR(.01, .18, 6), .12, .89, i * 18)); addComp('nozzles', g, cMat('#b9bec5', { m: 1, r: .3 }));
    /* sprays */
    const cone = new T3.ConeGeometry(.05, .2, 10, 1, true); cone.rotateZ(Math.PI / 2); cone.translate(.22, 0, 0);
    const sm = new T3.MeshBasicMaterial({ color: col(FUELC), transparent: true, opacity: .4, blending: T3.AdditiveBlending, depthWrite: false });
    const im = new T3.InstancedMesh(cone, sm, 20); const M = new T3.Matrix4(); for (let i = 0; i < 20; i++) { M.makeRotationX(i * 18 * DEG).multiply(new T3.Matrix4().makeTranslation(0, .76, 0)); im.setMatrixAt(i, M); } im.renderOrder = 8; scene.add(im); SYSM.fx.spray = im; }
  addComp('starter', [at(gCylX(.15, .40, 18), -1.34, 2.20, 176), at(gCylX(.17, .04, 18), -1.56, 2.20, 176)], dev());
  addComp('sav', [at(gCylX(.08, .16, 14), -1.10, 2.45, 160)], dev());
  addComp('pma', [at(gCylX(.09, .10, 16), -1.52, 2.20, 190)], dev());
  addComp('ign', [at(gCylR(.012, .2, 8), .22, .9, 60), at(gCylR(.012, .2, 8), .22, .9, 150), at(gBox(.16, .08, .12), -.5, 1.30, 110), at(gBox(.16, .08, .12), -.5, 1.30, 125)], cMat('#cfd5dc', { m: .8, r: .3 }));
  { const sp = new T3.SpriteMaterial({ color: col('#bfe1ff'), transparent: true, opacity: 0, blending: T3.AdditiveBlending, depthWrite: false });
    SYSM.fx.sparks = [60, 150].map(ph => { const s = new T3.Sprite(sp); s.scale.set(.18, .18, .18); s.position.copy(P3(.22, .80, ph)); scene.add(s); return s; }); SYSM.fx.sparkMat = sp;
    const pl = new T3.PointLight(0xbfe1ff, 0, 2.5); pl.position.copy(P3(.22, .8, 60)); scene.add(pl); SYSM.fx.sparkL = pl; }
  /* variable vanes: unison rings, lever arms, actuator */
  { const g = []; [-1.88, -1.66, -1.46, -1.28].forEach(x => { const R = radiusAt('coreOuter', x) + .06; const t = new T3.TorusGeometry(R, .012, 6, 72); t.rotateY(Math.PI / 2); t.translate(x, 0, 0); g.push(t); });
    const rings = new T3.Mesh(mergeG(g), cMat('#c9963a', { m: .8, r: .35 })); scene.add(rings); rings.name = 'comp:vsv'; rings.userData.comp = 'vsv'; SYSM.comps.vsv = { id: 'vsv', meshes: [rings], mats: [rings.material], lvl: 1, cur: 1, hi: 0 }; SYSM.fx.rings = rings;
    addComp('vsvram', [at(gCylX(.045, .32, 12), -1.6, 1.08, 100), at(gBox(.04, .18, .04), -1.42, 1.0, 100)], dev());
    const rod = new T3.Mesh(gCylX(.018, .2, 8), cMat('#dfe3e8', { m: 1, r: .2 })); rod.position.copy(P3(-1.78, 1.08, 100)); scene.add(rod); SYSM.fx.rod = rod;
    /* the real vane rows of the home engine, rotated about their radial axis */
    E.blades.filter(b => /compS/.test(b.name)).forEach(b => { const inst = b.userData.inst; const sel = []; inst.forEach((o, i) => { if (o.row && o.row.x > -1.95 && o.row.x < -1.2) sel.push(i); }); if (sel.length) SYSM.vanes.push({ im: b, sel }); });
    SYSM.vAng = 0; }
  /* bleed doors */
  { const R = .93, x = -2.0; for (let i = 0; i < 12; i++) { const ph = i * 30 + 15; const piv = new T3.Group(); piv.applyMatrix4(basisAt(ph)); piv.position.copy(P3(x - .06, R + .04, ph)); const d = new T3.Mesh(gBox(.12, .012, .14), cMat('#8f969e', { m: .9, r: .35 })); d.position.set(.06, 0, 0); piv.add(d); scene.add(piv); SYSM.doors.push(piv); d.userData.comp = 'vbv'; }
    const C = SYSM.comps.vbv = { id: 'vbv', meshes: SYSM.doors.map(p => p.children[0]), mats: [], lvl: 1, cur: 1, hi: 0 }; C.mats = C.meshes.map(m => m.material); }
  /* bleed ports, valve */
  addComp('bleed5', [at(gCylR(.06, .22, 12), -1.05, .95, 40)], dev());
  addComp('bleed9', [at(gCylR(.06, .22, 12), -0.40, .86, 40)], dev());
  addComp('prsov', [at(gCylR(.09, .16, 14), -0.6, 1.75, 24)], dev());
  /* anti-ice: duct ring inside the lip nose */
  { const t = new T3.TorusGeometry(2.0, .035, 8, 96); t.rotateY(Math.PI / 2); t.translate(-4.86, 0, 0); addComp('aiduct', [t, at(gCylR(.05, .12, 12), -3.0, 2.08, 40)], cMat('#8f969e', { m: .9, r: .3 })); }
  /* ice crust on the lip (scaled with thickness) */
  { const prof = L.lip.filter(p => p[0] < -4.6).map(p => new T3.Vector2(p[1], p[0])); const g = new T3.LatheGeometry(prof, 96); g.rotateZ(-Math.PI / 2);
    const m = new T3.MeshStandardMaterial({ color: col('#e8f2ff'), roughness: .9, metalness: 0, transparent: true, opacity: .9 }); const ice = new T3.Mesh(g, m); ice.visible = false; scene.add(ice); SYSM.fx.ice = ice; }
  /* sensors */
  addComp('sT12', [at(gCylR(.012, .16, 8), -3.7, 1.92, 60)], pin());
  { const g = [at(gCylR(.014, .16, 8), -2.85, .66, 100)]; addComp('sN1', g, pin());
    const tg = []; for (let i = 0; i < 30; i++) tg.push(at(gBox(.03, .03, .03), -2.85, .55, i * 12)); const tr = new T3.Mesh(mergeG(tg.concat([(() => { const t = new T3.TorusGeometry(.52, .012, 6, 48); t.rotateY(Math.PI / 2); t.translate(-2.85, 0, 0); return t; })()])), cMat('#c9ced4', { m: 1, r: .3 })); scene.add(tr); SYSM.fx.teeth = tr; }
  addComp('sT25', [at(gCylR(.012, .16, 8), -1.95, .95, 80)], pin());
  addComp('sPS3', [at(gCylR(.02, .08, 8), -0.10, .90, 95)], pin());
  addComp('sT3', [at(gCylR(.012, .16, 8), -0.12, .90, 70)], pin());
  { const g = []; for (let i = 0; i < 8; i++) g.push(at(gCylR(.013, .2, 8), 1.55, .88, i * 45 + 22.5)); const t = new T3.TorusGeometry(.98, .008, 6, 64); t.rotateY(Math.PI / 2); t.translate(1.55, 0, 0); g.push(t);
    addComp('sEGT', g, cMat('#dfe3e8', { m: .8, r: .3, e: '#ff9a3c', ek: .2 })); }
  addComp('sN2', [at(gCylR(.016, .14, 8), -1.58, 2.2, 136)], pin());
  addComp('sVib1', [at(gBox(.06, .06, .06), -2.9, .5, 20)], pin());
  addComp('sVib2', [at(gBox(.06, .06, .06), 2.95, 1.16, 0)], pin());
  addComp('chip', [at(gCylR(.03, .12, 10), -1.70, 2.36, 196)], cMat('#c9963a', { m: .8, r: .35 }));
  addComp('oil', [at(gBox(.3, .18, .2), -1.9, 2.2, 204), at(gCylX(.06, .14, 12), -1.66, 2.2, 204)], cMat('#6a5a3c', { m: .5, r: .45 }));
  addComp('tla', [at(gBox(.12, .05, .08), -1.2, 2.14, 14)], dev());
  /* the fan, as a pickable component, is the home engine's fan group */
  { const fanM = []; E.groups.gFan.traverse(o => { if (o.isMesh && o.material && !o.userData.proxy) fanM.push(o); }); SYSM.comps.fan = { id: 'fan', meshes: [], mats: [], lvl: 1, cur: 1, hi: 0, ext: true }; }
  { const lp = []; E.groups.gNacelle.traverse(o => { if (o.isMesh && o.name && /inlet/.test(o.name)) lp.push(o); }); SYSM.comps.lip = { id: 'lip', meshes: [], mats: [], lvl: 1, cur: 1, hi: 0, ext: true }; }

  /* pipes */
  const fuelPts = [P3(-0.6, 2.16, 8)].concat(arcPts(-1.0, 2.12, 14, 140, 8)).concat([P3(-1.52, 2.36, 148), P3(-1.52, 2.20, 148)]);
  addPipe('fuel', FUELC, fuelPts, .024, 'feed');
  addPipe('fuel', FUELC, [P3(-1.4, 2.06, 150), P3(-1.2, 1.7, 150), P3(-1.0, 1.42, 150), P3(-0.95, 1.38, 150)], .022, 'toFohe');
  addPipe('fuel', FUELC, [P3(-0.95, 1.38, 154), P3(-1.0, 1.7, 156), P3(-1.1, 1.98, 158)], .022, 'toFilter');
  addPipe('fuel', FUELC, [P3(-1.1, 2.21, 158), P3(-1.18, 2.34, 154), P3(-1.25, 2.34, 150)], .022, 'toGear');
  addPipe('fuel', FUELC, [P3(-1.12, 2.34, 146), P3(-1.0, 2.38, 156), P3(-1.05, 2.34, 165)], .022, 'toHmu');
  addPipe('fuel', FUELC, [P3(-0.88, 2.2, 168), P3(-0.7, 1.8, 160), P3(-0.62, 1.4, 154), P3(-0.6, 1.3, 152)], .02, 'toFm');
  addPipe('fuel', FUELC, [P3(-0.52, 1.28, 152), P3(-0.4, 1.27, 152)], .02, 'toSov');
  addPipe('fuel', FUELC, [P3(-0.36, 1.26, 152), P3(-0.1, 1.12, 140), P3(.08, 1.0, 128), P3(.1, .99, 120)], .02, 'toManifold');
  addPipe('bypass', FUELC, [P3(-1.05, 2.06, 170), P3(-1.2, 1.98, 162), P3(-1.32, 2.0, 154), P3(-1.32, 2.06, 150)], .016, 'bypass');
  addPipe('oil', OILC, [P3(-1.9, 2.08, 204), P3(-1.5, 1.7, 180), P3(-1.1, 1.4, 160), P3(-0.95, 1.36, 150)], .018, 'oilIn');
  addPipe('oil', OILC, [P3(-0.85, 1.36, 146), P3(-1.2, 1.9, 175), P3(-1.7, 2.24, 196), P3(-1.85, 2.2, 202)], .018, 'oilOut');
  addPipe('servo', '#8fd0ff', [P3(-1.05, 2.06, 166), P3(-1.3, 1.6, 130), P3(-1.6, 1.16, 104)], .01, 'servoVsv');
  addPipe('servo', '#8fd0ff', [P3(-1.1, 2.06, 166), P3(-1.6, 1.5, 120), P3(-2.0, 1.0, 84)], .01, 'servoVbv');
  addPipe('air', '#8fd0ff', [P3(-0.9, 2.16, 10)].concat(arcPts(-1.0, 2.14, 18, 150, 8)).concat([P3(-1.1, 2.45, 160), P3(-1.3, 2.42, 172), P3(-1.34, 2.38, 176)]), .05, 'starterAir');
  addPipe('bleed', '#ff9a3c', [P3(-1.05, 1.05, 40), P3(-0.9, 1.45, 34), P3(-0.6, 1.75, 24)], .045, 'b5');
  addPipe('bleed', '#ff9a3c', [P3(-0.4, .96, 40), P3(-0.5, 1.4, 32), P3(-0.6, 1.72, 24)], .045, 'b9');
  addPipe('bleed', '#ff9a3c', [P3(-0.6, 1.82, 24), P3(-0.6, 2.05, 12), P3(-0.6, 2.16, 6)], .055, 'toPylon');
  addPipe('ai', '#ff9a3c', [P3(-0.65, 2.0, 30), P3(-1.6, 2.08, 38), P3(-3.0, 2.08, 40), P3(-4.3, 2.06, 40), P3(-4.8, 2.0, 40)], .035, 'antiIce');
  addPipe('elec', SIGA, [P3(-1.05, 2.38, 124)].concat(arcPts(-1.0, 2.16, 120, 20, 7)).concat([P3(-0.9, 2.16, 8)]), .02, 'genCable');
  /* harness: two wires per sensor in, two per actuator out */
  [['sT12', 0], ['sN1', 0], ['sT25', 0], ['sPS3', 0], ['sT3', 0], ['sEGT', 0], ['sN2', 0], ['sVib1', 0], ['tla', 0], ['pma', 0], ['hmu', 1], ['vsvram', 1], ['vbv', 1], ['ign', 1], ['sav', 1], ['aiduct', 1]].forEach(([id, out]) => {
    let a = COMP[id].a; if (id === 'sEGT') a = [1.55, .98, 112]; if (id === 'aiduct') a = [-3.0, 2.08, 40]; if (id === 'ign') a = [-.5, 1.30, 118]; if (id === 'vbv') a = [-2.0, 1.0, 80];
    addWire(id, a, 0, out); addWire(id, a, 1, out); });
  Object.keys(SYSM.comps).forEach(id => { if (!SYSM.comps[id].ext) compProxy(id); });
  /* proxies for fan and lip from geometry we know */
  [['fan', [-3.5, 0, 0], [.6, 3.9, 3.9]], ['lip', [-4.75, 0, 0], [.6, 4.4, 4.4]]].forEach(([id, c, s]) => { const px = new T3.Mesh(new T3.BoxGeometry(...s), new T3.MeshBasicMaterial({ visible: false })); px.position.set(...c); px.visible = false; px.userData.comp = id; px.userData.low = 1; scene.add(px); SYSM.proxies.push(px); SYSM.comps[id].center = P3(c[0], id === 'fan' ? 1.4 : 2.0, 90); });
  /* surge flash shell inside the HP compressor */
  { const g = new T3.CylinderGeometry(.8, .95, 2.2, 48, 1, true); g.rotateZ(Math.PI / 2); g.translate(-1.3, 0, 0); const m = new T3.MeshBasicMaterial({ color: col('#ff7a2e'), transparent: true, opacity: 0, blending: T3.AdditiveBlending, depthWrite: false, side: T3.DoubleSide }); const s = new T3.Mesh(g, m); s.renderOrder = 9; scene.add(s); SYSM.fx.surge = s; }
  /* bird streak */
  { const m = new T3.MeshBasicMaterial({ color: col('#f4f1ea'), transparent: true, opacity: 0, blending: T3.AdditiveBlending, depthWrite: false }); const s = new T3.Mesh(new T3.CylinderGeometry(.02, .07, 1.2, 8), m); s.rotation.z = Math.PI / 2; s.visible = false; scene.add(s); SYSM.fx.bird = s; }
  /* unbalance dot on a fan blade root and the trim weight */
  { const dot = new T3.Mesh(new T3.SphereGeometry(.05, 10, 8), new T3.MeshBasicMaterial({ color: col('#ff4f00') })); const lp = E.spinNodes.LP.find(n => n.parent === E.groups.gFan) || E.spinNodes.LP[0]; dot.position.copy(P3(-3.5, .72, 30)); dot.visible = false; lp.add(dot); SYSM.fx.ubDot = dot;
    const tw = new T3.Mesh(new T3.SphereGeometry(.045, 10, 8), new T3.MeshBasicMaterial({ color: col('#c9f24b') })); tw.position.copy(P3(-3.6, .62, 210)); tw.visible = false; lp.add(tw); SYSM.fx.trimDot = tw; }
}

/* ---------- the twin: a wireframe copy from the profile lines ---------- */
function buildTwin() {
  const pos = []; const lines = ['cowlOut', 'coreCowlOut', 'coreOuter', 'plug', 'fanCaseIn', 'spinner'];
  const NM = 16, NR = 72;
  lines.forEach(k => { const P = L[k]; if (!P) return; const step = Math.max(1, Math.floor(P.length / 10));
    for (let j = 0; j < NM; j++) { const ph = j * 360 / NM; for (let i = 0; i < P.length - 1; i++) { const a = P3(P[i][0], P[i][1], ph), b = P3(P[i + 1][0], P[i + 1][1], ph); pos.push(a.x, a.y, a.z, b.x, b.y, b.z); } }
    for (let i = 0; i < P.length; i += step) { if (P[i][1] < .05) continue; for (let j = 0; j < NR; j++) { const a = P3(P[i][0], P[i][1], j * 360 / NR), b = P3(P[i][0], P[i][1], (j + 1) * 360 / NR); pos.push(a.x, a.y, a.z, b.x, b.y, b.z); } } });
  const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3));
  const m = new T3.LineBasicMaterial({ color: col(SIGA), transparent: true, opacity: .45, depthWrite: false, depthTest: false });
  const tw = new T3.LineSegments(g, m); tw.scale.set(1, 1.012, 1.012); tw.position.set(0, .02, 0); tw.visible = false; tw.renderOrder = 10; scene.add(tw); SYSM.fx.twin = tw;
  /* twin fan: 18 radial strokes that spin with the twin's own estimate */
  const fp = []; for (let i = 0; i < 18; i++) { const a = P3(-3.5, .6, i * 20), b = P3(-3.4, 1.98, i * 20 + 8); fp.push(a.x, a.y, a.z, b.x, b.y, b.z); }
  const fg = new T3.BufferGeometry(); fg.setAttribute('position', new T3.Float32BufferAttribute(fp, 3));
  const tf = new T3.LineSegments(fg, m.clone()); tf.material.opacity = .8; tf.visible = false; tf.renderOrder = 10; scene.add(tf); SYSM.fx.twinFan = tf;
  const cr = new T3.Mesh(new T3.TorusGeometry(.76, .02, 6, 64), new T3.MeshBasicMaterial({ color: col('#ff7a2e'), transparent: true, opacity: .4, blending: T3.AdditiveBlending, depthWrite: false })); cr.rotation.y = Math.PI / 2; cr.position.set(.5, .02, 0); cr.visible = false; scene.add(cr); SYSM.fx.twinGlow = cr;
}

/* ---------- camera ---------- */
const camS = { target: null, az: 22, el: 8, d: 20, home: null };
function poseOf(key) {
  const P = POSES[key] || POSES.overview, s = APP.safe; const portrait = s.w / s.h < .85;
  const tgt = portrait && P[5][0] ? P[5][0] : P[0], az = portrait ? P[5][1] : P[1], fw = portrait ? P[5][2] : P[3], fh = portrait ? P[5][3] : P[4];
  return { target: new T3.Vector3(...tgt), az, el: P[2], fw, fh };
}
function distFor(fw, fh) { const s = APP.safe, H = APP.H, t = Math.tan(15 * DEG); return Math.max(fh * H / (2 * s.h * t), fw * H / (2 * s.w * t)); }
function applyCam() {
  const az = camS.az * DEG, el = camS.el * DEG; const dir = new T3.Vector3(-Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  cam.position.copy(camS.target).addScaledVector(dir, camS.d); cam.lookAt(camS.target);
  if (ctr) { ctr.target.copy(camS.target); }
}
function readCam() { const d = cam.position.clone().sub(ctr.target); const r = d.length(); camS.target = ctr.target.clone(); camS.d = r; camS.el = Math.asin(clamp(d.y / r, -1, 1)) / DEG; camS.az = Math.atan2(-d.x, d.z) / DEG; }
function setOffset() { const s = APP.safe, W = APP.W, H = APP.H; cam.aspect = W / H; cam.setViewOffset(W, H, W / 2 - (s.x + s.w / 2), H / 2 - (s.y + s.h / 2), W, H); cam.updateProjectionMatrix(); }
function flyTo(pose, d, ms) {
  if (!ctr) return; readCam();
  const to = { target: pose.target.clone(), az: pose.az, el: pose.el, d };
  camS.home = to; ctr.minDistance = d * .6; ctr.maxDistance = d * 2.2;
  if (S.rm || !ms) { Object.assign(camS, { target: to.target, az: to.az, el: to.el, d: to.d }); applyCam(); ctr.update(); SCN.fly = null; return; }
  let daz = to.az - camS.az; while (daz > 180) daz -= 360; while (daz < -180) daz += 360;
  SCN.fly = { from: { target: camS.target.clone(), az: camS.az, el: camS.el, ld: Math.log(camS.d) }, to: { target: to.target, az: camS.az + daz, el: to.el, ld: Math.log(to.d) }, t0: now(), ms };
  ctr.enabled = false;
}
SCN.poseKey = () => S.stage === 'stop' && S.stop != null ? STOPS[S.stop].id : S.stage === 'finish' ? 'finish' : 'overview';
SCN.refit = instant => { if (!SCN.ready) return; setOffset(); const p = poseOf(SCN.poseKey()); flyTo(p, distFor(p.fw, p.fh), instant ? 0 : 700); };
SCN.flyToStop = i => { if (!SCN.ready) return; setOffset(); const p = poseOf(STOPS[i].id); flyTo(p, distFor(p.fw, p.fh), 1100); };
SCN.flyOverview = ms => { if (!SCN.ready) return; setOffset(); const p = poseOf('overview'); flyTo(p, distFor(p.fw, p.fh), ms || 1100); };
SCN.flyToComp = id => { if (!SCN.ready) return; const C = SYSM.comps[id]; if (!C || !C.center) return; const base = poseOf(SCN.poseKey()); const portrait = APP.safe.w / APP.safe.h < .85; const fw = portrait ? 1.2 : 1.4, fh = portrait ? 1.2 : 1.0; const big = id === 'fan' || id === 'lip' || id === 'manifold' || id === 'sEGT' || id === 'agb' || id === 'vsv' || id === 'vbv' || id === 'nozzles'; flyTo({ target: C.center.clone(), az: base.az, el: base.el }, distFor(big ? fw * 2.6 : fw, big ? fh * 2.6 : fh), 900); };
SCN.offPose = () => { if (!SCN.ready || !camS.home || SCN.fly) return false; readCam(); const h = camS.home; return Math.abs(camS.d - h.d) / h.d > .04 || Math.abs(((camS.az - h.az + 540) % 360) - 180) > 2 || Math.abs(camS.el - h.el) > 2; };
SCN.resetView = () => SCN.refit(false);
SCN.resize = () => { if (!SCN.ready) return; const W = APP.W, H = APP.H; GL.r.setSize(W, H, false); const dpr = Math.min(SCN.dpr, W * H > 400000 && SCN.tier === 'low' ? 1.25 : SCN.dpr); GL.r.setPixelRatio(dpr); if (GL.composer) { GL.composer.setPixelRatio ? GL.composer.setPixelRatio(dpr) : 0; GL.composer.setSize(W, H); if (GL.final) { GL.final.uniforms.uRes.value.set(W * dpr, H * dpr); GL.final.uniforms.uCenter.value.set(W * dpr / 2, H * dpr / 2); } } setOffset(); if (E.fx.backdrop) { const s = APP.safe; E.fx.backdrop.material.uniforms.uC.value.set((s.x + s.w / 2) * dpr, (H - s.y - s.h / 2) * dpr); E.fx.backdrop.material.uniforms.uRes.value.set(W * dpr, H * dpr); } if (camS.home) { const p = poseOf(SCN.poseKey()); flyTo(p, distFor(p.fw, p.fh), 0); } };
SCN.project = id => { const C = SYSM.comps[id]; if (!C || !C.center || !cam) return null; const v = C.center.clone().project(cam); if (v.z > 1) return null; return { x: (v.x + 1) / 2 * APP.W, y: (1 - v.y) / 2 * APP.H }; };
SCN.bird = () => { if (!SCN.ready) return; SYSM.fx.birdT = now(); };

/* ---------- picking ---------- */
function pick(ev) { const r = GL.r.domElement.getBoundingClientRect(); const v = new T3.Vector2((ev.clientX - r.left) / r.width * 2 - 1, -(ev.clientY - r.top) / r.height * 2 + 1); rayc.setFromCamera(v, cam); const pr = SYSM.proxies.filter(p => { const C = SYSM.comps[p.userData.comp]; return C && C.cur > .3; }); pr.forEach(p => p.visible = true); const hits = rayc.intersectObjects(pr, false); pr.forEach(p => p.visible = false); if (!hits.length) return null; const hi = hits.find(h => !h.object.userData.low) || hits[0]; return hi.object.userData.comp; }
function bindPicking(cv) {
  let down = null;
  cv.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  cv.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons) return; const id = pick(e); if (id !== APP.hoverComp) { APP.hoverComp = id; cv.style.cursor = id ? 'pointer' : ''; drawLeaders(); } });
  cv.addEventListener('pointerleave', () => { if (APP.hoverComp) { APP.hoverComp = null; drawLeaders(); } });
  cv.addEventListener('pointerup', e => { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) { down = null; return; } down = null; const id = pick(e); if (!id) return;
    if (S.stage !== 'stop') { const i = STOPS.findIndex(s => s.id === COMP[id].k); if (i >= 0) go(i); } else { APP.focusComp = id; APP.focusT = now(); APP.annText = COMP[id].name + ': ' + COMP[id].mean; APP.annUntil = now() + 4000; drawLeaders(); } });
  cv.addEventListener('keydown', e => { if (!ctr) return; let used = true; readCam();
    if (e.key === 'ArrowLeft') camS.az += 5; else if (e.key === 'ArrowRight') camS.az -= 5; else if (e.key === 'ArrowUp') camS.el = clamp(camS.el + 5, -50, 52); else if (e.key === 'ArrowDown') camS.el = clamp(camS.el - 5, -50, 52);
    else if (e.key === '+' || e.key === '=') camS.d = Math.max(ctr.minDistance, camS.d * .9); else if (e.key === '-' || e.key === '_') camS.d = Math.min(ctr.maxDistance, camS.d * 1.1); else if (e.key === '0') { SCN.resetView(); used = true; e.preventDefault(); e.stopPropagation(); return; } else used = false;
    if (used) { e.preventDefault(); e.stopPropagation(); applyCam(); ctr.update(); drawLeaders(); } });
}

/* ---------- leader labels (3D) ---------- */
function drawLeaders() {
  const svg = $('#leader'); if (!svg) return;
  const show = S.view === '3d' && SCN.ready && !(APP.lay !== 'wide' && (S.sheet === 'full'));
  let ids = []; const f = APP.focusComp, hv = APP.hoverComp;
  if (hv) ids.push([hv, false]); if (f && f !== hv) ids.push([f, true]);
  if (S.stage === 'stop' && !ids.length && S.stop != null) { const k = STOPS[S.stop].comp; if (COMP[k] && !(APP.lay !== 'wide' && S.sheet === 'half')) ids.push([k, false]); }
  if (!show || !ids.length) { if (svg.innerHTML) svg.innerHTML = ''; APP.labels = []; return; }
  const s = APP.safe; let out = ''; APP.labels = [];
  ids.slice(0, 2).forEach(([id, hot], n) => {
    const p = SCN.project(id); if (!p || p.x < s.x - 20 || p.x > s.x + s.w + 20 || p.y < s.y - 20 || p.y > s.y + s.h + 20) return;
    const C = COMP[id]; const right = p.x < s.x + s.w * .62; const lx = clamp(p.x + (right ? 56 : -56), s.x + 8, s.x + s.w - 8), ly = clamp(p.y - 54 - n * 40, s.y + 22, s.y + s.h - 10);
    const txt = esc(C.name);
    out += `<polyline points="${p.x.toFixed(1)},${p.y.toFixed(1)} ${(lx - (right ? 10 : -10)).toFixed(1)},${ly.toFixed(1)} ${lx.toFixed(1)},${ly.toFixed(1)}"/><circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" class="${hot || id === world.sel ? 'hot' : ''}"/><text x="${(lx + (right ? 4 : -4)).toFixed(1)}" y="${(ly + 5).toFixed(1)}" text-anchor="${right ? 'start' : 'end'}">${txt}</text>`;
    APP.labels.push(id);
  });
  svg.innerHTML = out;
}

/* ---------- tier ---------- */
function pickTier() {
  if (SW.tier && TIERS[SW.tier]) return SW.tier; if (PROG.tier && TIERS[PROG.tier]) return PROG.tier;
  const mm = q => !!(W_.matchMedia && matchMedia(q).matches); const fine = mm('(pointer: fine)'), coarse = mm('(pointer: coarse)');
  const hc = navigator.hardwareConcurrency || 8, dm = navigator.deviceMemory || 8;
  if ((coarse && (dm <= 4 || hc <= 4)) || W_.innerWidth < 600) return 'low';
  if (fine && hc >= 8) return 'high'; return 'medium';
}

/* ---------- init ---------- */
SCN.init = async function () {
  T3 = W_.THREE; if (T3.ColorManagement) T3.ColorManagement.legacyMode = false; SCN.tier = pickTier();
  const engTier = SCN.tier === 'high' ? 'medium' : 'low';
  const cv = D_.createElement('canvas'); cv.id = 'gl'; cv.tabIndex = 0; cv.setAttribute('role', 'application'); cv.setAttribute('aria-label', '3D engine. Arrow keys orbit, plus and minus zoom, 0 resets.');
  $('#stage').insertBefore(cv, $('#stage').firstChild);
  const { r, useComposer } = makeRenderer(cv, SCN.tier);
  SCN.dpr = { high: 2, medium: 1.5, low: 1.5 }[SCN.tier];
  r.setPixelRatio(Math.min(W_.devicePixelRatio || 1, SCN.dpr)); r.setSize(APP.W, APP.H, false);
  if (!useComposer) { r.toneMapping = T3.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; }
  scene = new T3.Scene(); cam = new T3.PerspectiveCamera(30, APP.W / APP.H, .1, 200);
  const root = await buildEngine(engTier, true); scene.add(root);
  buildStageExtras(scene, TIERS[engTier]);
  /* hide the home page's FADEC box, status light and harness; ours replace them */
  root.traverse(o => { if (o.name === 'fadec' || o.name === 'harness') o.visible = false; }); if (E.fx.status) E.fx.status.visible = false;
  if (E.fx.breath) E.fx.breath.visible = false;
  /* ribbons at half opacity so fuel and signals read first */
  if (E.fx.ribbons) { const m = E.fx.ribbons.material; m.uniforms.uDim = { value: .5 }; m.fragmentShader = m.fragmentShader.replace('uniform float uTime;', 'uniform float uTime;uniform float uDim;').replace('0.55*rev', '0.55*rev*uDim'); }
  const key = new T3.DirectionalLight(0xfff4e6, 2.2); key.position.set(-6, 8, 7); scene.add(key);
  const rim = new T3.DirectionalLight(0xa9c8ff, 1.5); rim.position.set(6, 4, -8); scene.add(rim);
  scene.add(new T3.HemisphereLight(0xcfd8e6, 0x1a1410, .35));
  const fl = new T3.PointLight(0xff7a2e, 3.2, 4); fl.position.set(.5, .2, .5); scene.add(fl); SYSM.fx.flameL = fl;
  try { GL.pmrem = new T3.PMREMGenerator(r); scene.environment = GL.pmrem.fromScene(new T3.RoomEnvironment(), .04).texture; } catch (e) { errlog.push('env: ' + e.message); }
  await nextFrame();
  buildSystems(); buildTwin();
  rayc = new T3.Raycaster();
  if (T3.OrbitControls) { ctr = new T3.OrbitControls(cam, cv); ctr.enableDamping = true; ctr.dampingFactor = .08; ctr.enablePan = false; ctr.minPolarAngle = 38 * DEG; ctr.maxPolarAngle = 122 * DEG; ctr.rotateSpeed = .6; ctr.zoomSpeed = .7; ctr.addEventListener('change', () => { if (APP.labels.length || APP.hoverComp) drawLeaders(); }); }
  bindPicking(cv);
  if (useComposer) setupComposer(scene, cam, SCN.tier, APP.W, APP.H, Math.min(W_.devicePixelRatio || 1, SCN.dpr));
  setOffset(); const p = poseOf(SCN.poseKey()); camS.target = p.target.clone(); camS.az = p.az; camS.el = p.el; camS.d = distFor(p.fw, p.fh); applyCam(); flyTo(p, camS.d, 0);
  const bad = checkShaders(cam); if (bad.length) errlog.push('shaders hidden: ' + bad.join(','));
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); GL.lost = true; APP.gl = false; app().classList.add('nogl'); setView('schematic'); toast('3D stopped on this device. Showing the schematic.'); });
  SCN.ready = true; APP.gl = true; GL.ok = true;
  SCN.resize(); SCN.applyPreset(true);
  render(); cv.classList.add('on');
};

/* ---------- presets, per frame ---------- */
SCN.applyPreset = instant => {
  const P = PRESET[APP.preset != null && STOPS[APP.preset] ? STOPS[APP.preset].id : (APP.preset || 'intro')] || PRESET.intro;
  SCN.P = P; SCN.ghostT = P.ghost; SCN.cowlT = P.cowls;
  Object.values(SYSM.comps).forEach(C => { C.lvl = P.b.includes(C.id) ? 1 : (P.dim || .25); if (instant) C.cur = C.lvl; });
  if (instant) { SCN.ghost = SCN.ghostT; SCN.cowl = SCN.cowlT; }
};
const ghostKeys = new Set(['ti', 'steel', 'nickel', 'nickelT', 'alu', 'paint', 'paintSatin', 'cold', 'amber', 'red', 'linerGas', 'groove', 'bolt']);
function applyGhost(g) {
  E.mats.forEach(rec => { if ((rec.role === 'rotor' || rec.role === 'bearing') && rec.m.color) { rec.m.color.copy(rec.base).multiplyScalar(1 - .62 * g); rec.m.envMapIntensity = rec.env * (1 - .62 * g); return; } if (!ghostKeys.has(rec.key)) return; const m = rec.m; const want = g > .01; if (m.transparent !== want) { m.transparent = want; m.needsUpdate = true; } m.opacity = 1 - .88 * g; m.depthWrite = g < .35; });
  E.blades.forEach(b => { if (b.userData.role === 'rotor') { const m = b.material, rec = m.userData.rec; if (rec) { m.color.copy(rec.base).multiplyScalar(1 - .62 * g); m.envMapIntensity = rec.env * (1 - .62 * g); } return; } if (b.userData.role !== 'stator') return; const m = b.material; const want = g > .01; if (m.transparent !== want) { m.transparent = want; m.needsUpdate = true; } m.opacity = 1 - .8 * g; m.depthWrite = g < .35; });
}
let lastVsv = -999, frames = 0, slowAcc = 0;
SCN.step = function (dt) {
  if (!SCN.ready) return;
  const w = world, t = APP.t, rm = S.rm;
  if (!rm) U.time.value += dt;
  /* preset follow */
  const want = APP.preset; if (want !== SCN.lastPreset) { SCN.lastPreset = want; SCN.applyPreset(false); }
  const k = 1 - Math.exp(-dt / .13);
  SCN.ghost += (SCN.ghostT - SCN.ghost) * (rm ? 1 : k); SCN.cowl += (SCN.cowlT - SCN.cowl) * (rm ? 1 : k);
  if (Math.abs(SCN.ghost - (SCN.lastG || -1)) > .005) { applyGhost(SCN.ghost); SCN.lastG = SCN.ghost; }
  E.groups.gCowls.visible = SCN.cowl > .5;
  /* power, glow, spin */
  const lit = w.lit !== false && w.start.lit !== 0;
  const power = clamp((w.n1 - .2) / .8, 0, 1); const glow = lit ? .12 + .88 * power * power : 0;
  U.glow.value += (glow - U.glow.value) * Math.min(1, dt / .4); U.th.value = power; U.k.value = clamp(.2 + .8 * power, 0, 1);
  if (E.fx.ribbons) E.fx.ribbons.material.uniforms.uDim.value = .5 * (S.stage === 'stop' ? .6 : 1);
  E.mats.forEach(rec => { if (rec.e && rec.m.emissive) { rec.m.emissive.copy(rec.e); rec.m.emissiveIntensity = rec.ek * U.glow.value; } });
  SYSM.fx.flameL.intensity = 3.2 * U.glow.value;
  if (E.fx.flame) E.fx.flame.visible = U.glow.value > .02;
  if (!rm) { const s1 = .6 + 7.4 * w.n1, s2 = 2 + 14 * w.n2; E.spinNodes.LP.forEach(n => n.rotation.x += s1 * dt); E.spinNodes.HP.forEach(n => n.rotation.x += s2 * dt); SYSM.fx.teeth.rotation.x += s1 * dt; SYSM.fx.rds.rotateY(s2 * dt); SYSM.fx.gears.forEach((g, i) => g.rotation.x += (i ? -1 : 1) * s2 * dt); SYSM.angLP = (SYSM.angLP || 0) + s1 * dt; }
  /* unbalance orbit */
  const orb = clamp(w.vib.orbit || 0, 0, 1) * .03; const ang = SYSM.angLP || 0; E.groups.gFan.position.set(0, orb * Math.cos(ang), orb * Math.sin(ang));
  const P = SCN.P || PRESET.intro; const pid = SCN.poseKey();
  SYSM.fx.ubDot.visible = pid === 'k7'; SYSM.fx.trimDot.visible = pid === 'k7' && !!w.vib.trim;
  /* components: dim / bright / selected */
  const sel = w.sel, foc = APP.focusComp, hov = APP.hoverComp; const pulse = .5 + .5 * Math.sin(t * 6);
  Object.values(SYSM.comps).forEach(C => {
    C.cur += (C.lvl - C.cur) * (rm ? 1 : k);
    const hot = C.id === foc ? 1 : C.id === hov ? .5 : (S.stage === 'stop' && C.id === sel && C.id !== 'eec') ? .2 : 0;
    C.mats.forEach(m => { if (!m.userData.base) return; m.color.copy(m.userData.base).multiplyScalar(.25 + .75 * C.cur); m.emissive.setRGB(1, .31, 0); m.emissiveIntensity = hot * (C.id === foc ? .12 + .16 * pulse : hot > .4 ? .3 : .3); const tr = C.cur < .9; if (m.transparent !== tr && !m.userData.keepT) { m.transparent = tr; m.depthWrite = !tr; m.needsUpdate = true; } if (!m.userData.keepT) m.opacity = tr ? .22 + .78 * C.cur : 1; });
  });
  /* EGT probe tips by the temperature ramp */
  { const c = rampRGB(tOfT(w.egt)); const m = SYSM.comps.sEGT.mats[0]; if (!(APP.focusComp === 'sEGT' || APP.hoverComp === 'sEGT')) { m.emissive.setRGB(c[0] / 255, c[1] / 255, c[2] / 255); m.emissiveIntensity = .25 + .6 * SYSM.comps.sEGT.cur; } }
  /* FADEC lid, boards, status light */
  { const open = (P.open ? 1 : 0); SYSM.lidO = (SYSM.lidO || 0) + (open - (SYSM.lidO || 0)) * (rm ? 1 : k); const L0 = SYSM.fx.lid.userData.lid; SYSM.fx.lid.position.copy(P3(L0.x - .7 * SYSM.lidO, L0.r + .1 * SYSM.lidO, L0.ph));
    const inA = w.fadec.inControl === 'A'; const [mA, mB] = SYSM.fx.boardMats; mA.emissiveIntensity = (w.fadec.dead.A ? .05 : inA ? 1.1 : .35) * (.4 + .6 * SYSM.lidO); mB.emissiveIntensity = (w.fadec.dead.B ? .05 : !inA ? 1.1 : .35) * (.4 + .6 * SYSM.lidO);
    const fast = Math.abs(w.n2 - (SYSM.lastN2 || w.n2)) > .0005; SYSM.lastN2 = w.n2; const hz = fast ? 4 : 1; SYSM.fx.status.material.emissiveIntensity = rm ? 1.2 : .4 + 1.4 * (Math.sin(t * Math.PI * 2 * hz) > 0 ? 1 : 0);
    SYSM.fx.traceMat.emissiveIntensity = pid === 'k11' ? clamp((w.tests || 0) / 4, 0, 1) * 1.6 + w.codeLit * 1.2 : 0; }
  /* metering slot, sprays */
  SYSM.fx.slot.scale.x = clamp(w.fuel.fmv || w.wf / 1.2, .02, 1); SYSM.fx.slot.material.color.set(FUELC).multiplyScalar(.3 + .7 * (SYSM.comps.hmu.cur));
  { const wf = w.wf || 0; SYSM.fx.spray.visible = wf > .005; SYSM.fx.spray.material.opacity = clamp(.15 + wf * .6, 0, .7) * SYSM.comps.nozzles.cur; SYSM.fx.spray.material.color.set(lit ? '#ffb14a' : FUELC); }
  /* sparks */
  { const on = w.start.ign && (w.start.spark || pid === 'k8'); const fl = on && !rm && (t * 2 % 1) < .12; SYSM.fx.sparkMat.opacity = on ? (rm ? .6 : fl ? 1 : 0) : 0; SYSM.fx.sparkL.intensity = fl ? 3 : 0; }
  /* vanes and rings */
  const vsv = w.vg.vsv || 0; if (Math.abs(vsv - lastVsv) > .2) { lastVsv = vsv; setVanes(vsv); }
  SYSM.fx.rings.rotation.x = vsv * .4 * DEG; SYSM.fx.rod.position.copy(P3(-1.80 + .002 * vsv, 1.08, 100));
  SYSM.doors.forEach(d => { d.rotation.z = (w.vg.vbv || 0) * 40 * DEG; });
  /* ice */
  { const th = w.ice.thick || 0; const I = SYSM.fx.ice; I.visible = th > .2 && pid === 'k12'; if (I.visible) { const s = 1 + th * .004; I.scale.set(1 + th * .002, s, s); } }
  /* surge flash */
  { const dtS = (now() - (APP.surgeFx || -1e9)) / 1000; const a = dtS < .3 ? 1 - dtS / .3 : 0; SYSM.fx.surge.material.opacity = a * .55; SYSM.fx.surge.visible = a > 0; if (a > 0 && !rm) { cam.position.x += (Math.random() - .5) * .01 * a; } }
  /* bird streak */
  { const b = SYSM.fx.bird; const dtB = (now() - (SYSM.fx.birdT || -1e9)) / 1000; b.visible = dtB < .8; if (b.visible) { const u = clamp(dtB / .5, 0, 1); b.position.copy(P3(lerp(-8, -3.6, u), 1.5, 30)); b.material.opacity = u < 1 ? .8 : (1 - (dtB - .5) / .3) * .9; } }
  /* twin */
  { const on = !!P.twin; SYSM.fx.twin.visible = on; SYSM.fx.twinFan.visible = on; SYSM.fx.twinGlow.visible = on; if (on) { const res = clamp(w.est.residual || 0, 0, 1); const s1 = .6 + 7.4 * w.n1; SYSM.twA = (SYSM.twA || 0) + (rm ? 0 : s1 * (1 - .6 * res) * dt); SYSM.fx.twinFan.rotation.x = SYSM.twA; SYSM.fx.twin.material.opacity = .4 * (.7 + .3 * Math.sin(t * 1.6 + 1) * (rm ? 0 : 1)); SYSM.fx.twinGlow.material.opacity = clamp(.25 + .5 * U.glow.value - .4 * res + .3 * Math.abs(w.est.hHat || 0) / 3, .05, .9); SYSM.fx.twinGlow.material.color.set(res > .15 ? SIGA : '#ff7a2e'); } }
  /* pipes */
  const fl = { feed: w.fuel.mdotPump, toFohe: w.fuel.mdotPump, toFilter: w.fuel.mdotPump, toGear: w.fuel.mdotPump, toHmu: w.fuel.mdotPump, toFm: w.fuel.mdotEngine * 4, toSov: w.fuel.mdotEngine * 4, toManifold: w.fuel.mdotEngine * 4, bypass: w.fuel.mdotBypass,
    oilIn: .4 + w.n2, oilOut: .4 + w.n2, servoVsv: .3 + (w.fuel.servo || 0) * 4, servoVbv: .3 + (w.fuel.servo || 0) * 4, starterAir: w.start.sav ? 2 : 0, b5: w.bleed.stage === 5 ? w.bleed.frac * 30 : 0, b9: w.bleed.stage === 9 ? w.bleed.frac * 30 : 0, toPylon: w.bleed.frac * 30, antiIce: (w.bleed.antiIce || w.ice.on) ? 1.5 : 0, genCable: .3 + (w.bleed.shaftKW || 0) / 150 };
  SYSM.pipes.forEach(p => { const f = fl[p.key] || 0; const on = f > .01 ? 1 : 0; p.m.uniforms.uOn.value = on; p.m.uniforms.uSpd.value = rm ? 0 : clamp(.4 + 1.6 * f, .4, 4); const lv = (P.pipes[p.fluid === 'bypass' ? 'fuel' : p.fluid] || .25); p.m.uniforms.uLvl.value += (lv - p.m.uniforms.uLvl.value) * k; });
  /* harness */
  const fz = w.fadec.faults || {}; const hzL = P.hz;
  SYSM.wires.forEach(W => { const u = W.m.uniforms; u.uLvl.value += (hzL - u.uLvl.value) * k; u.uRate.value = rm ? 0 : (W.out ? 1.6 : 2); let fail = 0; if (W.ch === 0 && fz.apower) fail = 1; if (W.ch === 1 && fz.swboth) fail = 1; if (fz.chafe && W.id === 'sN2' && W.ch === 0) fail = 1; if (fz.ps3A && W.id === 'sPS3' && W.ch === 0) fail = 1; if (fz.egtB && W.id === 'sEGT' && W.ch === 1) fail = 1; u.uFail.value = fail; u.uHot.value = (W.id === foc || W.id === hov) ? .6 : 0; });
  /* keep camera flights moving */
  if (SCN.fly) { const F = SCN.fly; const u = clamp((now() - F.t0) / F.ms, 0, 1), e = easeIO(u); camS.target = F.from.target.clone().lerp(F.to.target, e); camS.az = lerp(F.from.az, F.to.az, e); camS.el = lerp(F.from.el, F.to.el, e); camS.d = Math.exp(lerp(F.from.ld, F.to.ld, e)); applyCam(); if (u >= 1) { SCN.fly = null; ctr.enabled = true; ctr.update(); } drawLeaders(); }
  else if (ctr) ctr.update();
  if (APP.labels.length && !rm && (frames % 3 === 0)) drawLeaders();
  /* render unless paused */
  const paused = D_.hidden || (APP.lay !== 'wide' && S.sheet === 'full') || S.view !== '3d';
  if (!paused) render();
  /* adaptive step-down */
  frames++; slowAcc += dt; if (frames % 120 === 0) { const avg = slowAcc / 120; slowAcc = 0; if (avg > .024 && SCN.tier !== 'low' && !SW.tier && !SCN.stepped) { SCN.stepped = true; SCN.tier = SCN.tier === 'high' ? 'medium' : 'low'; PROG.tier = SCN.tier; saveProg(); SCN.dpr = Math.max(1, SCN.dpr - .5); if (SCN.tier === 'low') disposeComposer(); SCN.resize(); } }
};
function setVanes(ang) {
  const R4 = new T3.Matrix4(), T4 = new T3.Matrix4(), S4 = new T3.Matrix4(), Y4 = new T3.Matrix4(), M4 = new T3.Matrix4();
  SYSM.vanes.forEach(({ im, sel }) => { const inst = im.userData.inst; sel.forEach(i => { const o = inst[i]; R4.makeRotationX(o.phi * DEG); T4.makeTranslation(o.row.x, o.q.hub, 0); Y4.makeRotationY((ang - 30) * .8 * DEG); S4.makeScale(o.row.chord, o.q.tip - o.q.hub, o.row.chord); M4.copy(R4).multiply(T4).multiply(Y4).multiply(S4); im.setMatrixAt(i, M4); }); im.instanceMatrix.needsUpdate = true; });
}
function render() { try { if (GL.composer) { GL.final && (GL.final.uniforms.uFrame.value = (GL.final.uniforms.uFrame.value + 1) % 1000); if (GL.final) GL.final.uniforms.uGrain.value = S.rm ? 0 : 1; GL.composer.render(); } else GL.r.render(scene, cam); } catch (e) { errlog.push('render: ' + e.message); } }
SCN.render = render;
SCN.info = () => GL.r ? { calls: GL.r.info.render.calls, tris: GL.r.info.render.triangles, tier: SCN.tier, programs: GL.r.info.programs.length } : null;
