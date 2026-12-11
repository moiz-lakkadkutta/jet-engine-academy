/* ---------- rating chips (c8 engine) ---------- */
INSTR.ratings = (el) => {
  const R = [['to', 'Take-off', '5 minutes; 10 with an engine out, about', 0, 0], ['mct', 'Max continuous', 'as long as needed after an engine failure', null, null], ['clb', 'Max climb', 'all the way up', null, null], ['crz', 'Max cruise', 'the most you may use in cruise', null, null], ['idle', 'Flight idle', 'descent', null, null], ['gidle', 'Ground idle', 'taxi', 0, 0]];
  if (ST.mode !== 'fly') setMode('fly');
  el.innerHTML = cardH('Ratings', 'Each rating is a promise with a temperature budget. Tap one: the engine on the stage runs at it, here and now. Altitude, Mach and outside air are on the desk.', `<div class="row rc">${R.map(r => `<button type="button" class="chip" data-r="${r[0]}" style="min-height:44px">${r[1]}</button>`).join('')}</div><div class="kv rk"></div><p class="out"></p>`);
  let cur = ST.fly.rating;
  const paint = () => {
    const o = goodCur(), r = R.find(q => q[0] === cur) || R[2];
    $$('.rc .chip', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.r === cur));
    el.querySelector('.rk').innerHTML = o ? `<div><div class="v">${fmt(o.F / 1e3, 1)} kN</div><div class="l">thrust</div></div><div><div class="v">${fmt(o.T4)} K</div><div class="l">T4 for this rating</div></div><div><div class="v">${pct(o.N1, 1)}</div><div class="l">N1, what the pilot sets</div></div><div><div class="v">${fmt(o.tsfc, 1)}</div><div class="l">TSFC, mg/N s</div></div>` : '';
    el.querySelector('.out').innerHTML = `<b>${r[1]}</b>: ${r[2]}. At ${fmt(ST.fly.h)} m and Mach ${fmt(ST.fly.M, 2)}.`;
  };
  $$('.rc .chip', el).forEach(b => b.addEventListener('click', () => {
    cur = b.dataset.r; const r = R.find(q => q[0] === cur); const p = { rating: cur === 'gidle' ? 'idle' : cur, thr: 1 };
    if (r[3] != null) { p.h = r[3]; p.M = r[4]; } if (cur === 'to') p.M = 0.2;
    setFly(p); renderDesk(DESK.list);
  }));
  bus.on('engine', () => el.isConnected && paint()); paint();
};

/* ---------- Go deeper interactives (c7, c10, c11, c13) ---------- */
/* c7: beta lines. The model already reads its map by a beta-like coordinate x; draw lines of constant x across the speed lines */
INSTR.betaMap = (el) => {
  const S = { n: 1.0, x: 0.95 };
  el.innerHTML = cardH('Reading a map with beta lines', 'Near choke a speed line stands almost vertical: one flow value has many pressure ratios. Cycle programs therefore read maps along auxiliary "beta" lines that cut every speed line once. Move along the speed line and watch which coordinate stays useful.', `<div class="pic"></div>${ssl('n', 'Corrected speed', 0.7, 1.05, 0.01, S.n)}${ssl('x', 'Beta (position along the speed line)', 0.5, 1.06, 0.005, S.x)}<div class="kv"></div>`);
  const pic = el.querySelector('.pic'), kv = el.querySelector('.kv');
  const pt = (n, x) => { const lo = MAP.sig(n); const xx = Math.max(lo, x), L = MAP.line(n, xx); return [xx * MAP.wb(n), L[2], xx]; };
  const draw = () => {
    const w = cw(el), h = 300, c = CH(w, h, { x: [30, 115], y: [1, 18], xt: [40, 60, 80, 100], yt: [3, 6, 9, 12, 15, 18], xl: 'corrected flow (% of design)', yl: 'pressure ratio' });
    let s = c.frame() + '<!--clip-->';
    const P = q => [c.sx(q[0] * 100), c.sy(q[1])];
    [0.5, 0.6, 0.7, 0.8, 0.9, 0.97, 1.03].forEach(b => { const pts = []; for (let n = 0.6; n <= 1.08; n += 0.02) { if (b < MAP.sig(n)) continue; pts.push(P(pt(n, b))); } if (pts.length > 1) s += `<path d="${pD(pts)}" fill="none" stroke="var(--t-cold)" stroke-width="1" stroke-dasharray="3 4" opacity=".8"/>`; });
    [0.7, 0.8, 0.9, 1.0, 1.05].forEach(n => { const pts = []; for (let x = MAP.sig(n); x <= 1.07; x += 0.01) pts.push(P(pt(n, x))); s += `<path d="${pD(pts)}" fill="none" stroke="var(--s-ink-2)" stroke-width="${Math.abs(n - S.n) < 0.005 ? 2.5 : 1.3}"/>`; });
    const cur = pt(S.n, S.x), a = P(cur); s += '<!--/clip-->' + `<circle cx="${a[0]}" cy="${a[1]}" r="8" class="acc" stroke="var(--surface)" stroke-width="2"/>`;
    s += `<text x="${c.L + c.pw - 4}" y="${c.T + 14}" text-anchor="end" class="tl" style="fill:var(--t-cold)">dashed: beta lines</text>`;
    pic.innerHTML = svgC(w, h, s, `Compressor map with beta lines. Point at speed ${fmt(S.n * 100)}%, flow ${fmt(cur[0] * 100)}%, pressure ratio ${fmt(cur[1], 1)}.`, c);
    const d = 0.01, up = pt(S.n, Math.min(1.07, S.x + d)), dw = (up[0] - cur[0]) / Math.max(1e-6, cur[0]) * 100, dp = (up[1] - cur[1]) / cur[1] * 100;
    kv.innerHTML = `<div><div class="v">${fmt(cur[0] * 100, 1)}%</div><div class="l">corrected flow</div></div><div><div class="v">${fmt(cur[1], 2)}</div><div class="l">pressure ratio</div></div><div><div class="v">${dw >= 0 ? '+' : ''}${fmt(dw, 2)}%</div><div class="l">flow change, beta +0.01</div></div><div><div class="v">${dp >= 0 ? '+' : ''}${fmt(dp, 2)}%</div><div class="l">PR change, beta +0.01</div></div>`;
  };
  bindSsl(el, S, { n: v => fmt(v * 100) + '%', x: v => fmt(v, 3) }, draw); draw(); onResize(el, draw);
};

/* c10: what the one-ODE model leaves out. Fuel valve slew and combustor / volume lag against time to surge */
INSTR.lag = (el) => {
  const S = { slew: 0.4, tau: 0.25 }; let res = null, tmr = 0;
  el.innerHTML = cardH('How fast is a slam?', 'A raw slam from idle with no limiter. Two times decide how quickly the compressor is pushed toward surge: how fast the fuel valve opens, and how long the gas in the combustor and ducts takes to fill and pressurise (volume dynamics). Change them and watch the surge margin.', `<div class="pic"></div>${ssl('slew', 'Fuel valve opening time', 0.05, 1.5, 0.05, S.slew)}${ssl('tau', 'Combustor and volume lag', 0.02, 0.8, 0.02, S.tau)}<p class="out" aria-live="polite"></p>`);
  const pic = el.querySelector('.pic'), out = el.querySelector('.out');
  const run = () => { res = MAP.transient({ kind: 'accel', slew: S.slew, tau: S.tau, T: 0.6 }); draw(); };
  const draw = () => {
    if (!res) return;
    const w = cw(el), h = 240, c = CH(w, h, { x: [0, 0.6], y: [-0.05, 0.3], xt: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6], yt: [0, 0.1, 0.2, 0.3], yf: v => fmt(v * 100) + '%', xf: v => fmt(v, 1), xl: 'time after the slam (s)', yl: 'surge margin' });
    let s = c.frame() + `<line x1="${c.L}" y1="${c.sy(0)}" x2="${c.L + c.pw}" y2="${c.sy(0)}" class="sbad" stroke-width="1.5" stroke-dasharray="4 4"/>`;
    const tr = res.trace.filter(q => q.t <= 0.6); s += `<path d="${pD(tr.map(q => [c.sx(q.t), c.sy(clamp(q.SM, -0.05, 0.3))]))}" fill="none" stroke="var(--accent)" stroke-width="2.5"/>`;
    if (res.surged) { const x = c.sx(Math.min(0.6, res.surged.t)); s += `<circle cx="${x}" cy="${c.sy(0)}" r="7" class="bad"/><text x="${Math.min(x + 10, c.L + c.pw - 120)}" y="${c.sy(0) - 12}" class="bad" style="font-weight:600">surge at ${fmt(res.surged.t, 2)} s</text>`; }
    pic.innerHTML = svgC(w, h, s, `Surge margin after a raw slam. ${res.surged ? 'Surge at ' + fmt(res.surged.t, 2) + ' seconds.' : 'No surge in 0.6 seconds.'}`);
    out.innerHTML = res.surged ? `Surge after <b>${fmt(res.surged.t, 2)} s</b>. A slower valve or more gas volume buys a few tenths of a second, but the spool, which needs seconds, still cannot keep up. Only a fuel schedule that waits for the spool avoids surge: that is the limiter in the lesson.` : 'No surge in the first 0.6 s.';
  };
  bindSsl(el, S, { slew: v => fmt(v, 2) + ' s', tau: v => fmt(v, 2) + ' s' }, () => { clearTimeout(tmr); tmr = setTimeout(run, 60); });
  run(); onResize(el, draw);
};

/* c11: observability of gas path analysis as singular values of the noise-weighted fingerprint matrix */
INSTR.observe = (el) => {
  const FN = ['fan η', 'booster η', 'HPC η', 'HPT η', 'LPT η', 'HPT area', 'LPT area'];
  const on = [1, 1, 1, 1, 1, 0, 0];
  el.innerHTML = cardH('Can the sensors see every fault?', 'Seven possible faults, and normally five measurements. Each bar is one independent direction the sensors can tell apart, scaled by sensor noise. A bar near zero is a combination of faults that moves no gauge: no amount of arithmetic can find it. Add sensors and watch.', `<div class="row ms">${MEAS.map((m, i) => `<button type="button" class="toggle" data-i="${i}" aria-pressed="${!!on[i]}"><span class="tg"></span>${m[0]}</button>`).join('')}</div><div class="pic"></div><p class="out" aria-live="polite"></p>`);
  const pic = el.querySelector('.pic'), out = el.querySelector('.out');
  const eig = A => { const n = A.length, a = A.map(r => r.slice()); for (let sw = 0; sw < 60; sw++) { let off = 0; for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += a[p][q] * a[p][q]; if (off < 1e-14) break; for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) { if (Math.abs(a[p][q]) < 1e-18) continue; const th = (a[q][q] - a[p][p]) / (2 * a[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), cs = 1 / Math.sqrt(t * t + 1), sn = t * cs; for (let k = 0; k < n; k++) { const x = a[k][p], y = a[k][q]; a[k][p] = cs * x - sn * y; a[k][q] = sn * x + cs * y; } for (let k = 0; k < n; k++) { const x = a[p][k], y = a[q][k]; a[p][k] = cs * x - sn * y; a[q][k] = sn * x + cs * y; } } } return a.map((r, i) => r[i]); };
  const draw = () => {
    const H = DET.H(), rows = on.map((v, i) => v ? i : -1).filter(i => i >= 0), nf = H.length;
    const G = []; for (let i = 0; i < nf; i++) { G.push([]); for (let j = 0; j < nf; j++) G[i].push(rows.reduce((s, m) => s + H[i][m] * H[j][m] / (GPA.SIG[m] * GPA.SIG[m]), 0)); }
    const sv = eig(G).map(v => Math.sqrt(Math.max(0, v))).sort((a, b) => b - a), mx = sv[0] || 1;
    const w = cw(el), h = 220, L = 50, bw = (w - L - 20) / nf;
    let s = `<text x="${L}" y="16" class="tl">${w < 480 ? 'what the sensors can see (log)' : 'independent directions the sensors can see (log scale)'}</text>`;
    const y = v => 200 - clamp(Math.log10(Math.max(v / mx, 1e-4)) + 4, 0, 4) / 4 * 160;
    [1, 0.1, 0.01, 0.001].forEach(v => { s += `<line class="gr" x1="${L}" y1="${y(v * mx)}" x2="${w - 16}" y2="${y(v * mx)}"/><text x="${L - 6}" y="${y(v * mx) + 5}" text-anchor="end">${v === 1 ? '1' : v}</text>`; });
    sv.forEach((v, i) => { const dead = v / mx < 0.01, yy = Math.min(196, y(v)); s += `<rect x="${L + i * bw + 6}" y="${yy}" width="${bw - 12}" height="${Math.max(4, 200 - yy)}" rx="2" fill="${dead ? 'var(--t-bad)' : 'var(--t-cold)'}" opacity="${dead ? 0.85 : 0.75}"/>`; });
    pic.innerHTML = svgC(w, h, s, `Singular values of the fingerprint matrix with ${rows.length} measurements.`);
    const blind = sv.filter(v => v / mx < 0.01).length;
    out.innerHTML = `${rows.length} measurements, ${nf} unknowns: <b>${blind}</b> direction${blind === 1 ? '' : 's'} the sensors cannot see${blind ? ' (red)' : ''}. ${rows.length < nf ? 'With fewer measurements than unknowns some fault mixtures always hide. Gas path analysis then leans on prior knowledge (which faults are likely), as the detective lab does.' : 'Every direction now moves some gauge, though the short bars still drown in noise unless you average many flights.'}`;
  };
  $$('.ms .toggle', el).forEach(b => b.addEventListener('click', () => { const i = +b.dataset.i; on[i] = on[i] ? 0 : 1; if (!on.some(Boolean)) on[i] = 1; b.setAttribute('aria-pressed', !!on[i]); draw(); }));
  draw(); onResize(el, draw);
};

/* c13: one engine for two jobs. Cruise TSFC against dash specific thrust: a Pareto front, and a constrained optimum */
INSTR.pareto = (el) => {
  const S = { need: 400 }; let pts = null;
  el.innerHTML = cardH('Optimise under a constraint', 'Fixed core (pressure ratio 28, turbine 1,900 K), fan pressure ratio chosen for each bypass ratio. Each dot is one fixed engine: across, its specific thrust in a Mach 1.6 dash (a small, punchy engine is to the right); up, its fuel use in subsonic cruise. Set what the dash needs and find the most frugal engine that still meets it.', `<div class="pic"></div>${ssl('need', 'Dash needs specific thrust of at least (N s/kg)', 200, 650, 10, S.need)}<p class="out" aria-live="polite"></p>`);
  const pic = el.querySelector('.pic'), out = el.querySelector('.out');
  const build = () => { pts = []; const P = Object.assign({}, CYC.preset('f135')); delete P.F135; for (let b = 0.2; b <= 3.01; b += 0.1) { const base = Object.assign({}, P, { BPR: b, OPR: 28, T4: 1900, fprAuto: true, cool: 0.2, nozzle: 'separate', h: 11000 }); const cr = CYC.designAuto(Object.assign({}, base, { M: 0.85 })), da = CYC.designAuto(Object.assign({}, base, { M: 1.6 })); if (!cr.bad && !da.bad && cr.tsfc > 0 && da.sp > 0) pts.push([b, cr.tsfc, da.sp]); } };
  const draw = () => {
    if (!pts) build(); if (pts.length < 3) { pic.innerHTML = ''; out.textContent = 'No valid designs in this range.'; return; }
    const feas = pts.filter(q => q[2] >= S.need), best = feas.length ? feas.reduce((m, q) => q[1] < m[1] ? q : m, feas[0]) : null;
    const ys = pts.map(q => q[1]), y0 = Math.floor(Math.min(...ys) / 2) * 2 - 1, y1 = Math.ceil(Math.max(...ys) / 2) * 2 + 1;
    const w = cw(el), h = 270, c = CH(w, h, { x: [150, 760], y: [y0, y1], xt: [200, 300, 400, 500, 600, 700], yt: [y0 + 1, Math.round((y0 + y1) / 2), y1 - 1], xl: 'dash specific thrust (N s/kg) →', yl: 'cruise TSFC (mg/N s)' });
    let s = c.frame() + `<rect x="${c.L}" y="${c.T}" width="${Math.max(0, c.sx(S.need) - c.L)}" height="${c.ph}" fill="var(--t-bad)" opacity=".07"/><line x1="${c.sx(S.need)}" y1="${c.T}" x2="${c.sx(S.need)}" y2="${c.T + c.ph}" stroke="var(--t-bad)" stroke-width="1.5" stroke-dasharray="4 4"/>`;
    s += `<path d="${pD(pts.map(q => [c.sx(q[2]), c.sy(q[1])]))}" fill="none" stroke="var(--s-ink-3)" stroke-width="1.5"/>`;
    pts.forEach(q => { const ok = q[2] >= S.need; s += `<circle cx="${c.sx(q[2])}" cy="${c.sy(q[1])}" r="${ok ? 4 : 3}" fill="${ok ? 'var(--t-cold)' : 'var(--s-ink-3)'}" opacity="${ok ? 1 : 0.5}"/>`; });
    [0.2, 1, 2, 3].forEach(b => { const q = pts.find(p => Math.abs(p[0] - b) < 0.05); if (q) s += `<text x="${c.sx(q[2]) + 8}" y="${c.sy(q[1]) - 8}" style="font-size:14px;fill:var(--s-ink-2)">BPR ${fmt(b, 1)}</text>`; });
    if (best) s += `<circle cx="${c.sx(best[2])}" cy="${c.sy(best[1])}" r="9" class="acc" stroke="var(--surface)" stroke-width="2"/>`;
    pic.innerHTML = svgC(w, h, s, `Cruise TSFC against dash specific thrust for bypass ratios 0.2 to 3. ${best ? 'Best feasible bypass ratio ' + fmt(best[0], 1) + '.' : 'No engine meets the dash.'}`);
    out.innerHTML = best ? `Most frugal engine that still meets the dash: bypass ratio <b>${fmt(best[0], 1)}</b>, cruise TSFC <b>${fmt(best[1], 1)}</b> mg/N s. Ask for more dash and the answer slides up the front to lower bypass, burning more in cruise. An adaptive engine is not stuck at one dot: it cruises near the lower left end and dashes near the upper right. Real studies add weight, drag and installation, and use a gradient optimiser (pyCycle with OpenMDAO) rather than a sweep.` : 'No fixed engine in this family meets that dash. Raise turbine temperature, or relax the requirement.';
  };
  bindSsl(el, S, { need: v => fmt(v) }, draw); draw(); onResize(el, draw);
};
