/* t10 · Fanno & Rayleigh flow (Builder C) */
const html = TF.html || String.raw;
const C = TF.C;

/* exit state of a constant-area duct: mode 'rub' (fraction f of the choking length) or 'heat' (fraction q of the choking heat; q < 0 cools) */
function ductExit(Ma, mode, frac, g = 1.4) {
  const gas = TF.gas, sup = Ma > 1;
  if (mode === 'rub') {
    const a = gas.fanno(Ma, g), rem = a.fLD * (1 - Math.max(0, Math.min(1, frac)));
    const Me = rem <= 1e-9 ? 1 : gas.M_from_fLD(rem, sup, g), e = gas.fanno(Me, g);
    return { Me, T: e.T / a.T, p: e.p / a.p, T0: 1, p0: e.p0 / a.p0, room: 1 - frac, at: x => { const r = a.fLD * (1 - Math.max(0, Math.min(1, frac)) * x); return r <= 1e-9 ? 1 : gas.M_from_fLD(r, sup, g); }, T0at: () => 1 };
  }
  const a = gas.rayleigh(Ma, g), lim = sup ? ((g * g - 1) / (g * g)) + 0.002 : 0.02;
  const T0r = x => { const f = frac * x; return f >= 0 ? a.T0 + f * (1 - a.T0) : Math.max(lim, a.T0 * (1 + 0.6 * f)); };
  const Mx = x => { const t = T0r(x); return t >= 1 - 1e-9 ? 1 : gas.M_from_T0(t, sup, g); };
  const Me = Mx(1), e = gas.rayleigh(Me, g);
  return { Me, T: e.T / a.T, p: e.p / a.p, T0: e.T0 / a.T0, p0: e.p0 / a.p0, room: frac >= 0 ? 1 - frac : 1, at: Mx, T0at: x => T0r(x) / a.T0 };
}

TF.registerConcept({
  id: 't10', chapter: 3, level: 3,
  title: 'Fanno & Rayleigh flow',
  short: 'Friction & heat',
  oneLine: 'Compressible flow with friction and with heat addition: the physics of ducts and combustors.',
  analogy: 'A packed corridor where people keep joining from side doors: everyone must walk faster to get out.',
  everyday: { felt: 'A packed corridor where people keep joining from side doors', know: 'To get more through the same gap, everyone must move faster' },
  minutes: 45, prereqs: ['t8'], uses: ['i5', 'a7'],
  exercise: [{ file: '04-fanno-rayleigh.ipynb', title: 'A duct with friction, a duct with heat, and the combustor\'s bill', minutes: 75 }],
  stage: {
    scene: 'duct', pose: 'threeQuarter',
    params: { shape: 'straight', Min: 0.3, T0: 600, rough: 0, heat: 0 },
    controls: [
      { key: 'rough', label: 'Rub', min: 0, max: 1, step: 0.01, value: 0, fmt: v => v < 0.005 ? 'smooth pipe' : v > 0.995 ? 'choked by friction' : Math.round(v * 100) + '% of choking' },
      { key: 'heat', label: 'Heat', min: 0, max: 1, step: 0.01, value: 0, fmt: v => v < 0.005 ? 'no flame' : v > 0.995 ? 'choked by heat' : Math.round(v * 100) + '% of choking' },
      { key: 'Min', type: 'segmented', label: 'Speed in', options: [[0.3, 'Mach 0.3'], [0.6, 'Mach 0.6'], [2, 'Mach 2.0']] }
    ],
    probeAt: 4.5
  },
  beats: {
    hook: { params: { heat: 0.6, rough: 0 } },
    intuition: { params: { rough: 0.7, heat: 0 } },
    engine: { scene: 'engine', pose: 'engine', params: { focus: 'combustor', ghost: 'duct' } },
    maths: { pose: 'side', params: { rough: 0.5, heat: 0 } },
    tryit: { pose: 'side' },
    deeper: { pose: 'calm', speed: 0.5 }, quiz: { pose: 'calm', speed: 0.5 }
  },
  sections: {
    hook: html`
<p class="hookline">A corridor is already full of people walking steadily. Now more people keep stepping in from side doors.</p>
<p>The corridor cannot get wider, so the only way everyone still gets out is to walk faster and faster towards the exit. When the people at the exit are running flat out, the corridor is full. Heating a gas in a pipe does the same thing: hot gas takes up more room.</p>
<p class="t8-cue">On the rig, a heater glows across the middle of the pipe. Watch the streaks lengthen through it: the gas is speeding up, in a pipe that never changes size.</p>`,

    intuition: html`
<p>Chapter 3 so far changed the pipe's area. Now keep the area fixed and do the two other things that happen in real ducts: <b>rub</b> the flow (wall friction) and <b>heat</b> it (a flame). Each has a name: <dfn data-term title="Adiabatic flow with wall friction in a constant-area duct.">Fanno flow</dfn> for friction, <dfn data-term title="Frictionless flow with heat added or removed in a constant-area duct.">Rayleigh flow</dfn> for heat. They share one astonishing habit: both push the Mach number towards 1, from whichever side it starts.</p>
<div class="t10-grid">
<div><p class="t10-k">Friction, subsonic</p><p>Friction eats pressure. Lower pressure means lower density. The same mass flow at lower density in the same pipe must go faster. So the gas accelerates, paying for its extra speed out of its own temperature.</p></div>
<div><p class="t10-k">Heat, subsonic</p><p>Heating thins the gas, and again the same mass flow needs more speed. Its pressure falls as it accelerates.</p></div>
<div><p class="t10-k">Either one, supersonic</p><p>The opposite: the flow slows down, towards Mach 1.</p></div>
<div><p class="t10-k">And at Mach 1?</p><p>The pipe is choked. Add more friction (a longer pipe) or more heat, and the flow upstream has to change: less gets in.</p></div>
</div>
<div class="like"><p>The crowded corridor. Stickier floor or more people from the side doors, the answer is the same: faster at the exit, until the exit is saturated.</p></div>
<div data-predict="t10-p1"></div>
<div class="surprise"><p>Friction makes a subsonic gas go faster. Heating it makes it go faster too. And between Mach 0.85 and Mach 1, adding heat makes the gas <b>colder</b>: the flow speeds up so hard that it converts more thermal energy into motion than the heat you supplied.</p>
<p>And the one that costs money: heating a moving gas lowers its total pressure, even with no friction at all. The faster it is moving when you heat it, the more you lose. That is the whole reason a combustor has a diffuser in front of it.</p></div>`,

    engine: html`
<dl class="engine-facts">
<dt>Why you cannot just burn at compressor-exit speed</dt>
<dd>Air leaves the compressor at <span class="num">about Mach 0.3</span>. The combustor roughly doubles its total temperature (<span class="num">about 900 K to 1,873 K</span>, a ratio of 2.08). Burn at Mach 0.3 and the flow would leave at <span class="num">Mach 0.52</span> having lost <span class="num">7.8%</span> of its total pressure to heat addition alone. Start at about Mach 0.38 and the pipe would choke before the fuel was all burnt.</dd>
<dt>So the diffuser slows it first</dt>
<dd>In the flame zone the Mach number is <span class="num">about 0.05 to 0.1</span>, and the unavoidable "hot loss" is only <span class="num">about 0.2% to 0.8%</span>. (A real combustor loses <span class="num">about 4%</span> in total; most of that is deliberate, spent driving air through the liner holes to mix and cool. See module 06.)</dd>
<dt>Afterburner</dt>
<dd>Gas enters at <span class="num">about Mach 0.25</span> and its total temperature is roughly doubled. The hot loss is <span class="num">about 5%</span>, and the nozzle must open wide or the hotter, thinner gas would choke the pipe and stall the fan.</dd>
<dt>Ramjets and scramjets</dt>
<dd>They live on the supersonic branch: heat slows the flow towards Mach 1, and "thermal choking" sets how much fuel can be burnt (<a data-tree="a7">a7</a>).</dd>
<dt>Bleed pipes, cooling holes and seals</dt>
<dd>These are Fanno flows: long thin passages whose exit runs at Mach 1 and whose length sets how much they pass.</dd>
</dl>`,

    maths: html`
<div class="step"><p class="before">Friction, no heat, constant area. Total temperature is constant. Integrating the momentum equation from Mach M to the point where the flow would reach Mach 1 gives the length still available, \(L^*\).</p><div class="eq">\[ \frac{4 f L^*}{D} = \frac{1 - M^2}{\gamma M^2} + \frac{\gamma + 1}{2\gamma}\,\ln\!\frac{(\gamma + 1) M^2}{2 + (\gamma - 1) M^2} \]</div><p class="after">f is the Fanning friction factor (the Moody-chart Darcy factor is four times this, so with Darcy's f the left side is \(f L^*/D\)). The right side is 5.30 at Mach 0.3 and 1.07 at Mach 0.5: the slower the flow, the longer the pipe it can survive.</p></div>
<div class="step"><p class="before">Fanno property ratios, relative to their values at Mach 1 (starred).</p><div class="eq">\[ \begin{gathered} \frac{T}{T^*} = \frac{\gamma + 1}{2 + (\gamma - 1) M^2} \\ \frac{p}{p^*} = \frac{1}{M}\sqrt{\frac{\gamma + 1}{2 + (\gamma - 1) M^2}} \\ \frac{p_0}{p_0^*} = \frac{1}{M}\left[\frac{2 + (\gamma - 1) M^2}{\gamma + 1}\right]^{\frac{\gamma + 1}{2(\gamma - 1)}} \end{gathered} \]</div><p class="after">Total pressure always falls towards the choking point: friction is pure loss.</p></div>
<div class="step"><p class="before">Heat, no friction, constant area. Now momentum (\(p + \rho V^2\)) is conserved and total temperature changes with the heat added, \(q = c_p (T_{02} - T_{01})\).</p><div class="eq">\[ \begin{gathered} \frac{T_0}{T_0^*} = \frac{2(\gamma + 1) M^2 \left(1 + \frac{\gamma - 1}{2} M^2\right)}{\left(1 + \gamma M^2\right)^2} \\ \frac{p}{p^*} = \frac{1 + \gamma}{1 + \gamma M^2} \\ \frac{T}{T^*} = \left[\frac{(1 + \gamma) M}{1 + \gamma M^2}\right]^2 \end{gathered} \]</div><p class="after">The first ratio is 0.347 at Mach 0.3, so the most you can multiply the total temperature by before choking is 1/0.347 = 2.88. Static temperature peaks at \(M = 1/\sqrt{\gamma} = 0.845\).</p></div>
<div class="step"><p class="before">The total-pressure cost of heating.</p><div class="eq">\[ \begin{gathered} \frac{p_0}{p_0^*} = \frac{1 + \gamma}{1 + \gamma M^2}\left[\frac{2 + (\gamma - 1) M^2}{\gamma + 1}\right]^{\gamma/(\gamma - 1)} \\ \frac{\Delta p_0}{p_{01}} \approx \frac{\gamma}{2}\,M_1^2\left(\frac{T_{02}}{T_{01}} - 1\right)\ \ (\text{low Mach}) \end{gathered} \]</div><p class="after">The loss goes with the square of the Mach number at which you burn. Halve the speed, quarter the loss.</p></div>
<div class="step" data-lv="4"><p class="before">On a temperature-entropy chart each process is a curve. Along the Fanno line (in units of R) and the Rayleigh line (in units of \(c_p\)):</p><div class="eq">\[ \begin{gathered} \frac{s - s^*}{R} = \ln\!\left[M\left(\frac{\gamma + 1}{2 + (\gamma - 1) M^2}\right)^{\frac{\gamma + 1}{2(\gamma - 1)}}\right] \\ \frac{s - s^*}{c_p} = \ln\!\left[M^2\left(\frac{\gamma + 1}{1 + \gamma M^2}\right)^{\frac{\gamma + 1}{\gamma}}\right] \end{gathered} \]</div><p class="after">Both have their maximum entropy exactly at Mach 1. To pass through Mach 1 the entropy would have to fall, which is why the flow chokes there.</p></div>
<div class="worked"><h3>How long can a bleed pipe be?</h3><p>Pipe 50 mm in diameter, Darcy friction factor 0.02, air entering at Mach 0.3.</p><details><summary>Show the working</summary><p>\(f L^*/D = 5.299\), so \(L^* = 5.299 \times 0.05/0.02\). To reach Mach 0.5: \((5.299 - 1.069) \times 0.05/0.02\).</p><p class="answer">Chokes at 13.2 m; Mach 0.5 after 10.6 m, with 34% of total pressure lost</p><p>The last 2.7 m take it from Mach 0.5 to Mach 1.</p></details></div>
<div class="worked"><h3>The price of burning fast</h3><p>Total temperature ratio 2.08, burning at Mach 0.3 and at Mach 0.05.</p><details><summary>Show the working</summary><p>At Mach 0.3: \(T_0/T_0^* = 0.347 \times 2.08 = 0.722\), which is Mach 0.52; the total-pressure ratio is \(1.114/1.199\). At Mach 0.05 the low-Mach formula gives \(0.7 \times 0.0025 \times 1.08\).</p><p class="answer">7.8% lost at Mach 0.3; 0.19% at Mach 0.05. Forty times less.</p></details></div>`,

    tryit: html`
<div data-widget="t10-lines"></div>
<div data-predict="t10-p2"></div>
<div data-widget="t10-burner"></div>`,

    deeper: html`
<div data-lv="3"><p><b>Isothermal pipes.</b> Long gas pipelines run closer to constant temperature than to adiabatic; isothermal pipe flow chokes at \(M = 1/\sqrt{\gamma}\), not 1.</p></div>
<div data-lv="4"><p><b>One table for everything.</b> Shapiro's influence coefficients put every effect of this chapter in one table: how \(dM/M\), \(dp/p\), \(dT/T\) respond to small changes in area, total temperature, friction and added mass. Every entry has \((1 - M^2)\) underneath, which is why Mach 1 is special for all of them at once.</p>
<p><b>Shock trains.</b> In a real supersonic duct the deceleration happens through a "shock train" spread over many diameters, coupled to the boundary layers; scramjet isolators are designed around it.</p>
<p><b>The other Rayleigh.</b> Unsteady heat release coupled to duct acoustics gives combustion instability (the Rayleigh criterion, same Rayleigh): module 06.</p></div>
<ul class="refs">
<li>A. H. Shapiro, <i>The Dynamics and Thermodynamics of Compressible Fluid Flow</i>, vol. 1, Ronald Press, 1953, ch. 6 to 8. <span>The classic, including the influence-coefficient table.</span></li>
<li>J. D. Anderson, <i>Modern Compressible Flow</i>, 3rd ed., McGraw-Hill, 2003, ch. 3. <span>Fanno and Rayleigh lines, worked carefully.</span></li>
<li>E. M. Greitzer, C. S. Tan and M. B. Graf, <i>Internal Flow: Concepts and Applications</i>, Cambridge University Press, 2004. <span>Loss, mixing and heat addition in real internal flows.</span></li>
<li>A. H. Lefebvre and D. R. Ballal, <i>Gas Turbine Combustion: Alternative Fuels and Emissions</i>, 3rd ed., CRC Press, 2010. <span>Hot and cold pressure loss in real combustors.</span></li>
<li>W. H. Heiser and D. T. Pratt, <i>Hypersonic Airbreathing Propulsion</i>, AIAA, 1994. <span>Thermal choking and burners on the supersonic branch.</span></li>
<li>K. Matsuo, Y. Miyazato and H.-D. Kim, "Shock train and pseudo-shock phenomena in internal gas flows", <i>Progress in Aerospace Sciences</i> 35 (1999) 33-100. <span>The real deceleration of a supersonic duct flow.</span></li>
</ul>`
  },
  predicts: {
    't10-p1': {
      prompt: 'Air flows at Mach 0.3 into a long, rough, insulated pipe. What does friction do to its speed along the pipe?',
      options: [
        { t: 'Slows it down', common: true, why: 'Friction slows a sliding book, and it slows water in a hose. A gas is different because it can expand.' },
        { t: 'Speeds it up', ok: true, why: 'Pressure falls, the gas thins, and it must go faster to carry the same mass.' },
        { t: 'Nothing: the speed stays the same', why: 'That is true for water in a pipe of constant size, not for a gas.' }
      ],
      gate: 't10-lines'
    },
    't10-p2': {
      prompt: 'The flow is at Mach 0.9. Add a little heat. Its static temperature will:',
      options: [
        { t: 'Rise', common: true, why: 'Below Mach 0.845 it would. Here the flow speeds up so hard that it turns more heat into motion than you gave it.' },
        { t: 'Fall', ok: true, why: 'Set Start at Mach to 0.9 in the widget above, choose Heat, and watch T / T₁ dip below 1 as you add heat.' },
        { t: 'Stay the same', why: 'Only exactly at Mach 0.845, the top of the Rayleigh line.' }
      ]
    }
  },
  widgets: {
    't10-lines': {
      title: 'Rub it and heat it', lv: 3,
      notice: [
        'Both lines bend back at Mach 1: neither rubbing nor heating can carry the flow through it.',
        'On the Rayleigh line the highest temperature is not at the tip but a little before it (Mach 0.845).',
        'Rubbing always moves right (entropy up). Cooling moves left along the Rayleigh line, which is allowed because entropy leaves with the heat.'
      ],
      mount(el, ctx) {
        const gas = TF.gas; let Ma = 0.3, mode = 'rub', frac = 0.6, showShock = false, T0a = 600;
        const S = C.scaffold(el, 'split');
        const Ta = () => T0a * gas.T_T0(Ma);
        const pipe = C.canvas(S.vis, { ctx, h: w => w < 420 ? 140 : 150, label: 'A straight pipe, rubbed or heated, with streaks coloured by temperature', draw(g, w, h, th) {
          const e = ductExit(Ma, mode, frac); C.night(g, 0, 0, w, h);
          const L = 16, R = w - 16, top = 34, bot = h - 34, cy = (top + bot) / 2;
          // gas fill by static temperature
          for (let i = 0; i < 80; i++) { const x = (i + 0.5) / 80, M = e.at(x), T = T0a * e.T0at(x) * gas.T_T0(M); g.fillStyle = C.ramp(T, 0.55); g.fillRect(L + (R - L) * i / 80, top, (R - L) / 80 + 1, bot - top); }
          // streaks: length = speed
          g.save(); g.lineCap = 'round'; g.lineWidth = 2;
          let x = 0.01; while (x < 1) { const M = e.at(x), T = T0a * e.T0at(x) * gas.T_T0(M), V = M * gas.a(T) / 340, len = Math.min(40, 4 + 12 * V);
            for (let r = 0; r < 4; r++) { const y = top + (r + 0.5) * (bot - top) / 4 + ((x * 97) % 1 - 0.5) * 6; g.strokeStyle = 'rgba(244,241,234,0.75)'; g.beginPath(); g.moveTo(L + x * (R - L), y); g.lineTo(L + x * (R - L) + len, y); g.stroke(); }
            x += 0.035 + 0.02 * V; }
          g.restore();
          if (mode === 'rub') { g.fillStyle = '#8f969e'; for (let i = 0; i < (R - L) * frac; i += 8) { g.fillRect(L + i, top - 6, 4, 6); g.fillRect(L + i, bot, 4, 6); } }
          else if (frac > 0) { for (let i = 0; i < 30; i++) { const xx = L + (R - L) * (i + 0.5) / 30; g.strokeStyle = C.ramp(600 + 1200 * frac, 0.9); g.lineWidth = 3; g.beginPath(); g.arc(xx, top - 5, 4, Math.PI, 2 * Math.PI); g.stroke(); g.beginPath(); g.arc(xx, bot + 5, 4, 0, Math.PI); g.stroke(); } }
          else if (frac < 0) { g.fillStyle = '#3f9cff'; for (let i = 0; i < 30; i++) { const xx = L + (R - L) * (i + 0.5) / 30; g.fillRect(xx - 2, top - 7, 4, 7); g.fillRect(xx - 2, bot, 4, 7); } }
          g.strokeStyle = C.STEEL; g.lineWidth = 3; g.beginPath(); g.moveTo(L, top); g.lineTo(R, top); g.moveTo(L, bot); g.lineTo(R, bot); g.stroke();
          C.text(g, 'in: Mach ' + Ma.toFixed(2), L, 14, { th, mono: true, color: C.NINK });
          C.text(g, 'out: Mach ' + e.Me.toFixed(2), R, 14, { th, mono: true, color: Math.abs(e.Me - 1) < 0.01 ? '#fff1d6' : C.NINK, align: 'right', weight: 600 });
          C.text(g, mode === 'rub' ? (frac > 0 ? 'rough wall' : 'smooth wall') : frac > 0 ? 'heater' : frac < 0 ? 'cooler' : 'no heat', w / 2, h - 12, { th, color: C.NINK2, align: 'center' });
        } });
        let tsm = null;
        const ts = C.canvas(S.vis, { ctx, h: w => w < 420 ? 330 : 340, label: 'Temperature against entropy: the Fanno and Rayleigh lines through the inlet state', draw(g, w, h, th) {
          const sup = Ma > 1, Ms = [];
          for (let i = 0; i <= 260; i++) Ms.push(0.06 * Math.pow(4.5 / 0.06, i / 260));
          const lo = Math.min(Ma * 0.55, 0.5), hi = Math.max(Ma * 1.6, 2.2), use = Ms.filter(M => M >= lo && M <= hi);
          const F = use.map(M => C.fannoTs(M, Ma)), Rl = use.map(M => C.rayTs(M, Ma));
          const all = F.concat(Rl), sMin = Math.min(...all.map(p => p.s)), sMax = Math.max(...all.map(p => p.s)), tMax = Math.max(...all.map(p => p.T)), tMin = Math.min(...all.map(p => p.T));
          const pad = (sMax - sMin) * 0.08;
          tsm = C.chart(g, { x: 0, y: 4, w, h: h - 4 }, { x: { min: Math.max(sMin, -0.6) - pad, max: sMax + pad, label: 'Entropy rise, (s − s₁) / cₚ', fmt: v => v.toFixed(2) }, y: { min: Math.max(0, tMin * 0.92), max: tMax * 1.06, label: 'T / T₁ (1 = inlet)', fmt: v => v.toFixed(2) } }, th);
          const line = (pts, col, wd, active) => { C.series(g, tsm, pts.map(p => [p.s, p.T]), { color: col, width: wd, alpha: active ? 1 : 0.55 }); };
          line(F, th.metal, mode === 'rub' ? 3 : 2, mode === 'rub'); line(Rl, th.hot, mode === 'heat' ? 3 : 2, mode === 'heat');
          const f1 = C.fannoTs(1, Ma), r1 = C.rayTs(1, Ma), rTop = C.rayTs(1 / Math.sqrt(1.4), Ma);
          C.dot(g, tsm.X(f1.s), tsm.Y(f1.T), 5, th.metal); C.dot(g, tsm.X(r1.s), tsm.Y(r1.T), 5, th.hot);
          // M 1 sits at the most-entropy end of each line, so the space to its right is empty: label there, or to the left with a drop if the chart edge is near
          const m1Label = (txt, px, py, col, dy) => { g.font = '600 14px ' + th.fontUI; const tw = g.measureText(txt).width, fits = px + 12 + tw < tsm.R;
            C.text(g, txt, fits ? px + 12 : px - 12, fits ? py : py + dy, { th, align: fits ? 'left' : 'right', color: col, weight: 600, bg: C.rgba(th.surface, 0.85) }); };
          m1Label('rub · M 1', tsm.X(f1.s), tsm.Y(f1.T), th.ink2, 22);
          m1Label('heat · M 1', tsm.X(r1.s), tsm.Y(r1.T), C.isDark(th) ? th.hot : '#b93a00', -22);
          if (!sup) { g.save(); g.setLineDash([2, 3]); g.strokeStyle = th.hot; g.lineWidth = 1; g.beginPath(); g.moveTo(tsm.X(rTop.s), tsm.Y(rTop.T)); g.lineTo(tsm.X(rTop.s), tsm.Y(rTop.T) - 14); g.stroke(); g.restore(); if (w >= 520 && rTop.s > tsm.ix(tsm.L) && rTop.T < tsm.iy(tsm.T)) C.text(g, 'hottest: M 0.845', Math.min(tsm.R - 70, tsm.X(rTop.s)), tsm.Y(rTop.T) - 24, { th, align: 'center', color: th.ink2 }); }
          C.text(g, 'subsonic', tsm.L + 8, tsm.T + 14, { th, color: th.ink3 }); C.text(g, 'supersonic', tsm.L + 8, tsm.B - 14, { th, color: th.ink3 });
          // inlet and exit
          C.dot(g, tsm.X(0), tsm.Y(1), 6, th.ink, th.surface); C.text(g, 'in', tsm.X(0) + 10, tsm.Y(1) + 2, { th, color: th.ink, weight: 600 });
          const e = ductExit(Ma, mode, frac), pe = mode === 'rub' ? C.fannoTs(e.Me, Ma) : C.rayTs(e.Me, Ma);
          C.handle(g, tsm.X(pe.s), tsm.Y(pe.T), th); C.text(g, 'out', tsm.X(pe.s) + 12, tsm.Y(pe.T) - 12, { th, color: C.accentText(th), weight: 600 });
          if (showShock && sup) { const M2 = gas.shock(Ma).M2, p2 = C.fannoTs(M2, Ma); g.save(); g.setLineDash([6, 5]); g.strokeStyle = th.ink; g.lineWidth = 2; g.beginPath(); g.moveTo(tsm.X(0), tsm.Y(1)); g.lineTo(tsm.X(p2.s), tsm.Y(p2.T)); g.stroke(); g.restore();
            C.dot(g, tsm.X(p2.s), tsm.Y(p2.T), 6, th.good); C.text(g, 'normal shock: M ' + Ma.toFixed(2) + ' → ' + M2.toFixed(3) + ', Δs = ' + p2.s.toFixed(4) + ' cₚ', tsm.X(p2.s) - 10, tsm.Y(p2.T) - 16, { th, align: 'right', color: th.good, weight: 600, bg: C.rgba(th.surface, 0.85) }); }
        } });
        const undrag = C.drag(ts.cv, {
          pick: (x, y) => tsm ? 'e' : null,
          move: (id, x) => { // drag along the active line: map entropy position to a fraction
            const best = { d: 1e9, f: frac }; for (let k = (mode === 'heat' ? -50 : 0); k <= 100; k++) { const f = k / 100, e = ductExit(Ma, mode, f), p = mode === 'rub' ? C.fannoTs(e.Me, Ma) : C.rayTs(e.Me, Ma), d = Math.abs(tsm.X(p.s) - x); if (d < best.d) { best.d = d; best.f = f; } }
            frac = best.f; sF.set(frac, true); upd(); },
          key: (dx, dy, big) => { frac = Math.max(mode === 'heat' ? -0.5 : 0, Math.min(1, frac + (dx || dy) * (big ? 0.1 : 0.01))); sF.set(frac, true); upd(); }
        });
        C.ui.slider(S.ctl, { label: 'Start at Mach', min: 0.2, max: 3, step: 0.01, value: Ma, fmt: v => v.toFixed(2), marks: [{ v: 1, label: '1' }], onInput: v => { Ma = Math.abs(v - 1) < 0.02 ? (v < 1 ? 0.98 : 1.02) : v; upd(); } });
        C.ui.seg(S.ctl, { label: 'Do this to the pipe', options: [['rub', 'Rub'], ['heat', 'Heat']], value: mode, onChange: v => { mode = v; frac = Math.max(0, frac); sF.setLabel(v === 'rub' ? 'Pipe length, of the choking length' : 'Heat added, of the choking heat (left of 0 cools)'); sF.set(frac, true); upd(); } });
        const sF = C.ui.slider(S.ctl, { label: 'Pipe length, of the choking length', min: -0.5, max: 1, step: 0.01, value: frac, fmt: v => (mode === 'rub' && v < 0 ? 0 : Math.round(v * 100)) + '%', marks: [{ v: 0, label: '0' }], onInput: v => { frac = mode === 'rub' ? Math.max(0, v) : v; upd(); } });
        const shockT = C.ui.toggle(S.ctl, { label: 'Show the shock (Graduate)', value: false, onChange: v => { showShock = v; upd(); } });
        const cap = C.el('p', { class: 't8-small', 'aria-live': 'polite' }); S.ctl.appendChild(cap);
        const R = C.readouts(S.ctl, [{ key: 'Me', label: 'Exit Mach', unit: '', big: true }, { key: 'T', label: 'T / T₁', unit: '' }, { key: 'p', label: 'p / p₁', unit: '' }, { key: 'T0', label: 'T₀ / T₀₁', unit: '' }, { key: 'p0', label: 'p₀ / p₀₁', unit: '' }]);
        const bar = C.el('div', { class: 't10-room', role: 'meter', 'aria-label': 'Room left before choking', 'aria-valuemin': '0', 'aria-valuemax': '100' }, C.el('span', { class: 't10-room-l' }, 'Room left before choking'), C.el('div', { class: 't10-room-t' }, C.el('i')), C.el('b', {}, ''));
        S.ctl.appendChild(bar);
        function upd() {
          const e = ductExit(Ma, mode, frac), ch = Math.abs(e.Me - 1) < 0.005;
          R.Me.set(e.Me.toFixed(3), ch ? 'warn' : null); R.T.set(e.T.toFixed(3)); R.p.set(e.p.toFixed(3)); R.T0.set(e.T0.toFixed(3)); R.p0.set(e.p0.toFixed(3), e.p0 < 0.999 ? 'warn' : null);
          const room = Math.max(0, Math.min(1, e.room)); bar.querySelector('i').style.width = (room * 100).toFixed(0) + '%'; bar.querySelector('b').textContent = ch ? 'Choked' : Math.round(room * 100) + '%'; bar.setAttribute('aria-valuenow', String(Math.round(room * 100))); bar.classList.toggle('t10-choked', ch);
          shockT.el.style.display = Ma > 1 ? '' : 'none';
          cap.textContent = showShock && Ma > 1 ? 'Both lines keep mass flow fixed. The Fanno line also keeps energy; the Rayleigh line also keeps momentum. The only other state that keeps all three is the far side of a normal shock.' : ch ? 'Choked: the exit has reached Mach 1. Any more, and less air gets in.' : '';
          pipe.redraw(); ts.redraw();
          try { const st = ctx.stage && ctx.stage.get(); if (st && st.scene === 'duct' && st.params.shape === 'straight') ctx.stage.set({ Min: Ma, rough: mode === 'rub' ? frac : 0, heat: mode === 'heat' ? Math.max(0, frac) : 0 }); } catch (err) { /* stage optional */ }
        }
        upd();
        return { unmount() { undrag(); pipe.destroy(); ts.destroy(); } };
      }
    },
    't10-burner': {
      title: 'The price of burning fast', lv: 2,
      notice: ['Loss grows with the square of the Mach number where you burn: halve the speed, quarter the loss.', 'Push too fast and the flow cannot accept the heat at all: thermal choking.'],
      mount(el, ctx) {
        const gas = TF.gas; let Mb = 0.3, r = 2.08; const S = C.scaffold(el, 'stack');
        const solve = (M, rr) => { const a = gas.rayleigh(M), t = a.T0 * rr; if (t > 1) return { choke: true, max: 1 / a.T0 }; const M2 = t >= 1 - 1e-9 ? 1 : gas.M_from_T0(t, false); return { M2, loss: 1 - gas.rayleigh(M2).p0 / a.p0, approx: 0.7 * M * M * (rr - 1), max: 1 / a.T0 }; };
        const cv = C.canvas(S.vis, { ctx, h: w => w < 420 ? 230 : 240, label: 'Total pressure lost against the Mach number where you burn', draw(g, w, h, th) {
          const xs = C.logspace(0.02, 0.5, 200), pts = xs.map(M => { const s = solve(M, r); return s.choke ? null : [M, 100 * s.loss]; });
          const ymax = Math.max(1, ...pts.filter(Boolean).map(p => p[1])) * 1.15;
          const m = C.chart(g, { x: 0, y: 4, w, h: h - 4 }, { x: { min: 0.02, max: 0.5, log: true, label: 'Mach number where you burn', ticks: [0.02, 0.05, 0.1, 0.2, 0.5], fmt: v => String(v) }, y: { min: 0, max: ymax, label: 'Total pressure lost, %', fmt: v => v.toFixed(ymax < 5 ? 1 : 0) } }, th);
          const lastOk = pts.filter(Boolean).pop(); if (lastOk && lastOk[0] < 0.5) { g.fillStyle = C.rgba(th.warn, 0.08); g.fillRect(m.X(lastOk[0]), m.T, m.R - m.X(lastOk[0]), m.B - m.T); C.text(g, 'chokes', (m.X(lastOk[0]) + m.R) / 2, m.T + 14, { th, align: 'center', color: th.warn, weight: 600 }); }
          C.series(g, m, pts, { color: th.hot, width: 3 });
          C.series(g, m, M => 70 * M * M * (r - 1), { color: th.ink3, width: 1.5, dash: [5, 4], log: true, x0: 0.02, x1: lastOk ? lastOk[0] : 0.5 });
          C.text(g, 'dashed: the low-Mach formula', m.L + 8, m.T + 14, { th, color: th.ink2 });
          const s = solve(Mb, r); if (!s.choke) C.handle(g, m.X(Mb), m.Y(100 * s.loss), th);
        } });
        const sM = C.ui.slider(S.ctl, { label: 'Mach number where you burn', min: 0.02, max: 0.5, step: 0.001, log: true, value: Mb, fmt: v => v.toFixed(3), onInput: v => { Mb = v; upd(); } });
        const sR = C.ui.slider(S.ctl, { label: 'Total temperature ratio', min: 1, max: 3, step: 0.01, value: r, fmt: v => 'x ' + v.toFixed(2), onInput: v => { r = v; upd(); } });
        C.ui.chips(S.ctl, [{ label: 'Main combustor (Mach 0.05, x2.08)', M: 0.05, r: 2.08 }, { label: 'Burn straight out of the compressor (Mach 0.3, x2.08)', M: 0.3, r: 2.08 }, { label: 'Afterburner (Mach 0.25, x2.0)', M: 0.25, r: 2 }, { label: 'Too fast (Mach 0.4, x2.08)', M: 0.4, r: 2.08 }], c => { Mb = c.M; r = c.r; sM.set(Mb, true); sR.set(r, true); upd(); });
        const tag = C.ui.tag(S.ctl);
        const R = C.readouts(S.ctl, [{ key: 'M2', label: 'Exit Mach', unit: '' }, { key: 'loss', label: 'Total pressure lost', unit: '%', big: true }, { key: 'ap', label: 'By the low-Mach formula', unit: '%' }, { key: 'max', label: 'Largest ratio before choking', unit: '' }]);
        function upd() { const s = solve(Mb, r); R.max.set('x ' + s.max.toFixed(2));
          if (s.choke) { R.M2.set('1.000', 'warn'); R.loss.set('–', 'warn'); R.ap.set('–'); tag.set('Chokes: the flow cannot accept this much heat', 'warn'); }
          else { R.M2.set(s.M2.toFixed(3)); R.loss.set((100 * s.loss).toFixed(s.loss < 0.01 ? 2 : 1)); R.ap.set((100 * s.approx).toFixed(s.approx < 0.01 ? 2 : 1)); tag.set(s.loss < 0.01 ? 'Cheap: under 1% lost' : 'Costly: every per cent of total pressure lost here is thrust lost later', s.loss < 0.01 ? 'good' : null); }
          cv.redraw(); }
        upd();
        return { unmount() { cv.destroy(); } };
      }
    }
  },
  quiz: [
    { q: 'Subsonic air flows down a long, rough, insulated pipe of constant size. Along the pipe its Mach number:', lv: 2, options: [
      { t: 'Falls towards zero', why: 'That is the everyday instinct, and it is right for a sliding block, not for a gas.' },
      { t: 'Stays constant', why: 'Only without friction.' },
      { t: 'Rises towards 1', ok: true, why: 'Pressure and density fall, so the speed must rise to carry the same mass.' }] },
    { q: 'In that pipe (friction, no heat), which stays constant?', lv: 2, options: [
      { t: 'Total pressure', why: 'It falls: friction is loss.' },
      { t: 'Total temperature', ok: true, why: 'No heat and no work means the energy per kilogram is fixed.' },
      { t: 'Static temperature', why: 'It falls as the gas speeds up.' }] },
    { q: 'Heat is added to a subsonic flow in a constant-area duct with no friction. Its total pressure:', lv: 3, options: [
      { t: 'Rises, because energy was added', why: 'Energy rises; the ability to do work with pressure does not.' },
      { t: 'Is unchanged, because there is no friction', why: 'Heat addition to a moving gas has its own loss.' },
      { t: 'Falls', ok: true, why: 'And by more, the faster the gas is moving when heated.' }] },
    { q: 'Estimate the percentage loss of total pressure when the total temperature is doubled at Mach 0.1 (γ = 1.4).', lv: 3, numeric: { answer: 0.7, tol: 0.05, unit: '%' }, why: '(γ/2) M² (T02/T01 − 1) = 0.7 × 0.01 × 1 = 0.007, so 0.7%.' },
    { q: 'Why can friction alone never take a constant-area flow through Mach 1?', lv: 4, options: [
      { t: 'The pipe would melt', why: 'Not the reason.' },
      { t: 'Entropy on the Fanno line is greatest at Mach 1; going past would need entropy to fall', ok: true, why: 'The second law closes the road. The flow chokes.' },
      { t: 'Friction vanishes at Mach 1', why: 'It does not.' }] }
  ],
  selfTest() {
    const g = TF.gas, r3 = g.rayleigh(0.3), M2 = g.M_from_T0(r3.T0 * 2.081, false);
    return [
      { name: 't10: 4fL*/D at M 0.3', got: g.fanno(0.3).fLD, want: 5.2993, tol: 5e-4 },
      { name: 't10: 4fL*/D at M 2', got: g.fanno(2).fLD, want: 0.3050, tol: 5e-4 },
      { name: 't10: Rayleigh T0/T0* at M 0.3', got: r3.T0, want: 0.3469, tol: 5e-4 },
      { name: 't10: combustor exit Mach', got: M2, want: 0.5214, tol: 2e-3 },
      { name: 't10: combustor loss %', got: 100 * (1 - g.rayleigh(M2).p0 / r3.p0), want: 7.78, tol: 2e-3 },
      { name: 't10: thermal choking Mach for x2.081', got: g.bisect(M => g.rayleigh(M).T0 * 2.081 - 1, 0.1, 0.9), want: 0.373, tol: 2e-3 },
      { name: 't10: Fanno meets Rayleigh at shock state', got: C.fannoTs(g.shock(2).M2, 2).s, want: 0.0935, tol: 3e-3 },
      { name: 't10: rub to choking gives Mach 1', got: ductExit(0.3, 'rub', 1).Me, want: 1, tol: 1e-6 }
    ];
  }
});
