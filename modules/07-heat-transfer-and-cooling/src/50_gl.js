/* ================================================================
   3D world (three.js r147): scene A blade, scene B disc rig, scene C liner
   ================================================================ */
const GL = (() => {
  let T = null, rd, scene, cam, ctl, cv, ready = false;
  const G = {}; let prePose = null, poseName = 'hero', flight = null, fade = null, explodeK = 0, meltK = 0, lastScene = '';
  const TIER = { high: { ns: 30, cool: 900, gas: 420, ribs: 12, pr: 2 }, medium: { ns: 24, cool: 520, gas: 240, ribs: 9, pr: 1.5 }, low: { ns: 14, cool: 250, gas: 110, ribs: 5, pr: 1 } };
  const U = { uMode: { value: 0 }, uMelt: { value: 0 }, uIso: { value: 0 }, uLab: { value: 0 }, uLcT: { value: 0 }, uXray: { value: 0 }, uCutCol: { value: null }, uCut: { value: 0 } };
  const V3 = (x, y, z) => new T.Vector3(x, y, z);
  const fromArr = a => V3(a[0], a[1], a[2]);
  /* ---------- shader patches shared by every blade material ---------- */
  let planeA = null;
  const GLSL_RAMP = `
    vec3 incC(float T){ vec3 c=vec3(.431,.416,.4);
      c=mix(c,vec3(.478,.29,.235),clamp((T-1000.)/150.,0.,1.)); c=mix(c,vec3(.769,.278,.169),clamp((T-1150.)/150.,0.,1.));
      c=mix(c,vec3(1.,.478,.18),clamp((T-1300.)/150.,0.,1.)); c=mix(c,vec3(1.,.824,.478),clamp((T-1450.)/150.,0.,1.));
      c=mix(c,vec3(1.,.945,.839),clamp((T-1600.)/150.,0.,1.)); return pow(c,vec3(2.2)); }
    float incE(float T){ return clamp((T-1000.)/150.,0.,1.)*.15+clamp((T-1150.)/150.,0.,1.)*.35+clamp((T-1300.)/150.,0.,1.)*.4+clamp((T-1450.)/150.,0.,1.)*.4+clamp((T-1600.)/150.,0.,1.)*.3; }
    vec3 infC(float T){ float x = clamp((T - 1000.) / 450., 0., 1.); vec3 c = vec3(.106,.047,.255);
      c = mix(c, vec3(.29,.047,.42), smoothstep(0., .18, x)); c = mix(c, vec3(.647,.173,.376), smoothstep(.18, .42, x)); c = mix(c, vec3(.812,.267,.275), smoothstep(.42, .58, x));
      c = mix(c, vec3(.929,.412,.145), smoothstep(.58, .74, x)); c = mix(c, vec3(.984,.608,.024), smoothstep(.74, .88, x)); c = mix(c, vec3(.988,1.,.643), smoothstep(.88, 1., x)); return pow(c, vec3(2.2)); }
    vec3 sciC(float T){ vec3 c = T<1300. ? mix(vec3(.247,.612,1.),vec3(1.),clamp((T-900.)/400.,0.,1.)) : mix(vec3(1.),vec3(1.,.165,.102),clamp((T-1300.)/600.,0.,1.)); return pow(c,vec3(2.2)); }`;
  const VPROJ = `vec4 mvPosition = vec4( transformed, 1.0 );
    #ifdef USE_INSTANCING
    mvPosition = instanceMatrix * mvPosition;
    #endif
    float vv_ = clamp(mvPosition.y / 5.0, 0.0, 1.0);
    mvPosition.xyz += uMelt * (vv_ * vv_ * vec3(0.0, -0.5, 0.0) + vv_ * vv_ * vec3(0.9, 0.0, 0.2));
    mvPosition = modelViewMatrix * mvPosition;
    gl_Position = projectionMatrix * mvPosition;`;
  /* kind: 'metal' | 'coat' | 'bond' | 'cav' | 'plain' */
  function bladeMat(kind, o) {
    const coatLike = kind === 'coat';
    const m = new T.MeshStandardMaterial(Object.assign({ color: 0x9c968e, metalness: coatLike ? 0 : 0.85, roughness: coatLike ? 0.92 : 0.34, side: T.DoubleSide }, o || {}));
    const thermal = kind === 'metal' || kind === 'coat', hasN = thermal || kind === 'bond';
    m.userData.uEx = { value: 0 };
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U); sh.uniforms.uEx = m.userData.uEx;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
        uniform float uMelt; uniform float uEx; ${hasN ? 'attribute vec3 aN;' : ''} ${thermal ? 'attribute float aT; attribute float aH; varying float vT; varying float vH;' : ''}`)
        .replace('#include <project_vertex>', (hasN ? 'transformed += aN * uEx;\n' : '') + VPROJ + (thermal ? '\nvT = aT; vH = aH;' : ''));
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        uniform float uMode, uIso, uLab, uLcT, uXray, uCut; uniform vec3 uCutCol; ${thermal ? 'varying float vT; varying float vH;' : ''}` + GLSL_RAMP)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        ${thermal ? `
        float Tm = vT; vec3 hc = infC(Tm);
        if (uLab > 0.5) {
          float tc = pow(0.48 * 570.0 / max(vH, 1.0), 2.0); float r = uLcT / tc;
          vec3 lc = r < 1.0 ? vec3(0.0) : r < 1.15 ? vec3(0.95, 0.12, 0.06) : r < 1.3 ? vec3(0.12, 0.9, 0.25) : r < 1.7 ? vec3(0.12, 0.35, 1.0) : vec3(0.05, 0.08, 0.35);
          float has = r < 1.0 ? 0.0 : 1.0;
          diffuseColor.rgb = mix(vec3(0.62, 0.7, 0.78), lc, has * 0.85); totalEmissiveRadiance = lc * 0.75 * has + vec3(0.05, 0.07, 0.09);
        } else if (uMode > 1.5) {
          diffuseColor.rgb = hc * 0.25; totalEmissiveRadiance = hc * 0.85;
          float q = Tm / 50.0, f = fract(q), w = fwidth(q) * 1.1; float l = (1.0 - smoothstep(0.0, w, min(f, 1.0 - f))) * (1.0 - smoothstep(0.4, 1.2, fwidth(q)));
          totalEmissiveRadiance = mix(totalEmissiveRadiance, vec3(0.9), l * 0.35);
          float lim = abs(Tm - 1300.0) / max(fwidth(Tm), 0.01); totalEmissiveRadiance = mix(totalEmissiveRadiance, vec3(1.0), (1.0 - smoothstep(0.6, 1.8, lim)) * 0.9);
        }
        else { vec3 ic = incC(Tm); float k = smoothstep(1000.0, 1300.0, Tm); diffuseColor.rgb = mix(diffuseColor.rgb, ic, k * ${coatLike ? '0.45' : '0.8'}); totalEmissiveRadiance = ic * incE(Tm) * ${coatLike ? '0.3' : '0.85'}; }
        if (!gl_FrontFacing) { vec3 cc = uMode > 1.5 ? hc : ${coatLike ? 'vec3(0.86, 0.83, 0.76)' : 'mix(uCutCol, incC(Tm), smoothstep(1100.0, 1400.0, Tm))'}; diffuseColor.rgb = cc * 0.35; totalEmissiveRadiance = cc * 0.6; }
        ` : ''}
        ${kind === 'cav' ? `if (gl_FrontFacing && uCut > 0.5) { diffuseColor.rgb = uCutCol * 0.4; totalEmissiveRadiance = uCutCol * 0.45; } else { totalEmissiveRadiance = diffuseColor.rgb * 0.45; }` : ''}`)
        .replace('#include <output_fragment>', `${kind === 'metal' ? 'float fr = 1.0 - abs(dot(normalize(vViewPosition), normal)); diffuseColor.a = mix(diffuseColor.a, 0.62, pow(fr, 2.0) * uXray); diffuseColor.a = mix(diffuseColor.a, 0.92, smoothstep(1350.0, 1750.0, vT) * uXray); if (uLab > 0.5) diffuseColor.a = 0.82;' : ''}
        #include <output_fragment>`);
    };
    return m;
  }
  /* ---------- scene A geometry ---------- */
  const NU = () => S.tier === 'low' ? 64 : 96;
  function spanStations(ns) { const v = [-0.02, 0, 0.012, 0.026, 0.045]; const n = ns - v.length; for (let i = 1; i <= n; i++) v.push(0.045 + (1 - 0.045) * i / n); return v; }
  /* build a buffer geometry from triangles, fixing each winding to face `want` (a function of the centroid or a vector) */
  function triGeo(tris, extra) {
    const pos = [], uv = [], aN = [];
    tris.forEach(([A, B, Cc, want]) => {
      const ab = [B.p[0] - A.p[0], B.p[1] - A.p[1], B.p[2] - A.p[2]], ac = [Cc.p[0] - A.p[0], Cc.p[1] - A.p[1], Cc.p[2] - A.p[2]];
      const n = [ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2], ab[0] * ac[1] - ab[1] * ac[0]];
      const L = [A, n[0] * want[0] + n[1] * want[1] + n[2] * want[2] < 0 ? Cc : B, n[0] * want[0] + n[1] * want[1] + n[2] * want[2] < 0 ? B : Cc];
      L.forEach(q => { pos.push(q.p[0], q.p[1], q.p[2]); uv.push(q.uv[0], q.uv[1]); aN.push(want[0], want[1], want[2]); });
    });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('aN', new T.Float32BufferAttribute(aN.map(x => x * 0), 3));
    const n = pos.length / 3; g.setAttribute('aT', new T.Float32BufferAttribute(new Float32Array(n).fill(1300), 1)); g.setAttribute('aH', new T.Float32BufferAttribute(new Float32Array(n).fill(100), 1));
    g.computeVertexNormals(); return g;
  }
  const nW = (u, v) => { const n = GEO.nrmU(u, GEO.cs(v)), a = GEO.stag(v); return [n[0] * Math.cos(a) + n[1] * Math.sin(a), 0, -n[0] * Math.sin(a) + n[1] * Math.cos(a)]; };
  const hFac = u => 0.72 + 0.95 * Math.exp(-Math.pow((u - 0.5) / 0.045, 2)) + 0.30 * PHYS.sstep(0.60, 0.70, u) + 0.35 * Math.pow(Math.max(0, (0.5 - u) / 0.5), 1.5);
  /* the aerofoil skin at outward offset `off`, closed round the loop */
  function skinGeo(off, ns, nu) {
    const vs = spanStations(ns), pos = [], uv = [], aN = [], idx = [], n1 = nu + 1;
    vs.forEach(v => { for (let i = 0; i <= nu; i++) { const u = i / nu, p = GEO.atU(u, v, off), n = nW(u, Math.max(v, 0)); pos.push(p[0], p[1], p[2]); uv.push(u, clamp(v, 0, 1)); aN.push(n[0], 0, n[2]); } });
    for (let s = 0; s < vs.length - 1; s++) for (let i = 0; i < nu; i++) { const a = s * n1 + i, b = a + 1, c = a + n1, d = c + 1; idx.push(a, b, c, b, d, c); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('aN', new T.Float32BufferAttribute(aN, 3)); g.setIndex(idx);
    /* outward check on one mid triangle */
    const P = pos, k = Math.floor(idx.length / 2 / 6) * 6, ia = idx[k] * 3, ib = idx[k + 1] * 3, ic = idx[k + 2] * 3;
    const ab = [P[ib] - P[ia], P[ib + 1] - P[ia + 1], P[ib + 2] - P[ia + 2]], ac = [P[ic] - P[ia], P[ic + 1] - P[ia + 1], P[ic + 2] - P[ia + 2]];
    const fn = [ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2], ab[0] * ac[1] - ab[1] * ac[0]];
    if (fn[0] * aN[ia] + fn[2] * aN[ia + 2] < 0) for (let q = 0; q < idx.length; q += 3) { const t = idx[q + 1]; idx[q + 1] = idx[q + 2]; idx[q + 2] = t; }
    g.setIndex(idx);
    const n = pos.length / 3; g.setAttribute('aT', new T.Float32BufferAttribute(new Float32Array(n).fill(1300), 1));
    const aH = new Float32Array(n); for (let q = 0; q < n; q++) aH[q] = 100 * hFac(uv[q * 2]); g.setAttribute('aH', new T.Float32BufferAttribute(aH, 1));
    g.computeVertexNormals(); return g;
  }
  /* squealer tip: rim top, inner rim wall, recessed floor */
  function tipGeo(nu) {
    const v = 1, y0 = GEO.SPAN, y1 = GEO.SPAN - 0.16, cs = GEO.cs(1), tris = [];
    const O = [], I = [], I2 = [], loc = [];
    for (let i = 0; i < nu; i++) { const u = i / nu, o = GEO.atU(u, v, 0), pi = GEO.ptU(u, cs, -0.1 * 0 - GEO.W * 0.8), wi = GEO.toW(pi, v); O.push({ p: o, uv: [u, 1] }); I.push({ p: wi, uv: [u, 1] }); I2.push({ p: [wi[0], y1, wi[2]], uv: [u, 0.97] }); loc.push(new T.Vector2(pi[0], pi[1])); }
    for (let i = 0; i < nu; i++) { const j = (i + 1) % nu; tris.push([O[i], O[j], I[i], [0, 1, 0]], [O[j], I[j], I[i], [0, 1, 0]]);
      const n = nW(i / nu, 1); const want = [-n[0], 0, -n[2]]; tris.push([I[i], I[j], I2[i], want], [I[j], I2[j], I2[i], want]); }
    const fl = T.ShapeUtils.triangulateShape(loc, []); fl.forEach(([a, b, c]) => tris.push([I2[a], I2[b], I2[c], [0, 1, 0]]));
    return triGeo(tris);
  }
  /* coolant passage: tube through span stations, caps triangulated */
  function cavGeo(cv, ns) {
    const n = 14, pts2 = GEO.cavPoly(cv, 1, n).length, pos = [], col = [], idx = [], vs = [];
    for (let s = 0; s < ns; s++) vs.push(lerp(cv.v0, cv.v1, s / (ns - 1)));
    const rings = vs.map(v => GEO.cavPoly(cv, GEO.cs(v), n));
    rings.forEach((P, s) => P.forEach(p => { const w = GEO.toW(p, vs[s]); pos.push(w[0], w[1], w[2]); col.push(0.25, 0.6, 1); }));
    const m = pts2;
    for (let s = 0; s < ns - 1; s++) for (let i = 0; i < m; i++) { const a = s * m + i, b = s * m + (i + 1) % m, c = a + m, d = b + m; idx.push(a, b, c, b, d, c); }
    [0, ns - 1].forEach(s => { const tri = T.ShapeUtils.triangulateShape(rings[s].map(p => new T.Vector2(p[0], p[1])), []); tri.forEach(([a, b, c]) => idx.push(s * m + a, s * m + b, s * m + c)); });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx);
    /* orient the tube outward from the passage centre */
    const p = pos, ix = idx, A = V3(p[ix[0] * 3], p[ix[0] * 3 + 1], p[ix[0] * 3 + 2]), B = V3(p[ix[1] * 3], p[ix[1] * 3 + 1], p[ix[1] * 3 + 2]), Cc = V3(p[ix[2] * 3], p[ix[2] * 3 + 1], p[ix[2] * 3 + 2]);
    const cc = fromArr(GEO.toW(GEO.camber((cv.ta + cv.tb) / 2, GEO.cs(vs[0])), vs[0])); cc.y = A.y;
    const side = (ns - 1) * m * 6;
    if (B.clone().sub(A).cross(Cc.clone().sub(A)).dot(A.clone().sub(cc)) < 0) for (let k = 0; k < side; k += 3) { const t = ix[k + 1]; ix[k + 1] = ix[k + 2]; ix[k + 2] = t; }
    for (let k = side; k < ix.length; k += 3) { const a = V3(p[ix[k] * 3], p[ix[k] * 3 + 1], p[ix[k] * 3 + 2]), b = V3(p[ix[k + 1] * 3], p[ix[k + 1] * 3 + 1], p[ix[k + 1] * 3 + 2]), c = V3(p[ix[k + 2] * 3], p[ix[k + 2] * 3 + 1], p[ix[k + 2] * 3 + 2]); const top = a.y > (vs[0] + vs[ns - 1]) * GEO.SPAN / 2; if ((b.clone().sub(a).cross(c.clone().sub(a)).y < 0) === top) { const t = ix[k + 1]; ix[k + 1] = ix[k + 2]; ix[k + 2] = t; } }
    g.setIndex(ix); g.computeVertexNormals(); g.userData.cv = cv; g.userData.ns = ns; return g;
  }
  function inst(geo, mat, list) { const m = new T.InstancedMesh(geo, mat, Math.max(1, list.length)); const o = new T.Object3D(); list.forEach((f, i) => { f(o); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.count = list.length; return m; }
  const orientTo = (o, a, b) => { const d = b.clone().sub(a); o.position.copy(a.clone().add(b).multiplyScalar(0.5)); o.quaternion.setFromUnitVectors(V3(0, 1, 0), d.clone().normalize()); o.scale.set(1, d.length(), 1); };
  /* context material: fades out with distance from the hero blade */
  function ghostMat(color, op, o) {
    const m = new T.MeshStandardMaterial(Object.assign({ color, metalness: 0.6, roughness: 0.5, transparent: true, opacity: op, depthWrite: false, side: T.DoubleSide }, o || {}));
    m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <project_vertex>', '#include <project_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <output_fragment>', 'diffuseColor.a *= 1.0 - smoothstep(2.2, 5.2, abs(vWp.z));\n#include <output_fragment>'); };
    return m;
  }
  /* platform (annulus-sector parallelogram), shank with damper pocket, three-lobe fir-tree */
  function baseGeo() {
    const loop = []; for (let i = 0; i < 64; i++) loop.push(GEO.atU(i / 64, 0, 0));
    const xs = loop.map(p => p[0]), x0 = Math.min(...xs) - 0.35, x1 = Math.max(...xs) + 0.3;
    const le = GEO.atU(0.5, 0), te = GEO.atU(0, 0), zc = x => lerp(le[2], te[2], clamp((x - le[0]) / (te[0] - le[0]), -0.3, 1.3)) * 0.55;
    const P = GEO.PITCH / 2, Rr = 18;
    const sh = new T.Shape(); sh.moveTo(x0, zc(x0) - P); sh.lineTo(x1, zc(x1) - P); sh.lineTo(x1, zc(x1) + P); sh.lineTo(x0, zc(x0) + P); sh.lineTo(x0, zc(x0) - P);
    const pg = new T.ExtrudeGeometry(sh, { depth: 0.32, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2, steps: 1, curveSegments: 4 });
    pg.rotateX(Math.PI / 2); /* (x, z) plane, extruded down −y */
    const pa = pg.attributes.position; for (let i = 0; i < pa.count; i++) { const z = pa.getZ(i); pa.setY(i, pa.getY(i) - z * z / (2 * Rr)); } pg.computeVertexNormals();
    /* shank and fir-tree in the (z, y) plane, extruded axially */
    const zm = zc((x0 + x1) / 2), L = (x1 - x0) - 0.5;
    const ft = new T.Shape(); const nk = 0.42, y0 = -0.3, yS = -1.25;
    ft.moveTo(-0.62, y0); ft.lineTo(-0.62, y0 - 0.32); ft.lineTo(-0.45, y0 - 0.4); ft.lineTo(-nk, yS);
    const lobes = [[0.74, 0.40], [0.60, 0.30], [0.46, 0.20]]; let y = yS;
    lobes.forEach(([w, n2], i) => { ft.quadraticCurveTo(-w - 0.08, y - 0.12, -w, y - 0.2); ft.quadraticCurveTo(-w + 0.05, y - 0.32, -n2, y - 0.38); y -= 0.38; });
    ft.quadraticCurveTo(-0.16, y - 0.16, 0, y - 0.16); ft.quadraticCurveTo(0.16, y - 0.16, 0.2, y);
    y = yS - 0.38 * 3; for (let i = 2; i >= 0; i--) { const [w, n2] = lobes[i]; const yt = y + 0.38; ft.quadraticCurveTo(w - 0.05, yt - 0.06, w, yt - 0.18); ft.quadraticCurveTo(w + 0.08, yt - 0.26, i ? lobes[i - 1][1] : nk, yt); y = yt; }
    ft.lineTo(0.45, y0 - 0.4); ft.lineTo(0.62, y0 - 0.32); ft.lineTo(0.62, y0); ft.lineTo(-0.62, y0);
    const fg = new T.ExtrudeGeometry(ft, { depth: L, bevelEnabled: false, curveSegments: 6 }); fg.rotateY(Math.PI / 2); fg.translate(x0 + 0.25, 0, zm);
    /* damper pockets: shallow dark recesses under the platform overhang */
    const dp = new T.BoxGeometry(L * 0.7, 0.22, 0.05); const dA = dp.clone().translate((x0 + x1) / 2, -0.47, zm - 0.6), dB = dp.clone().translate((x0 + x1) / 2, -0.47, zm + 0.6);
    return { plat: pg, tree: fg, pockets: [dA, dB], x0, x1, zm, zc };
  }
  function buildA() {
    const t = TIER[S.tier] || TIER.medium, ns = t.ns, nu = NU(), A = new T.Group(); G.A = A;
    U.uCutCol.value = new T.Color(0xc4c0b8).convertSRGBToLinear();
    const mMetal = bladeMat('metal', { transparent: true }), mCoat = bladeMat('coat', { color: 0xd6ccb8 }), mBond = bladeMat('bond', { color: 0xc9963a, roughness: 0.5, metalness: 0.6 }), mCav = bladeMat('cav', { vertexColors: true, color: 0xffffff, metalness: 0, roughness: 0.55, transparent: true, opacity: 0.92 }), mRib = bladeMat('plain', { color: 0xb3ada4, metalness: 0.7, roughness: 0.4 });
    G.mats = { mMetal, mCoat, mBond, mCav, mRib };
    const skin = skinGeo(0, ns, nu);
    G.metal = [new T.Mesh(skin, mMetal), new T.Mesh(tipGeo(nu), mMetal)];
    G.coat = [new T.Mesh(skinGeo(0.03, ns, nu), mCoat)];
    G.bond = [new T.Mesh(skinGeo(0.012, Math.max(10, ns - 8), nu), mBond)];
    G.metal.forEach(m => m.renderOrder = 5);
    [...G.metal, ...G.coat, ...G.bond].forEach(m => A.add(m));
    G.cav = GEO.CAV.map(cv => { const m = new T.Mesh(cavGeo(cv, S.tier === 'low' ? 8 : 14), mCav); A.add(m); return m; });
    /* ribs: 45° trips on both walls of the serpentine passes */
    const rl = []; GEO.CAV.filter(c => c.k === 'serp').forEach((cv, k) => [1, -1].forEach(sd => { for (let i = 0; i < t.ribs; i++) { const v = 0.1 + i * (0.8 / (t.ribs - 1)); rl.push(o => { const a = fromArr(GEO.at(cv.ta + 0.012, sd, v, 0, 1)), b = fromArr(GEO.at(cv.tb - 0.012, sd, v, 0, 1)); const c0 = fromArr(GEO.camW((cv.ta + cv.tb) / 2, v)); const mid = a.clone().add(b).multiplyScalar(.5); mid.lerp(c0, 0.06); const ch = b.clone().sub(a); const len = ch.length() * 1.3; const dir = ch.normalize().multiplyScalar(Math.SQRT1_2).add(V3(0, (k % 2 ? 1 : -1) * Math.SQRT1_2, 0)).normalize(); o.position.copy(mid); o.quaternion.setFromUnitVectors(V3(1, 0, 0), dir); o.scale.set(len, 1, 1); }); } }));
    G.ribs = inst(new T.BoxGeometry(1, 0.05, 0.05), mRib, rl); A.add(G.ribs);
    /* pin fins across the trailing-edge passage */
    const pl = []; const rows = S.tier === 'low' ? [0.79, 0.85, 0.91] : [0.78, 0.82, 0.86, 0.9, 0.935], nsp = S.tier === 'low' ? 9 : 16;
    rows.forEach((tt, r) => { for (let j = 0; j < nsp; j++) { const v = 0.08 + (j + (r % 2) * 0.5) * (0.84 / nsp); pl.push(o => orientTo(o, fromArr(GEO.at(tt, 1, v, 0, 2)), fromArr(GEO.at(tt, -1, v, 0, 2)))); } });
    G.pins = inst(new T.CylinderGeometry(0.045, 0.045, 1, 8, 1, true), mRib, pl); A.add(G.pins);
    /* crossover holes C2 → C1 */
    const xl = []; for (let j = 0; j < 12; j++) { const v = 0.08 + j * 0.072; xl.push(o => orientTo(o, fromArr(GEO.camW(0.17, v)), fromArr(GEO.camW(0.1, v)))); }
    G.cross = inst(new T.CylinderGeometry(0.035, 0.035, 1, 8, 1, true), bladeMat('cav', { color: 0x7fb2ff }), xl); A.add(G.cross);
    /* film holes: dark inclined breakouts, fan-shaped where shaped */
    const round = new T.CircleGeometry(1, 18), fan = (() => { const s = new T.Shape(); s.moveTo(-0.35, -0.35); s.absarc(-0.35, 0, 0.35, -Math.PI / 2, -Math.PI * 1.5, true); s.lineTo(0.75, 0.7); s.quadraticCurveTo(0.95, 0, 0.75, -0.7); s.lineTo(-0.35, -0.35); return new T.ShapeGeometry(s, 8); })();
    const mHole = new T.MeshBasicMaterial({ color: 0x06080b, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: T.DoubleSide });
    const holeXf = (rw, v, off) => o => { const p = fromArr(GEO.atU(rw.u, v, off)), n = fromArr(nW(rw.u, v)).normalize(); let tg; if (rw.grp === 'sh') tg = V3(0, 1, 0); else { const q = fromArr(GEO.atU(rw.u + (rw.u < 0.5 ? -0.004 : 0.004), v, off)); tg = q.sub(p).normalize(); }
      tg.sub(n.clone().multiplyScalar(tg.dot(n))).normalize(); const bt = n.clone().cross(tg).normalize(); o.position.copy(p); o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(tg, bt, n));
      if (rw.grp === 'te') o.scale.set(0.13, 0.05, 1); else if (rw.shaped) o.scale.set(0.075, 0.05, 1); else o.scale.set(0.05, 0.024, 1); };
    const lists = { metal: { r: [], f: [] }, coat: { r: [], f: [] } };
    ROWS.forEach(rw => { for (let j = 0; j < rw.n; j++) { const v = holeV(rw, j); ['metal', 'coat'].forEach(k => (rw.shaped ? lists[k].f : lists[k].r).push(holeXf(rw.grp === 'te' ? Object.assign({}, rw, { u: 0.045 }) : rw, v, k === 'metal' ? 0.004 : 0.034))); } });
    G.holesM = [inst(round, mHole, lists.metal.r), inst(fan, mHole, lists.metal.f)]; G.holesC = [inst(round, mHole, lists.coat.r), inst(fan, mHole, lists.coat.f)];
    [...G.holesM, ...G.holesC].forEach(m => A.add(m)); G.decals = G.holesM[0];
    /* dust holes in the squealer floor */
    const dh = new T.Mesh(new T.CircleGeometry(0.05, 12), mHole); const dpos = GEO.camW(0.3, 1); dh.position.set(dpos[0], GEO.SPAN - 0.155, dpos[2]); dh.rotation.x = -Math.PI / 2; A.add(dh);
    const dh2 = dh.clone(); const d2 = GEO.camW(0.55, 1); dh2.position.set(d2[0], GEO.SPAN - 0.155, d2[2]); A.add(dh2); G.dust = [dh, dh2];
    /* platform, shank, fir-tree root */
    const mRoot = new T.MeshStandardMaterial({ color: 0x6a645d, metalness: 0.8, roughness: 0.48, envMapIntensity: 0.55 });
    const bg = baseGeo(); G.baseInfo = bg;
    G.base = new T.Group(); G.base.add(new T.Mesh(bg.plat, mRoot)); G.base.add(new T.Mesh(bg.tree, mRoot));
    const mPocket = new T.MeshBasicMaterial({ color: 0x14161a }); bg.pockets.forEach(p => G.base.add(new T.Mesh(p, mPocket)));
    /* coolant inlets at the root face */
    [0.06, 0.225, 0.385].forEach(tt => { const c = GEO.camW(tt, 0); const m = new T.Mesh(new T.CircleGeometry(0.11, 16), new T.MeshBasicMaterial({ color: 0x3f9cff })); m.position.set(c[0], -2.565, bg.zm); m.rotation.x = Math.PI / 2; G.base.add(m); });
    A.add(G.base);
    /* context: neighbours, disc rim, casing (fade with distance) */
    G.ctx = new T.Group();
    const gm = ghostMat(0x8f8a84, 0.085), gskin = skinGeo(0, 10, 48);
    [-1, 1].forEach(k => { const m = new T.Mesh(gskin, gm); m.position.z = k * GEO.PITCH; G.ctx.add(m); const p = new T.Mesh(bg.plat, gm); p.position.z = k * GEO.PITCH; G.ctx.add(p); });
    const rimG = new T.BoxGeometry(bg.x1 - bg.x0, 2.3, 9, 1, 1, 24); rimG.translate((bg.x0 + bg.x1) / 2, -1.5, 0); const ra = rimG.attributes.position; for (let i = 0; i < ra.count; i++) { const z = ra.getZ(i); ra.setY(i, ra.getY(i) - z * z / 36); } rimG.computeVertexNormals();
    G.ctx.add(new T.Mesh(rimG, ghostMat(0x5f5b57, 0.12)));
    const casG = new T.BoxGeometry(bg.x1 - bg.x0 + 1.6, 0.1, 9, 1, 1, 24); casG.translate((bg.x0 + bg.x1) / 2, GEO.SPAN + 0.2, 0); const ca = casG.attributes.position; for (let i = 0; i < ca.count; i++) { const z = ca.getZ(i); ca.setY(i, ca.getY(i) - z * z / 46); } casG.computeVertexNormals();
    G.ctx.add(new T.Mesh(casG, ghostMat(0x6f7884, 0.05)));
    A.add(G.ctx);
    /* particles and gas */
    buildCool(t); buildGas(t);
    /* halo and glow shell (cheap bloom: additive Fresnel shell driven by temperature) */
    const c2 = D_.createElement('canvas'); c2.width = c2.height = 128; const x = c2.getContext('2d'); const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,170,90,0.95)'); gr.addColorStop(0.35, 'rgba(255,100,30,0.4)'); gr.addColorStop(1, 'rgba(255,60,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    G.haloTex = new T.CanvasTexture(c2);
    G.halo = new T.Sprite(new T.SpriteMaterial({ map: G.haloTex, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 })); G.halo.position.set(0.2, 3.0, -1.5); G.halo.scale.set(10, 10, 1); A.add(G.halo);
    G.glowMat = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uMelt: U.uMelt, uG: { value: 0 } },
      vertexShader: `attribute float aT; varying float vT; varying vec3 vN; varying vec3 vV; uniform float uMelt; void main(){ vT = aT; vec3 p = position + normal * 0.09; float vv_ = clamp(p.y / 5.0, 0.0, 1.0); p += uMelt * (vv_ * vv_ * vec3(0.0, -0.5, 0.0) + vv_ * vv_ * vec3(0.9, 0.0, 0.2)); vec4 mv = modelViewMatrix * vec4(p, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `varying float vT; varying vec3 vN; varying vec3 vV; uniform float uG; void main(){ float fr = pow(1.0 - abs(dot(vN, vV)), 1.6); float k = smoothstep(1250.0, 1700.0, vT); vec3 c = mix(vec3(1.0, 0.35, 0.08), vec3(1.0, 0.92, 0.75), smoothstep(1500.0, 1800.0, vT)); gl_FragColor = vec4(c, fr * k * uG); }` });
    G.glow = new T.Mesh(skin, G.glowMat); G.glow.renderOrder = 8; A.add(G.glow);
    /* molten droplets shed aft and outward */
    G.drops = mkPoints(48, 0.11); G.dp = Array.from({ length: 48 }, (_, i) => ({ s: Math.random(), u: Math.random(), j: 0.6 + Math.random() * 0.8 })); A.add(G.drops);
    /* wind tunnel (measurement chapter) */
    G.tunnel = new T.Group(); const tb = new T.BoxGeometry(10, 6.4, 6.4); const te = new T.LineSegments(new T.EdgesGeometry(tb), new T.LineBasicMaterial({ color: 0x9fb4cc, transparent: true, opacity: 0.55 })); te.position.set(0, 2.5, 0); G.tunnel.add(te);
    const glass = new T.Mesh(tb, new T.MeshBasicMaterial({ color: 0x6f8fb3, transparent: true, opacity: 0.05, depthWrite: false, side: T.BackSide })); glass.position.copy(te.position); G.tunnel.add(glass);
    const fl = new T.Mesh(new T.PlaneGeometry(10, 6.4), new T.MeshStandardMaterial({ color: 0x2a3038, roughness: 0.9, metalness: 0 })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, -0.7, 0); G.tunnel.add(fl);
    G.tunnel.visible = false; A.add(G.tunnel);
    scene.add(A);
  }
  /* ---------- particle helpers ---------- */
  function pointsMat(size) {
    return new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uSize: { value: size }, uScale: { value: 400 } },
      vertexShader: 'attribute vec3 color; attribute float alpha; varying vec3 vC; varying float vA; uniform float uSize, uScale; void main(){ vC = color; vA = alpha; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = clamp(uSize * uScale / -mv.z, 1.5, 11.0); gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'varying vec3 vC; varying float vA; void main(){ vec2 d = gl_PointCoord - 0.5; float r = dot(d, d); if (r > 0.25) discard; gl_FragColor = vec4(vC, vA * smoothstep(0.25, 0.05, r)); }' });
  }
  function mkPoints(n, size) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('alpha', new T.Float32BufferAttribute(new Float32Array(n), 1)); const p = new T.Points(g, pointsMat(size)); p.frustumCulled = false; return p; }
  /* resample a polyline: pts = [[x,y,z, nx,ny,nz, surf]] */
  function resample(pts, N) {
    const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]));
    const tot = L[L.length - 1] || 1, out = new Float32Array(N * 8); let k = 0;
    for (let s = 0; s < N; s++) { const d = s / (N - 1) * tot; while (k < L.length - 2 && L[k + 1] < d) k++; const f = clamp((d - L[k]) / ((L[k + 1] - L[k]) || 1), 0, 1); for (let j = 0; j < 7; j++) out[s * 8 + j] = lerp(pts[k][j] || 0, pts[k + 1][j] || 0, f); out[s * 8 + 7] = d; }
    return { a: out, N, L: tot };
  }
  const I = (p) => [p[0], p[1], p[2], 0, 0, 0, 0];
  function surfPts(u0, u1, v, n) { const r = []; for (let i = 0; i <= n; i++) { const u = lerp(u0, u1, i / n), p = GEO.atU(u, v, 0.05), nn = nW(u, v); r.push([p[0], p[1], p[2], nn[0], 0, nn[2], 1]); } return r; }
  function buildCool(t) {
    const paths = [], zm = G.baseInfo ? G.baseInfo.zm : 0, feed = (tt, v) => { const c = GEO.camW(tt, 0); return [[c[0], -2.5, zm, 0, 0, 0, 0], [c[0], -0.2, c[2] * 0.6 + zm * 0.4, 0, 0, 0, 0]]; };
    /* A: up the feed, through the crossovers, out of the showerhead */
    for (let k = 0; k < 12; k++) { const v = 0.1 + k * 0.07, sd = k % 2 ? 1 : -1; paths.push({ kind: 'A', lift: 1, p: resample([...feed(0.225), I(GEO.camW(0.225, 0.02)), I(GEO.camW(0.225, v)), I(GEO.camW(0.06, v)), I(GEO.atU(0.5, v, 0)), ...surfPts(0.5 + sd * 0.01, 0.5 + sd * 0.24, v, 12)], 140) }); }
    /* B: three-pass serpentine, then the pin bank and out of the trailing-edge slots */
    for (let k = 0; k < 14; k++) { const v = 0.1 + k * 0.058, te = GEO.atU(0.03, v, 0.01), fo = GEO.flowOut(v), w = [te[0] + fo[0] * 2.5, te[1], te[2] + fo[1] * 2.5];
      paths.push({ kind: 'B', p: resample([...feed(0.385), I(GEO.camW(0.385, 0.02)), I(GEO.camW(0.385, 0.9)), I(GEO.camW(0.53, 0.9)), I(GEO.camW(0.53, 0.1)), I(GEO.camW(0.67, 0.1)), I(GEO.camW(0.67, v)), I(GEO.camW(0.78, v + 0.02)), I(GEO.camW(0.86, v - 0.02)), I(GEO.camW(0.93, v)), I(te), [w[0], w[1], w[2], 0, 0, 0, 2]], 180) }); }
    /* C: film rows */
    ROWS.filter(r => r.grp === 'ps' || r.grp === 'ss').forEach(rw => { const nk = rw.grp === 'ps' && rw.id === 'ps1' ? 8 : 4; for (let k = 0; k < nk; k++) { const v = 0.12 + k * (0.76 / (nk - 1)), dir = rw.u < 0.5 ? -1 : 1, fd = rw.u < 0.35 ? 0.53 : 0.225; paths.push({ kind: 'C', lift: rw.shaped ? 0 : 1, row: rw, p: resample([I(GEO.camW(fd, v)), I(GEO.atU(rw.u, v, 0)), ...surfPts(rw.u, rw.u + dir * 0.26, v, 12)], 110) }); } });
    G.paths = paths;
    const n = t.cool; G.cool = mkPoints(n, 0.06); G.cp = [];
    const pick = () => { const r = Math.random(); const kind = r < 0.3 ? 'A' : r < 0.72 ? 'B' : 'C'; const ps = paths.filter(p => p.kind === kind); return ps[Math.floor(Math.random() * ps.length)]; };
    for (let i = 0; i < n; i++) G.cp.push({ path: pick(), s: Math.random(), j: 0.8 + Math.random() * 0.4, o: [(Math.random() - .5) * 0.07, (Math.random() - .5) * 0.07, (Math.random() - .5) * 0.07], live: 1 });
    G.pick = pick; G.A.add(G.cool);
  }
  /* gas streaks: enter at the inlet angle, hug the surfaces or run mid-passage, leave at the exit angle */
  function buildGas(t) {
    const lines = [];
    [0.15, 0.32, 0.5, 0.68, 0.85].forEach(v => {
      const fi = GEO.flowIn(v), fo = GEO.flowOut(v);
      [0.1, 0.28, 0.55].forEach(d => [1, -1].forEach(sd => {
        const pts = [], le = GEO.at(0, sd, v, d);
        pts.push([le[0] - fi[0] * 3, le[1], le[2] - fi[1] * 3, 0, 0, 0, 0]); for (let i = 0; i <= 14; i++) { const p = GEO.at(i / 14, sd, v, d); pts.push([p[0], p[1], p[2], 0, 0, 0, 0]); }
        const te = GEO.at(1, sd, v, d); pts.push([te[0] + fo[0] * 3.5, te[1], te[2] + fo[1] * 3.5, 0, 0, 0, 0]);
        lines.push(resample(pts, 90));
      }));
      /* mid-passage line between this suction side and the neighbour's pressure side */
      const pts = [], a0 = GEO.at(0, 1, v), b0 = GEO.at(0, -1, v); const m0 = [(a0[0] + b0[0]) / 2, a0[1], (a0[2] + b0[2] + GEO.PITCH) / 2];
      pts.push([m0[0] - fi[0] * 3, m0[1], m0[2] - fi[1] * 3, 0, 0, 0, 0]);
      for (let i = 0; i <= 14; i++) { const a = GEO.at(i / 14, 1, v), b = GEO.at(i / 14, -1, v); pts.push([(a[0] + b[0]) / 2, a[1], (a[2] + b[2] + GEO.PITCH) / 2, 0, 0, 0, 0]); }
      const e = pts[pts.length - 1]; pts.push([e[0] + fo[0] * 3.5, e[1], e[2] + fo[1] * 3.5, 0, 0, 0, 0]); lines.push(resample(pts, 90));
    });
    G.gasLines = lines; const n = t.gas; G.gas = mkPoints(n, 0.05); G.gp = [];
    for (let i = 0; i < n; i++) G.gp.push({ l: lines[i % lines.length], s: Math.random(), j: 0.8 + Math.random() * 0.4 });
    G.A.add(G.gas);
  }
  const samp = (P, s, out) => { const N = P.N, x = clamp(s, 0, 1) * (N - 1), i = Math.min(N - 2, Math.floor(x)), f = x - i, a = P.a; for (let j = 0; j < 8; j++) out[j] = lerp(a[i * 8 + j], a[(i + 1) * 8 + j], f); return out; };
  const tmp8 = new Float32Array(8);
  const cutOut = (x, y, z) => !!(S.cut && planeA && planeA.normal.x * x + planeA.normal.y * y + planeA.normal.z * z + planeA.constant < 0);
  function stepCool(dt) {
    const g = G.cool.geometry, P = g.attributes.position.array, C = g.attributes.color.array, A = g.attributes.alpha.array;
    const on = S.cooling && bladeFlow() > 0 && S.fxCool, sp = clamp(S.flow / 0.0223, 0.1, 3) / 5, M = clamp(1.2 * (S.flow / 0.0223), 0, 3);
    const liftAll = Math.max(S.liftoff || 0, SHAPED_BODY ? 0 : clamp(M - 1.5, 0, 1)), liftSh = Math.max(S.liftoff || 0, clamp(M - 1.5, 0, 1));
    const Tin = BS ? BS.rows[0].Tc : 900, Tout = BS ? BS.Tout : 1083;
    G.cp.forEach((p, i) => {
      if (S.play && !S.rm) p.s += dt * sp * p.j * (4.5 / p.path.p.L);
      if (p.s > 1) { p.s -= 1; p.live = on ? 1 : 0; if (on) p.path = G.pick(); }
      if (!p.live && on) { p.live = 1; p.s = Math.random() * 0.05; }
      const q = samp(p.path.p, p.s, tmp8); let lift = 0;
      if (q[6] > 0.5 && q[6] < 1.5) { const dd = q[7] - (p.path.p.L - 1.5); const lf = p.path.kind === 'A' ? liftSh : p.path.kind === 'C' ? (p.path.lift ? liftSh : liftAll) : 0; lift = lf * 0.31 * clamp((q[7] - p.path.p.L * 0.7) / 0.5 + 0.6, 0, 1); }
      const surf = q[6] > 0.5; const o = surf ? 0.2 : 1;
      P[i * 3] = q[0] + q[3] * lift + p.o[0] * o; P[i * 3 + 1] = q[1] + q[4] * lift + p.o[1] * o; P[i * 3 + 2] = q[2] + q[5] * lift + p.o[2] * o;
      const clipped = cutOut(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]);
      const Tc = lerp(Tin, p.path.kind === 'B' ? Tout : Tin + 120, clamp(p.s * 1.1, 0, 1)); const c = coolRGB(Tc);
      C[i * 3] = c[0] / 255; C[i * 3 + 1] = c[1] / 255; C[i * 3 + 2] = c[2] / 255;
      const fadeEnd = surf || q[6] > 1.5 ? clamp((1 - p.s) / 0.25, 0, 1) : 1;
      A[i] = p.live && !clipped ? 0.85 * fadeEnd : 0;
    });
    g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = g.attributes.alpha.needsUpdate = true;
  }
  function stepGas(dt) {
    const g = G.gas.geometry, P = g.attributes.position.array, C = g.attributes.color.array, A = g.attributes.alpha.array;
    G.gp.forEach((p, i) => { if (S.play && !S.rm) p.s = (p.s + dt * 0.25 * p.j * (S.gasDim || 1)) % 1; const q = samp(p.l, p.s, tmp8); P[i * 3] = q[0]; P[i * 3 + 1] = q[1]; P[i * 3 + 2] = q[2]; C[i * 3] = 1; C[i * 3 + 1] = 0.48; C[i * 3 + 2] = 0.18; A[i] = (S.fxGas && !cutOut(q[0], q[1], q[2]) ? 0.5 : 0) * Math.sin(Math.PI * p.s) * (S.lab ? 0.5 : 1); if (S.lab) { C[i * 3] = 0.8; C[i * 3 + 1] = 0.9; C[i * 3 + 2] = 1; } });
    g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = g.attributes.alpha.needsUpdate = true;
  }
  /* write the lagged thermal map into the vertex attributes */
  function paintMap() {
    if (!G.metal) return;
    const put = (m, arr) => { const g = m.geometry, uv = g.attributes.uv.array, a = g.attributes.aT.array; for (let k = 0; k < a.length; k++) a[k] = mapAt(uv[k * 2], uv[k * 2 + 1], arr); g.attributes.aT.needsUpdate = true; };
    G.metal.forEach(m => put(m, MAPL)); G.coat.forEach(m => put(m, MAPCL));
    if (BS) G.cav.forEach(m => { const g = m.geometry, cv = g.userData.cv, p = g.attributes.position.array, c = g.attributes.color.array, rows = BS.rows, N = rows.length;
      const TcAt = s => { s = clamp(s, 0, 1); const x = s * N - 0.5; const i = clamp(Math.floor(x), 0, N - 1), j = clamp(i + 1, 0, N - 1); return lerp(rows[i].Tc, rows[j].Tc, clamp(x - i, 0, 1)); };
      const on = S.cooling && bladeFlow() > 0;
      for (let k = 0; k < c.length / 3; k++) { const v = clamp(p[k * 3 + 1] / 5, 0, 1); let Tc = cv.id === 'C3' ? TcAt(v / 3) : cv.id === 'C4' ? TcAt((2 - v) / 3) : cv.id === 'C5' ? TcAt((2 + v) / 3) : cv.id === 'PB' ? TcAt(1) + 40 : TcAt(v); const rgb = on ? coolRGB(Tc) : incRGB(mapAt(0.5, v)); c[k * 3] = Math.pow(rgb[0] / 255, 2.2); c[k * 3 + 1] = Math.pow(rgb[1] / 255, 2.2); c[k * 3 + 2] = Math.pow(rgb[2] / 255, 2.2); }
      g.attributes.color.needsUpdate = true; });
  }
  /* ---------- scene B: disc rig ---------- */
  function lathe(pts, mat, seg) { const g = new T.LatheGeometry(pts.concat([pts[0]]).map(([x, r]) => new T.Vector2(r, x)), seg || 48, 0, Math.PI * 1.5); const m = new T.Mesh(g, mat); m.rotation.z = -Math.PI / 2; return m; }
  function capFaces(pts, mat, grp) { const sh = new T.Shape(pts.map(([x, r]) => new T.Vector2(x, r))); const g = new T.ShapeGeometry(sh); const a = new T.Mesh(g, mat); grp.add(a); const b = new T.Mesh(g, mat); b.rotation.x = Math.PI / 2; grp.add(b); }
  function buildB() {
    const B = new T.Group(); G.B = B; const t = TIER[S.tier] || TIER.medium;
    const mDisc = new T.MeshStandardMaterial({ color: 0xb8946f, metalness: 0.75, roughness: 0.38, side: T.DoubleSide }), mCut = new T.MeshBasicMaterial({ color: 0xd9b48c, side: T.DoubleSide }), mStat = new T.MeshStandardMaterial({ color: 0x5d6976, metalness: 0.5, roughness: 0.55, side: T.DoubleSide }), mCutS = new T.MeshBasicMaterial({ color: 0x8794a3, side: T.DoubleSide });
    const disc = [[-0.7, 1.6], [0.7, 1.6], [0.7, 2.4], [0.22, 2.4], [0.22, 5.2], [0.6, 5.2], [0.6, 6.0], [-0.6, 6.0], [-0.6, 5.2], [-0.22, 5.2], [-0.22, 4.4], [-0.5, 4.4], [-0.5, 4.2], [-0.22, 4.2], [-0.22, 2.4], [-0.7, 2.4]];
    const stator = [[-2.2, 3.6], [-0.78, 3.6], [-0.78, 4.4], [-1.1, 4.4], [-1.1, 4.8], [-0.78, 4.8], [-0.78, 5.85], [-0.64, 5.85], [-0.64, 6.0], [-2.2, 6.0]];
    B.add(lathe(disc, mDisc)); capFaces(disc, mCut, B); B.add(lathe(stator, mStat)); capFaces(stator, mCutS, B);
    const shaft = [[-8, 0.9], [3, 0.9], [3, 1.4], [-8, 1.4]]; B.add(lathe(shaft, mStat, 32)); capFaces(shaft, mCutS, B);
    /* drum cavity */
    const mDrum = new T.MeshStandardMaterial({ color: 0xb8946f, metalness: 0.6, roughness: 0.5, side: T.DoubleSide, transparent: true });
    G.drumNear = new T.MeshStandardMaterial({ color: 0xb8946f, metalness: 0.6, roughness: 0.5, side: T.DoubleSide, transparent: true });
    const d1 = [[-6.1, 1.8], [-5.9, 1.8], [-5.9, 5.0], [-6.1, 5.0]], d2 = [[-3.1, 1.8], [-2.9, 1.8], [-2.9, 5.0], [-3.1, 5.0]], shr = [[-6.1, 5.0], [-2.9, 5.0], [-2.9, 5.3], [-6.1, 5.3]];
    B.add(lathe(d1, G.drumNear)); capFaces(d1, mCut, B); B.add(lathe(d2, mDrum)); capFaces(d2, mCut, B); B.add(lathe(shr, mDrum)); capFaces(shr, mCut, B);
    /* air cavities as tinted translucent volumes */
    const vol = (pts, c, op) => { const m = lathe(pts, new T.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false, side: T.DoubleSide })); m.renderOrder = 2; B.add(m); return m; };
    G.rimVol = vol([[-0.76, 4.82], [-0.24, 4.82], [-0.24, 5.85], [-0.76, 5.85]], 0x3f9cff, 0.18); G.drumVol = vol([[-5.88, 1.85], [-3.12, 1.85], [-3.12, 4.98], [-5.88, 4.98]], 0x3f9cff, 0.1);
    vol([[-8, 6.05], [3, 6.05], [3, 7.1], [-8, 7.1]], 0xff7a2e, 0.1);
    /* gas-path annulus walls */
    const ann = [[-8, 7.1], [3, 7.1], [3, 7.25], [-8, 7.25]]; B.add(lathe(ann, new T.MeshStandardMaterial({ color: 0x3a4048, side: T.DoubleSide, transparent: true, opacity: 0.5 })));
    /* blades on the rim (instanced), one highlighted */
    const bg = new T.BoxGeometry(0.9, 1.0, 0.22); bg.translate(0, 6.5, 0);
    G.blades = new T.InstancedMesh(bg, new T.MeshStandardMaterial({ color: 0xc9a27a, metalness: 0.7, roughness: 0.4 }), 80); G.blades.frustumCulled = false; B.add(G.blades);
    G.myBlade = new T.Mesh(bg, new T.MeshStandardMaterial({ color: 0xff4f00, emissive: 0x401000, metalness: 0.4, roughness: 0.5 })); B.add(G.myBlade);
    G.vanes = new T.InstancedMesh(new T.BoxGeometry(1.0, 1.0, 0.3).translate(0, 6.5, 0), new T.MeshStandardMaterial({ color: 0x6e747c, metalness: 0.4, roughness: 0.6, emissive: 0x000000 }), 40); G.vanes.position.x = -1.6; B.add(G.vanes);
    G.nozz = new T.InstancedMesh(new T.CylinderGeometry(0.06, 0.06, 0.5, 6), new T.MeshStandardMaterial({ color: 0x3f9cff, emissive: 0x0a2a55 }), 16); B.add(G.nozz);
    G.rotAng = 0;
    /* particles in (x, r) paths swept in θ */
    const P = (pts) => resample(pts.map(([x, r]) => [x, r, 0, 0, 0, 0, 0]), 80);
    G.rpaths = { feed: P([[-7.5, 6.6], [-5, 5.6], [-2.6, 4.9], [-1.1, 4.6], [-0.3, 4.6], [0, 4.9], [0, 6.0]]), purge: P([[-0.5, 3.0], [-0.48, 5.0], [-0.7, 5.9], [-0.7, 6.3], [0.6, 6.9]]), ingress: P([[-1.6, 6.6], [-0.72, 6.1], [-0.68, 5.7], [-0.66, 4.8]]), bear: P([[-2.6, 1.5], [-1.8, 2.0], [-1.0, 1.5]]) };
    const n = Math.round(t.cool * 0.6); G.rig = mkPoints(n, 0.09); G.rp = [];
    for (let i = 0; i < n; i++) { const r = i / n; G.rp.push({ k: r < 0.3 ? 'feed' : r < 0.5 ? 'purge' : r < 0.68 ? 'ingress' : r < 0.74 ? 'bear' : 'drum', s: Math.random(), th: Math.random() * Math.PI * 1.5, j: 0.8 + Math.random() * 0.4, r: 1.85 + Math.random() * 3.1, x: -5.8 + Math.random() * 2.6 }); }
    B.add(G.rig);
    B.visible = false; scene.add(B);
  }
  /* lathe: radial direction at φ maps to world (y, z) = (−sin φ, cos φ)·r; covered φ ∈ [0, 1.5π] */
  const rz = (x, r, ph) => [x, -Math.sin(ph) * r, Math.cos(ph) * r];
  function stepB(dt) {
    if (!G.B) return;
    const spin = S.play && !S.rm ? dt * 2.09 : 0; const frame = S.rig.frame;
    if (!frame) G.rotAng += spin; else G.statAng = (G.statAng || 0) - spin;
    const o = new T.Object3D(); let k = 0;
    for (let i = 0; i < 80; i++) { let ph = (i / 80) * Math.PI * 2 + (frame ? 0 : G.rotAng); ph = ((ph % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI); o.position.set(0, 0, 0); o.rotation.set(ph + Math.PI / 2, 0, 0); o.scale.setScalar(ph < Math.PI * 1.5 - 0.06 ? 1 : 0.0001); o.updateMatrix(); G.blades.setMatrixAt(k++, o.matrix); }
    G.blades.instanceMatrix.needsUpdate = true;
    const myPh = Math.PI * 1.5 - 0.02; G.myBlade.rotation.x = myPh + Math.PI / 2; G.myBlade.visible = true; G.myBlade.material.color.set(S.rig.blade ? 0xfff1d6 : 0xff4f00); G.myBlade.material.emissive.set(S.rig.blade ? 0xffd27a : 0x401000);
    for (let i = 0; i < 40; i++) { const ph = (i / 40) * Math.PI * 1.5 + (G.statAng || 0) * 0; o.position.set(0, 0, 0); o.rotation.set(ph + Math.PI / 2, 0, 0); o.scale.setScalar(1); o.updateMatrix(); G.vanes.setMatrixAt(i, o.matrix); }
    G.vanes.instanceMatrix.needsUpdate = true; G.vanes.material.emissive.set(S.rig.vane ? 0xff5a1a : 0x000000);
    for (let i = 0; i < 16; i++) { const ph = (i / 16) * Math.PI * 1.5 + (frame ? G.statAng || 0 : 0); const p = rz(-0.95, 4.6, ph); o.position.set(p[0], p[1], p[2]); o.rotation.set(ph + Math.PI / 2, 0, 1.0 - (S.rig.beta || 1) * 0.5); o.updateMatrix(); G.nozz.setMatrixAt(i, o.matrix); }
    G.nozz.instanceMatrix.needsUpdate = true;
    G.drumNear.opacity = S.ch === 'h10' ? 0.15 : 1; G.drumNear.depthWrite = S.ch !== 'h10';
    /* particles */
    const g = G.rig.geometry, Pp = g.attributes.position.array, C = g.attributes.color.array, A = g.attributes.alpha.array;
    const eps = PHYS.rimEps(S.rig.purge), ingress = S.rig.flood ? 1 : clamp(1 - eps, 0, 1), cav = S.rig.cav || { n: 3, A: 1, dT: 50 };
    const t = now() / 1000;
    G.rp.forEach((p, i) => {
      let pos, col, a = 0.85;
      if (p.k === 'drum') {
        if (S.play && !S.rm && cav.n) { const s = Math.PI * (p.r - 1.8) / 3.2, kk = (cav.A || 1) * 0.5, ph = t * 0.2; const ur = -(1 / p.r) * kk * cav.n * Math.cos(cav.n * (p.th - ph)) * Math.sin(s) * 3; const ut = kk * Math.sin(cav.n * (p.th - ph)) * Math.cos(s) * Math.PI / 3.2 * 3; p.r = clamp(p.r + ur * dt, 1.85, 4.95); p.th += (ut / p.r) * dt + (frame ? 0 : spin); }
        else if (!frame) p.th += spin;
        const thc = ((p.th % (Math.PI * 1.5)) + Math.PI * 1.5) % (Math.PI * 1.5); pos = rz(p.x, p.r, thc); const w = (p.r - 1.8) / 3.2; col = (cav.dT || 0) >= 0 ? [lerp(0.25, 1, w), lerp(0.61, 0.48, w), lerp(1, 0.18, w)] : [lerp(1, 0.25, w), lerp(0.48, 0.61, w), lerp(0.18, 1, w)]; a = S.ch === 'h10' ? 0.9 : 0.35;
      } else {
        const P = G.rpaths[p.k]; if (S.play && !S.rm) p.s += dt * 0.3 * p.j * (p.k === 'purge' ? 0.4 + S.rig.purge : 1);
        if (p.s > 1) { p.s -= 1; p.th = Math.random() * Math.PI * 1.5; }
        const q = samp(P, p.s, tmp8); pos = rz(q[0], q[1], p.th);
        col = p.k === 'ingress' ? [1, 0.48, 0.18] : p.k === 'bear' ? (S.rig.leak ? [1, 0.7, 0.29] : [0.8, 0.88, 1]) : [0.25, 0.61, 1];
        if (p.k === 'ingress') a = ingress > Math.random() * 0.2 + (i % 10) / 10 ? 0.9 : 0; if (p.k === 'purge') a = clamp(S.rig.purge, 0.1, 1) * 0.9;
        if (p.k === 'bear') a = 0.6;
      }
      Pp[i * 3] = pos[0]; Pp[i * 3 + 1] = pos[1]; Pp[i * 3 + 2] = pos[2]; C[i * 3] = col[0]; C[i * 3 + 1] = col[1]; C[i * 3 + 2] = col[2]; A[i] = a;
    });
    g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = g.attributes.alpha.needsUpdate = true;
  }
  /* ---------- scene C: liner ---------- */
  function buildC() {
    const Cg = new T.Group(); G.C = Cg;
    G.mWall = new T.MeshStandardMaterial({ color: 0x8f969e, metalness: 0.5, roughness: 0.5, emissive: 0x000000 });
    const mSkin = new T.MeshStandardMaterial({ color: 0x6e747c, metalness: 0.5, roughness: 0.6 }), mHole = new T.MeshBasicMaterial({ color: 0x10233d });
    const mk = (w, h, d, m, x, y, z) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x || 0, y || 0, z || 0); return b; };
    G.sch = { tile: new T.Group(), effusion: new T.Group(), slots: new T.Group() };
    const holes = (grp, nx, nz, y, ang) => { const o = new T.Object3D(); const im = new T.InstancedMesh(new T.CircleGeometry(0.07, 6), mHole, nx * nz); let k = 0; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { o.position.set(-3.8 + (i + (j % 2) * 0.5) * (7.6 / nx), y, -2.3 + j * (4.6 / (nz - 1))); o.rotation.set(-Math.PI / 2, 0, 0); o.scale.set(ang ? 2.2 : 1, 1, 1); o.updateMatrix(); im.setMatrixAt(k++, o.matrix); } grp.add(im); };
    G.sch.tile.add(mk(8, 0.38, 5, G.mWall, 0, -0.19)); G.sch.tile.add(mk(8, 0.24, 5, mSkin, 0, -1.0)); holes(G.sch.tile, 16, 10, 0.005, 1); holes(G.sch.tile, 8, 5, -0.875, 0);
    const ped = new T.InstancedMesh(new T.CylinderGeometry(0.08, 0.08, 0.5, 5, 1, true), mSkin, 60); const o = new T.Object3D(); let k = 0; for (let i = 0; i < 12; i++) for (let j = 0; j < 5; j++) { o.position.set(-3.6 + i * 0.66, -0.63, -2 + j); o.updateMatrix(); ped.setMatrixAt(k++, o.matrix); } G.sch.tile.add(ped);
    G.sch.effusion.add(mk(8, 0.4, 5, G.mWall, 0, -0.2)); holes(G.sch.effusion, 16, 10, 0.005, 1);
    for (let i = 0; i < 3; i++) { const b = mk(2.9, 0.3, 5, G.mWall, -2.75 + i * 2.75, -0.15 - i * 0.18); b.rotation.z = 0.04; G.sch.slots.add(b); }
    Object.values(G.sch).forEach(g => Cg.add(g));
    /* flame: additive gradient plane */
    const c2 = D_.createElement('canvas'); c2.width = 4; c2.height = 128; const x = c2.getContext('2d'); const gr = x.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(255,120,40,0)'); gr.addColorStop(0.6, 'rgba(255,140,50,0.6)'); gr.addColorStop(1, 'rgba(255,200,120,0.9)'); x.fillStyle = gr; x.fillRect(0, 0, 4, 128);
    G.flame = new T.Mesh(new T.PlaneGeometry(9, 3.2), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c2), transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); G.flame.position.set(0, 1.75, -2.6); Cg.add(G.flame);
    const n = Math.round((TIER[S.tier] || TIER.medium).cool * 0.5); G.lin = mkPoints(n, 0.07); G.lp = []; for (let i = 0; i < n; i++) G.lp.push({ s: Math.random(), x: -3.8 + Math.random() * 7.6, z: -2.3 + Math.random() * 4.6, kind: i % 3 ? 'cool' : 'gas', j: 0.7 + Math.random() * 0.6 }); Cg.add(G.lin);
    Cg.visible = false; scene.add(Cg);
  }
  function stepC(dt) {
    if (!G.C) return;
    const L = S.liner, r = PHYS.liner(L.scheme, L.f, { P: L.P, L: L.L });
    Object.keys(G.sch).forEach(k => G.sch[k].visible = k === L.scheme);
    const c = incRGB(r.Tw); G.mWall.color.setRGB(lerp(0.56, c[0] / 255, 0.6), lerp(0.59, c[1] / 255, 0.6), lerp(0.62, c[2] / 255, 0.6)).convertSRGBToLinear(); G.mWall.emissive.setRGB(c[0] / 255, c[1] / 255, c[2] / 255).convertSRGBToLinear().multiplyScalar(c[3] * 0.5);
    G.flame.material.opacity = clamp(0.25 + r.eg * 0.9, 0.2, 1);
    const g = G.lin.geometry, P = g.attributes.position.array, C = g.attributes.color.array, A = g.attributes.alpha.array;
    G.lp.forEach((p, i) => {
      if (S.play && !S.rm) p.s += dt * 0.2 * p.j; if (p.s > 1) { p.s -= 1; p.x = -3.8 + Math.random() * 2.5; }
      let x, y, z = p.z, a;
      if (p.kind === 'gas') { x = -4 + p.s * 8; y = 0.3 + (i % 7) * 0.25; a = 0.5; C[i * 3] = 1; C[i * 3 + 1] = 0.5; C[i * 3 + 2] = 0.2; }
      else { const s = p.s; if (s < 0.3) { x = p.x; y = lerp(-2, -0.4, s / 0.3); } else if (s < 0.45) { x = p.x + (s - 0.3) * 4; y = -0.4 + (s - 0.3) * 2.6; } else { x = p.x + 0.6 + (s - 0.45) * 7; y = 0.05 + r.eta * 0.25 * (1 - (s - 0.45)); } a = (L.f > 0 ? clamp(L.f * 6, 0.2, 1) : 0) * (s > 0.45 ? 1 - (s - 0.45) / 0.55 : 1); C[i * 3] = 0.25; C[i * 3 + 1] = 0.61; C[i * 3 + 2] = 1; if (L.scheme === 'slots' && s < 0.45) a *= (i % 4 === 0 ? 1 : 0); }
      P[i * 3] = clamp(x, -4.2, 4.2); P[i * 3 + 1] = y; P[i * 3 + 2] = z; A[i] = a;
    });
    g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = g.attributes.alpha.needsUpdate = true;
  }
  /* ---------- scene D: where the heat goes (engine thermal management) ---------- */
  function buildD() {
    const Dg = new T.Group(); G.D = Dg;
    const mCase = new T.MeshStandardMaterial({ color: 0x7c8590, metalness: 0.7, roughness: 0.45, side: T.DoubleSide }), mCut = new T.MeshBasicMaterial({ color: 0xa9b0b8, side: T.DoubleSide });
    const lathe3 = (pts, mat, seg) => { const g = new T.LatheGeometry(pts.map(([x, r]) => new T.Vector2(r, x)), seg || 48, Math.PI * 0.25, Math.PI * 1.5); const m = new T.Mesh(g, mat); m.rotation.z = -Math.PI / 2; return m; };
    /* nacelle (ghost), core casing, spinner, shaft */
    Dg.add(lathe3([[-6.2, 3.05], [-5.6, 3.25], [-2.5, 3.3], [0.5, 3.0], [1.4, 2.75]], ghostMat(0x9aa4b0, 0.16, { side: T.DoubleSide }), 64));
    Dg.add(lathe3([[-4.6, 1.15], [-2, 1.45], [2, 1.5], [5.2, 1.15]], mCase, 56));
    Dg.add(lathe3([[-5.4, 0.05], [-5.25, 0.45], [-4.7, 0.62]], new T.MeshStandardMaterial({ color: 0xb8bec6, metalness: 0.8, roughness: 0.3, side: T.DoubleSide }), 32));
    Dg.add(lathe3([[-4.8, 0.18], [5.4, 0.18]], mCase, 24));
    /* combustor glow band */
    const comb = lathe3([[0.6, 0.75], [1.8, 0.8]], new T.MeshBasicMaterial({ color: 0xff7a2e, transparent: true, opacity: 0.55, side: T.DoubleSide }), 40); Dg.add(comb); G.dComb = comb;
    /* fan blades (spin) */
    const fb = (() => { const nr = 10, nc = 5, pos = [], idx = []; for (let i = 0; i <= nr; i++) { const k = i / nr, r = 0.6 + 2.45 * k, c = lerp(0.62, 0.78, Math.sin(k * Math.PI * 0.8)), a = (58 - 40 * k) * Math.PI / 180; for (let j = 0; j <= nc; j++) { const q = j / nc - 0.5, bow = 0.06 * (1 - 4 * q * q); pos.push(q * c * Math.cos(a) - bow * Math.sin(a), r, q * c * Math.sin(a) + bow * Math.cos(a)); } }
      for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) { const A0 = i * (nc + 1) + j, B0 = A0 + 1, C0 = A0 + nc + 1, D0 = C0 + 1; idx.push(A0, B0, C0, B0, D0, C0); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; })();
    G.fan = new T.InstancedMesh(fb, new T.MeshStandardMaterial({ color: 0xa8afb8, metalness: 0.75, roughness: 0.32, side: T.DoubleSide }), 20); G.fan.position.x = -5.0; Dg.add(G.fan); G.fanAng = 0;
    /* gearbox, oil tank, exchangers */
    const mGold = new T.MeshStandardMaterial({ color: 0xc9963a, metalness: 0.8, roughness: 0.35 });
    G.gbox = new T.Mesh(new T.CylinderGeometry(0.62, 0.62, 0.55, 32), mGold); G.gbox.rotation.z = Math.PI / 2; G.gbox.position.set(-4.25, 0, 0); Dg.add(G.gbox);
    const box = (w, h, d, c, x, y, z, e) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color: c, metalness: 0.5, roughness: 0.5, emissive: e || 0 })); m.position.set(x, y, z); Dg.add(m); return m; };
    G.tank = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 1.2, 24), new T.MeshStandardMaterial({ color: 0x6f7884, metalness: 0.6, roughness: 0.45 })); G.tank.rotation.z = Math.PI / 2; G.tank.position.set(-2.2, 1.95, 0.4); Dg.add(G.tank);
    G.fohe = box(1.3, 0.55, 0.7, 0x8a939e, 0.2, 2.0, 0.3);
    G.acoc = box(1.4, 0.18, 1.1, 0x5c6672, -1.0, 2.75, -0.9); G.flap = box(0.5, 0.06, 1.1, 0x3f9cff, -0.15, 2.95, -0.9, 0x0a2a55);
    for (let i = 0; i < 9; i++) box(0.04, 0.24, 1.05, 0xb8bec6, -1.6 + i * 0.15, 2.75, -0.9);
    /* tubes: oil loop and fuel line */
    const tube = (pts, r, col) => { const cu = new T.CatmullRomCurve3(pts.map(p => V3(...p))); const m = new T.Mesh(new T.TubeGeometry(cu, 80, r, 10, false), new T.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.6, metalness: 0.2, roughness: 0.4 })); Dg.add(m); m.userData.curve = cu; return m; };
    G.oilA = tube([[-4.25, 0.65, 0.2], [-3.6, 1.6, 0.4], [-2.8, 1.95, 0.4]], 0.09, 0xff7a2e);
    G.oilB = tube([[-1.6, 1.95, 0.4], [-0.9, 2.0, 0.35], [-0.45, 2.0, 0.3]], 0.09, 0xff7a2e);
    G.oilC = tube([[0.85, 2.0, 0.3], [1.2, 2.4, -0.2], [0.2, 2.75, -0.9], [-0.3, 2.75, -0.9]], 0.09, 0xff7a2e);
    G.oilD = tube([[-1.7, 2.75, -0.9], [-3.2, 2.2, -0.6], [-4.0, 1.1, -0.3], [-4.25, 0.65, -0.2]], 0.09, 0x3f9cff);
    G.fuelA = tube([[-2.5, 4.6, 0.3], [-1.2, 3.6, 0.3], [0.0, 2.4, 0.3], [0.2, 2.28, 0.3]], 0.07, 0x7fb2ff);
    G.fuelB = tube([[0.6, 1.72, 0.3], [1.1, 1.4, 0.4], [1.2, 0.95, 0.4]], 0.07, 0x7fb2ff);
    /* particles along the tubes */
    const n = 260; G.tmP = mkPoints(n, 0.1); G.tmp = []; const cs = [['oilA', 1], ['oilB', 1], ['oilC', 1], ['oilD', 1], ['fuelA', 0], ['fuelB', 0]];
    for (let i = 0; i < n; i++) { const c = cs[i % cs.length]; G.tmp.push({ k: c[0], fuel: c[1] === 0, s: Math.random(), j: 0.8 + Math.random() * 0.4 }); }
    Dg.add(G.tmP);
    /* bypass stream streaks */
    G.byP = mkPoints(120, 0.06); G.bp = Array.from({ length: 120 }, () => ({ s: Math.random(), r: 1.7 + Math.random() * 1.2, th: Math.PI * (0.3 + Math.random() * 1.4) })); Dg.add(G.byP);
    Dg.visible = false; scene.add(Dg);
  }
  const tmCol = (T0, lo, hi) => { const k = clamp((T0 - lo) / (hi - lo), 0, 1); const c = k < 0.5 ? [lerp(0.25, 1, k * 2), lerp(0.61, 0.82, k * 2), lerp(1, 0.48, k * 2)] : [1, lerp(0.82, 0.24, (k - 0.5) * 2), lerp(0.48, 0.1, (k - 0.5) * 2)]; return c; };
  function stepD(dt) {
    if (!G.D) return; const tm = S.tm || { Toil: 400, Tfo: 330, Tret: 360, mf: 1, valve: 0, geared: false, Tf: 290 };
    const play = S.play && !S.rm; if (play) G.fanAng += dt * 1.2;
    const o = new T.Object3D(); for (let i = 0; i < 20; i++) { o.rotation.set(G.fanAng + i / 20 * Math.PI * 2, 0, 0); o.updateMatrix(); G.fan.setMatrixAt(i, o.matrix); } G.fan.instanceMatrix.needsUpdate = true;
    const setC = (m, c) => { m.material.color.setRGB(c[0], c[1], c[2]); m.material.emissive.setRGB(c[0] * 0.6, c[1] * 0.6, c[2] * 0.6); };
    const hot = tmCol(tm.Toil, 300, 520), mid = tmCol(lerp(tm.Toil, tm.Tret, 0.5), 300, 520), ret = tmCol(tm.Tret, 300, 520), fin = tmCol(tm.Tf || 290, 250, 470), fout = tm.Tfo > 420 ? [1, 0.16, 0.1] : tmCol(tm.Tfo, 250, 470);
    setC(G.oilA, hot); setC(G.oilB, hot); setC(G.oilC, mid); setC(G.oilD, ret); setC(G.fuelA, fin); setC(G.fuelB, fout);
    G.gbox.material.emissive.setRGB(tm.geared ? 0.35 : 0, tm.geared ? 0.12 : 0, 0);
    G.flap.rotation.z = -(tm.valve || 0) / 100 * 0.9; G.flap.material.emissive.setRGB(0.04, 0.16, 0.34 * (0.3 + (tm.valve || 0) / 100));
    G.tank.material.emissive.setRGB(hot[0] * 0.15, hot[1] * 0.08, hot[2] * 0.05);
    const g = G.tmP.geometry, P = g.attributes.position.array, Cc = g.attributes.color.array, A = g.attributes.alpha.array, v3 = V3(0, 0, 0);
    G.tmp.forEach((p, i) => { const sp = p.fuel ? 0.12 + 0.35 * clamp(tm.mf, 0, 1.4) : 0.3; if (play) p.s = (p.s + dt * sp * p.j) % 1; G[p.k].userData.curve.getPointAt(p.s, v3); P[i * 3] = v3.x; P[i * 3 + 1] = v3.y; P[i * 3 + 2] = v3.z; const c = p.k === 'fuelB' ? fout : p.k === 'fuelA' ? fin : p.k === 'oilD' ? ret : p.k === 'oilC' ? mid : hot; Cc[i * 3] = c[0]; Cc[i * 3 + 1] = c[1]; Cc[i * 3 + 2] = c[2]; A[i] = p.fuel && tm.mf < 0.15 && i % 3 ? 0 : 0.95; });
    g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = g.attributes.alpha.needsUpdate = true;
    const b = G.byP.geometry, BP = b.attributes.position.array, BC = b.attributes.color.array, BA = b.attributes.alpha.array;
    G.bp.forEach((p, i) => { if (play) p.s = (p.s + dt * 0.35) % 1; const x = -5.6 + p.s * 7; const r = rz(x, p.r, p.th); BP[i * 3] = r[0]; BP[i * 3 + 1] = r[1]; BP[i * 3 + 2] = r[2]; BC[i * 3] = 0.6; BC[i * 3 + 1] = 0.75; BC[i * 3 + 2] = 1; BA[i] = 0.35 * Math.sin(Math.PI * p.s); });
    b.attributes.position.needsUpdate = b.attributes.color.needsUpdate = b.attributes.alpha.needsUpdate = true;
  }
  /* ---------- scene E: a flat plate in a breeze (the blanket) ---------- */
  const BLnu = 1.6e-5, BLk = 0.026;
  function blState() { const b = S.bl || { U: 5, trip: false, px: 0.3 }; return b; }
  const blDelta = (x, b) => { const Re = b.U * x / BLnu; return b.trip && x > 0.15 ? 0.37 * x / Math.pow(Re, 0.2) : 5 * x / Math.sqrt(Re); };
  const blH = (x, b) => { const Re = b.U * x / BLnu, turb = b.trip && x > 0.15; const Nu = turb ? 0.0296 * Math.pow(Re, 0.8) * Math.cbrt(0.7) : 0.332 * Math.sqrt(Re) * Math.cbrt(0.7); return { h: Nu * BLk / x, Re, turb }; };
  const EX = x => -4 + x / 0.5 * 8, EY = d => Math.min(3.2, d * 160);
  function buildE() {
    const Eg = new T.Group(); G.E = Eg;
    const plate = new T.Mesh(new T.BoxGeometry(8.2, 0.16, 4, 64, 1, 1), new T.MeshStandardMaterial({ color: 0x9c968e, metalness: 0.8, roughness: 0.35, vertexColors: false }));
    plate.position.set(0, -0.08, 0); Eg.add(plate); G.plate = plate;
    const heatG = new T.PlaneGeometry(8, 3.9, 80, 1); heatG.rotateX(-Math.PI / 2); heatG.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(heatG.attributes.position.count * 3), 3));
    G.plateTop = new T.Mesh(heatG, new T.MeshBasicMaterial({ vertexColors: true })); G.plateTop.position.y = 0.002; Eg.add(G.plateTop);
    const bg = new T.PlaneGeometry(8, 3.9, 80, 1); bg.rotateX(-Math.PI / 2);
    G.blSheet = new T.Mesh(bg, new T.MeshStandardMaterial({ color: 0x3f9cff, transparent: true, opacity: 0.28, depthWrite: false, side: T.DoubleSide, emissive: 0x0d2c55, roughness: 0.4, metalness: 0 })); Eg.add(G.blSheet);
    G.blEdge = new T.Line(new T.BufferGeometry().setFromPoints(Array.from({ length: 81 }, () => V3(0, 0, 0))), new T.LineBasicMaterial({ color: 0x7fb2ff })); Eg.add(G.blEdge);
    G.blProf = new T.LineSegments(new T.BufferGeometry(), new T.LineBasicMaterial({ color: 0xf4f1ea, transparent: true, opacity: 0.85 })); Eg.add(G.blProf);
    G.blHeat = new T.LineSegments(new T.BufferGeometry(), new T.LineBasicMaterial({ color: 0xff6a3a })); Eg.add(G.blHeat);
    G.probe = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 3.4, 8), new T.MeshBasicMaterial({ color: 0xff4f00 })); Eg.add(G.probe);
    G.probeDot = new T.Mesh(new T.SphereGeometry(0.11, 16, 12), new T.MeshBasicMaterial({ color: 0xff4f00 })); Eg.add(G.probeDot);
    G.eP = mkPoints(260, 0.06); G.ep = Array.from({ length: 260 }, () => ({ x: Math.random(), y: Math.random(), z: Math.random(), ph: Math.random() * 6.28 })); Eg.add(G.eP);
    Eg.visible = false; scene.add(Eg); G.eKey = '';
  }
  function stepE(dt) {
    if (!G.E) return; const b = blState(), key = b.U + '|' + b.trip + '|' + b.px;
    if (key !== G.eKey) {
      G.eKey = key;
      const sp = G.blSheet.geometry.attributes.position, ed = G.blEdge.geometry.attributes.position;
      for (let i = 0; i < sp.count; i++) { const X = sp.getX(i), x = clamp((X + 4) / 8 * 0.5, 0.002, 0.5); sp.setY(i, EY(blDelta(x, b))); }
      sp.needsUpdate = true; G.blSheet.geometry.computeVertexNormals();
      for (let i = 0; i <= 80; i++) { const x = clamp(i / 80 * 0.5, 0.002, 0.5); ed.setXYZ(i, EX(x), EY(blDelta(x, b)), 1.95); } ed.needsUpdate = true;
      const prof = [], heat = [];
      [0.08, 0.22, 0.4].forEach(x => { const d = EY(blDelta(x, b)), X = EX(x), turb = b.trip && x > 0.15; for (let k = 0; k <= 7; k++) { const eta = k / 7, u = turb ? Math.pow(eta, 1 / 7) : 2 * eta - eta * eta, y = eta * d; prof.push(X, y, 1.95, X + u * 1.1, y, 1.95); } prof.push(X, 0, 1.95, X, d, 1.95); });
      for (let i = 1; i <= 12; i++) { const x = i / 13 * 0.5, hh = blH(x, b).h, L = clamp(hh * 0.06, 0.15, 2.6), X = EX(x); heat.push(X, 0.02, -1.2, X, L, -1.2, X, L, -1.2, X - 0.1, L - 0.16, -1.2, X, L, -1.2, X + 0.1, L - 0.16, -1.2); }
      G.blProf.geometry.setAttribute('position', new T.Float32BufferAttribute(prof, 3)); G.blHeat.geometry.setAttribute('position', new T.Float32BufferAttribute(heat, 3));
      const hc = G.plateTop.geometry.attributes.color, hp = G.plateTop.geometry.attributes.position;
      for (let i = 0; i < hp.count; i++) { const x = clamp((hp.getX(i) + 4) / 8 * 0.5, 0.003, 0.5), hh = blH(x, b).h, k = clamp(hh / 60, 0, 1); hc.setXYZ(i, Math.pow(lerp(0.45, 1, k), 2.2), Math.pow(lerp(0.2, 0.62, k), 2.2), Math.pow(lerp(0.12, 0.2, k), 2.2)); } hc.needsUpdate = true;
      const X = EX(b.px); G.probe.position.set(X, 1.7, 0); G.probeDot.position.set(X, 0.08, 0);
    }
    const play = S.play && !S.rm, g = G.eP.geometry, P = g.attributes.position.array, Cc = g.attributes.color.array, A = g.attributes.alpha.array, t = now() / 1000;
    G.ep.forEach((p, i) => { const yy = p.y * 3.3, X0 = -4 + p.x * 8, x = clamp((X0 + 4) / 8 * 0.5, 0.002, 0.5), d = EY(blDelta(x, b)), turb = b.trip && x > 0.15, inside = yy < d;
      const sp = inside ? (turb ? Math.pow(yy / d, 1 / 7) : (2 * yy / d - (yy / d) * (yy / d))) : 1; if (play) p.x += dt * 0.02 * b.U * Math.max(0.05, sp); if (p.x > 1) { p.x -= 1; p.y = Math.random(); }
      let Y = yy, Z = -1.8 + p.z * 3.6; if (turb && inside && play) { Y += Math.sin(t * 3 + p.ph) * 0.12 * d; Z += Math.cos(t * 2.3 + p.ph) * 0.08; }
      P[i * 3] = X0; P[i * 3 + 1] = Y; P[i * 3 + 2] = Z; const c = inside ? (turb ? [0.55, 0.8, 1] : [0.35, 0.65, 1]) : [0.85, 0.85, 0.82]; Cc[i * 3] = c[0]; Cc[i * 3 + 1] = c[1]; Cc[i * 3 + 2] = c[2]; A[i] = inside ? 0.9 : 0.35; });
    g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = g.attributes.alpha.needsUpdate = true;
  }
  /* ---------- poses, framing, flights ---------- */
  const POSES = {
    hero: ['A', [-0.3, 2.2, -0.3], -100, 22, [5.6, 7.8]], melt: ['A', [-0.1, 3.6, -0.4], -128, 16, [4.4, 4.2]], 'whole-xray': ['A', [-0.3, 1.4, -0.3], -150, 8, [5.4, 8.8]], 'wall-close': ['A', [-0.25, 2.55, -0.25], -150, 58, [4.4, 3.0]],
    'leading-edge': ['A', [-1.85, 2.9, 0.1], -105, 8, [2.6, 3.4]], 'serpentine-side': ['A', [-0.3, 2.35, -0.3], 28, 2, [4.6, 6.4]], 'trailing-edge': ['A', [1.0, 2.6, -1.3], 140, 10, [2.6, 3.4]],
    'film-row': ['A', [-0.5, 2.55, -0.8], -162, 12, [5.4, 5.8]], explode: ['A', [-0.3, 2.4, -0.3], -140, 16, [7.4, 8]], lab: ['A', [-0.1, 2.3, 0], -150, 14, [10.8, 7.4]],
    'rig-overview': ['B', [-1.6, 3.6, 0], 34, 16, [14, 9.4]], 'rim-seal': ['B', [-0.5, 5.9, 0], 0, 0, [2.4, 1.8]], preswirl: ['B', [-0.8, 4.6, 0], 10, 5, [3, 2.4]], 'drum-cavity': ['B', [-4.2, 3.6, 0], -72, 14, [11.5, 10]],
    liner: ['C', [0, 0, 0], 35, 25, [9, 6]], 'liner-section': ['C', [0, 0, 0], 0, 0, [5, 3]], 'far-calm': ['A', [-0.3, 2, -0.3], -140, 12, [12, 16]],
    root: ['A', [-0.2, -1.2, -0.3], -140, 10, [4.6, 4.4]], 'tip-turn': ['A', [-0.3, 4.4, -0.2], -140, 30, [3.8, 2.8]], 'ps-rows': ['A', [-0.3, 2.5, -0.6], -165, 10, [4.6, 6]], tip: ['A', [-0.3, 4.95, -0.2], -140, 48, [3.6, 2.8]], chip: ['A', [-0.1, 2.9, 0.7], 25, 10, [2.8, 2.4]],
    plate: ['E', [0, 1.0, 0], -24, 22, [9.2, 4.8]], tm: ['D', [-0.6, 0.9, 0], 32, 18, [12.4, 8.2]]
  };
  const PHONE = { hero: [[-0.4, 2.7, -0.3], [4.4, 5.6]], 'rig-overview': [[-1, 4.5, 0], [9, 8]], tm: [[-0.8, 1.6, 0], [9.5, 6.5]], plate: [[0, 1.0, 0], [8.6, 3.6]] };
  function poseParams(name) {
    const p = POSES[name] || POSES.hero; let tg = p[1], box = p[4];
    if (S.layout === 'phone' && PHONE[name]) { tg = PHONE[name][0]; box = PHONE[name][1]; }
    return { scene: p[0], tg: V3(...tg), az: p[2] * Math.PI / 180, el: p[3] * Math.PI / 180, box };
  }
  const poseRect = fitRect;
  function framing(box, W, H, r) { const f = 2 * Math.tan(cam.fov * Math.PI / 360); return Math.max(box[1] / r.h, box[0] / r.w) * H / f * 1.04; }
  function applyView() {
    const st = $('#stage'), W = st.clientWidth, H = st.clientHeight; if (!W || !H) return;
    rd.setSize(W, H, false); cam.aspect = W / H; [G.cool, G.gas, G.rig, G.lin, G.drops, G.tmP, G.byP, G.eP].forEach(p => p && (p.material.uniforms.uScale.value = H / (2 * Math.tan(16 * Math.PI / 180))));
    const r = poseRect(poseParams(poseName).box); cam.setViewOffset(W, H, W / 2 - (r.x + r.w / 2), H / 2 - (r.y + r.h / 2), W, H); cam.updateProjectionMatrix();
  }
  function camFor(pp) { const st = $('#stage'), W = st.clientWidth, H = st.clientHeight, r = poseRect(pp.box); const d = clamp(framing(pp.box, W, H, r), 3, 70); return pp.tg.clone().add(V3(Math.sin(pp.az) * Math.cos(pp.el) * d, Math.sin(pp.el) * d, Math.cos(pp.az) * Math.cos(pp.el) * d)); }
  function setPose(name, instant, slow) {
    if (!ready) return; poseName = name; const pp = poseParams(name);
    if (pp.scene !== S.scene && POSES[name]) { S.scene = pp.scene; buildReadouts(); paintReadouts(); paintControls(); }
    switchScene();
    applyView();
    const to = camFor(pp);
    if (instant || S.rm || !lastScene || lastScene !== S.scene) { flight = null; cam.position.copy(to); ctl.target.copy(pp.tg); ctl.update(); lastScene = S.scene; }
    else { const o0 = cam.position.clone().sub(ctl.target), o1 = to.clone().sub(pp.tg), s0 = new T.Spherical().setFromVector3(o0), s1 = new T.Spherical().setFromVector3(o1);
      let dth = s1.theta - s0.theta; while (dth > Math.PI) dth -= 2 * Math.PI; while (dth < -Math.PI) dth += 2 * Math.PI;
      const turn = Math.abs(dth) + Math.abs(s1.phi - s0.phi), far = cam.position.distanceTo(to) / Math.max(1, s1.radius);
      flight = { t0: now(), d: (slow ? 1800 : 1000) + 260 * Math.min(2, turn + far * 0.5), s0, s1, dth, t0v: ctl.target.clone(), t1v: pp.tg }; }
    if (name === 'wall-close' && !S.cut) S.cut = { dir: 'across', pct: 55 };
    if (name === 'serpentine-side' && !S.cut) S.cut = { dir: 'along', pct: 50 };
    if (name === 'explode') S.explode = true;
    kick(1000);
  }
  function switchScene() {
    const want = S.scene;
    ['A', 'B', 'C', 'D', 'E'].forEach(k => { if (G[k]) G[k].visible = want === k; });
    if (lastScene && lastScene !== want && !S.rm) { cv.classList.remove('on'); setTimeout(() => cv.classList.add('on'), 180); }
    lastScene = want;
  }
  /* ---------- labels: in the gutters beside the model, thin leaders, never on top ---------- */
  const bi = () => G.baseInfo || { x0: -2.5, x1: 2, zm: -0.4, zc: () => 0 };
  const LBL = {
    le: ['Leading edge: highest heat load', () => GEO.atU(0.5, 0.72, 0.04), 'h4'], sh: ['Showerhead film holes', () => GEO.atU(0.515, 0.82, 0.05), 'h4'], jets: ['Impingement jets', () => GEO.camW(0.06, 0.45), 'h3', 1],
    ribs: ['Ribs: rough on purpose', () => GEO.at(0.385, 1, 0.62, 0, 1), 'h3', 1], serp: ['Serpentine: three passes', () => GEO.camW(0.53, 0.88), 'h3', 1], pins: ['Pin fins', () => GEO.camW(0.86, 0.35), 'h3', 1],
    te: ['Trailing-edge slots', () => GEO.atU(0.045, 0.3, 0.02), 'h3'], tbc: ['Thermal barrier coating', () => GEO.atU(0.72, 0.7, 0.04), 'h5'], platform: ['Platform', () => [bi().x1 - 0.4, -0.15, bi().zc(bi().x1) - 1.2], 'h3'],
    root: ['Fir-tree root', () => [(bi().x0 + bi().x1) / 2, -1.9, bi().zm - 0.5], 'h3'], inlet: ['Coolant in: 900 K', () => [GEO.camW(0.225, 0)[0], -2.56, bi().zm], 'h12'], wall: ['Metal wall 1.2 mm', () => GEO.atU(0.66, 0.505, -0.06), 'h1'], coat: ['Coating 0.15 mm', () => GEO.atU(0.8, 0.505, 0.015), 'h5'],
    tip: ['Squealer tip', () => GEO.camW(0.42, 1), 'h3'], film: ['Film holes: a blanket of air', () => GEO.atU(ROWS[3].u, 0.62, 0.02), 'h4'], gas: ['Hot gas turns through the passage', () => { const a = GEO.at(0.5, 1, 0.5); return [a[0], a[1], a[2] + GEO.PITCH * 0.5]; }, 'h2'],
    xc: ['Ceramic coating: the oven glove', () => GEO.atU(0.25, 0.8, 0.95), 'h5'], xb: ['Bond coat: glue and oxidation shield', () => GEO.atU(0.32, 0.55, 0.47), 'h5'], xm: ['Single-crystal metal: carries the load', () => GEO.atU(0.38, 0.3, 0), 'h3'], xk: ['Coolant passages', () => GEO.camW(0.5, 0.2), 'h3', 1],
    myb: ['Turbine blade (rotor, warm)', () => rz(0, 6.9, Math.PI * 1.5 - 0.05), 'h12'], pre: ['Pre-swirl nozzles', () => rz(-0.95, 4.6, Math.PI * 1.5 - 0.3), 'h6'], rim: ['Rim seal', () => rz(-0.64, 5.95, Math.PI * 1.5 - 0.05), 'h6'], drum: ['Drum cavity', () => rz(-4.5, 3.6, Math.PI * 1.5), 'h10'],
    disc: ['Disc (rotor)', () => rz(0, 3.6, Math.PI * 1.5 - 0.15), 'h6'], bore: ['Bore', () => rz(0, 1.65, Math.PI * 1.5 - 0.1), 'h10'], stat: ['Stator (still)', () => rz(-1.6, 4.9, Math.PI * 1.5 - 0.2), 'h6'], gpath: ['Gas path, 1,500 K', () => rz(1.6, 7.2, Math.PI * 1.5 - 0.2), 'h6'], shroud: ['Shroud', () => rz(-4.5, 5.15, Math.PI * 1.5 - 0.1), 'h10'],
    eff: ['Effusion holes', () => [1.5, 0.02, 1.5], 'h7'], imp: ['Impingement jets', () => [-2.5, -0.6, 2.5], 'h7'], flame: ['Flame: light is a heat source', () => [-2.5, 1.6, -2.4], 'h7'],
    dfohe: ['Fuel–oil exchanger', () => [0.2, 2.3, 0.3], 'h9'], dacoc: ['Air–oil cooler (costs drag)', () => [-1.0, 2.9, -0.9], 'h9'], dtank: ['Oil tank', () => [-2.2, 2.4, 0.4], 'h9'], dgear: ['Gearbox: the big heat source', () => [-4.25, 0.6, 0.3], 'h9'], dfuel: ['Fuel to the burners', () => [1.15, 1.0, 0.4], 'h9'],
    eBL: ['The blanket (boundary layer)', () => [EX(0.42), EY(blDelta(0.42, blState())), 1.95], 'h2'], eProbe: ['Probe', () => [EX(blState().px), 2.6, 0], 'h2'], eHeat: ['Heat leaving the wall', () => [EX(0.2), 0.5, -1.2], 'h2']
  };
  const POSE_LBL = { hero: ['le', 'film', 'tip'], 'whole-xray': ['serp', 'jets', 'pins'], 'leading-edge': ['le', 'sh', 'jets'], 'serpentine-side': ['serp', 'ribs', 'pins'], 'trailing-edge': ['te', 'pins'], 'film-row': ['film', 'sh'], 'wall-close': ['wall', 'coat'], root: ['root', 'platform', 'inlet'], 'tip-turn': ['serp', 'tip'], tip: ['tip'], 'ps-rows': ['film', 'te'], explode: ['xc', 'xb', 'xm'], 'rig-overview': ['myb', 'disc', 'pre', 'rim', 'stat', 'gpath'], 'rim-seal': ['rim', 'gpath'], preswirl: ['pre', 'disc'], 'drum-cavity': ['drum', 'shroud', 'bore'], liner: ['flame', 'eff', 'imp'], 'liner-section': ['flame', 'imp'], tm: ['dgear', 'dfohe', 'dacoc', 'dtank', 'dfuel'], plate: ['eBL', 'eHeat', 'eProbe'], chip: ['tbc'], lab: [] };
  const FOCUS = { A: [[-2.3, -2.6, -1.8], [1.8, 5.2, 1.3]], B: [[-7.5, 0.9, -7.5], [3, 7.6, 7.5]], C: [[-4, -1.2, -2.5], [4, 3.2, 2.5]], D: [[-6.2, -3.3, -3.3], [5.4, 4.6, 3.3]], E: [[-4.1, -0.2, -2], [4.1, 3.2, 2]] };
  let lblEls = {}, lblMoving = 0;
  function paintLabels() {
    const box = $('#labels'), sv = box.querySelector('svg'); const st = $('#stage'), W = st.clientWidth, H = st.clientHeight;
    let keys = (S.explode && S.scene === 'A' ? POSE_LBL.explode : POSE_LBL[poseName] || []).slice();
    if (S.scene === 'B' && S.ch === 'h10' && poseName === 'rig-overview') keys = ['drum', 'disc', 'bore'];
    if (S.hookStep >= 0 || S.lab || poseName === 'far-calm' || poseName === 'melt') keys = [];
    if (S.scene === 'C' && S.liner.scheme !== 'tile') keys = keys.filter(k => k !== 'imp');
    if (S.scene === 'A' && S.view !== 'xray' && !S.cut) keys = keys.filter(k => !LBL[k][3]);
    if (S.scene === 'A' && !S.film) keys = keys.filter(k => k !== 'film' && k !== 'sh');
    if (S.scene === 'A' && !S.tbc) keys = keys.filter(k => k !== 'tbc' && k !== 'coat' && k !== 'xc' && k !== 'xb');
    keys = keys.slice(0, S.layout === 'phone' && !(S.explode && S.scene === 'A') ? 1 : 3);
    Object.keys(lblEls).forEach(k => { if (!keys.includes(k)) { lblEls[k].remove(); delete lblEls[k]; } });
    const r = safeRect(), moving = !!flight || lblMoving > now(), phone = S.layout === 'phone';
    /* everything a label must stay off: the readout, dock, caption, colour bar and clock */
    const sb = st.getBoundingClientRect(), obs = [];
    const addObs = el => { if (!el || !el.offsetWidth) return; const b = el.getBoundingClientRect(); if (b.width < 2 || b.height < 2) return; obs.push({ x0: b.left - sb.left - 6, y0: b.top - sb.top - 6, x1: b.right - sb.left + 6, y1: b.bottom - sb.top + 6 }); };
    const ro = $('#ro'); if (ro && ro.style.display !== 'none') { if (phone) [...ro.children].forEach(addObs); else addObs(ro); }
    if (phone) [...$('#ctl').children].forEach(addObs); else addObs($('#ctl'));
    ['#scap.on', '#cbar.on', '#hkClock.on'].forEach(q => addObs($(q)));
    const hit = (x0, y0, x1, y1, list) => list.some(o => x0 < o.x1 && x1 > o.x0 && y0 < o.y1 && y1 > o.y0);
    const A = { x0: phone ? 4 : r.x, x1: W - 4, y0: phone ? 46 : r.y, y1: phone ? H - 4 : r.y + r.h };
    /* model's screen box */
    const F = FOCUS[S.scene] || FOCUS.A; let bx0 = 1e9, bx1 = -1e9;
    for (let i = 0; i < 8; i++) { const p = V3(F[i & 1][0], F[(i >> 1) & 1][1], F[(i >> 2) & 1][2]).project(cam); const x = (p.x + 1) / 2 * W; bx0 = Math.min(bx0, x); bx1 = Math.max(bx1, x); }
    bx0 = Math.max(bx0, A.x0); bx1 = Math.min(bx1, A.x1); const mid = (bx0 + bx1) / 2;
    const items = keys.map(k => { const L = LBL[k]; let e = lblEls[k]; if (!e) { e = h('button', { type: 'button', cls: 'slbl', text: L[0], tabindex: '-1' }); e.addEventListener('click', ev => { const q = LBL[nearLbl(k, ev)]; if (q[2] && q[2] !== S.ch) openCh(q[2]); }); box.appendChild(e); lblEls[k] = e; }
      const v = fromArr(L[1]()).project(cam); return { k, e, x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, ok: v.z < 1, ew: e.offsetWidth || 170, eh: e.offsetHeight ? e.offsetHeight - 2 * (parseFloat(getComputedStyle(e).borderTopWidth) || 0) : 28 }; });
    /* a feature hidden behind chrome or off the stage gets no label */
    items.forEach(it => { it.ok = it.ok && it.x > A.x0 && it.x < A.x1 && it.y > A.y0 && it.y < A.y1 && !hit(it.x - 2, it.y - 2, it.x + 2, it.y + 2, obs); });
    const dots = items.filter(it => it.ok).map(it => ({ x0: it.x - 9, y0: it.y - 9, x1: it.x + 9, y1: it.y + 9 }));
    const placed = []; let lines = '';
    const tryAt = (it, sd) => {
      const lx = sd === 'L' ? clamp(bx0 - 28 - it.ew, A.x0, it.x - 18 - it.ew) : clamp(bx1 + 28, it.x + 18, A.x1 - it.ew);
      if (lx < A.x0 - 0.5 || lx + it.ew > A.x1 + 0.5) return null;
      const want = clamp(it.y - it.eh / 2, A.y0, A.y1 - it.eh), cands = [want];
      [...obs, ...placed, ...dots].forEach(o => { cands.push(o.y1 + 2, o.y0 - it.eh - 2); });
      cands.sort((a, b) => Math.abs(a - want) - Math.abs(b - want));
      for (const ly of cands) { if (ly < A.y0 || ly + it.eh > A.y1) continue; if (Math.abs(ly + it.eh / 2 - it.y) > Math.max(90, H * 0.3)) continue;
        if (!hit(lx, ly, lx + it.ew, ly + it.eh, obs) && !hit(lx, ly, lx + it.ew, ly + it.eh, placed) && !hit(lx, ly, lx + it.ew, ly + it.eh, dots)) return [lx, ly]; }
      return null;
    };
    items.slice().sort((a, b) => a.y - b.y).forEach(it => {
      const pref = it.x < mid ? 'L' : 'R'; let sd = pref, pos = it.ok && !moving ? tryAt(it, sd) : null;
      if (!pos && it.ok && !moving) { sd = pref === 'L' ? 'R' : 'L'; pos = tryAt(it, sd); }
      it.e.classList.toggle('hide', !pos);
      if (!pos) return;
      const [lx, ly] = pos; placed.push({ x0: lx - 4, y0: ly - 6, x1: lx + it.ew + 4, y1: ly + it.eh + 6 });
      it.e.style.transform = `translate(${lx.toFixed(0)}px,${ly.toFixed(0)}px)`;
      const ex = sd === 'L' ? lx + it.ew : lx, ey = ly + it.eh / 2; lines += `<path d="M${ex.toFixed(1)} ${ey.toFixed(1)} L${(ex + (sd === 'L' ? 10 : -10)).toFixed(1)} ${ey.toFixed(1)} L${it.x.toFixed(1)} ${it.y.toFixed(1)}"/><circle cx="${it.x.toFixed(1)}" cy="${it.y.toFixed(1)}" r="3"/>`;
    });
    sv.innerHTML = lines; sv.style.opacity = moving ? 0 : 1;
  }
  /* two labels can sit closer than their 44 px targets: a tap goes to the pill nearest the finger (a keyboard press has no position) */
  function nearLbl(k, ev) {
    if (!ev.clientX && !ev.clientY) return k;
    let b = k, bd = 1e9; Object.keys(lblEls).forEach(q => { const e = lblEls[q]; if (e.classList.contains('hide') || !LBL[q]) return; const r = e.getBoundingClientRect(), bw = parseFloat(getComputedStyle(e).borderTopWidth) || 0, d = Math.hypot(Math.max(r.left - ev.clientX, 0, ev.clientX - r.right), Math.max(r.top + bw - ev.clientY, 0, ev.clientY - r.bottom + bw)); if (d < bd) { bd = d; b = q; } });
    return b;
  }
  function clearLabels() { Object.values(lblEls).forEach(e => e.remove()); lblEls = {}; const sv = $('#labels svg'); if (sv) sv.innerHTML = ''; }
  /* ---------- heat probe: hover or tap the blade in Heat view ---------- */
  let probeEl = null; const ray = () => new T.Raycaster();
  function probeAt(cx, cy, sticky) {
    if (!probeEl) { probeEl = h('div', { id: 'probe', role: 'status' }); $('#stage').appendChild(probeEl); }
    if (S.scene !== 'A' || S.view !== 'heat' || !G.metal) { probeEl.classList.remove('on'); return; }
    const rc = cv.getBoundingClientRect(), x = (cx - rc.left) / rc.width * 2 - 1, y = -(cy - rc.top) / rc.height * 2 + 1, rr = ray(); rr.setFromCamera({ x, y }, cam);
    const hit = rr.intersectObject(G.metal[0], false)[0];
    if (!hit || !hit.uv) { if (!sticky) probeEl.classList.remove('on'); return; }
    const Tm = mapAt(hit.uv.x, hit.uv.y, MAPL); probeEl.innerHTML = `<b>${TU(Tm)}</b><span>metal here${Tm > S.limit ? ', over the limit' : ''}</span>`;
    probeEl.style.transform = `translate(${(cx - rc.left + 14).toFixed(0)}px,${(cy - rc.top - 40).toFixed(0)}px)`; probeEl.classList.add('on');
  }
  /* ---------- state → scene ---------- */
  function syncA(dt) {
    const xray = S.view === 'xray' && !S.lab, heat = S.view === 'heat' && !S.lab;
    U.uMode.value = heat ? 2 : 0; U.uIso.value = S.iso ? 1 : 0; U.uLab.value = S.lab ? 1 : 0; U.uLcT.value = S.lcT || 0; U.uXray.value = xray ? 1 : 0; U.uCut.value = S.cut && !xray ? 1 : 0;
    const mm = G.mats.mMetal; mm.opacity = xray ? 0.24 : 1; mm.depthWrite = !xray; mm.side = xray && !S.cut ? T.FrontSide : T.DoubleSide;
    const showCoat = S.tbc && S.view === 'solid' && !S.lab;
    const ex = explodeK;
    G.coat.forEach(m => m.visible = (showCoat || (S.explode && S.tbc && !heat)) && !S.lab); G.mats.mCoat.userData.uEx.value = 0.95 * ex;
    G.bond.forEach(m => m.visible = ex > 0.02 && S.tbc && !heat && !S.lab); G.mats.mBond.userData.uEx.value = 0.48 * ex;
    G.base.position.y = -0.6 * ex; G.base.visible = !(S.cut && S.cut.dir === 'across' && S.cut.pct > 25) && !S.lab;
    G.ctx.visible = !S.lab && !S.explode && !(S.cut && S.cut.dir === 'across'); G.tunnel.visible = !!S.lab;
    G.ribs.visible = S.ribs && !S.lab; G.pins.visible = !S.lab; G.cross.visible = !S.lab;
    const holes = S.film && !S.lab; G.holesM.forEach(m => m.visible = holes && !showCoat); G.holesC.forEach(m => m.visible = holes && showCoat); G.dust.forEach(m => m.visible = !S.lab);
    G.cav.forEach(m => m.visible = !S.lab);
    let planes = [];
    if (S.cut) { const pc = S.cut.pct / 100; if (S.cut.dir === 'along') { const a = GEO.stag(0.5); planeA = new T.Plane(V3(-Math.sin(a), 0, -Math.cos(a)), lerp(1.2, -0.9, pc)); } else planeA = new T.Plane(V3(0, -1, 0), 5 * (1 - 0.9 * pc)); planes = [planeA]; }
    Object.values(G.mats).forEach(m => { m.clippingPlanes = planes; });
    [G.ribs, G.pins, G.cross, ...G.holesM, ...G.holesC].forEach(m => m.material.clippingPlanes = planes); G.glowMat.clippingPlanes = planes;
    const Tm = LAG.metal, hot = clamp((Tm - 1250) / 300, 0, 1);
    G.halo.material.opacity = hot * 0.8 * (S.lab || heat ? 0 : 1) * (1 - (S.dim || 0) * 0.6); G.halo.scale.setScalar(8 + hot * 7);
    G.glowMat.uniforms.uG.value = S.lab || heat ? 0 : 1.1;
    const melting = statusOf(Tm)[0] === 3 && !S.rm;
    meltK = melting ? Math.min(1, meltK + dt / 1.6) : Math.max(0, meltK - dt / 0.6); U.uMelt.value = meltK;
    const dg = G.drops.geometry, DP = dg.attributes.position.array, DC = dg.attributes.color.array, DA = dg.attributes.alpha.array;
    G.dp.forEach((d, i) => { if (meltK > 0.25 && S.play) d.s += dt * 0.55 * d.j; if (d.s > 1) { d.s -= 1; d.u = Math.random(); }
      const v = 0.82 + 0.18 * d.u, src = GEO.atU(d.u < 0.5 ? 0.02 + d.u * 0.06 : 0.5 + (d.u - 0.5) * 0.9, v, 0.05), fo = GEO.flowOut(v), s = d.s;
      DP[i * 3] = src[0] + 0.9 * meltK * v * v + fo[0] * 4.5 * s; DP[i * 3 + 1] = src[1] - 0.5 * meltK * v * v + 2.2 * s * s; DP[i * 3 + 2] = src[2] + fo[1] * 4.5 * s;
      DC[i * 3] = 1; DC[i * 3 + 1] = lerp(0.95, 0.55, s); DC[i * 3 + 2] = lerp(0.75, 0.2, s); DA[i] = meltK > 0.25 ? (1 - s) * 0.95 : 0; });
    dg.attributes.position.needsUpdate = dg.attributes.color.needsUpdate = dg.attributes.alpha.needsUpdate = true;
    G.cool.visible = !S.lab; stepCool(dt); G.gas.visible = !(S.dim > 0.5); stepGas(dt);
  }
  /* ---------- init ---------- */
  function init() {
    T = W_.THREE; if (!T || W_.__noThree || SW.nogl === '1' || 'nogl' in SW) return false;
    cv = $('#gl');
    try {
      rd = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' });
      if (!rd.getContext()) return false;
    } catch (e) { return false; }
    rd.setClearColor(0, 0); rd.outputEncoding = T.sRGBEncoding; rd.toneMapping = T.ACESFilmicToneMapping; rd.toneMappingExposure = 1.0; rd.localClippingEnabled = true;
    rd.setPixelRatio(Math.min(W_.devicePixelRatio || 1, TIER[S.tier].pr));
    scene = new T.Scene(); cam = new T.PerspectiveCamera(32, 1, 0.1, 200);
    scene.add(new T.HemisphereLight(0xb9c4d6, 0x1a1410, 0.35)); const k = new T.DirectionalLight(0xfff4e6, 1.35); k.position.set(-6, 9, -5); scene.add(k); const rl = new T.DirectionalLight(0x8fbaff, 0.9); rl.position.set(5, 3, 8); scene.add(rl);
    /* a soft studio environment, generated (no downloads): gradient dome plus two soft boxes */
    try {
      const es = new T.Scene(), dome = new T.SphereGeometry(20, 32, 16), dc = [], dp = dome.attributes.position;
      for (let i = 0; i < dp.count; i++) { const y = dp.getY(i) / 20; const c = y > 0 ? [lerp(0.16, 0.5, y), lerp(0.17, 0.53, y), lerp(0.2, 0.6, y)] : [lerp(0.16, 0.07, -y), lerp(0.14, 0.06, -y), lerp(0.13, 0.05, -y)]; dc.push(...c); }
      dome.setAttribute('color', new T.Float32BufferAttribute(dc, 3)); es.add(new T.Mesh(dome, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
      const sb = (w, h2, c, p, l) => { const m = new T.Mesh(new T.PlaneGeometry(w, h2), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); es.add(m); };
      sb(14, 6, 0xfff1dc, [-8, 12, -8]); sb(10, 4, 0x9cc4ff, [10, 4, 10]); sb(18, 2, 0xffffff, [0, 16, 6]);
      const pm = new T.PMREMGenerator(rd); scene.environment = pm.fromScene(es, 0.04).texture; pm.dispose();
    } catch (e) { errlog.push('env: ' + e.message); }
    ctl = new T.OrbitControls(cam, cv); ctl.enableDamping = true; ctl.dampingFactor = 0.08; ctl.minDistance = 4; ctl.maxDistance = 40; ctl.minPolarAngle = 15 * Math.PI / 180; ctl.maxPolarAngle = 165 * Math.PI / 180; ctl.autoRotateSpeed = 1.0;
    ctl.enablePan = !matchMedia('(pointer: coarse)').matches; ctl.minDistance = 2;
    ctl.addEventListener('start', () => { flight = null; lblMoving = now() + 1e6; kick(1500); }); ctl.addEventListener('end', () => { lblMoving = now() + 250; kick(500); }); ctl.addEventListener('change', () => kick(200));
    let lastTap = 0, pdn = null; cv.addEventListener('pointerdown', e => { pdn = [e.clientX, e.clientY]; });
    cv.addEventListener('pointerup', e => { const t = now(); const tap = pdn && Math.hypot(e.clientX - pdn[0], e.clientY - pdn[1]) < 6; if (tap && S.view === 'heat') probeAt(e.clientX, e.clientY, true); else if (t - lastTap < 320) setPose(poseName); lastTap = t; });
    cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !e.buttons) probeAt(e.clientX, e.clientY, false); });
    cv.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && probeEl) probeEl.classList.remove('on'); });
    try { buildA(); buildB(); buildC(); buildD(); buildE(); paintMap(); syncA(0); applyView(); rd.compile(scene, cam); } catch (e) { errlog.push('gl build: ' + e.message); try { console.warn(e); } catch (_) {} return false; }
    const gl = rd.getContext(); if (gl.isContextLost && gl.isContextLost()) return false;
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); set2D(true, '3D stopped on this device, so here is the 2D drawing. Everything still works.'); });
    on('blade', () => { paintMap(); kick(); }); on('lagframe', paintMap); on('resize', () => { if (R === GL) { applyView(); setPose(poseName, true); } });
    on('reset-view', () => setPose(poseName)); on('pose-refit', () => { if (R === GL) setPose(poseName, true); });
    on('scene', () => { prePose = null; }); on('liner', () => kick()); on('rig', () => kick()); on('lc', () => kick()); on('tm', () => kick()); on('bl', () => kick()); on('stage', o => { if (probeEl && S.view !== 'heat') probeEl.classList.remove('on');
      /* exploding needs room: fly out to the exploded pose and back to where we were */
      if (o && 'explode' in o && S.scene === 'A' && S.hookStep < 0) { if (o.explode && poseName !== 'explode') { prePose = poseName; setPose('explode'); } else if (!o.explode && poseName === 'explode' && prePose) { const p = prePose; prePose = null; setPose(p); } } });
    on('puff', p => { if (!G.cp) return; const want = p === 'leading-edge' ? 'A' : p === 'serpentine-side' || p === 'tip-turn' || p === 'root' ? 'B' : p === 'trailing-edge' ? 'B' : null; if (!want) return; G.cp.forEach((q, i) => { if (i % 3 === 0) { const ps = G.paths.filter(x => x.kind === want); q.path = ps[i % ps.length]; q.s = (i % 40) / 400; } }); kick(1000); });
    ready = true; cv.classList.add('on'); return true;
  }
  /* watchdog */
  const ft = [];
  function watchdog(dt) {
    if (SW.tier || !(S.play && !S.rm) || D_.hidden) { ft.length = 0; return; }
    ft.push(dt * 1000); if (ft.length < 90) return;
    const m = ft.slice().sort((a, b) => a - b)[45]; ft.length = 0;
    if (m > 28) { if (S.tier === 'high') { S.tier = 'medium'; rd.setPixelRatio(Math.min(W_.devicePixelRatio || 1, 1.5)); } else if (S.tier === 'medium') { S.tier = 'low'; rd.setPixelRatio(1); if (G.cool) G.cool.geometry.setDrawRange(0, 250); if (G.gas) G.gas.geometry.setDrawRange(0, 100); } else { set2D(true, 'Showing the 2D view to keep things smooth.'); } }
  }
  function frame(dt) {
    if (!ready) return false;
    let busy = false;
    if (flight) { const k = clamp((now() - flight.t0) / flight.d, 0, 1), e = easeIO(k), f = flight;
      /* orbit round the target rather than cutting through the model: angles and log-distance are eased separately */
      const sp = new T.Spherical(Math.exp(lerp(Math.log(f.s0.radius), Math.log(f.s1.radius), e)), lerp(f.s0.phi, f.s1.phi, e), f.s0.theta + f.dth * e);
      ctl.target.lerpVectors(f.t0v, f.t1v, e); cam.position.setFromSpherical(sp).add(ctl.target); if (k >= 1) flight = null; busy = true; }
    const ek = S.explode && S.scene === 'A' ? 1 : 0; if (Math.abs(explodeK - ek) > 1e-3) { explodeK = S.rm ? ek : clamp(explodeK + (ek ? 1 : -1) * dt / 0.9, 0, 1); busy = true; }
    ctl.autoRotate = !S.rm && S.play && (S.hookStep === 0 || (S.finish && !S.ch)) && !flight;
    if (ctl.update()) busy = true;
    if (S.scene === 'A') syncA(dt); else if (S.scene === 'B') stepB(dt); else if (S.scene === 'C') stepC(dt); else if (S.scene === 'D') stepD(dt); else stepE(dt);
    if ((meltK > 0 && meltK < 1) || (lblMoving > now() && lblMoving < now() + 1000)) busy = true;
    rd.render(scene, cam);
    paintLabels();
    watchdog(dt);
    cv.setAttribute('aria-label', S.scene === 'A' ? `Cooled turbine blade, ${({ solid: 'solid', xray: 'X-ray', heat: 'heat' })[S.view]} view, cooling ${S.cooling ? 'on' : 'off'}, hottest metal ${fmt(LAG.metal)} kelvin` : S.scene === 'B' ? 'Disc and cavity rig, cut away' : S.scene === 'C' ? 'Combustor liner wall panel' : S.scene === 'D' ? 'Engine cutaway with the oil and fuel loops' : 'A flat plate in a breeze, with its boundary layer');
    return busy;
  }
  return {
    init, frame, setPose, ready: () => ready,
    activate() { if (!ready) return; cv.classList.add('on'); $('#s2d').innerHTML = ''; applyView(); setPose(poseName, true); },
    deactivate() { clearLabels(); },
    paint() { kick(); },
    info() { const r = rd.info.render; return { tris: r.triangles, calls: r.calls }; },
    budget() { const t = { A: 0, B: 0, C: 0, D: 0, E: 0 }; let calls = { A: 0, B: 0, C: 0, D: 0, E: 0 }; ['A', 'B', 'C', 'D', 'E'].forEach(k => G[k] && G[k].traverse(o => { if (o.isMesh && o.geometry) { const g = o.geometry; const n = (g.index ? g.index.count : g.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); t[k] += n; calls[k]++; } if (o.isPoints) calls[k]++; })); return { tris: t, calls }; },
    framingCheck() { const st = $('#stage'), W = st.clientWidth, H = st.clientHeight, out = []; const c = cam.clone(); Object.keys(POSES).forEach(n => { const pp = poseParams(n), r = poseRect(pp.box); const d = framing(pp.box, W, H, r); c.position.copy(pp.tg.clone().add(V3(Math.sin(pp.az) * Math.cos(pp.el) * d, Math.sin(pp.el) * d, Math.cos(pp.az) * Math.cos(pp.el) * d))); c.lookAt(pp.tg); c.aspect = W / H; c.setViewOffset(W, H, W / 2 - (r.x + r.w / 2), H / 2 - (r.y + r.h / 2), W, H); c.updateProjectionMatrix(); c.updateMatrixWorld();
      const right = V3(1, 0, 0).applyQuaternion(c.quaternion), up = V3(0, 1, 0).applyQuaternion(c.quaternion); let ok = true; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => { const p = pp.tg.clone().add(right.clone().multiplyScalar(a * pp.box[0] / 2)).add(up.clone().multiplyScalar(b * pp.box[1] / 2)).project(c); const x = (p.x + 1) / 2 * W, y = (1 - p.y) / 2 * H; if (x < r.x - 2 || x > r.x + r.w + 2 || y < r.y - 2 || y > r.y + r.h + 2) ok = false; }); out.push([n, ok]); }); return out; },
    get G() { return G; }, get pose() { return poseName; }, _pose(n, a) { POSES[n] = a; setPose(n, true); kick(); }, _rinfo() { return { progs: rd.info.programs.length, mem: rd.info.memory }; }
  };
})();
