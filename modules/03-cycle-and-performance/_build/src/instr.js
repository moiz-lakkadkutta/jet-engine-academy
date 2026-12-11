/* ================= INSTRUMENTS ================= */
const inLab = el => !!el.closest('.lbody');
const goodCur = () => ST.cur && (!ST.cur.bad || ST.cur.bad === 'brake') ? ST.cur : null;

/* ---------- 7.1 live T-s diagram (and p-v) ---------- */
function tsStates(o) {
  const K = CYC.K, R = K.R, cpa = K.CPA, cpg = o.cpg || K.CPG;
  const raw = [[0, o.T0, o.p0], [2, o.T2, o.p2], [25, o.T25, o.p25], [3, o.T3, o.p3], [4, o.T4, o.p4], [45, o.T45, o.p45], [5, o.T5, o.p5], [9, o.T9, o.p9]];
  let s = 0; const core = raw.map((q, i) => { if (i) { const pr = raw[i - 1]; s += (q[0] <= 3 ? cpa : cpg) * Math.log(q[1] / pr[1]) - R * Math.log(q[2] / pr[2]); } return { sn: q[0], T: q[1], p: q[2], s }; });
  let byp = null;
  if (!o.mixed && o.BPR > 0.05 && o.T19 && o.p19) { const s2 = core[1].s, s13 = s2 + cpa * Math.log(o.T13 / o.T2) - R * Math.log(o.p13 / o.p2), s19 = s13 + cpa * Math.log(o.T19 / o.T13) - R * Math.log(o.p19 / o.p13); byp = [core[1], { sn: 13, T: o.T13, p: o.p13, s: s13 }, { sn: 19, T: o.T19, p: o.p19, s: s19 }]; }
  return { core, byp, cpa, cpg, R };
}
INSTR.ts = (el, op) => {
  op = op || {};
  const lab = inLab(el), phone = () => LAY.cls === 'phone';
  const S = { ideal: op.ideal != null ? op.ideal : (UI.cid === 'c2' || UI.cid === 'c5'), byp: !phone(), pv: false, fit: false, hov: null, task: op.task || null, tstep: 0 };
  el.innerHTML = cardH(lab ? '' : 'Live T-s diagram', lab ? '' : 'The cycle as a picture, from the same numbers as the engine. Drag point 3 up or down to change pressure ratio, point 4 to change turbine temperature.',
    `<div class="row tsb"><button type="button" class="toggle ti" aria-pressed="${S.ideal}"><span class="tg"></span>Show ideal</button><button type="button" class="toggle tb" aria-pressed="${S.byp}"><span class="tg"></span>Bypass loop</button><button type="button" class="toggle tp" aria-pressed="false"><span class="tg"></span>p-v view</button><button type="button" class="btn-os tf">Fit</button></div><div class="pic"></div><div class="kv"></div><p class="out cap">The dashed line closes the loop: the atmosphere finishes the cycle for free, cooling the exhaust back down.</p><button type="button" class="slnk tt">Show as table</button><div class="tbw" hidden></div>${S.task ? '<div class="task"></div><div class="won"></div>' : ''}`);
  const pic = el.querySelector('.pic');
  let lastG = null;
  const draw = () => {
    const o = goodCur(); if (!o) { pic.innerHTML = '<p class="cs">No valid cycle right now. Move a slider back.</p>'; return; }
    const X = tsStates(o), C0 = X.core, w = cw(el), h = lab ? clamp(LAY.H * 0.42, 300, 440) : (phone() ? 320 : 340);
    let G = null;
    if (S.ideal && ST.mode === 'design') { const gi = Object.assign(designInputs(), { ideal: true, fluid: 'textbook' }); const gd = CYC.design(gi); if (!gd.bad) G = tsStates(gd); }
    lastG = G;
    const all = C0.concat(X.byp || [], G ? G.core : []);
    let xs = [Math.min(-60, ...all.map(q => q.s)) - 40, Math.max(...all.map(q => q.s)) + 140], ys = S.fit ? [Math.max(0, Math.min(...all.map(q => q.T)) - 60), Math.max(...all.map(q => q.T)) + 120] : [0, 2200];
    let s = '';
    if (!S.pv) {
      const c = CH(w, h, { x: xs, y: ys, xt: [0, 500, 1000, 1500].filter(v => v > xs[0] && v < xs[1]), yt: ys[1] > 1500 ? [0, 500, 1000, 1500, 2000] : [300, 600, 900, 1200, 1500], xl: 'entropy s − s₀ (J/kg K)', yl: 'temperature (K)' });
      s += c.frame();
      const placed = [];
      const place = (x, y, t) => { const w_ = t.length * 10 + 6, cand = [[8, -8], [-8 - w_, -8], [8, 18], [-8 - w_, 18], [14, 4], [-14 - w_, 4]]; for (const R of [26, 44, 62, 80]) cand.push([8, -R], [-8 - w_, -R], [8, R], [-8 - w_, R], [R, 4], [-R - w_, 4]); let best = null, bs = 1e9; for (const o of cand) { const bx = x + o[0], by = y + o[1] - 14; if (bx < c.L + 2 || bx + w_ > c.L + c.pw + 40 || by < c.T - 4 || by > c.T + c.ph - 4) continue; let ov = 0; placed.forEach(b => { const ox = Math.min(bx + w_, b[0] + b[2]) - Math.max(bx, b[0]), oy = Math.min(by + 20, b[1] + (b[3] || 18) + 2) - Math.max(by - 2, b[1]); if (ox > -2 && oy > 0) ov += Math.max(1, ox) * oy; }); const sc = ov * 10 + Math.hypot(o[0], o[1]); if (sc < bs) { bs = sc; best = [bx, by, o]; } if (!ov) break; } if (best) { placed.push([best[0], best[1], w_]); return [best[0], y + best[2][1]]; } return [x + 8, y - 8]; };
      const hit = (bx, by, w_) => placed.some(b => bx < b[0] + b[2] && bx + w_ > b[0] && by < b[1] + 18 && by + 18 > b[1]);
      /* isobars */
      [[0, 'p₀'], [1, 'p₂'], [3, 'p₃']].forEach(q => { const r = C0[q[0]], pts = []; for (let k = 0; k <= 30; k++) { const ss = xs[0] + (xs[1] - xs[0]) * k / 30, T = r.T * Math.exp((ss - r.s) / X.cpa); if (T < ys[1] * 1.05 && T > ys[0]) pts.push([c.sx(ss), c.sy(T)]); } if (pts.length > 1) { s += `<path d="${pD(pts)}" fill="none" class="gr" stroke-dasharray="2 4"/>`; if (!phone()) { const e = pts[pts.length - 1], tx = Math.min(e[0], c.L + c.pw) - 4; let ty = Math.max(e[1], c.T + 12) + 14; for (let k = 0; k < 4 && hit(tx - 22, ty - 14, 22); k++) ty += 16; placed.push([tx - 22, ty - 14, 22]); s += `<text x="${tx}" y="${ty}" text-anchor="end">${q[1]}</text>`; } } });
      const isoP = (a, b, cp, n) => { const pts = []; for (let k = 0; k <= n; k++) { const T = a.T + (b.T - a.T) * k / n, p = a.p + (b.p - a.p) * k / n, ss = a.s + cp * Math.log(T / a.T) - X.R * Math.log(p / a.p); pts.push([c.sx(ss), c.sy(T)]); } return pts; };
      const P = C0.map(q => [c.sx(q.s), c.sy(q.T)]);
      const heatIn = isoP(C0[3], C0[4], X.cpg, 16), close = isoP(C0[7], { T: C0[0].T, p: C0[0].p, s: 0 }, X.cpa, 16);
      const loop = [P[0], P[1], P[2]].concat(heatIn, [P[5], P[6]], close);
      const yb = c.sy(ys[0]);
      s += `<path d="${pD(heatIn.concat([[heatIn[heatIn.length - 1][0], yb], [heatIn[0][0], yb]]))}Z" fill="var(--t-hot)" opacity=".10" class="area" data-a="in"/>`;
      s += `<path d="${pD(close.concat([[close[close.length - 1][0], yb], [close[0][0], yb]]))}Z" fill="var(--t-cold)" opacity=".12" class="area" data-a="out"/>`;
      s += `<path d="${pD(loop)}Z" fill="var(--accent)" opacity=".13" class="area" data-a="net"/>`;
      if (G) { const GP = G.core.map(q => [c.sx(q.s), c.sy(q.T)]); const gin = isoP(G.core[3], G.core[4], G.cpg, 12); s += `<path d="${pD([GP[0], GP[1], GP[2], GP[3]].concat(gin, [GP[5], GP[6], GP[7]]))}" fill="none" class="ink" stroke-width="1" stroke-dasharray="5 4" opacity=".8"/><text x="${GP[3][0] - 8}" y="${GP[3][1] + 4}" text-anchor="end">ideal 3</text>`; placed.push([GP[3][0] - 74, GP[3][1] - 14, 70, 22]);
        s += `<path d="${pD([GP[0], GP[1], GP[2], GP[3], P[3], P[2], P[1]])}Z" fill="url(#hatch)" opacity=".7"/>`; }
      /* coloured segments */
      const segs = [[0, 1], [1, 2], [2, 3], [4, 5], [5, 6], [6, 7]];
      let defs = `<pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="var(--s-ink-3)" stroke-width="1"/></pattern>`;
      segs.forEach((g, i) => { const a = P[g[0]], b = P[g[1]], id = 'tg' + i + (lab ? 'l' : 's'); defs += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"><stop offset="0" stop-color="${ramp(C0[g[0]].T)}"/><stop offset="1" stop-color="${ramp(C0[g[1]].T)}"/></linearGradient>`; s += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="url(#${id})" stroke-width="2.5"/>`; });
      s += `<path d="${pD(heatIn)}" fill="none" stroke="${ramp(C0[4].T)}" stroke-width="2.5"/><path d="${pD(close)}" fill="none" stroke="${ramp(C0[7].T)}" stroke-width="2" stroke-dasharray="6 5"/>`;
      if (S.byp && X.byp) { const B = X.byp.map(q => [c.sx(q.s), c.sy(q.T)]); s += `<path d="${pD(B)}" fill="none" stroke="var(--t-cold)" stroke-width="1.5"/>`; B.slice(1).forEach(q => s += `<circle cx="${q[0]}" cy="${q[1]}" r="4" fill="var(--t-cold)"/>`); }
      /* labels for areas */
      const mid = loop.reduce((m, q) => [m[0] + q[0] / loop.length, m[1] + q[1] / loop.length], [0, 0]);
      s += `<text x="${mid[0]}" y="${mid[1] + 4}" text-anchor="middle" class="lbl" style="font-family:var(--f-ui)">net work ${pct(o.eth)}</text>`;
      const hm = heatIn[8], cm_ = close[8], cmy = Math.min(yb - 8, cm_[1] + 22); { const nar = w < 560; s += `<text x="${hm[0]}" y="${hm[1] - 12}" text-anchor="middle" style="fill:var(--t-hot);font-family:var(--f-ui)">${nar ? 'heat in' : 'heat in: area under this line'}</text><text x="${clamp(cm_[0], c.L + 60, w - 60)}" y="${cmy}" text-anchor="middle" style="fill:var(--t-cold);font-family:var(--f-ui)">${nar ? 'heat out' : 'heat out: area under the dashed line'}</text>`; }
      /* points, alternate label sides */
      P.forEach(q => placed.push([q[0] - 6, q[1] - 6, 12])); if (S.byp && X.byp) X.byp.forEach(q => placed.push([c.sx(q.s) - 6, c.sy(q.T) - 6, 12])); placed.push([hm[0] - 132, hm[1] - 28, 264], [cm_[0] - 158, cmy - 15, 316], [mid[0] - 50, mid[1] - 10, 100]);
      P.forEach((q, i) => { const sn = C0[i].sn, dr = ST.mode === 'design' && (sn === 3 || sn === 4), hv = S.hov === sn, L_ = place(q[0], q[1], String(sn));
        s += `<g class="pt${dr ? ' drag' : ''}" data-sn="${sn}" tabindex="0" role="${dr ? 'slider' : 'img'}" aria-label="Station ${sn}: ${fmt(C0[i].T)} K${dr ? (sn === 3 ? ', drag to change pressure ratio' : ', drag to change turbine temperature') : ''}"${dr ? ` aria-valuenow="${fmt(C0[i].T)}" aria-valuetext="${fmt(C0[i].T)} kelvin"` : ''}><circle cx="${q[0]}" cy="${q[1]}" r="${dr ? 16 : 12}" fill="transparent"/><circle cx="${q[0]}" cy="${q[1]}" r="${hv ? 8 : 5}" fill="${dr ? 'var(--accent)' : 'var(--s-ink)'}" stroke="var(--surface)" stroke-width="2"/><text x="${L_[0]}" y="${L_[1]}" class="lbl">${sn}</text></g>`; });
      if (S.byp && X.byp) { const B = X.byp.map(q => [c.sx(q.s), c.sy(q.T)]); B.slice(1).forEach((q, i) => { const L_ = place(q[0], q[1], String(X.byp[i + 1].sn)); s += `<text x="${L_[0]}" y="${L_[1]}" style="fill:var(--t-cold)">${X.byp[i + 1].sn}</text>`; }); const Bl = B[B.length - 1], L2 = place(Bl[0], Bl[1], 'bypass ×' + fmt(o.BPR, 1)); s += `<text x="${L2[0]}" y="${L2[1]}" style="fill:var(--t-cold)">bypass ×${fmt(o.BPR, 1)}</text>`; }
      pic.innerHTML = svgC(w, h, `<defs>${defs}</defs>` + s, `T-s diagram. Compression from ${fmt(C0[1].T)} to ${fmt(C0[3].T)} K, heating to ${fmt(C0[4].T)} K, expansion to ${fmt(C0[7].T)} K. Net work ${pct(o.eth)} of heat in.`);
      const svg = pic.querySelector('svg');
      $$('.pt', svg).forEach(g => {
        const sn = +g.dataset.sn;
        g.addEventListener('mouseenter', () => bus.emit('stationHover', sn)); g.addEventListener('mouseleave', () => bus.emit('stationHover', null));
        g.addEventListener('focus', () => bus.emit('stationHover', sn)); g.addEventListener('blur', () => bus.emit('stationHover', null));
        if (!g.classList.contains('drag')) return;
        const setT = T => { if (sn === 4) setDesign({ T4: Math.round(clamp(T, 1100, 2100) / 10) * 10 }); else { const base = designInputs(); let lo = 5, hi = 60; for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2, d = CYC.design(Object.assign({}, base, { OPR: m })); if (d.T3 < T) lo = m; else hi = m; } setDesign({ OPR: Math.round(lo * 2) / 2 }); } };
        dragOn(svg, g, (x, y) => setT(c.iy(y)), () => bus.emit('settle', sn === 4 ? 'T4' : 'OPR'));
        g.addEventListener('keydown', e => { if (!/Arrow(Up|Down)/.test(e.key)) return; e.preventDefault(); const up = e.key === 'ArrowUp'; if (sn === 4) setDesign({ T4: clamp(ST.inp.T4 + (up ? 10 : -10) * (e.shiftKey ? 5 : 1), 1100, 2100) }); else setDesign({ OPR: clamp(ST.inp.OPR + (up ? 0.5 : -0.5) * (e.shiftKey ? 5 : 1), 5, 60) }); setTimeout(() => { const n = pic.querySelector(`.pt[data-sn="${sn}"]`); n && n.focus(); }, 0); });
      });
      $$('.area', svg).forEach(a => a.addEventListener('click', () => { const m = { in: 'Heat in: the area under the top line is the fuel energy added per kg.', out: 'Heat out: the area under the bottom line is thrown away to the sky as warm exhaust.', net: 'The enclosed area is net work per kg: heat in minus heat out.' }; el.querySelector('.cap').innerHTML = m[a.dataset.a]; }));
    } else {
      const vs = C0.map(q => X.R * q.T / q.p), c = CH(w, h, { x: [Math.min(...vs) * 0.8, Math.max(...vs) * 1.3], y: [Math.min(...C0.map(q => q.p)) * 0.8, Math.max(...C0.map(q => q.p)) * 1.3], logx: 1, logy: 1, xt: [0.2, 0.5, 1, 2, 5].filter(v => v > Math.min(...vs) * 0.8 && v < Math.max(...vs) * 1.3), yt: [2e4, 5e4, 1e5, 3e5, 1e6, 3e6].filter(v => v > Math.min(...C0.map(q => q.p)) * 0.8 && v < Math.max(...C0.map(q => q.p)) * 1.3), yf: v => fmt(v / 1e3) + 'k', xf: v => fmt(v, 1), xl: 'specific volume (m³/kg, log)', yl: 'pressure (Pa, log)' });
      s += c.frame(); const P = C0.map((q, i) => [c.sx(vs[i]), c.sy(q.p)]);
      s += `<path d="${pD(P)}Z" fill="var(--accent)" opacity=".12" stroke="var(--s-ink-2)" stroke-width="2"/>`; P.forEach((q, i) => s += `<circle cx="${q[0]}" cy="${q[1]}" r="5" class="lbl"/><text x="${q[0] + 8}" y="${q[1] - 8}">${C0[i].sn}</text>`);
      pic.innerHTML = svgC(w, h, s, 'Pressure-volume diagram of the same cycle.') + '<p class="cs" style="margin:6px 0 0">Same cycle, the view a piston-engine person prefers: area is still work.</p>';
    }
    el.querySelector('.kv').innerHTML = `<div><div class="v">${pct(o.eth, 1)}</div><div class="l">thermal efficiency</div></div><div><div class="v">${fmt(o.T3)} K</div><div class="l">T3, compressor exit</div></div><div><div class="v">${fmt(o.T4)} K</div><div class="l">T4, turbine entry</div></div>${o.wcomp ? `<div><div class="v">${pct(o.wcomp / o.wturb)}</div><div class="l">turbine work spent on the core compressors</div></div>` : ''}${G ? `<div><div class="v">${fmt(G.core[3].T)} K</div><div class="l">ideal T3 (no friction)</div></div>` : ''}`;
    const tb = el.querySelector('.tbw'); if (!tb.hidden) tb.innerHTML = `<div class="tablew"><table class="tbl"><thead><tr><th>Station</th><th>T (K)</th><th>p (kPa)</th><th>s − s₀ (J/kg K)</th></tr></thead><tbody>${C0.concat(X.byp ? X.byp.slice(1) : []).map(q => `<tr><td>${q.sn}</td><td>${fmt(q.T)}</td><td>${fmt(q.p / 1e3, 1)}</td><td>${fmt(q.s)}</td></tr>`).join('')}</tbody></table></div>`;
    if (S.task) task();
  };
  const task = () => {
    const t = el.querySelector('.task'); if (!t) return; const gd = lastG ? CYC.design(Object.assign(designInputs(), { ideal: true, fluid: 'textbook' })) : null;
    if (S.tstep === 0) { t.innerHTML = `<p class="out"><b>Task 1.</b> Reach 60% ideal efficiency by dragging point 3. Ideal efficiency now: <b>${gd ? pct(gd.eth, 1) : '–'}</b>.</p>`; if (gd && gd.eth >= 0.6) { S.tstep = 1; S.e0 = gd.eth; S.T0_ = ST.inp.T4; } }
    if (S.tstep === 1) { t.innerHTML = `<p class="out"><b>Task 2.</b> Now raise turbine temperature a lot. Predict: does ideal efficiency change? <button type="button" class="btn-os t2">Raise TET by 400 K</button></p>`; t.querySelector('.t2').onclick = () => { setDesign({ T4: Math.min(2100, ST.inp.T4 + 400) }); S.tstep = 2; draw(); }; }
    else if (S.tstep === 2) { t.innerHTML = `<p class="out">Ideal efficiency: <b>${gd ? pct(gd.eth, 1) : '–'}</b>, unchanged. Only the work per kg grew. Now switch <b>Show ideal</b> off and look at the real readout: with losses, turbine temperature does matter. That is lesson 5.</p>`; markTry('c2'); won(el, 'In the ideal cycle only pressure ratio sets efficiency. Friction is what makes temperature matter.'); S.tstep = 3; }
  };
  const tg = (sel, k) => el.querySelector(sel).addEventListener('click', e => { S[k] = !S[k]; e.currentTarget.setAttribute('aria-pressed', S[k]); draw(); });
  tg('.ti', 'ideal'); tg('.tb', 'byp'); tg('.tp', 'pv');
  el.querySelector('.tf').addEventListener('click', e => { S.fit = !S.fit; e.currentTarget.textContent = S.fit ? 'Full scale' : 'Fit'; draw(); });
  el.querySelector('.tt').addEventListener('click', e => { const tb = el.querySelector('.tbw'); tb.hidden = !tb.hidden; e.currentTarget.textContent = tb.hidden ? 'Show as table' : 'Hide table'; draw(); });
  let pend = 0; const req = () => { if (pend) return; pend = 1; raf(() => { pend = 0; if (el.isConnected) draw(); }); };
  bus.on('engine', req); bus.on('stationHover', sn => { if (!el.isConnected) return; S.hov = sn; req(); });
  draw(); onResize(el, draw);
};

/* ---------- Froude plot (c3 maths) ---------- */
INSTR.froude = (el) => {
  el.innerHTML = cardH('Propulsive efficiency against jet speed', 'One stream: η<sub>p</sub> = 2/(1 + V<sub>j</sub>/V<sub>0</sub>). The dots are your engine\'s two jets.', '<div class="pic"></div><p class="out"></p>');
  const draw = () => {
    const o = goodCur(), w = cw(el), h = 240, c = CH(w, h, { x: [1, 4], y: [0, 1], xt: [1, 2, 3, 4], yt: [0, 0.5, 1], yf: v => fmt(v * 100) + '%', xf: v => fmt(v) + '×', xl: 'jet speed / flight speed', yl: 'propulsive efficiency' });
    let s = c.frame(); const pts = []; for (let r = 1; r <= 4; r += 0.05) pts.push([c.sx(r), c.sy(2 / (1 + r))]); s += `<path d="${pD(pts)}" fill="none" stroke="var(--s-ink-2)" stroke-width="2.5"/>`;
    if (o && o.V0 > 1) { const fl = []; [[o.V19, 'bypass', 'var(--t-cold)'], [o.V9, 'core', 'var(--t-hot)']].forEach(q => { if (!q[0]) return; const r = clamp(q[0] / o.V0, 1, 4); const cx_ = c.sx(r), cy_ = c.sy(2 / (1 + r)), lb = `${q[1]} ${fmt(q[0] / o.V0, 2)}×`, lw = lb.length * 8.5, up = 2 / (1 + r) < 0.72; const tx = Math.min(cx_ + 12, c.L + c.pw - lw); let ty = up ? cy_ - 12 : cy_ + 26; fl.forEach(b => { if (tx < b[0] + b[2] && tx + lw > b[0] && Math.abs(ty - b[1]) < 20) ty = b[1] - 20; }); fl.push([tx, ty, lw]); s += `<circle cx="${cx_}" cy="${cy_}" r="8" fill="${q[2]}"/><text x="${tx}" y="${ty}" style="fill:${q[2]}">${lb}</text>`; }); }
    el.querySelector('.pic').innerHTML = svgC(w, h, s, 'Froude propulsive efficiency curve.');
    el.querySelector('.out').innerHTML = o && o.V0 > 1 ? `Whole engine: propulsive efficiency <b>${pct(o.eprop, 1)}</b>. Slow jets sit high on the curve.` : 'At zero flight speed propulsive efficiency is zero.';
  };
  bus.on('engine', () => el.isConnected && draw()); draw(); onResize(el, draw);
};

/* ---------- the 17 steps (c6 maths) ---------- */
INSTR.steps17 = (el) => {
  el.innerHTML = cardH('The whole calculation, 17 steps, with your engine\'s numbers', 'This is the page\'s reference derivation. Exercise 1 builds exactly these functions in Python.', '<ol class="worked s17"></ol><button type="button" class="btn-os more">Show all 17</button>');
  let all = false;
  const draw = () => {
    const o = ST.mode === 'design' ? goodCur() : (ST.d && !ST.d.bad ? ST.d : null), c = o && o.c;
    if (!o || !c) { el.querySelector('.s17').innerHTML = '<li><span>No valid design right now. Move a slider back.</span><span></span></li>'; return; }
    const L = [
      ['1. Ambient (ISA) at ' + fmt(o.h) + ' m', `T0 ${fmt(o.T0, 1)} K, p0 ${fmt(o.p0 / 1e3, 1)} kPa`], ['2. Flight speed V0 = M √(γ R T0)', fmt(o.V0, 1) + ' m/s'],
      ['3. Ram: T2 = T0 (1 + 0.2 M²), p2 = p0 π_i (…)^3.5', `${fmt(o.T2, 1)} K, ${fmt(o.p2 / 1e3, 1)} kPa`], ['4. Fan: T13 = T2 FPR^(0.286/e_f)', `${fmt(o.T13, 1)} K, ${fmt(o.p13 / 1e3, 1)} kPa`],
      ['5. Fan root and booster to station 25', `${fmt(o.T25, 1)} K, ${fmt(o.p25 / 1e3, 1)} kPa`], ['6. HP compressor to OPR ' + fmt(o.OPR, 1), `T3 ${fmt(o.T3, 1)} K, p3 ${fmt(o.p3 / 1e3)} kPa`],
      ['7. Combustor pressure loss: p4 = π_b p3', fmt(o.p4 / 1e3) + ' kPa'], ['8. Fuel-air ratio from the energy balance', 'f = ' + fmt(o.f, 4)],
      ['9. HP turbine work = HP compressor work: T45a', fmt(o.T45a, 1) + ' K'], ['10. Cooling air mixes back in: T45', fmt(o.T45, 1) + ' K, ' + fmt(o.p45 / 1e3, 1) + ' kPa'],
      ['11. LP turbine work = fan + booster work: T5', fmt(o.T5, 1) + ' K, ' + fmt(o.p5 / 1e3, 1) + ' kPa'], ['12. Core nozzle: choked if p5/p0 > 1.85', `V9 ${fmt(o.V9)} m/s${o.ch9 ? ', choked' : ''}`],
      ['13. Bypass nozzle', o.mixed ? 'mixed with the core' : `V19 ${fmt(o.V19)} m/s${o.ch19 ? ', choked' : ''}`], ['14. Specific thrust: momentum + pressure − ram', fmt(o.sp, 1) + ' N s/kg'],
      ['15. TSFC = fuel flow / thrust', fmt(o.tsfc, 2) + ' mg/N s'], ['16. Efficiencies: thermal, propulsive, overall', `${pct(o.eth, 1)}, ${pct(o.eprop, 1)}, ${pct(o.eo, 1)}`],
      ['17. Size: thrust and fuel flow for ' + fmt(o.W) + ' kg/s', `${fmt(o.F / 1e3, 1)} kN, ${fmt(o.Wf, 3)} kg/s`, 1]];
    el.querySelector('.s17').innerHTML = L.slice(0, all ? 17 : 6).map(l => `<li class="${l[2] ? 'res' : ''}"><span>${l[0]}</span><span class="n">${l[1]}</span></li>`).join('');
  };
  el.querySelector('.more').addEventListener('click', e => { all = !all; e.currentTarget.textContent = all ? 'Show fewer' : 'Show all 17'; draw(); });
  bus.on('engine', () => el.isConnected && draw()); draw();
};

/* ---------- block diagram (c12 engine) ---------- */
const BLOCKS = [['Inlet', 'Ambient, flight Mach', 'Station 2 state', 'p2 = π_i p0 (1 + 0.2 M²)^3.5', 'pyc.Inlet'], ['Fan', 'Station 2, FPR', 'Stations 13 and 21', 'T13 = T2 FPR^((γ−1)/(γ e_f))', 'pyc.Compressor'], ['Splitter', 'Fan exit, BPR', 'Core and bypass streams', 'ṁ_b = BPR ṁ_c', 'pyc.Splitter'], ['LPC (booster)', 'Station 21', 'Station 25', 'same polytropic law', 'pyc.Compressor'], ['HPC', 'Station 25, OPR', 'Station 3', 'T3 = T25 π^((γ−1)/(γ e_c))', 'pyc.Compressor'], ['Burner', 'Station 3, T4', 'Station 4, fuel flow', 'f = (c_pg T4 − c_pa T3)/(η_b LHV − c_pg T4)', 'pyc.Combustor'], ['HPT', 'Station 4, HP shaft power', 'Station 45', 'ṁ c_p (T4 − T45) = HP compressor power', 'pyc.Turbine'], ['LPT', 'Station 45, LP shaft power', 'Station 5', 'ṁ c_p (T45 − T5) = fan + booster power', 'pyc.Turbine'], ['Nozzles', 'Stations 5 and 13, ambient', 'Jet speeds, gross thrust', 'choked if p/p0 > 1.85', 'pyc.Nozzle'], ['Shafts', 'Powers on and off', 'Balance (a residual)', 'Σ power = 0', 'pyc.Shaft']];
INSTR.blocks = (el) => {
  el.innerHTML = cardH('The engine as a chain of blocks', 'The same blocks as a pyCycle model. Tap one to see what it takes in, gives out, and its one equation.', `<div class="row bl">${BLOCKS.map((b, i) => `<button type="button" class="chip" data-i="${i}">${b[0]}</button>`).join(ico('chev', 'sep'))}</div><div class="kv bi"></div>`);
  $$('.bl .sep', el).forEach(s => { s.style.cssText = 'width:16px;height:16px;color:var(--s-ink-3)'; });
  const show = i => { const b = BLOCKS[i]; $$('.bl .chip', el).forEach(x => x.setAttribute('aria-pressed', +x.dataset.i === i)); el.querySelector('.bi').innerHTML = `<div><div class="l">takes in</div><div>${b[1]}</div></div><div><div class="l">gives out</div><div>${b[2]}</div></div><div><div class="l">its equation</div><div class="mono" style="font-size:14px">${b[3]}</div></div><div><div class="l">in pyCycle</div><div class="mono" style="font-size:14px">${b[4]}</div></div>`; const hl = { Fan: 'fan', 'LPC (booster)': 'booster', HPC: 'hpc', Burner: 'comb', HPT: 'hpt', LPT: 'lpt', Nozzles: 'nozzles' }[b[0]]; ST.hl = hl || null; redrawStage(false); };
  $$('.bl .chip', el).forEach(b => b.addEventListener('click', () => show(+b.dataset.i))); show(5);
};

/* ---------- 7.2 trade-off carpet ---------- */
INSTR.carpet = (el, op) => {
  op = op || {};
  const lab = inLab(el); const S = { mode: op.task === 'c4' ? 'tet' : 'opr', log: true, mach: false, trail: [], task: op.task || null, tstep: 0 };
  el.innerHTML = cardH(lab ? '' : 'Trade-off carpet', lab ? '' : 'Every engine you could design at this pressure ratio and flight condition. Right means a harder thrown jet (a smaller engine), down means less fuel. The big dot is yours.',
    `<div class="row">${seg([['tet', LAY.cls === 'phone' ? 'BPR × TET' : 'BPR × turbine temperature'], ['opr', LAY.cls === 'phone' ? 'BPR × OPR' : 'BPR × pressure ratio']], S.mode, 'cm')}<button type="button" class="toggle cl" aria-pressed="true"><span class="tg"></span>Log scale</button>${S.task === 'c4' && maxLvl() >= 3 ? '<button type="button" class="toggle cmh" aria-pressed="false"><span class="tg"></span>Fly at Mach 1.6</button>' : ''}</div><div class="pic"></div><div class="dk cs2">${['BPR', 'T4'].map(k => sliderHTML(k, { sfx: '-cp' + (lab ? 'l' : '') })).join('')}</div><p class="out"></p>${S.task ? '<div class="task"></div><div class="won"></div>' : ''}`);
  ['BPR', 'T4'].forEach(k => bindSlider(el, k, '-cp' + (lab ? 'l' : '')));
  let grid = null, gkey = '', presetPts = null;
  const BPRS = () => LAY.cls === 'phone' ? [0.5, 2, 5, 8, 15] : [0.5, 1, 2, 4, 6, 8, 11, 15];
  const TETS = () => LAY.cls === 'phone' ? [1300, 1450, 1600, 1750, 2000] : [1300, 1400, 1500, 1600, 1700, 1800, 1900, 2000];
  const OPRS = () => LAY.cls === 'phone' ? [10, 20, 30, 45, 60] : [10, 20, 30, 40, 50, 60];
  const base = () => { const i = designInputs(); if (S.mach) Object.assign(i, { M: 1.6, h: 11000 }); return i; };
  const build = () => {
    const b = base(), key = [S.mode, b.OPR, b.T4, b.M, b.h, b.cool, LAY.cls].join('|'); if (key === gkey) return; gkey = key;
    const B = BPRS(), Y = S.mode === 'tet' ? TETS() : OPRS();
    grid = B.map(bp => Y.map(y => { const i = Object.assign({}, b, { BPR: bp, fprAuto: true }); if (S.mode === 'tet') i.T4 = y; else i.OPR = y; if (ST.autoCool) i.cool = autoCoolOf(i.T4); const d = CYC.designAuto(i); return d.bad ? null : [d.sp, d.tsfc]; }));
    grid.B = B; grid.Y = Y;
    if (!presetPts) presetPts = Object.keys(CYC.PRESETS).map(k => { const d = CYC.designPreset ? CYC.designPreset(k) : CYC.design(CYC.preset(k)); return [CYC.PRESETS[k].short, d.sp, d.tsfc]; });
  };
  const draw = () => {
    build(); const o = goodCur(), w = cw(el), h = lab ? clamp(LAY.H * 0.52, 320, 420) : (LAY.cls === 'phone' ? 340 : 400);
    const all = []; grid.forEach(r => r.forEach(q => q && all.push(q))); if (!S.mach) presetPts.forEach(q => { if (q[1] < 600) all.push([q[1], q[2]]); }); if (o) all.push([o.sp, o.tsfc]);
    const step = (lo, hi, n) => { const r = (hi - lo) / n, m = Math.pow(10, Math.floor(Math.log10(r))), f = r / m; return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * m; };
    let x0 = Math.min(...all.map(q => q[0])), x1 = Math.max(...all.map(q => q[0])), y0 = Math.min(...all.map(q => q[1])), y1 = Math.max(...all.map(q => q[1]));
    const px = (x1 - x0) * 0.1, py = (y1 - y0) * 0.12; if (S.log) { x0 = Math.max(30, x0 / 1.12); x1 *= 1.25; } else { x0 = Math.max(0, x0 - px); x1 += px * 1.6; } y0 -= py * 2.4; y1 += py * 1.2;
    const sx = step(x0, x1, LAY.cls === 'phone' ? 3 : 6), sy = step(y0, y1, LAY.cls === 'phone' ? 5 : 7);
    const xr = S.log ? [Math.max(30, x0), x1] : [Math.floor(x0 / sx) * sx, Math.ceil(x1 / sx) * sx], yr = [Math.floor(y0 / sy) * sy, Math.ceil(y1 / sy) * sy];
    const ticks = (a, b, d) => { const t = []; for (let v = Math.ceil(a / d - 1e-9) * d; v <= b + 1e-9; v += d) t.push(+v.toFixed(6)); return t; };
    const c = CH(w, h, { x: xr, y: yr, logx: S.log, xt: S.log ? [20, 50, 100, 150, 200, 300, 500, 700, 1000].filter(v => v >= xr[0] && v <= xr[1]) : ticks(xr[0], xr[1], sx), yt: ticks(yr[0], yr[1], sy), yf: v => fmt(v, sy < 1 ? 1 : 0), xl: 'specific thrust (N s/kg) →', yl: 'TSFC (mg/N s)' });
    const X = v => c.sx(clamp(v, xr[0], xr[1])), Y_ = v => c.sy(clamp(v, yr[0], yr[1]));
    const placed = [[c.L + c.pw - 330, c.T, 330, 20], [c.L, c.T + c.ph - 26, LAY.cls === 'phone' ? 250 : 300, 22]];
    const hit = (bx, by, bw, bh) => placed.some(b => bx < b[0] + b[2] && bx + bw > b[0] && by < b[1] + b[3] && by + bh > b[1]);
    const lbl = (x, y, t, st, offs) => { const tw = t.length * 8.6 + 6; for (const q of offs) { const bx = x + q[0] - (q[2] === 'end' ? tw : q[2] === 'middle' ? tw / 2 : 0), by = y + q[1] - 14; if (bx < c.L || bx + tw > c.L + c.pw + 30 || by < c.T || by + 18 > c.T + c.ph + 4) continue; if (!hit(bx, by, tw, 18)) { placed.push([bx, by, tw, 18]); const far = Math.abs(q[1] - 4) > 24 || Math.abs(q[0]) > 16; const ld = far ? `<line x1="${x}" y1="${y}" x2="${x + q[0] * 0.8}" y2="${y + q[1] - (q[1] > 0 ? 14 : -2)}" stroke="var(--s-ink-3)" stroke-width="1"/>` : ''; return ld + `<text x="${x + q[0]}" y="${y + q[1]}" text-anchor="${q[2] || 'start'}" style="${st}">${t}</text>`; } } return ''; };
    if (o && !S.mach) placed.push([X(o.sp) - 13, Y_(o.tsfc) - 13, 26, 26]);
    if (!S.mach) presetPts.forEach(q => { if (q[1] <= xr[1]) placed.push([X(q[1]) - 5, Y_(q[2]) - 5, 10, 10]); });
    let s = c.frame() + `<text x="${c.L + 8}" y="${c.T + c.ph - 10}" class="tl">${LAY.cls === 'phone' ? '↙ small and frugal: not on offer' : 'better: small and frugal ↙ is not on offer'}</text>`;
    const line = pts => pts.filter(Boolean).map(q => [X(q[0]), Y_(q[1])]);
    s += '<!--clip-->';
    let labs = '';
    grid.forEach((row, i) => { const p = line(row); if (p.length > 1) { s += `<path d="${pD(p)}" fill="none" stroke="var(--s-ink-2)" stroke-width="1.5"/>`; const e = p[0]; labs += lbl(e[0], e[1], 'BPR ' + fmt(grid.B[i], grid.B[i] < 1 ? 1 : 0), 'font-size:14px;fill:var(--s-ink-2)', [[-8, 4, 'end'], [-8, -6, 'end'], [-8, 16, 'end']]); } });
    grid.Y.forEach((y, j) => { const p = line(grid.map(r => r[j])); if (p.length > 1) { s += `<path d="${pD(p)}" fill="none" stroke="${S.mode === 'tet' ? ramp(y) : 'var(--s-ink-3)'}" stroke-width="1.5" stroke-dasharray="${S.mode === 'tet' ? '' : '4 3'}"/>`; if (j === 0 || j === grid.Y.length - 1) { const e = p[0]; labs += lbl(e[0], e[1], S.mode === 'tet' ? fmt(y) + ' K' : 'OPR ' + fmt(y), 'font-size:14px;fill:' + (S.mode === 'tet' ? ramp(y) : 'var(--s-ink-2)'), j === 0 ? [[8, 16, 'start'], [8, 30, 'start'], [-8, 24, 'end']] : [[8, -6, 'start'], [8, -20, 'start'], [-8, -12, 'end']]); } } });
    s += '<!--/clip-->' + labs;
    if (LAY.cls !== 'phone') s += `<text x="${c.L + c.pw - 4}" y="${c.T + 14}" text-anchor="end" class="tl">lines: bypass ratio and ${S.mode === 'tet' ? 'turbine temperature' : 'pressure ratio'}</text>`;
    if (!S.mach) presetPts.forEach(q => { if (q[1] > xr[1]) { s += lbl(c.L + c.pw, Y_(q[2]), q[0] + ' →', 'font-size:14px;opacity:.85', [[-4, 4, 'end'], [-4, -14, 'end'], [-4, 22, 'end']]); return; } s += `<circle cx="${X(q[1])}" cy="${Y_(q[2])}" r="4" class="lbl" opacity=".7"/>` + lbl(X(q[1]), Y_(q[2]), q[0], 'font-size:14px;opacity:.85', [[7, 15], [-7, 15, 'end'], [10, 34], [-10, 34, 'end'], [18, 52], [-18, 52, 'end'], [7, -7], [-7, -7, 'end'], [14, -26], [-14, -26, 'end']]); });
    if (o && !S.mach && ST.mode === 'design') {
      const L = S.trail[S.trail.length - 1]; if (!L || Math.abs(L[0] - o.sp) > 0.5 || Math.abs(L[1] - o.tsfc) > 0.01) { S.trail.push([o.sp, o.tsfc]); if (S.trail.length > 12) S.trail.shift(); }
      s += `<path d="${pD(S.trail.map(q => [X(q[0]), Y_(q[1])]))}" fill="none" stroke="var(--accent)" stroke-width="2" opacity=".45"/><circle cx="${X(o.sp)}" cy="${Y_(o.tsfc)}" r="10" class="acc" stroke="var(--surface)" stroke-width="3"/>`;
    }
    el.querySelector('.pic').innerHTML = svgC(w, h, s, `Carpet of designs. Your engine: specific thrust ${o ? fmt(o.sp) : 'none'}, TSFC ${o ? fmt(o.tsfc, 1) : 'none'}.`, c);
    el.querySelector('.out').innerHTML = o ? `Your engine: specific thrust <b>${fmt(o.sp)}</b> N s/kg, TSFC <b>${fmt(o.tsfc, 2)}</b> mg/N s, at pressure ratio ${fmt(ST.inp.OPR, 1)}${S.mach ? '. The carpet is drawn at Mach 1.6: now low bypass wins, because the intake air arrives so fast that only a fast jet still adds momentum.' : '.'}` : 'No valid design right now.';
    if (S.task) task(o);
  };
  const task = o => {
    const t = el.querySelector('.task'); if (!t || !o) return;
    if (!S.thr) { const sc = []; for (let b = 2; b <= 15; b += 0.5) { const d = CYC.designAuto(Object.assign(designInputs(), { BPR: b, T4: 1600, fprAuto: true })); if (!d.bad) sc.push([b, d.tsfc, d.sp]); } S.thr = Math.min(...sc.map(q => q[1])) + 0.12; const f = sc.filter(q => q[2] >= 150); S.thr2 = (f.length ? Math.min(...f.map(q => q[1])) : 99) + 0.12; }
    const at = Math.abs(ST.inp.T4 - 1600) <= 15;
    if (S.tstep === 0) { t.innerHTML = `<p class="out"><b>Task 1.</b> Find the lowest TSFC you can with turbine temperature at 1,600 K. Target: under <b>${fmt(S.thr, 2)}</b>. ${at ? '' : 'Set turbine temperature to 1,600 K first.'}</p>`; if (at && o.tsfc <= S.thr) { S.tstep = 1; } }
    if (S.tstep === 1) { t.innerHTML = `<p class="out"><b>Task 2.</b> Now you must fit under a wing: specific thrust at least <b>150</b>. Best TSFC you can find? Target: under <b>${fmt(S.thr2, 2)}</b>.</p>`; if (at && o.sp >= 150 && o.tsfc <= S.thr2) { S.tstep = 2; markTry('c4'); won(el, `Bypass ratio ${fmt(ST.inp.BPR, 1)}: the best fuel burn that still fits. Your trail shows the path you took.`); } }
  };
  bindSeg(el, '.cm', v => { S.mode = v; gkey = ''; draw(); });
  el.querySelector('.cl').addEventListener('click', e => { S.log = !S.log; e.currentTarget.setAttribute('aria-pressed', S.log); draw(); });
  const mh = el.querySelector('.cmh'); mh && mh.addEventListener('click', e => { S.mach = !S.mach; e.currentTarget.setAttribute('aria-pressed', S.mach); gkey = ''; draw(); });
  let pend = 0; bus.on('engine', () => { if (!el.isConnected || pend) return; pend = 1; raf(() => { pend = 0; draw(); }); });
  draw(); onResize(el, () => { gkey = ''; draw(); });
};
