/* ================================================================
   RIG STATE: one plain object written by lessons, read by 3D and 2D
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
const RIG = { layout() {}, screenOf() { return null; }, apply() {}, frame() {}, symHL() {}, celebrate() {}, kind: 'none' };
function rigFor() {
  const r = R0();
  if (S.view === 'intro') { r.pose = APP.intro && APP.intro.phase >= 1 ? 'discFront' : 'overview'; r.sel = 0; r.lens = 'stress'; r.stress = x => .1 + .5 * S.speedV * S.speedV * (1 - .6 * x); r.labels = APP.intro && APP.intro.phase >= 1 ? (LAY.cls === 'phone' ? [] : [{ at: 'bladeMid0', lead: '#pull' }]).concat([{ at: 'bladeTip0', arrow: S.speedV * S.speedV }]) : []; r.aria = 'The spin rig: a bladed disc on a shaft, spinning up. One blade is picked out in orange.'; }
  else if (S.view === 'home') { r.pose = 'overview'; r.sel = 0; r.gear = { show: 1, small: 1, mode: 'star', ratio: 3.06 }; r.oil = .3; r.aria = 'The whole spin rig: gearbox, bearings, bladed disc in its ring, seal, turbine disc, oil lines. Tap a part to open its lesson.'; r.labels = S.labels ? [{ at: 'ring', t: 'Containment ring' }, { at: 'brgF', t: 'Bearing' }, { at: 'turb', t: 'Turbine disc' }, { at: 'gear', t: 'Gearbox' }].slice(0, LAY.cls === 'phone' ? 2 : 4) : []; }
  else if (S.concept) {
    const c = C[S.concept]; r.pose = S.step === 2 && c.engine.pose ? c.engine.pose : c.pose;
    const k = K[S.concept]; if (k && k.rig) safe('rig', () => k.rig(r, S.step));
    if (S.step === 2) { const an = (k && k.anchors) || c.engine.anchors; if (an) r.labels = c.engine.callouts.map((t, i) => ({ at: an[i], t: (i + 1) + '', pin: 1 })).filter(x => x.at); }
  }
  if (r.pose === 'blade' && S.view === 'lesson') r.hold = true;
  if (S.strobe) r.strobe = true;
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
  const list = (R.labels || []).slice(0, 5), s = LAY.safe, used = [];
  const keys = new Set();
  let lines = '';
  list.forEach((L, i) => {
    const p = RIG.screenOf(L.at); const key = 'l' + i; keys.add(key);
    let el = LBL.els[key]; if (!el) { el = D_.createElement('div'); host.appendChild(el); LBL.els[key] = el; }
    if (!p || !isFinite(p.x)) { el.style.display = 'none'; return; }
    if (L.lead) { el.style.display = 'none'; const e = $(L.lead); if (!e || !e.classList.contains('on')) return; const r = e.getBoundingClientRect(); const ax = p.x < r.left ? r.left : p.x > r.right ? r.right : p.x, ay = p.y < r.top ? r.top : p.y > r.bottom ? r.bottom : p.y; lines += `<polyline class="ld" points="${p.x.toFixed(1)},${p.y.toFixed(1)} ${ax.toFixed(1)},${ay.toFixed(1)}"/><circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4"/>`; return; }
    if (L.arrow != null) { el.style.display = 'none'; const q = RIG.screenOf('bladeRoot0'); if (!q) return; let dx = p.x - q.x, dy = p.y - q.y; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d; const len = 14 + 100 * L.arrow, x1 = p.x + dx * (len + 8), y1 = p.y + dy * (len + 8), x0 = p.x + dx * 8, y0 = p.y + dy * 8; if (L.arrow > .01) lines += `<path class="ar" d="M${x0.toFixed(1)},${y0.toFixed(1)}L${x1.toFixed(1)},${y1.toFixed(1)}M${(x1 - dx * 12 - dy * 8).toFixed(1)},${(y1 - dy * 12 + dx * 8).toFixed(1)}L${x1.toFixed(1)},${y1.toFixed(1)}L${(x1 - dx * 12 + dy * 8).toFixed(1)},${(y1 - dy * 12 - dx * 8).toFixed(1)}"/>`; return; }
    if (L.pin) { el.className = 'pin'; el.textContent = L.t; el.style.display = ''; el.style.transform = `translate(${Math.round(p.x)}px,${Math.round(p.y)}px)`; return; }
    el.className = 'lb' + (L.hot ? ' hot' : '') + (L.keep ? ' keep' : ''); if (el.textContent !== L.t) el.textContent = L.t; el.style.display = '';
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
