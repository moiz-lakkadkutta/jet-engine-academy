/* ================================================================
   n13 · MDO & uncertainty quantification (spec §7 n13) · Scene A + fuel map
   The map, optimisers and Monte Carlo live in cap-mdo.js (P3.mdoTool).
   ================================================================ */
(function () {
  const P = window.PHYS, P3 = window.P3, MD = P3.mdo, UI = M12.ui, el = M12.el, h = M12.h, fmtInt = M12.fmtInt, clamp = M12.clamp;
  const sec = M12.sec, sb = t => h(`<p class="sbody">${t}</p>`);
  const rm = () => M12.state().rm;
  const kg = v => fmtInt(Math.round(v)) + ' kg';

  M12.glossary([
    ['MDO', 'Multidisciplinary design optimisation: optimising all the parts of a system together, against one shared score.', 'n13'],
    ['uncertainty quantification', 'Putting numbers on what you do not know, and following them through to the answer (UQ).', 'n13'],
    ['gradient descent', 'An optimiser that repeatedly steps in the steepest downhill direction.', 'n13'],
    ['Monte Carlo', 'Running a model many times with randomly drawn inputs to see the spread of answers.', 'n13'],
    ['P90', 'The value that 90% of outcomes beat: a “bad day” that still happens one time in ten.', 'n13'],
    ['common random numbers', 'Comparing designs on the same set of random worlds, so the noise cancels in the difference.', 'n13'],
    ['adjoint method', 'A way to get the derivative of one output with respect to every input for about the cost of one extra analysis.', 'n13']
  ]);

  /* ---------- the hook: three teams, three picks ---------- */
  function picks() {
    const f = P3.mdoFacts(), small = { B: 6, F: 1.70, f: MD.fuel(6, 1.70, {}) };
    return [
      { id: 'fan', name: 'Fan team', long: 'The fan team’s pick', B: f.eo.B, F: f.eo.F, f: f.eoInst, why: `The fan team wants the most efficient fan: bypass ratio ${f.eo.B.toFixed(0)}, a huge, slow disc. On its own test stand it is superb. On the wing its casing drags and weighs, and the aircraft burns <b>${kg(f.eoInst)}</b>.` },
      { id: 'nac', name: 'Nacelle', long: 'The nacelle and weight teams’ pick', B: small.B, F: small.F, f: small.f, why: `The nacelle and weight teams want a small, light, slim engine: bypass ratio 6. Little drag, little weight, but the jet is fast and wasteful: <b>${kg(small.f)}</b>.` },
      { id: 'all', name: 'Together', long: 'Designed together', B: f.best.B, F: f.best.F, f: f.best.f, why: `One shared score, everything at once: bypass ratio ${f.best.B.toFixed(1)}. <b>${kg(f.best.f)}</b>, ${Math.round((f.eoInst / f.best.f - 1) * 100)}% less than the fan team’s best fan.` }
    ];
  }

  /* the hook control: whose design? (in the instruments on wide so it is never below the fold) */
  const HINT1 = '<p class="hint">Try the switch “Engine alone” and watch the valley slide out to a huge fan. Then press “Roll downhill”: a ball follows the steepest slope from your dot.</p>';
  const HINT2 = '<p class="hint">Then pick “Design for a bad day”. The cautious design uses a slightly smaller fan. It gives up almost nothing on a typical day and loses less when the drag or weight guesses turn out optimistic.</p>';
  function teams(ctx, host) {
          const m = ctx.mem, L = picks();
          const ro = UI.readouts([{ id: 'f', label: 'Mission fuel, 3,000 km', unit: 'kg', hl: true, fmt: v => fmtInt(Math.round(v)) }], { row: true });
          const seg = UI.seg({ label: 'Whose design?', value: m.pick || '', options: L.map(p => [p.id, p.name]), onChange: v => show(v, true) });
          seg.el.classList.add('p3teams');
          const fb = UI.feedback('info');
          host.append(seg.el, ro.el, fb.el);
          let auto = !m.pick && !rm(), tm = [];
          function show(id, user) {
            if (user) { auto = false; tm.forEach(clearTimeout); }
            const p = L.find(x => x.id === id); m.pick = id; m.pickB = p.B; seg.set(id);
            M12.stage.set({ bpr: p.B }); ro.set('f', p.f); fb.set(p.why, id === 'all');
            ctx.live(`${p.long || p.name}: bypass ratio ${p.B.toFixed(1)}, ${fmtInt(Math.round(p.f))} kilograms of fuel.`);
          }
          if (auto) { tm = [ctx.after(500, () => auto && show('fan')), ctx.after(3300, () => auto && show('nac')), ctx.after(6100, () => auto && show('all'))]; fb.set('Watch three teams take turns at the engine…'); }
          else show(m.pick || 'all');
  }

  /* ---------- engine: discipline tags round the model, arrows in a loop ---------- */
  function tagsOverlay(ctx) {
    const app = document.getElementById('app'); if (!app) return;
    const NS = 'http://www.w3.org/2000/svg';
    const ov = el('div', { cls: 'p3tags', 'aria-hidden': 'true' });
    const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'p3tagsvg'); ov.appendChild(svg);
    svg.innerHTML = '<defs><marker id="p3ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#ff7a3d"/></marker></defs>';
    const bpr = 13.36, D = P.propulsor(bpr).D, R = D / 2, k = clamp((bpr - 5) / 15, 0, 1), Ln = D * (1.9 + (1.1 - 1.9) * k), xl = -(.5 + (.3 - .5) * k) * D;
    /* loop order = arrow order; angle = place on the ring round the engine (degrees, screen, 0 = right, counter-clockwise) */
    const T = [
      ['aero', 'Aerodynamics', 'how well the fan works', [.02, R * .55, R * .55], 180],
      ['drag', 'Nacelle drag', 'grows with the casing', [xl + Ln * .5, R * 1.1, -R * .2], 112],
      ['wt', 'Weight', 'fan, casing, gearbox', [xl + Ln * .85, R * .95, R * .3], 45],
      ['mis', 'Mission', 'fuel for the trip', [1.4, R * 1.6, 0], -20],
      ['cyc', 'Cycle', 'fuel for the power', [1.7, .15, .3], -100]
    ];
    const tags = T.map(([id, t, s, at, ang]) => { const d = el('div', { cls: 'p3tag', 'data-id': id }, `${t}<small>${s}</small>`); ov.appendChild(d); const ld = document.createElementNS(NS, 'line'); ld.setAttribute('class', 'p3lead'); const dot = document.createElementNS(NS, 'circle'); dot.setAttribute('r', '4'); dot.setAttribute('class', 'p3adot'); svg.append(ld, dot); return { id, d, at, ang: ang * Math.PI / 180, ld, dot }; });
    const arcs = tags.map(() => { const p = document.createElementNS(NS, 'path'); p.setAttribute('class', 'p3arrow'); p.setAttribute('marker-end', 'url(#p3ah)'); svg.appendChild(p); return p; });
    app.appendChild(ov);
    const t0 = performance.now();
    const off = ctx.frame(() => {
      if (!ov.isConnected) return false;
      const S = M12.LAY.safe, c = M12.stage.project([1.0, 0, 0]); if (!c) return false;
      const cx = clamp(c[0], S.x + 140, S.x + S.w - 140), cy = clamp(c[1], S.y + 90, S.y + S.h - 70);
      const rx = Math.min(S.w * .40, 330), ry = Math.min(S.h * .38, 230);
      const VW = M12.LAY.W || innerWidth; const pos = tags.map(tg => { const hw = (tg.d.offsetWidth || 120) / 2 + 6; return [clamp(cx + rx * Math.cos(tg.ang), hw, VW - hw), clamp(cy - ry * Math.sin(tg.ang), S.y + 24, S.y + S.h - 20)]; });
      const on = rm() ? -1 : Math.floor((performance.now() - t0) / 800) % tags.length;
      tags.forEach((tg, i) => {
        const p = pos[i], a = M12.stage.project(tg.at);
        tg.d.style.left = p[0] + 'px'; tg.d.style.top = p[1] + 'px';
        tg.d.classList.toggle('on', on < 0 || i === on || (i + tags.length - 1) % tags.length === on);
        if (a) { tg.ld.setAttribute('x1', p[0]); tg.ld.setAttribute('y1', p[1]); tg.ld.setAttribute('x2', a[0]); tg.ld.setAttribute('y2', a[1]); tg.dot.setAttribute('cx', a[0]); tg.dot.setAttribute('cy', a[1]); }
        /* arc from this tag to the next, bowing outwards from the centre */
        const q = pos[(i + 1) % tags.length], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, ox = mx - cx, oy = my - cy, L = Math.hypot(ox, oy) || 1;
        const bx = mx + ox / L * 46, by = my + oy / L * 46, sh = (u, A, Bp) => [A[0] + (Bp[0] - A[0]) * u, A[1] + (Bp[1] - A[1]) * u];
        const A = sh(.22, p, [bx, by]), B = sh(.22, q, [bx, by]);
        arcs[i].setAttribute('d', `M${A[0].toFixed(1)},${A[1].toFixed(1)} Q${bx.toFixed(1)},${by.toFixed(1)} ${B[0].toFixed(1)},${B[1].toFixed(1)}`);
        arcs[i].classList.toggle('on', on < 0 || i === on);
      });
      return !rm();
    });
    ctx.onLeave(() => { off && off(); ov.remove(); });
    return ov;
  }

  /* ---------- the coupling grid (design structure matrix) ---------- */
  function dsm() {
    const D = ['Aero', 'Drag', 'Weight', 'Mission', 'Cycle'];
    const X = { '0,1': 1, '1,2': 1, '0,2': 1, '1,3': 1, '2,3': 1, '3,4': 1, '4,0': 1, '3,0': 1 }; /* row feeds column */
    let html = '<table class="p3dsm"><caption class="hint">Each row feeds the columns marked with a dot. Dots below the diagonal are feedback: the loop.</caption><tr><th></th>' + D.map(d => `<th scope="col">${d}</th>`).join('') + '</tr>';
    D.forEach((r, i) => { html += `<tr><th scope="row">${r}</th>` + D.map((c, j) => i === j ? `<td class="diag">${r}</td>` : `<td class="${X[i + ',' + j] ? 'x' : ''}">${X[i + ',' + j] ? '●' : ''}</td>`).join('') + '</tr>'; });
    return h(html + '</table>');
  }

  /* ---------- maths: a running mean that settles ---------- */
  function convergence(body) {
    const f = P3.mdoFacts(), S = MD.samples(MD.SIG0, 2000), vals = [];
    for (const s of S) { const r = P.engine(13.25, 1.44, s, true); if (r) vals.push(r.fuel); }
    const run = []; let sum = 0, sq = 0; vals.forEach((v, i) => { sum += v; sq += v * v; const n = i + 1, mu = sum / n, sd = n > 1 ? Math.sqrt(Math.max(0, (sq - n * mu * mu) / (n - 1))) : 0; if (n >= 5) run.push([n, mu, sd / Math.sqrt(n)]); });
    const last = run[run.length - 1];
    const ch = UI.chart({ title: 'The Monte Carlo mean settles like 1/√N', unit: 'kg', aspect: .58, minH: 200, maxH: 300, x: { min: 0, max: 2000, label: 'number of worlds, N', ticks: [0, 400, 1000, 2000] }, y: { min: last[1] - 120, max: last[1] + 120, fmt: v => fmtInt(Math.round(v)) }, pad: { l: 60, r: 14, t: 14, b: 40 },
      draw(g) { g.area(run.map(p => [p[0], p[1] + p[2]]), run.map(p => [p[0], p[1] - p[2]]), 'hot', .2); g.line(run.map(p => [p[0], p[1]]), { color: 'hot', width: 2.5 }); g.vline(400, { color: 'ink3' }); const at = run.find(p => p[0] === 400); if (at) g.text(`N = 400: ±${Math.round(at[2])} kg`, 420, at[1] + at[2] + 20, { color: 'ink', weight: 600, halo: true }); },
      summary: () => `After 400 worlds the mean is ${fmtInt(Math.round(run.find(p => p[0] === 400)[1]))} kg, uncertain by about ${Math.round(run.find(p => p[0] === 400)[2])} kg; after 2,000 by about ${Math.round(last[2])} kg.` });
    body.appendChild(ch.el);
  }

  M12.concept('n13', {
    scene: 'A', pose: 'hero', wait: true, refs: 5,
    nudge: 'That is the whole map. Open the notebooks and do it for real, or go back to the knowledge tree.',
    parts: {
      hook: {
        h1: 'The best parts do not make the best machine.',
        like: 'Ask five brilliant musicians each to play their best solo, all at once. You do not get the best song.',
        body: 'Give the fan team a free hand and they build a huge, superb fan. The nacelle team inherits a huge, draggy casing. The wing team has to lift it all. Each part is the best it can be and the aircraft burns more fuel than before. You saw this happen in the geared-fan lesson. The cure is to design everything at once, with one score that everyone shares.',
        state: ctx => ({ bpr: ctx.mem.pickB || 13.4, showScale: false, gearOpen: false, flow: true }), pose: 'hero', labels: ['fan', 'nacelle'],
        instr(ctx, host) { if (ctx.wide()) teams(ctx, host); },
        mount(ctx, host) { if (!ctx.wide()) teams(ctx, host); }
      },
      intuition: {
        steps: [
          { h1: 'A landscape with one lowest point. Find it.', instrWide: true,
            body: 'Every point on the map is a whole engine on a whole aircraft, flown on a 3,000 km trip. Colour is fuel: darker is less. Drag the orange dot and the engine on the stage changes shape with it.',
            state: () => ({ bpr: P3.capMem.B, showScale: false, gearOpen: false }), pose: 'hero', labels: ['fan', 'nacelle'],
            instr(ctx, host) { const c = ctx.mem.ctl1 = ctx.wide() ? el('div') : null; P3.mdoTool(host, { mode: 'land', live: ctx.live, ctlHost: c, mapFirst: !ctx.wide() }); if (!ctx.wide()) host.appendChild(h(HINT1)); },
            mount(ctx, host) {
              if (ctx.mem.ctl1) host.appendChild(ctx.mem.ctl1);
              if (ctx.wide()) host.appendChild(h(HINT1));
            }, next: 'Next: shake it' },
          { h1: 'Now admit you might be wrong.',
            like: 'Leaving for the airport, you do not plan for average traffic. You plan so that you still make the flight on a bad day.',
            body: 'That landscape was drawn from guesses: how much the nacelle drags, what the engine will weigh, how good the fan turns out. Each guess could be off. Shake them, and the landscape wobbles.',
            state: () => ({ bpr: P3.capMem.B, showScale: false, gearOpen: false }), pose: 'hero', labels: ['fan'], instrWide: true,
            instr(ctx, host) { const c = ctx.mem.ctl2 = ctx.wide() ? el('div') : null; P3.mdoTool(host, { mode: 'shake', live: ctx.live, ctlHost: c }); if (!ctx.wide()) host.appendChild(h(HINT2)); },
            mount(ctx, host) {
              if (ctx.mem.ctl2) host.appendChild(ctx.mem.ctl2);
              if (ctx.wide()) host.appendChild(h(HINT2));
            } }
        ]
      },
      engine: {
        h1: 'Everyone’s output is someone else’s input.',
        body: 'Bigger fan → more drag and weight → more thrust needed → more airflow → bigger fan. This loop is why you cannot optimise one box at a time. Engineers call it a coupled system.',
        state: { bpr: 13.36, showScale: false, gearOpen: false, nacGlass: false }, pose: 'hero', labels: [],
        mount(ctx, host) {
          const m = ctx.mem; tagsOverlay(ctx);
          const tg = UI.toggle({ label: 'Diagram view', value: !!m.dsm, onChange: v => { m.dsm = v; box.hidden = !v; } });
          const box = el('div'); box.appendChild(dsm()); box.hidden = !m.dsm;
          host.append(tg.el, box);
          host.appendChild(h('<div class="ecard"><p class="et">Real tools</p><p class="es">NASA OpenMDAO · pyCycle</p><p class="eb">NASA’s open-source OpenMDAO framework and its pyCycle engine model do this with hundreds of variables, using exact derivatives so the optimiser knows which way is downhill in every direction at once. You will use both ideas in the notebook.</p></div>'));
        }
      },
      maths: {
        title: 'Optimise, then admit what you don’t know',
        sheet(ctx, body) {
          const f = P3.mdoFacts(), S = MD.samples(MD.SIG0), st = MD.stats(13.25, 1.44, S);
          sec(body, 'Step 1 · Say what you want', UI.eq({ words: 'minimise mission fuel by varying the design, without breaking the limits.', eq: 'minimise <span class="sym" data-k="f">f</span>(<span class="sym" data-k="x">x</span>) subject to <span class="sym" data-k="g">g</span>(x) ≤ 0', keys: { f: 'mission fuel, kg', x: 'the design: bypass ratio and fan pressure ratio', g: 'limits: the core jet must stay faster than flight speed; the fan must fit under the wing' } }).el);
          sec(body, 'Step 2 · The loop inside every analysis', UI.eq({ words: 'fan diameter depends on thrust; thrust depends on drag and weight; those depend on diameter. Repeat until it stops changing (fixed-point iteration).', eq: 'F = F<sub>0</sub> + k<sub>n</sub>·(D(F)² − D<sub>ref</sub>²) + m<sub>ref</sub>·((D(F)/D<sub>ref</sub>)<sup>w</sup> − 1)·<span class="frac"><span>g</span><span>L/D</span></span>', so: 'one “analysis” is this whole loop. Every dot on the map costs one.' }).el);
          sec(body, 'Step 3 · Find downhill', UI.eq({ words: 'the gradient points uphill; step the other way.', eq: 'x<sub>k+1</sub> = x<sub>k</sub> − α · ∇f(x<sub>k</sub>)', so: 'finite differences need one extra analysis per variable. The adjoint method gets every derivative for about the cost of one more analysis: that is what makes thousand-variable problems possible.' }).el);
          sec(body, 'Step 4 · Uncertainty', UI.eq({ words: 'replace the fixed guesses by distributions and run N worlds.', eq: 'μ ≈ <span class="frac"><span>1</span><span>N</span></span> Σ f<sub>i</sub> &nbsp;&nbsp; σ ≈ <span class="sqrt"><span class="frac"><span>Σ (f<sub>i</sub> − μ)²</span><span>N − 1</span></span></span> &nbsp;&nbsp; error of μ ≈ <span class="frac"><span>σ</span><span>√N</span></span>' }).el);
          convergence(body);
          sec(body, 'Step 5 · Robust design', UI.eq({ words: 'minimise a cautious score instead of the nominal one.', eq: 'minimise μ + k·σ &nbsp; or &nbsp; P90' }).el);
          const W = UI.worked({ title: 'Worked example (computed live from the model)', steps: [
            ['Deterministic optimum?', `<span class="m">bypass ratio ${f.best.B.toFixed(2)}, fan pressure ratio ${f.best.F.toFixed(3)}: ${kg(f.best.f)}</span>. Engine-only optimum: ${f.eo.B.toFixed(1)}, ${f.eo.F.toFixed(2)}; on the aircraft that design burns ${kg(f.eoInst)}, ${Math.round((f.eoInst / f.best.f - 1) * 100)}% worse.`],
            ['How flat is the valley?', `Every bypass ratio from about <span class="m">${f.flat[0].toFixed(1)} to ${f.flat[1].toFixed(1)}</span> (each with its best fan pressure ratio) is within 0.5% of the best.`],
            ['Monte Carlo at (13.25, 1.44), N = 400?', `<span class="m">μ = ${kg(st.mean)}, σ = ${kg(st.sd)}, P90 = ${kg(st.p90)}</span>`],
            ['Standard error of that mean?', `<span class="m">${Math.round(st.sd)}/√400 = ${(st.sd / 20).toFixed(0)} kg</span>`],
            ['Robust (min-P90) design?', '<span class="m p3rob">computing…</span>'],
            ['What does that difference mean?', '<span class="p3rob2">…</span>']] });
          sec(body, 'Worked example', W.el);
          P3.robustFor(Object.assign({}, MD.SIG0), null, res => { const r = res.p90, nom = MD.stats(13.25, 1.44, S), a = W.el.querySelector('.p3rob'), b = W.el.querySelector('.p3rob2'); if (a) a.innerHTML = `about ${r.B.toFixed(1)}, ${r.F.toFixed(2)}: P90 = ${kg(r.p90)}, ${kg(nom.p90 - r.p90)} better than the nominal design’s P90.`; if (b) b.innerHTML = `${kg(nom.p90 - r.p90)} is about the size of the sampling error (${(nom.sd / 20).toFixed(0)} kg). To be sure the cautious design really is better, compare both on the same 400 worlds (common random numbers), so the noise cancels in the difference. That is what this page does.`; });
          if (M12.paint) M12.paint(body);
        }
      },
      try: { where: 'sheet', title: 'Find the minimum-fuel fan, then make it robust', sub: 'Capstone B. Drag, roll downhill, shake the world.', level: 2, capline: 'The engine on the left takes the shape of your design.',
        state: () => ({ bpr: P3.capMem.B, showScale: false, gearOpen: false }), pose: 'hero',
        sheet(ctx, body) {
          let waited = false; const waitHost = el('div');
          const onTasks = t => { if (t.t1 && !waited) { waited = true; const f = P3.mdoFacts(); waitHost.appendChild(UI.wait({ q: 'The best design sits on a plateau, and what you don’t know is bigger than the plateau.', p: `Any bypass ratio from ${f.flat[0].toFixed(0)} to ${f.flat[1].toFixed(1)} is within half a percent of the optimum. Yet a half-point error in one assumption (the pressure lost in the bypass duct) moves the fuel bill by ${(f.duct * 100).toFixed(1)}%. Hunting the exact optimum is pointless. Knowing your uncertainties, and choosing a design that shrugs them off, is the real job.`, paper: true }).el); } };
          P3.mdoTool(body, { mode: 'full', live: ctx.live, markTry: () => ctx.markTry('n13'), onTasks });
          body.appendChild(waitHost); if (P3.capMem.tasks.t1) onTasks(P3.capMem.tasks);
          const lk = el('p', { cls: 'hint' }, 'This is capstone B. It also lives on its own page: <a href="#capstone-mdo">open the capstone</a>. The notebook <a href="exercises/mdo_bypass_ratio.ipynb">mdo_bypass_ratio.ipynb</a> does it in Python with SciPy, and optionally OpenMDAO.');
          body.appendChild(lk);
          body.appendChild(UI.away({ title: 'Your own bad day.', need: 'a notebook and a journey you make often (school, work, the shops).',
            do: 'For two weeks, write down how long the trip took each time. Then sort the times.', see: 'The average, and the ninth-worst time out of ten: your P90. They differ more than you would guess.',
            why: 'If you must not be late, you plan for the P90, not the average. Engineers do the same with fuel, weight and drag guesses: they design for the bad day.', safety: 'Write it down when you arrive, never while driving, cycling or crossing a road.' }).el);
          if (M12.paint) M12.paint(body);
        } },
      deeper: { where: 'sheet', title: 'What the research is about', level: 5,
        sheet(ctx, body) {
          body.appendChild(h(`<ul class="deep">
            <li><b>Architectures:</b> how to organise the coupled problem. Monolithic (MDF, IDF, SAND) against distributed (CO, BLISS, ATC), and why the monolithic ones with coupled adjoints usually win when derivatives are available.</li>
            <li><b>Derivatives:</b> complex-step differentiation, algorithmic differentiation, and the unified derivatives equation behind OpenMDAO’s total-derivative solver.</li>
            <li><b>Uncertainty:</b> aleatory (it really varies: weather, manufacturing scatter) against epistemic (we do not know yet: a new fan’s efficiency); polynomial chaos and stochastic collocation as cheaper alternatives to Monte Carlo; multi-fidelity estimators; reliability-based design (keep the chance of breaking a limit below a target) against robust design (an insensitive objective).</li>
            <li><b>Global sensitivity (Sobol indices):</b> which uncertainty deserves the next test campaign? In this toy model the answer changes with the design: near the reference fan size, core energy and duct loss dominate and nacelle-drag doubt hardly matters; on a much bigger fan the duct loss takes over and drag and weight doubts appear, because they grow with every step away from the hardware you have data for. That is why open-fan programmes run so many installation tests.</li>
            <li><b>Open problems:</b> coupling high-fidelity CFD and structures into engine-cycle optimisation at acceptable cost; optimising under hundreds of uncertain inputs; certification by analysis.</li></ul>`));
          sec(body, 'Read', h(`<ul class="refs">
            <li>Martins and Ning. <i>Engineering Design Optimization.</i> Cambridge University Press, 2021 (free online).</li>
            <li>Sobieszczanski-Sobieski and Haftka. <i>Multidisciplinary aerospace design optimization: survey of recent developments.</i> Structural Optimization, 1997.</li>
            <li>Gray et al. <i>OpenMDAO: an open-source framework for multidisciplinary design, analysis, and optimization.</i> Structural and Multidisciplinary Optimization, 2019.</li>
            <li>Hendricks and Gray. <i>pyCycle: a tool for efficient optimization of gas turbine engine cycles.</i> Aerospace, 2019.</li>
            <li>Yao et al. <i>Review of uncertainty-based multidisciplinary design optimization methods for aerospace vehicles.</i> Progress in Aerospace Sciences, 2011.</li></ul>`));
        } }
    },
    quiz: [
      { level: 1, q: 'Why not just make every part as good as it can be on its own?', opts: [
        ['Parts affect each other, so the best part can make the whole worse', true, 'A superb, huge fan brings a heavy, draggy casing with it.'],
        ['It would cost too much', false, 'Cost matters, but the physics is the deeper reason.'],
        ['Parts cannot be improved separately', false, 'They can; it just does not guarantee a better aircraft.'],
        ['Regulations forbid it', false, 'No.']] },
      { level: 1, q: '“Designing for a bad day” means…', opts: [
        ['choosing the design that still does well when your guesses turn out wrong', true, 'A slightly cautious design often costs almost nothing on a typical day.'],
        ['assuming everything will go perfectly', false, 'That is designing for the best day.'],
        ['flying only in bad weather', false, 'It is about uncertain assumptions, not the weather forecast.'],
        ['adding as much safety margin as possible', false, 'Margins cost fuel; the aim is the best trade, not the most margin.']] },
      { level: 2, q: 'The engine-only optimum is at bypass ratio 28; the whole-aircraft optimum is at 13. Why the difference?', opts: [
        ['The optimiser made an error', false, 'Both are correct answers to different questions.'],
        ['The engine-only score ignores nacelle drag and weight, which grow with fan size', true, 'Change the score and the valley moves.'],
        ['Bypass ratio 28 is impossible to build', false, 'Open fans go far beyond it.'],
        ['Fuel is cheaper at 13', false, 'Price is not in this model.']] },
      { level: 5, q: 'You estimate a mean from 400 Monte Carlo samples with σ = 157 kg. The standard error of the mean is about…', opts: [
        ['157 kg', false, 'That is the spread of single samples, not of their average.'],
        ['8 kg', true, 'σ/√N = 157/20.'],
        ['0.4 kg', false, 'That would be σ/N.'],
        ['3,140 kg', false, 'That is σ × √N.']] },
      { level: 5, q: 'Two designs’ P90 values differ by 9 kg, with a sampling error of about 8 kg each. The best way to decide which is better without more samples is to…', opts: [
        ['pick the one with the lower number', false, 'The difference is inside the noise.'],
        ['evaluate both designs on the same random samples and compare the differences', true, 'Common random numbers cancel most of the noise in a comparison.'],
        ['halve the number of samples', false, 'That increases the noise.'],
        ['remove the uncertain variables', false, 'Then you are no longer answering the question.']] }
    ]
  });
})();
