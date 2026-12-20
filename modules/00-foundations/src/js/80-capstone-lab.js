/* ================================================================
   80 apply it (the capstone, §8) and the lab (§9 in the page)
   ================================================================ */
function capField(f, v) {
  const [unit, ans, rel, slips, abs, lo, hi] = f; const a = ans();
  if (!isFinite(v)) return { ok: false, msg: 'Type a number.' };
  if (lo != null && hi != null) return { ok: v >= lo && v <= hi, msg: '' };
  const tol = abs != null && abs > 0 ? abs : (rel || .01) * Math.abs(a);
  if (Math.abs(v - a) <= tol + 1e-9) return { ok: true, msg: '' };
  for (const [sv, st, m] of (slips || [])) { const s = sv(); if (Math.abs(v - s) <= st * Math.abs(s)) return { ok: false, msg: m, slip: true }; }
  return { ok: false, msg: '' };
}
function checkCap(k, values) {
  const c = CAPCARDS[k]; if (!c) return { right: false, message: 'No such check.' };
  const vals = (values || []).map(v => typeof v === 'string' ? parseNum(v) : v);
  const res = c.fields.map((f, i) => capField(f, vals[i]));
  if (res.every(r => r.ok)) return { right: true, message: 'Right. ' + c.line(vals), fields: res.map(r => r.ok) };
  const slip = res.find(r => r.slip);
  return { right: false, message: 'Not quite. ' + (slip ? slip.msg : res.findIndex(r => !r.ok) === 0 ? 'Check the first number.' : 'The first number is right; check the second.'), fields: res.map(r => r.ok) };
}
const capState = () => (FS.cap = FS.cap || {});
function capDone(k) { const s = capState()[k]; return !!(s && s.ok && s.verdict === CAPCARDS[k].verdict); }
function signoffLines() { return CAPCARDS.map((c, k) => { const s = capState()[k] || {}; return `${k + 1}. ${C[c.f].short} · ${VERDICTS[c.verdict]}: ${c.line(s.v || [])}`; }); }
function sheetText() {
  const d = new Date(); const date = d.toISOString().slice(0, 10);
  return ['DESIGN REVIEW: 3.4 m FAN BLADE', '='.repeat(31), '', ...signoffLines(), '', 'Actions required:', '  1. Stiffen the blade to at least 67 Hz at rest (2-per-turn resonance).', '  2. Hold approach idle at 53% fan speed to meet the 5-second rule.', '', 'Reviewed by: you', 'Date: ' + date].join('\n');
}
function renderCapstone(ph, body) {
  ph.innerHTML = `<div class="meta"><span class="lvp">Apply it</span><span>Nine checks · about 40 min</span></div><h1 class="q1" tabindex="-1">The fan-blade design review</h1><p class="eyebrow">Every tool, used for real</p>`;
  const w = el('div', 'beat cap');
  w.appendChild(el('p', 'say', `<p>${tx('Marketing wants a bigger version of me: a 3.4 m fan. Before anyone cuts metal, the new fan blade has to pass a design review. You are the reviewer. Nine checks, one for each kind of tool. Every number you find feeds the sign-off sheet at the end.')}</p>`));
  const pl = el('div', 'plate2'); pl.innerHTML = `<p class="pt">The variant's data plate</p>` + [['Fan diameter', '3.40 m'], ['Blades', '16'], ['Take-off fan speed', '2,300 rpm'], ['Fan-face air speed', '175 m/s'], ['Blade mass, CG radius', '15 kg at 1.15 m'], ['Root area, root shear', '45 cm², 50 MPa'], ['Blade frequency at rest', '52 Hz, S = 1.5'], ['Spool time constant', '1.5 s'], ['Cruise thrust', '60 kN at 35,000 ft'], ['Life data', 'β = 3, η = 30,000 flights'], ['Fan-disc bore', '120 mm, α = 2.9 mm²/s']].map(([a, b]) => `<div><span>${esc(a)}</span><b>${esc(b)}</b></div>`).join(''); w.appendChild(pl);
  const list = el('div', 'cklist'); w.appendChild(list);
  let open = CAPCARDS.findIndex((c, k) => !capDone(k)); if (open < 0) open = -1;
  const sign = el('div', '');
  function card(k) {
    const c = CAPCARDS[k], s = capState()[k] || {}, done = capDone(k);
    const r = el('div', 'ck' + (done ? ' done' : '') + (k === open ? ' act' : '')); r.dataset.k = k;
    const head = el('button', '', `<span class="num">${done ? ico('tick') : k + 1}</span><span class="tx"><b>${esc(C[c.f].tool)}</b><span>${done ? esc(VERDICTS[c.verdict]) + ' · ' + esc(c.line(s.v || [])) : esc(c.q.slice(0, 80)) + (c.q.length > 80 ? '…' : '')}</span></span>${ico(k === open ? 'chevD' : 'chev', 'chev')}`); head.type = 'button'; head.setAttribute('aria-expanded', String(k === open));
    head.addEventListener('click', () => { open = open === k ? -1 : k; draw(); if (open === k) { STAGE.st.capK = k; safe('cap', () => STAGE.capPose(c.pose)); } });
    r.appendChild(head);
    if (k === open) {
      const b = el('div', 'cb'); r.appendChild(b);
      b.appendChild(el('p', 'tq', tx(c.q)));
      if (c.f === 'f11') b.appendChild(el('p', 'small', 'The root area comes from the blade-root drawing (tool 9): 45 cm².'));
      const nf = el('div', 'nf'); b.appendChild(nf);
      const ins = c.fields.map((f, i) => { const lw = el('label', 'nfi', `<input inputmode="decimal" autocomplete="off" aria-label="Answer ${i + 1} in ${esc(f[0])}"><span>${esc(f[0])}</span>`); nf.appendChild(lw); const inp = $('input', lw); if (s.v && s.v[i] != null && isFinite(s.v[i])) inp.value = s.v[i]; inp.addEventListener('keydown', e => { if (e.key === 'Enter') chk(); }); return inp; });
      const vr = el('div', ''); vr.innerHTML = '<p class="small" style="margin:10px 0 6px">Your verdict</p>'; const seg = el('div', 'seg'); vr.appendChild(seg); b.appendChild(vr);
      let verdict = s.verdict != null ? s.verdict : -1;
      VERDICTS.forEach((v, i) => { const x = el('button', '', esc(v)); x.type = 'button'; x.setAttribute('aria-pressed', String(verdict === i)); x.addEventListener('click', () => { verdict = i; $$('button', seg).forEach((y, j) => y.setAttribute('aria-pressed', String(j === i))); }); seg.appendChild(x); });
      const rowb = el('div', 'btnrow'); rowb.style.marginTop = '12px'; b.appendChild(rowb);
      btn(rowb, 'Check', null, () => chk());
      const fb = el('div', 'fb'); fb.hidden = true; b.appendChild(fb);
      const how = el('details', 'how', `<summary>Show me how</summary><div class="hb"><p>${tx(c.how)}</p></div>`); b.appendChild(how);
      const py = el('details', 'how', `<summary>Do it in Python</summary><div class="hb"></div>`); b.appendChild(py);
      codeBlock($('.hb', py), { title: 'Python', code: c.py }, { file: 'F11_capstone_fan_blade_review.ipynb' });
      function chk() {
        const vals = ins.map(i => parseNum(i.value)); const res = checkCap(k, vals); fb.hidden = false;
        let msg = res.message, ok = res.right;
        if (ok && verdict < 0) { ok = false; msg = 'Numbers right. Now choose your verdict.'; }
        else if (ok && verdict !== c.verdict) { ok = false; msg = 'Numbers right, but think again about the verdict. ' + (c.verdict === 1 ? 'Is it inside the rules as it stands?' : c.verdict === 2 ? 'It passes, but only with something done about it.' : 'Is anything actually wrong?'); }
        if (ok && c.note) msg += ' ' + c.note;
        fb.className = 'fb' + (ok ? '' : ' no'); fb.innerHTML = (ok ? `<span class="tickc">${ico('tick')}</span>` : '<span class="nq"></span>') + `<p>${tx(msg)}</p>`;
        capState()[k] = { v: vals, ok: res.right, verdict }; saveFS(); say(fb.textContent);
        if (ok) { setTimeout(() => { open = CAPCARDS.findIndex((cc, j) => !capDone(j)); draw(); }, 900); }
      }
    }
    return r;
  }
  function draw() {
    list.innerHTML = ''; CAPCARDS.forEach((c, k) => list.appendChild(card(k)));
    const all = CAPCARDS.every((c, k) => capDone(k));
    sign.innerHTML = '';
    if (all) {
      if (!capState().done) { capState().done = 1; saveFS(); updateCount(); }
      const so = el('div', 'signoff'); so.innerHTML = `<h3>Design review: 3.4 m fan blade</h3><ol>${signoffLines().map(l => `<li>${esc(l.replace(/^\d+\.\s/, ''))}</li>`).join('')}</ol><p><b>Actions required:</b> stiffen the blade to at least 67 Hz at rest; hold approach idle at 53% fan speed.</p><p class="small">Reviewed by: you · ${new Date().toISOString().slice(0, 10)}</p>`;
      sign.appendChild(so);
      const pre = el('pre', 'sheetout'); pre.textContent = sheetText(); sign.appendChild(pre);
      const r = el('div', 'btnrow'); sign.appendChild(r);
      const cp = btn(r, 'Copy the review', 'copy', () => copyText(sheetText(), cp), 'btn-p');
      const nb = el('details', 'how', `<summary>Open the notebook version</summary><div class="hb"><p class="path">exercises/F11_capstone_fan_blade_review.ipynb</p></div>`); sign.appendChild(nb);
      codeBlock($('.hb', nb), { title: 'A cell to start with', code: NOTEBOOKS[10][5] }, {});
      safe('cap', () => STAGE.capPose(null));
    } else { const n = CAPCARDS.filter((c, k) => capDone(k)).length; sign.appendChild(el('p', 'small', `${n} of 9 checks signed. The sign-off sheet assembles itself when all nine are done.`)); }
    paintIcons(w);
  }
  w.appendChild(sign); body.appendChild(w); draw(); bindPops(w);
}
function renderLab(ph, body) {
  ph.innerHTML = `<div class="meta"><span class="lvp">The lab</span><span>Notebooks · experiments · your toolbox</span></div><h1 class="q1" tabindex="-1">Take the tools home</h1><p class="eyebrow">Everything here is also in exercises/</p>`;
  const w = el('div', 'beat lab');
  w.appendChild(el('p', 'say', `<p>${tx('Reading about a tool is not owning it. Here you use each one with your own hands: eleven notebooks that run in Jupyter or Colab, six experiments for a kitchen table, and every tool card on one page. Start the notebooks from «exercises/README.md»: «pip install -r requirements.txt», then open F01.')}</p>`));
  /* jump to a section: the page is long, the learner should not have to hunt */
  const jr = el('div', 'cps labjump'); w.appendChild(jr);
  const sec = (id, t, c) => { const h = el('h2', 'slabel', esc(t)); h.id = 'lab-' + id; const b = el('button', 'cp', esc(c || t)); b.type = 'button'; b.addEventListener('click', () => { const pb = $('#pbody'); pb.scrollTo({ top: h.offsetTop - pb.offsetTop - 8, behavior: S.rm ? 'auto' : 'smooth' }); }); jr.appendChild(b); return h; };
  w.appendChild(sec('nb', 'Notebooks'));
  NOTEBOOKS.forEach(([n, tools, lv, min, desc, first]) => {
    const names = tools.split(/\s+/).filter(t => C[t]).map(t => C[t].short).join(', ');
    const d = el('details', 'card nbrow'); d.innerHTML = `<summary><b>${esc(n)}</b><span class="small">${esc(names)} · ${LV[lv]} · about ${min} min</span></summary><p>${tx(desc)}</p><p class="path">exercises/${esc(n)}.ipynb</p>`;
    d.addEventListener('toggle', () => { if (d.open && !d._b) { d._b = 1; codeBlock(d, { title: 'A cell to start with', code: first }, {}); } }, { once: false });
    w.appendChild(d);
  });
  w.appendChild(sec('kt', 'Kitchen-table experiments', 'Experiments'));
  EXPERIMENTS.forEach(x => {
    const d = el('details', 'card exp'); d.innerHTML = `<summary><b>${esc(x.t)}</b><span class="small">for ${esc(C[x.f].short)}</span></summary><dl><dt>You need</dt><dd>${tx(x.need)}</dd><dt>Do</dt><dd>${tx(x.steps)}</dd><dt>Record</dt><dd>${tx(x.rec)}</dd><dt>Compare with</dt><dd>${tx(x.th)}</dd><dt>Why it matters</dt><dd>${tx(x.why)}</dd></dl><p class="safety"><b>Safety</b> ${tx(x.safe)}</p>`;
    w.appendChild(d);
  });
  w.appendChild(sec('cad', 'CAD and data'));
  w.appendChild(el('p', '', tx('«exercises/cad/blade_and_disc.md» walks you through modelling the compressor blade and disc of tool 9 in FreeCAD or Onshape; «section_coordinates.py» writes the section points. «exercises/data/» holds a synthetic fleet-removal file and an EGT-margin trend for notebook F06.')));
  /* the pocket reference, last (§6.12): the cards you have earned are lit, and all thirteen copy as plain text */
  w.appendChild(sec('tb', 'Your toolbox on one page', 'Toolbox'));
  const n = ORDER.filter(id => learned.has(id)).length;
  w.appendChild(el('p', 'small', n ? `${n} of 13 earned. The others light up as you learn them.` : 'Each card lights up when you mark its tool as learned.'));
  const cr = el('div', 'btnrow'); w.appendChild(cr);
  const cardsText = () => ORDER.map(id => { const [use, keys] = CARDS[id]; return `${C[id].tool}\n  Use it when ${use}.\n${keys.map(k => '  ' + k.replace(/\\t\{([^{}]*)\}/g, '$1').replace(/\\f\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)').replace(/\\r\{([^{}]*)\}/g, '√($1)').replace(/\\I/g, '∫').replace(/\\S/g, 'Σ').replace(/[_^]\{([^{}]*)\}/g, (m, a) => (m[0] === '^' ? '^' : '_') + a).replace(/\\[a-zA-Z]+/g, '').replace(/[{}"]/g, '')).join('\n')}`; }).join('\n\n');
  const cb = btn(cr, 'Copy all 13 cards', 'copy', () => copyText(cardsText(), cb));
  const tb = el('div', 'tgrid'); ORDER.forEach(id => { const c = toolCardEl(id); if (!learned.has(id)) c.classList.add('dim'); tb.appendChild(c); }); w.appendChild(tb);
  body.appendChild(w); bindPops(w); paintIcons(w);
}
STAGE.capPose = route => { STAGE.st.capRoute = route || null; if (STAGE.st.mode === 'gl') flyTo(route || 'capstone', 1000); else STAGE.poke(); };

/* the capstone on the 3D stage: the fan visibly grows from today's ENG.D (JetRef) to VAR.D = 3.4 m (two rings), each card shows the variant's own number,
   and the review's two failed items (blade, approach idle) are flagged once found */
function capStage(cap, k, ph) {
  if (!G.ring0) { G.ring0 = new T3.Mesh(G.ring.geometry, new T3.MeshBasicMaterial({ color: col('#f4f1ea'), transparent: true, opacity: .55, toneMapped: false })); G.ring0.rotation.y = PI / 2; G.scene.add(G.ring0); }
  G.ring0.visible = false; if (!cap) return;
  const cr = STAGE.st.capRoute, fx = FANX * k + .1, fy = AXY * k, lab = (p, t, c) => G.alab.push({ p, t, cls: c || '' }), done5 = capDone(4), done6 = capDone(5);
  if (!cr) {
    G.ring.visible = true; G.ring.material.opacity = 1; G.ring.scale.setScalar(RT3 * k); G.ring.position.set(fx, fy, 0);
    G.ring0.visible = true; G.ring0.scale.setScalar(RT3); G.ring0.position.set(fx + .02, fy, 0);
    if (!ph || !(done5 || done6)) lab([fx, fy + RT3 * k + .22, 0], 'the 3.40 m fan', 'acc'); if (!ph) lab([fx, fy - RT3 - .2, 0], 'today ' + NUM.D + ' m');
    if (done5) lab([fx + .3, fy + .9 * k, .6], '1 · blade: stiffen to 67 Hz', 'acc');
    if (done6) lab([1.2 * k, fy - .2, .6], '2 · approach idle 53%', 'acc');
    return;
  }
  /* inside a card: the lesson's own labels give way to the variant's givens, and to its answer once the card is signed */
  G.alab.length = 0; hideArrows(0); G.ring.visible = false; G.sonic.visible = false;
  const K = STAGE.st.capK, dn = capDone(K), T = [['1.70 m · 2,300 rpm: tip speed?', `${fmt(CAP.U, 1)} m/s · Mach ${fmt(CAP.mach, 2)}`], ['175 m/s inflow meets the tip', `tip feels Mach ${fmt(CAP.wm, 2)} at ${fmt(CAP.beta, 1)}°`], ['15 kg at 1.15 m, 2,300 rpm: pull?', `root pull ${fmt(CAP.F)} kN, about 100 tonnes`],
    ['45 cm² root, 50 MPa shear, limit 300', `von Mises ${fmt(CAP.vm)} MPa, under 300`], ['52 Hz at rest, S = 1.5, runs to 2,300 rpm', `fail: crossing at ${fmt(CAP.N2)} rpm · stiffen to 67 Hz`], ['τ = 1.5 s from 25% fan speed · rule 5 s', `fail: ${fmt(CAP.t95, 2)} s · approach idle 53%`],
    ['β = 3, η = 30,000 flights: 1 in 1,000?', `retire at ${fmt(CAP.life)} flights`], [`waste ${fmt(CAPA, 2)}/D² + ${fmt(F13.k, 2)} D MW`, `best ${fmt(CAP.Dopt, 2)} m · ${fmt(VAR.D, 1)} m costs ${fmt(CAP.cost)} kW`], ['titanium bore 120 mm, α = 2.9 mm²/s', `τ₁ ${fmt(CAP.tau)} s · soak ${fmt(CAP.soak)} min`]][K];
  if (!T) return; const P = { f1: [fx, fy - RT3 * k - .25, 0], f3: [fx, fy + 1.2 * k, .9], f4: [1.6 * k, fy + .9, .3], f6: [0, 1.45, 4.0], f7: [0, 1.6, 12.5], f11: [6.55, .45, 0], f13: [.45, 1.9, 10], f12: [-6, 1.3, -6] }[cr];
  if (cr === 'f1') { G.ring.visible = true; G.ring.scale.setScalar(RT3 * k); G.ring.position.set(fx, fy, 0); setArrow(0, [fx, fy + RT3 * k, 0], [0, 0, -CAP.U / 200], '#ff4f00', dn ? 'tip speed' : '?', 'acc'); }
  if (P) lab(P, dn ? T[1] : T[0], dn || K === 4 || K === 5 ? 'acc' : '');
}
