/* ================================================================
   widgets, acts II and III
   ================================================================ */
/* ---------- h7 LinerLab ---------- */
function LinerLab(missions) {
  const box = h('div'); const st = { scheme: 'tile', f: 10, P: 40, L: 1 };
  const NS = 'http://www.w3.org/2000/svg';
  const svg = D_.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 400 200'); svg.style.cssText = 'width:100%;height:auto;display:block;border-radius:10px;background:#0c0f14'; svg.setAttribute('role', 'img');
  const big = h('div', { style: 'display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin:8px 0;flex-wrap:wrap' });
  const tl = Tiles();
  const draw = () => {
    const r = PHYS.liner(st.scheme, st.f / 100, { P: st.P * 100, L: st.L });
    const sc = v => clamp(v / 1e6 * 18, 2, 30);
    const col = incCSS(r.Tw);
    let s = `<defs><linearGradient id="lfl" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ff9a3c" stop-opacity="${clamp(r.eg, .15, 1)}"/><stop offset="1" stop-color="#ff3d00" stop-opacity=".15"/></linearGradient></defs>`;
    s += `<rect x="0" y="0" width="400" height="86" fill="url(#lfl)"/><text x="12" y="22" style="font:600 19px var(--f-ui);fill:#fff">Flame, 2,200 K</text>`;
    s += `<rect x="0" y="92" width="400" height="${st.scheme === 'tile' ? 12 : 14}" fill="${col}"/>`;
    if (st.scheme === 'tile') s += `<rect x="0" y="116" width="400" height="8" fill="#8f969e"/>` + Array.from({ length: 9 }, (_, i) => `<rect x="${20 + i * 44}" y="104" width="6" height="12" fill="#8f969e"/>`).join('');
    if (st.scheme === 'slots') s += Array.from({ length: 4 }, (_, i) => `<path d="M${30 + i * 100} 92 l20 -6 l60 0" stroke="#7fb2ff" stroke-width="3" fill="none"/>`).join('');
    else s += Array.from({ length: 16 }, (_, i) => `<line x1="${14 + i * 25}" y1="106" x2="${22 + i * 25}" y2="92" stroke="#7fb2ff" stroke-width="2"/>`).join('');
    s += `<rect x="0" y="88" width="400" height="${clamp(r.eta * 8, 1, 8)}" fill="#3f9cff" opacity=".55"/>`;
    s += `<text x="12" y="186" style="font:600 19px var(--f-ui);fill:#7fb2ff">Cooling air, 900 K</text><rect x="0" y="130" width="400" height="70" fill="#3f9cff" opacity=".08"/>`;
    const arr = (x, y0, y1, w, c, lab) => `<line x1="${x}" y1="${y0}" x2="${x}" y2="${y1 - (y1 > y0 ? 8 : -8)}" stroke="${c}" stroke-width="${w}"/><path d="M${x - w - 3} ${y1 - (y1 > y0 ? 10 : -10)} L${x} ${y1} L${x + w + 3} ${y1 - (y1 > y0 ? 10 : -10)}" fill="${c}"/><text x="${x + w / 2 + 8}" y="${(y0 + y1) / 2 + 4}" style="font:500 19px var(--f-mono);fill:#f4f1ea">${lab}</text>`;
    s += arr(60, 30, 90, sc(r.R1), '#ffd27a', 'R1');
    s += arr(160, 40, 90, sc(Math.max(0, r.C1)), '#ff7a2e', 'C1');
    s += arr(260, 108, 168, sc(r.C2), '#3f9cff', 'C2');
    s += arr(350, 108, 168, sc(r.R2), '#e9e6df', 'R2');
    svg.innerHTML = s;
    svg.setAttribute('aria-label', `Liner wall section: radiation in ${fmt(r.R1 / 1e6, 2)}, convection in ${fmt(r.C1 / 1e6, 2)}, backside cooling out ${fmt(r.C2 / 1e6, 2)}, radiation out ${fmt(r.R2 / 1e6, 2)} megawatts per square metre.`);
    big.innerHTML = `<span><span class="small">Wall temperature</span><br><span class="mono" style="font-size:34px;line-height:40px;color:${r.Tw > 1150 ? 'var(--s-bad)' : 'var(--s-ok)'}">${fmt(r.Tw)} K</span> <span class="small">limit 1,150 K</span></span><span style="min-width:160px;flex:1;max-width:220px"><span class="small">How brightly the flame glows (ε gas ${fmt(r.eg, 2)})</span><span style="display:block;height:10px;border-radius:5px;background:var(--tile);overflow:hidden;margin-top:4px"><i style="display:block;height:100%;width:${r.eg * 100}%;background:linear-gradient(90deg,#ff7a2e,#ffd27a)"></i></span></span>`;
    tl.set([[fmt(r.R1 / 1e6, 2), 'radiation in, MW/m²'], [fmt(r.C1 / 1e6, 2), 'convection in, MW/m²'], [fmt(r.C2 / 1e6, 2), 'backside cooling out'], [fmt(r.R2 / 1e6, 2), 'radiation out to casing']]);
    Object.assign(S.liner, { scheme: st.scheme, f: st.f / 100, P: st.P * 100, L: st.L }); paintReadouts(); emit('liner');
    missions && missions(st, r);
  };
  box.appendChild(Seg([['slots', 'Film slots'], ['effusion', 'Effusion'], ['tile', 'Impingement + effusion tile']], 'tile', v => { st.scheme = v; draw(); note.textContent = { slots: '1960s: rings of air laid along the wall', effusion: 'thousands of tiny angled holes: the wall sweats', tile: 'a double wall: jets cool the back, then the same air sweats through the front' }[v]; }, 'Cooling scheme'));
  const note = h('p', { cls: 'small', style: 'margin:2px 0 6px', text: 'a double wall: jets cool the back, then the same air sweats through the front' }); box.appendChild(note);
  box.appendChild(svg); box.appendChild(big);
  const g = h('div', { cls: 'ctlgrid' });
  const fS = Slider({ label: 'Cooling air, % of combustor air', min: 0, max: 50, step: 0.5, value: 10, fmt: v => fmt(v, 1) + '%', onInput: v => { st.f = v; draw(); } });
  const pS = Slider({ label: 'Pressure', min: 1, max: 45, step: 0.5, value: 40, fmt: v => fmt(v, 1) + ' bar', onInput: v => { st.P = v; draw(); } });
  const lS = Slider({ label: 'Flame type', min: 1, max: 3, step: 0.1, value: 1, fmt: v => v < 1.2 ? 'clean (L = 1)' : v > 2.8 ? 'sooty (L = 3)' : 'L = ' + fmt(v, 1), onInput: v => { st.L = v; draw(); } });
  [fS, pS, lS].forEach(x => g.appendChild(x)); box.appendChild(g); box.appendChild(tl);
  box.appendChild(h('p', { cls: 'teach', text: 'Teaching model: radiation after Lefebvre; the convection and film parts are this course’s own fit. Right shape, not design data.' }));
  box.st = st; box.redraw = draw; box.sliders = { fS, pS, lS };
  setTimeout(draw, 0); return box;
}
/* ---------- h6 AirBudget ---------- */
function AirBudget() {
  const SEG = [['First vanes', 9, '#ff7a2e', 'The vanes sit in the hottest gas in the engine, hotter than the blades. Without film they burn through in minutes.', 'vane'], ['First blades', 4, '#ffb14a', 'You saw this in the first thirty seconds.', 'blade'], ['Second vanes and shrouds', 4, '#c4472b', 'The casing swells, the tip gap opens, and the turbine leaks its efficiency away.', 'tip'], ['Discs and rim sealing', 3, '#3f9cff', 'Hot gas is sucked down the face of the disc. The rim overheats, and a disc is the one part that must never fail: nothing can contain it.', 'flood'], ['Bearings, balance and low-pressure turbine', 2, '#7fb2ff', 'Oil mist escapes the bearing chamber into hot spaces and can catch fire, and the thrust bearing takes the full axial load of the spool, tonnes of force.', 'leak']];
  const box = h('div');
  const bar = h('div', { style: 'display:flex;height:56px;border-radius:10px;overflow:hidden;margin:8px 0;box-shadow:inset 0 0 0 1px var(--s-line)', role: 'group', 'aria-label': 'Core air budget' });
  bar.appendChild(h('div', { style: 'flex:78;background:var(--tile);display:flex;align-items:center;padding:0 12px;font:600 14px/18px var(--f-ui);color:var(--s-ink-2)', text: 'to the flame 78%' }));
  const det = h('div');
  SEG.forEach((s, i) => {
    const b = h('button', { type: 'button', style: `flex:${s[1]};background:${s[2]};min-width:28px;color:#16181d;font:600 14px/16px var(--f-mono)`, 'aria-label': `${s[0]}, ${i === 1 ? 'about 3 to 4' : s[1]}%`, text: i === 1 ? '3–4%' : s[1] + '%' });
    b.addEventListener('click', () => {
      det.innerHTML = ''; emit('seeit', { pose: i === 0 ? 'preswirl' : i === 3 ? 'rim-seal' : 'rig-overview' });
      det.appendChild(h('p', { cls: 'p', html: `<b>${s[0]}: ${s[1]}% of core air.</b>` }));
      det.appendChild(Predict({ id: 'h6-seg' + i, q: 'What if we cut this to zero?', opts: ['Nothing much: it is a tiny flow', 'Something important fails'], correct: 1, restore: false, reveal: () => s[3], after: () => { Object.assign(S.rig, { flood: 0, leak: 0, vane: 0, tip: 0 }); S.rig[s[4]] = 1; if (s[4] === 'flood') S.rig.purge = 0.05; emit('rig'); paintReadouts(); kick(800); } }));
    });
    bar.appendChild(b);
  });
  const lock = h('div'); lock.appendChild(bar);
  lock.appendChild(h('div', { cls: 'small', html: SEG.map((s, i) => `<span style="display:inline-flex;align-items:center;gap:6px;margin-right:12px"><i style="width:10px;height:10px;border-radius:3px;background:${s[2]}"></i>${s[0]} ${i === 1 ? '3–4' : s[1]}%</span>`).join('') }));
  const unl = () => { lock.style.opacity = 1; lock.style.pointerEvents = 'auto'; };
  box.appendChild(Predict({ id: 'h6-big', q: 'About a fifth of the core air never reaches the flame. Which job takes the biggest slice of it?', opts: ['The first turbine blades', 'The first vanes, in front of them', 'Sealing the disc rims', 'Leaks through seals'], correct: 1, reveal: () => 'The first vanes, about 9%: more than twice the blades. They sit straight behind the combustor in the hottest, least even gas in the engine. Tap a slice below to see what each one protects.', after: unl }));
  lock.style.transition = 'opacity .3s'; if (S.pred['h6-big'] == null) { lock.style.opacity = .45; lock.style.pointerEvents = 'none'; }
  box.appendChild(lock);
  box.appendChild(det);
  box.appendChild(h('p', { cls: 'p', style: 'margin-top:10px', text: 'Every one of these is a small flow. Together they are a quarter of the engine. Nobody gets air for free, and every team in the engine company argues for theirs.' }));
  return box;
}
function PreswirlLab() {
  const box = h('div'); let beta = 1, ride = false, t0 = now();
  const cv = h('canvas', { cls: 'wcv dark', role: 'img', 'aria-label': 'Top-down view of the spinning cover plate with an angled jet' });
  const out = h('div', { cls: 'tiles' });
  const draw = () => {
    if (!cv.isConnected) return;
    const { c, w, h: H } = fitCanvas(cv, 220); c.clearRect(0, 0, w, H);
    const t = S.rm ? 0 : (now() - t0) / 1000, cx = w / 2, cy = H + 120, R = 250;
    const rot = ride ? 0 : t * 0.4;
    c.strokeStyle = '#8f969e'; c.lineWidth = 26; c.beginPath(); c.arc(cx, cy, R, Math.PI * 1.2, Math.PI * 1.8); c.stroke();
    c.fillStyle = '#0c0f14'; for (let k = -6; k <= 6; k++) { const a = -Math.PI / 2 + k * 0.12 + rot % 0.12; c.beginPath(); c.arc(cx + R * Math.cos(a), cy + R * Math.sin(a), 6, 0, 7); c.fill(); }
    const jx = cx, jy = cy - R - 60;
    const ang = ride ? Math.atan2(1, (beta - 1) * 1.2) : Math.atan2(1, beta * 1.2);
    c.strokeStyle = '#3f9cff'; c.lineWidth = 4; c.beginPath(); c.moveTo(jx - 60 * Math.cos(ang), jy - 60 * Math.sin(ang) + 30); c.lineTo(jx, jy + 30); c.stroke();
    for (let k = 0; k < 5; k++) { const f = ((t * 1.2 + k / 5) % 1); c.fillStyle = '#7fb2ff'; c.beginPath(); c.arc(jx - 60 * Math.cos(ang) * (1 - f), jy + 30 - 60 * Math.sin(ang) * (1 - f), 3, 0, 7); c.fill(); }
    c.font = '500 14px "Inter Tight",sans-serif'; c.fillStyle = '#f4f1eab8'; c.textAlign = 'left';
    c.fillText(ride ? 'riding on the disc: the disc stands still' : 'standing on the ground: the disc turns →', 10, 20);
    c.fillText(beta > 0.95 && beta < 1.05 && ride ? 'enters the hole dead straight' : 'jet', jx + 10, jy + 20);
    setTimeout(() => requestAnimationFrame(draw), S.rm ? 500 : 40);
  };
  const upd = () => {
    const T = PHYS.preswirl(900, 400, beta), m = PHYS.requiredFlow(1300, { Tc_in: T }) * 1000;
    out.innerHTML = tilesHTML([[fmt(T) + ' K', 'air temperature felt by the blade', 'hl'], [fmt(m, 1) + ' g/s', 'blade needs (design model)'], [(m < 22.3 ? '−' : '+') + fmt(Math.abs(m - 22.3), 1) + ' g/s', 'against 22.3 at 900 K']]).replace(/^<div class="tiles">|<\/div>$/g, '');
    S.rig.beta = beta; paintReadouts(); emit('rig');
  };
  box.appendChild(cv);
  box.appendChild(Slider({ label: 'Swirl ratio β', min: 0, max: 1.5, step: 0.01, value: 1, fmt: v => fmt(v, 2), ticks: [[0, 'none'], [1, 'disc speed']], onInput: v => { beta = v; upd(); } }));
  box.appendChild(Toggle('Ride on the disc', false, v => { ride = v; }));
  box.appendChild(out);
  box.appendChild(h('p', { cls: 'small', text: 'Model: 972 K with no swirl, 828 K at full swirl, 756 K at β = 1.5. Coolant 72 K cooler: this blade needs about 3 g/s less air (19.1 g/s at 828 K against 22.3 at 900 K, and 26.8 at 972 K).' }));
  setTimeout(() => { upd(); draw(); }, 0); return box;
}
function RimSealLab() {
  const box = h('div'); let r = 0.15;
  const cv = h('canvas', { cls: 'wcv dark', role: 'img', 'aria-label': 'Section through the rim seal with purge and ingress flows' });
  const tl = Tiles(); const goal = h('div', { cls: 'tile hl', style: 'margin:8px 0' }); let best = null; const t0 = now();
  const draw = () => {
    if (!cv.isConnected) return;
    const { c, w, h: H } = fitCanvas(cv, 200); c.clearRect(0, 0, w, H);
    const eps = PHYS.rimEps(r), t = S.rm ? 0.3 : (now() - t0) / 1000;
    c.fillStyle = '#ff7a2e33'; c.fillRect(0, 0, w, 60); c.fillStyle = '#ffd2b8'; c.font = '600 14px "Inter Tight",sans-serif'; c.fillText('gas path, 1,500 K', 10, 22);
    c.fillStyle = '#5f6b78'; c.fillRect(0, 60, w * 0.46, 22); c.fillRect(w * 0.46 - 14, 82, 14, H - 82);
    c.fillStyle = '#8f969e'; c.fillRect(w * 0.54, 60, w * 0.46, 22); c.fillRect(w * 0.54, 82, 14, H - 82);
    c.fillStyle = '#f4f1eab8'; c.fillText('stator', 10, 100); c.textAlign = 'right'; c.fillText('spinning disc', w - 10, 100); c.textAlign = 'left';
    const n = 14;
    for (let k = 0; k < n; k++) { const f = (t * 0.5 + k / n) % 1; const y = H - f * (H - 40); const x = w / 2 + Math.sin(k * 3 + t) * 6; c.fillStyle = '#3f9cff'; c.globalAlpha = Math.min(1, r * 1.5); c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); }
    const ni = Math.round((1 - eps) * 18);
    for (let k = 0; k < ni; k++) { const f = (t * 0.4 + k / Math.max(1, ni)) % 1; const y = 50 + f * (H - 60); c.fillStyle = '#ff7a2e'; c.globalAlpha = 1; c.beginPath(); c.arc(w * 0.46 + 6 + Math.sin(k) * 3, y, 3, 0, 7); c.fill(); }
    c.globalAlpha = 1;
    setTimeout(() => requestAnimationFrame(draw), S.rm ? 500 : 40);
  };
  const upd = () => {
    const eps = PHYS.rimEps(r), T = 900 + (1 - eps) * 600;
    tl.set([[fmt(eps, 2), 'sealing effectiveness ε', 'hl'], [fmt(T) + ' K', 'rim cavity', T < 1000 ? 'good' : 'bad'], [fmt(r * 1.0, 2) + '%', 'purge air, % of core']]);
    if (T < 1000 && (best == null || r < best)) best = r;
    goal.innerHTML = `<div class="l">Goal</div><div style="font:600 16px/22px var(--f-ui)">Keep the rim below 1,000 K for the least air.</div><div class="l">${T < 1000 ? `✓ Rim at ${fmt(T)} K with ${fmt(r * 100)}% of Φmin.` : 'Rim too hot.'}${best != null && best < 0.5 ? ' Designers almost never seal completely. They accept a little ingress where the disc can stand it, and bank the air.' : ''}</div>`;
    S.rig.purge = r; Object.assign(S.rig, { flood: 0 }); paintReadouts(); emit('rig');
  };
  box.appendChild(cv);
  box.appendChild(Slider({ label: 'Sealing flow, % of Φmin', min: 0, max: 150, step: 1, value: 15, fmt: v => fmt(v) + '%', onInput: v => { r = v / 100; upd(); } }));
  box.appendChild(tl); box.appendChild(goal);
  box.appendChild(h('p', { cls: 'small', text: 'Φmin taken as 1.0% of core flow. Rim cavity T = 900 + (1 − ε)·(1,500 − 900) K.' }));
  setTimeout(() => { upd(); draw(); }, 0); return box;
}
/* ---------- h9 HeatFlight ---------- */
const PHASES = [['Take-off', 1.2, 90, 290, 320, 1], ['Climb', 1.0, 85, 285, 290, .85], ['Cruise', 0.30, 60, 265, 250, .35], ['Top of descent (idle)', 0.08, 40, 260, 250, .12], ['Ground idle, hot day', 0.10, 35, 320, 330, .12]];
function HeatFlight() {
  const box = h('div'); const st = { ph: 0, valve: [0, 0, 0, 0, 0], geared: false, elec: 0, mission: 0 };
  const NS = 'http://www.w3.org/2000/svg';
  const svg = D_.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 340 272'); svg.style.cssText = 'width:100%;height:auto;display:block;border-radius:10px;background:var(--tile)'; svg.setAttribute('role', 'img');
  const lamps = h('div', { style: 'display:flex;gap:6px;margin:8px 0;flex-wrap:wrap' });
  const why = h('p', { cls: 'small', 'aria-live': 'polite', style: 'min-height:20px' });
  const res = i => { const [n, mf, Q, Tf, Ta, gf] = PHASES[i]; const load = (Q + (st.geared ? 110 * gf : 0) + st.elec * 0.05) * 1000; return PHYS.flightPhase(mf, load, Tf, Ta, 1200 * st.valve[i] / 100); };
  const lim = r => { const out = []; if (r.Toil > 440) out.push('oil too hot: it degrades and cokes'); if (r.Tfo > 420) out.push('fuel above 420 K: it starts to form varnish'); if (r.Tfo < 275) out.push('fuel below 275 K: ice risk'); if (r.Tret < 270) out.push('oil returning far too cold: thick oil'); return out; };
  let unlocked = S.pred['h9-ph'] != null;
  const draw = () => {
    const i = st.ph, r = res(i), [n, mf] = PHASES[i];
    const oc = incCSS(clamp(r.Toil + 700, 900, 1700)), fc = r.Tfo > 420 ? '#e5281a' : '#3f9cff';
    const bad = lim(r);
    const tag = (x, y, T, l, badT) => `<g><rect x="${x - 4}" y="${y - 18}" width="${(l.length + 6) * 9.7 + 14}" height="25" rx="12" fill="${badT ? '#e5281a' : 'var(--surface)'}" stroke="var(--s-line)"/><text x="${x + 6}" y="${y}" style="font:500 16px var(--f-mono);fill:${badT ? '#fff' : 'var(--s-ink)'}">${fmt(T)} K ${l}</text></g>`;
    let s = '';
    s += `<path d="M36 70 H150 V150 H290 V228 H36 Z" fill="none" stroke="${oc}" stroke-width="7" stroke-linejoin="round" opacity=".9"/>`;
    s += `<path d="M8 40 H176 V132 H316 V84" fill="none" stroke="${fc}" stroke-width="${clamp(mf * 7, 2, 9)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += `<rect x="120" y="104" width="112" height="60" rx="8" fill="var(--surface)" stroke="var(--s-ink-3)"/><text x="176" y="128" text-anchor="middle" style="font:600 16px var(--f-ui);fill:var(--s-ink)">fuel–oil</text><text x="176" y="148" text-anchor="middle" style="font:600 16px var(--f-ui);fill:var(--s-ink)">exchanger</text>`;
    s += `<rect x="222" y="204" width="100" height="50" rx="8" fill="var(--surface)" stroke="${st.valve[i] ? '#3f9cff' : 'var(--s-ink-3)'}" stroke-dasharray="${st.valve[i] ? '0' : '4 3'}"/><text x="272" y="225" text-anchor="middle" style="font:600 16px var(--f-ui);fill:var(--s-ink)">air–oil</text><text x="272" y="245" text-anchor="middle" style="font:500 16px var(--f-mono);fill:var(--s-ink-2)">${st.valve[i]}% open</text>`;
    s += `<circle cx="36" cy="150" r="24" fill="#ff7a2e33" stroke="#ff7a2e"/><text x="36" y="156" text-anchor="middle" style="font:600 16px var(--f-ui);fill:var(--s-ink)">heat</text>`;
    s += tag(30, 96, r.Toil, 'oil hot', r.Toil > 440) + tag(36, 262, r.Tret, 'oil return', r.Tret < 270) + tag(10, 28, PHASES[i][3], 'fuel in', false) + tag(186, 70, r.Tfo, 'to flame', r.Tfo > 420 || r.Tfo < 275);
    svg.innerHTML = s; svg.setAttribute('aria-label', `${n}: oil ${fmt(r.Toil)} K, fuel to engine ${fmt(r.Tfo)} K${bad.length ? ', out of limits' : ', in limits'}`);
    why.textContent = bad.length ? 'Out of limits: ' + bad.join('; ') + '.' : 'Everything in limits.';
    S.tm = { ph: n, Toil: r.Toil, Tfo: r.Tfo, Tret: r.Tret, mf, valve: st.valve[i], geared: st.geared, Tf: PHASES[i][3], bad }; emit('tm'); if (S.scene === 'D') paintReadouts();
    lamps.innerHTML = '';
    PHASES.forEach((p, j) => { const ok = !lim(res(j)).length; lamps.appendChild(h('button', { type: 'button', cls: 'tag ' + (ok ? 'ok' : 'bad'), style: j === i ? 'box-shadow:inset 0 0 0 2px var(--s-ink)' : '', text: (ok ? '● ' : '○ ') + p[0], onclick: () => { st.ph = j; phS.set(j); vS.set(st.valve[j]); draw(); } })); });
    if (PHASES.every((_, j) => !lim(res(j)).length) && !st.geared) mis.tick(0, true);
    if (st.valve.every(v => v === 100) && !st.geared && i === 2) mis.tick(1, true);
    if (st.geared && i === 0 && !lim(res(0)).length) mis.tick(2, true);
  };
  const phS = Slider({ label: 'Flight phase', min: 0, max: 4, step: 1, value: 0, fmt: v => PHASES[v][0], onInput: v => { st.ph = v; vS.set(st.valve[v]); draw(); } });
  const vS = Slider({ label: 'Air cooler valve', min: 0, max: 100, step: 1, value: 0, fmt: v => v + '%', onInput: v => { st.valve[st.ph] = v; draw(); } });
  const mis = Missions([['Standard engine: find a valve setting for each phase that keeps oil and fuel in limits.', 'e.g. closed for take-off, climb and cruise; about a third open at idle phases.'], ['Leave the valve wide open all flight. What goes wrong? (Set 100% in every phase, then look at cruise.)', 'Cruise at full air cooling: fuel out 286 K and oil returning near 242 K: too cold; thick oil, ice margin thin, and the cooler’s drag paid all flight. Thermal management is a control problem, not just a sizing problem.'], ['Switch on the geared fan and keep take-off in limits.', 'Take-off with the cooler off: oil 548 K. Needs the valve nearly fully open: 409 K at 1,200 W/K. Gearboxes buy propulsive efficiency and send the bill to the thermal engineer.']]);
  const ctl = h('div'); ctl.appendChild(phS); ctl.appendChild(vS);
  const tg = h('div', { cls: 'brow' }); tg.appendChild(Toggle('Geared fan', false, v => { st.geared = v; draw(); }));
  ctl.appendChild(tg);
  ctl.appendChild(Slider({ label: 'Electrical load', min: 0, max: 200, step: 5, value: 0, fmt: v => fmt(v) + ' kW (adds ' + fmt(v * 0.05, 1) + ' kW heat)', onInput: v => { st.elec = v; draw(); } }));
  const lock = h('div');
  const pr = Predict({ id: 'h9-ph', q: 'In which phase is the fuel most likely to overheat?', opts: ['Take-off', 'Cruise', 'Top of descent', 'Climb'], correct: 2, reveal: () => 'At take-off there is a river of cold fuel to soak up the heat. At idle there is a trickle, and it comes out at over 500 K unless something else takes the load. That something is the air–oil cooler: a radiator in the fan stream that is opened only when needed, because it costs drag.', after: () => { lock.style.opacity = 1; lock.style.pointerEvents = 'auto'; } });
  box.appendChild(pr); box.appendChild(svg); box.appendChild(why); box.appendChild(lamps);
  lock.appendChild(ctl); lock.style.transition = 'opacity .3s'; if (!unlocked) { lock.style.opacity = .45; lock.style.pointerEvents = 'none'; }
  box.appendChild(lock);
  box.appendChild(h('p', { cls: 'eyebrow', style: 'margin-top:12px', text: 'Missions' })); box.appendChild(mis);
  box.appendChild(h('p', { cls: 'small', text: 'Model: counterflow ε–NTU, exchanger UA 1,500 W/K, oil 0.6 kg/s, air–oil cooler up to 1,200 W/K. Limits: oil hot ≤ 440 K, fuel out 275–420 K.' }));
  setTimeout(draw, 0); on('theme', () => svg.isConnected && draw());
  return box;
}
/* ---------- h11 ---------- */
function Develop() {
  const box = h('div'); let t = 0, playing = 0;
  const PTS = [['Leading edge', 0.5], ['Suction side, early', 0.62], ['Suction side, late', 0.85], ['Pressure side', 0.3], ['Trailing edge', 0.03]];
  const hLab = u => 100 * (0.72 + 0.95 * Math.exp(-Math.pow((u - 0.5) / 0.045, 2)) + 0.30 * PHYS.sstep(0.60, 0.70, u) + 0.35 * Math.pow(Math.max(0, (0.5 - u) / 0.5), 1.5));
  const list = h('div');
  const paint = () => {
    list.innerHTML = '';
    PTS.forEach(([n, u]) => { const hh = hLab(u), tc = PHYS.lcTime(hh); list.appendChild(h('div', { cls: 'mission' + (t >= tc ? ' done' : ''), html: `<span class="mk">✓</span><div><b>${n}</b><br><span class="mono small">${t >= tc ? `changed colour at t = ${fmt(tc, 1)} s → h = ${fmt(hh)} W/m²K` : 'still black'}</span></div>` })); });
    S.lcT = t; kick(); emit('lc', t);
  };
  const sl = Slider({ label: 'Time since the warm air started', min: 0, max: 30, step: 0.1, value: 0, fmt: v => fmt(v, 1) + ' s', onInput: v => { t = v; paint(); } });
  const row = h('div', { cls: 'brow' });
  const pb = h('button', { type: 'button', cls: 'btn p sm', html: ico('play') + 'Play' });
  pb.addEventListener('click', () => { if (playing) { clearInterval(playing); playing = 0; pb.innerHTML = ico('play') + 'Play'; return; } if (t >= 30) t = 0; pb.innerHTML = ico('pause') + 'Pause'; playing = setInterval(() => { t = Math.min(30, t + (S.rm ? 3 : 0.25)); sl.set(t); paint(); if (t >= 30) { clearInterval(playing); playing = 0; pb.innerHTML = ico('play') + 'Play'; } }, 50); });
  row.appendChild(pb);
  const lock = h('div', { style: 'transition:opacity .3s' });
  box.appendChild(Predict({ id: 'h11-first', q: 'Where will colour appear first?', opts: ['Leading edge', 'Mid suction side', 'Trailing edge'], correct: 0, reveal: () => 'At the leading edge, where the gas-side blanket is thinnest and h is highest. Press play and watch the model develop like a photograph.', after: () => { lock.style.opacity = 1; lock.style.pointerEvents = 'auto'; } }));
  if (S.pred['h11-first'] == null) { lock.style.opacity = .45; lock.style.pointerEvents = 'none'; }
  lock.appendChild(sl); lock.appendChild(row); lock.appendChild(list); box.appendChild(lock);
  box.appendChild(h('p', { cls: 'small', html: 'Model: (T_s − T_0)/(T_air − T_0) = 1 − exp(β²)·erfc(β), β = h·√t/√(ρck), √(ρck) ≈ 570 W·s<sup>0.5</sup>/m²K for perspex. Start 20 °C, air 60 °C, colour at 35 °C. h = 50 → 30 s; 100 → 7.5 s; 200 → 1.9 s.' }));
  setTimeout(paint, 0); return box;
}
function VirtualPlate() {
  const box = h('div'); const st = { U: 4, th: 3, black: true, T0: 61.9, cam: false, data: null, tau: 200, run: 0 };
  const cv = h('canvas', { cls: 'wcv', role: 'img', 'aria-label': 'The rig: aluminium plate on foam in front of a desk fan' });
  const ch = Chart(220); const tl = Tiles(); const exp = Missions([['Double the fan speed. Does h double?', 'No: × 1.41 on the convective part, the square-root law for laminar flow.'], ['Switch to bare shiny metal and read it with the virtual thermal camera.', 'The plate is at 60 °C. The camera says 24 °C. It is seeing the room reflected in the metal.'], ['Fan off.', 'Natural convection plus radiation: h ≈ 12, more than half of it radiation.']]);
  const TA = 21.5; let logs = false, tauFit = null; const U0 = { v: null };
  const truth = () => PHYS.plate(st.U, st.th / 1000, st.black, st.T0, TA);
  const run = () => {
    const p = truth(); let seed = 3; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5;
    st.data = []; for (let t = 0; t <= 720; t += 30) st.data.push([t, TA + (st.T0 - TA) * Math.exp(-t / p.tau) + 0.4 * rnd()]);
    st.tau = Math.round(p.tau * 0.7); tauFit = null; logs = false; tauS.set(st.tau); drawRig(); draw();
    if (U0.v != null && Math.abs(st.U - 2 * U0.v) < 0.3 && U0.v > 0) exp.tick(0, true);
    if (st.U === 0) exp.tick(2, true);
    U0.v = st.U;
  };
  const fit = () => { const pts = st.data.filter(([, T]) => { const th = (T - TA) / (st.T0 - TA); return th > 0.15 && th <= 1; }).map(([t, T]) => [t, Math.log((T - TA) / (st.T0 - TA))]); const n = pts.length; let sx = 0, sy = 0, sxx = 0, sxy = 0; pts.forEach(([x, y]) => { sx += x; sy += y; sxx += x * x; sxy += x * y; }); const sl = (n * sxy - sx * sy) / (n * sxx - sx * sx); return -1 / sl; };
  const drawRig = () => {
    const { c, w, h: H } = fitCanvas(cv, 130); const C = themeCol(); c.clearRect(0, 0, w, H);
    c.fillStyle = '#e9e6df'; c.fillRect(w * .55, 30, 16, 80); c.fillStyle = st.black ? '#16181d' : '#c9ccd2'; c.fillRect(w * .55 - 4, 30, 4, 80);
    c.fillStyle = C.ink2; c.font = '500 14px "Inter Tight",sans-serif'; c.fillText('plate on foam', w * .55 + 22, 50);
    c.strokeStyle = C.ink3; c.lineWidth = 3; c.beginPath(); c.arc(w * .2, 70, 34, 0, 7); c.stroke();
    if (st.U > 0) { c.strokeStyle = '#3f9cff'; c.lineWidth = 2; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(w * .2 + 40, 44 + k * 18); c.lineTo(w * .55 - 10, 44 + k * 18); c.stroke(); } }
    c.fillStyle = C.ink2; c.fillText(`fan ${fmt(st.U, 1)} m/s`, w * .2 - 30, 124);
    if (st.cam) { const p = truth(); const Tr = st.black ? st.T0 * .98 : 24; c.fillStyle = C.ink; c.font = '500 14px "JetBrains Mono",monospace'; c.fillText(`camera: ${fmt(Tr, 0)} °C`, w * .55 + 22, 80); }
  };
  const draw = () => {
    const p = truth(); if (!st.data) return;
    const tauPx = tauFit || st.tau, hm = 2700 * 900 * (st.th / 1000) / tauPx, hr = p.hrad, hcv = hm - hr, hp = p.hf;
    if (!logs) {
      const model = []; for (let t = 0; t <= 720; t += 10) model.push([t, TA + (st.T0 - TA) * Math.exp(-t / tauPx)]);
      ch.draw({ x: [0, 720], y: [15, 85], xl: 'time, s', yl: 'plate, °C', xt: [0, 120, 240, 360, 480, 600, 720], yt: [20, 40, 60, 80], dots: st.data.map(([t, T]) => ({ x: t, y: T, r: 3.5 })), lines: [{ pts: model, label: 'model, τ = ' + fmt(tauPx) + ' s', lp: .3, dy: -14, align: 'left' }], hl: [{ y: TA, label: 'air 21.5 °C' }] });
    } else {
      const pts = st.data.filter(([, T]) => (T - TA) / (st.T0 - TA) > 0.15).map(([t, T]) => [t, Math.log((T - TA) / (st.T0 - TA))]);
      ch.draw({ x: [0, 720], y: [-2.5, 0.2], xl: 'time, s', yl: 'ln θ', xt: [0, 240, 480, 720], yt: [-2, -1, 0], yf: v => fmt(v), dots: pts.map(([x, y]) => ({ x, y, r: 3.5 })), lines: [{ pts: [[0, 0], [720, -720 / tauPx]], label: 'slope −1/τ, τ = ' + fmt(tauPx) + ' s', lp: .5, dy: -10, align: 'left' }] });
    }
    const bestTau = fit(), off = Math.abs(tauPx / bestTau - 1);
    fitMsg.innerHTML = off < 0.04 ? `<b style="color:var(--s-ok)">✓ On the data.</b> τ = ${fmt(tauPx)} s, so h = ρ·c·t/τ = ${fmt(hm, 1)} W/m²K.` : `Not on the data yet: the line is ${tauPx < bestTau ? 'falling too fast (τ too small)' : 'falling too slowly (τ too big)'}. Drag τ, or press “Take logs”.`;
    tl.set([[fmt(hm, 1), 'h from your τ, W/m²K'], [fmt(hr, 1) + ' (' + fmt(100 * hr / hm) + '%)', 'radiation share'], [fmt(hcv, 1), 'convective h', 'hl'], [fmt(hp, 1), 'predicted (flat plate)'], [(hcv / hp - 1 >= 0 ? '+' : '') + fmt(100 * (hcv / hp - 1)) + '%', 'difference']]);
  };
  box.appendChild(cv);
  const g = h('div', { cls: 'ctlgrid' });
  g.appendChild(Slider({ label: 'Fan speed', min: 0, max: 8, step: 0.5, value: 4, fmt: v => fmt(v, 1) + ' m/s', onInput: v => { st.U = v; drawRig(); } }));
  g.appendChild(Slider({ label: 'Start temperature', min: 50, max: 80, step: 0.5, value: 61.9, fmt: v => fmt(v, 1) + ' °C', onInput: v => { st.T0 = v; } }));
  box.appendChild(g);
  box.appendChild(Seg([[1.5, '1.5 mm'], [3, '3 mm'], [6, '6 mm']], 3, v => { st.th = v; }, 'Plate thickness'));
  box.appendChild(Seg([[true, 'Matt black'], [false, 'Bare shiny']], true, v => { st.black = v; drawRig(); }, 'Surface'));
  const row = h('div', { cls: 'brow' });
  row.appendChild(h('button', { type: 'button', cls: 'btn p sm', html: ico('play') + 'Start', onclick: run }));
  const tauS = Slider({ label: 'Drag τ until the model lies on the data', min: 40, max: 900, step: 1, value: 200, fmt: v => fmt(v) + ' s', onInput: v => { st.tau = v; tauFit = null; draw(); } });
  row.appendChild(h('button', { type: 'button', cls: 'btn o sm', text: 'Take logs', onclick: () => { if (!st.data) run(); logs = !logs; tauFit = fit(); tauS.set(Math.round(tauFit)); draw(); } }));
  row.appendChild(Toggle('Virtual thermal camera', false, v => { st.cam = v; drawRig(); if (v && !st.black) exp.tick(1, true); }));
  const fitMsg = h('p', { cls: 'small', 'aria-live': 'polite', style: 'min-height:40px;margin:4px 0' });
  box.appendChild(row); box.appendChild(tauS); box.appendChild(ch); box.appendChild(fitMsg); box.appendChild(tl);
  box.appendChild(h('p', { cls: 'eyebrow', style: 'margin-top:12px', text: 'Small experiments' })); box.appendChild(exp);
  setTimeout(() => { drawRig(); run(); }, 0); on('theme', () => cv.isConnected && (drawRig(), draw()));
  return box;
}
const SAMPLE = `time_s,temp_C
0,61.9
30,57.3
60,52.9
90,49.1
120,45.7
150,42.9
180,40.6
210,38.2
240,36.4
270,34.4
300,32.9
330,31.5
360,30.0
390,29.4
420,28.4
450,27.6
480,26.5
510,25.8
540,25.4
570,25.0
600,24.7
630,24.3
660,24.1
690,23.5
720,23.5`;
function YourData() {
  const box = h('div');
  const ta = h('textarea', { rows: 8, style: 'width:100%;font:500 14px/20px var(--f-mono);border-radius:10px;border:1px solid var(--s-line);background:var(--surface);color:var(--s-ink);padding:10px', 'aria-label': 'Your readings: time in seconds, temperature in °C, one per line', placeholder: 'time in seconds, temperature in °C\n0, 61.9\n30, 57.3\n…' });
  const g = h('div', { cls: 'ctlgrid' });
  const inp = (l, v, id) => { const d = h('label', { style: 'display:flex;flex-direction:column;gap:4px;font:500 15px/20px var(--f-ui)' }); d.appendChild(D_.createTextNode(l)); const i = h('input', { type: 'number', value: v, step: 'any', style: 'height:44px;border-radius:10px;border:1px solid var(--s-line);background:var(--surface);color:var(--s-ink);padding:0 10px;font:500 15px var(--f-mono)' }); d.appendChild(i); g.appendChild(d); return i; };
  const iA = inp('Air temperature, °C', 21.5), iT = inp('Plate thickness, mm', 3), iU = inp('Fan speed, m/s (optional)', 4), iL = inp('Plate length along the flow, m', 0.1);
  let mat = 2.43e6, faces = 1, black = true;
  const out = h('div'); const ch = Chart(220); const resid = Chart(90);
  box.appendChild(ta); box.appendChild(g);
  box.appendChild(Seg([[2.43e6, 'Aluminium'], [3.6e6, 'Steel'], [3.45e6, 'Copper']], 2.43e6, v => mat = v, 'Material'));
  box.appendChild(Seg([[1, 'One face exposed'], [2, 'Both faces']], 1, v => faces = v, 'Faces'));
  box.appendChild(Seg([[true, 'Black'], [false, 'Shiny']], true, v => black = v, 'Surface'));
  const row = h('div', { cls: 'brow' });
  row.appendChild(h('button', { type: 'button', cls: 'btn p sm', text: 'Fit it', onclick: () => go() }));
  row.appendChild(h('button', { type: 'button', cls: 'btn o sm', text: 'Load sample data', onclick: () => { ta.value = SAMPLE; iA.value = 21.5; iT.value = 3; iU.value = 4; go(); } }));
  box.appendChild(row); box.appendChild(out); box.appendChild(ch); box.appendChild(resid);
  ch.style.display = resid.style.display = 'none';
  function go() {
    const rows = ta.value.split(/\n/).map(l => l.split(/[,;\t ]+/).map(Number)).filter(r => r.length >= 2 && isFinite(r[0]) && isFinite(r[1]));
    const TA = +iA.value, th = +iT.value / 1000;
    if (rows.length < 6) { out.innerHTML = '<p class="tag warn">I need at least six readings.</p>'; return; }
    if (rows[rows.length - 1][1] >= rows[0][1] || rows[0][1] <= TA) { out.innerHTML = '<p class="tag warn">These temperatures are not falling: is the air temperature right?</p>'; return; }
    const t0 = rows[0][0], T0 = rows[0][1];
    const pts = rows.map(([t, T]) => [t - t0, (T - TA) / (T0 - TA)]).filter(([, th]) => th > 0.15 && th <= 0.95 || th === 1).map(([t, th]) => [t, Math.log(th)]);
    const n = pts.length; if (n < 3) { out.innerHTML = '<p class="tag warn">Too few readings between 15% and 95% of the starting excess temperature.</p>'; return; }
    let sx = 0, sy = 0, sxx = 0, sxy = 0; pts.forEach(([x, y]) => { sx += x; sy += y; sxx += x * x; sxy += x * y; });
    const sl = (n * sxy - sx * sy) / (n * sxx - sx * sx), ic = (sy - sl * sx) / n;
    const res = pts.map(([x, y]) => y - (ic + sl * x)); const s2 = res.reduce((a, r) => a + r * r, 0) / Math.max(1, n - 2); const se = Math.sqrt(s2 * n / (n * sxx - sx * sx));
    const tau = -1 / sl, hh = mat * th / (faces * tau), dh = hh * 2 * se / Math.abs(sl);
    const Tm = 273.15 + 0.5 * (T0 + TA), hr = 4 * (black ? 0.95 : 0.05) * 5.67e-8 * Tm ** 3;
    const U = +iU.value, L = +iL.value; let pred = '';
    if (U > 0 && L > 0) { const Re = U * L / 1.6e-5, Nu = 0.664 * Math.sqrt(Re) * Math.cbrt(0.71), hp = Nu * 0.026 / L; pred = `Flat-plate prediction: Re = ${fmt(Re)}, Nu = ${fmt(Nu)}, h = ${fmt(hp, 1)} W/m²K → your convective h is ${fmt(100 * ((hh - hr) / hp - 1), 0)}% from it.`; }
    out.innerHTML = tilesHTML([[fmt(tau) + ' s', 'time constant τ'], [fmt(hh, 1) + ' ± ' + fmt(dh, 1), 'h total, W/m²K (about 95%)', 'hl'], [fmt(hr, 1), 'h radiation'], [fmt(hh - hr, 1), 'h convection'], [fmt(hh * th / 200, 4), 'Biot number (must be ≪ 0.1)']]) + `<p class="p small">${n} points used. ${pred}</p>`;
    ch.style.display = resid.style.display = 'block';
    ch.draw({ x: [0, Math.max(...pts.map(p => p[0]))], y: [Math.min(...pts.map(p => p[1])) - 0.2, 0.1], xl: 'time, s', yl: 'ln θ', xt: [], yt: [-2, -1, 0], dots: pts.map(([x, y]) => ({ x, y, r: 3.5 })), lines: [{ pts: [[0, ic], [pts[n - 1][0], ic + sl * pts[n - 1][0]]], label: 'fit', lp: .6, align: 'left', dy: -10 }] });
    const rm = Math.max(0.02, ...res.map(Math.abs));
    resid.draw({ x: [0, pts[n - 1][0]], y: [-rm * 1.3, rm * 1.3], yl: 'resid.', xt: [], yt: [0], pb: 14, dots: pts.map(([x], i) => ({ x, y: res[i], r: 3 })), hl: [{ y: 0 }] });
  }
  return box;
}
const WORKSHEET = `<h3 class="h-hook" style="font-size:26px;line-height:30px">Measure a heat transfer coefficient at home</h3>
<p class="p"><b>Time:</b> about 45 minutes. <b>Level:</b> anyone who can read a thermometer; the analysis is Graduate-level thinking in school maths.</p>
<div class="aside"><p class="at">Safety first</p><p>You will handle a metal plate at about 60–70 °C: hot enough to hurt if held, so use an oven glove or tongs. Warm it in hot tap water or with a hair dryer, <b>never</b> on a hob, in a flame or in a microwave. Keep water away from the fan and its plug. Tie back long hair and keep fingers out of the fan. If you are under 16, do this with an adult.</p></div>
<details><summary class="fold" style="list-style:none;cursor:pointer">Do it for real: the kitchen-table experiment</summary>
<p class="p"><b>You need:</b> a flat piece of aluminium about 10 cm square and 2–4 mm thick (a sheet offcut, a heat-spreader plate, or the flat base of an old aluminium tray); matt black tape or matt black paint; a piece of foam, cork or folded towel to insulate the back; a desk fan; a thermometer that reads to 0.1–0.5 °C with a small probe (a kitchen probe or a thermocouple meter; a thermal camera or infrared thermometer also works <b>only</b> on the black surface); tape; a timer; a ruler. Optional: a second thermometer for the air.</p>
<p class="p"><b>Set-up.</b> (1) Cover the front face with matt black tape. (2) Tape the thermometer probe firmly to the middle of the back face and cover the whole back with the foam. (3) Stand the plate on edge about 50 cm in front of the fan, front face parallel to the airflow so the air sweeps along it (not straight at it). (4) Note the air temperature, the plate’s thickness and its length along the flow.</p>
<p class="p"><b>Run.</b> (1) Warm the plate to 60–70 °C (a bowl of hot tap water for two minutes, then dry it quickly, or a hair dryer). (2) Put it in place, switch the fan on, start the timer. (3) Write down the temperature every 30 seconds for 10–12 minutes. (4) Repeat with the fan on a different speed, and once with the fan off.</p>
<p class="p"><b>Analyse.</b> For each reading work out θ = (T − T_air)/(T_start − T_air). Plot ln θ against time. It should be a straight line. Its slope is −1/τ. Then h = ρ·c·thickness/τ (use ρ·c = 2.43 × 10⁶ J/m³K for aluminium; divide by 2 if both faces are in the airflow). Or paste your readings into the “Your data” tab or run <span class="mono">python h11_fit_cooling_curve.py yourfile.csv</span>.</p>
<p class="p"><b>Compare.</b> If you know the air speed (a phone anemometer, or estimate 3–5 m/s for a desk fan at 50 cm), predict h from the flat-plate formula: Re = U·L/ν with ν = 1.6 × 10⁻⁵ m²/s; Nu = 0.664·Re<sup>0.5</sup>·Pr<sup>1/3</sup> with Pr = 0.71; h = Nu·k/L with k = 0.026 W/mK. Subtract radiation, about 6–7 W/m²K for a black plate, from your measurement first.</p>
<p class="p"><b>Questions.</b> (1) Is your ln θ line straight? Where does it bend, and why might that be? (2) How much did h change between fan speeds? Does it follow the square root of speed? (3) With the fan off, what fraction of the heat loss is radiation? (4) What are your three biggest sources of error, and which way does each push h? (5) Check the Biot number h·t/k (k = 200 W/mK for aluminium). Was treating the plate as one temperature justified?</p>
<details><summary class="lnk" style="cursor:pointer">Show the worked solution</summary><p class="p">With the sample data (3 mm plate, 4 m/s, air 21.5 °C): the fit gives τ = 237 s, h = 30.8 ± 0.3 W/m²K; radiation 6.7; convection 24.1 W/m²K. Prediction: Re = 25,000, Nu = 94, h = 24.4 W/m²K: agreement within 2% (real data will scatter by 10–25%). Answers: (1) it bends late on, when T − T_air is small and thermometer error dominates, and early if the probe lags; (2) doubling speed should give about ×1.4 on the convective part; (3) with the fan off h ≈ 12, more than half radiation; (4) air temperature near the plate (pushes h either way), heat leaking through the foam and the edges (h too high), probe contact and lag (h too low early on), unknown true air speed; (5) Bi ≈ 0.0005: comfortably justified.</p></details>
<p class="p"><b>Go further.</b> Turn the plate to face the fan (stagnation flow: h roughly doubles). Try a thicker plate (τ scales with thickness; h should not change). Leave the plate shiny and point a thermal camera at it: what does it read, and why?</p>
<p class="p small">Files: <a class="lnk" href="exercises/h11_heated_plate_worksheet.md">worksheet</a> · <a class="lnk" href="exercises/h11_fit_cooling_curve.py">h11_fit_cooling_curve.py</a> · <a class="lnk" href="exercises/h11_sample_data.csv">h11_sample_data.csv</a></p></details>`;

/* ---------- h8 ---------- */
function CoupleIt() {
  const box = h('div'); const st = { coated: false, w: 1.0, method: 'flux', T: 1300, seq: [1300], div: false };
  const hg = 4500, Tg = 1900, Tc = 900;
  const Rin = () => st.coated ? 1.5e-4 + 1.2e-3 / 22 + 1 / 6840 : 1.2e-3 / 22 + 1 / 6840;
  const strip = h('div'); const ch = Chart(200); const msg = h('p', { 'aria-live': 'polite', cls: 'p', style: 'min-height:24px' }); let turn = 'gas', q = 0;
  const truth = () => (Tg + hg * Rin() * Tc) / (1 + hg * Rin()) ;
  const exact = () => { const R = Rin(); return Tc + R * (Tg - Tc) / (1 / hg + R); };
  const draw = () => {
    const B = hg * Rin();
    strip.innerHTML = `<div style="display:flex;height:44px;border-radius:10px;overflow:hidden;margin:6px 0;font:600 14px/44px var(--f-ui);text-align:center"><div style="flex:1;background:#ff7a2e33">gas 1,900 K</div><div style="flex:1;background:${incCSS(clamp(st.T, 800, 2000))};color:#16181d">wall ${st.div ? '?' : fmt(st.T) + ' K'}</div><div style="flex:1;background:#3f9cff33">coolant 900 K</div></div><p class="small">B = h_g·R_in = ${fmt(B, 2)} · each round multiplies the error by ${fmt(1 - st.w * (1 + B), 2)} · the true answer is ${fmt(exact())} K</p>`;
    const pts = st.seq.map((T, i) => [i, clamp(T, -500, 3500)]);
    ch.draw({ x: [0, Math.max(8, st.seq.length)], y: [0, 3000], xl: 'exchange', yl: 'wall, K', xt: [0, 2, 4, 6, 8, 10, 12].filter(v => v <= Math.max(8, st.seq.length)), yt: [0, 1000, 2000, 3000], hl: [{ y: exact(), label: 'answer ' + fmt(exact()) + ' K' }], lines: [{ pts, w: 2.5 }], dots: pts.map(([x, y]) => ({ x, y, r: 4 })) });
  };
  const gasB = h('button', { type: 'button', cls: 'btn p', style: 'white-space:normal;text-align:left;min-height:56px', html: 'Gas solver: here is the wall temperature, give me the heat flux' });
  const metB = h('button', { type: 'button', cls: 'btn o', style: 'white-space:normal;text-align:left;min-height:56px', disabled: true, html: 'Metal solver: here is the heat flux, give me the wall temperature' });
  gasB.addEventListener('click', () => { if (st.div) return; q = hg * (Tg - st.T); msg.innerHTML = st.method === 'flux' ? `Gas solver says: q = ${fmt(q / 1e6, 2)} MW/m².` : `Gas solver says: h_g = 4,500 W/m²K with T_gas = 1,900 K.`; gasB.disabled = true; metB.disabled = false; });
  metB.addEventListener('click', () => {
    const R = Rin(); let Tn;
    if (st.method === 'flux') Tn = Tc + q * R; else Tn = exact();
    st.T = (1 - st.w) * st.T + st.w * Tn; st.seq.push(st.T);
    if (st.T < 0 || st.T > 3000) { st.div = true; msg.innerHTML = '<b>Diverged.</b> Each solver was right. The conversation between them was unstable.'; }
    else msg.innerHTML = `Metal solver says: wall ${fmt(st.T)} K.` + (Math.abs(st.T - exact()) < 1 ? ' <b>Converged.</b>' : '');
    gasB.disabled = st.div; metB.disabled = true; draw();
  });
  const reset = () => { st.T = 1300; st.seq = [1300]; st.div = false; gasB.disabled = false; metB.disabled = true; msg.textContent = 'Starting guess: 1,300 K. Press the gas solver.'; draw(); };
  box.appendChild(strip);
  const bb = h('div', { cls: 'two' }); bb.appendChild(gasB); bb.appendChild(metB); box.appendChild(bb); box.appendChild(msg); box.appendChild(ch);
  const g = h('div', { cls: 'brow' });
  g.appendChild(Toggle('Coated blade', false, v => { st.coated = v; reset(); }));
  g.appendChild(Seg([['flux', 'Pass flux'], ['robin', 'Pass h and a reference temperature']], 'flux', v => { st.method = v; reset(); }, 'Coupling method'));
  g.appendChild(h('button', { type: 'button', cls: 'btn o sm', html: ico('reset') + 'Start again', onclick: reset }));
  box.appendChild(g);
  box.appendChild(Slider({ label: 'Relaxation ω', min: 0.1, max: 1, step: 0.01, value: 1, fmt: v => fmt(v, 2) + (v > 0.99 ? ' (believe the new answer completely)' : ''), onInput: v => { st.w = v; reset(); } }));
  setTimeout(reset, 0); return box;
}
/* MetalLab: same algorithm as exercises/h8_conjugate_wall.py */
const ML = { NX: 80, NY: 12, DX: 0.25e-3, TG: 1900, TCH: 900, TCB: 950, HG0: 3000, HCH: 8000, HCB: 1500 };
const mlHg = x => ML.HG0 * (1 + 0.8 * Math.exp(-Math.pow((x - 10e-3) / 2.5e-3, 2)));
function mlSetup(holes, r) {
  const { NX, NY, DX } = ML, fluid = new Uint8Array(NX * NY);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) fluid[j * NX + i] = holes.some(([hx, hy]) => ((i + .5) * DX - hx) ** 2 + ((j + .5) * DX - hy) ** 2 < (r || 0.625e-3) ** 2) ? 1 : 0;
  return fluid;
}
function mlSweep(T, fluid, k, n, omega) {
  const { NX, NY, DX, TG, TCH, TCB, HCH, HCB } = ML; let change = 0;
  for (let s = 0; s < n; s++) {
    change = 0;
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const id = j * NX + i; if (fluid[id]) continue; let num = 0, den = 0;
      for (let d = 0; d < 4; d++) {
        const jj = j + (d === 0 ? -1 : d === 1 ? 1 : 0), ii = i + (d === 2 ? -1 : d === 3 ? 1 : 0);
        if (ii < 0 || ii >= NX) continue;
        if (jj < 0) { const hh = mlHg((i + .5) * DX); num += hh * DX * TG; den += hh * DX; }
        else if (jj >= NY) { num += HCB * DX * TCB; den += HCB * DX; }
        else if (fluid[jj * NX + ii]) { num += HCH * DX * TCH; den += HCH * DX; }
        else { num += k * T[jj * NX + ii]; den += k; }
      }
      const nw = T[id] + (omega || 1.85) * (num / den - T[id]); const c = Math.abs(nw - T[id]); if (c > change) change = c; T[id] = nw;
    }
    if (change < 1e-4) break;
  }
  return change;
}
function mlSolve(k, holes) { const f = mlSetup(holes), T = new Float64Array(ML.NX * ML.NY).fill(1300); mlSweep(T, f, k, 4000); return { T, f }; }
function mlReport(T, f, k) {
  const { NX, NY, DX, HCH, TCH } = ML; let mx = -1, imax = 0, mn = 1e9;
  for (let i = 0; i < NX; i++) { if (T[i] > mx) { mx = T[i]; imax = i; } if (T[i] < mn) mn = T[i]; }
  let grad = 0; for (let i = 0; i < NX; i++) if (!f[NX + i]) grad = Math.max(grad, Math.abs(T[i] - T[NX + i]) / DX); grad /= 1000;
  let qh = 0; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { if (f[j * NX + i]) continue; [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dj, di]) => { const jj = j + dj, ii = i + di; if (jj >= 0 && jj < NY && ii >= 0 && ii < NX && f[jj * NX + ii]) qh += HCH * DX * (T[j * NX + i] - TCH); }); }
  return { peak: mx, x: (imax + .5) * DX * 1000, min: mn, grad, q: qh / 1000 };
}
const ML_HOLES = [[2.5e-3, 1.25e-3], [7.5e-3, 1.25e-3], [12.5e-3, 1.25e-3], [17.5e-3, 1.25e-3]];
function MetalLab() {
  const box = h('div'); const st = { k: 22, holes: ML_HOLES.map(h => h.slice()), T: null, f: null, over1d: false, drag: -1, conv: false };
  const cv = h('canvas', { cls: 'wcv dark', role: 'img', 'aria-label': 'Temperature field in a cooled wall: hot gas on top, four cooling holes, isotherms every 25 kelvin' });
  const tl = Tiles(); tl.style.gridTemplateColumns = '1fr 1fr'; const mis = Missions([['The hot streak sits midway between two holes. Without adding coolant, get the peak below 1,350 K.', '48 K cooler for free. At these temperatures that is several times the creep life.'], ['Swap the nickel for a ceramic composite with less than half the conductivity (predict first, below).', 'The ceramic can stand it; the point is that its temperature field is spikier, and spiky means stress.'], ['Switch to perspex.', 'This is why a perspex model cannot give you metal temperatures: its Biot number is a hundred times too high. For that you build the model from something with the <em>right</em> conductivity, so that h·t/k matches the engine. That is a matched-Biot experiment.']]);
  let basePeak = null; const status = h('p', { cls: 'small', 'aria-live': 'polite' });
  const reset = () => { st.f = mlSetup(st.holes); st.T = new Float64Array(ML.NX * ML.NY).fill(1300); st.conv = false; loop(); };
  const draw = () => {
    const { c, w, h: H } = fitCanvas(cv, Math.round(clamp((cv.clientWidth || 320) * 0.3, 96, 220)) + 46);
    const { NX, NY } = ML, top = 40, cw = w / NX, chh = (H - top - 6) / NY;
    c.clearRect(0, 0, w, H);
    const img = c.createImageData(NX, NY);
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const id = j * NX + i, o = id * 4; if (st.f[id]) { img.data[o] = 63; img.data[o + 1] = 156; img.data[o + 2] = 255; img.data[o + 3] = 255; continue; } const rgb = incRGB(st.T[id]); img.data[o] = rgb[0]; img.data[o + 1] = rgb[1]; img.data[o + 2] = rgb[2]; img.data[o + 3] = 255; }
    const oc = D_.createElement('canvas'); oc.width = NX; oc.height = NY; oc.getContext('2d').putImageData(img, 0, 0);
    c.imageSmoothingEnabled = true; c.drawImage(oc, 0, top, w, NY * chh);
    /* isotherms every 25 K (marching squares on cell centres) */
    c.strokeStyle = '#0c0f14b3'; c.lineWidth = 1.2; c.beginPath();
    const X = i => (i + .5) * cw, Y = j => top + (j + .5) * chh;
    for (let j = 0; j < NY - 1; j++) for (let i = 0; i < NX - 1; i++) {
      const id = j * NX + i; if (st.f[id] || st.f[id + 1] || st.f[id + NX] || st.f[id + NX + 1]) continue;
      const v = [st.T[id], st.T[id + 1], st.T[id + NX + 1], st.T[id + NX]], P = [[X(i), Y(j)], [X(i + 1), Y(j)], [X(i + 1), Y(j + 1)], [X(i), Y(j + 1)]];
      const lo = Math.ceil(Math.min(...v) / 25) * 25, hi = Math.max(...v);
      for (let L = lo; L <= hi; L += 25) { const pts = []; for (let e = 0; e < 4; e++) { const a = v[e], b = v[(e + 1) % 4]; if ((a < L) !== (b < L)) { const f = (L - a) / (b - a); pts.push([lerp(P[e][0], P[(e + 1) % 4][0], f), lerp(P[e][1], P[(e + 1) % 4][1], f)]); } } for (let k = 0; k + 1 < pts.length; k += 2) { c.moveTo(pts[k][0], pts[k][1]); c.lineTo(pts[k + 1][0], pts[k + 1][1]); } }
    }
    c.stroke();
    st.holes.forEach(([x, y], k) => { const rr = 0.625e-3 / 0.02 * w * 1.35; c.fillStyle = '#3f9cff'; c.strokeStyle = k === st.drag ? '#ff4f00' : '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(x / 0.02 * w, top + y / 3e-3 * NY * chh, rr, 0, 7); c.fill(); c.stroke(); });
    /* hot-face line and the 1D estimate */
    const yT = T => top - 4 - clamp((T - 1150) / 650, 0, 1) * (top - 8);
    c.strokeStyle = '#ff4f00'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < NX; i++) { const y = yT(st.T[i]); i ? c.lineTo((i + .5) * cw, y) : c.moveTo((i + .5) * cw, y); } c.stroke();
    if (st.over1d) { c.strokeStyle = '#7fb2ff'; c.setLineDash([5, 4]); c.beginPath(); for (let i = 0; i < NX; i++) { const x = (i + .5) * ML.DX, R = 1 / mlHg(x) + 3e-3 / st.k + 1 / 1500, q = (1900 - 950) / R, Th = 1900 - q / mlHg(x); const y = yT(Th); i ? c.lineTo((i + .5) * cw, y) : c.moveTo((i + .5) * cw, y); } c.stroke(); c.setLineDash([]); }
    c.font = '500 14px "Inter Tight",sans-serif'; c.fillStyle = '#f4f1ea'; c.textAlign = 'left'; c.fillText('hot face', 6, 14); if (st.over1d) { c.fillStyle = '#7fb2ff'; c.textAlign = 'right'; c.fillText('1D estimate', w - 6, 14); }
    const r = mlReport(st.T, st.f, st.k);
    if (basePeak == null && st.conv && st.k === 22) basePeak = r.peak;
    const lf = basePeak ? PHYS.lmLife(r.peak, basePeak) / 10000 : 1;
    tl.set([[fmt(r.peak) + ' K', `peak, at x ≈ ${fmt(r.x, 1)} mm`, 'hl'], [fmt(r.grad) + ' K/mm', 'steepest gradient'], [fmt(r.q, 1) + ' kW/m', 'removed by the holes'], [lf > 10 ? '> × 10' : '× ' + fmt(lf, lf < 1 ? 2 : 1), 'creep life vs the start']]);
    if (st.conv) {
      if (st.k === 22 && r.peak < 1350) mis.tick(0, true);
      if (st.k === 9 && S.pred['h8-cer'] != null) mis.tick(1, true);
      if (st.k === 0.19) mis.tick(2, true);
    }
    status.textContent = st.conv ? 'Solved (largest change under 0.01 K).' : 'Solving…';
  };
  let raf = 0;
  const loop = () => { cancelAnimationFrame(raf); const step = () => { if (!cv.isConnected) return; const ch = mlSweep(st.T, st.f, st.k, 40); st.conv = ch < 0.01; draw(); if (!st.conv) raf = requestAnimationFrame(step); }; step(); };
  const pick = e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 0.02, y = (e.clientY - r.top - 40) / (r.height - 46) * 3e-3; return [x, y]; };
  cv.addEventListener('pointerdown', e => { const [x, y] = pick(e); let best = -1, bd = 2e-3; st.holes.forEach(([hx, hy], k) => { const d = Math.hypot(hx - x, hy - y); if (d < bd) { bd = d; best = k; } }); if (best >= 0) { st.drag = best; cv.setPointerCapture(e.pointerId); } });
  cv.addEventListener('pointermove', e => { if (st.drag < 0) return; const [x, y] = pick(e); st.holes[st.drag] = [clamp(x, 0.8e-3, 19.2e-3), clamp(y, 0.75e-3, 2.25e-3)]; st.f = mlSetup(st.holes); st.conv = false; loop(); });
  cv.addEventListener('pointerup', () => { st.drag = -1; draw(); });
  box.appendChild(cv); box.appendChild(status);
  box.appendChild(Seg([[22, 'Nickel alloy 22'], [9, 'Ceramic composite 9'], [380, 'Copper 380'], [0.19, 'Perspex 0.19']], 22, v => { st.k = v; st.conv = false; loop(); }, 'Material, W/mK'));
  const row = h('div', { cls: 'brow' });
  row.appendChild(Toggle('Overlay: what a 1D estimate says', false, v => { st.over1d = v; draw(); }));
  row.appendChild(h('button', { type: 'button', cls: 'btn o sm', text: 'Move the middle holes under the streak', onclick: () => { st.holes = [[2.5e-3, 1.25e-3], [8.25e-3, 1.25e-3], [11.75e-3, 1.25e-3], [17.5e-3, 1.25e-3]]; reset(); } }));
  row.appendChild(h('button', { type: 'button', cls: 'btn o sm', html: ico('reset') + 'Even spacing', onclick: () => { st.holes = ML_HOLES.map(h => h.slice()); reset(); } }));
  box.appendChild(row);
  box.appendChild(h('p', { cls: 'small', text: 'Drag the holes sideways or up and down. The field re-solves live. The 1D estimate cannot see the holes beside it. The metal can.' }));
  box.appendChild(tl);
  box.appendChild(h('p', { cls: 'eyebrow', style: 'margin-top:10px', text: 'Missions' })); box.appendChild(mis);
  box.appendChild(Predict({ id: 'h8-cer', q: 'Swap the nickel for a ceramic composite with less than half the conductivity. Peak temperature…', opts: ['falls', 'stays', 'rises'], correct: 2, reveal: () => '<b>Rises, to about 1,516 K</b>, with gradients of about 252 K/mm. Pick “Ceramic composite 9” above to see it.' }));
  setTimeout(reset, 0); on('resize', () => cv.isConnected && st.T && draw());
  box.selfTest = () => ({});
  return box;
}
/* ---------- h10 CavityLab ---------- */
const sciH = x => { if (!(x > 0)) return '0'; const e = Math.floor(Math.log10(x)), m = x / Math.pow(10, e); return fmt(m, 1) + ' × 10<sup>' + e + '</sup>'; };
function CavityLab() {
  const box = h('div'); const st = { rpm: 10000, dT: 50, p: 20, Ro: 0.5 };
  const cv = h('canvas', { cls: 'wcv dark', role: 'img', 'aria-label': 'Rotating cavity seen along the axis, in the rotating frame' });
  const bars = h('div', { cls: 'bars' }); const tl = Tiles(); const tag = h('p');
  const N = 260, tr = Array.from({ length: N }, (_, i) => { const r = 0.15 + 0.15 * ((i * 0.618) % 1), th = i * 2.399; return [r, th]; });
  let t0 = now(), last = now();
  const model = () => { const c = PHYS.cavity(Math.max(1, st.rpm), 0.3, st.dT, 0.15, 700, st.p * 1e5); const n = st.dT > 0 ? 1 + Math.round(clamp(Math.log10(c.Ra) - 9, 1, 3)) : 0; return Object.assign(c, { n, A: st.dT > 0 && st.rpm > 100 ? Math.sqrt(c.NuR) / 14 : 0 }); };
  let M = model();
  const draw = () => {
    if (!cv.isConnected) return;
    const sz = Math.min(cv.clientWidth || 320, 420);
    const { c, w, h: H } = fitCanvas(cv, Math.max(300, sz)); c.clearRect(0, 0, w, H);
    const cx = w / 2, cy = H / 2, Rb = Math.min(w, H) / 2 - 10, Ra = Rb / 2, t = (now() - t0) / 1000, dt = Math.min(0.05, (now() - last) / 1000); last = now();
    const phase = S.rm ? 0 : t * 0.4;
    /* temperature field */
    const step = 4; c.save(); c.beginPath(); c.arc(cx, cy, Rb, 0, Math.PI * 2); c.arc(cx, cy, Ra - 3, 0, Math.PI * 2, true); c.clip();
    for (let y = -Rb; y < Rb; y += step) for (let x = -Rb; x < Rb; x += step) {
      const rr = clamp(Math.hypot(x + step / 2, y + step / 2) / Rb * 0.3, 0.15, 0.3); if (Math.hypot(x + step / 2, y + step / 2) > Rb + step || Math.hypot(x + step / 2, y + step / 2) < Ra - 3 - step) continue; const th = Math.atan2(y, x);
      const s = (rr - 0.15) / 0.15; let f = Math.log(rr / 0.15) / Math.log(2);
      if (M.n) f = clamp(f + 0.35 * Math.sin(M.n * (th - phase)) * Math.sin(Math.PI * s), 0, 1);
      const T = st.dT >= 0 ? lerp(0, 1, f) : lerp(1, 0, f);
      c.fillStyle = `rgb(${lerp(63, 255, T) | 0},${lerp(156, 122, T) | 0},${lerp(255, 46, T) | 0})`; c.globalAlpha = .45; c.fillRect(cx + x, cy + y, step + 0.5, step + 0.5);
    }
    c.restore(); c.globalAlpha = 1;
    c.strokeStyle = '#8f969e'; c.lineWidth = 6; c.beginPath(); c.arc(cx, cy, Rb, 0, 7); c.stroke(); c.fillStyle = '#5f6b78'; c.beginPath(); c.arc(cx, cy, Ra - 3, 0, 7); c.fill();
    /* tracers advected by ψ = A sin(n(θ − Ω_d t)) sin(π(r − a)/(b − a)) */
    c.fillStyle = '#f4f1ea';
    tr.forEach(p => {
      if (M.n && !S.rm) {
        const [r, th] = p, s = Math.PI * (r - 0.15) / 0.15, k = M.A * 0.02;
        const ur = -(1 / r) * k * M.n * Math.cos(M.n * (th - phase)) * Math.sin(s);
        const ut = k * Math.sin(M.n * (th - phase)) * Math.cos(s) * Math.PI / 0.15;
        p[0] = clamp(r + ur * dt * 4, 0.152, 0.298); p[1] = th + (ut / r) * dt * 4;
      }
      c.beginPath(); c.arc(cx + Math.cos(p[1]) * p[0] / 0.3 * Rb, cy + Math.sin(p[1]) * p[0] / 0.3 * Rb, 2, 0, 7); c.fill();
    });
    c.font = '500 14px "Inter Tight",sans-serif'; c.fillStyle = '#f4f1eab8'; c.textAlign = 'center'; c.fillText('shaft', cx, cy + 5);
    c.textAlign = 'left'; c.fillText(st.dT >= 0 ? 'rim warmer' : 'rim cooler', 8, 18);
    setTimeout(() => requestAnimationFrame(draw), S.rm ? 600 : 33);
  };
  const upd = () => {
    M = model(); S.rig.cav = { rpm: st.rpm, dT: st.dT, n: M.n, A: M.A, p: st.p * 1e5 }; emit('rig'); paintReadouts();
    const mx = Math.max(M.NuA, M.NuR, 1);
    tl.set([[fmt(M.gs) + ' g', 'effective gravity at the rim'], [sciH(M.Gr), 'Grashof number'], [sciH(M.Ra), 'Rayleigh number'], [st.dT > 0 ? fmt(M.h) + ' W/m²K' : '≈ 0', 'shroud h (rotating)']]);
    bars.innerHTML = st.dT > 0 ? `<div class="bar"><div class="bl"><span>If it behaved like a pan on Earth with this g</span><span class="mono">Nu ${fmt(M.NuA)}</span></div><div class="bt"><i style="width:${M.NuA / mx * 100}%"></i></div></div><div class="bar c"><div class="bl"><span>Measured in rotating rigs</span><span class="mono">Nu ${fmt(M.NuR)}</span></div><div class="bt"><i style="width:${M.NuR / mx * 100}%"></i></div></div>` : '';
    tag.innerHTML = st.dT <= 0 ? '<span class="tag cold">Stratified: conduction only</span>' : `<span class="tag warn">Convecting: ${M.n} vortex pairs</span>`;

    box.onUpd && box.onUpd(st, M);
  };
  box.appendChild(Predict({ id: 'h10-warm', q: 'We warm the outer rim. Which way does the warm air go?', opts: ['Outward, it is being flung', 'Inward, towards the axle', 'It stays put'], correct: 1, reveal: () => 'Inward. The colder, denser air wins the race outward and squeezes the warm air towards the axle. In here, “down” is outward.' }));
  box.appendChild(cv); box.appendChild(tag); box.appendChild(tl); box.appendChild(bars);
  const g = h('div', { cls: 'ctlgrid' });
  g.appendChild(Slider({ label: 'Speed', min: 0, max: 15000, step: 100, value: 10000, fmt: v => fmt(v) + ' rpm', onInput: v => { st.rpm = v; upd(); } }));
  g.appendChild(Slider({ label: 'Rim minus bore temperature', min: -60, max: 100, step: 1, value: 50, fmt: v => (v > 0 ? '+' : '') + fmt(v) + ' K', ticks: [[0, '0']], onInput: v => { st.dT = v; upd(); } }));
  g.appendChild(Slider({ label: 'Pressure', min: 5, max: 40, step: 0.5, value: 20, fmt: v => fmt(v, 1) + ' bar', onInput: v => { st.p = v; upd(); } }));
  box.appendChild(g);
  box.appendChild(h('p', { cls: 'small', text: 'b = 0.30 m, a = 0.15 m, mean temperature 700 K. Nu “measured in rotating rigs” uses Nu = 0.246·Ra^0.228 (closed rotating annulus, after Bohn et al. 1995); treat the constants as indicative. Vortex-pair count and drift are a teaching choice.' }));
  /* Rossby inset */
  const ins = D_.createElementNS('http://www.w3.org/2000/svg', 'svg'); ins.setAttribute('viewBox', '0 0 300 120'); ins.style.cssText = 'width:100%;height:auto;display:block;background:#0c0f14;border-radius:10px;margin-top:10px'; ins.setAttribute('role', 'img');
  const rtag = h('p');
  const drawIns = () => { const d = Math.min(1, 0.15 + 0.17 * st.Ro); ins.innerHTML = `<rect x="20" y="10" width="14" height="100" fill="#8f969e"/><rect x="266" y="10" width="14" height="100" fill="#8f969e"/><rect x="20" y="104" width="260" height="10" fill="#5f6b78"/><rect x="20" y="6" width="260" height="6" fill="#8f969e"/><path d="M34 100 H266" stroke="#3f9cff" stroke-width="3" marker-end="url(#ar)"/><ellipse cx="150" cy="${100 - d * 44}" rx="${60 + d * 40}" ry="${d * 44}" fill="none" stroke="#7fb2ff" stroke-width="2" stroke-dasharray="5 4"/><text x="40" y="94" style="font:500 14px var(--f-ui);fill:#7fb2ff">axial throughflow →</text><text x="40" y="30" style="font:500 14px var(--f-ui);fill:#f4f1eab8">shroud</text>`; ins.setAttribute('aria-label', 'Section of the cavity: the throughflow vortex reaches ' + fmt(d * 100) + '% of the cavity height'); rtag.innerHTML = st.Ro < 1 ? '<span class="tag cold">Ro below about 1: buoyancy rules</span>' : st.Ro > 1.5 ? '<span class="tag warn">Ro well above 1: the throughflow stirs the cavity</span>' : '<span class="tag">In between: both matter</span>'; };
  box.appendChild(h('p', { cls: 'eyebrow', style: 'margin-top:14px', text: 'Inset: the bore throughflow' }));
  box.appendChild(ins); box.appendChild(Slider({ label: 'Throughflow Rossby number Ro = W/(Ω·a)', min: 0, max: 5, step: 0.05, value: 0.5, fmt: v => fmt(v, 2), onInput: v => { st.Ro = v; drawIns(); } })); box.appendChild(rtag);
  box.appendChild(h('p', { cls: 'teach', text: 'Penetration depth min(1, 0.15 + 0.17·Ro) is a teaching fit: right shape, not design data.' }));
  box.st = st;
  setTimeout(() => { upd(); draw(); drawIns(); }, 0);
  return box;
}
/* ---------- h9 Try: one scored flight ---------- */
const FLIGHT_MIN = [2, 20, 300, 20, 15];
function tmRes(i, valve, geared, elec) { const [n, mf, Q, Tf, Ta, gf] = PHASES[i]; return PHYS.flightPhase(mf, (Q + (geared ? 110 * gf : 0) + (elec || 0) * 0.05) * 1000, Tf, Ta, 1200 * valve / 100); }
function tmBad(r) { const out = []; if (r.Toil > 440) out.push('oil too hot'); if (r.Tfo > 420) out.push('fuel above 420 K'); if (r.Tfo < 275) out.push('fuel below 275 K'); if (r.Tret < 270) out.push('oil returning too cold'); return out; }
function FlightMission() {
  const box = h('div'); const st = { v: [0, 0, 0, 0, 0], geared: false, flying: -1 };
  const out = h('div', { 'aria-live': 'polite' }); const tl = Tiles();
  const best = () => { let d = 0; for (let i = 0; i < 5; i++) { let v = 0; while (v <= 100 && tmBad(tmRes(i, v, st.geared)).length) v++; if (v > 100) return null; d += v / 100 * FLIGHT_MIN[i]; } return d; };
  const drag = () => st.v.reduce((a, v, i) => a + v / 100 * FLIGHT_MIN[i], 0);
  const show = i => { const r = tmRes(i, st.v[i], st.geared), [n, mf] = PHASES[i]; S.tm = { ph: n, Toil: r.Toil, Tfo: r.Tfo, Tret: r.Tret, mf, valve: st.v[i], geared: st.geared, Tf: PHASES[i][3], bad: tmBad(r) }; emit('tm'); if (S.scene === 'D') paintReadouts(); };
  const sl = PHASES.map((p, i) => Slider({ label: p[0] + ' · ' + FLIGHT_MIN[i] + ' min', min: 0, max: 100, step: 1, value: 0, fmt: v => v + '% open', onInput: v => { st.v[i] = v; out.innerHTML = ''; show(i); } }));
  box.appendChild(h('p', { cls: 'p', html: 'Set the air–oil cooler valve for each phase, then fly. You score on three things: <b>fuel never above 420 K</b> (it cokes), <b>oil always in limits</b>, and <b>the least cooler drag</b> (valve-open minutes).' }));
  const g = h('div', { cls: 'ctlgrid' }); sl.forEach(s => g.appendChild(s)); box.appendChild(g);
  const row = h('div', { cls: 'brow' });
  const fly = h('button', { type: 'button', cls: 'btn p', html: 'Fly it' + ico('next') });
  row.appendChild(fly); row.appendChild(Toggle('Geared fan (harder)', false, v => { st.geared = v; out.innerHTML = ''; }));
  box.appendChild(row); box.appendChild(tl); box.appendChild(out);
  const score = () => {
    const res = PHASES.map((_, i) => tmRes(i, st.v[i], st.geared)), fuelOk = res.every(r => r.Tfo <= 420 && r.Tfo >= 275), oilOk = res.every(r => r.Toil <= 440 && r.Tret >= 270);
    const d = drag(), b = best(), eff = fuelOk && oilOk && b != null && d <= b * 1.15 + 0.5;
    const stars = (fuelOk ? 1 : 0) + (oilOk ? 1 : 0) + (eff ? 1 : 0);
    tl.set([[fmt(Math.max(...res.map(r => r.Tfo))) + ' K', 'hottest fuel, whole flight', fuelOk ? 'good' : 'bad'], [fmt(Math.max(...res.map(r => r.Toil))) + ' K', 'hottest oil', oilOk ? 'good' : 'bad'], [fmt(d, 1), 'cooler drag, valve-open minutes'], [b == null ? 'none' : fmt(b, 1), 'least drag that works']]);
    const worst = res.map((r, i) => [PHASES[i][0], tmBad(r)]).filter(x => x[1].length).map(x => x[0] + ': ' + x[1].join(', '));
    out.innerHTML = `<div class="tile hl" style="margin:8px 0"><div class="l">Your flight</div><div class="v">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div><div class="l">${stars === 3 ? 'In limits all flight, and almost no wasted drag. That is a thermal-management engineer’s day.' : worst.length ? 'Out of limits: ' + worst.join('; ') + '.' : 'In limits, but the cooler was open more than it needed to be. Close it where the fuel can take the heat.'}</div></div>`;
    if (stars === 3) store.set('jea-h-flight' + (st.geared ? 'g' : ''), '1');
  };
  fly.addEventListener('click', () => {
    if (st.flying >= 0) return; st.flying = 0; out.innerHTML = '<p class="small">Flying…</p>';
    const step = () => { show(st.flying); st.flying++; if (st.flying < 5) setTimeout(step, S.rm ? 0 : 900); else { st.flying = -1; score(); } };
    step();
  });
  setTimeout(() => show(0), 0);
  return box;
}
/* ---------- h10 Try: fit the rotating-cavity law to rig data ---------- */
function NuFit() {
  const box = h('div'); const ch = Chart(250); const st = { n: 0.40, C: 0.004 }; const tl = Tiles(); const res = h('p', { cls: 'small', 'aria-live': 'polite' });
  /* "rig data": the Bohn-type closed annulus law with a fixed scatter */
  const sc = [0.06, -0.08, 0.03, 0.09, -0.05, -0.02, 0.07, -0.09, 0.04, -0.03];
  const data = sc.map((e, i) => { const Ra = Math.pow(10, 9 + i * 0.42); return [Ra, 0.246 * Math.pow(Ra, 0.228) * (1 + e)]; });
  let done = false;
  const draw = () => {
    if (!ch.isConnected && !box.isConnected) return;
    const fit = []; for (let e = 9; e <= 13.01; e += 0.1) { const Ra = Math.pow(10, e); fit.push([Ra, st.C * Math.pow(Ra, st.n)]); }
    const earth = []; for (let e = 9; e <= 13.01; e += 0.1) { const Ra = Math.pow(10, e); earth.push([Ra, 0.14 * Math.pow(Ra, 1 / 3)]); }
    const err = Math.sqrt(data.reduce((a, [R, N]) => a + Math.pow(Math.log(st.C * Math.pow(R, st.n) / N), 2), 0) / data.length);
    const C = themeCol();
    ch.draw({ x: [1e9, 1e13], y: [10, 10000], xlog: 1, ylog: 1, xl: 'Rayleigh number (log scale)', yl: 'Nu', xt: [1e9, 1e10, 1e11, 1e12, 1e13], yt: [10, 100, 1000, 10000], xf: v => '10' + ['⁹', '¹⁰', '¹¹', '¹²', '¹³'][Math.round(Math.log10(v)) - 9], pl: 62,
      lines: [{ pts: earth, c: C.ink3, ghost: 1, dash: [5, 4], label: 'pan on Earth, Ra^1/3', lp: .55, align: 'left', dy: -10 }, { pts: fit, c: C.acc, label: 'your law', lp: .9, align: 'right', dy: 22 }],
      dots: data.map(([x, y]) => ({ x, y, r: 4, c: '#3f9cff' })) });
    tl.set([[fmt(st.n, 3), 'your exponent n'], [fmt(err * 100, 0) + '%', 'typical miss against the rig', err < 0.09 ? 'good' : '']]);
    if (!done && err < 0.09 && Math.abs(st.n - 0.228) < 0.03) { done = true; res.innerHTML = '<b>Fitted.</b> The rig says Nu grows as Ra to about 0.23, not 1/3. Four times the buoyancy buys only 4<sup>0.23</sup> ≈ 1.37 times the heat transfer: rotation resists its own convection.'; }
    else if (!done) res.textContent = err < 0.2 ? 'Close. Fine-tune both sliders.' : 'Move the line through the blue rig points.';
  };
  box.appendChild(h('p', { cls: 'p', html: 'Ten rig measurements from a closed rotating cavity (blue). The dashed line is what a pan of air on Earth would do. Find the law Nu = C · Ra<sup>n</sup> that fits the rig.' }));
  box.appendChild(ch); box.appendChild(tl);
  const g = h('div', { cls: 'ctlgrid' });
  g.appendChild(Slider({ label: 'Exponent n', min: 0.1, max: 0.45, step: 0.002, value: 0.40, fmt: v => fmt(v, 3), onInput: v => { st.n = v; draw(); } }));
  g.appendChild(Slider({ label: 'Constant C (log scale)', min: -2.5, max: 1, step: 0.01, value: Math.log10(0.004), fmt: v => fmt(Math.pow(10, v), 3), onInput: v => { st.C = Math.pow(10, v); draw(); } }));
  box.appendChild(g); box.appendChild(res);
  setTimeout(draw, 0); return box;
}
/* ================================================================
   polish: a thing to do in every hook, a toy in every engine beat,
   a figure to play with in every "Deeper" (acts II and III)
   ================================================================ */
const svgBox = (vb, label, bg) => { const s = D_.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', vb); s.setAttribute('role', 'img'); if (label) s.setAttribute('aria-label', label); s.style.cssText = 'width:100%;height:auto;display:block;border-radius:10px;background:' + (bg || '#0c0f14'); return s; };
const toyBox = (eb, q) => { const b = h('div', { cls: 'pred' }); b.appendChild(h('div', { cls: 'eyebrow', html: '<span class="bdot"></span>' + eb })); if (q) b.appendChild(h('p', { cls: 'q', html: q })); return b; };
const savePred = (id, v) => { S.pred[id] = v; store.set('jea-h-pred', JSON.stringify(S.pred)); };
/* hook layout: analogy, one short paragraph, the toy, the twists, then the rest folded */
function hookB(cd, an, p1, toy, rest, wows) {
  add(cd, `<p class="like"><span class="lk">Think of it like:</span>${an}</p>`);
  add(cd, h('div', { html: `<p class="p">${p1}</p>` }));
  add(cd, toy);
  add(cd, Aside(wows || []));
  if (rest && rest.length) { const f = h('details', { cls: 'more' }); f.appendChild(h('summary', { html: `Keep reading <span class="small">(${rest.length} more paragraph${rest.length > 1 ? 's' : ''})</span>` })); rest.forEach(t => f.appendChild(h('p', { cls: 'p', html: t }))); add(cd, f); }
}
/* the thermal-management stage shows one phase of the model */
function tmShow(i, valve, geared) { const r = tmRes(i, valve || 0, !!geared), [n, mf] = PHASES[i]; S.tm = { ph: n, Toil: r.Toil, Tfo: r.Tfo, Tret: r.Tret, mf, valve: valve || 0, geared: !!geared, Tf: PHASES[i][3], bad: tmBad(r) }; emit('tm'); if (S.scene === 'D') paintReadouts(); return r; }
on('tm-phase', i => safe('tm-phase', () => tmShow(i, 0, false)));
const tmNeed = (i, geared) => { let v = 0; while (v <= 100 && tmBad(tmRes(i, v, geared)).length) v++; return v > 100 ? null : v; };

/* ---------- h7 hook: the paper cup ---------- */
function CupToy() {
  const b = toyBox('Try it', 'A paper cup over a candle, and a liner wall over a flame. Fill the cup and switch on the air.');
  const svg = svgBox('0 0 400 170', ''); const tl = Tiles(); let on = false;
  const draw = () => {
    const r = PHYS.liner('tile', on ? 0.10 : 0), lc = incCSS(r.Tw);
    let s = `<defs><radialGradient id="cfl" cx=".5" cy=".7" r=".6"><stop offset="0" stop-color="#fff1d6"/><stop offset=".5" stop-color="#ffb14a"/><stop offset="1" stop-color="#ff7a2e" stop-opacity="0"/></radialGradient></defs>`;
    /* candle and cup */
    s += `<rect x="78" y="128" width="24" height="36" rx="3" fill="#e9e6df"/><ellipse cx="90" cy="112" rx="10" ry="18" fill="url(#cfl)"/>`;
    s += `<path d="M58 40 L122 40 L114 96 L66 96 Z" fill="${on ? '#e9e6df' : '#d9cbb0'}" stroke="#8f969e" stroke-width="2"/>`;
    if (on) s += `<path d="M61 58 L119 58 L114 94 L66 94 Z" fill="#3f9cff" opacity=".75"/><g fill="#cfe6ff">${[0, 1, 2].map(k => `<circle cx="${78 + k * 12}" cy="${88 - k * 6}" r="2.5"/>`).join('')}</g>`;
    else s += `<path d="M66 96 L114 96 L112 84 Q90 78 68 84 Z" fill="#3a2a20"/><path d="M80 80 q4 -10 0 -18 M96 80 q-4 -10 2 -20" stroke="#ffb14a" stroke-width="3" fill="none" opacity=".9"/>`;
    s += `<text x="90" y="24" text-anchor="middle" style="font:600 19px var(--f-ui);fill:#f4f1ea">${on ? 'paper 100 °C' : 'paper burning'}</text>`;
    /* liner strip */
    s += `<rect x="190" y="20" width="200" height="54" rx="6" fill="#ff7a2e" opacity=".25"/><text x="200" y="42" style="font:600 19px var(--f-ui);fill:#ffd2b8">flame 2,200 K</text>`;
    s += `<rect x="190" y="80" width="200" height="14" fill="${lc}"/>`;
    if (on) s += Array.from({ length: 9 }, (_, i) => `<line x1="${200 + i * 22}" y1="122" x2="${200 + i * 22}" y2="98" stroke="#7fb2ff" stroke-width="2.5"/>`).join('') + `<text x="200" y="146" style="font:600 19px var(--f-ui);fill:#7fb2ff">cooling air 900 K</text>`;
    s += `<text x="390" y="${on ? 166 : 120}" text-anchor="end" style="font:500 19px var(--f-mono);fill:#f4f1ea">wall ${TU(r.Tw)}</text>`;
    svg.innerHTML = s; svg.setAttribute('aria-label', on ? `Cup full of water: paper at 100 °C. Liner with 10% cooling air: wall ${fmt(r.Tw)} K.` : `Empty cup: paper burns. Liner with no cooling air: wall ${fmt(r.Tw)} K, past melting.`);
    tl.set([[on ? '100 °C' : '> 233 °C', on ? 'paper: the water holds it at boiling, far below the 233 °C where paper burns' : 'paper: nothing carries the heat away, so it chars and burns', on ? 'good' : 'bad'], [TU(r.Tw), on ? 'liner wall with 10% of the air: under the 1,150 K limit' : 'liner wall with no cooling air: past the 1,600 K melting point', on ? 'good' : 'bad']]);
    Object.assign(S.liner, { scheme: 'tile', f: on ? 0.10 : 0, P: 4000, L: 1 }); emit('liner'); paintReadouts();
  };
  b.appendChild(Seg([[false, 'Empty · no air'], [true, 'Filled · air on']], false, v => { on = v; draw(); }, 'Cup and liner'));
  b.appendChild(h('div', { style: 'height:8px' })); b.appendChild(svg); b.appendChild(tl);
  b.appendChild(h('p', { cls: 'small', text: 'The liner number is this chapter’s wall model (impingement–effusion tile at 40 bar); the stage shows the same wall.' }));
  setTimeout(draw, 0); return b;
}
/* ---------- h7 engine: four generations of liner ---------- */
function LinerEras() {
  const E = [['1960s', 'slots', 'Film slots', 'Rings of air laid along the wall. Simple, but the film decays and must be renewed every few centimetres.'], ['1980s', 'effusion', 'Effusion', 'Thousands of tiny angled holes laser-drilled through the sheet: the wall sweats air everywhere.'], ['2000s', 'tile', 'Impingement + effusion tiles', 'A double wall. Jets cool the back of a cast tile, then the same air sweats through its face. Made lean-burn possible.'], ['2020s', 'cmc', 'Ceramic composite', 'SiC/SiC holds about 1,500 K instead of 1,150 K, so it needs only a whisper of air.']];
  const b = toyBox('Seventy years of liners', 'How much of the combustor’s air does each generation spend keeping its wall alive at 40 bar?');
  const out = h('div', { 'aria-live': 'polite' });
  const show = i => {
    const [yr, sc, n, d] = E[i], cmc = sc === 'cmc', need = cmc ? PHYS.linerNeed('effusion', 1500) : PHYS.linerNeed(sc, 1150), lim = cmc ? 1500 : 1150;
    out.innerHTML = `<p class="p" style="margin:8px 0 4px"><b>${yr}: ${n}.</b> ${d}</p><div class="bars"><div class="bar c"><div class="bl"><span>Air spent on the wall</span><span class="mono">${fmt(need * 100, need < 0.1 ? 1 : 0)}%</span></div><div class="bt"><i style="width:${need * 100 / 0.4}%"></i></div></div><div class="bar"><div class="bl"><span>Wall held at</span><span class="mono">${TU(lim)}</span></div><div class="bt"><i style="width:${(lim - 900) / 7}%"></i></div></div></div>` + (cmc ? '<p class="small">The stage shows metal walls only; it keeps the tile.</p>' : '');
    if (!cmc) { Object.assign(S.liner, { scheme: sc, f: need + 0.0005, P: 4000, L: 1 }); emit('liner'); paintReadouts(); }
  };
  b.appendChild(Seg(E.map((e, i) => [i, e[0]]), 0, show, 'Liner generation')); b.appendChild(out);
  b.appendChild(h('p', { cls: 'small', text: 'Air needed to hold each wall at its limit, same flame and pressure, from this chapter’s teaching model. The ceramic case assumes effusion holes and a 1,500 K limit.' }));
  setTimeout(() => show(0), 0); return b;
}
/* ---------- h7 deeper: why rigs lie about radiation ---------- */
function EmisFig() {
  const b = toyBox('Figure to play with', 'Flame emissivity against pressure, clean and sooty. Drag the pressure.');
  const ch = Chart(210); const tl = Tiles(); let P = 40;
  const draw = () => {
    const C = themeCol(), cl = [], so = [];
    for (let p = 1; p <= 45; p += 0.5) { cl.push([p, PHYS.epsGas(p * 100, 1, 2200)]); so.push([p, PHYS.epsGas(p * 100, 3, 2200)]); }
    const e1 = PHYS.epsGas(P * 100, 1, 2200), e3 = PHYS.epsGas(P * 100, 3, 2200), w = PHYS.liner('tile', 0.10, { P: P * 100 });
    ch.draw({ x: [0, 45], y: [0, 1], xl: 'pressure, bar', yl: 'ε gas', xt: [0, 10, 20, 30, 40], yt: [0, 0.5, 1], yf: v => fmt(v, 1), vl: [{ x: P }], lines: [{ pts: cl, label: 'clean, L = 1', lp: .75, dy: 20 }, { pts: so, c: C.ink2, label: 'sooty, L = 3', lp: .5, dy: -10 }], dots: [{ x: P, y: e1, r: 5, c: C.acc }, { x: P, y: e3, r: 5, c: C.ink2 }] });
    tl.set([[fmt(e1, 3), 'ε gas, clean'], [fmt(e3, 3), 'ε gas, sooty'], [TU(w.Tw), 'tile wall, 10% air, clean', 'hl']]);
  };
  b.appendChild(ch);
  b.appendChild(Slider({ label: 'Pressure', min: 1, max: 45, step: 0.5, value: 40, fmt: v => fmt(v, 1) + ' bar', ticks: [[1, 'rig'], [40, 'engine']], onInput: v => { P = v; draw(); } }));
  b.appendChild(tl);
  b.appendChild(h('p', { cls: 'small', text: 'The curve is steep at low pressure and flattens as the flame turns optically thick: a 1 bar rig sees about 3% of the engine’s flame emissivity, and the wall reads about 60 K cooler than it will in service.' }));
  setTimeout(draw, 0); on('theme', () => ch.isConnected && draw()); return b;
}

/* ---------- h6 hook: guess the slice ---------- */
function AirGuess() {
  const b = toyBox('Guess first', 'How much of the air leaving the core compressor never goes near the flame?');
  const prev = S.pred['h6-guess']; let g = prev != null ? +prev : 5, shown = prev != null;
  const bar = h('div'); const out = h('div', { 'aria-live': 'polite' });
  const go = h('button', { type: 'button', cls: 'btn p sm', text: 'Check my guess' });
  const paint = () => {
    bar.innerHTML = `<div style="position:relative;height:44px;border-radius:10px;overflow:hidden;margin:6px 0;display:flex;font:600 14px/44px var(--f-ui)"><div style="flex:${100 - g};background:#ff7a2e40;padding:0 10px;white-space:nowrap;overflow:hidden;color:var(--s-ink)">to the flame ${100 - g}%</div><div style="flex:${Math.max(g, 0.01)};background:#3f9cff;color:#0c0f14;text-align:center;white-space:nowrap;overflow:hidden">${g >= 8 ? g + '%' : ''}</div>${shown ? '<i style="position:absolute;left:78%;top:0;bottom:0;border-left:3px dashed var(--s-ink)"></i>' : ''}</div>`;
    if (!shown) { out.innerHTML = ''; return; }
    const d = g - 22, msg = Math.abs(d) <= 5 ? 'You called it.' : d < 0 ? 'Most people guess a few percent. It is far more.' : 'Less than that, but still enormous.';
    out.innerHTML = `<div class="reveal"><p class="cel">${msg}</p><p class="p" style="margin:0">About <b>22%</b>: between a fifth and a quarter (dashed line). In a core flow of 57 kg/s that is about <b>12.5 kg/s</b>, as much air as a hundred family-car engines swallow flat out. All of it was squeezed by the compressor, and none of it is burned.</p></div>`;
  };
  b.appendChild(Slider({ label: 'Your guess', min: 0, max: 60, step: 1, value: g, fmt: v => v + '%', onInput: v => { g = v; paint(); } }));
  b.appendChild(bar); const r = h('div', { cls: 'brow' }); r.appendChild(go); b.appendChild(r); b.appendChild(out);
  go.addEventListener('click', () => { shown = true; go.textContent = 'Check again'; savePred('h6-guess', g); paint(); emit('seeit', { pose: 'rig-overview' }); });
  paint(); return b;
}
/* ---------- h6 deeper: who is in charge, the supply or the disc? ---------- */
function LambdaFig() {
  const b = toyBox('Figure to play with', 'The turbulent flow parameter λ<sub>T</sub> = C<sub>w</sub>·Re<sub>φ</sub><sup>−0.8</sup>. Supply air to the cavity of the disc in the maths step (Re<sub>φ</sub> = 4.6 × 10⁷).');
  const out = h('div', { 'aria-live': 'polite' }); let m = 1.5;
  const mu = 3.9e-5, bR = 0.3, Re = 15 * 1333 * bR * bR / mu, free = PHYS.discPump(15, 1333, bR, mu).mdot;
  const draw = () => {
    const Cw = m / (mu * bR), lam = Cw * Math.pow(Re, -0.8), f = m / free;
    out.innerHTML = `<div class="bars"><div class="bar c"><div class="bl"><span>Air you supply</span><span class="mono">${fmt(m, 1)} kg/s</span></div><div class="bt"><i style="width:${clamp(m / 7 * 100, 0, 100)}%"></i></div></div><div class="bar"><div class="bl"><span>What a free disc would pump</span><span class="mono">${fmt(free, 1)} kg/s</span></div><div class="bt"><i style="width:${free / 7 * 100}%"></i></div></div></div>` + tilesHTML([[fmt(lam, 3), 'λ<sub>T</sub>', 'hl'], [fmt(f, 2), 'supply ÷ free-disc pumping']]) + `<p class="p small" style="margin:0">${lam < 0.219 ? '<b>The disc is in charge.</b> λ<sub>T</sub> is below 0.219, the free-disc value: the air between rotor and stator forms a core rotating at roughly 0.4 of disc speed, with thin boundary layers on each face (Batchelor flow). Heat transfer follows the disc.' : '<b>The supply is in charge.</b> λ<sub>T</sub> is above 0.219: you are feeding more than the disc can pump, the rotating core is swept away, and the cavity flow (and its heat transfer) follow the jet you supply.'}</p>`;
  };
  b.appendChild(Slider({ label: 'Supplied cooling air', min: 0, max: 7, step: 0.1, value: m, fmt: v => fmt(v, 1) + ' kg/s', ticks: [[free, 'free disc']], onInput: v => { m = v; draw(); } }));
  b.appendChild(out); setTimeout(draw, 0); return b;
}

/* ---------- h9 engine: a hardware tour that drives the stage ---------- */
function TmTour() {
  const n3 = tmNeed(3);
  const s = (i, v) => () => tmShow(i, v);
  const r0 = tmRes(0, 0), r2 = tmRes(2, 0), r3 = tmRes(3, 0), r3v = tmRes(3, n3);
  return Tour([
    { t: `<b>The heaters: bearings, gearbox, pumps.</b> Oil is sprayed into every bearing chamber and scavenged back hot. At take-off this model makes 90 kW, and the oil leaves the engine at ${TU(r0.Toil)}.`, go: s(0, 0) },
    { t: `<b>The fuel–oil exchanger.</b> A shoebox of thin tubes on the fan case. Cold fuel on its way to the burners takes the oil’s heat. In cruise it warms the fuel from ${TU(265)} to ${TU(r2.Tfo)}: heat recycled into the cycle, and no ice in the fuel.`, go: s(2, 0) },
    { t: `<b>Top of descent, valve shut.</b> The fuel flow falls to a trickle. Same exchanger, but now the fuel would leave at ${TU(r3.Tfo)}: above the 420 K varnish limit. Watch the stage turn red.`, go: s(3, 0) },
    { t: `<b>The air–oil cooler and its valve.</b> A finned panel lining the bypass duct. The engine computer opens it only when the fuel cannot cope: here about ${n3}% open brings the fuel back to ${TU(r3v.Tfo)}. Opened all flight, it would cost drag every minute.`, go: s(3, n3) },
    { t: '<b>The rest of the plumbing.</b> The generators have their own oil circuit and cooler. Some aircraft send warm fuel back to the wing tanks to spread the heat around. Every choice is a trade between drag, weight and fuel temperature.', go: s(2, 0) }], 'Part');
}
/* ---------- h9 maths: buy more surface ---------- */
function NtuFig() {
  const b = toyBox('Try it', 'Buy exchanger surface (UA). How much more heat do you get?');
  const ch = Chart(200); const tl = Tiles(); let UA = 1500, ph = 2;
  const draw = () => {
    const C = themeCol(), mf = PHASES[ph][1], Cf = mf * 2000, Co = 1260, Cmin = Math.min(Cf, Co), Cr = Cmin / Math.max(Cf, Co), N = UA / Cmin, e = PHYS.hxEps(N, Cr), pts = [];
    for (let x = 0; x <= 10.001; x += 0.1) pts.push([x, PHYS.hxEps(x, Cr)]);
    ch.draw({ x: [0, 10], y: [0, 1], xl: 'NTU = UA / C_min', yl: 'ε', xt: [0, 2, 4, 6, 8, 10], yt: [0, 0.5, 1], yf: v => fmt(v, 1), lines: [{ pts, label: 'counterflow, C_r = ' + fmt(Cr, 2), lp: .75, dy: 22 }], dots: [{ x: Math.min(N, 10), y: e, r: 6, c: C.acc }] });
    tl.set([[fmt(N, 1), 'NTU'], [fmt(e, 2), 'effectiveness ε', 'hl'], [fmt(e * Cmin * 119 / 1000, 0) + ' kW', 'heat moved with oil 119 K above fuel']]);
  };
  b.appendChild(Seg([[2, 'Cruise fuel flow'], [3, 'Idle fuel flow']], 2, v => { ph = v; draw(); }, 'Fuel flow'));
  b.appendChild(ch);
  b.appendChild(Slider({ label: 'Exchanger size UA', min: 100, max: 6000, step: 50, value: UA, fmt: v => fmt(v) + ' W/K', ticks: [[1500, 'ours']], onInput: v => { UA = v; draw(); } }));
  b.appendChild(tl);
  b.appendChild(h('p', { cls: 'small', text: 'Past NTU ≈ 3 the curve flattens: doubling the surface buys a few percent. At idle, ε is already near 1 and the trickle of fuel is simply full. No exchanger, however big, fixes a weak stream.' }));
  setTimeout(draw, 0); on('theme', () => ch.isConnected && draw()); return b;
}
/* ---------- h9 deeper: what a kilogram of fuel can soak up ---------- */
function SinkFig() {
  const F = [['Jet fuel, to 420 K', 2.0 * 155, 43.2], ['Jet fuel, deoxygenated, to 530 K', 2.1 * 265, 43.2], ['Liquid hydrogen, 20 K to 300 K', 446 + 14.3 * 280, 120]];
  const b = toyBox('Figure to play with', 'How much heat can each fuel soak up before it is burned?');
  const out = h('div'); let per = 'kg';
  const draw = () => { const v = F.map(f => per === 'kg' ? f[1] : f[1] / f[2]), mx = Math.max(...v);
    out.innerHTML = '<div class="bars">' + F.map((f, i) => `<div class="bar ${i === 2 ? 'c' : ''}"><div class="bl"><span>${f[0]}</span><span class="mono">${per === 'kg' ? fmt(v[i]) + ' kJ/kg' : fmt(v[i], 1) + ' kJ per MJ'}</span></div><div class="bt"><i style="width:${v[i] / mx * 100}%"></i></div></div>`).join('') + '</div>'; };
  b.appendChild(Seg([['kg', 'Per kilogram'], ['MJ', 'Per unit of energy carried']], 'kg', v => { per = v; draw(); }, 'Compare'));
  b.appendChild(out);
  b.appendChild(h('p', { cls: 'small', text: 'Kerosene from 265 K, cp about 2 kJ/kgK; hydrogen: 446 kJ/kg to boil plus about 14 kJ/kgK as gas. Even per unit of energy delivered to the flame, hydrogen carries about five times the heat sink of kerosene. Rounded teaching values.' }));
  setTimeout(draw, 0); return b;
}

/* ---------- h11 hook: the fan race ---------- */
function PlateRace() {
  const b = h('div'); const TA = 21.5, T0 = 61.9, TS = 30;
  const fan = PHYS.plate(4, 0.003, true, T0, TA), still = PHYS.plate(0, 0.003, true, T0, TA);
  const tHold = tau => tau * Math.log((T0 - TA) / (TS - TA));
  const race = h('div', { hidden: true }); const svg = svgBox('0 0 400 168', '', 'var(--tile)'); let t = 0, timer = 0;
  const draw = () => {
    const C = themeCol(), T = tau => TA + (T0 - TA) * Math.exp(-t / tau), y = Tc => 134 - (Tc - 15) / 50 * 96;
    const col = (x, tau, lab) => { const Tc = T(tau), done = Tc <= TS; return `<rect x="${x}" y="34" width="22" height="104" rx="11" fill="none" stroke="${C.ink3}"/><rect x="${x + 4}" y="${y(Tc)}" width="14" height="${134 - y(Tc)}" rx="7" fill="${done ? '#3f9cff' : '#ff7a2e'}"/><text x="${x + 32}" y="${y(Tc) + 5}" style="font:500 19px var(--f-mono);fill:${C.ink}">${fmt(Tc, 1)} °C</text><text x="${x + 32}" y="162" style="font:600 19px var(--f-ui);fill:${C.ink2}">${lab}${done ? ' ✓' : ''}</text>`; };
    svg.innerHTML = `<line x1="20" x2="380" y1="${y(TS)}" y2="${y(TS)}" stroke="${C.ink3}" stroke-dasharray="4 4"/><text x="392" y="${y(TS) - 6}" text-anchor="end" style="font:500 19px var(--f-ui);fill:${C.ink2}">30 °C: safe</text>` + col(24, fan.tau, 'fan 4 m/s') + col(156, still.tau, 'still air') + `<text x="392" y="20" text-anchor="end" style="font:500 19px var(--f-mono);fill:${C.ink}">t = ${fmt(Math.floor(t / 60))} min ${fmt(t % 60)} s</text>`;
    svg.setAttribute('aria-label', `After ${fmt(t / 60, 1)} minutes: fan plate ${fmt(T(fan.tau), 1)} °C, still-air plate ${fmt(T(still.tau), 1)} °C`);
  };
  const play = h('button', { type: 'button', cls: 'btn p sm', html: ico('play') + 'Race them' });
  play.addEventListener('click', () => { clearInterval(timer); t = 0; if (S.rm) { t = 1020; draw(); return; } timer = setInterval(() => { if (!svg.isConnected) { clearInterval(timer); return; } t = Math.min(1020, t + 12); draw(); if (t >= 1020) clearInterval(timer); }, 40); });
  b.appendChild(Predict({ id: 'h11-race', q: 'Two identical aluminium plates at 62 °C. One sits in still air, one in front of a desk fan. How much faster does the fan cool it?', opts: ['Hardly faster', 'About 2 to 3 times faster', 'About 10 times faster'], correct: 1,
    reveal: () => `<b>${fmt(still.tau / fan.tau, 1)} times faster.</b> The fan plate is safe to hold after ${fmt(tHold(fan.tau) / 60, 1)} min, the still one after ${fmt(tHold(still.tau) / 60, 1)} min. That ratio <em>is</em> the ratio of the heat transfer coefficients: h = ${fmt(fan.h)} W/m²K with the fan, ${fmt(still.h)} without. A stopwatch and a thermometer just measured h.`,
    after: () => { race.hidden = false; draw(); } }));
  const r = h('div', { cls: 'brow' }); r.appendChild(play); race.appendChild(svg); race.appendChild(r); b.appendChild(race);
  on('theme', () => svg.isConnected && draw()); return b;
}
/* ---------- h11 engine: pick the method ---------- */
function MethodPick() {
  const Q = [['You have a perspex model of a ribbed internal passage and want a full map of h over every rib.', 0, 'Transient liquid crystals: one colour video gives the whole map, ribs and all.'], ['You want film effectiveness behind shaped holes, with no error from heat leaking through the model wall.', 2, 'Pressure-sensitive paint: it measures oxygen, not heat, so conduction cannot spoil it.'], ['You need the real metal temperature of a first-stage blade inside a running engine.', 5, 'Thermal paint, or thermocouples buried in the metal: the final truth, at a few points.'], ['You need h on a rotating turbine stage at true Mach and Reynolds numbers.', 3, 'Thin-film gauges in a blow-down tunnel: half a second of perfect conditions is enough.']];
  const b = toyBox('Your call', ''); let qi = 0; const q = h('p', { cls: 'q' }); const opts = h('div', { cls: 'opts', role: 'group' }); const why = h('p', { cls: 'small', 'aria-live': 'polite', style: 'min-height:40px;margin:8px 0 0' }); const nx = h('div', { cls: 'brow' });
  const paint = () => {
    const [txt, ok, ex] = Q[qi]; q.textContent = `${qi + 1} of ${Q.length}. ${txt}`; opts.innerHTML = ''; why.textContent = ''; nx.innerHTML = '';
    METHODS.forEach(([n], i) => { const bt = h('button', { type: 'button', cls: 'opt', html: `<span>${n}</span>` }); bt.addEventListener('click', () => {
      if (i === ok) { bt.classList.add('right'); $$('.opt', opts).forEach(x => x.disabled = true); why.innerHTML = '<b style="color:var(--s-ok)">Right.</b> ' + ex; if (qi + 1 < Q.length) nx.appendChild(h('button', { type: 'button', cls: 'btn p sm', html: 'Next case' + ico('next'), onclick: () => { qi++; paint(); } })); else why.innerHTML += ' <b>All four cases solved.</b>'; }
      else { bt.classList.add('wrong'); bt.disabled = true; why.textContent = 'It could, but not well. Read the “Good for” line above and try another.'; } }); opts.appendChild(bt); });
  };
  b.appendChild(q); b.appendChild(opts); b.appendChild(why); b.appendChild(nx); paint(); return b;
}
/* ---------- h11 deeper: where your error comes from ---------- */
function UncFig() {
  const b = toyBox('Figure to play with', 'h = ρ·c·t / τ. Set the uncertainty of each input; they add in quadrature.');
  const st = { tau: 3, t: 2, rc: 3 }; const out = h('div', { 'aria-live': 'polite' });
  const draw = () => { const tot = Math.sqrt(st.tau ** 2 + st.t ** 2 + st.rc ** 2), mx = Math.max(tot, 1);
    out.innerHTML = '<div class="bars">' + [['time constant τ', st.tau], ['plate thickness t', st.t], ['ρ·c of the alloy', st.rc]].map(([l, v]) => `<div class="bar"><div class="bl"><span>${l}</span><span class="mono">± ${fmt(v, 1)}% · share ${fmt(100 * v * v / (tot * tot))}%</span></div><div class="bt"><i style="width:${v / mx * 100}%"></i></div></div>`).join('') + `<div class="bar c"><div class="bl"><span><b>h, total</b></span><span class="mono">± ${fmt(tot, 1)}% (± ${fmt(tot / 100 * 30.8, 1)} W/m²K)</span></div><div class="bt"><i style="width:100%"></i></div></div></div><p class="small">The biggest term dominates: halving a small one barely helps. Spend your effort on the largest bar.</p>`; };
  const g = h('div', { cls: 'ctlgrid' });
  [['tau', 'δτ/τ (fit, probe lag)'], ['t', 'δt/t (calipers)'], ['rc', 'δ(ρc)/ρc (which alloy?)']].forEach(([k, l]) => g.appendChild(Slider({ label: l, min: 0, max: 15, step: 0.5, value: st[k], fmt: v => '± ' + fmt(v, 1) + '%', onInput: v => { st[k] = v; draw(); } })));
  b.appendChild(g); b.appendChild(out); setTimeout(draw, 0); return b;
}

/* ---------- h8 hook: copper or nickel ---------- */
function CopperToy() {
  const b = h('div'); const ch = Chart(190); const wrap = h('div', { hidden: true }); let res = null;
  const solve = () => { if (res) return res; const a = mlSolve(22, ML_HOLES), c = mlSolve(380, ML_HOLES); res = { ni: a.T, cu: c.T, rn: mlReport(a.T, a.f, 22), rc: mlReport(c.T, c.f, 380) }; return res; };
  const draw = () => { const r = solve(), C = themeCol(), line = T => Array.from({ length: ML.NX }, (_, i) => [(i + .5) * ML.DX * 1000, T[i]]);
    ch.draw({ x: [0, 20], y: [1150, 1450], xl: 'along the wall, mm', yl: 'hot face, K', xt: [0, 5, 10, 15, 20], yt: [1200, 1300, 1400], lines: [{ pts: line(r.ni), label: 'nickel alloy, k = 22', lp: .5, dy: -12 }, { pts: line(r.cu), c: '#c87533', label: 'copper, k = 380', lp: .2, dy: 22, align: 'left' }], hl: [{ y: 1300 }] }); };
  b.appendChild(Predict({ id: 'h8-cu', q: 'Same hot gas, same coolant, same four cooling holes. Make the wall from copper instead of nickel alloy. The hottest point on the wall…', opts: ['gets hotter', 'stays the same', 'gets cooler'], correct: 2,
    reveal: () => { const r = solve(); return `<b>Cooler by ${fmt(r.rn.peak - r.rc.peak)} K</b> (${TU(r.rn.peak)} → ${TU(r.rc.peak)}), with not one gram more coolant. Copper spreads the heat of the hot streak sideways to the holes, so the holes carry more of it. A solver that treated each point of the wall on its own would have missed this completely.`; },
    after: () => { wrap.hidden = false; requestAnimationFrame(draw); } }));
  wrap.appendChild(ch); wrap.appendChild(h('p', { cls: 'small', text: 'Hot-face temperature from the 2D solver in the Try-it step (dashed: the 1,300 K blade limit): 20 mm of wall, a hot streak at 10 mm, four holes. Copper melts far too low for a blade; the lesson is about spreading.' }));
  b.appendChild(wrap); on('theme', () => ch.isConnected && !wrap.hidden && draw()); on('resize', () => ch.isConnected && !wrap.hidden && draw()); return b;
}
/* ---------- h8 engine: why 15 K matters ---------- */
function LifeToy() {
  const b = toyBox('Try it', 'The blade was designed for 10,000 hours at 1,300 K. Your simulation is off by…');
  const out = h('div', { 'aria-live': 'polite' }); let d = 15;
  const draw = () => { const L = PHYS.lmLife(1300 + d), f = L / 10000;
    out.innerHTML = `<div class="bars"><div class="bar ${f < 1 ? '' : 'g'}"><div class="bl"><span>Creep life if the metal is really ${TU(1300 + d)}</span><span class="mono">${fmt(L, 0)} h</span></div><div class="bt"><i style="width:${clamp(f / 3 * 100, 1, 100)}%"></i></div></div></div>` + tilesHTML([['× ' + fmt(f, f < 1 ? 2 : 1), 'life against the design', f < 0.75 ? 'bad' : f > 1.3 ? 'good' : 'hl'], [fmt(L / 8, 0), 'eight-hour flights']]) + `<p class="small">${d > 0 ? 'Too optimistic: the blade comes out early, or fails before anyone looks.' : d < 0 ? 'Too pessimistic: blades are scrapped with life left in them, and the engine carries more cooling air than it needs.' : 'Exact. Nobody is ever exact.'}</p>`; };
  b.appendChild(Slider({ label: 'Simulation error', min: -30, max: 40, step: 1, value: d, fmt: v => (v > 0 ? '+' : '') + v + ' K', ticks: [[0, '0'], [15, '+15']], onInput: v => { d = v; draw(); } }));
  b.appendChild(out); b.appendChild(h('p', { cls: 'small', text: 'Larson–Miller with C = 20: T·(20 + log₁₀ t) held constant.' })); setTimeout(draw, 0); return b;
}
/* ---------- h8 deeper: the coupling stability map ---------- */
function StabFig() {
  const b = toyBox('Figure to play with', 'Each exchange multiplies the error by g = 1 − ω(1 + B). Above |g| = 1 the conversation explodes.');
  const ch = Chart(210); const tl = Tiles(); let w = 1;
  const Bb = 4500 * (1.2e-3 / 22 + 1 / 6840), Bc = 4500 * (1.5e-4 + 1.2e-3 / 22 + 1 / 6840);
  const draw = () => { const C = themeCol(), pts = []; for (let B = 0; B <= 3.001; B += 0.05) pts.push([B, Math.abs(1 - w * (1 + B))]);
    const g = B => 1 - w * (1 + B);
    ch.draw({ x: [0, 3], y: [0, 3], xl: 'numerical Biot number B', yl: '|g|', xt: [0, 1, 2, 3], yt: [0, 1, 2, 3], bands: [], hl: [{ y: 1, label: 'unstable above', c: C.bad }], lines: [{ pts, label: 'ω = ' + fmt(w, 2), lp: .85, dy: -10 }], dots: [{ x: Bb, y: Math.abs(g(Bb)), r: 6, c: C.cold }, { x: Bc, y: Math.abs(g(Bc)), r: 6, c: C.acc }] });
    const v = B => { const a = Math.abs(g(B)); return a < 1 ? (a < 0.05 ? 'one step' : 'converges') : 'diverges'; };
    tl.set([[fmt(g(Bb), 2), `bare blade, B = ${fmt(Bb, 2)}: ${v(Bb)}`, Math.abs(g(Bb)) < 1 ? 'good' : 'bad'], [fmt(g(Bc), 2), `coated blade, B = ${fmt(Bc, 2)}: ${v(Bc)}`, Math.abs(g(Bc)) < 1 ? 'good' : 'bad'], [fmt(1 / (1 + Bb), 2) + ' · ' + fmt(1 / (1 + Bc), 2), 'best ω, bare · coated: one step to the answer']]); };
  b.appendChild(ch);
  b.appendChild(Slider({ label: 'Relaxation ω', min: 0.1, max: 1, step: 0.01, value: w, fmt: v => fmt(v, 2), onInput: v => { w = v; draw(); } }));
  b.appendChild(tl);
  b.appendChild(h('p', { cls: 'small', text: 'Under-relaxing tames any B, but slowly, and the best ω depends on B, which changes across the blade. Robin (mixed) interface conditions remove the problem at its root.' }));
  setTimeout(draw, 0); on('theme', () => ch.isConnected && draw()); return b;
}

/* the cavity stage and readout follow one speed (same vortex-pair rule as the cavity lab) */
function cavSet(rpm) { const c = S.rig.cav || (S.rig.cav = { rpm: 10000, dT: 50, p: 20e5 }); const M = PHYS.cavity(Math.max(1, rpm), 0.3, c.dT == null ? 50 : c.dT, 0.15, 700, c.p || 20e5);
  Object.assign(c, { rpm, n: c.dT > 0 ? 1 + Math.round(clamp(Math.log10(M.Ra) - 9, 1, 3)) : 0, A: c.dT > 0 && rpm > 100 ? Math.sqrt(M.NuR) / 14 : 0 }); emit('rig'); paintReadouts(); }
/* ---------- h10 hook: how hard does "down" pull? ---------- */
function GToy() {
  const b = toyBox('Try it', 'Spin the cavity. How hard does “down” pull at the rim, 0.3 m from the axis?');
  const out = h('div', { 'aria-live': 'polite' }); let rpm = 300;
  const REF = [[9, 'a fighter pilot greys out'], [500, 'a washing machine on full spin'], [3000, 'a blood-sample centrifuge'], [33000, 'a compressor drum at 10,000 rpm']];
  const draw = () => {
    const g = Math.pow(rpm * 2 * Math.PI / 60, 2) * 0.3 / 9.81, x = v => clamp(Math.log10(Math.max(v, 1)) / 5 * 100, 0, 100);
    out.innerHTML = `<p style="margin:6px 0"><span class="mono" style="font-size:34px;line-height:40px">${fmt(g)} g</span></p><div style="position:relative;height:12px;border-radius:6px;background:var(--surface);box-shadow:inset 0 0 0 1px var(--s-line);margin:4px 0 6px"><i style="position:absolute;left:0;top:0;bottom:0;width:${x(g)}%;border-radius:6px;background:linear-gradient(90deg,#3f9cff,#ff7a2e)"></i></div><p class="small" style="margin:0">${REF.map(([v, l]) => `<span style="display:block;color:${g >= v ? 'var(--s-ink)' : 'var(--s-ink-3)'}">${g >= v ? '✓' : '·'} ${fmt(v)} g: ${l}</span>`).join('')}</p>`;
    cavSet(rpm);
  };
  b.appendChild(Slider({ label: 'Speed', min: 0, max: 15000, step: 100, value: rpm, fmt: v => fmt(v) + ' rpm', ticks: [[300, 'salad'], [10000, 'engine']], onInput: v => { rpm = v; draw(); } }));
  b.appendChild(out); setTimeout(draw, 0); return b;
}
/* ---------- h10 engine: the tip gap ---------- */
function GapToy() {
  const b = toyBox('Try it', 'The disc runs hotter (or cooler) than your prediction. What happens to the gap over the blade tips?');
  const svg = svgBox('0 0 400 120', ''); const out = h('div', { 'aria-live': 'polite' }); let d = 10; const G0 = 400;
  const draw = () => {
    const grow = 1.3e-5 * 0.3 * d * 1e6, gap = G0 - grow, px = clamp(gap / 8, -6, 80), rub = gap <= 0;
    svg.innerHTML = `<rect x="0" y="0" width="400" height="24" fill="#5f6b78"/><text x="10" y="17" style="font:600 19px var(--f-ui);fill:#f4f1ea">casing</text>` + [70, 170, 270].map(x => `<rect x="${x}" y="${24 + Math.max(px, 0)}" width="60" height="${96 - Math.max(px, 0)}" rx="4" fill="${rub ? '#e5281a' : '#c9ccd2'}"/>`).join('') + `<text x="340" y="${Math.min(110, 30 + Math.max(px, 0) / 2 + 8)}" style="font:500 19px var(--f-mono);fill:#f4f1ea">${rub ? 'RUB' : fmt(gap) + ' µm'}</text>`;
    svg.setAttribute('aria-label', rub ? 'The blades rub the casing' : `Tip gap ${fmt(gap)} micrometres`);
    out.innerHTML = tilesHTML([[(grow >= 0 ? '+' : '') + fmt(grow) + ' µm', 'disc growth, δ = α·r·ΔT'], [fmt(gap) + ' µm', 'tip gap (design 400 µm)', rub ? 'bad' : Math.abs(grow) > 40 ? 'hl' : 'good']]) + `<p class="small" style="margin:0">${rub ? 'The blades touch the casing: rub, wear, and a permanently bigger gap afterwards.' : d > 0 ? 'Hotter disc, smaller gap: good for efficiency until it rubs.' : d < 0 ? 'Cooler disc, bigger gap: air leaks over the tips, efficiency and surge margin fall.' : 'Exactly as designed.'}</p>`;
  };
  if (S.rig.cav && S.rig.cav.rpm !== 10000) setTimeout(() => cavSet(10000), 0);
  b.appendChild(svg);
  b.appendChild(Slider({ label: 'Disc temperature error', min: -60, max: 120, step: 1, value: d, fmt: v => (v > 0 ? '+' : '') + v + ' K', ticks: [[0, '0']], onInput: v => { d = v; draw(); } }));
  b.appendChild(out); setTimeout(draw, 0); return b;
}
/* ---------- h10 deeper: compressibility can make speed hurt ---------- */
function CompFig() {
  const b = toyBox('Figure to play with', 'Spin faster and the air is compressed outward and warms by Ω²(b² − a²)/2c<sub>p</sub>, eating the rim-to-bore difference that drives buoyancy.');
  const ch = Chart(210); const tl = Tiles(); let dT = 50;
  const ad = rpm => Math.pow(rpm * 2 * Math.PI / 60, 2) * (0.09 - 0.0225) / (2 * 1075);
  const draw = () => {
    const C = themeCol(), nom = [], eff = [];
    for (let r = 1000; r <= 15000; r += 250) { nom.push([r, PHYS.cavity(r, 0.3, dT, 0.15, 700, 20e5).NuR]); const e = dT - ad(r); eff.push([r, e > 0 ? PHYS.cavity(r, 0.3, e, 0.15, 700, 20e5).NuR : 0]); }
    const mx = Math.max(...nom.map(p => p[1])) * 1.1, pk = eff.reduce((a, p) => p[1] > a[1] ? p : a, [0, 0]);
    ch.draw({ x: [1000, 15000], y: [0, mx], pr: 34, xl: 'speed, rpm', yl: 'Nu', xt: [5000, 10000, 15000], yt: [0, 100, 200, 300].filter(v => v < mx), lines: [{ pts: nom, c: C.ink3, ghost: 1, dash: [5, 4], label: 'nominal ΔT', lp: .97, dy: -10 }, { pts: eff, label: 'after compression heating', lp: .3, dy: 22, align: 'left' }], vl: [{ x: pk[0] }] });
    tl.set([[fmt(ad(10000), 0) + ' K', 'compression warming at 10,000 rpm'], [fmt(pk[0]) + ' rpm', 'heat transfer peaks here (dashed line)', 'hl']]);
  };
  b.appendChild(ch);
  b.appendChild(Slider({ label: 'Rim minus bore, nominal', min: 20, max: 120, step: 1, value: dT, fmt: v => '+' + v + ' K', onInput: v => { dT = v; draw(); } }));
  b.appendChild(tl);
  b.appendChild(h('p', { cls: 'teach', text: 'Teaching estimate: effective ΔT = nominal ΔT minus the adiabatic rise from bore (0.15 m) to rim (0.30 m), cp 1,075 J/kgK, fed to the same Bohn correlation. Real analyses (Owen & Tang) are subtler; the turnover is real.' }));
  setTimeout(draw, 0); on('theme', () => ch.isConnected && draw()); return b;
}
