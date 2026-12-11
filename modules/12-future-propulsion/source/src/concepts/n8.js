/* ================================================================
   n8 · Fuel cells (spec §7 n8) · Scene G (In the engine: Scene B)
   ================================================================ */
(function () {
  const P = window.PHYS, P2 = window.P2, K = window.P2K, UI = M12.ui, el = M12.el, h = M12.h, fmtInt = M12.fmtInt, sec = M12.sec, clamp = M12.clamp;
  const sb = K.sb, FC = P.fuelCell;
  const r10 = v => fmtInt(Math.round(v / 10) * 10);

  M12.glossary([
    ['Fuel cell', 'A device that makes electricity directly from hydrogen and oxygen, with no flame.', 'n8'],
    ['Membrane', 'The proton-only wall in a PEM fuel cell: protons pass, electrons must go round the wire.', 'n8'],
    ['Polarisation curve', 'A fuel cell’s voltage against current density: it sags as you draw more.', 'n8'],
    ['PEM', 'Proton-exchange membrane: the low-temperature (about 80 °C) fuel cell used in aircraft studies.', 'n8']
  ]);

  /* ---------- intuition A: one wall, two doors ---------- */
  const STEPS = ['Hydrogen arrives at the left electrode.', 'At the catalyst each molecule splits into protons and electrons.', 'Protons cross the membrane. Electrons are refused, and take the long way round, through your motor.', 'On the air side they meet oxygen and become water, which drips out.'];
  function cellMount(ctx, host) {
    const m = ctx.mem; if (m.ex == null) m.ex = 0; if (m.st == null) m.st = 0; if (m.cur == null) m.cur = .45;
    const cap = el('p', { cls: 'fb keep', 'aria-live': 'polite' }, `${M12.ico('info')}<span></span>`);
    const upd = () => { M12.stage.set({ explode: m.ex, step: m.st, cur: m.cur }); cap.querySelector('span').innerHTML = m.ex < .5 ? 'Open one cell to look inside.' : m.st ? `<b>${m.st} of 4.</b> ${STEPS[m.st - 1]}` : 'Press <b>Step</b> to walk one hydrogen molecule through the cell.';
      M12.stage.labels(m.ex > .5 ? ['anode', 'membrane', 'cathode', 'wire'] : ['stack', 'wire', 'water']); };
    const s = UI.slider({ name: 'Open one cell', min: 0, max: 1, step: .01, value: m.ex, big: true, pulse: !m.opened, fmt: v => v < .05 ? 'closed' : v > .95 ? 'open' : Math.round(v * 100) + '%',
      onInput: v => { m.ex = v; if (v > .6 && !m.opened) { m.opened = true; M12.stage.pose('cell'); ctx.markTry('n8-cell'); } if (v < .3 && m.opened) { m.opened = false; M12.stage.pose('stack'); } upd(); } });
    const b = el('button', { type: 'button', cls: 'btn-o' }, `${M12.ico('chev')}<span>Step</span>`);
    b.addEventListener('click', () => { if (m.ex < .6) { m.ex = 1; s.set(1, true); m.opened = true; M12.stage.pose('cell'); } m.st = m.st % 4 + 1; upd(); ctx.live(STEPS[m.st - 1]); });
    const s2 = UI.slider({ name: 'Current drawn', min: .05, max: 1, step: .01, value: m.cur, fmt: v => v < .3 ? 'trickle' : v > .75 ? 'flat out' : 'cruise', onInput: v => { m.cur = v; upd(); } });
    const row = el('div', { cls: 'p2row' }); row.appendChild(b);
    host.append(s.el, row, cap, s2.el); upd();
    /* first visit: crack the cell open a little on its own, so the gap (and the slider's job) is obvious */
    if (!m.teased && m.ex < .05) { m.teased = true; const t0 = performance.now(), go = now => { if (!s.el.isConnected || m.ex > .4 || m.touched) return; const k = Math.min(1, (now - t0 - 500) / 1100); if (k > 0) { m.ex = .32 * (1 - Math.pow(1 - k, 3)); s.set(m.ex, true); M12.stage.set({ explode: m.ex }); } if (k < 1) requestAnimationFrame(go); else upd(); };
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { m.ex = .32; s.set(m.ex, true); upd(); } else requestAnimationFrame(go); }
    s.el.addEventListener('pointerdown', () => { m.touched = true; }, { once: true });
  }

  /* ---------- intuition B: the polarisation curve ---------- */
  function polChart(ctx) {
    const m = ctx.mem;
    const V = [], Pd = []; for (let i = 0; i <= 2.2001; i += .02) { V.push([i, Math.max(0, FC.V(i))]); Pd.push([i, Math.max(0, FC.p(i))]); }
    const ch = UI.chart({ title: 'Cell voltage and power against current', unit: 'per cm² of membrane', aspect: .7, minH: 210, maxH: 290,
      x: { min: 0, max: 2.2, label: 'current density, A/cm²', ticks: [0, .5, 1, 1.5, 2] }, y: { min: 0, max: 1.2, fmt: v => v.toFixed(1) }, pad: { l: 40, r: 12, t: 16, b: 40 }, dragX: true,
      onX: x => { m.i = clamp(Math.round(x * 100) / 100, .02, 2.1); m.pupd && m.pupd(); },
      draw(g) {
        g.line(Pd, { color: 'el', width: 2, dash: [6, 4] });
        g.line(V, { color: 'h2', width: 3 });
        g.text('volts', .08, 1.12, { color: 'h2', align: 'left', weight: 600, halo: true });
        g.text('W/cm²', 1.35, .95, { color: 'el', align: 'left', weight: 600, halo: true });
        const v = FC.V(m.i); g.vline(m.i, { color: 'acc', dash: [3, 4] }); g.dot(m.i, FC.p(m.i), { color: 'el', r: 5, hollow: true }); g.dot(m.i, v, { color: 'acc', r: 8 });
      },
      summary: () => `At ${m.i.toFixed(2)} A/cm² each cell gives ${FC.V(m.i).toFixed(2)} V: ${Math.round(FC.eta(m.i) * 100)}% efficient. Drag along the curve.` });
    return ch;
  }
  function polInstr(ctx, host) {
    const m = ctx.mem; if (m.i == null) m.i = .9;
    const ro = UI.readouts([{ id: 'v', label: 'Cell voltage', unit: 'V', dec: 2 }, { id: 'e', label: 'Efficiency', unit: '%', hl: true }, { id: 'p', label: 'Power', unit: 'W per cm²', dec: 2 }, { id: 'q', label: 'Heat per kW of electricity', unit: 'kW', dec: 2 }], ctx.phone() ? { row: true } : undefined);
    m.pro = ro; host.appendChild(ro.el); m.pupd && m.pupd();
  }
  function polMount(ctx, host) {
    const m = ctx.mem; if (m.i == null) m.i = .9;
    const ch = polChart(ctx);
    m.pupd = () => { const i = m.i; if (m.pro) { m.pro.set('v', FC.V(i)); m.pro.set('e', FC.eta(i) * 100); m.pro.set('p', FC.p(i)); m.pro.set('q', FC.heatPerElec(i)); } M12.stage.set({ cur: clamp(i / 2.1, .05, 1), heat: FC.heatPerElec(i), explode: 0, step: 0 }); ch.redraw(); if (i > 1.5 && !m.pushed) { m.pushed = true; ctx.markTry('n8-pol'); } };
    host.appendChild(ch.el); m.pupd();
  }

  /* ---------- Try it: pick the operating point ---------- */
  function tryIt(ctx, body) {
    const m = ctx.mem; if (m.tV == null) { m.tV = .8; m.hrs = 2; }
    body.appendChild(sb('1 MW of stack output. You choose the cell voltage. High voltage: efficient, but a huge stack. Low voltage: a small stack, but more hydrogen, a bigger tank, and more heat to get rid of.'));
    const wrap = el('div'); wrap.hidden = !m.pred;
    body.appendChild(UI.predict({ q: 'For the lightest system on a 2-hour flight, run the cells at…', options: ['maximum power (low voltage)', 'somewhere in between', 'maximum efficiency (high voltage)'], correct: 1, done: m.pred,
      explain: 'Stack mass falls with power density; hydrogen, tank and cooling fall with efficiency. The sum has a minimum in between.', onReveal: i => { m.pred = i == null ? true : i; wrap.hidden = false; upd(); } }).el);
    body.appendChild(wrap);
    const seg = UI.seg({ label: 'Flight time', value: m.hrs, options: [[1, '1 h'], [2, '2 h'], [6, '6 h']], onChange: v => { m.hrs = +v; upd(); } });
    const s = UI.slider({ name: 'Design cell voltage', min: .55, max: .85, step: .005, value: m.tV, big: true, pulse: true, fmt: v => v.toFixed(3) + ' V', ticks: [{ v: .55, label: 'max power' }, { v: .85, label: 'max efficiency' }], onInput: v => { m.tV = v; upd(); } });
    const st = K.stack({});
    const ro = UI.readouts([{ id: 't', label: 'System mass', unit: 'kg', hl: true, fmt: r10 }, { id: 'a', label: 'Membrane area', unit: 'm²' }, { id: 'e', label: 'Efficiency', unit: '%' }], { row: true });
    const fb = UI.feedback('target');
    wrap.append(seg.el, s.el, st.el, ro.el, fb.el);
    function upd() {
      const r = P2.fcSystem(m.tV, m.hrs), b = P2.fcBest(m.hrs);
      st.set([{ label: `${m.hrs} h at ${m.tV.toFixed(3)} V`, parts: [
        { label: 'Stack', v: r.stack, color: 'var(--w-el)' }, { label: 'Cooling', v: r.cool, color: 'var(--w-hot)' }, { label: 'Hydrogen', v: r.h2, color: 'var(--w-h2)' }, { label: 'Tank', v: r.tank, color: 'var(--w-ink3)' }], hl: true }], Math.max(r.total, 2200));
      ro.set('t', r.total); ro.set('a', r.area); ro.set('e', r.eta * 100);
      M12.stage.set({ cur: clamp(r.i / 2.1, .05, 1), heat: r.heat / 1e6, explode: 0 });
      const gap = r.total - b.total;
      if (gap <= 6) { fb.set(`<b>${r10(r.total)} kg</b>: the lightest system for ${m.hrs} h, at about ${b.V.toFixed(2)} V.${m.hrs === 2 ? ' Now try 6 h: where does the best voltage go?' : m.hrs === 6 ? ' Higher than for 2 h: on a long flight a bigger, more efficient stack pays for itself in fuel and tank.' : ''}`, true); ctx.markTry('n8'); if (m.hrs === 6) ctx.markTry('n8-6h'); }
      else if (m.tV > b.V) fb.set(`Heavier by ${r10(gap)} kg: your stack is bigger than the fuel it saves.`, false);
      else fb.set(`Heavier by ${r10(gap)} kg: the hydrogen, tank and radiator you need at this low voltage outweigh the smaller stack.`, false);
    }
    upd();
    body.appendChild(K.note('Simple model for learning: stack 2.2 kg per m² of active area, cooling 0.25 kg per kW of heat, tank at η<sub>g</sub> = 0.35, the §6.7 polarisation curve. Real systems add compressors, humidifiers and a buffer battery.'));
    const hv = el('div');
    hv.appendChild(K.typed({ q: 'How much hydrogen does 2 MW at 0.65 V use per hour?', unit: 'kg/h', check: v => K.within(v, 113, 118, 'Right: about 115.7 kg per hour.', 'Too little. Count electrons: ṁ = P/(V·2F) × 0.002016 kg/mol.', 'Too much. Count electrons: ṁ = P/(V·2F) × 0.002016 kg/mol.'),
      solution: '<p><span class="m">2,000,000 / (0.65 × 2 × 96,485) = 15.94 mol/s</span> of H₂ → × 0.002016 = <span class="m">0.0321 kg/s</span> → × 3,600 = <span class="m">115.7 kg/h</span>.</p>', onRight: () => ctx.markTry('n8-hard') }).el);
    body.appendChild(UI.fold(4, hv, 'Harder: count the electrons (Graduate)'));
  }

  M12.concept('n8', {
    scene: 'G', pose: 'stack',
    wait: true, refs: 4,
    nudge: 'Three levers, all pulled. Now the frontier: change the fire itself.',
    parts: {
      hook: {
        h1: 'Burning, without the fire.',
        like: 'Water falling over a cliff makes noise and spray. Send the same water through a water wheel on the way down and it does work. Same drop, different path.',
        body: 'Hydrogen and oxygen badly want to become water. In a flame they do it in a rush and you get heat. A fuel cell makes them do it through a detour: the electrons have to walk round a wire to get to the other side. Electrons walking round a wire is an electric current. You get electricity directly, quietly, at 80 °C.',
        state: { explode: 0, cur: .45, step: 0, heat: .8, rad: true, lt: null }, labels: ['stack', 'wire', 'water'],
        mount(ctx, host) { const ro = UI.readouts([{ id: 't', label: 'Running temperature', unit: '°C' }, { id: 'f', label: 'Flames', fmt: () => 'none' }], { row: true }); ro.set('t', 80); ro.set('f', 0); host.appendChild(ro.el); }
      },
      intuition: {
        steps: [
          { h1: 'One wall, two doors.',
            like: 'A wall with two doors: protons through one, electrons the long way round.',
            body: 'On the left, hydrogen. In the middle, a plastic sheet thinner than paper, the membrane. It has a peculiar rule: hydrogen’s protons may pass, its electrons may not. So each hydrogen atom splits. The proton goes through the wall. The electron takes the long way round, through your motor. On the far side they meet oxygen and become water.',
            state: ctx => ({ explode: ctx.mem.ex || 0, step: ctx.mem.st || 0, cur: ctx.mem.cur || .45, heat: .8 }), pose: 'stack', labels: ['stack', 'wire', 'water'],
            mount: cellMount, next: 'Next: ask for more, get less' },
          { h1: 'Ask for more, get less per atom.',
            body: 'Each cell gives about 1 volt at best. Draw more current and the voltage sags: the reactions and the membrane cannot keep up. Voltage is efficiency here. So a fuel cell is most efficient when you ask the least of it, exactly the opposite of a jet engine, which is happiest working hard.',
            state: { explode: 0, step: 0, rad: true }, pose: 'stack', labels: ['rad', 'water'],
            instr: polInstr, mount: polMount }
        ]
      },
      engine: {
        scene: 'B', pose: 'xray',
        h1: 'The stack is the easy part.',
        body: 'Liquid hydrogen, a heat exchanger, stacks in the nacelles, an inverter, a motor, a propeller. And around every stack: an air compressor, because the air at altitude is too thin, and a big radiator, because all the waste heat leaves there.',
        state: K.B({ pt: 'fc', xray: true, h2: 1, rows: 3, tankL: 1.6, radK: 1.4, lt: { comp: 'Air compressor: the fuel cell’s own turbocharger', rad: 'Radiator: all the waste heat leaves here', water: 'Water out: about 9 kg per kg of hydrogen', stack: 'Stack: the membrane must stay damp' } }),
        labels: ['stack', 'comp', 'rad', 'water', 'lh2'],
        mount(ctx, host) {
          host.append(
            K.status('ZeroAvia', '2026', 'Has flown a 600 kW fuel-cell power train on a 19-seat testbed and in 2026 received FAA special conditions for its electric engine. After halving its workforce it now aims to certify the fuel-cell system in 2027 and the whole power train up to two years later.', 'https://zeroavia.com/'),
            K.status('Airbus ZEROe', '2026', 'The revised concept is a fuel-cell aircraft of about 80 seats.', 'https://www.airbus.com/en/innovation/low-carbon-aviation/hydrogen/zeroe'),
            UI.wait({ q: 'A fuel cell wastes less heat than a jet engine and is far harder to cool.',
              p: 'A turbine throws its waste heat out of the tailpipe at 500 °C, for free. A fuel cell’s waste heat sits at 80 °C and must be pushed out through radiators into air that may be 30 °C on a hot runway. A megawatt fuel-cell system needs to reject about 800 kW through something like 8 to 10 m² of radiator face. The radiator’s drag and weight can cost as much as the stack.',
              show: () => { M12.stage.set({ radK: 2.2 }); M12.stage.pose('pt'); M12.stage.labels(['rad', 'stack']); } }).el);
        }
      },
      maths: {
        title: 'Voltage is efficiency',
        sheet(ctx, body) {
          sec(body, 'Step 1 · The ideal voltage', UI.eq({ words: 'the reaction releases 237.1 kJ of usable (Gibbs) energy per mole of hydrogen, carried by 2 moles of electrons.', eq: 'E = ΔG / (2F) = 237,100 / (2 × 96,485) = 1.229 V' }).el);
          sec(body, 'Step 2 · Efficiency is voltage', UI.eq({ words: 'if all the fuel’s lower heating value (241.8 kJ/mol) became electricity, the cell would show 1.254 V.', eq: 'η = V<sub>cell</sub> / 1.254' }).el);
          sec(body, 'Step 3 · The real curve', UI.eq({ eq: 'V(i) = 1.229 − <span class="sym" data-k="a">activation</span> − <span class="sym" data-k="o">ohmic</span> − <span class="sym" data-k="t">transport</span>', keys: { a: 'the reaction needs a push: dominant at low current', o: 'the membrane resists protons: a straight slope', t: 'at high current oxygen cannot reach the catalyst fast enough: the cliff' } }).el);
          sec(body, 'Step 4 · Hydrogen, by counting electrons', UI.eq({ eq: 'ṁ<sub>H₂</sub> = P / (V<sub>cell</sub> × 2F) × 0.002016 kg/mol' }).el);
          sec(body, 'Step 5 · Heat', UI.eq({ eq: 'Q = P × (1.254 − V<sub>cell</sub>) / V<sub>cell</sub>' }).el);
          sec(body, 'Worked example · 1 MW of electricity at 0.70 V per cell', UI.worked({ steps: [
            ['Where on the curve?', '0.70 V happens at about <span class="m">0.9 A/cm²</span>; power density <span class="m">0.63 W/cm²</span>.'],
            ['Membrane area?', '<span class="m">1,000,000 / 0.63 = 1.59 million cm² = 159 m²</span>: about 4,000 cells of 400 cm².'],
            ['Hydrogen?', '<span class="m">1,000,000 / (0.70 × 192,970) × 0.002016 = 14.9 g/s</span> = 54 kg per hour.'],
            ['Efficiency, and a check?', '<span class="m">0.70/1.254 = 56%</span>. 14.9 g/s × 120 MJ/kg = 1.79 MW in, 1 MW out. ✓'],
            ['Heat?', '<span class="m">1 MW × 0.554/0.70 = 0.79 MW</span>, at 80 °C.'],
            ['After the compressor and pumps take 12%?', '880 kW net: system efficiency <span class="m">49%</span>.']
          ], answer: 'Better than a small turbine’s 30 to 35%, with no CO₂ and no NOx. The bill arrives as radiators, compressors and a tank.' }).el);
        }
      },
      try: { where: 'sheet', title: 'Pick the operating point', sub: 'One voltage, four masses, one minimum that moves.', level: 2, sheet: tryIt, capline: 'The stack on the left works harder, and its radiator grows, as you lower the voltage.',
        state: { explode: 0, step: 0, rad: true }, pose: 'stack' },
      deeper: { where: 'sheet', title: 'What the research is about', level: 4,
        sheet(ctx, body) {
          body.appendChild(h(`<ul class="deep">
            <li><b>Types.</b> Low-temperature PEM (80 °C: quick to start, needs pure hydrogen and liquid-water management); high-temperature PEM (160 to 200 °C: easier cooling because the heat is hotter, lower power density, shorter life so far); solid oxide (600 to 900 °C: can share a cycle with a gas turbine and tolerate other fuels; heavy, slow to start, thermal-cycling limits).</li>
            <li><b>System design at altitude:</b> compressor work against cathode pressure, water balance, freeze start, a buffer battery for take-off peaks, degradation (platinum dissolution, membrane thinning) under load cycling.</li>
            <li><b>Thermal management:</b> ram-air radiators using the Meredith effect (a well-ducted radiator recovers part of its drag as thrust), the liquid-hydrogen heat sink, or a hotter stack.</li>
            <li><b>Specific power:</b> stacks about 3 to 5 kW/kg; complete systems about 1 to 2 kW/kg today. The whole chain against a turboprop is an idea-13 question.</li></ul>`));
          sec(body, 'Read', K.refs([
            'O’Hayre, Cha, Colella and Prinz. <i>Fuel Cell Fundamentals</i>, 3rd ed. Wiley, 2016.',
            'Larminie and Dicks. <i>Fuel Cell Systems Explained</i>, 2nd ed. Wiley, 2003.',
            'Kadyk et al. <i>Analysis and design of fuel cell systems for aviation.</i> Energies, 2018.',
            'Adler and Martins. <i>Hydrogen-powered aircraft: fundamental concepts, key technologies, and environmental impacts.</i> Progress in Aerospace Sciences, 2023.']));
        } }
    },
    quiz: [
      { level: 1, q: 'What does a fuel cell make?', opts: [
        ['Electricity, water and heat, directly from hydrogen and oxygen', true, 'No flame, no moving parts in the cell itself.'],
        ['Hydrogen from water', false, 'That is an electrolyser: a fuel cell run backwards.'],
        ['Thrust from a hot jet', false, 'It makes electricity; a motor and propeller make the thrust.'],
        ['Stored charge, like a battery', false, 'It converts fuel continuously; it stores nothing.']] },
      { level: 1, q: 'What does the membrane do?', opts: [
        ['Lets protons through but forces electrons round the outside wire', true, 'That detour is the electric current.'],
        ['Burns the hydrogen', false, 'Nothing burns.'],
        ['Filters dust out of the air', false, 'It is an electrolyte, not a filter.'],
        ['Stores hydrogen', false, 'Storage is the tank’s job.']] },
      { level: 2, q: 'Draw more current from a cell and its efficiency…', opts: [
        ['rises', false, 'Voltage sags as current rises, and efficiency is voltage.'],
        ['falls', true, 'Losses grow with current. Peak efficiency is at light load.'],
        ['stays the same', false, 'The polarisation curve slopes downward.'],
        ['becomes more than 100%', false, 'Never.']] },
      { level: 4, q: 'A cell runs at 0.627 V. Its efficiency (lower heating value) and heat per kW of electricity are about…', opts: [
        ['63% and 0.37 kW', false, 'Efficiency is V/1.254, not V/1.'],
        ['50% and 1.0 kW', true, '0.627/1.254 = 0.50; heat = (1.254 − 0.627)/0.627 = 1.0.'],
        ['50% and 0.5 kW', false, 'At 50% efficiency, heat equals electrical output.'],
        ['80% and 0.25 kW', false, 'That would need about 1.0 V under load.']] },
      { level: 4, q: 'Why is cooling harder for a fuel cell than for a gas turbine of the same power?', opts: [
        ['It makes more waste heat', false, 'It makes less: it is more efficient.'],
        ['Its waste heat is at low temperature and must leave through radiators, not out of an exhaust', true, 'A small temperature difference to the outside air needs a large radiator.'],
        ['Hydrogen is a poor coolant', false, 'It is an excellent one.'],
        ['Fuel cells cannot get warm', false, 'They run at about 80 °C and must be held there.']] }
    ]
  });
})();
