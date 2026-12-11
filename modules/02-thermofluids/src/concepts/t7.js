/* t7 · Turbulence & its modelling (Builder C) */
const html = TF.html || String.raw;
const C = TF.C;

TF.registerConcept({
  id: 't7', chapter: 5, level: 4,
  title: 'Turbulence & its modelling',
  short: 'Turbulence',
  oneLine: 'Turbulent energy cascade and RANS, LES and DNS approaches to predicting it.',
  analogy: 'Smoke rising from a candle: smooth at first, then breaking into swirls.',
  everyday: { felt: 'Smoke curling up from a blown-out candle; milk stirred into tea', know: 'Smooth flow breaks into swirls, and swirls mix things fast' },
  minutes: 55, prereqs: ['t6', 'f12'], uses: ['t14', 'm10'],
  exercise: [{ file: '06-su2-openfoam-nozzle.md', title: 'Turn on viscosity and SST in a real code (exercise 06, part C)', minutes: 60 }],
  stage: {
    scene: 'plate', pose: 'wall',
    params: { U: 40, L: 1, trip: 'turbulent', yScale: 30, overlay: 'eddies', resolve: 'dns' },
    controls: [
      { key: 'U', label: 'Speed', min: 5, max: 100, step: 1, value: 40, fmt: v => Math.round(v) + ' m/s · Re ' + C.sci(v / 1.46e-5, 1) },
      { key: 'resolve', type: 'segmented', label: 'Show', options: [['dns', 'Every eddy'], ['rans', 'Only the average']] }
    ],
    probeAt: 0.6
  },
  beats: {
    hook: { params: { trip: 'auto', U: 8 } },
    engine: { scene: 'engine', pose: 'engine', params: { focus: 'combustor' } },
    maths: { pose: 'wall', params: { trip: 'turbulent', U: 40, resolve: 'rans' } },
    tryit: { pose: 'wall', params: { trip: 'turbulent', U: 60, resolve: 'dns' } },
    deeper: { pose: 'calm', speed: 0.5 }, quiz: { pose: 'calm', speed: 0.5 }
  },
  sections: {
    hook: html`
<p class="hookline">Blow out a candle and watch the smoke.</p>
<p>For a hand's width it rises as a smooth, straight thread. Then, quite suddenly, it breaks into curls within curls within curls. Nobody on Earth can predict where each curl will go. And yet we design engines whose every surface is bathed in exactly that chaos.</p>
<p class="t8-cue">On the rig, the layer starts smooth and breaks up half-way along the plate: the same thing, lying down.</p>`,

    intuition: html`
<p>Turbulence is eddies of many sizes, all at once. The biggest are as large as the thing that made them: the width of the duct, the thickness of the boundary layer. They draw their energy from the main flow. They are unstable, and break into smaller eddies, which break into smaller ones still. Energy is handed down the sizes like a bucket chain, the <dfn data-term title="The hand-down of kinetic energy from large eddies to ever smaller ones, until viscosity turns it into heat.">energy cascade</dfn>, until the eddies are so small that viscosity can finally grip them and rub their motion out as heat.</p>
<blockquote class="t7-quote"><p>"Big whirls have little whirls that feed on their velocity, and little whirls have lesser whirls, and so on to viscosity."</p><footer>Lewis Fry Richardson, 1922</footer></blockquote>
<div class="like"><p>Smoke rising from a candle: smooth at first, then breaking into swirls.</p></div>
<p>Two things follow. First, turbulence mixes. Left to molecules alone, milk would take about a month to spread through a cup of tea. One stir and it takes three seconds. Combustors depend on that, and so do boundary layers that must not separate (<a data-go="t6">t6</a>). Second, the range of eddy sizes grows with the Reynolds number: at engine conditions the smallest eddies are a thousand times smaller than the largest.</p>
<p>Computing every one of them is out of reach for design work (<a data-go="t14">t14</a>). So engineers do something humbler. They split the velocity at each point into its long-time <b>average</b> and a <b>fluctuation</b>, and solve only for the average. This is the Reynolds-averaged Navier-Stokes approach, <dfn data-term title="Reynolds-averaged Navier-Stokes: solve only for the time-average flow and model all of the turbulence.">RANS</dfn>. The catch: averaging does not make the eddies' effect go away. It leaves behind extra terms, the <b>Reynolds stresses</b>, which are the momentum carried about by the eddies, and nothing in the averaged equations says what they are. Something has to be assumed. That assumption is a <b>turbulence model</b>.</p>
<p>The commonest assumption is that eddies behave like extra viscosity, an <dfn data-term title="A made-up viscosity that stands in for the mixing done by eddies; often hundreds of times the real one.">eddy viscosity</dfn> hundreds or thousands of times the real one, which the model computes from one or two extra equations.</p>
<div data-widget="t7-signal"></div>
<div data-predict="t7-p1"></div>
<div class="surprise"><p>The rate at which turbulence turns motion into heat does not depend on viscosity. Halve the viscosity and the cascade just continues to smaller eddies before it ends; the drain runs at the same rate, set by the big eddies alone.</p>
<p>And a warning that every CFD user should carry: a turbulence model is not derived from the laws of physics. Its constants were tuned on a handful of simple flows: a flat plate, a mixing layer, turbulence decaying behind a grid. In flows that resemble those it does well. In separation, strong curvature, rotation or transition, it can be confidently wrong.</p></div>`,

    engine: html`
<dl class="engine-facts">
<dt>Scales in a compressor passage</dt>
<dd>Near the back of the compressor (<span class="num">about 800 K, 30 bar</span>) with fluctuations of <span class="num">about 10 m/s</span> and large eddies <span class="num">about 3 mm</span> across, the smallest eddies are <span class="num">about 3 micrometres</span> across, a thirtieth of the width of a hair, and live for <span class="num">about 3 microseconds</span>.</dd>
<dt>Turbulence levels</dt>
<dd>A few per cent of the mean speed in compressors. <span class="num">Ten to twenty per cent</span> and more leaving the combustor, which is what mixes fuel and air in a few milliseconds, and what then makes life hard for the first turbine vanes by raising their heat load.</dd>
<dt>What industry uses</dt>
<dd>For daily design: the one-equation Spalart-Allmaras model and the two-equation k-omega SST model. Both are eddy-viscosity models from the early 1990s.</dd>
<dt>What goes wrong</dt>
<dd>Corner separations in compressors, transition on low-pressure turbine blades, tip-leakage mixing, film-cooling jets: all places where the loss prediction depends heavily on the model.</dd>
</dl>`,

    maths: html`
<div class="step"><p class="before">Split each quantity into a mean and a fluctuation.</p><div class="eq">\[ \begin{gathered} u = \bar u + u' \\ \overline{u'} = 0 \quad\text{but}\quad \overline{u'v'} \ne 0 \end{gathered} \]</div><p class="after">Fluctuations average to zero. Their products do not. That is the whole difficulty. (You saw it in the tilted cloud of the hot-wire widget.)</p></div>
<div class="step"><p class="before">Average the momentum equation.</p><div class="eq">\[ \rho\,\bar u_j \frac{\partial \bar u_i}{\partial x_j} = -\frac{\partial \bar p}{\partial x_i} + \frac{\partial}{\partial x_j}\!\left(\mu \frac{\partial \bar u_i}{\partial x_j} - \rho\,\overline{u_i' u_j'}\right) \]</div><p class="after">The last term is the Reynolds stress: six new unknowns and no new equations. This is the closure problem.</p></div>
<div class="step"><p class="before">The eddy-viscosity assumption (Boussinesq), written for a simple shear flow, and how the k-epsilon model builds the eddy viscosity.</p><div class="eq">\[ \begin{gathered} -\rho\,\overline{u'v'} = \mu_t \frac{\partial \bar u}{\partial y} \\ \mu_t = \rho\,C_\mu \frac{k^2}{\varepsilon} \\ C_\mu = 0.09 \end{gathered} \]</div><p class="after">k is the kinetic energy of the fluctuations per kilogram, \(\varepsilon\) the rate at which it is being turned into heat. The model carries a transport equation for each.</p></div>
<div class="step"><p class="before">The rate of the energy drain is set by the large eddies: their energy \(u'^2\) divided by their turnover time \(L/u'\).</p><div class="eq">\[ \varepsilon \approx \frac{u'^3}{L} \]</div><p class="after">No viscosity in it. That is the surprise, in symbols.</p></div>
<div class="step"><p class="before">The smallest eddies are those for which viscosity acts within one turnover. Only \(\nu\) and \(\varepsilon\) can matter (Kolmogorov, 1941).</p><div class="eq">\[ \begin{gathered} \eta = \left(\frac{\nu^3}{\varepsilon}\right)^{1/4} \\ \tau_\eta = \left(\frac{\nu}{\varepsilon}\right)^{1/2} \\ \frac{L}{\eta} \approx Re_L^{3/4} \end{gathered} \]</div><p class="after">The ratio of largest to smallest grows as the three-quarter power of the Reynolds number \(Re_L = u' L/\nu\).</p></div>
<div class="step"><p class="before">Between the large and the small, the energy at each wavenumber \(\kappa\) (one over size) follows a universal law.</p><div class="eq">\[ \begin{gathered} E(\kappa) = C\,\varepsilon^{2/3}\,\kappa^{-5/3} \\ C \approx 1.5 \end{gathered} \]</div><p class="after">Kolmogorov's five-thirds law, confirmed in tidal channels, wind tunnels and jet engines alike.</p></div>
<div class="step"><p class="before">Close to a wall, speeds scale with the friction velocity \(u_\tau = \sqrt{\tau_w/\rho}\) and distances with \(\nu/u_\tau\). In those "plus" units every turbulent boundary layer looks the same.</p><div class="eq">\[ \begin{gathered} u^+ = y^+ \ \ (y^+ < 5) \\ u^+ = \frac{1}{\kappa}\ln y^+ + B \ \ (y^+ > 30) \\ \kappa \approx 0.41,\ B \approx 5.0 \end{gathered} \]</div><p class="after">The law of the wall. It tells a CFD user where the first mesh point must sit: at \(y^+ \approx 1\) to resolve the layer, or at 30 to 300 to bridge it with a wall function.</p></div>
<div class="worked"><h3>The smallest eddy in a compressor</h3><p>\(T = 800\) K, \(p = 3\) MPa, so \(\nu = 2.8\times10^{-6}\) m²/s; \(u' = 10\) m/s, \(L = 3\) mm.</p><details><summary>Show the working</summary><p>\(\varepsilon = 10^3/0.003 = 3.3\times10^5\) W/kg; \(\eta = (\nu^3/\varepsilon)^{1/4}\); \(Re_L = 10 \times 0.003/2.8\times10^{-6} = 10{,}800\).</p><p class="answer">η = 2.8 µm, lifetime 2.9 µs, L/η ≈ 1,060</p><p>Resolving every eddy in one blade passage (about 2,000 such cubes) would need of order \(10^{12}\) cells.</p></details></div>
<div class="worked"><h3>Where to put the first mesh point</h3><p>Sea-level air at 100 m/s over a plate, \(c_f = 0.00254\) (from <a data-go="t6">t6</a>).</p><details><summary>Show the working</summary><p>\(u_\tau = 100\sqrt{0.00254/2} = 3.56\) m/s; one wall unit is \(\nu/u_\tau = 1.46\times10^{-5}/3.56\).</p><p class="answer">y+ = 1 is 4.1 µm from the wall</p></details></div>`,

    tryit: html`
<div data-widget="t7-cascade"></div>
<div data-widget="t7-wall"></div>`,

    deeper: html`
<div data-lv="4"><p><b>The models industry runs.</b> The Spalart-Allmaras model carries one equation for a modified eddy viscosity; k-omega SST blends k-omega near walls with k-epsilon outside and limits the shear stress in adverse pressure gradients. Reynolds-stress models carry all six stresses and handle curvature and rotation better, at a price in robustness.</p>
<p><b>Transition models.</b> Transition models (for example the gamma-Re-theta model of Langtry and Menter) bolt an intermittency equation onto SST; they are correlations, not physics.</p></div>
<div data-lv="5"><p><b>Kolmogorov was not quite right.</b> His 1941 picture is not exact: dissipation is spotty (intermittency), and the exponents drift from the simple predictions. Whether a universal small-scale state exists is still argued about.</p>
<p><b>Learning closures from data.</b> Machine-learnt corrections to RANS closures, trained on DNS and LES data, are a fast-moving field; so are the questions of whether they generalise.</p></div>
<ul class="refs">
<li>S. B. Pope, <i>Turbulent Flows</i>, Cambridge University Press, 2000, ch. 3 to 7, 10 and 11. <span>The reference; the model spectrum in the cascade widget is his (ch. 6).</span></li>
<li>H. Tennekes and J. L. Lumley, <i>A First Course in Turbulence</i>, MIT Press, 1972. <span>The best book on the scaling arguments used above.</span></li>
<li>P. A. Davidson, <i>Turbulence: An Introduction for Scientists and Engineers</i>, 2nd ed., Oxford University Press, 2015. <span>Physical, readable, honest about what is unknown.</span></li>
<li>D. C. Wilcox, <i>Turbulence Modeling for CFD</i>, 3rd ed., DCW Industries, 2006. <span>How the models are built and where they fail.</span></li>
<li>P. R. Spalart and S. R. Allmaras, "A one-equation turbulence model for aerodynamic flows", AIAA Paper 92-0439, 1992. <span>The model most aerospace RANS runs on.</span></li>
<li>F. R. Menter, "Two-equation eddy-viscosity turbulence models for engineering applications", <i>AIAA Journal</i> 32 (1994) 1598-1605. <span>The SST model.</span></li>
<li>B. E. Launder and D. B. Spalding, "The numerical computation of turbulent flows", <i>Computer Methods in Applied Mechanics and Engineering</i> 3 (1974) 269-289. <span>The standard k-epsilon model and wall functions.</span></li>
<li>P. R. Spalart, "Strategies for turbulence modelling and simulations", <i>Int. J. Heat and Fluid Flow</i> 21 (2000) 252-263. <span>A clear-eyed map of RANS, LES and DNS costs.</span></li>
<li>P. G. Tucker, "Trends in turbomachinery turbulence treatments", <i>Progress in Aerospace Sciences</i> 63 (2013) 1-32. <span>What engines specifically need from turbulence modelling.</span></li>
<li>K. Duraisamy, G. Iaccarino and H. Xiao, "Turbulence modeling in the age of data", <i>Annual Review of Fluid Mechanics</i> 51 (2019) 357-377. <span>The frontier of data-driven closures.</span></li>
</ul>`
  },
  predicts: {
    't7-p1': {
      prompt: 'A stirred tank of fluid is turbulent. We swap the fluid for one with half the viscosity and stir just the same. The rate at which the turbulence turns motion into heat:',
      options: [
        { t: 'Halves: less friction', common: true, why: 'It seems obvious. Viscosity is what makes the heat, after all.' },
        { t: 'Stays about the same', ok: true, why: 'The big eddies set how fast energy is fed down the cascade. With less viscosity the cascade simply runs further, to smaller eddies, before it is stopped.' },
        { t: 'Doubles', why: 'No. Try it: press Halve the viscosity in the cascade widget and watch the dissipation readout.' }
      ],
      gate: 't7-cascade'
    }
  },
  widgets: {
    't7-cascade': {
      title: 'The energy cascade', lv: 3,
      caption: 'The picture is synthetic turbulence with the right spectrum shape (sums of smooth noise, one octave per halving of size), not a simulation. The spectrum is Pope\'s model spectrum.',
      notice: [
        'Raising the Reynolds number does not change the left of the spectrum at all; it only extends the right.',
        'Most of the energy is in the largest few sizes.',
        'Most of the cost of resolving everything is in the smallest.'
      ],
      mount(el, ctx) {
        let Re = 1e4, kc = null, stop = null, t = 0, last = -1;
        const S = C.scaffold(el, 'stack'), tf = C.turbField(null, { kMin: 2, seed: 5, N: 192 });
        const kpx = 96; // the window can show eddies down to about 1/96 of its width
        const win = C.canvas(S.vis, { ctx, h: w => Math.min(300, w * 0.6), label: 'A window on turbulence containing eddies of every size down to the smallest', draw(g, w, h, th) {
          const eta = Math.pow(Re, -0.75), kAll = 1 / eta, kShow = Math.min(kAll, kc || 1e9);
          const img = tf.render(t, { kCut: Math.min(kShow, kpx) * 1.0, gain: 1.8 });
          g.save(); C.rrect(g, 0, 0, w, h, 12); g.clip(); g.imageSmoothingEnabled = true; g.drawImage(img, 0, 0, img.width, img.width * h / w, 0, 0, w, h); g.restore();
          const below = Math.log2(Math.max(1, kShow / kpx));
          C.text(g, 'window = the biggest eddy', 12, 16, { th, color: '#16181d', weight: 600, bg: 'rgba(244,241,234,0.85)' });
          if (below > 0.5 && !kc) C.text(g, (w < 520 ? '' : 'the cascade goes on ') + below.toFixed(1) + ' more halvings below the pixels', 12, h - 16, { th, color: '#16181d', bg: 'rgba(244,241,234,0.85)' });
          if (kc) C.text(g, 'filtered: eddies smaller than 1/' + Math.round(kc) + ' of the window removed', 12, h - 16, { th, color: '#16181d', bg: 'rgba(244,241,234,0.85)' });
        } });
        let sm = null;
        const spec = C.canvas(S.vis, { ctx, h: w => w < 420 ? 280 : 300, label: 'The energy spectrum on log-log axes', draw(g, w, h, th) {
          const r = C.drawSpectrum(g, { x: 0, y: 4, w, h: h - 4 }, th, { Re, regions: true, shade: kc ? [[kc, 1e9, 'modelled', th.metal]] : [] }); sm = r.m;
          if (kc) { const x = sm.X(kc); g.save(); g.strokeStyle = '#ff4f00'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, sm.T); g.lineTo(x, sm.B); g.stroke(); g.restore();
            g.save(); g.beginPath(); g.rect(x, sm.T, sm.R - x, sm.B - sm.T); g.clip(); g.strokeStyle = C.rgba(th.ink3, 0.5); g.lineWidth = 1; for (let k = -h; k < w; k += 10) { g.beginPath(); g.moveTo(x + k, sm.B); g.lineTo(x + k + h, sm.T); g.stroke(); } g.restore();
            C.handle(g, x, sm.T + 50, th); }
          const eta = Math.pow(Re, -0.75); C.vline(g, sm, 1 / eta, { color: th.hot, width: 1 }); C.text(g, '1/η', sm.X(1 / eta) + 4, sm.T + 14, { th, align: 'left', weight: 600, color: C.isDark(th) ? th.hot : '#b93a00' });
        } });
        const undrag = C.drag(spec.cv, {
          pick: (x, y) => kc && sm && Math.abs(x - sm.X(kc)) < 24 ? 'k' : null,
          move: (id, x) => { kc = Math.max(1, Math.min(1e5, sm.ix(x))); upd(); },
          key: (dx, dy, big) => { if (!kc) return; kc = Math.max(1, Math.min(1e5, kc * Math.pow(10, (dx || dy) * (big ? 0.2 : 0.05)))); upd(); }
        });
        const sRe = C.ui.slider(S.ctl, { label: 'Reynolds number, Re', min: 1e2, max: 1e6, step: 1, log: true, value: Re, fmt: v => C.sci(v, 1), onInput: v => { Re = v; upd(); } });
        const row = C.el('div', { class: 'ui-row' }); S.ctl.appendChild(row);
        C.ui.button(row, { label: 'Halve the viscosity', kind: 'primary', onClick: () => { Re = Math.min(1e6, Re * 2); sRe.set(Re, true); upd(); const e = R.eps.el; e.classList.remove('t7-flash'); void e.offsetWidth; e.classList.add('t7-flash'); ctx.flash && ctx.flash('Viscosity halved. Dissipation rate: still 1.00.'); } });
        const cutT = C.ui.toggle(row, { label: 'Cut-off filter (Advanced)', value: false, onChange: v => { kc = v ? 20 : null; upd(); } });
        const pz = C.ui.button(row, { label: 'Pause', kind: 'outline', onClick: () => { if (stop) { stop(); stop = null; pz.querySelector('span').textContent = 'Play'; } else { anim(); pz.querySelector('span').textContent = 'Pause'; } } });
        if (ctx.reducedMotion) pz.style.display = 'none';
        const R = C.readouts(S.ctl, [{ key: 'ratio', label: 'Biggest / smallest, L/η', unit: '' }, { key: 'oct', label: 'Sizes in the cascade (halvings)', unit: '' }, { key: 'eps', label: 'Dissipation rate', unit: '', big: true }, { key: 'cut', label: 'Energy left of the cut-off', unit: '%' }, { key: 'cells', label: 'Cells to resolve everything', unit: '' }]);
        function upd() { const sp = C.spectrum(Re), r = 1 / sp.eta; R.ratio.set(C.comma(r)); R.oct.set(Math.log2(r).toFixed(1)); R.eps.set('1.00'); R.cut.set(kc ? (100 * sp.frac(kc)).toFixed(1) : '–'); R.cells.set(C.sci(r * r * r, 1)); win.redraw(); spec.redraw(); }
        function anim() { stop = ctx.anim((dt, tt) => { t += dt; if (t - last > 0.05) { last = t; win.redraw(true); } }); }
        upd(); anim();
        return { unmount() { if (stop) stop(); undrag(); win.destroy(); spec.destroy(); } };
      }
    },
    't7-signal': {
      title: 'Average a turbulent signal', lv: 3,
      notice: ['The running mean settles; the wiggles never do.', 'The cloud of (u′, v′) tilts down to the right: fast blobs come down, slow blobs go up. Its tilt is the Reynolds shear stress.', 'Switch the shear off and the cloud goes round: the average of u′v′ drops to zero.'],
      mount(el, ctx) {
        let win = 0.3, shear = true; const S = C.scaffold(el, 'split'), rng = C.rng(3), n = 40;
        const modes = Array.from({ length: n }, (_, i) => { const f = 0.5 * Math.pow(1.13, i); return { f, a: Math.pow(f, -5 / 6), ph: rng() * 6.283, ph2: rng() * 6.283 }; });
        const norm = Math.sqrt(modes.reduce((s, m) => s + m.a * m.a / 2, 0));
        const T = 4, Ns = 800, ts = C.linspace(0, T, Ns);
        const up = ts.map(t => modes.reduce((s, m) => s + m.a * Math.sin(2 * Math.PI * m.f * t + m.ph), 0) / norm);
        const ind = ts.map(t => modes.reduce((s, m) => s + m.a * Math.sin(2 * Math.PI * m.f * t + m.ph2), 0) / norm);
        const vp = () => up.map((u, i) => shear ? -0.6 * u + 0.8 * ind[i] : ind[i]);
        const mean = 10, amp = 1.2;
        const cv = C.canvas(S.vis, { ctx, h: 230, label: 'A hot-wire velocity trace with its running mean', draw(g, w, h, th) {
          const m = C.chart(g, { x: 0, y: 4, w, h: h - 4 }, { x: { min: 0, max: T, label: 'Time, s' }, y: { min: mean - 4, max: mean + 4, label: 'u, m/s' } }, th);
          C.series(g, m, ts.map((t, i) => [t, mean + amp * up[i]]), { color: th.cold, width: 1.5 });
          const k = Math.max(1, Math.round(win / T * Ns)), run = []; let s = 0; for (let i = 0; i < Ns; i++) { s += up[i]; if (i >= k) s -= up[i - k]; if (i >= k - 1) run.push([ts[i], mean + amp * s / k]); }
          C.series(g, m, run, { color: '#ff4f00', width: 3 }); C.text(g, 'running mean over ' + win.toFixed(2) + ' s', m.L + 8, m.T + 14, { th, color: C.accentText(th), weight: 600 });
        } });
        const sc = C.canvas(S.ctl, { ctx, h: 220, label: 'Scatter of u prime against v prime', draw(g, w, h, th) {
          const m = C.chart(g, { x: 0, y: 4, w, h: h - 4 }, { x: { min: -3, max: 3, label: 'u′', ticks: [-2, 0, 2] }, y: { min: -3, max: 3, label: 'v′', ticks: [-2, 0, 2] }, pad: { l: 40 } }, th);
          const v = vp(); g.fillStyle = C.rgba(th.ink, 0.35); for (let i = 0; i < Ns; i += 2) { g.fillRect(m.X(up[i]) - 1.5, m.Y(v[i]) - 1.5, 3, 3); }
        } });
        C.ui.slider(S.ctl, { label: 'Averaging window', min: 0.02, max: 2, step: 0.01, log: true, value: win, fmt: v => v.toFixed(2) + ' s', onInput: v => { win = v; upd(); } });
        C.ui.toggle(S.ctl, { label: 'Shear on', value: true, onChange: v => { shear = v; upd(); } });
        const R = C.readouts(S.ctl, [{ key: 'uv', label: 'Average of u′v′ (scaled)', unit: '', big: true }]);
        function upd() { const v = vp(); let s = 0; for (let i = 0; i < Ns; i++) s += up[i] * v[i]; R.uv.set((s / Ns).toFixed(2), Math.abs(s / Ns) < 0.08 ? null : 'warn'); cv.redraw(); sc.redraw(); }
        upd();
        return { unmount() { cv.destroy(); sc.destroy(); } };
      }
    },
    't7-wall': {
      title: 'Where does the first mesh point go?', lv: 4,
      notice: ['Below y+ 5 the speed rises in a straight line; above 30 it follows the log law.', 'Between 5 and 30 is the buffer layer: neither a wall-resolved mesh nor a wall function is valid there.'],
      mount(el, ctx) {
        let yp = 1, U = 100, cf = 0.00254, nu = 1.46e-5; const S = C.scaffold(el, 'split'); let m = null;
        const cv = C.canvas(S.vis, { ctx, h: w => w < 420 ? 280 : 300, label: 'The law of the wall: u plus against y plus on a log axis', draw(g, w, h, th) {
          m = C.chart(g, { x: 0, y: 4, w, h: h - 4 }, { x: { min: 0.1, max: 1e4, log: true, label: 'Distance from the wall, y+ (wall units)', fmt: v => v < 1 ? String(v) : C.comma(v) }, y: { min: 0, max: 30, label: 'Speed, u+' } }, th);
          [[0.1, 5, w < 460 ? 'sublayer' : 'viscous sublayer', th.cold, 0], [5, 30, 'buffer', th.warn, 0], [30, 1e4, 'log layer', th.hot, 1]].forEach(([a, b, lab, col, low]) => { g.fillStyle = C.rgba(col, 0.09); g.fillRect(m.X(a), m.T, m.X(b) - m.X(a), m.B - m.T); C.text(g, lab, (m.X(a) + Math.min(m.R, m.X(b))) / 2, low ? m.B - 14 : m.T + 14, { th, align: 'center', color: th.ink2, weight: 600 }); });
          C.series(g, m, y => y, { color: th.ink3, width: 1.5, dash: [5, 4], log: true, x0: 0.1, x1: 25 });
          C.series(g, m, y => Math.log(y) / 0.41 + 5, { color: th.ink3, width: 1.5, dash: [5, 4], log: true, x0: 3, x1: 1e4 });
          C.series(g, m, y => TF.bl.uplus(y), { color: th.ink, width: 2.5, log: true, n: 200 });
          C.vline(g, m, yp, { color: '#ff4f00', dash: [], width: 1.5 }); C.handle(g, m.X(yp), m.Y(TF.bl.uplus(yp)), th);
        } });
        const undrag = C.drag(cv.cv, { pick: () => m ? 'y' : null, move: (id, x) => { yp = Math.max(0.1, Math.min(1e4, m.ix(x))); upd(); }, key: (dx, dy, big) => { yp = Math.max(0.1, Math.min(1e4, yp * Math.pow(10, (dx || dy) * (big ? 0.2 : 0.05)))); upd(); } });
        C.ui.slider(S.ctl, { label: 'Free-stream speed', min: 5, max: 400, step: 1, log: true, value: U, fmt: v => Math.round(v) + ' m/s', onInput: v => { U = v; upd(); } });
        C.ui.slider(S.ctl, { label: 'Skin-friction coefficient', min: 0.001, max: 0.006, step: 0.00001, value: cf, fmt: v => v.toFixed(5), onInput: v => { cf = v; upd(); } });
        C.ui.seg(S.ctl, { label: 'Fluid', options: [['1.46e-5', 'Air, sea level'], ['3.9e-5', 'Air, 11 km'], ['1e-6', 'Water']], value: '1.46e-5', onChange: v => { nu = +v; upd(); } });
        const tag = C.ui.tag(S.ctl);
        const R = C.readouts(S.ctl, [{ key: 'yp', label: 'First cell at y+', unit: '' }, { key: 'h', label: 'Its height', unit: 'µm', big: true }, { key: 'ut', label: 'Friction velocity, u_τ', unit: 'm/s' }]);
        function upd() { const ut = U * Math.sqrt(cf / 2), hgt = yp * nu / ut * 1e6; R.yp.set(yp < 10 ? yp.toFixed(2) : C.comma(yp)); R.h.set(hgt < 10 ? hgt.toFixed(2) : C.comma(hgt, hgt < 100 ? 1 : 0)); R.ut.set(ut.toFixed(2));
          if (yp <= 1.0001) tag.set('Wall-resolved: the mesh sees the sublayer', 'good'); else if (yp >= 30 && yp <= 300) tag.set('Wall function: bridge the inner layer with the log law', 'good'); else tag.set(yp < 30 && yp > 1 ? 'No-man\'s-land: neither approach is valid here' : 'Too far out: the first cell skips the log layer', 'warn');
          cv.redraw(); }
        upd();
        return { unmount() { undrag(); cv.destroy(); } };
      }
    }
  },
  quiz: [
    { q: 'In turbulence, energy mostly travels:', lv: 1, options: [
      { t: 'From small eddies up to big ones', why: 'In three-dimensional turbulence it goes the other way.' },
      { t: 'From big eddies down to small ones, and finally into heat', ok: true, why: 'The cascade.' },
      { t: 'Straight from the main flow into heat', why: 'Viscosity can only grip the smallest eddies.' }] },
    { q: 'Averaging the flow equations leaves extra unknown terms because:', lv: 3, options: [
      { t: 'Computers round off numbers', why: 'Nothing to do with it.' },
      { t: 'The average of a product of fluctuations is not zero', ok: true, why: 'The average of u′v′ survives the averaging and has no equation of its own.' },
      { t: 'Viscosity changes with temperature', why: 'True, but not the source of the closure problem.' }] },
    { q: 'For a turbulent flow with a Reynolds number of 10,000, roughly how many times larger are the biggest eddies than the smallest?', lv: 4, numeric: { answer: 1000, tol: 50, unit: '' }, why: 'Re^(3/4) = (10⁴)^(3/4) = 10³.' },
    { q: 'Air (ν = 1.5 × 10⁻⁵ m²/s) is turbulent with a dissipation rate of 100 W/kg. What is the Kolmogorov length, in millimetres?', lv: 4, numeric: { answer: 0.076, tol: 0.0038, unit: 'mm' }, why: '(ν³/ε)^(1/4) = (3.375 × 10⁻¹⁷)^(1/4) m = 7.6 × 10⁻⁵ m = 0.076 mm.' },
    { q: 'Where is an eddy-viscosity RANS model most trustworthy?', lv: 4, options: [
      { t: 'An attached boundary layer on a smooth blade near its design point', ok: true, why: 'That is the kind of flow it was tuned on.' },
      { t: 'A large separated corner flow in a compressor near stall', why: 'Separation is where these models are weakest.' },
      { t: 'Laminar-to-turbulent transition on a low-pressure turbine blade', why: 'A plain turbulence model has no transition physics at all.' }] }
  ],
  selfTest() {
    const nu = 2.77e-6, eps = 1000 / 0.003, eta = Math.pow(nu * nu * nu / eps, 0.25);
    return [
      { name: 't7: Kolmogorov eta (um)', got: eta * 1e6, want: 2.83, tol: 0.01 },
      { name: 't7: Kolmogorov time (us)', got: Math.sqrt(nu / eps) * 1e6, want: 2.9, tol: 0.01 },
      { name: 't7: L/eta', got: 0.003 / eta, want: 1061, tol: 0.01 },
      { name: 't7: log law u+ at 1000', got: TF.bl.uplus(1000), want: 21.85, tol: 5e-4 },
      { name: 't7: y+ 1 at 100 m/s (um)', got: 1.46e-5 / (100 * Math.sqrt(0.00254 / 2)) * 1e6, want: 4.1, tol: 0.01 },
      { name: 't7: 80% of energy at Re 1e5', got: C.spectrum(1e5).kAt(0.8), want: 35, tol: 0.02 }
    ];
  }
});
