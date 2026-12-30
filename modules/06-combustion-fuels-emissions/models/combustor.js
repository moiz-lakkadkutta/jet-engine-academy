/*<combustor-model>*/
/* JetCombustor: a procedural annular combustor for three.js r147 (UMD).
   Representative dimensions, not from any real engine. Units: mm in the API, scene scale 1 unit = 100 mm.
   Engine axis +x (flow direction). The cut window is centred on +y (azimuth 0). */
(function (root) {
'use strict';
var VERSION = '1.1.0';
var PROFILE = {
  outerCasing: [[-170, 412], [-120, 412], [-60, 420], '|', [-50, 505], [0, 520], [200, 520], [290, 492], [350, 472]],
  innerCasing: [[-170, 388], [-120, 388], [-60, 380], '|', [-50, 300], [0, 285], [200, 290], [290, 368], [350, 388]],
  outerLiner: [[0, 460], [140, 462], [230, 458], [290, 455]],
  innerLiner: [[0, 340], [140, 338], [230, 378], [290, 405]],
  outerCowl: [[0, 462], [-25, 455], [-48, 428]],
  innerCowl: [[0, 338], [-25, 345], [-48, 372]]
};
var N_INJ = 18, INJ_R = 400, CUT_CASING = 80, CUT_LINER = 40, DIFF_X = -60;
var DEG = Math.PI / 180;
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, k) { return a + (b - a) * k; }
function smooth(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

/* centripetal Catmull-Rom through points, split at '|' corners */
function sampleProfile(pts, nPer) {
  nPer = nPer || 8;
  var segs = [[]];
  pts.forEach(function (p) { if (p === '|') segs.push([]); else segs[segs.length - 1].push(p); });
  var out = [];
  segs.forEach(function (s, si) {
    if (s.length < 2) { if (s.length) out.push(s[0]); return; }
    for (var i = 0; i < s.length - 1; i++) {
      var p0 = s[Math.max(0, i - 1)], p1 = s[i], p2 = s[i + 1], p3 = s[Math.min(s.length - 1, i + 2)];
      for (var k = 0; k < nPer; k++) { var t = k / nPer; out.push(cr(p0, p1, p2, p3, t)); }
    }
    out.push(s[s.length - 1]);
  });
  // drop exact duplicates
  return out.filter(function (p, i) { return i === 0 || Math.hypot(p[0] - out[i - 1][0], p[1] - out[i - 1][1]) > 1e-6; });
}
function cr(p0, p1, p2, p3, t) {
  var a = 0.5;
  function tj(ti, pa, pb) { return ti + Math.pow(Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) || 1e-6, a); }
  var t0 = 0, t1 = tj(t0, p0, p1), t2 = tj(t1, p1, p2), t3 = tj(t2, p2, p3);
  if (p0 === p1) t1 = t0 + 1e-6 + (t1 - t0);
  var u = lerp(t1, t2, t);
  function L(pa, pb, ta, tb) { var d = tb - ta || 1e-9; return [(tb - u) / d * pa[0] + (u - ta) / d * pb[0], (tb - u) / d * pa[1] + (u - ta) / d * pb[1]]; }
  var A1 = L(p0, p1, t0, t1), A2 = L(p1, p2, t1, t2), A3 = L(p2, p3, t2, t3);
  var B1 = L(A1, A2, t0, t2), B2 = L(A2, A3, t1, t3);
  return L(B1, B2, t1, t2);
}
function radiusAt(pts, x) { // r on a sampled profile at axial x (first match)
  for (var i = 0; i < pts.length - 1; i++) {
    var a = pts[i], b = pts[i + 1];
    if ((x - a[0]) * (x - b[0]) <= 0 && a[0] !== b[0]) return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0]));
  }
  return x < pts[0][0] ? pts[0][1] : pts[pts.length - 1][1];
}
var S = {};
['outerLiner', 'innerLiner', 'outerCasing', 'innerCasing'].forEach(function (k) { S[k] = sampleProfile(PROFILE[k], 10); });
function linerH(x) { return radiusAt(S.outerLiner, x) - radiusAt(S.innerLiner, x); }

/* ---------------- the field model (pure; shared by 3D, 2D, rail, charts) ---------------- */
var FARST = 0.0684;
function simpleTad(phi, T3) { var far = Math.min(phi, 1) * FARST; var dT = far * 43.1e6 / ((1 + far) * 1300); if (phi > 1) dT *= Math.max(0, 1 - (phi - 1) * 0.55); return T3 + dT * (phi > 0.9 ? 0.9 : 1); }
function airFrac(x, sp, arch) {
  var a;
  if (arch === 'rql') { a = sp.dome + sp.primary * smooth(85, 105, x) + sp.dilution * smooth(150, 200, x); }
  else if (arch === 'lean') { a = sp.dome + sp.dilution * smooth(150, 200, x); }
  else { a = (x < 60 ? sp.dome + 0.5 * sp.primary : sp.dome + 0.5 * sp.primary + 0.5 * sp.primary * smooth(60, 100, x)) + sp.dilution * smooth(140, 190, x); }
  a += sp.cooling * clamp((x - 20) / 270, 0, 1);
  return Math.max(a, 0.02);
}
var SLOTS = [24, 104, 190, 250];
function filmT(x, T3, Tc) { // film temperature after the last slot
  var last = -1e9; for (var i = 0; i < SLOTS.length; i++) if (x >= SLOTS[i]) last = SLOTS[i];
  if (last < -1e8) return Tc;
  return T3 + (Tc - T3) * smooth(0, 70, x - last) * 0.85;
}
function field(x, h, s, st) {
  st = st || {};
  var T3 = st.T3 || 900, P3 = st.P3 || 40, far = st.far == null ? 0.0304 : st.far;
  var sp = st.split || { dome: 0.2, primary: 0.2, dilution: 0.32, cooling: 0.28 };
  var tad = st.tad || function (p, t) { return simpleTad(p, t); };
  var phiO = far / FARST, A = airFrac(x, sp, st.arch), phi = phiO / A;
  if (st.lit === false || x < 0) return { T: T3, phi: x < 0 ? 0 : phi, U: x < -60 ? 160 : x < 0 ? 60 : 15, Twall: T3 };
  var c = smooth(5, 55, x);
  var Tad = tad(phi, T3, P3);
  var Tc = T3 + c * (Tad - T3);
  // hot streaks
  var pf = st.pf == null ? 0.3 : st.pf;
  var a = lerp(0.12, pf * 0.8, clamp(x / 300, 0, 1)); // streak amplitude; s = 0 is the sector mean, s = 0.25 the hottest streak
  Tc = T3 + (Tc - T3) * (1 + a * Math.sin(2 * Math.PI * s));
  // cold jets
  var H = Math.max(linerH(Math.min(x, 290)), 40), T = Tc;
  function jet(xj, pen, strength) {
    var dx = x - xj; if (dx < -12 || dx > 70) return 0;
    var bend = Math.max(0, dx) * 0.35, d = pen + bend * 0.2;
    var hc1 = 1 - d / H, hc2 = d / H, sx = 8 + Math.max(0, dx) * 0.5, sh = 0.12 + Math.max(0, dx) * 0.004;
    var g = Math.max(Math.exp(-Math.pow((h - hc1) / sh, 2)), Math.exp(-Math.pow((h - hc2) / sh, 2))) * Math.exp(-Math.pow(dx / sx, 2) * 0.6);
    var warm = 1 - smooth(0, 60, dx);
    return strength * g * warm;
  }
  if (st.arch === 'rql') T -= (Tc - T3) * jet(95, 50, 0.9);
  else if (st.arch !== 'lean') { T -= (Tc - T3) * jet(72, 45, 0.75); T -= (Tc - T3) * jet(158, 35, 0.8); }
  else T -= (Tc - T3) * jet(158, 30, 0.5);
  // wall films
  var dIn = h * H, dOut = (1 - h) * H, Tf = filmT(x, T3, T);
  var d = Math.min(dIn, dOut);
  if (x > 20) T = Tf + (T - Tf) * (1 - Math.exp(-d / 6));
  var U = lerp(15, 40, clamp(x / 290, 0, 1));
  var Tw = Tf + 0.22 * (Tc - Tf);
  if (st.noFilm) { Tw = Tc * 0.92; }
  return { T: T, phi: phi, U: U, Twall: Tw };
}
var TRAMP = [[300, 0x3f9cff], [900, 0x8fb8e8], [1300, 0xffd9a0], [1700, 0xffb14a], [2100, 0xff7a2e], [2500, 0xff3b1f], [2800, 0xfff1e0]];
function rampRGB(T) {
  var R = TRAMP; if (T <= R[0][0]) T = R[0][0]; if (T >= R[R.length - 1][0]) T = R[R.length - 1][0] - 1e-6;
  var i = 0; while (T > R[i + 1][0]) i++;
  var k = (T - R[i][0]) / (R[i + 1][0] - R[i][0]), a = R[i][1], b = R[i + 1][1];
  return [lerp((a >> 16) & 255, (b >> 16) & 255, k), lerp((a >> 8) & 255, (b >> 8) & 255, k), lerp(a & 255, b & 255, k)];
}

/* ---------------- geometry helpers ---------------- */
function build(THREE, opts) {
  opts = opts || {};
  var tier = opts.tier || 'medium';
  var TIER = {
    high: { seg: 144, rib: 140, spray: 6000, marks: 1200, tex: [192, 96], shells: 3, ogv: true, bolts: true },
    medium: { seg: 96, rib: 80, spray: 3000, marks: 600, tex: [128, 64], shells: 3, ogv: true, bolts: false },
    low: { seg: 72, rib: 40, spray: 1200, marks: 300, tex: [96, 48], shells: 2, ogv: false, bolts: false }
  }[tier] || null;
  var U = 0.01; // mm -> scene units
  var group = new THREE.Group(); group.name = 'combustor';
  var parts = {}, groups = {}, proxies = [], anchors = {}, disposables = [];
  function G(name) { var g = new THREE.Group(); g.name = name; group.add(g); groups[name] = g; g.userData.base = new THREE.Vector3(); return g; }
  ['gCasing', 'gInnerCasing', 'gDiffuser', 'gCowl', 'gInj', 'gDome', 'gOuterLiner', 'gInnerLiner', 'gNGV', 'gFx'].forEach(G);
  function track(o) { disposables.push(o); return o; }
  function lin(c) { return new THREE.Color(c).convertSRGBToLinear(); }
  function P3(x, r, th) { return new THREE.Vector3(x * U, r * Math.cos(th) * U, r * Math.sin(th) * U); }

  // revolve a sampled (x,r) polyline from th0 to th1 (radians); uv: u = degrees / uPeriod, v = arc/len or x-mapped
  function revolve(pts, th0, th1, segs, o) {
    o = o || {};
    var n = pts.length, m = Math.max(2, Math.round(segs * (th1 - th0) / (2 * Math.PI))) + 1;
    var pos = [], nor = [], uv = [], idx = [];
    var arc = [0]; for (var i = 1; i < n; i++) arc.push(arc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    var len = arc[n - 1] || 1;
    for (var j = 0; j < m; j++) {
      var th = lerp(th0, th1, j / (m - 1)), c = Math.cos(th), s = Math.sin(th);
      for (var i2 = 0; i2 < n; i2++) {
        var p = pts[i2], a = pts[Math.max(0, i2 - 1)], b = pts[Math.min(n - 1, i2 + 1)];
        var tx = b[0] - a[0], tr = b[1] - a[1], tl = Math.hypot(tx, tr) || 1;
        var nx = -tr / tl, nr = tx / tl; if (o.flip) { nx = -nx; nr = -nr; }
        pos.push(p[0] * U, p[1] * c * U, p[1] * s * U);
        nor.push(nx, nr * c, nr * s);
        uv.push((th / DEG) / (o.uPeriod || 360), o.vx ? (p[0] - o.vx[0]) / (o.vx[1] - o.vx[0]) : arc[i2] / len);
      }
    }
    for (var j2 = 0; j2 < m - 1; j2++) for (var i3 = 0; i3 < n - 1; i3++) {
      var A = j2 * n + i3, B = A + 1, C = A + n, D = C + 1;
      idx.push(A, C, B, B, C, D);
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    return track(g);
  }
  function offsetPts(pts, t) { // offset along the left normal by t mm
    return pts.map(function (p, i) {
      var a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      var tx = b[0] - a[0], tr = b[1] - a[1], tl = Math.hypot(tx, tr) || 1;
      return [p[0] - tr / tl * t, p[1] + tx / tl * t];
    });
  }
  // flat cap strip between two polylines in the meridional plane at azimuth th
  function capStrip(a, b, th) {
    var pos = [], idx = [], n = Math.min(a.length, b.length), c = Math.cos(th), s = Math.sin(th);
    for (var i = 0; i < n; i++) { pos.push(a[i][0] * U, a[i][1] * c * U, a[i][1] * s * U, b[i][0] * U, b[i][1] * c * U, b[i][1] * s * U); }
    for (var k = 0; k < n - 1; k++) { var A = 2 * k; idx.push(A, A + 1, A + 2, A + 1, A + 3, A + 2); }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return track(g);
  }
  function merge(list) { // non-indexed merge of geometries (position, normal, uv)
    var P = [], N = [], T = [];
    list.forEach(function (g) {
      var gg = g.index ? g.toNonIndexed() : g;
      var p = gg.attributes.position.array, nn = gg.attributes.normal ? gg.attributes.normal.array : null, t = gg.attributes.uv ? gg.attributes.uv.array : null;
      for (var i = 0; i < p.length; i++) P.push(p[i]);
      for (var i2 = 0; i2 < p.length; i2++) N.push(nn ? nn[i2] : 0);
      var cnt = p.length / 3; for (var k = 0; k < cnt; k++) { T.push(t ? t[2 * k] : 0, t ? t[2 * k + 1] : 0); }
      if (gg !== g) gg.dispose(); g.dispose();
    });
    var m = new THREE.BufferGeometry();
    m.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    m.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    m.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2));
    return track(m);
  }
  function mesh(geo, mat, part, grp) {
    var m = new THREE.Mesh(geo, mat); if (part) m.userData.part = part; (grp || group).add(m); return m;
  }

  /* ---------------- materials ---------------- */
  var env = opts.envMap || null;
  function std(c, met, rough, extra) { var m = new THREE.MeshStandardMaterial(Object.assign({ color: lin(c), metalness: met, roughness: rough, envMapIntensity: 0.38 }, extra || {})); return track(m); }
  var M = {
    casing: std('#8a857f', 0.85, 0.45, { side: THREE.DoubleSide }),
    nickel: std('#6e6a66', 1.0, 0.48, { side: THREE.DoubleSide }),
    steel: std('#b5b1ab', 1.0, 0.32),
    capCasing: std('#9a948c', 0.2, 0.75, { side: THREE.DoubleSide }),
    capLiner: std('#2a201b', 0.2, 0.8, { side: THREE.DoubleSide }),
    fuel: std('#e9d58a', 0.1, 0.5, { emissive: lin('#3a3010') }),
    igniter: std('#d8d2c8', 0.7, 0.35)
  };

  /* liner textures: one 20 degree period, repeated 18 times; holes via alphaMap */
  var LT = { w: 128, h: 512 };
  function linerCanvas(arch, which) {
    var cv = document.createElement('canvas'); cv.width = LT.w; cv.height = LT.h;
    var g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, LT.w, LT.h);
    var r = which === 'outer' ? 460 : 345, pxPerMmU = LT.w / (20 * DEG * r), pxPerMmV = LT.h / 290;
    function hole(u, x, d) { g.beginPath(); g.ellipse(u * LT.w, x * pxPerMmV, d / 2 * pxPerMmU, d / 2 * pxPerMmV, 0, 0, 7); g.fill(); }
    g.fillStyle = '#000';
    [0, 1].forEach(function (wrap) {
      var o = wrap; // draw at u and u+1 to wrap edges
      if (arch === 'rql') { hole(0 - o, 95, 26); hole(0.5 - o, 95, 22); hole(1 - o, 95, 26); }
      else if (arch === 'lean') { hole(0 - o, 158, 10); hole(1 - o, 158, 10); }
      else { hole(0 - o, 72, 13); hole(0.5 - o, 72, 13); hole(1 - o, 72, 13); hole(0 - o, 158, 19); hole(0.5 - o, 158, 13); hole(1 - o, 158, 19); }
    });
    return cv;
  }
  function linerColorCanvas() {
    var cv = document.createElement('canvas'); cv.width = LT.w; cv.height = LT.h;
    var g = cv.getContext('2d'); g.fillStyle = '#8c8279'; g.fillRect(0, 0, LT.w, LT.h);
    var pv = LT.h / 290;
    SLOTS.forEach(function (x) {
      g.fillStyle = '#3c3530'; g.fillRect(0, x * pv - 3, LT.w, 6);
      g.fillStyle = '#b3aaa0'; g.fillRect(0, x * pv + 3, LT.w, 2);
      g.fillStyle = '#2a2420'; for (var k = 0; k < 4; k++) { g.beginPath(); g.arc((k + 0.5) / 4 * LT.w, x * pv - 8, 2.2, 0, 7); g.fill(); }
    });
    if (tier !== 'low') { g.fillStyle = '#6f665e'; for (var y = 10; y < LT.h; y += 9) for (var x2 = (y % 18 ? 4 : 8); x2 < LT.w; x2 += 9) { g.fillRect(x2, y, 2, 2); } }
    return cv;
  }
  var linerColTex = track(new THREE.CanvasTexture(linerColorCanvas()));
  linerColTex.wrapS = THREE.RepeatWrapping; linerColTex.encoding = THREE.sRGBEncoding;
  var linerAlpha = { outer: track(new THREE.CanvasTexture(linerCanvas('conv', 'outer'))), inner: track(new THREE.CanvasTexture(linerCanvas('conv', 'inner'))) };
  var heatCv = document.createElement('canvas'); heatCv.width = 32; heatCv.height = 128;
  var heatTex = track(new THREE.CanvasTexture(heatCv)); heatTex.wrapS = THREE.RepeatWrapping;
  ['outer', 'inner'].forEach(function (k) { linerAlpha[k].wrapS = THREE.RepeatWrapping; });
  function linerMat(which) {
    return track(new THREE.MeshStandardMaterial({ color: lin('#ffffff'), map: linerColTex, alphaMap: linerAlpha[which], alphaTest: 0.5, transparent: false, side: THREE.DoubleSide,
      metalness: 0.55, roughness: 0.62, emissive: lin('#ff5a1f'), emissiveMap: heatTex, emissiveIntensity: 0.0, envMapIntensity: 0.7 }));
  }
  M.outerLiner = linerMat('outer'); M.innerLiner = linerMat('inner');
  [M.outerLiner, M.innerLiner].forEach(function (m) { m.map.repeat && 0; });

  /* ---------------- shells ---------------- */
  var seg = TIER.seg;
  // outer casing: removed from -80 to +80 degrees
  // the walls ahead of the dump (x <= -60) are the pre-diffuser: their own group, so the exploded view can lift them off
  function splitAt(pts) { var i = 0; while (i < pts.length - 1 && pts[i][0] < DIFF_X - 1e-6) i++; return i; }
  (function () {
    var p = S.outerCasing, po = offsetPts(p, -8), n = splitAt(p);
    var a0 = CUT_CASING * DEG, a1 = (360 - CUT_CASING) * DEG;
    [[p.slice(0, n + 1), po.slice(0, n + 1), 'diffuser', groups.gDiffuser], [p.slice(n), po.slice(n), 'casing', groups.gCasing]].forEach(function (w) {
      mesh(revolve(w[0], a0, a1, seg), M.casing, w[2], w[3]);
      mesh(revolve(w[1], a0, a1, seg, { flip: true }), M.casing, w[2], w[3]);
      mesh(capStrip(w[0], w[1], a0), M.capCasing, w[2], w[3]);
      mesh(capStrip(w[0], w[1], a1), M.capCasing, w[2], w[3]);
    });
    // inner casing: full ring (8 mm inward)
    var q = S.innerCasing, qo = offsetPts(q, 8), m = splitAt(q);
    [[q.slice(0, m + 1), qo.slice(0, m + 1), 'diffuser', groups.gDiffuser], [q.slice(m), qo.slice(m), 'casing', groups.gInnerCasing]].forEach(function (w) {
      mesh(revolve(w[0], 0, 2 * Math.PI, seg, { flip: true }), M.casing, w[2], w[3]);
      mesh(revolve(w[1], 0, 2 * Math.PI, seg), M.casing, w[2], w[3]);
    });
  })();
  // diffuser walls are the first part of the casing profiles (their own group, above): mark proxies there
  // liners
  var linerMeshes = {};
  (function () {
    var o = S.outerLiner, oo = offsetPts(o, -4), i = S.innerLiner, io = offsetPts(i, 4);
    var a0 = CUT_LINER * DEG, a1 = (360 - CUT_LINER) * DEG;
    var opt = { uPeriod: 20, vx: [0, 290] };
    linerMeshes.outer = mesh(revolve(o, a0, a1, seg, opt), M.outerLiner, 'liner', groups.gOuterLiner);
    mesh(revolve(oo, a0, a1, seg, Object.assign({ flip: true }, opt)), M.outerLiner, 'liner', groups.gOuterLiner);
    mesh(capStrip(o, oo, a0), M.capLiner, 'liner', groups.gOuterLiner);
    mesh(capStrip(o, oo, a1), M.capLiner, 'liner', groups.gOuterLiner);
    linerMeshes.inner = mesh(revolve(i, 0, 2 * Math.PI, seg, Object.assign({ flip: true }, opt)), M.innerLiner, 'liner', groups.gInnerLiner);
    mesh(revolve(io, 0, 2 * Math.PI, seg, opt), M.innerLiner, 'liner', groups.gInnerLiner);
    linerColTex.repeat.set(1, 1);
  })();
  // cowls
  (function () {
    var oc = sampleProfile(PROFILE.outerCowl, 6), ic = sampleProfile(PROFILE.innerCowl, 6);
    mesh(revolve(oc, CUT_LINER * DEG, (360 - CUT_LINER) * DEG, seg), M.nickel, 'cowl', groups.gCowl);
    mesh(revolve(ic, 0, 2 * Math.PI, seg), M.nickel, 'cowl', groups.gCowl);
  })();
  // dome (bulkhead), coned 6 degrees, with 18 swirler cups (alpha holes)
  var domeTex;
  (function () {
    var pts = [[0 - 6, 340], [6, 460]];
    var cv = document.createElement('canvas'); cv.width = 128; cv.height = 128; var g = cv.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#000';
    // one period = 20 deg at r=400 is 140 mm wide; v spans 120 mm
    var pu = 128 / 140, pv = 128 / 120;
    [0, 1].forEach(function (k) { g.beginPath(); g.ellipse(k * 128, 60 * pv, 36 * pu, 36 * pv, 0, 0, 7); g.fill(); });
    domeTex = track(new THREE.CanvasTexture(cv)); domeTex.wrapS = THREE.RepeatWrapping;
    var dm = track(new THREE.MeshStandardMaterial({ color: lin('#7a726b'), metalness: 0.9, roughness: 0.5, alphaMap: domeTex, alphaTest: 0.5, side: THREE.DoubleSide }));
    var geo = revolve(sampleProfile(pts, 12), 0, 2 * Math.PI, seg, { uPeriod: 20 });
    mesh(geo, dm, 'dome', groups.gDome);
    M.dome = dm;
  })();
  var injAngles = []; for (var k = 0; k < N_INJ; k++) injAngles.push(k * 20 * DEG);
  function injMatrix(th) { return new THREE.Matrix4().makeRotationX(th); }
  function instanced(geo, mat, count, fn, part, grp) {
    var im = new THREE.InstancedMesh(geo, mat, count);
    for (var i = 0; i < count; i++) im.setMatrixAt(i, fn(i));
    im.instanceMatrix.needsUpdate = true; im.userData.part = part; (grp || group).add(im); im.frustumCulled = false; return im;
  }
  // swirler: ring, flare and two counter-rotating vane rows, along the injector axis (at r=400 on +y in local frame)
  var swirlGeo = (function () {
    var list = [];
    var ring = new THREE.CylinderGeometry(30, 30, 18, 24, 1, true); ring.rotateZ(Math.PI / 2); ring.translate(-5, 0, 0); list.push(ring);
    var flare = new THREE.CylinderGeometry(36, 30, 6, 24, 1, true); flare.rotateZ(Math.PI / 2); flare.translate(7, 0, 0); list.push(flare);
    var hub = new THREE.CylinderGeometry(10, 10, 18, 16, 1, true); hub.rotateZ(Math.PI / 2); hub.translate(-5, 0, 0); list.push(hub);
    function vanes(n, r0, r1, ang) {
      for (var i = 0; i < n; i++) {
        var b = new THREE.BoxGeometry(16, r1 - r0, 1.2);
        b.rotateY(ang * DEG); b.translate(-5, (r0 + r1) / 2, 0); b.rotateX(i / n * 2 * Math.PI); list.push(b);
      }
    }
    vanes(8, 10, 19, 45); vanes(10, 20, 29, -50);
    var m = merge(list); m.scale(U, U, U); m.translate(0, INJ_R * U, 0); return m;
  })();
  parts.swirler = instanced(swirlGeo, M.nickel, N_INJ, function (i) { return injMatrix(injAngles[i]); }, 'swirler', groups.gDome);
  // injector tip + prefilmer lip + stem + flange
  var injGeo = (function () {
    var list = [];
    var tip = new THREE.CylinderGeometry(9, 9, 12, 16); tip.rotateZ(Math.PI / 2); tip.translate(-10, 0, 0); list.push(tip);
    var lip = new THREE.TorusGeometry(12, 2, 8, 20); lip.rotateY(Math.PI / 2); lip.translate(-4, 0, 0); list.push(lip);
    var path = new THREE.CatmullRomCurve3([new THREE.Vector3(-16, 0, 0), new THREE.Vector3(-34, 14, 0), new THREE.Vector3(-40, 40, 0), new THREE.Vector3(-40, 90, 0), new THREE.Vector3(-40, 160, 0)], false, 'centripetal');
    var stem = new THREE.TubeGeometry(path, 24, 7, 10, false); list.push(stem);
    var fl = new THREE.CylinderGeometry(22, 22, 8, 16); fl.translate(-40, 160, 0); list.push(fl);
    var m = merge(list); m.scale(U, U, U); m.translate(0, INJ_R * U, 0); return m;
  })();
  parts.injector = instanced(injGeo, M.steel, N_INJ, function (i) { return injMatrix(injAngles[i]); }, 'injector', groups.gInj);
  // fuel manifolds and pigtails
  (function () {
    [[-40, 'pilot'], [-62, 'main']].forEach(function (a) {
      var t = new THREE.TorusGeometry(575 * U, 9 * U, 8, Math.round(seg * 1.2)); t.rotateY(Math.PI / 2); t.translate(a[0] * U, 0, 0);
      mesh(track(t), M.steel, 'manifold', groups.gInj);
    });
    var pig = new THREE.CylinderGeometry(3, 3, 30, 6); pig.translate(0, 0, 0);
    var pg = track(new THREE.BufferGeometry().copy(pig)); pig.dispose(); pg.scale(U, U, U);
    parts.pigtail = instanced(pg, M.steel, N_INJ * 2, function (i) {
      var th = injAngles[i % N_INJ], x = i < N_INJ ? -40 : -51;
      var mm = new THREE.Matrix4().makeTranslation(x * U, 572 * U, 0); if (i >= N_INJ) mm.multiply(new THREE.Matrix4().makeRotationZ(0.9));
      return injMatrix(th).multiply(mm);
    }, 'manifold', groups.gInj);
  })();
  // igniters at +50 and +230 degrees
  (function () {
    var g = new THREE.CylinderGeometry(8, 8, 80, 12); g.translate(0, 500, 0); g.scale(U, U, U);
    var gg = track(g);
    parts.igniter = instanced(gg, M.igniter, 2, function (i) { return new THREE.Matrix4().makeRotationX((i ? 230 : 50) * DEG).multiply(new THREE.Matrix4().makeTranslation(38 * U, 0, 0)); }, 'igniter', groups.gCasing);
  })();
  // nozzle guide vanes: 36 cambered vanes turning the flow 72 degrees
  (function () {
    var sh = new THREE.Shape(), N = 16, up = [], lo = [];
    for (var i = 0; i <= N; i++) {
      var t = i / N, x = lerp(296, 344, t), ang = 72 * DEG * t * t, y = -Math.tan(ang) * 0 + (-30 * Math.pow(t, 2.2));
      var th = 7 * Math.sin(Math.PI * Math.pow(t, 0.6)) + 0.6;
      up.push([x, y + th]); lo.push([x, y - th]);
    }
    sh.moveTo(up[0][0], up[0][1]); up.forEach(function (p) { sh.lineTo(p[0], p[1]); }); lo.reverse().forEach(function (p) { sh.lineTo(p[0], p[1]); });
    var g = new THREE.ExtrudeGeometry(sh, { depth: 52, bevelEnabled: false, steps: 1 });
    // shape is (x, tangential); extrude along +z -> radial. Map z -> r (y), y -> tangential (z)
    var pos = g.attributes.position;
    for (var k = 0; k < pos.count; k++) { var x = pos.getX(k), y = pos.getY(k), z = pos.getZ(k); pos.setXYZ(k, x * U, (404 + z) * U, y * U); }
    g.computeVertexNormals(); track(g);
    parts.ngv = instanced(g, M.nickel, 36, function (i) { return new THREE.Matrix4().makeRotationX((i * 10 + 5) * DEG); }, 'ngv', groups.gNGV);
  })();
  // compressor outlet guide vanes (medium and high tiers)
  if (TIER.ogv) {
    var og = new THREE.BoxGeometry(35, 24, 1.6); og.translate(-147, 400, 0); og.scale(U, U, U); track(og);
    parts.ogv = instanced(og, M.nickel, 54, function (i) { return new THREE.Matrix4().makeRotationX(i / 54 * 2 * Math.PI).multiply(new THREE.Matrix4().makeRotationY(0)); }, 'diffuser', groups.gDiffuser);
  }
  if (TIER.bolts) {
    var bg = new THREE.CylinderGeometry(5, 5, 22, 6); bg.rotateZ(Math.PI / 2); bg.scale(U, U, U); track(bg);
    parts.bolts = instanced(bg, M.steel, 108, function (i) { var x = i < 54 ? -55 : 350, r = i < 54 ? 515 : 482; var th = (i % 54) / 54 * 2 * Math.PI; if (Math.abs(((th / DEG + 180) % 360) - 180) < CUT_CASING) th += Math.PI; return new THREE.Matrix4().makeRotationX(th).multiply(new THREE.Matrix4().makeTranslation(x * U, r * U, 0)); }, 'casing', groups.gCasing);
  }

  /* ---------------- picking proxies (invisible) ---------------- */
  function proxyBand(part, x0, x1, r0, r1, th0, th1, grp) {
    var pts = [[x0, r0], [x1, r1]];
    var g = revolve(pts, th0, th1, 24);
    var m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, visible: false }));
    m.userData.part = part; m.userData.proxy = true; (grp || group).add(m); proxies.push(m); return m;
  }
  var W = CUT_LINER * DEG;
  proxyBand('primaryHoles', 64, 80, 349, 349, -W, W, groups.gInnerLiner);
  proxyBand('primaryHoles', 64, 80, 456, 456, -W, W, groups.gOuterLiner);
  proxyBand('dilutionHoles', 147, 169, 362, 362, -W, W, groups.gInnerLiner);
  SLOTS.forEach(function (x) { proxyBand('coolingSlots', x - 4, x + 4, radiusAt(S.innerLiner, x) + 6, radiusAt(S.innerLiner, x) + 6, -W, W, groups.gInnerLiner); });
  proxyBand('diffuser', -165, -60, 400, 400, -CUT_CASING * DEG, CUT_CASING * DEG, groups.gDiffuser);

  /* ---------------- effects ---------------- */
  var fx = {};
  var uTime = { value: 0 };
  // ---- temperature cut faces (at both liner cut faces) ----
  var TW = TIER.tex[0], TH = TIER.tex[1];
  var faceCv = document.createElement('canvas'); faceCv.width = TW; faceCv.height = TH;
  var faceTex = track(new THREE.CanvasTexture(faceCv)); faceTex.encoding = THREE.sRGBEncoding;
  function faceGeo(th) {
    var nx = 40, nh = 12, pos = [], uv = [], idx = [], c = Math.cos(th), s = Math.sin(th);
    for (var i = 0; i <= nx; i++) for (var j = 0; j <= nh; j++) {
      var x = i / nx * 290, ri = radiusAt(S.innerLiner, x) + 2, ro = radiusAt(S.outerLiner, x) - 2, r = lerp(ri, ro, j / nh);
      pos.push(x * U, r * c * U, r * s * U); uv.push(i / nx, j / nh);
    }
    for (var i2 = 0; i2 < nx; i2++) for (var j2 = 0; j2 < nh; j2++) { var A = i2 * (nh + 1) + j2, B = A + 1, C = A + nh + 1, D = C + 1; idx.push(A, C, B, B, C, D); }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return track(g);
  }
  var faceMat = track(new THREE.MeshBasicMaterial({ map: faceTex, side: THREE.DoubleSide, transparent: true, opacity: 0.92, depthWrite: true, toneMapped: false }));
  fx.faces = new THREE.Group();
  [CUT_LINER * DEG, -CUT_LINER * DEG].forEach(function (th) { var m = new THREE.Mesh(faceGeo(th), faceMat); m.userData.part = 'liner'; fx.faces.add(m); });
  groups.gFx.add(fx.faces);
  // ---- slice ring ----
  var slCv = document.createElement('canvas'); slCv.width = 256; slCv.height = 32;
  var slTex = track(new THREE.CanvasTexture(slCv)); slTex.encoding = THREE.sRGBEncoding;
  var slGeo = (function () {
    var na = 144, nr = 6, pos = [], uv = [], idx = [];
    for (var i = 0; i <= na; i++) for (var j = 0; j <= nr; j++) { var th = i / na * 2 * Math.PI; pos.push(0, Math.cos(th) * (j / nr), Math.sin(th) * (j / nr)); uv.push(i / na, j / nr); }
    for (var i2 = 0; i2 < na; i2++) for (var j2 = 0; j2 < nr; j2++) { var A = i2 * (nr + 1) + j2, B = A + 1, C = A + nr + 1, D = C + 1; idx.push(A, C, B, B, C, D); }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return track(g);
  })();
  fx.slice = new THREE.Mesh(slGeo, track(new THREE.MeshBasicMaterial({ map: slTex, side: THREE.DoubleSide, transparent: true, opacity: 0.95, toneMapped: false })));
  fx.slice.visible = false; groups.gFx.add(fx.slice);
  var sliceX = 120;
  function placeSlice(x) {
    sliceX = clamp(x, 2, 288);
    var ri = radiusAt(S.innerLiner, sliceX) + 1, ro = radiusAt(S.outerLiner, sliceX) - 1;
    var p = slGeo.attributes.position, uv = slGeo.attributes.uv;
    for (var k = 0; k < p.count; k++) { var u = uv.getX(k), v = uv.getY(k), th = u * 2 * Math.PI, r = lerp(ri, ro, v); p.setXYZ(k, sliceX * U, Math.cos(th) * r * U, Math.sin(th) * r * U); }
    p.needsUpdate = true; slGeo.computeBoundingSphere();
  }
  placeSlice(120);

  // ---- flame shells (instanced; 3 nested) ----
  var flameVS = [
    'uniform float uTime; uniform float uLen; uniform float uWid; uniform float uTurb; attribute float aAmp; varying float vA; varying vec3 vN; varying vec3 vV; varying float vS;',
    'float h(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}',
    'float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);',
    ' return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}',
    'void main(){ vec3 p=position; float s=clamp(p.x,0.0,1.0); vS=s;',
    ' float w=n3(vec3(p.x*6.0-uTime*3.1,p.y*5.0,p.z*5.0+uTime*1.3))+0.5*n3(vec3(p.x*14.0-uTime*6.0,p.y*11.0,p.z*11.0));',
    ' vec3 q=vec3(p.x*uLen, p.y*uWid, p.z*uWid); q.yz*=1.0+uTurb*(w-0.7)*(0.3+s);',
    ' q.x+=uTurb*0.12*(w-0.5)*uLen*s;',
    ' vA=aAmp;',
    ' vec4 mv=modelViewMatrix*instanceMatrix*vec4(q,1.0); vV=-mv.xyz; vN=normalize(normalMatrix*mat3(instanceMatrix)*normal); gl_Position=projectionMatrix*mv; }'].join('\n');
  var flameFS = [
    'uniform vec3 uColA; uniform vec3 uColB; uniform float uI; uniform float uSoot; varying float vA; varying vec3 vN; varying vec3 vV; varying float vS;',
    'void main(){ float f=abs(dot(normalize(vN),normalize(vV))); float edge=pow(f,1.6);',
    ' vec3 c=mix(uColA,uColB,smoothstep(0.15,0.9,vS)); float tail=smoothstep(1.0,0.55,vS)*smoothstep(0.0,0.08,vS);',
    ' float a=(0.3+0.7*edge)*tail*uI*vA*0.55; c*=1.0-uSoot*smoothstep(0.6,1.0,vS)*0.8;',
    ' gl_FragColor=vec4(c*a,a); }'].join('\n');
  function teardrop() { // unit teardrop along +x from 0 to 1, radius about 0.5
    var pts = []; for (var i = 0; i <= 24; i++) { var t = i / 24; var r = Math.pow(Math.sin(Math.PI * Math.pow(t, 0.55)), 1.2) * 0.5 * (1 - 0.35 * t); pts.push(new THREE.Vector2(Math.max(r, 0.001), t)); }
    var g = new THREE.LatheGeometry(pts, 24); g.rotateZ(-Math.PI / 2); // lathe axis y -> x
    var p = g.attributes.position; for (var k = 0; k < p.count; k++) p.setX(k, -p.getX(k) * 0 + Math.abs(p.getX(k)));
    return track(g);
  }
  var tdGeo = teardrop();
  var aAmp = new Float32Array(N_INJ); for (var ia = 0; ia < N_INJ; ia++) aAmp[ia] = 1;
  tdGeo.setAttribute('aAmp', new THREE.InstancedBufferAttribute(aAmp, 1));
  fx.flame = [];
  var shellSpec = [[1.0, 1.0, 0.55], [0.75, 0.72, 0.8], [0.5, 0.45, 1.0]];
  for (var si = 0; si < TIER.shells; si++) {
    var sp = shellSpec[si];
    var fm = track(new THREE.ShaderMaterial({ vertexShader: flameVS, fragmentShader: flameFS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { uTime: uTime, uLen: { value: 1 }, uWid: { value: 1 }, uTurb: { value: 0.6 }, uColA: { value: new THREE.Color() }, uColB: { value: new THREE.Color() }, uI: { value: 1 }, uSoot: { value: 0 } } }));
    fm.userData.scale = sp;
    var im = new THREE.InstancedMesh(tdGeo, fm, N_INJ); im.frustumCulled = false; im.userData.part = 'flame';
    for (var j = 0; j < N_INJ; j++) im.setMatrixAt(j, injMatrix(injAngles[j]).multiply(new THREE.Matrix4().makeTranslation(8 * U, INJ_R * U, 0)));
    groups.gFx.add(im); fx.flame.push(im);
  }

  // ---- spray (GPU points with the d^2 law) ----
  var sprayN = TIER.spray, exposed = [-40, -20, 0, 20, 40].map(function (d) { return d * DEG; });
  var sG = new THREE.BufferGeometry(), sA = new Float32Array(sprayN * 4), sB = new Float32Array(sprayN * 3);
  for (var n = 0; n < sprayN; n++) {
    var u1 = Math.random(), q = 2.5;
    var d0 = Math.pow(-Math.log(1 - Math.min(u1, 0.999)), 1 / q) / 0.8930 ; // RR with unit X, normalised so SMD ~ 1 (Gamma(0.6)=1.489 -> X=SMD*1.489)
    sA[n * 4] = exposed[n % exposed.length]; sA[n * 4 + 1] = (40 + (Math.random() * 2 - 1) * 8) * DEG; sA[n * 4 + 2] = Math.random(); sA[n * 4 + 3] = d0 * 1.489 / 1.12;
    sB[n * 3] = Math.random() * 2 * Math.PI; sB[n * 3 + 1] = Math.random(); sB[n * 3 + 2] = 0;
  }
  sG.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(sprayN * 3), 3));
  sG.setAttribute('aA', new THREE.BufferAttribute(sA, 4)); sG.setAttribute('aB', new THREE.BufferAttribute(sB, 3));
  sG.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 4, 0), 3);
  var sprayVS = [
    'uniform float uTime; uniform float uSmd; uniform float uK; uniform float uLife; uniform float uPx; uniform float uSlow; attribute vec4 aA; attribute vec3 aB; varying float vF; varying float vV;',
    'void main(){ float life=uLife; float age=fract(uTime/life+aA.z)*life;', // age in real ms (scaled)
    ' float d0=aA.w*uSmd; float d2=d0*d0-uK*age*1000.0; float d=d2>0.0?sqrt(d2):0.0;',
    ' float tr=0.4; float sAx=(30.0*tr*(1.0-exp(-age/tr))+25.0*max(age-tr,0.0)*0.6)*cos(aA.y);',
    ' float rad=12.0+ (30.0*tr*(1.0-exp(-age/tr))+12.0*max(age-tr,0.0))*sin(aA.y);',
    ' float ph=aB.x+age*2.2; float c=cos(aA.x), s=sin(aA.x);',
    ' vec3 er=vec3(0.0,c,s), et=vec3(0.0,-s,c);',
    ' vec3 p=vec3(-4.0+sAx, 0.0, 0.0)*0.01 + er*4.0 + (er*cos(ph)+et*sin(ph))*rad*0.01;',
    ' vF= d>0.0 ? 1.0 : 0.0; vV=clamp(1.0-(age*1000.0*uK)/(d0*d0+1e-3),0.0,1.0);',
    ' vec4 mv=modelViewMatrix*vec4(p,1.0); gl_Position=projectionMatrix*mv;',
    ' float vis = d>0.0 ? d*uPx : 6.0*uPx*smoothstep(0.0,0.4,1.0-vV); gl_PointSize=clamp(vis/(-mv.z),1.0,24.0);',
    '}'].join('\n');
  var sprayFS = [
    'varying float vF; varying float vV;',
    'void main(){ vec2 q=gl_PointCoord-0.5; float r=length(q); if(r>0.5) discard;',
    ' vec3 col= vF>0.5 ? vec3(0.914,0.835,0.541) : vec3(0.95,0.93,0.85);',
    ' float a= vF>0.5 ? smoothstep(0.5,0.3,r)*0.95 : smoothstep(0.5,0.0,r)*0.18;',
    ' gl_FragColor=vec4(col*a,a); }'].join('\n');
  var sprayMat = track(new THREE.ShaderMaterial({ vertexShader: sprayVS, fragmentShader: sprayFS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: uTime, uSmd: { value: 30 }, uK: { value: 1.12 }, uLife: { value: 3 }, uPx: { value: 0.03 }, uSlow: { value: 1 } } }));
  fx.spray = new THREE.Points(sG, sprayMat); fx.spray.frustumCulled = false; fx.spray.visible = false; groups.gFx.add(fx.spray); track(sG);

  // ---- air-path ribbons ----
  var ribbons = [];
  function addPath(fam, pts3, w) { ribbons.push({ fam: fam, pts: pts3, w: w || 3 }); }
  function mer(x, r, th) { return [x, r, th]; }
  (function () {
    var famN = TIER.rib;
    var th5 = [-40, -20, 0, 20, 40];
    th5.forEach(function (td, ii) {
      var th = td * DEG;
      // annulus feeds: outer and inner
      if (ii % 2 === 0) {
        var a = []; for (var x = -165; x <= 300; x += 8) { var r = x < -60 ? 400 + (x + 60) * 0 : radiusAt(S.outerLiner, Math.max(0, Math.min(x, 290))) + (x < 0 ? lerp(95, 25, smooth(-60, 0, x)) : 25); if (x < -60) r = 405; a.push(mer(x, r, th + 4 * DEG)); } addPath('feed', a, 3);
        var b = []; for (var x2 = -165; x2 <= 300; x2 += 8) { var r2 = x2 < -60 ? 395 : radiusAt(S.innerLiner, Math.max(0, Math.min(x2, 290))) - (x2 < 0 ? lerp(70, 22, smooth(-60, 0, x2)) : 22); b.push(mer(x2, r2, th - 4 * DEG)); } addPath('feed', b, 3);
      }
      // swirler helices opening into a cone
      for (var h = 0; h < 3; h++) {
        var hp = [], ph0 = h / 3 * 2 * Math.PI;
        for (var sx = 0; sx <= 110; sx += 2) {
          var rr = 10 + 40 * (1 - Math.exp(-sx / 35)), ph = ph0 + sx / 18;
          var off = rr * Math.cos(ph), tang = rr * Math.sin(ph);
          hp.push(mer(sx - 4, INJ_R + off, th + tang / INJ_R));
        }
        addPath('swirl', hp, 2.5);
      }
      // recirculation loops: ellipses around the injector axis, flow back along the axis
      [0, 1, 2, 3].forEach(function (q) {
        var lp = [], ang = q * Math.PI / 2;
        for (var t = 0; t <= 64; t++) {
          var a2 = t / 64 * 2 * Math.PI;
          var lx = 38 + 26 * Math.cos(a2), ld = 20 + 14 * Math.sin(-a2);
          lp.push(mer(lx, INJ_R + ld * Math.cos(ang), th + ld * Math.sin(ang) / INJ_R));
        }
        addPath('loop', lp, 3);
      });
      // corner loops
      [[16, 450], [16, 350]].forEach(function (cpt) { var lp2 = []; for (var t2 = 0; t2 <= 40; t2++) { var a3 = t2 / 40 * 2 * Math.PI; lp2.push(mer(cpt[0] + 10 * Math.cos(a3), cpt[1] + 6 * Math.sin(a3), th + 10 * DEG)); } addPath('loop', lp2, 2); });
      // primary jets from both liners (half turning upstream)
      [1, -1].forEach(function (sg) {
        var j1 = [], j2 = [];
        var r0 = sg > 0 ? 490 : 315, rw = sg > 0 ? radiusAt(S.outerLiner, 72) : radiusAt(S.innerLiner, 72);
        for (var t3 = 0; t3 <= 30; t3++) { var k3 = t3 / 30; var r3 = lerp(r0, rw - sg * 45, k3); j1.push(mer(72 + 30 * k3 * k3, r3, th + 10 * DEG)); j2.push(mer(72 - 30 * k3 * k3, r3, th + 10 * DEG)); }
        addPath('primary', j1, 3); addPath('primary', j2, 3);
        var d1 = [], rwd = sg > 0 ? radiusAt(S.outerLiner, 158) : radiusAt(S.innerLiner, 158);
        for (var t4 = 0; t4 <= 30; t4++) { var k4 = t4 / 30; d1.push(mer(158 + 60 * k4 * k4, lerp(sg > 0 ? 495 : 320, rwd - sg * 35, Math.sqrt(k4)), th)); }
        addPath('dilution', d1, 3.5);
        var f = []; for (var x5 = 24; x5 <= 296; x5 += 6) { var rf = sg > 0 ? radiusAt(S.outerLiner, Math.min(x5, 290)) - 4 : radiusAt(S.innerLiner, Math.min(x5, 290)) + 4; f.push(mer(x5, rf, th + 6 * DEG)); }
        addPath('film', f, 2.5);
      });
    });
    if (ribbons.length > famN) { // thin evenly for lower tiers, keeping families
      var keep = [], step = ribbons.length / famN; for (var i = 0; i < famN; i++) keep.push(ribbons[Math.floor(i * step)]); ribbons = keep;
    }
  })();
  var ribGeo = new THREE.BufferGeometry(), ribPos = [], ribS = [], ribCol = [], ribIdx = [], ribFam = [], ribRef = [];
  var FAMI = { feed: 0, swirl: 1, loop: 2, primary: 3, dilution: 4, film: 5 };
  ribbons.forEach(function (rb) {
    var pts = rb.pts.map(function (p) { return P3(p[0], p[1], p[2]); }), base = ribPos.length / 3, L = 0;
    for (var i = 0; i < pts.length; i++) {
      var a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], t = b.clone().sub(a).normalize();
      var radial = new THREE.Vector3(0, pts[i].y, pts[i].z).normalize(), side = new THREE.Vector3().crossVectors(t, radial).normalize().multiplyScalar(rb.w * U * 0.5);
      if (i) L += pts[i].distanceTo(pts[i - 1]);
      ribPos.push(pts[i].x + side.x, pts[i].y + side.y, pts[i].z + side.z, pts[i].x - side.x, pts[i].y - side.y, pts[i].z - side.z);
      ribS.push(L, L); ribFam.push(FAMI[rb.fam], FAMI[rb.fam]); ribCol.push(0.3, 0.6, 1, 0.3, 0.6, 1);
      ribRef.push(rb.pts[i], rb.pts[i]);
      if (i < pts.length - 1) { var A = base + 2 * i; ribIdx.push(A, A + 1, A + 2, A + 1, A + 3, A + 2); }
    }
  });
  ribGeo.setAttribute('position', new THREE.Float32BufferAttribute(ribPos, 3));
  ribGeo.setAttribute('aS', new THREE.Float32BufferAttribute(ribS, 1));
  ribGeo.setAttribute('aF', new THREE.Float32BufferAttribute(ribFam, 1));
  ribGeo.setAttribute('color', new THREE.Float32BufferAttribute(ribCol, 3));
  ribGeo.setIndex(ribIdx); track(ribGeo);
  var ribMat = track(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, vertexColors: true,
    uniforms: { uTime: uTime, uOn: { value: new Float32Array([1, 1, 1, 1, 1, 1]) }, uMove: { value: 1 } },
    vertexShader: 'uniform float uTime; uniform float uOn[6]; attribute float aS; attribute float aF; varying float vS; varying vec3 vC; varying float vOn; void main(){ vS=aS; vC=color; int f=int(aF+0.5); float o=1.0; for(int i=0;i<6;i++){ if(i==f) o=uOn[i]; } vOn=o; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: 'uniform float uTime; uniform float uMove; varying float vS; varying vec3 vC; varying float vOn; void main(){ float d=fract(vS*2.2-uTime*0.9*uMove); float a=mix(0.35,smoothstep(0.0,0.15,d)*smoothstep(0.7,0.3,d),uMove)*0.75*vOn; if(a<0.01) discard; gl_FragColor=vec4(vC*a,a);}' }));
  fx.ribbons = new THREE.Mesh(ribGeo, ribMat); fx.ribbons.frustumCulled = false; fx.ribbons.visible = false; groups.gFx.add(fx.ribbons);

  // ---- emission marks ----
  var MK = TIER.marks, perKind = Math.floor(MK / 4);
  var markGeo = {
    nox: track(new THREE.OctahedronGeometry(4.5 * U)),
    co: track(new THREE.TorusGeometry(4 * U, 1.3 * U, 6, 12)),
    uhc: track(new THREE.SphereGeometry(3.4 * U, 8, 6)),
    soot: track(new THREE.SphereGeometry(3 * U, 6, 5))
  };
  var markMat = {
    nox: track(new THREE.MeshBasicMaterial({ color: lin('#c77dff'), toneMapped: false })),
    co: track(new THREE.MeshBasicMaterial({ color: lin('#4fd1b5'), toneMapped: false })),
    uhc: track(new THREE.MeshBasicMaterial({ color: lin('#e9d58a'), toneMapped: false })),
    soot: track(new THREE.MeshStandardMaterial({ color: lin('#2a2622'), emissive: lin('#5a3a20'), roughness: 1, metalness: 0 }))
  };
  fx.marks = {}; var markState = {};
  Object.keys(markGeo).forEach(function (k) {
    var im = new THREE.InstancedMesh(markGeo[k], markMat[k], perKind); im.frustumCulled = false; im.visible = false; im.count = 0; groups.gFx.add(im); fx.marks[k] = im;
    markState[k] = []; for (var i = 0; i < perKind; i++) markState[k].push({ alive: false, x: 0, h: 0, th: 0, age: 0 });
  });
  var exitCount = { nox: 0, co: 0, uhc: 0, soot: 0 };
  var emRates = { nox: 0.3, co: 0.3, uhc: 0.1, soot: 0.1 };

  // ---- sound wave band ----
  var swGeo = revolve([[20, 470], [280, 468]], 0, 2 * Math.PI, 144, {});
  var swMat = track(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    uniforms: { uTime: uTime, uAmp: { value: 0 }, uMode: { value: 0 }, uW: { value: 6 } },
    vertexShader: 'uniform float uTime; uniform float uAmp; uniform float uMode; uniform float uW; varying float vP; varying vec2 vUv; void main(){ vUv=uv; float th=atan(position.z,position.y); float p= uMode<0.5 ? cos(th)*cos(uW*uTime) : cos(th-uW*uTime); vP=p*uAmp; vec3 q=position; vec2 rr=normalize(q.yz); q.yz+=rr*vP*0.18; gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.0);}',
    fragmentShader: 'varying float vP; varying vec2 vUv; void main(){ vec3 warm=vec3(1.0,0.48,0.18), cold=vec3(0.25,0.61,1.0); vec3 c= vP>0.0 ? warm : cold; float a=abs(vP)*0.55*smoothstep(0.0,0.1,vUv.y)*smoothstep(1.0,0.9,vUv.y); gl_FragColor=vec4(c*a,a);}' }));
  fx.sound = new THREE.Mesh(swGeo, swMat); fx.sound.visible = false; groups.gFx.add(fx.sound);

  /* ---------------- anchors for labels (mm, azimuth deg) ---------------- */
  function A(name, x, r, thd) { anchors[name] = P3(x, r, thd * DEG); }
  A('diffuser', -110, 400, -30); A('cowl', -30, 452, 30); A('swirler', 0, 430, 0); A('injector', -38, 470, 20); A('manifold', -40, 575, 70);
  A('igniter', 38, 520, 50); A('dome', 2, 352, -20); A('liner', 200, 345, -10); A('primaryHoles', 72, 345, 10); A('dilutionHoles', 158, 360, 10);
  A('coolingSlots', 104, 342, 25); A('casing', 120, 520, 85); A('ngv', 320, 455, 5); A('flame', 45, 400, 0); A('exit', 300, 430, 0); A('primary', 45, 400, 0);

  /* ---------------- state ---------------- */
  var ST = { T3: 899.6, P3: 40.41, far: 0.0304, split: { dome: 0.2, primary: 0.2, dilution: 0.32, cooling: 0.28 }, lit: true, mode: 'spray', smd: 30, arch: 'conv', tad: null, pf: 0.3, heat: false, phiNudge: 1 };
  var layers = { air: false, spray: false, flame: true, temperature: false, emissions: false, sound: false, slice: false };
  var flameK = 1, flameTarget = 1, sound = { amp: 0, mode: 0, freq: 6 }, explodeK = 0;
  var offsets = { gCasing: [0, 1.6, 0], gInnerCasing: [0, -1.6, 0], gDiffuser: [-1.6, 0, 0], gCowl: [-0.9, 0, 0], gInj: [-1.0, 2.0, 0], gDome: [-0.3, 0, 0], gOuterLiner: [0, 0.7, 0], gInnerLiner: [0, -0.5, 0], gNGV: [1.4, 0, 0], gFx: [0, 0, 0] };

  function paintFaces() {
    var g = faceCv.getContext('2d'), img = g.createImageData(TW, TH), d = img.data;
    var show = ST.faceMode || 'T';
    for (var j = 0; j < TH; j++) for (var i = 0; i < TW; i++) {
      var x = (i + 0.5) / TW * 290, h = 1 - (j + 0.5) / TH, f = field(x, h, 0, ST), c;
      if (show === 'phi') { var ph = f.phi; c = ph < 1 ? rampRGB(300 + ph * 1500) : rampRGB(1800 + Math.min(ph - 1, 1) * 900); }
      else if (show === 'U') c = rampRGB(300 + f.U * 25);
      else c = rampRGB(f.T);
      var o = ((TH - 1 - j) * TW + i) * 4; // canvas y down: h=1 top
      o = (j * TW + i) * 4;
      d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
    }
    g.putImageData(img, 0, 0); faceTex.flipY = true; faceTex.needsUpdate = true;
  }
  function paintSlice() {
    var g = slCv.getContext('2d'), w = slCv.width, h = slCv.height, img = g.createImageData(w, h), d = img.data;
    for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) {
      var th = (i + 0.5) / w * 360, s = ((th % 20) + 20) % 20 / 20; s = s > 0.5 ? 1 - s : s;
      var f = field(sliceX, (j + 0.5) / h, s, ST), c = rampRGB(f.T), o = (j * w + i) * 4;
      d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
    }
    g.putImageData(img, 0, 0); slTex.needsUpdate = true;
  }
  function paintHeat() {
    var g = heatCv.getContext('2d'), w = heatCv.width, h = heatCv.height, img = g.createImageData(w, h), d = img.data;
    for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) {
      var s = (i + 0.5) / w; s = s > 0.5 ? 1 - s : s;
      var x = (j + 0.5) / h * 290, f = field(x, 0.02, s, ST), tw = f.Twall;
      var k = clamp((tw - 800) / 900, 0, 1), o = (j * w + i) * 4;
      var c = rampRGB(1300 + k * 1300); var kk = k * k;
      d[o] = c[0] * kk; d[o + 1] = c[1] * kk; d[o + 2] = c[2] * kk; d[o + 3] = 255;
    }
    g.putImageData(img, 0, 0); heatTex.needsUpdate = true;
  }
  function recolorRibbons() {
    var col = ribGeo.attributes.color;
    for (var k = 0; k < ribRef.length; k++) {
      var p = ribRef[k], x = p[0], r = p[1], T;
      if (x < 0 || r > radiusAt(S.outerLiner, Math.min(Math.max(x, 0), 290)) || r < radiusAt(S.innerLiner, Math.min(Math.max(x, 0), 290))) T = ST.T3;
      else { var ri = radiusAt(S.innerLiner, x), ro = radiusAt(S.outerLiner, x); T = field(x, clamp((r - ri) / (ro - ri), 0, 1), 0, ST).T; }
      var c = rampRGB(Math.max(T, 300));
      var mul = T < 1000 ? 0.55 : 0.9;
      col.setXYZ(k, Math.pow(c[0] / 255, 2.2) * mul, Math.pow(c[1] / 255, 2.2) * mul, Math.pow(c[2] / 255, 2.2) * mul);
    }
    col.needsUpdate = true;
  }
  function flameLook() {
    var phi = (ST.far / FARST) / Math.max(ST.split.dome + 0.5 * ST.split.primary, 0.05);
    if (ST.arch === 'lean') phi = 0.6;
    if (ST.arch === 'rql') phi = 1.6;
    var mode = ST.mode; // 'premixed', 'diffusion', 'spray'
    var blue = new THREE.Color(0x6fa8ff), white = new THREE.Color(0xfff1d6), yel = new THREE.Color(0xffb347), org = new THREE.Color(0xff7a2e);
    var cA = new THREE.Color(), cB = new THREE.Color(), soot = 0, len = 0.95, wid = 0.62, I = 1;
    if (mode === 'premixed' || phi < 0.75) { cA.copy(blue); cB.copy(blue).lerp(white, 0.25); len = 0.55; wid = 0.5; I = 0.7; }
    else if (phi < 1.2) { var k = clamp((phi - 0.75) / 0.45, 0, 1); cA.copy(blue).lerp(white, k); cB.copy(white).lerp(yel, k * 0.6); I = 0.85 + 0.3 * k; }
    else { var k2 = clamp((phi - 1.2) / 0.8, 0, 1); cA.copy(yel).lerp(white, 0.35 * (1 - k2)); cB.copy(org).lerp(new THREE.Color(0xd8461a), k2); soot = k2; len = 1.0 + 0.4 * k2; I = 1.0; }
    if (mode === 'diffusion') { cA.copy(yel); cB.copy(org); len = 1.35; wid = 0.55; soot = Math.max(soot, 0.35); I = 1.15; }
    var heat = clamp((ST.far / 0.029), 0.25, 1.3);
    fx.flame.forEach(function (im, si) {
      var m = im.material, sp = m.userData.scale;
      m.uniforms.uLen.value = len * 0.95 * sp[0] * (0.75 + 0.25 * heat); m.uniforms.uWid.value = wid * 0.9 * sp[1];
      var cc = si === TIER.shells - 1 ? cA.clone().lerp(white, 0.4) : cA;
      m.uniforms.uColA.value.copy(cc).convertSRGBToLinear(); m.uniforms.uColB.value.copy(cB).convertSRGBToLinear();
      m.uniforms.uSoot.value = soot; m.uniforms.uI.value = I * sp[2] * (0.55 + 0.45 * heat) * (ST.boost || 1);
      m.uniforms.uTurb.value = ST.turb == null ? 0.6 : ST.turb;
    });
  }
  function setState(s) {
    s = s || {};
    for (var k in s) if (s[k] !== undefined) ST[k] = s[k];
    flameTarget = ST.lit === false ? 0 : 1;
    flameLook();
    if (layers.temperature) paintFaces();
    if (layers.slice) paintSlice();
    if (ST.heat) paintHeat();
    if (layers.air) recolorRibbons();
    [M.outerLiner, M.innerLiner].forEach(function (m) { m.emissiveIntensity = ST.heat ? 1.4 : (ST.lit === false ? 0 : 0.18); });
    if (ST.heat || true) paintHeat();
    sprayMat.uniforms.uSmd.value = ST.smd || 30;
    sprayMat.uniforms.uK.value = ST.K || 1.12;
  }
  var curArch = 'conv';
  function setInterior(arch) {
    if (arch === curArch) return; curArch = arch;
    ['outer', 'inner'].forEach(function (w) { var cv = linerCanvas(arch, w); linerAlpha[w].image = cv; linerAlpha[w].needsUpdate = true; });
    var sc = arch === 'lean' ? 1.35 : 1;
    for (var i = 0; i < N_INJ; i++) { var m = injMatrix(injAngles[i]).multiply(new THREE.Matrix4().makeTranslation(0, INJ_R * U, 0)).multiply(new THREE.Matrix4().makeScale(1, sc, sc)).multiply(new THREE.Matrix4().makeTranslation(0, -INJ_R * U, 0)); parts.swirler.setMatrixAt(i, m); }
    parts.swirler.instanceMatrix.needsUpdate = true;
    setState({ arch: arch });
  }
  function setLayer(name, on) {
    layers[name] = !!on;
    fx.ribbons.visible = layers.air; fx.spray.visible = layers.spray;
    fx.flame.forEach(function (m) { m.visible = layers.flame; });
    fx.faces.visible = layers.temperature;
    fx.slice.visible = layers.slice;
    Object.keys(fx.marks).forEach(function (k) { fx.marks[k].visible = layers.emissions; });
    fx.sound.visible = layers.sound;
    if (on) { if (name === 'temperature') paintFaces(); if (name === 'slice') paintSlice(); if (name === 'air') recolorRibbons(); }
  }
  function explode(k, offs) { // offs: optional { group: [x, y, z] } in scene units, replacing the built-in layout
    explodeK = clamp(k, 0, 1);
    if (offs) Object.keys(offs).forEach(function (g) { if (offsets[g]) offsets[g] = offs[g].slice(); });
    Object.keys(offsets).forEach(function (g) { var o = offsets[g]; groups[g].position.set(o[0] * explodeK, o[1] * explodeK, o[2] * explodeK); });
  }
  // sample points of each group's visible geometry, in the group's own frame (assembled), for screen-space layout
  function groupPoints(name, maxPer) {
    var out = [], g = groups[name]; if (!g) return out; maxPer = maxPer || 240;
    var v = new THREE.Vector3(), mi = new THREE.Matrix4();
    g.children.forEach(function (o) {
      if (!o.isMesh || o.userData.proxy || !o.geometry || (o.material && o.material.visible === false)) return;
      var pos = o.geometry.attributes.position, n = pos.count, inst = o.isInstancedMesh ? o.count : 1;
      var per = Math.max(8, Math.floor(maxPer / Math.max(1, Math.sqrt(inst)))), step = Math.max(1, Math.floor(n / per));
      for (var j = 0; j < inst; j++) {
        if (o.isInstancedMesh) o.getMatrixAt(j, mi);
        for (var i = (j * 7) % step; i < n; i += step) { v.fromBufferAttribute(pos, i); if (o.isInstancedMesh) v.applyMatrix4(mi); v.applyMatrix4(o.matrix); out.push(v.x, v.y, v.z); }
      }
    });
    return out;
  }
  function slice(x) { placeSlice(x); if (layers.slice) paintSlice(); }
  function setEmissionRates(r) { for (var k in r) emRates[k] = r[k]; }
  function setSound(o) { for (var k in o) sound[k] = o[k]; swMat.uniforms.uAmp.value = sound.amp; swMat.uniforms.uMode.value = sound.mode; swMat.uniforms.uW.value = sound.freq; }
  function stepMarks(dt, moving) {
    if (!layers.emissions) return;
    var births = { nox: [100, 175, 0.25, 0.75], co: [20, 120, 0.1, 0.9], uhc: [5, 60, 0.05, 0.95], soot: [25, 80, 0.3, 0.7] };
    Object.keys(fx.marks).forEach(function (k) {
      var im = fx.marks[k], arr = markState[k], n = 0, mtx = new THREE.Matrix4(), rate = emRates[k] * perKind * 0.9;
      var want = moving ? rate * dt : 0, spawned = 0;
      for (var i = 0; i < arr.length; i++) {
        var p = arr[i];
        if (!p.alive && spawned < want && Math.random() < 0.9) { var b = births[k]; p.alive = true; p.x = lerp(b[0], b[1], Math.random()); p.h = lerp(b[2], b[3], Math.random()); p.th = (Math.random() * 2 - 1) * 38 * DEG; p.age = 0; spawned++; }
        if (!p.alive) continue;
        if (moving) { var f = field(p.x, p.h, 0, ST); p.x += f.U * dt * 2.2 * (k === 'soot' ? 0.9 : 1); p.age += dt;
          if (k === 'co' && f.T > 1700 && p.x > 60 && Math.random() < dt * 1.8) p.alive = false;
          if (k === 'soot' && p.x > 120 && Math.random() < dt * 1.2 * (f.T > 1600 ? 1 : 0.2)) p.alive = false;
          if (k === 'uhc' && f.T > 1500 && Math.random() < dt * 1.5) p.alive = false;
          if (p.x > 300) { exitCount[k]++; p.alive = false; } }
        if (!p.alive) continue;
        var x = Math.min(p.x, 300), ri = radiusAt(S.innerLiner, Math.min(x, 290)), ro = radiusAt(S.outerLiner, Math.min(x, 290)), r = lerp(ri + 6, ro - 6, p.h);
        var pos = P3(x, r, p.th);
        mtx.makeRotationY(p.age * 3).setPosition(pos); im.setMatrixAt(n++, mtx);
      }
      im.count = n; im.instanceMatrix.needsUpdate = true;
    });
  }
  function update(t, dt, moving) {
    if (moving) uTime.value = t;
    flameK += (flameTarget - flameK) * Math.min(1, dt / 0.3 * 3);
    if (Math.abs(flameTarget - flameK) < 0.01) flameK = flameTarget;
    fx.flame.forEach(function (m) { m.visible = layers.flame && flameK > 0.02; m.scale.setScalar(1); });
    var I = flameK;
    fx.flame.forEach(function (m) { m.material.uniforms.uI.value = Math.max(0, m.material.uniforms.uI.value); m.material.userData.k = I; });
    // per-injector amplitude (sound pulsing)
    var amp = tdGeo.attributes.aAmp;
    for (var i = 0; i < N_INJ; i++) {
      var th = injAngles[i], p = sound.amp > 0 ? (sound.mode < 0.5 ? Math.cos(th) * Math.cos(sound.freq * t) : Math.cos(th - sound.freq * t)) : 0;
      amp.array[i] = flameK * (1 + 0.8 * sound.amp * p);
    }
    amp.needsUpdate = true;
    stepMarks(dt, moving);
    var fade = 1 - explodeK; fx.ribbons.material.uniforms.uMove.value = moving ? 1 : 0;
    groups.gFx.visible = fade > 0.15;
  }
  /* checks used by the page's self-test */
  function holeCount() { // holes per 20 degree period in the conventional pattern, times 18 periods
    var per = { conv: [2, 2], rql: [2, 0], lean: [0, 1] }[ST.arch || 'conv'] || [2, 2];
    return { primary: per[0] * N_INJ, dilution: per[1] * N_INJ };
  }
  function exposedInjectors() { var n = 0; for (var i = 0; i < N_INJ; i++) { var a = ((injAngles[i] / DEG + 180) % 360 + 360) % 360 - 180; if (Math.abs(a) <= CUT_LINER + 0.01) n++; } return n; }
  function explodeCheck() { // meridional outlines of each group, moved by the exploded offsets; no two groups may touch
    var oc = S.outerCasing, ic = S.innerCasing, on = splitAt(oc), inn = splitAt(ic);
    var L = { gCasing: [oc.slice(on), [[38, 470], [38, 560]]], gInnerCasing: [ic.slice(inn)], gDiffuser: [oc.slice(0, on + 1), ic.slice(0, inn + 1), [[-160, 392], [-120, 408]]], gCowl: [sampleProfile(PROFILE.outerCowl, 6), sampleProfile(PROFILE.innerCowl, 6)],
      gInj: [[[-40, 575], [-40, 430], [-8, 400]], [[-60, 575], [-20, 575]]], gDome: [[[-6, 340], [6, 460]], [[0, 385], [0, 415]]], gOuterLiner: [S.outerLiner], gInnerLiner: [S.innerLiner], gNGV: [[[300, 405], [300, 455]], [[345, 388], [345, 472]]] };
    var segs = []; Object.keys(L).forEach(function (g) { var o = offsets[g]; L[g].forEach(function (pl) { var pts = pl.filter(function (p) { return Array.isArray(p); }); for (var i = 0; i + 1 < pts.length; i++) segs.push({ g: g, a: [pts[i][0] + o[0] * 100, pts[i][1] + o[1] * 100], b: [pts[i + 1][0] + o[0] * 100, pts[i + 1][1] + o[1] * 100] }); }); });
    function dPS(p, a, b) { var vx = b[0] - a[0], vy = b[1] - a[1], l = vx * vx + vy * vy, t = l ? clamp(((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / l, 0, 1) : 0; return Math.hypot(p[0] - a[0] - t * vx, p[1] - a[1] - t * vy); }
    function cross(a, b, c, d) { var o = function (p, q, r) { return Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])); }; return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; }
    var bad = {}, minGap = 1e9;
    for (var i = 0; i < segs.length; i++) for (var j = i + 1; j < segs.length; j++) { var A = segs[i], Bq = segs[j]; if (A.g === Bq.g) continue;
      var d = cross(A.a, A.b, Bq.a, Bq.b) ? 0 : Math.min(dPS(A.a, Bq.a, Bq.b), dPS(A.b, Bq.a, Bq.b), dPS(Bq.a, A.a, A.b), dPS(Bq.b, A.a, A.b));
      minGap = Math.min(minGap, d); if (d < 4) bad[A.g + '/' + Bq.g] = 1; }
    var k = Object.keys(bad); return { ok: !k.length, detail: k.length ? 'touching: ' + k.join(', ') : 'closest gap ' + minGap.toFixed(0) + ' mm' };
  }
  function stats() {
    var tris = 0, calls = 0;
    group.traverse(function (o) {
      if (!o.isMesh && !o.isPoints) return; if (!o.visible || (o.material && o.material.visible === false)) return;
      var vis = true, p = o; while (p) { if (!p.visible) { vis = false; break; } p = p.parent; } if (!vis) return;
      calls++;
      var g = o.geometry, n = g.index ? g.index.count / 3 : g.attributes.position.count / 3; if (o.isPoints) n = 0;
      tris += n * (o.isInstancedMesh ? o.count : 1);
    });
    return { tris: Math.round(tris), calls: calls };
  }
  function dispose() { disposables.forEach(function (d) { try { d.dispose(); } catch (e) {} }); group.removeFromParent && group.removeFromParent(); }
  setState({}); explode(0); setLayer('flame', true);
  return { group: group, parts: parts, groups: groups, proxies: proxies, anchors: anchors, layers: layers, fx: fx, state: ST, exitCount: exitCount,
    setState: setState, setLayer: setLayer, explode: explode, slice: slice, setInterior: setInterior, setEmissionRates: setEmissionRates, setSound: setSound,
    update: update, stats: stats, holeCount: holeCount, exposedInjectors: exposedInjectors, explodeCheck: explodeCheck, groupPoints: groupPoints, getOffsets: function () { return JSON.parse(JSON.stringify(offsets)); }, dispose: dispose, uTime: uTime, getSliceX: function () { return sliceX; }, P3: P3, tier: tier };
}
var JetCombustor = { VERSION: VERSION, PROFILE: PROFILE, SAMPLED: S, N_INJ: N_INJ, INJ_R: INJ_R, CUT_CASING: CUT_CASING, CUT_LINER: CUT_LINER, SLOTS: SLOTS,
  sampleProfile: sampleProfile, radiusAt: radiusAt, linerH: linerH, build: build, field: field, airFrac: airFrac, rampRGB: rampRGB };
root.JetCombustor = JetCombustor;
})(typeof window !== 'undefined' ? window : this);
/*</combustor-model>*/
