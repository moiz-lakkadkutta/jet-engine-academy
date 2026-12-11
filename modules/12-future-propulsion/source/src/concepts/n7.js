/* ================================================================
   n7 · Cryogenic hydrogen systems (spec §7 n7) · Scene B
   ================================================================ */
(function () {
  const P = window.PHYS, P2 = window.P2, K = window.P2K, UI = M12.ui, el = M12.el, h = M12.h, fmtInt = M12.fmtInt, sec = M12.sec, clamp = M12.clamp;
  const sb = K.sb;
  const SAFETY = 'No experiment on this page involves hydrogen, flames or pressure vessels.';
  const r10 = v => fmtInt(Math.round(v / 10) * 10);
  /* scene state for a tank design */
  const tankState = (t, o) => K.B(Object.assign({ h2: 1, tankL: t.L, ins: o.t, rows: t.rows, tankV: t.V, slab: !!o.slab, frost: clamp(t.pctDay / 30, .04, 1), vent: clamp(t.kgph / 20, 0, 1), fuel: .8 }, o.extra || {}));

  M12.glossary([
    ['Cryogenic', 'Very cold: liquid hydrogen is stored at −253 °C, 20 K above absolute zero.', 'n7'],
    ['Boil-off', 'Liquid hydrogen turning to gas as heat leaks into the tank.', 'n7'],
    ['Gravimetric efficiency', 'The share of a full tank’s weight that is fuel (written η with a small g).', 'n7'],
    ['Vacuum jacket', 'Insulation by a vacuum gap with reflective foil: the flask principle.', 'n7']
  ]);

  /* ---------- intuition A: how far to fly ---------- */
  function rangeInstr(ctx, host) {
    const ro = UI.readouts([
      { id: 'k', label: 'Kerosene', fmt: v => r10(v) + ' kg' },
      { id: 'h', label: 'Hydrogen', fmt: v => r10(v) + ' kg' },
      { id: 'l', label: 'Tank length (+ ends and insulation)', unit: 'm', dec: 1 },
      { id: 'r', label: 'Seat rows lost, of 13', hl: true, fmt: v => String(Math.round(v)) },
      { id: 'b', label: 'Boil-off', unit: 'kg/h', dec: 1 }
    ], ctx.phone() ? { row: true } : undefined);
    const vol = el('p', { cls: 'p2big', 'aria-live': 'polite' });
    host.append(ro.el, vol); ctx.mem.aro = ro; ctx.mem.avol = vol; ctx.mem.aupd && ctx.mem.aupd();
  }
  function rangeMount(ctx, host) {
    const m = ctx.mem; if (m.R == null) m.R = 1000;
    const note = el('p', { cls: 'fb keep', 'aria-live': 'polite' }, `${M12.ico('info')}<span></span>`); note.hidden = !m.slab;
    const upd = () => {
      const t = P2.tank(m.R, 'foam', .15, .35, !!m.slab), ro = m.aro;
      if (ro) { ro.set('k', t.ker); ro.set('h', t.mH2); ro.set('l', t.L); ro.set('r', m.slab ? 0 : t.rows); ro.set('b', t.kgph); }
      if (m.avol) m.avol.innerHTML = `Volume: kerosene <b>${t.Vker.toFixed(1)} m³</b>, hydrogen <b>${t.V.toFixed(1)} m³</b>. Tank skin <b>${Math.round(t.A)} m²</b>.`;
      M12.stage.set(tankState(t, { t: .15, slab: !!m.slab }));
      M12.stage.labels(m.slab ? ['vent'] : ['lh2', 'rows', 'ins']);
      note.querySelector('span').innerHTML = `A thin flat tank is all skin: <b>${Math.round(t.A)} m²</b> instead of ${Math.round(P2.tank(m.R, 'foam', .15, .35).A)}. Heat gets in through skin. And a flat tank cannot hold pressure. So hydrogen wants a fat, round tank, and the only fat, round space on an aeroplane is the cabin.`;
    };
    m.aupd = upd;
    const s = UI.slider({ name: 'How far to fly', min: 300, max: 2000, step: 50, value: m.R, big: true, pulse: !m.slid, fmt: v => fmtInt(v) + ' km', ticks: [{ v: 1000, label: '1,000 km', snap: true }],
      onInput: v => { m.R = v; m.slid = true; upd(); } });
    const tg = UI.toggle({ label: 'Why not keep it in the wings?', value: !!m.slab, onChange: v => { m.slab = v; note.hidden = !v; if (v) ctx.markTry('n7-slab'); upd(); } });
    const row = el('div', { cls: 'tgrow' }); row.appendChild(tg.el);
    host.append(s.el, row, note); upd();
  }

  /* ---------- intuition B: insulation ---------- */
  function insInstr(ctx, host) {
    const ro = UI.readouts([
      { id: 'q', label: 'Heat leaking in', unit: 'W' },
      { id: 'b', label: 'Boil-off', unit: 'kg/h', dec: 1 },
      { id: 'd', label: 'Lost per day parked', unit: '%', dec: 1, hl: true },
      { id: 'e', label: 'Engines use in cruise, about', unit: 'kg/h' }
    ], ctx.phone() ? { row: true } : undefined);
    host.appendChild(ro.el); ctx.mem.iro = ro; ctx.mem.iupd && ctx.mem.iupd();
  }
  function insMount(ctx, host) {
    const m = ctx.mem; if (m.ins == null) { m.ins = 'foam'; m.th = .15; }
    const upd = () => {
      const t = P2.tank(1000, m.ins, m.th, .35), ro = m.iro;
      if (ro) { ro.set('q', t.Q); ro.set('b', t.kgph); ro.set('d', t.pctDay); ro.set('e', 180); }
      M12.stage.set(tankState(t, { t: m.th, extra: { insType: m.ins } }));
    };
    m.iupd = upd;
    const seg = UI.seg({ label: 'Insulation', value: m.ins, options: [['foam', 'Foam'], ['aerogel', 'Aerogel'], ['vacuum', 'Vacuum jacket']], onChange: v => { m.ins = v; if (v === 'vacuum') { m.th = .05; s.set(.05, true); ctx.markTry('n7-ins'); } upd(); } });
    const s = UI.slider({ name: 'Thickness', min: .02, max: .2, step: .01, value: m.th, fmt: v => Math.round(v * 100) + ' cm', onInput: v => { m.th = v; upd(); } });
    host.append(seg.el, s.el); upd();
  }

  /* ---------- Try it: design the tank ---------- */
  function tryInstr(ctx, host) {
    const lt = UI.lights(ctx.phone() ? [{ id: 'f', label: 'Fits ≤3 rows' }, { id: 'k', label: 'Keeps <2%' }, { id: 'p', label: 'Pays: lighter' }] : [{ id: 'f', label: 'Fits: lose no more than 3 seat rows' }, { id: 'k', label: 'Keeps: lose less than 2% a day parked' }, { id: 'p', label: 'Pays: fuel + tank lighter than the kerosene' }]);
    const st = K.stack({});
    if (ctx.phone()) { lt.el.classList.add('p2lt'); ctx.pin(lt.el); host.append(st.el); } else host.append(lt.el, st.el); ctx.mem.tlt = lt; ctx.mem.tst = st; ctx.mem.tupd && ctx.mem.tupd();
  }
  function tryMount(ctx, host) {
    const m = ctx.mem; if (m.tR == null) { m.tR = 1800; m.tI = 'foam'; m.tT = .15; m.tG = .3; }
    const fb = UI.feedback('target');
    const upd = () => {
      const t = P2.tank(m.tR, m.tI, m.tT, m.tG), okF = t.rows <= 3, okK = t.pctDay < 2, okP = t.total < t.ker;
      if (m.tlt) { m.tlt.set('f', okF, t.rows + ' rows'); m.tlt.set('k', okK, t.pctDay.toFixed(1) + '%/day'); m.tlt.set('p', okP, r10(t.total) + ' kg'); }
      if (m.tst) m.tst.set([{ label: 'Kerosene', parts: [{ label: 'kerosene', v: t.ker, color: 'var(--w-ker)' }, { label: 'tank', v: 0, color: 'var(--w-ink3)' }] }, { label: 'Hydrogen + tank', parts: [{ label: 'hydrogen', v: t.mH2, color: 'var(--w-h2)' }, { label: 'tank', v: t.tankM, color: 'var(--w-ink3)' }], hl: true }]);
      M12.stage.set(tankState(t, { t: m.tT, extra: { insType: m.tI } }));
      if (okF && okK && okP) { fb.set('<b>All three.</b> You have just rediscovered why hydrogen programmes aim at regional aircraft first.', true); ctx.markTry('n7'); }
      else if (!okF) fb.set(`At ${fmtInt(m.tR)} km the tank needs ${t.rows} rows. Fly shorter, or accept a smaller cabin.`, false);
      else if (!okK) fb.set(`Parked overnight it boils away ${t.pctDay.toFixed(1)}% a day. Better or thicker insulation (thickness costs rows).`, false);
      else fb.set(`Fuel + tank ${r10(t.total)} kg against ${r10(t.ker)} kg of kerosene: the tank is too heavy. Above η<sub>g</sub> ≈ 0.36 (= 43/120) it pays.`, false);
    };
    m.tupd = upd;
    const s1 = UI.slider({ name: 'Range', min: 300, max: 2000, step: 50, value: m.tR, fmt: v => fmtInt(v) + ' km', onInput: v => { m.tR = v; upd(); } });
    const seg = UI.seg({ label: 'Insulation', value: m.tI, options: [['foam', 'Foam'], ['aerogel', 'Aerogel'], ['vacuum', 'Vacuum']], onChange: v => { m.tI = v; upd(); } });
    const s2 = UI.slider({ name: 'Thickness', min: .02, max: .2, step: .01, value: m.tT, fmt: v => Math.round(v * 100) + ' cm', onInput: v => { m.tT = v; upd(); } });
    const s3 = UI.slider({ name: 'Tank gravimetric efficiency', min: .2, max: .7, step: .01, value: m.tG, fmt: v => v.toFixed(2), ticks: [{ v: .35, label: 'today', snap: true }, { v: .6, label: 'target' }], onInput: v => { m.tG = v; upd(); } });
    host.append(s1.el, seg.el, s2.el, s3.el, fb.el);
    const set = [[892, 7.2], [1115, 9.0], [669, 5.4], [1338, 10.8]][Math.floor(Math.random() * 4)];
    const hv = el('div');
    hv.appendChild(K.typed({ q: `A tank leaks ${fmtInt(set[0])} W of heat. Boil-off, in kg per hour?`, unit: 'kg/h',
      solution: `<p>Each kilogram takes 446 kJ to boil: <span class="m">${fmtInt(set[0])} / 446,000 = ${(set[0] / 446000).toFixed(4)} kg/s</span> × 3,600 = <span class="m">${set[1].toFixed(1)} kg/h</span>.</p>`,
      check: v => K.within(v, set[1] * .97, set[1] * 1.03, `Right: ${set[1].toFixed(1)} kg/h.`, 'Too small. Did you stop at kg per second?', 'Too big. Latent heat is 446,000 J per kg.'), onRight: () => ctx.markTry('n7-hard') }).el);
    host.appendChild(UI.fold(4, hv, 'Harder: boil-off by hand (Graduate)'));
    host.appendChild(UI.away({ title: 'Why tanks are round and big.', need: 'a freezer, the same amount of water frozen two ways (one block, and a tray of small cubes), two identical bowls, a towel.',
      do: 'Put the block in one bowl and the cubes in the other. Time how long each takes to melt. Then wrap a third block in a towel.', see: 'The cubes lose the race badly. The wrapped block outlasts both.',
      why: 'The cubes have several times the surface for the same ice, and heat comes in through surface: the same reason a flat wing tank boils away.', safety: 'None needed beyond wiping up.' }).el);
    upd();
  }

  M12.concept('n7', {
    scene: 'B', pose: 'tank',
    wait: true, refs: 4,
    nudge: 'Hydrogen on board. You can burn it. Or you can do something stranger: make electricity from it without any flame at all.',
    parts: {
      hook: {
        h1: 'The lightest fuel, and the bulkiest.',
        like: 'Pack for a trip with a duvet instead of a brick. The duvet weighs almost nothing. It also fills the whole suitcase.',
        body: 'Per kilogram, hydrogen holds almost three times the energy of jet fuel. Wonderful. Per litre, even as a liquid colder than Pluto, it holds a quarter. So a hydrogen aircraft’s fuel is light and enormous, and it must be kept at −253 °C, twenty degrees above absolute zero.',
        state: K.B({ h2: 0, fuel: .8, xray: true, rows: 3, tankL: 1.6 }), pose: 'xray', labels: ['fuel', 'cabin'], /* the whole aircraft, so the swap shows the tank eating the cabin */
        mount(ctx, host) {
          /* the same energy (a 500 km regional hop): 1,530 kg of kerosene at 43 MJ/kg, or 550 kg of hydrogen at 120 MJ/kg;
             0.80 t/m³ for kerosene, 0.071 t/m³ for liquid hydrogen */
          const KM = 1530, HM = KM * 43 / 120, KV = KM / 800, HV = HM / 71;
          const ro = UI.readouts([{ id: 'm', label: 'Fuel mass, same energy', unit: 'kg', fmt: v => fmtInt(Math.round(v / 10) * 10) }, { id: 'v', label: 'Fuel volume', unit: 'm³', dec: 1, hl: true }], { row: true, nodelta: true });
          let fr = 0; const show = k => { ro.set('m', KM + (HM - KM) * k); ro.set('v', KV + (HV - KV) * k); };
          const b = el('button', { type: 'button', cls: 'btn-p' }, `${M12.ico('swap')}<span>Swap to hydrogen</span>`);
          let on = false;
          b.addEventListener('click', () => {
            on = !on; b.querySelector('span').textContent = on ? 'Back to kerosene' : 'Swap to hydrogen';
            const a = on ? 0 : 1, z = on ? 1 : 0;
            if (M12.state().rm) { M12.stage.set({ h2: z }); show(z); } else { const off = M12.tween(2200, k => { const x = a + (z - a) * k; M12.stage.set({ h2: x }); show(x); }); ctx.onLeave(off); }
            M12.stage.labels(on ? ['lh2', 'rows'] : ['fuel', 'cabin']);
          });
          show(fr);
          host.append(b, ro.el, K.note(SAFETY));
        }
      },
      intuition: {
        steps: [
          { h1: 'Where do you put a tank four times the size?',
            body: 'Fly further and you need more fuel. Kerosene slips into the wing. Hydrogen needs a tank in the cabin, and every 80 cm of tank is a row of seats.',
            state: ctx => tankState(P2.tank(ctx.mem.R || 1000, 'foam', .15, .35), { t: .15 }), pose: 'tank', labels: ['lh2', 'rows', 'ins'],
            instr: rangeInstr, mount: rangeMount, next: 'Next: a flask that must never be left alone' },
          { h1: 'A flask that must never be left alone.',
            like: 'A vacuum flask keeps tea hot all day; crushed ice melts faster than one block.',
            body: 'However well you wrap it, some heat leaks in. The liquid answers by boiling. Gas builds up, pressure rises, and eventually you must vent it or use it. In flight the engines drink more than the tank boils. Parked overnight is the problem.',
            state: ctx => tankState(P2.tank(1000, ctx.mem.ins || 'foam', ctx.mem.th || .15, .35), { t: ctx.mem.th || .15, extra: { insType: ctx.mem.ins || 'foam' } }), pose: 'tank', labels: ['lh2', 'ins', 'vent'],
            instr: insInstr, mount: insMount }
        ]
      },
      engine: {
        h1: 'From −253 °C to flame in ten metres.',
        body: 'Tank, pump inside the liquid, vacuum-jacketed line, heat exchanger at the engine, combustor. Hydrogen is 14 times lighter than air: anything that escapes leaves upward, through the vent at the fin tip.',
        state: K.B({ pt: 'h2burn', xray: true, h2: 1, rows: 3, tankL: 1.6, vent: .2, frost: .4,
          lt: { pump: 'Pump: runs submerged in liquid hydrogen', h2line: 'Vacuum-jacketed line', hx: 'Heat exchanger: warmed by engine waste heat', vent: 'Vent mast: hydrogen leaves upward' } }),
        pose: 'xray', labels: ['pump', 'h2line', 'hx', 'vent'],
        mount(ctx, host) {
          const b = el('button', { type: 'button', cls: 'p2hot', 'aria-expanded': 'false' }, `${M12.ico('target')}<span>The fuel is also a fridge</span>`);
          const card = el('div', { cls: 'ecard' }); card.hidden = true;
          card.innerHTML = '<p class="eb">Warming each kilogram of hydrogen from liquid to room temperature soaks up about <b>4 MJ</b>. An engine burning 0.3 kg/s has <b>1.2 MW</b> of free cooling on tap: for oil, electronics, even the compressor air (remember the intercooler in “Intercooled &amp; recuperated cycles”).</p>';
          b.addEventListener('click', () => { const o = card.hidden; card.hidden = !o; b.setAttribute('aria-expanded', o); M12.stage.labels(o ? ['hx', 'h2line'] : ['pump', 'h2line', 'hx', 'vent']); });
          host.append(b, card,
            K.status('Airbus ZEROe', 'late 2026', 'Began in 2020 aiming at a hydrogen airliner in 2035. In 2025 Airbus said the technology and the airport hydrogen supply would not be ready. The plan now is a fuel-cell regional aircraft of about 80 seats and about 1,000 nautical miles, in the 2040s, after a 20-seat test aircraft.', 'https://www.airbus.com/en/innovation/low-carbon-aviation/hydrogen/zeroe'),
            UI.wait({ q: 'With today’s tanks, hydrogen’s weight advantage disappears.',
              p: 'Hydrogen carries 2.8 times the energy of kerosene per kilogram. But a flight-weight cryogenic tank today weighs roughly twice as much as the hydrogen inside it. Fuel plus tank comes out about as heavy as the kerosene you replaced, and four times the size. Rockets do far better (the tank is about a tenth of the fuel mass), but they are used once and emptied in minutes.' }).el);
        }
      },
      maths: {
        title: 'How much, how heavy, how leaky',
        sheet(ctx, body) {
          sec(body, 'Step 1 · How much', UI.eq({ words: 'same energy, then volume at liquid density.', eq: 'm<sub>H₂</sub> = m<sub>kerosene</sub> × 43/120, &nbsp; V = m<sub>H₂</sub> / 70.85' }).el);
          sec(body, 'Step 2 · The tank’s weight', UI.eq({ words: 'gravimetric efficiency: the share of the full tank’s weight that is fuel.', eq: '<span class="sym" data-k="g">η<sub>g</sub></span> = m<sub>H₂</sub> / (m<sub>H₂</sub> + m<sub>tank</sub>)', keys: { g: 'today about 0.25 to 0.40 for aircraft concepts; targets 0.5 to 0.7' } }).el);
          sec(body, 'Step 3 · Heat leak', UI.eq({ eq: 'Q = <span class="sym" data-k="k">k</span> · A · ΔT / <span class="sym" data-k="t">t</span>', keys: { k: 'conductivity of the insulation, W/m·K', t: 'insulation thickness, m' }, so: '268 K between outside and inside.' }).el);
          sec(body, 'Step 4 · Boil-off', UI.eq({ words: 'each kilogram of liquid takes 446 kJ to boil.', eq: 'ṁ = Q / 446,000' }).el);
          sec(body, 'Step 5 · Why big and round', sb('A sphere’s area-to-volume ratio is 6/D. Double the size and each litre has half the skin. Small tanks leak a bigger share. (This is also why hummingbirds eat all day and elephants do not.)'));
          sec(body, 'Worked example A · an A320-size mission, 15 t of kerosene', UI.worked({ steps: [
            ['Hydrogen mass?', '<span class="m">15,000 × 43/120 = 5,375 kg</span>'],
            ['Volume?', '<span class="m">5,375 / 70.85 = 75.9 m³</span>. The kerosene took 18.75 m³: ratio 4.05.'],
            ['As a cylinder 3.6 m across?', '7.45 m long: about eight seat rows of a single-aisle cabin.'],
            ['Tank at η<sub>g</sub> = 0.35?', '<span class="m">5,375 × (1/0.35 − 1) = 9,980 kg</span>. Fuel + tank 15,355 kg: as heavy as the kerosene.'],
            ['At η<sub>g</sub> = 0.60?', 'Tank 3,580 kg, total 8,955 kg: 40% lighter than kerosene.']
          ], answer: 'Tank technology decides everything.' }).el);
          sec(body, 'Worked example B · heat, same tank, A = 105 m²', UI.worked({ steps: [
            ['Foam, k = 0.02, 15 cm?', '<span class="m">Q = 0.02 × 105 × 268 / 0.15 = 3,750 W</span>: 30 kg/h, 13.5% a day.'],
            ['Vacuum jacket, k<sub>eff</sub> = 0.0002, 5 cm?', '<span class="m">Q = 113 W</span>: 0.9 kg/h, 0.4% a day.']
          ], answer: 'Two orders of magnitude from the insulation alone.' }).el);
        }
      },
      try: {
        h1: 'Design the tank.',
        body: 'Three lights. Range, insulation and the tank’s own weight all fight each other.', level: 2,
        state: ctx => tankState(P2.tank(ctx.mem.tR || 1800, ctx.mem.tI || 'foam', ctx.mem.tT || .15, ctx.mem.tG || .3), { t: ctx.mem.tT || .15, extra: { insType: ctx.mem.tI || 'foam' } }), pose: 'tank', labels: ['lh2', 'rows'],
        instr: tryInstr, mount: tryMount
      },
      deeper: { where: 'sheet', title: 'What the research is about', level: 4,
        sheet(ctx, body) {
          body.appendChild(h(`<ul class="deep">
            <li><b>Tank architecture:</b> integral (the tank is fuselage structure) or non-integral; metallic or composite (hydrogen permeation and microcracking in composites at 20 K); foam, vacuum multilayer, or vapour-cooled shields; sloshing and stratification; pressure-cycling fatigue.</li>
            <li><b>Materials and safety:</b> hydrogen embrittlement of metals and seal behaviour at 20 K; leak detection for an odourless, invisible gas with a nearly invisible flame.</li>
            <li><b>System dynamics:</b> pump cavitation margins in a boiling liquid, two-phase flow during chill-down, heat-exchanger icing on the air side, matching fuel heating to engine throttle.</li>
            <li><b>Aircraft-level effect:</b> the bigger fuselage adds wetted area and weight; studies find energy use per seat rises about 10 to 30% against kerosene at the same technology level, while in-flight CO₂ falls to zero. Whether the climate wins depends on how the hydrogen is made.</li></ul>`));
          sec(body, 'Read', K.refs([
            'Brewer. <i>Hydrogen Aircraft Technology.</i> CRC Press, 1991.',
            'Mital et al. <i>Review of current state of the art and key design issues with potential solutions for liquid hydrogen cryogenic storage tank structures for aircraft applications.</i> NASA/TM-2006-214346, 2006.',
            'Verstraete. <i>Long range transport aircraft using hydrogen fuel.</i> International Journal of Hydrogen Energy, 2013.',
            'Adler and Martins. <i>Hydrogen-powered aircraft: fundamental concepts, key technologies, and environmental impacts.</i> Progress in Aerospace Sciences, 2023.']));
        } }
    },
    quiz: [
      { level: 1, q: 'Compared with jet fuel holding the same energy, liquid hydrogen is…', opts: [
        ['heavier and smaller', false, 'The other way round on both counts.'],
        ['lighter and much bulkier', true, 'About a third of the mass and four times the volume.'],
        ['lighter and smaller', false, 'If only. Its density is very low even as a liquid.'],
        ['the same', false, 'Its energy per kilogram and per litre are both very different.']] },
      { level: 1, q: 'Why must liquid hydrogen tanks be so well insulated?', opts: [
        ['Hydrogen is corrosive', false, 'It is not corrosive in the usual sense.'],
        ['It boils at −253 °C, so any heat leaking in turns liquid to gas', true, 'Everything around it is at least 250 degrees warmer.'],
        ['To keep the cabin warm', false, 'The insulation protects the fuel, not the passengers.'],
        ['To stop it freezing solid', false, 'The problem is boiling, not freezing.']] },
      { level: 2, q: 'Why not store it in the wings like kerosene?', opts: [
        ['Wings are too far from the engines', false, 'Wing tanks feed wing engines very conveniently.'],
        ['Thin, flat tanks have a lot of surface for their volume (more heat leak) and hold pressure badly', true, 'Cryogenic tanks want to be fat and round.'],
        ['Hydrogen is too heavy for wings', false, 'It is very light.'],
        ['Regulations forbid fuel in wings', false, 'Kerosene has lived there for a century.']] },
      { level: 4, q: 'A tank holds 500 kg of hydrogen and has gravimetric efficiency 0.25. The empty tank weighs…', opts: [
        ['125 kg', false, 'That would be efficiency 0.8.'],
        ['500 kg', false, 'That would be efficiency 0.5.'],
        ['1,500 kg', true, '500 × (1/0.25 − 1) = 1,500 kg: three times the fuel.'],
        ['2,000 kg', false, '2,000 kg is the full tank: fuel plus tank.']] },
      { level: 4, q: 'Heat leak into a tank is 892 W. Boil-off is about…', opts: [
        ['0.002 kg/h', false, 'That is kg per second.'],
        ['7.2 kg/h', true, '892/446,000 = 0.002 kg/s = 7.2 kg/h.'],
        ['72 kg/h', false, 'Ten times too much.'],
        ['400 kg/h', false, 'That would need about 50 kW.']] }
    ]
  });
})();
