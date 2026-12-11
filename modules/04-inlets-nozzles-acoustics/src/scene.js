
/* ================================================================
   07 The Rig: shared profiles, the STAGE facade, the three.js core and Set A (nacelle)
   ================================================================ */
const DEG = Math.PI / 180, TAN15 = Math.tan(15 * DEG);
const dirOf = (az, el) => [-Math.sin(az * DEG) * Math.cos(el * DEG), Math.sin(el * DEG), Math.cos(az * DEG) * Math.cos(el * DEG)];

/* ---------- profile tables (metres), shared by the 3D rig and the flat view ---------- */
const PROF = (() => {
  const arc = (cx, cr, ax, ar, t0, t1, n) => { const o = []; for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n; o.push([cx + ax * Math.cos(t), cr + ar * Math.sin(t)]); } return o; };
  /* inner lip: 2:1-ish ellipse from the highlight (-1.55, 1.08) to the throat (-1.25, 0.95) */
  const innerLip = arc(-1.25, 1.08, -.30, -.13, 0, Math.PI / 2, 14);
  const outerLip = arc(-1.20, 1.08, -.35, .16, 0, Math.PI / 2, 14);
  const fn = (f, x0, x1, n) => { const o = []; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; o.push([x, f(x)]); } return o; };
  const cowlOut = x => x < -1.2 ? null : x < -.6 ? 1.24 + .06 * Math.sin(Math.PI / 2 * (x + 1.2) / .6) : x <= .6 ? 1.30 : 1.30 - .28 * Math.pow((x - .6) / .95, 1.6);
  const diff = x => .95 + .05 * smooth(clamp((x + 1.25) / .9, 0, 1));
  const duct = x => 1.0 - .02 * clamp((x + .35) / 1.9, 0, 1);
  /* front cowl (highlight to x 0.55) as a closed meridional loop */
  const front = outerLip.slice(0, -1).concat(fn(cowlOut, -1.2, .55, 14), fn(duct, .55, -.35, 6), fn(diff, -.35, -1.25, 10).slice(1), innerLip.slice().reverse().slice(1, -1));
  const sleeve = fn(cowlOut, .55, 1.55, 16).concat(fn(duct, 1.55, .55, 4).map(p => [p[0], p[1] - .02]));
  const coreOut = x => x < .1 ? .30 + .20 * smooth((x + .05) / .15) : x < .9 ? .5 + .12 * Math.sin(Math.PI / 2 * (x - .1) / .8) : x < 1.55 ? .62 - .07 * smooth((x - .9) / .65) : .55 - .19 * ((x - 1.55) / .8);
  const core = fn(coreOut, -.05, 2.35, 30).concat([[2.35, .32], [1.2, .28], [-.05, .28]]);
  /* spinner: a 'coniptical' nose (cone with a softly rounded tip) blending into the hub */
  const spinR = x => { if (x >= -.32) return .30; const t = (x + .86) / .54; return .30 * Math.pow(1 - Math.pow(1 - t, 1.5), .78); };
  const spinner = [[-.86, 0]].concat(fn(spinR, -.86, -.05, 40).slice(1)).concat([[-.05, 0]]);
  const plug = [[1.75, 0], [1.75, .25]].concat(fn(x => .22 * Math.pow(1 - (x - 2) / .9, 1.15), 2.0, 2.9, 14));
  const innerR = x => x < -1.55 ? 0 : x < -1.25 ? (() => { const t = Math.acos(clamp((x + 1.25) / -.30, -1, 1)); return 1.08 - .13 * Math.sin(t); })() : x < -.35 ? diff(x) : duct(x);
  const outerR = x => x < -1.55 ? 0 : x < -1.2 ? (() => { const t = Math.acos(clamp((x + 1.2) / -.35, -1, 1)); return 1.08 + .16 * Math.sin(t); })() : x <= 1.55 ? cowlOut(x) : 0;
  const pylon = [[-.2, 1.26], [.35, 1.92], [2.25, 1.92], [2.25, 1.62], [1.6, 1.18], [0, 1.18]];
  /* wing: 12% section, chord 4.0, leading edge at (1.4, 1.90) */
  const wing = (() => { const up = [], lo = []; for (let i = 0; i <= 24; i++) { const s = .5 - .5 * Math.cos(Math.PI * i / 24); const t = .12 * 5 * (.2969 * Math.sqrt(s) - .126 * s - .3516 * s * s + .2843 * s * s * s - .1036 * s * s * s * s); const c = .04 * Math.sin(Math.PI * s); up.push([1.4 + 4 * s, 2.06 + 4 * (c + t)]); lo.push([1.4 + 4 * s, 2.06 + 4 * (c - t)]); } return up.concat(lo.reverse().slice(1, -1)); })();
  /* nozzle lab (Set C) */
  const noz = (p) => { const rt = .20 * (p.thr || 1), x0 = p.x0 || -1.2, ar = Math.max(1, p.ar || 1), xe = ar <= 1.0001 ? 0 : .6, re = rt * Math.sqrt(ar); const r = x => x < -.5 ? .45 : x < 0 ? rt + (.45 - rt) * (1 + Math.cos(Math.PI * (x + .5) / .5)) / 2 : xe > 0 ? rt + (re - rt) * x / xe : rt; return { rt, re, xe, x0, r }; };
  /* tail fan (Set E) */
  const fus = x => x < -6 ? 1.0 : x < 0 ? .35 + .65 * Math.pow(-x / 6, .9) : x < .9 ? .35 * Math.sqrt(Math.max(0, 1 - x / .9)) * .95 + .02 : 0;
  const blD = x => .05 + .30 * Math.pow(clamp((x + 9) / 8.6, 0, 1), 1.3);
  return { innerLip, outerLip, front, sleeve, core, spinner, plug, innerR, outerR, cowlOut, pylon, wing, noz, fus, blD, coreOut };
})();

/* Mach palette, shared by Sets B and C and the flat view */
const MACHC = [[0, [184, 101, 42]], [.35, [217, 137, 63]], [.75, [240, 200, 138]], [1, [244, 241, 234]], [1.3, [169, 196, 238]], [1.7, [95, 143, 216]], [2.3, [43, 92, 184]], [3.2, [30, 58, 130]]];
const machRGB = M => { const s = MACHC; if (M <= s[0][0]) return s[0][1]; for (let i = 1; i < s.length; i++) if (M <= s[i][0]) { const k = (M - s[i - 1][0]) / (s[i][0] - s[i - 1][0]); return s[i - 1][1].map((v, j) => Math.round(lerp(v, s[i][1][j], k))); } return s[s.length - 1][1]; };
const machCss = M => 'rgb(' + machRGB(M).join(',') + ')';

/* quasi-1D Mach along the Set C nozzle (same solution as the i4 panel) */
function nozMachAt(x, nz, G) {
  if (!nz) return .2;
  const g = nz.g || 1.4, a = Math.pow(G.r(x) / G.rt, 2);
  if (nz.regime === 'sub') return PH.MfromAAs(Math.max(1.0001, a * PH.AAs(Math.max(.01, nz.Mth), g)), false, g);
  if (x <= 0) return PH.MfromAAs(Math.max(1.0001, a), false, g);
  if (nz.regime === 'conv') return 1;
  if (nz.regime === 'shock' && a > nz.As) return PH.MfromAAs(Math.max(1.0001, a * PH.NS(nz.Ms, g).pt21), false, g);
  return PH.MfromAAs(Math.max(1.0001, a), true, g);
}

/* ---------- poses (§3) ---------- */
const POSES = {
  hook: { s: 'A', az: -35, el: 12, w: 9, h: 5, t: [1.5, 0, 0] },
  i1: { s: 'A', az: 55, el: 8, w: 6, h: 4.2, t: [-1.2, -.1, 0] },
  'i1-ground': { s: 'A', az: 70, el: 4, w: 6, h: 4.5, t: [-1.6, -.6, 0] },
  i3: { s: 'A', az: 78, el: 5, w: 4, h: 3.6, t: [-.6, 0, 0] },
  i7: { s: 'A', az: 20, el: 18, w: 10, h: 6, t: [.6, .6, 0] },
  i6: { s: 'A', az: -25, el: 15, w: 7, h: 4.5, t: [.8, 0, 0] },
  i8: { s: 'A', az: 10, el: 25, w: 16, h: 9, t: [2, 0, 0] },
  i9: { s: 'A', az: -15, el: 10, w: 12, h: 6, t: [4, 0, 0] },
  i10: { s: 'A', az: 60, el: 6, w: 4.5, h: 3.6, t: [-.5, .3, 0] },
  'i10-liner': { s: 'A', az: 40, el: 20, w: 1.2, h: .9, t: [-.8, .98, .3] },
  i2: { s: 'B', az: 0, el: 0, w: 6, h: 3.4, t: [1.8, .9, 0] },
  'i2-3d': { s: 'B', az: 35, el: 20, w: 7, h: 4, t: [2, .8, 0] },
  i4: { s: 'C', az: 0, el: 0, w: 5, h: 2.8, t: [1.0, 0, 0] },
  'i4-3d': { s: 'C', az: 30, el: 15, w: 5, h: 3, t: [.8, 0, 0] },
  i5: { s: 'C', az: 25, el: 12, w: 7, h: 3.6, t: [0, 0, 0] },
  i11: { s: 'D', az: 28, el: 30, w: 6.2, h: 1.9, t: [1.1, .2, 0], pts: [[-1.75, .25, 0], [-1.45, 0, .3], [-1.4, 0, -.2], [0, 0, -.7], [1.4, 0, -.7], [1.6, .2, .75], [3.85, 0, .3], [3.85, .75, 0], [3.7, .35, 0]] },
  i12: { s: 'E', az: -30, el: 14, w: 9, h: 4.5, t: [-1.5, 0, 0] }
};
/* the liner patch sits on the barrel at this angle (phi measured from +y toward +z) */
/* phone stages are short and wide: frame the whole nacelle plus pylon (and its labels) instead of the desktop crop */
const PHONE_POSE = {
  hook: { w: 9.6, h: 5.4, t: [1.6, .25, 0] },
  i1: { az: 48, el: 9, w: 5.2, h: 4.7, t: [-1.3, .3, 0] },
  'i1-ground': { az: 62, el: 6, w: 6.6, h: 6.0, t: [-1.5, -.1, 0] },
  i3: { w: 4.6, h: 4.9, t: [-.6, .32, 0] },
  i6: { w: 9.0, h: 5.6, t: [1.0, .45, 0] },
  i7: { w: 9.5, h: 6.4, t: [.9, .55, 0] },
  i9: { w: 12.5, h: 6.4, t: [3.6, .2, 0] },
  i10: { w: 4.9, h: 4.9, t: [-.5, .38, 0] },
  i2: { w: 4.2, h: 3.4, t: [2.0, 1.0, 0] },
  i11: { az: 26, el: 26 }
};
const PANE_POSE = { i11: { az: 22, el: 18 } };
const LINER = { x0: -1.15, x1: -.45, p0: -3, p1: 37, r: .97 };
const sph = (x, r, phiDeg) => [x, r * Math.cos(phiDeg * DEG), r * Math.sin(phiDeg * DEG)];

function poseFor(key, P) {
  const b = POSES[key] || POSES.hook, o = Object.assign({}, b, { t: b.t.slice() });
  if (LAY.cls === 'phone' && PHONE_POSE[key]) { const q = PHONE_POSE[key]; Object.assign(o, q, { t: q.t ? q.t.slice() : o.t }); }
  if (LAY.cls === 'pane' && PANE_POSE[key]) Object.assign(o, PANE_POSE[key]);
  if (key === 'i11' && LAY.cls === 'phone') o.pts = P.phase === 'app' ? [[-1.8, .28, 0], [-1.45, 0, .3], [-1.4, 0, -.2], [1.2, 0, -.4], [1.2, 0, .5], [0, 0, -.7]] : [[-.15, 0, -.3], [0, 0, .35], [1.6, .2, .75], [3.85, 0, .3], [3.85, .7, 0], [3.7, .35, 0], [1.0, 0, -.7]];
  if (key === 'i7' && P.pos === 'over') { o.t[1] += 1.9; o.h = 7.5; }
  if ((key === 'i9' || key === 'hook') && P.fat > .3) o.t[1] -= (P.fat - .3) * .9;
  return o;
}
/* fit a list of world points into the safe rectangle: search the distance, then re-centre the target */
function fitPts(pose, safe, H) {
  const d = dirOf(pose.az, pose.el), f = [-d[0], -d[1], -d[2]], up = [0, 1, 0];
  const cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nz = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return v.map(x => x / l); };
  const r = nz(cr(f, up)), u = cr(r, f), F = H / 2 / Math.tan((pose.fov || 30) / 2 * DEG), m = pose.margin || .92;
  let t = pose.t.slice(), dist = 10;
  const box = (t, dist) => { const c = [t[0] + d[0] * dist, t[1] + d[1] * dist, t[2] + d[2] * dist]; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    pose.pts.forEach(p => { const v = [p[0] - c[0], p[1] - c[1], p[2] - c[2]], z = Math.max(.01, v[0] * f[0] + v[1] * f[1] + v[2] * f[2]); const px = F * (v[0] * r[0] + v[1] * r[1] + v[2] * r[2]) / z, py = F * (v[0] * u[0] + v[1] * u[1] + v[2] * u[2]) / z; x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); });
    return { x0, x1, y0, y1 }; };
  for (let it = 0; it < 3; it++) {
    let lo = .5, hi = 400; for (let i = 0; i < 40; i++) { const mid = Math.sqrt(lo * hi), b = box(t, mid); if (b.x1 - b.x0 <= safe.w * m && b.y1 - b.y0 <= safe.h * m) hi = mid; else lo = mid; }
    dist = hi; const b = box(t, dist), cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2 + (pose.dy || 0) * safe.h, k = dist / F;
    t = [t[0] + (r[0] * cx + u[0] * cy) * k, t[1] + (r[1] * cx + u[1] * cy) * k, t[2] + (r[2] * cx + u[2] * cy) * k];
  }
  const bx = box(t, dist);
  return { t, az: pose.az, el: pose.el, dist, fov: pose.fov, box: { x0: bx.x0, x1: bx.x1, y0: -bx.y1, y1: -bx.y0 } };
}
function fitPose(pose, safe, W, H) {
  if (pose.pts) { const o = fitPts(pose, safe, H); return Object.assign(o, { cx: safe.x + safe.w / 2, cy: safe.y + safe.h / 2 }); }
  const dist = Math.max(pose.h * H / (2 * safe.h * TAN15), pose.w * H / (2 * safe.w * TAN15));
  return { t: pose.t.slice(), az: pose.az, el: pose.el, dist, cx: safe.x + safe.w / 2, cy: safe.y + safe.h / 2 };
}

/* ---------- on-model labels (max five named labels per pose, plus mono zone readouts) ---------- */
const LBL = {
  hook: [],
  i1: [
    { t: 'Highlight', p: () => sph(-1.55, 1.08 * RIG.k(), 128) },
    { t: 'Throat', p: () => sph(-1.25, .95 * RIG.k(), 232) },
    { t: 'Fan face', p: () => sph(-.25, .72 * RIG.k(), 300), l: 1 },
    { t: 'Capture streamtube', p: P => { const R = Math.sqrt(Math.max(.2, P.MFR || 1)) * 1.08 * RIG.k(); return LAY.cls === 'phone' ? sph(-3.4, R, 35) : sph(-4.2, R, 150); }, show: P => P.M0 > .04 },
    { t: 'Stagnation point', p: () => { const s = RIG.stag(); return sph(s[0], s[1], 128); }, c: 'hot', l: 1 }
  ],
  'i1-ground': [
    { t: 'Ground vortex', p: [-2.5, -1.45, .35], show: P => P.vortex, c: 'hot' },
    { t: 'Crosswind', p: [-2.4, .9, -1.6] },
    { t: 'Highlight', p: () => sph(-1.55, 1.08, 128) }
  ],
  i3: [
    { t: 'Low-pressure sector', p: P => sph(-.42, .66, RIG.sectorC), c: 'hot' },
    { t: 'Fan', p: () => sph(-.3, .8, 330), l: 1 }
  ],
  i7: [
    { t: 'Nacelle', p: () => RIG.engPt([0, -1.25, .3]) },
    { t: 'Pylon', p: () => RIG.engPt([1.1, P_().pos === 'over' ? -1.6 : 1.62, .1]) },
    { t: 'Wing', p: [4.4, 2.25, 1.9] },
    { t: 'Gully', p: () => RIG.engPt([1.25, 1.42, .4]), show: P => P.gully, c: 'hot' },
    { t: 'Lip suction', p: () => RIG.engPt([-1.62, P_().pos === 'over' ? -1.0 : 1.05, .25]), l: 1 }
  ],
  i6: [
    { t: 'Translating sleeve', p: P => sph(1.05 + .55 * RIG.sleeveK(P.deploy), 1.2, 160) },
    { t: 'Cascades', p: () => sph(.8, 1.22, 205), show: P => P.deploy > .2, c: 'hot' },
    { t: 'Blocker doors', p: P => sph(.9 + .55 * RIG.sleeveK(P.deploy), .78, 265), show: P => P.deploy > .35, l: 1 },
    { t: 'Core jet (still forward)', p: [3.6, -.05, 0] }
  ],
  i8: [
    { t: 'Microphone', p: () => RIG.micPos(), c: 'snd', show: P => P.mic },
    { t: 'Wavefront', p: () => RIG.ringPt(), c: 'snd', l: 1, show: P => P.rings }
  ],
  i9: [
    { t: 'Core jet', p: () => RIG.engPt([3.4, .05, 0]) },
    { t: 'Bypass jet', p: () => RIG.engPt([2.2, .98 * RIG.k(), 0]) },
    { t: 'Mixing layer', p: () => RIG.engPt([6.2, 1.25 * RIG.k(), 0]) },
    { t: 'Loudest direction', p: () => RIG.ringPt(), c: 'snd' }
  ],
  i10: [
    { t: P => `Fan (${P.nB || 18})`, p: () => sph(-.2, .72, 300) },
    { t: P => `Vanes (${P.nV || 40})`, p: () => sph(.42, .78, 250) },
    { t: 'Liner', p: () => sph(-.8, 1.0, 20), c: 'hot' },
    { t: 'Spinning mode', p: () => sph(-1.0, .9, 235), c: 'snd', l: 1 }
  ],
  'i10-liner': [
    { t: 'Face sheet', p: P => sph(-.62, LINER.r - .14 * (P.linerExplode || 0), 8) },
    { t: 'Honeycomb cell', p: P => sph(-.98, LINER.r + .03, 30), c: 'hot' },
    { t: 'Backing skin', p: P => sph(-.55, LINER.r + .06 + .14 * (P.linerExplode || 0), 30), l: 1 },
    { t: 'magnified 6×', p: () => sph(-1.12, LINER.r + .2, 2), c: 'zone' }
  ],
  i2: [
    { t: 'Ramp 1', p: () => RIG.bPt('r1') },
    { t: 'Ramp 2', p: () => RIG.bPt('r2') },
    { t: 'Oblique shock', p: () => RIG.bPt('os'), c: 'hot', l: 1 },
    { t: 'Normal shock', p: () => RIG.bPt('ns'), c: 'hot' },
    { t: 'Cowl lip', p: () => RIG.bPt('lip') }
  ],
  i4: [
    { t: 'Plenum', p: [-.85, .5, 0] },
    { t: 'Throat', p: () => [0, -RIG.cG().rt - .06, 0], l: 1 },
    { t: 'Exit', p: () => { const G = RIG.cG(); return [G.xe + .02, G.re + .06, 0]; } },
    { t: 'Shock diamond', p: () => RIG.cPt('dia'), show: () => RIG.cPt('dia'), c: 'hot' },
    { t: 'Mach disc', p: () => RIG.cPt('disc'), show: () => RIG.cPt('disc'), c: 'hot', l: 1 },
    /* the two thrust arrows on the stand, named and valued live (the pressure part turns blue and points back when negative) */
    { t: P => `Momentum thrust ${fmt((P.Fm || 0) / 1000, 1)} kN`, p: P => { const a = RIG.cArrows(P); return [a.ax - a.lm * .5, -.98 + .16, .5]; }, show: P => P.mode === 'i4' && P.Fm > 500, np: 1 },
    { t: P => `Pressure thrust ${sgn((P.Fp || 0) / 1000, 1)} kN`, p: P => { const a = RIG.cArrows(P); return [a.ax - a.lm - a.lp * .5, (P.Fp >= 0 ? -.98 : -1.08) - .2, .5]; }, show: P => P.mode === 'i4' && Math.abs(P.Fp || 0) > 800 && RIG.cArrows(P).lp > .1, c: 'snd', np: 1 }
  ],
  i11: [
    { t: () => 'Lateral · ' + RIG.micL('lat'), sub: 'beside the runway, where take-off is loudest', p: () => RIG.dMic('lat'), cls: () => RIG.micCls('lat'), pri: () => RIG.micOn('lat') ? .5 : 2.5 },
    { t: () => 'Flyover · ' + RIG.micL('fly'), sub: 'under the climb-out', p: () => RIG.dMic('fly'), cls: () => RIG.micCls('fly'), pri: () => RIG.micOn('fly') ? .5 : 2.5, l: 1 },
    { t: () => 'Approach · ' + RIG.micL('app'), sub: 'under the 3° glide', p: () => RIG.dMic('app'), cls: () => RIG.micCls('app'), pri: () => RIG.micOn('app') ? .5 : 2.5 },
    { t: () => LAY.cls === 'phone' ? '2,000 m' : '2,000 m before threshold', p: () => [FLIGHT.vx(-1), 0, FLIGHT.dimZ], c: 'zone' },
    { t: () => LAY.cls === 'phone' ? '6,500 m' : '6,500 m from brake release', p: () => [FLIGHT.vx(5.2), 0, FLIGHT.dimZ], c: 'zone' },
    { t: () => LAY.cls === 'phone' ? '450 m' : '450 m to the side', p: () => { const m = FLIGHT.vmic('lat'); return [m[0], 0, m[2] * .6]; }, c: 'zone' },
    { t: 'Threshold', sub: 'brake release for take-off', p: [0, 0, -.05] }
  ],
  i12: [
    { t: 'Boundary layer', p: () => [-4.2, PROF.fus(-4.2) + PROF.blD(-4.2) * .8, 0] },
    { t: 'Tail fan', p: P => P.bli ? [-.4, .9, 0] : [-.4, .9, 1.8] },
    { t: 'Wake', p: P => [1.8, P.bli ? -.35 : 0, 0], l: 1 },
    { t: 'Jet', p: P => P.bli ? [1.6, .62, 0] : [1.5, .1, 1.8], c: 'hot' }
  ]
};
LBL.i2 = LBL.i2.concat([0, 1, 2, 3].map(z => ({ z, t: () => RIG.bZone(z).t, p: () => RIG.bZone(z).p, show: () => !!RIG.bZone(z).p, c: 'zone' })));
LBL['i2-3d'] = LBL.i2; LBL['i4-3d'] = LBL.i4; LBL.i5 = LBL.i4.slice(0, 3).concat([{ t: 'Flame holder', p: [-.9, .33, 0], show: P => P.reheat, c: 'hot' }, { t: 'Petals', p: () => { const G = RIG.cG(); return [G.xe * .6, -(G.re + G.rt) / 2 - .12, 0]; }, l: 1 }]);

/* on a phone the stage is small: keep at most three named labels per pose */
const PHONE_LBL = { i1: ['Highlight', 'Capture streamtube', 'Stagnation point'], i2: ['Oblique shock', 'Normal shock', 'Cowl lip'], 'i2-3d': ['Oblique shock', 'Normal shock', 'Cowl lip'], i4: ['Throat', 'Exit', 'Shock diamond'], 'i4-3d': ['Throat', 'Exit', 'Shock diamond'], i5: ['Throat', 'Flame holder', 'Petals'], i6: ['Translating sleeve', 'Cascades', 'Blocker doors'], i7: ['Nacelle', 'Pylon', 'Lip suction'], i9: ['Core jet', 'Bypass jet', 'Loudest direction'], i10: ['Liner', 'Spinning mode'], i12: ['Boundary layer', 'Tail fan', 'Jet'], i11: [] };
const lblOnPhone = (key, d) => { if (d.np) return false; if (STAGE.hl && typeof d.t === 'string' && STAGE.hl.includes(d.t)) return true; const L = PHONE_LBL[key]; if (!L) return true; if (d.c === 'zone') return d.z == null || d.z === 0 || d.z === 3; return typeof d.t !== 'string' || L.includes(d.t); };

/* ---------- facade: the app talks to this only ---------- */
const PDEF = { kt: 0, rwy: 'dry', slim: 0, nB: 18, nV: 40, mode: 'hook', cut: 1, U: 600, fat: 0, jet: 1, rings: 1, ringMode: 'jet', ringLevel: .6, ringAng: 40, mic: 0, micDist: 300, micSpec: null, stream: 0, M0: .2, Mth: .6, CR: 1.3, cw: 0, sep: 0, ground: 0, vortex: 0, MFR: 1, deploy: 0, revP: 1, reingest: 0, dist: 0, dd: .06, dang: 90, stall: 0, liner: 0, linerExplode: 0, chevron: 0, modeOn: 0, mM: 4, mSpin: 1, mCut: 0, fanRpm: 4000, buzz: 0, drag: 0, dragF: 0, dragW: 0, rs: 1, pos: 'fwd', gully: 0, ar: 1.6875, npr: 3, nz: null, Tt: 800, Mj: 1.4, F: 40000, Fm: 40000, Fp: 0, g: 1.4, petals: 0, reheat: 0, thr: 1, vec: 0, mixer: 0, surge: 0, nozMode: 'i4', M: 2, angs: [10, 10], inlet: null, regime: 'critical', demand: .55, capture: 1, mixed: 0, AtAc: .7, started: 0, unstartAt: 0, phase: 'to', ft: .55, trace: null, bli: 1, bf: .4, bd: .15, bDv: 80, bVj: 300 };
const P_ = () => STAGE.P;
const STAGE = {
  P: Object.assign({}, PDEF), cs: 'A', key: 'hook', be: null, ready: false, dirty: true, userMoved: false,
  get pose() { return this.key; },
  show(set, key) {
    key = POSES[key] ? key : (set === 'B' ? 'i2' : set === 'C' ? 'i4' : set === 'D' ? 'i11' : set === 'E' ? 'i12' : 'hook');
    set = POSES[key].s;
    const changed = set !== this.cs || key !== this.key;
    const prevSet = this.cs; this.cs = set; this.key = key;
    if (changed) this.userMoved = false;
    if (this.be && changed) safe('stage.show', () => this.be.show(set, key, prevSet !== set));
    LBLS.build(key);
    this.dirty = true;
  },
  set(a, b) {
    const o = typeof a === 'string' ? { [a]: b } : (a || {});
    const ch = {}; let any = false;
    for (const k in o) { if (o[k] !== this.P[k] || typeof o[k] === 'object') { this.P[k] = o[k]; ch[k] = 1; any = true; } }
    if (!any) return;
    if (this.be) safe('stage.set', () => this.be.update(this.P, ch));
    this.dirty = true;
  },
  resize() { LBLS.build(this.key); if (this.be) safe('stage.resize', () => this.be.resize()); this.dirty = true; },
  resetView() { this.userMoved = false; if (this.be) safe('stage.reset', () => this.be.fly(true)); this.dirty = true; },
  bigState(text, ms) { const b = $('#bigState'); if (!b) return; b.textContent = text; b.classList.add('on'); clearTimeout(this._bt); this._bt = setTimeout(() => b.classList.remove('on'), ms || 1400); },
  shake() {
    if (S.rm) return; const st = $('#stage'); const t0 = now();
    const f = () => { const k = (now() - t0) / 300; if (k >= 1) { st.style.transform = ''; return; } const a = 6 * (1 - k); st.style.transform = `translate(${(Math.random() * 2 - 1) * a}px,${(Math.random() * 2 - 1) * a}px)`; requestAnimationFrame(f); };
    f();
  },
  burst(type) {
    const fl = $('#flash'); if (!fl) return;
    const p = this.be && this.be.project ? this.be.project(this.cs === 'C' ? [-1.2, 0, 0] : this.cs === 'B' ? RIG.bPt('lip') : [-.3, 0, 0]) : null;
    if (p) { fl.style.setProperty('--fx', p[0] + 'px'); fl.style.setProperty('--fy', p[1] + 'px'); }
    fl.classList.add('on'); setTimeout(() => fl.classList.remove('on'), S.rm ? 500 : 260);
  },
  /* a one-line caption over the stage, used while a prediction plays out on the model */
  caption(text) {
    const c = $('#stageCap'); if (!c) return;
    if (!text) { c.classList.remove('on'); return; }
    const sf = LAY.safe || { x: 0, y: 0, w: $('#stage').clientWidth, h: 400 };
    c.style.left = Math.round(sf.x + sf.w / 2) + 'px'; c.style.top = Math.round(sf.y + sf.h - 8) + 'px'; c.style.maxWidth = Math.round(Math.max(240, sf.w - 24)) + 'px';
    c.textContent = text; c.classList.add('on');
  },
  /* pulse the named on-model labels (the step's "look here") */
  highlight(list) {
    const k = (list || []).join('|'); if (k === this._hl) return; this._hl = k; this.hl = list && list.length ? list : null;
    LBLS.key = null; LBLS.build(this.key); this.dirty = true;
  },
  mode() { return this.be ? this.be.name : 'none'; }
};
W_.STAGE = STAGE;

/* label overlay, shared by both renderers.
   Each label is a dot pinned to its 3D point plus a pill placed by a screen-space de-collision pass:
   labels are placed in priority order (highlighted, then hot, then plain, then zone readouts) and each
   tries the right side, the left side, then steps up and down (with a short leader line back to its dot).
   Grips and their drag hints are placed first and never move; a label that finds no clear spot is hidden. */
const LBLS = {
  els: [], key: null,
  ov(a, b) { return Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y)); },
  build(key) {
    const box = $('#labels'); if (!box) return;
    if (this.key === key && this.cls === LAY.cls && this.els.length) return; this.cls = LAY.cls;
    this.key = key; box.innerHTML = ''; this.els = [];
    if (D_.fonts && D_.fonts.ready && !this.fw) { this.fw = 1; D_.fonts.ready.then(() => { this.els.forEach(o => { o.w = 0; }); STAGE.dirty = true; }); }
    (LBL[key] || []).filter(d => LAY.cls !== 'phone' || lblOnPhone(key, d)).forEach((d, i) => {
      const e = H('div', { class: 'lbl lbl-h' + (d.c ? ' lbl-' + d.c : '') }); e.innerHTML = '<i></i><b></b><span></span>'; box.appendChild(e);
      this.els.push({ d, e, i, ld: e.children[1], sp: e.lastChild, txt: null, w: 0, h: 0 });
    });
  },
  /* stage-space rectangles the labels must keep clear of (besides the grips) */
  fixed() {
    const out = [], st = $('#stage'); if (!st) return out; const r0 = st.getBoundingClientRect();
    ['#stageCap.on', '#dock.on', '#tools'].forEach(q => { const e = $(q); if (!e || !e.offsetWidth) return; const r = e.getBoundingClientRect(); out.push({ x: r.left - r0.left, y: r.top - r0.top, w: r.width, h: r.height }); });
    return out;
  },
  place(project, hidden) {
    const W = $('#stage').clientWidth, sf = LAY.safe || { x: 0, y: 0, w: W, h: 400 }, phone = LAY.cls === 'phone';
    const P = STAGE.P, hl = STAGE.hl;
    const taken = hidden ? [] : ((W_.HANDLES && HANDLES.rects) || []).concat(this.fixed());
    /* keep the labels off the aircraft on the airport stage */
    if (!hidden && STAGE.cs === 'D') { const q = FLIGHT.V(FLIGHT.pos(P.phase || 'to', clamp(P.ft, 0, 1))), sc = SETD.scale(), a = project([q[0] - .45 * sc, q[1] + .05 * sc, q[2]]), b = project([q[0] + .5 * sc, q[1] + .1 * sc, q[2]]); if (a && b && a[2] !== false && b[2] !== false) { const w = Math.max(30, Math.abs(b[0] - a[0])); taken.push({ x: (a[0] + b[0]) / 2 - w / 2, y: (a[1] + b[1]) / 2 - w * .3, w, h: w * .6 }); } }
    const todo = [];
    this.els.forEach(o => {
      const d = o.d;
      let vis = !hidden && (!d.show || !!safe('lbl.show', () => d.show(P)));
      const p = vis ? safe('lbl.p', () => typeof d.p === 'function' ? d.p(P) : d.p) : null;
      const s = p ? project(p) : null;
      if (!s || s[2] === false) vis = false;
      else if (s[1] < sf.y - 6 || s[1] > sf.y + sf.h + (phone ? 2 : 24) || s[0] < 0 || s[0] > W) vis = false;
      if (!vis) { o.e.classList.add('lbl-h'); o.vis = false; return; }
      const t = typeof d.t === 'function' ? d.t(P) : d.t, sub = phone ? '' : (typeof d.sub === 'function' ? d.sub(P) : d.sub) || '';
      const key = t + '|' + sub;
      if (key !== o.txt) { o.sp.innerHTML = esc(t) + (sub ? '<small>' + esc(sub) + '</small>' : ''); o.e.classList.toggle('lbl-sub', !!sub); o.txt = key; o.w = 0; }
      if (d.cls) { const c = safe('lbl.cls', () => d.cls(P)) || ''; if (c !== o.cx) { if (o.cx) o.cx.split(' ').forEach(k => o.e.classList.remove(k)); if (c) c.split(' ').forEach(k => o.e.classList.add(k)); o.cx = c; } }
      const isHl = !!(hl && hl.some(h => t.startsWith(h)));
      o.e.classList.toggle('lbl-hl', isHl);
      if (!o.w) { o.w = o.sp.offsetWidth; o.h = o.sp.offsetHeight; }
      o.x = s[0]; o.y = s[1]; o.vis = true;
      o.pri = isHl ? 0 : d.pri ? (safe('lbl.pri', () => d.pri(P)) || 2) : d.c === 'hot' ? 1 : d.c === 'zone' ? 3 : 2;
      todo.push(o);
      taken.push({ x: s[0] - 5, y: s[1] - 5, w: 10, h: 10, dot: o });
    });
    todo.sort((a, b) => a.pri - b.pri || a.i - b.i);
    const x0 = sf.x - 6, x1 = sf.x + sf.w + (phone ? 40 : 64), y0 = sf.y - 10, y1 = sf.y + sf.h + (phone ? 6 : 26);
    todo.forEach(o => {
      const w = o.w, h = o.h, gap = 10, step = h + 4;
      const rightFirst = o.d.l ? !(o.x - gap - w < x0) : o.x + gap + w <= x1;
      const sides = rightFirst ? [1, -1] : [-1, 1];
      let best = null, bestS = 1e18;
      for (const k of [0, -1, 1, -2, 2]) {
        for (const sd of sides) {
          const r = { x: sd > 0 ? o.x + gap : o.x - gap - w, y: o.y - h / 2 + k * step, w, h };
          let sc = 0;
          for (const q of taken) if (q.dot !== o) sc += this.ov(r, q);
          const out = Math.max(0, x0 - r.x) + Math.max(0, r.x + w - x1) + Math.max(0, y0 - r.y) + Math.max(0, r.y + h - y1);
          sc += out * h * 4 + Math.abs(k) * 2;
          if (sc < bestS) { bestS = sc; best = { r, k, sd }; }
          if (sc <= Math.abs(k) * 2) break;
        }
        if (bestS <= Math.abs(k) * 2) break;
      }
      const clear = bestS <= 4 + 2 * 2;
      if (!clear && o.pri >= 1) { o.e.classList.add('lbl-h'); return; }
      taken.push(best.r);
      const dy = best.r.y + h / 2 - o.y;
      o.e.style.transform = `translate(${Math.round(o.x)}px,${Math.round(o.y)}px)`;
      o.sp.style.transform = `translate(${Math.round(best.r.x - o.x)}px,${Math.round(best.r.y - o.y)}px)`;
      if (Math.abs(dy) > 1) { const L = o.ld.style, R = best.sd > 0, dn = dy > 0; L.display = 'block'; L.top = Math.round(Math.min(0, dy)) + 'px'; L.height = Math.round(Math.abs(dy)) + 'px'; L.left = (R ? 0 : -9) + 'px';
        L.borderLeftWidth = R ? '1.5px' : '0'; L.borderRightWidth = R ? '0' : '1.5px'; L.borderBottomWidth = dn ? '1.5px' : '0'; L.borderTopWidth = dn ? '0' : '1.5px'; L.borderRadius = R ? (dn ? '0 0 0 6px' : '6px 0 0 0') : (dn ? '0 0 6px 0' : '0 6px 0 0'); } else o.ld.style.display = 'none';
      o.e.classList.remove('lbl-h');
    });
  }
};

/* ---------- helpers that both renderers use ---------- */
const RIG = {
  sectorC: 215,
  k() { const P = STAGE.P; return (1 + .9 * clamp(P.fat || 0, -.1, 1)) * (P.mode === 'i7' ? (P.rs || 1) : 1); },
  engOff() { const P = STAGE.P, k = this.k(); const pos = P.mode === 'i7' ? P.pos : 'fwd'; const o = pos === 'tuck' ? [.7, .28, 0] : pos === 'over' ? [0, 4.15, 0] : [0, 0, 0]; if (pos !== 'over') o[1] -= (k - 1) * 1.3; else o[1] += (k - 1) * 1.3; return o; },
  engPt(p) { const o = this.engOff(); return [p[0] + o[0], p[1] + o[1], p[2] + o[2]]; },
  sleeveK(d) { return smooth(clamp((d || 0) / .85, 0, 1)); },
  doorA(d) { return 55 * smooth(clamp(((d || 0) - .15) / .85, 0, 1)); },
  /* stagnation point on the lip: outer side when MFR > 1, inner side when MFR < 1 */
  stag() { const P = STAGE.P, k = this.k(); const m = P.M0 < .04 ? 3 : Math.max(.2, P.MFR || 1); const s = clamp(Math.log(m) / Math.log(2.11), -1, 1); const L = s >= 0 ? PROF.outerLip : PROF.innerLip; const i = Math.round(Math.abs(s) * .45 * (L.length - 1)); return [L[i][0], L[i][1] * k]; },
  micPos() { return [this.micX(P_().micDist), -1.75 + .9, 2.2]; },
  /* the microphone slides along the ground: 50 m to 3.2 km on a log scale */
  micX(d) { return 3.6 + 1.05 * Math.log2(clamp(d || 300, 50, 3200) / 50); },
  ringPt() { const P = STAGE.P; if (P.ringMode === 'omni') return [.5 + 4.8 * Math.cos(60 * DEG), 4.8 * Math.sin(60 * DEG), 0]; const a = (P.ringMode === 'fan' ? 145 : 35) * DEG, src = P.ringMode === 'fan' ? [-1.55, 0, 0] : [4.5, 0, 0]; return this.engPt([src[0] + 4.2 * Math.cos(a), 4.2 * Math.sin(a), 0]); },
  /* Set B geometry */
  bGeo() {
    const P = STAGE.P, angs = (P.angs && P.angs.length ? P.angs : [10, 10]);
    const I = P.inlet || PH.rampInlet(P.M || 2, angs);
    const L = INLET.lipDesign, pts = INLET.rampPts(angs), hs = INLET.hinges(angs);
    const yR = x => { for (let i = pts.length - 1; i > 0; i--) if (x >= pts[i - 1][0]) { const a = pts[i - 1], b = pts[i]; if (x > b[0]) { const s = (b[1] - a[1]) / (b[0] - a[0] || 1); return b[1] + (x - b[0]) * s; } return a[1] + (b[1] - a[1]) * (x - a[0]) / ((b[0] - a[0]) || 1); } return 0; };
    const xe = pts[pts.length - 1][0], ye = pts[pts.length - 1][1], xf = L[0] + 3.3;
    const floor = x => x <= xe ? yR(x) : ye - (x - xe) * Math.tan(3 * DEG);
    const ceil = x => L[1] + Math.max(0, x - L[0]) * Math.tan(3 * DEG);
    const lines = INLET.shockLines(I, angs);
    const reg = P.regime || 'critical', d = P.demand == null ? .55 : P.demand;
    let xt = L[0];
    if (reg === 'subcritical') xt = L[0] - .7 * clamp((.45 - d) / .45, 0, 1) - .05;
    else if (reg === 'supercritical') xt = L[0] + .9 * clamp((d - .6) / .4, 0, 1) + .05;
    else if (reg === 'detached' || reg === 'unstarted') xt = (reg === 'detached' ? (lines.length ? lines[lines.length - 1].p[0] : 0) : L[0]) - .55;
    else if (reg === 'started') xt = L[0] + .7;
    const mixedLip = P.mixed ? [L[0] - .55, L[1] + .02] : null;
    const throat = P.mixed ? (() => { const h0 = L[1] - floor(L[0]); return [xe, floor(xe) + clamp(P.AtAc || .7, .4, 1) * h0]; })() : null;
    return { I, L, pts, hs, yR, xe, ye, xf, floor, ceil, lines, xt, reg, mixedLip, throat, angs, bow: reg === 'detached' || reg === 'unstarted' };
  },
  bPt(which) {
    const G = this.bGeo(), L = G.mixedLip || G.L;
    if (which === 'lip') return [L[0], L[1], .8];
    if (which === 'r1') { const x = Math.min(.6, G.hs[1] ? G.hs[1][0] * .5 : .6); return [x, G.yR(x) - .2, .8]; }
    if (which === 'r2') { const h = G.hs[1] || [1.2, .2]; const x = h[0] + .35; return [x, G.yR(x) - .2, .8]; }
    if (which === 'os') { const l = G.lines[0]; if (!l) return null; const s = .38 * Math.min(2.6, (G.L[1] - l.p[1]) / Math.sin(l.a)); return [l.p[0] + s * Math.cos(l.a), l.p[1] + s * Math.sin(l.a), .8]; }
    if (which === 'ns') return [G.xt, (G.floor(G.xt) + Math.min(G.ceil(G.xt), G.L[1])) / 2 + (G.bow ? .35 : 0), .8];
    return null;
  },
  bZone(z) {
    const G = this.bGeo(), I = G.I, P = STAGE.P, L = G.mixedLip || G.L;
    if (z === 0) return { t: 'M ' + (P.M || 2).toFixed(2), p: [-.75, 1.95, .8] };
    if (z <= I.shocks.length && !G.bow) { const s = I.shocks[z - 1], h0 = G.lines[z - 1].p, h1 = G.lines[z] ? G.lines[z].p : [Math.min(L[0], G.xt) - .1, 0]; const x = (h0[0] + h1[0]) / 2 + (z === I.shocks.length ? .15 : .25); return { t: 'M ' + s.Mout.toFixed(2), p: [x, G.yR(x) + .5, .8] }; }
    if (z === 3 || z > I.shocks.length) { if (z !== 3) return {}; const x = G.L[0] + 1.3, M2 = G.bow ? .62 : (I.term ? I.term.M2 : .7); return { t: 'M ' + M2.toFixed(2), p: [x, (G.floor(x) + G.ceil(x)) / 2, .8] }; }
    return {};
  },
  /* the thrust-arrow lengths on the nozzle stand (shared with SETC) */
  cArrows(P) { const Fm = Math.max(0, P.Fm || 0), Fp = P.Fp || 0, sc = x => 1.25 * Math.sqrt(Math.max(0, x) / 4e4); const lm = clamp(sc(Fm), .05, 2.3), lp = clamp(sc(Math.abs(Fp) + Fm) - sc(Fm), 0, .9); return { lm, lp, ax: P.nozMode === 'i5' ? .4 : 1.1 }; },
  /* Set C geometry */
  cG() { const P = STAGE.P; return PROF.noz({ ar: P.ar, thr: P.nozMode === 'i5' && isFinite(P.thr) ? clamp(P.thr, .6, 1.5) : 1, x0: P.nozMode === 'i5' ? -2.2 : -1.2 }); },
  plume() {
    const P = STAGE.P, nz = P.nz, G = this.cG();
    if (!nz) return { kind: 'none', G };
    const pr = nz.pe * (P.npr || nz.NPR);
    const De = 2 * G.re, Mj = Math.max(1.0001, P.Mj || 1.2), Dj = PH.jetDia(De, Mj, nz.Me, P.g || 1.4);
    const L = nz.regime === 'sub' ? 0 : PH.cellLen(Dj, Math.max(1.0247, Mj));
    const kind = nz.regime === 'sub' ? 'sub' : nz.regime === 'ideal' || Math.abs(Math.log(pr)) < .03 ? 'ideal' : pr > 1 ? 'under' : 'over';
    return { kind, G, L, A: clamp(Math.abs(Math.log(pr)) * .5, .04, .45), pr, De, Dj, disc: pr > 2 || pr < .5 };
  },
  cPt(which) {
    const pl = this.plume(); if (pl.kind === 'none' || pl.kind === 'sub' || pl.kind === 'ideal') return null;
    const v = STAGE.P.vec * DEG || 0, G = pl.G, s = which === 'dia' ? 1.35 * pl.L : .6 * pl.L;
    if (which === 'disc' && !pl.disc) return null;
    const x = G.xe + s * Math.cos(v), y = -s * Math.sin(v);
    return [x, y + (which === 'dia' ? pl.G.re * .9 : -pl.G.re * .2), 0];
  },
  /* Set D helpers */
  micOn(k) { const P = STAGE.P; return k === 'app' ? P.phase === 'app' : P.phase !== 'app'; },
  micL(k) { const P = STAGE.P, tr = P.trace; if (!this.micOn(k)) return k === 'app' ? 'approach only' : 'take-off only'; if (!tr || !tr[k]) return '…'; const i = Math.round(clamp(P.ft, 0, 1) * (tr[k].L.length - 1)); return tr[k].L[i].toFixed(1) + ' dB'; },
  micCls(k) { return (this.micOn(k) ? 'lbl-c' + { lat: 1, fly: 2, app: 3 }[k] : 'lbl-off') + (this.micOn(k) && SETD.flash[k] > .45 ? ' lbl-ping' : ''); },
  dMic(k) { const m = FLIGHT.vmic(k); return [m[0], FLIGHT.micH + .04, m[2]]; }
};

/* ================================================================
   three.js renderer
   ================================================================ */
let T3 = null;
const GLR = {
  name: 'gl', r: null, scene: null, cam: null, ctl: null, canvas: null, sets: {}, t: 0, tier: 'high', cur: null, flight: null, frames: 0, ftAcc: 0, dead: false,
  init() {
    T3 = W_.THREE;
    if (T3.ColorManagement) T3.ColorManagement.legacyMode = false;
    this.tier = (LAY.W < 600 || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4)) ? 'low' : 'high';
    const st = $('#stage'), cv = D_.createElement('canvas'); cv.id = 'gl'; cv.setAttribute('aria-label', 'Interactive 3D model. Drag to orbit, pinch or scroll to zoom.'); cv.setAttribute('role', 'img');
    st.insertBefore(cv, $('.scrim-top'));
    this.canvas = cv;
    const r = new T3.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' });
    r.outputEncoding = T3.sRGBEncoding; r.setClearColor(0x000000, 0); r.toneMapping = T3.ACESFilmicToneMapping; r.toneMappingExposure = .78;
    this.r = r;
    const scene = new T3.Scene(); this.scene = scene;
    this.cam = new T3.PerspectiveCamera(30, 1, .05, 400);
    try { const pm = new T3.PMREMGenerator(r); scene.environment = pm.fromScene(new T3.RoomEnvironment(), .04).texture; pm.dispose(); } catch (e) { errlog.push('env: ' + e.message); }
    const key = new T3.DirectionalLight(0xfff4e6, 1.25); key.position.set(-6, 8, 7); scene.add(key);
    const rim = new T3.DirectionalLight(0xa9c8ff, .9); rim.position.set(6, 4, -8); scene.add(rim);
    scene.add(new T3.HemisphereLight(0xcfd8e6, 0x1a1410, .25));
    MAT.init();
    this.sets.A = SETA.build(); scene.add(this.sets.A);
    this.sets.B = SETB.build(); scene.add(this.sets.B);
    this.sets.C = SETC.build(); scene.add(this.sets.C);
    this.sets.D = SETD.build(); scene.add(this.sets.D);
    this.sets.E = SETE.build(); scene.add(this.sets.E);
    if (T3.OrbitControls) {
      const c = new T3.OrbitControls(this.cam, cv);
      c.enablePan = false; c.enableDamping = true; c.dampingFactor = .08; c.rotateSpeed = .6;
      c.addEventListener('start', () => { STAGE.userMoved = true; this.flight = null; });
      c.addEventListener('change', () => { STAGE.dirty = true; });
      this.ctl = c;
    }
    cv.addEventListener('dblclick', () => STAGE.resetView());
    cv.addEventListener('webglcontextlost', ev => { ev.preventDefault(); this.lost = true; }, false);
    cv.addEventListener('webglcontextrestored', () => { this.lost = false; STAGE.dirty = true; }, false);
    this.resize();
    Object.keys(this.sets).forEach(k => this.sets[k].visible = k === STAGE.cs);
    this.update(STAGE.P, Object.assign({}, PDEF, { all: 1 }));
    this.fly(false, true);
    requestAnimationFrame(() => cv.classList.add('on'));
    this.loop = this.loop.bind(this); this.last = now(); requestAnimationFrame(this.loop);
  },
  show(set, key, newSet) {
    const swap = () => { Object.keys(this.sets).forEach(k => this.sets[k].visible = k === set); this.update(STAGE.P, { all: 1 }); this.fly(false, true); STAGE.dirty = true; };
    if (newSet && !S.rm) {
      this.canvas.classList.add('dip'); $('#labels').style.opacity = '0';
      clearTimeout(this._dipT);
      this._dipT = setTimeout(() => { swap(); requestAnimationFrame(() => { this.canvas.classList.remove('dip'); $('#labels').style.opacity = ''; }); }, 250);
    } else if (newSet) swap();
    else this.fly(false, S.rm);
  },
  update(P, ch) {
    const s = STAGE.cs;
    if (s === 'D' && ch.phase && !ch.all && !STAGE.userMoved && this.cur) this.fly(false, S.rm);
    if (s === 'A' || ch.all) SETA.update(P, ch);
    if (s === 'B') SETB.update(P, ch);
    if (s === 'C') SETC.update(P, ch);
    if (s === 'D') SETD.update(P, ch);
    if (s === 'E') SETE.update(P, ch);
  },
  resize() {
    const st = $('#stage'); const W = st.clientWidth || LAY.W, H = st.clientHeight || LAY.H;
    this.W = W; this.H = H;
    const dpr = Math.min(W_.devicePixelRatio || 1, LAY.cls === 'phone' ? 1.5 : 2, this.tier === 'low' ? 1.5 : 2);
    this.r.setPixelRatio(dpr); this.r.setSize(W, H, false);
    if (!STAGE.userMoved) this.fly(false, true); else this.applyOffset();
  },
  target() { const pose = poseFor(STAGE.key, STAGE.P); return fitPose(pose, LAY.safe || { x: 0, y: 0, w: this.W, h: this.H }, this.W, this.H); },
  setCam(C) {
    const d = dirOf(C.az, C.el), cam = this.cam; cam.fov = C.fov || 30;
    cam.position.set(C.t[0] + d[0] * C.dist, C.t[1] + d[1] * C.dist, C.t[2] + d[2] * C.dist);
    cam.up.set(0, 1, 0); cam.lookAt(C.t[0], C.t[1], C.t[2]);
    this.cur = C; this.applyOffset();
    if (this.ctl) { this.ctl.target.set(C.t[0], C.t[1], C.t[2]); this.ctl.minDistance = C.dist * .25; this.ctl.maxDistance = C.dist * 3; }
  },
  applyOffset() {
    const C = this.cur, W = this.W, H = this.H, cam = this.cam; if (!C) return;
    const sf = LAY.safe || { x: 0, y: 0, w: W, h: H };
    cam.aspect = W / H; cam.setViewOffset(W, H, W / 2 - (sf.x + sf.w / 2), H / 2 - (sf.y + sf.h / 2), W, H); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  },
  readCam() { const c = this.ctl ? this.ctl.target : new T3.Vector3(...this.cur.t); const v = this.cam.position.clone().sub(c), d = v.length(); return { t: [c.x, c.y, c.z], az: Math.atan2(-v.x, v.z) / DEG, el: Math.asin(clamp(v.y / d, -1, 1)) / DEG, dist: d }; },
  fly(reset, instant) {
    const to = this.target();
    if (instant || !this.cur || S.rm) { this.flight = null; this.setCam(to); STAGE.dirty = true; return; }
    const from = this.readCam(); this.flight = { from, to, t0: now(), dur: 650 };
  },
  project(p) {
    const v = new T3.Vector3(p[0], p[1], p[2]).project(this.cam);
    if (v.z > 1 || v.z < -1) return [0, 0, false];
    return [(v.x + 1) / 2 * this.W, (1 - v.y) / 2 * this.H, true];
  },
  loop() {
    if (this.dead) return;
    requestAnimationFrame(this.loop);
    const tn = now(), dt = Math.min(.05, (tn - this.last) / 1000); this.last = tn;
    const anim = !S.rm && !S.paused && !D_.hidden;
    if (this.flight) {
      const f = this.flight, k = smooth(clamp((tn - f.t0) / f.dur, 0, 1));
      let daz = f.to.az - f.from.az; while (daz > 180) daz -= 360; while (daz < -180) daz += 360;
      this.setCam({ t: f.from.t.map((v, i) => lerp(v, f.to.t[i], k)), az: f.from.az + daz * k, el: lerp(f.from.el, f.to.el, k), dist: Math.exp(lerp(Math.log(f.from.dist), Math.log(f.to.dist), k)), fov: f.to.fov });
      if (k >= 1) this.flight = null;
      STAGE.dirty = true;
    }
    if (this.ctl) { this.ctl.update(); }
    if (!anim && !STAGE.dirty) return;
    if (anim) this.t += dt;
    const s = STAGE.cs, set = s === 'A' ? SETA : s === 'B' ? SETB : s === 'C' ? SETC : s === 'D' ? SETD : SETE;
    safe('frame.' + s, () => set.frame(this.t, anim ? dt : 0, STAGE.P));
    if (!this.lost) this.r.render(this.scene, this.cam);
    HANDLES.place(p => this.project(p), this.canvas.classList.contains('dip'));
    LBLS.place(p => this.project(p), this.canvas.classList.contains('dip'));
    STAGE.dirty = false;
    /* tier watchdog */
    this.frames++;
    if (this.frames > 20 && this.frames < 140) { this.ftAcc += dt; if (this.frames === 139 && this.ftAcc / 119 > .055 && this.tier === 'high') { this.tier = 'low'; this.resize(); } }
  }
};

/* ---------- materials & geometry helpers ---------- */
const MAT = {
  init() {
    const std = (c, r, m, o) => new T3.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: m, envMapIntensity: .55 }, o || {}));
    Object.assign(this, {
      cowl: std(0x9f998f, .5, .55, { side: T3.DoubleSide }), ti: std(0x7c7873, .42, .7, { side: T3.DoubleSide }), hot: std(0x6b5a4d, .6, .5, { side: T3.DoubleSide }),
      core: std(0x9a948b, .5, .55, { side: T3.DoubleSide }), dark: std(0x4a4f58, .6, .4, { side: T3.DoubleSide }), wing: std(0x7f7c77, .6, .3, { side: T3.DoubleSide }),
      cap: std(0x8a8378, .9, 0, { side: T3.DoubleSide }), stand: std(0x3b4048, .7, .3), glass: new T3.MeshStandardMaterial({ color: 0xcfe0ff, roughness: .1, metalness: 0, transparent: true, opacity: .1, depthWrite: false, side: T3.DoubleSide }),
      orange: new T3.MeshBasicMaterial({ color: 0xff6a1a }), blue: new T3.MeshBasicMaterial({ color: 0x3f9cff }), violet: new T3.MeshBasicMaterial({ color: 0xb9a7ff }),
      vcol: new T3.MeshBasicMaterial({ vertexColors: true, side: T3.DoubleSide, transparent: true, opacity: .92 }),
      grey: std(0x7d8189, .6, .3),
      blade: std(0x9a9893, .32, .78, { side: T3.DoubleSide, envMapIntensity: .8 })
    });
    const c = D_.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    this.dot = new T3.CanvasTexture(c);
    /* spinner swirl: u runs nose -> hub along the canvas x, v runs round the canvas y */
    const sc = D_.createElement('canvas'); sc.width = 256; sc.height = 512; const sx = sc.getContext('2d'), id = sx.createImageData(256, 512);
    for (let yy = 0; yy < 512; yy++) for (let xx = 0; xx < 256; xx++) {
      const u = xx / 255, v = yy / 511, f = ((v + .55 * Math.sqrt(u)) % 1 + 1) % 1, w = .05 + .05 * u;
      const on = u > .02 && u < .62 && (f < w) ? 1 : 0, k = (xx + yy * 256) * 4, edge = u > .62 ? 0 : 1;
      const base = [96, 102, 112], hub = [150, 146, 139], b = u > .62 ? hub : base;
      id.data[k] = on ? 236 : b[0]; id.data[k + 1] = on ? 236 : b[1]; id.data[k + 2] = on ? 232 : b[2]; id.data[k + 3] = 255 * edge + 255 * (1 - edge);
    }
    sx.putImageData(id, 0, 0); const st = new T3.CanvasTexture(sc); st.encoding = T3.sRGBEncoding; st.anisotropy = 4;
    this.spin = new T3.MeshStandardMaterial({ map: st, roughness: .3, metalness: .45, envMapIntensity: 1 });
  },
  pts(size) { return new T3.PointsMaterial({ size: size || 5, sizeAttenuation: false, map: this.dot, vertexColors: true, transparent: true, depthWrite: false, blending: T3.AdditiveBlending }); },
  add(fs, uniforms, opts) {
    return new T3.ShaderMaterial(Object.assign({ uniforms: Object.assign({ uT: { value: 0 }, uA: { value: 1 } }, uniforms), vertexShader: opts && opts.vs || VS_BASIC, fragmentShader: fs, transparent: true, depthWrite: false, blending: T3.AdditiveBlending, side: T3.DoubleSide }, opts && opts.o || {}));
  }
};
const VS_BASIC = `varying vec2 vUv; varying vec3 vN; varying vec3 vV; varying vec3 vP;
void main(){ vUv=uv; vec4 mv=modelViewMatrix*vec4(position,1.0); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); vP=position; gl_Position=projectionMatrix*mv; }`;
const col3 = h => new T3.Vector3(((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255);

/* revolve a meridional polyline [[x, r], ...] about the x axis between phi0 and phi1 (degrees; phi 0 = +y, 90 = +z) */
function revolve(pts, segs, p0, p1, closed) {
  const n = pts.length, m = segs + 1, pos = [], uv = [], idx = [];
  for (let j = 0; j < m; j++) { const ph = (p0 + (p1 - p0) * j / segs) * DEG, c = Math.cos(ph), s = Math.sin(ph); for (let i = 0; i < n; i++) { const p = pts[i]; pos.push(p[0], p[1] * c, p[1] * s); uv.push(i / (n - 1), j / segs); } }
  const nn = closed ? n : n - 1;
  for (let j = 0; j < segs; j++) for (let i = 0; i < nn; i++) { const i2 = (i + 1) % n, a = j * n + i, b = j * n + i2, c = (j + 1) * n + i, d = (j + 1) * n + i2; idx.push(a, c, b, b, c, d); }
  const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/* flat cut face of a closed meridional loop at angle phi */
function capGeo(loop, phi) {
  const c = Math.cos(phi * DEG), s = Math.sin(phi * DEG), v2 = loop.map(p => new T3.Vector2(p[0], p[1]));
  const tri = T3.ShapeUtils.triangulateShape(v2, []), pos = [];
  loop.forEach(p => pos.push(p[0], p[1] * c, p[1] * s));
  const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setIndex([].concat(...tri)); g.computeVertexNormals(); return g;
}
/* a revolved shell as {whole, cut} meshes, with grey cut faces on the cut version */
function shell(loop, mat, segs) {
  const g = new T3.Group();
  const whole = new T3.Mesh(revolve(loop, segs || 96, 0, 360, true), mat);
  const cut = new T3.Group(); cut.add(new T3.Mesh(revolve(loop, Math.round((segs || 96) * 250 / 360), 110, 360, true), mat));
  cut.add(new T3.Mesh(capGeo(loop, 110), MAT.cap)); cut.add(new T3.Mesh(capGeo(loop, 360), MAT.cap));
  g.add(whole, cut); g.userData = { whole, cut };
  return g;
}
const setCut = (g, on) => { g.userData.whole.visible = !on; g.userData.cut.visible = !!on; };
function tubeLine(pts, r, mat, segs) { const c = new T3.CatmullRomCurve3(pts.map(p => new T3.Vector3(p[0], p[1], p[2]))); return new T3.Mesh(new T3.TubeGeometry(c, segs || Math.max(8, pts.length * 2), r, 6, false), mat); }
function arrowMesh(mat, r) {
  const g = new T3.Group(); r = r || .035;
  const shaft = new T3.Mesh(new T3.CylinderGeometry(r, r, 1, 10), mat); shaft.rotation.z = -Math.PI / 2;
  const head = new T3.Mesh(new T3.ConeGeometry(r * 2.6, r * 7, 14), mat); head.rotation.z = -Math.PI / 2;
  g.add(shaft, head); g.userData = { shaft, head, r };
  g.setLen = L => { L = Math.max(.02, L); const hl = Math.min(r * 7, L * .5); shaft.scale.y = Math.max(.001, L - hl); shaft.position.x = (L - hl) / 2; head.position.x = L - hl / 2; head.scale.set(1, hl / (r * 7), 1); };
  g.setLen(1); return g;
}
/* thin twisted blade surface centred at phi = 0 (top) */
function bladeGeo(x0, x1, r0, r1, st0, st1, nr, nc, camber) {
  const pos = [], idx = [];
  for (let j = 0; j <= nr; j++) { const r = lerp(r0, r1, j / nr), st = lerp(st0, st1, j / nr) * DEG, ax = x1 - x0; for (let i = 0; i <= nc; i++) { const s = i / nc - .5; const x = (x0 + x1) / 2 + s * ax; const arcL = s * ax * Math.tan(st) + (camber || 0) * (1 - 4 * s * s) * ax; const ph = arcL / r; pos.push(x, r * Math.cos(ph), r * Math.sin(ph)); } }
  for (let j = 0; j < nr; j++) for (let i = 0; i < nc; i++) { const a = j * (nc + 1) + i, b = a + 1, c = a + nc + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/* a real wide-chord fan blade: a closed, cambered, thickened aerofoil stacked from hub to tip,
   with chord growing outboard, stagger twisting from ~22 deg (hub) to ~60 deg (tip), a swept leading
   edge and a rounded tip cap. Centred at phi = 0 (top); spun about +x. */
function fanBladeGeo(o) {
  o = Object.assign({ xm: -.20, r0: .27, r1: .975, c0: .25, c1: .40, st0: 22, st1: 60, cb0: .085, cb1: .022, t0: .10, t1: .045, sweep: .05, lean: .05, nr: 22, nc: 16 }, o || {});
  const pos = [], idx = [], nc = o.nc, ring = 2 * nc, rows = [];
  for (let j = 0; j <= o.nr; j++) {
    const u = j / o.nr, r = lerp(o.r0, o.r1, u), uu = u * u;
    const c = lerp(o.c0, o.c1, Math.pow(u, .8)), st = lerp(o.st0, o.st1, Math.pow(u, .85)) * DEG, cb = lerp(o.cb0, o.cb1, u), tm = lerp(o.t0, o.t1, Math.pow(u, .7));
    const dx = Math.cos(st), da = Math.sin(st), nx = -da, na = dx;
    /* centre of the section: aft sweep of the leading edge and a gentle circumferential lean toward the tip (scimitar) */
    const xc = o.xm + o.sweep * uu, ac = o.lean * uu * r;
    const pt = (sx, side) => {
      const xx = .5 - .5 * Math.cos(Math.PI * sx);           /* cosine spacing: dense at LE and TE */
      const yt = 5 * tm * c * (.2969 * Math.sqrt(xx) - .126 * xx - .3516 * xx * xx + .2843 * xx * xx * xx - .1036 * xx * xx * xx * xx);
      const yc = cb * c * 4 * xx * (1 - xx);
      const lx = (xx - .5) * c, ly = yc + side * yt;
      const X = xc + lx * dx + ly * nx, Aa = ac + lx * da + ly * na, ph = Aa / r;
      return [X, r * Math.cos(ph), r * Math.sin(ph)];
    };
    const row = [];
    for (let i = 0; i <= nc; i++) row.push(pt(i / nc, 1));              /* suction side LE -> TE */
    for (let i = nc - 1; i >= 1; i--) row.push(pt(i / nc, -1));         /* pressure side TE -> LE */
    rows.push(row); row.forEach(p => pos.push(p[0], p[1], p[2]));
  }
  for (let j = 0; j < o.nr; j++) for (let i = 0; i < ring; i++) { const a = j * ring + i, b = j * ring + (i + 1) % ring, c = a + ring, d = b + ring; idx.push(a, b, c, b, d, c); }
  /* tip cap: a fan of triangles about the tip mean line */
  const tipBase = o.nr * ring, cIdx = pos.length / 3; const tr = rows[o.nr]; let mx = 0, my = 0, mz = 0; tr.forEach(p => { mx += p[0]; my += p[1]; mz += p[2]; }); pos.push(mx / ring, my / ring, mz / ring);
  for (let i = 0; i < ring; i++) idx.push(tipBase + i, cIdx, tipBase + (i + 1) % ring);
  const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function instRing(geo, mat, n, skip, cap) {
  const m = new T3.InstancedMesh(geo, mat, Math.max(1, cap || n)); m.userData.skip = skip; reRing(m, n); return m;
}
/* re-lay an instanced ring with n members (live blade and vane counts) */
function reRing(m, n) {
  const skip = m.userData.skip, list = []; for (let i = 0; i < n; i++) { const ph = 360 * i / n; if (skip && skip(ph)) continue; list.push(ph); }
  const M = new T3.Matrix4(); list.length = Math.min(list.length, m.instanceMatrix.count);
  list.forEach((ph, i) => { M.makeRotationX(ph * DEG); m.setMatrixAt(i, M); });
  m.count = list.length; m.userData.phis = list; m.userData.n = n; m.instanceMatrix.needsUpdate = true; return m;
}
function canvasTex(w, h) { const c = D_.createElement('canvas'); c.width = w; c.height = h; const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; return { c, x: c.getContext('2d'), t }; }

/* ================================================================
   Set A: the nacelle
   ================================================================ */
const SETA = {
  build() {
    const A = this, root = new T3.Group(); A.root = root;
    const eng = new T3.Group(); A.eng = eng; root.add(eng);
    const fanSide = new T3.Group(); A.fanSide = fanSide; eng.add(fanSide);
    A.front = shell(PROF.front, MAT.cowl); fanSide.add(A.front);
    A.sleeveG = new T3.Group(); A.sleeve = shell(PROF.sleeve, MAT.cowl); A.sleeveG.add(A.sleeve); fanSide.add(A.sleeveG);
    /* spinner: solid, never cut, painted with the ground-crew spiral so you can see it turn */
    A.spinner = new T3.Mesh(revolve(PROF.spinner, 96, 0, 360, true), MAT.spin);
    A.coreS = shell(PROF.core, MAT.core); eng.add(A.coreS);
    A.plug = shell(PROF.plug, MAT.hot, 64); eng.add(A.plug);
    /* fan: 18 wide-chord twisted blades, spun as a group */
    A.fan = new T3.Group(); fanSide.add(A.fan); A.fan.add(A.spinner);
    const bg = fanBladeGeo();
    A.fanI = instRing(bg, MAT.blade, 18, null, 30); A.fan.add(A.fanI);
    for (let i = 0; i < 30; i++) A.fanI.setColorAt(i, new T3.Color(1, 1, 1)); A.fanI.instanceColor.needsUpdate = true;
    A.ogv = instRing(bladeGeo(.30, .50, .52, 1.0, 8, 12, 8, 6, .05), MAT.grey, 40, null, 80); fanSide.add(A.ogv);
    A.ogvCut = instRing(bladeGeo(.30, .50, .52, 1.0, 8, 12, 8, 6, .05), MAT.grey, 40, ph => ph < 110, 80); fanSide.add(A.ogvCut);
    /* pylon and wing */
    const ps = new T3.Shape(PROF.pylon.map(p => new T3.Vector2(p[0], p[1])));
    const pg = new T3.ExtrudeGeometry(ps, { depth: .18, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 2 }); pg.translate(0, 0, -.09);
    A.pylon = new T3.Mesh(pg, MAT.cowl); eng.add(A.pylon);
    const ws = new T3.Shape(PROF.wing.map(p => new T3.Vector2(p[0], p[1])));
    const wg = new T3.ExtrudeGeometry(ws, { depth: 5, bevelEnabled: false, curveSegments: 4 }); wg.translate(0, 0, -2.5);
    A.wing = new T3.Mesh(wg, MAT.wing); root.add(A.wing);
    /* ground */
    A.ground = new T3.Group(); root.add(A.ground);
    const grid = new T3.GridHelper(30, 30, 0x3a4250, 0x262c36); grid.position.y = -1.75; grid.material.transparent = true; grid.material.opacity = .55; A.ground.add(grid);
    const gp = new T3.Mesh(new T3.PlaneGeometry(30, 30), new T3.MeshBasicMaterial({ color: 0x0c0f14, transparent: true, opacity: .35, depthWrite: false })); gp.rotation.x = -Math.PI / 2; gp.position.y = -1.76; A.ground.add(gp); A.grid = grid; A.gp = gp; A.scroll = 0;
    A.buildReverser(); A.buildLiner(); A.buildChevrons(); A.buildFlow(); A.buildJets(); A.buildSound(); A.buildMisc();
    return root;
  },
  buildReverser() {
    const A = this;
    /* 16 cascade baskets, each a frame with 8 vanes, x 0.55..1.05, r 1.00..1.26 */
    const frame = new T3.BoxGeometry(.5, .26, .025); frame.translate(.8, 1.13, 0);
    const basketW = 2 * Math.PI * 1.13 / 16 * .92;
    const fG = new T3.BoxGeometry(.5, .26, basketW); fG.translate(.8, 1.13, 0);
    const edges = new T3.EdgesGeometry(fG);
    A.cascG = new T3.Group(); A.fanSide.add(A.cascG);
    const vane = new T3.BoxGeometry(.012, .25, basketW * .95); vane.rotateZ(-40 * DEG);
    const vaneList = [], baskets = [];
    for (let i = 0; i < 16; i++) { const ph = 360 * (i + .5) / 16; baskets.push(ph); }
    A.cascVanes = new T3.InstancedMesh(vane, MAT.grey, 16 * 8); A.cascFrames = new T3.InstancedMesh(new T3.BoxGeometry(.5, .02, basketW), MAT.dark, 32);
    const M = new T3.Matrix4(), R = new T3.Matrix4(), Tm = new T3.Matrix4();
    A.cascLayout = (cut) => { let n = 0, f = 0; baskets.forEach(ph => { if (cut && ph < 110) return; R.makeRotationX(ph * DEG); for (let v = 0; v < 8; v++) { Tm.makeTranslation(.58 + v * .06, 1.13, 0); M.multiplyMatrices(R, Tm); A.cascVanes.setMatrixAt(n++, M); } [1.005, 1.255].forEach(rr => { Tm.makeTranslation(.8, rr, 0); M.multiplyMatrices(R, Tm); A.cascFrames.setMatrixAt(f++, M); }); }); A.cascVanes.count = n; A.cascFrames.count = f; A.cascVanes.instanceMatrix.needsUpdate = true; A.cascFrames.instanceMatrix.needsUpdate = true; };
    A.cascG.add(A.cascVanes, A.cascFrames);
    /* 12 blocker doors hinged on the sleeve inner wall at x 0.80 */
    const dg = new T3.BufferGeometry(); const L = .5, w0 = .52, w1 = .3;
    dg.setAttribute('position', new T3.Float32BufferAttribute([0, 0, -w0 / 2, 0, 0, w0 / 2, -L, 0, w1 / 2, -L, 0, -w1 / 2], 3)); dg.setIndex([0, 1, 2, 0, 2, 3]); dg.computeVertexNormals();
    A.doors = new T3.InstancedMesh(dg, MAT.dark, 12); A.sleeveG.add(A.doors);
    A.doorLayout = (ang, cut) => { let n = 0; for (let i = 0; i < 12; i++) { const ph = 360 * (i + .5) / 12; if (cut && ph < 110) continue; R.makeRotationX(ph * DEG); Tm.makeTranslation(.80, .975, 0); const Rz = new T3.Matrix4().makeRotationZ(ang * DEG); M.multiplyMatrices(R, Tm).multiply(Rz); A.doors.setMatrixAt(n++, M); } A.doors.count = n; A.doors.instanceMatrix.needsUpdate = true; };
    /* reverse efflux: streaks leaving the cascades forward and outward */
    const N = GLR.tier === 'low' ? 160 : 320; A.effN = N;
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(new Float32Array(N * 6), 3)); g.setAttribute('color', new T3.Float32BufferAttribute(new Float32Array(N * 6), 3));
    A.eff = new T3.LineSegments(g, new T3.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: T3.AdditiveBlending }));
    A.effSeed = Array.from({ length: N }, (_, i) => ({ ph: Math.random() * 360, s: Math.random(), sp: .6 + Math.random() * .5, back: i % 9 === 0 }));
    A.fanSide.add(A.eff);
  },
  buildLiner() {
    const A = this, L = LINER; A.linerG = new T3.Group(); A.fanSide.add(A.linerG);
    const patch = (r, mat) => { const g = new T3.Group(); const m = new T3.Mesh(revolve([[L.x0, r], [L.x1, r]], 16, L.p0, L.p1, false), mat); g.add(m); return g; };
    /* perforated face sheet: holes drawn into an alpha texture */
    const ct = canvasTex(256, 256); const x = ct.x; x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 256); x.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { x.beginPath(); x.arc(8 + i * 16 + (j % 2) * 8, 8 + j * 16, 3.2, 0, 7); x.fill(); }
    const faceM = new T3.MeshStandardMaterial({ color: 0xc9c2b6, roughness: .5, metalness: .6, map: ct.t, alphaTest: .5, side: T3.DoubleSide });
    ct.t.wrapS = ct.t.wrapT = T3.RepeatWrapping; ct.t.repeat.set(3, 3);
    A.face = patch(L.r, faceM); A.back = patch(L.r + .06, MAT.hot);
    /* honeycomb: hex tubes 9 mm across, drawn 6x larger */
    const cell = .009 * 6, hex = new T3.CylinderGeometry(cell / 2, cell / 2, .05, 6, 1, true);
    const list = [], dph = cell * .87 / (L.r + .03) / DEG; let row = 0;
    for (let ph = L.p0 + dph / 2; ph < L.p1; ph += dph, row++) for (let x0 = L.x0 + cell / 2 + (row % 2) * cell / 2; x0 < L.x1 - cell / 3; x0 += cell) list.push([x0, ph]);
    A.honey = new T3.InstancedMesh(hex, new T3.MeshStandardMaterial({ color: 0xd8b48a, roughness: .55, metalness: .4, side: T3.DoubleSide }), list.length);
    const M = new T3.Matrix4(), R = new T3.Matrix4(), Tm = new T3.Matrix4();
    list.forEach((q, i) => { R.makeRotationX(q[1] * DEG); Tm.makeTranslation(q[0], L.r + .03, 0); M.multiplyMatrices(R, Tm); A.honey.setMatrixAt(i, M); });
    A.honeyG = new T3.Group(); A.honeyG.add(A.honey);
    A.linerG.add(A.face, A.honeyG, A.back);
  },
  buildChevrons() {
    const A = this; A.chev = new T3.Group(); A.fanSide.add(A.chev); A.chevC = new T3.Group(); A.eng.add(A.chevC);
    const ring = (x, r, n, len, grp) => { const pos = []; for (let i = 0; i < n; i++) { const a0 = 2 * Math.PI * i / n, a1 = 2 * Math.PI * (i + 1) / n, am = (a0 + a1) / 2; const rr = r - len * Math.tan(5 * DEG); pos.push(x, r * Math.cos(a0), r * Math.sin(a0), x, r * Math.cos(a1), r * Math.sin(a1), x + len, rr * Math.cos(am), rr * Math.sin(am)); } const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); const m = new T3.Mesh(g, MAT.cowl); grp.add(m); return m; };
    A.chevF = ring(1.55, 1.0, 12, .22, A.chev); A.chevK = ring(2.35, .345, 8, .12, A.chevC);
    /* move the chevron rings so that scale.x grows them aft from the lip */
    [A.chevF, A.chevK].forEach(m => { const x0 = m === A.chevF ? 1.55 : 2.35; m.geometry.translate(-x0, 0, 0); m.position.x = x0; });
  },
  buildFlow() {
    const A = this, N = GLR.tier === 'low' ? 300 : 600; A.pN = N;
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(new Float32Array(N * 6), 3)); g.setAttribute('color', new T3.Float32BufferAttribute(new Float32Array(N * 6), 3));
    A.parts = new T3.LineSegments(g, new T3.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: T3.AdditiveBlending })); A.parts.frustumCulled = false; A.eng.add(A.parts);
    A.pst = Array.from({ length: N }, () => ({ p: [0, 0, 0], t: [0, 0, 0], inside: false, cap: false, age: 0 }));
    A.capTube = new T3.Mesh(new T3.BufferGeometry(), new T3.MeshBasicMaterial({ color: 0x3f9cff, transparent: true, opacity: .085, depthWrite: false, side: T3.DoubleSide })); A.eng.add(A.capTube);
    A.capEdge = new T3.Group(); A.eng.add(A.capEdge);
    A.stagRing = new T3.Group(); A.eng.add(A.stagRing);
    /* separation bubble on the windward (far, -z) inner lip */
    const sepG = revolve([[-1.42, .975], [-1.25, .935], [-1.05, .945], [-.85, .955]], 24, 232, 308, false);
    const sm = MAT.add(`uniform float uT; uniform float uA; varying vec2 vUv; float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
      void main(){ float e=smoothstep(0.0,.25,vUv.y)*smoothstep(1.0,.75,vUv.y)*smoothstep(1.0,.55,vUv.x); float n=h(floor(vUv*vec2(9.0,14.0)+vec2(floor(uT*3.0),0.0)));
      float a=uA*e*(.55+.45*n); gl_FragColor=vec4(vec3(.12,.22,.45)*a*1.8, a*.85); }`, {}, { o: { blending: T3.NormalBlending } });
    A.sepM = sm; A.sep = new T3.Mesh(sepG, sm); A.sep.scale.set(1, .985, .985); A.fanSide.add(A.sep);
    /* ground vortex: a spiralling particle tube from the ground into the lip */
    const VN = 220, vg = new T3.BufferGeometry(); vg.setAttribute('position', new T3.Float32BufferAttribute(new Float32Array(VN * 3), 3)); vg.setAttribute('color', new T3.Float32BufferAttribute(new Float32Array(VN * 3), 3));
    A.vortex = new T3.Points(vg, MAT.pts(5)); A.vSeed = Array.from({ length: VN }, () => [Math.random(), Math.random() * 6.283, .05 + Math.random() * .12]); A.eng.add(A.vortex);
    /* total-pressure map disc at the fan face (i3) */
    A.ptex = canvasTex(256, 256);
    A.pmap = new T3.Mesh(new T3.RingGeometry(.30, .995, 96, 1), new T3.MeshBasicMaterial({ map: A.ptex.t, transparent: true, opacity: .9, side: T3.DoubleSide, depthWrite: false }));
    A.pmap.rotation.y = -Math.PI / 2; A.pmap.position.x = -.42; A.fanSide.add(A.pmap);
    /* drag arrows (i7) */
    A.dragG = new T3.Group(); A.eng.add(A.dragG);
    A.aFric = arrowMesh(MAT.orange); A.aFric.position.set(-.2, -1.38, .25); A.aFric2 = arrowMesh(MAT.orange); A.aFric2.position.set(-.2, -.6, 1.25);
    A.aInt = arrowMesh(MAT.orange, .045); A.aInt.position.set(1.0, 1.42, .2);
    A.aLip = arrowMesh(MAT.blue, .045); A.aLip.rotation.y = Math.PI; A.aLip.position.set(-1.45, 1.18, .2);
    A.dragG.add(A.aFric, A.aFric2, A.aInt, A.aLip);
    A.gullyM = new T3.Mesh(new T3.BoxGeometry(1.6, .35, .6), new T3.MeshBasicMaterial({ color: 0xff6a1a, transparent: true, opacity: .22, depthWrite: false })); A.gullyM.position.set(1.4, 1.55, 0); A.eng.add(A.gullyM);
    /* crosswind arrow */
    A.cwA = arrowMesh(MAT.blue, .05); A.cwA.rotation.y = -Math.PI / 2; A.cwA.position.set(-2.4, .6, -2.4); A.eng.add(A.cwA);
  },
  buildJets() {
    const A = this;
    const plumeFS = `uniform float uT; uniform float uA; uniform vec3 uC0; uniform vec3 uC1; uniform float uLen; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){ float s=vUv.x; float fr=pow(1.0-abs(dot(vN,vV)),1.4); float core=pow(abs(dot(vN,vV)),2.0);
        float n=n2(vec2(s*uLen*2.2-uT*3.0, vUv.y*12.0)); float a=uA*pow(1.0-s,1.6)*smoothstep(0.0,.04,s)*(.35+.65*n)*(.5*core+.6*fr);
        gl_FragColor=vec4(mix(uC0,uC1,smoothstep(0.0,.7,s))*a*1.8, a); }`;
    const pv = `uniform float uR0; uniform float uR1; uniform float uLen; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){ vUv=uv; float s=uv.x; float r=mix(uR0,uR1,pow(s,.85)); vec3 p=vec3(s*uLen, position.y*r, position.z*r);
        vec4 mv=modelViewMatrix*vec4(p,1.0); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`;
    const unit = revolve(Array.from({ length: 33 }, (_, i) => [i / 32, 1]), 48, 0, 360, false);
    /* revolve() writes uv.x along the profile; the vertex shader uses it as the downstream coordinate */
    A.coreJ = new T3.Mesh(unit, MAT.add(plumeFS, { uC0: { value: col3(0xffb070) }, uC1: { value: col3(0x8a5a40) }, uLen: { value: 6 }, uR0: { value: .34 }, uR1: { value: 1.0 } }, { vs: pv }));
    A.byJ = new T3.Mesh(unit, MAT.add(plumeFS, { uC0: { value: col3(0x9cc4ff) }, uC1: { value: col3(0x3a5a88) }, uLen: { value: 6 }, uR0: { value: .99 }, uR1: { value: 2.0 } }, { vs: pv }));
    A.coreJ.position.x = 2.35; A.byJ.position.x = 1.55; A.coreJ.frustumCulled = A.byJ.frustumCulled = false;
    A.coreJ.renderOrder = 3; A.byJ.renderOrder = 2;
    A.eng.add(A.coreJ, A.byJ);
    /* mixing-layer rings drifting downstream */
    A.mixRings = new T3.InstancedMesh(new T3.TorusGeometry(1, .012, 6, 48), new T3.MeshBasicMaterial({ color: 0xffb08a, transparent: true, opacity: .15, depthWrite: false, blending: T3.AdditiveBlending }), 10);
    A.mixRings.frustumCulled = false; A.eng.add(A.mixRings);
  },
  buildSound() {
    const A = this;
    /* unit sphere: uv.x = polar angle from +x / pi */
    const g = revolve(Array.from({ length: 49 }, (_, i) => { const t = Math.PI * i / 48; return [Math.cos(t), Math.sin(t)]; }), 64, 0, 360, false);
    const fs = `uniform float uA; uniform float uT0; uniform float uT1; uniform vec3 uC; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){ float th=vUv.x*180.0; float band=smoothstep(uT0-8.0,uT0+4.0,th)*smoothstep(uT1+8.0,uT1-4.0,th);
        float rim=pow(1.0-abs(dot(vN,vV)),3.0); float a=uA*band*(.15+1.2*rim); gl_FragColor=vec4(uC*a,a); }`;
    A.rings = []; A.ringG = new T3.Group(); A.eng.add(A.ringG);
    for (let i = 0; i < 6; i++) { const m = new T3.Mesh(g, MAT.add(fs, { uT0: { value: 20 }, uT1: { value: 55 }, uC: { value: col3(0xb9a7ff) } })); m.frustumCulled = false; m.renderOrder = 5; A.rings.push(m); A.ringG.add(m); }
    /* spinning duct mode on the inlet barrel (i10) */
    const mg = revolve([[-1.5, .94], [-1.25, .935], [-.9, .955], [-.37, .985]], 128, 0, 360, false);
    const mgC = revolve([[-1.5, .94], [-1.25, .935], [-.9, .955], [-.37, .985]], 90, 110, 360, false);
    const mvs = `varying vec2 vUv; varying vec3 vP; varying vec3 vN; varying vec3 vV; void main(){ vUv=uv; vP=position; vec4 mv=modelViewMatrix*vec4(position,1.0); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`;
    const mfs = `uniform float uT; uniform float uA; uniform float uM; uniform float uRot; uniform float uOn; varying vec3 vP;
      void main(){ float ph=atan(vP.z,vP.y); float x=vP.x; float k=uOn>.5?7.0:0.0;
        float c=cos(uM*ph-uRot+k*(x+0.37)); float st=smoothstep(.35,.95,c);
        float amp=uOn>.5?1.0:exp(-(-0.37-x)/0.1); float a=uA*st*amp*.9; gl_FragColor=vec4(vec3(.73,.65,1.0)*a,a); }`;
    A.modeM = MAT.add(mfs, { uM: { value: 4 }, uRot: { value: 0 }, uOn: { value: 0 } }, { vs: mvs });
    A.modeW = new T3.Mesh(mg, A.modeM); A.modeC = new T3.Mesh(mgC, A.modeM); A.fanSide.add(A.modeW, A.modeC);
  },
  buildMisc() {
    const A = this; A.micG = new T3.Group(); A.root.add(A.micG);
    const mp = RIG.micPos();
    const pole = new T3.Mesh(new T3.CylinderGeometry(.02, .02, .9, 8), MAT.grey); pole.position.set(mp[0], -1.75 + .45, mp[2]);
    const head = new T3.Mesh(new T3.SphereGeometry(.09, 16, 12), new T3.MeshStandardMaterial({ color: 0xb9a7ff, emissive: 0x4a3a99, roughness: .4 })); head.position.set(mp[0], mp[1], mp[2]);
    A.specTex = canvasTex(256, 128);
    A.spec = new T3.Sprite(new T3.SpriteMaterial({ map: A.specTex.t, transparent: true, depthWrite: false })); A.spec.scale.set(2.8, 1.4, 1); A.spec.position.set(mp[0], mp[1] + 1.1, mp[2]);
    A.micG.add(pole, head, A.spec); A.micX0 = mp[0];
  },
  /* ---------- parameter changes ---------- */
  update(P, ch) {
    const A = this, cut = !!P.cut, m = P.mode;
    [A.front, A.sleeve, A.coreS, A.plug].forEach(g => setCut(g, cut));
    { const nB = P.mode === 'i10' ? (P.nB || 18) : 18, nV = P.mode === 'i10' ? (P.nV || 40) : 40;
      if (A.fanI.userData.n !== nB) reRing(A.fanI, nB);
      if (A.ogv.userData.n !== nV) { reRing(A.ogv, nV); reRing(A.ogvCut, nV); } }
    if (A.micG) A.micG.position.x = RIG.micPos()[0] - A.micX0;
    A.ogv.visible = !cut; A.ogvCut.visible = cut; A.modeW.visible = !cut && P.modeOn; A.modeC.visible = cut && P.modeOn;
    const k = RIG.k(), off = RIG.engOff();
    A.fanSide.scale.set(1, k, k);
    A.eng.position.set(off[0], off[1], off[2]);
    const over = m === 'i7' && P.pos === 'over';
    A.pylon.scale.y = over ? -1 : 1; A.pylon.position.y = 0;
    A.pylon.visible = true; A.wing.visible = m !== 'i3' && m !== 'i10';
    A.ground.visible = m === 'i8' || m === 'i6' || (m === 'i1' && P.ground) || m === 'hook';
    /* runway surface: wet shows a blue sheen, ice a pale glaze; the grid scrolls at the ground speed (frame) */
    { const rw = m === 'i6' ? P.rwy : 'dry', c = { dry: [0x0c0f14, .35], wet: [0x1d4b70, .6], icy: [0xcfe3f5, .32] }[rw] || [0x0c0f14, .35]; A.gp.material.color.setHex(c[0]); A.gp.material.opacity = c[1]; if (m !== 'i6') A.grid.position.x = 0; }
    /* slim and light nacelle: a shorter inlet (front cowl compressed toward the fan case) */
    { const sl = m === 'i7' && P.slim ? .8 : 1; A.front.scale.x = sl; A.front.position.x = .55 * (1 - sl); }
    /* reverser */
    const dep = P.deploy || 0, sk = RIG.sleeveK(dep);
    A.sleeveG.position.x = .55 * sk;
    A.cascG.visible = dep > .01; if (ch.all || ch.cut || ch.deploy) { A.cascLayout(cut); A.doorLayout(RIG.doorA(dep), cut); }
    A.doors.visible = dep > .03; A.eff.visible = dep > .3 && P.revP > .02;
    /* liner */
    A.linerG.visible = !!P.liner && (m === 'i10');
    const ex = P.linerExplode || 0; { const a = 1 - .14 * ex / LINER.r, b = 1 + .14 * ex / (LINER.r + .06); A.face.scale.set(1, a, a); A.back.scale.set(1, b, b); }
    /* chevrons */
    A.chev.visible = A.chevC.visible = (P.chevron || 0) > .01; A.chevF.scale.x = A.chevK.scale.x = Math.max(.01, P.chevron || 0);
    /* flow */
    const flowOn = !!P.stream && (m === 'i1' || m === 'i7');
    A.parts.visible = flowOn; A.capTube.visible = flowOn && P.M0 > .04; A.stagRing.visible = flowOn;
    if (flowOn && (ch.all || ch.M0 || ch.MFR || ch.cw || ch.fat || ch.rs || ch.cut || ch.Mth || ch.mode)) { A.rebuildCapture(P); A.resetParts(P); }
    A.sep.visible = m === 'i1' && P.sep > 0; A.sepM.uniforms.uA.value = P.sep ? .95 : 0;
    A.vortex.visible = m === 'i1' && !!P.ground && !!P.vortex;
    A.cwA.visible = m === 'i1' && P.cw > 0; A.cwA.setLen(.4 + (P.cw || 0) / 20 * 1.4);
    A.pmap.visible = m === 'i3'; if (m === 'i3' && (ch.all || ch.dd || ch.dang || ch.mode)) A.drawPmap(P);
    A.dragG.visible = m === 'i7' && !!P.drag; A.gullyM.visible = m === 'i7' && !!P.gully;
    if (m === 'i7') { const f = clamp((P.dragF || 1000) / 4000, .2, 1.6), w = clamp((P.dragW || 500) / 2000, .15, 1.2); A.aFric.setLen(.5 + .7 * f); A.aFric2.setLen(.5 + .7 * f); A.aInt.setLen(.25 + .6 * w * (P.gully ? 1.8 : 1)); A.aLip.setLen(.55); A.aLip.position.y = over ? -1.18 : 1.18; A.aInt.position.y = over ? -1.42 : 1.42; A.gullyM.position.y = over ? -1.55 : 1.55; }
    /* jets */
    const jetOn = !!P.jet; A.coreJ.visible = A.byJ.visible = jetOn; A.mixRings.visible = jetOn && (m === 'hook' || m === 'i9' || m === 'i8');
    if (jetOn) {
      const U = clamp(P.U || 300, 100, 750), sh = 1 / (1 + .55 * Math.max(0, P.fat || 0));
      const Lc = (2.5 + 6 * U / 700) * sh, Lb = (2.2 + 4 * U / 700) * sh;
      const cu = A.coreJ.material.uniforms, bu = A.byJ.material.uniforms;
      cu.uLen.value = Lc; cu.uR1.value = .34 + Lc * .11; bu.uLen.value = Lb; bu.uR1.value = .99 * k + Lb * .1; bu.uR0.value = .99 * k;
      cu.uA.value = m === 'i6' ? .5 : .5 + 1.2 * Math.pow(U / 700, 1.2); bu.uA.value = m === 'i6' ? 0 : .22 + .4 * Math.pow(U / 700, 1.2);
      A.byJ.visible = m !== 'i6';
    }
    /* sound rings */
    A.ringG.visible = !!P.rings && P.ringLevel > 0;
    const rm = P.ringMode || 'jet', band = rm === 'omni' ? [0, 180] : rm === 'fan' ? [115, 175] : [18, 55];
    A.rings.forEach(r => { r.material.uniforms.uT0.value = band[0]; r.material.uniforms.uT1.value = band[1]; });
    A.ringSrc = rm === 'omni' ? [.5, 0, 0] : rm === 'fan' ? [-1.55, 0, 0] : [4.5, 0, 0];
    /* mic */
    A.micG.visible = !!P.mic; if (P.mic && (ch.all || ch.micSpec)) A.drawSpec(P);
    /* duct mode */
    A.modeM.uniforms.uM.value = Math.max(1, Math.min(30, P.mM || 4)); A.modeM.uniforms.uOn.value = P.mCut ? 1 : 0;
    if (!(m === 'i3')) { for (let i = 0; i < A.fanI.count; i++) A.fanI.setColorAt(i, new T3.Color(1, 1, 1)); A.fanI.instanceColor.needsUpdate = true; }
  },
  rebuildCapture(P) {
    const A = this, k = RIG.k(); const s = RIG.stag();
    A.stagRing.clear(); A.capEdge.clear();
    const cut = !!P.cut, p0 = cut ? 110 : 0, p1 = 360;
    const ring = []; for (let i = 0; i <= 72; i++) { const ph = p0 + (p1 - p0) * i / 72; ring.push(sph(s[0], s[1] + .012, ph)); }
    A.stagRing.add(tubeLine(ring, .018, MAT.orange, 96));
    if (P.M0 > .04) {
      const R0 = Math.sqrt(Math.max(.15, P.MFR || 1)) * 1.08 * k, pts = [];
      for (let i = 0; i <= 40; i++) { const x = -7.5 + (s[0] + 7.5) * i / 40; const r = s[1] + (R0 - s[1]) * (1 - Math.exp((x - s[0]) / 1.1)); pts.push([x, r]); }
      A.capTube.geometry.dispose(); A.capTube.geometry = revolve(pts, 64, p0, p1, false);
      A.R0 = R0;
    } else A.R0 = 0;
  },
  resetParts(P) { this.pst.forEach(q => this.spawn(q, P, true)); },
  spawn(q, P, scatter) {
    const k = RIG.k(), stat = P.M0 < .04;
    if (stat) {
      const u = Math.random() * 2 - 1, a = Math.random() * 6.283, R = 2.4 + Math.random() * 1.6; const c = Math.sqrt(1 - u * u);
      q.p = [-.35 + R * Math.min(u, .55) - (scatter ? 0 : 0), R * c * Math.cos(a), R * c * Math.sin(a)]; q.p[0] = Math.min(q.p[0], .9); if (q.p[0] > -1.6 && Math.hypot(q.p[1], q.p[2]) < 1.45 * k) q.p[0] = -1.8 - Math.random();
      q.cap = true;
    } else {
      const Rs = Math.max(2.0 * k, (this.R0 || 1) * 1.7), near = Math.random() < .65, rr = (near ? Math.min(Rs, (this.R0 || 1) * 1.25) : Rs) * Math.sqrt(Math.random()), a = Math.random() * 6.283;
      q.p = [scatter ? -7.5 + Math.random() * 7 : -7.5 - Math.random() * .6, rr * Math.cos(a), rr * Math.sin(a)];
      q.cap = rr < (this.R0 || 0);
      if (scatter && q.p[0] > -1.6) { q.p[0] = -7.5 + Math.random() * 5.5; }
    }
    q.inside = false; q.age = 0;
  },
  vel(p, P, k) {
    const stat = P.M0 < .04, U = stat ? 0 : P.M0 * 340 / 200, Vcw = (P.cw || 0) / 200;
    const Q = stat ? Math.PI * .95 * .95 * k * k * (P.Mth || .6) * 340 / 200 : Math.PI * 1.08 * 1.08 * k * k * Math.max(.2, P.MFR || 1) * U;
    const dx = p[0] + .35, dy = p[1], dz = p[2], d2 = dx * dx + dy * dy + dz * dz, d = Math.sqrt(d2) + 1e-6, f = Q / (4 * Math.PI * d2 * d);
    let v = [U - f * dx, -f * dy, Vcw - f * dz];
    const sp = Math.hypot(v[0], v[1], v[2]); if (sp > 3) v = v.map(c => c * 3 / sp);
    return v;
  },
  stepParts(dt, P) {
    const A = this, k = RIG.k(), pos = A.parts.geometry.attributes.position.array, col = A.parts.geometry.attributes.color.array, vis = 1.6;
    for (let i = 0; i < A.pN; i++) {
      const q = A.pst[i], p = q.p;
      if (dt > 0) {
        if (q.inside) { const r = Math.hypot(p[1], p[2]); const rin = PROF.innerR(p[0]) * k; const Vd = 1.1 + .6 * (P.Mth || .6); p[0] += Vd * dt * vis * .6; if (r > rin * .96) { p[1] *= rin * .96 / r; p[2] *= rin * .96 / r; } if (p[0] > -.4) A.spawn(q, P, false); }
        else {
          const v = A.vel(p, P, k); for (let j = 0; j < 3; j++) p[j] += v[j] * dt * vis;
          const r = Math.hypot(p[1], p[2]);
          if (p[0] > -1.55 && p[0] < 1.55) { const ro = PROF.outerR(p[0]) * k, ri = PROF.innerR(p[0]) * k; if (r < ri && p[0] < -.4) { q.inside = true; q.cap = true; } else if (r < ro + .03) { const s = (ro + .03) / Math.max(r, 1e-3); p[1] *= s; p[2] *= s; } }
          if (p[0] > 4 || Math.abs(p[0]) > 9 || r > 6) A.spawn(q, P, false);
        }
      }
      /* the tail trails the head along the local velocity */
      let tv = q.inside ? [-.16, 0, 0] : A.vel(p, P, k).map(c => -c * .22); const tl = Math.hypot(tv[0], tv[1], tv[2]); if (tl > .3) tv = tv.map(c => c * .3 / tl); if (tl < .06 && !q.inside) tv = tv.map(c => c * .06 / Math.max(tl, 1e-4));
      pos[i * 6] = p[0] + tv[0]; pos[i * 6 + 1] = p[1] + tv[1]; pos[i * 6 + 2] = p[2] + tv[2]; pos[i * 6 + 3] = p[0]; pos[i * 6 + 4] = p[1]; pos[i * 6 + 5] = p[2];
      const b = q.cap ? 1 : .3; col[i * 6] = col[i * 6 + 1] = col[i * 6 + 2] = 0; col[i * 6 + 3] = .35 * b; col[i * 6 + 4] = .7 * b; col[i * 6 + 5] = 1.0 * b;
    }
    A.parts.geometry.attributes.position.needsUpdate = true; A.parts.geometry.attributes.color.needsUpdate = true;
  },
  drawPmap(P) {
    const x = this.ptex.x, d = P.dd || 0, ang = P.dang || 90; x.clearRect(0, 0, 256, 256);
    x.fillStyle = '#3f6fb8'; x.beginPath(); x.arc(128, 128, 128, 0, 7); x.fill();
    /* sector centred at RIG.sectorC (phi from +y toward +z); the ring is seen from the front */
    const c = RIG.sectorC * DEG, half = ang / 2 * DEG, depth = clamp(d / .15, 0, 1);
    for (let i = 0; i < 24; i++) { const s = 1 - i / 24; x.fillStyle = `rgba(28,36,54,${(.25 + .7 * depth) * (1 - i / 30) * .16})`; x.beginPath(); x.moveTo(128, 128); x.arc(128, 128, 128, c - Math.PI / 2 - half * (1 + .25 * s), c - Math.PI / 2 + half * (1 + .25 * s)); x.fill(); }
    x.fillStyle = `rgba(20,26,40,${.35 + .6 * depth})`; x.beginPath(); x.moveTo(128, 128); x.arc(128, 128, 128, c - Math.PI / 2 - half, c - Math.PI / 2 + half); x.fill();
    this.ptex.t.needsUpdate = true;
  },
  drawSpec(P) {
    const x = this.specTex.x, sp = P.micSpec; x.clearRect(0, 0, 256, 128);
    x.fillStyle = 'rgba(12,15,20,.78)'; x.strokeStyle = 'rgba(185,167,255,.7)'; x.lineWidth = 2; x.beginPath(); if (x.roundRect) x.roundRect(2, 2, 252, 124, 14); else x.rect(2, 2, 252, 124); x.fill(); x.stroke();
    this.spec.visible = !!(sp && sp.spec); if (!sp || !sp.spec) { this.specTex.t.needsUpdate = true; return; }
    const keys = ['fan', 'jet', 'air'], cols = { fan: '#b9a7ff', jet: '#ff8a4c', air: '#8fc0ff' }, n = sp.spec.fan.length;
    for (let i = 0; i < n; i++) {
      let tot = 0, best = 'jet', bv = -1; keys.forEach(kk => { const p = Math.pow(10, sp.spec[kk][i] / 10); tot += p; if (p > bv) { bv = p; best = kk; } });
      const L = 10 * Math.log10(tot + 1e-12), h = clamp((L - 10) / 70, 0, 1) * 96;
      x.fillStyle = cols[best]; x.fillRect(14 + i * (228 / n), 116 - h, Math.max(2, 228 / n - 2), h);
    }
    this.specTex.t.needsUpdate = true;
  },
  /* ---------- per frame ---------- */
  frame(t, dt, P) {
    if (P.mode === 'i6' && this.grid) { this.scroll = (this.scroll + dt * (P.kt || 0) / 25) % 1; this.grid.position.x = this.scroll; }
    const A = this, m = P.mode;
    const rpm = m === 'i10' ? (P.fanRpm || 4000) / 4000 : 1;
    A.fan.rotation.x -= dt * .9 * rpm;
    if (A.parts.visible) A.stepParts(dt, P);
    if (A.sep.visible) A.sepM.uniforms.uT.value = t;
    if (A.vortex.visible) {
      const pos = A.vortex.geometry.attributes.position.array, col = A.vortex.geometry.attributes.color.array;
      A.vSeed.forEach((s, i) => { s[0] = (s[0] + dt * .25) % 1; const u = s[0], a = s[1] + t * 4 + u * 12; const cx = lerp(-2.5, -1.6, u), cy = lerp(-1.72, -.25, Math.pow(u, .8)), cz = lerp(.45, .1, u); const rr = s[2] * (1 - .5 * u); pos[i * 3] = cx + rr * Math.cos(a) * .4; pos[i * 3 + 1] = cy + rr * Math.sin(a) * .25; pos[i * 3 + 2] = cz + rr * Math.cos(a); const b = .4 + .6 * u; col[i * 3] = .3 * b; col[i * 3 + 1] = .7 * b; col[i * 3 + 2] = b; });
      A.vortex.geometry.attributes.position.needsUpdate = true; A.vortex.geometry.attributes.color.needsUpdate = true;
    }
    /* reverse efflux */
    if (A.eff.visible) {
      const pos = A.eff.geometry.attributes.position.array, col = A.eff.geometry.attributes.color.array, th = 45 * DEG, a = clamp(P.revP, 0, 1) * smooth(clamp((P.deploy - .3) / .7, 0, 1));
      A.effSeed.forEach((s, i) => {
        s.s = (s.s + dt * s.sp * .8) % 1; const u = s.s, ph = s.ph * DEG; const L = 1.6 * u;
        let x0 = .8 - L * Math.cos(th), r0 = 1.27 + L * Math.sin(th);
        if (s.back && P.reingest) { x0 = .8 - L * 1.4; r0 = 1.27 + Math.sin(u * Math.PI) * .9; }
        const x1 = x0 + .14 * Math.cos(th), r1 = r0 - .14 * Math.sin(th);
        pos.set([x0, r0 * Math.cos(ph), r0 * Math.sin(ph), x1, r1 * Math.cos(ph), r1 * Math.sin(ph)], i * 6);
        const b = a * Math.sin(u * Math.PI) * .9, hot = s.back && P.reingest; col.set([b * (hot ? 1 : .8), b * (hot ? .45 : .85), b * (hot ? .2 : 1), 0, 0, 0], i * 6);
      });
      A.eff.geometry.attributes.position.needsUpdate = true; A.eff.geometry.attributes.color.needsUpdate = true;
    }
    /* jets */
    if (A.coreJ.visible) {
      A.coreJ.material.uniforms.uT.value = t; A.byJ.material.uniforms.uT.value = t * .8;
      const M = new T3.Matrix4(), U = clamp(P.U || 300, 100, 750), Lc = A.coreJ.material.uniforms.uLen.value;
      for (let i = 0; i < 10; i++) { const s = ((t * (.05 + .1 * U / 700)) + i / 10) % 1; const x = 2.35 + s * Lc * .95, r = (.36 + s * Lc * .11) * (1 + .05 * Math.sin(t * 3 + i)); M.makeRotationY(Math.PI / 2); M.scale(new T3.Vector3(r, r, r)); M.setPosition(x, 0, 0); A.mixRings.setMatrixAt(i, M); }
      A.mixRings.instanceMatrix.needsUpdate = true; A.mixRings.material.opacity = .05 + .14 * Math.pow(U / 700, 1.5);
    }
    /* sound rings */
    if (A.ringG.visible) {
      const lv = clamp(P.ringLevel, 0, 1), src = A.ringSrc || [4.5, 0, 0], sp = P.ringMode === 'fan' ? .3 : .22;
      A.rings.forEach((r, i) => { const ph = S.rm ? (i + .5) / 6 : ((t * sp) + i / 6) % 1; const R = .4 + ph * 7.5; r.scale.setScalar(R); r.position.set(src[0], src[1], src[2]); r.material.uniforms.uA.value = lv * Math.pow(1 - ph, 1.6) * (P.ringMode === 'omni' ? .6 : 1); });
    }
    /* spinning mode */
    if (P.modeOn) A.modeM.uniforms.uRot.value = t * 1.6 * (P.mSpin >= 0 ? 1 : -1) * Math.min(2, Math.abs(P.mSpin || 1));
    A.modeM.uniforms.uA.value = P.modeOn ? 1 : 0;
    /* i3: blades crossing the starved sector glow orange */
    if (m === 'i3' && P.dist) {
      const c = RIG.sectorC, half = (P.dang || 90) / 2, dd = clamp((P.dd || 0) / .15, 0, 1);
      const rot = A.fan.rotation.x / DEG; const C = new T3.Color();
      for (let i = 0; i < 18; i++) { let ph = ((360 * i / 18 + rot) % 360 + 360) % 360; let d = Math.abs(((ph - c + 540) % 360) - 180); const on = d < half ? 1 : 0; C.setRGB(1, 1 - .55 * on * (.4 + .6 * dd), 1 - .8 * on * (.4 + .6 * dd)); A.fanI.setColorAt(i, C); }
      A.fanI.instanceColor.needsUpdate = true;
    }
  }
};
