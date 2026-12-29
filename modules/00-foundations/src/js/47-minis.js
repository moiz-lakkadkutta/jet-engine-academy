/* ================================================================
   47 mini-interactives, the f9 notebook, the f10 drawing, the fog game,
   predict actions and Try-it helpers
   ================================================================ */
const svgEl = (tag, attrs) => { const e = D_.createElementNS('http://www.w3.org/2000/svg', tag); Object.entries(attrs || {}).forEach(([k, v]) => e.setAttribute(k, v)); return e; };
const miniHead = (host, t) => host.appendChild(el('p', 'eyebrow', esc(t)));

/* ---------- f1: wrap the radius ---------- */
MINI.wrap = host => {
  miniHead(host, 'Wrap the radius');
  host.appendChild(el('p', 'small', 'Why does v = ω r work? Because of a clever way to measure angles. Drag the orange radius onto the rim, like laying a piece of string round a plate.'));
  const W = 320, H = 220, cx = 120, cy = 112, R = 84;
  const s = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img' }); host.appendChild(s);
  s.innerHTML = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#f4f1ea80" stroke-width="1.5"/><circle cx="${cx}" cy="${cy}" r="3" fill="#f4f1ea"/>`;
  const arcs = svgEl('g'); s.appendChild(arcs);
  const strip = svgEl('path', { fill: 'none', stroke: '#ff7a3d', 'stroke-width': 6, 'stroke-linecap': 'round' }); s.appendChild(strip);
  const ang = svgEl('path', { fill: '#ff4f0033', stroke: '#f4f1eab8', 'stroke-width': 1.5 }); s.appendChild(ang);
  const lab = svgEl('text', { 'text-anchor': 'middle' }); s.appendChild(lab);
  const big = svgEl('text', { x: 268, y: cy - 4, 'text-anchor': 'middle', style: 'font:500 30px var(--f-mono)' }); s.appendChild(big);
  const bigU = svgEl('text', { x: 268, y: cy + 20, 'text-anchor': 'middle', fill: '#f4f1eab8' }); s.appendChild(bigU);
  const knob = svgEl('circle', { r: 11, fill: '#ff4f00', stroke: '#fff1d6', 'stroke-width': 2, tabindex: 0, role: 'slider', 'aria-label': 'Wrap the strip round the rim', style: 'cursor:grab' }); s.appendChild(knob);
  const out = el('p', 'small'); out.setAttribute('aria-live', 'polite'); host.appendChild(out);
  let b = 0, count = 0;
  const pt = (t) => { const sx = cx + t * R, sy = cy, wx = cx + R * Math.cos(-t), wy = cy + R * Math.sin(-t); return [lerp(sx, wx, b), lerp(sy, wy, b)]; };
  function draw() {
    let d = ''; for (let i = 0; i <= 40; i++) { const t = i / 40, [x, y] = pt(t); d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); } strip.setAttribute('d', d);
    const [kx, ky] = pt(1); knob.setAttribute('cx', kx); knob.setAttribute('cy', ky);
    const wrapped = b > .98;
    ang.setAttribute('d', wrapped ? `M${cx} ${cy} L${cx + R} ${cy} A${R} ${R} 0 0 0 ${(cx + R * Math.cos(-1)).toFixed(1)} ${(cy + R * Math.sin(-1)).toFixed(1)} Z` : '');
    const [mx, my] = pt(.5); lab.setAttribute('x', wrapped ? cx + R * .55 * Math.cos(-.5) : mx); lab.setAttribute('y', wrapped ? cy + R * .55 * Math.sin(-.5) + 5 : my - 14);
    lab.textContent = wrapped ? '1 rad' : b < .02 ? 'one radius' : 'bending…';
    if (count) { big.textContent = fmt(count, count % 1 ? 2 : 0); bigU.textContent = count % 1 ? '= 2π' : 'radii so far'; }
    else { big.textContent = wrapped ? '57.3°' : fmt(b * 57.3, 0) + '°'; bigU.textContent = wrapped ? '= 1 radian' : 'swept'; }
    knob.setAttribute('aria-valuetext', wrapped ? 'wrapped: one radian, 57.3 degrees' : Math.round(b * 100) + '% wrapped');
  }
  const set = v => { b = clamp(v, 0, 1); if (b < .98) { count = 0; arcs.innerHTML = ''; out.textContent = ''; } draw(); if (b > .98 && !count) out.textContent = 'An arc as long as the radius spans 57.3°. That angle is one radian.'; };
  let drag = false;
  knob.addEventListener('pointerdown', e => { drag = true; knob.setPointerCapture(e.pointerId); e.preventDefault(); });
  knob.addEventListener('pointermove', e => { if (!drag) return; const r = s.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height; const a = Math.atan2(-(y - cy), x - cx); set(a > 0 ? a : 0); });
  knob.addEventListener('pointerup', () => { drag = false; if (b > .8) set(1); });
  knob.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); set(b + .1); } if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); set(b - .1); } });
  const r = row(host);
  btn(r, 'Wrap it', null, () => { const t0 = now(); const f = () => { const k = clamp((now() - t0) / 700, 0, 1); set(easeIO(k)); if (k < 1 && !S.rm) requestAnimationFrame(f); else set(1); }; f(); });
  btn(r, 'How many fit round?', null, () => {
    set(1); arcs.innerHTML = ''; const n = 2 * PI;
    const p = a => `${(cx + (R + 8) * Math.cos(-a)).toFixed(1)} ${(cy + (R + 8) * Math.sin(-a)).toFixed(1)}`;
    const lay = i => { const a0 = i, a1 = Math.min(i + 1, n); arcs.appendChild(svgEl('path', { d: `M${p(a0)} A${R + 8} ${R + 8} 0 0 0 ${p(a1 - .03)}`, fill: 'none', stroke: i % 2 ? '#ff9a3c' : '#ff4f00', 'stroke-width': 5, 'stroke-linecap': 'round' })); count = i === 6 ? n : i + 1; draw(); };
    const fin = () => { out.innerHTML = 'Six whole radii and a bit: <b>6.28</b>, which is 2π. So a full turn is 2π radians, and in radians the distance along the rim is simply <b>angle × radius</b>. No fudge factors. That is why v = ω r.'; };
    if (S.rm) { for (let i = 0; i < 7; i++) lay(i); fin(); return; }
    let i = 0; const iv = setInterval(() => { if (!s.isConnected) { clearInterval(iv); return; } lay(i++); if (i >= 7) { clearInterval(iv); fin(); } }, 260);
  }, 'lnk');
  s.setAttribute('aria-label', 'A circle whose radius, drawn as an orange strip, can be bent round the rim: one radius of arc is one radian.');
  draw();
};

/* ---------- f1: unit chain ---------- */
MINI.chain = host => {
  miniHead(host, 'Unit chain');
  host.appendChild(el('p', 'small', 'Tap tiles to multiply them on. Matching units above and below cancel.'));
  const TL = { a: ['2π rad', '1 rev', { rad: 1, rev: -1 }, 2 * PI], b: ['1 min', '60 s', { min: 1, s: -1 }, 1 / 60], c: ['60 s', '1 min', { s: 1, min: -1 }, 60], d: ['360°', '1 rev', { deg: 1, rev: -1 }, 360] };
  const chain = el('div', 'chain'); host.appendChild(chain);
  const tiles = el('div', 'tiles'); host.appendChild(tiles);
  const out = el('p', ''); out.style.minHeight = '24px'; host.appendChild(out);
  let picked = [];
  const UN = { rev: 'rev', min: 'min', s: 's', rad: 'rad', deg: '°' };
  function frac(top, bot, units, tot) {
    const mark = (txt) => { const m = txt.match(/(rev|min|rad|s|°)$/); if (!m) return esc(txt); const u = m[1] === '°' ? 'deg' : m[1]; const cls = tot[u] === 0 ? 's' : (Object.keys(tot).some(k => tot[k] !== 0) && !(u === 'rad' || u === 's') ? 'strand' : ''); return esc(txt.slice(0, -m[1].length)) + (cls === 's' ? `<s>${esc(m[1])}</s>` : cls ? `<span class="strand">${esc(m[1])}</span>` : esc(m[1])); };
    return `<span class="fracu"><span>${mark(top)}</span><span>${mark(bot)}</span></span>`;
  }
  function draw() {
    const tot = { rev: 1, min: -1 }; let val = 2600; picked.forEach(k => { Object.entries(TL[k][2]).forEach(([u, e]) => { tot[u] = (tot[u] || 0) + e; }); val *= TL[k][3]; });
    chain.innerHTML = frac('2,600 rev', '1 min', null, tot) + picked.map(k => `<span>×</span><button type="button" class="tile" data-k="${k}" aria-label="Remove ${esc(TL[k][0])} per ${esc(TL[k][1])}">${frac(TL[k][0], TL[k][1], null, tot)}</button>`).join('');
    $$('button', chain).forEach(b => b.addEventListener('click', () => { picked = picked.filter(x => x !== b.dataset.k); draw(); }));
    tiles.innerHTML = ''; Object.keys(TL).forEach(k => { const b = el('button', 'tile', frac(TL[k][0], TL[k][1], null, {})); b.type = 'button'; b.disabled = picked.includes(k) || picked.length >= 2; b.setAttribute('aria-label', `Multiply by ${TL[k][0]} per ${TL[k][1]}`); b.addEventListener('click', () => { picked.push(k); draw(); }); tiles.appendChild(b); });
    const left = Object.entries(tot).filter(([, e]) => e !== 0);
    const str = left.map(([u, e]) => UN[u] + (Math.abs(e) > 1 ? '²' : '') + (e < 0 ? '⁻¹' : '')).join(' ');
    if (!picked.length) out.innerHTML = '';
    else if (left.length === 2 && tot.rad === 1 && tot.s === -1) out.innerHTML = `<b style="font:500 20px var(--f-mono)">= ${fmt(val, 1)} rad/s</b><br><span class="small">Treat units like numbers. Cancel them. If what is left isn't what you wanted, the sum is wrong, and you found out for free.</span>`;
    else if (tot.min === -2 || tot.s === 2) out.innerHTML = `<b>min²?</b> Something is upside down.`;
    else if (tot.deg) out.innerHTML = `Degrees survive: ${esc(str)}. Fine for an angle per second, but v = ωr only works in radians.`;
    else out.innerHTML = `Left over: ${esc(str || 'nothing')}. Keep going.`;
  }
  draw();
};

/* ---------- f2: zoom until it's straight ---------- */
MINI.zoom = host => {
  miniHead(host, "Zoom until it's straight");
  const ro = readouts(host, [['s', 'slope of the chord', 1]]);
  const pl = new Plot(host, { h: 180, xr: [0, 1], yr: [0, 1], xt: 'time (s)', yt: 'fuel used (kg)', pad: [26, 16, 42, 56], fx: v => fmt(v), fy: v => fmt(v) });
  let z = 1; const t0 = 720, f2 = SIM.f2;
  slider(ctl(host), { label: 'Zoom', min: 1, max: 200, log: true, value: 1, fmt: v => U_(fmt(v, v < 10 ? 1 : 0), '×'), onInput: v => { z = v; upd(); } });
  host.appendChild(el('p', 'small', 'Zoom far enough into any smooth curve and it looks straight. The slope of that straight bit is the derivative. That is all a limit is.'));
  function upd() {
    const keep = Object.assign({}, f2.params); f2.params = Object.assign({}, f2.params, { to: 2.5, climb0: 2, cruise: .7, cruiseH: 7 }); const x = f2.get(); f2.params = keep;
    const w = 600 / z, d = 400 / z, a = t0 - w, b = t0 + w;
    const ua = x.used(a), ub = x.used(b); pl.o.xr = [a, b]; pl.o.yr = [ua, ub + (ub - ua) * .05];
    pl.o.fx = v => fmt(v); pl.o.xticks = [a, t0, b]; pl.o.yticks = [ua, (ua + ub) / 2, ub]; pl.o.fy = v => fmt(v, z > 50 ? 1 : 0);
    const sl = (x.used(t0) - x.used(t0 - d)) / d;
    ro.set('s', U_(fmt(sl, z < 3 ? 2 : z < 50 ? 3 : 3), 'kg/s'));
    pl.draw((p, g, c) => { p.fn(t => x.used(t), a, b, c.cold, 2.5, null, 200); p.path([[t0 - d, x.used(t0 - d)], [t0, x.used(t0)]], c.acc, 2); p.dot(t0 - d, x.used(t0 - d), c.acc, 5); p.dot(t0, x.used(t0), c.acc, 5); p.label(`chord slope ${fmt(sl, 3)} kg/s`, p.x(t0) + 10, p.y(x.used(t0)) + 18, c.accT); p.setAlt(`Zoomed ${fmt(z, 0)} times into the climb: the chord's slope is ${fmt(sl, 3)} kilograms per second, settling at 1.450.`); });
  }
  upd();
};

/* ---------- f3: a matrix is a machine ---------- */
MINI.matrix = host => {
  miniHead(host, 'A matrix is a machine');
  const M = { a: 2, b: 1, c: 1, d: 2 };
  const mx = el('div', ''); host.appendChild(mx);
  const pl = new Plot(host, { h: 260, noAxes: true });
  const cw = el('div', ''); host.appendChild(cw);
  const PRE = { stretch: [2, 0, 0, .5], shear: [1, 1, 0, 1], rot: [Math.cos(PI / 6), -Math.sin(PI / 6), Math.sin(PI / 6), Math.cos(PI / 6)], two: [2, 1, 1, 2] };
  const pc = segChips(cw, [['stretch', 'Stretch'], ['shear', 'Shear'], ['rot', 'Rotate 30°'], ['two', 'Two coupled blades']], 'two', k => { const [a, b, c, d] = PRE[k]; Object.assign(M, { a, b, c, d }); upd(); });
  host.appendChild(el('p', 'small', 'A matrix eats an arrow and returns a new one. Most arrows get turned. A few special directions are only stretched: those are its eigenvectors, and the stretch is the eigenvalue.'));
  const sc = () => Math.min(pl.W, 260) / 7.5, ox = () => pl.W / 2, oy = () => 130;
  const X = (x, y) => [ox() + x * sc(), oy() - y * sc()];
  const hi = handle(pl, { label: 'Arrow î', pos: () => X(M.a, M.c), drag: (x, y) => { M.a = +((x - ox()) / sc()).toFixed(2); M.c = +((oy() - y) / sc()).toFixed(2); upd(); }, key: (dx, dy) => { M.a += dx * .1; M.c += dy * .1; upd(); } });
  const hj = handle(pl, { label: 'Arrow ĵ', pos: () => X(M.b, M.d), drag: (x, y) => { M.b = +((x - ox()) / sc()).toFixed(2); M.d = +((oy() - y) / sc()).toFixed(2); upd(); }, key: (dx, dy) => { M.b += dx * .1; M.d += dy * .1; upd(); } });
  function eig() { const tr = M.a + M.d, det = M.a * M.d - M.b * M.c, disc = tr * tr / 4 - det; if (disc < -1e-9) return []; const s = Math.sqrt(Math.max(0, disc)); return [tr / 2 + s, tr / 2 - s].map(l => { let v = Math.abs(M.b) > 1e-9 ? [M.b, l - M.a] : Math.abs(M.c) > 1e-9 ? [l - M.d, M.c] : (Math.abs(l - M.a) < 1e-9 ? [1, 0] : [0, 1]); const n = Math.hypot(v[0], v[1]); return [l, [v[0] / n, v[1] / n]]; }); }
  function upd() {
    mx.innerHTML = eqEl(`\\m{${fmt(M.a, 2)},${fmt(M.b, 2)};${fmt(M.c, 2)},${fmt(M.d, 2)}}`, true);
    pl.draw((p, g, c) => {
      const T = (x, y) => X(M.a * x + M.b * y, M.c * x + M.d * y);
      g.save(); g.strokeStyle = c.line; g.lineWidth = 1; for (let i = -3; i <= 3; i++) { [[[i, -3], [i, 3]], [[-3, i], [3, i]]].forEach(([q0, q1]) => { g.beginPath(); for (let k = 0; k <= 12; k++) { const t = k / 12, P2 = T(lerp(q0[0], q1[0], t), lerp(q0[1], q1[1], t)); k ? g.lineTo(P2[0], P2[1]) : g.moveTo(P2[0], P2[1]); } g.stroke(); }); } g.restore();
      g.save(); g.strokeStyle = c.ink2; g.lineWidth = 1.5; g.beginPath(); for (let k = 0; k <= 64; k++) { const a = 2 * PI * k / 64, P2 = T(Math.cos(a), Math.sin(a)); k ? g.lineTo(P2[0], P2[1]) : g.moveTo(P2[0], P2[1]); } g.stroke(); g.restore();
      eig().forEach(([l, v], i) => { const A = X(-v[0] * 4, -v[1] * 4), B = X(v[0] * 4, v[1] * 4); g.save(); g.strokeStyle = i ? c.cold : c.warm; g.globalAlpha = .8; g.lineWidth = 3; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke(); g.restore(); const L2 = X(v[0] * 2.6, v[1] * 2.6); p.label(`λ = ${fmt(l, 2)}`, L2[0] + 8, L2[1] - 10 + i * 22, i ? c.cold : c.warm); });
      const o = X(0, 0); [[M.a, M.c, 'î', c.acc], [M.b, M.d, 'ĵ', c.ink]].forEach(([x, y, n, col]) => { const e = X(x, y); g.save(); g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); g.moveTo(o[0], o[1]); g.lineTo(e[0], e[1]); g.stroke(); g.restore(); p.label(n, e[0] + 10, e[1] - 12, col); });
      p.setAlt(`Matrix ${fmt(M.a, 2)}, ${fmt(M.b, 2)}; ${fmt(M.c, 2)}, ${fmt(M.d, 2)}. ${eig().length ? 'Eigenvalues ' + eig().map(e => fmt(e[0], 2)).join(' and ') : 'No real eigenvectors: every arrow is turned.'}`);
    });
    hi.place(); hj.place();
  }
  upd();
};

/* ---------- f1-f5: "Your turn" challenges beside the instrument; each ticks the moment the learner gets there ---------- */
const QUESTS = {
  f1: [[`Slide the ring down to the hub, ${NUM.rHub3} m. Same spin rate, so the same speed?`, () => SIM.f1.params.r <= +NUM.rHub + .01, () => `No: ${fmt(SIM.f1.get().v, 1)} m/s, under a third of the tip. Like the outside horse on a merry-go-round, the tip covers more ground every turn.`],
    ["Find the radius where the blade breaks the sound barrier: Mach 1.00.", () => SIM.f1.params.eng === 'ours' && Math.abs(SIM.f1.get().mach - 1) < .012, () => `About ${fmt(SIM.f1.get().rSonic, 2)} m. Everything further out, the outer ${fmt((ENG.rTip - SIM.f1.get().rSonic) * 100)} cm of every blade, is supersonic while I sit on the runway.`],
    ["Pick the CFM56-7B: half my size, twice my rpm. Whose tip is faster?", () => SIM.f1.params.eng === 'cfm', () => `Theirs: 420 m/s against my ${NUM.vtip}. Rpm alone tells you almost nothing. Tip speed is what the metal feels.`]],
  f2: [["Press Play and watch the fuel-used line. Where is it steepest?", () => SIM.f2.params.t > 1500, () => "At take-off, where the flow is highest. The steepness of a running total is its rate: that is a derivative."],
    ["Drag the take-off handle up to 3.0 kg/s. How much more fuel for the whole flight?", () => SIM.f2.params.to >= 2.95, () => `Only ${fmt((SIM.f2.params.to - ENG.mf) * 120)} kg more, about ${fmt((SIM.f2.params.to - ENG.mf) * 120 / SIM.f2.get().total * 100, 1)}%. A tall, thin spike holds almost nothing.`],
    [`Now drag the cruise line down to ${fmt(CR_TRIM, 2)} kg/s, a tiny trim.`, () => SIM.f2.params.cruise <= CR_TRIM + .01, () => { const save = (ENG.mfCr - SIM.f2.params.cruise) * SIM.f2.params.cruiseH * 3600; return `That saves ${fmt(save)} kg, about ${fmt(save / ((3 - ENG.mf) * 120))} times what the bigger take-off cost. Long and low beats tall and short.`; }]],
  f5: [["Pull the thrust right back to 0. Add the two mount loads together.", () => SIM.f5.params.T <= .5, () => `${NUM.A01} + ${NUM.B01} = ${NUM.W1} kN: exactly my weight. Hold that thought.`],
    [`Now push it to full thrust, ${NUM.Fkn} kN. Which arrow turns round?`, () => SIM.f5.params.T >= FKN - 1, () => `The front mount: it now pulls me down with ${NUM.Aabs} kN, nearly twice my weight, like a wheelie on a motorbike. And still A + B = ${NUM.W1}.`],
    [`Find the thrust where the front mount pulls down with my whole weight, ${NUM.W1} kN.`, () => Math.abs(SIM.f5.get().A + WKN) < 1, () => `${fmt(SIM.f5.params.T)} kN, only ${fmt(SIM.f5.params.T / FKN * 100)}% of full thrust. Thrust doesn't change how much weight the pylon holds, only how it is shared.`]],
  f3: [[`Slide the ring down to the hub, ${NUM.rHub3} m. Does the wind come from further round, or more head-on?`, () => SIM.f3.params.r <= +NUM.rHub + .01, () => `More head-on: ${fmt(SIM.f3.get().beta, 1)}° against ${NUM.beta1}° at the tip. Same air, different blade speed, different wind.`],
    ["Find the radius where the blade's own wind turns supersonic: relative Mach 1.00.", () => Math.abs(SIM.f3.get().mach - 1) < .01, () => `About ${fmt(SIM.f3.params.r, 2)} m. Outboard of that, my blade slices supersonic air while the aircraft is parked.`],
    ["Open All controls and push Air speed in to 220 m/s. Does β grow or shrink?", () => SIM.f3.params.c >= 219, () => `It shrinks, to ${fmt(SIM.f3.get().beta, 1)}°: more axial flow swings the wind back towards the axis. A blade is twisted for one flow; away from it, the air meets it at the wrong angle.`]],
  f4: [["Press Play and watch the orange thrust curve against fan speed.", () => SIM.f4.params.t > 2.5 && SIM.f4.params.lever === 1, () => "Thrust trails behind and then arrives in a rush: it goes roughly with fan speed to the power 2.4."],
    ["Mid-way through a spool-up, tap Idle. Does the fan stop at once?", () => SIM.f4.params.lever === 0 && SIM.f4.params.N0 > 30, () => "No: it coasts down along the same lazy curve. Inertia works both ways, which is why you can't brake a fan any faster than you can spin it up."],
    ["Make me lazy: set τ to 3.00 s. How long to 95% thrust now?", () => Math.abs(SIM.f4.params.tau - 3) < .03, () => `${fmt(SIM.f4.get().t95, 2)} s, more than double the 5-second limit. τ is the clock for everything: triple it, and every time triples.`]]
};
const QDONE = {};
const questDocked = () => !isDeskBeat() && (LAY.cls === 'wide' || (LAY.cls === 'pane' && LAY.W >= 760));
function questCard(host, id) {
  const Q = QUESTS[id]; if (!Q) return; const done = QDONE[id] || (QDONE[id] = {});
  const w = el('div', 'qst'); w.appendChild(el('p', 'lt', `${ico('target')}<span>Your turn</span>`)); const ul = el('ol', ''); w.appendChild(ul); host.appendChild(w);
  const items = Q.map(([q]) => { const li = el('li', '', `<i aria-hidden="true"></i><span><b>${esc(q)}</b><em aria-live="polite"></em></span>`); ul.appendChild(li); return li; });
  let seen = 0; const chk = () => { if (!w.isConnected) { if (seen++ > 20) clearInterval(iv); return; } seen = 1; Q.forEach(([, ok, got], k) => { if (!done[k] && safe('quest', ok)) { done[k] = got(); items[k].classList.add('ok'); } items[k].classList.toggle('ok', !!done[k]); $('em', items[k]).textContent = done[k] || ''; }); const nx = Q.findIndex((_, k) => !done[k]); items.forEach((li, k) => li.classList.toggle('nx', k === nx)); };
  const iv = setInterval(chk, 180); chk();
}
MINI.quest = (host, ctx) => { if (questDocked()) { host.className = 'card qhost'; questCard(host, ctx.id); } else host.className = 'qhost qoff'; };

/* ---------- f9: the notebook ---------- */
let PYO = 'idle', pyInst = null;
const NBSYNC = (i, p) => { if (i === 0) SIM.f9.set({ rpm: p.rpm, rTip: p.rTip }); if (i === 1) SIM.f9.set({ h: p.h }); if (i === 3) SIM.f9.set({ choice: p.choice }); poke(); };
function nbCell(host, i) {
  const wrap = el('div', 'nbc'); wrap.appendChild(el('p', 'small', `<span style="font:500 14px var(--f-mono)">In [${i + 1}]</span> · ${esc(NB[i].title)}`)); host.appendChild(wrap);
  const cb = codeBlock(wrap, NB[i], { cellNo: i + 1, params: i === 3 ? { choice: SIM.f9.params.choice } : null, onRun: p => { NBSYNC(i, p); if (i === 3) { const o = $('.out', wrap); if (o) o.textContent = p.choice >= 0 ? NB[3].fb[p.choice] : 'Choose a line for the blank.'; } } });
  wrap._cb = cb; return wrap;
}
MINI.notebook = host => {
  host.classList.remove('card'); host.classList.add('nb');
  const top = el('div', 'btnrow'); host.appendChild(top);
  const st = el('p', 'small'); st.setAttribute('aria-live', 'polite');
  btn(top, 'Run real Python (downloads about 10 MB)', 'play', () => loadPy(st, host), 'btn-o');
  top.appendChild(st);
  host.appendChild(el('p', 'small', 'Drag any dotted number sideways (or tap it) and the cell re-runs.'));
  for (let i = 0; i < NB.length; i++) nbCell(host, i);
};
const PY_MPL = `import sys, types, js
m = types.ModuleType("matplotlib"); p = types.ModuleType("matplotlib.pyplot")
_calls = []
def _rec(name):
    def f(*a, **k):
        try:
            _calls.append((name, [list(map(float, x)) if hasattr(x, "__len__") and not isinstance(x, str) else x for x in a]))
        except Exception:
            pass
    return f
for _n in ["plot", "scatter", "semilogy", "loglog", "xlabel", "ylabel", "title", "legend", "grid", "axhline", "axvline", "figure"]:
    setattr(p, _n, _rec(_n))
def show(*a, **k):
    js.__jetPlot(repr(_calls)); _calls.clear()
p.show = show
m.pyplot = p; sys.modules["matplotlib"] = m; sys.modules["matplotlib.pyplot"] = p`;
function loadPy(st, host) {
  if (PYO === 'loading' || PYO === 'ready') return;
  PYO = 'loading'; st.textContent = 'Fetching Python…';
  const fail = () => { PYO = 'failed'; st.textContent = "Real Python couldn't load here. The cells still run in preview, and every one works as it is in Jupyter or Colab: use Copy."; };
  const to = setTimeout(() => { if (PYO === 'loading') fail(); }, 30000);
  const s = D_.createElement('script'); s.src = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js';
  s.onerror = () => { clearTimeout(to); fail(); };
  s.onload = async () => {
    try { st.textContent = 'Starting…'; pyInst = await W_.loadPyodide(); await pyInst.loadPackage('numpy'); W_.__jetPlot = () => {}; pyInst.runPython(PY_MPL); clearTimeout(to); if (PYO !== 'loading') return; PYO = 'ready'; st.textContent = 'Ready. Edit anything. A never-ending loop will freeze this page. Reload to recover.'; makeEditable(host); }
    catch (e) { clearTimeout(to); fail(); }
  };
  D_.head.appendChild(s);
}
function makeEditable(host) {
  $$('.nbc', host).forEach((w, i) => {
    const cb = w._cb, pre = $('pre', cb.el), out = $('.out', cb.el) || cb.el.appendChild(el('div', 'out'));
    const ta = el('textarea', 'pyed'); ta.value = pre.textContent.replace(/^\d+/gm, m => m); ta.value = NB[i].code.replace(/‹(\w+)›/g, (_, k) => k === '?' ? '' : String(cb.p[k])).replace('‹?›', NB[i].choices ? NB[i].choices[Math.max(0, cb.p.choice)] : ''); ta.rows = Math.min(16, ta.value.split('\n').length + 1); ta.spellcheck = false; ta.setAttribute('aria-label', 'Python cell ' + (i + 1));
    pre.replaceWith(ta);
    const run = () => { let buf = ''; pyInst.setStdout({ batched: s => { buf += s + '\n'; } }); W_.__jetPlot = () => {}; try { pyInst.runPython(ta.value); out.textContent = buf || '(no output)'; } catch (e) { const L2 = String(e.message || e).trim().split('\n'); out.textContent = L2[L2.length - 1]; } };
    ta.addEventListener('keydown', e => { if (e.key === 'Tab') { e.preventDefault(); const a = ta.selectionStart; ta.value = ta.value.slice(0, a) + '    ' + ta.value.slice(ta.selectionEnd); ta.selectionStart = ta.selectionEnd = a + 4; } if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); } if (e.key === 'Escape') ta.blur(); });
    const rb = $$('.ch .btn-o', cb.el).find(b => /Run/.test(b.textContent)); if (rb) { const nb = rb.cloneNode(true); rb.replaceWith(nb); nb.addEventListener('click', run); }
  });
}

/* ---------- f10: the drawing sheet ---------- */
MINI.drawing = host => {
  miniHead(host, 'The drawing');
  host.appendChild(el('p', 'small', 'A real drawing of the blade and its disc sector. Tap any dimension to see what it means.'));
  let angle = 'third', open = false, tab = 'all';
  const r0 = row(host); const sb = btn(r0, 'Show the drawing', 'chevD', () => { open = !open; sb.lastChild.textContent = open ? 'Hide the drawing' : 'Show the drawing'; wrap.hidden = !open; if (open) draw(); });
  const wrap = el('div', 'dwgwrap'); wrap.hidden = true; host.appendChild(wrap);
  const ctrls = el('div', 'btnrow'); wrap.appendChild(ctrls);
  segChips(ctrls, [['third', 'Third angle'], ['first', 'First angle']], angle, k => { angle = k; draw(); note.hidden = false; });
  const tabs = LAY.cls === 'phone' ? segChips(ctrls, [['front', 'Front'], ['top', 'Top'], ['side', 'Side'], ['sec', 'Section']], 'front', k => { tab = k; draw(); }) : null;
  if (tabs) tab = 'front';
  const note = el('p', 'small', 'Europe traditionally drew it one way, North America the other. The little cone symbol in the title block says which. Misread it and you make a mirror-image part.'); note.hidden = true; wrap.appendChild(note);
  const sheet = el('div', 'dwg'); wrap.appendChild(sheet);
  const info = el('p', 'small'); info.setAttribute('aria-live', 'polite'); info.style.marginTop = '8px'; wrap.appendChild(info);
  const DIMS = {
    tipR: ['R252.0 ±0.05', 'Tip radius: from the engine axis to the blade tip. Ground after assembly so all 36 tips agree.'],
    hubR: ['R176.4', 'Hub radius: where the blade meets the platform.'],
    span: ['75.6', 'Span: tip radius minus hub radius.'],
    chord: ['56.0', 'Chord: straight line from leading to trailing edge, the same at every radius on this blade.'],
    tmid: ['4.2', 'Maximum thickness at mid-span: 7.5% of the chord. Read it off section A-A.'],
    ttip: ['2.8', 'Thickness at the tip: 5% of the chord.'],
    thub: ['5.6', 'Thickness at the hub: 10% of the chord. Thick where the load is highest.'],
    stag: ['48°', 'Stagger at mid-span: the angle between the chord and the axis, set by the velocity triangle (tool 4).'],
    rim: ['50.0', 'Disc rim width along the axis.'],
    dvw: ['20.0', 'Dovetail width at the top of the slot.'],
    dvd: ['12.0', 'Dovetail depth.'],
    gap: ['1.25 COLD', 'Cold tip clearance to the casing. Bigger than the 0.5 mm wanted at take-off (Hot and cold, above).']
  };
  function dim(g, k, x1, y1, x2, y2, tx2, ty2, anchor = 'middle', ext) {
    const d = svgEl('g', { class: 'dim', stroke: 'none', tabindex: 0, role: 'button', 'data-k': k, 'aria-label': DIMS[k][0] + ': ' + DIMS[k][1] });
    if (ext) ext.forEach(([a, b, c2, e]) => d.appendChild(svgEl('line', { x1: a, y1: b, x2: c2, y2: e, stroke: '#16181d', 'stroke-width': .8 })));
    d.appendChild(svgEl('line', { x1, y1, x2, y2, stroke: '#16181d', 'stroke-width': 1, 'marker-start': 'url(#ar)', 'marker-end': 'url(#ar)' }));
    const t = svgEl('text', { x: tx2, y: ty2, 'text-anchor': anchor }); t.textContent = DIMS[k][0]; d.appendChild(t);
    const hit = svgEl('rect', { x: Math.min(x1, x2, tx2) - 14, y: Math.min(y1, y2, ty2) - 20, width: Math.abs(Math.max(x1, x2, tx2 + 40) - Math.min(x1, x2, tx2)) + 28, height: Math.abs(Math.max(y1, y2, ty2) - Math.min(y1, y2, ty2)) + 30, fill: 'transparent' }); d.appendChild(hit);
    const pick = () => { $$('.dim', sheet).forEach(x => x.classList.toggle('on', x === d)); info.innerHTML = `<b>${esc(DIMS[k][0])}</b> ${esc(DIMS[k][1])}`; safe('hl', () => STAGE.highlight('dim:' + k)); };
    d.addEventListener('click', pick); d.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
    g.appendChild(d);
  }
  const foil = (cx, cy, sc, tc, rot) => { const { up, lo } = secPts(tc); const pts = up.concat(lo.slice().reverse()).map(([s, y]) => { const X = (s - .5) * 56 * sc, Y = -y * 56 * sc; return [cx + X * Math.cos(rot) - Y * Math.sin(rot), cy + X * Math.sin(rot) + Y * Math.cos(rot)]; }); return 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z'; };
  function draw() {
    const s = 2, third = angle === 'third'; /* 2 svg units per mm: 1:1 on A3 */
    const svg = svgEl('svg', { viewBox: '0 0 840 594', role: 'img', 'aria-label': `Engineering drawing of the compressor blade and disc sector, ${angle} angle projection.` });
    svg.innerHTML = `<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 1.5L10 5L0 8.5z" fill="#16181d"/></marker><pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="#16181d" stroke-width="1"/></pattern></defs><rect x="8" y="8" width="824" height="578" fill="none" stroke="#16181d" stroke-width="2"/>`;
    const g = svgEl('g', { fill: 'none', stroke: '#16181d', 'stroke-width': 1.6 }); svg.appendChild(g);
    const ink = (tag, a2) => { const e = svgEl(tag, Object.assign({ fill: 'none', stroke: '#16181d', 'stroke-width': 1.6 }, a2)); g.appendChild(e); return e; };
    const txt = (x, y, t, a2 = 'start', sz) => { const e = svgEl('text', { x, y, 'text-anchor': a2 }); if (sz) e.setAttribute('style', `font-size:${sz}px`); e.textContent = t; svg.appendChild(e); return e; };
    const fx = third ? 250 : 360, fy = 440, Ry = r => fy - (r - 120) * s * .9;
    const sx0 = third ? 470 : 40, tyy = third ? 110 : 530, ax = 720, ay = 170;
    /* FRONT view (looking along the axis) */
    ink('path', { d: `M${fx - 70} ${Ry(130)}L${fx - 70} ${Ry(176.4)}L${fx + 70} ${Ry(176.4)}L${fx + 70} ${Ry(130)}` });
    ink('path', { d: `M${fx - 10 * s} ${Ry(176.4)}L${fx - 6 * s} ${Ry(164.4)}L${fx + 6 * s} ${Ry(164.4)}L${fx + 10 * s} ${Ry(176.4)}`, 'stroke-dasharray': '6 4' });
    ink('path', { d: `M${fx - 9} ${Ry(176.4)}L${fx - 5} ${Ry(252)}L${fx + 5} ${Ry(252)}L${fx + 9} ${Ry(176.4)}Z` });
    ink('line', { x1: fx, y1: Ry(120), x2: fx, y2: Ry(262), 'stroke-width': .8, 'stroke-dasharray': '18 4 3 4' });
    ink('line', { x1: fx - 60, y1: Ry(253.25), x2: fx + 60, y2: Ry(253.25), 'stroke-width': .8, 'stroke-dasharray': '10 4' });
    txt(fx + 64, Ry(253.25) + 5, 'casing');
    ink('line', { x1: fx - 40, y1: Ry(214), x2: fx + 40, y2: Ry(214), 'stroke-width': .8 }); txt(fx + 44, Ry(214) + 5, 'A'); txt(fx - 56, Ry(214) + 5, 'A');
    txt(fx, Ry(120) + 26, 'FRONT VIEW', 'middle');
    dim(g, 'span', fx - 90, Ry(176.4), fx - 90, Ry(252), fx - 98, (Ry(176.4) + Ry(252)) / 2 + 6, 'end', [[fx - 10, Ry(252), fx - 96, Ry(252)], [fx - 70, Ry(176.4), fx - 96, Ry(176.4)]]);
    dim(g, 'dvw', fx - 10 * s, Ry(176.4) + 16, fx + 10 * s, Ry(176.4) + 16, fx, Ry(176.4) + 36);
    dim(g, 'dvd', fx + 90, Ry(164.4), fx + 90, Ry(176.4), fx + 98, Ry(170.4) + 6, 'start', [[fx + 12 * s, Ry(164.4), fx + 96, Ry(164.4)], [fx + 70, Ry(176.4), fx + 96, Ry(176.4)]]);
    dim(g, 'gap', fx + 30, Ry(253.25) - 34, fx + 30, Ry(252), fx + 40, Ry(253.25) - 22, 'start');
    /* TOP view (looking radially inward from the tip): tip section over the rim */
    ink('rect', { x: fx - 50, y: tyy - 28, width: 50 * s, height: 56 });
    ink('path', { d: foil(fx, tyy, s * .95, .05, -60 * DEG), 'stroke-width': 1.8 });
    if (third) txt(fx, tyy - 64, 'TOP VIEW', 'middle'); else txt(fx - 120, tyy + 5, 'TOP VIEW', 'end');
    if (third) dim(g, 'rim', fx - 50, tyy + 44, fx + 50, tyy + 44, fx, tyy + 64); else dim(g, 'rim', fx - 50, tyy - 40, fx + 50, tyy - 40, fx + 60, tyy - 44, 'start');
    const cc = 28 * s * .95;
    dim(g, 'chord', fx - cc * Math.cos(60 * DEG) - 34, tyy - cc * Math.sin(60 * DEG) + 6, fx + cc * Math.cos(60 * DEG) - 34, tyy + cc * Math.sin(60 * DEG) + 6, fx - 70, tyy + 6, 'end');
    /* SIDE view (looking tangentially) */
    const axial = 56 * Math.cos(48 * DEG) * s, mid = sx0 + 50;
    ink('path', { d: `M${sx0} ${Ry(130)}L${sx0} ${Ry(176.4)}L${sx0 + 100} ${Ry(176.4)}L${sx0 + 100} ${Ry(130)}` });
    ink('path', { d: `M${mid - axial / 2 - 4} ${Ry(176.4)}L${mid - 56 * Math.cos(60 * DEG)} ${Ry(252)}L${mid + 56 * Math.cos(60 * DEG)} ${Ry(252)}L${mid + axial / 2 + 4} ${Ry(176.4)}Z` });
    ink('path', { d: `M${mid - 20} ${Ry(176.4)}L${mid - 12} ${Ry(164.4)}L${mid + 12} ${Ry(164.4)}L${mid + 20} ${Ry(176.4)}`, 'stroke-dasharray': '6 4' });
    txt(mid, Ry(262) - 12, 'SIDE VIEW', 'middle');
    dim(g, 'tipR', sx0 + 130, Ry(120), sx0 + 130, Ry(252), sx0 + 138, Ry(232), 'start', [[mid + 30, Ry(252), sx0 + 136, Ry(252)]]);
    dim(g, 'hubR', sx0 + 115, Ry(120), sx0 + 115, Ry(176.4), sx0 + 123, Ry(150), 'start', [[sx0 + 100, Ry(176.4), sx0 + 121, Ry(176.4)]]);
    /* SECTION A-A at mid-span, hatched */
    const sec = svgEl('path', { d: foil(ax, ay, s * 1.15, .075, -48 * DEG), fill: 'url(#hatch)', stroke: '#16181d', 'stroke-width': 1.8 }); svg.appendChild(sec);
    txt(ax, ay - 80, 'SECTION A-A', 'middle');
    dim(g, 'tmid', ax - 28, ay + 2, ax - 20, ay + 12, ax - 46, ay - 30, 'end');
    dim(g, 'stag', ax + 40, ay + 60, ax + 62, ay + 36, ax + 70, ay + 72, 'start');
    txt(ax + 4, ay + 122, 't tip', 'end'); dim(g, 'ttip', ax + 12, ay + 116, ax + 18, ay + 116, ax + 26, ay + 122, 'start');
    txt(ax + 4, ay + 150, 't hub', 'end'); dim(g, 'thub', ax + 12, ay + 144, ax + 18, ay + 144, ax + 26, ay + 150, 'start');
    /* title block */
    const tb = svgEl('g', {}); svg.appendChild(tb);
    tb.innerHTML = `<rect x="500" y="480" width="324" height="98" fill="none" stroke="#16181d" stroke-width="1.6"/><line x1="500" y1="506" x2="824" y2="506" stroke="#16181d"/><line x1="500" y1="530" x2="824" y2="530" stroke="#16181d"/><line x1="500" y1="554" x2="824" y2="554" stroke="#16181d"/><line x1="690" y1="506" x2="690" y2="578" stroke="#16181d"/>`;
    txt(508, 499, 'BLADE AND DISC SECTOR');
    txt(508, 524, 'Ti-6Al-4V'); txt(698, 524, 'SCALE 1:1');
    txt(508, 548, 'Dimensions in mm'); txt(698, 548, third ? '3RD ANGLE' : '1ST ANGLE');
    txt(508, 572, 'Teaching dims'); txt(698, 572, 'A3');
    const ps = svgEl('g', { stroke: '#16181d', fill: 'none', 'stroke-width': 1.4 }); const px0 = 812, py0 = 566;
    ps.innerHTML = third ? `<path d="M${px0 - 46} ${py0 - 8}l18 -6v12z"/><circle cx="${px0 - 8}" cy="${py0 - 8}" r="6"/><circle cx="${px0 - 8}" cy="${py0 - 8}" r="2.5"/>` : `<circle cx="${px0 - 40}" cy="${py0 - 8}" r="6"/><circle cx="${px0 - 40}" cy="${py0 - 8}" r="2.5"/><path d="M${px0 - 22} ${py0 - 8}l18 -6v12z"/>`;
    svg.appendChild(ps);
    if (tab !== 'all') { const vb = { front: `${fx - 175} ${Ry(262) - 30} 350 ${Ry(120) - Ry(262) + 70}`, top: `${fx - 175} ${tyy - 75} 350 160`, side: `${sx0 - 20} ${Ry(262) - 40} 230 ${Ry(120) - Ry(262) + 70}`, sec: `${ax - 150} ${ay - 100} 270 260` }[tab]; svg.setAttribute('viewBox', vb); svg.style.minWidth = '0'; }
    sheet.innerHTML = ''; sheet.appendChild(svg);
  }
};

/* ---------- f13: you are the optimiser (fog game) ---------- */
MINI.foggame = host => {
  host.classList.add('card');
  host.appendChild(el('p', 'eyebrow', 'You are the optimiser'));
  host.appendChild(el('p', '', tx('The map is in fog. Tap where to step, or use the arrow keys. Each step is one test of a design. Lower is better.')));
  const ro = readouts(host, [['f', 'fuel-burn index here', 1], ['n', 'tests'], ['d', 'design']]);
  const box = el('div', 'chartw'); host.appendChild(box); const pl = mapPlot(box, phoneH(250));
  let pos = [.1, .12], seen = [pos.slice()], lifted = 0, done = false, n = 1;
  const r = row(host); const fin = btn(r, 'I think this is the lowest', null, () => reveal()); fin.disabled = true;
  btn(r, 'Start again', 'reset', () => { pos = [.1, .12]; seen = [pos.slice()]; lifted = 0; done = false; n = 1; fin.disabled = true; msg.innerHTML = ''; upd(); }, 'lnk');
  const msg = el('div', 'reveal'); msg.hidden = true; host.appendChild(msg);
  const fogC = D_.createElement('canvas');
  function stepTo(tx2, ty2) { if (done) return; const dx = tx2 - pos[0], dy = ty2 - pos[1], d = Math.hypot(dx, dy), k = d > .06 ? .06 / d : 1; pos = [clamp(pos[0] + dx * k, 0, 1), clamp(pos[1] + dy * k, 0, 1)]; seen.push(pos.slice()); n++; if (n > 5) fin.disabled = false; upd(); if (n >= 21) reveal(); }
  pl.cv.addEventListener('click', e => { const rc = pl.cv.getBoundingClientRect(); stepTo(clamp(pl.ux(e.clientX - rc.left), 0, 1), clamp(pl.uy(e.clientY - rc.top), 0, 1)); });
  pl.cv.tabIndex = 0; pl.cv.setAttribute('role', 'application'); pl.cv.setAttribute('aria-label', 'Fogged design map. Arrow keys step.');
  pl.cv.addEventListener('keydown', e => { const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (m) { e.preventDefault(); e.stopPropagation(); stepTo(pos[0] + m[0] * .04, pos[1] + m[1] * .04); } });
  function reveal() {
    if (done) return; done = true; fin.disabled = true; const t0 = now();
    const f = () => { lifted = clamp((now() - t0) / 1200, 0, 1); upd(); if (lifted < 1 && !S.rm) requestAnimationFrame(f); else { lifted = 1; upd(); } }; f();
    const here = land(pos[0], pos[1]), inFalse = Math.hypot(pos[0] - .32, pos[1] - .21) < Math.hypot(pos[0] - .8, pos[1] - .55);
    msg.hidden = false;
    msg.innerHTML = `<p class="ww">Wait, what?</p><p class="r1">${inFalse ? 'You found a valley. Not the valley.' : 'You found it.'}</p><p>${inFalse ? 'The real optimum was over the ridge the whole time: 1% better, and from inside the fog there was no way to know.' : 'Now look at the lifted map and see how close the false bottom was to trapping you.'}</p><p>This is the central difficulty of design: downhill is easy, and it is not the same as best.</p>`;
    say(msg.textContent); FS.fog = { done: 1, f: here }; saveFS(); safe('act', () => STAGE.act('f13fog'));
  }
  function upd() {
    const f = land(pos[0], pos[1]); ro.set('f', fmt(f, 2)); ro.set('n', String(n)); ro.set('d', `${fmt(TD(pos[0]), 2)}<small>m</small> · ${fmt(20 + 50 * pos[1], 0)}<small>OPR</small>`);
    SIM.f13.params.x = pos[0]; SIM.f13.params.y = pos[1]; SIM.f13.params.seen = seen;
    pl.draw((p, g, c) => {
      p.bg();
      const x0 = p.x(2), x1 = p.x(4), y0 = p.y(70), y1 = p.y(20);
      fogC.width = Math.max(1, Math.round(x1 - x0)); fogC.height = Math.max(1, Math.round(y1 - y0)); const fg = fogC.getContext('2d');
      fg.globalCompositeOperation = 'source-over'; fg.fillStyle = `rgba(23,27,34,${(1 - lifted) * .97})`; fg.fillRect(0, 0, fogC.width, fogC.height);
      fg.globalCompositeOperation = 'destination-out';
      seen.forEach((q, i) => { const X = p.px(q[0]) - x0, Y = p.py(q[1]) - y0, R = .12 * (x1 - x0) / 2 * (i === seen.length - 1 ? 1 : .7); const gr = fg.createRadialGradient(X, Y, R * .4, X, Y, R); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); fg.fillStyle = gr; fg.beginPath(); fg.arc(X, Y, R, 0, 2 * PI); fg.fill(); });
      g.drawImage(fogC, x0, y0);
      g.save(); g.strokeStyle = '#f4f1eab8'; g.lineWidth = 1.5; g.setLineDash([3, 4]); g.beginPath(); seen.forEach((q, i) => i ? g.lineTo(p.px(q[0]), p.py(q[1])) : g.moveTo(p.px(q[0]), p.py(q[1]))); g.stroke(); g.restore();
      const gr2 = landG(pos[0], pos[1]), gm = Math.hypot(gr2[0], gr2[1]) || 1, ax = p.px(pos[0]), ay = p.py(pos[1]), ex = ax - gr2[0] / gm * 26, ey = ay + gr2[1] / gm * 26;
      g.save(); g.strokeStyle = '#3f9cff'; g.fillStyle = '#3f9cff'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(ax, ay); g.lineTo(ex, ey); g.stroke(); g.restore();
      g.fillStyle = '#ff4f00'; g.beginPath(); g.arc(ax, ay, 7, 0, 2 * PI); g.fill();
      if (lifted > .99) { p.ring(TD(.8), 20 + 50 * .55, c.ink, 9); p.label('the true best', p.px(.8) + 12, p.py(.55) - 14, c.ink, 'left', { bg: '#0c0f14cc' }); p.ring(TD(.32), 20 + 50 * .21, c.ink2, 9); p.label('false bottom', p.px(.32) + 12, p.py(.21) + 16, c.ink2, 'left', { bg: '#0c0f14cc' }); }
      p.setAlt(`Fog game: ${n} tests, fuel-burn index ${fmt(f, 2)} at D ${fmt(TD(pos[0]), 2)} m.${done ? ' Fog lifted.' : ''}`);
    });
    poke();
  }
  upd(); LIVE.fog = { stepTo, reveal, pos: () => pos };
};

/* ---------- f8: the bad start ---------- */
MINI.bad09 = host => {
  host.classList.add('say'); host.classList.remove('mini');
  host.innerHTML = `<p class="ww">Wait, what?</p><p>${tx('Now the bad news. Near Mach 1 the curve is flat, the tangent barely slopes, and it throws the next guess miles away: from 0.9 to minus 4.5, a Mach number that does not exist. Newton is brilliant near the answer and reckless far from it. The striped part of the strip is where it fails.')}</p>`;
  const r = row(host); btn(r, 'Try starting at 0.9', null, () => { SIM.f8.set({ M: .9, k: 1 }); if (LIVE.f8a) { LIVE.f8a.upd(); LIVE.f8a.done(); } else poke(); TRY_F8.fail = true; say('From 0.9 the first step lands at minus 4.5.'); });
};

/* ---------- predict actions ---------- */
Object.assign(ACT, {
  f2share: () => { const P = SIM.f2.params; P.t = P.toT; if (LIVE.f2) LIVE.f2.t.set(P.t / 3600); },
  f5full: () => { if (LIVE.f5) LIVE.f5.T.set(FKN); else SIM.f5.set({ T: FKN }); },
  f3tip: () => { if (LIVE.f3) { LIVE.f3.r.set(ENG.rTip); LIVE.f3.rpm.set(ENG.N1); LIVE.f3.c.set(170); } },
  f4eighty: () => { if (LIVE.f4) LIVE.f4.tau.set(SIM.f4.params.tau); },
  f6swing: () => { SIM.f6.set({ r: 1, z: .02 }); if (LIVE.f6a) { LIVE.f6a.r.set(1); } },
  f10cold: () => { Object.assign(SIM.f10.params, { N: 100, Td: 500, Tc: 400, cold: 1.25 }); poke(); },
  f10reslam: () => { if (LIVE.f10b) { LIVE.f10b.lockRe(); LIVE.f10b.apply('reslam'); } else Object.assign(SIM.f10.params, { N: 100, Td: 500, Tc: 100 }); },
  f8speed: () => { SIM.f8.set({ M: 2, k: 0, target: 2 }); if (LIVE.f8a) { LIVE.f8a.target.set(2, true); let k = 0; const iv = setInterval(() => { const x = SIM.f8.get(); if (SIM.f8.params.k >= x.run.seq.length - 1 || ++k > 8) { clearInterval(iv); return; } SIM.f8.params.k++; LIVE.f8a.upd(); }, S.rm ? 30 : 420); } },
  f13zig: () => { if (LIVE.f13) { LIVE.f13.step.set(14); LIVE.f13.set({ method: 'gd', wall: false, start: [.95, .15] }); LIVE.f13.run(40); } },
  f13wall: () => { if (LIVE.f13) { LIVE.f13.set({ method: 'gd', wall: true, start: [.6, .2] }); LIVE.f13.step.set(8); LIVE.f13.run(300); } },
  f12steak: () => { SIM.f12.params.steak = now(); poke(); },
  f11chalk: () => { if (LIVE.f11) { LIVE.f11.apply('twist'); LIVE.f11.th.set(45); } },
  f12gibbs: () => { if (LIVE.f12b) { const s = LIVE.f12b.waves, t0 = now(), v0 = SIM.f12.params.waves; const f = () => { const k = clamp((now() - t0) / 1500, 0, 1); s.set(Math.round(lerp(v0, 40, k))); if (k < 1 && !S.rm) requestAnimationFrame(f); else s.set(40); }; f(); } }
});

/* ---------- Try-it helpers: the controls a stage task needs, inside its card ---------- */
const tryInst = id => host => { host.classList.add('inst'); INST[id](host, {}); };
/* on wide screens a task's instrument goes to the dock on the stage, so the card stays one screen */
const dockTry = id => host => { host.classList.add('inst'); host.dataset.inst = id; INST[id](host, {}); };
/* f7 task 3 needs only the shape chips, the age and the count: the fleet itself is on the stage */
function tryF7(host) {
  const P = SIM.f7.params; const ro = readouts(host, [['f', 'failed so far (of 100)', 1]]);
  const ch = segChips(host, [['0.5', 'Teething, β = 0.5'], ['3', 'Wear-out, β = 3']], String(P.beta), k => { SIM.f7.set({ beta: +k }); upd(); });
  const upd = () => { ro.set('f', U_(String(SIM.f7.get().failed), ` by ${fmt(P.age)} flights`)); ch.set(String(P.beta)); poke(); };
  slider(ctl(host), { label: 'Age of the fleet', min: 0, max: 5000, step: 50, value: Math.min(P.age, 5000), fmt: v => U_(fmt(v), 'flights'), onInput: v => { SIM.f7.set({ age: v }); upd(); } });
  upd();
}
Object.assign(TRYUI, {
  'f2.0': tryInst('f2'), 'f3.0': tryInst('f3'), 'f5.0': tryInst('f5'), 'f4.0': tryInst('f4'), 'f7.2': tryF7,
  'f6.0': host => { /* the Campbell diagram opens wide; the card keeps a live line of what it shows */
    host.appendChild(launcher('f6b', h => { const w = el('div', 'inst'); h.appendChild(w); INST.f6b(w, {}); }, {})); const st = el('p', 'small tst'); st.setAttribute('aria-live', 'polite'); host.appendChild(st);
    const upd = () => { const c2 = SIM.f6.get().cr[1]; st.innerHTML = `Now: f₀ = <b>${fmt(SIM.f6.params.f0, 1)} Hz</b>. Two pushes per turn meet the blade ${isFinite(c2.N) ? `at <b>${fmt(c2.N)} rpm</b>, ${c2.inRange ? 'inside my running range' : 'clear of my running range'}` : '<b>never</b>'}.`; };
    upd(); const iv = setInterval(() => { if (!host.isConnected) clearInterval(iv); else upd(); }, 400); },
  'f10.2': host => { if (Math.abs(SIM.f10.params.slice - .5) < .02) SIM.f10.params.slice = .15; dockTry('f10a')(host); }, 'f8.1': dockTry('f8a'), 'f13.2': tryInst('f13'), 'f11.0': host => { host.classList.add('try11'); tryInst('f11')(host); LIVE.f11.apply('root'); },
  'f9.0': host => nbCell(host, 3), 'f9.1': host => { const c = Object.assign({}, NB[1], { title: 'Call the recipe from cell 2', code: 'T, p, rho = isa(‹h›)      # altitude in metres\nprint(f"{T - 273.15:.1f} C, {p / 1000:.1f} kPa, {rho:.3f} kg/m3")', note: '' }); codeBlock(host, c, { cellNo: 2, onRun: p => NBSYNC(1, p) }); }, 'f9.2': host => nbCell(host, 0),
  'f12.2': host => codeBlock(host, CODE_F12, {}),
  'f13.0': host => {
    /* instant: every move of the slider re-runs the six steps */
    const ro = readouts(host, [['d', 'where six steps land', 1]]); const sq = el('p', 'cap13'); ro.el.appendChild(sq);
    const pl = new Plot(host, { h: 190, xr: [1.5, 5], yr: [Math.floor(F13.fopt), Math.ceil(fD(1.5))], xt: 'fan diameter D (m)', yt: 'f (MW)', pad: [26, 16, 42, 46] });
    let a = .2, seq = null;
    slider(ctl(host), { label: 'Step size α', min: .05, max: Math.ceil(F13.alim * 2 + 1) / 2, step: .05, value: a, fmt: v => fmt(v, 2), onInput: v => { a = v; run(); } });
    function run() { seq = descend1(a, 2, 6); TRY_F13.alpha = a; draw(); }
    function draw() { pl.draw((p, g, c) => { p.fn(fD, 1.5, 5, c.ink, 2); p.ring(CAP_D1, fD(CAP_D1), c.ink2, 6); if (seq) { seq.forEach((d, i) => { if (i) p.path([[clamp(seq[i - 1], 1.5, 5), fD(clamp(seq[i - 1], 1.5, 5))], [clamp(d, 1.5, 5), fD(clamp(d, 1.5, 5))]], c.ink3, 1.5); p.dot(clamp(d, 1.5, 5), fD(clamp(d, 1.5, 5)), i === seq.length - 1 ? c.acc : c.warm, i === seq.length - 1 ? 6 : 4); }); } p.setAlt(seq ? `Steps with α = ${fmt(a, 2)}: ${seq.map(d => fmt(d, 3)).join(', ')}.` : `f(D) with its minimum at ${fmt(CAP_D1, 2)} m.`); });
      const last = seq[seq.length - 1], ok = isFinite(last) && last > 0 && last < 50, miss = ok ? Math.abs(last - CAP_D1) : Infinity;
      ro.set('d', ok ? U_(fmt(last, 3), 'm') : 'blew up');
      sq.textContent = (ok ? seq.map(d => fmt(d, 2)).join(' → ') : 'Each step overshoots by more than the last.') + (ok ? (miss <= .01 ? ' · within 0.01 m' : ` · ${fmt(miss, 2)} m short of ${fmt(CAP_D1, 2)}`) : ''); }
    run();
  }
});
