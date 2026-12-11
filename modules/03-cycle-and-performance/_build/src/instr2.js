/* ---------- 7.3 compressor map lab ---------- */
function contours(g, levels) { /* marching squares on the (n, x) grid; returns {level: [[p,q],...]} */
  const out = {};
  levels.forEach(L => {
    const segs = [];
    for (let j = 0; j < g.length - 1; j++) for (let i = 0; i < g[0].length - 1; i++) {
      const c = [g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]], v = c.map(q => q[2] - L), pts = [];
      for (let k = 0; k < 4; k++) { const a = c[k], b = c[(k + 1) % 4], va = v[k], vb = v[(k + 1) % 4]; if ((va > 0) !== (vb > 0)) { const t = va / (va - vb); pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }
      if (pts.length >= 2) segs.push([pts[0], pts[1]]); if (pts.length === 4) segs.push([pts[2], pts[3]]);
    }
    out[L] = segs;
  });
  return out;
}
INSTR.mapLab = (el, op) => {
  op = op || {};
  const lab = inLab(el), full = op.full || lab, lv = maxLvl();
  const S = { thr: op.thr != null ? op.thr : 100, dT: 0, wear: 0, b: 0, fixed: false, limiter: false, cold: false, hold: false, kt: 0, tr: null, ti: 0, playing: false, surgedOnce: false, best: null, unlock: op.mission ? 1 : 9, pred: null };
  const H = () => ({ wear: S.wear / 100, b: S.b / 100, fixed: S.fixed, kt: 1 + S.kt / 100 });
  const ctl = [];
  if (op.steadyOnly) ctl.push(ssl('thr', 'Throttle', 0, 100, 1, S.thr));
  else {
    ctl.push(ssl('thr', 'Throttle (steady)', 0, 100, 1, S.thr));
    if (full) ctl.push(ssl('dT', 'Hot day: outside air vs ISA', -30, 35, 1, S.dT), ssl('wear', 'Deterioration', 0, 100, 5, S.wear));
    ctl.push(`<div class="bleedw">${ssl('b', 'Handling bleed', 0, 15, 1, S.b)}</div>`);
  }
  if (op.kt) ctl.push(`<div class="ktw" hidden>${ssl('kt', 'Turbine throat area change', -5, 5, 0.5, S.kt)}</div>`);
  el.innerHTML = cardH(lab ? '' : (op.steadyOnly ? 'The core compressor map' : 'Compressor map lab'), lab ? '' : 'We look at the core alone. The fan and LP turbine do the same dance on their own map.',
    `${op.steadyOnly ? '' : `<div class="row mb"><button type="button" class="btn-p slam">${ico('flame')}Slam acceleration</button><button type="button" class="btn-os dec">Slam deceleration</button>${lv >= 4 && full ? '<button type="button" class="btn-os res">Hot re-slam</button>' : ''}<button type="button" class="toggle lim" aria-pressed="false"><span class="tg"></span>Fuel limiter</button></div>
    <div class="row mb2">${seg([['s', 'Stators scheduled'], ['f', 'Stators fixed']], 's', 'vsv')}${full ? '<button type="button" class="toggle hold" aria-pressed="false"><span class="tg"></span>Hold thrust on a hot day</button>' : ''}${lv >= 4 && full ? '<button type="button" class="toggle cold" aria-pressed="false"><span class="tg"></span>Cold engine</button>' : ''}</div>`}
    <div class="pic"></div><div class="strip"></div><div class="kv mro"></div><p class="out" aria-live="polite"></p>${ctl.join('')}<div class="task"></div><div class="won"></div>`);
  const pic = el.querySelector('.pic');
  let cache = {}, ghost = null;
  const statics = () => { const h = H(), k = JSON.stringify(h); if (cache.k === k) return cache; const sl = (LAY.cls === 'phone' ? [0.6, 0.8, 0.9, 1.0] : [0.6, 0.7, 0.8, 0.9, 0.95, 1.0, 1.05]).map(n => [n, MAP.speedLine(n, h)]); cache = { k, sl, surge: MAP.surgeLine(h), run: MAP.runLine(h), lim: MAP.limitLine(h), cont: contours(MAP.effGrid(h), [0.90, 0.88, 0.85, 0.80]) }; return cache; };
  if (full) { const g0 = { wear: 0, b: 0, fixed: false, kt: 1 }; ghost = { sl: [0.6, 0.8, 1.0].map(n => MAP.speedLine(n, g0)), surge: MAP.surgeLine(g0), run: MAP.runLine(g0) }; }
  const opPoint = () => {
    const h = H(), T25 = 370 * (288.15 + S.dT) / 288.15, th = clamp(S.thr / 100, 0, 1);
    let nMech = 0.62 + 0.38 * th, n = nMech / Math.sqrt(T25 / 370);
    if (S.hold) { n = 0.62 + 0.38 * th; nMech = n * Math.sqrt(T25 / 370); }
    const s0 = MAP.steady(clamp(n, 0.55, 1.08), h); if (!s0) return null;
    return Object.assign({}, s0, { nMech, T4p: s0.T4 * T25 / 370, T25 });
  };
  const draw = () => {
    const St = statics(), w = cw(el), h = lab ? clamp(LAY.H * 0.36, 280, 380) : 320;
    const c = CH(w, h, { x: [30, 110], y: [1, 18], xt: [40, 60, 80, 100], yt: [3, 6, 9, 12, 15, 18], xl: 'corrected flow (% of design)', yl: 'pressure ratio' });
    const P = q => [c.sx(q[0] * 100), c.sy(q[1])];
    let s = c.frame() + '<!--clip-->';
    if (ghost && (S.wear > 0)) { ghost.sl.forEach(l => s += `<path d="${pD(l.map(P))}" fill="none" class="ink" stroke-width="1" opacity=".18"/>`); s += `<path d="${pD(ghost.surge.map(P))}" fill="none" class="sbad" stroke-width="1" opacity=".3"/>`; }
    /* efficiency islands */
    Object.keys(St.cont).forEach(L => { const sg = St.cont[L]; let d = ''; sg.forEach(q => { const a = P(q[0]), b = P(q[1]); d += `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`; }); s += `<path d="${d}" fill="none" stroke="var(--s-ink-3)" stroke-width="1" opacity=".55"/>`; if (sg.length && LAY.cls !== 'phone') { const top = sg.reduce((m, q) => q[0][1] > m[0][1] ? q : m, sg[0]); const a = P(top[0]); if (a[0] < c.L + 16 || a[0] > c.L + c.pw - 16 || a[1] < c.T + 16) return; s += `<text x="${a[0]}" y="${a[1] - 4}" text-anchor="middle" style="font-size:14px;opacity:.8">${L}</text>`; } });
    /* constant T4/T25 rays (c7) */
    if (op.rays) [2.5, 3, 3.5, 4, 4.5].forEach(r => { const k = MAP.Kt * (1 + S.kt / 100) * Math.sqrt(r); const a = [c.sx(30), c.sy(0.30 / k * 1)], wEnd = Math.min(1.1, 18 * k), b = [c.sx(wEnd * 100), c.sy(wEnd / k)]; s += `<line x1="${c.sx(0.3 * 100)}" y1="${c.sy(0.3 / k)}" x2="${b[0]}" y2="${b[1]}" stroke="var(--t-hot)" stroke-width="1" stroke-dasharray="2 5" opacity=".55"/>`; });
    const slb = []; St.sl.forEach(q => { const p = q[1].map(P); s += `<path d="${pD(p)}" fill="none" stroke="var(--s-ink-2)" stroke-width="1.5"/>`; const e = p[p.length - 1]; const ex = Math.min(e[0] + 4, w - 40); slb.push([ex - 2, e[1] - 10, 40, 18]); s += `<text x="${ex}" y="${e[1] + 5}" style="font-size:14px">${fmt(q[0] * 100)}%</text>`; });
    s += `<path d="${pD(St.surge.map(P))}" fill="none" class="sbad" stroke-width="2"/>`; { const a = P(St.surge[Math.floor(St.surge.length * 0.55)]); s += `<text x="${a[0] - 8}" y="${a[1] - 8}" text-anchor="end" class="bad" style="font-family:var(--f-ui);font-weight:600">surge line</text>`; }
    s += `<path d="${pD(St.run.map(P))}" fill="none" class="ink" stroke-width="2"/>`; { const rl = LAY.cls === 'phone' ? 'running line' : 'running line: where the engine lives', rw = rl.length * 8.2; let a = null; for (const f of [0.45, 0.35, 0.25, 0.55, 0.15, 0.65, 0.05]) { for (const d of [[14, 26], [16, 44], [-rw - 14, -12]]) { const b = P(St.run[Math.floor(St.run.length * f)] || St.run[0]), bx = b[0] + d[0], by = b[1] + d[1] - 14; if (bx + rw > c.L + c.pw + 30 || bx < c.L + 4 || by + 18 > c.T + c.ph) continue; if (!slb.some(q => bx < q[0] + q[2] && bx + rw > q[0] && by < q[1] + q[3] && by + 18 > q[1])) { a = [bx, b[1] + d[1]]; break; } } if (a) break; } if (!a) { const b = P(St.run[Math.floor(St.run.length * 0.25)] || St.run[0]); a = [b[0] + 14, b[1] + 26]; } s += `<text x="${a[0]}" y="${a[1]}" class="lbl" style="font-family:var(--f-ui);paint-order:stroke;stroke:var(--surface);stroke-width:4px">${rl}</text>`; }
    if (S.limiter) s += `<path d="${pD(St.lim.map(P))}" fill="none" stroke="var(--t-warn)" stroke-width="1.5" stroke-dasharray="2 4"/>`;
    const o = opPoint(); let dot = o ? P([o.w, o.PR]) : null;
    if (S.tr) { const tr = S.tr.trace, k = Math.min(S.ti, tr.length - 1); s += `<path d="${pD(tr.slice(0, k + 1).map(q => P([q.w, q.PR])))}" fill="none" stroke="var(--accent)" stroke-width="2"/>`; tr.slice(Math.max(0, k - 6), k).forEach((q, i) => { const a = P([q.w, q.PR]); s += `<circle cx="${a[0]}" cy="${a[1]}" r="${2 + i * 0.6}" class="acc" opacity="${0.2 + i * 0.1}"/>`; }); dot = P([tr[k].w, tr[k].PR]); if (S.tr.surged && k === tr.length - 1) s += `<circle cx="${dot[0]}" cy="${dot[1]}" r="18" fill="none" class="sbad" stroke-width="3"/>${(() => { /* label above the ring, in the empty stall zone, clamped inside the plot */ const lx = clamp(dot[0], c.L + 32, c.L + c.pw - 32), ly = Math.max(c.T + 16, dot[1] - 26); return `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" class="bad" style="font-family:var(--f-ui);font-weight:600">SURGE</text>`; })()}`; }
    if (dot) s += `<circle cx="${dot[0]}" cy="${dot[1]}" r="7" class="acc" stroke="var(--surface)" stroke-width="2.5"/>`;
    s += '<!--/clip-->';
    pic.innerHTML = svgC(w, h, s, 'Compressor map with speed lines, surge line and running line.', c);
    /* readouts */
    const q = S.tr ? S.tr.trace[Math.min(S.ti, S.tr.trace.length - 1)] : o;
    if (q) el.querySelector('.mro').innerHTML = `<div><div class="v">${fmt((S.tr ? q.n : o.nMech) * 100, 1)}%</div><div class="l">N2</div></div><div><div class="v">${fmt(q.PR, 2)}</div><div class="l">pressure ratio</div></div><div><div class="v">${fmt(q.w * 100, 1)}%</div><div class="l">corrected flow</div></div><div><div class="v">${(S.tr ? q.n : o.nMech) < 0.7 ? '–' : 'about ' + fmt(S.tr ? q.T4 : o.T4p) + ' K'}</div><div class="l">T4${(S.tr ? q.n : o.nMech) < 0.7 ? ' (not modelled near idle)' : ''}</div></div><div><div class="v ${q.SM < 0.05 ? 'badc' : q.SM < 0.12 ? 'warnc' : 'okc'}">${fmt(q.SM * 100, 1)}%</div><div class="l">surge margin</div></div>`;
    if (q && UI.view === 'lab' && UI.labTab === 'map') { const nn = S.tr ? q.n : o.nMech; ST.mapHud = `<div class="ro"><div class="v">${fmt(nn * 100, 1)}<span class="u">%</span></div><div class="l">N2</div></div><div class="ro"><div class="v">${nn < 0.7 ? '–' : fmt(S.tr ? q.T4 : o.T4p)}<span class="u">K</span></div><div class="l">T4 (core alone)</div></div><div class="ro"><div class="v">${fmt(q.SM * 100, 1)}<span class="u">%</span></div><div class="l">Surge margin</div></div>`; const r = $('#ros'); if (r) r.innerHTML = ST.mapHud; }
    drawStrip(); task();
  };
  const drawStrip = () => {
    const st = el.querySelector('.strip'); if (!S.tr) { st.innerHTML = ''; return; }
    const tr = S.tr.trace, w = cw(el), h = 150, T = tr[tr.length - 1].t, c = CH(w, h, { x: [0, Math.max(T, 1)], y: [0, 1.1], xt: [0, 2, 4, 6, 8].filter(v => v <= Math.max(T, 1)), yt: [0.5, 1], yf: v => fmt(v * 100) + '%', xl: 'time (s)', t: 10, b: 40 });
    let s = c.frame(); const k = Math.min(S.ti, tr.length - 1);
    s += `<path d="${pD(tr.map(q => [c.sx(q.t), c.sy(q.n)]))}" fill="none" class="ink" stroke-width="2"/><path d="${pD(tr.filter(q => q.n >= 0.7).map(q => [c.sx(q.t), c.sy(clamp(q.T4 / 1800, 0, 1.1))]))}" fill="none" stroke="var(--t-hot)" stroke-width="1.5"/><path d="${pD(tr.map(q => [c.sx(q.t), c.sy(clamp(q.SM * 3, 0, 1.1))]))}" fill="none" stroke="var(--t-cold)" stroke-width="1.5"/>`;
    s += `<line x1="${c.sx(tr[k].t)}" y1="${c.T}" x2="${c.sx(tr[k].t)}" y2="${c.T + c.ph}" stroke="var(--accent)" stroke-width="2"/>`;
    s += `<text x="${c.L + 8}" y="${c.T + 14}" class="lbl">N2</text><text x="${c.L + 44}" y="${c.T + 14}" style="fill:var(--t-hot)">T4/1800 K (above 70%)</text><text x="${c.L + 8}" y="${c.T + 32}" style="fill:var(--t-cold)">surge margin ×3</text>`;
    st.innerHTML = svgC(w, h, s, 'Time strip: N2, T4 and surge margin against time.') + `<div class="ssl"><label for="scr${SLN}">Scrub</label><span class="val">${fmt(tr[k].t, 2)} s</span><input type="range" id="scr${SLN}" min="0" max="${tr.length - 1}" step="1" value="${k}"></div>`;
    const sc = st.querySelector('input'); sc.addEventListener('input', () => { S.playing = false; S.ti = +sc.value; draw(); });
  };
  const runT = kind => {
    S.tr = MAP.transient(Object.assign(H(), { kind, limiter: S.limiter, cold: S.cold }));
    S.ti = moving() ? 0 : S.tr.trace.length - 1; S.playing = moving(); S.t0 = performance.now();
    const out = el.querySelector('.out');
    if (S.tr.surged) {
      S.surgedOnce = true; if (S.unlock < 2) S.unlock = 2;
      out.innerHTML = `<b style="color:var(--t-bad)">Surge at ${fmt(S.tr.surged.t, 2)} s</b> (played back ten times slower). The fuel arrived faster than the spool could speed up, so the dot climbed its own speed line straight into the surge line. The compressor let go. For a few hundredths of a second the air went backwards. In a real engine: a bang, a flash, and a shaken crew. The hot gas could not get through the turbine throat fast enough, so pressure backed up past the line. ${S.limiter ? '' : 'Try the fuel limiter.'}`;
      ST.event = 'Surge: the compressor let go and the flow reversed for a moment.'; renderMsg(); clearTimeout(runT.t); runT.t = setTimeout(() => { ST.event = null; renderMsg(); }, 5000);
      if (!S.limiter && !op.mission) { /* default on after the first surge */ }
    } else if (kind === 'accel') {
      const t = S.tr.t98; out.innerHTML = t ? `Reached 98% speed in <b>${fmt(t, 1)} s</b>, closest approach to surge <b>${fmt(S.tr.minSM * 100, 1)}%</b>. Reference: about 5 s from 15% to 95% thrust (14 CFR 33.73).` : 'Did not reach 98% speed in 8 s.';
      if (S.limiter && S.unlock < 3) S.unlock = 3;
      if (t) { S.best = S.best == null ? t : Math.min(S.best, t); }
    } else if (kind === 'decel') out.innerHTML = `Deceleration: the dot drops below the running line, far from surge but toward lean blow-out. ${S.limiter ? 'The decel limit keeps the flame alight.' : ''}`;
    else out.innerHTML = 'Hot re-slam: the metal is still hot from full power, so the gas loses less heat to it and the compressor side gets less margin than a cold slam.';
    gate(); draw();
  };
  const gate = () => {
    if (!op.mission) return;
    const show = (sel, on) => { const e = el.querySelector(sel); if (e) e.style.display = on ? '' : 'none'; };
    show('.lim', S.unlock >= 2); show('.bleedw', S.unlock >= 3); show('.vsv', S.unlock >= 3); show('.dec', false); show('.res', false); show('.hold', false); show('.cold', false);
  };
  const task = () => {
    const t = el.querySelector('.task');
    if (op.mission) {
      const ok = S.tr && !S.tr.surged && S.tr.t98 && S.tr.t98 < 6;
      t.innerHTML = `<p class="out"><b>Mission:</b> get from idle to 98% speed in under 6 seconds without surging.${S.best != null ? ` Best: <b>${fmt(S.best, 1)} s</b>.` : ''} ${S.unlock === 1 ? 'Start with a raw slam.' : S.unlock === 2 ? 'Now you have a fuel limiter.' : 'Bleed and variable stators are unlocked too.'}</p>`;
      if (ok) { markTry('c10'); won(el, `Done: ${fmt(S.tr.t98, 1)} s with ${fmt(S.tr.minSM * 100, 1)}% margin left at the closest point. The limiter keeps the path just under the surge line, like pushing the roundabout just under the slip limit.`); }
    } else if (op.task === 'map85') {
      const o = opPoint(); if (!o) return; const at = Math.abs(o.nMech - 0.85) < 0.006;
      if (!S.pred) { t.innerHTML = `<p class="out"><b>Task 1.</b> Put the engine at 85% N2 with the throttle. Now: <b>${fmt(o.nMech * 100, 1)}%</b>.</p>`; if (at) { S.pred = 'ask'; } }
      if (S.pred === 'ask') { t.innerHTML = `<p class="out"><b>Task 2.</b> Predict: if the turbine throat is closed by 3%, the running line moves</p><div class="opts h"><button type="button" class="opt" data-p="up">up, toward surge</button><button type="button" class="opt" data-p="dn">down, away from surge</button></div>`; $$('.opt', t).forEach(b => b.addEventListener('click', () => { S.pred = b.dataset.p; el.querySelector('.ktw').hidden = false; draw(); })); }
      else if (S.pred === 'up' || S.pred === 'dn') { t.innerHTML = `<p class="out">${S.pred === 'up' ? 'Good prediction.' : 'Let us see.'} Drag the throat slider to −3% and watch the margin.</p>`; if (S.kt <= -2.9) { S.pred = 'done'; markTry('c7'); won(el, `Up, toward surge: margin is now ${fmt(o.SM * 100, 1)}%. A smaller exit hole backs pressure up. Throat areas are the strongest matching knobs there are.`); } }
    } else if (S.b > 0 && !S.tr) { const o = opPoint(), o0 = MAP.steady(o.n, Object.assign(H(), { b: 0 })); if (o && o0) t.innerHTML = `<p class="cs" style="margin:6px 0 0">Bleed cost at this speed: T4 <b>+${fmt(o.T4 - o0.T4)} K</b>. Bleed is thrown-away compressed air.</p>`; }
    else t.innerHTML = S.hold && opPoint() && opPoint().T4p > 1650 ? `<p class="cs" style="margin:6px 0 0;color:var(--t-bad)">${ico('warn')} T4 limit: holding thrust on this hot day needs about ${fmt(opPoint().T4p)} K.</p>` : (S.dT > 5 && !S.hold ? '<p class="cs" style="margin:6px 0 0">The compressor thinks it is turning slower, because warm air is harder to squeeze.</p>' : '');
  };
  bindSsl(el, S, { thr: v => fmt(v) + '%', dT: v => (v >= 0 ? '+' : '') + fmt(v) + ' K', wear: v => fmt(v) + '%', b: v => fmt(v) + '%', kt: v => (v > 0 ? '+' : '') + fmt(v, 1) + '%' }, k => { if (k !== 'thr' || !S.playing) S.tr = k === 'thr' ? null : S.tr; if (k !== 'thr') S.tr = null; draw(); });
  const q = sel => el.querySelector(sel);
  q('.slam') && q('.slam').addEventListener('click', () => runT('accel'));
  q('.dec') && q('.dec').addEventListener('click', () => runT('decel'));
  q('.res') && q('.res').addEventListener('click', () => runT('reslam'));
  const tgl = (sel, k) => q(sel) && q(sel).addEventListener('click', e => { S[k] = !S[k]; e.currentTarget.setAttribute('aria-pressed', S[k]); S.tr = null; draw(); });
  tgl('.lim', 'limiter'); tgl('.hold', 'hold'); tgl('.cold', 'cold');
  q('.vsv') && bindSeg(el, '.vsv', v => { S.fixed = v === 'f'; S.tr = null; draw(); });
  anim(el, (t) => { if (!S.playing || !S.tr) return; const tr = S.tr.trace, sim = Math.max(0, t - S.t0) / 1000 * (S.tr.surged ? 0.1 : 1); let k = 0; while (k < tr.length - 1 && tr[k + 1].t <= sim) k++; S.ti = clamp(k, 0, tr.length - 1); if (S.ti >= S.tr.trace.length - 1) S.playing = false; if (!draw.l || t - draw.l > 33 || !S.playing) { draw.l = t; draw(); } });
  gate(); draw(); onResize(el, draw);
};
INSTR.mapSteady = (el) => INSTR.mapLab(el, { steadyOnly: 1, rays: 1, thr: 100 });
TRIES.map85 = (el) => INSTR.mapLab(el, { steadyOnly: 1, rays: 1, kt: 1, task: 'map85', thr: 50 });
TRIES.mapMission = (el) => INSTR.mapLab(el, { mission: 1, full: 0 });

/* ---------- 7.4 mission playground ---------- */
const TSFC_OF = (() => { let r = null; return () => r || (r = (() => { const b = CYC.design(CYC.preset('cfm')).tsfc; const o = {}; Object.keys(CYC.PRESETS).forEach(k => { if (k !== 'f135') o[k] = CYC.design(CYC.preset(k)).tsfc / b; }); return o; })()); })();
INSTR.mission = (el, op) => {
  op = op || {}; const lv = maxLvl();
  const S = { ac: 'sa', R: 4500, dt: 0, dm: 0, LD: 17.5, snow: false };
  el.innerHTML = cardH(inLab(el) ? '' : 'Mission playground', inLab(el) ? '' : 'One aircraft, one mission, and the consequences of 1%. All numbers are about.',
    `${lv >= 3 ? `<div class="row">${seg([['sa', '737-800-like'], ['wb', '777-300ER-like']], 'sa', 'acs')}</div>` : ''}${ssl('R', 'Range', 500, 7000, 100, S.R)}${ssl('dt', 'Engine TSFC vs CFM56-like', -20, 10, 0.5, S.dt)}${lv >= 3 ? ssl('dm', 'Engine mass change (each)', -500, 800, 10, S.dm) + ssl('LD', 'Lift-to-drag ratio', 14, 22, 0.1, S.LD) : ''}
    <div class="row" style="margin:6px 0"><button type="button" class="btn-os m1">${ico('minus')}1% TSFC</button><button type="button" class="btn-os p1">${ico('plus')}1% TSFC</button></div><div class="ticks mticks"></div>
    <div class="massbar"></div><div class="mlegend"><span><i style="background:#b8b2a8"></i>empty</span><span><i style="background:#7fd1a8"></i>payload</span><span><i style="background:#ff9a3c"></i>trip fuel</span><span><i style="background:#ffd9a0"></i>reserves</span></div><div class="kv mk"></div><div class="card one" style="margin-top:12px;background:var(--tile);border:0"></div>${lv >= 3 ? '<button type="button" class="toggle sn" aria-pressed="false"><span class="tg"></span>Let the aircraft shrink (the snowball)</button>' : ''}<p class="out xr"></p><div class="won"></div>`);
  const ac = () => Object.assign({}, MIS.AC[S.ac]);
  const tsfc = () => ac().tsfcRef * (1 + S.dt / 100);
  const draw = () => {
    const A = ac(), T = tsfc(), o = { LD: S.LD * (S.ac === 'wb' ? 19.5 / 17.5 : 1), dEng: S.dm }, r = MIS.trip(A, S.R, T, o), r1 = MIS.trip(A, S.R, T * 0.99, o);
    const tot = A.W0, mb = el.querySelector('.massbar'), pay = Math.max(0, r.payload);
    mb.innerHTML = [['e', r.empty, 'empty'], ['p', pay, 'payload'], ['f', r.trip, 'fuel'], ['r', r.reserves, 'res.']].map(q => `<div class="${q[0]}" style="flex:${q[1] / tot} 1 0">${q[1] / tot > 0.12 ? fmt(q[1] / 1e3, 1) + ' t' : ''}</div>`).join('');
    const mr = MIS.maxRange(A, T, o);
    el.querySelector('.mk').innerHTML = `<div><div class="v">${fmt(Math.round(r.trip / 100) * 100)} kg</div><div class="l">trip fuel, about</div></div><div><div class="v">${fmt(r.perSeatKm * 1000, 1)} g</div><div class="l">fuel per seat-km</div></div><div><div class="v ${r.payload < 0 ? 'badc' : ''}">${r.payload < 0 ? 'none' : fmt(r.payload) + ' kg'}</div><div class="l">${r.payload < 0 ? 'cannot carry the fuel' : 'payload, about ' + fmt(Math.min(r.pax, A.seats)) + ' passengers with bags'}</div></div><div><div class="v">${fmt(Math.round(mr / 50) * 50)} km</div><div class="l">range with a full cabin, about</div></div>`;
    const sv = (r.trip - r1.trip) * (S.snow ? 1.8 : 1), yr = sv * 800 / 1000;
    el.querySelector('.one').innerHTML = `<p class="ct">The 1% card</p><p style="margin:0;font:400 15px/22px var(--f-ui)">1% better TSFC on this ${fmt(S.R)} km trip saves about <b>${fmt(sv)} kg</b> of fuel (${fmt(sv / r.trip * 100, 1)}%). At about 800 such flights a year that is about <b>${fmt(yr)} tonnes</b> of fuel and about <b>${fmt(yr * 3.16)} tonnes of CO₂</b> per aircraft per year.${S.snow ? ' With the snowball: less fuel means a lighter structure and smaller engines, a growth factor of about 1.8, explained in Go deeper.' : ''}</p>`;
    const tk = TSFC_OF(); el.querySelector('.ticks').innerHTML = '<span class="lbl2">Set TSFC to a preset:</span>' + Object.keys(tk).map(k => `<button type="button" class="chip pk" data-v="${((tk[k] - 1) * 100).toFixed(1)}">${CYC.PRESETS[k].short} <span class="mono">${fmt((tk[k] - 1) * 100, 0)}%</span></button>`).join('');
    $$('.pk', el).forEach(b => b.onclick = () => { S.dt = clamp(+b.dataset.v, -20, 10); repaintSsl(el); draw(); });
    if (lv >= 4) el.querySelector('.xr').innerHTML = `On this mission, 1% TSFC is worth about <b>${fmt(MIS.massExchange(A, S.R, T))} kg</b> of engine mass, per engine. This is the number that decides whether a heavier, more efficient geared fan pays off.`;
    if (op.task) { const base = MIS.trip(A, S.R, A.tsfcRef, o); }
  };
  bindSsl(el, S, { R: v => fmt(v) + ' km', dt: v => (v > 0 ? '+' : '') + fmt(v, 1) + '%', dm: v => (v > 0 ? '+' : '') + fmt(v) + ' kg', LD: v => fmt(v, 1) }, draw);
  const bump = d => { S.dt = clamp(Math.round((S.dt + d) * 2) / 2, -20, 10); repaintSsl(el); draw(); const A = ac(); const a = MIS.trip(A, S.R, A.tsfcRef * (1 + (S.dt - d) / 100)).trip, b = MIS.trip(A, S.R, tsfc()).trip; el.querySelector('.xr').innerHTML = `Trip fuel changed by <b>${b > a ? '+' : ''}${fmt(b - a)} kg</b> (${fmt((b / a - 1) * 100, 2)}%). ` + (maxLvl() >= 4 ? el.querySelector('.xr').innerHTML : ''); if (op.task) { markTry('c9'); won(el, 'One percent of TSFC is about one percent of trip fuel, every flight, for twenty-five years.'); } };
  el.querySelector('.m1').addEventListener('click', () => bump(-1)); el.querySelector('.p1').addEventListener('click', () => bump(1));
  const sn = el.querySelector('.sn'); sn && sn.addEventListener('click', e => { S.snow = !S.snow; e.currentTarget.setAttribute('aria-pressed', S.snow); draw(); });
  const sg = el.querySelector('.acs'); sg && bindSeg(el, '.acs', v => { S.ac = v; S.LD = v === 'wb' ? 17.5 : 17.5; draw(); });
  draw();
};

/* ---------- sizing strip (c9) ---------- */
INSTR.sizing = (el) => {
  const S = { size: 100, BPR: 5.3 }; let tmr = 0;
  el.innerHTML = cardH('Sizing strip', 'Three moments that each demand thrust. Make all three green with the smallest engine. Then raise bypass ratio.', `${ssl('size', 'Engine size (air flow)', 70, 130, 1, S.size)}${ssl('BPR', 'Bypass ratio', 3, 13, 0.1, S.BPR)}<div class="gs" style="display:flex;flex-direction:column;gap:6px;margin-top:8px"></div><p class="out"></p><div class="won"></div>`);
  const calc = () => {
    const base = CYC.preset('cfm'), mc0 = base.W / (1 + base.BPR), i = Object.assign({}, base, { BPR: S.BPR, fprAuto: true, W: mc0 * (1 + S.BPR) * S.size / 100 });
    const d = CYC.designAuto(i); if (d.bad) return null;
    const to = CYC.offDesign(d, 0.2, 0, CYC.T4lim(d, 'to'), { dT: 15 }), tc = CYC.offDesign(d, 0.79, 10668, CYC.T4lim(d, 'clb')), cr = CYC.offDesign(d, 0.79, 10668, CYC.T4lim(d, 'crz'));
    return [['Take-off, hot day', to.F, 115e3], ['Top of climb', tc.F, 21.9e3], ['Cruise', cr.F, 18.5e3]];
  };
  const draw = () => {
    const r = calc(), gs = el.querySelector('.gs'); if (!r) { gs.innerHTML = '<p class="cs">No valid design.</p>'; return; }
    let allg = true;
    gs.innerHTML = r.map(q => { const m = q[1] / q[2] - 1, st = m < 0 ? 'b' : m < 0.03 ? 'w' : ''; if (st) allg = false; return `<div class="gauge"><span>${q[0]}</span><div class="bar"><i style="left:0;width:${(clamp(q[1] / q[2] / 1.5, 0, 1) * 100).toFixed(1)}%;background:${st === 'b' ? 'var(--t-bad)' : st === 'w' ? 'var(--t-warn)' : 'var(--t-ok)'}"></i><span class="z" style="left:${(100 / 1.5).toFixed(1)}%"></span></div><span class="v">${m < 0 ? 'short ' + fmt(-m * q[2] / 1e3, 1) + ' kN' : '+' + fmt(m * 100) + '%'}</span></div>`; }).join('');
    el.querySelector('.out').innerHTML = `Needed per engine: take-off 115 kN (about, from field length), top of climb 21.9 kN, cruise 18.5 kN. The line in each bar marks "just enough".`;
    if (allg && S.size <= 92) { markTry('c9'); won(el, 'Top of climb sizes the fan, a hot-day take-off sizes the turbine temperature, and cruise then happens at part throttle, near the TSFC bucket.'); }
  };
  bindSsl(el, S, { size: v => fmt(v) + '%', BPR: v => fmt(v, 1) }, () => { clearTimeout(tmr); tmr = setTimeout(draw, 60); });
  draw();
};

/* ---------- mission profile on the stage (c9) ---------- */
INSTR.profileRun = (el) => {
  const PH = [['Taxi', 0, 0, 'idle', 0], ['Take-off', 0, 0.2, 'to', 1], ['Climb', 5000, 0.6, 'clb', 1], ['Cruise', 10668, 0.79, 'crz', 0.75], ['Descent', 6000, 0.6, 'idle', 0]];
  let i = 3, play = null;
  el.innerHTML = cardH('Fly the mission', 'Each phase runs the stage engine at that phase\'s condition. Watch the budget bar and TSFC change.', `<div class="row pr">${PH.map((p, j) => `<button type="button" class="chip" data-i="${j}">${p[0]}</button>`).join('')}<button type="button" class="btn-os pl">${ico('play')}Play</button></div><div class="kv pk"></div><p class="out"></p>`);
  const set = j => { i = j; if (ST.mode !== 'fly') setMode('fly'); const p = PH[j]; setFly({ h: p[1], M: p[2], rating: p[3], thr: p[4], dT: 0 }); $$('.pr .chip', el).forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === j)); paint(); };
  const paint = () => { const o = goodCur(); el.querySelector('.pk').innerHTML = o ? `<div><div class="v">${fmt(o.F / 1e3, 1)} kN</div><div class="l">thrust</div></div><div><div class="v">${fmt(o.tsfc, 1)}</div><div class="l">TSFC, mg/N s</div></div><div><div class="v">${pct(o.eo, 1)}</div><div class="l">overall efficiency</div></div><div><div class="v">${fmt(o.BPR, 1)}</div><div class="l">bypass ratio now</div></div>` : ''; el.querySelector('.out').innerHTML = 'The engine spends most of its life at part throttle in thin cold air. Design for that.'; };
  $$('.pr .chip', el).forEach(b => b.addEventListener('click', () => set(+b.dataset.i)));
  el.querySelector('.pl').addEventListener('click', () => { let j = 0; clearInterval(play); set(0); play = setInterval(() => { j++; if (j >= PH.length || !el.isConnected) { clearInterval(play); return; } set(j); }, moving() ? 1800 : 10); });
  bus.on('engine', () => el.isConnected && paint());
  set(3);
};

/* ---------- wear sliders (c11 engine) ---------- */
INSTR.wear = (el) => {
  const W = [['fan', 'Fan erosion', 'ep_f', -2, 'pt', 'fan', '<path d="M6 30Q20 4 34 30" stroke="var(--s-ink-2)" stroke-width="5" fill="none"/><path d="M8 26l4-3M12 21l3-3" stroke="var(--t-bad)" stroke-width="2"/>'], ['hpc', 'Compressor fouling', 'ep_c', -3, 'pt', 'hpc', '<rect x="8" y="8" width="24" height="24" rx="3" fill="var(--s-ink-3)"/><circle cx="14" cy="14" r="2" fill="#8a6a3a"/><circle cx="22" cy="20" r="2.5" fill="#8a6a3a"/><circle cx="16" cy="26" r="2" fill="#8a6a3a"/>'], ['hpt', 'Turbine tip rub', 'ep_ht', -3, 'pt', 'hpt', '<rect x="8" y="12" width="24" height="20" rx="2" fill="var(--s-ink-3)"/><line x1="4" y1="6" x2="36" y2="6" stroke="var(--s-ink)" stroke-width="2"/><path d="M8 12h24" stroke="var(--t-bad)" stroke-width="2" stroke-dasharray="3 2"/>'], ['ngv', 'Nozzle guide vane erosion', 'K4', 3, '%', 'hpt', '<path d="M10 32Q14 10 30 6" stroke="var(--s-ink-2)" stroke-width="6" fill="none"/><path d="M27 7l4 3" stroke="var(--t-hot)" stroke-width="3"/>']];
  const S = { fan: 0, hpc: 0, hpt: 0, ngv: 0 }; let tmr = 0;
  if (ST.mode !== 'fly') setMode('fly');
  el.innerHTML = cardH('Wear it out', 'Each slider ages one module. The stage engine runs worn; the EGT margin bar shows what is left at a hot-day take-off.', `${W.map(q => `<div style="display:grid;grid-template-columns:40px 1fr;gap:10px;align-items:center"><svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">${q[6]}</svg>${ssl(q[0], q[1], 0, 100, 5, 0)}</div>`).join('')}<div class="gauge egm" style="margin-top:8px"></div><p class="out"></p>`);
  const d0 = () => ST.frozen || CYC.design(CYC.preset('cfm'));
  const mod = () => { const m = {}; W.forEach(q => { if (S[q[0]]) m[q[2]] = q[2] === 'K4' ? q[3] / 100 * S[q[0]] / 100 : q[3] / 100 * S[q[0]] / 100; }); return m; };
  const egm = () => { const d = d0(), red = CYC.egtRed(d), T4n = CYC.T4lim(d, 'to'), Fn = CYC.offDesign(d, 0, 0, T4n, { dT: 15 }).F, m = mod(); const T = CYC.bis(t => CYC.offDesign(d, 0, 0, t, { dT: 15, mod: m }).F - Fn, T4n - 100, T4n + 250, 24); return red - CYC.offDesign(d, 0, 0, T, { dT: 15, mod: m }).T45; };
  const draw = () => { ST.mod = mod(); const big = W.reduce((a, q) => S[q[0]] > (S[a[0]] || 0) ? q : a, W[0]); ST.hl = S[big[0]] > 0 ? big[5] : null; recompute(false); const m = egm(); el.querySelector('.egm').innerHTML = `<span>EGT margin</span><div class="bar"><i style="left:0;width:${(clamp(m / 75, 0, 1) * 100).toFixed(0)}%;background:${m < 10 ? 'var(--t-bad)' : m < 30 ? 'var(--t-warn)' : 'var(--t-ok)'}"></i></div><span class="v">${fmt(m)} K</span>`; el.querySelector('.out').innerHTML = `A new engine has about 75 K. To give the same take-off thrust, the worn engine must run hotter. ${m < 0 ? '<b>Over the redline: this engine comes off the wing.</b>' : ''}`; };
  bindSsl(el, S, { fan: v => fmt(v * 0.02, 1) + ' pt', hpc: v => fmt(v * 0.03, 1) + ' pt', hpt: v => fmt(v * 0.03, 1) + ' pt', ngv: v => '+' + fmt(v * 0.03, 1) + '%' }, () => { clearTimeout(tmr); tmr = setTimeout(draw, 80); });
  draw();
  const off = () => { if (!el.isConnected) { ST.mod = null; } }; bus.on('route', off);
};

/* ---------- EGT margin strip (c11) ---------- */
INSTR.egt = (el) => {
  const S = { c: 0, m: 75, hist: [[0, 75]], ev: [], pulled: false };
  el.innerHTML = cardH('EGT margin on wing', 'A new engine has about 75 K of margin. It erodes about 12 K in the first 1,000 cycles, then about 4 K per 1,000. You decide when to wash it and when to pull it.', `<div class="pic"></div><div class="row"><button type="button" class="btn-p fly">${ico('play')}Fly 500 cycles</button><button type="button" class="btn-os wash">Water wash</button><button type="button" class="btn-os shop">Shop visit</button></div><p class="out" aria-live="polite"></p><p class="cs" style="margin-top:8px">The real CFM56-7B redline is 950 °C as indicated. Our model reads temperature at a slightly different place, so we set its redline to give the same kind of margin a new engine has, about 75 degrees.</p>`);
  const rate = c => c < 1000 ? 12 / 1000 : 4 / 1000;
  const draw = () => {
    const w = cw(el), h = 220, c = CH(w, h, { x: [0, 6000], y: [-10, 80], xt: [0, 2000, 4000, 6000], yt: [0, 25, 50, 75], xl: 'flight cycles on wing', yl: 'EGT margin (K)' });
    let s = c.frame() + `<line x1="${c.L}" y1="${c.sy(0)}" x2="${c.L + c.pw}" y2="${c.sy(0)}" class="sbad" stroke-width="2"/><text x="${c.L + c.pw - 4}" y="${c.sy(0) - 6}" text-anchor="end" class="bad">redline</text>`;
    s += `<path d="${pD(S.hist.map(q => [c.sx(q[0]), c.sy(q[1])]))}" fill="none" stroke="var(--accent)" stroke-width="2.5"/>`;
    S.ev.forEach(e => s += `<circle cx="${c.sx(e[0])}" cy="${c.sy(e[1])}" r="5" fill="${e[2] === 'w' ? 'var(--t-cold)' : 'var(--t-ok)'}"/>`);
    el.querySelector('.pic').innerHTML = svgC(w, h, s, `EGT margin ${fmt(S.m)} kelvin after ${fmt(S.c)} cycles.`);
    el.querySelector('.out').innerHTML = S.pulled ? `Pulled at <b>${fmt(S.c)}</b> cycles on wing.` : S.m <= 0 ? `<b style="color:var(--t-bad)">Redline reached after ${fmt(S.c)} cycles.</b> The engine must come off the wing now. A shop visit restores about 80% of the new margin.` : `Cycles on wing: <b>${fmt(S.c)}</b>. Margin: <b>${fmt(S.m)} K</b>.`;
    el.querySelector('.fly').disabled = S.m <= 0 || S.c >= 6000;
  };
  el.querySelector('.fly').addEventListener('click', () => { for (let k = 0; k < 500 && S.m > 0 && S.c < 6000; k += 50) { S.m -= rate(S.c) * 50; S.c += 50; S.hist.push([S.c, S.m]); } draw(); });
  el.querySelector('.wash').addEventListener('click', () => { if (S.m <= 0) return; const g = 8 + 4 * ((S.c / 500) % 1 < 0.5 ? 0.5 : 0.9); S.m = Math.min(75, S.m + g); S.hist.push([S.c, S.m]); S.ev.push([S.c, S.m, 'w']); draw(); el.querySelector('.out').innerHTML += ` Wash gave back about ${fmt(g)} K.`; });
  el.querySelector('.shop').addEventListener('click', () => { S.m = 60; S.hist.push([S.c, S.m]); S.ev.push([S.c, S.m, 's']); draw(); el.querySelector('.out').innerHTML += ' Shop visit: margin back to about 80% of new.'; });
  draw(); onResize(el, draw);
};

/* ---------- fingerprints (c11 maths) ---------- */
const DET = { _H: null, H() { return this._H || (this._H = CYC.influence(CYC.design(CYC.preset('cfm'))).H); } };
const MEAS = [['EGT', 'K'], ['Fuel flow', '%'], ['N2', '%'], ['T3', 'K'], ['p3', '%'], ['T25', 'K'], ['p45', '%']];
const FAULTN = ['Fan', 'Booster', 'HP compressor', 'HP turbine', 'LP turbine', 'HPT capacity', 'LPT capacity'];
INSTR.fingerprints = (el) => {
  const H = DET.H();
  el.innerHTML = cardH('The fingerprint table', 'How each measurement moves at fixed N1, for 1 point of efficiency lost or 1% more flow capacity. Computed by this page\'s own model at cruise.', `<div class="tablew"><table class="tbl"><thead><tr><th>Fault</th>${MEAS.slice(0, 5).map(m => `<th>${m[0]} (${m[1]})</th>`).join('')}</tr></thead><tbody>${H.map((r, i) => `<tr><td>${FAULTN[i]}</td>${r.slice(0, 5).map((v, j) => `<td class="mono" style="white-space:nowrap"><span style="display:inline-block;width:${Math.min(30, Math.abs(v) / [12, 1.6, 0.6, 5, 1.4][j] * 30).toFixed(0)}px;height:8px;border-radius:2px;background:${v > 0 ? 'var(--t-hot)' : 'var(--t-cold)'};margin-right:6px"></span>${v > 0 ? '+' : ''}${fmt(v, 2)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="cs" style="margin-top:8px">Read a row as a fingerprint: an HP compressor point makes EGT, N2 and T3 all rise; an HP turbine point raises EGT but slows N2.</p>`);
};
