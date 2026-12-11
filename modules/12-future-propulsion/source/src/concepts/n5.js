/* ================================================================
   n5 · Electric machines & power electronics (spec §7 n5) · Scene F
   (In the engine flies out to Scene B with one electric power train)
   ================================================================ */
(function () {
  const P = window.PHYS, P2 = window.P2, K = window.P2K, UI = M12.ui, el = M12.el, h = M12.h, fmtInt = M12.fmtInt, sec = M12.sec, clamp = M12.clamp;
  const sb = K.sb;
  const r10 = v => fmtInt(v > 2000 ? Math.round(v / 100) * 100 : Math.round(v / 10) * 10) + ' kg';

  M12.glossary([
    ['Stator', 'The still outer ring of a motor: copper coils that make a rotating magnetic field.', 'n5'],
    ['Rotor', 'The spinning part of a motor. In aircraft motors it carries permanent magnets.', 'n5'],
    ['Inverter', 'Power electronics that turn a battery’s one-way current (DC) into three-phase AC for a motor.', 'n5'],
    ['Load angle', 'How far a motor’s rotor lags behind the rotating field. Bigger lag, more torque, up to pull-out.', 'n5'],
    ['Pull-out', 'The load at which a motor’s rotor can no longer keep up with the field and slips.', 'n5'],
    ['Specific power', 'Power per kilogram of machine, kW/kg: the number that matters for aircraft motors.', 'n5'],
    ['Wh/kg', 'Watt-hours per kilogram: how much energy a battery stores for its weight.', 'n5']
  ]);

  /* ---------- intuition A: frequency + load ---------- */
  function motorInstr(ctx, host) {
    const ro = UI.readouts([
      { id: 'n', label: 'Speed', unit: 'rpm', fmt: v => fmtInt(Math.round(v / 10) * 10) },
      { id: 't', label: 'Torque', unit: 'N·m' },
      { id: 'p', label: 'Power', unit: 'kW', hl: true },
      { id: 'q', label: 'Heat to remove', unit: 'kW', dec: 1 }
    ]);
    const warn = el('p', { cls: 'p2warn keep', role: 'status' }, `${M12.ico('info')}<span>Any more and the rotor lets go: this is <b>pull-out</b>.</span>`); warn.hidden = true;
    host.append(ro.el, warn);
    ctx.mem.mupd = () => { const m = ctx.mem, r = P2.motorAt(m.f, m.load); ro.set('n', r.N); ro.set('t', r.T); ro.set('p', r.P / 1000); ro.set('q', r.heat / 1000); warn.hidden = m.load < .985; };
    ctx.mem.mupd();
  }
  function motorMount(ctx, host) {
    const m = ctx.mem;
    const s1 = UI.slider({ name: 'Electrical frequency', min: 0, max: 1400, step: 1, value: m.f, big: true, pulse: !m.slidF,
      ticks: [{ v: 0, label: '0' }, { v: 1333, label: 'rated', snap: true }],
      fmt: v => fmtInt(v) + ' Hz', valueText: v => `${fmtInt(v)} hertz: the field goes round ${fmtInt(v / 4)} times a second`,
      onInput: v => { m.f = v; m.slidF = true; M12.stage.set({ f: v }); m.mupd && m.mupd(); } });
    const s2 = UI.slider({ name: 'Load', min: 0, max: 1, step: .01, value: m.load,
      ticks: [{ v: 0, label: 'none' }, { v: .7, label: 'rated', snap: true }, { v: 1, label: 'pull-out' }],
      fmt: v => Math.round(v * 100) + '%', valueText: v => `Load ${Math.round(v * 100)} percent, load angle ${Math.round(Math.asin(v) * 180 / Math.PI)} degrees`,
      onInput: v => { m.load = v; M12.stage.set({ load: v }); m.mupd && m.mupd(); } });
    host.append(s1.el, s2.el);
  }

  /* ---------- intuition B: explode + inverter, then the Wait card ---------- */
  function invInstr(ctx, host) {
    const ro = UI.readouts([
      { id: 'sw', label: 'Flicks per second', unit: '', fmt: v => fmtInt(v) },
      { id: 'loss', label: 'Lost as heat', unit: '%', fmt: v => '1–2' }
    ]);
    ro.set('sw', 16000); ro.set('loss', 1.5);
    host.append(ro.el, h('<p class="p2big">Three waves, each a third of a turn apart. Each pair of switches builds one of them from the battery’s steady DC.</p>'));
  }
  function invMount(ctx, host) {
    const m = ctx.mem; m.ex = m.ex || 0;
    const waitHost = el('div');
    const showWait = () => {
      if (waitHost.childNodes.length) return;
      waitHost.appendChild(UI.wait({ q: 'A battery weighs the same empty as full.',
        p: 'A jet burns its fuel and gets lighter all flight; by landing it has shed a quarter of its take-off weight. A battery aircraft carries every kilogram of battery from gate to gate. And per kilogram, today’s battery packs hold about one fiftieth of the energy of kerosene.',
        show: () => ctx.nextStep() }).el);
    };
    const touched = () => { if (!m.invTouched) { m.invTouched = true; ctx.markTry('n5-inv'); } showWait(); };
    const s = UI.slider({ name: 'Explode', min: 0, max: 1, step: .01, value: m.ex, big: true, pulse: !m.invTouched, fmt: v => v < .05 ? 'closed' : v > .95 ? 'apart' : Math.round(v * 100) + '%',
      onInput: v => { m.ex = v; M12.stage.set({ explode: v }); M12.stage.labels(v > .3 ? ['stator', 'rotor', 'sleeve', 'housing', 'inverter'] : ['inverter', 'battery', 'stator']); if (v > .35) touched(); } });
    const row = el('div', { cls: 'p2row' });
    const slow = el('button', { type: 'button', cls: 'btn-o', 'aria-pressed': 'false' }, `${M12.ico('play')}<span>Slow it down</span>`);
    const step = el('button', { type: 'button', cls: 'btn-o' }, `${M12.ico('chev')}<span>Next sixth of a cycle</span>`); step.hidden = true;
    let k = 0;
    slow.addEventListener('click', () => { const on = slow.getAttribute('aria-pressed') !== 'true'; slow.setAttribute('aria-pressed', on); slow.querySelector('span').textContent = on ? 'Back to full speed' : 'Slow it down'; step.hidden = !on; k = 0;
      M12.stage.set(on ? { slow: true, step: 0 } : { slow: false, step: null }); if (on) touched(); });
    step.addEventListener('click', () => { k = (k + 2) % 12; M12.stage.set({ step: k }); ctx.live(`Step ${k / 2 + 1} of 6: the field has turned ${k * 30} electrical degrees.`); });
    row.append(slow, step);
    host.append(s.el, row, waitHost);
    if (m.invTouched) showWait();
    ctx.onLeave(() => M12.stage.set({ slow: false, step: null }));
  }

  /* ---------- intuition C: Energy backpack ---------- */
  function packInstr(ctx, host) {
    if (ctx.phone()) return;
    packBars(ctx, host);
  }
  function packBars(ctx, host) {
    const m = ctx.mem;
    const st = K.stack({ legend: false });
    const ro = UI.readouts([{ id: 'r', label: 'Battery ÷ kerosene', unit: '×', dec: 0, hl: true }], { row: true });
    const per = el('p', { cls: 'p2big', 'aria-live': 'polite' });
    if (ctx.phone()) host.append(st.el, per); else host.append(h('<p class="p2big">Mass you must carry to deliver this energy at the shaft</p>'), st.el, ro.el, per);
    m.pupd = () => {
      const b = P2.backpack(m.E, m.eb), mx = Math.max(b.battery, 1);
      st.set([
        { label: 'Kerosene, 35% turbine', total: r10(b.kerosene), parts: [{ label: 'kerosene', v: b.kerosene, color: 'var(--w-ker)' }] },
        { label: 'Liquid hydrogen + tank', total: r10(b.h2), parts: [{ label: 'hydrogen and tank', v: b.h2, color: 'var(--w-h2)' }] },
        { label: `Battery, ${m.eb} Wh/kg`, total: r10(b.battery), parts: [{ label: 'battery', v: b.battery, color: 'var(--w-el)' }], hl: true }
      ], mx);
      ro.set('r', b.battery / b.kerosene);
      per.innerHTML = `The battery weighs as much as <b>${fmtInt(b.battery / 80)}</b> people. The kerosene: <b>${Math.max(1, Math.round(b.kerosene / 80))}</b>. And the kerosene is gone by landing.`;
    };
    m.pupd();
  }
  function packMount(ctx, host) {
    const m = ctx.mem;
    const s1 = UI.slider({ name: 'Mission energy at the shaft', min: 100, max: 5000, step: 50, value: m.E, big: true, pulse: true,
      ticks: [{ v: 1700, label: '50 seats, 500 km', snap: true }], fmt: v => fmtInt(v) + ' kWh',
      onInput: v => { m.E = v; m.pupd && m.pupd(); } });
    const s2 = UI.slider({ name: 'Battery pack', min: 150, max: 800, step: 10, value: m.eb,
      ticks: [{ v: 200, label: 'today', snap: true }, { v: 500, label: 'research goal', snap: true }], fmt: v => fmtInt(v) + ' Wh/kg',
      onInput: v => { m.eb = v; m.pupd && m.pupd(); if (v >= 790 && !m.eb800) { m.eb800 = true; ctx.live('Even at 800 Wh/kg the battery is about 2,600 kilograms against 410 of kerosene.'); } } });
    if (ctx.phone()) { const b = el('div'); packBars(ctx, b); host.append(s1.el, b, s2.el); } else host.append(s1.el, s2.el);
  }

  /* ---------- In the engine: "Why high voltage?" ---------- */
  function hvMount(ctx, host) {
    const m = ctx.mem;
    const btn = el('button', { type: 'button', cls: 'p2hot', 'aria-expanded': 'false' }, `${M12.ico('bolt')}<span>Why high voltage?</span>`);
    const box = el('div'); box.hidden = true;
    const ro = UI.readouts([{ id: 'i', label: 'Current', unit: 'A' }, { id: 'a', label: 'Copper', unit: 'mm²' }, { id: 'kg', label: 'Cable', unit: 'kg/m', dec: 1, hl: true }], { row: true });
    const txt = el('p', { cls: 'p2big' });
    const upd = V => { const c = P2.cable(1e6, V); ro.set('i', c.I); ro.set('a', c.A); ro.set('kg', c.kgpm);
      txt.innerHTML = V >= 3000 ? 'Light and thin. But thin air at altitude is a poor insulator, so high voltage sparks more easily up there. That tension, lighter cables against arcing, shapes every electric aircraft.' : 'Power = voltage × current. At 540 V, 1,000 kW needs a cable as thick as your wrist.';
      M12.stage.set({ lt: { cable: V >= 3000 ? 'Cable: 1 kg per metre at 3,000 V' : 'Cable: thick as your wrist at 540 V', battery: 'Battery: energy store, heavy', inverter: 'Inverter: DC to AC, 98–99%', motor: 'Motor: 95–97%', cooling: 'Cooling loop: every lost percent is kilowatts of heat' } }); };
    const seg = UI.seg({ label: 'Bus voltage', value: 540, options: [[540, '540 V'], [3000, '3,000 V']], onChange: v => upd(+v) });
    box.append(seg.el, ro.el, txt);
    btn.addEventListener('click', () => { const o = box.hidden; box.hidden = !o; btn.setAttribute('aria-expanded', o); if (o) { upd(540); M12.stage.labels(['cable', 'battery', 'inverter']); } else M12.stage.labels(['battery', 'cable', 'inverter', 'motor', 'cooling']); });
    host.append(btn, box,
      K.status('NASA X-57 Maxwell', '2023', 'Never flew: the project ended in 2023 after late-found motor and controller problems. Its lessons on battery safety and silicon-carbide controllers (about 98% efficient) are public.', 'https://www.nasa.gov/aeronautics/x57-maxwell/'),
      K.status('Heart Aerospace X1', 'August 2026', 'Heart flew its X1 demonstrator, the largest battery-electric aircraft yet.', 'https://heartaerospace.com/'));
  }

  /* ---------- Try it: Spin it up ---------- */
  function tryIt(ctx, body) {
    const m = ctx.mem; m.V = m.V || 540; m.c = m.c || 1e-4;
    const wrap = el('div');
    body.appendChild(sb('Two equations, one for current and one for spin, run live. Set the voltage and the propeller, then press <b>Switch on</b>.'));
    const pred = UI.predict({ q: 'Double the voltage. The final speed…', options: ['stays the same', 'roughly doubles, a bit less under load', 'quadruples'], correct: 1,
      explain: 'Back-voltage grows with speed, so the rotor speeds up until it almost cancels the supply: speed ≈ V/k. The propeller’s pull takes a little off.', done: m.pred,
      onReveal: i => { m.pred = i == null ? true : i; wrap.hidden = false; ch.redraw(); } });
    body.appendChild(pred.el);
    wrap.hidden = !m.pred; body.appendChild(wrap);
    let run = null, shown = 0, raf = 0, ghost = null;
    const ch = UI.chart({ title: 'Switch-on: speed and current', unit: 'first 1.5 s', aspect: .6, minH: 220, maxH: 320,
      x: { min: 0, max: 1.5, label: 'time, s', fmt: v => v.toFixed(1) }, y: { min: 0, max: 40000, fmt: v => v ? (v / 1000) + 'k' : '0' },
      pad: { l: 48, r: 58, t: 16, b: 40 },
      draw(g) {
        const toY = A => A / 2; /* current axis: 0–80 kA drawn on the same grid */
        for (let a = 0; a <= 80000; a += 20000) g.text(a ? (a / 1000) + ' kA' : '0', 1.5, toY(a), { color: 'el', align: 'left', dx: 6, mono: true, size: 14 });
        if (ghost) g.line(ghost.map(p => [p[0], p[1] * 60 / (2 * Math.PI)]), { color: 'ink3', width: 1.5, dash: [5, 5] });
        if (!run) return;
        const pts = run.series.slice(0, shown);
        g.line(pts.map(p => [p[0], toY(clamp(p[2], 0, 80000))]), { color: 'el', width: 2.5 });
        g.line(pts.map(p => [p[0], p[1] * 60 / (2 * Math.PI)]), { color: 'acc', width: 3 });
        const pk = pts.reduce((a, p) => p[2] > a[2] ? p : a, [0, 0, 0]);
        if (pk[2] > 5000) g.text(`switch-on surge ${Math.round(pk[2] / 1000)} kA`, pk[0] + .03, toY(pk[2]), { color: 'el', align: 'left', halo: true, weight: 600 });
        const l = pts[pts.length - 1]; if (l) g.dot(l[0], l[1] * 60 / (2 * Math.PI), { color: 'acc', r: 5 });
      },
      over(g) { g.text('— speed, rpm', .9, 37000, { color: 'acc', weight: 600, align: 'left', halo: true }); g.text('— current', .9, 33500, { color: 'el', weight: 600, align: 'left', halo: true }); },
      summary: () => run ? `Steady state: ${fmtInt(Math.round(run.rpm / 10) * 10)} rpm drawing ${fmtInt(run.i)} A. The surge at switch-on is the rotor standing still: no back-voltage yet, so only the tiny winding resistance holds the current back. Real drives cap it.` : 'Press Switch on.' });
    const s1 = UI.slider({ name: 'Supply voltage', min: 270, max: 800, step: 10, value: m.V, fmt: v => fmtInt(v) + ' V', ticks: [{ v: 270, label: '270' }, { v: 540, label: '540', snap: true }, { v: 800, label: '800' }], onInput: v => { m.V = v; } });
    const s2 = UI.slider({ name: 'Propeller load', min: .5, max: 2, step: .05, value: m.c / 1e-4, fmt: v => 'c = ' + v.toFixed(2) + '×10⁻⁴', ticks: [{ v: .5, label: 'light' }, { v: 1, label: 'normal', snap: true }, { v: 2, label: 'heavy' }], onInput: v => { m.c = v * 1e-4; } });
    const go = el('button', { type: 'button', cls: 'btn-p' }, `${M12.ico('bolt')}<span>Switch on</span>`);
    const ro = UI.readouts([{ id: 'n', label: 'Speed', unit: 'rpm', fmt: v => fmtInt(Math.round(v / 10) * 10), hl: true }, { id: 'i', label: 'Current', unit: 'A' }, { id: 'p', label: 'Shaft power', unit: 'kW' }, { id: 'cu', label: 'Copper loss', unit: 'kW', dec: 1 }, { id: 'e', label: 'Efficiency', unit: '%', dec: 1, empty: 'off' }], { row: true });
    const fb = UI.feedback('bulb');
    /* switched off: a motor at rest, not blanks */
    if (!run) { ['n', 'i', 'p', 'cu'].forEach(k => ro.set(k, 0)); ro.set('e', null); fb.set('Switch on to start.'); }
    wrap.append(ch.el, s1.el, s2.el, h('<div class="p2row"></div>'), ro.el, fb.el);
    wrap.querySelector('.p2row').appendChild(go);
    const fire = () => {
      if (run) ghost = run.series.map(p => [p[0], p[1]]);
      run = P.motor.step({ V: m.V, c: m.c }); shown = 0; cancelAnimationFrame(raf);
      const t0 = performance.now(), n = run.series.length;
      const tick = now => {
        const k = M12.state().rm ? 1 : Math.min(1, (now - t0) / 2200); shown = Math.max(2, Math.round(k * n));
        const p = run.series[shown - 1]; M12.stage.set({ f: p[1] * 60 / (2 * Math.PI) * 8 / 120, load: clamp(m.c * p[1] * p[1] / 681, 0, 1) });
        ch.redraw(); if (k < 1) raf = requestAnimationFrame(tick); else done();
      };
      raf = requestAnimationFrame(tick);
    };
    const done = () => {
      ro.set('n', run.rpm); ro.set('i', run.i); ro.set('p', run.power / 1000); ro.set('cu', run.copper / 1000); ro.set('e', run.eta * 100);
      ctx.markTry('n5');
      fb.set(m.V >= 1000 ? '' : `At ${fmtInt(m.V)} V the motor settles at <b>${fmtInt(Math.round(run.rpm / 10) * 10)} rpm</b>. ${m.c > 1.4e-4 ? 'A heavy propeller drags the speed down and pulls a lot more current: more copper heat.' : m.V > 700 ? 'More voltage, more speed: the back-voltage has to climb further to balance it.' : 'Try doubling the voltage, or a heavier propeller. The dashed line is your last run.'}`, true);
    };
    go.addEventListener('click', fire);
    ctx.onLeave && ctx.onLeave(() => cancelAnimationFrame(raf));
    body.appendChild(K.note('Simple model for learning: a DC-equivalent machine with R = 0.01 Ω, L = 0.1 mH, k = 0.25 V·s, J = 0.5 kg·m² and a propeller torque c·ω². Real drives add an inverter, current limits and a speed controller.'));
    /* harder: steady state by hand */
    const hv = el('div');
    hv.appendChild(sb('At steady state nothing changes, so both left-hand sides are zero. Use V = 540 V, c = 1×10⁻⁴, R = 0.01 Ω, k = 0.25 V·s. Then <b>k·i = c·ω²</b> and <b>V = R·i + k·ω</b>.'));
    const sol = '<p>From the mechanical equation, i = c·ω²/k. Put it in the electrical one: <span class="m">V = R·c·ω²/k + k·ω</span>, so <span class="m">4×10⁻⁶·ω² + 0.25·ω − 540 = 0</span>.</p><p>Quadratic: <span class="m">ω = (−0.25 + √(0.0625 + 0.00864)) / 8×10⁻⁶ = 2,090 rad/s</span> → <span class="m">× 60/2π = 19,960 rpm</span>.</p><p>Current: <span class="m">i = 1×10⁻⁴ × 2,090² / 0.25 = 1,747 A</span>.</p>';
    let okN = false, okI = false;
    hv.appendChild(K.typed({ q: 'Steady speed?', unit: 'rpm', check: v => { const r = K.within(v, 19960 * .97, 19960 * 1.03, 'Right: about 19,960 rpm.', 'Too low. Did you forget the 60/2π from rad/s to rpm?', 'Too high. Check the copper drop R·i.'); okN = r.ok; return r; }, onRight: () => okN && okI && ctx.markTry('n5-hard') }).el);
    hv.appendChild(K.typed({ q: 'Steady current?', unit: 'A', solution: sol, check: v => { const r = K.within(v, 1747 * .97, 1747 * 1.03, 'Right: about 1,750 A.', 'Too low: i = c·ω²/k, with ω in rad/s.', 'Too high: i = c·ω²/k, with ω in rad/s.'); okI = r.ok; return r; }, onRight: () => okN && okI && ctx.markTry('n5-hard') }).el);
    body.appendChild(UI.fold(3, hv, 'Harder: the steady state by hand (Advanced)'));
    body.appendChild(UI.away({ title: 'The simplest motor there is.', need: 'one AA battery, a small round neodymium magnet, 20 cm of bare copper wire.',
      do: 'Stand the battery on the magnet, flat face down. Bend the wire into a loop that balances on the top terminal, with its ends just brushing the sides of the magnet.',
      see: 'The loop spins round the battery, on its own.', why: 'Magnet + current = force. Current through the wire crosses the magnet’s field and feels a sideways push: the same force that turns a megawatt motor.',
      safety: 'Adult supervision. The wire and cell get hot within seconds: run for five seconds at a time. Small strong magnets are a choking hazard and must be kept away from young children.' }).el);
  }

  M12.concept('n5', {
    scene: 'F', pose: 'three',
    wait: true, refs: 4,
    nudge: 'You have a motor and a (heavy) battery. Now the question that matters: how much of the job should they do?',
    parts: {
      hook: {
        h1: 'A megawatt in a carry-on bag.',
        like: 'A kitchen blender and a jet engine’s starter do the same job: electricity in, spin out. The aircraft version does it at a thousand times the power.',
        body: 'The best aircraft motors now make about 1,000 kW, as much as ten family cars flat out, from a machine you could lift into an overhead locker with a friend. The motor is not the problem with electric flight. So what is?',
        state: { f: 1333, load: .7, explode: 0, slow: false, step: null, wave: true, inv: false, spin: 1, lt: null }, labels: ['stator', 'rotor'],
        mount(ctx, host) {
          const ro = UI.readouts([{ id: 'p', label: 'Power', unit: 'kW', hl: true }, { id: 'm', label: 'Mass', unit: 'kg', pre: 'about ' }].concat(ctx.phone() ? [] : [{ id: 'n', label: 'Speed', unit: 'rpm' }]), { row: true });
          host.appendChild(ro.el); ro.set('p', 1000); ro.set('m', 100); ro.set('n', 20000);
        }
      },
      intuition: {
        steps: [
          { h1: 'A magnet chasing a magnet it can never catch.',
            body: 'The outer ring, the stator, is a circle of copper coils. Switch them on one after another and you get a magnetic field that sweeps round the ring. The rotor in the middle carries magnets. They follow the sweeping field, like a dog chasing a ball on a string. The harder the load pulls back, the further the rotor lags behind the field, and the harder the field pulls it forward. That lag is the torque.',
            state: ctx => { const m = ctx.mem; if (m.f == null) m.f = 1333; if (m.load == null) m.load = .7; return { f: m.f, load: m.load, explode: 0, slow: false, step: null, inv: false, wave: true }; },
            pose: 'axial', labels: ['field', 'lag', 'stator'],
            instr: motorInstr, mount: motorMount, next: 'Next: the box that makes the wave' },
          { h1: 'The box that makes the wave.',
            body: 'A battery gives steady, one-way current (DC). The motor needs three waves, each a third of a turn apart (three-phase AC). The inverter makes them by flicking six electronic switches on and off thousands of times a second. Modern switches made of silicon carbide waste only about 1 to 2% as heat.',
            state: ctx => ({ f: 1333, load: .7, explode: ctx.mem.ex || 0, inv: true, wave: true, slow: false, step: null }), pose: 'explode', labels: ['inverter', 'battery', 'stator'],
            instr: invInstr, mount: invMount, next: 'Next: the energy backpack' },
          { h1: 'The energy backpack.',
            like: 'A suitcase that weighs the same on the way home: a battery never gets lighter.',
            body: 'Pick a trip, measured as the energy it needs at the propeller shaft. Then see what you must lift to carry that energy: kerosene through a 35% efficient turbine, liquid hydrogen in its heavy tank, or a battery.',
            state: { f: 1333, load: .7, explode: 0, inv: true, wave: true, slow: false, step: null }, pose: 'three', labels: ['battery', 'inverter'],
            enter(ctx) { const m = ctx.mem; if (m.E == null) m.E = 1700; if (m.eb == null) m.eb = 200; },
            instr: packInstr, mount: packMount }
        ]
      },
      engine: {
        scene: 'B', pose: 'pt',
        h1: 'Where the electrons go on a real aircraft.',
        body: 'Battery under the floor, cable to the inverter in the wing root, motor in the nacelle, propeller. Each box loses a few percent, and every lost percent is heat someone must carry away.',
        state: K.B({ pt: 'elec', xray: true, lt: { battery: 'Battery: energy store, heavy', cable: 'Cable: thick as your wrist at 540 V', inverter: 'Inverter: DC to AC, 98–99%', motor: 'Motor: 95–97%', cooling: 'Cooling loop: every lost percent is kilowatts of heat' } }),
        labels: ['battery', 'cable', 'inverter', 'motor', 'cooling'],
        mount: hvMount
      },
      maths: {
        title: 'Speed, torque, power, heat, cable',
        sheet(ctx, body) {
          sec(body, 'Step 1 · Speed', UI.eq({ words: 'the shaft turns once for every pole-pair’s worth of electrical cycles.', eq: '<span class="sym" data-k="N">N</span> = 120 · <span class="sym" data-k="f">f</span> / <span class="sym" data-k="p">p</span>',
            keys: { N: 'shaft speed, rpm', f: 'electrical frequency, Hz', p: 'number of magnet poles (8 here)' }, so: '8 poles at 1,333 Hz: 20,000 rpm.' }).el);
          sec(body, 'Step 2 · Torque comes from size', UI.eq({ words: 'the magnetic pull per square metre of rotor surface, the shear stress σ, is limited by magnets and cooling: about 20 kPa air-cooled, 50 kPa liquid-cooled. Pull × area × radius:', eq: '<span class="sym" data-k="T">T</span> = 2 · <span class="sym" data-k="s">σ</span> · <span class="sym" data-k="V">V<sub>rotor</sub></span>',
            keys: { T: 'torque, N·m', s: 'air-gap shear stress, Pa', V: 'rotor volume, m³' }, so: '<b>torque is bought with rotor volume</b>, which is weight.' }).el);
          sec(body, 'Step 3 · Power is torque times speed', UI.eq({ eq: 'P = T · ω, &nbsp; ω = 2π · N / 60', so: 'for the same power, spin twice as fast and you need half the torque and half the rotor. That is why aircraft motors spin fast.' }).el);
          sec(body, 'Worked example · a 1 MW motor', UI.worked({ steps: [
            ['At 20,000 rpm, the torque?', '<span class="m">ω = 2,094 rad/s → T = 1,000,000 / 2,094 = 477 N·m</span>'],
            ['How big a rotor at σ = 50 kPa?', '<span class="m">V = 477 / (2 × 50,000) = 0.0048 m³</span>: 15 cm across, 27 cm long.'],
            ['Is the rim too fast?', '<span class="m">2,094 × 0.075 = 157 m/s</span>, under the 200 m/s a carbon-fibre sleeve can hold. Fine.'],
            ['Same power at 2,000 rpm?', 'Ten times the torque, ten times the rotor.'],
            ['And the heat?', 'At 97%, input is <span class="m">1,031 kW</span>: <b>31 kW</b> of heat inside something the size of a suitcase. Cooling, not magnetism, sets the limit.']
          ], answer: '477 N·m from a rotor the size of a large flask, and 31 kW of heat to carry away.' }).el);
          sec(body, 'Step 4 · The cable', UI.eq({ words: 'current is power over voltage. Copper carries about 3 amps per mm² before it runs too hot.', eq: 'I = P / V',
            so: 'at 540 V: 1,850 A, 617 mm², 5.5 kg per metre. At 3,000 V: 333 A, 111 mm², 1.0 kg per metre.' }).el);
          const g5 = el('div');
          g5.appendChild(sb('Two rules for how fast things change (ordinary differential equations). Electrical: voltage pushes current; resistance and the motor’s own back-voltage resist. Mechanical: current makes torque; torque minus the load spins the rotor up.'));
          g5.appendChild(UI.eq({ eq: 'L · di/dt = V − R·i − k·ω<br>J · dω/dt = k·i − T<sub>load</sub>', so: 'at steady state both left sides are zero: i = T<sub>load</sub>/k and ω = (V − R·i)/k. Speed is set by voltage, current by load.' }).el);
          body.appendChild(UI.fold(4, g5, 'Step 5 · Dynamics, two coupled ODEs (Graduate)'));
        }
      },
      try: { where: 'sheet', title: 'Spin it up', sub: 'Two equations, one switch.', level: 2, sheet: tryIt, capline: 'The motor on the left spins up with your run.',
        state: { f: 0, load: 0, explode: 0, inv: true, wave: true, slow: false, step: null }, pose: 'three' },
      deeper: { where: 'sheet', title: 'What the research is about', level: 4,
        sheet(ctx, body) {
          body.appendChild(h(`<ul class="deep">
            <li><b>Specific power is the number to watch.</b> Megawatt-class machines in test today make about 5 to 10 kW/kg for the motor alone; with inverter and cooling, roughly half that. Research targets are 13 kW/kg and above. Superconducting machines promise more at the cost of cryogenics, a natural partner for liquid hydrogen (idea 7).</li>
            <li><b>Batteries.</b> Cells hold about 250 to 300 Wh/kg today; a finished aircraft pack keeps 60 to 80% of that (the X-57 pack: 225 Wh/kg cells, 149 Wh/kg pack). Useful all-electric regional flight needs roughly 400 to 500 Wh/kg at pack level or more, plus power, cycle life, thermal-runaway containment and cold-soak at altitude.</li>
            <li><b>Insulation at altitude: Paschen’s law.</b> Breakdown voltage depends on pressure × gap. At cruise pressure, about a fifth of sea level, partial discharge starts at much lower voltage, and it erodes insulation slowly rather than failing loudly.</li>
            <li><b>Fault tolerance.</b> A permanent-magnet rotor cannot be switched off: a shorted winding keeps being fed while the rotor turns. Multi-lane windings, fault-tolerant topologies and mechanical disconnects are active research.</li></ul>`));
          sec(body, 'Read', K.refs([
            'Hendershot and Miller. <i>Design of Brushless Permanent-Magnet Machines.</i> Motor Design Books, 2010.',
            'Epstein and O’Flarity. <i>Considerations for reducing aviation’s CO₂ with aircraft electric propulsion.</i> Journal of Propulsion and Power, 2019.',
            'Viswanathan et al. <i>The challenges and opportunities of battery-powered flight.</i> Nature, 2022.',
            'Bills et al. <i>Performance metrics required of next-generation batteries to electrify commercial aircraft.</i> ACS Energy Letters, 2020.']));
        } }
    },
    quiz: [
      { level: 1, q: 'In a motor, what makes the rotor turn?', opts: [
        ['A rotating magnetic field made by the coils pulls the rotor’s magnets round', true, 'The coils are switched in sequence so the field sweeps round, and the magnets follow.'],
        ['Burning fuel pushes it', false, 'No combustion in a motor: only magnetic force.'],
        ['The battery spins', false, 'The battery only supplies current.'],
        ['Air pressure', false, 'That is a turbine.']] },
      { level: 1, q: 'Compared with a full battery, an empty one weighs…', opts: [
        ['about half', false, 'Nothing leaves the battery; charge just moves from one side to the other.'],
        ['the same', true, 'Unlike fuel, the “spent” battery stays on board all flight.'],
        ['slightly more', false, 'The change is far too small to measure, and not in that direction in any useful sense.'],
        ['nothing', false, 'If only.']] },
      { level: 2, q: 'Why do aircraft motors spin so fast?', opts: [
        ['Power is torque times speed, and torque needs rotor volume, so speed gives power without weight', true, 'Double the speed, halve the size for the same power.'],
        ['Fast motors need no cooling', false, 'They need more, because the same heat comes out of a smaller volume.'],
        ['Propellers like 20,000 rpm', false, 'They want about 1,000 to 2,000, hence a gearbox or a slower, larger motor.'],
        ['Batteries only work at high speed', false, 'The battery does not care about shaft speed; the inverter sets the frequency.']] },
      { level: 3, q: 'A 1 MW motor is 97% efficient. How much heat must be removed?', opts: [
        ['3 kW', false, 'That is 3% of 100 kW.'],
        ['About 31 kW', true, 'Input = 1,000/0.97 = 1,031 kW; the difference is heat.'],
        ['300 kW', false, 'That would be 77% efficiency.'],
        ['None, it becomes thrust', false, 'Losses become heat in copper and iron, inside the machine.']] },
      { level: 3, q: 'Raising the bus from 540 V to 3,000 V for the same power mainly…', opts: [
        ['makes the motor more powerful', false, 'Power is unchanged by assumption.'],
        ['cuts current and cable weight by about 5.5×, but makes insulation at altitude harder', true, 'I = P/V. Thin air breaks down more easily (Paschen’s law).'],
        ['removes the need for an inverter', false, 'The motor still needs three-phase AC.'],
        ['makes batteries lighter', false, 'Battery mass follows energy, not voltage.']] }
    ]
  });
})();