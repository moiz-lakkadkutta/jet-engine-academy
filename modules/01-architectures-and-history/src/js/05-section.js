/* ================================================================
   05 the 2D section: fallback view, silhouettes, swap drawings.
   Reads the same lerped profile P as the 3D engine.
   ================================================================ */
const SVGNS = 'http://www.w3.org/2000/svg';
const f3 = v => (Math.round(v * 1000) / 1000);
const ENAMEL = { cold: '#3c6ea8', amber: '#c9963a', red: '#c4472b', liner: '#6a3a26' };
function loopPath(m, mirror) {
  let d = '';
  for (let i = 0; i < m; i++) { const x = LOOP[2 * i], r = LOOP[2 * i + 1] * (mirror ? 1 : -1); d += (i ? 'L' : 'M') + f3(x) + ',' + f3(r); }
  return d + 'Z';
}
function linePath(pts, mirror, close) { return pts.map((p, i) => (i ? 'L' : 'M') + f3(p[0]) + ',' + f3(p[1] * (mirror ? 1 : -1))).join('') + (close ? 'Z' : ''); }
function annulus(fIn, fOut, x0, x1, n) {
  const up = [], lo = [];
  for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); up.push([x, fOut(x)]); lo.push([x, fIn(x)]); }
  return up.concat(lo.reverse());
}
/* the whole section as SVG markup; o: {s, mach, reheat, heat, mini, exploded, sel} */
function sectionSVG(o) {
  const s = clamp(o.s, 0, 8), M = o.mach || 0;
  profileAt(s);
  const perf = o.mini ? null : perfAt(s, M, { reheat: o.reheat, load: o.load });
  const thrust = perf && (perf.Fs > 0 || s < .5);
  const out = [];
  const ex = o.exploded ? explodeOffsets(s) : null;
  const gx = g => ex ? (ex[g] || 0) : 0;
  const both = (d, attrs, g) => { const t = gx(g) ? ` transform="translate(${f3(gx(g))},0)"` : ''; out.push(`<path d="${d[0]}" ${attrs}${t}/><path d="${d[1]}" ${attrs}${t}/>`); };
  const co = P.L.coreOuter, cx0 = co[0][0], cx1 = co[co.length - 1][0];
  const rh = o.reheat && ab5(s) > .5 ? 1 : 0;
  if (!o.mini) {
    /* gas: core annulus coloured by temperature */
    const C = coreTemps(perf, s);
    const stops = [];
    for (let i = 0; i <= 10; i++) { const x = lerp(cx0, cx1, i / 10); stops.push(`<stop offset="${f3(i / 10)}" stop-color="${rampCSS(tOfT(tempCore(x, s, C)))}"/>`); }
    out.push(`<defs><linearGradient id="gCoreG" gradientUnits="userSpaceOnUse" x1="${f3(cx0)}" y1="0" x2="${f3(cx1)}" y2="0">${stops.join('')}</linearGradient>
      <linearGradient id="gPl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${rampCSS(tOfT(rh ? 2000 : (perf ? perf.Tjet - 273 : 300)))}" stop-opacity=".55"/><stop offset="1" stop-color="${rampCSS(tOfT(perf ? perf.Tjet - 273 : 300))}" stop-opacity="0"/></linearGradient></defs>`);
    const core = annulus(x => innerAt(x), x => radiusAt('coreOuter', x), cx0, cx1, 60);
    both([linePath(core, false, true), linePath(core, true, true)], `fill="url(#gCoreG)" opacity="${o.heat ? .8 : .42}"`);
    if (s >= 2.4 && s <= 5.75) {
      const fc = P.L.fanCaseIn, ccx0 = P.L.coreCowlOut[0][0];
      const by = annulus(x => x < ccx0 ? radiusAt('fanHub', Math.min(x, P.L.fanHub[1][0])) : radiusAt('coreCowlOut', x), x => radiusAt('fanCaseIn', x), fc[0][0], fc[fc.length - 1][0], 40);
      both([linePath(by, false, true), linePath(by, true, true)], `fill="${rampCSS(.02)}" opacity="${.3 * nacelleFade(s)}"`);
    }
    /* plume */
    if (thrust && !o.swap) {
      const len = (s < .5 ? .6 : .6 + 2.6 * clamp((perf.Vj || 0) / 1100, 0, 1.4)) * (rh ? 2.2 : 1);
      const xE = rh || ab5(s) > .5 ? 6.85 : cx1, rE = ab5(s) > .5 ? lerp(.8, 1.1, rh) : co[co.length - 1][1];
      out.push(`<path class="plume" d="M${f3(xE)},${f3(-rE)}L${f3(xE + len)},${f3(-rE * 1.4)}L${f3(xE + len)},${f3(rE * 1.4)}L${f3(xE)},${f3(rE)}Z" fill="url(#gPl)"/>`);
    }
  }
  /* shells */
  const list = SHELLS.concat(XSHELLS);
  list.forEach(sh => {
    const p = sh.pres(s); if (p < .35) return;
    const m = fillLoop(sh, s);
    const fill = o.mini ? 'none' : (o.heat ? rampCSS(tOfT(sh.heat || 300)) : (ENAMEL[sh.cut] || (MP[sh.a] || MP.steel)[0]));
    const stroke = o.mini ? 'currentColor' : 'rgba(244,241,234,.55)';
    if (o.mini && (sh.type === 'rect' || /Drum|Nose|liner|hub|Shaft|Flange|gear|abLiner/i.test(sh.id))) return;
    both([loopPath(m, false), loopPath(m, true)], `fill="${fill}" stroke="${stroke}" stroke-width="${o.mini ? 1.2 : .8}" vector-effect="non-scaling-stroke" stroke-linejoin="round" opacity="${o.mini ? 1 : f3(.5 + .5 * p)}"`, sh.grp);
  });
  /* rows as quads (countable stages) */
  if (!o.mini) {
    ROWS.forEach(r => {
      const p = presRow(RP[r.pres], s); if (p < .1) return;
      const q = rowRadii(r, s); const x = q.x != null ? q.x : r.x; if (!(q.tip > q.hub)) return;
      const c = r.chord * p / 2, h0 = q.hub, h1 = q.hub + (q.tip - q.hub) * p;
      const fill = r.rotor ? (o.heat ? rampCSS(tOfT(r.hot ? 1200 : r.grp === 'gLPT' ? 800 : 350)) : '#9aa1a9') : '#6c737b';
      const d = sg => `M${f3(x - c)},${f3(sg * h0)}L${f3(x + c)},${f3(sg * h0)}L${f3(x + c * .8)},${f3(sg * h1)}L${f3(x - c * .8)},${f3(sg * h1)}Z`;
      both([d(-1), d(1)], `fill="${fill}" stroke="rgba(12,15,20,.6)" stroke-width=".5" vector-effect="non-scaling-stroke"`, r.grp);
    });
  }
  /* hero propulsor silhouette */
  {
    const H = heroAt(s, M);
    if (H.scale > .02) {
      const tip = H.hub + (H.tip - H.hub) * H.scale, ch = H.chord.map(c => c * Math.cos(H.stag[1] * DEG) * H.scale + .03), sw = H.sweep * H.scale;
      const d = sg => `M${f3(H.x - ch[0] / 2)},${f3(sg * H.hub)}L${f3(H.x + ch[0] / 2)},${f3(sg * H.hub)}L${f3(H.x + ch[1] / 2)},${f3(sg * (H.hub + tip) / 2)}L${f3(H.x + sw + ch[2] / 2)},${f3(sg * tip)}L${f3(H.x + sw - ch[2] / 2)},${f3(sg * tip)}L${f3(H.x - ch[1] / 2)},${f3(sg * (H.hub + tip) / 2)}Z`;
      both([d(-1), d(1)], o.mini ? 'fill="none" stroke="currentColor" stroke-width="1.2" vector-effect="non-scaling-stroke"' : `fill="${H.comp > .5 ? '#2a2e34' : '#b9c0c8'}" stroke="rgba(244,241,234,.6)" stroke-width=".8" vector-effect="non-scaling-stroke"`, 'gFan');
      if (presRow(RP.ofv, s) > .3) both([`M-2.63,-1.14L-2.27,-1.14L-2.34,-3.05L-2.56,-3.05Z`, `M-2.63,1.14L-2.27,1.14L-2.34,3.05L-2.56,3.05Z`], o.mini ? 'fill="none" stroke="currentColor" stroke-width="1" vector-effect="non-scaling-stroke"' : 'fill="#3a3f46" stroke="rgba(244,241,234,.4)" stroke-width=".6" vector-effect="non-scaling-stroke"', 'gFan');
    }
  }
  if (!o.mini) {
    /* gearbox glyph */
    const g = gearAt(s);
    if (g.pres > .3) { const xc = (g.x0 + g.x1) / 2, sc = g.scale; out.push(`<g transform="translate(${f3(xc + gx('gGear'))},0)" fill="none" stroke="#e9e6df" stroke-width="1" vector-effect="non-scaling-stroke"><circle r="${f3(.13 * sc)}"/><circle cy="${f3(-.265 * sc)}" r="${f3(.12 * sc)}"/><circle cy="${f3(.265 * sc)}" r="${f3(.12 * sc)}"/><circle r="${f3(.42 * sc)}"/></g>`); }
    /* afterburner gutters */
    if (ab5(s) > .5) [.5, .88].forEach(r => [-1, 1].forEach(sg => out.push(`<path d="M${f3(3.99 + gx('gAB'))},${f3(sg * (r - .03))}L${f3(3.93 + gx('gAB'))},${f3(sg * r)}L${f3(3.99 + gx('gAB'))},${f3(sg * (r + .03))}" fill="none" stroke="${rh ? '#ffd2a0' : '#9aa1a9'}" stroke-width="1.5" vector-effect="non-scaling-stroke"/>`)));
    if (rh && ab5(s) > .5) out.push(`<path d="M4,-.95L6.6,-.75L6.6,.75L4,.95Z" fill="${rampCSS(.9)}" opacity=".35"/>`);
    /* ram: shock */
    if (s > 6.6 && M >= 1.1) { const tipX = P.L.spinner[0][0], lipX = P.L.lip[0][0]; const th = Math.asin(1 / M) + lerp(10.1, 6.1, clamp(s - 7, 0, 1)) * DEG, L = lipX + .3 - tipX; [-1, 1].forEach(sg => out.push(`<path d="M${f3(tipX)},0L${f3(tipX + L)},${f3(sg * L * Math.tan(th))}" stroke="#8fd0ff" stroke-width="1.5" vector-effect="non-scaling-stroke" opacity=".8"/>`));
      const SLy = shockLayout(s, M); if (SLy) SLy.legs.forEach(q => [-1, 1].forEach(sg => out.push(`<path d="M${f3(q[0])},${f3(sg * q[1])}L${f3(q[2])},${f3(sg * q[3])}" stroke="${q[5] === 'n' ? '#e6f3ff' : '#8fd0ff'}" stroke-width="${q[5] === 'n' ? 2 : 1.2}" vector-effect="non-scaling-stroke" opacity="${f3(.4 + .5 * q[4])}"/>`))); }
    /* ram: fuel spray bars and V-gutters; scram: injector marks on the struts */
    if (s > 6.6 && s < 7.5) [-1, 1].forEach(sg => { out.push(`<path d="M.52,${f3(sg * .14)}L.52,${f3(sg * .98)}" stroke="#9aa1a9" stroke-width="1.2" vector-effect="non-scaling-stroke"/>`); [.36, .74].forEach(r => out.push(`<path d="M1.34,${f3(sg * (r - .05))}L1.24,${f3(sg * r)}L1.34,${f3(sg * (r + .05))}" fill="none" stroke="${thrust ? '#ffd2a0' : '#9aa1a9'}" stroke-width="1.5" vector-effect="non-scaling-stroke"/>`)); });
    if (s >= 7.5 && thrust) { const xj = lerp(-2.70, -0.60, clamp(s - 7, 0, 1)) + .2; [-1, 1].forEach(sg => [.25, .5, .75].forEach(fj => { const r = lerp(innerAt(xj), radiusAt('coreOuter', xj), fj); out.push(`<path d="M${f3(xj)},${f3(sg * r)}L${f3(xj + .22)},${f3(sg * r)}" stroke="#ffb070" stroke-width="2" vector-effect="non-scaling-stroke"/>`); })); }
    if (s > 6.6 && thrust) out.push(`<path d="M${s < 7.5 ? 1.32 : -.6},-.55L2.7,-.8L2.7,.8L${s < 7.5 ? 1.32 : -.6},.55Z" fill="${rampCSS(.95)}" opacity=".35"/>`);
    /* loads */
    if (s < .5 && o.load && o.load !== 'none') {
      const dx = gx('gLoad'), t = x => f3(x + dx);
      if (o.load === 'rotor') out.push(`<g fill="none" stroke="#c9ced4" stroke-width="1.2" vector-effect="non-scaling-stroke"><rect x="${t(-5.35)}" y="-.35" width=".7" height=".7" fill="#2b3036"/><path d="M${t(-5)},-.35L${t(-5)},-1.72M${t(-8.2)},-1.78L${t(-1.8)},-1.66"/></g>`);
      if (o.load === 'generator') out.push(`<g stroke="#c9ced4" stroke-width="1.2" vector-effect="non-scaling-stroke"><rect x="${t(-6.1)}" y="-.6" width="1.4" height="1.2" rx=".12" fill="#2b3036"/><text x="${t(-5.4)}" y=".16" font-size=".45" text-anchor="middle" fill="#f4f1ea" stroke="none" font-family="Inter Tight">G</text></g>`);
      if (o.load === 'ship') out.push(`<g fill="#2b3036" stroke="#c9ced4" stroke-width="1.2" vector-effect="non-scaling-stroke"><rect x="${t(-5.6)}" y="-.4" width="1" height=".8"/><path d="M${t(-5.6)},0L${t(-6.6)},0" fill="none"/><path d="M${t(-6.6)},0L${t(-6.4)},-.9L${t(-6.8)},-.9Z M${t(-6.6)},0L${t(-6.4)},.9L${t(-6.8)},.9Z" fill="#c9a36a"/></g>`);
    }
    /* flow dashes */
    if (thrust && !(s > 6.5 && M < .05)) {
      const vj = perf ? perf.Vj : 300, dur = f3(clamp(2.6 - 2 * clamp(vj / 1100, 0, 1), .5, 2.6));
      const mid = []; for (let i = 0; i <= 30; i++) { const x = lerp(cx0, cx1, i / 30); mid.push([x, (innerAt(x) + radiusAt('coreOuter', x)) / 2]); }
      mid.push([cx1 + 2.2, mid[mid.length - 1][1] * .9]);
      out.push(`<path class="flow" style="animation-duration:${dur}s" d="${linePath(mid, false)}" fill="none" stroke="${rampCSS(.6)}" stroke-width="1.4" vector-effect="non-scaling-stroke"/>`);
      if (s >= 2.4 && s <= 5.75) { const fc = P.L.fanCaseIn, by = []; for (let i = 0; i <= 20; i++) { const x = lerp(fc[0][0] - 1, fc[fc.length - 1][0] + 1.5, i / 20); const xa = clamp(x, fc[0][0], fc[fc.length - 1][0]); by.push([x, (radiusAt('coreCowlOut', Math.max(xa, P.L.coreCowlOut[0][0])) + radiusAt('fanCaseIn', xa)) / 2]); } out.push(`<path class="flow" style="animation-duration:${f3(dur * 1.5)}s" d="${linePath(by, false)}" fill="none" stroke="${rampCSS(.04)}" stroke-width="1.4" vector-effect="non-scaling-stroke"/>`); }
      if (s < 2.4) { const H = heroAt(s, M); const y = (H.hub + H.tip * H.scale) / 2; out.push(`<path class="flow" style="animation-duration:3.2s" d="M${f3(H.x - 2)},${f3(-y)}L${f3(H.x)},${f3(-y)}L${f3(H.x + 3)},${f3(-y * .88)}" fill="none" stroke="${rampCSS(.04)}" stroke-width="1.4" vector-effect="non-scaling-stroke"/>`); }
    }
  }
  profileAt(S ? S.s : s);
  return out.join('');
}
/* view boxes (§5.14) */
function secBox(st) {
  const s = st.s, b = boundsAt(s, { load: s < .5 ? st.load : null, long: (st.reheat || (st.lesson != null && PATH[st.lesson] === 'a12')) && ab5(s) > .5 });
  let x0 = b.xmin, x1 = b.xmax, R = Math.max(b.R, 1.2);
  const pose = st.pose || 'whole';
  const BX = { intake: [-4.2, -2.4], nozzle: [2.2, 4.0], compressor: [-3.2, .1], combustor: [-.5, 1.4], turbine: [.7, 3.1], gear: [-3.6, -2.6], spike: [-5.6, -2.6], load: [-7.2, -2.6], reheat: [3.0, 7.4] };
  if (BX[pose]) { [x0, x1] = BX[pose]; R = Math.min(R, (x1 - x0) * .45 + .4); }
  if (st.exploded) { x0 -= 3.2; x1 += 4.5; }
  const pad = .08, w = (x1 - x0) * (1 + 2 * pad);
  if (pose === 'section') return [x0 - (x1 - x0) * pad, -R * 1.15, w, R * 1.35];
  return [x0 - (x1 - x0) * pad, -R * 1.15, w, R * 2.3];
}
function drawSection(svg, st) {
  if (!svg) return;
  const vb = secBox(st);
  svg.setAttribute('viewBox', vb.map(f3).join(' '));
  svg.innerHTML = st.swap === 'whittle' ? whittleSVG() : st.swap === 'pulsejet' ? pulseSVG() : sectionSVG(st);
}
function silhouetteSVG(s, w, h) {
  const b = boundsAt(s, {}); const R = Math.max(b.R, 1.1);
  const vb = [b.xmin - .3, -R * 1.1, b.xmax - b.xmin + .6, R * 2.2];
  return `<svg class="sil" viewBox="${vb.map(f3).join(' ')}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${sectionSVG({ s, mini: 1 })}</svg>`;
}
/* the Whittle W.1 and the pulse jet in section */
function whittleSVG() {
  const st = 'stroke="rgba(244,241,234,.6)" stroke-width=".8" vector-effect="non-scaling-stroke"';
  const sides = sg => `<path d="M-1.05,${-sg * 0.02}L-1.05,${-sg * .45}L-.9,${-sg * 1.55}L-.3,${-sg * 1.55}L-.15,${-sg * .45}L-.15,${-sg * .02}Z" fill="#dfe3e8" ${st}/>
    <path d="M-1.3,${-sg * 1.55}C-1.3,${-sg * 2.3} .1,${-sg * 2.3} .1,${-sg * 1.55}" fill="none" stroke="#3c6ea8" stroke-width="3" vector-effect="non-scaling-stroke"/>
    <rect x="-.15" y="${sg < 0 ? 1.6 : -2.37}" width="2.65" height=".77" rx=".38" fill="#c4472b" ${st}/>
    <rect x=".05" y="${sg < 0 ? 1.74 : -2.24}" width="2.2" height=".5" rx=".25" fill="#6a3a26" ${st}/>
    <path d="M2.4,${-sg * 1.95}C2.9,${-sg * 1.95} 2.9,${-sg * 1.3} 2.4,${-sg * 1.3}L1.2,${-sg * 1.1}L1.2,${-sg * .8}" fill="none" stroke="${rampCSS(.8)}" stroke-width="1.5" stroke-dasharray="4 4" vector-effect="non-scaling-stroke" class="flow"/>
    <rect x="1.05" y="${sg < 0 ? .1 : -1.06}" width=".2" height=".96" fill="#6e6a66" ${st}/>
    <path d="M1.3,${-sg * 1.06}L4.2,${-sg * .8}L4.2,${-sg * .85}L1.3,${-sg * 1.1}Z" fill="#8a6a4c" ${st}/>`;
  return `<g>${sides(1)}${sides(-1)}<path d="M1.3,-.65L2.4,0L1.3,.65Z" fill="#6e6a66" ${st}/><rect x="-1.6" y="-.1" width="3" height=".2" fill="#7c838b"/><text x="1.4" y="-2.7" font-size=".32" fill="#f4f1ea" font-family="Inter Tight" text-anchor="middle">after the Whittle W.1</text></g>`;
}
function pulseSVG() {
  const st = 'stroke="rgba(244,241,234,.6)" stroke-width=".8" vector-effect="non-scaling-stroke"';
  const t = sg => `<path d="M-4,${-sg * .7}L-2.6,${-sg * .7}L-1.2,${-sg * .5}L4.2,${-sg * .5}L4.2,${-sg * .56}L-1.2,${-sg * .56}L-2.6,${-sg * .76}L-4,${-sg * .76}Z" fill="#7c838b" ${st}/>`;
  const slats = Array.from({ length: 7 }, (_, i) => `<path d="M-4,${f3(-.6 + i * .2)}l.12,.08" stroke="#c9ced4" stroke-width="1.2" vector-effect="non-scaling-stroke"/>`).join('');
  return `<g>${t(1)}${t(-1)}${slats}<ellipse class="puls" cx="-2.6" cy="0" rx=".7" ry=".5" fill="${rampCSS(.85)}" opacity=".6"/><text x="0" y="-1.1" font-size=".3" fill="#f4f1ea" font-family="Inter Tight" text-anchor="middle">after the Argus As 014 · slowed about 25 times</text></g>`;
}
