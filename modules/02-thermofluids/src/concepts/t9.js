/* t9 · Shocks & expansion waves (Builder C) */
const html = TF.html || String.raw;
const C = TF.C, D2R = Math.PI / 180;
const sq = Math.sqrt, pow = Math.pow;

/* one nozzle state, shared by the stepper and the throttle widget */
function nozzleState(ar, pb, g = 1.4) {
  const gas = TF.gas, xt = 0.38, area = C.cdArea(ar, 2.2, xt), st = gas.nozzle(ar, pb, g);
  let xs = null;
  if (st.regime === 'shock-inside') { const c = 1 - 2 * (st.As_At - 1) / (ar - 1); xs = xt + (1 - xt) * Math.acos(Math.max(-1, Math.min(1, c))) / Math.PI; }
  const M = x => { const a = area(x);
    if (st.regime === 'subsonic') return gas.M_from_A(a / st.Astar_At, false, g);
    if (x <= xt) return gas.M_from_A(a, false, g);
    if (st.regime === 'shock-inside') return x < xs ? gas.M_from_A(a, true, g) : gas.M_from_A(a * st.p0r, false, g);
    return gas.M_from_A(a, true, g); };
  const p = x => (st.regime === 'shock-inside' && x >= xs ? st.p0r : 1) * gas.p_p0(M(x), g);
  let name;
  if (st.regime === 'subsonic') name = pb > st.pb1 + 0.004 ? 'Subsonic everywhere: a venturi' : 'Just choked: Mach 1 at the throat';
  else if (st.regime === 'shock-inside') name = pb < st.pb2 + 0.004 ? 'Shock standing at the exit' : 'Normal shock inside the nozzle';
  else name = { overexpanded: 'Over-expanded: the room squeezes the jet', design: 'Design point: jet pressure equals the room', underexpanded: 'Under-expanded: the jet bursts outwards' }[st.regime];
  return { st, area, M, p, xs, xt, name, plume: { regime: st.regime, Me: st.Me, Mj: st.Mj } };
}
function syncStage(ctx, params) { try { const s = ctx.stage && ctx.stage.get && ctx.stage.get(); if (s && s.scene === 'duct' && s.params && s.params.shape === 'cd') ctx.stage.set(params); } catch (e) { /* optional */ } }

TF.registerConcept({
  id: 't9', chapter: 3, level: 3,
  title: 'Shocks & expansion waves',
  short: 'Shocks',
  oneLine: 'Normal and oblique shocks and Prandtl-Meyer expansions.',
  analogy: 'A traffic jam that appears suddenly on a motorway: the flow changes in an instant.',
  everyday: { felt: 'A traffic jam that appears from nowhere', know: 'Flow that cannot be warned changes all at once' },
  minutes: 55, prereqs: ['t8'], uses: ['i2', 'i4'],
  exercise: [{ file: '03-shocks-and-nozzle.ipynb', title: 'Shocks, a nozzle solver and an inlet design', minutes: 90 }],
  stage: {
    scene: 'duct', pose: 'throat',
    params: { shape: 'cd', throat: 0.5, exitRatio: 2, pb: 0.75, T0: 900, p0: 300, plume: true },
    controls: [
      { key: 'pb', label: 'Back pressure', min: 0.03, max: 1, step: 0.005, value: 0.75, fmt: v => v.toFixed(2) + ' p0' },
      { key: 'exitRatio', label: 'Exit size', min: 1.2, max: 4, step: 0.05, value: 2, fmt: v => v.toFixed(2) + ' x throat' }
    ],
    probeAt: 2.5
  },
  beats: {
    hook: { params: { pb: 0.95 } },
    intuition: { params: { pb: 0.75 } },
    engine: { scene: 'engine', pose: 'engine', params: { focus: 'fan' } },
    maths: { scene: 'wedge', pose: 'side', params: { M1: 2, theta: 10 }, controls: [
      { key: 'theta', label: 'Turn the wall', min: -30, max: 40, step: 0.5, value: 10, fmt: v => v.toFixed(1) + '°' },
      { key: 'M1', label: 'Mach number', min: 1.05, max: 5, step: 0.01, value: 2, fmt: v => v.toFixed(2) }] },
    tryit: { pose: 'exit', params: { pb: 0.3 } },
    deeper: { pose: 'calm', speed: 0.5 }, quiz: { pose: 'calm', speed: 0.5 }
  },
  sections: {
    hook: html`
<p class="hookline">Motorway traffic is flowing at full speed. Somewhere ahead, one driver brakes.</p>
<p>Seconds later there is a wall of nearly stopped cars, and the wall creeps backwards up the road although no car ever reverses. Drivers arriving get no warning: they are in free flow, then they are in the jam. Supersonic air cannot be warned either. So when it has to change, it changes all at once, in a jump a few ten-thousandths of a millimetre thick. That jump is a <dfn data-term title="A near-instant jump in pressure, density and temperature where a supersonic flow is forced to slow.">shock wave</dfn>.</p>`,

    intuition: html`
<p>Flow slower than sound hears what is coming. Pressure news runs ahead and the air adjusts smoothly. Flow faster than sound outruns its own news. When something downstream demands a change, an obstacle or simply a higher pressure, the adjustment piles up into a <b>shock</b>: a surface almost without thickness, across which pressure, density and temperature jump up and speed drops.</p>
<ul>
<li>A <b>normal shock</b> stands square across the flow. The flow goes in supersonic and comes out subsonic, always.</li>
<li>An <b>oblique shock</b> stands at an angle, made by a wedge or a turning wall. It is weaker, turns the flow, and usually leaves it still supersonic. A boat's bow wave is its water cousin.</li>
<li>An <dfn data-term title="A fan of weak waves where a supersonic flow turns away from itself: it speeds up, cools and thins without loss.">expansion fan</dfn> is the opposite and gentler thing. Where the wall turns away from a supersonic flow, the flow turns to follow it, speeds up, cools and thins, smoothly and with no loss.</li>
</ul>
<p>Why is squeezing sudden and stretching gradual? Compression waves each warm the gas a little, so each travels faster than the one before and they catch up into a single steep front. Expansion waves each cool the gas, fall behind one another, and spread out into a fan.</p>
<div class="like"><p>The traffic jam. Cars pile in at the back faster than word can pass along the queue, so the edge of the jam stays sharp.</p></div>
<div data-widget="t9-jam"></div>
<div class="surprise"><p>A shock raises the pressure, yet leaves the flow poorer. The static pressure jumps (4.5 times at Mach 2), but the total pressure, the pressure you could have had by slowing the flow gently, falls by 28%. Entropy has been made in a millionth of a second, and that loss can never be recovered.</p>
<p>And the useful twist: weak shocks are almost free. At Mach 1.1 a normal shock loses 0.1% of total pressure. At Mach 1.4, 4%. At Mach 2, 28%. At Mach 3, 67%. So if you must slow a supersonic flow, do it with several weak shocks, not one strong one.</p></div>
<h3 class="t9-h3">Walking the nozzle</h3>
<p>Six back pressures, one nozzle whose exit is twice its throat. Each step moves the rig too.</p>
<div data-widget="t9-walk"></div>`,

    engine: html`
<dl class="engine-facts">
<dt>Fan tips are supersonic</dt>
<dd>At take-off the tip of the fan blade meets the air at <span class="num">about Mach 1.3 to 1.4</span>, so a shock stands in each passage near the tip. At Mach 1.4 a normal shock more than doubles the pressure (<span class="num">2.12</span> times) for a <span class="num">4%</span> loss in total pressure. Designers sweep and shape the blade to keep the Mach number just ahead of the shock nearer 1.3, where the loss is <span class="num">2%</span>.</dd>
<dt>The buzz-saw</dt>
<dd>That rasp you hear from a big turbofan at take-off is the fan-tip shocks, one per blade, spiralling forward out of the inlet.</dd>
<dt>Cruise</dt>
<dd>The fan nozzle is choked and slightly under-expanded (pressure ratio <span class="num">about 2.3</span>), so the jet carries a train of weak shock cells, a source of cabin noise at the back of the aircraft.</dd>
<dt>Afterburners</dt>
<dd>Fighters use a converging-diverging nozzle with moving petals to match the exit area to the pressure ratio. The row of bright diamonds in the exhaust at take-off is the shock pattern of step 5, lit up where each shock reheats unburnt fuel.</dd>
<dt>Supersonic inlets</dt>
<dd>They slow the air with two or three weak oblique shocks and then one weak normal shock, keeping <span class="num">90% to 95%</span> of the total pressure at Mach 2, where a single normal shock would keep <span class="num">72%</span> (<a data-tree="i2">i2</a>).</dd>
</dl>`,

    maths: html`
<div class="step"><p class="before">Draw a thin control volume (<a data-go="t5">t5</a>) around a normal shock and apply mass, momentum and energy conservation. Three equations give the state behind from the Mach number in front.</p><div class="eq">\[ \begin{gathered} M_2^2 = \frac{1 + \frac{\gamma - 1}{2} M_1^2}{\gamma M_1^2 - \frac{\gamma - 1}{2}} \\ \frac{p_2}{p_1} = 1 + \frac{2\gamma}{\gamma + 1}\left(M_1^2 - 1\right) \\ \frac{\rho_2}{\rho_1} = \frac{(\gamma + 1) M_1^2}{(\gamma - 1) M_1^2 + 2} \end{gathered} \]</div><p class="after">Temperature follows from the gas law, \(T_2/T_1 = (p_2/p_1)/(\rho_2/\rho_1)\). Total temperature does not change: no heat, no work.</p></div>
<div class="step"><p class="before">The price.</p><div class="eq">\[ \begin{gathered} \frac{p_{02}}{p_{01}} = \left(\frac{\rho_2}{\rho_1}\right)^{\gamma/(\gamma - 1)} \left(\frac{p_1}{p_2}\right)^{1/(\gamma - 1)} \\ \Delta s = -R \ln\frac{p_{02}}{p_{01}} \end{gathered} \]</div><p class="after">The same equations allow a jump the other way, from subsonic to supersonic, but that one would lower entropy. The second law is what forbids it. For weak shocks the loss grows like the cube of \((M_1^2 - 1)\), which is why they are nearly free.</p></div>
<div class="step"><p class="before">An oblique shock is a normal shock for the part of the velocity that crosses it; the part along it is untouched. With wave angle \(\beta\) and turning angle \(\theta\):</p><div class="eq">\[ \tan\theta = 2\cot\beta\,\frac{M_1^2 \sin^2\beta - 1}{M_1^2(\gamma + \cos 2\beta) + 2} \]</div><p class="after">Use \(M_1 \sin\beta\) in the normal-shock formulas. For each turn there are two solutions, weak and strong; nature usually picks the weak one. Past a maximum turn (23° at Mach 2) there is no solution and the shock detaches and stands off as a bow wave.</p></div>
<div class="step"><p class="before">For smooth turning away from the flow, the Prandtl-Meyer function gives the total angle a flow has turned through to reach Mach M from Mach 1.</p><div class="eq">\[ \begin{aligned} \nu(M) = {} &\sqrt{\frac{\gamma + 1}{\gamma - 1}}\,\tan^{-1}\!\sqrt{\frac{\gamma - 1}{\gamma + 1}\left(M^2 - 1\right)} \\ &- \tan^{-1}\!\sqrt{M^2 - 1} \end{aligned} \]</div><p class="after">Turn a further angle \(\theta\) and \(\nu(M_2) = \nu(M_1) + \theta\). No loss: total pressure is unchanged.</p></div>
<div class="step" data-lv="4"><p class="before">Shock diamonds repeat with a spacing set by the jet's fully expanded Mach number \(M_j\) and its width D (Prandtl's formula, refined by Pack).</p><div class="eq">\[ L \approx 1.306\, D \sqrt{M_j^2 - 1} \]</div><p class="after">Count diamonds in a photo and you can estimate the jet's Mach number. Exercise 03 does exactly that.</p></div>
<div class="worked"><h3>Normal shock at Mach 2</h3><p>Air, \(\gamma = 1.4\), \(M_1 = 2\).</p><details><summary>Show the working</summary><p>\(p_2/p_1 = 1 + \tfrac{2.8}{2.4}(4 - 1) = 4.5\); \(\rho_2/\rho_1 = 2.4 \times 4/(0.4 \times 4 + 2) = 2.667\); \(T_2/T_1 = 4.5/2.667\).</p><p class="answer">M2 = 0.577; p x 4.5; ρ x 2.667; T x 1.6875; p0 x 0.721</p></details></div>
<div class="worked"><h3>The same job done gently</h3><p>Mach 2 flow meets a 10° wedge, then a normal shock.</p><details><summary>Show the working</summary><p>The weak solution is \(\beta = 39.3°\), so the normal component is \(2 \sin 39.3° = 1.267\); pressure x 1.707, total pressure x 0.985, and \(M_2 = 1.64\). Follow it with a normal shock at Mach 1.64: total pressure x 0.880.</p><p class="answer">0.985 x 0.880 = 0.866 kept, against 0.721 for one normal shock</p></details></div>
<div class="worked"><h3>Expansion</h3><p>Mach 2 flow turns 10° away round a corner.</p><details><summary>Show the working</summary><p>\(\nu(2) = 26.38°\), so \(\nu(M_2) = 36.38°\), giving \(M_2 = 2.385\).</p><p class="answer">Mach 2.385; p x 0.548; T x 0.842; p0 unchanged</p></details></div>
<div class="worked" data-lv="4"><h3>Where the shock stands</h3><p>Nozzle with exit area twice the throat, back pressure 0.75 of supply.</p><details><summary>Show the working</summary><p>The three critical back-pressure ratios are 0.937 (just choked), 0.513 (shock at exit), 0.0939 (design). At 0.75 the shock is inside: <code>TF.gas.nozzle(2, 0.75)</code> puts it where the area is 1.40 times the throat and the Mach number is 1.76; total pressure x 0.829; exit Mach 0.38.</p><p class="answer">Shock at A/A_throat = 1.40</p></details></div>`,

    tryit: html`
<div data-predict="t9-p1"></div>
<div data-widget="t9-cd"></div>
<div data-widget="t9-wedge"></div>`,

    deeper: html`
<div data-lv="3"><p><b>Rankine-Hugoniot.</b> The jump conditions are the Rankine-Hugoniot relations. Plot them as pressure against volume (the Hugoniot curve) beside an isentrope and you can see the entropy rise as the gap between the curves.</p></div>
<div data-lv="4"><p><b>Inside the jump.</b> Inside a shock, viscosity and heat conduction smear the jump over a few mean free paths (about 0.07 micrometres each at sea level). That is where the entropy is made; the jump conditions do not care how.</p>
<p><b>Shock meets boundary layer.</b> When a shock meets a boundary layer its pressure rise travels upstream through the slow air near the wall. A turbulent layer separates under a pressure ratio of about 1.4 to 1.5, which a normal shock reaches near Mach 1.3. That is the real reason fan designers work so hard to hold the pre-shock Mach number down (<a data-go="t6">t6</a>).</p>
<p><b>The rest of the zoo.</b> Shock reflections (regular and Mach), shock polars, conical shocks on spike inlets (Taylor-Maccoll), inlet buzz and unstart: all in Anderson and in Seddon and Goldsmith.</p></div>
<div data-lv="5"><p><b>Open problems.</b> Shock-cell noise, shock and turbulence interaction, and unsteady shock motion in transonic fans (flutter, <a data-tree="m12">m12</a>) are open research areas.</p></div>
<ul class="refs">
<li>J. D. Anderson, <i>Modern Compressible Flow</i>, 3rd ed., McGraw-Hill, 2003, ch. 3, 4, 5 and 9. <span>Normal, oblique and expansion waves, and the method of characteristics.</span></li>
<li>H. W. Liepmann and A. Roshko, <i>Elements of Gasdynamics</i>, Wiley, 1957, ch. 2 to 4. <span>The shock as a thermodynamic object, beautifully argued.</span></li>
<li>Ames Research Staff, <i>Equations, Tables, and Charts for Compressible Flow</i>, NACA Report 1135, 1953. <span>The θ-β-M chart you dragged, in its original form.</span></li>
<li>H. Babinsky and J. K. Harvey (eds.), <i>Shock Wave-Boundary-Layer Interactions</i>, Cambridge University Press, 2011. <span>Where shocks meet walls: separation, unsteadiness, control.</span></li>
<li>C. K. W. Tam, "Supersonic jet noise", <i>Annual Review of Fluid Mechanics</i> 27 (1995) 17-43. <span>Why shock cells scream and screech.</span></li>
<li>D. C. Pack, "A note on Prandtl's formula for the wave-length of a supersonic gas jet", <i>Quarterly Journal of Mechanics and Applied Mathematics</i> 3 (1950) 173-181. <span>The 1.306 in the diamond spacing.</span></li>
<li>J. Seddon and E. L. Goldsmith, <i>Intake Aerodynamics</i>, 2nd ed., Blackwell Science, 1999. <span>Multi-shock inlets, buzz and unstart.</span></li>
<li>N. A. Cumpsty, <i>Compressor Aerodynamics</i>, Longman, 1989 (revised Krieger, 2004), ch. 5. <span>Shocks in transonic fan passages.</span></li>
</ul>`
  },
  predicts: {
    't9-p1': {
      prompt: 'The nozzle is choked and the widening part is running supersonic, at low pressure. But the room it exhausts into is at a much higher pressure. How does the flow get back up to room pressure?',
      options: [
        { t: 'It slows down smoothly through the widening part', common: true, why: 'A subsonic flow would. But supersonic flow speeds up in a widening duct. It is going the wrong way and cannot hear the room.' },
        { t: 'It cannot: the room pressure drops to match', why: 'The room is very large.' },
        { t: 'With a sudden jump: a shock', ok: true, why: 'Drag the back pressure and watch where it stands.' }
      ],
      gate: 't9-cd'
    }
  },
  widgets: {
    /* ------------------------------------------------------------------ */
    't9-walk': {
      title: 'Walking the nozzle', lv: 2,
      mount(el, ctx) {
        const steps = [
          [0.97, 'Subsonic everywhere: a venturi. Speeds up to the throat, slows down after.'],
          [0.937, 'The throat just reaches Mach 1. From here on the mass flow is frozen.'],
          [0.75, 'Supersonic after the throat, then a normal shock standing in the widening part, then subsonic to the exit. Lower the pressure and the shock moves downstream.'],
          [0.513, 'The shock is exactly at the exit.'],
          [0.3, 'The nozzle is now supersonic all the way, but the jet comes out at lower pressure than the room. The room squeezes it through slanted shocks: <b>over-expanded</b>. Diamonds appear.'],
          [0.094, 'Jet pressure equals room pressure. No waves. This is the <b>design point</b>. Any lower and the jet comes out at higher pressure than the room and bursts outwards through expansion fans: <b>under-expanded</b>. Diamonds again.']];
        let pb = steps[0][0], ready = false; C.root(el);
        const pic = C.canvas(el, { ctx, h: w => w < 420 ? 200 : 220, label: 'The nozzle at the current step', draw(g, w, h, th) {
          const s = nozzleState(2, pb); C.night(g, 0, 0, w, h);
          C.drawNozzle(g, { x: 0, y: 30, w, h: h - 62 }, { area: s.area, x0: 0, x1: 1, xt: s.xt, maxA: 2.3, M: s.M, shockX: s.xs, plume: s.plume, machTags: tagsFor(s) });
          C.text(g, 'back pressure ' + pb.toFixed(3) + ' p₀', 12, 17, { th, mono: true, color: C.NINK });
          C.text(g, s.name, 12, h - 15, { th, color: C.NINK });
        } });
        const box = C.el('div'); el.appendChild(box);
        const sp = TF.ui.stepper(box, { steps: steps.map((s, i) => ({ title: 'Back pressure ' + s[0], html: '<p>' + s[1] + '</p>', onEnter: () => { pb = s[0]; pic.redraw(); if (ready) syncStage(ctx, { exitRatio: 2, pb }); } })), onStep: () => {} });
        ready = true;
        return { unmount() { pic.destroy(); } };
      }
    },
    /* ------------------------------------------------------------------ */
    't9-cd': {
      title: 'Throttle the nozzle', lv: 2,
      notice: [
        'The mass-flow readout freezes as soon as the throat chokes.',
        'The shock walks down the nozzle as the back pressure falls, getting stronger as it goes.',
        'Diamonds appear on both sides of the design point, but for opposite reasons.',
        'A nozzle that is perfect at altitude is over-expanded at sea level, which is why fighter nozzles move.'
      ],
      mount(el, ctx) {
        let ar = 2, g = 1.4, u = 0.25; const traces = []; let lastTraced = null;
        const pbOf = u => u <= 0.75 ? 1 - 0.8 * u / 0.75 : pow(10, Math.log10(0.2) + (u - 0.75) / 0.25 * (Math.log10(0.01) - Math.log10(0.2)));
        const uOf = pb => pb >= 0.2 ? (1 - pb) * 0.75 / 0.8 : 0.75 + 0.25 * (Math.log10(pb) - Math.log10(0.2)) / (Math.log10(0.01) - Math.log10(0.2));
        const S = C.scaffold(el, 'stack');
        const cur = () => nozzleState(ar, pbOf(u), g);
        const pic = C.canvas(S.vis, { ctx, h: w => w < 420 ? 230 : 250, label: 'Converging-diverging nozzle coloured by static temperature, with Mach numbers marked and its jet', draw(gc, w, h, th) {
          const s = cur(); C.night(gc, 0, 0, w, h);
          const r = C.drawNozzle(gc, { x: 0, y: 28, w, h: h - 80 }, { area: s.area, x0: 0, x1: 1, xt: s.xt, maxA: Math.max(2.3, ar), M: s.M, shockX: s.xs, plume: s.plume, g, machTags: tagsFor(s) });
          if (s.xs !== null) C.text(gc, 'shock: Mach ' + s.st.Mshock.toFixed(2) + ' → ' + s.M(Math.min(1, s.xs + 1e-4)).toFixed(2), Math.min(Math.max(r.X(s.xs), 120), w - 120), 14, { th, mono: true, align: 'center', color: '#fff1d6' });
          // temperature key: colour is temperature everywhere in this module; Mach is the streak length and the tags
          const kw = Math.min(200, w - 24); C.tempKey(gc, 12, h - 36, kw, 300, 1000, th, w - kw - 24 > 150 ? 'colour: static temperature' : '');
        } });
        const plot = C.canvas(S.vis, { ctx, h: w => w < 420 ? 240 : 260, label: 'Pressure along the nozzle', draw(gc, w, h, th) {
          const s = cur(), pb = pbOf(u);
          const m = C.chart(gc, { x: 0, y: 4, w, h: h - 4 }, { x: { min: 0, max: 1.12, label: 'Along the nozzle: inlet, throat, exit, room', ticks: [0, s.xt, 1], fmt: v => v === 0 ? 'in' : v === 1 ? 'exit' : 'throat' }, y: { min: 0, max: 1.02, label: 'p / p₀', ticks: [0, 0.2, 0.4, 0.6, 0.8, 1] } }, th);
          const crit = [[s.st.pb1, 'just choked'], [s.st.pb2, 'shock at exit'], [s.st.pb3, 'design']]; crit.forEach(([v]) => C.hline(gc, m, v, { color: th.ink3, width: 1 }));
          traces.forEach((tr, i) => C.series(gc, m, tr, { color: th.ink3, width: 1.5, alpha: 0.35 + 0.08 * i }));
          const pts = profile(s); C.series(gc, m, pts, { color: '#ff4f00', width: 3 });
          crit.forEach(([v, lab], i) => i === 0 ? C.text(gc, lab + ' ' + v.toFixed(3), m.X(1) - 6, m.Y(v) - 11, { th, color: th.ink2, align: 'right', bg: C.rgba(th.surface, 0.85) }) : C.text(gc, lab + ' ' + v.toFixed(3), m.X(0) + 6, m.Y(v) + 12, { th, color: th.ink2, align: 'left', bg: C.rgba(th.surface, 0.85) })); // lower two sit left, below their lines, where the curve never goes
          // the room
          gc.save(); gc.strokeStyle = th.cold; gc.lineWidth = 3; gc.beginPath(); gc.moveTo(m.X(1.02), m.Y(pb)); gc.lineTo(m.X(1.12), m.Y(pb)); gc.stroke(); gc.restore();
          C.text(gc, 'room', m.X(1.07), m.Y(pb) + (pb > 0.5 ? 14 : -14), { th, align: 'center', color: th.cold, weight: 600 });
        } });
        function profile(s) { const xs = C.linspace(0, 1, 121); if (s.xs !== null) { xs.push(s.xs - 1e-6, s.xs + 1e-6); xs.sort((a, b) => a - b); } return xs.map(x => [x, s.p(x)]); }
        const ctlA = C.el('div', { class: 'w-controls t9-cols' }); S.ctl.appendChild(ctlA);
        const sPb = C.ui.slider(ctlA, { label: 'Back pressure', min: 0, max: 1, step: 0.001, value: u, fmt: v => pbOf(v).toFixed(pbOf(v) < 0.1 ? 3 : 2) + ' p₀', onInput: v => { u = v; trace(); upd(); syncStage(ctx, { pb: Math.max(0.03, pbOf(u)) }); } });
        const sAr = C.ui.slider(ctlA, { label: 'Exit size', min: 1.2, max: 4, step: 0.01, value: ar, fmt: v => v.toFixed(2) + ' x throat', onInput: v => { ar = v; traces.length = 0; upd(); syncStage(ctx, { exitRatio: ar }); } });
        C.ui.seg(ctlA, { label: 'Gas', options: [['1.4', 'γ 1.40'], ['1.33', 'γ 1.33']], value: '1.4', onChange: v => { g = +v; traces.length = 0; upd(); } });
        C.ui.chips(S.ctl, [{ label: 'Sea level, fighter at full reheat', ar: 1.6, pb: 0.25 }, { label: 'Design point', ar: null, pb: 'design' }, { label: 'Vacuum', ar: null, pb: 0.01 }], c => {
          if (c.ar) { ar = c.ar; sAr.set(ar, true); } const pb = c.pb === 'design' ? TF.gas.nozzle(ar, 0.5, g).pb3 : c.pb; u = uOf(pb); sPb.set(u, true); traces.length = 0; upd(); syncStage(ctx, { exitRatio: ar, pb: Math.max(0.03, pb) }); });
        const banner = C.ui.tag(S.ctl);
        const R = C.readouts(S.ctl, [{ key: 'mf', label: 'Mass flow, of choked', unit: '%' }, { key: 'Me', label: 'Exit Mach', unit: '' }, { key: 'sh', label: 'Shock at A/A* (Mach before it)', unit: '' }, { key: 'loss', label: 'Total pressure lost in nozzle', unit: '%' }, { key: 'cf', label: 'Thrust coefficient', unit: '', big: true }]);
        const adv = C.el('details', { class: 't9-adv' }, C.el('summary', {}, 'Advanced: which exit size gives the most thrust at this back pressure?')); S.ctl.appendChild(adv);
        const cfp = C.canvas(adv, { ctx, h: 220, label: 'Thrust coefficient against exit area ratio', draw(gc, w, h, th) {
          const pb = pbOf(u), f = a => C.thrustCoef(a, pb, g).CF, ars = C.linspace(1.02, 4, 150), vals = ars.map(f), mx = Math.max(...vals);
          const m = C.chart(gc, { x: 0, y: 4, w, h: h - 4 }, { x: { min: 1, max: 4, label: 'Exit area / throat area' }, y: { min: Math.max(0, Math.min(...vals) - 0.05), max: mx * 1.06, label: 'Thrust coefficient' } }, th);
          C.series(gc, m, ars.map((a, i) => [a, vals[i]]), { color: th.ink, width: 2.5 });
          const ib = vals.indexOf(mx); C.dot(gc, m.X(ars[ib]), m.Y(mx), 5, th.good); C.text(gc, 'peak: perfectly expanded', m.X(ars[ib]), m.Y(mx) - 14, { th, align: ars[ib] > 3 ? 'right' : 'center', color: th.good, weight: 600 });
          C.handle(gc, m.X(ar), m.Y(f(ar)), th);
        } });
        adv.addEventListener('toggle', () => cfp.redraw(true));
        function trace() { const pb = pbOf(u); if (lastTraced === null || Math.abs(pb - lastTraced) > 0.05) { const s = cur(); traces.push(profile(s)); if (traces.length > 6) traces.shift(); lastTraced = pb; } }
        function upd() {
          const s = cur(), pb = pbOf(u), tc = C.thrustCoef(ar, pb, g);
          banner.set(s.name, s.st.regime === 'design' ? 'good' : null);
          R.mf.set((s.st.regime === 'subsonic' ? 100 * s.st.mdot : 100).toFixed(1), s.st.regime === 'subsonic' ? null : 'warn');
          R.Me.set(s.st.Me.toFixed(3)); R.sh.set(s.xs !== null ? s.st.As_At.toFixed(3) + ' (' + s.st.Mshock.toFixed(2) + ')' : 'none');
          R.loss.set(s.st.regime === 'shock-inside' ? (100 * (1 - s.st.p0r)).toFixed(1) : '0.0'); R.cf.set(tc.CF.toFixed(3));
          pic.redraw(); plot.redraw(); if (adv.open) cfp.redraw();
        }
        trace(); upd();
        return { unmount() { pic.destroy(); plot.destroy(); cfp.destroy(); } };
      }
    },
    /* ------------------------------------------------------------------ */
    't9-wedge': {
      title: 'Turn a supersonic flow', lv: 3,
      notice: [
        'The same 10° turn costs 1.5% of total pressure as a compression and nothing as an expansion.',
        'Shocks get steeper and stronger as the turn grows.',
        'Near Mach 1 almost any turn detaches the shock.'
      ],
      mount(el, ctx) {
        const gas = TF.gas; let M1 = 2, th = 10, strong = false, hot = false, staged = false;
        const S = C.scaffold(el, 'split');
        const sol = () => { if (th > 0.01) { const mx = gas.thetaMax(M1); if (th * D2R > mx.theta) return { kind: 'detached', mx }; const o = gas.oblique(M1, th * D2R, strong); return { kind: 'shock', o, mx }; }
          if (th < -0.01) { const nu2 = gas.nu(M1) - th * D2R, M2 = gas.M_from_nu(nu2), r = (1 + 0.2 * M1 * M1) / (1 + 0.2 * M2 * M2); return { kind: 'fan', M2, T: r, p: pow(r, 3.5), mu1: Math.asin(1 / M1), mu2: Math.asin(1 / M2) }; }
          return { kind: 'none' }; };
        const field = C.canvas(S.vis, { ctx, h: w => w < 420 ? 230 : 250, label: 'Supersonic flow over a turning wall', draw(g, w, h, T) {
          const s = sol(); C.night(g, 0, 0, w, h);
          const cx = w * 0.36, fy = h - 30, T1 = 300;
          g.save(); C.rrect(g, 0, 0, w, h, 12); g.clip();
          const wallEnd = [w, fy - (w - cx) * Math.tan(th * D2R)];
          // regions
          g.fillStyle = C.ramp(T1, 0.30); g.fillRect(0, 0, w, h);
          if (s.kind === 'shock') { const b = s.o.beta; g.fillStyle = C.ramp(T1 * s.o.T, 0.55); g.beginPath(); g.moveTo(cx, fy); g.lineTo(cx + (fy) / Math.tan(b), 0); g.lineTo(w, 0); g.lineTo(w, wallEnd[1]); g.closePath(); g.fill(); }
          if (s.kind === 'fan') { const a1 = s.mu1, a2 = s.mu2 + th * D2R, n = 24, R = Math.hypot(w, h);
            for (let i = 0; i < n; i++) { const fa = a1 + (a2 - a1) * i / n, fb = a1 + (a2 - a1) * (i + 1) / n, Mi = gas.M_from_nu(gas.nu(M1) + (-th * D2R) * (i + 0.5) / n);
              g.fillStyle = C.ramp(T1 * (1 + 0.2 * M1 * M1) / (1 + 0.2 * Mi * Mi), 0.45); g.beginPath(); g.moveTo(cx, fy); g.lineTo(cx + R * Math.cos(fa), fy - R * Math.sin(fa)); g.lineTo(cx + R * Math.cos(fb), fy - R * Math.sin(fb)); g.closePath(); g.fill(); }
            g.fillStyle = C.ramp(T1 * s.T, 0.45); g.beginPath(); g.moveTo(cx, fy); g.lineTo(cx + R * Math.cos(a2), fy - R * Math.sin(a2)); g.lineTo(w, h); g.lineTo(w, wallEnd[1]); g.closePath(); g.fill(); }
          if (s.kind === 'detached') { g.fillStyle = C.ramp(T1 * (1 + 0.2 * M1 * M1), 0.5); g.beginPath(); g.moveTo(cx - 34, fy); g.quadraticCurveTo(cx - 34, fy - 90, cx + 60, -10); g.lineTo(w, 0); g.lineTo(w, wallEnd[1]); g.closePath(); g.fill(); }
          // streamlines
          g.strokeStyle = 'rgba(244,241,234,0.55)'; g.lineWidth = 1.4;
          for (let k = 1; k <= 6; k++) { let x = 0, y = fy - k * (fy - 10) / 6.4, dir = 0; g.beginPath(); g.moveTo(x, y);
            for (let i = 0; i < 400 && x < w; i++) { const phi = Math.atan2(fy - y, x - cx);
              if (s.kind === 'shock') { if (x > cx && phi < s.o.beta) dir = th * D2R; }
              else if (s.kind === 'fan') { const a1 = s.mu1, a2 = s.mu2 + th * D2R; if (x > cx || phi < Math.PI / 2) { if (phi <= a2) dir = th * D2R; else if (phi < a1) { const t = (a1 - phi) / (a1 - a2); dir = th * D2R * t; } } }
              else if (s.kind === 'detached') { const sx = cx - 34 + 0.0006 * (fy - y) * (fy - y); if (x > sx) dir = Math.max(dir, th * D2R * Math.min(1, (x - sx) / 60)); }
              x += 3 * Math.cos(dir); y -= 3 * Math.sin(dir); if (y < -5) break; g.lineTo(x, y); }
            g.stroke(); }
          // waves
          g.shadowColor = '#fff1d6';
          if (s.kind === 'shock') { g.shadowBlur = 8; g.strokeStyle = '#fff1d6'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, fy); g.lineTo(cx + fy / Math.tan(s.o.beta), 0); g.stroke(); }
          if (s.kind === 'fan') { g.shadowBlur = 0; g.strokeStyle = 'rgba(255,241,214,0.45)'; g.lineWidth = 1.2; const a1 = s.mu1, a2 = s.mu2 + th * D2R, R = Math.hypot(w, h); for (let i = 0; i <= 6; i++) { const a = a1 + (a2 - a1) * i / 6; g.beginPath(); g.moveTo(cx, fy); g.lineTo(cx + R * Math.cos(a), fy - R * Math.sin(a)); g.stroke(); } }
          if (s.kind === 'detached') { g.shadowBlur = 8; g.strokeStyle = '#fff1d6'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx - 34, fy); g.quadraticCurveTo(cx - 34, fy - 90, cx + 60, -10); g.stroke(); }
          g.shadowBlur = 0;
          // wall
          g.fillStyle = '#5b6168'; g.beginPath(); g.moveTo(0, fy); g.lineTo(cx, fy); g.lineTo(wallEnd[0], wallEnd[1]); g.lineTo(w, h); g.lineTo(0, h); g.closePath(); g.fill();
          g.strokeStyle = C.STEEL; g.lineWidth = 3; g.beginPath(); g.moveTo(0, fy); g.lineTo(cx, fy); g.lineTo(wallEnd[0], wallEnd[1]); g.stroke();
          C.dot(g, cx, fy, 7, '#ff4f00', C.NIGHT, 2);
          g.restore();
          C.text(g, 'Mach ' + M1.toFixed(2), 12, 16, { th: T, mono: true, color: C.NINK });
          const after = s.kind === 'shock' ? 'Mach ' + s.o.M2.toFixed(2) : s.kind === 'fan' ? 'Mach ' + s.M2.toFixed(2) : s.kind === 'detached' ? 'subsonic pocket' : '';
          if (after) C.text(g, after, w - 12, s.kind === 'fan' ? h - 50 : 16, { th: T, mono: true, color: C.NINK, align: 'right', weight: 600 });
          if (s.kind === 'detached') C.text(g, 'detached bow shock (sketched)', 12, 38, { th: T, color: '#ff7a3d', weight: 600 });
        } });
        let cm = null;
        const chart = C.canvas(S.vis, { ctx, h: w => w < 420 ? 270 : 290, label: 'Turning angle against wave angle for several Mach numbers', draw(g, w, h, T) {
          const s = sol(); cm = C.chart(g, { x: 0, y: 4, w, h: h - 4 }, { x: { min: 0, max: 90, label: 'Wave angle β, degrees', ticks: [0, 15, 30, 45, 60, 75, 90] }, y: { min: 0, max: 45, label: 'Turn θ, degrees', ticks: [0, 10, 20, 30, 40] } }, T);
          const curve = (M, col, wd, al) => { const mx = gas.thetaMax(M), mu = Math.asin(1 / M), pts1 = [], pts2 = [];
            for (let i = 0; i <= 120; i++) { const b = mu + (mx.beta - mu) * i / 120; pts1.push([b / D2R, gas.theta(M, b) / D2R]); }
            for (let i = 0; i <= 60; i++) { const b = mx.beta + (Math.PI / 2 - mx.beta) * i / 60; pts2.push([b / D2R, Math.max(0, gas.theta(M, b) / D2R)]); }
            C.series(g, cm, pts1, { color: col, width: wd, alpha: al }); C.series(g, cm, pts2, { color: col, width: wd, alpha: al, dash: [6, 5] }); return mx; };
          [1.5, 2, 3, 5].forEach(M => { if (Math.abs(M - M1) > 0.02) { const mx = curve(M, T.ink3, 1.3, 0.7); C.text(g, 'M ' + M, cm.X(mx.beta / D2R) + 4, cm.Y(mx.theta / D2R) - 12, { th: T, color: T.ink3 }); } });
          const mx = curve(M1, T.ink, 2.8, 1); C.dot(g, cm.X(mx.beta / D2R), cm.Y(mx.theta / D2R), 5, T.warn);
          C.text(g, 'max turn ' + (mx.theta / D2R).toFixed(1) + '°', Math.min(cm.R - 60, cm.X(mx.beta / D2R)), cm.Y(mx.theta / D2R) - 18, { th: T, color: T.warn, weight: 600, align: 'center', bg: C.rgba(T.surface, 0.85) });
          C.text(g, 'weak: solid', cm.L + 8, cm.T + 12, { th: T, color: T.ink2 }); C.text(g, 'strong: dashed', cm.L + 8, cm.T + 32, { th: T, color: T.ink2 });
          if (s.kind === 'shock') C.handle(g, cm.X(s.o.beta / D2R), cm.Y(th), T, hot);
          else C.text(g, s.kind === 'fan' ? 'Turning away: no shock, a fan. (Drag the Turn slider.)' : s.kind === 'detached' ? 'No attached solution at this turn' : '', (cm.L + cm.R) / 2, cm.T + 54, { th: T, align: 'center', color: s.kind === 'detached' ? T.warn : T.ink2, weight: 600 });
        } });
        const undrag = C.drag(chart.cv, {
          pick: (x, y) => { const s = sol(); return s.kind === 'shock' && Math.hypot(x - cm.X(s.o.beta / D2R), y - cm.Y(th)) < 26 ? 'h' : null; },
          move: (id, x) => { hot = true; const mx = gas.thetaMax(M1), mu = Math.asin(1 / M1), b = Math.max(mu + 0.002, Math.min(Math.PI / 2 - 0.002, cm.ix(x) * D2R));
            strong = b > mx.beta; th = Math.max(0.1, gas.theta(M1, b) / D2R); sTh.set(th, true); tg.set(strong); upd(); },
          end: () => { hot = false; chart.redraw(); },
          key: (dx, dy, big) => { th = Math.max(-30, Math.min(40, th + (dx || dy) * (big ? 2 : 0.5))); sTh.set(th, true); upd(); }
        });
        const sM = C.ui.slider(S.ctl, { label: 'Mach number', min: 1.05, max: 5, step: 0.01, value: M1, fmt: v => v.toFixed(2), onInput: v => { M1 = v; upd(); } });
        const sTh = C.ui.slider(S.ctl, { label: 'Turn', min: -30, max: 40, step: 0.5, value: th, fmt: v => (v > 0 ? '+' : '') + v.toFixed(1) + '°' + (v > 0 ? ' into the flow' : v < 0 ? ' away' : ''), onInput: v => { th = v; upd(); } });
        const tg = C.ui.toggle(S.ctl, { label: 'Strong solution', value: false, onChange: v => { strong = v; upd(); } });
        const tag = C.ui.tag(S.ctl);
        const R = C.readouts(S.ctl, [{ key: 'b', label: 'Wave angle', unit: '°' }, { key: 'M2', label: 'Mach after', unit: '' }, { key: 'p', label: 'Pressure ratio', unit: '' }, { key: 'T', label: 'Temperature ratio', unit: '' }, { key: 'p0', label: 'Total pressure ratio', unit: '', big: true }]);
        function upd() {
          const s = sol();
          if (s.kind === 'shock') { R.b.set((s.o.beta / D2R).toFixed(2)); R.M2.set(s.o.M2.toFixed(3)); R.p.set(s.o.p.toFixed(3)); R.T.set(s.o.T.toFixed(3)); R.p0.set(s.o.p0.toFixed(4)); tag.set(strong ? 'Strong shock: the flow behind is subsonic' : 'Attached oblique shock', null); }
          else if (s.kind === 'fan') { R.b.set((s.mu1 / D2R).toFixed(1) + ' to ' + ((s.mu2 + th * D2R) / D2R).toFixed(1)); R.M2.set(s.M2.toFixed(3)); R.p.set((1 / s.p).toFixed(3)); R.T.set((1 / s.T).toFixed(3)); R.p0.set('1.0000', 'good'); tag.set('Expansion fan: smooth, and free', 'good'); }
          else if (s.kind === 'detached') { ['b', 'M2', 'p', 'T', 'p0'].forEach(k => R[k].set('–')); tag.set('Detached: no attached shock can turn the flow this much (max ' + (s.mx.theta / D2R).toFixed(1) + '° at this Mach number)', 'warn'); }
          else { ['b', 'M2', 'p', 'T'].forEach(k => R[k].set('–')); R.p0.set('1.0000'); tag.set('Straight wall: nothing happens', null); }
          field.redraw(); chart.redraw(); toStage();
        }
        function toStage() { try { if (!ctx.stage || !ctx.stage.get) return; const st = ctx.stage.get(); if (st.scene === 'wedge') ctx.stage.set({ M1, theta: th, strong }); else if (staged) return; } catch (e) { /* optional */ } }
        // ---- the inlet challenge ----
        const ch = C.el('details', { class: 't9-adv' }, C.el('summary', {}, 'Advanced challenge: design an inlet for Mach 2')); S.ctl.appendChild(ch);
        ch.appendChild(C.el('p', {}, 'Two ramps each turn the Mach 2 flow a little, then a normal shock at the cowl lip finishes the job. Beat 0.90. The best possible with two ramps is about 0.957.'));
        let r1 = 0, r2 = 0;
        const rec = () => { let M = 2, r = 1; const out = []; for (const a of [r1, r2]) { if (a <= 0) continue; const o = gas.oblique(M, a * D2R, false); if (!o) return { r: NaN, fail: true }; r *= o.p0; out.push(o); M = o.M2; } const ns = M > 1 ? gas.shock(M) : null; if (ns) r *= ns.p0; return { r, out, M, ns }; };
        const inl = C.canvas(ch, { ctx, h: 160, label: 'Sketch of a two-ramp inlet with its shocks', draw(g, w, h, T) {
          C.night(g, 0, 0, w, h); const s = rec(), x0 = 20, fy = h - 24, xc = w * 0.42, lipX = w * 0.78;
          const y1 = fy - (xc - x0) * Math.tan(r1 * D2R), yl = y1 - (lipX - xc) * Math.tan((r1 + r2) * D2R);
          g.fillStyle = '#5b6168'; g.beginPath(); g.moveTo(0, fy); g.lineTo(x0, fy); g.lineTo(xc, y1); g.lineTo(lipX, yl); g.lineTo(w, yl); g.lineTo(w, h); g.lineTo(0, h); g.fill();
          g.strokeStyle = C.STEEL; g.lineWidth = 3; g.beginPath(); g.moveTo(0, fy); g.lineTo(x0, fy); g.lineTo(xc, y1); g.lineTo(lipX, yl); g.lineTo(w, yl); g.stroke();
          const lipY = 18; g.fillStyle = '#8f969e'; g.beginPath(); g.moveTo(lipX, lipY); g.lineTo(w, lipY - 6); g.lineTo(w, lipY + 4); g.closePath(); g.fill();
          g.strokeStyle = '#fff1d6'; g.lineWidth = 2.5; g.shadowColor = '#fff1d6'; g.shadowBlur = 6;
          if (s.out && s.out[0] && r1 > 0) { g.beginPath(); g.moveTo(x0, fy); g.lineTo(lipX, fy - (lipX - x0) * Math.tan(s.out[0].beta)); g.stroke(); }
          if (s.out && r2 > 0) { const o2 = s.out[r1 > 0 ? 1 : 0]; if (o2) { g.beginPath(); g.moveTo(xc, y1); g.lineTo(lipX, y1 - (lipX - xc) * Math.tan(o2.beta + r1 * D2R)); g.stroke(); } }
          if (s.ns) { g.beginPath(); g.moveTo(lipX, lipY + 4); g.lineTo(lipX, yl); g.stroke(); }
          g.shadowBlur = 0;
          C.text(g, 'sketch: angles computed, lengths not to scale', 12, 14, { th: T, color: C.NINK2 });
        } });
        const rr = C.readouts(ch, [{ key: 'r', label: 'Total pressure recovered', unit: '', big: true }]);
        const msg = C.el('p', { class: 't8-small', 'aria-live': 'polite' }); ch.appendChild(msg);
        C.ui.slider(ch, { label: 'Ramp 1', min: 0, max: 20, step: 0.25, value: 0, fmt: v => v.toFixed(2) + '°', onInput: v => { r1 = v; updI(); } });
        C.ui.slider(ch, { label: 'Ramp 2', min: 0, max: 20, step: 0.25, value: 0, fmt: v => v.toFixed(2) + '°', onInput: v => { r2 = v; updI(); } });
        function updI() { const s = rec(); if (s.fail) { rr.r.set('–', 'warn'); msg.textContent = 'A shock has detached: the ramps turn the flow more than it can take at that Mach number.'; }
          else { rr.r.set(s.r.toFixed(3), s.r >= 0.9 ? 'good' : null); msg.textContent = s.r >= 0.955 ? 'That is essentially the best two ramps can do. Real Mach 2 inlets land in the same place, about 0.95.' : s.r >= 0.9 ? 'Beaten. Now try to squeeze out the last few per cent.' : (r1 + r2 === 0 ? 'A plain pitot inlet: one normal shock at Mach 2 keeps 0.721.' : 'Keep going: spread the turn more evenly between the two ramps.'); }
          inl.redraw(); }
        ch.addEventListener('toggle', () => inl.redraw(true));
        upd(); updI();
        return { unmount() { undrag(); field.destroy(); chart.destroy(); inl.destroy(); } };
      }
    },
    /* ------------------------------------------------------------------ */
    't9-jam': {
      title: 'Make a traffic jam', lv: 1,
      caption: 'An analogy, not gas dynamics: the cars follow a standard "optimal velocity" driver model. But a sharp front that cars (or molecules) enter fast and leave slow is the same mathematics as a shock.',
      notice: ['Brake lights ripple <b>backwards</b> round the ring while every car keeps driving forwards. In the time chart the red band leans the other way from the car tracks.', 'The front of the jam is sharp: you arrive at full speed and stop within a few car lengths. That is your shock.', 'Make the drivers more alert and the jam melts away. Sluggish drivers keep it alive for ever.'],
      mount(el, ctx) {
        const S = C.scaffold(el, 'stack');
        const N = 30, Lr = 60, V = h => Math.tanh(h - 2) + Math.tanh(2), V0 = V(Lr / N), KMH = 120 / V(1e9), YOU = 12; // top speed on an empty road = 120 km/h
        let x, v, acc, t, brake, alert = 1, hist, nextRec, stop = null, playing = true;
        const reset = () => { x = Float64Array.from({ length: N }, (_, i) => i * Lr / N); v = new Float64Array(N).fill(V0); acc = new Float64Array(N); t = 0; brake = 0; hist = []; nextRec = 0; };
        reset();
        const head = i => ((x[(i + 1) % N] - x[i]) % Lr + Lr) % Lr;
        const step = dt => {
          for (let i = 0; i < N; i++) acc[i] = alert * (V(head(i)) - v[i]);
          for (let i = 0; i < N; i++) { if (i === 0 && brake > 0) { acc[0] = (0.05 - v[0]) / dt; v[0] = 0.05; } else v[i] = Math.max(0, v[i] + acc[i] * dt); x[i] = (x[i] + v[i] * dt) % Lr; }
          brake = Math.max(0, brake - dt); t += dt;
          if (t >= nextRec) { hist.push({ t, x: Float32Array.from(x), b: Uint8Array.from(acc, a => a < -0.12 ? 1 : 0), s: Float32Array.from(v) }); nextRec = t + 0.4; if (hist.length > 150) hist.shift(); }
        };
        const braking = () => { let n = 0; for (let i = 0; i < N; i++) if (acc[i] < -0.12 || v[i] < 0.35 * V0) n++; return n; };
        // how fast does the jam pattern move? slide the "slow car" profile of 5 s ago round the ring until it best matches now
        const slowProfile = sn => { const p = new Float32Array(60); for (let i = 0; i < N; i++) if (sn.s[i] < 0.5 * V0) p[Math.floor(sn.x[i] / Lr * 60) % 60] += 1; return p; };
        const jamSpeed = () => { if (hist.length < 14) return null; const a = hist[hist.length - 14], b = hist[hist.length - 1], pa = slowProfile(a), pb = slowProfile(b);
          let na = 0, nb = 0; for (let k = 0; k < 60; k++) { na += pa[k]; nb += pb[k]; } if (na < 2 || nb < 2) return null;
          let best = -1, bs = 0; for (let d = -15; d <= 15; d++) { let o = 0; for (let k = 0; k < 60; k++) { const kk = (k + d + 60) % 60; o += pa[k] * (pb[kk] + 0.5 * pb[(kk + 1) % 60] + 0.5 * pb[(kk + 59) % 60]); } if (o > best) { best = o; bs = d; } }
          return bs * (Lr / 60) / (b.t - a.t); };
        const car = (g, px, py, ang, body, lights, trail) => {
          g.save(); g.translate(px, py); g.rotate(ang);
          if (trail > 1) { const gr = g.createLinearGradient(-trail - 7, 0, -7, 0); gr.addColorStop(0, 'rgba(244,241,234,0)'); gr.addColorStop(1, 'rgba(244,241,234,0.35)'); g.strokeStyle = gr; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(-trail - 7, 0); g.lineTo(-8, 0); g.stroke(); }
          if (lights) { g.shadowColor = '#ff3b30'; g.shadowBlur = 12; }
          g.fillStyle = lights ? '#ff3b30' : '#5b616b'; g.fillRect(-8.5, -4.5, 2.5, 3); g.fillRect(-8.5, 1.5, 2.5, 3); g.shadowBlur = 0;
          g.fillStyle = body; C.rrect(g, -7, -5, 14, 10, 3); g.fill();
          g.fillStyle = 'rgba(12,15,20,0.55)'; C.rrect(g, 1.5, -3.5, 3.5, 7, 1.5); g.fill();
          g.restore();
        };
        const cv = C.canvas(S.vis, { ctx, h: w => w < 560 ? Math.min(w, 300) + 250 : 330, label: 'Thirty cars on a ring road with their brake lights, and a chart of every car’s journey over time', draw(g, w, h, T) {
          const narrow = w < 560, side = narrow ? Math.min(w, 300) : Math.min(330, w * 0.46), ringH = narrow ? side : h;
          const ox = narrow ? (w - side) / 2 : 0, cx = ox + side / 2, cy = ringH / 2, R = side / 2 - 26;
          C.night(g, ox, 0, side, ringH);
          // the road: asphalt, kerbs and a dashed centre line
          g.strokeStyle = '#262b33'; g.lineWidth = 30; g.beginPath(); g.arc(cx, cy, R, 0, 2 * Math.PI); g.stroke();
          g.strokeStyle = 'rgba(244,241,234,0.16)'; g.lineWidth = 1.5; [R - 15, R + 15].forEach(r => { g.beginPath(); g.arc(cx, cy, r, 0, 2 * Math.PI); g.stroke(); });
          g.save(); g.setLineDash([6, 9]); g.strokeStyle = 'rgba(244,241,234,0.22)'; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, R, 0, 2 * Math.PI); g.stroke(); g.restore();
          // driving direction
          C.text(g, 'traffic flows clockwise →', cx, 16, { th: T, align: 'center', color: C.NINK2 });
          for (let i = 0; i < N; i++) {
            const a = x[i] / Lr * 2 * Math.PI - Math.PI / 2, lights = acc[i] < -0.12 || (i === 0 && brake > 0);
            car(g, cx + R * Math.cos(a), cy + R * Math.sin(a), a + Math.PI / 2, i === YOU ? '#ff4f00' : '#d9dde3', lights, 14 * v[i] / V0);
          }
          const ay = x[YOU] / Lr * 2 * Math.PI - Math.PI / 2; C.text(g, 'you', cx + (R - 34) * Math.cos(ay), cy + (R - 34) * Math.sin(ay), { th: T, align: 'center', color: '#ff7a3d', weight: 600 });
          const nb = braking();
          C.text(g, nb ? nb + ' cars in the jam' : 'free flow', cx, cy - 10, { th: T, align: 'center', color: nb ? '#ff8a80' : C.NINK, weight: 600 });
          C.text(g, Math.round(t) + ' s', cx, cy + 14, { th: T, align: 'center', mono: true, color: C.NINK2 });
          // the space-time chart: one line per car; red where its brake lights were on
          const px = narrow ? 0 : side + 18, py = narrow ? ringH + 10 : 0, pw = w - px, ph = h - py;
          const span = 60, tNow = t;
          const m = C.chart(g, { x: px, y: py, w: pw, h: ph }, { x: { min: 0, max: Lr, label: 'Position round the ring (cars drive →)', ticks: [0, 15, 30, 45, 60], fmt: v => v === 0 ? 'start' : v === Lr ? 'lap' : '' }, y: { min: tNow - span, max: tNow, label: 'Time (now at the top)', fmt: v => Math.round(v - tNow) === 0 ? 'now' : Math.round(v - tNow) + ' s' , ticks: [tNow - 60, tNow - 40, tNow - 20, tNow] }, pad: { l: 60 } }, T);
          g.save(); g.beginPath(); g.rect(m.L, m.T, m.R - m.L, m.B - m.T); g.clip();
          for (let i = 0; i < N; i++) {
            g.strokeStyle = i === YOU ? '#ff4f00' : C.rgba(T.ink, 0.28); g.lineWidth = i === YOU ? 2.2 : 1; g.beginPath(); let prev = null;
            hist.forEach(sn => { const X = m.X(sn.x[i]), Y = m.Y(sn.t); if (prev !== null && Math.abs(sn.x[i] - prev) < Lr / 2) g.lineTo(X, Y); else g.moveTo(X, Y); prev = sn.x[i]; });
            g.stroke();
          }
          g.fillStyle = '#ff3b30';
          hist.forEach(sn => { for (let i = 0; i < N; i++) if (sn.b[i]) { g.beginPath(); g.arc(m.X(sn.x[i]), m.Y(sn.t), 2.2, 0, 2 * Math.PI); g.fill(); } });
          g.restore();
          const js = jamSpeed();
          if (js !== null && js < -0.02 && hist.length > 30) C.text(g, '← the jam drifts backwards', m.R - 4, m.T + 12, { th: T, align: 'right', color: T.dark === false ? '#c62f26' : '#ff8a80', weight: 600, bg: C.rgba(T.surface, 0.85) });
          else if (!hist.length || t < 1) C.text(g, 'Tap the brakes to start a jam', (m.L + m.R) / 2, (m.T + m.B) / 2, { th: T, align: 'center', color: T.ink2, bg: C.rgba(T.surface, 0.85) });
        } });
        const sA = C.ui.slider(S.ctl, { label: 'How alert the drivers are', min: 0.5, max: 2.6, step: 0.05, value: alert, fmt: v => v < 1.2 ? 'sluggish' : v < 2 ? 'average' : 'very alert', marks: [{ v: 2, label: 'jams die' }], onInput: v => { alert = v; } });
        const row = C.el('div', { class: 'ui-row' }); S.ctl.appendChild(row);
        const loop = () => { if (stop) return; if (ctx.reducedMotion) { for (let i = 0; i < 400; i++) step(0.05); paint(); return; }
          stop = ctx.anim(dt => { if (!playing) return; const n = Math.max(1, Math.round(Math.min(dt, 0.05) * 4 / 0.05)); for (let i = 0; i < n; i++) step(0.05); paint(); }); };
        const halt = () => { if (stop) { stop(); stop = null; } };
        C.ui.button(row, { label: 'Tap the brakes', kind: 'primary', onClick: () => { brake = 1.2; playing = true; if (!ctx.reducedMotion) pb.querySelector('span').textContent = 'Pause'; loop(); } });
        const pb = ctx.reducedMotion ? C.ui.button(row, { label: 'Advance 20 s', kind: 'outline', onClick: () => loop() }) : C.ui.button(row, { label: 'Pause', kind: 'outline', onClick: () => { playing = !playing; pb.querySelector('span').textContent = playing ? 'Pause' : 'Play'; } });
        C.ui.button(row, { label: 'Reset', kind: 'outline', onClick: () => { reset(); paint(); } });
        const R = C.readouts(S.ctl, [{ key: 'you', label: 'Your speed', unit: 'km/h', big: true }, { key: 'n', label: 'Cars in the jam', unit: '' }, { key: 'js', label: 'The jam moves', unit: '' }]);
        let lastRo = -1;
        function paint() { cv.redraw(); if (t - lastRo < 0.25 && lastRo >= 0) return; lastRo = t;
          R.you.set(String(Math.round(v[YOU] * KMH))); R.n.set(String(braking())); const js = jamSpeed();
          R.js.set(js === null ? 'no jam' : Math.abs(js) < 0.02 ? 'standing still' : Math.round(Math.abs(js) * KMH) + ' km/h ' + (js < 0 ? 'backwards' : 'forwards')); }
        paint(); loop();
        return { unmount() { halt(); cv.destroy(); } };
      }
    }
  },
  quiz: [
    { q: 'Just behind a normal shock the flow is always:', lv: 1, options: [
      { t: 'Still supersonic', why: 'Only oblique shocks can leave it supersonic.' },
      { t: 'Subsonic', ok: true, why: 'A normal shock always takes supersonic flow to subsonic.' },
      { t: 'Stopped', why: 'It slows, but not to rest.' }] },
    { q: 'Which of these is the same on both sides of a shock?', lv: 2, options: [
      { t: 'Static pressure', why: 'It jumps up.' },
      { t: 'Total pressure', why: 'It falls: that is the loss.' },
      { t: 'Total temperature', ok: true, why: 'No heat or work crosses a shock, so the energy per kilogram is unchanged.' },
      { t: 'Entropy', why: 'It rises.' }] },
    { q: 'Air at Mach 2 passes through a normal shock. By what factor does the static pressure rise?', lv: 3, numeric: { answer: 4.5, tol: 0.05, unit: '' }, why: '1 + (2.8/2.4) × (4 − 1) = 1 + 1.1667 × 3 = 4.5.' },
    { q: 'Why do supersonic inlets use several oblique shocks and not one normal shock?', lv: 3, options: [
      { t: 'Oblique shocks are lighter', why: 'Shocks weigh nothing.' },
      { t: 'Loss rises so steeply with shock strength that several weak shocks lose far less than one strong one', ok: true, why: 'At Mach 2: about 4% to 13% lost against 28%.' },
      { t: 'A normal shock cannot slow the flow enough', why: 'It slows it to subsonic in one go; that is not the problem.' }] },
    { q: 'A nozzle is "over-expanded" when:', lv: 3, options: [
      { t: 'Its exit is too small', why: 'That gives under-expansion.' },
      { t: 'The jet leaves at a pressure below the surrounding air, which then squeezes it through shocks', ok: true, why: 'The nozzle expanded the gas too far for this altitude.' },
      { t: 'The flow inside is subsonic', why: 'Over-expansion describes a supersonic jet.' }] }
  ],
  selfTest() {
    const g = TF.gas, o = g.oblique(2, 10 * D2R), n = g.nozzle(2, 0.75);
    return [
      { name: 't9: normal shock M2', got: g.shock(2).M2, want: 0.5774, tol: 5e-4 },
      { name: 't9: normal shock p0', got: g.shock(2).p0, want: 0.7209, tol: 5e-4 },
      { name: 't9: oblique beta', got: o.beta / D2R, want: 39.31, tol: 5e-4 },
      { name: 't9: oblique M2', got: o.M2, want: 1.6405, tol: 5e-4 },
      { name: 't9: theta max', got: g.thetaMax(2).theta / D2R, want: 22.97, tol: 5e-4 },
      { name: 't9: PM M2', got: g.M_from_nu(g.nu(2) + 10 * D2R), want: 2.385, tol: 5e-4 },
      { name: 't9: shock position AR 2 pb 0.75', got: n.As_At, want: 1.4003, tol: 5e-4 },
      { name: 't9: C_F at design AR 2', got: C.thrustCoef(2, g.nozzle(2, 0.5).pb3).CF, want: 1.27, tol: 2e-3 },
      { name: 't9: walk shock lands at x for A 1.40', got: nozzleState(2, 0.75).area(nozzleState(2, 0.75).xs), want: 1.4003, tol: 1e-3 }
    ];
  }
});

function tagsFor(s) { const t = [0.04, s.xt]; if (s.xs !== null && s.xs !== undefined) { if (s.xs - s.xt > 0.12) t.push(s.xs - 0.012); } else if (s.st && s.st.regime !== 'subsonic') t.push(0.72); t.push(0.985); return t; }
