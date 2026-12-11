/* ================================================================
   n4 · Hybrid-electric propulsion (spec §7 n4) · Scene B
   Try it is the compact capstone A tool (n4-capstone.js)
   ================================================================ */
(function () {
  const P = window.PHYS, P2 = window.P2, K = window.P2K, UI = M12.ui, el = M12.el, h = M12.h, fmtInt = M12.fmtInt, sec = M12.sec;
  const sb = K.sb;

  M12.glossary([
    ['Parallel hybrid', 'A turbine and an electric motor both drive the same propeller shaft.', 'n4'],
    ['Series hybrid', 'A turbine drives only a generator; electric motors turn the propellers.', 'n4'],
    ['Turboelectric', 'A series hybrid with no battery: an electric gearbox between turbine and propellers.', 'n4'],
    ['Hybridisation of power', 'φ or H_P: the share of the push that is electric.', 'n4'],
    ['Crossover range', 'The trip length beyond which carrying a battery costs more fuel than it saves.', 'n4']
  ]);

  /* ---------- hook gauge ---------- */
  function gauge(host) {
    const g = el('div', { cls: 'p2gauge keep', role: 'img' });
    g.innerHTML = '<div class="gl"><span>Power used</span><b>100%</b></div><div class="gt"><i></i><em style="left:45%"></em></div><p class="gc">Take-off</p>';
    host.appendChild(g);
    return v => { g.querySelector('b').textContent = Math.round(v * 100) + '%'; g.querySelector('i').style.width = (v * 100).toFixed(1) + '%'; g.querySelector('.gc').textContent = v > .9 ? 'Take-off: the engine flat out' : v > .5 ? 'Climbing…' : 'Cruise needs less than half.'; g.setAttribute('aria-label', 'Power used ' + Math.round(v * 100) + ' percent'); };
  }

  /* ---------- intuition A: Share the load ---------- */
  function shareInstr(ctx, host) {
    const m = ctx.mem;
    const ro = UI.readouts([
      { id: 't', label: 'Turbine, of the old size', unit: '%' },
      { id: 'm', label: 'Motor', unit: 'kW', fmt: v => fmtInt(Math.round(v / 10) * 10) },
      { id: 'e', label: 'Battery energy', unit: 'kWh' },
      { id: 'b', label: 'Battery mass, about', unit: 'kg', fmt: v => fmtInt(Math.round(v / 10) * 10), hl: true },
      { id: 'c', label: 'Turbine load in cruise (was 45%)', unit: '%' }
    ], ctx.phone() ? { row: true } : undefined);
    m.sro = ro; host.appendChild(ro.el);
    if (!ctx.phone()) host.appendChild(h('<p class="p2big">Straw: from fuel, through the turbine. Violet: from the battery, through the motor.</p>'));
    m.supd && m.supd(m.turb);
  }
  function shareMount(ctx, host) {
    const m = ctx.mem; if (m.turb == null) m.turb = 1;
    const fb = UI.feedback('bulb');
    const pf = K.profile({ value: m.turb, summary: v => v >= .99 ? 'Drag the orange line down: everything above it must come from the battery.' : `Turbine sized at ${Math.round(v * 100)}% of take-off power. The violet slice is the battery’s job.`,
      onInput: v => { m.turb = v; m.supd(v); if (v < .9 && !m.shared) { m.shared = true; ctx.markTry('n4-share'); } } });
    m.supd = v => {
      const s = P2.shareLoad(v); const ro = m.sro;
      if (ro) { ro.set('t', v * 100); ro.set('m', s.motor); ro.set('e', s.EkWh); ro.set('b', s.mass); ro.set('c', s.cruiseLoad * 100); }
      M12.stage.set({ turb: .55 + .45 * v, motorKW: Math.max(60, s.motor), battKg: s.mass });
      if (v < .9) fb.set('The turbine got smaller and now works closer to its favourite setting in cruise. The price is <b>' + fmtInt(Math.round(s.mass / 10) * 10) + ' kg</b> of battery that rides along all the way. Is that a good trade? It depends on how far you fly. Hold that thought.', false);
      else fb.set('', false); /* the chart's own line says what to do; no second copy here */
      fb.el.hidden = v >= .9;
    };
    host.append(pf.el, fb.el);
    m.supd(m.turb);
  }

  /* ---------- intuition B: four ways to wire it ---------- */
  const MODES = [
    ['parallel', 'Parallel', 'Two sources push the same shaft. Simple, light, the motor helps when needed.'],
    ['series', 'Series', 'The turbine never touches a propeller. It runs at its best speed all the time, but every watt is converted twice.'],
    ['turbo', 'Turboelectric', 'An electric gearbox the length of the aircraft. No battery weight; the win must come from where you can put the propulsors (next lesson).'],
    ['elec', 'All-electric', 'Nothing burns. Everything depends on the battery.']
  ];
  const LAB = { parallel: ['motor', 'turbine', 'battery', 'gearbox'], series: ['tailT', 'gen', 'motor', 'battery'], turbo: ['tailT', 'gen', 'motor', 'cable'], elec: ['battery', 'inverter', 'motor'] };
  function wireInstr(ctx, host) {
    const ro = UI.readouts([{ id: 'e', label: 'Chain efficiency', unit: '%', dec: 0, hl: true }]);
    const note = el('p', { cls: 'p2big', 'aria-live': 'polite' });
    host.append(ro.el, note);
    ctx.mem.wro = (mode) => { const c = P2.CHAIN[mode]; ro.set('e', c.eff * 100); note.innerHTML = `<b>${c.label}</b>. ${c.note}`; };
    ctx.mem.wro(ctx.mem.mode || 'parallel');
  }
  function wireMount(ctx, host) {
    const m = ctx.mem; m.mode = m.mode || 'parallel';
    const line = el('p', { cls: 'fb keep', 'aria-live': 'polite' }, `${M12.ico('info')}<span></span>`);
    const sch = K.schematic(); const sw = el('div'); sw.appendChild(sch.el); sw.hidden = !m.diag;
    const set = v => { m.mode = v; line.querySelector('span').textContent = MODES.find(x => x[0] === v)[2]; sch.set(v);
      M12.stage.set(K.B({ pt: v, xray: true, battKg: v === 'elec' ? 4000 : v === 'turbo' ? 0 : 900, motorKW: v === 'parallel' ? 1100 : 1800, turb: v === 'parallel' ? .8 : 1 })); M12.stage.labels(LAB[v]); M12.stage.pose('xray', { force: true }); /* series/turbo need a wider view */
      m.wro && m.wro(v); if (!m.wired) { m.wired = {}; } m.wired[v] = true; if (Object.keys(m.wired).length >= 3) ctx.markTry('n4-wire'); };
    const seg = UI.seg({ label: 'Power-train layout', value: m.mode, options: MODES.map(x => [x[0], ctx.phone() ? x[1].replace('Turboelectric', 'Turbo').replace('All-electric', 'Electric') : x[1]]), onChange: set });
    const tg = UI.toggle({ label: 'Diagram view', value: !!m.diag, onChange: v => { m.diag = v; sw.hidden = !v; } });
    const row = el('div', { cls: 'tgrow' }); row.appendChild(tg.el);
    host.append(seg.el, line, row, sw);
    set(m.mode);
  }

  /* ---------- Try it (compact capstone) ---------- */
  function tryIt(ctx, body) {
    body.appendChild(sb('A 50-seat turboprop. Choose how much of the cruise power is electric, how good the battery is, and how far you fly. The baseline is the same aircraft with no battery. Four questions below are checked as you go.'));
    window.P2CAP.tool(body, { compact: true, ctx });
    const row = el('div', { cls: 'p2row' });
    const full = el('button', { type: 'button', cls: 'btn-os' }, `${M12.ico('flask')}<span>Open the full trade study</span>`);
    full.addEventListener('click', () => M12.openPage({ page: 'capstone', id: 'capstone-hybrid' }));
    const nb = el('a', { cls: 'btn-os', href: 'exercises/hybrid_trade_study.ipynb' }, `${M12.ico('book')}<span>The notebook</span>`);
    row.append(full, nb); body.appendChild(row);
    body.appendChild(K.note('Simple model for learning (§6.5): one cruise segment at a constant power split, fuel-only reserves, linear structural growth. It reproduces the published trends, not any one aircraft.'));
  }

  M12.concept('n4', {
    scene: 'B', pose: 'xray',
    wait: true, refs: 4,
    nudge: 'Electric power can go anywhere a cable can. So why keep two big propulsors? Spread them out.',
    parts: {
      hook: {
        h1: 'Your engine is the wrong size for most of the trip.',
        like: 'A hybrid car’s small engine hums along at its happiest speed while the battery handles the sprints.',
        body: 'An airliner needs full power for about two minutes at take-off. To have it, it carries engines more than twice as big as cruise needs, and then flies for hours with them throttled back. What if a motor and a battery covered the sprint, and the engine could be sized for the marathon?',
        state: K.B({ trails: true, pt: 'conv', xray: true }), pose: 'cruise', labels: ['turbine', 'prop'],
        mount(ctx, host) {
          const set = gauge(host); set(1);
          if (M12.state().rm) { set(.45); return; }
          ctx.after(600, () => { const off = M12.tween(900, k => set(1 - .15 * k)); ctx.onLeave(off); });
          ctx.after(1700, () => { const off = M12.tween(1600, k => set(.85 - .4 * (k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2))); ctx.onLeave(off); });
        }
      },
      intuition: {
        steps: [
          { h1: 'Who does which part of the work?',
            body: 'One short flight: two minutes of take-off at full power, a climb at 85%, a long cruise at 45%, a gentle descent. The orange line is the turbine’s size; everything above it must come from a motor and battery.',
            state: ctx => K.B({ pt: 'parallel', xray: true, turb: .55 + .45 * (ctx.mem.turb == null ? 1 : ctx.mem.turb), motorKW: 300, battKg: 0 }), pose: 'xray', labels: ['turbine', 'motor', 'battery'],
            instr: shareInstr, mount: shareMount, next: 'Next: four ways to wire it' },
          { h1: 'Four ways to wire it.',
            body: 'Where the energy comes from, and what it passes through on the way to the propeller, decides how much survives. Every box on the way loses a little.',
            state: K.B({ pt: 'parallel', xray: true }), pose: 'xray',
            instr: wireInstr, mount: wireMount }
        ]
      },
      engine: {
        h1: 'Flying testbeds, right now.',
        body: 'Three programmes, three bets. Tap one to read it.',
        state: K.B({ pt: 'parallel', xray: true, turb: .8, motorKW: 1000, battKg: 900, lt: { motor: 'Motor on the gearbox: boost, or generate', battery: 'Battery under the floor: close to the centre of gravity', turbine: 'Turbine: sized for cruise' } }),
        pose: 'xray', labels: ['motor', 'battery', 'turbine'],
        mount(ctx, host) {
          host.appendChild(K.chips([
            { chip: 'RTX', title: 'RTX hybrid-electric demonstrator', sub: 'Ground test, 2026', body: 'A turboprop engine plus a 1 MW motor on one propeller of a Dash 8-100, aiming for up to 30% better fuel efficiency. The flight-standard system is in ground test in 2026. This is the parallel “boost” bet: a smaller turbine, helped at take-off.', on: () => M12.stage.labels(['motor', 'turbine', 'gearbox']) },
            { chip: 'GE + NASA', title: 'GE Aerospace and NASA, Saab 340B', sub: 'Flown at altitude, 2026', body: 'A megawatt-class hybrid-electric power train flew at altitude, with the motor both driving the propeller and charging the battery. The longest hybrid flight lasted more than two hours. The same motor can restart the turbine or windmill-charge on descent.', on: () => M12.stage.labels(['motor', 'battery', 'prop']) },
            { chip: 'Heart X1', title: 'Heart Aerospace X1 → ES-30', sub: 'First flight August 2026', body: 'The X1 demonstrator is the stepping stone to the 30-seat hybrid ES-30: battery-only for short hops, with turbogenerators to stretch the range.', on: () => M12.stage.labels(['battery', 'motor']) }
          ]).el);
        }
      },
      maths: {
        title: 'A range equation with a battery in it',
        sheet(ctx, body) {
          body.appendChild(sb('Two numbers describe any hybrid. <b>Hybridisation of power</b>, H<sub>P</sub> = P<sub>electric</sub>/P<sub>total</sub>: how much of the push is electric. <b>Hybridisation of energy</b>, H<sub>E</sub> = E<sub>battery</sub>/E<sub>total</sub>: how much of the trip’s energy came from the battery. A car-style “boost” hybrid has high H<sub>P</sub> and tiny H<sub>E</sub>.'));
          sec(body, 'Step 1 · Power to cruise', UI.eq({ words: 'lift equals weight; drag is weight divided by L/D; power is drag times speed, divided by propeller efficiency.', eq: '<span class="sym" data-k="P">P</span> = m · g · V / ((<span class="sym" data-k="LD">L/D</span>) · <span class="sym" data-k="eta">η<sub>prop</sub></span>)',
            keys: { P: 'cruise shaft power, W', LD: 'lift-to-drag ratio: 16 here', eta: 'propeller efficiency: 0.85' } }).el);
          sec(body, 'Step 2 · Fuel per metre', UI.eq({ words: 'the turbine supplies the share (1 − φ) of that power and burns c kg of fuel per joule. The aircraft gets lighter only through fuel.', eq: 'dm/dx = −(1 − <span class="sym" data-k="phi">φ</span>) · m · g · <span class="sym" data-k="c">c</span> / ((L/D) · η<sub>prop</sub>)', keys: { phi: 'share of cruise power that is electric', c: 'fuel per joule of shaft work: 0.279 kg/kWh' } }).el);
          sec(body, 'Step 3 · Integrate over the range R', UI.eq({ eq: 'm<sub>end</sub> = m<sub>start</sub> · exp(−(1 − φ) · g · c · R / ((L/D) · η<sub>prop</sub>))', so: 'with φ = 0 this is the Breguet range equation you met in c9.' }).el);
          sec(body, 'Step 4 · The battery', UI.eq({ words: 'the battery supplies the share φ. It never gets lighter.', eq: 'E<sub>b</sub> = (φ/<span class="sym" data-k="ee">η<sub>e</sub></span>) · (g/((L/D)·η<sub>prop</sub>)) · ∫m dx, &nbsp; m<sub>b</sub> = E<sub>b</sub> / (<span class="sym" data-k="eb">e<sub>b</sub></span> · DoD)', keys: { ee: 'battery to shaft: 0.90', eb: 'pack specific energy, Wh/kg' } }).el);
          sec(body, 'Step 5 · Close the loop', sb('Battery and motors add mass; more mass needs more structure (κ = 0.35 kg per kg), more power, more fuel, more battery. Repeat until the take-off mass stops changing. If it never stops, the aircraft cannot exist.'));
          const b = P.hybrid(0, 250, 400, 4750, 250), y = P.hybrid(.2, 250, 400, 4750, 250), y50 = P.hybrid(.2, 250, 400, 4750, 50), b50 = P.hybrid(0, 250, 400, 4750, 50);
          sec(body, 'Worked example · 50 seats, 400 km, φ = 0.20, 250 Wh/kg', UI.worked({ steps: [
            ['Baseline?', `Take-off mass <span class="m">${fmtInt(b.MTOW)} kg</span>, cruise shaft power <span class="m">${fmtInt(b.Pcr)} kW</span>, trip fuel <span class="m">${fmtInt(b.fuel)} kg</span>.`],
            ['First pass at the battery?', '20% of about 1,300 kWh of shaft energy is 260 kWh; at the battery (÷ 0.9) 290 kWh; mass <span class="m">290,000/(250 × 0.8) = 1,450 kg</span>.'],
            ['After the loop converges?', `Battery <span class="m">${fmtInt(Math.round(y.mb / 5) * 5)} kg (${fmtInt(y.EbkWh)} kWh)</span>, motors <span class="m">${fmtInt(y.mem)} kg</span>, take-off mass <span class="m">${fmtInt(Math.round(y.MTOW / 10) * 10)} kg</span> (+${Math.round((y.MTOW / b.MTOW - 1) * 100)}%).`],
            ['Trip fuel?', `<span class="m">${y.fuel.toFixed(1)} kg</span>: <b>${Math.round((1 - y.fuel / b.fuel) * 100)}% less</b>, not 20% less. Most of the saving was spent carrying the battery.`],
            ['CO₂, charging included?', `On a 250 g/kWh grid: <span class="m">${fmtInt(y.CO2)} kg</span> against <span class="m">${fmtInt(b.CO2)} kg</span>, <b>${Math.round((y.CO2 / b.CO2 - 1) * 100)}% more</b>. On a 50 g/kWh grid: ${Math.round((1 - y50.CO2 / b50.CO2) * 100)}% less.`]
          ], answer: 'Hybridising the cruise with today’s batteries is close to break-even at 400 km, and the answer flips with range and with the grid. The Try it finds exactly where.' }).el);
        }
      },
      try: { where: 'sheet', title: 'The trade study', sub: 'When does a battery save fuel, and when does it cost it?', level: 2, sheet: tryIt, capline: 'The aircraft on the left follows your design: watch the battery grow under the floor, then into the cabin.',
        state: K.B({ pt: 'parallel', xray: true, battKg: 1745, motorKW: 900 }), pose: 'xray' },
      deeper: { where: 'sheet', title: 'What the research is about', level: 4,
        sheet(ctx, body) {
          body.appendChild(h(`<ul class="deep">
            <li><b>Where real programmes look for the win instead:</b> (1) right-sizing the turbine and running it at peak efficiency (parallel “boost” hybrids, the RTX approach); (2) power transfer between engine spools to improve operability and shrink stall margins (tested by GE and NASA on a turbofan in 2025 with no battery at all); (3) taxi, descent and reserves on electricity; (4) new airframe freedoms (idea 12).</li>
            <li><b>Sizing theory.</b> The power-loading diagram gains extra axes; components are sized by different flight phases: the motor by take-off or one-engine-out, the battery by energy or by power, whichever binds.</li>
            <li><b>Certification.</b> Reserves on battery are heavy, so most designs keep fuel for reserves (“reserve-hybrid”). Thermal-runaway containment and high-voltage safety are hard requirements.</li>
            <li><b>Open problems:</b> battery ageing in the loop, optimal energy management along the mission (an optimal-control problem), megawatt-class thermal management, and the true carbon accounting of charging.</li></ul>`));
          sec(body, 'Read', K.refs([
            'Brelje and Martins. <i>Electric, hybrid, and turboelectric fixed-wing aircraft: a review of concepts, models, and design approaches.</i> Progress in Aerospace Sciences, 2019.',
            'de Vries, Hoogreef and Vos. <i>Range equation for hybrid-electric aircraft with constant power split.</i> Journal of Aircraft, 2020.',
            'Voskuijl, van Bogaert and Rao. <i>Analysis and design of hybrid electric regional turboprop aircraft.</i> CEAS Aeronautical Journal, 2018.',
            'National Academies. <i>Commercial Aircraft Propulsion and Energy Systems Research: Reducing Global Carbon Emissions.</i> 2016.']));
        } }
    },
    quiz: [
      { level: 1, q: 'Why might a hybrid aircraft use a smaller fuel-burning engine?', opts: [
        ['A motor and battery can supply the short burst of extra power for take-off', true, 'Then the engine can be sized for cruise, where it spends most of its life.'],
        ['Hybrids fly slower', false, 'Speed is a design choice, not a consequence.'],
        ['Batteries make the aircraft lighter', false, 'They make it heavier. The benefit has to come from elsewhere.'],
        ['Small engines are always more efficient', false, 'Small turbines are usually less efficient; the gain is running the engine nearer its best point.']] },
      { level: 2, q: 'In a series hybrid, the propellers are driven by…', opts: [
        ['the turbine through a gearbox', false, 'That is a conventional turboprop, or the turbine’s path in a parallel hybrid.'],
        ['electric motors only; the turbine drives a generator', true, 'The turbine never touches a propeller.'],
        ['the battery directly', false, 'A battery supplies current; a motor makes it turn.'],
        ['both turbine and motor on one shaft', false, 'That is the parallel arrangement.']] },
      { level: 2, q: 'Why does a series or turboelectric chain start at a disadvantage?', opts: [
        ['Electricity is slower than a shaft', false, 'Speed of transmission is not the issue.'],
        ['Each conversion (generator, converters, motor) loses a few percent: about 12% in all', true, '0.96 × 0.98 × 0.98 × 0.96 ≈ 0.88. A shaft and gearbox lose about 1 to 2%.'],
        ['Turbines cannot drive generators', false, 'Every power station does it.'],
        ['It needs two fuels', false, 'One fuel; the electricity is made on board.']] },
      { level: 4, q: 'In the worked example, 20% of cruise power came from the battery, yet fuel fell only 5%. Why?', opts: [
        ['The battery was only 80% charged', false, 'Depth of discharge is already in the sizing.'],
        ['The battery’s mass, plus the structure to carry it, raised the power needed for the whole flight', true, 'Take-off mass rose 18%; most of the saving went into carrying the battery.'],
        ['Motors are inefficient', false, 'The electric path is about 90% efficient, far better than the turbine.'],
        ['The turbine cannot be throttled', false, 'It can; that is not the limit here.']] },
      { level: 4, q: 'Battery specific energy doubles. In our model the crossover range…', opts: [
        ['stays the same', false, 'The crossover is set almost entirely by the battery.'],
        ['roughly doubles', true, 'About 2 km per Wh/kg: 250 → 520 km, 500 → 1,030 km.'],
        ['quadruples', false, 'The relation is close to linear.'],
        ['halves', false, 'Better batteries extend, not shrink, the useful range.']] }
    ]
  });
})();
