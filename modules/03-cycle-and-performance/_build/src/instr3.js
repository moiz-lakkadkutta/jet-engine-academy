/* ---------- 7.5 engine detective ---------- */
const PARTS = [['fan', 'Fan', 0], ['booster', 'Booster', 1], ['hpc', 'HP compressor', 2], ['hpt', 'HP turbine', 3], ['lpt', 'LP turbine', 4]];
const CASES = [
  { seed: 107, t: 'After a dusty season.', x: { 2: 2 }, a: ['hpc'], why: 'HP compressor, 2 points lost: dust and grime fouling the blades. EGT up, N2 up and T3 up together: the core has to work harder to squeeze the same air.' },
  { seed: 107, t: 'After a hard take-off.', x: { 3: 2 }, a: ['hpt'], why: 'HP turbine, 2 points lost (a tip rub). EGT up but N2 down, and T3 down: the turbine gives the core less push.' },
  { seed: 107, t: 'Routine trend report.', x: { 4: 1.5 }, a: ['lpt'], why: 'LP turbine, 1.5 points lost. Fuel flow up about 2% and p3 up: the core runs harder to keep the fan at the same N1.' },
  { seed: 109, t: 'Engine 1 seems to need less fuel than its twin.', x: { 0: 1.5 }, a: ['fan'], why: 'Fan, 1.5 points lost (leading-edge erosion: the walk-round photos would show dull leading edges). Fuel flow falls and EGT dips. Thrust is down too, though the cockpit N1 says all is well: N1 is a promise about the fan\'s speed, not its health.' },
  { seed: 107, t: 'High-time engine, hot climate.', x: { 5: 2 }, a: ['hpt'], why: 'HP turbine nozzle guide vanes eroded: throat 2% bigger. p3 down about 2.5%, N2 down, EGT nearly flat. The throat is part of the HP turbine.' },
  { seed: 107, t: 'Ordinary ageing, 8,000 cycles.', x: { 2: 1, 3: 1 }, a: ['hpc', 'hpt'], why: 'Both: HP compressor 1 point and HP turbine 1 point. EGT up about 20 K with almost no N2 change: two faults hide each other\'s speed signature.' },
  { t: 'Only one gauge moved overnight.', z: [15, 0, 0, 0, 0, 0, 0], a: ['sensor'], why: 'A sensor fault: EGT reads +15 K and nothing else moves. No real engine fault moves one measurement alone. Suspect the thermocouple harness.' },
  { seed: 107, t: 'Before and after a water wash.', wash: 1, x: { 2: 2.5 }, after: { 2: 1.0 }, why: 'The wash recovered about 1.5 points of HP compressor efficiency: EGT fell by about 15 K. Dust and salt stick to the compressor blades, which is why washing works at all.' },
  { seed: 109, t: 'Noisy data, two problems.', x: { 6: 1.5, 2: 1 }, ns: 1.5, a: ['lpt', 'hpc'], why: 'LP turbine capacity +1.5% with HP compressor −1 point. Hard: the noise is bigger here, and the two fingerprints overlap.' },
  { t: 'Free play: a random fault.', rnd: 1 }];
INSTR.detective = (el, op) => {
  op = op || {}; const H = DET.H(), lab = inLab(el), maxCase = op.upTo || 10;
  const D = MC.detective; let ci = op.start || 0, picked = null, est = false, S = { prior: 1.5, t25: false, p45: false, fl: false }, rnd = null;
  el.innerHTML = cardH(lab ? '' : 'Engine detective', lab ? '' : 'Each case is a short maintenance message. Read the fingerprints, then pick the module to borescope first.', `<div class="row dn"></div><div class="cf"></div><div class="won"></div>`);
  const caseX = c => { if (c.rnd) { if (!rnd) { const r = GPA.rng(Date.now() & 0xffff), x = {}; const i = Math.floor(r() * 5); x[i] = 1 + r() * 1.5; if (r() > 0.6) { const j = (i + 1 + Math.floor(r() * 4)) % 5; x[j] = 1 + r(); } rnd = { x, a: Object.keys(x).map(k => PARTS[+k][0]) }; } return rnd.x; } return c.x || {}; };
  const zOf = (c, x, seed, ns) => { const xv = [0, 1, 2, 3, 4, 5, 6].map(i => x[i] || 0); if (c.z) { const r = GPA.rng(seed), z = c.z.slice(); return z.map((v, m) => v + GPA.SIG[m] * GPA.gauss(r)); } return GPA.synth(H, xv, seed, ns); };
  const bar = (lab_, v, sc, unit, gh, sig) => { const f = clamp(v / sc, -1, 1), g = gh != null ? clamp(gh / sc, -1, 1) : null, nb = sig / sc; return `<div class="gauge"><span>${lab_}</span><div class="bar"><span class="nb" style="left:${50 - nb * 50}%;width:${nb * 100}%"></span><span class="z"></span><i style="${f >= 0 ? 'left:50%' : 'right:50%'};width:${Math.abs(f) * 50}%;background:${v > 0 ? 'var(--t-hot)' : 'var(--t-cold)'}"></i>${g != null ? `<span class="gh" style="${g >= 0 ? 'left:50%' : 'right:50%'};width:${Math.max(2, Math.abs(g) * 50)}%"></span>` : ''}</div><span class="v">${v >= 0 ? '+' : '−'}${fmt(Math.abs(v), unit === 'K' ? 0 : 1)} ${unit}</span></div>`; };
  const SC = [30, 4, 1.5, 12, 3, 8, 3];
  const draw = () => {
    const c = CASES[ci], seed = c.seed || (101 + ci * 17), x = caseX(c), z = zOf(c, x, seed, c.ns), ans = c.rnd ? rnd.a : c.a;
    el.querySelector('.dn').innerHTML = CASES.slice(0, maxCase).map((q, i) => `<button type="button" class="chip chs" data-i="${i}" aria-pressed="${i === ci}">${(D.solved || []).includes(i + 1) ? ico('tick') : ''}${i + 1}</button>`).join('') + (D.streak ? `<span class="cs" style="margin:0">streak ${D.streak}</span>` : '');
    $$('.dn .chip', el).forEach(b => b.addEventListener('click', () => { ci = +b.dataset.i; picked = null; rnd = null; draw(); }));
    let h = `<div class="note" style="margin:10px 0;font:400 15px/22px var(--f-ui)"><b>Case ${ci + 1}.</b> Aircraft: single-aisle twin, engine 2. ${c.t} Trend report, cruise, same N1 as when new.</div>`;
    if (c.wash) {
      const z2 = zOf(c, c.after, seed + 5);
      h += `<p class="cs">Before wash (solid) and after (outline):</p>` + MEAS.slice(0, 5).map((m, i) => bar(m[0], z[i], SC[i], m[1], z2[i], GPA.SIG[i])).join('');
      h += `<p class="q" style="font:600 16px/22px var(--f-ui);margin:12px 0 8px">How many points of component efficiency did the wash give back?</p><div class="opts h">${[['0.5', 0], ['1.5', 1], ['3', 0]].map(o => `<button type="button" class="opt" data-w="${o[1]}">about ${o[0]}</button>`).join('')}</div><p class="out rv" aria-live="polite"></p>`;
    } else {
      let ghost = null;
      if (picked && picked !== 'sensor') { const pi = PARTS.find(p => p[0] === picked)[2], row = H[pi]; const num = row.slice(0, 5).reduce((s, v, m) => s + v * z[m] / (GPA.SIG[m] * GPA.SIG[m]), 0), den = row.slice(0, 5).reduce((s, v, m) => s + v * v / (GPA.SIG[m] * GPA.SIG[m]), 0); const k = num / den; ghost = row.map(v => v * k); }
      h += MEAS.slice(0, 5).map((m, i) => bar(m[0], z[i], SC[i], m[1], ghost ? ghost[i] : null, GPA.SIG[i])).join('');
      if (picked) h += `<p class="cs" style="margin:6px 0 0">${ghost ? `Dashed outline: what a pure ${PARTS.find(p => p[0] === picked)[1]} fault of the best-fitting size would show.` : ''}</p>`;
      h += `<p class="q" style="font:600 16px/22px var(--f-ui);margin:12px 0 8px">Which module would you send the borescope to first?</p><div class="opts">${PARTS.map(p => `<button type="button" class="opt" data-p="${p[0]}">${p[1]}</button>`).join('')}<button type="button" class="opt" data-p="sensor">None: suspect a sensor</button></div><p class="out rv" aria-live="polite"></p>`;
      if (ci >= 2 && maxLvl() >= 4) h += `<button type="button" class="toggle es" aria-pressed="${est}" style="margin-top:8px"><span class="tg"></span>Ask the estimator</button><div class="est"></div>`;
    }
    el.querySelector('.cf').innerHTML = h;
    const rv = el.querySelector('.rv');
    $$('.opt[data-p]', el).forEach(b => { b.addEventListener('mouseenter', () => { const p = b.dataset.p; if (p !== 'sensor') { ST.hl = p; redrawStage(false); } }); b.addEventListener('click', () => {
      const p = b.dataset.p, ok = ans.includes(p); picked = p;
      if (ok) { D.solved = Array.from(new Set((D.solved || []).concat(ci + 1))); D.streak = (D.streak || 0) + 1; } else D.streak = 0; saveMC();
      draw(); const r2 = el.querySelector('.rv'); $$('.opt[data-p]', el).forEach(x => { x.disabled = true; if (x.dataset.p === p) { x.classList.add(ok ? 'ok' : 'no'); x.insertAdjacentHTML('afterbegin', ico(ok ? 'tick' : 'cross')); } else if (ans.includes(x.dataset.p)) x.classList.add('ok'); });
      const N2 = z[2]; let hint = '';
      if (!ok && p === 'hpt' && N2 > 0.15) hint = 'An HP turbine loss would have slowed N2. Yours sped up. ';
      if (!ok && p === 'hpc' && N2 < -0.1) hint = 'An HP compressor loss would have sped N2 up. Yours slowed. ';
      if (!ok && p === 'sensor') hint = 'Several readings moved together, so this is the engine, not a gauge. ';
      r2.innerHTML = `${ok ? '<b style="color:var(--t-ok)">Right.</b> ' : '<b style="color:var(--t-bad)">Not this time.</b> ' + hint}${c.rnd ? 'It was: ' + Object.keys(rnd.x).map(k => FAULTN[k] + ' ' + fmt(rnd.x[k], 1) + ' pt').join(' and ') + '.' : c.why} ${ci < maxCase - 1 ? `<button type="button" class="slnk nx">Next case ${ico('chev')}</button>` : ''}`;
      const nx = r2.querySelector('.nx'); nx && nx.addEventListener('click', () => { ci++; picked = null; rnd = null; draw(); });
      const tp = ans.find(a => a !== 'sensor'); ST.hl = tp || null; ST.pinsOverride = [3, 45, 4]; redrawStage(false);
      if (ci >= 4 && (D.solved || []).length >= 3) { markTry('c11'); won(el, 'You read fingerprints like a trend analyst. The estimator below does the same with arithmetic, and knows how sure it is.'); }
    }); });
    $$('.opt[data-w]', el).forEach(b => b.addEventListener('click', () => { const ok = b.dataset.w === '1'; $$('.opt[data-w]', el).forEach(x => { x.disabled = true; if (x.dataset.w === '1') x.classList.add('ok'); }); if (!ok) b.classList.add('no'); rv.innerHTML = (ok ? '<b style="color:var(--t-ok)">Right.</b> ' : '<b style="color:var(--t-bad)">Not quite.</b> ') + c.why; if (ok) { D.solved = Array.from(new Set((D.solved || []).concat(ci + 1))); saveMC(); } }));
    const es = el.querySelector('.es'); if (es) { es.addEventListener('click', () => { est = !est; draw(); }); if (est) estimator(z, x); }
  };
  const estimator = (z) => {
    const e = el.querySelector('.est'); const rows = [0, 1, 2, 3, 4].concat(S.t25 ? [5] : [], S.p45 ? [6] : []);
    let zz = z; if (S.fl) { const c = CASES[ci], x = caseX(c); zz = zOf(c, x, c.seed || (101 + ci * 17), (c.ns || 1) / Math.sqrt(20)); if (CASES[ci].z) zz = z; }
    const r = GPA.estimate(H, zz, { rows, prior: S.prior, flights: S.fl ? 20 : 1 }); if (!r) return;
    const w = cw(el), h = 230, c = CH(w, h, { x: [0, 7], y: [-1.5, 3.5], yt: [-1, 0, 1, 2, 3], l: 44, b: 54, yl: 'estimated loss (points or %)' });
    let s = c.frame() + `<line x1="${c.L}" y1="${c.sy(0)}" x2="${c.L + c.pw}" y2="${c.sy(0)}" class="ax"/>`;
    const bw = c.pw / 7 * 0.6; r.x.forEach((v, i) => { const x0 = c.sx(i + 0.5); s += `<rect x="${x0 - bw / 2}" y="${Math.min(c.sy(v), c.sy(0))}" width="${bw}" height="${Math.abs(c.sy(v) - c.sy(0))}" rx="2" fill="${v > 0 ? 'var(--t-hot)' : 'var(--t-cold)'}"/><line x1="${x0}" y1="${c.sy(v - r.sd[i])}" x2="${x0}" y2="${c.sy(v + r.sd[i])}" class="ink" stroke-width="1.5"/><line x1="${x0 - 6}" y1="${c.sy(v - r.sd[i])}" x2="${x0 + 6}" y2="${c.sy(v - r.sd[i])}" class="ink"/><line x1="${x0 - 6}" y1="${c.sy(v + r.sd[i])}" x2="${x0 + 6}" y2="${c.sy(v + r.sd[i])}" class="ink"/><text x="${x0}" y="${c.T + c.ph + 18}" text-anchor="middle" style="font-size:14px">${['Fan', 'Boost', 'HPC', 'HPT', 'LPT', 'HPT A', 'LPT A'][i]}</text>`; });
    e.innerHTML = `<p class="cs" style="margin:10px 0 4px">Start by believing every module is probably fine. Then move each belief just far enough to explain the measurements, trusting quiet sensors more than noisy ones.</p>` + svgC(w, h, s, 'Estimated health of seven modules with one-sigma whiskers.') + ssl('prior', 'Prior width', 0.3, 5, 0.1, S.prior) + `<div class="row"><button type="button" class="toggle t25" aria-pressed="${S.t25}"><span class="tg"></span>Add sensor: T25</button><button type="button" class="toggle p45" aria-pressed="${S.p45}"><span class="tg"></span>Add sensor: p45</button><button type="button" class="toggle fl" aria-pressed="${S.fl}"><span class="tg"></span>Use 20 flights</button></div><p class="cs">${S.prior > 3 ? '5 measurements cannot pin down 7 unknowns: the problem is underdetermined, so a wide prior smears the answer across modules.' : 'Whiskers are one standard deviation: how sure the estimator is.'}</p>`;
    bindSsl(e, S, { prior: v => fmt(v, 1) }, () => { clearTimeout(estimator.t); estimator.t = setTimeout(() => estimator(z), 30); });
    [['t25', '.t25'], ['p45', '.p45'], ['fl', '.fl']].forEach(q => e.querySelector(q[1]).addEventListener('click', () => { S[q[0]] = !S[q[0]]; estimator(z); }));
  };
  draw(); onResize(el, draw);
};
TRIES.detective = INSTR.detective;

/* ---------- third stream lever (c13 engine) ---------- */
INSTR.third = (el) => {
  const S = { t: 0 };
  el.innerHTML = cardH('The third stream', 'Same core: same pressure ratio, turbine temperature and core flow. Opening the third stream changes the bypass ratio and fan pressure ratio the cycle sees. An approximation, flagged as such.', `${ssl('t', 'Third stream', 0, 100, 1, 0)}<div class="kv tk"></div><p class="out"></p>`);
  const base = presetInp('f135'), mc = base.W / (1 + base.BPR);
  const calc = t => { const bpr = lerp(0.57, 1.1, t), i = Object.assign({}, base, { BPR: bpr, W: mc * (1 + bpr), fprAuto: true, LPR: null, F135: true }); let d = CYC.designAuto(Object.assign({}, i, { LPR: null })); if (d.autoFPR) { const q = Object.assign({}, i, { FPR: Math.min(4.7, d.autoFPR), LPR: Math.min(4.7, d.autoFPR), fprAuto: false }); d = CYC.design(q); } return d; };
  const draw = () => {
    const t = S.t / 100, d = calc(t), d0 = calc(0); ST.third = t; if (ST.preset !== 'f135') loadPreset('f135');
    setDesign({ BPR: d.BPR, FPR: d.FPR }); ST.fprAuto = false;
    el.querySelector('.tk').innerHTML = `<div><div class="v">${fmt(d.BPR, 2)}</div><div class="l">effective bypass ratio</div></div><div><div class="v">${fmt(d.FPR, 2)}</div><div class="l">fan pressure ratio</div></div><div><div class="v">${fmt(d.sp)}</div><div class="l">specific thrust, N s/kg</div></div><div><div class="v ${d.tsfc < d0.tsfc ? 'okc' : ''}">${fmt(d.tsfc, 1)}</div><div class="l">TSFC, mg/N s</div></div>`;
    el.querySelector('.out').innerHTML = t < 0.2 ? 'Closed: a fighter engine. High specific thrust for the dash.' : t > 0.8 ? `Open: TSFC ${fmt((1 - d.tsfc / d0.tsfc) * 100)}% lower, for cruise and loiter. The third stream wraps the hot parts and is also a heat sink for the aircraft's electronics.` : 'In between: the engine is choosing its own bypass ratio.';
  };
  bindSsl(el, S, { t: v => v < 5 ? 'closed' : v > 95 ? 'open' : fmt(v) + '%' }, draw); draw();
};

/* ================= TRIES ================= */
TRIES.twoways = (el) => {
  const S = { m: 60, v: 600 }, V0 = 237; let found = { a: null, b: null }, choked = false;
  el.innerHTML = cardH('Hit 26 kN two ways', 'One jet, flying at 237 m/s. Find a small fast jet and a big slow jet that both give 26 kN.', `<div class="pic"></div>${ssl('m', 'Mass flow', 10, 400, 1, S.m)}${ssl('v', 'Jet speed', 240, 1200, 5, S.v)}${maxLvl() >= 3 ? '<button type="button" class="toggle ch" aria-pressed="false"><span class="tg"></span>Choked nozzle (convergent)</button>' : ''}<p class="out"></p><div class="won"></div>`);
  const thrust = () => { if (!choked) return { F: S.m * (S.v - V0), pt: 0, Vj: S.v }; const T0 = 218.8, p0 = 23842, Tt = 800, cp = 1148, g = 1.333; const ts = 1 - S.v * S.v / (2 * cp * Tt); if (ts <= 0.05) return { F: NaN }; const pt = p0 / Math.pow(ts, g / (g - 1)); const n = CYC.nozzle(pt, Tt, p0, cp, g, false); const A = S.m / (n.rho * n.V); return { F: S.m * (n.V - V0) + (n.ps - p0) * A, pt: (n.ps - p0) * A, Vj: n.V }; };
  const draw = () => {
    const r = thrust(), F = r.F, w = cw(el), h = 180, c = CH(w, h, { x: [0, 60], y: [0, 1], xt: [0, 26, 50], yt: [], l: 20, xl: 'thrust (kN)' });
    let s = c.frame() + `<line x1="${c.sx(26)}" y1="${c.T}" x2="${c.sx(26)}" y2="${c.T + c.ph}" stroke="var(--t-ok)" stroke-width="2" stroke-dasharray="5 4"/><text x="${c.sx(26) + 6}" y="${c.T + 14}">target 26 kN</text><rect x="${c.L}" y="${c.T + c.ph * 0.35}" width="${Math.max(0, c.sx(clamp(F / 1e3, 0, 60)) - c.L)}" height="${c.ph * 0.3}" rx="4" fill="var(--accent)"/>`;
    if (choked && r.pt > 0) s += `<rect x="${c.sx(clamp((F - r.pt) / 1e3, 0, 60))}" y="${c.T + c.ph * 0.35}" width="${c.sx(clamp(F / 1e3, 0, 60)) - c.sx(clamp((F - r.pt) / 1e3, 0, 60))}" height="${c.ph * 0.3}" fill="url(#ph)"/><defs><pattern id="ph" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="var(--surface)" stroke-width="2"/></pattern></defs>`;
    el.querySelector('.pic').innerHTML = svgC(w, h, s, `Thrust ${fmt(F / 1e3, 1)} kilonewtons.`);
    const ke = 0.5 * S.m * (r.Vj * r.Vj - V0 * V0) / 1e6, near = Math.abs(F - 26000) < 600;
    if (near && S.m < 80) found.a = [S.m, r.Vj, ke]; if (near && S.m > 220) found.b = [S.m, r.Vj, ke];
    el.querySelector('.out').innerHTML = `F = ṁ (V<sub>j</sub> − V<sub>0</sub>)${choked ? ' + (p<sub>e</sub> − p<sub>0</sub>) A<sub>e</sub>' : ''} = <b>${fmt(F / 1e3, 1)} kN</b>${choked ? `. The jet leaves at ${fmt(r.Vj)} m/s (sonic) and the pressure term adds ${fmt(r.pt / 1e3, 1)} kN (hatched)` : ''}. ${near ? (S.m < 80 ? '<b>Small fast jet: found.</b>' : S.m > 220 ? '<b>Big slow jet: found.</b>' : 'On target. Now find one more extreme.') : ''} ${found.a ? '✓ small' : ''} ${found.b ? '✓ big' : ''}`;
    if (found.a && found.b) { markTry('c1'); won(el, `Same 26 kN. Small fast jet: ${fmt(found.a[0])} kg/s at ${fmt(found.a[1])} m/s, jet power gained <b>${fmt(found.a[2], 1)} MW</b>. Big slow jet: ${fmt(found.b[0])} kg/s at ${fmt(found.b[1])} m/s, <b>${fmt(found.b[2], 1)} MW</b>. Remember this. Lesson 3 is about nothing else.`); }
  };
  bindSsl(el, S, { m: v => fmt(v) + ' kg/s', v: v => fmt(v) + ' m/s' }, draw);
  const cb = el.querySelector('.ch'); cb && cb.addEventListener('click', e => { choked = !choked; e.currentTarget.setAttribute('aria-pressed', choked); draw(); });
  draw(); onResize(el, draw);
};
TRIES.ts60 = (el) => { if (ST.mode !== 'design') setMode('design'); INSTR.ts(el, { ideal: true, task: 'ts60' }); };
TRIES.carpetTask = (el) => { if (ST.mode !== 'design') setMode('design'); INSTR.carpet(el, { task: 'c4' }); };
TRIES.mission = (el) => { INSTR.mission(el, { task: 1 }); const d = D_.createElement('div'); d.className = 'blk'; el.after(d); INSTR.sizing(d); };

TRIES.lessfuel = (el) => {
  const base = CYC.preset('cfm'); const S = { BPR: 1 }; let nac = false, g1 = false;
  const pts = []; for (let b = 1; b <= 15.01; b += 0.5) { const d = CYC.designAuto(Object.assign({}, base, { BPR: b, fprAuto: true })); if (!d.bad) pts.push({ b, wake: d.wakeKE / (d.wakeKE + d.thrustP), share: d.wakeKE, tsfc: d.tsfc, D: 0.894 * d.Dfan * Math.sqrt(26000 / d.F), d }); }
  const at = b => pts.reduce((m, q) => Math.abs(q.b - b) < Math.abs(m.b - b) ? q : m, pts[0]);
  const inst = q => { const D = q.D, drag = 10.7e3 * 0.0045 * Math.PI * D * 1.5 * D; return q.tsfc * (1 + drag / 26000); };
  el.innerHTML = cardH('Same thrust, less fuel', 'Thrust is locked at 26 kN: the model resizes the air flow. Drag bypass ratio. Goal: get the wake\'s share of the wasted-or-used jet energy under 10%.', `<div class="pic"></div>${ssl('BPR', 'Bypass ratio (fan pressure ratio on Auto)', 1, 15, 0.5, S.BPR)}${maxLvl() >= 3 ? '<button type="button" class="toggle nc" aria-pressed="false"><span class="tg"></span>Count nacelle drag (installed TSFC)</button>' : ''}<div class="kv lk"></div><p class="out"></p><div class="won"></div>`);
  const draw = () => {
    const q = at(S.BPR), w = cw(el), h = 240, c = CH(w, h, { x: [1, 15], y: [0, 0.6], xt: [1, 3, 5, 7, 9, 11, 13, 15], yt: [0, 0.1, 0.2, 0.3, 0.4, 0.5], yf: v => fmt(v * 100) + '%', xl: 'bypass ratio', yl: 'wake share of jet energy' });
    let s = c.frame() + `<line x1="${c.L}" y1="${c.sy(0.1)}" x2="${c.L + c.pw}" y2="${c.sy(0.1)}" stroke="var(--t-ok)" stroke-dasharray="5 4"/><text x="${c.L + c.pw - 4}" y="${c.sy(0.1) - 6}" text-anchor="end">goal 10%</text>`;
    s += `<path d="${pD(pts.map(p => [c.sx(p.b), c.sy(p.wake)]))}" fill="none" stroke="var(--t-cold)" stroke-width="2.5"/>`;
    const Dm = Math.max(...pts.map(p => p.D)); s += `<path d="${pD(pts.map(p => [c.sx(p.b), c.sy(p.D / Dm * 0.58)]))}" fill="none" stroke="var(--s-ink-3)" stroke-width="2" stroke-dasharray="6 4"/><text x="${c.sx(15)}" y="${Math.max(c.sy(at(15).D / Dm * 0.58) + 22, c.T + 38)}" text-anchor="end">fan diameter</text>`;
    if (nac) { const it = pts.map(inst), mn = Math.min(...it), mx = Math.max(...it); s += `<path d="${pD(pts.map((p, i) => [c.sx(p.b), c.sy(0.05 + (it[i] - mn) / (mx - mn) * 0.4)]))}" fill="none" stroke="var(--t-hot)" stroke-width="2"/><text x="${c.sx(2)}" y="${c.sy(0.47)}" style="fill:var(--t-hot)">installed TSFC (shape)</text>`; }
    s += `<circle cx="${c.sx(q.b)}" cy="${c.sy(q.wake)}" r="8" class="acc"/>`;
    el.querySelector('.pic').innerHTML = svgC(w, h, s, `At bypass ratio ${fmt(q.b, 1)} the wake share is ${pct(q.wake)}.`);
    el.querySelector('.lk').innerHTML = `<div><div class="v">${pct(q.wake)}</div><div class="l">wake share</div></div><div><div class="v">${fmt(q.tsfc, 2)}</div><div class="l">TSFC, mg/N s</div></div><div><div class="v">${fmt(q.D, 2)} m</div><div class="l">fan diameter for 26 kN</div></div>${nac ? `<div><div class="v">${fmt(inst(q), 2)}</div><div class="l">installed TSFC</div></div>` : ''}`;
    if (q.wake < 0.1 && !g1) { g1 = true; markTry('c3'); won(el, 'Under 10%. Now try to get it to zero.'); }
    el.querySelector('.out').innerHTML = q.wake < 0.1 ? 'To reach zero the jet would have to leave at flight speed: infinite air, an infinite fan. This is why engines got so big, and why they cannot grow for ever: drag and weight of the nacelle, ground clearance.' : 'A slower jet wastes less. Keep pushing bypass ratio up.';
  };
  bindSsl(el, S, { BPR: v => fmt(v, 1) }, draw);
  const nb = el.querySelector('.nc'); nb && nb.addEventListener('click', e => { nac = !nac; e.currentTarget.setAttribute('aria-pressed', nac); draw(); });
  draw(); onResize(el, draw);
};

TRIES.rankLoss = (el) => {
  const base = CYC.preset('cfm'), b0 = CYC.design(base).tsfc;
  const L = [['Fan', 'ep_f'], ['Booster', 'ep_b'], ['HP compressor', 'ep_c'], ['HP turbine', 'ep_ht'], ['LP turbine', 'ep_lt']].map(q => { const i = Object.assign({}, base); i[q[1]] -= 0.01; return { n: q[0], d: (CYC.design(i).tsfc / b0 - 1) * 100 }; });
  let order = L.map((q, i) => i).sort(() => 0.5 - ((L.length * 7) % 3) / 3), rev = false;
  order = [2, 0, 4, 1, 3];
  el.innerHTML = cardH('Where does a point of efficiency matter most?', 'Take one point of polytropic efficiency off one module at a time. First rank them: which costs the most fuel at fixed thrust? Use the arrows.', `<div class="dragorder"></div><div class="row" style="margin-top:10px"><button type="button" class="btn-p rv">Reveal</button></div><div class="pic"></div><p class="out"></p><div class="won"></div>`);
  const draw = () => {
    el.querySelector('.dragorder').innerHTML = order.map((k, p) => `<div class="it"><span class="pos">${p + 1}</span><span class="nm">${L[k].n}</span>${rev ? `<span class="mono" style="font-size:14px">+${fmt(L[k].d, 2)}%</span>` : ''}<button type="button" aria-label="Move ${L[k].n} up" data-k="${p}" data-d="-1">${ico('chevU')}</button><button type="button" aria-label="Move ${L[k].n} down" data-k="${p}" data-d="1">${ico('chevD')}</button></div>`).join('');
    $$('.dragorder button', el).forEach(b => b.addEventListener('click', () => { const p = +b.dataset.k, q = p + +b.dataset.d; if (q < 0 || q >= order.length) return; [order[p], order[q]] = [order[q], order[p]]; draw(); const nb = el.querySelector(`.dragorder button[data-k="${q}"][data-d="${b.dataset.d}"]`); nb && nb.focus(); }));
    if (!rev) return;
    const w = cw(el), h = 200, mx = Math.max(...L.map(q => q.d)), c = CH(w, h, { x: [0, mx * 1.15], y: [0, 5], xt: [0, 0.25, 0.5, 0.75, 1].filter(v => v <= mx * 1.15), xf: v => fmt(v, 2) + '%', l: 120, xl: 'TSFC penalty per point' });
    let s = c.frame(); const srt = L.map((q, i) => i).sort((a, b) => L[b].d - L[a].d);
    srt.forEach((k, i) => { const y = c.T + (i + 0.2) * c.ph / 5; s += `<text x="${c.L - 8}" y="${y + 18}" text-anchor="end">${L[k].n}</text><rect x="${c.L}" y="${y + 4}" width="${c.sx(L[k].d) - c.L}" height="${c.ph / 5 * 0.6}" rx="3" fill="var(--accent)"/>`; });
    el.querySelector('.pic').innerHTML = svgC(w, h, s, 'TSFC penalty for one point of efficiency in each module.');
    const right = order.every((k, p) => k === srt[p]);
    el.querySelector('.out').innerHTML = (right ? '<b style="color:var(--t-ok)">Your ranking was right.</b> ' : `<b>The true order:</b> ${srt.map(k => L[k].n).join(', ')}. `) + 'Modules that handle all the air, or do the most work, cost the most per point. Designers keep a table like this, the exchange rates, on the wall.';
    markTry('c5'); if (right) won(el, 'Ranked first time.');
  };
  el.querySelector('.rv').addEventListener('click', () => { rev = true; draw(); });
  draw();
};

TRIES.beatLeap = (el) => {
  if (ST.mode !== 'design') setMode('design'); ST.fprAuto = true; recompute(true);
  el.innerHTML = cardH('Beat the LEAP', 'Use the sliders (they move the stage engine). Constraints: T3 at most 1,000 K at a hot-day take-off, fan diameter at most 2.1 m (sized for the CFM56-like cruise thrust), turbine temperature at most 1,750 K at cruise. Goal: TSFC under 16.0 with specific thrust at least 115.', `<div class="dk">${['BPR', 'OPR', 'T4'].map(k => sliderHTML(k, { sfx: '-bl' })).join('')}</div><div class="kv bk"></div><div class="card rev" style="margin-top:12px;background:var(--tile);border:0"></div><div class="won"></div>`);
  ['BPR', 'OPR', 'T4'].forEach(k => bindSlider(el, k, '-bl'));
  let key = '', toT3 = null;
  const paint = () => {
    const d = ST.d; if (!d || (d.bad && d.bad !== 'brake')) { el.querySelector('.rev').innerHTML = '<p class="ct">Design review</p><p class="cs">No valid cycle. Move a slider back.</p>'; return; }
    const k2 = [ST.inp.BPR, ST.inp.OPR, ST.inp.T4].join('|'); if (k2 !== key) { key = k2; const q = CYC.offDesign(d, 0, 0, CYC.T4lim(d, 'to'), { dT: 15 }); toT3 = q.bad ? null : q.T3; }
    const D = 0.894 * d.Dfan * Math.sqrt(26000 / d.F), c1 = toT3 != null && toT3 <= 1000, c2 = D <= 2.1, c3 = ST.inp.T4 <= 1750, g1 = d.tsfc < 16.0, g2 = d.sp >= 115;
    const cell = (v, l, ok) => `<div><div class="v ${ok ? 'okc' : 'badc'}">${v}</div><div class="l">${ok ? '✓' : '✗'} ${l}</div></div>`;
    el.querySelector('.bk').innerHTML = cell(fmt(d.tsfc, 2), 'TSFC under 16.0', g1) + cell(fmt(d.sp), 'specific thrust ≥ 115', g2) + cell(toT3 ? fmt(toT3) + ' K' : '–', 'T3 hot take-off ≤ 1,000 K', c1) + cell(fmt(D, 2) + ' m', 'fan ≤ 2.1 m', c2) + cell(fmt(ST.inp.T4) + ' K', 'TET ≤ 1,750 K', c3);
    const adv = !g2 ? 'Specific thrust too low: the fan is too big for its pressure ratio. Ease bypass ratio back.' : !c2 ? 'The fan no longer fits under the wing. Get the saving from the core instead: pressure ratio and temperature.' : !c1 ? 'The back of the compressor is too hot on a hot day. Lower pressure ratio a little.' : !c3 ? 'Too hot for the turbine at cruise. Cooling air would eat the gain.' : !g1 ? 'Close. Raise temperature and bypass ratio together: hotter is only better if the fan spends the energy gently.' : 'All walls respected and the LEAP beaten.';
    el.querySelector('.rev').innerHTML = `<p class="ct">Design review</p><p style="margin:0;font:400 15px/22px var(--f-ui)">Fan diameter ${fmt(D, 2)} m, LP turbine about ${ST.prof ? ST.prof.nLT : '–'} stages, cooling air ${pct(ST.inp.cool)}. ${adv}</p>`;
    if (g1 && g2 && c1 && c2 && c3) { markTry('c6'); won(el, `Beaten: TSFC ${fmt(d.tsfc, 2)} with every wall respected. A real programme would now spend five years proving the parts can survive it.`); }
  };
  bus.on('engine', () => el.isConnected && paint()); paint();
};

TRIES.rosetta = (el) => {
  const R = [['ambient(), ram()', 'pyc.FlightConditions, pyc.Inlet', 'Ambient, Inlet'], ['compressor(fan)', 'pyc.Compressor (fan)', 'Fan / Compressor'], ['split by BPR', 'pyc.Splitter', 'Splitter'], ['compressor(HPC)', 'pyc.Compressor (hpc)', 'Compressor'], ['burner()', 'pyc.Combustor', 'Burner / Combustor'], ['turbine_from_work(HPT)', 'pyc.Turbine (hpt)', 'Turbine'], ['turbine_from_work(LPT)', 'pyc.Turbine (lpt)', 'Turbine'], ['nozzle()', 'pyc.Nozzle', 'Nozzle'], ['work balance', 'pyc.Shaft + balance', 'Shaft']];
  const G = [['Burner', 'pyc.Combustor'], ['HP turbine', 'pyc.Turbine'], ['Bypass split', 'pyc.Splitter'], ['Spool', 'pyc.Shaft']];
  let sel = null; const done = {};
  el.innerHTML = cardH('The Rosetta table', 'The same blocks in three languages: your Python from exercise 1, pyCycle, and GasTurb or NPSS.', `<div class="tablew"><table class="tbl"><thead><tr><th>Your Python</th><th>pyCycle element</th><th>GasTurb / NPSS</th></tr></thead><tbody>${R.map(r => `<tr><td class="mono" style="font-size:14px">${r[0]}</td><td class="mono" style="font-size:14px">${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table></div><p class="ct" style="margin-top:14px">Match them</p><p class="cs">Tap a block, then its pyCycle class.</p><div class="row ga">${G.map((g, i) => `<button type="button" class="chip" data-i="${i}">${g[0]}</button>`).join('')}</div><div class="row gb" style="margin-top:8px">${G.map(g => g[1]).sort().map(c => `<button type="button" class="btn-os mono" data-c="${c}" style="font-size:14px">${c}</button>`).join('')}</div><p class="out" aria-live="polite"></p><div class="won"></div>`);
  $$('.ga .chip', el).forEach(b => b.addEventListener('click', () => { sel = +b.dataset.i; $$('.ga .chip', el).forEach(x => x.setAttribute('aria-pressed', x === b)); }));
  $$('.gb button', el).forEach(b => b.addEventListener('click', () => { const o = el.querySelector('.out'); if (sel == null) { o.textContent = 'First tap a block.'; return; } if (G[sel][1] === b.dataset.c) { done[sel] = 1; const ch = el.querySelector(`.ga .chip[data-i="${sel}"]`); ch.innerHTML = ico('tick') + G[sel][0] + ' → ' + b.dataset.c; o.innerHTML = '<b style="color:var(--t-ok)">Yes.</b>'; sel = null; if (Object.keys(done).length === G.length) { markTry('c12'); won(el, 'All four matched. Exercise 2 builds exactly this chain.'); } } else o.innerHTML = `<b style="color:var(--t-bad)">Not that one.</b> ${b.dataset.c} is a different element.`; }));
  const t = D_.createElement('div'); t.className = 'blk'; t.innerHTML = cardH('The tools, honestly', '', `<ul class="refs"><li><b>GasTurb</b>: commercial, the fastest way to a credible cycle, superb map handling.</li><li><b>NPSS</b>: the industry standard in the US, object-oriented, licensed through SwRI's consortium.</li><li><b>pyCycle on OpenMDAO</b>: open source, from NASA, built for optimisation with analytic derivatives.</li><li>Also: PROOSIS (Europe), GSP (NLR), TURBOMATCH (Cranfield), and T-MATS (NASA, for control studies in Simulink).</li></ul>`); el.after(t);
};

TRIES.hothigh = (el) => {
  const d = CYC.design(CYC.preset('cfm')), need = 115e3;
  const Tof = (h, oat) => { const isaT = 15 - 0.0065 * h; return oat - isaT; };
  const F = (h, oat) => { const dT = Tof(h, oat), T4 = CYC.rate(d, 0.2, h, dT, 'to'); return CYC.offDesign(d, 0.2, h, T4, { dT }).F; };
  const Fa = F(1600, 32), Fe = F(1600, 18), Fs = F(0, 15);
  el.innerHTML = cardH('Plan a take-off from a hot, high airport', 'Runway at 1,600 m (Denver-like, about), 32 °C. Full payload needs about 115 kN per engine.', `<div class="kv hk"><div><div class="v">${fmt(Fs / 1e3, 1)} kN</div><div class="l">sea level, 15 °C</div></div><div><div class="v badc">${fmt(Fa / 1e3, 1)} kN</div><div class="l">here, now, per engine</div></div></div><p class="q" style="font:600 16px/22px var(--f-ui);margin:12px 0 8px">You are short. What do you do?</p><div class="opts">${[['pay', 'Reduce payload'], ['eve', 'Wait for the evening (18 °C)'], ['rwy', 'Use the longer runway']].map(o => `<button type="button" class="opt" data-o="${o[0]}">${o[1]}</button>`).join('')}</div><p class="out" aria-live="polite"></p>${maxLvl() >= 4 ? `<div style="margin-top:12px">${ssl('flex', 'Assumed temperature (light aircraft, 10 °C day at sea level)', 10, 50, 1, 10)}</div><p class="out fx"></p>` : ''}<div class="won"></div>`);
  const out = el.querySelector('.out'); const said = {};
  $$('.opt', el).forEach(b => b.addEventListener('click', () => {
    const o = b.dataset.o; said[o] = 1; b.classList.add('ok');
    if (o === 'pay') { const m = 78000 * Fa / need; out.innerHTML = `Thrust needed scales with mass: you can take off at about <b>${fmt(m)} kg</b>, so leave about <b>${fmt(78000 - m)} kg</b> behind, roughly ${fmt((78000 - m) / 100)} passengers with bags.`; }
    if (o === 'eve') out.innerHTML = `At 18 °C each engine gives about <b>${fmt(Fe / 1e3, 1)} kN</b>${Fe >= need ? ': enough. Airlines really do schedule hot-and-high departures for the cool of the evening.' : `: still short by ${fmt((need - Fe) / 1e3, 1)} kN, so combine it with a lighter load.`}`;
    if (o === 'rwy') { const tw = 2 * Fa / (78000 * 9.81); out.innerHTML = `A longer runway lets you accelerate for longer with less thrust: the requirement drops from a thrust-to-weight of 0.30 to about 0.27, about 103 kN each. You have ${fmt(Fa / 1e3, 1)} kN: ${Fa >= 103e3 ? 'enough.' : 'still short.'} (T/W now ${fmt(tw, 3)}.)`; }
    if (Object.keys(said).length >= 2) { markTry('c8'); won(el, 'Hot and high costs thrust twice: thinner air and the flat-rating corner passed. Payload, timing and runway are the three ways out.'); }
  }));
  const fx = el.querySelector('.fx'); if (fx) { const S = { flex: 10 }; const red = CYC.egtRed(d); const egtAt = t => { const T4 = CYC.rate(d, 0, 0, t - 15, 'to'); return CYC.offDesign(d, 0, 0, T4, { dT: t - 15 }).T45; }; const e0 = egtAt(10); const upd = () => { const Ff = F(0, S.flex), eReal = (() => { const T4 = CYC.bis(t => CYC.offDesign(d, 0, 0, t, { dT: -5 }).F - Ff, 1000, 2000, 24); return CYC.offDesign(d, 0, 0, T4, { dT: -5 }).T45; })(); fx.innerHTML = `Telling the engine it is ${S.flex} °C gives <b>${fmt(Ff / 1e3, 1)} kN</b> (enough for a light aircraft above about ${fmt(Ff / 1e3 * 0.95)} kN needed) and runs it about <b>${fmt(e0 - eReal)} K</b> cooler than a full-rated take-off. That is turbine life saved.`; }; el.querySelector('.ssl[data-k=flex]') && bindSsl(el.querySelector('.ssl[data-k=flex]').parentNode, S, { flex: v => fmt(v) + ' °C' }, () => { clearTimeout(upd.t); upd.t = setTimeout(upd, 80); }); upd(); }
};

TRIES.dice = (el) => {
  const base = presetInp('cfm'); const S = { BPR: 8, T4: 1600 }; const Freq = 1.0; let res = null;
  el.innerHTML = cardH('Roll the dice: build 200 engines', 'Pick a design. Each engine you build has slightly different efficiencies, cooling flow and achievable turbine temperature. Requirement: at least the thrust of the design you chose minus 2%.', `${ssl('BPR', 'Bypass ratio', 4, 14, 0.1, S.BPR)}${ssl('T4', 'Design turbine temperature', 1400, 1750, 5, S.T4)}<div class="row"><button type="button" class="btn-os opt1">Offer me the deterministic optimum</button><button type="button" class="btn-p go">${ico('dice')}Build 200 engines</button></div><div class="pic"></div><p class="out" aria-live="polite"></p><div class="won"></div>`);
  /* thrust requirement fixed at the deterministic optimum's thrust; size (core flow) fixed */
  const req = (() => { const d = CYC.designAuto(Object.assign({}, base, { BPR: 10, T4: 1600, fprAuto: true })); return d.F; })();
  const build = () => {
    const r = GPA.rng(4242), d0 = CYC.designAuto(Object.assign({}, base, S, { fprAuto: true })); if (d0.bad) return null;
    const out = []; for (let k = 0; k < 200; k++) { const g = () => GPA.gauss(r); const i = Object.assign({}, base, { BPR: S.BPR, FPR: d0.FPR, T4: Math.min(S.T4 + 15 * g(), S.T4 + 0), cool: base.cool + 0.01 * g(), ep_f: base.ep_f + 0.005 * g(), ep_c: base.ep_c + 0.005 * g(), ep_ht: base.ep_ht + 0.005 * g(), ep_lt: base.ep_lt + 0.005 * g(), W: d0.W }); const d = CYC.design(i); if (!d.bad) out.push([d.tsfc, d.F]); }
    return { d0, out, miss: out.filter(q => q[1] < req * 0.98).length / out.length, avg: out.reduce((s, q) => s + q[0], 0) / out.length };
  };
  const draw = () => {
    if (!res) { el.querySelector('.pic').innerHTML = ''; return; }
    const w = cw(el), h = 220, ts = res.out.map(q => q[0]), lo = Math.floor(Math.min(...ts) * 10) / 10, hi = Math.ceil(Math.max(...ts) * 10) / 10 + 0.1, nb = 20, bins = new Array(nb).fill(0), mbins = new Array(nb).fill(0);
    res.out.forEach(q => { const i = clamp(Math.floor((q[0] - lo) / (hi - lo) * nb), 0, nb - 1); bins[i]++; if (q[1] < req * 0.98) mbins[i]++; });
    const c = CH(w, h, { x: [lo, hi], y: [0, Math.max(...bins) * 1.15], xt: [lo, (lo + hi) / 2, hi], xf: v => fmt(v, 2), yt: [], l: 20, xl: 'TSFC of each engine built (mg/N s)' });
    let s = c.frame(); const bw = c.pw / nb;
    bins.forEach((n, i) => { const x = c.L + i * bw; s += `<rect x="${x + 1}" y="${c.sy(n)}" width="${bw - 2}" height="${c.sy(0) - c.sy(n)}" fill="var(--s-ink-3)"/><rect x="${x + 1}" y="${c.sy(mbins[i])}" width="${bw - 2}" height="${c.sy(0) - c.sy(mbins[i])}" fill="var(--t-bad)"/>`; });
    el.querySelector('.pic').innerHTML = svgC(w, h, s, `Histogram of TSFC for 200 engines; ${pct(res.miss)} miss the thrust requirement.`);
    el.querySelector('.out').innerHTML = `Average TSFC <b>${fmt(res.avg, 2)}</b>. <b style="color:var(--t-bad)">${pct(res.miss)}</b> of your engines miss the thrust requirement (red). ${res.miss < 0.05 ? '' : 'Task: find a design where fewer than 5% miss, at the lowest average fuel.'}`;
    if (res.miss < 0.05) { markTry('c13'); won(el, 'Fewer than 5% miss. The robust optimum sits back from the constraint walls. A real programme pays for this margin in fuel on every flight, or pays for a redesign. That is the trade.'); }
  };
  bindSsl(el, S, { BPR: v => fmt(v, 1), T4: v => fmt(v) + ' K' }, () => { res = null; draw(); });
  el.querySelector('.opt1').addEventListener('click', () => { S.BPR = 10; S.T4 = 1600; repaintSsl(el); res = null; draw(); });
  el.querySelector('.go').addEventListener('click', () => { res = build(); draw(); });
};
