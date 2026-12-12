/* ============================================================================
   Jet Engine Academy kit · 3d/geom.js  (JetGeom)
   Pure engine geometry: meridional profile lines, closed section loops, NACA
   aerofoil sections, lofted blades and the revolve of a loop into vertex arrays.
   Lifted unchanged from the knowledge tree (knowledge-tree/src/index.html, "02
   geometry maths" and "revolveSolid"), so every page that used a copy draws the
   same triangles.

   No three.js, no DOM, no module state: every function takes plain arrays and
   returns new plain arrays. three.js objects are built from these arrays by
   kit/3d/stage.js (Jet3D). Module 02 (three r160 ES modules) may use this file
   on its own.

   Coordinates: x along the engine axis (air flows to +x), r the radius.
   A line is [[x, r], ...] sorted by x. A loop is { pts: [[x, r], ...], tags }
   where tags[i] names edge i -> i+1: 'a' base line, 'b' offset line, 'e' end cap.

   One dependency-free UMD file. Browser: window.JetGeom. Node: require('./geom.js').
   Self-test: node kit/3d/geom.js   (exits non-zero on failure)
   ============================================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.JetGeom = api;
  if (typeof require === 'function' && typeof module === 'object' && require.main === module) {
    const r = api.selfTest(); process.exitCode = r.fail.length ? 1 : 0;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = '1.0.0';
  const DEG = Math.PI / 180;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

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

  /* radius of a line at x (clamped at the ends; at a vertical step the larger radius) */
  function radiusAt(line, x) {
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

  /* ---------- aerofoil section: NACA 4-digit thickness on a circular-arc-like camber ---------- */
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
  /* value along the span: 3 stations = quadratic, more = uniform Catmull-Rom */
  function spanAt(a, s) {
    if (a.length === 3) return quad3(a[0], a[1], a[2], s);
    const n = a.length - 1, u = clamp(s, 0, 1) * n, i = Math.min(n - 1, Math.floor(u)), t = u - i;
    const p0 = a[Math.max(0, i - 1)], p1 = a[i], p2 = a[i + 1], p3 = a[Math.min(n, i + 2)];
    return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
  }

  /* loft: returns plain arrays {pos, idx, lead} in local frame (a=+X, span=+Y, b=+Z).
     P: { chord, stagger, camber, tc, [radius], [sweep], [lean] }, each an array of span stations. */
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

  /* ---------- revolve a closed loop about the x axis into three vertex buckets ----------
     loop: { pts, tags }; p0, p1: start and end angle in degrees; segs: segments for 360 degrees.
     o.gasTag: edges with this tag go to bucket 2 (the gas-path surface); o.colorFn(x) -> {r, g, b}
     vertex colour. Not a full turn: the two end faces go to bucket 1, triangulated by
     triangulate(contour [[x, r], ...]) -> [[i, j, k], ...] (Jet3D passes three's ShapeUtils).
     Returns [solid, cap, gas], each { pos, nor, uv, col, idx } of plain arrays. */
  function revolveArrays(loop, p0, p1, segs, o, triangulate) {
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
      if (typeof triangulate !== 'function') throw new Error('JetGeom.revolveArrays: a part turn needs a triangulate(contour) function');
      const faces = triangulate(pts.map(p => [p[0], p[1]]));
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
    return B;
  }

  /* ---------- self-test (node kit/3d/geom.js) ---------- */
  function selfTest(log) {
    const pass = [], fail = [];
    const ok = (name, c, info) => (c ? pass : fail).push(name + (c || info == null ? '' : '  (' + info + ')'));
    const deepFrozenCopy = v => JSON.parse(JSON.stringify(v));
    const line = [[-3.2, .7], [-2.9, .7], [-2.3, .7], [-2.1, .62], [-1.9, .52], [-1.4, .58], [-.15, .68], [.05, .46], [.85, .46], [1, .62]];
    const before = deepFrozenCopy(line);
    const sm = smoothLine(line, [-.15, .05, .85]);
    ok('smoothLine keeps the end points', sm[0][0] === line[0][0] && sm[sm.length - 1][0] === 1);
    ok('smoothLine keeps the corners sharp', [-.15, .05, .85].every(x => sm.some(p => Math.abs(p[0] - x) < 1e-12)));
    /* corners split the line into pieces of 7, 2, 2 and 2 points; a piece shorter than 3 points is kept as is */
    ok('smoothLine: 6 samples per segment, short pieces kept', sm.length === (6 * 6 + 1) + 1 + 1 + 1, sm.length);
    ok('smoothLine does not change its input', JSON.stringify(line) === JSON.stringify(before));
    ok('radiusAt interpolates and clamps', Math.abs(radiusAt(line, -2.2) - .66) < 1e-12 && radiusAt(line, -9) === .7 && radiusAt(line, 9) === .62);
    ok('radiusAt at a vertical step takes the larger radius', radiusAt([[0, 1], [0, 2], [1, 2]], 0) === 1 && radiusAt([[0, 1], [1e-12, 2], [1, 2]], 5e-13) === 2);
    const sl = sliceLine(line, -2.2, 0);
    ok('sliceLine starts and ends on the cut', sl[0][0] === -2.2 && sl[sl.length - 1][0] === 0);
    const ol = offsetLoop(sm, .03, 1);
    ok('offsetLoop is closed and counter-clockwise', ol.pts.length === 2 * sm.length && signedArea(ol.pts) > 0);
    ok('offsetLoop tags: one per edge, two end caps', ol.tags.length === ol.pts.length && ol.tags.filter(t => t === 'e').length === 2);
    const ax = axisLoop(line);
    ok('axisLoop is counter-clockwise and reaches the axis', signedArea(ax.pts) > 0 && ax.pts.filter(p => p[1] === 0).length === 2);
    const rl = rectLoop(0, 1, .2, .3);
    ok('rectLoop area', Math.abs(Math.abs(signedArea(rl.pts)) - .1) < 1e-12);
    ok('simplify keeps ends and drops collinear points', simplify([[0, 0], [1, 0], [2, 0], [3, 1]], 1e-6).length === 3);
    const sec = section(1, 30, 20, .1, 8);
    ok('section: 2n points, chord 1 at stagger 30', sec.loop.length === 16 && Math.abs(Math.hypot(sec.loop[8][0] - sec.loop[0][0], sec.loop[8][1] - sec.loop[0][1]) - 1) < 2e-3);
    ok('spanAt: 3 stations is the quadratic through them', [0, .5, 1].every((s, i) => Math.abs(spanAt([1, 3, 2], s) - [1, 3, 2][i]) < 1e-12));
    ok('spanAt: 5 stations pass through the stations', [0, .25, .5, .75, 1].every((s, i) => Math.abs(spanAt([1, 2, 4, 3, 5], s) - [1, 2, 4, 3, 5][i]) < 1e-12));
    const fam = { chord: [1, 1, 1], stagger: [30, 41, 52], camber: [30, 21, 12], tc: [.08, .06, .04] };
    const bl = loftBlade(fam, 4, 6, { rootCap: false });
    ok('loftBlade: vertex and index counts', bl.pos.length === 3 * (4 * 12 + 12) && bl.idx.length === 6 * 12 * 3 + 3 * 2 * 6 - 6 && bl.lead.length === bl.pos.length / 3, bl.pos.length + '/' + bl.idx.length);
    ok('loftBlade: every index is a vertex', bl.idx.every(i => i >= 0 && i < bl.pos.length / 3));
    const B = revolveArrays(ol, 0, 360, 32, { gasTag: 'a' });
    ok('revolveArrays: full turn has no end caps', B[1].pos.length === 0 && B[0].pos.length > 0 && B[2].pos.length > 0);
    ok('revolveArrays: normals are unit length', B[0].nor.every((v, i, a) => i % 3 || Math.abs(Math.hypot(a[i], a[i + 1], a[i + 2]) - 1) < 1e-9));
    let threw = false; try { revolveArrays(ol, 0, 180, 32, {}); } catch (e) { threw = true; }
    ok('revolveArrays: a part turn without a triangulator says so', threw);
    const fan = c => { const f = []; for (let i = 1; i < c.length - 1; i++) f.push([0, i, i + 1]); return f; };
    const H = revolveArrays(rectLoop(0, 1, .2, .3), 0, 90, 32, {}, fan);
    ok('revolveArrays: a quarter turn has two end caps of 2 triangles', H[1].idx.length === 12 && H[0].idx.length === 4 * 8 * 6, H[0].idx.length);
    const again = revolveArrays(ol, 0, 360, 32, { gasTag: 'a' });
    ok('revolveArrays is deterministic', JSON.stringify(again) === JSON.stringify(B));
    if (log !== false && typeof console !== 'undefined') {
      pass.forEach(x => console.log('  ok   ' + x)); fail.forEach(x => console.log('  FAIL ' + x));
      console.log('JetGeom ' + VERSION + ': ' + pass.length + ' passed, ' + fail.length + ' failed');
    }
    return { pass, fail };
  }

  return Object.freeze({
    VERSION, DEG,
    crPiece, smoothLine, radiusAt, sliceLine, simplify, simplifyClosed, signedArea,
    offsetLoop, bandLoop, axisLoop, rectLoop,
    section, aerofoil: section, quad3, spanAt, loftBlade, revolveArrays,
    selfTest
  });
});
