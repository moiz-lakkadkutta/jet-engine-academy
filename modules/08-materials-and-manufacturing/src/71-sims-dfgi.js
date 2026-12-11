const SHORT = { al: 'Al alloy', cfrp: 'CFRP', aramid: 'Aramid', ti64: 'Ti-64', ti6242: 'Ti-6242', tial: 'TiAl', steel: 'Steel', in718: 'IN718', pm: 'PM disc', in738: 'Cast Ni', sx: 'SX Ni', co: 'Co alloy', cmc: 'CMC', sic: 'SiC' };
/* ===== Sim D: γ′ and the yield anomaly ===== */
SIMS.gprime = { t: 'γ′ and the yield anomaly', goal: 'Push dislocations through a field of cubes. Then heat it and watch the strength go up.', lab: 0, data: 'Illustrative cartoon; stresses from the equations below with G = 80→50 GPa, b = 0.254 nm, γAPB = 0.2 J/m², M = 3.06 [approx]. Anomaly curves are typical shapes.', where: 'x3', kw: 'gamma prime cutting orowan looping anti-phase boundary kear wilsdorf anomaly',
  how: `<p>Cutting by weakly coupled pairs: <span class="eqi">Δτ<sub>cut</sub> = (γ<sub>APB</sub>/2b)[(6γ<sub>APB</sub>fr/(πT<sub>L</sub>))<sup>½</sup> − f]</span>, line tension T<sub>L</sub> = Gb²/2. Orowan looping: <span class="eqi">Δτ<sub>loop</sub> = Gb/L</span>, L = 2r(√(π/4f) − 1). The weaker mechanism operates; yield increment Δσ = MΔτ. Blade regime (f ≥ 0.6, lanes h = 60 nm): <span class="eqi">τ = √(2/3)Gb/h</span>. The moving line is a string model, ∂x/∂t = M[τ − τ<sub>obs</sub> + Γ∂²x/∂y²]: a cartoon whose regime (cut or loop) and stress come from the equations.</p>`,
  mount(host, ctx) {
    const st = { f: 0.2, r: 10e-9, T: 20, tau: 0, line: null, loops: [], run: 0 };
    const tabs = h('div', { cls: 'tabs' }); host.appendChild(tabs); const pane = h('div'); host.appendChild(pane);
    let cur = 'd1'; [['d1', 'Slip-plane view'], ['d2', 'The anomaly curve']].forEach(([k, n]) => { const b = h('button', { role: 'tab', 'aria-selected': String(k === cur) }, n); b.onclick = () => { cur = k; $$('button', tabs).forEach(x => x.setAttribute('aria-selected', String(x === b))); show(); }; tabs.appendChild(b); });
    const anomF = T => { const g = XS.ANOM.rows[1].v; return (XS.pchip(XS.ANOM.T, g, T) || g[g.length - 1]) / g[0]; };
    function show() { pane.innerHTML = ''; cur === 'd1' ? d1() : d2(); }
    function stress() { const p = XS.precip(st.f, st.r, st.T); let mode = p.mode, op = p.op; if (st.f >= 0.6 && st.r > 100e-9) { mode = 'lane'; op = XS.tauChannel(60e-9, st.T); } let cut = p.cut; if (mode === 'cut') { cut *= lockF(); op = Math.min(cut, p.loop); mode = cut <= p.loop ? 'cut' : 'loop'; } return { cut, loop: p.loop, op, mode }; }
    const lockF = () => st.T < 850 ? anomF(Math.min(st.T, 760)) * 0 + 1 + 1.6 * sstep(300, 760, st.T) : 1 + 1.6 * (1 - sstep(850, 950, st.T));
    function d1() {
      const g = h('div', { cls: 'grid2' }); pane.appendChild(g); const L = h('div'), R = h('div'); g.append(L, R);
      const cv = Canvas(L, ctx.lab ? 340 : 260, draw, 'Slip plane with γ′ particles and a moving dislocation');
      const ctl = h('div', { cls: 'ctl' }); L.appendChild(ctl);
      slider(ctl, { label: 'γ′ fraction', min: 0.02, max: 0.75, step: 0.01, value: st.f, fmt: v => fmt(v * 100) + '%', on: v => { st.f = v; S.gpf = v; stageSync(); reset(); } });
      slider(ctl, { label: 'Radius', min: Math.log10(5), max: Math.log10(300), step: 0.01, value: Math.log10(st.r * 1e9), fmt: v => fmt(Math.pow(10, v)) + ' nm', on: v => { st.r = Math.pow(10, v) * 1e-9; reset(); } });
      slider(ctl, { label: 'Temperature', min: 20, max: 1150, step: 10, value: st.T, fmt: v => fmt(v) + ' °C', on: v => { st.T = v; upd(); } });
      const ap = slider(ctl, { label: 'Applied τ', min: 0, max: 1200, step: 5, value: 0, fmt: v => fmt(v) + ' MPa', on: v => { st.tau = v; if (!st.run) go(); } });
      const ro = readouts(L, [['cut', 'Δτ cut, MPa'], ['loop', 'Δτ loop, MPa'], ['op', 'Needed, MPa', 1], ['ds', 'Δσ = M·Δτ, MPa']]);
      const cap = h('p', { cls: 'cap1', 'aria-live': 'polite' }); L.appendChild(cap);
      R.appendChild(h('p', { cls: 'cap1', style: 'margin:0 0 6px' }, '<b>Strength against particle size</b> at this fraction: cutting rises, looping falls, the peak is where they cross.'));
      const ch = Chart(R, { h: ctx.lab ? 300 : 240, x: { min: 5, max: 300, log: true, label: 'Particle radius, nm', ticks: [5, 10, 20, 50, 100, 200] }, y: { min: 0, max: 1200, label: 'Shear stress, MPa' }, aria: 'Cutting and looping stress against radius',
        readout: x => { const p = XS.precip(st.f, x * 1e-9, st.T); return fmt(x) + ' nm: cut ' + fmt(p.cut / 1e6) + ', loop ' + fmt(Math.min(9999, p.loop / 1e6)); },
        onPtr: (x, y, t) => { if (t === 'down' || t === 'drag') { st.r = clamp(x, 5, 300) * 1e-9; reset(); } },
        draw: c => { const cp = [], lp = [], op = []; let pk = null; for (let i = 0; i <= 80; i++) { const r = 5 * Math.pow(60, i / 80), p = XS.precip(st.f, r * 1e-9, st.T); cp.push([r, p.cut / 1e6]); lp.push([r, Math.min(5000, p.loop / 1e6)]); op.push([r, p.op / 1e6]); if (!pk || p.op > pk[1] * 1e6) pk = [r, p.op / 1e6]; } c.clipOn(); c.line(cp, c.C.ink3, 1.5, [5, 4]); c.line(lp, c.C.cold, 1.5, [5, 4]); c.line(op, c.C.acc, 2.5); c.clipOff(); c.label('cutting', c.X(8), c.Y(cp[8][1]) - 14, c.C.ink2); c.label('looping', c.X(150), c.Y(lp[70][1]) - 16, c.C.cold); c.dot(c.X(pk[0]), c.Y(pk[1]), 5, c.C.acc, 1); c.label('peak ≈ ' + fmt(pk[0]) + ' nm', c.X(pk[0]) + 8, c.Y(pk[1]) - 14, c.C.accT); const p = XS.precip(st.f, st.r, st.T); c.dot(c.X(st.r * 1e9), c.Y(Math.min(1200, p.op / 1e6)), 6, c.C.acc); } });
      R.appendChild(h('p', { cls: 'cap1' }, 'Why disc alloys are aged to a precise particle size: too small and dislocations cut through, too big and they loop round.'));
      let parts = [], ln = [], N = 120, Wn, Hn, px;
      function reset() { const s = 2 * st.r, lam = s / Math.sqrt(st.f); Wn = Math.max(lam * 6, 1.2e-6 * (st.f >= 0.6 ? 1 : 0)); Wn = lam * 6.5; Hn = Wn * (cv.h / cv.w); parts = []; const rn = lnPrng(3); for (let i = -1; i < 9; i++) for (let j = -1; j < Math.ceil(Hn / lam) + 1; j++) parts.push({ x: (i + 1.2 + (rn() - .5) * .25) * lam, y: (j + .5 + (rn() - .5) * .25) * lam, s, lk: false }); ln = new Float32Array(N).fill(Wn * .28); st.loops = []; st.run = 0; upd(); }
      const inP = (x, y) => { for (const p of parts) if (Math.abs(x - p.x) < p.s / 2 && Math.abs(y - p.y) < p.s / 2) return p; return null; };
      function go() { st.run = 1; let last = now(); const step = () => { if (!host.isConnected || cur !== 'd1') return; const t = now(), dt = Math.min(.05, (t - last) / 1000); last = t; const sres = stress(), app = st.tau * 1e6, drive = app / Math.max(sres.op, 1e6); const dy = Hn / (N - 1), sp = Wn * .25; const nx = new Float32Array(N); let moving = false;
          for (let i = 0; i < N; i++) { const y = i * dy, x = ln[i], curv = ln[(i + N - 1) % N] + ln[(i + 1) % N] - 2 * x; const p = inP(x + Wn * 0.004, y); let v = sp * (app > 0 ? 1 : 0) * Math.min(drive, 3); if (p) { if (sres.mode === 'cut') { v = drive > 1 ? sp * (drive - 1) * .8 : 0; p.lk = st.T > 600 && st.T < 860; } else { v = 0; } } v += curv * Math.min(60, .45 / dt); if (drive < 1 && !p) v *= 0.9; const nxv = x + v * dt; nx[i] = Math.max(x - Wn * .002, nxv); if (Math.abs(nx[i] - x) > 1e-12) moving = true; }
          // looping: pinch off when the bowed line has passed beyond a particle
          if (sres.mode !== 'cut') parts.forEach(p => { if (p.lp) return; const i0 = Math.max(0, Math.floor((p.y - p.s / 2) / dy) - 1), i1 = Math.min(N - 1, Math.ceil((p.y + p.s / 2) / dy) + 1); if (drive >= 1 && nx[i0] > p.x + p.s * .7 && nx[i1] > p.x + p.s * .7) { p.lp = 1; st.loops.push(p); for (let i = i0; i <= i1; i++) nx[i] = Math.max(nx[i], p.x + p.s / 2 + Wn * .005); } });
          ln = nx; if (ln.reduce((a, b) => a + b, 0) / N > Wn * 1.04) { ln.fill(-Wn * .03); parts.forEach(p => p.lp = 0); st.loops = []; }
          cv.draw(); if (moving && st.tau > 0) requestAnimationFrame(step); else st.run = 0; }; step(); }
      function draw(x, c) {
        const W = c.w, H = c.h, k = W / Wn; x.clearRect(0, 0, W, H); const bgG = x.createRadialGradient(W * .5, H * .45, 10, W * .5, H * .5, W * .75); bgG.addColorStop(0, '#1f6f78'); bgG.addColorStop(1, '#0f3a40'); x.fillStyle = bgG; x.fillRect(0, 0, W, H);
        const sres = stress();
        parts.forEach(p => { const s = p.s * k, X = p.x * k - s / 2, Y = p.y * k - s / 2, gg = x.createLinearGradient(X, Y, X + s, Y + s); gg.addColorStop(0, '#f6e2b0'); gg.addColorStop(1, '#b8924e'); x.fillStyle = gg; x.beginPath(); x.roundRect ? x.roundRect(X, Y, s, s, Math.min(6, s * .12)) : x.rect(X, Y, s, s); x.fill(); });
        st.loops.forEach(p => { const s = p.s * k; x.strokeStyle = '#ff4f00'; x.lineWidth = 2; x.strokeRect(p.x * k - s / 2 - 3, p.y * k - s / 2 - 3, s + 6, s + 6); });
        if (ln.length) { const dy = Hn / (N - 1); const tr = Math.max(6, 12e-9 * k);
          if (sres.mode === 'cut') { x.fillStyle = '#d14bd180'; for (let i = 0; i < N; i++) { const p = inP(ln[i] - tr / k / 2, i * dy); if (p) x.fillRect(ln[i] * k - tr, i * dy * k - 1, tr, dy * k + 2); } }
          [0, sres.mode === 'cut' ? tr : 0].forEach((o, n) => { if (n && !o) return; x.beginPath(); for (let i = 0; i < N; i++) { const X = ln[i] * k - o, Y = i * dy * k; i ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.shadowColor = '#ff4f00'; x.shadowBlur = 5; x.strokeStyle = n ? '#ff9a5c' : '#ff4f00'; x.lineWidth = n ? 1.5 : 2.5; x.stroke(); x.shadowBlur = 0; });
          if (sres.mode === 'cut' && st.T > 600 && st.T < 860) { x.strokeStyle = '#fff1d6'; x.lineWidth = 4; for (let i = 0; i < N; i += 6) { const p = inP(ln[i], i * dy); if (p) { x.beginPath(); x.moveTo(ln[i] * k, i * dy * k - 4); x.lineTo(ln[i] * k, i * dy * k + 4); x.stroke(); } } } }
        x.font = '500 14px "JetBrains Mono",monospace'; x.textAlign = 'left'; const wt = fmt(Wn * 1e9) + ' nm wide', tw = x.measureText(wt).width; x.fillStyle = '#0c0f14c0'; x.fillRect(4, H - 26, tw + 12, 20); x.fillStyle = '#f4f1ea'; x.fillText(wt, 10, H - 11); x.fillStyle = '#e8c98a'; x.fillRect(W - 150, H - 24, 10, 10); x.fillStyle = '#f4f1ea'; x.fillText('γ′', W - 134, H - 15); x.fillStyle = '#d14bd1'; x.fillRect(W - 104, H - 24, 10, 10); x.fillStyle = '#f4f1ea'; x.fillText('APB', W - 88, H - 15);
      }
      function upd() { const s = stress(); ro.set('cut', fmt(s.cut / 1e6)); ro.set('loop', s.loop > 9e9 ? '—' : fmt(s.loop / 1e6)); ro.set('op', fmt(s.op / 1e6) + ' · ' + (s.mode === 'lane' ? 'lanes' : s.mode)); ro.set('ds', fmt(XS.Mtay * s.op / 1e6));
        cap.innerHTML = s.mode === 'lane' ? 'Blade regime: dislocations are trapped in the narrow lanes. The narrowness of the lanes alone is worth hundreds of MPa.' : s.mode === 'cut' ? `Particles are <b>cut</b>: pairs of dislocations shear them, leaving a translucent strip of wrong neighbours (the anti-phase boundary) between leader and trailer.${st.T > 600 && st.T < 860 ? ' Hot: bright <b>Kear-Wilsdorf locks</b> pin the line inside particles, so it struggles more.' : st.T >= 860 ? ' Above about 850 °C the locks dissolve and the line slides more freely.' : ''}` : 'Particles are too big to cut: the line <b>bows round</b> them and leaves Orowan loops.';
        cv.draw(); ch.draw(); if (st.tau > 0 && !st.run) go(); }
      const rd = () => { cv.draw(); ch.draw(); }; rd.el = host; REDRAW.add(rd);
      reset(); ap.set(Math.round(stress().op / 1e6 * 1.3), false);
    }
    function d2() {
      let T = 760; const rows = XS.ANOM.rows;
      const ch = Chart(pane, { h: ctx.lab ? 340 : 270, x: { min: 0, max: 1150, label: 'Temperature, °C' }, y: { min: 0, max: 1200, label: 'Yield strength, MPa (typical shape)' }, aria: 'Yield strength against temperature',
        readout: x => fmt(x) + ' °C', onPtr: (x, y, t) => { if (t === 'down' || t === 'drag') { T = clamp(x, 20, 1150); st.T = T; upd(); } },
        draw: c => { rows.forEach((r, i) => { const pts = []; for (let t = 20; t <= 1150; t += 10) { const v = XS.pchip(XS.ANOM.T, r.v, t); if (v == null) break; pts.push([t, v]); } const me = i === 0; c.line(pts, me ? c.C.acc : i === 1 ? c.C.cold : c.C.ink3, me ? 2.5 : 1.5); const l = pts[pts.length - 1]; c.label(r.n, c.X(l[0]) + (l[0] > 900 ? -6 : 6), c.Y(l[1]) - 12, me ? c.C.accT : c.C.ink2, l[0] > 900 ? 'right' : 'left'); });
          c.line([[T, 0], [T, 1200]], c.C.ink3, 1, [4, 4]); rows.forEach((r, i) => { const v = XS.pchip(XS.ANOM.T, r.v, T); if (v != null) c.dot(c.X(T), c.Y(v), 5, i === 0 ? c.C.acc : i === 1 ? c.C.cold : c.C.ink2); }); c.text('typical', c.w - c.pad.r - 4, c.pad.t + 10, c.C.ink3, 'right'); } });
      const ro = h('div', { cls: 'cap1', 'aria-live': 'polite' }); pane.appendChild(ro);
      predict(pane, 'Heat pure γ′ from room temperature to 750 °C. Its strength…', ['halves', 'stays the same', 'roughly quadruples'], 2, 'About 150 → 620 MPa. Hot dislocations inside the cubes cross-slip onto a plane where they jam (Kear-Wilsdorf locks).', 'anom');
      pane.appendChild(h('p', { cls: 'cap1' }, '<b>Surprise:</b> at room temperature Inconel 718 is stronger than the single crystal. At 950 °C the single crystal carries 700 MPa and 718 is toffee. The best hot metal is not the strongest cold metal.'));
      function upd() { ch.draw(); ro.innerHTML = `At <b>${fmt(T)} °C</b>: ` + rows.map(r => { const v = XS.pchip(XS.ANOM.T, r.v, T); return v == null ? null : r.n + ' ' + fmt(v); }).filter(Boolean).join(' · ') + ' MPa.'; }
      const rd = () => ch.draw(); rd.el = pane; REDRAW.add(rd); upd();
    }
    show();
  }
};

/* ===== Sim F: coating stack ===== */
SIMS.coat = { t: 'Coating stack and temperature drop', goal: 'Stack the layers, cool the back, and read what the metal feels.', lab: 0, data: 'Illustrative 1D model with typical values [approx]; TGO constants illustrative.', where: 'x5', kw: 'tbc thermal barrier coating bond coat tgo heat flux ebc',
  how: `<p>Steady 1D conduction in series: <span class="eqi">q = (T<sub>aw</sub> − T<sub>c</sub>)/(1/h<sub>g</sub> + t<sub>TBC</sub>/k<sub>TBC</sub> + t<sub>BC</sub>/k<sub>BC</sub> + t<sub>m</sub>/k<sub>m</sub> + 1/h<sub>c</sub>)</span>, with the film-cooled driving temperature <span class="eqi">T<sub>aw</sub> = T<sub>g</sub> − η(T<sub>g</sub> − T<sub>film</sub>)</span>, T<sub>film</sub> = T<sub>c</sub> + 100. Each interface temperature follows by subtracting q·R in turn. Creep life factor: Sim B (CMSX-4, 150 MPa) at the metal surface with and without the coat. TGO: <span class="eqi">h = √(k<sub>p</sub>t)</span>, k<sub>p</sub> = 8×10⁻¹⁸ exp[−(300,000/R)(1/T − 1/1373)] m²/s; spall when h ≈ 6 µm (rule of thumb).</p>`,
  mount(host, ctx) {
    const st = { Tg: 1650, eta: .35, hg: 3000, t: S.tbc || 150, k: 1.5, tm: 1.0, hc: 3000, Tc: 650, roles: false, cmc: false, log: false };
    const top = h('div', { cls: 'row' }); host.appendChild(top);
    segc(top, [['m', 'Metal blade'], ['c', 'CMC shroud']], 'm', v => { st.cmc = v === 'c'; upd(); });
    const rb = h('button', { cls: 'chip', 'aria-pressed': 'false' }, 'Layer roles'); rb.onclick = () => { st.roles = !st.roles; rb.setAttribute('aria-pressed', String(st.roles)); upd(); }; top.appendChild(rb);
    const lb = h('button', { cls: 'chip', 'aria-pressed': 'false' }, 'Log thickness'); lb.onclick = () => { st.log = !st.log; lb.setAttribute('aria-pressed', String(st.log)); upd(); }; top.appendChild(lb);
    const solve = (o) => st.cmc ? XS.coatSolve(Object.assign({ Tg: st.Tg, eta: st.eta * .3, hg: st.hg, tTBC: 200e-6, kTBC: 1.5, tBC: 75e-6, kBC: 40, tm: 2.0e-3, km: 15, hc: 600, Tc: st.Tc }, o || {})) : XS.coatSolve(Object.assign({ Tg: st.Tg, eta: st.eta, hg: st.hg, tTBC: st.t * 1e-6, kTBC: st.k, tm: st.tm * 1e-3, hc: st.hc, Tc: st.Tc }, o || {}));
    const cv = Canvas(host, ctx.lab ? 300 : 250, (x, c) => {
      const r = solve(), W = c.w, H = c.h, p = r.p, names = st.cmc ? ['EBC', 'Si bond', 'SiC/SiC wall'] : ['TBC', 'Bond coat', 'Metal wall'];
      const th = [p.tTBC, 3e-6, p.tBC, p.tm]; const disp = th.map(t => st.log ? Math.log10(t * 1e6 + 1) : t * 1e6);
      const gw = 60, cw = 60, tot = disp.reduce((a, b) => a + b, 0), avail = W - gw - cw - 16; let xx = gw + 8; const xs = [xx]; disp.forEach(d => { xx += d / tot * avail; xs.push(xx); });
      x.clearRect(0, 0, W, H); const y0 = 24, y1 = H - 46;
      const fills = ['#ece6d6', '#1f6f78', '#a89a6a', '#c08a4a'];
      x.fillStyle = 'rgba(255,154,60,.18)'; x.fillRect(0, y0, gw, y1 - y0); x.fillStyle = 'rgba(63,156,255,.18)'; x.fillRect(W - cw, y0, cw, y1 - y0);
      for (let i = 0; i < 4; i++) { if (st.cmc && i === 1) continue; x.fillStyle = fills[i]; x.fillRect(xs[i], y0, Math.max(1.5, xs[i + 1] - xs[i]), y1 - y0); }
      if (!st.cmc && p.tTBC > 0) { x.strokeStyle = '#7a705c55'; for (let X = xs[0] + 4; X < xs[1]; X += 6) { x.beginPath(); x.moveTo(X, y0); x.lineTo(X + 1.5, y1); x.stroke(); } }
      x.fillStyle = '#0c0f141f'; for (let k = 0; k < 60; k++) { const X = xs[2] + hsh(k) * (xs[3] - xs[2]), Y = y0 + hsh(k + 99) * (y1 - y0); x.fillRect(X, Y, 2, 2); } x.fillStyle = '#ffffff14'; for (let X = xs[3] + 3; X < xs[4] - 3; X += 9) for (let Y = y0 + 3; Y < y1 - 3; Y += 9) x.fillRect(X, Y, 6, 6);
      // temperature profile
      const Tmin = 400, Tmax = 1800, ty = T => y1 - (T - Tmin) / (Tmax - Tmin) * (y1 - y0);
      const pts = [[0, p.Tg], [gw - 4, r.Taw], [xs[0], r.Tsurf], [xs[2], r.Tbc], [xs[3], r.Tmetal], [xs[4], r.Tcold], [W - cw + 6, p.Tc + 60], [W, p.Tc]];
      x.lineWidth = 3; for (let i = 1; i < pts.length; i++) { const g = x.createLinearGradient(pts[i - 1][0], 0, pts[i][0], 0); g.addColorStop(0, ramp(pts[i - 1][1])); g.addColorStop(1, ramp(pts[i][1])); x.strokeStyle = g; x.beginPath(); x.moveTo(pts[i - 1][0], ty(pts[i - 1][1])); x.lineTo(pts[i][0], ty(pts[i][1])); x.stroke(); }
      x.font = '500 14px "JetBrains Mono",monospace'; x.textAlign = 'center';
      [[xs[0], r.Tsurf, -1], [xs[2], r.Tbc, 0], [xs[4], r.Tcold, 1]].forEach(([X, T, al], i) => { const s = fmt(T) + '°', w = x.measureText(s).width, L = clamp(al < 0 ? X - w - 8 : al > 0 ? X + 8 : X - w / 2, 2, W - w - 2), Y = ty(T) + (al ? 18 : -14); x.fillStyle = c.C.sheet + 'e0'; x.fillRect(L - 4, Y - 13, w + 8, 19); x.fillStyle = c.C.ink; x.textAlign = 'left'; x.fillText(s, L, Y); });
      x.font = '500 14px "Inter Tight",sans-serif'; x.fillStyle = c.C.ink2; x.textAlign = 'center';
      x.fillText('gas', gw / 2, H - 26); x.fillText('air', W - cw / 2, H - 26);
      const lab = st.roles ? (st.cmc ? ['steam shield', '', 'hot structure'] : ['insulation', 'glue + Al store', 'carries load']) : names;
      [[0, 1], [2, 3], [3, 4]].forEach(([a, b], i) => { const X = (xs[a] + xs[b]) / 2, w = xs[b] - xs[a]; if (lab[i] && (w > 40 || !st.log)) { x.fillText(lab[i], clamp(X, 60, W - 60), H - 26 + (i === 1 && w < 70 ? 18 : 0)); } });
      if (!st.cmc) { x.fillStyle = c.C.accT; x.fillText(st.roles ? 'TGO: the real oxygen barrier' : 'TGO', clamp(xs[1], 90, W - 90), 16); x.strokeStyle = c.C.accT; x.beginPath(); x.moveTo(xs[1] + 1, 20); x.lineTo(xs[1] + 1, y0 + 6); x.stroke(); }
    }, 'Coating section with temperature profile');
    const ctl = h('div', { cls: 'ctl two' }); host.appendChild(ctl);
    const S_ = (l, k, mn, mx, stp, f) => slider(ctl, { label: l, min: mn, max: mx, step: stp, value: st[k], fmt: f, on: v => { st[k] = v; if (k === 't') { S.tbc = Math.round(v / 5) * 5; stageSync(); } upd(); } });
    S_('TBC', 't', 0, 500, 5, v => fmt(v) + ' µm'); S_('Gas', 'Tg', 1200, 1800, 10, v => fmt(v) + ' °C'); S_('Film η', 'eta', 0, .6, .01, v => fmt(v, 2));
    S_('TBC k', 'k', .8, 2.2, .05, v => fmt(v, 2) + ' W/mK'); S_('Gas h', 'hg', 1000, 6000, 100, v => fmt(v)); S_('Coolant h', 'hc', 1000, 8000, 100, v => fmt(v)); S_('Wall', 'tm', .5, 2.5, .1, v => fmt(v, 1) + ' mm'); S_('Coolant', 'Tc', 400, 800, 10, v => fmt(v) + ' °C');
    const ro = readouts(host, [['q', 'Heat flux, kW/m²'], ['ms', 'Metal surface, °C', 1], ['dT', 'TBC saves the metal, °C'], ['cl', 'Creep life factor'], ['tgo', 'TGO after 1,000 h'], ['life', 'Coating life, h']]);
    const cap = h('p', { cls: 'cap1', 'aria-live': 'polite' }); host.appendChild(cap);
    host.appendChild(h('p', { cls: 'cap1' }, '<b>Key line:</b> a coating only works because the blade is cooled from inside. No heat flow, no temperature drop: an oven glove does nothing if you hold the tray for ever.'));
    predict(host, 'Double the TBC thickness. Does the metal get twice the benefit?', ['Yes, twice the drop', 'No, less than twice'], 1, 'Heat flux falls as resistance rises, so returns diminish; and thick coats spall sooner because stored strain energy scales with thickness. Try 150 → 300 µm.', 'coat');
    function upd() {
      const r = solve(), r0 = solve({ tTBC: 0 }), sx = XS.creepAlloy('sx'), lf = XS.ruptureLife(sx, r.Tbc, 150) / XS.ruptureLife(sx, r0.Tbc, 150);
      ro.set('q', fmt(r.q / 1000)); ro.set('ms', fmt(r.Tbc)); ro.set('dT', st.cmc ? '—' : fmt(r0.Tbc - r.Tbc)); ro.set('cl', st.cmc ? '—' : '×' + sig(lf, 2)); ro.set('tgo', st.cmc ? '—' : fmt(XS.tgoThick(r.Tbc, 1000) * 1e6, 1) + ' µm'); ro.set('life', st.cmc ? '—' : sig(XS.tgoLife(r.Tbc), 2));
      cap.innerHTML = st.cmc ? `CMC shroud: no TBC, a Si bond coat and a rare-earth disilicate EBC on SiC/SiC (wall k ≈ 15 W/mK). The wall runs about <b>${fmt(r.Tmetal, 0)} °C</b>: far hotter than any nickel part could, with little cooling air.` : `About <b>${fmt(r.q / 2800)}</b> electric kettles’ worth of heat on every square metre. The TBC drops ${fmt(r.dTBC)} °C across ${fmt(st.t)} µm.`;
      cv.draw();
    }
    const rd = () => cv.draw(); rd.el = host; REDRAW.add(rd);
    upd();
  }
};

/* ===== Sim G: materials selection (Ashby) ===== */
SIMS.ashby = { t: 'Materials selection chart', goal: 'Slide a selection line and let the chart choose for you.', lab: 1, data: 1, where: 'x6', kw: 'ashby selection specific strength density stiffness index chart',
  how: `<p>Each job has a <b>material index</b> to maximise: tie in tension σ/ρ, beam in bending σ<sup>2/3</sup>/ρ, plate σ<sup>1/2</sup>/ρ (stiffness versions E/ρ, E<sup>1/2</sup>/ρ, E<sup>1/3</sup>/ρ). On log-log axes, constant index is a straight line of slope 1, 1.5 or 2 (3 for stiff plates). Materials above the line beat it. Data from the module’s selection table (typical room-temperature values; strength at temperature interpolated).</p>`,
  mount(host, ctx) {
    const st = { idx: 'tie', y: 'σ', pos: null, minT: 0, minK: 0, burn: false, maxC: 60, T: 600, view: 'g1' };
    const tabs = h('div', { cls: 'tabs' }); host.appendChild(tabs); const pane = h('div'); host.appendChild(pane);
    [['g1', 'Strength and stiffness per kg'], ['g2', 'Per kg, hot']].forEach(([k, n]) => { const b = h('button', { role: 'tab', 'aria-selected': String(k === st.view) }, n); b.onclick = () => { st.view = k; $$('button', tabs).forEach(x => x.setAttribute('aria-selected', String(x === b))); show(); }; tabs.appendChild(b); });
    const fails = m => { if (m.Tmax < st.minT) return 'Out: softens above about ' + fmt(m.Tmax) + ' °C'; if (st.minK && (m.K == null || m.K < st.minK)) return 'Out: toughness ' + (m.K == null ? 'unknown' : fmt(m.K)) + ' MPa√m'; if (st.burn && (m.burn || (m.fire && st.minT > 450))) return m.burn ? 'Out: polymer burns' : 'Out: titanium fire risk when hot'; if (m.cost > st.maxC) return 'Out: too expensive'; return null; };
    function show() { pane.innerHTML = ''; st.view === 'g1' ? g1() : g2(); chal(); }
    function g1() {
      const r1 = h('div', { cls: 'row' }); pane.appendChild(r1);
      segc(r1, [['σ', 'Strength'], ['E', 'Stiffness']], st.y, v => { st.y = v; st.idx = v === 'E' ? 'tieE' : 'tie'; st.pos = null; ixs.remove(); ixs = mkIx(); upd(); });
      const mkIx = () => segc(r1, (st.y === 'E' ? [['tieE', 'Tie'], ['beamE', 'Beam'], ['plateE', 'Plate']] : [['tie', 'Tie'], ['beam', 'Beam'], ['plate', 'Plate']]), st.idx, v => { st.idx = v; st.pos = null; upd(); });
      let ixs = mkIx();
      const key = () => st.y === 'E' ? 'E' : 's', yr = () => st.y === 'E' ? { min: 10, max: 600, log: true, label: 'Stiffness E, GPa', ticks: [10, 20, 50, 100, 200, 500] } : { min: 100, max: 3000, log: true, label: 'Strength, MPa', ticks: [100, 200, 500, 1000, 2000] };
      let hov = null;
      const ch = Chart(pane, { h: ctx.lab ? 400 : 300, x: { min: 1, max: 12, log: true, label: 'Density, Mg/m³', ticks: [1, 2, 5, 10], fmt: v => fmt(v) }, y: yr(), aria: 'Strength or stiffness against density',
        readout: (x, y) => hov ? hov.n + (fails(hov) ? ' · ' + fails(hov) : ' · index ' + sig(XS.index(hov, st.idx), 3)) : null,
        onPtr: (x, y, t, p) => { hov = null; XS.MATS.forEach(m => { const v = m[key()]; if (Math.hypot(ch.X(m.rho) - p.x, ch.Y(v) - p.y) < 14) hov = m; }); if (t === 'down' || t === 'drag') { if (!hov || t === 'drag') { st.pos = [x, y]; upd(); } } },
        draw: c => { const sl = 1 / XS.INDEX[st.idx].e, P = st.pos || [3, st.y === 'E' ? 60 : 500], x0 = 1, x1 = 12; const yAt = x => P[1] * Math.pow(x / P[0], sl); c.clipOn(); c.fillPoly([[x0, yAt(x0)], [x1, yAt(x1)], [x1, 1e5], [x0, 1e5]], '#ff4f0012'); c.line([[x0, yAt(x0)], [x1, yAt(x1)]], c.C.acc, 2, [8, 5]); c.clipOff();
          const lab = []; XS.MATS.forEach(m => { const v = m[key()]; if (v == null) return; const X = c.X(m.rho), Y = c.Y(v), f = fails(m), pass = !f && v >= yAt(m.rho); c.ctx.globalAlpha = f ? .2 : 1; c.dot(X, Y, 8, pass ? c.C.acc : c.C.ink3); c.ctx.globalAlpha = 1; if (!f) lab.push([SHORT[m.id] || m.id, X, Y, pass]); });
          const taken = []; c.ctx.font = '500 14px "Inter Tight",sans-serif'; lab.forEach(([n, X, Y, pass]) => { const w = c.ctx.measureText(n).width + 6; for (const [dx, dy] of [[12, 0], [-12 - w, 0], [-w / 2, -18], [-w / 2, 18], [12, -16], [12, 16], [-12 - w, -16], [-12 - w, 16]]) { const r = [X + dx, Y + dy - 9, w, 18]; if (r[0] < c.pad.l || r[0] + w > c.w - c.pad.r || r[1] < c.pad.t || r[1] + 18 > c.h - c.pad.b) continue; if (taken.some(t => r[0] < t[0] + t[2] && t[0] < r[0] + r[2] && r[1] < t[1] + t[3] && t[1] < r[1] + r[3])) continue; taken.push(r); c.ctx.fillStyle = c.C.sheet + 'cc'; c.ctx.fillRect(r[0], r[1], w, 18); c.text(n, r[0] + 3, r[1] + 9, pass ? c.C.accT : c.C.ink2, 'left', c.ctx.font); break; } });
          c.text('drag to move the line · slope ' + fmt(sl, 1), c.pad.l + 8, c.pad.t + 10, c.C.ink2, 'left', '500 14px "Inter Tight",sans-serif'); } });
      const cs = h('div', { cls: 'ctl two' }); pane.appendChild(cs);
      slider(cs, { label: 'Min. temp.', min: 0, max: 1400, step: 10, value: st.minT, fmt: v => fmt(v) + ' °C', on: v => { st.minT = v; upd(); } });
      slider(cs, { label: 'Min. K_Ic', min: 0, max: 100, step: 1, value: st.minK, fmt: v => fmt(v) + ' MPa√m', on: v => { st.minK = v; upd(); } });
      slider(cs, { label: 'Max. cost', min: 1, max: 60, step: 1, value: st.maxC, fmt: v => '×' + fmt(v), on: v => { st.maxC = v; upd(); } });
      const bb = h('button', { cls: 'chip', 'aria-pressed': String(st.burn) }, 'Must not burn'); bb.onclick = () => { st.burn = !st.burn; bb.setAttribute('aria-pressed', String(st.burn)); upd(); }; cs.appendChild(bb);
      const list = h('div', { cls: 'tblw' }); pane.appendChild(list);
      function upd() { ch.o.y = yr(); ch.setup(); ch.draw(); const sl = 1 / XS.INDEX[st.idx].e, P = st.pos || [3, st.y === 'E' ? 60 : 500]; const ok = XS.MATS.filter(m => m[key()] != null && !fails(m) && m[key()] >= P[1] * Math.pow(m.rho / P[0], sl)).sort((a, b) => XS.index(b, st.idx) - XS.index(a, st.idx)); list.innerHTML = `<p class="cap1"><b>${XS.INDEX[st.idx].n}</b>: maximise ${st.y}${XS.INDEX[st.idx].e === 1 ? '' : '^' + sig(XS.INDEX[st.idx].e, 2)}/ρ. Above the line, best first:</p><table class="tbl"><tbody>${ok.slice(0, 6).map((m, i) => `<tr><td class="n">${i + 1}</td><td>${m.n}</td><td class="n">${sig(XS.index(m, st.idx), 3)}</td></tr>`).join('') || '<tr><td>Nothing passes: lower the line or relax a constraint.</td></tr>'}</tbody></table>`; checkCh(ok); }
      const rd = () => ch.draw(); rd.el = pane; REDRAW.add(rd); pane._upd = upd; upd();
    }
    function g2() {
      const ch = Chart(pane, { h: ctx.lab ? 400 : 300, x: { min: 0, max: 1400, label: 'Temperature, °C' }, y: { min: 0, max: 400, label: 'Strength ÷ density, kN·m/kg' }, aria: 'Specific strength against temperature',
        readout: x => fmt(x) + ' °C', onPtr: (x, y, t) => { if (t === 'down' || t === 'drag') { st.T = clamp(x, 0, 1400); upd(); } },
        draw: c => { const fam = {}; XS.MATS.forEach(m => { if (!m.sT.length) return; const pts = []; for (let T = 20; T <= 1400; T += 10) { const s = XS.strengthAt(m, T); if (s == null) break; pts.push([T, s / m.rho]); } const top = best()[0], me = top && top.m === m; c.line(pts, me ? c.C.acc : c.C.ink3, me ? 2.5 : 1.2); });
          c.line([[st.T, 0], [st.T, 400]], c.C.ink, 1.5, [4, 4]); const b = best(); b.slice(0, 3).forEach((e, i) => c.dot(c.X(st.T), c.Y(e.v), 5, i ? c.C.ink2 : c.C.acc)); [[75, 'composites, Al'], [330, 'titanium'], [850, 'nickel'], [1270, 'CMC']].forEach(([T, n]) => c.text(n, c.X(T), c.Y(380), c.C.ink3, 'center', '500 14px "Inter Tight",sans-serif')); } });
      const out = h('div', { 'aria-live': 'polite' }); pane.appendChild(out);
      function best() { return XS.MATS.map(m => { const s = XS.strengthAt(m, st.T); return s == null ? null : { m, v: s / m.rho }; }).filter(Boolean).sort((a, b) => b.v - a.v); }
      function upd() { ch.draw(); const b = best(); out.innerHTML = `<p class="cap1">At <b>${fmt(st.T)} °C</b> the leaders per kilogram: ${b.slice(0, 4).map((e, i) => `${i + 1}. ${e.m.n} (${fmt(e.v)})`).join(' · ')}. Drag the cursor: you are redrawing the materials map of the engine yourself.</p>`; }
      const rd = () => ch.draw(); rd.el = pane; REDRAW.add(rd); upd();
    }
    let chs;
    function chal() {
      const box = h('div'); pane.appendChild(box);
      chs = [challenge(box, 'ash1', 'Fan blade: a light, stiff beam that survives a bird (K<sub>Ic</sub> ≥ 20, works at 100 °C). Set Stiffness → Beam, add the constraints.'), challenge(box, 'ash2', 'Last HP compressor disc at 650 °C. Set min. temp. to 650 with Strength → Tie.'), challenge(box, 'ash3', 'Turbine shroud at 1,250 °C with almost no stress: set min. temp. to 1,250.')];
    }
    function checkCh(ok) {
      if (!chs) return; const ids = ok.map(m => m.id);
      if (st.idx === 'beamE' && st.minK >= 20 && st.minT >= 100 && (ids[0] === 'cfrp' || ids[0] === 'ti64' || (ids.includes('cfrp') && ids.includes('ti64')))) chs[0].done('Carbon/epoxy or Ti-6Al-4V: the two real fan-blade choices.');
      if (st.minT >= 650 && st.minT < 760 && st.y === 'σ' && ok.length && ok.every(m => m.f === 'Nickel' || m.f === 'Ceramic' || m.id === 'tial')) { if (ids.some(i => ['in718', 'pm'].includes(i))) chs[1].done('Nickel only: powder alloy or Inconel 718.'); }
      if (st.minT >= 1250 && ids.includes('cmc')) chs[2].done('SiC/SiC CMC: tough enough, light, and happy at 1,250 °C.');
    }
    show();
  }
};

/* ===== Sim I: materials map of the engine (station scrub + you choose) ===== */
SIMS.choose = { t: 'Materials map of the engine', goal: 'Walk along the engine, then choose the material for eight parts.', lab: 0, data: 1, where: 'x6', kw: 'materials map engine station titanium nickel ceramic composite choose',
  mount(host, ctx) {
    host.appendChild(h('p', { cls: 'cap1', style: 'margin:0 0 4px' }, '<b>Walk the engine.</b> Slide along the axis: the stage lights each part.'));
    const out = h('div'); let idx = 9;
    const sl = slider(host, { label: 'Station', min: 0, max: PARTS.length - 1, step: 1, value: idx, fmt: v => PARTS[v][1].split(' ').slice(0, 2).join(' '), on: v => { idx = v; upd(); } });
    host.appendChild(out);
    const bar = (l, v) => `<div style="display:grid;grid-template-columns:110px 1fr;align-items:center;gap:10px;margin:4px 0"><span style="font:500 14px/18px var(--f-ui);color:var(--s-ink-2)">${l}</span><span style="height:8px;border-radius:4px;background:var(--s-line);overflow:hidden"><i style="display:block;height:100%;width:${v}%;background:${l === 'Temperature' ? ramp(v * 15) : 'var(--accent)'}"></i></span></div>`;
    function upd() { const p = PARTS[idx]; out.innerHTML = `<div class="pred" style="border-style:solid"><p class="pq"><span><b>${p[1]}</b> · ${p[2]}</span></p>${bar('Temperature', p[6])}${bar('Stress', p[7])}${bar('Weight matters', p[8])}<p class="pa"><b>${p[4]}</b>: ${p[5]}. What tries to kill it: ${p[3]}.</p></div>`; S.hi = [p[0]]; if (Math.round(STG.z) !== 0) flyTo(0); stageSync(); }
    upd();
    // you choose
    const Q = [
      ['fanBlades', 'Fan blade: −50 to 60 °C, centrifugal pull and birds', ['Carbon/epoxy with a metal leading edge', 'Nickel superalloy', 'Monolithic ceramic', 'Aluminium casting'], 0, ['Right: strength and stiffness per kg, and it shrugs off fatigue; the metal edge takes the birds.', 'Nickel is three times too heavy for the biggest rotating part.', 'A bird would shatter it: no toughness.', 'Not strong enough per kg, and poor in fatigue.']],
      ['hpcFront', 'Front compressor blisk, 300 °C', ['Ti-6Al-4V', 'Inconel 718', 'Carbon/epoxy', 'SiC/SiC'], 0, ['Right: half the density of nickel, strong to about 500 °C.', 'Works, but twice the weight for no reason at 300 °C.', 'Epoxy softens above about 150 °C.', 'Brittle in impact and far too expensive here.']],
      ['hpcRear', 'Last compressor stage, 650 °C, high-pressure air', ['Titanium', 'Nickel alloy', 'Aluminium', 'Polymer composite'], 1, ['Titanium at 650 °C in high-pressure air can catch fire if a blade rubs. Nickel here.', 'Right: titanium creeps, oxidises and can burn here.', 'Aluminium is long gone above 150 °C.', 'Polymers would char.']],
      ['hptBlade', 'HP turbine blade, gas 1,700 °C, huge pull', ['Equiaxed cast nickel', 'Single-crystal nickel + TBC', 'Titanium', 'Steel'], 1, ['No: hot grain boundaries slide; about 50 °C less capability.', 'Right: the hardest job in the engine.', 'Titanium is finished by about 550 °C.', 'Steel would soften far below this.']],
      ['hptShroud', 'Turbine shroud, 1,250 °C, almost no stress', ['SiC/SiC CMC', 'Inconel 718', 'Ti-6Al-4V', 'Aluminium'], 0, ['Right: a third the density of nickel, good to about 1,300 °C with little cooling air.', '718 collapses above about 650 °C.', 'Far too hot for titanium.', 'It would melt.']],
      ['hptDisc', 'HP turbine disc: burst must never happen', ['Single-crystal nickel', 'Powder-metallurgy nickel', 'CMC', 'Titanium'], 1, ['Single crystals are for blades; a disc needs fine grains and fatigue strength in every direction.', 'Right: clean, fine-grained, dual-microstructure.', 'Too brittle for the highest-energy part.', 'Rim is about 700 °C: too hot.']],
      ['lptLast', 'Last LP turbine stages, 700 °C, weight at the back', ['γ-titanium aluminide', 'Ti-6Al-4V', 'Steel', 'Carbon/epoxy'], 0, ['Right: half the density of nickel, good to about 750 °C.', 'Ti-6Al-4V gives up around 350–500 °C.', 'Heavy and soft when hot.', 'Epoxy cannot take it.']],
      ['fanCase', 'Fan case: must catch a released blade', ['Aramid (Kevlar) wrap over a light case', 'Thin aluminium only', 'Monolithic ceramic', 'Glass'], 0, ['Right: a goalkeeper’s net that soaks up the energy.', 'Not enough energy absorption per kg.', 'Would shatter.', 'Would shatter.']]
    ];
    const qb = h('div', { cls: 'pred' }); host.appendChild(qb); let qi = 0, score = 0;
    function q() { if (qi >= Q.length) { qb.innerHTML = `<p class="pq">${ico('tick')}<span><b>${score} of ${Q.length}.</b> ${score >= 7 ? 'You have redrawn the materials map of the engine.' : 'Each wrong pick hides a lesson: temperature, weight, fire, or toughness.'}</span></p>`; const b = h('button', { cls: 'btn-os' }, 'Again'); b.onclick = () => { qi = 0; score = 0; q(); }; qb.appendChild(b); if (score >= 7) { XST.sims.choose = 1; saveX(); } return; }
      const [id, t, o, a, why] = Q[qi]; S.hi = [id]; if (Math.round(STG.z) !== 0) flyTo(0); stageSync();
      qb.innerHTML = `<p class="pq">${ico('hand')}<span><b>You choose (${qi + 1}/${Q.length}).</b> ${t}</span></p>`; const cs = h('div', { cls: 'chips' }); qb.appendChild(cs); const pa = h('p', { cls: 'pa' }); qb.appendChild(pa);
      o.forEach((x, i) => { const b = h('button', { cls: 'chip' }, x); b.onclick = () => { $$('button', cs).forEach((y, j) => { y.disabled = true; y.classList.toggle('ok', j === a); y.classList.toggle('no', j === i && i !== a); }); if (i === a) score++; pa.innerHTML = why[i]; const n = h('button', { cls: 'btn-os', style: 'margin-top:8px' }, 'Next'); n.onclick = () => { qi++; q(); }; qb.appendChild(n); }; cs.appendChild(b); });
    }
    q();
  }
};
