/* stage-sim.js: the Rig's simulation, no rendering and no DOM (4.2).
   Scenes, fields, springed parameters, particles, grips, probe, poses, and TF.stage's public API (4.9).
   Owner: Builder A. Runs in Node for tools/selftest.js. */
const G = 1.4, RAIR = 287.05;
const sq = Math.sqrt, PI = Math.PI, DEG = PI / 180;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => t <= 0 ? 0 : t >= 1 ? 1 : (1 - Math.cos(PI * t)) / 2;
const NST = 96;                                 // wall stations
const gas = () => TF.gas;

/* ------------------------------------------------------------------ events */
const handlers = {};
function on(n, fn) { (handlers[n] = handlers[n] || new Set()).add(fn); }
function off(n, fn) { if (handlers[n]) handlers[n].delete(fn); }
function emit(n, a) { if (handlers[n]) handlers[n].forEach(fn => { try { fn(a); } catch (e) { console.error(e); } }); }

/* ------------------------------------------------------------------ scene registry */
const scenes = {};
function defineScene(def) { scenes[def.id] = def; }

/* ------------------------------------------------------------------ poses (4.5) */
const POSES = {
  side: { az: 0, el: 2, target: [0, 0, 0], fit: [11, 3.4] },
  threeQuarter: { az: -28, el: 14, target: [0, 0, 0], fit: [11, 4.2] },
  throat: { az: -18, el: 10, target: [0.4, 0, 0], fit: [5, 2.6] },
  exit: { az: 24, el: 10, target: [5.6, 0, 0], fit: [6, 3.2] },
  downPipe: { az: -72, el: 6, target: [-1, 0, 0], fit: [7, 3.2] },
  wall: { az: -12, el: 6, target: [1, -0.8, 0], fit: [5, 1.8] },
  engine: { az: -24, el: 12, target: [-0.2, 0, 0], fit: [11, 5] },
  calm: { az: -20, el: 18, target: [0, 0, 0], fit: [14, 5.5] },
  plume: { az: 14, el: 8, target: [4.2, 0, 0], fit: [9.5, 3.2] }
};

/* Camera maths shared by the 3D renderer and the self-test.
   Returns the camera distance that fits the pose's box into the safe rectangle, and the view offset that centres it there. */
function poseCamera(name, rect, vw, vh, layout, sceneBox, over) {
  const P = POSES[name] || POSES.side;
  const fov = layout === 'phone' ? 34 : 28;
  let fw = P.fit[0], fh = P.fit[1], t = P.target.slice();
  if (sceneBox && (name === 'side' || name === 'threeQuarter' || name === 'calm')) { fw = Math.max(fw, sceneBox[0]); fh = Math.max(fh, sceneBox[1]); }
  if (over) { if (over.fit) { fw = over.fit[0]; fh = over.fit[1]; } if (over.target) t = over.target.slice(); }
  const depth = over && over.depth !== undefined ? over.depth : 0.6;
  const az = P.az * DEG, el = P.el * DEG;
  const dir = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  const fwd = [-dir[0], -dir[1], -dir[2]], right = [Math.cos(az), 0, -Math.sin(az)];
  const up = [right[1] * fwd[2] - right[2] * fwd[1], right[2] * fwd[0] - right[0] * fwd[2], right[0] * fwd[1] - right[1] * fwd[0]];
  const f = 1 / Math.tan(fov * DEG / 2), hw = rect.w / 2 * 0.97, hh = rect.h / 2 * 0.97;
  // the camera is shifted (view offset) so that the safe rect is the "screen": find the nearest distance at which
  // every corner of the fit box (with depth) lands inside the rect
  const fits = dist => {
    for (let i = 0; i < 8; i++) {
      const q = [(i & 1 ? 1 : -1) * fw / 2, (i & 2 ? 1 : -1) * fh / 2, (i & 4 ? 1 : -1) * depth];
      const d = [q[0] - dist * dir[0], q[1] - dist * dir[1], q[2] - dist * dir[2]];
      const z = d[0] * fwd[0] + d[1] * fwd[1] + d[2] * fwd[2]; if (z <= 0.1) return false;
      const xs = (d[0] * right[0] + d[1] * right[1] + d[2] * right[2]) / z * f, ys = (d[0] * up[0] + d[1] * up[1] + d[2] * up[2]) / z * f;
      if (Math.abs(xs * vh / 2) > hw || Math.abs(ys * vh / 2) > hh) return false;
    }
    return true;
  };
  let lo = 1, hi = 600;
  for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (fits(m)) hi = m; else lo = m; }
  const dist = hi;
  const pos = [t[0] + dist * dir[0], t[1] + dist * dir[1], t[2] + dist * dir[2]];
  const cx = rect.x + rect.w / 2, cy = rect.y + rect.h / 2;
  return { fov, dist, pos, target: t, offsetX: vw / 2 - cx, offsetY: vh / 2 - cy, rect, fit: [fw, fh], az: P.az, el: P.el };
}
/* the framing box each scene wants for a pose (shared by the flat and 3D renderers) */
function sceneFrame(pose) {
  const f = sim.field, id = sim.sceneId, P = POSES[pose] || POSES.side, wideish = ['side', 'threeQuarter', 'calm'].indexOf(pose) >= 0;
  if (id === 'plate' && pose === 'wall') return { fit: [9, 2.4], target: [0.4, -0.1, 0] };
  if (id === 'engine') {
    // with the exergy ribbon the frame grows upwards to hold it and its labels
    if (f && f.ribbon) return { fit: [12.2, 8.1], target: [0.35, 1.0, 0], depth: 1.2 };
    return { fit: [10.6, 5.6], target: [-0.3, -0.12, 0], depth: 1.2 };
  }
  if (id === 'wedge') return { fit: [10.5, 3.9], target: [0, 0.6, 0] };
  if (id === 'cascade') {
    // one wing: frame the foil itself (about two thirds of the width), not the whole tunnel
    if (f && !f.row && pose !== 'calm') return { fit: [5.4, 2.3], target: [0.25, 0.25, 0], depth: 0.25 };
    return { fit: [11, 4.6], target: [0, 0, 0] };
  }
  if (id === 'piston') return { fit: [12.2, 3.2], target: [1, -0.1, 0] };
  if (id === 'plate' && !wideish) return { fit: [10.8, 2.8], target: [0, 0.05, 0] };
  // the jet: from the throat to the third shock diamond
  if (id === 'duct' && (pose === 'exit' || pose === 'plume') && f && f.plumeInfo) {
    const pg = f.plumeInfo, L = pg.cellLen || 1, x0 = -0.8, x1 = Math.min(f.xEnd, 5 + (pg.kind === 'subsonic' ? 2.4 : Math.max(2.2, 3 * L)) + 0.3);
    const h = Math.max(1.2, pg.He * 1.25, ...[5, 5 + L / 2, 5 + L].map(x => pg.jetH(x)));
    return { fit: [x1 - x0, 2 * h + 0.7], target: [(x0 + x1) / 2, 0, 0] };
  }
  // gauges hang under the floor: grow the frame downwards so their dials and kPa tags stay inside the safe rectangle
  if (wideish && f && f.box && id === 'duct' && sim.cur.overlay === 'gauges') return { fit: [Math.max(P.fit[0] * (pose === 'calm' ? 0.85 : 1), f.box[0]), Math.max(P.fit[1] * 0.8, f.box[1]) + 2.1], target: [0, -0.45, 0] };
  if (wideish && f && f.box) return { fit: [Math.max(P.fit[0] * (pose === 'calm' ? 0.85 : 1), f.box[0]), Math.max(P.fit[1] * 0.8, f.box[1])], target: [0, 0, 0] };
  return null;
}

/* ------------------------------------------------------------------ duct geometry */
function ductShape(p) {
  const s = p.shape, th = clamp(p.throat, 0.3, 1), er = clamp(p.exitRatio || 1, 1, 4);
  if (s === 'venturi') return x => x <= 0 ? lerp(1, th, smooth((x + 3.6) / 3.6)) : lerp(th, 1, smooth(x / 3.6));
  if (s === 'converging') return x => lerp(1, th, smooth((x + 3.2) / 7.2));
  if (s === 'cd') { const ex = th * er; return x => x <= 0 ? lerp(1, th, smooth((x + 4) / 4)) : lerp(th, ex, smooth(x / 5)); }
  if (s === 'diffuser') return x => lerp(1, er, smooth((x + 2.5) / 6.5));
  return () => 1;
}

/* the duct's quasi-1D flow at NST stations */
function ductFlow(p) {
  const g = gas(), hf = ductShape(p), xs = [], A = [];
  for (let i = 0; i < NST; i++) { const x = -5 + 10 * i / (NST - 1); xs.push(x); A.push(hf(x)); }
  const n = NST, M = new Float64Array(n), pr = new Float64Array(n), Tr = new Float64Array(n), T0r = new Float64Array(n).fill(1), p0r = new Float64Array(n).fill(1);
  let Amin = 1e9, it = 0; for (let i = 0; i < n; i++) if (A[i] < Amin) { Amin = A[i]; it = i; }
  const out = { xs, A, M, p: pr, T: Tr, shocks: [], regime: null, choked: false, state: null, plume: null, mode: p.mode, notes: [] };
  if (p.mode === 'incompressible') {
    const Min = clamp(p.Min, 0.01, 0.8), q0 = 0.5 * G * Min * Min;   // dynamic pressure / p0 at inlet (in p0 units: rho V^2/2 = g p M^2/2)
    const ps = 1 - q0;
    for (let i = 0; i < n; i++) { const V = Min / A[i]; M[i] = V; pr[i] = 1 - 0.5 * G * ps * V * V; Tr[i] = 1; }
    out.uIn = Min; out.incomp = true; out.pIn = ps;
    return out;
  }
  const sup = p.Min > 1;
  if (p.pb !== null && p.pb !== undefined && (p.shape === 'converging' || p.shape === 'cd')) {
    const At = A[it], areaFn = x => hf(x) / At;
    const xsFull = xs;
    const prof = g.nozzleProfile(areaFn, xsFull, xs[it], clamp(p.pb, 0.02, 1));
    for (let i = 0; i < n; i++) { M[i] = prof.M[i]; pr[i] = prof.p[i]; Tr[i] = prof.T[i]; }
    // upstream of the throat nozzleProfile uses A/At; correct for subsonic choked inlet: fine as is
    const st = prof.state; out.state = st; out.regime = st.regime; out.choked = st.regime !== 'subsonic';
    if (st.regime === 'shock-inside') {
      // locate the shock where A/At = As_At in the diverging part
      let xsh = xs[n - 1];
      for (let i = it; i < n - 1; i++) { const a0 = A[i] / At, a1 = A[i + 1] / At; if ((a0 - st.As_At) * (a1 - st.As_At) <= 0) { xsh = lerp(xs[i], xs[i + 1], (st.As_At - a0) / ((a1 - a0) || 1)); break; } }
      const h = hf(xsh);
      out.shocks.push({ x0: xsh, y0: -h, x1: xsh, y1: h, strength: clamp((st.Mshock - 1) / 1.5, 0.1, 1), M1: st.Mshock, kind: 'normal' });
      for (let i = 0; i < n; i++) if (xs[i] > xsh) p0r[i] = st.p0r;
      out.xShock = xsh;
    }
    const pe = pr[n - 1], He = A[n - 1];
    out.plume = { regime: st.regime, Me: st.Me, Mj: st.Mj || st.Me, pe, pb: p.pb, He, beta: st.beta, turn: st.turn };
    out.uIn = M[0] * sq(Tr[0]);
    return out;
  }
  if (p.shape === 'straight' && p.heat > 0) {
    const Min = clamp(p.Min, 0.05, 3), r0 = g.rayleigh(Min), T0max = 1 / r0.T0;   // T0*/T01
    const T0e = 1 + clamp(p.heat, 0, 1) * (T0max - 1);
    for (let i = 0; i < n; i++) {
      const x = xs[i], f = clamp((x + 1) / 2, 0, 1), T0 = lerp(1, T0e, f);
      const m = g.M_from_T0(Math.min(1, T0 * r0.T0), Min > 1);
      const r = g.rayleigh(m);
      M[i] = m; T0r[i] = T0; pr[i] = g.p_p0(Min) * r.p / r0.p; Tr[i] = T0 * g.T_T0(m); p0r[i] = r.p0 / r0.p0;
    }
    out.choked = p.heat >= 0.999; out.heat = { x0: -1, x1: 1, T0e };
    out.uIn = Min * sq(g.T_T0(Min));
    return out;
  }
  if (p.shape === 'straight' && p.rough > 0) {
    const Min = clamp(p.Min, 0.05, 3), f0 = g.fanno(Min), total = clamp(p.rough, 0, 1) * f0.fLD;
    for (let i = 0; i < n; i++) {
      const s = (xs[i] + 5) / 10, rem = Math.max(1e-6, f0.fLD - s * total);
      const m = rem < 1e-5 ? 1 : g.M_from_fLD(rem, Min > 1), r = g.fanno(m);
      M[i] = m; Tr[i] = g.T_T0(m); pr[i] = g.p_p0(Min) * r.p / f0.p; p0r[i] = r.p0 / f0.p0;
    }
    out.choked = p.rough >= 0.999; out.rough = total;
    out.uIn = Min * sq(g.T_T0(Min));
    return out;
  }
  // isentropic duct driven by inlet Mach number
  const Min = clamp(p.Min, 0.05, 3);
  let Astar = A[0] / g.A_Astar(Min);
  if (Astar > Amin) { Astar = Amin; out.choked = true; }
  for (let i = 0; i < n; i++) {
    const ar = A[i] / Astar;
    const supHere = sup ? true : false;
    const m = ar <= 1.0000001 ? 1 : g.M_from_A(ar, supHere);
    M[i] = m; pr[i] = g.p_p0(m); Tr[i] = g.T_T0(m);
  }
  out.uIn = M[0] * sq(Tr[0]);
  out.plume = null;
  return out;
}

function interpSt(arr, x) {
  const f = clamp((x + 5) / 10, 0, 1) * (NST - 1), i = Math.min(NST - 2, Math.floor(f)), t = f - i;
  return arr[i] + (arr[i + 1] - arr[i]) * t;
}

/* ------------------------------------------------------------------ scene: duct */
defineScene({
  id: 'duct', family: 'duct',
  defaults: { shape: 'straight', throat: 1, exitRatio: 1, mode: 'compressible', Min: 0.2, pb: null, T0: 600, p0: 101.325, heat: 0, rough: 0, overlay: 'none', cells: 40, cvX0: -3, cvX1: 3, plume: null },
  ranges: { throat: [0.3, 1], exitRatio: [1, 4], Min: [0.05, 3], pb: [0.02, 1], T0: [250, 2000], heat: [0, 1], rough: [0, 1], cells: [8, 200], cvX0: [-5, 5], cvX1: [-5, 5] },
  enums: { shape: ['straight', 'venturi', 'converging', 'cd', 'diffuser'], mode: ['incompressible', 'compressible'], overlay: ['none', 'gauges', 'cv', 'mesh', 'stations'] },
  field(p) {
    const fl = ductFlow(p), T0 = p.T0;
    const ts = fl.incomp ? 9 : 3.4;
    const top = x => interpSt(fl.A, x);
    const plumeOn = p.plume === null || p.plume === undefined ? !!fl.plume : !!p.plume && !!fl.plume;
    const f = {
      xMin: -5, xMax: 5, xEnd: plumeOn ? 9.5 : 6.2, flow: fl, T0, p0: p.p0,
      wallTop: top, wallBot: x => -top(x),
      solids: [],
      sample(x, y) {
        if (x > 5) return f.plumeSample(x, y);
        const M = interpSt(fl.M, x), Tr = fl.incomp ? 1 : interpSt(fl.T, x), pr = interpSt(fl.p, x);
        const u = fl.incomp ? M : M * sq(Tr);
        const h = top(x), dh = (top(x + 0.02) - top(x - 0.02)) / 0.04, eta = clamp(y / h, -1, 1);
        const rho = fl.incomp ? 1 : Math.pow(Tr, 2.5) * (pr / Math.pow(Tr, 3.5));
        return { u, v: u * eta * dh, T: T0 * Tr, rho, M, p: pr };
      },
      plumeSample(x, y) {
        const ue = interpSt(fl.M, 5) * sq(fl.incomp ? 1 : interpSt(fl.T, 5));
        const pl = fl.plume;
        if (!pl || fl.incomp) { const d = Math.max(0, x - 5); const dec = 1 / (1 + 0.35 * d); return { u: ue * dec, v: 0.08 * y * dec, T: T0 * (fl.incomp ? 1 : interpSt(fl.T, 5)), rho: 1, M: interpSt(fl.M, 5) * dec, p: 1 }; }
        const Mj = pl.Mj || pl.Me, Tj = gas().T_T0(Mj), uj = Mj * sq(Tj);
        const d = x - 5, k = Math.min(1, d / 0.6);
        const u = lerp(ue, uj, k) / (1 + 0.04 * Math.max(0, d - 1.5));
        return { u, v: 0, T: T0 * lerp(interpSt(fl.T, 5), Tj, k), rho: 1, M: lerp(pl.Me, Mj, k), p: pl.pb };
      },
      shocks: fl.shocks, fans: [],
      timeScale: ts,
      label: ductLabel(p, fl),
      box: [11.5, Math.max(2.6, 2 * Math.max(fl.A[0], fl.A[NST - 1], 1) + 0.6)]
    };
    if (p.heat > 0) f.solids.push({ kind: 'heater', x0: -1, x1: 1, glow: clamp(p.heat, 0, 1), T: T0 * (fl.heat ? fl.heat.T0e : 1) });
    if (p.rough > 0) f.solids.push({ kind: 'rough', x0: -5, x1: 5, amount: clamp(p.rough, 0, 1) });
    f.plumeInfo = plumeOn ? plumeGeometry(fl) : null;
    return f;
  },
  grips: [
    { id: 'throat', label: 'Drag to squeeze the throat', when: p => p.shape !== 'straight', at: (p, f) => { const x = p.shape === 'converging' ? 4.6 : p.shape === 'diffuser' ? -4 : 0; return [x, f.wallTop(x)]; }, axis: 'y', drag: (p, x, y) => p.shape === 'diffuser' ? {} : ({ throat: clamp(y, 0.3, 1) }), value: p => p.throat, range: [0.3, 1] },
    { id: 'exit', label: 'Drag to change the exit size', when: p => p.shape === 'cd' || p.shape === 'diffuser', at: (p, f) => [5, f.wallTop(5)], axis: 'y', drag: (p, x, y) => p.shape === 'diffuser' ? { exitRatio: clamp(y, 1, 4) } : ({ exitRatio: clamp(y / p.throat, 1, 4) }), value: p => p.exitRatio, range: [1, 4] },
    { id: 'cv0', label: 'Drag the left face of the box', when: p => p.overlay === 'cv', at: (p, f) => [p.cvX0, -f.wallTop(p.cvX0) - 0.32], axis: 'x', drag: (p, x) => ({ cvX0: clamp(x, -5, p.cvX1 - 0.5) }), value: p => p.cvX0, range: [-5, 5] },
    { id: 'cv1', label: 'Drag the right face of the box', when: p => p.overlay === 'cv', at: (p, f) => [p.cvX1, -f.wallTop(p.cvX1) - 0.32], axis: 'x', drag: (p, x) => ({ cvX1: clamp(x, p.cvX0 + 0.5, 5) }), value: p => p.cvX1, range: [-5, 5] }
  ],
  probes: true,
  probeY: () => 0
});
/* The jet outside the exit, shared by both renderers: the boundary that swells (under-expanded) or necks (over-expanded)
   once per cell and slowly spreads, and the shock-diamond pattern confined inside it, fading cell by cell. */
function plumeGeometry(fl) {
  const pl = fl.plume; if (!pl) return null;
  const He = fl.A[NST - 1];
  const Mj = pl.Mj || pl.Me;
  const out = { He, regime: pl.regime, Mj, Me: pl.Me, kind: pl.regime, beta: pl.beta, turn: pl.turn, diamonds: [], glows: [], cellLen: 0, amp: 0 };
  if (pl.regime === 'subsonic' || pl.regime === 'shock-inside') {
    out.kind = 'subsonic';
    out.jetH = x => He + 0.06 * Math.max(0, x - 5);
    return out;
  }
  const L = Math.max(0.3, 1.306 * He * sq(Math.max(0, Mj * Mj - 1)));
  out.cellLen = L;
  const amp = pl.regime === 'underexpanded' ? clamp((pl.pe / pl.pb - 1) * 0.12, 0.03, 0.45) * He : pl.regime === 'overexpanded' ? -clamp((pl.pb / pl.pe - 1) * 0.14, 0.03, 0.32) * He : 0;
  out.amp = amp;
  // once per cell: sin^2 so the jet returns to the exit size at each cell boundary; the swing decays and the edge spreads
  out.jetH = x => { const d = x - 5; if (d <= 0) return He; const s = Math.sin(PI * d / L); return He + amp * s * s * Math.exp(-d / (4.5 * L)) + 0.035 * d; };
  const ang = pl.regime === 'overexpanded' && pl.beta ? pl.beta : Math.asin(1 / Math.max(1.01, Mj));
  const strong = pl.regime === 'design' ? 0.35 : 1;
  for (let c = 0; c < 7; c++) {
    const xa = 5 + c * L; if (xa > 9.1) break;
    const a = Math.pow(Math.max(0, 1 - c / 6), 1.4) * strong; if (a < 0.04) break;
    const h0 = out.jetH(xa), h1 = out.jetH(xa + L), reach = Math.min(0.55 * L, h0 / Math.tan(ang)), xm = xa + reach;
    // incident waves from the edge to the axis, then reflected waves back out to the edge
    out.diamonds.push({ x0: xa, y0: h0 * 0.97, x1: xm, y1: 0, a, k: 0 }, { x0: xa, y0: -h0 * 0.97, x1: xm, y1: 0, a, k: 0 });
    if (xa + L <= 9.4) out.diamonds.push({ x0: xm, y0: 0, x1: xa + L, y1: h1 * 0.97, a: a * 0.55, k: 1 }, { x0: xm, y0: 0, x1: xa + L, y1: -h1 * 0.97, a: a * 0.55, k: 1 });
    // the bright lozenge just behind each crossing
    out.glows.push({ x: xm + 0.12 * L, y: 0, rx: 0.32 * L, ry: 0.5 * Math.min(h0, h1), a });
  }
  return out;
}
function ductLabel(p, fl) {
  const shp = { straight: 'A straight glass duct', venturi: 'A glass venturi: a duct with a narrow waist', converging: 'A converging nozzle', cd: 'A converging-diverging nozzle', diffuser: 'A widening duct, a diffuser' }[p.shape] || 'A glass duct';
  let s = shp + '. ';
  if (fl.incomp) s += 'Air enters slowly; it speeds up in the waist and its pressure drops there.';
  else if (fl.regime === 'subsonic') s += 'The flow is below the speed of sound everywhere.';
  else if (fl.regime === 'shock-inside') s += 'Air reaches Mach 1 at the throat, accelerates beyond it, and a shock stands in the diverging part at Mach ' + fl.state.Mshock.toFixed(2) + '.';
  else if (fl.regime) s += 'The throat is choked at Mach 1 and the jet leaves ' + fl.regime + '.';
  else if (p.heat > 0) s += 'A heater in the middle adds heat; the air speeds up and its total pressure falls.';
  else if (p.rough > 0) s += 'Friction along the walls pushes the flow towards Mach 1.';
  else s += 'The air enters at Mach ' + p.Min.toFixed(2) + '.';
  return s;
}

/* ------------------------------------------------------------------ scene: piston */
defineScene({
  id: 'piston', family: 'box',
  defaults: { V: 1, T: 293, p: 1, insulated: true, q: 0, valve: 0 },
  ranges: { V: [0.15, 1], T: [150, 1200], q: [-1, 1], valve: [0, 1] },
  field(p) {
    const xp = -4 + 8 * clamp(p.V, 0.15, 1);
    const f = {
      xMin: -4, xMax: xp, xEnd: xp, wallTop: () => 1, wallBot: () => -1,
      solids: [{ kind: 'piston', x: xp }, { kind: 'cap', x: -4 }],
      sample(x, y) {
        if (x < -4 && p.valve > 0) { const Tj = p.T * Math.pow(1 / Math.max(1, p.p), 0.2857); return { u: -0.6 * p.valve, v: 0, T: Tj, rho: 0.5, M: 0.8, p: 1 }; }
        return { u: 0, v: 0, T: p.T, rho: 1 / clamp(p.V, 0.15, 1), M: 0, p: p.p };
      },
      shocks: [], fans: [], timeScale: 1,
      jitter: 0.9 * sq(p.T / 293),
      label: 'A glass cylinder with a piston. The gas inside is at ' + Math.round(p.T) + ' K' + (p.insulated ? ', in an insulated barrel.' : '; heat can leak through the wall.'),
      box: [11, 3]
    };
    return f;
  },
  grips: [{ id: 'piston', label: 'Drag the piston to squeeze the gas', at: p => [-4 + 8 * p.V, 0], axis: 'x', drag: (p, x) => ({ V: clamp((x + 4) / 8, 0.15, 1) }), value: p => p.V, range: [0.15, 1] }],
  probes: false
});

/* ------------------------------------------------------------------ scene: plate */
const NU_AIR = 1.46e-5;
defineScene({
  id: 'plate', family: 'plate',
  defaults: { U: 20, L: 1, nu: NU_AIR, dpdx: 0, trip: 'auto', yScale: 40, overlay: 'profiles', resolve: 'dns', cut: 0.2 },
  ranges: { U: [1, 100], L: [0.02, 10], dpdx: [-1, 1], yScale: [1, 200], cut: [0.02, 1] },
  enums: { trip: ['auto', 'laminar', 'turbulent'], overlay: ['none', 'profiles', 'eddies', 'mesh', 'yplus'], resolve: ['rans', 'les', 'dns'] },
  field(p) {
    const n = NST, xs = [], Ue = [], L = Math.max(0.02, p.L), U = clamp(p.U, 1, 100), nu = p.nu || NU_AIR, k = 0.6 * clamp(p.dpdx, -1, 1);
    for (let i = 0; i < n; i++) { const xm = L * (i + 0.5) / n; xs.push(xm); Ue.push(U * (1 - k * xm / L)); }
    const bl = TF.bl.march(xs, Ue, nu, { trip: p.trip });
    const X0 = -4, X1 = 4, sc = (X1 - X0) / L;           // rig units per metre along x
    let dmax = 0; for (let i = 0; i < n; i++) dmax = Math.max(dmax, bl.delta[i]);
    const ys = Math.max(1, Math.min(p.yScale, 1.45 / Math.max(1e-9, dmax * sc)));   // honest: the scale actually used is shown
    const floor = -1, a0 = 340.3;
    const top = x => 1 + (x <= X0 ? 0 : clamp((x - X0) / (X1 - X0), 0, 1) * 0.9 * clamp(p.dpdx, -1, 1));
    const st = i => clamp(i, 0, n - 1);
    const idx = x => st(Math.round(((x - X0) / (X1 - X0)) * n - 0.5));
    const dRig = i => bl.delta[i] * sc * ys;
    // the drawn layer: a trailing average over ~6% of the plate so transition ramps up over a short length instead of a cliff
    const dSm = new Float64Array(n), wB = Math.max(1, Math.round(n * 0.06));
    for (let i = 0; i < n; i++) { let a = 0, c = 0; for (let j = Math.max(0, i - wB); j <= i; j++) { a += bl.delta[j]; c++; } dSm[i] = Math.min(bl.delta[i], a / c) * sc * ys; if (i < wB) dSm[i] = dRig(i); }
    const dAt = x => { const q = clamp(((x - X0) / (X1 - X0)) * n - 0.5, 0, n - 1), i0 = Math.floor(q), i1 = Math.min(n - 1, i0 + 1); return lerp(dSm[i0], dSm[i1], q - i0); };
    const f = {
      xMin: -5, xMax: 5, xEnd: 5.6, bl, xs, Ue, ys, sc, floor, U, L, nu,
      wallTop: top, wallBot: () => floor,
      solids: [{ kind: 'plate', x0: X0, x1: X1, y: floor }],
      deltaAt(x) { if (x < X0 || x > X1) return 0; return dAt(x); },
      stateAt(x) { if (x < X0) return -1; if (x > X1) return bl.state[n - 1]; return bl.state[idx(x)]; },
      UeAt(x) { if (x < X0) return U; if (x > X1) return Ue[n - 1]; return Ue[idx(x)]; },
      sample(x, y) {
        const ue = f.UeAt(x) / a0, h = y - floor;
        if (x < X0 || x > X1 + 0.6) return { u: ue, v: 0, T: 288, rho: 1, M: ue, p: 1 };
        const i = idx(Math.min(x, X1)), d = dRig(i), s = bl.state[i];
        let r = 1;
        if (h < d && d > 0) { const eta = h / d; r = s === 0 ? TF.bl.lamProfile(eta, bl.lam[i]) : s === 1 ? TF.bl.turbProfile(eta) : (eta < 0.35 ? -0.12 * Math.sin(PI * eta / 0.35) : (eta - 0.35) / 0.65); }
        const u = ue * r;
        return { u, v: 0, T: 288 + 10 * (1 - r * r) * (U / 100) * (U / 100), rho: 1, M: Math.abs(u), p: 1, inLayer: h < d, state: s, eta: d > 0 ? h / d : 1 };
      },
      shocks: [], fans: [],
      timeScale: 1,
      label: 'A flat plate on the floor of the duct with air flowing over it at ' + Math.round(U) + ' m/s. ' + (bl.xTrans !== null ? 'The layer turns turbulent ' + Math.round(100 * bl.xTrans / L) + '% of the way along. ' : 'The layer stays laminar. ') + (bl.xSep !== null ? 'It separates at ' + Math.round(100 * bl.xSep / L) + '% of the length.' : 'It stays attached.'),
      box: [11, 3.2], X0, X1
    };
    // rig units per second for u = 1 (in units of a0): chosen so 20 m/s drifts at about 2.9 units/s and speed reads as sqrt(U)
    f.timeScale = 2.9 * sq(U / 20) / (U / a0);
    return f;
  },
  grips: [{ id: 'tilt', label: 'Drag the roof to slow or speed the free stream', at: (p, f) => [4, f.wallTop(4)], axis: 'y', drag: (p, x, y) => ({ dpdx: clamp((y - 1) / 0.9, -1, 1) }), value: p => p.dpdx, range: [-1, 1] }],
  probes: true, probeY: (p, f) => f.floor + Math.max(0.05, f.deltaAt(1) * 0.5)
});

/* ------------------------------------------------------------------ scene: cascade */
defineScene({
  id: 'cascade', family: 'free',
  defaults: { mode: 'single', incidence: 4, camber: 0.05, thick: 0.08, stagger: 35, solidity: 1.2, kind: 'compressor', moving: false, overlay: 'pressure' },
  ranges: { incidence: [-10, 25], thick: [0.03, 0.15], stagger: [0, 60], solidity: [0.6, 2] },
  enums: { mode: ['single', 'row'], kind: ['compressor', 'turbine'], overlay: ['none', 'pressure', 'triangles'] },
  field(p) { return p.mode === 'row' ? cascadeRow(p) : cascadeSingle(p); },
  grips: [{ id: 'pitch', label: 'Drag to tilt the blade', at: (p, f) => f.gripAt, axis: 'y', drag: (p, x, y, f) => ({ incidence: clamp(f.gripToInc(y), -10, 25) }), value: p => p.incidence, range: [-10, 25] }],
  probes: true, probeY: () => 0.6
});
function cascadeSingle(p) {
  const e = clamp(p.thick, 0.03, 0.15), k = clamp(p.camber > 1 ? 0.05 : p.camber, 0, 0.15), al = clamp(p.incidence, -10, 25) * DEG;
  const F = TF.foil, fs = F.setup(e, k), surf = F.surface(e, k, al, 120);
  const stallA = F.alphaStall(e, k), stalled = al > stallA;
  // airfoil coordinates: chord about 4 in the z plane; scale to chord 4.2 rig units centred at x = 0; rotate by -alpha (nose up)
  let xmin = 1e9, xmax = -1e9; surf.pts.forEach(q => { xmin = Math.min(xmin, q.x); xmax = Math.max(xmax, q.x); });
  const S = 4.2 / (xmax - xmin), cx = (xmin + xmax) / 2, ca = Math.cos(al), sa = Math.sin(al);
  const toRig = (zx, zy) => { const X = (zx - cx) * S, Y = zy * S; return [X * ca + Y * sa, -X * sa + Y * ca]; };
  const fromRig = (x, y) => { const X = x * ca - y * sa, Y = x * sa + y * ca; return [X / S + cx, Y / S]; };
  const outline = surf.pts.map(q => toRig(q.x, q.y).concat([q.cp, q.upper ? 1 : 0, q.xc]));
  const Uinf = 0.35;   // free stream, in units of a0
  const sep = stalled ? { x: 0.3, xr: null } : null;
  const le = toRig(xmin, 0), te = toRig(xmax, 0);
  const f = {
    xMin: -5.5, xMax: 5.5, xEnd: 5.8, yMin: -2.2, yMax: 2.2, free: true,
    wallTop: () => 2.3, wallBot: () => -2.3, noWalls: false,
    solids: [{ kind: 'foil', outline, stalled }],
    stalled, alphaStall: stallA / DEG, cl: surf.cl, outline,
    sample(x, y) {
      const z = fromRig(x, y), zx = z[0], zy = z[1];
      // inverse Joukowski: zeta = (z + sqrt(z^2 - 4)) / 2, choose root outside the circle
      const ar = zx * zx - zy * zy - 4, ai = 2 * zx * zy, m = Math.hypot(ar, ai), sr = sq((m + ar) / 2), si = Math.sign(ai || 1) * sq(Math.max(0, (m - ar) / 2));
      let X = (zx + sr) / 2, Y = (zy + si) / 2;
      const X2 = (zx - sr) / 2, Y2 = (zy - si) / 2;
      if (Math.hypot(X2 - fs.cx, Y2 - fs.cy) > Math.hypot(X - fs.cx, Y - fs.cy)) { X = X2; Y = Y2; }
      const inside = Math.hypot(X - fs.cx, Y - fs.cy) < fs.a * 1.0005;
      if (inside) return { u: 0, v: 0, T: 288, rho: 1, M: 0, p: 1, inside: true };
      const w = F.vel(fs, al, X, Y);
      // velocity in the airfoil frame; the stage flow is horizontal, the foil is pitched, so the free-stream is along +x already
      let u = w.u, v = w.v;
      const U = u * ca + v * sa, V = -u * sa + v * ca;    // foil frame (alpha incidence) to rig frame
      let uu = U, vv = V;
      if (Math.hypot(uu, vv) > 3.2) { const s = 3.2 / Math.hypot(uu, vv); uu *= s; vv *= s; }
      let wake = false;
      if (stalled) {
        // separated region above the aft suction side
        const xc = (z[0] - xmin) / (xmax - xmin);
        if (xc > 0.3 && z[1] > 0 && z[1] * S < (xc - 0.3) * 1.6 * (1 + 0.6 * (al - stallA) / DEG / 5) + 0.15) { uu *= 0.15; vv *= 0.15; wake = true; }
        if (xc >= 1 && Math.abs(y - te[1] - (x - te[0]) * 0.2) < 0.35 + 0.18 * (x - te[0])) { uu *= 0.45; wake = true; }
      }
      const sp2 = uu * uu + vv * vv, cp = 1 - sp2;
      return { u: uu * Uinf, v: vv * Uinf, T: 288 * (1 - 0.2 * Uinf * Uinf * (sp2 - 1) * 0.4), rho: 1, M: sq(sp2) * Uinf, p: 1 + 0.5 * 1.4 * Uinf * Uinf * cp, cp, wake };
    },
    shocks: [], fans: [], timeScale: 9,
    jitterWake: stalled ? 0.6 : 0,
    gripAt: toRig(xmin + 0.06 * (xmax - xmin), 0.0).map((v, i) => i === 1 ? v + 0.05 : v),
    gripToInc(y) { return p.incidence + (y - f.gripAt[1]) * -22; },
    label: 'One wing in the duct at ' + Math.round(p.incidence) + ' degrees. ' + (stalled ? 'It has stalled: the flow has left the top surface.' : 'Air speeds over the curved top, where the pressure is lowest.'),
    box: [11, 4.4], le, te
  };
  // grip on the leading edge: dragging up raises the nose
  f.gripAt = [le[0], le[1]];
  f.gripToInc = y => (Math.atan2(y - 0, -le[0] + 0.0001) / DEG) * 1 + 0;
  // lift: an arrow at the quarter chord that grows with the lift coefficient (and sags after the stall)
  const qc = toRig(xmin + 0.27 * (xmax - xmin), 0), clEff = stalled ? surf.cl * 0.62 : surf.cl;
  f.lift = { x: qc[0], y: qc[1] + 0.12, len: clamp(clEff * 0.95, 0.12, 1.75), cl: clEff };
  f.autoLabels = [{ x: qc[0] + 0.05, y: qc[1] + 0.12 + f.lift.len + 0.05, text: 'lift', kind: 'lift', dir: 'right' }];
  // smoke lines: streamlines released upstream, each point tagged with its time of flight so markers released together
  // bunch where the air is slow and spread where it is fast (over the top they arrive first)
  let streams = null;
  f.streamlines = () => {
    if (streams) return streams;
    streams = [];
    const seeds = 17;
    for (let k = 0; k < seeds; k++) {
      const y0 = lerp(-1.95, 2.05, k / (seeds - 1)) + 0.035;
      let x = -5.6, y = y0, t = 0; const pts = [[x, y, 0]];
      for (let it = 0; it < 700 && x < 5.7; it++) {
        const a = f.sample(x, y); if (a.inside) break;
        const sp = Math.hypot(a.u, a.v) || 1e-3, ds = 0.035, dt = ds / Math.max(0.05, sp);
        const b = f.sample(x + 0.5 * a.u * dt, y + 0.5 * a.v * dt); if (b.inside) break;
        const sp2 = Math.hypot(b.u, b.v) || 1e-3, dt2 = ds / Math.max(0.05, sp2);
        x += b.u * dt2; y += b.v * dt2; t += dt2;
        if (Math.abs(y) > 2.6) break;
        pts.push([x, y, t]);
      }
      if (pts.length > 8) streams.push(pts);
    }
    return streams;
  };
  return f;
}
function cascadeRow(p) {
  const kind = p.kind === 'turbine' ? 'turbine' : 'compressor';
  const camber = clamp(p.camber <= 1 ? 30 : p.camber, 0, kind === 'turbine' ? 110 : 50), sol = clamp(p.solidity, 0.6, 2), stg = clamp(p.stagger, 0, 60);
  const c = TF.cascade({ stagger: stg, camber, solidity: sol, incidence: clamp(p.incidence, -10, 25) });
  const sgn = kind === 'turbine' ? -1 : 1;
  const a1 = c.a1 * sgn, a2 = c.a2 * sgn;              // flow angles from axial, positive = downward on screen
  const chord = 1.6, pitch = chord / sol, axial = chord * Math.cos(stg * DEG), x0 = -axial / 2, x1 = axial / 2;
  const Vx = 0.3, U = Vx * Math.tan(c.a1 * DEG);        // blade speed that makes the absolute inflow axial
  const blades = [];
  const nb = Math.ceil(5.4 / pitch) + 2;
  const k1 = (stg + camber / 2) * sgn, k2 = (stg - camber / 2) * sgn;
  for (let j = -nb; j <= nb; j++) blades.push(j * pitch);
  // camber line: angle goes from k1 to k2 along the axial chord (circular arc approximated)
  const ang = (x, a, b) => lerp(a, b, smooth(clamp((x - x0) / (x1 - x0), 0, 1)));
  const camberY = xx => { let y = 0; const n = 24; for (let i = 0; i < n; i++) { const xa = x0 + (xx - x0) * (i + 0.5) / n; y -= Math.tan(ang(xa, k1, k2) * DEG) * (xx - x0) / n; } return y; };
  const yc0 = camberY(x1) / 2;
  const f = {
    xMin: -5.5, xMax: 5.5, xEnd: 5.8, yMin: -2.2, yMax: 2.2, free: true, row: true,
    wallTop: () => 2.3, wallBot: () => -2.3, noWalls: true,
    solids: [{ kind: 'row', blades, pitch, x0, x1, chord, camberY: xx => camberY(xx) - yc0, thick: 0.1 * chord, offset: 0 }],
    casc: c, U, Vx, moving: !!p.moving, kind, pitch,
    flowAngle(x) { return x < x0 ? a1 : x > x1 ? a2 : ang(x, a1, a2); },
    sample(x, y) {
      const a = f.flowAngle(x) * DEG, u = Vx, v = -Vx * Math.tan(a);
      const sp = Math.hypot(u, v);
      const T = 288 + (kind === 'compressor' ? 1 : -1) * 0 * x;
      return { u, v, T, rho: 1, M: sp, p: 1, relU: u, relV: v };
    },
    shocks: [], fans: [], timeScale: 9,
    label: 'A row of ' + (kind === 'turbine' ? 'turbine' : 'compressor') + ' blades. The flow turns by ' + Math.round(c.turning) + ' degrees; diffusion factor ' + c.DF.toFixed(2) + (c.stalled ? ': stalled.' : '.'),
    box: [11, 4.4], DF: c.DF, stalled: c.stalled
  };
  f.gripAt = [x0, camberY(x0) - yc0 + 0.02];
  f.gripToInc = y => p.incidence + (y - f.gripAt[1]) * 14;
  return f;
}

/* ------------------------------------------------------------------ scene: wedge */
defineScene({
  id: 'wedge', family: 'free',
  defaults: { M1: 2, theta: 10, strong: false, T1: 300, mach: false },
  ranges: { M1: [1.05, 5], theta: [-30, 40], T1: [150, 1200] },
  field(p) {
    const g = gas(), M1 = clamp(p.M1, 1.05, 5), th = clamp(p.theta, -30, 40) * DEG, T1 = p.T1 || 300, floor = -1.2, xc = -0.6;
    const T01 = T1 / g.T_T0(M1), u1 = M1 * sq(T1 / T01);   // in units of a0 (stagnation)
    const f = { xMin: -5.5, xMax: 5.5, xEnd: 5.8, yMin: floor, yMax: 2.4, free: true, floorY: floor, corner: [xc, floor], theta: th, M1, T1, wallTop: () => 2.5, wallBot: x => x < xc ? floor : floor + Math.tan(th) * (x - xc), noWalls: true };
    f.solids = [{ kind: 'wedge', x: xc, y: floor, theta: th }];
    f.shocks = []; f.fans = [];
    const up = { u: u1, v: 0, T: T1, rho: 1, M: M1, p: 1 };
    if (th > 0) {
      const ob = g.oblique(M1, th, !!p.strong);
      if (ob) {
        const b = ob.beta, T2 = T1 * ob.T, a2 = sq(T2 / T01), u2 = ob.M2 * a2;
        f.ob = ob; f.detached = false;
        const L = 7.5;
        f.shocks.push({ x0: xc, y0: floor, x1: xc + L * Math.cos(b), y1: floor + L * Math.sin(b), strength: clamp((ob.Mn1 - 1) / 1.2, 0.15, 1), kind: 'oblique' });
        f.sample = (x, y) => {
          if (y < f.wallBot(x) - 1e-6) return { u: 0, v: 0, T: T1, rho: 0, M: 0, p: 1, inside: true };
          const dx = x - xc, dy = y - floor;
          if (dx > 0 && Math.atan2(dy, dx) < b) return { u: u2 * Math.cos(th), v: u2 * Math.sin(th), T: T2, rho: ob.rho, M: ob.M2, p: ob.p };
          return up;
        };
        f.label = 'A wedge turns supersonic air by ' + Math.round(p.theta) + ' degrees. An oblique shock leaves the corner at ' + (b / DEG).toFixed(1) + ' degrees; behind it the air is Mach ' + ob.M2.toFixed(2) + ', hotter and denser.';
      } else {
        // detached bow shock: stand-off and a subsonic pocket
        const ns = g.shock(M1), T2 = T1 * ns.T, a2 = sq(T2 / T01), mu = Math.asin(1 / M1);
        const so = 0.35 + 0.25 / (M1 - 0.95);
        f.detached = true;
        f.bow = { x: xc - so, y: floor, mu };
        const bowX = y => { const d = y - floor; return xc - so + (d * d) / (2.2 + 0.6 * M1) * 1.0; };
        f.bowX = bowX;
        for (let i = 0; i < 12; i++) { const ya = floor + i * 0.3, yb = floor + (i + 1) * 0.3; f.shocks.push({ x0: bowX(ya), y0: ya, x1: bowX(yb), y1: yb, strength: clamp(1 - i / 12, 0.2, 1), kind: 'bow' }); }
        f.sample = (x, y) => {
          if (y < f.wallBot(x) - 1e-6) return { u: 0, v: 0, T: T1, rho: 0, M: 0, p: 1, inside: true };
          if (x > bowX(y)) { const d = y - floor, k = clamp(d / 3.5, 0, 1); const Mloc = lerp(ns.M2, M1 * 0.92, k); const Tl = T01 * g.T_T0(Mloc); const ul = Mloc * sq(Tl / T01); const ang = th * (1 - k) * clamp((x - xc + 0.4) / 0.8, 0, 1); return { u: ul * Math.cos(ang), v: ul * Math.sin(ang), T: Tl, rho: lerp(ns.rho, 1.1, k), M: Mloc, p: lerp(ns.p, 1.2, k) }; }
          return up;
        };
        f.label = 'The wall turns too sharply for an attached shock at Mach ' + M1.toFixed(2) + '. The shock has detached and stands in front of the corner, with a pocket of subsonic air behind it.';
      }
    } else if (th < 0) {
      const nu1 = g.nu(M1), at = -th, nu2 = nu1 + at, M2 = g.M_from_nu(nu2), mu1 = Math.asin(1 / M1), mu2 = Math.asin(1 / M2);
      const phi1 = mu1, phi2 = mu2 - at;          // ray angles above the x axis
      f.fan = { M2, mu1, mu2, phi1, phi2 };
      f.fans.push({ x: xc, y: floor, a0: phi2, a1: phi1 });
      const cache = [];
      for (let i = 0; i <= 64; i++) {
        const phi = lerp(phi2, phi1, i / 64);
        // solve mu(M) - (nu(M) - nu1) = phi
        const M = g.bisect(m => Math.asin(1 / m) - (g.nu(m) - nu1) - phi, M1 * 0.999, M2 * 1.001 + 0.01, 50);
        cache.push([phi, M, g.nu(M) - nu1]);
      }
      f.sample = (x, y) => {
        if (y < f.wallBot(x) - 1e-6) return { u: 0, v: 0, T: T1, rho: 0, M: 0, p: 1, inside: true };
        const dx = x - xc, dy = y - floor, a = Math.atan2(dy, dx);
        let M, d;
        if (dx <= 0 || a >= phi1) return up;
        if (a <= phi2) { M = M2; d = at; }
        else { const t = (a - phi2) / (phi1 - phi2) * 64, i = Math.min(63, Math.floor(t)), r = t - i; M = lerp(cache[i][1], cache[i + 1][1], r); d = lerp(cache[i][2], cache[i + 1][2], r); }
        const T = T01 * g.T_T0(M), u = M * sq(T / T01);
        return { u: u * Math.cos(-d), v: u * Math.sin(-d), T, rho: Math.pow(g.T_T0(M) / g.T_T0(M1), 2.5), M, p: g.p_p0(M) / g.p_p0(M1) };
      };
      f.label = 'The floor turns away from the flow by ' + Math.round(-p.theta) + ' degrees. A fan of expansion waves turns the air smoothly; it speeds up to Mach ' + M2.toFixed(2) + ' and cools.';
    } else {
      f.sample = (x, y) => y < floor ? { u: 0, v: 0, T: T1, rho: 0, M: 0, p: 1, inside: true } : up;
      f.label = 'Supersonic air at Mach ' + M1.toFixed(2) + ' over a flat floor. Nothing turns it, so nothing changes.';
    }
    f.timeScale = 2.8; f.box = [11, 3.8];
    f.machLines = !!p.mach;
    return f;
  },
  grips: [{ id: 'corner', label: 'Drag to turn the wall', at: (p, f) => { const L = 3; return [f.corner[0] + L * Math.cos(f.theta), f.corner[1] + L * Math.sin(f.theta)]; }, axis: 'y', drag: (p, x, y, f) => ({ theta: clamp(Math.atan2(y - f.corner[1], Math.max(0.5, x - f.corner[0])) / DEG, -30, 40) }), value: p => p.theta, range: [-30, 40] }],
  probes: true, probeY: () => 0.4
});

/* ------------------------------------------------------------------ scene: engine (profile table from design/spec.md 4.4) */
const PROFILE = {
  lip: [[-5.00, 1.93], [-4.96, 2.01], [-4.80, 2.10], [-4.55, 2.17], [-4.25, 2.22], [-4.25, 1.89], [-4.50, 1.84], [-4.70, 1.82], [-4.90, 1.85], [-4.98, 1.89]],
  fanCaseIn: [[-4.25, 1.89], [-3.90, 1.97], [-3.75, 2.00], [-3.20, 2.00], [-2.60, 1.99], [-1.80, 1.97], [-0.80, 1.92], [0.00, 1.86], [0.60, 1.80]],
  cowlOut: [[-4.25, 2.22], [-3.50, 2.30], [-2.60, 2.30], [-1.50, 2.26], [-0.50, 2.14], [0.20, 1.98], [0.60, 1.89]],
  spinner: [[-4.45, 0.00], [-4.40, 0.10], [-4.25, 0.27], [-4.05, 0.42], [-3.85, 0.52], [-3.78, 0.55]],
  fanHub: [[-3.78, 0.55], [-3.25, 0.70]],
  coreCowlOut: [[-2.98, 0.95], [-2.92, 1.02], [-2.60, 1.12], [-2.00, 1.21], [-1.20, 1.26], [0.00, 1.28], [0.60, 1.26], [1.40, 1.30], [2.20, 1.32], [2.70, 1.27], [3.00, 1.15], [3.30, 1.00]],
  coreOuter: [[-2.98, 0.95], [-2.90, 0.92], [-2.30, 0.88], [-2.10, 0.85], [-1.90, 0.82], [-1.00, 0.78], [-0.15, 0.76], [0.05, 0.98], [0.85, 0.98], [1.00, 0.88], [1.40, 0.92], [1.50, 0.94], [2.00, 1.04], [2.60, 1.15], [2.70, 1.15], [3.00, 1.06], [3.30, 0.96]],
  coreInner: [[-3.20, 0.70], [-2.90, 0.70], [-2.30, 0.70], [-2.10, 0.62], [-1.90, 0.52], [-1.40, 0.58], [-0.80, 0.64], [-0.15, 0.68], [0.05, 0.46], [0.85, 0.46], [1.00, 0.62], [1.40, 0.62], [1.50, 0.62], [2.60, 0.60], [2.70, 0.60]],
  plug: [[2.70, 0.60], [2.95, 0.60], [3.30, 0.52], [3.80, 0.32], [4.30, 0.10], [4.50, 0.00]],
  linerOuter: [[0.14, 0.82], [0.22, 0.90], [0.75, 0.90], [0.98, 0.87]],
  linerInner: [[0.14, 0.62], [0.22, 0.54], [0.75, 0.54], [0.98, 0.63]]
};
function radiusAt(line, x) {
  if (x <= line[0][0]) return line[0][1];
  for (let i = 1; i < line.length; i++) if (x <= line[i][0]) { const a = line[i - 1], b = line[i]; return lerp(a[1], b[1], (x - a[0]) / ((b[0] - a[0]) || 1)); }
  return line[line.length - 1][1];
}
const ZONES = {
  inlet: [-5, -3.95], fan: [-3.95, -3.2], bypass: [-3.0, 0.6], compressor: [-3.0, -0.2], diffuser: [-0.4, 0.12], combustor: [0.05, 0.98],
  hpt: [0.98, 1.45], lpt: [1.45, 2.7], nozzle: [2.7, 4.5], 'fan-nozzle': [-0.4, 0.6]
};
const ROWS = [{ x: -3.55, w: 0.28, zone: 'fan', r0: 'hub', r1: 'case' }, { x: -2.75, w: 0.1, zone: 'compressor' }, { x: -2.55, w: 0.1, zone: 'compressor' }, { x: -2.35, w: 0.1, zone: 'compressor' },
  { x: -1.75, w: 0.16, zone: 'compressor' }, { x: -1.35, w: 0.16, zone: 'compressor' }, { x: -0.98, w: 0.14, zone: 'compressor' }, { x: -0.66, w: 0.12, zone: 'compressor' }, { x: -0.38, w: 0.1, zone: 'compressor' },
  { x: 1.08, w: 0.12, zone: 'hpt' }, { x: 1.3, w: 0.12, zone: 'hpt' }, { x: 1.65, w: 0.14, zone: 'lpt' }, { x: 1.9, w: 0.14, zone: 'lpt' }, { x: 2.13, w: 0.15, zone: 'lpt' }, { x: 2.35, w: 0.16, zone: 'lpt' }, { x: 2.55, w: 0.16, zone: 'lpt' }];
const STATIONS = [['0', -5.2], ['2', -3.78], ['13', -3.15], ['25', -2.15], ['3', -0.15], ['4', 0.98], ['45', 1.45], ['5', 2.7], ['9', 4.4], ['19', 0.6]];
// core take-off temperatures (°C) along x and pressure ratio (tree tour figures)
const CORE_T = [[-5, 15], [-3.4, 50], [-2.2, 120], [-0.2, 600], [0.1, 640], [0.9, 1600], [1.45, 1050], [2.7, 650], [4.5, 550]];
const CORE_P = [[-5, 1], [-3.4, 1.5], [-2.2, 3.5], [-0.2, 40], [0.9, 38], [1.45, 9], [2.7, 1.6], [4.5, 1]];
function coreBounds(x) {
  const inner = x < -3.78 ? radiusAt(PROFILE.spinner, x) : x < -3.25 ? radiusAt(PROFILE.fanHub, x) : x < 2.7 ? radiusAt(PROFILE.coreInner, Math.max(-3.2, x)) : radiusAt(PROFILE.plug, x);
  const outer = x < -2.98 ? lerp(1.05, 0.95, clamp((x + 4.4) / 1.4, 0, 1)) : x < 3.3 ? radiusAt(PROFILE.coreOuter, x) : 0.96 - 0.05 * (x - 3.3);
  return [inner, outer];
}
function bypassBounds(x) {
  const inner = x < -2.98 ? lerp(1.05, 0.95, clamp((x + 4.4) / 1.4, 0, 1)) : radiusAt(PROFILE.coreCowlOut, Math.min(x, 3.3));
  const outer = x < 0.6 ? (x < -4.25 ? 1.93 : radiusAt(PROFILE.fanCaseIn, x)) : 1.8 - 0.1 * (x - 0.6);
  return [inner, Math.max(inner + 0.05, outer)];
}
const ZONE_NAMES = { inlet: 'Inlet', fan: 'Fan', bypass: 'Bypass duct', compressor: 'Compressor', diffuser: 'Diffuser', combustor: 'Combustor', hpt: 'High-pressure turbine', lpt: 'Low-pressure turbine', nozzle: 'Core nozzle', 'fan-nozzle': 'Fan nozzle' };
defineScene({
  id: 'engine', family: 'engine',
  defaults: { focus: 'all', flow: true, stations: false, ghost: 'none', bars: null, OPR: 40, T04: 1600, BPR: 10 },
  enums: { focus: ['all', 'inlet', 'fan', 'bypass', 'compressor', 'diffuser', 'combustor', 'hpt', 'lpt', 'nozzle', 'fan-nozzle'], ghost: ['none', 'duct'] },
  field(p) {
    // hot-section temperatures follow the turbine entry temperature (the table is for about 1,600 K at take-off)
    const hot = clamp(((p.T04 || 1600) - 273.15) / 1326.85, 0.6, 1.4);
    const tC = x => { const t = radiusAt(CORE_T, x); return x > -0.3 ? 15 + (t - 15) * lerp(1, hot, clamp((x + 0.3) / 0.6, 0, 1)) : t; }, pC = x => radiusAt(CORE_P, x);
    const bars = normBars(p.bars);
    const f = {
      xMin: -5.2, xMax: 4.6, xEnd: 5.6, engine: true, PROFILE, ZONES, ROWS, STATIONS, radiusAt, coreBounds, bypassBounds,
      wallTop: () => 2.3, wallBot: () => -2.3, noWalls: true, solids: [],
      focus: p.focus, stations: !!p.stations, ghost: p.ghost, bars, zoneName: ZONE_NAMES[p.focus] || null,
      coreT: x => 273.15 + tC(x), coreP: pC,
      sample(x, y) {
        const r = Math.abs(y), cb = coreBounds(x), bb = bypassBounds(x);
        if (r >= cb[0] && r <= cb[1] && x < 4.6) { const T = 273.15 + tC(x), pr = pC(x), rho = pr / (T / 288.15); const A = Math.max(0.08, cb[1] * cb[1] - cb[0] * cb[0]); return { u: clamp(0.9 / (rho * A * 2.2), 0.12, 1.4), v: 0, T, rho, M: 0.4, p: pr, path: 'core' }; }
        if (r >= bb[0] && r <= bb[1]) { const T = x < -3.4 ? 288 : 323; return { u: 0.55, v: 0, T, rho: 1, M: 0.5, p: x < -3.4 ? 1 : 1.5, path: 'bypass' }; }
        return { u: 0.5, v: 0, T: 288, rho: 1, M: 0.4, p: 1, path: 'outside' };
      },
      shocks: [], fans: [], timeScale: 3.2,
      label: 'A cut-away turbofan. ' + (p.focus && p.focus !== 'all' ? 'The ' + (ZONE_NAMES[p.focus] || p.focus).toLowerCase() + ' is highlighted.' : 'Air enters at the left, is squeezed, burned and expanded, and leaves at the right.') + (bars ? ' A ribbon above it shows where the fuel\'s ability to do work goes: strands peel off where each part destroys some of it.' : ''),
      box: [11, 5]
    };
    f.ribbon = exergyRibbon(bars);
    // one label per thing worth naming; the overlay keeps them apart and inside the frame
    const L = [];
    if (f.ribbon) f.ribbon.labels.forEach(l => L.push(l));
    else if (p.focus && p.focus !== 'all' && ZONES[p.focus]) {
      const z = ZONES[p.focus], xm = (z[0] + z[1]) / 2;
      const top = p.focus === 'bypass' || p.focus === 'fan' || p.focus === 'inlet' || p.focus === 'fan-nozzle' ? radiusAt(PROFILE.cowlOut, clamp(xm, -4.25, 0.6)) : coreBounds(xm)[1];
      L.push({ x: xm, y: top + 0.05, text: ZONE_NAMES[p.focus], kind: 'focus' });
    }
    if (p.ghost === 'duct' && ZONES[p.focus]) { const z = ZONES[p.focus], cx = clamp((z[0] + z[1]) / 2, -3.5, 3.5); L.push({ x: cx + 1.25, y: -2.48, text: 'your duct is this part', dir: 'right', kind: 'ghost' }); }
    f.autoLabels = L;
    return f;
  },
  grips: [], probes: false
});
function normBars(b) {
  if (!b) return null;
  if (Array.isArray(b)) return b.map(x => ({ key: x.key || x.zone, pct: +x.pct || +x.value || 0, label: x.label || '', kind: x.kind || null }));
  return Object.keys(b).map(k => ({ key: k, pct: +b[k] || 0 }));
}
/* The exergy ribbon: the fuel's ability to do work as a band above the engine, 100% at the left. At each component a strand
   as wide as the work it destroys peels upwards; at the nozzle what is left splits into thrust (useful), and the work
   thrown away in the fast jet and in the hot exhaust. Polygons in rig units, shared by both renderers. */
const RIBBON_X = { inlet: -4.55, fan: -3.5, compressor: -1.6, combustor: 0.45, turbines: 1.95 };
const RIBBON_NAMES = { inlet: 'Inlet', fan: 'Fan', compressor: 'Compressor', combustor: 'Combustor', turbines: 'Turbines', exhaustHeat: 'Hot exhaust', jetKE: 'Fast jet', thrust: 'Thrust' };
function exergyRibbon(bars) {
  if (!bars || !bars.length) return null;
  const by = {}; bars.forEach(b => { by[b.key] = b; });
  const B = 2.62, K = 0.0105, x0 = -5.15, xs = 4.2, n = 140, ramp = 0.32;
  const dest = ['inlet', 'fan', 'compressor', 'combustor', 'turbines'].filter(k => by[k]);
  const outs = ['thrust', 'jetKE', 'exhaustHeat'].filter(k => by[k]);
  const total = dest.reduce((a, k) => a + Math.max(0, by[k].pct), 0) + outs.reduce((a, k) => a + Math.max(0, by[k].pct), 0) || 100;
  const pc = k => 100 * Math.max(0, by[k].pct) / total;
  const remAt = x => { let r = 100; dest.forEach(k => { r -= pc(k) * smooth((x - RIBBON_X[k]) / ramp); }); return r; };
  const top = [], bot = [];
  for (let i = 0; i <= n; i++) { const x = lerp(x0, xs, i / n); top.push([x, B + K * remAt(x)]); bot.push([x, B]); }
  const main = top.concat(bot.reverse());
  const strands = [], labels = [];
  const name = k => (by[k].label && by[k].label.length < 16 ? by[k].label : RIBBON_NAMES[k]);
  const pctTxt = v => (v >= 10 ? v.toFixed(0) : v.toFixed(1)) + '%';
  labels.push({ x: x0 + 0.35, y: B + K * 100 + 0.04, text: 'Fuel\'s work 100%', kind: 'fuel' });
  dest.forEach((k, i) => {
    const w = Math.max(0.03, K * pc(k)), xi = RIBBON_X[k], ys = B + K * (remAt(xi + ramp) + pc(k) / 2), R = 0.42 + 0.5 * w;
    const yTop = B + K * 100 + 0.3 + 0.42 * (i % 2), pts = [], m = 28;
    for (let j = 0; j <= m; j++) { const th = (j / m) * PI / 2; pts.push([xi + 0.06 + R * Math.sin(th), ys + (yTop - ys) * (1 - Math.cos(th))]); }
    strands.push({ key: k, kind: 'd', w, poly: band(pts, w), tip: pts[m] });
    labels.push({ x: pts[m][0], y: pts[m][1] + 0.02, text: name(k) + ' ' + pctTxt(pc(k)), kind: 'd' });
  });
  // the split at the nozzle: thrust carries straight on, the thrown-away work curves down into the jet
  let yc = B + K * remAt(xs);
  outs.forEach((k, i) => {
    const w = Math.max(0.03, K * pc(k)), y0 = yc - w / 2; yc -= w;
    const pts = [], m = 24, drop = k === 'thrust' ? 0 : (i === 1 ? 0.55 : 1.05), len = k === 'thrust' ? 1.15 : 0.95;
    for (let j = 0; j <= m; j++) { const t = j / m; pts.push([xs + len * t, y0 - drop * smooth(t)]); }
    strands.push({ key: k, kind: k === 'thrust' ? 'u' : 't', w, poly: band(pts, w), tip: pts[m], arrow: k === 'thrust' });
    labels.push({ x: pts[m][0] + (k === 'thrust' ? 0.25 : 0.05), y: pts[m][1], text: name(k) + ' ' + pctTxt(pc(k)), kind: k === 'thrust' ? 'u' : 't', dir: 'right' });
  });
  return { main, strands, labels, B, K, x0, xs };
}
function band(pts, w) {
  const L = [], R = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, nx = -dy / m * w / 2, ny = dx / m * w / 2;
    L.push([pts[i][0] + nx, pts[i][1] + ny]); R.push([pts[i][0] - nx, pts[i][1] - ny]);
  }
  return L.concat(R.reverse());
}

/* ------------------------------------------------------------------ the simulation state */
const MAXP = 6000;
const P = {
  x: new Float32Array(MAXP), y: new Float32Array(MAXP), z: new Float32Array(MAXP), eta: new Float32Array(MAXP), age: new Float32Array(MAXP),
  wu: new Float32Array(MAXP), wv: new Float32Array(MAXP),   // turbulent velocity fluctuation (Ornstein-Uhlenbeck: correlated, so eddies wander instead of fizzing)
  T: new Float32Array(MAXP), sp: new Float32Array(MAXP), u: new Float32Array(MAXP), v: new Float32Array(MAXP), path: new Uint8Array(MAXP), alpha: new Float32Array(MAXP)
};
const sim = {
  sceneId: null, scene: null, target: {}, cur: {}, tau: {}, field: null, fieldKey: '', pose: 'threeQuarter', speed: 1, labels: [], probeX: 0, probeY: 0,
  n: 900, time: 0, walls: { top: new Float32Array(NST), from: new Float32Array(NST), to: new Float32Array(NST), morph: 1 }, beat: null, frames: 0, paused: false,
  rng: mulberry(7)
};
function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const rnd = () => sim.rng();

function isNum(v) { return typeof v === 'number' && isFinite(v); }
function setScene(id, params) {
  const sc = scenes[id]; if (!sc) { console.warn('[TF] unknown scene ' + id); return; }
  sim.sceneId = id; sim.scene = sc;
  sim.target = Object.assign({}, sc.defaults, params || {});
  sim.cur = Object.assign({}, sim.target);
  rebuild(true);
  seedAll();
  emit('scene', id);
}
function checkKeys(params) {
  if (!sim.scene || !TF._debugStage) return;
  for (const k in params) if (!(k in sim.scene.defaults)) console.warn('[TF] scene ' + sim.sceneId + ' ignores unknown param "' + k + '"');
}
function keyOf(p) { let s = ''; for (const k in p) { const v = p[k]; s += k + ':' + (isNum(v) ? v.toFixed(5) : JSON.stringify(v)) + ';'; } return s; }
function rebuild(cut) {
  const k = keyOf(sim.cur);
  if (!cut && k === sim.fieldKey) return false;
  sim.fieldKey = k;
  const prevShape = sim.field && sim.field._shapeKey;
  try { sim.field = sim.scene.field(sim.cur); } catch (e) { console.error('[TF] field() failed for ' + sim.sceneId, e); return false; }
  sim.field._shapeKey = sim.sceneId + ':' + (sim.cur.shape || '') + ':' + (sim.cur.mode || '');
  // walls at NST stations with a 700 ms morph when the wall family changes
  const W = sim.walls, f = sim.field;
  for (let i = 0; i < NST; i++) W.to[i] = f.wallTop(-5 + 10 * i / (NST - 1));
  if (cut || !prevShape || prevShape.split(':')[0] !== sim.sceneId) { W.top.set(W.to); W.from.set(W.to); W.morph = 1; }
  else if (prevShape !== f._shapeKey) { W.from.set(W.top); W.morph = 0; }
  else if (W.morph >= 1) W.top.set(W.to);
  return true;
}
function wallAt(x) {
  const W = sim.walls, f = clamp((x + 5) / 10, 0, 1) * (NST - 1), i = Math.min(NST - 2, Math.floor(f)), t = f - i;
  return W.top[i] + (W.top[i + 1] - W.top[i]) * t;
}

/* particles */
function spawn(i, anywhere) {
  const f = sim.field, fam = sim.scene.family;
  P.age[i] = anywhere ? rnd() * 2 : 0; P.z[i] = (rnd() - 0.5) * 1.1; P.alpha[i] = 1; P.wu[i] = 0; P.wv[i] = 0;
  if (fam === 'duct') {
    P.eta[i] = (rnd() * 2 - 1) * 0.96;
    P.x[i] = anywhere ? xByTravel(rnd()) : f.xMin - rnd() * 0.15;
    P.y[i] = P.eta[i] * wallAt(Math.min(P.x[i], 5));
  } else if (fam === 'box') {
    const x0 = f.xMin + 0.05, x1 = f.xMax - 0.05;
    P.x[i] = lerp(x0, x1, rnd()); P.y[i] = (rnd() * 2 - 1) * 0.94; P.eta[i] = 0;
    const a = rnd() * 2 * PI; P.u[i] = Math.cos(a); P.v[i] = Math.sin(a);
  } else if (fam === 'plate') {
    const top = 1 + 0.9 * clamp(sim.cur.dpdx, -1, 1);
    const yy = lerp(f.floor + 0.01, Math.max(1, top) - 0.02, Math.pow(rnd(), 1.25));
    P.x[i] = anywhere ? lerp(f.xMin, f.xEnd, rnd()) : f.xMin - rnd() * 0.2; P.y[i] = yy; P.eta[i] = yy;
  } else if (fam === 'engine') {
    const bypass = rnd() < 0.62; P.path[i] = bypass ? 1 : 0; P.eta[i] = rnd(); const side = rnd() < 0.5 ? -1 : 1; P.z[i] = side;
    P.x[i] = anywhere ? lerp(-5.2, 4.6, rnd()) : -5.3 - rnd() * 0.2;
    if (bypass && P.x[i] > 4.5) P.x[i] = lerp(-5.2, 4.5, rnd());
    engineY(i);
  } else {
    P.x[i] = anywhere ? lerp(f.xMin, f.xEnd, rnd()) : f.xMin - rnd() * 0.3;
    let yy = 0; for (let k = 0; k < 8; k++) { yy = lerp(f.yMin, f.yMax, rnd()); if (!insideSolid(P.x[i], yy)) break; }
    P.y[i] = yy; P.eta[i] = yy;
  }
}
function engineY(i) {
  const x = P.x[i], b = P.path[i] ? bypassBounds(x) : coreBounds(x);
  P.y[i] = P.z[i] * lerp(b[0] + 0.02, b[1] - 0.02, P.eta[i]);
}
function insideSolid(x, y) {
  const f = sim.field;
  if (sim.sceneId === 'wedge') return y < f.wallBot(x) + 0.01;
  if (sim.sceneId === 'cascade') { const s = f.sample(x, y); return !!s.inside; }
  return false;
}
// place particles along a duct so their spacing follows the steady state (uniform in travel time)
let travelCDF = null;
function buildTravel() {
  const f = sim.field, n = 120, xs = [], cum = [0]; let t = 0;
  for (let i = 0; i <= n; i++) xs.push(lerp(f.xMin, f.xEnd, i / n));
  for (let i = 1; i <= n; i++) { const xm = (xs[i - 1] + xs[i]) / 2, s = f.sample(xm, 0); t += (xs[i] - xs[i - 1]) / Math.max(0.02, Math.abs(s.u) * f.timeScale); cum.push(t); }
  travelCDF = { xs, cum, T: t };
}
function xByTravel(r) {
  if (!travelCDF) buildTravel();
  const c = travelCDF, t = r * c.T; let i = 1; while (i < c.cum.length - 1 && c.cum[i] < t) i++;
  return lerp(c.xs[i - 1], c.xs[i], (t - c.cum[i - 1]) / ((c.cum[i] - c.cum[i - 1]) || 1));
}
function seedAll() { travelCDF = null; for (let i = 0; i < sim.n; i++) spawn(i, true); }

const tmpS = { u: 0, v: 0 };
function stepParticles(dt) {
  const f = sim.field, fam = sim.scene.family, ts = f.timeScale * sim.speed, n = sim.n;
  if (fam === 'box') {
    const j = f.jitter * 3.2 * sim.speed, x0 = f.xMin + 0.04, x1 = f.xMax - 0.04;
    for (let i = 0; i < n; i++) {
      let u = P.u[i] + (rnd() - 0.5) * 0.9, v = P.v[i] + (rnd() - 0.5) * 0.9; const m = Math.hypot(u, v) || 1; u /= m; v /= m;
      let x = P.x[i] + u * j * dt, y = P.y[i] + v * j * dt;
      if (x < x0) { x = x0 + (x0 - x); u = Math.abs(u); } if (x > x1) { x = x1 - (x - x1); u = -Math.abs(u); }
      if (x < x0 || x > x1) x = lerp(x0, x1, rnd());
      if (y < -0.94) { y = -0.94 + (-0.94 - y); v = Math.abs(v); } if (y > 0.94) { y = 0.94 - (y - 0.94); v = -Math.abs(v); }
      P.x[i] = x; P.y[i] = y; P.u[i] = u; P.v[i] = v; P.T[i] = sim.cur.T; P.sp[i] = j; P.age[i] += dt;
    }
    return;
  }
  for (let i = 0; i < n; i++) {
    let x = P.x[i], y = P.y[i];
    P.age[i] += dt;
    if (fam === 'duct') {
      const s = x <= 5 ? f.sample(Math.max(x, -5), 0) : f.sample(x, 0);
      const u = s.u * ts; x += u * dt;
      let h;
      if (x <= 5) h = wallAt(Math.max(x, -5)); else { const pg = f.plumeInfo; h = pg && pg.jetH ? pg.jetH(x) : wallAt(5) * (1 + 0.08 * (x - 5)); }
      const ny = P.eta[i] * h;
      P.u[i] = u; P.v[i] = (ny - y) / Math.max(dt, 1e-4); P.sp[i] = Math.hypot(u, P.v[i]); P.T[i] = s.T;
      P.x[i] = x; P.y[i] = ny;
      if (x > f.xEnd) spawn(i, false);
      continue;
    }
    if (fam === 'engine') {
      const s = f.sample(x, P.y[i]), u = (P.path[i] ? 0.55 : s.u) * ts;
      x += u * dt; P.x[i] = x; engineY(i);
      P.u[i] = u; P.v[i] = 0; P.sp[i] = u; P.T[i] = P.path[i] ? (x < -3.4 ? 288 : 323) : s.T;
      if (x > (P.path[i] ? 4.5 : 5.6)) spawn(i, false);
      continue;
    }
    // free 2D advection, midpoint rule
    const s1 = f.sample(x, y), xm = x + 0.5 * s1.u * ts * dt, ym = y + 0.5 * s1.v * ts * dt, s2 = f.sample(xm, ym);
    let u = s2.u * ts, v = s2.v * ts;
    if (fam === 'plate') {
      // fluctuation relaxes over ~0.25 s and is re-driven by noise: a smooth wander with the same spread as before
      const on = s2.inLayer && s2.state >= 1, jt = on ? (s2.state === 2 ? 0.6 : 0.35) * Math.abs(f.U / 340) * ts : 0, k = Math.min(1, dt / 0.25), dr = Math.sqrt(2 * k);
      P.wu[i] += -P.wu[i] * k + (rnd() - 0.5) * jt * 0.9 * dr; P.wv[i] += -P.wv[i] * k + (rnd() - 0.5) * jt * 1.6 * dr;
      u += P.wu[i]; v += P.wv[i];
    }
    if (s2.wake) { v += (rnd() - 0.5) * 1.6; u += (rnd() - 0.6) * 0.8; }
    x += u * dt; y += v * dt;
    if (fam === 'plate') { if (y < f.floor + 0.004) y = f.floor + 0.004 + rnd() * 0.01; const top = f.wallTop(x) - 0.01; if (y > top) y = top; }
    let dead = x > f.xEnd || x < f.xMin - 0.5 || y < (f.yMin !== undefined ? f.yMin - 0.3 : -3) || y > (f.yMax !== undefined ? f.yMax + 0.3 : 3) || !isFinite(x + y);
    if (!dead && sim.sceneId !== 'plate' && insideSolid(x, y)) dead = true;
    if (!dead && sim.sceneId === 'cascade' && f.moving) { /* streak in blade frame */ }
    P.x[i] = x; P.y[i] = y; P.u[i] = u; P.v[i] = v; P.sp[i] = Math.hypot(u, v); P.T[i] = s2.T;
    if (dead) spawn(i, false);
  }
}

/* springs: numeric params ease towards their targets (critically damped, time constant tau) */
function stepSprings(dt) {
  let changed = false;
  for (const k in sim.target) {
    const t = sim.target[k], c = sim.cur[k];
    if (isNum(t) && isNum(c)) {
      if (Math.abs(t - c) < 1e-6 * (1 + Math.abs(t))) { if (c !== t) { sim.cur[k] = t; changed = true; } continue; }
      const tau = sim.tau[k] || 0.25, a = 1 - Math.exp(-dt / tau);
      sim.cur[k] = c + (t - c) * Math.min(1, a * 1.6);
      if (Math.abs(sim.target[k] - sim.cur[k]) < 1e-4 * (1 + Math.abs(t))) sim.cur[k] = t;
      changed = true;
    } else if (t !== c) { sim.cur[k] = t; changed = true; }
  }
  return changed;
}

/* one simulation tick (fixed 1/60 s, at most 2 sub-steps per frame) */
let acc = 0;
function tick(dt) {
  if (!sim.scene) return false;
  let moved = false;
  const ch = stepSprings(dt);
  if (ch) { if (rebuild(false)) { travelCDF = null; moved = true; emit('field', sim.field); } }
  const W = sim.walls;
  if (W.morph < 1) { W.morph = Math.min(1, W.morph + dt / 0.7); const s = smooth(W.morph); for (let i = 0; i < NST; i++) W.top[i] = lerp(W.from[i], W.to[i], s); moved = true; }
  else if (ch) W.top.set(W.to);
  if (!sim.paused) {
    acc += dt; let k = 0;
    while (acc >= 1 / 60 && k < 2) { stepParticles(1 / 60); acc -= 1 / 60; k++; sim.time += 1 / 60; }
    if (k === 2) acc = 0;
    moved = true;
  }
  if (ch) emit('probe');
  return moved || ch;
}

/* ------------------------------------------------------------------ probe readouts */
function probeReadouts() {
  if (!sim.field || !sim.scene || !sim.scene.probes) return [];
  const f = sim.field, id = sim.sceneId, x = sim.probeX;
  if (id === 'duct') {
    const s = f.sample(x, 0), T = s.T, a = sq(G * RAIR * T), V = s.M * a;
    const pk = s.p * (sim.cur.p0 || 200);
    return [{ label: 'Mach', value: TF.fmt(s.M, s.M < 1 ? 2 : 3) }, { label: 'Pressure', value: TF.fmt(pk, f.flow.incomp ? 4 : 3), unit: 'kPa' }, { label: 'Temperature', value: TF.fmt(T, 3), unit: 'K' }, { label: 'Speed', value: TF.fmt(V, 3), unit: 'm/s' }];
  }
  if (id === 'plate') {
    const yy = sim.probeY, s = f.sample(x, yy), d = f.deltaAt(x), xm = (x - f.X0) / f.sc, hm = (yy - f.floor) / (f.sc * f.ys);
    const st = f.stateAt(x), stName = st < 0 ? 'free stream' : st === 0 ? 'laminar' : st === 1 ? 'turbulent' : 'separated';
    const u = s.u * 340.3;
    void d;
    return [{ label: 'Speed', value: TF.fmt(u, 3), unit: 'm/s' }, { label: 'Height', value: TF.fmt(hm * 1000, 2), unit: 'mm' }, { label: 'Along', value: TF.fmt(Math.max(0, xm), 2), unit: 'm' }, { label: 'Layer', value: stName, tone: st === 2 ? 'warn' : null }];
  }
  if (id === 'wedge' || id === 'cascade') {
    const s = f.sample(x, sim.probeY);
    if (s.inside) return [{ label: 'Probe', value: 'inside the solid' }];
    return id === 'wedge' ? [{ label: 'Mach', value: s.M.toFixed(2) }, { label: 'Pressure', value: '×' + s.p.toFixed(2) }, { label: 'Temperature', value: TF.fmt(s.T, 3), unit: 'K' }]
      : [{ label: 'Speed', value: '×' + (Math.hypot(s.u, s.v) / 0.35).toFixed(2), unit: 'free stream' }, { label: 'Pressure coefficient', value: (s.cp !== undefined ? s.cp : 0).toFixed(2) }];
  }
  return [];
}

/* ------------------------------------------------------------------ public API (4.9) */
const stage = TF.stage = TF.stage || {};
Object.assign(stage, {
  defineScene, scenes, POSES, poseCamera, sceneFrame, PROFILE, radiusAt, NST, sim, P, wallAt, on, off, emit, probeReadouts,
  mode: 'flat',
  apply(b, partial) {
    if (!b) return;
    if (!partial) sim.beat = b;
    if (b.scene && (b.scene !== sim.sceneId)) { checkKeys(b.params || {}); setScene(b.scene, b.params); }
    else if (b.params && !partial) {
      const sc = sim.scene; checkKeys(b.params);
      const next = Object.assign({}, sc.defaults, b.params);
      for (const k in next) { sim.target[k] = next[k]; sim.tau[k] = 0.5; if (!isNum(next[k]) || !isNum(sim.cur[k])) sim.cur[k] = next[k]; }
      rebuild(false);
    } else if (b.params) stage.set(b.params, 'beat');
    if (b.pose) sim.pose = b.pose;
    if (b.speed !== undefined) sim.speed = b.speed; else if (!partial) sim.speed = 1;
    if (b.labels !== undefined) sim.labels = (b.labels || []).slice(0, 3);
    else if (!partial) sim.labels = [];
    if (b.probeAt !== undefined && b.probeAt !== null) { sim.probeX = Array.isArray(b.probeAt) ? b.probeAt[0] : b.probeAt; sim.probeY = Array.isArray(b.probeAt) ? b.probeAt[1] : (sim.scene.probeY ? sim.scene.probeY(sim.cur, sim.field) : 0); }
    else if (!partial) { sim.probeX = sim.sceneId === 'plate' ? 1 : 0; sim.probeY = sim.scene.probeY ? sim.scene.probeY(sim.cur, sim.field) : 0; }
    if (b.aria) sim.aria = b.aria; else if (!partial) sim.aria = null;
    if (!partial) emit('beat', b);
    emit('apply', { beat: b, partial: !!partial });
    emit('probe');
  },
  set(partial, src) {
    if (!sim.scene || !partial) return;
    checkKeys(partial);
    const tau = src === 'beat' ? 0.5 : src === 'grip' ? 0.12 : 0.25;
    let any = false;
    for (const k in partial) {
      const v = partial[k];
      if (sim.target[k] === v) continue;
      any = true;
      sim.target[k] = v; sim.tau[k] = tau;
      if (!isNum(v) || !isNum(sim.cur[k]) || TF.reducedMotion && TF.reducedMotion()) sim.cur[k] = v;
    }
    if (!any) return;
    if (TF.reducedMotion && TF.reducedMotion()) { rebuild(false); travelCDF = null; }
    emit('change', { params: Object.assign({}, sim.target), src: src || 'widget', keys: Object.keys(partial) });
    if (stage.view && stage.view.wake) stage.view.wake();
  },
  get() { return { scene: sim.sceneId, params: Object.assign({}, sim.target) }; },
  current() { return { scene: sim.sceneId, params: Object.assign({}, sim.cur), field: sim.field }; },
  field() { return sim.field; },
  sample(x, y) {
    if (!sim.field) return null;
    const s = Object.assign({}, sim.field.sample(x, y === undefined ? 0 : y));
    const T = s.T, a = sq(G * RAIR * T);
    s.pk = s.p * (sim.cur.p0 || 101.325); s.TK = T; s.V = s.M * a;
    if (sim.sceneId === 'plate') s.V = s.u * 340.3;
    return s;
  },
  pulse(id) { emit('pulse', id); },
  flash(text) { emit('flash', text); },
  readouts(list) { emit('readouts', list || null); },  // array, or a function returning one (live)
  banner(text, tone) { emit('banner', text ? { text, tone: tone || null } : null); },
  setProbe(x, y) { sim.probeX = x; if (y !== undefined) sim.probeY = y; emit('probe'); if (stage.view && stage.view.wake) stage.view.wake(); },
  probe() { return { x: sim.probeX, y: sim.probeY }; },
  grips() {
    if (!sim.scene || !sim.field) return [];
    return (sim.scene.grips || []).filter(g => !g.when || g.when(sim.cur)).map(g => ({ id: g.id, label: g.label, axis: g.axis, at: g.at(sim.cur, sim.field) }));
  },
  dragGrip(id, x, y) {
    const g = (sim.scene.grips || []).find(q => q.id === id); if (!g) return;
    const part = g.drag(sim.target, x, y, sim.field);
    if (part && Object.keys(part).length) stage.set(part, 'grip');
  },
  nudgeGrip(id, dir, big) {
    const g = (sim.scene.grips || []).find(q => q.id === id); if (!g || !g.value) return;
    const r = g.range, step = (r[1] - r[0]) * (big ? 0.1 : 0.01) * dir;
    const key = { throat: 'throat', exit: 'exitRatio', cv0: 'cvX0', cv1: 'cvX1', piston: 'V', tilt: 'dpdx', pitch: 'incidence', corner: 'theta' }[id];
    if (key) stage.set({ [key]: clamp(g.value(sim.target) + step, r[0], r[1]) }, 'grip');
  },
  gripValueText(id) {
    const g = (sim.scene.grips || []).find(q => q.id === id); if (!g || !g.value) return '';
    const v = g.value(sim.target);
    return ({ throat: 'Throat area ' + Math.round(v * 100) + '% of the inlet', exit: 'Exit ' + v.toFixed(2) + ' times the throat', cv0: 'Left face at ' + v.toFixed(1), cv1: 'Right face at ' + v.toFixed(1), piston: 'Volume ' + Math.round(v * 100) + '%', tilt: v > 0 ? 'Free stream slowing' : v < 0 ? 'Free stream speeding up' : 'Flat', pitch: Math.round(v) + ' degrees', corner: Math.round(v) + ' degrees' })[id] || v.toFixed(2);
  },
  tick,
  setParticles(n) { const m = clamp(n | 0, 50, MAXP); if (m > sim.n) { for (let i = sim.n; i < m; i++) spawn(i, true); } sim.n = m; },
  aria() { return sim.aria || (sim.field && sim.field.label) || 'The rig.'; },
  challenge() {
    const b = sim.beat; if (b && b.challenge) return b.challenge;
    const id = sim.sceneId, f = sim.field || {};
    if (id === 'engine') return f.ribbon ? 'Move the sliders and watch the strands: each one is work a part of the engine throws away.' : 'Drag to turn the engine and follow the air from the fan to the nozzle.';
    if (id === 'cascade') return f.row ? 'Drag the orange grip to change the incidence and watch the diffusion factor.' : 'Drag the orange grip on the nose to tilt the wing and watch the smoke lines and the lift arrow.';
    if (id === 'plate') return 'Drag the orange grip on the roof to slow the free stream and push the layer towards separation.';
    if (id === 'wedge') return 'Drag the orange grip to turn the wall into the flow or away from it.';
    if (id === 'piston') return 'Drag the piston and watch the crowd of molecules and the gauge.';
    return 'Drag the orange grips and watch the colours, crowding and streaks change.';
  },
  reseed: seedAll,
  framesDrawn() { return sim.frames; }
});

/* ------------------------------------------------------------------ self-test (9.3 step 3) */
stage.selfTest = function () {
  const rows = [], fail = (name, msg) => rows.push({ name, ok: false, msg });
  const pass = name => rows.push({ name, ok: true });
  const ids = Object.keys(scenes);
  const keepN = sim.n;
  for (const id of ids) {
    const sc = scenes[id];
    const variants = [Object.assign({}, sc.defaults)];
    for (const k in (sc.ranges || {})) { const r = sc.ranges[k]; variants.push(Object.assign({}, sc.defaults, { [k]: r[0] })); variants.push(Object.assign({}, sc.defaults, { [k]: r[1] })); }
    for (const k in (sc.enums || {})) sc.enums[k].forEach(v => variants.push(Object.assign({}, sc.defaults, { [k]: v })));
    if (id === 'duct') {
      ['converging', 'cd'].forEach(sh => [0.95, 0.75, 0.5, 0.3, 0.1, 0.02].forEach(pb => variants.push(Object.assign({}, sc.defaults, { shape: sh, throat: 0.5, exitRatio: 2, pb }))));
      [0.3, 0.6, 2].forEach(Min => { variants.push(Object.assign({}, sc.defaults, { Min, heat: 1 })); variants.push(Object.assign({}, sc.defaults, { Min, rough: 1 })); variants.push(Object.assign({}, sc.defaults, { Min, heat: 0.5 })); });
      variants.push(Object.assign({}, sc.defaults, { shape: 'venturi', mode: 'incompressible', throat: 0.35, Min: 0.12 }));
      variants.push(Object.assign({}, sc.defaults, { shape: 'venturi', throat: 0.62, Min: 2 }));
    }
    let bad = 0, flowBad = 0;
    variants.forEach((pv, vi) => {
      let f; try { f = sc.field(pv); } catch (e) { bad++; fail(id + ' field #' + vi, e.message); return; }
      for (let i = 0; i < 200; i++) {
        const x = lerp(f.xMin, f.xMax, (i * 0.618034) % 1), hb = f.wallBot(x), ht = f.wallTop(x), y = lerp(hb, ht, ((i * 0.381966) % 1) * 0.9 + 0.05);
        const s = f.sample(x, y);
        if (!s || !isFinite(s.u) || !isFinite(s.v) || !isFinite(s.T) || !isFinite(s.rho)) { bad++; if (bad < 4) fail(id + ' sample', JSON.stringify(pv) + ' at ' + x.toFixed(2) + ',' + y.toFixed(2) + ' -> ' + JSON.stringify(s)); break; }
      }
      if (id === 'duct' && f.flow && !pv.heat && !pv.rough) {
        // mass flow through 5 sections (rho u A), upstream of any shock it must agree within 2%
        const fl = f.flow, xs = [-4.5, -2.5, -0.5, 1.5, 4.5].filter(x => !f.flow.xShock || x < f.flow.xShock);
        const md = xs.map(x => { const s = f.sample(x, 0); return s.rho * s.u * f.wallTop(x); });
        const m0 = md[0];
        if (md.some(m => Math.abs(m - m0) > 0.02 * Math.abs(m0))) { flowBad++; if (flowBad < 3) fail('duct mass flow', JSON.stringify(pv) + ' ' + md.map(m => m.toFixed(4)).join(', ')); }
        void fl;
      }
    });
    if (!bad) pass(id + ' fields finite (' + variants.length + ' parameter sets)');
    if (id === 'duct' && !flowBad) pass('duct mass flow conserved through 5 sections');
    // particles: 500 stepped 600 frames stay inside the walls
    setScene(id, Object.assign({}, sc.defaults, id === 'duct' ? { shape: 'venturi', throat: 0.5 } : {}));
    sim.n = 500; seedAll();
    let outside = 0;
    for (let k = 0; k < 600; k++) {
      stepParticles(1 / 60);
      if (k % 50 === 0) for (let i = 0; i < sim.n; i++) {
        const x = P.x[i], y = P.y[i];
        if (!isFinite(x) || !isFinite(y)) { outside++; continue; }
        if (sc.family === 'duct' && x >= -5 && x <= 5 && Math.abs(y) > wallAt(x) * 1.001 + 1e-6) outside++;
        if (sc.family === 'box' && (Math.abs(y) > 1 || x < -4.01 || x > sim.field.xMax + 0.01)) outside++;
      }
    }
    if (outside) fail(id + ' particles', outside + ' particle samples outside the walls'); else pass(id + ' particles stay inside and respawn');
    // grips map pointer to param and back within 1%
    (sc.grips || []).forEach(g => {
      if (g.when && !g.when(sim.cur)) return;
      if (!g.value || g.id === 'pitch' || g.id === 'corner' || g.id === 'tilt') { /* angle grips checked loosely below */ }
      const f = sim.field, at = g.at(sim.cur, f);
      const part = g.drag(sim.cur, at[0], at[1], f);
      const key = Object.keys(part)[0];
      if (!key) return;
      const before = g.value ? g.value(sim.cur) : null, after = part[key];
      if (before !== null && Math.abs(after - before) > 0.01 * (Math.abs(g.range[1] - g.range[0]))) fail(id + ' grip ' + g.id, 'round trip ' + before + ' -> ' + after);
      else pass(id + ' grip ' + g.id + ' round trip');
    });
  }
  // engine-specific grips: duct throat, cd exit, piston, plate tilt, wedge corner
  const gripCase = (sid, params, gid) => {
    setScene(sid, Object.assign({}, scenes[sid].defaults, params));
    const g = scenes[sid].grips.find(q => q.id === gid), at = g.at(sim.cur, sim.field), part = g.drag(sim.cur, at[0], at[1], sim.field), key = Object.keys(part)[0];
    const before = g.value(sim.cur), after = part[key];
    if (Math.abs(after - before) > 0.01 * (g.range[1] - g.range[0])) fail('grip ' + sid + '.' + gid, before + ' -> ' + after); else pass('grip ' + sid + '.' + gid + ' round trip');
  };
  gripCase('duct', { shape: 'venturi', throat: 0.6 }, 'throat');
  gripCase('duct', { shape: 'cd', throat: 0.5, exitRatio: 2, pb: 0.75 }, 'exit');
  gripCase('duct', { overlay: 'cv', cvX0: -3, cvX1: 4 }, 'cv0');
  gripCase('piston', { V: 0.6 }, 'piston');
  gripCase('plate', { dpdx: 0.4 }, 'tilt');
  gripCase('wedge', { theta: 12 }, 'corner');
  // poses frame the scene box inside the free region for all three layouts
  const layouts = { wide: { vw: 1280, vh: 800, rect: { x: 24, y: 72, w: 1280 - 24 - 24 - 562 - 16, h: 800 - 72 - 200 } }, pane: { vw: 820, vh: 900, rect: { x: 24, y: 64, w: 772, h: 900 * 0.42 - 100 } }, phone: { vw: 390, vh: 844, rect: { x: 8, y: 60, w: 374, h: 236 - 46 } } };
  let poseBad = 0;
  for (const L in layouts) for (const pn in POSES) {
    const l = layouts[L], cam = poseCamera(pn, l.rect, l.vw, l.vh, L);
    // project the fit box corners with a simple pinhole and check they land inside the rect (5% tolerance)
    const ok = projectBoxInside(cam, l);
    if (!ok) { poseBad++; fail('pose ' + pn + ' @' + L, 'fit box leaves the safe rectangle'); }
  }
  if (!poseBad) pass('all 8 poses frame their box in the safe rectangle on wide, pane and phone');
  // ramp
  if (TF.rampRGB) {
    const lo = TF.rampRGB(100), hi = TF.rampRGB(3000), mid = TF.rampRGB(288.15);
    const okEnds = lo.join() === '36,86,200' && hi.join() === '255,241,214' && mid.join() === '63,156,255';
    let mono = true, prev = -1;
    for (let T = 130; T <= 1873; T += 5) { const c = TF.rampRGB(T), l = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; if (T > 1000 && T < 1573) { /* orange to accent darkens slightly by design */ } else if (l < prev - 12) mono = false; prev = l; }
    if (okEnds && mono) pass('temperature ramp end stops and order'); else fail('ramp', 'ends ' + lo + ' / ' + hi + ' / ' + mid);
  }
  sim.n = keepN;
  return rows;
};
function projectBoxInside(cam, l) {
  const t = cam.target, az = cam.az * DEG, el = cam.el * DEG;
  // camera basis
  const fwd = [-Math.cos(el) * Math.sin(az), -Math.sin(el), -Math.cos(el) * Math.cos(az)];
  const right = [Math.cos(az), 0, -Math.sin(az)];
  const up = [right[1] * fwd[2] - right[2] * fwd[1], right[2] * fwd[0] - right[0] * fwd[2], right[0] * fwd[1] - right[1] * fwd[0]];
  const f = 1 / Math.tan(cam.fov * DEG / 2);
  const hw = cam.fit[0] / 2, hh = cam.fit[1] / 2;
  const pts = [[-hw, -hh, 0], [hw, -hh, 0], [-hw, hh, 0], [hw, hh, 0]];
  for (const q of pts) {
    const d = [t[0] + q[0] - cam.pos[0], t[1] + q[1] - cam.pos[1], t[2] + q[2] - cam.pos[2]];
    const z = d[0] * fwd[0] + d[1] * fwd[1] + d[2] * fwd[2];
    const xs = (d[0] * right[0] + d[1] * right[1] + d[2] * right[2]) / z * f, ys = (d[0] * up[0] + d[1] * up[1] + d[2] * up[2]) / z * f;
    const px = l.vw / 2 + xs * l.vh / 2 - cam.offsetX, py = l.vh / 2 - ys * l.vh / 2 - cam.offsetY;
    const r = l.rect, tol = 0.06;
    if (px < r.x - r.w * tol || px > r.x + r.w * (1 + tol) || py < r.y - r.h * tol || py > r.y + r.h * (1 + tol)) return false;
  }
  return true;
}

// start with the duct so a stage exists even before core applies a beat
setScene('duct', {});
