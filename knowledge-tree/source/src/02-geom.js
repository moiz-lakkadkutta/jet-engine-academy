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
  coreOuter: [[-2.98,0.95],[-2.90,0.92],[-2.30,0.88],[-2.10,0.85],[-1.90,0.82],
              [-1.40,0.795],[-1.00,0.775],[-0.60,0.762],[-0.15,0.755],
              [0.05,0.98],[0.85,0.98],
              [1.00,0.87],[1.40,0.91],
              [1.50,0.94],[2.00,1.04],[2.60,1.15],[2.70,1.15],[3.00,1.06],[3.30,0.96]],
  coreInner: [[-3.20,0.70],[-2.90,0.70],[-2.30,0.70],[-2.10,0.62],[-1.90,0.52],
              [-1.40,0.615],[-0.80,0.685],[-0.15,0.700],
              [0.05,0.46],[0.85,0.46],
              [1.00,0.73],[1.40,0.70],[1.50,0.68],
              [2.60,0.60],[2.70,0.60]],
  plug: [[2.70,0.60],[2.95,0.60],[3.30,0.52],[3.80,0.32],[4.30,0.10],[4.50,0.00]],
  linerOuter: [[0.14,0.82],[0.22,0.90],[0.75,0.90],[0.98,0.865]],
  linerInner: [[0.14,0.62],[0.22,0.54],[0.75,0.54],[0.98,0.725]],
  linerDome:  [[0.14,0.62],[0.14,0.82]],
  lpShaft: { x0:-3.60, x1:2.62, rOut:0.11, rIn:0.07 },
  hpShaft: { x0:-2.04, x1:1.50, rOut:0.20, rIn:0.16 }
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
/* value along the span: 3 stations = quadratic (as before), more = uniform Catmull-Rom */
function spanAt(a, s) {
  if (a.length === 3) return quad3(a[0], a[1], a[2], s);
  const n = a.length - 1, u = clamp(s, 0, 1) * n, i = Math.min(n - 1, Math.floor(u)), t = u - i;
  const p0 = a[Math.max(0, i - 1)], p1 = a[i], p2 = a[i + 1], p3 = a[Math.min(n, i + 2)];
  return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
}

/* loft: returns plain arrays {pos, idx, lead} in local frame (a=+X, span=+Y, b=+Z) */
function loftBlade(P, J, n, opts) {
  opts = opts || {};
  const pos = [], idx = [], lead = [];
  const rings = [];
  for (let j = 0; j < J; j++) {
    const s = j / (J - 1);
    const q = k => spanAt(P[k], s);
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
const FANP = {
  radius:  [.52, .886, 1.2525, 1.619, 1.985],
  chord:   [.46, .58, .66, .70, .66],
  stagger: [16, 30, 44, 55, 63],
  camber:  [42, 28, 16, 8, 3],
  tc:      [.10, .07, .05, .035, .025],
  sweep:   [0, -.035, -.06, -.02, .10],
  lean:    [0, .02, .05, .09, .15]
};
const FAN_N = 18, OGV_N = 44, FUEL_N = 18;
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
    add({ fam: 'compS', mesh: 'compS', spool: null, grp: 'gHPC', part: 'compressor', rotor: false, x: x + 0.0925, count: [36, 42, 48, 54, 60, 66, 72, 76, 80][i], chord: lerp(.065, .045, i / 8), vsv: i < 4 ? i : null });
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
  const c = r.chord / 2;
  if (r.rotor) return { hub: Math.max(hi, hubR(r.x - c), hubR(r.x + c)) - 0.012, tip: ho - 0.012 };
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

/* gas temperature along the core and bypass at throttle th (§4.11): the ten core knots and three bypass knots
   are read from the solved point, view(PH.at(th)).coreKnots and .bypassKnots; only the x positions live here */
const CORE_X = [-3.8, -3.0, -1.9, -0.15, 0.15, 0.6, 1.0, 1.45, 2.7, 3.3];
const BY_X = [-3.5, -3.2, 0.25, 0.6];
function knotAt(xs, ys, x) {
  if (x <= xs[0]) return ys[0];
  for (let i = 1; i < xs.length; i++) if (x <= xs[i]) return lerp(ys[i - 1], ys[i], (x - xs[i - 1]) / (xs[i] - xs[i - 1]));
  return ys[ys.length - 1];
}
const coreTempAt = (x, th) => knotAt(CORE_X, PH.at(th).view.coreKnots, x);
/* bypass: fan face, fan exit, held along the duct, then the jet's own (static) temperature at the nozzle exit */
const bypassTempAt = (x, th) => { const b = PH.at(th).view.bypassKnots; return knotAt(BY_X, [b[0], b[1], b[1], b[2]], x); };
const rowStats = g => { const rs = ROWS.filter(r => r.grp === g && r.rotor); return { stages: rs.length, blades: rs.reduce((a, r) => a + r.count, 0) }; };

/* 2D boxes per stop for the section view (§4.15): [x0,x1,y0,y1] in section coords (y = -r up) */
const STOP2D = [[-5.4, -3.4, -2.5, 2.5], [-4.6, -1.8, -2.4, 2.4], [-3.2, 0.1, -1.35, 0.05], [-0.5, 1.4, -1.15, -0.35], [0.7, 3.1, -1.4, -0.25], [2.2, 5.4, -1.8, 1.8], [-5.6, 5.4, -2.7, 2.7], [-3.3, -1.9, -2.6, -1.7]];
