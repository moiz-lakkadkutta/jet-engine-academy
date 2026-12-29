/* ================================================================
   90 the test API (§10.2), the self-test (§10.3) and boot
   ================================================================ */
function predictsOf(id) { const L2 = L[id], out = []; [L2.hook, L2.intu, L2.eng, L2.maths, L2.deeper].forEach(a => (a || []).forEach(b => { if (b[0] === 'predict') out.push(b[2]); })); return out; }
function allBlocks(id) { const L2 = L[id]; return [].concat(L2.hook, L2.intu, L2.eng, L2.maths, L2.deeper); }
/* f1 tip/mach, f5 A/B, f3 w/beta and f9 m11 follow JetRef's fan diameter and take-off thrust (Lane 2a; old values in the PR).
   Lane 2b (old values and an independent referee in the PR): f2 follows JetRef's take-off and cruise fuel flows; f5 A/B/zero
   its engine mass; f3 hub/mid its hub radius (fanHubTip) and mid-span; f13 Dopt/fopt its cruise point, with the toy penalty
   set so the optimum is today's fan; f11 its blade mass and CG radius (the root pull). Tolerances unchanged. */
const GOLD = [
  ['f1', 'tip', 383.90], ['f1', 'mach', 1.1281], ['f1', 'omega', 272.27], ['f1', 'cfm', 420.0, .005],
  ['f2', 'total', 17854.68], ['f2', 'share', 1.7313, .005], ['f2', 'five', 13424.52],
  ['f5', 'A', -111.00, .002], ['f5', 'B', 171.28, .002], ['f5', 'zero', 75.35, .002],
  ['f3', 'w', 419.86], ['f3', 'beta', 66.12], ['f3', 'hub', 34.12], ['f3', 'mid', 301.94],
  ['f4', 't95', 4.639], ['f4', 'th80', 58.53], ['f4', 'teaNow', 56.73], ['f4', 'teaLater', 56.07],
  ['f6', 'm1', 25], ['f6', 'm2', .3333], ['f6', 'f2600', 80.10], ['f6', 'eo2', 2276.8], ['f6', 'ruler', 13.05, .002],
  ['f7', 'b10', 9446.2], ['f7', 'b001', 2000.3], ['f7', 'bayes', 9.016], ['f7', 'bayes100', 50.0],
  ['f9', 'T', 218.808], ['f9', 'p', 23842], ['f9', 'rho', .37960], ['f9', 'm11', 1.301], ['f9', 'rho5', .7361],
  ['f10', 'steady', .4975, .012], ['f10', 'reslam', -.870, .002], ['f10', 'clears', 2.12, .002],
  ['f8', 'lo', .3059038342, 1e-8], ['f8', 'hi', 2.1971981217, 1e-8], ['f8', 'first', 2.2222222], ['f8', 'n2', 5, 0], ['f8', 'n05', 8, 0],
  ['f13', 'Dopt', 2.820], ['f13', 'fopt', 4.278], ['f13', 'glob', 100.0], ['f13', 'ff', 101.0, .0005], ['f13', 'yw', .49, .01], ['f13', 'fw', 100.20, .0005],
  ['f11', 's1', 220.90], ['f11', 's2', -16.30, .002], ['f11', 'tmax', 118.60], ['f11', 'th', 15.20, .002], ['f11', 'vm', 229.48], ['f11', 'ring', 892.3, .002],
  ['f12', 't15', .05699], ['f12', 't100', 253.3], ['f12', 'centre', 328.3, .002], ['f12', 'stable', .5]
];
function selfTest() {
  const results = [], add = (name, pass, detail) => results.push({ name, pass: !!pass, detail: detail || '' });
  const snap = { learned: [...learned], prof: S.profile, depth: S.depth, fs: JSON.stringify(FS), route: S.route, beat: S.beat, ls: store.get('jet-tree-learned') };
  try {
    /* Data */
    { const bad = []; if (ORDER.length !== 13 || Object.keys(C).length !== 13) bad.push('count'); ORDER.forEach((id, i) => C[id].pre.forEach(p => { if (ORDER.indexOf(p) > i) bad.push(id + '<' + p); })); add('Data', !bad.length, bad.join(', ') || '13 concepts, study order respects prerequisites'); }
    /* Lesson completeness */
    { const bad = []; ORDER.forEach(id => {
      const L2 = L[id], bl = allBlocks(id), pr = predictsOf(id);
      if (!FIND[id] || !FIND[id][1].length) bad.push(id + ' find'); if (!BREATH[id]) bad.push(id + ' breath'); if (!CARDS[id]) bad.push(id + ' card');
      if (!pr.some(p => p.ww) && !bl.some(b => b[0] === 'foggame')) bad.push(id + ' no wait-what predict');
      [L2.hook, L2.intu, L2.eng].forEach((a, i) => { if (a.filter(b => b[0] === 'predict' && b[1] <= 2).length > 2 + (a.filter(b => b[0] === 'predict' && b[1] > 2).length ? 0 : 0) && a.filter(b => b[0] === 'predict').length > 3) bad.push(id + ' beat ' + i + ' predicts'); });
      if (!bl.some(b => b[0] === 'inst' && INST[b[2]] || b[0] === 'notebook' || b[0] === 'mini' && b[1] === 'notebook')) bad.push(id + ' instrument');
      if (!L2.tries.length) bad.push(id + ' try');
      if (L2.quiz.length < 3 || L2.quiz.length > 5 || L2.quiz.some(q => q.o.some(o => !o[1]))) bad.push(id + ' quiz');
      const lvs = new Set(bl.map(b => b[1]).concat(L2.tries.map(t => t.lv || 1)).concat(L2.quiz.map(q => q.lv || 1)));
      ((L2.maths.find(b => b[0] === 'steps') || [])[2] || []).forEach(s => lvs.add(s[0]));
      if (!lvs.has(1) || !(lvs.has(4) || lvs.has(5))) bad.push(id + ' levels');
      const refs = L2.deeper.reduce((n, b) => n + ((b[0] === 'deeper' ? b[4] : b[0] === 'reads' ? b[3] : []) || []).length, 0); if (refs < 2) bad.push(id + ' refs');
    }); add('Lesson completeness', !bad.length, bad.join('; ') || 'all 13 lessons complete'); }
    /* Golden numbers */
    { const bad = []; const G2 = {}; ORDER.forEach(id => { G2[id] = SIM[id].golden(); }); GOLD.forEach(([id, k, v, tol]) => { const got = G2[id][k]; const t = tol == null ? .001 : tol; const ok = t === 0 ? got === v : Math.abs(got - v) <= t * Math.max(Math.abs(v), 1e-9) + (t < 1e-6 ? t : 0); if (!ok) bad.push(`${id}.${k} ${got} vs ${v}`); });
      [['U', 409.45], ['wm', 1.3085], ['beta', 66.86], ['F', 1000.7], ['sx', 222.4], ['vm', 238.6], ['N2', 1973.3], ['f0need', 66.67], ['t95', 5.353], ['idle', 40.72], ['life', 3000.5], ['Dopt', 3.692], ['cost', 39.18], ['tau', 503.1], ['soak', 25.16]].forEach(([k, v]) => { if (Math.abs(CAP[k] - v) > .002 * Math.abs(v)) bad.push('cap.' + k + ' ' + CAP[k]); });
      add('Golden numbers', !bad.length, bad.join('; ') || GOLD.length + 15 + ' values'); }
    /* Try-it checkers */
    { const bad = []; ORDER.forEach(id => L[id].tries.forEach((t, k) => {
      if (['choice', 'cell', 'basin', 'alpha', 'multi'].includes(t.kind) || (t.kind === 'stage' && t.ans == null && !t.ok)) {
        if (t.kind === 'choice' && !checkTry(id, k, t.ans).right) bad.push(id + '.' + k);
        if (t.kind === 'multi' && !checkTry(id, k, t.fields.map(f => f[1])).right) bad.push(id + '.' + k);
        if (t.kind === 'alpha' && !checkTry(id, k, .6).right) bad.push(id + '.' + k + ' alpha');
        if (t.kind === 'alpha' && checkTry(id, k, .2).right) bad.push(id + '.' + k + ' alpha .2');
        return;
      }
      const ans = t.ok ? 15.20 : t.ans != null ? t.ans : (t.lo + t.hi) / 2;
      if (!checkTry(id, k, ans).right) bad.push(id + '.' + k + ' ans');
      const up = t.lo != null ? t.hi + (t.hi - (t.lo + t.hi) / 2) * .1 + Math.abs(t.hi) * .1 : t.abs != null ? ans + t.abs * 1.1 + 1e-9 : ans + Math.abs(ans) * (t.rel || .02) * 1.1;
      if (!t.ok && checkTry(id, k, up).right) bad.push(id + '.' + k + ' 1.1x');
      (t.slips || []).forEach(([v, , m]) => { const r = checkTry(id, k, v); if (r.right || !r.message.includes(m.slice(0, 20))) bad.push(id + '.' + k + ' slip ' + v); });
    })); CAPCARDS.forEach((c, k) => { if (!checkCap(k, c.fields.map(f => f[5] != null ? (f[5] + f[6]) / 2 : f[1]())).right) bad.push('cap ' + k); }); add('Try-it checkers', !bad.length, bad.join('; ') || 'every task, slip and capstone check'); }
    /* Routing */
    { const r = rng(99); let bad = 0; for (let i = 0; i < 50; i++) { const rt = ROUTES[Math.floor(r() * ROUTES.length)]; go(rt, Math.floor(r() * 7)); if (/[?=]/.test(location.href.split('#')[1] || '') || /\?/.test(location.href)) bad++; if (S.route !== rt) bad++; } go('nonsense'); if (S.route !== 'home') bad++; add('Routing', !bad, bad ? bad + ' failures' : '50 navigations, invalid goes home'); }
    /* Storage */
    { let ok = true; const prev = store.get('jet-tree-learned'); store.set('jet-tree-learned', JSON.stringify(['e1', 'p3', 'f1'])); readLearned(); learned.add('f2'); writeLearned(); const a = JSON.parse(store.get('jet-tree-learned') || '[]'); ok = a.includes('e1') && a.includes('p3') && a.includes('f2') && a.includes('f1');
      const fs0 = store.get('jet-f-state'); store.set('jet-f-state', '{broken'); try { readFS(); } catch (e) { ok = false; } store.set('jet-f-state', fs0 || '{}');
      const ls = W_.localStorage; let threw = false; try { const orig = Storage.prototype.getItem; Storage.prototype.getItem = () => { throw new Error('denied'); }; try { store.get('x'); readLearned(); } catch (e) { threw = true; } Storage.prototype.getItem = orig; } catch (e) {}
      store.set('jet-tree-learned', prev || '[]'); add('Storage', ok && !threw, ok && !threw ? 'foreign ids kept, corrupt state reset, throwing storage survived' : 'failed'); }
    /* Next up */
    { const keep = [...learned], kp = S.profile; const setL = ids => { learned.clear(); ids.forEach(i => learned.add(i)); };
      setL([]); const a = nextUp(); setL(['f1']); const b = nextUp(); S.profile = 'new'; setL(ORDER.slice(0, 8)); const c = nextUp(); setL(ORDER); const d = nextUp();
      setL(keep); S.profile = kp; add('Next up', a === 'f1' && b === 'f2' && c === 'f10' && d === 'capstone', [a, b, c, d].join(', ')); }
    /* Levels */
    { const kp = S.profile; let bad = []; setProfile('new'); ['f1', 'f8', 'f11'].forEach(id => { for (let bt = 0; bt < 7; bt++) { go(id, bt); $$('#pbody [data-lv]').forEach(n => { if (+n.dataset.lv > 2 && !n.closest('.fold')) bad.push(id + '/' + bt); }); } }); setProfile('research'); go('f12', 3); const folds = $$('#pbody .fold:not(.onemore)').length; setProfile(kp); add('Levels', !bad.length && !folds, bad.length ? 'unfolded above L2: ' + [...new Set(bad)].join(', ') : folds ? 'research still folds ' + folds : 'new folds above L2; research shows all'); }
    /* Chrome area */
    { const area = r => r ? Math.max(0, r.width) * Math.max(0, r.height) : 0; const bad = [];
      /* a float panel has no box (§4.5): what covers the stage is its header, chips, footer and the visible text blocks; a phone sheet and a desk page are solid */
      const clip = (r, c) => { const x0 = Math.max(r.left, c.left), x1 = Math.min(r.right, c.right), y0 = Math.max(r.top, c.top), y1 = Math.min(r.bottom, c.bottom); return Math.max(0, x1 - x0) * Math.max(0, y1 - y0); };
      const panelArea = () => { const P = $('#panel'), pr = P.getBoundingClientRect(); if (LAY.cls === 'phone' || !P.classList.contains('float')) return area(pr); const bb = $('#pbody').getBoundingClientRect(); let a = 0; ['#ph', '#chips', '#pf'].forEach(s => { const n = $(s); if (n && !n.hidden) a += clip(n.getBoundingClientRect(), pr); }); $$('#pbody .beat > *').forEach(n => { a += clip(n.getBoundingClientRect(), bb); }); return a; };
      ORDER.forEach(id => [0, 1, 2, 4].forEach(bt => { go(id, bt); endFocus(); const tot = LAY.W * LAY.H, top = null, topA = [...$('#top').children].reduce((a, c) => a + area(c.getBoundingClientRect()), 0), p = $('#panel').getBoundingClientRect(), pA = panelArea(), d = $('#dock').classList.contains('on') ? $('#dock').getBoundingClientRect() : null; const frac = (topA + pA + area(d)) / tot; const lim = LAY.cls === 'phone' ? .64 : .46; /* phone: the half snap is 58% of the screen (critique 1, P0-2) plus the top bar */ if (frac > lim + .005) bad.push(`${id}/${bt} ${Math.round(frac * 100)}%`); }));
      ['f1', 'f6'].forEach(id => { go(id, 3); const p = $('#panel').getBoundingClientRect(); const stage = 1 - (area(p) + area($('#top').getBoundingClientRect())) / (LAY.W * LAY.H); if (stage < (LAY.cls === 'phone' ? .195 : .295)) bad.push(id + ' desk ' + Math.round(stage * 100) + '%'); });
      add('Chrome area', !bad.length, (bad.join(', ') || 'within budget') + ' at ' + LAY.W + '×' + LAY.H); }
    /* Contrast: every big readout, both themes (critique P0-5) */
    { const bad = []; const kt = FS.theme || 'auto'; const rgba = c => { const m = String(c).match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/); return m ? [+m[1], +m[2], +m[3], m[4] == null ? 1 : +m[4]] : null; };
      const lum = ([r, g, b]) => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
      const bgOf = e => { const layers = []; for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const c = rgba(getComputedStyle(n).backgroundColor); if (c && c[3] > 0) { layers.push(c); if (c[3] >= .99) break; } } let base = LAY.cls === 'phone' ? [251, 250, 246, 1] : [12, 15, 20, 1]; if (layers.length && layers[layers.length - 1][3] >= .99) base = layers.pop(); let out = base.slice(0, 3); layers.reverse().forEach(c => { out = out.map((v, i) => v * (1 - c[3]) + c[i] * c[3]); }); return out; };
      let n = 0;
      ['light', 'dark'].forEach(th => { setTheme(th); ['f1', 'f2', 'f4', 'f5', 'f6', 'f9', 'f10', 'f11', 'f13'].forEach(id => { go(id, 1); $$('#dock .ro b, #panel .ro b').forEach(b => { const r = b.getBoundingClientRect(); if (!r.width || !r.height || b.closest('[hidden],.pgh')) return; const cs = getComputedStyle(b); if (cs.visibility === 'hidden') return; const fg = rgba(cs.color); if (!fg) return; const bg = bgOf(b); const L1 = lum(fg), L2 = lum(bg), cr = (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05); n++; if (cr < 4.5) bad.push(`${th} ${id} "${b.textContent.trim().slice(0, 10)}" ${cr.toFixed(1)}`); }); }); });
      setTheme(kt); add('Contrast', !bad.length && n > 0, bad.length ? [...new Set(bad)].slice(0, 5).join('; ') : n + ' readouts at 4.5:1 or better in light and dark'); }
    /* Text size */
    { const bad = []; const check = () => { const w = D_.createTreeWalker(D_.body, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { if (!n.textContent.trim()) continue; const e = n.parentElement; if (!e || e.closest('#dbg,.sr,[hidden],#live,svg defs')) continue; const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue; const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || +cs.opacity === 0) continue; let fs = parseFloat(cs.fontSize); const svg = e.closest('svg'); if (svg && e.tagName.toLowerCase() === 'text') { const m = svg.getScreenCTM && svg.getScreenCTM(); if (m) fs = fs * Math.abs(m.a); } if (fs < 13.5) bad.push(`${S.route}/${S.beat} ${e.tagName.toLowerCase()}.${(e.className && e.className.baseVal != null ? e.className.baseVal : e.className) || ''} ${fs.toFixed(1)}px "${n.textContent.trim().slice(0, 18)}"`); } };
      ['home', 'f1', 'f3', 'f8', 'f10', 'f13'].forEach(id => { for (const bt of (id === 'home' ? [0] : [0, 1, 3, 4, 6])) { go(id, bt); check(); } }); go('capstone'); check(); go('lab'); check();
      add('Text size', !bad.length && PLOTSTATS.minFont >= 14, bad.length ? [...new Set(bad)].slice(0, 6).join('; ') + (bad.length > 6 ? ' …' : '') : 'nothing under 14 px'); }
    /* Overlap */
    { const bad = []; ['f1', 'f2', 'f5', 'f3', 'f4', 'f6', 'f7', 'f10', 'f8', 'f13', 'f11', 'f12'].forEach(id => { go(id, 1); PLOTS.forEach(p => { if (!p.wrap.isConnected) return; p.render(); for (let i = 0; i < p.boxes.length; i++) for (let j = i + 1; j < p.boxes.length; j++) { const a = p.boxes[i], b = p.boxes[j]; if (a[0] < b[0] + b[2] && a[0] + a[2] > b[0] && a[1] < b[1] + b[3] && a[1] + a[3] > b[1]) bad.push(id); } }); const lb = G.lbBoxes || []; for (let i = 0; i < lb.length; i++) for (let j = i + 1; j < lb.length; j++) { const a = lb[i], b = lb[j]; if (a[0] < b[0] + b[2] && a[0] + a[2] > b[0] && a[1] < b[1] + b[3] && a[1] + a[3] > b[1]) bad.push(id + ' stage'); } });
      add('Overlap', !bad.length, bad.length ? [...new Set(bad)].join(', ') : 'chart and stage labels clear'); }
    /* Palette */
    { const TOK = ['#ff4f00', '#ff7a3d', '#b93a00', '#f4f1ea', '#0c0f14', '#171b22', '#1f252e', '#3f9cff', '#ff9a3c', '#1b62c4', '#b85a00', '#16181d', '#fbfaf6', '#ffffff', '#000000', '#232933', '#2a313c', '#262d38', '#161a21'].map(h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
      const cs0 = getComputedStyle(D_.documentElement); ['--surface', '--sheet', '--s-ink', '--s-ink-2', '--s-line', '--stage-raise', '--ctl', '--d-warm-s', '--d-cold-s', '--accent-text', '--s-accent-text', '--s-ink-3', '--ink-3', '--on-accent'].forEach(v => { const h = cs0.getPropertyValue(v).trim(); if (/^#[0-9a-f]{6}/i.test(h)) TOK.push([parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]); });
      const bad = new Set(); go('f1', 1); ['f1', 'f6'].forEach(id => { go(id, 3); $$('#app *').forEach(e => { const cs = getComputedStyle(e); if (cs.display === 'none') return; [cs.color, cs.backgroundColor].forEach(c => { const m = c.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/); if (!m || m[4] === '0') return; const rgb = [+m[1], +m[2], +m[3]]; if (!TOK.some(t => Math.abs(t[0] - rgb[0]) + Math.abs(t[1] - rgb[1]) + Math.abs(t[2] - rgb[2]) < 9)) bad.add(c); }); }); });
      add('Palette', bad.size === 0, bad.size ? [...bad].slice(0, 5).join(' ') : 'all colours are tokens'); }
    /* Framing */
    { if (STAGE.st.mode === 'gl') { const bad = []; ROUTES.forEach(rt => { go(rt, 1); const P = POSES[rt] || POSES.home, to = camFor(rt); applyCam(to); G.cam.updateMatrixWorld(); const pts = [[-P.w / 2, -P.h / 2], [P.w / 2, P.h / 2], [-P.w / 2, P.h / 2], [P.w / 2, -P.h / 2]]; const sf = LAY.safe; const right = new T3.Vector3().setFromMatrixColumn(G.cam.matrixWorld, 0), up = new T3.Vector3().setFromMatrixColumn(G.cam.matrixWorld, 1); pts.forEach(([a, b]) => { const w = new T3.Vector3(...P.t).addScaledVector(right, a).addScaledVector(up, b); const p = project3([w.x, w.y, w.z]); if (p.x < sf.x - 3 || p.x > sf.x + sf.w + 3 || p.y < sf.y - 3 || p.y > sf.y + sf.h + 3) bad.push(rt); }); }); add('Framing', !bad.length, bad.length ? [...new Set(bad)].join(', ') : 'every pose inside the safe rectangle'); }
      else add('Framing', true, '2D stage: drawings are fitted to the safe rectangle by construction'); }
    /* Budget */
    { if (STAGE.st.mode === 'gl') { const caps = { high: [220e3, 60], medium: [150e3, 50], low: [90e3, 40] }[G.tier || 'medium']; let worst = [0, 0]; ['home', 'f13', 'f10', 'f7', 'f2'].forEach(rt => { go(rt, 1); G.r.render(G.scene, G.cam); worst = [Math.max(worst[0], G.r.info.render.triangles), Math.max(worst[1], G.r.info.render.calls)]; }); add('Budget', worst[0] <= caps[0] && worst[1] <= caps[1], `${worst[0]} triangles, ${worst[1]} draw calls (tier ${G.tier})`); } else add('Budget', true, '2D stage'); }
    /* Fallback */
    { const bad = ROUTES.filter(rt => { const d = draw2D(rt, {}); return !d.svg || d.svg.length < 200; }); add('Fallback', !bad.length, bad.join(', ') || 'every route has a 2D drawing'); }
    /* State machine */
    { let ok = true, det = ''; try { learned.clear(); go('home'); const g = $('#pbody .gscale'); go('f1', 0); for (let b = 0; b < 7; b++) go('f1', b); setLearned('f1', true); const ng = $('#nudgeGo'); ng && ng.click(); if (S.route !== 'f2') { ok = false; det = 'nudge went to ' + S.route; } openMap(); setProfile('student'); closeOverlays(); const r = search('tea'); if (!r.length) { ok = false; det += ' no tea'; } else r[0].go(); go('capstone'); go('home'); } catch (e) { ok = false; det = e.message; } add('State machine', ok, det || 'home, f1, learned, nudge, f2, map, profile, search, capstone, home'); }
  } catch (e) { add('Self-test crashed', false, e.message); }
  /* restore */
  try { learned.clear(); snap.learned.forEach(i => learned.add(i)); store.set('jet-tree-learned', snap.ls || '[]'); FS = JSON.parse(snap.fs); saveFS(); S.profile = snap.prof; store.set('jet-tree-prof', snap.prof); S.depth = snap.depth; renderRail(); updateCount(); go(snap.route, snap.beat); } catch (e) {}
  return { pass: results.every(r => r.pass), results };
}

/* every Python snippet on the page, with scrubbable numbers at their defaults (for running them outside the browser) */
function pySnippets() { const fill = c => c.code.replace(/‹(\w+)›/g, (m, k) => { const sc = c.scr && c.scr[k]; return sc ? String(sc[0]) : m; }); const out = [];
  NOTEBOOKS.forEach(n => out.push(['lab ' + n[0], n[5]])); CAPCARDS.forEach((c, i) => c.py && out.push(['capstone ' + (i + 1), c.py]));
  out.push(['f8 code', fill(CODE_F8)], ['f12 code', fill(CODE_F12)]); out.push(['f9 notebook', NB.map(fill).join('\n')]); return out; }
W_.__jet = {
  plotBoxes: () => [...PLOTS].filter(p => p.wrap.isConnected).map(p => { p.render(); return p.boxes.map(b => b.map(Math.round)); }),
  tris: rt => { if (STAGE.st.mode !== 'gl') return null; go(rt, 1); G.r.render(G.scene, G.cam); const out = { tris: G.r.info.render.triangles, calls: G.r.info.render.calls, parts: [] }; G.engine && G.engine.traverse(o => { if (o.isMesh && o.visible) { const n = (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); out.parts.push([o.name || o.userData.part || o.type, Math.round(n)]); } }); out.parts.sort((a, b) => b[1] - a[1]); out.parts = out.parts.slice(0, 14); return out; },
  snippets: () => pySnippets(),
  state: () => ({ route: S.route, beat: S.beat, overlay: S.overlay, profile: S.profile, depth: S.depth, learned: [...learned], layout: LAY.cls, material: S.material, theme: FS.theme || 'auto', mode: STAGE.st.mode === 'gl' ? 'gl' : SW.proof ? 'proof' : '2d', tier: G.tier || null, snap: S.snap, focus: S.focus }),
  go: (r, b) => go(r, b), next: () => next(), prev: () => prev(), beat: i => go(S.route, i),
  profile: p => setProfile(p), depth: n => setDepth(n), theme: t => setTheme(t), motion: on => setMotion(on),
  learn: (id, on) => setLearned(id, on !== false, true), learnAll: on => { ORDER.forEach(id => on === false ? learned.delete(id) : learned.add(id)); writeLearned(); renderRail(); updateCount(); },
  open: w => w === 'map' ? openMap() : w === 'search' ? openSearch() : w === 'view' ? openView() : null, close: () => closeOverlays(),
  search: t => search(t).map(r => r.id ? r.id + ':' + r.t : r.t),
  sim: id => SIM[id],
  predict: (id, k, choice) => { const p = predictsOf(id)[k]; if (!p) return { right: false, message: 'No such predict.' }; return { right: choice === p.a, message: p.r[0] }; },
  tryit: (id, k, v) => checkTry(id, k, v), quiz: (id, k, o) => checkQuiz(id, k, o),
  cap: (k, v) => checkCap(k, v), sheet: () => sheetText(), pyodide: () => PYO,
  report: () => STAGE.report(), selfTest, pages: () => ({ n: PG.pages.length, i: PG.i, sh: $('#pbody').scrollHeight, ch: $('#pbody').clientHeight }), page: i => showPage(i, 1), step: () => next(), back: () => prev(), errors: () => errlog.slice(), live: () => LIVE, layout: () => Object.assign({}, LAY)
};

/* ---------- boot ---------- */
function boot() {
  safe('theme', () => { const t = (SW.theme || FS.theme || 'auto'); const h = D_.documentElement; if (t === 'light') h.classList.add('theme-light'); if (t === 'dark') h.classList.add('theme-dark'); });
  if (S.rm) app().classList.add('rm');
  paintIcons(D_);
  computeLayout(); bindUI();
  STAGE.use2D('wait');
  go(routeFromHash(), undefined, { noHash: true });
  app().classList.remove('booting');
  relayout();
  if (DEBUG) { app().classList.add('dbgon'); setInterval(() => { $('#dbg').textContent = JSON.stringify(Object.assign(STAGE.report(), { layout: LAY.cls, route: S.route, beat: S.beat })).slice(0, 400); }, 1000); }
  /* the stage second (§5.1) */
  if (SW.nogl || SW.proof || FS.tier === '2d' || SW.tier === '2d') { STAGE.use2D(SW.proof ? 'proof' : 'nogl'); return; }
  const t0 = now();
  const wait = () => {
    if (W_.__jetCdnFail) { STAGE.use2D('cdn'); return; }
    const T = W_.THREE; if (T && T.WebGLRenderer && T.OrbitControls && T.RoomEnvironment) { STAGE.start3D(); relayout(); return; }
    if (now() - t0 > 6000) { STAGE.use2D('timeout'); return; }
    setTimeout(wait, 80);
  };
  wait();
}
function safeBoot() { try { boot(); } catch (e) { errlog.push('boot: ' + e.message); try { console.error('[jet] boot', e); } catch (_) {} try { app().classList.remove('booting'); STAGE.use2D('boot'); } catch (_) {} } }
if (D_.readyState === 'loading') D_.addEventListener('DOMContentLoaded', safeBoot); else safeBoot();
