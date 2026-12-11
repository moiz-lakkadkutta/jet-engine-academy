/* ================================================================
   n11 · Intercooled & recuperated cycles (spec §7 n11) · Scene A, pose core
   The T–s chart is this concept's instrument: always visible.
   ================================================================ */
(function () {
  const P = window.PHYS, UI = M12.ui, el = M12.el, h = M12.h, fmtInt = M12.fmtInt, lerp = M12.lerp;
  const sec = M12.sec, sbs = t => `<p class="sbody">${t}</p>`, sb = t => h(sbs(t));
  const T4 = 1700, cpA = 1005, cpG = 1148, Rg = 287;
  /* ---------- the T–s map ----------
     Entropy is built up state by state along the cycle with the right gas for each stretch:
     air (cp 1,005 J/kg·K) through the compressors, intercooler and recuperator, combustion
     gas (cp 1,148) from the burner on. Constant-pressure lines (isobars) are drawn with the same
     properties, so every heat-exchange stretch of the cycle lies exactly on its isobar. */
  const NAMES = { 1: 'inlet', 2: '1st compressor out', '2c': 'after intercooler', 3: 'compressor exit', '3r': 'after recuperator', 4: 'burner exit', 5: 'turbine exit', 6: 'exhaust out' };
  function states(c, ic, er) {
    const P0 = c.pts, keys = ['1'].concat(ic > 0 ? ['2', '2c'] : [], ['3'], er > 0 ? ['3r'] : [], ['4', '5'], er > 0 ? ['6'] : []);
    const S = {}; let prev = null;
    const chain = ['1', '2', '2c', '3', '3r', '4', '5', '6'];
    chain.forEach(k => { const p = P0[k]; if (!p) return; const cp = (k === '4' || k === '5' || k === '6') ? cpG : cpA;
      if (!prev) S[k] = { T: p.T, p: p.p, s: 0 };
      else S[k] = { T: p.T, p: p.p, s: S[prev].s + cp * Math.log(p.T / S[prev].T) - Rg * Math.log(p.p / S[prev].p) };
      prev = k; });
    return { S, keys };
  }
  /* sample a process between two states: compressions/expansions interpolate T and ln p, heat exchanges hold p */
  function proc(S, a, b, cp, n, iso) {
    const A = S[a], B = S[b], out = [];
    const la = Math.log(A.p), lb = Math.log(B.p), nn = iso || Math.abs(lb - la) < 1e-9 ? 0 : Math.log(B.T / A.T) / (lb - la);
    for (let i = 0; i <= n; i++) { const k = i / n, lp = iso ? la : lerp(la, lb, k), T = iso ? lerp(A.T, B.T, k) : A.T * Math.exp(nn * (lp - la)); /* polytropic: T ∝ p^n */
      out.push([A.s + cp * Math.log(T / A.T) - Rg * (lp - la), T]); }
    out[out.length - 1] = [B.s, B.T]; return out;
  }
  function cyclePath(st) {
    const S = st.S, o = [], add = pts => pts.forEach(p => o.push(p));
    if (st.keys.includes('2c')) { add(proc(S, '1', '2', cpA, 10)); add(proc(S, '2', '2c', cpA, 8, true)); add(proc(S, '2c', '3', cpA, 10)); }
    else add(proc(S, '1', '3', cpA, 14));
    const hot = st.keys.includes('3r') ? '3r' : '3'; if (hot === '3r') add(proc(S, '3', '3r', cpA, 8, true));
    add(proc(S, hot, '4', cpG, 16, true)); add(proc(S, '4', '5', cpG, 12));
    const last = st.keys.includes('6') ? '6' : '5'; if (last === '6') add(proc(S, '5', '6', cpG, 8, true));
    /* back to the start: the exhaust cools in the open air at 1 bar while fresh air comes in */
    const L = S[last], F = S['1']; for (let i = 1; i <= 12; i++) { const T = lerp(L.T, F.T, i / 12), k = Math.log(T / L.T) / Math.log(F.T / L.T); o.push([lerp(L.s, F.s, k), T]); }
    return o;
  }
  function tsChart(ctx, o) {
    o = o || {};
    let cur = { r: 30, ic: 0, er: 0 };
    const leg = el('p', { cls: 'tslegend' });
    const states2 = el('ol', { cls: 'p3states', 'aria-label': 'Numbered states on the map' });
    const ch = UI.chart({ title: 'Temperature–entropy map', unit: 'height = temperature', aspect: o.aspect || .78, minH: o.minH || 220, maxH: o.maxH || (document.documentElement.classList.contains('pane') ? 220 : 270),
      x: { min: -400, max: 1800, label: 'entropy →', ticks: [] }, y: { min: 200, max: 1900, fmt: v => fmtInt(v) + ' K', ticks: [300, 700, 1100, 1500, 1900] }, pad: { l: 72, r: 14, t: 16, b: 30 },
      draw(g) {
        const base = P.cycle(cur.r, T4, 0, 0), mod = P.cycle(cur.r, T4, cur.ic, cur.er), sb0 = states(base, 0, 0), sm = states(mod, cur.ic, cur.er), S = sm.S, changed = cur.ic > 0 || cur.er > 0;
        const ctx2 = g.ctx;
        /* isobars, faint: air below the burner inlet, combustion gas above it */
        const seg = (A, cp, T0, T1) => { const pts = []; for (let T = T0; T <= T1 + .1; T += (T1 - T0) / 40) pts.push([A.s + cp * Math.log(T / A.T), T]); g.line(pts, { color: 'ink3', width: 1, dash: [2, 5] }); return pts; };
        const lab = (pts, t) => { const e = pts[pts.length - 1]; g.text(t, e[0], e[1], { dx: -6, dy: -2, align: 'right', color: 'ink3', size: 13, halo: true }); };
        const hotIn = cur.er > 0 ? S['3r'] : S['3'];
        seg(S['3'], cpA, 210, hotIn.T); lab(seg(hotIn, cpG, hotIn.T, 1880), `${fmtInt(Math.round(mod.pts[3].p))} bar`);
        if (cur.ic > 0) lab(seg(S['2'], cpA, 210, 760), `${(mod.pts[2].p).toFixed(1)} bar`);
        const gl = cur.er > 0 ? S['6'] : S['5']; seg(S['1'], cpA, 210, 420); lab(seg(S['5'], cpG, Math.max(260, gl.T - 120), 1880), '1 bar');
        /* heat shading: dumped by the intercooler (blue), handed over by the recuperator (orange, both ends) */
        const under = pts => pts.map(p => [p[0], 200]);
        if (cur.ic > 0) { const a = proc(S, '2', '2c', cpA, 10, true); g.area(a, under(a), 'air', .22); g.text('heat dumped', (S['2'].s + S['2c'].s) / 2, 250, { align: 'center', color: 'air', size: 13, weight: 600, halo: true }); }
        if (cur.er > 0 && mod.Qrec > 1) {
          const a = proc(S, '5', '6', cpG, 12, true), b = proc(S, '3', '3r', cpA, 12, true);
          g.area(a, under(a), 'hot', .2); g.area(b, under(b), 'hot', .2);
          /* one arrow from the exhaust side to the air side: the same heat, handed over */
          const xa = g.X((a[0][0] + a[12][0]) / 2), xb = g.X((b[0][0] + b[12][0]) / 2), ya = g.Y(330);
          ctx2.save(); ctx2.strokeStyle = g.col('hot'); ctx2.lineWidth = 2; ctx2.beginPath(); ctx2.moveTo(xa, ya); ctx2.quadraticCurveTo((xa + xb) / 2, ya - 22, xb + 6, ya); ctx2.stroke();
          ctx2.beginPath(); ctx2.moveTo(xb + 6, ya); ctx2.lineTo(xb + 15, ya + 3); ctx2.lineTo(xb + 11, ya - 6); ctx2.closePath(); ctx2.fillStyle = g.col('hot'); ctx2.fill(); ctx2.restore();
          g.text(`${fmtInt(Math.round(mod.Qrec))} kJ/kg handed back`, S['3'].s, 228, { align: 'left', color: 'hot', weight: 600, size: 13, halo: true });
        }
        /* the simple engine, dashed, behind */
        if (changed) g.line(cyclePath(sb0), { color: 'ink2', width: 1.8, dash: [5, 4] });
        g.line(cyclePath(sm), { color: changed ? 'hot' : 'ink', width: 3 });
        /* numbered states */
        sm.keys.forEach((k, i) => { const p = S[k], x = g.X(p.s), y = g.Y(p.T);
          ctx2.save(); ctx2.beginPath(); ctx2.arc(x, y, 9, 0, Math.PI * 2); ctx2.fillStyle = g.col(k === '4' ? 'hot' : k === '2c' || k === '1' ? 'air' : 'ink'); ctx2.fill();
          ctx2.fillStyle = g.col('bg'); ctx2.font = '700 12px "Inter Tight", system-ui, sans-serif'; ctx2.textAlign = 'center'; ctx2.textBaseline = 'middle'; ctx2.fillText(String(i + 1), x, y + .5); ctx2.restore(); });
      },
      summary: () => { const m = P.cycle(cur.r, T4, cur.ic, cur.er); return `Pressure ratio ${Math.round(cur.r)}: compressor exit ${Math.round(m.T3)} K, turbine exit ${Math.round(m.T5)} K${cur.er ? `, exhaust after the recuperator ${Math.round(m.T6)} K` : ''}, efficiency ${(m.eta * 100).toFixed(1)}%.`; } });
    function legend() {
      const mod = P.cycle(cur.r, T4, cur.ic, cur.er), sm = states(mod, cur.ic, cur.er), changed = cur.ic > 0 || cur.er > 0;
      states2.innerHTML = sm.keys.map((k, i) => `<li><b>${i + 1}</b> ${NAMES[k]} <span>${fmtInt(Math.round(sm.S[k].T))} K</span></li>`).join('');
      leg.innerHTML = changed ? '<span><i class="k"></i>simple engine</span><span><i class="o"></i>with heat exchangers</span>' : '<span><i class="w"></i>simple engine</span><span><i class="d"></i>constant pressure</span>';
      /* fit the entropy axis to both cycles */
      const all = states(P.cycle(cur.r, T4, 0, 0), 0, 0), lo = Math.min(0, ...Object.values(sm.S).map(p => p.s)), hi = Math.max(...Object.values(sm.S).concat(Object.values(all.S)).map(p => p.s));
      const span = hi - lo; ch.setAxes({ x: { min: lo - span * .14, max: hi + span * .16 } });
    }
    const wrap = el('div', { cls: 'tswrap' }); wrap.append(ch.el, leg, states2);
    legend();
    return { el: wrap, update(r, ic, er) { cur = { r, ic, er }; legend(); ch.redraw(); } };
  }

  M12.concept('n11', {
    scene: 'A', pose: 'core',
    wait: true, refs: 4,
    nudge: 'That is the hot end squeezed. Now a different lever altogether: electrons.',
    parts: {
      hook: {
        h1: 'An engine’s exhaust is a bonfire you paid for.',
        like: 'A car heater is free warmth: it borrows heat the engine was throwing away. Could a jet engine borrow its own exhaust heat?',
        body: 'Gas leaves the back of a jet engine at about 500 °C. That is fuel you bought, leaving as hot air. Two old ideas from power stations try to stop the waste: cool the air halfway through squeezing it, and warm it with exhaust heat before burning.',
        state: { bpr: 11, heat: true, ic: 0, recup: 0, showScale: false, gearOpen: false, trace: false, swirl: false, nacGlass: true }, pose: 'core', labels: ['comb', 'jet'],
        instr(ctx, host) { const ro = UI.readouts([{ id: 'x', label: 'Heat thrown away in the exhaust', unit: '% of the fuel', hl: true }]); host.appendChild(ro.el); ro.set('x', P.cycle(30, T4, 0, 0).exhaustLoss * 100, { nodelta: true }); }
      },
      intuition: {
        instrWide: true,
        steps: [
          { h1: 'Squeeze, rest, squeeze.',
            body: 'Pump a bicycle tyre fast and the pump gets hot, and hot air fights back harder. Let it cool halfway and the second half of the squeeze is easier. That is an intercooler: a radiator between two compressors.',
            state: ctx => ({ bpr: 11, heat: true, nacGlass: true, ic: ctx.mem.ic == null ? 0 : ctx.mem.ic, recup: 0 }), pose: 'core', labels: ['ic'],
            instr(ctx, host) {
              const m = ctx.mem; if (m.ic == null) m.ic = 0;
              const ro = UI.readouts([{ id: 'w', label: 'Compression work saved', unit: '%', fmt: v => String(Math.max(0, Math.round(-v))), hl: true }, { id: 't', label: 'Compressor exit (was 843 K)', unit: 'K' }], { row: true });
              const ts = tsChart(ctx); host.append(ro.el, ts.el);
              const w0 = P.cycle(30, T4, 0, 0).wc;
              m.icUpd = () => { const c = P.cycle(30, T4, m.ic, 0); ro.set('w', (c.wc / w0 - 1) * 100); ro.set('t', c.T3); ts.update(30, m.ic, 0); };
              m.icUpd();
            },
            mount(ctx, host) {
              const m = ctx.mem;
              const sl = UI.slider({ name: 'Intercooler', min: 0, max: 1, step: .01, value: m.ic || 0, big: true, pulse: !m.ic, fmt: v => Math.round(v * 100) + '%', valueText: v => `Intercooler effectiveness ${Math.round(v * 100)} percent`,
                ticks: [{ v: 0, label: 'none' }, { v: .7, label: 'typical', snap: true }, { v: 1, label: 'perfect' }],
                onInput: v => { m.ic = v; M12.stage.set({ ic: v }); m.icUpd && m.icUpd(); } });
              host.append(sl.el, h('<p class="hint">Effectiveness: how close the radiator gets the air back to the temperature of the cold bypass stream around it.</p>'));
            },
            next: 'Next: the second trick' },
          { h1: 'Don’t burn fuel to make heat you already have.',
            body: 'The compressed air must be heated to about 1,400 °C. The exhaust is at 500 to 700 °C and going to waste. Route the compressed air through the exhaust first and it arrives at the burner pre-warmed. That is a recuperator.',
            state: ctx => ({ bpr: 11, heat: true, nacGlass: true, ic: 0, recup: ctx.mem.er == null ? .8 : ctx.mem.er }), pose: 'core', labels: ['recup', 'pipes'],
            instr(ctx, host) {
              const m = ctx.mem; if (m.er == null) m.er = .8; if (m.r == null) m.r = 12;
              const ro = UI.readouts([{ id: 'q', label: 'Fuel heat needed', unit: '%', fmt: v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(Math.round(v)) }, { id: 'e', label: 'Thermal efficiency', unit: '%', dec: 1, hl: true }, { id: 'x', label: 'Exhaust', unit: 'K' }], { row: true });
              const ts = tsChart(ctx); host.append(ro.el, ts.el);
              m.reUpd = () => { const c = P.cycle(m.r, T4, 0, m.er), c0 = P.cycle(m.r, T4, 0, 0); ro.set('q', (c.q / c0.q - 1) * 100); ro.set('e', c.eta * 100); ro.set('x', c.T6); ts.update(m.r, 0, m.er); };
              m.reUpd();
            },
            mount(ctx, host) {
              const m = ctx.mem;
              const s1 = UI.slider({ name: 'Recuperator', min: 0, max: .9, step: .01, value: m.er, fmt: v => Math.round(v * 100) + '%', onInput: v => { m.er = v; M12.stage.set({ recup: v }); m.reUpd(); } });
              const s2 = UI.slider({ name: 'Pressure ratio', min: 6, max: 50, step: .5, value: m.r, fmt: v => Math.round(v) + ' : 1', ticks: [{ v: 6, label: '6' }, { v: 12, label: '12', snap: true }, { v: 30, label: 'today 30', snap: true }, { v: 50, label: '50' }], onInput: v => { m.r = v; m.reUpd(); } });
              host.append(s1.el, s2.el);
            } }
        ]
      },
      engine: {
        h1: 'Beautiful on paper. Awkward in metal.',
        body: 'Heat exchangers are big, heavy and they resist the flow. On a ship or in a power station nobody minds. On a wing every kilogram and every pascal counts. That is why no airliner flies with one yet, and why they keep coming back in studies as fuel gets more precious.',
        state: { bpr: 11, heat: false, nacGlass: true, ic: 1, recup: 1 }, pose: 'core', labels: ['ic', 'recup', 'pipes'],
        instr(ctx, host) {
          host.appendChild(h('<div class="masstag"><b>+ about 15 to 20%</b><span>engine weight (study values)</span></div>'));
          host.appendChild(UI.status('wr21', 'Flown at sea, not in the air').el);
        }
      },
      maths: {
        title: 'The rule that turns upside down',
        sheet(ctx, body) {
          sec(body, 'Step 1 · The simple cycle', UI.eq({ words: 'ideal efficiency depends only on the pressure ratio r.', eq: 'η = 1 − <span class="frac"><span>1</span><span>r<sup>(γ−1)/γ</sup></span></span>', so: 'r = 30 gives 0.62 on paper; with real component losses about 0.45.' }).el);
          sec(body, 'Step 2 · The ideal recuperated cycle', UI.eq({ eq: 'η = 1 − <span class="frac"><span><span class="sym" data-k="t1">T<sub>1</sub></span></span><span><span class="sym" data-k="t4">T<sub>4</sub></span></span></span> · r<sup>(γ−1)/γ</sup>', keys: { t1: 'inlet temperature, 288 K', t4: 'turbine entry temperature, 1,700 K here' }, so: '<b>efficiency now falls as pressure ratio rises.</b>' }).el);
          const wHost = el('div'); body.appendChild(wHost);
          const cv = el('div');
          const w = UI.wait({ q: 'Add a recuperator and the best pressure ratio drops from 50 or more to about 8.', p: 'For thirty years engines chased higher pressure. A recuperator reverses the rule: a high-pressure engine’s exhaust is too cool, and its compressed air too hot, for any heat to be handed over.', paper: true,
            show: () => { cv.innerHTML = ''; let xm = 4; const simple = [], rec = []; for (let r = 4; r <= 60; r += .5) { simple.push([r, P.cycle(r, T4, 0, 0).eta * 100]); rec.push([r, P.cycle(r, T4, 0, .8).eta * 100]); }
              const ch = UI.chart({ title: 'Efficiency against pressure ratio', unit: '%', x: { min: 4, max: 60, label: 'pressure ratio' }, y: { min: 30, max: 55 }, aspect: .6, minH: 200, maxH: 280,
                draw(g) { const sv = simple.filter(p => p[0] <= xm), rv = rec.filter(p => p[0] <= xm); g.line(sv, { color: 'ink', width: 2.5 }); g.line(rv, { color: 'hot', width: 3 });
                  if (xm >= 60) { g.dot(60, 47.7, { color: 'ink' }); g.text('simple: still climbing, 47.7%', 59, 47.7, { align: 'right', dy: 16, color: 'ink', halo: true }); g.dot(8, 51.0, { color: 'hot' }); g.text('recuperated: peaks at r = 8, 51.0%', 9, 51.0, { dy: -14, color: 'hot', halo: true }); g.vline(28, { color: 'ink3' }); g.text('cross near 28', 28, 33, { dx: 6, color: 'ink2', halo: true }); } } });
              cv.appendChild(ch.el); M12.stage.set({ recup: .8 });
              if (M12.state().rm) { xm = 60; ch.redraw(); } else { const off = M12.tween(2200, k => { xm = 4 + 56 * k; ch.redraw(); }); ctx.onLeave(off); } } });
          wHost.append(w.el, cv);
          sec(body, 'Step 3 · Why', sb('Recovery needs the exhaust (T<sub>5</sub>) to be hotter than the compressor exit (T<sub>3</sub>). High pressure ratio makes the compressor exit hotter and the exhaust cooler. Past the point where they cross, there is nothing to recover.'));
          sec(body, 'Worked example · T<sub>1</sub> = 288 K, T<sub>4</sub> = 1,700 K, real components', UI.worked({ steps: [
            ['r = 30, simple?', '<span class="m">T<sub>3</sub> = 843 K, T<sub>5</sub> = 830 K, η = 0.448</span>'],
            ['r = 30 with an 80% recuperator?', 'T<sub>5</sub> is 841 K, T<sub>3</sub> is 843 K. Nothing to recover, and the extra pressure loss makes it worse: <span class="m">η = 0.436</span>.'],
            ['r = 12, simple?', '<span class="m">η = 0.372</span>'],
            ['r = 12 with the recuperator?', '<span class="m">T<sub>3</sub> = 634 K, T<sub>5</sub> = 1,013 K</span>, plenty to recover: <span class="m">η = 0.503</span>.'],
            ['r = 12 with intercooler and recuperator?', '<span class="m">η = 0.532</span>, and 480 kJ of work per kg of air.']], answer: 'The best recuperated engine is a low-pressure-ratio engine. It turns thirty years of “raise the pressure ratio” upside down.' }).el);
          sec(body, 'Step 4 · Intercooling alone', UI.eq({ words: 'two-stage compression with cooling between costs least when the stages share the pressure ratio equally.', eq: 'r<sub>1</sub> = r<sub>2</sub> = <span class="sqrt">r</span>', so: 'but at fixed r the burner must now reheat colder air: at r = 30, η falls from 0.448 to 0.424 while work per kg rises 22%. Intercooling pays by allowing a higher overall pressure ratio and a smaller, cooler core, not by itself.' }).el);
        }
      },
      try: { where: 'sheet', title: 'Beat 50%', sub: 'Three knobs, one map, one rule to discover.', level: 2, capline: 'The engine on the left shows your heat exchangers as you add them.',
        state: { bpr: 11, heat: true, nacGlass: true, ic: 0, recup: 0 }, pose: 'core',
        sheet(ctx, body) {
          const m = ctx.mem; m.t = m.t || { r: 40, ic: 0, er: 0 };
          const wrap = el('div');
          const pred = UI.predict({ q: 'You add a recuperator to a pressure-ratio-40 engine. Efficiency…', options: ['jumps', 'barely moves or drops', 'doubles'], correct: 1, done: m.tpred,
            explain: 'At r = 40 the exhaust is already cooler than the compressed air. There is nothing to hand over.', onReveal: i => { m.tpred = i == null ? true : i; wrap.hidden = false; m.t.er = .8; upd(); } });
          body.appendChild(pred.el); wrap.hidden = !m.tpred; body.appendChild(wrap);
          const goal = UI.goal('Reach <b>50%</b> thermal efficiency with each heat exchanger at <b>80% or less</b>.');
          const ts = tsChart(ctx, { aspect: .62, maxH: 300 });
          const ro = UI.readouts([{ id: 'e', label: 'Thermal efficiency', unit: '%', dec: 1, hl: true }, { id: 'w', label: 'Work per kg of air', unit: 'kJ' }], { row: true });
          const fb = UI.feedback('info');
          const s1 = UI.slider({ name: 'Pressure ratio', min: 4, max: 50, step: .5, value: m.t.r, fmt: v => Math.round(v) + ' : 1', onInput: v => { m.t.r = v; upd(); } });
          const s2 = UI.slider({ name: 'Intercooler', min: 0, max: 1, step: .01, value: m.t.ic, fmt: v => Math.round(v * 100) + '%', ticks: [{ v: .8, label: '80% limit' }], onInput: v => { m.t.ic = v; upd(); } });
          const s3 = UI.slider({ name: 'Recuperator', min: 0, max: .95, step: .01, value: m.t.er, fmt: v => Math.round(v * 100) + '%', ticks: [{ v: .8, label: '80% limit' }], onInput: v => { m.t.er = v; upd(); } });
          wrap.append(goal.el, ro.el, ts.el, s1.el, s2.el, s3.el, fb.el);
          /* harder: a weight budget */
          const hv = el('div');
          hv.appendChild(sb('Each 10% of effectiveness adds 2% engine weight. Each 1% of engine weight costs about 0.1% of mission fuel (§6.4). Is the better cycle still worth carrying?'));
          const bars = UI.minibars([{ id: 'b', label: 'Simple engine, r = 30', color: 'var(--w-ink2)' }, { id: 'n', label: 'Your engine, net', color: 'var(--w-hot)' }]);
          hv.appendChild(bars.el);
          wrap.appendChild(UI.fold(4, hv, 'Harder: pay for the weight (Graduate)'));
          wrap.appendChild(UI.away({ title: 'Squeeze, rest, squeeze.', need: 'a bicycle pump and a tyre.', do: 'Pump the tyre with twenty quick strokes and feel the pump barrel. Wait two minutes. Do it again in two bursts of ten with a pause.', see: 'The quick twenty leave the barrel hotter, and the last strokes feel harder.', why: 'Hot air pushes back harder. Resting between squeezes is the intercooler.', safety: 'The barrel can get properly hot: touch briefly.' }).el);
          function upd() {
            s3.set(m.t.er, true);
            const t = m.t, c = P.cycle(t.r, T4, t.ic, t.er);
            ro.set('e', c.eta * 100); ro.set('w', c.wnet); ts.update(t.r, t.ic, t.er);
            M12.stage.set({ ic: t.ic, recup: t.er });
            const ok = c.eta >= .5 && t.ic <= .801 && t.er <= .801; goal.done(ok);
            const gap = c.T5 - c.T3;
            if (ok) { fb.set(`<b>${(c.eta * 100).toFixed(1)}%.</b> A low pressure ratio (${Math.round(t.r)}), hot exhaust, and the recuperator hands the heat back. That is the whole design rule.`, true); ctx.markTry('n11'); }
            else if (t.er > .801 || t.ic > .801) fb.set('Over 80% effectiveness makes a heat exchanger huge and heavy. Stay at or below the line.');
            else if (t.er > 0 && gap < 30) fb.set(`Exhaust is <b>${Math.round(Math.abs(gap))} K ${gap < 0 ? 'colder' : 'hotter'}</b> than the compressor exit: the recuperator has ${gap < 0 ? 'nothing' : 'almost nothing'} to give. Lower the pressure ratio.`);
            else if (t.er === 0) fb.set('No recuperator yet: all that exhaust heat leaves the engine.');
            else fb.set(`Exhaust ${Math.round(c.T5)} K, compressor exit ${Math.round(c.T3)} K: ${Math.round(gap)} K to work with. ${c.eta < .5 ? 'Nearly there.' : ''}`);
            const base = P.cycle(30, T4, 0, 0).eta, wPct = 20 * (t.ic + t.er), net = base / c.eta * (1 + .001 * wPct);
            bars.set('b', 1 / 1.3, '100'); bars.set('n', net / 1.3, Math.round(net * 100) + (wPct ? ` (+${Math.round(wPct)}% weight)` : ''));
          }
          upd();
        } },
      deeper: { where: 'sheet', title: 'What the research is about', level: 4,
        sheet(ctx, body) {
          body.appendChild(h(`<ul class="deep">
            <li><b>Why now: hydrogen.</b> Liquid hydrogen (idea 9) is a superb heat sink arriving at −253 °C. It can intercool the compressor, cool the cooling air, and be preheated by the exhaust: a “free” recuperation into the fuel. Hydrogen engines make these cycles more attractive than kerosene ever did.</li>
            <li><b>Design issues:</b> compact heat-exchanger matrices (surface area per volume above 1,000 m²/m³), thermal fatigue, fouling, pressure-loss budgets (each 1% of loss costs roughly 0.3 to 0.5% of efficiency), off-design matching and variable geometry.</li>
            <li><b>Related cycles:</b> the water-enhanced turbofan (recover exhaust water, inject steam), inter-turbine reheat, bottoming cycles.</li></ul>`));
          sec(body, 'Read', h(`<ul class="refs">
            <li>Saravanamuttoo, Rogers, Cohen, Straznicky and Nix. <i>Gas Turbine Theory</i>, 7th ed., chapter 2. Pearson, 2017.</li>
            <li>Wilfert et al. <i>New environmental friendly aero engine core concepts.</i> ISABE-2007-1120, 2007.</li>
            <li>Kyprianidis et al. <i>Assessment of future aero-engine designs with intercooled and intercooled recuperated cores.</i> Journal of Engineering for Gas Turbines and Power, 2011.</li>
            <li>McDonald et al. <i>Recuperated gas turbine aeroengines, parts I to III.</i> Aircraft Engineering and Aerospace Technology, 2008.</li></ul>`));
        } }
    },
    quiz: [
      { level: 1, q: 'What does a recuperator do?', opts: [
        ['Uses hot exhaust to pre-warm the air before the burner', true, 'So less fuel is needed to reach the same temperature.'],
        ['Cools the turbine blades', false, 'That is cooling air and coatings, a different system.'],
        ['Burns the exhaust a second time', false, 'That would be an afterburner, which wastes fuel for thrust.'],
        ['Squeezes the air harder', false, 'It is a heat exchanger; it adds no pressure (it loses a little).']] },
      { level: 2, q: 'Why cool the air between two compressors?', opts: [
        ['Cold air takes less work to compress', true, 'The second squeeze starts from a lower temperature, so it costs less.'],
        ['To stop the compressor melting', false, 'Compressor temperatures are well within metal limits.'],
        ['To raise the exhaust temperature', false, 'It does the opposite at the compressor exit.'],
        ['To make the air lighter', false, 'Cooling makes air denser.']] },
      { level: 2, q: 'Why do no airliners use these today?', opts: [
        ['The physics does not work', false, 'It works, and it flies on ships.'],
        ['Heat exchangers add weight, volume and pressure loss that eat the gain', true, 'On a wing, every kilogram and pascal counts.'],
        ['They are illegal', false, 'No rule forbids them.'],
        ['They only work with propellers', false, 'The cycle does not care what the shaft drives.']] },
      { level: 4, q: 'With an ideal recuperator, raising the pressure ratio…', opts: [
        ['raises efficiency, as always', false, 'True for the simple cycle only.'],
        ['lowers efficiency', true, 'η = 1 − (T1/T4)·r^0.286: the exhaust gets cooler and the compressor exit hotter, so less can be recovered.'],
        ['has no effect', false, 'The formula contains r.'],
        ['raises it up to r = 100, then lowers it', false, 'It falls from the start in the ideal case.']] },
      { level: 4, q: 'At r = 30 and T4 = 1,700 K, the compressor exit is 843 K and the turbine exit 830 K. A recuperator would…', opts: [
        ['recover 80% of the exhaust heat', false, 'Heat only flows from hot to cold, and here the exhaust is the cold side.'],
        ['recover nothing, and its pressure loss would lower efficiency', true, 'No temperature difference in the right direction, only a penalty.'],
        ['melt', false, '830 K is easy for nickel alloys.'],
        ['double the thrust', false, 'It cannot add energy.']] }
    ]
  });
})();
