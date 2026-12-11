/* t14 · High-fidelity CFD: LES & DNS (Builder C) */
const html = TF.html || String.raw;
const C = TF.C;

TF.registerConcept({
  id: 't14', chapter: 5, level: 5,
  title: 'High-fidelity CFD: LES & DNS',
  short: 'LES & DNS',
  oneLine: 'Scale-resolving simulation, high-order schemes and exascale computing for turbomachinery.',
  analogy: 'Filming turbulence frame by frame in ultra-high definition instead of a blurry average.',
  everyday: { felt: 'A long-exposure photo of a waterfall against a slow-motion film of it', know: 'The same thing can be captured as an average blur or frame by frame' },
  minutes: 50, prereqs: ['t7', 't12'], uses: ['m10', 'm13'],
  exercise: [{ file: '06-su2-openfoam-nozzle.md', title: 'From RANS to LES: what would have to change (exercise 06, part F)', minutes: 30 }],
  stage: {
    scene: 'plate', pose: 'wall',
    params: { U: 40, L: 1, trip: 'turbulent', yScale: 30, overlay: 'eddies', resolve: 'les', cut: 0.2 },
    controls: [
      { key: 'resolve', type: 'segmented', label: 'Camera', options: [['rans', 'RANS'], ['les', 'LES'], ['dns', 'DNS']] },
      { key: 'cut', label: 'Filter size', min: 0.02, max: 1, step: 0.01, value: 0.2, log: true, fmt: v => v.toFixed(2) + ' of the layer' }
    ],
    probeAt: 0.6
  },
  beats: {
    hook: { params: { resolve: 'rans' } },
    intuition: { params: { resolve: 'les', cut: 0.2 } },
    engine: { scene: 'engine', pose: 'engine', params: { focus: 'lpt' } },
    maths: { pose: 'wall', params: { resolve: 'dns' } },
    tryit: { pose: 'wall', params: { resolve: 'les', cut: 0.1 } },
    deeper: { pose: 'calm', speed: 0.5 }, quiz: { pose: 'calm', speed: 0.5 }
  },
  sections: {
    hook: html`
<p class="hookline">Photograph a waterfall with a long exposure and you get a smooth silk veil.</p>
<p>Film it on a phone and you see surging sheets of water. Film it at ten thousand frames a second and you see every droplet. Same waterfall, three pictures, and three very different amounts of film. In CFD those three pictures are called RANS, LES and DNS.</p>
<p class="t8-cue">On the rig, switch the camera in the dock between RANS, LES and DNS and watch the eddies on the plate appear and vanish.</p>`,

    intuition: html`
<ul>
<li><b>DNS</b>, <dfn data-term title="Direct numerical simulation: resolve every eddy down to the smallest; no turbulence model.">direct numerical simulation</dfn>: make the mesh and the time step fine enough to capture the smallest eddy (<a data-go="t7">t7</a>), and simply solve the equations of motion. No turbulence model at all. The cost explodes with Reynolds number.</li>
<li><b>LES</b>, <dfn data-term title="Large-eddy simulation: resolve the big, geometry-dependent eddies and model only those smaller than the filter.">large-eddy simulation</dfn>: capture the large eddies, which carry most of the energy, do most of the mixing and depend on the shape of the machine. Model only the small ones, which are more alike from flow to flow and so easier to model. A mathematical <b>filter</b> of width \(\Delta\) (in practice, the mesh) draws the line.</li>
<li><b>RANS</b>: model all of the turbulence; compute only the average (<a data-go="t7">t7</a>).</li>
</ul>
<div class="like"><p>Filming turbulence frame by frame in ultra-high definition, where RANS gives you a blurry average.</p></div>
<p>The trouble is the wall. In the middle of a flow the big eddies are big. Close to a wall, the eddies that carry the energy are themselves tiny, because their size is set by their distance from the wall. So an LES that truly resolves the near-wall eddies ("wall-resolved") costs almost as much as DNS at flight Reynolds numbers. The way out is to model the thin inner layer and resolve only the outer part ("wall-modelled LES"), or to hand the whole boundary layer to RANS and use LES only away from walls (hybrid methods such as detached-eddy simulation).</p>
<div data-predict="t14-p1"></div>
<div class="surprise"><p>DNS contains no turbulence model, no tuning and no empirical constants. It is Newton's second law on a fine enough mesh. We have had the exact equations since 1845. The whole of turbulence modelling exists only because we cannot afford the arithmetic.</p>
<p>A second one: the first engine component to get the full DNS treatment was not the violent, glowing high-pressure turbine. It was the low-pressure turbine at the back, the coolest and gentlest stage, because its Reynolds number (about 100,000) is low enough to afford, and because the transition and separation that happen there are exactly what RANS cannot predict.</p>
<p>And a third, to remember whenever someone shows you a mesh-refined RANS result: refining a RANS mesh converges to the turbulence model's answer, not to reality. Refining an LES converges to DNS.</p></div>`,

    engine: html`
<dl class="engine-facts">
<dt>Cost exponents</dt>
<dd>For turbulence away from walls, grid points for DNS scale as \(Re^{9/4}\) and total work as about \(Re^3\). For a boundary layer (Choi and Moin, 2012): DNS \(\propto Re^{37/14}\), wall-resolved LES \(\propto Re^{13/7}\), wall-modelled LES \(\propto Re\).</dd>
<dt>Where each is used today</dt>
<dd>RANS: every design iteration. LES: combustors (routinely, because the mixing is dominated by large eddies), jet noise, and increasingly turbine cooling and off-design compressors. DNS: single low-pressure turbine blades and high-pressure turbine vanes at reduced Reynolds number, with hundreds of millions to billions of points, as numerical experiments that teach us what the models get wrong.</dd>
<dt>The frontier</dt>
<dd>Simulations of a fan, compressor and combustor together by LES have been demonstrated on a small engine with <span class="num">about two billion</span> cells. NASA's <i>CFD Vision 2030</i> study names wall-modelled LES of a complete engine as a grand challenge.</dd>
<dt>A sobering sum</dt>
<dd>Resolving just the boundary layers of one fan blade at cruise by wall-resolved LES needs <span class="num">about four billion</span> cells (worked below).</dd>
</dl>`,

    maths: html`
<div class="step"><p class="before">DNS must span from the largest eddy L to the Kolmogorov size \(\eta\) in each direction, and its time step must follow the smallest eddies.</p><div class="eq">\[ \begin{gathered} N_\text{points} \approx \left(\frac{L}{\eta}\right)^3 = Re_L^{9/4} \\ \text{work} \propto Re_L^{3} \end{gathered} \]</div><p class="after">Ten times the Reynolds number: 178 times the points and about a thousand times the work.</p></div>
<div class="step"><p class="before">LES solves for a filtered velocity. Filtering the momentum equation leaves a term for the effect of the eddies smaller than the filter.</p><div class="eq">\[ \begin{gathered} \tilde u_i = \int G(\mathbf{x} - \mathbf{x}'; \Delta)\,u_i(\mathbf{x}')\,d\mathbf{x}' \\ \tau_{ij}^\text{sgs} = \widetilde{u_i u_j} - \tilde u_i \tilde u_j \end{gathered} \]</div><p class="after">The same closure problem as RANS, but for a much smaller, more universal part of the motion.</p></div>
<div class="step"><p class="before">The oldest subgrid model (Smagorinsky, 1963, invented for weather prediction) is an eddy viscosity built from the filter width and the resolved strain rate.</p><div class="eq">\[ \begin{gathered} \nu_\text{sgs} = (C_s \Delta)^2\,|\tilde S| \\ C_s \approx 0.1 \text{ to } 0.2 \end{gathered} \]</div><p class="after">Its job is to drain energy from the smallest resolved eddies at the right rate. The dynamic procedure (Germano, 1991) computes \(C_s\) from the resolved field itself; the WALE model fixes its behaviour near walls.</p></div>
<div class="step"><p class="before">Mesh spacing rules, in wall units (<a data-go="t7">t7</a>): streamwise, spanwise, and first point off the wall. "LES" here is wall-resolved LES.</p><div class="eq">\[ \begin{gathered} \text{DNS: } \Delta x^+ \approx 10,\ \ \Delta z^+ \approx 5 \\ \text{LES: } \Delta x^+ \approx 50\text{--}100,\ \ \Delta z^+ \approx 15\text{--}30 \\ \text{both: } y_1^+ < 1 \end{gathered} \]</div><p class="after">Wall-modelled LES instead uses about 20 to 50 cells across the boundary-layer thickness, whatever the Reynolds number. That independence is what makes it affordable.</p></div>
<div class="step"><p class="before">A quality check (Pope): an LES should resolve most of the turbulent kinetic energy.</p><div class="eq">\[ \frac{k_\text{resolved}}{k_\text{resolved} + k_\text{sgs}} \ge 0.8 \]</div><p class="after">Below that, the model is doing the work, and you have an expensive RANS.</p></div>
<div class="worked"><h3>Ten times the Reynolds number</h3><p>How many more grid points, for each method?</p><details><summary>Show the working</summary><p>\(10^{9/4} = 178\) for free turbulence; \(10^{37/14} = 439\) for a boundary layer; \(10^{13/7} = 72\) for wall-resolved LES; 10 for wall-modelled LES.</p><p class="answer">178, 439, 72 and 10</p></details></div>
<div class="worked"><h3>One fan blade</h3><p>Cruise: chord 0.3 m, span 0.7 m, 350 m/s, \(\nu = 3.9\times10^{-5}\) m²/s, \(c_f \approx 0.003\).</p><details><summary>Show the working</summary><p>\(u_\tau = 350\sqrt{0.0015} = 13.6\) m/s; one wall unit is \(\nu/u_\tau = 2.9\) micrometres. Wall-resolved LES at \(\Delta x^+ = 60\), \(\Delta z^+ = 20\): cells 0.17 mm by 0.058 mm on the surface, so \((0.3/0.00017) \times (0.7/0.000058) = 21\) million surface cells per side; two sides; about 100 layers through the boundary layer.</p><p class="answer">About 4 billion cells, for one blade</p></details></div>`,

    tryit: html`
<div data-predict="t14-p2"></div>
<div data-widget="t14-res"></div>
<div data-widget="t14-cost"></div>`,

    deeper: html`
<div data-lv="5">
<p><b>Numerics matter more than the subgrid model.</b> LES needs schemes that do not damp the resolved eddies: high-order, low-dissipation, kinetic-energy-preserving. Much current work uses discontinuous Galerkin, flux reconstruction or compact finite differences on GPUs, and "implicit LES" lets the scheme's own dissipation stand in for the model. (Recall the upwind smearing of <a data-go="t12">t12</a>: in an LES that smearing would eat the eddies you paid for.)</p>
<p><b>Inflow.</b> A scale-resolving simulation must be fed realistic unsteady turbulence at its inlet (synthetic-eddy methods, recycling, or an upstream precursor). In a turbine the wakes and combustor turbulence at inlet change the answer as much as the model does.</p>
<p><b>Wall models</b> assume an equilibrium inner layer; they struggle with separation and transition, which are precisely why one wanted LES. Non-equilibrium wall models are an open problem.</p>
<p><b>Statistics.</b> A DNS is an experiment: its averages need long sampling times and carry statistical uncertainty that must be reported.</p>
<p><b>Open questions for a thesis</b>: transition under realistic disturbances; roughness from in-service damage; film-cooling mixing; combustor and turbine interaction; tip-leakage and corner separation near stall; using DNS data to repair RANS closures.</p>
</div>
<ul class="refs">
<li>S. B. Pope, <i>Turbulent Flows</i>, Cambridge University Press, 2000, ch. 9 and 13. <span>DNS and LES from first principles, with the 80% criterion.</span></li>
<li>S. B. Pope, "Ten questions concerning the large-eddy simulation of turbulent flows", <i>New Journal of Physics</i> 6 (2004) 35. <span>What an LES actually computes, and how to judge one.</span></li>
<li>P. Sagaut, <i>Large Eddy Simulation for Incompressible Flows</i>, 3rd ed., Springer, 2006. <span>The full catalogue of filters and subgrid models.</span></li>
<li>P. Moin and K. Mahesh, "Direct numerical simulation: a tool in turbulence research", <i>Annual Review of Fluid Mechanics</i> 30 (1998) 539-578. <span>What DNS taught us, and what it costs.</span></li>
<li>H. Choi and P. Moin, "Grid-point requirements for large eddy simulation: Chapman's estimates revisited", <i>Physics of Fluids</i> 24 (2012) 011702. <span>The three cost lines in the chart.</span></li>
<li>D. R. Chapman, "Computational aerodynamics development and outlook", <i>AIAA Journal</i> 17 (1979) 1293-1313. <span>The original estimates, still worth reading.</span></li>
<li>J. Smagorinsky, "General circulation experiments with the primitive equations", <i>Monthly Weather Review</i> 91 (1963) 99-164. <span>Where the first subgrid model came from: weather.</span></li>
<li>M. Germano, U. Piomelli, P. Moin and W. H. Cabot, "A dynamic subgrid-scale eddy viscosity model", <i>Physics of Fluids A</i> 3 (1991) 1760-1765. <span>Letting the resolved field set its own constant.</span></li>
<li>F. Nicoud and F. Ducros, "Subgrid-scale stress modelling based on the square of the velocity gradient tensor", <i>Flow, Turbulence and Combustion</i> 62 (1999) 183-200. <span>The WALE model.</span></li>
<li>P. R. Spalart, "Detached-eddy simulation", <i>Annual Review of Fluid Mechanics</i> 41 (2009) 181-202. <span>The hybrid RANS-LES idea, by its inventor.</span></li>
<li>J. Larsson, S. Kawai, J. Bodart and I. Bermejo-Moreno, "Large eddy simulation with modeled wall-stress: recent progress and future directions", <i>Mechanical Engineering Reviews</i> 3 (2016) 15-00418. <span>The state of wall-modelled LES.</span></li>
<li>J. C. Tyacke and P. G. Tucker, "Future use of large eddy simulation in aero-engines", <i>ASME J. Turbomachinery</i> 137 (2015) 081005. <span>Where LES will pay off first in engines.</span></li>
<li>R. D. Sandberg, V. Michelassi, R. Pichler, L. Chen and R. Johnstone, "Compressible direct numerical simulation of low-pressure turbines, Part I: methodology", <i>ASME J. Turbomachinery</i> 137 (2015) 051011. <span>How the first LPT DNS was done.</span></li>
<li>A. P. S. Wheeler, R. D. Sandberg, N. D. Sandham, R. Pichler, V. Michelassi and G. Laskowski, "Direct numerical simulations of a high-pressure turbine vane", <i>ASME J. Turbomachinery</i> 138 (2016) 071003. <span>DNS reaches the hot section.</span></li>
<li>R. D. Sandberg and V. Michelassi, "Fluid dynamics of axial turbomachinery: blade- and stage-level simulations and models", <i>Annual Review of Fluid Mechanics</i> 54 (2022) 255-285. <span>The best single review of where the field stands.</span></li>
<li>J. Slotnick et al., <i>CFD Vision 2030 Study: A Path to Revolutionary Computational Aerosciences</i>, NASA/CR-2014-218178, 2014. <span>The grand challenges, including the full engine.</span></li>
</ul>`
  },
  predicts: {
    't14-p1': {
      prompt: 'An engine part runs at ten times the Reynolds number of the one you just simulated by DNS. The number of grid points you need goes up by about:',
      options: [
        { t: '10 times', why: 'If only.' },
        { t: '100 times', common: true, why: 'A natural guess, and still far too kind.' },
        { t: 'More than 400 times', ok: true, why: 'About 440 for a boundary layer, and the number of time steps rises too. The work goes up by a factor in the thousands.' }
      ],
      gate: 't14-cost'
    },
    't14-p2': {
      prompt: 'At a Reynolds number of 100,000, an LES that captures 80% of the energy costs, compared with DNS:',
      options: [
        { t: 'About half', common: true, why: 'It throws away only a fifth of the energy, so it feels like it should save about that much. The cost lives somewhere else.' },
        { t: 'About a hundredth', why: 'Still far too dear. Find out below.' },
        { t: 'Less than a millionth', ok: true, why: 'Away from walls, most of the energy is in the big eddies and most of the cost is in the small ones. This is the whole case for LES.' }
      ]
    }
  },
  widgets: {
    't14-res': {
      title: 'Three cameras on one flow', lv: 4,
      caption: 'The pictures are synthetic turbulence with the correct spectrum, not a simulation. The cost and energy numbers are computed from the spectrum. Near walls the saving is much smaller: see the next widget.',
      notice: [
        'All three share the same mean, and the RANS line passes through the middle of the other two traces.',
        'The LES trace misses only the fuzz.',
        'Shrinking the filter adds cost far faster than it adds energy.'
      ],
      mount(el, ctx) {
        let Re = 1e5, D = 0.09, px = 0.55, py = 0.5, t = 0, stop = null, last = -1, mesh = false, pick = 'les';
        const S = C.scaffold(el, 'stack'), tf = C.turbField(null, { kMin: 2, seed: 9, N: 128 });
        const eta = () => Math.pow(Re, -0.75), kcOf = () => Math.PI / D;
        const mean = y => -Math.tanh((y - 0.5) / 0.16) * 0.75, env = y => 1 / Math.pow(Math.cosh((y - 0.5) / 0.2), 2);
        const kind = [['rans', 'RANS: the long exposure'], ['les', 'LES: the phone video'], ['dns', 'DNS: every droplet']];
        const narrow = () => (S.vis.clientWidth || 600) < 520;
        let paneBoxes = [];
        const seg = C.ui.seg(S.vis, { label: 'Camera', options: kind.map(k => [k[0], k[0].toUpperCase()]), value: pick, onChange: v => { pick = v; panes.redraw(true); } });
        const panes = C.canvas(S.vis, { ctx, h: w => w < 520 ? w * 0.78 : Math.round((w - 24) / 3) + 34, label: 'The same mixing layer seen three ways: RANS, LES and DNS', draw(g, w, h, th) {
          const nar = w < 520; seg.el.style.display = nar ? '' : 'none'; paneBoxes = [];
          const list = nar ? kind.filter(k => k[0] === pick) : kind, gap = 12, pw = nar ? w : (w - 2 * gap) / 3, ph = nar ? h - 30 : pw;
          list.forEach((k, i) => {
            const x = nar ? 0 : i * (pw + gap), y = 28, kc = k[0] === 'rans' ? 0 : k[0] === 'les' ? kcOf() : 1 / eta();
            let img; if (k[0] === 'rans') img = tf.render(0, { kCut: 0, mean, env }); else img = tf.render(t, { kCut: Math.min(kc, 64) * 0.999 + 0.001, mean, env, gain: 1.3 });
            g.save(); C.rrect(g, x, y, pw, ph, 10); g.clip(); g.imageSmoothingEnabled = true; g.drawImage(img, x, y, pw, ph);
            if (mesh) { const sp = k[0] === 'rans' ? null : k[0] === 'les' ? D * pw : eta() * pw; g.strokeStyle = 'rgba(12,15,20,0.45)'; g.lineWidth = 1;
              if (k[0] === 'rans') { for (let j = 0; j <= 6; j++) { g.beginPath(); g.moveTo(x + j * pw / 6, y); g.lineTo(x + j * pw / 6, y + ph); g.stroke(); } for (let j = 0; j <= 10; j++) { const yy = 0.5 + 0.5 * Math.sign(j - 5) * Math.pow(Math.abs(j - 5) / 5, 1.8); g.beginPath(); g.moveTo(x, y + yy * ph); g.lineTo(x + pw, y + yy * ph); g.stroke(); } }
              else if (sp >= 2) { for (let a = 0; a <= pw; a += sp) { g.beginPath(); g.moveTo(x + a, y); g.lineTo(x + a, y + ph); g.moveTo(x, y + a); g.lineTo(x + pw, y + a); g.stroke(); } }
              else { g.fillStyle = 'rgba(12,15,20,0.35)'; g.fillRect(x, y, pw, ph); C.text(g, 'mesh too fine to draw', x + pw / 2, y + ph / 2, { th, align: 'center', color: '#f4f1ea', weight: 600 }); } }
            C.dot(g, x + px * pw, y + py * ph, 7, null, '#16181d', 3); C.dot(g, x + px * pw, y + py * ph, 7, null, '#f4f1ea', 1.5);
            g.restore();
            C.text(g, k[1], x + 2, 12, { th, color: th.ink, weight: 600 });
            paneBoxes.push({ x, y, w: pw, h: ph });
          });
        } });
        const undrag = C.drag(panes.cv, {
          pick: (x, y) => paneBoxes.some(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) ? 'p' : null,
          move: (id, x, y) => { const b = paneBoxes.find(b => x >= b.x - 20 && x <= b.x + b.w + 20) || paneBoxes[0]; px = Math.max(0.02, Math.min(0.98, (x - b.x) / b.w)); py = Math.max(0.02, Math.min(0.98, (y - b.y) / b.h)); draw(); },
          key: (dx, dy, big) => { px = Math.max(0.02, Math.min(0.98, px + dx * (big ? 0.1 : 0.02))); py = Math.max(0.02, Math.min(0.98, py - dy * (big ? 0.1 : 0.02))); draw(); }
        });
        panes.cv.setAttribute('aria-label', 'Three views of a turbulent mixing layer. Drag, or use the arrow keys, to move the probe.');
        const tr = C.canvas(S.vis, { ctx, h: 200, label: 'Velocity at the probe against time for each method', draw(g, w, h, th) {
          const m = C.chart(g, { x: 0, y: 4, w, h: h - 4 }, { x: { min: -3, max: 0, label: 'Time before now, s', ticks: [-3, -2, -1, 0], fmt: v => v.toFixed(0) }, y: { min: -1.6, max: 1.6, label: 'u at the probe', ticks: [-1, 0, 1] } }, th);
          const base = mean(py), e = env(py), ts = C.linspace(-3, 0, 160);
          C.series(g, m, ts.map(s => [s, base + e * 0.85 * tf.sample(t + s, px, py, 1 / eta())]), { color: th.ink3, width: 1.2 });
          C.series(g, m, ts.map(s => [s, base + e * 0.85 * tf.sample(t + s, px, py, kcOf())]), { color: '#ff4f00', width: 2.5 });
          C.series(g, m, [[-3, base], [0, base]], { color: th.cold, width: 3 });
          const bgk = C.rgba(th.surface, 0.85); C.text(g, 'DNS', m.R - 6, m.T + 12, { th, align: 'right', color: th.ink2, bg: bgk }); C.text(g, 'LES', m.R - 46, m.T + 12, { th, align: 'right', color: C.accentText(th), weight: 600, bg: bgk }); C.text(g, 'RANS', m.R - 82, m.T + 12, { th, align: 'right', color: th.cold, weight: 600, bg: bgk });
        } });
        const spec = C.canvas(S.vis, { ctx, h: w => w < 420 ? 250 : 260, label: 'The spectrum with the part each method resolves', draw(g, w, h, th) {
          const r = C.drawSpectrum(g, { x: 0, y: 4, w, h: h - 4 }, th, { Re, shade: [[0.1, kcOf(), 'LES resolves', '#ff4f00'], [kcOf(), 1e9, 'modelled', th.metal]] });
          C.vline(g, r.m, kcOf(), { color: '#ff4f00', dash: [], width: 2 });
        } });
        const grid = C.el('div', { class: 'w-controls t6-cols' }); S.ctl.appendChild(grid);
        C.ui.slider(grid, { label: 'Reynolds number', min: 1e3, max: 1e5, step: 1, log: true, value: Re, fmt: v => C.sci(v, 1), onInput: v => { Re = v; upd(); } });
        C.ui.slider(grid, { label: 'LES filter size Δ/L', min: 0.01, max: 0.5, step: 0.001, log: true, value: D, fmt: v => v.toFixed(3), onInput: v => { D = v; upd(); } });
        const row = C.el('div', { class: 'ui-row' }); S.ctl.appendChild(row);
        C.ui.toggle(row, { label: 'Show the mesh', value: false, onChange: v => { mesh = v; draw(); } });
        const tag = C.ui.tag(S.ctl);
        const R = C.readouts(S.ctl, [{ key: 'eR', label: 'RANS energy captured', unit: '%' }, { key: 'eL', label: 'LES energy captured', unit: '%', big: true }, { key: 'eD', label: 'DNS energy captured', unit: '%' }, { key: 'pL', label: 'LES grid points, of DNS', unit: '' }, { key: 'wL', label: 'LES work, of DNS', unit: '' }]);
        function draw() { panes.redraw(); tr.redraw(); }
        function upd() { const sp = C.spectrum(Re), kc = kcOf(), f = sp.frac(kc), rel = Math.min(1, kc * sp.eta);
          const ok = Math.round(1000 * f) >= 800; // inclusive: a displayed 80.0% is Pope's criterion met
          R.eR.set('0'); R.eL.set((100 * f).toFixed(1), ok ? 'good' : 'warn'); R.eD.set('100'); R.pL.set(rel >= 1 ? '1 (as fine as DNS)' : C.sci(Math.pow(rel, 3), 1)); R.wL.set(rel >= 1 ? '1' : C.sci(Math.pow(rel, 4), 1));
          tag.set(ok ? 'Good LES: it resolves at least 80% of the energy' : 'Under-resolved: the model is doing the work', ok ? 'good' : 'warn'); draw(); spec.redraw(); }
        stop = ctx.anim(dt => { t += dt; if (t - last > 0.08) { last = t; draw(); } });
        upd();
        return { unmount() { if (stop) stop(); undrag(); panes.destroy(); tr.destroy(); spec.destroy(); } };
      }
    },
    't14-cost': {
      title: 'What can we afford?', lv: 4,
      caption: 'Order of magnitude. Flat-plate estimates of Choi and Moin (2012), spanwise extent equal to length, transition at Re = 5 × 10<sup>5</sup>; dashed below 6 × 10<sup>5</sup>, where the estimates do not apply. RANS is typical practice, not a formula.',
      notice: [
        'The low-pressure turbine sits where DNS just fits on the largest machines of the last decade, which is why it came first.',
        'At fan-blade Reynolds numbers only wall-modelled LES is within reach.',
        'Each line\'s slope is its future, since machines grow by a fixed factor per decade.'
      ],
      mount(el, ctx) {
        let Re = 3e6; const S = C.scaffold(el, 'split'); let m = null;
        const LANDMARKS = [[1e5, 'LPT blade'], [1e6, 'HPT vane, compressor'], [3e6, 'fan blade'], [5e7, 'airliner wing']];
        const lines = [['dns', 'DNS', th => th.hot], ['wr', 'Wall-resolved LES', th => '#ff4f00'], ['wm', 'Wall-modelled LES', th => th.cold], ['rans', 'RANS', th => th.metal]];
        const cv = C.canvas(S.vis, { ctx, h: w => w < 420 ? 360 : 380, label: 'Grid points needed against Reynolds number for DNS, wall-resolved LES, wall-modelled LES and RANS', draw(g, w, h, th) {
          m = C.chart(g, { x: 0, y: 4, w, h: h - 4 }, { x: { min: 1e4, max: 1e9, log: true, label: 'Reynolds number (based on length)' }, y: { min: 1e5, max: 1e17, log: true, label: 'Grid points', ticks: [1e5, 1e7, 1e9, 1e11, 1e13, 1e15, 1e17] }, pad: { r: 14 } }, th);
          C.MACHINES.forEach(([lab, N], i) => { const y0 = m.Y(N), y1 = i ? m.Y(C.MACHINES[i - 1][1]) : m.B; g.fillStyle = C.rgba(th.ink, 0.035 + 0.025 * i); g.fillRect(m.L, y0, m.R - m.L, y1 - y0); C.hline(g, m, N, { color: th.ink3, width: 1, dash: [2, 4] }); C.text(g, lab, m.L + 6, y0 + 12, { th, color: th.ink2, bg: C.rgba(th.surface, 0.75) }); });
          const xs = C.logspace(1e4, 1e9, 160);
          lines.forEach(([k, lab, col]) => { const c = col(th);
            C.series(g, m, xs.filter(x => x <= 6e5).map(x => [x, C.cost(x)[k]]), { color: c, width: 2, dash: k === 'rans' ? [] : [5, 4] });
            C.series(g, m, xs.filter(x => x >= 6e5 || k === 'rans').map(x => [x, C.cost(x)[k]]), { color: c, width: 3 });
            let ex = 1e9, ey = C.cost(ex)[k]; if (ey > 1e17) { ex = xs.find(x => C.cost(x)[k] > 1e17) || 1e9; ey = 1e17; }
            C.text(g, lab, Math.min(m.X(ex), m.R) - 4, Math.max(m.T + 10, m.Y(ey) - 12), { th, align: 'right', color: k === 'wr' ? C.accentText(th) : c, weight: 600, bg: C.rgba(th.surface, 0.8) }); });
          // landmark chips on the axis
          // landmarks: ticks on the axis; named on wide screens (on phones the chips under the slider name them)
          LANDMARKS.forEach(([r, lab], i) => { const x = m.X(r), up = w >= 560 ? 18 * (i % 2) : 0; g.strokeStyle = th.ink3; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, m.B); g.lineTo(x, m.B - 10 - up); g.stroke();
            if (w >= 560) C.text(g, lab, x, m.B - 20 - up, { th, align: 'center', color: th.ink, bg: C.rgba(th.surface, 0.9) }); });
          C.vline(g, m, Re, { color: th.ink, dash: [], width: 1.5 }); C.handle(g, m.X(Re), (m.T + m.B) / 2, th);
        } });
        const undrag = C.drag(cv.cv, { pick: () => m ? 'r' : null, move: (id, x) => { Re = Math.max(1e4, Math.min(1e9, m.ix(x))); upd(); }, key: (dx, dy, big) => { Re = Math.max(1e4, Math.min(1e9, Re * Math.pow(10, (dx || dy) * (big ? 0.5 : 0.1)))); upd(); } });
        const sRe = C.ui.slider(S.ctl, { label: 'Reynolds number', min: 1e4, max: 1e9, step: 1, log: true, value: Re, fmt: v => C.sci(v, 1), onInput: v => { Re = v; upd(); } });
        C.ui.chips(S.ctl, LANDMARKS.map(([r, lab]) => ({ label: lab + ' (' + C.sci(r, 0) + ')', r })), c => { Re = c.r; upd(); });
        const R = C.readouts(S.ctl, [{ key: 'dns', label: 'DNS', unit: 'points' }, { key: 'wr', label: 'Wall-resolved LES', unit: 'points' }, { key: 'wm', label: 'Wall-modelled LES', unit: 'points' }, { key: 'rans', label: 'RANS', unit: 'points' }]);
        const fits = C.el('ul', { class: 't14-fits', 'aria-live': 'polite' }); S.ctl.appendChild(fits);
        function upd() { const c = C.cost(Re); sRe.set(Re, true); lines.forEach(([k]) => R[k].set(C.sci(c[k], 1), c[k] > 1e12 ? 'warn' : null));
          fits.innerHTML = lines.map(([k, lab]) => '<li><b>' + lab + '</b>: ' + (c[k] > 1e12 ? 'beyond every machine today' : 'fits on ' + C.machineFor(c[k])) + '</li>').join('') + (c.held ? '<li>Below 6 × 10⁵ the estimates are held flat (dashed).</li>' : '');
          cv.redraw(); }
        upd();
        return { unmount() { undrag(); cv.destroy(); } };
      }
    }
  },
  quiz: [
    { q: 'Which approach uses no turbulence model at all?', lv: 3, options: [
      { t: 'RANS', why: 'It models all of the turbulence.' },
      { t: 'LES', why: 'It models the eddies smaller than the filter.' },
      { t: 'DNS', ok: true, why: 'Everything is resolved; nothing is left to model.' }] },
    { q: 'In an LES, the part of the turbulence that is modelled is:', lv: 4, options: [
      { t: 'The largest eddies', why: 'Those are computed; they depend on the geometry.' },
      { t: 'The eddies smaller than the filter (roughly, the mesh)', ok: true, why: 'They are more universal, so a simple model serves.' },
      { t: 'All of it', why: 'That is RANS.' }] },
    { q: 'For turbulence away from walls, by what factor does the number of DNS grid points grow when the Reynolds number rises tenfold?', lv: 5, numeric: { answer: 178, tol: 5.3, unit: '' }, why: '10^(9/4) = 177.8.' },
    { q: 'Why does wall-resolved LES cost nearly as much as DNS at high Reynolds number?', lv: 5, options: [
      { t: 'Subgrid models are slow to evaluate', why: 'They are cheap.' },
      { t: 'Near a wall the energy-carrying eddies are themselves tiny, scaling with the viscous length', ok: true, why: 'Resolving them means a mesh that is almost DNS-fine near every surface.' },
      { t: 'Walls need smaller time steps only', why: 'The mesh count is the main cost.' }] },
    { q: 'You refine a RANS mesh again and again until the answer stops changing. That answer is:', lv: 5, options: [
      { t: 'The true flow', why: 'Only if the turbulence model happens to be right for this flow.' },
      { t: 'The turbulence model\'s prediction, free of mesh error', ok: true, why: 'Verification, not validation. An LES refined the same way would approach DNS.' },
      { t: 'A DNS', why: 'RANS never resolves eddies, however fine the mesh.' }] }
  ],
  selfTest() {
    const a = C.cost(1e6), b = C.cost(1e7), sp = C.spectrum(1e5);
    return [
      { name: 't14: DNS points x10 Re (free turbulence)', got: Math.pow(10, 9 / 4), want: 178, tol: 0.003 },
      { name: 't14: boundary-layer DNS x10 Re', got: Math.pow(10, 37 / 14), want: 439, tol: 0.003 },
      { name: 't14: DNS points at Re 1e6 (order)', got: Math.log10(a.dns), want: Math.log10(7e11), tol: 0.01 },
      { name: 't14: WRLES points at Re 1e6', got: a.wr, want: 1.31e9, tol: 0.02 },
      { name: 't14: WRLES points at Re 1e7', got: b.wr, want: 1.94e11, tol: 0.03 },
      { name: 't14: WMLES points at Re 1e7 (5/7 bracket)', got: b.wm, want: 1.02e8, tol: 0.03 },
      { name: 't14: LES 80% work at Re 1e5', got: Math.pow(sp.kAt(0.8) * sp.eta, 4), want: 1.5e-9, tol: 0.05 }
    ];
  }
});
