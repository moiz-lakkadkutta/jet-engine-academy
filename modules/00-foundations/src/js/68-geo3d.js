/* ================================================================
   68 geometry for the 3D stage: one authored turbofan.
   Profiles adapted from the knowledge tree's engine (same product,
   same shape), scaled to ESN 011's fan (ENG.D, from JetRef); lofted NACA-like
   blades; revolved shells with real wall thickness and cut faces.
   Axis along +x (air flows +x), engine axis at y = AXY.
   ================================================================ */
/* FS3: the fan's size against the 1.50 m tip radius this geometry was first drawn for; RT3: the fan-blade tip radius in the scene */
const FS3 = ENG.rTip / 1.5, RT3 = 1.49 * FS3;
const KS = ENG.rTip / 1.985, KX = x => (x + 3.51) * KS - 1.47, FANX = -1.47;
const KPROF = {
  lip: [[-5.00, 1.93], [-4.96, 2.01], [-4.80, 2.10], [-4.55, 2.17], [-4.25, 2.22], [-4.25, 1.89], [-4.50, 1.84], [-4.70, 1.82], [-4.90, 1.85], [-4.98, 1.89]],
  fanCaseIn: [[-4.25, 1.89], [-3.90, 1.97], [-3.75, 2.00], [-3.20, 2.00], [-2.60, 1.99], [-1.80, 1.97], [-0.80, 1.92], [0.00, 1.86], [0.60, 1.80]],
  cowlOut: [[-4.25, 2.22], [-3.50, 2.30], [-2.60, 2.30], [-1.50, 2.26], [-0.50, 2.14], [0.20, 1.98], [0.60, 1.89]],
  spinner: [[-4.45, 0.00], [-4.40, 0.10], [-4.25, 0.27], [-4.05, 0.42], [-3.85, 0.52], [-3.78, 0.55]],
  coreCowlOut: [[-2.98, 0.95], [-2.92, 1.02], [-2.60, 1.12], [-2.00, 1.21], [-1.20, 1.26], [0.00, 1.28], [0.60, 1.26], [1.40, 1.30], [2.20, 1.32], [2.70, 1.27], [3.00, 1.15], [3.30, 1.00]],
  coreOuter: [[-2.98, 0.95], [-2.90, 0.92], [-2.30, 0.88], [-2.10, 0.85], [-1.90, 0.82], [-1.00, 0.78], [-0.15, 0.76], [0.05, 0.98], [0.85, 0.98], [1.00, 0.88], [1.40, 0.92], [1.50, 0.94], [2.00, 1.04], [2.60, 1.15], [2.70, 1.15], [3.00, 1.06], [3.30, 0.96]],
  coreInner: [[-3.20, 0.70], [-2.90, 0.70], [-2.30, 0.70], [-2.10, 0.62], [-1.90, 0.52], [-1.40, 0.58], [-0.80, 0.64], [-0.15, 0.68], [0.05, 0.46], [0.85, 0.46], [1.00, 0.62], [1.40, 0.62], [1.50, 0.62], [2.60, 0.60], [2.70, 0.60]],
  plug: [[2.70, 0.60], [2.95, 0.60], [3.30, 0.52], [3.80, 0.32], [4.30, 0.10], [4.50, 0.00]],
  linerOuter: [[0.14, 0.82], [0.22, 0.90], [0.75, 0.90], [0.98, 0.87]],
  linerInner: [[0.14, 0.62], [0.22, 0.54], [0.75, 0.54], [0.98, 0.63]]
};
const KCORN = { coreOuter: [-0.15, 0.05, 0.85, 1.00], coreInner: [-0.15, 0.05, 0.85, 1.00] };
/* centripetal Catmull-Rom, sharp at listed x */
function crPiece(P, k) {
  k = k || 5; if (P.length < 3) return P.map(p => p.slice());
  const out = [], n = P.length;
  const get = i => i < 0 ? [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]] : i >= n ? [2 * P[n - 1][0] - P[n - 2][0], 2 * P[n - 1][1] - P[n - 2][1]] : P[i];
  const tj = (ti, a, b) => ti + Math.pow(Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6, .5);
  for (let i = 0; i < n - 1; i++) {
    const p0 = get(i - 1), p1 = P[i], p2 = P[i + 1], p3 = get(i + 2);
    const t0 = 0, t1 = tj(t0, p0, p1), t2 = tj(t1, p1, p2), t3 = tj(t2, p2, p3);
    for (let s = 0; s < k; s++) {
      const t = t1 + (t2 - t1) * s / k;
      const Lp = (a, b, ta, tb) => [((tb - t) * a[0] + (t - ta) * b[0]) / (tb - ta), ((tb - t) * a[1] + (t - ta) * b[1]) / (tb - ta)];
      const A1 = Lp(p0, p1, t0, t1), A2 = Lp(p1, p2, t1, t2), A3 = Lp(p2, p3, t2, t3), B1 = Lp(A1, A2, t0, t2), B2 = Lp(A2, A3, t1, t3);
      out.push(Lp(B1, B2, t1, t2));
    }
  }
  out.push(P[n - 1].slice()); return out;
}
function smoothLine(P, corners) { corners = corners || []; const cut = [0]; P.forEach((p, i) => { if (i > 0 && i < P.length - 1 && corners.some(c => Math.abs(c - p[0]) < 1e-6)) cut.push(i); }); cut.push(P.length - 1); let out = []; for (let k = 0; k < cut.length - 1; k++) { const pc = crPiece(P.slice(cut[k], cut[k + 1] + 1)); out = out.concat(k ? pc.slice(1) : pc); } return out; }
const EP = {};
Object.keys(KPROF).forEach(k => { const raw = KPROF[k].map(([x, r]) => [KX(x), r * KS]); EP[k] = k === 'lip' ? raw : smoothLine(raw, (KCORN[k] || []).map(KX)); });
EP.lip = (() => { const P = EP.lip; return crPiece([5, 6, 7, 8, 9, 0, 1, 2, 3, 4].map(i => P[i])); })();
function radiusAt(line, x) { if (typeof line === 'string') line = EP[line]; const n = line.length; if (x <= line[0][0]) return line[0][1]; if (x >= line[n - 1][0]) return line[n - 1][1]; let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (line[m][0] <= x) lo = m; else hi = m; } const a = line[lo], b = line[hi], dx = b[0] - a[0]; return dx < 1e-9 ? Math.max(a[1], b[1]) : a[1] + (b[1] - a[1]) * (x - a[0]) / dx; }
const sArea = P => { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
/* offset a polyline to make a wall of thickness th; returns a closed CCW loop */
function wallLoop(line, th, side) {
  const n = line.length, off = [];
  const nrm = i => { const dx = line[i + 1][0] - line[i][0], dr = line[i + 1][1] - line[i][1], l = Math.hypot(dx, dr) || 1e-9; return [-dr / l, dx / l]; };
  for (let i = 0; i < n; i++) { let v; if (i === 0) v = nrm(0); else if (i === n - 1) v = nrm(n - 2); else { const a = nrm(i - 1), b = nrm(i); v = [a[0] + b[0], a[1] + b[1]]; const l = Math.hypot(v[0], v[1]) || 1; v = [v[0] / l, v[1] / l]; const c = Math.max(.5, v[0] * b[0] + v[1] * b[1]); v = [v[0] / c, v[1] / c]; } off.push([line[i][0] + v[0] * th * side, Math.max(0, line[i][1] + v[1] * th * side)]); }
  const P = line.map(p => p.slice()).concat(off.reverse()); return sArea(P) < 0 ? P.reverse() : P;
}
const bandLoop = (lo, up) => { const P = lo.map(p => p.slice()).concat(up.slice().reverse().map(p => p.slice())); return sArea(P) < 0 ? P.reverse() : P; };
const slice = (line, x0, x1) => { const o = [[x0, radiusAt(line, x0)]]; line.forEach(p => { if (p[0] > x0 + 1e-6 && p[0] < x1 - 1e-6) o.push(p.slice()); }); o.push([x1, radiusAt(line, x1)]); return o; };

/* ---------- revolve a closed (x,r) loop into a shell with hard edges at corners ---------- */
function revolveLoop(loop, a0, a1, seg, openEnds) {
  /* loop CCW in (x, r); split into smooth strips at corners sharper than 30 degrees */
  const n = loop.length, tan = [];
  for (let i = 0; i < n; i++) { const a = loop[i], b = loop[(i + 1) % n]; const dx = b[0] - a[0], dr = b[1] - a[1], l = Math.hypot(dx, dr) || 1e-9; tan.push([dx / l, dr / l]); }
  const sharp = i => { const a = tan[(i - 1 + n) % n], b = tan[i]; return a[0] * b[0] + a[1] * b[1] < .87; };
  let start = 0; for (let i = 0; i < n; i++) if (sharp(i)) { start = i; break; }
  const strips = []; let cur = [start];
  for (let s = 1; s <= n; s++) { const i = (start + s) % n; cur.push(i); if (sharp(i) || s === n) { strips.push(cur); cur = [i]; } }
  const pos = [], nor = [], idx = [];
  const A0 = a0 * DEG, A1 = a1 * DEG, full = Math.abs(a1 - a0) >= 359.9;
  strips.forEach(st => {
    if (st.length < 2) return;
    const m = st.length, base = pos.length / 3;
    const n2 = st.map((pi, k) => { let t; if (k === 0) t = tan[pi]; else if (k === m - 1) t = tan[(pi - 1 + n) % n]; else { const a = tan[(pi - 1 + n) % n], b = tan[pi]; t = [a[0] + b[0], a[1] + b[1]]; } const l = Math.hypot(t[0], t[1]) || 1; return [t[1] / l, -t[0] / l]; });
    for (let j = 0; j <= seg; j++) {
      const ph = A0 + (A1 - A0) * j / seg, s = Math.sin(ph), c = Math.cos(ph);
      st.forEach((pi, k) => { const [x, r] = loop[pi]; pos.push(x, -r * s, r * c); nor.push(n2[k][0], -n2[k][1] * s, n2[k][1] * c); });
    }
    for (let j = 0; j < seg; j++) for (let k = 0; k < m - 1; k++) { const a = base + j * m + k, b = a + 1, c2 = a + m, d = c2 + 1; idx.push(a, b, c2, b, d, c2); }
  });
  if (!full && !openEnds) [A0, A1].forEach((ph, e) => {
    const tri = T3.ShapeUtils.triangulateShape(loop.map(p => new T3.Vector2(p[0], p[1])), []); const base = pos.length / 3, s = Math.sin(ph), c = Math.cos(ph);
    const nx = 0, ny = e ? -c : c, nz = e ? -s : s; /* d/dphi of (-sin, cos) is (-cos, -sin): face normal points out of the kept sweep */
    loop.forEach(([x, r]) => { pos.push(x, -r * s, r * c); nor.push(nx, e ? c : -c, e ? s : -s); });
    tri.forEach(t => idx.push(base + t[0], base + t[1], base + t[2]));
  });
  const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
}
/* the two flat cut faces of a loop, on their own (so they can carry the accent tint) */
function cutFaces(loop, a0, a1) {
  const pos = [], nor = [], idx = []; const tri = T3.ShapeUtils.triangulateShape(loop.map(p => new T3.Vector2(p[0], p[1])), []);
  [a0, a1].forEach((a, e) => { const ph = a * DEG, s = Math.sin(ph), c = Math.cos(ph), base = pos.length / 3; loop.forEach(([x, r]) => { pos.push(x, -r * s, r * c); nor.push(0, e ? c : -c, e ? s : -s); }); tri.forEach(t => e ? idx.push(base + t[0], base + t[2], base + t[1]) : idx.push(base + t[0], base + t[1], base + t[2])); });
  const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
}

/* ---------- aerofoil section and blade loft ---------- */
function section(chord, staggerDeg, camberDeg, tc, n) {
  const m = .5 * Math.tan(camberDeg * DEG / 4), up = [], lo = [];
  for (let k = 0; k <= n; k++) { const u = (1 - Math.cos(PI * k / n)) / 2, yc = 4 * m * u * (1 - u), yt = 5 * tc * (.2969 * Math.sqrt(u) - .126 * u - .3516 * u * u + .2843 * u * u * u - .1036 * u * u * u * u); up.push([u, yc + yt]); lo.push([u, yc - yt]); }
  const s = staggerDeg * DEG, cs = Math.cos(s), sn = Math.sin(s), loop = [];
  const put = p => { const x = p[0] - .5, y = p[1]; loop.push([chord * (x * cs - y * sn), chord * (x * sn + y * cs)]); };
  for (let k = 0; k <= n; k++) put(up[k]); for (let k = n - 1; k >= 1; k--) put(lo[k]);
  return loop;
}
/* sections: [{r, chord, stagger, camber, tc, sweep}] (r = span position); J rings between first and last, Catmull-Rom through sections */
function loftBlade(secs, J, n, o) {
  o = o || {};
  const keys = ['r', 'chord', 'stagger', 'camber', 'tc', 'sweep', 'lean'], K = secs.length;
  const at = (key, s) => { const f = s * (K - 1), i = Math.min(K - 2, Math.floor(f)), t = f - i; const g = j => (secs[clamp(j, 0, K - 1)][key] || 0); const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2); return .5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t); };
  const pos = [], span = [], idx = []; let M = 0;
  for (let j = 0; j < J; j++) {
    const s = j / (J - 1), v = {}; keys.forEach(k => v[k] = at(k, s));
    const sec = section(v.chord, v.stagger, v.camber, v.tc, n); M = sec.length;
    sec.forEach(([a, b]) => { pos.push(a + v.sweep, v.r, b + v.lean); span.push(s); });
  }
  for (let j = 0; j < J - 1; j++) for (let k = 0; k < M; k++) { const a = j * M + k, b = j * M + (k + 1) % M, c = (j + 1) * M + (k + 1) % M, d = (j + 1) * M + k; idx.push(a, d, b, b, d, c); }
  const cap = (j, flip) => { const base = pos.length / 3; for (let k = 0; k < M; k++) { const q = (j * M + k) * 3; pos.push(pos[q], pos[q + 1], pos[q + 2]); span.push(span[j * M + k]); } const U = k => base + k, Lo = k => k === 0 ? base : k === n ? base + n : base + 2 * n - k; for (let k = 0; k < n; k++) { const t1 = [U(k), U(k + 1), Lo(k + 1)], t2 = [U(k), Lo(k + 1), Lo(k)]; [t1, t2].forEach(t => { if (t[0] === t[1] || t[1] === t[2] || t[0] === t[2]) return; if (flip) idx.push(t[0], t[2], t[1]); else idx.push(t[0], t[1], t[2]); }); } };
  cap(J - 1, false); if (o.rootCap !== false) cap(0, true);
  const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setAttribute('span', new T3.Float32BufferAttribute(span, 1)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/* the fan blade: five sections, stagger 36 deg at the hub to the tip's relative-wind angle (tool 4's BETA_TIP, 66.1 deg),
   drawn for a 1.50 m tip and scaled by FS3 to ESN 011's fan (FAN_SECS3) */
const FAN_SECS = [
  { r: .44, chord: .36, stagger: 36, camber: 42, tc: .10, sweep: 0 },
  { r: .70, chord: .47, stagger: 47, camber: 28, tc: .07, sweep: .015 },
  { r: .98, chord: .55, stagger: 56, camber: 16, tc: .05, sweep: .03 },
  { r: 1.25, chord: .56, stagger: 62.5, camber: 8, tc: .035, sweep: .02 },
  { r: 1.49, chord: .52, stagger: Math.round(BETA_TIP), camber: 3, tc: .028, sweep: -.03 }
];
const FAN_SECS3 = FAN_SECS.map(s => Object.assign({}, s, { r: s.r * FS3, chord: s.chord * FS3 }));
function fanBladeGeom(lo) { return loftBlade(FAN_SECS3, lo ? 9 : 15, lo ? 8 : 13); }
/* blade families for unit blades (span 0..1, chord 1) */
const FAM3 = {
  compR: [{ r: 0, chord: 1, stagger: 30, camber: 30, tc: .08 }, { r: .5, chord: 1, stagger: 41, camber: 21, tc: .06 }, { r: 1, chord: 1, stagger: 52, camber: 12, tc: .04 }],
  compS: [{ r: 0, chord: 1, stagger: -22, camber: 34, tc: .07 }, { r: .5, chord: 1, stagger: -28, camber: 30, tc: .065 }, { r: 1, chord: 1, stagger: -34, camber: 26, tc: .06 }],
  turbR: [{ r: 0, chord: 1, stagger: -26, camber: 85, tc: .18 }, { r: .5, chord: 1, stagger: -35, camber: 72, tc: .15 }, { r: 1, chord: 1, stagger: -44, camber: 60, tc: .12 }],
  turbV: [{ r: 0, chord: 1, stagger: 36, camber: 70, tc: .16 }, { r: .5, chord: 1, stagger: 38, camber: 66, tc: .15 }, { r: 1, chord: 1, stagger: 40, camber: 62, tc: .14 }],
  ogv: [{ r: 0, chord: 1, stagger: -10, camber: 34, tc: .07 }, { r: .5, chord: 1, stagger: -12, camber: 34, tc: .07 }, { r: 1, chord: 1, stagger: -14, camber: 34, tc: .07 }]
};
/* rows in knowledge-tree units, converted on use */
const ROWS3 = (() => {
  const R = [], add = o => R.push(Object.assign(o, { x: KX(o.kx), chord: o.kc * KS }));
  [-2.82, -2.62, -2.42].forEach((x, i) => add({ fam: 'compR', spool: 'lp', part: 'compressor', rotor: 1, kx: x, n: [58, 62, 66][i], kc: .085 }));
  [-2.72, -2.52].forEach((x, i) => add({ fam: 'compS', part: 'compressor', kx: x, n: [70, 74][i], kc: .07 }));
  for (let i = 0; i < 9; i++) { const x = -1.82 + .185 * i; add({ fam: 'compR', spool: 'hp', part: 'compressor', rotor: 1, kx: x, n: [28, 34, 40, 46, 52, 58, 64, 68, 72][i], kc: lerp(.085, .055, i / 8) }); add({ fam: 'compS', part: 'compressor', kx: x + .0925, n: [36, 42, 48, 54, 60, 66, 72, 76, 80][i], kc: lerp(.065, .045, i / 8) }); }
  [1.04, 1.24].forEach((x, i) => add({ fam: 'turbV', part: 'turbine', kx: x, n: [40, 44][i], kc: .1, hot: 1 }));
  [1.13, 1.33].forEach((x, i) => add({ fam: 'turbR', spool: 'hp', part: 'turbine', rotor: 1, kx: x, n: [64, 68][i], kc: .085, hot: 1 }));
  for (let i = 0; i < 5; i++) add({ fam: 'turbV', part: 'turbine', kx: 1.55 + .225 * i, n: [70, 74, 78, 82, 86][i], kc: .105 });
  for (let i = 0; i < 5; i++) add({ fam: 'turbR', spool: 'lp', part: 'turbine', rotor: 1, kx: 1.66 + .225 * i, n: [84, 88, 92, 96, 100][i], kc: .11 });
  return R;
})();
const hubR3 = x => x > KX(2.70) ? radiusAt('plug', x) : radiusAt('coreInner', x);
/* the cutaway: shells keep the sweep [a0, a1] (degrees; 0 = towards the viewer, 270 = up) */
const CUT = { outer: [30, 262], core: [22, 272], inner: [12, 282] };
/* materials (one place) */
const MAT3 = {};
function mat3(k) {
  if (MAT3[k]) return MAT3[k];
  const D = {
    composite: ['#d9d5cc', .1, .6], compositeIn: ['#b9b5ad', .1, .62], cut: ['#d9714a', 0, .75], cutCore: ['#c9c2b6', 0, .7],
    ti: ['#9aa1a9', .9, .35], tiDark: ['#7c838b', .9, .4], steel: ['#868d95', .85, .38], nickel: ['#9a8670', .85, .45], nickelHot: ['#a2805e', .8, .5],
    coreCase: ['#5d636b', .6, .5], spinner: ['#2b3037', .8, .32], plug: ['#8c7a68', .8, .48], paint: ['#3a4048', .25, .55], wing: ['#7d838c', .35, .5],
    fadec: ['#1d2126', .3, .55], lp: ['#5a8fd6', .6, .4], hp: ['#d68a4a', .6, .4], disc: ['#8a8f96', .85, .42], liner: ['#5a3420', .4, .6]
  }[k];
  const m = new T3.MeshStandardMaterial({ color: col(D[0]), metalness: D[1], roughness: D[2], side: T3.DoubleSide, envMapIntensity: 1 });
  if (k === 'liner') { m.emissive = col('#ff5a1f'); m.emissiveIntensity = 1.3; }
  if (k === 'nickelHot') { m.emissive = col('#ff3d00'); m.emissiveIntensity = .22; }
  if (k === 'lp') { m.emissive = col('#0c2a55'); m.emissiveIntensity = .4; }
  if (k === 'hp') { m.emissive = col('#4a2200'); m.emissiveIntensity = .4; }
  return (MAT3[k] = m);
}
/* soft contact shadow under whatever sits on the floor */
function shadowTex() {
  const c = D_.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const g = x.createRadialGradient(64, 64, 4, 64, 64, 64);
  g.addColorStop(0, 'rgba(0,0,0,.62)'); g.addColorStop(.45, 'rgba(0,0,0,.34)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new T3.CanvasTexture(c); return t;
}
function floorTex() {
  const c = D_.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); const g = x.createRadialGradient(128, 128, 8, 128, 128, 128);
  g.addColorStop(0, 'rgba(255,255,255,.10)'); g.addColorStop(.6, 'rgba(255,255,255,.04)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  return new T3.CanvasTexture(c);
}
function contactShadow(w, d, op) { G.shTex = G.shTex || shadowTex(); const m = new T3.Mesh(new T3.PlaneGeometry(w, d), new T3.MeshBasicMaterial({ map: G.shTex, transparent: true, opacity: op == null ? 1 : op, depthWrite: false })); m.rotation.x = -PI / 2; m.position.y = .004; m.renderOrder = -1; return m; }

/* ---------- the engine ---------- */
function buildEngine() {
  const lo = G.tier === 'low', SEG = lo ? 36 : 60;
  const E = new T3.Group(); E.name = 'ENGINE';
  const body = new T3.Group(); body.position.y = AXY; E.add(body); G.body = body;
  const add = (geo, mk, part, grp) => { const m = new T3.Mesh(geo, typeof mk === 'string' ? mat3(mk) : mk); (grp || body).add(part ? tagPart(m, part) : m); return m; };
  const sweep = (a, seg) => Math.max(8, Math.round(seg * (a[1] - a[0]) / 360));
  /* nacelle: composite cowl, painted lip, fan case with a real wall */
  const nacLoop = bandLoop(EP.fanCaseIn, EP.cowlOut.map(p => p.slice()));
  const nacMat = mat3('composite');
  G.nacelle = add(revolveLoop(nacLoop, CUT.outer[0], CUT.outer[1], sweep(CUT.outer, SEG * 1.4), true), nacMat, 'nacelle');
  const nacCut = add(cutFaces(nacLoop, CUT.outer[0], CUT.outer[1]), 'cut', 'nacelle');
  const lipLoop = sArea(EP.lip) < 0 ? EP.lip.slice().reverse() : EP.lip;
  add(revolveLoop(lipLoop, CUT.outer[0], CUT.outer[1], sweep(CUT.outer, SEG * 1.4), true), new T3.MeshStandardMaterial({ color: col('#e6e8eb'), metalness: .95, roughness: .22, side: T3.DoubleSide }), 'lip');
  add(cutFaces(lipLoop, CUT.outer[0], CUT.outer[1]), 'cut', 'lip');
  /* core cowl (bypass duct inner wall) and core casing */
  const ccLoop = wallLoop(EP.coreCowlOut, .035, -1);
  G.core = add(revolveLoop(ccLoop, CUT.core[0], CUT.core[1], sweep(CUT.core, SEG), true), 'compositeIn', 'core'); add(cutFaces(ccLoop, CUT.core[0], CUT.core[1]), 'cutCore', 'core');
  const coLoop = wallLoop(EP.coreOuter, .022, 1);
  const coreCase = add(revolveLoop(coLoop, CUT.inner[0], CUT.inner[1], sweep(CUT.inner, SEG), true), 'coreCase', 'core'); add(cutFaces(coLoop, CUT.inner[0], CUT.inner[1]), 'cutCore', 'core');
  /* spinner and fan */
  const fan = new T3.Group(); fan.position.set(FANX, AXY, 0); E.add(fan); G.fan = fan;
  const sp = EP.spinner.map(([x, r]) => [x - FANX, r]); sp.push([KX(-3.25) - FANX, .70 * KS], [KX(-3.25) - FANX, 0]);
  const spinG = revolveLoop(sArea(sp) < 0 ? sp.slice().reverse() : sp, 0, 360, SEG, true);
  fan.add(tagPart(new T3.Mesh(spinG, mat3('spinner')), 'spinner'));
  const fb = fanBladeGeom(lo); G.fanGeo = fb;
  const fanMat = new T3.MeshStandardMaterial({ color: col('#aeb5bd'), metalness: .9, roughness: .35, side: T3.DoubleSide, envMapIntensity: 1.1 }); G.fanMat = fanMat;
  const im = new T3.InstancedMesh(fb, fanMat, ENG.nFan); G.fanIM = im; layFan(ENG.nFan);
  fan.add(tagPart(im, 'fan'));
  const tipProxy = new T3.Mesh(new T3.TorusGeometry(1.36, .14, 6, 48), new T3.MeshBasicMaterial({ visible: false })); tipProxy.rotation.y = PI / 2; fan.add(tagPart(tipProxy, 'fantip'));
  /* outlet guide vanes, from the core cowl to the fan case */
  const ogvX = KX(-2.40), ogvH = radiusAt('coreCowlOut', ogvX), ogvT = radiusAt('fanCaseIn', ogvX);
  const ogvG = loftBlade(FAM3.ogv, 3, lo ? 5 : 7);
  const ogvPh = []; for (let i = 0; i < 40; i++) { const p = i * 9; if (inSweep(p, CUT.core)) ogvPh.push(p); }
  const ogv = new T3.InstancedMesh(ogvG, mat3('tiDark'), ogvPh.length); const M4 = new T3.Matrix4(), S4 = new T3.Matrix4(), T4 = new T3.Matrix4();
  ogvPh.forEach((p, i) => { S4.makeScale(.30 * KS, ogvT - ogvH + .01, .30 * KS); T4.makeTranslation(ogvX, ogvH - .005, 0); M4.makeRotationX((p + 90) * DEG).multiply(T4).multiply(S4); ogv.setMatrixAt(i, M4); });
  body.add(tagPart(ogv, 'ogv'));
  /* spools: rotor rows on discs and drums; stators fixed to the casing in the kept sweep */
  const lp = new T3.Group(), hp = new T3.Group(); lp.position.set(0, AXY, 0); hp.position.set(0, AXY, 0); E.add(lp); E.add(hp); G.lp = lp; G.hp = hp;
  const famG = {}; Object.keys(FAM3).forEach(k => famG[k] = loftBlade(FAM3[k], lo ? 2 : 3, 3));
  const groups = {};
  ROWS3.forEach(r => {
    const hi = hubR3(r.x), ho = radiusAt('coreOuter', r.x); const hub = r.rotor ? hi - .008 : hi + .008, tip = ho - .008;
    let n = r.n; if (lo) n = Math.round(n / 2);
    const phis = []; for (let i = 0; i < n; i++) { const p = 360 * i / n; if (r.rotor || inSweep(p, CUT.inner)) phis.push(p); }
    const key = r.fam + '|' + (r.spool || 'st') + '|' + (r.hot ? 'h' : '') + '|' + r.part; (groups[key] = groups[key] || { r, list: [] }).list.push(...phis.map(p => [r.x, hub, tip, r.chord, p]));
  });
  Object.values(groups).forEach(({ r, list }) => {
    const m = new T3.InstancedMesh(famG[r.fam], mat3(r.hot ? 'nickelHot' : r.part === 'turbine' ? 'nickel' : r.rotor ? 'ti' : 'steel'), list.length);
    list.forEach(([x, hub, tip, ch, p], i) => { S4.makeScale(ch, tip - hub, ch); T4.makeTranslation(x, hub, 0); M4.makeRotationX((p + 90) * DEG).multiply(T4).multiply(S4); m.setMatrixAt(i, M4); });
    (r.spool === 'lp' ? lp : r.spool === 'hp' ? hp : body).add(tagPart(m, r.part));
  });
  /* drums and discs (rotating, full sweep) */
  const drum = (rows, mk, part, grp) => {
    if (!rows.length) return; const xs = rows.map(r => r.x), pts = [];
    const x0 = xs[0] - rows[0].chord * .7, x1 = xs[xs.length - 1] + rows[rows.length - 1].chord * .7;
    pts.push([x0, .13]); rows.forEach(r => { const h = hubR3(r.x) - .012, w = r.chord * .45; pts.push([r.x - w * 1.4, .13], [r.x - w * .55, h * .55], [r.x - w, h], [r.x + w, h], [r.x + w * .55, h * .55], [r.x + w * 1.4, .13]); }); pts.push([x1, .13]);
    /* outline from the bore up through each disc and along the drum, then back along the bore */
    const top = [[x0, .13]]; rows.forEach(r => { const h = hubR3(r.x) - .012, w = r.chord * .5; top.push([r.x - w * 1.3, .14], [r.x - w * .3, h * .5], [r.x - w * .9, h], [r.x + w * .9, h], [r.x + w * .3, h * .5], [r.x + w * 1.3, .14]); }); top.push([x1, .13]);
    const loop = top.concat([[x1, .1], [x0, .1]]); const L2 = sArea(loop) < 0 ? loop.reverse() : loop;
    grp.add(tagPart(new T3.Mesh(revolveLoop(L2, 0, 360, lo ? 32 : 56, true), mat3(mk)), part));
  };
  drum(ROWS3.filter(r => r.spool === 'hp' && r.part === 'compressor'), 'disc', 'compressor', hp);
  drum(ROWS3.filter(r => r.spool === 'hp' && r.part === 'turbine'), 'disc', 'disc', hp);
  drum(ROWS3.filter(r => r.spool === 'lp' && r.part === 'turbine'), 'disc', 'turbine', lp);
  drum(ROWS3.filter(r => r.spool === 'lp' && r.part === 'compressor'), 'disc', 'compressor', lp);
  /* shafts: LP (blue tint, runs the length) inside HP (orange tint) */
  const shaft = (x0, x1, ro, ri, mk, part, grp) => { const loop = [[x0, ri], [x1, ri], [x1, ro], [x0, ro]]; grp.add(tagPart(new T3.Mesh(revolveLoop(sArea(loop) < 0 ? loop.reverse() : loop, 0, 360, 24, true), mat3(mk)), part)); };
  shaft(KX(-3.60) - 0, KX(2.62), .11 * KS, .07 * KS, 'lp', 'lpshaft', lp); shaft(KX(-1.90), KX(1.40), .20 * KS, .16 * KS, 'hp', 'hpshaft', hp);
  /* combustor: an annular liner that glows */
  const lin = bandLoop(EP.linerInner, EP.linerOuter);
  const comb = add(revolveLoop(lin, CUT.inner[0], CUT.inner[1], sweep(CUT.inner, SEG), true), 'liner', 'combustor'); G.comb = comb; add(cutFaces(lin, CUT.inner[0], CUT.inner[1]), 'cutCore', 'combustor');
  /* exhaust plug */
  const pl = EP.plug.map(p => p.slice()); pl.unshift([pl[0][0], 0]); const plL = sArea(pl) < 0 ? pl.reverse() : pl;
  add(revolveLoop(plL, 0, 360, SEG, true), 'plug', 'nozzle');
  /* pylon: a swept aerofoil fairing up to a faired wing underside */
  const top = 1.78 * 1;
  const pyl = loftBlade([{ r: top - .25, chord: 2.6, stagger: 0, camber: 0, tc: .07, sweep: .55 }, { r: top + .25, chord: 2.9, stagger: 0, camber: 0, tc: .075, sweep: .75 }, { r: top + .75, chord: 3.3, stagger: 0, camber: 0, tc: .08, sweep: 1.0 }], 6, 10);
  const pm = new T3.Mesh(pyl, mat3('paint')); pm.rotation.y = 0; pm.position.set(.0, 0, 0); body.add(tagPart(pm, 'pylon'));
  const wing = loftBlade([{ r: -2.0, chord: 3.7, stagger: 0, camber: 4, tc: .09, sweep: 1.45 }, { r: 0, chord: 4.4, stagger: 0, camber: 4, tc: .1, sweep: 1.15 }, { r: 2.0, chord: 3.7, stagger: 0, camber: 4, tc: .09, sweep: 1.45 }], 7, 12);
  const wm = new T3.Mesh(wing, mat3('wing')); wm.rotation.x = -PI / 2; wm.position.set(.2, top + .78, 0); body.add(tagPart(wm, 'pylon')); G.wing = wm;
  /* FADEC on the fan case, a data plate, a fuel pipe */
  const fx = KX(-3.0), fr = radiusAt('cowlOut', fx);
  const fadec = add(new T3.BoxGeometry(.42, .12, .28), 'fadec', 'fadec'); const ph = 205 * DEG; fadec.position.set(fx, -(fr + .05) * Math.sin(ph), (fr + .05) * Math.cos(ph)); fadec.rotation.set(ph, 0, 0);
  const pipeCurve = new T3.CatmullRomCurve3([new T3.Vector3(.85, top + .7, .12), new T3.Vector3(.85, top - .1, .12), new T3.Vector3(.75, 1.15, .45), new T3.Vector3(.6, .72, .5)]);
  G.pipeMat = new T3.MeshStandardMaterial({ color: col('#6b7480'), emissive: col('#3f9cff'), emissiveIntensity: 0, metalness: .6, roughness: .4 });
  add(new T3.TubeGeometry(pipeCurve, 24, .035, 8), G.pipeMat, 'pipe');
  G.ghostables = [G.nacelle, G.core, coreCase, pm, wm, nacCut];
  /* floor: soft contact shadow under the nacelle */
  const sh = contactShadow(7.2, 3.6, .9); sh.position.set(.9, .004, 0); E.add(sh); G.engShadow = sh;
  return E;
}
function inSweep(p, a) { p = ((p % 360) + 360) % 360; return p >= a[0] && p <= a[1]; }
function layFan(n) { const im = G.fanIM, M4 = new T3.Matrix4(); im.count = n; for (let i = 0; i < n; i++) { M4.makeRotationX(i * 2 * PI / n); im.setMatrixAt(i, M4); } im.instanceMatrix.needsUpdate = true; G.fanN = n; }

/* ---------- a fan blade rooted in its slotted disc sector (f6, f10, f11 reuse the engine's blade) ---------- */
function bladeOnDisc(o) {
  o = o || {}; const g = new T3.Group(); const nb = o.n || 1, pitch = 2 * PI / 18;
  const rRim = .44, rIn = .31, dep = .36; /* disc sector in the plane of rotation, extruded along the axis */
  const a0 = PI / 2 - pitch * (nb / 2 + .5), a1 = PI / 2 + pitch * (nb / 2 + .5);
  const P = (r, a) => new T3.Vector2(r * Math.cos(a), r * Math.sin(a));
  const centres = []; for (let i = 0; i < nb; i++) centres.push(PI / 2 + (i - (nb - 1) / 2) * pitch);
  const SLOT = [[.035, 0], [.056, -.058], [.03, -.086], [-.03, -.086], [-.056, -.058], [-.035, 0]], hw = .04 / rRim;
  const pts = [P(rIn, a0), P(rRim, a0)]; const N = 10 * nb;
  for (let k = 1; k < N; k++) { const a = a0 + (a1 - a0) * k / N; const c = centres.find(cc => Math.abs(a - cc) < hw); if (c != null) { if (!pts._done || !pts._done.has(c)) { (pts._done = pts._done || new Set()).add(c); const rot = c - PI / 2; SLOT.forEach(([sx, sy]) => { const y = rRim + sy; pts.push(new T3.Vector2(sx * Math.cos(rot) - y * Math.sin(rot), sx * Math.sin(rot) + y * Math.cos(rot))); }); } continue; } pts.push(P(rRim, a)); }
  pts.push(P(rRim, a1), P(rIn, a1)); for (let k = N; k >= 0; k--) pts.push(P(rIn, a0 + (a1 - a0) * k / N));
  const dg = new T3.ExtrudeGeometry(new T3.Shape(pts), { depth: dep, bevelEnabled: true, bevelThickness: .008, bevelSize: .006, bevelSegments: 1, curveSegments: 4 }); dg.translate(0, 0, -dep / 2); dg.rotateY(PI / 2);
  const disc = new T3.Mesh(dg, mat3('disc')); g.add(tagPart(disc, 'disc'));
  const blades = [], roots = [];
  centres.forEach((c, i) => {
    const bg = new T3.Group(); bg.rotation.x = c - PI / 2; g.add(bg);
    const root = new T3.Shape([[-.032, 0], [-.052, -.056], [-.028, -.082], [.028, -.082], [.052, -.056], [.032, 0], [.03, .03], [-.03, .03]].map(([x, y]) => new T3.Vector2(x, y + rRim)));
    const rg = new T3.ExtrudeGeometry(root, { depth: dep * .98, bevelEnabled: false }); rg.translate(0, 0, -dep * .49); rg.rotateY(PI / 2);
    const rm = new T3.Mesh(rg, mat3('ti')); bg.add(tagPart(rm, 'fan')); roots.push(rm);
    const pf = new T3.Mesh(new T3.BoxGeometry(dep * 1.02, .022, pitch * rRim * .97), mat3('ti')); pf.position.y = rRim + .02; bg.add(tagPart(pf, 'fan'));
    const geo = o.own && i === (nb >> 1) ? fanBladeGeom(false) : (G.fanGeo || fanBladeGeom(false));
    const m = new T3.Mesh(geo, o.mat || G.fanMat || mat3('ti')); bg.add(tagPart(m, 'fan')); blades.push(m);
  });
  g.userData.blades = blades; g.userData.disc = disc; g.userData.roots = roots;
  return g;
}
