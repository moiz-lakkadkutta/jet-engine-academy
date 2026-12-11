/* t6 · Viscous flow & boundary layers (Builder C) */
const html = TF.html || String.raw;
const C = TF.C;

const FLUIDS = { air: { nu: 1.46e-5, rho: 1.225, name: 'air' }, water: { nu: 1.0e-6, rho: 1000, name: 'water' } };
/* one boundary layer, from TF.bl.march (the same model the stage uses) */
function layer(U, L, k, trip, fluid, n = 400) {
  const xs = [], Ue = []; for (let i = 0; i < n; i++) { const x = L * i / (n - 1); xs.push(x); Ue.push(U * (1 - k * x / L)); }
  const r = TF.bl.march(xs, Ue, FLUIDS[fluid].nu, { trip });
  return Object.assign(r, { xs, Ue, U, L, k, fluid });
}

TF.registerConcept({
  id: 't6', chapter: 2, level: 3,
  title: 'Viscous flow & boundary layers',
  short: 'Boundary layers',
  oneLine: 'Friction near walls, laminar and turbulent layers, separation and adverse pressure gradients.',
  analogy: 'Honey on a spoon: the layer touching the metal barely moves.',
  everyday: { felt: 'Dust that stays on a spinning fan blade; honey on a spoon', know: 'Fluid touching a surface is stuck to it' },
  minutes: 50, prereqs: ['t5', 'f4'], uses: ['t7', 'm7', 'h2'],
  exercise: [{ file: '08-boundary-layer-thwaites.ipynb', title: 'Blasius, Thwaites, and where separation starts', minutes: 60 }],
  stage: {
    scene: 'plate', pose: 'wall',
    params: { U: 20, L: 1, dpdx: 0, trip: 'auto', yScale: 40, overlay: 'profiles' },
    controls: [
      { key: 'U', label: 'Air speed', min: 1, max: 100, step: 1, value: 20, fmt: v => Math.round(v) + ' m/s' },
      { key: 'dpdx', label: 'Open the roof', min: -1, max: 1, step: 0.02, value: 0, fmt: v => v < -0.02 ? 'speeding up' : v > 0.02 ? 'slowing down' : 'steady' },
      { key: 'trip', type: 'segmented', label: 'Start', options: [['auto', 'Smooth start'], ['turbulent', 'Tripped']] }
    ],
    probeAt: 0.5
  },
  beats: {
    hook: { pose: 'downPipe' },
    engine: { scene: 'engine', pose: 'engine', params: { focus: 'lpt' } },
    maths: { pose: 'wall', params: { U: 30, L: 0.1, dpdx: 0, trip: 'auto' } },
    tryit: { pose: 'wall', params: { U: 20, L: 1, dpdx: 0.6, trip: 'auto' } },
    deeper: { pose: 'calm', speed: 0.5 }, quiz: { pose: 'calm', speed: 0.5 }
  },
  sections: {
    hook: html`
<p class="hookline">Leave a desk fan running for a month and its blades grow a fur of dust.</p>
<p>The dust sits on the very surfaces that are sweeping through the air at tens of kilometres an hour. Why is it not blown off? Because the air actually touching a surface is not moving over it at all.</p>`,

    intuition: html`
<p>Every fluid sticks to every solid surface. Right at the wall the flow speed is zero. A little way out it is at full speed. The thin zone in between, where the speed climbs from nothing to everything, is the <dfn data-term title="The thin layer next to a surface where the flow speed rises from zero to the full outer speed.">boundary layer</dfn>. On a fan blade it is about as thick as a few sheets of paper. Nearly all of the friction, and most of the loss in an engine, is born inside it.</p>
<div class="like"><p>Honey on a spoon. The layer touching the metal barely moves; each layer above slides a little faster over the one below.</p></div>
<p>How the layer behaves depends on one number, the <dfn data-term title="Momentum over stickiness: speed times length divided by kinematic viscosity.">Reynolds number</dfn>: how much momentum the flow has compared with how sticky the fluid is. When it is low the layer is <b>laminar</b>: smooth sheets sliding over each other, low friction, but fragile. When it is high the layer goes <b>turbulent</b>: it churns, and the churning carries fast air down towards the wall. That means several times more friction, but also a layer with far more fight in it.</p>
<p>Why does fight matter? Because the air in a boundary layer is slow and tired. Ask it to flow into rising pressure, as in a diffuser or over the back half of a wing, and it is like asking a cyclist with no run-up to climb a hill. It slows, stops, and then flows backwards. The main flow lifts off the wall. That is <dfn data-term title="The point where the slow air near a wall stops and reverses, and the main flow lifts away.">separation</dfn>, and it is the thing compressor designers fear most.</p>
<div data-predict="t6-p1"></div>
<div class="surprise"><p>More friction can mean less drag. Dimples make a golf ball's boundary layer turbulent. A turbulent layer rubs harder, but it clings on much further round the back of the ball before it separates, so the wake behind is narrower and the total drag is roughly halved. Engine designers use the same trick: where a layer is about to separate, they would rather it were turbulent.</p></div>
<div class="keyidea"><p>Pressure falling along a wall (nozzles, turbines) is forgiving. Pressure rising along a wall (diffusers, compressors, inlets) is where boundary layers separate.</p></div>
<div data-widget="t6-re"></div>`,

    engine: html`
<dl class="engine-facts">
<dt>Fan blade at cruise</dt>
<dd>Chord <span class="num">about 0.3 m</span>, relative speed <span class="num">about 350 m/s</span>, thin cold air: Reynolds number <span class="num">about 2.7 million</span>. Turbulent over most of the blade.</dd>
<dt>Low-pressure turbine at cruise</dt>
<dd>Reynolds number only <span class="num">about 100,000</span>. The layer on the back of each blade is laminar and separates into a bubble. What saves it is the row in front: each passing wake trips the layer for a moment. Modern "high-lift" turbine blades are designed around that rhythm.</dd>
<dt>Rear of the compressor</dt>
<dd>Blades only <span class="num">about 20 to 30 mm</span> tall, with boundary layers on hub and casing and a tip gap of a few tenths of a millimetre. The slow layers take up real room, "blockage", and the core flow has to squeeze through what is left.</dd>
<dt>Where the loss goes</dt>
<dd>As a rule of thumb from Denton, blade-surface boundary layers, end-wall flows and tip leakage each account for <span class="num">roughly a third</span> of the loss in a typical stage.</dd>
<dt>Inlets and diffusers</dt>
<dd>Inlets in a crosswind and diffusers that open too fast separate, and the fan or combustor behind them suffers (<a data-tree="i3">i3</a>).</dd>
</dl>`,

    maths: html`
<div class="step"><p class="before">Friction in a fluid: the shear stress is proportional to how fast the speed changes with height.</p><div class="eq">\[ \tau = \mu \frac{du}{dy} \]</div><p class="after">\(\mu\) is viscosity: \(1.79 \times 10^{-5}\) Pa·s for air at 15 °C. Unlike a liquid's, a gas's viscosity rises with temperature.</p></div>
<div class="step"><p class="before">The one number that sets the character of the flow.</p><div class="eq">\[ Re_x = \frac{\rho U x}{\mu} = \frac{U x}{\nu} \]</div><p class="after">Momentum over stickiness, at distance x from the leading edge. For sea-level air \(\nu = 1.46 \times 10^{-5}\) m²/s.</p></div>
<div class="step"><p class="before">A laminar layer on a flat plate, solved exactly by Blasius in 1908.</p><div class="eq">\[ \begin{gathered} \delta \approx \frac{5.0\,x}{\sqrt{Re_x}} \\ c_f = \frac{\tau_w}{\tfrac12 \rho U^2} = \frac{0.664}{\sqrt{Re_x}} \end{gathered} \]</div><p class="after">Thickness grows like the square root of distance. Go four times as far and it is twice as thick.</p></div>
<div class="step"><p class="before">A turbulent layer, from measurements (the one-seventh power law).</p><div class="eq">\[ \begin{gathered} \delta \approx \frac{0.37\,x}{Re_x^{1/5}} \\ c_f \approx \frac{0.0592}{Re_x^{1/5}} \end{gathered} \]</div><p class="after">Thicker, faster-growing, with several times the friction. On a smooth plate in quiet air the change-over happens near \(Re_x = 5 \times 10^5\); in the disturbed flow inside an engine, much earlier.</p></div>
<div class="step"><p class="before">Two better measures of thickness: how far the layer pushes the outer flow away, and how much momentum it has lost.</p><div class="eq">\[ \begin{gathered} \delta^* = \int_0^\infty \left(1 - \frac{u}{U}\right) dy \\ \theta = \int_0^\infty \frac{u}{U}\left(1 - \frac{u}{U}\right) dy \\ H = \frac{\delta^*}{\theta} \end{gathered} \]</div><p class="after">The shape factor H tells you the layer's health: 2.6 for a laminar flat plate, about 1.4 for a turbulent one, and it climbs towards 3.5 (laminar) as separation approaches.</p></div>
<div class="step"><p class="before">Put a control volume (<a data-go="t5">t5</a>) round a slice of the layer.</p><div class="eq">\[ \frac{d\theta}{dx} + (2 + H)\,\frac{\theta}{U}\frac{dU}{dx} = \frac{c_f}{2} \]</div><p class="after">Von Kármán's momentum-integral equation. When the outer flow slows (\(dU/dx < 0\)) the second term makes \(\theta\) grow fast. That is the uphill cyclist in one line.</p></div>
<div class="step" data-lv="4"><p class="before">Thwaites turned that into a formula for any laminar layer.</p><div class="eq">\[ \begin{gathered} \theta^2 = \frac{0.45\,\nu}{U^6}\int_0^x U^5\,dx \\ \lambda = \frac{\theta^2}{\nu}\frac{dU}{dx} \\ \text{separation at } \lambda \approx -0.09 \end{gathered} \]</div><p class="after">One integral and you know where a laminar layer separates.</p></div>
<div class="worked"><h3>A laminar layer</h3><p>Sea-level air at 30 m/s, 0.1 m from the leading edge.</p><details><summary>Show the working</summary><p>\(Re_x = 30 \times 0.1 / 1.46\times10^{-5} = 2.05 \times 10^5\), laminar. \(\delta = 5.0 \times 0.1/\sqrt{2.05\times10^5}\).</p><p class="answer">1.1 mm thick, c_f = 0.0015</p></details></div>
<div class="worked"><h3>A turbulent layer</h3><p>Same air at 100 m/s, 1 m from the leading edge.</p><details><summary>Show the working</summary><p>\(Re_x = 6.85 \times 10^6\); transition happened back at x = 73 mm. \(\delta = 0.37 \times 1/(6.85\times10^6)^{0.2}\).</p><p class="answer">About 16 mm thick, c_f = 0.0025</p><p>Had it stayed laminar it would be only 1.9 mm thick with a tenth of the friction.</p></details></div>
<div class="worked" data-lv="4"><h3>How little uphill a laminar layer can take</h3><p>Outer flow slowing linearly, \(U = U_0 (1 - x/L)\).</p><details><summary>Show the working</summary><p>Thwaites' integral reaches \(\lambda = -0.09\) at x/L = 0.123 (the exact numerical solution gives 0.120).</p><p class="answer">Separates after the outer flow has lost just 12% of its speed</p></details></div>`,

    tryit: html`
<div data-widget="t6-bl"></div>
<div data-predict="t6-p2"></div>
<div data-predict="t6-p3"></div>`,

    deeper: html`
<div data-lv="3"><p><b>Prandtl's insight.</b> In 1904 Prandtl saw that at high Reynolds number, viscosity matters only in a thin layer, where the full equations simplify. Blasius and Falkner-Skan solutions follow from that.</p></div>
<div data-lv="4"><p><b>Transition in engines is not the textbook kind.</b> Transition in turbomachinery is rarely the slow growth of instability waves. Free-stream turbulence above about 1% triggers "bypass" transition; wakes from upstream rows trigger it periodically; separated laminar layers go turbulent in mid-air and often reattach as a bubble. Mayle's 1991 paper is the map.</p>
<p><b>Relaminarisation.</b> Strong acceleration can turn a turbulent layer back to laminar (when \(K = (\nu/U^2)\,dU/dx\) exceeds about \(3\times10^{-6}\)), which happens on turbine vanes and changes their heat load (<a data-tree="h2">h2</a>).</p>
<p><b>Loss as entropy.</b> The rate of entropy production in a boundary layer per unit surface is about \(C_d\,\rho U^3/T\) with \(C_d \approx 0.002\) for turbulent layers (Denton). The cube of velocity is why the fast suction surface dominates profile loss.</p></div>
<div data-lv="5"><p><b>Frontier.</b> Shock and boundary-layer interaction, roughness from in-service wear, and unsteady transition are all active research; none is predicted reliably by standard RANS models (<a data-go="t7">t7</a>, <a data-go="t14">t14</a>).</p></div>
<ul class="refs">
<li>H. Schlichting and K. Gersten, <i>Boundary-Layer Theory</i>, 9th ed., Springer, 2017. <span>The encyclopaedia: every solution on this page and thousands more.</span></li>
<li>F. M. White, <i>Viscous Fluid Flow</i>, 3rd ed., McGraw-Hill, 2006, ch. 4 and 6. <span>The best teaching text for laminar and turbulent layers.</span></li>
<li>B. Thwaites, "Approximate calculation of the laminar boundary layer", <i>Aeronautical Quarterly</i> 1 (1949) 245-280. <span>The one-integral method you can run in exercise 08.</span></li>
<li>R. E. Mayle, "The role of laminar-turbulent transition in gas turbine engines", <i>ASME J. Turbomachinery</i> 113 (1991) 509-537. <span>The map of transition modes in real engines.</span></li>
<li>H. P. Hodson and R. J. Howell, "Bladerow interactions, transition, and high-lift aerofoils in low-pressure turbines", <i>Annual Review of Fluid Mechanics</i> 37 (2005) 71-98. <span>How passing wakes let turbine blades carry more load.</span></li>
<li>J. D. Denton, "Loss mechanisms in turbomachines", <i>ASME J. Turbomachinery</i> 115 (1993) 621-656. <span>Where the entropy is made, and why the U³ matters.</span></li>
</ul>`
  },
  predicts: {
    't6-p1': {
      prompt: 'A golf ball with dimples and a perfectly smooth one are hit equally hard. Which flies further?',
      options: [
        { t: 'The smooth one: less friction', common: true, why: 'It does have less friction. And it flies about half as far.' },
        { t: 'The dimpled one', ok: true, why: 'Now find out why: trip the layer in the widget below and watch where it separates.' },
        { t: 'No difference', why: 'The difference is roughly a factor of two.' }
      ],
      gate: 't6-bl'
    },
    't6-p2': {
      prompt: 'Back in the widget: double the speed. The layer at the marker gets:',
      options: [
        { t: 'Thicker', common: true, why: 'Faster air feels like "more flow", but the layer is a record of how long the air has spent near the wall.' },
        { t: 'Thinner', ok: true, why: 'Faster flow has less time to feel the wall before it reaches this point.' },
        { t: 'Unchanged', why: 'Thickness depends on the Reynolds number, which doubles.' }
      ]
    },
    't6-p3': {
      prompt: 'Set Outer flow to 0.4 (slowing down). Now trip the layer turbulent near the front. Separation will happen:',
      options: [
        { t: 'Sooner', common: true, why: 'More friction sounds like more trouble. But the churning feeds fast air down to the wall.' },
        { t: 'Later, or not at all', ok: true, why: 'More friction, but the layer survives. That is the golf ball.' },
        { t: 'At the same place', why: 'The layer\'s state changes everything about how it handles rising pressure.' }
      ]
    }
  },
  widgets: {
    't6-bl': {
      title: 'Grow a boundary layer', lv: 2,
      caption: 'A teaching model (Thwaites for laminar, the one-seventh-power momentum integral for turbulent, transition at Re<sub>x</sub> = 5 × 10<sup>5</sup>). Shown to two significant figures.',
      notice: [
        'The skin-friction coefficient jumps several-fold at transition.',
        'A laminar layer separates after a small slow-down of the outer flow, while a turbulent one rides out much more.',
        'Speeding the outer flow up thins the layer and makes it nearly impossible to separate.'
      ],
      mount(el, ctx) {
        let U = 20, L = 1, k = 0, trip = 'auto', fluid = 'air', xw = 0.1, xm = 0.5; // xw, xm as fractions of L
        const S = C.scaffold(el, 'stack'); let lay = null, sideMap = null, hot = null;
        const calc = () => { lay = layer(U, L, k, trip === 'wire' ? xw * L : trip, fluid); };
        const idx = f => Math.max(1, Math.min(399, Math.round(f * 399)));
        const side = C.canvas(S.vis, { ctx, h: w => w < 420 ? 210 : 230, label: 'A flat plate seen from the side with its boundary layer, height exaggerated', draw(g, w, h, th) {
          C.night(g, 0, 0, w, h); const r = lay, n = r.xs.length, L0 = 18, R0 = w - 18, wall = h - 34, top = 40;
          const dmax = Math.max(...r.delta.map((d, i) => r.state[i] === 2 ? 0 : d), 1e-9);
          const scale = (wall - top) * 0.42 / dmax, X = f => L0 + f * (R0 - L0), Yd = d => wall - d * scale;
          const physH = (wall - top) / scale, ex = scale * L / (R0 - L0);
          sideMap = { X, L0, R0, wall, top };
          // wash: opacity follows 1 - u/U
          const rng = C.rng(11);
          for (let i = 1; i < n; i += 2) { const f = i / (n - 1), d = r.delta[i], st = r.state[i]; let y0 = wall, dd = d * scale;
            if (st === 1) dd *= 1 + 0.10 * Math.sin(f * 90) + 0.06 * Math.sin(f * 233);
            const gr = g.createLinearGradient(0, wall, 0, wall - dd);
            for (let j = 0; j <= 5; j++) { const eta = j / 5, u = st === 1 ? TF.bl.turbProfile(eta) : st === 2 ? Math.max(0, eta * 1.2 - 0.25) : TF.bl.lamProfile(eta, r.lam[i]); gr.addColorStop(eta, 'rgba(63,156,255,' + (0.85 * (1 - Math.min(1, u))) + ')'); }
            g.fillStyle = gr; g.fillRect(X(f) - 0.5, wall - dd, (R0 - L0) * 2 / (n - 1) + 1, dd); }
          // eddy curls in the turbulent part
          g.strokeStyle = 'rgba(143,208,255,0.55)'; g.lineWidth = 1.3;
          for (let i = 0; i < 70; i++) { const f = rng(), j = idx(f); if (r.state[j] !== 1) continue; const d = r.delta[j] * scale, rr = 2 + rng() * Math.min(10, d * 0.25), yy = wall - d * (0.15 + 0.7 * rng());
            g.beginPath(); g.arc(X(f), yy, rr, rng() * 6, rng() * 6 + 4); g.stroke(); }
          // separation: dividing streamline and reversed arrows
          if (r.xSep !== null) { const fs = r.xSep / L, js = idx(fs), d0 = r.delta[js - 1] * scale;
            g.save(); g.setLineDash([6, 5]); g.strokeStyle = '#ff7a3d'; g.lineWidth = 2; g.beginPath(); g.moveTo(X(fs), wall); g.quadraticCurveTo(X(fs) + 30, wall - d0 * 0.6, R0, Math.max(top, wall - d0 - (R0 - X(fs)) * 0.25)); g.stroke(); g.restore();
            g.fillStyle = 'rgba(255,79,0,0.10)'; g.beginPath(); g.moveTo(X(fs), wall); g.quadraticCurveTo(X(fs) + 30, wall - d0 * 0.6, R0, Math.max(top, wall - d0 - (R0 - X(fs)) * 0.25)); g.lineTo(R0, wall); g.fill();
            g.strokeStyle = '#ff7a3d'; g.lineWidth = 1.6; for (let xx = X(fs) + 26; xx < R0 - 10; xx += 34) { const yy = wall - 7; g.beginPath(); g.moveTo(xx + 12, yy); g.lineTo(xx, yy); g.lineTo(xx + 5, yy - 4); g.moveTo(xx, yy); g.lineTo(xx + 5, yy + 4); g.stroke(); }
            C.text(g, 'separated: flow runs backwards', Math.min(R0, X(fs) + 8), top - 14, { th, color: '#ff7a3d', weight: 600, align: X(fs) > w * 0.55 ? 'right' : 'left' }); }
          if (r.xTrans !== null) { const ft = r.xTrans / L; g.save(); g.setLineDash([3, 4]); g.strokeStyle = C.NINK3; g.beginPath(); g.moveTo(X(ft), wall); g.lineTo(X(ft), top - 4); g.stroke(); g.restore(); g.font = '500 14px ' + th.fontUI; const tw = g.measureText('turns turbulent').width, hitM = X(xm) > X(ft) - 4 && X(xm) < X(ft) + tw + 16, left = hitM && X(ft) - tw - 8 > L0; C.text(g, 'turns turbulent', left ? X(ft) - 6 : X(ft) + 6, top + 4 + (hitM && !left ? 20 : 0), { th, color: C.NINK2, align: left ? 'right' : 'left', bg: hitM && !left ? 'rgba(15,17,21,0.8)' : null }); }
          // plate
          g.fillStyle = '#5b6168'; g.fillRect(L0, wall, R0 - L0, 10); g.fillStyle = C.STEEL; g.fillRect(L0, wall, R0 - L0, 2);
          if (trip === 'wire') { C.dot(g, X(xw), wall - 3, 6, '#ff4f00', C.NIGHT, 2); }
          // marker with velocity comb
          const jm = idx(xm), dm = r.delta[jm] * scale, sm = r.state[jm]; g.strokeStyle = '#ff4f00'; g.lineWidth = 2; g.beginPath(); g.moveTo(X(xm), wall); g.lineTo(X(xm), top - 8); g.stroke();
          const comb = Math.min(60, (R0 - L0) * 0.12); g.strokeStyle = '#f4f1ea'; g.lineWidth = 1.6;
          for (let j = 0; j <= 7; j++) { const eta = (j + 0.3) / 7 * 1.15, y = wall - eta * Math.max(dm, 16); if (y < top - 6) break; const u = eta >= 1 ? 1 : sm === 1 ? TF.bl.turbProfile(eta) : sm === 2 ? (eta < 0.35 ? -0.25 * (1 - eta / 0.35) : (eta - 0.35) / 0.65) : TF.bl.lamProfile(eta, r.lam[jm]);
            const x1 = X(xm) + u * comb; g.beginPath(); g.moveTo(X(xm), y); g.lineTo(x1, y); g.stroke(); if (Math.abs(u) > 0.08) { const s = Math.sign(u); g.beginPath(); g.moveTo(x1, y); g.lineTo(x1 - 5 * s, y - 3); g.moveTo(x1, y); g.lineTo(x1 - 5 * s, y + 3); g.stroke(); } }
          C.handle(g, X(xm), top - 8, th, hot === 'm');
          C.text(g, 'layer height x' + C.comma(Math.round(ex)), w - 14, 16, { th, mono: true, align: 'right', color: C.NINK2 });
          C.text(g, U.toFixed(U < 10 ? 1 : 0) + ' m/s ' + FLUIDS[fluid].name + (k > 0.01 ? ', slowing' : k < -0.01 ? ', speeding up' : ''), 14, 16, { th, color: C.NINK });
          C.text(g, '0', L0, h - 12, { th, mono: true, color: C.NINK2 }); C.text(g, L.toFixed(2) + ' m', R0, h - 12, { th, mono: true, color: C.NINK2, align: 'right' });
        } });
        const undrag = C.drag(side.cv, {
          pick: (x, y) => { if (!sideMap) return null; if (trip === 'wire' && Math.abs(x - sideMap.X(xw)) < 20 && y > sideMap.wall - 24) return 'w'; return x > sideMap.L0 - 10 && x < sideMap.R0 + 10 ? 'm' : null; },
          move: (id, x) => { hot = id; const f = Math.max(0.005, Math.min(0.995, (x - sideMap.L0) / (sideMap.R0 - sideMap.L0))); if (id === 'w') { xw = f; calc(); } else xm = f; upd(); },
          end: () => { hot = null; side.redraw(); },
          key: (dx, dy, big) => { xm = Math.max(0.005, Math.min(0.995, xm + (dx || dy) * (big ? 0.1 : 0.01))); upd(); }
        });
        const plot = C.canvas(S.vis, { ctx, h: w => w < 420 ? 220 : 220, label: 'Layer thickness and friction coefficient along the plate', draw(g, w, h, th) {
          const r = lay, dmm = r.delta.map(d => d * 1000), cf = r.cf, dMax = Math.max(...dmm) * 1.1 || 1, cMax = Math.max(0.004, Math.max(...cf.slice(5)) * 1.15);
          const m = C.chart(g, { x: 0, y: 4, w, h: h - 4 }, { x: { min: 0, max: L, label: 'Distance from the leading edge, m' }, y: { min: 0, max: dMax, label: 'δ, mm', color: th.cold, fmt: v => v < 10 ? v.toFixed(1) : v.toFixed(0) }, y2: { min: 0, max: cMax, label: 'skin friction', color: C.isDark(th) ? th.hot : '#b93a00', fmt: v => v.toFixed(3) } }, th);
          C.series(g, m, r.xs.map((x, i) => [x, dmm[i]]), { color: th.cold, width: 2.5 });
          C.series(g, m, r.xs.map((x, i) => i < 2 ? null : [x, cf[i]]).filter(Boolean), { color: th.hot, width: 2.5, axis: 'y2' });
          if (r.xTrans !== null) { C.vline(g, m, r.xTrans, { color: th.ink3, width: 1 }); C.text(g, 'transition', m.X(r.xTrans) + 6, m.T + 14, { th, color: th.ink2, bg: C.rgba(th.surface, 0.85) }); }
          if (r.xSep !== null) { C.vline(g, m, r.xSep, { color: th.warn, width: 1.5 }); C.text(g, 'separates', m.X(r.xSep) - 4, m.T + 44, { th, color: th.warn, align: 'right', weight: 600 }); }
          C.vline(g, m, xm * L, { color: '#ff4f00', dash: [], width: 1.5 });
        } });
        const grid = C.el('div', { class: 'w-controls t6-cols' }); S.ctl.appendChild(grid);
        C.ui.slider(grid, { label: 'Speed', min: 1, max: 100, step: 0.1, log: true, value: U, fmt: v => (v < 10 ? v.toFixed(1) : Math.round(v)) + ' m/s', onInput: v => { U = v; calc(); upd(); } });
        C.ui.slider(grid, { label: 'Plate length', min: 0.1, max: 3, step: 0.01, value: L, fmt: v => v.toFixed(2) + ' m', onInput: v => { L = v; calc(); upd(); } });
        C.ui.slider(grid, { label: 'Outer flow', min: -0.5, max: 0.6, step: 0.01, value: k, marks: [{ v: 0, label: 'steady' }], fmt: v => (v < -0.005 ? 'speeding up ' : v > 0.005 ? 'slowing down ' : 'steady ') + (Math.abs(v) > 0.005 ? Math.abs(Math.round(v * 100)) + '%' : ''), onInput: v => { k = v; calc(); upd(); } });
        C.ui.seg(grid, { label: 'Fluid', options: [['air', 'Air'], ['water', 'Water']], value: 'air', onChange: v => { fluid = v; calc(); upd(); } });
        C.ui.seg(S.ctl, { label: 'Trip', options: [['auto', 'Natural'], ['laminar', 'Stay laminar'], ['wire', 'Trip wire']], value: 'auto', onChange: v => { trip = v; calc(); upd(); } });
        const tag = C.ui.tag(S.ctl);
        const R = C.readouts(S.ctl, [{ key: 're', label: 'Reynolds number at the marker', unit: '' }, { key: 'd', label: 'Thickness δ', unit: 'mm', big: true }, { key: 'H', label: 'Shape factor H', unit: '' }, { key: 'cf', label: 'Skin-friction coefficient', unit: '' }, { key: 'tw', label: 'Wall shear', unit: 'Pa' }, { key: 'D', label: 'Friction drag, whole plate', unit: 'N per m width' }]);
        function upd() {
          const r = lay, j = idx(xm), x = r.xs[j], st = r.state[j], ue = r.Ue[j], f = FLUIDS[fluid];
          R.re.set(C.sci(ue * x / f.nu, 2)); R.d.set((r.delta[j] * 1000).toPrecision(2)); R.H.set(r.H[j].toPrecision(2)); R.cf.set(st === 2 ? '0' : r.cf[j].toPrecision(2));
          R.tw.set(st === 2 ? '0' : (0.5 * f.rho * ue * ue * r.cf[j]).toPrecision(2));
          let D = 0; for (let i = 1; i < r.xs.length; i++) D += 0.5 * f.rho * 0.5 * (r.Ue[i] * r.Ue[i] * r.cf[i] + r.Ue[i - 1] * r.Ue[i - 1] * r.cf[i - 1]) * (r.xs[i] - r.xs[i - 1]);
          R.D.set(D.toPrecision(2));
          tag.set(st === 0 ? 'Laminar at the marker: smooth sheets, low friction' : st === 1 ? 'Turbulent at the marker: churning, more friction, more fight' : 'Separated at the marker: the flow near the wall runs backwards', st === 2 ? 'warn' : st === 1 ? null : 'good');
          side.redraw(); plot.redraw();
          try { const s = ctx.stage && ctx.stage.get(); if (s && s.scene === 'plate') ctx.stage.set({ U: Math.min(100, Math.max(1, U)), L, dpdx: Math.max(-1, Math.min(1, k / 0.6)), trip: trip === 'wire' ? 'turbulent' : trip }); } catch (e) { /* stage optional */ }
        }
        calc(); upd();
        return { unmount() { undrag(); side.destroy(); plot.destroy(); } };
      }
    },
    't6-re': {
      title: 'Where things live on the Reynolds scale', lv: 1,
      notice: ['The low-pressure turbine and the golf ball sit together in the fragile band; that is why both care so much about transition.'],
      mount(el, ctx) {
        const S = C.scaffold(el, 'stack'); let V = 10, Lc = 0.05, fl = 'air';
        const NU = { air: [1.46e-5, 'Air, sea level'], high: [3.9e-5, 'Air at 11 km'], water: [1.0e-6, 'Water'], honey: [7e-3, 'Honey'] };
        const marks = [[1e-5, 'Swimming bacterium'], [1, 'Honey off a spoon'], [1e5, 'Low-pressure turbine blade'], [1.2e5, 'Golf ball'], [3e6, 'Fan blade'], [5e7, 'Airliner wing']];
        const cv = C.canvas(S.vis, { ctx, h: w => w < 420 ? 240 : 200, label: 'A ruler of Reynolds numbers from ten to the minus five to ten to the nine', draw(g, w, h, th) {
          const L0 = 16, R0 = w - 16, y = 64, X = r => L0 + (Math.log10(r) + 5) / 14 * (R0 - L0);
          [[1e-5, 1, w < 560 ? 'always laminar' : 'syrupy, always laminar', th.cold], [1, 5e5, w < 560 ? 'fragile' : 'laminar but fragile', th.metal], [5e5, 1e9, 'turbulent', th.hot]].forEach(([a, b, lab, col]) => { g.fillStyle = C.rgba(col, 0.16); g.fillRect(X(a), y - 18, X(b) - X(a), 36); C.text(g, lab, (X(a) + X(b)) / 2, y - 30, { th, align: 'center', color: th.ink2, weight: 600 }); });
          g.strokeStyle = th.ink3; g.lineWidth = 1; g.beginPath(); g.moveTo(L0, y); g.lineTo(R0, y); g.stroke();
          g.font = '500 14px ' + th.fontMono; g.fillStyle = th.ink2; g.textAlign = 'center';
          for (let e = -5; e <= 9; e++) { g.beginPath(); g.moveTo(X(pow10(e)), y - 4); g.lineTo(X(pow10(e)), y + 4); g.stroke(); if (e % (w < 640 ? (w < 400 ? 3 : 2) : 1) === 0) C.fillTick(g, C.pow10(e), X(pow10(e)), y + 24); }
          // landmarks placed in rows so labels never collide
          const rows = []; g.font = '500 14px ' + th.fontUI;
          marks.forEach(([r, lab]) => { const x = X(r), tw = g.measureText(lab).width; let left = Math.max(L0, Math.min(R0 - tw, x - tw / 2)), row = 0;
            while (rows[row] !== undefined && rows[row] > left - 8) row++; rows[row] = left + tw;
            const ly = y + 52 + row * 24; g.strokeStyle = th.ink3; g.beginPath(); g.moveTo(x, y + 6); g.lineTo(x, ly - 10); g.stroke(); C.dot(g, x, y, 4.5, th.ink);
            C.text(g, lab, left, ly, { th, color: th.ink }); });
          const re = V * Lc / NU[fl][0]; if (re > 1e-5 && re < 1e9) { const x = X(re); g.fillStyle = '#ff4f00'; g.beginPath(); g.moveTo(x, y - 20); g.lineTo(x - 7, y - 32); g.lineTo(x + 7, y - 32); g.fill(); C.handle(g, x, y, th); }
        } });
        const grid = C.el('div', { class: 'w-controls t6-cols' }); S.ctl.appendChild(grid);
        C.ui.slider(grid, { label: 'Speed', min: 0.001, max: 400, step: 0.001, log: true, value: V, fmt: v => (v < 1 ? v.toPrecision(2) : v < 10 ? v.toFixed(1) : Math.round(v)) + ' m/s', onInput: v => { V = v; upd(); } });
        C.ui.slider(grid, { label: 'Length', min: 1e-5, max: 50, step: 1e-5, log: true, value: Lc, fmt: v => v < 0.01 ? (v * 1000).toPrecision(2) + ' mm' : v < 1 ? (v * 100).toPrecision(2) + ' cm' : v.toPrecision(2) + ' m', onInput: v => { Lc = v; upd(); } });
        C.ui.seg(S.ctl, { label: 'Fluid', options: Object.keys(NU).map(k => [k, NU[k][1]]), value: fl, onChange: v => { fl = v; upd(); } });
        const R = C.readouts(S.ctl, [{ key: 're', label: 'Reynolds number', unit: '', big: true }]);
        function upd() { const re = V * Lc / NU[fl][0]; R.re.set(C.sci(re, 1)); cv.redraw(); }
        upd();
        return { unmount() { cv.destroy(); } };
      }
    }
  },
  quiz: [
    { q: 'A fan blade tip moves through the air at 400 m/s. How fast is the air right at the blade\'s surface moving, relative to the blade?', lv: 1, options: [
      { t: '400 m/s', why: 'That is the air far from the surface.' },
      { t: 'About 200 m/s', why: 'It is not an average.' },
      { t: 'Zero', ok: true, why: 'The no-slip condition: fluid touching a solid moves with it.' }] },
    { q: 'A laminar boundary layer is 1 mm thick at some point on a flat plate. Four times as far from the leading edge it is about:', lv: 2, options: [
      { t: '4 mm', why: 'That would be growth in proportion to distance.' },
      { t: '2 mm', ok: true, why: 'Laminar thickness grows like the square root of distance.' },
      { t: '1 mm', why: 'It always grows along a flat plate.' }] },
    { q: 'A fan blade of 0.3 m chord meets air at 350 m/s at cruise, where ν = 3.9 × 10⁻⁵ m²/s. What is the Reynolds number, in millions?', lv: 2, numeric: { answer: 2.7, tol: 0.108, unit: 'million' }, why: '350 × 0.3 / 3.9 × 10⁻⁵ = 2.69 × 10⁶.' },
    { q: 'A dimpled golf ball has less drag than a smooth one because:', lv: 3, options: [
      { t: 'Dimples reduce skin friction', why: 'They increase it.' },
      { t: 'Its turbulent boundary layer separates later, so the wake is smaller', ok: true, why: 'Most of a ball\'s drag is the low-pressure wake, not friction.' },
      { t: 'It is lighter', why: 'Mass does not change drag.' }] },
    { q: 'In which of these is the boundary layer most likely to separate?', lv: 3, options: [
      { t: 'A nozzle', why: 'Falling pressure helps the layer along.' },
      { t: 'A straight pipe', why: 'No pressure rise to fight.' },
      { t: 'A diffuser that widens quickly', ok: true, why: 'Rising pressure stops the slow air near the wall.' }] }
  ],
  selfTest() {
    const a = layer(100, 1, 0, 'auto', 'air'), b = layer(20, 1, 0.4, 'auto', 'air'), c = layer(20, 1, 0.6, 'turbulent', 'air'), d = layer(20, 1, 0.4, 'turbulent', 'air');
    return [
      { name: 't6: transition at 100 m/s', got: a.xTrans, want: 0.075, tol: 0.03 },
      { name: 't6: delta at 1 m, 100 m/s (mm)', got: a.delta[399] * 1000, want: 15.2, tol: 0.03 },
      { name: 't6: laminar separation, k 0.4', got: b.xSep, want: 0.31, tol: 0.03 },
      { name: 't6: tripped, k 0.4 stays attached', got: d.xSep === null ? 1 : 0, want: 1, tol: 0 },
      { name: 't6: tripped, k 0.6 separates', got: c.xSep, want: 0.757, tol: 0.03 },
      { name: 't6: Blasius 30 m/s 0.1 m (mm)', got: TF.bl.lam(0.1, 30, 1.46e-5).d99 * 1000, want: 1.10, tol: 0.02 }
    ];
  }
});
function pow10(e) { return Math.pow(10, e); }
