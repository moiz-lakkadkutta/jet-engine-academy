/* ================================================================
   n1 · Climate targets & roadmaps (spec §7 n1) · Scene B (phase-1 minimal)
   The "diet plan" wedge chart is this concept's instrument.
   ================================================================ */
(function () {
  const P = window.PHYS, UI = M12.ui, el = M12.el, h = M12.h, fmtInt = M12.fmtInt, clamp = M12.clamp;
  const sec = M12.sec, sbs = t => `<p class="sbody">${t}</p>`, sb = t => h(sbs(t));
  const DEF = { g: .03, e: .015, S: 0, Z: 0, efuel: 0 }; /* start at the predict question's world: no new fuels */

  /* the diet-plan chart + readouts; plan() reads the current dials from mem */
  function dietInstr(ctx, host, o) {
    o = o || {};
    const m = ctx.mem; m.d = m.d || Object.assign({}, DEF);
    let xm = 2050; /* reveal animation: draw up to this year */
    const plan = () => P.dietPlan({ g: m.d.g, e: m.d.e, S: m.d.S, Z: m.d.Z, efuel: m.d.efuel });
    const ro = UI.readouts([
      { id: 't', label: '2050 traffic', fmt: v => '×' + v.toFixed(2), empty: 'guess first' },
      { id: 'v', label: '2050 emissions vs today', fmt: v => (Math.round(v) > 0 ? '+' : Math.round(v) < 0 ? '−' : '') + Math.abs(Math.round(v)) + '%', hl: true, empty: 'guess first' },
      { id: 's', label: 'Clean fuel needed in 2050 (today 2.4 Mt)', unit: 'Mt', empty: 'guess first' }
    ], { row: true });
    const ch = UI.chart({ title: 'The diet plan', unit: 'Mt CO₂ a year', aspect: .82, minH: 220, maxH: 300,
      x: { min: 2025, max: 2050, ticks: [2025, 2030, 2040, 2050] }, y: { min: 0, max: 2100, ticks: [0, 500, 1000, 1500, 2000], fmt: v => fmtInt(v) }, pad: { l: 52, r: 22, t: 18, b: 30 },
      draw(g) {
        const d = plan(), R = d.rows.filter(r => r.y <= xm);
        if (!m.unlocked) { g.line(R.map(r => [r.y, r.base]), { color: 'ink2', dash: [5, 4] }); g.line(R.map(r => [r.y, r.eff]), { color: 'air', width: 3 }); if (xm >= 2050) { g.text('no action', 2049.5, R[R.length - 1].base, { align: 'right', dy: -12, color: 'ink2', halo: true }); g.text('engines only: +43%', 2049.5, R[R.length - 1].eff, { align: 'right', dy: -14, color: 'air', weight: 600, halo: true }); } return; }
        g.area(R.map(r => [r.y, r.base]), R.map(r => [r.y, r.eff]), 'air', .55);
        g.area(R.map(r => [r.y, r.eff]), R.map(r => [r.y, r.saf]), 'saf', .6);
        g.area(R.map(r => [r.y, r.saf]), R.map(r => [r.y, r.rest]), 'h2', .55);
        g.area(R.map(r => [r.y, r.rest]), R.map(r => [r.y, 0]), 'ink3', .35);
        g.line(R.map(r => [r.y, r.base]), { color: 'ink2', dash: [5, 4], width: 1.5 });
        g.hline(950, { color: 'ink3' });
        const L = d.rows[25];
        g.text(`Still to remove: ${fmtInt(L.rest)} Mt`, 2026, Math.min(L.rest * .5 + 60, 1900), { color: 'ink', weight: 600, halo: true });
        if (L.base - L.eff > 140) g.text('efficiency', 2049.5, (L.base + L.eff) / 2, { align: 'right', color: 'ink', halo: true });
        if (L.eff - L.saf > 140) g.text('clean fuel', 2049.5, (L.eff + L.saf) / 2, { align: 'right', color: 'ink', halo: true });
        if (L.saf - L.rest > 90) g.text('H₂ + electric', 2049.5, (L.saf + L.rest) / 2, { align: 'right', color: 'ink', halo: true });
        if (o.target) g.hline(100, { color: 'ok', dash: [2, 3], width: 2 });
      },
      summary: () => { const d = plan(); return `2050: ${fmtInt(d.E2050)} Mt still to remove, traffic ×${d.traffic.toFixed(2)}.`; } });
    host.append(ch.el, ro.el);
    const upd = () => { const d = plan(), hide = !m.unlocked && !m.predicted && !o.target; /* the 2050 numbers would give the predict answer away */
      ro.set('t', hide ? null : d.traffic); ro.set('v', hide ? null : d.vsToday * 100); ro.set('s', hide ? null : d.safMt); ch.redraw(); M12.stage.set({ co2: clamp(d.E2050 / 950, .05, 1.6), saf: m.d.S }); return d; };
    m.dUpd = upd;
    m.dReveal = () => { m.unlocked = false; if (M12.state().rm) { xm = 2050; ch.redraw(); return; } const off = M12.tween(1800, k => { xm = 2025 + 25 * k; ch.redraw(); }); ctx.onLeave(off); };
    m.dRedraw = () => { xm = 2050; ch.redraw(); };
    if (!m.unlocked && !m.predicted) xm = 2025;
    upd();
    return { ch, plan };
  }
  function dials(ctx, host, extra) {
    const m = ctx.mem, d = m.d;
    const u = () => m.dUpd && m.dUpd();
    const pct = v => (v * 100).toFixed(v < .1 ? 1 : 0) + '%';
    host.append(
      UI.slider({ name: 'Growth in flying', min: 0, max: .05, step: .001, value: d.g, fmt: v => pct(v) + ' a year', onInput: v => { d.g = v; u(); extra && extra(); } }).el,
      UI.slider({ name: 'Efficiency gain', min: 0, max: .03, step: .001, value: d.e, fmt: v => pct(v) + ' a year', onInput: v => { d.e = v; u(); extra && extra(); } }).el,
      UI.slider({ name: 'Clean-fuel share in 2050', min: 0, max: 1, step: .01, value: d.S, fmt: v => Math.round(v * 100) + '%', onInput: v => { d.S = v; u(); extra && extra(); } }).el,
      UI.slider({ name: 'Hydrogen and electric share in 2050', min: 0, max: .3, step: .01, value: d.Z, fmt: v => Math.round(v * 100) + '%', onInput: v => { d.Z = v; u(); extra && extra(); } }).el
    );
  }
  const RULES = [
    ['ICAO long-term goal (LTAG), 2022', 'The world’s governments agreed: international aviation aims for net-zero carbon by 2050.', 'Aspirational; no country-by-country quotas.'],
    ['CORSIA (ICAO)', 'Airlines buy offsets or cleaner fuel for international emissions above a baseline.', 'Baseline = 85% of 2019 emissions; first phase 2024–2026 (voluntary for states), second phase 2027–2035.'],
    ['ReFuelEU Aviation (EU law)', 'Fuel suppliers at EU airports must blend in a rising share of clean fuel.', '2% in 2025, 6% in 2030, 20% in 2035, 34% in 2040, 42% in 2045, 70% in 2050; inside that, synthetic e-fuel 1.2% in 2030 rising to 35% in 2050.'],
    ['UK SAF mandate', 'Same idea.', '2% in 2025, 10% in 2030, 22% in 2040, with a cap on fuel from used cooking oil and fats.']
  ];

  M12.concept('n1', {
    scene: 'B', pose: 'cruise',
    wait: true, refs: 4,
    nudge: 'You know the size of the gap. Next: the first lever. Burn less, starting with the fan.',
    parts: {
      hook: {
        h1: 'Every plan starts with a scale.',
        like: 'A diet only works if you know three numbers: what you weigh now, what you want to weigh, and by when.',
        body: 'Aviation’s “weight” is about <b>950 million tonnes</b> of CO₂ a year, about 2.5% of what humanity emits. Its promise is <b>net zero by 2050</b>. And its appetite is growing: the world is on course to fly about twice as much by then.',
        state: { co2: 1, saf: 0, contrail: false, lower: false }, pose: 'cruise', labels: ['co2'],
        instr(ctx, host) {
          const ro = UI.readouts([{ id: 'c', label: 'CO₂ from this flight so far', unit: 'kg', hl: true, delta: false }]);
          host.append(ro.el, h('<p class="hint">At about 2 kg a second: 3.16 kg of CO₂ for every kilogram of fuel burned.</p>'));
          const t0 = performance.now(); ro.set('c', 0);
          ctx.every(250, () => ro.set('c', (performance.now() - t0) / 1000 * 2, { nodelta: true }));
        }
      },
      intuition: {
        h1: 'Four dials, one target.',
        body: 'There are only four ways to shrink the number. Fly less than planned. Burn less per flight. Burn fuel whose carbon came out of the air recently, not out of the ground. Or don’t burn carbon at all. Whatever is left, someone has to pull back out of the sky.',
        state: { contrail: false, lower: false }, pose: 'cruise', labels: ['co2', 'fuel'], instrWide: true,
        instr: (ctx, host) => dietInstr(ctx, host),
        mount(ctx, host) {
          const m = ctx.mem; const box = el('div');
          const unlock = () => { m.unlocked = true; m.dRedraw && m.dRedraw(); box.innerHTML = ''; dials(ctx, box); };
          const pred = UI.predict({ q: 'Engines improve about 1.5% a year. Flying grows about 3% a year. With no new fuels, where are emissions in 2050?', options: ['Down by a third', 'About the same', 'Up by about 40%', 'Double'], correct: 2, done: m.predicted,
            explain: 'Growth compounds, and it compounds faster than efficiency: 1.03 × 0.985 = 1.0146 a year, and 1.0146 multiplied by itself 25 times is <b>1.43</b>.',
            onReveal: () => { if (!m.predicted) { m.predicted = true; m.dUpd && m.dUpd(); m.dReveal && m.dReveal(); } const b = el('button', { type: 'button', cls: 'btn-o' }, `${M12.ico('chev')}<span>Now turn the four dials</span>`); b.onclick = () => { b.remove(); unlock(); }; host.insertBefore(b, box); } });
          host.append(pred.el, box);
          if (m.unlocked) { pred.el.remove(); unlock(); }
        }
      },
      engine: {
        h1: 'What actually comes out of the back.',
        body: 'For every kilogram of kerosene: <b>3.16 kg of CO₂</b> and <b>1.24 kg of water</b>. Those two are fixed by chemistry; no clever engine can change them. A few grams of nitrogen oxides (NOx), made when air gets very hot in the combustor. And a pinch of soot, tiny carbon specks.',
        state: { contrail: false, lower: false, co2: 1 }, pose: 'plume', labels: ['co2', 'contrail', 'nox'], instrWide: true,
        instr(ctx, host) {
          host.appendChild(el('p', { cls: 'mbcap' }, 'Who sets the rules'));
          const list = el('div', { cls: 'rules' });
          RULES.forEach(r => { const row = el('div', { cls: 'rule' }); row.innerHTML = `<button type="button" aria-expanded="false"><span>${r[0]}</span>${M12.ico('chev')}</button><div class="rb"><p>${r[1]}</p><p class="rk">${r[2]}</p></div>`; const b = row.querySelector('button'); b.onclick = () => { const o = !row.classList.contains('open'); row.classList.toggle('open', o); b.setAttribute('aria-expanded', o); }; list.appendChild(row); });
          host.appendChild(list);
        },
        mount(ctx, host) {
          const fb = UI.feedback('info');
          const row = el('div', { cls: 'tgrow' });
          const t1 = UI.toggle({ label: 'Humid, very cold air', value: false, onChange: v => { M12.stage.set({ contrail: v }); say(); } });
          const t2 = UI.toggle({ label: 'Fly 600 m lower', value: false, onChange: v => { M12.stage.set({ lower: v }); say(); } });
          const say = () => { const s = M12.stage.state; fb.set(!s.contrail ? 'Dry air: the water vapour stays invisible.' : s.lower ? 'Out of the cold, humid layer: no lasting contrail, for <b>+2% fuel</b> on this flight.' : 'Ice forms on the soot: a white line that can spread into thin cloud and trap heat.', s.contrail && s.lower); };
          row.append(t1.el, t2.el); host.append(row, fb.el); say();
          const w = UI.wait({ q: 'The white lines may warm the planet about as much as all the CO₂.', p: 'The best estimate so far (Lee and colleagues, 2021) puts the warming effect of contrail clouds at about 57 units against about 34 for all the CO₂ aviation has ever emitted, with large error bars. Only a few percent of flights make most of it. In airline trials in 2023 and 2025, re-routing those flights slightly cut visible contrails by more than half for little or no extra fuel.',
            show: () => { t1.set(true, true); ctx.after(1600, () => t2.set(true, true)); } });
          host.appendChild(w.el);
        }
      },
      maths: {
        title: 'Three numbers and a compound interest',
        sheet(ctx, body) {
          sec(body, 'Step 1 · CO₂ from fuel', UI.eq({ words: 'carbon atoms in the fuel leave as CO₂, and each one picks up two oxygen atoms from the air.', eq: 'C<sub>12</sub>H<sub>23</sub> (167 g/mol) → 12 CO<sub>2</sub> (12 × 44 = 528 g) &nbsp; ⇒ &nbsp; <span class="frac"><span>528</span><span>167</span></span> = 3.16 kg CO<sub>2</sub> per kg', so: 'the exhaust is heavier than the fuel, because most of it came from the air.' }).el);
          sec(body, 'Step 2 · Your seat', UI.eq({ eq: 'fuel per seat = 2.4 kg per 100 km × distance', so: 'London to New York, 5,570 km: 2.4 × 55.7 = <b>134 kg</b> of fuel, × 3.16 = <b>423 kg</b> of CO₂. About 400 kg, one way.' }).el);
          sec(body, 'Step 3 · Compounding', UI.eq({ eq: 'E(y) = E<sub>0</sub> · ((1 + <span class="sym" data-k="g">g</span>)(1 − <span class="sym" data-k="e">e</span>))<sup><span class="sym" data-k="n">n</span></sup>', keys: { g: 'growth in flying per year (3%)', e: 'efficiency gain per year (1.5%)', n: 'years from now (25)' }, so: '(1.03 × 0.985)<sup>25</sup> = 1.435. Efficiency alone leaves emissions 43% higher, not lower.' }).el);
          sec(body, 'Step 4 · Clean fuel', UI.eq({ words: 'clean fuel (SAF) still makes CO₂ when it burns. The saving is over its whole life: the carbon was taken from the air shortly before.', eq: 'net factor = 1 − <span class="sym" data-k="s">s</span> · <span class="sym" data-k="L">L</span>', keys: { s: 'clean-fuel share', L: 'life-cycle saving, about 0.7 (0.8 to 0.9 for the best pathways)' }, so: '65% SAF at L = 0.7 cuts emissions by 45%, not 65%.' }).el);
          sec(body, 'Worked example to the end', UI.worked({ steps: [
            ['Growth and efficiency?', '<span class="m">950 Mt × 1.435 = 1,363 Mt</span>'],
            ['Then 65% clean fuel at 0.7?', '<span class="m">× (1 − 0.65 × 0.7) = 743 Mt</span>'],
            ['Then 5% hydrogen and electric?', '<span class="m">× (1 − 0.05) = 706 Mt</span>']], answer: '706 Mt still to deal with in 2050. That gap is why this module exists.' }).el);
        }
      },
      try: {
        h1: 'Get “Still to remove” under 100 Mt.',
        body: 'Without cutting growth below 2% a year. Every dial has a price; the feedback names it.', level: 2,
        state: { contrail: false, lower: false }, pose: 'cruise', labels: ['co2', 'fuel'], instrWide: true,
        instr: (ctx, host) => { ctx.mem.unlocked = true; dietInstr(ctx, host, { target: true }); },
        mount(ctx, host) {
          const m = ctx.mem; m.unlocked = true;
          const goal = UI.goal('Still to remove under <b>100 Mt</b> in 2050, with growth at least <b>2%</b> a year.');
          const fb = UI.feedback('target');
          const hv = el('div'); const eRo = UI.readouts([{ id: 'w', label: 'Electricity for e-fuel', unit: 'TWh a year' }], { row: true });
          const check = () => {
            const d = P.dietPlan(m.d), ok = d.E2050 < 100 && m.d.g >= .0199; goal.done(ok); if (pinRo) { pinRo.set('r', d.E2050); pinRo.set('g', m.d.g * 100); }
            if (ok) { fb.set(`Your recipe: growth ${(m.d.g * 100).toFixed(1)}%, efficiency ${(m.d.e * 100).toFixed(1)}% a year, ${Math.round(m.d.S * 100)}% clean fuel, ${Math.round(m.d.Z * 100)}% hydrogen and electric. The industry roadmap (IATA) leans on clean fuel for about 65% of the cut, new technology about 13%, operations about 3%, offsets and removals about 19%.`, true); ctx.markTry('n1'); }
            else if (m.d.g < .0199) fb.set('That works by flying less than people want to. The goal keeps growth at 2% or more.');
            else if (d.safMt > 50) fb.set(`You are asking for <b>${fmtInt(d.safMt)} Mt</b> of clean fuel in 2050. The world made 2.4 Mt in 2026. Still to remove: ${fmtInt(d.E2050)} Mt.`);
            else fb.set(`Still to remove: <b>${fmtInt(d.E2050)} Mt</b>. Which dial is cheapest to turn further?`);
            const tw = d.safMt * (m.d.efuel || 0) * 25; eRo.set('w', tw);
            hint.innerHTML = tw > 0 ? `Your plan needs <b>${fmtInt(tw)} TWh</b> a year, about ${tw > 15000 ? 'half' : tw > 7000 ? 'a third' : tw > 3000 ? 'a tenth' : 'a small slice'} of today’s world electricity (about 30,000 TWh).` : 'Make some of the clean fuel from electricity, water and captured CO₂ (e-fuel, 25 kWh per kg).';
          };
          const hint = el('p', { cls: 'hint' });
          /* goal, then the dials, then what they did; on phone/pane the number is pinned above the dials */
          const pinRo = ctx.wide() ? null : UI.readouts([{ id: 'r', label: 'Still to remove in 2050', unit: 'Mt', hl: true }, { id: 'g', label: 'Growth', fmt: v => v.toFixed(1) + '% a year' }], { row: true });
          if (pinRo) ctx.pin(pinRo.el);
          /* the headline already states the goal: the goal card would repeat it and push the dials below the fold */
          dials(ctx, host, check);
          host.append(fb.el);
          hv.append(UI.slider({ name: 'E-fuel share of the clean fuel', min: 0, max: 1, step: .01, value: m.d.efuel || 0, fmt: v => Math.round(v * 100) + '%', onInput: v => { m.d.efuel = v; check(); } }).el, eRo.el, hint);
          host.appendChild(UI.fold(3, hv, 'Harder: pay the electricity bill (Advanced)'));
          check();
        }
      },
      deeper: { where: 'sheet', title: 'What the research is about', level: 4,
        sheet(ctx, body) {
          body.appendChild(h(`<ul class="deep">
            <li><b>Fuel pathways.</b> HEFA (hydroprocessed fats and oils: today’s main route, limited by how much waste oil exists); alcohol-to-jet (ethanol or isobutanol upgraded to kerosene); gasification + Fischer–Tropsch (wastes or residues to syngas to fuel); power-to-liquid or e-SAF (green hydrogen + captured CO₂: nearly unlimited feedstock, very large electricity demand). Most are approved for blends up to 50%; engines have flown on 100% in tests.</li>
            <li><b>Status, late 2026:</b> production about 1 Mt in 2024, 1.9 Mt in 2025, about 2.4 Mt in 2026 (0.8% of jet fuel), forecast about 3.2 Mt in 2027. The 2050 roadmaps need about 500 Mt. SAF costs about two to five times fossil jet fuel.</li>
            <li><b>Open problems:</b> how to weigh a short, strong effect (contrails, hours) against a weak, long one (CO₂, centuries): the answer changes with the metric (GWP100, GTP, GWP*). How well can contrail regions be forecast a few hours ahead? Lean-burn engines and SAF both cut soot: do fewer, larger ice crystals mean less warming? What do hydrogen engines’ soot-free, water-rich plumes do?</li></ul>`));
          body.appendChild(UI.status('saf', 'Clean-fuel status').el);
          body.appendChild(UI.status('contrails', 'Contrail trials').el);
          sec(body, 'Read', h(`<ul class="refs">
            <li>Lee et al. <i>The contribution of global aviation to anthropogenic climate forcing for 2000 to 2018.</i> Atmospheric Environment, 2021.</li>
            <li>ICAO. <i>Report on the feasibility of a long-term aspirational goal (LTAG).</i> 2022.</li>
            <li>Grewe et al. <i>Evaluating the climate impact of aviation emission scenarios towards the Paris Agreement including COVID-19 effects.</i> Nature Communications, 2021.</li>
            <li>Dray et al. <i>Cost and emissions pathways towards net-zero climate impacts in aviation.</i> Nature Climate Change, 2022.</li></ul>`));
        } }
    },
    quiz: [
      { level: 1, q: 'Burning 1 kg of jet fuel makes about how much CO₂?', opts: [
        ['0.3 kg', false, 'That would mean most of the carbon vanished. Every carbon atom leaves as CO₂.'],
        ['1 kg', false, 'Natural guess, but the CO₂ also contains oxygen taken from the air, so it outweighs the fuel.'],
        ['3.2 kg', true, 'Each carbon atom (12 units) leaves with two oxygen atoms (32 units). The exhaust weighs more than the fuel.'],
        ['10 kg', false, 'Too much: fuel is about 86% carbon, and CO₂ is 44/12 times heavier than its carbon. 0.86 × 3.67 ≈ 3.2.']] },
      { level: 1, q: 'Engines get 1.5% more efficient each year and flying grows 3% each year. After 25 years, total emissions are…', opts: [
        ['lower', false, 'Efficiency loses the race: 1.03 × 0.985 is still more than 1.'],
        ['unchanged', false, 'They would only cancel if the two rates were nearly equal.'],
        ['about 40% higher', true, '1.0146 compounded 25 times is 1.43.'],
        ['three times higher', false, 'That is roughly what would happen with 4.5% growth and no efficiency gain at all.']] },
      { level: 2, q: 'A flight uses 50% SAF with a 70% life-cycle saving. Its net CO₂ falls by…', opts: [
        ['70%', false, 'Only if all the fuel were SAF.'],
        ['50%', false, 'Only if SAF had zero life-cycle emissions.'],
        ['35%', true, '0.5 × 0.7 = 0.35. Share times saving.'],
        ['0%, SAF still emits CO₂ at the tailpipe', false, 'It does emit CO₂, but that carbon was taken out of the air recently, so the net addition is smaller.']] },
      { level: 3, q: 'Why can a small change of altitude matter so much for climate?', opts: [
        ['Engines are far more efficient 600 m lower', false, 'They are slightly less efficient there. The benefit is not about fuel.'],
        ['Long-lived contrails form only in thin layers of cold, humid air; leaving the layer stops them', true, 'A few percent of flights make most of the contrail warming, so targeted small diversions go a long way.'],
        ['CO₂ dissolves faster at lower altitude', false, 'CO₂ mixes through the whole atmosphere wherever it is emitted.'],
        ['It doesn’t; contrails are harmless water', false, 'They are water ice, and at night especially they trap heat like thin cirrus cloud.']] },
      { level: 4, q: 'CORSIA’s baseline is…', opts: [
        ['zero emissions from 2027', false, 'That is the 2050 aspiration, not CORSIA.'],
        ['85% of 2019 international emissions; growth above it must be offset', true, 'Set in 2022 and applied from 2024 to 2035.'],
        ['each airline’s own 2010 emissions', false, 'The baseline is sector-wide and tied to 2019.'],
        ['a fuel-efficiency standard for new aircraft', false, 'That is ICAO’s separate CO₂ standard for aeroplane types.']] }
    ]
  });
})();
