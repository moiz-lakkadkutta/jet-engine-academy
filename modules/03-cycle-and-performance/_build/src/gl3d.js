/* ================= GL3D: the only code that touches WebGL =================
   Same toolset and look as the knowledge tree's engine (three r147, RoomEnvironment
   PMREM, bloom, ACES final pass, lofted NACA blade rows, stepped cutaway with enamel
   cut faces, shader flow ribbons and plumes), but built from the live cycle profile
   so it morphs with bypass ratio, pressure ratio and turbine temperature. */
const GL = { ok: false, T: null, tier: 'medium', need: true, mats: [], geos: [], spinLP: [], spinHP: [], fx: {}, time: 0, box: null, user: false };
const TIERS3 = {
  high: { J: 5, n: 8, fJ: 9, fn: 12, segs: 96, ribbons: 120, dpr: 2, bloom: 1, maxRot: 72, maxStat: 60, flames: 18 },
  medium: { J: 4, n: 6, fJ: 7, fn: 10, segs: 72, ribbons: 90, dpr: 1.5, bloom: 1, maxRot: 56, maxStat: 44, flames: 16 },
  low: { J: 3, n: 5, fJ: 6, fn: 8, segs: 48, ribbons: 54, dpr: 1.5, bloom: 0, maxRot: 36, maxStat: 24, flames: 8 }
};
const DEG3 = Math.PI / 180;
const WEDGE3 = { full: [0, 360], outer: [150, 360], inner: [105, 360] };
let T3 = null;
function detectTier3() {
  if (SW.tier && TIERS3[SW.tier]) return SW.tier;
  let fine = false, coarse = false; try { fine = matchMedia('(pointer: fine)').matches; coarse = matchMedia('(pointer: coarse)').matches; } catch (e) {}
  const hc = navigator.hardwareConcurrency, dm = navigator.deviceMemory;
  if ((coarse && ((dm && dm <= 4) || (hc && hc <= 4))) || LAY.W < 600) return 'low';
  if (fine && (!hc || hc >= 8)) return 'high';
  return 'medium';
}
const col3 = h => new T3.Color(h);
const sm3 = t => t * t * (3 - 2 * t);
/* piecewise-linear radius of a sorted [x,r] polyline */
function at3(pts, x) {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (pts[i][0] >= x) { const a = pts[i - 1], b = pts[i]; return lerp(a[1], b[1], (x - a[0]) / Math.max(1e-6, b[0] - a[0])); }
  return pts[pts.length - 1][1];
}
function slice3(pts, x0, x1) {
  const o = [[x0, at3(pts, x0)]]; pts.forEach(p => { if (p[0] > x0 + 1e-6 && p[0] < x1 - 1e-6) o.push(p.slice()); }); o.push([x1, at3(pts, x1)]); return o;
}
const sortX = pts => pts.slice().sort((a, b) => a[0] - b[0]).filter((p, i, a) => !i || p[0] - a[i - 1][0] > 1e-5);
/* closed band between a line and the same line moved radially by th */
const band3 = (line, th) => ({ pts: line.map(p => [p[0], p[1]]).concat(line.slice().reverse().map(p => [p[0], Math.max(0.002, p[1] + th)])) });
const bandLines3 = (lo, hi) => ({ pts: lo.map(p => p.slice()).concat(hi.slice().reverse().map(p => p.slice())) });
const rect3 = (x0, x1, r0, r1) => ({ pts: [[x0, r0], [x1, r0], [x1, r1], [x0, r1]] });

/* ---------- revolve a closed [x,r] loop between two angles, with cut faces (tree §4.5) ---------- */
function revolve3(loop, p0, p1, segs, o) {
  o = o || {};
  let pts = loop.pts.filter((p, i, a) => i === 0 || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 1e-6);
  if (pts.length > 2 && Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]) < 1e-6) pts.pop();
  const N = pts.length, full = (p1 - p0) >= 359.999;
  const ns = Math.max(2, Math.ceil(segs * (p1 - p0) / 360));
  const A0 = p0 * DEG3, dA = (p1 - p0) * DEG3 / ns;
  const B = [0, 1].map(() => ({ pos: [], nor: [], uv: [], col: [], idx: [] }));
  let ar = 0; for (let i = 0; i < N; i++) { const a = pts[i], b = pts[(i + 1) % N]; ar += a[0] * b[1] - b[0] * a[1]; }
  const sg0 = ar >= 0 ? 1 : -1;
  const en = [];
  for (let i = 0; i < N; i++) { const a = pts[i], b = pts[(i + 1) % N]; const dx = b[0] - a[0], dr = b[1] - a[1], l = Math.hypot(dx, dr) || 1e-9; en.push([sg0 * dr / l, -sg0 * dx / l]); }
  const cosLim = Math.cos(40 * DEG3);
  const avg = (a, b) => { if (a[0] * b[0] + a[1] * b[1] > cosLim) { const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; } return null; };
  const cfn = o.colorFn;
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N, pa = pts[i], pb = pts[j];
    if (pa[1] < 1e-5 && pb[1] < 1e-5) continue;
    const na = avg(en[(i - 1 + N) % N], en[i]) || en[i], nb = avg(en[i], en[j]) || en[i];
    const bk = B[0], base = bk.pos.length / 3;
    const ca = cfn ? cfn(pa[0]) : null, cb = cfn ? cfn(pb[0]) : null;
    for (let k = 0; k <= ns; k++) {
      const ph = A0 + k * dA, c = Math.cos(ph), s = Math.sin(ph);
      bk.pos.push(pa[0], pa[1] * c, pa[1] * s, pb[0], pb[1] * c, pb[1] * s);
      bk.nor.push(na[0], na[1] * c, na[1] * s, nb[0], nb[1] * c, nb[1] * s);
      bk.uv.push(pa[0] * 3, ph * Math.max(pa[1], .05) * 3, pb[0] * 3, ph * Math.max(pb[1], .05) * 3);
      if (ca) bk.col.push(ca[0], ca[1], ca[2], cb[0], cb[1], cb[2]); else bk.col.push(1, 1, 1, 1, 1, 1);
    }
    const ph = A0 + dA * .5, c = Math.cos(ph), s = Math.sin(ph);
    const want = [en[i][0], en[i][1] * c, en[i][1] * s];
    const P = q => [bk.pos[q * 3], bk.pos[q * 3 + 1], bk.pos[q * 3 + 2]];
    const triN = (a, b, d) => { const A = P(a), Bv = P(b), C = P(d); const u = [Bv[0] - A[0], Bv[1] - A[1], Bv[2] - A[2]], v = [C[0] - A[0], C[1] - A[1], C[2] - A[2]]; return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; };
    const n1 = triN(base, base + 1, base + 3), n2 = triN(base, base + 3, base + 2);
    const nn = Math.hypot(...n1) > Math.hypot(...n2) ? n1 : n2;
    const flip = (nn[0] * want[0] + nn[1] * want[1] + nn[2] * want[2]) < 0;
    const degA = pa[1] < 1e-5, degB = pb[1] < 1e-5;
    for (let k = 0; k < ns; k++) {
      const A = base + 2 * k, Bq = A + 1, A2 = A + 2, B2 = A + 3;
      if (!degB) flip ? bk.idx.push(A, B2, Bq) : bk.idx.push(A, Bq, B2);
      if (!degA) flip ? bk.idx.push(A, A2, B2) : bk.idx.push(A, B2, A2);
    }
  }
  if (!full) {
    let faces = [];
    try { faces = T3.ShapeUtils.triangulateShape(pts.map(p => new T3.Vector2(p[0], p[1])), []); } catch (e) { faces = []; }
    [[p0, 1], [p1, -1]].forEach(([pd, sg]) => {
      const ph = pd * DEG3, c = Math.cos(ph), s = Math.sin(ph);
      const nrm = [0, s * sg, -c * sg];
      const bk = B[1], base = bk.pos.length / 3;
      pts.forEach(p => { bk.pos.push(p[0], p[1] * c, p[1] * s); bk.nor.push(nrm[0], nrm[1], nrm[2]); bk.uv.push(p[0], p[1]); const cc = cfn ? cfn(p[0]) : null; cc ? bk.col.push(cc[0], cc[1], cc[2]) : bk.col.push(1, 1, 1); });
      faces.forEach(f => {
        const A = [pts[f[0]][0], pts[f[0]][1] * c, pts[f[0]][1] * s], Bp = [pts[f[1]][0], pts[f[1]][1] * c, pts[f[1]][1] * s], C = [pts[f[2]][0], pts[f[2]][1] * c, pts[f[2]][1] * s];
        const u = [Bp[0] - A[0], Bp[1] - A[1], Bp[2] - A[2]], v = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
        const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        if (n[0] * nrm[0] + n[1] * nrm[1] + n[2] * nrm[2] < 0) bk.idx.push(base + f[0], base + f[2], base + f[1]); else bk.idx.push(base + f[0], base + f[1], base + f[2]);
      });
    });
  }
  return B;
}
/* merge many revolve bucket sets into one geometry with groups [surface, cut] */
function packMerge3(list) {
  const pos = [], nor = [], uv = [], cl = [], idx = [], groups = [];
  [0, 1].forEach(m => {
    const s = idx.length;
    list.forEach(B => { const b = B[m], vb = pos.length / 3; for (let i = 0; i < b.pos.length; i++) pos.push(b.pos[i]); for (let i = 0; i < b.nor.length; i++) nor.push(b.nor[i]); for (let i = 0; i < b.uv.length; i++) uv.push(b.uv[i]); for (let i = 0; i < b.col.length; i++) cl.push(b.col[i]); for (let i = 0; i < b.idx.length; i++) idx.push(b.idx[i] + vb); });
    if (idx.length > s) groups.push([s, idx.length - s, m]);
  });
  const g = new T3.BufferGeometry();
  g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new T3.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T3.Float32BufferAttribute(cl, 3));
  g.setIndex(pos.length / 3 > 65535 ? new T3.Uint32BufferAttribute(idx, 1) : new T3.Uint16BufferAttribute(idx, 1));
  groups.forEach(([s, c, m]) => g.addGroup(s, c, m));
  g.computeBoundingSphere(); GL.geos.push(g); return g;
}

/* ---------- aerofoil sections and lofted blades (tree §4.6) ---------- */
function section3(chord, staggerDeg, camberDeg, tc, n) {
  const m = 0.5 * Math.tan(camberDeg * DEG3 / 4), up = [], lo = [], us = [];
  for (let k = 0; k <= n; k++) {
    const u = (1 - Math.cos(Math.PI * k / n)) / 2, yc = 4 * m * u * (1 - u);
    const yt = 5 * tc * (0.2969 * Math.sqrt(u) - 0.1260 * u - 0.3516 * u * u + 0.2843 * u * u * u - 0.1036 * u * u * u * u);
    up.push([u, yc + yt]); lo.push([u, yc - yt]); us.push(u);
  }
  const s = staggerDeg * DEG3, cs = Math.cos(s), sn = Math.sin(s), loop = [], uu = [];
  const put = (p, u) => { const x = p[0] - 0.5, y = p[1]; loop.push([chord * (x * cs - y * sn), chord * (x * sn + y * cs)]); uu.push(u); };
  for (let k = 0; k <= n; k++) put(up[k], us[k]);
  for (let k = n - 1; k >= 1; k--) put(lo[k], us[k]);
  return { loop, u: uu };
}
const quad3s = (h, m, t, s) => h * (2 * s - 1) * (s - 1) + m * 4 * s * (1 - s) + t * s * (2 * s - 1);
function loft3(P, J, n, opts) {
  opts = opts || {};
  const pos = [], idx = [], lead = [], rings = [];
  for (let j = 0; j < J; j++) {
    const s = j / (J - 1), q = k => quad3s(P[k][0], P[k][1], P[k][2], s);
    const sec = section3(q('chord'), q('stagger'), q('camber'), q('tc'), n);
    const span = P.radius ? q('radius') : s, sw = P.sweep ? q('sweep') : 0, ln = P.lean ? q('lean') : 0;
    const ring = [];
    sec.loop.forEach((p, k) => { let a = p[0] + sw + (opts.x || 0), b = p[1] + ln, y = span, z = b; if (opts.wrap) { y = span * Math.cos(b / span); z = span * Math.sin(b / span); } ring.push(pos.length / 3); pos.push(a, y, z); lead.push(sec.u[k] < 0.08 ? 1 : 0); });
    rings.push(ring);
  }
  const M = rings[0].length;
  for (let j = 0; j < J - 1; j++) for (let k = 0; k < M; k++) { const a = rings[j][k], b = rings[j][(k + 1) % M], c = rings[j + 1][(k + 1) % M], d = rings[j + 1][k]; idx.push(a, d, b, b, d, c); }
  const cap = (ring, flip) => { const base = pos.length / 3; ring.forEach(i => { pos.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); lead.push(lead[i]); }); const U = k => base + k, Lo = k => k === 0 ? base : k === n ? base + n : base + 2 * n - k; for (let k = 0; k < n; k++) { [[U(k), U(k + 1), Lo(k + 1)], [U(k), Lo(k + 1), Lo(k)]].forEach(t => { if (t[0] === t[1] || t[1] === t[2] || t[0] === t[2]) return; if (flip) idx.push(t[0], t[2], t[1]); else idx.push(t[0], t[1], t[2]); }); } };
  cap(rings[J - 1], false); if (opts.rootCap !== false) cap(rings[0], true);
  return { pos, idx, lead };
}
const FAM3 = {
  compR: { chord: [1, 1, 1], stagger: [30, 41, 52], camber: [30, 21, 12], tc: [.08, .06, .04] },
  compS: { chord: [1, 1, 1], stagger: [-22, -28, -34], camber: [34, 30, 26], tc: [.07, .065, .06] },
  turbR: { chord: [1, 1, 1], stagger: [-26, -35, -44], camber: [85, 72.5, 60], tc: [.18, .15, .12] },
  turbV: { chord: [1, 1, 1], stagger: [36, 38, 40], camber: [70, 66, 62], tc: [.16, .15, .14] }
};
function bladeGeo3(arr, lead) {
  const g = new T3.BufferGeometry();
  g.setAttribute('position', new T3.Float32BufferAttribute(arr.pos, 3)); g.setIndex(arr.idx);
  if (lead) { const c = []; arr.lead.forEach(v => { const k = v ? [0.86, 0.88, 0.9] : [0.62, 0.65, 0.69]; c.push(k[0], k[1], k[2]); }); g.setAttribute('color', new T3.Float32BufferAttribute(c, 3)); }
  g.computeVertexNormals(); g.computeBoundingSphere(); return g;
}

/* ---------- canvas textures ---------- */
function canvasTex3(w, h, draw) {
  const c = D_.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext && c.getContext('2d');
  if (x) { try { draw(x, w, h); } catch (e) {} }
  const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; return t;
}
function spiralTex3() {
  const t = canvasTex3(256, 256, (x, w, h) => { x.fillStyle = '#22262c'; x.fillRect(0, 0, w, h); x.strokeStyle = '#f4f1ea'; x.lineWidth = 18; x.lineCap = 'round'; x.beginPath(); for (let i = 0; i <= 60; i++) { const k = i / 60; x.lineTo(k * w, ((k * 1.5) % 1) * h); if (((k * 1.5) % 1) > .97) { x.stroke(); x.beginPath(); } } x.stroke(); });
  t.wrapS = t.wrapT = T3.RepeatWrapping; return t;
}

/* ---------- materials (tree §4.7) ---------- */
const MATDEF3 = {
  paint: { c: '#b9b6af', m: 0, r: .46, phys: 1, cc: .4, ccr: .3 },
  paintSatin: { c: '#b2afa8', m: 0, r: .55, phys: 1, cc: .25, ccr: .4 },
  alu: { c: '#c9ced4', m: 1, r: .2, env: 0.9 },
  ti: { c: '#8f969e', m: 1, r: .34, env: 1.1 },
  steel: { c: '#7c838b', m: 1, r: .40 },
  nickel: { c: '#6e6a66', m: 1, r: .48 },
  composite: { c: '#ffffff', m: 0, r: .5, map: 'spiral' },
  cut: { c: '#ffffff', m: 0, r: .6, vc: 1 },
  liner: { c: '#3a2a22', m: .6, r: .6 },
  fan: { c: '#ffffff', m: 1, r: .32, vc: 1, env: 1.15 },
  bladeC: { c: '#8f969e', m: 1, r: .36 },
  bladeS: { c: '#7c838b', m: 1, r: .42 },
  hot: { c: '#6e6a66', m: 1, r: .46 },
  bolt: { c: '#b9bec5', m: 1, r: .25 }
};
const TEX3 = {};
function mat3(key, own) {
  const k = 'M' + key;
  if (!own && GL[k]) return GL[k];
  const d = MATDEF3[key];
  const P = { color: col3(d.c), metalness: d.m, roughness: d.r, side: T3.DoubleSide };
  const m = d.phys ? new T3.MeshPhysicalMaterial(Object.assign(P, { clearcoat: d.cc, clearcoatRoughness: d.ccr })) : new T3.MeshStandardMaterial(P);
  if (d.vc) m.vertexColors = true;
  if (d.map === 'spiral') { TEX3.spiral = TEX3.spiral || spiralTex3(); m.map = TEX3.spiral; }
  m.envMapIntensity = d.env || 0.9;
  if (own) GL.mats.push(m); else GL[k] = m;
  return m;
}
/* gas temperature (K) along the core and bypass, from the live cycle */
function tempFns3(p, o) {
  const S = stationVals(o);
  const gx = [p.xLip, 0, p.xs0, p.x25, p.x3, p.xc0 + 0.25, p.x4, p.x45, p.x5, p.x9 + 0.1];
  const gT = [S[2].T, S[2].T, lerp(S[2].T, S[25].T, 0.6), S[25].T, S[3].T, lerp(S[3].T, S[4].T, 0.7), S[4].T, S[45].T, S[5].T, S[9].T];
  const core = x => { if (x <= gx[0]) return S[0].T; for (let i = 1; i < gx.length; i++) if (x <= gx[i]) return lerp(gT[i - 1], gT[i], (x - gx[i - 1]) / Math.max(1e-6, gx[i] - gx[i - 1])); return S[9].T; };
  const byp = x => x < 0 ? lerp(S[0].T, S[2].T, clamp((x - p.xLip) / Math.max(0.1, -p.xLip), 0, 1)) : x < p.cf ? lerp(S[2].T, S[13].T, x / p.cf) : x < p.x19 ? S[13].T : S[19].T;
  return { S, core, byp };
}
const lin3 = c => [Math.pow(c[0] / 255, 2.2), Math.pow(c[1] / 255, 2.2), Math.pow(c[2] / 255, 2.2)];
const rampLin3 = T => lin3(rampRGB(tOfK(T)));
const ENAMEL3 = { cold: lin3([60, 110, 168]), amber: lin3([201, 150, 58]), red: lin3([196, 71, 43]) };

/* ---------- GLSL ---------- */
const GLSL_HDR = '#include <tonemapping_fragment>\n #include <encodings_fragment>\n';
function ribbonMat3() {
  if (GL.ribMat) return GL.ribMat;
  GL.uTime = GL.uTime || { value: 0 };
  GL.ribMat = new T3.ShaderMaterial({
    uniforms: { uTime: GL.uTime, uA: { value: 0.55 } },
    vertexShader: 'attribute float aU;attribute float aT;attribute float aSeed;attribute float aSide;attribute vec3 aCol;varying float vU;varying float vT;varying float vSeed;varying float vSide;varying vec3 vCol;void main(){vU=aU;vT=aT;vSeed=aSeed;vSide=aSide;vCol=aCol;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: 'uniform float uTime;uniform float uA;varying float vU;varying float vT;varying float vSeed;varying float vSide;varying vec3 vCol;\nfloat comet(float p){return smoothstep(0.0,0.85,p)*(1.0-smoothstep(0.92,1.0,p));}\nvoid main(){float p=fract(vT*0.85-uTime*0.85+vSeed);float edge=smoothstep(0.0,0.05,vU)*(1.0-smoothstep(0.88,1.0,vU));float side=1.0-smoothstep(0.55,1.0,abs(vSide));float a=comet(p)*edge*uA*(0.65+0.35*side);gl_FragColor=vec4(vCol*a*1.5,a);\n' + GLSL_HDR + '}',
    transparent: true, depthWrite: false, depthTest: true, blending: T3.AdditiveBlending, side: T3.DoubleSide
  });
  return GL.ribMat;
}
function plumeMat3(hex, peak) {
  const m = new T3.ShaderMaterial({
    uniforms: { uC: { value: col3(hex) }, uA: { value: peak }, uX: { value: new T3.Vector2(0, 1) } },
    vertexShader: 'varying float vX;varying vec3 vN;varying vec3 vV;void main(){vX=position.x;vec4 mv=modelViewMatrix*vec4(position,1.0);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
    fragmentShader: 'uniform vec3 uC;uniform float uA;uniform vec2 uX;varying float vX;varying vec3 vN;varying vec3 vV;void main(){float t=clamp((vX-uX.x)/(uX.y-uX.x),0.0,1.0);float fr=abs(dot(normalize(vN),normalize(vV)));float a=uA*(1.0-t)*(1.0-t)*smoothstep(0.0,0.04,t)*(0.35+0.65*fr);gl_FragColor=vec4(uC*a,a);\n' + GLSL_HDR + '}',
    transparent: true, depthWrite: false, blending: T3.AdditiveBlending, side: T3.DoubleSide
  });
  GL.mats.push(m); return m;
}
function rimMat3(hex, a) {
  const m = new T3.ShaderMaterial({
    uniforms: { uC: { value: col3(hex) }, uA: { value: a } },
    vertexShader: 'varying vec3 vN;varying vec3 vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.0);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
    fragmentShader: 'uniform vec3 uC;uniform float uA;varying vec3 vN;varying vec3 vV;void main(){float fr=1.0-abs(dot(normalize(vN),normalize(vV)));float a=uA*(0.25+0.75*pow(fr,2.0));gl_FragColor=vec4(uC*a,a);\n' + GLSL_HDR + '}',
    transparent: true, depthWrite: false, blending: T3.AdditiveBlending, side: T3.DoubleSide
  });
  GL.mats.push(m); return m;
}
function flameMat3() {
  if (GL.flameMat) return GL.flameMat;
  GL.uTime = GL.uTime || { value: 0 }; GL.uGlow = GL.uGlow || { value: 1 };
  GL.flameMat = new T3.ShaderMaterial({
    uniforms: { uTime: GL.uTime, uGlow: GL.uGlow },
    vertexShader: 'varying float vL;varying vec3 vN;varying vec3 vV;void main(){vL=position.x;vec4 wp=vec4(position,1.0);\n#ifdef USE_INSTANCING\nwp=instanceMatrix*wp;vec3 nn=mat3(instanceMatrix)*normal;\n#else\nvec3 nn=normal;\n#endif\nvec4 mv=modelViewMatrix*wp;vN=normalize(normalMatrix*nn);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
    fragmentShader: 'uniform float uTime;uniform float uGlow;varying float vL;varying vec3 vN;varying vec3 vV;float h(float n){return fract(sin(n)*43758.5453);}float vn(float x){float i=floor(x),f=fract(x);return mix(h(i),h(i+1.0),f*f*(3.0-2.0*f));}void main(){float fr=abs(dot(normalize(vN),normalize(vV)));float fl=0.75+0.25*vn(uTime*3.1+vL*4.0)+0.1*vn(uTime*7.3);vec3 core=vec3(1.0,0.8796,0.6724),mid=vec3(1.0,0.195,0.024);vec3 c=mix(mid,core,pow(fr,2.0)*(1.0-vL*0.7));float a=pow(fr,1.5)*(1.0-smoothstep(0.55,1.0,vL))*smoothstep(0.0,0.08,vL)*fl;gl_FragColor=vec4(c*a*2.5*uGlow,a);\n' + GLSL_HDR + '}',
    transparent: true, depthWrite: false, blending: T3.AdditiveBlending
  });
  return GL.flameMat;
}
const FinalShader3 = {
  uniforms: { tDiffuse: { value: null }, uRes: { value: null }, uCenter: { value: null }, uFrame: { value: 0 }, uGrain: { value: 1 }, uExp: { value: 0.82 } },
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader: 'uniform sampler2D tDiffuse;uniform vec2 uRes;uniform vec2 uCenter;uniform float uFrame;uniform float uGrain;uniform float uExp;varying vec2 vUv;vec3 aces(vec3 x){return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0);}vec3 toSRGB(vec3 c){vec3 lo=c*12.92;vec3 hi=1.055*pow(max(c,vec3(0.0)),vec3(1.0/2.4))-0.055;return mix(lo,hi,step(vec3(0.0031308),c));}void main(){vec3 c=texture2D(tDiffuse,vUv).rgb;c=aces(c*uExp);float hd=0.5*length(uRes);float d=length(gl_FragCoord.xy-uCenter)/hd;c*=1.0-0.22*smoothstep(0.55,1.05,d);float n=fract(sin(dot(gl_FragCoord.xy+vec2(uFrame*0.618,uFrame*0.377),vec2(12.9898,78.233)))*43758.5453);c*=1.0+(n-0.5)*0.024*uGrain;gl_FragColor=vec4(toSRGB(c)+(n-0.5)/255.0,1.0);}'
};

/* ---------- renderer, scene, composer ---------- */
function init3D() {
  const T = W_.THREE; if (!T || !T.OrbitControls) return false;
  T3 = T; GL.T = T; GL.tier = detectTier3();
  if (T.ColorManagement) T.ColorManagement.legacyMode = false;
  const cv = $('#gl'), tier = TIERS3[GL.tier];
  const useComp = tier.bloom && T.EffectComposer && T.RenderPass && T.UnrealBloomPass && T.ShaderPass;
  let r;
  try { r = new T.WebGLRenderer({ canvas: cv, antialias: !useComp, alpha: false, powerPreference: 'high-performance' }); } catch (e) { errlog.push('webgl: ' + e.message); return false; }
  if (!r.getContext()) return false;
  r.outputEncoding = T.sRGBEncoding; r.setClearColor(0x0c0f14, 1);
  GL.r = r; GL.isGL2 = !!(r.capabilities && r.capabilities.isWebGL2);
  const scene = GL.scene = new T.Scene();
  GL.cam = new T.PerspectiveCamera(30, 1, 0.05, 600);
  try { const pm = new T.PMREMGenerator(r); scene.environment = pm.fromScene(new T.RoomEnvironment(), 0.04).texture; pm.dispose(); } catch (e) { errlog.push('env: ' + e.message); }
  const key = new T.DirectionalLight(0xfff4e6, 1.9); key.position.set(-6, 8, 7); scene.add(key);
  const rim = new T.DirectionalLight(0xa9c8ff, 1.5); rim.position.set(6, 4, -8); scene.add(rim);
  scene.add(new T.HemisphereLight(0xcfd8e6, 0x1a1410, 0.35));
  GL.f1 = new T.PointLight(0xff7a2e, 3, 4, 2); GL.f2 = new T.PointLight(0xff7a2e, 2, 4, 2); scene.add(GL.f1, GL.f2);
  /* backdrop: screen-space radial gradient (tree) */
  const bm = new T.ShaderMaterial({
    uniforms: { uC: { value: new T.Vector2(400, 300) }, uRes: { value: new T.Vector2(800, 600) }, uG: { value: col3('#262d38') }, uS: { value: col3('#0c0f14') } },
    vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: 'uniform vec2 uC;uniform vec2 uRes;uniform vec3 uG;uniform vec3 uS;void main(){vec2 d=(gl_FragCoord.xy-uC)/uRes.y;float r=length(d*vec2(0.62,1.0));vec3 c=mix(uG,uS,smoothstep(0.0,0.62,r));c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-0.5)/255.0;gl_FragColor=vec4(c,1.0);\n' + GLSL_HDR + '}',
    side: T.BackSide, depthWrite: false
  });
  GL.sky = new T.Mesh(new T.SphereGeometry(300, 32, 16), bm); GL.sky.renderOrder = -10; GL.sky.frustumCulled = false; scene.add(GL.sky);
  GL.floorTex = canvasTex3(512, 512, (x, w, h) => { x.save(); x.translate(w / 2, h / 2); x.scale(3.2, 1); const g = x.createRadialGradient(0, 0, 0, 0, 0, 78); g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(.5, 'rgba(0,0,0,.32)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 78, 0, 7); x.fill(); x.restore(); });
  GL.floor = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: GL.floorTex, transparent: true, depthWrite: false }));
  GL.floor.rotation.x = -Math.PI / 2; GL.floor.renderOrder = -5; scene.add(GL.floor);
  GL.root = new T.Group(); scene.add(GL.root);
  const c = new T.OrbitControls(GL.cam, cv); c.enableDamping = true; c.dampingFactor = 0.08; c.enablePan = false; c.rotateSpeed = 0.6; c.zoomSpeed = 2;
  c.minPolarAngle = 30 * DEG3; c.maxPolarAngle = 130 * DEG3;
  c.addEventListener('change', () => { GL.need = true; }); c.addEventListener('start', () => { GL.user = true; GL.fly = null; });
  GL.ctl = c;
  cv.addEventListener('dblclick', () => { GL.user = false; fitCamera(true, true); });
  cv.addEventListener('webglcontextlost', ev => { ev.preventDefault(); GL.lost = true; }, false);
  cv.addEventListener('webglcontextrestored', () => { GL.lost = false; GL.need = true; }, false);
  GL.useComp = !!useComp;
  GL.ok = true;
  resize3D();
  build3D();
  return true;
}
function setupComposer3(w, h, dpr) {
  const T = T3, r = GL.r;
  let type = T.HalfFloatType;
  if (!GL.isGL2 && !(r.extensions.has('OES_texture_half_float') && r.extensions.has('EXT_color_buffer_half_float'))) type = T.UnsignedByteType;
  if (GL.isGL2 && !r.extensions.has('EXT_color_buffer_float') && !r.extensions.has('EXT_color_buffer_half_float')) type = T.UnsignedByteType;
  const rt = new T.WebGLRenderTarget(Math.round(w * dpr), Math.round(h * dpr), { type, samples: GL.isGL2 ? 4 : 0 });
  const cp = new T.EffectComposer(r, rt);
  cp.addPass(new T.RenderPass(GL.scene, GL.cam));
  const div = GL.tier === 'high' ? 2 : 4;
  GL.bloom = new T.UnrealBloomPass(new T.Vector2(Math.round(w * dpr / div), Math.round(h * dpr / div)), GL.tier === 'high' ? .34 : .3, .5, .92);
  /* the bloom mips are 8-bit by default: a faint wide halo then quantises into visible blocks once it
     is lifted to sRGB. Keep the chain in half float where it can be filtered linearly (WebGL2, or
     WebGL1 with OES_texture_half_float_linear); otherwise stay 8-bit but drop the two widest mips and
     raise the threshold so only a tight, smooth glow is left. */
  const hfLin = GL.isGL2 || r.extensions.has('OES_texture_half_float_linear');
  GL.bloom8 = !(type === T.HalfFloatType && hfLin) || /bloom8/.test(location.hash);
  if (!GL.bloom8) [GL.bloom.renderTargetBright].concat(GL.bloom.renderTargetsHorizontal, GL.bloom.renderTargetsVertical).forEach(t => { t.texture.type = T.HalfFloatType; });
  else { GL.bloom.threshold = 0.97; GL.bloom.strength = 0.22; GL.bloom.radius = 0.3; const bf = GL.bloom.compositeMaterial && GL.bloom.compositeMaterial.uniforms.bloomFactors; if (bf) bf.value = [1.0, 0.7, 0.35, 0.0, 0.0]; }
  cp.addPass(GL.bloom);
  GL.fin = new T.ShaderPass(FinalShader3);
  GL.fin.uniforms.uRes.value = new T.Vector2(w * dpr, h * dpr); GL.fin.uniforms.uCenter.value = new T.Vector2(w * dpr / 2, h * dpr / 2);
  cp.addPass(GL.fin);
  r.toneMapping = T.NoToneMapping;
  GL.comp = cp;
}
function resize3D() {
  if (!GL.ok) return;
  const sr = stageRect(), dpr = Math.min(W_.devicePixelRatio || 1, TIERS3[GL.tier].dpr);
  GL.r.setPixelRatio(dpr); GL.r.setSize(sr.w, sr.h, false); GL.dpr = dpr;
  if (GL.useComp) { try { if (!GL.comp) setupComposer3(sr.w, sr.h, dpr); else { GL.comp.setPixelRatio && GL.comp.setPixelRatio(1); GL.comp.setSize(Math.round(sr.w * dpr), Math.round(sr.h * dpr)); GL.fin.uniforms.uRes.value.set(sr.w * dpr, sr.h * dpr); } } catch (e) { errlog.push('composer: ' + e.message); GL.comp = null; GL.useComp = false; } }
  if (!GL.comp) { GL.r.toneMapping = T3.ACESFilmicToneMapping; GL.r.toneMappingExposure = 0.82; }
  GL.sky.material.uniforms.uRes.value.set(sr.w * dpr, sr.h * dpr);
  GL.W = sr.w; GL.H = sr.h; fitCamera(false, true); GL.need = true;
}
function disposeAll() {
  GL.geos.forEach(g => { try { g.dispose(); } catch (e) {} }); GL.geos = [];
  GL.mats.forEach(m => { try { m.dispose(); } catch (e) {} }); GL.mats = [];
  while (GL.root.children.length) GL.root.remove(GL.root.children[0]);
  GL.spinLP = []; GL.spinHP = []; GL.fx = {}; GL.deco = null; GL.mods = {}; GL.cowls = [];
}

/* ---------- build from the profile ---------- */
function rowFam3(k) { return k === 'boost' || k === 'hpc' ? 'compR' : k === 'boostS' || k === 'hpcS' ? 'compS' : k === 'hpt' || k === 'lpt' ? 'turbR' : 'turbV'; }
/* ---------- explode: the modules slide apart along the axis, the cowls fade (tree §explode) ---------- */
const XMOD3 = ['fan', 'boost', 'hpc', 'comb', 'hpt', 'lpt', 'noz'];
const XNAME3 = { fan: ['Fan', 'Fan'], boost: ['Booster', 'LPC'], hpc: ['HP compressor', 'HPC'], comb: ['Combustor', 'Burner'], hpt: ['HP turbine', 'HPT'], lpt: ['LP turbine', 'LPT'], noz: ['Nozzle', 'Nozzle'] };
const EXPL3 = { on: false, k: {}, from: {}, t0: 0, dur: 1150, stag: 70, anim: false, kmax: 0 };
function modBounds3(p) {
  const b = { fan: [p.xLip, p.xs0], boost: [p.xs0, p.x25], hpc: [p.x25, p.xc0], comb: [p.xc0, p.x4], hpt: [p.x4, p.x45], lpt: [p.x45, p.x5], noz: [p.x5, p.xEnd] };
  if (!p.nB) { b.hpc[0] = p.xs0; delete b.boost; }
  return b;
}
function modOf3(x) { const b = GL.mb; for (let i = 0; i < XMOD3.length; i++) { const k = XMOD3[i]; if (b[k] && x < b[k][1] - 1e-6) return k; } return 'noz'; }
function explodeOffsets3(p) {
  const L = p.xEnd - p.xLip, g = clamp(0.085 * L, 0.3, 3), o = {}; let i = 0;
  const fcOver = Math.max(0, Math.min(p.mixed ? p.x9 : p.x19, p.xs0 + 0.8) - p.xs0);   /* the fan case reaches back over the booster */
  XMOD3.forEach(k => { if (!GL.mb[k]) return; o[k] = k === 'fan' ? -(fcOver + 1.1 * g) : (i++) * g; });
  return o;
}
function mod3(k) {
  let g = GL.mods[k]; if (g) return g;
  g = GL.mods[k] = new T3.Group(); GL.root.add(g); return g;
}
function spinMod3(k, sp) {
  const key = k + '_' + sp; let g = GL.mods[key]; if (g) return g;
  g = GL.mods[key] = new T3.Group(); mod3(k).add(g); (sp === 'LP' ? GL.spinLP : GL.spinHP).push(g); return g;
}
/* per-module radius, for labels, the exploded camera box and engineRect3 */
function modMeta3(p) {
  const cas = sortX(p.casPts), hub = sortX(p.hubPts), m = {};
  Object.keys(GL.mb).forEach(k => {
    const [a, b] = GL.mb[k]; let r = 0;
    for (let i = 0; i <= 8; i++) { const x = lerp(a, b, i / 8); r = Math.max(r, at3(hub, x), x >= cas[0][0] ? at3(cas, x) + 0.06 : 0); }
    if (k === 'fan') r = Math.max(r, p.Rf * 1.0 + 0.05);
    if (k === 'boost' || (k === 'hpc' && !p.nB)) r = Math.max(r, p.rSplit);
    m[k] = { x0: a, x1: b, r };
  });
  return m;
}
function build3D() {
  if (!GL.ok || !ST.prof) return;
  const p = ST.prof, o = goodCur() || lastGoodD || ST.cur, tier = TIERS3[GL.tier], segs = tier.segs;
  if (!o) return;
  disposeAll();
  GL.built = { prof: p, o, heat: ST.heat };
  GL.mb = modBounds3(p); GL.xoff = explodeOffsets3(p); GL.mmeta = modMeta3(p);
  const root = GL.root, heat = ST.heat;
  const TF = tempFns3(p, o), S = TF.S;
  const spinG = sp => { const g = new T3.Group(); root.add(g); (sp === 'LP' ? GL.spinLP : GL.spinHP).push(g); return g; };
  const gLP = spinG('LP'), gHP = spinG('HP');
  const cowlG = mod3('cowl');
  /* cut-face colour: enamel by zone (cold / amber / red), or the gas temperature ramp in heat view */
  const zone = x => x < p.x3 - 0.6 ? ENAMEL3.cold : x < p.x3 ? ENAMEL3.cold.map((v, i) => lerp(v, ENAMEL3.amber[i], (x - p.x3 + 0.6) / 0.6)) : x < p.xc0 ? ENAMEL3.amber : x < p.xc0 + 0.3 ? ENAMEL3.amber.map((v, i) => lerp(v, ENAMEL3.red[i], (x - p.xc0) / 0.3)) : ENAMEL3.red;
  const cutCol = x => heat ? rampLin3(TF.core(x)).map(v => v * 0.8) : zone(x);
  const cutColB = x => heat ? rampLin3(Math.max(TF.byp(x), S[2].T)).map(v => v * 0.65) : ENAMEL3.cold;
  const add = (B, surf, cut, parent) => { const g = packMerge3(Array.isArray(B[0]) ? B : [B]); const m = new T3.Mesh(g, [surf, cut || surf]); (parent || root).add(m); return m; };
  /* the cowls fade out in the exploded view, so they get their own materials */
  const addCowl = (B, key, cut) => { const m = add(B, mat3(key, true), cut ? mat3('cut', true) : null, cowlG); GL.cowls.push(m); return m; };
  const W = WEDGE3;
  /* split [a,b] at the module boundaries (and at extra breaks) and call fn(a, b, module) for each piece */
  const pieces = (a, b, fn, extra) => { const br = [a, b]; Object.keys(GL.mb).forEach(k => br.push(GL.mb[k][0], GL.mb[k][1])); (extra || []).forEach(x => br.push(x)); const xs = br.filter(x => x >= a - 1e-6 && x <= b + 1e-6).sort((u, v) => u - v).filter((x, i, A) => !i || x - A[i - 1] > 1e-4); for (let i = 1; i < xs.length; i++) if (xs[i] - xs[i - 1] > 0.02) fn(xs[i - 1], xs[i], modOf3((xs[i - 1] + xs[i]) / 2)); };
  /* nacelle (painted cowl, outer cut) + fan case liner (titanium, inner cut) + polished lip */
  const nacLoop = { pts: p.nacOutPts.map(q => q.slice()).concat(p.nacInPts.slice().reverse().map(q => q.slice())) };
  addCowl(revolve3(nacLoop, W.outer[0], W.outer[1], segs, { colorFn: cutColB }), 'paint', true);
  const fcEnd = Math.min(p.mixed ? p.x9 : p.x19, p.xs0 + 0.8);
  const fc = slice3(p.nacInPts, Math.max(p.xLip + 0.15, -0.25), fcEnd);
  add(revolve3(band3(fc, 0.05), W.inner[0], W.inner[1], segs, { colorFn: cutColB }), mat3('ti'), mat3('cut'), mod3('fan'));
  const lip = slice3(p.nacOutPts, p.xLip, p.xLip + Math.min(0.5, -p.xLip * 0.6));
  addCowl(revolve3(band3(lip, -0.03), 0, 360, segs), 'alu');
  /* core cowl skin (outer cut) and core casing (inner cut, metal by zone), one piece per module */
  const cowlEnd = p.cowlPts[p.cowlPts.length - 1][0];
  const cowlLine = sortX(p.cowlPts.slice(1));
  addCowl(revolve3(band3(cowlLine, -0.04), W.outer[0], W.outer[1], segs, { colorFn: x => x < p.x19 ? cutColB(x) : cutCol(x) }), 'paintSatin', true);
  const cas = sortX(p.casPts.filter(q => q[0] <= cowlEnd + 0.01));
  const xa = cas[0][0], xb = cas[cas.length - 1][0];
  pieces(xa, xb, (a, b, k) => add(revolve3(band3(slice3(cas, a, b), 0.06), W.inner[0], W.inner[1], segs, { colorFn: cutCol }), mat3(b <= p.x3 + 1e-6 ? 'ti' : 'nickel'), mat3('cut'), mod3(k)), [p.x3]);
  const xsp = Math.min(xa + 0.35, cowlLine[cowlLine.length - 1][0]);
  add(revolve3(bandLines3(slice3(cas, xa, xsp), slice3(cowlLine, xa, xsp)), W.outer[0], W.outer[1], segs, { colorFn: cutColB }), mat3('ti'), mat3('cut'), mod3(modOf3(xa + 0.01)));
  /* hub: spinner (spins), drums, plug */
  const hub = sortX(p.hubPts);
  add(revolve3({ pts: hub.filter(q => q[0] <= 0.02).concat([[0.02, at3(hub, 0.02)], [0.02, 0]]) }, 0, 360, segs), mat3('composite'), null, spinMod3('fan', 'LP'));
  add(revolve3(band3(slice3(hub, 0.02, p.xs0), -0.08), 0, 360, segs), mat3('ti'), null, spinMod3('fan', 'LP'));
  pieces(p.xs0, p.x5, (a, b, k) => add(revolve3(band3(slice3(hub, a, b), -0.06), W.inner[0], W.inner[1], segs, { colorFn: cutCol }), mat3('steel'), mat3('cut'), mod3(k)));
  add(revolve3({ pts: hub.filter(q => q[0] >= p.x5 - 1e-6).concat([[hub[hub.length - 1][0], 0], [p.x5, 0]]) }, 0, 360, segs), mat3('nickel'), null, mod3('noz'));
  /* shafts stay put (the modules slide along them); discs travel with their module */
  const shR = Math.max(0.06, p.r25t * 0.12);
  add(revolve3(rect3(0.05, p.x5 + 0.1, shR * 0.55, shR), 0, 360, 32), mat3('steel'), null, gLP);
  add(revolve3(rect3(p.x25, p.x45, shR * 1.15, shR * 1.6), 0, 360, 32), mat3('steel'), null, gHP);
  const discs = {};
  p.rows.forEach(r => { if (!r.rot || r.k === 'fan') return; const xm = (r.x0 + r.x1) / 2, hw = (r.x1 - r.x0) * (r.hot ? 0.32 : 0.18), rin = r.sp === 'HP' ? shR * 1.6 : shR, rout = Math.min(r.h0, r.h1) - 0.07; if (rout - rin < 0.05) return; const key = modOf3(xm) + '|' + r.sp; (discs[key] = discs[key] || []).push(revolve3(r.hot ? { pts: [[xm - hw, rin], [xm + hw, rin], [xm + hw * 0.4, (rin + rout) / 2], [xm + hw * 0.8, rout], [xm - hw * 0.8, rout], [xm - hw * 0.4, (rin + rout) / 2]] } : rect3(xm - hw, xm + hw, rin, rout), 0, 360, 40)); });
  Object.keys(discs).forEach(key => { const [k, sp] = key.split('|'); add(discs[key], mat3(sp === 'LP' ? 'ti' : 'steel'), null, spinMod3(k, sp)); });
  /* combustor: liner walls glowing with T4, flame tongues, point lights */
  const combG = mod3('comb');
  const liner = mat3('liner', true);
  const T4n = clamp((o.T4 - 900) / 1000, 0, 1.2);
  liner.emissive = col3('#ff5a1f'); liner.emissiveIntensity = 0.5 + 2.6 * T4n;
  const lx0 = p.xc0 + 0.12, lx1 = p.xc1 - 0.02, hO = p.rcm + p.h4 * 1.25, hI = p.rcm - p.h4 * 1.25;
  add(revolve3(band3([[lx0, hO], [lx0 + 0.3, hO + 0.02], [lx1, p.rcm + p.h4 * 0.62]], 0.025), W.inner[0], W.inner[1], segs), liner, null, combG);
  add(revolve3(band3([[lx0, hI], [lx0 + 0.3, hI - 0.02], [lx1, p.rcm - p.h4 * 0.62]], -0.025), W.inner[0], W.inner[1], segs), liner, null, combG);
  add(revolve3(rect3(lx0 - 0.03, lx0, hI, hO), W.inner[0], W.inner[1], segs), liner, null, combG);
  GL.uGlow = GL.uGlow || { value: 1 };
  if (o.bad !== 'nofuel') {
    const prof = []; for (let i = 0; i <= 12; i++) { const t = i / 12; prof.push(new T3.Vector2(0.2 * Math.pow(Math.sin(Math.PI * Math.pow(t, .62)), .9) + (i === 0 || i === 12 ? 0 : .002), t)); }
    const fg = new T3.LatheGeometry(prof, 14); fg.rotateZ(-Math.PI / 2); GL.geos.push(fg);
    const nF = tier.flames, im = new T3.InstancedMesh(fg, flameMat3(), nF);
    const M4 = new T3.Matrix4(), Tm = new T3.Matrix4(), Sm = new T3.Matrix4();
    const fl = (lx1 - lx0) * clamp(0.45 + 0.35 * T4n, 0.4, 0.85), fw = p.h4 * 1.4;
    for (let i = 0; i < nF; i++) { const ph = (i < 3 ? [20, 55, 88][i] : 105 + 255 * (i - 2) / (nF - 2)) * DEG3; M4.makeRotationX(ph).multiply(Tm.makeTranslation(lx0 + 0.02, p.rcm, 0)).multiply(Sm.makeScale(fl, fw, fw)); im.setMatrixAt(i, M4); }
    im.frustumCulled = false; im.renderOrder = 4; combG.add(im); GL.fx.flame = im;
    GL.uGlow.value = 0.3 + 0.9 * T4n;
  }
  const lp = (lx0 + lx1) / 2; GL.fBaseX = lp; GL.f1.position.set(lp, p.rcm * Math.cos(45 * DEG3), p.rcm * Math.sin(45 * DEG3)); GL.f2.position.set(lp, p.rcm, 0.05);
  GL.f1.distance = GL.f2.distance = p.r25t * 4; GL.f1.intensity = 3.2 * (0.2 + T4n); GL.f2.intensity = 2.0 * (0.2 + T4n);
  /* blade rows */
  if (!GL.famGeo || GL.famTier !== GL.tier) { GL.famGeo = {}; GL.famTier = GL.tier; Object.keys(FAM3).forEach(f => GL.famGeo[f] = bladeGeo3(loft3(FAM3[f], tier.J, tier.n, { rootCap: false }), false)); }
  const M4 = new T3.Matrix4(), R4 = new T3.Matrix4(), Tq = new T3.Matrix4(), S4 = new T3.Matrix4();
  const hot = (T) => clamp((T - 650) / 1100, 0, 1);
  const hlk = ST.hl ? hlKeys3(ST.hl) : [];
  p.rows.forEach(r => {
    const xm = (r.x0 + r.x1) / 2, Tg = r.k === 'fan' ? S[13].T : TF.core(xm);
    let geo, n, phis = [];
    if (r.k === 'fan') {
      const h = (r.h0 + r.h1) / 2, R = Math.min(r.t0, r.t1) * 0.99, ch = (r.x1 - r.x0) / 0.29;
      const FP = { radius: [h, lerp(h, R, 0.5), R], chord: [ch * .23, ch * .29, ch * .25], stagger: [18, 42, 60], camber: [38, 16, 4], tc: [.10, .05, .025], sweep: [0, -ch * .02, ch * .03], lean: [0, ch * .03, ch * .06] };
      geo = bladeGeo3(loft3(FP, tier.fJ, tier.fn, { wrap: true, x: xm }), true); GL.geos.push(geo);
      n = r.n; for (let i = 0; i < n; i++) phis.push(360 * i / n);
    } else {
      geo = GL.famGeo[rowFam3(r.k)];
      n = Math.max(12, Math.min(r.n, r.rot ? tier.maxRot : tier.maxStat));
      for (let i = 0; i < n; i++) { const ph = 360 * i / n; if (r.rot || ph >= 105) phis.push(ph); }
    }
    const m = mat3(r.k === 'fan' ? 'fan' : r.hot ? 'hot' : r.rot ? 'bladeC' : 'bladeS', true);
    const hk = hot(Tg);
    if (heat) {
      const rc = rampLin3(Tg);
      m.color.lerp(col3('#30353d'), 0.35);
      m.emissive = new T3.Color(rc[0], rc[1], rc[2]); m.emissiveIntensity = r.k === 'fan' ? 0.12 : 0.16 + 1.7 * hk * hk;
    } else if (r.hot) { m.emissive = col3('#ff3d00'); m.emissiveIntensity = 0.9 * hk * hk; }
    if (hlk.includes(r.k)) { m.emissive = col3('#ff4f00'); m.emissiveIntensity = Math.max(m.emissiveIntensity || 0, 0.55); }
    const im = new T3.InstancedMesh(geo, m, phis.length);
    const span = Math.max(0.01, (r.t0 + r.t1) / 2 - (r.h0 + r.h1) / 2 - 0.01), hub0 = (r.h0 + r.h1) / 2 + 0.005, chord = (r.x1 - r.x0);
    phis.forEach((ph, i) => {
      R4.makeRotationX(ph * DEG3);
      if (r.k === 'fan') M4.copy(R4);
      else { Tq.makeTranslation(xm, hub0, 0); S4.makeScale(chord, span, chord); M4.copy(R4).multiply(Tq).multiply(S4); }
      im.setMatrixAt(i, M4);
    });
    im.instanceMatrix.needsUpdate = true; im.frustumCulled = false;
    const mk = r.k === 'fan' ? 'fan' : modOf3(xm);
    (r.rot ? spinMod3(mk, r.sp) : mod3(mk)).add(im);
  });
  /* bypass outlet guide vanes (travel with the fan module) */
  {
    const xo = p.xs0 + 0.12, h0 = p.cowl(xo) + 0.01, h1 = p.nacIn(xo) - 0.01;
    if (h1 - h0 > 0.05 && (o.BPR || 0) > 0.05) {
      const m = mat3('bladeS', true); if (heat) { m.color.lerp(col3('#30353d'), 0.35); const rc = rampLin3(S[13].T); m.emissive = new T3.Color(rc[0], rc[1], rc[2]); m.emissiveIntensity = 0.15; }
      const cnt = GL.tier === 'low' ? 18 : 36, list = []; for (let i = 0; i < cnt; i++) { const ph = 360 * i / cnt; if (ph >= 150) list.push(ph); }
      const im = new T3.InstancedMesh(GL.famGeo.compS, m, list.length);
      list.forEach((ph, i) => { R4.makeRotationX(ph * DEG3); Tq.makeTranslation(xo + 0.12, h0, 0); S4.makeScale(0.26, h1 - h0, 0.26); M4.copy(R4).multiply(Tq).multiply(S4); im.setMatrixAt(i, M4); });
      im.frustumCulled = false; mod3('fan').add(im);
    }
  }
  /* plumes: length and colour follow V9, V19 and T9 (hidden while exploded) */
  {
    const jetsG = mod3('jets');
    const V0 = o.V0 || 0, L9 = clamp(((o.Veff9 || o.V9 || 0) - V0) / 55, 0.6, 13), L19 = clamp(((o.Veff19 || o.V19 || 0) - V0) / 55, 0.4, 9);
    const mk = (r0, r1, x0, x1, hex, peak) => { const g = new T3.CylinderGeometry(r1, r0, x1 - x0, 48, 1, true); g.rotateZ(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, 0); GL.geos.push(g); const m = plumeMat3(hex, peak); m.uniforms.uX.value.set(x0, x1); const me = new T3.Mesh(g, m); me.renderOrder = 3; jetsG.add(me); return me; };
    if (o.bad !== 'core') { const c9 = rampRGB(clamp(tOfK(S[9].T) * 1.9 + 0.12, 0, 0.9)); GL.fx.p9 = mk(p.r9o * 0.95, p.r9o * 1.5, p.x9, p.x9 + L9, `rgb(${c9.map(Math.round).join(',')})`, clamp(0.10 + 0.3 * tOfK(S[9].T), 0.1, 0.24)); }
    if (!p.mixed && (o.BPR || 0) > 0.05) GL.fx.p19 = mk(p.r19o, p.r19o * 1.25, p.x19, p.x19 + L19, '#3f9cff', 0.07);
    if (o.ch9 && o.bad !== 'core' && (SCENES[ST.scene] || {}).forces) { const g = new T3.SphereGeometry(1, 16, 10); GL.geos.push(g); for (let k = 1; k <= 4; k++) { const me = new T3.Mesh(g, rimMat3('#fff1d6', 0.22 / k)); me.scale.set(p.r9o * 0.5, p.r9o * 0.3, p.r9o * 0.3); me.position.x = p.x9 + k * p.r9o * 1.25; me.renderOrder = 4; jetsG.add(me); } }
  }
  buildRibbons3(p, o, TF);
  buildDeco3();
  explodeApply3();
  GL.need = true;
}
function hlKeys3(part) { return { fan: ['fan'], booster: ['boost', 'boostS'], hpc: ['hpc', 'hpcS'], hpt: ['ngv', 'hpt'], lpt: ['lpt', 'lptS'] }[part] || []; }
/* decorations: highlight glow, throat rings, ghost, third stream */
function buildDeco3() {
  const g = GL.deco = new T3.Group(); GL.root.add(g);
  const p = ST.prof, o = goodCur() || ST.cur, sc = SCENES[ST.scene] || {};
  GL.decoKey = [ST.hl, ST.scene, ST.third].join('|');
  if (!p || !o) return;
  /* rings and highlight sleeves sit in their module's group so they travel with it when exploded */
  const ring = (x, r0, r1, hex, a, grp) => { const rr = (r0 + r1) / 2, tub = Math.max(0.012, (r1 - r0) * 0.12); const geo = new T3.TorusGeometry(rr, tub, 8, 72); geo.rotateY(Math.PI / 2); geo.translate(x, 0, 0); GL.geos.push(geo); const me = new T3.Mesh(geo, rimMat3(hex, a)); me.renderOrder = 6; (grp || mod3(modOf3(x - 0.01))).add(me); if (grp) GL.cowls.push(me); };
  if (ST.hl) hlRows(p, ST.hl).forEach(q => { const geo = new T3.CylinderGeometry(q.t + 0.04, q.t + 0.04, q.x1 - q.x0 + 0.08, 64, 1, true); geo.rotateZ(Math.PI / 2); geo.translate((q.x0 + q.x1) / 2, 0, 0); GL.geos.push(geo); const me = new T3.Mesh(geo, rimMat3('#ff4f00', 0.5)); me.renderOrder = 6; mod3(modOf3((q.x0 + q.x1) / 2)).add(me); });
  if (sc.throats) {
    ring(p.x4, p.rcm - p.h4 / 2, p.rcm + p.h4 / 2, '#fff1d6', 1.2);
    const ls = p.rows.find(r => r.k === 'lptS'); if (ls) ring(p.x45 + 0.1, ls.h0, ls.t0, '#fff1d6', 1.2);
    ring(p.x9, p.r9i, p.r9o, o.ch9 ? '#fff1d6' : '#8fd0ff', o.ch9 ? 1.2 : 0.4);
    if (!p.mixed) ring(p.x19, p.rc19, p.r19o, o.ch19 ? '#fff1d6' : '#8fd0ff', o.ch19 ? 1.2 : 0.4, mod3('cowl'));
  }
  if (sc.ghost && ST.ghostProf) { const gp = ST.ghostProf; const geo = new T3.LatheGeometry(gp.nacOutPts.map(q => new T3.Vector2(Math.max(0.001, q[1]), q[0])), 64); geo.rotateZ(-Math.PI / 2); geo.rotateX(Math.PI); GL.geos.push(geo); const me = new T3.Mesh(geo, rimMat3('#f4f1ea', 0.1)); me.renderOrder = 7; g.add(me); }
  if (ST.third > 0 && p.mixed) { const t = ST.third, line = p.nacOutPts.filter(q => q[0] >= p.xs0).map(q => [q[0], q[1] + 0.02]); const geo = packMerge3([revolve3(band3(line, 0.05 + 0.25 * t), WEDGE3.outer[0], WEDGE3.outer[1], 64)]); const me = new T3.Mesh(geo, rimMat3('#8fd0ff', 0.25 + 0.5 * t)); g.add(me); }
}
/* flow ribbons: comets travel at the local gas speed, coloured by temperature (heat) or by stream */
function buildRibbons3(p, o, TF) {
  const S = TF.S, tier = TIERS3[GL.tier], NR = tier.ribbons, NP = 90;
  const V0 = o.V0 || 0, V2 = S[2].V || 150;
  const xA = p.xLip - 1.6 * p.Rf - 1, xZ = p.xEnd + Math.max(3, 0.3 * (p.xEnd - p.xLip));
  const hub = sortX(p.hubPts), cas = sortX(p.casPts);
  const h0 = p.rows[0].h0, bpr = (o.BPR || 0) > 0.05 ? (o.BPR || 0) : 0;
  const rdiv = Math.sqrt(h0 * h0 + (p.Rf * p.Rf - h0 * h0) / (1 + bpr));
  const capK = clamp(0.32 - V0 / 700, -0.12, 0.32);
  const up = (x, r) => x < p.xLip ? r * (1 + capK * sm3(clamp((p.xLip - x) / (1.6 * p.Rf), 0, 1))) : r;
  const Vup = x => lerp(Math.max(V0, 0.3 * V2, 25), V2, sm3(clamp((x - (p.xLip - 1.6 * p.Rf)) / (1.6 * p.Rf), 0, 1)));
  const decay = (V, x, x0) => Math.max(V0, V0 + (V - V0) * Math.exp(-(x - x0) / Math.max(2, p.Rf * 2.2)));
  const bypass = (x, f) => {
    if (x <= 0) return [up(x, lerp(rdiv, p.Rf * 0.96, f)), Vup(x), TF.byp(x)];
    if (x <= p.xs0) { const lo = lerp(rdiv, p.rSplit, sm3(x / p.xs0)), hi = p.nacIn(x); return [lerp(lo, hi, f), S[13].V, TF.byp(x)]; }
    const xe = p.mixed ? p.x5 : p.x19;
    if (x <= xe) return [lerp(p.cowl(x), p.nacIn(x), f), S[13].V, TF.byp(x)];
    if (p.mixed) return [lerp(0.2, p.r9o * 0.95, f) * (x > p.x9 ? 1 + 0.02 * (x - p.x9) : 1), x > p.x9 ? decay(o.V9 || 200, x, p.x9) : S[5].V, S[9].T];
    const lo = x < p.x9 ? p.cowl(x) : p.r9o * 1.02;
    return [lerp(lo, p.r19o * (1 + 0.015 * (x - p.x19)), f), decay(o.V19 || 100, x, p.x19), S[19].T];
  };
  const sp = x => x < p.x25 ? S[25].V : x < p.x3 ? S[3].V : x < p.x4 ? S[4].V : x < p.x45 ? S[45].V : x < p.x5 ? S[5].V : (o.V9 || 200);
  const core = (x, f) => {
    if (x <= 0) return [up(x, lerp(h0 * 1.02, rdiv * 0.98, f)), Vup(x), TF.core(x)];
    if (x <= p.xs0) { const lo = at3(hub, x), hi = lerp(rdiv, at3(cas, p.xs0 + 0.01), sm3(x / p.xs0)); return [lerp(lo, hi, f), S[2].V, TF.core(x)]; }
    if (x <= p.x9) return [lerp(at3(hub, x), at3(cas, x), f), sp(x), TF.core(x)];
    const r = (p.mixed ? lerp(0.05, p.r9o * 0.7, f) : lerp(p.r9i, p.r9o, f)) * Math.max(0.55, 1 - 0.035 * (x - p.x9));
    return [r, decay(o.V9 || 200, x, p.x9), lerp(S[9].T, S[0].T, clamp((x - p.x9) / 8, 0, 1))];
  };
  const pos = [], aU = [], aT = [], aSeed = [], aSide = [], aCol = [], idx = [];
  let rnd = 12345; const rand = () => (rnd = (rnd * 16807) % 2147483647) / 2147483647;
  const VS = 0.021;
  const nCore = Math.round(NR * (bpr ? clamp(0.32 + 0.25 / (1 + bpr), 0.32, 0.6) : 1));
  const bluC = lin3([63, 156, 255]), orgC = lin3([255, 122, 46]);
  for (let i = 0; i < NR; i++) {
    const isCore = i < nCore;
    const f = (isCore ? [0.25, 0.5, 0.75] : [0.2, 0.4, 0.6, 0.8])[i % (isCore ? 3 : 4)] + (rand() - 0.5) * 0.1;
    const open = rand() < 0.7;
    const phi0 = open ? lerp(8, isCore ? 98 : 140, rand()) : lerp(isCore ? 108 : 152, 358, rand());
    const seed = rand(), w = (isCore ? 0.012 : 0.02) * Math.max(1, p.r25t);
    const base = pos.length / 3, P = [], Q = [];
    let t = 0, lastX = null, lastR = null;
    for (let k = 0; k < NP; k++) {
      const x = lerp(xA, xZ, k / (NP - 1));
      const s = isCore ? core(x, f) : bypass(x, f);
      const ph = phi0 + (isCore ? 8 * clamp((x - p.x25) / Math.max(0.1, p.x3 - p.x25), 0, 1) + 8 * clamp((x - p.x4) / Math.max(0.1, p.x5 - p.x4), 0, 1) : 0);
      if (lastX != null) t += Math.hypot(x - lastX, s[0] - lastR) / (Math.max(20, s[1]) * VS);
      lastX = x; lastR = s[0];
      P.push([x, s[0] * Math.cos(ph * DEG3), s[0] * Math.sin(ph * DEG3)]);
      Q.push([t, ST.heat ? rampLin3(s[2]) : (isCore && x > p.xs0 ? orgC : bluC)]);
    }
    for (let k = 0; k < NP; k++) {
      const q = P[k], a = P[Math.max(0, k - 1)], b = P[Math.min(NP - 1, k + 1)];
      const tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2];
      let ry = q[1], rz = q[2]; const rl = Math.hypot(ry, rz) || 1; ry /= rl; rz /= rl;
      let wx = ty * rz - tz * ry, wy = -tx * rz, wz = tx * ry; const wl = Math.hypot(wx, wy, wz) || 1; wx *= w / 2 / wl; wy *= w / 2 / wl; wz *= w / 2 / wl;
      [-1, 1].forEach(sd => { pos.push(q[0] + wx * sd, q[1] + wy * sd, q[2] + wz * sd); aU.push(k / (NP - 1)); aT.push(Q[k][0]); aSeed.push(seed); aSide.push(sd); aCol.push(Q[k][1][0], Q[k][1][1], Q[k][1][2]); });
      if (k < NP - 1) { const j = base + k * 2; idx.push(j, j + 1, j + 2, j + 1, j + 3, j + 2); }
    }
  }
  const g = new T3.BufferGeometry();
  g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setAttribute('aU', new T3.Float32BufferAttribute(aU, 1)); g.setAttribute('aT', new T3.Float32BufferAttribute(aT, 1));
  g.setAttribute('aSeed', new T3.Float32BufferAttribute(aSeed, 1)); g.setAttribute('aSide', new T3.Float32BufferAttribute(aSide, 1)); g.setAttribute('aCol', new T3.Float32BufferAttribute(aCol, 3));
  g.setIndex(idx); GL.geos.push(g);
  const me = new T3.Mesh(g, ribbonMat3()); me.frustumCulled = false; me.renderOrder = 5; GL.root.add(me); GL.fx.rib = me;
}
function setHeat3D() { GL.need = true; }
/* explode state: per-module k in 0..1, eased with a front-to-back stagger */
const easeIO3 = u => u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
function explodeTarget3() { return EXPL3.on && !$('#app').classList.contains('hero') ? 1 : 0; }
function setExplode3(on, instant) {
  EXPL3.on = !!on; const tg = explodeTarget3();
  XMOD3.forEach(k => { EXPL3.from[k] = EXPL3.k[k] || 0; if (instant || !moving()) EXPL3.k[k] = tg; });
  EXPL3.t0 = performance.now(); EXPL3.anim = !(instant || !moving());
  explodeApply3(); GL.need = true;
}
function explodeTick3(t) {
  if (!EXPL3.anim) {
    /* state changed while nothing was animating (3D came up late, hero ended): glide to the target */
    const tg = explodeTarget3(); if (!GL.mb || !XMOD3.some(k => GL.mb[k] && Math.abs((EXPL3.k[k] || 0) - tg) > 1e-3)) return false;
    setExplode3(EXPL3.on); fitCamera(true, true);
  }
  const tg = explodeTarget3(), n = XMOD3.length; let busy = false;
  XMOD3.forEach((k, i) => { const order = tg ? i : n - 1 - i; const u = clamp((t - EXPL3.t0 - order * EXPL3.stag) / EXPL3.dur, 0, 1); EXPL3.k[k] = lerp(EXPL3.from[k] || 0, tg, easeIO3(u)); if (u < 1) busy = true; });
  if (!busy) EXPL3.anim = false;
  explodeApply3(); return true;
}
function explodeApply3() {
  if (!GL.ok || !GL.mb) return;
  const p = ST.prof; let km = 0;
  XMOD3.forEach(k => { const kk = EXPL3.k[k] || 0; km = Math.max(km, kk); const g = GL.mods[k]; if (g) g.position.x = (GL.xoff[k] || 0) * kk; });
  EXPL3.kmax = km;
  /* cowls fade out first on the way apart and come back last on the way home */
  const vis = 1 - clamp(km * 3, 0, 1);
  (GL.cowls || []).forEach(me => { me.visible = vis > 0.01; (Array.isArray(me.material) ? me.material : [me.material]).forEach(m => { if (m.isShaderMaterial) { me.visible = vis > 0.5; return; } const tr = vis < 0.999; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = vis; m.depthWrite = vis > 0.6; }); });
  const calm = km < 0.02;
  if (GL.mods.jets) GL.mods.jets.visible = calm; if (GL.fx.rib) GL.fx.rib.visible = calm; if (GL.deco) GL.deco.visible = calm;
  const oc = (GL.xoff.comb || 0) * (EXPL3.k.comb || 0);
  if (GL.fBaseX != null) { GL.f1.position.x = GL.fBaseX + oc; GL.f2.position.x = GL.fBaseX + oc; }
  if (p) { const x0 = p.xLip + (GL.xoff.fan || 0) * (EXPL3.k.fan || 0), x1 = p.xEnd + (GL.xoff.noz || 0) * (EXPL3.k.noz || 0); GL.floor.scale.set((x1 - x0) * 2.2, p.nacMax * 5, 1); GL.floor.position.set((x0 + x1) / 2, -p.nacMax * 1.45, 0); }
}
/* projected label anchors for the exploded view: top and bottom of each module, at the side facing the camera */
function explodeAnchors3() {
  if (!GL.ok || !GL.mmeta || EXPL3.kmax < 0.02) return null;
  const out = [], v = new T3.Vector3(); GL.cam.updateMatrixWorld();
  const pr = (x, y, z) => { v.set(x, y, z).project(GL.cam); return [(v.x + 1) / 2 * GL.W, (1 - v.y) / 2 * GL.H]; };
  XMOD3.forEach(k => {
    const m = GL.mmeta[k]; if (!m) return; const dx = (GL.xoff[k] || 0) * (EXPL3.k[k] || 0), xm = (m.x0 + m.x1) / 2 + dx;
    out.push({ k, name: XNAME3[k], top: pr(xm, m.r, 0), bot: pr(xm, -m.r, 0), x0: pr(m.x0 + dx, 0, 0)[0], x1: pr(m.x1 + dx, 0, 0)[0], k01: EXPL3.k[k] || 0 });
  });
  return out;
}
function update3D() {
  if (!GL.ok) return;
  const b = GL.built, o = goodCur() || lastGoodD || ST.cur;
  if (!b || b.prof !== ST.prof || b.o !== o || b.heat !== ST.heat || [ST.hl, ST.scene, ST.third].join('|') !== GL.decoKey) build3D();
}

/* ---------- camera: fit the scene box to the free stage rectangle ---------- */
const POSE3 = { hero: [26, 12], home: [24, 12], thrust: [14, 8], cycle: [16, 10], budget: [34, 14], design: [26, 14], matching: [16, 10], flight: [28, 10], adaptive: [22, 10] };
function heroBox3() {
  const hk = [ST.preset, ST.inp && ST.inp.OPR, ST.inp && ST.inp.T4, ST.inp && ST.inp.M, LAY.cls].join('|');
  if (GL.heroBox && GL.heroKey === hk) return GL.heroBox;
  GL.heroKey = hk;
  let x0 = 1e9, x1 = -1e9, R = 0;
  [0.3, 2, 5.3, 7, 9].forEach(b => { const i = Object.assign(designInputs(), { BPR: b, fprAuto: true, W: ST.mcRef * (1 + b) }); const d = safe('herobox', () => computeDesign(i)); if (!d || (d.bad && d.bad !== 'brake') || !d.mc) return; const q = profile(d); x0 = Math.min(x0, q.xLip); x1 = Math.max(x1, q.xEnd); R = Math.max(R, q.nacMax); });
  if (!(R > 0)) return null;
  GL.heroBox = [x0 - 0.3, x1 + 2.2, -R * 1.04, R * 1.04];
  return GL.heroBox;
}
function fitCamera(animate, hard) {
  if (!GL.ok || !ST.prof) return;
  computeSafe();
  const sc = ST.scene, xp = explodeTarget3() === 1 && sc !== 'hero';
  const pose = xp ? [16, 12] : (POSE3[sc] || POSE3.home), p = ST.prof;
  let box = sc === 'hero' ? (heroBox3() || sceneBox(p, sc)) : sceneBox(p, sc);
  if (sc === 'hero') { const R = p.nacMax * 1.04, cur = [p.xLip - 0.3, p.xEnd + 2.2, -R, R]; box = [Math.min(box[0], cur[0]), Math.max(box[1], cur[1]), Math.min(box[2], cur[2]), Math.max(box[3], cur[3])]; }   /* fixed over BPR 0.3 to 9 so the fan visibly grows; past 9 the camera backs off rather than let it outgrow the free area */
  if (xp && GL.xoff) { const R = Math.max(p.Rf * 1.06, 0.5); box = [p.xLip + (GL.xoff.fan || 0) - 0.2, p.xEnd + (GL.xoff.noz || 0) + 0.3, -R, R]; }
  /* soft refit: keep the camera still while the new engine still fits (so a bigger fan looks bigger) */
  const bkey = sc + (xp ? '+x' : '') + '|' + [SAFE.x, SAFE.y, SAFE.w, SAFE.h].map(Math.round).join(',');   /* a changed free area (hero card, desk) also refits */
  if (!hard && GL.box && GL.boxScene === bkey) {
    const B = GL.box, inside = box[0] >= B[0] - 1e-3 && box[1] <= B[1] + 1e-3 && Math.max(-box[2], box[3]) <= Math.max(-B[2], B[3]) + 1e-3;
    const big = (box[1] - box[0]) > 0.72 * (B[1] - B[0]) || sc === 'hero';
    if (inside && (big || GL.user)) return;
    if (!inside) { const pad = 0.04 * (box[1] - box[0]); box = [Math.min(box[0], B[0]) - pad, Math.max(box[1], B[1]) + pad, Math.min(box[2], B[2]), Math.max(box[3], B[3])]; }
  }
  if (hard) GL.user = false;
  GL.box = box; GL.boxScene = bkey;
  const cam = GL.cam, az = pose[0] * DEG3, el = pose[1] * DEG3;
  const dir = new T3.Vector3(-Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  const tgt = new T3.Vector3((box[0] + box[1]) / 2, 0, 0);
  const R = Math.max(Math.abs(box[2]), Math.abs(box[3]));
  const pts = []; [box[0], (box[0] + box[1]) / 2, box[1]].forEach(x => { for (let k = 0; k < 24; k++) { const ph = k / 24 * Math.PI * 2; pts.push(new T3.Vector3(x, R * Math.cos(ph), R * Math.sin(ph))); } });
  const fk = (LAY.cls === 'phone' || LAY.short) && sc !== 'hero' ? 0.97 : 0.92, avW = SAFE.w * fk, labRow = xp ? (LAY.cls === 'phone' ? 30 : 38) : 0, avH = Math.max(40, SAFE.h * fk - 2 * labRow);
  cam.aspect = GL.W / GL.H; cam.clearViewOffset();
  let D = (box[1] - box[0]) * 1.6, ext = null;
  const measure = () => { cam.position.copy(tgt).addScaledVector(dir, D); cam.up.set(0, 1, 0); cam.lookAt(tgt); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); let a = 1e9, b = -1e9, c = 1e9, d = -1e9; pts.forEach(v => { const q = v.clone().project(cam); const X = (q.x + 1) / 2 * GL.W, Y = (1 - q.y) / 2 * GL.H; a = Math.min(a, X); b = Math.max(b, X); c = Math.min(c, Y); d = Math.max(d, Y); }); ext = [a, b, c, d]; };
  for (let it = 0; it < 8; it++) { measure(); const k = Math.max((ext[1] - ext[0]) / avW, (ext[3] - ext[2]) / avH); D *= lerp(1, k, 0.95); if (Math.abs(k - 1) < 0.005) break; }
  measure();
  const off = [(ext[0] + ext[1]) / 2 - (SAFE.x + SAFE.w / 2), (ext[2] + ext[3]) / 2 - (SAFE.y + SAFE.h / 2)];
  const pos = tgt.clone().addScaledVector(dir, D);
  GL.ctl.minDistance = D * 0.35; GL.ctl.maxDistance = D * 2.2;
  if (animate && moving() && GL.lastPos) GL.fly = { t0: performance.now(), dur: 850, p0: GL.lastPos.clone(), p1: pos, q0: GL.ctl.target.clone(), q1: tgt, o0: (GL.curOff || off).slice(), o1: off };
  else { GL.fly = null; cam.position.copy(pos); GL.ctl.target.copy(tgt); cam.lookAt(tgt); applyOff3(off); }
  if (GL.fly) { cam.position.copy(GL.fly.p0); cam.lookAt(GL.fly.q0); applyOff3(GL.fly.o0); }
  GL.lastPos = pos.clone(); GL.ctl.update(); GL.need = true;
}
function applyOff3(off) { GL.curOff = off; GL.cam.aspect = GL.W / GL.H; GL.cam.setViewOffset(GL.W, GL.H, off[0], off[1], GL.W, GL.H); GL.cam.updateProjectionMatrix(); }
/* screen rectangle of the engine silhouette (used by tests and the chip layout) */
function engineRect3() {
  if (!GL.ok || !ST.prof) return null;
  const p = ST.prof, pts = [];
  const add = (x, r) => { for (let k = 0; k < 24; k++) { const ph = k / 24 * Math.PI * 2; pts.push(new T3.Vector3(x, r * Math.cos(ph), r * Math.sin(ph))); } };
  if (EXPL3.kmax > 0.02 && GL.mmeta) { Object.keys(GL.mmeta).forEach(k => { const m = GL.mmeta[k], dx = (GL.xoff[k] || 0) * (EXPL3.k[k] || 0); add(m.x0 + dx, m.r); add(m.x1 + dx, m.r); }); if (EXPL3.kmax < 0.34) p.nacOutPts.forEach(q => add(q[0], q[1])); }
  else { p.nacOutPts.forEach(q => add(q[0], q[1])); p.hubPts.forEach(q => add(q[0], q[1])); p.casPts.forEach(q => add(q[0], q[1])); }
  GL.cam.updateMatrixWorld();
  let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
  pts.forEach(v => { const q = v.project(GL.cam); const X = (q.x + 1) / 2 * GL.W, Y = (1 - q.y) / 2 * GL.H; a = Math.min(a, X); b = Math.max(b, X); c = Math.min(c, Y); d = Math.max(d, Y); });
  return { x0: a, x1: b, y0: c, y1: d };
}
function project3D(st, sn) {
  /* core stations sit in the open wedge (50°); the bypass ones (13, 19) on the top cut face, where the duct is seen */
  const ph = (sn === 19 || sn === 13) ? 4 * DEG3 : 50 * DEG3;
  const v = new T3.Vector3(st[0], st[1] * Math.cos(ph), st[1] * Math.sin(ph));
  v.project(GL.cam); return [(v.x + 1) / 2 * GL.W, (1 - v.y) / 2 * GL.H];
}
function frame3D(t, dt) {
  if (!GL.ok || !GL.on || GL.lost) return;
  const k = dt / 1000;
  if (GL.fly) {
    const u = clamp((t - GL.fly.t0) / GL.fly.dur, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    GL.cam.position.lerpVectors(GL.fly.p0, GL.fly.p1, e); GL.ctl.target.lerpVectors(GL.fly.q0, GL.fly.q1, e); GL.cam.lookAt(GL.ctl.target);
    applyOff3([lerp(GL.fly.o0[0], GL.fly.o1[0], e), lerp(GL.fly.o0[1], GL.fly.o1[1], e)]);
    if (u >= 1) GL.fly = null; GL.need = true;
  } else GL.ctl.update();
  if (explodeTick3(t)) GL.need = true;
  const anim = moving();
  if (anim) {
    const o = ST.cur, n1 = o && o.N1 ? o.N1 : 1, n2 = o && o.N2 ? o.N2 : 1;
    GL.spinLP.forEach(g => g.rotation.x -= Math.PI * 2 * 0.55 * n1 * k); GL.spinHP.forEach(g => g.rotation.x -= Math.PI * 2 * 1.7 * n2 * k);
    GL.time += k; GL.need = true;
  }
  if (GL.uTime) GL.uTime.value = anim ? GL.time : 0.35;
  if (GL.need) {
    const dpr = GL.dpr || 1, cx = (SAFE.x + SAFE.w / 2) * dpr, cy = (GL.H - (SAFE.y + SAFE.h / 2)) * dpr;
    GL.sky.material.uniforms.uC.value.set(cx, cy); GL.sky.position.copy(GL.cam.position);
    if (GL.comp) { GL.fin.uniforms.uFrame.value = (GL.fin.uniforms.uFrame.value + 1) % 1000; GL.fin.uniforms.uGrain.value = anim ? 1 : 0; GL.fin.uniforms.uCenter.value.set(cx, cy); GL.comp.render(dt / 1000); }
    else GL.r.render(GL.scene, GL.cam);
    GL.need = false; updateChips(project3D); drawXLabels(explodeAnchors3()); if (ST.forces || (SCENES[ST.scene] || {}).forces || (SCENES[ST.scene] || {}).ribbon) drawOverlay();
  }
}
