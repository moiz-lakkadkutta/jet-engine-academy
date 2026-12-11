/* ================================================================
   04 the 3D engine: batched morphing shells, instanced rows, the hero
   propulsor, gearbox, extras, effects. Only this file touches THREE.
   ================================================================ */
let T3 = null;
const TIERS = {
  high: { J: 4, n: 7, hJ: 9, hn: 12, segs: 96, ribbons: 140, dpr: 2, half: false, teeth: true, flames: 18, tri: [360e3, 420e3], dc: 84 },
  medium: { J: 3, n: 6, hJ: 7, hn: 10, segs: 64, ribbons: 90, dpr: 1.5, half: false, teeth: true, flames: 12, tri: [220e3, 260e3], dc: 78 },
  low: { J: 2, n: 5, hJ: 5, hn: 8, segs: 40, ribbons: 48, dpr: 1.5, half: true, teeth: false, flames: 8, tri: [115e3, 140e3], dc: 66 }
};
const E = { built: false, root: null, groups: {}, spin: {}, batches: [], rows: [], hero: null, fx: {}, mats: {}, misc: [], sLast: -1, key: '', gear: null, ang: { LP: 0, HP: 0, FAN: 0, PROP: 0, LOAD: 0 } };
const U = { time: { value: 0 }, heat: { value: 0 }, spools: { value: 0 }, glow: { value: 1 } };
const GROUPS = ['gFan', 'gNacelle', 'gCowls', 'gBooster', 'gHPC', 'gComb', 'gHPT', 'gLPT', 'gNozzle', 'gShaft', 'gGear', 'gAB', 'gNoz2', 'gRam', 'gLoad'];
const col = h => new T3.Color(h);
const nextFrame = () => new Promise(r => (W_.requestAnimationFrame ? requestAnimationFrame(() => r()) : setTimeout(r, 16)));

/* ---------- aerofoil loft (the tree's, verbatim maths) ---------- */
function section(chord, staggerDeg, camberDeg, tc, n) {
  const m = 0.5 * Math.tan(camberDeg * Math.PI / 180 / 4);
  const up = [], lo = [], us = [];
  for (let k = 0; k <= n; k++) {
    const u = (1 - Math.cos(Math.PI * k / n)) / 2, yc = 4 * m * u * (1 - u);
    const yt = 5 * tc * (0.2969 * Math.sqrt(u) - 0.1260 * u - 0.3516 * u * u + 0.2843 * u * u * u - 0.1036 * u * u * u * u);
    up.push([u, yc + yt]); lo.push([u, yc - yt]); us.push(u);
  }
  const s = staggerDeg * DEG, cs = Math.cos(s), sn = Math.sin(s), loop = [], uu = [];
  const put = (p, u) => { const x = p[0] - 0.5, y = p[1]; loop.push([chord * (x * cs - y * sn), chord * (x * sn + y * cs)]); uu.push(u); };
  for (let k = 0; k <= n; k++) put(up[k], us[k]);
  for (let k = n - 1; k >= 1; k--) put(lo[k], us[k]);
  return { loop, u: uu, n };
}
const quad3 = (h, m, t, s) => h * (2 * s - 1) * (s - 1) + m * 4 * s * (1 - s) + t * s * (2 * s - 1);
function loftBlade(PP, J, n, opts) {
  opts = opts || {};
  const pos = [], idx = [], lead = [], span = [], rings = [];
  for (let j = 0; j < J; j++) {
    const s = j / (J - 1), q = k => quad3(PP[k][0], PP[k][1], PP[k][2], s);
    const sec = section(q('chord'), q('stagger'), q('camber'), q('tc'), n);
    const sp = PP.radius ? q('radius') : s, sw = PP.sweep ? q('sweep') : 0, ln = PP.lean ? q('lean') : 0, wr = opts.wrap || 0;
    const ring = [];
    sec.loop.forEach((p, k) => {
      const a = p[0] + sw + (opts.x || 0), b = p[1] + ln;
      let y = sp, z = b;
      if (wr && sp > .05) { y = lerp(sp, sp * Math.cos(b / sp), wr); z = lerp(b, sp * Math.sin(b / sp), wr); }
      ring.push(pos.length / 3); pos.push(a, y, z); lead.push(sec.u[k] < 0.08 ? 1 : 0); span.push(s);
    });
    rings.push(ring);
  }
  const M = rings[0].length;
  for (let j = 0; j < J - 1; j++) for (let k = 0; k < M; k++) { const a = rings[j][k], b = rings[j][(k + 1) % M], c = rings[j + 1][(k + 1) % M], d = rings[j + 1][k]; idx.push(a, d, b, b, d, c); }
  const cap = (ring, flip) => {
    const base = pos.length / 3;
    ring.forEach(i => { pos.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); lead.push(lead[i]); span.push(span[i]); });
    const Uu = k => base + k, Lo = k => k === 0 ? base : k === n ? base + n : base + 2 * n - k;
    for (let k = 0; k < n; k++) [[Uu(k), Uu(k + 1), Lo(k + 1)], [Uu(k), Lo(k + 1), Lo(k)]].forEach(t => { if (t[0] === t[1] || t[1] === t[2] || t[0] === t[2]) return; flip ? idx.push(t[0], t[2], t[1]) : idx.push(t[0], t[1], t[2]); });
  };
  cap(rings[J - 1], false);
  if (opts.rootCap !== false) cap(rings[0], true);
  return { pos, idx, lead, span };
}
function bladeGeo(arr) {
  const g = new T3.BufferGeometry();
  g.setAttribute('position', new T3.Float32BufferAttribute(arr.pos, 3)); g.setIndex(arr.idx);
  g.computeVertexNormals(); g.computeBoundingSphere(); return g;
}
const OGVF = { chord: [1, 1, 1], stagger: [-10, -12, -14], camber: [34, 34, 34], tc: [.07, .07, .07] };

/* ---------- the shell material: one program for every morphing shell ----------
   per-vertex aM = (metalness, roughness, presence, heat t); aE = (emissive, spool id). Presence dissolves
   (hashed alpha) so nothing needs sorting; heat and spool tint are uniforms. */
const GLSL_RAMP = `vec3 rampC(float t){t=clamp(t,0.,1.);
 vec3 c0=vec3(0.0513,0.3325,1.0),c1=vec3(0.2747,0.6308,1.0),c2=vec3(1.0,0.6939,0.3515),c3=vec3(1.0,0.3231,0.0452),c4=vec3(1.0,0.0782,0.0),c5=vec3(1.0,0.8796,0.6724),c6=vec3(1.0,1.0,1.0);
 if(t<0.118)return mix(c0,c1,t/0.118); if(t<0.295)return mix(c1,c2,(t-0.118)/0.177); if(t<0.481)return mix(c2,c3,(t-0.295)/0.186);
 if(t<0.647)return mix(c3,c4,(t-0.481)/0.166); if(t<0.798)return mix(c4,c5,(t-0.647)/0.151); return mix(c5,c6,(t-0.798)/0.202);}`;
const GLSL_HEAT = `vec3 heatC(float t){t=clamp(t,0.,1.);
 if(t<0.0680)return mix(vec3(0.0284,0.1590,0.6308),vec3(0.0284,0.5395,0.5271),(t-0.0000)/0.0680);
 if(t<0.2191)return mix(vec3(0.0284,0.5395,0.5271),vec3(0.8879,0.6584,0.0685),(t-0.0680)/0.1511);
 if(t<0.3955)return mix(vec3(0.8879,0.6584,0.0685),vec3(1.0000,0.2542,0.0232),(t-0.2191)/0.1763);
 if(t<0.5970)return mix(vec3(1.0000,0.2542,0.0232),vec3(1.0000,0.1022,0.0137),(t-0.3955)/0.2015);
 if(t<0.7481)return mix(vec3(1.0000,0.1022,0.0137),vec3(1.0000,0.8796,0.6724),(t-0.5970)/0.1511);
 if(t<0.8489)return mix(vec3(1.0000,0.8796,0.6724),vec3(1.0000,1.0000,1.0000),(t-0.7481)/0.1008);
 return vec3(1.0);}`;
const HEATJS = [[15, "2f6fd0"], [150, "2fc2c0"], [450, "f2d44a"], [800, "ff8a2a"], [1200, "ff5a1f"], [1500, "fff1d6"], [1700, "ffffff"]];
function heatHex(Tc) { for (let i = 1; i < HEATJS.length; i++) if (Tc <= HEATJS[i][0]) { const a = HEATJS[i - 1], b = HEATJS[i], k = (Tc - a[0]) / (b[0] - a[0]); return new T3.Color('#' + a[1]).lerp(new T3.Color('#' + b[1]), k); } return new T3.Color('#ffffff'); }
function shellMaterial(fade) {
  /* fade=false: opaque pass, draws only fully present surfaces. fade=true: true-alpha pass for shells that are
     fading in or out (morph, spools view). No stipple, no dither: the critique's P0-2. */
  const m = new T3.MeshStandardMaterial({ vertexColors: true, metalness: 1, roughness: 1, envMapIntensity: 1.0, transparent: !!fade, depthWrite: !fade });
  m.onBeforeCompile = sh => {
    sh.uniforms.uHeat = U.heat; sh.uniforms.uSpools = U.spools; sh.uniforms.uGlow = U.glow;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aM;attribute vec2 aE;varying vec4 vM;varying vec2 vE;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvM=aM;vE=aE;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uHeat;uniform float uSpools;uniform float uGlow;varying vec4 vM;varying vec2 vE;\n' + GLSL_RAMP + GLSL_HEAT)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
 float pres=vM.z; if(vE.y<0.5) pres*=1.0-uSpools;
 ${fade ? 'if(pres>=0.999||pres<0.01) discard;' : 'if(pres<0.999) discard;'}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
 ${fade ? 'diffuseColor.a*=pres*pres*(3.0-2.0*pres);' : ''}
 vec3 hc=heatC(vM.w);
 diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*0.25+hc*0.75,uHeat*0.72);
 if(vE.y>0.5&&vE.y<1.5) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.5,0.7,1.0),uSpools*0.75);
 if(vE.y>1.5&&vE.y<2.5) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.0,0.69,0.29),uSpools*0.75);
 if(vE.y>2.5) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.91,0.9,0.87),uSpools*0.75);`)
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=metalness*vM.x*(1.0-uHeat*0.55);')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=roughness*mix(vM.y,0.55,uHeat*0.6);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=vec3(1.0,0.42,0.14)*vE.x*uGlow*(1.0-uHeat*0.4);\n totalEmissiveRadiance+=hc*uHeat*0.18*smoothstep(0.55,1.0,vM.w);');
  };
  m.customProgramCacheKey = () => fade ? 'archShellF2' : 'archShellO2';
  return m;
}
const SPOOL_ID = { LP: 1, HP: 2, FAN: 1, GEAR: 3 };

/* extra shells (3D and 2D): jet pipe, afterburner liner, variable nozzle, gear housing */
const XSHELLS = [];
(() => {
  const ab = s => 1 - clamp((Math.abs(s - 5) - .15) / .4, 0, 1);
  const line = (pts, n, out) => { const L = []; for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < n; k++) { const t = k / n; L.push([lerp(pts[i][0], pts[i + 1][0], t), lerp(pts[i][1], pts[i + 1][1], t)]); } L.push(pts[pts.length - 1].slice()); return L; };
  const offBand = (pts, th, nseg) => () => { const L = line(pts, nseg); const A = SCR.A, B = SCR.B; L.forEach((p, i) => { A[i][0] = p[0]; A[i][1] = p[1]; B[i][0] = p[0]; B[i][1] = p[1] + th; }); return L.length; };
  XSHELLS.push({ id: 'jetPipe', grp: 'gAB', part: 'afterburner', type: 'fn', n: 13, wedge: 'inner', a: 'nickelT', cut: 'red', tint: 1, heat: 1100, pres: ab, fn: offBand([[3.30, 1.24], [3.60, 1.25], [5.20, 1.25], [5.60, 1.22]], .05, 4) });
  XSHELLS.push({ id: 'abLiner', grp: 'gAB', part: 'afterburner', type: 'fn', n: 9, wedge: 'inner', a: 'linerGas', cut: 'liner', heat: 1600, pres: ab, fn: offBand([[3.70, 1.15], [5.50, 1.15]], .02, 8) });
  XSHELLS.push({ id: 'varNozzle', grp: 'gNoz2', part: 'nozzle', type: 'fn', n: 13, wedge: 'inner', a: 'nickelT', cut: 'red', tint: 1, heat: 900, pres: ab, fn: s => {
    const k = APP_RH.k, rt = lerp(.72, .86, k), re = lerp(.80, 1.10, k);
    const In = line([[5.60, 1.22], [6.25, rt], [6.85, re]], 6), Out = line([[5.60, 1.30], [6.85, re + .04]], 12);
    In.forEach((p, i) => { SCR.A[i][0] = p[0]; SCR.A[i][1] = p[1]; SCR.B[i][0] = Out[i][0]; SCR.B[i][1] = Out[i][1]; }); return 13; } });
  XSHELLS.push({ id: 'mixer', grp: 'gCowls', part: 'nozzle', type: 'fn', n: 5, wedge: 'inner', a: 'nickelT', cut: 'red', tint: 1, heat: 700, pres: ab, fn: offBand([[3.30, 1.10], [3.55, 1.02]], .04, 4) });
  XSHELLS.push({ id: 'gearHousing', grp: 'gGear', part: 'gearbox', type: 'fn', n: 5, wedge: 'inner', a: 'ti', cut: 'amber', heat: 80, pres: s => gearAt(s).pres, fn: s => { const g = gearAt(s), n = 5; for (let i = 0; i < n; i++) { const x = lerp(g.x0 - .02, g.x1 + .02, i / (n - 1)); SCR.A[i][0] = x; SCR.A[i][1] = .50 * g.scale; SCR.B[i][0] = x; SCR.B[i][1] = .52 * g.scale; } return n; } });
  XSHELLS.push({ id: 'intakeFairing', grp: 'gCowls', part: 'intake', type: 'fn', n: 5, wedge: 'outer', a: 'alu', cut: 'cold', heat: 15, pres: s => 1 - clamp(Math.abs(s - 1) / .5, 0, 1), fn: offBand([[-3.30, .96], [-2.98, 1.0]], .05, 4) });
})();
const APP_RH = { k: 0, target: 0 };

/* ---------- shells: fixed topology, rewritten in place ---------- */
function shellN(sh) {
  if (sh.type === 'fn') return 2 * sh.n;
  if (sh.type === 'rect') return 2 * (2 * SEG + 1);
  if (sh.type === 'loop') return P.L[sh.line].length;
  return 2 * ((sh.i1 - sh.i0) * SEG + 1);
}
const LOOP = new Float64Array(2 * 400), EN = new Float64Array(2 * 400);
function fillLoop(sh, s) {
  let n;
  if (sh.type === 'fn') n = sh.fn(s); else n = bandOf(sh, s);
  const A = SCR.A, B = SCR.B; let m;
  if (sh.type === 'loop') { m = n; for (let i = 0; i < n; i++) { LOOP[2 * i] = A[i][0]; LOOP[2 * i + 1] = A[i][1]; } }
  else { m = 2 * n; for (let i = 0; i < n; i++) { LOOP[2 * i] = A[i][0]; LOOP[2 * i + 1] = A[i][1]; const j = 2 * n - 1 - i; LOOP[2 * j] = B[i][0]; LOOP[2 * j + 1] = B[i][1]; } }
  let ar = 0; for (let i = 0; i < m; i++) { const j = (i + 1) % m; ar += LOOP[2 * i] * LOOP[2 * j + 1] - LOOP[2 * j] * LOOP[2 * i + 1]; }
  if (ar < 0) for (let i = 0, j = m - 1; i < j; i++, j--) { let t = LOOP[2 * i]; LOOP[2 * i] = LOOP[2 * j]; LOOP[2 * j] = t; t = LOOP[2 * i + 1]; LOOP[2 * i + 1] = LOOP[2 * j + 1]; LOOP[2 * j + 1] = t; }
  return m;
}
const heatTintRGB = (x, o) => { const a = [.431, .416, .4], b = [.541, .416, .298], c = [.357, .373, .478]; const t = clamp((x - 1.0) / 2.3, 0, 1); const p = t < .5 ? a : b, q = t < .5 ? b : c, k = t < .5 ? t * 2 : (t - .5) * 2; o[0] = lerp(p[0], q[0], k); o[1] = lerp(p[1], q[1], k); o[2] = lerp(p[2], q[2], k); return o; };
const hexRGB = h => { const c = parseInt(h.slice(1), 16); const lin = v => { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return [lin(c >> 16 & 255), lin(c >> 8 & 255), lin(c & 255)]; };
const MPRGB = {}; Object.keys(MP).forEach(k => MPRGB[k] = hexRGB(MP[k][0]));

/* ear-clip a closed profile's cut face from the current LOOP; rewritten whenever the profile moves */
function loopCap(sh, idx, o, m) {
  const pts = []; for (let i = 0; i < m; i++) pts.push(new T3.Vector2(LOOP[2 * i], LOOP[2 * i + 1]));
  let tris = []; try { tris = T3.ShapeUtils.triangulateShape(pts, []); } catch (e) { tris = []; }
  const c0 = sh._.c0, c1 = sh._.c1;
  for (let k = 0; k < m - 2; k++) { const t = tris[k] || [0, 0, 0]; idx[o++] = c1 + t[0]; idx[o++] = c1 + t[1]; idx[o++] = c1 + t[2]; idx[o++] = c0 + t[0]; idx[o++] = c0 + t[2]; idx[o++] = c0 + t[1]; }
  return o;
}
function makeBatch(list, node, segs, name) {
  let nv = 0, ni = 0;
  list.forEach(sh => {
    const m = shellN(sh), w = WEDGE[sh.wedge], full = w[1] - w[0] >= 359.9;
    const rk = sh.small ? .5 : 1;
    const ns = Math.max(8, Math.ceil(segs * rk * (w[1] - w[0]) / 360));
    sh._ = { m, ns, full, p0: w[0], p1: w[1], v0: nv, cs: new Float32Array(ns + 1), sn: new Float32Array(ns + 1), presLast: -1 };
    for (let k = 0; k <= ns; k++) { const ph = (w[0] + (w[1] - w[0]) * k / ns) * DEG; sh._.cs[k] = Math.cos(ph); sh._.sn[k] = Math.sin(ph); }
    nv += m * 2 * (ns + 1) + (full ? 0 : 2 * m);
    ni += m * ns * 6 + (full ? 0 : 2 * (m - 2) * 3);
  });
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), colr = new Float32Array(nv * 3), aM = new Float32Array(nv * 4), aE = new Float32Array(nv * 2);
  const idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  let o = 0;
  list.forEach(sh => {
    const { m, ns, full, v0 } = sh._;
    for (let e = 0; e < m; e++) {
      const b = v0 + e * 2 * (ns + 1);
      for (let k = 0; k < ns; k++) { const a0 = b + 2 * k, b0 = a0 + 1, a1 = a0 + 2, b1 = a0 + 3; idx[o++] = a0; idx[o++] = b0; idx[o++] = b1; idx[o++] = a0; idx[o++] = b1; idx[o++] = a1; }
    }
    if (!full && sh.type === 'loop') {
      /* a closed profile (the lip): ear-clip its cap once; the topology is fixed through the morph */
      const c0 = v0 + m * 2 * (ns + 1), c1 = c0 + m;
      sh._.capO = o; sh._.c0 = c0; sh._.c1 = c1;
      fillLoop(sh, 4); o = loopCap(sh, idx, o, m);
    } else if (!full) {
      const c0 = v0 + m * 2 * (ns + 1), c1 = c0 + m;
      for (let k = 0; k < m / 2 - 1; k++) {
        const q0 = k, q1 = k + 1, q2 = m - 2 - k, q3 = m - 1 - k;
        /* end cap (+phi): CCW; start cap (-phi): reversed */
        idx[o++] = c1 + q0; idx[o++] = c1 + q1; idx[o++] = c1 + q3; idx[o++] = c1 + q1; idx[o++] = c1 + q2; idx[o++] = c1 + q3;
        idx[o++] = c0 + q0; idx[o++] = c0 + q3; idx[o++] = c0 + q1; idx[o++] = c0 + q1; idx[o++] = c0 + q3; idx[o++] = c0 + q2;
      }
    }
    /* static attributes: material, spool, emissive */
    const sm = MP[sh.a] || MP.steel, cm = MP[sh.cut] || sm, sc = MPRGB[sh.a] || MPRGB.steel, cc = MPRGB[sh.cut] || sc;
    const ht = tOfT(sh.heat || 300), sp = sh.spool ? SPOOL_ID[sh.spool] : 0, em = sh.emis ? 1.6 : 0;
    const nSide = m * 2 * (ns + 1), nAll = nSide + (full ? 0 : 2 * m);
    for (let v = 0; v < nAll; v++) {
      const side = v < nSide, M_ = side ? sm : cm, C = side ? sc : cc, vi = v0 + v;
      colr[vi * 3] = C[0]; colr[vi * 3 + 1] = C[1]; colr[vi * 3 + 2] = C[2];
      aM[vi * 4] = M_[1]; aM[vi * 4 + 1] = M_[2]; aM[vi * 4 + 2] = 1; aM[vi * 4 + 3] = ht;
      aE[vi * 2] = (side || sh.cut === 'liner') ? em : 0; aE[vi * 2 + 1] = sp;
    }
    sh._.nAll = nAll; sh._.nSide = nSide;
  });
  const g = new T3.BufferGeometry();
  const at = (a, k) => { const b = new T3.BufferAttribute(a, k); b.setUsage(T3.DynamicDrawUsage); return b; };
  g.setAttribute('position', at(pos, 3)); g.setAttribute('normal', at(nor, 3)); g.setAttribute('color', at(colr, 3));
  g.setAttribute('aM', at(aM, 4)); g.setAttribute('aE', new T3.BufferAttribute(aE, 2)); g.setIndex(new T3.BufferAttribute(idx, 1));
  const mesh = new T3.Mesh(g, E.mats.shell); mesh.name = 'shells:' + name; mesh.frustumCulled = false;
  mesh.userData = { batch: 1 };
  const meshT = new T3.Mesh(g, E.mats.shellT); meshT.name = 'shellsT:' + name; meshT.frustumCulled = false; meshT.renderOrder = 2; meshT.visible = false;
  meshT.userData = { batch: 1, fade: 1 };
  node.add(mesh); node.add(meshT);
  return { mesh, meshT, list, pos, nor, colr, aM, nv, idx, spool: !!list[0].spool };
}
const TMPC = [0, 0, 0];
function updateShell(B, sh, s) {
  const _ = sh._, pres = clamp(sh.pres(s), 0, 1);
  if (pres !== _.presLast) { for (let v = 0; v < _.nAll; v++) B.aM[(_.v0 + v) * 4 + 2] = pres; _.presLast = pres; B.dirtyM = true; }
  if (pres <= 0 && _.hidden) return;
  _.hidden = pres <= 0;
  const m = fillLoop(sh, s), ns = _.ns, cs = _.cs, sn = _.sn, pos = B.pos, nor = B.nor;
  for (let i = 0; i < m; i++) { const j = (i + 1) % m, dx = LOOP[2 * j] - LOOP[2 * i], dr = LOOP[2 * j + 1] - LOOP[2 * i + 1], l = Math.hypot(dx, dr) || 1e-9; EN[2 * i] = dr / l; EN[2 * i + 1] = -dx / l; }
  const cosLim = .766;
  for (let e = 0; e < m; e++) {
    const ep = (e - 1 + m) % m, en = (e + 1) % m, j = (e + 1) % m;
    let nax = EN[2 * e], nar = EN[2 * e + 1], nbx = nax, nbr = nar;
    if (EN[2 * ep] * nax + EN[2 * ep + 1] * nar > cosLim) { const x = EN[2 * ep] + nax, y = EN[2 * ep + 1] + nar, l = Math.hypot(x, y) || 1; nax = x / l; nar = y / l; }
    if (EN[2 * en] * nbx + EN[2 * en + 1] * nbr > cosLim) { const x = EN[2 * en] + nbx, y = EN[2 * en + 1] + nbr, l = Math.hypot(x, y) || 1; nbx = x / l; nbr = y / l; }
    const xa = LOOP[2 * e], ra = LOOP[2 * e + 1], xb = LOOP[2 * j], rb = LOOP[2 * j + 1];
    let v = (_.v0 + e * 2 * (ns + 1)) * 3;
    for (let k = 0; k <= ns; k++) {
      const c = cs[k], sk = sn[k];
      pos[v] = xa; pos[v + 1] = ra * c; pos[v + 2] = ra * sk; nor[v] = nax; nor[v + 1] = nar * c; nor[v + 2] = nar * sk; v += 3;
      pos[v] = xb; pos[v + 1] = rb * c; pos[v + 2] = rb * sk; nor[v] = nbx; nor[v + 1] = nbr * c; nor[v + 2] = nbr * sk; v += 3;
    }
  }
  if (_.capO != null && !_.full) { loopCap(sh, B.idx, _.capO, m); B.dirtyI = true; }
  if (!_.full) {
    const c0 = _.v0 + m * 2 * (ns + 1);
    [[0, 1], [ns, -1]].forEach(([k, sg], ci) => {
      const c = cs[k], sk = sn[k]; const nx = 0, ny = sg * sk, nz = -sg * c;
      let v = (c0 + ci * m) * 3;
      for (let i = 0; i < m; i++) { pos[v] = LOOP[2 * i]; pos[v + 1] = LOOP[2 * i + 1] * c; pos[v + 2] = LOOP[2 * i + 1] * sk; nor[v] = nx; nor[v + 1] = ny; nor[v + 2] = nz; v += 3; }
    });
  }
  if (sh.tint) {
    const n = _.nSide;
    for (let v = 0; v < n; v++) { const vi = _.v0 + v; heatTintRGB(pos[vi * 3], TMPC); B.colr[vi * 3] = TMPC[0] * .55; B.colr[vi * 3 + 1] = TMPC[1] * .55; B.colr[vi * 3 + 2] = TMPC[2] * .55; }
    B.dirtyC = true;
  }
  B.dirtyP = true;
}
function flushBatch(B) {
  const g = B.mesh.geometry;
  if (B.dirtyP) { g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; B.dirtyP = false; }
  if (B.dirtyM) { g.attributes.aM.needsUpdate = true; B.dirtyM = false; }
  if (B.dirtyC) { g.attributes.color.needsUpdate = true; B.dirtyC = false; }
  if (B.dirtyI) { g.index.needsUpdate = true; B.dirtyI = false; }
  B.any = B.list.some(sh => sh._.presLast > 0);
  B.partial = B.list.some(sh => sh._.presLast > 0 && sh._.presLast < 1);
  batchVis(B);
}
function batchVis(B) {
  const sv = U.spools.value, sp = B.spool;
  B.mesh.visible = B.any && (sp || sv < .999);
  B.meshT.visible = B.any && (B.partial || (!sp && sv > .001 && sv < .999));
}

/* ---------- standard materials for blades and small parts ---------- */
function stdMat(key, o) {
  const d = MP[key] || MP.steel;
  const m = new T3.MeshStandardMaterial(Object.assign({ color: col(d[0]), metalness: d[1], roughness: d[2], envMapIntensity: 1.25 }, o || {}));
  m.userData.base = m.color.clone(); m.userData.key = key;
  E.misc.push(m);
  return m;
}

/* ---------- build ---------- */
async function buildEngine(tierName, chunked) {
  const tier = TIERS[tierName], wait = chunked ? nextFrame : async () => {};
  const root = new T3.Group(); root.name = 'engine';
  Object.assign(E, { root, groups: {}, spin: {}, batches: [], rows: [], fx: {}, misc: [], tier, tierName, sLast: -1, key: '' });
  E.mats.shell = shellMaterial(false); E.mats.shellT = shellMaterial(true);
  GROUPS.forEach(g => { const o = new T3.Group(); o.name = g; root.add(o); E.groups[g] = o; o.userData.static = new T3.Group(); o.add(o.userData.static); });
  const spinNode = (g, sp) => { const G = E.groups[g], k = 'spin' + sp; if (!G.userData[k]) { const n = new T3.Group(); n.name = g + ':' + sp; n.userData.spool = sp; G.add(n); G.userData[k] = n; (E.spin[sp] = E.spin[sp] || []).push(n); } return G.userData[k]; };
  profileAt(4);
  /* shells, batched per group and spool */
  const all = SHELLS.concat(XSHELLS).map(sh => Object.assign({}, sh, { spool: sh.spinner || sh.id === 'hub' ? 'FAN' : sh.spool }));
  all.forEach(sh => { if (['lpShaft', 'lpFlange', 'hpShaft', 'boosterDrum', 'boosterNose', 'hpcDrum', 'turbDrum', 'lptDrum', 'spinner', 'hub', 'gearHousing'].includes(sh.id)) sh.small = 1; });
  const bins = {};
  all.forEach(sh => { const k = sh.grp + '|' + (sh.spool || ''); (bins[k] = bins[k] || []).push(sh); });
  for (const k of Object.keys(bins)) {
    const [g, sp] = k.split('|');
    const node = sp ? spinNode(g, sp) : E.groups[g].userData.static;
    E.batches.push(makeBatch(bins[k], node, tier.segs, k));
  }
  E.shellList = all;
  await wait();
  /* blade rows */
  const fam = {};
  ['compR', 'compS', 'turbR', 'turbV', 'strut'].forEach(f => fam[f] = bladeGeo(loftBlade(FAM[f], tier.J, tier.n, { rootCap: false })));
  fam.ogv = bladeGeo(loftBlade(OGVF, tier.J, tier.n, { rootCap: false }));
  E.mats.bladeC = stdMat('ti', { roughness: .36 }); E.mats.bladeS = stdMat('steel', { roughness: .42 });
  E.mats.bladeC.userData.heatT = 300; E.mats.bladeS.userData.heatT = 350;
  E.mats.hpt = stdMat('nickel', { emissive: col('#ff3d00'), emissiveIntensity: .9, roughness: .45 }); E.mats.lpt = stdMat('nickel', { emissive: col('#ff3d00'), emissiveIntensity: .18 });
  E.mats.strut = stdMat('nickelT'); E.mats.ram = stdMat('nickel', { emissive: col('#ff5a1f'), emissiveIntensity: 0 });
  E.mats.hpt.userData.heatT = 1250; E.mats.lpt.userData.heatT = 850; E.mats.strut.userData.heatT = 650;
  const rowsAll = ROWS.concat([{ mesh: 'ogv', fam: 'ogv', grp: 'gNacelle', part: 'bypassDuct', x: OGV_X, count: 44, chord: .3, pres: 'ogv', ogv: 1 }]);
  const keyOf = r => r.mesh + '|' + r.grp + '|' + (r.spool || '');
  const rb = {}; rowsAll.forEach(r => { (rb[keyOf(r)] = rb[keyOf(r)] || []).push(r); });
  for (const k of Object.keys(rb)) {
    const rows = rb[k], r0 = rows[0], inst = [];
    rows.forEach(r => { const phis = r.rotor || r.spike ? Array.from({ length: r.count }, (_, i) => 360 * i / r.count + (r.spike ? 45 : 0)) : staticPhis(r.count, tier.half && !r.strut); phis.forEach(phi => inst.push({ r, phi })); });
    const mat = r0.hot ? (r0.grp === 'gHPT' ? E.mats.hpt : E.mats.lpt) : r0.grp === 'gLPT' ? E.mats.lpt : r0.strut ? E.mats.strut : r0.spike ? E.mats.ram : r0.rotor ? E.mats.bladeC : E.mats.bladeS;
    const im = new T3.InstancedMesh(fam[r0.fam], mat, inst.length);
    im.instanceMatrix.setUsage(T3.DynamicDrawUsage); im.frustumCulled = false; im.name = 'rows:' + k;
    im.userData = { part: r0.part, inst, rotor: !!r0.rotor };
    (r0.spool ? spinNode(r0.grp, r0.spool) : E.groups[r0.grp].userData.static).add(im);
    E.rows.push(im);
  }
  await wait();
  /* hero propulsor: one lofted blade, rewritten in place */
  {
    const tmp = loftBlade(heroParams(heroAt(4, 0)), tier.hJ, tier.hn, { wrap: 1 });
    const g = new T3.BufferGeometry();
    const pa = new T3.BufferAttribute(new Float32Array(tmp.pos), 3); pa.setUsage(T3.DynamicDrawUsage);
    g.setAttribute('position', pa); g.setAttribute('normal', new T3.BufferAttribute(new Float32Array(tmp.pos.length), 3));
    g.setAttribute('color', new T3.BufferAttribute(new Float32Array(tmp.pos.length), 3)); g.setIndex(tmp.idx);
    const m = stdMat('ti', { vertexColors: true, color: col('#ffffff'), roughness: .34, envMapIntensity: 1.1 });
    const im = new T3.InstancedMesh(g, m, 24); im.frustumCulled = false; im.name = 'hero'; im.userData = { part: 'propulsor', lead: tmp.lead, span: tmp.span };
    spinNode('gFan', 'FAN').add(im); E.hero = im;
    /* open-fan vanes */
    const og = bladeGeo(loftBlade({ radius: [1.14, 2.10, 3.05], chord: [.36, .40, .22], stagger: [-8, -11, -14], camber: [18, 18, 18], tc: [.08, .06, .04], sweep: [0, .05, .12], lean: [0, .02, .05] }, tier.J + 1, tier.n, { x: -2.45 }));
    const vm = stdMat('composite', { roughness: .5 });
    const vi = new T3.InstancedMesh(og, vm, 10); vi.name = 'ofVanes'; vi.frustumCulled = false; vi.userData = { part: 'propulsor' };
    E.groups.gFan.userData.static.add(vi); E.ofv = vi;
  }
  await wait();
  buildGear(tier); buildExtras(tier); buildFlanges(tier); buildLoads(); buildEffects(tier);
  E.built = true;
  return root;
}
function heroParams(H) {
  return { radius: [H.hub, (H.hub + H.tip) / 2, H.tip], chord: H.chord.slice(), stagger: H.stag.slice(), camber: H.camb.slice(), tc: H.tc.slice(), sweep: [0, -.03, H.sweep], lean: [0, H.lean * .4, H.lean] };
}
/* gearbox (§5.8): sun 26, five stars 27, ring 80 */
const GEAR = { sun: [.13, 26], star: [.135, 27], ring: [.40, 80], orbit: .265, n: 5 };
function gearShape(r, teeth, depth, inner) {
  const sh = new T3.Shape(), N = teeth * 4, h = .018;
  for (let i = 0; i <= N; i++) { const a = 2 * Math.PI * i / N, q = i % 4, rr = (q === 1 || q === 2) ? r + (inner ? -h : h) / 2 : r - (inner ? -h : h) / 2; const x = rr * Math.cos(a), y = rr * Math.sin(a); i ? sh.lineTo(x, y) : sh.moveTo(x, y); }
  return sh;
}
function buildGear(tier) {
  const G = E.groups.gGear, d = .16;
  const mk = (shape, hole) => { if (hole) shape.holes.push(hole); const g = new T3.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false, curveSegments: 4 }); g.translate(0, 0, -d / 2); g.rotateY(Math.PI / 2); return g; };
  const steel = stdMat('steel'), bolt = stdMat('bolt');
  let sunG, starG, ringG;
  if (tier.teeth) {
    sunG = mk(gearShape(GEAR.sun[0], GEAR.sun[1]));
    starG = mk(gearShape(GEAR.star[0], GEAR.star[1]));
    const outer = new T3.Shape(); outer.absarc(0, 0, .46, 0, Math.PI * 2, false);
    const hole = new T3.Path(); const N = GEAR.ring[1] * 4; for (let i = 0; i <= N; i++) { const a = 2 * Math.PI * i / N, q = i % 4, rr = (q === 1 || q === 2) ? .40 - .009 : .40 + .009; i ? hole.lineTo(rr * Math.cos(a), rr * Math.sin(a)) : hole.moveTo(rr * Math.cos(a), rr * Math.sin(a)); }
    ringG = mk(outer, hole);
  } else {
    const cyl = (r) => { const g = new T3.CylinderGeometry(r, r, d, 24); g.rotateZ(Math.PI / 2); return g; };
    sunG = cyl(GEAR.sun[0]); starG = cyl(GEAR.star[0]);
    ringG = new T3.TorusGeometry(.43, .03, 6, 48); ringG.rotateY(Math.PI / 2);
  }
  const sun = new T3.Mesh(sunG, bolt), ring = new T3.Mesh(ringG, steel);
  const stars = []; for (let i = 0; i < GEAR.n; i++) { const m = new T3.Mesh(starG, bolt); const a = 2 * Math.PI * i / GEAR.n + .3; m.position.set(0, GEAR.orbit * Math.cos(a), GEAR.orbit * Math.sin(a)); m.userData.a = a; stars.push(m); G.add(m); }
  const carrier = new T3.Mesh((() => { const g = new T3.CylinderGeometry(.36, .36, .02, 32); g.rotateZ(Math.PI / 2); return g; })(), stdMat('ti'));
  [sun, ring, carrier].forEach(m => G.add(m));
  [sun, ring, carrier].concat(stars).forEach(m => { m.userData.part = 'gearbox'; });
  E.gear = { sun, ring, stars, carrier, mats: [steel, bolt, carrier.material] };
}
/* afterburner, ramjet, scramjet and K0 extras (§5.9 to §5.11) */
function buildExtras(tier) {
  const fx = E.fx, M4 = new T3.Matrix4(), R4 = new T3.Matrix4(), T4 = new T3.Matrix4();
  const ringX = (r, tube, x, mat, seg) => { const g = new T3.TorusGeometry(r, tube, 6, seg || 64); g.rotateY(Math.PI / 2); g.translate(x, 0, 0); return new T3.Mesh(g, mat); };
  /* K5: flame holders and spray bars */
  {
    const m = stdMat('nickel', { emissive: col('#ff5a1f'), emissiveIntensity: 0 });
    const grp = new T3.Group(); grp.name = 'flameHolders'; grp.userData.part = 'flameHolder';
    [.50, .88].forEach(r => grp.add(ringX(r, .03, 3.95, m)));
    for (let i = 0; i < 8; i++) { const b = new T3.Mesh(new T3.BoxGeometry(.05, .40, .05), m); const a = 2 * Math.PI * i / 8; b.position.set(3.95, .69 * Math.cos(a), .69 * Math.sin(a)); b.rotation.x = a; grp.add(b); }
    const bar = new T3.CylinderGeometry(.012, .012, .8, 6); const bi = new T3.InstancedMesh(bar, stdMat('bolt'), 16);
    for (let i = 0; i < 16; i++) { M4.makeRotationX(2 * Math.PI * i / 16).multiply(T4.makeTranslation(3.75, .75, 0)); bi.setMatrixAt(i, M4); }
    grp.add(bi); E.groups.gAB.userData.static.add(grp); fx.abHolders = grp; fx.abHolderMat = m;
  }
  /* K7: spike flame holder ring, gutters, fuel ring; K8 injector dots */
  {
    const m = E.mats.ram;
    const grp = new T3.Group(); grp.name = 'ramHolders';
    /* V-gutter rings (apex upstream, open downstream) at r 0.36 and 0.74, joined by six radial V struts */
    const vg = (r, x, w) => { const h = w / 2, tk = .014, pr = [[x + w, r + h], [x, r], [x + w, r - h], [x + w, r - h + tk], [x + tk * 1.6, r], [x + w, r + h - tk], [x + w, r + h]];
      const g = new T3.LatheGeometry(pr.map(q => new T3.Vector2(q[1], q[0])), 56); g.rotateZ(-Math.PI / 2); g.computeVertexNormals(); return new T3.Mesh(g, m); };
    grp.add(vg(.74, 1.24, .10)); grp.add(vg(.36, 1.24, .09));
    for (let i = 0; i < 6; i++) { const b = new T3.Mesh(new T3.BoxGeometry(.06, .52, .035), m); const a = 2 * Math.PI * i / 6 + .3; b.position.set(1.28, .55 * Math.cos(a), .55 * Math.sin(a)); b.rotation.x = a; grp.add(b); }
    /* fuel: a manifold ring and twelve radial spray bars ahead of the gutters */
    const bolt = stdMat('bolt');
    grp.add(ringX(.98, .018, .50, bolt, 48));
    const sb = new T3.CylinderGeometry(.011, .011, .84, 6); const sbi = new T3.InstancedMesh(sb, bolt, 12);
    for (let i = 0; i < 12; i++) { M4.makeRotationX(2 * Math.PI * i / 12 + .26).multiply(T4.makeTranslation(.52, .56, 0)); sbi.setMatrixAt(i, M4); }
    grp.add(sbi);
    E.groups.gRam.userData.static.add(grp); fx.ramHolders = grp;
    const dg = new T3.SphereGeometry(.022, 8, 6); const dm = new T3.MeshBasicMaterial({ color: col('#ffb070') });
    const dots = new T3.InstancedMesh(dg, dm, 12); for (let i = 0; i < 12; i++) { const a = 2 * Math.PI * i / 12; M4.makeTranslation(-.80, .84 * Math.cos(a), .84 * Math.sin(a)); dots.setMatrixAt(i, M4); }
    dots.name = 'scramInj'; E.groups.gRam.userData.static.add(dots); fx.scramDots = dots;
    /* fuel jets (round 3): short glowing streaks off the K7 spray bars and the K8 strut trailing edges and wall dots; placed in updateExtras */
    const jg = new T3.ConeGeometry(.02, .2, 6, 1, true); jg.rotateZ(-Math.PI / 2); jg.translate(.1, 0, 0);
    const jm = new T3.MeshBasicMaterial({ color: col('#ffb070'), transparent: true, opacity: .85, blending: T3.AdditiveBlending, depthWrite: false });
    const jets = new T3.InstancedMesh(jg, jm, 36); jets.name = 'fuelJets'; jets.frustumCulled = false; jets.renderOrder = 4;
    E.groups.gRam.userData.static.add(jets); fx.jets = jets; fx.jetKey = null;
  }
}
/* museum detail (P0-11): flange rings with bolt circles at every casing joint, and a seam on the exhaust cone.
   Arcs follow the cutaway (105..360 degrees) so the section stays clean; rebuilt in place as the profile morphs. */
const FLANGES = [{ x: -1.95, g: 'gBooster', m: 'ti' }, { x: -.15, g: 'gComb', m: 'nickel' }, { x: .98, g: 'gHPT', m: 'nickelT' }, { x: 1.48, g: 'gLPT', m: 'nickelT' }, { x: 2.70, g: 'gNozzle', m: 'nickelT' }];
function buildFlanges(tier) {
  const NB = Math.round(tier.segs / 4), arc = 255 * DEG;
  const ringG = new T3.TorusGeometry(1, .022, 4, Math.round(tier.segs * .7), arc); ringG.rotateY(Math.PI / 2); ringG.rotateX(195 * DEG);
  const boltG = new T3.CylinderGeometry(.018, .018, .03, 6, 1, true); boltG.rotateZ(Math.PI / 2);
  E.flanges = FLANGES.map(f => {
    const ring = new T3.Mesh(ringG, stdMat(f.m, { roughness: .3 })); ring.userData.part = 'flange';
    const bolts = new T3.InstancedMesh(boltG, stdMat('bolt'), NB * 2); bolts.frustumCulled = false;
    const G = E.groups[f.g].userData.static; G.add(ring); G.add(bolts);
    return Object.assign({ ring, bolts, NB }, f);
  });
  const seam = new T3.Mesh(new T3.TorusGeometry(1, .012, 6, 64), stdMat('dark', { roughness: .6 })); seam.geometry.rotateY(Math.PI / 2);
  E.groups.gNozzle.userData.static.add(seam); E.plugSeam = seam;
}
function updateFlanges(s) {
  if (!E.flanges) return;
  const pres = presKeys(KH('0-6'), s), m4 = new T3.Matrix4(), q = new T3.Quaternion(), sc = new T3.Vector3(1, 1, 1), ax = new T3.Vector3(1, 0, 0), p = new T3.Vector3();
  E.flanges.forEach(f => {
    const on = pres > .5 && f.x < P.L.coreOuter[P.L.coreOuter.length - 1][0] - .05;
    f.ring.visible = f.bolts.visible = on; if (!on) return;
    const r = radiusAt('coreOuter', f.x) + .065;
    f.ring.position.set(f.x, 0, 0); f.ring.scale.set(1, r, r);
    for (let k = 0; k < f.NB * 2; k++) {
      const side = k < f.NB ? -1 : 1, i = k % f.NB, ph = (110 + 245 * (i + .5) / f.NB) * DEG;
      p.set(f.x + side * .035, (r + .006) * Math.cos(ph), (r + .006) * Math.sin(ph)); q.setFromAxisAngle(ax, ph);
      m4.compose(p, q, sc); f.bolts.setMatrixAt(k, m4);
    }
    f.bolts.instanceMatrix.needsUpdate = true;
  });
  const pl = P.L.plug, x0 = pl[0][0], x1 = pl[pl.length - 1][0], xs = lerp(x0, x1, .35), rs = radiusAt('plug', xs);
  E.plugSeam.visible = presKeys(KH('0-6,8'), s) > .5 && rs > .05; E.plugSeam.position.set(xs, 0, 0); E.plugSeam.scale.set(1, rs + .004, rs + .004);
}
function buildLoads() {
  const G = E.groups.gLoad, dark = stdMat('dark'), steel = stdMat('steel'), comp = stdMat('composite');
  const L = {};
  /* rotor */
  {
    const g = new T3.Group(); g.name = 'load:rotor';
    const box = new T3.Mesh(new T3.BoxGeometry(.7, .7, .7), dark); box.position.set(-5.0, 0, 0); g.add(box);
    const mast = new T3.Mesh(new T3.CylinderGeometry(.08, .08, 1.4, 16), steel); mast.position.set(-5.0, 1.0, 0); g.add(mast);
    const head = new T3.Group(); head.position.set(-5.0, 1.72, 0);
    for (let i = 0; i < 4; i++) { const b = new T3.Mesh(new T3.BoxGeometry(3.2, .03, .22), comp); b.geometry.translate(1.6, 0, 0); b.rotation.y = i * Math.PI / 2; b.rotation.z = -.04; head.add(b); }
    const hub = new T3.Mesh(new T3.CylinderGeometry(.16, .16, .14, 16), steel); head.add(hub); g.add(head); L.rotor = g; L.rotorHead = head;
  }
  /* generator */
  {
    const g = new T3.Group(); g.name = 'load:generator';
    /* round 2 (P1-3): a recognisable industrial generator: finned frame, end bells, coupling, skid, terminal box with cable glands */
    const paint = stdMat('paint', { color: col('#5d6b62'), roughness: .55, metalness: .2 }), cop = stdMat('amber', { color: col('#b87333'), metalness: 1, roughness: .35 });
    const lath = (pts, m, x) => { const lg = new T3.LatheGeometry(pts.map(q => new T3.Vector2(q[1], q[0])), 48); lg.rotateZ(-Math.PI / 2); const me = new T3.Mesh(lg, m); me.position.x = x; return me; };
    g.add(lath([[-.7, .0], [-.7, .3], [-.62, .5], [-.55, .58], [.55, .58], [.62, .5], [.7, .3], [.7, 0]], paint, -5.55));
    const finG = new T3.BoxGeometry(1.08, .09, .025); finG.translate(0, .62, 0);
    const fins = new T3.InstancedMesh(finG, paint, 28); const m4 = new T3.Matrix4();
    for (let i = 0; i < 28; i++) { m4.makeTranslation(-5.55, 0, 0).multiply(new T3.Matrix4().makeRotationX(2 * Math.PI * i / 28)); fins.setMatrixAt(i, m4); } g.add(fins);
    g.add(lath([[-.08, .5], [0, .52], [.08, .5], [.1, .2], [.1, 0]], steel, -6.32));
    g.add(lath([[-.1, 0], [-.1, .2], [-.08, .5], [0, .52], [.08, .5]], steel, -4.78));
    const sh = new T3.Mesh(new T3.CylinderGeometry(.07, .07, .5, 16), steel); sh.rotation.z = Math.PI / 2; sh.position.set(-4.5, 0, 0); g.add(sh);
    const cpl = new T3.Mesh(new T3.CylinderGeometry(.2, .2, .1, 24), steel); cpl.rotation.z = Math.PI / 2; cpl.position.set(-4.38, 0, 0); g.add(cpl);
    const skid = new T3.Mesh(new T3.BoxGeometry(2.1, .08, 1.0), dark); skid.position.set(-5.5, -.86, 0); g.add(skid);
    [-6.05, -5.05].forEach(x => { const f = new T3.Mesh(new T3.BoxGeometry(.18, .32, .9), paint); f.position.set(x, -.66, 0); g.add(f); });
    const tb = new T3.Mesh(new T3.BoxGeometry(.5, .28, .42), paint); tb.position.set(-5.45, .76, 0); g.add(tb);
    const lid = new T3.Mesh(new T3.BoxGeometry(.54, .04, .46), steel); lid.position.set(-5.45, .92, 0); g.add(lid);
    for (let i = 0; i < 3; i++) {
      const gl = new T3.Mesh(new T3.CylinderGeometry(.035, .035, .08, 12), steel); gl.rotation.x = Math.PI / 2; gl.position.set(-5.6 + i * .15, .74, .25); g.add(gl);
      const cv = new T3.CatmullRomCurve3([new T3.Vector3(-5.6 + i * .15, .74, .28), new T3.Vector3(-5.6 + i * .15, .7, .62), new T3.Vector3(-5.6 + i * .15, -.2, .72), new T3.Vector3(-5.6 + i * .15, -.8, .62)]);
      g.add(new T3.Mesh(new T3.TubeGeometry(cv, 16, .028, 8, false), i === 1 ? cop : dark));
    }
    const st = new T3.Mesh(new T3.SphereGeometry(.035, 12, 8), new T3.MeshBasicMaterial({ color: col('#6cffb0') })); st.position.set(-5.25, .8, .22); g.add(st);
    L.generator = g;
  }
  /* ship */
  {
    const g = new T3.Group(); g.name = 'load:ship';
    const box = new T3.Mesh(new T3.BoxGeometry(1.0, .8, .8), dark); box.position.set(-5.1, 0, 0); g.add(box);
    const sh = new T3.Mesh(new T3.CylinderGeometry(.07, .07, 1.1, 12), steel); sh.rotation.z = Math.PI / 2; sh.position.set(-6.1, 0, 0); g.add(sh);
    const prop = new T3.Group(); prop.position.set(-6.6, 0, 0);
    for (let i = 0; i < 4; i++) { const b = new T3.Mesh(new T3.SphereGeometry(.45, 16, 8), stdMat('amber', { metalness: 1, roughness: .3, color: col('#c9a36a') })); b.scale.set(.12, 1, .5); b.position.set(0, .5, 0); const p = new T3.Group(); p.rotation.x = i * Math.PI / 2; b.rotation.y = .5; p.add(b); prop.add(p); }
    g.add(prop); L.ship = g; L.shipProp = prop;
  }
  ['rotor', 'generator', 'ship'].forEach(k => { L[k].userData.part = 'load'; L[k].visible = false; G.add(L[k]); });
  E.loads = L;
}

/* ---------- effects ---------- */
const RIB = { NP: 64, n: 0, meta: [] };
function buildEffects(tier) {
  const fx = E.fx;
  /* ribbons: positions rewritten on morph (allocation by stream follows the physics) */
  {
    const NR = tier.ribbons, NP = RIB.NP; RIB.n = NR;
    const nv = NR * NP * 2;
    const pos = new Float32Array(nv * 3), aU = new Float32Array(nv), aSeed = new Float32Array(nv), aT = new Float32Array(nv), aSd = new Float32Array(nv), aSp = new Float32Array(nv), aOn = new Float32Array(nv);
    const idx = [];
    let rnd = 12345; const rand = () => (rnd = (rnd * 16807) % 2147483647) / 2147483647;
    RIB.meta = [];
    for (let i = 0; i < NR; i++) {
      const open = rand() < .62;
      RIB.meta.push({ f: rand(), seed: rand(), open, ph: rand(), w: .016 + rand() * .008 });
      for (let k = 0; k < NP; k++) { const v = (i * NP + k) * 2; for (let sd = 0; sd < 2; sd++) { aU[v + sd] = k / (NP - 1); aSeed[v + sd] = RIB.meta[i].seed; aSd[v + sd] = sd ? 1 : -1; } if (k < NP - 1) idx.push(v, v + 1, v + 2, v + 1, v + 3, v + 2); }
    }
    const g = new T3.BufferGeometry();
    const dyn = (a, k) => { const b = new T3.BufferAttribute(a, k); b.setUsage(T3.DynamicDrawUsage); return b; };
    g.setAttribute('position', dyn(pos, 3)); g.setAttribute('aU', new T3.BufferAttribute(aU, 1)); g.setAttribute('aSeed', new T3.BufferAttribute(aSeed, 1));
    g.setAttribute('aT', dyn(aT, 1)); g.setAttribute('aSd', new T3.BufferAttribute(aSd, 1)); g.setAttribute('aSp', dyn(aSp, 1)); g.setAttribute('aOn', dyn(aOn, 1));
    g.setIndex(idx);
    const m = new T3.ShaderMaterial({
      uniforms: { uTime: U.time, uA: { value: 1 } },
      vertexShader: `attribute float aU;attribute float aSeed;attribute float aT;attribute float aSd;attribute float aSp;attribute float aOn;
varying float vU;varying float vSeed;varying float vT;varying float vSd;varying float vSp;varying float vOn;
void main(){vU=aU;vSeed=aSeed;vT=aT;vSd=aSd;vSp=aSp;vOn=aOn;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
      fragmentShader: `uniform float uTime;uniform float uA;varying float vU;varying float vSeed;varying float vT;varying float vSd;varying float vSp;varying float vOn;
${GLSL_RAMP}
void main(){ if(vOn<0.5) discard;
 vec3 c=rampC(vT);
 float p=fract(vU*3.0-uTime*0.22*vSp+vSeed);
 float comet=smoothstep(0.0,0.85,p)*(1.0-smoothstep(0.92,1.0,p));
 float edge=smoothstep(0.0,0.06,vU)*(1.0-smoothstep(0.88,1.0,vU));
 float side=1.0-smoothstep(0.55,1.0,abs(vSd));
 float a=comet*edge*0.34*(0.55+0.45*side)*uA;
 gl_FragColor=vec4(c*a*1.4,a);
 #include <tonemapping_fragment>
 #include <encodings_fragment>
}`,
      transparent: true, depthWrite: false, blending: T3.AdditiveBlending, side: T3.DoubleSide
    });
    const mesh = new T3.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 5; mesh.name = 'ribbons';
    E.root.add(mesh); fx.ribbons = mesh;
  }
  /* combustor flames (tree) */
  {
    const prof = []; for (let i = 0; i <= 12; i++) { const t = i / 12; prof.push(new T3.Vector2(.11 * Math.pow(Math.sin(Math.PI * Math.pow(t, .62)), .9) + (i === 0 || i === 12 ? 0 : .002), .55 * t)); }
    const g = new T3.LatheGeometry(prof, 14); g.rotateZ(-Math.PI / 2);
    const m = flameMat(.55);
    const phis = [0]; for (let i = 0; i < tier.flames - 1; i++) phis.push(105 + 255 * (i + .5) / (tier.flames - 1));
    const im = new T3.InstancedMesh(g, m, phis.length);
    const M4 = new T3.Matrix4(), T4 = new T3.Matrix4();
    phis.forEach((ph, i) => { M4.makeRotationX(ph * DEG).multiply(T4.makeTranslation(0.2, 0.72, 0)); im.setMatrixAt(i, M4); });
    im.frustumCulled = false; im.renderOrder = 4; im.name = 'flames'; E.groups.gComb.add(im); fx.flame = im;
  }
  /* plumes: unit length along +X, placed and scaled per frame */
  const plume = (hex, peak) => {
    /* round 2 (P0-3): the jet is gas, not a pipe. A soft additive cone, unlit, bright at the nozzle, gone at its end;
       its edge fades with the view angle so it never shows a hard silhouette. */
    const g = new T3.CylinderGeometry(1.45, 1, 1, 48, 12, true); g.rotateZ(-Math.PI / 2); g.translate(.5, 0, 0);
    const m = new T3.ShaderMaterial({
      uniforms: { uC: { value: col(hex) }, uA: { value: peak }, uGlow: U.glow, uTime: U.time },
      vertexShader: `varying float vX;varying vec3 vN;varying vec3 vV;void main(){vX=position.x;vec4 mv=modelViewMatrix*vec4(position,1.0);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
      fragmentShader: `uniform vec3 uC;uniform float uA;uniform float uGlow;uniform float uTime;varying float vX;varying vec3 vN;varying vec3 vV;
void main(){float t=clamp(vX,0.0,1.0);float fr=abs(dot(normalize(vN),normalize(vV)));
 float along=pow(1.0-t,1.6)*smoothstep(0.0,0.04,t);
 float edge=smoothstep(0.08,0.75,fr);
 float flick=0.9+0.1*sin(uTime*23.0+vX*17.0);
 float a=uA*along*edge*flick;
 vec3 c=mix(uC,vec3(1.0,0.95,0.85),0.12*(1.0-t)*edge);
 gl_FragColor=vec4(c*a,a);
 #include <tonemapping_fragment>
 #include <encodings_fragment>
}`,
      transparent: true, depthWrite: false, blending: T3.AdditiveBlending, side: T3.FrontSide
    });
    const mesh = new T3.Mesh(g, m); mesh.renderOrder = 3; mesh.frustumCulled = false; E.root.add(mesh); return mesh;
  };
  /* the one fire: soft glow sprites over the combustor (replaces the bloom pass) */
  {
    const cv = D_.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d');
    const gr = x.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, 'rgba(255,236,200,1)'); gr.addColorStop(.18, 'rgba(255,170,90,.75)'); gr.addColorStop(.45, 'rgba(255,90,30,.22)'); gr.addColorStop(1, 'rgba(255,60,10,0)');
    x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
    const tex = new T3.CanvasTexture(cv); tex.encoding = T3.sRGBEncoding;
    fx.glowTex = tex; fx.glows = [];
    const mk = (sz, op) => { const sp = new T3.Sprite(new T3.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false, blending: T3.AdditiveBlending, opacity: op })); sp.scale.set(sz, sz, 1); sp.renderOrder = 6; sp.userData.base = op; sp.userData.size = sz; return sp; };
    const g1 = mk(1.5, .8); g1.position.set(.42, .56, .42); E.groups.gComb.add(g1);
    const g2 = mk(.9, .55); g2.position.set(.42, -.05, .70); E.groups.gComb.add(g2);
    const g3 = mk(2.4, .0); g3.position.set(4.6, .2, .4); E.groups.gAB.add(g3);
    fx.glows = [g1, g2]; fx.abGlow = g3;
  }
  fx.plumeCore = plume('#ff7a2e', .6); fx.plumeBy = plume('#5aa8ff', .10);
  /* reheat flame in the pipe, ram flame, scram sheet */
  const cone = (len, r0, r1, peak) => {
    const prof = []; for (let i = 0; i <= 10; i++) { const t = i / 10; prof.push(new T3.Vector2(lerp(r0, r1, Math.sqrt(t)) * (i === 10 ? .4 : 1), len * t)); }
    const g = new T3.LatheGeometry(prof, 40); g.rotateZ(-Math.PI / 2);
    return new T3.Mesh(g, flameMat(len, peak));
  };
  fx.abFlame = cone(2.6, .9, 1.05, 1.0); fx.abFlame.position.set(4.0, 0, 0); E.groups.gAB.add(fx.abFlame);
  fx.ramFlame = cone(1.4, .7, .95, 1.0); fx.ramFlame.position.set(1.32, 0, 0); E.groups.gRam.add(fx.ramFlame);
  fx.scramFlame = cone(2.4, .78, .95, .7); fx.scramFlame.position.set(-.6, 0, 0); E.groups.gRam.add(fx.scramFlame);
  [fx.abFlame, fx.ramFlame, fx.scramFlame].forEach(m => { m.renderOrder = 4; m.frustumCulled = false; });
  /* shock diamonds */
  {
    const g = new T3.SphereGeometry(1, 20, 12);
    const m = new T3.ShaderMaterial({ uniforms: { uA: { value: 1 } },
      vertexShader: `varying vec3 vN;varying vec3 vV;void main(){vec4 mv=modelViewMatrix*instanceMatrix*vec4(position,1.0);vN=normalize(normalMatrix*mat3(instanceMatrix)*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
      fragmentShader: `uniform float uA;varying vec3 vN;varying vec3 vV;void main(){float fr=pow(abs(dot(normalize(vN),normalize(vV))),2.0);float a=fr*0.9*uA;gl_FragColor=vec4(vec3(1.0,0.93,0.82)*a,a);
 #include <tonemapping_fragment>
 #include <encodings_fragment>
}`, transparent: true, depthWrite: false, blending: T3.AdditiveBlending });
    const im = new T3.InstancedMesh(g, m, 5); im.frustumCulled = false; im.renderOrder = 4; im.name = 'diamonds'; E.root.add(im); fx.diamonds = im;
  }
  /* shock cone (ramjet, scramjet) */
  {
    const g = new T3.ConeGeometry(1, 1, 48, 1, true); g.rotateZ(Math.PI / 2); g.translate(.5, 0, 0);
    const m = new T3.MeshBasicMaterial({ color: col('#8fd0ff'), transparent: true, opacity: .14, blending: T3.AdditiveBlending, depthWrite: false, side: T3.DoubleSide });
    const mesh = new T3.Mesh(g, m); mesh.renderOrder = 3; mesh.name = 'shockCone'; mesh.frustumCulled = false; E.root.add(mesh); fx.shock = mesh;
  }
  /* shock pattern (round 3, P2-4), drawn like a schlieren photograph: glowing lines in the open section plane
     (phi 3 degrees, just inside the cut), for the spike's cone shock and every internal shock. Rewritten from shockLayout() when s or Mach change. */
  {
    const NL = 7, idx = [];
    for (let l = 0; l < NL; l++) { const a = l * 6; idx.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 1, a + 4, a + 2, a + 2, a + 4, a + 5); }
    const g = new T3.BufferGeometry();
    const dyn = (n, k) => { const b = new T3.BufferAttribute(new Float32Array(n * k), k); b.setUsage(T3.DynamicDrawUsage); return b; };
    g.setAttribute('position', dyn(NL * 6, 3)); g.setAttribute('aA', dyn(NL * 6, 1)); g.setAttribute('aS', dyn(NL * 6, 1)); g.setAttribute('aK', dyn(NL * 6, 1)); g.setIndex(idx);
    const m = new T3.ShaderMaterial({ uniforms: { uA: { value: 1 } },
      vertexShader: `attribute float aA;attribute float aS;attribute float aK;varying float vA;varying float vS;varying float vK;void main(){vA=aA;vS=aS;vK=aK;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
      fragmentShader: `uniform float uA;varying float vA;varying float vS;varying float vK;void main(){float s=abs(vS);float core=1.0-smoothstep(0.12,0.34,s);float halo=pow(1.0-s,2.0);
 float a=clamp(vA*uA*(0.95*core+0.6*halo),0.0,1.0);vec3 c=mix(vec3(0.05,0.36,1.0),mix(vec3(0.42,0.80,1.0),vec3(1.0),vK),core);gl_FragColor=vec4(c,a);
 #include <tonemapping_fragment>
 #include <encodings_fragment>
}`, transparent: true, depthWrite: false, side: T3.DoubleSide });
    const mesh = new T3.Mesh(g, m); mesh.renderOrder = 6; mesh.name = 'shockTrain'; mesh.frustumCulled = false; mesh.visible = false; E.root.add(mesh);
    fx.shockTrain = mesh; mesh.userData = { NL, key: null };
  }
  /* point lights */
  fx.lights = [];
}
function flameMat(len, peak) {
  return new T3.ShaderMaterial({
    uniforms: { uTime: U.time, uGlow: U.glow, uLen: { value: len }, uA: { value: peak || 1 } },
    vertexShader: `uniform float uLen;varying float vL;varying vec3 vN;varying vec3 vV;void main(){vL=position.x/uLen;
 vec4 wp=vec4(position,1.0);
 #ifdef USE_INSTANCING
 wp=instanceMatrix*wp; vec3 nn=mat3(instanceMatrix)*normal;
 #else
 vec3 nn=normal;
 #endif
 vec4 mv=modelViewMatrix*wp;vN=normalize(normalMatrix*nn);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform float uTime;uniform float uGlow;uniform float uA;varying float vL;varying vec3 vN;varying vec3 vV;
float h(float n){return fract(sin(n)*43758.5453);}
float vn(float x){float i=floor(x),f=fract(x);return mix(h(i),h(i+1.0),f*f*(3.0-2.0*f));}
void main(){float fr=abs(dot(normalize(vN),normalize(vV)));
 float fl=0.75+0.25*vn(uTime*3.1+vL*4.0)+0.1*vn(uTime*7.3);
 vec3 core=vec3(1.0,0.8796,0.6724),mid=vec3(1.0,0.195,0.024);
 vec3 c=mix(mid,core,pow(fr,2.0)*(1.0-vL*0.7));
 float a=pow(fr,1.5)*(1.0-smoothstep(0.55,1.0,vL))*smoothstep(0.0,0.08,vL)*fl*uA;
 gl_FragColor=vec4(c*a*2.5*uGlow,a);
 #include <tonemapping_fragment>
 #include <encodings_fragment>
}`,
    transparent: true, depthWrite: false, blending: T3.AdditiveBlending
  });
}

/* ---------- the morph update (pipeline of §5.3) ---------- */
const M4a = { m: null, r: null, t: null, s: null, t2: null };
function morphUpdate(s, M, force) {
  const st = S;
  const key = s.toFixed(4) + '|' + (st.heat ? 1 : 0) + '|' + APP_RH.k.toFixed(3) + '|' + (M || 0).toFixed(2);
  if (!force && key === E.key) return 0;
  const t0 = now();
  const sChanged = force || Math.abs(s - E.sLast) > 1e-6 || E.rhLast !== APP_RH.k;
  E.key = key;
  profileAt(s);
  if (sChanged) {
    for (const B of E.batches) { for (const sh of B.list) updateShell(B, sh, s); flushBatch(B); }
    updateRows(s);
  }
  updateHero(s, M);
  if (sChanged) { updateGearPlace(s); updateExtras(s); updateFlanges(s); }
  E.sLast = s; E.rhLast = APP_RH.k;
  const dt = now() - t0; E.morphMs = dt; return dt;
}
function updateRows(s) {
  if (!M4a.m) { M4a.m = new T3.Matrix4(); M4a.r = new T3.Matrix4(); M4a.t = new T3.Matrix4(); M4a.s = new T3.Matrix4(); }
  const { m, r: R, t: Tm, s: Sm } = M4a;
  for (const im of E.rows) {
    let any = false;
    const inst = im.userData.inst; let lastRow = null, q = null, p = 0, x = 0;
    for (let i = 0; i < inst.length; i++) {
      const o = inst[i];
      if (o.r !== lastRow) { lastRow = o.r; p = presRow(RP[o.r.pres], s); q = o.r.ogv ? ogvRadii() : rowRadii(o.r, s); x = q.x != null ? q.x : o.r.x; if (o.r.spike && s >= 7) { o.r.chordNow = lerp(.5, .4, clamp(s - 7, 0, 1)); } }
      if (p < .02 || !(q.tip > q.hub)) { m.makeScale(0, 0, 0); im.setMatrixAt(i, m); continue; }
      any = true;
      const ch = (o.r.chordNow || o.r.chord) * p, ht = (q.tip - q.hub) * p;
      R.makeRotationX(o.phi * DEG); Tm.makeTranslation(x, q.hub, 0); Sm.makeScale(ch, ht, ch);
      m.copy(R).multiply(Tm).multiply(Sm); im.setMatrixAt(i, m);
    }
    im.instanceMatrix.needsUpdate = true; im.visible = any; im.userData.any = any;
  }
}
const HCOL = { ti: [.30, .32, .35], le: [.035, .038, .045], comp: [.023, .027, .034], tip: [.815, .791, .745] };
function updateHero(s, M) {
  const im = E.hero; if (!im) return;
  const H = heroAt(s, M);
  const hk = [s.toFixed(4), (H.stag[0]).toFixed(3)].join('|');
  if (im.userData.hk !== hk) {
    im.userData.hk = hk;
    const wrap = clamp((2.6 - H.tip) / .4, 0, 1);
    const L = loftBlade(heroParams(H), E.tier.hJ, E.tier.hn, { wrap, x: H.x });
    const g = im.geometry, pa = g.attributes.position.array;
    for (let i = 0; i < L.pos.length; i++) pa[i] = L.pos[i];
    g.attributes.position.needsUpdate = true; g.computeVertexNormals();
    const ca = g.attributes.color.array, lead = im.userData.lead, sp = im.userData.span, c = H.comp;
    for (let v = 0; v < lead.length; v++) {
      const met = lead[v] ? HCOL.le : HCOL.ti, cmp = sp[v] > .93 ? HCOL.tip : HCOL.comp;
      for (let k = 0; k < 3; k++) ca[v * 3 + k] = lerp(met[k], cmp[k], c);
    }
    g.attributes.color.needsUpdate = true; g.computeBoundingSphere();
    im.material.metalness = lerp(1, .2, c); im.material.roughness = lerp(.34, .5, c);
  }
  const n = H.scale > .01 ? H.n : 0; im.count = n; im.visible = n > 0;
  if (n) {
    const m = M4a.m || new T3.Matrix4(), R = new T3.Matrix4(), T1 = new T3.Matrix4(), Sc = new T3.Matrix4(), T2 = new T3.Matrix4();
    for (let i = 0; i < n; i++) {
      R.makeRotationX(2 * Math.PI * i / n); T1.makeTranslation(H.x, H.hub, 0); Sc.makeScale(H.scale, H.scale, H.scale); T2.makeTranslation(-H.x, -H.hub, 0);
      m.copy(R).multiply(T1).multiply(Sc).multiply(T2); im.setMatrixAt(i, m);
    }
    im.instanceMatrix.needsUpdate = true;
  }
  E.heroNow = { n: H.n, tip: H.tip * H.scale, hub: H.hub, x: H.x, scale: H.scale, comp: H.comp, stag: H.stag.slice() };
  /* open-fan vanes */
  const pv = presRow(RP.ofv, s);
  if (E.ofv) {
    const m = new T3.Matrix4(), Sc = new T3.Matrix4(), T1 = new T3.Matrix4(), T2 = new T3.Matrix4();
    for (let i = 0; i < 10; i++) { m.makeRotationX(2 * Math.PI * (i + .5) / 10); T1.makeTranslation(-2.45, 1.14, 0); Sc.makeScale(pv, pv, pv); T2.makeTranslation(2.45, -1.14, 0); m.multiply(T1).multiply(Sc).multiply(T2); E.ofv.setMatrixAt(i, m); }
    E.ofv.instanceMatrix.needsUpdate = true; E.ofv.visible = pv > .02;
  }
}
function updateGearPlace(s) {
  const g = gearAt(s), G = E.groups.gGear;
  G.userData.static.visible = g.pres > .01;
  const xc = (g.x0 + g.x1) / 2;
  [E.gear.sun, E.gear.ring, E.gear.carrier].concat(E.gear.stars).forEach(m => { m.visible = g.pres > .01; m.scale.setScalar(g.scale * Math.max(.001, g.pres)); });
  E.gear.sun.position.x = xc; E.gear.ring.position.x = xc; E.gear.carrier.position.x = xc + .1 * g.scale;
  E.gear.stars.forEach(m => { m.position.set(xc, GEAR.orbit * g.scale * Math.cos(m.userData.a), GEAR.orbit * g.scale * Math.sin(m.userData.a)); });
  E.gearNow = g;
}
function updateExtras(s) {
  const fx = E.fx, ab = 1 - clamp((Math.abs(s - 5) - .15) / .4, 0, 1);
  fx.abHolders.visible = ab > .05; fx.abHolders.scale.setScalar(1);
  const ram = presKeys(KH('7'), s), scr = presKeys(KH('8'), s);
  fx.ramHolders.visible = ram > .5; fx.scramDots.visible = scr > .5;
  placeJets(s, ram, scr);
  const L = E.loads, k0 = s < .5;
  ['rotor', 'generator', 'ship'].forEach(k => { L[k].visible = k0 && S.load === k; });
}

/* fuel jets (round 3): K7, three per spray bar; K8, three on each strut's trailing edge plus the twelve wall injectors angled into the stream */
function placeJets(s, ram, scr) {
  const fx = E.fx, J = fx.jets; if (!J) return;
  const key = (ram > .5 ? 'r' : scr > .5 ? 's' + s.toFixed(3) : '-');
  if (fx.jetKey === key) return; fx.jetKey = key;
  const M4 = new T3.Matrix4(), R4 = new T3.Matrix4(), S4 = new T3.Matrix4(); let n = 0;
  const put = (x, r, a, tilt, sc) => { M4.makeRotationX(a).multiply(S4.makeTranslation(x, r, 0)).multiply(R4.makeRotationZ(tilt || 0)).multiply(new T3.Matrix4().makeScale(sc || 1, 1, 1)); J.setMatrixAt(n++, M4); };
  if (ram > .5) { for (let i = 0; i < 12; i++) [.3, .56, .82].forEach(r => put(.53, r, 2 * Math.PI * i / 12 + .26, 0, 1)); }
  else if (scr > .5) {
    const x = lerp(-2.70, -0.60, clamp(s - 7, 0, 1)) + .2, hub = innerAt(x), tip = radiusAt('coreOuter', x);
    for (let i = 0; i < 4; i++) [.25, .5, .75].forEach(f => put(x, lerp(hub, tip, f), (45 + 90 * i) * DEG, 0, 1.3));
    for (let i = 0; i < 12; i++) put(-.80, .84, 2 * Math.PI * i / 12, -.5, .7);
  }
  J.count = n; J.instanceMatrix.needsUpdate = true;
}
function updateShockTrain(L, extLen) {
  const m = E.fx.shockTrain; if (!m) return;
  const U2 = m.userData, legs = L ? [[L.tipX, 0, L.tipX + extLen, extLen * Math.tan(L.th), .75, 'e']].concat(L.legs) : [];
  m.visible = legs.length > 0 && !S.swap;
  const key = legs.map(l => l.map(v => typeof v === 'number' ? v.toFixed(3) : v).join(',')).join(';');
  if (!m.visible || key === U2.key) return; U2.key = key;
  const g = m.geometry, pos = g.attributes.position.array, aA = g.attributes.aA.array, aS = g.attributes.aS.array, aK = g.attributes.aK.array;
  const ph = 3 * DEG, c = Math.cos(ph), sn = Math.sin(ph);
  for (let l = 0; l < U2.NL; l++) {
    const q = legs[l], w = q && q[5] === 'n' ? .075 : .06;
    const dx = q ? q[2] - q[0] : 1, dr = q ? q[3] - q[1] : 0, ln = Math.hypot(dx, dr) || 1, nx = -dr / ln, nr = dx / ln;
    for (let e = 0; e < 2; e++) for (let k = 0; k < 3; k++) {
      const v = l * 6 + e * 3 + k, sd = k - 1, x = q ? q[e ? 2 : 0] + sd * w * nx : 0, r = q ? Math.max(0, q[e ? 3 : 1] + sd * w * nr) : 0;
      pos[v * 3] = x; pos[v * 3 + 1] = r * c; pos[v * 3 + 2] = r * sn;
      aA[v] = q ? q[4] : 0; aS[v] = sd; aK[v] = q && q[5] === 'n' ? 1 : 0;
    }
  }
  ['position', 'aA', 'aS', 'aK'].forEach(k => { g.attributes[k].needsUpdate = true; });
}
/* ---------- per-frame: spin, effects, heat ---------- */
const SPIN = {
  LP: s => { const r = [1.3, 1.3, 1.1, 1.1, .55, .8, 1.4, 0, 0]; const [i, t] = keyPair(s); return lerp(r[i], r[i + 1], t); },
  HP: s => s >= 5 ? lerp(1.7, 1.4, clamp(s - 5, 0, 1)) : 1.7
};
function frameEngine(dt, t, perf) {
  if (!E.built) return;
  const s = S.s, still = STILL || S.reducedMotion;
  const th = 1, k = .22 + .78 * th;
  const H = E.heroNow || { n: 0 };
  const rates = { LP: SPIN.LP(s), HP: SPIN.HP(s), FAN: H.n ? heroAt(s, S.mach).rate : SPIN.LP(s) };
  if (S.spools && S.lesson != null && PATH[S.lesson] === 'a11' && S.step === 2) rates.IP = 1.0;
  ['LP', 'HP', 'FAN'].forEach(sp => {
    if (still) E.ang[sp] = sp === 'FAN' ? .21 : sp === 'LP' ? .4 : .7;
    else E.ang[sp] += 2 * Math.PI * rates[sp] * k * dt;
    (E.spin[sp] || []).forEach(n => { n.rotation.x = E.ang[sp]; });
  });
  /* gearbox motion */
  if (E.gear && E.gearNow && E.gearNow.pres > .01) {
    const a = E.ang.LP; E.gear.sun.rotation.x = a; E.gear.ring.rotation.x = a * (.13 / .40); E.gear.stars.forEach(m => { m.rotation.x = -a * (.13 / .135); });
  }
  if (E.loads) { const la = still ? .3 : (E.ang.LOAD += dt * 2 * Math.PI * .1); E.loads.rotorHead.rotation.y = la; E.loads.shipProp.rotation.x = la * .8; }
  /* effects */
  const fx = E.fx, p = perf;
  const thrust = p && p.Fs > 0, M = S.mach;
  const ab = 1 - clamp((Math.abs(s - 5) - .15) / .4, 0, 1);
  const rh = APP_RH.k * ab;
  const turbo = s <= 6.6;
  const combP = presKeys(KH('0-6'), s);
  fx.flame.visible = combP > .05 && (thrust || s < .5);
  {
    let vf = 1; const cp = SC.cam && SC.cam.position; if (cp) { const ph = Math.atan2(cp.z, cp.y) / DEG; vf = ph >= -10 && ph <= 115 ? 1 : clamp(1 - (Math.min(Math.abs(ph + 10), Math.abs(ph - 115)) / 40), 0, 1); }
    const gk = (fx.flame.visible ? combP : 0) * vf * (1 - U.spools.value) * (1 - .6 * U.heat.value) * (S.swap ? 0 : 1);
    fx.glows.forEach(g => { g.material.opacity = g.userData.base * gk * (still ? 1 : .92 + .08 * Math.sin(t * 9 + g.position.z * 5)); g.visible = gk > .01; });
    fx.abGlow.material.opacity = .9 * rh * (S.swap ? 0 : 1); fx.abGlow.visible = rh > .02;
  }
  /* plume */
  const ex = P.L.coreOuter[P.L.coreOuter.length - 1];
  const exR = s >= 4.6 && s <= 5.4 && ab > .05 ? lerp(ex[1], lerp(.8, 1.1, APP_RH.k), ab) : ex[1];
  const exX = ab > .05 ? lerp(ex[0], 6.85, ab) : ex[0];
  const VjC = p ? p.Vj : 0;
  let len = s < .5 ? .6 : .9 + 1.6 * clamp(VjC / 1100, 0, 1.3);
  if (rh > .01) len *= lerp(1, 1.6, rh);
  len = Math.min(len, 3.0);
  const pc = fx.plumeCore;
  pc.visible = (thrust || s < .5) && !S.swap;
  pc.position.set(exX, 0, 0); pc.scale.set(len, exR * .9, exR * .9);
  const tj = p ? (p.Tcore || p.Tjet) - 273 : 300;
  const pcc = rampRGB(tOfT(rh > .01 ? 2000 : tj)); pc.material.uniforms.uC.value.setRGB(pcc[0] / 255, pcc[1] / 255, pcc[2] / 255).convertSRGBToLinear();
  pc.material.uniforms.uA.value = s < .5 ? .08 : lerp(.42, .7, rh);
  const by = fx.plumeBy, byP = s >= 2.6 && s <= 5.6 ? 1 : 0;
  by.visible = byP > 0 && thrust && !S.swap;
  if (by.visible) { const bx = P.L.fanCaseIn[P.L.fanCaseIn.length - 1]; by.position.set(bx[0], 0, 0); by.scale.set(lerp(1.6, 2.6, clamp(VjC / 1100, 0, 1)), bx[1], bx[1]); }
  /* afterburner */
  fx.abFlame.visible = rh > .02 && !S.swap; fx.abFlame.material.uniforms.uA.value = rh;
  fx.abHolderMat.emissiveIntensity = rh * 1.2;
  const dm = fx.diamonds; dm.visible = rh > .5 && M >= .8 && !S.swap;
  if (dm.visible) {
    const re = lerp(.80, 1.10, APP_RH.k), m4 = new T3.Matrix4();
    for (let i = 0; i < 5; i++) { const x = 6.85 + .9 * 2 * re * (i + .6), r = re * (.42 - i * .05); m4.makeTranslation(x, 0, 0).multiply(new T3.Matrix4().makeScale(r * .9, r * .55, r * .55)); dm.setMatrixAt(i, m4); }
    dm.instanceMatrix.needsUpdate = true; dm.material.uniforms.uA.value = .5 + (still ? 0 : .08 * Math.sin(t * 20));
  }
  /* ram and scram */
  const ramP = presKeys(KH('7'), s), scrP = presKeys(KH('8'), s);
  fx.ramFlame.visible = ramP > .5 && thrust && !S.swap; fx.scramFlame.visible = scrP > .5 && thrust && !S.swap;
  E.mats.ram.emissiveIntensity = thrust && (ramP > .5) ? .6 : 0;
  const sh = fx.shock;
  sh.visible = (ramP > .3 || scrP > .3) && M >= 1.1 && !S.swap;
  if (sh.visible) {
    const tipX = P.L.spinner[0][0], lipX = P.L.lip[0][0];
    const dlt = lerp(10.1, 6.1, clamp(s - 7, 0, 1)) * DEG, th2 = Math.asin(1 / M) + dlt;
    const L2 = lipX + .3 - tipX;
    sh.position.set(tipX, 0, 0); sh.scale.set(L2, L2 * Math.tan(th2), L2 * Math.tan(th2));
  }
  updateShockTrain(sh.visible ? shockLayout(s, M) : null, sh.scale.x);
  /* fuel jets: K7 spray bars and K8 struts, only while fuel burns */
  fx.jets.visible = thrust && !S.swap && (ramP > .5 || scrP > .5) && fx.jets.count > 0;
  if (fx.jets.visible) fx.jets.material.opacity = still ? .8 : .7 + .15 * Math.sin(t * 23);
  /* materials: heat and spools */
  U.heat.value = lerp(U.heat.value, S.heat ? 1 : 0, still ? 1 : clamp(dt * 6, 0, 1));
  U.spools.value = lerp(U.spools.value, S.spools ? 1 : 0, still ? 1 : clamp(dt * 5, 0, 1));
  U.time.value = still ? 7.3 : t / 1000;
  const hv = U.heat.value, sv = U.spools.value;
  E.misc.forEach(m => {
    if (!m.userData.base) return;
    const kk = m.userData.key;
    const Tm = m.userData.heatT != null ? m.userData.heatT : kk === 'nickel' || kk === 'nickelT' ? 1000 : kk === 'ti' ? 200 : kk === 'composite' ? 30 : 400;
    if (!m.userData.hc) m.userData.hc = heatHex(Tm);
    m.color.copy(m.userData.base).lerp(m.userData.hc, hv * .72);

  });
  /* rotor tint under spools; stators fade */
  E.batches.forEach(batchVis);
  E.rows.forEach(im => {
    if (!im.userData.rotor) { const op = 1 - sv; im.visible = im.userData.any && op > .02; }
  });
  [E.mats.bladeS, E.mats.strut].forEach(m => { m.transparent = sv > .001; m.opacity = 1 - sv; m.depthWrite = sv < .5; });
  if (E.ofv) E.ofv.visible = E.ofv.visible && sv < .98;
  if (sv > .01) {
    E.rows.forEach(im => { if (im.userData.rotor) { const sp = im.parent && im.parent.userData.spool; const c = sp === 'HP' ? '#ffb14a' : '#7fb2ff'; im.material.color.lerp(col(c), sv * .7); } });
  }
  /* ribbons */
  updateRibbons(p, rh);
}
/* ribbons: re-laid on morph; streams by bypass ratio */
function ribbonKey(p) { return [S.s.toFixed(3), p ? Math.round(p.Vj / 10) : 0, S.mach.toFixed(2), APP_RH.k.toFixed(2), S.load].join('|'); }
function coreTemps(p, s) {
  const ram = s > 6.5;
  const T3c = p ? p.T3 - 273 : 600, T4c = ram ? 2000 : 1600, Tc = p ? (p.Tcore || p.Tjet) - 273 : 600;
  return { T3c, T4c, Tc };
}
function tempCore(x, s, C) {
  if (s > 6.5) {
    const xi = -1.9; if (x < -3.3) return 15; if (x < xi) return lerp(15, C.T3c, (x + 3.3) / 1.4); if (x < 2.0) return lerp(C.T3c, C.T4c, clamp((x - xi) / 3.0, 0, 1)); return lerp(C.T4c, C.Tc, clamp((x - 2) / 2, 0, 1));
  }
  if (x <= -3.8) return 15; if (x <= -3.0) return lerp(15, 50, (x + 3.8) / .8); if (x <= -.15) return lerp(50, C.T3c, (x + 3) / 2.85);
  if (x <= .6) return lerp(C.T3c, 1600, (x + .15) / .75); if (x <= 2.7) return lerp(1600, Math.max(C.Tc, 300), (x - .6) / 2.1); return lerp(C.Tc, C.Tc * .85, clamp((x - 2.7) / 3, 0, 1));
}
function updateRibbons(p, rh) {
  const fx = E.fx, mesh = fx.ribbons; if (!mesh) return;
  const key = ribbonKey(p);
  if (S.swap) { mesh.visible = false; return; }
  const noFlow = S.s > 6.5 && S.mach < .05;
  mesh.visible = !noFlow;
  if (key === RIB.key || noFlow) return;
  RIB.key = key;
  const g = mesh.geometry, pos = g.attributes.position.array, aT = g.attributes.aT.array, aSp = g.attributes.aSp.array, aOn = g.attributes.aOn.array;
  const s = S.s, NR = RIB.n, NP = RIB.NP;
  const beta = p ? Math.min(p.beta || 0, 14) : betaAt(s);
  let nBy = Math.round(NR * .85 * beta / (1 + beta)); nBy = Math.min(nBy, NR - 8);
  const b = boundsAt(s, { long: rh > .01 || ab5(s) > .5 });
  const x0 = b.xmin - 1.3, x1 = b.xmax + 2.2;
  const V0 = p ? p.V0 : 0, Vj = p ? p.Vj : 300;
  const vv = V => .35 + 1.65 * clamp(V / 1100, 0, 1);
  const spC = vv((V0 + Vj) / 2 + 150), spB = vv((V0 + Vj) / 2);
  const C = coreTemps(p, s);
  const nac = nacelleFade(s), H = E.heroNow || { tip: 0, hub: .5, x: -3.5 };
  const co = P.L.coreOuter, cx0 = co[0][0], cx1 = co[co.length - 1][0];
  const fc = P.L.fanCaseIn, fx0 = fc[0][0], fx1 = fc[fc.length - 1][0];
  const cc = P.L.coreCowlOut, ccx1 = cc[cc.length - 1][0];
  const by5 = s > 5.75 ? 0 : 1;
  const tBy = tOfT(50), ab = ab5(s);
  /* shock kinks (round 3): ahead of the lip a core streamline runs straight until it meets the spike's cone shock, then turns to follow the spike;
     its colour steps up at every shock it crosses */
  const SL = s > 6.5 && S.mach >= 1.1 ? shockLayout(s, S.mach) : null;
  const spk = P.L.spinner, spSl = (spk[spk.length - 1][1] - spk[0][1]) / Math.max(.1, spk[spk.length - 1][0] - spk[0][0]);
  for (let i = 0; i < NR; i++) {
    const R = RIB.meta[i], core = i >= nBy, f = .15 + .7 * R.f;
    const phi0 = R.open ? (core ? lerp(8, 98, R.ph) : lerp(8, 140, R.ph)) : lerp(core ? 110 : 155, 355, R.ph);
    const on = (p && (p.Fs > 0 || s < .5)) || V0 > 30 ? 1 : 0;
    let rPrev = null, kink = null;
    if (SL && core) {
      const xc = cx0 + .02, rl = lerp(innerAt(xc), radiusAt('coreOuter', xc), f), ts = spSl * (1 - .45 * f), tth = Math.tan(SL.th);
      if (tth - ts > .03) { const xk = (rl - xc * ts + SL.tipX * tth) / (tth - ts); kink = { xc, rl, ts, xk, rInf: (xk - SL.tipX) * tth }; }
      const span = C.T3c - 15, st = [[kink ? kink.xk : -99, .32]];
      SL.legs.forEach((q, j) => { const u = q[5] === 'n' ? 0 : (q[3] < q[1] ? 1 - f : f); st.push([q[0] + u * (q[2] - q[0]), q[5] === 'n' ? 1 : SL.ram ? .32 + .16 * (j + 1) : .35 + .1 * (j + 1)]); });
      kink = Object.assign(kink || {}, { st: st.map(z => [z[0], 15 + span * z[1]]), xl: Math.max(...st.map(z => z[0])) });
    }
    for (let k = 0; k < NP; k++) {
      const x = lerp(x0, x1, k / (NP - 1));
      let r, T;
      if (core) {
        const xa = clamp(x, cx0 + .02, cx1 - .001);
        const ri = innerAt(xa), ro = radiusAt('coreOuter', xa);
        r = lerp(ri, ro, f);
        if (x < cx0) r = lerp(ri, ro, f) * (1 + .06 * (cx0 - x));
        if (x > cx1) { const re = radiusAt('coreOuter', cx1), ri2 = s < 6.5 ? 0 : 0; r = lerp(ri2, re * (ab > .3 ? lerp(1, 1.0, ab) : 1), f) * (1 - .1 * clamp((x - cx1) / 3, 0, 1)); if (ab > .3 && x < 6.85) r = lerp(r, lerp(.2, 1.1, f), ab); }
        T = tempCore(x, s, C);
        if (kink) {
          if (kink.xk != null && x < kink.xc) r = Math.max(x < kink.xk ? kink.rInf : kink.rl - (kink.xc - x) * kink.ts, innerAt(x) + .02);
          let Ts = 15; kink.st.forEach(z => { if (x >= z[0]) Ts = Math.max(Ts, z[1]); });
          T = x < kink.xl ? Ts : Math.max(T, Ts);
        }
        if (rh > .01 && x > 3.9) T = lerp(T, 2000, rh * clamp((x - 3.9) / 1.2, 0, 1));
      } else {
        /* ducted path */
        let rd;
        const xa = clamp(x, fx0, fx1);
        const lo = radiusAt('coreCowlOut', Math.max(xa, cc[0][0])), hi = radiusAt('fanCaseIn', xa);
        if (x < fx0) rd = lerp(.75, radiusAt('fanCaseIn', fx0) * .95, f);
        else if (x <= fx1) rd = lerp(x < cc[0][0] ? radiusAt('fanHub', Math.min(x, P.L.fanHub[1][0])) : lo, hi, f);
        else { const lo2 = x < ccx1 ? radiusAt('coreCowlOut', x) : radiusAt('coreCowlOut', ccx1); rd = lo2 + (radiusAt('fanCaseIn', fx1) - radiusAt('coreCowlOut', fx1)) * f; }
        /* open path (propeller slipstream) */
        const hub = Math.max(H.hub, .6), tip = Math.max(H.tip, hub + .2);
        let ro = lerp(hub, tip * .96, f);
        if (x > H.x) ro = Math.max(ro * (1 - .12 * clamp((x - H.x) / 1.2, 0, 1)), radiusAt('coreCowlOut', Math.min(x, ccx1)) + .06);
        r = lerp(ro, rd, nac);
        T = x < -3.5 ? 15 : 15 + 35 * nac;
        if (!by5) r = lerp(radiusAt('coreOuter', clamp(x, cx0, cx1)), r, 0);
      }
      if (rPrev != null && Math.abs(r - rPrev) > .5) r = rPrev + Math.sign(r - rPrev) * .5;
      rPrev = r;
      let ph = phi0; if (core) ph += 10 * clamp((x + 2.98) / 2.83, 0, 1) + 10 * clamp((x - 1) / 1.7, 0, 1);
      const pr = ph * DEG, cy = Math.cos(pr), sz = Math.sin(pr), w = R.w * (core ? .8 : 1.2) / 2;
      const v = (i * NP + k) * 2;
      /* ribbon width lies along phi (tangent) */
      pos[v * 3] = x; pos[v * 3 + 1] = r * cy - w * sz; pos[v * 3 + 2] = r * sz + w * cy;
      pos[v * 3 + 3] = x; pos[v * 3 + 4] = r * cy + w * sz; pos[v * 3 + 5] = r * sz - w * cy;
      const tt = core ? tOfT(T) : tBy;
      aT[v] = aT[v + 1] = tt; aSp[v] = aSp[v + 1] = core ? spC : spB; aOn[v] = aOn[v + 1] = on;
    }
  }
  g.attributes.position.needsUpdate = true; g.attributes.aT.needsUpdate = true; g.attributes.aSp.needsUpdate = true; g.attributes.aOn.needsUpdate = true;
  RIB.nBy = nBy;
}
const ab5 = s => 1 - clamp((Math.abs(s - 5) - .15) / .4, 0, 1);

/* ---------- explode (§5.13) ---------- */
const EXPL = { k: 0, target: 0, t0: 0, from: 0 };
function explodeOffsets(s) {
  const H = heroAt(s, 0), tip = Math.max(H.tip * H.scale, 1.0), bd = boundsAt(s), L = bd.xmax - bd.xmin;
  const g = clamp(.14 * L, .95, 1.45), fan = -g - .5 - tip * .45;
  const o = { gFan: fan, gGear: fan, gNacelle: 0, gCowls: g * 1.5, gBooster: 0, gHPC: g, gComb: 2 * g, gHPT: 3 * g, gLPT: 4 * g, gNozzle: 5 * g, gShaft: 1.5 * g, gAB: 6 * g, gNoz2: 7 * g, gLoad: fan - 2.0, gRam: 0, g };
  if (s > 6.5) { const k = clamp((s - 6.5) / .5, 0, 1); o.gComb = lerp(o.gComb, 1.8, k); o.gNozzle = lerp(o.gNozzle, 3.6, k); o.gFan = lerp(o.gFan, -2.4, k); o.gRam = lerp(0, 1.8, k); }
  return o;
}
/* casings lift off the train: nacelle up, core cowl down (y offsets, scene units) */
function explodeLift(s) { const bd = boundsAt(s); return { gNacelle: s < 5.8 ? bd.R * .78 + .7 : 0, gCowls: s < 6.5 ? -(bd.R * .5 + 1.9) : 0 }; }
function applyExplode(k) {
  const o = explodeOffsets(S.s), ly = explodeLift(S.s);
  GROUPS.forEach(g => { E.groups[g].position.x = (o[g] || 0) * k; E.groups[g].position.y = (ly[g] || 0) * k; });
  if (E.fx.ribbons) E.fx.ribbons.visible = E.fx.ribbons.visible && k < .05;
  ['plumeCore', 'plumeBy', 'diamonds', 'shock', 'shockTrain'].forEach(n => { const m = E.fx[n]; if (m && k > .05) m.visible = false; });
}

/* ---------- Whittle W.1 swap model (§5.11), built on first use ---------- */
function buildWhittle() {
  if (E.whittle) return E.whittle;
  /* round 2 (P1-3): double-sided impeller with curved vanes, scroll and ten delivery pipes running back to
     ten reverse-flow cans, elbows turning the gas forward again into a single-stage turbine, then the jet pipe.
     The cut wedge (0..105 degrees, the same as the main engine) shows the inside of three cans and the casing. */
  const G = new T3.Group(); G.name = 'whittle';
  const alu = stdMat('alu'), steel = stdMat('steel'), dark = stdMat('dark'), ti = stdMat('ti');
  const nick = stdMat('nickel', { emissive: col('#ff3d00'), emissiveIntensity: .35 }), nickD = stdMat('nickel', { side: T3.DoubleSide });
  const cutM = stdMat('red', { side: T3.DoubleSide }), coldM = stdMat('cold', { side: T3.DoubleSide });
  const liner = stdMat('liner', { emissive: col('#ff5a1f'), emissiveIntensity: 2.4 });
  const CUT = 105 * DEG, P = (x, r, a) => new T3.Vector3(x, r * Math.cos(a), r * Math.sin(a));
  const lathe = (pts, mat, p0, p1, seg) => { const g = new T3.LatheGeometry(pts.map(p => new T3.Vector2(p[1], p[0])), seg || 72, p0 || 0, p1 || Math.PI * 2); g.rotateZ(-Math.PI / 2); g.rotateX(Math.PI / 2); return new T3.Mesh(g, mat); };
  const cutLathe = (pts, outer) => { G.add(lathe(pts, outer, Math.PI + CUT, 2 * Math.PI - CUT)); };   // lathe angle phi lands at P angle phi + 180 degrees
  /* impeller: one disc, vanes on both faces */
  G.add(lathe([[-.98, .05], [-.98, .26], [-.86, .5], [-.7, .96], [-.5, .96], [-.34, .5], [-.22, .26], [-.22, .05]], alu));
  const vane = (side) => {   // a curved blade: radial from 0.26 to 0.95, height falling with radius, inducer curl at the eye
    const nr = 14, pos = [], idx = [];
    for (let i = 0; i <= nr; i++) {
      const u = i / nr, r = .26 + .69 * u, h = .3 - .2 * u, th = .55 * Math.pow(1 - u, 2.2), xf = -.6 + side * (.1 + .24 * (1 - u) * (1 - u) * 0 + .02);
      const x0 = -.6 + side * (.11 + .25 * Math.pow(1 - u, 1.6)), x1 = x0 + side * h;
      [x0, x1].forEach(x => { pos.push(x, r * Math.cos(th), r * Math.sin(th)); }); void xf;
      if (i) { const k = 2 * i; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); }
    }
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  };
  const m4 = new T3.Matrix4(), spin = [];
  [-1, 1].forEach(side => { const im = new T3.InstancedMesh(vane(side), stdMat('alu', { side: T3.DoubleSide }), 17); for (let i = 0; i < 17; i++) { m4.makeRotationX(2 * Math.PI * i / 17 + (side > 0 ? .18 : 0)); im.setMatrixAt(i, m4); } G.add(im); spin.push(im); });
  /* casing round the impeller with an intake eye each side (cut) */
  cutLathe([[-1.5, .62], [-1.35, .5], [-1.18, .42], [-1.12, 1.1], [-.95, 1.18], [-.25, 1.18], [-.08, 1.1], [-.02, .42], [.1, .5], [.18, .6]], ti);
  /* the scroll that collects the air */
  const vol = new T3.Mesh(new T3.TorusGeometry(1.32, .17, 14, 72, 2 * Math.PI - CUT), steel); vol.rotation.y = Math.PI / 2; vol.rotation.x = Math.PI / 2 + CUT; vol.position.x = -.6; G.add(vol);
  /* ten cans, each fed by a pipe from the scroll; flow runs forward inside the can, then an elbow turns it back to the turbine */
  for (let i = 0; i < 10; i++) {
    const a = 2 * Math.PI * (i + .5) / 10, open = a < CUT;
    const rc = 1.42, x0 = .25, x1 = 2.35;
    const pipe = new T3.CatmullRomCurve3([P(-.6, 1.42, a), P(-.45, 1.62, a), P(.6, 1.78, a), P(2.2, 1.7, a), P(2.55, rc, a)]);
    G.add(new T3.Mesh(new T3.TubeGeometry(pipe, 28, .075, 10, false), steel));
    const cg = new T3.CylinderGeometry(.24, .24, x1 - x0, 28, 1, open, open ? Math.PI : 0, open ? Math.PI : 2 * Math.PI); cg.rotateZ(Math.PI / 2);
    const can = new T3.Mesh(cg, open ? nickD : steel); can.position.copy(P((x0 + x1) / 2, rc, a)); if (open) can.rotation.x = a + Math.PI / 2; G.add(can);
    const dome = new T3.Mesh(new T3.SphereGeometry(.24, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), open ? nickD : steel); dome.rotation.z = -Math.PI / 2; dome.position.copy(P(x1, rc, a)); G.add(dome);
    if (open) { const ft = new T3.Mesh(new T3.CylinderGeometry(.15, .13, x1 - x0 - .2, 20), liner); ft.rotation.z = Math.PI / 2; ft.position.copy(P((x0 + x1) / 2 - .05, rc, a)); G.add(ft); }
    const elbow = new T3.CatmullRomCurve3([P(x0, rc, a), P(-.02, rc - .08, a), P(-.08, 1.05, a), P(.12, .78, a), P(.62, .64, a)]);
    G.add(new T3.Mesh(new T3.TubeGeometry(elbow, 24, .16, 12, false), open ? nick : steel));
  }
  /* turbine nozzle ring, one turbine wheel, jet pipe with a tail cone */
  cutLathe([[.55, .7], [.62, .5], [.95, .5], [1.0, .7]], nickD);
  G.add(lathe([[.85, .08], [.85, .36], [1.05, .4], [1.15, .36], [1.15, .08]], nick));
  const bg = new T3.BoxGeometry(.13, .2, .018); bg.translate(0, .5, 0); const tb = new T3.InstancedMesh(bg, nick, 54);
  for (let i = 0; i < 54; i++) { m4.makeRotationX(2 * Math.PI * i / 54).multiply(new T3.Matrix4().makeTranslation(1.0, 0, 0)).multiply(new T3.Matrix4().makeRotationY(.55)); tb.setMatrixAt(i, m4); }
  G.add(tb); spin.push(tb);
  cutLathe([[1.15, .66], [1.6, .68], [3.4, .52], [3.55, .53], [3.55, .56], [3.4, .56], [1.6, .72], [1.15, .7]], nickD);
  G.add(lathe([[1.2, .36], [2.3, .05], [1.2, .02]], nick));
  const shaft = new T3.Mesh(new T3.CylinderGeometry(.06, .06, 2.1, 12), steel); shaft.rotation.z = Math.PI / 2; shaft.position.x = .0; G.add(shaft);
  const hub = new T3.Mesh(new T3.SphereGeometry(.26, 20, 12), dark); hub.scale.set(1.3, 1, 1); hub.position.x = -1.45; G.add(hub);
  G.scale.setScalar(1.5); G.position.x = -.3; G.visible = false;
  E.root.parent.add(G); E.whittle = G; E.whittleSpin = spin;
  return G;
}

/* ---------- renderer, composer, lights, backdrop ---------- */
const GL = { r: null, composer: null, bloom: null, final: null, ok: false, lost: false };
function makeRenderer(canvas, tier) {
  const useComposer = false; /* round 2: no bloom pass. Glow is drawn as soft additive sprites, so nothing low-res is ever upscaled (P0-1) */
  const r = new T3.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  r.outputEncoding = T3.sRGBEncoding; r.setClearColor(0x0c0f14, 1); r.toneMapping = T3.ACESFilmicToneMapping; r.toneMappingExposure = 1.0;
  GL.r = r; GL.isGL2 = !!(r.capabilities && r.capabilities.isWebGL2);
  return { r, useComposer };
}
function disposeComposer() {
  if (!GL.composer) return;
  try { GL.composer.renderTarget1.dispose(); GL.composer.renderTarget2.dispose(); GL.bloom.dispose && GL.bloom.dispose(); } catch (e) {}
  GL.composer = null; GL.bloom = null; GL.final = null;
  if (GL.r) { GL.r.toneMapping = T3.ACESFilmicToneMapping; GL.r.toneMappingExposure = 1.05; }
}
function buildStage(scene) {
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
}`, side: T3.BackSide, depthWrite: false });
  const sky = new T3.Mesh(new T3.SphereGeometry(90, 32, 16), bm); sky.renderOrder = -10; sky.name = 'backdrop'; scene.add(sky); E.fx.backdrop = sky;
  const cv = D_.createElement('canvas'); cv.width = cv.height = 512; const x = cv.getContext('2d');
  const gr = x.createRadialGradient(256, 256, 0, 256, 256, 256); gr.addColorStop(0, 'rgba(0,0,0,.35)'); gr.addColorStop(.35, 'rgba(0,0,0,.24)'); gr.addColorStop(.7, 'rgba(0,0,0,.08)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 512, 512);
  const tex = new T3.CanvasTexture(cv); tex.encoding = T3.sRGBEncoding; tex.minFilter = T3.LinearMipmapLinearFilter; tex.magFilter = T3.LinearFilter; tex.generateMipmaps = true;
  const floor = new T3.Mesh(new T3.PlaneGeometry(1, 1), new T3.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  floor.rotation.x = -Math.PI / 2; floor.renderOrder = -5; floor.name = 'floor'; scene.add(floor); E.fx.floor = floor;
  const key = new T3.DirectionalLight(0xfff4e6, 1.7); key.position.set(-6, 8, 7); scene.add(key);
  const rim = new T3.DirectionalLight(0xa9c8ff, 1.5); rim.position.set(6, 4, -8); scene.add(rim);
  scene.add(new T3.HemisphereLight(0xcfd8e6, 0x1a1410, .35));
  const f1 = new T3.PointLight(0xff7a2e, 3.2, 3.2, 2); f1.position.set(.5, .72 * Math.cos(40 * DEG), .72 * Math.sin(40 * DEG)); E.groups.gComb.add(f1);
  const f2 = new T3.PointLight(0xff7a2e, 2.0, 3.2, 2); f2.position.set(.5, .72, .05); E.groups.gComb.add(f2);
  const f3 = new T3.PointLight(0xffd2a0, 0, 4, 2); f3.position.set(5.0, .3, .5); scene.add(f3);
  E.fx.L = { key, rim, f1, f2, f3 };
}
function stageExtrasFrame(s, R) {
  const fl = E.fx.floor; if (!fl) return;
  const b = boundsAt(s, { load: s < .5 ? S.load : null, long: ab5(s) > .5 });
  const y = -Math.max(b.R, 1.25) - .35;
  fl.position.set((b.xmin + b.xmax) / 2, y, 0); fl.scale.set((b.xmax - b.xmin) * 1.25 + 3, Math.max(b.R, 1.2) * 3.2, 1);
  const combP = presKeys(KH('0-6'), s);
  E.fx.L.f1.intensity = 3.2 * combP; E.fx.L.f2.intensity = 2.0 * combP;
  E.fx.L.f3.intensity = 3.5 * APP_RH.k * ab5(s);
}
