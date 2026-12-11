/* ================================================================
   shared blade geometry (section 5.2, 5.3) and the 2D fallback
   ================================================================ */
const GEO = (() => {
  /* A real HP turbine rotor section: quadratic-Bezier camber line with 95–110° of turning,
     thickness laid normal to the camber (round leading edge, ~25% t/c near 30% chord, thin
     trailing edge with a pressure-side cut-back). Units: 1 = 1 cm; chord 3.5, span 5. */
  const C = 3.5, W = 0.12, SPAN = 5;
  const u2t = u => u < 0.5 ? (1 + Math.cos(Math.PI * u * 2)) / 2 : (1 - Math.cos(Math.PI * (u - 0.5) * 2)) / 2;
  const t2u = (t, side) => side < 0 ? Math.acos(clamp(2 * t - 1, -1, 1)) / (2 * Math.PI) : 0.5 + Math.acos(clamp(1 - 2 * t, -1, 1)) / (2 * Math.PI);
  const vOf = cs => clamp((1 - (cs || 1)) / 0.08, 0, 1);
  const cs = v => 1 - 0.08 * clamp(v, 0, 1);
  /* span-varying shape: inlet/outlet camber angles (deg, chord frame), thickness, stagger */
  const shape = v => { v = clamp(v, 0, 1); const a1 = lerp(57, 44, v) * Math.PI / 180, a2 = lerp(53, 36, v) * Math.PI / 180;
    const px = Math.tan(a2) / (Math.tan(a1) + Math.tan(a2)); return { px, py: px * Math.tan(a1), k1: lerp(0.385, 0.31, v), te: 0.011 }; };
  const SH = []; for (let i = 0; i <= 40; i++) SH.push(shape(i / 40));
  const shp = v => SH[Math.round(clamp(v, 0, 1) * 40)];
  function sec(t, csc) {
    const v = vOf(csc), s = shp(v), c = C * (csc || 1); t = clamp(t, 0, 1);
    const bx = 2 * (1 - t) * t * s.px + t * t, by = 2 * (1 - t) * t * s.py;
    const dx = 2 * (1 - t) * s.px + 2 * t * (1 - s.px), dy = 2 * (1 - t) * s.py - 2 * t * s.py, L = Math.hypot(dx, dy);
    const yt = c * (s.k1 * Math.sqrt(t) * Math.pow(1 - t, 1.45) + s.te * t);
    return { x: c * (bx - 0.5), yc: c * (by - s.py * 0.42), yt, nx: -dy / L, ny: dx / L, th: Math.atan2(dy, dx) };
  }
  /* raw outer point (no offset); pressure side cut back towards the trailing edge */
  function raw(t, side, csc) {
    const s = sec(t, csc); let y = s.yt;
    if (side < 0) y *= 1 - 0.78 * PHYS.sstep(0.855, 0.885, t);
    return [s.x + side * y * s.nx, s.yc + side * y * s.ny];
  }
  const rawU = (u, csc) => { u = ((u % 1) + 1) % 1; return raw(u2t(u), u < 0.5 ? -1 : 1, csc); };
  /* outward unit normal at u, from the loop itself (smooth round the nose) */
  function nrmU(u, csc) {
    const e = 0.0015, a = rawU(u - e, csc), b = rawU(u + e, csc); let nx = b[1] - a[1], ny = -(b[0] - a[0]); const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    const t = u2t(((u % 1) + 1) % 1), s = sec(clamp(t, 0.08, 0.9), csc), p = rawU(u, csc);
    if (nx * (p[0] - s.x) + ny * (p[1] - s.yc) < 0) { nx = -nx; ny = -ny; } return [nx, ny];
  }
  /* point: off = outward offset; inner 1 = wall inner face (true offset by W), 2 = trailing-edge wedge */
  function ptU(u, csc, off, inner) {
    u = ((u % 1) + 1) % 1; const p = rawU(u, csc), n = nrmU(u, csc);
    if (inner === 2) { const t = u2t(u), side = u < 0.5 ? -1 : 1, s = sec(t, csc); let y = s.yt; if (side < 0) y *= 1 - 0.78 * PHYS.sstep(0.855, 0.885, t); const yi = Math.max(y - W, 0.42 * y); return [s.x + side * yi * s.nx, s.yc + side * yi * s.ny]; }
    const d = inner ? -W : (off || 0); return [p[0] + n[0] * d, p[1] + n[1] * d];
  }
  const pt = (t, side, csc, off, inner) => ptU(t2u(t, side), csc, off, inner);
  const loop = (n, csc, off) => Array.from({ length: n }, (_, i) => ptU(i / n, csc, off));
  /* passages: leading-edge C1 wraps the nose; webs ~1 mm between passages */
  const CAV = [
    { id: 'C1', ta: 0.0, tb: 0.125, v0: 0.0, v1: 0.955, k: 'jets' }, { id: 'C2', ta: 0.155, tb: 0.295, v0: 0.0, v1: 0.955, k: 'feed' },
    { id: 'C3', ta: 0.325, tb: 0.445, v0: 0.0, v1: 0.93, k: 'serp' }, { id: 'C4', ta: 0.475, tb: 0.585, v0: 0.06, v1: 0.93, k: 'serp' },
    { id: 'C5', ta: 0.615, tb: 0.725, v0: 0.0, v1: 0.955, k: 'serp' }, { id: 'PB', ta: 0.755, tb: 0.95, v0: 0.04, v1: 0.955, k: 'pins', wedge: 1 }];
  function cavPoly(cv, csc, n) {
    n = n || 14; const P = [], mode = cv.wedge ? 2 : 1;
    const ts = i => cv.ta === 0 ? cv.tb * (1 - Math.cos(Math.PI / 2 * i / (n - 1))) : lerp(cv.ta, cv.tb, i / (n - 1));
    for (let i = n - 1; i >= 0; i--) P.push(pt(ts(i), 1, csc, 0, mode));
    for (let i = cv.ta === 0 ? 1 : 0; i < n; i++) P.push(pt(ts(i), -1, csc, 0, mode));
    return P;
  }
  const camber = (t, csc) => { const s = sec(t, csc); return [s.x, s.yc]; };
  /* stacking: stagger grows 28° root → tip, slight lean, small taper */
  const stag = v => (14 + 28 * clamp(v, 0, 1)) * Math.PI / 180;
  const LEAN = 0.22;
  const toW = (p, v) => { const a = stag(v); return [p[0] * Math.cos(a) + p[1] * Math.sin(a), SPAN * v, -p[0] * Math.sin(a) + p[1] * Math.cos(a) + LEAN * v * v]; };
  const fillet = v => (v = Math.max(v, 0)) < 0.05 ? 0.16 * Math.pow(1 - v / 0.05, 2) : 0;
  const at = (t, side, v, off, inner) => toW(pt(t, side, cs(v), (off || 0) + (inner ? 0 : fillet(v)), inner), v);
  const atU = (u, v, off) => toW(ptU(u, cs(v), (off || 0) + fillet(v)), v);
  const camW = (t, v) => toW(camber(t, cs(v)), v);
  /* local flow directions (world x–z) at the leading and trailing edges */
  const flowIn = v => { const s = sec(0.001, cs(v)), a = stag(v); return [Math.cos(s.th) * Math.cos(a) + Math.sin(s.th) * Math.sin(a), -Math.cos(s.th) * Math.sin(a) + Math.sin(s.th) * Math.cos(a)]; };
  const flowOut = v => { const s = sec(0.999, cs(v)), a = stag(v); return [Math.cos(s.th) * Math.cos(a) + Math.sin(s.th) * Math.sin(a), -Math.cos(s.th) * Math.sin(a) + Math.sin(s.th) * Math.cos(a)]; };
  const PITCH = 3.0;
  const inside = (p, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > p[1]) !== (yj > p[1]) && p[0] < (xj - xi) * (p[1] - yi) / (yj - yi) + xi) c = !c; } return c; };
  return { C, W, SPAN, PITCH, sec, pt, ptU, nrmU, loop, CAV, cavPoly, camber, stag, cs, toW, at, atU, camW, inside, u2t, t2u, fillet, flowIn, flowOut };
})();
/* temperature at (u, v) from the lagged map, bilinear */
function mapAt(u, v, arr) {
  arr = arr || MAPL; u = ((u % 1) + 1) % 1; v = clamp(v, 0, 1);
  const x = u * MU - 0.5, y = clamp(v * MV - 0.5, 0, MV - 1);
  const i0 = Math.floor(x), j0 = Math.floor(y), fx = x - i0, fy = y - j0, j1 = Math.min(MV - 1, j0 + 1);
  const a = (i0 + MU) % MU, b = (i0 + 1) % MU;
  return lerp(lerp(arr[j0 * MU + a], arr[j0 * MU + b], fx), lerp(arr[j1 * MU + a], arr[j1 * MU + b], fx), fy);
}
const rowMean = (v, arr) => { let s = 0; for (let i = 0; i < MU; i++) s += mapAt((i + .5) / MU, v, arr); return s / MU; };
const metalNow = () => S.wallMode ? LAG.metal : (BS && bladeFlow() > 0 ? LAG.metal : LAG.metal);
/* highlight groups for poses */
const POSE_HL = { 'leading-edge': ['jets', 'sh', 'le'], 'serpentine-side': ['serp', 'ribs'], 'tip-turn': ['serp'], 'trailing-edge': ['pins', 'te'], 'film-row': ['ps', 'ss', 'sh'], 'ps-rows': ['ps'], 'wall-close': ['wall', 'tbc'], root: ['inlet', 'feed', 'serp'], explode: ['tbc', 'wall'], chip: ['tbc'], preswirl: ['pre'], 'rim-seal': ['rim'], 'drum-cavity': ['drum'] };

const TWO = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  let svg = null, built = '', segs = [], strip = [], stamp = null, cavEls = [], flowEls = [], filmEls = [], linerEl = null, rigEls = {};
  const el = (tag, a, parent) => { const e = D_.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); parent && parent.appendChild(e); return e; };
  const poly = P => P.map(p => p[0].toFixed(2) + ',' + p[1].toFixed(2)).join(' ');
  const CSS = `<style>
    .f2{fill:none;stroke-linecap:round;animation:d2 1.2s linear infinite}.rm .f2{animation:none}
    @keyframes d2{to{stroke-dashoffset:-24}}
    .t2{font:500 14px 'JetBrains Mono',monospace;fill:#f4f1ea}.t2s{font:600 14px 'Inter Tight',sans-serif;fill:#f4f1eab8}
    .ld{stroke:#f4f1ea88;stroke-width:1}
    .hl [data-k]{opacity:.4;transition:opacity .3s}.hl [data-k].on{opacity:1}.hl [data-k].on .ac,.hl .on.ac{stroke:#ff4f00;stroke-width:2.5}
    .stamp{font:700 34px 'JetBrains Mono',monospace;fill:#ff3d00;letter-spacing:4px}
  </style>`;
  function fit(bw, bh, x0, y0, rw, rh) { const s = Math.min(rw / bw, rh / bh); return { s, ox: x0 + (rw - bw * s) / 2, oy: y0 + (rh - bh * s) / 2 }; }
  function label(g, x, y, lx, ly, txt, k) {
    const gg = el('g', k ? { 'data-k': k } : {}, g);
    el('line', { x1: x, y1: y, x2: lx, y2: ly, class: 'ld' }, gg); el('circle', { cx: x, cy: y, r: 2.5, fill: '#f4f1ea' }, gg);
    const t = el('text', { x: lx + (lx < x ? -4 : 4), y: ly + 5, class: 't2', 'text-anchor': lx < x ? 'end' : 'start' }, gg); t.textContent = txt;
    return gg;
  }
  /* ---------- scene A: cross-section + side view ---------- */
  function buildA(W, H, r) {
    const phone = S.layout === 'phone', side = !phone || r.h > 300;
    const twoCol = r.w > r.h * 1.25;
    let secR, sideR;
    if (!side) secR = r;
    else if (twoCol) { secR = { x: r.x, y: r.y, w: r.w * 0.6, h: r.h }; sideR = { x: r.x + r.w * 0.62, y: r.y, w: r.w * 0.38, h: r.h }; }
    else { secR = { x: r.x, y: r.y, w: r.w, h: r.h * 0.52 }; sideR = { x: r.x, y: r.y + r.h * 0.55, w: r.w, h: r.h * 0.45 }; }
    let s = CSS;
    svg.innerHTML = s;
    const root = el('g', {}, svg);
    /* cross-section at mid-span, chord horizontal, suction side up (z up) */
    const pad = phone ? 0.25 : 0.9, lp = GEO.loop(96, 1, 0.05), y0 = Math.min(...lp.map(p => p[1])), y1 = Math.max(...lp.map(p => p[1]));
    const F = fit(3.7 + pad * 2 + (phone ? 0 : 1.2), (y1 - y0) + pad * 2, secR.x, secR.y + 6, secR.w, secR.h - 12);
    const X = x => F.ox + (x + 1.85 + pad + (phone ? 0 : 0.6)) * F.s, Y = z => F.oy + (y1 + pad - z) * F.s;
    const P = p => [X(p[0]), Y(p[1])];
    const gs = el('g', {}, root);
    /* gas streaks */
    [0.25, 0.55].forEach((d, k) => [1, -1].forEach(sd => {
      const pts = []; for (let i = 0; i <= 30; i++) { const t = i / 30; pts.push(P(GEO.pt(t, sd, 1, d))); }
      const fi = GEO.sec(0.001, 1), a = P([-1.75 - Math.cos(fi.th) * 0.9, GEO.pt(0, sd, 1, d)[1] - Math.sin(fi.th) * 0.9]); pts.unshift(a);
      el('polyline', { points: poly(pts), stroke: '#ff7a2e', 'stroke-opacity': 0.5 - k * 0.15, 'stroke-width': 2, 'stroke-dasharray': '8 16', class: 'f2', 'data-k': 'gas' }, gs);
    }));
    const tbc = el('polygon', { points: poly(GEO.loop(96, 1, 0.05).map(P)), fill: '#e9e6df', 'data-k': 'tbc' }, gs);
    rigEls.tbc = tbc;
    /* wall: 48 quads coloured by the map row at v = 0.5 */
    segs = [];
    const gw = el('g', { 'data-k': 'wall' }, gs);
    for (let i = 0; i < 48; i++) {
      const u0 = i / 48, u1 = (i + 1) / 48, q = [GEO.ptU(u0, 1, 0), GEO.ptU(u1, 1, 0), GEO.ptU(u1, 1, 0, 1), GEO.ptU(u0, 1, 0, 1)].map(P);
      segs.push(el('polygon', { points: poly(q), fill: '#8f969e', stroke: '#0003', 'stroke-width': 0.5 }, gw));
    }
    /* inner fill (metal between cavities: webs) */
    const inner = []; for (let i = 0; i < 96; i++) inner.push(P(GEO.ptU(i / 96, 1, 0, 1)));
    rigEls.web = el('polygon', { points: poly(inner), fill: '#7d838b' }, gw);
    /* cavities */
    cavEls = GEO.CAV.map(cv => { const g = el('g', { 'data-k': cv.k }, gs); const pg = el('polygon', { points: poly(GEO.cavPoly(cv, 1).map(P)), fill: '#3f9cff', class: 'ac', stroke: '#0c0f14', 'stroke-width': 1 }, g); return pg; });
    /* pins */
    const gp = el('g', { 'data-k': 'pins' }, gs);
    [0.8, 0.86, 0.92].forEach((t, k) => { const c = P(GEO.camber(t, 1)); el('circle', { cx: c[0], cy: c[1], r: Math.max(2, 0.05 * F.s), fill: '#9aa0a8' }, gp); });
    /* crossover jets C2 → C1 */
    const gj = el('g', { 'data-k': 'jets' }, gs); const a = P(GEO.camber(0.2, 1)), b = P(GEO.camber(0.07, 1));
    flowEls = [el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: '#cfe3ff', 'stroke-width': 3, 'stroke-dasharray': '4 8', class: 'f2' }, gj)];
    /* coolant dots in each cavity */
    GEO.CAV.forEach(cv => { const c = P(GEO.camber((cv.ta + cv.tb) / 2, 1)); flowEls.push(el('circle', { cx: c[0], cy: c[1], r: Math.max(3, F.s * 0.04), fill: '#cfe3ff', 'stroke-dasharray': '2 4' }, gs)); });
    /* film jets */
    filmEls = [];
    const gf = el('g', {}, gs);
    ROWS.forEach(rw => {
      const g = el('g', { 'data-k': rw.grp }, gf);
      const p0 = GEO.ptU(rw.u, 1, 0), dir = rw.u < 0.5 ? -1 : 1, p1 = GEO.ptU(rw.u + dir * 0.03, 1, 0.08), p2 = GEO.ptU(rw.u + dir * 0.09, 1, 0.05);
      const path = el('path', { d: '', stroke: '#7fb2ff', 'stroke-width': 3, fill: 'none', 'stroke-dasharray': '5 6', class: 'f2 ac' }, g);
      filmEls.push({ path, p0, p1, p2, rw, P });
    });
    /* labels */
    const gl = el('g', {}, root);
    if (!phone) {
      const le = P(GEO.ptU(0.5, 1, 0.05)), te = P(GEO.ptU(0.02, 1, 0)), pb = P(GEO.camber(0.85, 1)), sh = P(GEO.ptU(0.53, 1, 0.05)), cav = P(GEO.camber(0.53, 1));
      label(gl, le[0], le[1], le[0] - 14, le[1] + 40, 'Leading edge', 'le');
      label(gl, sh[0], sh[1], sh[0] - 10, sh[1] - 34, 'Showerhead', 'sh');
      label(gl, cav[0], cav[1], cav[0] - 20, Y(y0 - 0.25), 'Serpentine passages', 'serp');
      if (!phone) label(gl, pb[0], pb[1], pb[0] + 18, pb[1] - 46, 'Pin fins', 'pins');
      if (!phone) label(gl, te[0], te[1], te[0] - 4, te[1] + 40, 'Trailing-edge slots', 'te');
      const tb = P(GEO.ptU(0.68, 1, 0.05)); if (!phone) label(gl, tb[0], tb[1], tb[0] + 30, Y(y1 + 0.5), 'Coating', 'tbc');
    }
    if (!phone) { const cap = el('text', { x: secR.x + 4, y: secR.y + 18 + ($('#note2d').classList.contains('on') ? 34 : 0), class: 't2s' }, root); cap.textContent = 'Cross-section at mid-span'; }
    /* side view */
    strip = [];
    if (sideR) {
      const G = fit(3.6 + 1.6, 5 + 2.2 + 0.6, sideR.x, sideR.y + 22, sideR.w, sideR.h - 26);
      const XS = x => G.ox + (x + 1.8) * G.s, YS = y => G.oy + (5.3 - y) * G.s;
      const gv = el('g', {}, root);
      const c2 = el('text', { x: sideR.x + 4, y: sideR.y + 16, class: 't2s' }, gv); c2.textContent = 'Side view: the coolant circuits';
      el('polygon', { points: poly([[-1.75, 0], [1.75, 0], [1.75 * 0.9, 5], [-1.75 * 0.9, 5]].map(p => [XS(p[0]), YS(p[1])])), fill: '#8f969e33', stroke: '#b9bec5', 'stroke-width': 1.5 }, gv);
      el('rect', { x: XS(-2.3), y: YS(0), width: 4.6 * G.s, height: 0.35 * G.s, fill: '#6e747c', 'data-k': 'platform' }, gv);
      el('rect', { x: XS(-1.5), y: YS(-0.35), width: 3 * G.s, height: 1.1 * G.s, fill: '#5f6b78' }, gv);
      const rt = el('g', { 'data-k': 'inlet' }, gv);
      for (let k = 0; k < 4; k++) el('rect', { x: XS(-1.5), y: YS(-1.45 - k * 0.44), width: 3 * G.s, height: 0.3 * G.s, rx: 0.12 * G.s, fill: '#5f6b78' }, rt);
      const xT = (t, v) => XS((t - 0.5) * 3.5 * GEO.cs(v)), path = pts => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
      const col = '#3f9cff';
      const fe = el('g', { 'data-k': 'feed' }, gv);
      el('path', { d: path([[xT(0.235, 0), YS(-1.5)], [xT(0.235, 0.96), YS(4.8)]]), stroke: col, 'stroke-width': Math.max(3, 0.3 * G.s), 'stroke-linecap': 'round', class: 'ac' }, fe);
      el('path', { d: path([[xT(0.1, 0.04), YS(0.2)], [xT(0.1, 0.96), YS(4.8)]]), stroke: '#7fb2ff', 'stroke-width': Math.max(3, 0.24 * G.s), 'stroke-linecap': 'round', 'data-k': 'jets', class: 'ac' }, gv);
      const sp = el('g', { 'data-k': 'serp' }, gv);
      const serp = [[xT(0.39, 0), YS(-1.5)], [xT(0.39, 0.92), YS(4.6)], [xT(0.53, 0.92), YS(4.6)], [xT(0.53, 0.08), YS(0.4)], [xT(0.665, 0.08), YS(0.4)], [xT(0.665, 0.95), YS(4.7)]];
      el('path', { d: path(serp), stroke: col, 'stroke-width': Math.max(3, 0.3 * G.s), fill: 'none', 'stroke-linejoin': 'round', class: 'ac' }, sp);
      const ribs = el('g', { 'data-k': 'ribs' }, gv);
      [0.39, 0.53, 0.665].forEach((t, k) => { for (let i = 1; i < 12; i++) { const y = YS(i * 0.4), x = xT(t, i * 0.08); el('line', { x1: x - 0.18 * G.s, y1: y + (k % 2 ? 1 : -1) * 0.12 * G.s, x2: x + 0.18 * G.s, y2: y - (k % 2 ? 1 : -1) * 0.12 * G.s, stroke: '#e9e6df', 'stroke-width': 1.5 }, ribs); } });
      const pins = el('g', { 'data-k': 'pins' }, gv);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 9; j++) el('circle', { cx: xT(0.78 + i * 0.05, 0.5), cy: YS(0.35 + j * 0.52 + (i % 2) * 0.26), r: Math.max(1.6, 0.05 * G.s), fill: '#cfe3ff' }, pins);
      const te = el('g', { 'data-k': 'te' }, gv); for (let j = 0; j < 10; j++) el('rect', { x: xT(0.98, 0.5) - 2, y: YS(0.4 + j * 0.47), width: 4, height: 0.3 * G.s, fill: '#7fb2ff' }, te);
      [['sh', 0.0], ['ps', 0.14], ['ss', 0.3]].forEach(([k, t]) => { const g = el('g', { 'data-k': k }, gv); for (let j = 0; j < 12; j++) el('circle', { cx: xT(0.02 + t, 0.5) + (k === 'sh' ? 0 : 0), cy: YS(0.3 + j * 0.4), r: 1.8, fill: '#16181d', stroke: '#7fb2ff' }, g); });
      /* animated coolant */
      flowEls.push(el('path', { d: path(serp), stroke: '#e6f0ff', 'stroke-width': 2, 'stroke-dasharray': '3 12', class: 'f2' }, gv));
      flowEls.push(el('path', { d: path([[xT(0.235, 0), YS(-1.5)], [xT(0.235, 0.96), YS(4.8)]]), stroke: '#e6f0ff', 'stroke-width': 2, 'stroke-dasharray': '3 12', class: 'f2' }, gv));
      /* spanwise temperature strip */
      for (let j = 0; j < 16; j++) strip.push(el('rect', { x: XS(1.95), y: YS((j + 1) / 16 * 5), width: Math.max(10, 0.28 * G.s), height: 5 / 16 * G.s + 0.5, fill: '#8f969e' }, gv));
      const sl = el('text', { x: XS(1.95) + Math.max(10, 0.28 * G.s) + 4, y: YS(5) + 12, class: 't2s' }, gv); sl.textContent = 'tip';
      const sl2 = el('text', { x: XS(1.95) + Math.max(10, 0.28 * G.s) + 4, y: YS(0), class: 't2s' }, gv); sl2.textContent = 'root';
      const ci = el('text', { x: XS(1.6), y: YS(-1.0), class: 't2', 'data-k': 'inlet' }, gv); ci.textContent = 'Coolant in: 900 K';
    }
    stamp = el('text', { x: secR.x + secR.w / 2, y: secR.y + secR.h / 2, class: 'stamp', 'text-anchor': 'middle', opacity: 0, transform: `rotate(-12 ${secR.x + secR.w / 2} ${secR.y + secR.h / 2})` }, root); stamp.textContent = 'MELTING';
  }
  /* ---------- scene B: flat (x, r) section of the rig ---------- */
  function buildB(W, H, r) {
    svg.innerHTML = CSS; const root = el('g', {}, svg);
    const F = fit(11.5, 8, r.x, r.y + 20, r.w, r.h - 24);
    const X = x => F.ox + (x + 8) * F.s, Y = rr => F.oy + (7.6 - rr) * F.s, P = p => [X(p[0]), Y(p[1])];
    if (S.layout !== 'phone') el('text', { x: r.x + 4, y: r.y + 16, class: 't2s' }, root).textContent = 'Section through the disc rig (axis along the bottom)';
    el('rect', { x: X(-8), y: Y(1.4), width: 11.3 * F.s, height: 1.4 * F.s, fill: '#5f6b78' }, root);
    const disc = [[-0.7, 1.6], [0.7, 1.6], [0.7, 2.4], [0.22, 2.4], [0.22, 5.2], [0.6, 5.2], [0.6, 6.0], [-0.6, 6.0], [-0.6, 5.2], [-0.22, 5.2], [-0.22, 2.4], [-0.7, 2.4]];
    el('polygon', { points: poly(disc.map(P)), fill: '#8f969e' }, root);
    rigEls.blade = el('rect', { x: X(-0.45), y: Y(7), width: 0.9 * F.s, height: 1 * F.s, fill: '#b9bec5', rx: 3 }, root);
    const stator = [[-2.2, 3.6], [-0.75, 3.6], [-0.75, 5.85], [-0.62, 5.85], [-0.62, 6.0], [-2.2, 6.0]];
    const st = el('g', { 'data-k': 'pre' }, root); el('polygon', { points: poly(stator.map(P)), fill: '#5f6b78' }, st);
    rigEls.vane = el('rect', { x: X(-2.0), y: Y(7), width: 1.0 * F.s, height: 1 * F.s, fill: '#6e747c', rx: 3 }, root);
    el('rect', { x: X(-1.0), y: Y(4.75), width: 0.3 * F.s, height: 0.3 * F.s, fill: '#3f9cff' }, st);
    const drum = el('g', { 'data-k': 'drum' }, root);
    [[-6, 1.8], [-3.15, 1.8]].forEach(([x, r0]) => el('rect', { x: X(x), y: Y(5.0), width: 0.15 * F.s, height: (5 - r0) * F.s, fill: '#8f969e' }, drum));
    el('rect', { x: X(-6), y: Y(5.3), width: 3 * F.s, height: 0.3 * F.s, fill: '#8f969e' }, drum);
    const dl = el('text', { x: X(-4.5), y: Y(3.5), class: 't2s', 'text-anchor': 'middle' }, drum); dl.textContent = 'drum cavity';
    el('rect', { x: X(-8), y: Y(7.6), width: 11.3 * F.s, height: 0.6 * F.s, fill: '#ff7a2e22' }, root);
    const gp = el('text', { x: X(-7.8), y: Y(7.25) + 5, class: 't2s' }, root); gp.textContent = 'gas path, 1,500 K';
    const path = pts => pts.map((p, i) => (i ? 'L' : 'M') + P(p).map(v => v.toFixed(1)).join(' ')).join(' ');
    flowEls = [];
    rigEls.p1 = el('path', { d: path([[-7.5, 6.6], [-5, 5.6], [-2.6, 4.9], [-1.0, 4.9], [-0.3, 4.9], [0, 5.4], [0, 6.0]]), stroke: '#3f9cff', 'stroke-width': 3, 'stroke-dasharray': '6 10', class: 'f2' }, root);
    rigEls.p2 = el('path', { d: path([[-0.5, 3.2], [-0.48, 5.0], [-0.68, 5.9], [-0.68, 6.3], [0.6, 6.8]]), stroke: '#7fb2ff', 'stroke-width': 3, 'stroke-dasharray': '6 10', class: 'f2', 'data-k': 'rim' }, root);
    rigEls.p3 = el('path', { d: path([[-1.6, 6.5], [-0.7, 6.1], [-0.66, 5.7], [-0.65, 4.8]]), stroke: '#ff7a2e', 'stroke-width': 3, 'stroke-dasharray': '6 10', class: 'f2', 'data-k': 'rim' }, root);
    rigEls.p4 = el('path', { d: path([[-2.6, 1.7], [-1.6, 2.2], [-1.0, 1.7]]), stroke: '#cfe3ff', 'stroke-width': 2, 'stroke-dasharray': '4 8', class: 'f2' }, root);
    const l1 = P([-0.62, 5.93]); label(root, l1[0], l1[1], l1[0] - 40, l1[1] + 46, 'Rim seal', 'rim');
    const l2 = P([-0.85, 4.9]); label(root, l2[0], l2[1], l2[0] + 60, l2[1] + 56, 'Pre-swirl nozzles', 'pre');
    const l3 = P([0, 6.5]); label(root, l3[0], l3[1], l3[0] + 40, l3[1] - 20, 'The blade you know');
  }
  /* ---------- scene C: the liner wall in section ---------- */
  function buildC(W, H, r) {
    svg.innerHTML = CSS; const root = el('g', {}, svg);
    const F = fit(10, 7, r.x, r.y + 20, r.w, r.h - 24);
    const X = x => F.ox + x * F.s, Y = y => F.oy + y * F.s;
    if (S.layout !== 'phone') el('text', { x: r.x + 4, y: r.y + 16, class: 't2s' }, root).textContent = 'Section through the liner wall';
    rigEls.flame = el('rect', { x: X(0), y: Y(0), width: 10 * F.s, height: 3 * F.s, fill: '#ff7a2e', opacity: 0.35 }, root);
    const fl = el('text', { x: X(0.2), y: Y(0.6), class: 't2' }, root); fl.textContent = 'flame, 2,200 K';
    linerEl = el('g', {}, root);
    const cl = el('text', { x: X(0.2), y: Y(6.6), class: 't2', fill: '#7fb2ff' }, root); cl.textContent = 'cooling air, 900 K'; cl.style.fill = '#7fb2ff';
    const g = linerEl, sch = S.liner.scheme;
    rigEls.wall = [];
    if (sch === 'slots') for (let k = 0; k < 3; k++) { rigEls.wall.push(el('rect', { x: X(0.2 + k * 3.3), y: Y(3.2 + k * 0.15), width: 3.2 * F.s, height: 0.35 * F.s, fill: '#8f969e' }, g)); el('path', { d: `M${X(0.3 + k * 3.3)} ${Y(3.05 + k * .15)} L${X(3.3 + k * 3.3)} ${Y(3.0 + k * .15)}`, stroke: '#7fb2ff', 'stroke-width': 3, 'stroke-dasharray': '6 8', class: 'f2' }, g); }
    else {
      rigEls.wall.push(el('rect', { x: X(0), y: Y(3.2), width: 10 * F.s, height: 0.4 * F.s, fill: '#8f969e' }, g));
      if (sch === 'tile') { el('rect', { x: X(0), y: Y(4.3), width: 10 * F.s, height: 0.3 * F.s, fill: '#6e747c' }, g); for (let i = 0; i < 12; i++) el('rect', { x: X(0.4 + i * 0.8), y: Y(3.6), width: 0.12 * F.s, height: 0.7 * F.s, fill: '#6e747c' }, g); for (let i = 0; i < 8; i++) el('path', { d: `M${X(0.8 + i * 1.2)} ${Y(5.6)} L${X(0.8 + i * 1.2)} ${Y(3.7)}`, stroke: '#7fb2ff', 'stroke-width': 2.5, 'stroke-dasharray': '5 7', class: 'f2' }, g); }
      for (let i = 0; i < 16; i++) el('path', { d: `M${X(0.3 + i * 0.6)} ${Y(3.6)} L${X(0.5 + i * 0.6)} ${Y(3.2)} L${X(0.9 + i * 0.6)} ${Y(3.05)}`, stroke: '#7fb2ff', 'stroke-width': 2, fill: 'none', 'stroke-dasharray': '4 6', class: 'f2' }, g);
    }
  }

  /* ---------- scene D: oil and fuel loops ---------- */
  function buildD(W, H, r) {
    svg.innerHTML = CSS; const root = el('g', {}, svg);
    const F = fit(400, 260, r.x, r.y + 20, r.w, r.h - 24), X = x => F.ox + x * F.s, Y = y => F.oy + y * F.s;
    if (S.layout !== 'phone') el('text', { x: r.x + 4, y: r.y + 16, class: 't2s' }, root).textContent = 'Oil loop (heat in at the gearbox and bearings) and fuel line';
    rigEls.oil = el('path', { d: `M${X(40)} ${Y(60)} H${X(170)} V${Y(150)} H${X(330)} V${Y(220)} H${X(40)} Z`, fill: 'none', stroke: '#ff7a2e', 'stroke-width': 7, 'stroke-linejoin': 'round' }, root);
    rigEls.fuel = el('path', { d: `M${X(10)} ${Y(36)} H${X(210)} V${Y(128)} H${X(390)}`, fill: 'none', stroke: '#3f9cff', 'stroke-width': 5, 'stroke-linecap': 'round', class: 'f2', 'stroke-dasharray': '10 8' }, root);
    [[150, 105, 80, 60, 'fuel–oil'], [260, 195, 80, 44, 'air–oil'], [18, 118, 44, 44, 'heat']].forEach(([x, y, w, h2, t]) => { el('rect', { x: X(x), y: Y(y), width: w * F.s, height: h2 * F.s, rx: 8, fill: '#171b22', stroke: '#f4f1ea88' }, root); const tx = el('text', { x: X(x + w / 2), y: Y(y + h2 / 2 + 5), class: 't2s', 'text-anchor': 'middle' }, root); tx.textContent = t; });
    rigEls.dt = el('text', { x: X(46), y: Y(92), class: 't2' }, root); rigEls.df = el('text', { x: X(240), y: Y(118), class: 't2' }, root);
  }
  /* ---------- scene E: the blanket over a plate ---------- */
  function buildE(W, H, r) {
    svg.innerHTML = CSS; const root = el('g', {}, svg);
    const F = fit(10, 5, r.x, r.y + 20, r.w, r.h - 24), X = x => F.ox + (x + 5) * F.s, Y = y => F.oy + (4 - y) * F.s;
    if (S.layout !== 'phone') el('text', { x: r.x + 4, y: r.y + 16, class: 't2s' }, root).textContent = 'A warm plate in a breeze: the blanket of slow air';
    el('rect', { x: X(-4), y: Y(0), width: 8 * F.s, height: 0.25 * F.s, fill: '#8f969e' }, root);
    rigEls.bl = el('path', { d: '', fill: '#3f9cff40', stroke: '#3f9cff', 'stroke-width': 1.5 }, root); rigEls.blF = [X, Y];
    for (let i = 0; i < 6; i++) el('path', { d: `M${X(-4.8)} ${Y(1 + i * 0.45)} H${X(4.6)}`, stroke: '#f4f1ea55', 'stroke-width': 1.5, 'stroke-dasharray': '10 12', class: 'f2' }, root);
    rigEls.pr = el('line', { x1: 0, y1: Y(0), x2: 0, y2: Y(3.4), stroke: '#ff4f00', 'stroke-width': 2 }, root);
  }
  const ASP = { A: [2.6, 1], B: [11.5, 8], C: [10, 7], D: [400, 260], E: [10, 5] };
  const keyOf = () => { const st = $('#stage'), r = fitRect(ASP[S.scene] || ASP.A); return S.scene + S.liner.scheme + st.clientWidth + 'x' + st.clientHeight + S.layout + S.phoneSize + '|' + Math.round(r.y) + ',' + Math.round(r.h) + ',' + Math.round(r.w); };
  /* every text stays on the stage, off the chrome (readout, dock, captions) and off every other text; leaders follow their text */
  function tidy(r, W) {
    const sb = $('#stage').getBoundingClientRect(), obs = [];
    const add = e => { if (!e || !e.offsetWidth) return; const b = e.getBoundingClientRect(); obs.push({ x0: b.left - sb.left - 4, y0: b.top - sb.top - 4, x1: b.right - sb.left + 4, y1: b.bottom - sb.top + 4 }); };
    add($('#ro')); add($('#scap.on')); if (S.layout !== 'phone') add($('#note2d.on')); add($('#cbar.on')); if (S.layout === 'phone') [...$('#ctl').children].forEach(add); else add($('#ctl'));
    const done = [];
    $$('text', svg).forEach(t => {
      let b; try { b = t.getBBox(); } catch (e) { return; } if (!b || !b.width) return;
      let dx = 0, dy = 0; if (b.x < r.x + 2) dx = r.x + 2 - b.x; if (b.x + b.width > W - 4) dx = W - 4 - b.x - b.width;
      for (let k = 0; k < 8; k++) {
        const x0 = b.x + dx, y0 = b.y + dy, x1 = x0 + b.width, y1 = y0 + b.height;
        const o = obs.find(o => x0 < o.x1 && x1 > o.x0 && y0 < o.y1 && y1 > o.y0) || done.find(o => x0 < o.x1 && x1 > o.x0 && y0 < o.y1 && y1 > o.y0); if (!o) break;
        if (obs.includes(o) && o.x0 > (x0 + x1) / 2 && o.x0 - 4 - b.width >= r.x) dx = o.x0 - 4 - b.width - b.x; else dy += o.y1 - y0 + 2;
      }
      if (dx || dy) { t.setAttribute('transform', `translate(${dx.toFixed(1)},${dy.toFixed(1)})`); const ln = t.parentNode && t.parentNode.querySelector && t.parentNode.querySelector('line.ld'); if (ln && t.previousSibling && ln.parentNode === t.parentNode) { ln.setAttribute('x2', +ln.getAttribute('x2') + dx); ln.setAttribute('y2', +ln.getAttribute('y2') + dy); } }
      done.push({ x0: b.x + dx - 3, y0: b.y + dy - 2, x1: b.x + dx + b.width + 3, y1: b.y + dy + b.height + 2 });
    });
  }
  function build() {
    if (!svg) return;
    const st = $('#stage'), W = st.clientWidth, H = st.clientHeight; if (!W || !H) return;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.classList.toggle('rm', !!S.rm);
    const r = fitRect(ASP[S.scene] || ASP.A);
    built = keyOf();
    if (S.scene === 'B') buildB(W, H, r); else if (S.scene === 'C') buildC(W, H, r); else if (S.scene === 'D') buildD(W, H, r); else if (S.scene === 'E') buildE(W, H, r); else buildA(W, H, r);
    tidy(r, W);
    svg.setAttribute('aria-label', S.scene === 'A' ? 'Two-dimensional drawing of the cooled turbine blade' : S.scene === 'B' ? 'Section through the disc rig' : S.scene === 'C' ? 'Section through the combustor liner wall' : S.scene === 'D' ? 'Diagram of the oil loop and fuel line' : 'A flat plate with its boundary layer');
    svg.setAttribute('role', 'img'); svg.removeAttribute('aria-hidden');
    paint();
  }
  function paint() {
    if (!svg) return;
    const hl = S.highlight && S.highlight.length ? S.highlight : null;
    svg.classList.toggle('hl', !!hl);
    if (hl) $$('[data-k]', svg).forEach(e => e.classList.toggle('on', hl.includes(e.dataset.k)));
    if (S.scene === 'A') {
      const heat = S.view === 'heat', ramp = heat ? sciCSS : incCSS;
      segs.forEach((s, i) => { const T = (mapAt((i + .5) / 48, 0.5) + mapAt((i + .5) / 48, 0.55)) / 2; s.setAttribute('fill', ramp(T)); });
      strip.forEach((s, j) => s.setAttribute('fill', ramp(rowMean((j + .5) / 16))));
      if (rigEls.web) rigEls.web.setAttribute('fill', ramp(rowMean(0.5) - 20));
      if (rigEls.tbc) rigEls.tbc.style.display = S.tbc && S.view === 'solid' || S.tbc && S.view === 'xray' ? '' : 'none';
      const on = S.cooling && bladeFlow() > 0;
      flowEls.forEach(e => { e.style.display = on && S.fxCool ? '' : 'none'; e.style.animationDuration = (1.2 * 0.0223 / Math.max(0.004, S.flow)).toFixed(2) + 's'; });
      cavEls.forEach((c, i) => c.setAttribute('fill', on ? `rgb(${coolRGB(BS.rows[Math.min(19, [2, 3, 8, 12, 17, 19][i])].Tc).map(v => v | 0).join(',')})` : '#3a2a26'));
      const M = clamp(1.2 * (S.flow / 0.0223), 0, 3), lift = S.liftoff || 0;
      filmEls.forEach(f => {
        const show = on && S.film; f.path.style.display = show ? '' : 'none'; if (!show) return;
        const lo = f.rw.shaped ? 0 : Math.max(lift, clamp((M - 1.5) / 1, 0, 1));
        const a = f.P(f.p0), b = f.P([f.p1[0], f.p1[1] + (f.rw.u > 0.5 ? 1 : -1) * lo * 0.3]), c = f.P([f.p2[0], f.p2[1] + (f.rw.u > 0.5 ? 1 : -1) * lo * 0.45]);
        f.path.setAttribute('d', `M${a[0].toFixed(1)} ${a[1].toFixed(1)} Q${b[0].toFixed(1)} ${b[1].toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`);
      });
      if (stamp) stamp.setAttribute('opacity', statusOf(LAG.metal)[0] === 3 ? 1 : 0);
    } else if (S.scene === 'B') {
      const eps = PHYS.rimEps(S.rig.purge);
      if (rigEls.p2) rigEls.p2.setAttribute('stroke-opacity', clamp(S.rig.purge, 0.1, 1));
      if (rigEls.p3) rigEls.p3.setAttribute('stroke-opacity', S.rig.flood ? 1 : clamp(1 - eps, 0, 1));
      if (rigEls.p4) rigEls.p4.setAttribute('stroke', S.rig.leak ? '#ffb14a' : '#cfe3ff');
      if (rigEls.vane) rigEls.vane.setAttribute('fill', S.rig.vane ? '#ff7a2e' : '#6e747c');
      if (rigEls.blade) rigEls.blade.setAttribute('fill', S.rig.blade ? '#fff1d6' : '#ff4f00');
    } else if (S.scene === 'D') {
      const t = S.tm || { Toil: 406, Tfo: 328 }; if (rigEls.oil) rigEls.oil.setAttribute('stroke', incCSS(clamp(t.Toil + 700, 900, 1700))); if (rigEls.fuel) rigEls.fuel.setAttribute('stroke', t.Tfo > 420 ? '#e5281a' : '#3f9cff');
      if (rigEls.dt) rigEls.dt.textContent = 'oil ' + TU(t.Toil); if (rigEls.df) rigEls.df.textContent = 'fuel ' + TU(t.Tfo);
    } else if (S.scene === 'E') {
      const b = S.bl || { U: 5, trip: false, px: 0.3 }, [X, Y] = rigEls.blF || [x => x, y => y]; let d = `M${X(-4)} ${Y(0)}`;
      for (let i = 1; i <= 60; i++) { const x = i / 60 * 0.5, Re = b.U * x / 1.6e-5, dd = b.trip && x > 0.15 ? 0.37 * x / Math.pow(Re, 0.2) : 5 * x / Math.sqrt(Re); d += ` L${X(-4 + x / 0.5 * 8)} ${Y(Math.min(3.2, dd * 160))}`; }
      if (rigEls.bl) rigEls.bl.setAttribute('d', d + ` L${X(4)} ${Y(0)} Z`); if (rigEls.pr) { const px = X(-4 + b.px / 0.5 * 8); rigEls.pr.setAttribute('x1', px); rigEls.pr.setAttribute('x2', px); }
    } else if (S.scene === 'C') {
      if (built.slice(1, 1 + S.liner.scheme.length) !== S.liner.scheme) { build(); return; }
      const r = PHYS.liner(S.liner.scheme, S.liner.f, { P: S.liner.P, L: S.liner.L });
      (rigEls.wall || []).forEach(w => w.setAttribute('fill', incCSS(r.Tw)));
      if (rigEls.flame) rigEls.flame.setAttribute('opacity', clamp(0.15 + r.eg * 0.6, 0.15, 0.75));
    }
  }
  return {
    activate() { svg = $('#s2d'); build(); },
    setPose(p) { if (!svg) return; const want = S.scene + S.liner.scheme; if (!built.startsWith(want)) build(); if (POSE_HL[p] && !S.highlight) { S.highlight = POSE_HL[p]; paint(); S.highlight = null; } else paint(); },
    frame() { if (!svg) return false; if (keyOf() !== built) build(); else paint(); return false; },
    paint, build, get svg() { return svg; }
  };
})();
on('highlight', hl => { S.highlight = hl && hl.length ? hl : null; R && R.paint && R.paint(); kick(); });
['blade', 'liner', 'rig', 'scene', 'tm', 'bl', 'unit'].forEach(e => on(e, () => { if (R === TWO) { TWO.paint(); } }));
