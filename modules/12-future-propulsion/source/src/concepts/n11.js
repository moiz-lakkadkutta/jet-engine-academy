/* ================================================================
   n11 · Intercooled & recuperated cycles (spec §7 n11) · Scene A, pose core
   The T–s chart is this concept's instrument: always visible.
   ================================================================ */
(function () {
  const P = window.PHYS, UI = M12.ui, el = M12.el, h = M12.h, fmtInt = M12.fmtInt, lerp = M12.lerp;
  const sec = M12.sec, sbs = t => `<p class="sbody">${t}</p>`, sb = t => h(sbs(t));
  const T4 = 1700, cpA = 1005, Rg = 287;
  const sOf = (T, p) => cpA * Math.log(T / 288) - Rg * Math.log(p);
  /* a T–s path for one cycle: compressions and expansions interpolate T and ln p; heat exchanges follow constant-pressure lines */
  function path(c) {
    const pt = c.pts, out = [], seg = (a, b, n) => { for (let i = 0; i <= n; i++) { const k = i / n, T = lerp(a.T, b.T, k), p = Math.exp(lerp(Math.log(a.p), Math.log(b.p), k)); out.push([sOf(T, p), T]); } };
    const iso = (a, b, n) => { for (let i = 0; i <= n; i++) { const T = lerp(a.T, b.T, i / n); out.push([sOf(T, a.p), T]); } };
    seg(pt[1], pt[2], 8); iso(pt[2], pt['2c'], 6); seg(pt['2c'], pt[3], 8); iso(pt[3], pt['3r'], 8); iso(pt['3r'], pt[4], 14); seg(pt[4], pt[5], 10); iso(pt[5], pt[6], 8); iso(pt[6], { T: 288, p: 1 }, 10);
    return out;
  }
  const isoPts = (a, b) => { const o = []; for (let i = 0; i <= 12; i++) { const T = lerp(a.T, b.T, i / 12); o.push([sOf(T, a.p), T]); } return o; };
  /* the always-visible T–s instrument; returns { el, update(r, ic, er) } */
  function tsChart(ctx, o) {
    o = o || {};
    let cur = { r: 30, ic: 0, er: 0 };
    const ch = UI.chart({ title: 'Temperature–entropy map', unit: 'height = temperature', aspect: o.aspect || .78, minH: o.minH || 200, maxH: o.maxH || 290,
      x: { min: -350, max: 1700, label: 'entropy →', ticks: [] }, y: { min: 250, max: 1800, fmt: v => v + ' K', ticks: [300, 800, 1300, 1800] }, pad: { l: 58, r: 12, t: 18, b: 30 },
      draw(g) {
        const base = P.cycle(cur.r, T4, 0, 0), mod = P.cycle(cur.r, T4, cur.ic, cur.er);
        if (cur.er > 0 && mod.Qrec > 1) {
          const a = isoPts(mod.pts[5], mod.pts[6]), b = isoPts(mod.pts[3], mod.pts['3r']);
          g.area(a, a.map(p => [p[0], 250]), 'hot', .22); g.area(b, b.map(p => [p[0], 250]), 'hot', .22);
          g.text('heat out', a[6][0], 420, { color: 'hot', align: 'center', size: 14, weight: 600, halo: true });
          g.text('same heat in', b[6][0], 340, { color: 'hot', align: 'center', size: 14, weight: 600, halo: true });
        }
        g.line(path(base), { color: 'ink2', width: 2, dash: cur.ic || cur.er ? [5, 4] : [] });
        if (cur.ic || cur.er) g.line(path(mod), { color: 'hot', width: 3 });
        const p4 = mod.pts[4]; g.dot(sOf(p4.T, p4.p), p4.T, { color: 'hot', r: 5 }); g.text('burner exit', sOf(p4.T, p4.p), p4.T, { dx: 10, dy: -2, color: 'ink2' });
        const p3 = mod.pts[3]; g.dot(sOf(p3.T, p3.p), p3.T, { color: 'air', r: 5 }); g.text('compressor exit', sOf(p3.T, p3.p), p3.T, { dx: 10, dy: 12, color: 'ink2', halo: true });
      },
      summary: () => { const m = P.cycle(cur.r, T4, cur.ic, cur.er); return `Pressure ratio ${Math.round(cur.r)}: compressor exit ${Math.round(m.T3)} K, exhaust ${Math.round(m.T6)} K, efficiency ${(m.eta * 100).toFixed(1)}%.`; } });
    const leg = h(`<p class="tslegend"><span><i class="k"></i>simple engine</span><span><i class="o"></i>with heat exchangers</span></p>`);
    const wrap = el('div', { cls: 'tswrap' }); wrap.append(ch.el, leg);
    return { el: wrap, update(r, ic, er) { cur = { r, ic, er }; ch.redraw(); } };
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
              const ro = UI.readouts([{ id: 'w', label: 'Work to compress', unit: '%', fmt: v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(Math.round(v)), hl: true }, { id: 't', label: 'Compressor exit (was 843 K)', unit: 'K' }], { row: true });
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
