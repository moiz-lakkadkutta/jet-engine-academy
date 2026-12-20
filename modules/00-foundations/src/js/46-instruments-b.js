/* ================================================================
   46 instruments, part two: f10, f8, f13, f11, f12
   ================================================================ */
/* NACA-style section outline in chord units (x 0..1), thickness ratio tc, small camber */
function secPts(tc, n = 48, camber = .04) {
  const up = [], lo = [];
  for (let i = 0; i <= n; i++) { const b = PI * i / n, s = (1 - Math.cos(b)) / 2; const t = 5 * tc * (0.2969 * Math.sqrt(s) - .126 * s - .3516 * s * s + .2843 * s * s * s - .1036 * s * s * s * s); const yc = 4 * camber * s * (1 - s); up.push([s, yc + t]); lo.push([s, yc - t]); }
  return { up, lo };
}
/* ---------------- I-f10a read the part ---------------- */
INST.f10a = host => {
  ihead(host, 'Read the part', { stage: 1 });
  const sim = SIM.f10, P = sim.params;
  const ro = readouts(host, [['t', 'maximum thickness', 1], ['c', 'chord'], ['st', 'stagger']]);
  $$('.ro', ro.el).forEach((r, i) => { if (i) r.classList.add('nc'); });
  const box = chartBox(host); const pl = new Plot(box, { h: phoneH(200), noAxes: true });
  const g = ctl(host);
  const ss = slider(g, { label: 'Slice', min: 0, max: 100, step: 1, value: P.slice * 100, fmt: v => U_(fmt(v), '% of span'), onInput: v => { sim.set({ slice: v / 100 }); upd(); } });
  const se = slider(g, { label: 'Explode', min: 0, max: 1, step: .01, value: P.explode, fmt: v => fmt(v * 100) + '%', onInput: v => { sim.set({ explode: v }); upd(); } });
  se.el.classList.add('nc');
  const cw = el('div', 'nc'); host.appendChild(cw);
  segChips(cw, [['3d', '3D'], ['front', 'Front'], ['top', 'Top'], ['side', 'Side']], P.view, k => { sim.set({ view: k }); upd(); });
  host.appendChild(el('p', 'small nc', tx('A _section view_ is exactly this: cut, look at the cut face, hatch it. An _orthographic view_ is what you see with one eye from very far away, straight down an axis.')));
  function upd() {
    const x = sim.get(), tc = x.tmax / x.chord;
    ro.set('t', U_(fmt(x.tmax, 1), 'mm')); ro.set('c', U_(fmt(x.chord), 'mm')); ro.set('st', U_(fmt(x.stagger), '°'));
    pl.draw((p, g2, c) => {
      const W = p.W, H = p.o.h, a = -x.stagger * DEG * .4, k = Math.min(W - 40, (H - 76) / (Math.abs(Math.sin(a)) + tc + .04)) * .95; const { up, lo } = secPts(tc);
      const cx = W / 2, cy = H / 2 + 2;
      const T = ([s, y]) => { const X = (s - .5) * k, Y = -y * k; return [cx + X * Math.cos(a) - Y * Math.sin(a), cy + X * Math.sin(a) + Y * Math.cos(a)]; };
      const poly = up.concat(lo.slice().reverse()).map(T);
      g2.save(); g2.beginPath(); poly.forEach(([X, Y], i) => i ? g2.lineTo(X, Y) : g2.moveTo(X, Y)); g2.closePath();
      g2.fillStyle = c.desk ? '#16181d10' : '#f4f1ea12'; g2.fill(); g2.save(); g2.clip(); g2.strokeStyle = c.ink2; g2.lineWidth = 1;
      for (let d = -W; d < W * 2; d += 5) { g2.beginPath(); g2.moveTo(d, 0); g2.lineTo(d - H, H); g2.stroke(); } g2.restore();
      g2.beginPath(); poly.forEach(([X, Y], i) => i ? g2.lineTo(X, Y) : g2.moveTo(X, Y)); g2.closePath(); g2.strokeStyle = c.ink; g2.lineWidth = 2; g2.stroke(); g2.restore();
      { const xs = poly.map(q => q[0]), ys = poly.map(q => q[1]); p.avoid(Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)); }
      /* chord dimension */
      const le = T([0, 0]), te = T([1, 0]); const nx = -Math.sin(a), ny = Math.cos(a), off = 22;
      g2.save(); g2.strokeStyle = c.ink2; g2.lineWidth = 1; g2.beginPath(); g2.moveTo(le[0] + nx * off, le[1] + ny * off); g2.lineTo(te[0] + nx * off, te[1] + ny * off); g2.stroke(); g2.restore();
      p.label(`chord ${fmt(x.chord)} mm`, (le[0] + te[0]) / 2 + nx * (off + 12), (le[1] + te[1]) / 2 + ny * (off + 12), c.ink, 'center');
      /* thickness dimension at the thickest point (about 30% chord) */
      let best = 0, bi = 0; up.forEach((q, i) => { const d = q[1] - lo[i][1]; if (d > best) { best = d; bi = i; } });
      const pu = T(up[bi]), pd = T(lo[bi]);
      g2.save(); g2.strokeStyle = c.acc; g2.lineWidth = 2; g2.beginPath(); g2.moveTo(pu[0], pu[1]); g2.lineTo(pd[0], pd[1]); g2.stroke(); g2.restore();
      p.label(`thickness ${fmt(x.tmax, 1)} mm`, pu[0], pu[1] - 22, c.accT, 'center', { up: true });
      p.label(`section at ${fmt(P.slice * 100)}% span`, 8, 12, c.ink2);
      p.setAlt(`Blade section at ${fmt(P.slice * 100)}% of span: chord ${fmt(x.chord)} mm, maximum thickness ${fmt(x.tmax, 1)} mm, stagger ${fmt(x.stagger)} degrees.`);
    });
    poke();
  }
  upd(); LIVE.f10a = { slice: ss, explode: se };
};
/* ---------------- I-f10b hot and cold ---------------- */
INST.f10b = host => {
  ihead(host, 'Hot and cold', { stage: 1 });
  const sim = SIM.f10, P = sim.params;
  const ro = readouts(host, [['g', 'running gap', 1]]);
  const box = chartBox(host); const pl = new Plot(box, { h: 130, noAxes: true });
  const g = ctl(host);
  const mk = (label, key, min, max, step, f) => slider(g, { label, min, max, step, value: P[key], fmt: f, onInput: v => { P[key] = v; upd(); } });
  const sN = mk('Speed', 'N', 0, 100, 1, v => U_(fmt(v), '%'));
  const sD = mk('Disc temperature rise', 'Td', 0, 500, 5, v => U_(fmt(v), '°C'));
  const sC = mk('Casing temperature rise', 'Tc', 0, 400, 5, v => U_(fmt(v), '°C'));
  const sG = mk('Cold gap', 'cold', .5, 2, .005, v => U_(fmt(v, 3), 'mm'));
  [sN, sC].forEach(s => s.el.classList.add('nc'));
  const cw = el('div', 'nc'); host.appendChild(cw);
  const PRE = { cold: [0, 0, 0], steady: [100, 500, 400], slam: [100, 100, 400], reslam: [100, 500, 100] };
  const chips = segChips(cw, [['cold', 'Cold and still'], ['steady', 'Steady take-off'], ['slam', 'Slam from cold'], ['reslam', 'Chop, then re-slam']], '', k => apply(k));
  const lockRe = () => { const b = $('[data-k="reslam"]', chips.el); if (b) b.disabled = FS.predict['f10.reslam'] === undefined; };
  lockRe();
  function apply(k) { const [N, Td, Tc] = PRE[k]; Object.assign(P, { N, Td, Tc }); sN.set(N, true); sD.set(Td, true); sC.set(Tc, true); chips.set(k); upd(); }
  function upd() {
    const gap = sim.get().gap, rub = gap <= 0;
    ro.set('g', U_(fmt(gap, 2), 'mm') + (rub ? ' <small style="color:var(--accent-text)">RUB</small>' : ''));
    pl.draw((p, g2, c) => {
      const W = p.W, mid = 64, s = 22; /* 22 px per mm */
      const yC = mid - gap * s / 2, yT = mid + gap * s / 2;
      g2.save(); g2.fillStyle = rub ? '#ff4f0033' : (c.desk ? '#16181d14' : '#f4f1ea14'); g2.fillRect(20, yC - 30, W - 40, 30);
      g2.strokeStyle = rub ? c.acc : c.ink; g2.lineWidth = rub ? 3 : 2; g2.beginPath(); g2.moveTo(20, yC); g2.lineTo(W - 20, yC); g2.stroke();
      g2.strokeStyle = c.warm; g2.lineWidth = 2; g2.beginPath(); g2.moveTo(20, yT); g2.lineTo(W - 20, yT); g2.stroke();
      g2.fillStyle = c.desk ? '#b85a0022' : '#ff9a3c22'; g2.fillRect(20, yT, W - 40, 30); g2.restore();
      p.label('casing', 26, yC - 14, rub ? c.accT : c.ink);
      p.label('blade tip', 26, yT + 14, c.warm);
      p.label(rub ? `overlap ${fmt(-gap, 2)} mm: the tips rub` : `gap ${fmt(gap, 2)} mm`, W - 26, mid, rub ? c.accT : c.ink2, 'right');
      p.setAlt(`Running tip gap ${fmt(gap, 2)} millimetres${rub ? ', a rub' : ''}.`);
    });
    poke();
  }
  upd(); LIVE.f10b = { apply, N: sN, Td: sD, Tc: sC, cold: sG, lockRe };
};

/* ---------------- I-f8a Newton's steps ---------------- */
const BASIN = {};
function basinOf(target, n = 240) { const key = target.toFixed(4) + n; if (BASIN[key]) return BASIN[key]; const [lo, hi] = roots(target); const out = []; for (let i = 0; i < n; i++) { const M0 = .05 + 3.45 * (i + .5) / n; const r = newtonRun(target, M0, 30); out.push(r.end !== 'ok' ? 0 : Math.abs(r.M - lo) < 1e-6 ? 1 : Math.abs(r.M - hi) < 1e-6 ? 2 : 0); } return (BASIN[key] = out); }
INST.f8a = host => {
  ihead(host, "Newton's steps", { stage: 1 });
  const sim = SIM.f8, P = sim.params;
  const ro = readouts(host, [['m', 'Mach now', 1], ['d', 'correct digits']]);
  const box = chartBox(host);
  const pl = new Plot(box, { h: phoneH(220), xr: [0, 3.5], yr: [-2, 4], xt: 'Mach number guess', yt: 'the miss, g', pad: [26, 16, 62, 44], xticks: [0, 1, 2, 3] });
  const lg = el('p', 'small'); lg.style.margin = '2px 0 0'; box.appendChild(lg);
  const tb = el('div', 'nc'); tb.style.cssText = 'max-height:180px;overflow:auto'; host.appendChild(tb);
  const g = ctl(host);
  const sT = slider(g, { label: 'Area ratio target', min: 1.05, max: 4, step: .01, value: P.target, fmt: v => U_(fmt(v, 2), '× throat'), onInput: v => { sim.set({ target: v, k: 0 }); upd(); } });
  sT.el.classList.add('nc');
  const r = row(host); let timer = 0;
  btn(r, 'Step', 'step', () => { const x = sim.get(); if (P.k < x.run.seq.length - 1) { P.k++; upd(); } done(); });
  btn(r, 'Run', 'play', () => { clearInterval(timer); timer = setInterval(() => { const x = sim.get(); if (!host.isConnected || P.k >= x.run.seq.length - 1) { clearInterval(timer); done(); return; } P.k++; upd(); }, S.rm ? 60 : 380); }, 'btn-o nc');
  btn(r, 'Reset', 'reset', () => { clearInterval(timer); P.k = 0; upd(); }, 'lnk');
  const hd = handle(pl, { label: 'Starting guess', pos: () => { const M = P.M; return [pl.x(M), pl.y(clamp(AR(M) - P.target, -2, 4))]; }, drag: x => { clearInterval(timer); sim.set({ M: clamp(+pl.ix(x).toFixed(3), .05, 3.5), k: 0 }); upd(); }, key: dx => { sim.set({ M: clamp(+(P.M + dx * .01).toFixed(3), .05, 3.5), k: 0 }); upd(); }, valtext: () => 'start ' + fmt(P.M, 2) });
  function done() { const x = sim.get(); if (P.k < x.run.seq.length - 1) return; if (x.run.end === 'fail' || x.run.end === 'nc') TRY_F8.fail = true; else { const near = Math.abs(P.M - x.lo) < Math.abs(P.M - x.hi) ? x.lo : x.hi; if (Math.abs(x.run.M - near) > 1e-6) TRY_F8.surprise = true; } }
  function digits(v, fin) { if (!isFinite(v) || !isFinite(fin)) return 0; const a = v.toFixed(10), b = fin.toFixed(10); let n = 0; const i0 = a.indexOf('.'); if (a.slice(0, i0) !== b.slice(0, i0)) return 0; for (let i = i0 + 1; i < a.length; i++) { if (a[i] === b[i]) n++; else break; } return n; }
  function upd() {
    const x = sim.get(), seq = x.run.seq, fin = x.run.end === 'ok' ? x.run.M : NaN, cur = x.cur;
    ro.set('m', isFinite(cur) ? fmt(cur, 6) : '–'); ro.set('d', x.run.end === 'ok' ? String(digits(cur, fin)) : cur <= 0 ? '<small>below zero: no such Mach</small>' : '0');
    pl.draw((p, g2, c) => {
      p.path([[0, 0], [3.5, 0]], c.ink, 2);
      p.fn(M => AR(M) - P.target, .05, 3.5, c.cold, 2.5, null, 400);
      for (let j = 0; j < Math.min(P.k, seq.length - 1); j++) { const a = seq[j], b = seq[j + 1]; if (!(a > 0)) break; p.path([[a, AR(a) - P.target], [b, 0]], j === P.k - 1 ? c.ink : c.ink3, j === P.k - 1 ? 2 : 1.5); p.path([[a, AR(a) - P.target], [a, 0]], c.ink3, 1, [2, 4]); if (b > 0 && b < 3.5) p.path([[b, -.12], [b, .12]], c.ink, 2); }
      if (cur > 0 && cur < 3.5) p.dot(cur, clamp(AR(cur) - P.target, -2, 4), c.acc, 6);
      [x.lo, x.hi].forEach(v => p.ring(v, 0, c.warm, 6));
      p.label('M = 1: flat', p.x(1), p.y(3.6), c.ink3, 'center');
      /* basin strip */
      const bs = basinOf(P.target), yS = p.o.h - 38, w = (p.x(3.5) - p.x(.05)) / bs.length;
      bs.forEach((b, i) => { const X = p.x(.05) + i * w; if (b === 1) g2.fillStyle = c.cold; else if (b === 2) g2.fillStyle = c.warm; else g2.fillStyle = 'transparent'; if (b) g2.fillRect(X, yS, w + .5, 14); else { g2.save(); g2.strokeStyle = c.ink3; g2.lineWidth = 1; g2.beginPath(); g2.moveTo(X, yS + 14); g2.lineTo(X + w, yS); g2.stroke(); g2.restore(); } });
      lg.innerHTML = `Strip: where each start ends up. <b style="color:${c.cold}">■</b> ${fmt(x.lo, 2)} · <b style="color:${c.warm}">■</b> ${fmt(x.hi, 2)} · striped: fails`;
      p.setAlt(`Newton's method on the area-Mach relation, target ${fmt(P.target, 2)}: roots ${fmt(x.lo, 4)} and ${fmt(x.hi, 4)}. Start ${fmt(P.M, 2)}, step ${P.k}, guess ${isFinite(cur) ? fmt(cur, 6) : 'invalid'}.`);
    });
    hd.place();
    const shown = seq.slice(0, P.k + 1);
    tb.innerHTML = `<table class="gtab"><tbody>${shown.map((v, j) => { const s = isFinite(v) ? v.toFixed(10) : '—'; const d = digits(v, fin); const i0 = s.indexOf('.'); const ok = isFinite(fin) && v > 0 ? s.slice(0, i0 + 1 + d) : ''; return `<tr><td>${j}</td><td><span class="ok">${esc(ok)}</span><span class="gh">${esc(s.slice(ok.length))}</span></td></tr>`; }).join('')}</tbody></table>`;
    if (x.run.end === 'fail' && P.k >= seq.length - 1) tb.appendChild(el('p', 'small', 'The step threw the guess below zero. Newton has failed from here.'));
    poke();
  }
  upd(); LIVE.f8a = { upd, target: sT, done };
};
/* ---------------- I-f8b the step-size trap ---------------- */
INST.f8b = host => {
  ihead(host, 'The step-size trap');
  host.insertBefore(el('p', 'ww', 'Wait, what?'), host.firstChild.nextSibling);
  host.appendChild(el('p', '', tx('No formula for the slope? Estimate it: (g(M + h) − g(M))/h. Make h smaller for a better answer… until it gets worse.')));
  const ro = readouts(host, [['e', 'error of the estimate', 1]]);
  const pl = new Plot(chartBox(host), { h: 210, xr: [1e-15, .1], xlog: true, yr: [1e-12, 10], ylog: true, xt: 'step h', yt: 'error', pad: [26, 16, 42, 56], fx: v => '1e' + Math.round(Math.log10(v)), fy: v => '1e' + Math.round(Math.log10(v)), xticks: [1e-15, 1e-12, 1e-9, 1e-6, 1e-3], yticks: [1e-12, 1e-9, 1e-6, 1e-3, 1] });
  const err = h => Math.max(1e-13, Math.abs((AR(2 + h) - AR(2)) / h - dAR(2)));
  let h = 1e-4;
  const s = slider(ctl(host), { label: 'Step h', min: 1e-15, max: .1, log: true, value: h, fmt: v => '10<sup>' + Math.round(Math.log10(v)) + '</sup>', onInput: v => { h = v; upd(); } });
  host.appendChild(el('p', 'small', 'Left side: the curve is not straight over a big step. Right side: subtracting two nearly equal 16-digit numbers leaves almost no digits. The best step is near the square root of machine precision.'));
  function upd() { ro.set('e', err(h).toExponential(1)); pl.draw((p, g, c) => { const pts = []; for (let k = 0; k <= 280; k++) { const hh = Math.pow(10, -15 + 14 * k / 280); pts.push([hh, err(hh)]); } p.path(pts, c.ink, 2); p.dot(h, err(h), c.acc, 6); p.label('best near 1e−8', p.x(1e-8), p.y(1e-11), c.ink2, 'center'); p.setAlt(`Error of the slope estimate is ${err(h).toExponential(1)} at h = ${h.toExponential(0)}; smallest near h = 1e-8.`); }); }
  upd(); LIVE.f8b = { h: s, err };
};
/* ---------------- I-f8c a stable engine, an unstable method ---------------- */
INST.f8c = host => {
  ihead(host, 'A stable engine, an unstable method');
  const ro = readouts(host, [['v', 'verdict', 1]]);
  const pl = new Plot(chartBox(host), { h: 210, xr: [0, 12], yr: [0, 200], xt: 'time (s)', yt: 'fan speed (%)', pad: [26, 16, 42, 46] });
  let dt = .5; const tau = 1.3;
  slider(ctl(host), { label: 'Time step', min: .1, max: 4, step: .05, value: dt, fmt: v => U_(fmt(v, 2), 's'), onInput: v => { dt = v; upd(); } });
  host.appendChild(el('p', 'small', 'Nothing is wrong with the engine. The method has a speed limit.'));
  function upd() {
    const pts = [[0, 25]]; let N = 25; for (let t = dt; t <= 12 + 1e-9; t += dt) { N = N + dt * (100 - N) / tau; pts.push([t, N]); }
    const v = dt < tau ? 'smooth' : dt < 2 * tau ? 'zig-zags, but settles' : 'explodes';
    ro.set('v', v);
    pl.draw((p, g, c) => { p.fn(t => spoolN(t, tau), 0, 12, c.ink3, 2, [5, 4]); p.path(pts, dt < 2 * tau ? c.cold : c.warm, 2); pts.forEach(q => { if (q[1] > -50 && q[1] < 250) p.dot(q[0], clamp(q[1], 0, 200), dt < 2 * tau ? c.cold : c.warm, 3.5); }); p.label('exact', p.x(11.8), p.y(100) - 14, c.ink2, 'right', { up: true }); p.setAlt(`Euler's method with a ${fmt(dt, 2)} s step on a 1.3 s spool: ${v}.`); });
  }
  upd();
};

/* ---------------- I-f13 race the methods ---------------- */
const LANDIMG = {};
ICONS.again = '<path d="M5 12a7 7 0 1 0 2.1-5"/><path d="M6.5 3v4.2h4.2"/>';
function landImage(w, h, wall, fog) {
  const cv = D_.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); const im = g.createImageData(w, h);
  const band = (x, y) => Math.floor((land(x, y) - 96) / 2);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = i / (w - 1), y = 1 - j / (h - 1), f = land(x, y), b = band(x, y), e = (i > 0 && band((i - 1) / (w - 1), y) !== b) || (j > 0 && band(x, 1 - (j - 1) / (h - 1)) !== b);
    const t = clamp((f - 99) / 60, 0, 1); const [r0, g0, b0] = rampRGB(.05 + t * .6); const k = (i + j * w) * 4;
    let L = e ? 1.0 : .42; im.data[k] = r0 * L; im.data[k + 1] = g0 * L; im.data[k + 2] = b0 * L; im.data[k + 3] = 255;
  }
  g.putImageData(im, 0, 0); return cv;
}
function mapPlot(host, h) {
  const d0 = TD(0), d1 = TD(1), ticks = []; for (let t = Math.ceil(d0 * 2) / 2; t <= d1 + 1e-9; t += .5) ticks.push(t);
  const pl = new Plot(host, { h, xr: [d0, d1], yr: [20, 70], xt: 'fan diameter D (m)', yt: 'pressure ratio', pad: [26, 16, 42, 46], xticks: ticks, yticks: [20, 30, 40, 50, 60, 70], fy: v => fmt(v) });
  pl.px = x => pl.x(TD(x)); pl.py = y => pl.y(20 + 50 * y); pl.ux = X => TX(pl.ix(X)); pl.uy = Y => (pl.iy(Y) - 20) / 50;
  pl.bg = () => { const key = 'map'; if (!LANDIMG[key]) LANDIMG[key] = landImage(160, 120); const g = pl.g; const x0 = pl.x(d0), x1 = pl.x(d1), y0 = pl.y(70), y1 = pl.y(20); g.save(); g.imageSmoothingEnabled = true; g.globalAlpha = .9; g.drawImage(LANDIMG[key], x0, y0, x1 - x0, y1 - y0); g.restore(); };
  return pl;
}
INST.f13 = host => {
  /* one screen, no scrolling: method chips in the header, chart beside the controls, Play/Step always in view (dock, pane and phone) */
  host.classList.add('ix'); const hd0 = ihead(host, 'Race the methods', { stage: 1 });
  const sim = SIM.f13, P = sim.params;
  let method = 'gd', mom = false, wall = P.wall, start = [.1, .12], path = [], vel = [0, 0], swarm = null, gen = 0, tests = 0, best = null, playing = false;
  const mc = segChips(hd0, [['gd', 'Downhill'], ['swarm', 'Swarm']], method, k => { method = k; reset(); }); hd0.insertBefore(mc.el, $('.ib', hd0));
  const ro = readouts(host, [['b', 'best fuel-burn index', 1]]); const cap = el('p', 'cap13'); ro.el.appendChild(cap);
  const box = chartBox(host); const pl = mapPlot(box, phoneH(240));
  const g = ctl(host, 'c13');
  const sS = slider(g, { label: 'Step size', min: 1, max: 16, step: 1, value: P.step, fmt: v => fmt(v), onInput: v => { P.step = v; } });
  const r = row(host, 'r13');
  const stop = () => { playing = false; pb.lastChild.textContent = 'Play'; };
  const pb = btn(r, 'Play', 'play', () => { if (playing) return stop(); playing = true; pb.lastChild.textContent = 'Pause'; let acc = 0; tick(dt => { if (!playing || !host.isConnected) return false; acc += dt; const per = method === 'gd' ? .03 : .35; while (acc > per) { acc -= per; if (!stepOnce()) { stop(); upd(); return false; } } upd(); }); }, 'btn-p');
  btn(r, 'Step', 'step', () => { stepOnce(); upd(); });
  btn(r, '', 'again', () => { stop(); reset(); }, 'ib').setAttribute('aria-label', 'Reset the run');
  const tw = el('div', 't13'); r.appendChild(tw);
  toggle(tw, 'Momentum', mom, v => { mom = v; reset(); });
  const wt = toggle(tw, 'Wing limit', wall, v => { wall = v; P.wall = v; reset(); }); wt.title = `Fan no bigger than ${fmt(F13.WING, 1)} m`;
  const clip = p => [clamp(p[0], 0, wall ? .7 : 1), clamp(p[1], 0, 1)];
  const consider = p => { const f = land(p[0], p[1]); if (!best || f < best[2]) best = [p[0], p[1], f]; };
  function reset() { path = [start.slice()]; vel = [0, 0]; swarm = null; gen = 0; tests = 1; best = null; consider(start); upd(); }
  function stepOnce() {
    if (method === 'gd') {
      if (path.length > 400) return false; const p = path[path.length - 1], gr = landG(p[0], p[1]), a = .0005 * P.step;
      if (mom) { vel = [.8 * vel[0] - a * gr[0], .8 * vel[1] - a * gr[1]]; } else vel = [-a * gr[0], -a * gr[1]];
      const q = clip([p[0] + vel[0], p[1] + vel[1]]); path.push(q); tests += 3; consider(q);
      return Math.hypot(q[0] - p[0], q[1] - p[1]) > 1e-6 || mom && Math.hypot(vel[0], vel[1]) > 1e-6;
    }
    const rr = rng(4242 + gen * 7 + (wall ? 99 : 0));
    if (!swarm) { swarm = Array.from({ length: 24 }, () => clip([rr(), rr()])); tests += 24; swarm.forEach(consider); gen = 1; return true; }
    if (gen >= 12) return false;
    const keep = swarm.slice().sort((a, b) => land(a[0], a[1]) - land(b[0], b[1])).slice(0, 8), sp = .12 * Math.pow(.85, gen);
    const kids = Array.from({ length: 16 }, (_, i) => { const m = keep[i % 8]; return clip([m[0] + (rr() * 2 - 1) * sp, m[1] + (rr() * 2 - 1) * sp]); });
    swarm = keep.concat(kids); tests += 24; swarm.forEach(consider); gen++; return true;
  }
  const hd = handle(pl, { label: 'Start flag', pos: () => [pl.px(start[0]), pl.py(start[1])], drag: (X, Y) => { start = clip([clamp(pl.ux(X), 0, 1), clamp(pl.uy(Y), 0, 1)]); reset(); }, key: (dx, dy) => { start = clip([start[0] + dx * .01, start[1] + dy * .01]); reset(); }, valtext: () => `D ${fmt(TD(start[0]), 2)} m, OPR ${fmt(20 + 50 * start[1], 1)}` });
  function upd() {
    if (best) { P.x = best[0]; P.y = best[1]; if (wall) TRY_F13.wallBest = { x: best[0], y: best[1] }; }
    /* the stage draws the same run on the terrain */
    P.trail = method === 'gd' ? path : (swarm || []); P.tmode = method; P.tv = (P.tv || 0) + 1; P.seen = null;
    ro.set('b', best ? fmt(best[2], 2) : '–');
    cap.innerHTML = `${fmt(tests)} design${tests === 1 ? '' : 's'} tested<br>best at D ${best ? fmt(TD(best[0]), 2) : '–'} m · OPR ${best ? fmt(20 + 50 * best[1], 1) : '–'}`;
    pl.draw((p, g2, c) => {
      p.bg();
      if (wall) { g2.save(); g2.fillStyle = '#0c0f1499'; g2.fillRect(p.px(.7), p.py(1), p.px(1) - p.px(.7), p.py(0) - p.py(1)); g2.strokeStyle = c.acc; g2.lineWidth = 2; g2.beginPath(); g2.moveTo(p.px(.7), p.py(0)); g2.lineTo(p.px(.7), p.py(1)); g2.stroke(); g2.restore(); p.label('wing limit', p.px(.7) - 6, p.py(.95), c.accT, 'right', { bg: '#0c0f14cc' }); }
      if (method === 'gd') { g2.save(); g2.strokeStyle = '#f4f1ea'; g2.lineWidth = 2; g2.beginPath(); path.forEach((q, i) => i ? g2.lineTo(p.px(q[0]), p.py(q[1])) : g2.moveTo(p.px(q[0]), p.py(q[1]))); g2.stroke(); g2.restore(); }
      else if (swarm) swarm.forEach(q => { g2.fillStyle = '#f4f1ea'; g2.beginPath(); g2.arc(p.px(q[0]), p.py(q[1]), 3, 0, 2 * PI); g2.fill(); });
      if (best) { g2.fillStyle = '#ff4f00'; g2.beginPath(); g2.arc(p.px(best[0]), p.py(best[1]), 6, 0, 2 * PI); g2.fill(); }
      g2.strokeStyle = '#f4f1ea'; g2.lineWidth = 2; g2.beginPath(); g2.moveTo(p.px(start[0]), p.py(start[1])); g2.lineTo(p.px(start[0]), p.py(start[1]) - 18); g2.stroke(); g2.fillStyle = '#f4f1ea'; g2.fillRect(p.px(start[0]), p.py(start[1]) - 18, 10, 7);
      p.setAlt(`Design map. ${method === 'gd' ? 'Downhill steps' : 'Swarm'}: best fuel-burn index ${best ? fmt(best[2], 2) : 'none'} after ${tests} designs, at D ${best ? fmt(TD(best[0]), 2) : '–'} m.`);
    });
    hd.place(); poke();
  }
  reset(); LIVE.f13 = { step: sS, run: n => { for (let i = 0; i < n; i++) if (!stepOnce()) break; upd(); return best; }, set: o => { if (o.method) { method = o.method; mc.set(method); } if (o.wall != null) { wall = o.wall; P.wall = wall; wt.setAttribute('aria-pressed', String(wall)); } if (o.start) start = o.start; reset(); } };
};

/* ---------------- I-f11 turn the cube ---------------- */
INST.f11 = host => {
  host.classList.add('i11'); ihead(host, 'Turn the cube', { stage: 1 });
  const sim = SIM.f11, P = sim.params;
  const ro = readouts(host, [['sh', 'shear on the turned face', 1], ['s1', 'largest, σ₁'], ['s2', 'smallest, σ₂'], ['vm', 'von Mises']]);
  $$('.ro', ro.el).forEach((r, i) => { if (i) r.classList.add('nc'); });
  /* the angle, the one control that matters first, sits right under the readouts; the circle follows; the stress inputs come last */
  let g = ctl(host);
  const mk = (label, key, min, max, step, u, html) => slider(g, { label, html, min, max, step, value: P[key], fmt: v => U_(fmt(v, step < 1 ? 1 : 0), u), onInput: v => { P[key] = v; upd(); } });
  const sT = mk('Angle θ', 'th', -90, 90, .5, '°');
  const box = chartBox(host); const pl = new Plot(box, { h: phoneH(250), dockH: 270, xr: [-100, 400], yr: [-150, 150], xt: 'normal stress (MPa)', yt: 'shear (MPa)', pad: [26, 16, 42, 50] });
  const cw = el('div', 'nc'); host.appendChild(cw);
  g = ctl(host, 'nc');
  const sx = mk('σx', 'sx', -300, 600, 2.5, 'MPa', 'σ<sub>x</sub>'), sy = mk('σy', 'sy', -300, 600, 2.5, 'MPa', 'σ<sub>y</sub>'), st = mk('τ', 't', -200, 200, 2.5, 'MPa');
  const PRE = { root: [SX11, 0, 60], pull: [400, 0, 0], twist: [0, 0, 150], water: [-100, -100, 0] };
  const pc = segChips(cw, [['root', 'Blade root'], ['pull', 'Pure pull'], ['twist', 'Pure twist'], ['water', 'Deep water']], 'root', k => apply(k));
  function apply(k) { const [a, b, t] = PRE[k]; Object.assign(P, { sx: a, sy: b, t, th: 0 }); sx.set(a, true); sy.set(b, true); st.set(t, true); sT.set(0, true); pc.set(k); upd(); }
  function upd() {
    const x = sim.get();
    ro.set('sh', U_(fmt(x.txy, 1), 'MPa')); ro.set('s1', U_(fmt(x.s1, 1), 'MPa')); ro.set('s2', U_(fmt(x.s2, 1), 'MPa')); ro.set('vm', U_(fmt(x.vm, 1), 'MPa'));
    /* equal scales */
    let hh = 1;
    pl.o.pre = q => { const W = q.W, H = q.o.h, [pt, pr, pb, pL] = q.o.pad, R = Math.max(x.R, 20), span = 2.35 * R; const pxPer = Math.min((W - pL - pr) / span, (H - pt - pb) / span); const hw = (W - pL - pr) / pxPer / 2; hh = (H - pt - pb) / pxPer / 2; q.o.xr = [x.c - hw, x.c + hw]; q.o.yr = [-hh, hh]; };
    pl.draw((p, g2, c) => {
      p.path([[p.o.xr[0], 0], [p.o.xr[1], 0]], c.ink3, 1); p.path([[0, -hh], [0, hh]], c.ink3, 1);
      const pts = []; for (let k = 0; k <= 120; k++) { const a = 2 * PI * k / 120; pts.push([x.c + x.R * Math.cos(a), x.R * Math.sin(a)]); } p.path(pts, c.ink, 2);
      p.path([[x.sxp, x.txy], [x.syp, -x.txy]], c.acc, 2);
      p.dot(x.sxp, x.txy, c.acc, 6); p.dot(x.syp, -x.txy, c.ink2, 5);
      p.ring(x.s1, 0, c.warm, 6); p.ring(x.s2, 0, c.cold, 6); p.ring(x.c, x.R, c.ink2, 5);
      [[x.s1, 0], [x.s2, 0], [x.c, x.R], [x.sxp, x.txy], [x.syp, -x.txy]].forEach(([a, b]) => p.avoid(p.x(a) - 8, p.y(b) - 8, 16, 16));
      p.label(`σ₁ ${fmt(x.s1, 1)}`, p.x(x.s1) + 8, p.y(0) + 16, c.warm);
      p.label(`σ₂ ${fmt(x.s2, 1)}`, p.x(x.s2) - 8, p.y(0) + 16, c.cold, 'right');
      p.label(`τ max ${fmt(x.tmax, 1)}`, p.x(x.c), p.y(x.R) - 16, c.ink2, 'center', { up: true });
      p.label('x face', p.x(x.sxp) + 10, p.y(x.txy) - 14, c.accT, 'left', { up: true });
      p.setAlt(`Mohr's circle: centre ${fmt(x.c, 1)} MPa, radius ${fmt(x.R, 1)} MPa. At ${fmt(P.th, 1)} degrees the face carries ${fmt(x.sxp, 1)} MPa normal and ${fmt(x.txy, 1)} MPa shear.`);
    });
    poke();
  }
  upd(); LIVE.f11 = { th: sT, apply };
};

/* ---------------- I-f12a heat in a wall, I-f12b Fourier builder ---------------- */
let OWN = null;
SHAPES.own = x => { if (!OWN) return -1; const i = clamp(x * (OWN.length - 1), 0, OWN.length - 1), a = Math.floor(i), b = Math.min(a + 1, OWN.length - 1); return lerp(OWN[a], OWN[b], i - a); };
const SHAPE_T = { hotfaces: [600, 580], spot: [20, 580], step: [310, 290], own: [600, 580] };
INST.f12a = host => {
  /* one screen: tabs in the header, the chart beside the controls, Play always in view */
  host.classList.add('ix'); const hd0 = ihead(host, 'Heat in a wall', { stage: 1 });
  const sim = SIM.f12, P = sim.params;
  const ro = readouts(host, [['t1', 'time constant τ₁', 1]]); const cap = el('p', 'cap13'); ro.el.appendChild(cap);
  const [ba, bb] = chartTabs(host, ['Temperature', 'Sine waves']); hd0.insertBefore($('.ctabs', host), $('.ib', hd0));
  const A = new Plot(ba, { h: phoneH(190), xr: [0, 1], yr: [0, 700], xt: 'across the wall', yt: 'temperature (°C)', pad: [26, 16, 42, 50], xticks: [0, .5, 1], fx: v => v === 0 ? 'face' : v === 1 ? 'face' : 'middle' });
  const B = new Plot(bb, { h: phoneH(150), xr: [.4, 12.6], yr: [-1.4, 1.4], xt: 'wave number n', yt: 'amount', pad: [26, 16, 42, 50], xticks: [1, 3, 5, 7, 9, 11], fx: v => fmt(v) });
  const g = ctl(host, 'c13');
  const sL = slider(g, { label: 'Thickness', min: .2, max: 100, log: true, value: P.L, fmt: v => U_(fmtS(v, 2), 'mm'), onInput: v => { P.L = v; upd(); } });
  const sTt = slider(g, { label: 'Time', min: 0, max: 4, step: .01, value: P.tt, fmt: v => U_(fmt(v, 2), '× τ₁'), onInput: v => { P.tt = v; P.running = false; upd(); } });
  sTt.el.classList.add('tsl');
  segChips(g, [['coat', 'Coating'], ['ni', 'Nickel alloy']], P.mat, k => { P.mat = k; upd(); });
  const r = row(host, 'r13');
  const pb = btn(r, 'Play', 'play', () => { if (P.running) { P.running = false; return; } if (P.tt >= 4) P.tt = 0; P.running = true; tick(dt => { if (!host.isConnected) return false; sim.step(dt); sTt.set(P.tt, true); upd(); if (!P.running) { pb.lastChild.textContent = 'Play'; return false; } pb.lastChild.textContent = 'Pause'; }); }, 'btn-p');
  btn(r, '', 'again', () => { P.running = false; P.tt = 0; sTt.set(0, true); upd(); }, 'ib').setAttribute('aria-label', 'Back to the start');
  const shp = segChips(r, [['hotfaces', 'Hot faces'], ['spot', 'Hot spot'], ['step', 'Step'], ['own', 'Draw']], P.shape, k => { P.shape = k; P.tt = 0; sTt.set(0, true); if (k === 'own' && !OWN) OWN = new Array(41).fill(-1); upd(); });
  /* sketch the starting profile on the chart */
  let drawing = false;
  const sketch = e => { if (P.shape !== 'own') return; const rc = A.cv.getBoundingClientRect(); const x = clamp(A.ix(e.clientX - rc.left), 0, 1), T = clamp(A.iy(e.clientY - rc.top), 20, 600); const v = (T - 600) / 580; OWN[Math.round(x * 40)] = v; P.tt = 0; upd(); };
  A.cv.addEventListener('pointerdown', e => { if (P.shape !== 'own') return; drawing = true; A.cv.classList.add('drag'); A.cv.setPointerCapture(e.pointerId); sketch(e); });
  A.cv.addEventListener('pointermove', e => { if (drawing) sketch(e); });
  A.cv.addEventListener('pointerup', () => { drawing = false; A.cv.classList.remove('drag'); });
  function upd() {
    const x = sim.get(), [Ts, dT] = SHAPE_T[P.shape] || SHAPE_T.hotfaces;
    ro.set('t1', U_(fmtS(x.tau1, 3), 's')); cap.textContent = `t = ${fmtS(x.time, 3)} s · centre ${fmt(Ts + dT * x.centre)} °C`;
    A.draw((p, g2, c) => {
      p.fn(s => Ts + dT * (SHAPES[P.shape] || SHAPES.hotfaces)(s), .0, 1, c.ink3, 1.5, [4, 4], 200);
      p.fn(s => Ts + dT * x.prof(s), 0, 1, c.warm, 2.5, null, 200);
      p.label('start', p.x(.3), p.y(Ts + dT * (SHAPES[P.shape] || SHAPES.hotfaces)(.3)) - 12, c.ink3, 'center', { up: true });
      p.label(`now: ${fmt(Ts + dT * x.centre)} °C in the middle`, p.x(.5), p.y(680), c.warm, 'center');
      if (P.shape === 'own') p.label('Draw on the chart', p.x(.02), p.y(60), c.ink2);
      p.setAlt(`Temperature across a ${fmtS(P.L, 2)} mm wall after ${fmtS(x.time, 3)} s: ${fmt(Ts + dT * x.centre)} °C in the middle.`);
    });
    B.draw((p, g2, c) => {
      const bmax = Math.max(...x.b.slice(0, 12).map(Math.abs), .01), sc = 1.2 / bmax;
      for (let n = 1; n <= 12; n++) { const v0 = x.b[n - 1] * sc, v = v0 * Math.exp(-n * n * P.tt); g2.fillStyle = c.line; g2.fillRect(p.x(n) - 9, Math.min(p.y(0), p.y(v0)), 18, Math.abs(p.y(v0) - p.y(0))); g2.fillStyle = c.warm; g2.fillRect(p.x(n) - 9, Math.min(p.y(0), p.y(v)), 18, Math.abs(p.y(v) - p.y(0))); }
      p.path([[.4, 0], [12.6, 0]], c.ink3, 1);
      p.label('fine detail fades first', p.x(12.4), p.y(1.25), c.ink2, 'right');
      p.setAlt('Bars: the amount of each of the first 12 sine waves; wave n fades n squared times faster.');
    });
    poke();
  }
  upd(); LIVE.f12a = { L: sL, tt: sTt, shape: shp };
};
INST.f12b = host => {
  ihead(host, 'Fourier builder');
  const P = SIM.f12.params; const b = sineCoeffs(SHAPES.step, 40, 2000);
  const ro = readouts(host, [['o', 'overshoot at the corner', 1]]);
  const pl = new Plot(chartBox(host), { h: phoneH(190), xr: [0, 1], yr: [-1.4, 1.4], xt: 'across the wall', yt: 'shape', pad: [26, 16, 42, 46], xticks: [0, .25, .5, .75, 1], fx: v => fmt(v, 2) });
  const s = slider(ctl(host), { label: 'Number of waves', min: 1, max: 40, step: 1, value: P.waves, fmt: v => fmt(v), onInput: v => { P.waves = v; upd(); } });
  const sum = (x, n) => { let t = 0; for (let k = 1; k <= n; k++) t += b[k - 1] * Math.sin(k * PI * x); return t; };
  function upd() {
    const n = Math.round(P.waves); let mx = 0; for (let i = 1; i < 500; i++) { const v = sum(i / 1000, n); if (v > mx) mx = v; }
    const ov = (mx - 1) / 2 * 100;
    ro.set('o', U_(fmt(ov, 1), '% of the jump'));
    pl.draw((p, g, c) => { p.fn(x => SHAPES.step(x), 0, 1, c.ink3, 1.5, [4, 4], 400); p.fn(x => sum(x, n), 0, 1, c.warm, 2.5, null, 600); p.path([[0, mx], [.5, mx]], c.acc, 1, [3, 3]); p.label(`overshoot ${fmt(ov, 1)}%`, p.x(.26), p.y(mx) - 14, c.accT, 'left', { up: true }); p.setAlt(`${n} sine waves build the step with an overshoot of ${fmt(ov, 1)}% of the jump.`); });
  }
  upd(); LIVE.f12b = { waves: s, upd };
};
