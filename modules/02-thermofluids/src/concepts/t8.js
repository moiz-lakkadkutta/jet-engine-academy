/* t8 · Compressible flow & isentropic relations (Builder C) */
const html = TF.html || String.raw;
const C = TF.C, G = () => TF.gas;

TF.registerConcept({
  id: 't8', chapter: 3, level: 3,
  title: 'Compressible flow & isentropic relations',
  short: 'Fast air',
  oneLine: 'Mach number, stagnation properties, the area rule and choking.',
  analogy: 'A crowd at a stadium gate: past a point, pushing harder gets no more people through.',
  everyday: { felt: 'A crowd squeezing through a stadium gate', know: 'A gap can only pass so much, however hard you push' },
  minutes: 50, prereqs: ['t3', 't5'], uses: ['t9', 't10', 'i4', 'c2'],
  exercise: [{ file: '02-isentropic-tables.ipynb', title: 'Rebuild the isentropic tables, then size a turbine throat', minutes: 60 }],
  stage: {
    scene: 'duct', pose: 'threeQuarter',
    params: { shape: 'converging', throat: 0.5, exitRatio: 1.6875, pb: 0.9, T0: 600, p0: 200, overlay: 'gauges' },
    controls: [
      { key: 'pb', label: 'Back pressure', min: 0.05, max: 1, step: 0.005, value: 0.9, fmt: v => v.toFixed(2) + ' p0' },
      { key: 'shape', type: 'segmented', label: 'Duct', options: [['converging', 'Converging'], ['cd', 'Converging-diverging']] }
    ],
    probeAt: 0
  },
  beats: {
    intuition: { params: { shape: 'cd', exitRatio: 1.6875, pb: 0.1278 } },
    engine: { scene: 'engine', pose: 'engine', params: { focus: 'hpt', ghost: 'duct' } },
    maths: { pose: 'side', params: { shape: 'cd', exitRatio: 1.6875, pb: 0.1278, overlay: 'stations' } },
    tryit: { pose: 'side', params: { shape: 'converging', pb: 0.6, overlay: 'gauges' } },
    deeper: { pose: 'calm', speed: 0.5 }, quiz: { pose: 'calm', speed: 0.5 }
  },
  sections: {
    hook: html`
<p class="hookline">Ten thousand people leave a stadium through one gate.</p>
<p>At first, pushing from behind gets more people through each minute. Then the gate is full: people are passing as fast as people can pass. Push as hard as you like; the count does not change. Air does exactly this at every throat in a jet engine, and "as fast as it can pass" is the speed of sound.</p>
<p class="t8-cue">On the rig: drag <b>Back pressure</b> down from 1.00 and watch the mass flow. Somewhere a little above half, it stops changing.</p>`,

    intuition: html`
<p>Sound is how news of a pressure change travels through air: molecules nudging their neighbours, at about 340 m/s on a mild day. The <dfn data-term title="Flow speed divided by the local speed of sound.">Mach number</dfn> is simply flow speed divided by that speed of news.</p>
<p>Below about Mach 0.3, air behaves like water: squeeze the pipe and it speeds up (<a data-go="t4">Bernoulli</a>). But air is squashy. As it speeds up, its pressure drops and so its density drops: it thins out. At low speed the thinning is tiny. Near Mach 1, each 1% gain in speed costs 1% of density. Above Mach 1, the density falls faster than the speed rises.</p>
<p>Now think about what a pipe must do to make a flow faster. It has to carry the same kilograms per second. If the air thins faster than it speeds up, the pipe must get <b>wider</b> to let it through. So:</p>
<ul>
<li><b>Slower than sound</b>: to speed up, squeeze the pipe.</li>
<li><b>Faster than sound</b>: to speed up, widen the pipe.</li>
<li><b>Exactly Mach 1</b> can only happen at the narrowest point, the <dfn data-term title="The narrowest section of a duct or nozzle.">throat</dfn>.</li>
</ul>
<p>That is why a rocket nozzle has its famous hourglass shape: squeeze to reach Mach 1, then open out to go beyond. The rig is now showing one, running at Mach 2 at its exit: watch the streaks grow longer and sparser, and the air go cold, as the duct widens.</p>
<div class="like"><p>The stadium gate. Once the crowd in the gate is moving as fast as it can, nothing that happens outside can be felt inside. People further back simply do not get the news.</p></div>
<p>That is <dfn data-term title="A throat running at Mach 1: the mass flow can no longer be raised by lowering the downstream pressure.">choking</dfn>. Once the throat reaches Mach 1, lowering the pressure downstream changes nothing upstream, because the news would have to travel upstream at the speed of sound through a flow that is itself moving at the speed of sound. The mass flow is frozen. Only three things can change it: the supply pressure, the supply temperature, and the size of the throat.</p>
<div data-predict="t8-p1"></div>
<div data-widget="t8-gate"></div>
<div class="surprise"><p>To make a supersonic flow go faster, you make the pipe wider. And once a throat is choked, you can connect it to the vacuum of space and not one extra gram per second will go through.</p></div>
<div class="keyidea"><p>Total temperature and total pressure are what the flow would have if you stopped it gently. They are the flow's "bank balance": with no heat, work or loss they stay fixed while static temperature, pressure and speed trade against each other.</p></div>`,

    engine: html`
<dl class="engine-facts">
<dt>The turbine's first vanes are the engine's gate</dt>
<dd>The nozzle guide vanes are choked for nearly the whole flight. All of the core's air, <span class="num">about 120 kg/s</span> at take-off at <span class="num">about 3.9 MPa</span> and <span class="num">1,873 K</span>, passes through throats that add up to <span class="num">about 330 cm²</span>, roughly half a sheet of A4 paper. Their area sets how much air the core can swallow.</dd>
<dt>Free squeeze from flight speed</dt>
<dd>At Mach 0.8 and 11 km the air arrives with a total temperature of <span class="num">244 K</span> (28 K above the outside air) and a total pressure of <span class="num">34.5 kPa</span>, 52% above ambient, before the fan has done anything.</dd>
<dt>The fan nozzle at cruise is choked</dt>
<dd>Its pressure ratio is <span class="num">about 1.52</span> (ram) x 0.99 (inlet) x 1.5 (fan) = <span class="num">2.3</span>, above the critical 1.89. On the runway it is only <span class="num">1.5</span>: not choked.</dd>
<dt>The fan face runs near capacity</dt>
<dd>At Mach 0.6 the inlet is passing <span class="num">84%</span> of the most its area could ever pass.</dd>
<dt>A nose thermometer reads high</dt>
<dd>A supersonic airliner at Mach 2 in air at -57 °C sees a total temperature of <span class="num">390 K</span>: 117 °C on its nose.</dd>
</dl>
<div data-widget="t8-nose"></div>`,

    maths: html`
<div class="step"><p class="before">Speed of sound, and Mach number.</p><div class="eq">\[ \begin{gathered} a = \sqrt{\gamma R T} \\ M = \frac{V}{a} \end{gathered} \]</div><p class="after">Sound is faster in hot gas (<a data-go="t3">t3</a>). The same 300 m/s is Mach 1.0 at altitude and Mach 0.36 in the turbine.</p></div>
<div class="step"><p class="before">Energy conservation with no heat or work (<a data-go="t1">t1</a>): \(c_p T_0 = c_p T + \tfrac12 V^2\). Divide by \(c_p T\).</p><div class="eq">\[ \frac{T_0}{T} = 1 + \frac{\gamma - 1}{2} M^2 \]</div><p class="after">For air, \(1 + 0.2 M^2\). True even with friction, as long as no heat or work crosses.</p></div>
<div class="step"><p class="before">If also nothing is lost (isentropic, <a data-go="t2">t2</a>), pressure and density follow.</p><div class="eq">\[ \begin{gathered} \frac{p_0}{p} = \left(1 + \frac{\gamma - 1}{2} M^2\right)^{\gamma/(\gamma - 1)} \\ \frac{\rho_0}{\rho} = \left(1 + \frac{\gamma - 1}{2} M^2\right)^{1/(\gamma - 1)} \end{gathered} \]</div><p class="after">Exponents 3.5 and 2.5 for air. This is the grown-up Bernoulli.</p></div>
<div class="step"><p class="before">Combine mass and momentum conservation for a duct whose area changes slowly.</p><div class="eq">\[ \frac{dA}{A} = \left(M^2 - 1\right)\frac{dV}{V} \]</div><p class="after">The whole intuition in one line. The bracket changes sign at Mach 1, so the same area change does opposite things on either side.</p></div>
<div class="step"><p class="before">Integrate from the throat, where M = 1 and the area is \(A^*\).</p><div class="eq">\[ \frac{A}{A^*} = \frac{1}{M}\left[\frac{2}{\gamma + 1}\left(1 + \frac{\gamma - 1}{2} M^2\right)\right]^{\frac{\gamma + 1}{2(\gamma - 1)}} \]</div><p class="after">Each area ratio has two answers: one subsonic, one supersonic. Which one you get depends on the pressure downstream (<a data-go="t9">t9</a>).</p></div>
<div class="step"><p class="before">The most a throat can pass.</p><div class="eq">\[ \begin{aligned} \dot m_\text{max} &= \frac{A^* p_0}{\sqrt{T_0}}\,\sqrt{\frac{\gamma}{R}}\left(\frac{2}{\gamma + 1}\right)^{\frac{\gamma + 1}{2(\gamma - 1)}} \\ &= 0.0404\,\frac{A^* p_0}{\sqrt{T_0}} \quad \text{(air, SI)} \end{aligned} \]</div><p class="after">Proportional to supply pressure, inversely to the square root of supply temperature, and that is all. It happens when \(p/p_0\) at the throat falls to \((2/(\gamma + 1))^{\gamma/(\gamma - 1)} = 0.528\).</p></div>
<div class="worked"><h3>What the engine meets at cruise</h3><p>Mach 0.8 at 11 km: 216.65 K, 22.63 kPa.</p><details><summary>Show the working</summary><p>\(T_0 = 216.65 \times (1 + 0.2 \times 0.64) = 216.65 \times 1.128\); \(p_0 = 22.63 \times 1.128^{3.5}\).</p><p class="answer">244.4 K and 34.5 kPa</p></details></div>
<div class="worked"><h3>A Mach 2 nozzle</h3><p>Air, \(\gamma = 1.4\). How big is the exit, and what state does the gas leave in?</p><details><summary>Show the working</summary><p>\(A/A^* = \tfrac12\,[\tfrac{2}{2.4}(1.8)]^{3} = \tfrac12 \times 1.5^3\); \(T/T_0 = 1/1.8\); \(p/p_0 = 1.8^{-3.5}\).</p><p class="answer">Exit = 1.6875 x throat; T = 55.6% of T0; p = 12.8% of p0</p></details></div>
<div class="worked" data-lv="4"><h3>The turbine gate</h3><p>120 kg/s at 3.9 MPa and 1,873 K with \(\gamma = 1.333\) (coefficient 0.0397).</p><details><summary>Show the working</summary><p>\(A^* = \dot m \sqrt{T_0}/(0.0397\,p_0) = 120 \times 43.3/(0.0397 \times 3.9\times10^6)\).</p><p class="answer">0.0335 m², about 335 cm²</p></details></div>`,

    tryit: html`
<p>Two instruments. The first is a dial for one station of a nozzle: drag the Mach number and read off everything else. The second is the stadium gate itself, wired to the rig.</p>
<div data-predict="t8-p2"></div>
<div data-widget="t8-mach"></div>`,

    deeper: html`
<div data-lv="3"><p><b>Corrected flow.</b> Performance engineers remove the day's weather from every measurement with corrected (non-dimensional) flow \( \dot m\sqrt{T_0}/p_0 \) and corrected speed \(N/\sqrt{T_0}\). Compressor and turbine maps are drawn in these variables (<a data-tree="c8">c8</a>, <a data-tree="m4">m4</a>). You watched corrected flow sit still in the gate widget while you changed the supply: that is why the maps work.</p></div>
<div data-lv="4"><p><b>Real throats.</b> Real throats pass slightly less than the ideal (a discharge coefficient of about 0.98 to 0.995) because the sonic line is curved and boundary layers take up room. Nozzle contours are designed with the method of characteristics so the flow leaves parallel and shock-free.</p>
<p><b>Real gas.</b> With \(\gamma\) varying along the expansion, the closed forms above become integrals; "frozen" and "equilibrium" expansions bracket the truth (<a data-go="t3">t3</a>).</p>
<p><b>A thought to carry.</b> The area rule's \((M^2 - 1)\) will come back in <a data-go="t10">t10</a> under friction and heating: every way of pushing a duct flow has that same bracket underneath, which is why Mach 1 is a wall for all of them.</p></div>
<ul class="refs">
<li>J. D. Anderson, <i>Modern Compressible Flow</i>, 3rd ed., McGraw-Hill, 2003, ch. 3 and 5. <span>Start here: the clearest derivations of everything on this page.</span></li>
<li>A. H. Shapiro, <i>The Dynamics and Thermodynamics of Compressible Fluid Flow</i>, vol. 1, Ronald Press, 1953, ch. 4. <span>The classic; reads like a conversation with a master.</span></li>
<li>H. W. Liepmann and A. Roshko, <i>Elements of Gasdynamics</i>, Wiley, 1957, ch. 2 and 5. <span>Compact and physical; the stagnation-state ideas in their cleanest form.</span></li>
<li>Ames Research Staff, <i>Equations, Tables, and Charts for Compressible Flow</i>, NACA Report 1135, 1953. <span>The tables your Python will reproduce in exercise 02.</span></li>
<li>E. M. Greitzer, C. S. Tan and M. B. Graf, <i>Internal Flow: Concepts and Applications</i>, Cambridge University Press, 2004, ch. 2. <span>How the same ideas behave inside real engine ducts.</span></li>
</ul>`
  },
  predicts: {
    't8-p1': {
      prompt: 'A tank at 3 atmospheres empties through a small hole into the room (1 atmosphere). We now connect the hole to a vacuum instead. The mass flow through the hole:',
      options: [
        { t: 'Rises a lot: far more pressure difference', common: true, why: 'For water it would. Air is different.' },
        { t: 'Rises a little', why: 'Not even a little.' },
        { t: 'Does not change', ok: true, why: 'The hole was already choked. Any tank above about 1.9 times the outside pressure is.' }
      ],
      gate: 't8-gate'
    },
    't8-p2': {
      prompt: 'You are at Mach 2 and want Mach 2.5. The duct must:',
      options: [
        { t: 'Narrow', common: true, why: 'That is the subsonic answer, from every garden hose you have pinched. Above Mach 1 it slows the flow.' },
        { t: 'Widen', ok: true, why: 'A/A* rises from 1.69 to 2.64. Drag the dial past Mach 1 and watch the density bar overtake the speed bar.' },
        { t: 'Stay the same', why: 'Then nothing would change: in a duct with no friction or heat, only area changes the Mach number.' }
      ]
    }
  },
  widgets: {
    /* ------------------------------------------------------------------ */
    't8-mach': {
      title: 'The Mach dial', lv: 2,
      notice: [
        'Mass flow per unit area peaks at exactly Mach 1: the throat is the busiest place in any nozzle.',
        'The area curve is flat near Mach 1, so tiny area changes make big Mach changes there. That is why transonic flow is so touchy.',
        'Past Mach 1 the density bar outgrows the speed bar, and the duct has to open out.'
      ],
      mount(el, ctx) {
        const gas = G(); let M = 0.5, g = 1.4, T0 = 600, p0 = 200;
        const S = C.scaffold(el, 'split');
        const Mmax = 3;
        let map1 = null, hot = false;
        const AA = M => gas.A_Astar(M, g);
        const cv = C.canvas(S.vis, { ctx, h: w => w < 420 ? 400 : 430, label: 'Area ratio and property ratios against Mach number', draw(gc, w, h, th) {
          const h1 = Math.round(h * 0.52);
          map1 = C.chart(gc, { x: 0, y: 0, w, h: h1 }, { x: { min: 0, max: Mmax, ticks: [0, 0.5, 1, 1.5, 2, 2.5, 3] }, y: { min: 0, max: 5, label: 'Area needed, A/A*', ticks: [0, 1, 2, 3, 4, 5] }, pad: { b: 28 } }, th);
          // subsonic / supersonic shading
          gc.fillStyle = C.rgba(th.cold, 0.06); gc.fillRect(map1.L, map1.T, map1.X(1) - map1.L, map1.B - map1.T);
          gc.fillStyle = C.rgba(th.hot, 0.06); gc.fillRect(map1.X(1), map1.T, map1.R - map1.X(1), map1.B - map1.T);
          C.text(gc, 'squeeze to', (map1.L + map1.X(1)) / 2 + 10, map1.Y(3.6), { th, align: 'center', color: th.cold, weight: 600, bg: C.rgba(th.surface, 0.75) });
          C.text(gc, 'speed up', (map1.L + map1.X(1)) / 2 + 10, map1.Y(3.6) + 21, { th, align: 'center', color: th.cold, weight: 600, bg: C.rgba(th.surface, 0.75) });
          C.text(gc, 'widen to speed up', (map1.X(1) + map1.R) / 2 - 10, map1.Y(3.6), { th, align: 'center', color: C.isDark(th) ? th.hot : '#b93a00', weight: 600 });
          C.series(gc, map1, M => AA(M), { color: th.ink, width: 2.5, x0: 0.09, x1: Mmax, n: 300 });
          C.vline(gc, map1, M, { color: '#ff4f00', dash: [], width: 1.5 });
          C.handle(gc, map1.X(M), map1.Y(Math.min(5, AA(M))), th, hot);
          C.text(gc, 'A/A* ' + AA(M).toFixed(3), Math.min(map1.X(M) + 12, map1.R - 120), map1.Y(Math.min(5, AA(M))) - 18, { th, mono: true, color: th.ink, bg: C.rgba(th.surface, 0.85) });
          const m2 = C.chart(gc, { x: 0, y: h1 + 8, w, h: h - h1 - 8 }, { x: { min: 0, max: Mmax, label: 'Mach number', ticks: [0, 0.5, 1, 1.5, 2, 2.5, 3] }, y: { min: 0, max: 1, label: 'Static / total', ticks: [0, 0.25, 0.5, 0.75, 1] } }, th);
          const lines = [['T/T₀', M => gas.T_T0(M, g), th.hot], ['ρ/ρ₀', M => gas.rho_rho0(M, g), th.metal], ['p/p₀', M => gas.p_p0(M, g), th.cold]];
          lines.forEach(([lab, f, col]) => { C.series(gc, m2, f, { color: col, width: 2.5, x0: 0, x1: Mmax }); C.dot(gc, m2.X(M), m2.Y(f(M)), 4.5, col); });
          // direct labels at the right end, nudged apart
          const ys = lines.map(([lab, f, col]) => [Math.min(m2.Y(f(Mmax)) - 13, m2.B - 12), lab, col]).sort((a, b) => b[0] - a[0]);
          for (let i = 1; i < ys.length; i++) if (ys[i - 1][0] - ys[i][0] < 19) ys[i][0] = ys[i - 1][0] - 19;
          ys.forEach(([y, lab, col]) => C.text(gc, lab, m2.R - 4, y, { th, align: 'right', color: col, weight: 600, bg: C.rgba(th.surface, 0.8) }));
          C.vline(gc, m2, M, { color: '#ff4f00', dash: [], width: 1.5 });
          C.vline(gc, m2, 1, { color: th.ink3, dash: [3, 4], width: 1 });
        } });
        const undrag = C.drag(cv.cv, {
          pick: (x, y) => map1 && Math.abs(x - map1.X(M)) < 24 && y < map1.B + 10 ? 'm' : (map1 && y < map1.B && x > map1.L ? 'm' : null),
          move: (id, x) => { hot = true; setM(TF.clamp ? TF.clamp(map1.ix(x), 0.05, Mmax) : Math.min(Mmax, Math.max(0.05, map1.ix(x)))); },
          end: () => { hot = false; cv.redraw(); },
          key: (dx, dy, big) => setM(Math.min(Mmax, Math.max(0.05, M + (dx || dy) * (big ? 0.1 : 0.01))))
        });
        cv.cv.setAttribute('aria-label', 'Mach dial plot. Use the arrow keys to change the Mach number.');
        // the hourglass: the same curve, drawn as a duct
        const duct = C.canvas(S.vis, { ctx, h: 196, label: 'A nozzle whose shape is the area curve, coloured by static temperature, with your station marked', draw(gc, w, h, th) {
          C.night(gc, 0, 0, w, h);
          const x0 = 0.12, x1 = Mmax;
          const r = C.drawNozzle(gc, { x: 0, y: 0, w, h: 128 }, { area: x => AA(x), x0, x1, xt: 1, maxA: AA(x0), M: x => x, throatMark: true, T0, g, machTags: [0.3, 1, 2, 2.9] });
          const px = r.X(Math.max(x0, M)), hh = r.H(Math.max(x0, M));
          gc.save(); gc.strokeStyle = '#ff4f00'; gc.lineWidth = 2.5; gc.beginPath(); gc.moveTo(px, r.cy - hh - 4); gc.lineTo(px, r.cy + hh + 4); gc.stroke(); gc.restore();
          C.text(gc, 'throat', r.X(1), 12, { th, align: 'center', color: C.NINK2 });
          // the bar race: for 1% more speed
          const by = 132, bw = w - 140;
          C.text(gc, 'For 1% more speed:', 12, by + 6, { th, color: C.NINK2 });
          const sc = bw / 4, dens = M * M;
          [['speed', 1, '#8fd0ff', '+1%'], ['density', dens, '#ff9a3c', '−' + dens.toFixed(2) + '%']].forEach(([lab, v, col, txt], i) => {
            const y = by + 22 + i * 20; C.text(gc, lab, 12, y + 6, { th, color: C.NINK2 });
            gc.fillStyle = col; gc.fillRect(84, y, Math.min(bw, v * sc), 12); C.text(gc, txt, 84 + Math.min(bw, v * sc) + 8, y + 6, { th, mono: true, color: C.NINK });
          });
        } });
        const verdict = C.el('p', { class: 't8-verdict', 'aria-live': 'polite' }); S.ctl.appendChild(verdict);
        const sM = C.ui.slider(S.ctl, { label: 'Mach number', min: 0.05, max: Mmax, step: 0.01, value: M, fmt: v => v.toFixed(2), marks: [{ v: 1, label: '1' }], onInput: v => setM(v, true) });
        C.ui.seg(S.ctl, { label: 'Gas', options: [['1.4', '1.40 cold air'], ['1.333', '1.33 hot gas']], value: '1.4', onChange: v => { g = +v; upd(); } });
        C.ui.slider(S.ctl, { label: 'Total temperature', min: 250, max: 2000, step: 10, value: T0, unit: 'K', fmt: v => C.comma(v) + ' K', onInput: v => { T0 = v; upd(); } });
        C.ui.slider(S.ctl, { label: 'Total pressure', min: 50, max: 4000, step: 10, value: p0, log: true, unit: 'kPa', fmt: v => C.comma(v) + ' kPa', onInput: v => { p0 = v; upd(); } });
        const R = C.readouts(S.ctl, [{ key: 'T', label: 'Static temperature', unit: 'K' }, { key: 'p', label: 'Static pressure', unit: 'kPa' }, { key: 'rho', label: 'Density', unit: 'kg/m³' },
          { key: 'V', label: 'Speed', unit: 'm/s' }, { key: 'A', label: 'A/A*', unit: '' }, { key: 'mf', label: 'Flow per area, of choked', unit: '%' }]);
        function setM(v, fromSlider) { M = v; if (!fromSlider) sM.set(v, true); upd(); }
        function upd() {
          const T = T0 * gas.T_T0(M, g), p = p0 * gas.p_p0(M, g), rho = p * 1000 / (287.05 * T), V = M * gas.a(T, g), A = AA(M);
          R.T.set(C.comma(T)); R.T.label('Static temperature (' + C.comma(T - 273.15) + ' °C)'); R.p.set(p >= 100 ? C.comma(p) : p.toFixed(1)); R.rho.set(rho.toFixed(rho < 1 ? 3 : 2)); R.V.set(C.comma(V));
          R.A.set(A.toFixed(3)); R.mf.set((100 / A).toFixed(1), Math.abs(M - 1) < 0.005 ? 'good' : null);
          verdict.textContent = M < 0.995 ? 'Below Mach 1 the speed bar wins: to go faster, squeeze.' : M > 1.005 ? 'Above Mach 1 the density bar wins: to go faster, widen.' : 'Mach 1: the bars tie. This can only happen at the throat.';
          cv.redraw(); duct.redraw();
        }
        upd();
        return { unmount() { undrag(); cv.destroy(); duct.destroy(); } };
      }
    },
    /* ------------------------------------------------------------------ */
    't8-gate': {
      title: 'The stadium gate', lv: 2,
      notice: [
        'Below a back pressure of 0.528 the slider does nothing to the flow.',
        'Doubling the supply pressure doubles the flow; doubling the supply temperature cuts it to 71%.',
        'Corrected flow stays put once choked, whatever you do to the supply. Engine maps are drawn in it for that reason.'
      ],
      mount(el, ctx) {
        const gas = G(); let pb = 0.9, p0 = 300, T0 = 300, At = 5; // kPa, K, cm2
        const S = C.scaffold(el, 'split'); const crit = gas.p_p0(1);
        let trace = [], ghost = [], stopAnim = null;
        const state = () => { const Me = pb >= crit ? gas.M_from_p(pb) : 1; const md = At * 1e-4 * p0 * 1e3 * gas.flowFn(Me) / sq(T0); return { Me, md, pe: Math.max(pb, crit), choked: pb < crit }; };
        const mdMax = () => At * 1e-4 * p0 * 1e3 * gas.flowFn(1) / sq(T0);
        const pic = C.canvas(S.vis, { ctx, h: 190, label: 'Tank, converging nozzle and a chamber at the back pressure', draw(gc, w, h, th) {
          const s = state(); C.night(gc, 0, 0, w, h);
          const nozW = w * 0.46, area = x => 1 + 2.4 * pow(1 - x, 2);
          const Mx = x => gas.M_from_A(area(x) * (s.choked ? 1 : gas.A_Astar(Math.max(s.Me, 1e-3))), false);
          // chamber: darker the lower its pressure
          const chX = 14 + 46 + nozW;
          gc.fillStyle = 'rgba(63,156,255,' + (0.05 + 0.22 * pb) + ')'; C.rrect(gc, chX, 14, w - chX - 14, h - 28, 10); gc.fill();
          gc.strokeStyle = C.STEEL; gc.lineWidth = 2; C.rrect(gc, chX, 14, w - chX - 14, h - 28, 10); gc.stroke();
          C.drawNozzle(gc, { x: 0, y: 0, w: 14 + 46 + nozW + 14, h }, { area, x0: 0, x1: 1, maxA: 3.4, M: Mx, tank: true, throatMark: false, T0, machTags: [0.5, 0.99] });
          // jet into chamber
          const jx = chX, jw = (w - chX - 14) * (s.choked ? 0.9 : 0.5) * Math.min(1, 0.3 + s.Me);
          const gr = gc.createLinearGradient(jx, 0, jx + jw, 0); const Tj = T0 * gas.T_T0(s.Me); gr.addColorStop(0, C.ramp(Tj, 0.8)); gr.addColorStop(1, C.ramp(Tj, 0));
          gc.fillStyle = gr; const he = (h / 2 - 18) * sq(1 / 3.4); gc.beginPath(); gc.moveTo(jx, h / 2 - he); gc.lineTo(jx + jw, h / 2 - he * 2.2); gc.lineTo(jx + jw, h / 2 + he * 2.2); gc.lineTo(jx, h / 2 + he); gc.fill();
          C.text(gc, 'tank ' + C.comma(p0) + ' kPa', 14, h - 14, { th, color: C.NINK, bg: 'rgba(15,17,21,0.75)' });
          C.text(gc, 'chamber ' + C.comma(pb * p0) + ' kPa', w - 20, w < 480 ? h - 14 : 34, { th, color: C.NINK2, align: 'right', bg: 'rgba(15,17,21,0.75)' });
          C.text(gc, 'exit Mach ' + s.Me.toFixed(2), chX - 8, 30, { th, mono: true, color: s.choked ? '#fff1d6' : C.NINK, align: 'right', weight: 600 });
        } });
        const plot = C.canvas(S.vis, { ctx, h: w => w < 420 ? 250 : 270, label: 'Mass flow against back pressure', draw(gc, w, h, th) {
          const mm = mdMax(), m = C.chart(gc, { x: 0, y: 6, w, h: h - 6 }, { x: { min: 0, max: 1, rev: true, label: w < 560 ? 'Back pressure / supply pressure' : 'Back pressure / supply pressure  (lower to the right)', ticks: [1, 0.8, 0.6, 0.4, 0.2, 0] }, y: { min: 0, max: mm * 1.18, label: 'Mass flow, kg/s', fmt: v => v.toFixed(mm * 1.18 < 1 ? 2 : 1) } }, th);
          const reached = trace.some(p => p[0] < crit);
          if (reached) { gc.fillStyle = C.rgba(th.warn, 0.08); gc.fillRect(m.X(crit), m.T, m.X(0) - m.X(crit), m.B - m.T); C.text(gc, 'choked', (m.X(crit) + m.X(0)) / 2, m.T + 14, { th, align: 'center', color: th.warn, weight: 600 }); C.vline(gc, m, crit, { color: th.warn, width: 1 }); C.text(gc, '0.528', m.X(crit) + 4, m.B - 12, { th, mono: true, color: th.warn }); }
          if (ghost.length) C.series(gc, m, ghost, { color: th.ink3, width: 1.5, dash: [4, 4] });
          C.series(gc, m, trace, { color: '#ff4f00', width: 3 });
          const s = state(); C.handle(gc, m.X(pb), m.Y(s.md), th);
          if (trace.length < 3) C.text(gc, w < 420 ? 'Drag the back pressure' : 'Drag the back pressure and the curve draws itself', (m.L + m.R) / 2, m.B - 20, { th, align: 'center', color: th.ink2, bg: C.rgba(th.surface, 0.85) });
        } });
        const sPb = C.ui.slider(S.ctl, { label: 'Back pressure', min: 0, max: 1, step: 0.005, value: pb, fmt: v => v.toFixed(3) + ' p₀', marks: [{ v: crit, label: '0.528' }], onInput: v => { pb = v; record(); upd(); toStage(); } });
        const resetTrace = () => { if (trace.length > 3) ghost = trace; trace = []; record(); };
        C.ui.slider(S.ctl, { label: 'Supply pressure', min: 100, max: 1000, step: 10, value: p0, unit: 'kPa', fmt: v => C.comma(v) + ' kPa', onInput: v => { p0 = v; resetTrace(); upd(); } });
        C.ui.slider(S.ctl, { label: 'Supply temperature', min: 250, max: 1900, step: 10, value: T0, unit: 'K', fmt: v => C.comma(v) + ' K', onInput: v => { T0 = v; resetTrace(); upd(); } });
        C.ui.slider(S.ctl, { label: 'Throat area', min: 1, max: 20, step: 0.5, value: At, unit: 'cm²', fmt: v => v.toFixed(1) + ' cm²', onInput: v => { At = v; resetTrace(); upd(); } });
        C.ui.button(S.ctl, { label: 'Sweep it for me', kind: 'outline', onClick: sweep });
        const tag = C.ui.tag(S.ctl);
        const R = C.readouts(S.ctl, [{ key: 'md', label: 'Mass flow', unit: 'kg/s', big: true }, { key: 'Me', label: 'Exit Mach', unit: '' }, { key: 'pe', label: 'Exit pressure', unit: 'kPa' }, { key: 'pb', label: 'Back pressure', unit: 'kPa' }, { key: 'cf', label: 'Corrected flow ṁ√T₀/p₀', unit: 'kg·√K/(s·kPa)' }]);
        function record() { const s = state(); trace = trace.filter(p => Math.abs(p[0] - pb) > 0.004); trace.push([pb, s.md]); trace.sort((a, b) => b[0] - a[0]); }
        function toStage() { try { const st = ctx.stage && ctx.stage.get && ctx.stage.get(); if (st && st.scene === 'duct' && st.params && st.params.shape === 'converging') ctx.stage.set({ pb: Math.max(0.05, pb) }); } catch (e) { /* stage optional */ } }
        function upd() {
          const s = state(); R.md.set(s.md.toFixed(3)); R.Me.set(s.Me.toFixed(3)); R.pe.set(C.comma(s.pe * p0, 1), s.choked ? 'warn' : null); R.pb.set(C.comma(pb * p0, 1));
          R.cf.set((s.md * sq(T0) / p0).toFixed(4));
          tag.set(s.choked ? 'Choked: the throat is at Mach 1. The exit pressure no longer follows the room.' : 'Not choked: lower the back pressure and more flows.', s.choked ? 'warn' : null);
          pic.redraw(); plot.redraw();
        }
        function sweep() {
          if (stopAnim) stopAnim(); trace = []; const start = 1;
          if (ctx.reducedMotion) { for (let v = 1; v >= 0; v -= 0.01) { pb = v; record(); } pb = 0.05; sPb.set(pb, true); upd(); return; }
          let t0 = null; stopAnim = ctx.anim((dt, t) => { if (t0 === null) t0 = t; const u = Math.min(1, (t - t0) / 2.6); pb = start - u * 0.98; sPb.set(pb, true); record(); upd(); if (u >= 1 && stopAnim) { stopAnim(); stopAnim = null; } });
        }
        record(); upd();
        return { unmount() { if (stopAnim) stopAnim(); pic.destroy(); plot.destroy(); } };
      }
    },
    /* ------------------------------------------------------------------ */
    't8-nose': {
      title: 'The thermometer that reads high', lv: 2,
      notice: ['Total temperature rises with the square of the Mach number: double the speed, four times the extra heat.', 'At Mach 3 the nose is hotter than a kitchen oven, in air at -57 °C.'],
      mount(el, ctx) {
        let M = 0.85, h = 10.7; const S = C.scaffold(el, 'stack');
        const st = () => { const a = TF.atm(Math.min(h, 20) * 1000), r = 1 + 0.2 * M * M; return { T: a.T, p: a.p / 1000, T0: a.T * r, p0: a.p / 1000 * pow(r, 3.5) }; };
        const cv = C.canvas(S.vis, { ctx, h: 170, label: 'An aircraft nose in the oncoming air, glowing at its total temperature', draw(gc, w, hh, th) {
          const s = st(); C.night(gc, 0, 0, w, hh);
          // streaks of oncoming air coloured by static temperature, length by speed
          gc.save(); gc.lineCap = 'round'; gc.lineWidth = 2; const len = 6 + 18 * Math.min(1, M / 3.5);
          for (let r = 0; r < 7; r++) for (let c = 0; c < 12; c++) { const x = 10 + c * (w * 0.55 / 12) + (r % 2) * 9, y = 18 + r * (hh - 36) / 6;
            gc.strokeStyle = C.ramp(s.T, 0.85); gc.beginPath(); gc.moveTo(x, y); gc.lineTo(x + len, y); gc.stroke(); }
          gc.restore();
          // nose: ogive pointing left
          const nx = w * 0.58, cy = hh / 2, L = w * 0.42, R0 = hh * 0.30;
          const glow = gc.createRadialGradient(nx, cy, 2, nx, cy, R0 * 2.2); glow.addColorStop(0, C.ramp(s.T0, 0.75)); glow.addColorStop(1, C.ramp(s.T0, 0));
          gc.fillStyle = glow; gc.beginPath(); gc.arc(nx, cy, R0 * 2.2, 0, 2 * Math.PI); gc.fill();
          const body = gc.createLinearGradient(nx, 0, nx + L * 0.5, 0); body.addColorStop(0, C.ramp(s.T0)); body.addColorStop(1, '#8f969e');
          gc.fillStyle = body; gc.beginPath(); gc.moveTo(nx, cy);
          for (let i = 0; i <= 30; i++) { const t = i / 30; gc.lineTo(nx + L * t, cy - R0 * Math.sqrt(t) * (1.3 - 0.3 * t)); }
          gc.lineTo(w, cy - R0); gc.lineTo(w, cy + R0); for (let i = 30; i >= 0; i--) { const t = i / 30; gc.lineTo(nx + L * t, cy + R0 * Math.sqrt(t) * (1.3 - 0.3 * t)); } gc.fill();
          C.text(gc, 'outside ' + Math.round(s.T) + ' K', 12, 16, { th, color: C.NINK, mono: true, bg: 'rgba(15,17,21,0.8)' });
          C.text(gc, 'nose ' + Math.round(s.T0) + ' K (' + Math.round(s.T0 - 273.15) + ' °C)', nx - 6, hh - 16, { th, color: C.NINK, mono: true, align: 'right', weight: 600, bg: 'rgba(15,17,21,0.8)' });
        } });
        const sM = C.ui.slider(S.ctl, { label: 'Flight Mach number', min: 0, max: 3.5, step: 0.01, value: M, fmt: v => v.toFixed(2), onInput: v => { M = v; upd(); } });
        const sH = C.ui.slider(S.ctl, { label: 'Altitude', min: 0, max: 20, step: 0.1, value: h, unit: 'km', fmt: v => v.toFixed(1) + ' km', onInput: v => { h = v; upd(); } });
        C.ui.chips(S.ctl, [{ label: 'Airliner (Mach 0.85, 10.7 km)', M: 0.85, h: 10.7 }, { label: 'Supersonic airliner (Mach 2.0, 17 km)', M: 2, h: 17 }, { label: 'Mach 3.2 at 24 km', M: 3.2, h: 20, note: true }], c => { M = c.M; h = c.h; sM.set(M, true); sH.set(h, true); upd(c.note); });
        const R = C.readouts(S.ctl, [{ key: 'T', label: 'Outside air', unit: 'K' }, { key: 'p', label: 'Outside pressure', unit: 'kPa' }, { key: 'T0', label: 'Total temperature', unit: 'K', big: true }, { key: 'p0', label: 'Total pressure', unit: 'kPa' }, { key: 'r', label: 'Free squeeze p₀/p', unit: '' }]);
        const note = C.el('p', { class: 't8-small', 'aria-live': 'polite' }); S.ctl.appendChild(note);
        function upd(n) { const s = st(); R.T.set(s.T.toFixed(1)); R.p.set(s.p.toFixed(1)); R.T0.set(s.T0.toFixed(1)); R.p0.set(s.p0.toFixed(1)); R.r.set((s.p0 / s.p).toFixed(3));
          note.textContent = n === true ? 'About 660 K at Mach 3.2: hot enough to need a titanium airframe. (The model atmosphere stops at 20 km; above 11 km the temperature is the same 216.65 K, so the nose temperature is right.)' : ''; cv.redraw(); }
        upd();
        return { unmount() { cv.destroy(); } };
      }
    }
  },
  quiz: [
    { q: '"Mach 0.5" means the flow is moving at:', lv: 1, options: [
      { t: 'Half a kilometre per second', why: 'Mach number has no units.' },
      { t: 'Half the local speed of sound', ok: true, why: 'Speed divided by the speed of sound at that place and temperature.' },
      { t: 'Half the speed of the aircraft', why: 'It is compared with sound, not with anything else.' }] },
    { q: 'A supersonic flow enters a duct that gets wider. The flow:', lv: 2, options: [
      { t: 'Slows down and its pressure rises', why: 'That is what subsonic flow does.' },
      { t: 'Speeds up and its pressure falls', ok: true, why: 'Above Mach 1 the density drops faster than speed rises, so more room means more speed.' },
      { t: 'Is unchanged', why: 'Area always matters.' }] },
    { q: 'An aircraft flies at Mach 0.85 where the air is at 218.8 K. What is the total temperature, in K?', lv: 3, numeric: { answer: 250.4, tol: 1.25, unit: 'K' }, why: '218.8 × (1 + 0.2 × 0.85²) = 218.8 × 1.1445 = 250.4 K.' },
    { q: 'What area ratio A/A* gives Mach 2 in air (γ = 1.4)?', lv: 3, numeric: { answer: 1.6875, tol: 0.01, unit: '' }, why: 'At Mach 2 the bracket is (2/2.4) × 1.8 = 1.5, so A/A* = (1/2) × 1.5³ = 1.6875.' },
    { q: 'A nozzle is choked. You halve the pressure it exhausts into. The mass flow:', lv: 3, options: [
      { t: 'Doubles', why: 'The flow cannot feel the change.' },
      { t: 'Rises by 41%', why: 'Nothing downstream can change a choked flow, by any amount.' },
      { t: 'Stays exactly the same', ok: true, why: 'News of the lower pressure cannot travel upstream through sonic flow.' }] }
  ],
  selfTest() {
    const g = TF.gas, rows = [
      { name: 't8: A/A* at M 2', got: g.A_Astar(2), want: 1.6875, tol: 1e-4 },
      { name: 't8: T/T0 at M 2', got: g.T_T0(2), want: 0.5556, tol: 5e-4 },
      { name: 't8: p/p0 at M 2', got: g.p_p0(2), want: 0.1278, tol: 5e-4 },
      { name: 't8: flow function at M 1', got: g.flowFn(1, 1.4, 287), want: 0.04041, tol: 5e-4 },
      { name: 't8: cruise T0', got: 216.65 * (1 + 0.2 * 0.64), want: 244.4, tol: 5e-4 },
      { name: 't8: nose at Mach 3.2', got: 216.65 * (1 + 0.2 * 3.2 * 3.2), want: 660.3, tol: 1e-3 }
    ];
    return TF.C && TF.C.selfTest ? rows.concat(TF.C.selfTest()) : rows;
  }
});
function sq(x) { return Math.sqrt(x); }
function pow(a, b) { return Math.pow(a, b); }
