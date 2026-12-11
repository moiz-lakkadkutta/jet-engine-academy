/* ===== minis: small interactives inside the lessons ===== */
function miniCanvasLoop(host, cv, fn) { let run = 1; const tick = () => { if (!host.isConnected || !run) return; fn(); cv.draw(); if (!S.rm) requestAnimationFrame(tick); }; requestAnimationFrame(tick); return () => run = 0; }
const MC = { ni: '#b9b4aa', al: '#ff9a3c', dark: '#2a2e35' };

/* x1: three crystal cells */
SIMS.cells = { t: 'Three ways to stack atoms', goal: 'Drag to turn each cell. Slide a layer to see which stacking slips easily.', mini: 1, where: 'x1', kw: 'fcc hcp bcc crystal structure slip systems unit cell',
  mount(host) {
    const CELLS = {
      fcc: { n: 'FCC', who: 'nickel, aluminium', slip: '12 easy slip systems', pts: [] },
      hcp: { n: 'HCP', who: 'cold titanium', slip: '3 easy (basal) slip systems', pts: [] },
      bcc: { n: 'BCC', who: 'hot titanium, iron', slip: 'many, but none close-packed', pts: [] } };
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) { CELLS.fcc.pts.push([i, j, k]); CELLS.bcc.pts.push([i, j, k]); }
    [[.5, .5, 0], [.5, .5, 1], [.5, 0, .5], [.5, 1, .5], [0, .5, .5], [1, .5, .5]].forEach(p => CELLS.fcc.pts.push(p)); CELLS.bcc.pts.push([.5, .5, .5]);
    for (const z of [0, 1]) { CELLS.hcp.pts.push([.5, .5, z]); for (let a = 0; a < 6; a++) CELLS.hcp.pts.push([.5 + .5 * Math.cos(a * Math.PI / 3), .5 + .5 * Math.sin(a * Math.PI / 3), z]); }
    [[.5 + .29, .5, .5], [.5 - .145, .5 + .25, .5], [.5 - .145, .5 - .25, .5]].forEach(p => CELLS.hcp.pts.push(p));
    let cur = 'fcc', yaw = .6, pitch = .35, slide = 0;
    const row = h('div', { cls: 'row' }); host.appendChild(row);
    const sg = segc(row, [['fcc', 'FCC'], ['hcp', 'HCP'], ['bcc', 'BCC']], cur, v => { cur = v; slide = 0; upd(); });
    const sb = h('button', { cls: 'btn-os' }, 'Slide the top layer'); row.appendChild(sb);
    const cv = Canvas(host, 240, draw, 'Rotatable crystal cell');
    const cap = h('p', { cls: 'cap1', 'aria-live': 'polite' }); host.appendChild(cap);
    sb.onclick = () => { const t0 = now(); const go = () => { slide = S.rm ? 1 : clamp((now() - t0) / 700, 0, 1); cv.draw(); if (slide < 1) requestAnimationFrame(go); }; go(); };
    let drag = null; cv.cv.addEventListener('pointerdown', e => { drag = cv.pos(e); try { cv.cv.setPointerCapture(e.pointerId); } catch (_) {} });
    cv.cv.addEventListener('pointermove', e => { if (!drag) return; const p = cv.pos(e); yaw += (p.x - drag.x) * .01; pitch = clamp(pitch + (p.y - drag.y) * .01, -1.2, 1.2); drag = p; cv.draw(); });
    cv.cv.addEventListener('pointerup', () => drag = null);
    function draw(x, c) {
      const W = c.w, H = c.h, s = Math.min(W, H) * .42, C = c.C; x.clearRect(0, 0, W, H);
      const cell = CELLS[cur], top = cur === 'hcp' ? 1 : 1, prj = p => { let [a, b, z] = [p[0] - .5, p[1] - .5, p[2] - .5]; if (p[2] >= top - .01) a += slide * (cur === 'fcc' ? .35 : cur === 'hcp' ? .5 : .2); const X = a * Math.cos(yaw) - b * Math.sin(yaw), Yd = a * Math.sin(yaw) + b * Math.cos(yaw); const Y = -z * Math.cos(pitch) + Yd * Math.sin(pitch), D = Yd * Math.cos(pitch) + z * Math.sin(pitch); return [W / 2 + X * s, H / 2 + Y * s, D]; };
      // cell edges
      x.strokeStyle = C.line; x.lineWidth = 1; if (cur !== 'hcp') { const E = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]]; for (const z of [0, 1]) { x.beginPath(); E.forEach((p, i) => { const q = prj([p[0], p[1], z * (1 - 1e-3)]); i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); }); x.closePath(); x.stroke(); } E.forEach(p => { const a = prj([p[0], p[1], 0]), b = prj([p[0], p[1], .999]); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }); }
      const pts = cell.pts.map(p => [prj(p), p]).sort((a, b) => a[0][2] - b[0][2]), r = s * .085, nn = cur === 'fcc' ? .71 : cur === 'bcc' ? .87 : .51, AC = { fcc: '#9fb1c4', hcp: '#8fa3b8', bcc: '#a8afb8' }[cur];
      x.lineWidth = Math.max(2, s * .03); x.strokeStyle = C.ink3; cell.pts.forEach((p, i) => cell.pts.forEach((q, j) => { if (j <= i) return; const d = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); if (d < nn) { const A = prj(p), B = prj(q); x.beginPath(); x.moveTo(A[0], A[1]); x.lineTo(B[0], B[1]); x.stroke(); } }));
      pts.forEach(([q, p]) => { const g = x.createRadialGradient(q[0] - r * .3, q[1] - r * .3, r * .1, q[0], q[1], r); const top = p[2] >= .99; g.addColorStop(0, '#ffffff'); g.addColorStop(1, top && slide > 0 ? '#ff7a3d' : AC); x.fillStyle = g; x.beginPath(); x.arc(q[0], q[1], r, 0, 7); x.fill(); });
    }
    function upd() { const c = CELLS[cur]; cap.innerHTML = `<b>${c.n}</b> (${c.who}): <b>${c.slip}</b>. ${cur === 'fcc' ? 'Many dense planes in many directions: it bends before it breaks. That is why nickel and aluminium are ductile.' : cur === 'hcp' ? 'Dense layers, but few directions to slide in: titanium is strong, a little choosy about how it bends.' : 'Slightly looser packing: atoms can slide, but it takes more effort, and hot iron and titanium switch to it.'}`; cv.draw(); }
    upd(); const rd = () => cv.draw(); rd.el = host; REDRAW.add(rd);
  } };

/* x1: bubble raft with a gliding dislocation */
SIMS.raft = { t: 'The ruck in the carpet', goal: 'Drag across the crystal to push a dislocation through it.', mini: 1, where: 'x1', kw: 'dislocation bubble raft slip edge dislocation',
  mount(host) {
    let p = -3, whole = 0; const NX = 14, NY = 10;
    const cv = Canvas(host, 260, draw, 'Raft of atoms with an edge dislocation');
    const row = h('div', { cls: 'row' }); host.appendChild(row);
    const ro = readouts(host, [['s', 'Stress needed', 1]]); const cap = h('p', { cls: 'cap1', 'aria-live': 'polite' }); host.appendChild(cap);
    const b1 = h('button', { cls: 'btn-os' }, ico('reset') + 'Reset'), b2 = h('button', { cls: 'btn-os' }, 'Slide the whole plane at once'); row.append(b1, b2);
    b1.onclick = () => { p = -3; whole = 0; upd(); }; b2.onclick = () => { whole = 1; p = -3; const t0 = now(); const go = () => { whole = 1 + (S.rm ? 1 : clamp((now() - t0) / 900, 0, 1)); upd(); if (whole < 2) requestAnimationFrame(go); }; go(); };
    let drag = 0; cv.cv.addEventListener('pointerdown', e => { drag = 1; whole = 0; try { cv.cv.setPointerCapture(e.pointerId); } catch (_) {} mv(e); }); cv.cv.addEventListener('pointermove', e => { if (drag) mv(e); }); cv.cv.addEventListener('pointerup', () => drag = 0);
    function mv(e) { const q = cv.pos(e); p = clamp((q.x / cv.w) * (NX + 6) - 3, -3, NX + 2); upd(); }
    function draw(x, c) {
      const W = c.w, H = c.h, a = Math.min(W / (NX + 1.5), H / (NY * .87 + 1.4)), ox = (W - NX * a) / 2 + a / 2, oy = H - a * .8, C = c.C; x.clearRect(0, 0, W, H);
      const half = NY / 2, sh = whole ? (whole - 1) : 0;
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const up = j >= half; let u = 0;
        if (up) u = whole ? sh : 0.5 - Math.atan((i - p) / 1.1) / Math.PI;
        const X = ox + (i + (j % 2) * .5 + u) * a, Y = oy - j * a * .87; x.fillStyle = up ? (whole ? '#ff9a3c' : '#d9d3c7') : '#8f897e'; x.beginPath(); x.arc(X, Y, a * .44, 0, 7); x.fill(); }
      x.strokeStyle = C.acc; x.setLineDash([5, 4]); x.lineWidth = 1.5; const yS = oy - (half - .5) * a * .87; x.beginPath(); x.moveTo(8, yS); x.lineTo(W - 8, yS); x.stroke(); x.setLineDash([]);
      if (!whole && p > -1 && p < NX) { const X = ox + (p + .5) * a, Y = yS; x.strokeStyle = C.acc; x.lineWidth = 3; x.beginPath(); x.moveTo(X - 9, Y + 2); x.lineTo(X + 9, Y + 2); x.moveTo(X, Y + 2); x.lineTo(X, Y - 16); x.stroke(); }
      x.font = '500 14px "Inter Tight",sans-serif'; x.fillStyle = C.ink2; x.textAlign = 'left'; x.fillText('slip plane', 8, yS - 8);
    }
    function upd() { const doneS = !whole && p >= NX + 1; ro.set('s', whole ? 'about 1,000×' : '×1 (easy)');
      cap.innerHTML = whole ? 'Sliding a whole plane at once means breaking every bond across it together: roughly a thousand times the stress real metals need.' : p < -1 ? 'Drag from left to right across the crystal.' : doneS ? 'Through and out: the top half has moved one atom spacing. A one-atom step on the surface, made one bond at a time.' : 'Only the bonds at the ruck (the ⊥ mark, an extra half-plane) are stretched. Push the ruck and it glides.'; cv.draw(); }
    upd(); const rd = () => cv.draw(); rd.el = host; REDRAW.add(rd);
  } };

/* x1: Hall-Petch dial */
SIMS.hallpetch = { t: 'Hall-Petch dial', goal: 'Shrink the grains and watch the strength. Then heat it.', mini: 1, where: 'x1', kw: 'hall petch grain size yield strength creep coble',
  mount(host) {
    const st = { d: 50, hot: 0 };
    const g = h('div', { cls: 'grid2' }); host.appendChild(g); const L = h('div'), R = h('div'); g.append(L, R);
    const cv = Canvas(L, 220, draw, 'Micrograph with grains of the chosen size');
    const row = h('div', { cls: 'row' }); L.appendChild(row); segc(row, [[0, 'Cold'], [1, '1,000 °C']], 0, v => { st.hot = +v; upd(); });
    slider(L, { label: 'Grain size', min: 1, max: 500, log: 1, value: st.d, fmt: v => fmt(v, v < 10 ? 1 : 0) + ' µm', on: v => { st.d = v; upd(); } });
    const ch = Chart(R, { h: 230, x: { min: 1, max: 500, log: true, label: 'Grain size, µm', ticks: [1, 10, 100, 500] }, y: { min: 0, max: 1, label: 'relative', fmt: () => '' }, aria: 'Strength or creep rate against grain size',
      draw: c => { const pts = []; for (let i = 0; i <= 60; i++) { const d = Math.pow(500, i / 60); pts.push([d, val(d)]); } c.line(pts, c.C.acc, 2.5); c.dot(c.X(st.d), c.Y(val(st.d)), 6, c.C.acc); c.text(st.hot ? 'creep rate (relative)' : 'yield strength (relative)', c.w - c.pad.r - 4, c.pad.t + 10, c.C.ink2, 'right', '500 14px "Inter Tight",sans-serif'); } });
    const ro = readouts(R, [['v', 'Yield strength', 1], ['c', 'Hot creep rate vs 100 µm']]);
    predict(host, 'Smaller grains make hot metal…', ['stronger', 'weaker'], 1, 'Hot, grain boundaries are where atoms diffuse and grains slide, so more boundary means faster creep (rate ∝ 1/d² to 1/d³). That is why blades lose their boundaries altogether.', 'hp1');
    function val(d) { return st.hot ? Math.min(1, Math.pow(1 / d, 2.5) / Math.pow(1, 2.5)) * 1 : (XS.hallPetch(d, 300, 0.75) - 300) / (XS.hallPetch(1, 300, 0.75) - 300); }
    let seeds = [], Feff = 2500, ASP = .5; function mkSeeds() { ASP = cv.h / cv.w; const rn = lnPrng(5), n0 = Math.pow(2500 / st.d, 2) * ASP, n = clamp(Math.round(n0), 3, 260); Feff = st.d * Math.sqrt(n / ASP); seeds = []; for (let i = 0; i < n; i++) seeds.push([rn(), rn() * ASP, .35 + rn() * .5]); }
    function draw(x, c) {
      const W = c.w, H = c.h; if (!draw.img || draw.w !== W || draw.n !== seeds.length || (draw.d !== st.d && seeds.length < 260)) { const s = 3, w = Math.ceil(W / s), hh = Math.ceil(H / s), id = x.createImageData(w, hh), sc = 1 / w; for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) { let b = 9, b2 = 9, l = 0; const u = i * sc, v = j * sc; for (const p of seeds) { const d = (p[0] - u) ** 2 + (p[1] - v) ** 2; if (d < b) { b2 = b; b = d; l = p[2]; } else if (d < b2) b2 = d; } const edge = Math.sqrt(b2) - Math.sqrt(b) < 1.3 * sc; const k = (j * w + i) * 4, g = edge ? 50 : Math.round(120 + l * 120); id.data[k] = g; id.data[k + 1] = g - 3; id.data[k + 2] = g - 8; id.data[k + 3] = 255; } const oc = D_.createElement('canvas'); oc.width = w; oc.height = hh; oc.getContext('2d').putImageData(id, 0, 0); draw.img = oc; draw.w = W; draw.n = seeds.length; draw.d = st.d; }
      x.imageSmoothingEnabled = true; x.drawImage(draw.img, 0, 0, W, H); const t = 'field ≈ ' + (Feff >= 1000 ? fmt(Feff / 1000, 1) + ' mm' : fmt(Feff) + ' µm') + ' wide'; x.font = '500 14px "JetBrains Mono",monospace'; const tw = x.measureText(t).width; x.fillStyle = '#000a'; x.fillRect(6, H - 28, tw + 12, 22); x.fillStyle = '#f4f1ea'; x.textAlign = 'left'; x.fillText(t, 12, H - 12);
    }
    function upd() { mkSeeds(); ro.set('v', fmt(XS.hallPetch(st.d, 300, 0.75)) + ' MPa'); ro.set('c', '×' + sig(Math.pow(100 / st.d, 2.5), 2)); cv.draw(); ch.draw(); }
    upd(); const rd = () => { cv.draw(); ch.draw(); }; rd.el = host; REDRAW.add(rd);
  } };

/* x3: recipe card */
SIMS.recipe = { t: 'Recipe card', goal: 'Tap an element to see its job.', mini: 1, where: 'x3', kw: 'cmsx-4 pwa 1484 composition rhenium tantalum alloying elements',
  mount(host) {
    const JOB = { Ni: 'The base: the γ sea and half of every γ′ cube.', Cr: 'Fights oxidation and hot corrosion (forms chromia).', Co: 'Widens the heat-treatment window between γ′ solvus and melting.', Mo: 'Strengthens γ and slows diffusion.', W: 'Strengthens γ and slows diffusion. Heavy.', Ta: 'Builds γ′; also strengthens it.', Re: 'The star: slows diffusion in γ dramatically. Rare and costly; too much makes brittle TCP phases.', Al: 'Builds γ′ (Ni₃Al) and grows the protective alumina skin.', Ti: 'Builds γ′.', Hf: 'Helps castability and oxide adhesion.' };
    const COL = { Ni: '#8f897e', Re: '#ff4f00', Al: '#ff9a3c', Ta: '#ffd9a0', Ti: '#ffd9a0', W: '#5a5f6a', Mo: '#5a5f6a', Cr: '#8fd0ff', Co: '#3f9cff', Hf: '#fff1d6' };
    let al = 'cmsx4', sel = 'Re';
    const row = h('div', { cls: 'row' }); host.appendChild(row); segc(row, [['cmsx4', 'CMSX-4 (ρ 8.70)'], ['pwa1484', 'PWA 1484 (ρ 8.95)']], al, v => { al = v; upd(); });
    const bar = h('div', { style: 'display:flex;height:44px;border-radius:10px;overflow:hidden;margin:8px 0' }); host.appendChild(bar);
    const chips = h('div', { cls: 'chips' }); host.appendChild(chips); const out = h('p', { cls: 'cap1', 'aria-live': 'polite' }); host.appendChild(out);
    function upd() { const w = Object.assign({}, XS.ALLOYS[al]); const tot = Object.values(w).reduce((a, b) => a + b, 0); w.Ni = 100 - tot; const ks = ['Ni', 'Co', 'Cr', 'W', 'Ta', 'Re', 'Al', 'Mo', 'Ti', 'Hf'].filter(k => w[k] > 0);
      bar.innerHTML = ''; chips.innerHTML = ''; ks.forEach(k => { const s = h('button', { style: `flex:${w[k]} 0 0;background:${COL[k]};border:0;min-width:3px;outline:${k === sel ? '3px solid var(--s-ink)' : 'none'};outline-offset:-3px`, 'aria-label': k + ' ' + w[k] + '%' }); s.onclick = () => { sel = k; upd(); }; bar.appendChild(s); const b = h('button', { cls: 'chip', 'aria-pressed': String(k === sel) }, `<b>${k}</b> ${fmt(w[k], w[k] < 1 ? 1 : 1)}%`); b.onclick = () => { sel = k; upd(); }; chips.appendChild(b); });
      out.innerHTML = `<b>${sel} · ${fmt(w[sel] || 0, 1)} wt%.</b> ${JOB[sel]}`; }
    upd();
  } };

/* x13: four slow killers */
SIMS.killers = { t: 'Four slow killers', goal: 'Tap each card.', mini: 1, where: 'x13', kw: 'oxidation hot corrosion type i type ii rafting cmas sulfidation',
  mount(host) {
    const K = [['Oxidation', 'The aluminium reservoir runs dry. Alumina keeps growing until the alloy under it has too little Al left to heal it; then fast, flaky oxides take over.', 'ox'],
      ['Hot corrosion', 'Salt from sea air plus sulfur from fuel make molten sulfate that dissolves the oxide. Worst in two bands: about 650–800 °C (Type II) and 800–950 °C (Type I), not at the very hottest.', 'hc'],
      ['Rafting', 'Under stress at high temperature the γ′ cubes merge into plates. Creep speeds up. (Try it on the stage at the Cubes level.)', 'raft'],
      ['CMAS', 'Sand, dust and volcanic ash melt at about 1,200–1,250 °C into glass that soaks into the TBC and cracks it on cooling.', 'cmas']];
    const g = h('div', { cls: 'four', style: 'grid-template-columns:repeat(auto-fit,minmax(150px,1fr))' }); host.appendChild(g);
    K.forEach(k => { const d = h('button', { cls: 'kill', style: 'text-align:left;background:var(--tile);border-radius:10px;padding:10px 12px;border:1px solid transparent;font:400 14px/20px var(--f-ui);color:var(--s-ink-2)', 'aria-expanded': 'false' }, `<b style="display:block;color:var(--s-ink);font:600 16px/22px var(--f-ui)">${k[0]}</b><span class="kv"></span><span class="kt" hidden>${k[1]}</span>`); g.appendChild(d);
      const cv = Canvas($('.kv', d), 70, (x, c) => kdraw(x, c, k[2], d.open ? (S.rm ? 1 : clamp((now() - d.t0) / 1500, 0, 1)) : 0), k[0]);
      d.onclick = () => { d.open = !d.open; d.t0 = now(); d.setAttribute('aria-expanded', String(d.open)); $('.kt', d).hidden = !d.open; d.style.borderColor = d.open ? 'var(--accent)' : 'transparent'; const an = () => { cv.draw(); if (d.open && now() - d.t0 < 1600 && !S.rm) requestAnimationFrame(an); }; an(); }; });
    function kdraw(x, c, t, u) { const W = c.w, H = c.h; x.clearRect(0, 0, W, H);
      if (t === 'ox') { x.fillStyle = '#b9b4aa'; x.fillRect(0, 30, W, 40); x.fillStyle = '#e9e5dc'; x.fillRect(0, 30 - 6 - u * 10, W, 6 + u * 10); if (u > .7) { x.fillStyle = '#7a5a3a'; for (let i = 0; i < 8; i++) x.fillRect(i * W / 8 + 4, 14 - (u - .7) * 20, W / 10, 8); } x.fillStyle = '#ff9a3c' + Math.round((1 - u) * 200 + 40).toString(16).padStart(2, '0'); for (let i = 0; i < 20; i++) x.fillRect((i * 37) % W, 40 + (i * 13) % 26, 3, 3); }
      else if (t === 'hc') { x.fillStyle = '#b9b4aa'; x.fillRect(0, 30, W, 40); x.fillStyle = '#e9e5dc'; x.fillRect(0, 24, W, 6); x.fillStyle = '#8fd0ffaa'; for (let i = 0; i < 6; i++) { const r = 4 + u * 7; x.beginPath(); x.arc(15 + i * W / 6, 26, r, 0, 7); x.fill(); } if (u > .5) { x.fillStyle = '#3a3f48'; for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(15 + i * W / 6, 32, (u - .5) * 16, 0, Math.PI); x.fill(); } } }
      else if (t === 'raft') { x.fillStyle = MC.dark; x.fillRect(0, 0, W, H); x.fillStyle = MC.ni; for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) { const w = lerp(16, W / 8 + 2, u), hh = lerp(16, 10, u); x.fillRect(i * W / 8 + (W / 8 - w) / 2, 6 + j * 22 + (22 - hh) / 2, w, hh); } }
      else { x.fillStyle = '#e9e5dc'; for (let i = 0; i < 16; i++) x.fillRect(i * W / 16, 14, W / 16 - 2, 46); x.fillStyle = '#c9a35a'; x.fillRect(0, 6, W, 8); x.fillStyle = '#c9a35acc'; for (let i = 0; i < 16; i++) x.fillRect(i * W / 16 + W / 16 - 3, 14, 2, 46 * u); if (u > .8) { x.strokeStyle = '#3a3f48'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, 40); for (let i = 0; i < 8; i++) x.lineTo(i * W / 7, 40 + (i % 2 ? 6 : -6)); x.stroke(); } } }
  } };

/* x5: TGO clock */
SIMS.tgo = { t: 'TGO clock', goal: 'Set the bond-coat temperature and watch the oxide grow towards spallation.', mini: 1, where: 'x5', data: 'Parabolic growth h = √(k_p t), k_p Arrhenius with Q ≈ 300 kJ/mol [illustrative]; spall at about 6 µm.', kw: 'thermally grown oxide tgo alumina parabolic spallation coating life',
  mount(host) {
    const st = { T: 1000, t: 5000 };
    slider(host, { label: 'Bond coat', min: 900, max: 1150, step: 5, value: st.T, fmt: v => fmt(v) + ' °C', on: v => { st.T = v; upd(); } });
    slider(host, { label: 'Hours run', min: 10, max: 50000, log: 1, value: st.t, fmt: v => fmt(v) + ' h', on: v => { st.t = v; upd(); } });
    const ch = Chart(host, { h: 220, x: { min: 0, max: 30000, label: 'Hours at temperature' }, y: { min: 0, max: 10, label: 'TGO thickness, µm' }, aria: 'Oxide thickness against hours',
      draw: c => { const pts = []; for (let i = 0; i <= 80; i++) { const t = i / 80 * 30000; pts.push([t, XS.tgoThick(st.T, t) * 1e6]); } c.line([[0, 6], [30000, 6]], c.C.ink3, 1, [5, 4]); c.label('spalls ≈ 6 µm', c.X(500), c.Y(6) - 12, c.C.ink2); c.clipOn(); c.line(pts, c.C.acc, 2.5); c.clipOff(); const L = XS.tgoLife(st.T); if (L < 30000) c.dot(c.X(L), c.Y(6), 6, c.C.acc, 1); c.dot(c.X(Math.min(st.t, 30000)), c.Y(Math.min(10, XS.tgoThick(st.T, st.t) * 1e6)), 6, c.C.acc); } });
    const ro = readouts(host, [['h', 'TGO now'], ['L', 'Coating life', 1], ['d', '+30 °C would give']]);
    function upd() { const L = XS.tgoLife(st.T); ro.set('h', fmt(XS.tgoThick(st.T, st.t) * 1e6, 1) + ' µm'); ro.set('L', fmt(L) + ' h'); ro.set('d', fmt(XS.tgoLife(st.T + 30)) + ' h'); ch.draw(); }
    upd(); const rd = () => ch.draw(); rd.el = host; REDRAW.add(rd);
  } };

/* x13: diagnose the blade */
SIMS.diagnose = { t: 'Diagnose the blade', goal: 'Six returned blades. Name the cause; we show the fix.', mini: 1, where: 'x13', kw: 'failure analysis oxidation sulfidation creep spallation cmas thermal fatigue',
  mount(host) {
    const CA = ['Oxidation', 'Hot corrosion', 'Creep', 'TBC spallation', 'CMAS attack', 'Thermal-mechanical fatigue'];
    const B = [[0, 'Tip notch: the tip is eaten back, edges ragged and grey.', 'More Al/Cr or an aluminide coating; tip caps.', 'tip'],
      [1, 'Blisters and scale low on the airfoil, near the platform, on an engine that flies by the sea.', 'Cleaner fuel, compressor washes, a chromia-rich coating.', 'low'],
      [2, 'Tip rubbed and the blade measurably longer than when new.', 'Lower the metal temperature (cooling, TBC) or a stronger alloy.', 'long'],
      [3, 'A bare patch of metal at the leading edge where the white coat has flaked off.', 'Control TGO growth (cooler bond coat), better bond coat.', 'spall'],
      [4, 'Glassy brown deposits on the pressure side after desert operation.', 'CMAS-resistant topcoat (e.g. gadolinium zirconate); washes.', 'glass'],
      [5, 'A fine crack running from a cooling hole on the leading edge.', 'Reshape the holes, reduce thermal gradients.', 'hole']];
    const list = h('div'); host.appendChild(list); let score = 0, done = 0; const tot = h('p', { cls: 'cap1', 'aria-live': 'polite' });
    B.forEach((b, i) => { const card = h('div', { style: 'display:grid;grid-template-columns:86px 1fr;gap:12px;align-items:start;padding:10px 0;border-bottom:1px solid var(--s-line)' }); list.appendChild(card);
      const pic = h('div'); card.appendChild(pic); const right = h('div', {}, `<p class="cap1" style="margin:0 0 6px"><b>${i + 1}.</b> ${b[1]}</p><div class="chips"></div><p class="cap1 fx" aria-live="polite"></p>`); card.appendChild(right);
      Canvas(pic, 120, (x, c) => bladePic(x, c, b[3]), 'Blade condition ' + (i + 1));
      CA.forEach((n, j) => { const bt = h('button', { cls: 'chip' }, n); bt.onclick = () => { if (bt.disabled) return; const ok = j === b[0]; bt.classList.add(ok ? 'ok' : 'no'); if (ok) { $$('.chip', right).forEach(x => x.disabled = true); $('.fx', right).innerHTML = `<b>Yes: ${n}.</b> Fix: ${b[2]}`; done++; if (!right.tried) score++; if (done === 6) tot.innerHTML = `<b>${score} of 6 first time.</b> ${score >= 5 ? 'A good eye.' : 'Each mechanism has a favourite place and temperature: look where it is, not just what it looks like.'}`; } else { right.tried = 1; $('.fx', right).innerHTML = j === 0 && b[0] === 1 ? 'Close: but oxidation is worst at the hottest spot. This is low and cooler: sea salt.' : 'Not this one. Look at where on the blade it is.'; } }; $('.chips', right).appendChild(bt); }); });
    host.appendChild(tot);
    function bladePic(x, c, t) { const W = c.w, H = c.h, C = c.C; x.clearRect(0, 0, W, H); const p = new Path2D(); p.moveTo(W * .25, H * .92); p.bezierCurveTo(W * .15, H * .5, W * .3, H * .1, W * .5, H * .06); p.lineTo(W * .78, H * .08); p.bezierCurveTo(W * .72, H * .4, W * .75, H * .7, W * .78, H * .92); p.closePath();
      x.fillStyle = t === 'spall' || t === 'glass' ? '#e9e5dc' : '#b9b4aa'; x.fill(p); x.strokeStyle = C.ink3; x.lineWidth = 1; x.stroke(p);
      if (t === 'tip') { x.fillStyle = C.tile; x.beginPath(); x.moveTo(W * .5, H * .04); x.lineTo(W * .62, H * .2); x.lineTo(W * .72, H * .06); x.fill(); }
      if (t === 'low') { x.fillStyle = '#5a5f6a'; for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(W * (.3 + i * .08), H * (.8 - (i % 2) * .05), 4, 0, 7); x.fill(); } }
      if (t === 'long') { x.strokeStyle = C.acc; x.setLineDash([3, 3]); x.beginPath(); x.moveTo(W * .45, H * .14); x.lineTo(W * .78, H * .16); x.stroke(); x.setLineDash([]); x.fillStyle = C.ink2; x.fillRect(W * .5, H * .02, W * .26, 3); }
      if (t === 'spall') { x.fillStyle = '#8f897e'; x.beginPath(); x.ellipse(W * .27, H * .45, 7, 18, 0, 0, 7); x.fill(); }
      if (t === 'glass') { x.fillStyle = '#9a6b3a99'; for (let i = 0; i < 9; i++) { x.beginPath(); x.ellipse(W * (.42 + (i % 3) * .1), H * (.3 + Math.floor(i / 3) * .18), 6, 4, .4, 0, 7); x.fill(); } }
      if (t === 'hole') { x.fillStyle = '#3a3f48'; for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(W * .27, H * (.25 + i * .1), 2.5, 0, 7); x.fill(); } x.strokeStyle = C.acc; x.lineWidth = 2; x.beginPath(); x.moveTo(W * .27, H * .45); x.lineTo(W * .36, H * .47); x.lineTo(W * .42, H * .44); x.stroke(); } }
  } };

/* x7: crack deflection in a CMC */
SIMS.deflect = { t: 'Why a weak interface makes a tough ceramic', goal: 'Pull the block. Then switch the fibre coating.', mini: 1, where: 'x7', kw: 'cmc crack deflection boron nitride interphase fibre pull-out toughness',
  mount(host) {
    const st = { weak: 0, u: 0 };
    const row = h('div', { cls: 'row' }); host.appendChild(row); segc(row, [[0, 'Strong bond'], [1, 'Weak BN coating (0.5 µm)']], 0, v => { st.weak = +v; st.u = 0; sl.set(0, true); upd(); });
    const g = h('div', { cls: 'grid2' }); host.appendChild(g); const L = h('div'), R = h('div'); g.append(L, R);
    const cv = Canvas(L, 200, draw, 'Block of fibres and matrix with a crack');
    const sl = slider(L, { label: 'Pull', min: 0, max: 1, step: .01, value: 0, fmt: v => fmt(v * 100) + '%', on: v => { st.u = v; upd(); } });
    const ch = Chart(R, { h: 200, x: { min: 0, max: 1, label: 'Displacement', fmt: () => '' }, y: { min: 0, max: 1.1, label: 'Load', fmt: () => '' }, aria: 'Load against displacement',
      draw: c => { const pts = []; for (let i = 0; i <= 100; i++) { const u = i / 100; if (u > st.u) break; pts.push([u, load(u, st.weak)]); } c.line(pts, c.C.acc, 2.5); c.text(st.weak ? 'a long tail: work to break' : 'one flat break', c.pad.l + 8, c.pad.t + 10, c.C.ink2, 'left', '500 14px "Inter Tight",sans-serif'); } });
    const cap = h('p', { cls: 'cap1', 'aria-live': 'polite' }); host.appendChild(cap);
    function load(u, w) { if (!w) return u < .3 ? u / .3 : 0; return u < .3 ? u / .3 : u < .45 ? 1 - (u - .3) * 1.2 : Math.max(0, .82 + .25 * Math.sin((u - .45) * 9) * .2 - (u - .45) * 1.3); }
    function draw(x, c) { const W = c.w, H = c.h, C = c.C, u = st.u; x.clearRect(0, 0, W, H); x.fillStyle = '#8f897e'; x.fillRect(0, 0, W, H); const nf = 7, gap = (u > .3 ? (u - .3) * 30 : 0);
      for (let i = 0; i < nf; i++) { const y = (i + .5) * H / nf; x.fillStyle = '#d9d3c7'; x.fillRect(0, y - 6, W, 12); if (st.weak) { x.strokeStyle = '#fff1d6'; x.lineWidth = 1; x.strokeRect(0, y - 7, W, 14); } }
      if (u > .3) { const cx = W / 2; x.fillStyle = C.tile; if (!st.weak) { x.fillRect(cx - gap / 2, 0, gap, H); } else { const fr = clamp((u - .3) / .7, 0, 1); x.beginPath(); for (let i = 0; i <= nf; i++) { const y = i * H / nf; x.rect(cx - gap / 2 + ((i * 37) % 20 - 10), y - (i ? 0 : 0), gap, H / nf - 14); } x.fill(); for (let i = 0; i < nf; i++) { const y = (i + .5) * H / nf, off = (i * 37) % 20 - 10, pull = fr > i / nf * .8 ? 1 : 0; x.fillStyle = '#d9d3c7'; if (pull) { x.fillRect(cx - gap / 2 + off - 2, y - 5, gap * .5, 10); } else { x.fillRect(cx - gap / 2 + off - 2, y - 6, gap + 4, 12); } } } } }
    function upd() { cap.innerHTML = st.u < .3 ? 'Pulling: both versions stretch the same.' : st.weak ? 'The crack meets each coated fibre and turns along it. Fibres bridge the gap, then pull out against friction: load stays up and the block fails gracefully.' : 'With a strong bond the crack cuts fibres and matrix alike: one flat, sudden break, like plain ceramic.'; cv.draw(); ch.draw(); }
    upd(); const rd = () => { cv.draw(); ch.draw(); }; rd.el = host; REDRAW.add(rd);
  } };

/* x6: titanium microstructures */
SIMS.timicro = { t: 'Three titanium microstructures', goal: 'Same alloy, three heat treatments, three personalities.', mini: 1, where: 'x6', kw: 'titanium alpha beta equiaxed lamellar bimodal basket-weave microstructure',
  mount(host) {
    const T = [['Equiaxed', 'Round α grains', [.8, .5, .9, .4, .4], 'eq'], ['Basket-weave', 'Lamellar α plates', [.6, .85, .5, .85, .8], 'lam'], ['Bimodal', 'Some of each', [.75, .7, .8, .7, .65], 'bi']];
    const N = ['Strength', 'Toughness', 'Resists crack starts', 'Resists crack growth', 'Creep'];
    const g = h('div', { cls: 'three', style: 'grid-template-columns:repeat(auto-fit,minmax(170px,1fr))' }); host.appendChild(g);
    T.forEach(t => { const d = h('div'); g.appendChild(d); d.appendChild(h('b', {}, t[0])); d.appendChild(h('span', {}, t[1]));
      Canvas(d, 110, (x, c) => tdraw(x, c, t[3]), t[0] + ' microstructure');
      t[2].forEach((v, i) => d.appendChild(h('div', { style: 'display:grid;grid-template-columns:1fr 70px;gap:6px;align-items:center;font:400 14px/20px var(--f-ui)' }, `<span>${N[i]}</span><span style="height:8px;border-radius:4px;background:var(--s-line);overflow:hidden"><i style="display:block;height:100%;width:${v * 100}%;background:var(--accent)"></i></span>`))); });
    function tdraw(x, c, t) { const W = c.w, H = c.h, rn = lnPrng(t.length * 7); x.fillStyle = '#5a5f6a'; x.fillRect(0, 0, W, H);
      if (t === 'eq' || t === 'bi') { const n = t === 'eq' ? 60 : 22; for (let i = 0; i < n; i++) { x.fillStyle = '#d9d3c7'; x.beginPath(); x.ellipse(rn() * W, rn() * H, 7 + rn() * 4, 6 + rn() * 3, rn() * 3, 0, 7); x.fill(); } }
      if (t === 'lam' || t === 'bi') { for (let k = 0; k < (t === 'lam' ? 9 : 6); k++) { const cx = rn() * W, cy = rn() * H, a = rn() * 3.14; x.save(); x.translate(cx, cy); x.rotate(a); x.fillStyle = '#c9c2b4'; for (let j = -4; j <= 4; j++) x.fillRect(-26, j * 4, 52, 2.2); x.restore(); } } }
    host.appendChild(h('p', { cls: 'note' }, 'Relative bars, typical trends [approx].'));
  } };

/* x8: ply angles */
SIMS.plies = { t: 'Point the fibres', goal: 'Set four ply angles. Aim: stiff along the span and resistant to twisting.', mini: 1, where: 'x8', data: 'Classical laminate theory with E₁ 140, E₂ 10, G₁₂ 5 GPa, ν₁₂ 0.3 [typical carbon/epoxy].', kw: 'composite ply laminate fibre angle stiffness twist delamination',
  mount(host) {
    const ang = [0, 0, 0, 0], E1 = 140, E2 = 10, G12 = 5, n12 = .3, n21 = n12 * E2 / E1, dd = 1 - n12 * n21, Q11 = E1 / dd, Q22 = E2 / dd, Q12 = n12 * E2 / dd, Q66 = G12;
    const row = h('div'); host.appendChild(row);
    ang.forEach((a, i) => { const r = h('div', { cls: 'row' }, `<span style="font:500 14px/20px var(--f-ui);width:52px">Ply ${i + 1}</span>`); row.appendChild(r); segc(r, [[0, '0°'], [45, '+45°'], [-45, '−45°'], [90, '90°']], 0, v => { ang[i] = +v; upd(); }); });
    const cv = Canvas(host, 120, draw, 'Stack of plies with fibre directions');
    const bars = h('div'); host.appendChild(bars); const cap = h('p', { cls: 'cap1', 'aria-live': 'polite' }); host.appendChild(cap);
    const ch = challenge(host, 'plies', 'Along-span stiffness at least 60% of the maximum, and twist stiffness at least 40%.');
    function A() { let a11 = 0, a22 = 0, a12 = 0, a66 = 0; ang.forEach(d => { const t = d * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), c2 = c * c, s2 = s * s; a11 += Q11 * c2 * c2 + 2 * (Q12 + 2 * Q66) * s2 * c2 + Q22 * s2 * s2; a22 += Q11 * s2 * s2 + 2 * (Q12 + 2 * Q66) * s2 * c2 + Q22 * c2 * c2; a12 += (Q11 + Q22 - 4 * Q66) * s2 * c2 + Q12 * (s2 * s2 + c2 * c2); a66 += (Q11 + Q22 - 2 * Q12 - 2 * Q66) * s2 * c2 + Q66 * (s2 * s2 + c2 * c2); }); [a11, a22, a12, a66] = [a11, a22, a12, a66].map(v => v / 4); return { Ex: (a11 * a22 - a12 * a12) / a22, Ey: (a11 * a22 - a12 * a12) / a11, G: a66 }; }
    function draw(x, c) { const W = c.w, H = c.h, C = c.C; x.clearRect(0, 0, W, H); const w = (W - 30) / 4; ang.forEach((a, i) => { const x0 = 6 + i * (w + 6); x.fillStyle = C.tile; x.fillRect(x0, 6, w, H - 12); x.save(); x.beginPath(); x.rect(x0, 6, w, H - 12); x.clip(); x.strokeStyle = '#3a3f48'; x.lineWidth = 2; const t = (90 - a) * Math.PI / 180; for (let k = -20; k <= 20; k++) { const cx = x0 + w / 2 + k * 9 * Math.cos(t + Math.PI / 2), cy = H / 2 + k * 9 * Math.sin(t + Math.PI / 2); x.beginPath(); x.moveTo(cx - Math.cos(t) * 200, cy - Math.sin(t) * 200); x.lineTo(cx + Math.cos(t) * 200, cy + Math.sin(t) * 200); x.stroke(); } x.restore(); }); x.font = '500 14px "Inter Tight",sans-serif'; x.fillStyle = C.ink2; x.textAlign = 'right'; x.fillText('span ↑', W - 8, 22); }
    function upd() { const r = A(), sv = ang.slice(); ang.fill(45); const g45 = A().G; ang.splice(0, 4, ...sv); const mx = { Ex: E1, Ey: E1, G: g45 }; const vals = [['Along the span', r.Ex / mx.Ex, fmt(r.Ex) + ' GPa'], ['Across', r.Ey / mx.Ey, fmt(r.Ey) + ' GPa'], ['Twist (shear)', r.G / mx.G, fmt(r.G, 1) + ' GPa']];
      bars.innerHTML = vals.map(v => `<div style="display:grid;grid-template-columns:120px 1fr 80px;gap:8px;align-items:center;margin:4px 0;font:400 14px/20px var(--f-ui)"><span>${v[0]}</span><span style="height:10px;border-radius:5px;background:var(--s-line);overflow:hidden"><i style="display:block;height:100%;width:${clamp(v[1], 0, 1) * 100}%;background:var(--accent)"></i></span><span class="n" style="font-family:var(--f-mono);text-align:right">${v[2]}</span></div>`).join('');
      const ok = r.Ex / mx.Ex >= .6 && r.G / mx.G >= .4; cap.innerHTML = ok ? 'That is a fan-blade layup: mostly 0° for the span, some ±45° so it does not twist open.' : r.Ex / mx.Ex < .6 ? 'Not stiff enough along the span: fibres carry load only along their length.' : 'Stiff, but it will twist: add a +45° and a −45° pair.'; if (ok) ch.done('A fan-blade layup.'); cv.draw(); }
    upd(); const rd = () => cv.draw(); rd.el = host; REDRAW.add(rd);
  } };

/* x8: containment energy */
SIMS.contain = { t: 'Containment energy', goal: 'How much energy does a released fan blade carry?', mini: 1, where: 'x8', kw: 'fan blade off containment kinetic energy kevlar case',
  mount(host) {
    const st = { m: 12, v: 420 };
    slider(host, { label: 'Blade mass', min: 5, max: 25, step: .5, value: st.m, fmt: v => fmt(v, 1) + ' kg', on: v => { st.m = v; upd(); } });
    slider(host, { label: 'Tip speed', min: 300, max: 480, step: 5, value: st.v, fmt: v => fmt(v) + ' m/s', on: v => { st.v = v; upd(); } });
    const ro = readouts(host, [['e', 'Energy (½mv², tip speed: an upper bound)', 1], ['c', 'Same as a 1,500 kg car at']]);
    const cap = h('p', { cls: 'cap1' }); host.appendChild(cap);
    function upd() { const E = XS.containment(st.m, st.v); ro.set('e', fmt(E / 1e3) + ' kJ'); ro.set('c', fmt(XS.carSpeed(E)) + ' km/h'); cap.innerHTML = 'The case must stop this inside the engine: a metal or composite ring wrapped in aramid fibre that stretches and catches it, like a goalkeeper\'s glove rather than a wall. Certification requires a real blade-off test at full power.'; }
    upd();
  } };

/* x10: the three families */
SIMS.routes = { t: 'Three ways to make a part', goal: 'Tap a card to play it.', mini: 1, where: 'x10', kw: 'forging casting machining process grain flow',
  mount(host) {
    const R = [['Forging', 'Squeeze hot solid metal in dies: closes pores, refines grains and lines the grain flow along the part like wood grain round a knot. Discs, shafts, compressor blades.', 'f'],
      ['Investment casting', 'Lost wax: hollow, complex, and the only route to single crystals. Turbine blades and vanes.', 'c'],
      ['Machining and joining', 'Milling, broaching the fir-tree slots, grinding, spark erosion, laser drilling; friction welding.', 'm']];
    const g = h('div', { cls: 'three', style: 'grid-template-columns:repeat(auto-fit,minmax(180px,1fr))' }); host.appendChild(g);
    R.forEach(r => { const d = h('button', { style: 'text-align:left;background:var(--tile);border-radius:10px;padding:10px 12px;border:0;font:400 14px/20px var(--f-ui);color:var(--s-ink-2)' }, `<b style="display:block;color:var(--s-ink);font:600 16px/22px var(--f-ui)">${r[0]}</b><span class="cvh"></span><span>${r[1]}</span>`); g.appendChild(d);
      d.t0 = -1e9; const cv = Canvas($('.cvh', d), 110, (x, c) => rdraw(x, c, r[2], S.rm ? 1 : clamp((now() - d.t0) / 3000, 0, 1)), r[0]);
      d.onclick = () => { d.t0 = now(); const an = () => { cv.draw(); if (now() - d.t0 < 3100 && !S.rm && host.isConnected) requestAnimationFrame(an); }; an(); }; });
    function rdraw(x, c, t, u) { const W = c.w, H = c.h, C = c.C; x.clearRect(0, 0, W, H); if (u < 0 || u > 1) u = 1;
      if (t === 'f') { const hh = lerp(70, 34, sstep(0, .7, u)), ww = lerp(50, 120, sstep(0, .7, u)); x.fillStyle = C.ink3; x.fillRect(W / 2 - 80, 8, 160, (H - hh) / 2 - 8); x.fillRect(W / 2 - 80, (H + hh) / 2, 160, (H - hh) / 2 - 8); x.fillStyle = ramp(lerp(1050, 600, u)); x.fillRect(W / 2 - ww / 2, (H - hh) / 2, ww, hh); x.strokeStyle = '#00000044'; for (let k = 1; k < 5; k++) { x.beginPath(); const y = (H - hh) / 2 + k * hh / 5; x.moveTo(W / 2 - ww / 2, y); x.quadraticCurveTo(W / 2, y + (k - 2.5) * 4 * u, W / 2 + ww / 2, y); x.stroke(); } }
      else if (t === 'c') { x.strokeStyle = '#d8d2c4'; x.lineWidth = 6; x.strokeRect(W / 2 - 30, 14, 60, H - 24); const lv = (H - 18) * (1 - sstep(.1, .8, u)); x.fillStyle = ramp(1400); x.fillRect(W / 2 - 27, 14 + lv, 54, H - 24 - lv - 3); x.fillStyle = ramp(1400); x.fillRect(W / 2 - 4, 0, 8, u < .8 ? 14 + lv : 0); }
      else { const cut = sstep(0, .9, u); x.fillStyle = '#b9b4aa'; x.fillRect(20, H / 2, W - 40, H / 2 - 8); x.fillStyle = '#b9b4aa'; x.fillRect(20 + (W - 40) * cut, H / 2 - 18, (W - 40) * (1 - cut), 18); const cx = 20 + (W - 40) * cut; x.fillStyle = C.ink2; x.save(); x.translate(cx, H / 2 - 30); x.rotate(u * 40); x.fillRect(-12, -12, 24, 24); x.restore(); x.fillStyle = '#ff9a3c'; for (let k = 0; k < 4; k++) x.fillRect(cx - 10 - k * 6, H / 2 - 22 - k * 5, 3, 3); } }
  } };

/* x10: route the part */
SIMS.route = { t: 'Route the part', goal: 'Tap a part, then tap the process that makes it.', mini: 1, where: 'x10', kw: 'manufacturing route forging casting sheet composite additive game',
  mount(host) {
    const BINS = ['Forged', 'Investment cast', 'Sheet, formed and welded', 'Composite lay-up', 'Printed (additive)'];
    const PARTS = [['Fan disc', 0, 'A rotating titanium disc: forging closes defects and lines up the grain flow. Burst is not an option.'], ['HP turbine blade', 1, 'Hollow and single-crystal: only investment casting does both.'], ['Combustor liner', 2, 'Thin sheet of nickel or cobalt alloy, formed, welded and drilled with thousands of holes.'], ['Fuel nozzle tip', 4, 'Twenty parts became one: internal passages no drill could make.'], ['Compressor blisk', 0, 'Forged, then machined from one piece or built by linear friction welding.'], ['Turbine casing', 1, 'A big structural casting (rings can also be forged): complex shape, modest stress.']];
    let sel = null, placed = {}; const pc = h('div', { cls: 'chips' }); host.appendChild(pc);
    const bins = h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin:8px 0' }); host.appendChild(bins);
    const out = h('p', { cls: 'cap1', 'aria-live': 'polite' }, 'Tap a part first.'); host.appendChild(out);
    const ch = challenge(host, 'route', 'Route all six parts.');
    PARTS.forEach((p, i) => { const b = h('button', { cls: 'chip', draggable: 'true' }, p[0]); b.onclick = () => { if (placed[i] != null) return; sel = i; $$('.chip', pc).forEach((x, j) => x.setAttribute('aria-pressed', String(j === i))); out.textContent = p[0] + ': now tap where it is made.'; }; b.ondragstart = e => { sel = i; try { e.dataTransfer.setData('text', String(i)); } catch (_) {} }; pc.appendChild(b); });
    BINS.forEach((n, k) => { const d = h('button', { style: 'min-height:84px;border:1.5px dashed var(--s-line);border-radius:12px;background:var(--surface);text-align:left;padding:8px 10px;font:600 14px/20px var(--f-ui);color:var(--s-ink)' }, n + '<div class="in" style="font-weight:400;color:var(--s-ink-2)"></div>'); d.onclick = () => drop(k, d); d.ondragover = e => e.preventDefault(); d.ondrop = e => { e.preventDefault(); drop(k, d); }; bins.appendChild(d); });
    function drop(k, d) { if (sel == null) { out.textContent = 'Tap a part first.'; return; } const p = PARTS[sel], b = $$('.chip', pc)[sel];
      if (p[1] === k) { placed[sel] = k; b.classList.add('ok'); b.disabled = true; b.setAttribute('aria-pressed', 'false'); $('.in', d).innerHTML += (($('.in', d).innerHTML ? '<br>' : '') + p[0]); out.innerHTML = `<b>Yes.</b> ${p[2]}`; sel = null; if (Object.keys(placed).length === 6) { out.innerHTML += ' All six routed. Notice nobody chose lay-up here: the fan blades and cases are the composite parts.'; ch.done('All six parts routed.'); } }
      else { b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 700); out.innerHTML = `<b>Not that one.</b> ${k === 3 ? 'Composite lay-up is for fan blades and cases.' : k === 4 ? 'Printing suits small, complex, low-volume parts with insides.' : 'Think about what the part must survive and whether it is hollow.'}`; } }
  } };

/* x9: dual-microstructure heat treatment */
SIMS.dual = { t: 'Design the heat treatment', goal: 'Fine grains at the bore, coarse at the rim. Win when both bars are green.', mini: 1, where: 'x9', data: 'γ′ solvus about 1,150 °C; grain sizes fine 5–10 µm, coarse 30–60 µm [approx]. Illustrative model.', kw: 'dual microstructure heat treatment disc powder solvus grain size bore rim',
  mount(host) {
    const st = { rim: 1120, cool: .3 }, SOLV = 1150;
    const g = h('div', { cls: 'grid2' }); host.appendChild(g); const L = h('div'), R = h('div'); g.append(L, R);
    const cv = Canvas(L, 200, draw, 'Disc half-section coloured by grain size');
    slider(R, { label: 'Rim temperature', min: 1080, max: 1200, step: 2, value: st.rim, fmt: v => fmt(v) + ' °C', on: v => { st.rim = v; upd(); } });
    slider(R, { label: 'Bore cooling', min: 0, max: 1, step: .01, value: st.cool, fmt: v => fmt(v * 100) + '%', on: v => { st.cool = v; upd(); } });
    const bars = h('div'); R.appendChild(bars); const cap = h('p', { cls: 'cap1', 'aria-live': 'polite' }); R.appendChild(cap);
    const ch = challenge(R, 'dual', 'Bore fatigue and rim creep both green.');
    const T = r => st.rim - (1 - r) * (40 + st.cool * 160); // r: 0 bore → 1 rim
    const dg = r => T(r) > SOLV ? 30 + clamp((T(r) - SOLV) / 40, 0, 1) * 30 : 5 + clamp((T(r) - 1000) / 150, 0, 1) * 5;
    function draw(x, c) { const W = c.w, H = c.h, C = c.C; x.clearRect(0, 0, W, H); const prof = r => { const hub = 1 - sstep(0, .35, r) * .65; return (H - 30) * (r > .9 ? .55 : hub); };
      for (let i = 0; i < 120; i++) { const r = i / 119, X = 10 + r * (W - 20), hh = prof(r), d = dg(r), l = Math.round(lerp(210, 120, clamp((d - 5) / 55, 0, 1))); x.fillStyle = `rgb(${l},${l - 3},${l - 8})`; x.fillRect(X, (H - 10 - hh) / 2 + 4, (W - 20) / 119 + 1, hh); }
      { const rn = lnPrng(9); x.strokeStyle = '#00000038'; x.lineWidth = 1; for (let X = 10; X < W - 10;) { const r = (X - 10) / (W - 20), s = 2 + dg(r) / 5, hh = prof(r), y0 = (H - 10 - hh) / 2 + 4; for (let y = y0 + rn() * s; y < y0 + hh; y += s * (.7 + rn() * .6)) { x.beginPath(); x.moveTo(X + rn() * s, y); x.lineTo(X + s * (.6 + rn() * .8), y + s * (rn() - .5)); x.stroke(); } X += s; } }
      x.font = '500 14px "Inter Tight",sans-serif'; x.fillStyle = C.ink2; x.textAlign = 'left'; x.fillText('bore', 10, H - 4); x.textAlign = 'right'; x.fillText('rim', W - 10, H - 4);
      let rs = null; for (let i = 0; i <= 100; i++) if (T(i / 100) > SOLV) { rs = i / 100; break; } if (rs != null) { const X = 10 + rs * (W - 20); x.strokeStyle = C.acc; x.setLineDash([4, 3]); x.beginPath(); x.moveTo(X, 4); x.lineTo(X, H - 22); x.stroke(); x.setLineDash([]); x.textAlign = 'left'; x.fillStyle = C.accT; x.fillText('above solvus →', Math.min(X + 4, W - 120), 18); } }
    function upd() { const db = dg(0.05), dr = dg(.98), bf = clamp(1 - (db - 6) / 20, 0, 1), rc = clamp((dr - 10) / 25, 0, 1), okB = db <= 8, okR = dr >= 30;
      bars.innerHTML = [['Bore fatigue life', bf, okB, 'grains ' + fmt(db, 0) + ' µm'], ['Rim creep life', rc, okR, 'grains ' + fmt(dr, 0) + ' µm']].map(v => `<div style="display:grid;grid-template-columns:120px 1fr 100px;gap:8px;align-items:center;margin:6px 0;font:400 14px/20px var(--f-ui)"><span>${v[0]}</span><span style="height:10px;border-radius:5px;background:var(--s-line);overflow:hidden"><i style="display:block;height:100%;width:${v[1] * 100}%;background:${v[2] ? '#2e9e6b' : 'var(--s-ink-3)'}"></i></span><span style="font-family:var(--f-mono);text-align:right">${v[3]}</span></div>`).join('');
      cap.innerHTML = okB && okR ? '<b>Both green.</b> Only the rim went above the γ′ solvus, so only its grains grew.' : !okR ? 'Rim grains too fine: heat the rim above the solvus (about 1,150 °C).' : 'The bore got too hot and its grains grew: cool the bore harder.'; if (okB && okR) ch.done('Dual microstructure achieved.'); cv.draw(); }
    upd(); const rd = () => cv.draw(); rd.el = host; REDRAW.add(rd);
  } };

/* x11: powder-bed printer */
SIMS.printer = { t: 'Print a fuel nozzle', goal: 'Press Layer to spread powder and melt one slice.', mini: 1, where: 'x11', kw: 'additive manufacturing powder bed laser fusion layer fuel nozzle',
  mount(host) {
    const NL = 24, NC = 48; let n = 0, anim = null;
    const inside = (r, c) => { const y = r / NL, x = c / NC; const body = x > .18 && x < .82 && !(y > .7 && (x < .3 || x > .7)); const ch1 = Math.hypot(x - (.5 + .18 * Math.sin(y * 5)), 0) < .06 && y < .92; const ch2 = Math.abs(x - (.35 + .3 * y)) < .035 && y > .15 && y < .75; return body && !ch1 && !ch2; };
    const cv = Canvas(host, 220, draw, 'Powder bed cross-section, built layer by layer');
    const row = h('div', { cls: 'row' }); host.appendChild(row);
    const b = h('button', { cls: 'btn-p' }, 'Layer'), b5 = h('button', { cls: 'btn-os' }, 'Six layers'), br = h('button', { cls: 'btn-os' }, ico('reset') + 'Restart'); row.append(b, b5, br);
    const cap = h('p', { cls: 'cap1', 'aria-live': 'polite' }); host.appendChild(cap);
    b.onclick = () => layer(1); b5.onclick = () => layer(6); br.onclick = () => { n = 0; upd(); };
    function layer(k) { if (n >= NL) return; const t0 = now(), n0 = n; anim = () => { const u = S.rm ? k : (now() - t0) / 450; n = Math.min(NL, n0 + Math.floor(u)); cv.u = u % 1; cv.draw(); upd(); if (u < k && n < NL && host.isConnected) requestAnimationFrame(anim); else { cv.u = 0; n = Math.min(NL, n0 + k); upd(); } }; anim(); }
    function draw(x, c) { const W = c.w, H = c.h, C = c.C, cw = (W - 20) / NC, ch = (H - 30) / NL, u = c.u || 0; x.clearRect(0, 0, W, H); x.fillStyle = '#3a3f48'; x.fillRect(10, H - 10, W - 20, 6);
      x.fillStyle = '#ff4f0014'; for (let r = n; r < NL; r++) for (let cc = 0; cc < NC; cc++) if (inside(r, cc)) x.fillRect(10 + cc * cw, H - 10 - (r + 1) * ch, cw + .5, ch + .5); if (!n && !u) { x.fillStyle = C.ink2; x.font = '500 14px "Inter Tight",sans-serif'; x.textAlign = 'center'; x.fillText('the nozzle to print, slice by slice', W / 2, H / 2); }
      for (let r = 0; r < n + (u > 0 ? 1 : 0) && r < NL; r++) for (let cc = 0; cc < NC; cc++) { const X = 10 + cc * cw, Y = H - 10 - (r + 1) * ch, cur = r === n && u > 0, solid = inside(r, cc) && (!cur || cc / NC < (u - .3) / .7);
        x.fillStyle = solid ? (cur ? ramp(lerp(1500, 900, clamp(((u - .3) / .7 - cc / NC) * 8, 0, 1))) : '#b9b4aa') : '#d9d3c799'; x.fillRect(X, Y, cw + .5, ch + .5); }
      if (u > 0 && u < .3) { const X = 10 + (u / .3) * (W - 20); x.fillStyle = C.ink2; x.beginPath(); x.arc(X, H - 10 - (n + 1) * ch - 8, 8, 0, 7); x.fill(); }
      if (u > .3) { const X = 10 + (u - .3) / .7 * (W - 20); x.strokeStyle = '#ff4f00'; x.lineWidth = 2; x.beginPath(); x.moveTo(W / 2, 0); x.lineTo(X, H - 10 - (n + 1) * ch); x.stroke(); } }
    function upd() { cap.innerHTML = n === 0 ? 'Each layer: a roller spreads about 40 µm of powder, the laser melts this slice of the nozzle, and it freezes onto the slice below.' : n < NL ? `Layer ${n} of ${NL} (drawn thick: the real part has thousands). Loose powder stays where the passages will be.` : '<b>Done.</b> Shake out the powder: the curving fuel passages inside were never drilled. No drill can turn a corner.'; cv.draw(); }
    upd(); const rd = () => cv.draw(); rd.el = host; REDRAW.add(rd);
  } };

/* x11: AM process map */
SIMS.ammap = { t: 'Process map', goal: 'Tap the power-speed chart. Find three good settings, then the fastest good one.', mini: 1, where: 'x11', data: 'E = P/(v·h·t), h = 0.11 mm, t = 0.04 mm. Regime boundaries illustrative: lack of fusion below 45 J/mm³, keyhole above 110, balling when fast and hot.', kw: 'additive process window energy density keyhole lack of fusion balling laser power scan speed',
  mount(host) {
    const st = { P: 250, v: 900, good: [] };
    const g = h('div', { cls: 'grid2' }); host.appendChild(g); const L = h('div'), R = h('div'); g.append(L, R);
    const ch = Chart(L, { h: 260, x: { min: 200, max: 2000, label: 'Scan speed, mm/s' }, y: { min: 100, max: 400, label: 'Laser power, W' }, aria: 'Power against speed with process regimes',
      readout: (x, y) => fmt(y) + ' W, ' + fmt(x) + ' mm/s: ' + fmt(XS.amEnergy(y, x)) + ' J/mm³',
      onPtr: (x, y, t) => { if (t === 'down') { st.v = Math.round(clamp(x, 200, 2000)); st.P = Math.round(clamp(y, 100, 400)); if (XS.amRegime(st.P, st.v) === 'good' && !st.good.some(p => Math.abs(p[0] - st.v) < 60 && Math.abs(p[1] - st.P) < 15)) st.good.push([st.v, st.P]); upd(); } },
      draw: c => { const cell = 10; for (let X = c.pad.l; X < c.w - c.pad.r; X += cell) for (let Y = c.pad.t; Y < c.h - c.pad.b; Y += cell) { const r = XS.amRegime(c.iY(Y + cell / 2), c.iX(X + cell / 2)); c.ctx.fillStyle = r === 'good' ? '#ff4f0022' : r === 'keyhole' ? '#3f9cff22' : r === 'balling' ? '#3f9cff14' : '#8f897e1c'; c.ctx.fillRect(X, Y, cell, cell); }
        c.label('lack of fusion', c.X(1500), c.Y(130), c.C.ink2); c.label('keyhole', c.X(260), c.Y(380), c.C.ink2); c.label('good', c.X(700), c.Y(280), c.C.accT); c.label('balling', c.X(1650), c.Y(385), c.C.ink2);
        st.good.forEach(p => c.dot(c.X(p[0]), c.Y(p[1]), 5, c.C.acc)); c.dot(c.X(st.v), c.Y(st.P), 7, c.C.ink, 1); } });
    const cv = Canvas(R, 150, draw, 'Cross-section of melt tracks');
    const ro = readouts(R, [['e', 'Energy density', 1], ['r', 'Result']]);
    const cap = h('p', { cls: 'cap1', 'aria-live': 'polite' }); R.appendChild(cap);
    const c1 = challenge(R, 'am3', 'Find three good settings.'), c2 = challenge(R, 'amfast', 'Find a good setting faster than 1,300 mm/s.');
    function draw(x, c) { const W = c.w, H = c.h, C = c.C, r = XS.amRegime(st.P, st.v), E = XS.amEnergy(st.P, st.v); x.clearRect(0, 0, W, H); x.fillStyle = '#8f897e'; x.fillRect(0, H * .55, W, H * .45); x.fillStyle = '#d9d3c7'; for (let i = 0; i < W; i += 6) for (let j = 0; j < H * .55; j += 6) { x.beginPath(); x.arc(i + 3, j + 3, 2.6, 0, 7); x.fill(); }
      const n = 6, w = W / n; for (let i = 0; i < n; i++) { const cx = (i + .5) * w; x.fillStyle = '#b9b4aa';
        if (r === 'lof') { x.beginPath(); x.ellipse(cx, H * .55, w * .38, H * .12, 0, 0, 7); x.fill(); x.fillStyle = C.tile; x.beginPath(); x.arc(cx + w * .5, H * .62, 5, 0, 7); x.fill(); }
        else if (r === 'keyhole') { x.beginPath(); x.ellipse(cx, H * .55, w * .35, H * .4, 0, 0, 7); x.fill(); x.fillStyle = C.tile; x.beginPath(); x.arc(cx, H * .85, 4, 0, 7); x.fill(); }
        else if (r === 'balling') { x.beginPath(); x.arc(cx, H * .5, w * .25, 0, 7); x.fill(); }
        else { x.beginPath(); x.ellipse(cx, H * .55, w * .62, H * .22, 0, 0, 7); x.fill(); } } }
    function upd() { const r = XS.amRegime(st.P, st.v), E = XS.amEnergy(st.P, st.v); ro.set('e', fmt(E) + ' J/mm³'); ro.set('r', { good: 'Good', lof: 'Lack of fusion', keyhole: 'Keyhole pores', balling: 'Balling' }[r]);
      cap.innerHTML = { good: 'Overlapping tracks fuse fully: dense metal.', lof: 'Too little energy: tracks do not overlap, leaving unmelted gaps. Fatigue cracks start there.', keyhole: 'Too much energy: deep narrow pools collapse and trap gas pores.', balling: 'Fast and hot: the bead breaks up into droplets, like water on a hot pan.' }[r] + ` Good settings found: ${st.good.length}.`;
      if (st.good.length >= 3) c1.done('Three good settings.'); if (st.good.some(p => p[0] > 1300)) c2.done('Fast and good: productivity.'); cv.draw(); ch.draw(); }
    upd(); const rd = () => { cv.draw(); ch.draw(); }; rd.el = host; REDRAW.add(rd);
  } };

/* x14: free-energy curve */
SIMS.calphad = { t: 'Free-energy curve', goal: 'Raise the mixing penalty or cool down until the curve grows two dips.', mini: 1, where: 'x14', kw: 'calphad gibbs free energy common tangent regular solution miscibility gap phase diagram',
  mount(host) {
    const st = { T: 900, Om: 20000 };
    const ctl = h('div', { cls: 'ctl two' }); host.appendChild(ctl);
    slider(ctl, { label: 'Temperature', min: 300, max: 1500, step: 10, value: st.T, fmt: v => fmt(v) + ' K', on: v => { st.T = v; upd(); } });
    slider(ctl, { label: 'Ω', min: 0, max: 30000, step: 250, value: st.Om, fmt: v => fmt(v / 1000, 1) + ' kJ/mol', on: v => { st.Om = v; upd(); } });
    const g = h('div', { cls: 'grid2' }); host.appendChild(g); const L = h('div'), R = h('div'); g.append(L, R);
    const yax = { min: -9, max: 2, label: 'G of mixing, kJ/mol' };
    const ch = Chart(L, { h: 240, x: { min: 0, max: 1, label: 'Composition x (fraction of B)' }, y: yax, aria: 'Gibbs energy of mixing with common tangent',
      draw: c => { const pts = []; for (let i = 1; i < 200; i++) { const x = i / 200; pts.push([x, XS.gReg(x, st.T, st.Om) / 1000]); } c.clipOn(); c.line(pts, c.C.acc, 2.5); const xg = XS.gapComp(st.T, st.Om); if (xg != null) { const gv = XS.gReg(xg, st.T, st.Om) / 1000; c.line([[0, gv], [1, gv]], c.C.ink, 1.5, [6, 4]); c.dot(c.X(xg), c.Y(gv), 5, c.C.ink); c.dot(c.X(1 - xg), c.Y(gv), 5, c.C.ink); c.clipOff(); c.label('common tangent', c.X(.5), c.Y(gv) + 16, c.C.ink2, 'center'); } else c.clipOff(); } });
    const pd = Chart(R, { h: 240, x: { min: 0, max: 1, label: 'Composition x' }, y: { min: 300, max: 1900, label: 'Temperature, K' }, aria: 'Phase diagram with miscibility gap',
      draw: c => { const left = [], right = []; for (let T = 300; T <= 1900; T += 10) { const xg = XS.gapComp(T, st.Om); if (xg == null) break; left.push([xg, T]); right.unshift([1 - xg, T]); } if (left.length) { c.fillPoly(left.concat(right), '#ff4f001c'); c.line(left.concat(right), c.C.acc, 2); c.label('two phases', c.X(.5), c.Y(Math.max(320, left[0][1] + (left[left.length - 1][1] - left[0][1]) * .4)), c.C.accT, 'center'); } c.label('one phase', c.X(.5), c.Y(1800), c.C.ink2, 'center'); c.line([[0, st.T], [1, st.T]], c.C.ink3, 1, [4, 4]); const xg = XS.gapComp(st.T, st.Om); if (xg != null) { c.dot(c.X(xg), c.Y(st.T), 5, c.C.ink); c.dot(c.X(1 - xg), c.Y(st.T), 5, c.C.ink); } } });
    const cap = h('p', { cls: 'cap1', 'aria-live': 'polite' }); host.appendChild(cap);
    function upd() { let lo = 0, hi = 0; for (let i = 1; i < 100; i++) { const v = XS.gReg(i / 100, st.T, st.Om) / 1000; lo = Math.min(lo, v); hi = Math.max(hi, v); } const sp = Math.max(.4, hi - lo); yax.min = lo - sp * .2; yax.max = hi + sp * .25; if (ch.setup) ch.setup(); const Tc = st.Om / (2 * 8.314), xg = XS.gapComp(st.T, st.Om); cap.innerHTML = xg == null ? `One dip: any mix is happiest as a single phase. (Critical temperature Ω/2R = ${fmt(Tc)} K.)` : `Two dips: a 50/50 mix lowers its energy by splitting into two phases, x = ${fmt(xg, 2)} and ${fmt(1 - xg, 2)}, the touching points of the common tangent. CALPHAD does this for every phase in a twelve-element alloy.`; ch.draw(); pd.draw(); }
    upd(); const rd = () => { ch.draw(); pd.draw(); }; rd.el = host; REDRAW.add(rd);
  } };

/* x14: alloy designer */
SIMS.designer = { t: 'Alloy designer', goal: 'Mix your own single-crystal superalloy. There is no free lunch.', mini: 1, where: 'x14', data: 'Illustrative surrogates, labelled as such: ρ from the rule of mixtures; γ′ ≈ (at% Al+Ti+Ta − 3.5)/18; creep merit = γ′·(1 + 0.12Re + 0.04W + 0.05Mo + 0.03Ta); TCP warning when Md > 0.991.', kw: 'alloy design icme rhenium tcp md density creep merit radar',
  mount(host) {
    const RG = { Cr: [2, 12], Co: [0, 15], Mo: [0, 3], W: [2, 9], Ta: [3, 10], Re: [0, 6], Al: [4.5, 6.5], Ti: [0, 2] }, w = Object.assign({}, XS.ALLOYS.cmsx4); delete w.Hf;
    const ref = XS.alloyDesign(XS.ALLOYS.cmsx4), MDX = 0.991;
    const row = h('div', { cls: 'row' }); host.appendChild(row);
    const pre = k => { const a = Object.assign({}, XS.ALLOYS[k]); delete a.Hf; Object.keys(RG).forEach(e => { w[e] = clamp(a[e] || 0, RG[e][0], RG[e][1]); S_[e].set(w[e], true); }); upd(); };
    const b1 = h('button', { cls: 'btn-os' }, 'Load CMSX-4'), b2 = h('button', { cls: 'btn-os' }, 'Load PWA 1484'); row.append(b1, b2); b1.onclick = () => pre('cmsx4'); b2.onclick = () => pre('pwa1484');
    const g = h('div', { cls: 'grid2' }); host.appendChild(g); const L = h('div', { cls: 'ctl two', style: 'grid-template-columns:1fr' }), R = h('div'); g.append(L, R);
    const S_ = {}; Object.keys(RG).forEach(e => S_[e] = slider(L, { label: e + ' wt%', min: RG[e][0], max: RG[e][1], step: .1, value: w[e], fmt: v => fmt(v, 1), on: v => { w[e] = v; upd(); } }));
    const cv = Canvas(R, 240, draw, 'Radar chart of alloy trade-offs');
    const ro = readouts(R, [['rho', 'Density, Mg/m³'], ['gp', 'γ′ fraction'], ['m', 'Creep merit', 1], ['md', 'Md (TCP risk)'], ['c', 'Cost index']]);
    const warn = h('p', { cls: 'cap1', 'aria-live': 'polite' }); R.appendChild(warn);
    const ch = challenge(R, 'designer', `Match CMSX-4's creep merit (${fmt(ref.merit, 2)}) with at most 1% rhenium and no TCP warning.`);
    let r = ref;
    function axes(a) { return [['Creep', a.merit / 1.8], ['Light', 1 - (a.rho - 8.2) / 1.2], ['Oxidation', a.ox], ['Cheap', 1 - a.cost / 90], ['Stable (no TCP)', clamp((1.0 - a.Md) / .04, 0, 1)]]; }
    function draw(x, c) { const W = c.w, H = c.h, C = c.C, cx = W / 2, cy = H / 2 + 6, R0 = Math.min(W, H) * .32; x.clearRect(0, 0, W, H); const A = axes(r), B = axes(ref), n = A.length, P = (i, v) => [cx + Math.sin(i / n * 6.283) * R0 * clamp(v, 0, 1), cy - Math.cos(i / n * 6.283) * R0 * clamp(v, 0, 1)];
      x.strokeStyle = C.line; for (const k of [.5, 1]) { x.beginPath(); for (let i = 0; i <= n; i++) { const p = P(i % n, k); i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); } x.stroke(); }
      const poly = (V, f, s) => { x.beginPath(); V.forEach((a, i) => { const p = P(i, a[1]); i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); }); x.closePath(); if (f) { x.fillStyle = f; x.fill(); } x.strokeStyle = s; x.lineWidth = 2; x.stroke(); };
      poly(B, null, C.ink3); poly(A, '#ff4f0026', '#ff4f00');
      x.font = '500 14px "Inter Tight",sans-serif'; x.fillStyle = C.ink2; A.forEach((a, i) => { const p = P(i, 1.22); x.textAlign = Math.abs(p[0] - cx) < 10 ? 'center' : p[0] > cx ? 'left' : 'right'; x.fillText(a[0], p[0] + (p[0] > cx ? -14 : p[0] < cx - 10 ? 14 : 0), p[1] + 4); });
      x.textAlign = 'left'; x.fillStyle = C.ink3; x.fillText('grey: CMSX-4', 6, H - 6); }
    function upd() { r = XS.alloyDesign(w); ro.set('rho', fmt(r.rho, 2)); ro.set('gp', fmt(r.gp * 100) + '%'); ro.set('m', fmt(r.merit, 2)); ro.set('md', fmt(r.Md, 3)); ro.set('c', fmt(r.cost));
      const tcp = r.Md > MDX; warn.innerHTML = (tcp ? `<b>TCP warning:</b> Md ${fmt(r.Md, 3)} &gt; ${MDX}. Brittle needle phases would form in service. ` : '') + (r.ox < .35 ? '<b>Oxidation is poor:</b> too little Al or Cr. ' : '') + (r.rho > 9 ? '<b>Heavy:</b> every blade pulls harder on its disc. ' : '') + (!tcp && r.ox >= .35 && r.rho <= 9 ? 'No warnings.' : '') + ` Ni balance: ${fmt(r.Ni, 1)} wt%.`;
      if (!tcp && w.Re <= 1.0001 && r.merit >= ref.merit - 1e-9) ch.done('CMSX-4 creep merit with 1% rhenium.'); cv.draw(); }
    upd(); const rd = () => cv.draw(); rd.el = host; REDRAW.add(rd);
  } };
