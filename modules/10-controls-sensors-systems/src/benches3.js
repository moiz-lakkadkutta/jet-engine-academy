/* ================= Bench 12: Sign the release ================= */
HELP.cert = ['Four rounds, left to right: Classify, Cover, Trace, Sign. Tap a round in the strip to jump to it.', 'Round 1: tap a function card, then tap the level it belongs in. On a computer you can also drag cards. Round 2: tick rows of the truth table to build a test set. Round 3: tap the things that break the trace.'];
const CERT_FN = [
  { t: 'Fuel metering control law', ok: 'A', fb: 'A wrong answer here, in both channels of both engines at once, could mean no controllable thrust.' },
  { t: 'Overspeed protection', ok: 'A', fb: 'A turbine disc that overspeeds can burst, and nothing contains a burst disc.' },
  { t: 'Thrust reverser in-flight inhibit', ok: 'A', fb: 'Deployment in flight has been fatal.' },
  { t: 'Ground start sequencing', ok: 'BC', fb: 'A bad start damages an engine at the gate: costly, rarely dangerous. The real level comes from the safety assessment.' },
  { t: 'Vibration display to the cockpit', ok: 'CD', fb: 'Misleading, but the crew have other cues.' },
  { t: 'Maintenance fault-log formatting', ok: 'DE', fb: 'Annoying for mechanics; no effect on the flight.' }
];
const CERT_BINS = [['A', 'Catastrophic'], ['B', 'Hazardous'], ['C', 'Major'], ['D', 'Minor'], ['E', 'No effect']];
const CERT_LV = { A: [71, 30, 'MC/DC: every condition shown to matter on its own'], B: [69, 18, 'Decision coverage: every decision both ways'], C: [62, 5, 'Statement coverage: every line run'], D: [26, 2, 'None required'], E: [0, 0, 'Nothing: the standard does not apply'] };
const TR_REQ = [['R1', 'Meter fuel to the commanded fan speed'], ['R2', 'Cut fuel on overspeed (not in ground test)'], ['R3', 'Limit EGT during start'], ['R4', 'Inhibit the reverser in flight'], ['R5', 'Log faults for maintenance']];
const TR_CODE = [['C1', 'fuel_law()'], ['C2', 'overspeed_check()'], ['C3', 'start_egt_limit()'], ['C4', 'reverser_inhibit()'], ['C5', 'debug_dump()'], ['C6', 'fault_log()']];
const TR_TEST = [['T1', 'Fuel law steps'], ['T2', 'Overspeed cuts fuel'], ['T3', 'Hot start limited'], ['T4', 'Fault log format'], ['T5', 'Overspeed in ground test'], ['T6', 'Status LED blinks']];
const TR_LINK = [['R1', 'C1'], ['R2', 'C2'], ['R3', 'C3'], ['R4', 'C4'], ['R5', 'C6'], ['C1', 'T1'], ['C2', 'T2'], ['C2', 'T5'], ['C3', 'T3'], ['C6', 'T4']];
const TR_ORPH = { R4: 'R4 has code (C4) but no test anywhere checks it. <b>Never checked.</b>', C5: '<b>Why does this exist?</b> Unexplained code is a hazard: remove it or write the requirement.', T6: '<b>Testing something nobody asked for.</b> A test with no requirement proves nothing anyone needs.' };
BENCHES.cert = (F, s) => {
  const st = { round: 0, place: {}, sel: null, done: { classify: false, cover: false, trace: false }, lv: 'A', rows: new Set(), bugRun: false, abcd: false, rowsX: new Set(), found: new Set(), dataFound: false, signed: false };
  const strip = h('div', { cls: 'prog4', role: 'tablist', 'aria-label': 'Rounds' }); F.body.appendChild(strip);
  const RN = ['Classify', 'Cover', 'Trace', 'Sign'];
  const sBtns = RN.map((n, i) => { const b = h('button', { type: 'button', role: 'tab', style: 'flex:1;min-height:44px;border:0;border-radius:8px;font:500 14px/16px var(--f-ui);cursor:pointer' }, (i + 1) + ' · ' + n); b.addEventListener('click', () => go(i)); strip.appendChild(b); return b; });
  const panes = RN.map(() => { const p = h('div'); F.body.appendChild(p); return p; });
  function paintStrip() { const keys = ['classify', 'cover', 'trace', 'signed']; sBtns.forEach((b, i) => { const ok = i < 3 ? st.done[keys[i]] : st.signed; b.setAttribute('aria-selected', String(i === st.round)); b.style.background = i === st.round ? '#f4f1ea2e' : '#f4f1ea12'; b.style.color = i === st.round ? 'var(--ink)' : ok ? 'var(--ink-2)' : 'var(--ink-3)'; b.textContent = (ok ? '✓ ' : (i + 1) + ' · ') + RN[i]; }); }
  function go(i) { st.round = i; panes.forEach((p, k) => p.hidden = k !== i); paintStrip(); if (i === 3) paintRelease(); if (i === 2) requestAnimationFrame(drawLinks); F.fb(['Tap a card, then tap the level it belongs in.', 'Tick rows to build a test set. Light all three meters with as few tests as you can.', 'Tap the three orphans: things with a missing link.', st.done.classify && st.done.cover && st.done.trace ? 'All the evidence is in. Sign it.' : 'The release needs all three rounds of evidence first.'][i]); }

  /* ---------- round 1 ---------- */
  const p1 = panes[0];
  p1.appendChild(h('p', { cls: 'cq', style: 'font:600 16px/22px var(--f-ui);margin:4px 0 8px' }, 'How bad if it fails?'));
  const pool = h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:6px;margin-bottom:10px', 'aria-label': 'Functions to place' }); p1.appendChild(pool);
  const binsEl = h('div', { cls: 'bins' }); p1.appendChild(binsEl);
  const cards = CERT_FN.map((f, i) => { const b = h('button', { type: 'button', cls: 'fcard', 'aria-pressed': 'false', draggable: 'true', 'data-i': i }, esc(f.t)); b.addEventListener('click', () => { st.sel = st.sel === i ? null : i; cards.forEach((c, k) => c.setAttribute('aria-pressed', String(k === st.sel))); if (st.sel != null) F.fb('Now tap a level for “' + esc(f.t) + '”.'); }); b.addEventListener('dragstart', e => { st.sel = i; e.dataTransfer.setData('text/plain', String(i)); }); return b; });
  const bins = CERT_BINS.map(([k, n]) => { const d = h('div', { cls: 'bin', 'data-k': k }); const hb = h('button', { type: 'button', style: 'display:block;width:100%;min-height:44px;background:none;border:0;color:var(--ink);text-align:left;cursor:pointer;padding:2px 4px;font:600 14px/18px var(--f-ui)' }, `<span style="font:600 18px/20px var(--f-mono);color:var(--accent-text)">${k}</span> ${n}`); hb.setAttribute('aria-label', 'Level ' + k + ', ' + n + ': put the selected card here'); hb.addEventListener('click', () => drop(k)); d.appendChild(hb); const inner = h('div'); d.appendChild(inner); d.addEventListener('dragover', e => { e.preventDefault(); d.classList.add('over'); }); d.addEventListener('dragleave', () => d.classList.remove('over')); d.addEventListener('drop', e => { e.preventDefault(); d.classList.remove('over'); const i = +e.dataTransfer.getData('text/plain'); if (isFinite(i)) { st.sel = i; drop(k); } }); binsEl.appendChild(d); return { k, d, inner }; });
  const note1 = h('p', { cls: 'hint', hidden: '' }, 'Real levels are assigned by the aircraft and engine safety assessments (SAE ARP4761), and in practice a whole FADEC application is usually developed to Level A because its functions can\'t be cleanly separated.'); p1.appendChild(note1);
  const dialW = h('div', { hidden: '', style: 'margin-top:12px' }); p1.appendChild(dialW);
  dialW.appendChild(h('p', { cls: 'hint', style: 'margin:0 0 6px' }, 'What each level costs (DO-178C Annex A):'));
  const dial = mkSeg(CERT_BINS.map(([k]) => [k, 'Level ' + k]), 'A', v => { st.lv = v; paintDial(); }, 'Assurance level'); dialW.appendChild(dial.el);
  const kvL = mkKV([['ob', 'Objectives'], ['ind', 'Needing independence'], ['cov', 'Structural coverage']]); dialW.appendChild(kvL.el);
  function paintDial() { const L = CERT_LV[st.lv]; kvL.set('ob', String(L[0])); kvL.set('ind', String(L[1])); kvL.set('cov', L[2]); }
  function drop(k) {
    if (st.sel == null) { F.fb('Tap a function card first.'); return; }
    const i = st.sel, f = CERT_FN[i]; st.place[i] = k; st.sel = null; layout1();
    const ok = f.ok.includes(k); F.fb((ok ? '<b>' + (f.ok.length > 1 ? 'Accepted.' : 'Yes.') + '</b> ' : '<b>Think again.</b> ') + esc(f.fb) + (ok ? '' : ' Expected: ' + f.ok.split('').join(' or ') + '.'));
    const all = CERT_FN.every((g, j) => st.place[j] && g.ok.includes(st.place[j]));
    if (all && !st.done.classify) { st.done.classify = true; markTried(s.id, 'classify'); note1.hidden = false; dialW.hidden = false; paintDial(); paintStrip(); setTimeout(() => F.fb('<b>All six placed.</b> Severity, not size or language, sets the level. Now see what each level costs, then go to round 2.'), 1600); }
    if (Object.keys(st.place).length === 6) { note1.hidden = false; }
  }
  function layout1() { cards.forEach((c, i) => { c.setAttribute('aria-pressed', 'false'); const k = st.place[i]; c.classList.toggle('right', !!k && CERT_FN[i].ok.includes(k)); c.classList.toggle('wrong', !!k && !CERT_FN[i].ok.includes(k)); (k ? bins.find(b => b.k === k).inner : pool).appendChild(c); }); pool.hidden = !pool.children.length; }
  layout1();

  /* ---------- round 2 ---------- */
  const p2 = panes[1];
  p2.appendChild(h('p', { cls: 'cq', style: 'font:600 16px/22px var(--f-ui);margin:4px 0 8px' }, 'Cover it.'));
  const codeEl = h('div', { cls: 'code' }); p2.appendChild(codeEl);
  const gate = h('div', { style: 'margin:8px 0', 'aria-hidden': 'true' }); p2.appendChild(gate);
  const tblW = h('div', { style: 'overflow-x:auto;margin-top:8px' }); p2.appendChild(tblW);
  const metersEl = h('div', { cls: 'meters', 'aria-live': 'polite' }); p2.appendChild(metersEl);
  const cnt = h('p', { cls: 'hint' }); p2.appendChild(cnt);
  const c2 = h('div', { cls: 'ctl' }); p2.appendChild(c2);
  const bBug = mkBtn('Run my tests on the planted bug', () => runBug()); c2.appendChild(bBug);
  const bClr = mkBtn('Clear ticks', () => { cur().clear(); paint2(); }); c2.appendChild(bClr);
  const tX = mkToggle('PhD extra: (A AND B) OR (C AND D)', false, v => { st.abcd = v; st.bugRun = false; build2(); }); c2.appendChild(tX.el);
  const bugOut = h('div', { cls: 'hint', 'aria-live': 'polite' }); p2.appendChild(bugOut);
  const cur = () => st.abcd ? st.rowsX : st.rows;
  const spec2 = () => st.abcd ? { n: 4, names: ['A', 'B', 'C', 'D'], out: 'out', f: mcdc.abcd, code: 'out = (A AND B) OR (C AND D)', min: 5 } : { n: 3, names: ['overspeed', 'test_mode', 'airborne'], out: 'cut_fuel', f: mcdc.cut, code: 'cut_fuel = overspeed AND (NOT test_mode OR airborne)', min: 4 };
  function build2() {
    const S2 = spec2(); codeEl.textContent = S2.code + (st.bugRun && !st.abcd ? '\n/* as shipped: */\ncut_fuel = overspeed AND (NOT test_mode AND airborne)' : '');
    gate.innerHTML = st.abcd ? '' : `<svg viewBox="0 0 420 92" style="width:100%;max-width:420px;height:auto" role="img"><g fill="none" stroke="var(--ink-2)" stroke-width="1.5"><path d="M10 20h150M10 50h40M10 76h110M80 50h-8"/><circle cx="56" cy="50" r="4"/><path d="M60 50h0"/><path d="M60 40v20l18-10z"/><path d="M120 34c20 0 34 10 40 26-6 16-20 26-40 26 8-10 8-42 0-52z"/><path d="M160 60h40"/><path d="M200 10h28a24 24 0 0 1 0 60h-28z"/><path d="M78 50h46M160 20h40"/><path d="M252 40h60"/></g><g font-family="JetBrains Mono, monospace" font-size="14" fill="var(--ink-2)"><text x="10" y="14">overspeed</text><text x="10" y="44">test_mode</text><text x="10" y="92">airborne</text><text x="88" y="44">NOT</text><text x="128" y="64">OR</text><text x="204" y="45">AND</text><text x="262" y="34" fill="var(--ink)">cut_fuel</text></g></svg>`;
    const rows = mcdc.rows(S2.n);
    tblW.innerHTML = `<table class="ttab"><thead><tr><th scope="col">Test?</th>${S2.names.map(n => `<th scope="col">${n}</th>`).join('')}<th scope="col">${S2.out}</th></tr></thead><tbody>${rows.map((r, i) => `<tr data-i="${i}"><td><label><input type="checkbox" data-i="${i}" aria-label="Use row ${i + 1} as a test: ${S2.names.map((n, j) => n + ' ' + (r[j] ? 'true' : 'false')).join(', ')}"></label></td>${r.map(v => `<td class="${v ? 'T' : 'F'}">${v ? 'T' : 'F'}</td>`).join('')}<td class="${S2.f(r) ? 'T' : 'F'}"><b>${S2.f(r) ? 'T' : 'F'}</b></td></tr>`).join('')}</tbody></table>`;
    $$('input', tblW).forEach(inp => { inp.checked = cur().has(+inp.dataset.i); inp.addEventListener('change', () => { const i = +inp.dataset.i; inp.checked ? cur().add(i) : cur().delete(i); st.bugRun = false; bugOut.innerHTML = ''; codeEl.textContent = spec2().code; paint2(); }); });
    metersEl.innerHTML = S2.names.map(n => `<span class="meter" data-n="${n}"><i></i>${n}</span>`).join('');
    bBug.hidden = st.abcd; bugOut.innerHTML = '';
    paint2();
  }
  function paint2() {
    const S2 = spec2(), rows = mcdc.rows(S2.n), set = [...cur()].sort((a, b) => a - b).map(i => rows[i]);
    const cov = mcdc.covered(set, S2.f, S2.n);
    $$('.meter', metersEl).forEach((m, j) => { m.classList.toggle('on', cov[j]); m.setAttribute('aria-label', S2.names[j] + (cov[j] ? ': shown to matter' : ': not shown yet')); });
    $$('tr[data-i]', tblW).forEach(tr => tr.classList.toggle('sel', cur().has(+tr.dataset.i)));
    const nOn = cov.filter(Boolean).length, nT = set.length;
    cnt.textContent = `${nT} test${nT === 1 ? '' : 's'} chosen · ${nOn} of ${S2.n} conditions shown to matter · fewest possible: ${S2.min}`;
    if (nT === 0) { F.fb('Tick rows to build a test set.'); return; }
    if (nOn === S2.n && nT === S2.min) {
      if (st.abcd) { F.fb('<b>Five rows. N + 1 again.</b> Each condition has its own pair of rows where only it changes and the answer flips.'); markTried(s.id, 'abcd'); }
      else F.fb('<b>Four tests instead of eight.</b> For a decision with 20 conditions: 21 instead of 1,048,576. Now: does your set catch the planted bug?');
    } else if (nOn === S2.n) F.fb(`All ${S2.n} lit with ${nT} tests. It can be done with ${S2.min}: which row is pulling no weight?`);
    else { const dark = S2.names.filter((n, j) => !cov[j]); F.fb(`You ran the line. You haven't shown that <code>${dark[dark.length - 1]}</code> ever changes the answer. If it were wired wrong, these tests would still pass.`); }
    world.tests = nT;
  }
  function runBug() {
    const rows = mcdc.rows(3), set = [...st.rows].sort((a, b) => a - b); if (!set.length) { F.fb('Tick some rows first: those are your tests.'); return; }
    st.bugRun = true; codeEl.textContent = spec2().code + '\n/* as shipped: */\ncut_fuel = overspeed AND (NOT test_mode AND airborne)';
    const fails = set.filter(i => mcdc.cut(rows[i]) !== mcdc.bug(rows[i]));
    const nm = r => '(' + r.map(v => v ? 'T' : 'F').join(',') + ')';
    bugOut.innerHTML = 'The code actually says <code>overspeed AND (NOT test_mode AND airborne)</code>. ' + set.map(i => `${nm(rows[i])}: ${mcdc.cut(rows[i]) === mcdc.bug(rows[i]) ? 'pass' : '<b style="color:var(--accent-text)">FAIL</b>'}`).join(' · ');
    const cov = mcdc.covered(set.map(i => rows[i]), mcdc.cut, 3);
    if (fails.length) { F.fb(`<b>Caught.</b> Test ${fails.map(i => nm(rows[i])).join(' and ')} fails on the buggy code.` + (cov.every(Boolean) ? ' An MC/DC set always catches this one: it must contain the row that proves test_mode matters.' : '')); if (cov.every(Boolean) && set.length === 4) { if (!st.done.cover) { st.done.cover = true; paintStrip(); } markTried(s.id, 'cover'); } else if (cov.every(Boolean)) { st.done.cover = true; paintStrip(); } }
    else F.fb('<b>Not caught.</b> Every one of your tests passes on the buggy code. A set that just runs the line (statement coverage) can miss it. Light all three meters and try again.');
  }
  build2();

  /* ---------- round 3 ---------- */
  const p3 = panes[2];
  p3.appendChild(h('p', { cls: 'cq', style: 'font:600 16px/22px var(--f-ui);margin:4px 0 8px' }, 'Trace it.'));
  const tr = h('div', { cls: 'trace3' }); p3.appendChild(tr);
  const svg = D_.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('aria-hidden', 'true'); tr.appendChild(svg);
  const colEls = [['Requirements', TR_REQ], ['Code', TR_CODE], ['Tests', TR_TEST]].map(([t, list]) => { const c = h('div'); c.appendChild(h('h4', null, t)); list.forEach(([id, lab]) => { const b = h('button', { type: 'button', cls: 'tnode', 'data-id': id }, `<b style="font-family:var(--f-mono)">${id}</b> ${esc(lab)}`); b.addEventListener('click', () => tap(id, b)); c.appendChild(b); }); tr.appendChild(c); return c; });
  const dataRow = h('div', { hidden: '', style: 'margin-top:8px' }); p3.appendChild(dataRow);
  const dataBtn = h('button', { type: 'button', cls: 'tnode', style: 'border-style:dashed;max-width:360px' }, '<b style="font-family:var(--f-mono)">torque_cal.dat</b> Torque calibration data (a separate file)'); dataRow.appendChild(dataBtn);
  dataBtn.addEventListener('click', () => { st.dataFound = true; dataBtn.classList.add('found'); F.fb('<b>Data counts too.</b> No review, no test, no trace links this file. In 2015 missing engine calibration data, not bad code, brought down an A400M at Seville. DO-178C calls it a parameter data item and treats it like code.'); if (!st.done.trace) { st.done.trace = true; markTried(s.id, 'trace'); paintStrip(); } world.codeLit = 1; });
  function tap(id, b) {
    if (TR_ORPH[id]) { if (!st.found.has(id)) { st.found.add(id); b.classList.add('found'); } F.fb(TR_ORPH[id] + ` (${st.found.size} of 3)`); world.codeLit = st.found.size / 4; drawLinks();
      if (st.found.size === 3 && dataRow.hidden) { dataRow.hidden = false; setTimeout(() => F.fb('All three orphans found. One more thing ships in the box. Is everything that ships traced?'), 1400); } return; }
    b.classList.remove('miss'); void b.offsetWidth; b.classList.add('miss');
    const L = TR_LINK.filter(l => l.includes(id)).map(l => l[0] === id ? l[1] : l[0]);
    F.fb(id === 'C4' ? 'C4 traces up to R4. Follow R4: does any test check it?' : `${id} is linked: ${id} ↔ ${L.join(', ')}. Look for something with a missing link.`);
  }
  function drawLinks() {
    if (!tr.isConnected || p3.hidden) return; const R = tr.getBoundingClientRect(); if (!R.width) return;
    const pos = id => { const b = $(`[data-id="${id}"]`, tr); const r = b.getBoundingClientRect(); return { l: r.left - R.left, r: r.right - R.left, y: r.top - R.top + r.height / 2 }; };
    svg.setAttribute('viewBox', `0 0 ${R.width} ${R.height}`);
    svg.innerHTML = TR_LINK.map(([a, b]) => { const A = pos(a), B = pos(b); const x1 = A.r, x2 = B.l, mx = (x1 + x2) / 2; return `<path d="M${x1} ${A.y}C${mx} ${A.y} ${mx} ${B.y} ${x2} ${B.y}" fill="none" stroke="var(--ink-3)" stroke-width="1.5"/>`; }).join('');
  }
  const ro = W_.ResizeObserver ? new ResizeObserver(() => drawLinks()) : null; if (ro) ro.observe(tr);

  /* ---------- sign ---------- */
  const p4 = panes[3];
  const rel = h('div', { cls: 'release' }); p4.appendChild(rel);
  rel.innerHTML = '<span class="stamp" aria-hidden="true">RELEASED</span><p style="font:600 14px/18px var(--f-ui);color:var(--ink-2);margin:0 0 4px;text-transform:uppercase;letter-spacing:.06em">Software release · FADEC application</p><p class="rl" style="font:500 18px/26px var(--f-mono);margin:0 0 10px"></p><ul class="rc" style="margin:0 0 12px;padding-left:20px;font:400 15px/24px var(--f-ui);color:var(--ink-2)"></ul>';
  const bSign = mkBtn('Sign the release', () => { if (!(st.done.classify && st.done.cover && st.done.trace)) return; st.signed = true; rel.classList.add('signed'); bSign.disabled = true; bSign.textContent = 'Signed'; paintStrip(); F.fb('<b>Signed.</b> Not a proof that there are no bugs: a promise, backed by evidence, that the process was followed and checked by someone who didn\'t write the code.'); }); rel.appendChild(bSign);
  function paintRelease() {
    const d = st.done, n = (d.classify ? 24 : 0) + (d.cover ? 24 : 0) + (d.trace ? 23 : 0);
    $('.rl', rel).textContent = `Level A · ${n} of 71 objectives · independence: ${n === 71 ? 'yes' : 'pending'}`;
    $('.rc', rel).innerHTML = [['Severity assessed for every function', d.classify], ['Structural coverage to MC/DC, planted bug caught', d.cover], ['Requirements, code, tests and data traced both ways', d.trace]].map(([t, ok]) => `<li style="color:${ok ? 'var(--ink)' : 'var(--ink-3)'}">${ok ? '✓' : '○'} ${t}</li>`).join('');
    bSign.disabled = !(d.classify && d.cover && d.trace) || st.signed;
    if (!st.signed) bSign.textContent = bSign.disabled ? 'Sign the release (evidence missing)' : 'Sign the release';
  }
  F.onReset = () => { Object.assign(st, { place: {}, sel: null, rows: new Set(), rowsX: new Set(), bugRun: false, found: new Set(), dataFound: false, signed: false, done: { classify: false, cover: false, trace: false } }); layout1(); note1.hidden = true; dialW.hidden = true; build2(); $$('.tnode', tr).forEach(b => b.classList.remove('found')); dataRow.hidden = true; dataBtn.classList.remove('found'); rel.classList.remove('signed'); bSign.disabled = false; world.tests = 0; world.codeLit = 0; go(0); };
  go(0);
  return {
    world(w) { w.tests = st.round === 1 ? cur().size : st.signed ? 8 : 0; w.codeLit = st.dataFound ? 1 : st.found.size / 4; w.n2 = .7; w.n1 = n1SS(.7); w.egt = egtSS(.7); w.sel = 'eec'; },
    destroy() { ro && ro.disconnect(); }
  };
};

/* ================= Bench 13: The twin ================= */
HELP.twin = ['Tab A: choose a scenario, set the two sliders, press Run. The dashed line is the truth, known only because this is a simulation. The solid line is my estimate, with its shaded ±2σ band.', 'Tab B asks whether one thermometer can tell wear from a lying sensor. Tab C runs 5,000 flights of slow wear and washes.'];
const SUPD = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const sci = q => { const e = Math.floor(Math.log10(q) + 1e-9), m = q / Math.pow(10, e); return (Math.abs(m - 1) < .05 ? '' : fmt(m, 1) + ' × ') + '10' + String(e).split('').map(c => SUPD[c]).join(''); };
BENCHES.twin = (F, s) => {
  const st = { tab: 0, scen: 'bird', qe: -6, scale: 1, R: null, k: 0, play: false, wearQ: new Set(), predicted: false, bSens: true, wig: false, RB: null, kb: 0, bRuns: {}, wash: 800, thr: 5, today: 2000, FR: null, fleetTouched: false };
  const tabs = mkTabs(['Estimate', 'Tired or lying?', 'Five thousand flights'], i => { st.tab = i; show(); }); F.body.appendChild(tabs);
  const panes = [0, 1, 2].map(() => { const p = h('div', { style: 'margin-top:12px' }); F.body.appendChild(p); return p; });
  function show() { panes.forEach((p, i) => p.hidden = i !== st.tab); requestAnimationFrame(() => CHARTS.forEach(c => c.cv.isConnected && c.draw())); F.fb(['Bird scenario first. The slider starts very cautious on purpose: press Run and watch how long I take to believe the change.', 'Predict first, then run it with and without the core speed sensor.', 'Slide the threshold and the wash interval. Drag the “today” marker to forecast from an earlier flight.'][st.tab]); }

  /* ---------- Tab A ---------- */
  const pA = panes[0];
  const scen = mkSeg([['bird', 'Bird at 20 s'], ['wear', 'Slow wear']], 'bird', v => { st.scen = v; run(); }, 'Scenario'); pA.appendChild(h('div', { cls: 'ctl' })).appendChild(scen.el);
  const sQ = mkSlider('How fast can the engine change?', -6, -2, .1, -6, v => sci(Math.pow(10, v)), v => { st.qe = v; }, { say: v => 'process noise ' + Math.pow(10, v).toExponential(1) });
  const sN = mkSlider('How noisy are my sensors?', -1, 1, .05, 0, v => '× ' + fmt(Math.pow(10, v), Math.pow(10, v) < 1 ? 2 : 1), v => { st.scale = Math.pow(10, v); });
  [sQ, sN].forEach(x => { x.inp.addEventListener('change', run); });
  const cA = h('div', { cls: 'ctl col1' }); cA.appendChild(sQ.el); cA.appendChild(h('div', { cls: 'ticks', 'aria-hidden': 'true' }, '<span>slowly (smooth, late)</span><span>quickly (fast, twitchy)</span>')); cA.appendChild(sN.el); pA.appendChild(cA);
  const cA2 = h('div', { cls: 'ctl' }); pA.appendChild(cA2);
  const bRun = mkBtn('Run', () => run(true), 'big'); cA2.appendChild(bRun);
  cA2.appendChild(mkBtn('Reset', () => { sQ.set(-4); st.qe = -4; sN.set(0); st.scale = 1; run(); }));
  const c1 = chartIn(pA, { h: 200, label: 'Turbine efficiency change: truth dashed, estimate solid with a ±2 sigma band', x: { min: 0, max: 120, title: 'time, s' }, y: { min: -3, max: .5, title: 'turbine efficiency change, %', fmt: v => fmt(v, 1) }, render: drawA1 });
  const c2a = chartIn(pA, { h: 130, label: 'Measured core speed deviation dots', x: { min: 0, max: 120 }, y: { min: -.6, max: .9, ticks: 3, title: 'core speed reading, %', fmt: v => fmt(v, 1) }, pad: { b: 26 }, render: (C, x) => drawMeas(C, x, 'nMeas', CC.ink2) });
  const c2b = chartIn(pA, { h: 130, label: 'Measured EGT deviation dots', x: { min: 0, max: 120 }, y: { min: -15, max: 65, ticks: 3, title: 'EGT reading, °C' }, pad: { b: 26 }, render: (C, x) => drawMeas(C, x, 'egtMeas', CC.temp) });
  const c3 = chartIn(pA, { h: 140, label: 'Surprise in each EGT reading, the innovation', x: { min: 0, max: 120, title: 'time, s' }, y: { min: -15, max: 22, ticks: 3, title: 'surprise in each EGT reading, °C' }, render: drawInnov });
  const kvA = mkKV([['c', 'Caught the change in'], ['j', 'Jitter'], ['egt', 'EGT margin lost'], ['thr', 'Estimated thrust'], ['sm', 'Estimated surge margin']]); pA.appendChild(kvA.el);
  const upto = () => st.R ? st.R.out.slice(0, Math.max(1, Math.floor(st.k))) : [];
  function drawA1(C) {
    if (!st.R) return; const o = upto();
    C.region(o.map(p => [p.t, p.hHat + 2 * p.sig]), o.map(p => [p.t, p.hHat - 2 * p.sig]), { fill: 'rgba(181,140,255,.22)', hatch: false });
    C.line(st.R.out.map(p => [p.t, p.h]), { color: CC.ink2, dash: true, width: 1.5 });
    C.line(o.map(p => [p.t, p.hHat]), { color: '#b58cff', width: 2.5 });
    C.tagPx('truth (known only in a simulation)', C.X(st.scen === 'bird' ? 24 : 4), C.Y(st.scen === 'bird' ? -2.35 : .3), { color: CC.ink2, bg: true });
    if (o.length > 5) C.endLabel(o.map(p => [p.t, p.hHat]), 'my estimate', '#cdb2ff');
  }
  function drawMeas(C, x, key, col) { const o = upto(); x.fillStyle = col; C.clip(() => { for (let i = 0; i < o.length; i += 2) { const p = o[i]; x.globalAlpha = .7; x.fillRect(C.X(p.t) - 1.5, C.Y(key === 'egtMeas' ? p.egtMeas : p.nMeas) - 1.5, 3, 3); } x.globalAlpha = 1; }); }
  function drawInnov(C, x) { const o = upto(); C.hline(0, null, { color: CC.line, dash: false }); x.fillStyle = CC.ink2; C.clip(() => { o.forEach((p, i) => { if (i % 2) return; x.fillRect(C.X(p.t) - 1.5, C.Y(clamp(p.innov, -15, 15)) - 1.5, 3, 3); }); }); C.tagPx('healthy filter: looks like noise', C.w - C.pad.r - 4, C.pad.t + 10, { align: 'right', color: CC.ink2, bg: true }); }
  function run(animate) {
    st.R = kalmanRun({ scen: st.scen, qh: Math.pow(10, st.qe), scale: st.scale });
    st.k = animate && !S.rm ? 1 : st.R.out.length; st.play = !!animate && !S.rm; bRun.textContent = st.play ? 'Running…' : 'Run';
    if (!st.play) finishA(); else { ['c', 'j', 'egt', 'thr', 'sm'].forEach(k => kvA.set(k, '…')); }
    [c1, c2a, c2b, c3].forEach(c => c.draw());
  }
  function finishA() {
    const R = st.R, last = R.out[R.out.length - 1], hh = Math.abs(last.hHat);
    const tail = R.out.filter(p => p.t >= 60), err = Math.sqrt(tail.reduce((a, p) => a + (p.hHat - p.h) ** 2, 0) / tail.length);
    const tw = R.out.filter(p => p.t >= 100), mres = tw.reduce((a, p) => a + p.hHat - p.h, 0) / tw.length, twitch = Math.sqrt(tw.reduce((a, p) => a + (p.hHat - p.h - mres) ** 2, 0) / tw.length);
    if (st.scen === 'bird') { kvA.set('c', R.caught == null ? 'not within the run' : fmt(R.caught, 1) + ' s', R.caught != null && R.caught < 4 ? 'ok' : ''); kvA.set('j', '±' + fmt(R.jitter, 3) + '%', R.jitter < .03 ? 'ok' : 'bad'); }
    else { kvA.set('c', 'error ' + fmt(err, 2) + '% (last minute)'); kvA.set('j', '±' + fmt(twitch, 3) + '% about the trend'); }
    kvA.set('egt', fmt(18.6 * hh, 0) + ' °C'); kvA.set('thr', 'unchanged (fan speed held)'); kvA.set('sm', '−' + fmt(.8 * hh, 1) + ' points');
    const q = Math.pow(10, st.qe);
    if (st.scen === 'bird') {
      if (R.caught != null && R.caught < 4 && R.jitter < .03) { F.fb(`<b>Caught in ${fmt(R.caught, 1)} s with jitter ±${fmt(R.jitter, 3)}%.</b> The sweet spot: quick enough to catch the bird, calm enough not to twitch. EGT margin lost: about ${fmt(18.6 * hh, 0)} °C, and the twin knows why.`); markTried(s.id, 'bird'); }
      else if (R.caught == null || R.caught >= 4) F.fb(`${R.caught == null ? 'I never caught up within the run' : 'Caught in ' + fmt(R.caught, 1) + ' s'}: too slow. I believe my model so firmly that the sensors take ages to convince me. Tell me the engine can change faster.`);
      else F.fb(`Caught in ${fmt(R.caught, 1)} s, but jitter ±${fmt(R.jitter, 3)}%: twitchy. I now chase every bit of sensor noise. Low setting = smooth and slow; high = quick and twitchy.`);
    } else {
      st.wearQ.add(Math.round(st.qe * 2) / 2);
      F.fb(`Slow wear at ${sci(q)}: error ${fmt(err, 2)}%, twitch ±${fmt(twitch, 3)}%. ` + (q < 3e-5 ? 'Too cautious: I lag behind even a slow change.' : q > 3e-4 ? 'No more accurate than a calmer setting, just twitchier. Fast settings buy nothing when nothing fast happens.' : 'About right: the calmest setting that still keeps up with the wear.') + (st.wearQ.size >= 3 ? ' The right filter depends on what you expect to happen.' : ' Try a few settings.'));
      if (st.wearQ.size >= 3) markTried(s.id, 'wear');
    }
    world.est.hHat = last.hHat; world.est.h = last.h;
  }

  /* ---------- Tab B ---------- */
  const pB = panes[1];
  pB.appendChild(mkPredict('with only the EGT thermometer (no core speed sensor), can I tell a tired turbine from a thermometer reading 15 °C high?', ['Yes, given enough time', 'No, never, through that one sensor', 'Only if the pilot wiggles the lever'], 1, 'No. Both raise the reading in exactly the same way at every instant. Run it and watch the uncertainty.', () => { st.predicted = true; checkObs(); }));
  const cB = h('div', { cls: 'ctl' }); pB.appendChild(cB);
  const tSens = mkToggle('Core speed sensor available', true, v => { st.bSens = v; runB(true); }, ['No', 'Yes']); cB.appendChild(tSens.el);
  const bWig = mkBtn('Wiggle the lever', () => { st.wig = !st.wig; bWig.setAttribute('aria-pressed', String(st.wig)); runB(true); }); bWig.setAttribute('aria-pressed', 'false'); cB.appendChild(bWig);
  cB.appendChild(mkBtn('Run', () => runB(true), 'big'));
  const flexB = h('div', { cls: 'flex' }); pB.appendChild(flexB);
  const colB = h('div', { cls: 'grow' }); flexB.appendChild(colB);
  const cBh = chartIn(colB, { h: 160, label: 'Turbine efficiency: truth dashed, estimate solid', x: { min: 0, max: 120 }, y: { min: -4, max: .5, title: 'turbine efficiency change, %', fmt: v => fmt(v, 0) }, pad: { b: 26 }, render: (C) => drawB(C, 'h', 'hHat', 1) });
  const cBb = chartIn(colB, { h: 160, label: 'EGT sensor bias: truth dashed, estimate solid', x: { min: 0, max: 120, title: 'time, s' }, y: { min: -5, max: 25, title: 'thermometer bias, °C' }, render: (C) => drawB(C, 'b', 'bHat', 2) });
  const elW = h('div', { style: 'width:260px;max-width:100%' }); flexB.appendChild(elW);
  const cEl = chartIn(elW, { h: 260, label: 'Uncertainty ellipse in the plane of turbine wear and sensor bias', x: { min: -4, max: 1, title: 'wear, %', fmt: v => fmt(v, 0) }, y: { min: -10, max: 30, title: 'bias, °C' }, pad: { l: 44 }, render: drawEl });
  const kvB = mkKV([['hb', 'Estimated wear'], ['bb', 'Estimated bias'], ['rk', 'Can I tell them apart?']]); pB.appendChild(kvB.el);
  const uptoB = () => st.RB ? st.RB.out.slice(0, Math.max(1, Math.floor(st.kb))) : [];
  function drawB(C, tk, ek, idx) { if (!st.RB) return; const o = uptoB(); const sd = p => 2 * Math.sqrt(Math.max(0, p.P[idx][idx]));
    C.region(o.map(p => [p.t, p[ek] + sd(p)]), o.map(p => [p.t, p[ek] - sd(p)]), { fill: 'rgba(181,140,255,.2)', hatch: false });
    C.line(st.RB.out.map(p => [p.t, p[tk]]), { color: CC.ink2, dash: true, width: 1.5 }); C.line(o.map(p => [p.t, p[ek]]), { color: '#b58cff', width: 2.5 });
    if (st.wig) C.vband(80, 90, { fill: 'rgba(244,241,234,.06)' }); }
  function drawEl(C, x) {
    if (!st.RB) return; const o = uptoB(), p = o[o.length - 1]; if (!p) return;
    C.line([[-4, -36 + 9 * 0], [1, 9]], { color: CC.line, dash: [3, 4], width: 1 });
    const a = p.P[1][1], b = p.P[1][2], c = p.P[2][2]; const tr = (a + c) / 2, dd = Math.sqrt(Math.max(0, (a - c) * (a - c) / 4 + b * b)); const l1 = tr + dd, l2 = Math.max(0, tr - dd); const ang = Math.atan2(l1 - a, b || 1e-12);
    const pts = []; for (let i = 0; i <= 64; i++) { const th = i / 64 * 2 * Math.PI, u = 2 * Math.sqrt(l1) * Math.cos(th), v = 2 * Math.sqrt(l2) * Math.sin(th); pts.push([p.hHat + u * Math.cos(ang) - v * Math.sin(ang), p.bHat + u * Math.sin(ang) + v * Math.cos(ang)]); }
    C.clip(() => { x.beginPath(); pts.forEach((q, i) => i ? x.lineTo(C.X(q[0]), C.Y(q[1])) : x.moveTo(C.X(q[0]), C.Y(q[1]))); x.closePath(); x.fillStyle = 'rgba(181,140,255,.28)'; x.fill(); x.strokeStyle = '#b58cff'; x.lineWidth = 1.5; x.stroke(); });
    C.dot(p.h, p.b, { r: 5, color: CC.stage, ring: CC.ink }); C.dot(p.hHat, p.bHat, { r: 4, color: '#b58cff' });
    C.tag('truth', p.h + .15, p.b + 2.5, { color: CC.ink2, bg: true }); C.tag('2σ', p.hHat - .1, p.bHat - 4, { color: '#cdb2ff', align: 'right', bg: true });
  }
  function runB(animate) { st.RB = kalmanRun({ scen: 'bias', qh: 1e-4, speedSensor: st.bSens, wiggle: st.wig }); st.kb = animate && !S.rm ? 1 : st.RB.out.length; st.playB = !!animate && !S.rm; if (!st.playB) finishB(); [cBh, cBb, cEl].forEach(c => c.draw()); }
  function finishB() {
    const R = st.RB; kvB.set('hb', fmt(R.hEnd, 1) + '% (truth −1.5%)'); kvB.set('bb', fmtS(R.bEnd, 0) + ' °C (truth +15 °C)'); kvB.set('rk', 'rank ' + R.rank + ' of 3', R.rank === 3 ? 'ok' : 'bad');
    st.bRuns[st.bSens ? 'on' : 'off'] = true;
    if (st.bSens) F.fb('<b>With the speed sensor:</b> the ellipse shrinks to a dot and both estimates find their true values. Two different views of the engine, two unknowns: solvable.');
    else F.fb(st.wig ? '<b>Still stuck.</b> This isn\'t about patience or cleverness: through this one sensor, wear and bias look identical at every instant. That\'s what unobservable means.' : '<b>One thermometer can\'t tell you whether the turbine got worse or the thermometer did.</b> Both raise the reading. The ellipse is a long thin streak: I\'m sure of the sum, clueless about the split, and I settle confidently on the wrong answer. I need a second, different view.');
    checkObs();
  }
  function checkObs() { if (st.predicted && st.bRuns.on && st.bRuns.off) markTried(s.id, 'obs'); }

  /* ---------- Tab C ---------- */
  const pC = panes[2];
  const cCtl = h('div', { cls: 'ctl col1' }); pC.appendChild(cCtl);
  const sThr = mkSlider('Remove the engine when its EGT margin falls below', 0, 20, .5, 5, v => fmt(v, 1) + ' °C', v => { st.thr = v; st.fleetTouched = true; runC(); });
  const sW = mkSlider('Compressor wash', 400, 2100, 100, 800, v => v > 2000 ? 'never' : 'every ' + fmt(v) + ' flights', v => { st.wash = v > 2000 ? 0 : v; st.fleetTouched = true; runC(); });
  cCtl.appendChild(sThr.el); cCtl.appendChild(sW.el);
  const cF = chartIn(pC, { h: 260, label: 'EGT margin over 5,000 flights: snapshots as dots, filtered estimate, threshold and forecast fan', x: { min: 0, max: 5000, title: 'flights' }, y: { min: -10, max: 30, title: 'EGT margin, °C' }, render: drawC });
  const kvC = mkKV([['fc', 'Forecast from today'], ['rm', 'Engine removed at'], ['ex', 'Limit (0 °C) crossed at'], ['vd', 'Verdict']]); pC.appendChild(kvC.el);
  cF.addHandle({ name: 'Today: the flight I forecast from', get: () => [st.today, -7], set: (fx) => { st.today = clamp(Math.round(fx / 10) * 10, 200, 4800); }, axis: 'x', step: [100, 0], fmt: () => 'flight ' + fmt(st.today), onchange: () => runC() });
  function drawC(C, x) {
    const R = st.FR; if (!R) return;
    C.band(-10, 0, { fill: 'rgba(255,79,0,.10)' }); C.hline(0, 'limit 0 °C', { color: CC.acc, below: true });
    C.hline(st.thr, 'remove below ' + fmt(st.thr, 1) + ' °C', { color: CC.ink2 });
    x.fillStyle = CC.ink3; C.clip(() => R.pts.forEach(p => x.fillRect(C.X(p.f) - 1, C.Y(p.m) - 1, 2, 2)));
    C.line(R.pts.map(p => [p.f, p.trueM]), { color: CC.ink2, dash: true, width: 1.2 });
    const until = R.removal != null ? R.removal : 5000;
    C.line(R.est.filter(e => e.f <= until).map(e => [e.f, e.m]), { color: '#b58cff', width: 2.2 });
    C.region(R.fc.map(q => [q[0], q[1] + 2 * q[2]]), R.fc.map(q => [q[0], q[1] - 2 * q[2]]), { fill: 'rgba(181,140,255,.18)', hatch: false });
    C.line(R.fc.map(q => [q[0], q[1]]), { color: '#cdb2ff', dash: [4, 4], width: 1.5 });
    C.vline(R.today, 'today', { color: '#b58cff' });
    if (R.removal != null) C.vline(R.removal, 'removed', { color: CC.ink, left: R.removal > 4200 });
    if (R.limit != null) C.dot(R.limit, 0, { r: 5, color: CC.acc });
  }
  function runC() {
    const R = st.FR = fleetRun({ wash: st.wash, thr: st.thr, today: st.today });
    const f = v => isFinite(v) ? fmt(Math.round(v / 10) * 10) : 'never';
    kvC.set('fc', !isFinite(R.left) ? 'no decline seen yet' : R.left <= 0 ? 'due now: already below your threshold' : `workshop in about ${f(R.left)} flights (between ${f(Math.max(0, R.lo))} and ${f(R.hi)})`);
    kvC.set('rm', R.removal != null ? 'flight ' + fmt(R.removal) : 'not within 5,000 flights');
    kvC.set('ex', R.limit != null ? 'flight ' + fmt(R.limit) : 'never within 5,000 flights');
    let v, cl = '';
    if (R.exceed) { v = 'Exceedance: the engine ran past its limit before I pulled it'; cl = 'bad'; }
    else if (R.early > 200) { v = `Safe, but ${fmt(R.early)} flights early`; cl = 'bad'; }
    else { v = R.removal == null ? 'Within limits all 5,000 flights' : `Pulled ${fmt(R.early)} flights before the limit`; cl = 'ok'; }
    kvC.set('vd', v, cl);
    F.fb(R.exceed ? 'Too late: my estimate lags the noisy snapshots, and the margin hit zero first. Raise the threshold, or wash more often.' : R.early > 200 ? 'Safe but wasteful: each flight early is engine life thrown away. Lower the threshold, or wash less often and pull it on schedule.' : R.removal == null ? 'Washing this often keeps the margin above the line for all 5,000 flights (each wash costs a day out of service). Lengthen the interval to find the workshop visit.' : '<b>Just in time.</b> That is prognostics: a forecast with honest error bars, and a threshold set with them in mind.');
    if (st.fleetTouched && R.pass && R.removal != null) markTried(s.id, 'fleet');
    cF.draw();
  }

  F.onReset = () => { if (st.tab === 0) { scen.set('bird'); st.scen = 'bird'; sQ.set(-6); st.qe = -6; sN.set(0); st.scale = 1; run(); } else if (st.tab === 1) { tSens.set(true); st.bSens = true; st.wig = false; bWig.setAttribute('aria-pressed', 'false'); runB(); } else { sThr.set(5); sW.set(800); Object.assign(st, { thr: 5, wash: 800, today: 2000 }); runC(); } };
  run(); runB(); runC(); show();
  return {
    tick(dt) {
      if (st.play) { st.k += dt * 150; if (st.k >= st.R.out.length) { st.k = st.R.out.length; st.play = false; bRun.textContent = 'Run'; finishA(); } [c1, c2a, c2b, c3].forEach(c => c.draw()); }
      if (st.playB) { st.kb += dt * 150; if (st.kb >= st.RB.out.length) { st.kb = st.RB.out.length; st.playB = false; finishB(); } [cBh, cBb, cEl].forEach(c => c.draw()); }
    },
    world(w) {
      const o = st.tab === 1 ? uptoB() : upto(), p = o[o.length - 1];
      if (p) { w.est.hHat = p.hHat; w.est.h = p.h; w.est.bHat = p.bHat || 0; w.est.residual = clamp(Math.abs(p.hHat - p.h) / 2, 0, 1); }
      w.n2 = .62 + .002 * (p ? p.n : 0); w.n1 = n1SS(w.n2); w.egt = egtSS(w.n2) + (p ? -9 * p.h * .5 : 0); w.sel = 'eec';
    }
  };
};
