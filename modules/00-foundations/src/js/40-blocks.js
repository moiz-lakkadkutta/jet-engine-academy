/* ================================================================
   40 blocks: rendering every block type of §6.1
   ================================================================ */
const lvPill = (l, cls) => `<span class="lvp l${l}${cls ? ' ' + cls : ''}">${LV[l]}</span>`;
const blockLv = b => b[1] || 1;
const ACT = {};          /* predict reveal actions: key -> fn() (instruments and stage register here) */
const INST = {};         /* instrument builders: id -> fn(host, ctx) */
const MINI = {};         /* mini interactives */
const LIVE = {};
const TRYUI = {};      /* extra controls a Try-it task needs: 'id.k' -> fn(host) */         /* live instrument handles for the current beat (test hooks) */
function runAct(key) { if (!key) return; safe('act ' + key, () => { ACT[key] && ACT[key](); }); safe('stageact', () => STAGE.act(key)); }

function renderBlock(b, ctx) {
  const t = b[0], host = el('div', 'blk'); host.dataset.t = t; host.dataset.lv = blockLv(b);
  const lvTag = l => l >= 3 ? `<span class="lvtag">${lvPill(l)}</span>` : '';
  switch (t) {
    case 'say': {
      const o = b[3] || {};
      host.className = 'say' + (o.small ? ' small' : '');
      host.innerHTML = (o.ww ? '<p class="ww">Wait, what?</p>' : '') + (o.label ? `<span class="lt">${esc(o.label)}</span>` : '') + `<p>${lvTag(b[1])}${tx(b[2])}</p>`;
      break;
    }
    case 'fact': {
      host.className = 'facts';
      b[2].forEach(([v, u, lab]) => { host.appendChild(el('div', 'fact', `<b>${esc(v)}${u ? `<small>${esc(u)}</small>` : ''}</b><span>${tx(lab)}</span>`)); });
      if (b[3]) { const w = el('div'); w.appendChild(host); w.appendChild(el('p', 'small', esc(b[3]))); w.style.display = 'flex'; w.style.flexDirection = 'column'; w.style.gap = '8px'; return w; }
      break;
    }
    case 'eq': host.innerHTML = eqEl(b[2], true) + (b[3] ? `<p class="small" style="text-align:center">${tx(b[3])}</p>` : ''); break;
    case 'predict': return predictCard(b[2], ctx);
    case 'inst': { host.className = 'inst card'; host.dataset.inst = b[2]; safe('inst ' + b[2], () => INST[b[2]](host, ctx)); break; }
    case 'mini': { host.className = 'mini card'; safe('mini ' + b[2], () => MINI[b[2]](host, ctx)); break; }
    case 'steps': return stepsBlock(b[2], ctx, b[3] || {});
    case 'worked': return workedBlock(b[2], b[3]);
    case 'deeper': {
      host.className = 'card dp';
      const [, l, title, text, reads, ex] = b;
      host.innerHTML = `<h3>${lvPill(l)}<span>${esc(title)}</span></h3>${text ? `<p>${tx(text)}</p>` : ''}${ex.eq ? eqEl(ex.eq, true) : ''}${reads.length ? `<ul class="reads">${reads.map(r => `<li>${tx(r)}</li>`).join('')}</ul>` : ''}`;
      break;
    }
    case 'reads': host.className = 'card dp'; host.innerHTML = `<h4>${esc(b[2])}</h4><ul class="reads">${b[3].map(r => `<li>${tx(r)}</li>`).join('')}</ul>`; break;
    case 'code': { const cell = b[2] === 'f12' ? CODE_F12 : CODE_F8; codeBlock(host, cell, { params: FS.code && FS.code[b[2]], onRun: p => { if (b[2] === 'f12') LIVE.f12code = p; } }); break; }
    case 'homeguess': { homeGuess(host, ctx, true); break; }
    default: if (MINI[t]) { host.className = 'mini'; safe('blk ' + t, () => MINI[t](host, ctx)); }
  }
  return host;
}

/* ---------- predict (§6.2) ---------- */
function predictCard(o, ctx) {
  const id = ctx.id + '.' + o.id;
  const card = el('div', 'card pred'); card.dataset.pid = o.id;
  const prev = FS.predict[id];
  card.innerHTML = `<p class="ey">${ico('q')}<span>Predict</span></p><p class="pq">${tx(o.q)}</p>`;
  if (o.chart === 'plane') card.appendChild(planeSVG(false));
  const opts = el('div', 'opts'); opts.setAttribute('role', 'radiogroup'); opts.setAttribute('aria-label', 'Your guess');
  let pick = -1;
  o.o.forEach((t, i) => {
    const b = el('button', 'opt', `<span class="rb"></span><span>${tx(t)}</span>`); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', 'false'); b.dataset.i = i;
    b.addEventListener('click', () => { if (card.classList.contains('done')) return; pick = i; $$('.opt', opts).forEach(x => x.setAttribute('aria-checked', String(x === b))); lock.disabled = false; });
    b.addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); const n = $$('.opt', opts); const j = (i + d + n.length) % n.length; n[j].focus(); n[j].click(); } });
    opts.appendChild(b);
  });
  card.appendChild(opts);
  const row = el('div', 'prow'); card.appendChild(row);
  const lock = btn(row, 'Lock in my guess', null, () => reveal(pick)); lock.disabled = true;
  const just = btn(row, 'Just show me', null, () => reveal(-1), 'lnk');
  const rv = el('div', 'reveal'); rv.hidden = true; card.appendChild(rv);
  function reveal(choice, quiet) {
    card.classList.add('done'); lock.disabled = true; lock.hidden = true; just.hidden = true;
    $$('.opt', opts).forEach((x, i) => { x.disabled = true; if (i === o.a) { x.classList.add('right'); $('.rb', x).innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'; } else if (i === choice) x.classList.add('wrongpick'); if (i === choice) x.setAttribute('aria-checked', 'true'); });
    const verdict = choice < 0 ? '' : choice === o.a ? '<p class="small" style="margin-bottom:6px">You called it.</p>' : '<p class="small" style="margin-bottom:6px">Not what you guessed, and that is the point of guessing first.</p>';
    rv.innerHTML = verdict + (o.ww ? '<p class="ww">Wait, what?</p>' : '') + `<p class="r1${o.ww ? '' : ' n'}">${tx(o.r[0])}</p>` + o.r.slice(1).map(p => `<p>${tx(p)}</p>`).join('');
    if (o.chart) safe('pchart', () => { const ch = PCHART[o.chart]; if (ch) rv.appendChild(ch()); });
    rv.hidden = false;
    FS.predict[id] = choice; saveFS();
    if (!quiet) { say(o.r[0]); runAct(o.act); }
  }
  if (prev !== undefined) reveal(prev, true);
  card._reveal = reveal;
  return card;
}
/* little charts that belong to predict reveals */
const PCHART = {
  tea: () => { const w = el('div', ''); const pl = new Plot(w, { h: 170, xr: [0, 10], yr: [50, 95], xt: 'minutes', yt: 'tea (°C)', pad: [22, 16, 40, 44] });
    pl.draw((p, g, c) => { const mix = T => (T * 200 + 5 * 25) / 225; p.fn(t => 20 + (mix(90) - 20) * Math.exp(-t / 20), 0, 10, c.cold, 2); p.fn(t => 20 + 70 * Math.exp(-t / 20), 0, 10, c.warm, 2); p.path([[10, 20 + 70 * Math.exp(-.5)], [10, mix(20 + 70 * Math.exp(-.5))]], c.warm, 2, [4, 4]);
      p.label('milk now: 56.7 °C', p.x(10) - 4, p.y(58.5), c.cold, 'right'); p.label('milk later: 56.1 °C', p.x(10) - 4, p.y(54.2), c.warm, 'right'); p.setAlt('Milk now ends at 56.7 °C; milk later at 56.1 °C.'); }); return w; },
  plane: () => planeSVG(true),
  grid: () => { const w = el('div', ''); let s = '<svg viewBox="0 0 400 120" role="img" aria-label="1,000 engines: 1 real fault and about 10 false alarms light up">'; const lit = new Set([137, 512, 77, 840, 301, 655, 920, 433, 18, 769, 590]); for (let i = 0; i < 1000; i++) { const x = 4 + (i % 50) * 7.9, y = 4 + Math.floor(i / 50) * 5.6; s += `<rect x="${x}" y="${y}" width="5.5" height="3.6" rx="1" fill="${i === 137 ? '#ff4f00' : lit.has(i) ? '#ff9a3c' : '#f4f1ea33'}"/>`; } s += '</svg>'; w.innerHTML = s + '<p class="small" style="margin-top:6px">Orange: the one real fault. Amber: about ten healthy engines that alarmed anyway.</p>'; return w; },
  chalk: () => { const w = el('div', ''); w.innerHTML = '<svg viewBox="0 0 300 80" role="img" aria-label="A stick of chalk broken along a 45 degree spiral"><rect x="20" y="25" width="260" height="30" rx="6" fill="none" stroke="#f4f1ea80" stroke-width="1.5"/><path d="M130 25 L160 55 M150 25 L180 55" stroke="#ff4f00" stroke-width="2"/><text x="150" y="16" text-anchor="middle" fill="#f4f1eab8" font-size="14">break at 45°</text><path d="M20 70 q8 -6 16 0 M280 10 q-8 6 -16 0" stroke="#f4f1ea80" fill="none" stroke-width="1.5"/></svg>'; return w; }
};
function planeSVG(after) {
  const w = el('div', ''); const holes = [[60, 48], [72, 55], [90, 47], [110, 52], [130, 46], [210, 48], [228, 55], [246, 47], [150, 38], [150, 60], [158, 48], [142, 50], [270, 50], [40, 50]];
  let s = `<svg viewBox="0 0 300 110" role="img" aria-label="Aircraft outline with bullet holes in wings and fuselage${after ? '; ghost aircraft with holes in the engines did not come back' : ''}"><path d="M150 8 L156 30 L290 50 L290 58 L156 62 L154 92 L170 100 L130 100 L146 92 L144 62 L10 58 L10 50 L144 30 Z" fill="none" stroke="#f4f1eab8" stroke-width="1.5"/><ellipse cx="95" cy="62" rx="7" ry="5" fill="none" stroke="#f4f1eab8"/><ellipse cx="205" cy="62" rx="7" ry="5" fill="none" stroke="#f4f1eab8"/>`;
  holes.forEach(([x, y]) => { s += `<circle cx="${x}" cy="${y}" r="2.6" fill="#f4f1ea"/>`; });
  if (after) s += `<g opacity=".9"><circle cx="95" cy="62" r="3.2" fill="#ff4f00"/><circle cx="205" cy="62" r="3.2" fill="#ff4f00"/><text x="150" y="108" text-anchor="middle" font-size="14" fill="#ff7a3d">holes here: the ones that did not come back</text></g>`;
  w.innerHTML = s + '</svg>'; w.style.margin = '0 0 12px'; return w;
}

/* ---------- derivation stepper (§6.4) ---------- */
function stepsBlock(steps, ctx, opts) {
  const card = el('div', 'card steps');
  const vis = steps.map((s, i) => ({ s, i })).filter(x => x.s[0] <= S.depth || ctx.unfold);
  const hidden = steps.length - vis.length;
  let cur = clamp((FS.stepAt && FS.stepAt[ctx.id]) || 0, 0, Math.max(0, vis.length - 1)), all = false;
  const body = el('div', ''), nav = el('div', 'btnrow'); nav.style.marginTop = '14px';
  card.appendChild(body); card.appendChild(nav);
  const stepHTML = ({ s, i }) => { const [l, title, before, e, after, ex] = s; return `<div class="stp" data-step="${i + 1}"><div class="sh"><h3>${l >= 3 ? lvPill(l) + ' ' : ''}${i + 1}. ${esc(title)}</h3></div>${before ? `<p>${tx(before)}</p>` : ''}${e ? eqEl(e, true) : ''}${after ? `<p>${tx(after)}</p>` : ''}${ex && ex.ww ? `<div class="reveal" style="margin-top:10px"><p class="ww">Wait, what?</p><p>${tx(ex.ww)}</p></div>` : ''}</div>`; };
  const draw = () => {
    body.innerHTML = all ? vis.map(stepHTML).join('') : (vis[cur] ? stepHTML(vis[cur]) : '');
    nav.innerHTML = '';
    if (!all && vis.length > 1) {
      const dots = el('div', 'sdots'); vis.forEach((v, j) => { const d = el('button', (j < cur ? 'on' : '') + (j === cur ? ' cur' : ''), '<i></i>'); d.type = 'button'; d.setAttribute('aria-label', 'Step ' + (v.i + 1)); d.addEventListener('click', () => { cur = j; save(); draw(); }); dots.appendChild(d); }); nav.appendChild(dots);
      const sp = el('span'); sp.style.flex = '1'; nav.appendChild(sp);
      const back = btn(nav, 'Back', 'chevL', () => { cur = Math.max(0, cur - 1); save(); draw(); }, 'btn-o'); back.disabled = cur === 0;
      if (cur < vis.length - 1) btn(nav, 'Next step', 'chev', () => { cur++; save(); draw(); }, 'btn-o');
    }
    const row2 = el('div', 'btnrow'); row2.style.width = '100%'; row2.style.columnGap = '24px';
    if (vis.length > 1) btn(row2, all ? 'One step at a time' : 'Show all steps', null, () => { all = !all; draw(); }, 'lnk');
    if (hidden > 0) { const lvls = [...new Set(steps.filter(s => s[0] > S.depth).map(s => LV[s[0]]))].join(' and '); btn(row2, `${hidden === 1 ? 'One more step goes' : (hidden === 2 ? 'Two' : hidden) + ' more steps go'} to ${lvls}. Show them`, null, () => { ctx.unfold = true; const n = stepsBlock(steps, ctx, opts); card.replaceWith(n); }, 'lnk'); }
    nav.appendChild(row2);
    safe('steplight', () => STAGE.stepLight(ctx.id, all ? -1 : (vis[cur] ? vis[cur].i : -1)));
  };
  const save = () => { FS.stepAt = FS.stepAt || {}; FS.stepAt[ctx.id] = cur; saveFS(); };
  card._goStep = n => { const j = vis.findIndex(v => v.i === n - 1); if (j >= 0) { cur = j; all = false; draw(); } };
  draw();
  return card;
}
function workedBlock(title, lines) {
  const w = el('div', 'wk');
  w.innerHTML = `<h3>Worked example: ${esc(title)}</h3><ol>${lines.map(([e, n], i) => `<li class="${i === lines.length - 1 ? 'fin' : ''}"><div class="lt">${eqEl(e, false)}${i === lines.length - 1 ? ' <span class="tickc" style="display:inline-grid;width:22px;height:22px;vertical-align:middle">' + ico('tick') + '</span>' : ''}</div>${n ? `<span class="nt">${tx(n)}</span>` : ''}</li>`).join('')}</ol>`;
  return w;
}

/* ---------- Try it (§6.6) ---------- */
function tolOK(t, v) {
  if (t.ok) return t.ok(v);
  if (t.lo != null) return v >= t.lo - 1e-9 && v <= t.hi + 1e-9;
  if (t.abs != null) return Math.abs(v - t.ans) <= t.abs + 1e-9;
  return Math.abs(v - t.ans) <= (t.rel || .02) * Math.abs(t.ans);
}
function checkTry(id, k, value) {
  const t = L[id].tries[k]; if (!t) return { right: false, message: 'No such task.' };
  if (t.kind === 'choice') return value === t.ans ? { right: true, message: 'Right. ' + t.right.replace(/^Right\.\s*/, '') } : { right: false, message: 'Not quite. ' + t.hints[0] };
  if (t.kind === 'cell' && t.ans != null) return value === t.ans ? { right: true, message: t.right } : { right: false, message: 'Not quite. ' + (NB[3].fb[value] || t.hints[0]) };
  if (t.kind === 'basin') return value && value.fail && value.surprise ? { right: true, message: t.right } : { right: false, message: 'Not quite. ' + (value && value.fail ? t.hints[1] : t.hints[0]) };
  if (t.kind === 'alpha') { const a = value; if (a == null) return { right: false, message: 'Not quite. Press Run first.' }; const s = descend1(a, 2, 6); const ok = s.length >= 7 && Math.abs(s[6] - CAP_D1) <= .01; if (ok) return { right: true, message: t.right }; const div = s.some(d => !isFinite(d) || d > 10 || d < .1) || Math.abs(s[s.length - 1] - CAP_D1) > Math.abs(s[s.length - 2] - CAP_D1); return { right: false, message: 'Not quite. ' + (div && a > 1 ? 'Too bold: each step overshoots by more than the last.' : t.hints[a < .5 ? 0 : 1]) }; }
  if (t.kind === 'multi') { const ok = t.fields.every((f, j) => value && Math.abs(value[j] - f[1]) <= f[2] * Math.abs(f[1])); return ok ? { right: true, message: t.right } : { right: false, message: 'Not quite. ' + t.hints[0] }; }
  if (t.kind === 'stage' && t.ans == null && t.read && id === 'f13') { /* f13 wall best: value is {x,y} */ if (value && Math.abs(value.x - .7) < .01 && Math.abs(20 + 50 * value.y - 44.5) <= .5) return { right: true, message: t.right }; return { right: false, message: 'Not quite. ' + t.hints[value ? 1 : 0] }; }
  if (t.kind === 'cell' && t.lo != null) return tolOK(t, value) ? { right: true, message: t.right } : { right: false, message: 'Not quite. ' + t.hints[0] };
  const v = typeof value === 'string' ? parseNum(value) : value;
  if (!isFinite(v)) return { right: false, message: 'Type a number, like 1,470 or 1.47e3.' };
  if (tolOK(t, v)) return { right: true, message: t.right };
  for (const [sv, st, msg] of (t.slips || [])) if (Math.abs(v - sv) <= st * Math.abs(sv) + 1e-9) return { right: false, message: 'Not quite. ' + msg, slip: true };
  return { right: false, message: 'Not quite. ' + t.hints[0] };
}
const CAP_D1 = Math.cbrt(40.54 / 1.5);
function tryCard(t, k, ctx) {
  const card = el('div', 'card try'); card.dataset.k = k;
  const key = ctx.id + '.' + k, solved = !!(FS.tryit[key]);
  card.innerHTML = `<p class="ey" style="display:flex;gap:8px;align-items:center;font:600 14px/16px var(--f-ui);letter-spacing:.08em;text-transform:uppercase;margin:0 0 8px">${t.lv >= 3 ? lvPill(t.lv) : ''}<span>Task ${k + 1}</span></p><p class="tq">${tx(t.q)}</p>`;
  const tu = TRYUI[ctx.id + '.' + k]; if (tu) { const hostU = el('div', 'tryui'); card.appendChild(hostU); safe('tryui ' + k, () => tu(hostU)); }
  const row = el('div', 'nf'); card.appendChild(row);
  let get = null; let misses = 0;
  if (t.kind === 'choice') { let pick = -1; const opts = el('div', 'opts'); opts.setAttribute('role', 'radiogroup'); t.o.forEach((o, i) => { const b = el('button', 'opt', `<span class="rb"></span><span>${esc(o)}</span>`); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', 'false'); b.addEventListener('click', () => { pick = i; $$('.opt', opts).forEach(x => x.setAttribute('aria-checked', String(x === b))); }); opts.appendChild(b); }); row.appendChild(opts); opts.style.width = '100%'; get = () => pick; }
  else if (t.kind === 'multi') { const ins = t.fields.map(f => { const w = el('label', 'nfi', `<input inputmode="decimal" autocomplete="off" aria-label="Answer in ${esc(f[0])}"><span>${esc(f[0])}</span>`); row.appendChild(w); return $('input', w); }); get = () => ins.map(i => parseNum(i.value)); }
  else if (t.kind === 'stage' || t.kind === 'cell' || t.kind === 'basin' || t.kind === 'alpha') { get = () => t.read ? t.read() : (k === 2 && ctx.id === 'f10' ? SIM.f10.get().tmax : null); if (ctx.id === 'f10' && k === 2) { const w = el('label', 'nfi', `<input inputmode="decimal" autocomplete="off" aria-label="Thickness in mm"><span>mm</span>`); row.appendChild(w); const inp = $('input', w); get = () => parseNum(inp.value); } }
  else { const w = el('label', 'nfi', `<input inputmode="decimal" autocomplete="off" aria-label="Your answer${t.unit ? ' in ' + esc(t.unit) : ''}">${t.unit ? `<span>${esc(t.unit)}</span>` : ''}`); row.appendChild(w); const inp = $('input', w); inp.addEventListener('keydown', e => { if (e.key === 'Enter') check(); }); get = () => inp.value; }
  const cb = btn(row, 'Check', null, () => check());
  const fb = el('div', 'fb'); fb.hidden = true; card.appendChild(fb);
  let how = null;
  if (t.how) { how = el('details', 'how'); how.innerHTML = `<summary>Show me how</summary><div class="hb">${t.how.map(([e, n]) => `<div class="eqd" style="text-align:left;padding:6px 0">${eqEl(e, false)}</div>${n ? `<p class="small">${tx(n)}</p>` : ''}`).join('')}</div>`; card.appendChild(how); }
  function check() {
    const r = checkTry(ctx.id, k, get());
    safe('tryans', () => STAGE.tryAns && STAGE.tryAns(ctx.id, k, get(), r.right));
    fb.hidden = false; fb.className = 'fb' + (r.right ? '' : ' no');
    if (r.right) { fb.className = 'fb ok'; fb.innerHTML = `<span class="tickc">${ico('tick')}</span><div>${t.rightWW ? '<p class="ww">Wait, what?</p>' : ''}<p>${tx(r.message)}</p></div>`; FS.tryit[key] = 1; saveFS(); updateChips(); }
    else { misses++; let m = r.message; if (!r.slip && misses === 2 && t.hints[1]) m = 'Not quite. ' + t.hints[1]; if (!r.slip && misses >= 3 && how) { how.open = true; m = 'Not quite. Here is how, step by step.'; } fb.innerHTML = `<span class="xc" aria-hidden="true">${ico('close')}</span><p>${tx(m)}</p>`; fb.className = 'fb no'; }
    say(fb.textContent);
    return r;
  }
  if (solved) { fb.hidden = false; fb.className = 'fb ok'; fb.innerHTML = `<span class="tickc">${ico('tick')}</span><p>${tx(t.right)}</p>`; }
  card._check = check;
  return card;
}

/* ---------- quiz (§6.9) ---------- */
function shuffled(n, seed) { const a = Array.from({ length: n }, (_, i) => i); const r = rng(seed); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function quizOrder(id, k) { const q = L[id].quiz[k]; const h = (SESSION_SEED + id.charCodeAt(1) * 131 + k * 977) >>> 0; let o = shuffled(q.o.length, h); if (o[0] === q.a && q.o.length > 2 && k % 2 === 0) o = o.slice(1).concat(o[0]); return o; }
function firstSentence(t) { const m = String(t).match(/^.*?[.!?](\s|$)/); return m ? m[0].trim() : t; }
function rightWhy(q) { let t = String(q.o[q.a][1]).replace(/^Right[.:!,]?\s*/i, '').trim(); const parts = t.split(/(?<=[.!?])\s+/); if (parts.length > 1 && parts[0].length < 22) t = parts.slice(1).join(' '); t = firstSentence(t); return t; }
function checkQuiz(id, k, option) { const q = L[id].quiz[k]; return { right: option === q.a, explanation: q.o[option] ? q.o[option][1] : '' }; }
function quizBlock(ctx) {
  const qs = L[ctx.id].quiz.map((q, k) => ({ q, k })).filter(x => (x.q.lv || 1) <= S.depth || ctx.unfold || ctx.testout);
  const card = el('div', 'card qz'); let at = 0; const first = []; const missedBeats = new Set();
  const store = FS.quiz[ctx.id] = FS.quiz[ctx.id] || [];
  const draw = () => {
    if (at >= qs.length) return summary();
    const { q, k } = qs[at]; const ord = quizOrder(ctx.id, k); let pick = -1;
    card.innerHTML = `<p class="qn">Question ${at + 1} of ${qs.length}${(q.lv || 1) >= 3 ? ' · ' + LV[q.lv] : ''}</p><p class="qq">${tx(q.q)}</p>`;
    const opts = el('div', 'opts'); opts.setAttribute('role', 'radiogroup'); opts.setAttribute('aria-label', 'Answers');
    ord.forEach(i => { const b = el('button', 'opt', `<span class="rb"></span><span>${tx(q.o[i][0])}</span>`); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', 'false'); b.dataset.i = i; b.addEventListener('click', () => { if (card.dataset.done) return; pick = i; $$('.opt', opts).forEach(x => x.setAttribute('aria-checked', String(x === b))); chk.disabled = false; }); opts.appendChild(b); });
    card.appendChild(opts);
    const row = el('div', 'prow'); card.appendChild(row);
    const chk = btn(row, 'Check', null, () => { if (pick < 0) return; card.dataset.done = '1'; const r = checkQuiz(ctx.id, k, pick); first.push(r.right ? 1 : 0); store[k] = r.right ? 1 : 0; saveFS(); if (!r.right) missedBeats.add(q.beat);
      $$('.opt', opts).forEach(x => { x.disabled = true; const i = +x.dataset.i; if (i === q.a) { x.classList.add('right'); $('.rb', x).innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'; } else if (i === pick) x.classList.add('wrongpick'); });
      const why = rightWhy(q);
      const ex = el('div', 'fb ' + (r.right ? 'ok' : 'no'), (r.right ? `<span class="tickc">${ico('tick')}</span><div><p>${tx(r.explanation)}</p></div>` : `<span class="xc">${ico('close')}</span><div><p><b>Not quite.</b> ${tx(firstSentence(r.explanation))}</p><p><b>${tx(q.o[q.a][0])}</b> is right.${why ? ' ' + tx(why) : ''}</p></div>`)); card.insertBefore(ex, row);
      say(ex.textContent); chk.hidden = true; btn(row, at + 1 < qs.length ? 'Next question' : 'See how you did', 'chev', () => { at++; delete card.dataset.done; draw(); }); });
    chk.disabled = true;
  };
  const summary = () => {
    const n = first.reduce((a, b) => a + b, 0);
    const links = [...missedBeats].map(b => `<a class="tl" href="#${ctx.id}" data-beat="${b}">${BEATS[b]}</a>`).join(', ');
    card.innerHTML = `<p class="qsum">You got ${n} of ${qs.length} first time.${links ? ` The ones you missed were about: ${links}.` : ''}</p>`;
    $$('a[data-beat]', card).forEach(a => a.addEventListener('click', e => { e.preventDefault(); go(ctx.id, +a.dataset.beat); }));
    btn(card, 'Try them again', null, () => { at = 0; first.length = 0; missedBeats.clear(); draw(); }, 'lnk');
    onQuizDone(ctx, n === qs.length, missedBeats);
  };
  card._answer = (option) => { const b = $(`.opt[data-i="${option}"]`, card); if (b) b.click(); const c = $$('.prow .btn-o', card).find(x => /Check/.test(x.textContent)); if (c) c.click(); };
  draw();
  return card;
}

/* ---------- other beat furniture ---------- */
function anbBlock(id) { const c = C[id]; const w = el('div', 'anb'); w.innerHTML = `<p class="lab">${ico('bulb')}<span>Think of it like</span></p><p class="an">${esc(c.an.replace(/^Like /, 'Like '))}</p><p class="sm">${esc(c.sum)}</p>`; return w; }
function breathBlock(id) { return el('div', 'say', `<span class="lt">In one breath</span><p style="font:400 17px/26px var(--f-ui)">${tx(BREATH[id])}</p>`); }
function sourcesBlock(id) { const w = el('div', ''); const b = btn(w, 'Sources', 'book', () => { const p = $('#glPop'); showPop(p, b, `<b>Sources</b>${[SRC_BASE, ...(SOURCES[id] || []), "Maker's published data and the EASA / FAA type-certificate data sheets for real-engine figures."].map(s => `<p style="margin:6px 0 0">${esc(s)}</p>`).join('')}`); }, 'lnk'); return w; }
function unlocksBlock(id) {
  const w = el('div', ''); const list = (UNLOCKS[id] || []).filter(x => !x[0].startsWith('f'));
  const inMod = (UNLOCKS[id] || []).filter(x => x[0].startsWith('f'));
  w.innerHTML = `<p class="eyebrow" style="margin:0 0 10px">This tool unlocks</p>`;
  const u = el('div', 'unl'); inMod.forEach(([cid]) => { const a = el('a', '', esc(C[cid].tool)); a.href = '#' + cid; u.appendChild(a); });
  list.slice(0, 6).forEach(([cid, name]) => { const a = el('a', '', `${esc(name)} (${cid})`); a.href = '../../knowledge-tree/index.html'; u.appendChild(a); });
  if (list.length > 6) u.appendChild(el('span', 'small', `+${list.length - 6} more`));
  w.appendChild(u); return w;
}
function toolCardEl(id) {
  const [use, keys] = CARDS[id], c = C[id];
  return el('div', 'tcard', `<div class="th"><span class="gbox ok">${ico(id)}</span><b>${esc(c.tool)}</b></div><p class="uw"><b>Use it when</b> ${esc(use)}.</p><div class="kl">${keys.map(k => k[0] === '"' ? `<span style="font:italic 400 17px/24px var(--f-serif)">${esc(k.slice(1, -1))}</span>` : eqEl(k, false)).join('')}</div><p class="fu">First used on: ${esc(c.q)}</p>`);
}
function findBlock(id, ctx) {
  const [prompt, targets, hint] = FIND[id];
  const w = el('div', 'card find'); w.innerHTML = `${ico('target')}<div style="flex:1"><p class="eyebrow" style="margin:0 0 4px">Find it on me</p><p class="fq">${esc(prompt)}</p><p class="small fres" aria-live="polite" style="margin-top:6px">Tap the engine.</p></div>`;
  const res = $('.fres', w);
  const done = FS.found && FS.found[id];
  const onPick = part => {
    if (!part) return;
    if (targets.includes(part)) { res.innerHTML = `<b style="color:inherit">Right: ${esc(PARTNAMES[part] || part)}.</b>`; FS.found = FS.found || {}; FS.found[id] = 1; saveFS(); STAGE.pickMode(null); say('Right.'); w.classList.add('ok'); }
    else { res.textContent = `That is ${PARTNAMES[part] || part}. ${hint}`; say(res.textContent); }
  };
  if (done) res.innerHTML = `<b>Found: ${esc(PARTNAMES[targets[0]])}.</b>`;
  else setTimeout(() => safe('pick', () => STAGE.pickMode(targets, onPick)), 50);
  const show = btn(w.lastChild, 'Show me', null, () => { STAGE.flash(targets[0]); onPick(targets[0]); }, 'lnk');
  w._pick = onPick;
  return w;
}
