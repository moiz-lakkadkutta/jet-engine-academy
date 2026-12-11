/* ================================================================
   stage: blade physics state, thermal map, lag, readouts, controls
   ================================================================ */
const MU = 64, MV = 32;
const MAPT = new Float32Array(MU * MV), MAPL = new Float32Array(MU * MV), MAPC = new Float32Array(MU * MV), MAPCL = new Float32Array(MU * MV), MAPK = new Float32Array(MU * MV);
let MAPINFO = { min: 1300, max: 1300, imin: 0, imax: 0 };
let R = null;                                  // active renderer (3D or 2D)
let RENDERERS = [];
/* map u → chord fraction and side (section 4.8 ordering) */
const uToT = u => u < 0.5 ? (1 + Math.cos(Math.PI * u * 2)) / 2 : (1 - Math.cos(Math.PI * (u - 0.5) * 2)) / 2;
const ROWS = [
  { id: 'sh1', u: 0.485, n: 14, shaped: false, side: -1, grp: 'sh' }, { id: 'sh2', u: 0.50, n: 14, shaped: false, side: 0, grp: 'sh' }, { id: 'sh3', u: 0.515, n: 14, shaped: false, side: 1, grp: 'sh' },
  { id: 'ps1', u: 0.40, n: 12, shaped: true, side: -1, grp: 'ps' }, { id: 'ps2', u: 0.27, n: 12, shaped: true, side: -1, grp: 'ps' },
  { id: 'ss', u: 0.60, n: 12, shaped: true, side: 1, grp: 'ss' }, { id: 'te', u: 0.04, n: 10, shaped: true, side: -1, grp: 'te' }];
const holeV = (rw, j) => 0.08 + (j + (rw.grp === 'sh' && rw.side ? 0.5 : 0) + 0.5) * (0.84 / rw.n);
/* spanwise jet footprint: 1 on average over a hole pitch, peaked behind each hole, spreading downstream */
function holeMod(rw, v, xd) {
  const s = 0.84 / rw.n, sig = Math.min(0.45, 0.22 + 0.012 * xd) * s; let d = 1e9;
  for (let j = 0; j < rw.n; j++) d = Math.min(d, Math.abs(v - holeV(rw, j)));
  const g = Math.exp(-(d / sig) * (d / sig)), avg = Math.min(1, sig * 1.7725 / s);
  return 0.45 + 0.55 * g / avg;
}
const FILMM = { sh: 1, ps: 1, ss: 1 };          // per-group blowing multipliers (film tuner)
let SHAPED_BODY = true;
function computeMap() {
  const mdot = bladeFlow(), o = bladeOver();
  const rows = BS.rows, N = rows.length;
  const TcAt = s => { s = clamp(s, 0, 1); const x = s * N - 0.5; const i = clamp(Math.floor(x), 0, N - 1), j = clamp(i + 1, 0, N - 1), k = clamp(x - i, 0, 1); return lerp(rows[i].Tc, rows[j].Tc, k); };
  const hc0 = mdot > 0 ? rows[Math.floor(N / 2)].hc : 0;
  const ribsOn = S.ribs;
  const M = clamp(1.2 * (mdot / 0.0223), 0, 3);
  let mn = 1e9, mx = -1e9, imin = 0, imax = 0;
  for (let j = 0; j < MV; j++) {
    const v = (j + 0.5) / MV, Tg = PHYS.tgProfile(S.Tg, v, 0.06);
    let sumT = 0;
    for (let i = 0; i < MU; i++) {
      const u = (i + 0.5) / MU, t = uToT(u), id = j * MU + i;
      if (mdot <= 0) { MAPT[id] = Tg; MAPC[id] = Tg; MAPK[id] = Tg; sumT += Tg; continue; }
      const hg = 4500 * (0.72 + 0.95 * Math.exp(-Math.pow((u - 0.5) / 0.045, 2)) + 0.30 * PHYS.sstep(0.60, 0.70, u) + 0.35 * Math.pow(Math.max(0, (0.5 - u) / 0.5), 1.5)) * (1 + 0.22 * PHYS.sstep(0.80, 1, v));
      let Tc, hc;
      if (t < 0.16) { Tc = TcAt(v); hc = ribsOn ? 1.6 * hc0 : hc0; }
      else if (t < 0.315) { Tc = TcAt(v); hc = hc0; }
      else if (t < 0.46) { Tc = TcAt(v / 3); hc = hc0; }
      else if (t < 0.60) { Tc = TcAt((2 - v) / 3); hc = hc0; }
      else if (t < 0.73) { Tc = TcAt((2 + v) / 3); hc = hc0; }
      else { Tc = TcAt(1) + 40; hc = ribsOn ? 1.3 * hc0 : hc0; }
      let eta = 0;
      if (S.film && o.eta_max > 0) {
        let prod = 1;
        for (const r of ROWS) {
          const du = u - r.u, down = r.side < 0 ? du < 0 : r.side > 0 ? du > 0 : true;
          if (!down || Math.abs(du) < 1e-6) continue;
          const Mr = clamp(M * (FILMM[r.grp] || 1), 0, 3);
          const xd = Math.abs(du) * 85 / 0.5, e = PHYS.film(xd, Mr, r.grp === 'sh' ? false : SHAPED_BODY);
          prod *= 1 - Math.min(0.9, e * holeMod(r, v, xd));
        }
        eta = Math.min(0.75, 1 - prod);
      }
      const ws = PHYS.wallStack({ Tg, Tc, hg, hc: hc * 1.2, t_tbc: o.t_tbc, k_tbc: o.k_tbc, t_w: 1.2e-3, k_w: 22, eta });
      MAPT[id] = ws.T[2]; MAPC[id] = ws.T[1]; MAPK[id] = Tc; sumT += ws.T[2];
    }
    /* shift each span row so its chordwise mean equals the 1D march (the design number) */
    if (mdot > 0) {
      const mj = clamp(Math.floor(v * N), 0, N - 1), target = BS.rows[mj].Tmo, mean = sumT / MU;
      /* chordwise spread kept, softened: a 1D wall model overstates hot-spot contrast, real blades conduct it out */
      for (let i = 0; i < MU; i++) { const id = j * MU + i, dv = (MAPT[id] - mean) * 0.6; MAPC[id] += target + dv - MAPT[id]; MAPT[id] = target + dv; }
    }
    if (S.chip && j >= 15 && j <= 20) for (let i = 41; i <= 46; i++) { const id = j * MU + i; const ws = PHYS.wallStack({ Tg, Tc: MAPK[id], hg: 4500, hc: hc0 * 1.2, t_tbc: 0, k_tbc: 1, t_w: 1.2e-3, k_w: 22, eta: 0.25 }); const ws2 = PHYS.wallStack({ Tg, Tc: MAPK[id], hg: 4500, hc: hc0 * 1.2, t_tbc: o.t_tbc, k_tbc: o.k_tbc, t_w: 1.2e-3, k_w: 22, eta: 0.25 }); MAPT[id] += ws.T[2] - ws2.T[2]; MAPC[id] = MAPT[id]; }
  }
  for (let i = 0; i < MU * MV; i++) { if (MAPT[i] < mn) { mn = MAPT[i]; imin = i; } if (MAPT[i] > mx) { mx = MAPT[i]; imax = i; } }
  MAPINFO = { min: mn, max: mx, imin, imax };
}
let mapInit = false;
function updBlade(instant) {
  BS = PHYS.bladeSummary(bladeFlow(), bladeOver());
  computeMap();
  LAG.target = BS.Tmax;
  if (S.wallMode && bladeFlow() > 0) { const d = S.wallMode.Tm - BS.rows[9].Tmo; for (let i = 0; i < MU * MV; i++) { MAPT[i] += d; MAPC[i] += d; } LAG.target = S.wallMode.Tm; MAPINFO.min += d; MAPINFO.max += d; }
  else if (S.wallMode) LAG.target = S.wallMode.Tm;
  if (instant || !mapInit) { MAPL.set(MAPT); MAPCL.set(MAPC); LAG.metal = LAG.target; mapInit = true; }
  LAG.tau = tauNow(); LAG.settled = false;
  paintReadouts(); emit('blade');
  kick();
}
/* lag step: the wall follows the gas with a real time constant */
function lagStep(dt) {
  if (LAG.settled) return false;
  const k = 1 - Math.exp(-dt / LAG.tau); let big = 0;
  for (let i = 0; i < MU * MV; i++) { const d = MAPT[i] - MAPL[i]; MAPL[i] += d * k; MAPCL[i] += (MAPC[i] - MAPCL[i]) * k; if (Math.abs(d) > big) big = Math.abs(d); }
  LAG.metal += (LAG.target - LAG.metal) * k;
  if (big < 0.3 && Math.abs(LAG.target - LAG.metal) < 0.3) { MAPL.set(MAPT); MAPCL.set(MAPC); LAG.metal = LAG.target; LAG.settled = true; }
  return true;
}
const statusOf = T => T < 1350 ? [0, 'Comfortable'] : T < 1450 ? [1, 'Short life: creeping and oxidising'] : T < 1600 ? [2, 'Hours to live'] : [3, 'Melting'];

/* ---------- readouts: one status chip, one labelled thermometer, one number; the rest behind "Details" ---------- */
const ro = $('#ro');
let roScene = '', roDet = false;
const RO = {
  A: { th: [800, 2000, [[1900, 'gas'], [1600, 'melts', 'melt'], [1300, 'limit', 'lim'], [900, 'air', 'cold']]], st: 'Comfortable', main: 'Metal, hottest section', rows: [['roP', 'Local hot spot'], ['roG', 'Gas (mean)']], det: [['roC', 'Coolant in → out'], ['roQ', 'Heat flux, hot face'], ['roE', 'Cooling effectiveness']] },
  B: { th: [700, 1600, [[1500, 'gas'], [1150, 'too hot', 'melt'], [1000, 'fine', 'lim'], [900, 'air', 'cold']]], st: 'Sealed', main: 'Rim cavity air', rows: [['roG', 'Gas at the rim']], det: [['roC', 'Sealing effectiveness'], ['roQ', 'Purge air'], ['roE', 'Air the blade feels']] },
  Bc: { th: null, st: 'Convecting', main: 'Effective gravity', rows: [['roG', 'Speed']], det: [['roC', 'Rim minus bore'], ['roQ', 'Nusselt, rotating'], ['roE', 'Shroud h']] },
  C: { th: [800, 2300, [[2200, 'flame'], [1600, 'melts', 'melt'], [1150, 'limit', 'lim'], [900, 'air', 'cold']]], st: 'Comfortable', main: 'Liner wall', rows: [['roG', 'Flame']], det: [['roC', 'Wall cooling air'], ['roQ', 'Flame glow (ε gas)'], ['roE', 'Radiation share']] },
  D: { th: [250, 560, [[520, 'oil hot'], [440, 'oil max', 'lim up'], [420, 'fuel max', 'melt dn'], [275, 'ice', 'cold']]], st: 'In limits', main: 'Oil, hottest', rows: [['roG', 'Fuel to the burners']], det: [['roC', 'Oil returning'], ['roQ', 'Flight phase'], ['roE', 'Air–oil cooler']] },
  E: { th: null, st: 'Laminar', main: 'h at the probe', rows: [['roG', 'Reynolds number']], det: [['roC', 'Blanket thickness'], ['roQ', 'Flow speed']] }
};
const roKey = () => S.hookStep >= 0 ? 'H' : S.scene === 'B' && S.ch === 'h10' ? 'Bc' : S.scene;
function buildReadouts() {
  roScene = roKey(); const k = roScene === 'H' ? 'A' : roScene, sp = RO[k] || RO.A;
  ro.className = 'ro-' + k + (roScene === 'H' ? ' hook' : '') + (sp.th ? '' : ' noth');
  let th = '';
  if (sp.th) { th = `<div id="thermo" aria-hidden="true"><div class="tube"></div>${sp.th[2].map(([T, l, c], i) => `<div class="tk ${c || ''}" data-t="${T}"><i></i><span><b>${fmt(T)}</b> ${l}</span></div>`).join('')}<div class="mk c"></div><div class="mk g"></div><div class="mk m"><span class="thtag" id="roTag"></span></div></div>`; }
  ro.innerHTML = `<div class="st" id="roSt"><i></i><span>${sp.st}</span></div>${th}<div class="nums"><div class="r main"><div class="k" id="roMk">${sp.main}</div><div class="v big" id="roM">–</div></div>
    ${sp.rows.map(([id, l]) => `<div class="r"><div class="k">${l}</div><div class="v" id="${id}">–</div></div>`).join('')}
    <button type="button" class="rodet" aria-expanded="${roDet}" id="roDetB">${roDet ? 'Less' : 'Details'}</button>
    <div class="det" ${roDet ? '' : 'hidden'}>${sp.det.map(([id, l]) => `<div class="r"><div class="k">${l}</div><div class="v" id="${id}">–</div></div>`).join('')}</div></div>`;
  $('#roDetB').addEventListener('click', () => { roDet = !roDet; buildReadouts(); paintReadouts(); emit('pose-refit'); });
  bindTips(ro);
}
function thermo(lo, hi, c, m, g, mTxt) {
  const th = $('#thermo'); if (!th) return; const H = th.clientHeight || 200;
  const y = T => (1 - clamp((T - lo) / (hi - lo), 0, 1)) * H;
  const tks = $$('.tk', th).map(t => { const yy = y(+t.dataset.t); t.style.top = yy + 'px'; const b = t.querySelector('b'); if (b) b.textContent = S.unit === 'C' ? fmt(+t.dataset.t - 273.15) : fmt(+t.dataset.t); return { t, yy, ly: yy }; }).sort((a, b) => a.yy - b.yy);
  /* tick labels never touch: push apart (top-down, then bottom-up) and size the column to the longest label */
  let last = -1e9; tks.forEach(o => { o.ly = Math.max(o.yy, last + 20); last = o.ly; }); let lim = H + 6; tks.slice().reverse().forEach(o => { o.ly = Math.min(o.ly, lim); lim = o.ly - 20; });
  let mw = 0; tks.forEach(o => { const sp = o.t.querySelector('span'); sp.style.top = (o.ly - o.yy - 10).toFixed(0) + 'px'; mw = Math.max(mw, 28 + sp.offsetWidth); });
  if (!ro.classList.contains('hook') && mw > 40 && S.layout !== 'phone') { const w = Math.ceil(mw + 4) + 'px'; if (th.style.width !== w) { th.style.width = w; emit('pose-refit'); } }
  $('.mk.c', th).style.top = y(c) + 'px'; $('.mk.g', th).style.top = y(g) + 'px'; $('.mk.m', th).style.top = y(m) + 'px';
  const tg = $('#roTag'); if (tg) tg.textContent = mTxt || TU(m);
}
function setStatus(lvl, txt) { const st = $('#roSt'); if (!st) return; st.className = 'st' + (lvl ? ' s' + lvl : ''); st.querySelector('span').textContent = txt; }
const setT = (id, t) => { const e = D_.getElementById(id); if (e) e.textContent = t; };
/* the number shown for the hero blade: exactly the active model's result (a widget's, when one drives the blade) */
const metalShown = () => S.wallMode ? S.wallMode.Tm : LAG.metal;
function paintReadouts() {
  if (roScene !== roKey()) buildReadouts();
  ro.classList.toggle('off', !!S.lab && S.hookStep < 0);
  const sc = S.scene;
  if (sc === 'A' && BS) {
    const wm = S.wallMode, m = metalShown(), [sl, stt] = statusOf(m), on = bladeFlow() > 0 || (wm && S.cooling);
    setT('roMk', wm ? (wm.label || 'Metal, hot face') : 'Metal, hottest section'); { let mx = -1e9; for (let i = 0; i < MU * MV; i++) if (MAPL[i] > mx) mx = MAPL[i]; setT('roP', on || S.hookStep >= 0 ? TU(mx) : TU(mx)); } setT('roM', TU(m)); setT('roG', TU(wm ? wm.Tg : S.Tg));
    setT('roC', on ? (wm ? TU(wm.Tc) : `${S.unit === 'C' ? fmt(S.Tc - 273.15) : fmt(S.Tc)} → ${TU(BS.Tout)}`) : 'none');
    const qs = wm ? wm.q : on ? BS.qmax : 0; setT('roQ', on ? fmt(qs / 1e6, wm ? 2 : 1) + ' MW/m²' : 'soaking: no steady value');
    setT('roE', fmt(on ? (wm ? (wm.Tg - m) / (wm.Tg - wm.Tc) : (BS.hot.Tg - m) / (BS.hot.Tg - S.Tc)) : 0, 2));
    setStatus(sl, stt); thermo(800, 2000, S.Tc, LAG.metal, wm ? wm.Tg : S.Tg, TU(S.hookStep >= 0 ? LAG.metal : m));
    const gl = $('#gl'); gl && gl.setAttribute('aria-label', `Cooled turbine blade, ${{ solid: 'solid', xray: 'X-ray', heat: 'heat' }[S.view]} view, cooling ${S.cooling ? 'on' : 'off'}, hottest metal ${fmt(m)} kelvin`);
  } else if (sc === 'B' && S.ch === 'h10') {
    const c = S.rig.cav || { rpm: 10000, dT: 50 }, M = PHYS.cavity(Math.max(1, c.rpm), 0.3, c.dT, 0.15, 700, (c.p || 20e5));
    setT('roG', fmt(c.rpm) + ' rpm'); setT('roM', fmt(M.gs) + ' g'); setT('roC', (c.dT > 0 ? '+' : '') + fmt(c.dT) + ' K'); setT('roQ', c.dT > 0 ? fmt(M.NuR) : '≈ 0'); setT('roE', c.dT > 0 ? fmt(M.h) + ' W/m²K' : '≈ 0');
    setStatus(c.dT > 0 ? 1 : 0, c.dT > 0 ? `Convecting: ${c.n || 0} vortex pairs` : 'Stratified: conduction only');
  } else if (sc === 'B') {
    const r = S.rig, eps = PHYS.rimEps(r.purge), T = 900 + (1 - eps) * 600, Tb = PHYS.preswirl(900, 400, r.beta);
    setT('roG', TU(1500)); setT('roM', TU(T)); setT('roC', fmt(eps, 2)); setT('roQ', fmt(r.purge * 1.0, 2) + '% of core'); setT('roE', TU(Tb));
    setStatus(T < 1000 ? 0 : T < 1150 ? 1 : 3, T < 1000 ? (eps > .995 ? 'Sealed' : 'A little ingress: fine') : T < 1150 ? 'Ingress: rim warming' : 'Hot gas pouring in');
    thermo(700, 1600, 900, T, 1500);
  } else if (sc === 'C') {
    const L = S.liner, r = PHYS.liner(L.scheme, L.f, { P: L.P, L: L.L });
    setT('roG', TU(2200)); setT('roM', TU(r.Tw)); setT('roC', fmt(L.f * 100, 0) + '% of the air'); setT('roQ', fmt(r.eg, 2)); setT('roE', fmt(100 * r.R1 / Math.max(1, r.R1 + r.C1), 0) + '% of heat in');
    setStatus(r.Tw <= 1150 ? 0 : r.Tw < 1300 ? 2 : 3, r.Tw <= 1150 ? 'Under the 1,150 K limit' : r.Tw < 1300 ? 'Over the limit: cracking soon' : 'Burning through');
    thermo(800, 2300, 900, r.Tw, 2200);
  } else if (sc === 'D') {
    const t = S.tm || { Toil: 406, Tfo: 328, Tret: 360, ph: 'Take-off', valve: 0, bad: [] };
    setT('roM', TU(t.Toil)); setT('roG', TU(t.Tfo)); setT('roC', TU(t.Tret)); setT('roQ', t.ph); setT('roE', (t.valve || 0) + '% open');
    setStatus(t.bad && t.bad.length ? 3 : 0, t.bad && t.bad.length ? (t.Tfo > 420 ? 'Fuel too hot: varnish' : t.Toil > 440 ? 'Oil too hot' : 'Out of limits') : 'Oil and fuel in limits');
    thermo(250, 560, t.Tfo, t.Toil, t.Tret);
  } else if (sc === 'E') {
    const b = S.bl || { U: 5, trip: false, px: 0.3 }, Re = b.U * b.px / 1.6e-5, turb = b.trip && b.px > 0.15, Nu = turb ? PHYS.nuTurb(Re, 0.7) : PHYS.nuLam(Re, 0.7), hh = Nu * 0.026 / b.px, d = turb ? 0.37 * b.px / Math.pow(Re, 0.2) : 5 * b.px / Math.sqrt(Re);
    setT('roM', fmt(hh, 1) + ' W/m²K'); setT('roG', fmt(Re)); setT('roC', fmt(d * 1000, 1) + ' mm'); setT('roQ', fmt(b.U, 1) + ' m/s');
    setStatus(turb ? 1 : 0, turb ? 'Turbulent at the probe' : 'Laminar at the probe');
  }
}

/* ---------- stage dock: one calm row; everything else in "More" or as chapter chips ---------- */
const ctl = $('#ctl');
const TOOLS = { slice: ['Slice', 'slice'], explode: ['Explode', 'explode'], tbc: ['Coating', 'layers'], film: ['Film', 'snow'], ribs: ['Ribs', 'layers'], heat: ['Heat view', 'eye'], frame: ['Ride on the disc', 'target'] };
function buildControls() {
  ctl.innerHTML = '';
  const cool = h('button', { type: 'button', cls: 'swc sA', id: 'cCool', role: 'switch', 'aria-checked': 'true', 'aria-label': 'Cooling air', 'data-tip': 'Cooling air (c)', html: `<span class="k"></span><span class="lb">Cooling</span><b>ON</b>` });
  cool.addEventListener('click', () => { if (S.hookStep >= 0) return; setCtl({ cooling: !S.cooling }); emit('cooling-flip', S.cooling); });
  ctl.appendChild(cool);
  const fl = h('label', { cls: 'cflow sA', html: `<span class="t">Flow</span>` });
  const fi = h('input', { type: 'range', min: 0, max: 60, step: 0.1, value: 22.3, id: 'cFlow', 'aria-label': 'Coolant flow per blade' });
  fi.addEventListener('input', () => setCtl({ flow: +fi.value / 1000 }));
  fl.appendChild(fi); fl.appendChild(h('output', { id: 'cFlowV', 'data-tip': 'Coolant per blade. Design: 22.3 g/s, about 3 to 4% of the core’s air for the first-stage blades', text: '22 g/s' }));
  ctl.appendChild(fl);
  const sg = h('div', { cls: 'seg sA', role: 'radiogroup', 'aria-label': 'View' });
  [['solid', 'Solid'], ['xray', 'X-ray'], ['heat', 'Heat']].forEach(([v, l]) => sg.appendChild(h('button', { type: 'button', role: 'radio', 'data-v': v, 'aria-checked': 'false', text: l, onclick: () => setCtl({ view: v }) })));
  ctl.appendChild(sg);
  ctl.appendChild(h('button', { type: 'button', cls: 'cb cbonly sA', id: 'cViewC', 'aria-label': 'View: X-ray. Change view', html: ico('eye') + '<span class="t">X-ray</span>', onclick: () => setCtl({ view: { solid: 'xray', xray: 'heat', heat: 'solid' }[S.view] }) }));
  ctl.appendChild(h('div', { cls: 'tools', id: 'cTools' }));
  ctl.appendChild(h('button', { type: 'button', cls: 'cb sN', id: 'cPlay', 'aria-pressed': 'true', 'aria-label': 'Motion', 'data-tip': 'Play or pause motion', html: ico('pause') + '<span class="t">Motion</span>', onclick: () => setCtl({ play: !S.play }) }));
  ctl.appendChild(h('button', { type: 'button', cls: 'cb', id: 'cMore', 'aria-haspopup': 'true', 'aria-label': 'More controls', html: ico('more') + '<span class="t">More</span>', onclick: e => openStagePop('popMore', e.currentTarget) }));
  ctl.appendChild(h('button', { type: 'button', cls: 'cb cbonly', id: 'cExpand', 'aria-label': 'Expand the stage', html: ico('expand'), onclick: () => setPhoneSize(S.phoneSize === 'full' ? 'normal' : 'full') }));
  bindTips(ctl);
}
function toolOn(k) { return k === 'slice' ? !!S.cut : k === 'heat' ? S.view === 'heat' : k === 'frame' ? !!S.rig.frame : !!S[k]; }
function toolDo(k) {
  if (k === 'slice') setCtl({ cut: S.cut ? null : { dir: S.toolCut || 'across', pct: 55 } });
  else if (k === 'heat') setCtl({ view: S.view === 'heat' ? 'xray' : 'heat' });
  else if (k === 'frame') { S.rig.frame = S.rig.frame ? 0 : 1; paintControls(); emit('rig'); }
  else setCtl({ [k]: !S[k] });
}
function paintTools() {
  const box = $('#cTools'); if (!box) return; const list = (S.tools || []).filter(k => TOOLS[k] && (k === 'frame' ? S.scene === 'B' : S.scene === 'A'));
  if (box._k !== list.join()) { box._k = list.join(); box.innerHTML = ''; list.forEach(k => box.appendChild(h('button', { type: 'button', cls: 'chip tchip', 'data-k': k, 'aria-pressed': 'false', html: `<span>${TOOLS[k][0]}</span>`, onclick: () => toolDo(k) }))); }
  $$('.tchip', box).forEach(b => b.setAttribute('aria-pressed', String(toolOn(b.dataset.k))));
}
function openStagePop(id, btn) {
  const p = $('#' + id);
  p.innerHTML = '';
  if (S.scene === 'A') {
    if (S.layout !== 'wide') {
      p.appendChild(h('h4', { text: 'Coolant flow' }));
      const lab = h('div', { cls: 'row', html: `<span>Per blade</span><output class="mono" id="pmFlow">${fmt(S.flow * 1000, 1)} g/s</output>` }); p.appendChild(lab);
      const r = h('input', { type: 'range', min: 0, max: 60, step: 0.1, value: S.flow * 1000, 'aria-label': 'Coolant flow per blade' });
      r.addEventListener('input', () => { setCtl({ flow: +r.value / 1000 }); $('#pmFlow').textContent = fmt(+r.value, 1) + ' g/s'; }); p.appendChild(r);
      p.appendChild(h('h4', { text: 'View' }));
      p.appendChild(Seg([['solid', 'Solid'], ['xray', 'X-ray'], ['heat', 'Heat']], S.view, v => setCtl({ view: v }), 'View'));
    }
    p.appendChild(h('h4', { text: 'Layers' }));
    [['tbc', 'Thermal barrier coating'], ['film', 'Film cooling'], ['ribs', 'Rib turbulators']].forEach(([k, l]) => p.appendChild(h('button', { type: 'button', cls: 'row', 'aria-pressed': String(!!S[k]), html: `<span>${l}</span><span class="tg"></span>`, onclick: e => { setCtl({ [k]: !S[k] }); e.currentTarget.setAttribute('aria-pressed', String(!!S[k])); } })));
    p.appendChild(h('h4', { text: 'Look inside' }));
    p.appendChild(h('button', { type: 'button', cls: 'row', 'aria-pressed': String(!!S.explode), html: '<span>Explode the layers</span><span class="tg"></span>', onclick: e => { setCtl({ explode: !S.explode }); e.currentTarget.setAttribute('aria-pressed', String(S.explode)); } }));
    const sg = Seg([['off', 'No cut'], ['across', 'Across'], ['along', 'Along']], S.cut ? S.cut.dir : 'off', v => { setCtl({ cut: v === 'off' ? null : { dir: v, pct: S.cut ? S.cut.pct : 55 } }); r2.disabled = v === 'off'; }, 'Slice');
    p.appendChild(sg);
    const r2 = h('input', { type: 'range', min: 0, max: 100, step: 1, value: S.cut ? S.cut.pct : 55, 'aria-label': 'Slice position' }); r2.disabled = !S.cut;
    r2.addEventListener('input', () => { if (S.cut) setCtl({ cut: { dir: S.cut.dir, pct: +r2.value } }); }); p.appendChild(r2);
    p.appendChild(h('h4', { text: 'Show' }));
    [['fxCool', 'Coolant particles'], ['fxGas', 'Gas streaks']].forEach(([k, l]) => p.appendChild(h('button', { type: 'button', cls: 'row', 'aria-pressed': String(!!S[k]), html: `<span>${l}</span><span class="tg"></span>`, onclick: e => { setCtl({ [k]: !S[k] }); e.currentTarget.setAttribute('aria-pressed', String(!!S[k])); } })));
  }
  if (S.scene === 'B' && S.ch === 'h10') p.appendChild(h('button', { type: 'button', cls: 'row', 'aria-pressed': String(!!S.rig.frame), html: '<span>Ride on the disc</span><span class="tg"></span>', onclick: e => { S.rig.frame = S.rig.frame ? 0 : 1; e.currentTarget.setAttribute('aria-pressed', String(!!S.rig.frame)); paintControls(); emit('rig'); } }));
  p.appendChild(h('button', { type: 'button', cls: 'row', 'aria-pressed': String(S.play), html: '<span>Motion</span><span class="tg"></span>', onclick: e => { setCtl({ play: !S.play }); e.currentTarget.setAttribute('aria-pressed', String(S.play)); } }));
  if (S.webgl) p.appendChild(h('button', { type: 'button', cls: 'row', 'aria-pressed': String(S.two), html: '<span>2D section drawing</span><span class="tg"></span>', onclick: e => { set2D(!S.two); e.currentTarget.setAttribute('aria-pressed', String(S.two)); } }));
  p.appendChild(h('button', { type: 'button', cls: 'row', html: '<span>Reset view</span>' + ico('reset'), onclick: () => { emit('reset-view'); closePops(); } }));
  const r = btn.getBoundingClientRect(), A = app.getBoundingClientRect();
  togglePop(id, btn);
  const pw = p.offsetWidth, ph = p.offsetHeight;
  p.style.left = clamp(r.left + r.width / 2 - pw / 2 - A.left, 8, A.width - pw - 8) + 'px';
  const top = r.top - A.top - ph - 10;
  p.style.top = (top > 8 ? top : r.bottom - A.top + 10) + 'px'; p.style.bottom = 'auto'; p.style.right = 'auto';
}
function paintControls() {
  const sc = S.scene;
  app.classList.toggle('hooking', S.hookStep >= 0);
  $$('.sA', ctl).forEach(el => el.style.display = sc === 'A' && !S.lab ? '' : 'none');
  const c = $('#cCool'); c.setAttribute('aria-checked', String(S.cooling)); c.querySelector('b').textContent = S.cooling ? 'ON' : 'OFF';
  const fi = $('#cFlow'); if (fi) { fi.value = S.flow * 1000; fi.style.setProperty('--p', (S.flow * 1000 / 60 * 100) + '%'); fi.setAttribute('aria-valuetext', fmt(S.flow * 1000, 1) + ' grams per second per blade, ' + fmt(S.flow * 80 / 57 * 100, 1) + ' percent of the core air'); }
  $('#cFlowV').textContent = fmt(S.flow * 1000, 1) + ' g/s';
  $$('.seg button', ctl).forEach(b => b.setAttribute('aria-checked', String(b.dataset.v === S.view)));
  const vc = $('#cViewC'); vc.querySelector('.t').textContent = { solid: 'Solid', xray: 'X-ray', heat: 'Heat' }[S.view]; vc.setAttribute('aria-label', 'View: ' + { solid: 'Solid', xray: 'X-ray', heat: 'Heat' }[S.view] + '. Change view');
  const pl = $('#cPlay'); pl.setAttribute('aria-pressed', String(S.play)); pl.firstElementChild.outerHTML = ico(S.play ? 'pause' : 'play'); pl.style.display = sc === 'A' && !S.lab ? 'none' : '';
  const ex = $('#cExpand'); ex.innerHTML = ico(S.phoneSize === 'full' ? 'shrink' : 'expand'); ex.setAttribute('aria-label', S.phoneSize === 'full' ? 'Shrink the stage' : 'Expand the stage');
  paintTools();
  const cb = $('#cbar'), cbOn = sc === 'A' && S.view === 'heat' && !S.lab; if (cb.classList.contains('on') !== cbOn) { cb.classList.toggle('on', cbOn); if (S.layout === 'phone') setTimeout(() => emit('pose-refit'), 0); }
  if (!cb._b) { cb._b = 1; cb.innerHTML = '<div class="bar"><i></i><b style="left:66.7%"></b></div><div class="lb"><span id="cb0"></span><span id="cb1" style="left:66.7%"></span><span id="cb2"></span></div><p class="hint">Hover or tap the blade to read it</p>'; }
  setT('cb0', TU(1000)); setT('cb1', 'limit ' + TU(1300)); setT('cb2', TU(1450));
  const cap = $('#scap'); if (cap) { const t = S.hookStep >= 0 ? '' : (S.cap || ''); cap.textContent = t; cap.classList.toggle('on', !!t); stackNotes(); }
  fitDock();
}
/* the dock stays one calm row: fold the view switch into one button, then drop labels, only when the row would not fit */
function fitDock() { ctl.classList.remove('tight', 'tight2'); if (S.layout !== 'wide') return; if (ctl.scrollWidth > ctl.clientWidth + 1) { ctl.classList.add('tight'); if (ctl.scrollWidth > ctl.clientWidth + 1) ctl.classList.add('tight2'); } }
on('resize', () => fitDock());
/* one setter for every control: keeps 3D, 2D, readouts and cards in step */
function setCtl(o, quiet) {
  let phys = false;
  for (const k in o) {
    if (['wallMode', 'cooling', 'flow', 'tbc', 'film', 'ribs', 'Tg', 'Tc', 'tbcT', 'kT', 'E', 'Dh', 'limit', 'chip'].includes(k)) phys = true;
    S[k] = o[k];
  }
  if (phys) updBlade(); else kick();
  paintControls();
  emit('stage', o);
  if (!quiet) emit('ctl-changed', o);
}
on('ctl', o => setCtl(o));
/* the 2D notice sits under the stage caption, never on it */
function stackNotes() { const c = $('#scap'), n = $('#note2d'); if (!c || !n) return; const on = c.classList.contains('on'); n.style.top = on && S.layout === 'wide' ? (c.offsetTop + c.offsetHeight + 6) + 'px' : ''; n.style.bottom = on && S.layout === 'phone' ? (c.offsetHeight + 66) + 'px' : ''; }
function set2D(v, forced) {
  S.two = !!v; app.classList.toggle('two', S.two);
  R && R.deactivate && R.deactivate();
  R = S.two || !S.webgl ? TWO : GL;
  $('#note2d').classList.toggle('on', !!forced || (S.two && !S.webgl));
  if (forced) $('#note2d').textContent = typeof forced === 'string' ? forced : '3D is not available on this device, so here is the 2D drawing. Everything still works.';
  stackNotes(); clearTimeout(set2D.t); set2D.t = setTimeout(() => { $('#note2d').classList.remove('on'); emit('pose-refit'); kick(); }, S.layout === 'phone' ? 6000 : 9000);
  R.activate && R.activate(); kick(); emit('stage', {});
}

/* ---------- chapter → world state ---------- */
const BASE = { tools: [], cap: '', toolCut: 'across', wallMode: null, cooling: true, flow: 0.0223, tbc: true, film: true, ribs: true, tbcT: 150e-6, kT: 1, Tg: 1900, Tc: 900, E: 2.5, Dh: 3e-3, limit: 1300, chip: false, liftoff: 0, lab: false, iso: false, gasDim: 1, dim: 0, highlight: null, spin: 0 };
function applyStage(st) {
  st = st || { scene: 'A', pose: 'hero', view: 'xray' };
  Object.keys(FILMM).forEach(k => FILMM[k] = 1); SHAPED_BODY = true;
  Object.assign(S, BASE, { tools: st.tools || [], cap: st.cap || '', toolCut: st.cut ? st.cut.dir : 'across', scene: st.scene || 'A', view: st.view || 'xray', cut: st.cut || null, explode: !!st.explode, lab: !!st.lab, iso: !!st.iso, gasDim: st.gasDim == null ? 1 : st.gasDim, dim: st.dim || 0, highlight: st.hl || null });
  if (st.tbc === false) S.tbc = false;
  S.rig.frame = 0;
  if (S.layout === 'phone' && S.phoneSize !== 'full') setPhoneSize(st.mini ? 'mini' : 'normal');
  updBlade(true);
  paintControls(); paintReadouts();
  ro.style.display = S.lab ? 'none' : '';
  emit('scene', st);
  R && R.setPose && R.setPose(st.pose || 'hero', false);
  kick();
}
on('chapter', c => applyStage(c ? c.stage : { scene: 'A', pose: 'hero', view: 'xray' }));
on('play-blade', () => { applyStage({ scene: 'A', pose: 'hero', view: 'xray' }); });
on('seeit', ({ pose, extra }) => { if (extra) setCtl(extra, true); R && R.setPose && R.setPose(pose, false, true); });

/* ---------- the loop: render on demand ---------- */
let rafId = 0, lastT = 0, kickUntil = 0, inLoop = false, loopT = -1, loopDup = 0;
/* one loop only: a kick() fired from inside a frame (orbit 'change', emits) just extends kickUntil;
   the frame itself decides whether to queue the next one, so loops can never fork and double up */
function kick(ms) { kickUntil = Math.max(kickUntil, now() + (ms || 300)); if (!rafId && !inLoop) { lastT = now(); rafId = requestAnimationFrame(loop); } }
function loop(t) {
  rafId = 0;
  if (t === loopT) loopDup++; loopT = t;
  inLoop = true;
  let lagging = false, busy = false;
  try {
    const dt = Math.min(0.1, Math.max(0, (t - lastT) / 1000)); lastT = t;
    lagging = safe('lag', () => lagStep(dt));
    if (lagging) { paintReadouts(); emit('lagframe'); }
    safe('render', () => { busy = R && R.frame ? R.frame(dt, t) : false; });
    emit('tick', dt);
  } finally { inLoop = false; }
  const motion = S.play && !S.rm && !D_.hidden;
  if (!rafId && (lagging || busy || motion || now() < kickUntil || HOOKT.active)) rafId = requestAnimationFrame(loop);
}
const HOOKT = { active: false };
