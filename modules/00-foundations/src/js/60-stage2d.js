/* ================================================================
   60 the 2D stage (§5.7): draw2D(route, state) -> SVG in the safe rectangle.
   Used as the fallback and while props build. Same objects, same state.
   ================================================================ */
const INK = '#f4f1ea', INK2 = '#f4f1eab8', INK3 = '#f4f1ea80', LINE = '#f4f1ea29', COLD = '#3f9cff', WARM = '#ff9a3c', ACC = '#ff4f00', ACCT = '#ff7a3d';
/* engine side elevation in centimetres, axis at y = 0, flow to +x */
const ENG2D = { vb: [-70, -300, 720, 560] };
const HS2D = { f1: [55, -146], f2: [300, -205], f5: [160, -178], f3: [52, -100], f4: [455, 0], f6: [48, 120], f7: [235, 176], f9: [168, 182], f10: [200, -50], f8: [478, 52], f13: [-2, -150], f11: [326, 22], f12: [342, -58] };
const n1 = v => (Math.round(v * 10) / 10).toString();
function engineSVG(o = {}) {
  const k = o.k || 1, fs = 15 * k, part = (p, d, extra = '') => `<path class="pt" data-part="${p}" d="${d}" ${extra}/>`;
  const ghost = o.ghost ? ' opacity=".35"' : '';
  const mir = (pts) => pts.map(([x, y]) => [x, -y]);
  const P = pts => 'M' + pts.map(([x, y]) => n1(x) + ' ' + n1(y)).join('L');
  let s = '';
  /* floor and grid */
  s += `<line x1="-70" y1="240" x2="650" y2="240" stroke="${LINE}" stroke-width="${2 * k}"/>`;
  /* wing stub and pylon */
  s += part('pylon', `M150 -168 L370 -168 L340 -250 L190 -250 Z`, `fill="#2a313c" stroke="${INK3}" stroke-width="${1.5 * k}"${ghost}`);
  s += `<path d="M40 -250 Q260 -292 560 -258 L560 -250 Z" fill="#232933" stroke="${INK3}" stroke-width="${1.5 * k}"${ghost}/>`;
  /* nacelle, upper half outside, lower half sectioned */
  const outer = [[0, -158], [12, -170], [60, -176], [200, -176], [300, -170], [370, -150]], inner = [[0, -152], [30, -156], [150, -156], [300, -150], [370, -142]];
  s += part('nacelle', P(outer) + 'L' + inner.slice().reverse().map(([x, y]) => n1(x) + ' ' + n1(y)).join('L') + 'Z', `fill="#1f252e" stroke="${INK2}" stroke-width="${1.5 * k}"${ghost}`);
  s += part('nacelle', P(mir(outer)) + 'L' + mir(inner).reverse().map(([x, y]) => n1(x) + ' ' + n1(y)).join('L') + 'Z', `fill="#1f252e" stroke="${INK2}" stroke-width="${1.5 * k}"${ghost}`);
  s += part('lip', `M0 -158 Q-8 -155 0 -152 M0 158 Q-8 155 0 152`, `fill="none" stroke="${INK}" stroke-width="${4 * k}"`);
  /* core cowl */
  const core = [[95, -82], [200, -86], [330, -80], [430, -62]];
  s += part('core', P(core) + 'L430 62 L330 80 L200 86 L95 82 Z', `fill="#262c36" stroke="${INK3}" stroke-width="${1.2 * k}"${ghost}`);
  /* compressor rows */
  for (let i = 0; i < 6; i++) { const x = 135 + i * 19, r = 72 - i * 3.5; s += part('compressor', `M${x} ${-r} h9 V${-40} h-9 Z M${x} ${r} h9 V40 h-9 Z`, `fill="#8a909a"${ghost}`); }
  /* combustor */
  s += part('combustor', `M255 -72 h46 v28 h-46 Z M255 72 h46 v-28 h-46 Z`, `fill="${o.glow != null ? rampCSS(.55 + .35 * o.glow) : '#ff9a3c'}" opacity="${o.glow != null ? .45 + .5 * o.glow : .75}"`);
  /* turbine rows and discs */
  for (let i = 0; i < 5; i++) { const x = 312 + i * 18, r = 62 + i * 4; s += part('turbine', `M${x} ${-r} h8 V${-36} h-8 Z M${x} ${r} h8 V36 h-8 Z`, `fill="#9a8c7a"${ghost}`); }
  s += part('disc', `M314 -36 h22 V-8 h-22 Z M314 36 h22 V8 h-22 Z`, `fill="#6e6a66" stroke="${INK3}" stroke-width="${k}"`);
  /* shafts */
  s += part('lpshaft', `M38 -5 H470 V5 H38 Z`, `fill="${o.tintShafts ? COLD : '#5b616b'}"`);
  s += `<path d="M120 -12 H300 V-8 H120 Z M120 12 H300 V8 H120 Z" fill="${o.tintShafts ? WARM : '#4b515b'}"/>`;
  /* nozzle and plug */
  s += part('nozzle', `M430 -62 L500 -50 L500 -44 L430 -54 Z M430 62 L500 50 L500 44 L430 54 Z`, `fill="#3a3f48" stroke="${INK2}" stroke-width="${1.2 * k}"`);
  s += part('nozzle', `M410 -36 Q470 -30 540 0 Q470 30 410 36 Z`, `fill="#2c313a" stroke="${INK3}" stroke-width="${k}"`);
  /* spinner and fan */
  s += part('spinner', `M-8 0 Q4 -40 40 -46 V46 Q4 40 -8 0 Z`, `fill="#2f353f" stroke="${INK2}" stroke-width="${1.2 * k}"`);
  s += part('fan', `M40 -46 L62 -50 L64 -100 L40 -100 Z M40 46 L62 50 L64 100 L40 100 Z`, `fill="#a7adb5"`);
  s += part('fantip', `M40 -100 L64 -100 L66 -150 L42 -150 Z M40 100 L64 100 L66 150 L42 150 Z`, `fill="#c9ced4"`);
  s += part('ogv', `M102 -88 h10 V-150 h-10 Z M102 88 h10 V150 h-10 Z`, `fill="#7a808a"${ghost}`);
  /* FADEC, data plate, fuel pipe */
  s += part('fadec', `M150 176 h36 v14 h-36 Z`, `fill="#3d4450" stroke="${INK2}" stroke-width="${k}"`);
  s += `<rect x="222" y="172" width="26" height="9" fill="#c9ced4" opacity=".8"/>`;
  s += part('pipe', `M300 -250 C300 -200 290 -160 290 -82`, `fill="none" stroke="${o.flowGlow != null ? rampCSS(.3 + .5 * o.flowGlow) : '#6b7480'}" stroke-width="${(o.flowGlow != null ? 4 + 4 * o.flowGlow : 4) * k}"`);
  if (o.tank != null) {
    const lvl = clamp(o.tank, 0, 1);
    s += `<path d="M300 -250 C420 -250 590 -200 590 110" fill="none" stroke="#6b7480" stroke-width="${3 * k}"/>`;
    s += part('tank', `M555 110 h70 v130 h-70 Z`, `fill="#ffffff10" stroke="${INK2}" stroke-width="${1.5 * k}"`);
    s += `<rect x="557" y="${240 - 128 * lvl}" width="66" height="${128 * lvl}" fill="${COLD}" opacity=".55"/>`;
    s += `<text x="590" y="100" text-anchor="middle" style="font-size:${fs}px">fuel tank</text><text x="590" y="${100 - 20 * k}" text-anchor="middle" class="mono" style="font-size:${fs}px">${fmt(22000 * lvl)} kg</text>`;
  }
  return s;
}
/* fit a viewBox into the safe rectangle; returns {k: user units per px} */
function fitBox(vb, sf) { const k = Math.max(vb[2] / sf.w, vb[3] / sf.h); return { k, w: vb[2] / k, h: vb[3] / k }; }
const T = (x, y, t, k, a = 'start', cls = '', col) => `<text x="${n1(x)}" y="${n1(y)}" text-anchor="${a}" class="${cls}" style="font-size:${15 * k}px${col ? ';fill:' + col : ''}">${esc(t)}</text>`;
const ARW = (x0, y0, x1, y1, col, k, w = 3) => { const a = Math.atan2(y1 - y0, x1 - x0), L = Math.min(14 * k, Math.hypot(x1 - x0, y1 - y0) * .6); return `<line x1="${n1(x0)}" y1="${n1(y0)}" x2="${n1(x1 - Math.cos(a) * L * .6)}" y2="${n1(y1 - Math.sin(a) * L * .6)}" stroke="${col}" stroke-width="${w * k}" stroke-linecap="round"/><path d="M${n1(x1)} ${n1(y1)}L${n1(x1 - L * Math.cos(a - .45))} ${n1(y1 - L * Math.sin(a - .45))}L${n1(x1 - L * Math.cos(a + .45))} ${n1(y1 - L * Math.sin(a + .45))}Z" fill="${col}"/>`; };

const D2 = {
  home: (st, k) => ({ vb: ENG2D.vb, svg: engineSVG({ k }) + (st.cap ? T(290, -282, 'The 3.4 m variant under review', k, 'middle', '', INK2) : '') }),
  f1: (st, k) => {
    const x = SIM.f1.get(), p = SIM.f1.params, E = ENGINES[p.eng] || ENGINES.ours, R = E.D / 2, sc = 150 / Math.max(R, .9);
    const rr = p.r * sc, rs = x.rSonic * sc, ang = (st.t || 0) * Math.min(p.rpm / 60, 2) * 2 * PI;
    let s = `<circle cx="0" cy="0" r="${n1(R * sc + 8)}" fill="none" stroke="${INK3}" stroke-width="${2 * k}"/>`;
    for (let i = 0; i < ENG.nFan; i++) { const a = ang + i * 2 * PI / ENG.nFan; const pts = [[45, -6], [R * sc, -10], [R * sc, 10], [45, 6]].map(([u, v]) => [u * Math.cos(a) - v * Math.sin(a), u * Math.sin(a) + v * Math.cos(a)]); s += `<path data-part="${'fantip'}" class="pt" d="M${pts.map(q => n1(q[0]) + ' ' + n1(q[1])).join('L')}Z" fill="${p.rpm / 60 > 2 ? '#a7adb555' : '#a7adb5'}"/>`; }
    if (p.rpm / 60 > 2) s += `<circle r="${n1(R * sc)}" fill="#a7adb522"/>`;
    s += `<circle r="45" fill="#2f353f" stroke="${INK2}" stroke-width="${1.5 * k}"/>`;
    if (rs < R * sc) s += `<circle r="${n1((rs + R * sc) / 2)}" fill="none" stroke="${WARM}" stroke-width="${n1(R * sc - rs)}" opacity=".35"/>` + T(0, -R * sc - 22 * k, 'faster than sound beyond here', k, 'middle', '', WARM);
    s += `<circle r="${n1(rr)}" fill="none" stroke="${ACC}" stroke-width="${2 * k}" stroke-dasharray="${6 * k} ${5 * k}"/>`;
    s += `<line x1="0" y1="0" x2="${n1(rr)}" y2="0" stroke="${INK}" stroke-width="${2 * k}"/>`;
    const L = Math.min(x.v / 450 * 170, 200); s += ARW(rr, 0, rr, -L, ACC, k);
    s += `<path d="M${n1(rr * .4)} 0 A${n1(rr * .4)} ${n1(rr * .4)} 0 0 0 ${n1(rr * .4 * Math.cos(1))} ${n1(-rr * .4 * Math.sin(1))}" fill="none" stroke="${INK2}" stroke-width="${1.5 * k}"/>`;
    s += T(rr + 10 * k, -L / 2, `${fmt(x.v, 1)} m/s`, k, 'start', 'mono', INK) + T(rr * .45 + 6 * k, -rr * .2, '1 rad', k, 'start', '', INK2);
    s += T(0, R * sc + 40 * k, `${fmt(p.rpm)} rpm · ${E.name}`, k, 'middle', 'mono', INK2);
    if (p.rpm / 60 > 2) s += T(0, R * sc + 62 * k, 'shown slowed down', k, 'middle', '', INK3);
    return { vb: [-210, -215, 420, 460], svg: s };
  },
  f2: (st, k) => { const x = SIM.f2.get(); return { vb: ENG2D.vb, svg: engineSVG({ k, tank: 1 - x.usedNow / 22000, flowGlow: x.now / 3 }) + T(300, -265, `flow now ${fmt(x.now, 2)} kg/s`, k, 'middle', 'mono', INK) }; },
  f5: (st, k) => {
    const x = SIM.f5.get(), sc = 1, mA = [150, -168], mB = [400, -168], cg = [250, 0], ty = -48;
    let s = engineSVG({ k, ghost: true });
    const arrowF = (px, py, F, dir, col, lab) => { const L = Math.max(15, Math.abs(F) * sc); const sg = F >= 0 ? 1 : -1; if (dir === 'v') return ARW(px, py, px, py - sg * L, col, k) + T(px + 10 * k, py - sg * L / 2, lab, k, 'start', 'mono', col); return ARW(px, py, px + sg * L, py, col, k) + T(px + sg * L / 2, py - 12 * k, lab, k, 'middle', 'mono', col); };
    s += arrowF(mA[0], mA[1], x.A, 'v', x.A >= 0 ? COLD : WARM, `front ${fmt(x.A, 1)} kN`);
    s += arrowF(mB[0], mB[1], x.B, 'v', COLD, `rear ${fmt(x.B, 1)} kN`);
    s += ARW(cg[0], cg[1], cg[0], cg[1] + WKN, INK, k) + T(cg[0] + 10 * k, cg[1] + 40, `weight ${NUM.W1} kN`, k, 'start', 'mono', INK);
    s += ARW(120, ty, 120 - Math.max(15, x.T), ty, ACC, k) + T(120 - Math.max(15, x.T) / 2 - 10, ty - 14 * k, `thrust ${fmt(x.T, 1)} kN`, k, 'middle', 'mono', ACCT);
    if (Math.abs(x.H) > 0) s += ARW(mA[0], mA[1] - 30, mA[0] + Math.max(15, x.H * .5), mA[1] - 30, INK2, k, 2);
    s += `<line x1="100" y1="${ty}" x2="480" y2="${ty}" stroke="${INK3}" stroke-dasharray="${5 * k} ${5 * k}" stroke-width="${k}"/>`;
    return { vb: [-260, -330, 840, 600], svg: s };
  },
  f3: (st, k) => {
    const x = SIM.f3.get(), sc = .5, a = Math.atan2(x.U, x.c);
    let s = `<line x1="-40" y1="0" x2="330" y2="0" stroke="${LINE}" stroke-width="${2 * k}"/>` + T(330, -10 * k, 'axis', k, 'end', '', INK3);
    s += ARW(0, 0, x.c * sc, 0, COLD, k) + T(x.c * sc / 2, -12 * k, 'air, c', k, 'middle', '', COLD);
    s += ARW(x.c * sc, 0, x.c * sc, x.U * sc, INK, k) + T(x.c * sc + 10 * k, x.U * sc / 2, 'blade, U', k, 'start', '', INK);
    s += ARW(0, 0, x.c * sc, x.U * sc, WARM, k, 3.5) + T(x.c * sc / 2 - 12 * k, x.U * sc / 2 + 10 * k, 'w', k, 'end', '', WARM);
    s += `<path d="M30 0 A30 30 0 0 1 ${n1(30 * Math.cos(a))} ${n1(30 * Math.sin(a))}" fill="none" stroke="${INK2}" stroke-width="${1.5 * k}"/>` + T(40, 30, `β ${fmt(x.beta, 1)}°`, k, 'start', 'mono', INK);
    const { up, lo } = secPts(.06); const foil = (cx, cy, rot, col, op) => `<path d="M${up.concat(lo.slice().reverse()).map(([u, v]) => { const X = (u - .5) * 120, Y = -v * 120; return n1(cx + X * Math.cos(rot) - Y * Math.sin(rot)) + ' ' + n1(cy + X * Math.sin(rot) + Y * Math.cos(rot)); }).join('L')}Z" fill="${col}" opacity="${op}"/>`;
    s += foil(220, 120, a, '#c9ced4', .9) + T(220, 205, 'the blade section, lined up with w', k, 'middle', '', INK2);
    s += foil(220, 120, Math.atan2(tri(ENG.rHub, SIM.f3.params.rpm, x.c).U, x.c), '#c9ced4', .25);
    s += T(0, 250, `twist from hub to tip: ${fmt(x.tip.beta - x.hub.beta, 1)}°`, k, 'start', 'mono', INK2);
    return { vb: [-60, -40, 400, 310], svg: s };
  },
  f4: (st, k) => { const x = SIM.f4.get(); const g = clamp((x.N - 25) / 75, 0, 1); let s = engineSVG({ k, glow: g, tintShafts: true, ghost: true }); s += `<rect x="40" y="215" width="400" height="12" rx="6" fill="${LINE}"/><rect x="40" y="215" width="${4 * x.N}" height="12" rx="6" fill="${INK}"/>` + T(40, 205, `fan speed ${fmt(x.N, 1)}%`, k, 'start', 'mono', INK) + `<rect x="40" y="250" width="400" height="12" rx="6" fill="${LINE}"/><rect x="40" y="250" width="${4 * x.thrust}" height="12" rx="6" fill="${WARM}"/>` + T(40, 285, `thrust ${fmt(x.thrust, 1)}%`, k, 'start', 'mono', WARM); return { vb: [-70, -300, 720, 600], svg: s }; },
  f6: (st, k) => {
    const x = SIM.f6.get(), p = SIM.f6.params, amp = Math.min(2 * x.M, 250), cap = 2 * x.M > 250, ph = (st.t || 0) * 2 * PI * Math.min(3, .8 + p.r * 1.5);
    const tip = amp / 250 * 120 * Math.sin(ph);
    let s = `<rect x="-40" y="-60" width="40" height="120" fill="#3d4450" stroke="${INK2}" stroke-width="${1.5 * k}"/>` + T(-20, 82, 'clamped root', k, 'middle', '', INK3);
    let d = 'M0 -6'; for (let i = 0; i <= 30; i++) { const u = i / 30, y = tip * (u * u * (3 - u) / 2); d += `L${n1(u * 360)} ${n1(y - 6)}`; } for (let i = 30; i >= 0; i--) { const u = i / 30, y = tip * (u * u * (3 - u) / 2); d += `L${n1(u * 360)} ${n1(y + 6)}`; }
    s += `<path d="${d}Z" fill="#c9ced4" data-part="fan" class="pt"/>`;
    for (let i = 0; i < 4; i++) { const r = ((st.t || 0) * 60 + i * 50) % 200; s += `<circle cx="180" cy="-170" r="${n1(r)}" fill="none" stroke="${INK3}" stroke-width="${k}" opacity="${n1(1 - r / 200)}"/>`; }
    s += T(360, -150, `tip travel ${fmt(Math.min(2 * x.M, 250), 0)} mm`, k, 'end', 'mono', INK) + T(360, -128, 'shown slowed down', k, 'end', '', INK3);
    if (cap) s += T(180, 160, 'it would have broken', k, 'middle', '', ACCT);
    return { vb: [-60, -200, 440, 400], svg: s };
  },
  f7: (st, k) => {
    const x = SIM.f7.get(), p = SIM.f7.params; let s = '';
    x.lives.forEach((l, i) => { const cx = (i % 10) * 60, cy = Math.floor(i / 10) * 44, dead = l <= p.age; s += `<g opacity="${dead ? .55 : 1}"><rect x="${cx}" y="${cy}" width="44" height="22" rx="11" fill="${dead ? WARM : '#a7adb5'}"/><circle cx="${cx + 6}" cy="${cy + 11}" r="9" fill="${dead ? '#7a3f10' : '#5b616b'}"/></g>`; });
    s += T(0, 470, `${x.failed} of 100 failed by ${fmt(p.age)} flights`, k, 'start', 'mono', INK);
    return { vb: [-20, -20, 640, 510], svg: s };
  },
  f9: (st, k) => {
    const p = SIM.f9.params, x = SIM.f9.get(); const H = 420, Y = h => H - h / 15000 * H;
    let s = `<line x1="0" y1="0" x2="0" y2="${H}" stroke="${INK3}" stroke-width="${2 * k}"/>`;
    const r = rng(11); for (let i = 0; i < 300; i++) { const u = r(); const h = -Math.log(1 - u * (1 - Math.exp(-15000 / 7000))) * 7000; s += `<circle cx="${n1(20 + r() * 200)}" cy="${n1(Y(h))}" r="${1.8 * k}" fill="${COLD}" opacity=".6"/>`; }
    [0, 5000, 10000, 15000].forEach(h => { s += `<line x1="-8" x2="0" y1="${Y(h)}" y2="${Y(h)}" stroke="${INK3}"/>` + T(-12 * k, Y(h) + 5 * k, fmt(h / 1000) + ' km', k, 'end', 'mono', INK2); });
    const hy = Y(clamp(p.h, 0, 15000)); s += `<rect x="240" y="${hy - 10}" width="60" height="20" rx="10" fill="#c9ced4"/><circle cx="244" cy="${hy}" r="10" fill="#5b616b"/>`;
    s += T(310, hy - 18 * k, `${fmt(p.h)} m`, k, 'start', 'mono', INK) + T(310, hy + 4 * k, `${fmt(x.T - 273.15, 1)} °C · ρ ${fmt(x.rho, 3)}`, k, 'start', 'mono', INK2) + T(310, hy + 26 * k, `tip Mach ${fmt(x.tipMach, 2)}`, k, 'start', 'mono', WARM);
    return { vb: [-90, -20, 560, 470], svg: s };
  },
  f10: (st, k) => {
    const p = SIM.f10.params, x = SIM.f10.get(), ex = p.explode * 80, gap = x.gap, grow = clamp(1.25 - gap, -2, 3) * 6;
    let s = T(0, -150, 'FRONT', k, 'start', '', INK2) + T(260, -150, 'SIDE', k, 'start', '', INK2);
    s += `<path d="M-60 120 V40 H60 V120" fill="none" stroke="${INK2}" stroke-width="${1.5 * k}"/><path class="pt" data-part="compressor" d="M-7 ${40 - ex} L-4 ${-110 - ex - grow} H4 L7 ${40 - ex} Z" fill="#c9ced4"/>`;
    s += `<line x1="-80" x2="80" y1="${-116}" y2="${-116}" stroke="${gap <= 0 ? ACC : INK}" stroke-width="${2.5 * k}"/>` + T(84, -112, gap <= 0 ? 'RUB' : `gap ${fmt(gap, 2)} mm`, k, 'start', 'mono', gap <= 0 ? ACCT : INK);
    const sy = 40 - 150 * p.slice; s += `<line x1="-30" x2="30" y1="${sy}" y2="${sy}" stroke="${ACC}" stroke-width="${2 * k}" stroke-dasharray="${4 * k} ${3 * k}"/>`;
    s += `<path d="M240 120 V40 H340 V120" fill="none" stroke="${INK2}" stroke-width="${1.5 * k}"/><path d="M${270 + ex} 40 L${282 + ex} -110 H${300 + ex} L${310 + ex} 40 Z" fill="#c9ced4"/>`;
    const { up, lo } = secPts(x.tmax / x.chord); const a = -x.stagger * DEG * .55;
    s += T(500, -150, 'SECTION', k, 'start', '', INK2) + `<path d="M${up.concat(lo.slice().reverse()).map(([u, v]) => { const X = (u - .5) * 150, Y = -v * 150; return n1(540 + X * Math.cos(a) - Y * Math.sin(a)) + ' ' + n1(-20 + X * Math.sin(a) + Y * Math.cos(a)); }).join('L')}Z" fill="${INK3}" stroke="${INK}" stroke-width="${1.5 * k}"/>` + T(540, 60, `t ${fmt(x.tmax, 1)} mm`, k, 'middle', 'mono', INK);
    return { vb: [-110, -180, 760, 320], svg: s };
  },
  f8: (st, k) => {
    const x = SIM.f8.get(), p = SIM.f8.params, M = x.cur; const A = xx => 1 + 1.4 * Math.pow(xx - 1, 2) * (xx > 1 ? 1 : 2.2);
    let s = ''; const N = 60, sc = 40;
    for (let i = 0; i < N; i++) { const x0 = i / N * 3, x1 = (i + 1) / N * 3; const Mloc = x0 < 1 ? clamp(M > 0 ? M : .05, 0, 1) * (.4 + .6 * x0) : clamp(M > 0 ? M : .05, 0, 4) * (x0 - 1) / 2 + 1 * (1 - (x0 - 1) / 2) * (M > 1 ? 1 : M); s += `<path d="M${n1(x0 * 180)} ${n1(-A(x0) * sc)}L${n1(x1 * 180)} ${n1(-A(x1) * sc)}L${n1(x1 * 180)} 0L${n1(x0 * 180)} 0Z" fill="${rampCSS(clamp(.1 + .25 * (isFinite(Mloc) ? Mloc : 0), 0, 1))}" opacity=".85"/>`; }
    s += `<path d="M0 ${-A(0) * sc}${Array.from({ length: 61 }, (_, i) => `L${n1(i / 60 * 540)} ${n1(-A(i / 20) * sc)}`).join('')}" fill="none" stroke="${INK}" stroke-width="${2 * k}"/>`;
    const xs = M > 1 ? 1 + Math.sqrt(Math.max(0, p.target - 1) / 1.4) : 1 - Math.sqrt(Math.max(0, p.target - 1) / (1.4 * 2.2));
    s += `<line x1="${n1(xs * 180)}" x2="${n1(xs * 180)}" y1="0" y2="${n1(-A(xs) * sc)}" stroke="${ACC}" stroke-width="${3 * k}"/>` + T(xs * 180, 26 * k, `guess Mach ${isFinite(M) && M > 0 ? fmt(M, 4) : '–'}`, k, 'middle', 'mono', ACCT);
    s += T(180, -A(1) * sc - 10 * k, 'throat', k, 'middle', '', INK2);
    return { vb: [-20, -230, 580, 290], svg: s };
  },
  f13: (st, k) => {
    if (!D2._img) { try { D2._img = landImage(160, 120).toDataURL(); } catch (e) { D2._img = ''; } }
    const p = SIM.f13.params, X = x => x * 400, Y = y => 300 - y * 300;
    let s = `<image href="${D2._img}" x="0" y="0" width="400" height="300" preserveAspectRatio="none" opacity="${st.fog ? .15 : .9}"/>`;
    if (p.wall) s += `<rect x="${X(.7)}" y="0" width="${X(.3)}" height="300" fill="#0c0f1499"/><line x1="${X(.7)}" x2="${X(.7)}" y1="0" y2="300" stroke="${ACC}" stroke-width="${2 * k}"/>`;
    const tl = (st.fog || S.beat === 0 ? p.seen : p.trail) || []; if (tl.length > 1 && (S.beat === 0 || p.tmode !== 'swarm')) s += `<polyline points="${tl.map(q => n1(X(q[0])) + ',' + n1(Y(q[1]))).join(' ')}" fill="none" stroke="${INK}" stroke-width="${1.5 * k}"/>`; else if (S.beat && p.tmode === 'swarm') s += tl.map(q => `<circle cx="${n1(X(q[0]))}" cy="${n1(Y(q[1]))}" r="${3 * k}" fill="${INK}"/>`).join('');
    s += `<circle cx="${n1(X(p.x))}" cy="${n1(Y(p.y))}" r="${7 * k}" fill="${ACC}"/>` + T(0, 330, `D ${fmt(TD(p.x), 2)} m · OPR ${fmt(20 + 50 * p.y, 1)} · index ${fmt(land(p.x, p.y), 2)}`, k, 'start', 'mono', INK);
    const D = TD(p.x); s += `<g transform="translate(460 120)"><ellipse cx="0" cy="0" rx="${n1(14 * D)}" ry="${n1(14 * D)}" fill="none" stroke="${INK2}" stroke-width="${2 * k}"/><circle r="12" fill="#5b616b"/></g>` + T(460, 200, 'fan grows with D', k, 'middle', '', INK2);
    return { vb: [-10, -10, 560, 360], svg: s };
  },
  f11: (st, k) => {
    const p = SIM.f11.params, x = SIM.f11.get(), a = -p.th * DEG, c = Math.cos(a), s0 = Math.sin(a), h = 80;
    const R = (u, v) => [u * c - v * s0, u * s0 + v * c];
    const sq = [[-h, -h], [h, -h], [h, h], [-h, h]].map(q => R(q[0], q[1]));
    let s = `<path class="pt" data-part="disc" d="M${sq.map(q => n1(q[0]) + ' ' + n1(q[1])).join('L')}Z" fill="#a7adb533" stroke="${INK}" stroke-width="${2 * k}"/>`;
    const sc = .32, nArrow = (u, v, sig) => { const L = Math.max(10, Math.abs(sig) * sc), out = sig >= 0; const [x0, y0] = R(u * h, v * h), [x1, y1] = R(u * (h + L), v * (h + L)); return out ? ARW(x0, y0, x1, y1, WARM, k) : ARW(x1, y1, x0, y0, COLD, k); };
    s += nArrow(1, 0, x.sxp) + nArrow(-1, 0, x.sxp) + nArrow(0, -1, x.syp) + nArrow(0, 1, x.syp);
    const L = x.txy * sc; if (Math.abs(L) > 2) { const sh = (u0, v0, u1, v1) => { const [x0, y0] = R(u0, v0), [x1, y1] = R(u1, v1); return ARW(x0, y0, x1, y1, INK, k, 2.5); }; s += sh(h + 10, L / 2, h + 10, -L / 2) + sh(-h - 10, -L / 2, -h - 10, L / 2) + sh(-L / 2, -h - 10, L / 2, -h - 10) + sh(L / 2, h + 10, -L / 2, h + 10); }
    s += T(0, 260, `θ ${fmt(p.th, 1)}° · normal ${fmt(x.sxp, 1)} · shear ${fmt(x.txy, 1)} MPa`, k, 'middle', 'mono', INK);
    return { vb: [-280, -270, 560, 560], svg: s };
  },
  f12: (st, k) => {
    const x = SIM.f12.get(), p = SIM.f12.params, [Ts, dT] = SHAPE_T[p.shape] || SHAPE_T.hotfaces;
    let stops = ''; for (let i = 0; i <= 20; i++) { const u = i / 20, T2 = Ts + dT * x.prof(u); stops += `<stop offset="${u}" stop-color="${rampCSS(tOfT(T2))}"/>`; }
    let s = `<defs><linearGradient id="wg">${stops}</linearGradient></defs><rect x="0" y="0" width="480" height="160" fill="url(#wg)" class="pt" data-part="turbine"/>`;
    s += `<line x1="0" x2="480" y1="80" y2="80" stroke="${INK}" stroke-dasharray="${4 * k} ${4 * k}" stroke-width="${k}"/>` + T(0, -14 * k, 'hot face', k, 'start', '', INK2) + T(480, -14 * k, 'hot face', k, 'end', '', INK2);
    s += T(240, 200, `${fmtS(p.L, 2)} mm wall · centre ${fmt(Ts + dT * x.centre)} °C · ${fmtS(x.time, 3)} s`, k, 'middle', 'mono', INK);
    return { vb: [-20, -50, 520, 270], svg: s };
  }
};
D2.capstone = (st, k) => D2.home(Object.assign({}, st, { cap: 1 }), k); D2.lab = D2.home;
function draw2D(route, st) {
  const sf = LAY.safe, f = D2[route] || D2.home;
  const probe = f(st || {}, 1), fb = fitBox(probe.vb, sf), out = f(st || {}, fb.k);
  return { vb: out.vb, k: fb.k, svg: out.svg, box: { x: sf.x + (sf.w - fb.w) / 2, y: sf.y + (sf.h - fb.h) / 2, w: fb.w, h: fb.h } };
}
