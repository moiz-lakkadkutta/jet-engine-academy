/* ================= kit: small helpers for charts, sliders and animation ================= */
const TOYS = {}, TRIES = {}, INSTR = {};
const ANIMS = new Set();
function anim(el, fn) { const a = { el, fn }; ANIMS.add(a); return a; }
function stepAnims(t, dt) { ANIMS.forEach(a => { if (!a.el.isConnected) { ANIMS.delete(a); return; } safe('anim', () => a.fn(t, dt)); }); }
const cardH = (t, s, b, cls) => `<div class="card${cls ? ' ' + cls : ''}">${t ? `<p class="ct">${t}</p>` : ''}${s ? `<p class="cs">${s}</p>` : ''}${b}</div>`;
let SLN = 0;
function ssl(k, label, min, max, step, val) { const id = 'ss' + (++SLN); return `<div class="ssl" data-k="${k}"><label for="${id}">${label}</label><span class="val"></span><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"></div>`; }
/* bind every .ssl in root: S[k] holds the value, fm[k] formats it, on() runs after each move */
function bindSsl(root, S, fm, on) {
  $$('.ssl', root).forEach(w => {
    const k = w.dataset.k, i = w.querySelector('input'), v = w.querySelector('.val');
    const paint = () => { v.innerHTML = fm[k] ? fm[k](S[k]) : fmt(S[k], 1); i.setAttribute('aria-valuetext', v.textContent); };
    i.addEventListener('input', () => { S[k] = +i.value; paint(); on && on(k); });
    i.addEventListener('change', () => { root.dispatchEvent(new CustomEvent('settle', { detail: k })); });
    w._paint = () => { i.value = S[k]; paint(); };
    paint();
  });
}
const repaintSsl = root => $$('.ssl', root).forEach(w => w._paint && w._paint());
function cw(el, min) { const w = (el.clientWidth || el.getBoundingClientRect().width || 560) - 34; return Math.round(clamp(w, min || 280, 900)); }
/* chart frame: o = {x:[a,b], y:[a,b], l, r, t, b, xt:[...], yt:[...], xl, yl, logx, xf, yf} */
function CH(w, h, o) {
  const L = o.l == null ? 58 : o.l, R = o.r == null ? 18 : o.r, T = o.t == null ? 14 : o.t, B = o.b == null ? 46 : o.b, pw_ = w - L - R, ph = h - T - B;
  const lx = v => o.logx ? Math.log(v / o.x[0]) / Math.log(o.x[1] / o.x[0]) : (v - o.x[0]) / (o.x[1] - o.x[0]);
  const c = { w, h, L, R, T, B, pw: pw_, ph };
  c.sx = v => L + lx(v) * pw_;
  c.sy = v => T + ph - (o.logy ? Math.log(v / o.y[0]) / Math.log(o.y[1] / o.y[0]) : (v - o.y[0]) / (o.y[1] - o.y[0])) * ph;
  c.ix = px => { const u = (px - L) / pw_; return o.logx ? o.x[0] * Math.pow(o.x[1] / o.x[0], u) : o.x[0] + u * (o.x[1] - o.x[0]); };
  c.iy = py => { const u = (T + ph - py) / ph; return o.logy ? o.y[0] * Math.pow(o.y[1] / o.y[0], u) : o.y[0] + u * (o.y[1] - o.y[0]); };
  c.frame = () => {
    let s = '';
    (o.xt || []).forEach(v => { const x = c.sx(v), lb = o.xf ? o.xf(v) : fmt(v), hw_ = String(lb).length * 4.4; s += `<line class="gr" x1="${x}" y1="${T}" x2="${x}" y2="${T + ph}"/><text x="${x + hw_ > w - 1 ? w - 1 : x}" y="${T + ph + 20}" text-anchor="${x + hw_ > w - 1 ? 'end' : 'middle'}">${lb}</text>`; });
    (o.yt || []).forEach(v => { const y = c.sy(v); s += `<line class="gr" x1="${L}" y1="${y}" x2="${L + pw_}" y2="${y}"/><text x="${L - 8}" y="${y + 5}" text-anchor="end">${o.yf ? o.yf(v) : fmt(v)}</text>`; });
    s += `<line class="ax" x1="${L}" y1="${T + ph}" x2="${L + pw_}" y2="${T + ph}"/><line class="ax" x1="${L}" y1="${T}" x2="${L}" y2="${T + ph}"/>`;
    if (o.xl) s += `<text class="tl" x="${L + pw_}" y="${h - 4}" text-anchor="end">${o.xl}</text>`;
    if (o.yl && o.ylAbove) s += `<text class="tl" x="${L - 50}" y="${T - 10}" text-anchor="start">${o.yl}</text>`;
    else if (o.yl) s += `<text class="tl" x="${L + 4}" y="${T + 14}" text-anchor="start" style="paint-order:stroke;stroke:var(--surface);stroke-width:4px">${o.yl}</text>`;
    return s;
  };
  return c;
}
const pD = pts => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('');
let CLIPN = 0;
const svgC = (w, h, inner, label, c) => { const id = 'cp' + (++CLIPN); return `<svg class="chart ch" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(label || '')}">${c ? `<defs><clipPath id="${id}"><rect x="${c.L}" y="${c.T - 4}" width="${c.pw + 2}" height="${c.ph + 8}"/></clipPath></defs>` : ''}${c ? inner.replace('<!--clip-->', `<g clip-path="url(#${id})">`).replace('<!--/clip-->', '</g>') : inner}</svg>`; };
/* pointer drag on an svg element; cb(x, y) in svg units */
function dragOn(svg, target, cb, end) {
  const pt = e => { const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal; return [(e.clientX - r.left) * vb.width / r.width, (e.clientY - r.top) * vb.height / r.height]; };
  target.addEventListener('pointerdown', e => { e.preventDefault(); target.setPointerCapture && target.setPointerCapture(e.pointerId); target._drag = 1; cb(...pt(e)); });
  target.addEventListener('pointermove', e => { if (target._drag) cb(...pt(e)); });
  const up = () => { if (target._drag) { target._drag = 0; end && end(); } };
  target.addEventListener('pointerup', up); target.addEventListener('pointercancel', up);
}
function seg(opts, cur, cls) { return `<div class="seg${cls ? ' ' + cls : ''}" role="group">${opts.map(o => `<button type="button" data-v="${o[0]}" aria-pressed="${o[0] === cur}">${o[1]}</button>`).join('')}</div>`; }
function bindSeg(root, sel, cb) { $$(sel + ' button', root).forEach(b => b.addEventListener('click', () => { $$(sel + ' button', root).forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false')); cb(b.dataset.v); })); }
function won(el, html) { const w = el.querySelector('.won'); if (!w) return; w.innerHTML = ico('tick') + `<span>${html}</span>`; w.classList.add('on'); }
function markTry(cid) { if (cid && !MC.tries[cid]) { MC.tries[cid] = true; saveMC(); } }
function onResize(el, fn) { let t; const h = () => { if (!el.isConnected) { W_.removeEventListener('resize', h); return; } clearTimeout(t); t = setTimeout(fn, 120); }; W_.addEventListener('resize', h); }

/* ================= TOYS (intuition steps) ================= */

/* c1: the skateboard */
TOYS.skate = (el) => {
  const S = { m: 4, v: 8, roll: 5 }; let stage = 1;
  el.innerHTML = cardH('The skateboard', 'You throw balls backward. The spring scale shows the push you get. Each ball weighs 1 kg.',
    `<div class="row" style="margin-bottom:8px">${seg([['1', 'Standing'], ['2', 'Rolling'], ['3', 'Throw = roll speed']], '1', 'sk')}</div><div class="pic"></div>
    ${ssl('m', 'Balls per second', 1, 10, 1, S.m)}${ssl('v', 'Throw speed (relative to you)', 0, 15, 0.5, S.v)}<div class="rollw" hidden>${ssl('roll', 'Rolling speed', 0, 10, 0.5, S.roll)}</div><p class="out"></p>`);
  const pic = el.querySelector('.pic'), out = el.querySelector('.out');
  const draw = (t) => {
    const w = cw(el), h = 212, roll = stage > 1 ? S.roll : 0, v = stage === 3 ? roll : S.v;
    const thr = S.m * v, cat = S.m * roll, net = thr - cat, x0 = Math.round(w * 0.44), y0 = 118, gy = y0 + 36;
    const ph = moving() ? (t || 0) / 1000 : 0.35;
    const lean = clamp(net / 90, 0, 1) * 10;
    let s = `<defs><linearGradient id="skg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--tile)" stop-opacity="0"/><stop offset="1" stop-color="var(--tile)"/></linearGradient></defs>`;
    s += `<rect x="0" y="${gy - 40}" width="${w}" height="40" fill="url(#skg)"/><line x1="0" y1="${gy}" x2="${w}" y2="${gy}" stroke="var(--s-ink-3)" stroke-width="2"/>`;
    /* ground texture scrolls backward at the rolling speed */
    const off = ((ph * roll * 14) % 40);
    for (let x = -40 + off; x < w; x += 40) s += `<line x1="${x.toFixed(1)}" y1="${gy + 6}" x2="${(x + 14).toFixed(1)}" y2="${gy + 6}" stroke="var(--s-ink-3)" stroke-width="2" stroke-linecap="round" opacity=".5"/>`;
    if (roll > 0) for (let i = 0; i < 3; i++) { const yy = y0 - 64 + i * 22; s += `<line x1="${x0 + 34}" y1="${yy}" x2="${x0 + 34 + 12 + roll * 3}" y2="${yy}" stroke="var(--s-ink-3)" stroke-width="2" stroke-linecap="round" opacity=".45"/>`; }
    /* balls thrown backward (hot) */
    for (let i = 0; i < 6; i++) { const u = ((ph * Math.max(v, 0.3) / 12 + i / 6) % 1); s += `<circle cx="${(x0 + 30 + u * (w - x0 - 40)).toFixed(1)}" cy="${(y0 - 42 + u * u * 30 + Math.sin(i) * 4).toFixed(1)}" r="7" fill="var(--t-hot)" opacity="${(1 - u * 0.6).toFixed(2)}"/>`; }
    /* balls arriving from ahead (cold) to be caught */
    if (roll > 0) for (let i = 0; i < 5; i++) { const u = ((ph * roll / 10 + i / 5) % 1); s += `<circle cx="${(x0 - 30 - (1 - u) * (x0 - 50)).toFixed(1)}" cy="${y0 - 42}" r="7" fill="var(--t-cold)" opacity="${(0.4 + u * 0.6).toFixed(2)}"/>`; }
    if (stage === 3) s += `<text x="${x0 - 46}" y="${y0 - 58}" text-anchor="end" style="fill:var(--t-cold)">catch at ${fmt(roll, 1)} m/s</text>`;
    /* skater: leans into the push, wheels turn */
    const wa = ph * roll * 4;
    const wheel = cx => `<g transform="translate(${cx},${gy - 5}) rotate(${(wa * 57.3 % 360).toFixed(0)})"><circle r="5" fill="var(--s-ink)"/><line x1="-4" y1="0" x2="4" y2="0" stroke="var(--surface)" stroke-width="1.5"/></g>`;
    s += `<g transform="translate(${x0},${y0}) rotate(${(-lean).toFixed(1)} 0 30)" stroke-linecap="round" stroke-linejoin="round">
      <path d="M-4 -30 L-16 -2 L-24 26 M4 -30 L14 -4 L22 26" stroke="var(--s-ink)" stroke-width="7" fill="none"/>
      <path d="M0 -66 L0 -30" stroke="var(--accent)" stroke-width="16" fill="none"/>
      <path d="M0 -58 L-16 -44 L-26 -46" stroke="var(--s-ink)" stroke-width="5" fill="none"/>
      <path d="M2 -58 L20 -50 L34 -44" stroke="var(--s-ink)" stroke-width="5" fill="none"/>
      <circle cx="${34}" cy="${-44}" r="7" fill="var(--t-hot)"/>
      <circle cx="0" cy="-80" r="11" fill="var(--s-ink)"/><path d="M-11 -84 a11 11 0 0 1 22 0z" fill="var(--t-cold)"/></g>`;
    s += `<rect x="${x0 - 34}" y="${gy - 14}" width="68" height="6" rx="3" fill="var(--s-ink-2)"/>` + wheel(x0 - 22) + wheel(x0 + 22);
    /* arrows: throw and catch on separate rows, left of the skater */
    const k = Math.min(2.6, (x0 - 30) / 150);
    const arr = (len, y, col, lab) => { const xA = x0 - 44, xB = xA - len; return `<line x1="${xA}" y1="${y}" x2="${xB}" y2="${y}" stroke="${col}" stroke-width="4" stroke-linecap="round"/><path d="M${xB - 2} ${y}l10 -7v14z" fill="${col}"/><text x="${xA}" y="${y - 9}" text-anchor="end" style="fill:${col}">${lab}</text>`; };
    const arrB = (len, y, col, lab) => { const xA = x0 - 44 - thr * k, xB = xA + len; return `<line x1="${xA}" y1="${y}" x2="${xB}" y2="${y}" stroke="${col}" stroke-width="4" stroke-linecap="round"/><path d="M${xB + 2} ${y}l-10 -7v14z" fill="${col}"/><text x="${xA}" y="${y + 22}" text-anchor="start" style="fill:${col}">${lab}</text>`; };
    if (thr > 0) s += arr(thr * k, 40, 'var(--t-hot)', 'throw ' + fmt(thr) + ' N');
    if (cat > 0) s += arrB(cat * k, 62, 'var(--t-cold)', 'catch −' + fmt(cat) + ' N');
    /* spring scale under the ground */
    const sc = clamp(net / 150, -1, 1), sy = h - 22;
    s += `<rect x="16" y="${sy}" width="140" height="12" rx="6" fill="var(--tile)"/><rect x="${86 + Math.min(0, sc) * 70}" y="${sy}" width="${Math.abs(sc) * 70}" height="12" rx="6" fill="var(--accent)"/><line x1="86" y1="${sy - 4}" x2="86" y2="${sy + 16}" class="ax"/><text x="168" y="${sy + 11}">net push <tspan style="font-weight:600">${fmt(net)} N</tspan></text>`;
    pic.innerHTML = svgC(w, h, s, `Skater: throw ${fmt(thr)} newtons, catch ${fmt(cat)}, net push ${fmt(net)} newtons.`);
    out.innerHTML = stage === 1 ? `Push = balls per second × throw speed = <b>${S.m} × ${fmt(v, 1)} = ${fmt(thr)} N</b>.` :
      `Net push = throw − catch = <b>${S.m} × ${fmt(v, 1)} − ${S.m} × ${fmt(roll, 1)} = ${fmt(net)} N</b>. ${stage === 3 ? 'You catch each ball at your rolling speed and throw it back just as fast: it ends up standing still on the ground, exactly as it started. You gained nothing.' : 'Every ball arrives from ahead at your rolling speed and has to be caught before you can throw it.'}`;
  };
  bindSsl(el, S, { m: v => fmt(v) + ' /s', v: v => fmt(v, 1) + ' m/s', roll: v => fmt(v, 1) + ' m/s' }, () => draw(performance.now()));
  bindSeg(el, '.sk', v => { stage = +v; el.querySelector('.rollw').hidden = stage === 1; el.querySelector('.ssl[data-k=v]').style.opacity = stage === 3 ? 0.45 : 1; el.querySelector('.ssl[data-k=v] input').disabled = stage === 3; draw(performance.now()); });
  draw(0); let last = 0; anim(el, t => { if (moving() && t - last > 33) { last = t; draw(t); } });
  onResize(el, () => draw(performance.now()));
};

/* c2: the four moves */
TOYS.fourmoves = (el) => {
  const S = { PR: 10 }; let st = 0, tw = null, ph = 0; const T1 = 288, T3 = 1400, cp = 1.005, k = 0.4 / 1.4;
  const states = () => { const T2 = T1 * Math.pow(S.PR, k), T4 = T3 / Math.pow(S.PR, k); return [[T1, 1], [T2, S.PR], [T3, S.PR], [T4, 1]]; };
  const NAMES = [['Squeeze', 'Like a bicycle pump: the parcel shrinks and warms.'], ['Heat', 'Like a camping stove under it: it swells at constant pressure and glows.'], ['Expand', 'Like a spray can going cold: it pushes the piston out and cools.'], ['Release', 'Back to the start. The sky does this part for free.']];
  el.innerHTML = cardH('The four moves', 'One parcel of air. Press the moves in turn and watch the energy you pay and earn.', `<div class="row fm">${NAMES.map((n, i) => `<button type="button" class="btn-os" data-i="${i}">${i + 1}. ${n[0]}</button>`).join('')}</div><div class="pic" style="margin-top:8px"></div><p class="out"></p><div class="prw" hidden>${ssl('PR', 'Squeeze harder: pressure ratio', 3, 40, 1, S.PR)}</div><div class="won"></div>`);
  const pic = el.querySelector('.pic'), out = el.querySelector('.out');
  let cur = [T1, 1];
  const draw = () => {
    const w = cw(el), stack = w < 480, h = stack ? 236 + 200 : 236, Sx = states(), T = cur[0], p = cur[1], v = T / p / T1;   /* volume relative to start */
    const cylW = stack ? Math.min(220, w - 90) : Math.min(220, w * 0.38), px = 20 + cylW * clamp(0.18 + 0.82 * Math.min(1, v / 2.2), 0.15, 1);
    const glow = clamp((T - 500) / 900, 0, 1);
    let s = `<defs><radialGradient id="fmg${SLN}"><stop offset="0" stop-color="${ramp(T + 200)}" stop-opacity="${(0.55 * glow).toFixed(2)}"/><stop offset="1" stop-color="${ramp(T)}" stop-opacity="0"/></radialGradient></defs>`;
    if (glow > 0) s += `<ellipse cx="${(20 + px) / 2}" cy="95" rx="${(px - 20) / 2 + 26}" ry="80" fill="url(#fmg${SLN})"/>`;
    s += `<rect x="20" y="40" width="${cylW}" height="110" rx="8" fill="var(--tile)" class="ink" stroke-width="2"/><rect x="22" y="42" width="${px - 22}" height="106" rx="6" fill="${ramp(T)}" opacity=".9"/>`;
    for (let k = 0; k < 7; k++) { const dx = 22 + (px - 22) * ((k * 0.37 + ph * 0.05 * (1 + T / 900)) % 1), dy = 52 + (k * 13.7) % 86; s += `<circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="2.2" fill="#fff" opacity=".55"/>`; }
    s += `<rect x="${px}" y="36" width="10" height="118" rx="3" fill="var(--s-ink-2)"/><line x1="${px + 10}" y1="95" x2="${cylW + 40}" y2="95" stroke="var(--s-ink-2)" stroke-width="5"/>`;
    /* flame under the cylinder while heating */
    const fl = st === 2 ? (tw ? clamp((performance.now() - tw.t0) / 400, 0, 1) : 1) : 0;
    if (fl > 0) { const fx0 = 40, fx1 = Math.max(fx0 + 60, px - 20); for (let k = 0; k < 5; k++) { const fx = lerp(fx0, fx1, k / 4), fh = (18 + 8 * Math.sin(ph * 9 + k * 1.7)) * fl; s += `<path d="M${fx - 9} 176Q${fx - 8} ${170 - fh * 0.5} ${fx} ${168 - fh}Q${fx + 8} ${170 - fh * 0.5} ${fx + 9} 176Z" fill="${ramp(1700)}" opacity=".9"/><path d="M${fx - 4} 176Q${fx - 3} ${172 - fh * 0.3} ${fx} ${172 - fh * 0.6}Q${fx + 3} ${172 - fh * 0.3} ${fx + 4} 176Z" fill="#fff6d8"/>`; } s += `<rect x="${fx0 - 14}" y="176" width="${fx1 - fx0 + 28}" height="6" rx="3" fill="var(--s-ink-3)"/>`; }
    /* pinwheel on the rod: spins while the parcel expands and pushes */
    const pwx = cylW + 46, spin = st === 3 ? ph * 6 : 0;
    s += `<g transform="translate(${pwx},95) rotate(${(spin * 57.3 % 360).toFixed(1)})">${[0, 1, 2, 3].map(k => `<path d="M0 0L${(16 * Math.cos(k * Math.PI / 2)).toFixed(1)} ${(16 * Math.sin(k * Math.PI / 2)).toFixed(1)}A16 16 0 0 1 ${(16 * Math.cos(k * Math.PI / 2 + 0.9)).toFixed(1)} ${(16 * Math.sin(k * Math.PI / 2 + 0.9)).toFixed(1)}Z" fill="${k % 2 ? 'var(--accent)' : 'var(--t-cold)'}" opacity="${st === 3 ? 1 : 0.55}"/>`).join('')}<circle r="3" fill="var(--s-ink)"/></g>`;
    s += `<text x="20" y="${236 - 22}">${fmt(T)} K · ${fmt(p, 1)} bar</text>`;
    /* mini T-s */
    const c = CH(stack ? w : Math.max(180, w - cylW - 80), stack ? 200 : h, { x: [0, 1.6], y: [200, 1500], yt: [300, 800, 1300], l: 50, b: 30, xl: 'entropy', yl: 'T (K)' });
    const sOf = (T_, p_) => cp * Math.log(T_ / T1) - 0.287 * Math.log(p_);
    let g = c.frame();
    const P = Sx.map(q => [c.sx(sOf(q[0], q[1])), c.sy(q[0])]);
    for (let i = 0; i < Math.min(st, 4); i++) { const a = P[i], b = P[(i + 1) % 4]; g += `<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="${ramp((Sx[i][0] + Sx[(i + 1) % 4][0]) / 2)}" stroke-width="3" fill="none"/>`; }
    if (st >= 2) g += `<path d="${pD([P[0], P[1], P[2], P[3]])}Z" fill="var(--accent)" opacity=".12"/>`;
    P.forEach((q, i) => { if (i <= st) g += `<circle cx="${q[0]}" cy="${q[1]}" r="5" class="lbl"/><text x="${q[0] + 8}" y="${q[1] - 6}">${i + 1}</text>`; });
    const cq = [sOf(T, p), T]; g += `<circle cx="${c.sx(cq[0])}" cy="${c.sy(cq[1])}" r="7" class="acc"/>`;
    s += `<g transform="translate(${stack ? 0 : cylW + 70},${stack ? 236 : 0})">${g}</g>`;
    pic.innerHTML = svgC(w, h, s, 'A parcel of air in a cylinder, with its path on a temperature-entropy chart.');
    const paid = cp * (Sx[1][0] - T1), earned = cp * (T3 - Sx[3][0]), heat = cp * (T3 - Sx[1][0]);
    const coins = (n, col) => `<b style="color:${col}">${fmt(n)} kJ/kg</b>`;
    out.innerHTML = st === 0 ? 'Start with move 1. Press <b>Squeeze</b>.' :
      `${NAMES[Math.min(st, 4) - 1][1]}<br>Paid to squeeze ${coins(paid, 'var(--t-cold)')}${st >= 3 ? ` · earned expanding ${coins(earned, 'var(--t-hot)')}` : ''}${st >= 4 ? ` · net <b>${fmt(earned - paid)} kJ/kg</b> from ${fmt(heat)} kJ/kg of heat: <b>${pct((earned - paid) / heat)}</b> efficiency.` : ''}`;
  };
  const go_ = i => {
    if (i !== st % 4) return;
    const Sx = states(), from = cur.slice(), to = Sx[(i + 1) % 4];
    st = i + 1; $$('.fm button', el).forEach((b, j) => { b.disabled = j !== st % 4; b.setAttribute('aria-pressed', j < st ? 'true' : 'false'); });
    if (moving()) tw = { t0: performance.now(), from, to }; else { cur = to.slice(); }
    if (st === 3) won(el, 'You earned more than you paid, because hot air pushes harder for the same squeeze. That difference is everything an engine has to sell.');
    if (st === 4) { el.querySelector('.prw').hidden = false; st = 4; $$('.fm button', el).forEach((b, j) => b.disabled = j !== 0); }
    draw();
  };
  $$('.fm button', el).forEach((b, i) => { b.disabled = i !== 0; b.addEventListener('click', () => { if (st === 4 && i === 0) { st = 0; cur = [T1, 1]; } go_(i); }); });
  bindSsl(el, S, { PR: v => fmt(v) }, () => { cur = [T1, 1]; draw(); });
  anim(el, (t, dt) => { if (moving()) ph += (dt || 16) / 1000; if (!tw) { if (moving() && (st === 2 || st === 3) && (!draw.l || t - draw.l > 40)) { draw.l = t; draw(); } return; } const u = clamp((t - tw.t0) / 900, 0, 1), e = 1 - Math.pow(1 - u, 3); cur = [lerp(tw.from[0], tw.to[0], e), Math.exp(lerp(Math.log(tw.from[1]), Math.log(tw.to[1]), e))]; draw(); if (u >= 1) tw = null; });
  draw(); onResize(el, draw);
};

/* c3: the boat */
TOYS.boat = (el) => {
  const S = { oar: 3 }; const V0 = 2, Th = 60;
  el.innerHTML = cardH('The boat', 'The boat must hold 2 m/s. Choose the oar. The stroke speed adjusts itself to give the same push.', `<div class="pic"></div>${ssl('oar', 'Oar size: water moved each second', 1, 12, 0.5, S.oar)}<div class="bud bars" style="margin-top:6px"></div><p class="out"></p>`);
  const pic = el.querySelector('.pic'), out = el.querySelector('.out'), bars = el.querySelector('.bars');
  const draw = (t) => {
    const m = S.oar * 6, dv = Th / m, Vj = V0 + dv, ep = 2 / (1 + Vj / V0), wake = 0.5 * m * dv * dv, use = Th * V0;
    const w = cw(el), h = 170, bx = w * 0.62, ph = moving() ? (t || 0) / 1000 : 0;
    let s = `<rect x="0" y="0" width="${w}" height="${h}" rx="12" fill="var(--t-cold)" opacity=".10"/>`;
    /* wake swirls behind (to the right) */
    const n = Math.round(clamp(wake / 25, 1, 14));
    for (let i = 0; i < n; i++) { const xx = bx + 70 + ((i * 37 + ph * 30) % (w - bx - 70)), yy = h / 2 + (i % 2 ? -1 : 1) * (18 + (i * 13) % 40), r = clamp(4 + wake / 40, 4, 22) * (0.6 + 0.4 * ((i * 7) % 5) / 5); s += `<path d="M${xx - r} ${yy}a${r} ${r} 0 1 1 ${r} ${r}" fill="none" stroke="var(--t-cold)" stroke-width="2" opacity=".75"/>`; }
    /* boat (points left) */
    s += `<path d="M${bx - 90} ${h / 2}Q${bx - 60} ${h / 2 - 24} ${bx + 40} ${h / 2 - 20}L${bx + 40} ${h / 2 + 20}Q${bx - 60} ${h / 2 + 24} ${bx - 90} ${h / 2}Z" fill="var(--surface)" class="ink" stroke-width="2"/>`;
    const sw = Math.sin(ph * Math.PI * 2 * (0.4 + dv / 3)) * 0.5, bl = 10 + S.oar * 2.6;
    [-1, 1].forEach(sd => { const ax = bx - 10, ay = h / 2 + sd * 18, ex = ax + 70 * Math.cos(sw), ey = ay + sd * 60; s += `<line x1="${ax}" y1="${ay}" x2="${ex}" y2="${ey}" class="ink" stroke-width="3"/><ellipse cx="${ex}" cy="${ey}" rx="${bl / 2.2}" ry="${bl / 1.3}" fill="var(--s-ink-2)" transform="rotate(${sw * 30} ${ex} ${ey})"/>`; });
    s += `<text x="14" y="24">← boat 2.0 m/s</text><text x="14" y="${h - 12}" style="fill:var(--t-cold)">wake energy ${fmt(wake)} W</text>`;
    pic.innerHTML = svgC(w, h, s, `Boat with oars. Wake energy ${fmt(wake)} watts.`);
    bars.innerHTML = `<div class="bud-lab"><div style="flex:${ep} 1 0"><b>${pct(ep)}</b><span class="tx">moves the boat</span></div><div style="flex:${1 - ep} 1 0"><b>${pct(1 - ep)}</b><span class="tx">left in the water</span></div></div><div class="bl"><div class="sg t" style="flex:${ep} 1 0"></div><div class="sg w" style="flex:${1 - ep} 1 0"></div></div>`;
    out.innerHTML = `Water pushed back at <b>${fmt(dv, 2)} m/s</b> relative to the boat. Same push of ${Th} N either way, but ${S.oar < 3 ? 'the spoon wastes most of your effort in swirls.' : S.oar > 8 ? 'the big oar leaves the water almost calm.' : 'a bigger oar would leave calmer water.'}`;
  };
  bindSsl(el, S, { oar: v => fmt(v * 6) + ' kg/s' }, () => draw(performance.now()));
  draw(0); let last = 0; anim(el, t => { if (moving() && t - last > 40) { last = t; draw(t); } }); onResize(el, () => draw(0));
  const p = D_.createElement('p'); p.className = 'prose'; p.style.marginTop = '12px'; p.innerHTML = 'Fuel economy is two steps: how well the engine turns fuel into motion of the machinery (<b>thermal</b>), and how well the wheels, or the jet, turn that into pushing (<b>propulsive</b>). The oar is the second step.'; el.appendChild(p);
};

/* c4: pick the engine for the job */
TOYS.jobs = (el) => {
  const ENG = [['A', 'Small turbojet', 880, 30, 'turbojet'], ['B', 'Low-bypass fighter engine', 560, 24, 'fighter'], ['C', 'Bypass ratio 4 business jet engine', 260, 19.5, 'bizjet'], ['D', 'Bypass ratio 11 airliner engine', 110, 15.6, 'airliner']];
  const JOBS = [['fighter', 'Fighter dash', 'B', 'A fighter must be small for its thrust: high specific thrust. It pays in fuel, and it accepts that.'], ['airliner', 'Long-haul airliner', 'D', 'Twelve hours in the air: every milligram per newton second matters. Big fan, slow jet, low TSFC.'], ['turbojet', 'Cruise missile', 'A', 'It flies once, must be tiny and cheap. A small turbojet does the job; its fuel bill hardly matters.'], ['bizjet', 'Business jet', 'C', 'A middle path: a moderate fan that still fits under a small wing and climbs fast.']];
  let sel = null; const ans = {};
  el.innerHTML = cardH('Pick the engine for the job', 'Tap a job, then tap the engine that suits it. Each engine is a dot: right is a harder thrown jet, down is less fuel per unit thrust.', `<div class="row jb">${JOBS.map(j => `<button type="button" class="chip" data-j="${j[0]}">${j[1]}</button>`).join('')}</div><div class="pic" style="margin-top:8px"></div><div class="row eb">${ENG.map(e => `<button type="button" class="btn-os" data-e="${e[0]}"><b>${e[0]}</b> ${e[1]}</button>`).join('')}</div><p class="out" aria-live="polite">Start by tapping a job.</p><div class="won"></div>`);
  const pic = el.querySelector('.pic'), out = el.querySelector('.out');
  const draw = () => {
    const w = cw(el), h = 240, c = CH(w, h, { x: [0, 1000], y: [12, 34], xt: [0, 250, 500, 750, 1000], yt: [15, 20, 25, 30], xl: 'specific thrust (N s/kg) →', yl: 'TSFC (mg/N s)' });
    let s = c.frame() + `<text x="${c.sx(30)}" y="${c.sy(13) - 6}" class="tl">better: small and frugal is not on offer</text>`;
    ENG.forEach(e => { const x = c.sx(e[2]), y = c.sy(e[3]), done = Object.values(ans).includes(e[0]); s += `<g class="edot" data-e="${e[0]}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="22" fill="transparent"/><circle cx="${x}" cy="${y}" r="9" class="${done ? 'okf' : 'acc'}"/><text x="${x + 14}" y="${y - 10}" class="lbl" style="font-weight:600">${e[0]}</text></g>`; });
    pic.innerHTML = svgC(w, h, s, 'Four engines on the specific thrust and TSFC plane.');
    $$('.edot', pic).forEach(g => g.addEventListener('click', () => pick(g.dataset.e)));
    $$('.jb button', el).forEach(b => { b.setAttribute('aria-pressed', b.dataset.j === sel ? 'true' : 'false'); b.innerHTML = (ans[b.dataset.j] ? ico('tick') : '') + JOBS.find(j => j[0] === b.dataset.j)[1]; });
  };
  const pick = e => {
    if (!sel) { out.innerHTML = 'First tap a job above.'; return; }
    const j = JOBS.find(q => q[0] === sel), E = ENG.find(q => q[0] === e);
    if (j[2] === e) { ans[sel] = e; out.innerHTML = `<b style="color:var(--t-ok)">Yes.</b> ${j[3]}`; sel = null; }
    else out.innerHTML = `<b style="color:var(--t-bad)">Not quite.</b> Engine ${e} (${E[1].toLowerCase()}) has specific thrust about ${E[2]} and TSFC about ${E[3]}. ${E[2] < 300 && j[0] !== 'airliner' && j[0] !== 'bizjet' ? 'It is far too big for the thrust this job needs.' : E[3] > 22 && (j[0] === 'airliner' || j[0] === 'bizjet') ? 'Its fuel bill would empty the tanks long before the destination.' : 'Think about what this job values most: size or fuel.'}`;
    draw(); if (Object.keys(ans).length === 4) won(el, 'Four for four. No engine is best: each job picks a point on the same trade-off.');
  };
  $$('.jb button', el).forEach(b => b.addEventListener('click', () => { sel = b.dataset.j; out.innerHTML = `Which engine for the <b>${JOBS.find(j => j[0] === sel)[1].toLowerCase()}</b>?`; draw(); }));
  $$('.eb button', el).forEach(b => b.addEventListener('click', () => pick(b.dataset.e)));
  draw(); onResize(el, draw);
};

/* c5: the stage stacker */
TOYS.stacker = (el) => {
  const S = { n: 10 }; const eta = 0.9, rc = 1.4, kc = 0.4 / 1.4, kt = 0.333 / 1.333, rt = 1.4;
  el.innerHTML = cardH('The stage stacker', 'Every stage, up or down, is 90% efficient. Add stages and watch the whole machine.', `<div class="pic"></div>${ssl('n', 'Number of stages', 1, 16, 1, S.n)}<div class="kv"></div><p class="out"></p>`);
  const pic = el.querySelector('.pic'), kv = el.querySelector('.kv'), out = el.querySelector('.out');
  const calc = n => { let Tc = 1, Tt = 1; for (let i = 0; i < n; i++) { Tc *= 1 + (Math.pow(rc, kc) - 1) / eta; Tt *= 1 - eta * (1 - Math.pow(rt, -kt)); } const PRc = Math.pow(rc, n), PRt = Math.pow(rt, n); return { PRc, PRt, ec: (Math.pow(PRc, kc) - 1) / (Tc - 1), et: (1 - Tt) / (1 - Math.pow(PRt, -kt)) }; };
  const draw = () => {
    const r = calc(S.n), w = cw(el), h = 170, sw = Math.min(26, (w / 2 - 40) / S.n);
    let s = `<text x="10" y="18" class="tl">${w < 520 ? 'compressor' : 'compressor: each step up'}</text><text x="${w / 2 + 10}" y="18" class="tl">${w < 520 ? 'turbine' : 'turbine: each step down'}</text>`;
    for (let i = 0; i < S.n; i++) { const hh = 14 + i * (110 / S.n); s += `<rect x="${10 + i * sw}" y="${150 - hh}" width="${sw - 2}" height="${hh}" rx="2" fill="${ramp(300 + i * 30)}" opacity=".85"/>`; const h2 = 124 - i * (110 / S.n); s += `<rect x="${w / 2 + 10 + i * sw}" y="${150 - h2}" width="${sw - 2}" height="${h2}" rx="2" fill="${ramp(1500 - i * 50)}" opacity=".85"/>`; }
    pic.innerHTML = svgC(w, h, s, `Compressor overall efficiency ${pct(r.ec, 1)}, turbine ${pct(r.et, 1)}.`);
    kv.innerHTML = `<div><div class="v">${fmt(r.PRc, 1)}</div><div class="l">compressor pressure ratio</div></div><div><div class="v ${r.ec < 0.88 ? 'badc' : ''}">${pct(r.ec, 1)}</div><div class="l">compressor, whole machine</div></div><div><div class="v">${fmt(r.PRt, 1)}</div><div class="l">turbine pressure ratio</div></div><div><div class="v okc">${pct(r.et, 1)}</div><div class="l">turbine, whole machine</div></div>`;
    out.innerHTML = S.n > 3 ? 'Friction in an early compressor stage leaves the air hotter, and hot air is harder to squeeze, so later stages pay for earlier sins. In a turbine the leftover heat can still do work in the next stage.' : 'Add stages and compare the two machines.';
  };
  bindSsl(el, S, { n: v => fmt(v) }, draw); draw(); onResize(el, draw);
};

/* c6: three dials, three walls (drives the stage engine) */
TOYS.walls = (el) => {
  ST.autoCool = true; recompute(false);
  el.innerHTML = cardH('Three dials, three walls', 'These sliders move the engine on the stage. Push each one until it hits its wall. Cooling air follows turbine temperature automatically.', `<div class="dk wl">${['BPR', 'OPR', 'T4'].map(k => sliderHTML(k, { sfx: '-w' })).join('')}</div><div class="walls" style="display:flex;flex-direction:column;gap:8px;margin-top:10px"></div>`);
  ['BPR', 'OPR', 'T4'].forEach(k => bindSlider(el, k, '-w'));
  const W = el.querySelector('.walls'); let toT3 = null, key = '';
  const paint = () => {
    const d = ST.d; if (!d) return;
    const k2 = [ST.inp.BPR, ST.inp.OPR, ST.inp.T4].join('|');
    if (k2 !== key && (!d.bad || d.bad === 'brake')) { key = k2; const q = safe('walls', () => CYC.offDesign(d, 0, 0, CYC.T4lim(d, 'to'), { dT: 15 })); toT3 = q && !q.bad ? q.T3 : null; }
    const cool = ST.inp.cool, p = ST.prof, Dm = d.F > 0 ? d.Dfan * Math.sqrt(26000 / d.F) : null;
    const g = (lab, v, f, txt, st) => `<div class="gauge"><span>${lab}</span><div class="bar"><i style="left:0;width:${(clamp(f, 0, 1) * 100).toFixed(1)}%;background:${st === 'b' ? 'var(--t-bad)' : st === 'w' ? 'var(--t-warn)' : 'var(--t-ok)'}"></i></div><span class="v">${v}</span></div><p class="cs" style="margin:-4px 0 4px">${st ? ico(st === 'b' ? 'warn' : 'info') : ''} ${txt}</p>`;
    let h = g('Metal', pct(cool, 0) + ' air', cool / 0.22, cool > 0.17 ? 'Wall: above about 1,900 K the cooling air climbs steeply and eats the gain.' : 'Cooling air taken from the compressor to keep turbine blades alive.', cool > 0.17 ? 'b' : cool > 0.12 ? 'w' : '');
    h += g('Compressor exit', toT3 ? fmt(toT3) + ' K' : '–', toT3 ? (toT3 - 500) / 600 : 0, toT3 > 1000 ? 'Wall: above about 1,000 K at a hot take-off the last discs run out of strength.' : `T3 at a hot-day take-off. Last blades about ${fmt(p ? p.bladeMM : 0)} mm tall${p && p.bladeMM < 15 ? ': tiny, and tiny blades leak.' : '.'}`, toT3 > 1000 ? 'b' : (p && p.bladeMM < 15) || toT3 > 950 ? 'w' : '');
    h += d.bad === 'core' ? g('Fan size', '–', 1, 'Wall: the core has run out of energy to drive a fan this big.', 'b') : g('Fan size', Dm ? fmt(Dm, 2) + ' m' : '–', Dm ? (Dm - 1) / 1.4 : 0, Dm > 2.1 ? 'Wall: over about 2.1 m it no longer fits under a single-aisle wing.' : 'Fan diameter for the same cruise thrust as the CFM56-like engine.', Dm > 2.1 ? 'b' : Dm > 1.95 ? 'w' : '');
    W.innerHTML = h;
  };
  bus.on('engine', () => { if (el.isConnected) paint(); }); paint();
};

/* c12: be the solver */
TOYS.solver = (el) => {
  const d0 = CYC.design(CYC.preset('cfm')), c = d0.c, ea = 0.4 / 1.4;
  const Pf = x => d0.W * CYC.K.CPA * d0.T2 * (Math.pow(x, ea / c.ep_f) - 1) / 1e6;
  const Pt = Pf(d0.FPR);
  const r = x => (Pt - Pf(x)) / Pt;
  const S = { x: 1.3 }; let tries = 0, done = false, nw = null;
  el.innerHTML = cardH('Be the solver', 'The engine is at cruise. The LP turbine gives a fixed power, set by its two choked throats. Find the fan pressure ratio where the fan uses exactly that power.', `<div class="pic"></div>${ssl('x', 'Your guess: fan pressure ratio', 1.15, 2.2, 0.005, S.x)}<div class="row"><button type="button" class="btn-os nwt">${ico('play')}Let Newton do it</button><span class="cs att" style="margin:0"></span></div><p class="out"></p><div class="won"></div>`);
  const pic = el.querySelector('.pic'), out = el.querySelector('.out');
  const draw = () => {
    const w = cw(el), h = 250, C = CH(w, h, { t: 32, ylAbove: 1, x: [1.15, 2.2], y: [-0.6, 0.6], xt: [1.2, 1.4, 1.6, 1.8, 2.0, 2.2], yt: [-0.5, 0, 0.5], yf: v => (v > 0 ? '+' : '') + fmt(v * 100) + '%', xf: v => fmt(v, 1), xl: 'fan pressure ratio guess', yl: 'turbine minus fan power' });
    let s = C.frame(); const pts = []; for (let x = 1.15; x <= 2.2; x += 0.02) pts.push([C.sx(x), C.sy(clamp(r(x), -0.6, 0.6))]);
    s += `<path d="${pD(pts)}" fill="none" stroke="var(--s-ink-2)" stroke-width="2"/><line x1="${C.L}" y1="${C.sy(0)}" x2="${C.L + C.pw}" y2="${C.sy(0)}" stroke="var(--t-ok)" stroke-dasharray="4 4"/>`;
    if (nw) nw.pts.slice(0, nw.k + 1).forEach((q, i) => { s += `<circle cx="${C.sx(q)}" cy="${C.sy(clamp(r(q), -0.6, 0.6))}" r="6" fill="var(--t-cold)"/><text x="${C.sx(q) + 8}" y="${C.sy(clamp(r(q), -0.6, 0.6)) - 8}">${i + 1}</text>`; if (i < nw.k) { const nx = nw.pts[i + 1]; s += `<line x1="${C.sx(q)}" y1="${C.sy(clamp(r(q), -.6, .6))}" x2="${C.sx(nx)}" y2="${C.sy(0)}" stroke="var(--t-cold)" stroke-dasharray="3 3"/>`; } });
    const rv = r(S.x);
    s += `<line x1="${C.sx(S.x)}" y1="${C.sy(0)}" x2="${C.sx(S.x)}" y2="${C.sy(clamp(rv, -0.6, 0.6))}" stroke="${Math.abs(rv) < 0.005 ? 'var(--t-ok)' : 'var(--accent)'}" stroke-width="3" stroke-linecap="round"/>`;
    s += `<circle cx="${C.sx(S.x)}" cy="${C.sy(clamp(r(S.x), -0.6, 0.6))}" r="8" class="acc"/>`;
    pic.innerHTML = svgC(w, h, s, 'Residual: turbine minus fan power against the fan pressure ratio guess.');
    out.innerHTML = `LP shaft: turbine ${fmt(Pt, 2)} MW, fan ${fmt(Pf(S.x), 2)} MW. Residual <b>${rv >= 0 ? '+' : ''}${fmt(rv * 100, 1)}%</b>${Math.abs(rv) < 0.005 ? ': balanced.' : rv > 0 ? ': the turbine has power to spare, so the fan would speed up. Push harder.' : ': the fan wants more than the turbine gives. Ease off.'}`;
    el.querySelector('.att').textContent = tries ? `Attempts: ${tries}` : '';
  };
  bindSsl(el, S, { x: v => fmt(v, 3) }, draw);
  el.addEventListener('settle', () => { tries++; if (Math.abs(r(S.x)) < 0.005 && !done) { done = true; markTry('c12'); won(el, `Balanced in ${tries} attempts. Now watch Newton: every cycle tool is this, components that each know their own physics, and a solver that adjusts the unknowns until every shaft and every throat agrees.`); } draw(); });
  el.querySelector('.nwt').addEventListener('click', () => {
    const pts = [1.3]; for (let i = 0; i < 6; i++) { const x = pts[i], h_ = 1e-4, dr = (r(x + h_) - r(x - h_)) / (2 * h_); const n = clamp(x - r(x) / dr, 1.15, 2.2); pts.push(n); if (Math.abs(r(n)) < 1e-5) break; }
    nw = { pts, k: 0 }; const stp = () => { draw(); if (nw.k < pts.length - 1) { nw.k++; setTimeout(stp, moving() ? 600 : 0); } else out.innerHTML += ` Newton needed <b>${pts.length - 1}</b> steps.`; }; stp();
  });
  draw(); onResize(el, draw);
};

/* c7: the tandem and the gate */
TOYS.tandem = (el) => {
  const S = { fuel: 60 }; let ang = 0;
  el.innerHTML = cardH('The tandem and the gate', 'A compressor and a turbine on one shaft, and a narrow gate: the turbine nozzle throat. Add fuel.', `<div class="pic"></div>${ssl('fuel', 'Fuel', 0, 100, 1, S.fuel)}<div class="row cons"></div><p class="out"></p>`);
  const pic = el.querySelector('.pic'), out = el.querySelector('.out');
  const st = () => MAP.steady(0.62 + 0.38 * S.fuel / 100, {});
  const draw = () => {
    const s0 = st(); if (!s0) return; const w = cw(el), h = 170, cx1 = w * 0.2, cx2 = w * 0.72, cy = 86, R = 44;
    const cog = (cx, a, col, lab) => { let p = ''; for (let i = 0; i < 10; i++) { const t = a + i * Math.PI / 5; p += `<line x1="${cx + Math.cos(t) * (R - 14)}" y1="${cy + Math.sin(t) * (R - 14)}" x2="${cx + Math.cos(t) * R}" y2="${cy + Math.sin(t) * R}" stroke="${col}" stroke-width="7" stroke-linecap="round"/>`; } return p + `<circle cx="${cx}" cy="${cy}" r="${R - 12}" fill="none" stroke="${col}" stroke-width="3"/><text x="${cx}" y="${cy + R + 22}" text-anchor="middle" class="lbl">${lab}</text>`; };
    let s = `<line x1="${cx1}" y1="${cy}" x2="${cx2}" y2="${cy}" stroke="var(--s-ink-3)" stroke-width="5"/>`;
    s += `<path d="M${cx1 + R} ${cy - 30}H${cx2 - R - 30}L${cx2 - R - 8} ${cy - 10}V${cy + 10}L${cx2 - R - 30} ${cy + 30}H${cx1 + R}" fill="${ramp(s0.T4)}" opacity=".35"/><rect x="${cx2 - R - 12}" y="${cy - 10}" width="6" height="20" fill="${ramp(s0.T4)}"/>`;
    s += cog(cx1, ang, 'var(--t-cold)', 'compressor') + cog(cx2, ang, 'var(--t-hot)', 'turbine');
    s += `<text x="${cx2 - R - 20}" y="${cy - 40}" text-anchor="middle">gate (choked)</text>`;
    pic.innerHTML = svgC(w, h, s, 'Compressor and turbine on one shaft with a choked gate between them.');
    el.querySelector('.cons').innerHTML = ['Same speed: one shaft', 'Same flow: in = out through the gate', 'Power: turbine gives what the compressor takes'].map(t => `<span class="chip" style="min-height:36px">${ico('tick')}${t}</span>`).join('');
    out.innerHTML = `Speed <b>${fmt(s0.n * 100)}%</b> · pressure before the gate <b>${fmt(s0.PR, 1)}×</b> · flow <b>${fmt(s0.w * 100)}%</b> · gas at the gate about <b>${fmt(s0.T4)} K</b>. To push hotter, bulkier gas through a fixed hole you need more pressure.`;
  };
  bindSsl(el, S, { fuel: v => fmt(v) + '%' }, draw); draw();
  anim(el, (t, dt) => { if (!moving()) return; const s0 = st(); ang += (dt || 16) / 1000 * 6 * (s0 ? s0.n : 1); if (!draw.l || t - draw.l > 40) { draw.l = t; draw(); } });
  onResize(el, draw);
};

/* c8: the promise line */
TOYS.promise = (el) => {
  const d = CYC.design(CYC.preset('cfm')), lim = CYC.T4lim(d, 'to'), red = CYC.egtRed(d);
  const OAT = []; for (let t = -20; t <= 50; t += 5) OAT.push(t);
  const hw = OAT.map(t => CYC.offDesign(d, 0, 0, lim, { dT: t - 15 }).F / 1e3), Ff = CYC.offDesign(d, 0, 0, lim, { dT: 15 }).F / 1e3;
  const pr = hw.map(f => Math.min(f, Ff)); const S = { t: 15 }; const cache = {};
  const egt = t => { const k = Math.round(t); if (!(k in cache)) { const T4 = k >= 30 ? lim : CYC.rate(d, 0, 0, k - 15, 'to'); cache[k] = CYC.offDesign(d, 0, 0, T4, { dT: k - 15 }).T45; } return cache[k]; };
  el.innerHTML = cardH('The promise line', 'Take-off thrust against outside air temperature at a sea-level runway. Drag the thermometer.', `<div class="pic"></div>${ssl('t', 'Outside air', -20, 50, 1, S.t)}<div class="gauge egt"></div><p class="out"></p>`);
  const pic = el.querySelector('.pic'), out = el.querySelector('.out');
  const draw = () => {
    const w = cw(el), h = 250, C = CH(w, h, { x: [-20, 50], y: [90, 150], xt: [-20, 0, 15, 30, 50], yt: [100, 120, 140], xl: 'outside air (°C)', yl: 'take-off thrust (kN)' });
    let s = C.frame();
    s += `<path d="${pD(OAT.map((t, i) => [C.sx(t), C.sy(hw[i])]))}" fill="none" stroke="var(--s-ink-3)" stroke-width="2" stroke-dasharray="6 5"/>${(() => { const j = Math.max(0, hw.findIndex(v => v <= 146)), lb = w < 480 ? 'hardware could give' : 'what the hardware could give', tx = Math.min(C.sx(OAT[j]) + 6, w - lb.length * 8.4 - 4); return `<text x="${tx}" y="${Math.max(C.T + 34, C.sy(hw[j]) - 10)}">${lb}</text>`; })()}`;
    s += `<path d="${pD(OAT.map((t, i) => [C.sx(t), C.sy(pr[i])]))}" fill="none" stroke="var(--accent)" stroke-width="3"/><text x="${C.sx(-18)}" y="${C.sy(Ff) + 20}" style="fill:var(--s-accent-text)">what is promised</text>`;
    s += `<circle cx="${C.sx(30)}" cy="${C.sy(Ff)}" r="5" class="lbl"/><text x="${C.sx(30) + 160 > w ? C.sx(30) - 8 : C.sx(30) + 8}" y="${C.sy(Ff) - 10}" text-anchor="${C.sx(30) + 160 > w ? 'end' : 'start'}">corner point, 30 °C</text>`;
    const i = (S.t + 20) / 5, a = Math.floor(clamp(i, 0, OAT.length - 2)), u = i - a, fh = lerp(hw[a], hw[a + 1], u), fp = Math.min(fh, Ff);
    s += `<line x1="${C.sx(S.t)}" y1="${C.T}" x2="${C.sx(S.t)}" y2="${C.T + C.ph}" stroke="var(--t-hot)" stroke-width="2"/><circle cx="${C.sx(S.t)}" cy="${C.sy(fp)}" r="8" class="acc"/>`;
    pic.innerHTML = svgC(w, h, s, `At ${S.t} degrees the promised thrust is ${fmt(fp, 1)} kilonewtons.`);
    const e = egt(S.t), m = red - e;
    el.querySelector('.egt').innerHTML = `<span>EGT margin</span><div class="bar"><i style="left:0;width:${(clamp(e / red, 0, 1) * 100).toFixed(1)}%;background:${m < 5 ? 'var(--t-bad)' : m < 40 ? 'var(--t-warn)' : 'var(--t-ok)'}"></i></div><span class="v">${fmt(m)} K left</span>`;
    out.innerHTML = S.t < 30 ? `The hardware could give <b>${fmt(fh, 1)} kN</b>, ${fmt((fh / fp - 1) * 100)}% more than the <b>${fmt(fp, 1)} kN</b> promised. The engine holds back on purpose: running cooler on cool days is what makes turbine blades last.` : `Past the corner point the engine is at its temperature limit. Thrust now falls: <b>${fmt(fp, 1)} kN</b>.`;
  };
  bindSsl(el, S, { t: v => fmt(v) + ' °C' }, draw); draw(); onResize(el, draw);
};

/* c9: the hike */
TOYS.hike = (el) => {
  const S = { D: 40 }; let better = false; const m0 = 80, c0 = 0.006;
  const need = (D, c) => m0 * (Math.exp(c * D) - 1);
  el.innerHTML = cardH('The hike', 'Each kilometre, you drink water in proportion to everything you carry, including the water. Lengthen the trail.', `<div class="pic"></div>${ssl('D', 'Trail length', 5, 150, 5, S.D)}<button type="button" class="toggle bt" aria-pressed="false"><span class="tg"></span>Better engine: 1% less water per km per kg</button><p class="out"></p>`);
  const pic = el.querySelector('.pic'), out = el.querySelector('.out');
  const draw = () => {
    const c = better ? c0 * 0.99 : c0, W = need(S.D, c), lin = need(10, c) / 10 * S.D, w = cw(el), h = 130, n = Math.round(W), per = Math.max(1, Math.ceil(n / 60));
    let s = `<line x1="10" y1="100" x2="${w - 10}" y2="100" class="ax"/><g transform="translate(18,52)" stroke="var(--s-ink)" stroke-width="2.5" fill="none"><circle cx="0" cy="-30" r="7"/><path d="M0-23v22M0-1l-8 20M0-1l8 20M0-16l10 10"/><rect x="-14" y="-22" width="10" height="18" rx="3" fill="var(--t-cold)" stroke="none"/></g>`;
    for (let i = 0; i < Math.ceil(n / per); i++) { const x = 44 + (i % 30) * ((w - 60) / 30), y = i < 30 ? 70 : 92; s += `<rect x="${x}" y="${y - 16}" width="7" height="16" rx="2" fill="var(--t-cold)" opacity=".8"/>`; }
    s += `<text x="44" y="124">${per > 1 ? 'each bottle drawn = ' + per + ' kg' : 'each bottle = 1 kg'}</text>`;
    pic.innerHTML = svgC(w, h, s, `${fmt(W, 1)} kilograms of water for ${S.D} kilometres.`);
    const W1 = need(S.D, c0), W2 = need(S.D, c0 * 0.99);
    out.innerHTML = `Water to carry: <b>${fmt(W, 1)} kg</b>. If it grew in step with distance it would be ${fmt(lin, 1)} kg. The extra is water you carry to carry water.${better ? ` The better engine saves <b>${fmt(W1 - W2, 2)} kg</b>, ${fmt((1 - W2 / W1) * 100, 2)}%: more than 1%, because every bottle saved also saves the water that would have carried it.` : ''}`;
  };
  bindSsl(el, S, { D: v => fmt(v) + ' km' }, draw);
  el.querySelector('.bt').addEventListener('click', e => { better = !better; e.currentTarget.setAttribute('aria-pressed', better); draw(); });
  draw(); onResize(el, draw);
};

/* c10: the roundabout */
TOYS.roundabout = (el) => {
  const S = { push: 50 }; let run = null, ang = 0, best = null;
  const grip = w => 30 + 70 * w;       /* slip limit rises as the roundabout speeds up */
  el.innerHTML = cardH('The roundabout', 'Get the heavy roundabout to full speed as fast as you can. Push too hard while it is slow and your feet slip.', `<div class="pic"></div>${ssl('push', 'Push strength', 10, 100, 1, S.push)}<div class="row"><button type="button" class="btn-p go">${ico('play')}Push</button><button type="button" class="btn-os auto">Push just under the slip limit</button></div><p class="out" aria-live="polite"></p><div class="won"></div>`);
  const pic = el.querySelector('.pic'), out = el.querySelector('.out');
  const sim = mode => { let w = 0, t = 0, slips = 0; const tr = []; while (t < 20 && w < 0.95) { const lim = grip(w), p = mode === 'auto' ? lim * 0.95 : S.push; let a; if (p > lim) { slips++; a = 0.01; } else a = p / 100 * 0.35; w = Math.min(1, w + a * 0.05); t += 0.05; tr.push([t, w, p > lim]); } return { t, tr, slips }; };
  const draw = () => {
    const w_ = cw(el), h = 230, cx = 74, cy = 74, R = 58, wv = run ? run.tr[Math.min(run.i, run.tr.length - 1)] : [0, 0, false], slip = !!wv[2];
    /* roundabout seen from slightly above: a deck ellipse, rails turning with it */
    let s = `<ellipse cx="${cx}" cy="${cy + 8}" rx="${R}" ry="${R * 0.42}" fill="var(--s-ink-3)" opacity=".35"/><ellipse cx="${cx}" cy="${cy}" rx="${R}" ry="${R * 0.42}" fill="var(--tile)" class="ink" stroke-width="2"/>`;
    for (let i = 0; i < 6; i++) { const a = ang + i * Math.PI / 3, x = cx + Math.cos(a) * R * 0.86, y = cy + Math.sin(a) * R * 0.36, front = Math.sin(a) > 0; s += `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${i % 2 ? 'var(--t-cold)' : 'var(--accent)'}" stroke-width="3" opacity="${front ? 0.9 : 0.45}"/><line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x.toFixed(1)}" y2="${(y - 22).toFixed(1)}" stroke="var(--s-ink-2)" stroke-width="3" stroke-linecap="round" opacity="${front ? 1 : 0.5}"/>`; }
    s += `<circle cx="${cx}" cy="${cy - 26}" r="5" fill="var(--s-ink-2)"/><line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - 26}" stroke="var(--s-ink-2)" stroke-width="4"/>`;
    /* the pusher: leaning in, feet slide back when the push beats the grip */
    const lean = 10 + S.push / 100 * 14, fx = slip ? 12 + 6 * Math.sin(ang * 9) : 0, col = slip ? 'var(--t-bad)' : 'var(--s-ink)', bx = cx + R + 14, by = cy + 4;
    s += `<g stroke="${col}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="${bx + lean * 0.6}" cy="${by - 40}" r="7" fill="var(--surface)"/><path d="M${bx + lean * 0.45} ${by - 32}L${bx + lean} ${by - 6}"/><path d="M${bx + lean * 0.4} ${by - 26}L${bx - 6} ${by - 20}"/><path d="M${bx + lean} ${by - 6}L${bx + lean + 8 + fx} ${by + 22}M${bx + lean} ${by - 6}L${bx + lean + 22 + fx} ${by + 18}"/></g>`;
    s += `<line x1="${bx - 10}" y1="${by + 24}" x2="${bx + 60}" y2="${by + 24}" stroke="var(--s-ink-3)" stroke-width="2"/>`;
    if (slip) for (let k = 0; k < 3; k++) s += `<line x1="${bx + lean + 24 + fx + k * 6}" y1="${by + 20 - k * 3}" x2="${bx + lean + 36 + fx + k * 8}" y2="${by + 20 - k * 3}" stroke="var(--t-bad)" stroke-width="2" stroke-linecap="round" opacity="${0.8 - k * 0.2}"/>`;
    /* grip dial: needle = push against the slip limit */
    const lim = grip(wv[1]), g = clamp(S.push / lim, 0, 1.5), dcx = 64, dcy = 206, dr = 34, A = u => Math.PI + clamp(u / 1.5, 0, 1) * Math.PI;
    const arc = (u0, u1, c) => { const a0 = A(u0), a1 = A(u1); return `<path d="M${dcx + Math.cos(a0) * dr} ${dcy + Math.sin(a0) * dr}A${dr} ${dr} 0 0 1 ${dcx + Math.cos(a1) * dr} ${dcy + Math.sin(a1) * dr}" fill="none" stroke="${c}" stroke-width="8"/>`; };
    s += arc(0, 0.85, 'var(--t-ok)') + arc(0.85, 1, 'var(--t-warn)') + arc(1, 1.5, 'var(--t-bad)');
    const na = A(g); s += `<line x1="${dcx}" y1="${dcy}" x2="${(dcx + Math.cos(na) * (dr - 4)).toFixed(1)}" y2="${(dcy + Math.sin(na) * (dr - 4)).toFixed(1)}" stroke="var(--s-ink)" stroke-width="3" stroke-linecap="round"/><circle cx="${dcx}" cy="${dcy}" r="4" fill="var(--s-ink)"/>`;
    s += `<text x="${dcx + dr + 10}" y="${dcy - 12}" class="tl">grip</text><text x="${dcx + dr + 10}" y="${dcy + 6}" style="font-size:14px;font-weight:600;fill:${g > 1 ? 'var(--t-bad)' : 'var(--t-ok)'}">${g > 1 ? 'slipping' : fmt((1 - g) * 100) + '% spare'}</text>`;
    const C = CH(Math.max(140, w_ - 200), h, { x: [0, 12], y: [0, 1], xt: [0, 4, 8, 12], yt: [0, 0.5, 1], yf: v => fmt(v * 100) + '%', l: 50, xl: 'time (s)', yl: 'speed' });
    let gg = C.frame(); if (run) { gg += `<path d="${pD(run.tr.slice(0, run.i + 1).map(q => [C.sx(q[0]), C.sy(q[1])]))}" fill="none" stroke="var(--accent)" stroke-width="2.5"/>`; run.tr.slice(0, run.i + 1).forEach(q => { if (q[2]) gg += `<circle cx="${C.sx(q[0])}" cy="${C.sy(q[1])}" r="2.5" class="bad"/>`; }); }
    s += `<g transform="translate(${w_ - Math.max(140, w_ - 200)},0)">${gg}</g>`;
    pic.innerHTML = svgC(w_, h, s, `A roundabout being pushed; grip ${g > 1 ? 'slipping' : fmt((1 - g) * 100) + '% to spare'}; speed against time.`);
  };
  const start = mode => { run = Object.assign(sim(mode), { i: 0, mode }); if (!moving()) run.i = run.tr.length - 1; finish(); };
  const finish = () => { if (!run || run.i < run.tr.length - 1) return; const t = run.t; out.innerHTML = run.t >= 20 ? 'Your feet kept slipping. The roundabout never got going. Try a gentler push.' : `Full speed in <b>${fmt(t, 1)} s</b>${run.slips ? `, with ${run.slips} slipping moments (red dots)` : ', no slips'}.`; if (run.mode === 'auto') won(el, `Pushing just under the slip limit all the way: ${fmt(t, 1)} s. That is an acceleration schedule. The engine's fuel limiter does exactly this.`); best = best == null ? t : Math.min(best, t); draw(); };
  el.querySelector('.go').addEventListener('click', () => start('man'));
  el.querySelector('.auto').addEventListener('click', () => start('auto'));
  bindSsl(el, S, { push: v => fmt(v) }, draw);
  anim(el, (t, dt) => { if (run && run.i < run.tr.length - 1) { run.i = Math.min(run.tr.length - 1, run.i + Math.max(1, Math.round((dt || 16) / 50))); finish(); } const wv = run ? run.tr[Math.min(run.i, run.tr.length - 1)][1] : 0; if (moving()) ang += (dt || 16) / 1000 * wv * 5; if (moving() || (run && run.i < run.tr.length)) { if (!draw.l || t - draw.l > 40) { draw.l = t; draw(); } } });
  draw(); onResize(el, draw);
};

/* c11: the patient chart */
TOYS.patient = (el) => {
  const P = [{ q: 'Patient A', v: [['Temperature', 1], ['Pulse', 1], ['Blood pressure', 0]], o: ['Fever from an infection', 'Dehydration', 'High blood pressure'], a: 0, x: 'Temperature and pulse rise together, pressure steady: the body is fighting an infection.' },
    { q: 'Patient B', v: [['Temperature', 0], ['Pulse', 1], ['Blood pressure', -1]], o: ['Fever from an infection', 'Dehydration', 'High blood pressure'], a: 1, x: 'A fast pulse with low pressure: the heart is working harder to move less fluid.' },
    { q: 'Engine 1', v: [['EGT', 1], ['N2 (core speed)', 1], ['Fuel flow', 0]], o: ['Dirty HP compressor', 'Worn HP turbine', 'Eroded fan'], a: 0, x: 'A dirty compressor needs more work: the core spins faster and runs hotter for the same fan speed.' },
    { q: 'Engine 2', v: [['EGT', 1], ['N2 (core speed)', -1], ['Fuel flow', 0]], o: ['Dirty HP compressor', 'Worn HP turbine', 'Eroded fan'], a: 1, x: 'A worn turbine gives less push to the core: it slows, and the gas leaves hotter.' },
    { q: 'Engine 3', v: [['EGT', -0.4], ['N2 (core speed)', -0.3], ['Fuel flow', -1]], o: ['Dirty HP compressor', 'Worn HP turbine', 'Eroded fan'], a: 2, x: 'An eroded fan absorbs less power at the same speed: fuel flow falls. Thrust falls too, even though N1 looks fine.' }];
  let i = 0;
  el.innerHTML = cardH('The patient chart', 'A doctor never trusts one reading. Match the pattern to the illness, then do the same for engines.', `<div class="pt"></div><div class="won"></div>`);
  const pt = el.querySelector('.pt');
  const draw = () => {
    const c = P[i];
    pt.innerHTML = `<p class="ey" style="margin:4px 0 8px">${c.q} · ${i + 1} of ${P.length}</p>${c.v.map(v => `<div class="gauge"><span>${v[0]}</span><div class="bar"><span class="z"></span><i style="${v[1] >= 0 ? 'left:50%' : 'right:50%'};width:${Math.abs(v[1]) * 45}%;background:${v[1] > 0 ? 'var(--t-hot)' : 'var(--t-cold)'}"></i></div><span class="v">${v[1] > 0.5 ? ico('up') + ' up' : v[1] < -0.5 ? ico('down') + ' down' : v[1] > 0 ? 'slightly up' : v[1] < 0 ? 'slightly down' : 'steady'}</span></div>`).join('')}<div class="opts" style="margin-top:10px">${c.o.map((o, j) => `<button type="button" class="opt" data-j="${j}">${o}</button>`).join('')}</div><p class="out" aria-live="polite"></p>`;
    $$('.opt', pt).forEach(b => b.addEventListener('click', () => {
      const j = +b.dataset.j, ok = j === c.a; b.classList.add(ok ? 'ok' : 'no'); b.insertAdjacentHTML('afterbegin', ico(ok ? 'tick' : 'cross'));
      const o = pt.querySelector('.out'); o.innerHTML = (ok ? '<b style="color:var(--t-ok)">Right.</b> ' : '<b style="color:var(--t-bad)">Not this one.</b> ') + (ok ? c.x : 'Look at which readings move together, and which way.');
      if (ok) { $$('.opt', pt).forEach(x => x.disabled = true); if (i < P.length - 1) { o.innerHTML += ` <button type="button" class="slnk nx">Next ${ico('chev')}</button>`; o.querySelector('.nx').addEventListener('click', () => { i++; draw(); }); } else won(el, 'Same skill, different body. Gas path analysis is this, done with arithmetic.'); }
    }));
  };
  draw();
};

/* c13: one mission, two engines, or one that changes */
TOYS.fighter = (el) => {
  const LEGS = [['Take-off', 300, 300, 'Take-off'], ['Cruise out 900 km', 2600, 2000, 'Cruise out'], ['Supersonic dash', 900, 2400, 'Dash'], ['Loiter', 1500, 1150, 'Loiter'], ['Return', 2600, 2000, 'Return']];
  const CAP = 8000, RES = 800; let eng = 'sport', pick = LEGS.map(() => 'open'), fly = null, prog = 0;
  el.innerHTML = cardH('One mission, two engines', 'Fly the mission and land with at least 800 kg of fuel in reserve. Choose an engine, then press Fly.', `<div class="row">${seg(LAY.cls === 'phone' ? [['sport', 'Sport'], ['eco', 'Eco'], ['adapt', 'Adaptive']] : [['sport', 'Sport: low bypass'], ['eco', 'Eco: moderate bypass'], ['adapt', 'Adaptive']], 'sport', 'fe')}</div><div class="pic" style="margin-top:10px"></div><div class="row lgs" style="margin-top:4px"></div><div class="gauge fuel" style="margin-top:8px"></div><div class="row"><button type="button" class="btn-os fly">${ico('play')}Fly the mission</button></div><p class="out" aria-live="polite"></p><div class="won"></div>`);
  const pic = el.querySelector('.pic');
  const plan = () => { let slow = false; const legs = LEGS.map((L, i) => { const mode = eng === 'adapt' ? (pick[i] === 'open' ? 'eco' : 'sport') : eng; let f = mode === 'sport' ? L[1] : L[2]; if (eng === 'adapt') f *= 1.03; if (i === 2 && mode === 'eco') slow = true; return { f, mode }; }); return { legs, used: legs.reduce((a, q) => a + q.f, 0), slow }; };
  const route = w => {
    const x0 = 34, xa = Math.max(150, w * 0.52), xb = Math.max(210, w * 0.74), xl = Math.min(w - 40, xb + 34), yT = 46, yB = 112;
    const loop = []; for (let k = 0; k <= 24; k++) { const a = Math.PI + k / 24 * Math.PI * 2; loop.push([xl + Math.cos(a) * 22, 74 + Math.sin(a) * 22]); }
    return [[[x0, yB], [x0 + 28, yT + 20]], [[x0 + 28, yT + 20], [x0 + 60, yT], [xa, yT]], [[xa, yT], [xb, yT]], [[xb, yT]].concat(loop), [[xl - 22, 74], [xb, yB], [x0 + 40, yB], [x0, yB]]];
  };
  const len = pts => { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; };
  const at = (pts, u) => { const L = len(pts) * u; let a = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (a + d >= L) { const k = (L - a) / Math.max(1e-6, d); return [lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k), Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0])]; } a += d; } const n = pts.length; return [pts[n - 1][0], pts[n - 1][1], Math.atan2(pts[n - 1][1] - pts[n - 2][1], pts[n - 1][0] - pts[n - 2][0])]; };
  const draw = () => {
    const P = plan(), w = cw(el), h = 150, R = route(w);
    let s = `<rect x="${R[0][0][0] - 16}" y="${R[0][0][1] - 4}" width="40" height="8" rx="4" fill="var(--s-ink-3)" opacity=".6"/><text x="${R[0][0][0] - 16}" y="${R[0][0][1] + 26}" class="tl">base</text>`;
    const tg = R[2][1]; s += `<g stroke="var(--t-bad)" stroke-width="2.5"><line x1="${tg[0] - 6}" y1="${tg[1] - 22}" x2="${tg[0] + 6}" y2="${tg[1] - 10}"/><line x1="${tg[0] + 6}" y1="${tg[1] - 22}" x2="${tg[0] - 6}" y2="${tg[1] - 10}"/></g>`;
    R.forEach((pts, i) => { const m = P.legs[i].mode, done = prog > i; s += `<path d="${pD(pts)}" fill="none" stroke="${m === 'sport' ? 'var(--t-hot)' : 'var(--t-cold)'}" stroke-width="${done ? 5 : 3.5}" stroke-linecap="round" stroke-linejoin="round" ${done ? '' : 'stroke-dasharray="1 7"'}/>`; });
    const lab = (i, x, y, a) => `<text x="${x}" y="${y}" text-anchor="${a || 'middle'}" style="font-size:14px;fill:var(--s-ink-2)">${LEGS[i][3]}</text>`;
    s += lab(1, (R[1][1][0] + R[1][2][0]) / 2, R[1][2][1] - 12) + lab(2, (R[2][0][0] + R[2][1][0]) / 2, R[2][0][1] + 24) + lab(4, (R[4][1][0] + R[4][2][0]) / 2, R[4][2][1] + 24);
    { const lc = R[3][7]; s += `<text x="${Math.min(w - 30, lc[0])}" y="${lc[1] - 8}" text-anchor="middle" style="font-size:14px;fill:var(--s-ink-2)">${LEGS[3][3]}</text>`; }
    const li = Math.min(4, Math.floor(prog)), q = prog >= 5 ? at(R[4], 1) : at(R[li], prog - li);
    s += `<g transform="translate(${q[0].toFixed(1)},${q[1].toFixed(1)}) rotate(${(q[2] * 180 / Math.PI).toFixed(1)})"><path d="M11 0L-7-8-4 0-7 8Z" fill="var(--s-ink)" stroke="var(--surface)" stroke-width="1.5"/></g>`;
    pic.innerHTML = svgC(w, h, s, `Mission map: take-off, cruise out, supersonic dash, loiter, return. ${eng} engine.`);
    const lg = el.querySelector('.lgs');
    lg.innerHTML = eng === 'adapt' ? LEGS.map((L, i) => `<button type="button" class="btn-os lg" data-i="${i}" aria-pressed="${pick[i] !== 'open'}" style="height:44px;padding:0 12px">${L[3]}: ${pick[i] === 'open' ? 'eco' : 'sport'}</button>`).join('') : '';
    $$('.lg', lg).forEach(b => b.addEventListener('click', () => { const i = +b.dataset.i; pick[i] = pick[i] === 'open' ? 'closed' : 'open'; prog = 0; fly = null; draw(); }));
    let burnt = 0; P.legs.forEach((g, i) => { burnt += g.f * clamp(prog - i, 0, 1); });
    const shown = fly || prog > 0 ? burnt : 0, left = CAP - shown, endLeft = CAP - P.used, ok = endLeft >= RES && !P.slow;
    el.querySelector('.fuel').innerHTML = `<span>Fuel left</span><div class="bar"><i style="left:0;width:${(clamp(left / CAP, 0, 1) * 100).toFixed(0)}%;background:${left < RES ? 'var(--t-bad)' : 'var(--t-ok)'}"></i><span class="z" style="left:${(RES / CAP * 100).toFixed(1)}%"></span></div><span class="v">${fmt(left)} kg</span>`;
    const legTxt = P.legs.map((g, i) => `${LEGS[i][3]} ${fmt(g.f)}`).join(' · ');
    el.querySelector('.out').innerHTML = (prog < 5 ? `Planned burn, kg: ${legTxt}. ` : '') + (eng === 'sport' ? `Great dash, thirsty cruise: lands with <b>${fmt(endLeft)} kg</b>, under the 800 kg reserve.` : eng === 'eco' ? `Frugal cruise, but the dash is weak: it takes so long on afterburner that it lands with <b>${fmt(endLeft)} kg</b>${P.slow ? ', and arrives late at the target' : ''}.` : `Tap each leg to switch the engine between eco and sport. ${ok ? '' : P.slow ? 'The dash needs sport mode.' : ''} Lands with <b>${fmt(endLeft)} kg</b>.`);
    if (eng === 'adapt' && ok) won(el, 'Mission complete with reserve. The same engine was a frugal airliner on the way out and a fighter for the dash. That is an adaptive cycle.');
  };
  el.querySelector('.fly').addEventListener('click', () => { if (!moving()) { prog = 5; draw(); return; } prog = 0; fly = { t0: performance.now() }; });
  anim(el, t => { if (!fly) return; prog = clamp((t - fly.t0) / 1300, 0, 5); if (prog >= 5) fly = null; if (!draw.l || t - draw.l > 33 || !fly) { draw.l = t; draw(); } });
  bindSeg(el, '.fe', v => { eng = v; prog = 0; fly = null; draw(); }); draw(); onResize(el, draw);
};
