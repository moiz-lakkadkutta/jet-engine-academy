/* ================================================================
   RIG STATE: one plain object written by lessons, read by 3D and 2D
   ================================================================
   PUBLIC RIG API (same object in 3D and 2D: concepts call RIG.<name>)
     RIG.fleet(lives, cutoffHours)
       lives:  array of 100 numbers (sampled disc lives, hours), or null to clear
       cutoffHours: the retirement flag; discs with life < cutoff drop out and dim
       Draws a 10 x 10 grid of small discs in place of the rotor, tinted by life
       (short = orange/red, long = cool grey-blue). Call again with the same array
       and a new cutoff to move the flag (cheap: no rebuild). Returns
       { n, retired } (retired = discs with life < cutoff). Cleared automatically
       when the learner leaves the concept that called it.
       Example (conceptsC.js): RIG.fleet(this.lives, this.st.flag);  RIG.fleet(null);
   ================================================================ */
const R0 = () => ({
  pose: 'overview', lens: null, disc: 'real', bore: .06, discB: .25, ringOp: .25, ringT: 1, kev: false, sel: -1, iso: false,
  stress: null, bladeStress: null, bricks: 0, nodes: false, stretch: 0,
  vib: null, ghost: false, strobe: false, hold: false,
  whirl: null, shake: 0, oil: 0, oilHot: 0, oilFlow: 1, chips: null, gear: null, gearOpen: false,
  turbHeat: 0, creep: 0, crack: 0, beach: [], fleet: 0, burst: 0, burstRM: false, off: null, hp: false, seal: null,
  thrust: 0, heatShaft: 0, labels: [], tag: '', aria: '', dir: 1, spinMul: 1, damper: false, film: 0, tip: false
});
let R = R0();
/* fleet store shared by both renderers (see RIG.fleet above) */
const FLEET = { lives: null, cut: 0, owner: '', t0: 0, ver: 0, lo: 1, hi: 2 };
function rigFleet(lives, cutoffHours) {
  if (!lives || !lives.length) { const had = !!FLEET.lives; FLEET.lives = null; FLEET.ver++; return { n: 0, retired: 0, cleared: had }; }
  const L = Array.from(lives).slice(0, 100).map(v => +v || 0); while (L.length < 100) L.push(L.length ? L[L.length % Math.max(1, lives.length)] : 1);
  const same = FLEET.lives && FLEET.lives.length === L.length && FLEET.lives.every((v, i) => v === L[i]);
  if (!same) { const pos = L.filter(v => v > 0); FLEET.lo = Math.log(Math.max(1e-6, Math.min.apply(null, pos.length ? pos : [1]))); FLEET.hi = Math.log(Math.max(1e-6, Math.max.apply(null, pos.length ? pos : [2]))); if (FLEET.hi - FLEET.lo < 1e-6) FLEET.hi = FLEET.lo + 1; FLEET.t0 = now(); FLEET.ver++; }
  FLEET.lives = L; FLEET.cut = +cutoffHours || 0; FLEET.owner = fleetOwner();
  return { n: L.length, retired: L.filter(v => v < FLEET.cut).length };
}
const fleetOwner = () => S.view + ':' + (S.concept || '');
/* life -> tint (0 = shortest, 1 = longest on a log scale) */
const FLEET_RAMP = [[0, [255, 42, 26]], [.22, [255, 79, 0]], [.45, [232, 162, 90]], [.7, [150, 156, 166]], [1, [118, 146, 182]]];
const fleetK = v => clamp((Math.log(Math.max(1e-6, v)) - FLEET.lo) / (FLEET.hi - FLEET.lo), 0, 1);
const RIG = { layout() {}, screenOf() { return null; }, apply() {}, frame() {}, symHL() {}, celebrate() {}, fleet: rigFleet, kind: 'none' };
W_.__rig = RIG; // debug/test handle
function rigFor() {
  const r = R0();
  if (S.view === 'intro') { r.pose = APP.intro && APP.intro.phase >= 1 ? 'discFront' : 'overview'; r.sel = 0; r.lens = 'stress'; r.stress = x => .1 + .5 * S.speedV * S.speedV * (1 - .6 * x); r.labels = APP.intro && APP.intro.phase >= 1 ? (LAY.cls === 'phone' ? [] : [{ at: 'bladeMid0', lead: '#pull' }]).concat([{ at: 'bladeTip0', arrow: S.speedV * S.speedV }]) : []; r.aria = 'The spin rig: a bladed disc on a shaft, spinning up. One blade is picked out in orange.'; }
  else if (S.view === 'home') { r.pose = 'overview'; r.sel = 0; r.gear = { show: 1, small: 1, mode: 'star', ratio: 3.06 }; r.oil = .3; r.aria = 'The whole spin rig: gearbox, bearings, bladed disc in its ring, seal, turbine disc, oil lines. Tap a part to open its lesson.'; r.labels = S.labels ? [{ at: 'ring', t: 'Containment ring' }, { at: 'brgF', t: 'Bearing' }, { at: 'turb', t: 'Turbine disc' }, { at: 'gear', t: 'Gearbox' }] : []; if (LAY.cls === 'phone') r.labels.forEach(l => { l.cyc = 1; l.dy = -999; }); }
  else if (S.concept) {
    const c = C[S.concept]; r.pose = S.step === 2 && c.engine.pose ? c.engine.pose : c.pose;
    const k = K[S.concept]; if (k && k.rig) safe('rig', () => k.rig(r, S.step));
    if (S.step === 2) { const an = (k && k.anchors) || c.engine.anchors; if (an) r.labels = c.engine.callouts.map((t, i) => ({ at: an[i], t: (i + 1) + '', pin: 1 })).filter(x => x.at); }
  }
  if (r.pose === 'blade' && S.view === 'lesson') r.hold = true;
  if (S.strobe) r.strobe = true;
  if (FLEET.lives && FLEET.owner !== fleetOwner()) rigFleet(null);
  R = r;
  safe('rig.apply', () => RIG.apply(R));
  const g = $('#gl'), s2 = $('#r2d'); [g, s2].forEach(el => el && el.setAttribute('aria-label', R.aria || 'The spin rig'));
  const t = $('#tag'); if (t) { t.textContent = R.tag || ''; t.classList.toggle('on', !!R.tag); }
}
/* labels: shared by both renderers; anchors resolved through RIG.screenOf */
const LBL = { els: {} };
function drawLabels() {
  const host = $('#lbl'); if (!host) return;
  let svg = $('svg', host); if (!svg) { host.innerHTML = '<svg aria-hidden="true"></svg>'; svg = $('svg', host); }
  let list = (R.labels || []).slice(0, 5); const s = LAY.safe, used = [];
  // phone home: one label at a time, cycling, so the small rig stays visible
  const cyc = list.filter(l => l.cyc); if (cyc.length) list = list.filter(l => !l.cyc).concat([cyc[Math.floor(now() / 3200) % cyc.length]]);
  const keys = new Set();
  let lines = RIG.kind === '3d' && RIG.overlay ? RIG.overlay() : '';
  const VW = LAY.W, VH = LAY.H, M = 8, inX = x => clamp(x, M, VW - M), inY = y => clamp(y, M, VH - M);
  // longest run from (x,y) along unit (dx,dy) that stays on screen
  const reach = (x, y, dx, dy) => Math.min(dx > 1e-6 ? (VW - M - x) / dx : dx < -1e-6 ? (M - x) / dx : 1e9, dy > 1e-6 ? (VH - M - y) / dy : dy < -1e-6 ? (M - y) / dy : 1e9);
  list.forEach((L, i) => {
    const p = RIG.screenOf(L.at); const key = 'l' + i; keys.add(key);
    let el = LBL.els[key]; if (!el) { el = D_.createElement('div'); host.appendChild(el); LBL.els[key] = el; }
    if (!p || !isFinite(p.x)) { el.style.display = 'none'; return; }
    if (L.lead) { el.style.display = 'none'; const e = $(L.lead); if (!e || !e.classList.contains('on')) return; const r = e.getBoundingClientRect(); const ax = inX(p.x < r.left ? r.left : p.x > r.right ? r.right : p.x), ay = inY(p.y < r.top ? r.top : p.y > r.bottom ? r.bottom : p.y); if (p.x < 0 || p.x > VW || p.y < 0 || p.y > VH) return; lines += `<polyline class="ld" points="${p.x.toFixed(1)},${p.y.toFixed(1)} ${ax.toFixed(1)},${ay.toFixed(1)}"/><circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4"/>`; return; }
    if (L.arrow != null) { el.style.display = 'none'; const q = RIG.screenOf('bladeRoot0'); if (!q) return; let dx = p.x - q.x, dy = p.y - q.y; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d; const room = reach(p.x, p.y, dx, dy) - 8 - 4, len = Math.min(14 + 100 * L.arrow, room); if (len < 16) return; const x1 = p.x + dx * (len + 8), y1 = p.y + dy * (len + 8), x0 = p.x + dx * 8, y0 = p.y + dy * 8; if (L.arrow > .01) lines += `<path class="ar" d="M${x0.toFixed(1)},${y0.toFixed(1)}L${x1.toFixed(1)},${y1.toFixed(1)}M${(x1 - dx * 12 - dy * 8).toFixed(1)},${(y1 - dy * 12 + dx * 8).toFixed(1)}L${x1.toFixed(1)},${y1.toFixed(1)}L${(x1 - dx * 12 + dy * 8).toFixed(1)},${(y1 - dy * 12 - dx * 8).toFixed(1)}"/>`; return; }
    if (L.pin) { el.className = 'pin'; el.textContent = L.t; el.style.display = ''; el.style.transform = `translate(${Math.round(p.x)}px,${Math.round(p.y)}px)`; return; }
    el.className = 'lb' + (L.hot ? ' hot' : '') + (L.keep ? ' keep' : ''); const txt = String(L.t).replace(/¼ turn/g, 'a quarter turn').replace(/¼/g, '1/4').replace(/½/g, '1/2'); if (el.textContent !== txt) { el.textContent = txt; if (L.cyc && !S.rm) { el.style.opacity = '0'; requestAnimationFrame(() => requestAnimationFrame(() => { el.style.opacity = ''; })); } } el.style.display = '';
    const w = el.offsetWidth || 120, h = el.offsetHeight || 28;
    let x = p.x + (L.dx != null ? L.dx : 40), y = p.y + (L.dy != null ? L.dy : -46);
    if (x + w > s.x + s.w) x = p.x - 40 - w;
    x = clamp(x, s.x, Math.max(s.x, s.x + s.w - w)); y = clamp(y, s.y, Math.max(s.y, s.y + s.h - h));
    for (let k = 0; k < 6; k++) { const hit = used.find(u => x < u.x + u.w + 6 && x + w + 6 > u.x && y < u.y + u.h + 4 && y + h + 4 > u.y); if (!hit) break; y = hit.y + hit.h + 6; if (y + h > s.y + s.h) y = hit.y - h - 6; }
    used.push({ x, y, w, h });
    el.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
    const ax = x + (x > p.x ? 0 : w), ay = y + h / 2;
    lines += `<polyline points="${p.x.toFixed(1)},${p.y.toFixed(1)} ${ax.toFixed(1)},${ay.toFixed(1)}"/><circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3"/>`;
  });
  Object.keys(LBL.els).forEach(k => { if (!keys.has(k)) { LBL.els[k].remove(); delete LBL.els[k]; } });
  if (svg.dataset.h !== lines) { svg.innerHTML = lines; svg.dataset.h = lines; }
}
/* visual spin: rev/s = 0.15 + 1.6 speed^1.2 */
const SPIN = { a: 0, t: 0 };
function spinStep(dt) {
  const v = S.speedV; const rps = v > .002 ? (.15 * Math.min(1, v * 8) + 1.6 * Math.pow(v, 1.2)) : 0;
  if (S.motion && !S.rm && !R.strobe && !R.hold) SPIN.a = (SPIN.a + dt * rps * 2 * Math.PI * (R.spinMul || 1) * (R.dir || 1)) % (Math.PI * 2000);
  SPIN.rps = rps; SPIN.t += dt;
}
