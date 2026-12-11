/* ===== Sim E: casting a single crystal (E1 the story in twelve scenes, E2 grain competition) ===== */
const CAST_STEPS = [
  ['Ceramic core', 'A ceramic core is moulded in the shape of the cooling passages. It will become the hollow inside the blade.', 'The hollow in a chocolate egg needs something to hold its space while the shell sets.'],
  ['Wax round the core', 'Wax is injected round the core in a steel die, giving an exact wax copy of the blade.', 'Like setting jelly in a mould round a spoon handle.'],
  ['Assemble the tree', 'Wax blades are fixed to a "tree" with a starter block at the bottom and a spiral grain selector above it.', 'Grapes on one stalk: one pour fills them all.'],
  ['Dip and sand', 'The tree is dipped in ceramic slurry and sanded, about 6–10 coats, building a thick shell.', 'Dipping a candle again and again: each coat a little thicker.'],
  ['Lose the wax', 'The wax is steamed out: "lost wax". Only the shell and the core are left, with a blade-shaped hole between them.', 'Butter running out of a hot pastry case; only the crust is left.'],
  ['Fire the shell', 'The shell is fired so it is strong enough to hold molten metal.', 'Firing a clay pot so it stops being soft.'],
  ['Melt and pour', 'Superalloy is melted and poured under vacuum into the mould, which is held above the alloy\'s melting point.', 'Hot syrup into a warmed jar, so it does not set before it fills.'],
  ['Withdraw slowly', 'The mould is lowered out of the hot zone a few millimetres a minute. A front of solid metal rises from the chill plate; the spiral lets only one grain through.', 'Ice on a pond grows from one side. Here we choose the side, the speed and the winner.'],
  ['Knock out', 'The shell is knocked off and the core dissolved in hot caustic.', 'Cracking the shell off a boiled egg.'],
  ['Heat treat', 'Heat treatment within a few degrees of melting dissolves the γ′ and re-grows it as even cubes.', 'Resting dough: the same stuff, rearranged inside.'],
  ['Inspect', 'Etched for stray grains, X-rayed, crystal direction checked by X-ray diffraction (Laue), wall thickness by ultrasound.', 'An airport scanner, a passport check and a ruler, for one blade.'],
  ['Finish', 'The root is ground, cooling holes are drilled by spark or laser, and the blade is coated.', 'The tailor\'s last fitting: trim, buttonholes, a coat of paint.']
];
function blade2D(x, cx, top, ht, wd) { // blade silhouette: aerofoil + platform + fir-tree root, top-down
  const w = wd, p = new Path2D();
  p.moveTo(cx - w * .32, top + ht * .62); p.bezierCurveTo(cx - w * .36, top + ht * .3, cx - w * .2, top + ht * .05, cx - w * .05, top); p.lineTo(cx + w * .26, top + ht * .02); p.bezierCurveTo(cx + w * .3, top + ht * .25, cx + w * .32, top + ht * .45, cx + w * .3, top + ht * .62);
  p.lineTo(cx + w * .5, top + ht * .62); p.lineTo(cx + w * .5, top + ht * .7); p.lineTo(cx + w * .22, top + ht * .7);
  for (let i = 0; i < 3; i++) { const y = top + ht * (.74 + i * .085); p.lineTo(cx + w * (.24 - i * .03), y); p.lineTo(cx + w * (.16 - i * .03), y + ht * .04); }
  p.lineTo(cx + w * .1, top + ht); p.lineTo(cx - w * .1, top + ht);
  for (let i = 2; i >= 0; i--) { const y = top + ht * (.74 + i * .085); p.lineTo(cx - w * (.16 - i * .03), y + ht * .04); p.lineTo(cx - w * (.24 - i * .03), y); }
  p.lineTo(cx - w * .22, top + ht * .7); p.lineTo(cx - w * .5, top + ht * .7); p.lineTo(cx - w * .5, top + ht * .62); p.closePath();
  return p;
}
const fR = (x, c, a, b, w, h) => { x.fillStyle = c; x.fillRect(a, b, w, h); }, cir = (x, a, b, r) => { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }, sS = (x, c, w) => { x.strokeStyle = c; x.lineWidth = w; };
/* grain orientation tints: 0°, 15°, 30°, 45° off axis (EBSD-style) */
const OCOL = [[61, 143, 138], [199, 154, 62], [138, 90, 140], [93, 111, 138]];
const otint = (th, k) => { const q = Math.min(2.999, Math.abs(th) / 15), i = Math.floor(q), f = q - i; return 'rgb(' + OCOL[i].map((a, j) => Math.round(clamp(lerp(a, OCOL[i + 1][j], f) * k, 0, 255))).join(',') + ')'; };
const hsh = n => { const s = Math.sin(n * 91.7 + 3.1) * 43758.5; return s - Math.floor(s); };
/* mould section path, in screen space via V = {s, ox, oy} */
function mouldPath(mode, V, y1) { const p = new Path2D(), X = u => V.ox + u * V.s, Y = y => V.oy - y * V.s, H = y1 == null ? XS.CAST_H : y1; for (let y = 0; y <= H; y += 1) { const m = XS.mould(y, mode); y ? p.lineTo(X(m[0]), Y(y)) : p.moveTo(X(m[0]), Y(y)); } for (let y = H; y >= 0; y -= 1) p.lineTo(X(XS.mould(y, mode)[1]), Y(y)); p.closePath(); return p; }
function segPath(o, V) { const p = new Path2D(), X = u => V.ox + u * V.s, Y = y => V.oy - y * V.s; o.h.forEach((q, i) => i ? p.lineTo(X(q[1]), Y(q[0])) : p.moveTo(X(q[1]), Y(q[0]))); for (let i = o.h.length - 1; i >= 0; i--) p.lineTo(X(o.h[i][2]), Y(o.h[i][0])); p.closePath(); return p; }
/* render a grown casting (grains as vector polygons with dendrite hatch) into ctx */
function paintGrains(x, run, V) {
  run.segs.forEach(o => { if (o.h.length < 2) return; const p = segPath(o, V), th = o.g.th; x.fillStyle = otint(th, .78 + .36 * hsh(o.g.id)); x.fill(p);
    x.save(); x.clip(p); const a = th * Math.PI / 180, dx = Math.sin(a), dy = -Math.cos(a), y0 = V.oy - o.h[o.h.length - 1][0] * V.s - 20, y1 = V.oy - o.h[0][0] * V.s + 20; let xl = 1e9, xr = -1e9; o.h.forEach(q => { xl = Math.min(xl, q[1]); xr = Math.max(xr, q[2]); }); xl = V.ox + xl * V.s - (y1 - y0); xr = V.ox + xr * V.s + (y1 - y0);
      const sp = Math.max(3, V.s * 1.4); sS(x, 'rgba(255,255,255,.13)', 1); x.beginPath(); for (let u = xl; u <= xr; u += sp) { x.moveTo(u, y1); x.lineTo(u + (dx / dy) * (y0 - y1), y0); } x.stroke();
      x.strokeStyle = 'rgba(0,0,0,.12)'; x.beginPath(); for (let u = xl + sp / 2; u <= xr; u += sp * 2) { x.moveTo(u, y1); x.lineTo(u + (dx / dy) * (y0 - y1), y0); } x.stroke(); x.restore();
    sS(x, 'rgba(10,12,16,.6)', clamp(V.s * .3, .7, 1.3)); x.stroke(p); });
}
function castScene(x, W, H, V, mode, run, f, t, solid, eqs, opt) {
  const X = u => V.ox + u * V.s, Y = y => V.oy - y * V.s, CH = XS.CAST_H, fy = f * CH, Yf = Y(fy), eq = mode === 'eq';
  // furnace: hot zone above the baffle, cold zone below
  let g = x.createLinearGradient(0, 0, 0, H);
  if (eq) { g.addColorStop(0, '#1d1410'); g.addColorStop(1, '#0c1016'); fR(x, g, 0, 0, W, H); }
  else { const yb = clamp(Yf, -40, H + 40); g = x.createLinearGradient(0, yb - 260, 0, yb); g.addColorStop(0, '#2a120a'); g.addColorStop(1, '#5a210b'); fR(x, g, 0, 0, W, yb); g = x.createLinearGradient(0, yb, 0, H); g.addColorStop(0, '#0f1a26'); g.addColorStop(1, '#070b10'); fR(x, g, 0, yb, W, H - yb);
    // heater bars either side
    const pul = .75 + .25 * Math.sin(t * 2.2); x.save(); x.shadowColor = '#ff6a1a'; x.shadowBlur = 18;
    [X(-9), X(103)].forEach(hx => { for (let yy = yb - 14; yy > -20; yy -= 18) { x.fillStyle = `rgba(255,${Math.round(110 + 60 * pul)},40,${.85 * pul})`; x.beginPath(); x.roundRect ? x.roundRect(hx, yy - 9, V.s * 6, 9, 4) : x.rect(hx, yy - 9, V.s * 6, 9); x.fill(); } }); x.restore();
    // baffle
    fR(x, '#3b352f', 0, yb - 4, X(3), 9); x.fillRect(X(97), yb - 4, W - X(97), 9); fR(x, '#6d6358', 0, yb - 4, X(3), 2); x.fillRect(X(97), yb - 4, W - X(97), 2); }
  // chill plate and ram
  fR(x, '#b87333', X(6), Y(0) + 2, V.s * 88, Math.max(6, V.s * 4)); fR(x, '#3f9cff66', X(6), Y(0) + 2 + Math.max(6, V.s * 4), V.s * 88, 2);
  if (!eq) { fR(x, '#2b2f36', X(44), Y(0) + 4 + Math.max(6, V.s * 4), V.s * 12, H); }
  const mp = mouldPath(mode, V);
  x.save(); x.lineJoin = 'round'; sS(x, '#7d7568', Math.max(7, V.s * 4.4)); x.stroke(mp); sS(x, '#ddd5c5', Math.max(4, V.s * 2.6)); x.stroke(mp); x.restore();
  x.save(); x.clip(mp);
  // liquid: glowing, convecting
  g = x.createLinearGradient(0, eq ? Y(CH) : Yf, 0, eq ? Y(0) : Yf - 160); g.addColorStop(0, eq ? '#ffb347' : '#ff8a2a'); g.addColorStop(.25, '#ffc65a'); g.addColorStop(1, '#fff1c2'); fR(x, g, 0, 0, W, eq ? H : Yf);
  for (let k = 0; k < 6; k++) { const px = X(30 + 40 * hsh(k) + 8 * Math.sin(t * .7 + k)), py = Y(40 + 170 * hsh(k + 9) + 12 * Math.cos(t * .5 + k * 2)), r = V.s * (12 + 10 * hsh(k + 3)); const rg = x.createRadialGradient(px, py, 0, px, py, r); rg.addColorStop(0, 'rgba(255,250,225,.35)'); rg.addColorStop(1, 'rgba(255,250,225,0)'); fR(x, rg, px - r, py - r, 2 * r, 2 * r); }
  if (eq) { // equiaxed: grains nucleate on cold walls first, grow and impinge
    eqs.forEach(s => { const r = (f - s.t0) * V.s * 70; if (r <= 0) return; x.save(); x.clip(s.p); x.fillStyle = otint(s.th, .8 + .3 * hsh(s.id)); cir(x, X(s.x), Y(s.y), r);
      const hot = clamp(1 - (f - s.t0) * 2.2, 0, 1); if (hot > 0) { x.fillStyle = `rgba(255,110,40,${.7 * hot})`; x.fill(); }
      sS(x, 'rgba(10,12,16,.8)', Math.max(1, V.s * .45)); x.stroke(s.p); x.restore();
      if (r < V.s * 9) { x.save(); x.translate(X(s.x), Y(s.y)); x.rotate(s.th * Math.PI / 180); sS(x, '#fff4d0', 1.4); x.beginPath(); for (let a = 0; a < 4; a++) { x.moveTo(0, 0); x.lineTo(Math.cos(a * 1.571) * r * 1.2, Math.sin(a * 1.571) * r * 1.2); } x.stroke(); x.restore(); } });
  } else {
    x.save(); x.beginPath(); x.rect(0, Yf, W, H - Yf + 9); x.clip(); x.drawImage(solid, 0, 0, W, H); x.restore();
    g = x.createLinearGradient(0, Yf, 0, Yf + V.s * 26); g.addColorStop(0, 'rgba(255,120,40,.85)'); g.addColorStop(.35, 'rgba(200,50,20,.35)'); g.addColorStop(1, 'rgba(120,20,10,0)'); fR(x, g, 0, Yf, W, V.s * 26);
    // dendrite tips poking into the melt, tilted along each grain's <001>
    const row = Math.round(fy / run.DY); sS(x, '#fff4d0', 1.3); x.beginPath();
    run.segs.forEach(o => { const i = row - Math.round(o.h[0][0] / run.DY); if (i < 0 || i >= o.h.length) return; const q = o.h[i], a = o.g.th * Math.PI / 180, L = V.s * 3.2, sp = Math.max(4, V.s * 2.2); for (let u = X(q[1]) + sp / 2; u < X(q[2]); u += sp) { x.moveTo(u, Yf); x.lineTo(u + Math.sin(a) * L, Yf - Math.cos(a) * L); } });
    x.stroke();
    run.freck.forEach(q => { if (q[0] < fy) { x.fillStyle = '#16181c'; cir(x, X(q[1]), Y(q[0]), Math.max(1.5, V.s * .8)); } });
    if (opt.hi) { const sel = run.segs.filter(o => o.g === opt.hi); x.save(); x.beginPath(); x.rect(0, Yf, W, H - Yf + 9); x.clip(); x.shadowColor = '#ff4f00'; x.shadowBlur = 10; sS(x, '#ff7a2a', 2.5); sel.forEach(o => x.stroke(segPath(o, V))); x.restore(); }
    if (f > .5) { x.save(); x.beginPath(); x.rect(0, Yf, W, H - Yf + 9); x.clip(); x.setLineDash([4, 3]); sS(x, '#ff5a6e', 2); run.segs.forEach(o => { if (o.g.stray && o.h.length > 2) x.stroke(segPath(o, V)); }); x.restore(); }
    x.save(); x.shadowColor = '#fff1c2'; x.shadowBlur = 8; sS(x, '#fff6dc', 1.5); x.beginPath(); x.moveTo(0, Yf); x.lineTo(W, Yf); x.stroke(); x.restore();
  }
  x.restore();
}
function castSteps(host, ctx) {
  let i = 0, t0 = now(), play = 0, raf = 0;
  const run = XS.castGrow('sx', 3, 4, 3), STEP = S.rm ? 5000 : 3600;
  const box = h('div', { cls: 'cstory' }), L = h('div'), R = h('div'); box.append(L, R); host.appendChild(box);
  const cv = Canvas(L, w => Math.round(Math.min(ctx.lab ? 460 : 380, Math.max(320, w * .8))), draw, 'Lost-wax casting, step by step');
  cv.wrap.classList.add('pan', 'stage2'); host = R;
  const bar = h('div', { cls: 'cbar', role: 'group', 'aria-label': 'Steps' }); host.appendChild(bar);
  CAST_STEPS.forEach((s, k) => { const b = h('button', { 'aria-label': 'Step ' + (k + 1) + ': ' + s[0] }, '<i></i>'); b.onclick = () => { go(k); }; bar.appendChild(b); });
  const txt = h('div', { cls: 'cstep', 'aria-live': 'polite' }); host.appendChild(txt);
  const nav = h('div', { cls: 'row cx' }); host.appendChild(nav);
  const prev = h('button', { cls: 'btn-os', 'aria-label': 'Previous step' }, ico('chevL') + 'Back'), pb = h('button', { cls: 'btn-p' }, ''), next = h('button', { cls: 'btn-os' }, 'Next' + ico('chevR'));
  nav.append(prev, pb, next);
  prev.onclick = () => go(i - 1); next.onclick = () => go(i + 1); pb.onclick = () => { play = !play; if (play && i === 11 && now() - t0 > STEP) go(0); else { t0 = now() - (play ? 0 : 0); setP(); loop(); } };
  function setP() { pb.innerHTML = play ? ico('pause') + 'Pause' : ico('play') + 'Play the story'; }
  function go(k) { i = clamp(k, 0, 11); t0 = now(); prev.disabled = i === 0; next.disabled = i === 11;
    $$('button', bar).forEach((b, j) => { b.classList.toggle('dn', j < i); b.setAttribute('aria-current', j === i ? 'step' : 'false'); });
    txt.innerHTML = `<span class="n">${i + 1}<small>/12</small></span><div><b>${CAST_STEPS[i][0]}</b><p>${CAST_STEPS[i][1]}</p><p class="an">${CAST_STEPS[i][2]}</p></div>`; setP(); loop(); }
  function loop() { cancelAnimationFrame(raf); const tick = () => { if (!box.isConnected) return; const e = now() - t0; $$('button', bar)[i].style.setProperty('--p', clamp(e / STEP, 0, 1) * 100 + '%'); cv.draw(); if (play && e > STEP) { if (i < 11) { go(i + 1); return; } play = 0; setP(); } if (play || e < 2600) raf = requestAnimationFrame(tick); }; raf = requestAnimationFrame(tick); }
  function draw(x, c) {
    const W = c.w, H = c.h, t = now() / 1000, e = now() - t0, u = S.rm ? 1 : sstep(0, 2400, e), ez = k => sstep(0, 1, k);
    let g = x.createRadialGradient(W / 2, H * .45, 10, W / 2, H * .5, Math.max(W, H) * .7); g.addColorStop(0, '#1e232b'); g.addColorStop(1, '#0b0d11'); fR(x, g, 0, 0, W, H);
    const ht = H * .74, wd = Math.min(W * .62, ht * .62), cx = W / 2, top = H * .1, bl = blade2D(x, cx, top, ht, wd);
    const core = () => { x.save(); x.clip(bl); sS(x, '#a9a398', wd * .05); x.lineJoin = 'round'; x.beginPath(); x.moveTo(cx - wd * .18, top + ht * .66); x.lineTo(cx - wd * .18, top + ht * .1); x.lineTo(cx - wd * .02, top + ht * .1); x.lineTo(cx - wd * .02, top + ht * .58); x.lineTo(cx + wd * .14, top + ht * .58); x.lineTo(cx + wd * .14, top + ht * .08); x.stroke(); x.restore(); };
    const lab = (s, X_, Y_, col) => { x.font = '600 14px "Inter Tight",system-ui,sans-serif'; const w = x.measureText(s).width; X_ = clamp(X_, 8, W - w - 16); fR(x, 'rgba(11,13,17,.78)', X_ - 6, Y_ - 12, w + 12, 24); x.fillStyle = col || '#f4f1ea'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(s, X_, Y_); };
    const metal = (k) => { g = x.createLinearGradient(cx - wd / 2, 0, cx + wd / 2, 0); g.addColorStop(0, '#6f6a62'); g.addColorStop(.45, '#d9d3c7'); g.addColorStop(1, '#7d776d'); x.fillStyle = g; x.globalAlpha = k == null ? 1 : k; x.fill(bl); x.globalAlpha = 1; };
    const shell = (n, col) => { x.save(); x.lineJoin = 'round'; for (let k = n; k >= 1; k--) { sS(x, col || (k % 2 ? '#cfc6b4' : '#e8e1d2'), k * 2.6); x.stroke(bl); } x.restore(); };
    const wax = '#e8a94a';
    const die = d => { [[-1, cx - wd * .78 - d], [1, cx + d]].forEach(([k, X_]) => { x.save(); x.beginPath(); x.rect(X_, top - 16, wd * .78, ht + 32); x.clip(); g = x.createLinearGradient(X_, 0, X_ + wd * .78, 0); g.addColorStop(0, '#5d6675'); g.addColorStop(.5, '#8b95a3'); g.addColorStop(1, '#4b5563'); fR(x, g, X_, top - 16, wd * .78, ht + 32); x.translate(d * k, 0); x.fillStyle = '#14171c'; x.fill(bl); x.restore(); }); };
    if (i === 0) { die((1 - ez(u * 1.6)) * W * .4); if (u > .6) { x.globalAlpha = ez((u - .6) / .4); core(); x.globalAlpha = 1; } lab('steel die, split in two', 12, 22); if (u > .6) lab('ceramic core', cx + wd * .2, top + ht * .35); }
    else if (i === 1) { const op = sstep(.8, 1, u) * W * .4; die(op); x.save(); x.clip(bl); fR(x, wax, 0, top + ht * (1 - ez(u / .75)), W, H); x.restore(); core(); x.save(); x.clip(bl); x.globalAlpha = .55; fR(x, wax, 0, top + ht * (1 - ez(u / .75)), W, H); x.restore(); x.globalAlpha = 1; lab(u < .8 ? 'hot wax injected' : 'an exact wax blade', 12, 22, '#ffd9a0'); }
    else if (i === 2) { const sc = .42; [-1, 0, 1].forEach((k, j) => { const s = ez(clamp(u * 1.5 - j * .25, 0, 1)), ox = k * W * .26 * (1 + (1 - s) * 1.2); x.save(); x.translate(cx + ox, H * .1); x.scale(sc, sc); x.translate(-cx, 0); const b = blade2D(x, cx, 0, ht, wd); x.fillStyle = wax; x.globalAlpha = .3 + .7 * s; x.fill(b); x.restore(); x.globalAlpha = 1; sS(x, wax, 5); x.beginPath(); const sy = H * .1 + ht * sc; for (let q = 0; q <= 6; q++) x.lineTo(cx + ox + (q % 2 ? 7 : -7), sy + q * 6); x.stroke(); fR(x, wax, cx + ox - 16, sy + 36, 32, 14); });
      fR(x, '#c98a35', cx - W * .3, H * .1 + ht * .42 + 50, W * .6, 8); lab('spiral selector', cx + W * .02, H * .1 + ht * .42 + 18, '#ffd9a0'); lab('starter', cx - W * .38, H * .1 + ht * .42 + 34, '#ffd9a0'); }
    else if (i === 3) { const cyc = (u * 3) % 1, dip = Math.sin(cyc * Math.PI), coats = Math.min(8, 1 + Math.floor(u * 7.99)), by = H * .66; x.save(); x.translate(0, dip * H * .22); x.fillStyle = wax; x.fill(bl); shell(coats); x.restore(); g = x.createLinearGradient(0, by, 0, H); g.addColorStop(0, '#c9d3dc'); g.addColorStop(1, '#8796a3'); fR(x, g, W * .08, by, W * .84, H - by); fR(x, '#ffffff40', W * .08, by, W * .84, 3);
      for (let k = 0; k < 40; k++) { const px = W * .2 + hsh(k) * W * .6, py = ((t * 90 + hsh(k + 5) * H) % (by - 10)); fR(x, '#e8e1d2aa', px, py, 2, 2); } lab('coat ' + coats + ' of 8', 12, 22); lab('ceramic slurry', W * .1, by + 22, '#0b0d11'); }
    else if (i === 4) { fR(x, '#ffffff10', 12, 12, W - 24, H - 24); x.fillStyle = wax; x.globalAlpha = 1 - ez(u); x.fill(bl); x.globalAlpha = 1; core(); shell(8);
      for (let k = 0; k < 8; k++) { const py = top + ht + ((t * 120 + k * 40) % (H - top - ht)); x.fillStyle = wax; x.globalAlpha = (1 - u) * .9; cir(x, cx + (k % 3 - 1) * 6, py, 4); } x.globalAlpha = 1;
      for (let k = 0; k < 10; k++) { const py = H - ((t * 40 + k * 37) % H), px = W * .15 + hsh(k) * W * .7; x.fillStyle = 'rgba(255,255,255,.08)'; cir(x, px, py, 14 + 10 * hsh(k + 2)); } lab('steam autoclave', 20, 28); }
    else if (i === 5) { const k = ez(u); g = x.createRadialGradient(cx, H / 2, 10, cx, H / 2, W * .6); g.addColorStop(0, `rgba(255,120,40,${.45 * k})`); g.addColorStop(1, 'rgba(255,80,20,0)'); fR(x, g, 0, 0, W, H); core(); shell(8, ramp(400 + 600 * k));
      sS(x, 'rgba(255,200,140,.25)', 2); for (let q = 0; q < 5; q++) { x.beginPath(); for (let yy = 0; yy < H * .3; yy += 6) x.lineTo(W * (.2 + q * .15) + 4 * Math.sin(yy / 10 + t * 4 + q), H * .35 - yy); x.stroke(); } lab('kiln, about 1,000 °C', 20, 28, '#ffd9a0'); }
    else if (i === 6) { const k = ez(u / .9); shell(8, '#d8cdb8'); x.save(); x.clip(bl); fR(x, '#ffd37a', 0, top + ht * (1 - k), W, H); x.shadowColor = '#ffb347'; x.restore(); core();
      x.save(); x.translate(W * .14, top - 4); x.rotate(-.5 * ez(u * 3)); fR(x, '#5b6270', -26, -22, 52, 34); fR(x, '#ffe8a8', -22, -20, 44, 8); x.restore();
      if (u < .95) { x.save(); x.shadowColor = '#ffcf6a'; x.shadowBlur = 16; sS(x, '#fff1c2', 5); x.beginPath(); x.moveTo(W * .14 + 22, top - 10); x.quadraticCurveTo(cx - wd * .1, top - 30, cx, top + 4); x.stroke(); x.restore(); } lab('vacuum: no air to burn the metal', 12, H - 22); }
    else if (i === 7) { const s = Math.min((H - 30) / 230, W * .5 / 100), V = { s, ox: cx - 50 * s, oy: H - 22 }, f = .08 + .9 * ez(u); if (!draw.sol || draw.sol.k !== W + 'x' + H) { const o = D_.createElement('canvas'); o.width = W; o.height = H; paintGrains(o.getContext('2d'), run, V); o.k = W + 'x' + H; draw.sol = o; } castScene(x, W, H, V, 'sx', run, f, t, draw.sol, null, {}); lab('hot zone', 12, 22, '#ffd9a0'); lab('grains alive: ' + run.at(f * XS.CAST_H), W - 170, H - 22); }
    else if (i === 8) { const k = ez(u); metal(); core(); x.save(); x.lineJoin = 'round'; for (let q = 0; q < 18; q++) { const a = q / 18 * 6.283, r = k * W * .45; x.save(); x.translate(cx + Math.cos(a) * r, H * .5 + Math.sin(a) * r * .8); x.rotate(k * (hsh(q) - .5) * 4); x.fillStyle = q % 2 ? '#cfc6b4' : '#e8e1d2'; x.globalAlpha = 1 - k * .6; x.fillRect(-10, -6, 20 + 10 * hsh(q + 1), 12); x.restore(); } x.restore(); if (k < .2) shell(8); lab('shell knocked off; core leached out', 12, H - 22); }
    else if (i === 9) { g = x.createRadialGradient(cx, H / 2, 10, cx, H / 2, W * .6); g.addColorStop(0, 'rgba(255,120,40,.35)'); g.addColorStop(1, 'rgba(255,80,20,0)'); fR(x, g, 0, 0, W, H); metal(.9);
      const R = Math.min(W, H) * .2, ix = W - R - 16, iy = R + 16; x.save(); x.beginPath(); x.arc(ix, iy, R, 0, 7); x.fillStyle = '#1f6f78'; x.fill(); x.clip(); const sz = u < .5 ? (1 - u * 2) : (u - .5) * 2; for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) { const irr = u < .5 ? .5 + hsh(a * 5 + b) : 1, w2 = R * .3 * sz * irr; fR(x, '#e8c98a', ix - R + (a + .5) * R * .4 - w2 / 2, iy - R + (b + .5) * R * .4 - w2 / 2, w2, w2); } x.restore(); sS(x, '#f4f1ea', 2); x.beginPath(); x.arc(ix, iy, R, 0, 7); x.stroke();
      lab(u < .5 ? 'γ′ dissolving' : 'even cubes re-grow', ix - R, iy + R + 18, '#ffd9a0'); lab(fmt(u < .5 ? 20 + 2600 * u : 1300 - (u - .5) * 300) + ' °C', 12, 22, '#ffd9a0'); }
    else if (i === 10) { fR(x, '#05070a', 0, 0, W, H); x.fillStyle = '#b8bec8'; x.globalAlpha = .9; x.fill(bl); x.globalAlpha = 1; x.save(); x.clip(bl); sS(x, '#5c6470', wd * .05); x.beginPath(); x.moveTo(cx - wd * .18, top + ht * .66); x.lineTo(cx - wd * .18, top + ht * .1); x.lineTo(cx - wd * .02, top + ht * .1); x.lineTo(cx - wd * .02, top + ht * .58); x.lineTo(cx + wd * .14, top + ht * .58); x.lineTo(cx + wd * .14, top + ht * .08); x.stroke(); x.restore();
      const sy = top + (ht + 20) * ((u * 1.4) % 1); fR(x, 'rgba(140,220,255,.25)', 0, sy - 3, W, 6);
      const R = Math.min(W, H) * .17, ix = W - R - 16, iy = H - R - 16; x.fillStyle = '#0d1014'; cir(x, ix, iy, R); x.strokeStyle = '#f4f1ea55'; x.stroke(); for (let q = 0; q < 16; q++) { const a = q / 16 * 6.283 + .1, r = R * (.35 + .5 * (q % 2)); x.fillStyle = `rgba(200,240,255,${ez(u * 2 - q / 16)})`; cir(x, ix + Math.cos(a) * r, iy + Math.sin(a) * r, 2.5); } lab('Laue spots: ⟨001⟩ check', ix - R, iy - R - 16); lab('radiograph', 12, 22); }
    else { metal(); x.save(); x.clip(bl); fR(x, '#efe6d2', 0, 0, W, top + ht * .62 * sstep(.55, 1, u)); x.restore(); core();
      const n = Math.floor(clamp(u / .55, 0, 1) * 9); for (let q = 0; q < 9; q++) { const hx = cx - wd * .3 + 7 + q * 1.2, hy = top + 18 + q * ht * .06; if (q < n) { x.fillStyle = '#111'; cir(x, hx, hy, 2.6); } if (q === n && u < .55) { x.save(); x.shadowColor = '#7fd0ff'; x.shadowBlur = 12; sS(x, '#bfe9ff', 2); x.beginPath(); x.moveTo(W, 0); x.lineTo(hx, hy); x.stroke(); x.restore(); } } lab(u < .55 ? 'laser drills cooling holes' : 'ceramic coat sprayed on', 12, 22, u < .55 ? '#bfe9ff' : '#efe6d2'); }
  }
  go(0); if (ctx.lab && !S.rm) { play = 1; setP(); loop(); }
  const rd = () => cv.draw(); rd.el = box; REDRAW.add(rd);
}
SIMS.steps = { t: 'Lost-wax casting in twelve steps', goal: 'Watch how a hollow single-crystal blade is made, scene by scene.', mini: 1, where: 'x10', kw: 'investment casting lost wax core shell', mount(host, ctx) { castSteps(host, ctx); } };

SIMS.cast = { t: 'Casting a single crystal', goal: 'Grow the blade from a chill plate, then let the pigtail choose one grain.', lab: 1, where: 'x4', data: 'Illustrative model: thresholds are teaching values, the physics is real. λ₁ = 900·G^−0.5·v^−0.25 µm [illustrative].', kw: 'single crystal casting grain selector pigtail withdrawal gradient stray grain freckle bridgman',
  how: `<p>Front tracking. About 60 grains nucleate on the chill plate, each with a misorientation θ between 0° and 45° (colour: teal is well aligned, through gold and plum to slate at 45°; the hatching runs along each grain's ⟨001⟩). Every grain boundary drifts towards the worse-aligned neighbour at <span class="eqi">dx/dy = min(0.6, (θ<sub>worse</sub> − θ<sub>better</sub>)/30°)</span>, the spec's row-by-row probability rule in smooth form; walls cut off any grain they meet. The spiral selector's sideways turns cut off all but one. Defects: <b>stray grains</b> if G/v &lt; 0.4 (the liquid ahead of the front undercools), <b>freckles</b> if λ₁ &gt; 520 µm (slow and shallow: buoyant liquid channels), <b>corner strays</b> on the platform if v &gt; 9 mm/min.</p>`,
  mount(host, ctx) {
    const tabs = h('div', { cls: 'tabs' }), pane = h('div'); host.append(tabs, pane);
    let cur = 'e2'; [['e2', 'Grow the crystal'], ['e1', 'The twelve-step story']].forEach(([k, n]) => { const b = h('button', { role: 'tab', 'aria-selected': String(k === cur) }, n); b.onclick = () => { cur = k; $$('button', tabs).forEach(x => x.setAttribute('aria-selected', String(x === b))); pane.innerHTML = ''; k === 'e1' ? castSteps(pane, ctx) : e2(); }; tabs.appendChild(b); });
    e2();
    function e2() {
      const st = { mode: 'sx', v: 3, G: 3, front: ctx.lab ? 0 : .46, play: 0, seed: 3, view: 'all', hi: null };
      const g = h('div', { cls: 'grid2 castg' + (!ctx.lab || pane.clientWidth < 720 ? ' one' : '') }); pane.appendChild(g); const L = h('div'), R = h('div'); g.append(L, R);
      const mrow = h('div', { cls: 'row cx' }); L.appendChild(mrow);
      segc(mrow, [['eq', 'Equiaxed'], ['ds', 'Directional'], ['sx', 'Single crystal']], st.mode, v => { st.mode = v; st.hi = null; build(); });
      segc(mrow, [['all', 'Whole mould'], ['sel', 'Selector close-up']], st.view, v => { st.view = v; sol = null; show(); });
      const cv = Canvas(L, w => Math.round(Math.min(ctx.lab ? 560 : 470, Math.max(420, w * 1.05))), draw, 'Mould section in the furnace with grains growing upward');
      cv.wrap.classList.add('pan', 'stage2'); let vis = 1; try { new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) cv.draw(); }).observe(cv.wrap); } catch (e) {}
      const cr = h('div', { cls: 'row cx' }); L.appendChild(cr);
      const pb = h('button', { cls: 'btn-p' }, ico('play') + 'Withdraw'), rb = h('button', { cls: 'btn-os' }, ico('reset') + 'New melt'); cr.append(pb, rb);
      const fs = slider(L, { label: 'Withdrawn', min: 0, max: 80, step: .5, value: st.front * 80, fmt: v => fmt(v, 0) + ' mm', on: v => { st.front = v / 80; stop(); show(); } });
      pb.onclick = () => { if (st.play) return stop(); if (st.front >= 1) st.front = 0; st.play = 1; pb.innerHTML = ico('pause') + 'Pause'; let last = now(); const step = () => { if (!st.play || !host.isConnected) return; const t = now(); st.front = Math.min(1, st.front + (t - last) / (S.rm ? 1500 : 11000)); last = t; fs.set(st.front * 80, true); show(); if (st.front < 1) requestAnimationFrame(step); else stop(); }; requestAnimationFrame(step); };
      function stop() { st.play = 0; pb.innerHTML = ico('play') + 'Withdraw'; }
      rb.onclick = () => { st.seed = (st.seed * 7 + 3) % 997; st.hi = null; build(); };
      cv.cv.addEventListener('click', e => { if (!run || st.mode === 'eq') return; const p = cv.pos(e), V = view(cv.w, cv.h), u = (p.x - V.ox) / V.s, y = (V.oy - p.y) / V.s; if (y > st.front * XS.CAST_H) return; const row = Math.round(y / run.DY); const o = run.segs.find(o => { const i = row - Math.round(o.h[0][0] / run.DY); return i >= 0 && i < o.h.length && o.h[i][1] <= u && o.h[i][2] >= u; }); st.hi = o ? o.g : null; show(); });
      const ctl = h('div', { cls: 'ctl' }); R.appendChild(ctl);
      const vs = slider(ctl, { label: 'Withdrawal v', min: 1, max: 12, step: .5, value: st.v, fmt: v => fmt(v, 1) + ' mm/min', on: v => { st.v = v; build(); } });
      const gs = slider(ctl, { label: 'Gradient G', min: 1, max: 10, step: .5, value: st.G, fmt: v => fmt(v, 1) + ' K/mm', on: v => { st.G = v; build(); } });
      const map = Chart(R, { h: ctx.lab ? 250 : 220, x: { min: 1, max: 12, label: 'Withdrawal rate v, mm/min' }, y: { min: 1, max: 10, label: 'Gradient G, K/mm' }, aria: 'Safe casting window in G and v',
        readout: (x, y) => fmt(x, 1) + ' mm/min, ' + fmt(y, 1) + ' K/mm', onPtr: (x, y, t) => { if (t === 'down' || t === 'drag') { st.v = Math.round(clamp(x, 1, 12) * 2) / 2; st.G = Math.round(clamp(y, 1, 10) * 2) / 2; vs.set(st.v, true); gs.set(st.G, true); build(); } },
        draw: c => { const xs = []; for (let v = 1; v <= 12.01; v += .25) xs.push(v); c.clipOn();
          c.fillPoly([[1, 0], [12, 0], [12, 11], [1, 11]], '#2e9e6b1c');
          c.fillPoly(xs.map(v => [v, 0.4 * v]).concat([[12, 0], [1, 0]]), '#d1495b30'); c.fillPoly(xs.map(v => [v, Math.pow(900 / 520, 2) / Math.sqrt(v)]).concat([[12, 0], [1, 0]]), '#8a5a8c40'); c.fillPoly([[9, 0], [12, 0], [12, 11], [9, 11]], '#d1495b22');
          c.line([[4, 1], [4, 10]], c.C.ink3, 1, [4, 4]); c.clipOff();
          c.label('stray grains', c.X(7.4), c.Y(2), c.C.ink2); c.label('freckles', c.X(1.2), c.Y(1.5), c.C.ink2); c.label('corners', c.X(9.2), c.Y(9.2), c.C.ink2); c.label('≤ 20 min →', c.X(4.2), c.Y(9.4), c.C.ink2); c.label('safe window', c.X(4.5), c.Y(6.6), '#2e9e6b');
          c.dot(c.X(st.v), c.Y(st.G), 9, '#ff4f0040'); c.dot(c.X(st.v), c.Y(st.G), 6, c.C.acc); } });
      const ro = readouts(R, [['n', 'Grains: chill → neck → selector → top'], ['th', 'Winner off axis', 1], ['lam', 'Arm spacing λ₁'], ['t', 'Withdrawal time'], ['gv', 'Cooling rate G·v']]);
      const verdict = h('p', { cls: 'cap1 verd', 'aria-live': 'polite' }); R.appendChild(verdict);
      const ch = challenge(R, 'cast20', 'Cast a good single crystal in under 20 minutes of withdrawal.');
      predict(L, 'Take the spiral away (Directional). How many grains reach the top?', ['one', 'a handful', 'all 60'], 1, 'Competitive growth buries the badly aligned grains, but several good ones survive side by side. That is a directionally solidified blade: boundaries only along the pull. Only the selector\'s sideways turns leave one.', 'cast1');
      let run = null, eqs = null, sol = null, solK = '';
      function view(W, H) { if (st.view === 'sel' && st.mode !== 'eq') { const s = (H - 40) / 112; return { s, ox: W / 2 - 50 * s + (W > 420 ? 30 : 0), oy: H - 34 + 0 * s, y0: 0 }; } const s = Math.min((H - 46) / XS.CAST_H, (W - 110) / 104); return { s, ox: Math.max(100, (W - 100 * s) / 2 + 30), oy: H - 34 }; }
      function build() {
        run = st.mode === 'eq' ? null : XS.castGrow(st.mode, st.G, st.v, st.seed); sol = null; eqs = null;
        if (st.mode === 'eq') { const rn = lnPrng(st.seed + 5), pts = []; while (pts.length < 150) { const y = rn() * XS.CAST_H, m = XS.mould(y, 'eq'), u = rn() * 100; if (u > m[0] && u < m[1]) { const dw = Math.min(u - m[0], m[1] - u, y + 2); pts.push({ x: u, y, th: rn() * 90 - 45, id: pts.length, t0: .02 + .55 * clamp(dw / 30, 0, 1) + .2 * rn() }); } } eqs = pts; }
        show();
      }
      function eqCells(V) { // Voronoi cells by half-plane clipping, in screen space
        const X = u => V.ox + u * V.s, Y = y => V.oy - y * V.s;
        eqs.forEach(s => { let poly = [[-10, 0], [110, 0], [110, 230], [-10, 230]].map(q => [X(q[0]), Y(q[1])]); const px = X(s.x), py = Y(s.y);
          eqs.forEach(o => { if (o === s) return; const qx = X(o.x), qy = Y(o.y), mx = (px + qx) / 2, my = (py + qy) / 2, nx = qx - px, ny = qy - py; const side = p => (p[0] - mx) * nx + (p[1] - my) * ny; const out = []; for (let k = 0; k < poly.length; k++) { const a = poly[k], b = poly[(k + 1) % poly.length], sa = side(a), sb = side(b); if (sa <= 0) out.push(a); if (sa * sb < 0) { const t = sa / (sa - sb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } poly = out; });
          const p = new Path2D(); poly.forEach((q, k) => k ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath(); s.p = p; });
      }
      function draw(x, c) {
        if (!run && !eqs) return; const W = c.w, H = c.h, V = view(W, H), k = W + 'x' + H + st.view + st.mode;
        if (run && (!sol || solK !== k)) { sol = D_.createElement('canvas'); sol.width = W; sol.height = H; paintGrains(sol.getContext('2d'), run, V); solK = k; }
        if (eqs && (!eqs.k || eqs.k !== k)) { eqCells(V); eqs.k = k; }
        x.clearRect(0, 0, W, H); castScene(x, W, H, V, st.mode, run, st.front, now() / 1000, sol, eqs, { hi: st.hi || (run && st.mode === 'sx' && st.front * XS.CAST_H > 95 ? run.win : null) });
        const Y = y => V.oy - y * V.s, X = u => V.ox + u * V.s, f = st.front;
        const chip = (s, lx, yy, col, al) => { x.font = '600 14px "Inter Tight",system-ui,sans-serif'; x.textBaseline = 'middle'; x.textAlign = 'left'; const w = x.measureText(s).width; if (al) lx -= w; fR(x, 'rgba(11,13,17,.8)', lx - 6, yy - 12, w + 12, 24); x.fillStyle = col || '#f4f1ea'; x.fillText(s, lx, yy); return w; };
        const tag = (s, y, col) => { const m = XS.mould(y, st.mode), yy = Y(y); if (yy < 80 || yy > H - 14) return; x.font = '600 14px "Inter Tight",system-ui,sans-serif'; const w = x.measureText(s).width; if (X(m[0]) - 8 > w + 24) { sS(x, 'rgba(244,241,234,.45)', 1); x.beginPath(); x.moveTo(w + 20, yy); x.lineTo(X(m[0]) - 8, yy); x.stroke(); } chip(s, 12, yy, col); };
        tag('starter', 12); if (st.mode === 'sx') tag('pigtail', 64, '#ffd9a0'); if (st.view === 'all' || st.mode !== 'sx') { tag('aerofoil', 138); tag('platform', 181); }
        const n = st.mode === 'eq' ? null : run.at(f * XS.CAST_H);
        fR(x, 'rgba(11,13,17,.8)', 8, 8, 150, 60); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillStyle = '#f4f1ea'; x.font = '600 30px "JetBrains Mono",monospace'; x.fillText(n == null ? (f < .99 ? 'many' : '~150') : String(n), 18, 42); x.font = '500 14px "Inter Tight",system-ui,sans-serif'; x.fillStyle = '#f4f1eacc'; x.fillText(st.mode === 'eq' ? 'grains, all over' : 'grains at the front', 18, 60);
        if (run && st.mode === 'sx' && f > .97) { const m = XS.mould(150, 'sx'); chip('the winner: ' + fmt(Math.abs(run.win.th), 0) + '° off axis', Math.min(X(m[1]) + 14, W - 200), Y(150), '#ffb27a'); }
        if (st.mode !== 'eq') { const yb = Y(f * XS.CAST_H); if (yb > 96 && yb < H - 40) { chip('cold zone', W - 12, yb + 24, '#9fb1c4', 1); chip('hot zone ~1,500 °C', W - 12, yb - 22, '#ffd9a0', 1); } }
        x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.fillStyle = '#f4f1eacc'; x.font = '500 14px "JetBrains Mono",monospace'; x.fillText(st.mode === 'eq' ? 'cooling ' + fmt(f * 100) + '%' : '↓ ' + fmt(f * 80) + ' mm', X(58), H - 10);
        cancelAnimationFrame(draw.raf); if (vis && !st.play && !S.rm && host.isConnected) draw.raf = requestAnimationFrame(() => cv.draw());
      }
      function show() {
        const d = XS.castDefects(st.G, st.v), tmin = 80 / st.v, sx = st.mode === 'sx', cn = run ? run.counts : null;
        ro.set('n', cn ? cn.join(' → ') : 'hundreds, all over');
        ro.set('th', run && sx && cn[3] === 1 ? fmt(Math.abs(run.win.th), 0) + '°' : '—'); ro.set('lam', fmt(d.lam) + ' µm'); ro.set('t', fmt(tmin, 0) + ' min'); ro.set('gv', fmt(st.G * st.v, 0) + ' K/min');
        const done = st.front >= .999, nTop = cn ? cn[3] : 99;
        const bad = []; if (st.mode !== 'eq') { if (d.stray) bad.push('<b>stray grains</b> (red dashes): G/v = ' + fmt(st.G / st.v, 2) + ' is below 0.4, so the liquid ahead of the front undercools and new grains nucleate'); if (d.freckle) bad.push('<b>freckles</b> (dark chains): slow and shallow (λ₁ ' + fmt(d.lam) + ' µm) lets buoyant liquid channel upward'); if (d.corner) bad.push('<b>corner strays</b> on the platform: too fast for the overhangs'); }
        let v;
        if (st.hi && run && !(sx && st.hi === run.win && !done)) { const o = run.segs.filter(o => o.g === st.hi), top = Math.max(...o.map(o => o.h[o.h.length - 1][0])); v = `<b>This grain: ${fmt(Math.abs(st.hi.th), 0)}° off axis${st.hi.stray ? ', a stray' : ''}.</b> ${st.hi === run.win ? 'The winner: it fills the blade.' : top >= XS.CAST_H - 1 ? 'It reached the top.' : `Buried ${fmt(top / XS.CAST_H * 80, 0)} mm up, ${top < 30 ? 'by better-aligned neighbours' : top < 95 ? 'by the selector walls' : 'by its neighbours'}.`} Tap another grain.`; }
        else if (!done) v = st.mode === 'eq' ? 'No chill and no withdrawal: the mould cools from every wall at once, so grains start everywhere. Press <b>Withdraw</b> to cool it.' : `The mould sinks out of the hot zone; the front stays at the baffle and climbs up the casting. Watch the count: <b>${run.at(st.front * XS.CAST_H)}</b> ${run.at(st.front * XS.CAST_H) === 1 ? 'grain' : 'grains'} alive. Tap any grain to follow it.`;
        else if (st.mode === 'eq') v = 'Equiaxed: about 150 grains, boundaries facing the load in every direction. Fine for a cool part; weak in creep at 1,000 °C.';
        else if (st.mode === 'ds') v = `Directional: ${nTop} columnar grains, boundaries along the pull and none across it. ${bad.length ? 'But: ' + bad.join('; ') + '.' : 'Good DS casting.'}`;
        else v = bad.length ? 'Scrap. ' + bad.join('; ') + '.' : nTop === 1 ? `<b>Good single crystal</b>, ${fmt(Math.abs(run.win.th), 0)}° off axis (spec limit about 10–15° [approx]) in ${fmt(tmin, 0)} min.${tmin > 20 ? ' Now do it faster.' : ''}` : `${nTop} grains got through: try a new melt.`;
        verdict.innerHTML = v; verdict.classList.toggle('bad', done && bad.length > 0); verdict.classList.toggle('good', done && sx && !bad.length && nTop === 1);
        if (done && sx && !bad.length && nTop === 1 && Math.abs(run.win.th) <= 15 && tmin <= 20) ch.done('A clean single crystal in under 20 minutes.');
        cv.draw(); map.draw();
      }
      const rd = () => { sol = null; cv.draw(); map.draw(); }; rd.el = host; REDRAW.add(rd);
      build(); if (ctx.lab && !S.rm) setTimeout(() => { if (host.isConnected && !st.play && st.front === 0) pb.click(); }, 700);
    }
  }
};
/* ===== Sim H: NDT, find the crack ===== */
const NDT_TOOLS = { fpi: ['Fluorescent penetrant', 1, 'Whole part under violet light: surface-breaking cracks glow.'], ec: ['Eddy current', 4, 'Sweep the coil: a crack makes the trace loop.'], ut: ['Ultrasound', 3, 'Sweep the probe: echoes from front wall, back wall and anything between.'], xr: ['X-ray', 5, 'One shot: a shadow picture of thickness and density.'] };
const NDT_PARTS = [
  { n: 'Titanium fan-blade root', brief: 'Dovetail root, coated with dry-film lubricant. Look for fatigue cracks.', mat: 'Ti-6Al-4V (σ = 5.8×10⁵ S/m, sound 6,100 m/s)', sig: 5.8e5, shape: 'root', coat: 1, thick: 20,
    fl: [{ x: .36, y: .62, a: 1.2, d: 0, kind: 'surface fatigue crack', len: .1, see: { fpi: 'coat', ec: 1, ut: .6, xr: 0 } }], reject: 1,
    why: 'A 1.2 mm surface crack under the dry-film lubricant. Eddy current sees through the film. Penetrant cannot enter a crack painted over: strip the coating first. Ultrasound (angle beam) can find it, less reliably. X-ray misses tight cracks.' },
  { n: 'Nickel disc bore', brief: 'Bore section of an HP disc, 30 mm thick. Look for anything inside.', mat: 'Nickel alloy (sound 5,800 m/s)', sig: 7.7e5, shape: 'bore', thick: 30,
    fl: [{ x: .55, y: .45, a: 0.5, d: 12, kind: 'subsurface inclusion at 12 mm depth', len: .03, see: { fpi: 0, ec: 0, ut: 1, xr: 0 } }], reject: 1,
    why: 'A 0.5 mm inclusion 12 mm down. Only ultrasound reaches it: penetrant needs an opening, eddy currents die out within a millimetre, and 0.5 mm is under 2% of 30 mm for X-ray.' },
  { n: 'Cast turbine blade', brief: 'Hollow single-crystal blade. Check the cooling passages and walls.', mat: 'Single-crystal nickel', sig: 7.7e5, shape: 'blade', thick: 2,
    fl: [{ x: .44, y: .38, a: 3, d: 1, kind: 'shifted core: thin wall', len: .12, see: { fpi: 0, ec: 0, ut: .9, xr: 1 } }, { x: .58, y: .55, a: 4, d: 1, kind: 'blocked cooling passage', len: .1, see: { fpi: 0, ec: 0, ut: 0, xr: 1 } }], reject: 1,
    why: 'A shifted core (thin wall) and a blocked passage. X-ray shows both as density changes; ultrasound measures the thin wall but cannot see a blocked channel. Surface methods see nothing wrong.' },
  { n: 'Disc bolt hole', brief: 'Bolt hole in a disc web. Corner cracks start here.', mat: 'Nickel alloy', sig: 7.7e5, shape: 'hole', thick: 12,
    fl: [{ x: .61, y: .5, a: 0.5, d: 0, kind: '0.5 mm corner crack in the bolt hole', len: .04, see: { fpi: .4, ec: 1, ut: .3, xr: 0 } }], reject: 1,
    why: 'A 0.5 mm corner crack: below penetrant\'s reliable size (a₅₀ ≈ 0.8 mm). A rotating eddy-current probe inside the hole is the standard. Delta 1288 (1996) was a drilling-damaged bolt hole in a titanium fan hub that penetrant missed.' },
  { n: 'Composite fan blade', brief: 'Carbon/epoxy fan blade after a bird strike. Surface looks fine.', mat: 'CFRP (sound through thickness ≈ 3,000 m/s)', sig: 0, shape: 'comp', thick: 15,
    fl: [{ x: .48, y: .35, a: 25, d: 4, kind: 'delamination 4 mm deep', len: .14, see: { fpi: 0, ec: 0, ut: 1, xr: .15 } }], reject: 1,
    why: 'A delamination between plies. Ultrasound (a C-scan) sees it as an early echo; a tap test sounds dull there. Eddy currents need a conductor; X-ray barely sees a gap parallel to the beam.' }
];

SIMS.ndt = { t: 'NDT: find the crack', goal: 'Five parts, four tools, a time budget. Find the flaw, mark it, then sentence the part.', lab: 1, where: 'x12', data: 'POD curves are illustrative: POD(a) = 1/(1+exp(−(ln a − ln a₅₀)/s)).', kw: 'non destructive testing penetrant eddy current ultrasound x-ray pod a90/95 inspection',
  how: `<p>Each tool has its own physics view and its own blind spots. Every sweep over a flaw rolls against the probability of detection <span class="eqi">POD(a) = 1/(1 + exp(−(ln a − ln a₅₀)/s))</span> with (a₅₀, s): penetrant (0.8 mm, 0.35), eddy current (0.4 mm, 0.30), ultrasound (0.6 mm, 0.35); X-ray sees about 2% of section thickness. Eddy-current skin depth <span class="eqi">δ = 1/√(πfμ₀σ)</span>; ultrasound depth = v·t/2. Score: +150 for each flaw you mark, +100 for the right call backed by a mark, +10 a minute saved, −100 for passing a flawed part. A reject with no evidence scores nothing: scrapping good parts on a hunch costs real money.</p>`,
  mount(host, ctx) {
    const st = { round: 0, tool: 'ec', mins: 12, marks: [], seen: {}, fpi: 0, xr: 0, strip: 0, f: 2e6, done: 0, score: 0, log: [], hist: [] };
    const hud = h('div', { cls: 'ndthud' }); host.appendChild(hud);
    const head = h('p', { cls: 'cap1', 'aria-live': 'polite' }); host.appendChild(head);
    const g = h('div', { cls: 'grid2 ndtg' + (!ctx.lab || host.clientWidth < 720 ? ' one' : '') }); host.appendChild(g); const L = h('div'), R = h('div'); g.append(L, R);
    const tray = h('div', { cls: 'chips cx ndtt' }); L.appendChild(tray);
    const TC = { fpi: '#b6ff3c', ec: '#5dffa8', ut: '#5db7ff', xr: '#c8ccd4' };
    Object.keys(NDT_TOOLS).forEach(k => { const b = h('button', { cls: 'chip', 'data-k': k }, `<i class="td" style="background:${TC[k]}"></i>${{ fpi: 'Penetrant', ec: 'Eddy current', ut: 'Ultrasound', xr: 'X-ray' }[k]} <span class="tm">${NDT_TOOLS[k][1]} min</span>`); b.onclick = () => pick(k); tray.appendChild(b); });
    const mk = h('button', { cls: 'chip', 'aria-pressed': 'false' }, ico('pin') + 'Mark a flaw'); tray.appendChild(mk);
    mk.onclick = () => { st.mark = !st.mark; mk.setAttribute('aria-pressed', String(!!st.mark)); tip.textContent = st.mark ? 'Tap the part where you think the flaw is. Tap a mark again to remove it.' : NDT_TOOLS[st.tool][2]; };
    const bench = Canvas(L, w => Math.round(Math.min(ctx.lab ? 400 : 320, Math.max(280, w * .72))), drawBench, 'Inspection bench with the part');
    bench.wrap.classList.add('stage2');
    const tip = h('p', { cls: 'cap1' }); L.appendChild(tip);
    const act = h('div', { cls: 'row cx' }); L.appendChild(act);
    const inst = Canvas(R, ctx.lab ? 230 : 200, drawInst, 'Instrument display'); inst.wrap.classList.add('stage2', 'pan');
    const fsl = slider(R, { label: 'EC frequency', min: 5, max: 6.78, step: .01, value: Math.log10(2e6), fmt: v => fmt(Math.pow(10, v) / 1e6, 2) + ' MHz', on: v => { st.f = Math.pow(10, v); upd(); } });
    const ro = readouts(R, [['d', 'Skin depth δ'], ['n', 'Marks placed']]);
    const sent = h('div', { cls: 'row' }); R.appendChild(sent);
    const pass = h('button', { cls: 'btn-os' }, 'Pass the part'), rej = h('button', { cls: 'btn-p' }, 'Reject the part'); sent.append(pass, rej);
    const res = h('div', { 'aria-live': 'polite' }); R.appendChild(res);
    pass.onclick = () => sentence(0); rej.onclick = () => sentence(1);
    const P = () => NDT_PARTS[st.round];
    let probe = null, stroke = null, trace = [], ascan = null, fpiT = 0, xrT = 0, revT = 0, raf = 0, path = [];
    const noise = D_.createElement('canvas'); noise.width = noise.height = 96; { const n = noise.getContext('2d'), id = n.createImageData(96, 96), r = lnPrng(5); for (let k = 0; k < id.data.length; k += 4) { const v = r() * 255; id.data[k] = id.data[k + 1] = id.data[k + 2] = v; id.data[k + 3] = 40; } n.putImageData(id, 0, 0); }
    function pick(k) { if (st.done) return; st.tool = k; st.mark = false; mk.setAttribute('aria-pressed', 'false'); $$('.chip[data-k]', tray).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === k))); tip.textContent = NDT_TOOLS[k][2]; act.innerHTML = '';
      if (k === 'fpi') { const b = h('button', { cls: 'btn-p' }, 'Penetrant, wash, develop, UV (1 min)'); b.onclick = () => { if (!spend(1)) return; st.fpi = 1; fpiT = now(); roll('fpi'); anim(3200); }; act.appendChild(b); if (P().coat && !st.strip) { const s2 = h('button', { cls: 'btn-os' }, 'Strip the coating (2 min)'); s2.onclick = () => { if (!spend(2)) return; st.strip = 1; st.fpi = 0; s2.remove(); toast('Coating stripped: penetrant can reach the surface now.'); bench.draw(); }; act.appendChild(s2); } }
      if (k === 'xr') { const b = h('button', { cls: 'btn-p' }, 'Expose a radiograph (5 min)'); b.onclick = () => { if (!spend(5)) return; st.xr = 1; xrT = now(); roll('xr'); anim(1800); }; act.appendChild(b); }
      fsl.el.style.display = k === 'ec' ? '' : 'none'; bench.draw(); inst.draw(); upd(); }
    function spend(m) { if (st.mins < m) { toast('Not enough inspection minutes left. Sentence the part.'); return false; } st.mins -= m; upd(); return true; }
    function pod(tool, f) { const s = f.see[tool]; if (!s) return 0; if (s === 'coat') return st.strip ? XS.pod(f.a, .8, .35) : 0; if (tool === 'xr') return f.a / P().thick > .02 ? .95 * s : .05; const pp = XS.POD[tool]; let p = XS.pod(f.a, pp[0], pp[1]) * s; if (tool === 'ec' && f.d > 0) { const dl = XS.skin(st.f, P().sig || 1) * 1e3; p *= Math.exp(-f.d / dl); } return p; }
    function roll(tool) { P().fl.forEach((f, i) => { const p = pod(tool, f), hit = Math.random() < p; st.log.push([tool, f.a, hit ? 1 : 0, p]); if (hit) st.seen[tool + i] = 1; }); }
    function anim(ms) { cancelAnimationFrame(raf); const t0 = now(), tick = () => { bench.draw(); inst.draw(); if (host.isConnected && now() - t0 < ms) raf = requestAnimationFrame(tick); }; tick(); }
    const toPart = p => [(p.x - bx) / bw, (p.y - by) / bh]; let bx = 0, by = 0, bw = 1, bh = 1;
    bench.cv.addEventListener('pointerdown', e => { if (st.done) return; const p = bench.pos(e), q = toPart(p);
      if (st.mark) { const j = st.marks.findIndex(m => Math.hypot((m[0] - q[0]) * bw, (m[1] - q[1]) * bh) < 18); if (j >= 0) st.marks.splice(j, 1); else if (q[0] > 0 && q[0] < 1 && q[1] > 0 && q[1] < 1) st.marks.push(q); upd(); bench.draw(); return; }
      if (st.tool === 'ec' || st.tool === 'ut') { if (!spend(NDT_TOOLS[st.tool][1])) return; stroke = { tool: st.tool, rolled: {} }; trace = []; path = []; try { bench.cv.setPointerCapture(e.pointerId); } catch (_) {} move(p); } });
    bench.cv.addEventListener('pointermove', e => { const p = bench.pos(e); probe = p; if (stroke) move(p); else bench.draw(); });
    const end = () => { if (stroke) { stroke = null; bench.draw(); inst.draw(); } };
    bench.cv.addEventListener('pointerup', end); bench.cv.addEventListener('pointercancel', end);
    bench.cv.addEventListener('pointerleave', () => { if (!stroke) { probe = null; bench.draw(); } });
    function move(p) { probe = p; const q = toPart(p), part = P(); let sigv = 0, depth = null; const off = !inside(q);
      part.fl.forEach((f, i) => { const R0 = 22 + f.len * bw * .5, d = Math.hypot((f.x - q[0]) * bw, (f.y - q[1]) * bh); if (d < R0) { if (!(i in stroke.rolled)) { const pp = pod(stroke.tool, f), hit = Math.random() < pp; stroke.rolled[i] = hit; st.log.push([stroke.tool, f.a, hit ? 1 : 0, pp]); if (hit) st.seen[stroke.tool + i] = 1; } if (stroke.rolled[i]) { sigv = Math.max(sigv, 1 - d / R0); depth = f.d; } } });
      path.push([q[0], q[1], sigv]); if (path.length > 400) path.shift();
      const ed = edgeDist(q); // lift-off near edges
      if (stroke.tool === 'ec') { const lo = off ? 1 : clamp(1 - ed / .05, 0, 1) * .8, ph = sigv * Math.PI; trace.push([-lo * .7 + sigv * .55 * Math.sin(ph * 1.2), -lo * .25 + sigv * .95 * Math.sin(ph) + (Math.random() - .5) * .02]); if (trace.length > 240) trace.shift(); }
      else ascan = { off, sig: sigv, depth, thick: part.thick, v: part.shape === 'comp' ? 3000 : part.shape === 'root' ? 6100 : 5800 };
      bench.draw(); inst.draw(); }
    function shape(x, X, Y, s) { const p = new Path2D();
      if (s === 'root') { p.moveTo(X(.38), Y(0)); p.quadraticCurveTo(X(.5), Y(-.03), X(.62), Y(0)); p.lineTo(X(.61), Y(.28)); p.lineTo(X(.88), Y(.3)); p.lineTo(X(.88), Y(.36)); p.lineTo(X(.6), Y(.38)); p.lineTo(X(.6), Y(.46)); p.lineTo(X(.8), Y(.9)); p.quadraticCurveTo(X(.8), Y(1), X(.72), Y(1)); p.lineTo(X(.28), Y(1)); p.quadraticCurveTo(X(.2), Y(1), X(.2), Y(.9)); p.lineTo(X(.4), Y(.46)); p.lineTo(X(.4), Y(.38)); p.lineTo(X(.12), Y(.36)); p.lineTo(X(.12), Y(.3)); p.lineTo(X(.39), Y(.28)); p.closePath(); }
      else if (s === 'bore') { const cx = X(.5), cy = Y(2.3), r1 = bh * 2.2, r0 = bh * 1.42, a = .27; p.arc(cx, cy, r1, -Math.PI / 2 - a, -Math.PI / 2 + a); p.arc(cx, cy, r0, -Math.PI / 2 + a * 1.25, -Math.PI / 2 - a * 1.25, true); p.closePath(); }
      else if (s === 'blade') { p.moveTo(X(.2), Y(.92)); p.bezierCurveTo(X(.14), Y(.4), X(.35), Y(.06), X(.55), Y(.05)); p.bezierCurveTo(X(.8), Y(.1), X(.86), Y(.5), X(.8), Y(.92)); p.closePath(); }
      else if (s === 'hole') { p.rect(X(.04), Y(.12), bw * .92, bh * .76); [.25, .5, .75].forEach(u => { p.moveTo(X(u) + bh * .14, Y(.5)); p.arc(X(u), Y(.5), bh * .14, 0, 6.283, true); }); }
      else { p.moveTo(X(.25), Y(.96)); p.bezierCurveTo(X(.13), Y(.5), X(.3), Y(.05), X(.62), Y(.03)); p.lineTo(X(.8), Y(.08)); p.bezierCurveTo(X(.7), Y(.4), X(.72), Y(.7), X(.76), Y(.96)); p.closePath(); }
      return p; }
    let SP = null; const inside = q => { if (!SP) return false; const k = bench.cv.width / bench.w; return SP.x.isPointInPath(SP.p, (bx + q[0] * bw) * k, (by + q[1] * bh) * k, 'evenodd'); };
    const edgeDist = q => { if (!SP) return 1; let d = 1; for (let k = 0; k < 8; k++) { const a = k * .785, r = .03; if (!inside([q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r])) d = Math.min(d, .02); } return d; };
    function drawBench(x, c) {
      const W = c.w, H = c.h, part = P(), t = now(), mode = st.tool === 'fpi' && st.fpi ? 'uv' : st.tool === 'xr' && st.xr ? 'film' : 'day';
      bw = Math.min(W - 48, (H - 40) * 1.3); bh = Math.min(H - 40, bw / 1.1); bx = (W - bw) / 2; by = (H - bh) / 2;
      const X = u => bx + u * bw, Y = v => by + v * bh, sp = shape(x, X, Y, part.shape); SP = { x, p: sp };
      const fpiP = clamp((t - fpiT) / 2600, 0, 1), uv = mode === 'uv' ? sstep(.62, .8, fpiP) : 0, film = mode === 'film' ? sstep(0, 1400, t - xrT) : 0;
      // the bench
      let g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1b2028'); g.addColorStop(1, '#10141a'); fR(x, g, 0, 0, W, H);
      sS(x, '#ffffff0b', 1); x.beginPath(); for (let k = 0; k < W; k += 24) { x.moveTo(k + .5, 0); x.lineTo(k + .5, H); } for (let k = 0; k < H; k += 24) { x.moveTo(0, k + .5); x.lineTo(W, k + .5); } x.stroke();
      // the part in daylight
      const base = { root: ['#6f7d8c', '#c6d2de'], bore: ['#7a6a55', '#d8c6a8'], blade: ['#7d5a33', '#e0b77d'], hole: ['#6e6355', '#cfc2ae'], comp: ['#1c1f24', '#454b55'] }[part.shape];
      g = x.createLinearGradient(bx, by, bx + bw * .9, by + bh); g.addColorStop(0, base[0]); g.addColorStop(.45, base[1]); g.addColorStop(.55, base[1]); g.addColorStop(1, base[0]);
      x.save(); x.shadowColor = '#000a'; x.shadowBlur = 18; x.shadowOffsetY = 8; x.fillStyle = g; x.fill(sp, 'evenodd'); x.restore();
      x.save(); x.clip(sp, 'evenodd');
      if (part.shape === 'comp') { sS(x, '#ffffff10', 2); for (let k = -20; k < 40; k++) { x.beginPath(); x.moveTo(X(k * .03), Y(1)); x.lineTo(X(k * .03 + .3), Y(0)); x.stroke(); } fR(x, '#9fb1c4', X(.1), 0, bw * .09, H); }
      if (part.shape === 'blade') { sS(x, '#00000022', 6); [.38, .5, .62].forEach(u => { x.beginPath(); x.moveTo(X(u), Y(.18)); x.lineTo(X(u), Y(.84)); x.stroke(); }); x.fillStyle = '#00000040'; for (let k = 0; k < 9; k++) { cir(x, X(.24 + k * .002), Y(.3 + k * .06), 2); } }
      if (part.shape === 'bore') { fR(x, '#ffffff14', 0, Y(.86), W, bh * .2); }
      if (part.coat && !st.strip) { fR(x, 'rgba(40,44,52,.55)', 0, Y(.4), W, bh); x.strokeStyle = '#ffffff10'; for (let k = 0; k < 30; k++) { x.beginPath(); x.moveTo(X(k * .04), Y(.4)); x.lineTo(X(k * .04 - .1), Y(1)); x.stroke(); } }
      // penetrant process: red-violet dye wash, wipe, white developer, then UV
      if (mode === 'uv') { if (fpiP < .35) { fR(x, `rgba(214,60,120,${.55 * sstep(0, .1, fpiP)})`, 0, 0, W, by + bh * clamp(fpiP / .25, 0, 1)); } else if (fpiP < .62) { x.fillStyle = `rgba(240,238,230,${.7 * sstep(.4, .55, fpiP)})`; x.fill(sp, 'evenodd'); } }
      x.restore();
      sS(x, '#ffffff30', 1.2); x.stroke(sp);
      // UV light: violet-black field, the part barely there, open cracks bleed out green-yellow
      if (uv > 0) { fR(x, `rgba(14,6,30,${.93 * uv})`, 0, 0, W, H); x.fillStyle = `rgba(70,40,130,${.45 * uv})`; x.fill(sp, 'evenodd'); sS(x, `rgba(170,130,255,${.6 * uv})`, 1.5); x.stroke(sp);
        x.save(); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
        if (!(part.coat && !st.strip)) { sS(x, `rgba(182,255,60,${.2 * uv})`, 3); x.stroke(sp); }
        part.fl.forEach((f, i) => { if (!st.seen['fpi' + i]) return; const bl = sstep(.75, 1, fpiP); x.shadowColor = '#b6ff3c'; x.shadowBlur = 8 + 14 * bl; sS(x, `rgba(200,255,90,${uv})`, 2 + 3 * bl); x.beginPath(); const x0 = X(f.x - f.len / 2), x1 = X(f.x + f.len / 2); x.moveTo(x0, Y(f.y)); for (let k = 1; k <= 8; k++) x.lineTo(lerp(x0, x1, k / 8), Y(f.y) + Math.sin(k * 2.3) * 3); x.stroke(); });
        x.restore(); }
      // radiograph: film is dark where X-rays got through; metal is light, less metal darker, more metal lighter
      if (film > 0) { x.save(); x.globalAlpha = film; fR(x, '#060708', 0, 0, W, H); g = x.createLinearGradient(bx, 0, bx + bw, 0); g.addColorStop(0, '#9aa1ab'); g.addColorStop(.5, '#d7dce2'); g.addColorStop(1, '#8d949e'); x.fillStyle = part.shape === 'comp' ? '#3a3f46' : g; x.fill(sp, 'evenodd');
        x.save(); x.clip(sp, 'evenodd'); if (part.shape === 'blade') { sS(x, '#4a5160', 9); [.38, .5, .62].forEach(u => { x.beginPath(); x.moveTo(X(u), Y(.18)); x.lineTo(X(u), Y(.84)); x.stroke(); }); }
        part.fl.forEach((f, i) => { if (!st.seen['xr' + i]) return; const bk = /blocked/.test(f.kind); x.fillStyle = bk ? '#e9edf2' : '#2a2f37'; x.filter = 'blur(2px)'; x.beginPath(); if (bk) x.rect(X(f.x) - 6, Y(f.y - .1), 12, bh * .2); else x.ellipse(X(f.x), Y(f.y), f.len * bw * .5, 7, 0, 0, 7); x.fill(); x.filter = 'none'; });
        x.restore(); x.globalAlpha = film * .9; fR(x, x.createPattern(noise, 'repeat'), 0, 0, W, H); x.restore(); }
      // sweep path and probe
      if ((st.tool === 'ec' || st.tool === 'ut') && path.length && !st.done) { path.forEach(q => { fR(x, q[2] > 0 ? 'rgba(255,79,0,.6)' : 'rgba(255,255,255,.16)', X(q[0]) - 1.5, Y(q[1]) - 1.5, 3, 3); }); }
      if (probe && (st.tool === 'ec' || st.tool === 'ut') && !st.mark && !st.done) { const px = probe.x, py = probe.y;
        if (st.tool === 'ec') { sS(x, stroke ? TC.ec : '#f4f1ea99', 2); for (let r = 6; r <= 16; r += 5) { x.beginPath(); x.arc(px, py, r, 0, 7); x.stroke(); } fR(x, '#2a2f37', px + 10, py - 46, 8, 36); }
        else { if (stroke) { x.fillStyle = 'rgba(93,183,255,.16)'; x.beginPath(); x.moveTo(px - 10, py); x.lineTo(px + 10, py); x.lineTo(px + 22, py + 70); x.lineTo(px - 22, py + 70); x.fill(); } fR(x, '#d7dce2', px - 14, py - 22, 28, 20); fR(x, '#5db7ff', px - 12, py - 4, 24, 4); } }
      // marks
      st.marks.forEach(m => { const hit = st.done && P().fl.some(f => Math.hypot((m[0] - f.x) * bw, (m[1] - f.y) * bh) < 30 + f.len * bw * .5); sS(x, st.done ? (hit ? '#2e9e6b' : '#d1495b') : '#ff4f00', 3); x.beginPath(); x.arc(X(m[0]), Y(m[1]), 13, 0, 7); x.stroke(); x.beginPath(); x.moveTo(X(m[0]) - 6, Y(m[1])); x.lineTo(X(m[0]) + 6, Y(m[1])); x.moveTo(X(m[0]), Y(m[1]) - 6); x.lineTo(X(m[0]), Y(m[1]) + 6); x.stroke(); });
      // the reveal
      if (st.done) { const k = clamp((t - revT) / 900, 0, 1); part.fl.forEach(f => { const cx = X(f.x), cy = Y(f.y); sS(x, `rgba(255,79,0,${1 - k})`, 3); x.beginPath(); x.arc(cx, cy, 10 + 80 * k, 0, 7); x.stroke(); x.save(); x.shadowColor = '#ff4f00'; x.shadowBlur = 12; sS(x, '#ff7a2a', 3); x.beginPath(); x.moveTo(cx - f.len * bw / 2, cy); x.lineTo(cx + f.len * bw / 2, cy + 2); x.stroke(); x.restore();
          x.font = '600 14px "Inter Tight",system-ui,sans-serif'; const s = f.kind, w = x.measureText(s).width, lx = clamp(cx - w / 2, 6, W - w - 6), ly = cy - 30; fR(x, 'rgba(11,13,17,.85)', lx - 6, ly - 12, w + 12, 24); x.fillStyle = '#ffb27a'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(s, lx, ly); });
        const sc = 1 + 1.5 * (1 - sstep(0, .35, k)); x.save(); x.translate(W - 92, 54); x.rotate(-.18); x.scale(sc, sc); x.globalAlpha = sstep(0, .3, k); const okc = st.last.right ? '#2e9e6b' : '#d1495b'; sS(x, okc, 3); x.strokeRect(-76, -22, 152, 44); x.fillStyle = okc; x.font = '800 20px "Inter Tight",system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText((st.last.rej ? 'REJECT' : 'PASS') + (st.last.right ? ' ✓' : ' ✗'), 0, 1); x.restore(); }
      x.font = '500 14px "JetBrains Mono",monospace'; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillStyle = uv > .5 ? '#c9b8ff' : film > .5 ? '#9aa1ab' : '#f4f1ea99'; x.fillText(uv > .5 ? 'UV-A 365 nm' : film > .5 ? 'radiograph' : mode === 'uv' ? ['dye on', 'dye on', 'wash', 'developer'][Math.floor(fpiP / .2)] || 'developer' : 'bench light', 10, H - 10);
    }
    function drawInst(x, c) {
      const W = c.w, H = c.h, tl = st.tool; fR(x, '#080b0e', 0, 0, W, H); x.font = '500 14px "JetBrains Mono",monospace'; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
      const grid = (col) => { sS(x, col, 1); x.beginPath(); for (let k = 0; k <= 10; k++) { const gx = 10 + k * (W - 20) / 10, gy = 30 + k * (H - 60) / 10; x.moveTo(gx, 30); x.lineTo(gx, H - 30); x.moveTo(10, gy); x.lineTo(W - 10, gy); } x.stroke(); };
      if (tl === 'ec') { grid('rgba(93,255,168,.07)'); x.fillStyle = '#5dffa8cc'; x.fillText('impedance plane', 12, 20); const cx = W / 2, cy = H / 2 + 6, s = Math.min(W, H) * .4;
        x.strokeStyle = 'rgba(93,255,168,.25)'; x.beginPath(); x.moveTo(cx - s * 1.3, cy); x.lineTo(cx + s * 1.3, cy); x.moveTo(cx, cy - s); x.lineTo(cx, cy + s); x.stroke();
        x.save(); x.shadowColor = '#5dffa8'; x.shadowBlur = 8; x.lineWidth = 2; trace.forEach((p, i) => { if (!i) return; const q = trace[i - 1]; x.strokeStyle = `rgba(93,255,168,${.15 + .85 * i / trace.length})`; x.beginPath(); x.moveTo(cx + q[0] * s, cy - q[1] * s); x.lineTo(cx + p[0] * s, cy - p[1] * s); x.stroke(); }); const l = trace[trace.length - 1] || [0, 0]; x.fillStyle = '#d9ffe9'; cir(x, cx + l[0] * s, cy - l[1] * s, 4); x.restore();
        x.fillStyle = '#f4f1eab3'; x.fillText('crack: loop up', cx + 8, cy - s + 14); x.fillText('lift-off ←', 12, cy + 18); x.fillText('δ = ' + (P().sig ? fmt(XS.skin(st.f, P().sig) * 1e3, 2) + ' mm' : '— (no conductor)'), 12, H - 10); }
      else if (tl === 'ut') { grid('rgba(93,183,255,.07)'); x.fillStyle = '#5db7ffcc'; x.fillText('A-scan', 12, 20); const a = ascan, y0 = H - 30, x0 = 12, x1 = W - 12, A = H - 70, tt = now() / 1000;
        sS(x, '#5db7ff', 1.6); x.save(); x.shadowColor = '#5db7ff'; x.shadowBlur = 6; x.beginPath(); const live = a && !a.off && stroke;
        const pk = (u, amp, X_) => Math.max(0, amp * Math.exp(-Math.pow((X_ - u) / .008, 2)) * Math.abs(Math.cos((X_ - u) * 300)));
        for (let k = 0; k <= 240; k++) { const u = k / 240; let v = .03 * Math.abs(Math.sin(k * 12.9898 + tt * 40)) * (live ? 1.6 : .7); v += pk(.04, .95, u); if (live) { v += pk(.88, a.sig > .4 && a.depth > 2 ? .3 : .7, u); if (a.sig > 0) v += pk(.04 + .84 * (a.depth / a.thick), .25 + .65 * a.sig, u); } const X_ = x0 + u * (x1 - x0), Y_ = y0 - v * A; k ? x.lineTo(X_, Y_) : x.moveTo(X_, Y_); } x.stroke(); x.restore();
        x.fillStyle = '#f4f1eab3'; x.fillText('front', x0, H - 10); x.textAlign = 'right'; x.fillText('back wall ' + P().thick + ' mm', x1, H - 10); x.textAlign = 'left';
        if (live && a.sig > 0) { const tus = 2 * a.depth / 1e3 / a.v * 1e6, gx = x0 + (.04 + .84 * a.depth / a.thick) * (x1 - x0); x.strokeStyle = '#ffd9a0'; x.strokeRect(gx - 14, 36, 28, y0 - 40); x.fillStyle = '#ffd9a0'; x.fillText('echo ' + fmt(tus, 1) + ' µs → ' + fmt(a.depth, 0) + ' mm', Math.min(gx + 18, W - 190), 46); }
        else if (!live) { x.fillStyle = '#f4f1ea99'; x.fillText('press and slide the probe over the part', 12, 46); } }
      else if (tl === 'fpi') { x.fillStyle = '#c9b8ff'; x.fillText('penetrant process', 12, 20); const p = st.fpi ? clamp((now() - fpiT) / 2600, 0, 1) : 0; ['Clean', 'Dye soaks in', 'Wash off', 'Developer', 'Look under UV'].forEach((s, k) => { const dn = st.fpi && p >= k * .2; x.fillStyle = dn ? '#b6ff3c' : '#f4f1ea55'; x.fillText((dn ? '● ' : '○ ') + s, 16, 48 + k * 24); });
        x.fillStyle = '#f4f1eab3'; x.fillText('dye creeps into open cracks', 16, H - 30); x.fillText('like tea up a sugar cube', 16, H - 10); if (P().coat && !st.strip) { x.fillStyle = '#ffb27a'; x.textAlign = 'right'; x.fillText('coating seals cracks', W - 12, 20); } }
      else { x.fillStyle = '#c8ccd4'; x.fillText('radiograph', 12, 20); x.fillStyle = '#f4f1eab3'; ['film dark = X-rays got through', 'light = more metal (or denser)', 'resolves ~2% of thickness', '= ' + fmt(P().thick * .02, 2) + ' mm in this part'].forEach((s, k) => x.fillText(s, 16, 52 + k * 24)); }
    }
    function sentence(rejd) {
      if (st.done) return; const part = P(), found = part.fl.filter(f => st.marks.some(m => Math.hypot((m[0] - f.x) * bw, (m[1] - f.y) * bh) < 30 + f.len * bw * .5)).length, wrongM = st.marks.length - found;
      const right = rejd === part.reject, ev = rejd && found > 0; const ok = right && (ev || !rejd); let pts = found * 150 + (ok ? 100 + st.mins * 10 : right ? 0 : -100) - Math.max(0, wrongM) * 25;
      st.done = 1; st.last = { right, rej: rejd }; st.score += pts; st.hist.push(pts); revT = now();
      const see = f => Object.keys(NDT_TOOLS).map(k => { const s = f.see[k]; return `<span class="sv ${s === 1 ? 'y' : s ? 'p' : 'n'}">${NDT_TOOLS[k][0].split(' ')[0]} ${s === 1 ? '✓' : s === 'coat' ? 'after stripping' : s ? 'partly' : '✗'}</span>`; }).join('');
      res.innerHTML = `<div class="ndtr ${right ? 'ok' : 'no'}"><p class="cap1"><b>${right ? (ev || !rejd ? 'Right call' : 'Right call, but no evidence') : 'Missed it'}: ${pts >= 0 ? '+' : ''}${pts} points.</b> ${rejd && !ev && right ? 'You rejected without marking the flaw. In a real shop that is scrapping a part on a hunch. ' : ''}${part.why} You marked ${found} of ${part.fl.length} flaw${part.fl.length > 1 ? 's' : ''}.</p>${part.fl.map(f => `<p class="cap1" style="margin:6px 0 2px"><b>Who could see the ${f.kind}?</b></p><div class="svs">${see(f)}</div>`).join('')}<div class="row"></div></div>`;
      const nb = h('button', { cls: 'btn-p' }, st.round < 4 ? 'Next part' + ico('chevR') : 'See the results' + ico('chevR')); $('.row', res).appendChild(nb); nb.onclick = () => st.round < 4 ? round(st.round + 1) : final();
      anim(1000); upd();
    }
    function round(k) { Object.assign(st, { round: k, mins: 12, marks: [], seen: {}, fpi: 0, xr: 0, strip: 0, done: 0, mark: false }); trace = []; path = []; ascan = null; res.innerHTML = ''; head.innerHTML = `<b>${P().n}.</b> ${P().brief} <span style="color:var(--s-ink-3)">${P().mat}</span>`; pick(st.tool); upd(); }
    function upd() { const m = st.mins / 12; hud.innerHTML = `<span class="hp">Part <b>${st.round + 1}</b>/5</span><span class="hb"><i style="width:${m * 100}%;background:${m > .5 ? '#2e9e6b' : m > .25 ? '#e0a030' : '#d1495b'}"></i></span><span class="hm"><b>${st.mins}</b> min left</span><span class="hs">Score <b>${st.score}</b></span>`;
      ro.set('d', P().sig ? fmt(XS.skin(st.f, P().sig) * 1e3, 2) + ' mm' : 'non-conductor'); ro.set('n', String(st.marks.length)); ro.firstChild.style.display = st.tool === 'ec' ? '' : 'none'; bench.draw(); inst.draw(); }
    function final() {
      g.style.display = 'none'; head.innerHTML = ''; const best = 5 * 250 + 5 * 60, rk = st.score > 1100 ? 'Level 3 inspector: you would sign this off.' : st.score > 700 ? 'Level 2: solid, and you know your blind spots.' : 'Trainee: every miss here is a lesson in which tool sees what.';
      hud.innerHTML = `<span class="hp">Final</span><span class="hs">Score <b>${st.score}</b> <span style="color:var(--s-ink-3)">of about ${best}</span></span>`;
      host.appendChild(h('div', { cls: 'svs' }, st.hist.map((p, i) => `<span class="sv ${p > 0 ? 'y' : 'n'}" style="text-decoration:none">${NDT_PARTS[i].n}: ${p > 0 ? '+' : ''}${p}</span>`).join('')));
      host.appendChild(h('p', { cls: 'cap1' }, `<b>${rk}</b> Each dot below is one of your sweeps over a flaw: found (top) or missed (bottom). The curves say how often each method finds a crack of that size.`));
      const ch = Chart(host, { h: 280, x: { min: .1, max: 30, log: true, label: 'Flaw size a, mm', ticks: [.1, .3, 1, 3, 10, 30], fmt: v => fmt(v, v < 1 ? 1 : 0) }, y: { min: 0, max: 1, label: 'Probability of detection' }, aria: 'Probability of detection curves with your sweeps',
        draw: c => { [['fpi', '#8fd14f', 'penetrant'], ['ec', '#2e9e6b', 'eddy current'], ['ut', '#3f9cff', 'ultrasound']].forEach(([k, col, n]) => { const pp = XS.POD[k], pts = []; for (let i = 0; i <= 80; i++) { const a = .1 * Math.pow(300, i / 80); pts.push([a, XS.pod(a, pp[0], pp[1])]); } c.line(pts, col, 2.5); const a9 = XS.a90(pp[0], pp[1]); c.dot(c.X(a9), c.Y(.9), 5, col); c.line([[a9, 0], [a9, .9]], col, 1, [2, 3]); c.label(n + ': a₉₀ ' + fmt(a9, 1) + ' mm', c.X(4), c.Y(k === 'ec' ? .62 : k === 'ut' ? .5 : .38), col); });
          c.line([[.1, .9], [30, .9]], c.C.ink3, 1, [4, 4]); st.log.filter(l => l[0] !== 'xr').forEach((l, i) => c.dot(c.X(l[1] * (1 + (i % 5 - 2) * .03)), c.Y(l[2] ? .97 : .03), 5, l[2] ? c.C.acc : c.C.ink3)); } });
      host.appendChild(h('div', {}, `<p class="cap1"><b>a₉₀/₉₅</b> is the crack size a method finds 90% of the time, with 95% confidence. Like a smoke alarm rated to catch a fire of a certain size: smaller ones may slip by. Lifing assumes a crack just smaller than this is always there, and sets the inspection interval so it cannot grow to failure between two looks.</p>
        <p class="cap1"><b>Real cases.</b> United 232, Sioux City 1989: a hard-alpha inclusion in a titanium fan disc grew a fatigue crack that inspections missed (NTSB AAR-90/06). Delta 1288, Pensacola 1996: a drilling-damaged bolt hole in a titanium fan hub, missed by penetrant (NTSB AAR-98/01). Southwest 1380, 2018: fan-blade root fatigue; led to repeat ultrasonic and eddy-current inspections (NTSB AAR-19/03).</p>`));
      const again = h('button', { cls: 'btn-os' }, ico('reset') + 'Play again'); host.appendChild(again); again.onclick = () => { host.innerHTML = ''; SIMS.ndt.mount(host, ctx); };
      if (st.score >= 900) { XST.sims.ndt = 1; saveX(); }
    }
    const rd = () => { bench.draw(); inst.draw(); }; rd.el = host; REDRAW.add(rd);
    round(0);
  }
};
