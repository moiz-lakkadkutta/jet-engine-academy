/* ================================================================
   09 the Notebook: path, lesson (seven parts, quiz), Compare view
   ================================================================ */
const PARTS = [['hook', 'Hook'], ['intuition', 'Intuition'], ['engine', 'In the engine'], ['maths', 'The maths'], ['try', 'Try it'], ['deeper', 'Go deeper'], ['check', 'Check yourself']];
const NB = { open: {}, qi: {}, scroll: {}, cmpOpen: {} };
const ring = (n, tot) => { const c = 59.69; return `<svg class="ring" viewBox="0 0 24 24" role="img" aria-label="${n} of ${tot} lessons learned" style="width:24px;height:24px"><circle class="tr" cx="12" cy="12" r="9.5" fill="none" stroke="var(--s-line)" stroke-width="2.5"/><circle cx="12" cy="12" r="9.5" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${f3(c * (1 - n / tot))}" transform="rotate(-90 12 12)"/></svg>`; };
const depthHTML = () => `<div class="depth"><span class="dl">Depth</span><div class="seg" role="group" aria-label="Depth">${LV.slice(1).map((l, i) => `<button type="button" data-act="depth" data-v="${i + 1}" aria-pressed="${S.depth === i + 1}">${l}</button>`).join('')}</div></div>`;
const lpill = (lv, st) => `<span class="lpill${st ? ' st' : ''}">${LV[lv]}${st ? ' · stretch' : ''}</span>`;
const TREE_KEYS = { a1: 1, a2: 1, a4: 6, a5: 4, a6: 1, a9: 4, a3: 4, a11: 3, a7: 7, a8: 0, a10: 4, a13: 4, a12: 5 };
function updateProgressUI() {
  const n = learnedCount(); $('#cnt').textContent = n + '/13';
  const vl = $('#lessonsBtn .vl'); if (vl) vl.setAttribute('stroke-dashoffset', f3(59.69 * (1 - n / 13)));
  $('#lessonsBtn .ring').setAttribute('aria-label', `${n} of 13 lessons learned`);
}
function crumb(v) {
  const c = $('#crumb');
  if (!v || v.view === 'path') c.innerHTML = `<span class="cur">Lessons</span>`;
  else if (v.view === 'lesson') c.innerHTML = `<button type="button" data-act="path">Lessons</button><span class="sl">/</span><span class="cur">${esc(LT(v.id).title)}</span>`;
  else if (v.view === 'compare') c.innerHTML = `<button type="button" data-act="path">Lessons</button><span class="sl">/</span><span class="cur">Engine families</span>`;
  else if (v.view === 'studio') c.innerHTML = `<button type="button" data-act="path">Lessons</button><span class="sl">/</span><span class="cur">The Studio</span>`;
}
function pathView() {
  const ni = nextLessonIdx(), n = learnedCount();
  const nextCard = ni < 13 ? (() => { const id = PATH[ni], T = LT(id); return `<button class="big" type="button" data-act="go" data-v="${ni}"><span class="k">Next up · ${actOf(ni)}</span><h2>${esc(T.title)}</h2><p class="an">${esc(TREE_A[id] ? TREE_A[id][1] : T.hook)}</p><span class="actrow">${lpill(T.level)}<span class="btn-p" style="min-height:44px">Open ${ico('chev')}</span></span></button>`; })()
    : ni === 13 ? `<button class="big" type="button" data-act="studio"><span class="k">Next up · ACT III</span><h2>The Studio: choose an engine, defend it</h2><p class="an">Seven jobs, nine engines, one napkin model.</p><span class="actrow"><span class="btn-p" style="min-height:44px">Open ${ico('chev')}</span></span></button>`
      : `<a class="big" href="${esc(treeLink())}" target="_blank" rel="noopener"><span class="k">Module complete</span><h2>Back to the knowledge tree</h2><p class="an">Next on the map: how air and heat really behave.</p></a>`;
  const acts = ACTS.map(([name, a, b]) => `<div class="act"><h3>${name}</h3>${PATH.slice(a, Math.min(b, 13)).map((id, k) => lrow(id, a + k)).join('')}${b > 13 ? studioRow() : ''}</div>`).join('');
  const warn = storageOK ? '' : `<p class="note">Progress can't be saved in this browser, so it will reset when you close the page.</p>`;
  const corrupt = PROG.corrupt ? `<p class="note">Your saved progress could not be read, so this page will not change it.</p>` : '';
  const ex = [['balloon', 'The balloon rocket', 'Measure a balloon\'s thrust with a kitchen scale and check it against ṁ·V.', 'exercises/balloon-thrust.md'], ['cutaway', 'Label a cutaway', 'A printable worksheet: twelve parts, five clues, four mystery sections.', 'exercises/cutaway-labelling.html'], ['napkin', 'The napkin engine', 'A Python notebook: rebuild the dial\'s model and find the crossovers yourself.', 'exercises/napkin-engine.ipynb']];
  return `<div class="col view"><div class="actrow" style="justify-content:space-between;margin:0 0 6px"><a class="slnk" href="${esc(treeLink())}" target="_blank" rel="noopener">${ico('chevL')} Knowledge tree</a><span class="actrow" style="font:600 15px var(--f-ui)">${ring(n, 13)} ${n}/13</span></div>
  <h1 class="h1x">How jet engines work</h1><p class="sub">Architectures and history. One fire, nine engines, ninety years.</p>${depthHTML()}${warn}${corrupt}${nextCard}${acts}
  <p class="slabel">More</p>
  <button class="frow" type="button" data-act="open" data-v="compare"><span class="n">${ico('book')} Engine families explorer</span><span class="m">26 real engines on one chart.</span></button>
  ${ex.map(([k, n, m, p]) => `<button class="frow" type="button" data-act="exrow" data-v="${k}" aria-expanded="${!!NB.open['ex' + k]}"><span class="n">${ico('file')} ${esc(n)}</span><span class="m">${esc(m)}</span>${NB.open['ex' + k] ? `<span class="xp">In the repository: <code>modules/01-architectures-and-history/${p}</code></span>` : ''}</button>`).join('')}
  <a class="frow" href="${esc(treeLink())}" target="_blank" rel="noopener" style="text-decoration:none"><span class="n">${ico('tree')} See where this sits in the whole course</span></a></div>`;
}
function lrow(id, i) {
  const T = LT(id), tr = TBY[id], st = T.level > S.depth + 1, A = TREE_A[id] || ['', '', ''];
  return `<button class="lrow${st ? ' dim' : ''}" type="button" data-act="go" data-v="${i}"><span class="tk${isLearned(id) ? ' ok' : ''}">${isLearned(id) ? ico('tick') : ''}</span><span class="tx"><span class="n">${esc(T.title)}</span><span class="m">${esc(A[0])}</span><span class="meta">${lpill(T.level, st)}${A[2] ? `<span title="Has a hands-on activity">${ico('hand', 'ho')}</span>` : ''}</span></span>${silhouetteSVG(TREE_KEYS[id], 44, 24).replace('class="sil"', 'class="sil"')}</button>`;
}
function studioRow() { const p = studioPoints(); return `<button class="lrow" type="button" data-act="studio"><span class="tk${studioDone() ? ' ok' : ''}">${studioDone() ? ico('tick') : ''}</span><span class="tx"><span class="n">The Studio: choose an engine, defend it</span><span class="m">Seven missions. ${p} of 21 points. Best after Act II.</span><span class="meta"><span class="lpill">All levels</span></span></span>${silhouetteSVG(2, 44, 24)}</button>`; }

/* ---------- lesson view ---------- */
function partLevel(id, k) { const T = LT(id); if (k === 'maths') return T.mlv || 2; if (k === 'deeper') return 4; return T.level; }
function partHTML(id, k, title) {
  const T = LT(id), lv = partLevel(id, k), folded = lv > S.depth && !NB.open[id + k];
  const head = `<div class="ph"><h3>${title}</h3>${lpill(lv)}</div>`;
  if (folded) return `<section class="part" id="part-${k}" data-part="${k}">${head}<button class="fold" type="button" data-act="unfold" data-v="${id + k}">${ico('chev')} Show the ${LV[lv]} part: ${title}</button></section>`;
  let b = '';
  if (k === 'hook') b = `<div class="hookbig">${vigSVG(id, 1)}<p>${esc(T.hook)}</p></div>`;
  else if (k === 'intuition') b = T.intu.map(p => `<p>${p}</p>`).join('');
  else if (k === 'engine') b = T.engine + `<button class="btn-os engbtn" type="button" data-act="seeit" data-v="${id}">${ico('play')} Show me on the engine</button>`;
  else if (k === 'maths') b = T.maths;
  else if (k === 'try') { const done = TRY.has(id); b = `<div class="tryst${done ? ' ok' : ''}">${ico(done ? 'tick' : 'hand')}<p>${done ? '<b>Done.</b> ' : ''}${esc(tryLine(id))}</p></div><button class="btn-os" type="button" data-act="doit" data-v="${id}">${ico('play')} Do it on the engine</button>`; }
  else if (k === 'deeper') { const g = `<div class="dblk"><h4>Graduate ${lpill(4)}</h4>${T.grad}</div>`, p = `<div class="dblk"><h4>PhD ${lpill(5)}</h4>${T.phd}</div>`; b = (5 > S.depth && !NB.open[id + 'phd'] ? g + `<button class="fold" type="button" data-act="unfold" data-v="${id}phd">${ico('chev')} Show the PhD part</button>` : g + p); }
  else if (k === 'check') b = quizHTML(id);
  return `<section class="part" id="part-${k}" data-part="${k}">${head}${b.replace(/<p>(?!<)/, '<p>')}</section>`;
}
const tryLine = id => { const L = LES[id]; return L && L.parts ? strip(L.parts.map(p => p.task).join(' Then: ')) : ''; };
function lessonView(id) {
  const T = LT(id), i = PATH.indexOf(id);
  const sub = `<nav class="subnav" aria-label="Parts">${PARTS.map(([k, l]) => `<button type="button" data-act="part" data-v="${k}"${NB.part === k ? ' aria-current="true"' : ''}>${l}</button>`).join('')}</nav>`;
  const pre = (TBY[id] ? TBY[id].pre : []).map(chipFor).join('');
  const unl = UNLOCKS(id).map(chipFor).join('');
  return `${sub}<div class="col view"><p class="eyebrow" style="color:var(--s-ink-2)">${i + 1} of 14 · ${actOf(i)}</p><h1 class="h1x">${esc(T.title)}</h1>${depthHTML()}
    ${PARTS.map(([k, l]) => partHTML(id, k, l)).join('')}
    <p class="slabel">Builds on</p><div class="chips">${pre || '<span class="m" style="color:var(--s-ink-2)">Nothing: start here.</span>'}</div>
    <p class="slabel">Unlocks</p><div class="chips">${unl || '<span style="color:var(--s-ink-2)">The rest of the course.</span>'}</div>
    <p style="margin-top:20px"><a class="slnk" href="${esc(treeLink(id))}" target="_blank" rel="noopener">${ico('tree')} See where this sits in the whole course</a></p>
    <button class="btn-os seebtn" type="button" data-act="peek">${ico("play")} See the engine</button></div>`;
}
function chipFor(cid) {
  const t = TBY[cid]; if (!t) return '';
  if (t.m === 'A' && PATH.includes(cid)) return `<button class="chip" type="button" data-act="nblesson" data-v="${cid}">${isLearned(cid) ? ico('tick') : ''}${esc(LT(cid).title)}</button>`;
  return `<a class="chip" href="${esc(treeLink(cid))}" target="_blank" rel="noopener">${isLearned(cid) ? ico('tick') : ''}${esc(t.name)} <span style="color:var(--s-ink-2)">· ${esc(TMOD[t.m] || t.m)}</span></a>`;
}
function lessonFoot(id) {
  const i = PATH.indexOf(id), ready = TRY.has(id) && quizDone(id), lr = isLearned(id);
  return `<div class="ffoot"><button class="sib" type="button" data-act="nbprev" aria-label="Previous lesson" ${i === 0 ? 'aria-disabled="true"' : ''}>${ico('chevL')}</button><div class="mid"><button class="${ready && !lr ? 'btn-p' : 'btn-os'}" type="button" data-act="learn" data-v="${id}" aria-pressed="${lr}">${lr ? ico('tick') + ' Learned' : 'Mark as learned'}</button></div><button class="sib" type="button" data-act="nbnext" aria-label="Next lesson">${ico('chev')}</button></div>`;
}
/* quiz */
function quizHTML(id) {
  const T = LT(id), a = QUIZ[id] || [], qi = clamp(NB.qi[id] || 0, 0, T.quiz.length);
  if (qi >= T.quiz.length) {
    const right = T.quiz.filter((q, k) => a[k] != null && q.o[a[k]] && q.o[a[k]][1]).length, miss = T.quiz.findIndex((q, k) => !(a[k] != null && q.o[a[k]][1]));
    return `<div class="qz"><p class="qscore"><b>${right} of ${T.quiz.length}.</b> ${miss >= 0 ? `The one to revisit: ${esc(strip(T.quiz[miss].q))} <button class="lnk" type="button" data-act="qgo" data-v="${miss}" style="color:var(--s-accent-text)">Go back to it</button>` : 'All of them. Mark it as learned.'}</p></div>`;
  }
  /* round 2 (P1-6): a wrong pick shows only its own explanation and the learner tries again; the right pick gets a tick, the accent border and its explanation */
  const q = T.quiz[qi], key = id + '|' + qi;
  const tried = NB.qtry && NB.qtry[key] ? NB.qtry[key].slice() : (a[qi] != null ? [a[qi]] : []);
  const solved = tried.some(k => q.o[k] && q.o[k][1]);
  const last = tried[tried.length - 1];
  const opts = q.o.map((o, k) => {
    const picked = tried.includes(k), right = !!o[1];
    const cls = picked ? (right ? ' cr' : ' cw') : '';
    const slot = picked ? ico(right ? 'tick' : 'cross') : '';
    const verdict = picked ? `<span class="qv">${right ? 'Right' : 'Not quite' + (k === last && !solved ? ': try another' : '')}</span>` : '';
    const showE = picked && (right || k === last);
    return `<button class="qopt${cls}" type="button" data-act="answer" data-v="${id}|${qi}|${k}" ${solved || picked ? 'disabled' : ''} aria-pressed="${picked}"><span class="slt">${slot}</span><span class="qx"><span>${esc(o[0])}</span>${verdict}${showE ? `<span class="qe">${esc(o[2])}</span>` : ''}</span></button>`;
  }).join('');
  return `<div class="qz"><p class="qn">Question ${qi + 1} of ${T.quiz.length}${q.s ? ' · stretch' : ''}</p><p class="qs">${esc(strip(q.q))}</p>${opts}${solved ? `<button class="btn-os" type="button" data-act="qnext" data-v="${id}">${qi + 1 < T.quiz.length ? 'Next question' : 'See your score'} ${ico('chev')}</button>` : ''}</div>`;
}
function answerQ(id, qi, k) {
  const T = LT(id); const q = T.quiz[qi]; if (!q || !q.o[k]) return null;
  QUIZ[id] = QUIZ[id] || []; if (QUIZ[id][qi] == null) { QUIZ[id][qi] = k; store.set('jet-arch-quiz', JSON.stringify(QUIZ)); }
  NB.qtry = NB.qtry || {}; const key = id + '|' + qi; const t = NB.qtry[key] || (NB.qtry[key] = QUIZ[id][qi] != null && QUIZ[id][qi] !== k ? [QUIZ[id][qi]] : []); if (!t.includes(k)) t.push(k);
  return { right: !!q.o[k][1], explanation: q.o[k][2] };
}

/* ---------- Compare view (a10) ---------- */
const num = v => { const m = String(v).replace(/,/g, '').match(/-?[\d.]+/); return m ? +m[0] : null; };
const ENG = {};
ENGINE_ROWS.forEach(r => {
  const [id, name, maker, layout, flies, thr, byp, opr, dia, mass, fr, svc, grp] = r;
  const kw = /kW/.test(thr), parts = String(thr).split('/');
  const dry = num(parts[0]), wet = parts[1] ? num(parts[1]) : null;
  const F = kw ? null : (wet || dry), m = num(mass);
  const e = { id, name, maker, layout, flies, grp, approx: /≈/.test(thr + byp + opr + dia + mass), thrustTxt: kw ? fmtN(dry) : (wet ? `${fmtN(dry)} / ${fmtN(wet)}` : fmtN(dry)), thrustU: kw ? 'kW' : 'kN',
    thrust: kw ? null : F, shaftKW: kw ? dry : null, bpr: /n\/a|above/.test(byp) ? (/above (\d+)/.test(byp) ? null : null) : num(byp), opr: num(opr), dia: /not|n\/a/.test(dia) ? null : num(dia), diaKind: /P/.test(dia) ? 'propeller' : /E/.test(dia) ? 'engine' : 'fan',
    mass: m, year: num(svc) || num(fr), raw: r };
  e.tw = F && m ? F * 1000 / (m * 9.81) : null;
  ENG[id] = e;
});
const AX = { year: ['Year in service', e => e.year], bpr: ['Bypass ratio', e => e.bpr], opr: ['Pressure ratio', e => e.opr], dia: ['Diameter, m', e => e.dia], thrust: ['Thrust, kN', e => e.thrust], mass: ['Dry mass, kg', e => e.mass], tw: ['Thrust-to-weight', e => e.tw] };
const QCH = [['Are bigger fans newer?', 'year', 'bpr', 'Bypass ratio: 0 in 1958, 5 in 1970, 12.5 in 2016'], ['Does pressure ratio keep climbing?', 'year', 'opr', 'From 3 to 60 in 75 years'], ['Who is lightest for their thrust?', 'bpr', 'tw', 'Fighter engines push about 9 times their own weight; the most efficient airliner engines about 5'], ['How big is big?', 'dia', 'thrust', "Thrust grows with the square of the fan's diameter"]];
const CMP = { grp: 'Airliners', q: 0, x: 'year', y: 'bpr', sel: null, with: null, table: false, lineup: false };
const A10Q = [['Which engine here pushes hardest for its weight?', ['ej200'], 'A fighter engine, of course: about nine times its own weight. Now look where it sits on bypass ratio: nearly zero. Lightness and thirst go together.'], ['Which airliner engine squeezes hardest?', ['ge9x', 'ultrafan'], 'The GE9X at 60.'], ['Which engine in airline service today moves its air most gently?', ['gtf'], 'The geared turbofan. The gear is what lets a fan that big turn slowly enough.'], ["Whittle's W.1 made 3.8 kN. Find an engine that makes about a hundred times that.", ['xwb', 'ultrafan'], 'The Trent XWB: about 100 times the thrust, 74 years later, from an engine about 29 times heavier.']];
function compareView() {
  if (CMP.sel === null && !CMP.seen) { CMP.sel = 'ge9x'; } CMP.seen = 1;
  const list = Object.values(ENG).filter(e => CMP.grp === 'All' || e.grp === CMP.grp);
  const [xl, xf] = AX[CMP.x], [yl, yf] = AX[CMP.y];
  const pl = list.filter(e => xf(e) != null && yf(e) != null), np = list.filter(e => !(xf(e) != null && yf(e) != null));
  const ph = LAY.cls === 'phone';
  const title = CMP.q != null ? QCH[CMP.q][3] : `${yl} against ${xl.toLowerCase()}`;
  let chart;
  if (ph) {
    const rows = list.filter(e => yf(e) != null).sort((a, b) => yf(b) - yf(a)).slice(0, 12), mx = Math.max(...rows.map(yf), 1e-9);
    chart = `<div class="rbars" role="list">${rows.map(e => `<button class="rbar${CMP.sel === e.id ? ' sel' : ''}" type="button" role="listitem" data-act="csel" data-v="${e.id}"><span class="bn">${esc(e.name)}</span><span class="bt"><i style="width:${f3(yf(e) / mx * 100)}%"></i></span><span class="bv">${fmtV(CMP.y, yf(e), e)}</span></button>`).join('')}</div>`;
  } else {
    const W = 600, H = 340, L = 58, R = 16, T = 16, B = 42;
    const xs = pl.map(xf), ys = pl.map(yf);
    const nice = (a, b) => { if (a === b) { a -= 1; b += 1; } const st = Math.pow(10, Math.floor(Math.log10((b - a) / 4))); const k = [1, 2, 2.5, 5, 10].find(k => (b - a) / (k * st) <= 4.5) * st; return [Math.floor(a / k) * k, Math.ceil(b / k) * k, k]; };
    const [x0, x1, xk] = nice(Math.min(...xs, CMP.x === 'year' ? 1940 : 0), Math.max(...xs, CMP.x === 'year' ? 2030 : -1e9) + (CMP.x === 'year' ? 0 : (Math.max(...xs) - Math.min(...xs)) * .06)), [y0, y1, yk] = nice(Math.min(0, ...ys), Math.max(...ys));
    const X = v => L + (v - x0) / (x1 - x0) * (W - L - R), Y = v => H - B - (v - y0) / (y1 - y0) * (H - T - B);
    let g = '';
    for (let v = y0; v <= y1 + 1e-9; v += yk) g += `<line class="ax" x1="${L}" x2="${W - R}" y1="${f3(Y(v))}" y2="${f3(Y(v))}"/><text class="tk" x="${L - 8}" y="${f3(Y(v) + 5)}" text-anchor="end">${fmtN(v, yk < 1 ? 1 : 0)}</text>`;
    for (let v = x0; v <= x1 + 1e-9; v += xk) g += `<text class="tk" x="${f3(X(v))}" y="${H - B + 20}" text-anchor="middle">${CMP.x === 'year' ? v : fmtN(v, xk < 1 ? 1 : 0)}</text>`;
    g += `<text class="tk" x="${W - R}" y="${H - 4}" text-anchor="end">${esc(xl)}</text><text class="tk" x="${L}" y="${T - 4}">${esc(yl)}</text>`;
    const shape = e => { const x = X(xf(e)), y = Y(yf(e)), c = CMP.sel === e.id || CMP.with === e.id ? ' sel' : ''; const lay = e.layout; if (/prop|shaft/.test(lay)) return `<path class="mk${c}" d="M${f3(x)},${f3(y - 7)}L${f3(x + 7)},${f3(y)}L${f3(x)},${f3(y + 7)}L${f3(x - 7)},${f3(y)}Z"/>`; if (e.grp === 'Military') return `<path class="mk${c}" d="M${f3(x)},${f3(y - 7)}L${f3(x + 7)},${f3(y + 6)}L${f3(x - 7)},${f3(y + 6)}Z"/>`; if (/turbojet/.test(lay)) return `<rect class="mk${c}" x="${f3(x - 6)}" y="${f3(y - 6)}" width="12" height="12"/>`; return `<circle class="mk${c}" cx="${f3(x)}" cy="${f3(y)}" r="6"/>`; };
    g += pl.map(e => `<g data-act="csel" data-v="${e.id}" role="button" tabindex="0" aria-label="${esc(e.name)}: ${esc(xl)} ${fmtV(CMP.x, xf(e), e)}, ${esc(yl)} ${fmtV(CMP.y, yf(e), e)}">${shape(e)}<circle class="hitc" cx="${f3(X(xf(e)))}" cy="${f3(Y(yf(e)))}" r="27"/></g>`).join('');
    /* label every point (P1-8): greedy placement around each marker, never over another marker or label */
    const boxes = pl.map(e => ({ x0: X(xf(e)) - 8, y0: Y(yf(e)) - 8, x1: X(xf(e)) + 8, y1: Y(yf(e)) + 8 }));
    const hit = b => b.x0 < L - 4 || b.x1 > W - 2 || b.y0 < 0 || b.y1 > H - B + 2 || boxes.some(o => b.x0 < o.x1 && b.x1 > o.x0 && b.y0 < o.y1 && b.y1 > o.y0);
    const order = pl.slice().sort((a, b) => (b.id === CMP.sel) - (a.id === CMP.sel));
    const showAll = pl.length <= 12;
    order.forEach(e => {
      const sel = e.id === CMP.sel || e.id === CMP.with; if (!showAll && !sel) return;
      const x = X(xf(e)), y = Y(yf(e)), nm = e.name.length > 16 ? e.name.slice(0, 15) + '…' : e.name, tw = nm.length * 7.9 + 6, th = 18;
      const cand = [[x + 11, y - th / 2, 'start'], [x - 11 - tw, y - th / 2, 'end'], [x - tw / 2, y - 12 - th, 'mid'], [x - tw / 2, y + 12, 'mid'], [x + 9, y - th - 6, 'start'], [x - 9 - tw, y - th - 6, 'end'], [x + 9, y + 6, 'start'], [x - 9 - tw, y + 6, 'end']];
      let c = cand.find(([bx, by]) => !hit({ x0: bx, y0: by, x1: bx + tw, y1: by + th }));
      if (!c && !sel) return; if (!c) c = cand[0];
      const [bx, by] = c; boxes.push({ x0: bx, y0: by, x1: bx + tw, y1: by + th });
      const lx = bx + tw / 2, near = Math.hypot(lx - x, by + th / 2 - y) > 22;
      g += `${near ? `<line x1="${f3(x)}" y1="${f3(y)}" x2="${f3(clamp(x, bx, bx + tw))}" y2="${f3(clamp(y, by, by + th))}" stroke="var(--s-ink-3)" stroke-width="1"/>` : ''}<rect class="lbbg" x="${f3(bx)}" y="${f3(by)}" width="${f3(tw)}" height="${th}" rx="4"/><text class="lb${sel ? ' sel' : ''}" x="${f3(lx)}" y="${f3(by + 13.5)}" text-anchor="middle">${esc(nm)}</text>`;
    });
    chart = `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}">${g}</svg></div>`;
  }
  const npl = np.length ? `<p class="npl">Not plotted: ${np.map(e => `${esc(e.name)} (${xf(e) == null && CMP.x !== 'year' ? 'no ' + AX[CMP.x][0].toLowerCase() : 'not published'})`).join(', ')}</p>` : '';
  const a10 = A10QHTML();
  return `<div class="col view"><h1 class="h1x">Engine families</h1><p class="sub">Every engine here is somebody's best answer to a different question.</p>
  <div class="segc" role="group" aria-label="Group">${['Airliners', 'Military', 'Props and shafts', 'Pioneers', 'Tomorrow', 'All'].map(g => `<button type="button" data-act="cgrp" data-v="${g}" aria-pressed="${CMP.grp === g}">${g === 'Props and shafts' ? 'Props' : g}</button>`).join('')}</div>
  <div class="qchips">${QCH.map((q, i) => `<button class="qchip" type="button" data-act="cq" data-v="${i}" aria-pressed="${CMP.q === i}">${esc(q[0])}</button>`).join('')}</div>
  <div class="axsel"><label>x <select data-act="cx" aria-label="x axis">${Object.keys(AX).map(k => `<option value="${k}"${CMP.x === k ? ' selected' : ''}>${AX[k][0]}</option>`).join('')}</select></label><label>y <select data-act="cy" aria-label="y axis">${Object.keys(AX).map(k => `<option value="${k}"${CMP.y === k ? ' selected' : ''}>${AX[k][0]}</option>`).join('')}</select></label></div>
  <p class="ctitle">${esc(title)}</p>${chart}${npl}
  <button class="lnk" type="button" data-act="ctable" style="color:var(--s-accent-text)">${CMP.table ? 'Hide the table' : 'Show as a table'}</button>${CMP.table ? tableHTML(list) : ''}
  ${CMP.sel ? detailCard() : `<p class="note">Tap an engine to see its card.</p>`}
  ${a10}</div>`;
}
function fmtV(k, v, e) { if (v == null) return '–'; if (k === 'year') return String(v); if (k === 'tw') return fmtN(v, 1); if (k === 'dia') return fmtN(v, 2); if (k === 'bpr') return fmtN(v, v < 2 ? 2 : 1).replace(/\.0+$/, ''); return fmtN(v); }
function tableHTML(list) {
  const cols = [['Engine', e => e.name], ['Flies on', e => e.flies], ['Thrust', e => e.thrustTxt + ' ' + e.thrustU], ['Bypass', e => e.raw[6]], ['Pressure ratio', e => e.raw[7]], ['Diameter m', e => e.raw[8]], ['Dry mass kg', e => e.raw[9]], ['In service', e => e.raw[11]]];
  return `<div class="tblw"><table class="tbl stack"><thead><tr>${cols.map(c => `<th>${c[0]}</th>`).join('')}</tr></thead><tbody>${list.map(e => `<tr>${cols.map(c => `<td data-l="${c[0]}">${esc(String(c[1](e)).replace(/≈/g, 'about '))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function nearestS(e) { if (/turboshaft|aeroderiv/.test(e.layout)) return 0; if (/turboprop/.test(e.layout)) return 1; if (/open fan/.test(e.layout)) return 2; if (e.bpr == null) return 6; if (e.bpr <= 0) return 6; let best = 3, bd = 1e9; for (let s = 3; s <= 6.001; s += .01) { const d = Math.abs(betaAt(s) - e.bpr); if (d < bd) { bd = d; best = s; } } return Math.round(best * 100) / 100; }
function detailCard() {
  const e = ENG[CMP.sel], w = CMP.with ? ENG[CMP.with] : null; if (!e) return '';
  const ab = v => String(v).replace(/≈/g, 'about ');
  const stats = x => [['Thrust', x.thrustTxt + ' ' + x.thrustU], ['Bypass', ab(x.raw[6])], ['Pressure ratio', ab(x.raw[7])], ['Diameter', ab(x.raw[8]) + (x.dia ? ' m' : '')], ['Dry mass', ab(x.raw[9]) + (x.mass ? ' kg' : '')], ['Thrust-to-weight', x.tw ? 'about ' + fmtN(x.tw, 1) : 'n/a']];
  const s = nearestS(e);
  const body = w ? `<table class="cmpt"><tr><th></th><th>${esc(e.name)}</th><th>${esc(w.name)}</th></tr>${stats(e).map((r, i) => { const a = num(r[1]), b = num(stats(w)[i][1]); return `<tr><th>${r[0]}</th><td>${esc(r[1])}${a != null && b != null && a > b ? '<span class="more2">more</span>' : ''}</td><td>${esc(stats(w)[i][1])}${a != null && b != null && b > a ? '<span class="more2">more</span>' : ''}</td></tr>`; }).join('')}</table>`
    : `<div class="g23">${stats(e).map(([l, v]) => `<div><div class="v">${esc(v)}</div><div class="l">${l}</div></div>`).join('')}</div>`;
  return `<div class="dcard"><h3>${esc(e.name)}</h3><p class="mk2">${esc(e.maker)} · ${esc(e.layout)} · flies on ${esc(e.flies)}</p>${body}<p style="margin:0 0 12px;color:var(--s-ink-2)">Closest on the dial: ${KNAME[Math.round(s)]}${s >= 3 && s <= 6 ? ', bypass ' + fmtN(betaAt(s), 1) : ''}</p>
  <div class="actrow"><button class="btn-os" type="button" data-act="cshow" data-v="${e.id}">${ico('play')} Show me this engine</button><button class="btn-os" type="button" data-act="cwith" aria-pressed="${!!CMP.picking}">${CMP.with ? 'Clear comparison' : 'Compare with…'}</button></div></div>`;
}
function A10QHTML() {
  const d = (S.stage === 'lesson' && PATH[S.lesson] === 'a10') ? CH.d : (CMP.qd || (CMP.qd = {}));
  d.qa = d.qa || []; const qi = d.qa.length;
  if (qi >= 4) return `<div class="tryst ok">${ico('tick')}<p><b>Four of four.</b> What you optimise decides what the engine looks like.</p></div>`;
  const q = A10Q[qi];
  return `<div class="tryst">${ico('hand')}<p><b>Question ${qi + 1} of 4.</b> ${esc(q[0])} Tap an engine on the chart.${CMP.a10msg ? `<br><span style="color:var(--s-ink-2)">${esc(CMP.a10msg)}</span>` : ''}</p></div>`;
}
function a10Pick(id) {
  const d = (S.stage === 'lesson' && PATH[S.lesson] === 'a10') ? CH.d : (CMP.qd || (CMP.qd = {}));
  d.qa = d.qa || []; const qi = d.qa.length; if (qi >= 4) return;
  const q = A10Q[qi];
  if (q[1].includes(id)) { d.qa.push(id); CMP.a10msg = id === 'ultrafan' && qi === 1 ? '70, on a demonstrator. In certified engines it is the GE9X at 60.' : q[2]; if (d.qa.length >= 4 && !(S.stage === 'lesson' && PATH[S.lesson] === 'a10')) markTry('a10'); }
  else CMP.a10msg = `Not that one: ${ENG[id].name}. Try the chips: they set both axes.`;
}

/* ---------- sheet open, close, render ---------- */
/* chart markers are drawn in SVG units: size their targets so they stay 44 px at any chart width */
function fitHits() {
  const svg = $('#shb .chart svg'); if (!svg) return;
  const set = () => { const k = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width; if (k > 0) $$('.hitc', svg).forEach(c => c.setAttribute('r', f3(22.5 / k))); };
  set(); if (W_.ResizeObserver) { const ro = new ResizeObserver(() => { if (svg.isConnected) set(); else ro.disconnect(); }); ro.observe(svg); }
}
function renderSheet(keepScroll) {
  const v = S.notebook, shb = $('#shb'); if (!v) return;
  const sk = JSON.stringify(v);
  const top = shb.scrollTop;
  crumb(v);
  let html = '', foot = '';
  if (v.view === 'path') html = pathView();
  else if (v.view === 'lesson') { html = lessonView(v.id); foot = lessonFoot(v.id); }
  else if (v.view === 'compare') html = compareView();
  else if (v.view === 'studio') { html = studioSheet(); foot = studioFoot(); }
  shb.innerHTML = html; $('#ffootSlot').innerHTML = foot;
  fitHits();
  if (keepScroll) shb.scrollTop = top;
  $('#sheet').classList.toggle('wider', v.view === 'compare' && LAY.cls === 'wide');
  NB.key = sk;
}
function openNotebook(v, o) {
  o = o || {};
  const was = S.notebook;
  S.notebook = v; S.layer = 'notebook';
  const sh = $('#sheet'); sh.classList.add('open'); sh.classList.remove('peek');
  sh.classList.toggle('half', LAY.cls === 'pane' && (v.view === 'studio' || v.view === 'compare'));
  APP.sheetHalf = sh.classList.contains('half');
  $('#app').classList.add('nb-open');
  NB.part = v.part || null;
  renderSheet();
  if (v.part) setTimeout(() => { const el = $('#part-' + v.part); if (el) $('#shb').scrollTop = el.offsetTop - 60; }, 30);
  else if (!o.keep) $('#shb').scrollTop = 0;
  computeSafe(); flyTo(700);
  if (!was) { APP.sheetOpener = D_.activeElement; setTimeout(() => { const c = $('#shClose'); c && c.focus({ preventScroll: true }); }, 80); }
}
function closeNotebook() {
  if (!S.notebook) return;
  S.notebook = null; S.layer = 'stage';
  $('#sheet').classList.remove('open', 'peek', 'half', 'wider'); $('#app').classList.remove('nb-open'); APP.sheetHalf = false;
  computeSafe(); flyTo(700);
  const o = APP.sheetOpener; if (o && o.isConnected && o.focus) o.focus({ preventScroll: true });
}
