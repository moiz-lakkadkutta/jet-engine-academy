/* ===== flat 2D stage: six plates drawn on one canvas (fallback and no-WebGL) ===== */
let FS = 22;
const ZR = [40, 6, 60, 150, 700];
function safeRect() {
  const W = LAY.w, H = LAY.h, top = isPhone() ? 52 : 56;
  if ($('#app').classList.contains('intro')) { if (isPhone()) return { x: 0, y: 150, w: W, h: Math.max(200, H - 150 - 170) }; if (LAY.cls === 'pane') return { x: Math.min(440, W * .45), y: top, w: W - Math.min(440, W * .45), h: H - top - 40 }; }
  if (S.mode === 'lesson') { if (LAY.cls === 'wide') return { x: 0, y: top, w: W - Math.min(600, W * .46), h: H - top - 16 - 84 - 30 }; const sh = detents()[S.detent]; return { x: 0, y: top, w: W, h: Math.max(140, H - sh - top) }; }
  if (LAY.cls === 'wide') return { x: 460, y: top + 10, w: W - 460 - 24, h: H - top - 16 - 84 - 60 };
  if (LAY.cls === 'pane') { const capH = Math.min(H * .48, 420); return { x: 0, y: top, w: W, h: Math.max(160, H - top - capH - 84 - 20) }; }
  const ch = S.capBig ? H * .62 : (parseFloat(getComputedStyle($('#app')).getPropertyValue('--capH')) || H * .54), fy = S.gl ? 0 : 40; return { x: 0, y: top + fy, w: W, h: Math.max(150, H - top - fy - ch - 70) }; // the flat plates also clear the scale bar
}
function buildFlat() {
  const host = $('#flat'), cv = h('canvas'); cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; host.appendChild(cv);
  const ctx = cv.getContext('2d'); let W = 0, H = 0, dpr = 1, last = '';
  const grains = {};
  // anchors in plate units (1000 x 600, centre 500,300)
  const A = [[597, 205], [520, 300], [500, 300], [500, 520], [500, 300]];
  function size() { dpr = Math.min(2, W_.devicePixelRatio || 1); W = LAY.w; H = LAY.h; cv.width = W * dpr; cv.height = H * dpr; }
  function grainTex(type, weak) {
    const k = type + (weak ? 'w' : ''); if (grains[k]) return grains[k];
    const N = 200, M = 120, c = h('canvas'); c.width = N; c.height = M; const x = c.getContext('2d'), img = x.createImageData(N, M), r = lnPrng(5 + type);
    const seeds = []; const n = type === 0 ? 180 : type === 1 ? 26 : 1;
    for (let i = 0; i < n; i++) seeds.push([r() * N, type === 1 ? r() * M : r() * M, 90 + r() * 120]);
    const id = new Int16Array(N * M);
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { let b = 0, bd = 1e9; for (let s = 0; s < n; s++) { const dx = i - seeds[s][0], dy = (j - seeds[s][1]) / (type === 1 ? 25 : 1), d = dx * dx + dy * dy; if (d < bd) { bd = d; b = s; } } id[j * N + i] = b; }
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const p = (j * N + i) * 4, s = id[j * N + i]; let g = seeds[s][2]; const edge = i < N - 1 && id[j * N + i + 1] !== s || j < M - 1 && id[(j + 1) * N + i] !== s; if (type === 2) { g = 150 + ((i % 12 === 6 && j % 12 > 3 && j % 12 < 9) || (j % 12 === 6 && i % 12 > 3 && i % 12 < 9) ? -18 : 0); } if (edge && type !== 2) { if (weak) { img.data[p] = 255; img.data[p + 1] = 79; img.data[p + 2] = 0; img.data[p + 3] = 255; continue; } g = 60; } img.data[p] = g; img.data[p + 1] = g * .97; img.data[p + 2] = g * .92; img.data[p + 3] = 255; }
    x.putImageData(img, 0, 0); grains[k] = c; return c;
  }
  const PART2D = [ // id, poly in plate units (upper half), base temp
    ['spinner', [[60, 300], [140, 300], [140, 255]], 20], ['fanBlades', [[150, 290], [175, 290], [182, 85], [158, 80]], 20],
    ['fanCase', [[120, 70], [350, 82], [350, 92], [120, 82]], 20], ['booster', [[195, 285], [255, 280], [255, 240], [195, 232]], 80],
    ['hpcFront', [[300, 280], [380, 276], [380, 250], [300, 236]], 300], ['hpcRear', [[385, 276], [460, 274], [460, 254], [385, 250]], 600],
    ['combLiner', [[470, 270], [560, 268], [562, 232], [470, 236]], 1000], ['fuelNozzles', [[472, 252], [490, 252], [490, 244], [472, 244]], 300],
    ['hptVane', [[566, 270], [580, 270], [580, 232], [566, 232]], 1100], ['hptBlade', [[586, 270], [606, 270], [606, 228], [586, 228]], 1000],
    ['hptShroud', [[582, 226], [610, 226], [610, 220], [582, 220]], 1200], ['hptDisc', [[584, 300], [608, 300], [608, 272], [584, 272]], 600],
    ['lptBlades', [[630, 272], [740, 268], [740, 196], [630, 220]], 750], ['lptLast', [[745, 268], [800, 266], [800, 180], [745, 194]], 650],
    ['lptCase', [[620, 214], [810, 172], [810, 166], [620, 208]], 600], ['lpShaft', [[150, 300], [820, 300], [820, 294], [150, 294]], 100],
    ['hpShaft', [[300, 292], [610, 292], [610, 286], [300, 286]], 300], ['bearings', [[205, 292], [217, 292], [217, 284], [205, 284]], 100],
    ['exhaust', [[810, 300], [920, 300], [810, 262]], 500]
  ];
  function plate0(x) {
    x.strokeStyle = '#f4f1ea30'; x.lineWidth = 2; x.beginPath(); x.moveTo(100, 66); x.quadraticCurveTo(300, 40, 460, 120); x.lineTo(620, 200); x.stroke();
    [1, -1].forEach(sy => { x.save(); if (sy < 0) { x.translate(0, 600); x.scale(1, -1); x.globalAlpha *= .35; }
      PART2D.forEach(([id, p, T]) => { const hi = S.hi.includes(id), dim = S.hi.length && !hi; x.beginPath(); p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); const c = rampRGB(T); x.fillStyle = hi ? '#ff4f00' : dim ? '#3a3f48' : `rgb(${Math.round(150 + c[0] * .2)},${Math.round(144 + c[1] * .15)},${Math.round(134 + c[2] * .1)})`; x.fill(); if (!dim && !hi && T > 500) { x.fillStyle = `rgba(${c.join(',')},.35)`; x.fill(); } x.strokeStyle = '#0c0f14'; x.lineWidth = 1; x.stroke(); });
      x.restore(); });
    x.strokeStyle = '#f4f1ea40'; x.setLineDash([6, 6]); x.beginPath(); x.moveTo(40, 300); x.lineTo(960, 300); x.stroke(); x.setLineDash([]);
  }
  function bladeShape(x) { x.beginPath(); x.moveTo(440, 470); x.bezierCurveTo(430, 360, 432, 230, 445, 130); x.quadraticCurveTo(520, 110, 600, 132); x.bezierCurveTo(606, 240, 610, 360, 606, 470); x.closePath(); }
  function plate1(x, t) {
    for (let i = 0; i < 24; i++) { const y = 110 + (i * 37) % 380, xx = ((t * 160 + i * 97) % 1100) - 100; x.strokeStyle = 'rgba(255,154,60,.35)'; x.lineWidth = 2; x.beginPath(); x.moveTo(xx, y); x.lineTo(xx + 60, y); x.stroke(); }
    x.fillStyle = '#8b857b'; x.fillRect(395, 470, 250, 26); x.fillRect(470, 496, 100, 40);
    x.beginPath(); for (let k = 0; k < 4; k++) { const y = 536 + k * 14; x.moveTo(460 - (k % 2) * 8, y); x.lineTo(580 + (k % 2) * 8, y); } x.strokeStyle = '#8b857b'; x.lineWidth = 12; x.stroke();
    const T = metalT1(), g = x.createLinearGradient(440, 0, 606, 0);
    g.addColorStop(0, ramp(T + 80)); g.addColorStop(.45, ramp(T - 40)); g.addColorStop(1, ramp(T - 10));
    bladeShape(x); x.fillStyle = S.coat ? '#e9e4d8' : '#a59e92'; x.fill(); x.globalAlpha *= .75; x.fillStyle = g; x.fill(); x.globalAlpha /= .75;
    x.fillStyle = '#1b1d22'; for (let r = 0; r < 3; r++) for (let i = 0; i < 16; i++) { x.beginPath(); x.arc(447 + r * 7, 150 + i * 20, 2.6, 0, 7); x.fill(); }
    for (let i = 0; i < 12; i++) { x.beginPath(); x.arc(520, 160 + i * 25, 2.4, 0, 7); x.fill(); x.beginPath(); x.arc(560, 170 + i * 25, 2.4, 0, 7); x.fill(); }
    for (let i = 0; i < 12; i++) x.fillRect(600, 150 + i * 26, 6, 10);
    if (S.cool) { x.strokeStyle = 'rgba(63,156,255,.55)'; x.lineWidth = 3; for (let i = 0; i < 16; i++) { const y = 150 + i * 20, o = (t * 40 + i * 7) % 30; x.setLineDash([10, 8]); x.lineDashOffset = -o; x.beginPath(); x.moveTo(450, y); x.quadraticCurveTo(500, y + 4, 560, y + 8); x.stroke(); } x.setLineDash([]); }
  }
  function plate2(x) {
    const t = grainTex(S.grain, S.weak); x.save(); x.beginPath(); x.rect(80, 60, 840, 480); x.clip(); x.imageSmoothingEnabled = S.grain === 2; x.drawImage(t, 80, 60, 840, 480); x.restore();
    x.strokeStyle = '#0c0f14'; x.lineWidth = 2; x.strokeRect(80, 60, 840, 480);
  }
  function plate3(x, t) {
    const r = XS.coatSolve({ tTBC: S.tbc * 1e-6 }), sc = 1.7, base = 520, tb = S.tbc * sc;
    const lay = [['Superalloy', base + 2, 600, r.Tcold, r.Tmetal], ['Bond coat', base - 100 * sc + 2, base, r.Tmetal, r.Tbc]];
    lay.forEach(([n, y0, y1, Ta, Tb]) => { const g = x.createLinearGradient(0, y1, 0, y0); g.addColorStop(0, ramp(Ta)); g.addColorStop(1, ramp(Tb)); x.fillStyle = n === 'Bond coat' ? '#a89a6a' : FAMC.ni[0]; x.fillRect(250, y0, 500, y1 - y0); x.globalAlpha *= .35; x.fillStyle = g; x.fillRect(250, y0, 500, y1 - y0); x.globalAlpha /= .35; });
    const yb = base - 100 * sc; x.fillStyle = TOK.gam; x.fillRect(250, yb - 5, 500, 5);
    for (let i = 0; i < 40; i++) { const cx = 252 + i * 12.4, g = x.createLinearGradient(0, yb - 5, 0, yb - 5 - tb); g.addColorStop(0, '#d6cfc1'); g.addColorStop(1, '#efe9dc'); x.fillStyle = g; x.beginPath(); x.moveTo(cx, yb - 5); x.lineTo(cx, yb - 5 - tb + 8); x.lineTo(cx + 5, yb - 5 - tb); x.lineTo(cx + 10, yb - 5 - tb + 8); x.lineTo(cx + 10, yb - 5); x.fill(); }
    for (let i = 0; i < 16; i++) { const y = yb - tb - 30 - (i * 23) % 140, xx = ((t * 200 + i * 131) % 700) + 150; x.strokeStyle = 'rgba(255,154,60,.45)'; x.lineWidth = 2; x.beginPath(); x.moveTo(xx, y); x.lineTo(xx + 50, y); x.stroke(); }
    x.font = '500 ' + FS + 'px "Inter Tight",sans-serif'; x.fillStyle = '#f4f1eab8'; x.textAlign = 'left';
    [['Gas', yb - tb - 60], ['TBC ' + S.tbc + ' µm', yb - tb / 2], ['TGO', yb - 2], ['Bond coat', yb + 85], ['Superalloy', base + 40]].forEach(([n, y]) => x.fillText(n, 770, y + 6));
  }
  function plate4(x, t) {
    const f = S.gpf, p = 92, e = p * Math.cbrt(Math.max(0.0001, f)), raft = S.raft;
    x.fillStyle = '#2a2e35'; x.fillRect(150, 50, 700, 500);
    for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) { const cx = 180 + i * 100, cy = 80 + j * 100; x.fillStyle = '#d9d3c7'; if (raft) x.fillRect(150, cy, 700, e * .85); else { x.beginPath(); x.roundRect ? x.roundRect(cx, cy, e, e, 6) : x.rect(cx, cy, e, e); x.fill(); } }
    x.strokeStyle = '#ff4f00'; x.lineWidth = 3; const sp = 30 * (1.1 - f);
    for (let d = 0; d < 6; d++) { const y = 80 + e + (100 - e) / 2 + (d % 5) * 100, ox = ((t * sp * 4 + d * 170) % 900) - 100; x.beginPath(); for (let k = 0; k <= 40; k++) { const xx = ox + k * 5, yy = y + Math.sin((xx) / 100 * Math.PI * 2) * (f > .3 ? 2 : 10); k ? x.lineTo(xx, yy) : x.moveTo(xx, yy); } x.stroke(); }
  }
  function plate5(x) {
    const a = 120, cx = 500, cy = 330, iso = (X, Y, Z) => [cx + (X - Z) * a * .8, cy + (X + Z) * a * .4 - Y * a * .95];
    const atoms = [];
    const sh = (S.slip % 2) * .5;
    for (let i = 0; i <= 3; i++) for (let j = 0; j <= 2; j++) for (let k = 0; k <= 3; k++) atoms.push([i - 1.5, j - 1, k - 1.5, 1]);
    for (let i = 0; i < 3; i++) for (let j = 0; j <= 2; j++) for (let k = 0; k < 3; k++) atoms.push([i - 1, j - 1, k - 1, 0]);
    atoms.forEach(p => { if (p[1] > 0.2) { p[0] += sh; p[2] += sh; } });
    atoms.sort((p, q) => (p[0] + p[2] - p[1] * .1) - (q[0] + q[2] - q[1] * .1));
    if (S.slip % 2) { const c = [iso(-2, .5, -2), iso(2, .5, -2), iso(2, .5, 2), iso(-2, .5, 2)]; x.beginPath(); c.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); x.fillStyle = TOK.apb + '55'; x.fill(); }
    const rr = lnPrng(3);
    atoms.forEach(p => { const [X, Y] = iso(p[0], p[1], p[2]); x.beginPath(); x.arc(X, Y, p[3] ? 15 : 13, 0, 7); x.fillStyle = S.order ? (p[3] ? TOK.al : TOK.ni) : (rr() < .2 ? TOK.al : TOK.ni); x.fill(); x.strokeStyle = '#0c0f14'; x.lineWidth = 1.5; x.stroke(); });
  }
  const PL = [plate0, plate1, plate2, plate3, plate4, plate5];
  function frame() {
    if (S.gl) return; if (cv.width !== Math.round(LAY.w * Math.min(2, W_.devicePixelRatio || 1))) size();
    const t = now() / 1000, sr = safeRect(), key = [STG.z.toFixed(3), S.hi.join(), S.cool, S.coat, S.grain, S.weak, S.tbc, S.gpf, S.raft, S.order, S.slip, sr.x, sr.y, sr.w, sr.h, W, H].join('|');
    const animate = !S.rm && [1, 3, 4].includes(Math.round(STG.z));
    if (key === last && !animate) return; last = key;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const s0 = Math.min(sr.w / 1000, sr.h / 600) * 0.95, z = STG.z; FS = Math.max(22, 15 / s0);
    for (let k = 0; k < 6; k++) {
      const f = z - k; if (f <= -1 || f >= 1) continue;
      let sc, al, ax = 500, ay = 300;
      if (f >= 0) { sc = Math.pow(ZR[k] || 1, f); al = 1 - sstep(.12, .5, f); if (k < 5) { ax = A[k][0]; ay = A[k][1]; } }
      else { sc = Math.pow(ZR[k - 1], f); al = sstep(.06, .4, 1 + f); }
      if (al <= 0.01) continue;
      // anchor moves to centre as we dive (mirrors the 3D pan)
      const pan = f >= 0 ? f : 0, prevA = f < 0 && k > 0 ? A[k - 1] : null;
      ctx.save(); ctx.globalAlpha = al;
      ctx.translate(sr.x + sr.w / 2, sr.y + sr.h / 2); ctx.scale(s0, s0); ctx.translate(-500, -300);
      if (f >= 0) { ctx.translate(ax - pan * (ax - 500), ay - pan * (ay - 300)); ctx.scale(sc, sc); ctx.translate(-ax, -ay); }
      else { const pf = 1 + f; ctx.translate(prevA[0] - pf * (prevA[0] - 500), prevA[1] - pf * (prevA[1] - 300)); ctx.scale(sc, sc); ctx.translate(-500, -300); }
      safe('plate' + k, () => PL[k](ctx, t)); ctx.restore();
    }
  }
  size(); return { frame };
}
