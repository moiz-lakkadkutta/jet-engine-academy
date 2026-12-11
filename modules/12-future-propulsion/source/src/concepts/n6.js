/* ================================================================
   n6 · Hydrogen combustion (spec §7 n6) · Scene E
   ================================================================ */
(function () {
  const P = window.PHYS, P2 = window.P2, K = window.P2K, UI = M12.ui, el = M12.el, h = M12.h, fmtInt = M12.fmtInt, sec = M12.sec, clamp = M12.clamp, lerp = M12.lerp;
  const sb = K.sb;
  const SAFETY = 'Hydrogen is flammable over a very wide range and its flame is hard to see. Nothing on this page is a home experiment.';
  const D = .008;
  /* flame speed with "will not burn" outside the flammable range used on the page */
  const SL = (fuel, phi, T) => fuel === 'kerosene' && (phi < .5 || phi > 1.4) ? 0 : P.flame.SL(fuel, phi, T);
  const Ucrit = (fuel, phi, T) => { const s = SL(fuel, phi, T); if (!s) return 0; const al = fuel === 'H2' ? 3.5e-5 : 2.2e-5; return s * s / (10 * al) * D / 8; };

  M12.glossary([
    ['Flame speed', 'How fast a flame eats into fresh, still mixture: about 0.4 m/s for kerosene, 2 m/s for hydrogen.', 'n6'],
    ['Flashback', 'A flame running upstream into the injector because it burns faster than the mixture arrives.', 'n6'],
    ['Equivalence ratio', 'φ: fuel-to-air ratio divided by the perfect (stoichiometric) one. Below 1 is lean.', 'n6'],
    ['Micromix', 'A hydrogen combustor with hundreds of tiny injectors, each with its own short flame, and no premixing.', 'n6'],
    ['Thermal NOx', 'Nitrogen oxides formed from the air itself when it gets hotter than about 1,800 K.', 'n6']
  ]);

  /* micromix readouts as the fuel slider moves */
  function mmInstr(ctx, host) {
    const ro = UI.readouts([
      { id: 'n', label: 'Flames', fmt: v => fmtInt(v) },
      { id: 'l', label: 'Flame length', unit: 'mm' },
      { id: 't', label: 'Time spent hot', unit: '%' },
      { id: 'x', label: 'NOx (kerosene = 100)', hl: true },
      { id: 'c', label: 'CO₂, kg per kg-kerosene-equivalent', dec: 2 },
      { id: 'w', label: 'Water vapour, against kerosene', fmt: v => v.toFixed(1) + '×' }
    ], ctx.phone() ? { row: true } : undefined);
    host.appendChild(ro.el); ctx.mem.mro = ro; ctx.mem.mupd && ctx.mem.mupd();
  }
  function mmMount(ctx, host) {
    const m = ctx.mem; if (m.h == null) m.h = 0;
    const upd = () => {
      const k = m.h, ro = m.mro, nox = lerp(100, P.flame.noxIndex('H2', 1, .15), k);
      if (ro) { ro.set('n', k < .5 ? 1 : 169); ro.set('l', lerp(900, 60, k)); ro.set('t', lerp(100, 15, k)); ro.set('x', nox); ro.set('c', lerp(3.16, 0, k)); ro.set('w', lerp(1, 2.6, k)); }
      M12.stage.set({ h2: k, nox: nox / 100, water: lerp(1, 2.6, k) });
      M12.stage.labels(k > .5 ? ['micro', 'water', 'plate'] : ['kflame', 'water']);
    };
    m.mupd = upd;
    const s = UI.slider({ name: 'Fuel', min: 0, max: 1, step: .01, value: m.h, big: true, pulse: !m.mm, fmt: v => v < .02 ? 'kerosene' : v > .98 ? 'hydrogen' : Math.round(v * 100) + '% of the way', ticks: [{ v: 0, label: 'kerosene' }, { v: 1, label: 'hydrogen' }],
      onInput: v => { m.h = v; m.mm = true; upd(); if (v > .95) ctx.markTry('n6-mm'); } });
    const t = UI.toggle({ label: 'Thermal camera', value: !!m.therm, onChange: v => { m.therm = v; M12.stage.set({ thermal: v }); } });
    const row = el('div', { cls: 'tgrow' }); row.appendChild(t.el);
    host.append(s.el, row, h('<p class="model-note"><svg class="ico" viewBox="0 0 24 24" data-i="info"></svg><span>The in-between positions are a visual blend, not a real combustor.</span></p>'));
    host.querySelector('.model-note svg').innerHTML = M12.icons.info;
    upd();
  }

  /* hold the flame: premixer map */
  function mapChart(ctx) {
    const m = ctx.mem;
    const LG = v => Math.log10(clamp(v, 1, 200)), TOP = LG(200);
    const ch = UI.chart({ title: 'Flow speed needed to keep the flame out', unit: '8 mm tube · log scale', aspect: .72, minH: 200, maxH: 280,
      x: { min: 300, max: 900, label: 'air temperature, K', ticks: [300, 500, 700, 900] }, y: { min: 0, max: TOP, ticks: [0, LG(3), 1, LG(30), 2], fmt: v => fmtInt(Math.round(Math.pow(10, v))) + (v > 1.9 ? ' m/s' : '') }, pad: { l: 64, r: 12, t: 16, b: 40 },
      draw(g) {
        const pts = []; for (let T = 300; T <= 900; T += 10) pts.push([T, Math.min(TOP, LG(Ucrit(m.hf, m.hp, T)))]);
        g.area(pts, pts.map(p => [p[0], 0]), 'hot', .25);
        g.line(pts, { color: 'hot', width: 2.5 });
        const mid = pts[Math.round(pts.length * .62)][1];
        if (mid > .3) g.text('flashback', 620, Math.min(TOP - .15, mid / 2), { color: 'hot', align: 'center', halo: true, weight: 600 });
        if (mid < TOP - .35) g.text('safe', 380, Math.min(TOP - .12, Math.max(mid, pts[0][1]) + .3), { color: 'ok', align: 'left', halo: true, weight: 600 });
        g.dot(m.hT, LG(m.hU), { color: 'acc', r: 7 });
      },
      summary: () => { const u = Ucrit(m.hf, m.hp, m.hT); return u > 150 ? `At ${m.hT} K this ${m.hf === 'H2' ? 'hydrogen' : 'kerosene'} mixture flashes back at every speed on the slider: it would need ${fmtInt(u)} m/s.` : u === 0 ? 'This mixture will not burn at all.' : `Safe above about ${Math.round(u)} m/s at ${m.hT} K. The orange dot is you.`; } });
    return ch;
  }
  function holdInstr(ctx, host) { const ch = mapChart(ctx); ctx.mem.hch = ch; if (!ctx.phone()) host.appendChild(ch.el); }
  function holdMount(ctx, host) {
    const m = ctx.mem; if (m.hU == null) { m.hU = 10; m.hT = 800; m.hp = 1; m.hf = 'kerosene'; }
    const fb = UI.feedback('info');
    const upd = () => {
      const u = Ucrit(m.hf, m.hp, m.hT), flash = m.hU < u;
      M12.stage.set({ premix: true, pfuel: m.hf, flash, U: m.hU, Uc: u, h2: m.hf === 'H2' ? 1 : 0 });
      fb.set(flash ? `<b>Flashback.</b> The flame eats upstream faster than the flow near the wall can push it back. ${u > 150 ? `It would take ${fmtInt(u)} m/s to hold it out.` : `Go above about ${Math.round(u)} m/s.`}` : u === 0 ? 'Too lean or too rich to burn at all.' : `Safe: the flame sits at the tube exit. Margin ${Math.round(m.hU - u)} m/s.`, !flash);
      if (m.hf === 'H2' && flash) ctx.markTry('n6-flash');
      m.hch && m.hch.redraw();
    };
    const seg = UI.seg({ label: 'Fuel', value: m.hf, options: [['kerosene', 'Kerosene'], ['H2', 'Hydrogen']], onChange: v => { m.hf = v; upd(); } });
    const s1 = UI.slider({ name: 'Flow speed in the injector', min: 5, max: 150, step: 1, value: m.hU, big: true, fmt: v => v + ' m/s', onInput: v => { m.hU = v; upd(); } });
    const s2 = UI.slider({ name: 'Air temperature', min: 300, max: 900, step: 10, value: m.hT, fmt: v => v + ' K', ticks: [{ v: 800, label: 'engine', snap: true }], onInput: v => { m.hT = v; upd(); } });
    const s3 = UI.slider({ name: 'Mixture strength φ', min: .3, max: 1.2, step: .05, value: m.hp, fmt: v => v.toFixed(2), ticks: [{ v: 1, label: 'perfect', snap: true }], onInput: v => { m.hp = v; upd(); } });
    host.append(seg.el, s1.el, fb.el, s2.el, s3.el);
    if (ctx.phone() && m.hch) host.appendChild(m.hch.el);
    upd();
  }

  /* ---------- Try it: keep the flame out of the injector ---------- */
  const ROUNDS = [
    { fuel: 'kerosene', phi: 1, T: 800, task: 'Round 1 · Kerosene at 800 K, φ = 1. Find a flow speed that is safe.' },
    { fuel: 'H2', phi: .5, T: 800, task: 'Round 2 · Now hydrogen, lean: 800 K, φ = 0.5.' },
    { fuel: 'H2', phi: 1, T: 800, task: 'Round 3 · Hydrogen at 800 K, φ = 1.0.' }
  ];
  function tryInstr(ctx, host) {
    const lt = UI.lights(ctx.phone() ? [{ id: 'f', label: 'No flashback' }, { id: 'n', label: 'Low NOx' }] : [{ id: 'f', label: 'Flame stays out of the injector' }, { id: 'n', label: 'Low NOx' }]);
    const ro = UI.readouts([{ id: 'u', label: 'Safe above', unit: 'm/s', hl: true }, { id: 's', label: 'Flame speed', unit: 'm/s', dec: 2 }], ctx.phone() ? { row: true } : undefined);
    if (ctx.phone()) { lt.el.classList.add('p2lt'); ctx.pin(lt.el); host.append(ro.el); } else host.append(lt.el, ro.el); ctx.mem.tlt = lt; ctx.mem.tro = ro; ctx.mem.tupd && ctx.mem.tupd();
  }
  function tryMount(ctx, host) {
    const m = ctx.mem; if (m.r == null) { m.r = 0; m.tU = 8; m.mm = false; }
    const task = el('p', { cls: 'fb keep' }, `${M12.ico('target')}<span></span>`);
    const fb = UI.feedback('info');
    const nextB = el('button', { type: 'button', cls: 'btn-o' }, `${M12.ico('chev')}<span>Next round</span>`); nextB.hidden = true;
    const mmB = el('button', { type: 'button', cls: 'btn-p' }, `${M12.ico('swap')}<span>Don’t premix</span>`); mmB.hidden = true;
    const s = UI.slider({ name: 'Flow speed in the injector', min: 5, max: 150, step: 1, value: m.tU, big: true, pulse: true, fmt: v => v + ' m/s', onInput: v => { m.tU = v; upd(); } });
    const upd = () => {
      const R = ROUNDS[m.r], u = Ucrit(R.fuel, R.phi, R.T), flash = !m.mm && m.tU < u;
      task.querySelector('span').textContent = m.mm ? 'Micromix: hundreds of tiny jets, no premixed gas anywhere upstream.' : R.task;
      if (m.tlt) { m.tlt.set('f', !flash, m.mm ? 'always' : flash ? 'flashback' : 'safe'); m.tlt.set('n', m.mm || R.phi <= .55, m.mm ? '≈ 20' : R.phi <= .55 ? 'lean' : 'hot'); }
      if (m.tro) { m.tro.set('u', m.mm ? null : u); m.tro.set('s', SL(R.fuel, R.phi, R.T)); }
      M12.stage.set(m.mm ? { premix: false, h2: 1, thermal: true, flash: false, nox: .2, water: 2.6 } : { premix: true, pfuel: R.fuel, flash, U: m.tU, Uc: u, h2: R.fuel === 'H2' ? 1 : 0, thermal: false });
      s.disable(m.mm);
      if (m.mm) { fb.set('<b>Solved by changing the idea.</b> No flammable mixture upstream, so nothing for the flame to run back into. And tiny, short flames spend little time hot: NOx about a fifth of kerosene’s.', true); ctx.markTry('n6'); mmB.hidden = true; nextB.hidden = true; return; }
      if (m.r === 2) { fb.set(flash ? 'You cannot win this one by flow speed. Change the idea.' : '', false); mmB.hidden = false; nextB.hidden = true; return; }
      if (!flash) { fb.set(m.r === 0 ? `Safe: anything above about ${Math.round(u)} m/s holds a kerosene flame out.` : `Safe. Hydrogen this lean needs about ${Math.round(u)} m/s: it burns faster than kerosene even at half strength.`, true); nextB.hidden = false; }
      else { fb.set(`Flashback. Safe above about ${Math.round(u)} m/s; you are ${Math.round(u - m.tU)} m/s short.`, false); nextB.hidden = true; }
    };
    nextB.addEventListener('click', () => { m.r = Math.min(2, m.r + 1); m.tU = 8; s.set(8, true); upd(); });
    mmB.addEventListener('click', () => { m.mm = true; upd(); });
    m.tupd = upd;
    const row = el('div', { cls: 'p2row' }); row.append(nextB, mmB);
    host.append(task, s.el, fb.el, row);
    const hv = el('div');
    hv.appendChild(K.typed({ q: 'How much water leaves per second if the engine burns 0.5 kg/s of hydrogen?', unit: 'kg/s', check: v => K.within(v, 4.4, 4.6, 'Right: 9 kg of water per kg of hydrogen, so 4.5 kg/s.', 'Too little: 2 H₂ + O₂ → 2 H₂O, 4 g of hydrogen make 36 g of water.', 'Too much: 4 g of hydrogen make 36 g of water, a factor of 9.'),
      solution: '<p>By mass, 4 g H₂ + 32 g O₂ → 36 g H₂O: 9 kg of water per kg of hydrogen. <span class="m">0.5 × 9 = 4.5 kg/s</span>.</p>' }).el);
    hv.appendChild(K.typed({ q: 'What kerosene flow gives the same heat?', unit: 'kg/s', check: v => K.within(v, 1.36, 1.44, 'Right: 0.5 × 120/43 = 1.40 kg/s.', 'Too little: hydrogen holds 120 MJ/kg, kerosene 43.', 'Too much: hydrogen holds 120 MJ/kg, kerosene 43.'),
      solution: '<p>Heat: <span class="m">0.5 × 120 = 60 MW</span>. Kerosene: <span class="m">60/43 = 1.40 kg/s</span>.</p>', onRight: () => ctx.markTry('n6-hard') }).el);
    host.appendChild(UI.fold(4, hv, 'Harder: the fuel swap by hand (Graduate)'));
    upd();
  }

  M12.concept('n6', {
    scene: 'E', pose: 'can',
    wait: true, refs: 4,
    nudge: 'The flame is tamed. Now the hard part: carrying the stuff.',
    parts: {
      hook: {
        h1: 'A fuel whose only exhaust is water.',
        like: 'Light a gas hob a second too late and it goes “whoomph”: the flame races through the gas that got ahead of it. Hydrogen does that about six times faster.',
        body: 'Kerosene is carbon and hydrogen. Burn it and the carbon leaves as CO₂. Hydrogen is just hydrogen. Burn it and you get water, and nothing with carbon in it. Same engine, new fuel, no CO₂. It sounds too easy. The catch is in how hydrogen burns.',
        state: { h2: 0, thermal: false, exhaust: true, premix: false, flash: false, nox: 1, water: 1 }, labels: ['kflame', 'water'],
        mount(ctx, host) {
          const s = UI.slider({ name: 'Fuel', min: 0, max: 1, step: .01, value: 0, big: true, pulse: true, fmt: v => v < .02 ? 'kerosene' : v > .98 ? 'hydrogen' : Math.round(v * 100) + '%', ticks: [{ v: 0, label: 'kerosene' }, { v: 1, label: 'hydrogen' }],
            onInput: v => { M12.stage.set({ h2: v, water: lerp(1, 2.6, v) }); M12.stage.labels(v > .5 ? ['micro', 'water'] : ['kflame', 'water']); } });
          host.append(s.el, K.note(SAFETY));
        }
      },
      intuition: {
        steps: [
          { h1: 'The flame that outruns the flow.',
            like: 'A flame is a sheet eating its way upstream, like walking up a down escalator.',
            body: 'A flame is a thin sheet that eats its way into fresh mixture at its own speed: the flame speed. In a burner, mixture flows one way and the flame eats the other way, and it sits where the two balance. Kerosene’s flame speed is a slow walk, about 0.4 m/s. Hydrogen’s is about 2 m/s, and far more once the air is hot. If the flame eats faster than the mixture arrives, it runs upstream into the injector. That is flashback, and it melts hardware.',
            state: { h2: 0, premix: false, thermal: false }, pose: 'can', labels: ['kflame'],
            instr(ctx, host) { if (ctx.phone()) return; const m = ctx.mem; if (m.phi == null) m.phi = 1; m.race = K.flameRace({ phi: m.phi }); host.appendChild(m.race.el); },
            mount(ctx, host) {
              const m = ctx.mem; if (m.phi == null) m.phi = 1;
              if (ctx.phone()) { m.race = K.flameRace({ phi: m.phi }); host.appendChild(m.race.el); }
              const go = el('button', { type: 'button', cls: 'btn-p' }, `${M12.ico('play')}<span>Light both</span>`);
              go.addEventListener('click', () => { m.race.light(); ctx.markTry('n6-race'); });
              const s = UI.slider({ name: 'Mixture strength φ', min: .4, max: 2.5, step: .05, value: m.phi, fmt: v => v.toFixed(2) + (v < .97 ? ' lean' : v > 1.03 ? ' rich' : ' perfect'),
                ticks: [{ v: .4, label: 'lean' }, { v: 1, label: '1', snap: true }, { v: 1.8, label: '1.8' }, { v: 2.5, label: 'rich' }], onInput: v => { m.phi = v; m.race.phi(v); } });
              const row = el('div', { cls: 'p2row' }); row.appendChild(go);
              host.append(row, s.el);
            }, next: 'Next: hold the flame' },
          { h1: 'Hold the flame.',
            body: 'A premixing tube feeds the can. Near the wall the flow slows to nothing, and that is where a flame sneaks upstream. Find a flow speed that keeps it out. Then switch to hydrogen.',
            state: ctx => ({ premix: true, pfuel: ctx.mem.hf || 'kerosene', h2: 0, thermal: false }), pose: 'tube', labels: ['tube', 'pflame'],
            instr: holdInstr, mount: holdMount, next: 'Next: don’t give it anywhere to run' },
          { h1: 'So don’t give it anywhere to run.',
            body: 'Never premix. Inject the hydrogen through hundreds of tiny holes straight into fast air, and let each hole carry its own tiny flame. There is no flammable mixture upstream, so there is nothing for the flame to run back into. And tiny flames are short: the gas spends so little time hot that little NOx can form. This is a micromix combustor.',
            state: ctx => ({ premix: false, flash: false, h2: ctx.mem.h || 0, thermal: !!ctx.mem.therm }), pose: 'can', labels: ['kflame', 'water'],
            instr: mmInstr, mount: mmMount }
        ]
      },
      engine: {
        h1: 'Same engine, three new problems.',
        body: 'Hundreds of 0.3 to 1 mm holes; air jets crossing hydrogen jets, mixing in millimetres; no carbon, so no soot and no glow. Tap a card.',
        state: { h2: 1, premix: false, flash: false, thermal: false, nox: .2, water: 2.6, lt: { plate: 'Injector plate: hundreds of 0.3–1 mm holes', micro: 'No carbon: no soot, no glow' } }, pose: 'dome', labels: ['plate', 'jets', 'micro'],
        mount(ctx, host) {
          host.appendChild(K.chips([
            { chip: 'It has run', ico: 'tick', title: 'Pearl 15 on 100% hydrogen', sub: 'Rolls-Royce and easyJet · April 2026', body: 'A modified Pearl 15 business-jet engine ran to full take-off power on 100% hydrogen at NASA’s Stennis Space Center, through a simulated flight from start to landing. An earlier test in 2022 ran a turboprop engine on hydrogen at idle.', on: () => M12.stage.set({ thermal: false }) },
            { chip: 'Wetter turbine', title: '2.6 times the water vapour', sub: 'Same heat', body: 'The turbine sees wetter gas: 2.6 times the water vapour for the same heat. That changes heat transfer to the blades and how coatings age.', on: () => M12.stage.set({ thermal: false }) },
            { chip: '−253 °C', title: 'The fuel arrives frozen-cold', sub: 'Next lesson', body: 'The fuel arrives at −253 °C and must be warmed and pumped. That is the next lesson.', on: () => M12.stage.set({ thermal: false }) }
          ]).el);
          host.appendChild(UI.wait({ q: 'The carbon-free fuel still makes NOx, because NOx is made from air.',
            p: 'Nitrogen oxides form when air itself (four fifths nitrogen) gets hotter than about 1,800 K. Fuel does not need to contain any nitrogen. A stoichiometric hydrogen flame is hotter than a kerosene one, so a badly designed hydrogen burner makes more NOx, not less. A good one, burning lean in tiny short flames, makes much less.',
            show: () => { M12.stage.set({ thermal: true, nox: .2 }); M12.stage.labels(['haze', 'micro']); } }).el);
        }
      },
      maths: {
        title: 'Recipe, heat, NOx and the wall',
        sheet(ctx, body) {
          sec(body, 'Step 1 · The recipe', UI.eq({ eq: '2 H<sub>2</sub> + O<sub>2</sub> → 2 H<sub>2</sub>O', so: 'by mass, 4 g of hydrogen take 32 g of oxygen and make 36 g of water. 1 kg of hydrogen needs 8 kg of oxygen (34.3 kg of air) and makes 9 kg of water. Kerosene needs 14.7 kg of air per kg.' }).el);
          sec(body, 'Step 2 · Energy per kilogram of air', UI.eq({ eq: 'H<sub>2</sub>: 120 / 34.3 = 3.50 MJ/kg<sub>air</sub> &nbsp;&nbsp; kerosene: 43 / 14.7 = 2.93 MJ/kg<sub>air</sub>', so: 'at the perfect mixture hydrogen puts 19% more heat into each kilogram of air: its hottest flame is hotter.' }).el);
          sec(body, 'Step 3 · Lean burning', UI.eq({ words: 'equivalence ratio is the fuel-to-air ratio over the perfect one.', eq: '<span class="sym" data-k="phi">φ</span> = (fuel/air) / (fuel/air)<sub>stoich</sub>', keys: { phi: 'equivalence ratio: below 1 means extra air (lean)' }, so: 'flame temperature rises roughly with φ on the lean side. Kerosene goes out below about 0.5; hydrogen keeps burning to about 0.1 to 0.2. So hydrogen can burn leaner, and cooler.' }).el);
          sec(body, 'Step 4 · NOx', UI.eq({ eq: 'rate ∝ exp(−38,000 / T) × time hot', so: 'at 2,400 K against 1,900 K that is a factor of about 60. Cut temperature (burn lean) and cut time (tiny flames).' }).el);
          sec(body, 'Step 5 · Flashback', UI.eq({ words: 'the flame wins if the flow’s wall gradient g is less than a critical value.', eq: '<span class="sym" data-k="gc">g<sub>c</sub></span> ≈ <span class="frac"><span>S<sub>L</sub>²</span><span>10 · α</span></span>, &nbsp; <span class="sym" data-k="g">g</span> ≈ 8 · U / d',
            keys: { gc: 'critical wall velocity gradient, 1/s', g: 'actual wall gradient in a tube of diameter d at mean speed U' } }).el,
            UI.worked({ steps: [
              ['8 mm tube at 60 m/s: the wall gradient?', '<span class="m">g = 8 × 60 / 0.008 = 60,000 /s</span>'],
              ['Kerosene, 800 K, φ = 1?', '<span class="m">S<sub>L</sub> = 0.38 × (800/300)<sup>1.6</sup> = 1.83 m/s → g<sub>c</sub> = 15,200 /s</span>. g > g<sub>c</sub>: safe.'],
              ['Hydrogen, same conditions?', '<span class="m">S<sub>L</sub> = 10.1 m/s → g<sub>c</sub> = 291,000 /s</span>. g < g<sub>c</sub>: <b>flashback</b>. You would need 290 m/s to hold it out.']
            ], answer: 'Hydrogen at engine conditions cannot be premixed safely in an ordinary tube.' }).el);
          sec(body, 'Step 6 · The fuel swap', sb('Same 43 MW of heat: 1.00 kg/s of kerosene or 0.358 kg/s of hydrogen. Out of the back: 3.16 kg/s of CO₂ and 1.24 kg/s of water, or no CO₂ and 3.20 kg/s of water.'));
        }
      },
      try: {
        h1: 'Keep the flame out of the injector.',
        body: 'Three rounds. Same tube, same flow-speed slider. The third is not winnable the obvious way.', level: 2,
        state: { premix: true, pfuel: 'kerosene', h2: 0, thermal: false, flash: false }, pose: 'tube', labels: ['tube', 'pflame'],
        instr: tryInstr, mount: tryMount
      },
      deeper: { where: 'sheet', title: 'What the research is about', level: 4,
        sheet(ctx, body) {
          body.appendChild(h(`<ul class="deep">
            <li><b>Why hydrogen flames misbehave.</b> Hydrogen diffuses much faster than heat (Lewis number well below 1 for lean mixtures), so lean flames wrinkle themselves (thermo-diffusive instability) and burn faster than laminar theory says. Turbulent flame-speed correlations built for hydrocarbons under-predict.</li>
            <li><b>Thermoacoustics.</b> A shorter, more compact flame responds to pressure waves at higher frequencies; combustors tuned for kerosene can sing in new modes.</li>
            <li><b>Autoignition</b> in premix ducts at high pressure-ratio conditions; flame holding behind any step or wake.</li>
            <li><b>Emissions that remain:</b> NOx, and water at altitude. More water but no soot may mean fewer, larger ice crystals and shorter-lived contrails; this is unsettled.</li></ul>`));
          sec(body, 'Read', K.refs([
            'Lefebvre and Ballal. <i>Gas Turbine Combustion</i>, 3rd ed. CRC Press, 2010.',
            'Brewer. <i>Hydrogen Aircraft Technology.</i> CRC Press, 1991.',
            'Lieuwen et al. <i>Fuel flexibility influences on premixed combustor blowout, flashback, autoignition, and stability.</i> Journal of Engineering for Gas Turbines and Power, 2008.',
            'Funke et al. <i>An overview on dry low NOx micromix combustor development for hydrogen-rich gas turbine applications.</i> International Journal of Hydrogen Energy, 2019.']));
        } }
    },
    quiz: [
      { level: 1, q: 'What comes out when hydrogen burns in air?', opts: [
        ['Water (and some NOx from the hot air), no CO₂', true, 'No carbon in, no carbon out.'],
        ['CO₂ and water, like kerosene', false, 'CO₂ needs carbon, and hydrogen has none.'],
        ['Nothing at all', false, 'The atoms have to go somewhere: they leave as water.'],
        ['Pure oxygen', false, 'Oxygen is consumed, not produced.']] },
      { level: 1, q: 'What is flashback?', opts: [
        ['The flame travelling upstream into the injector because it burns faster than the mixture arrives', true, 'Flame speed beats flow speed, usually along the wall.'],
        ['The engine running backwards', false, 'The shaft keeps turning the same way; it is the flame that moves.'],
        ['Fuel freezing in the pipes', false, 'Nothing to do with freezing.'],
        ['A bright flash at ignition', false, 'That is just light-off.']] },
      { level: 2, q: 'Why does a micromix combustor avoid flashback?', opts: [
        ['Its holes are too small for hydrogen to pass', false, 'Hydrogen passes easily; it is the smallest molecule.'],
        ['Fuel and air are not mixed until the point where they burn, so there is no flammable mixture upstream', true, 'Nothing to burn back into.'],
        ['It burns kerosene instead', false, 'It is a hydrogen design.'],
        ['It runs cold', false, 'The flames are hot; they are just very short.']] },
      { level: 4, q: 'Why can a hydrogen engine still emit NOx?', opts: [
        ['Hydrogen fuel contains nitrogen', false, 'It is pure H₂.'],
        ['NOx forms from nitrogen and oxygen in the air at high flame temperatures', true, 'It depends on temperature and time, not on the fuel’s composition.'],
        ['From the lubricating oil', false, 'Negligible.'],
        ['It cannot', false, 'It can, and stoichiometric hydrogen flames are hotter than kerosene ones.']] },
      { level: 4, q: 'Same heat release, hydrogen instead of kerosene. The mass of water in the exhaust is about…', opts: [
        ['the same', false, 'Hydrogen has more hydrogen atoms per joule.'],
        ['2.6 times more', true, '9 kg per 120 MJ against 1.24 kg per 43 MJ.'],
        ['9 times more', false, '9 is the kg of water per kg of hydrogen, not the ratio per unit of heat.'],
        ['zero', false, 'Water is the main product.']] }
    ]
  });
})();
