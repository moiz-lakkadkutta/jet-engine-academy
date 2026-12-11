/* ================================================================
   04 the 3D engine: solids, blades, rotors, details, effects.
   Runs without a WebGLRenderer (maths, geometry, scene graph only).
   ================================================================ */
let T3 = null;
const TIERS = {
  high: { J: 5, n: 8, fJ: 9, fn: 12, segs: 96, ribbons: 140, details: 1, half: 0, flames: 18, dpr: 2, tri: 450000, draws: 70, drawsDetail: 80, specDraws: 70, holes: 5 },
  medium: { J: 4, n: 6, fJ: 7, fn: 10, segs: 64, ribbons: 90, details: 1, half: 0, flames: 18, dpr: 1.5, tri: 280000, draws: 70, drawsDetail: 80, specDraws: 60, holes: 3 },
  low: { J: 3, n: 5, fJ: 5, fn: 8, segs: 48, ribbons: 48, details: 0, half: 1, flames: 6, dpr: 1.5, tri: 150000, draws: 64, specDraws: 45 }
};
const E = { built: false, groups: {}, spinNodes: { LP: [], HP: [] }, mats: [], proxies: [], blades: [], fx: {}, geos: [], partBox: {}, detail: [], xbox: {} };
const nextFrame = () => new Promise(r => (W_.requestAnimationFrame ? requestAnimationFrame(() => r()) : setTimeout(r, 16)));
const DEG = Math.PI / 180;

function col(hex) { return new T3.Color(hex); }

/* ---------- revolveSolid (§4.5) ---------- */
function revolveSolid(loop, p0, p1, segs, o) {
  o = o || {};
  const pts = loop.pts, tags = loop.tags || pts.map(() => 'a'), N = pts.length;
  const full = (p1 - p0) >= 359.999;
  const ns = Math.max(2, Math.ceil(segs * (p1 - p0) / 360));
  const A0 = p0 * DEG, dA = (p1 - p0) * DEG / ns;
  const B = [0, 1, 2].map(() => ({ pos: [], nor: [], uv: [], col: [], idx: [] }));
  const en = [];
  for (let i = 0; i < N; i++) { const a = pts[i], b = pts[(i + 1) % N]; const dx = b[0] - a[0], dr = b[1] - a[1], l = Math.hypot(dx, dr) || 1e-9; en.push([dr / l, -dx / l]); }
  const cosLim = Math.cos(40 * DEG);
  const vn = (i, e) => { const a = en[(i - 1 + N) % N], b = en[i]; if (a[0] * b[0] + a[1] * b[1] > cosLim) { const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; } return en[e]; };
  const cfn = o.colorFn;
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N, pa = pts[i], pb = pts[j];
    if (pa[1] < 1e-6 && pb[1] < 1e-6) continue;
    if (Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) < 1e-7) continue;
    const na = vn(i, i), nb = (() => { const a = en[i], b = en[j]; if (a[0] * b[0] + a[1] * b[1] > cosLim) { const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; } return en[i]; })();
    const bk = B[(o.gasTag && tags[i] === o.gasTag) ? 2 : 0];
    const base = bk.pos.length / 3;
    const ca = cfn ? cfn(pa[0]) : null, cb = cfn ? cfn(pb[0]) : null;
    for (let k = 0; k <= ns; k++) {
      const ph = A0 + k * dA, c = Math.cos(ph), s = Math.sin(ph);
      bk.pos.push(pa[0], pa[1] * c, pa[1] * s, pb[0], pb[1] * c, pb[1] * s);
      bk.nor.push(na[0], na[1] * c, na[1] * s, nb[0], nb[1] * c, nb[1] * s);
      bk.uv.push(pa[0] * 3, ph * Math.max(pa[1], .05) * 3, pb[0] * 3, ph * Math.max(pb[1], .05) * 3);
      if (ca) bk.col.push(ca.r, ca.g, ca.b, cb.r, cb.g, cb.b); else bk.col.push(1, 1, 1, 1, 1, 1);
    }
    /* orientation from the first quad, intended normal = edge normal at that phi */
    const ph = A0 + dA * .5, c = Math.cos(ph), s = Math.sin(ph);
    const want = [en[i][0], en[i][1] * c, en[i][1] * s];
    const P = q => [bk.pos[q * 3], bk.pos[q * 3 + 1], bk.pos[q * 3 + 2]];
    const triN = (a, b, d) => { const A = P(a), Bv = P(b), C = P(d); const u = [Bv[0] - A[0], Bv[1] - A[1], Bv[2] - A[2]], v = [C[0] - A[0], C[1] - A[1], C[2] - A[2]]; return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; };
    const a0 = base, b0 = base + 1, a1 = base + 2, b1 = base + 3;
    const n1 = triN(a0, b0, b1), n2 = triN(a0, b1, a1);
    const m1 = Math.hypot(...n1), m2 = Math.hypot(...n2);
    const nn = m1 > m2 ? n1 : n2;
    const flip = (nn[0] * want[0] + nn[1] * want[1] + nn[2] * want[2]) < 0;
    const degA = pa[1] < 1e-6, degB = pb[1] < 1e-6;
    for (let k = 0; k < ns; k++) {
      const A = base + 2 * k, Bq = A + 1, A2 = A + 2, B2 = A + 3;
      if (!degB) flip ? bk.idx.push(A, B2, Bq) : bk.idx.push(A, Bq, B2);
      if (!degA) flip ? bk.idx.push(A, A2, B2) : bk.idx.push(A, B2, A2);
    }
  }
  if (!full) {
    const contour = pts.map(p => new T3.Vector2(p[0], p[1]));
    const faces = T3.ShapeUtils.triangulateShape(contour, []);
    [[p0, 1], [p1, -1]].forEach(([pd, sg]) => {
      const ph = pd * DEG, c = Math.cos(ph), s = Math.sin(ph);
      const nrm = [0, s * sg, -c * sg];
      const bk = B[1], base = bk.pos.length / 3;
      pts.forEach(p => { bk.pos.push(p[0], p[1] * c, p[1] * s); bk.nor.push(nrm[0], nrm[1], nrm[2]); bk.uv.push(p[0], p[1]); const cc = cfn ? cfn(p[0]) : null; cc ? bk.col.push(cc.r, cc.g, cc.b) : bk.col.push(1, 1, 1); });
      faces.forEach(f => {
        const A = [pts[f[0]][0], pts[f[0]][1] * c, pts[f[0]][1] * s], Bp = [pts[f[1]][0], pts[f[1]][1] * c, pts[f[1]][1] * s], C = [pts[f[2]][0], pts[f[2]][1] * c, pts[f[2]][1] * s];
        const u = [Bp[0] - A[0], Bp[1] - A[1], Bp[2] - A[2]], v = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
        const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        if (n[0] * nrm[0] + n[1] * nrm[1] + n[2] * nrm[2] < 0) bk.idx.push(base + f[0], base + f[2], base + f[1]); else bk.idx.push(base + f[0], base + f[1], base + f[2]);
      });
    });
  }
  return packBuckets(B);
}
function packBuckets(B) {
  const g = new T3.BufferGeometry();
  const pos = [], nor = [], uv = [], cl = [], idx = [];
  let off = 0; const groups = [];
  B.forEach((b, m) => {
    const vb = pos.length / 3;
    pos.push(...b.pos); nor.push(...b.nor); uv.push(...b.uv); cl.push(...b.col);
    if (b.idx.length) { groups.push([idx.length, b.idx.length, m]); for (let i = 0; i < b.idx.length; i++) idx.push(b.idx[i] + vb); }
  });
  g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new T3.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new T3.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new T3.Float32BufferAttribute(cl, 3));
  g.setIndex(pos.length / 3 > 65535 ? new T3.Uint32BufferAttribute(idx, 1) : new T3.Uint16BufferAttribute(idx, 1));
  groups.forEach(([s, c, m]) => g.addGroup(s, c, m));
  g.computeBoundingSphere(); g.computeBoundingBox();
  return g;
}
/* merge geometries (each with groups 0..2) into one, grouped by material */
function mergeByMaterial(items) {
  const byMat = new Map();
  items.forEach(({ geo, mats }) => geo.groups.forEach(gr => {
    const m = mats[gr.materialIndex] || mats[0];
    if (!byMat.has(m)) byMat.set(m, []);
    byMat.get(m).push([geo, gr.start, gr.count]);
  }));
  const pos = [], nor = [], uv = [], cl = [], idx = [], groups = [], mats = [];
  const vbase = new Map();
  items.forEach(({ geo }) => {
    vbase.set(geo, pos.length / 3);
    const a = geo.attributes;
    pos.push(...a.position.array); nor.push(...a.normal.array); uv.push(...a.uv.array); cl.push(...a.color.array);
  });
  byMat.forEach((list, m) => {
    const s = idx.length;
    list.forEach(([geo, st, cnt]) => { const ix = geo.index.array, vb = vbase.get(geo); for (let i = st; i < st + cnt; i++) idx.push(ix[i] + vb); });
    groups.push([s, idx.length - s, mats.length]); mats.push(m);
  });
  const g = new T3.BufferGeometry();
  g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new T3.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new T3.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new T3.Float32BufferAttribute(cl, 3));
  g.setIndex(pos.length / 3 > 65535 ? new T3.Uint32BufferAttribute(idx, 1) : new T3.Uint16BufferAttribute(idx, 1));
  groups.forEach(([s, c, m]) => g.addGroup(s, c, m));
  g.computeBoundingSphere(); g.computeBoundingBox();
  items.forEach(({ geo }) => geo.dispose());
  return { geo: g, mats };
}

function concatGeos(list) {
  const pos = [], nor = [], idx = []; let vb = 0;
  list.forEach(g => { const p = g.attributes.position.array, nn = g.attributes.normal.array; pos.push(...p); nor.push(...nn); const n = p.length / 3; if (g.index) { const ix = g.index.array; for (let i = 0; i < ix.length; i++) idx.push(ix[i] + vb); } else for (let i = 0; i < n; i++) idx.push(vb + i); vb += n; g.dispose(); });
  const out = new T3.BufferGeometry(); out.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new T3.Float32BufferAttribute(nor, 3)); out.setIndex(idx); out.computeBoundingSphere(); return out;
}
/* ---------- textures (canvas) ---------- */
function canvasTex(w, h, draw, srgb) {
  const c = D_.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext && c.getContext('2d');
  if (x) { try { draw(x, w, h); } catch (e) {} }
  const t = new T3.CanvasTexture(c);
  if (srgb) t.encoding = T3.sRGBEncoding;
  return t;
}
function dotTex() {
  const t = canvasTex(64, 64, (x, w, h) => { x.fillStyle = '#3a3f46'; x.fillRect(0, 0, w, h); x.fillStyle = '#1e2126'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.beginPath(); x.arc(8 + i * 16 + (j % 2) * 8, 8 + j * 16, 3.2, 0, 7); x.fill(); } }, true);
  t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(4, 4); return t;
}
function spiralTex() {
  const t = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#22262c'; x.fillRect(0, 0, w, h);
    /* uv of the spinner: u = x*3 (axial), v = phi*r*3 -> draw a band that reads as a spiral on the cone */
    x.strokeStyle = '#f4f1ea'; x.lineWidth = 18; x.lineCap = 'round';
    x.beginPath(); for (let i = 0; i <= 60; i++) { const k = i / 60; x.lineTo(k * w, ((k * 1.5) % 1) * h); if (((k * 1.5) % 1) > .97) { x.stroke(); x.beginPath(); } } x.stroke();
  }, true);
  return t;
}

/* ---------- materials (§4.7) ---------- */
const MATDEF = {
  paint: { c: '#e9e6df', m: 0, r: .42, phys: 1, cc: .6, ccr: .25 },
  paintSatin: { c: '#e9e6df', m: 0, r: .55, phys: 1, cc: .3, ccr: .4 },
  alu: { c: '#dfe3e8', m: 1, r: .12, env: 1.0 },
  ti: { c: '#8f969e', m: 1, r: .34, env: 1.1 },
  steel: { c: '#7c838b', m: 1, r: .40 },
  nickel: { c: '#6e6a66', m: 1, r: .48 },
  nickelT: { c: '#ffffff', m: 1, r: .48, vc: 1 },
  linerGas: { c: '#2a2e34', m: 0, r: .85, map: 'dots' },
  composite: { c: '#ffffff', m: 0, r: .5, map: 'spiral' },
  liner: { c: '#3a2a22', m: .6, r: .6, e: '#ff5a1f', ek: 2.6 },
  cold: { c: '#3c6ea8', m: 0, r: .6 }, amber: { c: '#c9963a', m: 0, r: .6 }, red: { c: '#c4472b', m: 0, r: .6 },
  fadec: { c: '#1d2126', m: .3, r: .55 },
  bolt: { c: '#b9bec5', m: 1, r: .25 },
  groove: { c: '#5d6066', m: 0, r: .6 },
  harness: { c: '#2b3036', m: .2, r: .5 },
  status: { c: '#123322', m: 0, r: .4, e: '#6cffb0', ek: 1.6 },
  fan: { c: '#ffffff', m: 1, r: .34, vc: 1, env: 1.1 },
  bladeC: { c: '#8f969e', m: 1, r: .36 },
  bladeS: { c: '#7c838b', m: 1, r: .42 },
  hpt: { c: '#6e6a66', m: 1, r: .45, e: '#ff3d00', ek: .9 },
  lpt: { c: '#6e6a66', m: 1, r: .48, e: '#ff3d00', ek: .18 },
  dmetal: { c: '#aab1b9', m: 1, r: .3 },
  dhole: { c: '#15110f', m: 0, r: .9 }
};
const TEX = {};
const matCache = new Map();
function makeMat(key, part, role, heatT, spool, grp) {
  const ck = [key, part, role, spool || '', heatT == null ? '' : Math.round(heatT * 3), grp || ''].join('|');
  if (matCache.has(ck)) return matCache.get(ck);
  const d = MATDEF[key];
  const P = { color: col(d.c), metalness: d.m, roughness: d.r, side: T3.FrontSide };
  const m = d.phys ? new T3.MeshPhysicalMaterial(Object.assign(P, { clearcoat: d.cc, clearcoatRoughness: d.ccr })) : new T3.MeshStandardMaterial(P);
  if (d.vc) m.vertexColors = true;
  if (d.map === 'dots') { TEX.dots = TEX.dots || dotTex(); m.map = TEX.dots; m.roughnessMap = TEX.dots; }
  if (d.map === 'spiral') { TEX.spiral = TEX.spiral || spiralTex(); m.map = TEX.spiral; }
  m.envMapIntensity = (d.env || 0.9);
  const rec = { m, key, part, role, grp: grp || null, spool: spool || null, base: m.color.clone(), baseM: d.m, baseR: d.r, env: m.envMapIntensity, e: d.e ? col(d.e) : null, ek: d.ek || 0, heatT: heatT == null ? .1 : heatT, k: { dim: 1, heat: 0, hov: 0, tint: 0, fade: 1 } };
  m.userData.rec = rec;
  E.mats.push(rec); matCache.set(ck, m);
  return m;
}
const heatTint = x => { const a = col('#6e6a66'), b = col('#8a6a4c'), c = col('#5b5f7a'); const t = clamp((x - 1.0) / 2.3, 0, 1); return t < .5 ? a.lerp(b, t * 2) : b.lerp(c, (t - .5) * 2); };

/* ---------- blades ---------- */
function bladeGeo(arr, withLead) {
  const g = new T3.BufferGeometry();
  g.setAttribute('position', new T3.Float32BufferAttribute(arr.pos, 3));
  g.setIndex(arr.idx);
  if (withLead) {
    const tiC = col('#8f969e'), le = col('#c9ced4'); const c = [];
    arr.lead.forEach(v => { const k = v ? le : tiC; c.push(k.r, k.g, k.b); });
    g.setAttribute('color', new T3.Float32BufferAttribute(c, 3));
  }
  g.computeVertexNormals(); g.computeBoundingSphere();
  return g;
}
function unitFamGeo(fam, tier) { const F = FAM[fam]; return bladeGeo(loftBlade(F, tier.J, tier.n, { rootCap: false }), false); }

/* ---------- the build ---------- */
async function buildEngine(tierName, chunked) {
  const tier = TIERS[tierName];
  const wait = chunked ? nextFrame : async () => {};
  const root = new T3.Group(); root.name = 'engine';
  E.root = root; E.groups = {}; E.spinNodes = { LP: [], HP: [] }; E.mats = []; matCache.clear(); E.proxies = []; E.blades = []; E.fx = {}; E.tierName = tierName; E.tier = tier;
  GROUPS.forEach(g => { const o = new T3.Group(); o.name = g; o.userData.dx = EXPLODE[g]; root.add(o); E.groups[g] = o; o.userData.static = new T3.Group(); o.add(o.userData.static); });
  const spinNode = (g, sp) => { const G = E.groups[g]; const k = 'spin' + sp; if (!G.userData[k]) { const n = new T3.Group(); n.userData.spool = sp; G.add(n); G.userData[k] = n; E.spinNodes[sp].push(n); } return G.userData[k]; };
  const bins = new Map();
  const toBin = (node, part, role, geo, mats) => { const k = node.uuid + '|' + part + '|' + role; if (!bins.has(k)) bins.set(k, { node, part, role, items: [] }); bins.get(k).items.push({ geo, mats }); };
  /* heat-view colours of the casings: read once from the take-off point */
  const kn = PH.ref.view.coreKnots, out0 = PH.ref.view.outsideC;
  const PART_T = { inlet: out0, fan: PH.ref.view.stops[1].T, compressor: (kn[2] + kn[3]) / 2, combustor: kn[5], turbine: (kn[6] + kn[8]) / 2, nozzle: kn[9], shafts: (kn[3] + kn[8]) / 2, control: out0 };
  const shellHeat = s => tOfT(s.bypass && s.part !== 'compressor' ? PART_T.fan : PART_T[s.part]);

  /* shells and rotor bodies */
  const shells = SHELLS.slice();
  if (tier.details) {
    FLANGES.forEach(([x, g, p], i) => { const r = radiusAt('coreOuter', x) + .05; shells.push({ id: 'flange' + i, grp: g, part: p, loop: rectLoop(x - .025, x + .025, r - .005, r + .03), wedge: 'inner', mat: p === 'compressor' ? 'steel' : 'nickel', cut: p === 'compressor' ? 'amber' : 'red', role: 'static', x0: x - .025, x1: x + .025 }); });
    [[-4.25, 'cowlOut', 'fan', 'gCowls', 'outer'], [-2.2, 'cowlOut', 'fan', 'gCowls', 'outer'], [0.6 - .03, 'coreCowlOut', 'combustor', 'gCowls', 'outer']].forEach(([x, ln, p, g, w], i) => { const xx = i === 0 ? x + .03 : x; const r = radiusAt(ln, xx); shells.push({ id: 'groove' + i, grp: g, part: p, loop: rectLoop(xx - .01, xx + .01, r - .012, r + .0025), wedge: w, mat: i < 2 ? 'paint' : 'paintSatin', cut: i < 2 ? 'cold' : 'red', role: 'static', x0: xx - .01, x1: xx + .01 }); });
  }
  let count = 0;
  for (const s of shells) {
    const w = WEDGE[s.wedge];
    const loop = { pts: simplifyClosed(s.loop.pts, 0.0015), tags: null };
    /* keep tags aligned after simplification: recompute by matching points */
    loop.tags = loop.pts.map((p, i) => { const k = s.loop.pts.findIndex(q => q[0] === p[0] && q[1] === p[1]); return k >= 0 ? (s.loop.tags || [])[k] || 'a' : 'a'; });
    const cfn = s.tint ? heatTint : null;
    const geo = revolveSolid(loop, w[0], w[1], tier.segs, { gasTag: s.gas ? 'a' : null, colorFn: cfn });
    const ht = shellHeat(s);
    /* the bin role (cowls fade in the teardown, F1) */
    const role = s.role === 'rotor' ? 'rotor' : s.role === 'bearing' ? 'bearing' : (s.grp === 'gCowls' ? 'cowl' : 'static');
    const surf = makeMat(s.tint ? 'nickelT' : s.mat, s.part, role, ht, s.spool, s.grp);
    const cut = s.cut === 'liner' ? surf : s.cut ? makeMat(s.cut, s.part, role === 'rotor' ? 'static' : role, ht, null, s.grp) : surf;
    const gas = s.gas ? makeMat('linerGas', s.part, role === 'rotor' ? 'static' : role, ht, null, s.grp) : surf;
    const node = s.spool ? spinNode(s.grp, s.spool) : E.groups[s.grp].userData.static;
    toBin(node, s.part, role, geo, [surf, cut, gas]);
    if (chunked && ++count % 6 === 0) await wait();
  }
  bins.forEach(b => {
    const { geo, mats } = mergeByMaterial(b.items);
    const mesh = new T3.Mesh(geo, mats);
    mesh.userData = { part: b.part, role: b.role, grp: b.node.parent && b.node.parent.name }; mesh.name = b.part + ':' + b.role;
    b.node.add(mesh);
  });
  await wait();

  /* blades */
  const famGeo = {};
  ['compR', 'compS', 'turbR', 'turbV', 'strut'].forEach(f => famGeo[f] = unitFamGeo(f, tier));
  const fanG = bladeGeo(loftBlade(FANP, tier.fJ, tier.fn, { wrap: true, x: FAN_X }), true);
  const ogvG = bladeGeo(loftBlade(Object.assign({}, OGVP, { radius: (() => { const q = ogvRadii(); return [q.hub - .005, (q.hub + q.tip) / 2, q.tip]; })() }), tier.J, tier.n, { wrap: true, x: OGV_X }), false);
  const M4 = new T3.Matrix4(), R4 = new T3.Matrix4(), T4 = new T3.Matrix4(), S4 = new T3.Matrix4();
  const meshDefs = [
    { key: 'fan', grp: 'gFan', spool: 'LP', part: 'fan', geo: fanG, mat: 'fan', list: () => { const o = []; for (let i = 0; i < FAN_N; i++) o.push({ phi: 360 * i / FAN_N, full: 1 }); return o; } },
    { key: 'boostR', grp: 'gBooster', spool: 'LP', part: 'compressor', fam: 'compR', mat: 'bladeC' },
    { key: 'hpcR', grp: 'gHPC', spool: 'HP', part: 'compressor', fam: 'compR', mat: 'bladeC' },
    { key: 'hptR', grp: 'gHPT', spool: 'HP', part: 'turbine', fam: 'turbR', mat: 'hpt' },
    { key: 'lptR', grp: 'gLPT', spool: 'LP', part: 'turbine', fam: 'turbR', mat: 'lpt' },
    { key: 'compS', grp: 'gBooster', part: 'compressor', fam: 'compS', mat: 'bladeS', rows: r => r.mesh === 'compS' && r.grp === 'gBooster' },
    { key: 'compS', grp: 'gHPC', part: 'compressor', fam: 'compS', mat: 'bladeS', rows: r => r.mesh === 'compS' && r.grp === 'gHPC' },
    { key: 'turbV', grp: 'gHPT', part: 'turbine', fam: 'turbV', mat: 'hpt', rows: r => r.mesh === 'turbV' && r.grp === 'gHPT' },
    { key: 'turbV', grp: 'gLPT', part: 'turbine', fam: 'turbV', mat: 'lpt', rows: r => r.mesh === 'turbV' && r.grp === 'gLPT' },
    { key: 'strut', grp: 'gNozzle', part: 'nozzle', fam: 'strut', mat: 'bladeS' },
    { key: 'ogv', grp: 'gNacelle', part: 'fan', geo: ogvG, mat: 'bladeS', list: () => staticPhis(OGV_N, tier.half).map(phi => ({ phi, full: 1, x: 0 })) }
  ];
  for (const md of meshDefs) {
    const inst = [];
    if (md.list) md.list().forEach(o => inst.push({ phi: o.phi, row: null, full: 1, t: tOfT(md.part === 'fan' ? bypassTempAt(0, 1) : PH.ref.view.outsideC) }));
    else ROWS.filter(md.rows || (r => r.mesh === md.key)).forEach(r => {
      const q = rowRadii(r); const phis = r.rotor ? Array.from({ length: r.count }, (_, i) => 360 * i / r.count) : staticPhis(r.count, tier.half);
      phis.forEach(phi => inst.push({ phi, row: r, q }));
    });
    const geo = md.geo || famGeo[md.fam];
    const mat = makeMat(md.mat, md.part, md.spool ? 'rotor' : 'static', md.part === 'fan' ? tOfT(30) : tOfT(coreTempAt(0, 1)), md.spool, md.grp);
    const im = new T3.InstancedMesh(geo, mat, inst.length);
    const white = new T3.Color(1, 1, 1);
    inst.forEach((o, i) => {
      R4.makeRotationX(o.phi * DEG);
      if (o.row) { T4.makeTranslation(o.row.x, o.q.hub, 0); S4.makeScale(o.row.chord, o.q.tip - o.q.hub, o.row.chord); M4.copy(R4).multiply(T4).multiply(S4); }
      else M4.copy(R4);
      im.setMatrixAt(i, M4); im.setColorAt(i, white);
    });
    im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.userData = { part: md.part, role: md.spool ? 'rotor' : 'stator', blade: md.key, grp: md.grp, inst, metal: mat };
    if (md.key === 'compS' && md.grp === 'gHPC') E.vsv = im;
    im.name = 'blades:' + md.key + ':' + md.grp;
    im.frustumCulled = false;
    (md.spool ? spinNode(md.grp, md.spool) : E.groups[md.grp].userData.static).add(im);
    E.blades.push(im);
    if (chunked) await wait();
  }

  /* bearings: balls, and rollers (the same sphere stretched 1.7x along the axis) */
  {
    const g = new T3.SphereGeometry(.022, tier.details ? 8 : 6, tier.details ? 6 : 4);
    const im = new T3.InstancedMesh(g, makeMat('bolt', 'shafts', 'bearing', null, null, 'gShaft'), BEARINGS.length * 14);
    let k = 0; BEARINGS.forEach(([x, r, ty]) => { for (let i = 0; i < 14; i++) { const ph = 2 * Math.PI * i / 14; M4.makeTranslation(x, (r - .022) * Math.cos(ph), (r - .022) * Math.sin(ph)); if (ty === 'roller') M4.multiply(S4.makeScale(1.7, 1, 1)); im.setMatrixAt(k++, M4); } });
    im.userData = { part: 'shafts', role: 'bearing' }; im.name = 'balls'; im.frustumCulled = false;
    E.groups.gShaft.userData.static.add(im);
  }
  /* bolts on the flanges, fuel nozzles */
  if (tier.details) {
    const byG = {};
    FLANGES.forEach(([x, g, p]) => { (byG[g] = byG[g] || { p, xs: [] }).xs.push(x); });
    const bg = new T3.CylinderGeometry(.012, .012, .012, 6); bg.rotateZ(Math.PI / 2); bg.clearGroups();
    Object.entries(byG).forEach(([g, o]) => {
      const list = []; o.xs.forEach(x => { const r = radiusAt('coreOuter', x) + .05 + .0125; for (let i = 0; i < 40; i++) { const ph = 105 + 255 * (i + .5) / 40; list.push([x - .025 - .006, r, ph]); } });
      const im = new T3.InstancedMesh(bg, makeMat('bolt', o.p, 'static', null, null, g), list.length);
      list.forEach(([x, r, ph], i) => { M4.makeRotationX(ph * DEG).multiply(T4.makeTranslation(x, r, 0)); im.setMatrixAt(i, M4); });
      im.userData = { part: o.p, role: 'static' }; im.name = 'bolts:' + g; im.frustumCulled = false;
      E.groups[g].userData.static.add(im);
    });
  }
  {
    const fg = new T3.CylinderGeometry(.018, .018, 1, 10); fg.clearGroups(); /* unit length along Y, scaled per nozzle */
    const a = [0.045, 1.05], b = [0.155, 0.745]; const len = Math.hypot(b[0] - a[0], b[1] - a[1]); const ang = Math.atan2(b[0] - a[0], a[1] - b[1]);
    const phis = [0]; for (let i = 0; i < FUEL_N - 1; i++) phis.push(105 + 255 * (i + .5) / (FUEL_N - 1));
    const im = new T3.InstancedMesh(fg, makeMat('bolt', 'combustor', 'static', null, null, 'gComb'), phis.length);
    phis.forEach((ph, i) => {
      M4.makeRotationX(ph * DEG).multiply(T4.makeTranslation((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0)).multiply(R4.makeRotationZ(ang)).multiply(S4.makeScale(1, len, 1));
      im.setMatrixAt(i, M4);
    });
    im.userData = { part: 'combustor', role: 'static' }; im.name = 'fuelNozzles'; im.frustumCulled = false;
    E.groups.gComb.userData.static.add(im);
    E.fuelPhis = phis;
  }
  await wait();

  /* FADEC and harness (part control) */
  {
    const ph = 128 * DEG, n = new T3.Vector3(0, Math.cos(ph), Math.sin(ph)), t = new T3.Vector3(0, Math.sin(ph), -Math.cos(ph)), X = new T3.Vector3(1, 0, 0);
    const sh = new T3.Shape(); const w = .62 / 2 - .03, h = .46 / 2 - .03, rr = .04;
    sh.moveTo(-w + rr, -h); sh.lineTo(w - rr, -h); sh.quadraticCurveTo(w, -h, w, -h + rr); sh.lineTo(w, h - rr); sh.quadraticCurveTo(w, h, w - rr, h); sh.lineTo(-w + rr, h); sh.quadraticCurveTo(-w, h, -w, h - rr); sh.lineTo(-w, -h + rr); sh.quadraticCurveTo(-w, -h, -w + rr, -h);
    const bg = new T3.ExtrudeGeometry(sh, { depth: .16 - .06, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 2, curveSegments: 4 });
    bg.translate(0, 0, .03); bg.clearGroups();
    const basis = new T3.Matrix4().makeBasis(X, t, n);
    const box = new T3.Mesh(bg, makeMat('fadec', 'control', 'static', null, null, 'gCtl'));
    box.applyMatrix4(basis); box.position.set(-2.6, 0, 0).addScaledVector(n, 2.05);
    box.userData = { part: 'control', role: 'static' }; box.name = 'fadec';
    const node = E.groups.gCtl.userData.static; node.add(box);
    const light = new T3.Mesh(new T3.SphereGeometry(.03, 12, 8), makeMat('status', 'control', 'static', null, null, 'gCtl'));
    light.position.set(-2.42, 0, 0).addScaledVector(n, 2.05 + .165).addScaledVector(t, .14); light.userData = { part: 'control', role: 'static' }; node.add(light);
    E.fx.status = light;
    const cgs = [-.15, -.05, .05, .15].map(o => { const g = new T3.CylinderGeometry(.025, .025, .07, 10); g.rotateZ(Math.PI / 2); const p = new T3.Vector3(-2.6 + .31 + .03, 0, 0).addScaledVector(n, 2.05 + .08).addScaledVector(t, o); g.translate(p.x, p.y, p.z); return g; });
    const box2 = bg.clone(); box2.applyMatrix4(basis); box2.translate(-2.6 + n.x * 2.05, n.y * 2.05, n.z * 2.05);
    box.geometry = concatGeos([box2].concat(cgs)); box.position.set(0, 0, 0); box.rotation.set(0, 0, 0); box.scale.set(1, 1, 1); box.updateMatrix();
    const hm = makeMat('harness', 'control', 'static', null, null, 'gCtl');
    const tgs = [-.05, .05].map(o => {
      const pt = (x, r, off) => { const phx = ph + (off || 0); return new T3.Vector3(x, r * Math.cos(phx), r * Math.sin(phx)); };
      const dphi = o / 2.1;
      const pts = [pt(-2.255, 2.13, dphi), pt(-2.17, 2.12, dphi), pt(-2.12, 2.075, dphi), pt(-2.0, 2.06 + .014, dphi), pt(-1.9, 2.05, dphi), pt(-1.88, 1.6, dphi), pt(-1.88, 1.24 + .02, dphi), pt(-1.78, 1.25 + .02, dphi)];
      return new T3.TubeGeometry(new T3.CatmullRomCurve3(pts), tier.details ? 48 : 24, .014, 6, false);
    });
    const tm = new T3.Mesh(concatGeos(tgs), hm); tm.userData = { part: 'control', role: 'static' }; tm.name = 'harness'; node.add(tm);
    E.fx.harness = hm;
  }
  await wait();
  E.detail = []; E.vbv = null; E.vsvRings = null; E.vsvDelta = 0;
  if (tier.details) buildDetail(tier, spinNode);
  buildEffects(tier);
  buildProxies();
  /* each teardown part's box, in the engine's own frame, with nothing moved */
  E.xbox = {};
  root.updateMatrixWorld(true);
  XPARTS.forEach(p => { const b = new T3.Box3(); p.grps.forEach(g => b.union(meshBox(E.groups[g], true))); E.xbox[p.id] = b; });
  /* the control unit is the box itself, not the harness that runs from it along the case */
  { const px = E.proxies.find(q => q.userData.xpart === 'control'); if (px) E.xbox.control = new T3.Box3().setFromObject(px); }
  E.built = true;
  return root;
}

/* ---------- engineering detail layer (A4): one merged mesh per part, one material each ---------- */
function buildDetail(tier, spinNode) {
  const segs = Math.max(24, Math.round(tier.segs * .5));
  const rc = x => radiusAt('coreOuter', x) + .05;
  const R4 = new T3.Matrix4(), T4 = new T3.Matrix4(), M4 = new T3.Matrix4(), S4 = new T3.Matrix4();
  const ring = (x0, x1, r0, r1, p0, p1, sg) => revolveSolid(rectLoop(x0, x1, r0, r1), p0, p1, sg || segs);
  /* cylinder along x */
  const cylX = (r, x0, x1, rr, ph) => { const g = new T3.CylinderGeometry(r, r, x1 - x0, 12, 1); g.rotateZ(Math.PI / 2); g.translate((x0 + x1) / 2, rr, 0); g.rotateX(ph * DEG); return g; };
  /* cylinder along the radius */
  const cylR = (r, r0, r1, x, ph) => { const g = new T3.CylinderGeometry(r, r, r1 - r0, 10, 1); g.translate(x, (r0 + r1) / 2, 0); g.rotateX(ph * DEG); return g; };
  const box = (w, h, d, x, rr, ph) => { const g = new T3.BoxGeometry(w, h, d); g.translate(x, rr, 0); g.rotateX(ph * DEG); return g; };
  const add = (name, grp, part, geos, node, mat) => {
    const m = new T3.Mesh(concatGeos(geos), makeMat(mat || 'dmetal', part, 'detail', null, null, grp));
    m.name = 'detail:' + name; m.userData = { part, role: 'detail', grp, detail: name }; m.visible = false;
    (node || E.groups[grp].userData.static).add(m); E.detail.push(m); return m;
  };
  /* D1 variable stator vanes: unison rings and levers (the vanes themselves turn in the existing instances) */
  {
    const gs = [];
    ROWS.filter(r => r.vsv != null).forEach(r => {
      const x = r.x, c = rc(x);
      gs.push(ring(x + .023, x + .047, c + .085, c + .105, 105, 360));
      staticPhis(r.count, tier.half).forEach(ph => { if (ph < 106) return; gs.push(box(.035, .008, .012, x + .0175, c + .09, ph)); gs.push(box(.01, .095, .01, x, c + .045, ph)); });
    });
    E.vsvRings = add('vsvRings', 'gHPC', 'compressor', gs);
  }
  /* D2 variable bleed valve doors: hinged on the front edge */
  {
    const g = new T3.BoxGeometry(.15, .012, .13); g.translate(.075, 0, 0);
    const im = new T3.InstancedMesh(g, makeMat('dmetal', 'compressor', 'detail', null, null, 'gBooster'), 10);
    im.name = 'detail:vbv'; im.userData = { part: 'compressor', role: 'detail', grp: 'gBooster', detail: 'vbv' }; im.visible = false; im.frustumCulled = false;
    E.groups.gBooster.userData.static.add(im); E.detail.push(im); E.vbv = im; setVBV(0);
  }
  /* D3 bleed offtake manifold, stubs, VSV actuator */
  add('hpcDetail', 'gHPC', 'compressor', [ring(-.97, -.93, rc(-.95) + .10, rc(-.95) + .14, 105, 360), cylR(.02, rc(-.95), rc(-.95) + .10, -.95, 118), cylR(.02, rc(-.95), rc(-.95) + .10, -.95, 240), cylX(.03, -1.75, -1.25, rc(-1.5) + .14, 112), cylR(.012, rc(-1.5), rc(-1.5) + .14, -1.5, 112)]);
  /* D4 accessory gearbox with starter, generator, fuel pump and its drive */
  add('agb', 'gCtl', 'control', [revolveSolid(rectLoop(-3.50, -3.02, 2.055, 2.21), 137, 149.5, Math.max(48, tier.segs)), cylX(.055, -3.02, -2.82, 2.13, 140), cylX(.07, -3.02, -2.76, 2.13, 146.5), cylX(.05, -3.66, -3.50, 2.13, 143), cylR(.018, 1.16, 2.06, -1.98, 143), cylX(.02, -3.02, -1.98, 2.10, 143)]);
  /* D5 labyrinth seals beside each bearing */
  {
    const gs = [];
    BEARINGS.forEach(([xb, r]) => [-1, 1].forEach(sg => [0, 1, 2].forEach(j => { const xc = xb + sg * (.05 + .012 * j); gs.push(ring(xc - .003, xc + .003, r + .05, r + .08, 0, 360, 16)); })));
    add('shaftDetail', 'gShaft', 'shafts', gs);
  }
  /* D6 fuel manifold and igniters */
  add('combDetail', 'gComb', 'combustor', [ring(.01, .05, 1.06, 1.10, 105, 360), cylR(.02, .92, 1.08, .30, 120), cylR(.02, .92, 1.08, .30, 250)]);
  /* D7 film-cooling holes on the first HP turbine vanes and blades */
  {
    const oct = new T3.OctahedronGeometry(.006, 0);
    const nh = tier.holes || 4;
    const holes = (fam, row, phis, grp, node) => {
      const F = FAM[fam], q = rowRadii(row), h = q.tip - q.hub, mats = [];
      phis.forEach(ph => {
        R4.makeRotationX(ph * DEG); T4.makeTranslation(row.x, q.hub, 0); S4.makeScale(row.chord, h, row.chord); M4.copy(R4).multiply(T4).multiply(S4);
        [.04, .22].forEach(u => { for (let i = 0; i < nh; i++) {
          const s = .15 + .70 * i / (nh - 1), sec = section(1, quad3(...F.stagger, s), quad3(...F.camber, s), quad3(...F.tc, s), 16);
          let k = 0; while (k < sec.n && sec.u[k + 1] <= u) k++; const a = sec.loop[k], b = sec.loop[Math.min(sec.n, k + 1)], t = clamp((u - sec.u[k]) / Math.max(1e-6, sec.u[Math.min(sec.n, k + 1)] - sec.u[k]), 0, 1);
          const v = new T3.Vector3(lerp(a[0], b[0], t), s, lerp(a[1], b[1], t)).applyMatrix4(M4);
          mats.push(new T3.Matrix4().makeTranslation(v.x, v.y, v.z));
        } });
      });
      const im = new T3.InstancedMesh(oct, makeMat('dhole', 'turbine', 'detail', null, null, grp), mats.length);
      mats.forEach((m, i) => im.setMatrixAt(i, m));
      im.name = 'detail:holes'; im.userData = { part: 'turbine', role: 'detail', grp, detail: 'holes' }; im.visible = false; im.frustumCulled = false;
      node.add(im); E.detail.push(im);
    };
    const v1 = ROWS.find(r => r.grp === 'gHPT' && !r.rotor), b1 = ROWS.find(r => r.grp === 'gHPT' && r.rotor);
    holes('turbV', v1, staticPhis(v1.count, tier.half), 'gHPT', E.groups.gHPT.userData.static);
    holes('turbR', b1, Array.from({ length: b1.count }, (_, i) => 360 * i / b1.count), 'gHPT', spinNode('gHPT', 'HP'));
  }
  /* D8 thrust reverser cascades, in the step between the cowl cut and the case cut */
  {
    const gs = []; for (let i = 0; i < 8; i++) gs.push(revolveSolid(rectLoop(-1.45 + .085 * i, -1.41 + .085 * i, 2.035, 2.085), 106, 150, 48));
    gs.push(revolveSolid(rectLoop(-1.45, -0.80, 2.030, 2.038), 106, 150, 48));
    add('cascade', 'gCowls', 'fan', gs);
  }
}
/* bleed doors: open 40 degrees below 30% thrust, shut above 60% */
function setVBV(th) {
  const im = E.vbv; if (!im) return;
  const a = 40 * DEG * (1 - smooth(clamp((th - .3) / .3, 0, 1)));
  const M = new T3.Matrix4(), R = new T3.Matrix4(), T = new T3.Matrix4(), Z = new T3.Matrix4();
  const r = radiusAt('coreOuter', -2.14) + .05 + .006;
  for (let i = 0; i < 10; i++) { const ph = 105 + 255 * (i + .5) / 10; M.copy(R.makeRotationX(ph * DEG)).multiply(T.makeTranslation(-2.14 - .075, r, 0)).multiply(Z.makeRotationZ(a)); im.setMatrixAt(i, M); }
  im.instanceMatrix.needsUpdate = true; E.vbvA = a;
}
/* variable stator vanes: closed at idle, open by about 80% thrust (D1) */
const VSV_K = [1, .8, .6, .4];
function setVSV(th, on) {
  const im = E.vsv; if (!im) return;
  const d = on ? -28 * DEG * (1 - smooth(clamp((th - .05) / .75, 0, 1))) : 0;
  if (Math.abs(d - (E.vsvDelta || 0)) < .002 && E.vsvSet) return;
  E.vsvDelta = d; E.vsvSet = true;
  const M = new T3.Matrix4(), R = new T3.Matrix4(), T = new T3.Matrix4(), Y = new T3.Matrix4(), Sc = new T3.Matrix4();
  im.userData.inst.forEach((o, i) => { if (!o.row || o.row.vsv == null) return; M.copy(R.makeRotationX(o.phi * DEG)).multiply(T.makeTranslation(o.row.x, o.q.hub, 0)).multiply(Y.makeRotationY(d * VSV_K[o.row.vsv])).multiply(Sc.makeScale(o.row.chord, o.q.tip - o.q.hub, o.row.chord)); im.setMatrixAt(i, M); });
  im.instanceMatrix.needsUpdate = true;
  if (E.vsvRings) E.vsvRings.rotation.x = d * .12;
}

/* ---------- effects: ribbons, breath, flame, plume, backdrop, floor ---------- */
const GLSL_RAMP = `
vec3 rampC(float t){t=clamp(t,0.,1.);
 vec3 c0=vec3(0.0513,0.3325,1.0),c1=vec3(0.2747,0.6308,1.0),c2=vec3(1.0,0.6939,0.3515),c3=vec3(1.0,0.3231,0.0452),c4=vec3(1.0,0.0782,0.0),c5=vec3(1.0,0.8796,0.6724);
 if(t<0.15)return mix(c0,c1,t/0.15);
 if(t<0.37)return mix(c1,c2,(t-0.15)/0.22);
 if(t<0.60)return mix(c2,c3,(t-0.37)/0.23);
 if(t<0.82)return mix(c3,c4,(t-0.60)/0.22);
 return mix(c4,c5,(t-0.82)/0.18);}
`;
/* gas temperatures along the core (ten knots) and the bypass (three), written from the solved point (physics.md 2.2) */
const GLSL_KNOTS = `uniform float uKn[10];uniform float uBy[3];
float coreT(float x){
 float T=uKn[9];
 if(x<=${CORE_X[0].toFixed(2)})T=uKn[0];
${CORE_X.slice(1).map((x, i) => ` else if(x<=${x.toFixed(2)})T=mix(uKn[${i}],uKn[${i + 1}],(x-(${CORE_X[i].toFixed(2)}))/${(x - CORE_X[i]).toFixed(2)});`).join('\n')}
 return clamp((T-15.)/1585.,0.,1.);}
float bypT(float x){
 float T=uBy[2];
 if(x<=${BY_X[0].toFixed(2)})T=uBy[0];
 else if(x<=${BY_X[1].toFixed(2)})T=mix(uBy[0],uBy[1],(x-(${BY_X[0].toFixed(2)}))/${(BY_X[1] - BY_X[0]).toFixed(2)});
 else if(x<=${BY_X[2].toFixed(2)})T=uBy[1];
 else if(x<=${BY_X[3].toFixed(2)})T=mix(uBy[1],uBy[2],(x-(${BY_X[2].toFixed(2)}))/${(BY_X[3] - BY_X[2]).toFixed(2)});
 return clamp((T-15.)/1585.,0.,1.);}
`;
function rampLinear(t) { const c = rampRGB(t); const k = new T3.Color(`rgb(${c.map(Math.round)})`); return k; }
const U = { time: { value: 0 }, th: { value: 1 }, glow: { value: 1 }, reveal: { value: 1 }, fx: { value: 1 },
  kn: { value: [15, 15, 15, 15, 15, 15, 15, 15, 15, 15] }, by: { value: [15, 15, 15] }, phIn: { value: 0 }, phBy: { value: 0 }, phCo: { value: 0 }, flameT: { value: 1 } };
function buildEffects(tier) {
  const fx = E.fx;
  /* ribbons */
  {
    const NR = tier.ribbons, NP = 72;
    const pos = [], aU = [], aSeed = [], aX = [], aCore = [], aSide = [], idx = [];
    let rnd = 12345; const rand = () => (rnd = (rnd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < NR; i++) {
      const core = i >= Math.round(NR * .6);
      const fs = core ? [.3, .5, .7] : [.2, .4, .6, .8];
      const f = fs[i % fs.length] + (rand() - .5) * .08;
      const inOpen = rand() < .65;
      const phi0 = inOpen ? (core ? lerp(6, 99, rand()) : lerp(6, 144, rand())) : lerp(core ? 105 : 150, 360, rand());
      const seed = rand(), w = core ? .014 : .022;
      const base = pos.length / 3;
      const P = [];
      for (let k = 0; k < NP; k++) {
        const x = lerp(-6.4, 7.0, k / (NP - 1));
        let ph = phi0;
        if (core) ph += 10 * clamp((x + 2.98) / 2.83, 0, 1) + 10 * clamp((x - 1.0) / 1.7, 0, 1);
        const r = ribbonR(x, core, f);
        P.push(new T3.Vector3(x, r * Math.cos(ph * DEG), r * Math.sin(ph * DEG)));
      }
      for (let k = 0; k < NP; k++) {
        const p = P[k], a = P[Math.max(0, k - 1)], b = P[Math.min(NP - 1, k + 1)];
        const tan = b.clone().sub(a).normalize(); const rad = new T3.Vector3(0, p.y, p.z).normalize();
        const wv = new T3.Vector3().crossVectors(tan, rad).normalize().multiplyScalar(w / 2);
        [-1, 1].forEach(sd => { pos.push(p.x + wv.x * sd, p.y + wv.y * sd, p.z + wv.z * sd); aU.push(k / (NP - 1)); aSeed.push(seed); aX.push(p.x); aCore.push(core ? 1 : 0); aSide.push(sd); });
        if (k < NP - 1) { const q = base + k * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
      }
    }
    const g = new T3.BufferGeometry();
    g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3));
    g.setAttribute('aU', new T3.Float32BufferAttribute(aU, 1)); g.setAttribute('aSeed', new T3.Float32BufferAttribute(aSeed, 1));
    g.setAttribute('aX', new T3.Float32BufferAttribute(aX, 1)); g.setAttribute('aCore', new T3.Float32BufferAttribute(aCore, 1)); g.setAttribute('aSide', new T3.Float32BufferAttribute(aSide, 1));
    g.setIndex(idx);
    const m = new T3.ShaderMaterial({
      uniforms: { uKn: U.kn, uBy: U.by, uPhIn: U.phIn, uPhBy: U.phBy, uPhCo: U.phCo, uReveal: U.reveal, uHeat: { value: 0 }, uFx: U.fx },
      vertexShader: `attribute float aU;attribute float aSeed;attribute float aX;attribute float aCore;attribute float aSide;
varying float vU;varying float vSeed;varying float vX;varying float vCore;varying float vSide;
void main(){vU=aU;vSeed=aSeed;vX=aX;vCore=aCore;vSide=aSide;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
      fragmentShader: `uniform float uPhIn;uniform float uPhBy;uniform float uPhCo;uniform float uReveal;uniform float uFx;
varying float vU;varying float vSeed;varying float vX;varying float vCore;varying float vSide;
${GLSL_RAMP}${GLSL_KNOTS}
float comet(float p){return smoothstep(0.0,0.85,p)*(1.0-smoothstep(0.92,1.0,p));}
void main(){
 float t=vCore>0.5?coreT(vX):bypT(vX);
 vec3 c=rampC(t);
 float ph=vCore>0.5?(vX>0.6?uPhCo:uPhIn):(vX< -3.5?uPhIn:uPhBy);
 float p=fract(vU*3.0-ph+vSeed);
 float edge=smoothstep(0.0,0.06,vU)*(1.0-smoothstep(0.9,1.0,vU));
 float rev=1.0-smoothstep(uReveal*1.15-0.15,uReveal*1.15,vU);
 float side=1.0-smoothstep(0.55,1.0,abs(vSide));
 float a=comet(p)*edge*0.55*rev*(0.65+0.35*side)*uFx;
 gl_FragColor=vec4(c*a*1.4,a);
 #include <tonemapping_fragment>
 #include <encodings_fragment>
}`,
      transparent: true, depthWrite: false, depthTest: true, blending: T3.AdditiveBlending, side: T3.DoubleSide
    });
    const mesh = new T3.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 5; mesh.name = 'ribbons'; mesh.userData = { fx: 'ribbons' };
    E.root.add(mesh); fx.ribbons = mesh;
  }
  /* breath */
  {
    const g = new T3.PlaneGeometry(4.2, 4.2); g.rotateY(Math.PI / 2);
    const m = new T3.ShaderMaterial({
      uniforms: { uR: { value: new T3.Vector4(0, 1, 0, 0) }, uT: { value: new T3.Vector2(0, 0) }, uA: { value: .5 } },
      vertexShader: `varying vec2 vP;void main(){vP=position.yz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
      fragmentShader: `uniform vec4 uR;uniform vec2 uT;uniform float uA;varying vec2 vP;
${GLSL_RAMP}
float ring(float r,float a,float b){return smoothstep(a-0.02,a,r)*(1.0-smoothstep(b,b+0.02,r));}
void main(){float r=length(vP);
 float a1=ring(r,uR.x,uR.y);float a2=uR.w>uR.z?ring(r,uR.z,uR.w):0.0;
 vec3 c=rampC(uT.x)*a1+rampC(uT.y)*a2;float a=max(a1,a2)*uA;
 gl_FragColor=vec4(c*uA*1.2,a);
 #include <tonemapping_fragment>
 #include <encodings_fragment>
}`,
      transparent: true, depthWrite: false, blending: T3.AdditiveBlending, side: T3.DoubleSide
    });
    const mesh = new T3.Mesh(g, m); mesh.renderOrder = 6; mesh.name = 'breath'; mesh.visible = false; mesh.userData = { fx: 'breath' };
    E.root.add(mesh); fx.breath = mesh;
  }
  /* flames */
  {
    const prof = []; for (let i = 0; i <= 12; i++) { const t = i / 12; prof.push(new T3.Vector2(.11 * Math.pow(Math.sin(Math.PI * Math.pow(t, .62)), .9) + (i === 0 || i === 12 ? 0 : .002), .55 * t)); }
    const g = new T3.LatheGeometry(prof, 14); g.rotateZ(-Math.PI / 2);
    const phis = (E.fuelPhis || [0]).slice(0, tier.flames);
    const m = new T3.ShaderMaterial({
      uniforms: { uTime: U.time, uGlow: U.glow, uFx: U.fx, uFT: U.flameT },
      vertexShader: `varying float vL;varying vec3 vN;varying vec3 vV;void main(){vL=position.x/0.55;
 vec4 wp=vec4(position,1.0);
 #ifdef USE_INSTANCING
 wp=instanceMatrix*wp;
 vec3 nn=mat3(instanceMatrix)*normal;
 #else
 vec3 nn=normal;
 #endif
 vec4 mv=modelViewMatrix*wp;vN=normalize(normalMatrix*nn);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
      fragmentShader: `uniform float uTime;uniform float uGlow;uniform float uFx;uniform float uFT;varying float vL;varying vec3 vN;varying vec3 vV;
${GLSL_RAMP}
float h(float n){return fract(sin(n)*43758.5453);}
float vn(float x){float i=floor(x),f=fract(x);return mix(h(i),h(i+1.0),f*f*(3.0-2.0*f));}
void main(){float fr=abs(dot(normalize(vN),normalize(vV)));
 float fl=0.75+0.25*vn(uTime*3.1+vL*4.0)+0.1*vn(uTime*7.3);
 vec3 core=rampC(uFT),mid=vec3(1.0,0.195,0.024);
 vec3 c=mix(mid,core,pow(fr,2.0)*(1.0-vL*0.7));
 float a=pow(fr,1.5)*(1.0-smoothstep(0.55,1.0,vL))*smoothstep(0.0,0.08,vL)*fl*uFx;
 float I=2.5*uGlow;
 gl_FragColor=vec4(c*a*I,a);
 #include <tonemapping_fragment>
 #include <encodings_fragment>
}`,
      transparent: true, depthWrite: false, blending: T3.AdditiveBlending
    });
    const im = new T3.InstancedMesh(g, m, phis.length);
    const M4 = new T3.Matrix4(), T4 = new T3.Matrix4();
    phis.forEach((ph, i) => { M4.makeRotationX(ph * DEG).multiply(T4.makeTranslation(0.2, 0.72, 0)); im.setMatrixAt(i, M4); });
    im.frustumCulled = false; im.renderOrder = 4; im.name = 'flames'; im.userData = { fx: 'flame' };
    E.groups.gComb.add(im); fx.flame = im;
  }
  /* plume */
  {
    const mk = (r0, r1, x0, x1, hex, peak, dia) => {
      /* the geometry is 1.2x the take-off length; uX.y sets the visible length from the jet speed (V / 430 m/s) */
      const xg = x0 + (x1 - x0) * 1.2, rg = r0 + (r1 - r0) * 1.2;
      const g = new T3.CylinderGeometry(rg, r0, xg - x0, 48, 1, true); g.rotateZ(-Math.PI / 2); g.translate((x0 + xg) / 2, 0, 0);
      const m = new T3.ShaderMaterial({
        uniforms: { uC: { value: col(hex) }, uA: { value: peak }, uGlow: U.glow, uX: { value: new T3.Vector2(x0, x1) }, uBoost: { value: 1 }, uFx: U.fx, uChoke: { value: 0 }, uD: { value: dia } },
        vertexShader: `varying float vX;varying vec3 vN;varying vec3 vV;void main(){vX=position.x;vec4 mv=modelViewMatrix*vec4(position,1.0);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
        fragmentShader: `uniform vec3 uC;uniform float uA;uniform float uGlow;uniform vec2 uX;uniform float uBoost;uniform float uFx;uniform float uChoke;uniform float uD;varying float vX;varying vec3 vN;varying vec3 vV;
void main(){float t=clamp((vX-uX.x)/(uX.y-uX.x),0.0,1.0);float fr=abs(dot(normalize(vN),normalize(vV)));
 float a=uA*uBoost*uFx*(1.0-t)*(1.0-t)*smoothstep(0.0,0.05,t)*(0.35+0.65*fr);
 float d=vX-uX.x;float sd=exp(-pow((d-uD)/(0.07*uD),2.0))+0.6*exp(-pow((d-2.0*uD)/(0.07*uD),2.0));
 a+=uChoke*uA*uBoost*uFx*1.6*sd*(0.35+0.65*fr);
 gl_FragColor=vec4(uC*a,a);
 #include <tonemapping_fragment>
 #include <encodings_fragment>
}`,
        transparent: true, depthWrite: false, blending: T3.AdditiveBlending, side: T3.DoubleSide
      });
      const mesh = new T3.Mesh(g, m); mesh.renderOrder = 3; mesh.userData = { fx: 'plume', x0, L: x1 - x0 }; return mesh;
    };
    fx.plumeCore = mk(.95, 1.5, 3.3, 8.5, '#ff7a2e', .16, 0.62); fx.plumeBy = mk(1.53, 2.0, 0.6, 6.0, '#3f9cff', .05, 0.42);
    fx.plumeCore.name = 'plumeCore'; fx.plumeBy.name = 'plumeBy';
    E.root.add(fx.plumeCore); E.root.add(fx.plumeBy);
  }
}
function buildStageExtras(scene, tier) {
  /* backdrop: screen-space radial gradient on a big back-side sphere */
  const bm = new T3.ShaderMaterial({
    uniforms: { uC: { value: new T3.Vector2(400, 300) }, uRes: { value: new T3.Vector2(800, 600) }, uG: { value: col('#262d38') }, uS: { value: col('#0c0f14') } },
    vertexShader: `varying vec3 vW;void main(){vW=(modelMatrix*vec4(position,1.0)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader: `uniform vec2 uC;uniform vec2 uRes;uniform vec3 uG;uniform vec3 uS;varying vec3 vW;
void main(){vec2 d=(gl_FragCoord.xy-uC)/uRes.y;float r=length(d*vec2(0.62,1.0));
 vec3 c=mix(uG,uS,smoothstep(0.0,0.62,r));
 float hz=exp(-pow((normalize(vW).y+0.048)*28.0,2.0));c*=1.0+0.06*hz;
 gl_FragColor=vec4(c,1.0);
 #include <tonemapping_fragment>
 #include <encodings_fragment>
}`,
    side: T3.BackSide, depthWrite: false
  });
  const sky = new T3.Mesh(new T3.SphereGeometry(60, 32, 16), bm); sky.name = 'backdrop'; sky.renderOrder = -10; sky.userData = { fx: 'backdrop' };
  scene.add(sky); E.fx.backdrop = sky;
  const ft = canvasTex(1024, 1024, (x, w, h) => {
    const u = w / 30; const cx = w / 2 + (-0.25) * u, cy = h / 2;
    x.save(); x.translate(cx, cy); x.scale(11 / 3.4, 1);
    const gr = x.createRadialGradient(0, 0, 0, 0, 0, 1.7 * u); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(.5, 'rgba(0,0,0,.3)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = gr; x.beginPath(); x.arc(0, 0, 1.7 * u, 0, 7); x.fill(); x.restore();
    if (tier.details) {
      x.strokeStyle = 'rgba(244,241,234,.22)'; x.fillStyle = 'rgba(244,241,234,.22)'; x.lineWidth = 1.5;
      const Y = cy + 2.6 * u; const X = v => w / 2 + v * u;
      x.beginPath(); x.moveTo(X(-5), Y); x.lineTo(X(4.5), Y); x.stroke();
      x.font = '500 20px monospace'; x.textAlign = 'center';
      [[-5, '0'], [-3.5, '2'], [-0.15, '3'], [1.0, '4'], [2.7, '5'], [3.3, '9']].forEach(([v, s]) => { x.beginPath(); x.moveTo(X(v), Y - 8); x.lineTo(X(v), Y + 8); x.stroke(); x.fillText(s, X(v), Y + 30); });
    }
  }, true);
  const floor = new T3.Mesh(new T3.PlaneGeometry(30, 30), new T3.MeshBasicMaterial({ map: ft, transparent: true, depthWrite: false }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -2.9; floor.renderOrder = -5; floor.name = 'floor'; floor.userData = { fx: 'floor' };
  scene.add(floor); E.fx.floor = floor;
}

/* ---------- pick proxies (§4.13) ---------- */
function buildProxies() {
  const pm = new T3.MeshBasicMaterial({ side: T3.DoubleSide, visible: false });
  const add = (part, grp, loop, wedge, opts) => {
    const w = WEDGE[wedge]; const g = revolveSolid(loop, w[0], w[1], 24);
    const m = new T3.Mesh(g, pm); m.visible = false; m.userData = Object.assign({ part, proxy: 1, xpart: XGRP[grp] || null }, opts || {}); m.name = 'proxy:' + part;
    E.groups[grp].add(m); E.proxies.push(m); return m;
  };
  const coreSolid = (x0, x1) => { const s = sliceLine(L.coreOuter, x0, x1).map(p => [p[0], p[1] + .03]); return { pts: [[x0, 0]].concat(s).concat([[x1, 0]]), tags: null }; };
  const SH = id => SHELLS.find(s => s.id === id).loop;
  add('inlet', 'gInlet', { pts: L.lip.map(p => p.slice()) }, 'full');
  /* teardown only: a disc across the inlet's mouth, so a press in the middle of the ring picks the ring */
  add('inlet', 'gInlet', rectLoop(-4.62, -4.58, 0, 1.95), 'full', { xonly: 1 });
  add('inlet', 'gNacelle', SH('fanCaseA'), 'inner');
  add('fan', 'gFan', rectLoop(-3.8, -3.2, 0, 1.99), 'full');
  add('fan', 'gNacelle', SH('fanCaseB'), 'inner');
  add('fan', 'gCowls', SH('ductOuter'), 'inner', { cowl: 1 });
  add('fan', 'gCowls', SH('fanCowl'), 'outer', { cowl: 1 });
  add('compressor', 'gBooster', coreSolid(-2.98, -1.90), 'full');
  add('compressor', 'gHPC', coreSolid(-1.90, -0.15), 'full');
  add('compressor', 'gCowls', SH('coreCowl0'), 'outer', { cowl: 1 });
  add('combustor', 'gComb', coreSolid(-0.15, 1.0), 'full');
  add('combustor', 'gCowls', SH('coreCowl1'), 'outer', { cowl: 1 });
  add('turbine', 'gHPT', coreSolid(1.0, 1.45), 'full');
  add('turbine', 'gLPT', coreSolid(1.45, 2.7), 'full');
  add('turbine', 'gCowls', SH('coreCowl2'), 'outer', { cowl: 1 });
  add('nozzle', 'gNozzle', { pts: axisLoop(L.plug.map(p => [p[0], p[1] + .03])).pts }, 'full');
  add('nozzle', 'gNozzle', SH('coreNozzle'), 'inner');
  add('nozzle', 'gCowls', SH('coreCowl3'), 'outer', { cowl: 1 });
  add('shafts', 'gShaft', rectLoop(-3.6, 2.6, 0, .22), 'full', { low: 1 });
  const ph = 128 * DEG, n = new T3.Vector3(0, Math.cos(ph), Math.sin(ph)), t = new T3.Vector3(0, Math.sin(ph), -Math.cos(ph));
  const bx = new T3.Mesh(new T3.BoxGeometry(.7, .56, .26), pm);
  bx.applyMatrix4(new T3.Matrix4().makeBasis(new T3.Vector3(1, 0, 0), t, n)); bx.position.set(-2.6, 0, 0).addScaledVector(n, 2.13);
  bx.visible = false; bx.userData = { part: 'control', proxy: 1, high: 1, xpart: 'control' }; bx.name = 'proxy:control';
  E.groups.gCtl.add(bx); E.proxies.push(bx);
}
