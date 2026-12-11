/* ================================================================
   70 debug and test hooks (§5.10): window.__m12 (not visible to users)
   ================================================================ */
function chromeFraction() {
  /* sample the viewport: a point counts as chrome if the top element there is not the stage */
  let n = 0, c = 0; const W = LAY.W, H = LAY.H;
  for (let y = 4; y < H; y += 16) for (let x = 4; x < W; x += 16) { n++; const e = D_.elementFromPoint(x, y); if (e && !e.closest('#stage') && e.id !== 'app') c++; }
  return c / n;
}
function smallText() {
  const bad = [];
  $$('#app *').forEach(e => { if (!e.childNodes.length || e.closest('[hidden]') || e.closest('.sr')) return; const hasText = Array.from(e.childNodes).some(n => n.nodeType === 3 && n.textContent.trim()); if (!hasText) return; const r = e.getBoundingClientRect(); if (!r.width || !r.height) return; const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || +cs.opacity === 0) return; const fs = parseFloat(cs.fontSize); if (fs < 14) bad.push((e.id || e.className || e.tagName) + ' ' + fs + 'px: ' + e.textContent.trim().slice(0, 30)); });
  return bad;
}
function navCheck() {
  const bad = []; const lv0 = S.level;
  for (const c of Object.keys(CONCEPTS)) for (let l = 1; l <= 5; l++) { S.level = l; for (let b = 0; b < 7; b++) { const n = nextVisible(c, b); if (n != null && (n <= b || folded(c, n))) bad.push(c + ' L' + l + ' b' + b); } }
  S.level = lv0; return bad;
}
function selfTest() {
  const out = []; const T = (name, ok, info) => out.push({ name, ok: ok === null ? null : !!ok, info: info == null ? '' : info });
  const ph = W_.PHYS.selfTest(); T('Physics test vectors', ph.fail.length === 0, `${ph.pass}/${ph.total}` + (ph.fail.length ? ' FAIL ' + ph.fail.map(f => f.name).join('; ') : ''));
  T('13 concepts on the route', ROUTE.length === 13);
  for (const id of Object.keys(CONCEPTS)) {
    const d = CONCEPTS[id], miss = PARTS.filter(p => p !== 'check' && !d.parts[p]);
    const q = d.quiz || [], low = q.filter(x => (x.level || 1) <= 2).length;
    const okq = q.every(x => x.opts.length === 4 && x.opts.filter(o => o[1]).length === 1 && x.opts.every(o => o[2]));
    T(`${id}: 7 parts`, !miss.length, miss.join(','));
    T(`${id}: quiz 3–5, ≥3 at Beg/Int, 4 options with reasons, one right`, q.length >= 3 && q.length <= 5 && low >= 3 && okq, `${q.length} q, ${low} low`);
    T(`${id}: one "Wait, really?"`, !!d.wait, '');
    T(`${id}: 2–5 references`, (d.refs || 0) >= 2 && (d.refs || 0) <= 5, d.refs);
  }
  const badPre = ROUTE.flatMap(c => c.pre.filter(p => !BYID[p] && !PREREQ[p])); T('Builds-on ids resolve', !badPre.length, badPre.join(','));
  const nb = navCheck(); T('Navigation: primary always leads to a valid next beat', !nb.length, nb.slice(0, 5).join(','));
  if (ST.mode === 'gl') { const b = countBudget(); const lim = { high: 220000, medium: 220000, low: 100000 }[S.tier]; T(`Budget ${STAGE.scene} (${S.tier})`, b.tris <= lim && b.draws <= 70, `${b.tris} tris, ${b.draws} draws`); } else T('Budget', null, 'no WebGL');
  if (ST.mode === 'gl' && ST.roots[STAGE.scene] && T3) {
    const box = new T3.Box3().setFromObject(ST.roots[STAGE.scene].userData.frame || ST.roots[STAGE.scene]); const pts = []; for (let i = 0; i < 8; i++) pts.push([i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z]);
    const pr = pts.map(projectPt).filter(Boolean); const xs = pr.map(p => p[0]), ys = pr.map(p => p[1]); const s = LAY.safe;
    const fill = Math.max((Math.max(...xs) - Math.min(...xs)) / s.w, (Math.max(...ys) - Math.min(...ys)) / s.h);
    T('Framing: subject box vs safe rectangle', fill > .6, `fill ${(fill * 100).toFixed(0)}% of limiting dimension`);
  }
  { /* the subject must not sit under the caption text or the instruments (critique: models under captions) */
    const fb = STAGE.frameBox && STAGE.frameBox();
    if (fb && !S.sheet) {
      const area = Math.max(1, (fb.x1 - fb.x0) * (fb.y1 - fb.y0));
      const rects = [];
      const sc = $('#capScroll'), ci = $('#capIn');
      if (sc && ci) { const a = sc.getBoundingClientRect(), b = ci.getBoundingClientRect(); const r = { x0: Math.max(a.left, b.left), x1: Math.min(a.right, b.right), y0: Math.max(a.top, b.top), y1: Math.min(a.bottom, b.bottom) }; if (LAY.cls === 'phone') { const c = $('#cap').getBoundingClientRect(); r.x0 = c.left; r.x1 = c.right; r.y0 = c.top; r.y1 = c.bottom; } rects.push(r); }
      const ins = $('#instr'); if (ins && LAY.cls === 'wide' && ins.childElementCount) { const a = ins.getBoundingClientRect(); if (a.width) rects.push({ x0: a.left, x1: a.right, y0: a.top, y1: a.bottom }); }
      const ov = rects.reduce((m, r) => Math.max(m, Math.max(0, Math.min(fb.x1, r.x1) - Math.max(fb.x0, r.x0)) * Math.max(0, Math.min(fb.y1, r.y1) - Math.max(fb.y0, r.y0)) / area), 0);
      T('Subject clear of caption and instruments', ov < .04, `overlap ${(ov * 100).toFixed(1)}% of the subject box`);
    }
  }
  const st = smallText(); T('Text: nothing under 14 px', !st.length, st.slice(0, 4).join(' | '));
  const cf = chromeFraction(); const lim = LAY.cls === 'phone' ? .56 : .45; T(`Chrome area (${LAY.cls})`, cf <= lim + (S.sheet ? 1 : 0), (cf * 100).toFixed(1) + '%' + (S.sheet ? ' (sheet open: not limited)' : ''));
  T('No runtime errors', !errlog.length && !(W_.__m12err || []).length, errlog.concat(W_.__m12err || []).slice(0, 4).join(' | '));
  return { pass: out.filter(x => x.ok === true).length, fail: out.filter(x => x.ok === false), skip: out.filter(x => x.ok === null).length, all: out };
}
W_.__m12 = {
  get state() { return JSON.parse(JSON.stringify({ view: S.view, c: S.c, b: S.b, part: PARTS[S.b], step: S.step, sheet: S.sheet && S.sheet.page, level: S.level, webgl: S.webgl, tier: S.tier, rm: S.rm, cls: LAY.cls, scene: STAGE.scene, sceneState: STAGE.state, pose: ST.poseName })); },
  go: (c, b, step) => { if (c === 'hook') return startHook(b || 0); go(c, b, { cut: true, step }); },
  step: i => setStep(i), next: () => primaryNext(),
  setScene: (id, pose) => STAGE.use(id, pose), set: p => STAGE.set(p), pose: (n, o) => STAGE.pose(n, o),
  errors: () => errlog.slice(), selfTest, report: () => ({ errors: errlog.concat(W_.__m12err || []), budget: countBudget(), build: ST.buildMs, tier: S.tier, mode: ST.mode, safe: LAY.safe, chrome: chromeFraction() }),
  physics: W_.PHYS, layout: LAY, ST, S, open: openPage, search: q => { openSearch(); $('#q').value = q; renderSearch(q); }, level: setLevel
};
