/* Shape Lab: the 3D stage (engineer A).
   Owns everything inside #sl-canvas: geometry, materials, camera, overlays, picking, handles, tiers and the 2D fallback.
   Spec: DESIGN.md §4 (benches), §10 (visual system), §11.2 to §11.5 (state, result shape, events, scene API).
   House 3D rules: design/spec.md §4 (night stage, PBR metals on a RoomEnvironment, bloom on the hot section,
   closed solids with painted cut faces, lofted aerofoil blades).
   Talks to the rest of the lab only through window.ShapeLab: events (on/off/emit) and ShapeLab.scene (§11.5).
   It reads ShapeLab.state (design, result, ui) and never writes the design: handles emit 'handle-drag'.
   Three.js r147 global build (THREE + examples/js). All geometry, layout and picking code runs without WebGL. */
(function () {
'use strict';
const W_ = typeof window !== 'undefined' ? window : globalThis;
const D_ = W_.document;
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const fin = (v, d) => (typeof v === 'number' && isFinite(v)) ? v : d;
const now = () => (W_.performance && performance.now ? performance.now() : Date.now());
const easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
function dget(o, path, d) { let c = o; const ks = path.split('.'); for (let i = 0; i < ks.length; i++) { if (c == null) return d; c = c[ks[i]]; } return c === undefined || c === null ? d : c; }
let SL = W_.ShapeLab = W_.ShapeLab || {};
const T3 = () => W_.THREE;

/* ======================================================================
   1. Colour language (DESIGN §10.1, house §3.1)
   ====================================================================== */
const hexRGB = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
const TRAMP = [[0, '#3f9cff'], [.15, '#8fd0ff'], [.37, '#ffd9a0'], [.6, '#ff9a3c'], [.82, '#ff4f00'], [1, '#fff1d6']].map(([t, h]) => [t, hexRGB(h)]);
const MRAMP = [[0, '#16222e'], [1 / 3, '#3f7f8f'], [2 / 3, '#9fd6dc'], [1, '#f4f1ea']].map(([t, h]) => [t, hexRGB(h)]);
function rampAt(stops, t, out) {
  out = out || [0, 0, 0]; t = clamp(fin(t, 0), 0, 1);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0] || i === stops.length - 1) {
    const a = stops[i - 1], b = stops[i], f = clamp((t - a[0]) / (b[0] - a[0]), 0, 1);
    out[0] = lerp(a[1][0], b[1][0], f); out[1] = lerp(a[1][1], b[1][1], f); out[2] = lerp(a[1][2], b[1][2], f); return out;
  }
  return out;
}
const tOfC = Tc => clamp((fin(Tc, 15) - 15) / 1585, 0, 1);
const tempRGB = (Tc, o) => rampAt(TRAMP, tOfC(Tc), o);          // sRGB 0..1
const machRGB = (M, o) => rampAt(MRAMP, clamp(fin(M, 0) / 3, 0, 1), o);
const s2l = v => v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
const lin = c => [s2l(c[0]), s2l(c[1]), s2l(c[2])];
const css = c => `rgb(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)})`;
const COL = { stage: '#0c0f14', glow: '#262d38', ink: '#f4f1ea', accent: '#ff4f00', air: '#8fd0ff', blade: '#c9ced4', warn: '#ffb14a', lp: '#7fb2ff', ip: '#c9ced4', hp: '#ffb14a' };

/* ======================================================================
   2. Design defaults (DESIGN §11.2, §5) and readers that never throw
   ====================================================================== */
const ROW_DEF = {
  fan: { stagger: 46, camber: 24, twist: 34, count: 20, chord: 45, taper: 0.9, tc: 5, sweep: 12, lean: 0, hubTip: 0.30, clearance: 0.8, tipSpeed: 440, material: 'titanium' },
  comp: { stagger: 38, camber: 30, twist: 18, count: 56, chord: 60, taper: 0.9, tc: 7, sweep: 0, lean: 0, hubTip: 0.70, clearance: 0.8, tipSpeed: 380, material: 'titanium' },
  turb: { stagger: 52, camber: 88, twist: 22, count: 68, chord: 70, taper: 0.9, tc: 12, sweep: 0, lean: 0, hubTip: 0.82, clearance: 0.8, tipSpeed: 420, material: 'nickel' }
};
const RANGES = {
  stagger: [10, 70], camber: [0, 120], twist: [0, 55], count: [12, 110], chord: [20, 80], taper: [0.6, 1.4], tc: [3, 14],
  sweep: [-20, 35], lean: [-15, 15], hubTip: [0.25, 0.85], clearance: [0.2, 3]
};
const DESIGN_DEF = {
  cond: { alt: 0, M: 0, dT: 0, throttle: 1 },
  arch: { spools: 2, bpr: 5.5, opr: 30, t4: 1400, fpr: 1.6, fprAuto: true, geared: false, gearRatio: 3, exhaust: 'separate', hpcType: 'axial',
    stages: { lpc: 3, ipc: 0, hpc: 9, hpt: 1, ipt: 0, lpt: 4 }, cooling: 18, afterburner: false, abT: 1700, flow: 400, tech: 2000 },
  inlet: { type: 'pitot', ramp1: 10, ramp2: 12, throat: 80, demand: 100, lip: 3, ld: 1.5, bleed: 0 },
  comb: { layout: 'annular', strategy: 'conventional', primaryAir: 30, length: 2.5, dp: 4.5, nozzles: 18, coolAir: 30, swirl: 0.8, fuel: 'jetA' },
  nozzle: { type: 'conv', ar: 1.0, throat: 100, half: 10, chev: 0, chevDepth: 10 }
};
/* a row with every field present, clamped to sane ranges (extreme sliders must never make NaN geometry) */
function rowOf(design, part) {
  const d = ROW_DEF[part] || ROW_DEF.fan, src = dget(design, 'rows.' + part, {}) || {}, o = {};
  for (const k in d) {
    if (k === 'material') { o[k] = String(src[k] || d[k]); continue; }
    let v = fin(+src[k], d[k]);
    if (RANGES[k]) v = clamp(v, RANGES[k][0] - (k === 'camber' ? 0 : 0), RANGES[k][1]);
    o[k] = v;
  }
  o.count = Math.round(clamp(o.count, 3, 140));
  return o;
}
function sec(design, key) {
  const d = DESIGN_DEF[key], s = dget(design, key, {}) || {}, o = {};
  for (const k in d) o[k] = (typeof d[k] === 'number') ? fin(+s[k], d[k]) : (s[k] === undefined || s[k] === null ? d[k] : s[k]);
  if (key === 'arch') { o.stages = {}; for (const k in d.stages) o.stages[k] = Math.round(clamp(fin(+dget(s, 'stages.' + k, d.stages[k]), d.stages[k]), 0, 16)); }
  return o;
}
const isCdi = t => /^(cd|cdi|con-?di|condi|cd-?nozzle)/i.test(String(t || ''));
const inletKind = t => { t = String(t || 'pitot').toLowerCase(); return /two|2|ramp2|double/.test(t) ? 2 : /ramp|one|1|wedge/.test(t) ? 1 : 0; };
const matKind = m => { m = String(m || '').toLowerCase(); return /comp|cfrp|carbon/.test(m) ? 'composite' : /ni|inconel|super/.test(m) ? 'nickel' : /al/.test(m) ? 'aluminium' : /steel/.test(m) ? 'steel' : 'titanium'; };

/* result readers (DESIGN §11.3) with defensive defaults */
function partRes(result, part) { return dget(result, 'parts.' + part, null) || {}; }
function stationTemps(result) {
  const st = dget(result, 'engine.stations', null);
  if (!Array.isArray(st) || !st.length) return null;
  const pts = st.map(s => [fin(+s.x, NaN), fin(+s.T, NaN)]).filter(p => isFinite(p[0]) && isFinite(p[1])).sort((a, b) => a[0] - b[0]);
  if (!pts.length) return null;
  const toC = pts.some(p => p[1] > 400) && pts.every(p => p[1] > 150) ? 273.15 : 0;  // stations may be in K
  return pts.map(p => [p[0], p[1] - toC]);
}
function sampleLine(pts, x) {
  if (!pts || !pts.length) return 0;
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const a = pts[i - 1], b = pts[i]; return lerp(a[1], b[1], (x - a[0]) / ((b[0] - a[0]) || 1)); }
  return pts[pts.length - 1][1];
}

/* ======================================================================
   3. Pure geometry (no THREE): aerofoils, blade loft, revolve, extrude, shells
   Every builder returns { pos:[], idx:[], nor?:[], col?:[], uv?:[], groups?:[[start,count,mat]] }
   ====================================================================== */
/* Aerofoil on a circular-arc camber line with NACA-65-like thickness (closed trailing edge).
   chordAngle and the signed camber are in degrees; angles measured from the axis (a) towards +b.
   Returns points from LE (k = 0) to TE (k = n) on both sides, unit chord centred on mid-chord. */
function aerofoil(chordAngle, camber, tc, n, nose) {
  const c = clamp(fin(camber, 0), -170, 170) * DEG, s = fin(chordAngle, 0) * DEG, cs = Math.cos(s), sn = Math.sin(s);
  const sg = c < 0 ? -1 : 1, ac = Math.abs(c);
  const R = ac > 1e-4 ? 0.5 / Math.sin(ac / 2) : 0;
  tc = clamp(fin(tc, .06), .005, .4); nose = nose || 0;
  const up = [], lo = [], us = [];
  for (let k = 0; k <= n; k++) {
    const u = (1 - Math.cos(Math.PI * k / n)) / 2, x = u - 0.5;
    let yc = 0, sl = 0;
    if (R > 0) { const q = Math.sqrt(Math.max(R * R - x * x, 1e-9)); yc = sg * (q - R * Math.cos(ac / 2)); sl = -sg * x / q; }
    /* NACA 65-series-like: fuller forward, max near 40 %; 'nose' blends in a rounder leading edge (turbines) */
    let yt = 5 * tc * (0.2969 * Math.sqrt(u) - 0.1260 * u - 0.3516 * u * u + 0.2843 * u * u * u - 0.1036 * u * u * u * u);
    if (nose) yt = lerp(yt, tc * 0.5 * 1.15 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.62)), 0.85) * (1 - 0.15 * u), nose);
    const l = Math.hypot(1, sl), nx = -sl / l, ny = 1 / l;
    const ux = x + nx * yt, uy = yc + ny * yt, lx = x - nx * yt, ly = yc - ny * yt;
    up.push([ux * cs - uy * sn, ux * sn + uy * cs]); lo.push([lx * cs - ly * sn, lx * sn + ly * cs]); us.push(u);
  }
  return { up, lo, u: us, n, inAngle: (fin(chordAngle, 0) + fin(camber, 0) / 2), outAngle: (fin(chordAngle, 0) - fin(camber, 0) / 2) };
}
const quad3 = (h, m, t, s) => h * (2 * s - 1) * (s - 1) + m * 4 * s * (1 - s) + t * s * (2 * s - 1);

/* The learner's blade row as a function of span s (0 = root, 1 = tip). Tip radius is always 1.0 (DESIGN §4.1). */
function bladeSpec(row, part) {
  const turb = part === 'turb';
  const ht = clamp(row.hubTip, .2, .9), span = 1 - ht, gap = clamp(row.clearance, 0, 5) / 100 * span;
  const rRoot = ht - 0.02, rTip = 1 - gap, rMid = (ht + 1 - gap) / 2;
  const c0 = clamp(row.chord, 10, 100) / 100 * span;
  const sw = Math.tan(clamp(row.sweep, -40, 45) * DEG), ln = Math.tan(clamp(row.lean, -25, 25) * DEG);
  return {
    part, turb, hubR: ht, tipR: rTip, midR: rMid, span, count: row.count, gap,
    at(s) {
      const r = lerp(rRoot, rTip, s);
      const chord = c0 * lerp(1, clamp(row.taper, .3, 2), s);
      const stg = row.stagger + row.twist * (s - 0.5);
      const cam = turb ? row.camber * (1.12 - 0.24 * s) : row.camber * (1.4 - 0.8 * s);
      const tcv = row.tc / 100 * quad3(1.6, 1, 0.7, s) * (turb ? 1.8 : 1);
      /* compressor rows: chord at the stagger angle, camber turns the flow back towards the axis.
         turbine rows: highly cambered the other way; chord angle ~0.62 x stagger keeps exit angles physical (< 80 deg) */
      const chordAngle = turb ? 0.62 * stg : stg, camSigned = turb ? -cam : cam;
      return { r, chord, chordAngle, camber: camSigned, tc: tcv, da: sw * (r - rMid), db: ln * (r - rMid), stagger: stg };
    }
  };
}
/* section outline at span s, in (a, b) with chord scaling and stacking applied */
function sectionAt(spec, s, n, nose) {
  const p = spec.at(s), f = aerofoil(p.chordAngle, p.camber, p.tc, n, nose);
  const map = q => [q[0] * p.chord + p.da, q[1] * p.chord + p.db];
  return { p, up: f.up.map(map), lo: f.lo.map(map), u: f.u, inAngle: f.inAngle, outAngle: f.outAngle };
}
/* Loft a blade: J span stations x (2n) points. Local frame: x = axial, wrapped on cylinders at phi = 0
   ((x, r cos(b/r), r sin(b/r))). col marks the leading-edge strip (first 8 % of chord). */
function loftBlade(spec, J, n, opts) {
  opts = opts || {};
  const nose = spec.turb ? 0.55 : 0;
  const pos = [], idx = [], col = [], span = [];
  const rings = [];
  for (let j = 0; j < J; j++) {
    const s = j / (J - 1), S = sectionAt(spec, s, n, nose), r = S.p.r, ring = [];
    const push = (q, u) => {
      ring.push(pos.length / 3);
      if (opts.flat) pos.push(q[0], r, q[1]);
      else { const ph = q[1] / Math.max(r, .05); pos.push(q[0], r * Math.cos(ph), r * Math.sin(ph)); }
      col.push(u < 0.08 ? 1 : 0); span.push(s);
    };
    for (let k = 0; k <= n; k++) push(S.up[k], S.u[k]);
    for (let k = n - 1; k >= 1; k--) push(S.lo[k], S.u[k]);
    rings.push(ring);
  }
  const M = rings[0].length;
  for (let j = 0; j < J - 1; j++) for (let k = 0; k < M; k++) {
    const a = rings[j][k], b = rings[j][(k + 1) % M], c = rings[j + 1][(k + 1) % M], d = rings[j + 1][k];
    idx.push(a, b, d, b, c, d);
  }
  /* side orientation: the normal at mid-span, mid-chord on the upper surface must point away from the section centre */
  {
    const jm = Math.floor((J - 1) / 2), k = Math.floor(n / 2), a = rings[jm][k], b = rings[jm][k + 1], d = rings[jm + 1][k];
    const nrm = triN(pos, a, b, d); let cx = 0, cy = 0, cz = 0; rings[jm].forEach(i => { cx += pos[i * 3]; cy += pos[i * 3 + 1]; cz += pos[i * 3 + 2]; });
    cx /= M; cy /= M; cz /= M;
    if (nrm[0] * (pos[a * 3] - cx) + nrm[1] * (pos[a * 3 + 1] - cy) + nrm[2] * (pos[a * 3 + 2] - cz) < 0) for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; }
  }
  const cap = (ring, out) => {
    const base = pos.length / 3, start = idx.length;
    ring.forEach(i => { pos.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); col.push(col[i]); span.push(span[i]); });
    const U = k => base + k, L = k => k === 0 ? base : k === n ? base + n : base + 2 * n - k;
    for (let k = 0; k < n; k++) {
      const t1 = [U(k), L(k + 1), U(k + 1)], t2 = [U(k), L(k), L(k + 1)];
      [t1, t2].forEach(t => { if (t[0] === t[1] || t[1] === t[2] || t[0] === t[2]) return; idx.push(t[0], t[1], t[2]); });
    }
    /* cap faces radially out (tip) or in (root) */
    for (let i = start; i < idx.length; i += 3) {
      const a = idx[i], nn = triN(pos, a, idx[i + 1], idx[i + 2]), y = pos[a * 3 + 1], z = pos[a * 3 + 2], rl = Math.hypot(y, z) || 1;
      if ((nn[1] * y + nn[2] * z) / rl * out < 0) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; }
    }
  };
  cap(rings[J - 1], 1);
  if (opts.rootCap) cap(rings[0], -1);
  return { pos, idx, col, span };
}
function triN(p, a, b, c) { a *= 3; b *= 3; c *= 3; const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2]; return [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; }
/* orientation check so the outer surface faces out (works for any stagger and camber sign) */
function fixWinding(m) {
  /* signed volume: positive means outward-facing triangles for a closed-ish mesh */
  let v = 0; const p = m.pos, I = m.idx;
  for (let i = 0; i < I.length; i += 3) {
    const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3;
    v += p[a] * (p[b + 1] * p[c + 2] - p[b + 2] * p[c + 1]) - p[a + 1] * (p[b] * p[c + 2] - p[b + 2] * p[c]) + p[a + 2] * (p[b] * p[c + 1] - p[b + 1] * p[c]);
  }
  if (v < 0) for (let i = 0; i < I.length; i += 3) { const t = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t; }
  return m;
}

/* ear-clipping triangulation of a simple polygon [[x,y],...] (cut faces, extrusion caps) */
function polyArea(P) { let a = 0; for (let i = 0, n = P.length; i < n; i++) { const p = P[i], q = P[(i + 1) % n]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; }
function triangulate(P) {
  const n = P.length; if (n < 3) return [];
  const V = []; const ccw = polyArea(P) > 0;
  for (let i = 0; i < n; i++) V.push(ccw ? i : n - 1 - i);
  const out = []; let guard = 0, nv = n;
  const inside = (ax, ay, bx, by, cx, cy, px, py) => ((cx - bx) * (py - by) - (cy - by) * (px - bx) >= -1e-12) && ((bx - ax) * (py - ay) - (by - ay) * (px - ax) >= -1e-12) && ((ax - cx) * (py - cy) - (ay - cy) * (px - cx) >= -1e-12);
  let v = nv - 1;
  while (nv > 2 && guard++ < 20000) {
    let u = v; if (nv <= u) u = 0; v = u + 1; if (nv <= v) v = 0; let w = v + 1; if (nv <= w) w = 0;
    const A = P[V[u]], B = P[V[v]], C = P[V[w]];
    let ear = ((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0])) > 1e-14;
    if (ear) for (let p = 0; p < nv; p++) { if (p === u || p === v || p === w) continue; const Q = P[V[p]]; if (inside(A[0], A[1], B[0], B[1], C[0], C[1], Q[0], Q[1])) { ear = false; break; } }
    if (ear) { out.push([V[u], V[v], V[w]]); V.splice(v, 1); nv--; guard = 0; }
    if (guard > 2 * nv + 4) { /* degenerate: fan the rest */ for (let i = 1; i < nv - 1; i++) out.push([V[0], V[i], V[i + 1]]); break; }
  }
  return out;
}
/* centripetal-ish Catmull-Rom resample of an open polyline, keeping 'sharp' indices */
function smoothLine(pts, per, sharp) {
  per = per || 6; sharp = sharp || [];
  if (pts.length < 3) return pts.map(p => p.slice());
  const out = [pts[0].slice()];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[sharp.includes(i) ? i : Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[sharp.includes(i + 1) ? i + 1 : Math.min(pts.length - 1, i + 2)];
    for (let k = 1; k <= per; k++) {
      const t = k / per, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map(d => 0.5 * ((2 * p1[d]) + (-p0[d] + p2[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * t3)));
    }
  }
  return out;
}
/* a closed (x, r) loop from a line and a thickness, offset along the line's normal to larger r (side=+1) or smaller (side=-1) */
function offsetLoop(line, t, side) {
  const n = line.length, off = [];
  for (let i = 0; i < n; i++) {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0], dr = b[1] - a[1]; const l = Math.hypot(dx, dr) || 1; dx /= l; dr /= l;
    let nx = -dr, nr = dx; if (nr * side < 0) { nx = -nx; nr = -nr; }
    off.push([line[i][0] + nx * t, Math.max(0, line[i][1] + nr * t)]);
  }
  return line.map(p => p.slice()).concat(off.reverse());
}
/* revolve a closed (x, r) loop about X from phi0 to phi1 (deg; phi from +Y towards +Z).
   group 0: swept surface, group 1: the two cut faces (painted), normals averaged under 40 deg corners. */
function revolve(loop, p0, p1, segs, o) {
  o = o || {};
  let pts = loop.map(p => [fin(p[0], 0), Math.max(0, fin(p[1], 0))]);
  if (polyArea(pts) < 0) pts = pts.reverse();
  /* drop duplicate neighbours */
  pts = pts.filter((p, i) => { const q = pts[(i + 1) % pts.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-7; });
  const N = pts.length, full = (p1 - p0) >= 359.999;
  const ns = Math.max(3, Math.ceil(segs * (p1 - p0) / 360));
  const A0 = p0 * DEG, dA = (p1 - p0) * DEG / ns;
  const pos = [], nor = [], uv = [], cl = [], idx0 = [], idx1 = [], idx2 = [];
  const en = [];
  for (let i = 0; i < N; i++) { const a = pts[i], b = pts[(i + 1) % N]; const dx = b[0] - a[0], dr = b[1] - a[1], l = Math.hypot(dx, dr) || 1e-9; en.push([dr / l, -dx / l]); }
  /* CCW loop in (x, r): outward normal of edge (dx, dr) is (dr, -dx) */
  const cosLim = Math.cos(40 * DEG);
  const avg = (e0, e1) => { const a = en[e0], b = en[e1]; if (a[0] * b[0] + a[1] * b[1] > cosLim) { const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; } return null; };
  const cfn = o.colorFn;
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N, pa = pts[i], pb = pts[j];
    if (pa[1] < 1e-6 && pb[1] < 1e-6) continue;
    const na = avg((i - 1 + N) % N, i) || en[i], nb = avg(i, j) || en[i];
    const base = pos.length / 3, ca = cfn ? cfn(pa[0], pa[1]) : null, cb = cfn ? cfn(pb[0], pb[1]) : null;
    const tgt = o.edgeGroup && o.edgeGroup(pa, pb) === 2 ? idx2 : idx0;
    for (let k = 0; k <= ns; k++) {
      const ph = A0 + k * dA, c = Math.cos(ph), s = Math.sin(ph);
      pos.push(pa[0], pa[1] * c, pa[1] * s, pb[0], pb[1] * c, pb[1] * s);
      nor.push(na[0], na[1] * c, na[1] * s, nb[0], nb[1] * c, nb[1] * s);
      uv.push(pa[0], ph * Math.max(pa[1], .05), pb[0], ph * Math.max(pb[1], .05));
      if (ca) cl.push(ca[0], ca[1], ca[2], cb[0], cb[1], cb[2]); else cl.push(1, 1, 1, 1, 1, 1);
    }
    for (let k = 0; k < ns; k++) {
      const A = base + 2 * k, B = A + 1, A2 = A + 2, B2 = A + 3;
      /* outward winding for a CCW (x,r) loop swept with increasing phi */
      if (pb[1] > 1e-6) tgt.push(A, B, B2);
      if (pa[1] > 1e-6) tgt.push(A, B2, A2);
    }
  }
  if (!full) {
    const tris = triangulate(pts);
    [[p0, -1], [p1, 1]].forEach(([pd, sg]) => {
      const ph = pd * DEG, c = Math.cos(ph), s = Math.sin(ph);
      const nrm = [0, -s * sg, c * sg];       // d/dphi direction (outward at phi1, inward at phi0)
      const base = pos.length / 3;
      pts.forEach(p => { pos.push(p[0], p[1] * c, p[1] * s); nor.push(nrm[0], nrm[1], nrm[2]); uv.push(p[0], p[1]); const cc = cfn ? cfn(p[0], p[1]) : null; cc ? cl.push(cc[0], cc[1], cc[2]) : cl.push(1, 1, 1); });
      tris.forEach(t => {
        /* (x, r) CCW triangles map to a face whose normal is -phi-hat; flip for the phi1 face */
        if (sg > 0) idx1.push(base + t[0], base + t[1], base + t[2]); else idx1.push(base + t[0], base + t[2], base + t[1]);
      });
    });
  }
  const idx = idx0.concat(idx1, idx2);
  return { pos, nor, uv, col: cl, idx, groups: [[0, idx0.length, 0], [idx0.length, idx1.length, 1], [idx0.length + idx1.length, idx2.length, 2]] };
}
/* closed prism from a polygon in the x-y plane, between z0 and z1 (z1 face = the cut face, group 1) */
function extrude(poly, z0, z1, o) {
  o = o || {};
  let P = poly.map(p => [fin(p[0], 0), fin(p[1], 0)]);
  if (polyArea(P) < 0) P = P.reverse();
  const n = P.length, pos = [], nor = [], col = [], i0 = [], i1 = [];
  const cfn = o.colorFn;
  for (let i = 0; i < n; i++) {
    const a = P[i], b = P[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = dy / l, ny = -dx / l;
    const base = pos.length / 3;
    pos.push(a[0], a[1], z0, b[0], b[1], z0, b[0], b[1], z1, a[0], a[1], z1);
    for (let k = 0; k < 4; k++) { nor.push(nx, ny, 0); col.push(1, 1, 1); }
    i0.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  const tris = triangulate(P);
  [[z0, -1], [z1, 1]].forEach(([z, sg]) => {
    const base = pos.length / 3;
    P.forEach(p => { pos.push(p[0], p[1], z); nor.push(0, 0, sg); const c = cfn ? cfn(p[0], p[1]) : [1, 1, 1]; col.push(c[0], c[1], c[2]); });
    const arr = sg > 0 && o.cutZ1 !== false ? i1 : i0;
    tris.forEach(t => sg > 0 ? arr.push(base + t[0], base + t[1], base + t[2]) : arr.push(base + t[0], base + t[2], base + t[1]));
  });
  const idx = i0.concat(i1);
  return { pos, nor, col, idx, groups: [[0, i0.length, 0], [i0.length, i1.length, 1]] };
}
/* a thick shell from a parametric surface S(u, v) -> [x, y, z], offset by thickness along its normal (inwards = -n).
   Closed solid: two skins plus the four edge strips. Used for chevrons, lobed mixers and other non-revolved skins. */
function shellGrid(S, nu, nv, t, o) {
  o = o || {};
  const P = [], N = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu, v = j / nv, p = S(u, v);
    const e = 1e-3, pu = S(Math.min(1, u + e), v), pu0 = S(Math.max(0, u - e), v), pv = S(u, Math.min(1, v + e)), pv0 = S(u, Math.max(0, v - e));
    const du = [pu[0] - pu0[0], pu[1] - pu0[1], pu[2] - pu0[2]], dv = [pv[0] - pv0[0], pv[1] - pv0[1], pv[2] - pv0[2]];
    let n = [du[1] * dv[2] - du[2] * dv[1], du[2] * dv[0] - du[0] * dv[2], du[0] * dv[1] - du[1] * dv[0]];
    const l = Math.hypot(n[0], n[1], n[2]) || 1; n = n.map(q => q / l * (o.flip ? -1 : 1));
    P.push(p); N.push(n);
  }
  const pos = [], idx = [], W = nu + 1;
  const vid = (i, j, side) => (side * (nv + 1) * W) + j * W + i;
  [0, 1].forEach(side => P.forEach((p, k) => { const n = N[k], d = side ? -t : 0; pos.push(p[0] + n[0] * d, p[1] + n[1] * d, p[2] + n[2] * d); }));
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = vid(i, j, 0), b = vid(i + 1, j, 0), c = vid(i + 1, j + 1, 0), d = vid(i, j + 1, 0);
    idx.push(a, b, c, a, c, d);
    const a1 = vid(i, j, 1), b1 = vid(i + 1, j, 1), c1 = vid(i + 1, j + 1, 1), d1 = vid(i, j + 1, 1);
    idx.push(a1, c1, b1, a1, d1, c1);
  }
  const edge = (list) => { for (let k = 0; k < list.length - 1; k++) { const [i0, j0] = list[k], [i1, j1] = list[k + 1]; const a = vid(i0, j0, 0), b = vid(i1, j1, 0), a1 = vid(i0, j0, 1), b1 = vid(i1, j1, 1); idx.push(a, a1, b1, a, b1, b); } };
  const L = (f) => { const r = []; for (let k = 0; k <= f.n; k++) r.push(f.at(k)); return r; };
  edge(L({ n: nu, at: k => [k, 0] }).reverse()); edge(L({ n: nv, at: k => [nu, k] }).reverse()); edge(L({ n: nu, at: k => [k, nv] })); edge(L({ n: nv, at: k => [0, k] }));
  return fixWinding({ pos, idx });
}
function mergeMeshes(list) {
  const out = { pos: [], idx: [], col: [], nor: [] }; let anyNor = list.every(m => m.nor), anyCol = list.some(m => m.col);
  list.forEach(m => {
    const base = out.pos.length / 3;
    for (let i = 0; i < m.pos.length; i++) out.pos.push(m.pos[i]);
    if (anyNor) for (let i = 0; i < m.nor.length; i++) out.nor.push(m.nor[i]);
    if (anyCol) { if (m.col && m.col.length === m.pos.length) for (let i = 0; i < m.col.length; i++) out.col.push(m.col[i]); else for (let i = 0; i < m.pos.length; i++) out.col.push(1); }
    for (let i = 0; i < m.idx.length; i++) out.idx.push(m.idx[i] + base);
  });
  if (!anyNor) delete out.nor; if (!anyCol) delete out.col;
  return out;
}
function xformMesh(m, f) { const p = m.pos; for (let i = 0; i < p.length; i += 3) { const q = f(p[i], p[i + 1], p[i + 2]); p[i] = q[0]; p[i + 1] = q[1]; p[i + 2] = q[2]; } if (m.nor) delete m.nor; return m; }
const rotX = (ph) => { const c = Math.cos(ph), s = Math.sin(ph); return (x, y, z) => [x, y * c - z * s, y * s + z * c]; };
function meshHasNaN(m) { const p = m.pos; for (let i = 0; i < p.length; i++) if (!isFinite(p[i])) return true; return false; }

/* small gas dynamics for defaults when the result lacks a field (never shown as numbers, only to place shocks) */
function obliqueBeta(M, thetaDeg) {
  const g = 1.4, th = thetaDeg * DEG; if (M <= 1 || th <= 0) return M > 1 ? Math.asin(1 / M) / DEG : 90;
  let best = null;
  for (let b = Math.asin(1 / M) + 1e-4; b < Math.PI / 2; b += 0.002) {
    const t = Math.atan(2 / Math.tan(b) * (M * M * Math.sin(b) ** 2 - 1) / (M * M * (g + Math.cos(2 * b)) + 2));
    if (t >= th) { best = b; break; }
  }
  return best ? best / DEG : 90;
}
function obliqueM2(M, thetaDeg, betaDeg) {
  const g = 1.4, b = betaDeg * DEG, th = thetaDeg * DEG, Mn = M * Math.sin(b);
  if (Mn <= 1) return M;
  const Mn2 = Math.sqrt((1 + (g - 1) / 2 * Mn * Mn) / (g * Mn * Mn - (g - 1) / 2));
  return Mn2 / Math.sin(b - th);
}

/* ======================================================================
   4. THREE layer: geometry wrappers, materials, textures, shaders
   ====================================================================== */
let T = null;            // THREE namespace once loaded
const TIERS = {
  high: { name: 'high', dpr: 2, J: 7, n: 12, segs: 96, ribbons: 28, rib: 1, eJ: 3, eN: 6, bloom: 2, tri: 450000, draws: 70, details: 1, holesHi: 1 },
  medium: { name: 'medium', dpr: 1.5, J: 5, n: 10, segs: 72, ribbons: 24, rib: 1, eJ: 3, eN: 6, bloom: 4, tri: 280000, draws: 60, details: 1, holesHi: 1 },
  low: { name: 'low', dpr: 1.5, J: 3, n: 8, segs: 48, ribbons: 12, rib: .5, eJ: 3, eN: 5, bloom: 0, tri: 150000, draws: 45, details: 0, holesHi: 0 }
};
function toGeo(m, o) {
  o = o || {};
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(m.pos, 3));
  if (m.nor && m.nor.length === m.pos.length) g.setAttribute('normal', new T.Float32BufferAttribute(m.nor, 3));
  if (m.uv && m.uv.length * 3 === m.pos.length * 2) g.setAttribute('uv', new T.Float32BufferAttribute(m.uv, 2));
  if (m.col) {
    if (m.col.length === m.pos.length) g.setAttribute('color', new T.Float32BufferAttribute(m.col, 3));
    else if (m.col.length * 3 === m.pos.length) { const c = new Float32Array(m.pos.length); const hi = o.leHi || 1.3; for (let i = 0; i < m.col.length; i++) { const v = m.col[i] ? hi : 1; c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = v; } g.setAttribute('color', new T.BufferAttribute(c, 3)); }
  }
  const nv = m.pos.length / 3;
  g.setIndex(nv > 65535 ? new T.Uint32BufferAttribute(m.idx, 1) : new T.Uint16BufferAttribute(m.idx, 1));
  if (m.groups) m.groups.forEach(([s, c, mi]) => { if (c > 0) g.addGroup(s, c, mi); });
  if (!g.attributes.normal) g.computeVertexNormals();
  g.computeBoundingBox(); g.computeBoundingSphere();
  return g;
}
const GLSL_RAMP = `
vec3 rampC(float t){t=clamp(t,0.,1.);
 vec3 c0=vec3(0.0513,0.3325,1.0),c1=vec3(0.2747,0.6308,1.0),c2=vec3(1.0,0.6939,0.3515),c3=vec3(1.0,0.3231,0.0452),c4=vec3(1.0,0.0782,0.0),c5=vec3(1.0,0.8796,0.6724);
 if(t<0.15)return mix(c0,c1,t/0.15);
 if(t<0.37)return mix(c1,c2,(t-0.15)/0.22);
 if(t<0.60)return mix(c2,c3,(t-0.37)/0.23);
 if(t<0.82)return mix(c3,c4,(t-0.60)/0.22);
 return mix(c4,c5,(t-0.82)/0.18);}
`;
const SHADER_TAIL = `
 #include <tonemapping_fragment>
 #include <encodings_fragment>
`;
/* materials shared by every bench (house §4.7) */
const MATDEF = {
  titanium: { c: '#858c95', m: 1, r: .38, e: .55 }, steel: { c: '#737a83', m: 1, r: .42, e: .58 }, nickel: { c: '#6e6862', m: 1, r: .46, e: .55 },
  composite: { c: '#23272e', m: .2, r: .4, e: .6 }, aluminium: { c: '#b9bec5', m: 1, r: .28, e: .62 }, polished: { c: '#c9ced4', m: 1, r: .18, e: .55 },
  casing: { c: '#5d636b', m: .85, r: .5, e: .45 }, drum: { c: '#666d75', m: 1, r: .4, e: .55 },
  paint: { c: '#e9e6df', m: 0, r: .42, phys: 1 }, dark: { c: '#1d2126', m: .3, r: .55 }, liner: { c: '#2a2e34', m: 0, r: .85 },
  hole: { c: '#07080a', m: 0, r: .9 }, bolt: { c: '#b9bec5', m: 1, r: .25 },
  cutCold: { c: '#3c6ea8', m: 0, r: .6 }, cutAmber: { c: '#c9963a', m: 0, r: .6 }, cutRed: { c: '#c4472b', m: 0, r: .6 },
  cutHeat: { c: '#ffffff', m: 0, r: .62, vc: 1 }, section: { c: '#2c333c', m: 0, r: .78 }
};
function makeMat(key, extra) {
  const d = MATDEF[key] || MATDEF.steel;
  const P = Object.assign({ color: new T.Color(d.c), metalness: d.m, roughness: d.r, envMapIntensity: d.e || 0.6, vertexColors: !!d.vc }, extra || {});
  const m = d.phys ? new T.MeshPhysicalMaterial(Object.assign(P, { clearcoat: .6, clearcoatRoughness: .25 })) : new T.MeshStandardMaterial(P);
  m.name = key; return m;
}
/* emissive driven by per-instance colour (unevenly glowing vanes, hot blades) */
function instEmissiveMat(base, emissiveHex, intensity) {
  const m = makeMat(base, { emissive: new T.Color(emissiveHex), emissiveIntensity: intensity });
  m.onBeforeCompile = sh => {
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <color_fragment>', '')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n#if defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )\n totalEmissiveRadiance *= vColor;\n#endif');
  };
  m.customProgramCacheKey = () => 'instEm';
  return m;
}
/* section caps: while a clipping plane cuts a closed solid, its back faces show as a flat painted cut face */
function addCap(m, hex) {
  const prev = m.onBeforeCompile, cap = { value: new T.Color(hex) };
  m.userData.cap = cap;
  m.onBeforeCompile = (sh, r) => {
    if (prev) prev(sh, r);
    sh.uniforms.uCap = cap;
    sh.fragmentShader = 'uniform vec3 uCap;\n' + sh.fragmentShader.replace('#include <tonemapping_fragment>', 'if(!gl_FrontFacing){gl_FragColor=vec4(uCap,1.0);}\n#include <tonemapping_fragment>');
  };
  const k = m.customProgramCacheKey ? m.customProgramCacheKey() : '';
  m.customProgramCacheKey = () => k + 'cap';
  return m;
}
function canvasTex(w, h, draw, srgb) {
  const c = D_.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext && c.getContext('2d');
  if (x) { try { draw(x, w, h); } catch (e) { /* headless canvas without 2D: blank texture */ } }
  const t = new T.CanvasTexture(c); if (srgb !== false) t.encoding = T.sRGBEncoding;
  t.userData = { canvas: c, ctx: x };
  return t;
}
function spiralTex() {
  return canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#22262c'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#f4f1ea'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath();
    for (let i = 0; i <= 120; i++) { const t = i / 120, a = t * 1.5 * TAU, r = t * w * .48; const px = w / 2 + r * Math.cos(a), py = h / 2 + r * Math.sin(a); i ? x.lineTo(px, py) : x.moveTo(px, py); }
    x.stroke();
  });
}
/* ribbons: screen-facing strips with comet heads moving downstream; separated air widens, slows and turns grey-violet
   (low-energy air), and recirculation bubbles are closed loops (no red, no broken glass: DESIGN §4.1, critique 11) */
function ribbonMat(U) {
  return new T.ShaderMaterial({
    uniforms: { uTime: U.time, uSpeed: { value: .35 }, uW: { value: .012 }, uStall: { value: 0 }, uAlpha: { value: 1 }, uRep: { value: 2.5 }, uRev: { value: 0 } },
    vertexShader: `attribute float aU;attribute float aSeed;attribute float aSide;attribute float aT;attribute float aSep;attribute vec3 aTan;
uniform float uW;uniform float uTime;uniform float uStall;
varying float vU;varying float vSeed;varying float vSide;varying float vT;varying float vSep;
void main(){vU=aU;vSeed=aSeed;vSide=aSide;vT=aT;vSep=aSep;
 vec4 mv=modelViewMatrix*vec4(position,1.0);
 vec3 tv=(modelViewMatrix*vec4(aTan,0.0)).xyz;
 vec3 vd=normalize(-mv.xyz);
 vec3 sd=cross(normalize(tv+vec3(1e-5)),vd);float sl=length(sd);sd=sl>1e-4?sd/sl:vec3(0.0,1.0,0.0);
 float w=uW*(1.0+1.8*aSep);
 float wob=step(aSep,0.97)*aSep*(0.008+0.03*uStall)*sin(aU*30.0+uTime*(3.0+4.0*uStall)+aSeed*31.0);
 mv.xyz+=sd*(aSide*w*0.5+wob);
 gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform float uTime;uniform float uSpeed;uniform float uStall;uniform float uAlpha;uniform float uRep;uniform float uRev;
varying float vU;varying float vSeed;varying float vSide;varying float vT;varying float vSep;
${GLSL_RAMP}
float comet(float p){return smoothstep(0.0,0.85,p)*(1.0-smoothstep(0.92,1.0,p));}
void main(){
 vec3 c=rampC(vT);
 float dir=1.0-2.0*uRev*step(0.35,vSep);
 /* separated, low-energy air: slower, wider, grey-violet (no red, no broken glass) */
 float sp=smoothstep(0.05,0.6,vSep);
 float bub=step(0.97,vSep);
 float p=fract(vU*mix(uRep,1.6,bub)-uTime*uSpeed*dir*mix(1.0,0.32,sp)+vSeed);
 float a=0.2+0.8*comet(p);
 float edge=mix(smoothstep(0.0,0.06,vU)*(1.0-smoothstep(0.9,1.0,vU)),1.0,bub);
 float side=1.0-smoothstep(0.45,1.0,abs(vSide));
 a*=edge*(0.55+0.45*side)*(1.0-0.35*sp);
 vec3 violet=vec3(0.50,0.44,0.78);
 c=mix(c,violet,sp*0.85);
 a*=mix(1.0,0.75,bub)*(1.0+0.25*uStall*sp);
 a*=uAlpha;
 gl_FragColor=vec4(c*a*1.5,a);
${SHADER_TAIL}}`,
    transparent: true, depthWrite: false, depthTest: true, blending: T.AdditiveBlending, side: T.DoubleSide
  });
}
/* build ribbon geometry from polylines: [{pts:[[x,y,z]...], T:[t0..1 per point] | t, sep:[...]|0, seed}] */
function ribbonGeo(lines) {
  let nv = 0, ni = 0; lines.forEach(l => { nv += l.pts.length * 2; ni += (l.pts.length - 1) * 6; });
  const pos = new Float32Array(nv * 3), tan = new Float32Array(nv * 3), aU = new Float32Array(nv), aSeed = new Float32Array(nv), aSide = new Float32Array(nv), aT = new Float32Array(nv), aSep = new Float32Array(nv);
  const idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  let v = 0, k = 0;
  lines.forEach(l => {
    const P = l.pts, n = P.length, base = v;
    for (let i = 0; i < n; i++) {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)];
      let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2]; const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
      const tt = Array.isArray(l.T) ? l.T[i] : fin(l.T, 0), sp = Array.isArray(l.sep) ? l.sep[i] : fin(l.sep, 0);
      for (let sd = -1; sd <= 1; sd += 2) {
        pos[v * 3] = P[i][0]; pos[v * 3 + 1] = P[i][1]; pos[v * 3 + 2] = P[i][2];
        tan[v * 3] = tx; tan[v * 3 + 1] = ty; tan[v * 3 + 2] = tz;
        aU[v] = i / (n - 1); aSeed[v] = fin(l.seed, 0); aSide[v] = sd; aT[v] = clamp(fin(tt, 0), 0, 1); aSep[v] = clamp(fin(sp, 0), 0, 1); v++;
      }
      if (i < n - 1) { const q = base + i * 2; idx[k++] = q; idx[k++] = q + 1; idx[k++] = q + 2; idx[k++] = q + 1; idx[k++] = q + 3; idx[k++] = q + 2; }
    }
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('aTan', new T.BufferAttribute(tan, 3));
  g.setAttribute('aU', new T.BufferAttribute(aU, 1)); g.setAttribute('aSeed', new T.BufferAttribute(aSeed, 1)); g.setAttribute('aSide', new T.BufferAttribute(aSide, 1));
  g.setAttribute('aT', new T.BufferAttribute(aT, 1)); g.setAttribute('aSep', new T.BufferAttribute(aSep, 1));
  g.setIndex(new T.BufferAttribute(idx, 1)); g.computeBoundingSphere();
  return g;
}
/* soft additive sheet (shock planes, Mach disc): uv.x along, uv.y across; edges feathered */
function sheetMat(hex, alpha) {
  return new T.ShaderMaterial({
    uniforms: { uC: { value: new T.Color(hex) }, uA: { value: alpha }, uTime: { value: 0 }, uFeather: { value: new T.Vector2(.12, .2) } },
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: `uniform vec3 uC;uniform float uA;uniform vec2 uFeather;varying vec2 vUv;
void main(){float a=uA*smoothstep(0.0,uFeather.x,vUv.x)*smoothstep(0.0,uFeather.x,1.0-vUv.x)*smoothstep(0.0,uFeather.y,vUv.y)*smoothstep(0.0,uFeather.y*0.5,1.0-vUv.y);
 gl_FragColor=vec4(uC*a,a);${SHADER_TAIL}}`,
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide
  });
}
/* volumetric-looking additive body of revolution (plume, flames, diamonds): brightness from an attribute and view angle */
function glowMat(hex, alpha, o) {
  o = o || {};
  return new T.ShaderMaterial({
    uniforms: { uC: { value: new T.Color(hex) }, uC2: { value: new T.Color(o.core || hex) }, uA: { value: alpha }, uTime: o.time || { value: 0 }, uFlick: { value: o.flicker || 0 }, uPow: { value: o.pow || 1.2 } },
    vertexShader: `attribute float aB;varying float vB;varying vec3 vN;varying vec3 vV;varying vec3 vP;
void main(){vB=aB;vP=position;vec4 wp=vec4(position,1.0);vec3 nn=normal;
#ifdef USE_INSTANCING
 wp=instanceMatrix*wp;nn=mat3(instanceMatrix)*nn;
#endif
 vec4 mv=modelViewMatrix*wp;vN=normalize(normalMatrix*nn);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform vec3 uC;uniform vec3 uC2;uniform float uA;uniform float uTime;uniform float uFlick;uniform float uPow;varying float vB;varying vec3 vN;varying vec3 vV;varying vec3 vP;
float h(float n){return fract(sin(n)*43758.5453);}
float vn(float x){float i=floor(x),f=fract(x);return mix(h(i),h(i+1.0),f*f*(3.0-2.0*f));}
void main(){float fr=abs(dot(normalize(vN),normalize(vV)));
 float fl=1.0-uFlick*(0.3*vn(uTime*3.1+vP.x*5.0)+0.12*vn(uTime*7.3+vP.y*9.0));
 vec3 c=mix(uC,uC2,pow(fr,2.0));
 float a=pow(fr,uPow)*vB*uA*fl;
 gl_FragColor=vec4(c*a,a);${SHADER_TAIL}}`,
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: o.side || T.FrontSide
  });
}
function lathe(profile, segs, p0, p1, bright) {
  /* open surface of revolution from [[x, r]...] with aB from bright(i) */
  p0 = p0 || 0; p1 = p1 == null ? 360 : p1;
  const ns = Math.max(6, Math.ceil(segs * (p1 - p0) / 360)), n = profile.length, pos = [], nor = [], aB = [], idx = [];
  for (let i = 0; i < n; i++) {
    const a = profile[Math.max(0, i - 1)], b = profile[Math.min(n - 1, i + 1)];
    const dx = b[0] - a[0], dr = b[1] - a[1], l = Math.hypot(dx, dr) || 1, nx = -dr / l, nr = dx / l;
    for (let k = 0; k <= ns; k++) {
      const ph = (p0 + (p1 - p0) * k / ns) * DEG, c = Math.cos(ph), s = Math.sin(ph);
      pos.push(profile[i][0], profile[i][1] * c, profile[i][1] * s); nor.push(nx, nr * c, nr * s); aB.push(bright ? bright(i, k / ns) : 1);
    }
  }
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < ns; k++) { const a = i * (ns + 1) + k, b = a + 1, c = a + ns + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('aB', new T.Float32BufferAttribute(aB, 1));
  g.setIndex(idx); g.computeBoundingSphere(); g.computeBoundingBox();
  return g;
}
/* flat arrow in the plane spanned by unit vectors e1 (along) and e2 (across), starting at o */
function arrowMesh(len, width, head) {
  const L = Math.max(len, 1e-3), hw = width / 2, hl = Math.min(head, L * .6), hh = width * 1.9;
  return { pos: [0, -hw, 0, L - hl, -hw, 0, L - hl, hw, 0, 0, hw, 0, L - hl, -hh, 0, L, 0, 0, L - hl, hh, 0], idx: [0, 1, 2, 0, 2, 3, 4, 5, 6] };
}
/* a field strip in a plane: rows of (x, lo, hi) mapped by place(x, r) -> [X,Y,Z]; uv = (x01, r01) */
function fieldStrip(xs, lo, hi, place, nv) {
  nv = nv || 8; const pos = [], uv = [], idx = [], n = xs.length;
  const x0 = xs[0], x1 = xs[n - 1];
  for (let i = 0; i < n; i++) for (let j = 0; j <= nv; j++) {
    const v = j / nv, r = lerp(lo[i], hi[i], v), p = place(xs[i], r);
    pos.push(p[0], p[1], p[2]); uv.push((xs[i] - x0) / ((x1 - x0) || 1), v);
  }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + 1, c = a + nv + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  return { pos, uv, idx };
}
/* paint a field texture column by column: colAt(u) -> [r,g,b] sRGB 0..1; alpha falls near the walls */
function paintField(tex, colAt, o) {
  o = o || {};
  const c = tex.userData.canvas, x = tex.userData.ctx; if (!x) return;
  const w = c.width, h = c.height, img = x.createImageData(w, h), d = img.data, tmp = [0, 0, 0];
  for (let i = 0; i < w; i++) {
    const u = i / (w - 1);
    for (let j = 0; j < h; j++) {
      const v = j / (h - 1);
      const cc = colAt(u, 1 - v, tmp);   // v: 0 at the inner wall, 1 at the outer wall
      const wall = o.wall === false ? 1 : (1 - 0.38 * sstep(0.8, 1.0, 1 - v) - (o.inner ? 0.38 * sstep(0.8, 1.0, v) : 0));
      const a = clamp((o.alpha == null ? .55 : o.alpha) * wall * (o.alphaAt ? o.alphaAt(u, 1 - v) : 1), 0, 1);
      const k = (j * w + i) * 4; d[k] = cc[0] * 255; d[k + 1] = cc[1] * 255; d[k + 2] = cc[2] * 255; d[k + 3] = a * 255;
    }
  }
  if (o.mach1) o.mach1.forEach(u => { const i = Math.round(u * (w - 1)); for (let j = 0; j < h; j++) { const k = (j * w + i) * 4; d[k] = d[k + 1] = d[k + 2] = 255; d[k + 3] = Math.max(d[k + 3], 230); } });
  x.putImageData(img, 0, 0); tex.needsUpdate = true;
}

/* ======================================================================
   5. The stage: renderer, environment, lights, backdrop, floor, post (house §4.9, §4.10, §4.14)
   ====================================================================== */
const G = {
  inited: false, mode: 'none', canvas: null, W: 800, H: 600, dpr: 1, tierName: 'medium', tier: TIERS.medium, rm: false, webgl: false,
  renderer: null, composer: null, bloom: null, final: null, scene: null, camera: null, controls: null, U: null,
  safe: null, benches: {}, bench: null, benchId: null, part: 'fan', pose: null, cam: null, flight: null, trans: null,
  paused: false, hidden: false, dirty: true, raf: 0, last: 0, ft: [], tierLocked: false, errors: [], ctx2d: null, lastDraw2d: 0,
  hover: null, pointer: null, drag: null, idleT: 0, interactT: -1e9, fade: 1, poseDist: 1
};
function detectTier(opt) {
  const q = (W_.location && W_.location.search) || '';
  const m = /[?&]tier=(high|medium|low)/.exec(q); if (m) return m[1];
  if (opt && TIERS[opt]) return opt;
  const mm = W_.matchMedia ? (s => W_.matchMedia(s).matches) : () => false;
  const coarse = mm('(pointer: coarse)'), fine = mm('(pointer: fine)');
  const mem = navigator.deviceMemory || 8, cores = navigator.hardwareConcurrency || 0, w = W_.innerWidth || 1280;
  if ((coarse && (mem <= 4 || (cores && cores <= 4))) || w < 600) return 'low';
  if (fine && (cores >= 8 || !cores)) return 'high';
  return 'medium';
}
const FinalShader = {
  uniforms: { tDiffuse: { value: null }, uRes: { value: null }, uCenter: { value: null }, uFrame: { value: 0 }, uGrain: { value: 1 }, uFade: { value: 1 } },
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader: `uniform sampler2D tDiffuse;uniform vec2 uRes;uniform vec2 uCenter;uniform float uFrame;uniform float uGrain;uniform float uFade;varying vec2 vUv;
vec3 aces(vec3 x){return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0);}
vec3 toSRGB(vec3 c){vec3 lo=c*12.92;vec3 hi=1.055*pow(max(c,vec3(0.0)),vec3(1.0/2.4))-0.055;return mix(lo,hi,step(vec3(0.0031308),c));}
void main(){vec3 c=texture2D(tDiffuse,vUv).rgb*0.82;c=aces(c);
 float hd=0.5*length(uRes);float d=length(gl_FragCoord.xy-uCenter)/hd;c*=1.0-0.22*smoothstep(0.55,1.05,d);
 float n=fract(sin(dot(gl_FragCoord.xy+vec2(uFrame*0.618,uFrame*0.377),vec2(12.9898,78.233)))*43758.5453);
 c*=1.0+(n-0.5)*0.024*uGrain;
 vec3 bg=vec3(0.00368,0.00478,0.00699);
 c=mix(bg,c,uFade);
 gl_FragColor=vec4(toSRGB(c),1.0);}`
};
function buildStage() {
  const scene = new T.Scene();
  G.scene = scene;
  G.U = { time: { value: 0 } };
  G.camera = new T.PerspectiveCamera(30, G.W / G.H, 0.05, 400);
  /* lights (legacy intensities, house §4.9) */
  const key = new T.DirectionalLight(0xfff4e6, 2.2); key.position.set(-6, 8, 7);
  const rim = new T.DirectionalLight(0xa9c8ff, 1.5); rim.position.set(6, 4, -8);
  const hemi = new T.HemisphereLight(0xcfd8e6, 0x1a1410, 0.35);
  scene.add(key, rim, hemi); G.lights = { key, rim, hemi };
  /* backdrop: screen-space radial glow centred on the safe rectangle, faint horizon band */
  const bm = new T.ShaderMaterial({
    uniforms: { uC: { value: new T.Vector2(400, 300) }, uRes: { value: new T.Vector2(800, 600) }, uG: { value: new T.Color('#262d38') }, uS: { value: new T.Color('#0c0f14') } },
    vertexShader: 'varying vec3 vW;void main(){vW=(modelMatrix*vec4(position,1.0)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: `uniform vec2 uC;uniform vec2 uRes;uniform vec3 uG;uniform vec3 uS;varying vec3 vW;
void main(){vec2 d=(gl_FragCoord.xy-uC)/uRes.y;float r=length(d*vec2(0.62,1.0));
 vec3 c=mix(uG,uS,smoothstep(0.0,0.66,r));
 float hz=exp(-pow((normalize(vW).y+0.06)*26.0,2.0));c*=1.0+0.06*hz;
 gl_FragColor=vec4(c,1.0);${SHADER_TAIL}}`,
    side: T.BackSide, depthWrite: false
  });
  const sky = new T.Mesh(new T.SphereGeometry(1, 32, 16), bm); sky.onBeforeRender = (r, sc, cam) => { sky.position.copy(cam.position); sky.scale.setScalar(cam.far * 0.8); sky.updateMatrixWorld(); }; sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky); G.sky = sky;
  /* floor: soft contact shadow only (no grid, no text on the stage) */
  const ft = canvasTex(256, 256, (x, w, h) => {
    const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(0,0,0,.58)'); g.addColorStop(.45, 'rgba(0,0,0,.30)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
  });
  const floor = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: ft, transparent: true, depthWrite: false }));
  floor.rotation.x = -Math.PI / 2; floor.renderOrder = -5; scene.add(floor); G.floor = floor;
  G.matCache = {};
  return scene;
}
function sharedMat(key) { return G.matCache[key] || (G.matCache[key] = makeMat(key)); }
/* the cut face: one neutral dark section colour with a faint engineering-drawing hatch (uv = (x, r) on revolved cut faces).
   Temperature belongs to the gas, not to the metal (critique 10). */
const SECTION_HEX = '#2c333c';
function hatchTex() {
  if (G.hatch) return G.hatch;
  const t = canvasTex(64, 64, (x, w, h) => {
    x.fillStyle = SECTION_HEX; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(160,172,188,0.16)'; x.lineWidth = 2;
    for (let k = -w; k <= w * 2; k += 16) { x.beginPath(); x.moveTo(k, h); x.lineTo(k + h, 0); x.stroke(); }
  });
  t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(16, 16); t.anisotropy = 4;
  return (G.hatch = t);
}
function sectionMat(vc) {
  /* a fresh material per bench (benches fade and dispose their own); the hatch texture is shared */
  const m = new T.MeshStandardMaterial({ color: new T.Color('#ffffff'), map: hatchTex(), metalness: 0, roughness: .78, envMapIntensity: .25, vertexColors: !!vc, emissive: new T.Color('#11151a'), emissiveIntensity: 1 });
  m.name = 'section';
  return m;
}
function makeRenderer() {
  const useComposer = G.tier.bloom > 0 && T.EffectComposer && T.RenderPass && T.UnrealBloomPass && T.ShaderPass;
  const r = new T.WebGLRenderer({ canvas: G.canvas, antialias: !useComposer, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
  r.outputEncoding = T.sRGBEncoding; r.physicallyCorrectLights = false; r.setClearColor(0x0c0f14, 1);
  r.localClippingEnabled = true; G.renderer = r; G.isGL2 = !!(r.capabilities && r.capabilities.isWebGL2);
  try { const pm = new T.PMREMGenerator(r); G.scene.environment = pm.fromScene(new T.RoomEnvironment(), .04).texture; pm.dispose(); } catch (e) { G.errors.push('env: ' + e.message); }
  if (useComposer) { try { setupComposer(); } catch (e) { G.errors.push('composer: ' + e.message); disposeComposer(); } }
  else { r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 0.82; }
}
function setupComposer() {
  disposeComposer();
  const r = G.renderer, w = G.W, h = G.H, dpr = G.dpr;
  let type = T.HalfFloatType;
  if (!G.isGL2 && !(r.extensions.has('OES_texture_half_float') && r.extensions.has('EXT_color_buffer_half_float'))) type = T.UnsignedByteType;
  if (G.isGL2 && !r.extensions.has('EXT_color_buffer_float') && !r.extensions.has('EXT_color_buffer_half_float')) type = T.UnsignedByteType;
  const rt = new T.WebGLRenderTarget(Math.round(w * dpr), Math.round(h * dpr), { type, samples: G.isGL2 && G.tierName === 'high' ? 4 : 0 });
  const c = new T.EffectComposer(r, rt);
  c.addPass(new T.RenderPass(G.scene, G.camera));
  const div = G.tier.bloom;
  const bloom = new T.UnrealBloomPass(new T.Vector2(Math.round(w * dpr / div), Math.round(h * dpr / div)), G.tierName === 'high' ? .5 : .42, .4, 1.25);
  /* the widest mips spread a grey box-shaped haze over the night stage: keep the glow tight (critique 10, 11) */
  try { bloom.compositeMaterial.uniforms.bloomFactors.value = [1.0, 0.7, 0.32, 0.08, 0.0]; } catch (e) { }
  c.addPass(bloom);
  const fin = new T.ShaderPass(FinalShader);
  fin.uniforms.uRes.value = new T.Vector2(w * dpr, h * dpr); fin.uniforms.uCenter.value = new T.Vector2(w * dpr / 2, h * dpr / 2);
  fin.uniforms.uGrain.value = G.rm ? 0 : 1;
  c.addPass(fin);
  r.toneMapping = T.NoToneMapping;
  G.composer = c; G.bloom = bloom; G.final = fin;
}
function disposeComposer() {
  if (!G.composer) return;
  try { G.composer.renderTarget1.dispose(); G.composer.renderTarget2.dispose(); G.bloom && G.bloom.dispose && G.bloom.dispose(); } catch (e) { }
  G.composer = null; G.bloom = null; G.final = null;
  if (G.renderer) { G.renderer.toneMapping = T.ACESFilmicToneMapping; G.renderer.toneMappingExposure = 0.82; }
}

/* ======================================================================
   6. Camera: poses fitted to the safe rectangle (house §4.3), flights, orbit
   ====================================================================== */
function defaultSafe(W, H) {
  /* until the UI reports one: a generous inset that avoids a top caption and a bottom engine bar */
  if (W < 700) return { x: 12, y: Math.round(H * .17), w: W - 24, h: Math.round(H * .52), layout: 'sheet' };
  return { x: 24, y: Math.round(H * .2), w: W - 24 - 84, h: Math.round(H * .6), layout: 'dock' };
}
const dirAzEl = (az, el) => [-Math.sin(az * DEG) * Math.cos(el * DEG), Math.sin(el * DEG), Math.cos(az * DEG) * Math.cos(el * DEG)];
function azElOf(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; const el = Math.asin(clamp(v[1] / l, -1, 1)) / DEG; const az = Math.atan2(-v[0], v[2]) / DEG; return [az, el]; }
/* place a camera for (target, az, el, dist), with the principal point moved to the safe-rect centre */
function placeCam(cam, t, az, el, dist, W, H, safe) {
  const d = dirAzEl(az, el);
  cam.aspect = W / H; cam.fov = 30; if (cam.far < dist * 3 + 60) cam.far = dist * 3 + 60;
  cam.position.set(t[0] + d[0] * dist, t[1] + d[1] * dist, t[2] + d[2] * dist);
  cam.up.set(0, 1, 0); cam.lookAt(t[0], t[1], t[2]);
  const cx = safe.x + safe.w / 2, cy = safe.y + safe.h / 2;
  cam.setViewOffset(W, H, W / 2 - cx, H / 2 - cy, W, H);
  cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
}
/* the smallest distance at which every fit point projects inside the safe rect (binary search; runs without WebGL) */
function fitPose(pose, W, H, safe, cam) {
  cam = cam || new T.PerspectiveCamera(30, W / H, 0.05, 5000);
  const pts = pose.pts || [];
  let t = pose.target;
  if (!t) { let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; pts.forEach(p => { for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], p[i]); b[i] = Math.max(b[i], p[i]); } }); t = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; }
  const pad = pose.pad == null ? 6 : pose.pad, v = new T.Vector3();
  const inside = d => {
    placeCam(cam, t, pose.az, pose.el, d, W, H, safe);
    for (let i = 0; i < pts.length; i++) {
      v.set(pts[i][0], pts[i][1], pts[i][2]).project(cam);
      if (v.z > 1 || v.z < -1) return false;
      const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H;
      if (x < safe.x + pad || x > safe.x + safe.w - pad || y < safe.y + pad || y > safe.y + safe.h - pad) return false;
    }
    return true;
  };
  let lo = 0.05, hi = 300;
  if (!inside(hi)) return { target: t, az: pose.az, el: pose.el, dist: hi };
  for (let i = 0; i < 28; i++) { const m = Math.sqrt(lo * hi); if (inside(m)) hi = m; else lo = m; }
  return { target: t, az: pose.az, el: pose.el, dist: hi * (pose.slack || 1) };
}
function camState() {
  const c = G.camera, t = G.controls ? G.controls.target : new T.Vector3(...(G.cam ? G.cam.target : [0, 0, 0]));
  const d = [c.position.x - t.x, c.position.y - t.y, c.position.z - t.z], dist = Math.hypot(d[0], d[1], d[2]) || 1;
  const [az, el] = azElOf(d);
  return { target: [t.x, t.y, t.z], az, el, dist };
}
function applyCam(s) {
  placeCam(G.camera, s.target, s.az, s.el, s.dist, G.W, G.H, G.safe);
  if (G.controls) { G.controls.target.set(s.target[0], s.target[1], s.target[2]); }
  G.cam = s; G.dirty = true;
}
function lerpCam(a, b, t) {
  let daz = b.az - a.az; while (daz > 180) daz -= 360; while (daz < -180) daz += 360;
  return { target: [0, 1, 2].map(i => lerp(a.target[i], b.target[i], t)), az: a.az + daz * t, el: lerp(a.el, b.el, t), dist: Math.exp(lerp(Math.log(a.dist), Math.log(b.dist), t)) };
}
function flyTo(s, dur, done) {
  const from = camState();
  if (G.rm || !dur) { applyCam(s); setOrbitLimits(s.dist); done && done(); return; }
  G.flight = { from, to: s, t0: now(), dur, done };
  if (G.controls) G.controls.enabled = false;
}
function setOrbitLimits(d) {
  G.poseDist = d;
  if (!G.controls) return;
  G.controls.minDistance = d * 0.6; G.controls.maxDistance = d * 3; G.controls.enabled = !G.drag;
}
function stepFlight() {
  const f = G.flight; if (!f) return;
  const t = clamp((now() - f.t0) / f.dur, 0, 1), e = easeIO(t);
  applyCam(lerpCam(f.from, f.to, e));
  if (t >= 1) { G.flight = null; setOrbitLimits(f.to.dist); if (G.controls) { G.controls.enabled = true; G.controls.update(); } f.done && f.done(); }
}
function isPortrait() { return G.safe && G.safe.w / Math.max(1, G.safe.h) < 1.1; }
/* resolve the bench's current pose into a camera state */
function poseState(name) {
  const B = G.bench; if (!B) return null;
  let p = null;
  try { p = B.pose(name || B.poseName, isPortrait()); } catch (e) { G.errors.push(B.id + ' pose: ' + e.message); }
  if (!p || !p.pts || !p.pts.length) p = { az: 20, el: 10, pts: [[-1, -1, -1], [1, 1, 1]] };
  return fitPose(p, G.W, G.H, G.safe);
}
function refit(dur, keepOrbit) {
  if (!G.bench || !T) return;
  const s = poseState();
  if (!s) return;
  if (keepOrbit && G.cam && !G.flight) { const c = camState(); s.az = c.az; s.el = c.el; const s2 = fitPose(Object.assign(G.bench.pose(G.bench.poseName, isPortrait()), { az: c.az, el: c.el }), G.W, G.H, G.safe); s.dist = s2.dist; s.target = s2.target; }
  flyTo(s, dur == null ? 400 : dur);
}

/* ======================================================================
   7. Bench base: lifecycle shared by the four workbenches
   ====================================================================== */
function benchBase(id) {
  const root = new T.Group(); root.name = 'bench-' + id; root.visible = false;
  const B = {
    id, root, poseName: null, built: false, dirty: true, owned: new Set(), anchors: {}, floorY: -1.3, floorW: 4, floorD: 3,
    own(o) { if (o) this.owned.add(o); return o; },
    /* replace a child mesh's geometry, disposing the old one (no leaks on slider ticks) */
    setGeo(mesh, geo) { if (mesh.geometry && mesh.geometry !== geo) { this.owned.delete(mesh.geometry); mesh.geometry.dispose(); } mesh.geometry = this.own(geo); return mesh; },
    clear(group) {
      group.traverse(o => { if (o.geometry && this.owned.has(o.geometry)) { o.geometry.dispose(); this.owned.delete(o.geometry); } const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach(m => { if (m && this.owned.has(m)) { if (m.map && this.owned.has(m.map)) { m.map.dispose(); this.owned.delete(m.map); } m.dispose(); this.owned.delete(m); } }); });
      while (group.children.length) group.remove(group.children[0]);
    },
    dispose() { this.clear(this.root); this.owned.forEach(o => o.dispose && o.dispose()); this.owned.clear(); },
    tris() { let n = 0; this.root.traverse(o => { if (!o.isMesh || !o.visible) return; let p = o; while (p) { if (!p.visible) return; p = p.parent; } const g = o.geometry, c = g.index ? g.index.count / 3 : g.attributes.position.count / 3; n += c * (o.isInstancedMesh ? o.count : 1); }); return Math.round(n); },
    draws() { let n = 0; this.root.traverse(o => { if ((o.isMesh || o.isLine) && o.visible) { const m = o.material; n += Array.isArray(m) ? o.geometry.groups.length || 1 : 1; } }); return n; },
    nanCheck() { let bad = 0; this.root.traverse(o => { if (o.geometry && o.geometry.attributes && o.geometry.attributes.position) { const a = o.geometry.attributes.position.array; for (let i = 0; i < a.length; i++) if (!isFinite(a[i])) { bad++; break; } } }); return bad; }
  };
  return B;
}
/* fit points: a subsample of the real vertices of the solid parts (exact silhouettes, never bounding-box corners) */
function meshPts(group, budget) {
  const out = [], v = new T.Vector3(), M = new T.Matrix4(), IM = new T.Matrix4();
  group.updateMatrixWorld(true);
  const list = []; group.traverse(o => { if (o.isMesh && o.geometry && o.geometry.attributes.position && !o.userData.noFit) { let p = o, vis = true; while (p && p !== group.parent) { if (!p.visible) vis = false; p = p.parent; } const mats = Array.isArray(o.material) ? o.material : [o.material]; if (vis && !mats.some(m => m.isShaderMaterial || m.visible === false || (m.transparent && m.depthWrite === false))) list.push(o); } });
  const per = Math.max(8, Math.floor((budget || 1500) / Math.max(1, list.length)));
  list.forEach(o => {
    const pos = o.geometry.attributes.position, n = pos.count, inst = o.isInstancedMesh ? o.count : 1, ni = Math.min(inst, 36);
    const step = Math.max(1, Math.floor(n * ni / per));
    for (let k = 0; k < ni; k++) {
      const ii = inst > 1 ? Math.floor(k * inst / ni) : 0;
      if (o.isInstancedMesh) { o.getMatrixAt(ii, IM); M.multiplyMatrices(o.matrixWorld, IM); } else M.copy(o.matrixWorld);
      for (let i = (k * 7) % step; i < n; i += step) { v.fromBufferAttribute(pos, i).applyMatrix4(M); out.push([v.x, v.y, v.z]); }
    }
  });
  return out;
}
function mesh(geo, mat, name) { const m = new T.Mesh(geo, mat); if (name) m.name = name; return m; }
function ringPts(x, r, n, p0, p1) { const out = []; p0 = p0 || 0; p1 = p1 == null ? 360 : p1; for (let i = 0; i < n; i++) { const ph = (p0 + (p1 - p0) * i / Math.max(1, n - (p1 - p0 >= 360 ? 0 : 1))) * DEG; out.push([x, r * Math.cos(ph), r * Math.sin(ph)]); } return out; }
const HERO = 20;                 // the hero blade and triangles sit at phi = 20 deg: in the cut wedge, turned towards the camera
const PART_T = { fan: [15, 55], comp: [330, 420], turb: [1180, 930] };   // gas temperature in / out, deg C (defaults)
function partTemps(result, part) {
  const st = dget(result, 'engine.stations', null), d = PART_T[part];
  if (!Array.isArray(st)) return d;
  const byId = {}; st.forEach(s => { if (s && s.id != null) byId[String(s.id)] = fin(+s.T, NaN); });
  const k = v => (isFinite(v) ? (v > 400 ? v - 273.15 : v) : NaN);
  const pick = (ids) => { for (const i of ids) { const v = k(byId[i]); if (isFinite(v)) return v; } return NaN; };
  const a = part === 'fan' ? [pick(['2', '0']), pick(['13', '21'])] : part === 'comp' ? [pick(['25', '24']), pick(['3'])] : [pick(['41', '4']), pick(['45', '44'])];
  return [isFinite(a[0]) ? a[0] : d[0], isFinite(a[1]) ? a[1] : d[1]];
}

/* ======================================================================
   8. Blades bench (DESIGN §4.1)
   ====================================================================== */
function makeBladeBench() {
  const B = benchBase('blade');
  B.poseName = 'wheel'; B.floorY = -1.42; B.floorW = 4.2; B.floorD = 3.4;
  const wheel = new T.Group(); wheel.name = 'wheel'; B.root.add(wheel);           // rocks on stall
  const spin = new T.Group(); spin.name = 'spin'; wheel.add(spin);                  // rotates
  const hero = new T.Group(); hero.name = 'hero'; spin.add(hero);                   // rides on the hero blade
  const statics = new T.Group(); wheel.add(statics);
  const tri = new T.Group(); tri.name = 'triangles'; B.root.add(tri);               // stationary velocity triangles
  const S = { part: 'fan', row: null, spec: null, key: '', ext: null, angle: HERO * DEG, vel: 0, park: true, heroIdx: 0, heroA: 1, heroTarget: 1,
    stalled: false, rock: 0, res: null, span: 'mid', overlay: 'flow', temps: [15, 55], sev: 0, stall: 0, mrelTip: 0, glow: 0 };
  B.S = S;
  let bladeIM = null, vaneIM = null, shockIM = null, ribbons = null, rings = null, handle = null, ghost = null;
  const mats = {};
  const CAP = { fan: SECTION_HEX, comp: SECTION_HEX, turb: SECTION_HEX };
  const clip = [];                      // the cascade section plane lives here while that pose is on
  function lmat(key) { const k = 'l-' + key; if (!mats[k]) { mats[k] = B.own(key === 'section' ? sectionMat(false) : makeMat(key)); mats[k].clippingPlanes = clip; addCap(mats[k], SECTION_HEX); } return mats[k]; }
  function bladeMat(kind) {
    const key = 'blade-' + kind + (S.part === 'turb' ? '-hot' : '');
    if (mats[key]) return mats[key];
    let m;
    if (S.part === 'turb') m = instEmissiveMat(kind === 'composite' ? 'composite' : kind, '#b3300c', 0.6);
    else m = makeMat(kind, { vertexColors: true });
    if (S.part !== 'turb') m.vertexColors = true;
    m.clippingPlanes = clip; addCap(m, CAP[S.part]);
    return (mats[key] = B.own(m));
  }
  function tierLoft() { const t = G.tier; return { J: t.J, n: t.n }; }
  function axialExtent(spec) {
    let a0 = 1e9, a1 = -1e9; for (const s of [0, .5, 1]) { const q = sectionAt(spec, s, 8); q.up.concat(q.lo).forEach(p => { a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); }); }
    return [a0, a1];
  }
  function buildBlades() {
    const row = S.row, spec = S.spec = bladeSpec(row, S.part), L = tierLoft();
    const m = loftBlade(spec, L.J, L.n, { rootCap: true });
    const geo = toGeo(m, { leHi: S.part === 'fan' && matKind(row.material) === 'composite' ? 3.2 : 1.28 });
    S.bladeGeoSpan = m.span;
    const N = spec.count;
    const mat = bladeMat(matKind(row.material));
    if (!bladeIM || bladeIM.count !== N || bladeIM.material !== mat) {
      if (bladeIM) { spin.remove(bladeIM); B.owned.delete(bladeIM.geometry); bladeIM.geometry.dispose(); bladeIM.dispose && bladeIM.dispose(); }
      bladeIM = new T.InstancedMesh(B.own(geo), mat, N); bladeIM.name = 'blades';
      const M4 = new T.Matrix4();
      for (let i = 0; i < N; i++) { M4.makeRotationX(i * TAU / N); bladeIM.setMatrixAt(i, M4); }
      if (S.part === 'turb') { const c = new T.Color(1, 1, 1); for (let i = 0; i < N; i++) bladeIM.setColorAt(i, c); }
      bladeIM.instanceMatrix.needsUpdate = true; bladeIM.frustumCulled = false; spin.add(bladeIM);
    } else B.setGeo(bladeIM, geo);
    S.ext = axialExtent(spec);
  }
  function buildHubCasing() {
    clearGroup(statics); clearGroup(hubG);
    const spec = S.spec, [a0, a1] = S.ext, hr = spec.hubR, segs = G.tier.segs;
    const x0 = a0 - 0.07, x1 = a1 + 0.09;
    if (S.part === 'fan') {
      /* spinner (composite with the white spiral, planar-mapped so the spiral reads from the front) + hub + disc */
      const Ls = 1.25 * hr + 0.18, xt = x0 - Ls, prof = [];
      for (let i = 0; i <= 18; i++) { const t = i / 18; prof.push([xt + Ls * t, hr * 0.99 * Math.pow(Math.sin(Math.PI / 2 * t), 0.72)]); }
      const sp = revolve(prof.concat([[x0, 0]]), 0, 360, segs);
      for (let i = 0; i < sp.pos.length / 3; i++) { sp.uv[i * 2] = 0.5 + sp.pos[i * 3 + 2] / (2.05 * hr); sp.uv[i * 2 + 1] = 0.5 + sp.pos[i * 3 + 1] / (2.05 * hr); }
      const smat = B.own(new T.MeshStandardMaterial({ map: B.own(spiralTex()), color: '#c4c8cd', metalness: .15, roughness: .5, envMapIntensity: .45, clippingPlanes: clip })); /* the white spiral stays below clipping (critique 39) */
      hubG.add(mesh(B.own(toGeo(sp)), smat, 'spinner'));
      const hub = revolve([[x0, hr], [x1, hr], [x1 + 0.02, hr - 0.03], [x1 + 0.02, 0.2], [x1 + 0.28, 0.12], [x1 + 0.6, 0.12], [x1 + 0.6, 0], [x0, 0]], 0, 360, segs);
      hubG.add(mesh(B.own(toGeo(hub)), lmat('drum'), 'hub'));
    } else {
      /* a drum stage: the rim under the blades, a thin web and a fat bore: the classic disc section */
      const w = x1 - x0, xm = (x0 + x1) / 2, bore = Math.max(0.14, hr * 0.34);
      const loop = [[x0 - 0.22, hr], [x1 + 0.22, hr], [x1 + 0.22, hr - 0.05], [x1, hr - 0.05], [xm + w * 0.16, hr - 0.09], [xm + w * 0.12, (hr + bore) / 2], [xm + w * 0.42, bore + 0.04], [xm + w * 0.42, bore], [xm - w * 0.42, bore], [xm - w * 0.42, bore + 0.04], [xm - w * 0.12, (hr + bore) / 2], [xm - w * 0.16, hr - 0.09], [x0, hr - 0.05], [x0 - 0.22, hr - 0.05]];
      hubG.add(mesh(B.own(toGeo(revolve(loop, 0, 360, segs))), lmat(S.part === 'turb' ? 'nickel' : 'drum'), 'drum'));
    }
    /* casing ring, 120 deg wedge cut from phi = 0, painted cut faces (house §4.5) */
    const xc0 = x0 - 0.2, xc1 = x1 + 0.2, rin = 1.0, t = 0.07;
    const loop = [[xc0, rin], [xc1, rin], [xc1, rin + t + 0.07], [xc1 - 0.045, rin + t + 0.07], [xc1 - 0.045, rin + t], [xc0 + 0.045, rin + t], [xc0 + 0.045, rin + t + 0.07], [xc0, rin + t + 0.07]];
    const cutKey = 'section';
    const cseg = Math.max(96, segs); /* a smooth casing: no facets on the ring (critique 39) */
    const cg = toGeo(revolve(loop, 120, 360, cseg));
    statics.add(mesh(B.own(cg), [lmat(S.part === 'turb' ? 'nickel' : 'casing'), lmat(cutKey)], 'casing'));
    /* abradable rub strip over the tips: a darker band inside the casing */
    const rub = revolve([[a0 - 0.02, rin - 0.003], [a1 + 0.02, rin - 0.003], [a1 + 0.02, rin], [a0 - 0.02, rin]], 120, 360, cseg);
    statics.add(mesh(B.own(toGeo(rub)), [lmat('liner'), lmat('liner')], 'rub'));
    /* fan: the acoustic liner ahead of the blades, a darker band set into the casing */
    if (S.part === 'fan' && a0 - 0.06 > xc0 + 0.05) { const lin = revolve([[xc0 + 0.05, rin - 0.002], [a0 - 0.06, rin - 0.002], [a0 - 0.06, rin], [xc0 + 0.05, rin]], 120, 360, cseg); statics.add(mesh(B.own(toGeo(lin)), [lmat('liner'), lmat('liner')], 'liner')); }
    S.casing = [xc0, xc1, rin + t + 0.07];
    /* turbine: the fixed nozzle guide vanes upstream, kept only in the remaining sweep, glowing with the gas */
    if (vaneIM) { statics.remove(vaneIM); }
    vaneIM = null;
    if (S.part === 'turb') {
      const nv = Math.max(8, Math.round(S.row.count * 0.6)), cv = (a1 - a0) * 1.05;
      const vspec = { turb: true, hubR: spec.hubR, at(s) { const r = lerp(spec.hubR - 0.01, 1.0, s); return { r, chord: cv, chordAngle: -40, camber: 70, tc: 0.15, da: 0, db: 0, stagger: -40 }; } };
      const vm = loftBlade(vspec, 3, Math.max(6, G.tier.n - 2), { rootCap: true });
      const vx = a0 - 0.07 - cv * 0.75;
      xformMesh(vm, (x, y, z) => [x + vx, y, z]);
      const phis = []; for (let i = 0; i < nv; i++) { const ph = i * 360 / nv; if (ph >= 124 && ph <= 356) phis.push(ph); }
      vaneIM = new T.InstancedMesh(B.own(toGeo(vm)), mats.vane || (mats.vane = B.own(addCap(Object.assign(instEmissiveMat('nickel', '#b3300c', 1.0), { clippingPlanes: clip }), SECTION_HEX))), phis.length);
      const M4 = new T.Matrix4(), c = new T.Color(1, 1, 1);
      phis.forEach((ph, i) => { M4.makeRotationX(ph * DEG); vaneIM.setMatrixAt(i, M4); vaneIM.setColorAt(i, c); });
      vaneIM.name = 'vanes'; statics.add(vaneIM);
      S.casing[0] = Math.min(S.casing[0], vx - cv * 0.7);
      const vc = revolve([[vx - cv * 0.75, rin], [xc0 + 0.01, rin], [xc0 + 0.01, rin + t], [vx - cv * 0.75, rin + t]], 120, 360, segs);
      statics.add(mesh(B.own(toGeo(vc)), [lmat('nickel'), lmat(cutKey)], 'vane-casing'));
      const vh = revolve([[vx - cv * 0.75, spec.hubR - 0.04], [x0 - 0.24, spec.hubR - 0.04], [x0 - 0.24, spec.hubR - 0.012], [vx - cv * 0.75, spec.hubR - 0.012]], 0, 360, segs);
      statics.add(mesh(B.own(toGeo(vh)), lmat('nickel'), 'vane-hub'));
    }
  }
  const hubG = new T.Group(); spin.add(hubG);
  function clearGroup(g) { B.clear(g); }

  /* ---- hero overlays: ribbons, section rings, handle (they ride on the hero blade) ---- */
  /* passage geometry at span s for passage index pg: at(u, ff) gives (a, b) with ff measured from the suction surface (0) to the
     next blade's pressure surface (1); u beyond 1 runs on along the outflow into the wake */
  function passageFrame(s, passage) {
    const spec = S.spec, n = 16, sc = sectionAt(spec, s, n, spec.turb ? .55 : 0), r = sc.p.r, pr = TAU * r / spec.count, c = sc.p.chord;
    const suc = spec.turb ? -1 : 1;   // compressor rows: suction on +b (upper); turbines: suction on -b (lower)
    const off = passage * pr;
    const atK = (k, ff) => {
      const A = sc.up[k], Bq = [sc.lo[k][0], sc.lo[k][1] + pr];
      const fr = suc > 0 ? ff : 1 - ff;
      return [lerp(A[0], Bq[0], fr), lerp(A[1], Bq[1], fr) + off];
    };
    const dev = spec.turb ? 2 : 3 + Math.abs(sc.p.camber) * 0.12, bOut = sc.outAngle + dev, dout = [Math.cos(bOut * DEG), Math.sin(bOut * DEG)];
    const at = (u, ff) => {
      if (u >= 1) { const t = atK(n, ff); return [t[0] + dout[0] * (u - 1) * c, t[1] + dout[1] * (u - 1) * c]; }
      let k = 0; while (k < n - 1 && sc.u[k + 1] < u) k++;
      const u0 = sc.u[k], u1 = sc.u[k + 1], t = clamp((u - u0) / ((u1 - u0) || 1), 0, 1), p0 = atK(k, ff), p1 = atK(k + 1, ff);
      return [lerp(p0[0], p1[0], t), lerp(p0[1], p1[1], t)];
    };
    return { sc, r, pr, c, n, atK, at, dout, bOut };
  }
  function passagePath(s, f, passage, sepAmt) {
    const F = passageFrame(s, passage), sc = F.sc, r = F.r, c = F.c, n = F.n;
    const sepStart = S.sepStart, sev = S.sev, sevP = S.sevP || 0;
    const inc = S.incAt(s);
    const bIn = sc.inAngle + inc;
    const pts = [], sepA = [], ts = [];
    const di = [Math.cos(bIn * DEG), Math.sin(bIn * DEG)];
    const lead = F.atK(0, f), Lup = 1.25 * c;
    for (let i = 10; i >= 1; i--) { const q = i / 10 * Lup; pts.push([lead[0] - di[0] * q, lead[1] - di[1] * q]); sepA.push(0); ts.push(0); }
    for (let k = 0; k <= n; k++) {
      const u = sc.u[k];
      /* too steep (positive incidence): the air leaves the suction surface at sepStart and never comes back */
      const lift = sepAmt * sev * sstep(sepStart, Math.min(1.02, sepStart + 0.3), u) * (f < 0.6 ? 1 : 0.3);
      /* too flat (negative incidence): a bubble on the pressure surface near the nose, then the air reattaches */
      const uR = 0.3 + 0.35 * sevP, liftP = sepAmt * sevP * sstep(0, 0.06, u) * (1 - sstep(uR, uR + 0.25, u)) * (f > 0.4 ? 1 : 0.2);
      let ff = f + (0.92 - f) * lift * 0.85;
      ff = ff - (ff - 0.3) * liftP * 0.55;
      pts.push(F.atK(k, ff)); sepA.push(Math.max(lift, liftP * 0.5)); ts.push(u);
    }
    const tail = pts[pts.length - 1], Ldn = 1.5 * c, sepEnd = sepA[sepA.length - 1];
    for (let i = 1; i <= 12; i++) {
      const q = i / 12 * Ldn;
      pts.push([tail[0] + F.dout[0] * q, tail[1] + F.dout[1] * q]); sepA.push(sepEnd * (1 - 0.3 * i / 12)); ts.push(1);
    }
    /* Chaikin smoothing rounds the incidence kink without hiding it */
    let P = pts, SA = sepA, TS = ts;
    for (let it = 0; it < 2; it++) {
      const Q = [P[0]], QS = [SA[0]], QT = [TS[0]];
      for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1]; Q.push([.75 * a[0] + .25 * b[0], .75 * a[1] + .25 * b[1]], [.25 * a[0] + .75 * b[0], .25 * a[1] + .75 * b[1]]); QS.push(.75 * SA[i] + .25 * SA[i + 1], .25 * SA[i] + .75 * SA[i + 1]); QT.push(.75 * TS[i] + .25 * TS[i + 1], .25 * TS[i] + .75 * TS[i + 1]); }
      Q.push(P[P.length - 1]); QS.push(SA[SA.length - 1]); QT.push(TS[TS.length - 1]); P = Q; SA = QS; TS = QT;
    }
    const tIn = tOfC(S.temps[0]), tOut = tOfC(S.temps[1]);
    return { pts: P.map(p => { const ph = p[1] / r; return [p[0], r * Math.cos(ph), r * Math.sin(ph)]; }), sep: SA, T: TS.map(u => lerp(tIn, tOut, u)) };
  }
  /* a recirculation bubble: nested closed loops (outer edge runs downstream, the edge on the wall runs back upstream),
     drawn as slow, low-energy grey-violet ribbons. side 'suction' sits on the blade back from sepStart into the wake;
     side 'pressure' sits on the next blade's face just behind the nose. */
  function bubbleLoops(s, passage, side, amt) {
    const F = passageFrame(s, passage), out = [], tIn = tOfC(S.temps[0]), tOut = tOfC(S.temps[1]);
    const suct = side === 'suction';
    const u0 = suct ? clamp(S.sepStart, 0.05, 0.9) : 0.03, u1 = suct ? 1.0 + 0.55 * amt : 0.03 + 0.3 + 0.35 * amt;
    const hMax = suct ? 0.2 + 0.5 * amt : 0.12 + 0.22 * amt;
    const hAt = u => { const t = clamp((u - u0) / (u1 - u0), 0, 1); return hMax * (suct ? Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.62 + 0.0)), 0.7) * (0.35 + 0.65 * sstep(0, 0.45, t)) : Math.pow(Math.sin(Math.PI * t), 0.75)); };
    [[1, 0.44], [0.8, 0.3], [0.6, 0.16]].forEach(([span, amp], li) => {
      const a0 = lerp(u0, u1, (1 - span) * 0.35), a1 = lerp(u1, u0, (1 - span) * 0.45), pts = [], T_ = [], N = 40;
      for (let i = 0; i <= N; i++) {
        const th = i / N * TAU, u = lerp(a0, a1, (1 - Math.cos(th)) / 2), rel = 0.5 + amp * Math.sin(th);
        const h = hAt(u) * rel, ff = suct ? h : 1 - h, q = F.at(u, ff);
        const ph = q[1] / F.r; pts.push([q[0], F.r * Math.cos(ph), F.r * Math.sin(ph)]); T_.push(lerp(tIn, tOut, clamp(u, 0, 1)));
      }
      out.push({ pts, T: T_, sep: 1, seed: (li * 0.37 + passage * 0.13 + s) % 1 });
    });
    return out;
  }
  function buildRibbons() {
    if (ribbons) { hero.remove(ribbons); B.owned.delete(ribbons.geometry); ribbons.geometry.dispose(); }
    const lines = [], lowT = G.tierName === 'low';
    const casc = B.poseName === 'cascade', ssel = { hub: 0.08, mid: 0.5, tip: 0.92 }[S.span] || 0.5;
    const spans = casc ? [ssel] : lowT ? [.25, .7] : [.18, .5, .82], fr = casc ? [.08, .3, .55, .8] : [.12, .4, .7], passages = casc ? [-1, 0, 1] : lowT ? [-1, 0, 1] : [-2, -1, 0, 1, 2];
    let seed = 0.13;
    passages.forEach(pg => spans.forEach(s => fr.forEach(f => { const p = passagePath(s, f, pg, 1); p.seed = (seed = (seed * 7.31 + 0.37) % 1); lines.push(p); })));
    /* the separation bubbles: suction side when too steep, pressure side when too flat */
    if (!S.failedDark) {
      const bSpans = casc ? [ssel] : lowT ? [.5] : [.3, .7];
      if (S.sev > 0.18) passages.forEach(pg => bSpans.forEach(s => bubbleLoops(s, pg, 'suction', S.sev).forEach(l => lines.push(l))));
      if (S.sevP > 0.18) passages.forEach(pg => bSpans.forEach(s => bubbleLoops(s, pg, 'pressure', S.sevP).forEach(l => lines.push(l))));
    }
    const geo = ribbonGeo(lines);
    if (!mats.rib) mats.rib = B.own(ribbonMat(G.U));
    ribbons = new T.Mesh(B.own(geo), mats.rib); ribbons.name = 'ribbons'; ribbons.frustumCulled = false; ribbons.renderOrder = 5; hero.add(ribbons);
  }
  function buildRings() {
    if (rings) { hero.remove(rings); B.clear(rings); }
    rings = new T.Group(); rings.name = 'section-rings';
    ['hub', 'mid', 'tip'].forEach((nm, i) => {
      const s = [0.06, 0.5, 0.94][i], sc = sectionAt(S.spec, s, 24, S.spec.turb ? .55 : 0), r = sc.p.r;
      const loop = sc.up.concat(sc.lo.slice(1, -1).reverse());
      let ca = 0, cb = 0; loop.forEach(p => { ca += p[0]; cb += p[1]; }); ca /= loop.length; cb /= loop.length;
      const pos = []; loop.forEach(p => { const a = ca + (p[0] - ca) * 1.14, b = cb + (p[1] - cb) * 1.14 + Math.sign(p[1] - cb) * 0.006, ph = b / r; pos.push(a, r * Math.cos(ph), r * Math.sin(ph)); });
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      const m = new T.LineBasicMaterial({ color: 0xf4f1ea, transparent: true, opacity: 0.18, depthTest: true });
      const L = new T.LineLoop(B.own(g), B.own(m)); L.name = 'ring-' + nm; L.renderOrder = 6; rings.add(L);
    });
    hero.add(rings); styleRings();
  }
  function styleRings() { if (!rings) return; rings.children.forEach(L => { const sel = L.name === 'ring-' + S.span; L.material.opacity = sel ? 0.9 : 0.2; }); }
  function buildHandle() {
    if (!handle) {
      handle = new T.Mesh(B.own(new T.TorusGeometry(0.042, 0.011, 10, 40)), B.own(new T.MeshBasicMaterial({ color: 0xff4f00, toneMapped: false })));
      const hit = new T.Mesh(B.own(new T.SphereGeometry(0.11, 10, 8)), B.own(new T.MeshBasicMaterial({ visible: false })));
      hit.userData.handle = 'blade'; handle.add(hit); handle.name = 'handle'; handle.renderOrder = 8; hero.add(handle);
    }
    const sc = sectionAt(S.spec, 0.97, 12), te = sc.up[sc.up.length - 1], r = sc.p.r, ph = te[1] / r;
    const p = new T.Vector3(te[0] + 0.035, (r + 0.01) * Math.cos(ph), (r + 0.01) * Math.sin(ph));
    handle.position.copy(p);
    handle.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(0, Math.cos(ph), Math.sin(ph)));
    S.handleInfo = { chord: sc.p.chord, stagger: B.S.row.stagger, chordAngle: sc.p.chordAngle };
  }
  function buildShock() {
    if (shockIM) { spin.remove(shockIM); B.owned.delete(shockIM.geometry); shockIM.geometry.dispose(); shockIM = null; }
    const m = S.mrelTip; if (!(m > 1.0)) return;
    const spec = S.spec, N = spec.count;
    /* sonic radius from the span table if present, else from the tip relative Mach and the blade-speed scaling */
    let s0 = S.sonicSpan;
    const pos = [], uv = [], idx = [], NR = 6, NA = 8;
    for (let j = 0; j <= NR; j++) {
      const s = lerp(s0, 0.995, j / NR), sc = sectionAt(spec, s, 12, spec.turb ? .55 : 0), r = sc.p.r, pr = TAU * r / N;
      const le1 = [sc.up[0][0], sc.up[0][1] + pr], k = Math.round(12 * 0.42), hit = spec.turb ? sc.lo[k] : sc.up[k];
      const a0 = le1[0] - 0.02, b0 = le1[1];
      for (let i = 0; i <= NA; i++) { const t = i / NA, a = lerp(a0, hit[0], t), b = lerp(b0, hit[1] + 0.004, t), ph = b / r; pos.push(a, r * Math.cos(ph), r * Math.sin(ph)); uv.push(t, j / NR); }
    }
    for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) { const a = j * (NA + 1) + i, b = a + 1, c = a + NA + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    if (!mats.shock) { mats.shock = B.own(sheetMat('#fff4e2', 0.5)); mats.shock.uniforms.uFeather.value.set(.08, .35); }
    mats.shock.uniforms.uA.value = clamp(0.28 + (m - 1) * 1.1 + fin(S.shockLoss, 0) * 12, 0.25, 1.2);
    shockIM = new T.InstancedMesh(B.own(g), mats.shock, N);
    const M4 = new T.Matrix4(); for (let i = 0; i < N; i++) { M4.makeRotationX(i * TAU / N); shockIM.setMatrixAt(i, M4); }
    shockIM.renderOrder = 6; shockIM.frustumCulled = false; shockIM.name = 'shock'; spin.add(shockIM);
  }
  /* ---- velocity triangles at the selected span, stationary at phi = HERO, just ahead of the leading edge ---- */
  function buildTriangles() {
    B.clear(tri);
    if (S.overlay === 'stress') return;
    const s = { hub: 0.08, mid: 0.5, tip: 0.92 }[S.span] || 0.5, spec = S.spec, sc = sectionAt(spec, s, 12, spec.turb ? .55 : 0), r = sc.p.r;
    const sp = S.spanRes(S.span), row = S.row;
    const k = 0.62 / (Math.max(250, row.tipSpeed) * 1.3);
    const inc = sp.incidence, bW = sc.inAngle + inc;                       // what the blade feels, drawn against this blade's nose
    const Wm = sp.w1 * k, Um = sp.U * k;
    const W = [Math.cos(bW * DEG) * Wm, Math.sin(bW * DEG) * Wm];
    const Uv = [0, -Um];                                                     // blade moves towards -b
    const C = [W[0] + Uv[0], W[1] + Uv[1]];                                  // air arriving = W + U, closed by construction
    const le = sc.up[0], gapA = 0.025;
    const head = [le[0] - gapA * Math.cos(bW * DEG), le[1] - gapA * Math.sin(bW * DEG)];
    const tailW = [head[0] - W[0], head[1] - W[1]], tailC = [head[0] - C[0], head[1] - C[1]];
    const H = HERO * DEG, tH = [0, -Math.sin(H), Math.cos(H)], rH = [0, Math.cos(H), Math.sin(H)];
    const lift = 0.012;
    const to3 = (a, b) => [a, (r + lift) * rH[1] + b * tH[1], (r + lift) * rH[2] + b * tH[2]];
    const mk = (from, vec, hex, w) => {
      const L = Math.hypot(vec[0], vec[1]); if (L < 1e-4) return;
      const m = arrowMesh(L, w, Math.min(0.055, L * 0.35));
      const ex = [vec[0] / L, vec[1] / L], ey = [-ex[1], ex[0]];
      const pos = [];
      for (let i = 0; i < m.pos.length; i += 3) { const a = from[0] + ex[0] * m.pos[i] + ey[0] * m.pos[i + 1], b = from[1] + ex[1] * m.pos[i] + ey[1] * m.pos[i + 1]; pos.push(...to3(a, b)); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(m.idx);
      const mt = new T.MeshBasicMaterial({ color: new T.Color(hex), side: T.DoubleSide, transparent: true, opacity: 0.96, depthWrite: false, toneMapped: false });
      const o = new T.Mesh(B.own(g), B.own(mt)); o.renderOrder = 9; tri.add(o);
    };
    mk(tailC, C, COL.air, 0.016);
    mk(tailW, W, COL.ink, 0.016);
    mk(tailC, [tailW[0] - tailC[0], tailW[1] - tailC[1]], COL.blade, 0.012);
    /* incidence arc between what the blade feels and the blade's nose direction */
    const nose = sc.inAngle, R0 = 0.09, a0 = Math.min(nose, bW), a1 = Math.max(nose, bW);
    if (a1 - a0 > 0.4) {
      const pos = [], n = 24;
      for (let i = 0; i <= n; i++) { const a = (180 + lerp(a0, a1, i / n)) * DEG; pos.push(...to3(le[0] + R0 * Math.cos(a), le[1] + R0 * Math.sin(a))); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      const L = new T.Line(B.own(g), B.own(new T.LineBasicMaterial({ color: 0xf4f1ea, transparent: true, opacity: 0.85, depthTest: false })));
      L.renderOrder = 10; tri.add(L);
      const nl = [], na = (180 + nose) * DEG; nl.push(...to3(le[0], le[1]), ...to3(le[0] + 1.6 * R0 * Math.cos(na), le[1] + 1.6 * R0 * Math.sin(na)));
      const g2 = new T.BufferGeometry(); g2.setAttribute('position', new T.Float32BufferAttribute(nl, 3));
      const L2 = new T.Line(B.own(g2), B.own(new T.LineBasicMaterial({ color: 0xf4f1ea, transparent: true, opacity: 0.45, depthTest: false }))); L2.renderOrder = 10; tri.add(L2);
    }
    S.triPts = [tailC, tailW, head].map(p => to3(p[0], p[1]));
    /* the trailing-edge triangle, in the cascade pose only: what leaves the blade */
    if (B.poseName === 'cascade') {
      const te = sc.up[sc.up.length - 1], dev = spec.turb ? 2 : 3 + Math.abs(sc.p.camber) * 0.12, bO = sc.outAngle + dev;
      const W2m = fin(sp.w2, sp.w1 * 0.75) * k, W2 = [Math.cos(bO * DEG) * W2m, Math.sin(bO * DEG) * W2m], C2 = [W2[0] + Uv[0], W2[1] + Uv[1]];
      const o = [te[0] + 0.03 * Math.cos(bO * DEG), te[1] + 0.03 * Math.sin(bO * DEG)];
      mk(o, W2, COL.ink, 0.014); mk(o, C2, COL.air, 0.014); mk([o[0] + W2[0], o[1] + W2[1]], Uv, COL.blade, 0.011);
      S.triPts.push(to3(o[0] + W2[0], o[1] + W2[1]), to3(o[0] + C2[0], o[1] + C2[1]));
    }
    B.anchors['span.' + S.span] = to3(le[0], le[1]);
  }

  /* ---- reading the result (DESIGN §11.3), with defaults so the stage is never empty ---- */
  function readResult(result) {
    const pr = partRes(result, S.part); S.res = pr;
    const spanArr = Array.isArray(pr.span) ? pr.span : [];
    const byAt = {}; spanArr.forEach((q, i) => { const at = q.at || ['hub', 'mid', 'tip'][i]; byAt[at] = q; });
    const row = S.row, U_t = Math.max(100, row.tipSpeed * (dget(SL, 'state.design.rig.blade.speed', 100) / 100));
    S.spanRes = (at) => {
      const q = byAt[at] || {}, s = { hub: .08, mid: .5, tip: .92 }[at] || .5, r = S.spec ? S.spec.at(s).r : lerp(row.hubTip, 1, s);
      const U = fin(+q.U, U_t * r), cx = fin(+q.cx, 0.55 * U_t * 0.75);
      const b1 = fin(+q.beta1, Math.atan2(U, cx) / DEG);
      const w1 = fin(+q.w1, Math.hypot(U, cx));
      return { U, cx, w1, beta1: b1, w2: fin(+q.w2, NaN), incidence: fin(+q.incidence, 0), df: fin(+q.df, 0.4), mrel: fin(+q.mrel, NaN), state: q.incState };
    };
    const iH = S.spanRes('hub').incidence, iM = S.spanRes('mid').incidence, iT = S.spanRes('tip').incidence;
    S.incAt = s => quad3(iH, iM, iT, clamp(s, 0, 1));
    const iMean = (iH + iM + iT) / 3, iMax = Math.max(iH, iM, iT), iMin = Math.min(iH, iM, iT);
    const failedHere = !!(result && result.ok === false && /fan|comp|turb|blade/.test(dget(result, 'fail.part', '')));
    /* too steep (positive incidence) stalls the suction side; too flat (negative incidence) separates the pressure side */
    const stalled = !!(pr.stalled || (failedHere && iMean >= 0));
    const sm = fin(+pr.stallMargin, 15);
    let sepStart = fin(+pr.sepStart, NaN);
    const df = Math.max(S.spanRes('hub').df, S.spanRes('mid').df, S.spanRes('tip').df);
    if (!isFinite(sepStart)) sepStart = 1 - 0.85 * Math.max(sstep(0.45, 0.68, df), sstep(3, 9, iMax), sstep(8, -2, sm));
    /* the picture reads the physics' separation point, but only calls it separation once it is clearly forward of the
       trailing edge region or the incidence is past +3 deg: a healthy design point must look attached */
    const sevS = Math.max(sstep(0.42, 0.08, sepStart) * (iMean > -2 ? 1 : 0.3), sstep(3, 10, iMax), sstep(6, -6, sm) * (iMean > -2 ? 1 : 0));
    S.sepStart = clamp(Math.min(sepStart, 1 - 0.75 * sevS), 0.05, 1);
    S.sev = stalled ? 1 : clamp(sevS, 0, 1);
    S.sevP = (failedHere && iMean < 0) ? 1 : clamp(sstep(-3, -14, iMin), 0, 1);
    S.mrelTip = fin(+pr.mrelTip, fin(S.spanRes('tip').mrel, 0)); S.shockLoss = fin(+pr.shockLoss, 0);
    /* sonic span: interpolate relative Mach over hub/mid/tip, or scale with blade speed */
    const mh = S.spanRes('hub').mrel, mm = S.spanRes('mid').mrel, mt = S.mrelTip;
    let s0 = 0.6;
    if (isFinite(mh) && isFinite(mm) && mt > 1) { for (let s = 0; s <= 1; s += 0.02) if (quad3(mh, mm, mt, s) >= 1) { s0 = s; break; } }
    else if (mt > 1) s0 = clamp(1 - (mt - 1) / 0.45, 0.25, 0.95);
    S.sonicSpan = clamp(s0, 0.05, 0.95);
    S.temps = partTemps(result, S.part);
    const wasStalled = S.stalled; S.stalled = stalled;
    if (stalled && !wasStalled && !G.rm && G.mode === 'gl') S.rock = 1;
    S.failed = result && result.ok === false;
  }
  function applyFlowLook() {
    const m = mats.rib; if (!m) return;
    m.uniforms.uStall.value = S.stalled ? 1 : 0;
    m.uniforms.uRev.value = 0;
    m.uniforms.uAlpha.value = S.failed ? 0.45 : 1;
    const sp = dget(SL, 'state.design.rig.blade.speed', 100) / 100;
    m.uniforms.uSpeed.value = S.failed ? 0.05 : 0.22 + 0.25 * sp;
    m.uniforms.uW.value = G.tierName === 'low' ? 0.016 : 0.012;
    /* turbine glow from its gas temperature */
    if (S.part === 'turb') {
      const tIn = S.temps[0], g = clamp((tIn - 700) / 900, 0, 1);
      const bm = bladeIM && bladeIM.material; if (bm && bm.emissiveIntensity != null) bm.emissiveIntensity = 0.1 + 0.7 * g * g;
      if (mats.vane) mats.vane.emissiveIntensity = 0.2 + 1.1 * g * g;
    }
  }
  function applyStress() {
    if (!bladeIM) return;
    const g = bladeIM.geometry, col = g.attributes.color; if (!col) return;
    const pr = S.res || {}, ratio = clamp(fin(+pr.stress, 0) / Math.max(1, fin(+pr.stressAllow, 1)) || 0.55, 0, 1.4);
    const spanA = S.bladeGeoSpan, tmp = [0, 0, 0];
    for (let i = 0; i < col.count; i++) {
      if (S.overlay === 'stress') { const s = spanA ? spanA[i] : 0.5, v = ratio * (1 - 0.85 * s * s); const c = lin(rampAt(TRAMP, v, tmp)); col.setXYZ(i, c[0], c[1], c[2]); }
    }
    col.needsUpdate = true;
    if (S.overlay === 'stress') { if (!mats.stress) mats.stress = B.own(new T.MeshBasicMaterial({ vertexColors: true })); bladeIM.material = mats.stress; }
  }

  /* ---- lifecycle ---- */
  B.build = function (design, result, ui) {
    S.part = ['fan', 'comp', 'turb'].includes(ui.part) ? ui.part : 'fan';
    S.row = rowOf(design, S.part); S.span = ui.span || 'mid'; S.overlay = ui.overlay === 'stress' ? 'stress' : 'flow';
    S.key = JSON.stringify(S.row) + S.part + G.tierName;
    if (bladeIM) { spin.remove(bladeIM); bladeIM = null; }
    buildBlades(); buildHubCasing(); readResult(result); buildRibbons(); buildRings(); buildHandle(); buildShock(); buildTriangles(); applyFlowLook(); applyClip(B.poseName);
    if (S.overlay === 'stress') applyStress();
    if (G.pinnedDesign) B.setGhost(G.pinnedDesign);
    B.anchorsUpdate(); B.built = true; B.dirty = false;
  };
  B.onDesign = function (design, paths, ui) {
    const part = ['fan', 'comp', 'turb'].includes(ui.part) ? ui.part : 'fan';
    if (part !== S.part) { B.build(design, SL.state && (SL.state.resultLive || SL.state.result), ui); return true; }
    const row = rowOf(design, part), key = JSON.stringify(row) + part + G.tierName;
    if (key === S.key) return false;
    const old = S.row; S.row = row; S.key = key;
    const t0 = now();
    buildBlades();
    const hubChanged = !old || old.hubTip !== row.hubTip || old.chord !== row.chord || old.stagger !== row.stagger || old.twist !== row.twist || old.sweep !== row.sweep || old.taper !== row.taper || old.camber !== row.camber;
    if (hubChanged) buildHubCasing();
    buildRibbons(); buildRings(); buildHandle(); buildShock(); buildTriangles();
    if (S.overlay === 'stress') applyStress();
    if (G.pinnedDesign) B.setGhost(G.pinnedDesign); /* A's blade stays visible as the design moves away from it */
    B.anchorsUpdate(); S.lastRebuildMs = now() - t0;
    return true;
  };
  B.onResult = function (result) {
    if (!S.spec) return;
    readResult(result); buildRibbons(); buildShock(); buildTriangles(); applyFlowLook();
    if (S.overlay === 'stress') applyStress();
  };
  B.onUI = function (ui) {
    let ch = false;
    if (ui.span && ui.span !== S.span) { S.span = ui.span; styleRings(); if (B.poseName === 'cascade') { applyClip('cascade'); buildRibbons(); } buildTriangles(); ch = true; }
    const ov = ui.overlay === 'stress' ? 'stress' : 'flow';
    if (ov !== S.overlay) {
      S.overlay = ov;
      if (ov === 'stress') applyStress(); else if (bladeIM) { bladeIM.material = bladeMat(matKind(S.row.material)); const m = loftBlade(S.spec, G.tier.J, G.tier.n, { rootCap: true }); B.setGeo(bladeIM, toGeo(m, { leHi: 1.28 })); }
      if (ribbons) ribbons.visible = ov === 'flow'; if (shockIM) shockIM.visible = ov === 'flow';
      buildTriangles(); ch = true;
    }
    return ch;
  };
  B.onPose = function (name) {
    applyClip(name);
    buildRibbons(); buildTriangles();
  };
  function applyClip(name) {
    clip.length = 0;
    /* looking down the blade: only the sections, the flow and the triangles; the casing and disc would cut across the view */
    statics.visible = name !== 'cascade'; hubG.visible = name !== 'cascade';
    if (name === 'passage' && S.spec) {
      /* a museum sector: only the blades in view and the casing and drum over them, cut on two radial planes */
      const pitch = 360 / S.spec.count, nb = S.spec.count > 40 ? 2 : 1, hw = (nb + 0.75) * pitch, f0 = (HERO - hw) * DEG, f1 = (HERO + hw) * DEG;
      clip.push(new T.Plane(new T.Vector3(0, -Math.sin(f0), Math.cos(f0)), 0));
      clip.push(new T.Plane(new T.Vector3(0, Math.sin(f1), -Math.cos(f1)), 0));
    }
    if (name === 'cascade' && S.spec) {
      const s = { hub: 0.08, mid: 0.5, tip: 0.92 }[S.span] || 0.5, r = S.spec.at(s).r, H = HERO * DEG;
      clip.push(new T.Plane(new T.Vector3(0, -Math.cos(H), -Math.sin(H)), r + 0.004));
      clip.push(new T.Plane(new T.Vector3(0, Math.cos(H), Math.sin(H)), -(r - 0.05)));
    }
    Object.values(mats).forEach(m => { if (m && m.isMaterial && m.clippingPlanes === clip) { m.side = clip.length ? T.DoubleSide : T.FrontSide; m.needsUpdate = true; } });
    if (G.renderer) G.renderer.localClippingEnabled = true;
  }
  B.anchorsUpdate = function () {
    const spec = S.spec; if (!spec) return;
    const H = HERO * DEG, P = (a, r) => [a, r * Math.cos(H), r * Math.sin(H)];
    const t = sectionAt(spec, 1, 8), h = sectionAt(spec, 0, 8), m = sectionAt(spec, .5, 8);
    B.anchors['blade.tip'] = P(t.up[0][0] * .5 + t.up[t.up.length - 1][0] * .5, t.p.r);
    B.anchors['blade.hub'] = P(h.up[0][0] * .5 + h.up[h.up.length - 1][0] * .5, h.p.r + 0.02);
    B.anchors['span.hub'] = P(h.up[0][0], h.p.r + 0.05); B.anchors['span.mid'] = P(m.up[0][0], m.p.r); B.anchors['span.tip'] = P(t.up[0][0], t.p.r - 0.03);
    B.anchors['blade.handle'] = handle ? (() => { const v = handle.getWorldPosition(new T.Vector3()); return [v.x, v.y, v.z]; })() : B.anchors['blade.tip'];
    B.anchors['blade.wheel'] = [0, 0, 0];
  };
  /* anchors ride on the hero blade: while the wheel turns, project() turns them with it */
  B.anchorRot = () => (B.poseName === 'wheel' ? spin.rotation.x + hero.rotation.x - HERO * DEG : 0);
  /* poses (DESIGN §4.1); fit points are the real silhouettes, not bounding-box corners */
  B.poses = ['wheel', 'blade', 'cascade', 'passage'];
  B.pose = function (name, portrait) {
    const c = S.casing || [-.5, .5, 1.14], spec = S.spec;
    if (name === 'passage') {
      /* a close-up of four or five blades and the casing over them: the default for the compressor and turbine,
         whose short blades are lost in a whole-wheel view (critique 11) */
      const pts = [], pitch = 360 / spec.count, nb = spec.count > 40 ? 2 : 1;
      for (let k = -nb; k <= nb; k++) [0, .5, 1].forEach(s => { const q = sectionAt(spec, s, 8); q.up.concat(q.lo).forEach(p => { const r = q.p.r, ph = (HERO + k * pitch) * DEG + p[1] / r; pts.push([p[0], r * Math.cos(ph), r * Math.sin(ph)]); }); });
      const hr = spec.hubR;
      [HERO - (nb + 0.75) * pitch, HERO + (nb + 0.75) * pitch].forEach(ph => { [hr - 0.03, c[2]].forEach(r => { [S.ext ? S.ext[0] - 0.04 : -0.2, S.ext ? S.ext[1] + 0.04 : 0.2].forEach(x => pts.push([x, r * Math.cos(ph * DEG), r * Math.sin(ph * DEG)])); }); });
      return { az: portrait ? 40 : 30, el: 30, pts, pad: 18, target: null };
    }
    if (name === 'blade') {
      const H = HERO * DEG, pts = [];
      [0, .5, 1].forEach(s => { const q = sectionAt(spec, s, 8); q.up.concat(q.lo).forEach(p => { const r = q.p.r, ph = H + p[1] / r; pts.push([p[0], r * Math.cos(ph), r * Math.sin(ph)]); }); });
      return { az: portrait ? 70 : 64, el: 24, pts, pad: 16 };
    }
    if (name === 'cascade') {
      const s = { hub: 0.08, mid: 0.5, tip: 0.92 }[S.span] || 0.5, q = sectionAt(spec, s, 8), r = q.p.r, pr = TAU * r / spec.count, H = HERO * DEG, pts = [];
      [-1, 0, 1].forEach(k => q.up.concat(q.lo).forEach(p => { const ph = H + (p[1] + k * pr) / r; pts.push([p[0], r * Math.cos(ph), r * Math.sin(ph)]); }));
      (S.triPts || []).forEach(p => pts.push(p));
      return { az: 0.0, el: 90 - HERO, pts, pad: 14 };
    }
    const pts = ringPts(c[0], c[2], 28).concat(ringPts(c[1], c[2], 28));
    if (S.part === 'fan') pts.push([c[0] - 1.25 * spec.hubR - 0.18, 0, 0]);
    return { az: portrait ? 52 : 38, el: 10, pts, pad: 4 };
  };
  B.fitPoints = name => B.pose(name || B.poseName, isPortrait()).pts;
  B.tick = function (dt, t, idle) {
    /* spin when idle in the wheel pose; park the nearest blade at the hero station when the learner engages */
    const wantSpin = !G.rm && B.poseName === 'wheel' && idle && !S.failed && dget(SL, 'state.ui.mode', 'explore') !== 'intro' && S.overlay === 'flow';
    const pitch = TAU / S.spec.count, sp = dget(SL, 'state.design.rig.blade.speed', 100) / 100;
    if (wantSpin) {
      S.park = false; S.vel = lerp(S.vel, 0.42 * sp, 1 - Math.exp(-dt * 2));
      S.angle -= S.vel * dt; S.heroTarget = 1;
    } else {
      if (!S.park) {
        const a = S.angle, H = HERO * DEG, k0 = Math.floor((a - H) / pitch), target = H + pitch * k0;
        S.parkTarget = target; S.park = true; S.heroIdx = ((-k0) % S.spec.count + S.spec.count) % S.spec.count; S.heroTarget = 0; S.reattach = true;
      }
      const tgt = S.parkTarget == null ? HERO * DEG : S.parkTarget;
      if (G.rm) S.angle = tgt; else S.angle += (tgt - S.angle) * (1 - Math.exp(-dt * 7));
      S.vel = 0;
      if (Math.abs(tgt - S.angle) < 1e-3) { S.angle = tgt; if (S.reattach) { hero.rotation.x = S.heroIdx * pitch; S.reattach = false; } S.heroTarget = 1; }
    }
    /* hero overlays fade while they move to another blade */
    S.heroA = G.rm ? S.heroTarget : lerp(S.heroA, S.heroTarget, 1 - Math.exp(-dt * 12));
    if (S.reattach && S.heroA < 0.05) { /* invisible: safe to wait */ }
    if (mats.rib) mats.rib.uniforms.uAlpha.value = (S.failed ? 0.45 : 1) * S.heroA;
    if (rings) rings.visible = S.heroA > 0.5; if (handle) handle.visible = S.heroA > 0.5 && S.overlay === 'flow' && !G.handleHidden && B.poseName !== 'cascade';
    spin.rotation.x = S.angle;
    /* the stall shudder: one 250 ms rock of about 2 degrees */
    if (S.rock > 0) { S.rock = Math.max(0, S.rock - dt / 0.25); wheel.rotation.x = 2 * DEG * Math.sin((1 - S.rock) * Math.PI * 3) * S.rock; wheel.rotation.z = 0.6 * DEG * Math.sin((1 - S.rock) * Math.PI * 4) * S.rock; }
    else { wheel.rotation.x = 0; wheel.rotation.z = 0; }
    if (shockIM) shockIM.visible = B.poseName !== 'cascade' && S.overlay === 'flow';
    if (mats.shock) mats.shock.uniforms.uA.value = clamp(0.28 + (S.mrelTip - 1) * 1.1 + fin(S.shockLoss, 0) * 12, 0.25, 1.2) * (0.85 + 0.15 * Math.sin(t * 3.1));
    if (handle && !G.rm && handle.visible) { const pulse = G.handlePulse > 0 ? 1 + 0.35 * Math.sin((1 - G.handlePulse) * Math.PI) : 1; handle.scale.setScalar((G.hover === 'blade' || (G.drag && G.drag.kind === 'blade') ? 1.3 : 1) * pulse * (B.poseName === 'passage' ? 0.6 : 1)); }
    return !G.rm || S.rock > 0;
  };
  B.handles = () => handle && handle.visible ? [handle] : [];
  /* handle drag: the tip trailing edge moves tangentially; blade angle follows (DESIGN §4.1 Handle) */
  B.dragValue = function (start, worldDelta) {
    /* the drag frame is frozen at pointer-down (the wheel may still be parking); about 1 degree per 4 px at the home distance */
    const tH = start.tH || new T.Vector3(0, -Math.sin(HERO * DEG), Math.cos(HERO * DEG));
    const db = worldDelta.dot(tH), perUnit = 55 / Math.max(0.4, (G.cam && G.cam.dist ? G.cam.dist : 6) / 6);
    const ds = db * perUnit * (S.part === 'turb' ? 1 / 0.62 : 1);
    return { path: 'rows.' + S.part + '.stagger', value: Math.round(clamp(start.stagger + ds, 10, 70)) };
  };
  B.dragStart = () => { const p = handle ? handle.getWorldPosition(new T.Vector3()) : new T.Vector3(0, 1, 0), ph = Math.atan2(p.z, p.y); return { stagger: S.row.stagger, tH: new T.Vector3(0, -Math.sin(ph), Math.cos(ph)) }; };
  B.setGhost = function (pinnedDesign) {
    if (ghost) { if (ghost.parent) ghost.parent.remove(ghost); B.clear(ghost); ghost = null; }
    if (!pinnedDesign) return;
    const pr = rowOf(pinnedDesign, S.part); if (JSON.stringify(pr) === JSON.stringify(S.row)) return;
    const g = toGeo(loftBlade(bladeSpec(pr, S.part), G.tier.J, G.tier.n, { rootCap: true }));
    ghost = new T.Group();
    const fill = new T.Mesh(B.own(g), B.own(new T.MeshBasicMaterial({ color: 0xf4f1ea, transparent: true, opacity: 0.1, depthWrite: false, side: T.DoubleSide })));
    const edges = new T.LineSegments(B.own(new T.EdgesGeometry(g, 25)), B.own(new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false, depthTest: false })));
    ghost.add(fill, edges); ghost.renderOrder = 7; hero.add(ghost); /* rides with the hero blade, even after it re-attaches */
  };
  B.describe = function () {
    const r = S.row, nm = { fan: 'Fan', comp: 'Compressor', turb: 'Turbine' }[S.part];
    const flow = S.stalled ? 'Stalled: the air has broken away from the blade backs and churns in a slow bubble.' : S.sevP > 0.35 ? 'Blade too flat: the air hits the front face and a bubble forms behind the nose.' : S.sev > 0.35 ? 'Flow separating from the blade backs.' : S.sev > 0.1 ? 'Flow starting to lift off the blade backs.' : 'Flow attached.';
    return `${nm} wheel, ${r.count} blades, blade angle ${Math.round(r.stagger)} degrees. ${flow}${S.mrelTip > 1 ? ' A shock stands near the tips.' : ''}`;
  };
  return B;
}

/* ======================================================================
   9. Inlet & nozzle: pure profiles (shared by the 3D bench and the flat view)
   ====================================================================== */
/* pitot or ramp inlet; fan face radius 1 at x = 0, air flows +x */
function inletModel(design) {
  const I = sec(design, 'inlet'), kind = inletKind(I.type);
  const throat = clamp(I.throat, 40, 100) / 100, ld = clamp(I.ld, 0.3, 5), lip = clamp(I.lip, 0.5, 10);
  if (kind === 0) {
    const rFF = 1, rTh = 1 / Math.sqrt(1.15), rHL = rTh / Math.sqrt(throat);
    const Ld = ld * 2 * 0.9, ai = 0.22 + 0.9 * (rHL - rTh), xTh = -Ld, xHL = xTh - ai;
    const rho = 0.022 + 0.012 * lip;                       // lip nose radius
    const inner = [];
    for (let i = 0; i <= 10; i++) { const t = i / 10 * Math.PI / 2; inner.push([xHL + ai * (1 - Math.cos(t)), rHL - (rHL - rTh) * Math.sin(t)]); }
    for (let i = 1; i <= 16; i++) { const t = i / 16; inner.push([lerp(xTh, 0, t), lerp(rTh, rFF, t * t * (3 - 2 * t))]); }
    inner.push([0.8, rFF]);
    const bo = 0.07 + rho * 2.2, ao = 0.18 + rho * 3, outer = [];
    for (let i = 0; i <= 10; i++) { const t = i / 10 * Math.PI / 2; outer.push([xHL + ao * (1 - Math.cos(t)), rHL + bo * Math.sin(t)]); }
    const rMax = rHL + bo + 0.07;
    for (let i = 1; i <= 14; i++) { const t = i / 14, x = lerp(xHL + ao, 0.8, t); outer.push([x, Math.max(lerp(rHL + bo, rMax, Math.sin(Math.min(1, t * 1.6) * Math.PI / 2)) - 0.06 * t * t, rFF + 0.1)]); }
    /* nose: a small ellipse joining inner and outer at the highlight */
    const nose = []; for (let i = 1; i < 8; i++) { const a = Math.PI / 2 + i / 8 * Math.PI; nose.push([xHL + rho * 1.6 * (1 + Math.cos(a)) * 0.5 - rho * 0.35, rHL + rho * Math.sin(a) * 0.6]); }
    const loop = inner.slice().concat(outer.slice().reverse());
    const spinner = []; for (let i = 0; i <= 14; i++) { const t = i / 14; spinner.push([-0.55 + 0.6 * t, 0.36 * Math.pow(Math.sin(Math.PI / 2 * t), 0.75)]); }
    const wallAt = x => x <= xHL ? rHL : sampleLine(inner.slice().sort((a, b) => a[0] - b[0]), x);
    const hubAt = x => x < -0.55 ? 0 : x > 0.05 ? 0.36 : sampleLine(spinner, x);
    return { kind, xHL, rHL, xTh, rTh, xFF: 0, rFF, inner, outer, loop, spinner, wallAt, hubAt, rMax, x0: xHL - 1.4, x1: 0.8, I };
  }
  /* ramp inlet: two-dimensional, x-y plane, kept half z in [-1, 0] */
  const yC = 0.78, hM = 1.25, y0 = yC - hM, xC = -0.15 - ld * 0.6, x0 = xC - 1.55;
  const r1 = clamp(I.ramp1, 0, 30) * DEG, r2 = kind === 2 ? clamp(I.ramp2, 0, 25) * DEG : 0;
  const L1 = kind === 2 ? 0.85 : 1.35, P0 = [x0, y0], P1 = [x0 + L1 * Math.cos(r1), y0 + L1 * Math.sin(r1)];
  const P2 = kind === 2 ? [P1[0] + 0.7 * Math.cos(r1 + r2), P1[1] + 0.7 * Math.sin(r1 + r2)] : P1.slice();
  const yT = yC - throat * hM * 0.62, xT = Math.max(P2[0] + 0.1, xC + 0.12);
  const lower = [P0, P1]; if (kind === 2) lower.push(P2);
  for (let i = 1; i <= 6; i++) { const t = i / 6; lower.push([lerp(P2[0], xT, t), lerp(P2[1], yT, t * t * (3 - 2 * t))]); }
  const xTe = xT + 0.3; lower.push([xTe, yT]);
  for (let i = 1; i <= 12; i++) { const t = i / 12; lower.push([lerp(xTe, 0, t), lerp(yT, -1, t * t * (3 - 2 * t))]); }
  lower.push([0.4, -1]);
  const cowlT = 0.02 + 0.006 * lip, upper = [[xC, yC]];
  for (let i = 1; i <= 12; i++) { const t = i / 12; upper.push([lerp(xC, 0, t), lerp(yC, 1, t * t * (3 - 2 * t))]); }
  upper.push([0.4, 1]);
  lower[lower.length - 1] = [0.8, -1]; upper[upper.length - 1] = [0.8, 1];
  const under = lower.map(p => [p[0], p[1] - 0.1]).reverse(); under[under.length - 1] = [x0 + 0.18, y0 - 0.1];
  const lowerBody = lower.concat(under);
  const over = upper.slice(1).map(p => [p[0], p[1] + 0.09]).reverse();
  const upperBody = [[xC - 0.02, yC + 0.004]].concat(upper.slice(1)).concat(over).concat([[xC + 0.25, yC + 0.07 + cowlT], [xC + 0.06, yC + 0.02 + cowlT]]);
  const wallLo = x => x < x0 ? y0 : sampleLine(lower, x), wallHi = x => x < xC ? yC : sampleLine(upper, x);
  return { kind, x0, y0, xC, yC, P0, P1, P2, xT, yT, xFF: 0, lower, upper, lowerBody, upperBody, wallLo, wallHi, r1: r1 / DEG, r2: r2 / DEG, x1: 0.8, xStart: x0 - 1.1, I };
}
/* convergent or con-di nozzle; turbine exit radius 1 at x = 0 */
function nozzleModel(design) {
  const N = sec(design, 'nozzle'), cdi = isCdi(N.type);
  const rT = 0.62 * Math.sqrt(clamp(N.throat, 50, 150) / 100), xT = 1.05;
  const ar = cdi ? clamp(N.ar, 1, 8) : 1, rE = rT * Math.sqrt(ar), half = clamp(N.half, 1, 30) * DEG;
  let Ldiv = cdi ? (rE - rT) / Math.tan(half) : 0, capped = false;
  if (Ldiv > 3.4) { Ldiv = 3.4; capped = true; }
  const xE = xT + Ldiv;
  const wall = [];
  for (let i = 0; i <= 18; i++) { const t = i / 18; wall.push([xT * t, lerp(1.0, rT, (1 - Math.cos(Math.PI * t)) / 2)]); }
  if (cdi && Ldiv > 0.01) {
    const n = 14;
    for (let i = 1; i <= n; i++) { const t = i / n, x = xT + Ldiv * t; const rr = rT + (rE - rT) * (t < 0.12 ? (t / 0.12) * (t / 0.12) * 0.12 * 0.5 / 0.12 * 0.12 / 0.06 * 0 + Math.pow(t / 0.12, 2) * 0.06 : (t - 0.06) / 0.94); wall.push([x, Math.max(rT, rr)]); }
  }
  const wallAt = x => x <= 0 ? 1.0 : x >= xE ? rE : sampleLine(wall, x);
  const tOut = 0.03, outer = [];
  const xs = [-0.75, -0.2].concat(wall.map(p => p[0]).filter(x => x > 0.05));
  xs.forEach(x => { const t = clamp(x / Math.max(xE, 0.6), 0, 1); const ro = x <= 0 ? 1.12 : lerp(1.12, rE + tOut, Math.pow(t, 1.35)); outer.push([x, Math.max(ro, wallAt(x) + tOut)]); });
  const chev = Math.round(clamp(N.chev, 0, 40)), chevD = chev > 0 ? clamp(N.chevDepth, 0, 30) / 100 * 2 * rE * 1.1 : 0;
  const xCut = xE - chevD;
  const cutWall = wall.filter(p => p[0] <= xCut + 1e-9); if (chevD > 0) cutWall.push([xCut, wallAt(xCut)]);
  const cutOuter = outer.filter(p => p[0] <= xCut + 1e-9); if (chevD > 0) cutOuter.push([xCut, wallAt(xCut) + tOut]);
  const loop = [[-0.75, 1.0]].concat(cutWall).concat(cutOuter.slice().reverse()).concat([[-0.75, 1.12]]);
  const plug = []; for (let i = 0; i <= 14; i++) { const t = i / 14; plug.push([lerp(-0.75, 0.85, t), 0.46 * Math.sqrt(Math.max(0, 1 - Math.pow(t, 1.7)))]); }
  const plugAt = x => x < -0.75 ? 0.46 : x > 0.85 ? 0 : sampleLine(plug, x);
  return { cdi, rT, xT, rE, xE, ar, half: half / DEG, Ldiv, capped, wall, outer, loop, plug, plugAt, wallAt, chev, chevD, xCut, N, x0: -0.75 };
}
/* field colour for the cut plane: temperature (house ramp), Mach (Mach ramp) or pressure (Mach ramp reversed) */
function fieldRGB(field, s, out) {
  if (field === 'mach') return machRGB(s.M, out);
  if (field === 'pressure') return rampAt(MRAMP, clamp(1 - fin(s.p01, .5), 0, 1), out);
  return tempRGB(s.T, out);
}
/* the quasi-1D profile in the result, resampled at u in [0, 1]; defaults when absent */
function profileSampler(arr, def, TtK) {
  const P = Array.isArray(arr) ? arr.filter(q => q && isFinite(+q.x)) : [];
  if (P.length < 2) return def;
  const xs = P.map(q => +q.x), x0 = Math.min(...xs), x1 = Math.max(...xs), span = (x1 - x0) || 1;
  const pts = P.map(q => ({ u: (+q.x - x0) / span, M: fin(+q.M, NaN), T: fin(+q.T, NaN), p: fin(+q.p, NaN) })).sort((a, b) => a.u - b.u);
  const pv = pts.map(q => q.p).filter(isFinite), pmax = Math.max(1e-9, ...pv), pmin = Math.min(...pv, pmax);
  const Tv = pts.map(q => q.T).filter(isFinite);
  if (Tv.length && Tv.every(t => t > 0 && t <= 1.05)) { const Tt = isFinite(TtK) && TtK > 200 ? TtK : 900; pts.forEach(q => { if (isFinite(q.T)) q.T = q.T * Tt; }); }   // T/Tt ratios
  const Tk = pts.some(q => q.T > 450) && pts.every(q => !isFinite(q.T) || q.T > 120);   // Kelvin?
  return u => {
    u = clamp(u, 0, 1); let i = 1; while (i < pts.length - 1 && pts[i].u < u) i++;
    const a = pts[i - 1], b = pts[i], f = clamp((u - a.u) / ((b.u - a.u) || 1), 0, 1), d = def(u);
    const g = k => (isFinite(a[k]) && isFinite(b[k])) ? lerp(a[k], b[k], f) : NaN;
    const M = g('M'), T = g('T'), p = g('p');
    return { M: isFinite(M) ? M : d.M, T: isFinite(T) ? (Tk ? T - 273.15 : T) : d.T, p01: isFinite(p) ? (p - pmin) / ((pmax - pmin) || 1) : d.p01 };
  };
}
function inletFlow(design, result) {
  const M0 = clamp(fin(+dget(design, 'cond.M', 0), 0), 0, 4), pr = partRes(result, 'inlet');
  const Tamb = 15 - 6.5 * Math.min(11, fin(+dget(design, 'cond.alt', 0), 0) / 1000);
  const T0t = (Tamb + 273.15) * (1 + 0.2 * M0 * M0) - 273.15;
  const def = u => { const M = M0 < 1 ? lerp(M0, 0.5, sstep(0, 1, u)) : (u < 0.15 ? M0 : lerp(0.8, 0.45, (u - 0.15) / 0.85)); return { M, T: (T0t + 273.15) / (1 + 0.2 * M * M) - 273.15, p01: 1 - M / Math.max(1, M0) }; };
  const prof = profileSampler(pr.profile, def, T0t + 273.15);
  const sh = pr.shock || {}, mode = sh.mode || (M0 > 1 ? 'throat' : 'none');
  return { M0, prof, mode: String(mode), shockX: fin(+sh.x, NaN), angles: Array.isArray(sh.angles) ? sh.angles.map(a => a && typeof a === 'object' ? (a.detached ? 90 : +a.beta) : +a).filter(isFinite) : [], mfr: clamp(fin(+pr.mfr, M0 > 1 && mode === 'spill' ? 0.85 : 1), 0.3, 1.1), T0t, unstarted: !!pr.unstarted };
}
function nozzleFlow(design, result) {
  const pr = partRes(result, 'nozzle'), cdi = isCdi(dget(design, 'nozzle.type', 'conv'));
  const regime = String(pr.regime || (cdi ? 'underexpanded' : 'underexpanded'));
  const me = fin(+pr.me, cdi ? 1.8 : 1.0), dm = pr.diamonds || {};
  const strength = clamp(fin(+dm.strength, Math.abs(fin(+pr.pe_pa, 1.3) - 1)), 0, 4);
  let count = Math.round(clamp(fin(+dm.count, regime === 'ideal' || me < 1.02 ? 0 : 5), 0, 8));
  if (regime === 'ideal' || regime === 'unchoked') count = 0;
  let spacingD = fin(+dm.spacingD, NaN);
  if (!isFinite(spacingD)) { const sp = fin(+dm.spacing, NaN); spacingD = isFinite(sp) ? (sp > 8 ? 1.3 : sp) : 1.31 * Math.sqrt(Math.max(0.2, me * me - 1)); }
  spacingD = clamp(spacingD, 0.35, 4);
  let TtK = fin(+pr.Tt, 900); if (TtK < 250) TtK += 273.15;
  const def = u => { const M = cdi ? (u < 0.5 ? lerp(0.25, 1, sstep(0, 0.5, u)) : lerp(1, me, (u - 0.5) / 0.5)) : lerp(0.25, Math.min(1, me), sstep(0, 1, u)); return { M, T: TtK / (1 + 0.2 * M * M) - 273.15, p01: 1 - M / Math.max(1, me) }; };
  const prof = profileSampler(pr.profile, def, TtK);
  return { regime, me, strength, count, spacingD, shockX: fin(+pr.shockX, NaN), prof, Te: prof(1).T, pe_pa: fin(+pr.pe_pa, 1), choked: pr.choked !== false };
}
/* plume boundary radius at x (scene units), by regime: barrel bulges, pinches, straight or a plain fading cone */
function plumeR(nf, NM, x) {
  const xi = x - NM.xE, D = 2 * NM.rE, s = nf.spacingD * D, k = Math.exp(-xi / (5 * s));
  switch (nf.regime) {
    case 'underexpanded': return NM.rE * (1 + 0.22 * Math.min(1.2, Math.sqrt(nf.strength)) * Math.abs(Math.sin(Math.PI * xi / s)) * k + 0.025 * xi);
    case 'overexpanded': return NM.rE * (1 - 0.14 * Math.min(1, Math.sqrt(nf.strength)) * Math.abs(Math.sin(Math.PI * xi / s)) * k + 0.02 * xi);
    case 'ideal': return NM.rE * (1 + 0.03 * xi);
    default: return NM.rE * (1 + Math.tan(6 * DEG) * xi);
  }
}

/* ======================================================================
   10. Inlet & nozzle bench (DESIGN §4.2)
   ====================================================================== */
function makeDuctBench() {
  const B = benchBase('duct');
  B.poseName = 'home'; B.refitOnChange = true;
  const body = new T.Group(), fx = new T.Group(), fan = new T.Group(); B.root.add(body, fx, fan);
  const S = { part: 'inlet', field: 'temperature', key: '', model: null, flow: null };
  B.S = S;
  const mats = {};
  const KEEP = [120, 360];
  function fieldTex() { if (!mats.ftex) { mats.ftex = B.own(canvasTex(256, 64, () => { })); mats.ftex.minFilter = T.LinearFilter; mats.ftex.wrapS = mats.ftex.wrapT = T.ClampToEdgeWrapping; } return mats.ftex; }
  function plumeTex() { if (!mats.ptex) { mats.ptex = B.own(canvasTex(256, 64, () => { })); mats.ptex.minFilter = T.LinearFilter; } return mats.ptex; }
  function fieldMat(tex) { const m = B.own(new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false })); return m; }
  function cutMat() { return mats.cut || (mats.cut = B.own(sectionMat(false))); }
  function buildFan() {
    B.clear(fan);
    /* a turbojet has no fan: show the face of its first compressor stage instead (critique 21) */
    const noFan = !(sec(designNow(), 'arch').bpr > 0.05);
    const row = noFan ? Object.assign({}, rowOf(designNow(), 'comp'), { hubTip: 0.42, count: 30, chord: 30, twist: 30, sweep: 0, lean: 0 }) : rowOf(designNow(), 'fan'), spec = bladeSpec(row, noFan ? 'comp' : 'fan');
    const m = loftBlade(spec, 3, 6, { rootCap: true });
    const g = toGeo(m); const N = row.count;
    const im = new T.InstancedMesh(B.own(g), sharedMat('titanium'), N); const M4 = new T.Matrix4();
    for (let i = 0; i < N; i++) { M4.makeRotationX(i * TAU / N + 0.2).premultiply(new T.Matrix4().makeTranslation(0.28, 0, 0)); im.setMatrixAt(i, M4); }
    fan.add(im);
    const spl = []; for (let i = 0; i <= 14; i++) { const t = i / 14; spl.push([-0.57 + 0.6 * t, spec.hubR * Math.pow(Math.sin(Math.PI / 2 * t), 0.75)]); }
    const sp = revolve([[-0.57, 0]].concat(spl).concat([[0.62, spec.hubR], [0.62, 0]]), 0, 360, 48);
    fan.add(mesh(B.own(toGeo(sp)), sharedMat('composite')));
  }
  /* ---- inlet ---- */
  function buildInlet() {
    const d = designNow(), M = S.model = inletModel(d), segs = G.tier.segs;
    B.clear(body);
    if (M.kind === 0) {
      const nIn = M.inner.length, inSet = new Set(M.inner.map(p => p[0].toFixed(5) + ',' + p[1].toFixed(5)));
      const isIn = p => inSet.has(p[0].toFixed(5) + ',' + p[1].toFixed(5));
      const g = toGeo(revolve(M.loop, KEEP[0], KEEP[1], segs, { edgeGroup: (a, b) => isIn(a) && isIn(b) && a[0] > M.xHL + 0.12 ? 2 : 0 }));
      body.add(mesh(B.own(g), [sharedMat('paint'), cutMat('#335f93'), sharedMat('casing')], 'nacelle'));
      /* polished lip ring: the first thing a real engine shows you */
      const lip = M.inner.slice(0, 6).concat(M.outer.slice(0, 6).reverse());
      body.add(mesh(B.own(toGeo(revolve(lip.map(p => [p[0] - 0.002, p[1]]), KEEP[0], KEEP[1], segs))), [sharedMat('polished'), cutMat('#335f93')], 'lip'));
      /* acoustic liner band inside the diffuser */
      const xa = lerp(M.xTh, 0, 0.25), xb = lerp(M.xTh, 0, 0.85);
      const band = [[xa, M.wallAt(xa) - 0.004], [xb, M.wallAt(xb) - 0.004], [xb, M.wallAt(xb) + 0.002], [xa, M.wallAt(xa) + 0.002]];
      body.add(mesh(B.own(toGeo(revolve(band, KEEP[0] + 1, KEEP[1] - 1, segs))), sharedMat('liner'), 'liner'));
      fan.visible = true; fan.position.set(0, 0, 0);
    } else {
      const zc = 0.0, zf = -1.0;
      const lb = extrude(M.lowerBody, zf, zc), ub = extrude(M.upperBody, zf, zc);
      body.add(mesh(B.own(toGeo(lb)), [sharedMat('steel'), cutMat('#335f93')], 'ramps'));
      body.add(mesh(B.own(toGeo(ub)), [sharedMat('casing'), cutMat('#335f93')], 'cowl'));
      /* far side wall, closing the duct (the near wall is the cut) */
      const side = M.lower.map(p => [p[0], p[1] - 0.1]).filter(p => p[0] >= M.x0 + 0.18).concat(M.upper.slice().reverse().map(p => [p[0], p[1] + 0.09]).filter(p => p[0] >= M.xC + 0.05));
      body.add(mesh(B.own(toGeo(extrude(side, zf - 0.05, zf))), [sharedMat('casing'), sharedMat('casing')], 'sidewall'));
      /* hinge pins at the ramp corners */
      [M.P1].concat(M.kind === 2 ? [M.P2] : []).forEach(P => {
        const c = new T.Mesh(B.own(new T.CylinderGeometry(0.022, 0.022, 1.02, 20)), sharedMat('bolt'));
        c.rotation.x = Math.PI / 2; c.position.set(P[0], P[1] - 0.022, -0.5); body.add(c);
      });
      fan.visible = true;
    }
  }
  function buildInletFx() {
    B.clear(fx); const M = S.model, F = S.flow = inletFlow(designNow(), resultNow());
    /* field on the cut plane */
    const n = 48, xs = [], lo = [], hi = [];
    if (M.kind === 0) {
      const xa = M.x0, xb = 0;
      for (let i = 0; i <= n; i++) { const x = lerp(xa, xb, i / n); xs.push(x); lo.push(M.hubAt(x)); hi.push(x < M.xHL ? M.rHL * Math.sqrt(F.mfr) * (1 + 0.15 * Math.max(0, (M.xHL - x))) : M.wallAt(x)); }
      const fs = fieldStrip(xs, lo, hi, (x, r) => [x, r, 0.003], 10);
      const tex = fieldTex(), u0 = (M.xHL - xa) / (xb - xa);
      const ff = u => { const uu = (u - u0) / (1 - u0); return uu < 0 ? F.prof(0) : F.prof(uu); };
      const m1 = []; let prev = ff(0).M; for (let i = 1; i <= 100; i++) { const q = ff(i / 100).M; if ((prev - 1) * (q - 1) < 0) m1.push(i / 100); prev = q; }
      paintField(tex, (u, v, o) => fieldRGB(S.field, ff(u), o), { mach1: S.field === 'mach' ? m1 : null, inner: false, alphaAt: (u, v) => u < u0 ? 0.35 + 0.65 * sstep(0, u0, u) : 1 });
      fx.add(mesh(B.own(toGeo(fs)), fieldMat(tex), 'field'));
      /* ribbons: captured air follows the duct; spilled air bends round the lip */
      const lines = [], rc = M.rHL * Math.sqrt(F.mfr), tAt = u => tOfC(ff(u).T);
      const NR = G.tierName === 'low' ? 7 : 11;
      for (let i = 0; i < NR; i++) {
        const f = (i + 0.5) / NR * 1.45, pts = [], T_ = [];
        for (let k = 0; k <= 60; k++) {
          const x = lerp(M.x0 - 0.2, 0.4, k / 60); let r;
          if (f < 1) { const up = f * rc, inr = lerp(M.hubAt(x), M.wallAt(x), f); r = x < M.xHL ? lerp(up, f * M.rHL, sstep(M.xHL - 1.0, M.xHL, x)) : inr; }
          else { const base = M.rHL + (f - 1) * 1.4 * M.rHL * 0.5; const cl = x < M.xHL ? lerp(base, Math.max(base, M.rHL + 0.12 + (f - 1) * 0.5), sstep(M.xHL - 0.9, M.xHL, x)) : Math.max(base, sampleLine(M.outer, Math.min(x, 0.42)) + 0.05 + (f - 1) * 0.45); r = cl; }
          pts.push([x, r, 0.012]); T_.push(tAt(clamp((x - M.x0) / (0 - M.x0), 0, 1)));
        }
        lines.push({ pts, T: T_, seed: i * 0.37 % 1 });
      }
      /* a few in the open wedge for depth */
      for (let i = 0; i < 4; i++) { const ph = (25 + i * 22) * DEG, f = 0.35 + 0.15 * i, pts = []; for (let k = 0; k <= 50; k++) { const x = lerp(M.x0, 0.4, k / 50), r = x < M.xHL ? lerp(f * rc, f * M.rHL, sstep(M.xHL - 1, M.xHL, x)) : lerp(M.hubAt(x), M.wallAt(x), f); pts.push([x, r * Math.cos(ph), r * Math.sin(ph)]); } lines.push({ pts, T: tOfC(F.T0t - 10), seed: i * .21 }); }
      addRibbons(lines, 0.35 + 0.25 * Math.min(2, F.M0));
      /* normal shock (pitot, supersonic): a disc ahead of the lip when spilling, at the throat, or swallowed */
      if (F.M0 > 1.0) {
        let xs_ = isFinite(F.shockX) ? M.xHL + F.shockX * (0 - M.xHL) : F.mode === 'spill' ? M.xHL - 0.22 * M.rHL : F.mode === 'swallowed' ? lerp(M.xTh, 0, 0.35) : M.xTh;
        const spill = xs_ < M.xHL;
        const R = spill ? M.rHL * 1.28 : M.wallAt(xs_) - 0.005, pts = [];
        for (let i = 0; i <= 16; i++) { const t = i / 16, r = R * t; pts.push([xs_ + (spill ? 0.32 * M.rHL * t * t : 0), r]); }
        addShockLathe(pts, spill ? 0.85 : 1.0);
        S.shockAt = [xs_, R * 0.6];
      }
      B.anchors['inlet.shock'] = S.shockAt ? [S.shockAt[0], S.shockAt[1], 0] : [M.xTh, M.rTh * 0.5, 0];
      B.anchors['inlet.lip'] = [M.xHL, M.rHL, 0]; B.anchors['inlet.throat'] = [M.xTh, M.rTh, 0]; B.anchors['inlet.fan'] = [0, 0.7, 0];
    } else {
      const xa = M.xStart, xb = 0;
      for (let i = 0; i <= n; i++) { const x = lerp(xa, xb, i / n); xs.push(x); lo.push(x < M.x0 ? M.y0 : M.wallLo(x)); hi.push(x < M.xC ? M.yC + 0.25 * sstep(M.xC, M.x0 - 0.5, x) : M.wallHi(x)); }
      const fs = fieldStrip(xs, lo, hi, (x, y) => [x, y, 0.004], 10);
      const tex = fieldTex(), u0 = (M.xC - xa) / (xb - xa), uR = (M.x0 - xa) / (xb - xa);
      /* supersonic region steps down across each oblique shock (the field follows the shocks, not just x) */
      const sh = rampShocks(M, F);
      const ff = (u, v) => {
        const x = lerp(xa, xb, u), y = lerp(x < M.x0 ? M.y0 : M.wallLo(x), x < M.xC ? M.yC : M.wallHi(x), v);
        if (F.M0 <= 1) return F.prof(clamp((x - M.x0) / (0 - M.x0), 0, 1));
        let Mx = F.M0;
        sh.forEach(q => { if (q.kind === 'oblique' && (y - q.p[1]) <= (x - q.p[0]) * Math.tan(q.ang * DEG) + 1e-6 && x >= q.p[0]) Mx = q.M2; });
        if (x >= sh.normalX) return F.prof(clamp(0.3 + 0.7 * (x - sh.normalX) / (0 - sh.normalX + 1e-6), 0, 1));
        const T = (F.T0t + 273.15) / (1 + 0.2 * Mx * Mx) - 273.15; return { M: Mx, T, p01: 1 - Mx / Math.max(1, F.M0) };
      };
      paintField(tex, (u, v, o) => fieldRGB(S.field, ff(u, v), o), { inner: true, alphaAt: (u) => u < uR ? 0.4 + 0.6 * sstep(0, uR, u) : 1 });
      fx.add(mesh(B.own(toGeo(fs)), fieldMat(tex), 'field'));
      const lines = [], NR = G.tierName === 'low' ? 6 : 9;
      for (let i = 0; i < NR; i++) {
        const f = (i + 0.5) / NR, pts = [], T_ = [];
        for (let k = 0; k <= 70; k++) { const x = lerp(M.xStart, 0.4, k / 70), lo_ = x < M.x0 ? M.y0 : M.wallLo(x), hi_ = x < M.xC ? M.yC : M.wallHi(x); const y = lerp(lo_ + 0.02, hi_ - 0.02, f * (x < M.xC ? Math.min(1, F.mfr) : 1)); pts.push([x, y, 0.014]); T_.push(tOfC(ff(clamp((x - xa) / (xb - xa), 0, 1), f).T)); }
        lines.push({ pts, T: T_, seed: i * 0.29 % 1 });
      }
      /* unstart: the air the engine will not take spills over the cowl lip (critique 21) */
      const spill = F.M0 > 1 && F.mode === 'spill';
      if (spill) {
        const NS = G.tierName === 'low' ? 3 : 5, xs0 = isFinite(sh.normalX) ? sh.normalX : M.xC - 0.3;
        for (let i = 0; i < NS; i++) {
          const f = (i + 0.5) / NS, y0 = lerp(M.yC - 0.25, M.yC + 0.15, f), pts = [], T_ = [];
          for (let k = 0; k <= 60; k++) {
            const x = lerp(M.xStart, M.xC + 1.2, k / 60), bend = sstep(xs0 - 0.35, M.xC + 0.1, x);
            const y = y0 + bend * (0.32 + 0.25 * (1 - f)) + 0.08 * sstep(M.xC, M.xC + 1.2, x);
            pts.push([x, y, 0.016]); T_.push(tOfC(x < xs0 ? F.T0t - 60 : F.T0t - 10));
          }
          lines.push({ pts, T: T_, seed: (0.13 + i * 0.37) % 1 });
        }
      }
      addRibbons(lines, 0.35 + 0.25 * Math.min(2, F.M0));
      if (spill) {
        /* the expelled shock: a bright bowed sheet standing off the cowl lip, curving downstream at both ends */
        const yA = M.wallLo(Math.max(M.x0, Math.min(sh.normalX || M.xC, M.xC))) + 0.01, yB = M.yC + 0.42, xm = isFinite(sh.normalX) ? Math.min(sh.normalX, M.xC - 0.12) : M.xC - 0.3;
        const curve = []; for (let i = 0; i <= 8; i++) { const t = i / 8, y = lerp(yA, yB, t), k = (t - 0.45) / 0.55; curve.push([xm + 0.28 * k * k, y]); }
        for (let i = 0; i < 8; i++) addShockPlane(curve[i], curve[i + 1], -1, 0, 1.25);
        S.spillPulse = S.wasSpill ? S.spillPulse || 0 : 1;
      }
      S.wasSpill = spill;
      /* oblique shock planes from each ramp corner, the terminal normal shock */
      sh.forEach(q => {
        if (q.kind !== 'oblique') return;
        const L = q.len, a = q.ang * DEG, e = [q.p[0] + L * Math.cos(a), q.p[1] + L * Math.sin(a)];
        addShockPlane(q.p, e, -1, 0.0, q.detached ? 0.4 : 0.75);
      });
      if (F.M0 > 1 && isFinite(sh.normalX) && !spill) { const x = sh.normalX; addShockPlane([x, x < M.xC ? M.wallLo(x) + 0.01 : M.wallLo(x) + 0.01], [x + (x < M.xC ? 0.18 : 0), x < M.xC ? M.yC + 0.22 : M.wallHi(x) - 0.01], -1, 0, 1.0); S.shockAt = [x, (M.wallLo(x) + M.wallHi(Math.max(x, M.xC))) / 2]; }
      B.anchors['inlet.shock'] = S.shockAt ? [S.shockAt[0], S.shockAt[1], 0] : [M.P1[0], M.P1[1] + 0.2, 0];
      B.anchors['inlet.lip'] = [M.xC, M.yC, 0]; B.anchors['inlet.ramp'] = [M.P1[0], M.P1[1], 0]; B.anchors['inlet.fan'] = [0, 0.7, 0];
      B.anchors['inlet.handle'] = [M.P1[0], M.P1[1], 0.02];
    }
  }
  function rampShocks(M, F) {
    const out = []; out.normalX = NaN;
    if (F.M0 <= 1) return out;
    let Mx = F.M0;
    const turns = [[M.P0, M.r1]].concat(M.kind === 2 ? [[M.P1, M.r2]] : []);
    let cum = 0;
    turns.forEach(([P, th], i) => {
      if (th <= 0.05 || Mx <= 1) return;
      const given = F.angles[i];
      let beta = isFinite(given) ? given : obliqueBeta(Mx, th);
      const det = beta >= 89.9;
      const M2 = det ? 0.9 : obliqueM2(Mx, th, beta);
      const ang = cum + beta; cum += th;
      /* length: until the cowl height (shock-on-lip picture) */
      const len = Math.max(0.3, (M.yC + 0.05 - P[1]) / Math.max(0.15, Math.sin(ang * DEG)));
      out.push({ kind: 'oblique', p: P, ang, M2, len: Math.min(len, 3), detached: det }); Mx = M2;
    });
    const mode = F.mode;
    out.normalX = isFinite(F.shockX) ? lerp(M.xC, 0, F.shockX) : mode === 'spill' ? M.xC - 0.18 : mode === 'swallowed' ? lerp(M.xT, 0, 0.4) : mode === 'none' ? NaN : M.xT;
    return out;
  }
  function addRibbons(lines, speed) {
    if (!lines.length) return;
    if (!mats.rib) mats.rib = B.own(ribbonMat(G.U));
    mats.rib.uniforms.uSpeed.value = speed; mats.rib.uniforms.uW.value = G.tierName === 'low' ? 0.02 : 0.016; mats.rib.uniforms.uRep.value = 3.5;
    const m = new T.Mesh(B.own(ribbonGeo(lines)), mats.rib); m.frustumCulled = false; m.renderOrder = 5; fx.add(m);
  }
  function addShockPlane(a, b, z0, z1, alpha) {
    const pos = [], uv = [], idx = [], NA = 10;
    for (let i = 0; i <= NA; i++) { const t = i / NA, x = lerp(a[0], b[0], t), y = lerp(a[1], b[1], t); pos.push(x, y, z0, x, y, z1 + 0.02); uv.push(t, 0, t, 1); if (i < NA) { const q = i * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    const m = B.own(sheetMat('#fff4e2', alpha * 0.22)); m.uniforms.uFeather.value.set(.06, .25);
    const o = new T.Mesh(B.own(g), m); o.renderOrder = 6; fx.add(o);
    fx.add(crispLine([a, b], alpha));
  }
  function addShockLathe(pts, alpha) {
    const g = lathe(pts, 64, 0, 360, (i) => 1);
    const m = B.own(glowMat('#fff4e2', 0.3 * alpha, { pow: 0.4, side: T.DoubleSide }));
    const o = new T.Mesh(B.own(g), m); o.renderOrder = 6; fx.add(o);
    fx.add(crispLine(pts, alpha));
  }
  /* a shock in the section: a thin bright strip (not a 1 px line) lying on the cut plane */
  function crispLine(pts, alpha) {
    const pos = [], idx = [], w = 0.009;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * w, ny = dx / l * w;
      pos.push(pts[i][0] + nx, pts[i][1] + ny, 0.008, pts[i][0] - nx, pts[i][1] - ny, 0.008);
      if (i < pts.length - 1) { const q = i * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    const o = new T.Mesh(B.own(g), B.own(new T.MeshBasicMaterial({ color: 0xfff4e2, transparent: true, opacity: Math.min(1, alpha), toneMapped: false, side: T.DoubleSide, depthWrite: false })));
    o.renderOrder = 7; return o;
  }
  /* ---- nozzle ---- */
  function buildNozzle() {
    const d = designNow(), M = S.model = nozzleModel(d), segs = G.tier.segs;
    B.clear(body); fan.visible = false;
    const heat = x => lin(tempRGB(lerp(650, 520, clamp(x / Math.max(0.5, M.xE), 0, 1))).map(v => v * 0.78));
    const g = toGeo(revolve(M.loop, KEEP[0], KEEP[1], segs, { colorFn: x => heat(x) }));
    const hm = mats.heatcut || (mats.heatcut = B.own(new T.MeshStandardMaterial({ vertexColors: true, metalness: 0, roughness: .6, envMapIntensity: .35 })));
    body.add(mesh(B.own(g), [mats.nickelTint || (mats.nickelTint = B.own(makeMat('nickel', { color: new T.Color('#7a6a5c') }))), hm], 'nozzle'));
    /* tail cone and rear-frame struts */
    body.add(mesh(B.own(toGeo(revolve(M.plug.concat([[-0.75, 0]]), 0, 360, segs))), sharedMat('nickel'), 'plug'));
    const strutG = B.own(toGeo(extrude([[-0.62, -0.03], [-0.38, -0.022], [-0.16, 0], [-0.38, 0.022], [-0.62, 0.03]], 0, 1)));
    [150, 210, 270, 330, 0].forEach(ph => { const m = new T.Mesh(strutG, sharedMat('nickel')); m.rotation.set(Math.PI / 2 + 0 * ph, 0, 0); const r0 = 0.44, r1 = 1.0; m.scale.set(1, 1, r1 - r0); const o = new T.Group(); m.position.set(0, 0, 0); m.rotation.x = -Math.PI / 2; m.position.y = r0; o.add(m); o.rotation.x = ph * DEG; body.add(o); });
    /* chevrons: the lip cut into teeth, bent 8 degrees into the jet */
    if (M.chev > 0 && M.chevD > 0.005) {
      const N = M.chev, d0 = M.chevD, x0 = M.xCut, r0 = M.wallAt(x0), slope = M.cdi ? Math.tan(M.half * DEG - 8 * DEG) : Math.tan(-12 * DEG);
      const span = KEEP[1] - KEEP[0], nu = Math.max(48, Math.round(N * (span / 360) * 10));
      const tooth = ph => { const f = ((ph / 360) * N + 0.5) % 1; return 1 - Math.abs(2 * f - 1); };
      const sh = shellGrid((u, v) => { const ph = lerp(KEEP[0], KEEP[1], u), x = x0 + v * d0 * Math.max(0.02, tooth(ph)), r = r0 + 0.03 + (x - x0) * slope; return [x, r * Math.cos(ph * DEG), r * Math.sin(ph * DEG)]; }, nu, 4, 0.03);
      body.add(mesh(B.own(toGeo(sh)), mats.nickelTint, 'chevrons'));
    }
    /* turbine-exit flange ring */
    const fl = [[-0.78, 1.12], [-0.7, 1.12], [-0.7, 1.19], [-0.78, 1.19]];
    body.add(mesh(B.own(toGeo(revolve(fl, KEEP[0], KEEP[1], segs))), [sharedMat('bolt'), hm], 'flange'));
    B.anchors['nozzle.exit'] = [M.xE, M.rE, 0]; B.anchors['nozzle.throat'] = [M.xT, M.rT, 0]; B.anchors['nozzle.handle'] = [M.xE, M.rE + 0.05, 0.02];
  }
  function buildNozzleFx() {
    B.clear(fx); const M = S.model, F = S.flow = nozzleFlow(designNow(), resultNow());
    const D = 2 * M.rE, Lp = clamp(F.count ? (F.count + 0.6) * F.spacingD * D : 3.4 * D, 3 * D, 4 * D), xP1 = M.xE + Lp;
    S.plumeEnd = xP1;
    /* field inside the nozzle */
    const n = 48, xs = [], lo = [], hi = [];
    for (let i = 0; i <= n; i++) { const x = lerp(M.x0, M.xE, i / n); xs.push(x); lo.push(M.plugAt(x)); hi.push(M.wallAt(x)); }
    const tex = fieldTex(), ff = u => F.prof(clamp((lerp(M.x0, M.xE, u) - 0) / Math.max(0.3, M.xE), 0, 1));
    const m1 = []; let prev = ff(0).M; for (let i = 1; i <= 100; i++) { const q = ff(i / 100).M; if ((prev - 1) * (q - 1) < 0) m1.push(i / 100); prev = q; }
    paintField(tex, (u, v, o) => fieldRGB(S.field, ff(u), o), { mach1: S.field === 'mach' ? m1 : null });
    fx.add(mesh(B.own(toGeo(fieldStrip(xs, lo, hi, (x, r) => [x, r, 0.003], 10))), fieldMat(tex), 'field'));
    /* plume field: the jet column, alternating cells, fading downstream */
    const pxs = [], plo = [], phi = [];
    for (let i = 0; i <= 80; i++) { const x = lerp(M.xE, xP1, i / 80); pxs.push(x); plo.push(0); phi.push(plumeR(F, M, x)); }
    const pt = plumeTex(), s = F.spacingD * D, end = ff(1);
    const pAt = (u, v) => {
      const xi = u * Lp, cell = F.count ? Math.cos(TAU * xi / s) * Math.exp(-xi / (F.count * s + 1e-6)) : 0, decay = Math.exp(-xi / (3 * D));
      const Mx = Math.max(0.05, (end.M * (1 + 0.18 * F.strength * cell * (F.regime === 'overexpanded' ? -1 : 1))) * (0.4 + 0.6 * decay));
      const Tx = lerp(15, (end.T + 273.15) * (1 + 0.2 * end.M * end.M) - 273.15, 0.25 + 0.75 * decay);   // how hot the jet is: its total temperature
      return { M: Mx, T: Tx, p01: clamp(0.5 - 0.35 * cell, 0, 1) };
    };
    paintField(pt, (u, v, o) => fieldRGB(S.field, pAt(u, v), o), { alphaAt: (u, v) => (1 - sstep(0.45, 1, u)) * (1 - 0.7 * sstep(0.6, 1, v)) * 0.75, wall: false });
    fx.add(mesh(B.own(toGeo(fieldStrip(pxs, plo, phi, (x, r) => [x, r, 0.003], 10))), fieldMat(pt), 'plume-field'));
    /* 3D plume body */
    const prof = pxs.map((x, i) => [x, phi[i] * 1.02]);
    const Ttot = (F.Te + 273.15) * (1 + 0.2 * F.me * F.me) - 273.15; F.Tt = Ttot;
    const core = css(tempRGB(clamp(Ttot, 500, 1500))), edgeC = css(tempRGB(clamp(Ttot * 0.55, 250, 900)));
    const pb = lathe(prof, 56, 0, 360, (i) => { const t = i / (prof.length - 1); return Math.pow(1 - t, 1.6) * sstep(0, 0.03, t); });
    const pm = B.own(glowMat(edgeC, F.regime === 'ideal' ? 0.16 : 0.2, { core, pow: 1.4, side: T.DoubleSide }));
    fx.add(Object.assign(new T.Mesh(B.own(pb), pm), { renderOrder: 3 }));
    /* shock diamonds: alternating bright diamonds and dim barrels */
    if (F.count > 0) {
      const parts = [];
      for (let i = 0; i < F.count; i++) {
        if (s * (i + 0.5) > Lp * 0.92) break;
        const xc = M.xE + s * (i + (F.regime === 'overexpanded' ? 0.15 : 0.5)), half = s * 0.32, rmax = M.rE * (0.55 - 0.03 * i), br = Math.pow(0.78, i) * clamp(0.5 + F.strength, 0.4, 1.4);
        parts.push({ prof: [[xc - half, 0], [xc - half * 0.4, rmax * 0.85], [xc, rmax], [xc + half * 0.4, rmax * 0.85], [xc + half, 0]], br });
      }
      /* luminous, soft-edged, translucent cells on the axis: bright diamond, dim barrel, fading downstream (critique 20) */
      parts.forEach((q, i) => {
        const prD = []; const x0 = q.prof[0][0], x1 = q.prof[q.prof.length - 1][0], rm = q.prof[2][1];
        for (let k = 0; k <= 14; k++) { const t = k / 14; prD.push([lerp(x0, x1, t), rm * Math.pow(Math.sin(Math.PI * t), 1.3)]); }
        const amp = (i % 2 ? 0.45 : 1) * q.br, hotC = css(tempRGB(clamp(S.flow.Tt || 900, 600, 1500)));
        const g = lathe(prD, 32, 0, 360, () => 1); const m = B.own(glowMat(hotC, 0.55 * amp, { core: '#fff1d6', pow: 1.8, side: T.FrontSide }));
        fx.add(Object.assign(new T.Mesh(B.own(g), m), { renderOrder: 8 }));
      });
      if (F.regime === 'underexpanded' && F.pe_pa > 2.2) addShockLathe([[M.xE + s * 0.45, 0], [M.xE + s * 0.45, M.rE * 0.45]], 0.9);
    }
    /* a normal shock standing inside the bell */
    if (/shock/.test(F.regime) && M.cdi) {
      const xs_ = isFinite(F.shockX) ? lerp(0, M.xE, clamp(F.shockX, 0, 1)) : lerp(M.xT, M.xE, 0.55);
      addShockLathe([[xs_, 0], [xs_, M.wallAt(xs_) - 0.006]], 1.0);
      B.anchors['nozzle.shock'] = [xs_, M.wallAt(xs_) * 0.5, 0];
    }
    /* ribbons through the nozzle into the jet */
    const lines = [], NR = G.tierName === 'low' ? 6 : 9;
    for (let i = 0; i < NR; i++) {
      const f = (i + 0.5) / NR, pts = [], T_ = [];
      const Ttot_ = q => (q.T + 273.15) * (1 + 0.2 * q.M * q.M) - 273.15;
      for (let k = 0; k <= 70; k++) { const x = lerp(-0.7, xP1 * 0.9 + M.xE * 0.1, k / 70); const r = x <= M.xE ? lerp(M.plugAt(x), M.wallAt(x), f) : f * plumeR(F, M, x); pts.push([x, r, 0.012]); const u = x <= M.xE ? clamp(x / Math.max(.3, M.xE), 0, 1) : 1; T_.push(tOfC(x <= M.xE ? Ttot_(F.prof(u)) : lerp(15, Ttot_(F.prof(1)), Math.exp(-(x - M.xE) / (3 * D))))); }
      lines.push({ pts, T: T_, seed: i * 0.41 % 1 });
      /* the lower half of the jet too, so the diamonds sit visibly on the jet's axis */
      lines.push({ pts: pts.filter((p, k) => k % 1 === 0 && p[0] > M.xE - 0.02).map(p => [p[0], -p[1], p[2]]), T: T_.filter((t, k) => pts[k][0] > M.xE - 0.02), seed: (i * 0.41 + 0.5) % 1 });
    }
    addRibbons(lines, 0.35 + 0.3 * Math.min(2.5, F.me));
    B.anchors['nozzle.plume'] = [M.xE + Math.min(Lp, 2 * D), 0, 0];
  }
  function buildHandle() {
    if (S.handle) { B.root.remove(S.handle); }
    S.handle = null;
    const M = S.model;
    let pos = null;
    if (S.part === 'nozzle' && M.cdi) pos = [M.xE + 0.01, M.rE + 0.045, 0.02];
    if (S.part === 'inlet' && M.kind > 0) pos = [M.P1[0], M.P1[1] + 0.005, 0.03];
    if (!pos) return;
    const h = new T.Mesh(B.own(new T.TorusGeometry(0.05, 0.012, 10, 40)), mats.handle || (mats.handle = B.own(new T.MeshBasicMaterial({ color: 0xff4f00, toneMapped: false }))));
    const hit = new T.Mesh(B.own(new T.SphereGeometry(0.13, 10, 8)), mats.hit || (mats.hit = B.own(new T.MeshBasicMaterial({ visible: false })))); hit.userData.handle = S.part; h.add(hit);
    h.position.set(pos[0], pos[1], pos[2]); h.renderOrder = 8; h.name = 'handle'; B.root.add(h); S.handle = h;
  }
  B.build = function (design, result, ui) {
    S.part = ui.part === 'nozzle' ? 'nozzle' : 'inlet'; S.field = ['mach', 'pressure'].includes(ui.field) ? ui.field : 'temperature';
    B.poseName = B.poses.includes(ui.pose) ? ui.pose : 'home';
    if (S.part === 'inlet') { buildFan(); buildInlet(); buildInletFx(); } else { buildNozzle(); buildNozzleFx(); }
    buildHandle();
    S.key = keyOf(design);
    B.floorY = S.part === 'inlet' ? -1.55 : -1.45; B.floorW = S.part === 'inlet' ? 6 : 9; B.floorD = 3.2; B.floorX = S.part === 'inlet' ? -1.4 : 2.5;
    B.built = true; B.dirty = false;
  };
  function keyOf(d) { return S.part === 'inlet' ? JSON.stringify(sec(d, 'inlet')) + rowOf(d, 'fan').count + (sec(d, 'arch').bpr > 0.05 ? 'f' : 'c') + G.tierName : JSON.stringify(sec(d, 'nozzle')) + G.tierName; }
  B.onDesign = function (design, paths, ui) {
    const t0 = now();
    const k = keyOf(design);
    if (k !== S.key) { S.key = k; if (S.part === 'inlet') { if (paths.some(p => /^rows\.fan/.test(p))) buildFan(); buildInlet(); } else buildNozzle(); buildHandle(); }
    if (S.part === 'inlet') buildInletFx(); else buildNozzleFx();
    placeFloor(B); S.lastRebuildMs = now() - t0;
    return true;
  };
  B.onResult = function () { if (S.part === 'inlet') buildInletFx(); else buildNozzleFx(); };
  B.onUI = function (ui) {
    const f = ['mach', 'pressure'].includes(ui.field) ? ui.field : 'temperature';
    if (f !== S.field) { S.field = f; B.onResult(); return true; }
    return false;
  };
  B.poses = ['home', 'front'];
  B.pose = function (name, portrait) {
    const M = S.model, pts = meshPts(body, 1200).concat(fan.visible ? meshPts(fan, 300) : []);
    if (S.part === 'inlet') {
      if (M.kind === 0) pts.push([M.xHL - 0.5, M.rHL * 0.8, 0], [M.xHL - 0.5, 0, 0]);
      else pts.push([M.x0 - 0.4, M.y0, 0], [M.x0 - 0.4, M.yC, 0]);
      if (name === 'front') return { az: 68, el: 14, pts, pad: 8 };
      return { az: portrait ? 58 : 14, el: 9, pts, pad: 6 };
    }
    const xP = isFinite(S.plumeEnd) ? S.plumeEnd - 0.1 * M.rE : M.xE + 7 * M.rE;
    pts.push([xP, M.rE * 1.25, 0], [xP, -M.rE * 1.25, 0], [xP, 0, M.rE * 1.25]);
    if (name === 'front') return { az: -64, el: 14, pts, pad: 8 };
    return { az: portrait ? -58 : -14, el: 8, pts, pad: 6 };
  };
  B.tick = function (dt, t) {
    if (S.spillPulse > 0) { S.spillPulse = G.rm ? 0 : Math.max(0, S.spillPulse - dt / 0.7); fx.children.forEach(o => { const u = o.material && o.material.uniforms && o.material.uniforms.uA; if (u) { if (o.userData.a0 == null) o.userData.a0 = u.value; u.value = o.userData.a0 * (1 + 1.2 * Math.sin(Math.PI * (1 - S.spillPulse)) * (S.spillPulse > 0 ? 1 : 0)); } }); }
    if (S.handle) { const hov = G.hover === S.part || (G.drag && G.drag.kind === S.part); S.handle.scale.setScalar(hov ? 1.3 : 1); S.handle.visible = !G.handleHidden; if (S.handle.visible) S.handle.quaternion.copy(G.camera.quaternion); }
    return !G.rm;
  };
  B.handles = () => S.handle && S.handle.visible ? [S.handle] : [];
  B.dragStart = () => S.part === 'nozzle' ? { ar: sec(designNow(), 'nozzle').ar, rE: S.model.rE, rT: S.model.rT } : { ramp1: sec(designNow(), 'inlet').ramp1, P0: S.model.P0, P1: S.model.P1 };
  B.dragValue = function (st, d) {
    if (S.part === 'nozzle') { const rE = Math.max(st.rT, st.rE + d.y); return { path: 'nozzle.ar', value: Math.round(clamp(Math.pow(rE / st.rT, 2), 1, 6) * 50) / 50 }; }
    const P1 = [st.P1[0] + d.x, st.P1[1] + d.y], a = Math.atan2(P1[1] - st.P0[1], P1[0] - st.P0[0]) / DEG;
    return { path: 'inlet.ramp1', value: Math.round(clamp(a, 0, 25) * 2) / 2 };
  };
  B.describe = function () {
    if (S.part === 'nozzle') { const F = S.flow || {}; const w = { underexpanded: 'under-expanded, shock diamonds in the jet', overexpanded: 'over-expanded, the jet pinches', ideal: 'perfectly expanded, a calm straight jet', 'shock-in-divergent': 'a shock stands inside the bell', unchoked: 'not choked, a plain subsonic jet' }[F.regime] || ''; return `${S.model.cdi ? 'Convergent-divergent' : 'Convergent'} nozzle, exit ${S.model.ar.toFixed(2)} times the throat. Jet ${w}.`; }
    const F = S.flow || {}; return `${['Pitot', 'One-ramp', 'Two-ramp'][S.model.kind]} inlet at Mach ${(F.M0 || 0).toFixed(2)}. ${F.M0 > 1 ? 'Shock ' + ({ spill: 'outside, spilling air', throat: 'at the throat', swallowed: 'swallowed' }[F.mode] || '') + '.' : 'No shocks.'}`;
  };
  return B;
}

/* ======================================================================
   11. Combustor bench (DESIGN §4.3): a 90 degree sector cut on the vertical plane (z = 0), kept half at z <= 0
   ====================================================================== */
/* liner model in scene units: mean radius rm, height h, length L = length x h; walls as functions of x */
function combModel(design) {
  const C = sec(design, 'comb'), layout = /can-?ann/.test(C.layout) ? 'can-annular' : /can/.test(C.layout) ? 'can' : 'annular';
  const strat = /rql|rich/.test(C.strategy) ? 'rql' : /lean|premix/.test(C.strategy) ? 'lean' : 'conv';
  const lenH = clamp(C.length, 1.5, 5);
  let N = Math.round(clamp(C.nozzles, 1, 40));
  const single = layout === 'can' && N <= 1;
  const rm = single ? 0 : 0.74, h = single ? 0.62 : layout === 'annular' ? 0.3 : 0.27;
  const L = lenH * h * (single ? 0.75 : 1);
  const hf = u => {
    let f = strat === 'lean' ? lerp(1.1, 1, sstep(0, 0.5, u)) : 1;
    if (strat === 'rql') f *= 1 - 0.3 * Math.exp(-Math.pow((u - 0.36) / 0.11, 2));
    return f * lerp(1, 0.68, sstep(0.62, 1, u));
  };
  const half = x => 0.5 * h * hf(clamp(x / L, 0, 1));
  const ro = x => (single ? 0 : rm) + half(x), ri = x => single ? -half(x) : rm - half(x);
  const xDome = -0.2 * h * (strat === 'lean' ? 1.25 : 1);
  return { C, layout, strat, single, N, rm, h, L, lenH, ro, ri, half, xDome, t: 0.012,
    xPrim: 0.24 * L, xQ: strat === 'rql' ? 0.36 * L : 0.24 * L, xDil: 0.62 * L, rCase: single ? 0.62 * 1.25 : rm + h * 1.05, rInner: single ? 0 : rm - h * 1.0 };
}
function combFlow(design, result) {
  const pr = partRes(result, 'comb'), C = sec(design, 'comb');
  const T3 = fin(+pr.T3, 450), T4 = fin(+pr.T4, fin(+dget(design, 'arch.t4', 1400), 1400) - (fin(+dget(design, 'arch.t4', 1400), 1400) > 1900 ? 273.15 : 0));
  const blown = !!pr.blownOut;
  const Z = Array.isArray(pr.zones) ? pr.zones : [];
  const z = id => { const q = Z.find(o => o && o.id === id); return q && isFinite(+q.T) ? +q.T : NaN; };
  const prim = blown ? T3 : fin(z('front'), clamp(T3 + 1650 * Math.min(1.2, C.primaryAir < 40 ? 1 : 30 / C.primaryAir), T3, 2250));
  const quench = blown ? T3 : fin(z('quench'), lerp(prim, T4, 0.5));
  const dil = blown ? T3 : fin(z('dilution'), lerp(quench, T4, 0.6));
  const exit = blown ? T3 : fin(z('exit'), T4);
  const pf = clamp(fin(+pr.pf, 0.25), 0, 1.2);
  return { T3, T4: exit, prim, quench, dil, exit, blown, pf, ep: pr.exitPattern || null, phiPZ: fin(+pr.phiPZ, 1), linerT: fin(+pr.linerT, 850), split: [clamp(C.primaryAir / 100, 0.1, 0.9), clamp(C.coolAir / 100, 0.05, 0.5)] };
}
/* temperature in the exit plane at (theta deg, r01) from the pattern or synthesised from the pattern factor */
function exitTemp(F, M, thDeg, r01) {
  const ep = F.ep;
  if (ep && ep.T && ep.nTheta > 1 && ep.nR > 1 && ep.T.length >= ep.nTheta * ep.nR) {
    const th = ((thDeg % 360) + 360) % 360 / 360 * ep.nTheta, i0 = Math.floor(th) % ep.nTheta, i1 = (i0 + 1) % ep.nTheta, fi = th - Math.floor(th);
    const rj = clamp(r01, 0, 1) * (ep.nR - 1), j0 = Math.floor(rj), j1 = Math.min(ep.nR - 1, j0 + 1), fj = rj - j0;
    const g = (i, j) => fin(+ep.T[j * ep.nTheta + i], F.T4);
    return lerp(lerp(g(i0, j0), g(i1, j0), fi), lerp(g(i0, j1), g(i1, j1), fi), fj);
  }
  const lobes = Math.max(1, M.N), radial = Math.exp(-Math.pow((r01 - 0.58) / 0.32, 2)), lobe = Math.pow(0.5 + 0.5 * Math.cos(lobes * thDeg * DEG), 2.2);
  return F.T4 + F.pf * (F.T4 - F.T3) * (radial * lobe - 0.32) * 1.4;
}
/* gas temperature on the cut plane, u along the liner (0 dome .. 1 exit), v across (0 inner wall .. 1 outer wall) */
function combGasT(F, M, u, v) {
  if (F.blown) return F.T3 + 40 * Math.exp(-u * 3);
  const uq = M.xQ / M.L, ud = M.xDil / M.L;
  let Tc;
  if (u < uq) Tc = lerp(lerp(F.T3 + 300, F.prim, sstep(0, 0.35, u / uq)), F.prim, sstep(0.3, 1, u / uq));
  else if (u < ud) Tc = lerp(F.prim, F.quench, sstep(uq, ud, u));
  else Tc = lerp(F.quench, F.dil, sstep(ud, 0.85, u)) * (1 - sstep(0.85, 1, u)) + F.exit * sstep(0.85, 1, u);
  /* the flame core sits on the burner axis; the dome corners recirculate cooler gas */
  const dv = Math.abs(v - 0.5) * 2;
  const core = M.strat === 'lean' ? 1 - 0.25 * dv * dv : 1 - 0.55 * Math.pow(dv, 1.6) * (1 - sstep(0.2, 0.8, u));
  let T = F.T3 + (Tc - F.T3) * core;
  /* film-cooling layer on both walls */
  const film = Math.exp(-Math.min(v, 1 - v) / 0.06);
  T = lerp(T, F.T3 + 120, 0.75 * film);
  /* dilution and quench jets: cold tongues from the walls */
  const jet = (uc, w, depth) => Math.exp(-Math.pow((u - uc) / w, 2)) * (sstep(1 - depth, 1, 1 - Math.abs(v - 0.5) * 2) ? 0 : 1) * (1 - sstep(0, depth, Math.min(v, 1 - v)));
  const jd = jet(ud, 0.035, 0.35 * (0.6 + F.split[0])) + (M.strat === 'rql' ? jet(uq, 0.04, 0.48) : M.strat === 'conv' ? 0.5 * jet(M.xPrim / M.L, 0.03, 0.2) : 0);
  T = lerp(T, F.T3, clamp(jd, 0, 1) * 0.8);
  return T;
}
function makeCombBench() {
  const B = benchBase('comb');
  B.poseName = 'section'; B.refitOnChange = true;
  const body = new T.Group(), hw = new T.Group(), fx = new T.Group(), exitG = new T.Group(); B.root.add(body, hw, fx, exitG);
  const S = { model: null, flow: null, key: '', flames: null, ngv: null, handle: null };
  B.S = S;
  const mats = {};
  const clip = [new T.Plane(new T.Vector3(0, 0, -1), 0.0015)];
  const SECT = [-90, 0];
  function caseMat() { return mats.case || (mats.case = B.own(makeMat('casing', { color: new T.Color('#3f454d'), envMapIntensity: .35 }))); }
  function lmat(key, cap) { const k = 'l-' + key + (cap || ''); if (!mats[k]) { mats[k] = B.own(makeMat(key)); mats[k].clippingPlanes = clip; addCap(mats[k], SECTION_HEX); } return mats[k]; }
  function cutMat() { return mats.cut || (mats.cut = B.own(sectionMat(false))); }
  /* where each burner (fuel nozzle / can) sits: phi_i = -i * 360 / N, i = 0 on the cut */
  function burners(M) { if (M.single) return [0]; const out = []; for (let i = 0; i * 360 / M.N <= 90.01; i++) out.push(-i * 360 / M.N); return out; }
  /* wall profile of one liner side, with small louvre steps (film-cooling slots) every ~0.12 */
  function wallLine(M, f, sgn) {
    const pts = [], n = 40, step = 0.13;
    for (let i = 0; i <= n; i++) { const x = M.L * i / n; const lv = 0.004 * (((x / step) % 1) > 0.85 ? 1 : 0); pts.push([x, f(x) + sgn * lv]); }
    return pts;
  }
  /* the liner as (x, r) loops in a local frame where r is the distance from the burner axis (can) or engine axis (annular) */
  function linerLoops(M) {
    const t = M.t, H0 = M.half(0), c0 = M.single ? 0 : M.rm;
    if (M.layout === 'annular') {
      const dome = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI; dome.push([M.xDome * Math.sin(a), c0 + H0 * Math.cos(a)]); }
      const outer = wallLine(M, M.ro, 1).reverse(), inner = wallLine(M, M.ri, -1);
      /* one continuous line: outer wall (aft to front), dome, inner wall (front to aft); then a thickness inward to the gas */
      const line = outer.concat(dome.slice(1, -1), inner);
      const loop = line.concat(line.slice().reverse().map((p, k, arr) => { const a = arr[Math.max(0, k - 1)], b = arr[Math.min(arr.length - 1, k + 1)]; let dx = b[0] - a[0], dr = b[1] - a[1]; const l = Math.hypot(dx, dr) || 1; return [p[0] - dr / l * t, p[1] + dx / l * t]; }));
      return [loop];
    }
    /* can: a tube about its own axis (r from 0), domed front, converging aft */
    const R = x => M.half(x), prof = [];
    for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI / 2; prof.push([M.xDome * Math.cos(a), R(0) * Math.sin(a)]); }
    wallLine(M, R, 1).forEach((p, i) => { if (i) prof.push(p); });
    return [offsetLoop(prof, t, 1)];
  }
  function buildBody() {
    const d = designNow(), M = S.model = combModel(d), segs = G.tier.segs;
    B.clear(body); B.clear(hw);
    const caseCap = '#4d5560';
    /* outer and inner cases with the diffuser in front; the outer case is opened over the top 32 degrees to show the liner */
    const x0 = -0.75 * Math.max(0.3, M.h) - 0.25, x1 = M.L + 0.42;
    const rC = M.rCase, oc = [[x0, rC - 0.02], [x1, rC - 0.02], [x1, rC + 0.025], [x0, rC + 0.025]];
    const CR = M.single ? [-180, -40] : [-90, -30];
    body.add(mesh(B.own(toGeo(revolve(oc, CR[0], CR[1], segs))), [caseMat(), cutMat(caseCap)], 'outer-case'));
    /* flanges at both ends of the outer case */
    [[x0 - 0.02, x0 + 0.03], [x1 - 0.03, x1 + 0.02]].forEach(([a, b]) => body.add(mesh(B.own(toGeo(revolve([[a, rC - 0.02], [b, rC - 0.02], [b, rC + 0.07], [a, rC + 0.07]], CR[0], CR[1], segs))), [caseMat(), cutMat(caseCap)])));
    if (!M.single) {
      const rI = M.rInner, ic = [[x0, rI - 0.03], [x1, rI - 0.03], [x1, rI + 0.01], [x0, rI + 0.01]];
      body.add(mesh(B.own(toGeo(revolve(ic, SECT[0], SECT[1], segs))), [caseMat(), cutMat(caseCap)], 'inner-case'));
      /* pre-diffuser: the compressor-exit channel widening into the dump */
      const xd0 = x0, xd1 = M.xDome - 0.12, hw0 = 0.035, hw1 = 0.075;
      const up = [], lo = []; for (let i = 0; i <= 12; i++) { const t = i / 12, x = lerp(xd0, xd1, t), w = lerp(hw0, hw1, t * t); up.push([x, M.rm + w]); lo.push([x, M.rm - w]); }
      body.add(mesh(B.own(toGeo(revolve(offsetLoop(up, 0.018, 1), SECT[0], SECT[1], segs))), [sharedMat('steel'), cutMat(caseCap)], 'diffuser'));
      body.add(mesh(B.own(toGeo(revolve(offsetLoop(lo, 0.018, -1), SECT[0], SECT[1], segs))), [sharedMat('steel'), cutMat(caseCap)], 'diffuser'));
      /* struts joining the diffuser walls to the cases, at a few angles behind the cut */
      const sg = B.own(new T.BoxGeometry(0.07, 1, 0.01));
      [-30, -60].forEach(ph => { [[M.rm + hw0 + 0.018, rC - 0.02], [rI + 0.01, M.rm - hw0 - 0.018]].forEach(([a, b]) => { const m = new T.Mesh(sg, caseMat()); m.scale.y = b - a; const o = new T.Group(); m.position.set(x0 + 0.18, (a + b) / 2, 0); o.add(m); o.rotation.x = ph * DEG; body.add(o); }); });
    } else {
      /* single can: the case closes at the front in a dome, air comes in from the compressor through a ring of ports */
      const dm = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI / 2; dm.push([x0 - 0.35 * Math.cos(a), rC * Math.sin(a)]); }
      body.add(mesh(B.own(toGeo(revolve(offsetLoop(dm, 0.03, 1), -180, 0, segs))), [caseMat(), cutMat(caseCap)], 'case-dome'));
    }
    /* the liner(s) */
    const lm = makeLiner(M);
    lm.forEach(m => body.add(m));
    /* turbine-entry duct lips behind the exit */
    buildHardware(M);
    buildNGV(M);
    buildHandle(M);
    B.anchors['comb.liner'] = [M.L * 0.5, (M.single ? 0 : M.rm) + M.half(M.L * 0.5), 0];
    B.anchors['comb.front'] = [M.L * 0.12, M.single ? 0 : M.rm, 0];
    B.anchors['comb.primary'] = [M.xPrim, (M.single ? 0 : M.rm) + M.half(M.xPrim), 0];
    B.anchors['comb.dilution'] = [M.xDil, (M.single ? 0 : M.rm) + M.half(M.xDil), 0];
    B.anchors['comb.exit'] = [M.L, M.single ? M.half(M.L) * 0.5 : M.rm, 0];
    B.anchors['comb.nozzle'] = [M.xDome - 0.05, M.single ? 0 : M.rm, 0];
  }
  function makeLiner(M) {
    const segs = G.tier.segs, out = [], linerCap = '#c9963a';
    const loops = linerLoops(M);
    if (M.layout === 'annular') {
      out.push(mesh(B.own(toGeo(revolve(loops[0], SECT[0], SECT[1], segs))), [sharedMat('nickel'), cutMat(linerCap)], 'liner'));
      out.push(...holes(M, burners(M)));
      return out;
    }
    /* cans: the one on the cut is a half tube, the others whole tubes */
    const list = burners(M);
    list.forEach((ph, i) => {
      const cut = i === 0;
      const g = toGeo(revolve(loops[0], cut ? -180 : 0, cut ? 0 : 360, Math.round(segs * 0.6)));
      const m = mesh(B.own(g), [sharedMat('nickel'), cutMat(linerCap)], 'liner');
      const o = new T.Group(); o.add(m);
      placeOnRing(o, M, ph);
      out.push(o);
      if (M.layout === 'can' && !M.single) {
        /* separate cans each have their own case */
        const cr = M.half(0) + 0.07, cl = [[M.xDome - 0.1, cr], [M.L + 0.1, cr], [M.L + 0.1, cr + 0.02], [M.xDome - 0.1, cr + 0.02]];
        const cg = toGeo(revolve(cl, cut ? -180 : 0, cut ? 0 : 360, Math.round(segs * 0.6)));
        const om = new T.Group(); om.add(mesh(B.own(cg), [sharedMat('casing'), cutMat('#4d5560')], 'can-case')); placeOnRing(om, M, ph); out.push(om);
      }
    });
    /* transition ducts: the round cans become the annular turbine entry in the last part (an annular stub) */
    if (!M.single) {
      const xa = M.L - 0.02, xb = M.L + 0.08, ho = M.half(M.L) * 1.05;
      const td = [[xa, M.rm - ho - M.t], [xb, M.rm - ho - M.t], [xb, M.rm - ho], [xa, M.rm - ho]];
      const tu = [[xa, M.rm + ho], [xb, M.rm + ho], [xb, M.rm + ho + M.t], [xa, M.rm + ho + M.t]];
      [td, tu].forEach(l => out.push(mesh(B.own(toGeo(revolve(l, SECT[0], SECT[1], segs))), [sharedMat('nickel'), cutMat(linerCap)], 'transition')));
    }
    out.push(...holes(M, list));
    return out;
  }
  /* rotate a group built about the local X axis out to its place on the burner ring at angle ph (deg) */
  function placeOnRing(o, M, ph) {
    if (M.single) return;
    o.position.set(0, M.rm * Math.cos(ph * DEG), M.rm * Math.sin(ph * DEG));
  }
  /* liner holes as dark instanced plugs through the wall: primary (none when lean premixed), quench jets (RQL), dilution */
  function holes(M, list) {
    const out = [], rows = [];
    if (M.strat === 'rql') rows.push({ x: M.xQ, r: 0.028, n: 3 });
    else if (M.strat !== 'lean') rows.push({ x: M.xPrim, r: 0.018, n: 2 });
    rows.push({ x: M.xDil, r: M.strat === 'lean' ? 0.016 : 0.024, n: 2 });
    const geo = B.own(new T.CylinderGeometry(1, 1, 1, 14, 1, false));
    const rimGeo = B.own(new T.TorusGeometry(1, 0.22, 6, 18));
    const mat = sharedMat('hole');
    const xf = [];
    const m4 = new T.Matrix4(), q = new T.Quaternion(), sc = new T.Vector3(), pv = new T.Vector3(), up = new T.Vector3(0, 1, 0);
    const add = (p, nrm, r, len) => { q.setFromUnitVectors(up, nrm); sc.set(r, len, r); m4.compose(pv.set(p[0], p[1], p[2]), q, sc); xf.push(m4.clone()); };
    if (M.layout === 'annular') {
      const pitch = 360 / M.N;
      rows.forEach(rw => {
        const k = rw.n; // holes per burner pitch on each wall
        for (let ph = -0.5 * pitch / k; ph > -90; ph -= pitch / k) {
          const c = Math.cos(ph * DEG), s = Math.sin(ph * DEG);
          [[M.ro(rw.x), 1], [M.ri(rw.x), -1]].forEach(([r, sg]) => add([rw.x, r * c, r * s], new T.Vector3(0, c * sg, s * sg), rw.r, 0.05));
        }
      });
    } else {
      list.forEach((ph, i) => {
        const cy = M.single ? 0 : M.rm * Math.cos(ph * DEG), cz = M.single ? 0 : M.rm * Math.sin(ph * DEG);
        rows.forEach(rw => {
          const nAround = M.single ? 12 : 8, R = M.half(rw.x);
          for (let k = 0; k < nAround; k++) {
            const a = (k + 0.5) / nAround * TAU; const ny = Math.cos(a), nz = Math.sin(a);
            if (i === 0 && nz > -0.05) continue;            // the cut half is gone
            add([rw.x, cy + R * ny, cz + R * nz], new T.Vector3(0, ny, nz), rw.r * (M.single ? 1.6 : 1), 0.05);
          }
        });
      });
    }
    if (!xf.length) return out;
    const im = new T.InstancedMesh(geo, mat, xf.length); xf.forEach((m, i) => im.setMatrixAt(i, m)); im.name = 'holes'; out.push(im);
    /* a thin bright rim round each hole (the plunged lip catches the light) */
    const rim = new T.InstancedMesh(rimGeo, sharedMat('bolt'), xf.length);
    const rq = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), Math.PI / 2), tmp = new T.Matrix4();
    xf.forEach((m, i) => { const p = new T.Vector3(), qq = new T.Quaternion(), s = new T.Vector3(); m.decompose(p, qq, s); qq.multiply(rq); s.set(s.x, s.x, s.x); tmp.compose(p, qq, s); rim.setMatrixAt(i, tmp); });
    rim.name = 'hole-rims'; out.push(rim);
    return out;
  }
  /* fuel nozzles (stems from the outer case) and swirlers in the dome; lean premixed gets a bigger double swirler */
  function buildHardware(M) {
    const list = burners(M), xs = M.xDome;
    const dbl = M.strat === 'lean', sw = (M.single ? 0.2 : 0.07) * (dbl ? 1.35 : 1);
    /* the swirler: a short ring of vanes, as a ribbed cylinder */
    const swG = B.own(new T.CylinderGeometry(sw, sw * 0.86, 0.06, 18, 1, true)); swG.rotateZ(-Math.PI / 2);
    const swIn = B.own(new T.CylinderGeometry(sw * 0.55, sw * 0.5, 0.07, 14, 1, true)); swIn.rotateZ(-Math.PI / 2);
    const vaneG = B.own(new T.BoxGeometry(0.05, sw * 0.42, 0.006));
    const tipG = B.own(new T.SphereGeometry(sw * 0.32, 14, 10)); tipG.scale(1.4, 1, 1);
    const stemR = M.single ? 0.035 : 0.02;
    const mS = lmat('steel', '#6d7680'), mB = lmat('polished', '#6d7680');
    list.forEach((ph, i) => {
      const g = new T.Group();
      const ring = new T.Mesh(swG, mS); ring.position.x = xs + 0.01; g.add(ring);
      if (dbl) { const r2 = new T.Mesh(swIn, mS); r2.position.x = xs + 0.005; g.add(r2); }
      const nv = 10; for (let k = 0; k < nv; k++) { const v = new T.Mesh(vaneG, mS); const a = k / nv * TAU; v.position.set(xs + 0.01, Math.cos(a) * sw * 0.72, Math.sin(a) * sw * 0.72); v.rotation.x = a; v.rotation.y = 0.5; g.add(v); }
      const tip = new T.Mesh(tipG, mB); tip.position.x = xs - 0.02; g.add(tip);
      /* stem out to the case */
      const top = (M.single ? M.rCase : M.rCase - M.rm) + 0.02, stem = new T.Mesh(B.own(new T.CylinderGeometry(stemR, stemR, top, 10)), mS);
      stem.position.set(xs - 0.07, top / 2, 0); g.add(stem);
      const arm = new T.Mesh(B.own(new T.CylinderGeometry(stemR, stemR, 0.06, 10)), mS); arm.rotation.z = Math.PI / 2; arm.position.set(xs - 0.045, 0, 0); g.add(arm);
      const feed = new T.Mesh(B.own(new T.CylinderGeometry(stemR * 1.6, stemR * 1.6, 0.06, 10)), mB); feed.position.set(xs - 0.07, top + 0.03, 0); g.add(feed);
      if (M.single) { g.rotation.x = 0; } else { g.position.set(0, M.rm * Math.cos(ph * DEG), M.rm * Math.sin(ph * DEG)); g.rotation.x = ph * DEG; }
      g.traverse(o => { if (o.isMesh) o.name = 'burner'; });
      hw.add(g);
    });
  }
  /* first nozzle guide vane ring, glowing unevenly with the exit pattern */
  function buildNGV(M) {
    const n = M.single ? 0 : Math.max(8, Math.round(M.N * 2.2)), pitch = 360 / Math.max(1, n);
    S.ngv = null; if (!n) return;
    const af = aerofoil(-35, -55, 0.16, 8, 0.55), poly = af.up.concat(af.lo.slice(1, -1).reverse()).map(p => [p[0] * 0.12, p[1] * 0.12]);
    const hgt = M.half(M.L) * 2 * 1.04;
    const g = toGeo(extrude(poly, -hgt / 2, hgt / 2, { cutZ1: false }));
    g.rotateX(-Math.PI / 2);    // vane span along +Y
    const list = []; for (let ph = -0.5 * pitch; ph > -90; ph -= pitch) list.push(ph);
    if (!mats.ngv) mats.ngv = B.own(instEmissiveMat('nickel', '#ff6a1a', 1.4));
    const im = new T.InstancedMesh(B.own(g), mats.ngv, list.length);
    const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler();
    list.forEach((ph, i) => { e.set(ph * DEG, 0, 0); q.setFromEuler(e); const p = new T.Vector3(M.L + 0.14, M.rm * Math.cos(ph * DEG), M.rm * Math.sin(ph * DEG)); m4.compose(p, q, new T.Vector3(1, 1, 1)); im.setMatrixAt(i, m4); im.setColorAt(i, new T.Color(0, 0, 0)); });
    im.name = 'ngv'; im.userData.phis = list; hw.add(im); S.ngv = im;
    /* platforms: thin rings at hub and tip of the vanes */
    const xa = M.L + 0.07, xb = M.L + 0.22, rl = M.rm - hgt / 2, ru = M.rm + hgt / 2;
    [[[xa, rl - 0.02], [xb, rl - 0.02], [xb, rl], [xa, rl]], [[xa, ru], [xb, ru], [xb, ru + 0.02], [xa, ru + 0.02]]].forEach(l => hw.add(mesh(B.own(toGeo(revolve(l, SECT[0], SECT[1], G.tier.segs))), [sharedMat('nickel'), cutMat('#c9963a')], 'ngv-platform')));
  }
  function fieldTex() { if (!mats.ftex) { mats.ftex = B.own(canvasTex(256, 64, () => { })); mats.ftex.minFilter = T.LinearFilter; } return mats.ftex; }
  function exitTex() { if (!mats.etex) { mats.etex = B.own(canvasTex(128, 32, () => { })); mats.etex.minFilter = T.LinearFilter; } return mats.etex; }
  /* gas temperature on the cut plane, u along the liner (0 dome .. 1 exit), v across (0 inner wall .. 1 outer wall) */
  const gasT = combGasT;

  function buildFx() {
    const M = S.model, F = S.flow = combFlow(designNow(), resultNow());
    B.clear(fx); B.clear(exitG);
    const cy = M.single ? 0 : M.rm;
    /* zone field on the cut plane, inside the liner */
    const n = 48, xs = [], lo = [], hi = [];
    for (let i = 0; i <= n; i++) { const x = lerp(0, M.L, i / n); xs.push(x); lo.push(cy + (M.single ? -M.half(x) : M.ri(x) - cy) + M.t); hi.push(cy + M.half(x) - M.t); }
    const tex = fieldTex();
    paintField(tex, (u, v, o) => tempRGB(gasT(F, M, u, v), o), { alpha: 0.82, inner: true });
    fx.add(mesh(B.own(toGeo(fieldStrip(xs, lo, hi, (x, r) => [x, r, 0.004], 10))), B.own(new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false })), 'zones'));
    /* the dome region in front of x = 0, as a short strip */
    const dxs = [], dlo = [], dhi = []; for (let i = 0; i <= 8; i++) { const x = lerp(M.xDome * 0.9, 0, i / 8), f = Math.sin(Math.acos(clamp(x / (M.xDome || -1e-3), -1, 1))); dxs.push(x); dlo.push(cy - M.half(0) * f + M.t); dhi.push(cy + M.half(0) * f - M.t); }
    const dt = canvasTex(32, 32, (x, w, h) => { const c = tempRGB(F.blown ? F.T3 : lerp(F.T3, F.prim, 0.45)); x.fillStyle = css(c); x.globalAlpha = 0.7; x.fillRect(0, 0, w, h); });
    B.own(dt); fx.add(mesh(B.own(toGeo(fieldStrip(dxs, dlo, dhi, (x, r) => [x, r, 0.004], 4))), B.own(new T.MeshBasicMaterial({ map: dt, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false })), 'dome-zone'));
    /* flames behind each burner (house §4.11): length and brightness from the primary temperature */
    const list = burners(M), hot = clamp((F.prim - 900) / 1300, 0, 1);
    if (!F.blown) {
      const fl = M.L * (0.35 + 0.3 * hot) * (M.strat === 'lean' ? 0.75 : 1), fr = (M.single ? M.half(0) * 0.55 : M.half(0) * 0.62) * (M.strat === 'lean' ? 1.15 : 1);
      const prof = []; for (let i = 0; i <= 18; i++) { const t = i / 18; prof.push([M.xDome * 0.4 + t * fl, fr * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.25 + 0.05)), 0.8) * (0.35 + 0.65 * Math.min(1, t * 3))]); }
      const col = css(tempRGB(clamp(F.prim - 250, 1000, 1700))), A = 0.3 + 0.25 * hot;
      const fm = B.own(glowMat(col, A, { core: '#ffd9a0', pow: 1.3, flicker: 0.8, time: G.U.time, side: T.DoubleSide }));
      const half = new T.Mesh(B.own(lathe(prof, 32, -180, 0, i => Math.pow(1 - i / 18, 0.7))), fm);
      const full = lathe(prof, 32, 0, 360, i => Math.pow(1 - i / 18, 0.7)); B.own(full);
      list.forEach((ph, i) => {
        const m = i === 0 ? half : new T.Mesh(full, fm);
        if (!M.single) { m.position.set(0, M.rm * Math.cos(ph * DEG), M.rm * Math.sin(ph * DEG)); }
        m.renderOrder = 6; fx.add(m);
      });
    }
    /* air split: ribbons from the diffuser into the dome, the primary or quench holes and the dilution holes */
    const lines = [], T3t = tOfC(F.T3);
    const add = (pts, Ts, seed) => lines.push({ pts: pts.map(p => [p[0], p[1], 0.012]), T: Ts, seed });
    if (!M.single) {
      const x0 = -0.75 * Math.max(0.3, M.h) - 0.2, xd = M.xDome - 0.12;
      const shares = [Math.max(0.08, F.split[0] * 0.5), Math.max(0.08, F.split[0] * 0.5), Math.max(0.1, 1 - F.split[0] - F.split[1]), F.split[1]];
      const nOf = s => Math.max(1, Math.round(s * 9));
      /* dome air through the swirler: straight in and then hot */
      for (let k = 0; k < nOf(shares[0]); k++) { const off = (k - (nOf(shares[0]) - 1) / 2) * 0.012; const pts = [], Ts = []; for (let i = 0; i <= 40; i++) { const t = i / 40, x = lerp(x0, M.L * 0.45, t); pts.push([x, M.rm + off * (1 + 3 * sstep(0.55, 1, t))]); Ts.push(x < 0.03 ? T3t : tOfC(gasT(F, M, clamp(x / M.L, 0, 1), 0.5))); } add(pts, Ts, k * 0.37 % 1); }
      /* annulus air: outer and inner, turning in at the holes */
      [[1, M.ro], [-1, M.ri]].forEach(([sg, f]) => {
        const targets = [{ x: M.strat === 'rql' ? M.xQ : M.xPrim, n: M.strat === 'lean' ? 0 : nOf(shares[1] * 0.5) }, { x: M.xDil, n: nOf(shares[2] * 0.5) }];
        targets.forEach((tg, ti) => {
          for (let k = 0; k < tg.n; k++) {
            const pts = [], Ts = [], gap = 0.03 + 0.012 * k;
            for (let i = 0; i <= 44; i++) {
              const t = i / 44, x = lerp(x0, tg.x, Math.min(1, t * 1.15));
              let r;
              if (x < xd) r = M.rm + sg * lerp(0.01, 0.06, (x - x0) / (xd - x0));
              else { const wall = f(Math.max(0, x)), far = sg > 0 ? M.rCase - 0.02 : M.rInner + 0.01; r = wall + (far - wall) * (0.3 + 0.12 * k) * (1 - sstep(tg.x - 0.14, tg.x, x)); }
              let pT = T3t;
              if (t > 0.87) { const dep = (t - 0.87) / 0.13; r = f(tg.x) - sg * dep * M.h * (0.18 + 0.12 * ti); pT = lerp(T3t, tOfC(gasT(F, M, tg.x / M.L, 0.5)), dep * 0.6); }
              pts.push([x + (t > 0.87 ? 0.01 * (t - 0.87) : 0), r]); Ts.push(pT);
            }
            add(pts, Ts, (k * 0.29 + ti * 0.5) % 1);
          }
        });
      });
      /* hot gas leaving through the exit into the vanes */
      for (let k = 0; k < 3; k++) { const v = 0.25 + 0.25 * k, pts = [], Ts = []; for (let i = 0; i <= 30; i++) { const t = i / 30, x = lerp(M.L * 0.55, M.L + 0.3, t), xx = Math.min(x, M.L); pts.push([x, M.ri(xx) + (M.ro(xx) - M.ri(xx)) * v]); Ts.push(tOfC(F.blown ? F.T3 : gasT(F, M, clamp(x / M.L, 0, 1), v))); } add(pts, Ts, k * 0.33); }
    }
    if (lines.length) {
      if (!mats.rib) mats.rib = B.own(ribbonMat(G.U));
      mats.rib.uniforms.uSpeed.value = 0.4; mats.rib.uniforms.uW.value = G.tierName === 'low' ? 0.011 : 0.009; mats.rib.uniforms.uRep.value = 3; mats.rib.uniforms.uAlpha.value = 0.6;
      const m = new T.Mesh(B.own(ribbonGeo(lines)), mats.rib); m.frustumCulled = false; m.renderOrder = 5; fx.add(m);
    }
    /* exit plane: an annular sector textured from the exit pattern */
    if (!M.single) {
      const et = exitTex(), c = et.userData.canvas, x = et.userData.ctx;
      if (x) {
        const img = x.createImageData(c.width, c.height), dd = img.data, tmp = [0, 0, 0];
        for (let i = 0; i < c.width; i++) for (let j = 0; j < c.height; j++) {
          const th = lerp(-90, 0, i / (c.width - 1)), r01 = j / (c.height - 1), cc = tempRGB(exitTemp(F, M, th, r01), tmp), k = (j * c.width + i) * 4;
          dd[k] = cc[0] * 255; dd[k + 1] = cc[1] * 255; dd[k + 2] = cc[2] * 255; dd[k + 3] = 235;
        }
        x.putImageData(img, 0, 0); et.needsUpdate = true;
      }
      const ri = M.ri(M.L), ro = M.ro(M.L), ns = 48, pos = [], uv = [], idx = [];
      for (let i = 0; i <= ns; i++) for (let j = 0; j <= 6; j++) { const ph = lerp(-90, 0, i / ns) * DEG, r = lerp(ri, ro, j / 6); pos.push(M.L + 0.004, r * Math.cos(ph), r * Math.sin(ph)); uv.push(i / ns, j / 6); }
      for (let i = 0; i < ns; i++) for (let j = 0; j < 6; j++) { const a = i * 7 + j, b = a + 1, cc = a + 7, d = cc + 1; idx.push(a, b, cc, b, d, cc); }
      const eg = new T.BufferGeometry(); eg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); eg.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); eg.setIndex(idx); eg.computeBoundingSphere();
      const em = B.own(new T.MeshBasicMaterial({ map: et, side: T.DoubleSide, toneMapped: false, transparent: true, opacity: B.poseName === 'exit' ? 1 : 0.85 }));
      const ex = new T.Mesh(B.own(eg), em); ex.name = 'exit-plane'; exitG.add(ex);
      /* the vane ring glows with the gas that hits it */
      if (S.ngv) {
        const im = S.ngv, col = new T.Color();
        im.userData.phis.forEach((ph, i) => { const Tv = exitTemp(F, M, ph, 0.58), k = clamp((Tv - 1000) / 700, 0, 1); const c = tempRGB(Tv); col.setRGB(c[0] * k * k, c[1] * k * k, c[2] * k * k); im.setColorAt(i, col); });
        if (im.instanceColor) im.instanceColor.needsUpdate = true;
      }
    }
    B.anchors['comb.flame'] = [M.L * 0.2, cy, 0];
  }
  function buildHandle(M) {
    if (S.handle) { B.root.remove(S.handle); }
    const h = new T.Mesh(B.own(new T.TorusGeometry(0.045, 0.011, 10, 40)), mats.handle || (mats.handle = B.own(new T.MeshBasicMaterial({ color: 0xff4f00, toneMapped: false }))));
    const hit = new T.Mesh(B.own(new T.SphereGeometry(0.12, 10, 8)), mats.hit || (mats.hit = B.own(new T.MeshBasicMaterial({ visible: false })))); hit.userData.handle = 'comb'; h.add(hit);
    const p = [M.L, (M.single ? 0 : M.rm) + M.half(M.L) + 0.05, 0.03];
    h.position.set(p[0], p[1], p[2]); h.renderOrder = 8; h.name = 'handle'; B.root.add(h); S.handle = h;
    B.anchors['comb.handle'] = p;
  }
  B.build = function (design, result, ui) {
    B.poseName = B.poses.includes(ui.pose) ? ui.pose : 'section';
    buildBody(); buildFx();
    S.key = keyOf(design);
    const M = S.model;
    B.floorY = M.single ? -M.rCase - 0.25 : -0.25; B.floorW = 4; B.floorD = 3; B.floorX = M.L * 0.4;
    B.built = true; B.dirty = false;
  };
  function keyOf(d) { const C = sec(d, 'comb'); return [C.layout, C.strategy, C.length, C.nozzles, G.tierName].join('|'); }
  B.onDesign = function (design) {
    const t0 = now(), k = keyOf(design);
    if (k !== S.key) { S.key = k; buildBody(); }
    buildFx(); placeFloor(B); S.lastRebuildMs = now() - t0;
    return true;
  };
  B.onResult = function () { buildFx(); };
  B.onUI = function () { return false; };
  B.poses = ['section', 'exit'];
  B.onPose = function (name) { exitG.traverse(o => { if (o.material && o.name === 'exit-plane') o.material.opacity = name === 'exit' ? 1 : 0.85; }); };
  B.pose = function (name, portrait) {
    const M = S.model, pts = meshPts(body, 1400).concat(meshPts(hw, 300));
    if (name === 'exit') { const p2 = M.single ? pts : pts.filter(p => p[0] > M.L * 0.3 - 0.3); return { az: portrait ? -60 : -72, el: 6, pts: p2.length > 20 ? p2 : pts, pad: 8 }; }
    return { az: portrait ? -40 : -8, el: 14, pts, pad: 6 };
  };
  B.tick = function (dt) {
    if (S.handle) { const hov = G.hover === 'comb' || (G.drag && G.drag.kind === 'comb'); S.handle.scale.setScalar((hov ? 1.3 : 1) * (1 + 0.35 * (G.handlePulse || 0) * Math.sin((G.handlePulse || 0) * 9))); S.handle.visible = !G.handleHidden && B.poseName === 'section'; if (S.handle.visible) S.handle.quaternion.copy(G.camera.quaternion); }
    return !G.rm && !(S.flow && S.flow.blown);
  };
  B.handles = () => S.handle && S.handle.visible ? [S.handle] : [];
  B.dragStart = () => ({ lenH: S.model.lenH, h: S.model.h * (S.model.single ? 0.75 : 1) });
  B.dragValue = (st, d) => ({ path: 'comb.length', value: Math.round(clamp(st.lenH + d.x / st.h, 1.5, 5) * 10) / 10 });
  B.describe = function () {
    const M = S.model, F = S.flow || {};
    const lay = { annular: 'Annular combustor', 'can-annular': 'Can-annular combustor', can: M && M.single ? 'Single can combustor' : 'Can combustor' }[M ? M.layout : 'annular'];
    return `${lay}, ${M ? M.N : ''} fuel nozzles, ${({ conv: 'conventional', rql: 'rich-quench-lean', lean: 'lean premixed' })[M ? M.strat : 'conv']} burning. ${F.blown ? 'The flame is out.' : `Front zone about ${Math.round(F.prim)} °C, exit about ${Math.round(F.exit)} °C.`}`;
  };
  return B;
}

/* ======================================================================
   12. Engine bench (DESIGN §4.4): the whole engine from parametric blocks along X, house wedge cut
   ====================================================================== */
/* Pure layout (no THREE): blocks, gas-path lines, rows, casings. Used by the 3D bench, the flat view and selfTest.
   Units: fan tip radius = 1 (turbojets: compressor tip = 0.8). Monotonic and believable, not exact (DESIGN §4.4). */
function engineLayout(design) {
  const A = sec(design, 'arch'), S = A.stages, N = sec(design, 'nozzle'), Cb = sec(design, 'comb'), I = sec(design, 'inlet');
  const bpr = clamp(A.bpr, 0, 20), hasFan = bpr >= 0.05, sp = Math.round(clamp(A.spools, 1, 3));
  const geared = !!(A.geared === true || A.geared === 'true') && hasFan && sp >= 2;
  const fpr = hasFan ? clamp(A.fpr, 1.1, 4) : 1, opr = clamp(A.opr, 2, 80);
  const mixed = hasFan && String(A.exhaust) === 'mixed', ab = !!(A.afterburner === true || A.afterburner === 'true');
  const centrif = String(A.hpcType) === 'centrifugal';
  const fanRow = rowOf(design, 'fan');
  const rCore = hasFan ? clamp(1.1 / Math.sqrt(1 + bpr) + 0.1, 0.32, 0.86) : 0.8;
  const blocks = [], rows = [], hub = [], tip = [], ducts = [];
  const push = (x, rh, rt) => { hub.push([x, rh]); tip.push([x, rt]); };
  const blk = (id, x0, x1, rIn, rOut, spool, extra) => { const b = Object.assign({ id, x0, x1, rIn, rOut, spool }, extra || {}); blocks.push(b); return b; };
  let x = 0;
  /* inlet */
  const inletLen = hasFan ? 0.62 : 0.9 * rCore, ramp = inletKind(I.type) > 0;
  /* fan */
  let fanHub = Math.min(clamp(fanRow.hubTip, 0.22, 0.6), rCore * 0.72), fanLen = 0;
  if (hasFan) {
    const spec = bladeSpec(fanRow, 'fan');
    let mn = 1e9, mx = -1e9; for (let s = 0; s <= 1; s += 0.25) { const p = spec.at(s), c = p.chord * Math.cos(p.chordAngle * DEG); mn = Math.min(mn, p.da - c / 2); mx = Math.max(mx, p.da + c / 2); }
    fanLen = clamp(mx - mn, 0.12, 0.6);
    blk('inlet', -inletLen, 0, 0, 1.12, null);
    rows.push({ kind: 'fan', spool: geared ? 'fan' : 'LP', x0: 0, x1: fanLen, rh: fanHub, rt: 1, block: 'fan', xc: -mn });
    push(-0.3, 0, 0.98); push(0, fanHub * 0.92, 1); push(fanLen, fanHub, 1);
    x = fanLen;
  } else {
    blk('inlet', -inletLen, 0, 0, rCore * 1.12, null);
  }
  /* splitter, fan exit guide vanes, gearbox */
  const core0 = { rt: rCore, rh: hasFan ? Math.min(Math.max(fanHub * 1.02, rCore * 0.56), rCore * 0.76) : rCore * 0.42 };
  let xS = x, ogv = null, gear = null;
  if (hasFan) {
    xS = x + 0.12;
    ogv = { x0: xS + 0.1, x1: xS + 0.1 + clamp(0.16 + 0.03 * Math.sqrt(bpr), 0.16, 0.3) };
    push(xS, core0.rh, core0.rt);
    if (geared) { gear = { x0: x + 0.04, x1: x + 0.04 + 0.3, r0: 0.06, r1: core0.rh * 0.86 }; }
    x = xS + (geared ? 0.3 : 0.06);
  } else { push(0, core0.rh, core0.rt); }
  const fanBlock = hasFan ? blk('fan', -0.05, ogv.x1, 0, 1.05, geared ? 'fan' : 'LP') : null;
  if (gear) blk('gearbox', gear.x0, gear.x1, 0, gear.r1, 'LP', { gear });
  /* compressors: area falls with pressure; stage length from the annulus height */
  const prCore = opr / fpr;
  const comps = [];
  if (sp === 1) comps.push({ id: 'hpc', n: Math.max(1, S.hpc), pr: prCore, spool: 'HP' });
  else if (sp === 2) { const nl = hasFan ? S.lpc : Math.max(1, S.lpc); const prl = nl > 0 ? Math.min(Math.pow(prCore, 0.32), 1 + 0.32 * nl) : 1; if (nl > 0) comps.push({ id: 'lpc', n: nl, pr: prl, spool: 'LP' }); comps.push({ id: 'hpc', n: Math.max(1, S.hpc), pr: prCore / prl, spool: 'HP' }); }
  else { const ni = Math.max(1, S.ipc), pri = Math.pow(prCore, 0.42); comps.push({ id: 'ipc', n: ni, pr: pri, spool: 'IP' }); comps.push({ id: 'hpc', n: Math.max(1, S.hpc), pr: prCore / pri, spool: 'HP' }); }
  let rm = (core0.rh + core0.rt) / 2, h = core0.rt - core0.rh;
  comps.forEach((c, ci) => {
    if (ci > 0 || (hasFan && c.id === 'hpc')) {
      /* swan-neck duct down to a smaller mean radius */
      const L = 0.22 * rCore + 0.04, rm2 = ci > 0 ? rm * 0.8 : rm * (c.id === 'hpc' && hasFan ? 0.84 : 1);
      for (let i = 1; i <= 4; i++) { const t = i / 4, r = lerp(rm, rm2, sstep(0, 1, t)); push(x + L * t, r - h / 2, r + h / 2); }
      x += L; rm = rm2;
    }
    const x0 = x, prs = Math.pow(Math.max(1.0001, c.pr), 1 / c.n), cen = centrif && c.id === 'hpc';
    const nAx = cen ? c.n - 1 : c.n;
    for (let s = 0; s < nAx; s++) {
      const h1 = h * Math.pow(prs, -0.72), Ls = 0.5 * h + 0.06, xr = x + 0.02, lr = Ls * 0.42, xs = xr + lr + 0.02 * Ls / 0.3, ls = Ls * 0.36;
      rows.push({ kind: 'rotor', part: 'comp', spool: c.spool, x0: xr, x1: xr + lr, rh: rm - h / 2, rt: rm + h / 2, block: c.id });
      const hm = (h + h1) / 2; rows.push({ kind: 'stator', part: 'comp', spool: null, x0: xs, x1: xs + ls, rh: rm - hm / 2, rt: rm + hm / 2, block: c.id });
      x += Ls; h = h1; push(x, rm - h / 2, rm + h / 2);
    }
    let imp = null;
    if (cen) {
      /* the last stage is an impeller: axial in, radial out, then a radial diffuser */
      const rOut = rm + 0.42 * rCore + h, Li = 0.32 * rCore + 0.1;
      /* a turbojet's lone impeller is double-sided (the 1940s layout): air enters both faces, the tip sits mid-way */
      const dbl = !hasFan;
      imp = { x0: x + 0.02, x1: x + Li, rIn: rm - h / 2, rTipIn: rm + h / 2, rOut, b2: Math.max(0.025, h * 0.45), double: dbl };
      rows.push({ kind: 'impeller', part: 'comp', spool: c.spool, x0: imp.x0, x1: dbl ? imp.x1 + Li : imp.x1, rh: imp.rIn, rt: imp.rTipIn, block: c.id, imp });
      if (dbl) { push(imp.x1 - 0.02, imp.rIn, rOut + 0.07); push(imp.x1 + 0.05, imp.rIn, rOut + 0.07); x += 2 * Li + 0.04; push(x, imp.rIn, rOut * 0.86); }
      else x += Li;
      rm = rOut * (dbl ? 0.8 : 0.9); h = Math.max(0.05, h * 1.2);
    }
    blk(c.id, x0 - 0.01, x + 0.01, 0, (cen && imp ? imp.rOut + 0.08 : rm + h / 2 + 0.06), c.spool, { n: c.n, imp });
    c.x0 = x0; c.x1 = x;
  });
  /* combustor */
  const hc = centrif && !hasFan ? 0.3 : Math.max(0.12, Math.min(0.5, 2.6 * h + 0.05)), Lc = clamp(Cb.length, 1.5, 5) * hc * 0.85, gapD = 0.35 * hc;
  const rmc = centrif ? rm : rm * 1.04 + 0.02;
  const xc0 = x + gapD;
  /* the gas path through the combustor region is the liner's mean line; the case walls are drawn separately */
  const cw = 0.72 * hc;
  push(x + gapD * 0.6, rmc - cw, rmc + cw); push(xc0 + Lc * 0.8, rmc - cw, rmc + cw);
  const comb = { x0: xc0, x1: xc0 + Lc, rm: rmc, h: hc, layout: Cb.layout, n: Math.round(clamp(Cb.nozzles, 1, 40)), strat: Cb.strategy };
  blk('comb', x, xc0 + Lc + 0.02, 0, rmc + hc * 0.72 + 0.08, null, { comb });
  x = xc0 + Lc;
  /* turbines: HPT, IPT, LPT */
  let rmt = rmc * 0.98, ht = hc * 0.62;
  if (centrif && !hasFan) {
    /* the cans sit out at the impeller's radius; the single turbine wheel is much smaller: a transition duct turns in */
    const rm2 = Math.max(core0.rt * 0.95, rmc * 0.6), h2 = Math.max(0.2, hc * 0.9), Lt = 0.35;
    for (let i = 1; i <= 4; i++) { const t = i / 4, r = lerp(rmc, rm2, sstep(0, 1, t)), hh = lerp(hc * 0.62, h2, t); push(x + Lt * t, r - hh / 2, r + hh / 2); }
    x += Lt; rmt = rm2; ht = h2;
  }
  push(x, rmt - ht / 2, rmt + ht / 2);
  const turbs = [{ id: 'hpt', n: Math.max(1, S.hpt), spool: 'HP' }];
  if (sp === 3) turbs.push({ id: 'ipt', n: Math.max(1, S.ipt), spool: 'IP' });
  if (sp >= 2) turbs.push({ id: 'lpt', n: Math.max(hasFan ? 1 : 1, S.lpt || (sp >= 2 ? 1 : 0)), spool: 'LP' });
  turbs.forEach((tb, ti) => {
    if (ti > 0) {
      const rm2 = tb.id === 'lpt' ? (hasFan ? Math.max(rmt * 1.12, rCore * 0.74) : rmt * 1.06) : rmt * 1.06, L = 0.16 * rCore + 0.06, h2 = ht * 1.18;
      for (let i = 1; i <= 4; i++) { const t = i / 4, r = lerp(rmt, rm2, sstep(0, 1, t)), hh = lerp(ht, h2, t); push(x + L * t, r - hh / 2, r + hh / 2); }
      x += L; rmt = rm2; ht = h2;
    }
    const x0 = x, grow = tb.id === 'lpt' ? 1.13 : 1.2;
    for (let s = 0; s < tb.n; s++) {
      const Ls = 0.55 * ht + 0.05, xn = x + 0.015, ln = Ls * 0.4, xr = xn + ln + 0.015, lr = Ls * 0.4, h1 = ht * grow;
      rows.push({ kind: 'stator', part: 'turb', spool: null, x0: xn, x1: xn + ln, rh: rmt - ht / 2, rt: rmt + ht / 2, block: tb.id });
      const hm = (ht + h1) / 2; rows.push({ kind: 'rotor', part: 'turb', spool: tb.spool, x0: xr, x1: xr + lr, rh: rmt - hm / 2, rt: rmt + hm / 2, block: tb.id });
      x += Ls; ht = h1; push(x, rmt - ht / 2, rmt + ht / 2);
    }
    blk(tb.id, x0 - 0.01, x + 0.01, 0, rmt + ht / 2 + 0.07, tb.spool, { n: tb.n });
  });
  const xTurbEnd = x, tipEnd = rmt + ht / 2, hubEnd = rmt - ht / 2;
  /* exhaust: mixer, afterburner, nozzle */
  let mixer = null, abT = null, noz;
  if (mixed) { mixer = { x0: x + 0.02, x1: x + 0.36 * rCore + 0.1, r: tipEnd + 0.02, lobes: 12 }; blk('mixer', mixer.x0 - 0.02, mixer.x1, 0, tipEnd + 0.15, null, { mixer }); }
  const cdi = isCdi(N.type), ar = cdi ? clamp(N.ar, 1, 6) : 1;
  if (ab) {
    const x0 = mixer ? mixer.x1 : x + 0.05, r = Math.max(tipEnd * 1.05, mixed ? tipEnd + 0.12 : tipEnd), L = 1.25 * r + 0.4;
    abT = { x0, x1: x0 + L, r };
    blk('afterburner', x0, x0 + L, 0, r + 0.06, null, { ab: abT });
  }
  /* nozzle: throat from the flow path, exit from the area ratio */
  {
    const x0 = abT ? abT.x1 : mixer ? mixer.x1 : xTurbEnd;
    const rIn = abT ? abT.r : mixer ? mixer.r + 0.06 : tipEnd;
    const plug = !abT && !mixed && hasFan && !cdi;
    const rT = abT ? rIn * 0.78 : plug ? Math.sqrt(Math.max(0.01, rIn * rIn - hubEnd * hubEnd) * 0.72 + (hubEnd * 0.55) ** 2) : rIn * (cdi ? 0.72 : 0.8);
    /* a plain jet pipe behind a turbojet's turbine (no afterburner): long, straight, then a short taper */
    const pipe = !hasFan && !abT ? 1.5 * rIn + 0.25 : 0;
    const Lconv = pipe + (abT || mixer ? 0.55 : pipe ? 0.3 : 0.45) * rIn + 0.1, rE = cdi ? Math.min(rT * Math.sqrt(ar), rIn * 1.25) : rT, Ldiv = cdi ? Math.max(0.05, (rE - rT) / Math.tan(clamp(N.half, 3, 25) * DEG)) : 0;
    noz = { x0, xT: x0 + Lconv, xE: x0 + Lconv + Ldiv, rIn, rT, rE, cdi, plug, plugTip: plug ? x0 + Lconv + 0.7 * hubEnd : null, hubEnd, pipe };
    blk('nozzle', x0, noz.xE + 0.02, 0, Math.max(rIn, rE) + 0.08, null, { noz });
  }
  /* exhaust gas path */
  const xs0 = xTurbEnd;
  if (noz.plug) { for (let i = 1; i <= 6; i++) { const t = i / 6, xx = lerp(xs0, noz.xT, t), rt = lerp(tipEnd, noz.rT, sstep(0, 1, t)), rh = lerp(hubEnd, hubEnd * 0.55, sstep(0, 1, t)); push(xx, rh, rt); } }
  else {
    const x1 = noz.x0, rr = abT ? abT.r : mixer ? mixer.r + 0.06 : tipEnd;
    for (let i = 1; i <= 4; i++) { const t = i / 4, xx = lerp(xs0, x1, t); push(xx, hubEnd * (1 - sstep(0, 1, Math.min(1, t * (abT || mixer ? 1.6 : 1)))) * (1 - t * 0.3), lerp(tipEnd, rr, sstep(0, 1, t))); }
    if (noz.pipe) push(noz.x0 + noz.pipe, 0, noz.rIn);
    for (let i = 1; i <= 5; i++) { const t = i / 5; push(lerp(noz.x0 + noz.pipe, noz.xT, t), 0, lerp(noz.rIn, noz.rT, sstep(0, 1, t))); }
    if (noz.cdi) for (let i = 1; i <= 4; i++) { const t = i / 4; push(lerp(noz.xT, noz.xE, t), 0, lerp(noz.rT, noz.rE, t)); }
  }
  /* core cowl (outer skin of the core) and nacelle */
  const xEndCore = noz.plug ? noz.xT : noz.xE;
  const cowl = [];
  if (hasFan) {
    const rMaxC = Math.max(...tip.filter(p => p[0] > xS && p[0] < xTurbEnd).map(p => p[1])) + 0.09;
    cowl.push([xS - 0.005, core0.rt + 0.004]);
    for (let i = 1; i <= 24; i++) {
      const t = i / 24, xx = lerp(xS, mixed ? (mixer ? mixer.x0 : xTurbEnd) : xEndCore, t);
      const rise = sstep(0, 0.18, t), fall = mixed ? 1 : 1 - 0.5 * sstep(0.7, 1, t);
      let r = lerp(core0.rt + 0.02, Math.max(rMaxC, core0.rt + 0.06), rise);
      r = Math.max(lerp(r, (mixed ? tipEnd + 0.03 : noz.rT + 0.015), 1 - fall), sampleLine(tip, xx) + 0.025);
      cowl.push([xx, r]);
    }
  } else {
    /* a turbojet's own skin over the compressor, combustor and turbine */
    for (let i = 0; i <= 28; i++) { const t = i / 28, xx = lerp(-0.02, xEndCore, t); const base = Math.max(sampleLine(tip, xx), abT && xx > abT.x0 ? abT.r : 0); cowl.push([xx, base + 0.05 + (xx > comb.x0 - 0.2 && xx < comb.x1 + 0.1 ? 0.06 : 0)]); }
  }
  let nac = null;
  if (hasFan) {
    const xL = -inletLen, xB = mixed ? noz.xE : ogv.x1 + clamp(0.35 + 0.08 * bpr, 0.4, 1.4);
    const inner = [], outer = [];
    for (let i = 0; i <= 8; i++) { const t = i / 8; inner.push([lerp(xL, -0.02, t), lerp(0.92, 1.005, sstep(0, 1, t))]); }
    inner.push([ogv.x1 + 0.05, 1.005]);
    const rCowlAt = xx => sampleLine(cowl, xx);
    const rBE = mixed ? noz.rT + 0.02 : Math.sqrt(Math.max(rCowlAt(xB) ** 2 + 0.42 * (1 - rCowlAt(ogv.x1) ** 2), 0.05));
    for (let i = 1; i <= 10; i++) { const t = i / 10; inner.push([lerp(ogv.x1 + 0.05, xB, t), lerp(1.005, rBE, sstep(0, 1, t))]); }
    for (let i = 0; i <= 14; i++) { const t = i / 14, xx = lerp(xL, xB, t); outer.push([xx, lerp(0.95, 1.13, Math.sin(Math.min(1, t * 3.2) * Math.PI / 2)) - 0.12 * sstep(0.45, 1, t) * (mixed ? 0.6 : 1)]); }
    outer[outer.length - 1][1] = Math.max(rBE + 0.012, outer[outer.length - 1][1]);
    nac = { inner, outer, xL, xB, rBE };
  }
  /* shafts: LP innermost; HP is the outer tube */
  const spoolRange = id => { const xs = rows.filter(r => r.spool === id || (id === 'LP' && r.spool === 'fan')).map(r => [r.x0, r.x1]); return xs.length ? [Math.min(...xs.map(q => q[0])), Math.max(...xs.map(q => q[1]))] : null; };
  const shafts = [];
  const sr = { LP: 0.045, IP: 0.075, HP: 0.105 };
  ['LP', 'IP', 'HP'].forEach(id => { const rg = spoolRange(id); if (rg) shafts.push({ id, x0: rg[0] - (id === 'LP' && hasFan ? 0.05 : 0.02), x1: rg[1] + 0.03, r: (sp === 1 ? 0.09 : sr[id]) * Math.max(0.6, rCore / 0.55) * 0.9 }); });
  /* a supersonic engine breathes through a two-dimensional ramp intake ahead of its face (critique 10) */
  let rampBox = null;
  if (ramp) {
    const R0 = hasFan ? 1.13 : Math.max(...cowl.map(p => p[1])) * 1.05, x1 = -inletLen + 0.02, Lb = 1.35 * R0;
    rampBox = { x0: x1 - Lb, x1, H: R0, W: R0 * 0.92, r1: clamp(+I.ramp1 || 10, 0, 30), r2: inletKind(I.type) === 2 ? clamp(+I.ramp2 || 0, 0, 25) : 0, lip: 0.38 * R0 };
  }
  const xMin = rampBox ? rampBox.x0 : -inletLen, xMax = Math.max(noz.xE, nac ? nac.xB : 0);
  return { rampBox, A, hasFan, sp, geared, gear, mixed, ab, centrif, bpr, fpr, opr, rCore, core0, xS, ogv, blocks, rows, hub, tip, cowl, nac, comb, noz, mixer, abT, shafts, fanRow, fanHub, fanLen, inletLen, ramp, xMin, xMax, xTurbEnd, comps, turbs, rMax: hasFan ? 1.13 : Math.max(...cowl.map(p => p[1])) };
}
/* station temperatures (deg C) at engine x, from result.engine.stations by id, or a believable default from the design */
function engineTemps(L, result) {
  const st = dget(result, 'engine.stations', null), byId = {};
  if (Array.isArray(st)) st.forEach(s => { if (s && s.id != null && isFinite(+s.T)) byId[String(s.id)] = +s.T; });
  const amb = isFinite(byId['0']) ? byId['0'] : byId['2'];
  if (isFinite(amb) && amb > 180) Object.keys(byId).forEach(k => { byId[k] -= 273.15; });
  const A = L.A, T0 = fin(byId['0'], fin(byId['2'], 15));
  const t4def = fin(+A.t4, 1400) > 2300 ? A.t4 - 273.15 : fin(+A.t4, 1400);
  const T3d = (T0 + 273.15) * Math.pow(L.opr, 0.2857 / 0.88) - 273.15;
  const g = (ids, d) => { for (const i of ids) if (isFinite(byId[i])) return byId[i]; return d; };
  const T2 = g(['2'], T0), T13 = g(['13', '21'], (T2 + 273.15) * Math.pow(L.fpr, 0.2857 / 0.9) - 273.15);
  const T25 = g(['25', '24'], lerp(T13, T3d, 0.25)), T3 = g(['3'], T3d), T4 = g(['4', '41'], t4def), T45 = g(['45'], T4 - 0.32 * (T4 - 300)), T5 = g(['5'], T45 - 0.25 * (T45 - 200));
  const pts = [[L.xMin, T0], [0, T2]];
  if (L.hasFan) pts.push([L.fanLen, T13]);
  const cx = L.comps.map(c => c), hpc = cx.find(c => c.id === 'hpc');
  if (cx.length > 1) pts.push([cx[0].x1, T25]);
  if (hpc) pts.push([hpc.x0, cx.length > 1 ? T25 : T13], [hpc.x1, T3]);
  pts.push([L.comb.x0, T3], [L.comb.x0 + 0.3 * (L.comb.x1 - L.comb.x0), Math.max(T4, T4 + 250)], [L.comb.x1, T4]);
  const hpt = L.blocks.find(b => b.id === 'hpt'), lpt = L.blocks.find(b => b.id === 'lpt');
  if (hpt) pts.push([hpt.x1, T45]);
  if (lpt) pts.push([lpt.x1, T5]);
  if (L.abT) pts.push([L.abT.x0 + 0.3, T5], [L.abT.x1, fin(+A.abT, 1700)]);
  pts.push([L.noz.xE, L.abT ? fin(+A.abT, 1700) * 0.9 : (lpt ? T5 : T45)]);
  pts.sort((a, b) => a[0] - b[0]);
  const bypass = T13;
  return { at: x => sampleLine(pts, x), pts, bypass, T4, T3 };
}
/* fast merge of many copies of small meshes, each optionally turned about X by ph and placed at xc with scale sc (typed arrays, no per-vertex closures) */
function withNormals(m) {
  if (m.nor && m.nor.length === m.pos.length) return m;
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(m.pos, 3)); g.setIndex(m.idx); g.computeVertexNormals();
  m.nor = g.attributes.normal.array; g.dispose(); return m;
}
function fastMerge(items) {
  let nv = 0, ni = 0; items.forEach(it => { withNormals(it.m); nv += it.m.pos.length / 3; ni += it.m.idx.length; });
  const P = new Float32Array(nv * 3), Nn = new Float32Array(nv * 3), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  let v = 0, k = 0;
  items.forEach(it => {
    const m = it.m, p = m.pos, n = m.nor, ix = m.idx, c = Math.cos(it.ph || 0), s = Math.sin(it.ph || 0), sc = it.sc == null ? 1 : it.sc, xc = it.xc || 0, base = v;
    for (let i = 0; i < p.length; i += 3) {
      const x = p[i] * sc, y = p[i + 1] * sc, z = p[i + 2] * sc, o = v * 3;
      P[o] = xc + x; P[o + 1] = y * c - z * s; P[o + 2] = y * s + z * c;
      Nn[o] = n[i]; Nn[o + 1] = n[i + 1] * c - n[i + 2] * s; Nn[o + 2] = n[i + 1] * s + n[i + 2] * c; v++;
    }
    for (let i = 0; i < ix.length; i++) I[k++] = ix[i] + base;
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(Nn, 3)); g.setIndex(new T.BufferAttribute(I, 1));
  g.computeBoundingBox(); g.computeBoundingSphere();
  return g;
}
function makeEngineBench() {
  const B = benchBase('engine');
  B.poseName = 'home'; B.refitOnChange = true;
  const stat = new T.Group(), spoolsG = new T.Group(), fx = new T.Group(), proxyG = new T.Group(), selG = new T.Group();
  B.root.add(stat, spoolsG, fx, proxyG, selG);
  const S = { L: null, key: '', temps: null, spools: {}, sel: null, hov: null, wholeFocus: null, spin: { LP: 0, IP: 0, HP: 0, fan: 0 }, shaftsK: 0 };
  B.S = S;
  const mats = {};
  const KEEP = [120, 360];
  /* the removed wedge (0..120 deg) for rotating parts: clip where z > 0 and phi < 120 */
  const clip = [new T.Plane(new T.Vector3(0, 0, -1), 0), new T.Plane(new T.Vector3(0, -Math.sin(120 * DEG), Math.cos(120 * DEG)), 0)];
  const SPOOL_COL = { LP: COL.lp, IP: COL.ip, HP: COL.hp, fan: COL.lp };
  function rmat(key, spool) {
    const k = 'r-' + key + spool;
    if (!mats[k]) { const m = B.own(makeMat(key)); m.clippingPlanes = clip; m.clipIntersection = true; addCap(m, SECTION_HEX); m.userData.spool = spool; mats[k] = m; }
    return mats[k];
  }
  function heatMat() { return mats.heat || (mats.heat = B.own(sectionMat(false))); }
  function smat(key, spool) {
    const k = 's-' + key + (spool || '');
    if (!mats[k]) { mats[k] = B.own(makeMat(key)); mats[k].userData.spool = spool || null; mats[k].userData.base = mats[k].color.clone(); }
    return mats[k];
  }
  const heatCol = x => { const T_ = S.temps ? S.temps.at(x) : 15, c = tempRGB(T_), g = [0.29, 0.31, 0.34], k = 0.35 + 0.5 * clamp((T_ - 100) / 900, 0, 1); return lin([lerp(g[0], c[0], k), lerp(g[1], c[1], k), lerp(g[2], c[2], k)]); };
  function rev(loop, key, name, o) { return mesh(B.own(toGeo(revolve(loop, KEEP[0], KEEP[1], G.tier.segs, { colorFn: (x) => heatCol(x) }))), [smat(key, o && o.spool), heatMat()], name); }
  function tagBlock(m, id) { m.userData.block = id; return m; }
  /* ---- blade rows: merged per spool and part (they turn together), stators merged per block ---- */
  function rowBlades(r) {
    const span = r.rt - r.rh, rm = (r.rt + r.rh) / 2;
    if (span <= 0.004) return null;
    const turb = r.part === 'turb', stator = r.kind === 'stator';
    const base = r.part === 'fan' ? S.L.fanRow : rowOf(designNow(), turb ? 'turb' : 'comp');
    const axial = (r.x1 - r.x0);
    const stg = turb ? (stator ? -48 : 40) : (stator ? -22 : base.stagger);
    const chordAbs = axial / Math.max(0.3, Math.cos((turb ? 0.62 : 1) * Math.abs(stg) * DEG));
    const row = Object.assign({}, base, { hubTip: clamp(r.rh / r.rt, 0.2, 0.95), chord: clamp(chordAbs / (span / r.rt) / r.rt * 100, 10, 100), stagger: stg, camber: turb ? (stator ? -70 : 85) : (stator ? -35 : base.camber), twist: turb ? 10 : base.twist * 0.5, sweep: 0, lean: 0, clearance: stator ? 0 : 0.8, taper: 1 });
    const spec = bladeSpec(row, turb ? 'turb' : 'comp');
    const m = loftBlade(spec, G.tier.eJ, G.tier.eN, { rootCap: true });
    const pitch = chordAbs / (turb ? 1.3 : 1.2), cnt = Math.round(clamp(TAU * rm / pitch, 12, G.tierName === 'low' ? 44 : 64));
    return { m, cnt, scale: r.rt, xc: (r.x0 + r.x1) / 2 };
  }
  function placeRow(list, info, keepOnly) {
    const { m, cnt, scale, xc } = info;
    for (let i = 0; i < cnt; i++) {
      const ph = i / cnt * 360;
      if (keepOnly && ph > 0.5 && ph < 119.5) continue;
      list.push({ m: withNormals(m), ph: ph * DEG, xc, sc: scale });
    }
  }
  function buildRows() {
    const L = S.L;
    const groups = {};
    L.rows.forEach(r => {
      if (r.kind === 'fan' || r.kind === 'impeller') return;
      const info = rowBlades(r); if (!info) return;
      const key = r.kind === 'stator' ? 'st-' + r.block : 'ro-' + r.spool + '-' + r.part;
      (groups[key] = groups[key] || { list: [], r }).list;
      placeRow(groups[key].list, info, r.kind === 'stator');
    });
    Object.keys(groups).forEach(k => {
      const g = groups[k], r = g.r; if (!g.list.length) return;
      const geo = B.own(fastMerge(g.list));
      if (r.kind === 'stator') { const ms = mesh(geo, smat(r.part === 'turb' ? 'nickel' : 'steel'), 'stators'); tagBlock(ms, r.block); stat.add(ms); }
      else { const ms = mesh(geo, r.part === 'turb' ? turbMat(r.spool) : rmat('titanium', r.spool), 'rotor'); tagBlock(ms, r.block); S.spools[r.spool].rot.add(ms); }
    });
  }
  function turbMat(spool) {
    const k = 'turb' + spool; if (mats[k]) return mats[k];
    const m = B.own(makeMat('nickel', { emissive: new T.Color('#a8300e'), emissiveIntensity: 0 })); m.clippingPlanes = clip; m.clipIntersection = true; addCap(m, SECTION_HEX); m.userData.spool = spool; m.userData.hot = true;
    return (mats[k] = m);
  }
  function buildFan() {
    const L = S.L; if (!L.hasFan) return;
    const spool = L.geared ? 'fan' : 'LP', row = L.rows.find(r => r.kind === 'fan');
    const spec = bladeSpec(L.fanRow, 'fan'), m = loftBlade(spec, Math.max(3, G.tier.eJ + 1), G.tier.eN + 1, { rootCap: true });
    const g = B.own(toGeo(m)), N = L.fanRow.count;
    const im = new T.InstancedMesh(g, rmat(matKind(L.fanRow.material), spool), N), M4 = new T.Matrix4(), T4_ = new T.Matrix4();
    for (let i = 0; i < N; i++) { M4.makeRotationX(i * TAU / N); T4_.makeTranslation(row.xc, 0, 0); M4.premultiply(T4_); im.setMatrixAt(i, M4); }
    tagBlock(im, 'fan'); S.spools[spool].rot.add(im);
    /* spinner with the house spiral */
    const sp = []; for (let i = 0; i <= 14; i++) { const t = i / 14; sp.push([lerp(-0.42, 0.02, t), L.fanHub * 0.95 * Math.pow(Math.sin(Math.PI / 2 * t), 0.75)]); }
    const sg = revolve([[-0.42, 0]].concat(sp, [[L.fanLen + 0.02, L.fanHub], [L.fanLen + 0.02, 0]]), 0, 360, G.tier.segs);
    const spin = mesh(B.own(toGeo(sg)), rmat('composite', spool), 'spinner'); tagBlock(spin, 'fan'); S.spools[spool].rot.add(spin);
  }
  function buildImpeller(r) {
    const imp = r.imp, spool = r.spool, segs = G.tier.segs;
    /* hub: a curved disc from the axial inlet to the radial tip */
    const prof = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12, a = t * Math.PI / 2; prof.push([imp.x0 + (imp.x1 - imp.x0) * Math.sin(a), imp.rIn + (imp.rOut - imp.rIn) * (1 - Math.cos(a))]); }
    const xm = imp.x1 + 0.015, mir = x => 2 * xm - x;
    const loop = imp.double
      ? prof.concat(prof.slice().reverse().map(p => [mir(p[0]), p[1]]), [[mir(imp.x0), 0.14], [imp.x0, 0.14]])
      : prof.concat([[imp.x1, imp.rOut], [imp.x1 + 0.03, imp.rOut], [imp.x1 + 0.03, 0.14], [imp.x0, 0.14]]);
    S.spools[spool].still.add(tagBlock(rev(loop, 'titanium', 'impeller', { spool }), r.block));
    /* vanes: thin shells on the meridional path, swept back at the tip */
    const nB = G.tierName === 'low' ? 14 : 20, list = [];
    for (let k = 0; k < nB; k++) {
      const ph0 = k / nB * TAU;
      const sh = shellGrid((u, v) => { const a = u * Math.PI / 2, x0 = imp.x0 + (imp.x1 - imp.x0) * Math.sin(a), r0 = imp.rIn + (imp.rOut - imp.rIn) * (1 - Math.cos(a)); const hgt = lerp(imp.rTipIn - imp.rIn, imp.b2, u) * v; const x = x0 - hgt * Math.sin(a) * 0 - hgt * (1 - Math.sin(a)) * 0, rr = r0 + hgt * Math.cos(a), xx = x0 - hgt * Math.sin(a); const ph = ph0 - 0.5 * u * u; return [xx, rr * Math.cos(ph), rr * Math.sin(ph)]; }, 10, 2, 0.008);
      list.push(sh);
      if (imp.double) { const ix = sh.idx.slice(); for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } list.push(xformMesh({ pos: sh.pos.slice(), idx: ix }, (x, y, z) => [mir(x), y, z])); }
    }
    const ms = mesh(B.own(toGeo(mergeMeshes(list))), rmat('titanium', spool), 'impeller-vanes'); tagBlock(ms, r.block); S.spools[spool].rot.add(ms);
    /* radial diffuser and the case turning back into the combustor */
    const d = imp.double
      ? [[xm - 0.06, imp.rOut + 0.02], [xm + 0.06, imp.rOut + 0.02], [xm + 0.06, imp.rOut + 0.1], [xm + 0.03, imp.rOut + 0.13], [xm - 0.03, imp.rOut + 0.13], [xm - 0.06, imp.rOut + 0.1]]
      : [[imp.x1 - 0.01, imp.rOut + 0.02], [imp.x1 + 0.04, imp.rOut + 0.02], [imp.x1 + 0.04, imp.rOut + 0.14], [imp.x1 - 0.06, imp.rOut + 0.14], [imp.x1 - 0.06, imp.rOut + 0.06]];
    stat.add(tagBlock(rev(d, 'casing', 'diffuser'), r.block));
  }
  /* discs (rim to bore) under each rotor row, drum shells, shafts: axisymmetric, so they stay still and keep their cut faces */
  function buildDiscsShafts() {
    const L = S.L, list = {};
    const shaftR = {}; L.shafts.forEach(s => { shaftR[s.id] = s.r; });
    L.rows.forEach(r => {
      if (r.kind !== 'rotor') return;
      const sp = r.spool, rb = (shaftR[sp] || 0.06) + 0.025, w = (r.x1 - r.x0), xc = (r.x0 + r.x1) / 2, rr = r.rh - 0.004;
      if (rr - rb < 0.03) return;
      const web = Math.max(0.012, w * 0.22), bore = Math.max(0.03, w * 0.75);
      const loop = [[xc - w * 0.5, rr], [xc + w * 0.5, rr], [xc + w * 0.5, rr - 0.03], [xc + web / 2, rr - 0.05], [xc + web / 2, rb + 0.05], [xc + bore / 2, rb + 0.02], [xc + bore / 2, rb], [xc - bore / 2, rb], [xc - bore / 2, rb + 0.02], [xc - web / 2, rb + 0.05], [xc - web / 2, rr - 0.05], [xc - w * 0.5, rr - 0.03]];
      (list[sp] = list[sp] || []).push({ loop, block: r.block });
    });
    Object.keys(list).forEach(sp => {
      const ms = list[sp].map(q => ({ m: revolve(q.loop, KEEP[0], KEEP[1], Math.round(G.tier.segs * 0.75)) }));
      const geo = B.own(fastMerge(ms));
      const m = mesh(geo, smat('drum', sp), 'discs'); S.spools[sp].still.add(m);
    });
    /* drum shells along the hub line under each rotor block */
    L.blocks.forEach(b => {
      if (!b.spool || ['comb', 'nozzle', 'mixer', 'afterburner', 'inlet', 'gearbox', 'fan'].includes(b.id)) return;
      const pts = L.hub.filter(p => p[0] >= b.x0 && p[0] <= b.x1);
      if (pts.length < 2) return;
      const loop = offsetLoop(pts.map(p => [p[0], Math.max(0.02, p[1] - 0.006)]), 0.016, -1);
      S.spools[b.spool === 'fan' ? 'LP' : b.spool].still.add(tagBlock(rev(loop, 'drum', 'drum', { spool: b.spool }), b.id));
    });
    /* shafts */
    L.shafts.forEach(s => {
      const loop = [[s.x0, s.r - 0.022], [s.x1, s.r - 0.022], [s.x1, s.r], [s.x0, s.r]];
      S.spools[s.id].still.add(rev(loop, 'steel', 'shaft-' + s.id, { spool: s.id }));
    });
  }
  function buildGearbox() {
    const L = S.L; if (!L.gear) return;
    const g = L.gear, gm = mats.gear || (mats.gear = B.own(makeMat('bolt', { color: new T.Color('#b08d57'), roughness: .32 })));
    const xc = (g.x0 + g.x1) / 2, w = (g.x1 - g.x0) * 0.5;
    /* ring gear (static carrier for a star gearbox) */
    const ring = [[xc - w / 2, g.r1 - 0.035], [xc + w / 2, g.r1 - 0.035], [xc + w / 2, g.r1], [xc - w / 2, g.r1]];
    const rm = mesh(B.own(toGeo(revolve(ring, KEEP[0], KEEP[1], G.tier.segs))), [gm, heatMat()], 'ring-gear'); tagBlock(rm, 'gearbox'); stat.add(rm);
    /* sun and planets: toothed discs */
    const gearPoly = (r, teeth) => { const P = []; for (let i = 0; i < teeth * 4; i++) { const a = i / (teeth * 4) * TAU, k = i % 4, rr = k === 1 || k === 2 ? r : r * 0.86; P.push([rr * Math.cos(a), rr * Math.sin(a)]); } return P; };
    const rs = (g.r1 - 0.035) * 0.36, rp = (g.r1 - 0.035 - rs) / 2 - 0.004;
    const sunG = toGeo(extrude(gearPoly(rs, 14), -w / 2, w / 2)); sunG.rotateY(Math.PI / 2);
    const sun = new T.Mesh(B.own(sunG), rmat('bolt', 'LP')); sun.position.x = xc; tagBlock(sun, 'gearbox'); S.spools.LP.rot.add(sun);
    const plG = toGeo(extrude(gearPoly(rp, 10), -w / 2 * 0.95, w / 2 * 0.95)); plG.rotateY(Math.PI / 2); B.own(plG);
    S.planets = [];
    for (let k = 0; k < 5; k++) {
      const a = (150 + k * 72) * DEG, p = new T.Mesh(plG, gm); p.position.set(xc, (rs + rp + 0.002) * Math.cos(a), (rs + rp + 0.002) * Math.sin(a)); tagBlock(p, 'gearbox'); stat.add(p); S.planets.push(p);
    }
  }
  /* static structure: inlet, nacelle, core cowl/casings with heat-coloured cut faces, combustor, frames, nozzle */
  function buildStatic() {
    const L = S.L, segs = G.tier.segs;
    /* core casing: from the gas-path tip line out to the cowl */
    const xA = L.hasFan ? L.xS : 0, xE = L.mixer ? L.mixer.x0 : L.noz.plug ? L.noz.xT : L.noz.x0;
    const tipPts = L.tip.filter(p => p[0] >= xA - 1e-6 && p[0] < xE - 1e-6).concat([[xE, sampleLine(L.tip, xE)]]);
    const cowlPts = L.cowl.filter(p => p[0] >= xA - 1e-6 && p[0] < xE - 1e-6).concat([[xE, Math.max(sampleLine(L.cowl, xE), sampleLine(L.tip, xE) + 0.02)]]);
    if (tipPts.length > 1 && cowlPts.length > 1) {
      const loop = tipPts.map(p => [p[0], p[1] + 0.004]).concat(cowlPts.slice().reverse());
      if (!L.hasFan) loop.push([tipPts[0][0], tipPts[0][1] + 0.004]);
      const m = rev(loop, 'casing', 'core-case'); stat.add(m);
    }
    /* turbojet intake lip */
    if (!L.hasFan) {
      const r0 = L.core0.rt, lip = [[-L.inletLen, r0 * 1.06], [-L.inletLen + 0.06, r0 * 1.02], [0, r0 + 0.004], [0.02, r0 + 0.05], [-L.inletLen + 0.08, r0 * 1.13], [-L.inletLen + 0.01, r0 * 1.12]];
      stat.add(tagBlock(rev(lip, 'polished', 'intake'), 'inlet'));
      /* inlet bullet / hub fairing */
      const hb = []; for (let i = 0; i <= 10; i++) { const t = i / 10; hb.push([lerp(-0.4 * r0, 0.02, t), L.core0.rh * Math.pow(Math.sin(Math.PI / 2 * t), 0.7)]); }
      stat.add(tagBlock(mesh(B.own(toGeo(revolve([[-0.4 * r0, 0]].concat(hb, [[0.02, 0]]), KEEP[0], KEEP[1], segs))), [smat('casing'), heatMat()], 'bullet'), 'inlet'));
    }
    /* nacelle */
    if (L.nac) {
      const n = L.nac, loop = n.inner.concat(n.outer.slice().reverse()), xIn = n.inner[3][0];
      if (!mats.nacPaint) mats.nacPaint = B.own(makeMat('paint', { color: new T.Color('#a9adb2'), clearcoat: .35, roughness: .5 }));
      const inSet = new Set(n.inner.map(p => p[0].toFixed(5) + ',' + p[1].toFixed(5))), isIn = p => inSet.has(p[0].toFixed(5) + ',' + p[1].toFixed(5));
      const m = mesh(B.own(toGeo(revolve(loop, KEEP[0], KEEP[1], segs, { colorFn: x => heatCol(x), edgeGroup: (a, b) => isIn(a) && isIn(b) && a[0] > xIn ? 2 : 0 }))), [mats.nacPaint, heatMat(), smat('casing')], 'nacelle'); tagBlock(m, 'inlet'); stat.add(m);
      const lip = n.inner.slice(0, 4).concat(n.outer.slice(0, 2).reverse()).map(p => [p[0] - 0.002, p[1]]);
      stat.add(tagBlock(mesh(B.own(toGeo(revolve(lip, KEEP[0], KEEP[1], segs))), [smat('polished'), heatMat()], 'lip'), 'inlet'));
      /* fan exit guide vanes in the bypass duct */
      const og = L.ogv, rIn = sampleLine(L.cowl, (og.x0 + og.x1) / 2), list = [];
      const span = 1.0 - rIn, row = Object.assign({}, ROW_DEF.comp, { hubTip: clamp(rIn / 1.0, 0.2, 0.95), chord: clamp((og.x1 - og.x0) / span * 100 * 1.1, 10, 100), stagger: -12, camber: -30, twist: 0, clearance: 0, taper: 1, sweep: 0, lean: 0 });
      const bm = loftBlade(bladeSpec(row, 'comp'), 3, 5, { rootCap: true }), cnt = G.tierName === 'low' ? 28 : 40;
      placeRow(list, { m: bm, cnt, scale: 1.0, xc: (og.x0 + og.x1) / 2 }, true);
      const om = mesh(B.own(fastMerge(list)), smat('composite'), 'ogv'); tagBlock(om, 'fan'); stat.add(om);
      /* pylon-free: a thin bifurcation fairing at the bottom keeps the bypass honest */
    }
    /* the ramp intake box: far wall, floor (with the cowl lip set back) and roof, with the hinged ramp plates on the roof;
       the near wall is cut away so the ramps and the shock geometry read from the side */
    if (L.rampBox) {
      const b = L.rampBox, t = 0.035, zN = b.W * 0.3, xl = b.x0 + b.lip;
      const swap = m => { xformMesh(m, (x, y, z) => [x, z, y]); for (let i = 0; i < m.idx.length; i += 3) { const q = m.idx[i + 1]; m.idx[i + 1] = m.idx[i + 2]; m.idx[i + 2] = q; } return m; };
      const parts = [];
      parts.push(extrude([[b.x0, b.H + t], [xl, -b.H - t], [b.x1, -b.H - t], [b.x1, b.H + t]], -b.W - t, -b.W));
      parts.push(swap(extrude([[xl, -b.W], [b.x1, -b.W], [b.x1, zN], [xl, zN]], -b.H - t, -b.H)));
      parts.push(swap(extrude([[b.x0, -b.W], [b.x1, -b.W], [b.x1, zN], [b.x0, zN]], b.H, b.H + t)));
      const La = (b.x1 - b.x0) * 0.42, Lb2 = b.r2 ? (b.x1 - b.x0) * 0.22 : 0, ya = b.H - La * Math.tan(b.r1 * DEG), yb = ya - Lb2 * Math.tan((b.r1 + b.r2) * DEG);
      const rp = [[b.x0, b.H], [b.x0 + La, ya]]; if (Lb2) rp.push([b.x0 + La + Lb2, yb]); rp.push([b.x1, Math.max(yb, b.H * 0.6) + 0.05], [b.x1, b.H]);
      parts.push(extrude(rp, -b.W, zN));
      const box = mesh(B.own(toGeo(mergeMeshes(parts.map(m => { m.groups = null; return m; })))), smat('casing'), 'ramp-intake');
      tagBlock(box, 'inlet'); stat.add(box);
    }
    /* hub fairings under stators and the turbine rear frame / exhaust plug */
    if (L.noz.plug) {
      const x0 = L.xTurbEnd, pl = [[x0 - 0.02, 0.0], [x0 - 0.02, L.noz.hubEnd], [lerp(x0, L.noz.plugTip, 0.5), L.noz.hubEnd * 0.75], [L.noz.plugTip, 0]];
      stat.add(tagBlock(rev(smoothLine(pl, 4), 'nickel', 'plug'), 'nozzle'));
    } else {
      /* a tail cone behind the last turbine */
      /* a slim exhaust cone behind the last turbine (not a cone that fills the jet pipe) */
      const x0 = L.xTurbEnd, hb = Math.min(L.noz.hubEnd, 0.6 * sampleLine(L.tip, L.xTurbEnd) - 0.05), pl = [[x0 - 0.02, 0], [x0 - 0.02, hb], [x0 + 0.5 * hb, hb * 0.8], [x0 + 1.3 * hb, hb * 0.3], [x0 + 1.8 * hb, 0]];
      stat.add(tagBlock(rev(smoothLine(pl, 4), 'nickel', 'tailcone'), L.mixer ? 'mixer' : 'nozzle'));
    }
    /* inner casings under the combustor (the hub line there is static) */
    {
      const c = L.comb, hpcEnd = L.comps[L.comps.length - 1].x1;
      const rIn = Math.min(sampleLine(L.hub, hpcEnd), c.rm - c.h * 0.7), x0 = hpcEnd + 0.01, x1 = c.x1 + 0.02;
      const shR = Math.max(...L.shafts.map(s => s.r)) + 0.03;
      const rI = Math.max(shR + 0.03, sampleLine(L.hub, (x0 + x1) / 2)), loop = [[x0, rI - 0.025], [x1, rI - 0.025], [x1, rI], [x0, rI]];
      stat.add(tagBlock(rev(loop, 'casing', 'inner-case'), 'comb'));
      /* a bearing housing and frame web down to the shafts */
      const web = [[x0 + 0.02, rI - 0.025], [x0 + 0.045, rI - 0.025], [x0 + 0.045, shR], [x0 + 0.02, shR]];
      if (rI - 0.025 > shR + 0.02) stat.add(tagBlock(rev(web, 'casing', 'frame'), 'comb'));
      void rIn;
    }
    /* combustor liner (annular) or cans */
    buildCombustor();
    /* mixer */
    if (L.mixer) {
      const mx = L.mixer, nL = mx.lobes, rIn0 = L.noz.hubEnd + 0.02;
      const sh = shellGrid((u, v) => { const ph = lerp(KEEP[0], KEEP[1], u) * DEG, x = lerp(mx.x0, mx.x1, v), lob = Math.sin(nL * ph), amp = 0.6 * (L.tip[L.tip.length - 1] ? 1 : 1) * v * 0.08; const r = mx.r + amp * lob; return [x, r * Math.cos(ph), r * Math.sin(ph)]; }, 96, 6, 0.008);
      stat.add(tagBlock(mesh(B.own(toGeo(sh)), smat('nickel'), 'mixer'), 'mixer'));
      void rIn0;
    }
    /* afterburner: jet pipe with flame holders */
    if (L.abT) {
      const a = L.abT;
      [0.45, 0.7].forEach(f => { const vg = [[a.x0 + 0.25, a.r * f - 0.025], [a.x0 + 0.31, a.r * f - 0.04], [a.x0 + 0.31, a.r * f + 0.04], [a.x0 + 0.25, a.r * f + 0.025], [a.x0 + 0.24, a.r * f]]; stat.add(tagBlock(rev(vg, 'steel', 'v-gutter'), 'afterburner')); });
    }
    /* nozzle walls */
    {
      const z = L.noz, wall = [];
      if (!z.plug) {
        if (z.pipe) wall.push([z.x0, z.rIn]);
        for (let i = 0; i <= 8; i++) { const t = i / 8; wall.push([lerp(z.x0 + (z.pipe || 0), z.xT, t), lerp(z.rIn, z.rT, sstep(0, 1, t))]); }
        const petals = z.cdi || !!L.abT;
        if (z.cdi && !petals) for (let i = 1; i <= 6; i++) { const t = i / 6; wall.push([lerp(z.xT, z.xE, t), lerp(z.rT, z.rE, t)]); }
        stat.add(tagBlock(rev(offsetLoop(wall, 0.025, 1), 'nickel', 'nozzle'), 'nozzle'));
        if (petals) {
          /* a fighter's variable nozzle: overlapping petals from the throat to the exit, with small gaps between them */
          const pw = [[z.xT - 0.02, z.rT]]; const xe = z.cdi ? z.xE : z.xT + 0.35 * z.rT, re = z.cdi ? z.rE : z.rT * 1.04;
          for (let i = 1; i <= 5; i++) { const t = i / 5; pw.push([lerp(z.xT, xe, t), lerp(z.rT, re, t)]); }
          const loop = offsetLoop(pw, 0.02, 1), nP = 18, step = 360 / nP, list = [];
          for (let k = 0; k < nP; k++) { const p0 = k * step; if (p0 + step <= KEEP[0] + 0.1 || p0 >= KEEP[1]) continue; const a0 = Math.max(p0, KEEP[0]), a1 = Math.min(p0 + step - 2.2, KEEP[1]); if (a1 - a0 < 1) continue; list.push({ m: revolve(loop, a0, a1, Math.max(4, Math.round(G.tier.segs / nP))) }); }
          if (list.length) { const pm = mesh(B.own(fastMerge(list)), smat('nickel'), 'petals'); tagBlock(pm, 'nozzle'); stat.add(pm); }
          if (!z.cdi) { z.xE = xe; }
        }
      }
    }
    /* thin frames (struts) at the fan frame and the turbine rear frame, behind the cut */
    const strutG = B.own(new T.BoxGeometry(0.05, 1, 0.012));
    const addStruts = (x, r0, r1, id) => { if (r1 - r0 < 0.03) return; [150, 210, 270, 330].forEach(ph => { const m = new T.Mesh(strutG, smat('casing')); m.scale.y = r1 - r0; m.position.set(x, (r0 + r1) / 2, 0); const o = new T.Group(); o.add(m); o.rotation.x = ph * DEG; tagBlock(m, id); stat.add(o); }); };
    if (L.hasFan) addStruts(L.ogv.x0 + 0.04, sampleLine(L.hub, L.xS + 0.05), L.core0.rt, 'fan');
    addStruts(L.xTurbEnd + 0.04, L.noz.hubEnd * 0.4, sampleLine(L.tip, L.xTurbEnd), 'nozzle');
  }
  function buildCombustor() {
    const L = S.L, c = L.comb, segs = G.tier.segs, t = 0.01;
    const half = x => 0.5 * c.h * lerp(1, 0.66, sstep(0.6, 1, (x - c.x0) / (c.x1 - c.x0)));
    if (/can/.test(c.layout)) {
      const n = Math.max(4, Math.min(c.n, 16)), rC = Math.min(c.h * 0.45, TAU * c.rm / n * 0.42), list = [];
      const prof = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI / 2; prof.push([c.x0 - rC * 0.6 * Math.cos(a), rC * Math.sin(a)]); }
      for (let i = 1; i <= 8; i++) { const tt = i / 8; prof.push([lerp(c.x0, c.x1, tt), rC * lerp(1, 0.75, sstep(0.6, 1, tt))]); }
      const can = revolve(offsetLoop(prof, t, 1), 0, 360, 24);
      for (let k = 0; k < n; k++) { const ph = (k + 0.5) / n * 360; if (ph > 0 && ph < 120) continue; const rx = rotX(ph * DEG); list.push(xformMesh({ pos: can.pos.slice(), idx: can.idx }, (x, y, z) => rx(x, y + c.rm, z))); }
      if (list.length) stat.add(tagBlock(mesh(B.own(toGeo(mergeMeshes(list))), smat('nickel'), 'cans'), 'comb'));
    } else {
      const dome = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI; dome.push([c.x0 - 0.2 * c.h * Math.sin(a), c.rm + half(c.x0) * Math.cos(a)]); }
      const outer = [], inner = []; for (let i = 0; i <= 16; i++) { const x = lerp(c.x0, c.x1, i / 16); outer.push([x, c.rm + half(x)]); inner.push([x, c.rm - half(x)]); }
      const line = outer.slice().reverse().concat(dome.slice(1, -1), inner);
      const loop = line.concat(line.slice().reverse().map((p, k, arr) => { const a = arr[Math.max(0, k - 1)], b = arr[Math.min(arr.length - 1, k + 1)]; let dx = b[0] - a[0], dr = b[1] - a[1]; const l = Math.hypot(dx, dr) || 1; return [p[0] - dr / l * t, p[1] + dx / l * t]; }));
      stat.add(tagBlock(rev(loop, 'nickel', 'liner'), 'comb'));
    }
    /* fuel nozzle stems behind the cut */
    const stemG = B.own(new T.CylinderGeometry(0.012, 0.012, 1, 8)), n = Math.min(c.n, 24), rTop = c.rm + c.h * 0.72;
    for (let k = 0; k < n; k++) { const ph = (k + 0.5) / n * 360; if (ph > 0 && ph < 125) continue; const m = new T.Mesh(stemG, smat('steel')); const len = rTop - c.rm; m.scale.y = len; m.position.set(c.x0 - 0.2 * c.h - 0.02, c.rm + len / 2, 0); const o = new T.Group(); o.add(m); o.rotation.x = ph * DEG; tagBlock(m, 'comb'); stat.add(o); }
  }
  /* overlays: ribbons (bypass blue, core by temperature), flame, plume */
  function buildFx() {
    const L = S.L; B.clear(fx);
    S.temps = engineTemps(L, resultNow());
    const lines = [], R = resultNow();
    const tAt = x => tOfC(S.temps.at(x));
    const xs = []; for (let x = L.xMin - 0.5; x <= L.noz.xE + 0.02; x += 0.03) xs.push(x);
    /* core: three streamlines between hub and tip on the phi = 0 cut plane */
    const stall = !!(dget(R, 'parts.comp.stalled', false) || dget(R, 'parts.comp.surge', false));
    [0.3, 0.55, 0.8].forEach((f, k) => {
      const pts = [], Ts = [], sep = [];
      xs.forEach(x => {
        let rh, rt;
        if (x < (L.hasFan ? L.xS : 0)) { rh = x < -0.3 ? 0 : sampleLine(L.hub, x); rt = L.core0.rt; }
        else { rh = sampleLine(L.hub, x); rt = sampleLine(L.tip, x); }
        if (L.hasFan && x < L.xS) { rt = lerp(L.core0.rt, L.core0.rt, 1); }
        const r = lerp(rh, rt, f);
        pts.push([x, r, 0.012]); Ts.push(tAt(x));
        const hpc = L.blocks.find(b => b.id === 'hpc'); sep.push(stall && hpc && x > hpc.x0 && x < hpc.x1 ? 0.8 : 0);
      });
      lines.push({ pts, T: Ts, sep, seed: k * 0.31 });
    });
    if (L.hasFan) {
      /* bypass: between the core cowl and the nacelle */
      const xb = []; for (let x = L.xMin - 0.5; x <= L.nac.xB + 0.6; x += 0.04) xb.push(x);
      [0.35, 0.7].forEach((f, k) => {
        const pts = [], Ts = [];
        xb.forEach(x => { const ri = x < L.xS ? L.core0.rt + 0.02 : (x <= L.nac.xB ? sampleLine(L.cowl, x) : sampleLine(L.cowl, Math.min(x, L.cowl[L.cowl.length - 1][0]))); const ro = x < -L.inletLen ? 1.0 : x <= L.nac.xB ? sampleLine(L.nac.inner, x) : L.nac.rBE + 0.06 * (x - L.nac.xB); pts.push([x, lerp(ri, ro, f), 0.012]); Ts.push(tOfC(x > 0 ? S.temps.bypass : S.temps.at(-1))); });
        lines.push({ pts, T: Ts, seed: 0.5 + k * 0.27 });
      });
    }
    if (!mats.rib) mats.rib = B.own(ribbonMat(G.U));
    mats.rib.uniforms.uSpeed.value = 0.3 * (S.live == null ? 1 : S.live); mats.rib.uniforms.uW.value = G.tierName === 'low' ? 0.014 : 0.011; mats.rib.uniforms.uRep.value = 6; mats.rib.uniforms.uStall.value = stall ? 1 : 0;
    const rm = new T.Mesh(B.own(ribbonGeo(lines)), mats.rib); rm.frustumCulled = false; rm.renderOrder = 5; rm.userData.noFit = true; fx.add(rm);
    /* a failed engine goes dark: flame and glow fade out over 600 ms, ribbons stop (critique 12) */
    const failed = !!(R && R.ok === false);
    S.liveTarget = failed ? 0 : 1; if (S.live == null) S.live = S.liveTarget;
    S.glowMats = [];
    const keepGlow = (m, base) => { m.userData.baseA = base; S.glowMats.push(m); m.uniforms.uA.value = base * S.live; return m; };
    /* flame: a glowing annulus in the primary zone */
    const c = L.comb, blown = !!dget(R, 'parts.comb.blownOut', false);
    if (!blown) {
      const Lf = (c.x1 - c.x0) * 0.6, prof = [];
      for (let i = 0; i <= 14; i++) { const a = i / 14 * TAU; prof.push([c.x0 + Lf * (0.5 - 0.5 * Math.cos(a)) * 0.95 + 0.02, c.rm + c.h * 0.28 * Math.sin(a)]); }
      const fm = B.own(glowMat(css(tempRGB(clamp(S.temps.T4 + 200, 1200, 1800))), 0.55, { core: '#fff1d6', pow: 1.1, flicker: 0.6, time: G.U.time, side: T.DoubleSide }));
      const fl = new T.Mesh(B.own(lathe(prof, 48, KEEP[0], KEEP[1], () => 1)), keepGlow(fm, 0.55)); fl.renderOrder = 6; fl.userData.noFit = true; fx.add(fl);
    }
    const abOn = !!(L.abT && (L.A.afterburner === true || L.A.afterburner === 'true'));
    if (abOn) {
      /* afterburner: a long flame that grows from the flame holders and fills the pipe towards the nozzle */
      const a = L.abT, z0 = L.noz, prof = [];
      for (let i = 0; i <= 18; i++) { const t = i / 18, x = lerp(a.x0 + 0.3, z0.xT, t); prof.push([x, a.r * (0.25 + 0.6 * Math.pow(t, 0.6)) * (1 - 0.15 * sstep(0.85, 1, t))]); }
      const fm = B.own(glowMat('#ff7a2e', 0.32, { core: '#ffd9a0', pow: 1.6, flicker: 0.7, time: G.U.time, side: T.DoubleSide }));
      const fl = new T.Mesh(B.own(lathe(prof, 48, 0, 360, i => 0.35 + 0.65 * i / 18)), keepGlow(fm, 0.32)); fl.renderOrder = 6; fl.userData.noFit = true; fx.add(fl);
    }
    /* the jet: coloured by its own temperature (orange-red core, cooler edges); long and bright with the afterburner lit */
    const z = L.noz, rE = z.plug ? z.rT : z.rE, xE = z.plug ? z.xT : z.xE, Tj = abOn ? fin(+L.A.abT, 1700) : S.temps.at(xE);
    const hot = clamp((Tj - 250) / 900, 0, 1), Lp = (abOn ? 5.5 : 2.2 + 1.6 * hot) * rE + 0.8, prof = [];
    for (let i = 0; i <= 30; i++) { const t = i / 30; prof.push([xE + t * Lp, rE * (1 - (abOn ? 0.15 : 0.35) * t) + 0.04 * t]); }
    const edge = hot > 0.15 ? css(tempRGB(clamp(Tj * 0.55, 300, 900))) : '#8fd0ff', core = hot > 0.15 ? css(tempRGB(clamp(Tj, 500, 1500))) : '#cfe6ff';
    const pa = abOn ? 0.5 : 0.08 + 0.22 * hot;
    const pm = B.own(glowMat(edge, pa, { core, pow: 1.3, flicker: abOn ? 0.35 : 0, time: G.U.time, side: T.DoubleSide }));
    const pl = new T.Mesh(B.own(lathe(prof, 40, 0, 360, i => Math.pow(1 - i / 30, abOn ? 1.1 : 1.6))), keepGlow(pm, pa)); pl.renderOrder = 3; pl.userData.noFit = true; fx.add(pl);
    /* shock diamonds: luminous, soft-edged, translucent cells on the jet axis, alternating bright and dim, fading downstream */
    const dm = dget(R, 'parts.nozzle.diamonds', null);
    let cnt = dm && dm.count ? Math.min(6, dm.count) : 0;
    if (abOn && !cnt) cnt = 4;
    if (cnt) {
      const sp = clamp(fin(+(dm && dm.spacingD), fin(+(dm && dm.spacing), 1.2)), 0.5, 2.5) * 2 * rE;
      for (let i = 0; i < cnt; i++) {
        const xc = xE + sp * (i + 0.55); if (xc > xE + Lp * 0.92) break;
        const hw_ = sp * 0.32, rr = rE * (0.42 - 0.03 * i), prD = [];
        for (let k = 0; k <= 12; k++) { const t = k / 12; prD.push([xc - hw_ + 2 * hw_ * t, rr * Math.pow(Math.sin(Math.PI * t), 1.4)]); }
        const amp = (i % 2 ? 0.45 : 1) * Math.pow(0.72, i) * (abOn ? 1 : 0.8);
        const dmm = B.own(glowMat(abOn ? '#ffb070' : css(tempRGB(clamp(Tj + 300, 700, 1500))), 0.34 * amp, { core: '#fff1d6', pow: 2.4, side: T.FrontSide }));
        const m = new T.Mesh(B.own(lathe(prD, 28, 0, 360, () => 1)), keepGlow(dmm, 0.34 * amp)); m.renderOrder = 8; m.userData.noFit = true; fx.add(m);
      }
    }
    /* hot turbines glow dull red with their gas temperature, and go dark with the engine */
    S.hotK = clamp((S.temps.T4 - 1250) / 500, 0, 1);
    Object.keys(mats).forEach(k => { const m = mats[k]; if (m && m.userData && m.userData.hot) m.emissiveIntensity = (0.1 + 0.9 * S.hotK) * S.live; });
    mats.rib.uniforms.uAlpha.value = lerp(0.35, 1, S.live);
    /* station heat on cut faces needs the static parts repainted when the temperatures move */
  }
  function buildProxies() {
    B.clear(proxyG);
    Object.keys(B.anchors).forEach(k => { if (/^block\./.test(k)) delete B.anchors[k]; });
    S.L.blocks.forEach(b => { B.anchors['block.' + b.id] = [(b.x0 + b.x1) / 2, Math.max(0.05, b.id === 'fan' ? 0.75 : b.id === 'inlet' ? 0.9 : (b.rOut - 0.06) * 0.8), 0.01]; });
    ZONES.forEach(z => { const e = zoneEnv(z); if (e) B.anchors['block.' + z] = [(e.x0 + e.x1) / 2, Math.max(0.05, z === 'fan' ? 0.75 : z === 'inlet' ? 0.9 : (e.rOut - 0.06) * 0.8), 0.01]; });
  }
  /* the page's strip zones (DATA.STRIP): inlet, fan, comp, comb, turb, nozzle; sub-blocks map onto them */
  const ZONES = ['inlet', 'fan', 'comp', 'comb', 'turb', 'nozzle'];
  const ZONE_OF = { inlet: 'inlet', fan: 'fan', gearbox: 'fan', lpc: 'comp', ipc: 'comp', hpc: 'comp', comb: 'comb', hpt: 'turb', ipt: 'turb', lpt: 'turb', mixer: 'nozzle', afterburner: 'nozzle', nozzle: 'nozzle' };
  function zoneEnv(z) {
    const bs = S.L.blocks.filter(b => (ZONE_OF[b.id] || b.id) === z || b.id === z); if (!bs.length) return null;
    return { x0: Math.min(...bs.map(b => b.x0)), x1: Math.max(...bs.map(b => b.x1)), rIn: 0, rOut: Math.max(...bs.map(b => b.rOut)) };
  }
  B.zoneOf = id => ZONE_OF[id] || id;
  /* the selection: an accent outline of the block's envelope on the cut plane, plus a light tint of its meshes */
  function drawSel() {
    B.clear(selG);
    const L = S.L; if (!L) return;
    const one = (id, alpha) => {
      const b = zoneEnv(id); if (!b) return;
      const r0 = Math.max(0, b.rIn), r1 = b.rOut, x0 = b.x0, x1 = b.x1, w = 0.008;
      const pts = [[x0, r0], [x1, r0], [x1, r1], [x0, r1]], pos = [], idx = [];
      /* a thin quad frame on the phi = 0 cut plane, facing the camera side (+z) */
      for (let i = 0; i < 4; i++) { const a = pts[i], c = pts[(i + 1) % 4], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * w, ny = dx / l * w, base = pos.length / 3; pos.push(a[0] - nx, a[1] - ny, 0.02, c[0] - nx, c[1] - ny, 0.02, c[0] + nx, c[1] + ny, 0.02, a[0] + nx, a[1] + ny, 0.02); idx.push(base, base + 1, base + 2, base, base + 2, base + 3); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
      const m = new T.Mesh(B.own(g), B.own(new T.MeshBasicMaterial({ color: 0xff4f00, transparent: true, opacity: alpha, depthTest: false, toneMapped: false, side: T.DoubleSide })));
      m.renderOrder = 10; m.userData.noFit = true; selG.add(m);
    };
    if (S.hov && S.hov !== S.sel) one(S.hov, 0.45);
    if (S.sel) one(S.sel, 1);
    G.dirty = true;
  }
  B.build = function (design, result, ui) {
    const t0 = now();
    B.poseName = B.poses.includes(ui.pose) ? ui.pose : 'home';
    [stat, spoolsG].forEach(g => B.clear(g));
    S.L = engineLayout(design);
    S.temps = engineTemps(S.L, result);
    S.spools = {};
    ['LP', 'IP', 'HP', 'fan'].forEach(id => { const rot = new T.Group(), still = new T.Group(); rot.name = 'spool-' + id; spoolsG.add(rot, still); S.spools[id] = { rot, still }; });
    const tm = {}, tt = (k, f) => { const t1 = now(); f(); tm[k] = Math.round(now() - t1); };
    tt('fan', buildFan); tt('rows', buildRows); tt('imp', () => S.L.rows.filter(r => r.kind === 'impeller').forEach(buildImpeller));
    tt('discs', buildDiscsShafts); tt('gear', buildGearbox); tt('static', buildStatic); tt('fx', buildFx); buildProxies();
    S.timing = tm;
    S.sel = ui.selectedBlock || null; drawSel();
    applyShafts(B.poseName === 'shafts' ? 1 : 0);
    S.key = keyOf(design);
    const L = S.L;
    B.floorY = -L.rMax - 0.28; B.floorW = (L.xMax - L.xMin) * 1.3 + 2; B.floorD = 3.4; B.floorX = (L.xMin + L.xMax) / 2;
    B.built = true; B.dirty = false; S.lastRebuildMs = now() - t0;
  };
  function keyOf(d) { return JSON.stringify([sec(d, 'arch'), sec(d, 'nozzle'), sec(d, 'comb').layout, sec(d, 'comb').length, sec(d, 'comb').nozzles, sec(d, 'inlet').type, rowOf(d, 'fan'), rowOf(d, 'comp').stagger, G.tierName]); }
  B.onDesign = function (design, paths, ui) {
    const k = keyOf(design);
    if (k !== S.key) { B.build(design, resultNow(), ui); placeFloor(B); return true; }
    buildFx(); return false;
  };
  B.onResult = function () {
    const prev = S.temps ? JSON.stringify(S.temps.pts) : '';
    buildFx();
    /* repaint heat on the cut faces when station temperatures moved a lot (rebuild static only) */
    if (prev) { const a = JSON.parse(prev), b = S.temps.pts; if (a.length !== b.length || a.some((p, i) => Math.abs(p[1] - b[i][1]) > 40)) S.heatDirty = true; }
  };
  B.onUI = function (ui) { if ((ui.selectedBlock || null) !== S.sel) { S.sel = ui.selectedBlock || null; drawSel(); return true; } return false; };
  B.poses = ['home', 'shafts'];
  /* shafts pose: static parts fade, spools take the house colours */
  function applyShafts(k) {
    S.shaftsK = k;
    stat.traverse(o => { if (!o.isMesh) return; const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach(m => { if (!m.userData.fadeable) { m.userData.fadeable = true; m.userData.op0 = m.opacity; } m.transparent = k > 0.01; m.opacity = 1 - 0.82 * k; m.depthWrite = k < 0.5; m.needsUpdate = true; }); });
    Object.values(mats).forEach(m => {
      if (!m || !m.userData || !m.userData.spool) return;
      const c = new T.Color(SPOOL_COL[m.userData.spool] || '#c9ced4');
      if (!m.userData.base) m.userData.base = m.color.clone();
      m.color.copy(m.userData.base).lerp(c, 0.65 * k);
      if (m.userData.cap) m.userData.cap.value.set(SECTION_HEX).lerp(c, 0.8 * k);
    });
    fx.visible = k < 0.5;
  }
  B.onPose = function (name) { S.targetShafts = name === 'shafts' ? 1 : 0; if (G.rm) applyShafts(S.targetShafts); };
  B.pose = function (name, portrait) {
    /* analytic envelope: the outer skin sampled on the kept wedge (fading parts must still count) */
    const L = S.L, pts = [], skin = L.nac ? L.nac.outer.concat(L.cowl.filter(p => p[0] > L.nac.xB)) : L.cowl.slice();
    if (!L.hasFan) skin.unshift([-L.inletLen, L.core0.rt * 1.13]);
    skin.push([L.noz.xE, Math.max(L.noz.rE, L.noz.rT) + 0.03]);
    if (L.rampBox) { const b = L.rampBox; [b.x0, b.x1].forEach(x => [b.H, -b.H].forEach(y => [-b.W, b.W * 0.3].forEach(z => pts.push([x, y, z])))); }
    skin.forEach(p => { for (let a = 120; a <= 360; a += 20) pts.push([p[0], p[1] * Math.cos(a * DEG), p[1] * Math.sin(a * DEG)]); pts.push([p[0], p[1] * 0.98, 0]); });
    if (name === 'shafts') return { az: portrait ? 30 : 4, el: 16, pts, pad: 6 };
    return { az: portrait ? 64 : 22, el: portrait ? 9 : 12, pts, pad: 6 };
  };
  B.tick = function (dt) {
    let moving = false;
    if (S.live != null && S.liveTarget != null && Math.abs(S.live - S.liveTarget) > 1e-3) {
      S.live = G.rm ? S.liveTarget : clamp(S.live + Math.sign(S.liveTarget - S.live) * dt / 0.6, 0, 1);
      (S.glowMats || []).forEach(m => { m.uniforms.uA.value = m.userData.baseA * S.live; });
      Object.keys(mats).forEach(k => { const m = mats[k]; if (m && m.userData && m.userData.hot) m.emissiveIntensity = (0.1 + 0.9 * (S.hotK || 0)) * S.live; });
      if (mats.rib) { mats.rib.uniforms.uAlpha.value = lerp(0.35, 1, S.live); mats.rib.uniforms.uSpeed.value = 0.3 * S.live; }
      moving = true;
    }
    if (S.targetShafts != null && Math.abs(S.targetShafts - S.shaftsK) > 0.001) { applyShafts(S.shaftsK + clamp(S.targetShafts - S.shaftsK, -dt * 2.5, dt * 2.5)); moving = true; }
    if (S.heatDirty && !G.drag && !G.flight) { S.heatDirty = false; B.build(designNow(), resultNow(), uiNow()); }
    if (!G.rm) {
      const base = (S.shaftsK > 0.5 ? 1.6 : 0.5) * (S.live == null ? 1 : 0.08 + 0.92 * S.live), gr = S.L.geared ? clamp(fin(+S.L.A.gearRatio, 3), 1.5, 5) : 1;
      const w = { LP: base, IP: base * 1.35, HP: base * 1.8, fan: base / gr };
      Object.keys(S.spools).forEach(id => { S.spools[id].rot.rotation.x -= w[id] * dt; });
      if (S.planets) S.planets.forEach(p => { p.rotation.x += w.LP * dt * 1.8; });
      moving = true;
    }
    return moving;
  };
  B.pick = function (rc) {
    const hits = rc.intersectObjects([stat, spoolsG], true);
    for (const h of hits) {
      let o = h.object; const ms = Array.isArray(o.material) ? o.material : [o.material]; if (ms.some(m => m.visible === false)) continue;
      const p = h.point, r = Math.hypot(p.y, p.z), ph = ((Math.atan2(p.z, p.y) / DEG) + 360) % 360;
      if (ph > 1 && ph < 119 && o.parent && o.parent.name && o.parent.name.startsWith('spool-')) continue;   // a clipped rotor
      let id = null; while (o && !id) { id = o.userData && o.userData.block; o = o.parent; }
      if (!id) { const cand = S.L.blocks.filter(b => p.x >= b.x0 && p.x <= b.x1 && r <= b.rOut + 0.02).sort((a, b) => (a.x1 - a.x0) * a.rOut - (b.x1 - b.x0) * b.rOut); id = cand.length ? cand[0].id : null; }
      if (id) return ZONE_OF[id] || id;
    }
    return null;
  };
  B.hover = function (id) { if (id !== S.hov) { S.hov = id; drawSel(); } };
  B.select = function (id) { S.sel = id || null; drawSel(); };
  B.focusBlock = function (id) { S.sel = id; drawSel(); };
  B.handles = () => [];
  B.describe = function () {
    const L = S.L; if (!L) return 'Whole engine.';
    const kind = !L.hasFan ? 'Turbojet' : L.bpr > 3 ? 'High-bypass turbofan' : 'Low-bypass turbofan';
    return `${kind}, ${L.sp} spool${L.sp > 1 ? 's' : ''}${L.geared ? ', geared fan' : ''}${L.mixed ? ', mixed exhaust' : ''}${L.ab ? ', afterburner' : ''}. Pressure ratio ${Math.round(L.opr)}, bypass ratio ${L.bpr.toFixed(1)}.`;
  };
  return B;
}

/* @@BENCHES@@ */

/* ======================================================================
   20. Runtime: state access, bench switching, events, pointer, loop, tiers
   ====================================================================== */
const MAKERS = { blade: () => makeBladeBench(), duct: () => makeDuctBench(), comb: () => makeCombBench(), engine: () => makeEngineBench() };
const BENCH_IDS = ['blade', 'duct', 'comb', 'engine'];
function uiNow() {
  const u = Object.assign({ workbench: 'blade', part: 'fan', span: 'mid', pose: null, overlay: 'flow', field: 'temperature', selectedBlock: null, mode: 'explore', reducedMotion: false }, dget(SL, 'state.ui', {}) || {});
  if (!BENCH_IDS.includes(u.workbench)) u.workbench = 'blade';
  if (u.workbench === 'blade' && !['fan', 'comp', 'turb'].includes(u.part)) u.part = 'fan';
  if (u.workbench === 'duct' && !['inlet', 'nozzle'].includes(u.part)) u.part = 'inlet';
  return u;
}
const designNow = () => dget(SL, 'state.design', {}) || {};
const resultNow = () => (SL.state && (SL.state.resultLive || SL.state.result)) || null;
function getBench(id) {
  if (!G.benches[id]) { const mk = MAKERS[id]; if (!mk) return null; const b = mk(); if (!b) return null; G.scene.add(b.root); G.benches[id] = b; }
  return G.benches[id];
}
function ensureBuilt(B, u) {
  if (!B.built || B.dirty) {
    const t0 = now();
    try { B.build(designNow(), resultNow(), u); } catch (e) { G.errors.push(B.id + ' build: ' + e.message); console.error('[sl-scene]', e); }
    B.buildMs = now() - t0; B.dirty = false; B.built = true; B.resultDirty = false;
  } else if (B.resultDirty && B.onResult) { B.resultDirty = false; try { B.onResult(resultNow(), {}); } catch (e) { G.errors.push(B.id + ' result: ' + e.message); } }
}
function placeFloor(B) {
  if (!G.floor) return;
  G.floor.position.set(B.floorX || 0, B.floorY, 0); G.floor.scale.set(B.floorW, B.floorD, 1); G.floor.visible = B.floorW > 0;
}
function activate(id, u, how) {
  const B = getBench(id); if (!B) return;
  ensureBuilt(B, u);
  if (G.bench && G.bench !== B) G.bench.root.visible = false;
  B.root.visible = true; G.bench = B; G.benchId = id; G.part = u.part;
  if (u.pose && B.poses.includes(u.pose)) B.poseName = u.pose; else if (!B.poses.includes(B.poseName)) B.poseName = B.poses[0];
  if (B.onUI) B.onUI(u);
  if (B.onPose) B.onPose(B.poseName);
  placeFloor(B);
  const s = poseState();
  if (how === 'cut' || !G.cam) { applyCam(s); setOrbitLimits(s.dist); }
  else flyTo(s, how === 'slow' ? 1100 : 700);
  updateAria(); G.dirty = true;
}
/* workbench flight (DESIGN §2.1): pull back along the engine axis, swap, come in from the other side. Cross-fade under reduced motion. */
const AXIS_ORDER = { duct_inlet: 0, blade_fan: 1, blade_comp: 2, comb: 3, blade_turb: 4, duct_nozzle: 5, engine: 2.5 };
function axisPos(id, part) { const k = id === 'blade' || id === 'duct' ? id + '_' + part : id; return AXIS_ORDER[k] == null ? 2.5 : AXIS_ORDER[k]; }
function transition(u) {
  const fromId = G.benchId, fromPart = G.part;
  if (G.mode === '2d') { G.benchId = u.workbench; G.part = u.part; draw2d(true); return; }
  if (!fromId) { activate(u.workbench, u, 'cut'); return; }
  if (fromId === u.workbench && fromPart === u.part) { activate(u.workbench, u, 'fly'); return; }
  const dir = Math.sign(axisPos(u.workbench, u.part) - axisPos(fromId, fromPart)) || 1;
  const dur = G.rm ? 420 : 1100, t0 = now(), from = camState();
  const out = Object.assign({}, from, { dist: from.dist * (G.rm ? 1 : 1.55), target: [from.target[0] + dir * from.dist * (G.rm ? 0 : 0.35), from.target[1], from.target[2]] });
  if (G.controls) G.controls.enabled = false;
  G.flight = null;
  G.trans = { t0, dur, from, out, dir, u, swapped: false, inFrom: null, to: null };
}
function stepTransition() {
  const X = G.trans; if (!X) return;
  const t = clamp((now() - X.t0) / X.dur, 0, 1);
  if (t < 0.45) {
    const e = easeIO(t / 0.45);
    if (!G.rm) applyCam(lerpCam(X.from, X.out, e));
    G.fade = 1 - e;
  } else {
    if (!X.swapped) {
      X.swapped = true;
      const B = getBench(X.u.workbench);
      if (B.built && !B.dirty && B.id === 'blade' && B.S.part !== X.u.part) B.dirty = true;
      ensureBuilt(B, X.u);
      if (G.bench && G.bench !== B) G.bench.root.visible = false;
      B.root.visible = true; G.bench = B; G.benchId = X.u.workbench; G.part = X.u.part;
      B.poseName = X.u.pose && B.poses.includes(X.u.pose) ? X.u.pose : B.poses[0];
      if (B.onUI) B.onUI(X.u);
      if (B.onPose) B.onPose(B.poseName);
      if (B.focusBlock && 'focus' in X.u) B.focusBlock(X.u.focus);
      placeFloor(B);
      X.to = poseState();
      X.inFrom = Object.assign({}, X.to, { dist: X.to.dist * (G.rm ? 1 : 1.55), target: [X.to.target[0] - X.dir * X.to.dist * (G.rm ? 0 : 0.35), X.to.target[1], X.to.target[2]] });
      updateAria();
    }
    const e = easeIO((t - 0.45) / 0.55);
    applyCam(G.rm ? X.to : lerpCam(X.inFrom, X.to, e));
    G.fade = e;
  }
  if (t >= 1) { G.trans = null; G.fade = 1; setOrbitLimits(X.to.dist); if (G.controls) { G.controls.enabled = true; G.controls.update(); } }
  G.dirty = true;
}
function relevant(id, paths) {
  const P = paths && paths.length ? paths : ['*'];
  const test = {
    blade: p => /^(rows\.|rig\.blade|\*)/.test(p),
    duct: p => /^(inlet\.|nozzle\.|cond\.|rows\.fan|\*)/.test(p),
    comb: p => /^(comb\.|rig\.comb|cond\.|arch\.t4|\*)/.test(p),
    engine: p => /^(arch\.|inlet\.type|nozzle\.|comb\.(layout|length|nozzles|strategy)|rows\.|\*)/.test(p)
  }[id];
  return P.some(p => test(String(p)));
}
function onDesignChange(ev) {
  ev = ev || {};
  G.interactT = now();
  const u = uiNow();
  BENCH_IDS.forEach(id => {
    const B = G.benches[id]; if (!B || !B.built) return;
    if (!relevant(id, ev.paths)) return;
    if (B === G.bench && G.mode === 'gl') {
      let changed = false;
      try { changed = B.onDesign ? B.onDesign(designNow(), ev.paths || [], u) : (B.dirty = true, false); } catch (e) { G.errors.push(id + ' design: ' + e.message); console.error('[sl-scene]', e); }
      if (changed && !ev.transient && B.refitOnChange && !G.trans) refit(400, true);
      G.dirty = true;
    } else B.dirty = true;
  });
  if (G.mode === '2d') draw2d(true);
  updateAria();
}
function onResult(ev) {
  const r = (ev && ev.result) || resultNow();
  BENCH_IDS.forEach(id => { const B = G.benches[id]; if (!B || !B.built) return; if (B === G.bench && G.mode === 'gl') { try { B.onResult && B.onResult(r, ev || {}); } catch (e) { G.errors.push(id + ' result: ' + e.message); console.error('[sl-scene]', e); } } else B.resultDirty = true; });
  if (G.mode === '2d') draw2d(true);
  G.dirty = true; updateAria();
}
function onWorkbench(ev) {
  const u = uiNow();
  if (ev && ev.workbench) { u.workbench = ev.workbench; if (ev.part) u.part = ev.part; }
  if (u.workbench === 'blade' && !['fan', 'comp', 'turb'].includes(u.part)) u.part = 'fan';
  if (u.workbench === 'duct' && !['inlet', 'nozzle'].includes(u.part)) u.part = 'inlet';
  G.wholeFrom = null;
  if (G.mode !== 'gl') { G.benchId = u.workbench; G.part = u.part; draw2d(true); return; }
  if (u.workbench === 'blade' && G.benches.blade && G.benches.blade.built && G.benches.blade.S.part !== u.part) G.benches.blade.dirty = true;
  if (u.workbench === 'duct' && G.benches.duct && G.benches.duct.built && G.benches.duct.S.part !== u.part) G.benches.duct.dirty = true;
  transition(u);
}
const FOCUS_OF = { inlet: 'inlet', nozzle: 'nozzle', fan: 'fan', comp: 'comp', turb: 'turb', comb: 'comb' };
function onView(ev) {
  ev = ev || {}; const B = G.bench; if (!B) return;
  const u = uiNow(); Object.assign(u, ev);
  if (G.mode !== 'gl') { G.whole = !!ev.whole; draw2d(true); return; }
  /* "whole engine": fly out to the Engine bench without leaving the workbench; press again to come back */
  if ('whole' in ev || ev.pose === 'engine') {
    if (ev.whole && G.benchId !== 'engine') { G.wholeFrom = { workbench: G.benchId, part: G.part }; transition(Object.assign(uiNow(), { workbench: 'engine', part: 'engine', pose: 'home', focus: FOCUS_OF[G.part] || null })); return; }
    if (!ev.whole && G.wholeFrom) { const w = G.wholeFrom; G.wholeFrom = null; transition(Object.assign(uiNow(), w, { pose: ev.pose && ev.pose !== 'engine' ? ev.pose : null })); return; }
    if (ev.pose === 'engine') return;
  }
  if (B.onUI && B.onUI(u)) G.dirty = true;
  if (ev.pose && B.poses.includes(ev.pose) && ev.pose !== B.poseName) {
    B.poseName = ev.pose; G.interactT = now();
    if (B.onPose) B.onPose(ev.pose);
    const go = () => flyTo(poseState(), 1100);
    /* the blade poses look at the parked hero blade: wait a beat for it to settle */
    if (B.id === 'blade' && !G.rm) setTimeout(go, 160); else go();
  }
}
function onSelect(ev) {
  ev = ev || {}; const B = G.bench; if (!B) return;
  if (G.mode !== 'gl') { draw2d(true); return; }
  if (ev.span && B.onUI) { B.onUI(Object.assign(uiNow(), { span: ev.span })); if (B.poseName === 'cascade') refit(500); }
  if ('block' in ev && B.select) B.select(ev.block);
  G.dirty = true;
}
function onCompare(ev) { const p = ev && ev.pinned; G.pinnedDesign = p ? (p.design || p) : null; Object.values(G.benches).forEach(B => { if (B.setGhost && B === G.bench) { try { B.setGhost(p ? (p.design || p) : null); } catch (e) { G.errors.push('ghost: ' + e.message); } } }); G.dirty = true; }
function onSafe(ev) {
  if (!ev || !(ev.w > 0) || !(ev.h > 0)) return;
  G.safe = { x: +ev.x || 0, y: +ev.y || 0, w: +ev.w, h: +ev.h, layout: ev.layout }; G.safeFromUI = true;
  if (G.mode === 'gl') { updatePostCentre(); if (G.bench) refit(400, true); }
  else draw2d(true);
}
function onMode(ev) {
  G.modeT = now(); G.pulsed = false;
  G.handleHidden = false;
  if (G.mode === 'gl' && G.bench && G.bench.id === 'blade') G.interactT = now();
  G.dirty = true;
}
function updatePostCentre() {
  const s = G.safe; if (!s) return;
  const cx = (s.x + s.w / 2) * G.dpr, cy = (G.H - (s.y + s.h / 2)) * G.dpr;
  if (G.sky) { G.sky.material.uniforms.uC.value.set(cx, cy); G.sky.material.uniforms.uRes.value.set(G.W * G.dpr, G.H * G.dpr); }
  if (G.final) G.final.uniforms.uCenter.value.set(cx, cy);
}
function resize() {
  if (!G.canvas) return;
  const w = Math.max(1, G.canvas.clientWidth || G.canvas.width || 800), h = Math.max(1, G.canvas.clientHeight || G.canvas.height || 600);
  const changed = w !== G.W || h !== G.H; G.W = w; G.H = h;
  if (!G.safeFromUI || !G.safe) G.safe = defaultSafe(w, h);
  if (G.mode === 'gl' && G.renderer) {
    let dpr = Math.min(W_.devicePixelRatio || 1, G.tier.dpr); if (G.tierName === 'low' && w * h > 400000) dpr = Math.min(dpr, 1.25);
    G.dpr = dpr; G.renderer.setPixelRatio(dpr); G.renderer.setSize(w, h, false);
    if (G.composer) { G.composer.setPixelRatio ? G.composer.setPixelRatio(dpr) : 0; G.composer.setSize(w, h); if (G.bloom) G.bloom.setSize(Math.round(w * dpr / G.tier.bloom), Math.round(h * dpr / G.tier.bloom)); if (G.final) G.final.uniforms.uRes.value.set(w * dpr, h * dpr); }
    updatePostCentre();
    if (G.bench && changed) { const c = camState(); applyCam(c); refit(0, true); }
  } else if (G.mode === '2d') draw2d(true);
  G.dirty = true;
}
function updateAria() {
  if (!G.canvas || !G.bench && G.mode === 'gl') return;
  try {
    let t = '';
    if (G.mode === 'gl' && G.bench && G.bench.describe) t = G.bench.describe();
    else t = describe2d();
    if (t) { G.canvas.setAttribute('role', 'img'); G.canvas.setAttribute('aria-label', t); }
  } catch (e) { }
}

/* ---- pointer: handles first, then picking (Engine bench); a drag over 6 px is an orbit ---- */
const ray = () => G.raycaster || (G.raycaster = new T.Raycaster());
function ndcOf(e) { const r = G.canvas.getBoundingClientRect(); return new T.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); }
function hitHandle(e) {
  const B = G.bench; if (!B || !B.handles) return null;
  const hs = B.handles(); if (!hs.length) return null;
  const rc = ray(); rc.setFromCamera(ndcOf(e), G.camera);
  const hits = rc.intersectObjects(hs, true);
  if (!hits.length) return null;
  let o = hits[0].object; while (o && !o.userData.handle) o = o.parent;
  return o ? o.userData.handle : (hits[0].object.parent && hits[0].object.parent.userData.handle) || null;
}
function planeHit(e, origin) {
  const rc = ray(); rc.setFromCamera(ndcOf(e), G.camera);
  const n = new T.Vector3(); G.camera.getWorldDirection(n);
  const pl = new T.Plane().setFromNormalAndCoplanarPoint(n, origin), p = new T.Vector3();
  return rc.ray.intersectPlane(pl, p) ? p : null;
}
function bindPointer() {
  const cv = G.canvas;
  cv.addEventListener('pointerdown', e => {
    G.interactT = now();
    if (G.mode !== 'gl' || G.trans) return;
    const h = hitHandle(e);
    if (h) {
      const B = G.bench, hobj = B.handles()[0], origin = hobj.getWorldPosition(new T.Vector3());
      G.drag = { kind: h, start: B.dragStart(h), origin, p0: planeHit(e, origin), last: null, id: e.pointerId };
      if (G.controls) G.controls.enabled = false;
      try { cv.setPointerCapture(e.pointerId); } catch (x) { }
      const v = B.dragValue(G.drag.start, new T.Vector3(), h);
      SL.emit && SL.emit('handle-drag', { path: v.path, value: v.value, phase: 'start' });
      e.preventDefault(); e.stopPropagation();
      return;
    }
    G.pointer = { x: e.clientX, y: e.clientY, moved: 0 };
  }, true);
  cv.addEventListener('pointermove', e => {
    if (G.mode !== 'gl') return;
    if (G.drag) {
      const p = planeHit(e, G.drag.origin); if (!p || !G.drag.p0) return;
      const v = G.bench.dragValue(G.drag.start, p.clone().sub(G.drag.p0), G.drag.kind);
      if (!G.drag.last || v.value !== G.drag.last.value) { G.drag.last = v; SL.emit && SL.emit('handle-drag', { path: v.path, value: v.value, phase: 'move' }); }
      G.interactT = now(); return;
    }
    if (G.pointer) G.pointer.moved = Math.max(G.pointer.moved, Math.hypot(e.clientX - G.pointer.x, e.clientY - G.pointer.y));
    G.hoverEv = e;
  });
  const end = e => {
    if (G.drag) {
      const v = G.drag.last || G.bench.dragValue(G.drag.start, new T.Vector3(), G.drag.kind);
      SL.emit && SL.emit('handle-drag', { path: v.path, value: v.value, phase: 'end' });
      try { cv.releasePointerCapture(G.drag.id); } catch (x) { }
      G.drag = null; if (G.controls) G.controls.enabled = !G.flight && !G.trans; return;
    }
    if (G.pointer && G.pointer.moved < 6 && e.type === 'pointerup' && G.bench && G.bench.pick) {
      const rc = ray(); rc.setFromCamera(ndcOf(e), G.camera);
      const id = G.bench.pick(rc);
      SL.emit && SL.emit('scene-pick', { block: id || null });
      if (G.bench.select) G.bench.select(id || null);
    }
    G.pointer = null;
  };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  cv.addEventListener('pointerleave', () => { if (G.hover) { G.hover = null; cv.style.cursor = ''; SL.emit && SL.emit('scene-hover', { block: null }); } });
  cv.addEventListener('wheel', () => { G.interactT = now(); }, { passive: true });
}
function stepHover() {
  const e = G.hoverEv; if (!e || G.drag || G.pointer && G.pointer.moved > 6) return; G.hoverEv = null;
  if (e.pointerType && e.pointerType !== 'mouse') return;
  const h = hitHandle(e);
  let id = h;
  if (!h && G.bench && G.bench.pick) { const rc = ray(); rc.setFromCamera(ndcOf(e), G.camera); id = G.bench.pick(rc); }
  if (id !== G.hover) {
    G.hover = id; G.canvas.style.cursor = id ? (h ? 'grab' : 'pointer') : '';
    if (!h) SL.emit && SL.emit('scene-hover', { block: id || null });
    if (G.bench && G.bench.hover) G.bench.hover(h ? null : id);
    G.dirty = true;
  }
}

/* ---- the loop: renders while anything moves, on demand under reduced motion; steps a tier down when slow ---- */
function loop() {
  G.raf = 0;
  if (G.paused || G.hidden || G.mode !== 'gl') return;
  G.raf = requestAnimationFrame(loop);
  const t = now(), dt = Math.min(0.1, (t - (G.last || t)) / 1000); G.last = t;
  if (!G.rm) G.U.time.value += dt;
  stepTransition(); stepFlight(); stepHover();
  if (G.controls && G.controls.enabled) { if (G.controls.update()) G.dirty = true; }
  const idle = (t - G.interactT) > 3000 && !G.drag;
  /* intro: pulse the handle once after 8 s without input */
  if (dget(SL, 'state.ui.mode', '') === 'intro' && !G.pulsed && G.modeT && t - Math.max(G.modeT, G.interactT) > 8000 && !G.rm) { G.pulsed = true; G.handlePulse = 1; }
  if (G.handlePulse > 0) { G.handlePulse = Math.max(0, G.handlePulse - dt / 0.9); G.dirty = true; }
  let moving = false;
  if (G.bench && G.bench.tick) moving = G.bench.tick(dt, G.U.time.value, idle) !== false;
  if (moving || G.flight || G.trans || G.dirty) render();
  /* adaptive tier: average frame time over 120 frames after warm-up */
  if (!G.tierLocked && !G.rm && (moving || G.flight)) {
    G.ft.push(dt);
    if (G.ft.length >= 120) { const avg = G.ft.reduce((a, b) => a + b, 0) / G.ft.length; G.ft.length = 0; G.windows = (G.windows || 0) + 1; if (G.windows > 1 && avg > 0.024 && G.tierName !== 'low') stepDown(); else if (G.windows > 8) G.tierLocked = true; }
  }
}
function render() {
  G.dirty = false;
  if (G.final) { G.final.uniforms.uFade.value = G.fade; G.final.uniforms.uFrame.value = (G.final.uniforms.uFrame.value + 1) % 1000; }
  else if (G.renderer) G.renderer.toneMappingExposure = 1.05 * Math.max(0.02, G.fade);
  if (G.composer) G.composer.render(); else G.renderer.render(G.scene, G.camera);
  G.frames = (G.frames || 0) + 1;
}
function kick() { if (G.mode === 'gl' && !G.raf && !G.paused && !G.hidden) { G.last = now(); G.raf = requestAnimationFrame(loop); } G.dirty = true; }
function stepDown() {
  const nt = G.tierName === 'high' ? 'medium' : 'low';
  setTier(nt);
  try { W_.localStorage && localStorage.setItem('sl-tier', nt); } catch (e) { }
}
function setTier(nt) {
  if (!TIERS[nt] || nt === G.tierName) return;
  G.tierName = nt; G.tier = TIERS[nt];
  if (G.mode === 'gl') {
    if (G.tier.bloom > 0 && T.EffectComposer) { try { setupComposer(); } catch (e) { disposeComposer(); } } else disposeComposer();
    Object.values(G.benches).forEach(B => { if (B !== G.bench) B.dirty = true; });
    if (G.bench) { G.bench.dirty = true; ensureBuilt(G.bench, uiNow()); }
    resize();
  }
  SL.emit && SL.emit('quality-change', { tier: nt });
}

/* @@FALLBACK2D@@ */
/* ======================================================================
   21. Flat view without WebGL (DESIGN §4.7): Canvas2D behind the same API. Also the visual test bed.
   Blades: the cascade (three blades, streaks, triangles). Inlet & nozzle and Combustor: the section with the field.
   Engine: the strip drawn large, pickable.
   ====================================================================== */
const ZONE_OF_2D = { inlet: 'inlet', fan: 'fan', gearbox: 'fan', lpc: 'comp', ipc: 'comp', hpc: 'comp', comb: 'comb', hpt: 'turb', ipt: 'turb', lpt: 'turb', mixer: 'nozzle', afterburner: 'nozzle', nozzle: 'nozzle' };
function start2d() {
  const c = G.canvas; G.ctx2d = c && c.getContext ? c.getContext('2d') : null;
  if (!G.ctx2d) return;
  const u = uiNow(); G.benchId = u.workbench; G.part = u.part;
  const rs = () => draw2d(true);
  if (W_.ResizeObserver) { G.ro2 = new ResizeObserver(rs); G.ro2.observe(c); } else if (W_.addEventListener) W_.addEventListener('resize', rs);
  const pickAt = e => { const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; return (G.pick2d || []).find(p => x >= p.x0 && x <= p.x1 && y >= p.y0 && y <= p.y1); };
  c.addEventListener('pointerup', e => { if (G.mode !== '2d' || G.benchId !== 'engine' && !G.whole) return; const p = pickAt(e); SL.emit && SL.emit('scene-pick', { block: p ? p.id : null }); G.sel2d = p ? p.id : null; draw2d(true); });
  c.addEventListener('pointermove', e => { if (G.mode !== '2d' || G.benchId !== 'engine' && !G.whole) return; const p = pickAt(e), id = p ? p.id : null; if (id !== G.hov2d) { G.hov2d = id; c.style.cursor = id ? 'pointer' : ''; SL.emit && SL.emit('scene-hover', { block: id }); draw2d(true); } });
  draw2d(true);
}
/* a transform from world (x, y) to the safe rect, uniform scale, y up */
function fit2d(bb, pad) {
  const s = G.safe || defaultSafe(G.W, G.H), p = pad == null ? 12 : pad;
  const k = Math.min((s.w - 2 * p) / Math.max(1e-6, bb.x1 - bb.x0), (s.h - 2 * p) / Math.max(1e-6, bb.y1 - bb.y0));
  const cx = s.x + s.w / 2, cy = s.y + s.h / 2, mx = (bb.x0 + bb.x1) / 2, my = (bb.y0 + bb.y1) / 2;
  const f = (x, y) => [cx + (x - mx) * k, cy - (y - my) * k];
  f.k = k; return f;
}
function draw2d(force) {
  const c = G.canvas, x = G.ctx2d; if (!x || G.mode !== '2d') return;
  const t0 = now(); if (!force && t0 - G.lastDraw2d < 30) return; G.lastDraw2d = t0;
  const w = Math.max(1, c.clientWidth || 800), h = Math.max(1, c.clientHeight || 600), dpr = Math.min(2, W_.devicePixelRatio || 1);
  G.W = w; G.H = h; if (!G.safeFromUI || !G.safe) G.safe = defaultSafe(w, h);
  if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
  x.setTransform(dpr, 0, 0, dpr, 0, 0);
  const bg = x.createRadialGradient(w * 0.45, h * 0.45, 10, w * 0.45, h * 0.45, Math.max(w, h) * 0.75); bg.addColorStop(0, COL.glow); bg.addColorStop(1, COL.stage);
  x.fillStyle = bg; x.fillRect(0, 0, w, h);
  G.anchors2d = {}; G.pick2d = [];
  const u = uiNow(), d = designNow(), r = resultNow(), id = G.whole ? 'engine' : (G.benchId || u.workbench);
  try {
    if (id === 'blade') draw2dBlade(x, d, r, u);
    else if (id === 'duct') draw2dDuct(x, d, r, G.part === 'nozzle' || u.part === 'nozzle' ? 'nozzle' : 'inlet', u);
    else if (id === 'comb') draw2dComb(x, d, r);
    else draw2dEngine(x, d, r, u);
  } catch (e) { G.errors.push('2d: ' + e.message); }
  updateAria();
}
const ln2 = (x, pts, f) => { x.beginPath(); pts.forEach((p, i) => { const q = f(p[0], p[1]); i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); }); };
function arrow2d(x, a, b, col, wid) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (l < 2) return;
  const ux = dx / l, uy = dy / l, hl = Math.min(10, l * 0.35);
  x.strokeStyle = col; x.fillStyle = col; x.lineWidth = wid || 2; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0] - ux * hl * 0.8, b[1] - uy * hl * 0.8); x.stroke();
  x.beginPath(); x.moveTo(b[0], b[1]); x.lineTo(b[0] - ux * hl - uy * hl * 0.45, b[1] - uy * hl + ux * hl * 0.45); x.lineTo(b[0] - ux * hl + uy * hl * 0.45, b[1] - uy * hl - ux * hl * 0.45); x.closePath(); x.fill();
}
/* Blades: the cascade at the selected span, three blades, streaks through the passages, inlet triangle */
function draw2dBlade(x, d, r, u) {
  const part = ['fan', 'comp', 'turb'].includes(u.part) ? u.part : 'fan', row = rowOf(d, part), spec = bladeSpec(row, part);
  const s = { hub: 0.08, mid: 0.5, tip: 0.92 }[u.span] != null ? { hub: 0.08, mid: 0.5, tip: 0.92 }[u.span] : 0.5;
  const S0 = sectionAt(spec, s, 24, spec.turb ? 0.55 : 0), p = S0.p, pitch = TAU * p.r / row.count;
  const pr = partRes(r, part), sp = (Array.isArray(pr.span) ? pr.span : []).find(q => q && q.at === (u.span || 'mid')) || {};
  const stalled = !!pr.stalled, sep = clamp(fin(+pr.sepStart, 1), 0, 1);
  /* world: a (axial) to the right, b (tangential) up; blades at b = k * pitch */
  const ks = [-1, 0, 1], all = []; ks.forEach(k => S0.up.concat(S0.lo).forEach(q => all.push([q[0], q[1] + k * pitch])));
  const bb = { x0: Math.min(...all.map(q => q[0])) - 0.9 * p.chord, x1: Math.max(...all.map(q => q[0])) + 0.9 * p.chord, y0: Math.min(...all.map(q => q[1])) - 0.15 * pitch, y1: Math.max(...all.map(q => q[1])) + 0.15 * pitch };
  const f = fit2d(bb, 18);
  /* streaks: inlet direction from the relative inlet angle, then the camber line, then the exit angle */
  const beta1 = fin(+sp.beta1, p.stagger + 8) * (spec.turb ? -1 : 1), beta2 = fin(+sp.beta2, S0.outAngle);
  const le = S0.up[0], te = S0.up[S0.up.length - 1];
  const temp = partTemps(r, part);
  for (let k = -1; k <= 1; k++) for (let j = 0; j < 4; j++) {
    const off = (j + 0.5) / 4 * pitch + k * pitch, pts = [];
    const a0 = bb.x0, aL = le[0], tb = Math.tan(beta1 * DEG);
    for (let i = 0; i <= 12; i++) { const a = lerp(a0, aL, i / 12); pts.push([a, off + le[1] - (aL - a) * tb * 0.9 - pitch / 2]); }
    const n = S0.up.length; for (let i = 1; i < n; i++) { const m = [(S0.up[i][0] + S0.lo[i][0]) / 2, (S0.up[i][1] + S0.lo[i][1]) / 2]; pts.push([m[0], m[1] + off - pitch / 2]); }
    const tb2 = Math.tan(beta2 * DEG); for (let i = 1; i <= 12; i++) { const a = lerp(te[0], bb.x1, i / 12); pts.push([a, off + te[1] - pitch / 2 + (a - te[0]) * tb2]); }
    const col = css(tempRGB(lerp(temp[0], temp[1], 0.5)));
    x.lineWidth = 2; x.strokeStyle = col; x.globalAlpha = 0.75;
    const broken = (stalled || sep < 0.95) && j === 3;
    const sIdx = Math.round(12 + (n - 1) * sep);
    ln2(x, pts.slice(0, broken ? sIdx : pts.length), f); x.stroke();
    if (broken) { x.setLineDash([5, 6]); x.strokeStyle = '#c9ced4'; x.globalAlpha = 0.6; ln2(x, pts.slice(sIdx - 1).map((q, i) => [q[0], q[1] + Math.sin(i * 1.7) * pitch * 0.04 * (1 + (stalled ? 2 : 0))]), f); x.stroke(); x.setLineDash([]); }
    x.globalAlpha = 1;
  }
  /* the blades */
  ks.forEach(k => {
    x.beginPath(); S0.up.concat(S0.lo.slice().reverse()).forEach((q, i) => { const pp = f(q[0], q[1] + k * pitch); i ? x.lineTo(pp[0], pp[1]) : x.moveTo(pp[0], pp[1]); }); x.closePath();
    const g = x.createLinearGradient(...f(bb.x0, 0), ...f(bb.x1, 0)); g.addColorStop(0, '#9aa1aa'); g.addColorStop(1, '#6b727b');
    x.fillStyle = k === 0 ? '#c9ced4' : g; x.fill(); x.strokeStyle = '#1d2126'; x.lineWidth = 1; x.stroke();
  });
  /* inlet velocity triangle at the hero blade: C axial, U along -b, W = C - U */
  const U = fin(+sp.U, 300), cx = fin(+sp.cx, 160), sc = 0.55 * p.chord / Math.max(U, cx), o = [le[0] - 0.55 * p.chord, le[1] + 0.25 * pitch];
  const P = (a, b) => f(o[0] + a * sc, o[1] + b * sc);
  arrow2d(x, P(0, 0), P(cx, 0), COL.air, 2.5);
  arrow2d(x, P(cx, 0), P(cx, U * (spec.turb ? -1 : 1)), '#c9ced4', 2);
  arrow2d(x, P(0, 0), P(cx, U * (spec.turb ? -1 : 1)), COL.ink, 2.5);
  G.anchors2d['blade.hub'] = f(le[0], le[1] - pitch * 0.3); G.anchors2d['span.' + (u.span || 'mid')] = f(te[0], te[1]); G.anchors2d['blade.tip'] = f(le[0], le[1]);
  G.anchors2d['blade.handle'] = f(te[0], te[1]); G.anchors2d['blade.wheel'] = f(p.chord * 0, 0);
  G.describe2d = `${{ fan: 'Fan', comp: 'Compressor', turb: 'Turbine' }[part]} blade section at the ${u.span || 'mid'} span, flat view.${stalled ? ' The flow has broken away: stalled.' : sep < 0.95 ? ' The flow starts to leave the back of the blade.' : ''}`;
}
/* Inlet and nozzle: the wall in (x, r) mirrored about the axis, field painted between, shocks as lines */
function draw2dDuct(x, d, r, part, u) {
  const field = ['mach', 'pressure'].includes(u.field) ? u.field : 'temperature';
  if (part === 'nozzle') {
    const M = nozzleModel(d), F = nozzleFlow(d, r), De = 2 * M.rE, Lp = 3 * De;
    const bb = { x0: -0.8, x1: M.xE + Lp, y0: -1.25, y1: 1.25 }, f = fit2d(bb, 10);
    /* plume field */
    for (let i = 0; i < 80; i++) { const xx = lerp(M.xE, M.xE + Lp, i / 80), rr = plumeR(F, M, xx), q = F.prof(1), a = 1 - i / 80; x.fillStyle = css(fieldRGB(field, q)); x.globalAlpha = 0.5 * a; const p0 = f(xx, rr), p1 = f(xx + Lp / 80 + 0.01, -rr); x.fillRect(p0[0], p0[1], p1[0] - p0[0], p1[1] - p0[1]); }
    x.globalAlpha = 1;
    /* internal field */
    for (let i = 0; i < 60; i++) { const xx = lerp(M.x0, M.xE, i / 60), w = M.wallAt(xx), q = F.prof(clamp(xx / Math.max(0.3, M.xE), 0, 1)); x.fillStyle = css(fieldRGB(field, q)); x.globalAlpha = 0.8; const p0 = f(xx, w), p1 = f(xx + (M.xE - M.x0) / 60 + 0.005, -w); x.fillRect(p0[0], p0[1], p1[0] - p0[0], p1[1] - p0[1]); }
    x.globalAlpha = 1;
    const wall = []; for (let i = 0; i <= 50; i++) { const xx = lerp(M.x0, M.xE, i / 50); wall.push([xx, M.wallAt(xx)]); }
    [1, -1].forEach(sg => { x.strokeStyle = '#c9ced4'; x.lineWidth = 5; ln2(x, wall.map(p => [p[0], sg * (p[1] + 0.03)]), f); x.stroke(); });
    x.fillStyle = '#6e6862'; ln2(x, M.plug.concat(M.plug.slice().reverse().map(p => [p[0], -p[1]])), f); x.fill();
    if (F.count) { const s = F.spacingD * De; for (let i = 0; i < F.count; i++) { const xc = M.xE + s * (i + 0.5); if (xc > M.xE + Lp) break; const p = f(xc, 0), rr = M.rE * 0.45 * f.k; x.fillStyle = '#ff9a3c'; x.globalAlpha = Math.pow(0.78, i); x.beginPath(); x.moveTo(p[0] - rr * 0.8, p[1]); x.lineTo(p[0], p[1] - rr); x.lineTo(p[0] + rr * 0.8, p[1]); x.lineTo(p[0], p[1] + rr); x.closePath(); x.fill(); x.globalAlpha = 1; } }
    if (/shock/.test(F.regime) && M.cdi) { const xs = isFinite(F.shockX) ? lerp(0, M.xE, clamp(F.shockX, 0, 1)) : lerp(M.xT, M.xE, 0.55); x.strokeStyle = '#f4f1ea'; x.lineWidth = 2; ln2(x, [[xs, M.wallAt(xs)], [xs, -M.wallAt(xs)]], f); x.stroke(); G.anchors2d['nozzle.shock'] = f(xs, M.wallAt(xs) * 0.5); }
    G.anchors2d['nozzle.exit'] = f(M.xE, M.rE); G.anchors2d['nozzle.throat'] = f(M.xT, M.rT); G.anchors2d['nozzle.handle'] = f(M.xE, M.rE + 0.05); G.anchors2d['nozzle.plume'] = f(M.xE + Math.min(Lp, 2 * De), 0);
    G.describe2d = `Nozzle section, flat view. Jet ${F.regime}.`;
    return;
  }
  const M = inletModel(d), F = inletFlow(d, r);
  const bb = M.kind === 0 ? { x0: M.xHL - 0.6, x1: 0.85, y0: -M.rMax - 0.05, y1: M.rMax + 0.05 } : { x0: M.x0 - 0.3, x1: 0.85, y0: M.y0 - 0.2, y1: 1.1 };
  const f = fit2d(bb, 10), x0 = M.kind === 0 ? M.xHL : M.x0;
  for (let i = 0; i < 60; i++) {
    const xx = lerp(x0, 0, i / 60), q = F.prof(i / 60);
    const top = M.kind === 0 ? M.wallAt(xx) : sampleLine(M.upper, Math.max(xx, M.xC)) || 1, bot = M.kind === 0 ? -M.wallAt(xx) : sampleLine(M.lower, xx);
    x.fillStyle = css(fieldRGB(field, q)); x.globalAlpha = 0.75; const p0 = f(xx, top), p1 = f(xx + (0 - x0) / 60 + 0.005, bot); x.fillRect(p0[0], p0[1], p1[0] - p0[0], p1[1] - p0[1]);
  }
  x.globalAlpha = 1;
  if (M.kind === 0) {
    [1, -1].forEach(sg => { x.fillStyle = '#e9e6df'; ln2(x, M.loop.map(p => [p[0], sg * p[1]]), f); x.closePath(); x.fill(); });
    G.anchors2d['inlet.lip'] = f(M.xHL, M.rHL); G.anchors2d['inlet.throat'] = f(M.xTh, M.rTh); G.anchors2d['inlet.fan'] = f(0, 0.6);
  } else {
    x.fillStyle = '#737a83'; ln2(x, M.lowerBody, f); x.closePath(); x.fill(); x.fillStyle = '#5d636b'; ln2(x, M.upperBody, f); x.closePath(); x.fill();
    G.anchors2d['inlet.ramp'] = f(M.P1[0], M.P1[1]); G.anchors2d['inlet.handle'] = f(M.P1[0], M.P1[1]); G.anchors2d['inlet.lip'] = f(M.xC, M.yC);
  }
  /* shocks */
  if (F.M0 > 1) {
    x.strokeStyle = '#f4f1ea'; x.lineWidth = 2;
    if (M.kind > 0) {
      let Mx = F.M0, cum = 0; [[M.P0, M.r1]].concat(M.kind === 2 ? [[M.P1, M.r2]] : []).forEach(([P, th]) => { if (th <= 0.05 || Mx <= 1) return; const b = obliqueBeta(Mx, th / DEG * DEG), ang = (cum + (isFinite(b) ? b : 60)) * DEG; cum += th / DEG; const L = Math.max(0.3, (M.yC + 0.05 - P[1]) / Math.max(0.15, Math.sin(ang))); ln2(x, [P, [P[0] + L * Math.cos(ang), P[1] + L * Math.sin(ang)]], f); x.stroke(); Mx = obliqueM2(Mx, th / DEG * DEG, b) || 1; });
    }
    const xs = F.mode === 'spill' ? (M.kind === 0 ? M.xHL - 0.12 : M.xC - 0.1) : isFinite(F.shockX) ? lerp(M.kind === 0 ? M.xHL : M.xC, 0, clamp(F.shockX, 0, 1)) : (M.kind === 0 ? M.xTh : M.xT);
    const hh = M.kind === 0 ? M.wallAt(xs) : 0.6;
    ln2(x, [[xs, hh], [xs, M.kind === 0 ? -hh : M.y0 + 0.3]], f); x.stroke(); G.anchors2d['inlet.shock'] = f(xs, hh * 0.5);
  }
  G.describe2d = `${['Pitot', 'One-ramp', 'Two-ramp'][M.kind]} inlet section, flat view, Mach ${F.M0.toFixed(2)}.`;
}
/* Combustor: the liner section with the zone field, the flame, and the exit-plane streaks as a strip */
function draw2dComb(x, d, r) {
  const M = combModel(d), F = combFlow(d, r), cy = M.single ? 0 : M.rm;
  const bb = { x0: M.xDome - 0.35, x1: M.L + 0.3, y0: cy - M.half(0) - 0.35, y1: cy + M.half(0) + 0.35 }, f = fit2d(bb, 14);
  const n = 70, ny = 18;
  for (let i = 0; i < n; i++) for (let j = 0; j < ny; j++) {
    const xx = lerp(0, M.L, i / n), hh = M.half(xx), v = (j + 0.5) / ny, yy = cy - hh + 2 * hh * v;
    x.fillStyle = css(tempRGB(gasT2d(F, M, i / n, v))); const p0 = f(xx, yy + hh / ny), p1 = f(xx + M.L / n + 0.003, yy - hh / ny - 0.003); x.fillRect(p0[0], p0[1], p1[0] - p0[0], p1[1] - p0[1]);
  }
  const top = [], bot = []; for (let i = 0; i <= 40; i++) { const xx = lerp(0, M.L, i / 40); top.push([xx, cy + M.half(xx)]); bot.push([xx, cy - M.half(xx)]); }
  x.strokeStyle = '#c9963a'; x.lineWidth = 3; ln2(x, top, f); x.stroke(); ln2(x, bot, f); x.stroke();
  x.beginPath(); const c0 = f(0, cy), rr = M.half(0) * f.k; x.ellipse(c0[0], c0[1], Math.abs(M.xDome) * f.k, rr, 0, Math.PI / 2, Math.PI * 1.5); x.stroke();
  x.strokeStyle = '#5d636b'; x.lineWidth = 4; [1, -1].forEach(sg => { ln2(x, [[bb.x0 + 0.05, cy + sg * (M.half(0) + 0.22)], [bb.x1 - 0.05, cy + sg * (M.half(0) + 0.22)]], f); x.stroke(); });
  const nz = f(M.xDome - 0.04, cy); x.fillStyle = '#dfe3e8'; x.beginPath(); x.arc(nz[0], nz[1], 5, 0, TAU); x.fill();
  G.anchors2d['comb.exit'] = f(M.L, cy); G.anchors2d['comb.front'] = f(M.L * 0.12, cy); G.anchors2d['comb.primary'] = f(M.xPrim, cy + M.half(M.xPrim)); G.anchors2d['comb.dilution'] = f(M.xDil, cy + M.half(M.xDil)); G.anchors2d['comb.nozzle'] = nz; G.anchors2d['comb.handle'] = f(M.L, cy + M.half(M.L) + 0.05); G.anchors2d['comb.liner'] = f(M.L * 0.5, cy + M.half(M.L * 0.5));
  G.describe2d = `Combustor section, flat view. ${F.blown ? 'The flame is out.' : 'Front zone about ' + Math.round(F.prim) + ' °C.'}`;
}
/* the zone temperature model is shared with the 3D bench through combGasT */
function gasT2d(F, M, u, v) { return combGasT(F, M, u, v); }
/* Engine: the strip drawn large: gas path coloured by temperature, blocks outlined and pickable */
function draw2dEngine(x, d, r, u) {
  const L = engineLayout(d), Tm = engineTemps(L, r);
  const bb = { x0: L.xMin - 0.1, x1: L.xMax + 0.6, y0: -L.rMax - 0.05, y1: L.rMax + 0.05 }, f = fit2d(bb, 12);
  /* gas path fill */
  const n = 120;
  for (let i = 0; i < n; i++) {
    const xx = lerp(L.hasFan ? -L.inletLen : 0, L.noz.xE, i / n), rt = sampleLine(L.tip, xx), rh = sampleLine(L.hub, xx);
    x.fillStyle = css(tempRGB(Tm.at(xx))); x.globalAlpha = 0.8;
    const dx = (L.noz.xE - (L.hasFan ? -L.inletLen : 0)) / n + 0.003;
    [1, -1].forEach(sg => { const p0 = f(xx, sg * rt), p1 = f(xx + dx, sg * rh); x.fillRect(p0[0], Math.min(p0[1], p1[1]), p1[0] - p0[0], Math.abs(p1[1] - p0[1])); });
  }
  x.globalAlpha = 1;
  if (L.nac) { x.fillStyle = 'rgba(143,208,255,0.25)'; [1, -1].forEach(sg => { ln2(x, L.nac.inner.map(p => [p[0], sg * p[1]]).concat(L.cowl.slice().reverse().filter(p => p[0] <= L.nac.xB).map(p => [p[0], sg * p[1]])), f); x.closePath(); x.fill(); }); }
  /* skins */
  x.lineWidth = 2; x.strokeStyle = '#c9ced4';
  [1, -1].forEach(sg => { ln2(x, L.cowl.map(p => [p[0], sg * p[1]]), f); x.stroke(); ln2(x, L.tip.map(p => [p[0], sg * p[1]]), f); x.stroke(); ln2(x, L.hub.map(p => [p[0], sg * p[1]]), f); x.stroke(); if (L.nac) { ln2(x, L.nac.inner.map(p => [p[0], sg * p[1]]), f); x.stroke(); ln2(x, L.nac.outer.map(p => [p[0], sg * p[1]]), f); x.stroke(); } });
  /* blade rows as ticks */
  L.rows.forEach(rw => { x.strokeStyle = rw.kind === 'stator' ? '#8a9099' : rw.spool ? (COL[(rw.spool === 'fan' ? 'lp' : rw.spool.toLowerCase())] || '#c9ced4') : '#c9ced4'; x.lineWidth = Math.max(1.5, (rw.x1 - rw.x0) * f.k * 0.7); [1, -1].forEach(sg => { ln2(x, [[(rw.x0 + rw.x1) / 2, sg * rw.rh], [(rw.x0 + rw.x1) / 2, sg * rw.rt]], f); x.stroke(); }); });
  /* shafts */
  L.shafts.forEach(s => { x.strokeStyle = COL[s.id.toLowerCase()] || '#c9ced4'; x.lineWidth = 3; [1, -1].forEach(sg => { ln2(x, [[s.x0, sg * s.r], [s.x1, sg * s.r]], f); x.stroke(); }); });
  /* zones: pick boxes and outlines */
  const zones = {}; L.blocks.forEach(b => { const z = ZONE_OF_2D[b.id] || b.id, e = zones[z] || (zones[z] = { x0: 1e9, x1: -1e9, r: 0 }); e.x0 = Math.min(e.x0, b.x0); e.x1 = Math.max(e.x1, b.x1); e.r = Math.max(e.r, b.rOut); });
  const sel = u.selectedBlock || G.sel2d;
  Object.keys(zones).forEach(z => {
    const e = zones[z], p0 = f(e.x0, e.r), p1 = f(e.x1, -e.r);
    G.pick2d.push({ id: z, x0: p0[0], y0: p0[1], x1: p1[0], y1: p1[1] });
    G.anchors2d['block.' + z] = f((e.x0 + e.x1) / 2, e.r * 0.8);
    if (z === sel || z === G.hov2d) { x.strokeStyle = COL.accent; x.globalAlpha = z === sel ? 1 : 0.5; x.lineWidth = 2; x.strokeRect(p0[0], p0[1], p1[0] - p0[0], p1[1] - p0[1]); x.globalAlpha = 1; }
  });
  G.describe2d = 'Whole engine, flat view. ' + (L.hasFan ? 'Turbofan' : 'Turbojet') + ', pressure ratio ' + Math.round(L.opr) + '.';
}
function describe2d() { return G.describe2d || 'Showing the flat view on this device.'; }

/* ======================================================================
   22. selfTest (no WebGL needed): every bench for every preset, safe-rect fit, budgets, extreme sliders
   Returns [{name, ok, detail}]. With THREE loaded it also builds the 3D benches off screen.
   ====================================================================== */
function selfTest(opts) {
  opts = opts || {};
  const out = [], add = (name, ok, detail) => out.push({ name, ok: !!ok, detail: detail || '' });
  const D = (SL && SL.data) || W_.ShapeLabData || null;
  const base = clone_(designNow());
  const presets = [];
  try { if (SL.presets && SL.presets.design && D && D.ENGINE_PRESETS) D.ENGINE_PRESETS.forEach(p => { try { presets.push({ id: p.id, d: SL.presets.design(p.id) }); } catch (e) { add('preset ' + p.id, false, e.message); } }); } catch (e) { }
  if (!presets.length) presets.push({ id: 'default', d: base && Object.keys(base).length ? base : {} });
  /* extreme slider values: every numeric control at its min and max */
  const extremes = [];
  try {
    if (D && D.CONTROLS) Object.keys(D.CONTROLS).forEach(bench => D.CONTROLS[bench].forEach(c => {
      if (c.type || typeof c.min === 'undefined') return;
      const paths = c.path.includes('{part}') ? ['fan', 'comp', 'turb'].map(p => c.path.replace('{part}', p)) : [c.path];
      paths.forEach(p => { const mn = typeof c.min === 'object' ? Math.min(...Object.values(c.min)) : c.min, mx = typeof c.max === 'object' ? Math.max(...Object.values(c.max)) : c.max; extremes.push([p, mn], [p, mx]); });
    }));
  } catch (e) { add('controls', false, e.message); }
  /* pure layer: geometry has no NaN anywhere, for every preset and every extreme */
  const pureCheck = (d, tag) => {
    const bad = [];
    ['fan', 'comp', 'turb'].forEach(part => { const m = loftBlade(bladeSpec(rowOf(d, part), part), 5, 10, { rootCap: true }); if (meshHasNaN(m)) bad.push('blade ' + part); });
    try { const L = engineLayout(d); const vals = [].concat(...L.hub, ...L.tip, ...L.cowl, ...(L.nac ? L.nac.inner.concat(L.nac.outer) : [])); if (vals.some(v => !isFinite(v))) bad.push('engine lines'); if (L.xMax <= L.xMin) bad.push('engine length'); L.rows.forEach(r => { if (!(r.rt > r.rh) || !isFinite(r.x0)) bad.push('row ' + r.block); }); } catch (e) { bad.push('engine: ' + e.message); }
    try { const M = combModel(d); [0, 0.5, 1].forEach(u => { if (!isFinite(M.ro(u * M.L)) || !isFinite(M.ri(u * M.L))) bad.push('comb'); }); const F = combFlow(d, null); [0.1, 0.5, 0.9].forEach(u => { if (!isFinite(combGasT(F, M, u, 0.5))) bad.push('comb T'); }); } catch (e) { bad.push('comb: ' + e.message); }
    try { const N = nozzleModel(d); if (!isFinite(N.rE) || !isFinite(N.xE)) bad.push('nozzle'); const I = inletModel(d); if (I.loop && I.loop.some(p => !isFinite(p[0]) || !isFinite(p[1]))) bad.push('inlet'); } catch (e) { bad.push('duct: ' + e.message); }
    if (bad.length) add('geometry ' + tag, false, bad.join(', '));
    return bad.length === 0;
  };
  let okAll = true;
  presets.forEach(p => { okAll = pureCheck(p.d, p.id) && okAll; });
  add('geometry, every preset', okAll, presets.length + ' presets');
  let exOk = 0, exBad = 0;
  extremes.forEach(([path, v]) => { const d = clone_(presets[0].d); setPath_(d, path, v); if (pureCheck(d, path + '=' + v)) exOk++; else exBad++; });
  add('geometry, extreme slider values', exBad === 0, exOk + ' ok, ' + exBad + ' bad');
  /* 3D: build each bench for each preset (when THREE is here), check triangles, draws and the safe-rect fit */
  if (T && G.scene && G.mode === 'gl' && opts.gl !== false) {
    const keepDesign = SL.state.design, keepUI = Object.assign({}, SL.state.ui), keepBench = G.benchId, keepPart = G.part;
    const benches = [['blade', 'fan'], ['blade', 'comp'], ['blade', 'turb'], ['duct', 'inlet'], ['duct', 'nozzle'], ['comb', 'comb'], ['engine', 'engine']];
    const timings = [];
    try {
      presets.forEach(p => {
        SL.state.design = p.d;
        benches.forEach(([id, part]) => {
          const u = Object.assign(uiNow(), { workbench: id, part, pose: null });
          SL.state.ui.workbench = id; SL.state.ui.part = part;
          const B = getBench(id); if (!B) { add(id + ' ' + p.id, false, 'no bench'); return; }
          B.dirty = true; const t0 = now(); ensureBuilt(B, u); const ms = now() - t0;
          const vis = B.root.visible; B.root.visible = true;
          const tris = B.tris(), nan = B.nanCheck();
          const budget = G.tier.tri;
          (B.poses || []).forEach(pn => {
            try {
              const pose = B.pose(pn, isPortrait()), fit = fitPose(pose, G.W, G.H, G.safe, G.camera.clone());
              const cam = G.camera.clone(); placeCam(cam, fit.target, fit.az, fit.el, fit.dist, G.W, G.H, G.safe);
              cam.updateMatrixWorld(true); cam.updateProjectionMatrix();
              const v = new T.Vector3(); let outN = 0;
              pose.pts.forEach(q => { v.set(q[0], q[1], q[2]).project(cam); const sx = (v.x + 1) / 2 * G.W, sy = (1 - v.y) / 2 * G.H; if (sx < G.safe.x - 2 || sx > G.safe.x + G.safe.w + 2 || sy < G.safe.y - 2 || sy > G.safe.y + G.safe.h + 2) outN++; });
              if (outN > pose.pts.length * 0.01) add(`fit ${id}/${part} ${pn} ${p.id}`, false, outN + ' of ' + pose.pts.length + ' points outside the safe rect');
            } catch (e) { add(`fit ${id}/${part} ${pn} ${p.id}`, false, e.message); }
          });
          B.root.visible = vis;
          timings.push(ms);
          if (nan) add(`${id}/${part} ${p.id}`, false, nan + ' geometries with NaN');
          if (tris > budget) add(`${id}/${part} ${p.id}`, false, tris + ' triangles > ' + budget);
        });
      });
      add('3D build, every bench x preset', !out.some(o => !o.ok && /^(blade|duct|comb|engine)\//.test(o.name)), presets.length * benches.length + ' builds, slowest ' + Math.round(Math.max(...timings)) + ' ms');
      add('fit inside the safe rect', !out.some(o => !o.ok && /^fit /.test(o.name)), 'every pose');
      /* blade wheel rebuild time on a slider tick (target < 8 ms) */
      SL.state.design = presets[0].d; SL.state.ui.workbench = 'blade'; SL.state.ui.part = 'fan';
      const Bb = getBench('blade'); Bb.dirty = true; ensureBuilt(Bb, Object.assign(uiNow(), { workbench: 'blade', part: 'fan' }));
      const d2 = clone_(presets[0].d), ts = [];
      for (let i = 0; i < 8; i++) { setPath_(d2, 'rows.fan.stagger', 40 + i); SL.state.design = d2; const t0 = now(); Bb.onDesign(d2, ['rows.fan.stagger'], uiNow()); ts.push(now() - t0); }
      ts.sort((a, b) => a - b);
      add('blade rebuild on a slider tick', ts[Math.floor(ts.length / 2)] < 8 * (G.tierName === 'low' ? 1.5 : 1.5), 'median ' + ts[Math.floor(ts.length / 2)].toFixed(1) + ' ms');
    } catch (e) { add('3D', false, e.message); }
    SL.state.design = keepDesign; Object.assign(SL.state.ui, keepUI);
    Object.values(G.benches).forEach(B => { B.dirty = true; B.root.visible = false; });
    if (keepBench) { G.bench = null; activate(keepBench, Object.assign(uiNow(), { workbench: keepBench, part: keepPart }), 'cut'); }
  } else add('3D build', true, 'skipped (no WebGL here); pure geometry checked');
  /* the flat view draws every bench without throwing */
  try {
    const cv = D_.createElement('canvas'); cv.width = 400; cv.height = 300;
    const x = cv.getContext && cv.getContext('2d');
    if (x) {
      const keep = { c: G.canvas, x: G.ctx2d, m: G.mode, W: G.W, H: G.H, s: G.safe, b: G.benchId, p: G.part };
      G.canvas = cv; G.ctx2d = x; G.mode = '2d'; G.W = 400; G.H = 300; G.safe = defaultSafe(400, 300);
      const errs0 = G.errors.length;
      [['blade', 'fan'], ['blade', 'turb'], ['duct', 'inlet'], ['duct', 'nozzle'], ['comb', 'comb'], ['engine', 'engine']].forEach(([b, p]) => { G.benchId = b; G.part = p; draw2d(true); });
      const ok = G.errors.length === errs0;
      add('flat view, every bench', ok, ok ? '' : G.errors.slice(errs0).join('; '));
      G.canvas = keep.c; G.ctx2d = keep.x; G.mode = keep.m; G.W = keep.W; G.H = keep.H; G.safe = keep.s; G.benchId = keep.b; G.part = keep.p;
    }
  } catch (e) { add('flat view', false, e.message); }
  return out;
}
const clone_ = o => o == null ? o : JSON.parse(JSON.stringify(o));
function setPath_(o, path, v) { const ks = path.split('.'); let c = o; for (let i = 0; i < ks.length - 1; i++) { if (c[ks[i]] == null || typeof c[ks[i]] !== 'object') c[ks[i]] = {}; c = c[ks[i]]; } c[ks[ks.length - 1]] = v; }


/* ======================================================================
   30. Public API (DESIGN §11.5) and wiring
   ====================================================================== */
function waitForThree(ms) {
  return new Promise(res => {
    const t0 = now();
    const ok = () => W_.THREE && W_.THREE.WebGLRenderer && W_.THREE.OrbitControls;
    if (ok()) return res(true);
    const iv = setInterval(() => { if (ok()) { clearInterval(iv); res(true); } else if (now() - t0 > ms) { clearInterval(iv); res(!!(W_.THREE && W_.THREE.BufferGeometry)); } }, 50);
  });
}
function glAvailable(canvas) {
  try { const c = D_.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; }
}
function bindEvents() {
  if (G.bound || !SL.on) return; G.bound = true;
  SL.on('design-change', onDesignChange);
  SL.on('result', onResult);
  SL.on('workbench-change', onWorkbench);
  SL.on('view-change', onView);
  SL.on('select', onSelect);
  SL.on('compare-change', onCompare);
  SL.on('safe-rect', onSafe);
  SL.on('mode-change', onMode);
  /* every event that changes the picture restarts the loop if it was idle (reduced motion renders on demand) */
  ['design-change', 'result', 'workbench-change', 'view-change', 'select', 'compare-change', 'safe-rect', 'mode-change'].forEach(n => SL.on(n, () => kick()));
}
async function init(canvas, opts) {
  opts = opts || {};
  if (G.inited) return { mode: G.mode, tier: G.tierName };
  G.inited = true;
  if (W_.ShapeLab && W_.ShapeLab !== SL) { SL = W_.ShapeLab; SL.scene = API; }
  G.canvas = canvas || D_.getElementById('sl-canvas');
  const q = (W_.location && W_.location.search) || '';
  const mq = W_.matchMedia && W_.matchMedia('(prefers-reduced-motion: reduce)').matches;
  G.rm = opts.reducedMotion != null ? !!opts.reducedMotion : (/[?&]rm=1/.test(q) || !!mq || !!dget(SL, 'state.ui.reducedMotion', false));
  let stored = null; try { stored = W_.localStorage && localStorage.getItem('sl-tier'); } catch (e) { }
  G.tierName = detectTier(opts.tier || stored); G.tier = TIERS[G.tierName];
  const wantGL = opts.webgl !== false && !/[?&]nogl=1/.test(q);
  const haveThree = await waitForThree(6000);
  T = W_.THREE || null;
  if (T && T.ColorManagement) T.ColorManagement.legacyMode = false;
  G.W = Math.max(1, G.canvas.clientWidth || 800); G.H = Math.max(1, G.canvas.clientHeight || 600);
  G.safe = G.safe || defaultSafe(G.W, G.H);
  bindEvents();
  if (wantGL && haveThree && T.WebGLRenderer && glAvailable()) {
    try {
      G.mode = 'gl';
      buildStage(); makeRenderer();
      if (T.OrbitControls) {
        const c = new T.OrbitControls(G.camera, G.canvas);
        c.enablePan = false; c.enableDamping = !G.rm; c.dampingFactor = 0.08; c.rotateSpeed = 0.7; c.zoomSpeed = 0.8;
        c.minPolarAngle = 0.08; c.maxPolarAngle = Math.PI - 0.08;
        c.addEventListener('change', () => { G.dirty = true; kick(); });
        c.addEventListener('start', () => { G.interactT = now(); });
        G.controls = c;
      }
      bindPointer();
      resize();
      activate(uiNow().workbench, uiNow(), 'cut');
      if (W_.ResizeObserver) { G.ro = new ResizeObserver(() => { resize(); kick(); }); G.ro.observe(G.canvas); } else W_.addEventListener('resize', () => { resize(); kick(); });
      D_.addEventListener('visibilitychange', () => { G.hidden = D_.hidden; if (!G.hidden) kick(); });
      G.renderer.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); G.errors.push('context lost'); G.paused = true; });
      render(); kick();
      SL.emit && SL.emit('quality-change', { tier: G.tierName });
      return { mode: 'gl', tier: G.tierName };
    } catch (e) {
      console.error('[sl-scene] WebGL start failed, using the flat view', e); G.errors.push('gl: ' + e.message);
      try { G.renderer && G.renderer.dispose(); } catch (x) { }
      G.renderer = null; G.composer = null;
      /* a canvas that holds a WebGL context cannot give a 2D one: swap in a fresh canvas with the same id and classes */
      const nc = G.canvas.cloneNode(false); G.canvas.parentNode && G.canvas.parentNode.replaceChild(nc, G.canvas); G.canvas = nc;
    }
  }
  G.mode = '2d';
  start2d();
  SL.emit && SL.emit('quality-change', { tier: '2d' });
  return { mode: '2d', tier: '2d' };
}
function project(anchorId) {
  if (G.mode === '2d') { const a = G.anchors2d && G.anchors2d[anchorId]; return a ? { x: a[0], y: a[1], visible: true } : { x: 0, y: 0, visible: false }; }
  const B = G.bench; if (!B || !G.camera) return { x: 0, y: 0, visible: false };
  let p = B.anchors && B.anchors[anchorId];
  if (!p && B.anchor) p = B.anchor(anchorId);
  if (!p) return { x: 0, y: 0, visible: false };
  if (B.anchorRot && anchorId !== 'blade.wheel') { const a = B.anchorRot(); if (a) p = rotX(a)(p[0], p[1], p[2]); }
  if (G.camera.matrixWorldNeedsUpdate) G.camera.updateMatrixWorld();
  const v = new T.Vector3(p[0], p[1], p[2]).project(G.camera);
  const x = (v.x + 1) / 2 * G.W, y = (1 - v.y) / 2 * G.H;
  return { x, y, visible: v.z > -1 && v.z < 1 && x >= 0 && x <= G.W && y >= 0 && y <= G.H };
}
function snapshot() {
  try {
    if (G.mode === 'gl') { render(); return G.renderer.domElement.toDataURL('image/png'); }
    if (G.mode === '2d') { draw2d(true); return G.canvas.toDataURL('image/png'); }
  } catch (e) { }
  return null;
}
const API = {
  init, project, snapshot,
  setPaused(b) { G.paused = !!b; if (!G.paused) kick(); },
  resize() { resize(); kick(); },
  selfTest: (o) => selfTest(o),
  get mode() { return G.mode; }, get tier() { return G.tierName; },
  /* extras for the UI and for debugging (all optional) */
  setTier(t) { setTier(t); },
  stats() { const r = G.renderer && G.renderer.info && G.renderer.info.render; return { mode: G.mode, tier: G.tierName, bench: G.benchId, pose: G.bench && G.bench.poseName, tris: G.bench ? G.bench.tris() : 0, draws: r ? r.calls : null, gpuTris: r ? r.triangles : null, frames: G.frames, buildMs: G.bench && G.bench.buildMs, rebuildMs: G.bench && G.bench.S && G.bench.S.lastRebuildMs, errors: G.errors.slice(-10) }; },
  poses() { return G.bench ? G.bench.poses.slice() : []; },
  _G: G
};
SL.scene = API;
/* if sl-state.js replaces window.ShapeLab later, re-attach */
if (W_.addEventListener) W_.addEventListener('DOMContentLoaded', () => { const s = W_.ShapeLab; if (s && !s.scene) s.scene = API; });
})();
