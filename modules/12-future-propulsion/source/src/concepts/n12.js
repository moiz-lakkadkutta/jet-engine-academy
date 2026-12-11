/* ================================================================
   n12 · Distributed propulsion (spec §7 n12) · Scene B
   ================================================================ */
(function () {
  const P = window.PHYS, P2 = window.P2, K = window.P2K, UI = M12.ui, el = M12.el, h = M12.h, fmtInt = M12.fmtInt, sec = M12.sec, clamp = M12.clamp;
  const sb = K.sb;
  const evenN = v => Math.max(2, Math.round(v / 2) * 2);

  M12.glossary([
    ['Distributed propulsion', 'Many small propulsors spread across the airframe instead of two big ones.', 'n12'],
    ['Blown wing', 'A wing in the fast slipstream of propellers: it feels a higher speed and lifts more.', 'n12'],
    ['Boundary-layer ingestion', 'BLI: feeding a propulsor with the slowed air near the airframe, so less energy refills the wake.', 'n12'],
    ['Power balance', 'Drela’s bookkeeping for BLI aircraft: power in equals dissipation in boundary layers, wakes and jets.', 'n12']
  ]);

  /* ---------- intuition A: N + landing (blow) + cruise (fold) ---------- */
  function blowInstr(ctx, host) {
    const ro = UI.readouts([
      { id: 'fb', label: 'Wing blown', unit: '%' },
      { id: 'b', label: 'Lift boost', fmt: v => '×' + v.toFixed(2) },
      { id: 'a', label: 'Wing area, of the original', unit: '%', hl: true },
      { id: 'd', label: 'Cruise drag', unit: '%', fmt: v => v > .5 ? '−' + v.toFixed(0) : '0' }
    ], ctx.phone() ? { row: true } : undefined);
    host.appendChild(ro.el); ctx.mem.bro = ro; ctx.mem.bupd && ctx.mem.bupd();
  }
  function blowMount(ctx, host) {
    const m = ctx.mem; if (m.N == null) m.N = 12; if (m.land == null) m.land = false;
    const waitHost = el('div');
    const upd = () => {
      const d = P2.dist(m.N, 1.6), ro = m.bro;
      if (ro) { ro.set('fb', d.fb * 100); ro.set('b', d.boost); ro.set('a', m.land ? d.area * 100 : 100); ro.set('d', m.land ? d.drag * 100 : 0); }
      M12.stage.set({ N: m.N, blow: m.land ? 1 : 0, chord: m.land ? d.area : 1, showLift: m.land, vjv: 1.6, fold: !!m.cruise && m.N > 2 });
      M12.stage.labels(m.cruise ? ['tips', 'props'] : m.land ? ['blown', 'ghost', 'props'] : ['props', 'le']);
    };
    m.bupd = upd;
    const touched = () => { if (waitHost.childNodes.length) return; waitHost.appendChild(UI.wait({ q: 'Jet engines could never do this, and the reason is size.',
      p: 'Shrink a gas turbine and it gets worse: the gaps around its blades do not shrink with it, the air gets “stickier” at small scale, and efficiency falls. Shrink an electric motor and it stays about as efficient. A 50 kW motor and a 5 MW motor both turn about 95% of their electricity into shaft power. That is why distributed propulsion had to wait for electric drive.' }).el); ctx.markTry('n12-blow'); };
    const s = UI.slider({ name: 'Number of propulsors', min: 2, max: 16, step: 2, value: m.N, big: true, pulse: !m.slid, ticks: [{ v: 2, label: '2' }, { v: 8, label: '8' }, { v: 12, label: '12', snap: true }, { v: 16, label: '16' }], fmt: v => String(v),
      onInput: v => { m.slid = true; m.N = evenN(v); upd(); } });
    const tl = UI.toggle({ label: 'Landing: blow the wing', value: m.land, onChange: v => { m.land = v; if (v) { m.cruise = false; tc.set(false); touched(); } upd(); } });
    const tc = UI.toggle({ label: 'Cruise: fold the small propellers', value: !!m.cruise, onChange: v => { m.cruise = v; if (v) { m.land = false; tl.set(false); } upd(); } });
    const row = el('div', { cls: 'tgrow' }); row.append(tl.el, tc.el);
    host.append(s.el, row, waitHost);
    if (m.land) touched();
    upd();
  }

  /* ---------- intuition B: swallow the wake ---------- */
  function bliInstr(ctx, host) {
    const ro = UI.readouts([{ id: 's', label: 'Power for the same thrust', unit: '%', fmt: v => '−' + v.toFixed(0), hl: true }, { id: 'v', label: 'Air into the fan', unit: 'm/s' }], ctx.phone() ? { row: true } : undefined);
    host.appendChild(ro.el); ctx.mem.lro = ro; ctx.mem.lupd && ctx.mem.lupd();
  }
  function bliMount(ctx, host) {
    const m = ctx.mem; if (m.slow == null) m.slow = .85; if (m.bli == null) m.bli = false;
    const upd = () => { const r = P2.bliSaving(m.slow); if (m.lro) { m.lro.set('s', m.bli ? r.saving * 100 : 0); m.lro.set('v', m.bli ? r.Vin : 231); } M12.stage.set({ bli: m.bli, wake: true, slow: m.slow }); M12.stage.labels(m.bli ? ['bli', 'wake'] : ['wake', 'tail']); };
    m.lupd = upd;
    const t = UI.toggle({ label: 'Tail fan', value: m.bli, onChange: v => { m.bli = v; if (v) ctx.markTry('n12-bli'); upd(); } });
    const s = UI.slider({ name: 'How slow is the air it swallows', min: .75, max: 1, step: .01, value: m.slow, fmt: v => Math.round(v * 100) + '% of flight speed', ticks: [{ v: .75, label: 'slow' }, { v: .85, label: 'typical', snap: true }, { v: 1, label: 'clean air' }],
      onInput: v => { m.slow = v; upd(); } });
    const row = el('div', { cls: 'tgrow' }); row.appendChild(t.el);
    host.append(row, s.el); upd();
  }

  /* ---------- In the engine: three places + one motor fails ---------- */
  function engMount(ctx, host) {
    const m = ctx.mem;
    host.appendChild(K.chips([
      { chip: 'Leading edge', title: 'High-lift propellers', sub: 'NASA X-57 design', body: 'Twelve of them, so the wing could be 42% of the original area. The aircraft was cancelled in 2023 before flying, mainly over motor and controller safety problems, not aerodynamics.', on: () => { M12.stage.set({ N: 12, blow: 1, chord: .44, showLift: false, fold: false, bli: false, wake: false, fail: false }); M12.stage.pose('wing'); M12.stage.labels(['le', 'blown', 'ghost']); } },
      { chip: 'Wingtips', title: 'Tip propellers', sub: 'Cruise', body: 'A propeller turning against the wingtip vortex recovers some of its energy. In cruise the small ones fold flat and the two tip propellers do the work.', on: () => { M12.stage.set({ N: 12, blow: 0, chord: .44, fold: true, bli: false, wake: false, fail: false }); M12.stage.pose('wing'); M12.stage.labels(['tips']); } },
      { chip: 'Tail cone', title: 'Boundary-layer-ingesting fan', sub: 'NASA STARC-ABL study', body: 'An electric fan of about 2.6 MW at the tail, powered by generators on the wing engines.', on: () => { M12.stage.set({ N: 2, blow: 0, chord: 1, fold: false, bli: true, wake: true, slow: .85, fail: false }); M12.stage.pose('tail'); M12.stage.labels(['bli', 'wake']); } }
    ]).el);
    const ro = UI.readouts([{ id: 'l', label: 'Thrust lost', unit: '%' }, { id: 'y', label: 'Yaw moment', unit: 'kN·m', hl: true }], { row: true });
    const fbx = el('p', { cls: 'p2big', 'aria-live': 'polite' });
    const box = el('div'); box.hidden = true;
    const seg = UI.seg({ label: 'Propulsors', value: 2, options: [[2, '2 big'], [12, '12 small']], onChange: v => show(+v) });
    const show = N => { const d = P2.dist(N); ro.set('l', d.lost * 100); ro.set('y', d.yaw); fbx.innerHTML = N === 2 ? 'Half the thrust gone, all on one side: a big yaw, held by a big fin.' : `Thrust lost ${Math.round(d.lost * 100)}% · yaw moment ${fmtInt(d.yaw)} kN·m (was 38). The fin can shrink.`;
      M12.stage.set({ N, blow: 0, chord: 1, fold: false, bli: false, wake: false, fail: true }); M12.stage.pose('fail'); M12.stage.labels(['dead', 'yaw']); };
    const btn = el('button', { type: 'button', cls: 'btn-o' }, `${M12.ico('bolt')}<span>One motor fails</span>`);
    btn.addEventListener('click', () => { box.hidden = false; btn.hidden = true; show(2); seg.set(2); ctx.markTry('n12-fail'); });
    box.append(seg.el, ro.el, fbx);
    host.append(btn, box);
  }

  /* ---------- Try it: shrink the wing ---------- */
  function tryInstr(ctx, host) {
    const lt = UI.lights(ctx.phone() ? [{ id: 'l', label: 'Lands ≤45 m/s' }, { id: 'd', label: 'Drag −10%' }] : [{ id: 'l', label: 'Lands at 45 m/s or slower' }, { id: 'd', label: 'Cruise drag −10% or better' }]);
    const ro = UI.readouts([{ id: 'v', label: 'Landing speed', unit: 'm/s', dec: 1, hl: true }, { id: 'd', label: 'Cruise drag', unit: '%', fmt: v => v > .05 ? '−' + v.toFixed(1) : '0' }, { id: 'b', label: 'Lift boost', fmt: v => '×' + v.toFixed(2) }], ctx.phone() ? { row: true } : undefined);
    if (ctx.phone()) { lt.el.classList.add('p2lt'); ctx.mem.ptop = lt.el; host.append(ro.el); } else host.append(lt.el, ro.el); ctx.mem.tlt = lt; ctx.mem.tro = ro; ctx.mem.tupd && ctx.mem.tupd();
  }
  function tryMount(ctx, host) {
    if (ctx.phone() && ctx.mem.ptop) host.appendChild(ctx.mem.ptop);
    const m = ctx.mem; if (m.tN == null) { m.tN = 4; m.tV = 1.6; m.tA = 1; }
    const fb = UI.feedback('target');
    const upd = () => {
      const d = P2.dist(m.tN, m.tV), v = P2.landing(d.boost, m.tA), drag = .35 * .6 * (1 - m.tA) * 100;
      const okL = v <= 45.05, okD = drag >= 10;
      if (m.tlt) { m.tlt.set('l', okL, v.toFixed(1) + ' m/s'); m.tlt.set('d', okD, drag > .05 ? '−' + drag.toFixed(1) + '%' : '0%'); }
      if (m.tro) { m.tro.set('v', v); m.tro.set('d', drag); m.tro.set('b', d.boost); }
      M12.stage.set({ N: m.tN, blow: 1, vjv: m.tV, chord: m.tA, showLift: true, fold: false, fail: false, bli: false, wake: false });
      if (okL && okD) { fb.set(`<b>Both lights on.</b> ${m.tN} propulsors, slipstream ${m.tV.toFixed(2)}× flight speed: a wing ${Math.round(m.tA * 100)}% of the original, cruise drag −${drag.toFixed(0)}%.`, true); ctx.markTry('n12'); twist.hidden = false; }
      else if (!okL) fb.set(`Lands at ${v.toFixed(1)} m/s: too fast. ${d.fb < .8 ? `With ${m.tN} propulsors only ${Math.round(d.fb * 100)}% of the wing is blown: lift boost ×${d.boost.toFixed(2)}. More propellers, a faster slipstream, or more wing.` : 'Blow harder or give back some wing.'}`, false);
      else fb.set(drag < .05 ? 'Lands easily, with the full wing: no saving yet. Shrink the wing until the landing light is about to go out.' : `Lands fine, but cruise drag is only −${drag.toFixed(1)}%. Shrink the wing further: the blowing has to make up the lift.`, false);
    };
    m.tupd = upd;
    const s1 = UI.slider({ name: 'Number of propulsors', min: 2, max: 16, step: 2, value: m.tN, fmt: v => String(v), ticks: [{ v: 2, label: '2' }, { v: 8, label: '8', snap: true }, { v: 16, label: '16' }], onInput: v => { m.tN = evenN(v); upd(); } });
    const s2 = UI.slider({ name: 'Slipstream speed at landing', min: 1.2, max: 2, step: .05, value: m.tV, fmt: v => v.toFixed(2) + '× flight speed', onInput: v => { m.tV = v; upd(); } });
    const s3 = UI.slider({ name: 'Wing area', min: .35, max: 1, step: .01, value: m.tA, big: true, pulse: true, fmt: v => Math.round(v * 100) + '% of original', onInput: v => { m.tA = v; upd(); } });
    const twist = el('div'); twist.hidden = true;
    const tb = el('button', { type: 'button', cls: 'btn-o' }, `${M12.ico('bolt')}<span>Now a motor fails on approach</span>`);
    const tro = el('p', { cls: 'p2big', 'aria-live': 'polite' });
    tb.addEventListener('click', () => {
      const roll = N => { const d = P2.dist(N, m.tV); return (d.fb / N) * (m.tV * m.tV - 1) / d.boost * 100; };
      M12.stage.set({ fail: true }); M12.stage.labels(['dead', 'yaw']);
      tro.innerHTML = `The outermost motor stops and its patch of wing loses its blowing. Lift lost on that side: <b>${roll(4).toFixed(1)}%</b> of the total with 4 propulsors, <b>${roll(12).toFixed(1)}%</b> with 12, and the 12-propeller wing has eleven others to share the correction. Many small units fail gently.`;
      ctx.markTry('n12-twist');
    });
    twist.append(tb, tro);
    host.append(s3.el, s1.el, s2.el, fb.el, twist);
    /* harder: BLI by hand */
    const hv = el('div');
    hv.appendChild(K.typed({ q: 'The tail fan swallows air at 80% of flight speed (231 m/s) and adds the same 60 m/s. What is the power saving against clean air?', unit: '%',
      solution: '<p><span class="m">V<sub>in</sub> = 0.8 × 231 = 185 m/s</span>, <span class="m">V<sub>j</sub> = 245 m/s</span>.</p><p><span class="m">P/ṁ = ½(245² − 185²) = 12,900 W</span> against <span class="m">15,660 W</span> for clean air.</p><p>Saving: <span class="m">1 − 12,900/15,660 ≈ 18%</span>.</p>',
      check: v => K.within(v, 16, 19, 'Right: about 18%. The slower the air you start with, the cheaper the same momentum.', 'Too small. Work out P/ṁ = ½(V_j² − V_in²) for both cases.', 'Too big. Check the squares: ½(245² − 185²).'), onRight: () => ctx.markTry('n12-hard') }).el);
    host.appendChild(UI.fold(4, hv, 'Harder: the tail fan by hand (Graduate)'));
    host.appendChild(UI.away({ title: 'Blown lift.', need: 'a strip of paper about 4 cm by 20 cm.', do: 'Hold the strip by one end, just under your lower lip, so it droops. Blow along the top of it.', see: 'It rises. Blow harder: the lift goes up faster than your effort.', why: 'Lift goes with the square of the air speed over the surface: the same effect the propellers give the wing.', safety: 'None.' }).el);
    upd();
  }

  M12.concept('n12', {
    scene: 'B', pose: 'wing',
    wait: true, refs: 4,
    nudge: 'That is the electric lever. Third lever: keep burning, but burn something with no carbon in it.',
    parts: {
      hook: {
        h1: 'What would you build if engines could be any size?',
        like: 'One big showerhead or a row of small ones along the ceiling: the same water, but now it lands exactly where you want it.',
        body: 'For a century the engine decided the aeroplane: two or four big lumps, hung where they do least harm. Electric motors change the rules. They are small, simple, and joined only by a cable. Put them anywhere. Put twelve of them along the wing.',
        state: K.B({ N: 2 }), labels: ['props'],
        enter(ctx) {
          if (M12.state().rm) { M12.stage.set({ N: 12 }); return; }
          [[900, 4], [1900, 8], [2900, 12]].forEach(([t, n]) => ctx.after(t, () => M12.stage.set({ N: n })));
        }
      },
      intuition: {
        steps: [
          { h1: 'Blow on the wing and it thinks it is flying faster.',
            like: 'Blowing over a strip of paper makes it rise.',
            body: 'A wing lifts because air moves over it. On landing the aircraft is slow, so the wing has to be big. But if a row of propellers blows fast air over the wing, the wing feels a higher speed than the aircraft has. It lifts more. So it can be smaller. And a smaller wing has less drag for the whole cruise.',
            state: ctx => K.B({ N: ctx.mem.N || 12 }), pose: 'wing', labels: ['props', 'le'],
            instr: blowInstr, mount: blowMount, next: 'Next: swallow your own wake' },
          { h1: 'Swallow your own wake.',
            body: 'The fuselage drags a layer of slowed-down air along with it and leaves it behind as a wake. That wake is wasted energy. Put a fan at the tail and feed it that slow air: it speeds the wake back up to flight speed and fills the hole. Speeding up slow air is cheaper than speeding up fast air.',
            state: ctx => K.B({ wake: true, bli: !!ctx.mem.bli, slow: ctx.mem.slow || .85 }), pose: 'tail', labels: ['wake', 'tail'],
            instr: bliInstr, mount: bliMount }
        ]
      },
      engine: {
        h1: 'Three places propulsors can earn their keep.',
        body: 'Tap a place. Then break something.',
        state: K.B({ N: 12, blow: 1, chord: .44 }), pose: 'wing', labels: ['le', 'blown', 'ghost'],
        mount: engMount
      },
      maths: {
        title: 'Where the gain really is',
        sheet(ctx, body) {
          sec(body, 'Step 1 · Does spreading the thrust help the propellers?', UI.eq({ words: 'only if the total disc area grows. Froude again.', eq: '<span class="sym" data-k="e">η<sub>i</sub></span> = <span class="frac"><span>2</span><span>1 + <span class="sqrt">1 + C<sub>T</sub></span></span></span>, &nbsp; <span class="sym" data-k="ct">C<sub>T</sub></span> = F / (q · A<sub>total</sub>)',
            keys: { e: 'ideal propulsive efficiency', ct: 'thrust coefficient: thrust per dynamic pressure per disc area' } }).el);
          const rows = [2, 12, 16].map(N => { const f = P2.froudeHub(N); return `<tr${N === 12 ? ' class="hl"' : ''}><td>${N} × ${f.d.toFixed(2)} m</td><td>${f.A.toFixed(1)}</td><td>${f.CT.toFixed(3)}</td><td>${f.eta.toFixed(3)}</td></tr>`; }).join('');
          body.appendChild(h(`<div class="p2wrap"><table class="p2tbl"><thead><tr><th>Propellers (24 m of span)</th><th>Disc area, m²</th><th>C<sub>T</sub></th><th>η<sub>i</sub></th></tr></thead><tbody>${rows}</tbody></table></div>`));
          body.appendChild(sb('Cruise thrust 18.6 kN, q = 5,390 Pa, hubs 30% of the diameter. About one point. Propellers were already big. <b>The gain is not here.</b> It is in the next two steps, where the propulsors change the airframe.'));
          sec(body, 'Step 2 · Blown lift', UI.eq({ words: 'lift goes with speed squared. If a fraction f<sub>b</sub> of the wing sits in slipstream moving at V<sub>j</sub> while the aircraft flies at V:', eq: 'C<sub>L,eff</sub> = C<sub>L,max</sub> · (1 + f<sub>b</sub> · ((V<sub>j</sub>/V)² − 1))',
            so: 'with f<sub>b</sub> = 0.8 and V<sub>j</sub>/V = 1.6: ×2.25. Same landing speed with 1/2.25 = 44% of the wing. If the wing is 35% of cruise drag and 60% of that scales with area, cruise drag falls by 0.35 × 0.6 × 0.56 = 12%.' }).el);
          sec(body, 'Step 3 · Boundary-layer ingestion', UI.eq({ words: 'power and thrust per kg/s of air through the fan.', eq: 'P/ṁ = ½ · (V<sub>j</sub>² − V<sub>in</sub>²), &nbsp; F/ṁ = V<sub>j</sub> − V<sub>in</sub>' }).el,
            UI.worked({ steps: [
              ['Clean air, V<sub>in</sub> = 231 m/s, add 60 m/s?', '<span class="m">V<sub>j</sub> = 291 → P/ṁ = ½(291² − 231²) = 15,660 W</span>'],
              ['Wake air at 85%, V<sub>in</sub> = 196.6 m/s?', '<span class="m">V<sub>j</sub> = 256.6 → P/ṁ = 13,600 W</span>'],
              ['Saving?', '<span class="m">1 − 13,600/15,660 = 13%</span>']
            ], answer: 'The slower the air you start with, the less energy it takes to add the same momentum. The ideal propulsor leaves no wake and no jet: just still air behind the aircraft.' }).el);
        }
      },
      try: {
        h1: 'Shrink the wing.',
        body: 'Make the wing as small as you can while still landing at 45 m/s. Both lights on means a real cruise saving.', level: 2,
        state: ctx => K.B({ N: ctx.mem.tN || 4, blow: 1, showLift: true, vjv: ctx.mem.tV || 1.6, chord: ctx.mem.tA || 1 }), pose: 'wing', labels: ['blown', 'ghost'],
        instr: tryInstr, mount: tryMount
      },
      deeper: { where: 'sheet', title: 'What the research is about', level: 4,
        sheet(ctx, body) {
          body.appendChild(h(`<ul class="deep">
            <li><b>Bookkeeping.</b> For BLI, thrust and drag stop being separable when the engine swallows the airframe’s boundary layer. The right accounting is a power balance: mechanical power in equals dissipation in boundary layers, wakes and jets. Measured in a wind tunnel on the MIT/NASA D8 “double bubble”: about 6 to 9% less power.</li>
            <li><b>The price.</b> The fan lives in permanently distorted inflow: once-per-revolution forcing on every blade, a new aeromechanics and noise problem.</li>
            <li><b>Turboelectric penalty against aero gain.</b> The 12% chain loss (idea 4) must be beaten by the BLI and wing gains. Whether it is depends on cable and machine weights, exactly an idea-13 question.</li>
            <li><b>Flown so far: mostly small.</b> EcoPulse (Daher, Safran, Airbus: six electric propellers on a TBM, flown 2023 to 2024) and many eVTOL prototypes. No large distributed-propulsion airliner has flown.</li></ul>`));
          sec(body, 'Read', K.refs([
            'Kim. <i>Distributed propulsion vehicles.</i> ICAS 2010.',
            'Borer et al. <i>Design and performance of the NASA SCEPTOR distributed electric propulsion flight demonstrator.</i> AIAA 2016-3920, 2016.',
            'Drela. <i>Power balance in aerodynamic flows.</i> AIAA Journal, 2009.',
            'Hall et al. <i>Boundary layer ingestion propulsion benefit for transport aircraft.</i> Journal of Propulsion and Power, 2017.']));
        } }
    },
    quiz: [
      { level: 1, q: 'Why can a wing with propellers blowing over it be smaller?', opts: [
        ['The wing feels faster air than the aircraft’s own speed, so it lifts more', true, 'Lift goes with the square of the air speed over the wing.'],
        ['Propellers hold the aircraft up directly', false, 'They push forwards. The extra lift comes from the wing in their slipstream.'],
        ['Small wings are stronger', false, 'Strength is not the point here.'],
        ['The motors are lighter than fuel', false, 'Irrelevant to lift.']] },
      { level: 2, q: 'Why did distributed propulsion wait for electric motors?', opts: [
        ['Jet engines are too loud to put side by side', false, 'Noise matters, but it is not the main reason.'],
        ['Small gas turbines are inefficient; small electric motors are not', true, 'Scale hurts turbines (clearances, viscous losses) but hardly touches motors.'],
        ['Regulations forbade more than four engines', false, 'No such rule.'],
        ['Wings could not carry the weight', false, 'Many small units spread the load rather well.']] },
      { level: 2, q: 'Splitting the same total propeller disc area into more, smaller propellers changes ideal propulsive efficiency…', opts: [
        ['a lot: more is always better', false, 'Efficiency depends on total area and thrust, not on the count.'],
        ['not at all', true, 'Froude efficiency depends only on thrust per total disc area.'],
        ['it halves', false, 'Nothing in the disc theory does that.'],
        ['it depends on battery size', false, 'The battery is not in this equation.']] },
      { level: 4, q: 'A fan ingests air at 196.6 m/s instead of 231 m/s and adds the same 60 m/s. Power per kg/s falls from 15,660 W to…', opts: [
        ['13,600 W', true, '½(256.6² − 196.6²). Adding momentum to slower air costs less energy.'],
        ['15,660 W, unchanged', false, 'Kinetic energy depends on the squares of the speeds, so the starting speed matters.'],
        ['7,800 W', false, 'That would need air at about half flight speed.'],
        ['18,000 W', false, 'Slower inflow lowers the cost; it does not raise it.']] },
      { level: 4, q: 'Why is “thrust minus drag” awkward for a BLI aircraft?', opts: [
        ['Thrust cannot be measured in flight', false, 'True in practice for any aircraft, but not the conceptual issue.'],
        ['The propulsor changes the airframe’s wake and the airframe changes the propulsor’s inflow, so the two cannot be cleanly separated; a power balance is used instead', true, 'Drela’s power-balance method books dissipation rather than forces.'],
        ['BLI aircraft have no drag', false, 'They have plenty; some of its wake is re-energised.'],
        ['Electric fans produce no thrust', false, 'They do.']] }
    ]
  });
})();
