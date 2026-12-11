/* ===== Lifted verbatim from knowledge-tree/index.html (One Breath): ramp, engine profile, shells, blades, build, effects, renderer ===== */
const RAMP = [[0, '#3f9cff'], [.15, '#8fd0ff'], [.37, '#ffd9a0'], [.60, '#ff9a3c'], [.82, '#ff4f00'], [1, '#fff1d6']]
  .map(([t, h]) => [t, parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
const tOfT = T => clamp((T - 15) / 1585, 0, 1);
function rampRGB(t) {
  t = clamp(t, 0, 1);
  for (let i = 1; i < RAMP.length; i++) if (t <= RAMP[i][0]) {
    const a = RAMP[i - 1], b = RAMP[i], k = (t - a[0]) / (b[0] - a[0]);
    return [lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k)];
  }
  return RAMP[RAMP.length - 1].slice(1);
}
/* ================================================================
   02 geometry maths: the profile table (single source of truth),
   smoothing, radiusAt, offsetLoop, aerofoils, row tables
   ================================================================ */
const PROFILE = {
  lip: [[-5.00,1.93],[-4.96,2.01],[-4.80,2.10],[-4.55,2.17],[-4.25,2.22],
        [-4.25,1.89],[-4.50,1.84],[-4.70,1.82],[-4.90,1.85],[-4.98,1.89]],
  fanCaseIn: [[-4.25,1.89],[-3.90,1.97],[-3.75,2.00],[-3.20,2.00],[-2.60,1.99],
              [-1.80,1.97],[-0.80,1.92],[0.00,1.86],[0.60,1.80]],
  cowlOut: [[-4.25,2.22],[-3.50,2.30],[-2.60,2.30],[-1.50,2.26],[-0.50,2.14],
            [0.20,1.98],[0.60,1.89]],
  spinner: [[-4.45,0.00],[-4.40,0.10],[-4.25,0.27],[-4.05,0.42],[-3.85,0.52],[-3.78,0.55]],
  fanHub:  [[-3.78,0.55],[-3.25,0.70]],
  coreCowlOut: [[-2.98,0.95],[-2.92,1.02],[-2.60,1.12],[-2.00,1.21],[-1.20,1.26],[0.00,1.28],
                [0.60,1.26],[1.40,1.30],[2.20,1.32],[2.70,1.27],[3.00,1.15],[3.30,1.00]],
  coreOuter: [[-2.98,0.95],[-2.90,0.92],[-2.30,0.88],[-2.10,0.85],[-1.90,0.82],[-1.00,0.78],
              [-0.15,0.76],[0.05,0.98],[0.85,0.98],[1.00,0.88],[1.40,0.92],[1.50,0.94],
              [2.00,1.04],[2.60,1.15],[2.70,1.15],[3.00,1.06],[3.30,0.96]],
  coreInner: [[-3.20,0.70],[-2.90,0.70],[-2.30,0.70],[-2.10,0.62],[-1.90,0.52],[-1.40,0.58],
              [-0.80,0.64],[-0.15,0.68],[0.05,0.46],[0.85,0.46],[1.00,0.62],[1.40,0.62],
              [1.50,0.62],[2.60,0.60],[2.70,0.60]],
  plug: [[2.70,0.60],[2.95,0.60],[3.30,0.52],[3.80,0.32],[4.30,0.10],[4.50,0.00]],
  linerOuter: [[0.14,0.82],[0.22,0.90],[0.75,0.90],[0.98,0.87]],
  linerInner: [[0.14,0.62],[0.22,0.54],[0.75,0.54],[0.98,0.63]],
  linerDome:  [[0.14,0.62],[0.14,0.82]],
  lpShaft: { x0:-3.60, x1:2.62, rOut:0.11, rIn:0.07 },
  hpShaft: { x0:-1.90, x1:1.40, rOut:0.20, rIn:0.16 }
};
const CORNER_X = { coreOuter: [-0.15, 0.05, 0.85, 1.00], coreInner: [-0.15, 0.05, 0.85, 1.00] };

/* centripetal Catmull-Rom, 6 samples per segment, sharp at given points */
function crPiece(P) {
  if (P.length < 3) return P.map(p => p.slice());
  const out = [], n = P.length;
  const get = i => i < 0 ? [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]] : i >= n ? [2 * P[n - 1][0] - P[n - 2][0], 2 * P[n - 1][1] - P[n - 2][1]] : P[i];
  const tj = (ti, a, b) => ti + Math.pow(Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6, 0.5);
  for (let i = 0; i < n - 1; i++) {
    const p0 = get(i - 1), p1 = P[i], p2 = P[i + 1], p3 = get(i + 2);
    const t0 = 0, t1 = tj(t0, p0, p1), t2 = tj(t1, p1, p2), t3 = tj(t2, p2, p3);
    for (let s = 0; s < 6; s++) {
      const t = t1 + (t2 - t1) * s / 6;
      const L = (a, b, ta, tb) => [((tb - t) * a[0] + (t - ta) * b[0]) / (tb - ta), ((tb - t) * a[1] + (t - ta) * b[1]) / (tb - ta)];
      const A1 = L(p0, p1, t0, t1), A2 = L(p1, p2, t1, t2), A3 = L(p2, p3, t2, t3);
      const B1 = L(A1, A2, t0, t2), B2 = L(A2, A3, t1, t3);
      out.push(L(B1, B2, t1, t2));
    }
  }
  out.push(P[n - 1].slice());
  return out;
}
function smoothLine(P, corners) {
  corners = corners || [];
  const cut = [0];
  P.forEach((p, i) => { if (i > 0 && i < P.length - 1 && corners.some(c => Math.abs(c - p[0]) < 1e-6)) cut.push(i); });
  cut.push(P.length - 1);
  let out = [];
  for (let k = 0; k < cut.length - 1; k++) {
    const piece = crPiece(P.slice(cut[k], cut[k + 1] + 1));
    out = out.concat(k ? piece.slice(1) : piece);
  }
  return out;
}
const L = {};
['fanCaseIn', 'cowlOut', 'spinner', 'coreCowlOut', 'coreOuter', 'coreInner', 'plug', 'linerOuter', 'linerInner'].forEach(k => L[k] = smoothLine(PROFILE[k], CORNER_X[k]));
L.fanHub = PROFILE.fanHub.map(p => p.slice());
L.linerDome = PROFILE.linerDome.map(p => p.slice());
/* lip loop: smooth the curved part, keep the two joints at x = -4.25 sharp */
L.lip = (() => { const P = PROFILE.lip; const open = [5, 6, 7, 8, 9, 0, 1, 2, 3, 4].map(i => P[i]); return smoothLine(open); })();

function radiusAt(line, x) {
  if (typeof line === 'string') line = L[line];
  const n = line.length;
  if (x <= line[0][0]) return line[0][1];
  if (x >= line[n - 1][0]) return line[n - 1][1];
  let lo = 0, hi = n - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (line[m][0] <= x) lo = m; else hi = m; }
  const a = line[lo], b = line[hi], dx = b[0] - a[0];
  return dx < 1e-9 ? Math.max(a[1], b[1]) : a[1] + (b[1] - a[1]) * (x - a[0]) / dx;
}
function sliceLine(line, x0, x1) {
  const out = [[x0, radiusAt(line, x0)]];
  line.forEach(p => { if (p[0] > x0 + 1e-6 && p[0] < x1 - 1e-6) out.push(p.slice()); });
  out.push([x1, radiusAt(line, x1)]);
  /* keep vertical steps (two points at the same x): radiusAt picks max, so rebuild from the original where needed */
  return out;
}
/* remove nearly collinear points to keep the triangle budget */
function simplify(P, tol) {
  if (P.length < 3) return P;
  const keep = new Array(P.length).fill(false); keep[0] = keep[P.length - 1] = true;
  (function rec(a, b) {
    let md = 0, mi = -1; const [x0, y0] = P[a], [x1, y1] = P[b]; const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1e-9;
    for (let i = a + 1; i < b; i++) { const d = Math.abs(dy * P[i][0] - dx * P[i][1] + x1 * y0 - y1 * x0) / len; if (d > md) { md = d; mi = i; } }
    if (md > tol) { keep[mi] = true; rec(a, mi); rec(mi, b); }
  })(0, P.length - 1);
  return P.filter((p, i) => keep[i]);
}
function simplifyClosed(P, tol) {
  let k = 1, md = 0; P.forEach((p, i) => { const d = Math.hypot(p[0] - P[0][0], p[1] - P[0][1]); if (d > md) { md = d; k = i; } });
  const a = simplify(P.slice(0, k + 1), tol), b = simplify(P.slice(k).concat([P[0]]), tol);
  return a.concat(b.slice(1, -1));
}
const signedArea = P => { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };

/* offset a line by thickness to one side (+1 outward = larger r, -1 inward) and close it.
   Returns {pts, tags}: tags[i] describes edge i -> i+1: 'a' base line, 'b' offset line, 'e' end cap */
function offsetLoop(line, th, side) {
  const n = line.length, off = [];
  const segN = i => { const dx = line[i + 1][0] - line[i][0], dr = line[i + 1][1] - line[i][1], l = Math.hypot(dx, dr) || 1e-9; return [-dr / l, dx / l]; };
  for (let i = 0; i < n; i++) {
    let nx, nr;
    if (i === 0) [nx, nr] = segN(0); else if (i === n - 1) [nx, nr] = segN(n - 2);
    else {
      const a = segN(i - 1), b = segN(i); nx = a[0] + b[0]; nr = a[1] + b[1]; const l = Math.hypot(nx, nr) || 1e-9; nx /= l; nr /= l;
      const c = Math.max(0.5, nx * b[0] + nr * b[1]); nx /= c; nr /= c;
    }
    off.push([line[i][0] + nx * th * side, Math.max(0, line[i][1] + nr * th * side)]);
  }
  let pts = line.map(p => p.slice()).concat(off.slice().reverse());
  let tags = [];
  for (let i = 0; i < n - 1; i++) tags.push('a');
  tags.push('e');
  for (let i = 0; i < n - 1; i++) tags.push('b');
  tags.push('e');
  if (signedArea(pts) < 0) { pts = pts.reverse(); const t = tags.slice(0, -1).reverse(); t.push(tags[tags.length - 1]); tags = t; }
  return { pts, tags, base: line, off };
}
/* closed loop from two lines over the same x range: lower line forward, upper line back */
function bandLoop(lower, upper) {
  const up = upper.slice(); if (Math.hypot(up[0][0] - lower[0][0], up[0][1] - lower[0][1]) < 1e-9) up.shift();
  const pts = lower.map(p => p.slice()).concat(up.reverse().map(p => p.slice()));
  const tags = pts.map((p, i) => i < lower.length - 1 ? 'a' : 'b');
  return { pts, tags };
}
/* solid closed to the axis under a line */
function axisLoop(line) {
  const pts = [[line[0][0], 0]].concat(line.filter(p => true).map(p => p.slice()));
  if (line[line.length - 1][1] > 1e-6) pts.push([line[line.length - 1][0], 0]);
  const tags = pts.map(() => 'a');
  return { pts: signedArea(pts) < 0 ? pts.reverse() : pts, tags };
}
const rectLoop = (x0, x1, r0, r1) => ({ pts: [[x0, r0], [x1, r0], [x1, r1], [x0, r1]], tags: ['a', 'e', 'b', 'e'] });

/* ---------- aerofoil section (§4.6) ---------- */
function section(chord, staggerDeg, camberDeg, tc, n) {
  const m = 0.5 * Math.tan(camberDeg * Math.PI / 180 / 4);
  const up = [], lo = [], us = [];
  for (let k = 0; k <= n; k++) {
    const u = (1 - Math.cos(Math.PI * k / n)) / 2;
    const yc = 4 * m * u * (1 - u);
    const yt = 5 * tc * (0.2969 * Math.sqrt(u) - 0.1260 * u - 0.3516 * u * u + 0.2843 * u * u * u - 0.1036 * u * u * u * u);
    up.push([u, yc + yt]); lo.push([u, yc - yt]); us.push(u);
  }
  const s = staggerDeg * Math.PI / 180, cs = Math.cos(s), sn = Math.sin(s);
  const loop = [], uu = [];
  const put = (p, u) => { const x = p[0] - 0.5, y = p[1]; loop.push([chord * (x * cs - y * sn), chord * (x * sn + y * cs)]); uu.push(u); };
  for (let k = 0; k <= n; k++) put(up[k], us[k]);
  for (let k = n - 1; k >= 1; k--) put(lo[k], us[k]);
  return { loop, u: uu, n };
}
const quad3 = (h, m, t, s) => h * (2 * s - 1) * (s - 1) + m * 4 * s * (1 - s) + t * s * (2 * s - 1);

/* loft: returns plain arrays {pos, idx, lead} in local frame (a=+X, span=+Y, b=+Z) */
function loftBlade(P, J, n, opts) {
  opts = opts || {};
  const pos = [], idx = [], lead = [];
  const rings = [];
  for (let j = 0; j < J; j++) {
    const s = j / (J - 1);
    const q = k => quad3(P[k][0], P[k][1], P[k][2], s);
    const sec = section(q('chord'), q('stagger'), q('camber'), q('tc'), n);
    const span = P.radius ? q('radius') : s;
    const sw = P.sweep ? q('sweep') : 0, ln = P.lean ? q('lean') : 0;
    const ring = [];
    sec.loop.forEach((p, k) => {
      let a = p[0] + sw + (opts.x || 0), b = p[1] + ln, y = span, z = b;
      if (opts.wrap) { y = span * Math.cos(b / span); z = span * Math.sin(b / span); }
      ring.push(pos.length / 3); pos.push(a, y, z); lead.push(sec.u[k] < 0.08 ? 1 : 0);
    });
    rings.push(ring);
  }
  const M = rings[0].length;
  for (let j = 0; j < J - 1; j++) for (let k = 0; k < M; k++) {
    const a = rings[j][k], b = rings[j][(k + 1) % M], c = rings[j + 1][(k + 1) % M], d = rings[j + 1][k];
    idx.push(a, d, b, b, d, c);
  }
  /* caps with their own vertices (hard edge): pair upper[k] with lower[k] */
  const cap = (ring, flip) => {
    const base = pos.length / 3;
    ring.forEach(i => { pos.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); lead.push(lead[i]); });
    const U = k => base + k, Lo = k => k === 0 ? base : k === n ? base + n : base + 2 * n - k;
    for (let k = 0; k < n; k++) {
      const t1 = [U(k), U(k + 1), Lo(k + 1)], t2 = [U(k), Lo(k + 1), Lo(k)];
      [t1, t2].forEach(t => { if (t[0] === t[1] || t[1] === t[2] || t[0] === t[2]) return; if (flip) idx.push(t[0], t[2], t[1]); else idx.push(t[0], t[1], t[2]); });
    }
  };
  cap(rings[J - 1], false);
  if (opts.rootCap !== false) cap(rings[0], true);
  return { pos, idx, lead };
}

/* blade families (unit blades: chord 1, span 0..1) */
const FAM = {
  compR: { chord: [1, 1, 1], stagger: [30, 41, 52], camber: [30, 21, 12], tc: [.08, .06, .04] },
  compS: { chord: [1, 1, 1], stagger: [-22, -28, -34], camber: [34, 30, 26], tc: [.07, .065, .06] },
  turbR: { chord: [1, 1, 1], stagger: [-26, -35, -44], camber: [85, 72.5, 60], tc: [.18, .15, .12] },
  turbV: { chord: [1, 1, 1], stagger: [36, 38, 40], camber: [70, 66, 62], tc: [.16, .15, .14] },
  strut: { chord: [1, 1, 1], stagger: [0, 0, 0], camber: [0, 0, 0], tc: [.2, .2, .2] }
};
const FANP = { radius: [.52, 1.25, 1.985], chord: [.46, .58, .50], stagger: [18, 42, 60], camber: [38, 16, 4], tc: [.10, .05, .025], sweep: [0, -.04, .05], lean: [0, .05, .12] };
const OGVP = { radius: [0, 0, 0], chord: [.30, .30, .30], stagger: [-10, -12, -14], camber: [34, 34, 34], tc: [.07, .07, .07], sweep: [0, 0, 0], lean: [0, .05, .10] };
const FAN_X = -3.51;

/* ---------- blade rows (§4.6) ---------- */
const ROWS = [];
(() => {
  const add = (o) => ROWS.push(o);
  [-2.82, -2.62, -2.42].forEach((x, i) => add({ fam: 'compR', mesh: 'boostR', spool: 'LP', grp: 'gBooster', part: 'compressor', rotor: true, x, count: [58, 62, 66][i], chord: .085 }));
  [-2.72, -2.52, -2.32].forEach((x, i) => add({ fam: 'compS', mesh: 'compS', spool: null, grp: 'gBooster', part: 'compressor', rotor: false, x, count: [70, 74, 78][i], chord: .07 }));
  for (let i = 0; i < 9; i++) {
    const x = -1.82 + 0.185 * i;
    add({ fam: 'compR', mesh: 'hpcR', spool: 'HP', grp: 'gHPC', part: 'compressor', rotor: true, x, count: [28, 34, 40, 46, 52, 58, 64, 68, 72][i], chord: lerp(.085, .055, i / 8), hpc: i });
    add({ fam: 'compS', mesh: 'compS', spool: null, grp: 'gHPC', part: 'compressor', rotor: false, x: x + 0.0925, count: [36, 42, 48, 54, 60, 66, 72, 76, 80][i], chord: lerp(.065, .045, i / 8) });
  }
  [1.04, 1.24].forEach((x, i) => add({ fam: 'turbV', mesh: 'turbV', spool: null, grp: 'gHPT', part: 'turbine', rotor: false, x, count: [40, 44][i], chord: .1, hot: 1 }));
  [1.13, 1.33].forEach((x, i) => add({ fam: 'turbR', mesh: 'hptR', spool: 'HP', grp: 'gHPT', part: 'turbine', rotor: true, x, count: [64, 68][i], chord: .085, hot: 1 }));
  for (let i = 0; i < 5; i++) add({ fam: 'turbV', mesh: 'turbV', spool: null, grp: 'gLPT', part: 'turbine', rotor: false, x: 1.55 + 0.225 * i, count: [70, 74, 78, 82, 86][i], chord: .105 });
  for (let i = 0; i < 5; i++) add({ fam: 'turbR', mesh: 'lptR', spool: 'LP', grp: 'gLPT', part: 'turbine', rotor: true, x: 1.66 + 0.225 * i, count: [84, 88, 92, 96, 100][i], chord: .11 });
  add({ fam: 'strut', mesh: 'strut', spool: null, grp: 'gNozzle', part: 'nozzle', rotor: false, x: 2.82, count: 12, chord: .22 });
})();
const hubR = x => x > 2.70 ? radiusAt('plug', x) : radiusAt('coreInner', x);
function rowRadii(r) {
  const hi = hubR(r.x), ho = radiusAt('coreOuter', r.x);
  if (r.rotor) return { hub: hi - 0.012, tip: ho - 0.012 };
  const c = r.chord / 2;
  return { hub: hi + 0.012, tip: Math.min(ho, radiusAt('coreOuter', r.x - c), radiusAt('coreOuter', r.x + c)) };
}
const OGV_X = -2.40;
const ogvRadii = () => ({ hub: radiusAt('coreCowlOut', OGV_X), tip: radiusAt('fanCaseIn', OGV_X) });

/* kept sweeps of the stepped cutaway (degrees) */
const WEDGE = { full: [0, 360], outer: [150, 360], inner: [105, 360] };
const inKept = (phiDeg, w) => { const k = WEDGE[w]; return phiDeg >= k[0] - 1e-6 && phiDeg <= k[1] + 1e-6; };
function staticPhis(count, low) {
  const out = [0];
  for (let i = 0; i < count; i++) { const p = 360 * i / count; if (p >= 105 && p < 360 && (!low || i % 2 === 0)) out.push(p); }
  return out;
}

/* gas temperature along the core and bypass at throttle th (§4.11) */
const CORE_KN = [[-3.8, 15], [-3.0, 50], [-0.15, 600], [0.6, 1600], [2.7, 650], [3.3, 550]];
function coreTempAt(x, th) {
  const k = 0.5 + 0.5 * th; const f = T => 15 + (T - 15) * k;
  if (x <= CORE_KN[0][0]) return 15;
  for (let i = 1; i < CORE_KN.length; i++) if (x <= CORE_KN[i][0]) { const a = CORE_KN[i - 1], b = CORE_KN[i]; return f(lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0]))); }
  return f(550);
}
const bypassTempAt = (x, th) => x < -3.5 ? 15 : 15 + 35 * (0.5 + 0.5 * th);

/* 2D boxes per stop for the section view (§4.15): [x0,x1,y0,y1] in section coords (y = -r up) */
const STOP2D = [[-5.4, -3.4, -2.5, 2.5], [-4.6, -1.8, -2.4, 2.4], [-3.2, 0.1, -1.35, 0.05], [-0.5, 1.4, -1.15, -0.35], [0.7, 3.1, -1.4, -0.25], [2.2, 5.4, -1.8, 1.8], [-5.6, 5.4, -2.7, 2.7], [-3.3, -1.9, -2.6, -1.7]];

/* ================================================================
   03 shells and bodies (pure data from the profile table)
   and the 2D section drawing (§4.15)
   ================================================================ */
const ENAMEL = { cold: '#3c6ea8', amber: '#c9963a', red: '#c4472b' };
function splitLoopX(lineName, x0, x1, th, side) { return offsetLoop(sliceLine(L[lineName], x0, x1), th, side); }
const BEARINGS = [[-3.05, .20], [-2.00, .26], [1.45, .22], [2.75, .18]];
const SHELLS = (() => {
  const S = [];
  const add = o => S.push(Object.assign({ role: 'static', spool: null }, o));
  add({ id: 'lipRing', grp: 'gNacelle', part: 'inlet', loop: { pts: L.lip.map(p => p.slice()), tags: L.lip.map(() => 'a') }, wedge: 'full', mat: 'alu', cut: null, x0: -5, x1: -4.25 });
  add({ id: 'fanCaseA', grp: 'gNacelle', part: 'inlet', loop: splitLoopX('fanCaseIn', -4.25, -3.9, .05, 1), wedge: 'inner', mat: 'ti', gas: 'liner', cut: 'cold', x0: -4.25, x1: -3.9 });
  add({ id: 'fanCaseB', grp: 'gNacelle', part: 'fan', loop: splitLoopX('fanCaseIn', -3.9, 0.6, .05, 1), wedge: 'inner', mat: 'ti', gas: 'liner', cut: 'cold', x0: -3.9, x1: 0.6, bypass: 1 });
  add({ id: 'fanCowl', grp: 'gCowls', part: 'fan', loop: offsetLoop(L.cowlOut, .035, -1), wedge: 'outer', mat: 'paint', cut: 'cold', x0: -4.25, x1: 0.6, bypass: 1 });
  [[-2.98, -0.15, 'compressor', 'cold'], [-0.15, 1.0, 'combustor', 'red'], [1.0, 2.7, 'turbine', 'red'], [2.7, 3.3, 'nozzle', 'red']].forEach(([a, b, p, c], i) =>
    add({ id: 'coreCowl' + i, grp: 'gCowls', part: p, loop: splitLoopX('coreCowlOut', a, b, .035, -1), wedge: 'outer', mat: 'paintSatin', cut: c, x0: a, x1: b, bypass: i === 0 ? 1 : 0 }));
  add({ id: 'boosterCase', grp: 'gBooster', part: 'compressor', loop: splitLoopX('coreOuter', -2.98, -1.90, .05, 1), wedge: 'inner', mat: 'ti', cut: 'cold', x0: -2.98, x1: -1.9 });
  add({ id: 'hpcCase', grp: 'gHPC', part: 'compressor', loop: splitLoopX('coreOuter', -1.90, -0.15, .05, 1), wedge: 'inner', mat: 'steel', cut: 'amber', x0: -1.9, x1: -0.15 });
  add({ id: 'combCaseOuter', grp: 'gComb', part: 'combustor', loop: splitLoopX('coreOuter', -0.15, 1.00, .05, 1), wedge: 'inner', mat: 'nickel', cut: 'red', x0: -0.15, x1: 1 });
  add({ id: 'combCaseInner', grp: 'gComb', part: 'combustor', loop: splitLoopX('coreInner', -0.15, 1.00, .04, -1), wedge: 'inner', mat: 'nickel', cut: 'red', x0: -0.15, x1: 1 });
  add({ id: 'linerOuter', grp: 'gComb', part: 'combustor', loop: offsetLoop(L.linerOuter, .022, 1), wedge: 'inner', mat: 'liner', cut: 'liner', x0: .14, x1: .98, liner: 1 });
  add({ id: 'linerInner', grp: 'gComb', part: 'combustor', loop: offsetLoop(L.linerInner, .022, -1), wedge: 'inner', mat: 'liner', cut: 'liner', x0: .14, x1: .98, liner: 1 });
  add({ id: 'linerDome', grp: 'gComb', part: 'combustor', loop: offsetLoop(L.linerDome, .022, 1), wedge: 'inner', mat: 'liner', cut: 'liner', x0: .118, x1: .14, liner: 1 });
  add({ id: 'turbCaseF', grp: 'gHPT', part: 'turbine', loop: splitLoopX('coreOuter', 1.00, 1.45, .05, 1), wedge: 'inner', mat: 'nickel', tint: 1, cut: 'red', x0: 1, x1: 1.45 });
  add({ id: 'turbCaseR', grp: 'gLPT', part: 'turbine', loop: splitLoopX('coreOuter', 1.45, 2.70, .05, 1), wedge: 'inner', mat: 'nickel', tint: 1, cut: 'red', x0: 1.45, x1: 2.7 });
  add({ id: 'coreNozzle', grp: 'gNozzle', part: 'nozzle', loop: splitLoopX('coreOuter', 2.70, 3.30, .035, 1), wedge: 'inner', mat: 'nickel', tint: 1, cut: 'red', x0: 2.7, x1: 3.3 });
  add({ id: 'plug', grp: 'gNozzle', part: 'nozzle', loop: axisLoop(L.plug), wedge: 'full', mat: 'nickel', tint: 1, cut: null, x0: 2.7, x1: 4.5 });
  add({ id: 'splitter', grp: 'gBooster', part: 'compressor', loop: bandLoop(sliceLine(L.coreOuter, -2.98, -2.60), sliceLine(L.coreCowlOut, -2.98, -2.60)), wedge: 'outer', mat: 'ti', cut: 'cold', x0: -2.98, x1: -2.6 });
  /* rotor bodies */
  add({ id: 'spinner', grp: 'gFan', part: 'fan', loop: axisLoop(L.spinner), wedge: 'full', mat: 'composite', cut: null, role: 'rotor', spool: 'LP', x0: -4.45, x1: -3.78 });
  add({ id: 'fanDisc', grp: 'gFan', part: 'fan', loop: { pts: [[-3.78, .11], [-3.25, .11], [-3.25, .70], [-3.78, .55]], tags: ['a', 'a', 'a', 'a'] }, wedge: 'full', mat: 'ti', cut: null, role: 'rotor', spool: 'LP', x0: -3.78, x1: -3.25 });
  add({ id: 'boosterDrum', grp: 'gBooster', part: 'compressor', loop: splitLoopX('coreInner', -2.90, -2.30, .05, -1), wedge: 'full', mat: 'ti', cut: null, role: 'rotor', spool: 'LP', x0: -2.9, x1: -2.3 });
  add({ id: 'boosterCone', grp: 'gBooster', part: 'compressor', loop: offsetLoop([[-2.30, .65], [-2.05, .11]], .03, 1), wedge: 'full', mat: 'ti', cut: null, role: 'rotor', spool: 'LP', x0: -2.3, x1: -2.05 });
  add({ id: 'hpcDrum', grp: 'gHPC', part: 'compressor', loop: splitLoopX('coreInner', -1.90, -0.15, .05, -1), wedge: 'full', mat: 'steel', cut: null, role: 'rotor', spool: 'HP', x0: -1.9, x1: -0.15 });
  ROWS.filter(r => r.hpc != null && r.rotor).forEach((r, i) => add({ id: 'hpcWeb' + i, grp: 'gHPC', part: 'compressor', loop: rectLoop(r.x - .015, r.x + .015, .20, radiusAt('coreInner', r.x) - .045), wedge: 'full', mat: 'steel', cut: null, role: 'rotor', spool: 'HP', x0: r.x - .015, x1: r.x + .015 }));
  [1.13, 1.33].forEach((c, i) => add({ id: 'hptDisc' + i, grp: 'gHPT', part: 'turbine', loop: { pts: [[c - .045, .24], [c + .045, .24], [c + .0175, .42], [c + .035, .61], [c - .035, .61], [c - .0175, .42]], tags: ['a', 'a', 'a', 'a', 'a', 'a'] }, wedge: 'full', mat: 'nickel', cut: null, role: 'rotor', spool: 'HP', x0: c - .045, x1: c + .045 }));
  add({ id: 'lptDrum', grp: 'gLPT', part: 'turbine', loop: splitLoopX('coreInner', 1.50, 2.60, .04, -1), wedge: 'full', mat: 'nickel', cut: null, role: 'rotor', spool: 'LP', x0: 1.5, x1: 2.6 });
  add({ id: 'lptCone', grp: 'gLPT', part: 'turbine', loop: offsetLoop([[1.60, .56], [1.45, .11]], .03, 1), wedge: 'full', mat: 'nickel', cut: null, role: 'rotor', spool: 'LP', x0: 1.45, x1: 1.6 });
  const lp = PROFILE.lpShaft, hp = PROFILE.hpShaft;
  add({ id: 'lpShaft', grp: 'gShaft', part: 'shafts', loop: rectLoop(lp.x0, lp.x1, lp.rIn, lp.rOut), wedge: 'full', mat: 'steel', cut: null, role: 'rotor', spool: 'LP', x0: lp.x0, x1: lp.x1 });
  add({ id: 'hpShaft', grp: 'gShaft', part: 'shafts', loop: rectLoop(hp.x0, hp.x1, hp.rIn, hp.rOut), wedge: 'full', mat: 'steel', cut: null, role: 'rotor', spool: 'HP', x0: hp.x0, x1: hp.x1 });
  BEARINGS.forEach(([x, r], i) => add({ id: 'race' + i, grp: 'gShaft', part: 'shafts', loop: rectLoop(x - .015, x + .015, r, r + .05), wedge: 'full', mat: 'bolt', cut: null, role: 'bearing', x0: x - .015, x1: x + .015 }));
  return S;
})();
const FLANGES = [[-1.90, 'gHPC', 'compressor'], [-0.15, 'gHPC', 'compressor'], [1.00, 'gComb', 'combustor'], [1.45, 'gHPT', 'turbine'], [2.70, 'gLPT', 'turbine']];
const EXPLODE = { gFan: -3.2, gNacelle: 0, gCowls: 0, gBooster: 0, gHPC: 0.9, gComb: 1.8, gHPT: 2.5, gLPT: 3.3, gNozzle: 4.3, gShaft: 0 };
const GROUPS = Object.keys(EXPLODE);

/* ---------- 2D section ---------- */
const SVGNS = 'http://www.w3.org/2000/svg';
const f3 = v => (Math.round(v * 1000) / 1000);
const pathOf = (pts, close) => 'M' + pts.map(p => f3(p[0]) + ',' + f3(-p[1])).join('L') + (close ? 'Z' : '');
function sectionShapes() {
  const out = [];
  const push = (o) => out.push(o);
  SHELLS.forEach(s => {
    if (s.role === 'bearing') { push({ grp: s.grp, part: 'shafts', d: pathOf(s.loop.pts, 1), fill: '#b9bec5', x0: s.x0, x1: s.x1, cls: 'shaft' }); return; }
    let fill = s.cut ? (ENAMEL[s.cut] || '#7a3a22') : '#8d949c';
    if (s.mat === 'alu') fill = '#c9ced4';
    if (s.mat === 'composite') fill = '#3a4048';
    if (s.mat === 'liner') fill = '#ff7a2e';
    if (s.role === 'rotor') fill = s.mat === 'nickel' ? '#8a847e' : s.mat === 'steel' ? '#8b929a' : '#9aa1a9';
    if (s.id === 'plug') fill = '#8a7f74';
    push({ grp: s.grp, part: s.part, d: pathOf(s.loop.pts, 1), fill, x0: s.x0, x1: s.x1, cls: (s.role === 'rotor' ? 'rot ' : '') + (s.spool ? 'sp' + s.spool : '') + (s.liner ? ' liner' : '') + (s.part === 'shafts' ? ' shaft' : '') + (s.grp === 'gCowls' || s.role === 'static' ? ' stat' : '') });
  });
  ROWS.forEach(r => {
    const q = rowRadii(r), hw = r.chord * 0.5;
    const pts = r.rotor ? [[r.x - hw, q.hub], [r.x + hw, q.hub], [r.x + hw * .8, q.tip], [r.x - hw * .9, q.tip]] : [[r.x - hw * .8, q.hub], [r.x + hw * .8, q.hub], [r.x + hw, q.tip], [r.x - hw, q.tip]];
    const fill = r.fam === 'turbR' ? 'url(#RAMPROW' + (r.x < 1.4 ? 'H' : 'L') + ')' : r.rotor ? '#a9b4c0' : '#5f6b78';
    push({ grp: r.grp, part: r.part, d: pathOf(pts, 1), fill, x0: r.x - hw, x1: r.x + hw, cls: (r.rotor ? 'rot blade sp' + r.spool : 'stat blade'), row: r });
  });
  const o = ogvRadii();
  push({ grp: 'gNacelle', part: 'fan', d: pathOf([[OGV_X - .13, o.hub], [OGV_X + .13, o.hub], [OGV_X + .15, o.tip], [OGV_X - .15, o.tip]], 1), fill: '#5f6b78', x0: -2.55, x1: -2.25, cls: 'stat blade' });
  push({ grp: 'gFan', part: 'fan', d: 'M-3.78,-0.55L-3.25,-0.70L-3.30,-1.985L-3.72,-1.985Q-3.9,-1.25,-3.78,-0.55Z', fill: '#aab3bd', x0: -3.85, x1: -3.25, cls: 'rot blade spLP fanb' });
  /* fuel nozzle in the section plane */
  push({ grp: 'gComb', part: 'combustor', d: pathOf([[0.085, 1.03], [0.115, 1.03], [0.175, 0.72], [0.145, 0.72]], 1), fill: '#b9bec5', x0: .08, x1: .18, cls: 'stat' });
  FLANGES.forEach(([x, g, p]) => { const r = radiusAt('coreOuter', x) + .05; push({ grp: g, part: p, d: pathOf([[x - .025, r], [x + .025, r], [x + .025, r + .03], [x - .025, r + .03]], 1), fill: '#7c838b', x0: x - .025, x1: x + .025, cls: 'stat' }); });
  return out;
}
let SHAPES = null;
function coreGradStops(th) {
  const xs = [-5.6, -3.8, -3.0, -1.6, -0.15, 0.2, 0.6, 1.0, 1.6, 2.7, 3.3, 5.4];
  return xs.map(x => [(x + 5.6) / 11, rampCSS(tOfT(coreTempAt(x, th)))]);
}
function bypassGradStops(th) { return [[0, rampCSS(0)], [(-3.6 + 5.6) / 11, rampCSS(0)], [(-3.2 + 5.6) / 11, rampCSS(tOfT(bypassTempAt(0, th)))], [1, rampCSS(tOfT(bypassTempAt(0, th)))]]; }
const gradDef = (id, stops) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="-5.6" y1="0" x2="5.4" y2="0">${stops.map(([o, c]) => `<stop offset="${f3(o)}" stop-color="${c}"/>`).join('')}</linearGradient>`;

/* gas path polygons (upper half) */
function gasPaths() {
  const xs = []; for (let x = -5.0; x <= 0.6001; x += 0.1) xs.push(x);
  const byLo = xs.map(x => [x, x < -3.78 ? Math.max(radiusAt('spinner', x), 0) : x < -2.98 ? (x < -3.25 ? radiusAt('fanHub', x) : radiusAt('coreInner', x)) : radiusAt('coreCowlOut', x)]);
  const byHi = xs.map(x => [x, x < -4.25 ? radiusAt(L.lip.slice(0, 26).sort((a, b) => a[0] - b[0]), x) : radiusAt('fanCaseIn', x)]);
  const bypass = pathOf(byLo.concat(byHi.reverse()), 1);
  const cx = []; for (let x = -2.98; x <= 3.3001; x += 0.05) cx.push(x);
  const cLo = cx.map(x => [x, x <= 2.7 ? radiusAt('coreInner', x) : radiusAt('plug', x)]);
  const cHi = cx.map(x => [x, radiusAt('coreOuter', x)]);
  const core = pathOf(cLo.concat(cHi.reverse()), 1);
  return { bypass, core };
}
function flowPaths() {
  const out = [];
  [0.3, 0.7].forEach(f => { const pts = []; for (let x = -5.6; x <= 5.4; x += 0.1) pts.push([x, ribbonR(x, false, f)]); out.push({ d: pathOf(pts), core: 0 }); });
  [0.5].forEach(f => { const pts = []; for (let x = -5.6; x <= 5.4; x += 0.1) pts.push([x, ribbonR(x, true, f)]); out.push({ d: pathOf(pts), core: 1 }); });
  return out;
}
/* ribbon radius along x for a streamline at fraction f (§4.11) */
function ribbonR(x, core, f) {
  const lipIn = 1.84;
  if (!core) {
    if (x <= -4.25) { const s = 1 + 0.25 * smooth(clamp((-4.25 - x) / 2.15, 0, 1)); return lerp(0.97 * 0.6, lipIn, f) * s; }
    if (x < -2.98) { const lo = lerp(0.97 * 0.6, 0.97, smooth(clamp((x + 4.25) / 1.27, 0, 1))); return lerp(lo, radiusAt('fanCaseIn', x), f); }
    if (x <= 0.6) return lerp(radiusAt('coreCowlOut', x), radiusAt('fanCaseIn', x), f);
    return lerp(radiusAt('coreCowlOut', 0.6), radiusAt('fanCaseIn', 0.6), f) * (1 + 0.03 * (x - 0.6));
  }
  if (x <= -3.2) { const s = 1 + 0.25 * smooth(clamp((-3.2 - x) / 3.2, 0, 1)); return lerp(0.55, 0.95, f) * 0.62 * s; }
  if (x < -2.98) { const k = (x + 3.2) / 0.22; return lerp(lerp(0.55, 0.95, f) * 0.62, lerp(radiusAt('coreInner', x), radiusAt('coreOuter', x), f), smooth(k)); }
  if (x <= 2.7) return lerp(radiusAt('coreInner', x), radiusAt('coreOuter', x), f);
  if (x <= 3.3) return lerp(radiusAt('plug', x), radiusAt('coreOuter', x), f);
  return lerp(radiusAt('plug', x), 0.96, f) * (1 + 0.02 * (x - 3.3));
}

/* options: {pfx, mode:'stage'|'strip', hl:(shape)=>bool, th, exploded, heatFill} */
function sectionSVG(o) {
  SHAPES = SHAPES || sectionShapes();
  const p = o.pfx || 's', th = o.th == null ? 1 : o.th;
  const gas = gasPaths();
  let defs = `<defs>${gradDef(p + 'gc', coreGradStops(th))}${gradDef(p + 'gb', bypassGradStops(th))}
  <linearGradient id="${p}RAMPROWH" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${rampCSS(.62)}"/><stop offset="1" stop-color="${rampCSS(.8)}"/></linearGradient>
  <linearGradient id="${p}RAMPROWL" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#a9a29a"/><stop offset="1" stop-color="${rampCSS(.45)}"/></linearGradient>
  <radialGradient id="${p}lg" gradientUnits="userSpaceOnUse" cx="0.5" cy="-0.72" r="0.42"><stop offset="0" stop-color="#fff1d6"/><stop offset=".35" stop-color="#ff9a3c" stop-opacity=".9"/><stop offset="1" stop-color="#ff4f00" stop-opacity="0"/></radialGradient>
  <linearGradient id="${p}pc" gradientUnits="userSpaceOnUse" x1="3.3" y1="0" x2="8.5" y2="0"><stop offset="0" stop-color="#ff7a2e" stop-opacity=".5"/><stop offset="1" stop-color="#ff7a2e" stop-opacity="0"/></linearGradient>
  <linearGradient id="${p}pb" gradientUnits="userSpaceOnUse" x1="0.6" y1="0" x2="6" y2="0"><stop offset="0" stop-color="#3f9cff" stop-opacity=".35"/><stop offset="1" stop-color="#3f9cff" stop-opacity="0"/></linearGradient>
  ${o.mode === 'strip' ? `<filter id="${p}glow" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="0.06" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>` : ''}
  </defs>`;
  const fixUrl = s => s.replace(/url\(#RAMPROW/g, 'url(#' + p + 'RAMPROW');
  let body = '';
  if (o.mode !== 'strip') {
    body += `<g class="plume"><path d="M3.3,-0.96L8.5,-1.5L8.5,1.5L3.3,0.96Z" fill="url(#${p}pc)" class="pl-core"/><path d="M0.6,-1.80L6,-2.2L6,-1.6L0.6,-1.26Z M0.6,1.80L6,2.2L6,1.6L0.6,1.26Z" fill="url(#${p}pb)" class="pl-by"/></g>`;
    body += `<g class="gas"><path d="${gas.bypass}" fill="url(#${p}gb)"/><path d="${gas.core}" fill="url(#${p}gc)"/><g transform="scale(1,-1)"><path d="${gas.bypass}" fill="url(#${p}gb)"/><path d="${gas.core}" fill="url(#${p}gc)"/></g></g>`;
    body += `<g class="flow">${flowPaths().map(f => `<path d="${f.d}" class="fl ${f.core ? 'flc' : 'flb'}" stroke="url(#${p}${f.core ? 'gc' : 'gb'})"/><path d="${f.d}" transform="scale(1,-1)" class="fl ${f.core ? 'flc' : 'flb'}" stroke="url(#${p}${f.core ? 'gc' : 'gb'})"/>`).join('')}</g>`;
  } else if (o.heatFill) {
    body += `<g class="gas hot"><path d="${gas.bypass}" fill="url(#${p}gb)"/><path d="${gas.core}" fill="url(#${p}gc)"/><g transform="scale(1,-1)"><path d="${gas.bypass}" fill="url(#${p}gb)"/><path d="${gas.core}" fill="url(#${p}gc)"/></g></g>`;
  }
  GROUPS.forEach(g => {
    const sh = SHAPES.filter(s => s.grp === g);
    if (!sh.length) return;
    const dx = o.exploded ? EXPLODE[g] : 0;
    const inner = sh.map(s => {
      const hl = o.hl ? o.hl(s) : false;
      let fill = fixUrl(s.fill);
      if (o.mode === 'strip') fill = hl ? (o.hlFill ? o.hlFill(s) : fill) : 'none';
      return `<path d="${s.d}" fill="${fill}" class="sp p-${s.part} ${s.cls || ''}${hl ? ' hl' : ''}"${s.liner && o.mode !== 'strip' ? '' : ''}/>`;
    }).join('');
    body += `<g class="eg" data-g="${g}"${dx && o.mode === 'strip' ? ` transform="translate(${dx},0)"` : ''}><g id="${p}-${g}">${inner}</g><use href="#${p}-${g}" transform="scale(1,-1)"/>${g === 'gComb' && o.mode !== 'strip' ? `<g class="lglow"><ellipse cx="0.55" cy="-0.72" rx="0.42" ry="0.15" fill="url(#${p}lg)"/><ellipse cx="0.55" cy="0.72" rx="0.42" ry="0.15" fill="url(#${p}lg)"/></g>` : ''}</g>`;
  });
  /* FADEC on top of the fan case (upper half only, nacelle group) */
  const fr = radiusAt('fanCaseIn', -2.6) + .05;
  const fadecHl = o.hl && o.hl({ part: 'control', x0: -2.91, x1: -2.29 });
  body += `<g class="eg fadec" data-g="gNacelle"><rect x="-2.91" y="${f3(-fr - .16)}" width=".62" height=".16" rx=".03" fill="${o.mode === 'strip' ? (fadecHl ? '#ff7a3d' : 'none') : '#2a3038'}" class="sp p-control${fadecHl ? ' hl' : ''}"/><circle cx="-2.5" cy="${f3(-fr - .08)}" r=".02" fill="#6cffb0" class="fstat"/></g>`;
  if (o.mode !== 'strip') body += `<g class="breath2d"><rect class="br-u" x="0" y="0" width=".05" height="0"/><rect class="br-l" x="0" y="0" width=".05" height="0"/><rect class="br-u2" x="0" y="0" width=".05" height="0"/><rect class="br-l2" x="0" y="0" width=".05" height="0"/></g>`;
  return defs + body;
}
/* hit areas for the 2D stage */
/* ================================================================
   04 the 3D engine: solids, blades, rotors, details, effects.
   Runs without a WebGLRenderer (maths, geometry, scene graph only).
   ================================================================ */
let T3 = null;
const TIERS = {
  high: { J: 5, n: 8, fJ: 9, fn: 12, segs: 96, ribbons: 140, details: 1, half: 0, flames: 18, dpr: 2, tri: 450000, draws: 70, specDraws: 70 },
  medium: { J: 4, n: 6, fJ: 7, fn: 10, segs: 64, ribbons: 90, details: 1, half: 0, flames: 18, dpr: 1.5, tri: 280000, draws: 70, specDraws: 60 },
  low: { J: 3, n: 5, fJ: 5, fn: 8, segs: 48, ribbons: 48, details: 0, half: 1, flames: 6, dpr: 1.5, tri: 150000, draws: 64, specDraws: 45 }
};
const E = { built: false, groups: {}, spinNodes: { LP: [], HP: [] }, mats: [], proxies: [], blades: [], fx: {}, geos: [], partBox: {} };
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
  lpt: { c: '#6e6a66', m: 1, r: .48, e: '#ff3d00', ek: .18 }
};
const TEX = {};
const matCache = new Map();
function makeMat(key, part, role, heatT, spool) {
  const ck = [key, part, role, spool || '', heatT == null ? '' : Math.round(heatT * 3)].join('|');
  if (matCache.has(ck)) return matCache.get(ck);
  const d = MATDEF[key];
  const P = { color: col(d.c), metalness: d.m, roughness: d.r, side: T3.FrontSide };
  const m = d.phys ? new T3.MeshPhysicalMaterial(Object.assign(P, { clearcoat: d.cc, clearcoatRoughness: d.ccr })) : new T3.MeshStandardMaterial(P);
  if (d.vc) m.vertexColors = true;
  if (d.map === 'dots') { TEX.dots = TEX.dots || dotTex(); m.map = TEX.dots; m.roughnessMap = TEX.dots; }
  if (d.map === 'spiral') { TEX.spiral = TEX.spiral || spiralTex(); m.map = TEX.spiral; }
  m.envMapIntensity = (d.env || 0.9);
  const rec = { m, key, part, role, spool: spool || null, base: m.color.clone(), baseM: d.m, baseR: d.r, env: m.envMapIntensity, e: d.e ? col(d.e) : null, ek: d.ek || 0, heatT: heatT == null ? .1 : heatT, k: { dim: 1, heat: 0, hov: 0, tint: 0, fade: 1 } };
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
  const PART_T = { inlet: 15, fan: 50, compressor: 330, combustor: 1600, turbine: 1100, nozzle: 550, shafts: 600, control: 15 };
  const shellHeat = s => tOfT(s.bypass && s.part !== 'compressor' ? 50 : PART_T[s.part]);

  /* shells and rotor bodies */
  const shells = SHELLS.slice();
  if (tier.details) {
    FLANGES.forEach(([x, g, p], i) => { const r = radiusAt('coreOuter', x) + .05; shells.push({ id: 'flange' + i, grp: g, part: p, loop: rectLoop(x - .025, x + .025, r - .005, r + .03), wedge: 'inner', mat: p === 'compressor' ? 'steel' : 'nickel', cut: p === 'compressor' ? 'amber' : 'red', role: 'static', x0: x - .025, x1: x + .025 }); });
    [[-4.25, 'cowlOut', 'fan', 'gCowls', 'outer'], [-2.2, 'cowlOut', 'fan', 'gCowls', 'outer'], [0.6 - .03, 'coreCowlOut', 'combustor', 'gCowls', 'outer']].forEach(([x, ln, p, g, w], i) => { const xx = i === 0 ? x + .03 : x; const r = radiusAt(ln, xx); shells.push({ id: 'groove' + i, grp: g, part: p, loop: rectLoop(xx - .01, xx + .01, r - .012, r + .0025), wedge: w, mat: 'groove', cut: 'cold', role: 'static', x0: xx - .01, x1: xx + .01 }); });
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
    const surf = makeMat(s.tint ? 'nickelT' : s.mat, s.part, s.role === 'rotor' ? 'rotor' : s.role, ht, s.spool);
    const cut = s.cut === 'liner' ? surf : s.cut ? makeMat(s.cut, s.part, 'static', ht) : surf;
    const gas = s.gas ? makeMat('linerGas', s.part, 'static', ht) : surf;
    const node = s.spool ? spinNode(s.grp, s.spool) : E.groups[s.grp].userData.static;
    toBin(node, s.part, s.role === 'rotor' ? 'rotor' : s.role === 'bearing' ? 'bearing' : (s.grp === 'gCowls' ? 'cowl' : 'static'), geo, [surf, cut, gas]);
    if (chunked && ++count % 6 === 0) await wait();
  }
  bins.forEach(b => {
    const { geo, mats } = mergeByMaterial(b.items);
    const mesh = new T3.Mesh(geo, mats);
    mesh.userData = { part: b.part, role: b.role }; mesh.name = b.part + ':' + b.role;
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
    { key: 'fan', grp: 'gFan', spool: 'LP', part: 'fan', geo: fanG, mat: 'fan', list: () => { const o = []; for (let i = 0; i < 18; i++) o.push({ phi: 360 * i / 18, full: 1 }); return o; } },
    { key: 'boostR', grp: 'gBooster', spool: 'LP', part: 'compressor', fam: 'compR', mat: 'bladeC' },
    { key: 'hpcR', grp: 'gHPC', spool: 'HP', part: 'compressor', fam: 'compR', mat: 'bladeC' },
    { key: 'hptR', grp: 'gHPT', spool: 'HP', part: 'turbine', fam: 'turbR', mat: 'hpt' },
    { key: 'lptR', grp: 'gLPT', spool: 'LP', part: 'turbine', fam: 'turbR', mat: 'lpt' },
    { key: 'compS', grp: 'gBooster', part: 'compressor', fam: 'compS', mat: 'bladeS', rows: r => r.mesh === 'compS' && r.grp === 'gBooster' },
    { key: 'compS', grp: 'gHPC', part: 'compressor', fam: 'compS', mat: 'bladeS', rows: r => r.mesh === 'compS' && r.grp === 'gHPC' },
    { key: 'turbV', grp: 'gHPT', part: 'turbine', fam: 'turbV', mat: 'hpt', rows: r => r.mesh === 'turbV' && r.grp === 'gHPT' },
    { key: 'turbV', grp: 'gLPT', part: 'turbine', fam: 'turbV', mat: 'lpt', rows: r => r.mesh === 'turbV' && r.grp === 'gLPT' },
    { key: 'strut', grp: 'gNozzle', part: 'nozzle', fam: 'strut', mat: 'bladeS' },
    { key: 'ogv', grp: 'gNacelle', part: 'fan', geo: ogvG, mat: 'bladeS', list: () => staticPhis(44, tier.half).map(phi => ({ phi, full: 1, x: 0 })) }
  ];
  for (const md of meshDefs) {
    const inst = [];
    if (md.list) md.list().forEach(o => inst.push({ phi: o.phi, row: null, full: 1, t: tOfT(md.part === 'fan' ? bypassTempAt(0, 1) : 15) }));
    else ROWS.filter(md.rows || (r => r.mesh === md.key)).forEach(r => {
      const q = rowRadii(r); const phis = r.rotor ? Array.from({ length: r.count }, (_, i) => 360 * i / r.count) : staticPhis(r.count, tier.half);
      phis.forEach(phi => inst.push({ phi, row: r, q }));
    });
    const geo = md.geo || famGeo[md.fam];
    const mat = makeMat(md.mat, md.part, md.spool ? 'rotor' : 'static', md.part === 'fan' ? tOfT(30) : tOfT(coreTempAt(md.key.indexOf('R') > 0 ? 0 : 0, 1)), md.spool);
    const im = new T3.InstancedMesh(geo, mat, inst.length);
    const white = new T3.Color(1, 1, 1);
    inst.forEach((o, i) => {
      R4.makeRotationX(o.phi * DEG);
      if (o.row) { T4.makeTranslation(o.row.x, o.q.hub, 0); S4.makeScale(o.row.chord, o.q.tip - o.q.hub, o.row.chord); M4.copy(R4).multiply(T4).multiply(S4); }
      else M4.copy(R4);
      im.setMatrixAt(i, M4); im.setColorAt(i, white);
    });
    im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.userData = { part: md.part, role: md.spool ? 'rotor' : 'stator', blade: md.key, inst, metal: mat };
    im.name = 'blades:' + md.key + ':' + md.grp;
    im.frustumCulled = false;
    (md.spool ? spinNode(md.grp, md.spool) : E.groups[md.grp].userData.static).add(im);
    E.blades.push(im);
    if (chunked) await wait();
  }

  /* bearings: balls */
  {
    const g = new T3.SphereGeometry(.022, tier.details ? 8 : 6, tier.details ? 6 : 4);
    const im = new T3.InstancedMesh(g, makeMat('bolt', 'shafts', 'bearing'), BEARINGS.length * 14);
    let k = 0; BEARINGS.forEach(([x, r]) => { for (let i = 0; i < 14; i++) { const ph = 2 * Math.PI * i / 14; M4.makeTranslation(x, (r - .022) * Math.cos(ph), (r - .022) * Math.sin(ph)); im.setMatrixAt(k++, M4); } });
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
      const im = new T3.InstancedMesh(bg, makeMat('bolt', o.p, 'static'), list.length);
      list.forEach(([x, r, ph], i) => { M4.makeRotationX(ph * DEG).multiply(T4.makeTranslation(x, r, 0)); im.setMatrixAt(i, M4); });
      im.userData = { part: o.p, role: 'static' }; im.name = 'bolts:' + g; im.frustumCulled = false;
      E.groups[g].userData.static.add(im);
    });
  }
  {
    const fg = new T3.CylinderGeometry(.018, .018, 1, 10); fg.clearGroups(); /* unit length along Y, scaled per nozzle */
    const a = [0.045, 1.05], b = [0.155, 0.745]; const len = Math.hypot(b[0] - a[0], b[1] - a[1]); const ang = Math.atan2(b[0] - a[0], a[1] - b[1]);
    const phis = [0]; for (let i = 0; i < 17; i++) phis.push(105 + 255 * (i + .5) / 17);
    const im = new T3.InstancedMesh(fg, makeMat('bolt', 'combustor', 'static'), phis.length);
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
    const box = new T3.Mesh(bg, makeMat('fadec', 'control', 'static'));
    box.applyMatrix4(basis); box.position.set(-2.6, 0, 0).addScaledVector(n, 2.05);
    box.userData = { part: 'control', role: 'static' }; box.name = 'fadec';
    const node = E.groups.gNacelle.userData.static; node.add(box);
    const light = new T3.Mesh(new T3.SphereGeometry(.03, 12, 8), makeMat('status', 'control', 'static'));
    light.position.set(-2.42, 0, 0).addScaledVector(n, 2.05 + .165).addScaledVector(t, .14); light.userData = { part: 'control', role: 'static' }; node.add(light);
    E.fx.status = light;
    const cgs = [-.15, -.05, .05, .15].map(o => { const g = new T3.CylinderGeometry(.025, .025, .07, 10); g.rotateZ(Math.PI / 2); const p = new T3.Vector3(-2.6 + .31 + .03, 0, 0).addScaledVector(n, 2.05 + .08).addScaledVector(t, o); g.translate(p.x, p.y, p.z); return g; });
    const box2 = bg.clone(); box2.applyMatrix4(basis); box2.translate(-2.6 + n.x * 2.05, n.y * 2.05, n.z * 2.05);
    box.geometry = concatGeos([box2].concat(cgs)); box.position.set(0, 0, 0); box.rotation.set(0, 0, 0); box.scale.set(1, 1, 1); box.updateMatrix();
    const hm = makeMat('harness', 'control', 'static');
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
  buildEffects(tier);
  buildProxies();
  E.built = true;
  return root;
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
float coreT(float x,float k){
 float T=550.;
 if(x<=-3.8)T=15.;
 else if(x<=-3.0)T=mix(15.,50.,(x+3.8)/0.8);
 else if(x<=-0.15)T=mix(50.,600.,(x+3.0)/2.85);
 else if(x<=0.6)T=mix(600.,1600.,(x+0.15)/0.75);
 else if(x<=2.7)T=mix(1600.,650.,(x-0.6)/2.1);
 else if(x<=3.3)T=mix(650.,550.,(x-2.7)/0.6);
 if(x>-3.8)T=15.+(T-15.)*k;
 return clamp((T-15.)/1585.,0.,1.);}
`;
function rampLinear(t) { const c = rampRGB(t); const k = new T3.Color(`rgb(${c.map(Math.round)})`); return k; }
const U = { time: { value: 0 }, th: { value: 1 }, glow: { value: 1 }, reveal: { value: 1 }, k: { value: 1 } };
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
      uniforms: { uTime: U.time, uTh: U.th, uK: U.k, uReveal: U.reveal, uHeat: { value: 0 } },
      vertexShader: `attribute float aU;attribute float aSeed;attribute float aX;attribute float aCore;attribute float aSide;
varying float vU;varying float vSeed;varying float vX;varying float vCore;varying float vSide;
void main(){vU=aU;vSeed=aSeed;vX=aX;vCore=aCore;vSide=aSide;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
      fragmentShader: `uniform float uTime;uniform float uTh;uniform float uK;uniform float uReveal;
varying float vU;varying float vSeed;varying float vX;varying float vCore;varying float vSide;
${GLSL_RAMP}
float comet(float p){return smoothstep(0.0,0.85,p)*(1.0-smoothstep(0.92,1.0,p));}
void main(){
 float t=vCore>0.5?coreT(vX,uK):(vX< -3.5?0.0:clamp((15.0+35.0*uK-15.0)/1585.0,0.0,1.0));
 vec3 c=rampC(t);
 float sp=0.10+0.32*uTh; if(vCore>0.5&&vX>0.6)sp*=1.5;
 float p=fract(vU*3.0-uTime*sp+vSeed);
 float edge=smoothstep(0.0,0.06,vU)*(1.0-smoothstep(0.9,1.0,vU));
 float rev=1.0-smoothstep(uReveal*1.15-0.15,uReveal*1.15,vU);
 float side=1.0-smoothstep(0.55,1.0,abs(vSide));
 float a=comet(p)*edge*0.55*rev*(0.65+0.35*side);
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
      uniforms: { uTime: U.time, uGlow: U.glow },
      vertexShader: `varying float vL;varying vec3 vN;varying vec3 vV;void main(){vL=position.x/0.55;
 vec4 wp=vec4(position,1.0);
 #ifdef USE_INSTANCING
 wp=instanceMatrix*wp;
 vec3 nn=mat3(instanceMatrix)*normal;
 #else
 vec3 nn=normal;
 #endif
 vec4 mv=modelViewMatrix*wp;vN=normalize(normalMatrix*nn);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
      fragmentShader: `uniform float uTime;uniform float uGlow;varying float vL;varying vec3 vN;varying vec3 vV;
float h(float n){return fract(sin(n)*43758.5453);}
float vn(float x){float i=floor(x),f=fract(x);return mix(h(i),h(i+1.0),f*f*(3.0-2.0*f));}
void main(){float fr=abs(dot(normalize(vN),normalize(vV)));
 float fl=0.75+0.25*vn(uTime*3.1+vL*4.0)+0.1*vn(uTime*7.3);
 vec3 core=vec3(1.0,0.8796,0.6724),mid=vec3(1.0,0.195,0.024);
 vec3 c=mix(mid,core,pow(fr,2.0)*(1.0-vL*0.7));
 float a=pow(fr,1.5)*(1.0-smoothstep(0.55,1.0,vL))*smoothstep(0.0,0.08,vL)*fl;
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
    const mk = (r0, r1, x0, x1, hex, peak) => {
      const g = new T3.CylinderGeometry(r1, r0, x1 - x0, 48, 1, true); g.rotateZ(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, 0);
      const m = new T3.ShaderMaterial({
        uniforms: { uC: { value: col(hex) }, uA: { value: peak }, uGlow: U.glow, uX: { value: new T3.Vector2(x0, x1) }, uBoost: { value: 1 } },
        vertexShader: `varying float vX;varying vec3 vN;varying vec3 vV;void main(){vX=position.x;vec4 mv=modelViewMatrix*vec4(position,1.0);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
        fragmentShader: `uniform vec3 uC;uniform float uA;uniform float uGlow;uniform vec2 uX;uniform float uBoost;varying float vX;varying vec3 vN;varying vec3 vV;
void main(){float t=clamp((vX-uX.x)/(uX.y-uX.x),0.0,1.0);float fr=abs(dot(normalize(vN),normalize(vV)));
 float a=uA*uBoost*(1.0-t)*(1.0-t)*smoothstep(0.0,0.05,t)*(0.35+0.65*fr);
 gl_FragColor=vec4(uC*a,a);
 #include <tonemapping_fragment>
 #include <encodings_fragment>
}`,
        transparent: true, depthWrite: false, blending: T3.AdditiveBlending, side: T3.DoubleSide
      });
      const mesh = new T3.Mesh(g, m); mesh.renderOrder = 3; mesh.userData = { fx: 'plume' }; return mesh;
    };
    fx.plumeCore = mk(.95, 1.5, 3.3, 8.5, '#ff7a2e', .16); fx.plumeBy = mk(1.53, 2.0, 0.6, 6.0, '#3f9cff', .05);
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
    const m = new T3.Mesh(g, pm); m.visible = false; m.userData = Object.assign({ part, proxy: 1 }, opts || {}); m.name = 'proxy:' + part;
    E.groups[grp].add(m); E.proxies.push(m); return m;
  };
  const coreSolid = (x0, x1) => { const s = sliceLine(L.coreOuter, x0, x1).map(p => [p[0], p[1] + .03]); return { pts: [[x0, 0]].concat(s).concat([[x1, 0]]), tags: null }; };
  const SH = id => SHELLS.find(s => s.id === id).loop;
  add('inlet', 'gNacelle', { pts: L.lip.map(p => p.slice()) }, 'full');
  add('inlet', 'gNacelle', SH('fanCaseA'), 'inner');
  add('fan', 'gFan', rectLoop(-3.8, -3.2, 0, 1.99), 'full');
  add('fan', 'gNacelle', SH('fanCaseB'), 'inner');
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
  bx.visible = false; bx.userData = { part: 'control', proxy: 1, high: 1 }; bx.name = 'proxy:control';
  E.groups.gNacelle.add(bx); E.proxies.push(bx);
}

const GL = { r: null, composer: null, bloom: null, final: null, pmrem: null, ok: false, lost: false };
const FinalShader = {
  uniforms: { tDiffuse: { value: null }, uRes: { value: null }, uCenter: { value: null }, uFrame: { value: 0 }, uGrain: { value: 1 } },
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader: `uniform sampler2D tDiffuse;uniform vec2 uRes;uniform vec2 uCenter;uniform float uFrame;uniform float uGrain;varying vec2 vUv;
vec3 aces(vec3 x){return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0);}
vec3 toSRGB(vec3 c){vec3 lo=c*12.92;vec3 hi=1.055*pow(max(c,vec3(0.0)),vec3(1.0/2.4))-0.055;return mix(lo,hi,step(vec3(0.0031308),c));}
void main(){vec3 c=texture2D(tDiffuse,vUv).rgb*1.05;c=aces(c);
 float hd=0.5*length(uRes);float d=length(gl_FragCoord.xy-uCenter)/hd;c*=1.0-0.22*smoothstep(0.55,1.05,d);
 float n=fract(sin(dot(gl_FragCoord.xy+vec2(uFrame*0.618,uFrame*0.377),vec2(12.9898,78.233)))*43758.5453);
 c*=1.0+(n-0.5)*0.024*uGrain;
 gl_FragColor=vec4(toSRGB(c),1.0);}`
};
function makeRenderer(canvas, tier) {
  const useComposer = tier !== 'low' && T3.EffectComposer && T3.RenderPass && T3.UnrealBloomPass && T3.ShaderPass;
  const r = new T3.WebGLRenderer({ canvas, antialias: !useComposer, alpha: false, powerPreference: 'high-performance' });
  r.outputEncoding = T3.sRGBEncoding;
  r.physicallyCorrectLights = false;
  r.setClearColor(0x0c0f14, 1);
  GL.r = r;
  GL.isGL2 = !!(r.capabilities && r.capabilities.isWebGL2);
  return { r, useComposer };
}
function setupComposer(scene, cam, tierName, w, h, dpr) {
  disposeComposer();
  const r = GL.r;
  let type = T3.HalfFloatType;
  if (!GL.isGL2 && !(r.extensions.has('OES_texture_half_float') && r.extensions.has('EXT_color_buffer_half_float'))) type = T3.UnsignedByteType;
  if (GL.isGL2 && !r.extensions.has('EXT_color_buffer_float') && !r.extensions.has('EXT_color_buffer_half_float')) type = T3.UnsignedByteType;
  const rt = new T3.WebGLRenderTarget(Math.round(w * dpr), Math.round(h * dpr), { type, samples: GL.isGL2 ? 4 : 0 });
  const c = new T3.EffectComposer(r, rt);
  c.addPass(new T3.RenderPass(scene, cam));
  const div = tierName === 'high' ? 2 : 4;
  const bloom = new T3.UnrealBloomPass(new T3.Vector2(Math.round(w * dpr / div), Math.round(h * dpr / div)), tierName === 'high' ? .55 : .45, .65, .92);
  c.addPass(bloom);
  const fin = new T3.ShaderPass(FinalShader);
  fin.uniforms.uRes.value = new T3.Vector2(w * dpr, h * dpr); fin.uniforms.uCenter.value = new T3.Vector2(w * dpr / 2, h * dpr / 2);
  c.addPass(fin);
  r.toneMapping = T3.NoToneMapping;
  GL.composer = c; GL.bloom = bloom; GL.final = fin; GL.bloomDiv = div;
}
function disposeComposer() {
  if (!GL.composer) return;
  try { GL.composer.renderTarget1.dispose(); GL.composer.renderTarget2.dispose(); GL.bloom.dispose && GL.bloom.dispose(); } catch (e) {}
  GL.composer = null; GL.bloom = null; GL.final = null;
  if (GL.r) { GL.r.toneMapping = T3.ACESFilmicToneMapping; GL.r.toneMappingExposure = 1.05; }
}
/* compile each custom shader in isolation; hide whatever fails instead of blanking the page */
function checkShaders(cam) {
  const r = GL.r; if (!r || !r.info || !r.info.programs) return [];
  const bad = [];
  const test = (mat, geo, inst, name) => {
    const before = r.info.programs.length;
    const sc = new T3.Scene();
    const m = inst ? new T3.InstancedMesh(geo, mat, 1) : new T3.Mesh(geo, mat);
    sc.add(m);
    try { r.compile(sc, cam); } catch (e) { bad.push(name); return false; }
    const progs = r.info.programs.slice(before);
    const fail = progs.some(p => p.diagnostics && p.diagnostics.runnable === false);
    if (fail) bad.push(name);
    return !fail;
  };
  const fx = E.fx;
  [['ribbons', fx.ribbons, 0], ['breath', fx.breath, 0], ['flame', fx.flame, 1], ['plumeCore', fx.plumeCore, 0], ['plumeBy', fx.plumeBy, 0], ['backdrop', fx.backdrop, 0]].forEach(([n, mesh, inst]) => {
    if (!mesh) return;
    if (!test(mesh.material, mesh.geometry, inst, n)) { mesh.visible = false; mesh.userData.broken = true; }
  });
  if (GL.final) {
    const pm = new T3.ShaderMaterial({ uniforms: T3.UniformsUtils.clone(FinalShader.uniforms), vertexShader: FinalShader.vertexShader, fragmentShader: FinalShader.fragmentShader });
    if (!test(pm, new T3.PlaneGeometry(1, 1), 0, 'final')) disposeComposer();
  }
  return bad;
}

