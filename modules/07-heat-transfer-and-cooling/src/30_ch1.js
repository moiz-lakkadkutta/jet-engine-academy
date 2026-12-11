/* ================================================================
   chapters, act I: h1 h2 h5 h3 h4 h12
   ================================================================ */
const P = (...ps) => ps.map(p => `<p class="p">${p}</p>`).join('');
const add = (cd, x) => { if (typeof x === 'string') cd.insertAdjacentHTML('beforeend', x); else if (x) cd.appendChild(x); return x; };
const hookHTML = (an, paras, wows) => `<p class="like"><span class="lk">Think of it like:</span>${an}</p>` + P(...paras) + Aside(wows || []);
const bWait = 'Wait, what?';
const defW = { Tg: 1900, Tc: 900, hg: 4500, hc: 5400, t_tbc: 150e-6, k_tbc: 1, t_w: 1.2e-3, k_w: 22, eta: 0 };

/* ---------- h1 widgets ---------- */
function Vignettes() {
  const wrap = h('div');
  const row = h('div', { cls: 'vig', style: 'display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0' });
  const line = h('p', { cls: 'p small', 'aria-live': 'polite', style: 'min-height:40px;margin:4px 0 0', text: 'Tap a picture to see its twin in the engine.' });
  const V = [
    ['Conduction', 'Conduction: heat crossing the 1.2 mm blade wall.', `<svg viewBox="0 0 120 80" aria-hidden="true"><path d="M14 46h92c-4 20-24 28-46 28S18 66 14 46z" fill="#e9e6df" opacity=".85"/><path d="M18 46h84" stroke="#ff7a2e" stroke-width="5"/><g class="vspoon"><path d="M50 44 L96 8" stroke="#8f969e" stroke-width="5" stroke-linecap="round"/><path d="M50 44 L96 8" stroke="url(#vgc)" stroke-width="5" stroke-linecap="round"/></g><defs><linearGradient id="vgc" x1="50" y1="44" x2="96" y2="8" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ff7a2e"/><stop offset=".5" stop-color="#ff7a2e"><animate attributeName="offset" values=".1;.9;.1" dur="4s" repeatCount="indefinite"/></stop><stop offset=".55" stop-color="#ff7a2e00"/></linearGradient></defs></svg>`, 'wall'],
    ['Convection', 'Convection: 1,900 K gas scrubbing the outside, 900 K air scrubbing the inside.', `<svg viewBox="0 0 120 80" aria-hidden="true"><circle cx="86" cy="40" r="22" fill="#e9c9a8"/><circle cx="80" cy="35" r="2.5" fill="#16181d"/><path d="M74 48q6 4 12 0" stroke="#16181d" stroke-width="2" fill="none"/><g stroke="#3f9cff" stroke-width="3" stroke-linecap="round" fill="none" class="vwind"><path d="M6 24h40"/><path d="M14 40h44"/><path d="M6 56h38"/></g></svg>`, 'gas'],
    ['Radiation', 'Radiation: the flame glowing onto the combustor walls and the first vanes.', `<svg viewBox="0 0 120 80" aria-hidden="true"><circle cx="24" cy="24" r="13" fill="#ffd27a"/><g stroke="#ffb14a" stroke-width="2.5" stroke-linecap="round" class="vsun"><path d="M44 30l22 10"/><path d="M40 42l24 8"/><path d="M36 52l26 8"/></g><circle cx="92" cy="48" r="20" fill="#e9c9a8"/><circle cx="84" cy="52" r="6" fill="#ff7a2e55"/></svg>`, 'halo']];
  V.forEach(([n, l, svg, fx]) => {
    const b = h('button', { type: 'button', cls: 'opt', style: 'flex-direction:column;align-items:center;gap:4px;padding:8px', 'aria-label': n, html: svg.replace('<svg', '<svg style="width:100%;height:auto;max-height:84px"') + `<span style="font:600 14px/18px var(--f-ui)">${n}</span>` });
    b.addEventListener('click', () => { $$('.opt', row).forEach(x => x.classList.toggle('pick', x === b)); line.textContent = l; emit('pulse', fx); });
    row.appendChild(b);
  });
  wrap.appendChild(row); wrap.appendChild(line); return wrap;
}
function TugOfWar() {
  const box = h('div');
  const NS = 'http://www.w3.org/2000/svg';
  const svg = D_.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 400 120'); svg.style.cssText = 'width:100%;height:auto;display:block;margin:6px 0';
  svg.setAttribute('role', 'img');
  box.appendChild(svg);
  const big = h('div', { style: 'display:flex;justify-content:space-between;align-items:baseline;margin:0 0 6px' });
  box.appendChild(big);
  let hg = 4500, hc = 4500;
  const fig = (x, c, dir) => `<g transform="translate(${x},62)"><circle cx="0" cy="-20" r="6" fill="${c}"/><path d="M0 -14 L${-6 * dir} 6 M0 -10 L${10 * dir} -4 M${-6 * dir} 6 L${-12 * dir} 22 M${-6 * dir} 6 L${2 * dir} 22" stroke="${c}" stroke-width="3" stroke-linecap="round" fill="none"/></g>`;
  const draw = () => {
    const Tm = (hg * 1900 + hc * 900) / (hg + hc);
    const x = lerp(70, 330, (1900 - Tm) / 1000);
    const nr = clamp(Math.round(hg / 1000), 1, 9), nb = hc < 100 ? 0 : clamp(Math.round(hc / 1000), 1, 9);
    let s = `<rect x="20" y="58" width="360" height="5" rx="2.5" fill="#c9a86a"/>`;
    for (let i = 0; i < nr; i++) s += fig(64 - i * 7 - (i ? 6 : 0), '#e5502a', 1);
    for (let i = 0; i < nb; i++) s += fig(336 + i * 7 + (i ? 6 : 0), '#2f86f6', -1);
    s += `<line x1="200" y1="30" x2="200" y2="92" stroke="var(--s-ink-3)" stroke-dasharray="3 3"/><g style="transition:transform .3s var(--ease-out)" transform="translate(${x},0)"><path d="M0 60 L0 26 L22 32 L0 38" fill="var(--accent)" stroke="var(--accent)" stroke-width="2"/></g>`;
    s += `<text x="20" y="112" style="font:600 14px var(--f-ui);fill:#e5502a">Gas 1,900 K</text><text x="380" y="112" text-anchor="end" style="font:600 14px var(--f-ui);fill:var(--s-cold)">Cooling air 900 K</text>`;
    svg.innerHTML = s; svg.setAttribute('aria-label', `Tug-of-war. Metal at ${fmt(Tm)} kelvin.`);
    big.innerHTML = `<span class="small">Metal temperature</span><span class="mono" style="font-size:34px;line-height:38px">${TU(Tm)}</span>`;
    if (box.isConnected && S.scene === 'A') setCtl({ wallMode: { Tg: 1900, Tc: 900, Tm, q: hc > 0 ? 1000 / (1 / hg + 1 / hc) : 0, label: 'Metal (tug-of-war)' }, cooling: hc > 0 }, true);
    return Tm;
  };
  const s1 = Slider({ label: 'Hot side grip <span class="small">(h on the gas side)</span>', min: 500, max: 9000, step: 10, value: 4500, fmt: v => fmt(v) + ' W/m²K', onInput: v => { hg = v; draw(); } });
  const s2 = Slider({ label: 'Cold side grip <span class="small">(h on the cooling side)</span>', min: 0, max: 9000, step: 10, value: 4500, fmt: v => v < 1 ? 'none' : fmt(v) + ' W/m²K', onInput: v => { hc = v; draw(); } });
  box.appendChild(s1); box.appendChild(s2);
  const pr = h('div', { cls: 'brow' });
  [['No cooling', 4500, 0], ['Evenly matched', 4500, 4500], ['Cooled blade', 4500, 5400]].forEach(([l, a, b]) => pr.appendChild(h('button', { type: 'button', cls: 'btn o sm', text: l, onclick: () => { hg = a; hc = b; s1.set(a); s2.set(b); draw(); } })));
  box.appendChild(pr);
  box.animateTo = (a, b) => {
    const h0 = hg, c0 = hc, t0 = now(), T = S.rm ? 1 : 900;
    const st = () => { const k = clamp((now() - t0) / T, 0, 1), e = easeIO(k); hg = lerp(h0, a, e); hc = lerp(c0, b, e); s1.set(Math.round(hg)); s2.set(Math.round(hc)); draw(); if (k < 1) requestAnimationFrame(st); };
    st();
  };
  setTimeout(draw, 0); on('unit', () => box.isConnected && draw()); return box;
}
function BuildWall() {
  const box = h('div');
  const st = Staircase(); box.appendChild(st);
  const o = { Tg: 1900, Tc: 900, hg: 4500, hc: 5400, t_tbc: 0, k_tbc: 1, t_w: 1.2e-3, k_w: 22, eta: 0 };
  const tl = Tiles(); box.appendChild(tl);
  const g = h('div', { cls: 'ctlgrid' }); box.appendChild(g);
  const mis = Missions([
    ['“The metal is at 1,419 K. Get it under 1,300 K without touching the coolant side.”', 'You added a resistance on the hot side, so less heat arrives. That is a thermal barrier coating. Chapter 3.'],
    ['“Make the wall thinner, 1.2 mm → 0.6 mm. Does the hot face get hotter or cooler?” Predict below, then try it.', 'Cooler. The metal is itself a resistance between the hot face and the coolant. Thin walls cool better, which is why blade walls are as thin as casting and strength allow.'],
    ['“Put on the thickest coating, then switch the cooling off.”', 'With no heat flowing, no layer has a temperature drop, however good an insulator it is. Insulation only works together with cooling. Remember this one.']]);
  let predicted = false;
  const draw = () => {
    const ws = PHYS.wallStack(o); st.draw(ws, { Tg: o.Tg, limit: 1300 });
    tl.set([[fmt(ws.T[2]) + ' K', 'metal, hot face', ws.T[2] > 1300 ? 'bad' : 'good'], [fmt(ws.q / 1e6, 2) + ' MW/m²', 'heat flux'], [fmt(ws.T[1]) + ' K', 'surface the gas touches']]);
    if (ws.T[2] < 1300 && o.hc === 5400 && o.Tc === 900 && o.hg <= 4500 && o.Tg >= 1900) mis.tick(0, true);
    if (o.t_w <= 0.61e-3 && predicted) mis.tick(1, true);
    if (o.t_tbc >= 299e-6 && o.hc < 1) mis.tick(2, true);
    setCtl({ wallMode: { Tg: o.Tg, Tc: o.Tc, Tm: ws.T[2], q: ws.q }, cooling: o.hc > 0, tbc: o.t_tbc > 0, tbcT: Math.max(o.t_tbc, 1e-6) }, true);
  };
  const add2 = (k, sl) => { g.appendChild(sl); return sl; };
  add2('hg', Slider({ label: 'Gas-side h', min: 1000, max: 9000, step: 50, value: 4500, fmt: v => fmt(v) + ' W/m²K', onInput: v => { o.hg = v; draw(); } }));
  add2('hc', Slider({ label: 'Coolant-side h', min: 0, max: 10000, step: 20, value: 5400, fmt: v => v < 1 ? 'cooling off' : fmt(v) + ' W/m²K', ticks: [[0, 'off']], onInput: v => { o.hc = v; draw(); } }));
  add2('tb', Slider({ label: 'Coating thickness', min: 0, max: 300, step: 5, value: 0, fmt: v => fmt(v) + ' µm', onInput: v => { o.t_tbc = v * 1e-6; draw(); } }));
  add2('tw', Slider({ label: 'Wall thickness', min: 0.6, max: 3.0, step: 0.05, value: 1.2, fmt: v => fmt(v, 2) + ' mm', onInput: v => { o.t_w = v * 1e-3; draw(); } }));
  add2('Tg', Slider({ label: 'Gas temperature', min: 1500, max: 2100, step: 10, value: 1900, fmt: v => fmt(v) + ' K', onInput: v => { o.Tg = v; draw(); } }));
  add2('Tc', Slider({ label: 'Coolant temperature', min: 700, max: 1000, step: 10, value: 900, fmt: v => fmt(v) + ' K', onInput: v => { o.Tc = v; draw(); } }));
  box.appendChild(h('p', { cls: 'small', style: 'margin:8px 0 2px', text: 'Wall material' }));
  box.appendChild(Seg([[22, 'Nickel alloy 22'], [25, 'Stainless 25'], [380, 'Copper 380'], [10, 'Ceramic composite 10']], 22, v => { o.k_w = v; draw(); }, 'Wall material, W/mK'));
  box.appendChild(h('p', { cls: 'eyebrow', style: 'margin-top:14px', html: 'Challenges' }));
  box.appendChild(mis);
  box.appendChild(Predict({ id: 'h1-thin', q: 'Make the wall thinner, 1.2 mm → 0.6 mm. Does the hot face get hotter or cooler?', opts: ['Hotter: less metal to soak up the heat', 'Cooler', 'No change'], correct: 1, reveal: () => 'Now drag the wall-thickness slider to 0.6 mm and watch the metal number: 1,419 → 1,389 K (with no coating).', after: () => { predicted = true; draw(); } }));
  on('theme', () => st.isConnected && st.redraw()); on('resize', () => st.isConnected && st.redraw());
  setTimeout(draw, 0);
  return box;
}

/* ---------- h2 widgets ---------- */
function Blanket() {
  const box = h('div');
  const cv = h('canvas', { cls: 'wcv', 'aria-label': 'Boundary layer over a wall: a shaded blanket that thickens downstream, heat arrows crossing it', role: 'img' }); box.appendChild(cv);
  const out = h('p', { cls: 'mono', style: 'margin:6px 0 0;font-size:14px', 'aria-live': 'polite' }); box.appendChild(out);
  let U = 5, trip = false, px = 0.30; const Lp = 0.5, xt = 0.15;
  const a = PHYS.air(300), rho = PHYS.rho(300, 101325), nu = a.mu / rho;
  const hAt = x => { const Re = U * x / nu; const turb = trip && x > xt; const Nu = turb ? PHYS.nuTurb(Re, 0.7) : PHYS.nuLam(Re, 0.7); return { h: Nu * a.k / x, Re, turb }; };
  const dAt = x => { const Re = U * x / nu; return trip && x > xt ? 0.37 * x / Math.pow(Re, 0.2) : 5 * x / Math.sqrt(Re); };
  const parts = Array.from({ length: 60 }, () => [Math.random(), Math.random()]);
  let t0 = now();
  const draw = () => {
    const { c, w, h: H } = fitCanvas(cv, 220); const C = themeCol();
    c.clearRect(0, 0, w, H);
    const wallY = H - 40, sx = x => 14 + x / Lp * (w - 28), scale = 9000 / Math.max(1, 1) ;
    c.fillStyle = '#ff7a2e22'; c.fillRect(0, 0, w, wallY);
    c.fillStyle = '#8f969e'; c.fillRect(0, wallY, w, 12); c.fillStyle = C.ink2; c.font = '500 14px "Inter Tight",sans-serif'; c.textAlign = 'left'; c.fillText('warm wall', 14, wallY + 30);
    c.textAlign = 'right'; c.fillText('flow →', w - 14, 20);
    /* blanket */
    c.beginPath(); c.moveTo(sx(0.001), wallY);
    for (let i = 1; i <= 80; i++) { const x = i / 80 * Lp; const d = Math.min(wallY - 30, dAt(x) * 2200); c.lineTo(sx(x), wallY - d); }
    c.lineTo(sx(Lp), wallY); c.closePath(); c.fillStyle = '#3f9cff30'; c.fill(); c.strokeStyle = '#3f9cff'; c.lineWidth = 1.5; c.stroke();
    /* eddies */
    const tt = (now() - t0) / 1000;
    if (trip) { c.strokeStyle = '#3f9cffaa'; c.lineWidth = 1.5; for (let i = 0; i < 18; i++) { const x = xt + ((i * 0.031 + (S.rm ? 0 : tt * U * 0.004)) % (Lp - xt)); const d = Math.min(wallY - 30, dAt(x) * 2200); const r = Math.max(3, d * .28); c.beginPath(); c.arc(sx(x), wallY - d * (.35 + .3 * ((i * 7) % 3) / 3), r, 0, 5); c.stroke(); } }
    /* flow particles */
    c.fillStyle = C.ink3;
    parts.forEach(p => { const y = 26 + p[1] * (wallY - 34); const x = ((p[0] + (S.rm ? 0 : tt * U * 0.02 * (0.3 + 0.7 * Math.min(1, (wallY - y) / 60)))) % 1) * w; c.fillRect(x, y, 6, 1.5); });
    /* heat arrows */
    c.strokeStyle = '#e5502a'; c.fillStyle = '#e5502a'; c.lineWidth = 2;
    for (let i = 1; i <= 9; i++) { const x = i / 10 * Lp; const hh = hAt(x).h; const len = clamp(hh * 1.6, 8, wallY - 40); const X = sx(x); c.beginPath(); c.moveTo(X, wallY - 2); c.lineTo(X, wallY - len); c.stroke(); c.beginPath(); c.moveTo(X - 5, wallY - len + 6); c.lineTo(X, wallY - len - 1); c.lineTo(X + 5, wallY - len + 6); c.fill(); }
    if (trip) { c.setLineDash([4, 4]); c.strokeStyle = C.ink2; c.beginPath(); c.moveTo(sx(xt), 30); c.lineTo(sx(xt), wallY); c.stroke(); c.setLineDash([]); c.fillStyle = C.ink2; c.textAlign = 'left'; c.fillText('tripped here', sx(xt) + 6, 40); }
    /* probe */
    const X = sx(px); c.strokeStyle = C.acc; c.lineWidth = 2; c.beginPath(); c.moveTo(X, 22); c.lineTo(X, wallY); c.stroke(); c.fillStyle = C.acc; c.beginPath(); c.arc(X, wallY - 2, 7, 0, 7); c.fill();
    const r = hAt(px);
    c.font = '500 14px "JetBrains Mono",monospace'; c.fillStyle = C.ink; c.textAlign = X > w * .6 ? 'right' : 'left'; c.fillText(`h here = ${fmt(r.h)} W/m²K`, X + (X > w * .6 ? -10 : 10), 60);
    out.textContent = `x = ${fmt(px * 1000)} mm · Re_x = ${fmt(r.Re)} · ${r.turb ? 'turbulent' : 'laminar'} · h = ${fmt(r.h, 1)} W/m²K`;
    const k = U + '|' + trip + '|' + px; if (k !== box._k) { box._k = k; S.bl = { U, trip, px }; emit('bl'); if (S.scene === 'E') paintReadouts(); }
  };
  const drag = e => { const r = cv.getBoundingClientRect(); px = clamp((e.clientX - r.left - 14) / (r.width - 28) * Lp, 0.01, Lp); draw(); };
  cv.addEventListener('pointerdown', e => { drag(e); cv.setPointerCapture(e.pointerId); cv._d = 1; });
  cv.addEventListener('pointermove', e => cv._d && drag(e)); cv.addEventListener('pointerup', () => cv._d = 0);
  box.appendChild(Slider({ label: 'Flow speed', min: 1, max: 20, step: 0.5, value: 5, fmt: v => fmt(v, 1) + ' m/s', onInput: v => { U = v; draw(); } }));
  const row = h('div', { cls: 'brow' }); row.appendChild(Toggle('Trip it (make it turbulent)', false, v => { trip = v; draw(); }));
  row.appendChild(h('span', { cls: 'small', text: 'Drag on the picture to move the probe. Air at 1 bar and 300 K.' }));
  box.appendChild(row);
  const anim = () => { if (!cv.isConnected) return; if (!S.rm && !D_.hidden) draw(); setTimeout(() => requestAnimationFrame(anim), 60); };
  setTimeout(() => { draw(); anim(); }, 0); on('theme', () => cv.isConnected && draw());
  return box;
}
function HCalc() {
  const box = h('div');
  const st = { sc: 'pass', V: 30.1, D: 3, x: 20, p: 40, T: 900 };
  const tiles = Tiles(); const tag = h('p', { style: 'margin:6px 0' }); const ch = Chart(230);
  const sl = {};
  const mis = Missions([
    ['Find two different ways to double h in the cooling passage. <span class="small">(Tip: watch the mass-flow tile.)</span>', 'Smaller passages are a bargain for heat transfer. The price is pressure drop, coming up in chapter 4.'],
    ['Drop the flow until the tag turns amber.', 'Below Re of about 10,000 this formula has no business being used. Knowing when a correlation stops is as important as knowing the correlation.']]);
  const routes = new Set();
  const BASEP = { V: 30.1, D: 3, p: 40, T: 900 }; let baseH = 0, baseM = 0;
  const calc = () => {
    const a = PHYS.air(st.T), rho = PHYS.rho(st.T, st.p * 1e5);
    if (st.sc === 'pass') { const D = st.D / 1000, Re = rho * st.V * D / a.mu, Nu = PHYS.nuDB(Re, 0.7); return { Re, Nu, h: Nu * a.k / D, m: rho * st.V * 12e-6 * Math.pow(st.D / 3, 2), tag: Re < 10000 ? 'amber' : 'turbulent', fn: r => PHYS.nuDB(r, 0.7), rng: [1e3, 1e6] }; }
    if (st.sc === 'plate') { const x = st.x / 1000, Re = rho * st.V * x / a.mu, turb = Re > 5e5, Nu = turb ? PHYS.nuTurb(Re, 0.7) : PHYS.nuLam(Re, 0.7); return { Re, Nu, h: Nu * a.k / x, tag: Re > 1e7 ? 'amber' : turb ? 'turbulent' : 'laminar', fn: r => r > 5e5 ? PHYS.nuTurb(r, 0.7) : PHYS.nuLam(r, 0.7), rng: [1e2, 1e7] }; }
    const D = st.D / 1000, Re = rho * st.V * D / a.mu, Nu = PHYS.nuCyl(Re, 0.7); return { Re, Nu, h: Nu * a.k / D, tag: Re > 1e6 || Re < 100 ? 'amber' : 'laminar', fn: r => PHYS.nuCyl(r, 0.7), rng: [1e2, 1e6] };
  };
  const draw = () => {
    const r = calc();
    const t = [[fmt(r.Re), 'Reynolds number, Re'], [fmt(r.Nu, r.Nu < 100 ? 1 : 0), 'Nusselt number, Nu'], [fmt(r.h) + ' W/m²K', 'h, the answer', 'hl']];
    if (st.sc === 'pass') t.push([fmt(r.m * 1000, 2) + ' g/s', 'mass flow in this passage'], [fmt(r.h * 2.5) + ' W/m²K', 'with ribs (× 2.5)']);
    tiles.set(t);
    tag.innerHTML = r.tag === 'amber' ? '<span class="tag warn">outside the range this formula was measured for: treat with suspicion</span>' : `<span class="tag ok">${r.tag}</span>`;
    const pts = []; for (let i = 0; i <= 60; i++) { const re = Math.pow(10, Math.log10(r.rng[0]) + i / 60 * (Math.log10(r.rng[1]) - Math.log10(r.rng[0]))); pts.push([re, r.fn(re)]); }
    const yl = [Math.max(0.5, r.fn(r.rng[0]) * .5), r.fn(r.rng[1]) * 2];
    ch.draw({ x: r.rng, y: yl, xlog: 1, ylog: 1, xl: 'Reynolds number (log scale)', yl: 'Nu', xt: [1e2, 1e3, 1e4, 1e5, 1e6, 1e7].filter(v => v >= r.rng[0] && v <= r.rng[1]), yt: [1, 10, 100, 1000, 10000].filter(v => v >= yl[0] && v <= yl[1]), xf: v => '10' + '⁰¹²³⁴⁵⁶⁷'[Math.log10(v)], yf: v => fmt(v),
      bands: st.sc === 'pass' ? [{ x0: r.rng[0], x1: 1e4, c: '#ffb14a26' }] : [], lines: [{ pts, label: { pass: 'Dittus–Boelter', plate: 'flat plate', le: 'cylinder nose' }[st.sc], lp: .85, dy: -10 }], marks: [{ x: clamp(r.Re, r.rng[0], r.rng[1]), y: clamp(r.Nu, yl[0], yl[1]), label: 'you', left: r.Re > Math.sqrt(r.rng[0] * r.rng[1]) * 10 }] });
    if (st.sc === 'pass') {
      if (r.tag === 'amber') mis.tick(1, true);
      if (baseH && r.h >= 2 * baseH) {
        if (Math.abs(st.D - 3) < 0.06) routes.add('flow');
        if (st.D <= 2.05 && Math.abs(r.m / baseM - 1) < 0.15) routes.add('size');
        if (routes.size >= 2) mis.tick(0, true);
      }
      setCtl({ flow: clamp(r.m * 4, 0, 0.06) }, true);
    }
    mis.querySelector('.mission .db') && 0;
    routeTxt.textContent = st.sc === 'pass' ? `Routes found: ${routes.has('flow') ? '✓ more flow' : '○ more flow'} · ${routes.has('size') ? '✓ smaller passage, same mass flow' : '○ smaller passage, same mass flow'}` : '';
  };
  const routeTxt = h('p', { cls: 'small', style: 'margin:4px 0' });
  { const a = PHYS.air(900), rho = PHYS.rho(900, 4e6); baseH = PHYS.nuDB(rho * 30.1 * 0.003 / a.mu, 0.7) * a.k / 0.003; baseM = rho * 30.1 * 12e-6; }
  const ctl = h('div', { cls: 'ctlgrid' });
  const mk = () => {
    ctl.innerHTML = '';
    const vmax = st.sc === 'pass' ? 150 : 300;
    sl.V = Slider({ label: 'Speed', min: 0.5, max: vmax, step: 0.1, value: clamp(st.V, 0.5, vmax), fmt: v => fmt(v, 1) + ' m/s', onInput: v => { st.V = v; draw(); } });
    sl.D = st.sc === 'plate' ? Slider({ label: 'Distance from the front, x', min: 1, max: 200, step: 1, value: clamp(st.x, 1, 200), fmt: v => fmt(v) + ' mm', onInput: v => { st.x = v; draw(); } })
      : Slider({ label: st.sc === 'pass' ? 'Passage size, D' : 'Nose diameter, D', min: st.sc === 'pass' ? 1 : 1, max: st.sc === 'pass' ? 6 : 100, step: 0.05, value: clamp(st.D, 1, st.sc === 'pass' ? 6 : 100), fmt: v => fmt(v, v < 10 ? 2 : 0) + ' mm', onInput: v => { st.D = v; draw(); } });
    sl.p = Slider({ label: 'Pressure', min: 1, max: 45, step: 0.5, value: st.p, fmt: v => fmt(v, 1) + ' bar', onInput: v => { st.p = v; draw(); } });
    sl.T = Slider({ label: 'Temperature', min: 300, max: 2000, step: 10, value: st.T, fmt: v => fmt(v) + ' K', onInput: v => { st.T = v; draw(); } });
    [sl.V, sl.D, sl.p, sl.T].forEach(s => ctl.appendChild(s));
  };
  const seg = Seg([['pass', 'Cooling passage'], ['plate', 'Blade surface (flat plate)'], ['le', 'Leading edge']], 'pass', v => { st.sc = v; mk(); draw(); }, 'Scenario');
  box.appendChild(seg); box.appendChild(ctl); box.appendChild(tiles); box.appendChild(tag); box.appendChild(ch);
  const pre = h('div', { cls: 'brow' });
  const preset = (sc, o) => { st.sc = sc; Object.assign(st, o); seg.set(sc); mk(); draw(); };
  pre.appendChild(h('button', { type: 'button', cls: 'btn o sm', text: 'Your arm in a 5 m/s breeze', onclick: () => preset('plate', { V: 5, x: 20, p: 1.013, T: 300 }) }));
  pre.appendChild(h('button', { type: 'button', cls: 'btn o sm', text: 'Hair dryer on a spoon', onclick: () => preset('le', { V: 10, D: 10, p: 1.013, T: 330 }) }));
  pre.appendChild(h('button', { type: 'button', cls: 'btn o sm', text: 'Blade passage at take-off', onclick: () => preset('pass', Object.assign({}, BASEP)) }));
  pre.appendChild(h('button', { type: 'button', cls: 'btn o sm', text: 'Same passage in a lab at 1 bar', onclick: () => preset('pass', { V: 30.1, D: 3, p: 1, T: 900 }) }));
  box.appendChild(h('p', { cls: 'small', style: 'margin:10px 0 0', text: 'Presets' })); box.appendChild(pre);
  box.appendChild(h('p', { cls: 'eyebrow', style: 'margin-top:14px', text: 'Challenges' }));
  box.appendChild(Predict({ id: 'h2-p', q: 'Same speed, same temperature. Raise the pressure from 1 bar to 40 bar. h goes up by about…', opts: ['1×', '6×', '19×', '40×'], correct: 2, reveal: () => 'About <b>19×</b>: 40<sup>0.8</sup> ≈ 19. Denser gas means a higher Reynolds number. Now drag the pressure slider and watch h climb.' }));
  box.appendChild(mis); box.appendChild(routeTxt);
  mk(); setTimeout(draw, 0);
  return box;
}
function hTable() {
  const rows = [['Leading edge', 'A cylinder facing the wind', '6,000–8,000', 'leading-edge'], ['Pressure and suction surfaces', 'A flat plate, laminar then turbulent', '2,500–5,000', 'film-row'], ['Inside the serpentine', 'Flow in a pipe', '2,000 smooth, about 4,500 ribbed', 'serpentine-side'], ['Trailing-edge pins', 'A bank of tubes', '3,000–5,000', 'trailing-edge'], ['Inside the leading edge', 'Jets hitting a wall', '5,000–8,000', 'leading-edge']];
  const t = h('div');
  rows.forEach(([w, l, v, pose]) => { const r = h('div', { cls: 'mission', style: 'align-items:center' }); r.appendChild(h('div', { style: 'flex:1', html: `<b>${w}</b><br><span class="small">Looks like: ${l} · typical h <span class="mono">${v}</span> W/m²K</span>` })); r.appendChild(SeeIt('See it', pose)); t.appendChild(r); });
  return t;
}

/* ---------- h5 widgets ---------- */
function CoatStair() {
  const box = h('div'); const st = Staircase(); box.appendChild(st);
  const o = Object.assign({}, defW, { t_tbc: 0 }); let cool = true;
  const tl = Tiles(); box.appendChild(tl);
  const sw = h('button', { type: 'button', cls: 'bigsw', role: 'switch', 'aria-checked': 'true', disabled: true, html: '<span class="k"></span><span>Cooling air: <b class="mono">ON</b></span>' });
  const draw = () => {
    const ws = PHYS.wallStack(Object.assign({}, o, { hc: cool ? 5400 : 0 })); st.draw(ws, { Tg: 1900, limit: 1300 });
    const bare = PHYS.wallStack(Object.assign({}, o, { t_tbc: 0, hc: cool ? 5400 : 0 }));
    tl.set([[fmt(ws.q / 1e6, 2) + ' MW/m²', 'heat flux'], [fmt(ws.drops[1]) + ' K', 'drop across the coating'], [fmt(bare.T[2] - ws.T[2]) + ' K', 'metal benefit', 'hl'], [fmt(ws.T[1]) + ' K', 'surface the gas touches']]);
    setCtl({ wallMode: { Tg: 1900, Tc: 900, Tm: ws.T[2], q: ws.q }, cooling: cool, tbc: o.t_tbc > 0, tbcT: Math.max(1e-6, o.t_tbc) }, true);
  };
  const s = Slider({ label: 'Coating thickness', min: 0, max: 300, step: 5, value: 0, fmt: v => fmt(v) + ' µm', ticks: [[150, 'typical']], onInput: v => { o.t_tbc = v * 1e-6; draw(); } });
  box.appendChild(s);
  sw.addEventListener('click', () => { if (sw.disabled) return; cool = !cool; sw.setAttribute('aria-checked', String(cool)); sw.querySelector('b').textContent = cool ? 'ON' : 'OFF'; draw(); });
  box.appendChild(Predict({ id: 'h5-off', q: 'Coating at its thickest. Now switch the cooling off. The metal ends up…', opts: ['about 150 K below the gas', 'about 50 K below', 'at gas temperature'], correct: 2, reveal: () => 'All the steps collapse: with no heat flowing, there is no drop across any layer. Flip the switch below and watch.', after: () => { sw.disabled = false; s.set(300); o.t_tbc = 300e-6; draw(); sw.classList.add('pulse'); } }));
  box.appendChild(sw);
  on('theme', () => st.isConnected && st.redraw()); on('resize', () => st.isConnected && st.redraw());
  setTimeout(draw, 0); return box;
}
function SpendCoating() {
  const box = h('div'); const st = { t: 150, k: 1.6, mode: 'air' };
  const out = h('div'); const tl = Tiles();
  const draw = () => {
    const ov = { t_tbc: st.t * 1e-6, k_tbc: st.k };
    let html = '';
    if (st.mode === 'life') {
      const Tb = PHYS.maxMetal(0.0223, { t_tbc: 0 }), Tc = PHYS.maxMetal(0.0223, ov), dT = Tb - Tc;
      const f = PHYS.lmLife(Tc, Tb) / 10000;
      tl.set([[fmt(Tb) + ' K', 'bare metal'], [fmt(Tc) + ' K', 'coated metal'], [f > 10 ? '> × 10' : '× ' + fmt(f, 1), 'creep life (Larson–Miller)', 'hl']]);
      html = `<p class="p"><b>${fmt(dT)} K cooler:</b> ${f > 10 ? 'life longer by far more than 10×; in practice something else then limits it.' : 'life about ' + fmt(f, 1) + ' times longer.'}</p>`;
    } else if (st.mode === 'air') {
      const mb = PHYS.requiredFlow(1300, { t_tbc: 0 }), mc = PHYS.requiredFlow(1300, ov);
      tl.set([[fmt(mb * 1000, 1) + ' g/s', 'bare blade'], [fmt(mc * 1000, 1) + ' g/s', 'coated blade', 'hl'], [fmt(100 * (1 - mc / mb)) + '%', 'air saved']]);
      html = `<p class="p"><b>${fmt(st.t)} µm of ceramic saves ${fmt(100 * (1 - mc / mb))}% of this blade's cooling air.</b> <span class="small">Reference (EB-PVD k = 1.0): 34.2 g/s bare → 25.1 (100 µm) → 22.3 (150 µm) → 20.0 (200 µm) → 16.6 (300 µm).</span></p>`;
    } else {
      const gb = PHYS.allowableGas(0.0223, 1300, { t_tbc: 0 }), gc = PHYS.allowableGas(0.0223, 1300, ov);
      tl.set([[fmt(Math.round(gb / 10) * 10) + ' K', 'gas allowed, bare'], [fmt(Math.round(gc / 10) * 10) + ' K', 'gas allowed, coated', 'hl'], ['+' + fmt(Math.round((gc - gb) / 10) * 10) + ' K', 'hotter engine']]);
      html = `<p class="p">In this simple model, two sheets of paper's worth of ceramic is worth about 200 K of gas temperature. Real designers bank less, because they must survive a chip.</p>`;
    }
    out.innerHTML = html;
    setCtl({ tbc: st.t > 0, tbcT: Math.max(1e-6, st.t * 1e-6), kT: st.k }, true);
  };
  box.appendChild(Slider({ label: 'Coating thickness', min: 0, max: 300, step: 5, value: 150, fmt: v => fmt(v) + ' µm', onInput: v => { st.t = v; draw(); } }));
  box.appendChild(h('p', { cls: 'small', style: 'margin:6px 0 0', text: 'Coating type (conductivity)' }));
  box.appendChild(Seg([[0.9, 'Plasma-sprayed 0.9'], [1.6, 'EB-PVD 1.6'], [0.6, 'Next generation 0.6']], 1.6, v => { st.k = v; draw(); }, 'Coating type'));
  box.appendChild(h('p', { cls: 'small', style: 'margin:8px 0 0', text: 'What do you want to buy with it?' }));
  box.appendChild(Seg([['life', 'A longer life'], ['air', 'Less cooling air'], ['hot', 'A hotter engine']], 'air', v => { st.mode = v; draw(); }, 'What to buy'));
  box.appendChild(tl); box.appendChild(out);
  box.appendChild(Predict({ id: 'h5-chip', q: 'Chip the coating. A fingernail-sized flake comes off. The metal underneath rises by about…', opts: ['about 10 K', 'about 40 K', 'about 100 K'], correct: 2, reveal: () => 'Look at the blade: a patch has lost its coating and glows. <b>About +' + fmt(PHYS.wallStack(Object.assign({}, defW, { t_tbc: 0, eta: 0.25 })).T[2] - PHYS.wallStack(Object.assign({}, defW, { eta: 0.25 })).T[2]) + ' K there.</b> This is why coatings were treated as a bonus for decades before designers dared to rely on them.', after: () => { setCtl({ chip: true, view: 'solid' }); emit('seeit', { pose: 'chip' }); } }));
  setTimeout(draw, 0); return box;
}

/* ---------- h3 widgets ---------- */
function Tour(stops, label) {
  const box = h('div'); let i = 0;
  const txt = h('p', { cls: 'p', 'aria-live': 'polite', style: 'min-height:72px' }); const n = h('p', { cls: 'hstep' });
  const row = h('div', { cls: 'brow' });
  const bk = h('button', { type: 'button', cls: 'btn o sm', html: ico('prev') + 'Back' }); const nx = h('button', { type: 'button', cls: 'btn p sm', html: 'Next' + ico('next') });
  row.appendChild(bk); row.appendChild(nx);
  const go = j => { i = clamp(j, 0, stops.length - 1); const s = stops[i]; n.textContent = `${label || 'Stop'} ${i + 1} of ${stops.length}`; txt.innerHTML = s.t; bk.disabled = i === 0; nx.innerHTML = i === stops.length - 1 ? 'Start again' + ico('reset') : 'Next' + ico('next'); s.go && s.go(); };
  bk.addEventListener('click', () => go(i - 1)); nx.addEventListener('click', () => go(i === stops.length - 1 ? 0 : i + 1));
  box.appendChild(n); box.appendChild(txt); box.appendChild(row);
  const st = h('button', { type: 'button', cls: 'btn p', html: ico('play') + 'Start the tour' });
  st.addEventListener('click', () => { st.replaceWith(box); go(0); });
  const w = h('div'); w.appendChild(st); return w;
}
function FeatureChooser() {
  const F = [['Smooth channel', 1, 1, 1.0, 'nowhere, if it can be helped'], ['90° ribs', 2.2, 6, 1.21, 'older designs'], ['45°–60° angled or V ribs', 2.8, 8, 1.40, 'serpentine passes'], ['Pin-fin bank', 2.5, 10, null, 'trailing edge'], ['Impingement jets', 4, null, null, 'leading edge, vane inserts']];
  const box = h('div'); let sel = 2, t0 = now();
  const cards = h('div', { style: 'display:flex;flex-wrap:wrap;gap:6px;margin:8px 0' });
  const cv = h('canvas', { cls: 'wcv dark', role: 'img', 'aria-label': 'Flow pattern of the chosen feature' });
  const bars = h('div', { cls: 'bars' }); const note = h('p', { cls: 'small', style: 'margin:6px 0 0' });
  F.forEach((f, i) => cards.appendChild(h('button', { type: 'button', cls: 'chip', style: 'height:40px;color:var(--s-ink);border-color:var(--s-line)', 'aria-pressed': String(i === sel), text: f[0], onclick: () => { sel = i; $$('.chip', cards).forEach((b, j) => b.setAttribute('aria-pressed', String(j === i))); paint(); emit('highlight', [['smooth'], ['ribs'], ['ribs'], ['pins'], ['jets']][i]); } })));
  const paint = () => {
    const f = F[sel];
    bars.innerHTML = `<div class="bar"><div class="bl"><span>Heat transfer ×</span><span class="mono">${f[0].startsWith('Pin') ? 'about 2–3' : f[0].startsWith('Imp') ? 'about 3–5 locally' : 'about ' + fmt(f[1], 1)}</span></div><div class="bt"><i style="width:${f[1] / 5 * 100}%"></i></div></div>
      <div class="bar c"><div class="bl"><span>Pressure loss ×</span><span class="mono">${f[2] == null ? 'uses pressure drop directly' : f[0].startsWith('Pin') ? 'high' : 'about ' + fmt(f[2])}</span></div><div class="bt"><i style="width:${(f[2] || 7) / 10 * 100}%"></i></div></div>
      ${f[3] ? `<div class="bar g"><div class="bl"><span>Figure of merit (Nu/Nu₀)/(f/f₀)<sup>1/3</sup></span><span class="mono">${fmt(f[3], 2)}</span></div><div class="bt"><i style="width:${f[3] / 1.6 * 100}%"></i></div></div>` : ''}`;
    note.innerHTML = `Where on the blade: ${f[4]}.` + (sel === 2 ? ' Angled ribs win because they also set up a swirl that keeps sweeping the wall.' : '');
  };
  const draw = () => {
    if (!cv.isConnected) return;
    const { c, w, h: H } = fitCanvas(cv, 150); c.clearRect(0, 0, w, H);
    const t = S.rm ? 0 : (now() - t0) / 1000; c.fillStyle = '#8f969e'; c.fillRect(0, H - 18, w, 18); c.fillRect(0, 0, w, 10);
    c.strokeStyle = '#7fb2ff'; c.lineWidth = 2;
    if (sel === 0) { for (let k = 0; k < 7; k++) { const y = 20 + k * 17; const x = ((t * 60 + k * 37) % (w + 60)) - 60; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 40 * (1 - Math.abs(y - 70) / 90), y); c.stroke(); } }
    else if (sel === 1 || sel === 2) {
      c.fillStyle = '#b9bec5'; for (let x = 30; x < w; x += 70) { c.fillRect(x, H - 30, 8, 12); }
      for (let x = 30; x < w; x += 70) { c.beginPath(); c.arc(x + 24, H - 30, 11, 0, 7); c.stroke(); }
      for (let k = 0; k < 6; k++) { const y = 20 + k * 15; const x = ((t * 70 + k * 41) % (w + 60)) - 60; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 36, y + (sel === 2 ? Math.sin(t * 3 + k) * 6 : 0)); c.stroke(); }
      if (sel === 2) { c.strokeStyle = '#ffb14a'; for (let x = 60; x < w; x += 140) { c.beginPath(); c.ellipse(x, 60, 26, 30, 0, t * 2, t * 2 + 4.6); c.stroke(); } }
    } else if (sel === 3) {
      c.fillStyle = '#b9bec5'; for (let x = 40, r = 0; x < w; x += 46, r++) for (let y = 34 + (r % 2) * 22; y < H - 26; y += 44) { c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); }
      for (let k = 0; k < 8; k++) { const y = 22 + k * 14, x = ((t * 60 + k * 53) % (w + 40)) - 40; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 14, y + Math.sin(x / 20) * 8, x + 30, y); c.stroke(); }
    } else {
      for (let j = 0; j < 4; j++) { const X = 40 + j * (w - 80) / 3; c.fillStyle = '#8f969e'; c.fillRect(X - 16, 10, 12, 18); c.fillRect(X + 4, 10, 12, 18); const ph = (t * 1.6 + j * .3) % 1; c.strokeStyle = '#7fb2ff'; c.beginPath(); c.moveTo(X, 28); c.lineTo(X, 28 + ph * (H - 46)); c.stroke(); c.beginPath(); c.moveTo(X, H - 20); c.quadraticCurveTo(X + 20, H - 22, X + 20 + ph * 30, H - 24); c.moveTo(X, H - 20); c.quadraticCurveTo(X - 20, H - 22, X - 20 - ph * 30, H - 24); c.stroke(); c.fillStyle = '#ffd27a'; c.beginPath(); c.arc(X, H - 19, 3, 0, 7); c.fill(); }
    }
    /* labels, on pills so the moving flow never hides them */
    const pill = (txt, x, y, col, al) => { c.font = '600 14px "Inter Tight",sans-serif'; const tw = c.measureText(txt).width; const x0 = clamp(al === 'right' ? x - tw - 8 : x, 2, w - tw - 10); c.fillStyle = '#0c0f14d9'; c.fillRect(x0, y - 15, tw + 8, 20); c.fillStyle = col; c.textAlign = 'left'; c.fillText(txt, x0 + 4, y); };
    pill('main flow →', 8, 30, '#7fb2ff');
    if (sel === 1 || sel === 2) {
      const bx = 100; c.fillStyle = '#5fd39a'; c.beginPath(); c.arc(bx + 52, H - 19, 5, 0, 7); c.fill();
      pill('separation bubble', bx + 10, H - 46, '#ffb14a', 'right'); pill('reattachment: best cooling', bx + 44, H - 46, '#5fd39a');
    } else if (sel === 3) pill('pins stir the flow and add surface', 8, H - 26, '#e9e6df');
    else if (sel === 4) pill('jet hits the wall: strongest cooling', 8, H - 30, '#ffd27a');
    else pill('thick, lazy layer at the wall', 8, H - 26, '#e9e6df');
    setTimeout(() => requestAnimationFrame(draw), S.rm ? 400 : 50);
  };
  box.appendChild(cards); box.appendChild(cv); box.appendChild(bars); box.appendChild(note);
  paint(); setTimeout(draw, 0); return box;
}
function RibLab() {
  const box = h('div'); const st = { E: 1, D: 3, m: 22.3, spin: false, pass: 0 }; let touched = false;
  const tl = Tiles(); const bud = h('div', { cls: 'bars' }); const goal = h('div', { cls: 'tile hl', style: 'margin:10px 0' });
  let best = +store.get('jea-h-ribbest') || null; const spinBox = h('div', { cls: 'bars' });
  const draw = () => {
    const A = 12e-6 * Math.pow(st.D / 3, 2), ov = { E_rib: st.E, Dh: st.D / 1000, A_ch: A };
    const bs = PHYS.bladeSummary(st.m / 1000, ov), dp = PHYS.passageDp(st.m / 1000, st.D / 1000, A, st.E, 0.15);
    const over = dp.dp > 3e5, ok = bs.Tmax <= 1300.5 && !over;
    tl.set([[fmt(bs.hc) + ' W/m²K', 'coolant-side h'], [fmt(bs.Tout) + ' K', 'coolant leaves at'], [fmt(bs.Tmax) + ' K', 'hottest metal', bs.Tmax > 1300.5 ? 'bad' : 'good'], [fmt(st.m * 80 / 57 / 10, 2) + '%', 'air used, % of core']]);
    bud.innerHTML = `<div class="bar ${over ? '' : 'c'}"><div class="bl"><span>Serpentine pressure loss</span><span class="mono">${fmt(dp.dp / 1e5, 2)} of 3 bar</span></div><div class="bt"><i style="width:${clamp(dp.dp / 3e5, 0, 1) * 100}%;${over ? 'background:#e5281a' : ''}"></i></div></div>` + (over ? '<p class="tag bad">Back-flow risk: hot gas could enter the holes</p>' : '');
    if (ok && touched && (best == null || st.m < best - 0.05)) { best = st.m; store.set('jea-h-ribbest', String(best)); }
    goal.innerHTML = `<div class="l">Goal</div><div style="font:600 16px/22px var(--f-ui)">Hold 1,300 K with the least air, without breaking the pressure budget.</div><div class="v" style="margin-top:4px">${best ? 'Your best: ' + fmt(best, 1) + ' g/s' : 'No valid design yet'}</div><div class="l">${ok ? '✓ This design works.' : bs.Tmax > 1300.5 ? 'Too hot: more air, or better ribs.' : 'Over the pressure budget.'}</div>`;
    if (st.spin) { const out = st.pass !== 1; const lw = out ? 0.7 : 1.2, tw = out ? 1.5 : 0.9; spinBox.innerHTML = `<div class="bar c"><div class="bl"><span>Leading wall (${out ? 'outward pass' : 'inward pass'})</span><span class="mono">× ${lw}</span></div><div class="bt"><i style="width:${lw / 1.6 * 100}%"></i></div></div><div class="bar"><div class="bl"><span>Trailing wall</span><span class="mono">× ${tw}</span></div><div class="bt"><i style="width:${tw / 1.6 * 100}%"></i></div></div><p class="teach">Teaching model: right shape, not design data (rotation number 0.25, after Wagner, Johnson & Hajek).</p>`; } else spinBox.innerHTML = '';
    setCtl({ E: st.E, Dh: st.D / 1000, flow: st.m / 1000, spin: st.spin ? (st.pass === 1 ? -1 : 1) : 0 }, true);
  };
  const g = h('div', { cls: 'ctlgrid' });
  g.appendChild(Slider({ label: 'Feature strength E', min: 1, max: 3.5, step: 0.05, value: 1, fmt: v => v < 1.05 ? 'smooth' : '× ' + fmt(v, 2), onInput: v => { st.E = v; touched = true; draw(); } }));
  g.appendChild(Slider({ label: 'Passage size D', min: 2, max: 5, step: 0.05, value: 3, fmt: v => fmt(v, 2) + ' mm', onInput: v => { st.D = v; touched = true; draw(); } }));
  g.appendChild(Slider({ label: 'Coolant flow per blade', min: 5, max: 60, step: 0.1, value: 22.3, fmt: v => fmt(v, 1) + ' g/s', onInput: v => { st.m = v; touched = true; draw(); } }));
  box.appendChild(g); box.appendChild(tl); box.appendChild(bud); box.appendChild(goal);
  const sp = h('div', { cls: 'brow' });
  sp.appendChild(Toggle('Spin the blade', false, v => { st.spin = v; draw(); }));
  sp.appendChild(Seg([[0, 'Pass 1 (out)'], [1, 'Pass 2 (in)'], [2, 'Pass 3 (out)']], 0, v => { st.pass = v; draw(); }, 'Which pass'));
  box.appendChild(sp); box.appendChild(spinBox);
  box.appendChild(h('p', { cls: 'small', html: 'Reference points from the model at 1,300 K: E = 1 → 33.1 g/s · 1.5 → 26.9 · 2 → 23.9 · 2.5 → 22.3 · 3 → 21.2 · 3.5 → 20.4. At E = 2.5: D = 2 mm → 19.0 · 2.5 → 20.5 · 3 → 22.3 · 4 → 27.0 · 5 → 33.2 g/s. Pressure loss rises steeply as D falls: that is the trade.' }));
  box.appendChild(h('p', { cls: 'teach', text: 'The friction link Ef ≈ 2 + 4·(E − 1) is a teaching fit: right shape, not design data.' }));
  setTimeout(draw, 0); return box;
}

/* ---------- h4 widgets ---------- */
function FilmLab() {
  const box = h('div'); const st = { M: 1.0, shaped: false, DR: 2.0, xd: 10 };
  const cv = h('canvas', { cls: 'wcv', role: 'img', 'aria-label': 'Film cooling jet, side view and top view' });
  const ch = Chart(200); const tl = Tiles(); let best = null;
  const draw = () => {
    const { c, w, h: H } = fitCanvas(cv, 300); const C = themeCol(); c.clearRect(0, 0, w, H);
    const Ie = PHYS.filmI(st.M, st.DR, st.shaped), lift = PHYS.sstep(0.4, 1.5, Ie);
    const X0 = 50, sx = xd => X0 + xd / 40 * (w - X0 - 12);
    /* side view */
    const top = 8, wall = 132;
    const gg = c.createLinearGradient(0, top, 0, wall); gg.addColorStop(0, '#ff7a2e55'); gg.addColorStop(1, '#ff7a2e22'); c.fillStyle = gg; c.fillRect(0, top, w, wall - top);
    c.fillStyle = '#8f969e'; c.fillRect(0, wall, w, 16);
    c.fillStyle = '#3f9cff'; c.beginPath(); c.moveTo(X0 - 22, wall + 16); c.lineTo(X0 - 6, wall + 16); c.lineTo(X0 + 4, wall); c.lineTo(X0 - 12, wall); c.fill();
    const dpx = (w - X0 - 12) / 40;
    /* side view: the jet as one smooth body, coloured along its length by how cool it still is */
    const up = [], lo = [], N = 80;
    for (let i = 0; i <= N; i++) { const xd = i / 2; const yc = (0.05 + 0.9 * lift * Math.pow(xd, 0.4)) * dpx * 1.6; const th = Math.max(4, (0.6 + xd * 0.08) * dpx * (st.shaped ? 1.5 : 1)); up.push([sx(xd), wall - yc - th]); lo.push([sx(xd), Math.min(wall, wall - yc + (lift < 0.25 ? 0 : th * 0.1))]); }
    const jg = c.createLinearGradient(sx(0), 0, sx(40), 0);
    for (let i = 0; i <= 10; i++) { const xd = i * 4, e = PHYS.film(Math.max(0.3, xd), st.M, st.shaped, st.DR), k = clamp(e / 0.5, 0, 1); jg.addColorStop(i / 10, `rgba(${lerp(255, 63, k) | 0},${lerp(122, 156, k) | 0},${lerp(46, 255, k) | 0},${(0.3 + 0.6 * k).toFixed(2)})`); }
    c.fillStyle = jg; c.beginPath(); c.moveTo(X0 + 4, wall); up.forEach(p => c.lineTo(p[0], p[1])); for (let i = lo.length - 1; i >= 0; i--) c.lineTo(lo[i][0], lo[i][1]); c.closePath(); c.fill();
    c.strokeStyle = '#3f9cffaa'; c.lineWidth = 1.5; c.beginPath(); up.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke();
    if (lift > 0.25) { c.fillStyle = '#ff6a26'; c.font = '600 14px "Inter Tight",sans-serif'; c.textAlign = 'left'; c.fillText('hot gas sneaks underneath →', sx(4), wall - 6); }
    c.fillStyle = C.ink; c.font = '500 14px "Inter Tight",sans-serif'; c.textAlign = 'left'; c.fillText('side view · hot gas →', 8, top + 18);
    /* thermometer strip: what the wall feels, with a labelled, bordered scale */
    const ys = wall + 22;
    const sg = c.createLinearGradient(sx(0), 0, sx(40), 0);
    for (let i = 0; i <= 20; i++) { const xd = i * 2, e = PHYS.film(Math.max(0.3, xd), st.M, st.shaped, st.DR); sg.addColorStop(i / 20, incCSS(1900 - e * 1000)); }
    c.fillStyle = sg; c.fillRect(sx(0), ys, sx(40) - sx(0), 12); c.strokeStyle = C.ink2; c.lineWidth = 1; c.strokeRect(sx(0) + .5, ys + .5, sx(40) - sx(0) - 1, 11);
    c.fillStyle = C.ink2; c.textAlign = 'right'; c.fillText('wall', sx(0) - 6, ys + 11);
    c.textAlign = 'left'; c.fillText('↑ wall feels T_aw · pale = protected', 8, ys + 30);
    /* top view */
    const tv = ys + 40, tvh = H - tv - 6;
    c.fillStyle = '#8f969e55'; c.fillRect(0, tv, w, tvh);
    for (let hI = 0; hI < 3; hI++) {
      const yc = tv + tvh * (hI + .5) / 3, sp = xd => Math.min((st.shaped ? 0.5 : 0.18) * tvh / 3 + xd * (st.shaped ? 0.9 : 0.5), tvh / 6);
      const tg = c.createLinearGradient(sx(0), 0, sx(40), 0);
      for (let i = 0; i <= 10; i++) { const xd = Math.max(0.5, i * 4), e = PHYS.film(xd, st.M, st.shaped, st.DR), k = clamp(e / 0.5, 0, 1); tg.addColorStop(i / 10, `rgba(63,156,255,${(0.12 + 0.75 * k).toFixed(2)})`); }
      c.fillStyle = tg; c.beginPath(); c.moveTo(X0 - 4, yc - (st.shaped ? 6 : 3));
      for (let i = 1; i <= 80; i++) { const xd = i / 2; c.lineTo(sx(xd), yc - sp(xd)); }
      for (let i = 80; i >= 1; i--) { const xd = i / 2; c.lineTo(sx(xd), yc + sp(xd)); }
      c.lineTo(X0 - 4, yc + (st.shaped ? 6 : 3)); c.closePath(); c.fill();
      c.fillStyle = '#16181d'; c.beginPath(); if (st.shaped) { c.moveTo(X0 - 10, yc - 3); c.lineTo(X0 + 2, yc - 7); c.lineTo(X0 + 2, yc + 7); c.lineTo(X0 - 10, yc + 3); c.closePath(); } else c.ellipse(X0 - 4, yc, 4, 3, 0, 0, 7); c.fill();
    }
    c.fillStyle = C.ink; c.fillText('top view · three holes', 8, tv + 16);
    /* probe */
    c.strokeStyle = C.acc; c.lineWidth = 2; c.beginPath(); c.moveTo(sx(st.xd), top); c.lineTo(sx(st.xd), H - 4); c.stroke();
    const e = PHYS.film(st.xd, st.M, st.shaped, st.DR), I = st.M * st.M / st.DR;
    const stt = Ie < 0.4 ? ['Attached', 'ok'] : Ie < 1.0 ? ['Starting to lift', 'warn'] : ['Lifted off: hot gas underneath', 'bad'];
    tl.set([[fmt(I, 2), 'momentum ratio I' + (st.shaped ? ' (shaped: ÷ 6)' : '')], [fmt(e, 2), `η at x/d = ${fmt(st.xd)}`, 'hl'], [fmt(1900 - e * 1000) + ' K', 'T_aw at the probe'], [`<span class="tag ${stt[1]}">${stt[0]}</span>`, 'state']]);
    const pts = []; for (let i = 0; i <= 80; i++) { const xd = Math.max(0.5, i / 2); pts.push([xd, PHYS.film(xd, st.M, st.shaped, st.DR)]); }
    const avg = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    if (!best || avg > best.avg) best = { avg, pts, M: st.M, sh: st.shaped };
    ch.draw({ x: [0, 40], y: [0, 0.8], xl: 'distance downstream, x/d', yl: 'η', xt: [0, 10, 20, 30, 40], yt: [0, 0.2, 0.4, 0.6, 0.8], yf: v => fmt(v, 1), lines: [{ pts: best.pts, ghost: 1, c: '#888', label: `best so far (M ${fmt(best.M, 1)}${best.sh ? ', shaped' : ''})`, lp: .9, dy: -8 }, { pts, label: 'now', lp: .5 }], marks: [{ x: st.xd, y: e, label: 'η ' + fmt(e, 2) }] });
    S.liftoff = lift; setFilmStage();
  };
  const setFilmStage = () => { FILMM.sh = FILMM.ps = FILMM.ss = st.M / 1.2; SHAPED_BODY = st.shaped; S.filmLabShaped = st.shaped; updBlade(); };
  cv.addEventListener('pointerdown', e => { const r = cv.getBoundingClientRect(); st.xd = clamp(Math.round((e.clientX - r.left - 50) / (r.width - 62) * 40), 1, 40); xs.set(st.xd); draw(); });
  box.appendChild(cv);
  box.appendChild(h('div', { cls: 'brow', style: 'margin:8px 0 0' }, [Seg([[false, 'Round holes'], [true, 'Shaped (fan) holes']], false, v => { st.shaped = v; draw(); }, 'Hole shape')]));
  const g = h('div', { cls: 'ctlgrid' });
  const ms = Slider({ label: 'Blowing ratio M', min: 0.2, max: 3, step: 0.05, value: 1, fmt: v => fmt(v, 2), onInput: v => { st.M = v; draw(); } });
  g.appendChild(ms);
  g.appendChild(Slider({ label: 'Density ratio', min: 1, max: 2, step: 0.05, value: 2, fmt: v => fmt(v, 2) + (v < 1.05 ? ' (room-temperature lab)' : v > 1.95 ? ' (engine)' : ''), onInput: v => { st.DR = v; draw(); } }));
  const xs = Slider({ label: 'Probe at x/d', min: 1, max: 40, step: 1, value: 10, fmt: v => fmt(v), onInput: v => { st.xd = v; draw(); } }); g.appendChild(xs);
  box.appendChild(g); box.appendChild(tl); box.appendChild(ch);
  box.appendChild(h('p', { cls: 'teach', text: 'A teaching model that reproduces the shape of real data. Not a design correlation.' }));
  box.setM = (M, sh) => { st.M = M; ms.set(M); if (sh != null) st.shaped = sh; draw(); };
  setTimeout(draw, 0); on('theme', () => cv.isConnected && draw()); on('resize', () => cv.isConnected && draw());
  return box;
}
function RowTuner() {
  const box = h('div'); const st = { sh: 1.2, ps: 1.2, ss: 1.2, shaped: true }; let best = null;
  const cv = h('canvas', { cls: 'wcv', role: 'img', 'aria-label': 'Film effectiveness around the unrolled blade' }); const tl = Tiles(); const goal = h('div', { cls: 'tile hl', style: 'margin:10px 0' });
  const etaU = u => { let prod = 1; for (const r of ROWS) { const du = u - r.u, down = r.side < 0 ? du < 0 : r.side > 0 ? du > 0 : true; if (!down) continue; const M = r.grp === 'te' ? 1.2 : st[r.grp]; prod *= 1 - PHYS.film(Math.max(0.5, Math.abs(du) * 170), M, r.grp === 'sh' ? false : st.shaped); } return Math.min(0.75, 1 - prod); };
  const draw = () => {
    const { c, w, h: H } = fitCanvas(cv, 200); const C = themeCol(); c.clearRect(0, 0, w, H);
    const pl = 10, pr = 10, top = 16, bot = H - 62, X = u => pl + u * (w - pl - pr), Y = e => bot - e / 0.8 * (bot - top);
    c.fillStyle = '#3f9cff1a'; c.fillRect(X(0.1), top, X(0.9) - X(0.1), bot - top);
    c.strokeStyle = C.line; [0.2, 0.4, 0.6].forEach(e => { c.beginPath(); c.moveTo(pl, Y(e)); c.lineTo(w - pr, Y(e)); c.stroke(); });
    c.strokeStyle = C.bad; c.setLineDash([5, 4]); c.beginPath(); c.moveTo(pl, Y(0.2)); c.lineTo(w - pr, Y(0.2)); c.stroke(); c.setLineDash([]);
    c.strokeStyle = C.acc; c.lineWidth = 3; c.beginPath(); let mn = 1, sum = 0, n = 0;
    for (let i = 0; i <= 200; i++) { const u = i / 200, e = etaU(u); i ? c.lineTo(X(u), Y(e)) : c.moveTo(X(u), Y(e)); if (u >= 0.1 && u <= 0.9) { mn = Math.min(mn, e); sum += e; n++; } }
    c.stroke();
    for (let i = 0; i < 96; i++) { const u = (i + .5) / 96, e = etaU(u); const ws = PHYS.wallStack({ Tg: 1900, Tc: 1000, hg: 4500 * (0.72 + 0.95 * Math.exp(-Math.pow((u - 0.5) / 0.045, 2))), hc: 4500 * 1.2, t_tbc: 150e-6, k_tbc: 1, t_w: 1.2e-3, k_w: 22, eta: e }); c.fillStyle = incCSS(ws.T[2]); c.fillRect(X(i / 96), bot + 8, (w - pl - pr) / 96 + 1, 14); }
    c.font = '500 14px "Inter Tight",sans-serif'; c.fillStyle = C.ink2; c.textAlign = 'left'; c.fillText('TE · pressure side', pl, H - 8); c.textAlign = 'center'; c.fillText('LE', X(0.5), H - 8); c.textAlign = 'right'; c.fillText('suction side · TE', w - pr, H - 8);
    ROWS.forEach(r => { c.fillStyle = r.grp === 'sh' ? '#3f9cff' : C.ink; c.beginPath(); c.moveTo(X(r.u), bot + 26); c.lineTo(X(r.u) - 5, bot + 34); c.lineTo(X(r.u) + 5, bot + 34); c.fill(); });
    c.fillStyle = C.bad; c.textAlign = 'left'; c.fillText('η = 0.2', pl + 4, Y(0.2) - 4);
    const air = (st.sh * 3 * 14 + st.ps * 24 + st.ss * 12 * 0.8) / (1.2 * (42 + 24 + 9.6)) * 22.3 * 0.6;
    tl.set([[fmt(sum / n, 2), 'average η (nose to 80% chord)'], [fmt(mn, 2), 'minimum η between rows', mn >= 0.2 ? 'good' : 'bad'], [fmt(air, 1) + ' g/s', 'film air used per blade']]);
    const win = mn >= 0.2 && air < 7; if (win && (best == null || air < best)) { best = air; }
    goal.innerHTML = `<div class="l">Goal</div><div style="font:600 16px/22px var(--f-ui)">Keep η above 0.2 everywhere from nose to 80% chord, using under 7 g/s of film air.</div><div class="l">${win ? '✓ Done with ' + fmt(air, 1) + ' g/s. Every gram saved goes back to the combustor. ' + (air <= best + 0.05 ? 'Your best so far; about 5 g/s is possible.' : 'Your best: ' + fmt(best, 1) + ' g/s.') : mn >= 0.2 ? 'Covered, but ' + fmt(air, 1) + ' g/s is wasteful: lower the rows that have margin.' : 'Gap: find where the curve dips under the red line and strengthen the row upstream of it.'}</div>`;
    FILMM.sh = st.sh / 1.2; FILMM.ps = st.ps / 1.2; FILMM.ss = st.ss / 1.2; SHAPED_BODY = st.shaped; updBlade();
  };
  box.appendChild(cv); box.appendChild(tl); box.appendChild(goal);
  const g = h('div', { cls: 'ctlgrid' });
  [['sh', 'Showerhead M'], ['ps', 'Pressure-side rows M'], ['ss', 'Suction-side row M']].forEach(([k, l]) => g.appendChild(Slider({ label: l, min: 0, max: 3, step: 0.05, value: 1.2, fmt: v => fmt(v, 2), onInput: v => { st[k] = v; draw(); } })));
  box.appendChild(g);
  box.appendChild(Seg([[true, 'Shaped body rows'], [false, 'Round body rows']], true, v => { st.shaped = v; draw(); }, 'Body row hole shape'));
  setTimeout(draw, 0); on('theme', () => cv.isConnected && draw()); on('resize', () => cv.isConnected && draw());
  return box;
}

/* ---------- h12 widgets ---------- */
function MarchStrip() {
  const box = h('div'); const cv = h('canvas', { cls: 'wcv', role: 'img', 'aria-label': 'The blade unrolled as 20 cells from root to tip, with a coolant token marching up' });
  const info = h('p', { cls: 'mono', style: 'font-size:14px;margin:6px 0 0;min-height:40px', 'aria-live': 'polite' });
  let k = 0, timer = 0; const rows = () => PHYS.march(0.0223);
  const draw = () => {
    const { c, w, h: H } = fitCanvas(cv, 190); const C = themeCol(); c.clearRect(0, 0, w, H); const r = rows(), N = 20, cw = (w - 20) / N;
    for (let i = 0; i < N; i++) {
      const x = 10 + i * cw, rr = r[i];
      c.fillStyle = i < k ? incCSS(rr.Tmo) : C.line; c.fillRect(x + 1, 110, cw - 2, 30);
      if (i === k - 1) { c.strokeStyle = C.acc; c.lineWidth = 2; c.strokeRect(x + 1, 110, cw - 2, 30); }
    }
    const sy = T => 96 - (T - 800) / 1200 * 86;
    /* ghost picture from the start: the gas profile the coolant will meet, the limit, and the metal so far */
    c.setLineDash([4, 4]); c.strokeStyle = C.bad; c.lineWidth = 1; c.beginPath(); c.moveTo(10, sy(1300)); c.lineTo(w - 10, sy(1300)); c.stroke(); c.setLineDash([]);
    c.strokeStyle = '#c4472b'; c.globalAlpha = k ? .35 : .8; c.lineWidth = 2; c.beginPath(); r.forEach((rr, i) => { const x = 10 + (i + .5) * cw; i ? c.lineTo(x, sy(rr.Tg)) : c.moveTo(x, sy(rr.Tg)); }); c.stroke(); c.globalAlpha = 1;
    if (k > 1) { c.strokeStyle = C.ink; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < k; i++) { const x = 10 + (i + .5) * cw; i ? c.lineTo(x, sy(r[i].Tmo)) : c.moveTo(x, sy(r[i].Tmo)); } c.stroke(); }
    if (k === 0) { c.font = '500 14px "Inter Tight",sans-serif'; c.textAlign = 'left'; c.fillStyle = '#c4472b'; c.fillText('gas, hottest at mid-span', 14, sy(1700)); c.fillStyle = C.bad; c.fillText('metal limit 1,300 K', 14, sy(1300) - 5); }
    if (k > 0) {
      const rr = r[k - 1], x = 10 + (k - 0.5) * cw;
      const pts = [[x - 26, sy(rr.Tg)], [x - 16, sy(rr.Taw)], [x - 8, sy(rr.Ttbc)], [x, sy(rr.Tmo)], [x + 8, sy(rr.Tmi)], [x + 20, sy(rr.Tc)]];
      c.strokeStyle = C.acc; c.lineWidth = 2.5; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke();
      c.font = '500 14px "JetBrains Mono",monospace'; c.fillStyle = C.ink; c.textAlign = x > w * .6 ? 'right' : 'left'; c.fillText(`metal ${fmt(rr.Tmo)} K`, x + (x > w * .6 ? -30 : 28), 30);
    }
    if (k >= 20) { let hi = 0; r.forEach((rr, i) => { if (rr.Tmo > r[hi].Tmo) hi = i; }); c.strokeStyle = C.acc; c.lineWidth = 2.5; c.beginPath(); c.arc(10 + (hi + .5) * cw, 125, 20, 0, 7); c.stroke(); }
    const tx = 10 + Math.min(k, 19.5) * cw + (k ? 0 : cw / 2), Tc = k === 0 ? 900 : (k < 20 ? r[k].Tc : r.Tout);
    const cc = coolRGB(Tc); c.fillStyle = `rgb(${cc.map(v => v | 0)})`; c.beginPath(); c.arc(Math.min(tx, w - 16), 160, 10, 0, 7); c.fill();
    c.font = '500 14px "JetBrains Mono",monospace'; c.fillStyle = C.ink; c.textAlign = 'center'; c.fillText(fmt(Tc) + ' K', clamp(tx, 40, w - 40), 186);
    c.font = '500 14px "Inter Tight",sans-serif'; c.fillStyle = C.ink2; c.textAlign = 'left'; c.fillText('root', 10, 104); c.textAlign = 'right'; c.fillText('tip', w - 10, 104);
    info.textContent = k === 0 ? 'Coolant token at the root: 900 K.' : k < 20 ? `Step ${k}: gas ${fmt(r[k - 1].Tg)} K, metal ${fmt(r[k - 1].Tmo)} K, heat flux ${fmt(r[k - 1].q / 1e6, 2)} MW/m². Coolant now ${fmt(r[k].Tc)} K.` : `At the tip. Hottest metal ${fmt(Math.max(...r.map(x => x.Tmo)))} K, near the tip; coolant leaves at ${fmt(r.Tout)} K.`;
  };
  const row = h('div', { cls: 'brow' });
  row.appendChild(h('button', { type: 'button', cls: 'btn p sm', text: 'March one step', onclick: () => { clearInterval(timer); k = Math.min(20, k + 1); draw(); } }));
  row.appendChild(h('button', { type: 'button', cls: 'btn o sm', text: 'Run to the tip', onclick: () => { clearInterval(timer); timer = setInterval(() => { k++; draw(); if (k >= 20) clearInterval(timer); }, S.rm ? 1 : 125); } }));
  row.appendChild(h('button', { type: 'button', cls: 'btn o sm', html: ico('reset') + 'Reset', onclick: () => { clearInterval(timer); k = 0; draw(); } }));
  box.appendChild(cv); box.appendChild(info); box.appendChild(row);
  setTimeout(draw, 0); on('theme', () => cv.isConnected && draw()); on('resize', () => cv.isConnected && draw());
  return box;
}
function LiveModel() {
  const box = h('div');
  const chA = Chart(260), chB = Chart(230), tl = Tiles();
  const sl = {}; const mis = Missions([
    ['It starts at 35 g/s: safe, but wasteful. Find the smallest flow that still holds 1,300 K.', '22.3 g/s. You have just done the hands-on exercise by hand.'],
    ['Take the coating off. How much air now?', '34.2 g/s: half as much again. That is what 150 µm of ceramic is worth.'],
    ['Put the coating back and switch the film off.', '39.0 g/s. The blanket is worth even more than the glove.'],
    ['New engine: gas 100 K hotter. Hold 1,300 K <b>without</b> using more than 22.3 g/s.', 'You traded materials and geometry for air. That trade, repeated for fifty years, is the history of the jet engine: turbine entry temperature has climbed by roughly 10 K a year since the 1940s, with more of the gain coming from cooling than from materials.'],
    ['Free design: survive 2,000 K gas using under 3% of core air.', 'Saved as “Your blade”. It appears on the finish card.']]);
  const your = h('div');
  let solving = null, moved = false;
  const check = (bs) => {
    const m = S.flow * 1000, base = S.Tg === 1900 && S.Tc === 900 && S.E === 2.5 && S.limit === 1300 && S.kT === 1 && Math.abs(S.tbcT - 150e-6) < 1e-9 && S.cooling;
    const ok = bs.Tmax <= S.limit + 0.5;
    if (!moved) return;
    if (base && S.tbc && S.film && ok && m >= 21.8 && m <= 22.8) mis.tick(0, true);
    if (base && !S.tbc && S.film && ok && m >= 33.5 && m <= 35) mis.tick(1, true);
    if (base && S.tbc && !S.film && ok && m >= 38 && m <= 40) mis.tick(2, true);
    if (S.Tg >= 1999 && S.Tc === 900 && S.limit <= 1300 && ok && m <= 22.35 && S.cooling) mis.tick(3, true);
    const pct = m * 80 / 57 / 10;
    if (S.Tg >= 1999 && S.limit <= 1300 && ok && pct < 3 && S.cooling) { mis.tick(4, true); const d = { Tg: S.Tg, flow: S.flow, pct, tbc: S.tbc ? S.tbcT : 0, E: S.E, film: S.film }; store.set('jea-h-model', JSON.stringify(d)); your.innerHTML = `<div class="tile hl" style="margin:8px 0"><div class="l">Your blade</div><div class="v">${fmt(S.Tg)} K gas · ${fmt(m, 1)} g/s · ${fmt(pct, 2)}% of core</div><div class="l">coating ${fmt(d.tbc * 1e6)} µm · ribs E ${fmt(S.E, 1)} · film ${S.film ? 'on' : 'off'} · hottest metal ${fmt(bs.Tmax)} K</div></div>`; }
  };
  const draw = (bsx) => {
    if (!box.isConnected) return;
    const bs = BS, rows = bs.rows, C = themeCol();
    const z = r => r.z * 100;
    chA.draw({ x: [800, 2100], y: [0, 100], xl: 'temperature, K', yl: 'span, % (root to tip)', xt: [900, 1300, 1700, 2100], yt: [0, 25, 50, 75, 100], pl: 62,
      vl: [{ x: S.limit, label: 'limit ' + fmt(S.limit), c: C.bad, bottom: 1 }],
      lines: [{ pts: rows.map(r => [r.Tg, z(r)]), c: '#c4472b', label: 'gas', lp: .5, align: 'left', dx: 6, dy: 4 }, { pts: rows.map(r => [r.Ttbc, z(r)]), c: '#ff7a2e', label: 'coating', lp: .2, align: 'left', dx: 6 }, { pts: rows.map(r => [r.Tmo, z(r)]), c: C.ink, label: 'metal', lp: .45, align: 'right', dx: -8 }, { pts: rows.map(r => [r.Tc, z(r)]), c: '#3f9cff', label: 'coolant', lp: .3, align: 'left', dx: 6 }],
      marks: [{ x: bs.hot.Tmo, y: z(bs.hot), ring: 1, label: 'hottest ' + fmt(bs.hot.Tmo) + ' K', left: true, dy: 26 }] });
    const pts = []; for (let g = 2; g <= 60; g += 1) pts.push([g, PHYS.maxMetal(g / 1000, bladeOver())]);
    const marks = [{ x: S.flow * 1000, y: S.cooling ? bs.Tmax : NaN, label: fmt(S.flow * 1000, 1) + ' g/s' }];
    if (solving) { marks.push({ x: solving.lo * 1000, y: PHYS.maxMetal(solving.lo, bladeOver()), c: '#e5281a', r: 5 }); marks.push({ x: solving.hi * 1000, y: PHYS.maxMetal(solving.hi, bladeOver()), c: '#3f9cff', r: 5 }); }
    chB.draw({ x: [0, 60], y: [1000, 2000], xl: 'coolant per blade, g/s', yl: 'hottest metal, K', xt: [0, 10, 20, 30, 40, 50, 60], yt: [1000, 1200, 1400, 1600, 1800, 2000], pl: 62,
      hl: [{ y: S.limit, label: 'limit ' + fmt(S.limit) + ' K', c: C.bad }], lines: [{ pts, label: 'more air, cooler metal… slowly', lp: .62, dy: -12, align: 'left' }], marks: marks.filter(m => isFinite(m.y)) });
    const m = S.flow * 1000, pct = m * 80 / 57 / 10, lf = PHYS.lifeFactor(bs.Tmax);
    tl.set([[fmt(pct, 2) + '%', 'air for the row, % of core'], [fmt(S.cooling ? bs.Tout : S.Tg) + ' K', 'coolant exit'], [fmt(S.cooling ? bs.eps : 0, 2), 'cooling effectiveness'], [fmt(S.cooling ? bs.Q / 1000 : 0, 1) + ' kW', 'heat removed per blade'], [lf > 10 ? '> × 10' : lf < 0.01 ? '< × 0.01' : '× ' + fmt(lf, lf < 1 ? 2 : 1), 'life vs 1,300 K', bs.Tmax > S.limit + .5 ? 'bad' : 'good'], ['0.5–1%', 'fuel-burn cost for every 1% of core air spent this way (roughly)']]);
    check(bs);
  };
  const g = h('div', { cls: 'ctlgrid' });
  const mk = (k, o) => { const s = Slider(Object.assign(o, { onInput: v => { moved = true; setCtl({ [k]: o.map ? o.map(v) : v }); } })); sl[k] = s; g.appendChild(s); };
  mk('flow', { label: 'Coolant flow per blade', min: 0, max: 60, step: 0.1, value: 22.3, fmt: v => fmt(v, 1) + ' g/s', map: v => v / 1000, ticks: [[22.3, 'design']] });
  mk('Tg', { label: 'Gas temperature', min: 1600, max: 2100, step: 10, value: 1900, fmt: v => fmt(v) + ' K' });
  mk('Tc', { label: 'Coolant supply temperature', min: 700, max: 1000, step: 10, value: 900, fmt: v => fmt(v) + ' K' });
  mk('tbcT', { label: 'Coating thickness', min: 0, max: 300, step: 5, value: 150, fmt: v => fmt(v) + ' µm', map: v => Math.max(1e-9, v * 1e-6) });
  mk('E', { label: 'Rib strength E', min: 1, max: 3.5, step: 0.05, value: 2.5, fmt: v => '× ' + fmt(v, 2) });
  mk('limit', { label: 'Metal limit', min: 1200, max: 1400, step: 5, value: 1300, fmt: v => fmt(v) + ' K' });
  const tg = h('div', { cls: 'brow' }); const tf = Toggle('Film cooling', true, v => setCtl({ film: v })), tt = Toggle('Coating on', true, v => setCtl({ tbc: v }));
  tg.appendChild(tf); tg.appendChild(tt);
  const solveB = h('button', { type: 'button', cls: 'btn p sm', text: 'Solve it for me' }); tg.appendChild(solveB);
  const log = h('p', { cls: 'mono', style: 'font-size:14px;min-height:20px;margin:6px 0', 'aria-live': 'polite' });
  solveB.addEventListener('click', () => {
    moved = true; let lo = 1e-4, hi = 0.06; const o = bladeOver(); if (PHYS.maxMetal(hi, o) > S.limit) { log.textContent = 'Even 60 g/s cannot hold the limit with this design.'; return; }
    let n = 0; solving = { lo, hi };
    const step = () => { const mid = 0.5 * (lo + hi), T = PHYS.maxMetal(mid, o); log.textContent = `${fmt(mid * 1000, 1)} g/s → ${fmt(T)} K: ${T > S.limit ? 'too hot' : 'cool enough'}`; if (T > S.limit) lo = mid; else hi = mid; solving = { lo, hi }; setCtl({ flow: hi }); n++; if (n < 9) setTimeout(step, S.rm ? 0 : 650); else { const ans = PHYS.requiredFlow(S.limit, o); solving = null; setCtl({ flow: ans }); log.textContent = `Answer: ${fmt(ans * 1000, 1)} g/s for ${fmt(S.limit)} K.`; } };
    step();
  });
  box.appendChild(g); box.appendChild(tg); box.appendChild(log);
  box.appendChild(h('p', { cls: 'small', html: 'This is bisection: guess in the middle, see which side you are on, halve the gap. It needs only one thing: that more air always means cooler metal.' }));
  box.appendChild(h('p', { cls: 'eyebrow', style: 'margin-top:12px', text: 'Chart A · Up the blade' })); box.appendChild(chA);
  box.appendChild(h('p', { cls: 'eyebrow', style: 'margin-top:12px', text: 'Chart B · Is more air worth it?' })); box.appendChild(chB);
  box.appendChild(tl);
  box.appendChild(h('p', { cls: 'eyebrow', style: 'margin-top:12px', text: 'Missions' })); box.appendChild(mis); box.appendChild(your);
  const sync = () => { if (!box.isConnected) return; sl.flow.set(S.flow * 1000); sl.Tg.set(S.Tg); sl.Tc.set(S.Tc); sl.tbcT.set(S.tbcT * 1e6); sl.E.set(S.E); sl.limit.set(S.limit); tf.set(S.film); tt.set(S.tbc); draw(); };
  on('blade', () => box.isConnected && sync());
  /* start wasteful, so the first mission is something to achieve */
  setTimeout(() => { if (box.isConnected && Math.abs(S.flow - 0.0223) < 1e-6) setCtl({ flow: 0.035 }); sync(); }, 0);
  return box;
}
function ShakeInputs() {
  const box = h('div'); const ch = Chart(180); const out = h('p', { cls: 'mono', style: 'font-size:14px' });
  const b = h('button', { type: 'button', cls: 'btn o sm', text: 'Shake the inputs' });
  b.addEventListener('click', () => {
    const res = []; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd());
    for (let i = 0; i < 300; i++) res.push(PHYS.requiredFlow(1300, { hg: 4500 * (1 + 0.1 * gauss()) }) * 1000);
    const mean = res.reduce((a, b) => a + b, 0) / 300, sd = Math.sqrt(res.reduce((a, b) => a + (b - mean) ** 2, 0) / 299);
    const sorted = res.slice().sort((a, b) => a - b), p95 = sorted[Math.floor(0.95 * 300)];
    const bins = new Array(16).fill(0); res.forEach(v => bins[clamp(Math.floor((v - 17) / 0.6), 0, 15)]++);
    const pts = []; bins.forEach((n, i) => { const x0 = 17 + i * 0.6; pts.push([x0, 0], [x0, n], [x0 + 0.6, n], [x0 + 0.6, 0]); });
    ch.draw({ x: [17, 26.6], y: [0, Math.max(...bins) * 1.15], xl: 'required flow, g/s', yl: 'runs', xt: [18, 20, 22, 24, 26], yt: [0, 20, 40, 60], lines: [{ pts, w: 2 }], vl: [{ x: p95, label: '95%' }] });
    out.textContent = `mean ${fmt(mean, 1)} g/s · standard deviation ${fmt(sd, 1)} · range ${fmt(sorted[0], 1)}–${fmt(sorted[299], 1)} · enough 19 times out of 20: ${fmt(p95, 1)} g/s`;
  });
  box.appendChild(b); box.appendChild(ch); box.appendChild(out);
  box.appendChild(h('p', { cls: 'small', text: 'A designer does not ask ‘what flow do I need?’ but ‘what flow is enough nineteen times out of twenty?’' }));
  return box;
}
/* ---------- shared: tap-to-reveal picker (one idea at a time instead of a paragraph) ---------- */
function Picker(items, prompt, cols) {
  const box = h('div');
  const row = h('div', { style: `display:grid;grid-template-columns:repeat(auto-fit,minmax(max(130px,calc((100% - ${8 * ((cols || 2) - 1)}px)/${cols || 2})),1fr));gap:8px;margin:10px 0 0` });
  const out = h('div', { cls: 'tile', 'aria-live': 'polite', style: 'margin:8px 0 0;min-height:64px;padding:12px 14px;font:400 15px/22px var(--f-ui);color:var(--s-ink)' });
  out.innerHTML = `<span style="color:var(--s-ink-2)">${prompt || 'Tap one to open it.'}</span>`;
  const seen = new Set();
  items.forEach(([lab, html, fn], i) => {
    const b = h('button', { type: 'button', cls: 'opt', 'aria-pressed': 'false', style: 'justify-content:space-between;align-items:center;font:600 15px/20px var(--f-ui)', html: `<span>${lab}</span><span class="mono" aria-hidden="true" style="font-size:14px;color:var(--s-ink-3)">${i + 1}/${items.length}</span>` });
    b.addEventListener('click', () => {
      $$('.opt', row).forEach(x => { x.classList.toggle('pick', x === b); x.setAttribute('aria-pressed', String(x === b)); });
      seen.add(i); out.innerHTML = typeof html === 'function' ? html() : html;
      if (seen.size === items.length) out.insertAdjacentHTML('beforeend', `<p class="small" style="margin:8px 0 0;color:var(--s-ok)">✓ All ${items.length} opened.</p>`);
      fn && safe('picker', fn);
    });
    row.appendChild(b);
  });
  box.appendChild(row); box.appendChild(out); return box;
}
const bar2 = (label, val, frac, col) => `<div class="bar"><div class="bl" style="gap:4px 10px;flex-wrap:wrap"><span>${label}</span><span class="mono">${val}</span></div><div class="bt"><i style="width:${clamp(frac, 0, 1) * 100}%;${col ? 'background:' + col : ''}"></i></div></div>`;

/* ---------- h1: which mode matters where ---------- */
function ModeMix() {
  const ws = PHYS.wallStack(Object.assign({}, defW));
  const eg = PHYS.epsGas(4000, 0.05, 1900), qr = eg * PHYS.SIG * (Math.pow(1900, 4) - Math.pow(ws.T[1], 4));
  const L = PHYS.liner('slots', 0.1);
  const pane = (a, b, al, bl, note) => { const t = a + b; return `<div class="bars">${bar2(al, fmt(a / 1e3) + ' kW/m² · ' + fmt(100 * a / t) + '%', a / t)}${bar2(bl, fmt(b / 1e3) + ' kW/m² · ' + fmt(100 * b / t) + '%', b / t, '#ffb14a')}</div><p class="small" style="margin:8px 0 0">${note}</p>`; };
  return Picker([
    ['Gas → blade skin', () => pane(ws.q, qr, 'convection from the gas', 'radiation from the gas', `The turbine gas is clear (emissivity only ${fmt(eg, 2)}), so radiation is a rounding error here. Convection does the damage.`), () => emit('seeit', { pose: 'wall-close' })],
    ['Through the wall', () => `<div class="bars">${bar2('conduction', fmt(ws.q / 1e3) + ' kW/m² · 100%', 1)}</div><p class="small" style="margin:8px 0 0">Solid metal and ceramic: only conduction can cross. Every watt that arrived by convection now has to squeeze through ${fmt(150)} µm of ceramic and 1.2 mm of nickel.</p>`],
    ['Flame → combustor wall', () => pane(L.C1, L.R1, 'convection from the hot gas', 'radiation from the flame', `Soot makes the flame glow (emissivity ${fmt(L.eg, 2)}), and the wall stares straight into it. Here radiation is a main act. Chapter 7.`)],
    ['You, by a campfire', () => pane(10 * 30, 1500, 'convection (still night air)', 'radiation from the embers', 'Your front roasts while your back freezes, because radiation travels in straight lines and the air between you is cold. Same split as the combustor.')]
  ], 'Tap a place to see which mode carries the heat there.');
}

/* ---------- h1 deep: fin efficiency, draggable ---------- */
function FinFig() {
  const box = h('div'); const ch = Chart(210); const out = h('p', { cls: 'p', 'aria-live': 'polite', style: 'margin:8px 0 0' });
  const st = { L: 1.5, h: 4500, k: 22 }, D = 1e-3;
  const draw = () => {
    const m = Math.sqrt(4 * st.h / (st.k * D)), mL = m * st.L / 1000, ef = Math.tanh(mL) / mL, gain = Math.tanh(mL) / Math.tanh(m * 0.5 / 1000);
    const pts = []; for (let i = 1; i <= 80; i++) { const x = i / 16; pts.push([x, Math.tanh(x) / x]); }
    ch.draw({ x: [0, 5], y: [0, 1], xl: 'mL = L·√(hP/kA)', yl: 'fin efficiency', xt: [0, 1, 2, 3, 4, 5], yt: [0, 0.25, 0.5, 0.75, 1], yf: v => fmt(v, 2), lines: [{ pts, label: 'tanh(mL)/mL', lp: .7, dy: -10 }], marks: [{ x: clamp(mL, 0.02, 5), y: ef, label: 'efficiency ' + fmt(ef, 2) }] });
    out.innerHTML = `mL = <b>${fmt(mL, 2)}</b>, fin efficiency <b>${fmt(ef, 2)}</b>. ${mL > 2 ? 'Past mL ≈ 2 the far end of the pin is already at coolant temperature: extra length is dead weight.' : mL < 0.5 ? 'Short and conductive: the whole pin works almost as hard as its root.' : 'In the useful band: the pin still pays for its length.'} <span class="small">(Heat per pin, relative to a 0.5 mm stub: × ${fmt(gain, 1)}.)</span>`;
  };
  const g = h('div', { cls: 'ctlgrid' });
  g.appendChild(Slider({ label: 'Pin length', min: 0.2, max: 8, step: 0.1, value: 1.5, fmt: v => fmt(v, 1) + ' mm', onInput: v => { st.L = v; draw(); } }));
  g.appendChild(Slider({ label: 'h on the pin', min: 500, max: 10000, step: 50, value: 4500, fmt: v => fmt(v) + ' W/m²K', onInput: v => { st.h = v; draw(); } }));
  box.appendChild(ch); box.appendChild(out); box.appendChild(g);
  box.appendChild(h('p', { cls: 'small', style: 'margin:8px 0 2px', text: 'Pin material (1 mm diameter)' }));
  box.appendChild(Seg([[22, 'Nickel alloy 22'], [380, 'Copper 380'], [2, 'Ceramic 2']], 22, v => { st.k = +v; draw(); }, 'Pin material, W/mK'));
  setTimeout(draw, 0); return box;
}

/* ---------- h2 hook: your arm out of the car window ---------- */
function ArmWindow() {
  const box = h('div', { cls: 'tile', style: 'padding:12px 14px;margin:10px 0' });
  const a = PHYS.air(290), nu = a.mu / PHYS.rho(290, 101325);
  const hArm = kmh => { const U = kmh / 3.6, Re = U * 0.08 / nu; const [C, m] = Re < 40 ? [.911, .385] : Re < 4000 ? [.683, .466] : Re < 40000 ? [.193, .618] : [.027, .805]; return { Re, h: Math.max(5, C * Math.pow(Re, m) * Math.cbrt(0.7) * a.k / 0.08) }; };
  const big = h('div', { style: 'display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap', 'aria-live': 'polite' });
  const meter = h('div', { cls: 'bars' }); const line = h('p', { cls: 'small', style: 'margin:6px 0 0;min-height:40px' });
  const draw = v => {
    const r = hArm(v), W = r.h * 0.1 * 27;
    big.innerHTML = `<span><span class="small">h on your arm</span><br><span class="mono" style="font-size:28px;line-height:34px">${fmt(r.h)}</span> <span class="small">W/m²K</span></span><span style="text-align:right"><span class="small">heat leaving your forearm</span><br><span class="mono" style="font-size:28px;line-height:34px">${fmt(W)} W</span></span>`;
    meter.innerHTML = bar2('your arm', fmt(r.h) + ' W/m²K', Math.log10(r.h) / Math.log10(20000)) + bar2('inside a turbine blade passage', '4,500 W/m²K', Math.log10(4500) / Math.log10(20000), '#3f9cff') + '<p class="small" style="margin:2px 0 0">bar lengths on a log scale</p>';
    line.textContent = v < 1 ? 'Still air: about 14 W leaves your forearm. You barely notice.' : v < 40 ? `Re = ${fmt(r.Re)}. The blanket of still air round your arm is being scraped thinner.` : `Re = ${fmt(r.Re)}. ${fmt(W / 14, 0)} times the still-air heat loss: that is the chill. And a blade passage is still ${fmt(4500 / r.h)} times fiercer.`;
  };
  box.appendChild(h('p', { cls: 'eyebrow', html: '<span class="bdot"></span>Try it now · arm out of the car window' }));
  box.appendChild(Slider({ label: 'Car speed', min: 0, max: 130, step: 1, value: 0, fmt: v => fmt(v) + ' km/h', onInput: draw }));
  box.appendChild(big); box.appendChild(meter); box.appendChild(line);
  box.appendChild(h('p', { cls: 'teach', text: 'Forearm as an 8 cm cylinder at 34 °C in 17 °C air, Hilpert’s correlation. Real arms are hairy.' }));
  setTimeout(() => draw(0), 0); return box;
}

/* ---------- h2 deep: correlation shoot-out + recovery temperature ---------- */
function CorrShoot() {
  const box = h('div'); const ch = Chart(220); const out = h('p', { cls: 'p', 'aria-live': 'polite', style: 'margin:8px 0 0' });
  const gn = Re => { const f = Math.pow(0.790 * Math.log(Re) - 1.64, -2); return (f / 8) * (Re - 1000) * 0.7 / (1 + 12.7 * Math.sqrt(f / 8) * (Math.pow(0.7, 2 / 3) - 1)); };
  let Re = 35900;
  const draw = () => {
    const db = [], g = []; for (let i = 0; i <= 60; i++) { const r = Math.pow(10, 3.3 + i / 60 * 2.7); db.push([r, PHYS.nuDB(r, 0.7)]); g.push([r, gn(r)]); }
    const a = PHYS.nuDB(Re, 0.7), b = gn(Re), d = 100 * (a / b - 1);
    ch.draw({ x: [2000, 1e6], y: [5, 3000], xlog: 1, ylog: 1, xl: 'Reynolds number (log)', yl: 'Nu', xt: [1e4, 1e5, 1e6], yt: [10, 100, 1000], xf: v => '10' + '⁰¹²³⁴⁵⁶⁷'[Math.round(Math.log10(v))], bands: [{ x0: 2000, x1: 1e4, c: '#ffb14a26' }],
      lines: [{ pts: db, label: 'Dittus–Boelter', lp: .9, dy: -10 }, { pts: g, c: '#3f9cff', label: 'Gnielinski', lp: .55, dy: 18, align: 'left' }], marks: [{ x: Re, y: a, label: fmt(a, 0) }, { x: Re, y: b, c: '#3f9cff', r: 5 }] });
    out.innerHTML = `Re ${fmt(Re)}: Dittus–Boelter ${fmt(a, 0)}, Gnielinski ${fmt(b, 0)}. <b>${d >= 0 ? '+' : ''}${fmt(d)}%</b>. ${Re < 1e4 ? 'In the amber zone the old formula over-predicts badly: trust Gnielinski, and only just.' : Math.abs(d) < 12 ? 'Inside each other’s error bars. Pick either; quote ±10–25%.' : 'They disagree by more than either claims to be accurate.'}`;
  };
  box.appendChild(ch); box.appendChild(out);
  box.appendChild(Slider({ label: 'Passage Reynolds number', min: 3.4, max: 6, step: 0.002, value: Math.log10(35900), fmt: v => fmt(Math.round(Math.pow(10, v) / 100) * 100), onInput: v => { Re = Math.round(Math.pow(10, v) / 100) * 100; draw(); } }));
  /* recovery temperature */
  const rec = h('div', { cls: 'tile', style: 'padding:12px 14px;margin:12px 0 0' }); const ro = h('p', { cls: 'p', 'aria-live': 'polite', style: 'margin:6px 0 0' });
  const cp = PHYS.air(1900).cp, r = Math.cbrt(0.7);
  rec.appendChild(h('p', { cls: 'eyebrow', text: 'High speed: the wall feels hotter than the gas' }));
  rec.appendChild(Slider({ label: 'Gas speed relative to the blade', min: 50, max: 650, step: 10, value: 450, fmt: v => fmt(v) + ' m/s', onInput: v => paintR(v) }));
  rec.appendChild(ro);
  const paintR = U => { const dT = r * U * U / (2 * cp); ro.innerHTML = `Static gas ${TU(1900)}. The wall feels the recovery temperature, <b>${TU(1900 + dT)}</b>: <b>+${fmt(dT)} K</b> of kinetic energy turned back into heat in the blanket. Use the wrong one and your metal prediction is ${fmt(dT * 0.5)} K out.`; };
  box.appendChild(rec);
  setTimeout(() => { draw(); paintR(450); }, 0); return box;
}

/* ---------- h5 hook: glove on, glove off ---------- */
function GloveToggle() {
  const box = h('div', { cls: 'tile', style: 'padding:12px 14px;margin:10px 0' });
  const out = h('div', { 'aria-live': 'polite' });
  let on_ = false, flipped = false;
  const sw = h('button', { type: 'button', cls: 'bigsw', role: 'switch', 'aria-checked': 'false', html: '<span class="k"></span><span>Ceramic glove: <b class="mono">OFF</b></span>' });
  const draw = () => {
    const ws = PHYS.wallStack(Object.assign({}, defW, { t_tbc: on_ ? 150e-6 : 0 })), bare = PHYS.wallStack(Object.assign({}, defW, { t_tbc: 0 }));
    const row = (l, v, d, c) => `<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:6px 0;border-top:1px solid var(--s-line)"><span>${l}</span><span style="text-align:right;white-space:nowrap"><span class="mono" style="font-size:20px;${c ? 'color:' + c : ''}">${v}</span>${d ? `<br><span class="small mono">${d}</span>` : ''}</span></div>`;
    out.innerHTML = row('surface the gas touches', TU(ws.T[1]), on_ ? '+' + fmt(ws.T[1] - bare.T[1]) + ' K' : '', on_ ? 'var(--s-bad)' : '') + row('metal underneath', TU(ws.T[2]), on_ ? '−' + fmt(bare.T[2] - ws.T[2]) + ' K' : 'over limit', on_ ? 'var(--s-ok)' : 'var(--s-bad)') + row('heat getting through', fmt(ws.q / 1e6, 2) + ' MW/m²', on_ ? '−' + fmt(100 * (1 - ws.q / bare.q)) + '%' : '');
    sw.setAttribute('aria-checked', String(on_)); sw.querySelector('b').textContent = on_ ? 'ON' : 'OFF';
    if (flipped && box.isConnected && S.scene === 'A') setCtl({ wallMode: { Tg: 1900, Tc: 900, Tm: ws.T[2], q: ws.q, label: 'Metal, hot face' }, tbc: on_, tbcT: 150e-6 }, true);
  };
  sw.addEventListener('click', () => { on_ = !on_; flipped = true; draw(); });
  box.appendChild(h('p', { cls: 'eyebrow', html: '<span class="bdot"></span>Try it now · flip the glove' }));
  box.appendChild(sw); box.appendChild(out);
  box.appendChild(h('p', { cls: 'small', style: 'margin:6px 0 0', text: 'Cooled wall from chapter 1, no film. Watch which number goes up.' }));
  setTimeout(draw, 0); return box;
}

/* ---------- h5 deep: the oxide clock ---------- */
function TGOClock() {
  const box = h('div'); const ch = Chart(210); const out = h('p', { cls: 'p', 'aria-live': 'polite', style: 'margin:8px 0 0' });
  const kp = T => 1e-17 * Math.exp(-300000 / 8.314 * (1 / T - 1 / 1373)), hc = 7e-6;
  let T = 1194;
  const life = T => hc * hc / kp(T) / 3600;
  const draw = () => {
    const L = life(T), pts = [], ref = []; const X = 100000;
    for (let i = 0; i <= 60; i++) { const t = i / 60 * X; pts.push([t / 1000, 1e6 * Math.sqrt(kp(T) * t * 3600)]); ref.push([t / 1000, 1e6 * Math.sqrt(kp(T + 50) * t * 3600)]); }
    ch.draw({ x: [0, 100], y: [0, 12], xl: 'hours at temperature (thousands)', yl: 'oxide, µm', xt: [0, 25, 50, 75, 100], yt: [0, 3, 6, 9, 12], hl: [{ y: 7, label: 'spalls about here', c: '#e5281a', align: 'left' }],
      lines: [{ pts: ref, ghost: 1, c: '#888', label: '50 K hotter', lp: .1, align: 'left', dx: 10, dy: 4 }, { pts, label: TU(T), lp: .97, dy: 22 }], marks: L < X ? [{ x: L / 1000, y: 7, label: fmt(Math.round(L / 100) * 100) + ' h', dy: 22, left: L > 50000 }] : [] });
    out.innerHTML = `Bond coat at ${TU(T)}: the coating lasts about <b>${L > 1e6 ? 'over a million' : fmt(Math.round(L / 100) * 100)} hours</b>. ${T > 1330 ? 'A few thousand hours: less than one overhaul interval.' : 'Each 25 K cooler buys roughly 1.7× the life.'}`;
  };
  box.appendChild(ch); box.appendChild(out);
  box.appendChild(Slider({ label: 'Bond-coat temperature', min: 1150, max: 1400, step: 1, value: 1194, ticks: [[1194, 'our blade']], fmt: v => TU(v), onInput: v => { T = v; draw(); } }));
  box.appendChild(h('p', { cls: 'teach', text: 'Teaching model: parabolic growth h = √(k_p·t), Arrhenius k_p with 300 kJ/mol, critical oxide 7 µm. Right shape, not design data.' }));
  setTimeout(draw, 0); on('unit', () => box.isConnected && draw()); return box;
}

/* ---------- h3 engine: back-flow margin ---------- */
function BackflowMargin() {
  const box = h('div', { cls: 'tile', style: 'padding:12px 14px;margin:10px 0' });
  const Ps = 40, Pg = 37; let dp = 0.63;
  const svg = h('div'); const out = h('p', { cls: 'p', 'aria-live': 'polite', style: 'margin:6px 0 0' });
  const sl = Slider({ label: 'Pressure the passages eat', min: 0, max: 5, step: 0.01, value: 0.63, fmt: v => fmt(v, 2) + ' bar', ticks: [[3, 'budget']], onInput: v => { dp = v; draw(); } });
  const draw = () => {
    const Pin = Ps - dp, m = Pin - Pg, ok = m > 0.3, y = P => 14 + (41 - P) / 6 * 92;
    svg.innerHTML = `<svg viewBox="0 0 400 120" style="width:100%;height:auto;display:block" role="img" aria-label="Coolant pressure ${fmt(Pin, 1)} bar against gas ${Pg} bar">
      <rect x="40" y="${y(Ps)}" width="90" height="${110 - y(Ps)}" rx="4" fill="#3f9cff55"/><text x="85" y="${y(Ps) - 4}" text-anchor="middle" style="font:500 14px var(--f-ui);fill:var(--s-ink-2)">supply ${Ps}</text>
      <rect x="160" y="${y(Pin)}" width="90" height="${110 - y(Pin)}" rx="4" fill="${ok ? '#3f9cff' : m > 0 ? '#ffb14a' : '#e5281a'}"/><text x="205" y="${y(Pin) - 4}" text-anchor="middle" style="font:600 14px var(--f-ui);fill:var(--s-ink)">at the hole ${fmt(Pin, 1)}</text>
      <rect x="280" y="${y(Pg)}" width="90" height="${110 - y(Pg)}" rx="4" fill="#ff7a2e88"/><text x="325" y="${y(Pg) - 4}" text-anchor="middle" style="font:500 14px var(--f-ui);fill:var(--s-ink-2)">gas outside ${Pg}</text>
      <line x1="30" x2="390" y1="${y(Pg)}" y2="${y(Pg)}" stroke="#e5281a" stroke-dasharray="4 4"/><text x="4" y="118" style="font:500 14px var(--f-ui);fill:var(--s-ink-3)">bar</text></svg>`;
    out.innerHTML = m > 0.3 ? `Margin <b>${fmt(m, 2)} bar</b>. Air still blows <em>out</em> of every hole.` : m > 0 ? `Margin only <b>${fmt(m, 2)} bar</b>. One pressure wobble and hot gas gets in.` : `<b style="color:var(--s-bad)">Back-flow.</b> Hot gas now pours <em>into</em> the leading edge holes and cooks the blade from inside.`;
  };
  box.appendChild(h('p', { cls: 'eyebrow', html: '<span class="bdot"></span>The pressure budget' }));
  box.appendChild(svg); box.appendChild(sl); box.appendChild(out);
  const pr = h('div', { cls: 'brow' });
  [[1, 3, 'Smooth 3 mm'], [2.5, 3, 'Ribbed 3 mm'], [2.5, 2, 'Ribbed 2 mm']].forEach(([E, D, l]) => { const A = 12e-6 * Math.pow(D / 3, 2), v = PHYS.passageDp(0.0223, D / 1000, A, E, 0.15).dp / 1e5; pr.appendChild(h('button', { type: 'button', cls: 'btn o sm', text: `${l}: ${fmt(v, 1)} bar`, onclick: () => { dp = Math.min(5, v); sl.set(dp); draw(); } })); });
  box.appendChild(pr);
  setTimeout(draw, 0); return box;
}

/* ---------- h3 deep: rotation map ---------- */
function RotFig() {
  const box = h('div'); const ch = Chart(220); const out = h('p', { cls: 'p', 'aria-live': 'polite', style: 'margin:8px 0 0' });
  let Ro = 0.25, B = 0.125, inward = false;
  const tr = r => 1 + 2 * r, ld = r => 1 - 2 * r + 3.2 * (B / 0.125) * r * r;
  const draw = () => {
    const a = [], b = []; for (let i = 0; i <= 40; i++) { const r = i / 100; a.push([r, tr(r)]); b.push([r, ld(r)]); }
    const [pl, pt] = inward ? ['trailing', 'leading'] : ['leading', 'trailing'];
    ch.draw({ x: [0, 0.4], y: [0, 2.2], xl: 'rotation number Ro = ΩD/U', yl: 'Nu / Nu(still)', xt: [0, 0.1, 0.2, 0.3, 0.4], yt: [0, 0.5, 1, 1.5, 2], xf: v => fmt(v, 1), yf: v => fmt(v, 1), hl: [{ y: 1, label: 'not spinning', c: '#888' }],
      lines: [{ pts: a, label: pt + ' wall', lp: 1, dy: -10 }, { pts: b, c: '#3f9cff', label: pl + ' wall', lp: 1, dy: 22 }], marks: [{ x: Ro, y: tr(Ro) }, { x: Ro, y: ld(Ro), c: '#3f9cff' }] });
    out.innerHTML = `${inward ? 'Inward pass: Coriolis now pushes the other way, so the walls swap roles.' : 'Outward pass: Coriolis throws the cool core onto the trailing wall.'} ${pt[0].toUpperCase() + pt.slice(1)} wall <b>× ${fmt(tr(Ro), 2)}</b>, ${pl} wall <b>× ${fmt(ld(Ro), 2)}</b>: a ${fmt(tr(Ro) / ld(Ro), 1)}× spread across one passage. ${B > 0.18 ? 'Strong buoyancy: warm air near the starved wall is flung outward and stirs it back up.' : ''}`;
  };
  const g = h('div', { cls: 'ctlgrid' });
  g.appendChild(Slider({ label: 'Rotation number Ro', min: 0, max: 0.4, step: 0.01, value: 0.25, fmt: v => fmt(v, 2), onInput: v => { Ro = v; draw(); } }));
  g.appendChild(Slider({ label: 'Buoyancy, wall-to-coolant Δρ/ρ', min: 0.05, max: 0.25, step: 0.01, value: 0.125, fmt: v => fmt(v, 2), onInput: v => { B = v; draw(); } }));
  box.appendChild(ch); box.appendChild(out); box.appendChild(g);
  box.appendChild(Seg([[false, 'Outward pass'], [true, 'Inward pass']], false, v => { inward = v === true || v === 'true'; draw(); }, 'Pass direction'));
  box.appendChild(h('p', { cls: 'teach', text: 'Teaching fit to the shape of smooth-channel data (Wagner, Johnson & Hajek 1991). Ribs shrink the spread.' }));
  setTimeout(draw, 0); return box;
}

/* ---------- h4 deep: does the film pay? ---------- */
function NetFlux() {
  const box = h('div'); const cv = h('canvas', { cls: 'wcv', role: 'img', 'aria-label': 'Map of net heat flux reduction against film effectiveness and h ratio' });
  const out = h('div', { 'aria-live': 'polite' }); const st = { eta: 0.3, hr: 1.1, phi: 0.6 };
  const dq = (e, r) => 1 - r * (1 - e / st.phi);
  const draw = () => {
    const { c, w, h: H } = fitCanvas(cv, 200); const C = themeCol(); c.clearRect(0, 0, w, H);
    const pl = 54, pb = 40, pt = 10, pr = 20, X = e => pl + e / 0.6 * (w - pl - pr), Y = r => H - pb - (r - 0.8) / 0.8 * (H - pt - pb);
    const nx = 60, ny = 40;
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const e = (i + .5) / nx * 0.6, r = 0.8 + (j + .5) / ny * 0.8, v = dq(e, r); c.fillStyle = v >= 0 ? `rgba(63,156,255,${0.12 + 0.7 * clamp(v / 0.6, 0, 1)})` : `rgba(229,40,26,${0.15 + 0.7 * clamp(-v / 0.6, 0, 1)})`; c.fillRect(X(i / nx * 0.6), Y(0.8 + (j + 1) / ny * 0.8), (w - pl - pr) / nx + 1, (H - pt - pb) / ny + 1); }
    c.strokeStyle = C.ink; c.lineWidth = 2; c.setLineDash([6, 4]); c.beginPath(); for (let i = 0; i <= 40; i++) { const e = i / 40 * 0.6, r = 1 / (1 - e / st.phi); if (r > 1.6) break; i ? c.lineTo(X(e), Y(r)) : c.moveTo(X(e), Y(r)); } c.stroke(); c.setLineDash([]);
    c.font = '500 14px "JetBrains Mono",monospace'; c.fillStyle = C.ink3; c.textAlign = 'center'; [0, 0.2, 0.4, 0.6].forEach(e => c.fillText(fmt(e, 1), X(e), H - pb + 18)); c.textAlign = 'right'; [0.8, 1.2, 1.6].forEach(r => c.fillText(fmt(r, 1), pl - 6, Y(r) + 5));
    c.font = '500 14px "Inter Tight",sans-serif'; c.fillStyle = C.ink2; c.textAlign = 'center'; c.fillText('film effectiveness η', pl + (w - pl - pr) / 2, H - 4);
    c.save(); c.translate(14, pt + (H - pt - pb) / 2); c.rotate(-Math.PI / 2); c.fillText('h ratio', 0, 0); c.restore();
    c.textAlign = 'left'; c.fillStyle = C.bad; c.fillText('the holes heat the blade', pl + 8, pt + 18);
    const v = dq(st.eta, st.hr); c.fillStyle = C.acc; c.strokeStyle = C.surface; c.lineWidth = 2; c.beginPath(); c.arc(X(st.eta), Y(st.hr), 7, 0, 7); c.fill(); c.stroke();
    out.innerHTML = `<p class="p" style="margin:8px 0 0">Net heat flux reduction Δq<sub>r</sub> = <b style="color:${v >= 0 ? 'var(--s-ok)' : 'var(--s-bad)'}">${v >= 0 ? '' : '−'}${fmt(Math.abs(v) * 100)}%</b>. ${v >= 0 ? 'The film pays: the blanket beats the extra stirring.' : 'Negative: just behind a lifted jet the hole makes things worse.'} <span class="small">Dashed line: break-even.</span></p>`;
  };
  const g = h('div', { cls: 'ctlgrid' });
  g.appendChild(Slider({ label: 'Film effectiveness η', min: 0, max: 0.6, step: 0.01, value: 0.3, fmt: v => fmt(v, 2), onInput: v => { st.eta = v; draw(); } }));
  g.appendChild(Slider({ label: 'h with film / without', min: 0.8, max: 1.6, step: 0.01, value: 1.1, fmt: v => fmt(v, 2), onInput: v => { st.hr = v; draw(); } }));
  g.appendChild(Slider({ label: 'Overall effectiveness φ', min: 0.4, max: 0.8, step: 0.01, value: 0.6, fmt: v => fmt(v, 2), onInput: v => { st.phi = v; draw(); } }));
  box.appendChild(cv); box.appendChild(out); box.appendChild(g);
  const pr = h('div', { cls: 'brow' });
  [['Attached jet', 0.3, 1.1], ['Lifted jet, just behind the hole', 0.05, 1.4], ['Shaped hole', 0.5, 1.05]].forEach(([l, e, r]) => pr.appendChild(h('button', { type: 'button', cls: 'btn o sm', text: l, onclick: () => { st.eta = e; st.hr = r; g.children[0].set(e); g.children[1].set(r); draw(); } })));
  box.appendChild(pr);
  setTimeout(draw, 0); on('theme', () => cv.isConnected && draw()); on('resize', () => cv.isConnected && draw()); return box;
}

/* ---------- h12 hook: add air twenty grams at a time ---------- */
function AddAir() {
  const box = h('div', { cls: 'tile', style: 'padding:12px 14px;margin:10px 0' });
  const steps = [0, 0.02, 0.04, 0.06].map(m => [m, PHYS.maxMetal(m, {})]);
  let k = 0;
  const list = h('div', { 'aria-live': 'polite' }); const row = h('div', { cls: 'brow' });
  const addB = h('button', { type: 'button', cls: 'btn p', html: '+ 20 g/s of air' }), rs = h('button', { type: 'button', cls: 'btn o sm', html: ico('reset') + 'Start again' });
  const draw = () => {
    let s = '';
    for (let i = 0; i <= k; i++) { const [m, T] = steps[i], d = i ? steps[i - 1][1] - T : 0; s += `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;border-top:${i ? '1px solid var(--s-line)' : '0'}"><span class="mono" style="min-width:64px">${fmt(m * 1000)} g/s</span><span style="flex:1;height:10px;border-radius:5px;background:var(--tile);overflow:hidden"><i style="display:block;height:100%;width:${clamp(d / 650, 0, 1) * 100}%;background:var(--cold)"></i></span><span class="mono" style="min-width:150px;text-align:right">${TU(T)}${i ? ` <b style="color:var(--s-ok)">−${fmt(d)}</b>` : ''}</span></div>`; }
    if (k === 0) s += '<p class="small" style="margin:6px 0 0">No air: the hottest section sits at gas temperature (the gas runs above its 1,900 K mean at mid-span).</p>';
    if (k === 3) s += '<p class="small" style="margin:6px 0 0"><b>Same 20 grams, a tenth of the effect.</b> The coolant side is no longer the weak link: gas film, coating and wall now are.</p>';
    list.innerHTML = s; addB.disabled = k >= 3; addB.style.opacity = k >= 3 ? .5 : 1;
    if (touched && box.isConnected && S.scene === 'A') { dirty = true; setCtl(k ? { cooling: true, flow: steps[k][0] } : { cooling: false }, true); }
  };
  let dirty = false, touched = false;
  on('beat', () => { if (dirty && !box.isConnected) { dirty = false; setCtl({ cooling: BASE.cooling, flow: BASE.flow }, true); } });
  addB.addEventListener('click', () => { touched = true; k = Math.min(3, k + 1); draw(); });
  rs.addEventListener('click', () => { touched = true; k = 0; draw(); });
  box.appendChild(h('p', { cls: 'eyebrow', html: '<span class="bdot"></span>Try it now · feed the blade' }));
  box.appendChild(list); row.appendChild(addB); row.appendChild(rs); box.appendChild(row);
  setTimeout(draw, 0); return box;
}

/* ---------- h12 engine: the air budget ---------- */
function AirShare() {
  const box = h('div'); const barEl = h('div', { style: 'display:flex;height:44px;border-radius:10px;overflow:hidden;margin:10px 0 0;background:var(--tile)' });
  const out = h('div', { cls: 'tile', 'aria-live': 'polite', style: 'margin:8px 0 0;padding:12px 14px;min-height:64px;font:400 15px/22px var(--f-ui)' });
  const tot = h('p', { cls: 'small', style: 'margin:6px 0 0' });
  let sel = -1;
  const rows = () => [
    ['1st vanes', 9, '#e5502a', 'First-stage nozzle guide vanes: they sit straight behind the flame and meet its hottest streaks. Biggest single slice, about 8–10%.'],
    ['1st blades', S.flow * 1000 * 80 / 57 / 10, '#ff4f00', `Your blade row, live from the dock: ${fmt(S.flow * 1000, 1)} g/s × 80 blades. Rotating, so the gas they feel is a little cooler (relative frame), but centrifugal load makes every kelvin count.`],
    ['2nd vanes', 2.5, '#ffb14a', 'Second vanes: the gas has given up work and cooled, so about 2–3%.'],
    ['2nd blades', 1.5, '#ffd27a', 'Second blades: about 1–2%. Many engines leave later stages uncooled.'],
    ['Discs, seals, shrouds', 6, '#3f9cff', 'Not blade cooling at all: air that keeps the discs cool and hot gas out of the gaps between parts. Chapter 8.']];
  const draw = () => {
    const R = rows(), sum = R.reduce((a, r) => a + r[1], 0);
    barEl.innerHTML = ''; R.forEach((r, i) => { const b = h('button', { type: 'button', 'aria-label': `${r[0]}: ${fmt(r[1], 1)}% of core air`, style: `flex:${r[1]} 0 0;min-width:0;background:${r[2]};opacity:${sel < 0 || sel === i ? 1 : .45};border-right:2px solid var(--surface);font:600 14px/16px var(--f-ui);color:#16181d;overflow:hidden;white-space:nowrap;text-overflow:clip`, text: r[1] > 2.4 ? fmt(r[1], r[1] < 5 ? 1 : 0) + '%' : '', onclick: () => { sel = i; draw(); } }); barEl.appendChild(b); });
    out.innerHTML = sel < 0 ? '<span style="color:var(--s-ink-2)">Tap a slice of the bar.</span>' : `<b>${R[sel][0]} · ${fmt(R[sel][1], 1)}% of core air</b><br>${R[sel][3]}`;
    tot.innerHTML = `Turbine cooling and sealing together: <b>${fmt(sum, 1)}%</b> of the air the compressor worked on. Rule of thumb: every 1% costs about 0.5–1% in fuel burn.`;
  };
  box.appendChild(barEl); box.appendChild(tot); box.appendChild(out);
  on('blade', () => box.isConnected && draw());
  setTimeout(draw, 0); return box;
}
const MARCH_SRC = `def march(mdot, N=20, **over):
    """March from root to tip. Returns a list of dict rows, one per element."""
    p = dict(BLADE, **over)
    dA = p["perim"] * p["span"] / N
    eta = film_effectiveness(mdot, p)
    Tc = p["Tc_in"]
    rows = []
    for i in range(N):
        z = (i + 0.5) / N
        Tg = p["Tg_mean"] * (1.0 + p["profile"] * (math.sin(math.pi * z ** 0.9) - 0.64))
        mu, cp, k = air(Tc)
        Re = (mdot / p["n_ch"]) * p["Dh"] / (p["A_ch"] * mu)
        Nu = 0.023 * Re ** 0.8 * 0.70 ** 0.4 * p["E_rib"]      # Dittus-Boelter x ribs
        hc = Nu * k / p["Dh"]
        Taw = Tg - eta * (Tg - Tc)                              # film-cooled driving temperature
        R = 1 / p["hg"] + p["t_tbc"] / p["k_tbc"] + p["t_w"] / p["k_w"] + 1 / (hc * p["AR"])
        q = (Taw - Tc) / R                                      # W/m2
        Ttbc = Taw - q / p["hg"]                                # coating surface
        Tmo = Ttbc - q * p["t_tbc"] / p["k_tbc"]                # metal, hot side
        Tmi = Tmo - q * p["t_w"] / p["k_w"]                     # metal, coolant side
        rows.append(dict(z=z, Tg=Tg, Taw=Taw, Ttbc=Ttbc, Tmo=Tmo, Tmi=Tmi, Tc=Tc, q=q, Re=Re, hc=hc))
        Tc += q * dA / (mdot * cp)                              # coolant warms up
    return rows`;
