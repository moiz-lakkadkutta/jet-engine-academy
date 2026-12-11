/* ===== Sim A: tensile test machine ===== */
const TCOL = { steel: '#8b949f', al: '#c9d1d9', ti: '#8fa3b8', in718: '#c08a4a', sx: '#d9a45c', cfrp: '#3a3f48', sic: '#efe6d2', cmc: '#e2d6bd' };
SIMS.tensile = { t: 'Tensile test machine', goal: 'Pull it until it breaks. Read stiff, strong and tough off one curve.', lab: 1, data: 1, where: 'x2', kw: 'stress strain yield uts toughness modulus pull',
  how: `<p>Ductile metals: Ramberg-Osgood to the peak, <span class="eqi">ε = σ/E + 0.002(σ/σ<sub>y</sub>)<sup>n</sup></span>, with n = ln(ε<sub>u</sub>/0.002)/ln(UTS/σ<sub>y</sub>); after the peak (necking) the stress falls parabolically to 80% of UTS at fracture. Brittle: σ = Eε to failure. SiC/SiC: slope E to the 165 MPa matrix-cracking limit, a smooth knee, then the fibres’ slope with small saw-teeth (each a matrix crack). Toughness is the trapezoid area under the points, in MJ/m³ (MPa × strain). True stress σ<sub>t</sub> = σ(1+ε), true strain ε<sub>t</sub> = ln(1+ε), valid up to the peak; necking starts where the slope of the true curve equals the true stress (Considère).</p>`,
  mount(host, ctx) {
    const st = { m: XS.TENS.find(m => m.id === (ctx.opt || 'ti')) || XS.TENS[2], e: 0, play: 0, pins: [], perkg: false, tru: false, taps: [], mode: null, offs: false, peak: null, fill: false, unl: null };
    let cv = XS.tensileCurve(st.m);
    const chips = h('div', { cls: 'chips scroll cx' }); host.appendChild(chips);
    XS.TENS.forEach(m => { const b = h('button', { cls: 'chip', 'aria-pressed': String(m === st.m) }, `<i class="td" style="background:${TCOL[m.id]}"></i>` + m.n); b.onclick = () => { st.m = m; cv = XS.tensileCurve(m); reset(); $$('.chip', chips).forEach(x => x.setAttribute('aria-pressed', String(x === b))); }; chips.appendChild(b); });
    const g = h('div', { cls: 'grid2s' }); host.appendChild(g);
    const rig = h('div'); g.appendChild(rig); const right = h('div'); g.appendChild(right);
    const maxE = () => Math.max(cv.ef, ...st.pins.map(p => p.c.ef)) * 1.06;
    const yv = (p, c, m) => { let e = p[0], s = p[1]; if (st.tru && m.k === 'd' && e <= c.eU) { s = s * (1 + e); e = Math.log(1 + e); } if (st.perkg) s = s / m.rho; return [e * 100, s]; };
    const maxS = () => { let mx = 0; [[cv, st.m]].concat(st.pins.map(p => [p.c, p.m])).forEach(([c, m]) => c.pts.forEach(p => { const v = yv(p, c, m)[1]; if (v > mx) mx = v; })); return mx * 1.12 || 100; };
    const ch = Chart(right, { h: w => ctx.lab ? 380 : (w < 300 ? 250 : 270), x: { min: 0, max: 1, label: st.tru ? 'True strain, %' : 'Strain, %' }, y: { min: 0, max: 1, label: 'Stress, MPa' }, aria: 'Stress-strain chart',
      readout: (x, y) => { const s = XS.sigmaAt(cv, x / 100); return fmt(x, 2) + '%  ' + fmt(st.perkg ? s / st.m.rho : s) + (st.perkg ? ' kN·m/kg' : ' MPa'); },
      onPtr: (x, y, t) => { if (t !== 'up') return; const e = x / 100; if (st.mode === 'E') { if (e > 0 && e <= cv.ef) { st.taps.push([e, XS.sigmaAt(cv, e)]); if (st.taps.length >= 2) { st.mode = null; } upd(); } } else if (st.mode === 'peak') { let best = null; cv.pts.forEach(p => { if (p[0] <= st.e + 1e-9 && (!best || Math.abs(p[0] - e) < Math.abs(best[0] - e))) best = p; }); if (best) { st.peak = best; st.mode = null; upd(); } } },
      draw: c => {
        c.clipOn();
        st.pins.forEach(p => { const pts = p.c.pts.map(q => yv(q, p.c, p.m)); c.line(pts, c.C.ink2, 1.5); const l = pts[pts.length - 1]; c.label(p.m.n.split(' (')[0], c.X(l[0]) - 4, c.Y(l[1]) - 12, c.C.ink2, 'right'); });
        const done = cv.pts.filter(p => p[0] <= st.e + 1e-12); if (done.length && st.e > 0) done.push([st.e, XS.sigmaAt(cv, st.e)]);
        const pts = done.map(q => yv(q, cv, st.m));
        if (st.fill && pts.length > 1) { const x = c.ctx; x.beginPath(); x.moveTo(c.X(0), c.Y(0)); pts.forEach(p => x.lineTo(c.X(p[0]), c.Y(p[1]))); x.lineTo(c.X(pts[pts.length - 1][0]), c.Y(0)); x.closePath(); x.fillStyle = '#ff4f0033'; x.fill(); }
        c.line(cv.pts.map(q => yv(q, cv, st.m)), c.C.line, 1.5, [4, 4]);
        c.line(pts, c.C.acc, 2.5);
        if (st.unl) { const [e, s] = st.unl, set = e - s / st.m.E; c.line([[e * 100, st.perkg ? s / st.m.rho : s], [set * 100, 0]].map(p => p), c.C.cold, 2, [6, 4]); c.label('permanent set ' + fmt(set * 100, 2) + '%', c.X(set * 100) + 6, c.Y(0) - 14, c.C.ink); }
        st.taps.forEach(p => c.dot(c.X(p[0] * 100), c.Y(st.perkg ? p[1] / st.m.rho : p[1]), 5, c.C.cold));
        if (st.taps.length === 2) { const [a, b] = st.taps, k = (b[1] - a[1]) / (b[0] - a[0]); c.line([[0, a[1] - k * a[0]], [Math.min(maxE(), (maxS() - a[1] + k * a[0]) / k) * 100, 0]].map((p, i) => i ? [p[0], (a[1] + k * (p[0] / 100 - a[0])) * (st.perkg ? 1 / st.m.rho : 1)] : [0, (a[1] - k * a[0]) * (st.perkg ? 1 / st.m.rho : 1)]), c.C.cold, 1.5); }
        if (st.offs && st.m.k === 'd') { const E = learnerE() || st.m.E; const top = maxS() * (st.perkg ? st.m.rho : 1); c.line([[0.2, 0], [(0.002 + top / E) * 100, top / (st.perkg ? st.m.rho : 1)]], c.C.ink, 1.5, [6, 4]); const y = yieldBy(E); if (y) { c.dot(c.X(y[0] * 100), c.Y(y[1] / (st.perkg ? st.m.rho : 1)), 6, c.C.acc, 1); c.label('0.2% proof ' + fmt(y[1]) + ' MPa', c.X(y[0] * 100) + 10, c.Y(y[1] / (st.perkg ? st.m.rho : 1)) + 16, c.C.ink); } }
        if (st.peak) { c.dot(c.X(st.peak[0] * 100), c.Y(st.peak[1] / (st.perkg ? st.m.rho : 1)), 6, c.C.acc, 1); }
        if (st.e > 0) { const p = yv([st.e, XS.sigmaAt(cv, st.e)], cv, st.m); c.dot(c.X(p[0]), c.Y(p[1]), 4.5, c.C.acc); }
        if (st.tru && st.m.k === 'd') { const tp = cv.pts.filter(p => p[0] <= cv.eU).map(p => [Math.log(1 + p[0]), p[1] * (1 + p[0])]); let cons = null; for (let i = 5; i < tp.length - 1; i++) { const sl = (tp[i + 1][1] - tp[i - 1][1]) / (tp[i + 1][0] - tp[i - 1][0]); if (sl <= tp[i][1]) { cons = tp[i]; break; } } if (cons) { const s = st.perkg ? cons[1] / st.m.rho : cons[1]; c.dot(c.X(cons[0] * 100), c.Y(s), 6, c.C.cold, 1); c.label('Considère: necking starts', c.X(cons[0] * 100) - 8, c.Y(s) - 16, c.C.ink, 'right'); } }
        c.clipOff();
      } });
    const cap = h('p', { cls: 'cap1', 'aria-live': 'polite' }); right.appendChild(cap);
    const ctl = h('div', { cls: 'ctl' }); host.appendChild(ctl);
    const sl = slider(ctl, { label: 'Crosshead', min: 0, max: 1, step: 0.001, value: 0, fmt: v => fmt(v * cv.ef * 100, 2) + '%', on: v => { st.play = 0; setE(v * cv.ef); } });
    const row = h('div', { cls: 'row cx' }); host.appendChild(row);
    const bPull = h('button', { cls: 'btn-os' }, ico('play') + 'Pull to break'); bPull.onclick = () => { if (st.e >= cv.ef) reset(); if (S.rm) { setE(cv.ef); return; } st.play = 1; st.t0 = now(); st.e0 = st.e; loop(); }; row.appendChild(bPull);
    const bUn = h('button', { cls: 'btn-os' }, 'Unload here'); bUn.onclick = () => { if (st.e > 0 && st.e < cv.ef) { st.unl = [st.e, XS.sigmaAt(cv, st.e)]; upd(); } }; row.appendChild(bUn);
    const bPin = h('button', { cls: 'btn-os' }, ico('pin') + 'Pin to compare'); bPin.onclick = () => { if (!st.pins.find(p => p.m === st.m)) { st.pins.push({ m: st.m, c: cv }); if (st.pins.length > 3) st.pins.shift(); } upd(); }; row.appendChild(bPin);
    const bR = h('button', { cls: 'btn-os' }, ico('reset') + 'Reset'); bR.onclick = () => { st.pins = []; reset(); }; row.appendChild(bR);
    const tg = h('div', { cls: 'row cx' }); host.appendChild(tg);
    const tk = h('button', { cls: 'chip', 'aria-pressed': 'false' }, 'Per kg (specific strength)'); tk.onclick = () => { st.perkg = !st.perkg; tk.setAttribute('aria-pressed', String(st.perkg)); ch.o.y.label = st.perkg ? 'Stress ÷ density, kN·m/kg' : 'Stress, MPa'; upd(); }; tg.appendChild(tk);
    if (S.level >= 3) { const tt = h('button', { cls: 'chip', 'aria-pressed': 'false' }, 'True stress'); tt.onclick = () => { st.tru = !st.tru; tt.setAttribute('aria-pressed', String(st.tru)); ch.o.x.label = st.tru ? 'True strain, %' : 'Strain, %'; upd(); }; tg.appendChild(tt); }
    const ro = readouts(host, [['s', 'Stress, MPa'], ['e', 'Strain'], ['F', 'Force, kN'], ['T', 'Energy so far, MJ/m³', 1]]);
    // extract
    const ex = h('div', { cls: 'pred cx' }, `<p class="pq">${ico('hand')}<span><b>Extract the numbers yourself.</b> Each step ticks when done.</span></p><div class="chips" id="exb"></div><div class="tblw"><table class="tbl"><thead><tr><th></th><th>You</th><th>The app</th><th>Diff.</th></tr></thead><tbody></tbody></table></div>`); host.appendChild(ex);
    const exb = $('#exb', ex); exb.removeAttribute('id');
    const mk = (l, f) => { const b = h('button', { cls: 'chip' }, l); b.onclick = f; exb.appendChild(b); return b; };
    const b1 = mk('1 · Tap two points on the straight start', () => { if (st.e < cv.eU * 0.3 && st.m.k === 'd') { setE(Math.min(cv.ef, (st.m.sy * 1.2) / st.m.E + 0.01)); } else if (st.e === 0) setE(cv.ef * 0.5); st.taps = []; st.mode = 'E'; upd(); });
    const b2 = mk('2 · Draw the 0.2% offset line', () => { st.offs = !st.offs; if (st.e < cv.eU) setE(Math.min(cv.ef, cv.eU)); upd(); });
    const b3 = mk('3 · Tap the peak', () => { st.mode = 'peak'; if (st.e < cv.eU) setE(cv.ef); upd(); });
    const b4 = mk('4 · Fill the area', () => { if (st.e < cv.ef) setE(cv.ef); st.fill = true; upd(); });
    const tb = $('tbody', ex);
    function learnerE() { if (st.taps.length < 2) return null; const [a, b] = st.taps; return (b[1] - a[1]) / (b[0] - a[0]); }
    function yieldBy(E) { if (st.m.k !== 'd') return null; for (let i = 1; i < cv.pts.length; i++) { const p = cv.pts[i], q = cv.pts[i - 1], f1 = p[1] - E * (p[0] - 0.002), f0 = q[1] - E * (q[0] - 0.002); if (f0 > 0 && f1 <= 0) { const t = f0 / (f0 - f1); return [lerp(q[0], p[0], t), lerp(q[1], p[1], t)]; } } return null; }
    const pd = (a, b) => a == null || b == null ? '—' : (a === b ? '0%' : (a > b ? '+' : '') + fmt((a - b) / b * 100, 1) + '%');
    function table() {
      const lE = learnerE(), aE = st.m.E, ly = st.offs ? yieldBy(lE || aE) : null, ay = yieldBy(aE), up = cv.pts.reduce((m, p) => p[1] > m ? p[1] : m, 0), A = XS.area(cv.pts);
      const r = [['E, GPa', lE && lE / 1000, aE / 1000, 1], ['Yield (0.2%), MPa', ly && ly[1], ay && ay[1], 0], ['UTS, MPa', st.peak && st.peak[1], up, 0], ['Toughness, MJ/m³', st.fill ? XS.area(cv.pts, st.e) : null, A, A < 1 ? 2 : 0]];
      tb.innerHTML = r.map(x => `<tr><td>${x[0]}</td><td class="n">${x[1] == null ? '—' : fmt(x[1], x[3])}</td><td class="n">${x[2] == null ? 'n/a' : fmt(x[2], x[3])}</td><td class="n">${x[2] == null ? '' : pd(x[1], x[2])}</td></tr>`).join('');
      b1.classList.toggle('ok', !!lE); b2.classList.toggle('ok', !!ly); b3.classList.toggle('ok', !!st.peak); b4.classList.toggle('ok', st.fill);
      if (lE && ly && st.peak && st.fill) { XST.sims.tensile = 1; saveX(); }
    }
    predict(host, 'Which absorbs more energy before breaking: the ceramic (stiffest here) or mild steel (weakest metal here)?', ['The ceramic', 'Mild steel'], 1, 'Mild steel soaks up about 100 MJ/m³; monolithic SiC about 0.1. Roughly a thousand times. Pull both and fill the area to see it.', 'tens');
    const chal = challenge(host, 'tens_ch', 'Find the stiffest, the strongest and the toughest material. They are three different materials.');
    const cs = h('div', { cls: 'row' }); chal.el.after(cs);
    const picks = {}; [['stiff', 'Stiffest'], ['strong', 'Strongest'], ['tough', 'Toughest']].forEach(([k, l]) => { const s = h('select', { cls: 'sel', 'aria-label': l }, `<option value="">${l}…</option>` + XS.TENS.map(m => `<option value="${m.id}">${m.n}</option>`).join('')); s.onchange = () => { picks[k] = s.value; check(); }; cs.appendChild(s); });
    function check() { const ok = picks.stiff === 'sic' && picks.strong === 'cfrp' && (picks.tough === 'in718' || picks.tough === 'steel'); if (ok) chal.done('Stiff, strong and tough: three different winners.'); else if (picks.stiff && picks.strong && picks.tough) toast('Not yet: compare slopes, peaks and areas.'); }
    // rig svg
    function rigSVG() {
      const H = ctx.lab ? 380 : 270, s = st.e, broke = s >= cv.ef - 1e-9, ext = Math.min(s, cv.ef) * 5 * 120, neck = st.m.k === 'd' && s > cv.eU ? clamp((s - cv.eU) / (cv.ef - cv.eU), 0, 1) : 0;
      const T = Math.max(0, XS.sigmaAt(cv, s)) / (cv.pts.reduce((m, p) => Math.max(m, p[1]), 0) || 1);
      const y0 = 40, L = 120, gap = broke ? 16 : 0, top = y0 + 10, bot = top + 26 + L + ext + 26 + gap;
      const w = 26 - neck * 12, glow = `rgba(255,79,0,${(0.15 + 0.6 * T).toFixed(2)})`;
      const half = (yA, yB, flip) => { const mid = (yA + yB) / 2; return `M${75 - 9},${yA} L${75 - 9},${yA + 20} L${75 - 13 + 0},${yA + 26} L${75 - 13},${yB} L${75 + 13},${yB} L${75 + 13},${yA + 26} L${75 + 9},${yA + 20} L${75 + 9},${yA}Z`; };
      let spec;
      const gTop = top + 26, gBot = gTop + L + ext;
      const mc = TCOL[st.m.id] || '#cfcac0', nk = neck * 18, mid = (gTop + gBot) / 2;
      if (!broke) spec = `<path d="M66,${top} h18 v20 l4,6 Q${88 - nk},${mid} 88,${gBot} l-4,6 v20 h-18 v-20 l-4,-6 Q${62 + nk},${mid} 62,${gTop} l4,-6z" fill="${mc}" stroke="#6d675e"/><path d="M62,${(gTop + gBot) / 2 - 20} q${13 - w / 2},20 0,40 M88,${(gTop + gBot) / 2 - 20} q${-(13 - w / 2)},20 0,40" stroke="${glow}" stroke-width="${neck ? 3 : 0}" fill="none"/>`;
      else { const m = (gTop + gBot) / 2, kind = st.m.k; const end = (y, up) => kind === 'd' ? `<path d="M${75 - w / 2},${y} q${w / 2},${up ? 7 : -7} ${w},0" fill="none" stroke="#8a857c"/>` : kind === 'c' ? Array.from({ length: 7 }, (_, i) => `<line x1="${64 + i * 3.6}" y1="${y}" x2="${64 + i * 3.6 + (i % 2 ? 1 : -1)}" y2="${y + (up ? 6 + (i % 3) * 3 : -6 - (i % 3) * 3)}" stroke="#8a857c"/>`).join('') : `<line x1="62" y1="${y}" x2="88" y2="${y}" stroke="#fff" stroke-dasharray="2 3"/>`;
        spec = `<path d="M66,${top} h18 v20 l4,6 v${m - gTop - 4} h-26 v-${m - gTop - 4} l4,-6z" fill="${mc}" stroke="#6d675e"/>${end(m - 4, 1)}<path d="M62,${m + 12} h26 v${gBot - m - 12 + gap} l-4,6 v20 h-18 v-20 l-4,-6z" fill="${mc}" stroke="#6d675e"/>${end(m + 12, 0)}`; }
      rig.innerHTML = `<svg viewBox="0 0 150 ${H}" width="100%" height="${H}" role="img" aria-label="Test frame with specimen" class="${broke ? 'snap' : ''}"><rect x="8" y="${y0 - 30}" width="10" height="${H - 20}" rx="3" fill="var(--tile)"/><rect x="132" y="${y0 - 30}" width="10" height="${H - 20}" rx="3" fill="var(--tile)"/><rect x="4" y="${top - 26}" width="142" height="18" rx="4" fill="var(--s-ink-3)"/><text x="75" y="${top - 13}" text-anchor="middle" font-size="14" fill="var(--sheet)" font-family="Inter Tight,system-ui,sans-serif">crosshead ↑</text><rect x="56" y="${top - 6}" width="38" height="26" rx="3" fill="var(--s-ink-2)"/>${spec}<rect x="56" y="${bot - 22}" width="38" height="26" rx="3" fill="var(--s-ink-2)"/><rect x="4" y="${H - 18}" width="142" height="14" rx="4" fill="var(--s-ink-3)"/>${!broke ? `<rect x="90" y="${gTop + 10}" width="8" height="${L + ext - 20}" fill="none" stroke="var(--cold)" stroke-width="2"/><text x="101" y="${gTop + 14}" font-size="14" fill="var(--s-ink-2)" font-family="Inter Tight,system-ui,sans-serif" transform="rotate(90 101 ${gTop + 14})">extensometer</text>` : ''}</svg>`;
    }
    function setE(e) { st.e = clamp(e, 0, cv.ef); upd(); }
    function reset() { st.e = 0; st.play = 0; st.taps = []; st.mode = null; st.offs = false; st.peak = null; st.fill = false; st.unl = null; upd(); }
    function upd() {
      const s = XS.sigmaAt(cv, st.e), broke = st.e >= cv.ef - 1e-9;
      ch.o.x.max = maxE() * 100; ch.o.y.max = maxS(); ch.setup(); ch.draw(); rigSVG(); sl.set(st.e / cv.ef, true);
      ro.set('s', fmt(s)); ro.set('e', fmt(st.e * 100, 2) + '%'); ro.set('F', fmt(s * XS.A0 / 1000, 1)); ro.set('T', fmt(XS.area(cv.pts, st.e), XS.area(cv.pts) < 1 ? 2 : 1));
      const elas = st.m.k === 'd' ? st.e < (st.m.sy / st.m.E) : st.m.k === 'c' ? st.e < 165 / st.m.E : true;
      cap.innerHTML = st.mode === 'E' ? `<b>Tap two points</b> on the straight first part of the curve: their slope is the stiffness E.` : st.mode === 'peak' ? '<b>Tap the highest point</b> of the curve: that is the UTS.' : broke ? `<b>Broken.</b> ${st.m.k === 'd' ? 'Cup-and-cone ends: it necked first and soaked up energy.' : st.m.k === 'c' ? 'Brushy ends: fibres pulled out of the cracked matrix.' : 'Flat, sparkling ends: no warning, almost no energy.'} Stiff = steep start, strong = high curve, tough = big area.` : st.e === 0 ? 'Drag the crosshead or press <b>Pull to break</b>. Stiff = steep start, strong = high curve, tough = big area.' : elas ? 'Elastic: let go now and it springs back.' : st.m.k === 'd' && st.e > cv.eU ? 'Necking: the bar thins in one spot, so the force falls.' : st.m.k === 'c' ? 'The matrix is cracking; the fibres carry on.' : 'Plastic: it will stay stretched. Try <b>Unload here</b>.';
      table();
    }
    function loop() { if (!st.play || !host.isConnected) return; const t = (now() - st.t0) / 3200; setE(lerp(st.e0, cv.ef, clamp(t, 0, 1))); if (t < 1) requestAnimationFrame(loop); else st.play = 0; }
    const rd = () => upd(); rd.el = host; REDRAW.add(rd);
    upd();
  }
};

/* ===== Sim B: creep rig and Larson-Miller ===== */
SIMS.creep = { t: 'Creep rig and Larson-Miller', goal: 'Hang a weight on hot metal and wait. Then trade temperature for time.', lab: 1, data: 'Illustrative model, not design data. CMSX-4 is anchored to 982 °C / 248 MPa ≈ 280 h (Superalloys 2016); the other alloys are illustrative.', where: 'x2', kw: 'creep larson miller rupture life temperature stress',
  how: `<p>Creep is thermally activated: <span class="eqi">t<sub>r</sub> = A·exp(Q/RT)·f(σ)</span>. Take logs and you get <span class="eqi">T(log t<sub>r</sub> + C) = Q/(2.303R)</span>, so the Larson-Miller P is activation energy in disguise (P = 28,200 ↔ Q ≈ 540 kJ/mol). The master curve here is <span class="eqi">log σ = A − B(P/1000 − P₀)</span>, so t<sub>r</sub> = 10<sup>P(σ)/T − 20</sup>. Along a line of constant temperature the stress exponent is n = 1000/(B·T) ≈ 6.6 at 982 °C (Norton: ε̇ = Aσⁿe<sup>−Q/RT</sup>). Curve shape with τ = t/t<sub>r</sub>: ε = ε<sub>p</sub>(1 − e<sup>−12τ</sup>) + ε<sub>s</sub>τ + ε<sub>t</sub>(e<sup>7τ</sup> − 1)/(e<sup>7</sup> − 1). Limits: C is not truly constant and mechanisms change (primary creep at 750 °C, rafting above 1,000 °C), so never extrapolate more than about a factor of 3 in time (ECCC guidance).</p>`,
  mount(host, ctx) {
    const st = { a: XS.CREEP[0], T: 982, s: 248, t: 0, play: 0, sp: 10 };
    const chips = h('div', { cls: 'chips scroll cx' }); host.appendChild(chips);
    XS.CREEP.forEach(a => { const b = h('button', { cls: 'chip', 'aria-pressed': String(a === st.a) }, a.n); b.onclick = () => { st.a = a; $$('.chip', chips).forEach(x => x.setAttribute('aria-pressed', String(x === b))); const T0 = a.id === 'sx' ? 982 : a.id === 'eq' ? 900 : a.id === 'in718' ? 650 : 450, s0 = a.id === 'sx' ? 248 : a.id === 'eq' ? 200 : a.id === 'in718' ? 600 : 400; sT = mkT(); sS = mkS(); sT.set(T0, 1); sS.set(s0, 1); st.T = T0; st.s = s0; st.t = 0; upd(); }; chips.appendChild(b); });
    const g = h('div', { cls: 'grid2s crg' }); host.appendChild(g); const rig = h('div', { cls: 'rig' }); g.appendChild(rig); const right = h('div'); g.appendChild(right); const horiz = () => !ctx.lab || host.clientWidth < 720 || LAY.cls === 'phone'; g.classList.toggle('stk', horiz());
    const tr = () => XS.ruptureLife(st.a, st.T, st.s);
    const ch = Chart(right, { h: w => ctx.lab ? 340 : 260, x: { min: 0, max: 300, label: 'Time, hours' }, y: { min: 0, max: 16, label: 'Creep strain, %' }, aria: 'Creep strain against time',
      readout: x => { const t = tr(), e = XS.creepStrain(st.a, x / t) * 100; return fmt(x) + ' h  ' + (x <= t ? fmt(e, 2) + '%' : 'broken'); },
      onPtr: (x, y, t) => { if (t === 'down' || t === 'drag') { st.play = 0; st.t = clamp(x, 0, tr()); upd(true); } },
      draw: c => {
        const t = tr(), a = st.a, t3 = Math.log(a.es * (Math.exp(7) - 1) / (7 * a.et)) / 7, x = c.ctx, Y0 = c.Y(c.o.y.min), Y1 = c.Y(c.o.y.max);
        [[0, .12, 'Primary', '#4b6bd6', '2e'], [.12, t3, 'Secondary', '#2aa198', '2e'], [t3, 1, 'Tertiary', '#ff4f00', '29']].forEach(([p, q, n, cc, al]) => { x.fillStyle = cc + al; x.fillRect(c.X(p * t), Y1, c.X(q * t) - c.X(p * t), Y0 - Y1); const w = c.X(q * t) - c.X(p * t); if (w > 64) c.text(n, (c.X(p * t) + c.X(q * t)) / 2, Y1 + 10, cc, 'center', '600 14px "Inter Tight",sans-serif'); });
        const pts = []; for (let i = 0; i <= 200; i++) { const tau = i / 200; pts.push([tau * t, XS.creepStrain(a, tau) * 100]); }
        c.line(pts, c.C.line, 1.5, [4, 4]);
        const done = pts.filter(p => p[0] <= st.t); if (st.t > 0) done.push([st.t, XS.creepStrain(a, st.t / t) * 100]); c.line(done, c.C.acc, 2.5);
        const t1 = XS.timeToStrain(a, t, 0.01); if (isFinite(t1)) { c.line([[0, 1], [c.o.x.max, 1]], c.C.ink, 2); c.dot(c.X(t1), c.Y(1), 5, c.C.ink); c.label('1%: blade tip touches the casing', c.X(t1) + 8, c.Y(1) - 6, c.C.ink); }
        if (st.t >= t) { const e = XS.creepStrain(a, 1) * 100; c.label('rupture', c.X(t) - 6, c.Y(e) + 4, c.C.accT, 'right'); }
        else if (st.t > 0) c.dot(c.X(st.t), c.Y(XS.creepStrain(a, st.t / t) * 100), 4.5, c.C.acc);
      } });
    const cap = h('p', { cls: 'cap1', 'aria-live': 'polite' }); right.appendChild(cap);
    const ctl = h('div', { cls: 'ctl two' }); host.appendChild(ctl);
    const mkT = () => { if (sT) sT.el.remove(); return slider(ctl, { label: 'Temperature', min: st.a.T[0], max: st.a.T[1], step: 1, value: st.T, fmt: v => fmt(v) + ' °C', on: v => { st.T = v; st.t = Math.min(st.t, tr()); upd(); } }); };
    const mkS = () => { if (sS) sS.el.remove(); return slider(ctl, { label: 'Stress', min: st.a.s[0], max: st.a.s[1], step: 1, value: st.s, fmt: v => fmt(v) + ' MPa', on: v => { st.s = v; st.t = Math.min(st.t, tr()); upd(); } }); };
    let sT = null, sS = null; sT = mkT(); sS = mkS();
    const row = h('div', { cls: 'row cx' }); host.appendChild(row);
    const bp = h('button', { cls: 'btn-os' }, ico('play') + 'Run the test'); row.appendChild(bp);
    bp.onclick = () => { if (st.t >= tr()) st.t = 0; if (S.rm) { st.t = tr(); upd(); return; } st.play = !st.play; st.last = now(); bp.innerHTML = st.play ? ico('pause') + 'Pause' : ico('play') + 'Run the test'; if (st.play) loop(); };
    const stp = h('button', { cls: 'btn-os' }, ico('step') + 'Step'); stp.onclick = () => { st.play = 0; st.t = Math.min(tr(), st.t + tr() / 10); upd(); }; row.appendChild(stp);
    segc(row, [['1', '×1'], ['10', '×10'], ['100', '×100']], '10', v => st.sp = +v).title = '1 s = 100 h at ×1';
    const ro = readouts(host, [['tr', 'Rupture life', 1], ['yr', 'Years of non-stop running'], ['t1', 'Time to 1% strain'], ['P', 'Larson-Miller P'], ['Th', 'T / T melt'], ['em', 'Min. creep rate, per h']]);
    if (S.level <= 2) host.appendChild(h('p', { cls: 'cap1' }, '<b>T / T melt</b>: how close to melting, measured in kelvin (above 0.4 creep matters; 0.86 is very hot). <b>Min. creep rate</b>: the steady stretch per hour in the middle stage.'));
    if (!S.rm && W_.IntersectionObserver) { const io = new IntersectionObserver(es => { if (es[0].isIntersecting && !st.t && !st.play) { io.disconnect(); setTimeout(() => { if (!st.t && !st.play) bp.onclick(); }, 500); } }, { threshold: .5 }); io.observe(g); }
    // master curve
    const mc = h('div'); host.appendChild(mc); mc.appendChild(h('p', { cls: 'slabel', style: 'margin:18px 0 8px' }, 'The master curve'));
    const ch2 = Chart(mc, { h: ctx.lab ? 300 : 230, x: { min: 14, max: 32, label: 'Larson-Miller P ÷ 1,000 (T in K, t in h)' }, y: { min: 50, max: 1500, log: true, label: 'Stress, MPa', ticks: [50, 100, 200, 500, 1000] }, aria: 'Larson-Miller master curves',
      readout: x => fmt(x * 1000) + ' · ' + fmt(XS.lmSigma(st.a, x * 1000)) + ' MPa on this alloy',
      onPtr: (x, y, t) => { if (t === 'down' || t === 'drag') { const P = clamp(x * 1000, XS.lmP(st.a, st.a.s[1]), XS.lmP(st.a, st.a.s[0])); st.s = Math.round(XS.lmSigma(st.a, P)); sS.set(st.s, 1); st.t = Math.min(st.t, tr()); upd(); } },
      draw: c => { XS.CREEP.forEach(a => { const p0 = XS.lmP(a, a.s[1]), p1 = XS.lmP(a, a.s[0]); const pts = []; for (let i = 0; i <= 30; i++) { const P = lerp(p0, p1, i / 30); pts.push([P / 1000, XS.lmSigma(a, P)]); } const me = a === st.a; c.line(pts, me ? c.C.acc : c.C.ink3, me ? 2.5 : 1.5); const l = pts[me ? 30 : 0]; c.label(a.n.split(' ')[0], c.X(l[0]) + (me ? 6 : -6), c.Y(l[1]) + (me ? 10 : -12), me ? c.C.accT : c.C.ink2, me ? 'left' : 'right'); });
        const P = XS.lmP(st.a, st.s); c.dot(c.X(P / 1000), c.Y(st.s), 7, c.C.acc); c.dot(c.X(P / 1000), c.Y(st.s), 11, c.C.acc, 1); } });
    mc.appendChild(h('p', { cls: 'cap1' }, 'Drag along the line: same P means the same damage, whatever mix of temperature and time made it.'));
    // plan a short test (single crystal)
    const plan = h('div', { cls: 'pred' }); host.appendChild(plan);
    const Pt = (900 + XS.K0) * (20 + 4.30103);
    plan.innerHTML = `<p class="pq">${ico('bulb')}<span><b>Plan a short test.</b> A single-crystal blade must last 20,000 h at 900 °C. Nobody can wait 2 years. Raise the test temperature until the test lasts under 500 h, at the same stress.</span></p>`;
    const sp = slider(plan, { label: 'Test temp.', min: 900, max: 1050, step: 1, value: 900, fmt: v => fmt(v) + ' °C', on: () => pl() });
    const po = h('p', { cls: 'pa', 'aria-live': 'polite' }); plan.appendChild(po);
    function pl() { const a = XS.CREEP[0], s = XS.lmSigma(a, Pt), t = Math.pow(10, Pt / (sp.v + XS.K0) - 20); po.innerHTML = `Design stress at P = ${fmt(Pt)}: <b>${fmt(s)} MPa</b>. Test at ${fmt(sp.v)} °C lasts <b>${fmt(t)} h</b>${t < 500 ? ' ✔ under 500 h: same P, same stress, an equivalent test. This is exactly what Larson and Miller invented the parameter for (1952).' : '.'}`; if (t < 500) { XST.sims.creepplan = 1; saveX(); } }
    pl();
    predict(host, 'Raise the temperature by just 15 °C at the same stress. Life changes by…', ['−5%', '−20%', 'about half', 'almost nothing'], 2, 'At 982 °C, d log t/dT = −P/T² gives ×0.5 for every 15–17 °C. Try it: 982 → 997 °C at 248 MPa.', 'creep');
    const chal = challenge(host, 'creep_ch', 'Make the single crystal last 10,000 h at 150 MPa. How hot can it run?');
    function upd(nodraw) {
      const t = tr(), a = st.a, t1 = XS.timeToStrain(a, t, 0.01), P = XS.lmP(a, st.s);
      ch.o.x.max = t * 1.06; ch.o.y.max = (XS.creepStrain(a, 1) * 100) * 1.12; ch.setup(); ch.draw(); ch2.draw();
      ro.set('tr', sig(t, 3) + ' h'); ro.set('yr', fmt(t / 8766, t / 8766 < 1 ? 2 : 1)); ro.set('t1', isFinite(t1) ? sig(t1, 3) + ' h' : '—'); ro.set('P', fmt(P)); ro.set('Th', fmt((st.T + XS.K0) / a.Ts, 2)); ro.set('em', (a.es / t).toExponential(1));
      const tau = st.t / t;
      cap.innerHTML = st.t >= t ? `<b>Ruptured</b> after ${sig(t, 3)} h. Monkman-Grant: minimum rate × life ≈ ${fmt(a.es, 3)}, a constant.` : tau === 0 ? 'Press <b>Run the test</b> (1 s = 100 h at ×1) or drag on the chart to scrub time.' : tau < .12 ? '<b>Primary:</b> slowing down, the metal is work-hardening.' : tau < .5 ? '<b>Secondary:</b> steady. Hardening and recovery balance; most of the life is here.' : '<b>Tertiary:</b> speeding up: rafts, voids and a shrinking cross-section.';
      rigSVG(tau);
      if (a.id === 'sx' && Math.abs(st.s - 150) <= 5 && t >= 1e4 && st.T >= 970) chal.done('About 975 °C: 10,000 h at 150 MPa.');
    }
    function rigSVG(tau) {
      const a = st.a, e = XS.creepStrain(a, Math.min(1, tau)), broke = tau >= 1, t3 = Math.log(a.es * (Math.exp(7) - 1) / (7 * a.et)) / 7, neck = broke ? .75 : .6 * sstep(t3, 1, tau), glow = incCSS(Math.max(st.T, 760) + 120, [60, 40, 30]), wts = Math.round(clamp(st.s / 100, 1, 6)), hz = horiz();
      g.classList.toggle('stk', hz);
      const L0 = 96, ext = Math.min(e * 5, 1) * L0, gap = broke ? 16 : 0;
      /* specimen outline along x from x0, half-width w(u) with a neck in the middle */
      const spec = (x0, y0, k) => { const n = 24, top = [], bot = []; for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + u * (L0 + ext), w = 6 * (1 - neck * Math.exp(-Math.pow((u - .5) / .09, 2))); top.push(`${x.toFixed(1)},${(y0 - w).toFixed(1)}`); bot.unshift(`${x.toFixed(1)},${(y0 + w).toFixed(1)}`); } return `<polygon points="${top.concat(bot).join(' ')}" fill="url(#spg${k})" stroke="#5c564e" stroke-width=".8"/>`; };
      const defs = `<defs><linearGradient id="spg0" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efe7da"/><stop offset=".5" stop-color="#b8ad9c"/><stop offset="1" stop-color="#6d655a"/></linearGradient><radialGradient id="fgl" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="${glow}"/><stop offset="1" stop-color="${glow}" stop-opacity=".25"/></radialGradient><clipPath id="spc"><rect x="0" y="-200" width="${180 + (L0 + ext) / 2}" height="400"/></clipPath><clipPath id="spd"><rect x="${180 + (L0 + ext) / 2}" y="-200" width="400" height="400"/></clipPath></defs>`;
      if (hz) {
        const y = 52, xs = 180, xe = xs + L0 + ext + gap, drop = broke ? 34 : 0;
        rig.innerHTML = `<svg viewBox="96 6 424 104" width="100%" role="img" aria-label="Creep frame: furnace at ${fmt(st.T)} °C, strain ${fmt(e * 100, 1)}%${broke ? ', ruptured' : ''}" class="${broke ? 'snap' : ''}">${defs}
<rect x="100" y="20" width="12" height="66" rx="4" fill="var(--s-ink-3)"/><rect x="112" y="${y - 3}" width="${xs - 122}" height="6" fill="#8c867c"/><rect x="${xs - 14}" y="${y - 9}" width="14" height="18" rx="3" fill="#6d675e"/>
<rect x="138" y="16" width="${Math.max(220, L0 + ext + 90)}" height="72" rx="14" fill="#2b2622"/><rect x="146" y="24" width="${Math.max(204, L0 + ext + 74)}" height="56" rx="9" fill="url(#fgl)"/>
<g clip-path="url(#spc)">${spec(xs, y, 0)}</g><g clip-path="url(#spd)" transform="translate(${gap},0)">${spec(xs, y, 0)}</g>
<rect x="${xe}" y="${y - 9}" width="14" height="18" rx="3" fill="#6d675e"/><rect x="${xe + 14}" y="${y - 3}" width="${Math.max(10, 470 - xe - 14)}" height="6" fill="#8c867c" opacity="${broke ? .5 : 1}"/>
<circle cx="478" cy="${y}" r="12" fill="none" stroke="var(--s-ink-2)" stroke-width="3"/><line x1="490" y1="${y}" x2="490" y2="${70 + drop}" stroke="var(--s-ink-2)" stroke-width="1.5"/>
<g class="wts" transform="translate(0,${drop})">${Array.from({ length: wts }, (_, i) => `<rect x="480" y="${70 + i * 6}" width="22" height="5" rx="1.5" fill="var(--s-ink)"/>`).join('')}</g>
<text x="468" y="104" text-anchor="end" font-size="18" fill="var(--s-ink-2)" font-family="JetBrains Mono,monospace">${fmt(st.T)} °C</text>
<text x="140" y="104" font-size="17" fill="var(--s-ink-3)" font-family="Inter Tight,system-ui,sans-serif">×5 stretch${broke ? ' · ruptured' : neck > .05 ? ' · necking' : ''}</text></svg>`;
      } else {
        const x = 110, ys = 120, ye = ys + L0 + ext + gap, drop = broke ? 40 : 0, H = 480;
        rig.innerHTML = `<svg viewBox="0 0 220 ${H}" width="100%" height="${H}" role="img" aria-label="Creep frame: furnace at ${fmt(st.T)} °C, strain ${fmt(e * 100, 1)}%${broke ? ', ruptured' : ''}" class="${broke ? 'snap' : ''}">${defs}
<rect x="20" y="10" width="180" height="12" rx="4" fill="var(--s-ink-3)"/><rect x="${x - 3}" y="22" width="6" height="${ys - 36}" fill="#8c867c"/><rect x="${x - 9}" y="${ys - 14}" width="18" height="14" rx="3" fill="#6d675e"/>
<rect x="${x - 40}" y="${ys - 26}" width="80" height="${Math.max(170, L0 + ext + 52)}" rx="14" fill="#2b2622"/><rect x="${x - 32}" y="${ys - 18}" width="64" height="${Math.max(154, L0 + ext + 36)}" rx="9" fill="url(#fgl)"/>
<g transform="translate(${x},${ys}) rotate(90)"><g clip-path="url(#spc)" transform="translate(-180,0)">${spec(180, 0, 0)}</g><g clip-path="url(#spd)" transform="translate(${gap - 180},0)">${spec(180, 0, 0)}</g></g>
<rect x="${x - 9}" y="${ye}" width="18" height="14" rx="3" fill="#6d675e"/><g class="wts" transform="translate(0,${drop})"><rect x="${x - 3}" y="${ye + 14}" width="6" height="30" fill="#8c867c"/>${Array.from({ length: wts }, (_, i) => `<rect x="${x - 22}" y="${ye + 44 + i * 7}" width="44" height="6" rx="2" fill="var(--s-ink)"/>`).join('')}</g>
<text x="${x + 46}" y="${ys}" font-size="14" fill="var(--s-ink-2)" font-family="JetBrains Mono,monospace">${fmt(st.T)} °C</text><text x="${x + 46}" y="${ys + 18}" font-size="14" fill="var(--s-ink-3)" font-family="Inter Tight,system-ui,sans-serif">furnace</text>
<text x="110" y="${H - 6}" text-anchor="middle" font-size="14" fill="var(--s-ink-3)" font-family="Inter Tight,system-ui,sans-serif">stretch shown ×5${broke ? ' · ruptured' : neck > .05 ? ' · necking' : ''}</text></svg>`;
      }
    }
    function loop() { if (!st.play || !host.isConnected) return; const n = now(), dt = (n - st.last) / 1000; st.last = n; st.t += dt * 100 * st.sp; if (st.t >= tr()) { st.t = tr(); st.play = 0; bp.innerHTML = ico('reset') + 'Run again'; } upd(); if (st.play) requestAnimationFrame(loop); }
    const rd = () => upd(); rd.el = host; REDRAW.add(rd);
    upd();
  }
};

/* ===== Sim C: fatigue lab ===== */
SIMS.fatigue = { t: 'Fatigue lab', goal: 'Bend it, shake it, crack it: the heart of engine life.', lab: 1, data: 'Illustrative constants (Coffin-Manson, Basquin, Paris). Typical values for teaching; real design uses certified data.', where: 'x2', kw: 'fatigue paperclip s-n goodman paris crack beach marks striations',
  how: `<p><b>Paperclip:</b> wire Ø1 mm, plastic hinge 6 mm, strain amplitude ε<sub>a</sub> = (d/2)θ/L; Coffin-Manson ε<sub>a</sub> = 0.8(2N)<sup>−0.6</sup>, with ±15% lognormal scatter per clip. <b>S-N:</b> Basquin σ<sub>a</sub> = 1,900(2N)<sup>−0.085</sup> MPa for Ti-6Al-4V (R = −1). <b>Goodman:</b> σ<sub>a</sub>/σ<sub>e</sub> + σ<sub>m</sub>/σ<sub>u</sub> = 1 with σ<sub>e</sub> = 455, σ<sub>u</sub> = 950 MPa. <b>Paris:</b> da/dN = CΔK<sup>m</sup>, ΔK = YΔσ√(πa), Y = 0.71 (semicircular surface crack), no growth below ΔK<sub>th</sub>, fracture when K<sub>max</sub> ≥ K<sub>c</sub>; integrated with steps of Δa ≤ 1% of a.</p>`,
  mount(host, ctx) {
    const tabs = h('div', { cls: 'tabs', role: 'tablist' }); host.appendChild(tabs);
    const pane = h('div'); host.appendChild(pane);
    const T = LAY.cls === 'phone' ? [['c1', 'Paperclip', 1], ['c2', 'S-N', 3], ['c3', 'Crack', 4]] : [['c1', 'Paperclip', 1], ['c2', 'S-N and Goodman', 3], ['c3', 'Crack growth', 4]];
    let cur = ctx.opt && ctx.opt.startsWith('c') ? ctx.opt : 'c1';
    T.forEach(([k, n, l]) => { const b = h('button', { role: 'tab', 'aria-selected': String(k === cur) }, n + (l > S.level ? ` <span class="later">${LEVELS[l - 1][0]}</span>` : '')); b.onclick = () => { cur = k; $$('button', tabs).forEach(x => x.setAttribute('aria-selected', String(x === b))); show(); }; tabs.appendChild(b); });
    function show() { pane.innerHTML = ''; ({ c1: clip, c2: sn, c3: crack })[cur](pane, ctx); }
    show();
  }
};
function clip(host, ctx) {
  const st = { th: 45, n: 0, N: 0, ang: 0, dir: 1, dots: [], mine: [], heat: 0, play: 0, broke: false, half: 0 };
  const rng = Math.random;
  const newClip = () => { st.n = 0; st.half = 0; st.broke = false; st.heat = 0; st.N = XS.clipLife(st.th).N * Math.exp(0.15 * XS.randn(rng)); };
  newClip();
  const g = h('div', { cls: 'grid2' }); host.appendChild(g);
  const left = h('div'), right = h('div'); g.appendChild(left); g.appendChild(right);
  const geo = (W, H) => ({ cx: Math.max(56, W * .16), cy: H * .56, L: Math.min(W * .52, 250) });
  const wire = Canvas(left, ctx.lab ? 340 : 260, (x, c) => {
    const W = c.w, H = c.h, { cx, cy, L } = geo(W, H), a = st.ang * Math.PI / 180, dmg = st.broke ? 1 : st.n / st.N, hx = cx + 12, th = st.th * Math.PI / 180;
    x.clearRect(0, 0, W, H);
    // swing range
    x.strokeStyle = c.C.line; x.lineWidth = 1.5; x.setLineDash([4, 5]); x.beginPath(); x.arc(hx, cy, L * .72, -th, th); x.stroke(); x.setLineDash([]);
    x.fillStyle = c.C.ink3; x.font = '500 14px "JetBrains Mono",monospace'; x.textAlign = 'left'; x.fillText('+' + st.th + '°', hx + Math.cos(th) * L * .72 + 6, cy - Math.sin(th) * L * .72); x.fillText('−' + st.th + '°', hx + Math.cos(th) * L * .72 + 6, cy + Math.sin(th) * L * .72 + 12);
    // heat glow at the hinge
    const hc = rampRGB(20 + st.heat * 160), rg = x.createRadialGradient(hx, cy, 0, hx, cy, 18 + st.heat * 26); rg.addColorStop(0, `rgba(${hc},${.25 + st.heat * .6})`); rg.addColorStop(1, `rgba(${hc},0)`); x.fillStyle = rg; x.fillRect(hx - 50, cy - 50, 100, 100);
    // the clip: a wire loop, clamped part and free leg
    const wireS = pth => { x.lineCap = 'round'; x.lineJoin = 'round'; [['#4a515c', 8], ['#cfd5dd', 4.5], ['#ffffffaa', 1.4]].forEach(([col, w]) => { x.strokeStyle = col; x.lineWidth = w; pth(); x.stroke(); }); };
    const leg = (ang, len, cut) => () => { x.beginPath(); x.moveTo(cx - 40, cy + 12); x.lineTo(cx - 40, cy - 12); x.arcTo(cx - 40, cy - 22, cx - 30, cy - 22, 10); x.lineTo(cx - 6, cy - 22); x.moveTo(cx - 40, cy + 12); x.lineTo(hx, cy + 0); if (cut) return; x.save(); x.translate(hx, cy); x.rotate(-ang); x.lineTo(len, 0); x.arc(len, -11, 11, Math.PI / 2, -Math.PI / 2, true); x.lineTo(len * .3, -22); x.restore(); };
    if (!st.broke) wireS(leg(a, L)); else { wireS(leg(0, 0, 1)); x.save(); x.translate(hx + 26, cy + 58); x.rotate(.18); wireS(() => { x.beginPath(); x.moveTo(0, 0); x.lineTo(L - 20, 0); x.arc(L - 20, -11, 11, Math.PI / 2, -Math.PI / 2, true); x.lineTo(L * .3, -22); }); x.restore(); }
    // vice jaws
    const vg = x.createLinearGradient(0, cy - 40, 0, cy + 40); vg.addColorStop(0, '#5d6675'); vg.addColorStop(.5, '#9aa3b1'); vg.addColorStop(1, '#4b5563'); x.fillStyle = vg; x.fillRect(cx - 50, cy - 38, 50, 30); x.fillRect(cx - 50, cy + 8, 50, 30); x.fillStyle = '#2b2f36'; x.fillRect(cx - 56, cy - 44, 10, 88);
    // crack at the hinge, and a lens on it
    if (dmg > .02 && !st.broke) { x.strokeStyle = '#0c0f14'; x.lineWidth = 2; x.beginPath(); x.moveTo(hx, cy - 3); x.lineTo(hx + 1, cy - 3 + 6 * dmg); x.stroke(); }
    const R = Math.min(52, H * .17), lx = W - R - 12, ly = R + 12; x.fillStyle = c.C.tile; x.beginPath(); x.arc(lx, ly, R, 0, 7); x.fill(); x.strokeStyle = c.C.ink3; x.lineWidth = 1.5; x.stroke();
    x.fillStyle = '#cfd5dd'; x.beginPath(); x.arc(lx, ly, R * .7, 0, 7); x.fill(); if (dmg > 0) { x.fillStyle = '#1a1d22'; x.beginPath(); x.moveTo(lx - R * .7, ly - 3); x.lineTo(lx - R * .7 + R * 1.4 * Math.min(1, dmg), ly); x.lineTo(lx - R * .7, ly + 3); x.fill(); }
    x.fillStyle = c.C.ink2; x.font = '500 14px "Inter Tight",system-ui,sans-serif'; x.textAlign = 'center'; x.fillText('crack ×20', lx, ly + R + 18);
    x.font = '600 22px "JetBrains Mono",monospace'; x.fillStyle = st.broke ? c.C.accT : c.C.ink; x.textAlign = 'left'; x.fillText(st.broke ? 'snapped' : fmt(st.n) + ' cycles', 10, 28);
    x.font = '500 14px "JetBrains Mono",monospace'; x.fillStyle = c.C.ink2; x.fillText('hinge ' + fmt(20 + st.heat * 60) + ' °C', 10, 50);
    x.font = '500 14px "Inter Tight",system-ui,sans-serif'; x.fillText(st.broke ? 'Press New clip' : 'Drag the free end, or hold Bend', 10, H - 10);
  }, 'Paperclip being bent');
  // drag on wire
  let drag = false;
  wire.cv.addEventListener('pointerdown', e => { if (st.broke) return; drag = true; try { wire.cv.setPointerCapture(e.pointerId); } catch (_) {} });
  wire.cv.addEventListener('pointermove', e => { if (!drag || st.broke) return; const p = wire.pos(e), G = geo(wire.w, wire.h); const a = Math.atan2(G.cy - p.y, p.x - G.cx - 12) * 180 / Math.PI; setAng(clamp(a, -st.th, st.th)); });
  wire.cv.addEventListener('pointerup', () => drag = false);
  function setAng(a) { const prev = st.ang; st.ang = a; if (prev < st.th - 2 && a >= st.th - 2 && st.dir === 1) { st.dir = -1; half(); } else if (prev > -st.th + 2 && a <= -st.th + 2 && st.dir === -1) { st.dir = 1; half(); } wire.draw(); }
  function half() { st.half++; if (st.half % 2 === 0) { st.n++; st.heat = clamp(st.heat + 0.08 * st.th / 45, 0, 1); if (st.n >= st.N) brk(); upd(); } }
  function brk() { st.broke = true; st.n = Math.max(1, Math.round(st.N)); st.dots.push([st.n, XS.clipLife(st.th).ea, st.th]); toast('Snapped after ' + st.n + ' cycles at ±' + st.th + '°'); upd(); }
  const ctl = h('div', { cls: 'ctl' }); left.appendChild(ctl);
  const sa = slider(ctl, { label: 'Bend ±θ', min: 10, max: 90, step: 5, value: 45, fmt: v => '±' + v + '°', on: v => { st.th = v; newClip(); st.ang = 0; upd(); } });
  const row = h('div', { cls: 'row ctl' }); left.appendChild(row);
  const hb = h('button', { cls: 'btn-os' }, ico('play') + 'Hold to bend'); row.appendChild(hb);
  let hold = 0; const start = e => { e.preventDefault(); if (st.broke) return; hold = 1; st.last = now(); bendLoop(); }, stop = () => hold = 0;
  hb.addEventListener('pointerdown', start); ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => hb.addEventListener(ev, stop));
  hb.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!st.broke) { st.n++; st.heat = clamp(st.heat + .05, 0, 1); if (st.n >= st.N) brk(); upd(); } } });
  function bendLoop() { if (!hold || st.broke || !host.isConnected) return; const n = now(), dt = (n - st.last) / 1000; st.last = n; const sp = 4 * st.th * 4; let a = st.ang + st.dir * sp * dt; if (a >= st.th) { a = st.th; } if (a <= -st.th) { a = -st.th; } setAng(a); if (Math.abs(a) >= st.th) { /* reversal handled in setAng */ } requestAnimationFrame(bendLoop); }
  const nb = h('button', { cls: 'btn-os' }, ico('reset') + 'New clip'); nb.onclick = () => { newClip(); st.ang = 0; st.dir = 1; upd(); }; row.appendChild(nb);
  const fast = h('button', { cls: 'btn-os' }, 'Bend to failure'); fast.onclick = () => { if (st.broke) newClip(); brk(); }; row.appendChild(fast);
  const ch = Chart(right, { h: ctx.lab ? 320 : 250, x: { min: 1, max: 2000, log: true, label: 'Cycles to failure, N' }, y: { min: 0.01, max: 0.3, log: true, label: 'Strain amplitude', ticks: [0.01, 0.03, 0.1, 0.3], fmt: v => fmt(v * 100, 0) + '%' }, aria: 'Strain-life chart',
    readout: (x, y) => 'N ' + fmt(x) + '  ε ' + fmt(y * 100, 1) + '%',
    draw: c => {
      const angs = new Set(st.dots.map(d => d[2]));
      if (angs.size >= 3) { const pts = []; for (let i = 0; i <= 40; i++) { const N = Math.pow(10, i / 40 * 3.3); pts.push([N, 0.8 * Math.pow(2 * N, -0.6)]); } c.line(pts, c.C.acc, 2); c.label('Coffin-Manson: ε = 0.8(2N)⁻⁰·⁶', c.X(40), c.Y(0.2), c.C.accT); }
      st.dots.forEach(d => c.dot(c.X(d[0]), c.Y(d[1]), 5, c.C.acc));
      st.mine.forEach(d => c.dot(c.X(d[0]), c.Y(d[1]), 6, c.C.cold, 1));
    } });
  const cap = h('p', { cls: 'cap1', 'aria-live': 'polite' }); right.appendChild(cap);
  const mine = h('div', { cls: 'row ctl' }, `<span style="font:600 14px/18px var(--f-ui)">Your kitchen clip:</span>`); right.appendChild(mine);
  const ia = h('input', { cls: 'num', type: 'number', min: 5, max: 90, placeholder: 'angle', 'aria-label': 'Angle in degrees' }), ic = h('input', { cls: 'num', type: 'number', min: 1, placeholder: 'cycles', 'aria-label': 'Cycles to failure' });
  const ab = h('button', { cls: 'btn-os' }, 'Add'); ab.onclick = () => { const a = +ia.value, n = +ic.value; if (a > 0 && n > 0) { st.mine.push([n, XS.clipLife(a).ea]); upd(); } else toast('Enter an angle and a cycle count'); };
  mine.append(ia, ic, ab);
  predict(host, 'Halve the bend angle. Life…', ['doubles', 'about ×3', '×10'], 1, 'About ×3.2 = 2^(1/0.6). Strain halves, and life goes as strain to the power −1/0.6. Try ±90° then ±45°.', 'clip');
  function upd() { wire.draw(); ch.draw(); const angs = new Set(st.dots.map(d => d[2])).size; cap.innerHTML = st.broke ? `Snapped. ${angs < 3 ? `Break clips at ${3 - angs} more angle${3 - angs > 1 ? 's' : ''} and the Coffin-Manson line appears.` : 'The line runs through your dots. Fatigue always scatters; that is why engineers use the worst case, not the average.'}` : `The bend zone warms: plastic work becomes heat, you can feel it on a real clip.`; }
  upd();
}
function sn(host, ctx) {
  const st = { sa: 600, sm: 350, sa2: 60, tr: false };
  host.appendChild(h('p', { cls: 'cap1', style: 'margin:0 0 8px' }, '<b>S-N curve, Ti-6Al-4V</b> (fully reversed). Drag up and down to set the vibration stress.'));
  const ch = Chart(host, { h: ctx.lab ? 320 : 250, x: { min: 100, max: 1e9, log: true, label: 'Cycles to failure, N' }, y: { min: 300, max: 1400, log: true, label: 'Stress amplitude, MPa', ticks: [300, 400, 600, 800, 1000] }, aria: 'S-N curve',
    readout: x => 'N ' + logLab(x) + ' → ' + fmt(XS.basquin(x)) + ' MPa',
    onPtr: (x, y, t) => { if (t === 'down' || t === 'drag') { st.sa = clamp(y, 320, 1300); upd(); } },
    draw: c => { const pts = []; for (let i = 0; i <= 60; i++) { const N = Math.pow(10, 2 + i / 60 * 7); pts.push([N, XS.basquin(N)]); } c.line(pts, c.C.acc, 2.5); const N = XS.basquinN(st.sa); c.line([[100, st.sa], [Math.min(N, 1e9), st.sa]], c.C.ink3, 1.5, [5, 4]); if (N < 1e9) { c.line([[N, st.sa], [N, 300]], c.C.ink3, 1.5, [5, 4]); c.dot(c.X(N), c.Y(st.sa), 6, c.C.acc); } c.line([[1e7, 455], [1e9, 455]], c.C.cold, 1.5, [3, 3]); c.label('endurance ~455 MPa at 10⁷', c.X(1e7) - 6, c.Y(455) + 16, c.C.ink2, 'right'); } });
  const ro = readouts(host, [['N', 'Cycles to failure', 1], ['hz', 'Time at 1,000 Hz'], ['fl', 'Flights at one cycle per flight']]);
  if (S.level >= 3) {
    const tb = h('button', { cls: 'chip', 'aria-pressed': 'false' }, 'Show strain-life (elastic + plastic)'); host.appendChild(tb);
    const box = h('div', { cls: 'hide' }); host.appendChild(box);
    const L = XS.TI_SL; const trans = Math.pow(L.ef * L.E / L.sf, 1 / (L.b - L.c));
    Chart(box, { h: 230, x: { min: 1, max: 1e8, log: true, label: 'Reversals, 2N' }, y: { min: 1e-4, max: 0.5, log: true, label: 'Strain amplitude' }, aria: 'Strain-life',
      readout: x => '2N ' + logLab(x) + '  ε ' + ((L.sf / L.E) * Math.pow(x, L.b) + L.ef * Math.pow(x, L.c)).toExponential(1),
      draw: c => { const e = [], p = [], t = []; for (let i = 0; i <= 50; i++) { const r = Math.pow(10, i / 50 * 8), a = (L.sf / L.E) * Math.pow(r, L.b), b = L.ef * Math.pow(r, L.c); e.push([r, a]); p.push([r, b]); t.push([r, a + b]); } c.line(e, c.C.ink2, 1.5, [5, 4]); c.line(p, c.C.cold, 1.5, [5, 4]); c.line(t, c.C.acc, 2.5); c.ctx.strokeStyle = c.C.ink3; c.line([[trans, 1e-4], [trans, 0.5]], c.C.ink3, 1, [2, 3]); c.label('LCF', c.X(trans) - 40, c.Y(1.5e-4), c.C.ink2); c.label('HCF', c.X(trans) + 10, c.Y(1.5e-4), c.C.ink2); c.label('plastic', c.X(3), c.Y(0.25), c.C.cold); c.label('elastic', c.X(1e6), c.Y(0.004), c.C.ink2); } }).draw();
    box.appendChild(h('p', { cls: 'cap1' }, `Elastic and plastic lines cross at about ${fmt(trans)} reversals (illustrative): low-cycle fatigue to the left, high-cycle to the right.`));
    tb.onclick = () => { const on = box.classList.toggle('hide'); tb.setAttribute('aria-pressed', String(!on)); if (!on) redrawAll(); };
  }
  host.appendChild(h('p', { cls: 'cap1', style: 'margin:18px 0 8px' }, '<b>Goodman (Haigh) diagram.</b> Drag the operating point. Inside the tinted triangle is safe for 10⁷ cycles.'));
  const gd = Chart(host, { h: ctx.lab ? 320 : 250, x: { min: 0, max: 1000, label: 'Mean stress σm, MPa' }, y: { min: 0, max: 520, label: 'Alternating σa, MPa' }, aria: 'Goodman diagram',
    readout: (x, y) => 'σm ' + fmt(x) + '  σa ' + fmt(y), onPtr: (x, y, t) => { if (t === 'down' || t === 'drag') { st.sm = clamp(x, 0, 1000); st.sa2 = clamp(y, 0, 520); upd(); } },
    draw: c => { c.fillPoly([[0, 0], [0, 455], [950, 0]], '#3f9cff1f'); c.line([[0, 455], [950, 0]], c.C.acc, 2.5); c.line([[0, 880], [880, 0]], c.C.ink3, 1.5, [6, 4]); c.label('yield line', c.X(560), c.Y(330), c.C.ink2); c.label('Goodman line', c.X(520), c.Y(250) - 10, c.C.accT); const sf = XS.goodmanSF(st.sm, st.sa2); c.dot(c.X(st.sm), c.Y(st.sa2), 7, sf >= 1 ? c.C.cold : c.C.acc); c.dot(c.X(st.sm), c.Y(st.sa2), 11, sf >= 1 ? c.C.cold : c.C.acc, 1); } });
  const pr = h('div', { cls: 'chips' }); host.appendChild(pr);
  [['Fan blade at cruise', 350, 60, ''], ['Same blade in resonance', 350, 320, 'Outside: this is why module S builds Campbell diagrams, to keep resonances away from running speeds.'], ['Shot-peened surface', -50, 320, 'Peening leaves about 600–800 MPa of compression in the top 0.1–0.2 mm: the local mean stress drops by about 400 MPa and the point slides left into safety.']].forEach(([n, m, a, msg]) => { const b = h('button', { cls: 'chip' }, n); b.onclick = () => { st.sm = m < 0 ? Math.max(0, st.sm - 400) : m; st.sa2 = a; upd(); if (msg) toast(msg.split(':')[0]); gcap.dataset.msg = msg; upd(); }; pr.appendChild(b); });
  const ro2 = readouts(host, [['sf', 'Safety factor', 1]]);
  const gcap = h('p', { cls: 'cap1', 'aria-live': 'polite' }); host.appendChild(gcap);
  function upd() { ch.draw(); gd.draw(); const N = XS.basquinN(st.sa); ro.set('N', N > 1e9 ? '> 10⁹' : sig(N, 2)); const s = N / 1000; ro.set('hz', s < 60 ? fmt(s, 1) + ' s' : s < 3600 ? fmt(s / 60, 1) + ' min' : s < 86400 * 2 ? fmt(s / 3600, 1) + ' h' : fmt(s / 86400) + ' days'); ro.set('fl', N > 1e9 ? '∞' : sig(N, 2)); const sf = XS.goodmanSF(st.sm, st.sa2); ro2.set('sf', sf > 99 ? '> 99' : fmt(sf, 2)); gcap.innerHTML = (sf >= 1 ? 'Safe for effectively infinite life.' : '<b>Outside the line:</b> this will crack.') + ' ' + (gcap.dataset.msg || 'A blade vibrating at 1,000 Hz reaches 10⁷ cycles in under 3 hours, so vibration stress must sit below the endurance limit.'); gcap.dataset.msg = ''; }
  upd();
}
function crack(host, ctx) {
  const st = { mat: 'in718', ds: 800, a0: 0.4e-3, a: 0.4e-3, N: 0, marks: [], done: false, blk: 2000, lens: null, game: null };
  const P = () => XS.PARIS[st.mat];
  const top = h('div', { cls: 'row ctl' }); host.appendChild(top);
  segc(top, [['in718', 'Inconel 718'], ['ti', 'Ti-6Al-4V']], 'in718', v => { st.mat = v; reset(); });
  const ctl = h('div', { cls: 'ctl two' }); host.appendChild(ctl);
  slider(ctl, { label: 'Δσ', min: 200, max: 1000, step: 10, value: 800, fmt: v => fmt(v) + ' MPa', on: v => { st.ds = v; reset(); } });
  slider(ctl, { label: 'Start flaw a₀', min: 0.05, max: 2, step: 0.05, value: 0.4, fmt: v => fmt(v, 2) + ' mm', on: v => { st.a0 = v * 1e-3; reset(); } });
  const g = h('div', { cls: 'grid2' }); host.appendChild(g);
  const lf = h('div'), rt = h('div'); g.append(lf, rt);
  const FW = 30, FH = 12; // mm
  const CH = ctx.lab ? 300 : 250;
  const face = Canvas(lf, () => CH + 44, (x, c) => drawMain(x, c), 'Fracture face of a disc bore, seen face-on');
  /* brushed metal texture, made once */
  const brush = (() => { const cv = h('canvas'); cv.width = 256; cv.height = 128; const x = cv.getContext('2d'), r = lnPrng(5); x.fillStyle = '#7d7a74'; x.fillRect(0, 0, 256, 128); for (let i = 0; i < 900; i++) { const y = 1 + r() * 126; x.strokeStyle = `rgba(${r() < .5 ? '255,255,255' : '0,0,0'},${.04 + r() * .08})`; x.beginPath(); x.moveTo(0, y); x.lineTo(256, y); x.stroke(); } return cv; })();
  function plan() { const p = P(), lim = Math.min(XS.critA(p, st.ds), FH * .95e-3), out = []; let a = st.a0, k = 0; if (XS.dK(st.ds, a) < p.th) return { out, lim }; while (a < lim && k < 60) { let n = 0; while (n < st.blk && a < lim) { const g = XS.dadN(p, XS.dK(st.ds, a)); const dN = Math.min(st.blk - n, Math.max(1, .02 * a / g)); a = Math.min(lim, a + g * dN); n += dN; } out.push(a * 1e3); k++; } return { out, lim }; }
  function drawMain(x, c) {
    const W = c.w, H = c.h - 34, sx = W / FW, sy = H / FH, ox = FW / 2 * sx, pl = plan(), lim = pl.lim * 1e3, va = (st.va != null ? st.va : st.a) * 1e3, done = st.done && st.va == null;
    const el = (a, fill, stroke, w, dash) => { x.beginPath(); x.ellipse(ox, H, a * sx, a * sy, 0, Math.PI, 0); if (fill) { x.closePath(); x.fillStyle = fill; x.fill(); } if (stroke) { x.setLineDash(dash || []); x.strokeStyle = stroke; x.lineWidth = w || 1; x.stroke(); x.setLineDash([]); } };
    x.clearRect(0, 0, c.w, c.h); x.save(); x.beginPath(); x.roundRect ? x.roundRect(0, 0, W, H, 8) : x.rect(0, 0, W, H); x.clip();
    x.fillStyle = x.createPattern(brush, 'repeat'); x.fillRect(0, 0, W, H);
    const sh = x.createLinearGradient(0, 0, 0, H); sh.addColorStop(0, '#ffffff22'); sh.addColorStop(1, '#00000038'); x.fillStyle = sh; x.fillRect(0, 0, W, H);
    /* final fast-fracture zone: rough and dark (shown hatched as a forecast until it happens) */
    if (done) { x.fillStyle = '#4a4741'; x.fillRect(0, 0, W, H); const r = lnPrng(9); for (let i = 0; i < 1400; i++) { x.fillStyle = `rgba(${r() < .5 ? '255,241,214' : '0,0,0'},${.08 + r() * .22})`; x.fillRect(r() * W, r() * H, 2, 2); } }
    else if (isFinite(lim) && lim > 0) { x.save(); x.beginPath(); x.rect(0, 0, W, H); x.ellipse(ox, H, lim * sx, lim * sy, 0, Math.PI, 0, true); x.clip('evenodd'); x.strokeStyle = '#00000030'; x.lineWidth = 1; for (let i = -H; i < W; i += 9) { x.beginPath(); x.moveTo(i, H); x.lineTo(i + H, 0); x.stroke(); } x.restore(); }
    /* the fatigue zone: smooth and satin, banded by beach marks */
    if (va > 0) { const fz = done ? lim : va; el(fz, '#b9b4aa'); for (let i = st.marks.length - 1; i >= 0; i--) if (st.marks[i] <= fz + 1e-6) el(st.marks[i], i % 2 ? '#aaa59b' : '#c4bfb5', '#6f6a62', 1); el(fz, null, '#57534c', 1.2); }
    /* forecast: the beach marks still to come */
    if (!done) { x.globalAlpha = .7; pl.out.forEach(a => { if (a > va + 1e-6) el(a, null, '#f4f1ea', 1, [4, 4]); }); x.globalAlpha = 1; if (isFinite(lim)) el(lim, null, '#ff4f00', 1.5, [6, 4]); }
    if (!done && va > 0) el(va, null, '#ff4f00', 2.5);
    x.restore();
    x.fillStyle = '#ff4f00'; x.beginPath(); x.arc(ox, H - 2, 4, 0, 7); x.fill();
    /* labels */
    const lab = (t, X, Y, al, col) => { x.font = '600 14px "Inter Tight",sans-serif'; x.textAlign = al; const w = x.measureText(t).width; if (al === 'right' && X - w < 10) X = w + 10; const bx = al === 'right' ? X - w - 6 : al === 'center' ? X - w / 2 - 6 : X - 6; x.fillStyle = '#0c0f14b0'; x.fillRect(bx, Y - 14, w + 12, 19); x.fillStyle = col || '#f4f1ea'; x.fillText(t, X, Y); };
    x.textBaseline = 'alphabetic';
    lab('origin', ox + 12, H - 8, 'left');
    if (!done) { if (pl.out.length > 1) { const a = pl.out[Math.min(pl.out.length - 1, 3)]; lab('beach marks: one per block', ox - a * sx * .87 - 6, H - a * sy * .5, 'right'); } if (isFinite(lim)) lab('final fracture: rough', W - 10, 20, 'right', '#ffb08a'); }
    else lab('fast fracture: the rough final zone', W - 10, 20, 'right', '#ffb08a');
    /* ×20 magnifier on the crack tip */
    if (!done && va > 0) { const R = Math.min(52, H * .26), cx = 12 + R, cy = 12 + R, tx = ox + va * sx * .7071, ty = H - va * sy * .7071; x.strokeStyle = '#f4f1ea90'; x.lineWidth = 1; x.beginPath(); x.moveTo(cx + R * .7, cy + R * .7); x.lineTo(tx, ty); x.stroke(); x.beginPath(); x.arc(tx, ty, 5, 0, 7); x.stroke();
      x.save(); x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fillStyle = '#4d4943'; x.fill(); x.clip(); x.strokeStyle = '#d8d2c6'; x.globalAlpha = .55; const sp = clamp(1.5 + va * 2.5, 2, 7); for (let k = -16; k <= 4; k++) { x.beginPath(); x.arc(cx - R * 1.6, cy + R * 1.6, R * 2.3 + k * sp, -1.2, .1); x.stroke(); } x.globalAlpha = 1; x.strokeStyle = '#ff4f00'; x.lineWidth = 2.5; x.beginPath(); x.arc(cx - R * 1.6, cy + R * 1.6, R * 2.3 + 4 * sp, -1.2, .1); x.stroke(); x.restore();
      x.strokeStyle = '#f4f1ea'; x.lineWidth = 1.5; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.stroke(); lab('×20', cx, cy + R + 16, 'center'); }
    /* 2 mm scale bar */
    x.fillStyle = c.C.ink; x.fillRect(W - 10 - 2 * sx, H + 10, 2 * sx, 2); x.fillRect(W - 10 - 2 * sx, H + 6, 1.5, 8); x.fillRect(W - 11.5, H + 6, 1.5, 8);
    x.font = '500 14px "JetBrains Mono",monospace'; x.textAlign = 'right'; x.fillText('2 mm', W - 16 - 2 * sx, H + 16);
    x.fillStyle = c.C.ink2; x.font = '500 14px "Inter Tight",sans-serif'; x.textAlign = 'left'; x.fillText(done ? 'Broken: read the arcs back to the origin.' : va < 1 ? 'The crack is here, and too small to see. That is the point.' : 'Each flight adds a striation; each block leaves a beach mark.', 0, H + 26);
  }
  function drawFace(x, c, s, game) {
    const W = c.w, H = c.h - 40, sc = W / FW, ox = s.ox != null ? s.ox : FW / 2, lim = Math.min(XS.critA(P(), st.ds) * 1e3, FH * .95);
    x.clearRect(0, 0, c.w, c.h); x.fillStyle = '#5c5a55'; x.fillRect(0, 0, W, H);
    const rnd = lnPrng(11); for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(255,255,255,${0.03 + rnd() * .05})`; x.fillRect(rnd() * W, rnd() * H, 1.5, 1.5); }
    const arcs = s.marks; const amax = s.done ? lim : s.a * 1e3;
    if (s.overload) { for (let i = 0; i < 2000; i++) { x.fillStyle = `rgba(255,241,214,${0.05 + rnd() * .2})`; x.fillRect(rnd() * W, rnd() * H, 2, 2); } x.strokeStyle = '#ffffff30'; for (let i = -6; i < 6; i++) { x.beginPath(); x.moveTo(ox * sc + i * 30, H); x.lineTo(ox * sc + i * 30 + (i < 0 ? -40 : 40), 0); x.stroke(); } }
    else {
      if (s.done) { x.fillStyle = '#9a958c'; x.fillRect(0, 0, W, H); for (let i = 0; i < 1600; i++) { x.fillStyle = `rgba(255,241,214,${0.06 + rnd() * .25})`; x.fillRect(rnd() * W, rnd() * H, 2, 2); } }
      for (let i = arcs.length - 1; i >= 0; i--) { x.beginPath(); x.arc(ox * sc, H, arcs[i] * sc, Math.PI, 0); x.closePath(); x.fillStyle = i % 2 ? '#6e6a63' : '#57534d'; x.fill(); }
      if (!s.done && s.a) { x.beginPath(); x.arc(ox * sc, H, s.a * 1e3 * sc, Math.PI, 0); x.strokeStyle = '#ff4f00'; x.lineWidth = 2; x.stroke(); }
      if (!game) { x.fillStyle = '#ff4f00'; x.beginPath(); x.arc(ox * sc, H - 2, 4, 0, 7); x.fill(); }
    }
    x.fillStyle = c.C.ink2; x.font = '500 14px "Inter Tight",sans-serif'; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
    if (!game) x.fillText(s.done ? 'Fast fracture: the rough, bright final zone' : 'Origin at the surface (orange dot)', 0, c.h - 14);
  }
  const tog = h('div', { cls: 'row' }); rt.appendChild(tog); let logN = false;
  const tl = h('button', { cls: 'chip', 'aria-pressed': 'false' }, 'Log size axis'); tl.onclick = () => { logN = !logN; tl.setAttribute('aria-pressed', String(logN)); an.o.y = logN ? { min: 0.02, max: 30, log: true, label: 'Crack depth a, mm', ticks: [0.1, 1, 10] } : { min: 0, max: 12, label: 'Crack depth a, mm' }; an.setup(); upd(); }; tog.appendChild(tl);
  const an = Chart(rt, { h: CH, x: { min: 0, max: 25000, label: 'Cycles (flights)' }, y: { min: 0, max: 12, label: 'Crack depth a, mm' }, aria: 'Crack size against cycles',
    readout: x => fmt(x) + ' cycles',
    draw: c => { const L = XS.crackLife(P(), st.ds, st.a0); c.clipOn(); c.line(L.hist.map(p => [p[0], p[1] * 1e3]), c.C.ink3, 1.5, [5, 4]); const ac = L.ac * 1e3; c.line([[0, ac], [c.o.x.max, ac]], c.C.acc, 1, [3, 3]); c.label('critical ' + fmt(ac, 1) + ' mm', c.X(c.o.x.max) - 4, c.Y(Math.min(ac, c.o.y.max)) + 12, c.C.accT, 'right'); c.line(st.hist.filter(p => st.vN == null || p[0] <= st.vN).map(p => [p[0], p[1] * 1e3]), c.C.acc, 2.5); if (st.va != null) c.dot(c.X(st.vN), c.Y(st.va * 1e3), 5, c.C.acc); c.clipOff(); } });
  const insight = h('p', { cls: 'cap1' }); rt.appendChild(insight);
  const row = h('div', { cls: 'row cx' }); host.appendChild(row);
  const fb = h('button', { cls: 'btn-p' }, 'Fly a block of 2,000' + ico('chevR')); fb.onclick = () => { st.auto = 0; fly(); }; row.appendChild(fb);
  const ff = h('button', { cls: 'btn-os' }, 'Fly to failure'); ff.onclick = () => { if (st.done) reset(); st.auto = 1; fly(); }; row.appendChild(ff);
  const rb = h('button', { cls: 'btn-os' }, ico('reset') + 'New part'); rb.onclick = reset; row.appendChild(rb);
  const ro = readouts(host, [['a', 'Crack depth'], ['N', 'Cycles flown'], ['dK', 'ΔK, MPa√m'], ['ac', 'Critical size'], ['life', 'Predicted life', 1]]);
  host.appendChild(h('p', { cls: 'cap1', style: 'margin:14px 0 6px' }, '<b>The da/dN – ΔK curve</b> (log-log): threshold, the Paris line, fast fracture.'));
  const dk = Chart(host, { h: ctx.lab ? 240 : 210, x: { min: 2, max: 150, log: true, label: 'ΔK, MPa√m', ticks: [2, 5, 10, 20, 50, 100] , fmt: v => fmt(v) }, y: { min: 1e-10, max: 1e-4, log: true, label: 'da/dN, m/cycle' }, aria: 'Crack growth rate',
    readout: x => 'ΔK ' + fmt(x, 1) + ' → ' + (x < P().th ? 'no growth' : x >= P().Kc ? 'fast fracture' : (P().C * Math.pow(x, P().m)).toExponential(1) + ' m/cycle'),
    draw: c => { const p = P(), pts = [[p.th, 1e-10]]; for (let i = 0; i <= 30; i++) { const k = p.th * Math.pow(p.Kc / p.th, i / 30); pts.push([k, p.C * Math.pow(k, p.m)]); } pts.push([p.Kc, 1e-4]); c.line(pts, c.C.acc, 2.5); c.label('threshold', c.X(p.th) + 6, c.Y(3e-10), c.C.ink2); c.label('Paris line', c.X(Math.sqrt(p.th * p.Kc)) - 30, c.Y(p.C * Math.pow(Math.sqrt(p.th * p.Kc), p.m)) - 18, c.C.ink2, 'right'); c.label('fast fracture', c.X(p.Kc) - 6, c.Y(3e-5), c.C.ink2, 'right'); const K = XS.dK(st.ds, st.a); if (K >= p.th && K < p.Kc) c.dot(c.X(K), c.Y(p.C * Math.pow(K, p.m)), 6, c.C.acc, 1); } });
  // game
  const gm = h('div', { cls: 'pred' }); host.appendChild(gm);
  gm.innerHTML = `<p class="pq">${ico('zoom')}<span><b>Read a fracture.</b> Three broken parts. Find where each crack started and how it was loaded.</span></p>`;
  const gb = h('button', { cls: 'btn-os' }, 'Start the game'); gm.appendChild(gb);
  const ga = h('div'); gm.appendChild(ga);
  gb.onclick = () => { st.game = { r: 0, score: 0 }; round(); };
  function round() {
    const G = st.game; if (G.r >= 3) { ga.innerHTML = `<p class="pa"><b>Score ${G.score} of 9.</b> ${G.score >= 7 ? 'You read fractures like an investigator.' : 'Arcs ring the origin; a big rough zone means high stress; no beach marks means one overload.'}</p>`; gb.textContent = 'Play again'; if (G.score >= 7) { XST.sims.fractread = 1; saveX(); } return; }
    const rnd = Math.random, over = rnd() < .3, hi = rnd() < .5, ox = 4 + rnd() * 22;
    const f = { ox, overload: over, done: true, marks: [], a: 0, hi };
    const fz = hi ? 7 : 10.8; for (let a = 0.6; a < fz; a *= 1.35) f.marks.push(a);
    f.marks.reverse(); // outer first
    G.f = f; G.step = 0;
    ga.innerHTML = `<p class="pa">Part ${G.r + 1} of 3 · <b>Tap where the crack started.</b></p>`;
    const cv = Canvas(ga, w => Math.round(w * FH / FW) + 40, (x, c) => { const ss = Object.assign({}, f); ss.marks = over ? [] : f.marks.map(a => a); if (!over) { x.clearRect(0, 0, c.w, c.h); } drawFace(x, c, Object.assign(ss, { done: true }), true); if (!over) { const W = c.w, H = c.h - 40, sc = W / FW; x.fillStyle = '#9a958c'; x.save(); x.beginPath(); x.rect(0, 0, W, H); x.arc(ox * sc, H, fz * sc, Math.PI, 0, true); x.restore(); } if (G.tap) { x.strokeStyle = '#3f9cff'; x.lineWidth = 2; x.beginPath(); x.arc(G.tap.x, G.tap.y, 8, 0, 7); x.stroke(); } }, 'A fracture face to read');
    cv.draw();
    cv.cv.addEventListener('pointerup', e => { if (G.step !== 0) return; G.tap = cv.pos(e); const sc = cv.w / FW, ok = Math.abs(G.tap.x / sc - ox) < 3 && G.tap.y > (cv.h - 40) * .6; if (ok) G.score++; G.step = 1; cv.draw(); q2(ok); });
    function q2(ok1) {
      const p = h('div'); ga.appendChild(p);
      p.innerHTML = `<p class="pa">${ok1 ? '✔ Right: the arcs ring the origin.' : 'The origin is the centre of the arcs, on the edge (' + (over ? 'here, where the chevrons point back to' : 'look for the smallest arcs') + ').'} <b>High or low stress?</b></p>`;
      const c2 = h('div', { cls: 'chips' }); p.appendChild(c2);
      ['High stress', 'Low stress'].forEach((t, i) => { const b = h('button', { cls: 'chip' }, t); b.onclick = () => { const right = (i === 0) === (hi || over); if (right) G.score++; $$('button', c2).forEach(x => x.disabled = true); b.classList.add(right ? 'ok' : 'no'); q3(right); }; c2.appendChild(b); });
    }
    function q3(ok2) {
      const p = h('div'); ga.appendChild(p);
      p.innerHTML = `<p class="pa">${ok2 ? '✔' : '✘'} ${over ? 'A whole face of rough overload means a big stress.' : hi ? 'A big rough final zone means high stress: little crack was needed.' : 'A small final zone means low stress: the part hung on until little metal was left.'} <b>One overload, or many cycles?</b></p>`;
      const c3 = h('div', { cls: 'chips' }); p.appendChild(c3);
      ['One overload', 'Many cycles'].forEach((t, i) => { const b = h('button', { cls: 'chip' }, t); b.onclick = () => { const right = (i === 0) === over; if (right) G.score++; $$('button', c3).forEach(x => x.disabled = true); b.classList.add(right ? 'ok' : 'no'); const n = h('div'); p.appendChild(n); n.innerHTML = `<p class="pa">${right ? '✔' : '✘'} ${over ? 'No beach marks: it broke in one go.' : 'Beach marks are the diary of many flights: fatigue.'}</p>`; const nx = h('button', { cls: 'btn-os' }, G.r < 2 ? 'Next part' : 'See score'); nx.onclick = () => { G.r++; G.tap = null; round(); }; n.appendChild(nx); }; c3.appendChild(b); });
    }
  }
  function reset() { st.auto = 0; st.va = st.vN = null; st.a = st.a0; st.N = 0; st.marks = []; st.done = false; st.hist = [[0, st.a0]]; upd(); }
  function fly() {
    if (st.done) reset(); const p = P(), lim = Math.min(XS.critA(p, st.ds), FH * .95e-3);
    if (XS.dK(st.ds, st.a) < p.th) { toast('Below threshold: this crack does not grow'); return; }
    let n = 0; while (n < st.blk && st.a < lim) { const g = XS.dadN(p, XS.dK(st.ds, st.a)); let dN = Math.min(st.blk - n, Math.max(1, 0.01 * st.a / g)); st.a = Math.min(lim, st.a + g * dN); n += dN; st.hist.push([st.N + n, st.a]); }
    const N0 = st.N; const aPrev = st.marks.length ? st.marks[st.marks.length - 1] / 1e3 : st.a0;
    st.N += n; st.marks.push(st.a * 1e3); const fin = st.a >= lim - 1e-9; if (fin) st.done = true;
    const t0 = now(), D = S.rm ? 0 : st.auto ? 380 : 600, step = () => { const u = D ? clamp((now() - t0) / D, 0, 1) : 1; if (u < 1) { st.vN = N0 + n * u; const hh = st.hist.filter(p => p[0] <= st.vN); st.va = hh.length ? hh[hh.length - 1][1] : aPrev; an.draw(); face.draw(); requestAnimationFrame(step); } else { st.va = st.vN = null; upd(); if (fin) toast('Fast fracture after ' + fmt(st.N) + ' cycles'); else if (st.auto && host.isConnected) setTimeout(() => st.auto && fly(), 120); } };
    if (D) step(); else upd();
  }
  function upd() {
    const p = P(), L = XS.crackLife(p, st.ds, st.a0);
    an.o.x.max = isFinite(L.N) ? Math.max(1000, L.N * 1.08) : 25000; an.o.y.max = logN ? 30 : Math.max(1, Math.min(XS.critA(p, st.ds) * 1e3 * 1.15, 40)); an.setup(); an.draw(); face.draw(); dk.draw();
    ro.set('a', fmt(st.a * 1e3, 2) + ' mm'); ro.set('N', fmt(st.N)); ro.set('dK', fmt(XS.dK(st.ds, st.a), 1)); ro.set('ac', fmt(L.ac * 1e3, 1) + ' mm'); ro.set('life', isFinite(L.N) ? fmt(L.N) + ' cycles' : 'no growth');
    let half = null; if (isFinite(L.N)) { const t = L.hist.find(q => q[1] >= 1e-3); if (t && st.a0 < 1e-3) half = t[0] / L.N; }
    insight.innerHTML = half ? `Most of the life is spent while the crack is too small to see. From ${fmt(st.a0 * 1e3, 2)} mm to 1 mm takes <b>${fmt(half * 100)}%</b> of the cycles; the last half of the growth takes almost none. That is why inspection hunts for tiny cracks.` : 'Most of the life is spent while the crack is small. Start below 1 mm to see how much.';
  }
  st.hist = [[0, st.a0]]; upd();
}
