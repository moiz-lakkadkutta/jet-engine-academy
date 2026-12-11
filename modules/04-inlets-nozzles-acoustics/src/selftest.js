
/* ================================================================
   09 Self-test (§9): window.__modI.selfTest()
   ================================================================ */
function safeFor(W, Hh, cls, dockH) {
  /* the same rules as computeSafe(), for an arbitrary viewport */
  if (cls === 'wide') { const right = W - (W >= 1500 ? 560 : 480), top = 108, bottom = Hh - (dockH ? dockH + 32 : 24); return { x: 24, y: top, w: right - 24 - 72, h: bottom - top }; }
  if (cls === 'pane') { const top = 104, bottom = Hh / 2 - (dockH ? dockH + 18 : 12); return { x: 16, y: top, w: W - 32 - 56, h: Math.max(80, bottom - top) }; }
  const top = 98, sheetTop = Hh - DETENT.half(Hh), bottom = sheetTop - (dockH ? dockH + 12 : 8); return { x: 8, y: top, w: W - 16 - 44, h: Math.max(90, bottom - top) };
}
function selfTest(opts) {
  opts = opts || {};
  const R = [], near = (a, b, tol) => Math.abs(a - b) <= Math.abs(b) * (tol == null ? .005 : tol);
  const t = (name, got, want, tol, note) => { const ok = Array.isArray(want) ? got >= want[0] && got <= want[1] : near(got, want, tol); R.push({ name, ok, got: typeof got === 'number' ? +got.toFixed(5) : got, want, note }); };
  const ok = (name, cond, got, note) => R.push({ name, ok: !!cond, got, note });
  /* ---- numeric ---- */
  t('critical NPR', PH.critNPR(), 1.8929); t('A/A* at M 2', PH.AAs(2), 1.6875); t('subsonic root of 1.6875', PH.MfromAAs(1.6875, false), .3722);
  const ns = PH.NS(2); t('NS(2) M2', ns.M2, .5774); t('NS(2) p ratio', ns.p21, 4.5); t('NS(2) pt ratio', ns.pt21, .7209);
  const B = PH.nozzleBounds(1.6875); t('regime bound 1', B.n1, 1.1004); t('regime bound 2', B.n2, 1.7388); t('regime bound 3 (design)', B.nd, 7.824);
  t('shock Mach at NPR 1.5', PH.nozzle(1.5, 1.6875).Ms, 1.846);
  [[1.5, .662], [3, .9156], [5, .9873], [7.824, 1], [20, .9747]].forEach(q => t('Cfg C-D at NPR ' + q[0], PH.Cfg(q[0], 1.6875), q[1], .006));
  [[2.2, .9996], [2.5, .9982], [3, .9939], [4, .9825], [8, .9426]].forEach(q => t('Cfg convergent at NPR ' + q[0], PH.Cfg(q[0], 1), q[1], .006));
  t('C-D beats convergent above NPR', PH.cdCrossing(1.6875), 4.42, .01);
  const os = PH.OS(2, 10); t('OS(2,10°) β', os.beta, 39.31); t('OS(2,10°) M2', os.M2, 1.641); t('OS(2,10°) pt', os.pt, .9846);
  t('two-ramp recovery at M 2', PH.rampInlet(2, [10, 10]).rec, .9549); t('θmax(2)', PH.thetaMax(2), [22.9, 23.0]);
  t('Kantrowitz(2)', PH.kantrowitz(2), .822); t('MFR take-off', PH.MFR(.2, .72, 1.3), 2.11); t('MFR cruise', PH.MFR(.8, .7, 1.3), .73); t('MFR descent', PH.MFR(.8, .35, 1.3), .45, .01);
  const z = PH.sizeNozzle(100, 1000, 300000, 101325, 1.33); t('sizing A8', z.A8, .2655); t('sizing NPR', z.NPR, 2.961); t('sizing Me', z.Me, 1.369); t('sizing Ae/A8', z.ar, 1.103); t('sizing Ve', z.Ve, 739.1); t('sizing thrust (ideal C-D)', z.F, 73900); t('sizing thrust (convergent)', z.Fc, 73380);
  const z2 = PH.sizeNozzle(35, 1000, 105000, 22600, 1.33); t('sizing at 11 km: NPR', z2.NPR, 4.646); t('sizing at 11 km: Ae/A8', z2.ar, 1.336);
  const z3 = PH.sizeNozzle(104, 2000, 285000, 101325, 1.30); t('reheat: A8', z3.A8, .4143); t('reheat: thrust', z3.F, 106880);
  t('mixer gain', PH.mixGain(5, 750, 284), 1.0220, .001); t('dB sum 80+80', PH.dBsum([80, 80]), 83.01, .0005); t('dB sum 90+80', PH.dBsum([90, 80]), 90.41, .0005);
  t('A-weighting at 100 Hz', PH.Aweight(100), -19.1, .01); t('hook ΔL at 300 m/s', PH.hookDL(300), -18.06, .002);
  t('Lighthill P(600 m/s, 0.589 m)', PH.lighthill(600, .589) / 1000, 62.8, .01, 'P = 1e-4·ρU³(U/c)⁵·(πD²/4) with ρ 1.225, c 340 gives 62.8 kW, as the copy says (63 kW).');
  t('liner, lumped', PH.linerLumped(.08, .025, .001, .0012), 2173, .002); t('liner, exact', PH.linerExact(.08, .025, .001, .0012), 1872, .002); t('bottle', PH.bottle(330e-6, .019, .05), 200, .005);
  t('BPF CFM56-class', PH.BPF(24, 5175), 2070, .001); t('BPF LEAP-class', PH.BPF(18, 3856), 1157, .001); t('BPF GE90-class', PH.BPF(22, 2355), 864, .001);
  const ty1 = PH.tyler(1, 18, 40, .9), ty2 = PH.tyler(2, 18, 40, .9); ok('Tyler-Sofrin n=1 (B18, V40): m = −22, cut off', ty1.m === -22 && !ty1.cutOn, ty1.m + (ty1.cutOn ? ' on' : ' off')); ok('Tyler-Sofrin n=2: m = −4, cut on', ty2.m === -4 && ty2.cutOn, ty2.m + (ty2.cutOn ? ' on' : ' off'));
  const c3 = PH.ch3(79, 2); t('Chapter 3 lateral at 79 t', c3.lat, 97.0, .002); t('Chapter 3 flyover at 79 t', c3.fly, 91.9, .002); t('Chapter 3 approach at 79 t', c3.app, 100.7, .002);
  [[1, .872], [.4, .949], [.2, .974]].forEach(q => t('BLI ratio f=' + q[0], PH.bli(230, 80, q[0], .15).ratio, q[1], .002));
  t('reverser force', PH.reverser({ mf: 250, vf: 230, mc: 45, vc: 330, theta: 45, v0: 70 }).total / 1000, 42.3, .01);
  t('fan-trade minimum FPR (classic)', PH.fanTradeMin('classic').FPR, [1.55, 1.65]); t('fan-trade minimum fuel (classic)', PH.fanTradeMin('classic').fuel, .3049, .003); t('fan-trade minimum FPR (slim)', PH.fanTradeMin('slim').FPR, [1.48, 1.54]);
  t('nacelle drag at FPR 1.5 (worked-example class)', PH.fanTrade(1.5, 'classic', 1).Dnac, 871, .01);
  /* Chapter 4 "any two points" uses the two smallest margins */
  { const c = PH.certify(79, 2, { lat: 96, fly: 91, app: 91 }); ok('Chapter 4: 96/91/91 at 79 t fails (smallest pair 1.89)', c.c3 && c.cum > 10 && !c.c4, 'cum ' + c.cum.toFixed(1) + ', c4 ' + c.c4); }
  { const c = PH.certify(79, 2, { lat: 94, fly: 89, app: 96 }); ok('Chapter 4: 94/89/96 at 79 t passes', c.c4, 'c4 ' + c.c4); }
  /* i9 directivity: power-conserving, peaks 39 to 47 degrees from the jet axis */
  [200, 400, 600].forEach(U => { let mx = -99, at = 0; for (let a = 20; a <= 150; a++) { const d = PH.directivity(U, a); if (d > mx) { mx = d; at = a; } } let m = 0; for (let i = 0; i < 180; i++) { const th = (i + .5) * Math.PI / 180; m += Math.pow(10, PH.directivity(U, th * 180 / Math.PI) / 10) * Math.sin(th) * Math.PI / 180; } ok('directivity at U ' + U + ': peak 38–48°, +4–8 dB, mean power 1', at >= 38 && at <= 48 && mx > 4 && mx < 8.5 && Math.abs(m / 2 - 1) < .03, at + '°, +' + mx.toFixed(1) + ' dB, mean ' + (m / 2).toFixed(3)); });
  ok('directivity at 90° is below 0 dB (U 400)', PH.directivity(400, 90) < 0, PH.directivity(400, 90).toFixed(1));
  /* i1 two-branch lip: thresholds at take-off throttle, forward-speed relief, part-power diffusion */
  const cwSep = (Mth, CR, M0) => { let v = 0; while (v < 60) { const L = PH.lipPeak(Mth, CR, M0, v); if (L.shock || L.diff) break; v += .5; } return v; };
  t('lip: static crosswind limit, CR 1.3, throat M .72', cwSep(.72, 1.3, 0), [18, 19]); t('lip: static limit, CR 1.2', cwSep(.72, 1.2, 0), [10.5, 12]); t('lip: static limit, CR 1.35', cwSep(.72, 1.35, 0), [21, 22]);
  t('lip: limit at 40 m/s ground speed, CR 1.3', cwSep(.72, 1.3, 40 / 340), [27.5, 28.5]);
  { const a = PH.lipPeak(.3, 1.3, 0, 16), b = PH.lipPeak(.6, 1.3, 0, 16); ok('lip: part power separates by diffusion and reattaches as flow rises', a.diff && !a.shock && !b.diff && !b.shock, (a.diff ? 'diff' : '-') + ' → ' + (b.diff || b.shock ? 'sep' : 'attached')); }
  { const a = PH.lipPeak(.78, 1.2, 0, 15); ok('lip: high power separates by shock (thin lip)', a.shock, 'Mpk ' + a.Mpk.toFixed(2)); }
  /* i3 throttle-matched parallel compressor */
  { const n = PH.distortion(.1, 20), w = PH.distortion(.1, 120); ok('distortion: 120° patch uses more margin than 20° at equal depth', w.used > n.used && !n.stall && !w.stall, (n.used * 100).toFixed(0) + '% vs ' + (w.used * 100).toFixed(0) + '%'); }
  { const r = PH.distortion(.09, 180); ok('distortion: mean point moves off design with a wide patch', r.Wmean < .97 && r.PRmean < 1.5, r.Wmean.toFixed(3) + ', ' + r.PRmean.toFixed(3)); }
  t('bottle 750 mL, L + 1.46·r', PH.bottle(750e-6, .019, .05), 133, .005); t('bottle 750 mL + 250 mL water', PH.bottle(500e-6, .019, .05), 163, .005);
  t('Prandtl-Pack: convergent nozzle at NPR 3 (Dj from De)', PH.cellLen(PH.jetDia(1, PH.MfromPpt(1 / 3), 1), PH.MfromPpt(1 / 3)), 1.306 * Math.sqrt(PH.AAs(PH.MfromPpt(1 / 3))) * Math.sqrt(PH.MfromPpt(1 / 3) ** 2 - 1), .001);
  const x = PH.demoSignal(44100, 12, 'fan'), an = PH.analyse(x, 44100, { win: 1 }); t('FFT of the demo finds the tone', an.f0, [1151, 1163]);
  /* ---- structural ---- */
  const cids = Object.keys(SPEC.C);
  ok('12 concepts', cids.length === 12, cids.length);
  const parts = ['hook', 'intu', 'eng', 'maths', 'tryName', 'deeper'];
  const missing = []; cids.forEach(c => { parts.forEach(p => { if (!SPEC.C[c][p] || !String(SPEC.C[c][p]).trim()) missing.push(c + '.' + p); }); if (!(SPEC.C[c].quiz || []).length) missing.push(c + '.check'); if (!TRY[c]) missing.push(c + '.interactive'); });
  ok('12 concepts × 7 parts present', !missing.length && PARTS.length === 7, missing.join(', ') || '84 of 84');
  const noX = []; cids.forEach(c => SPEC.C[c].quiz.forEach((q, i) => q.o.forEach((o, j) => { if (!o.x || !String(o.x).trim()) noX.push(c + ' q' + (i + 1) + ' option ' + (j + 1)); })));
  ok('every quiz option has an explanation', !noX.length, noX.join(', ') || 'all');
  const noLv = []; cids.forEach(c => { if (!META[c] || !META[c].lv) noLv.push(c); }); cids.forEach(c => PARTS.forEach(p => { if (PARTLV(c, p.k) == null) noLv.push(c + ' part ' + p.k); }));
  ok('every concept and part has a level tag', !noLv.length, noLv.join(', ') || 'all');
  const hashes = ['#home', '#lab', '#build', '#challenge', '#python', '#glossary'].concat(...cids.map(c => PARTS.map(p => '#' + c + p.suf)));
  $$('a[href^="#"]').forEach(a => hashes.push(a.getAttribute('href')));
  const bad = hashes.filter(h => !parseHash(h)); ok('all hashes resolve', !bad.length, bad.join(', ') || hashes.length + ' checked');
  /* text size: every visible text node at 14 px or more */
  if (W_.getComputedStyle && !opts.noDom) {
    const small = []; const walker = D_.createTreeWalker(D_.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) { const n = walker.currentNode; if (!n.nodeValue.trim()) continue; const el = n.parentElement; if (!el || el.closest('script,style,[hidden],[aria-hidden="true"]')) continue; const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') continue; const fsz = parseFloat(cs.fontSize); const r = el.getBoundingClientRect(); if (!r.width && !r.height) continue; if (fsz && fsz < 13.95) small.push((el.tagName + '.' + (el.className && el.className.baseVal != null ? el.className.baseVal : el.className)).slice(0, 40) + ' ' + fsz + 'px "' + n.nodeValue.trim().slice(0, 20) + '"'); }
    ok('no text under 14 px', !small.length, small.slice(0, 6).join(' | ') || 'none');
  }
  /* poses frame their boxes inside the safe rectangle */
  const sizes = [[390, 844, 'phone'], [820, 900, 'pane'], [1280, 800, 'wide']], poseBad = [];
  sizes.forEach(([W, Hh, cls]) => {
    const st = cls === 'phone' ? Math.max(250, Math.round(Hh * .44), Hh - DETENT.half(Hh) + 24) : cls === 'pane' ? Hh / 2 : Hh;
    [0, 64].forEach(dock => { const sf = safeFor(W, Hh, cls, dock); if (sf.w < 150 || sf.h < 90 || sf.y + sf.h > st + 1) poseBad.push(cls + ' safe rect ' + JSON.stringify(sf));
      Object.keys(POSES).forEach(k => { const saveCls = LAY.cls; LAY.cls = cls; const pose = poseFor(k, STAGE.P); LAY.cls = saveCls; const C = fitPose(pose, sf, W, st); if (C.box) { const B = C.box; if (C.cx + B.x0 < sf.x - 1 || C.cx + B.x1 > sf.x + sf.w + 1 || C.cy + B.y0 < sf.y - 1 || C.cy + B.y1 > sf.y + sf.h + 1) poseBad.push(cls + ' ' + k + ' pts'); return; } const hw = pose.w / 2 / C.dist / TAN15 * st / 2, hh = pose.h / 2 / C.dist / TAN15 * st / 2; if (C.cx - hw < sf.x - 1 || C.cx + hw > sf.x + sf.w + 1 || C.cy - hh < sf.y - 1 || C.cy + hh > sf.y + sf.h + 1) poseBad.push(cls + ' ' + k); }); });
  });
  if (STAGE.be && STAGE.be.name === 'gl' && GLR.cam && !STAGE.userMoved && !GLR.flight) {
    /* live check with the real camera: the box corners of the current pose project inside the safe rectangle */
    const pose = poseFor(STAGE.key, STAGE.P), cam = GLR.cam; cam.updateMatrixWorld(); const rgt = new T3.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), upv = new T3.Vector3().setFromMatrixColumn(cam.matrixWorld, 1), sf = LAY.safe;
    if (pose.pts) pose.pts.forEach((q, i) => { const s = GLR.project(q); if (s[0] < sf.x - 2 || s[0] > sf.x + sf.w + 2 || s[1] < sf.y - 2 || s[1] > sf.y + sf.h + 2) poseBad.push('live ' + STAGE.key + ' point ' + i); });
    else [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => { const p = new T3.Vector3(...pose.t).addScaledVector(rgt, a * pose.w / 2).addScaledVector(upv, b * pose.h / 2); const s = GLR.project([p.x, p.y, p.z]); if (s[0] < sf.x - 2 || s[0] > sf.x + sf.w + 2 || s[1] < sf.y - 2 || s[1] > sf.y + sf.h + 2) poseBad.push('live ' + STAGE.key + ' corner ' + a + ',' + b); });
  }
  ok('poses frame their boxes in the safe rectangle (390×844, 820×900, 1280×800)', !poseBad.length, poseBad.slice(0, 6).join(', ') || Object.keys(POSES).length * 6 + ' framings');
  /* the flat view renders every set */
  const fbBad = []; const keep = STAGE.cs, keepKey = STAGE.key;
  [['A', 'i1'], ['B', 'i2'], ['C', 'i4'], ['D', 'i11'], ['E', 'i12']].forEach(([s, k]) => { STAGE.cs = s; STAGE.key = k; let out = ''; try { out = FB['set' + s](FB.map(), STAGE.P); } catch (e) { fbBad.push(s + ': ' + e.message); } if (!out || out.length < 200) fbBad.push(s + ' empty'); });
  STAGE.cs = keep; STAGE.key = keepKey;
  ok('flat view renders every set', !fbBad.length, fbBad.join(', ') || 'A B C D E');
  /* v3: the home hook's sentence is computed from the slider, the lessons are complete, the grips invert their own paths */
  { const keepU = HOOK.st.U;
    HOOK.st.U = 300; const s300 = HOOK.sentence()[1]; HOOK.st.U = 235; const s235 = HOOK.sentence()[1], n235 = Math.round(Math.pow(10, -PH.hookDL(235) / 10) / 10) * 10; HOOK.st.U = keepU;
    ok('hook sentence at 300 m/s says 64 times (sixth power at fixed thrust)', /64 times/.test(s300), s300.slice(0, 60));
    ok('hook sentence at 235 m/s matches the readout', s235.indexOf(fmt(n235) + ' times') >= 0 && s235.indexOf('2.6×') === 0, s235.slice(0, 60)); }
  { const miss = ORDER.filter(id => { const T = TRY[id]; return !(T.demo && T.demo.length && T.doit && T.beats && T.beats.hook && T.beats.intu && T.beats.eng && PREDICT[id] && PREDICT[id].why); });
    ok('every idea has a demo, a do-it check and three stage beats', !miss.length, miss.join(', ') || '12 of 12'); }
  { const bad = []; ORDER.forEach(id => { const T = TRY[id]; ['hook', 'intu', 'eng'].forEach(k => { const B = T.beats[k]; if (B.ctl && !T.ctl[B.ctl]) bad.push(id + '.' + k); }); }); ok('every beat control exists in its lab', !bad.length, bad.join(', ') || 'all'); }
  { const pr = HANDLES.project(); const d = HANDLES.defs.find(x => x.id === 'hook.U');
    if (pr && STAGE.cs === 'A') { const s = pr(d.at(420)); const v = s ? HANDLES.nearest(d, s[0], s[1], pr) : NaN; t('rim grip inverts its own path (420 m/s)', v, 420, .02); }
    ok('grips are defined for the eight signature interactions', HANDLES.defs.length >= 10, HANDLES.defs.length + ' grips'); }
  { const st = TRY.i8.st, keep = Object.assign({}, st); Object.assign(st, { eng: 1, fan: 70, air: 70, jet: 100, dist: 300, w: 'dB' }); TRY.i8.calc(st); const a = st.res.total; st.eng = 2; TRY.i8.calc(st); const b = st.res.total; Object.assign(st, keep); TRY.i8.calc(st);
    t('two identical engines add 3.01 dB', b - a, 3.0103, .002); }
  ok('no runtime errors logged', !errlog.length, errlog.slice(0, 4).join(' | ') || 'none');
  const pass = R.filter(r => r.ok).length;
  return { pass, fail: R.length - pass, total: R.length, ok: pass === R.length, renderer: STAGE.mode(), failures: R.filter(r => !r.ok), results: R };
}
W_.__modI = { selfTest, get dbg() { return { LAY, GLR }; }, get state() { return { view: S.view, cid: S.cid, part: S.part, set: STAGE.cs, pose: STAGE.key, renderer: STAGE.mode(), errors: errlog.slice() }; }, STAGE, PH, errlog };
