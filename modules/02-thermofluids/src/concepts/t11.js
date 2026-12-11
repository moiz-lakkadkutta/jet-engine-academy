/* t11 · Airfoil & cascade aerodynamics  (Builder B)  · spec 7.6 */
const html = TF.html || String.raw;
const B = TF.B;
const D2R = Math.PI / 180;

/* complex velocity W = u - i v in the circle (zeta) plane: uniform stream at alpha + doublet + circulation (Kutta) */
function wZeta(f, al, X, Y) {
  const G = 4 * Math.PI * f.a * Math.sin(al + f.beta), dx = X - f.cx, dy = Y - f.cy, r2 = dx * dx + dy * dy, m4 = r2 * r2, a2 = f.a * f.a;
  const ca = Math.cos(al), sa = Math.sin(al), d2r = dx * dx - dy * dy, d2i = 2 * dx * dy;
  return { wr: ca - a2 * (ca * d2r + sa * d2i) / m4 + (G / (2 * Math.PI)) * dy / r2, wi: -sa - a2 * (sa * d2r - ca * d2i) / m4 + (G / (2 * Math.PI)) * dx / r2, G };
}
/* stream function in the zeta plane */
function psi(f, al, X, Y) {
  const G = 4 * Math.PI * f.a * Math.sin(al + f.beta), dx = X - f.cx, dy = Y - f.cy, r2 = dx * dx + dy * dy, a2 = f.a * f.a;
  const ca = Math.cos(al), sa = Math.sin(al);
  // Im[(d) e^{-i al}] + Im[a^2 e^{i al} / d] + (G/2pi) ln|d|
  return (dy * ca - dx * sa) + a2 * (sa * dx - ca * dy) / r2 + (G / (2 * Math.PI)) * 0.5 * Math.log(r2);
}
TF.b.foilPsi = psi;

function foilState(e, k, alDeg, allowStall) {
  const al = alDeg * D2R, s = TF.foil.surface(e, k, al, 160), as = TF.foil.alphaStall(e, k) / D2R;
  const clInv = s.cl, clMax = TF.foil.clMax(k), stalled = allowStall && clInv > clMax;
  const cl = stalled ? clMax * (1 - 0.35 * Math.min(1, (alDeg - as) / 6)) : clInv;
  const pts = s.pts.map(p => Object.assign({}, p, { cpShow: stalled && p.upper && p.xc > 0.3 ? -0.6 : p.cp }));
  const cpMin = Math.min(...pts.map(p => p.cpShow));
  return { al, s, pts, cl, clInv, stalled, as, cpMin, f: s.f };
}
TF.b.foilState = foilState;

/* ---------- widget: the wing in the tunnel ---------- */
function mountFoil(el, ctx) {
  el.classList.add('t11-w');
  const rm = B.rm(ctx);
  const st = { al: 5, k: 0.05, e: 0.08, stall: true, race: null };
  let F = foilState(st.e, st.k, st.al, st.stall), lines = [];
  const lay = B.layout(el, 'stack');
  const view = { x0: -2.7, x1: 2.9, y0: -1.25, y1: 1.45 };
  const geo = { sc: 1, ox: 0, oy: 0 };
  const rot = (x, y) => { const c = Math.cos(F.al), s = Math.sin(F.al); return [x * c + y * s, -x * s + y * c]; };   // airfoil plane -> display (stream horizontal)
  const P = (x, y) => { const [u, v] = rot(x, y); return [geo.ox + u * geo.sc, geo.oy - v * geo.sc]; };
  const mapZ = (X, Y) => TF.foil.map(X, Y);
  function traceLines() {
    const f = F.f, al = F.al, out = [];
    const N = 30, ux = Math.cos(al), uy = Math.sin(al), nx = -uy, ny = ux;
    for (let j = 0; j < N; j++) {
      const s = -2.1 + 4.2 * (j + 0.5) / N;
      let X = f.cx - 5.5 * ux + s * nx, Y = f.cy - 5.5 * uy + s * ny;
      const pts = [];
      for (let i = 0; i < 700; i++) {
        const w = wZeta(f, al, X, Y), u = w.wr, v = -w.wi, m = Math.hypot(u, v) || 1, h = 0.035;
        const w2 = wZeta(f, al, X + 0.5 * h * u / m, Y + 0.5 * h * v / m), u2 = w2.wr, v2 = -w2.wi, m2 = Math.hypot(u2, v2) || 1;
        X += h * u2 / m2; Y += h * v2 / m2;
        const dx = X - f.cx, dy = Y - f.cy, r = Math.hypot(dx, dy);
        if (r < f.a * 1.002) { X = f.cx + dx / r * f.a * 1.002; Y = f.cy + dy / r * f.a * 1.002; }
        if (i % 2 === 0) pts.push(mapZ(X, Y));
        if ((X - f.cx) * ux + (Y - f.cy) * uy > 5.5) break;
      }
      out.push(pts);
    }
    return out;
  }
  const cv = B.canvas(lay.fig, { height: w => B.clamp(Math.round(w * 0.5), 220, 330), label: 'An airfoil in a wind tunnel, with streamlines and surface pressure arrows.', draw });
  function draw(c, w, h, th) {
    geo.sc = Math.min(w / (view.x1 - view.x0), h / (view.y1 - view.y0)); geo.ox = w / 2 - (view.x0 + view.x1) / 2 * geo.sc; geo.oy = h / 2 + (view.y0 + view.y1) / 2 * geo.sc;
    // streamlines
    c.save(); c.strokeStyle = B.alpha(th.cold, th.dark ? 0.45 : 0.5); c.lineWidth = 1.1;
    lines.forEach(pts => { c.beginPath(); pts.forEach((p, i) => { const q = P(p[0], p[1]); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.stroke(); });
    c.restore();
    // separated region
    if (F.stalled) {
      const up = F.pts.filter(p => p.upper && p.xc > 0.3).sort((a, b) => a.xc - b.xc);
      if (up.length) {
        c.beginPath(); const a0 = P(up[0].x, up[0].y); c.moveTo(a0[0], a0[1]);
        const te = P(up[up.length - 1].x, up[up.length - 1].y), sep = P(up[0].x + 0.1, up[0].y + 0.55);
        c.quadraticCurveTo(sep[0], sep[1], te[0] + 0.9 * geo.sc, te[1] - 0.25 * geo.sc);
        for (let i = up.length - 1; i >= 0; i--) { const q = P(up[i].x, up[i].y); c.lineTo(q[0], q[1]); }
        c.closePath(); c.fillStyle = B.alpha(th.warn, 0.12); c.fill(); B.hatch(c, 0, 0, w, h, 'transparent');
      }
    }
    // airfoil
    c.beginPath(); F.pts.forEach((p, i) => { const q = P(p.x, p.y); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.closePath();
    c.fillStyle = th.metal; c.fill();
    // pressure arrows
    const n = F.pts.length;
    for (let i = 0; i < n; i += 4) {
      const p = F.pts[i], q = F.pts[(i + 1) % n], o = F.pts[(i - 1 + n) % n];
      let tx = q.x - o.x, ty = q.y - o.y; const L = Math.hypot(tx, ty) || 1; tx /= L; ty /= L;
      const nx = ty, ny = -tx, cp = p.cpShow, len = Math.min(3.2, Math.abs(cp)) * 0.16;
      if (Math.abs(cp) < 0.04) continue;
      if (cp < 0) { const a = P(p.x, p.y), b = P(p.x + nx * len, p.y + ny * len); B.arrow(c, a[0], a[1], b[0], b[1], { color: th.accent, width: 1.6, head: 6 }); }
      else { const a = P(p.x + nx * len, p.y + ny * len), b = P(p.x, p.y); B.arrow(c, a[0], a[1], b[0], b[1], { color: th.cold, width: 1.6, head: 6 }); }
    }
    // lift arrow at quarter chord (perpendicular to the stream: straight up on screen)
    const xs = F.pts.map(p => p.x), xmin = Math.min(...xs), xmax = Math.max(...xs), qc = P(xmin + 0.25 * (xmax - xmin), 0.05);
    const L = Math.max(0, F.cl) * 52;
    if (L > 3) { B.arrow(c, qc[0], qc[1] - 6, qc[0], qc[1] - 6 - L, { color: th.ink, width: 3.5, head: 11 }); B.text(c, th, `lift, CL ${B.f(F.cl, 2)}`, qc[0] + 8, qc[1] - 10 - L, { color: th.ink, weight: 600, halo: B.alpha(th.surface, 0.85) }); }
    // race tracers
    if (st.race) st.race.tr.forEach((t, i) => {
      c.save(); c.strokeStyle = i === 0 ? th.accent : th.cold; c.lineWidth = 2.5; c.beginPath();
      t.path.forEach((p, j) => { const q = P(p[0], p[1]); j ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.stroke();
      const last = t.path[t.path.length - 1]; if (last) { const q = P(last[0], last[1]); c.fillStyle = c.strokeStyle; c.beginPath(); c.arc(q[0], q[1], 5.5, 0, 2 * Math.PI); c.fill(); }
      c.restore();
    });
    B.text(c, th, 'wind →', 10, 14, { color: th.ink3 });
    if (F.stalled) B.text(c, th, 'Stalled: the flow has left the top surface', w - 10, h - 14, { align: 'right', weight: 600, color: th.warn, halo: B.alpha(th.surface, 0.85) });
  }
  const plot = B.chart(lay.fig, {
    height: w => B.clamp(Math.round(w * 0.3), 180, 230), label: 'Pressure coefficient along the chord, suction plotted upwards.',
    x: { min: 0, max: 1, label: 'x / c', fmt: v => B.f(v, 1) }, y: { min: -1.2, max: 3, label: 'Cp (suction up)', fmt: v => B.f(-v, 1) },
    pad: () => ({ l: 58, r: 14, t: 10, b: 40 }),
    under: (c, a, th) => {
      c.strokeStyle = B.alpha(th.ink, 0.3); c.beginPath(); c.moveTo(a.box.l, a.Y(0)); c.lineTo(a.box.r, a.Y(0)); c.stroke();
      [[true, th.hot], [false, th.cold]].forEach(([up, col]) => {
        const pts = F.pts.filter(p => p.upper === up).sort((p, q) => p.xc - q.xc);
        c.strokeStyle = col; c.lineWidth = 2.5; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(a.X(p.xc), a.Y(-p.cpShow)) : c.moveTo(a.X(p.xc), a.Y(-p.cpShow))); c.stroke();
      });
    },
    over: (c, a, th) => {
      const up = F.pts.filter(p => p.upper).sort((p, q) => p.xc - q.xc), lo = F.pts.filter(p => !p.upper).sort((p, q) => p.xc - q.xc);
      const yu = a.Y(-up[Math.floor(up.length * 0.55)].cpShow), yl = a.Y(-lo[Math.floor(lo.length * 0.55)].cpShow);
      B.text(c, th, 'upper', a.X(0.6), yu - 12, { color: th.hot, weight: 600, halo: B.alpha(th.surface, 0.85) });
      B.text(c, th, 'lower', a.X(0.6), Math.max(yl + 14, yu + 4), { color: th.cold, weight: 600, halo: B.alpha(th.surface, 0.85) });
    }
  });
  const ctl = B.el('div', { class: 't11-ctl' }); lay.side.appendChild(ctl);
  const sA = B.ui.slider(ctl, { label: 'Tilt', min: -5, max: 20, step: 0.5, value: st.al, fmt: v => `${B.f(v, 1)}°`, onInput: v => { st.al = v; upd(true); } });
  B.ui.slider(ctl, { label: 'Curve (camber)', min: 0, max: 0.15, step: 0.005, value: st.k, fmt: v => B.f(v, 3), onInput: v => { st.k = v; upd(true); } });
  B.ui.slider(ctl, { label: 'Thickness', min: 0.03, max: 0.15, step: 0.005, value: st.e, fmt: v => B.f(v, 3), onInput: v => { st.e = v; upd(true); } });
  const row = B.el('div', { class: 't11-row' }); lay.side.appendChild(row);
  B.ui.button(row, { label: 'Race', kind: 'primary', onClick: race });
  B.ui.toggle(row, { label: 'Real air (allow stall)', value: true, onChange: v => { st.stall = v; upd(false); } });
  const ro = B.readouts(lay.side);
  const r = {
    cl: B.ui.readout(ro, { label: 'Lift coefficient CL', unit: '', big: true }), cp: B.ui.readout(ro, { label: 'Lowest Cp', unit: '', big: true }),
    v: B.ui.readout(ro, { label: 'Speed at the suction peak', unit: '× free stream' }), race: B.ui.readout(ro, { label: 'Race, 1 m wing at 50 m/s', unit: '' })
  };
  const note = B.liveNote(lay.side, 't11-note');
  let stop = null, lastStage = 0;
  function upd(toStage) {
    F = foilState(st.e, st.k, st.al, st.stall); lines = traceLines(); st.race = null; if (stop) { stop(); stop = null; }
    r.cl.set(B.f(F.cl, 2), F.stalled ? 'warn' : null); r.cp.set(B.f(F.cpMin, 2)); r.v.set(B.f(Math.sqrt(Math.max(0, 1 - F.cpMin)), 2)); r.race.set('press Race');
    note.set(F.stalled ? `Past about ${B.f(F.as, 1)}° this section stalls (illustrative model: it stalls when its smooth-flow lift coefficient passes ${B.f(TF.foil.clMax(st.k), 2)}).` : `Smooth flow (exact Joukowski solution). This section stalls at about ${B.f(F.as, 1)}°.`, F.stalled ? 'warn' : null);
    cv.redraw(); plot.redraw();
    if (toStage) { const now = performance.now(); if (now - lastStage > 30) { lastStage = now; B.stageSet(ctx, { incidence: st.al, camber: st.k, thick: st.e }); } }
  }
  function race() {
    if (stop) { stop(); stop = null; }
    const f = F.f, al = F.al, ux = Math.cos(al), uy = Math.sin(al), nx = -uy, ny = ux, D = 4.5, body = (4 * Math.PI * f.a * Math.sin(al + f.beta)) / (2 * Math.PI) * Math.log(f.a);
    const at = s => [f.cx - D * ux + s * nx, f.cy - D * uy + s * ny];
    const sStag = TF.gas.bisect(s => { const [X, Y] = at(s); return psi(f, al, X, Y) - body; }, -3, 3, 60);
    const xs = F.pts.map(p => p.x), te = Math.max(...xs), chord = te - Math.min(...xs);
    const tr = [0.05, -0.05].map(ds => { const [X, Y] = at(sStag + ds); return { X, Y, t: 0, done: false, path: [mapZ(X, Y)] }; });
    st.race = { tr };
    const stepT = (t, dt) => {
      if (t.done) return;
      for (let k = 0; k < 6; k++) {
        const h = dt / 6, w = wZeta(f, al, t.X, t.Y), u = w.wr, v = -w.wi;
        const zr = t.X * t.X - t.Y * t.Y, zi = 2 * t.X * t.Y, zm = zr * zr + zi * zi, qr = 1 - zr / zm, qi = zi / zm, J = Math.max(qr * qr + qi * qi, 0.02);
        let sp = 1;
        const z = mapZ(t.X, t.Y), xc = (z[0] - Math.min(...xs)) / chord;
        if (F.stalled && t === tr[0] && xc > 0.3) sp = 0.28;
        t.X += sp * h * u / J; t.Y += sp * h * v / J; t.t += h;
        const dx = t.X - f.cx, dy = t.Y - f.cy, rr = Math.hypot(dx, dy); if (rr < f.a * 1.003) { t.X = f.cx + dx / rr * f.a * 1.003; t.Y = f.cy + dy / rr * f.a * 1.003; }
        const zz = mapZ(t.X, t.Y);
        if (F.stalled && t === tr[0] && xc > 0.3) zz[1] += (Math.random() - 0.5) * 0.02;
        t.path.push(zz);
        if (zz[0] >= te) { t.done = true; t.tEnd = t.t; break; }
        if (t.t > 60) { t.done = true; t.tEnd = Infinity; break; }
      }
    };
    const fmtT = t => isFinite(t) ? `${B.f(t / chord * 1000 / 50, 0)} ms` : 'lost';
    const finish = () => {
      const [a, b] = tr; const da = Math.round(b.tEnd / chord * 1000 / 50) - Math.round(a.tEnd / chord * 1000 / 50);
      r.race.set(`top ${fmtT(a.tEnd)}, bottom ${fmtT(b.tEnd)}`, a.tEnd < b.tEnd ? 'good' : 'warn');
      note.set(a.tEnd < b.tEnd ? `The top tracer wins by ${B.f(da, 0)} ms. Nobody waits for anybody at the trailing edge.` : 'Stalled: the top tracer is caught in the slow, churning wake and loses.', a.tEnd < b.tEnd ? null : 'warn');
    };
    if (rm) { let g = 0; while (!(tr[0].done && tr[1].done) && g++ < 4000) tr.forEach(t => stepT(t, 0.01)); finish(); cv.redraw(); return; }
    stop = B.run(ctx, dt => { const d = Math.min(0.05, dt || 1 / 60) * 1.6; tr.forEach(t => stepT(t, d)); cv.redraw(); if (tr[0].done && tr[1].done) { finish(); stop = null; return false; } return true; });
  }
  const off = B.stageOn(ctx, () => { const g = B.stageGet(ctx); if (!g || g.scene !== 'cascade' || !g.params || g.params.mode === 'row') return; const a = g.params.incidence; if (typeof a === 'number' && Math.abs(a - st.al) > 0.2) { st.al = B.clamp(a, -5, 20); sA.set(st.al, true); upd(false); } });
  upd(false);
  if (ctx.onTheme) ctx.onTheme(() => { cv.redraw(); plot.redraw(); });
  return { unmount() { off(); if (stop) stop(); cv.destroy(); plot.destroy(); }, resize() { cv.redraw(); plot.redraw(); } };
}

/* ---------- widget: a row of blades ---------- */
function camberLine(xi, th, n = 40) {   // circular arc of unit chord, tangent angles xi +/- th/2 (deg from axial)
  const k1 = (xi + th / 2) * D2R, k2 = (xi - th / 2) * D2R, pts = [[0, 0]];
  let x = 0, y = 0;
  for (let i = 0; i < n; i++) { const ph = k1 + (k2 - k1) * (i + 0.5) / n; x += Math.cos(ph) / n; y += Math.sin(ph) / n; pts.push([x, y]); }
  const L = Math.hypot(x, y); return pts.map(p => [p[0] / L, p[1] / L]);
}
function mountCascade(el, ctx) {
  el.classList.add('t11-w');
  const rm = B.rm(ctx);
  const st = { inc: 0, cam: 30, stag: 35, sol: 1.2, ride: false, off: 0 };
  let C = TF.cascade({ stagger: st.stag, camber: st.cam, solidity: st.sol, incidence: st.inc });
  const lay = B.layout(el, 'split');
  const cv = B.canvas(lay.fig, { height: w => w < 480 ? B.clamp(Math.round(w * 1.38), 440, 560) : B.clamp(Math.round(w * 1.15), 380, 480), label: 'A row of compressor blades with the flow through their passages and the velocity triangles.', draw });
  function draw(c, w, h, th) {
    const s = 1 / st.sol, cl = camberLine(st.stag, st.cam), cx = cl[cl.length - 1][0], cyEnd = cl[cl.length - 1][1];
    const triH = 124, area = { l: 10, r: w - 10, t: 10, b: h - triH - 10 };
    const nar = w < 480, spanX = cx + (nar ? 1.15 : 1.6), spanY = (nar ? 1.45 : 2.3) * s + Math.abs(cyEnd) + (nar ? 0.2 : 0.4); // phone: zoom in on fewer passages so the blades read
    const sc = Math.min((area.r - area.l) / spanX, (area.b - area.t) / spanY), ox = area.l + 0.8 * sc + ((area.r - area.l) - spanX * sc) / 2, oy = area.t + (area.b - area.t) / 2 + (cyEnd / 2) * sc;
    const P = (x, y) => [ox + x * sc, oy - y * sc];
    const shift = st.ride ? st.off : 0;
    c.save(); c.beginPath(); c.rect(area.l, area.t, area.r - area.l, area.b - area.t); c.clip();
    // flow lines through passages (guided-turning sketch), in the blade's frame
    const a1 = C.a1 * D2R, a2 = C.a2 * D2R, lineCol = B.alpha(th.cold, th.dark ? 0.6 : 0.65);
    for (let j = -4; j <= 4; j++) {
      const y0 = (j + 0.5) * s * 0.5 - 0.9 * Math.tan(a1) + shift;
      let x = -0.9, y = y0; c.beginPath(); let q = P(x, y); c.moveTo(q[0], q[1]);
      while (x < cx + 0.7) {
        const u = B.clamp(x / cx, 0, 1), g = u * u * (3 - 2 * u), ang = a1 + (a2 - a1) * g;
        const sep = C.stalled && j % 2 === 0 && u > 0.45 && u < 1.2;
        x += 0.02; y += 0.02 * Math.tan(ang + (sep ? (u - 0.45) * 0.9 : 0));
        q = P(x, y); c.lineTo(q[0], q[1]);
      }
      c.strokeStyle = lineCol; c.lineWidth = 1.5; c.stroke();
    }
    // blades
    for (let j = -2; j <= 2; j++) {
      const yo = j * s + shift, up = [], dn = [];
      cl.forEach((p, i) => {
        const u = i / (cl.length - 1), t = 0.23 * Math.sqrt(u) * (1 - u) + 0.008;   // thickness
        const q = cl[Math.min(i + 1, cl.length - 1)], o = cl[Math.max(i - 1, 0)], tx = q[0] - o[0], ty = q[1] - o[1], L = Math.hypot(tx, ty) || 1;
        up.push([p[0] - ty / L * t / 2, yo + p[1] + tx / L * t / 2]); dn.push([p[0] + ty / L * t / 2, yo + p[1] - tx / L * t / 2]);
      });
      c.beginPath(); up.concat(dn.reverse()).forEach((p, i) => { const q = P(p[0], p[1]); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.closePath();
      c.fillStyle = th.metal; c.fill();
      if (C.stalled) { const p0 = P(cl[18][0], yo + cl[18][1] + 0.05), p1 = P(cx + 0.3, yo + cyEnd + 0.25); c.fillStyle = B.alpha(th.warn, 0.14); c.beginPath(); c.moveTo(p0[0], p0[1]); c.quadraticCurveTo(P(cx * 0.8, yo + cyEnd + 0.3)[0], P(cx * 0.8, yo + cyEnd + 0.3)[1], p1[0], p1[1]); const q2 = P(cx, yo + cyEnd); c.lineTo(q2[0], q2[1]); c.closePath(); c.fill(); }
    }
    // gauge lines across one passage: inlet width s cos a1, exit width s cos a2
    if (!st.ride) {
      const gl = (x, y, ang, wd) => { const nx = -Math.sin(ang), ny = Math.cos(ang), a = P(x, y), b = P(x + nx * wd, y + ny * wd); c.strokeStyle = th.accent; c.lineWidth = 3; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); };
      gl(-0.02, 0, a1, s * Math.cos(a1)); gl(cx + 0.02, cyEnd, a2, s * Math.cos(a2));
    }
    c.restore();
    // velocity triangles
    const ty = h - triH + 6, tsc = Math.min(70, (w - 40) / 6), half = w / 2;
    const tri = (x0, yTop, ang, lab, isIn) => {
      const Vx = tsc, Vt = Vx * Math.tan(ang * D2R), y0 = yTop + 96;
      if (!st.ride) {
        B.arrow(c, x0, y0, x0 + Vx, y0 - Vt * 0.5, { color: th.cold, width: 2.5 });
        c.save(); c.setLineDash([4, 4]); c.strokeStyle = B.alpha(th.ink, 0.5); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + Vx, y0); c.lineTo(x0 + Vx, y0 - Vt * 0.5); c.stroke(); c.restore();
        B.text(c, th, `${lab} ${B.f(ang, 1)}°`, x0, yTop + 30, { color: th.ink2 });
      } else {
        // absolute V (axial in, swirled out) = W + U ; blades move downwards on screen
        const U = Vx * Math.tan(C.a1 * D2R) * 0.5, Wt = Vt * 0.5, Vabs = Wt - U;
        B.arrow(c, x0, y0, x0 + Vx, y0 - Wt, { color: th.accent, width: 2.5 });
        B.arrow(c, x0 + Vx, y0 - Wt, x0 + Vx, y0 - Vabs, { color: th.metal, width: 2.5 });
        B.arrow(c, x0, y0, x0 + Vx, y0 - Vabs, { color: th.cold, width: 2.5 });
        B.text(c, th, isIn ? 'in: W (orange) = V − U' : 'out', x0, yTop + 30, { color: th.ink2 });
      }
    };
    tri(20, ty, C.a1, 'in', true); tri(half + 10, ty, C.a2, 'out', false);
    if (!st.ride) B.text(c, th, w < 440 ? `exit ${B.f(1 / C.deHaller, 2)}× wider: a diffuser` : `exit passage ${B.f(1 / C.deHaller, 2)}× wider than inlet: a diffuser`, w / 2, ty + 4, { align: 'center', color: th.accentText, weight: 600 });
    else B.text(c, th, 'V air, U blade, W what the blade sees', w / 2, ty + 4, { align: 'center', color: th.ink2 });
  }
  const sI = B.ui.slider(lay.side, { label: 'Incidence', min: -10, max: 15, step: 0.5, value: st.inc, fmt: v => `${B.f(v, 1)}°`, onInput: v => { st.inc = v; upd(true); } });
  const pr = B.el('div', { class: 't11-pred' }); lay.side.appendChild(pr);
  B.ui.predict(pr, {
    prompt: 'You want more pressure from this row, so you add camber to turn the flow more. The pressure rise will:',
    options: [{ t: 'keep rising', why: 'Only up to a point. Push the camber past 40° and watch the diffusion-factor gauge.' }, { t: 'rise, then collapse', ok: true, why: 'Past a diffusion factor of about 0.6 the flow gives up. This is why compressors need many gentle rows.' }, { t: 'fall straight away', why: 'At first more turning means more slowing, so more pressure.' }]
  });
  B.ui.slider(lay.side, { label: 'Camber', min: 10, max: 50, step: 1, value: st.cam, fmt: v => `${B.f(v, 0)}°`, onInput: v => { st.cam = v; upd(true); } });
  B.ui.slider(lay.side, { label: 'Stagger', min: 10, max: 55, step: 1, value: st.stag, fmt: v => `${B.f(v, 0)}°`, onInput: v => { st.stag = v; upd(true); } });
  B.ui.slider(lay.side, { label: 'Solidity (chord / pitch)', min: 0.6, max: 2, step: 0.05, value: st.sol, fmt: v => B.f(v, 2), onInput: v => { st.sol = v; upd(true); } });
  B.ui.toggle(lay.side, { label: 'Ride with the blades', value: false, onChange: v => { st.ride = v; slide(); B.stageSet(ctx, { moving: v }); cv.redraw(); } });
  const gauge = B.canvas(lay.side, { height: 64, label: 'Diffusion factor gauge.', draw: (c, w, h, th) => {
    const l = 4, r = w - 4, X = v => l + v / 0.8 * (r - l), y = 26;
    [[0, 0.45, th.good], [0.45, 0.6, th.metal], [0.6, 0.8, th.warn]].forEach(([a, b, col]) => { c.fillStyle = B.alpha(col, 0.35); c.fillRect(X(a), y, X(b) - X(a), 14); });
    const x = X(B.clamp(C.DF, 0, 0.8)); c.fillStyle = th.ink; c.beginPath(); c.moveTo(x, y - 2); c.lineTo(x - 7, y - 12); c.lineTo(x + 7, y - 12); c.closePath(); c.fill();
    B.text(c, th, `Diffusion factor ${B.f(C.DF, 2)}`, l, 9, { color: th.ink, weight: 600 });
    B.text(c, th, C.DF < 0.45 ? 'comfortable' : C.DF <= 0.6 ? 'working hard' : 'stalled', r, 9, { align: 'right', weight: 600, color: C.DF < 0.45 ? th.good : C.DF <= 0.6 ? th.ink2 : th.warn });
    B.text(c, th, '0.45', X(0.45), y + 28, { align: 'center', mono: true, color: th.ink3 }); B.text(c, th, '0.6', X(0.6), y + 28, { align: 'center', mono: true, color: th.ink3 });
  } });
  const ro = B.readouts(lay.side);
  const r = {
    t: B.ui.readout(ro, { label: 'Turning', unit: '°' }), d: B.ui.readout(ro, { label: 'Deviation', unit: '°' }),
    h: B.ui.readout(ro, { label: 'de Haller V₂/V₁', unit: '', big: true }), cp: B.ui.readout(ro, { label: 'Pressure-rise coefficient', unit: '', big: true })
  };
  const note = B.liveNote(lay.side, 't11-note2');
  let stop = null;
  function slide() {
    if (stop) { stop(); stop = null; }
    if (!st.ride || rm) return;
    let t0 = 0;
    stop = B.run(ctx, dt => { t0 += dt || 1 / 60; st.off = -((t0 * 0.35) % (1 / st.sol)); cv.redraw(); return st.ride && t0 < 6; });
  }
  function upd(toStage) {
    C = TF.cascade({ stagger: st.stag, camber: st.cam, solidity: st.sol, incidence: st.inc });
    r.t.set(B.f(C.turning, 1)); r.d.set(B.f(C.deviation, 1)); r.h.set(B.f(C.deHaller, 3), C.deHaller < 0.72 ? 'warn' : null); r.cp.set(B.f(C.Cp, 2), C.stalled ? 'warn' : null);
    note.set(C.stalled ? 'Stalled: the suction-side flow has torn away, and the pressure rise falls.' : C.deHaller < 0.72 ? 'Below the de Haller limit of 0.72: asking for too much slowing in one row.' : `Inlet ${B.f(C.a1, 1)}°, exit ${B.f(C.a2, 1)}°. The flow never quite follows the blade's exit angle: that gap is the deviation.`, C.stalled || C.deHaller < 0.72 ? 'warn' : null);
    cv.redraw(); gauge.redraw();
    if (toStage) B.stageSet(ctx, { mode: 'row', incidence: st.inc, camber: st.cam, stagger: st.stag, solidity: st.sol });
  }
  void sI;
  upd(false);
  if (ctx.onTheme) ctx.onTheme(() => { cv.redraw(); gauge.redraw(); });
  return { unmount() { if (stop) stop(); cv.destroy(); gauge.destroy(); }, resize() { cv.redraw(); gauge.redraw(); } };
}

/* ---------- copy ---------- */
const hook = html`<p class="hookline">Tilt your flat hand a little out of the car window and it leaps upwards.</p>
<p>Every blade in a jet engine is that hand. A big turbofan has a few thousand of them.</p>`;

const intuition = html`
<p>A wing works by turning air. Tilt it, and the air leaving the back is heading slightly downwards. The wing pushed the air down; the air pushes the wing up. That is all lift is.</p>
<p>How does the air push? Through pressure. Over the curved top the air speeds up and its pressure falls (<a data-go="t4">t4</a>); underneath it slows a little and the pressure rises. The low pressure on top does about two thirds of the lifting: wings are sucked up more than they are pushed up.</p>
<p>Tilt more and you get more lift, in proportion, up to a point. Past roughly 12° to 15° the air can no longer follow the curve of the top surface. It breaks away, the suction collapses, and the wing <dfn data-term title="When the air can no longer follow the top surface and the lift collapses.">stalls</dfn>.</p>
<div data-predict="t11-p1"></div>
<div class="surprise"><p>The air over the top of a wing does not have to "catch up" with the air underneath, and it does not. It gets to the back first, well ahead. The famous "equal transit time" explanation is simply wrong. The top air is fast because the flow is bending downwards there, and bending a flow needs low pressure on the inside of the bend.</p></div>
<p>Now put blades in a row and spin the row.</p>
<div class="like"><p>Rain falls straight down, but when you run it hits your face at an angle. A spinning blade is running. The air it meets comes at an angle set by the blade's own speed.</p></div>
<p>Seen from the blade, a <strong>compressor</strong> row is a set of passages that get wider from front to back. Wider means slower means higher pressure: every compressor passage is a little <dfn data-term title="A widening passage that slows a flow and raises its pressure.">diffuser</dfn>. A <strong>turbine</strong> row is the opposite: passages that narrow, speed the gas up and drop its pressure, like a ring of nozzles.</p>
<p class="keyidea">A compressor asks air to flow uphill, from low pressure to high. It will do so only if you ask gently, a little per row. A turbine lets gas run downhill, and gas is happy to do that all at once.</p>`;

const engine = html`
<ul class="t11-list">
<li><strong>Fans</strong>: CFM56-7B has 24 fan blades on a 1.55 m fan; LEAP-1A has 18 on 1.98 m; GE90-115B has 22 on 3.25 m; Trent XWB has 22 on 3.00 m. At take-off their tips move at about 400 to 420 m/s, faster than sound.</li>
<li><strong>Uphill is slow going.</strong> LEAP-1A uses 1 fan stage, 3 booster stages and 10 high-pressure stages, 14 rows of rotating blades, to squeeze the air about 40 times. Each stage manages a pressure ratio of only about 1.2 to 1.5.</li>
<li><strong>Downhill is easy.</strong> Two high-pressure turbine stages drive that entire 10-stage compressor. A turbine blade can turn the gas through 100° or more; a compressor blade dares only 20° to 35°.</li>
<li><strong>Rules of thumb for compressor rows</strong>: do not slow the relative flow to less than about 72% of its entry speed (de Haller), and keep the diffusion factor under about 0.6 (Lieblein). Go past them and the row stalls (<a data-tree="m4">m4</a>).</li>
</ul>
<dl class="engine-facts">
<dt>Fan tip speed at take-off</dt><dd><span class="num">about 400 to 420 m/s</span></dd>
<dt>Pressure ratio per compressor stage</dt><dd><span class="num">about 1.2 to 1.5</span></dd>
<dt>Flow turning, compressor blade</dt><dd><span class="num">about 20° to 35°</span></dd>
<dt>Flow turning, turbine blade</dt><dd><span class="num">about 100° or more</span></dd>
</dl>`;

const maths = html`
<div class="step"><p class="before">Lift scales with dynamic pressure (<a data-go="t4">t4</a>) and area. Everything else is packed into one coefficient.</p><div class="eq">\[ \begin{gathered} L = \tfrac12 \rho V^2\, S\, C_L \\ C_L \approx 2\pi\,(\alpha - \alpha_0) \end{gathered} \]</div><p class="after">For a thin wing, with the angle in radians: about 0.11 per degree. \(\alpha_0\) is the (negative) angle at which a cambered wing gives no lift.</p></div>
<div class="step"><p class="before">The local pressure on the surface, made dimensionless.</p><div class="eq">\[ C_p = \frac{p - p_\infty}{\tfrac12 \rho V_\infty^2} = 1 - \left(\frac{V}{V_\infty}\right)^2 \]</div><p class="after">\(C_p = 1\) where the flow stops (the stagnation point). Negative means suction. Plots put negative upwards so the top surface is on top.</p></div>
<div class="step"><p class="before">Lift per unit span is tied to the net swirl of the flow around the section, the <dfn data-term title="The net swirl of the flow round a closed loop; it sets the lift.">circulation</dfn> \(\Gamma\).</p><div class="eq">\[ L' = \rho V \Gamma \]</div><p class="after">The Kutta-Joukowski theorem. A wing lifts because the flow goes round it faster on top than below.</p></div>
<div class="step"><p class="before">For a blade moving at speed U, subtract the blade's velocity from the air's.</p><div class="eq">\[ \vec W = \vec V - \vec U \]</div><p class="after">W is what the blade sees: the rain in your face. Drawing V, U and W as a triangle is the daily bread of turbomachinery (<a data-tree="m1">m1</a>).</p></div>
<div class="step"><p class="before">Across a compressor row, with the through-flow (axial) speed unchanged, the flow turns from angle \(\alpha_1\) to \(\alpha_2\) (measured from the axis).</p><div class="eq">\[ \begin{gathered} \frac{V_2}{V_1} = \frac{\cos\alpha_1}{\cos\alpha_2} \\ \frac{\Delta p}{\tfrac12\rho V_1^2} = 1 - \left(\frac{V_2}{V_1}\right)^2 \end{gathered} \]</div><p class="after">Turning the flow towards the axis slows it, and Bernoulli turns the lost speed into pressure. The first ratio is the de Haller number.</p></div>
<div class="step" data-lv="3"><p class="before">Lieblein's measure of how hard the suction surface is being asked to diffuse; \(\sigma\) is chord divided by blade spacing.</p><div class="eq">\[ DF = 1 - \frac{V_2}{V_1} + \frac{\Delta V_\theta}{2\,\sigma\,V_1} \]</div><p class="after">Below about 0.45 the row is comfortable; near 0.6 losses climb steeply and it stalls.</p></div>
<div class="worked"><p class="worked-t">Worked example: a healthy compressor row</p><p>Flow enters at 50° and leaves at 27.8°; solidity 1.2.</p>
<details><summary>Show the working</summary><p>\(V_2/V_1 = \cos 50°/\cos 27.8° = 0.727\); ideal pressure rise coefficient \(1 - 0.727^2 = 0.47\).</p><div class="eq">\[ \begin{gathered} \frac{\Delta V_\theta}{V_1} = \cos 50°\,(\tan 50° - \tan 27.8°) = 0.427 \\ DF = 1 - 0.727 + \frac{0.427}{2.4} \end{gathered} \]</div><p class="answer">de Haller 0.73 (just legal), DF 0.45 (comfortable)</p></details></div>
<div class="worked"><p class="worked-t">Worked example: your hand</p><p>Flat hand, 0.015 m², at 5° in a 100 km/h airstream (dynamic pressure 473 Pa).</p>
<details><summary>Show the working</summary><div class="eq">\[ \begin{gathered} C_L \approx 2\pi \times \frac{5\pi}{180} = 0.55 \\ L = 473 \times 0.015 \times 0.55 \end{gathered} \]</div><p class="answer">lift about 3.9 N</p><p>Enough to hold up a 400 g tin of beans. (A real hand is a poor wing; this is the right size of answer, not a precise one.)</p></details></div>`;

const tryit = html`
<div data-widget="t11-foil"></div>
<div data-widget="t11-cascade"></div>`;

const deeper = html`
<ul class="t11-list">
<li data-lv="3">Thin-airfoil theory gives \(C_L = 2\pi(\alpha - \alpha_0)\) from a sheet of vortices on the camber line. The Joukowski map in the widget is the exact version for one family of shapes.</li>
<li data-lv="3">Compressibility raises every pressure coefficient by about \(1/\sqrt{1 - M^2}\) (Prandtl-Glauert) until the flow over the top goes locally supersonic. Modern compressor sections ("controlled diffusion" aerofoils) are shaped to bring that supersonic patch back to subsonic without a strong shock.</li>
<li data-lv="4">Real blade rows are three-dimensional: boundary layers on the hub and casing roll up into secondary flows, and leakage over the rotor tips makes a vortex that sets the stall margin (<a data-tree="m7">m7</a>, <a data-tree="m8">m8</a>, <a data-tree="m11">m11</a>).</li>
<li data-lv="4">Panel methods coupled to integral boundary-layer solvers (XFOIL, and MISES for cascades) remain the design workhorses below full CFD.</li>
</ul>
<ul class="refs">
<li>J. D. Anderson, <i>Fundamentals of Aerodynamics</i>, 6th ed., McGraw-Hill, 2017, ch. 3 and 4. <span>Potential flow, circulation and thin-airfoil theory.</span></li>
<li>D. McLean, <i>Understanding Aerodynamics: Arguing from the Real Physics</i>, Wiley, 2012. <span>What lift really is, and which popular explanations fail.</span></li>
<li>H. Babinsky, "How do wings work?", <i>Physics Education</i> 38, 2003. <span>The equal-transit-time myth, demolished in six pages.</span></li>
<li>N. A. Cumpsty, <i>Compressor Aerodynamics</i>, Longman, 1989 (Krieger reprint 2004), ch. 4. <span>Cascades, deviation and loss.</span></li>
<li>S. L. Dixon and C. A. Hall, <i>Fluid Mechanics and Thermodynamics of Turbomachinery</i>, 7th ed., Butterworth-Heinemann, 2014, ch. 3. <span>Cascade aerodynamics and the diffusion factor.</span></li>
<li>S. Lieblein, F. C. Schwenk and R. L. Broderick, <i>Diffusion Factor for Estimating Losses and Limiting Blade Loadings in Axial-Flow-Compressor Blade Elements</i>, NACA RM E53D01, 1953. <span>Where DF = 0.6 comes from.</span></li>
<li>M. Drela, "XFOIL: an analysis and design system for low Reynolds number airfoils", in <i>Low Reynolds Number Aerodynamics</i>, Springer, 1989. <span>The workhorse panel code, still in daily use.</span></li>
</ul>`;

TF.registerConcept({
  id: 't11', chapter: 2, level: 2,
  title: 'Airfoil & cascade aerodynamics', short: 'Foils & cascades',
  oneLine: 'A wing lifts by turning air; a row of blades is a row of little diffusers (compressor) or nozzles (turbine).',
  analogy: 'Rain falls straight down, but hits your face at an angle when you run. A spinning blade is running.',
  everyday: { felt: 'Your tilted hand lifting out of the car window', know: 'Tilt a surface in a flow and it is pushed sideways' },
  minutes: 45, prereqs: ['t4'], uses: ['m1', 'm3'],
  exercise: [{ file: '08-boundary-layer-thwaites.ipynb', title: 'Boundary layer by Thwaites: where the suction surface gives up', minutes: 45 }],
  stage: {
    scene: 'cascade', pose: 'threeQuarter',
    params: { mode: 'single', incidence: 4, camber: 0.05, thick: 0.08, overlay: 'pressure' },
    controls: [
      { key: 'incidence', label: 'Tilt', min: -5, max: 20, step: 0.5, value: 4, fmt: v => v.toFixed(1) + '°' },
      { key: 'mode', type: 'segmented', label: 'View', options: [['single', 'One wing'], ['row', 'A row of blades']] },
      { key: 'moving', type: 'toggle', label: 'Ride with the blades' }
    ]
  },
  beats: {
    engine: { scene: 'engine', pose: 'engine', params: { focus: 'fan' } },
    maths: { pose: 'side', params: { mode: 'row', camber: 30, stagger: 35, solidity: 1.2, incidence: 0, overlay: 'triangles' } },
    deeper: { pose: 'calm', speed: 0.5 }, quiz: { pose: 'calm', speed: 0.5 }
  },
  sections: { hook, intuition, engine, maths, tryit, deeper },
  predicts: {
    't11-p1': {
      prompt: 'Two puffs of smoke reach the front of a lifting wing together. One goes over the top, one underneath. Which reaches the back first?',
      options: [
        { t: 'They arrive together', common: true, why: 'Many school books say this. It is not true, and nothing in physics requires it.' },
        { t: 'The one underneath', why: 'It has the shorter path but it is also slowed down.' },
        { t: 'The one over the top', ok: true, why: "By a wide margin. Press 'Race' in the widget." }
      ],
      reveal: html`<p>Run the race yourself in <a data-go="t11/tryit">Try it</a>.</p>`,
      gate: 't11-foil'
    }
  },
  quiz: [
    { q: 'You tilt your hand a little more into the wind (still a small angle). The lift:', lv: 1,
      options: [
        { t: 'stays the same', why: 'Lift depends directly on the angle.' },
        { t: 'grows roughly in proportion to the angle', ok: true, why: 'About 0.11 of lift coefficient per degree, until stall.' },
        { t: 'drops', why: 'Only past the stall angle.' }
      ] },
    { q: 'Compared with the air passing underneath, the air passing over the top of a lifting wing reaches the trailing edge:', lv: 2,
      options: [
        { t: 'at the same moment', why: 'The equal-transit-time myth.' },
        { t: 'later', why: 'It has further to go, but it is much faster.' },
        { t: 'earlier', ok: true, why: 'It is accelerated so strongly that it wins easily.' }
      ] },
    { q: 'Seen from the blade, the passage between two compressor blades acts as:', lv: 2,
      options: [
        { t: 'a nozzle', why: 'That is a turbine passage.' },
        { t: 'a diffuser', ok: true, why: 'It widens, the relative flow slows, pressure rises.' },
        { t: 'a plain pipe', why: 'Then it would do nothing to the pressure.' }
      ] },
    { q: 'Flow enters a compressor row at 50° to the axis and leaves at 30°, with unchanged axial speed. What is V₂/V₁?', lv: 3,
      numeric: { answer: 0.742, tol: 0.01, unit: '' }, why: 'cos 50° / cos 30° = 0.6428 / 0.8660 = 0.742. Just above the de Haller limit of 0.72.' },
    { q: 'Why does an engine need many more compressor stages than turbine stages?', lv: 3,
      options: [
        { t: 'Compressor blades are smaller', why: 'Size is a result, not the cause.' },
        { t: 'Air flowing into rising pressure separates easily, so each row can only diffuse a little', ok: true, why: 'Uphill must be gentle; downhill can be steep.' },
        { t: 'Turbines spin faster', why: 'On one shaft they spin at the same speed.' }
      ] }
  ],
  widgets: {
    't11-foil': {
      title: 'The wing in the tunnel', lv: 2,
      notice: ['The suction peak near the nose grows fast with tilt.', "That tall thin peak is followed by a long climb back to free-stream pressure: exactly the 'uphill' that causes stall (t6).", 'The top tracer always wins the race.', 'A symmetric section (curve 0) at 0° lifts nothing.'],
      mount: mountFoil
    },
    't11-cascade': {
      title: 'A row of blades', lv: 2,
      notice: ["The flow never quite follows the blade's exit angle: the deviation.", 'More blades (higher solidity) guide the flow better but add wetted area.', 'For a compressor the exit passage is always wider than the inlet.'],
      mount: mountCascade
    }
  },
  selfTest() {
    const a = foilState(0.08, 0.05, 5, true), b = foilState(0.10, 0, 8, true), c = TF.cascade({}), d = TF.cascade({ incidence: 8 });
    return [
      { name: 't11 Joukowski CL e.08 k.05 5deg', got: a.cl, want: 0.8994, tol: 5e-4 },
      { name: 't11 Joukowski CL e.10 k0 8deg', got: b.cl, want: 0.954, tol: 5e-4 },
      { name: 't11 stall angle e.08 k.05', got: a.as, want: 10.61, tol: 1e-3 },
      { name: 't11 cascade exit angle', got: c.a2, want: 27.82, tol: 5e-4 },
      { name: 't11 cascade DF', got: c.DF, want: 0.4510, tol: 5e-4 },
      { name: 't11 cascade DF at +8', got: d.DF, want: 0.6376, tol: 5e-4 },
      { name: 't11 hand lift N', got: 0.5 * 1.225 * Math.pow(100 / 3.6, 2) * 0.015 * 2 * Math.PI * 5 * D2R, want: 3.89, tol: 3e-3 }
    ];
  }
});
