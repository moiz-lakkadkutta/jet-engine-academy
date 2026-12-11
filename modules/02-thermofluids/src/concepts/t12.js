/* t12 · CFD fundamentals (Builder C) */
const html = TF.html || String.raw;
const C = TF.C;
const AND = x => 1 + 2.2 * (x - 1.5) * (x - 1.5); // Anderson's nozzle, 0 <= x <= 3, throat area 1 at x = 1.5
const bus = { gci: null, rows: [] };
function exactNozzle(pb, n = 300) { const xs = C.linspace(0, 3, n); const r = TF.gas.nozzleProfile(AND, xs, 1.5, pb); const st = r.state;
  let shock = null; if (st.regime === 'shock-inside') { const A = st.As_At; shock = 1.5 + Math.sqrt((A - 1) / 2.2); }
  return { xs, M: r.M, st, shock, peak: shock !== null ? st.Mshock : Math.max(...r.M), mdot: st.mdot * TF.gas.flowFn(1, 1.4, 1) * 1 }; }
// non-dimensional choked mass flow for p0 = rho0 = 1, R = 1: rho* a* A* = (2/2.4)^(1/0.4) * sqrt(1.4 * 2/2.4) = 0.6847
const MDOT_EXACT = Math.pow(2 / 2.4, 2.5) * Math.sqrt(1.4 * 2 / 2.4);
function findShock(xc, M) { let j = -1, best = 0.05; for (let i = 1; i < M.length; i++) if (M[i - 1] > 1 && M[i - 1] - M[i] > best) { best = M[i - 1] - M[i]; j = i; } return j < 0 ? null : 0.5 * (xc[j] + xc[j - 1]); }

TF.registerConcept({
  id: 't12', chapter: 5, level: 3,
  title: 'CFD fundamentals',
  short: 'CFD',
  oneLine: 'Finite-volume discretisation, meshing, boundary conditions and verifying results.',
  analogy: 'Weather forecasting for a tiny world: chop the air into boxes and solve each one.',
  everyday: { felt: 'Tomorrow\'s weather forecast', know: 'Chop the air into boxes and work out each one' },
  minutes: 55, prereqs: ['t5', 'f8', 'f9'], uses: ['t14', 'm10'],
  exercise: [{ file: '05-nozzle-cfd.ipynb', title: 'Write the page\'s nozzle solver in NumPy, then put an error bar on it', minutes: 90 }, { file: '06-su2-openfoam-nozzle.md', title: 'The same nozzle in SU2 and OpenFOAM', minutes: 120 }],
  stage: {
    scene: 'duct', pose: 'threeQuarter',
    params: { shape: 'cd', throat: 0.3, exitRatio: 3.3, pb: 0.68, T0: 600, overlay: 'mesh', cells: 20 },
    controls: [{ key: 'cells', label: 'Boxes', min: 8, max: 200, step: 1, value: 20, log: true, fmt: v => Math.round(v) + ' cells' }],
    probeAt: 1
  },
  beats: {
    hook: { params: { cells: 8 } },
    engine: { scene: 'engine', pose: 'engine', params: { focus: 'compressor' } },
    maths: { pose: 'side', params: { cells: 40 } },
    tryit: { pose: 'side', params: { cells: 100 } },
    deeper: { pose: 'calm', speed: 0.5 }, quiz: { pose: 'calm', speed: 0.5 }
  },
  sections: {
    hook: html`
<p class="hookline">Tomorrow's weather forecast was made by chopping the whole atmosphere into about a billion boxes.</p>
<p>Then the computer asked the same question of every box, over and over: what flows in, what flows out? We are going to do exactly that to our duct, with a hundred boxes, live, on this page.</p>
<div data-widget="t12-refine"></div>`,

    intuition: html`
<p>Computational fluid dynamics, CFD, is the control volume of <a data-go="t5">t5</a> used millions of times. Cover the flow with small boxes, called <dfn data-term title="One small box of the mesh; the solver keeps one average value of each quantity per cell.">cells</dfn>. For each cell, demand the three counts: mass, momentum and energy flowing in through its faces must equal what flows out (plus whatever is building up inside). Neighbouring cells share a face, so whatever leaves one enters the next. Nothing can leak between the cracks. That is the <b>finite-volume method</b>, and nearly every engine CFD code uses it.</p>
<p>The only real question is: what is flowing through a face? The computer knows only the average in each cell. Guessing the face value from the cells on either side is the <dfn data-term title="The rule for estimating what crosses a face from the cell averages on either side.">scheme</dfn>, and it is where the craft lies.</p>
<p>Then the computer iterates. It starts from a rough guess and nudges every cell towards balance, thousands of times. The leftover imbalance is the <dfn data-term title="How far the current solution is from balancing every cell. It should fall by many powers of ten.">residual</dfn>. When it has fallen by several powers of ten, the solution is <b>converged</b>.</p>
<div class="like"><p>A weather forecast for a tiny world. Chop the air into boxes and solve each one. And like a photograph, the picture can only be as sharp as its pixels.</p></div>
<p>A CFD answer can be wrong in three different ways, and it is vital to keep them apart:</p>
<ol class="t12-three">
<li><b>Not converged.</b> You stopped iterating too soon.</li>
<li><b>Cells too big.</b> The boxes blur the flow. Halve them and see if the answer moves. Keep going until it does not: that is <b>grid independence</b>.</li>
<li><b>Wrong physics.</b> The equations, the turbulence model (<a data-go="t7">t7</a>) or the conditions at the boundaries do not match reality.</li>
</ol>
<p>Checking the first two is called <b>verification</b>: are we solving the equations right? Checking the third against experiment is <b>validation</b>: are we solving the right equations?</p>
<div data-predict="t12-p1"></div>
<div class="surprise"><p>A perfectly converged, beautifully coloured CFD result can be wrong in kind. On 25 cells our live solver settles, to ten decimal places, on a flow that never exceeds Mach 0.96. The real flow in that nozzle reaches Mach 2.07 and then passes through a shock. Convergence tells you the sums are done. It does not tell you the sums were the right ones.</p>
<p>Two more, which you will trigger yourself below: a time step that is too big makes the solution explode, and a "safer" smaller time step can make a simple scheme <i>blurrier</i>, not sharper.</p></div>`,

    engine: html`
<dl class="engine-facts">
<dt>Every blade in a modern engine was shaped with CFD</dt>
<dd>A routine design calculation of one blade passage uses <span class="num">about 1 to 5 million</span> cells and takes minutes to hours. A whole multi-stage compressor takes tens to hundreds of millions. Research simulations of several components together run to billions (<a data-go="t14">t14</a>).</dd>
<dt>The boundary conditions are the ones on our toy</dt>
<dd>Total pressure, total temperature and flow direction at the inlet; static pressure at the outlet. Choked flow sets its own mass flow, as in <a data-go="t8">t8</a>.</dd>
<dt>Walls</dt>
<dd>Walls need cells fine enough to see the boundary layer: a first cell height of <span class="num">a few micrometres</span> (\(y^+ \approx 1\), <a data-go="t7">t7</a>) on a compressor blade.</dd>
<dt>Rows that move past each other</dt>
<dd>They are joined by a "mixing plane" (average the flow round the ring and pass it on) for steady design work, or by sliding meshes for unsteady work (<a data-tree="m10">m10</a>).</dd>
<dt>Free tools you can run today</dt>
<dd>SU2 and OpenFOAM. Exercise 06 walks through this chapter's nozzle in both.</dd>
</dl>`,

    maths: html`
<div class="step"><p class="before">Any conservation law has the same shape: rate of change of the amount, plus the divergence of its flux, equals sources.</p><div class="eq">\[ \frac{\partial U}{\partial t} + \frac{\partial F(U)}{\partial x} = S \]</div><p class="after">For our nozzle \(U = [\rho A,\ \rho u A,\ E A]\), \(F = [\rho u A,\ (\rho u^2 + p) A,\ u (E + p) A]\) and \(S = [0,\ p\,dA/dx,\ 0]\): mass, momentum, energy (<a data-go="t5">t5</a>).</p></div>
<div class="step"><p class="before">Integrate over cell i, of width \(\Delta x\).</p><div class="eq">\[ \frac{dU_i}{dt} = -\frac{F_{i+1/2} - F_{i-1/2}}{\Delta x} + S_i \]</div><p class="after">The finite-volume method. The flux at face \(i + \tfrac12\) appears with opposite signs in cells i and i+1, so summed over the mesh everything cancels except the boundaries. Conservation is exact, whatever the cell size.</p></div>
<div class="step"><p class="before">The simplest face flux for something carried along at speed \(u > 0\): take the value from the cell upstream.</p><div class="eq">\[ F_{i+1/2} = u\,U_i \]</div><p class="after">"Upwind": information comes from where the flow comes from. It is robust and only first-order accurate: its error behaves like an added diffusion of size \(\tfrac12 u\,\Delta x\,(1 - C)\), which smears sharp features.</p></div>
<div class="step"><p class="before">For gas dynamics, information travels both ways at speeds \(u \pm a\). The Rusanov flux averages left and right and adds just enough upwinding to cover the fastest wave.</p><div class="eq">\[ \begin{gathered} F_{i+1/2} = \tfrac12\left(F_L + F_R\right) - \tfrac12\,\lambda_\text{max}\left(U_R - U_L\right) \\ \lambda_\text{max} = \max(|u| + a) \end{gathered} \]</div><p class="after">This is the scheme in the live solver. Fancier fluxes (Roe, HLLC, AUSM) add less smearing; the idea is the same.</p></div>
<div class="step"><p class="before">An explicit time step must not let information skip a cell.</p><div class="eq">\[ C = \frac{(|u| + a)\,\Delta t}{\Delta x} \le 1 \]</div><p class="after">The Courant-Friedrichs-Lewy (CFL) condition. Break it and errors grow without limit.</p></div>
<div class="step" data-lv="4"><p class="before">Run three meshes, each r times finer than the last, giving results \(f_3\) (coarse), \(f_2\), \(f_1\) (fine). The observed order of accuracy, the extrapolated answer and the grid convergence index are:</p><div class="eq">\[ \begin{gathered} p = \frac{\ln\!\big[(f_3 - f_2)/(f_2 - f_1)\big]}{\ln r} \\ f_\text{exact} \approx f_1 + \frac{f_1 - f_2}{r^p - 1} \\ \text{GCI} = \frac{1.25\,\left|(f_1 - f_2)/f_1\right|}{r^p - 1} \end{gathered} \]</div><p class="after">Richardson extrapolation and Roache's GCI: an error bar for your fine-mesh answer. A CFD number without one is an anecdote.</p></div>
<div class="worked" data-lv="4"><h3>A grid study on this page's solver</h3><p>Mass flow through the nozzle on 100, 200 and 400 cells with the first-order scheme: 0.70003, 0.69257, 0.68870 (non-dimensional, as the widget reports it).</p><details><summary>Show the working</summary><p>\(p = \ln(0.00746/0.00387)/\ln 2 = 0.95\) (first order, as designed). Extrapolated: \(0.68870 - 0.00387/(2^{0.95} - 1) = 0.6845\). GCI \(= 1.25 \times 0.00562/0.928 = 0.76\%\).</p><p class="answer">0.6845 ± 0.76%. Exact: 0.6847</p><p>The fine-mesh answer itself was 0.58% out, safely inside its error bar.</p></details></div>
<div class="worked"><h3>The time step</h3><p>Cells 1 mm long; fastest wave 700 m/s.</p><details><summary>Show the working</summary><p>\(\Delta t \le \Delta x/(|u| + a) = 0.001/700\) s.</p><p class="answer">Under 1.4 µs; 10 ms of flow takes about 7,000 steps</p></details></div>`,

    tryit: html`
<p>First a single pulse on a race track, where you can see what a scheme does to a sharp edge. Then the real thing: the gas-dynamics solver on Anderson's nozzle, live.</p>
<div data-predict="t12-p2"></div>
<div data-widget="t12-advect"></div>
<div data-widget="t12-nozzle"></div>
<div data-widget="t12-gci"></div>`,

    deeper: html`
<div data-lv="4"><p><b>Godunov's theorem.</b> No linear scheme better than first order can avoid wiggles at a discontinuity. Hence nonlinear limiters, and the whole zoo of high-resolution schemes. You met one: the <code>Limited</code> scheme in the pulse widget.</p>
<p><b>How real solvers march.</b> Practical solvers march implicitly, with multigrid and preconditioning, so that convergence does not crawl at low Mach number; pressure-based methods (SIMPLE and its relatives) come from the incompressible world and meet density-based ones in the middle.</p>
<p><b>Turbomachinery's own approximations.</b> Mixing planes, harmonic-balance methods for unsteadiness, and the adjoint method for getting the sensitivity of efficiency to every surface point in one extra solve.</p>
<p><b>Humility.</b> Read Denton's "Some limitations of turbomachinery CFD" before believing any contour plot, including your own.</p></div>
<ul class="refs">
<li>J. D. Anderson, <i>Computational Fluid Dynamics: The Basics with Applications</i>, McGraw-Hill, 1995, ch. 7. <span>This very nozzle, worked by hand. The live solver reproduces his case.</span></li>
<li>J. H. Ferziger, M. Perić and R. L. Street, <i>Computational Methods for Fluid Dynamics</i>, 4th ed., Springer, 2020. <span>The standard text on finite volumes, meshes and solvers.</span></li>
<li>R. J. LeVeque, <i>Finite Volume Methods for Hyperbolic Problems</i>, Cambridge University Press, 2002. <span>Upwinding, limiters and Godunov's theorem, beautifully.</span></li>
<li>E. F. Toro, <i>Riemann Solvers and Numerical Methods for Fluid Dynamics</i>, 3rd ed., Springer, 2009. <span>Every flux function you will meet, derived.</span></li>
<li>P. J. Roache, "Perspective: a method for uniform reporting of grid refinement studies", <i>ASME J. Fluids Engineering</i> 116 (1994) 405-413. <span>Where the GCI comes from.</span></li>
<li>I. B. Celik et al., "Procedure for estimation and reporting of uncertainty due to discretization in CFD applications", <i>ASME J. Fluids Engineering</i> 130 (2008) 078001. <span>The journal's required recipe for error bars.</span></li>
<li>W. L. Oberkampf and C. J. Roy, <i>Verification and Validation in Scientific Computing</i>, Cambridge University Press, 2010. <span>The full discipline of trusting a simulation.</span></li>
<li>T. D. Economon et al., "SU2: an open-source suite for multiphysics simulation and design", <i>AIAA Journal</i> 54 (2016) 828-846. <span>The code used in exercise 06.</span></li>
<li>J. D. Denton, "Some limitations of turbomachinery CFD", ASME Turbo Expo, paper GT2010-22540, 2010. <span>A master's list of where CFD fools us.</span></li>
</ul>`
  },
  predicts: {
    't12-p1': {
      prompt: 'We solve our nozzle on just 25 cells and iterate until the residual has fallen by ten powers of ten: perfectly converged. The answer will be:',
      options: [
        { t: 'Right, just a bit blurry', common: true, why: 'That is what everyone hopes.' },
        { t: 'Wrong in kind', ok: true, why: 'The true flow reaches Mach 2 and has a shock. The 25-cell answer never even goes supersonic. Run it below and see.' },
        { t: 'It will not converge on so few cells', why: 'It converges beautifully. That is the trap.' }
      ],
      gate: 't12-nozzle'
    },
    't12-p2': {
      prompt: 'With Upwind at CFL 0.8 the pulse is smeared. To be safer you halve the time step (CFL 0.4). The pulse after one lap will be:',
      options: [
        { t: 'Sharper', common: true, why: 'Smaller steps usually mean more accuracy. Not for this scheme.' },
        { t: 'The same', why: 'The smearing depends on the CFL number.' },
        { t: 'More smeared', ok: true, why: 'The scheme\'s built-in smearing is proportional to (1 − CFL). At CFL exactly 1, upwind carries the pulse perfectly.' }
      ]
    }
  },
  widgets: {
    't12-refine': {
      title: 'Refine the mesh', lv: 1,
      mount(el, ctx) {
        let N = 8, stop = null; const ex = exactNozzle(0.6784, 400); C.root(el);
        const cv = C.canvas(el, { ctx, h: w => w < 420 ? 176 : 190, label: 'The nozzle drawn as boxes, each one flat colour', draw(g, w, h, th) {
          C.night(g, 0, 0, w, h); const xc = [], M = [];
          for (let i = 0; i < N; i++) { const a = i * 3 / N, b = (i + 1) * 3 / N; xc.push((a + b) / 2); let s = 0, c = 0; ex.xs.forEach((x, j) => { if (x >= a && x < b + 1e-9) { s += ex.M[j]; c++; } }); M.push(c ? s / c : 0); }
          C.drawNozzle(g, { x: 0, y: 26, w, h: h - 26 }, { area: AND, x0: 0, x1: 3, xt: 1.5, maxA: 5.95, cells: { xc, M }, cellLines: N <= 60, streaks: false });
          C.text(g, Math.round(N) + ' boxes, one number each', 14, 16, { th, mono: true, color: C.NINK, weight: 600 });
          if (w > 420) C.text(g, 'colour: temperature', w - 14, 16, { th, color: C.NINK2, align: 'right' });
        } });
        const row = C.el('div', { class: 'ui-row' }); el.appendChild(row);
        const go = () => { if (stop) { stop(); stop = null; } N = 8; set();
          if (ctx.reducedMotion) { N = 200; set(); return; }
          stop = ctx.anim((dt, t) => { N = Math.min(200, 8 * Math.pow(25, Math.min(1, t / 4))); set(); if (N >= 200) { stop && stop(); stop = null; return false; } }); };
        const set = () => { cv.redraw(); try { const s = ctx.stage && ctx.stage.get(); if (s && s.scene === 'duct') ctx.stage.set({ cells: Math.round(N) }); } catch (e) { /* optional */ } };
        C.ui.button(row, { label: 'Refine', kind: 'primary', onClick: go });
        C.ui.button(row, { label: 'Back to 8', kind: 'outline', onClick: () => { if (stop) { stop(); stop = null; } N = 8; set(); } });
        return { unmount() { if (stop) stop(); cv.destroy(); } };
      }
    },
    't12-advect': {
      title: 'Carry a pulse round the track', lv: 2,
      notice: [
        'Upwind smears; central blows up at any CFL (it takes information from downstream, where there is none).',
        'Lax-Wendroff keeps the pulse sharp but rings; the limiter keeps it sharp without ringing.',
        'Anything above CFL 1 blows up.'
      ],
      mount(el, ctx) {
        let scheme = 'upwind', N = 100, cfl = 0.8, shape = 'square', u, steps = 0, blown = false, stop = null;
        const S = C.scaffold(el, 'stack');
        const f0 = x => { x = ((x % 1) + 1) % 1; return shape === 'square' ? (x > 0.2 && x < 0.4 ? 1 : 0) : Math.exp(-Math.pow((x - 0.3) / 0.06, 2)); };
        const reset = () => { u = new Float64Array(N); for (let i = 0; i < N; i++) u[i] = shape === 'square' ? (() => { let s = 0; for (let k = 0; k < 8; k++) s += f0((i + (k + 0.5) / 8) / N); return s / 8; })() : f0((i + 0.5) / N); steps = 0; blown = false; };
        const lapSteps = () => Math.round(N / cfl);
        reset();
        const step = () => { const n = N, C2 = cfl, v = new Float64Array(n), at = i => u[(i + n) % n];
          for (let i = 0; i < n; i++) {
            if (scheme === 'upwind') v[i] = at(i) - C2 * (at(i) - at(i - 1));
            else if (scheme === 'central') v[i] = at(i) - C2 / 2 * (at(i + 1) - at(i - 1));
            else if (scheme === 'lw') v[i] = at(i) - C2 / 2 * (at(i + 1) - at(i - 1)) + C2 * C2 / 2 * (at(i + 1) - 2 * at(i) + at(i - 1));
            else { const face = j => { const d = at(j + 1) - at(j), r = Math.abs(d) < 1e-12 ? 0 : (at(j) - at(j - 1)) / d, phi = Math.max(0, Math.min(1, r)); return at(j) + 0.5 * (1 - C2) * phi * d; };
              v[i] = at(i) - C2 * (face(i) - face(i - 1)); } }
          u = v; steps++; if (u.some(x => !isFinite(x) || Math.abs(x) > 10)) blown = true; };
        const cv = C.canvas(S.vis, { ctx, h: w => w < 420 ? 250 : 270, label: 'A pulse carried round a periodic track: exact as a thin line, computed as steps', draw(g, w, h, th) {
          const m = C.chart(g, { x: 0, y: 4, w, h: h - 4 }, { x: { min: 0, max: 1, label: 'Position on the track (it wraps round)' }, y: { min: -0.5, max: 1.5, ticks: [-0.5, 0, 0.5, 1, 1.5] } }, th);
          const tt = steps * cfl / N;
          C.series(g, m, x => f0(x - tt), { color: th.ink2, width: 1.5, n: 600 });
          const xs = Array.from({ length: N }, (_, i) => (i + 0.5) / N), ys = Array.from(u, v => Math.max(-0.6, Math.min(1.6, v)));
          C.steps(g, m, xs, ys, 1 / N, { color: blown ? th.warn : '#ff4f00', width: 2.5 });
          C.text(g, 'exact', m.R - 6, m.T + 14, { th, align: 'right', color: th.ink2 }); C.text(g, 'computed', m.R - 6, m.T + 34, { th, align: 'right', color: blown ? th.warn : C.accentText(th), weight: 600 });
        } });
        const grid = C.el('div', { class: 'w-controls t6-cols' }); S.ctl.appendChild(grid);
        C.ui.seg(S.ctl, { label: 'Scheme', options: [['upwind', 'Upwind'], ['central', 'Central'], ['lw', 'Lax-Wendroff'], ['limited', 'Limited']], value: scheme, onChange: v => { scheme = v; halt(); reset(); upd(); } });
        C.ui.slider(grid, { label: 'Cells', min: 20, max: 400, step: 10, value: N, fmt: v => String(Math.round(v)), onInput: v => { N = Math.round(v); halt(); reset(); upd(); } });
        C.ui.slider(grid, { label: 'CFL', min: 0.1, max: 1.5, step: 0.05, value: cfl, marks: [{ v: 1, label: '1' }], fmt: v => v.toFixed(2), onInput: v => { cfl = v; halt(); reset(); upd(); } });
        C.ui.seg(grid, { label: 'Shape', options: [['square', 'Square'], ['bump', 'Smooth bump']], value: shape, onChange: v => { shape = v; halt(); reset(); upd(); } });
        const row = C.el('div', { class: 'ui-row' }); S.ctl.appendChild(row);
        C.ui.button(row, { label: 'Run one lap', kind: 'primary', onClick: () => { halt(); reset(); runLap(); } });
        C.ui.button(row, { label: 'Step', kind: 'outline', onClick: () => { halt(); if (!blown) step(); upd(); } });
        C.ui.button(row, { label: 'Reset', kind: 'outline', onClick: () => { halt(); reset(); upd(); } });
        const tag = C.ui.tag(S.ctl);
        const R = C.readouts(S.ctl, [{ key: 'lap', label: 'Laps', unit: '' }, { key: 'pk', label: 'Peak value', unit: '' }, { key: 'err', label: 'Error', unit: '' }]);
        function halt() { if (stop) { stop(); stop = null; } }
        function runLap() { const target = lapSteps();
          if (ctx.reducedMotion) { while (steps < target && !blown) step(); upd(); return; }
          const per = Math.max(1, Math.ceil(target / 150));
          stop = ctx.anim(() => { for (let k = 0; k < per && steps < target && !blown; k++) step(); upd(); if (steps >= target || blown) { halt(); return false; } }); }
        function upd() {
          const tt = steps * cfl / N; let pk = -1e9, mn = 1e9, err = 0; for (let i = 0; i < N; i++) { pk = Math.max(pk, u[i]); mn = Math.min(mn, u[i]); err += Math.abs(u[i] - f0((i + 0.5) / N - tt)); }
          R.lap.set(tt.toFixed(2)); R.pk.set(blown ? '> 10' : pk.toFixed(3), blown ? 'warn' : null); R.err.set(blown ? '–' : (err / N).toFixed(4));
          tag.set(blown ? 'Blown up' + (scheme === 'central' ? ': central differencing takes news from downstream' : cfl > 1 ? ': CFL above 1, information skips a cell each step' : '') : (mn < -0.02 || pk > 1.02) ? 'Wiggles: the scheme overshoots at sharp edges' : 'Stable', blown ? 'warn' : (mn < -0.02 || pk > 1.02) ? null : 'good');
          cv.redraw();
        }
        reset(); upd();
        return { unmount() { halt(); cv.destroy(); } };
      }
    },
    't12-nozzle': {
      title: 'A live CFD solver', lv: 3,
      notice: [
        'The residual falls in a straight line on the log plot once the shock has settled.',
        'Coarse meshes smear the shock over several cells and clip the peak.',
        'The second-order scheme on 100 cells beats the first-order scheme on 200.',
        'Mass flow converges from above.'
      ],
      mount(el, ctx) {
        let N = 50, pb = 0.6784, cfl = 0.8, order = 1, solver, hist = [], running = false, stop = null, status = 'Iterating', divergedAt = null;
        const S = C.scaffold(el, 'stack'); let ex = exactNozzle(pb);
        const build = () => { const c = order === 2 ? Math.min(cfl, 0.5) : cfl; solver = TF.q1d({ N: order === 2 ? Math.min(N, 100) : N, pb, cfl: c, order }); hist = []; status = 'Iterating'; divergedAt = null; ex = exactNozzle(pb); };
        const pic = C.canvas(S.vis, { ctx, h: w => w < 420 ? 166 : 186, label: 'The nozzle as cells, each coloured by its temperature', draw(g, w, h, th) {
          C.night(g, 0, 0, w, h); const M = solver.alive ? solver.mach() : solver.xc.map(() => 0);
          C.drawNozzle(g, { x: 0, y: 26, w, h: h - 26 }, { area: AND, x0: 0, x1: 3, xt: 1.5, maxA: 5.95, cells: { xc: solver.xc, M }, cellLines: solver.xc.length <= 100, streaks: false });
          if (status === 'Diverged') { g.fillStyle = 'rgba(255,79,0,0.35)'; C.rrect(g, 0, 0, w, h, 12); g.fill(); C.text(g, 'Diverged', w / 2, h / 2, { th, align: 'center', color: '#fff1d6', weight: 600, size: 18 }); }
          C.text(g, solver.xc.length + ' cells · iteration ' + C.comma(solver.iter), 14, 16, { th, mono: true, color: C.NINK });
        } });
        const mp = C.canvas(S.vis, { ctx, h: w => w < 420 ? 230 : 240, label: 'Mach number along the nozzle: solver as steps, exact as a line', draw(g, w, h, th) {
          const m = C.chart(g, { x: 0, y: 4, w, h: h - 4 }, { x: { min: 0, max: 3, label: 'x along the nozzle (throat at 1.5)' }, y: { min: 0, max: 2.4, label: 'Mach number', ticks: [0, 0.5, 1, 1.5, 2] } }, th);
          C.hline(g, m, 1, { color: th.ink3, width: 1 });
          C.series(g, m, ex.xs.map((x, i) => [x, ex.M[i]]), { color: th.ink, width: 1.5 });
          if (solver.alive) C.steps(g, m, solver.xc, solver.mach(), 3 / solver.xc.length, { color: '#ff4f00', width: 2.5 });
          C.text(g, 'exact', m.R - 6, m.T + 14, { th, align: 'right', color: th.ink2 }); C.text(g, 'solver', m.R - 6, m.T + 34, { th, align: 'right', color: C.accentText(th), weight: 600 });
        } });
        const rp = C.canvas(S.vis, { ctx, h: 170, label: 'Residual against iteration on a log scale', draw(g, w, h, th) {
          const it = Math.max(500, hist.length ? hist[hist.length - 1][0] * 1.1 : 500);
          const m = C.chart(g, { x: 0, y: 4, w, h: h - 4 }, { x: { min: 0, max: it, label: 'Iteration', fmt: v => C.comma(v) }, y: { min: 1e-10, max: 10, log: true, label: 'Residual (relative)', ticks: [1e-10, 1e-8, 1e-6, 1e-4, 1e-2, 1] } }, th);
          C.hline(g, m, 1e-6, { color: th.good, width: 1 }); C.text(g, 'converged', m.R - 4, m.Y(1e-6) - 10, { th, align: 'right', color: th.good });
          C.series(g, m, hist, { color: status === 'Diverged' ? th.warn : th.ink, width: 2 });
        } });
        const grid = C.el('div', { class: 'w-controls t6-cols' }); S.ctl.appendChild(grid);
        const segN = C.ui.seg(grid, { label: 'Cells', options: [['25', '25'], ['50', '50'], ['100', '100'], ['200', '200']], value: '50', onChange: v => { N = +v; if (order === 2 && N > 100) note('Second order is clamped to 100 cells: beyond that this simple explicit scheme is not guaranteed to converge.'); restart(); } });
        C.ui.seg(grid, { label: 'Scheme', options: [['1', 'First order'], ['2', 'Second order']], value: '1', onChange: v => { order = +v; if (order === 2) note('Second order clamps CFL to 0.5 and cells to 100: the two-stage MUSCL scheme here is only guaranteed stable within those limits.'); else note(''); restart(); } });
        C.ui.slider(grid, { label: 'Back pressure', min: 0.3, max: 0.95, step: 0.0001, value: pb, fmt: v => v.toFixed(4) + ' p₀', onInput: v => { pb = v; restart(); } });
        C.ui.slider(grid, { label: 'CFL', min: 0.2, max: 1.4, step: 0.05, value: cfl, marks: [{ v: 1, label: '1' }], fmt: v => v.toFixed(2), onInput: v => { cfl = v; restart(); } });
        const row = C.el('div', { class: 'ui-row' }); S.ctl.appendChild(row);
        const runB = C.ui.button(row, { label: ctx.reducedMotion ? 'Run 200 iterations' : 'Run', kind: 'primary', onClick: () => { if (ctx.reducedMotion) { iterate(200); upd(); } else if (running) pause(); else run(); } });
        C.ui.button(row, { label: 'Step', kind: 'outline', onClick: () => { pause(); iterate(1); upd(); } });
        C.ui.button(row, { label: 'Reset', kind: 'outline', onClick: () => { pause(); build(); upd(); } });
        const noteEl = C.el('p', { class: 't8-small', 'aria-live': 'polite' }); S.ctl.appendChild(noteEl);
        const note = t => { noteEl.textContent = t; };
        const tag = C.ui.tag(S.ctl);
        const R = C.readouts(S.ctl, [{ key: 'pk', label: 'Peak Mach, solver / exact', unit: '' }, { key: 'sh', label: 'Shock x, solver / exact', unit: '' }, { key: 'md', label: 'Mass flow, solver / exact', unit: '' }, { key: 'it', label: 'Iterations', unit: '' }, { key: 'res', label: 'Residual', unit: '' }]);
        const tbl = C.el('div', { class: 'tscroll' }); S.ctl.appendChild(tbl);
        const send = C.el('button', { type: 'button', class: 'lnk', onClick: () => { const r = bus.rows.filter(x => x.order === 1).sort((a, b) => a.N - b.N); if (bus.gci && r.length >= 3) bus.gci(r.slice(-3).map(x => x.md)); else note('Run three first-order meshes to convergence (for example 50, 100 and 200 cells) first.'); } }, 'Send the last three first-order runs to the error-bar calculator');
        S.ctl.appendChild(send);
        function iterate(n) { for (let k = 0; k < n; k++) { if (!solver.alive || solver.residual < 1e-8 && solver.iter > 10) break; const ok = solver.step(); if (!ok || !solver.alive) { status = 'Diverged'; divergedAt = solver.iter; break; }
          if (solver.iter % 5 === 1 || solver.iter < 20) hist.push([solver.iter, Math.max(1e-12, solver.residual)]); }
          if (status !== 'Diverged' && solver.residual < 1e-6 && solver.iter > 10) { if (status !== 'Converged') { status = 'Converged'; record(); } } }
        function record() { const M = solver.mach(), row = { N: solver.xc.length, order, pk: Math.max(...M), sh: findShock(solver.xc, M), md: solver.mdot()[0] };
          bus.rows = bus.rows.filter(r => !(r.N === row.N && r.order === row.order && Math.abs(r.pb - pb) < 1e-9)); row.pb = pb; bus.rows.push(row); table(); }
        function table() { if (!bus.rows.length) { tbl.innerHTML = ''; return; }
          tbl.innerHTML = '<table class="t12-tbl"><caption>Grid study: one row per converged run</caption><thead><tr><th>Cells</th><th>Scheme</th><th>Peak Mach</th><th>Shock x</th><th>Mass flow</th></tr></thead><tbody>' +
            bus.rows.map(r => '<tr><td>' + r.N + '</td><td>' + (r.order === 1 ? 'first' : 'second') + '</td><td>' + r.pk.toFixed(3) + '</td><td>' + (r.sh === null ? 'none' : r.sh.toFixed(2)) + '</td><td>' + r.md.toFixed(5) + '</td></tr>').join('') + '</tbody></table>'; }
        function run() { if (!solver.alive || status === 'Converged' && solver.residual < 1e-8) return; running = true; runB.querySelector('span').textContent = 'Pause';
          stop = ctx.anim(() => { iterate(40); upd(); if (!solver.alive || solver.residual < 1e-8 && solver.iter > 10) { pause(); return false; } }); }
        function pause() { running = false; if (stop) { stop(); stop = null; } runB.querySelector('span').textContent = ctx.reducedMotion ? 'Run 200 iterations' : 'Run'; }
        function restart() { const was = running; pause(); build(); upd(); if (was) run(); }
        function upd() {
          const alive = solver.alive, M = alive ? solver.mach() : null, sh = alive ? findShock(solver.xc, M) : null;
          R.pk.set((alive ? Math.max(...M).toFixed(2) : '–') + ' / ' + ex.peak.toFixed(2)); R.sh.set((sh === null ? 'none' : sh.toFixed(2)) + ' / ' + (ex.shock === null ? 'none' : ex.shock.toFixed(2)));
          R.md.set((alive && solver.mdot().length ? solver.mdot()[0].toFixed(4) : '–') + ' / ' + (ex.st.regime === 'subsonic' ? (ex.st.mdot * MDOT_EXACT).toFixed(4) : MDOT_EXACT.toFixed(4)));
          R.it.set(C.comma(solver.iter)); R.res.set(alive ? (solver.residual >= 0.95 ? '1' : C.sci(solver.residual, 1)) : '–');
          if (status === 'Diverged') { tag.set('Diverged', 'warn'); note('Diverged at iteration ' + divergedAt + '. At CFL ' + cfl.toFixed(2) + ' information jumps more than one cell per step. Lower the CFL and reset.'); }
          else tag.set(status === 'Converged' ? 'Converged: the sums are done. Whether they are the right sums is the mesh\'s question.' : 'Iterating', status === 'Converged' ? 'good' : null);
          pic.redraw(); mp.redraw(); rp.redraw();
        }
        build(); table(); upd();
        return { unmount() { pause(); pic.destroy(); mp.destroy(); rp.destroy(); } };
      }
    },
    't12-gci': {
      title: 'Put an error bar on it', lv: 4,
      mount(el, ctx) {
        let f = [0.70003, 0.69257, 0.68870], r = 2; const S = C.scaffold(el, 'split');
        const calc = () => { const [f3, f2, f1] = f, e32 = f3 - f2, e21 = f2 - f1, mono = e32 * e21 > 0 && Math.abs(e21) < Math.abs(e32);
          const p = Math.log(e32 / e21) / Math.log(r), ext = f1 + (f1 - f2) / (pow(r, p) - 1), gci = 1.25 * Math.abs((f1 - f2) / f1) / (pow(r, p) - 1) * 100; return { mono, p, ext, gci }; };
        const cv = C.canvas(S.vis, { ctx, h: 260, label: 'The three results against cell size to the power p, extended to zero cell size', draw(g, w, h, th) {
          const c = calc(); if (!c.mono || !isFinite(c.p)) { C.text(g, 'No steady approach to a limit', w / 2, h / 2, { th, align: 'center', color: th.warn, weight: 600 }); return; }
          const hx = [pow(r, 2 * c.p), pow(r, c.p), 1], all = f.concat([c.ext]), lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * 0.15 || 0.001;
          const m = C.chart(g, { x: 0, y: 4, w, h: h - 4 }, { x: { min: 0, max: hx[0] * 1.08, label: '(cell size)^p, finest = 1', fmt: v => v.toFixed(1) }, y: { min: lo - pad, max: hi + pad, label: 'Result', fmt: v => v.toFixed(4) }, pad: { l: 72 } }, th);
          C.series(g, m, [[0, c.ext], [hx[0], f[0]]], { color: th.ink3, width: 1.5, dash: [5, 4] });
          ['coarse', 'medium', 'fine'].forEach((lab, i) => { C.dot(g, m.X(hx[i]), m.Y(f[i]), 5.5, th.ink); C.text(g, lab, m.X(hx[i]) + (i === 0 ? -10 : 8), m.Y(f[i]) + (i === 0 ? 4 : -12), { th, color: th.ink2, align: i === 0 ? 'right' : 'left' }); });
          C.dot(g, m.X(0), m.Y(c.ext), 6, '#ff4f00', th.surface); C.text(g, 'zero cell size: ' + c.ext.toFixed(4), m.X(0) + 12, m.Y(c.ext) + 14, { th, color: C.accentText(th), weight: 600 });
        } });
        const ins = ['Coarse', 'Medium', 'Fine'].map((lab, i) => { const inp = C.el('input', { type: 'text', inputmode: 'decimal', class: 't12-in', value: String(f[i]), 'aria-label': lab + ' mesh result' });
          inp.addEventListener('input', () => { const v = parseFloat(inp.value.replace(',', '.')); if (isFinite(v)) { f[i] = v; upd(); } }); S.ctl.appendChild(C.el('label', { class: 't12-lab' }, C.el('span', {}, lab + ' mesh'), inp)); return inp; });
        const rin = C.el('input', { type: 'text', inputmode: 'decimal', class: 't12-in', value: '2', 'aria-label': 'Refinement ratio' }); rin.addEventListener('input', () => { const v = parseFloat(rin.value.replace(',', '.')); if (v > 1) { r = v; upd(); } });
        S.ctl.appendChild(C.el('label', { class: 't12-lab' }, C.el('span', {}, 'Refinement ratio r'), rin));
        const R = C.readouts(S.ctl, [{ key: 'p', label: 'Observed order p', unit: '' }, { key: 'e', label: 'Extrapolated', unit: '' }, { key: 'g', label: 'GCI (error bar)', unit: '%', big: true }]);
        const warn = C.el('p', { class: 't8-small', 'aria-live': 'polite' }); S.ctl.appendChild(warn);
        function upd() { const c = calc(); if (!c.mono || !isFinite(c.p)) { R.p.set('–', 'warn'); R.e.set('–'); R.g.set('–'); warn.textContent = 'These results do not approach a limit steadily; Richardson extrapolation does not apply.'; }
          else { R.p.set(c.p.toFixed(3)); R.e.set(c.ext.toFixed(4)); R.g.set(c.gci.toFixed(2)); warn.textContent = 'Fine-mesh answer: ' + f[2].toFixed(4) + ' ± ' + c.gci.toFixed(2) + '%.'; } cv.redraw(); }
        bus.gci = vals => { f = vals.slice(); ins.forEach((inp, i) => { inp.value = String(+f[i].toFixed(6)); }); r = 2; rin.value = '2'; upd(); el.scrollIntoView && el.scrollIntoView({ block: 'nearest', behavior: ctx.reducedMotion ? 'auto' : 'smooth' }); };
        upd();
        return { unmount() { bus.gci = null; cv.destroy(); } };
      }
    }
  },
  quiz: [
    { q: 'In the finite-volume method, the flow region is divided into:', lv: 1, options: [
      { t: 'Points where the equations are sampled', why: 'That describes finite differences.' },
      { t: 'Small cells, each of which must balance what flows in and out', ok: true, why: 'The control volume of t5, many times over.' },
      { t: 'Streamlines', why: 'Streamlines are a result, not the mesh.' }] },
    { q: 'The residual of a simulation has dropped by eight powers of ten. This shows that:', lv: 3, options: [
      { t: 'The answer matches reality', why: 'It says nothing about reality.' },
      { t: 'The mesh is fine enough', why: 'It says nothing about the mesh either.' },
      { t: 'The discrete equations on this mesh have been solved accurately', ok: true, why: 'Only iteration error has been dealt with. Mesh error and physics error remain.' }] },
    { q: 'Cells are 2 mm long and the fastest wave travels at 500 m/s. What is the largest explicit time step allowed by CFL = 1, in microseconds?', lv: 3, numeric: { answer: 4, tol: 0.08, unit: 'µs' }, why: '0.002 m / 500 m/s = 4 × 10⁻⁶ s.' },
    { q: 'You halve the cell size with a first-order scheme. The discretisation error should roughly:', lv: 3, options: [
      { t: 'Stay the same', why: 'Then refinement would be pointless.' },
      { t: 'Halve', ok: true, why: 'First order: error proportional to cell size.' },
      { t: 'Fall to a quarter', why: 'That is second order.' }] },
    { q: 'Three meshes, each twice as fine, give 0.7000, 0.6926 and 0.6887. What is the observed order of accuracy?', lv: 4, numeric: { answer: 0.92, tol: 0.05, unit: '' }, why: 'ln(0.0074 / 0.0039) / ln 2 = 0.92.' }
  ],
  selfTest() {
    const solve = (N, order, cfl) => { const q = TF.q1d({ N, order, cfl, pb: 0.6784 }); let i = 0; while (i < 20000 && q.step()) { i++; if (q.residual < 1e-8) break; } return q; };
    const a = solve(100, 1, 0.8);
    return [
      { name: 't12: mdot 100 cells', got: a.mdot()[0], want: 0.70003, tol: 2e-3 },
      { name: 't12: peak M 100 cells', got: Math.max(...a.mach()), want: 1.555, tol: 2e-3 },
      { name: 't12: exact choked mdot', got: MDOT_EXACT, want: 0.6847, tol: 5e-4 },
      { name: 't12: exact shock x', got: exactNozzle(0.6784).shock, want: 2.10, tol: 5e-3 },
      { name: 't12: exact peak Mach', got: exactNozzle(0.6784).peak, want: 2.07, tol: 5e-3 }
    ];
  }
});
function pow(a, b) { return Math.pow(a, b); }
