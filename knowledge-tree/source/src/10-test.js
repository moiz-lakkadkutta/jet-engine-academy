/* ================================================================
   10 debug API and self-test (§7.3)
   ================================================================ */
function countBudget() {
  let tris = 0, draws = 0; const per = {};
  const vis = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const walk = root => root.traverse(o => {
    if (!o.isMesh || o.userData.proxy || !vis(o)) return;
    const g = o.geometry, n = o.isInstancedMesh ? o.count : 1;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    const groups = g.groups.length ? g.groups : [{ start: 0, count: g.index ? g.index.count : g.attributes.position.count, materialIndex: 0 }];
    groups.forEach(gr => { const m = mats[gr.materialIndex]; if (!m || m.visible === false) return; draws++; const t = gr.count / 3 * n; tris += t; const p = o.userData.part || o.userData.fx || 'other'; per[p] = per[p] || { tris: 0, draws: 0, inst: 0 }; per[p].tris += t; per[p].draws++; per[p].inst += o.isInstancedMesh ? o.count : 0; });
  });
  if (SC.scene) walk(SC.scene); else if (E.root) walk(E.root);
  return { tris: Math.round(tris), draws, per };
}
function stateSnap() { return JSON.parse(JSON.stringify({ layer: S.layer, stage: S.stage, stop: S.stop, exploded: S.exploded, xk: S.xk, xsel: S.xsel, detail: S.detail, heat: S.heat, throttle: S.throttle, course: S.course, search: S.search, profile: S.profile, webgl: S.webgl, tier: S.tier, reducedMotion: S.reducedMotion, mode: APP.mode, cls: LAY.cls })); }
function segX(a, b, c, d) {
  const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
  return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0;
}
function selfIntersects(P) {
  const n = P.length;
  for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) { if (i === 0 && j === n - 1) continue; if (segX(P[i], P[(i + 1) % n], P[j], P[(j + 1) % n])) return true; }
  return false;
}
function distToPoly(p, P) { let m = 1e9; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy || 1e-12; const t = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l, 0, 1); m = Math.min(m, Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy)); } return m; }
function closedEdges(geo) {
  const pos = geo.attributes.position.array, idx = geo.index.array, key = new Map(), ids = [];
  for (let v = 0; v < pos.length / 3; v++) { const k = Math.round(pos[v * 3] * 1e4) + ',' + Math.round(pos[v * 3 + 1] * 1e4) + ',' + Math.round(pos[v * 3 + 2] * 1e4); if (!key.has(k)) key.set(k, key.size); ids.push(key.get(k)); }
  const ec = new Map();
  for (let t = 0; t < idx.length; t += 3) { const a = ids[idx[t]], b = ids[idx[t + 1]], c = ids[idx[t + 2]]; if (a === b || b === c || a === c) continue; [[a, b], [b, c], [c, a]].forEach(([p, q]) => { const k = p < q ? p + '_' + q : q + '_' + p; ec.set(k, (ec.get(k) || 0) + 1); }); }
  let bad = 0; ec.forEach(v => { if (v !== 2) bad++; });
  return bad;
}
function framingCheck(W, H, cls, st) {
  const s = safeFor(W, H, cls, {});
  const pose = poseFor(st, s), P = camParams(pose, s, W, H);
  const cam = new T3.PerspectiveCamera(30, W / H, .1, 200);
  const sv = { W: CAM.W, H: CAM.H }; CAM.W = W; CAM.H = H;
  setCamera(cam, P);
  const right = new T3.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), up = new T3.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
  const tg = new T3.Vector3(...P.t);
  const pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const v = tg.clone().addScaledVector(right, a * pose.w / 2).addScaledVector(up, b * pose.h / 2).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; });
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const bx = [Math.min(...xs), Math.max(...xs)], by = [Math.min(...ys), Math.max(...ys)];
  const inside = bx[0] >= s.x - 1 && bx[1] <= s.x + s.w + 1 && by[0] >= s.y - 1 && by[1] <= s.y + s.h + 1;
  const fill = Math.max((bx[1] - bx[0]) / s.w, (by[1] - by[0]) / s.h);
  let anc = true;
  if (st.stage === 'stop') { const a = new T3.Vector3(...anchorWorld(st.stop, st)).project(cam); const x = (a.x + 1) / 2 * W, y = (1 - a.y) / 2 * H; anc = x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h; }
  CAM.W = sv.W; CAM.H = sv.H;
  return { inside, fill, anc, cam, P };
}
function chromeArea() {
  const boxes = [];
  const add = el => { if (!el) return; const r = el.getBoundingClientRect(); if (r.width > 0 && r.height > 0 && getComputedStyle(el).opacity !== '0' && getComputedStyle(el).display !== 'none') boxes.push(r); };
  add($('#home')); add($('#top .top-r'));
  if (LAY.cls === 'phone') { add($('#cap')); add($('#ctlBtn')); }
  else { const kids = $$('#cap .capin > *, #cap .c2 > *'); const ins = $('#cap .c2') ? $$('#cap .c2 > div') : $$('#cap .capin > *'); let r = null; ins.forEach(e => { const b = e.getBoundingClientRect(); if (!b.width) return; r = r ? { left: Math.min(r.left, b.left), top: Math.min(r.top, b.top), right: Math.max(r.right, b.right), bottom: Math.max(r.bottom, b.bottom) } : { left: b.left, top: b.top, right: b.right, bottom: b.bottom }; }); if (r) boxes.push({ width: r.right - r.left, height: r.bottom - r.top }); add($('#rail')); add($('#instr')); add($('#condBtn')); }
  const a = boxes.reduce((s, r) => s + r.width * r.height, 0);
  return a / (LAY.W * LAY.H);
}
/* ---------- the physics pass (physics.md 6): "Physics: ..." ---------- */
function physPut(cond, th) {
  setCond(cond, { silent: true, instant: true, keepLever: true });
  APP.condK = PH.k = cond === 'cruise' ? 1 : 0;
  setThrottle(th); APP.thS = S.throttle; APP.thV = 0;
  physFrame(); updateRail();
  if (S.stage === 'stop') { setReadoutTargets(readouts(S.stop, APP.thS), false); tickReadouts(); }
  if (BN.open) benchTick(true);
  if (PC.open != null) pcardTick(true);
}
function physChecks(T, ck) {
  const snap = { cond: S.cond, th: S.throttle, k: APP.condK, stage: S.stage, stop: S.stop, phys: BN.open ? BN.tab : null, pcard: PC.open != null, wi: WI.v ? Object.assign({}, WI.v) : null, auto: WI.auto, xd: store.get('jet-tree-exp'), xid: XP_.id };
  const levers = [0, .3, .6, .85, 1];
  T('Physics: model', () => {
    const r = JP.selfTest(false);
    ck('Physics: model', r.fail === 0 && r.pass >= 82, `${r.pass} passed, ${r.fail} failed${r.fail ? ': ' + r.results.filter(x => !x.ok).slice(0, 3).map(x => x.name).join('; ') : ''}`);
  });
  T('Physics: one source', () => {
    const bad = [];
    ['takeoff', 'cruise'].forEach(c => levers.forEach(th => {
      PH.k = c === 'cruise' ? 1 : 0; const v = PH.at(th).view;
      for (let i = 0; i < 6; i++) { const r = readouts(i, th); if (r[0].v !== roundT(v.stops[i].T) || r[1].v !== roundP(v.stops[i].P)) bad.push(`${c} ${th} stop ${i}`); if (Math.abs(tempAtStop(i, th) - v.stops[i].T) > 1e-9 || Math.abs(presAtStop(i, th) - v.stops[i].P) > 1e-9) bad.push(`${c} ${th} rail ${i}`); }
      CORE_X.forEach((x, i) => { if (Math.abs(coreTempAt(x, th) - v.coreKnots[i]) > 1e-9) bad.push(`${c} ${th} knot ${i}`); });
    }));
    /* the readouts on screen equal the model at the current stop, both conditions */
    let dom = 'no stop open'; const back = S.stage === 'stop' ? S.stop : null;
    if (!S.exploded && !(S.stage === 'stop' && S.stop <= 5)) go(2);
    if (S.stage === 'stop' && S.stop <= 5) {
      const mis = [];
      ['takeoff', 'cruise'].forEach(c => [.3, 1].forEach(th => { physPut(c, th); const r = readouts(S.stop, th); $$('#cap .ro').forEach((el, i) => { const b = el.querySelector('.v b'); if (b && r[i] && b.textContent !== fmtRO(r[i], r[i].v)) mis.push(`${c} ${th} #${i} "${b.textContent}" vs ${fmtRO(r[i], r[i].v)}`); }); }));
      dom = mis.length ? mis.slice(0, 2).join(', ') : 'on-screen readouts equal the model';
      if (mis.length) bad.push(dom);
    }
    if (back == null && S.stage === 'stop' && snap.stage !== 'stop') toOverview(); else if (back != null && S.stop !== back) go(back);
    ck('Physics: one source', !bad.length, bad.length ? bad.slice(0, 4).join('; ') : `readouts, rail and 10 knots equal view(PH.at) at 5 levers × 2 conditions; ${dom}`);
  });
  T('Physics: interpolation', () => {
    let worst = 0, at = '';
    ['takeoff', 'cruise'].forEach(c => { for (let k = 0; k < 25; k++) { const lv = ((k * 0.6180339887) % 1) * .98 + .01, a = PH.atCond(c, lv), e = PH.exact(c, lv), F0 = PH.atCond(c, 1).perf.F;
      [['F', a.perf.F, e.perf.F, F0], ['fuel', a.perf.Wf, e.perf.Wf], ['T3', a.st['3'].T, e.st['3'].T], ['T5', a.st['5'].T, e.st['5'].T], ['N1', a.perf.N1, e.perf.N1], ['N2', a.perf.N2, e.perf.N2]].forEach(([n, x, y, ref]) => {
        if (!isFinite(x) || !isFinite(y)) { worst = 1; at = `${c} ${lv.toFixed(2)} ${n} NaN`; return; }
        const d = Math.abs(x - y) / Math.max(Math.abs(y), ref ? .1 * ref : 1e-9); if (d > worst) { worst = d; at = `${c} ${lv.toFixed(2)} ${n}`; } }); } });
    ck('Physics: interpolation', worst < .002, `worst ${(worst * 100).toFixed(3)}% (${at}) against exact solves, 25 levers per condition`);
  });
  T('Physics: monotonic', () => {
    PH.k = 0; const bad = []; let prev = null;
    for (let k = 0; k <= 100; k++) { const th = k / 100, a = readouts(2, th), b = readouts(3, th), sh = readouts(6, th), ct = readouts(7, th);
      const cur = [a[1].v, b[0].v, sh[0].v, sh[1].v, ct[1].v, ct[0].v];
      if (prev) cur.forEach((x, i) => { if (x < prev[i] - 1e-9) bad.push(`${['pressure', 'combustor T', 'N1', 'N2', 'fuel', 'thrust'][i]} at ${k}`); });
      prev = cur; }
    ck('Physics: monotonic', !bad.length, bad.length ? bad.slice(0, 4).join(', ') : 'compressor pressure, combustor temperature, both rpm, fuel and thrust never fall from 0 to 100 on the runway');
  });
  T('Physics: balance on screen', () => {
    let worst = 0;
    ['takeoff', 'cruise'].forEach(c => levers.forEach(th => { const p = PH.atCond(c, th), r = signature(4, p), shown = +fmtRO(r, r.v).replace(/[^0-9.]/g, ''), need = (p.perf.powerHP + p.perf.powerLP) / 1e6; worst = Math.max(worst, Math.abs(shown * .995 - need)); }));
    ck('Physics: balance on screen', worst <= .5 + 1e-9, `turbine "power taken out" × 0.995 equals compressor + fan and booster within ${worst.toFixed(2)} MW as displayed`);
  });
  T('Physics: core leads', () => {
    const a = PH.atCond('takeoff', 0).perf, b = PH.ref.perf, lp = a.N1 / b.N1, hp = a.N2 / b.N2;
    ck('Physics: core leads', lp < .35 && hp > .55, `at idle LP ${(lp * 100).toFixed(0)}%, HP ${(hp * 100).toFixed(0)}% of full`);
  });
  T('Physics: cruise page state', () => {
    PH.k = 1; const i0 = readouts(0, .6), ct = readouts(7, .6), top = PH.atCond('cruise', 1).limit;
    const ok = i0[0].v === -26 && /from speed alone/.test(i0[1].label) && i0[1].v.toFixed(1) === '1.5' && ct[0].v.toFixed(0) === '40' && /13% of take-off/.test(ct[0].label) && /fan speed/.test(top);
    PH.k = APP.condK;
    ck('Physics: cruise page state', ok, `Inlet ${i0[0].v} °C, ${i0[1].v.toFixed(1)}× ${i0[1].label.toLowerCase()}; Control ${ct[0].v.toFixed(0)} kN, ${ct[0].label}; lever 100 held by ${top}`);
  });
  T('Physics: flight switch', () => {
    const t0 = S.throttle, raw = store.get('jet-tree-cond'); const got = [];
    setCond('takeoff', { silent: true, instant: true }); setThrottle(.3);
    setCond('cruise', { silent: true, instant: true }); got.push(S.cond, S.throttle, store.get('jet-tree-cond'), $('#condBtn') ? $('#condBtn').getAttribute('aria-pressed') : 'none');
    setCond('takeoff', { silent: true, instant: true }); got.push(S.cond, S.throttle, store.get('jet-tree-cond'));
    const ok = got[0] === 'cruise' && got[1] === .6 && got[2] === 'cruise' && (got[3] === 'true' || got[3] === 'none') && got[4] === 'takeoff' && got[5] === 1 && got[6] === 'takeoff';
    if (raw != null) store.set('jet-tree-cond', raw); setThrottle(t0); APP.thS = S.throttle;
    ck('Physics: flight switch', ok, `cruise → lever ${got[1]}, stored ${got[2]}, button pressed ${got[3]}; runway → lever ${got[5]}`);
  });
  T('Physics: card', () => {
    if (S.exploded) return ck('Physics: card', null, 'teardown open');
    const bad = []; const st0 = S.stage, sp0 = S.stop; closeSearch();
    for (let i = 0; i < 8; i++) {
      go(i); const chip = $('#cap .pchip'); if (!chip) { bad.push(`stop ${i} no chip`); continue; }
      togglePCard(true, true); const root = pcardRoot();
      if (PC.open !== i || !root || !root.querySelector('.pc-sur') || !root.querySelector('.pc-sur').textContent.trim()) bad.push(`stop ${i} card empty`);
      if (chip.getAttribute('aria-expanded') !== 'true') bad.push(`stop ${i} aria-expanded`);
      if (i === 3) { const s1 = root.querySelector('.pc-sur').textContent; physPut(S.cond, .3); const s2 = pcardRoot().querySelector('.pc-sur').textContent; physPut(S.cond, 1); if (s1 === s2) bad.push('surprise does not follow the lever'); }
      if (i === 1 && typeof toggleNote === 'function') { toggleNote(true, true); if (PC.open != null && APP.noteOpen != null) bad.push('card and note open together'); toggleNote(false, true); }
      D_.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      if (PC.open != null) { bad.push(`stop ${i} Esc`); togglePCard(false, true); }
    }
    if (st0 === 'stop') go(sp0); else toOverview();
    ck('Physics: card', !bad.length, bad.length ? bad.slice(0, 4).join('; ') : 'chip and card at all 8 stops; live surprise; Esc closes; never with the note');
  });
  T('Physics: bench', () => {
    if (S.exploded) return ck('Physics: bench', null, 'teardown open');
    const bad = [], info = [];
    ['takeoff', 'cruise'].forEach(c => {
      physPut(c, c === 'cruise' ? .6 : 1);
      setPhys('thrust', { noFocus: true }); benchTick(true);
      const t = BN.data.thrust; if (!t) { bad.push('thrust not drawn'); return; }
      const sum = t.bars.slice(0, 5).reduce((s, x) => s + x, 0);
      if (Math.abs(sum - t.F) > 500) bad.push(`${c} bars ${(sum / 1000).toFixed(1)} vs ${(t.F / 1000).toFixed(1)} kN`);
      const lb = $('#bp-thrust [data-b=lb]').classList.contains('on');
      if (c === 'cruise' && !(lb && Math.abs(t.bars[1]) > 100)) bad.push('cruise: bypass lamp or pressure bar off');
      if (c === 'takeoff' && (lb || $('#bp-thrust [data-b=lc]').classList.contains('on'))) bad.push('runway: a lamp is lit');
      benchTab('energy'); benchTick(true);
      const e = BN.data.energy; if (Math.abs(e.push + e.wake + e.heat - e.fuel) > 1e5) bad.push(`${c} energy exits ${((e.push + e.wake + e.heat) / 1e6).toFixed(2)} vs ${(e.fuel / 1e6).toFixed(2)} MW`);
      const ch = ['eth', 'epr', 'eov'].map(k => +$(`#bp-energy [data-b=${k}]`).textContent.replace('%', '')); if (Math.abs(ch[0] * ch[1] / 100 - ch[2]) > 1.01) bad.push(`${c} chips ${ch.join('/')}`);
      if (c === 'takeoff' && mwE(e.push) !== '0') bad.push(`runway pushing ${mwE(e.push)}`);
      info.push(`${c}: thrust ${(t.F / 1000).toFixed(1)} kN, chips ${ch.join('/')}`);
      benchTab('cycle'); benchTick(true);
      const d = BN.data.cycle.dots, v = PH.at(APP.thS).view; if (!d || d.length !== 6 || d.some((x, i) => roundT(x.T) !== roundT(v.stops[i].T))) bad.push(`${c} cycle dots differ from the rail`);
    });
    physPut('takeoff', 1);
    benchTab('blades'); BN.row = 'fan'; BN.span = 1; benchTick(true);
    const bl = BN.data.blades, ssOn = $('#bp-blades [data-b=ss]').classList.contains('on');
    physPut('takeoff', 0); BN.span = 1; benchTick(true); const ssIdle = $('#bp-blades [data-b=ss]').classList.contains('on');
    if (!bl || bl.close.some(x => x > 1)) bad.push(`triangles open by ${bl ? bl.close.map(x => x.toFixed(2)).join('/') : '?'} px`);
    if (!ssOn || ssIdle) bad.push(`supersonic lamp tip take-off ${ssOn}, idle ${ssIdle}`);
    BN.span = .7; physPut('takeoff', 1);
    ck('Physics: bench', !bad.length, bad.length ? bad.slice(0, 5).join('; ') : `${info.join('; ')}; exits sum to fuel; triangles close to ${Math.max(...bl.close).toFixed(2)} px; tip supersonic at take-off, not at idle`);
  });
  T('Physics: what if', () => {
    const bad = [];
    WI.auto = true; WI.v = Object.assign({}, WI.base || (wiInit(), WI.base)); WI.ver++;
    setPhys('whatif', { noFocus: true }); benchTick(true);
    const tv = k => ($(`#bp-whatif [data-tv=${k}]`) || {}).textContent, ts = k => ($(`#bp-whatif [data-ts=${k}]`) || {}).textContent || '';
    const tiles = [tv('tsfc'), tv('sp'), ts('D').split(' ')[0], (ts('eff').match(/\((.*) pts\)/) || [])[1]];
    if (tiles[0] !== '0%' || tiles[1] !== '0%' || tiles[2] !== '0%' || tiles[3] !== '0') bad.push(`baseline tiles ${tiles.join(', ')}`);
    const E = id => EXPS.find(x => x.id === id).res();
    const e1 = E('E1'), e2 = E('E2'), e3 = E('E3');
    [[e1, ['49%', '179 to 91', '16.7 to 15.1', '2.13 m to 2.98 m', '1.97 to 1.41']], [e2, ['+22%', '6.9% worse', '7.5% better']], [e3, ['5.7% better', '3.7% worse', 'wins again']]].forEach(([t, ws], k) => ws.forEach(w => { if (t.indexOf(w) < 0) bad.push(`E${k + 1} lacks "${w}"`); }));
    const inf = wiCase({ BPR: 16 }, false); if (inf.ok) bad.push('BPR 16 manual is feasible');
    WI.auto = false; WI.v = Object.assign({}, WI.base, { BPR: 16 }); WI.ver++; benchTick(true);
    const note = $('#bp-whatif [data-b=winf]'), txt = $('#bp-whatif').textContent;
    if (/NaN|Infinity/.test(txt)) bad.push('NaN on screen at BPR 16'); if (!note || note.hidden) bad.push('infeasible note hidden');
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; let nan = 0, okN = 0; const e0 = errlog.length;
    for (let k = 0; k < 500; k++) { const o = {}; WSL.forEach(s => { o[s.k] = s.min + (s.max - s.min) * rnd(); }); const r = wiCase(o, rnd() < .5); if (r.ok) { okN++; if (![r.tsfc, r.sp, r.D, r.th, r.pr, r.ov].every(isFinite)) nan++; } }
    WI.v = Object.assign({}, WI.base, { BPR: 2, OPR: 70, T4: 1200 }); WI.ver++; benchTick(true); if (/NaN|Infinity/.test($('#bp-whatif').textContent)) nan++;
    if (nan || errlog.length > e0) bad.push(`fuzz: ${nan} NaN, ${errlog.length - e0} errors`);
    WI.auto = snap.auto; WI.v = snap.wi || Object.assign({}, WI.base); WI.ver++;
    ck('Physics: what if', !bad.length, bad.length ? bad.slice(0, 5).join('; ') : `baseline tiles ${tiles.join(' ')}; E1 to E3 match 2.5; BPR 16 manual infeasible; fuzz 500 states, ${okN} feasible, no NaN`);
  });
  T('Physics: experiments', () => {
    const bad = [];
    setPhys('whatif', { noFocus: true }); startExp('E5');
    const opts = $$('[data-act=xpick]', BN.root); if (!opts.length) bad.push('no options'); if ($$('[data-act=xnext]', BN.root).length) bad.push('reveal before predict');
    const ex = EXPS.find(x => x.id === 'E5'), wrong = ex.opts.findIndex((o, i) => i !== ex.right);
    xPick(wrong); const t = BN.root.textContent;
    if (!/Most people say that/.test(t)) bad.push('no "most people say that" line');
    const stored = JSON.parse(store.get('jet-tree-exp') || '[]'); if (!stored.includes('E5')) bad.push('completion not stored');
    xClose();
    if (snap.xd == null) { try { localStorage.removeItem('jet-tree-exp'); } catch (e) {} } else store.set('jet-tree-exp', snap.xd);
    XP_.done = null;
    ck('Physics: experiments', !bad.length, bad.length ? bad.join('; ') : 'options before the answer; wrong pick gets "most people say that"; completion persists');
  });
  /* restore */
  try {
    if (!snap.phys) setPhys(null, { noFocus: true }); else setPhys(snap.phys, { noFocus: true });
    setCond(snap.cond, { silent: true, instant: true, keepLever: true }); APP.condK = PH.k = snap.k; setThrottle(snap.th); APP.thS = S.throttle;
    if (snap.stage === 'stop' && S.stop !== snap.stop) go(snap.stop); else if (snap.stage !== 'stop' && S.stage === 'stop') toOverview();
    if (snap.pcard && S.stage === 'stop') togglePCard(true, true);
    physFrame(); updateRail();
  } catch (e) { errlog.push('physChecks restore: ' + e.message); }
}
function selfTest(opts) {
  opts = opts || {};
  const R = [];
  const ck = (name, pass, detail) => R.push({ name, pass: pass === null ? null : !!pass, detail: detail == null ? '' : String(detail) });
  const T = (name, f) => { try { f(); } catch (e) { ck(name, false, 'exception: ' + e.message); } };
  T('Profiles valid', () => {
    const loops = SHELLS.map(s => [s.id, s.loop.pts]); let bad = [];
    loops.forEach(([id, P]) => { if (P.length < 3) bad.push(id + ' <3 pts'); if (P.some(p => p[1] < -1e-9)) bad.push(id + ' r<0'); if (selfIntersects(P)) bad.push(id + ' self-intersects'); });
    Object.keys(L).filter(k => k !== 'lip' && k !== 'linerDome').forEach(k => { if (!L[k].every((p, i) => !i || p[0] >= L[k][i - 1][0] - 1e-9)) bad.push(k + ' not monotonic'); });
    ck('Profiles valid', !bad.length, bad.length ? bad.join('; ') : `${loops.length} closed loops, ${Object.keys(L).length} lines`);
  });
  T('Area ratios', () => {
    const bpr = (2.00 ** 2 - 0.97 ** 2) / (0.92 ** 2 - 0.70 ** 2);
    const a = x => radiusAt('coreOuter', x) ** 2 - radiusAt('coreInner', x) ** 2, hpc = a(-1.90) / a(-0.15);
    const bn = (radiusAt('fanCaseIn', 0.6) ** 2 - radiusAt('coreCowlOut', 0.6) ** 2) / (radiusAt('fanCaseIn', -2.98) ** 2 - radiusAt('coreCowlOut', -2.98) ** 2);
    ck('Area ratios', Math.abs(bpr - 8.6) <= .1 && Math.abs(hpc - 5.0) <= .2 && Math.abs(bn - .54) <= .02, `bypass ${bpr.toFixed(2)}, HPC ${hpc.toFixed(2)}, bypass nozzle ${bn.toFixed(3)}`);
  });
  T('Geometry sane', () => {
    if (!E.built) return ck('Geometry sane', null, 'skipped: 3D not built');
    let nan = 0, empty = 0, n = 0;
    E.root.traverse(o => { if (!o.isMesh) return; n++; const g = o.geometry; ['position', 'normal'].forEach(a => { const A = g.attributes[a]; if (A) for (let i = 0; i < A.array.length; i++) if (!isFinite(A.array[i])) { nan++; break; } }); const c = g.index ? g.index.count : g.attributes.position.count; if (c < 3) empty++; });
    let open = [];
    SHELLS.forEach(s => { const w = WEDGE[s.wedge]; const g = revolveSolid({ pts: s.loop.pts, tags: s.loop.tags }, w[0], w[1], 24, {}); const b = closedEdges(g); if (b) open.push(s.id + ':' + b); g.dispose(); });
    ck('Geometry sane', !nan && !empty && !open.length, `${n} meshes, NaN ${nan}, empty ${empty}, open solids ${open.length ? open.join(' ') : 'none'}`);
  });
  T('Wall thickness', () => {
    let min = 9, who = '';
    SHELLS.forEach(s => { if (!s.loop.base || !s.loop.off) return; s.loop.base.forEach(p => { const d = distToPoly(p, s.loop.off); if (d < min) { min = d; who = s.id; } }); });
    ck('Wall thickness', min >= .02 - 1e-6, `minimum ${min.toFixed(4)} (${who})`);
  });
  T('Blade rows', () => {
    const bad = []; let worst = 0;
    const famLoft = {}; ['compR', 'compS', 'turbR', 'turbV', 'strut'].forEach(f => famLoft[f] = loftBlade(FAM[f], 5, 10, { rootCap: false }));
    ROWS.forEach(r => {
      const q = rowRadii(r), h = q.tip - q.hub, cas = radiusAt('coreOuter', r.x), hub0 = hubR(r.x);
      if (!(q.hub < q.tip)) bad.push(r.x + ' hub>=tip'); if (h < .04) bad.push(r.x.toFixed(2) + ' height ' + h.toFixed(3));
      if (r.rotor) { const c = cas - q.tip; if (c < .005 || c > .03) bad.push(r.x + ' clearance ' + c.toFixed(3)); }
      const P = famLoft[r.fam].pos;
      for (let i = 0; i < P.length; i += 3) {
        const x = r.x + P[i] * r.chord, y = q.hub + P[i + 1] * h, z = P[i + 2] * r.chord, rr = Math.hypot(y, z);
        const hi = radiusAt('coreOuter', x) + .02, lo = (x > 2.7 ? radiusAt('plug', x) : radiusAt('coreInner', x)) - .02;
        if (rr > hi + 1e-6 || rr < lo - 1e-6) { worst++; if (bad.length < 12) bad.push(`vertex x ${x.toFixed(3)} r ${rr.toFixed(3)} (${lo.toFixed(3)}..${hi.toFixed(3)}) row ${r.x.toFixed(3)} ${r.fam}`); }
      }
    });
    const o = ogvRadii(); if (o.tip - o.hub < .07) bad.push('ogv');
    ck('Blade rows', !bad.length && !worst, `${ROWS.length + 1} rows; problems: ${bad.join(', ') || 'none'}; vertices outside casing/hub: ${worst}`);
  });
  T('Fan', () => {
    const f = loftBlade(FANP, 9, 12, { wrap: true, x: FAN_X }); let mx = 0;
    for (let i = 0; i < f.pos.length; i += 3) mx = Math.max(mx, Math.hypot(f.pos[i + 1], f.pos[i + 2]));
    const n = E.built ? E.blades.find(b => b.userData.blade === 'fan').count : FAN_N;
    const tw = FANP.stagger[FANP.stagger.length - 1] - FANP.stagger[0], tip = FANP.radius[FANP.radius.length - 1], sol = FANP.chord[FANP.chord.length - 1] * n / (2 * Math.PI * tip);
    ck('Fan', n === 18 && mx <= 1.99 && tw >= 45 && sol >= .9 && sol <= 1.1, `${n} blades, tip radius ${mx.toFixed(4)}, twist ${tw}°, tip solidity ${sol.toFixed(2)}`);
  });
  T('Compressor squeeze', () => {
    const rs = ROWS.filter(r => r.hpc != null && r.rotor).map(r => { const q = rowRadii(r); return q.tip - q.hub; });
    ck('Compressor squeeze', rs[0] >= 4.5 * rs[rs.length - 1], `first ${rs[0].toFixed(3)}, last ${rs[rs.length - 1].toFixed(3)}, ratio ${(rs[0] / rs[rs.length - 1]).toFixed(2)}`);
  });
  T('Budget', () => {
    if (!E.built) return ck('Budget', null, 'skipped: 3D not built');
    const b = countBudget(), t = TIERS[S.tier];
    let info = '';
    if (GL.r && GL.r.info) info = `; renderer.info ${GL.r.info.render.triangles} tris, ${GL.r.info.render.calls} calls`;
    ck('Budget', b.tris <= t.tri && b.draws <= t.draws, `tier ${S.tier}: ${b.tris} triangles (cap ${t.tri}), ${b.draws} draw calls (cap ${t.draws}; spec ${t.specDraws}, relaxed, see notes)${info}`);
  });
  T('Framing', () => {
    if (!T3) return ck('Framing', null, 'skipped: no three.js');
    const fails = []; let minFill = 9;
    [[390, 760, 'phone'], [820, 900, 'pane'], [1280, 800, 'wide']].forEach(([W, H, cls]) => {
      const sts = [{ stage: 'overview', stop: null, exploded: false }].concat(STOPS.map((s, i) => ({ stage: 'stop', stop: i, exploded: false })));
      sts.forEach(st => { const r = framingCheck(W, H, cls, st); minFill = Math.min(minFill, r.fill); if (!r.inside || r.fill < .8 - 1e-6 || !r.anc) fails.push(`${W}x${H} ${st.stage}${st.stop != null ? st.stop : ''}${!r.inside ? ' box' : ''}${r.fill < .8 ? ' fill ' + r.fill.toFixed(2) : ''}${!r.anc ? ' anchor' : ''}`); });
    });
    ck('Framing', !fails.length, fails.length ? fails.join('; ') : `27 poses inside the safe rectangle, minimum fill ${(minFill * 100).toFixed(0)}%`);
  });
  T('Picking', () => {
    if (!E.built) return ck('Picking', null, 'skipped: 3D not built');
    const fails = [];
    const W = LAY.W, H = LAY.H, cls = LAY.cls;
    const tryPick = (st, i, label) => {
      const r = framingCheck(W, H, cls, st); const sv = { W: CAM.W, H: CAM.H }; CAM.W = W; CAM.H = H;
      const a = new T3.Vector3(...anchorWorld(i, st)).project(r.cam);
      const got = pickNDC(a.x, a.y, r.cam, st); CAM.W = sv.W; CAM.H = sv.H;
      if (got !== PARTS[i]) fails.push(`${label} ${PARTS[i]} -> ${got}`);
    };
    STOPS.forEach((s, i) => tryPick({ stage: 'stop', stop: i, exploded: false }, i, 'stop pose'));
    [0, 1, 2, 3, 4, 5, 7].forEach(i => tryPick({ stage: 'overview', stop: null, exploded: false }, i, 'overview'));
    ck('Picking', !fails.length, fails.length ? fails.join('; ') : '15 rays hit the right part');
  });
  T('Cutaway', () => {
    if (!E.built) return ck('Cutaway', null, 'skipped: 3D not built');
    const r = framingCheck(LAY.W, LAY.H, LAY.cls, { stage: 'overview', stop: null, exploded: false });
    const rc = new T3.Raycaster(); const o = r.cam.position.clone(); const d = new T3.Vector3(-1, .65, 0).sub(o).normalize(); rc.set(o, d);
    E.root.updateMatrixWorld(true);
    const hits = rc.intersectObjects(E.proxies, false);
    const first = hits[0] ? hits[0].object.userData.part : 'none';
    ck('Cutaway', first === 'compressor', `first proxy hit: ${first}`);
  });
  /* ---------- Part A checks (A9) ---------- */
  T('Core temperature', () => {
    /* knots: coreTempAt and the shader's uKn/uBy uniforms both read view(PH.at(th)) (physics.md 6, risk 4) */
    const bad = [];
    [0, .3, .6, .85, 1].forEach(th => { const v = PH.at(th).view; CORE_X.forEach((x, i) => { if (Math.abs(coreTempAt(x, th) - v.coreKnots[i]) > 1e-9) bad.push(`th ${th} knot ${i}`); }); if (Math.abs(bypassTempAt(5, th) - v.bypassKnots[2]) > 1e-9) bad.push(`th ${th} bypass exit`); });
    const glOK = /uniform float uKn\[10\];uniform float uBy\[3\];/.test(GLSL_KNOTS) && !/coreT\(float x,float k\)/.test(GLSL_RAMP);
    physFrame(); const v = PH.at(APP.thS).view, uni = U.kn.value.every((T, i) => Math.abs(T - v.coreKnots[i]) <= 1) && U.by.value.every((T, i) => Math.abs(T - v.bypassKnots[i]) <= 1);
    const a = coreTempAt(0.6, 1), b = coreTempAt(1.45, 1);
    ck('Core temperature', !bad.length && glOK && uni, `coreTempAt(0.6) ${a.toFixed(0)} °C, (1.45) ${b.toFixed(0)} °C at take-off; ${bad.length ? 'differ: ' + bad.slice(0, 4).join(', ') : '10 core and 3 bypass knots equal the model at 5 lever positions'}; GLSL ${glOK ? 'reads uniforms' : 'still baked'}; uniforms ${uni ? 'match the live point' : 'stale'}`);
  });
  T('Bearings', () => {
    const rng = { LP: [PROFILE.lpShaft.x0, PROFILE.lpShaft.x1], HP: [PROFILE.hpShaft.x0, PROFILE.hpShaft.x1] }, bad = [];
    BEARINGS.forEach(([x, r, ty, sh]) => { if (!rng[sh] || x < rng[sh][0] || x > rng[sh][1]) bad.push(`${x} outside ${sh}`); });
    const nb = BEARINGS.filter(b => b[2] === 'ball').length, nr = BEARINGS.filter(b => b[2] === 'roller').length;
    ck('Bearings', BEARINGS.length === 5 && nb === 2 && nr === 3 && !bad.length, `${BEARINGS.length} bearings, ${nb} ball, ${nr} roller${bad.length ? '; ' + bad.join(', ') : ', each on its own shaft'}`);
  });
  T('Budget, detail', () => {
    if (!E.built) return ck('Budget, detail', null, 'skipped: 3D not built');
    const t = TIERS[S.tier], save = E.detail.map(m => m.visible);
    E.detail.forEach(m => m.visible = false); const off = countBudget();
    E.detail.forEach(m => m.visible = true); const on = countBudget();
    E.detail.forEach((m, i) => m.visible = save[i]);
    const capOn = t.drawsDetail || t.draws;
    ck('Budget, detail', off.draws <= t.draws && on.draws <= capOn && off.tris <= t.tri && on.tris <= t.tri, `tier ${S.tier}: detail off ${off.draws} draws, ${off.tris} tris; on ${on.draws} draws (cap ${capOn}), ${on.tris} tris (cap ${t.tri}); ${E.detail.length} detail meshes`);
  });
  T('Detail layer', () => {
    if (!E.built) return ck('Detail layer', null, 'skipped: 3D not built');
    if (!TIERS[S.tier].details) return ck('Detail layer', true, `tier ${S.tier} builds no detail meshes (by design); VSV still turns`);
    const names = E.detail.map(m => m.userData.detail), need = ['vsvRings', 'vbv', 'hpcDetail', 'agb', 'shaftDetail', 'combDetail', 'holes', 'cascade'];
    const miss = need.filter(n => !names.includes(n));
    const vis = S.detail ? [] : E.detail.filter(m => m.visible).map(m => m.userData.detail);
    const ga = i => { const M = new T3.Matrix4(); E.vsv.getMatrixAt(i, M); return M.elements.slice(); };
    const idx = E.vsv.userData.inst.findIndex(o => o.row && o.row.vsv === 0);
    setVSV(0, true); const m0 = ga(idx); setVSV(1, true); const m1 = ga(idx); E.vsvSet = false; setVSV(APP.thS, S.detail);
    const differ = m0.some((v, i) => Math.abs(v - m1[i]) > 1e-4);
    ck('Detail layer', !miss.length && !vis.length && differ, `${E.detail.length} meshes (${[...new Set(names)].join(', ')})${miss.length ? '; missing ' + miss.join(',') : ''}${vis.length ? '; visible while off: ' + vis.join(',') : ''}; VSV at idle vs take-off ${differ ? 'differ' : 'identical'}`);
  });
  T('Detail pins', () => {
    if (!T3 || !E.built) return ck('Detail pins', null, 'skipped: 3D not built');
    const bad = []; let n = 0, minD = 1e9, maxMove = 0;
    [[1280, 800, 'wide'], [820, 900, 'pane'], [390, 844, 'phone']].forEach(([W, H, cls]) => {
      const sf = safeFor(W, H, cls, {});
      for (let i = 0; i < 8; i++) {
        const r = framingCheck(W, H, cls, { stage: 'stop', stop: i, exploded: false });
        const raw = pinsAt(i).map(p => { const v = new T3.Vector3(...localToWorldIn(p.g, pinLocal(p))).project(r.cam); return { id: p.id, x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H }; });
        const pts = pinLayout(raw, sf).map((q, k) => Object.assign(q, { id: raw[k].id }));
        raw.forEach((q, k) => { const mv = Math.hypot(q.x - pts[k].x, q.y - pts[k].y); maxMove = Math.max(maxMove, mv); if (mv > 80) bad.push(`${W}x${H} ${q.id} moved ${mv | 0}px`); });
        pts.forEach(q => { n++; if (q.x < sf.x || q.x > sf.x + sf.w || q.y < sf.y || q.y > sf.y + sf.h) bad.push(`${W}x${H} ${q.id} out (${q.x | 0},${q.y | 0})`); });
        for (let a = 0; a < pts.length; a++) for (let b = a + 1; b < pts.length; b++) { const d = Math.hypot(pts[a].x - pts[b].x, pts[a].y - pts[b].y); minD = Math.min(minD, d); if (d < 44) bad.push(`${W}x${H} ${pts[a].id}/${pts[b].id} ${d.toFixed(0)}px`); }
      }
    });
    ck('Detail pins', !bad.length, bad.length ? bad.slice(0, 8).join('; ') + (bad.length > 8 ? ` (+${bad.length - 8})` : '') : `${n} pins inside the safe rectangle at 3 sizes; closest pair ${minD.toFixed(0)} px; largest nudge from the anchor ${maxMove.toFixed(0)} px (with a leader)`);
  });
  T('Notes', () => {
    const bad = [];
    STOPS.forEach((s, i) => {
      const r = s.real; if (!r) return bad.push(`stop ${i + 1} none`);
      if (r.yes.length < 2 || r.simp.length < 2 || r.out.length < 2) bad.push(`stop ${i + 1} short`);
      r.yes.concat(r.simp).forEach(t => { if (t.length > 170) bad.push(`stop ${i + 1} line ${t.length}`); });
      r.out.forEach(([t, pid]) => { if (t.length > 170) bad.push(`stop ${i + 1} chip ${t.length}`); if (pid && !pinById(pid)) bad.push(`stop ${i + 1} chip names missing pin ${pid}`); });
    });
    const chips = STOPS.reduce((a, s) => a + (s.real ? s.real.out.filter(o => o[1]).length : 0), 0);
    ck('Notes', !bad.length, bad.length ? bad.join('; ') : `8 stops, each with 2+ true, 2+ simplified, 2+ left out; ${chips} "Show in 3D" chips, all name a pin`);
  });
  /* ---------- Part B checks (B9) ---------- */
  const xOrientNow = () => S.exploded || S.xk > 0 ? (LAY.x || computeXSafe()).orient : 'bench';
  const xRestore = () => { XS.k = -1; applyTeardown(S.xk, xOrientNow()); if (E.built) updateMaterials(1, S, APP.hoverPart, APP.glow, true); };
  const xCam = (W, H, P) => { const cam = new T3.PerspectiveCamera(30, W / H, .1, 200); const sv = { W: CAM.W, H: CAM.H }; CAM.W = W; CAM.H = H; setCamera(cam, P); CAM.W = sv.W; CAM.H = sv.H; return cam; };
  const SIZES = [[1280, 800, 'wide', false], [820, 900, 'pane', false], [390, 844, 'phone', false], [1280, 800, 'wide', true]];
  const xGeom = (W, H, cls, course, k) => {
    const xs = xsafeFor(W, H, cls, { courseOpen: course, headH: cls === 'phone' ? null : course ? 56 : 98 });
    applyTeardown(k, xs.orient);
    const P = xCamParams(k, xs.orient, xs, null, W, H), cam = xCam(W, H, P);
    const boxes = {}; XPARTS.forEach(p => { boxes[p.id] = partSilBox(p.id, cam, W, H); });
    return { xs, P, cam, boxes };
  };
  T('Cowls fade', () => {
    if (!E.built) return ck('Cowls fade', null, 'skipped: 3D not built');
    const mats = []; E.groups.gCowls.traverse(o => { if (o.isMesh && !o.userData.proxy) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => mats.push(m)); });
    applyTeardown(1, 'bench'); updateMaterials(1, S, null, APP.glow, true);
    const at1 = mats.filter(m => m.visible).length;
    applyTeardown(0, 'bench'); updateMaterials(1, S, null, APP.glow, true);
    const at0 = mats.filter(m => !m.visible || (m.transparent && m.opacity < .999)).length;
    xRestore();
    ck('Cowls fade', mats.length && !at1 && !at0, `${mats.length} cowl materials; visible at k=1: ${at1}; hidden or faded at k=0: ${at0}`);
  });
  T('Teardown separation', () => {
    if (!E.built) return ck('Teardown separation', null, 'skipped: 3D not built');
    const ext = (id, k) => { const p = XP[id], b = E.xbox[id], dx = xOffset(p.grps[0], k, 'bench').p[0]; return [b.min.x + dx, b.max.x + dx]; };
    const chain9 = ['inlet', 'fan', 'case', 'booster', 'hpc', 'comb', 'hpt', 'lpt', 'nozzle'], bad = [];
    let min9 = 9; for (let i = 1; i < chain9.length; i++) { const g = ext(chain9[i], 1)[0] - ext(chain9[i - 1], 1)[1]; min9 = Math.min(min9, g); if (g < .9) bad.push(`${chain9[i - 1]}/${chain9[i]} ${g.toFixed(2)} at k=1`); }
    const mods = XMODS.map(m => { const e = m.parts.map(id => ext(id, .55)); return [m.id, Math.min(...e.map(q => q[0])), Math.max(...e.map(q => q[1]))]; });
    let min5 = 9; for (let i = 1; i < mods.length; i++) { const g = mods[i][1] - mods[i - 1][2]; min5 = Math.min(min5, g); if (g < 1.0) bad.push(`${mods[i - 1][0]}/${mods[i][0]} ${g.toFixed(2)} at k=.55`); }
    const chain = ['booster', 'hpc', 'comb', 'hpt', 'lpt', 'nozzle'], g0 = chain.slice(1).map((id, i) => ext(id, 0)[0] - ext(chain[i], 0)[1]);
    for (let k = 0; k <= 1.0001; k += .02) {
      chain.slice(1).forEach((id, i) => { const g = ext(id, k)[0] - ext(chain[i], k)[1]; if (g < g0[i] - .001 && g < -.001) bad.push(`${chain[i]}/${id} ${g.toFixed(3)} at k=${k.toFixed(2)}`); });
      if (ext('inlet', k)[0] > ext('fan', k)[0]) bad.push(`inlet behind spinner at k=${k.toFixed(2)}`);
    }
    ck('Teardown separation', !bad.length, bad.length ? bad.slice(0, 6).join('; ') : `k=1: nine parts at least ${min9.toFixed(2)} apart; k=.55: five modules at least ${min5.toFixed(2)} apart; no overlap on the way`);
  });
  T('Shafts clear', () => {
    if (!E.built) return ck('Shafts clear', null, 'skipped: 3D not built');
    const bad = [];
    ['bench', 'stack'].forEach(orient => [.55, .7, .85, 1].forEach(k => {
      const so = xOffset('gShaft', k, orient).p, d = Math.hypot(so[1], so[2]), sb = E.xbox.shafts, sx = [sb.min.x + so[0], sb.max.x + so[0]], sr = XP.shafts.r;
      XPARTS.forEach(p => { if (p.id === 'shafts') return; const g = p.grps[0], o = xOffset(g, k, orient), b = E.xbox[p.id]; if (!b || o.o < .01) return;
        const px = [b.min.x + o.p[0], b.max.x + o.p[0]]; if (px[1] <= sx[0] || px[0] >= sx[1]) return;
        let clear;
        if (p.id === 'control') { const c = new T3.Vector3(0, (b.min.y + b.max.y) / 2 + o.p[1], (b.min.z + b.max.z) / 2 + o.p[2]); const hr = Math.hypot(b.max.y - b.min.y, b.max.z - b.min.z) / 2; clear = Math.hypot(c.y - so[1], c.z - so[2]) >= hr + sr; }
        else clear = d - sr >= p.r - 1e-6;
        if (!clear) bad.push(`${orient} k=${k} ${p.id}`);
      });
    }));
    ck('Shafts clear', !bad.length, bad.length ? bad.join('; ') : 'shaft exhibit clear of every part at k = .55 to 1, bench and stack');
  });
  T('Pure function', () => {
    if (!E.built) return ck('Pure function', null, 'skipped: 3D not built');
    const pos = () => GROUPS.map(g => E.groups[g].position.toArray().map(v => +v.toFixed(9)).join(',')).join('|') + '|' + E.root.rotation.z.toFixed(9);
    applyTeardown(.4, 'stack'); const direct = pos();
    for (let k = 0; k <= .4; k += .013) applyTeardown(k, 'stack'); applyTeardown(.4, 'stack'); const anim = pos();
    applyTeardown(0, 'stack'); const zero = GROUPS.every(g => E.groups[g].position.lengthSq() === 0) && E.root.rotation.z === 0 && XS.op.gCowls === 1;
    xRestore();
    ck('Pure function', direct === anim && zero, `k=0.4 direct ${direct === anim ? 'equals' : 'differs from'} animated; k=0 ${zero ? 'all zero, cowls opaque' : 'not zero'}`);
  });
  T('Orientation', () => {
    const o = SIZES.map(([W, H, cls, c]) => xsafeFor(W, H, cls, { courseOpen: c }).orient);
    const want = APP.mode === '2d' ? ['bench', 'bench', 'bench', 'bench'] : ['bench', 'stack', 'stack', 'stack'];
    ck('Orientation', o.join() === want.join(), SIZES.map(([W, H, cls, c], i) => `${W}x${H}${c ? '+course' : ''} ${o[i]}`).join(', '));
  });
  T('Teardown framing', () => {
    if (!E.built) return ck('Teardown framing', null, 'skipped: 3D not built');
    const bad = [], dia = [];
    SIZES.forEach(([W, H, cls, course]) => [.55, 1].forEach(k => {
      const G = xGeom(W, H, cls, course, k), lim = xLimits(W, H, G.xs, cls, course);
      const top = cls === 'phone' ? 52 : G.xs.orient === 'bench' ? 64 + 88 : G.xs.y - 14;
      Object.entries(G.boxes).forEach(([id, B]) => { if (!B) return; if (XS.op[XP[id].grps[0]] < .5) return; if (B.x0 < lim.l - 2 || B.x1 > lim.r + 2 || B.y0 < top - 2 || B.y1 > lim.b + 2) bad.push(`${W}x${H}${course ? '+course' : ''} k=${k} ${id} (${B.x0 | 0},${B.y0 | 0},${B.x1 | 0},${B.y1 | 0})`); });
      if (k === 1) { const B = G.boxes.case, d = G.xs.orient === 'bench' ? B.y1 - B.y0 : B.x1 - B.x0, need = cls === 'wide' && !course ? 270 : cls === 'pane' ? 120 : cls === 'phone' ? 125 : 95; /* pane and phone lowered from 150 and 135: the header sits above the stack (see accuracy-exploded-done.md) */ dia.push(`${W}x${H}${course ? '+course' : ''} ${d | 0}px`); if (d < need) bad.push(`${W}x${H} fan case ${d | 0} < ${need}`); }
    }));
    xRestore();
    ck('Teardown framing', !bad.length, (bad.length ? bad.slice(0, 6).join('; ') + '; ' : 'all parts inside the stage, clear of header and bar; ') + 'fan case ' + dia.join(', '));
  });
  T('Labels', () => {
    if (!E.built) return ck('Labels', null, 'skipped: 3D not built');
    const bad = []; let nlab = 0;
    const long = XPARTS.filter(p => p.role.length > 30).map(p => p.id); if (long.length) bad.push('long roles ' + long.join(','));
    SIZES.forEach(([W, H, cls, course]) => {
      const G = xGeom(W, H, cls, course, 1), lim = xLimits(W, H, G.xs, cls, course);
      const hdr = G.xs.orient === 'bench' && cls !== 'phone' ? { x: 24, y: 64, w: 420, h: 88 } : null;
      const items = xLabelSet(1).map(it => Object.assign(it, xLabelSize(it, false, { cls }), { hdr })).filter(it => it.a > .02);
      const lay = xLayoutLabels(items, Object.assign({}, G.boxes), W, H, G.xs, lim), parts = lay.filter(L => L.kind === 'part');
      nlab += parts.length; if (parts.length !== 11) bad.push(`${W}x${H} ${parts.length} labels`);
      lay.forEach(L => { if (L.x < 0 || L.y < 0 || L.x + L.w > W || L.y + L.h > H) bad.push(`${W}x${H} ${L.key} off screen`); if (L.h < 44) bad.push(`${L.key} hit ${L.h}`); });
      for (let i = 0; i < lay.length; i++) for (let j = i + 1; j < lay.length; j++) if (rectHit(lay[i], lay[j], 6 - 1e-6)) bad.push(`${W}x${H}${course ? '+c' : ''} ${lay[i].key}/${lay[j].key} close`);
      lay.forEach(L => Object.entries(G.boxes).forEach(([id, B]) => { if (!B || L.parts.includes(id)) return; const r = boxRect(B); if (rectHit(L, r, -2)) bad.push(`${W}x${H}${course ? '+c' : ''} ${L.key} over ${id}`); }));
    });
    xRestore();
    ck('Labels', !bad.length, bad.length ? bad.slice(0, 8).join('; ') + (bad.length > 8 ? ` (+${bad.length - 8})` : '') : `${nlab} part labels at 4 sizes, on screen, 6 px apart, clear of other parts; roles 30 characters or fewer`);
  });
  T('Teardown picking', () => {
    if (!E.built) return ck('Teardown picking', null, 'skipped: 3D not built');
    const bad = [];
    [[1280, 800, 'wide', false], [390, 844, 'phone', false]].forEach(([W, H, cls, course]) => {
      const G = xGeom(W, H, cls, course, 1); const sv = { W: CAM.W, H: CAM.H }; CAM.W = W; CAM.H = H;
      XPARTS.forEach(p => { const B = G.boxes[p.id]; const got = pickNDC(B.cx / W * 2 - 1, -(B.cy / H * 2 - 1), G.cam, { exploded: true, xk: 1, stage: 'overview' }); if (got !== 'x:' + p.id) bad.push(`${W}x${H} ${p.id} -> ${got}`); });
      CAM.W = sv.W; CAM.H = sv.H;
    });
    xRestore();
    ck('Teardown picking', !bad.length, bad.length ? bad.join('; ') : '22 rays (bench and stack) hit the right part');
  });
  T('Select', () => {
    if (!E.built) return ck('Select', null, 'skipped: 3D not built');
    const bad = []; let minFill = 9;
    [[1280, 800, 'wide'], [820, 900, 'pane'], [390, 844, 'phone']].forEach(([W, H, cls]) => {
      const xs = xsafeFor(W, H, cls, {}); applyTeardown(1, xs.orient);
      XPARTS.forEach(p => {
        const sp = xSelCam(p.id, xs.orient, W, H, cls), P = sp.P, cam = xCam(W, H, P), B = partSilBox(p.id, cam, W, H), f = sp.fit;
        const fill = Math.max((B.x1 - B.x0) / f.w, (B.y1 - B.y0) / f.h); minFill = Math.min(minFill, fill);
        if (B.x0 < f.x - 2 || B.x1 > f.x + f.w + 2 || B.y0 < f.y - 2 || B.y1 > f.y + f.h + 2) bad.push(`${W}x${H} ${p.id} outside`);
        if (fill < .6) bad.push(`${W}x${H} ${p.id} fill ${fill.toFixed(2)}`);
      });
    });
    /* dim targets: select, then clear */
    const st = Object.assign({}, S, { exploded: true, xsel: 'hpc' }); XS.k = 1;
    updateMaterials(1, st, null, APP.glow, true);
    const wrong = E.mats.filter(r => r.grp && Math.abs(r.k.dim - (XP.hpc.grps.includes(r.grp) ? 1 : .3)) > 1e-6).length;
    updateMaterials(1, Object.assign({}, st, { xsel: null }), null, APP.glow, true);
    const back = E.mats.filter(r => r.grp && Math.abs(r.k.dim - 1) > 1e-6).length;
    xRestore();
    if (wrong) bad.push(`${wrong} materials with the wrong dim`); if (back) bad.push(`${back} not restored`);
    ck('Select', !bad.length, bad.length ? bad.slice(0, 6).join('; ') : `33 close-ups inside their fitting rectangle, fill at least ${(minFill * 100).toFixed(0)}%; others dim to 0.3, clearing restores 1`);
  });
  T('Teardown budget', () => {
    if (!E.built) return ck('Teardown budget', null, 'skipped: 3D not built');
    const sv = S.xk; S.xk = 1; applyTeardown(1, 'bench'); syncFx(1); updateMaterials(1, Object.assign({}, S, { exploded: true }), null, APP.glow, true);
    const b = countBudget(), t = TIERS[S.tier];
    S.xk = sv; xRestore(); syncFx(S.xk);
    ck('Teardown budget', b.draws <= 60 && b.tris <= t.tri, `k=1: ${b.draws} draws (cap 60), ${b.tris} triangles (cap ${t.tri})`);
  });
  T('A11y', () => {
    buildXLabels(); buildXBar();
    const ids = $$('#xlabs .xlab').map(b => b.getAttribute('data-xp')), order = ids.join() === XPARTS.map(p => p.id).join();
    const sv = S.xk, vt = [0, .18, .55, 1].map(k => { S.xk = k; updateXBar(); return $('#xk').getAttribute('aria-valuetext'); }); S.xk = sv; updateXBar();
    const names = ['Whole', 'Cowls off', 'Big pieces', 'Every part'], ok = vt.every((v, i) => v && v.indexOf(names[i]) === 0);
    ck('A11y', ids.length === 11 && order && ok, `#xlabs: ${ids.length} buttons ${order ? 'in part order' : 'out of order'}; scrubber: ${vt.join(' / ')}`);
  });
  T('State rules', () => {
    if (opts.noWalk) return ck('State rules', null, 'skipped');
    const snap = stateSnap(), bad = [], hm0 = store.get('jet-tree-xpl');
    try {
      if (APP.introActive) endIntro(true);
      if (S.layer === 'course') closeCourse(true);
      go(2); setHeat(true); setExploded(true, { instant: true, noFocus: true });
      if (!(S.exploded && S.stage === 'overview' && !S.heat)) bad.push(`after open: stage ${S.stage}, heat ${S.heat}`);
      go(3); if (S.exploded) bad.push('go(i) left it exploded');
      applyXSwitches({ explode: '1', part: 'hpc' }); if (!(S.exploded && S.xsel === 'hpc' && S.xk === 1)) bad.push(`hash explode=1&part=hpc gave ${S.exploded}/${S.xsel}/${S.xk}`);
      xDeselect(true); if (S.xsel) bad.push('deselect');
      setExploded(false, { instant: true, noFocus: true }); if (S.exploded || S.xk !== 0) bad.push('assemble');
      /* reduced motion: opening jumps to k = 1 and starts no timeline */
      const rm = S.reducedMotion; S.reducedMotion = true; setExploded(true, { noFocus: true });
      if (!(S.xk === 1 && !APP.xtl)) bad.push(`reduced motion: k ${S.xk}, timeline ${!!APP.xtl}`);
      setExploded(false, { noFocus: true }); S.reducedMotion = rm;
      if (S.xk !== 0) bad.push('rm assemble');
    } catch (e) { bad.push('exception ' + e.message); }
    stopXTl(); if (S.exploded) setExploded(false, { instant: true, noFocus: true });
    if (hm0 == null) { try { localStorage.removeItem('jet-tree-xpl'); } catch (e) {} }
    if (snap.heat !== S.heat) setHeat(snap.heat);
    if (snap.stage === 'stop') go(snap.stop); else toOverview();
    ck('State rules', !bad.length, bad.length ? bad.join('; ') : 'teardown only in overview with heat off; go() assembles; hash part selects; reduced motion jumps to k=1 with no timeline');
  });
  T('Readouts', () => {
    /* take-off page state matches the prose (physics.md 6): ~630 °C and ~40x, 1,600 °C and ~38x, ~610 °C and ~1.5x, nozzle 1x */
    const k0 = PH.k; PH.k = 0;
    const exT = [15, 57, 630, 1600, 610, 530], exP = [1, 1.5, 40, 38, 1.5, 1]; const bad = [];
    for (let i = 0; i < 6; i++) { const a = readouts(i, 1), b = readouts(i, 0); if (a.length !== 3) bad.push(`stop ${i} has ${a.length} readouts`); if (a[0].v !== exT[i] || a[1].v !== exP[i]) bad.push(`stop ${i} th1 ${a[0].v}/${a[1].v}`); [0, 1, 2].forEach(k => { if (isNaN(b[k].v)) bad.push('NaN'); if (i > 0 && k < 2 && b[k].v >= a[k].v && a[k].v > 1) bad.push(`stop ${i} th0 not lower`); }); }
    const sh = readouts(6, 1), ct = readouts(7, 1);
    if (sh[0].v !== 2600 || sh[1].v !== 10500) bad.push(`shafts ${sh[0].v}/${sh[1].v}`);
    if (ct[0].v.toFixed(0) !== '307' || ct[1].v.toFixed(1) !== '3.2' || ct[2].txt !== 'gas temperature') bad.push(`control ${ct[0].v.toFixed(0)} kN ${ct[1].v.toFixed(2)} L/s ${ct[2].txt}`);
    [6, 7].forEach(i => { const a = readouts(i, 1), b = readouts(i, 0); [0, 1].forEach(k => { if (isNaN(a[k].v) || isNaN(b[k].v) || b[k].v >= a[k].v) bad.push(`stop ${i}`); }); });
    PH.k = k0;
    ck('Readouts', !bad.length, bad.length ? bad.join('; ') : 'take-off 15/57/630/1,600/610/530 °C, 1/1.5/40/38/1.5/1×, 2,600 and 10,500 rpm, 307 kN, 3.2 L/s, held by gas temperature; idle all lower');
  });
  T('Next up', () => {
    const fresh = new Set(); const a = nextUp(3, 'new', fresh);
    const first = a[0]; const ok1 = first && first.l === 1 && (first.m === 'A' || first.m === 'F');
    fresh.add(first.id); const b = nextUp(1, 'new', fresh)[0];
    const all = new Set(NODES.map(n => n.id)); const c = nextUp(3, 'new', all);
    ck('Next up', ok1 && b && b.id !== first.id && c.length === 0, `first ${first && first.id} (${first && first.name}), then ${b && b.id}, all learned -> ${c.length}`);
  });
  T('Data', () => {
    const preOK = NODES.every(n => n.pre.every(p => BY[p])), an = NODES.every(n => n.an && n.an.length > 3);
    ck('Data', MODS.length === 13 && NODES.length === 171 && preOK && an, `${MODS.length} modules, ${NODES.length} concepts, prerequisites ${preOK ? 'ok' : 'missing'}, analogies ${an ? 'ok' : 'missing'}`);
  });
  T('Chrome area', () => {
    const has = $('#rail').getBoundingClientRect().width > 0;
    if (!has) return ck('Chrome area', null, 'skipped: no layout engine (measured in the browser run)');
    const sv = { stage: S.stage, stop: S.stop, layer: S.layer };
    let worst = 0, at = '';
    for (let i = 0; i < 8; i++) { S.stage = 'stop'; S.stop = i; capKey = null; renderCaption(true); const a = chromeArea(); if (a > worst) { worst = a; at = i; } }
    S.stage = sv.stage; S.stop = sv.stop; capKey = null; renderCaption(true);
    const lim = LAY.cls === 'phone' ? .60 : .42; /* phone raised from 56% to 60%: polish-1 item 6 sets the stop sheet to min(50% of H, 400) */
    ck('Chrome area', worst <= lim, `${LAY.W}x${LAY.H} ${LAY.cls}: worst ${(worst * 100).toFixed(1)}% at stop ${+at + 1} (limit ${Math.round(lim * 100)}%)`);
  });
  T('Text size', () => {
    if (!$('#rail').getBoundingClientRect().width) return ck('Text size', null, 'skipped: no layout engine (measured in the browser run)');
    const small = [];
    $$('body *').forEach(el => { if (!el.getClientRects().length) return; const own = Array.from(el.childNodes).some(n => n.nodeType === 3 && n.textContent.trim()); if (!own) return; if (el.closest('svg') && !el.closest('#rail')) return; const fs = parseFloat(getComputedStyle(el).fontSize); if (fs < 14 - .01) small.push((el.id || el.className || el.tagName) + ':' + fs); });
    ck('Text size', !small.length, small.length ? small.slice(0, 6).join(', ') : 'no visible text under 14 px');
  });
  T('No leader in stops', () => {
    const sv = { stage: S.stage, stop: S.stop, layer: S.layer }; const bad = [];
    for (let i = 0; i < 8; i++) { S.stage = 'stop'; S.stop = i; APP.hoverStop = null; drawLeader(); if ($('#leader polyline')) bad.push(i + 1); }
    S.stage = sv.stage; S.stop = sv.stop; drawLeader();
    ck('No leader in stops', !bad.length, bad.length ? 'leader at stops ' + bad.join(', ') : 'no leader line drawn in any of the 8 stops');
  });
  const hasLayout = () => $('#rail').getBoundingClientRect().width > 0;
  const withStops = f => { const sv = { stage: S.stage, stop: S.stop }; const out = []; for (let i = 0; i < 8; i++) { S.stage = 'stop'; S.stop = i; capKey = null; renderCaption(true); computeSafe(); out.push(f(i)); } S.stage = sv.stage; S.stop = sv.stop; capKey = null; renderCaption(true); computeSafe(); return out; };
  T('One accent in caption', () => {
    if (!hasLayout()) return ck('One accent in caption', null, 'skipped: no layout engine');
    const acc = 'rgb(255, 79, 0)';
    const r = withStops(i => $$('#cap *').filter(e => { if (!e.getClientRects().length) return false; const cs = getComputedStyle(e); return cs.backgroundColor === acc || (cs.color === acc && Array.from(e.childNodes).some(n => n.nodeType === 3 && n.textContent.trim())); }).length);
    const bad = r.map((n, i) => n !== 1 ? `stop ${i + 1}: ${n}` : null).filter(Boolean);
    ck('One accent in caption', !bad.length, bad.length ? bad.join('; ') : 'exactly one accent element in the caption at every stop');
  });
  T('Caption fits', () => {
    if (!hasLayout() || LAY.cls !== 'wide') return ck('Caption fits', null, 'skipped: needs a wide layout in a browser');
    const r = withStops(i => { const c = $('#cap .capbody'); return c ? c.scrollHeight - c.clientHeight : 0; });
    const bad = r.map((d, i) => d > 1 ? `stop ${i + 1} +${d}px` : null).filter(Boolean);
    ck('Caption fits', !bad.length, `${LAY.W}x${LAY.H}: ` + (bad.length ? bad.join('; ') : 'no stop caption scrolls'));
  });
  T('Controls clear of engine', () => {
    if (!hasLayout() || !E.built) return ck('Controls clear of engine', null, 'skipped: needs layout and 3D');
    const ctl = () => $$('#top button, #ctlBtn').filter(b => b.getClientRects().length && getComputedStyle(b).visibility !== 'hidden').map(b => [b, b.getBoundingClientRect()]);
    const bad = [];
    const test = (st, label) => { const P = poseFor(st, LAY.safe), sf = LAY.safe, k = Math.min(sf.w / P.w, sf.h / P.h), fw = P.w * k, fh = P.h * k, cx = sf.x + sf.w / 2, cy = sf.y + sf.h / 2; const R = { l: cx - fw / 2, r: cx + fw / 2, t: cy - fh / 2, b: cy + fh / 2 }; ctl().forEach(([b, q]) => { if (q.right > R.l && q.left < R.r && q.bottom > R.t && q.top < R.b) bad.push(`${label} ${b.id || b.className}`); }); };
    const sv = { stage: S.stage, stop: S.stop };
    S.stage = 'overview'; S.stop = null; capKey = null; renderCaption(true); computeSafe(); test(S, 'overview');
    withStops(i => test(S, 'stop ' + (i + 1)));
    S.stage = sv.stage; S.stop = sv.stop; capKey = null; renderCaption(true); computeSafe();
    ck('Controls clear of engine', !bad.length, bad.length ? bad.slice(0, 6).join('; ') : `${LAY.cls}: no button overlaps the fitted engine rectangle at 9 poses`);
  });
  T('Text size, new UI', () => {
    if (!$('#rail').getBoundingClientRect().width || opts.noWalk) return ck('Text size, new UI', null, 'skipped: no layout engine (measured in the browser run)');
    const snap = stateSnap(), det = S.detail, small = [], seen = { lab: 0, card: 0, pin: 0, note: 0 };
    const scan = (root, tag) => $$('*', root).forEach(el => { if (!el.getClientRects().length) return; const own = Array.from(el.childNodes).some(n => n.nodeType === 3 && n.textContent.trim()); if (!own) return; seen[tag]++; const fs = parseFloat(getComputedStyle(el).fontSize); if (fs < 14 - .01) small.push(tag + ' ' + (el.id || el.className || el.tagName) + ':' + fs); });
    let lowHit = [];
    try {
      if (S.layer === 'course' && LAY.cls !== 'wide') closeCourse(true);
      setExploded(true, { instant: true, noFocus: true }); placeXLabels(true); placeXLabels(true);
      scan($('#xlabs'), 'lab'); scan($('#xhead'), 'lab'); scan($('#xbar'), 'lab');
      lowHit = $$('#xlabs .xlab').filter(b => b.getClientRects().length && b.getBoundingClientRect().height < 44 - .5).map(b => b.getAttribute('data-xp'));
      xSelect('hpc', { noFocus: true }); scan($('#xcard'), 'card');
      setExploded(false, { instant: true, noFocus: true });
      S.detail = true; syncDetail(); go(2); renderPins(); const pb = $('#pins .dpin'); if (pb) { showPinCard(pb); scan($('#pins'), 'pin'); scan($('#pcard'), 'pin'); hidePinCard(); }
      capKey = null; renderCaption(true); toggleNote(true, true); scan(LAY.cls === 'phone' ? $('#rnoteIn') : $('#rnote'), 'note'); toggleNote(false, true);
    } catch (e) { small.push('exception ' + e.message); }
    if (S.exploded) setExploded(false, { instant: true, noFocus: true });
    S.detail = det; syncDetail();
    if (snap.stage === 'stop') go(snap.stop); else toOverview();
    const ok = !small.length && !lowHit.length && seen.lab && seen.card && seen.pin && seen.note;
    ck('Text size, new UI', ok, small.length || lowHit.length ? small.slice(0, 6).concat(lowHit.map(x => 'label hit < 44: ' + x)).join(', ') : `labels, header, bar, card, pins and note: no text under 14 px, label hit areas 44 px or more (${JSON.stringify(seen)})`);
  });
  if (!opts.noPhys) physChecks(T, ck);
  T('State machine', () => {
    if (opts.noWalk) return ck('State machine', null, 'skipped');
    const snap = { learned: new Set(learned), tour: tourMax, st: stateSnap() };
    const rawTour = store.get('jet-tree-tour'), rawL = store.get('jet-tree-learned');
    const log0 = APP.log.length; let err = null;
    try {
      if (APP.introActive) endIntro(true);
      if (S.layer === 'course') closeCourse(true);
      toOverview(); for (let i = 0; i < 8; i++) { if (S.stage === 'stop' && S.stop === 7) break; if (S.stage === 'stop') go(S.stop + 1); else go(0); }
      finish(); UI.openCourse({ view: 'home' }); UI.openCourse({ view: 'module', k: 'M' }); UI.openCourse({ view: 'concept', id: 'm1' });
      setLearned('m1', true); closeCourse(true);
    } catch (e) { err = e.message; }
    const seq = APP.log.slice(log0);
    const want = [/^overview$/, /^stop:0$/, /^stop:1$/, /^stop:2$/, /^stop:3$/, /^stop:4$/, /^stop:5$/, /^stop:6$/, /^stop:7$/, /^finish$/, /\/home$/, /\/module$/, /\/concept$/, /^(finish|stop:\d)$/];
    const got = seq.filter((s, i) => s !== seq[i - 1]);
    let wi = 0; got.forEach(g => { if (wi < want.length && want[wi].test(g)) wi++; });
    const pass = !err && learned.has('m1') && wi === want.length && S.layer === 'stage';
    learned.clear(); snap.learned.forEach(x => learned.add(x)); tourMax = snap.tour;
    if (rawTour == null) { try { localStorage.removeItem('jet-tree-tour'); } catch (e) {} } else store.set('jet-tree-tour', rawTour);
    if (rawL == null) { try { localStorage.removeItem('jet-tree-learned'); } catch (e) {} } else store.set('jet-tree-learned', rawL);
    updateProgressUI();
    S.exploded = snap.st.exploded; S.heat = snap.st.heat;
    if (snap.st.stage === 'stop') go(snap.st.stop); else toOverview();
    $('#nudge').classList.remove('on');
    ck('State machine', pass, err ? 'exception ' + err : got.join(' > '));
  });
  const pass = R.every(r => r.pass !== false);
  try { console.table && console.table(R); } catch (e) {}
  return { pass, passed: R.filter(r => r.pass === true).length, skipped: R.filter(r => r.pass === null).length, failed: R.filter(r => r.pass === false).length, results: R, errors: errlog.slice() };
}
function meshBox(root, noDetail) {
  const b = new T3.Box3(), v = new T3.Vector3(), M = new T3.Matrix4(), I = new T3.Matrix4();
  root.updateMatrixWorld(true);
  root.traverse(o => {
    if (!o.isMesh || o.userData.proxy || o.userData.fx || (noDetail && o.userData.role === 'detail')) return;
    const p = o.geometry.attributes.position.array, n = o.isInstancedMesh ? o.count : 1;
    for (let i = 0; i < n; i++) { if (o.isInstancedMesh) { o.getMatrixAt(i, I); M.multiplyMatrices(o.matrixWorld, I); } else M.copy(o.matrixWorld); for (let k = 0; k < p.length; k += 3 * 4) { v.set(p[k], p[k + 1], p[k + 2]).applyMatrix4(M); b.expandByPoint(v); } }
  });
  return b;
}
function report() {
  const b = E.built ? countBudget() : null;
  const poses = {};
  if (T3) { [['overview', { stage: 'overview' }]].concat(STOPS.map((s, i) => [s.id, { stage: 'stop', stop: i }])).forEach(([n, st]) => { const p = camParams(poseFor(Object.assign({ exploded: S.exploded }, st), LAY.safe), LAY.safe, LAY.W, LAY.H); poses[n] = { target: p.t, az: p.az, el: p.el, dist: +p.dist.toFixed(3), center: [Math.round(p.cx), Math.round(p.cy)] }; }); }
  const boxes = {};
  if (E.built) GROUPS.forEach(g => { const bb = new T3.Box3(); const bb2 = meshBox(E.groups[g]); bb.copy(bb2); if (!bb.isEmpty()) boxes[g] = [bb.min.toArray().map(v => +v.toFixed(2)), bb.max.toArray().map(v => +v.toFixed(2))]; });
  return { tier: S.tier, mode: APP.mode, budget: b, safe: LAY.safe, poses, boxes, proof: E.proofStats || null, errors: errlog.slice() };
}
W_.__jet = {
  state: stateSnap,
  go: i => go(i == null ? null : i), next: () => S.stage === 'stop' ? (S.stop < 7 ? go(S.stop + 1) : finish()) : go(0), prev: () => S.stage === 'stop' && S.stop > 0 ? go(S.stop - 1) : toOverview(),
  explode: b => setExploded(b), xk: v => { stopXTl(); setXk(v > 1 ? v / 100 : v); }, part: id => id ? xSelect(id, { noFocus: true }) : xDeselect(true), detail: b => setDetail(b), heat: b => setHeat(b), throttle: v => { setThrottle(v); APP.thS = S.throttle; },
  open: s => { s = String(s || 'course'); if (s === 'course') return UI.openCourse({ view: 'home' }); const [t, v] = s.split(':'); if (t === 'm') return UI.openCourse({ view: 'module', k: v.toUpperCase() }); if (t === 'c') return UI.openCourse({ view: 'concept', id: v }); },
  close: () => closeCourse(), search: t => { openSearch(); const q = $('#q'); q.value = t || ''; renderSearch(q.value); return SR.list.map(r => r.type + ':' + (r.i != null ? r.i : r.k || r.id)); },
  report, selfTest, skipIntro: () => endIntro(true), redraw: () => { APP.proofDirty = true; }, errors: () => errlog.slice(), learnAll: b => { NODES.forEach(n => b === false ? learned.delete(n.id) : learned.add(n.id)); saveLearned(); updateProgressUI(); renderCaption(true); },
  dive: (k, d) => { if (d) DIVES[k] = d; else delete DIVES[k]; if (S.layer === 'course') renderSheet('none'); capKey = null; renderCaption(true); },
  setTour: v => { tourMax = v; renderCaption(true); updateRail(); }, profile: p => { S.profile = p; if (S.layer === 'course') renderSheet('none'); }
};
W_.__jet._i = () => ({ BN, WI, EXPS, XP_, PC, wiCase, PH, U, JP, coreTempAt, readouts, physFrame, GLSL_RAMP, XS, XL, XP, XPARTS, E, S, APP, ROWS, L, SHELLS, radiusAt, rowRadii, loftBlade, FAM, LAY, CAM, SC, GL, hubR, T3, POSE });
