/* ================= Bench 12: Sign the release ================= */
HELP.cert = ['Four rounds, one tab each: Classify, Cover, Trace, Sign. A tick appears on a tab when its evidence is in.', 'Classify: one function at a time, tap the level A to E. Cover: tick truth-table rows until all the meters light. Trace: tap the things with a missing link.'];
const CERT_FN = [
  { t: 'Fuel metering control law', s: 'Fuel law', ok: 'A', fb: 'A wrong answer here, in both channels of both engines at once, could mean no controllable thrust.' },
  { t: 'Overspeed protection', s: 'Overspeed', ok: 'A', fb: 'A turbine disc that overspeeds can burst, and nothing contains a burst disc.' },
  { t: 'Thrust reverser in-flight inhibit', s: 'Reverser', ok: 'A', fb: 'Deployment in flight has been fatal.' },
  { t: 'Ground start sequencing', s: 'Start', ok: 'BC', fb: 'A bad start damages an engine at the gate: costly, rarely dangerous. The real level comes from the safety assessment.' },
  { t: 'Vibration display to the cockpit', s: 'Vib display', ok: 'CD', fb: 'Misleading, but the crew have other cues.' },
  { t: 'Maintenance fault-log formatting', s: 'Fault log', ok: 'DE', fb: 'Annoying for mechanics; no effect on the flight.' }
];
const CERT_BINS = [['A', 'Catastrophic'], ['B', 'Hazardous'], ['C', 'Major'], ['D', 'Minor'], ['E', 'No effect']];
const CERT_LV = { A: [71, 30, 'MC/DC'], B: [69, 18, 'decisions'], C: [62, 5, 'statements'], D: [26, 2, 'none'], E: [0, 0, 'none'] };
const TR_REQ = [['R1', 'Fuel to the fan speed asked'], ['R2', 'Overspeed cuts fuel (not in ground test)'], ['R3', 'Limit EGT in a start'], ['R4', 'No reverser in flight'], ['R5', 'Log faults']];
const TR_CODE = [['C1', 'fuel_law'], ['C2', 'overspeed'], ['C3', 'start_egt'], ['C4', 'reverser'], ['C5', 'debug_dump'], ['C6', 'fault_log']];
const TR_TEST = [['T1', 'Fuel law steps'], ['T2', 'Overspeed cuts fuel'], ['T3', 'Hot start limited'], ['T4', 'Fault log format'], ['T5', 'Overspeed, ground test'], ['T6', 'Status LED blinks']];
const TR_LINK = [['R1', 'C1'], ['R2', 'C2'], ['R3', 'C3'], ['R4', 'C4'], ['R5', 'C6'], ['C1', 'T1'], ['C2', 'T2'], ['C2', 'T5'], ['C3', 'T3'], ['C6', 'T4']];
const TR_ORPH = { R4: 'R4 has code (C4) but no test anywhere checks it. <b>Never checked.</b>', C5: '<b>Why does this exist?</b> Unexplained code is a hazard: remove it or write the requirement.', T6: '<b>Testing something nobody asked for.</b> A test with no requirement proves nothing anyone needs.' };
BENCHES.cert = (F, s) => {
  cssC();
  const st = { round: 0, place: {}, q: [0, 1, 2, 3, 4, 5], qi: 0, done: { classify: false, cover: false, trace: false }, rows: new Set(), rowsX: new Set(), bugRun: false, abcd: false, found: new Set(), dataFound: false, signed: false };
  const RN = ['Classify', 'Cover', 'Trace', 'Sign'];
  const T = F.tabs(RN, i => go(i));
  /* stage: one view per round */
  const ladder = chartIn(F.stage, { h: stageH(206, 240), minH: 180, axes: false, label: 'The five levels, what each costs in objectives, and the functions you have placed', render: drawLadder });
  ladder.x = { min: 0, max: 1, ticks: 0 }; ladder.y = { min: 0, max: 1, ticks: 0 }; ladder.pad = { l: 0, r: 0, t: 0, b: 0 }; ladder.noFit = true;
  const sv2 = h('div', { style: 'display:flex;flex-direction:column;gap:8px;padding:6px 2px' }); F.stage.insertBefore(sv2, ladder.cv.parentNode.nextSibling);
  const codeEl = h('pre', { cls: 'b-code' }); sv2.appendChild(codeEl);
  const metersEl = h('div', { cls: 'b-met', 'aria-live': 'polite' }); sv2.appendChild(metersEl);
  const cnt = h('p', { cls: 'bk-note', style: 'margin:0' }); sv2.appendChild(cnt);
  const rel = h('div', { cls: 'release', style: 'padding:12px 14px' }); F.stage.insertBefore(rel, sv2.nextSibling);
  rel.innerHTML = '<span class="stamp" aria-hidden="true">RELEASED</span><p class="b-k">FADEC application release</p><p class="rl" style="font:500 16px/22px var(--f-mono);margin:0 0 6px"></p><ul class="rc" style="margin:0;padding-left:0;list-style:none;font:400 15px/22px var(--f-ui)"></ul>';
  const views = [ladder.cv.parentNode, sv2, rel, rel];
  const panes = RN.map(() => { const p = h('div'); F.body.appendChild(p); return p; });
  function go(i) {
    st.round = i; views.forEach(v => v.hidden = true); views[i].hidden = false; panes.forEach((p, k) => p.hidden = k !== i);
    paintTabs(); paintRelease(); if (i === 0) ladder.draw(); if (i === 2) requestAnimationFrame(drawLinks);
    F.fb(['How bad if it fails? One function at a time: pick its level.', 'Tick rows to build a test set. Light every meter with as few tests as you can.', 'Tap the three orphans: things with a missing link.', allDone() ? 'All the evidence is in. Sign it.' : 'The release needs all three rounds of evidence first.'][i]);
  }
  const allDone = () => st.done.classify && st.done.cover && st.done.trace;
  function paintTabs() { const ok = [st.done.classify, st.done.cover, st.done.trace, st.signed]; $$('button', T.el).forEach((b, i) => b.setAttribute('aria-label', RN[i] + (ok[i] ? ', done' : ''))); }

  /* ---------- round 1: one card at a time ---------- */
  const p1 = panes[0], card = h('div'); p1.appendChild(card);
  function drawLadder(C, x) {
    const w = C.w, H = C.h, top = 24, rh = (H - top - 4) / 5, lw = Math.min(150, w * .4), bx = 34, bw = lw - bx;
    x.textBaseline = 'middle'; x.font = FU; x.fillStyle = CC.ink3; x.textAlign = 'left'; x.fillText('objectives', 34, 11); x.fillText('your cards', lw + 14, 11);
    CERT_BINS.forEach(([k, n], r) => {
      const y = top + r * rh, L = CERT_LV[k], here = CERT_FN.map((f, i) => st.place[i] === k ? i : -1).filter(i => i >= 0);
      if (r % 2 === 0) { x.fillStyle = 'rgba(244,241,234,.04)'; x.fillRect(2, y, w - 4, rh); }
      x.font = FU6; x.fillStyle = k === 'A' ? CC.accT : CC.ink; x.textAlign = 'left'; x.fillText(k, 10, y + rh / 2);
      x.font = FU; x.fillStyle = CC.ink2; x.fillText(n, bx, y + rh * .3, bw);
      x.fillStyle = 'rgba(244,241,234,.12)'; x.fillRect(bx, y + rh * .62, bw - 26, 5); x.fillStyle = k === 'A' ? CC.acc : CC.ink2; x.fillRect(bx, y + rh * .62, (bw - 26) * L[0] / 71, 5);
      x.font = FM; x.fillStyle = CC.ink2; x.textAlign = 'right'; x.fillText(String(L[0]), lw + 4, y + rh * .66);
      let cx = lw + 14; x.textAlign = 'left'; x.font = FU;
      here.forEach(i => { const f = CERT_FN[i], ok = f.ok.includes(k), tw = x.measureText(f.s).width + 14; if (cx + tw > w - 4) return; x.fillStyle = ok ? 'rgba(244,241,234,.14)' : 'rgba(255,79,0,.2)'; x.beginPath(); x.roundRect ? x.roundRect(cx, y + rh / 2 - 11, tw, 22, 11) : x.rect(cx, y + rh / 2 - 11, tw, 22); x.fill(); x.fillStyle = ok ? CC.ink : CC.accT; x.fillText(f.s, cx + 7, y + rh / 2 + 1); cx += tw + 6; });
    });
    C.aria(CERT_BINS.map(([k, n]) => `Level ${k}, ${n}: ${CERT_LV[k][0]} objectives`).join('; '));
  }
  function nextCard() {
    if (st.qi >= st.q.length) {
      const wrong = CERT_FN.map((f, i) => f.ok.includes(st.place[i]) ? -1 : i).filter(i => i >= 0);
      card.className = 'b-card'; card.innerHTML = '';
      if (!wrong.length) {
        card.innerHTML = '<p class="b-k">All six placed</p><p class="b-q">Severity, not size or language, sets the level.</p><p class="b-why">Real levels come from the aircraft and engine safety assessments (SAE ARP4761). In practice a whole FADEC application is usually built to Level A, because its functions can\'t be cleanly separated. Level A means 71 objectives, 30 of them checked by someone who didn\'t write the code, and MC/DC coverage. That is the next tab.</p>';
        const r = h('div', { cls: 'bk-row', style: 'margin-top:10px' }); r.appendChild(mkBtn('Next: Cover', () => T.set(1), 'big')); card.appendChild(r);
        if (!st.done.classify) { st.done.classify = true; markTried(s.id, 'classify'); paintTabs(); }
        return;
      }
      card.innerHTML = `<p class="b-k">Round done</p><p class="b-q">${6 - wrong.length} of 6 in the right level.</p>`;
      const r = h('div', { cls: 'bk-row' }); r.appendChild(mkBtn('Try the ' + wrong.length + ' again', () => { st.q = wrong; st.qi = 0; nextCard(); }, 'big')); card.appendChild(r);
      return;
    }
    const i = st.q[st.qi], f = CERT_FN[i];
    cardC(card, { k: `Function ${st.qi + 1} of ${st.q.length}`, q: esc(f.t) + ': how bad if it fails?', grid: 'b-lv', opts: CERT_BINS.map(b => b[0]), lab: j => 'Level ' + CERT_BINS[j][0] + ', ' + CERT_BINS[j][1], ok: j => f.ok.includes(CERT_BINS[j][0]), why: (j, ok) => esc(f.fb) + (ok ? (f.ok.length > 1 ? ' Either ' + f.ok.split('').join(' or ') + ' is fair.' : '') : ' Expected ' + f.ok.split('').join(' or ') + '.') }, (ok, j) => {
      st.place[i] = CERT_BINS[j][0]; ladder.draw();
      const r = h('div', { cls: 'bk-row', style: 'margin-top:10px' }); const n = mkBtn(st.qi < st.q.length - 1 ? 'Next function' : 'Finish the round', () => { st.qi++; nextCard(); }, 'big'); r.appendChild(n); card.appendChild(r); n.focus({ preventScroll: true });
    });
    const tk = h('div', { cls: 'b-tk', 'aria-hidden': 'true' }, '<span>A: catastrophic</span><span>C: major</span><span>E: no effect</span>'); card.insertBefore(tk, $('.b-why', card));
    const dots = h('div', { cls: 'b-dots', 'aria-hidden': 'true' }, st.q.map((q, k) => `<i class="${k < st.qi ? (CERT_FN[q].ok.includes(st.place[q]) ? 'ok' : 'no') : k === st.qi ? 'cur' : ''}"></i>`).join('')); card.insertBefore(dots, card.firstChild.nextSibling);
  }

  /* ---------- round 2: cover ---------- */
  const p2 = panes[1];
  const tblW = h('div', { style: 'overflow-x:auto' }); p2.appendChild(tblW);
  const c2 = h('div', { cls: 'bk-row', style: 'margin-top:8px' }); p2.appendChild(c2);
  const bBug = mkBtn('Test the planted bug', () => runBug(), 'big'); c2.appendChild(bBug);
  c2.appendChild(mkBtn('Clear', () => { cur().clear(); build2(); }));
  const bugOut = h('p', { cls: 'bk-note', 'aria-live': 'polite' }); p2.appendChild(bugOut);
  const M = F.more('More to try: the PhD extra, four conditions');
  M.appendChild(h('p', { cls: 'bk-note' }, 'out = (A AND B) OR (C AND D). How few rows prove all four conditions matter? The rule N + 1 still holds.'));
  const tX = mkToggle('Use the PhD decision', false, v => { st.abcd = v; st.bugRun = false; if (st.round !== 1) T.set(1); build2(); }); const cX = h('div', { cls: 'ctl' }); cX.appendChild(tX.el); M.appendChild(cX);
  const cur = () => st.abcd ? st.rowsX : st.rows;
  const BUG = '\n/* as shipped: */\ncut_fuel = overspeed AND\n  (NOT test_mode AND airborne)';
  const spec2 = () => st.abcd ? { n: 4, names: ['A', 'B', 'C', 'D'], out: 'out', f: mcdc.abcd, code: 'out = (A AND B) OR (C AND D)', min: 5 } : { n: 3, names: ['overspeed', 'test_mode', 'airborne'], out: 'cut_fuel', f: mcdc.cut, code: 'cut_fuel = overspeed AND\n  (NOT test_mode OR airborne)', min: 4 };
  function build2() {
    const S2 = spec2(), rows = mcdc.rows(S2.n); codeEl.textContent = S2.code + (st.bugRun && !st.abcd ? BUG : '');
    tblW.innerHTML = `<table class="ttab"><thead><tr><th scope="col">Test?</th>${S2.names.map(n => `<th scope="col">${n.replace('_', '_<wbr>')}</th>`).join('')}<th scope="col">${S2.out}</th></tr></thead><tbody>${rows.map((r, i) => `<tr data-i="${i}"><td><label><input type="checkbox" data-i="${i}" aria-label="Use row ${i + 1} as a test: ${S2.names.map((n, j) => n + ' ' + (r[j] ? 'true' : 'false')).join(', ')}"></label></td>${r.map(v => `<td class="${v ? 'T' : 'F'}">${v ? 'T' : 'F'}</td>`).join('')}<td class="${S2.f(r) ? 'T' : 'F'}"><b>${S2.f(r) ? 'T' : 'F'}</b></td></tr>`).join('')}</tbody></table>`;
    $$('input', tblW).forEach(inp => { inp.checked = cur().has(+inp.dataset.i); inp.addEventListener('change', () => { const i = +inp.dataset.i; inp.checked ? cur().add(i) : cur().delete(i); st.bugRun = false; bugOut.innerHTML = ''; codeEl.textContent = spec2().code; paint2(); }); });
    metersEl.innerHTML = S2.names.map(n => `<span data-n="${n}">${n}</span>`).join('');
    bBug.hidden = st.abcd; bugOut.innerHTML = ''; paint2();
  }
  function paint2() {
    const S2 = spec2(), rows = mcdc.rows(S2.n), set = [...cur()].sort((a, b) => a - b).map(i => rows[i]), cov = mcdc.covered(set, S2.f, S2.n);
    $$('span', metersEl).forEach((m, j) => { m.classList.toggle('on', cov[j]); m.setAttribute('aria-label', S2.names[j] + (cov[j] ? ': shown to matter' : ': not shown yet')); });
    $$('tr[data-i]', tblW).forEach(tr => tr.classList.toggle('sel', cur().has(+tr.dataset.i)));
    const nOn = cov.filter(Boolean).length, nT = set.length; world.tests = nT;
    cnt.textContent = `${nT} test${nT === 1 ? '' : 's'} · ${nOn} of ${S2.n} shown to matter · fewest possible ${S2.min}`;
    if (st.round !== 1) return;
    if (nT === 0) F.fb('Tick rows to build a test set. A meter lights when your tests prove that condition changes the answer on its own.');
    else if (nOn === S2.n && nT === S2.min) {
      if (st.abcd) { F.fb('<b>Five rows. N + 1 again.</b> Each condition has its own pair of rows where only it changes and the answer flips.'); markTried(s.id, 'abcd'); }
      else F.fb('<b>Four tests instead of eight.</b> For a decision with 20 conditions: 21 instead of 1,048,576. Now: does your set catch the planted bug?');
    } else if (nOn === S2.n) F.fb(`All ${S2.n} lit with ${nT} tests. It can be done with ${S2.min}: which row is pulling no weight?`);
    else { const dark = S2.names.filter((n, j) => !cov[j]); F.fb(`You ran the line. You haven't shown that <code>${dark[dark.length - 1]}</code> ever changes the answer. If it were wired wrong, these tests would still pass.`); }
  }
  function runBug() {
    const rows = mcdc.rows(3), set = [...st.rows].sort((a, b) => a - b); if (!set.length) { F.fb('Tick some rows first: those are your tests.'); return; }
    st.bugRun = true; codeEl.textContent = spec2().code + BUG;
    const fails = set.filter(i => mcdc.cut(rows[i]) !== mcdc.bug(rows[i])), nm = r => '(' + r.map(v => v ? 'T' : 'F').join(',') + ')';
    bugOut.innerHTML = set.map(i => `${nm(rows[i])} ${mcdc.cut(rows[i]) === mcdc.bug(rows[i]) ? 'pass' : '<b style="color:var(--accent-text)">FAIL</b>'}`).join(' · ');
    const all = mcdc.covered(set.map(i => rows[i]), mcdc.cut, 3).every(Boolean);
    if (fails.length) {
      F.fb(`<b>Caught.</b> Test ${fails.map(i => nm(rows[i])).join(' and ')} fails on the buggy code.` + (all ? ' An MC/DC set always catches this one: it must contain the row that proves test_mode matters.' : ''));
      if (all) { if (set.length === 4) markTried(s.id, 'cover'); if (!st.done.cover) { st.done.cover = true; paintTabs(); } }
    } else F.fb('<b>Not caught.</b> Every one of your tests passes on the buggy code. A set that just runs the line can miss it. Light all three meters and try again.');
  }

  /* ---------- round 3: trace ---------- */
  const p3 = panes[2];
  const tr = h('div', { cls: 'trace3', style: 'grid-template-columns:repeat(3,minmax(0,1fr))' }); p3.appendChild(tr);
  const svg = D_.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('aria-hidden', 'true'); tr.appendChild(svg);
  [['Requirements', TR_REQ], ['Code', TR_CODE], ['Tests', TR_TEST]].forEach(([t, list]) => { const c = h('div'); c.appendChild(h('h4', null, t)); list.forEach(([id, lab]) => { const b = h('button', { type: 'button', cls: 'tnode', 'data-id': id }, `<b style="font-family:var(--f-mono)">${id}</b> ${esc(lab)}`); b.addEventListener('click', () => tap(id, b)); c.appendChild(b); }); tr.appendChild(c); });
  const dataBtn = h('button', { type: 'button', cls: 'tnode', hidden: '', style: 'border-style:dashed;max-width:360px;margin-top:8px' }, '<b style="font-family:var(--f-mono)">torque_cal.dat</b> Torque calibration data (a separate file)'); p3.appendChild(dataBtn);
  dataBtn.addEventListener('click', () => { st.dataFound = true; dataBtn.classList.add('found'); F.fb('<b>Data counts too.</b> No review, no test, no trace links this file. In 2015 missing engine calibration data, not bad code, brought down an A400M at Seville. DO-178C treats parameter data like code.'); if (!st.done.trace) { st.done.trace = true; markTried(s.id, 'trace'); paintTabs(); paintRelease(); } world.codeLit = 1; });
  function tap(id, b) {
    if (TR_ORPH[id]) { st.found.add(id); b.classList.add('found'); F.fb(TR_ORPH[id] + ` (${st.found.size} of 3)`); world.codeLit = st.found.size / 4; drawLinks();
      if (st.found.size === 3 && dataBtn.hidden) { dataBtn.hidden = false; setTimeout(() => F.fb('All three orphans found. One more thing ships in the box. Is everything that ships traced?'), 1400); } return; }
    b.classList.remove('miss'); void b.offsetWidth; b.classList.add('miss');
    const L = TR_LINK.filter(l => l.includes(id)).map(l => l[0] === id ? l[1] : l[0]);
    F.fb(id === 'C4' ? 'C4 traces up to R4. Follow R4: does any test check it?' : `${id} is linked: ${id} ↔ ${L.join(', ')}. Look for something with a missing link.`);
  }
  function drawLinks() {
    if (!tr.isConnected || p3.hidden) return; const R = tr.getBoundingClientRect(); if (!R.width) return;
    const pos = id => { const r = $(`[data-id="${id}"]`, tr).getBoundingClientRect(); return { l: r.left - R.left, r: r.right - R.left, y: r.top - R.top + r.height / 2 }; };
    svg.setAttribute('viewBox', `0 0 ${R.width} ${R.height}`);
    svg.innerHTML = TR_LINK.map(([a, b]) => { const A = pos(a), B = pos(b), mx = (A.r + B.l) / 2; return `<path d="M${A.r} ${A.y}C${mx} ${A.y} ${mx} ${B.y} ${B.l} ${B.y}" fill="none" stroke="var(--ink-3)" stroke-width="1.5"/>`; }).join('');
  }
  const ro = W_.ResizeObserver ? new ResizeObserver(() => drawLinks()) : null; if (ro) ro.observe(tr);

  /* ---------- round 4: sign ---------- */
  const p4 = panes[3];
  p4.appendChild(h('p', { cls: 'bk-note' }, 'A signature is not a proof that there are no bugs. It is a promise, backed by evidence, that the process was followed.'));
  const r4 = h('div', { cls: 'bk-row' }); p4.appendChild(r4);
  const bSign = mkBtn('Sign the release', () => { if (!allDone()) return; st.signed = true; rel.classList.add('signed'); paintRelease(); paintTabs(); F.fb('<b>Signed.</b> Not a proof that there are no bugs: a promise, backed by evidence, that the process was followed and checked by someone who didn\'t write the code.'); }, 'big'); r4.appendChild(bSign);
  function paintRelease() {
    const d = st.done, n = (d.classify ? 24 : 0) + (d.cover ? 24 : 0) + (d.trace ? 23 : 0);
    $('.rl', rel).textContent = `Level A · ${n} of 71 objectives`;
    $('.rc', rel).innerHTML = [['Severity set for every function', d.classify], ['MC/DC coverage, planted bug caught', d.cover], ['Requirements, code, tests, data traced', d.trace]].map(([t, ok]) => `<li style="color:${ok ? 'var(--ink)' : 'var(--ink-3)'}">${ok ? '✓' : '○'} ${t}</li>`).join('');
    bSign.disabled = !allDone() || st.signed; bSign.textContent = st.signed ? 'Signed' : allDone() ? 'Sign the release' : 'Evidence missing';
  }
  F.onReset = () => { Object.assign(st, { place: {}, q: [0, 1, 2, 3, 4, 5], qi: 0, rows: new Set(), rowsX: new Set(), bugRun: false, found: new Set(), dataFound: false, signed: false, done: { classify: false, cover: false, trace: false } }); nextCard(); build2(); $$('.tnode', tr).forEach(b => b.classList.remove('found')); dataBtn.hidden = true; dataBtn.classList.remove('found'); rel.classList.remove('signed'); world.tests = 0; world.codeLit = 0; T.set(0); };
  nextCard(); build2(); go(0);
  return {
    world(w) { w.tests = st.round === 1 ? cur().size : st.signed ? 8 : 0; w.codeLit = st.dataFound ? 1 : st.found.size / 4; w.n2 = .7; w.n1 = n1SS(.7); w.egt = egtSS(.7); w.sel = 'eec'; },
    destroy() { ro && ro.disconnect(); }
  };
};

/* ================= Bench 13: The twin ================= */
HELP.twin = ['Guess: the dashed line is the truth, known only because this is a simulation. The solid line is my estimate, with its ±2σ band. What I see: the noisy readings I get, and the surprise in each one.', 'Liar? asks whether one thermometer can tell wear from a sensor reading high. Fleet runs 5,000 flights of slow wear and washes.'];
const SUPD = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const sci = q => { const e = Math.floor(Math.log10(q) + 1e-9), m = q / Math.pow(10, e); return (Math.abs(m - 1) < .05 ? '' : fmt(m, 1) + ' × ') + '10' + String(e).split('').map(c => SUPD[c]).join(''); };
const QWORD = v => v < -5.2 ? 'sluggish' : v < -4.4 ? 'calm' : v < -3.6 ? 'balanced' : v < -2.8 ? 'quick' : 'twitchy';
BENCHES.twin = (F, s) => {
  const P = '#b58cff', P2 = '#cdb2ff', st = { tab: 0, scen: 'bird', qe: -6, scale: 1, R: null, k: 0, play: false, wearQ: new Set(), predicted: false, bSens: true, wig: false, RB: null, kb: 0, bRuns: {}, wash: 800, thr: 5, today: 2000, FR: null, fleetTouched: false };
  const HL = [['Caught it in', 'Jitter', 'EGT lost'], ['Caught it in', 'Jitter', 'EGT lost'], ['Wear found', 'Bias found', 'Tell apart?'], ['Workshop in', 'Removed at', 'Limit crossed']];
  const hud = F.hud([['a', HL[0][0]], ['b', HL[0][1]], ['c', HL[0][2]]]);
  const T = F.tabs(['Guess', 'What I see', 'Liar?', 'Fleet'], i => { st.tab = i; show(); });
  const sh = stageH(200, 260), ch = o => chartIn(F.stage, o);
  const c1 = ch({ h: sh, minH: 140, label: 'Turbine efficiency change: truth dashed, estimate solid with a ±2 sigma band', x: { min: 0, max: 120, title: 'time (s)' }, y: { min: -3, max: .5, title: 'turbine efficiency (% change)', ticks: 3, fmt: v => fmt(v, 1) }, pad: { l: 44 }, render: drawA1 });
  const c2a = ch({ h: 78, minH: 64, label: 'Core speed readings', x: { min: 0, max: 120, ticks: 0 }, y: { min: -.6, max: .9, ticks: 0 }, pad: { l: 8, b: 4, t: 4 }, render: (C, x) => drawMeas(C, x, 'nMeas', CC.ink2, 'core speed reading') });
  const c2b = ch({ h: 78, minH: 64, label: 'EGT readings', x: { min: 0, max: 120, ticks: 0 }, y: { min: -15, max: 65, ticks: 0 }, pad: { l: 8, b: 4, t: 4 }, render: (C, x) => drawMeas(C, x, 'egtMeas', CC.temp, 'EGT reading') });
  const c3 = ch({ h: 96, minH: 80, label: 'Surprise in each EGT reading, the innovation', x: { min: 0, max: 120, title: 'time (s)' }, y: { min: -15, max: 22, ticks: 0 }, pad: { l: 8, t: 4 }, render: drawInnov });
  const cEl = ch({ h: sh, minH: 150, label: 'Uncertainty ellipse in the plane of turbine wear and sensor bias', x: { min: -4, max: 1, title: 'turbine wear (%)', fmt: v => fmt(v, 0) }, y: { min: -10, max: 30, title: 'thermometer bias (°C)', ticks: 3 }, pad: { l: 40 }, render: drawEl });
  const cF = ch({ h: sh, minH: 150, label: 'EGT margin over 5,000 flights: snapshots as dots, filtered estimate, threshold and forecast fan', x: { min: 0, max: 5000, title: 'flights', ticks: 3 }, y: { min: -10, max: 30, title: 'EGT margin (°C)', ticks: 3 }, pad: { l: 40 }, render: drawC });
  const VIEW = [[c1], [c2a, c2b, c3], [cEl], [cF]];
  const panes = [0, 1, 2].map(() => { const p = h('div'); F.body.appendChild(p); return p; });
  function show() {
    VIEW.forEach((v, i) => v.forEach(c => c.cv.parentNode.hidden = i !== st.tab)); panes.forEach((p, i) => p.hidden = i !== Math.max(0, st.tab - 1));
    HL[st.tab].forEach((t, j) => firstHUD(hud, 'abc'[j], t)); paintHud(); VIEW[st.tab].forEach(c => c.draw());
    F.first(['Press <b>Run</b>, then make me quicker to believe the bird.', 'Press <b>Run</b> and watch the dots arrive: this is all I get.', 'Answer the prediction, then <b>Run</b> with the sensor off.', 'Find the threshold that pulls the engine <b>just in time</b>.'][st.tab], st.tab ? 'next' : '');
    F.fb(['Bird scenario first. The slider starts sluggish on purpose: press <b>Run</b> and watch how long I take to believe the change.', 'This is all I get: noisy dots. The bottom strip is my surprise at each EGT reading. A healthy filter is surprised at random; a pattern means my model is wrong.', 'Predict first, then run it with and without the core speed sensor.', 'Slide the threshold and the wash interval. Drag the <b>today</b> marker to forecast from an earlier flight.'][st.tab]);
  }

  /* ---------- Estimate / What I see ---------- */
  const pA = panes[0];
  const r0 = h('div', { cls: 'bk-row' }); pA.appendChild(r0);
  const bRun = mkBtn('Run', () => run(true), 'big'); r0.appendChild(bRun);
  const scen = mkSeg([['bird', 'Bird at 20 s'], ['wear', 'Slow wear']], 'bird', v => { st.scen = v; run(); }, 'Scenario'); r0.appendChild(scen.el);
  const paintQ = v => { $('output', sQ.el).innerHTML = `<span style="font-family:var(--f-ui)">${QWORD(v)}</span> ${sci(Math.pow(10, v))}`; };
  const sQ = mkSlider('How fast can the engine change?', -6, -2, .1, -6, v => QWORD(v) + ' ' + sci(Math.pow(10, v)), v => { st.qe = v; paintQ(v); }, { say: v => QWORD(v) + ', process noise ' + Math.pow(10, v).toExponential(1) });
  const sN = mkSlider('How noisy are my sensors?', -1, 1, .05, 0, v => '× ' + fmt(Math.pow(10, v), Math.pow(10, v) < 1 ? 2 : 1), v => { st.scale = Math.pow(10, v); });
  [sQ, sN].forEach(q => q.inp.addEventListener('change', () => run()));
  const cA = h('div', { cls: 'ctl col1' }); cA.appendChild(sQ.el); cA.appendChild(h('div', { cls: 'ticks', 'aria-hidden': 'true' }, '<span>sluggish: smooth, late</span><span>twitchy: quick, jumpy</span>')); pA.appendChild(cA);
  const MA = F.more('More to try: noisier sensors, the estimates over time');
  const cA2 = h('div', { cls: 'ctl col1' }); cA2.appendChild(sN.el); MA.appendChild(cA2); MA.appendChild(h('p', { cls: 'bk-note' }, 'Noisier sensors need a calmer filter: the same setting that was perfect now twitches.'));
  paintQ(-6);
  const upto = () => st.R ? st.R.out.slice(0, Math.max(1, Math.floor(st.k))) : [];
  function drawA1(C) {
    if (!st.R) return; const o = upto();
    C.region(o.map(p => [p.t, p.hHat + 2 * p.sig]), o.map(p => [p.t, p.hHat - 2 * p.sig]), { fill: 'rgba(181,140,255,.22)', hatch: false });
    C.line(st.R.out.map(p => [p.t, p.h]), { color: CC.ink2, dash: true, width: 1.5 });
    C.line(o.map(p => [p.t, p.hHat]), { color: P, width: 2.5 });
    const bird = st.scen === 'bird'; C.tagPx('truth (dashed): only a simulation knows it', C.X(bird ? 24 : 4), C.Y(bird ? -2.6 : -.4), { color: CC.ink2, halo: true });
    if (o.length > 5) C.tagPx('my estimate', C.X(o[o.length - 1].t) - 4, C.Y(o[o.length - 1].hHat) - 14, { color: P2, align: 'right', halo: true });
    C.aria(st.scen + ': estimate ' + fmt(o[o.length - 1].hHat, 2) + '%, truth ' + fmt(o[o.length - 1].h, 2) + '%');
  }
  function drawMeas(C, x, key, col, lab) { const o = upto(); x.fillStyle = col; C.clip(() => { for (let i = 0; i < o.length; i += 2) { const p = o[i]; x.globalAlpha = .7; x.fillRect(C.X(p.t) - 1.5, C.Y(p[key]) - 1.5, 3, 3); } x.globalAlpha = 1; }); C.tagPx(lab, C.pad.l + 4, C.pad.t + 10, { color: CC.ink2, halo: true, align: 'left' }); }
  function drawInnov(C, x) { const o = upto(); C.hline(0, null, { color: CC.line, dash: false }); x.fillStyle = CC.ink2; C.clip(() => { o.forEach((p, i) => { if (!(i % 2)) x.fillRect(C.X(p.t) - 1.5, C.Y(clamp(p.innov, -15, 15)) - 1.5, 3, 3); }); }); C.tagPx('surprise in each EGT reading', C.pad.l + 4, C.pad.t + 10, { color: CC.ink2, halo: true, align: 'left' }); }
  function run(animate) {
    st.R = kalmanRun({ scen: st.scen, qh: Math.pow(10, st.qe), scale: st.scale });
    st.k = animate && !S.rm ? 1 : st.R.out.length; st.play = !!animate && !S.rm; bRun.textContent = st.play ? 'Running…' : 'Run';
    if (!st.play) finishA(); else st.A = null;
    paintHud(); [c1, c2a, c2b, c3].forEach(c => c.draw());
  }
  function finishA() {
    const R = st.R, last = R.out[R.out.length - 1], hh = Math.abs(last.hHat), q = Math.pow(10, st.qe);
    const tail = R.out.filter(p => p.t >= 60), err = Math.sqrt(tail.reduce((a, p) => a + (p.hHat - p.h) ** 2, 0) / tail.length);
    const tw = R.out.filter(p => p.t >= 100), mres = tw.reduce((a, p) => a + p.hHat - p.h, 0) / tw.length, twitch = Math.sqrt(tw.reduce((a, p) => a + (p.hHat - p.h - mres) ** 2, 0) / tw.length);
    const bird = st.scen === 'bird', egt = fmt(18.6 * hh, 0) + ' °C';
    st.A = bird ? [R.caught == null ? 'not yet' : fmt(R.caught, 1) + ' s', '±' + fmt(R.jitter, 3) + '%', egt, R.caught != null && R.caught < 4 ? 'ok' : 'hot', R.jitter < .03 ? 'ok' : 'hot'] : ['error ' + fmt(err, 2) + '%', '±' + fmt(twitch, 3) + '%', egt, '', ''];
    const tail2 = ` Surge margin estimate: −${fmt(.8 * hh, 1)} points.`;
    if (bird) {
      if (R.caught != null && R.caught < 4 && R.jitter < .03) { F.fb(`<b>Caught in ${fmt(R.caught, 1)} s, jitter ±${fmt(R.jitter, 3)}%.</b> The sweet spot: quick enough for the bird, calm enough not to twitch. EGT margin lost: about ${egt}, and the twin knows why.` + tail2); markTried(s.id, 'bird'); F.first('Now try <b>Slow wear</b>: does the same setting still win?', 'next'); }
      else if (R.caught == null || R.caught >= 4) F.fb(`${R.caught == null ? 'I never caught up within the run' : 'Caught in ' + fmt(R.caught, 1) + ' s'}: too slow. I believe my model so firmly that the sensors take ages to convince me. Slide me toward <b>quick</b>.`);
      else F.fb(`Caught in ${fmt(R.caught, 1)} s, but jitter ±${fmt(R.jitter, 3)}%: twitchy. I chase every bit of sensor noise. Sluggish is smooth and late; twitchy is quick and jumpy.`);
    } else {
      st.wearQ.add(Math.round(st.qe * 2) / 2);
      F.fb(`Slow wear, ${QWORD(st.qe)} (${sci(q)}): error ${fmt(err, 2)}%, twitch ±${fmt(twitch, 3)}%. ` + (q < 3e-5 ? 'Too cautious: I lag behind even a slow change.' : q > 3e-4 ? 'No more accurate than a calmer setting, just twitchier. Fast settings buy nothing when nothing fast happens.' : 'About right: the calmest setting that still keeps up with the wear.') + (st.wearQ.size >= 3 ? ' The right filter depends on what you expect to happen.' : ' Try a few settings.'));
      if (st.wearQ.size >= 3) markTried(s.id, 'wear');
    }
    world.est.hHat = last.hHat; world.est.h = last.h; paintHud();
  }
  function paintHud() {
    const t = st.tab;
    if (t < 2) { const A = st.A || ['…', '…', '…', '', '']; hud.set('a', A[0], A[3]); hud.set('b', A[1], A[4]); hud.set('c', A[2], ''); }
    else if (t === 2) { const R = st.RB; if (!R || st.playB) { 'abc'.split('').forEach(k => hud.set(k, '…', '')); return; } hud.set('a', fmt(R.hEnd, 1) + '%', ''); hud.set('b', fmtS(R.bEnd, 0) + ' °C', ''); hud.set('c', R.rank === 3 ? 'yes' : 'no', R.rank === 3 ? 'ok' : 'hot'); }
    else { const R = st.FR; if (!R) return; const f = v => isFinite(v) ? fmt(Math.round(v / 10) * 10) : 'never'; hud.set('a', !isFinite(R.left) ? 'no decline' : R.left <= 0 ? 'now' : f(R.left) + ' fl.', ''); hud.set('b', R.removal != null ? fmt(R.removal) : 'never', R.exceed ? 'hot' : ''); hud.set('c', R.limit != null ? fmt(R.limit) : 'never', R.limit != null ? 'hot' : 'ok'); }
  }

  /* ---------- Tired or lying? ---------- */
  const pB = panes[1];
  pB.appendChild(mkPredict('with only the EGT thermometer, can I tell a tired turbine from a thermometer reading 15 °C high?', ['Yes, given time', 'No, never', 'Only if the lever moves'], 1, 'No. Both raise the reading in exactly the same way at every instant. Run it and watch the ellipse.', () => { st.predicted = true; checkObs(); }));
  const cB = h('div', { cls: 'bk-row' }); pB.appendChild(cB);
  cB.appendChild(mkBtn('Run', () => runB(true), 'big'));
  const tSens = mkToggle('Core speed sensor', true, v => { st.bSens = v; runB(true); }, ['No', 'Yes']); cB.appendChild(tSens.el);
  const bWig = mkBtn('Wiggle the lever', () => { st.wig = !st.wig; bWig.setAttribute('aria-pressed', String(st.wig)); runB(true); }); bWig.setAttribute('aria-pressed', 'false'); cB.appendChild(bWig);
  MA.appendChild(h('p', { cls: 'bk-note' }, 'Liar? tab, over time: wear (top) and thermometer bias (bottom), truth dashed, my estimate solid.'));
  const cBh = chartIn(MA, { h: 120, label: 'Turbine wear: truth dashed, estimate solid', x: { min: 0, max: 120, ticks: 0 }, y: { min: -4, max: .5, title: 'turbine wear (%)', ticks: 2, fmt: v => fmt(v, 0) }, pad: { l: 40, b: 8 }, render: C => drawB(C, 'h', 'hHat', 1) });
  const cBb = chartIn(MA, { h: 140, label: 'Thermometer bias: truth dashed, estimate solid', x: { min: 0, max: 120, title: 'time (s)' }, y: { min: -5, max: 25, title: 'thermometer bias (°C)', ticks: 2 }, pad: { l: 40 }, render: C => drawB(C, 'b', 'bHat', 2) });
  const uptoB = () => st.RB ? st.RB.out.slice(0, Math.max(1, Math.floor(st.kb))) : [];
  function drawB(C, tk, ek, idx) {
    if (!st.RB) return; const o = uptoB(), sd = p => 2 * Math.sqrt(Math.max(0, p.P[idx][idx]));
    if (st.wig) C.vband(80, 90, { fill: 'rgba(244,241,234,.06)' });
    C.region(o.map(p => [p.t, p[ek] + sd(p)]), o.map(p => [p.t, p[ek] - sd(p)]), { fill: 'rgba(181,140,255,.2)', hatch: false });
    C.line(st.RB.out.map(p => [p.t, p[tk]]), { color: CC.ink2, dash: true, width: 1.5 }); C.line(o.map(p => [p.t, p[ek]]), { color: P, width: 2.5 });
  }
  function drawEl(C, x) {
    if (!st.RB) return; const o = uptoB(), p = o[o.length - 1]; if (!p) return;
    const a = p.P[1][1], b = p.P[1][2], c = p.P[2][2], tr = (a + c) / 2, dd = Math.sqrt(Math.max(0, (a - c) * (a - c) / 4 + b * b)), l1 = tr + dd, l2 = Math.max(0, tr - dd), ang = Math.atan2(l1 - a, b || 1e-12);
    const pts = []; for (let i = 0; i <= 64; i++) { const th = i / 64 * 2 * Math.PI, u = 2 * Math.sqrt(l1) * Math.cos(th), v = 2 * Math.sqrt(l2) * Math.sin(th); pts.push([p.hHat + u * Math.cos(ang) - v * Math.sin(ang), p.bHat + u * Math.sin(ang) + v * Math.cos(ang)]); }
    C.clip(() => { x.beginPath(); pts.forEach((q, i) => i ? x.lineTo(C.X(q[0]), C.Y(q[1])) : x.moveTo(C.X(q[0]), C.Y(q[1]))); x.closePath(); x.fillStyle = 'rgba(181,140,255,.28)'; x.fill(); x.strokeStyle = P; x.lineWidth = 1.5; x.stroke(); });
    C.dot(p.h, p.b, { r: 6, color: CC.stage, ring: CC.ink }); C.dot(p.hHat, p.bHat, { r: 4, color: P });
    C.tagPx('truth', C.X(p.h) + 10, C.Y(p.b), { color: CC.ink, halo: true, align: 'left' }); C.tagPx('my guess, ±2σ', C.X(p.hHat) - 10, C.Y(p.bHat) + 16, { color: P2, align: 'right', halo: true });
    C.aria(`Estimate wear ${fmt(p.hHat, 1)}%, bias ${fmt(p.bHat, 0)} °C; truth ${fmt(p.h, 1)}%, ${fmt(p.b, 0)} °C`);
  }
  function runB(animate) { st.RB = kalmanRun({ scen: 'bias', qh: 1e-4, speedSensor: st.bSens, wiggle: st.wig }); st.kb = animate && !S.rm ? 1 : st.RB.out.length; st.playB = !!animate && !S.rm; if (!st.playB) finishB(); paintHud(); [cBh, cBb, cEl].forEach(c => c.draw()); }
  function finishB() {
    st.bRuns[st.bSens ? 'on' : 'off'] = true; paintHud();
    if (st.tab === 2) F.fb(st.bSens ? '<b>With the speed sensor:</b> the ellipse shrinks to a dot and both estimates find their true values. Two different views, two unknowns: solvable.' : st.wig ? '<b>Still stuck.</b> Not about patience or cleverness: through this one sensor, wear and bias look identical at every instant. That is what unobservable means.' : '<b>One thermometer can\'t tell whether the turbine got worse or the thermometer did.</b> The ellipse is a long thin streak: sure of the sum, clueless about the split. I need a second, different view.');
    checkObs();
  }
  function checkObs() { if (st.predicted && st.bRuns.on && st.bRuns.off) markTried(s.id, 'obs'); }

  /* ---------- Fleet ---------- */
  const pC = panes[2];
  const cCtl = h('div', { cls: 'ctl col1' }); pC.appendChild(cCtl);
  const sThr = mkSlider('Remove the engine when its EGT margin falls below', 0, 20, .5, 5, v => fmt(v, 1) + ' °C', v => { st.thr = v; st.fleetTouched = true; runC(); });
  const sW = mkSlider('Compressor wash', 400, 2100, 100, 800, v => v > 2000 ? 'never' : 'every ' + fmt(v) + ' flights', v => { st.wash = v > 2000 ? 0 : v; st.fleetTouched = true; runC(); });
  cCtl.appendChild(sThr.el); cCtl.appendChild(sW.el);
  cF.addHandle({ name: 'Today: the flight I forecast from', get: () => [st.today, -7], set: fx => { st.today = clamp(Math.round(fx / 10) * 10, 200, 4800); }, axis: 'x', step: [100, 0], fmt: () => 'flight ' + fmt(st.today), onchange: () => runC() });
  function drawC(C, x) {
    const R = st.FR; if (!R) return;
    C.band(-10, 0, { fill: 'rgba(255,79,0,.10)' }); C.hline(0, null, { color: CC.acc }); C.tagPx('limit 0 °C', C.X(60), C.Y(0) + 12, { color: CC.accT, halo: true, align: 'left' });
    C.hline(st.thr, null, { color: CC.ink2 }); C.tagPx('remove below ' + fmt(st.thr, 1) + ' °C', C.X(60), C.Y(st.thr) - 10, { color: CC.ink, halo: true, align: 'left' });
    x.fillStyle = CC.ink3; C.clip(() => R.pts.forEach(p => x.fillRect(C.X(p.f) - 1, C.Y(p.m) - 1, 2, 2)));
    C.line(R.pts.map(p => [p.f, p.trueM]), { color: CC.ink2, dash: true, width: 1.2 });
    const until = R.removal != null ? R.removal : 5000;
    C.line(R.est.filter(e => e.f <= until).map(e => [e.f, e.m]), { color: P, width: 2.2 });
    C.region(R.fc.map(q => [q[0], q[1] + 2 * q[2]]), R.fc.map(q => [q[0], q[1] - 2 * q[2]]), { fill: 'rgba(181,140,255,.18)', hatch: false });
    C.line(R.fc.map(q => [q[0], q[1]]), { color: P2, dash: [4, 4], width: 1.5 });
    C.vline(R.today, 'today', { color: P });
    if (R.removal != null && Math.abs(R.removal - R.today) > 600) C.vline(R.removal, 'removed', { color: CC.ink, left: R.removal > 4200 });
    if (R.limit != null) C.dot(R.limit, 0, { r: 5, color: CC.acc });
  }
  function runC() {
    const R = st.FR = fleetRun({ wash: st.wash, thr: st.thr, today: st.today }), f = v => fmt(Math.round(v / 10) * 10);
    const fc = isFinite(R.left) && R.left > 0 ? ` Forecast from flight ${fmt(R.today)}: workshop in about ${f(R.left)} flights (between ${f(Math.max(0, R.lo))} and ${f(R.hi)}).` : '';
    if (st.tab === 3) F.fb((R.exceed ? '<b>Too late:</b> my estimate lags the noisy snapshots, and the margin hit zero first. Raise the threshold, or wash more often.' : R.early > 200 ? `<b>Safe, but ${fmt(R.early)} flights early.</b> Each flight early is engine life thrown away. Lower the threshold, or wash less often.` : R.removal == null ? 'Washing this often keeps the margin above the line for all 5,000 flights (each wash costs a day out of service). Lengthen the interval.' : '<b>Just in time.</b> That is prognostics: a forecast with honest error bars, and a threshold set with them in mind.') + fc);
    if (st.fleetTouched && R.pass && R.removal != null) markTried(s.id, 'fleet');
    paintHud(); cF.draw();
  }

  F.onReset = () => { if (st.tab < 2) { scen.set('bird'); st.scen = 'bird'; sQ.set(-6); st.qe = -6; paintQ(-6); sN.set(0); st.scale = 1; run(); } else if (st.tab === 2) { tSens.set(true); st.bSens = true; st.wig = false; bWig.setAttribute('aria-pressed', 'false'); runB(); } else { sThr.set(5); sW.set(800); Object.assign(st, { thr: 5, wash: 800, today: 2000 }); runC(); } };
  run(); runB(); runC(); show();
  return {
    tick(dt) {
      if (st.play) { st.k += dt * 150; if (st.k >= st.R.out.length) { st.k = st.R.out.length; st.play = false; bRun.textContent = 'Run'; finishA(); } [c1, c2a, c2b, c3].forEach(c => !c.cv.parentNode.hidden && c.draw()); }
      if (st.playB) { st.kb += dt * 150; if (st.kb >= st.RB.out.length) { st.kb = st.RB.out.length; st.playB = false; finishB(); } [cBh, cBb, cEl].forEach(c => c.draw()); }
    },
    world(w) {
      const o = st.tab === 2 ? uptoB() : upto(), p = o[o.length - 1];
      if (p) { w.est.hHat = p.hHat; w.est.h = p.h; w.est.bHat = p.bHat || 0; w.est.residual = clamp(Math.abs(p.hHat - p.h) / 2, 0, 1); }
      w.n2 = .62 + .002 * (p ? p.n : 0); w.n1 = n1SS(w.n2); w.egt = egtSS(w.n2) + (p ? -9 * p.h * .5 : 0); w.sel = 'eec';
    }
  };
};
