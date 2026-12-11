/* ===== Sim E: casting a single crystal (E1 step-through, E2 grain competition) ===== */
const CAST_STEPS = [
  ['Ceramic core', 'A ceramic core is moulded in the shape of the cooling passages. It will become the hollow inside the blade.'],
  ['Wax round the core', 'Wax is injected round the core, giving an exact wax copy of the blade.'],
  ['Assemble the tree', 'Wax blades are fixed to a "tree" with a starter block at the bottom and a spiral grain selector above it.'],
  ['Dip and sand', 'The tree is dipped in ceramic slurry and sanded, about 6–10 coats, building a thick shell.'],
  ['Lose the wax', 'The wax is steamed out: "lost wax". Only the shell and the core are left, with a blade-shaped hole between them.'],
  ['Fire the shell', 'The shell is fired so it is strong enough to hold molten metal.'],
  ['Melt and pour', 'Superalloy is melted and poured under vacuum into the mould, which is held above the alloy\'s melting point.'],
  ['Withdraw slowly', 'The mould is lowered out of the hot zone a few millimetres a minute. A front of solid metal rises from the chill plate; the spiral lets only one grain through.'],
  ['Knock out', 'The shell is knocked off and the core dissolved in hot caustic.'],
  ['Heat treat', 'Heat treatment within a few degrees of melting dissolves the γ′ and re-grows it as even cubes.'],
  ['Inspect', 'Etched for stray grains, X-rayed, crystal direction checked by X-ray diffraction (Laue), wall thickness by ultrasound.'],
  ['Finish', 'The root is ground, cooling holes are drilled by spark or laser, and the blade is coated.']
];
function blade2D(x, cx, top, ht, wd) { // simple blade silhouette path: airfoil + platform + root, bottom-up
  const w = wd, p = new Path2D();
  p.moveTo(cx - w * .32, top + ht * .62); p.bezierCurveTo(cx - w * .36, top + ht * .3, cx - w * .2, top + ht * .05, cx - w * .05, top); p.lineTo(cx + w * .26, top + ht * .02); p.bezierCurveTo(cx + w * .3, top + ht * .25, cx + w * .32, top + ht * .45, cx + w * .3, top + ht * .62);
  p.lineTo(cx + w * .5, top + ht * .62); p.lineTo(cx + w * .5, top + ht * .7); p.lineTo(cx + w * .22, top + ht * .7);
  for (let i = 0; i < 3; i++) { const y = top + ht * (.74 + i * .085); p.lineTo(cx + w * (.24 - i * .03), y); p.lineTo(cx + w * (.16 - i * .03), y + ht * .04); }
  p.lineTo(cx + w * .1, top + ht); p.lineTo(cx - w * .1, top + ht);
  for (let i = 2; i >= 0; i--) { const y = top + ht * (.74 + i * .085); p.lineTo(cx - w * (.16 - i * .03), y + ht * .04); p.lineTo(cx - w * (.24 - i * .03), y); }
  p.lineTo(cx - w * .22, top + ht * .7); p.lineTo(cx - w * .5, top + ht * .7); p.lineTo(cx - w * .5, top + ht * .62); p.closePath();
  return p;
}
function castSteps(host, ctx) {
  let i = 0, timer = 0;
  const cv = Canvas(host, w => Math.min(ctx.lab ? 360 : 280, Math.max(220, w * .55)), draw, 'Lost-wax casting, step by step');
  const nav = h('div', { cls: 'row' }); host.appendChild(nav);
  const prev = h('button', { cls: 'btn-os', 'aria-label': 'Previous step' }, ico('chevL') + 'Back'), next = h('button', { cls: 'btn-p' }, 'Next' + ico('chevR')), play = h('button', { cls: 'btn-os' }, ico('play') + 'Play all');
  const dots = h('div', { cls: 'chips scroll', style: 'flex:1;min-width:0' }); nav.append(prev, next, play);
  host.appendChild(dots);
  CAST_STEPS.forEach((s, k) => { const b = h('button', { cls: 'chip', 'aria-label': 'Step ' + (k + 1) + ': ' + s[0] }, String(k + 1)); b.onclick = () => go(k); dots.appendChild(b); });
  const txt = h('p', { cls: 'cap1', 'aria-live': 'polite', style: 'min-height:66px' }); host.appendChild(txt);
  prev.onclick = () => go(i - 1); next.onclick = () => go(i + 1);
  play.onclick = () => { if (timer) { clearInterval(timer); timer = 0; play.innerHTML = ico('play') + 'Play all'; return; } if (i >= 11) go(0); play.innerHTML = ico('pause') + 'Pause'; timer = setInterval(() => { if (!host.isConnected || i >= 11) { clearInterval(timer); timer = 0; play.innerHTML = ico('play') + 'Play all'; return; } go(i + 1); }, S.rm ? 4000 : 2600); };
  function go(k) { i = clamp(k, 0, 11); $$('.chip', dots).forEach((b, j) => b.setAttribute('aria-pressed', String(j === i))); prev.disabled = i === 0; next.disabled = i === 11; txt.innerHTML = `<b>${i + 1}. ${CAST_STEPS[i][0]}.</b> ${CAST_STEPS[i][1]}`; t0 = now(); anim(); }
  let t0 = 0;
  function anim() { cv.draw(); if (!S.rm && host.isConnected && now() - t0 < 1400) requestAnimationFrame(anim); }
  function draw(x, c) {
    const W = c.w, H = c.h, C = c.C, u = S.rm ? 1 : clamp((now() - t0) / 1200, 0, 1); x.clearRect(0, 0, W, H);
    const cx = W / 2, top = 24, ht = H - 60, wd = Math.min(W * .5, ht * .55);
    const shell = '#d8d2c4', wax = '#e8b56a', core = '#9a958c', metalHot = ramp(1400), metal = '#a8a49c';
    const bl = blade2D(x, cx, top, ht * .78, wd);
    const tree = i >= 2 && i <= 7;
    // chill plate / furnace backgrounds
    if (i >= 6 && i <= 7) { x.fillStyle = '#b87333'; x.fillRect(cx - wd * .7, top + ht * .98, wd * 1.4, 10); }
    if (i === 7 || i === 6) { const by = i === 7 ? top + ht * (.75 - .55 * u) : top + ht * .9; x.fillStyle = '#ff4f0022'; x.fillRect(16, top - 10, W - 32, by - top + 10); x.fillStyle = C.ink3; x.fillRect(16, by, cx - wd * .62 - 16, 6); x.fillRect(cx + wd * .62, by, W - 16 - cx - wd * .62, 6); x.font = '500 14px "Inter Tight",sans-serif'; x.fillStyle = C.ink2; x.textAlign = 'left'; x.fillText('hot zone', 20, top + 8); x.fillText('baffle', 20, by + 22); }
    // starter + selector for tree steps
    if (tree) { const sy = top + ht * .8; x.fillStyle = i < 4 ? wax : shell; x.fillRect(cx - wd * .3, sy + ht * .1, wd * .6, ht * .08); x.strokeStyle = i < 4 ? wax : shell; x.lineWidth = 8; x.beginPath(); for (let k = 0; k <= 4; k++) { const yy = sy + ht * .1 - k * ht * .025; x.lineTo(cx + (k % 2 ? 12 : -12), yy); } x.stroke(); }
    if (i >= 3 && i <= 7) { // shell
      const coats = i === 3 ? Math.round(1 + 7 * u) : 8; x.save(); x.lineJoin = 'round'; for (let k = coats; k >= 1; k--) { x.strokeStyle = k % 2 ? '#cfc8b8' : '#e3ddd0'; x.lineWidth = k * 2.4; x.stroke(bl); } x.restore();
      if (i === 5) { x.fillStyle = '#ff4f0030'; x.fill(bl); }
    }
    // the blade body
    if (i === 0) { x.save(); x.clip(bl); x.fillStyle = core; for (let k = 0; k < 4; k++) x.fillRect(cx - wd * .22 + k * wd * .12, top + 10, wd * .06, ht * .62); x.restore(); x.strokeStyle = C.ink3; x.setLineDash([4, 4]); x.lineWidth = 1; x.stroke(bl); x.setLineDash([]); }
    else if (i === 1 || i === 2 || i === 3) { x.globalAlpha = i === 1 ? u : 1; x.fillStyle = i === 3 ? '#e8b56a' : wax; x.fill(bl); x.globalAlpha = 1; }
    else if (i === 4 || i === 5) { x.fillStyle = C.sheet; x.fill(bl); if (i === 4) { x.save(); x.clip(bl); x.fillStyle = wax; x.globalAlpha = 1 - u; x.fill(bl); x.restore(); x.globalAlpha = 1; } }
    else if (i === 6) { x.save(); x.clip(bl); x.fillStyle = C.sheet; x.fill(bl); x.fillStyle = metalHot; const lv = top + ht * .78 * (1 - u); x.fillRect(0, lv, W, H); x.restore(); }
    else if (i === 7) { x.save(); x.clip(bl); const fr = top + ht * .78 * (1 - u * .9); x.fillStyle = metalHot; x.fillRect(0, 0, W, fr); x.fillStyle = metal; x.fillRect(0, fr, W, H); x.restore(); }
    else { x.fillStyle = metal; x.fill(bl); x.strokeStyle = C.ink3; x.lineWidth = 1; x.stroke(bl); }
    if (i === 0 || i === 1 || i === 2) { x.save(); x.clip(bl); x.fillStyle = core; x.globalAlpha = i === 0 ? 1 : .5; for (let k = 0; k < 4; k++) x.fillRect(cx - wd * .22 + k * wd * .12, top + 10, wd * .06, ht * .62); x.restore(); x.globalAlpha = 1; }
    if (i === 8) { x.fillStyle = '#d8d2c4'; for (let k = 0; k < 14; k++) { const a = k / 14 * 6.28, r = wd * (.55 + .5 * u); x.fillRect(cx + Math.cos(a) * r - 6, top + ht * .4 + Math.sin(a) * r * .8 - 4, 12, 8); } }
    if (i === 9) { x.fillStyle = '#ff4f00' + (u < 1 ? '40' : '28'); x.fillRect(16, top - 10, W - 32, ht + 20); x.fillStyle = metal; x.fill(bl); }
    if (i === 10) { x.save(); x.clip(bl); x.fillStyle = '#1b2230'; x.fill(bl); x.fillStyle = '#5a6578'; for (let k = 0; k < 4; k++) x.fillRect(cx - wd * .22 + k * wd * .12, top + 10, wd * .06, ht * .62); const sy = top + ht * .78 * u; x.fillStyle = '#ffffff40'; x.fillRect(0, sy - 3, W, 6); x.restore(); }
    if (i === 11) { x.save(); x.clip(bl); x.fillStyle = '#c9c2b4'; x.fill(bl); x.fillStyle = C.ink3; for (let k = 0; k < 9; k++) { x.beginPath(); x.arc(cx - wd * .3 + 6, top + 20 + k * ht * .06, 2.2, 0, 7); x.fill(); } x.restore(); x.strokeStyle = C.ink3; x.lineWidth = 1; x.stroke(bl); }
    x.font = '500 14px "JetBrains Mono",monospace'; x.fillStyle = C.ink3; x.textAlign = 'right'; x.fillText((i + 1) + ' / 12', W - 8, H - 8);
  }
  go(0);
  const rd = () => cv.draw(); rd.el = host; REDRAW.add(rd);
}
SIMS.steps = { t: 'Lost-wax casting in twelve steps', goal: 'Step through how a hollow single-crystal blade is made.', mini: 1, where: 'x10', kw: 'investment casting lost wax core shell', mount(host, ctx) { castSteps(host, ctx); } };

SIMS.cast = { t: 'Casting a single crystal', goal: 'Grow the blade from a chill plate, then let the pigtail choose one grain.', lab: 1, where: 'x4', data: 'Illustrative model: thresholds are teaching values, the physics is real. λ₁ = 900·G^−0.5·v^−0.25 µm [illustrative].', kw: 'single crystal casting grain selector pigtail withdrawal gradient stray grain freckle bridgman',
  how: `<p>A 160 × 220 grid. About 60 grains nucleate on the chill plate, each with a misorientation θ between 0° and 45° (grey level: best-aligned is lightest). Row by row each column inherits the grain below; at every boundary the better-aligned grain takes one column from the worse with probability <span class="eqi">p = clamp(0.5·(θ<sub>worse</sub> − θ<sub>better</sub>)/15°, 0, 0.6)</span>. The spiral selector's sideways steps cut off all but one. Defects: <b>stray grains</b> if G/v &lt; 0.4 (the liquid ahead of the front undercools), <b>freckles</b> if λ₁ &gt; 520 µm (slow and shallow: buoyant liquid channels), <b>corner strays</b> on the platform if v &gt; 9 mm/min.</p>`,
  mount(host, ctx) {
    const tabs = h('div', { cls: 'tabs' }), pane = h('div'); host.append(tabs, pane);
    let cur = 'e2'; [['e2', 'Grow the crystal'], ['e1', 'Twelve steps']].forEach(([k, n]) => { const b = h('button', { role: 'tab', 'aria-selected': String(k === cur) }, n); b.onclick = () => { cur = k; $$('button', tabs).forEach(x => x.setAttribute('aria-selected', String(x === b))); pane.innerHTML = ''; k === 'e1' ? castSteps(pane, ctx) : e2(); }; tabs.appendChild(b); });
    e2();
    function e2() {
      const NW = 160, NH = 220, st = { mode: 'sx', v: 3, G: 3, front: 0, play: 0, seed: 11 };
      const g = h('div', { cls: 'grid2' }); pane.appendChild(g); const L = h('div'), R = h('div'); g.append(L, R);
      const mrow = h('div', { cls: 'row cx' }); L.appendChild(mrow);
      segc(mrow, [['eq', 'Equiaxed'], ['ds', 'Directional'], ['sx', 'Single crystal']], st.mode, v => { st.mode = v; build(); });
      const cv = Canvas(L, w => Math.round(Math.min(ctx.lab ? 460 : 380, w * 1.1)), draw, 'Mould cross-section with grains growing upward');
      const cr = h('div', { cls: 'row cx' }); L.appendChild(cr);
      const pb = h('button', { cls: 'btn-p' }, ico('play') + 'Withdraw'), rb = h('button', { cls: 'btn-os' }, ico('reset') + 'New melt'); cr.append(pb, rb);
      const fs = slider(L, { label: 'Withdrawn', min: 0, max: 80, step: .5, value: 0, fmt: v => fmt(v, 0) + ' mm', on: v => { st.front = v / 80; stop(); show(); } });
      pb.onclick = () => { if (st.play) return stop(); if (st.front >= 1) st.front = 0; st.play = 1; pb.innerHTML = ico('pause') + 'Pause'; let last = now(); const step = () => { if (!st.play || !host.isConnected) return; const t = now(); st.front = Math.min(1, st.front + (t - last) / (S.rm ? 1500 : 6000)); last = t; fs.set(st.front * 80, true); show(); if (st.front < 1) requestAnimationFrame(step); else stop(); }; requestAnimationFrame(step); };
      function stop() { st.play = 0; pb.innerHTML = ico('play') + 'Withdraw'; }
      rb.onclick = () => { st.seed = (st.seed * 7 + 3) % 997; build(); };
      // right column: sliders, G-v map, readouts
      const ctl = h('div', { cls: 'ctl' }); R.appendChild(ctl);
      const vs = slider(ctl, { label: 'Withdrawal v', min: 1, max: 12, step: .5, value: st.v, fmt: v => fmt(v, 1) + ' mm/min', on: v => { st.v = v; build(); } });
      const gs = slider(ctl, { label: 'Gradient G', min: 1, max: 10, step: .5, value: st.G, fmt: v => fmt(v, 1) + ' K/mm', on: v => { st.G = v; build(); } });
      const map = Chart(R, { h: ctx.lab ? 260 : 220, x: { min: 1, max: 12, label: 'Withdrawal rate v, mm/min' }, y: { min: 1, max: 10, label: 'Gradient G, K/mm' }, aria: 'Safe casting window in G and v',
        readout: (x, y) => fmt(x, 1) + ' mm/min, ' + fmt(y, 1) + ' K/mm', onPtr: (x, y, t) => { if (t === 'down' || t === 'drag') { st.v = Math.round(clamp(x, 1, 12) * 2) / 2; st.G = Math.round(clamp(y, 1, 10) * 2) / 2; vs.set(st.v, true); gs.set(st.G, true); build(); } },
        draw: c => { const xs = []; for (let v = 1; v <= 12.01; v += .25) xs.push(v); c.clipOn();
          c.fillPoly(xs.map(v => [v, 0.4 * v]).concat([[12, 0], [1, 0]]), '#3f9cff22'); c.fillPoly(xs.map(v => [v, Math.pow(900 / 520, 2) / Math.sqrt(v)]).concat([[12, 0], [1, 0]]), '#3f9cff22'); c.fillPoly([[9, 0], [12, 0], [12, 11], [9, 11]], '#3f9cff18');
          c.line([[4, 1], [4, 10]], c.C.ink3, 1, [4, 4]); c.clipOff();
          c.label('stray grains', c.X(8.5), c.Y(2.2), c.C.ink2); c.label('freckles', c.X(1.2), c.Y(1.6), c.C.ink2); c.label('corners', c.X(9.2), c.Y(9.2), c.C.ink2); c.label('≤ 20 min →', c.X(4.2), c.Y(9.4), c.C.ink3); c.label('safe', c.X(4.6), c.Y(6.5), c.C.accT);
          c.dot(c.X(st.v), c.Y(st.G), 7, c.C.acc); } });
      const ro = readouts(R, [['n', 'Grains alive: chill → selector → blade'], ['th', 'Winner off axis'], ['lam', 'Arm spacing λ₁'], ['t', 'Withdrawal time'], ['gv', 'Cooling rate G·v']]);
      const verdict = h('p', { cls: 'cap1', 'aria-live': 'polite' }); R.appendChild(verdict);
      const ch = challenge(R, 'cast20', 'Cast a good single crystal in under 20 minutes of withdrawal.');
      predict(L, 'Take the spiral away (Directional). How many grains reach the blade?', ['one', 'about 5–10', 'all 60'], 1, 'Competitive growth buries the badly aligned grains, but several good ones survive side by side. That is a directionally solidified blade: boundaries only along the pull. Only the selector\'s sideways steps leave one.', 'cast1');
      // geometry
      const blade0 = 80;
      function inMould(r, c) {
        if (r < 24) return c >= 16 && c < 144;
        if (r < blade0) { if (st.mode !== 'sx') return c >= 44 && c < 116; const seg = Math.floor((r - 24) / 8), off = (seg % 2 ? 1 : -1) * 3; return c >= 75 + off && c < 85 + off; }
        if (r < 150) { const t = (r - blade0) / 70; const hw = 26 - 4 * t; return c >= 80 - hw && c < 80 + hw; }
        if (r < 168) return c >= 18 && c < 142;
        return c >= 50 && c < 110;
      }
      let grid, theta, nRows, counts, freck, defects, winTh;
      function build() {
        const rn = lnPrng(st.seed + 1); grid = new Int16Array(NW * NH).fill(-2); theta = []; freck = [];
        const d = XS.castDefects(st.G, st.v); defects = d;
        const newG = (th) => { theta.push(th == null ? rn() * 45 : th); return theta.length - 1; };
        if (st.mode === 'eq') { // nucleate everywhere: Voronoi from random seeds
          const seeds = []; for (let k = 0; k < 170; k++) { let r, c; do { r = Math.floor(rn() * NH); c = Math.floor(rn() * NW); } while (!inMould(r, c)); seeds.push([r, c, newG()]); }
          for (let r = 0; r < NH; r++) for (let c = 0; c < NW; c++) if (inMould(r, c)) { let b = 1e9, id = 0; for (const s of seeds) { const dd = (s[0] - r) * (s[0] - r) * 1.0 + (s[1] - c) * (s[1] - c); if (dd < b) { b = dd; id = s[2]; } } grid[r * NW + c] = id; }
        } else {
          const ids = []; for (let k = 0; k < 60; k++) ids.push(newG());
          for (let c = 0; c < NW; c++) if (inMould(0, c)) grid[c] = ids[Math.floor((c - 16) / 128 * 60)];
          for (let r = 1; r < NH; r++) {
            const row = new Int16Array(NW).fill(-2);
            for (let c = 0; c < NW; c++) if (inMould(r, c)) row[c] = grid[(r - 1) * NW + c] >= 0 ? grid[(r - 1) * NW + c] : -1;
            for (let pass = 0; pass < 2; pass++) { for (let c = 1; c < NW; c++) if (row[c] === -1 && row[c - 1] >= 0) row[c] = row[c - 1]; for (let c = NW - 2; c >= 0; c--) if (row[c] === -1 && row[c + 1] >= 0) row[c] = row[c + 1]; }
            // competitive growth at boundaries
            const nr = row.slice(); const start = rn() < .5 ? 1 : 2;
            for (let c = 0; c < NW - 1; c++) { const a = row[c], b = row[c + 1]; if (a < 0 || b < 0 || a === b) continue; const ta = theta[a], tb = theta[b]; const p = clamp(0.5 * Math.abs(ta - tb) / 15, 0, 0.6); if (rn() < p) { if (ta < tb) nr[c + 1] = a; else nr[c] = b; } }
            // defects
            if (r >= blade0 && d.stray && rn() < clamp(0.4 - st.G / st.v, 0.05, 0.4) * .6) { const cs = []; for (let c = 0; c < NW; c++) if (nr[c] >= 0) cs.push(c); if (cs.length) { const c0 = cs[Math.floor(rn() * cs.length)], id = newG(10 + rn() * 35); for (let c = c0; c < Math.min(NW, c0 + 3); c++) if (nr[c] >= 0) nr[c] = id; } }
            if (d.corner && r >= 150 && r < 152) { const id1 = newG(20 + rn() * 25), id2 = newG(20 + rn() * 25); for (let c = 18; c < 26; c++) nr[c] = id1; for (let c = 134; c < 142; c++) nr[c] = id2; }
            for (let c = 0; c < NW; c++) grid[r * NW + c] = nr[c];
          }
          if (d.freckle) { for (let k = 0; k < 4; k++) { const c = 60 + Math.floor(rn() * 40), r0 = blade0 + 10 + Math.floor(rn() * 60); for (let r = r0; r < Math.min(NH, r0 + 30 + rn() * 40); r += 3) freck.push([r, c + Math.round((rn() - .5) * 2)]); } }
        }
        const alive = r => { const s = new Set(); for (let c = 0; c < NW; c++) { const v = grid[r * NW + c]; if (v >= 0) s.add(v); } return s; };
        counts = st.mode === 'eq' ? null : [alive(2).size, alive(blade0 - 34).size, alive(blade0 - 1).size, alive(NH - 1)];
        const top = alive(NH - 1); const area = {}; for (let r = blade0; r < NH; r++) for (let c = 0; c < NW; c++) { const v = grid[r * NW + c]; if (v >= 0) area[v] = (area[v] || 0) + 1; }
        let best = null; for (const k in area) if (!best || area[k] > area[best]) best = k; winTh = best == null ? null : { id: +best, th: theta[best], n: Object.keys(area).length };
        show();
      }
      function draw(x, c) {
        if (!grid) return; const W = c.w, H = c.h, sc = Math.min(W / NW, H / NH), ox = (W - NW * sc) / 2, oy = (H - NH * sc) / 2; x.clearRect(0, 0, W, H);
        const img = x.createImageData(NW, NH), dd = img.data, fr = Math.round(st.front * NH), shellC = [70, 66, 60], lead = winTh ? winTh.id : -1;
        for (let r = 0; r < NH; r++) for (let cc = 0; cc < NW; cc++) { const k = ((NH - 1 - r) * NW + cc) * 4, v = grid[r * NW + cc]; let col;
          if (v < 0) col = null; else if (r >= fr) { const u = Math.min(1, (r - fr) / 60); col = [255, Math.round(236 - 90 * u), Math.round(170 - 130 * u)]; } else { const q = Math.min(2.999, theta[v] / 15), i0 = Math.floor(q), f = q - i0, A = OCOL[i0], B = OCOL[i0 + 1], dF = fr - r, gl = dF < 40 ? Math.pow(1 - dF / 40, 2) : 0; col = A.map((a, j) => Math.round(lerp(lerp(a, B[j], f), [255, 90, 30][j], gl * .85)));
            const nb = (rr, c2) => { if (rr < 0 || rr >= NH || c2 < 0 || c2 >= NW) return v; const w = grid[rr * NW + c2]; return w < 0 ? v : w; };
            if (nb(r, cc + 1) !== v || nb(r + 1, cc) !== v) col = v === lead || nb(r, cc + 1) === lead || nb(r + 1, cc) === lead ? (st.mode === 'sx' ? [255, 79, 0] : [24, 26, 30]) : [24, 26, 30]; }
          if (col) { dd[k] = col[0]; dd[k + 1] = col[1]; dd[k + 2] = col[2]; dd[k + 3] = 255; } else { dd[k + 3] = 0; } }
        for (const [r, cc] of freck) if (r < fr) { const k = ((NH - 1 - r) * NW + cc) * 4; dd[k] = 20; dd[k + 1] = 20; dd[k + 2] = 24; dd[k + 3] = 255; }
        const off = (draw.off || (draw.off = D_.createElement('canvas'))); off.width = NW; off.height = NH; off.getContext('2d').putImageData(img, 0, 0);
        x.fillStyle = 'rgb(' + shellC + ')'; x.beginPath(); x.roundRect ? x.roundRect(ox - 6, oy - 6, NW * sc + 12, NH * sc + 12, 10) : x.rect(ox - 6, oy - 6, NW * sc + 12, NH * sc + 12); x.fill();
        x.imageSmoothingEnabled = true; x.drawImage(off, ox, oy, NW * sc, NH * sc);
        x.fillStyle = '#b87333'; x.fillRect(ox - 4, oy + NH * sc + 4, NW * sc + 8, 8);
        const fy = oy + (NH - fr) * sc; x.strokeStyle = '#fff1d6'; x.lineWidth = 1.5; x.setLineDash([5, 4]); x.beginPath(); x.moveTo(ox, fy); x.lineTo(ox + NW * sc, fy); x.stroke(); x.setLineDash([]);
        x.font = '500 14px "Inter Tight",sans-serif'; x.fillStyle = '#f4f1ea'; x.textAlign = 'left';
        const lab = (t, r) => { const y = oy + (NH - r) * sc; x.fillStyle = '#000a'; const w = x.measureText(t).width; x.fillRect(ox + 2, y - 10, w + 8, 20); x.fillStyle = '#f4f1ea'; x.fillText(t, ox + 6, y + 5); };
        lab(st.mode === 'eq' ? 'mould cools from all sides' : 'chill plate', 8); if (st.mode === 'sx') lab('pigtail', 52); lab('blade', 120); if (fr < NH - 20) lab('liquid ~1,400 °C', NH - 10);
      }
      function show() {
        const d = defects, tmin = 80 / st.v, sx = st.mode === 'sx';
        ro.set('n', counts ? `${counts[0]} → ${counts[2]} → ${counts[3].size}` : 'hundreds, all over');
        ro.set('th', winTh && counts && counts[3].size === 1 ? fmt(winTh.th, 0) + '°' : '—'); ro.set('lam', fmt(d.lam) + ' µm'); ro.set('t', fmt(tmin, 0) + ' min'); ro.set('gv', fmt(st.G * st.v, 0) + ' K/min');
        const done = st.front >= .999, nTop = counts ? counts[3].size : 99;
        const bad = []; if (st.mode !== 'eq') { if (d.stray) bad.push('<b>stray grains</b>: G/v = ' + fmt(st.G / st.v, 2) + ' is below 0.4, so the liquid ahead of the front undercools and new grains nucleate'); if (d.freckle) bad.push('<b>freckles</b>: slow and shallow (λ₁ ' + fmt(d.lam) + ' µm) lets buoyant liquid channel upward'); if (d.corner) bad.push('<b>corner strays</b> on the platform: too fast for the overhangs'); }
        let v;
        if (!done) v = `Drag <b>Withdrawn</b> or press <b>Withdraw</b> to grow the casting.`;
        else if (st.mode === 'eq') v = 'Equiaxed: grains everywhere, boundaries facing the load in every direction. Fine for a cool part; weak in creep at 1,000 °C.';
        else if (st.mode === 'ds') v = `Directional: ${nTop} columnar grains, boundaries along the pull and none across it. ${bad.length ? 'But: ' + bad.join('; ') + '.' : 'Good DS casting.'}`;
        else v = bad.length ? 'Scrap. ' + bad.join('; ') + '.' : nTop === 1 ? `Good single crystal, ${fmt(winTh.th, 0)}° off axis (spec limit about 10–15° [approx]) in ${fmt(tmin, 0)} min.${tmin > 20 ? ' Now do it faster.' : ''}` : `${nTop} grains got through: try a new melt.`;
        verdict.innerHTML = v;
        if (done && sx && !bad.length && nTop === 1 && winTh.th <= 15 && tmin <= 20) ch.done('A clean single crystal in under 20 minutes.');
        cv.draw(); map.draw();
      }
      const rd = () => { cv.draw(); map.draw(); }; rd.el = host; REDRAW.add(rd);
      build(); if (!ctx.lab) { st.front = 0; fs.set(0, true); show(); }
    }
  }
};

/* grain orientation tints: 0°, 15°, 30°, 45° off axis */
const OCOL = [[61, 143, 138], [199, 154, 62], [138, 90, 140], [93, 111, 138]];
/* ===== Sim H: NDT, find the crack ===== */
const NDT_TOOLS = { fpi: ['Fluorescent penetrant', 1, 'Whole part under violet light: surface-breaking cracks glow.'], ec: ['Eddy current', 4, 'Sweep the coil: a crack makes the trace loop.'], ut: ['Ultrasound', 3, 'Sweep the probe: echoes from front wall, back wall and anything between.'], xr: ['X-ray', 5, 'One shot: a shadow picture of thickness and density.'] };
const NDT_PARTS = [
  { n: 'Titanium fan-blade root', brief: 'Dovetail root, coated with dry-film lubricant. Look for fatigue cracks.', mat: 'Ti-6Al-4V (σ = 5.8×10⁵ S/m, sound 6,100 m/s)', sig: 5.8e5, shape: 'root', coat: 1, thick: 20,
    fl: [{ x: .36, y: .62, a: 1.2, d: 0, kind: 'surface fatigue crack', len: .1, see: { fpi: 'coat', ec: 1, ut: .6, xr: 0 } }], reject: 1,
    why: 'A 1.2 mm surface crack under the dry-film lubricant. Eddy current sees through the film. Penetrant cannot enter a crack painted over: strip the coating first. Ultrasound (angle beam) can find it, less reliably. X-ray misses tight cracks.' },
  { n: 'Nickel disc bore', brief: 'Bore section of an HP disc, 30 mm thick. Look for anything inside.', mat: 'Nickel alloy (sound 5,800 m/s)', sig: 7.7e5, shape: 'bore', thick: 30,
    fl: [{ x: .55, y: .45, a: 0.5, d: 12, kind: 'subsurface inclusion at 12 mm depth', len: .03, see: { fpi: 0, ec: 0, ut: 1, xr: 0 } }], reject: 1,
    why: 'A 0.5 mm inclusion 12 mm down. Only ultrasound reaches it: penetrant needs an opening, eddy currents die out within a millimetre, and 0.5 mm is under 2% of 30 mm for X-ray.' },
  { n: 'Cast turbine blade', brief: 'Hollow single-crystal blade. Check the cooling passages and walls.', mat: 'Single-crystal nickel', sig: 7.7e5, shape: 'blade', thick: 2,
    fl: [{ x: .44, y: .38, a: 3, d: 1, kind: 'shifted core: thin wall', len: .12, see: { fpi: 0, ec: 0, ut: .9, xr: 1 } }, { x: .58, y: .55, a: 4, d: 1, kind: 'blocked cooling passage', len: .1, see: { fpi: 0, ec: 0, ut: 0, xr: 1 } }], reject: 1,
    why: 'A shifted core (thin wall) and a blocked passage. X-ray shows both as density changes; ultrasound measures the thin wall but cannot see a blocked channel. Surface methods see nothing wrong.' },
  { n: 'Disc bolt hole', brief: 'Bolt hole in a disc web. Corner cracks start here.', mat: 'Nickel alloy', sig: 7.7e5, shape: 'hole', thick: 12,
    fl: [{ x: .5, y: .5, a: 0.5, d: 0, kind: '0.5 mm corner crack in the bolt hole', len: .04, see: { fpi: .4, ec: 1, ut: .3, xr: 0 } }], reject: 1,
    why: 'A 0.5 mm corner crack: below penetrant\'s reliable size (a₅₀ ≈ 0.8 mm). A rotating eddy-current probe inside the hole is the standard. Delta 1288 (1996) was a drilling-damaged bolt hole in a titanium fan hub that penetrant missed.' },
  { n: 'Composite fan blade', brief: 'Carbon/epoxy fan blade after a bird strike. Surface looks fine.', mat: 'CFRP (sound through thickness ≈ 3,000 m/s)', sig: 0, shape: 'comp', thick: 15,
    fl: [{ x: .48, y: .35, a: 25, d: 4, kind: 'delamination 4 mm deep', len: .14, see: { fpi: 0, ec: 0, ut: 1, xr: .15 } }], reject: 1,
    why: 'A delamination between plies. Ultrasound (a C-scan) sees it as an early echo; a tap test sounds dull there. Eddy currents need a conductor; X-ray barely sees a gap parallel to the beam.' }
];
const NDT_CLEAN = 0; // every part here has a flaw; the learner still decides
SIMS.ndt = { t: 'NDT: find the crack', goal: 'Five parts, four tools, a time budget. Find the flaw, then sentence the part.', lab: 1, where: 'x12', data: 'POD curves are illustrative: POD(a) = 1/(1+exp(−(ln a − ln a₅₀)/s)).', kw: 'non destructive testing penetrant eddy current ultrasound x-ray pod a90/95 inspection',
  how: `<p>Each tool has its own physics view and its own blind spots. Every sweep over a flaw rolls against the probability of detection <span class="eqi">POD(a) = 1/(1 + exp(−(ln a − ln a₅₀)/s))</span> with (a₅₀, s): penetrant (0.8 mm, 0.35), eddy current (0.4 mm, 0.30), ultrasound (0.6 mm, 0.35); X-ray sees about 2% of section thickness. Eddy-current skin depth <span class="eqi">δ = 1/√(πfμ₀σ)</span>; ultrasound depth = v·t/2.</p>`,
  mount(host, ctx) {
    const st = { round: 0, tool: 'ec', mins: 12, hits: [], marks: [], seen: {}, fpi: 0, xr: 0, strip: 0, f: 2e6, done: 0, score: 0, log: [] };
    const top = h('div', { cls: 'row cx' }); host.appendChild(top);
    const head = h('p', { cls: 'cap1', 'aria-live': 'polite' }); host.appendChild(head);
    const g = h('div', { cls: 'grid2' }); host.appendChild(g); const L = h('div'), R = h('div'); g.append(L, R);
    const tray = h('div', { cls: 'chips cx' }); L.appendChild(tray);
    Object.keys(NDT_TOOLS).forEach(k => { const b = h('button', { cls: 'chip', 'data-k': k }, NDT_TOOLS[k][0] + ` <span style="color:var(--s-ink-3)">${NDT_TOOLS[k][1]} min</span>`); b.onclick = () => pick(k); tray.appendChild(b); });
    const mk = h('button', { cls: 'chip', 'aria-pressed': 'false' }, ico('pin') + 'Mark a flaw'); tray.appendChild(mk);
    mk.onclick = () => { st.mark = !st.mark; mk.setAttribute('aria-pressed', String(!!st.mark)); tip.textContent = st.mark ? 'Tap the part where you think the flaw is. Tap a mark again to remove it.' : NDT_TOOLS[st.tool][2]; };
    const bench = Canvas(L, w => Math.round(Math.min(ctx.lab ? 380 : 300, w * .7)), drawBench, 'Inspection bench with the part');
    const tip = h('p', { cls: 'cap1' }); L.appendChild(tip);
    const act = h('div', { cls: 'row cx' }); L.appendChild(act);
    const inst = Canvas(R, ctx.lab ? 220 : 180, drawInst, 'Instrument display');
    const fsl = slider(R, { label: 'EC frequency', min: 5, max: 6.78, step: .01, value: Math.log10(2e6), fmt: v => fmt(Math.pow(10, v) / 1e6, 2) + ' MHz', on: v => { st.f = Math.pow(10, v); upd(); } });
    const ro = readouts(R, [['m', 'Minutes left', 1], ['d', 'Skin depth δ'], ['r', 'Round']]);
    const sent = h('div', { cls: 'row' }); R.appendChild(sent);
    const pass = h('button', { cls: 'btn-os' }, 'Pass the part'), rej = h('button', { cls: 'btn-p' }, 'Reject the part'); sent.append(pass, rej);
    const res = h('div', { 'aria-live': 'polite' }); R.appendChild(res);
    pass.onclick = () => sentence(0); rej.onclick = () => sentence(1);
    const P = () => NDT_PARTS[st.round];
    let probe = null, stroke = null, trace = [], ascan = null, fpiT = 0;
    function pick(k) { if (st.done) return; st.tool = k; st.mark = false; mk.setAttribute('aria-pressed', 'false'); $$('.chip[data-k]', tray).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === k))); tip.textContent = NDT_TOOLS[k][2]; act.innerHTML = '';
      if (k === 'fpi') { const b = h('button', { cls: 'btn-p' }, 'Apply penetrant and develop (1 min)'); b.onclick = () => { if (!spend(1)) return; st.fpi = 1; fpiT = now(); roll('fpi'); anim(); }; act.appendChild(b); if (P().coat && !st.strip) { const s2 = h('button', { cls: 'btn-os' }, 'Strip the coating (2 min)'); s2.onclick = () => { if (!spend(2)) return; st.strip = 1; s2.remove(); toast('Coating stripped: penetrant can reach the surface now.'); bench.draw(); }; act.appendChild(s2); } }
      if (k === 'xr') { const b = h('button', { cls: 'btn-p' }, 'Take a radiograph (5 min)'); b.onclick = () => { if (!spend(5)) return; st.xr = 1; roll('xr'); bench.draw(); inst.draw(); }; act.appendChild(b); }
      fsl.el.style.display = k === 'ec' ? '' : 'none'; inst.draw(); upd(); }
    function spend(m) { if (st.mins < m) { toast('Not enough inspection minutes left. Sentence the part.'); return false; } st.mins -= m; upd(); return true; }
    function pod(tool, f) { const s = f.see[tool]; if (!s) return 0; if (s === 'coat') return st.strip ? XS.pod(f.a, .8, .35) : 0; if (tool === 'xr') return f.a / P().thick > .02 ? .95 * s : .05; const pp = XS.POD[tool]; let p = XS.pod(f.a, pp[0], pp[1]) * s; if (tool === 'ec' && f.d > 0) { const dl = XS.skin(st.f, P().sig || 1) * 1e3; p *= Math.exp(-f.d / dl); } return p; }
    function roll(tool) { P().fl.forEach((f, i) => { const p = pod(tool, f), hit = Math.random() < p; st.log.push([tool, f.a, hit ? 1 : 0, p]); if (hit) st.seen[tool + i] = 1; }); }
    function anim() { bench.draw(); if (host.isConnected && now() - fpiT < 1600) requestAnimationFrame(anim); }
    const toPart = p => [(p.x - bx) / bw, (p.y - by) / bh]; let bx = 0, by = 0, bw = 1, bh = 1;
    bench.cv.addEventListener('pointerdown', e => { if (st.done) return; const p = bench.pos(e), q = toPart(p);
      if (st.mark) { const j = st.marks.findIndex(m => Math.hypot((m[0] - q[0]) * bw, (m[1] - q[1]) * bh) < 18); if (j >= 0) st.marks.splice(j, 1); else if (q[0] > 0 && q[0] < 1 && q[1] > 0 && q[1] < 1) st.marks.push(q); bench.draw(); return; }
      if (st.tool === 'ec' || st.tool === 'ut') { if (!spend(NDT_TOOLS[st.tool][1])) return; stroke = { tool: st.tool, rolled: {} }; trace = []; try { bench.cv.setPointerCapture(e.pointerId); } catch (_) {} move(p); } });
    bench.cv.addEventListener('pointermove', e => { const p = bench.pos(e); probe = p; if (stroke) move(p); else bench.draw(); });
    bench.cv.addEventListener('pointerup', () => { stroke = null; bench.draw(); });
    bench.cv.addEventListener('pointerleave', () => { if (!stroke) { probe = null; bench.draw(); } });
    function move(p) { probe = p; const q = toPart(p), part = P(); let sigv = 0, depth = null, off = q[0] < 0 || q[0] > 1 || q[1] < 0 || q[1] > 1;
      part.fl.forEach((f, i) => { const d = Math.hypot((f.x - q[0]) * bw, (f.y - q[1]) * bh); if (d < 22 + f.len * bw * .5) { if (!(i in stroke.rolled)) { const pp = pod(stroke.tool, f), hit = Math.random() < pp; stroke.rolled[i] = hit; st.log.push([stroke.tool, f.a, hit ? 1 : 0, pp]); if (hit) st.seen[stroke.tool + i] = 1; } if (stroke.rolled[i]) { sigv = Math.max(sigv, 1 - d / (22 + f.len * bw * .5)); depth = f.d; } } });
      if (stroke.tool === 'ec') trace.push(off ? [0.6, -0.15] : [sigv * Math.cos(sigv * 3) * .8, sigv * .9 + (Math.random() - .5) * .03]);
      else ascan = { off, sig: sigv, depth, thick: part.thick, v: part.shape === 'comp' ? 3000 : part.shape === 'root' ? 6100 : 5800 };
      if (trace.length > 200) trace.shift(); bench.draw(); inst.draw(); }
    function drawBench(x, c) {
      const W = c.w, H = c.h, C = c.C, part = P(); x.clearRect(0, 0, W, H);
      const viol = st.fpi && st.tool === 'fpi', film = st.xr && st.tool === 'xr'; x.fillStyle = viol ? '#120c24' : film ? '#0e1117' : C.tile; x.fillRect(0, 0, W, H);
      bw = Math.min(W - 40, H * 1.3); bh = H - 40; bx = (W - bw) / 2; by = 20;
      const X = u => bx + u * bw, Y = v => by + v * bh, mg = x.createLinearGradient(bx, by, bx + bw, by + bh), mc = viol ? ['#2a2140', '#3e3360'] : film ? ['#3a404c', '#9aa2b0'] : part.shape === 'comp' ? ['#3a3f48', '#1d2127'] : ['#e4dfd6', '#8f8a80'];
      mg.addColorStop(0, mc[1]); mg.addColorStop(.5, mc[0]); mg.addColorStop(1, mc[1]); x.fillStyle = mg; x.strokeStyle = C.ink3; x.lineWidth = 1.5; x.beginPath();
      if (part.shape === 'root') { x.moveTo(X(.36), Y(0)); x.quadraticCurveTo(X(.5), Y(-.03), X(.64), Y(0)); x.lineTo(X(.62), Y(.3)); x.lineTo(X(.8), Y(.36)); x.lineTo(X(.8), Y(.44)); x.lineTo(X(.62), Y(.48)); x.quadraticCurveTo(X(.86), Y(.78), X(.78), Y(1)); x.lineTo(X(.22), Y(1)); x.quadraticCurveTo(X(.14), Y(.78), X(.38), Y(.48)); x.lineTo(X(.2), Y(.44)); x.lineTo(X(.2), Y(.36)); x.lineTo(X(.38), Y(.3)); x.closePath(); }
      else if (part.shape === 'bore') { x.rect(X(.08), Y(.1), bw * .84, bh * .8); }
      else if (part.shape === 'blade') { x.moveTo(X(.2), Y(.9)); x.bezierCurveTo(X(.15), Y(.4), X(.35), Y(.08), X(.55), Y(.06)); x.bezierCurveTo(X(.8), Y(.1), X(.85), Y(.5), X(.8), Y(.9)); x.closePath(); }
      else if (part.shape === 'hole') { x.rect(X(.05), Y(.1), bw * .9, bh * .8); }
      else { x.moveTo(X(.25), Y(.95)); x.bezierCurveTo(X(.15), Y(.5), X(.3), Y(.05), X(.6), Y(.03)); x.lineTo(X(.78), Y(.08)); x.bezierCurveTo(X(.7), Y(.4), X(.72), Y(.7), X(.75), Y(.95)); x.closePath(); }
      x.fill(); x.stroke();
      if (part.shape === 'hole') { [.25, .5, .75].forEach(u => { x.fillStyle = C.tile; x.beginPath(); x.arc(X(u), Y(.5), bh * .14, 0, 7); x.fill(); x.stroke(); }); }
      if (part.shape === 'bore') { x.fillStyle = C.ink3; x.font = '500 14px "Inter Tight",sans-serif'; x.textAlign = 'center'; x.fillText('bore surface', X(.5), Y(.97)); }
      if (part.shape === 'blade') { x.strokeStyle = st.xr && st.tool === 'xr' ? '#8890a0' : '#00000022'; x.lineWidth = 6; [.38, .5, .62].forEach(u => { x.beginPath(); x.moveTo(X(u), Y(.18)); x.lineTo(X(u), Y(.82)); x.stroke(); }); }
      if (part.coat && !st.strip) { x.fillStyle = '#5a5f6a66'; x.fill(); }
      if (part.shape === 'comp' && !viol) { x.strokeStyle = '#00000018'; x.lineWidth = 1; for (let k = 0; k < 18; k++) { x.beginPath(); x.moveTo(X(.2 + k * .035), Y(.95)); x.lineTo(X(.35 + k * .025), Y(.05)); x.stroke(); } }
      // tool views
      if (viol) { const dev = clamp((now() - fpiT) / 1400, 0, 1); part.fl.forEach((f, i) => { if (st.seen['fpi' + i]) { x.strokeStyle = `rgba(182,255,60,${dev})`; x.lineWidth = 3; x.shadowColor = '#b6ff3c'; x.shadowBlur = 10 * dev; x.beginPath(); x.moveTo(X(f.x - f.len / 2), Y(f.y)); x.lineTo(X(f.x + f.len / 2), Y(f.y + .02)); x.stroke(); x.shadowBlur = 0; } }); if (dev < 1) { x.fillStyle = C.ink2; x.fillRect(X(.1), by + bh - 8, bw * .8 * dev, 4); } }
      if (st.xr && st.tool === 'xr') part.fl.forEach((f, i) => { if (st.seen['xr' + i]) { x.fillStyle = f.kind.includes('blocked') ? '#c8ccd4' : '#14161a'; x.beginPath(); x.ellipse(X(f.x), Y(f.y), f.len * bw * .5, 8, 0, 0, 7); x.fill(); } });
      if (st.done) part.fl.forEach(f => { x.strokeStyle = '#ff4f00'; x.lineWidth = 2; x.setLineDash([4, 3]); x.beginPath(); x.ellipse(X(f.x), Y(f.y), f.len * bw * .5 + 12, 16, 0, 0, 7); x.stroke(); x.setLineDash([]); x.font = '600 14px "Inter Tight",sans-serif'; const t = f.kind, w = x.measureText(t).width; const lx = clamp(X(f.x) - w / 2, 4, W - w - 4), ly = Y(f.y) - 28; x.fillStyle = C.sheet + 'e6'; x.fillRect(lx - 4, ly - 11, w + 8, 22); x.fillStyle = C.accT; x.textAlign = 'left'; x.fillText(t, lx, ly + 5); });
      st.marks.forEach(m => { x.strokeStyle = '#ff4f00'; x.lineWidth = 2.5; x.beginPath(); x.arc(X(m[0]), Y(m[1]), 12, 0, 7); x.stroke(); x.beginPath(); x.moveTo(X(m[0]) - 5, Y(m[1])); x.lineTo(X(m[0]) + 5, Y(m[1])); x.moveTo(X(m[0]), Y(m[1]) - 5); x.lineTo(X(m[0]), Y(m[1]) + 5); x.stroke(); });
      if (probe && (st.tool === 'ec' || st.tool === 'ut') && !st.mark && !st.done) { x.strokeStyle = stroke ? '#ff4f00' : C.ink2; x.lineWidth = 2; x.beginPath(); x.arc(probe.x, probe.y, 16, 0, 7); x.stroke(); }
    }
    function drawInst(x, c) {
      const W = c.w, H = c.h, C = c.C; x.clearRect(0, 0, W, H); x.fillStyle = '#0d1014'; x.fillRect(0, 0, W, H); x.font = '500 14px "JetBrains Mono",monospace'; x.fillStyle = '#f4f1eab0'; x.textAlign = 'left';
      if (st.tool === 'ec') { x.fillText('impedance plane', 10, 20); const cx = W / 2, cy = H / 2 + 10, s = Math.min(W, H) * .42; x.strokeStyle = '#ffffff22'; x.beginPath(); x.moveTo(cx - s, cy); x.lineTo(cx + s, cy); x.moveTo(cx, cy - s); x.lineTo(cx, cy + s); x.stroke(); x.strokeStyle = '#ff9a3c'; x.lineWidth = 2; x.beginPath(); trace.forEach((p, i) => { const X = cx + p[0] * s, Y = cy - p[1] * s; i ? x.lineTo(X, Y) : x.moveTo(X, Y); }); x.stroke(); x.fillStyle = '#f4f1ea80'; x.fillText('crack → loop up · lift-off → sideways', 10, H - 10); }
      else if (st.tool === 'ut') { x.fillText('A-scan', 10, 20); const a = ascan, y0 = H - 26, x0 = 12, x1 = W - 12; x.strokeStyle = '#ffffff22'; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y0); x.stroke(); if (a && !a.off) { const pk = (u, amp) => { const X = x0 + u * (x1 - x0); x.lineTo(X - 4, y0); x.lineTo(X, y0 - amp * (H - 60)); x.lineTo(X + 4, y0); }; x.strokeStyle = '#8fd0ff'; x.lineWidth = 2; x.beginPath(); x.moveTo(x0, y0); pk(.06, .95); if (a.sig > 0) pk(.06 + .8 * (a.depth / a.thick), .25 + .6 * a.sig); pk(.86, a.sig > 0.4 && a.depth > 2 ? .35 : .75); x.lineTo(x1, y0); x.stroke(); x.fillStyle = '#f4f1eab0'; x.fillText('front', x0 + .03 * (x1 - x0), y0 + 18); x.fillText('back wall', x0 + .78 * (x1 - x0), y0 + 18); if (a.sig > 0) { x.fillStyle = '#ffd9a0'; const t = 2 * a.depth / 1e3 / a.v * 1e6; x.fillText('echo at ' + fmt(t, 1) + ' µs → ' + fmt(a.depth, 0) + ' mm', x0 + 60, 42); } } else { x.fillStyle = '#f4f1ea80'; x.fillText('press and sweep over the part', 10, 44); } }
      else if (st.tool === 'fpi') { x.fillText('penetrant', 10, 20); x.fillStyle = '#f4f1ea80'; x.fillText('dye creeps into open cracks', 10, 44); x.fillText('(like water up a paper towel)', 10, 64); if (P().coat && !st.strip) { x.fillStyle = '#ffd9a0'; x.fillText('coating seals the surface', 10, 92); } }
      else { x.fillText('radiograph', 10, 20); x.fillStyle = '#f4f1ea80'; x.fillText('thicker or denser = lighter', 10, 44); x.fillText('resolves about 2% of thickness', 10, 64); x.fillText('= ' + fmt(P().thick * .02, 1) + ' mm here', 10, 84); }
    }
    function sentence(rejd) {
      if (st.done) return; st.done = 1; const part = P(), right = rejd === part.reject, found = part.fl.filter(f => st.marks.some(m => Math.hypot((m[0] - f.x) * bw, (m[1] - f.y) * bh) < 30 + f.len * bw * .5)).length;
      if (right) st.score++;
      res.innerHTML = `<p class="cap1"><b>${right ? 'Right call' : 'Wrong call'}.</b> ${part.why} You marked ${found} of ${part.fl.length} flaw${part.fl.length > 1 ? 's' : ''}.</p><div class="row"></div>`;
      const nb = h('button', { cls: 'btn-p' }, st.round < 4 ? 'Next part' + ico('chevR') : 'See the results' + ico('chevR')); $('.row', res).appendChild(nb); nb.onclick = () => st.round < 4 ? round(st.round + 1) : final();
      bench.draw(); upd();
    }
    function round(k) { Object.assign(st, { round: k, mins: 12, marks: [], seen: {}, fpi: 0, xr: 0, strip: 0, done: 0, mark: false }); trace = []; ascan = null; res.innerHTML = ''; head.innerHTML = `<b>Part ${k + 1} of 5: ${P().n}.</b> ${P().brief} <span style="color:var(--s-ink-3)">${P().mat}</span>`; pick(st.tool); bench.draw(); inst.draw(); upd(); }
    function upd() { ro.set('m', String(st.mins)); ro.set('d', P().sig ? fmt(XS.skin(st.f, P().sig) * 1e3, 2) + ' mm' : 'non-conductor'); ro.set('r', (st.round + 1) + ' / 5'); }
    function final() {
      g.style.display = 'none'; top.innerHTML = ''; head.innerHTML = `<b>${st.score} of 5 parts sentenced correctly.</b> Each dot below is one of your sweeps over a flaw: found (top) or missed (bottom).`;
      const ch = Chart(host, { h: 260, x: { min: .1, max: 30, log: true, label: 'Flaw size a, mm', ticks: [.1, .3, 1, 3, 10, 30] }, y: { min: 0, max: 1, label: 'Probability of detection' }, aria: 'Probability of detection curves with your sweeps',
        draw: c => { [['fpi', '#8f897e', 'penetrant'], ['ec', '#ff4f00', 'eddy current'], ['ut', '#3f9cff', 'ultrasound']].forEach(([k, col, n]) => { const pp = XS.POD[k], pts = []; for (let i = 0; i <= 80; i++) { const a = .1 * Math.pow(300, i / 80); pts.push([a, XS.pod(a, pp[0], pp[1])]); } c.line(pts, col, 2); const a9 = XS.a90(pp[0], pp[1]); c.dot(c.X(a9), c.Y(.9), 4, col); c.label(n + ' a₉₀ ' + fmt(a9, 1), c.X(a9) + 6, c.Y(.9) + (k === 'ec' ? -16 : k === 'ut' ? 16 : 34), col); });
          c.line([[.1, .9], [30, .9]], c.C.ink3, 1, [4, 4]); st.log.filter(l => l[0] !== 'xr').forEach((l, i) => c.dot(c.X(l[1] * (1 + (i % 5 - 2) * .03)), c.Y(l[2] ? .97 : .03), 4, l[2] ? c.C.acc : c.C.ink3)); } });
      host.appendChild(h('div', {}, `<p class="cap1"><b>a₉₀/₉₅</b> is the crack size a method finds 90% of the time, with 95% confidence. Lifing assumes a crack just smaller than this is always there, and sets the inspection interval so it cannot grow to failure between two looks.</p>
        <p class="cap1"><b>Real cases.</b> United 232, Sioux City 1989: a hard-alpha inclusion in a titanium fan disc grew a fatigue crack that inspections missed (NTSB AAR-90/06). Delta 1288, Pensacola 1996: a drilling-damaged bolt hole in a titanium fan hub, missed by penetrant (NTSB AAR-98/01). Southwest 1380, 2018: fan-blade root fatigue; led to repeat ultrasonic and eddy-current inspections (NTSB AAR-19/03).</p>`));
      const again = h('button', { cls: 'btn-os' }, ico('reset') + 'Play again'); host.appendChild(again); again.onclick = () => { host.innerHTML = ''; SIMS.ndt.mount(host, ctx); };
      if (st.score >= 4) { XST.sims.ndt = 1; saveX(); }
    }
    const rd = () => { bench.draw(); inst.draw(); }; rd.el = host; REDRAW.add(rd);
    round(0);
  }
};
