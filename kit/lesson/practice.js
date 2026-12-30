/* Jet Engine Academy · practice engine (plan v2 §3 to §5). Loaded after player.js and skills.js.
   JetPractice.ladder(el, ids, opts)   worked → guided → alone; mastered after 3 clean answers alone
   JetPractice.review(el, opts)        every mastered skill that is due, mixed; spaced 1, 3, 10, 30, 60 days
   JetPractice.check(el, ids, opts)    one item each, alone (prerequisite check); reports misses
   JetPractice.design(el, cfg)         a goal-set task on a live model: predict, then test, then answer
   State: JetCourse.skills (kit/course/course.js, 'jet-course-skills'), the store the hub and every unit share; it takes over
   an old 'jet-lessons-practice' once. Only a page without JetCourse still uses the old key. For testing, #days=N in the URL moves the clock N days on.

   Stages. Numbers: 0 worked (all but the last step done), 1 guided (the step labels are the plan; each step's
   working is behind "Show how", which counts as a hint), 2 on your own (one answer; a problem marked multi
   has several steps: it asks for the final answer alone and brings the steps back, by name, after a miss or a second near value. Steps marked key are
   results the question asks for: each keeps its box, and they are marked together). Formulas: 0 a different formula worked line by line,
   then yours with its first line given; 1 first line given; 2 on your own.
   Feedback. Every step is checked against its own slips and the common ones (×1,000, ×60, sign, ×2).
   A rounded form of the answer is "close" and costs nothing. A problem with judge asks a verdict after the number. */
(function () {
'use strict';
const LP = window.LP, SK = window.JetSkills;
const KEY = 'jet-lessons-practice', GAPS = [1, 3, 10, 30, 60], NEED = 3, DAY = 864e5;
const METHOD = { solve: 'Method: write what you know as an equation, then do the same thing to both sides until the quantity asked for stands alone.', sub: 'Method: start from the definition, replace each symbol with what it equals, then simplify (cancel anything that appears above and below the line).', alg: 'Method: put in the definitions, then factorise or collect terms and simplify, one line at a time.' };
/* a unit's own text for a method these lines do not fit (differentiating, say): method, the whole line, and methodMiss, the line after a miss
   that has no name. On the problem, or on the skill for all its problems. Give each method its own m: the line is shown when m is new to the learner */
const howLine = (P, S) => P.method || S.method || METHOD[P.m] || METHOD.solve;
const lineMiss = (P, S) => P.methodMiss || S.methodMiss || (P.m === 'sub' ? 'Check it line by line on the scratch pad: write the definition, replace each symbol with what it equals, then simplify.' : 'Check it line by line on the scratch pad: write the first line, then do one thing to both sides at a time.');
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sig = (v, n = 4) => { if (!Number.isFinite(v)) return '–'; if (v === 0) return '0'; const d = Math.max(0, Math.min(6, n - 1 - Math.floor(Math.log10(Math.abs(v))))); return (v < 0 ? '−' : '') + Math.abs(v).toLocaleString('en-GB', { maximumFractionDigits: d }); };
const now = () => Date.now() + (+(location.hash.match(/days=(-?\d+)/) || [])[1] || 0) * DAY;
const store = () => (window.JetCourse && window.JetCourse.skills) || null;
const load = () => { if (store()) return store().load(); try { return Object.assign({ skills: {}, done: {} }, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return { skills: {}, done: {} }; } };
const save = (s, opts) => { if (store()) { store().save(s, opts); return; } try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* private mode: progress lasts for this page only */ } };
/* the answer just given will still be here tomorrow: said only when it is true (storage blocked or full: the page keeps it in memory alone) */
const saved = () => !!(window.JetCourse && window.JetCourse.store && window.JetCourse.store.ok);
let ST = load();
const sk = id => ST.skills[id] || (ST.skills[id] = { stage: 0, streak: 0, mastered: false, box: -1, due: 0, right: 0, tries: 0 });
const listeners = new Set();
/* another tab may have answered since this page loaded: before an answer is graded, a stored record with more answers replaces
   this page's copy, so the grade builds on it. (A save merges by the number of answers, and a tie goes to the page that saves:
   a stale copy with one new answer would tie with the other tab's result and overwrite it.) */
const catchUp = () => { const now2 = load().skills || {}; Object.keys(now2).forEach(id => { if ((now2[id].tries || 0) > ((ST.skills[id] || {}).tries || 0)) ST.skills[id] = now2[id]; }); };
const changed = opts => { save(ST, opts); listeners.forEach(f => f()); };
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
/* the types of problem a skill must show before mastery: every one it has, known from the start, so the count never grows */
const ALLK = {};
const mustKinds = id => ALLK[id] || (ALLK[id] = (() => { const k = new Set(), S = SK[id];
  for (let i = 0; i < 80; i++) { const P = S.gen(mulberry(9173 + i * 7919), { solo: true }); if (P.kind && P.kind !== 'one') k.add(P.kind); }
  return [...k]; })());
const kindsAll = (id, s) => [...new Set([...mustKinds(id), ...(s.seen || []), ...(s.owed || [])])].filter(k => k !== 'one');
const todoText = (id, s) => { const all = kindsAll(id, s).length, left = stillToDo(id, s).length; return all > 1 && !s.mastered ? `Types of problem done: ${all - left} of ${all}` : ''; };
/* one circle a type: half filled when it is done, empty when it is not. A full circle is kept for a clean answer on your own. Hidden from screen readers: the words say the same */
const todoMarks = (id, s) => { const t = todoText(id, s); if (!t) return ''; const all = kindsAll(id, s).length, left = stillToDo(id, s).length; return t.replace(': ', `: <span class="pmarks" aria-hidden="true">${'<i class="pm half"></i>'.repeat(all - left)}${'<i class="pm"></i>'.repeat(left)}</span>`); };
/* how far a skill is, as a ring: its types done and its clean answers on your own, of all it needs. Mastered: a full disc with a tick */
const ring = id => { const s = sk(id), all = kindsAll(id, s).length, n = all > 1 ? all : 0, p = s.mastered ? 1 : ((n && all - stillToDo(id, s).length) + s.streak) / (n + NEED); return `<i class="pring${s.mastered ? ' full' : ''}" style="--p:${+p.toFixed(3)}" aria-hidden="true">${s.mastered ? '✓' : ''}</i>`; };
const solvedText = s => `Problems finished: ${s.tries || 0}`;   /* moves after every problem, clean or not: the circles and the types can stand still for a long time */
/* the fewest problems left before the skill is mastered, all of them answered clean: the worked example and the guided one still to come, each type
   not met yet (it comes with help first, which does not add to the count), then the clean answers on your own. A formula's worked example is
   also a problem of a type; a number's is not. After a slip the number goes up: "at least" stays true */
const left = (id, s) => { if (s.mastered) return 0; const has = k => (s.cleanK || []).includes(k), met = k => (s.seen || []).includes(k) || (s.owed || []).includes(k), all = kindsAll(id, s), first = s.stage < 1 ? 2 : s.stage < 2 ? 1 : 0, back = s.stage === 1 && (s.owed || []).length ? 1 : 0;
  const unmet = all.filter(k => !has(k) && !met(k)).length - (back ? 0 : SK[id].kind === 'formula' ? first : Math.min(first, 1)), owed = all.filter(k => !has(k) && met(k)).length - back; return first + Math.max(0, unmet) + Math.max(NEED - s.streak, owed); };
/* said in the problem's header, after the circles; drawn beside them so that it moves with them */
const showLeft = (el, id) => { const n = left(id, sk(id)), at = el.querySelector('.meta .solved'); let e = el.querySelector('.meta .more'); if (!at) return; if (!e) { e = document.createElement('span'); e.className = 'todo more'; at.after(e); } e.hidden = !n; e.textContent = n ? `At least ${n} more problem${n > 1 ? 's' : ''}` : ''; };
const stillToDo = (id, s) => [...new Set([...mustKinds(id), ...(s.seen || []), ...(s.owed || [])])].filter(k => k !== 'one' && !(s.cleanK || []).includes(k));
const seed = () => (Math.random() * 2 ** 31) | 0;
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const STAGE = ['Worked example', 'Guided', 'On your own'];
const SHOWN = 'its first step or its method shown';   /* a formula problem still to come: which of the two is known only once it is drawn (restate) */
const dots = n => `<span aria-hidden="true">${'●'.repeat(n)}${'○'.repeat(NEED - n)}</span> ${n} of ${NEED}`;

/* what a step's label and working use: rpm (a /60), a radius or diameter (π, r, D) */
const USES = { rpm: /rpm|rev|\/\s*60\b|÷\s*60\b/, dia: /diameter|radius|\bD\b|\br\b|π|\bpi\b/ };
const slipUses = msg => /rpm|per minute|60\b/i.test(msg) ? 'rpm' : /diameter|radius|2π/i.test(msg) ? 'dia' : null;
/* slips a step can show, chosen by what the step is: only factors that could really have been dropped there */
const COMMON = (v, unit, ctx) => {
  const u = unit || '', out = [];
  if (/J|W|N\b|kN|lbf|Pa/.test(u)) out.push([v * 1000, '1,000 times too big: check the k (kilo) prefixes, for example kJ against J.'], [v / 1000, '1,000 times too small: check the k (kilo) prefixes, for example kJ against J.']);
  if (/rpm|rev\/s|rad\/s|m\/s/.test(u) && USES.rpm.test(ctx)) out.push([v * 60, '60 times too big: rpm is per minute; divide by 60 s/min.'], [v / 60, '60 times too small: rpm is per minute; rev/s is per second.'], [v * 2 * Math.PI, '2π times too big: check rad/s against rev/s (one revolution is 2π radians).'], [v / (2 * Math.PI), '2π times too small: check rev/s against rad/s (one revolution is 2π radians).']);
  if (USES.dia.test(ctx) && /m\/s|rpm|m²|m\b/.test(u)) out.push([v * 2, 'Twice the right value: check the diameter against the radius.'], [v / 2, 'Half the right value: check the diameter against the radius.']);
  if (v !== 0) out.push([-v, 'Right size, wrong sign: check the direction each quantity is counted in.'], [v * 10, '10 times too big: check the decimal point.'], [v / 10, '10 times too small: check the decimal point.', { diff: true }]);
  return out;
};

/* items recently shown for each skill, so the same formula or problem form is never served twice running */
const recent = {};
/* a worked value with its unit: ratios near 1 to 4 decimal places (1.1598, not 1.16), degrees without a space */
const sigk = (v, n = 4) => { if (!Number.isFinite(v)) return '–'; if (v === 0) return '0'; if (Math.abs(v) >= 10 && Math.abs(v - Math.round(v)) < 1e-9) return (v < 0 ? '−' : '') + Math.abs(Math.round(v)).toLocaleString('en-GB'); /* an exact whole number from whole-number data: 107, not 107.0 */ const d = Math.max(0, Math.min(6, n - 1 - Math.floor(Math.log10(Math.abs(v))))); return (v < 0 ? '−' : '') + Math.abs(v).toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d }); };   /* 28.00, not 28 */
const vu = s => ((s.tol4 || (s.unit === '' && Math.abs(s.v) < 3 && Math.abs(s.v - 1) < 0.5)) ? s.v.toFixed(4) : sigk(s.v)) + (s.unit === '°' ? '°' : s.unit ? ' ' + s.unit : '');
/* `whole: true` on a number problem: its answer is a whole number (a count of stages). The line under the box asks for one, the answer is printed
   as 5, not 5.000, and it is judged by itself: 5 and 5.0 are right, any other whole number is a miss, and nothing is ever said about
   significant figures. A slip the unit names is named, also one that is not whole (4.68, the division before rounding up). Any other
   number that is not whole gets one free note, near the answer or not, so the note gives nothing away. On the problem it is
   for the final answer alone: the steps before it keep their figures, except a step that has `whole: true` itself (a count in the middle of the
   chain), which is printed and judged the same way and leaves the line under the box as it is. The words stand here alone. kit/lesson/test/whole.mjs */
const WHOLE = { line: 'Give the final answer as a whole number; keep full precision, or at least 4 figures, until the last step.', note: 'The answer must be a whole number.' };
/* phone number pads (iOS) have no minus key: a ± button beside any box whose answer is negative */
const pm = (on, lab, dis) => on ? `<button type="button" class="mini pm" aria-label="Change the sign of ${lab}"${dis ? ' disabled' : ''}>±</button>` : '';
/* also the last items of earlier visits, so a review never repeats yesterday's formula */
const fresh = (S, id, o, avoid = []) => { const z = ST.skills[id] || {}, rec = [...(z.recent || []), ...(recent[id] || [])], own = o && (o.solo || o.review || o.proof), wk = own ? [z.w0, z.wx] : [], mv = own ? z.missV || [] : [], skipEasy = own;
  /* on your own: never the worked example or its Your turn, never an easy one; then none of the last three, a missed one first after that, otherwise at random */
  let best = null, bs = Infinity, P; for (let i = 0; i < 60; i++) { P = S.gen(mulberry(seed()), o); if (o && o.first) return P; const k = rec.lastIndexOf(P.variant); const sc = (wk.includes(P.variant) ? 1e4 : 0) + (skipEasy && P.easy ? 1e3 : 0) + (avoid.includes(P.variant) ? 500 : 0) + (k >= 0 && rec.length - 1 - k < 3 ? 300 - 10 * (rec.length - 1 - k) : 0) + (mv.includes(P.variant) && !(k >= 0 && rec.length - 1 - k < 3) ? -10 : 0) + Math.random() * 4; if (sc < bs) { bs = sc; best = P; } if (sc < (mv.length ? 0 : 4) && i >= 12) break; } return best || P; };
/* a problem of a wanted type: never the worked example, its “Your turn” problem or one missed before, if any other exists; then not a recent one, not the easy one */
const pickKind = (S, id, want, o) => { const z = ST.skills[id] || {}, rec = [...(recent[id] || []), ...(z.recent || [])], ws = [z.w0, z.wx, ...(z.missV || [])];   /* nor one answered not clean before: a repeat of a formula is recall, not proof */ let best = null, ok2 = null, ok3 = null, any = null;
  for (let t = 0; t < 400; t++) { const Q = S.gen(mulberry(seed()), o); if (!want(Q)) continue; any = any || Q; if (Q.easy) continue; if (!rec.includes(Q.variant)) ok3 = ok3 || Q; if (ws.includes(Q.variant)) continue; if (!rec.includes(Q.variant)) ok2 = ok2 || Q; if (rec.includes(Q.variant) || Q.easy) continue; best = Q; break; }
  return best || ok2 || ok3 || any; };   /* never a recent one while another is left */
/* the worked example beside a formula's first problem: a different formula, worked by the same method (rearranging, or substituting). A mission (kit/fun/short.js)
   says which problems come. It has no say in the example, or the example would be the answer; and the example is none of the problems it asks later */
const example = (S, id, P) => { const F = window.JetFun, own = F && F.offMission, avoid = [P.variant, ...(own ? F.asks(id) : [])], draw = () => fresh(S, id, {}, avoid);
  let ex = null; for (let i = 0; i < 200; i++) { ex = own ? F.offMission(draw) : draw(); if (!P.m || ex.m === P.m) break; } return ex; };
/* end of example */
const LASTK = {};   /* the type of the problem just answered, per skill */
const remember = (id, v, forms) => { const n = Math.max(1, Math.min(6, (forms || 4) - 1)), a = recent[id] || (recent[id] = []); a.push(v); while (a.length > n) a.shift(); const z = ST.skills[id]; if (z) { z.recent = [...(z.recent || []), v].slice(-n); } };
/* the feedback and its answer box, both on screen: the message whole when it fits under the box, else its first lines. On a unit
   page the sheet scrolls, its parts control covers the top of it, and the buttons that stick to its foot cover the bottom. The
   answer row sticks there too until it is reached, so it is measured where it belongs */
const showFb = (fb, box) => requestAnimationFrame(() => { if (box && !box.isConnected) box = document.activeElement;   /* the steps came back meanwhile: the box has moved to its step, and its old form is gone */
  const sc = fb.closest('.u-scroll'); if (!sc || !box) { fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
  const seg = sc.querySelector('.u-seg:not([hidden])'), S = sc.getBoundingClientRect(), lo = S.top + (seg ? seg.offsetHeight : 0) + 12, r = fb.getBoundingClientRect(), it = fb.closest('.item'), at = box.matches('input') || box.querySelector('input:not(:disabled)') ? box.closest('li.blank') || box : fb, p0 = at.style.position;
  at.style.position = 'static'; const b = at.getBoundingClientRect(); at.style.position = p0; const foot = [...(it ? it.querySelectorAll(':scope > :is(.go, .skipdo)') : [])].filter(e => e.offsetParent).reduce((h, e) => h + e.offsetHeight + 12, 0);
  let dy = Math.max(0, r.bottom - (S.bottom - 16 - foot)); if (b.top - dy < lo) dy = b.top - lo; if (Math.abs(dy) > 1) sc.scrollBy({ top: dy, behavior: 'auto' }); });
/* a short window (a phone with its keyboard open, 200 % zoom; unit.js sets u-short): a new problem opens at its question, which
   takes the focus too, so the focus is never on a box out of view. The box is the next Tab, or a tap */
const toQuestion = (el, always) => { const q = (always || document.documentElement.classList.contains('u-short')) && el.querySelector('.item > .ctx'), sc = q && q.closest('.u-scroll'); if (!sc) return false;
  /* the first visit to a skill: its worked example comes before the question, so the page opens there */
  const ex = !always && q.closest('.item').matches('.first') && el.querySelector('.item > .worked > .kick'); if (ex) { ex.tabIndex = -1; ex.focus({ preventScroll: true }); hold(q.closest('.item'), sc, () => { const g = sc.querySelector('.u-seg:not([hidden])'); sc.scrollTop += ex.getBoundingClientRect().top - sc.getBoundingClientRect().top - (g ? g.offsetHeight : 0) - 8; }); return true; }
  const seg = sc.querySelector('.u-seg:not([hidden])'), it = q.closest('.item'), name = it.querySelector(':scope > .meta'), top = e => e.getBoundingClientRect().top; q.tabIndex = -1; q.focus({ preventScroll: true });
  /* from the skill's name, when it and the whole question fit; else from the question's first line */
  hold(it, sc, () => { const lo = top(sc) + (seg ? seg.offsetHeight : 0) + 8, from = name && name.offsetParent && q.getBoundingClientRect().bottom - top(name) <= Math.min(sc.getBoundingClientRect().bottom, innerHeight) - 8 - lo ? name : q; sc.scrollTop += top(from) - lo; }); return true; };
/* puts the page in its place, and again while the sheet settles to its height and the line with the skill's name fills, until the learner acts */
const hold = (it, sc, place) => { place(); if (sc.settled) sc.settled(); const ro = new ResizeObserver(() => { if (it.isConnected && it.offsetParent) place(); else stop(); }), EV = ['wheel', 'touchstart', 'pointerdown', 'keydown', 'input', 'resize'], stop = () => { ro.disconnect(); EV.forEach(e => removeEventListener(e, stop, true)); window.visualViewport?.removeEventListener('resize', stop); sc.settled = null; }; sc.settled = stop;
  ro.observe(sc); it.querySelectorAll(':scope > .meta').forEach(e => ro.observe(e)); EV.forEach(e => addEventListener(e, stop, { capture: true, passive: true })); window.visualViewport?.addEventListener('resize', stop); };   /* a keyboard that opens: unit.js keeps the box above it */
/* a problem opens with its question clear of the answer row pinned at the sheet's foot: the page moves down only as far as the
   question, its values and the steps before the box need, and never past the question's first line, so a worked example above gives
   way to it. Where the question and what stands before its box don't fit above the row, nothing is pinned (.u-long,
   unit.css): the problem opens at its first line, and the box waits after the last step shown. It has the focus where it is on screen, else the question has. Kept while the sheet settles to
   its height, until the learner acts */
/* a part that opens (unit.js) starts at its own top: its title and whatever it has to read come before its first problem. There the answer row is not pinned
   until the question and what stands before the box are clear of it. Only until the learner has begun here: typed,
   pressed something or scrolled down to the box. Who comes back after that lands at the problem (settle) */
const BEGUN = new WeakSet(), begin = el => { if (BEGUN.has(el) || el.watched) return; el.watched = true; const on = e => { if (e.isTrusted && (e.type !== 'keydown' || e.target.matches('input') && e.key !== 'Tab')) BEGUN.add(el); }; ['input', 'click', 'keydown'].forEach(e => el.addEventListener(e, on, true)); };   /* isTrusted: the page's own click that opens the part is not the learner's */
const openPart = el => { const it = el.matches('.item') ? el : el.querySelector('.item'), sc = it && it.closest('.u-scroll'), q = it && it.querySelector(':scope > .ctx'); if (!sc || !q || !q.offsetParent) return false;
  if (BEGUN.has(it.parentElement)) { if (settle(el)) return true; const at = [...it.querySelectorAll('form input:not(:disabled), :scope > .go:not([hidden])')].find(e => e.offsetParent) || q;   /* a reply stands under the box, or the problem is over: nothing is pinned */
    return !document.documentElement.classList.contains('u-short') && at.getBoundingClientRect().bottom > Math.min(sc.getBoundingClientRect().bottom, innerHeight) && toQuestion(el, true); }
  if (!it.closest('[data-part="deep"]') && !matchMedia('(max-width:599.98px) and (max-height:759.98px)').matches) return settle(el);   /* Practise and Review have only a title and a line to read: where there is room, the first box and its button are in sight. A short phone reads first, as in Do (unit.css) */
  if (sc.settled) sc.settled(); sc.scrollTop = 0; if (document.documentElement.classList.contains('u-short')) return true;
  const row = [...it.querySelectorAll(':scope > form.num-row, li.blank')].find(e => e.offsetParent && e.querySelector('input:not(:disabled)')); if (!row) return true;
  const clear = () => { const parts = [...it.querySelectorAll(':scope > :is(.ctx, .givens, .how, .start), .chain > li.done')].filter(e => e.offsetParent); return Math.max(...parts.map(e => e.getBoundingClientRect().bottom)) <= Math.min(sc.getBoundingClientRect().bottom, innerHeight) - row.offsetHeight - 6; };
  const pin = () => { if (!it.isConnected || BEGUN.has(it.parentElement)) { sc.removeEventListener('scroll', pin); return; } if (!it.offsetParent) return; const c = clear(); it.classList.toggle('u-long', !c); if (c && own && sc.scrollTop > 0) { BEGUN.add(it.parentElement); sc.removeEventListener('scroll', pin); } };   /* the learner has scrolled down to the box: this is where to come back to */
  let own = false; ['wheel', 'touchmove', 'pointerdown', 'keydown'].forEach(e => sc.addEventListener(e, () => { own = true; }, { once: true, passive: true }));   /* a link to #practise makes the browser scroll too: that is not the learner */
  if (sc.pinning) sc.removeEventListener('scroll', sc.pinning); sc.pinning = pin; sc.addEventListener('scroll', pin, { passive: true });
  hold(it, sc, () => { sc.scrollTop = 0; pin(); }); return true; };
const settle = el => { const it = el.matches('.item') ? el : el.querySelector('.item'), sc = it && it.closest('.u-scroll'), q = it && it.querySelector(':scope > .ctx'); if (!sc || !q || !q.offsetParent || document.documentElement.classList.contains('u-short')) return false;
  const row = [...it.querySelectorAll(':scope > form.num-row, li.blank')].find(e => e.offsetParent && e.querySelector('input:not(:disabled)') && getComputedStyle(e).position === 'sticky'); if (!row) return false;
  const seg = sc.querySelector('.u-seg:not([hidden])'), base = sc.scrollTop, place = () => { it.classList.remove('u-long'); const rowH = row.offsetHeight,   /* measured anew, as pinned: at first open the sheet is still narrow and the row wraps */
    S = sc.getBoundingClientRect(), lo = S.top + (seg ? seg.offsetHeight : 0) + 8, hi = Math.min(S.bottom, innerHeight) - rowH - 6, y = v => v - S.top + sc.scrollTop, box = e => e.getBoundingClientRect();
    const parts = [...it.querySelectorAll(':scope > :is(.ctx, .givens, .how, .start), .chain > li.done')].filter(e => e.offsetParent && !(e.compareDocumentPosition(q) & 4)), ends = parts.map(e => y(box(e).bottom) - (hi - S.top)), cap = Math.max(0, y(box(q).top) - (lo - S.top)), must = parts.filter(e => e.matches('.ctx, .givens')).length;
    const long = box(parts[parts.length - 1]).bottom - box(q).top > hi - lo; it.classList.toggle('u-long', long); if (long) { sc.scrollTop += box(q).top - lo;
      const to = row.querySelector('input:not(:disabled)'), at = to && box(to).bottom <= Math.min(S.bottom, innerHeight) ? to : q; if (at === q) { q.tabIndex = -1; q.onkeydown = e => { if (e.key !== 'Tab' || e.shiftKey || !to || !to.isConnected || to.disabled) return; e.preventDefault(); to.focus({ preventScroll: true }); row.scrollIntoView({ block: 'nearest' }); }; }   /* one Tab leads to the box, past the step's "Show how" */
      if (document.activeElement !== at) at.focus({ preventScroll: true }); return; }
    let k = ends.length - 1; while (k >= must && ends[k] > cap) k--; const need = k < 0 ? 0 : ends[k];
    sc.scrollTop = Math.min(cap, k === ends.length - 1 ? Math.max(base, need) : Math.max(0, need)); };
  hold(it, sc, place); return true; };
/* no answer row is pinned (several boxes open at once): the page moves to its first box only as far as the question's first line stays
   on screen. Where they do not fit together it opens at the question, which takes the focus: never on a box out of view */
const openTop = (el, box) => { const q = el.querySelector('.item > .ctx'), sc = q && q.closest('.u-scroll'); if (!sc) return false;
  const seg = sc.querySelector('.u-seg:not([hidden])'), base = sc.scrollTop, ends = () => { const S = sc.getBoundingClientRect(); return [q.getBoundingClientRect().top - S.top - (seg ? seg.offsetHeight : 0) - 8 + sc.scrollTop, box.getBoundingClientRect().bottom - Math.min(S.bottom, innerHeight) + 8 + sc.scrollTop]; }, apart = () => { const [most, least] = ends(); return least > most; };
  if (apart()) return toQuestion(el, true);
  hold(q.closest('.item'), sc, () => { if (apart()) { toQuestion(el, true); return; } const [most, least] = ends(); sc.scrollTop = Math.min(most, Math.max(least, base)); }); return true; };
const focusIn = x => { if (!x) return; x.focus({ preventScroll: true }); requestAnimationFrame(() => x.scrollIntoView({ block: 'center', behavior: 'auto' })); };

/* one problem, rendered at a stage; calls done({ ok, clean, stage }) once and shows the sentence it returns */
function item(el, id, stage, done, meta, opts = {}) {
  const S = SK[id], formula = S.kind === 'formula', P = opts.P || fresh(S, id, { first: !formula && (stage < 1 || (stage === 1 && !opts.newKind && !((ST.skills[id] || {}).guided))), solo: stage >= 2, proof: stage === 1 }, []);   // the worked example is the first machine; guided items already meet the others
  remember(id, P.variant, P.nForms);
  const qid = `q-${id.replace(/\W/g, '')}`, told = formula ? qid : `${qid} ${qid}p`;   /* what each box is read with: the question, and the line about figures */
  if (stage === 0 && ST.skills[id]) { ST.skills[id].w0 = P.variant; ST.skills[id].wm = P.m; }
  window.__practice = { id, P, stage };   // for the browser checks
  const multi = !formula && stage >= 2 && !!P.multi;
  const keyOnly = multi && P.steps.some(x => x.key);   // the exam stage: data in, only the asked results, marked together
  const n = formula ? 0 : P.steps.length;
  let chain = !formula && (stage < 2 || multi);
  const filled = !chain ? n : stage === 0 ? n - 1 : 0;           // worked: all but the last; guided and exam: none
  const hideHow = chain && stage >= 1;                              // guided and exam: the step label is the plan, the working is a hint
  const st = { strokes: [], text: '', calc: '', hints: 0, wrong: 0, sol: false };
  const vals = (P.givens || []).map(([k, v, u, f]) => [k, v, u, f]);   /* f: the value as the question prints it (σ = 0.950) */
  const isWhole = i => !!(P.steps[i].whole || P.whole && i === n - 1), val = s => isWhole(P.steps.indexOf(s)) ? sigk(Math.round(s.v), 1) + (s.unit ? ' ' + s.unit : '') : vu(P.limit && P.steps.indexOf(s) === n - 1 ? { ...s, v: LP.limitTo(s.v, P.limit, 4) } : s);   /* a step's value as printed */
  const lab = s => `${esc(s.label)}${s.unit ? ' in ' + esc(s.unit) : ''}`;
  const live = i => multi || i === filled;
  const stepRow = (s, i) => keyOnly && !s.key ? '' : i < filled
    ? `<li class="done"><span class="lab">${s.label}<span class="vh">:</span></span><span class="sh">${s.show}</span><span class="val">= ${val(s)}</span></li>`
    : `<li class="blank" data-i="${i}"><span class="lab">${s.label}<span class="vh">:</span></span><span class="sh">${!hideHow && i === filled ? s.show : hideHow ? `${keyOnly ? '' : `<button type="button" class="how" data-how="${i}" aria-label="Show how: ${esc(s.label)}" ${live(i) ? '' : 'disabled'}>Show how</button>`}` : ''}</span><form class="num-row"><input inputmode="decimal" aria-label="${lab(s)}${live(i) ? '' : `, opens after step ${i}`}" ${live(i) ? '' : `disabled placeholder="after step ${i}"`}>${pm(s.v < 0, esc(s.label), !live(i))} <span>${s.unit}</span> ${keyOnly ? '' : `<button class="btn primary" type="submit" aria-label="Check ${esc(s.label)}" ${live(i) ? '' : 'disabled'}>Check</button>`}</form></li>`;
  /* on your own, several steps to one answer: the final box alone, so that choosing the steps is the learner's; stepsBack() shows them after a miss */
  const rows = chain ? P.steps.map(stepRow).join('') : '', lone = multi && !keyOnly && n > 1; if (lone) chain = false;
  const solo = !chain;
  // formulas: a different formula worked line by line at stage 0; the first line of yours at stages 0 and 1
  const ex = formula && stage === 0 ? example(S, id, P) : null;
  if (ex) { remember(id, ex.variant); if (ST.skills[id]) ST.skills[id].wx = ex.variant; }
  const first = P.start || P.work?.[0];   /* the first line shown: the unit's own (start), else the first line of the worked solution */
  const restate = !!first && P.ctx.includes(first);   /* a first line that only repeats the question is no help: the method line instead */
  const start = formula && stage < 2 && first ? `${stage > 0 && (opts.newKind || restate || (stage === 1 && P.m !== (ST.skills[id] || {}).wm)) ? `<p class="how">${howLine(P, S)}</p>` : ''}${restate ? '' : `<p class="start">Start from: ${first}</p>`}` : '';   /* the method line whenever the method is new to the learner here */
  const fl = restate ? 'method shown' : 'first step shown';   /* the label never promises a line that is not there */
  const nf = x => x.replace(/[^A-Za-z0-9θα-ωΔ₀-₉²³=+\-−×÷/*^()√]/g, '').replace(/and/g, '');   /* formulas only: words, spaces and punctuation out */
  const given = formula && stage < 2 && !restate && first ? first.split(/,?\s+and\s+|;\s*/).map(nf).filter(x => x.includes('=')) : [];
  const HINTS = (formula && stage < 2 && !restate && P.hints1 ? P.hints1 : P.hints || []).map(h => given.length ? h.split(/(?<=\.)\s+/).filter(t => !given.every(g => nf(t).includes(g))).join(' ') : h).filter(h => h.trim());   /* a sentence that only repeats the given first line is dropped; the rest of the hint stays */
  const back = opts.same ? 'Same type again' : 'Back to an earlier type', stageName = opts.repeat ? `${back}: on your own` : opts.owed ? (formula ? `${back}: ${fl}` : `${back}: guided`) : formula && opts.newKind ? `New type of problem: ${fl}` : formula ? ['Formula · worked example first', `Formula · ${fl}`, 'Formula · on your own'][Math.min(stage, 2)] : keyOnly ? 'Exam: the results only, marked together' : opts.newKind ? 'New type of problem: guided first' : STAGE[Math.min(stage, 2)];
  el.closest('.u-scroll')?.tall?.(false);   /* a calculator left open goes with its problem */
  el.innerHTML = `<div class="item${keyOnly && n > 1 ? ' many' : ''}${stage === 0 && !(ST.skills[id] || {}).tries ? ' first' : ''}">
    <p class="meta">${meta || ''}<span class="stage s${Math.min(stage, 2)}">${stageName}</span></p>
    ${stage === 0 && S.intro ? `<p class="intro">${S.intro}</p>` : ''}
    ${ex ? `<div class="worked"><p class="kick">Worked example: a different formula, the same method</p><p>${ex.ctx}</p><ol>${(ex.work || [ex.show]).map(w => `<li>${w}</li>`).join('')}</ol><p class="how">${howLine(ex, S)}</p></div><p class="kick">Your turn</p>` : ''}
    <p class="ctx" role="heading" aria-level="3" id="${qid}">${P.ctx}</p><p class="vh" aria-live="polite"></p><p class="vh notes" aria-live="polite"></p>
    ${vals.length ? `<ul class="givens">${vals.map(([k, v, u, f]) => `<li>${k} = <strong>${f ?? sig(v, 5)}</strong> ${u}</li>`).join('')}</ul>` : ''}
    ${S.pic && P.tri ? `<div class="pic">${S.pic(P)}</div>` : ''}
    ${chain ? `<ol class="chain">${rows}</ol>${keyOnly ? '<button class="btn primary markall" type="button">Mark my answers</button><p class="marknote">Work on paper or the scratch pad. All boxes are marked together; you can correct any that are wrong.</p>' : ''}`
      : formula ? `${start}<form class="num-row formula final"><label>${P.ask}</label> <input spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off" aria-label="Your formula for ${esc(P.ask.replace(/\s*=\s*$/, ''))}"> <button class="btn primary" type="submit">Check</button></form>${LP.formulaHelp(P.vars, `${P.ctx} ${P.ask}`, P.trig)}`
      : `<form class="num-row final"><label>${P.ask} =</label> <input inputmode="decimal" aria-label="${esc(P.ask)}${P.unit && !P.unit.startsWith('(') ? ' in ' + esc(P.unit) : ''}">${pm(P.ans < 0 || P.absOK, esc(P.ask))} <span>${P.unit}</span> <button class="btn primary" type="submit">Check</button></form>`}
    ${formula ? '' : `<p class="prec" id="${qid}p">${P.whole ? WHOLE.line : P.limit ? LP.LIMIT[P.limit].line : 'Give 3 significant figures; keep full precision, or at least 4 figures, until the last step. If you give fewer, you get a free reminder, not a miss.'}</p>`}
    <div class="judge" hidden></div>
    <p class="fb" hidden></p>
    <button class="btn primary go" hidden>Next problem</button>
    <div class="row2"><button class="tool" data-t="pad" aria-expanded="false">✎ Scratch pad</button>${formula ? '' : '<button class="tool" data-t="calc" aria-expanded="false">Calculator</button>'}<button class="tool" data-t="hint"${HINTS.length ? '' : ' hidden'}>Hint 1 of ${HINTS.length}</button><button class="tool" data-t="sol" hidden>Show worked solution</button></div>
    <ol class="hints" hidden aria-live="polite"></ol>
    <div class="panels"><div class="panel pad" hidden></div><div class="panel calc" hidden></div></div>
    <div class="solution" hidden></div>
  </div>`;
  LP.crop(el.querySelector('.item > .pic svg, .pic svg'));
  /* skill.stage(P): the problem's own picture for a unit page's stage, symbols only, never a value the learner must find */
  { let sp = ''; try { sp = S.stage ? S.stage(P) || '' : ''; } catch (e) { /* a page without the unit's pictures */ } el.querySelector('.item').stagePic = sp; }
  const $ = s => el.querySelector(s), fb = $('.fb'), go = $('.go'); LP.liveNote(fb, $('.notes'));
  if (formula) LP.bindSymkeys(el, $('form.final input'));
  // feedback goes beside the box it is about, so the message and the focused box are on one screen (200 % zoom)
  /* why the steps are there (the owner's words). On a line of its own under the feedback, and said once through the quiet
     live region: inside the feedback it would be read again with the box, which that describes. The next message takes it away */
  const BACK = 'The steps are back: check each one to find the mistake.';
  const noBack = () => { const p = $('.stepsback'); if (p) { p.remove(); const v = el.querySelector('.vh'); if (v.textContent === BACK) v.textContent = ''; } };
  const say = (html, bad, keep) => {
    noBack(); $('.judge > .fb')?.remove();   /* one message at a time: "Right." before the second question goes too */
    const a0 = document.activeElement, a = a0 && el.contains(a0) ? (a0.matches('input') ? a0 : a0.closest('form')?.querySelector('input')) : null, box = a ? a.closest('.chain li, form.final') : null;   // Check pressed on a phone: the box of that form
    if (a) { if (bad) a.setAttribute('aria-invalid', 'true'); else a.removeAttribute('aria-invalid'); }   /* a real miss marks the box invalid; a free note clears it */
    const jb = a0 && el.contains(a0) ? a0.closest('.judge') : null;   // a verdict button: the message goes under the verdicts
    if (jb) jb.after(fb);
    else if (box) { (box.matches('li') ? box : box.parentElement).insertBefore(fb, box.matches('li') ? null : box.nextSibling); fb.id = fb.id || 'fb' + Math.random().toString(36).slice(2, 8); a.setAttribute('aria-describedby', `${(a.getAttribute('aria-describedby') || '').replace(/\s*fb\w+/g, '')} ${fb.id}`.trim()); }
    fb.hidden = false; fb.classList.toggle('bad', !!bad); fb.classList.toggle('ok', !bad && /^<strong>(Right|Skill mastered|Clean)/.test(html)); fb.classList.toggle('note', !bad && !fb.classList.contains('ok')); fb.innerHTML = html;
    if ((bad || keep) && a && !a.disabled) { a.focus({ preventScroll: true }); if (bad) a.select(); }   /* a miss, or an entry that could not be read: the field stays focused (§13) */
    showFb(fb, a && (a.closest('form') || a));
  };
  const solution = () => {
    const box = $('.solution'); box.hidden = false;
    const lastW = (P.work || []).slice(-1)[0] || '', s1 = String(P.show).split(/(?<=\.)\s/)[0], showRest = lastW.includes(s1.replace(/\.$/, '')) ? String(P.show).slice(s1.length).trim() : P.show;   /* the last line already says it */
    if (chain && !keyOnly && !st.sol && !el.querySelector('.chain li.blank')) { box.innerHTML = `<p class="sense"><strong>Sense check.</strong> ${P.sense}</p>`; return; }   /* every step is on screen already */
    box.innerHTML = formula ? `<h4 class="solh" tabindex="-1">Worked solution</h4><ol>${(P.work || []).map(w => `<li>${w}</li>`).join('')}</ol>${showRest ? `<p>${showRest}</p>` : ''}`
      : `<h4 class="solh" tabindex="-1">Worked solution</h4><ol class="chain">${P.steps.map(s => `<li class="done"><span class="lab">${s.label}<span class="vh">:</span></span><span class="sh">${s.show}</span><span class="val">= ${val(s)}</span></li>`).join('')}</ol><p class="sense"><strong>Sense check.</strong> ${P.sense}</p>`;
  };
  let over = false; go.open = () => !over;
  const end = ok => {
    if (over) return; over = true; catchUp(); noUse(); el.closest('.u-scroll')?.tall?.(false);
    el.querySelectorAll('input, form button, .how, .markall').forEach(x => { x.disabled = true; });
    el.querySelectorAll('.judge button').forEach(x => x.setAttribute('aria-disabled', 'true'));
    solution(); go.hidden = false; ['[data-t=hint]', '[data-t=sol]', '.prec', '.hints'].forEach(q => { const x = $(q); if (x) x.hidden = true; });   /* no hints, no instructions once the problem is over */
    if (stage === 1) { const z = ST.skills[id]; if (z) z.guided = (z.guided || 0) + 1; }
    const note = done({ ok, closes: st.closes || 0, clean: ok && st.hints === 0 && st.wrong === 0 && !st.sol && (st.closes || 0) < 2, stage: Math.min(stage, 2), sol: st.sol, retries: st.wrong, hints: st.hints, intro: !!opts.newKind, shown: restate, owed: !!opts.owed, variant: P.variant, kind: P.kind, easy: !!P.easy });
    go.before(fb);   /* the verdict on the whole problem goes after the last step, beside Next */
    if (st.sol || !$('.solution .solh')) go.before($('.solution'));   /* "Worked solution below.", then the solution, then the one Next: an open scratch pad or calculator comes after them. So does a sense check that stands alone: it is read before Next */
    if (note) fb.insertAdjacentHTML('beforeend', ` <span class="note">${note}</span>`);
    fb.id = fb.id || 'fb' + Math.random().toString(36).slice(2, 8); go.setAttribute('aria-describedby', fb.id);   /* Next is read with the verdict */
    if (!st.sol && LP.readFirst(fb, [...el.querySelectorAll('.item > :is(.go, .skipdo, .stopnow)')])) return;   /* the reply first: unit.js brings it into view */
    go.focus({ preventScroll: true }); requestAnimationFrame(() => go.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
  };
  const learnOnly = !formula && stage === 0;   /* the worked example: clean does not count here */
  const rightWhy = () => '<strong>' + (learnOnly ? (st.wrong || st.hints || st.closes || st.few ? 'Right.</strong>' : 'Right on the first try.</strong>') : st.hints || st.sol ? (st.wrong ? 'Right, with a hint and on a later try.</strong>' : 'Right, with a hint.</strong>') : st.wrong ? 'Right, on a later try.</strong>' : st.closes >= 2 ? 'Right.</strong> After two close notes this does not count as clean.' : st.closes || st.few ? 'Right.</strong> Your near answer was not counted as wrong.' : 'Right on the first try.</strong>');
  const SOLB = ' A worked solution is available below.';
  const wrong = msg => { st.wrong++; say(`<strong>Not yet.</strong> ${msg} Try again.${st.wrong >= 2 ? SOLB : ''}`, true); if (st.wrong >= 2) $('[data-t=sol]').hidden = false; };
  const CLOSE = 'Close: that is the answer rounded. Give at least 3 significant figures, and keep full precision until the last step.';
  /* a close note says what to fix, never the value: the corrected answer still counts as clean */
  const FEW = (raw, n) => `Close: ${String(raw).trim()} gives only ${n} significant figure${n === 1 ? '' : 's'}. Give at least 3, rounded from your working, and keep full precision until the last step.`;
  // checks a typed value against a target; null when right, otherwise { msg, close }
  const judgeNum = (raw, ans, tol, traps, unit, final, ctxStr, whole = final && P.whole) => {
    if (!String(raw).trim()) return { msg: 'Type a number first.', empty: true };
    raw = LP.joinGroups(raw).replace(/^\s*\(\s*([-−]?[\d.,]+)\s*\)/, '$1');   /* (341.4) is just a number */
    if (/\d\s*[*×x\/÷+^]\s*[\d(]/.test(raw) || /√|sqrt|\d\s*[²³]|\(\s*[\d.]/i.test(raw)) return { msg: 'Type the number, not the calculation: work it out with the calculator, then “Use as answer”. Not counted as wrong.', empty: true };
    if (/\d\s*e\s*[+-]?\d/i.test(raw)) return { msg: 'Type it as an ordinary number, without e notation (2.17e2 is 217). Not counted as wrong.', empty: true };
    if (!LP.nums(raw).length) return { msg: 'Type a number first.', empty: true };
    { const uc = LP.unitCheck(raw, unit);   /* a typed unit is read (K3): another unit is a mistake, named; text that is no unit is a free note */
      if (uc && uc.ask) return { msg: uc.ask + ' Not counted as wrong.', empty: true };
      if (uc && uc.wrong) return { msg: uc.wrong, unit: true }; }
    const ok = x => Math.abs(x - ans) <= tol;
    const own = (traps || []).filter(t => !LP.isSoft(t) && Math.abs(t[0] - ans) > tol), gen = COMMON(ans, unit, ctxStr ?? P.ctx).filter(([x]) => Math.abs(x - ans) > tol);
    const slip = x => LP.nearestTrap(x, own, tol) || LP.nearestTrap(x, gen, tol);
    // a point is a decimal point; "43.051" for 43,051 is asked about, never guessed
    const rd = LP.read(raw, ans, tol, x => slip((final && P.absOK) ? Math.abs(x) : x));
    if (rd.ask) return { msg: rd.ask, close: true, ...(rd.free ? { free: true } : {}) };
    const vv = (final && P.absOK) ? Math.abs(rd.v) : rd.v;
    if (whole) { const w = Number.isInteger(vv), a = Math.round(ans); if (vv === a) return null;
      const pool = l => l.filter(t => w ? Math.abs(vv - t[0]) < 0.5 : !Number.isInteger(t[0])), t = LP.nearestTrap(vv, pool(own), tol) || LP.nearestTrap(vv, pool(gen), tol);   /* 148 is not the slip 149; 4.02 is not the slip 4 */
      if (t) return { msg: t[1], trap: true };
      if (!w) return { msg: WHOLE.note, close: true, free: true, whole: true };
      const s = LP.nearestTrap(vv, (traps || []).filter(LP.isSoft), tol); return { msg: s ? s[1] : chain && !keyOnly ? 'Check this step’s calculation.' : 'Check your working.' }; }
    const digs = LP.typedDigits(raw).replace(/[.,]/g, '').replace(/^0+/, ''), sfTyped = digs.length;   /* the number's own figures: T3 = 551200 has six, not the 3 of its name */
    // cut off at the figures the learner typed (trailing zeros count): 51.0 for 51.64 is not a cut, 51.6 for 51.68 is
    const cutAt = n => { const p = 10 ** (Math.floor(Math.log10(Math.abs(ans))) - n + 1), tr = Math.trunc(ans / p) * p, rd = Math.round(ans / p) * p; return Math.abs(vv - tr) < 1e-9 * Math.max(1, Math.abs(ans)) && Math.abs(tr - rd) > 1e-12; };
    const cutHere = () => { if (sfTyped < 2 || !ans) return 0; for (let k = sfTyped; k >= 2; k--) if (/^0*$/.test(digs.slice(k)) && cutAt(k)) return k; return 0; };   // 220.0 for 220.998 and 51.0 for 51.64: the answer cut off, written with zeros
    const sf3 = Math.abs(ans) ? 0.5 * 10 ** (Math.floor(Math.log10(Math.abs(ans))) - 2) : 0;
    const fx3 = () => { const t = ans.toPrecision(3); return /e/.test(t) ? String(+t) : t; };
    /* free: a correct rounding to the figures typed only lacks figures (590 for 593.678, 0.38 for 0.380), so it is never one of the two close notes. One cut off, or with zeros added, is no such rounding */
    const asTyped = () => LP.roundedTo(raw, vv, ans) > 0 || sfTyped > 3 && Math.abs(vv - +ans.toPrecision(Math.min(sfTyped, 15))) <= 1e-9 * Math.abs(ans);
    if (final && P.limit) { const L = LP.LIMIT[P.limit], at = (k, past) => Math.abs(vv - LP.limitTo(ans, P.limit, k, past)) <= 1e-9 * Math.abs(ans), any = (ks, past) => ks.find(k => at(k, past)), over = P.limit === 'max' ? vv - ans : ans - vv, exact = Math.abs(vv - ans) <= 1e-9 * Math.abs(ans);
      const few = sfTyped < 3 && (ok(vv) || at(3)) ? (Math.abs(ans - +ans.toPrecision(Math.max(1, sfTyped))) > 1e-9 * Math.abs(ans) ? sfTyped : 0) : exact || any([3, 4, 5, 6]) || any([3, 4, 5, 6], true) ? 0 : any([2]) || any([2], true) || LP.roundedTo(raw, vv, ans) % 3;   /* 2 for 51.0 or 2900: the zeros add no figure */
      if (few) return { msg: L.few(raw, few), close: true, free: LP.sigFigs(raw) < 3 };
      if (over <= 1e-5 * Math.abs(ans) && (ok(vv) || at(3))) return null;   /* the calculator's 6 figures are never past it */
      if (over > 0 && any([3, 4, 5, 6], true)) return { msg: L.no(raw), close: true, free: true };
      if (over > 0 && ok(vv)) return chain && P.steps.length > 1 ? { msg: `${L.past} If you used rounded values from the boxes above, use their full values (the calculator keeps them; Ans is the last result).`, close: true, free: true } : { msg: `${L.past} Keep full precision until the last step.`, close: true, free: true }; }   /* values rounded on the way can end here too, so it costs nothing, and it is never right */
    if (ok(vv) && sfTyped < 3 && Math.abs(ans - +ans.toPrecision(Math.max(1, sfTyped))) > 1e-9 * Math.abs(ans) && Math.abs(ans) >= 1e-9) return { msg: FEW(raw, sfTyped) + LP.lastZero(ans), close: true, free: asTyped() };   /* 0.24 for 0.3 × 0.8 is exact */   // 44 for 43.77, and 28 for 27.996: 3 figures are asked for every time
    // how many figures this box needs: the fewest decimals whose rounding passes
    const needDp = () => { for (let d = 0; d <= 6; d++) if (Math.abs(+ans.toFixed(d) - ans) <= tol) return d; return 6; };
    const rounded = () => { const d = needDp(), r3 = Math.abs(+ans.toPrecision(3) - ans) <= tol;
      return { msg: r3 ? (sfTyped < 3 ? FEW(raw, sfTyped) + LP.lastZero(ans) : CLOSE) : Math.abs(ans) < 1.6 && Math.abs(ans) >= 1 ? `Close: that is the answer rounded. This ratio near 1 needs ${d} decimal places: small errors in it grow in the next step.` : `Close: that is the answer rounded. This box needs ${d} decimal places.`, close: true, free: asTyped() }; };
    /* a correct rounding with too few figures is never a slip or a miss, whatever else it is near: 57 for 57.4, 45 for 44.9, −0.23, and 1.05 where the box needs 4 decimals */
    if (!ok(vv)) { const few = LP.fewFigures(raw, vv, ans); if (few) return { msg: few, close: true, free: true }; if (LP.roundedTo(raw, vv, ans) === 3) return rounded(); }
    { const tr0 = slip(vv); if (tr0 && !ok(vv) && Math.abs(vv - tr0[0]) < Math.abs(vv - ans)) return { msg: tr0[1], trap: true }; }   /* 0.7000 for the λ slip 0.69999 is that slip, not a rounding */
    { const pad = [...Array(Math.max(0, sfTyped - 1)).keys()].map(k => k + 1).find(k => k < 3 && /^0+$/.test(digs.slice(k)) && Math.abs(vv - +ans.toPrecision(k)) < 1e-9 * Math.max(1, Math.abs(ans))); if (pad && !ok(vv) && Math.abs(vv - ans) > sf3 * 1.001) { const tz = (String(raw).trim().match(/0+$/) || [''])[0].length, dec = /[.,]\d*0$/.test(String(raw).trim()); return { msg: `Close: ${String(raw).trim()} is the answer rounded to ${pad} significant figure${pad > 1 ? 's' : ''}${dec ? `, with ${tz > 1 ? 'zeros' : 'a zero'} added` : `: the ${tz > 1 ? 'zeros only hold' : 'zero only holds'} the place`}. Give at least 3, rounded from your working.`, close: true }; } }   // 52.0 for 51.64
    const cutMsg = () => { const n = Math.max(3, cutHere()), fx = k => { const t = ans.toPrecision(k); return /e/.test(t) ? String(+t) : t; }, e = Math.floor(Math.log10(Math.abs(ans))), cut = k => { const p = 10 ** (e - k + 1); return (Math.trunc(ans / p) * p).toFixed(Math.max(0, k - 1 - e)); }; return cutHere() < 3 ? 'Close: that is the answer cut off (truncated) at 2 figures, not rounded. Give 3 significant figures, rounded: when the next digit is 5 or more, add 1 to the last digit you keep.' : 'Close: that is the answer cut off (truncated), not rounded: when the next digit is 5 or more, add 1 to the last digit you keep.'; };
    if (ok(vv)) return null;
    const tr = slip(vv);   // a named mistake that sits nearer the typed value than the answer does is that mistake, not a rounding
    if (tr && Math.abs(vv - tr[0]) < Math.abs(vv - ans)) return { msg: tr[1], trap: true };
    if (cutHere()) return { msg: cutMsg(), close: true, cut: true };
    const t = LP.isRounding(vv, ans) ? null : (tr && Math.abs(vv - tr[0]) <= Math.abs(vv - ans) ? tr : null);
    if (t) return { msg: t[1], trap: true };
    if (LP.isRounding(vv, ans)) return rounded();
    if (chain && P.steps && P.steps.length && P.steps[0].v !== ans && Math.abs(vv - ans) <= Math.abs(ans) * 0.01) return { msg: 'Close, but not a rounding of the answer. If you used rounded values from the boxes above, use their full values (the calculator keeps them; Ans is the last result); otherwise check this step.', close: true };
    { const s = LP.nearestTrap(vv, (traps || []).filter(LP.isSoft), tol); if (s) return { msg: s[1] }; }   /* a soft message only takes the place of the two plain misses below, and changes nothing else: a slip nearer than the answer was named above, and one farther away is not named without it either. It is no slip (trap), so later boxes do not "follow from" it */
    if (Math.abs(vv - ans) <= Math.abs(ans) * 0.03) return { msg: chain && P.steps && P.steps.length && P.steps[0].v !== ans ? 'Near, but not a rounding of the answer. Check the method of this step first, then the calculation.' : 'Near, but not a rounding of the answer. Check the method first, then the calculation.' };
    return { msg: chain && !keyOnly ? 'Check this step’s calculation.' : 'Check your working.' };   /* the unit is printed beside the box */
  };
  const miss = (m, val, box = 'f') => { if (val != null) val = LP.joinGroups(val); if (!m.close && !m.empty && val != null) { const num = parseFloat(String(val).replace(/[,\s]/g, '')), key = box + '|' + (m.trap || m.unit ? 'T:' + m.msg : isFinite(num) ? 'N:' + num : String(val).trim()), lw = st.lastWrong || '', ln = lw.startsWith(box + '|N:') ? +lw.slice(String(box).length + 3) : NaN, near = !m.trap && !m.unit && !(box === 'f' ? P.whole : isWhole(box)) && isFinite(num) && isFinite(ln) && Math.abs(num - ln) <= 0.005 * Math.abs(ln); if (st.lastWrong === key || near) return say(`<strong>${m.trap || m.unit ? 'Same mistake as before' : 'Same value as before'}.</strong> ${m.msg} Not counted again: change it, then check.`, true); st.lastWrong = key; } if (val != null) m.val = parseFloat(String(val).replace(/[,\s]/g, '')); return miss0(m); };
  const miss0 = m => m.empty ? say(m.msg, false, true) : m.close ? (m.free ? st.few = st.few || !m.whole : (st.closes = (st.closes || 0) + ((m.near ? m.near === 'same' : m.msg === st.lastClose || (m.val != null && m.val === st.lastCloseV)) ? 0 : 1), st.lastClose = m.msg, st.lastCloseV = m.val), say(`${m.msg} ${st.closes === 2 && !m.free && !learnOnly ? `This is the second close note, so this answer will not count as clean. Type ${m.cut ? 'the rounded value' : 'a corrected value'} to go on.` : `Not counted as wrong: ${m.cut ? 'type the rounded value' : 'type a corrected value'} to go on.`}`, false, true), noted()) : wrong(m.msg);   /* close notes cannot be walked to a clean answer */
  /* after a close note the focus stays in the box, its value selected: the note is a live region, and the corrected value is typed over the old one.
     same(): the boxes and the note are as that note left them, so Enter again does nothing */
  const typedNow = () => [...el.querySelectorAll('.chain li.blank input, form.final input')].map(x => x.value.trim()).join('|');
  const noted = () => { const a = document.activeElement; if (el.contains(a) && a.matches('form input')) a.select(); st.noted = [typedNow(), fb.innerHTML]; };
  const same = () => !!st.noted && !fb.hidden && st.noted[0] === typedNow() && st.noted[1] === fb.innerHTML;
  // after the number, a verdict (pass or fail): a wrong verdict costs a retry
  const noUse = () => { const u = $('.panel.calc [data-use]'); if (u) u.hidden = true; };   /* no box left for the calculator to fill */
  const verdictThen = () => {
    noUse();
    fb.hidden = true; const mk = el.querySelector('.markall'); if (mk) mk.hidden = true;
    const J = P.judge ? [].concat(P.judge) : [];
    if (!J.length) { say(rightWhy()); return end(true); }
    /* the number is right, and the page says so before it asks on: its box closes like a right step's, with "Right." under it. A screen
       reader hears that once, as the start of the question's name (no live region says it too); the first message after it takes it away */
    const j = $('.judge'), form = $('form.final'), L = P.steps[n - 1]; j.hidden = false; $('.prec').hidden = true; el.querySelector('.vh').textContent = ''; let left = J.length;
    if (form) form.outerHTML = `<div class="chain one"><div class="done"><span class="lab">${P.ask}<span class="vh">:</span></span> <span class="val">= ${val(L)}</span></div></div>`;
    j.innerHTML = '<p class="fb ok"><strong id="jqr">Right.</strong></p>' + J.map((q, n) => `<div class="jq" data-n="${n}"><p id="jq${n}"><strong>${q.q}</strong></p><div class="choices" role="group" aria-labelledby="${n ? '' : 'jqr '}jq${n}">${q.choices.map((c, k) => `<button type="button" data-j="${k}">${c}</button>`).join('')}</div></div>`).join('');
    j.querySelectorAll('.jq').forEach(box => box.querySelectorAll('button').forEach(b => b.onclick = () => {
      const q = J[+box.dataset.n];
      if (b.getAttribute('aria-disabled') === 'true') return;
      if (+b.dataset.j === q.ans) {
        box.querySelectorAll('button').forEach(x => { x.setAttribute('aria-disabled', 'true'); x.setAttribute('aria-pressed', String(x === b)); }); b.classList.add('chosen'); left--;
        if (!left) { say(st.wrong || st.hints || st.closes || st.few ? rightWhy() : `<strong>Right, ${J.length > 1 ? 'numbers and verdicts' : 'number and verdict'}.</strong>`); return end(true); }
        say('<strong>Right.</strong> Now the next verdict.'); focusIn(j.querySelector('.jq button:not([aria-disabled])'));
        return;
      }
      st.wrong++; b.setAttribute('aria-disabled', 'true'); b.classList.add('off'); b.tabIndex = -1; say(`<strong>Not that verdict.</strong> ${q.hint || 'Compare your number with 0.72: at or above passes, below fails.'}`, true);
    }));
    j.querySelector('button').focus({ preventScroll: true });
    /* on screen together: the number, "Right." and the first question with its answers; where they do not fit, from "Right." on */
    requestAnimationFrame(() => { const q = j.querySelector('.jq'), sc = j.closest('.u-scroll'); if (!sc) return q.scrollIntoView({ block: 'center', behavior: 'auto' });
      const seg = sc.querySelector('.u-seg:not([hidden])'), S = sc.getBoundingClientRect(), lo = S.top + (seg ? seg.offsetHeight : 0) + 8, hi = Math.min(S.bottom, innerHeight) - 12, end = q.getBoundingClientRect().bottom, tops = [...el.querySelectorAll('.done')].slice(-1).concat(j).map(e => e.getBoundingClientRect().top), top = tops.find(t => end - t <= hi - lo) ?? tops[1];
      if (top < lo || end > hi) sc.scrollTop += Math.min(top - lo, Math.max(end - hi, 0)); });
  };
  if (solo && formula) $('form.final').onsubmit = e => {
    e.preventDefault(); const src = $('form.final input').value.trim(); if (!src) return;
    let ok; try { ok = LP.formulaMatch(src, P.expr, P.vars); } catch (err) { const bal = (src.match(/\(/g) || []).length - (src.match(/\)/g) || []).length, open = []; [...src].forEach((c, k) => { if (c === '(') open.push(k); else if (c === ')') open.pop(); }); const rt = open.some(k => /(?:√|sqrt)\s*$/.test(src.slice(0, k)));   /* √ named only when its own bracket is the open one */
      return say(`<strong>${esc(LP.formulaHint(src, { text: `${P.ask} ${P.ctx}`, vars: P.vars, formulaHint: P.formulaHint || S.formulaHint }) || (bal > 0 ? `${bal === 1 ? 'One ( is' : bal + ' ( are'} not closed: close every bracket you open${rt ? `, also the one after ${/sqrt/.test(src) ? 'sqrt' : '√'}` : ''}.` : bal < 0 ? `There ${bal === -1 ? 'is one )' : 'are ' + -bal + ' )'} more than (: remove ${bal === -1 ? 'it' : 'them'}, or add the ( ${bal === -1 ? 'it closes' : 'they close'}.` : rt && /\)/.test(err.message) && /(?:√|sqrt)\s*[^(\s]/.test(src) ? `${/sqrt/.test(src) ? 'sqrt' : '√'} covers only what comes right after it: write ${/sqrt/.test(src) ? 'sqrt' : '√'}( … ) around everything under the root.` : err.message + '.'))}</strong>${!/Unknown symbol/.test(err.message) ? '' : ` Use only ${Object.keys(P.vars).map(LP.nameIn(`${P.ctx} ${P.ask}`)).join(', ')}, π, numbers, + − × ÷ ^ √ and brackets.`} Not counted as wrong.`, false); }   /* a free nudge looks like one, not like a miss */
    const un = ok && LP.unfinished(src, P.unfinished ?? S.unfinished, P.vars); if (un) { st.uns = (st.uns || 0) + 1; if (st.uns >= 3) $('[data-t=sol]').hidden = false; $('form.final input').focus({ preventScroll: true }); return say(un + (st.uns >= 3 ? SOLB : ''), false, true); }   /* right in value, not finished: a free note, the box stays open */
    if (ok) { say(rightWhy() + (ok === 'loose' ? ' ' + LP.LOOSE : '') + LP.vTip(src, P.vars, `${P.ctx} ${P.ask}`)); return end(true); }
    const t = (P.traps || []).find(([f]) => { try { return LP.sameFormula(src, f, P.vars); } catch (err) { return false; } });
    const F = '(?:[^\\s+\\-−*×/÷()=^]+(?:\\^\\S+)?|\\([^()]*\\))', srcN = src.replace(/÷/g, '/').replace(/×/g, '*'), br = srcN.replace(new RegExp(`/\\s*(${F}(?:\\s*[*×·]?\\s*${F})+)`), (m, d) => /^[^\s+\-−*×/÷()=^]$/.test(d) ? m : `/(${d})`);   /* 60U/πD or 60*U/pi*D, meant as 60U/(πD) */
    const top = s => s.replace(/^([^()\/]*[+\-−][^()\/]*?)\s*\/\s*(.+)$/, '($1)/$2');   /* U − Vθ₁/Cx, meant as (U − Vθ₁)/Cx */
    const fits = x => { if (x === srcN) return false; try { return !!LP.formulaMatch(x, P.expr, P.vars); } catch (err) { return false; } };
    const root = x => x.replace(/sqrt\s*/g, '√').replace(/√\s*(?!\()((?:[^\/()]|\([^()]*\))+)/g, (m0, a) => `√(${a.trim()})`);   /* √Cx²+U² meant as √(Cx²+U²) */
    const brWhich = t && !/bracket|only one term/i.test(t[1]) ? null : /(?:√|sqrt)\s*[^(\s]/.test(srcN) && (fits(root(srcN)) || fits(root(br))) ? 'root' : fits(br) ? 'bottom' : fits(top(srcN)) || fits(srcN.replace(/^([^()]*[+\-−][^()]*)\/\s*([^\/()]+)$/, '($1)/$2')) ? 'top' : fits(top(br)) ? 'both' : null;
    const sg = ((srcN.split('/')[0].match(/[+\-−]/g) || ['−']).pop()).replace('-', '−');   /* the sign just before the fraction */
    const rw = /sqrt/.test(srcN) ? 'sqrt' : '√';
    if (brWhich === 'root') return say(`<strong>Put everything under the root in brackets: ${rw}( … ).</strong> Without them, ${rw} covers only what comes right after it. Not counted as wrong.`, false);
    if (brWhich && (!t || /bracket|only one term/i.test(t[1]))) return say(`<strong>Put the whole ${brWhich === 'both' ? 'top and the whole bottom' : brWhich} of the fraction in brackets.</strong> ${brWhich === 'top' ? `Without them, a ${sg} b/c is read as a ${sg} (b/c).` : brWhich === 'bottom' ? 'Without them, a/bc is read as (a/b) × c.' : 'Without them, a − b/cd is read as a − (b/c) × d.'} Not counted as wrong.`, false);   /* notation, like an unknown symbol: a nudge, not a miss */
    const seg = brWhich || (t && !/^Brackets:/.test(t[1])) ? null : (() => {   /* one pair of brackets that makes it right: (U − Vθ₂)^2 typed U − Vθ₂^2, 2U(Vθ₂ − Vθ₁) typed 2U*Vθ₂ − Vθ₁ */
      const x = srcN, op = /[+\-−*\/^(]/, cl = /[+\-−*\/^)]/, A = new Set([0]), Z = new Set([x.length]);
      for (let k = 0; k < x.length; k++) { if (op.test(x[k])) { let m = k + 1; while (x[m] === ' ') m++; A.add(m); } if (cl.test(x[k])) { let m = k; while (m > 0 && x[m - 1] === ' ') m--; Z.add(m); } }
      const C = []; for (const a of A) for (const b of Z) { if (b <= a || (a === 0 && b === x.length)) continue; const g = x.slice(a, b); if (!/[+\-−*\/]/.test(g.replace(/^\s*[-−]/, ''))) continue; let d = 0, okb = true; for (const c of g) { if (c === '(') d++; if (c === ')' && --d < 0) { okb = false; break; } } if (okb && !d) C.push([b - a, a, b, g]); }
      C.sort((p, q) => p[0] - q[0]); for (const [, a, b, g] of C.slice(0, 60)) if (fits(x.slice(0, a) + '(' + g + ')' + x.slice(b))) return g.trim(); return null; })();
    if (seg) return say(`<strong>Brackets are missing: put ${esc(seg)} in brackets.</strong> The rest is right. Not counted as wrong.`, false);
    if (t && /^Brackets:/.test(t[1])) return say(`<strong>${t[1]}</strong> Not counted as wrong: add the brackets and check again.`, false);   /* notation, like the other bracket nudges */
    const fk = 'F|' + LP.normFormula(src).replace(/[−–]/g, '-').replace(/[\s*]/g, '').toLowerCase(); if (st.lastWrong === fk) return say(`<strong>Same formula as before.</strong> ${st.lastWhy || ''} Not counted again: change it, then check.`, true); st.lastWrong = fk; st.lastWhy = t ? t[1] : '';
    wrong(t ? t[1] : /tan\s*(?:⁻¹|-1|\^\s*-\s*1)|atan|asin|acos/.test(src) && /^tan/.test(P.ask) ? 'The box asks for tan β itself, not the angle: leave out tan⁻¹.' : lineMiss(P, S));
  };
  else if (solo) $('form.final').onsubmit = e => {
    e.preventDefault(); if (same()) return $('form.final input').focus({ preventScroll: true });
    const inp = $('form.final input'), raw = inp.value, seen = new Set((P.traps || []).map(t => t[1])), m = judgeNum(raw, P.ans, P.tol, lone ? [...(P.traps || []), ...(P.steps[n - 1].traps || []).filter(t => !seen.has(t[1]))] : P.traps, P.unit, true);
    if (!m) return verdictThen();
    /* within 1 % after several steps: values rounded on the way, a free note as in the last step's own box */
    if (lone && !P.whole && !m.empty && !m.close && !m.trap && !m.unit && LP.nums(raw).some(v => Math.abs((P.absOK ? Math.abs(v) : v) - P.ans) <= Math.abs(P.ans) * 0.01)) {
      /* once: a second one with another value counts, though its text is the same, so the answer cannot be walked to; the same value again does not */
      const vs = LP.nums(raw), was = st.nears || []; m.close = true; m.near = vs.some(v => was.includes(v)) ? 'same' : 'new'; st.nears = [...was, ...vs]; }
    miss(m, raw, lone ? n - 1 : 'f');
    if (lone && (st.wrong || (st.closes || 0) >= 2)) stepsBack(!!st.wrong || !!m.near);   // a miss, or notes that can no longer end clean
  };
  /* the steps, by name, each with its box. The answer box moves into the last one as it is (an open calculator writes into it), with its message and the focus */
  const stepsBack = find => {
    const form = $('form.final'), inp = form.querySelector('input'), val = inp.value, kept = same();
    form.insertAdjacentHTML('beforebegin', `<ol class="chain">${rows}</ol>`); chain = true; $('.item').classList.add('many');
    const li = $('.chain').lastElementChild, box = li.querySelector('input'); inp.setAttribute('aria-label', box.getAttribute('aria-label')); box.replaceWith(inp); form.remove(); li.append(fb); inp.value = val;
    if (find) { fb.insertAdjacentHTML('afterend', `<p class="stepsback">${BACK}</p>`); el.querySelector('.vh').textContent = BACK; }   // find: there is a mistake to find. Not after a note on rounding: the steps are right, and only the writing is not
    el.querySelectorAll('.chain input').forEach(x => { if (x !== inp) x.setAttribute('aria-describedby', told); });
    wireSteps(); wireRow($('.chain'));
    inp.focus({ preventScroll: true }); inp.select(); if (kept) { noted(); st.notedAt = inp; }   /* the new boxes are empty: the close note still stands for what is typed */
    /* the message at the foot of what is on screen, so the steps that came back show above it, from the first where they fit */
    const sc = fb.closest('.u-scroll'); if (!sc) return showFb(fb, inp.closest('form'));
    const seg = sc.querySelector('.u-seg:not([hidden])'), S = sc.getBoundingClientRect(), up = S.top + (seg ? seg.offsetHeight : 0) + 12 - $('.chain').getBoundingClientRect().top, foot = ($('.stepsback') || fb).getBoundingClientRect().bottom - (Math.min(S.bottom, innerHeight) - 16);
    sc.scrollTop += foot > 0 ? foot : Math.max(foot, Math.min(0, -up));
  };
  const wireSteps = () => {
  const stepTol = (s, i) => i === n - 1 ? P.tol : s.whole ? 0.01 : s.tol ? s.tol : s.tol4 ? 6e-4 : s.unit === '°' ? 0.2 : Math.max(Math.abs(s.v) * 0.01, 1e-9);   // angles to 0.2°, as final answers
  const checkStep = (f, quiet) => {
    const li = f.closest('li'), i = +li.dataset.i, s = P.steps[i], inp = f.querySelector('input');
    const last = i === n - 1;
    const upNamed = multi ? new Set() : new Set(P.steps.slice(0, i).flatMap(x => (x.traps || []).filter(t => !LP.isSoft(t)).map(t => t[1])));   // guided: the boxes above are right, so a mistake named there is not this one
    const tl = stepTol(s, i), own = (s.traps || []).filter(t => !upNamed.has(t[1]) || !P.steps.some(x => x.key)), more = last ? P.traps || [] : [];   /* a step's own slips are always named (an exam's boxes repeat an earlier box's slip, for marking them together: not where the boxes above are already right); the problem's own slips join at the last box: its value is the problem's answer */
    const gone = more.filter(t => upNamed.has(t[1])).map(t => t[0]);   /* a problem slip already named above, and any other one with the same value: never named again under another name */
    const m = judgeNum(inp.value, s.v, tl, [...own, ...more.filter(t => !upNamed.has(t[1]) && !gone.some(g => Math.abs(g - t[0]) <= tl))], s.unit ?? P.unit, last, multi ? undefined : `${s.label} ${s.show}`, isWhole(i));   /* guided: the common rpm and diameter slips only where this step uses them */   // a step with no unit ('') does not borrow the problem's unit
    if (m && !m.empty && (!m.close || m.whole || P.whole) && !last && !keyOnly && judgeNum(inp.value, P.ans, P.tol, [], P.unit, true) === null) { inp.removeAttribute('aria-invalid'); const fin = { msg: 'That is the right answer to the last step. Type this step’s own result here. Not counted as wrong.', empty: true }; miss(fin, inp.value, i); return fin; }   /* the final answer, worked out ahead */
    if (m) { if (!quiet) miss(m, inp.value, i); if (!m.close && !m.empty) inp.setAttribute('aria-invalid', 'true'); else inp.removeAttribute('aria-invalid'); return m; }   /* a free note is not an invalid entry */
    inp.removeAttribute('aria-invalid');
    close(li);
    return null;
  };
  const close = li => { const s = P.steps[+li.dataset.i]; li.classList.replace('blank', 'done'); li.querySelector('.sh').innerHTML = s.show; li.querySelector('form').outerHTML = `<span class="val">= ${val(s)}</span>`; };
  if (keyOnly) $('.markall').onclick = () => {
    if (same()) { if (!document.activeElement.matches('.chain li.blank input')) focusIn($('.chain li.blank input')); return; }   /* nothing changed: the box in use keeps the focus; from the button it goes to the first open box, on screen */
    const forms = [...el.querySelectorAll('.chain li.blank form')], res = forms.map(f => [f.closest('li').querySelector('.lab').textContent.replace(/:$/, ''), checkStep(f, true)]);
    const bad = res.filter(([, m]) => m && !m.empty), empty = res.filter(([, m]) => m && m.empty);
    el.querySelectorAll('.stepfb').forEach(x => x.remove());
    const first = bad.findIndex(([, m]) => m.trap);   // one mistake early in the chain moves later boxes: say it once, and point back to it
    if (first >= 0) { const named = new Set(); bad.forEach(([, m]) => { if (!m.trap) return; if (named.has(m.msg)) m.msg = 'This follows from the mistake above: correct that box first, then calculate this one again.'; else named.add(m.msg); }); bad.forEach(([, m], j) => { if (j > first && !m.trap && !m.close && !m.unit) m.msg = 'This may follow from the mistake above: correct that box first, then calculate this one again.'; }); }   /* a box after a named slip, with no slip of its own: most likely carried on */   // only a box whose value is that same mistake carried on
    forms.forEach((f, j) => { const m = res[j][1]; if (m && !m.empty) { const n = document.createElement('p'); n.className = 'stepfb'; n.id = 'sf' + j + Math.random().toString(36).slice(2, 6); n.textContent = m.msg.replace(/<[^>]+>/g, ''); f.after(n); f.querySelector('input').setAttribute('aria-describedby', n.id); } });   // each message also sits under its own box
    if (empty.length && !bad.length) { el.querySelector('.chain li.blank input').focus({ preventScroll: true });   /* the message goes under the first empty box */ return say(`Fill in every box first: ${empty.map(([l]) => l).join(', ')}.`, false, true); }
    if (bad.length) { if (bad.every(([, m]) => m.close)) { const free = bad.every(([, m]) => m.free); if (free) st.few = st.few || !bad.every(([, m]) => m.whole); else st.closes = (st.closes || 0) + 1; say(`${bad.every(([, m]) => m.whole) ? '' : '<strong>Close.</strong> '}The note under ${bad.length === 1 ? 'that box' : 'each of those ' + bad.length + ' boxes'} says what to fix. ${st.closes === 2 && !free ? `This is the second close note, so this answer will not count as clean. Correct ${bad.length === 1 ? 'it' : 'them'} and mark again.` : `Not counted as wrong: correct ${bad.length === 1 ? 'it' : 'them'} and mark again.`}`, false); noted(); } else { const sig = forms.map((f, j) => { const m = res[j][1], t = LP.joinGroups(f.querySelector('input').value), v = parseFloat(t.replace(/[,\s]/g, '')); return !m || m.empty || m.close ? '' : m.trap ? 'T' + j + m.msg : 'N' + j + (isFinite(v) ? v.toPrecision(3) : t); }).join('|'); const again = st.lastMark === sig; st.lastMark = sig; if (!again) st.wrong++; bad.sort((a, b) => (a[1].close ? 1 : 0) - (b[1].close ? 1 : 0)); say(`<strong>${again ? 'Same answers as before.' : 'Not yet.'}</strong>${again ? ' Not counted again: change a box, then mark again.' : ''}<br>${bad.map(([l, m]) => `<strong>${l}:</strong> ${m.msg}`).join('<br>')}<br>${bad.length === 1 ? 'Correct that box and mark again.' : 'Correct those boxes and mark again.'}${st.wrong >= 2 ? ' A worked solution is available below.' : ''}`, true); if (st.wrong >= 2) $('[data-t=sol]').hidden = false; } focusIn(el.querySelector('.chain li.blank input')); return; }
    if (!el.querySelector('.chain li.blank')) verdictThen();
  };
  el.querySelectorAll('.chain .blank form').forEach(f => f.onsubmit = e => {
    e.preventDefault();
    if (keyOnly) return $('.markall').click();
    const at = f.querySelector('input'); if (st.notedAt === at && same()) return at.focus({ preventScroll: true });
    const li = f.closest('li'), i = +li.dataset.i;
    if (checkStep(f)) { st.notedAt = at; return; }
    noBack(); fb.hidden = true; fb.innerHTML = ''; el.querySelector('.vh').textContent = `${P.steps[i].label}: right.`;   // said once, quietly, for screen readers
    if (lone && i === n - 1) el.querySelectorAll('.chain li.blank').forEach(close);   // the answer is right: the problem is finished, and the steps left open show their working
    if (!el.querySelector('.chain li.blank')) return verdictThen();
    if (multi) { el.querySelector('.chain li.blank input')?.focus(); return; }
    const nx = el.querySelector(`.chain li[data-i="${i + 1}"]`);
    if (!hideHow) nx.querySelector('.sh').innerHTML = P.steps[i + 1].show;
    nx.querySelectorAll('input, button').forEach(x => { x.disabled = false; x.removeAttribute('placeholder'); if (x.matches('input')) x.setAttribute('aria-label', x.getAttribute('aria-label').replace(/, opens after step \d+$/, '')); });
    nx.querySelector('input').focus();
  });
  };
  if (chain) wireSteps();
  const wireRow = root => {
  root.querySelectorAll('.pm').forEach(b => b.onclick = () => { const inp = b.parentElement.querySelector('input'); inp.value = /^\s*[-−]/.test(inp.value) ? inp.value.replace(/^\s*[-−]/, '') : '-' + inp.value; inp.focus(); });
  root.querySelectorAll('.how').forEach(b => b.onclick = () => { st.hints++; const i = +b.dataset.how, sh = b.parentElement; sh.innerHTML = P.steps[i].show; sh.id = sh.id || `sh${i}-${Math.random().toString(36).slice(2, 6)}`; const inp = el.querySelector(`.chain li[data-i="${i}"] input`); if (inp) { inp.setAttribute('aria-describedby', `${inp.getAttribute('aria-describedby') || ''} ${sh.id}`.trim()); inp.focus(); } });   /* the working just shown is read with its box */
  };
  wireRow(el);
  const activeInput = () => el.querySelector('.blank input:not(:disabled), form.final input');
  /* where "Use as answer" goes: the open box the learner was in last, or else the first empty one */
  let lastBox = null; const BOX = '.blank input, form.final input', inBox = e => { if (e.target.matches(BOX)) lastBox = e.target; };
  ['focusin', 'input'].forEach(t => $('.item').addEventListener(t, inBox));
  const useBox = () => { const open = [...el.querySelectorAll(BOX)].filter(x => !x.disabled && x.offsetParent); return open.includes(lastBox) ? lastBox : open.find(x => !x.value.trim()) || open[0]; };
  const padEl = $('.pad'), calcEl = $('.calc'), hintsEl = $('.hints');
  LP.escClose(el);
  el.querySelectorAll('.tool').forEach(t => t.onclick = () => {
    const k = t.dataset.t;
    if (k === 'hint') { st.hints++; if (el.closest('.u-scroll') && LP.phone()) ($('.givens') || $('.ctx')).after(hintsEl);   /* on a phone right under the question */ hintsEl.hidden = false; hintsEl.innerHTML = HINTS.slice(0, st.hints).map(h => `<li>${h}</li>`).join(''); t.textContent = st.hints >= HINTS.length ? 'No more hints' : `Hint ${st.hints + 1} of ${HINTS.length}`; if (st.hints >= HINTS.length) { t.disabled = true; const li = hintsEl.lastElementChild; li.tabIndex = -1; li.focus({ preventScroll: true }); }   /* focus never falls to the page */ requestAnimationFrame(() => hintsEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' })); return; }
    if (k === 'sol') { st.sol = true; say(`<strong>Worked solution below.</strong>${opts.review ? ' Read it, then practise this skill again from the link at the end of the review.' : ''}`, true); end(false); const h = $('.solh'); if (h) { h.focus({ preventScroll: true }); h.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } return; }   /* focus goes to the solution it announced */
    const p = k === 'pad' ? padEl : calcEl, open = p.hidden;
    p.hidden = !open; t.setAttribute('aria-expanded', String(open));
    if (!open && k === 'calc') el.closest('.u-scroll')?.tall?.(false);
    if (open) { k === 'pad' ? LP.padPanel(p, st) : LP.calcPanel(p, st, { vals: vals.map(([k, v, u, f]) => [k, v, u, f ?? sig(v, 5)]) }, null, useBox); const x = p.querySelector(k === 'calc' ? 'input' : 'textarea'); if (getComputedStyle(p).position === 'fixed') { x.focus({ preventScroll: true }); LP.seeAll(el.querySelector('.item > .ctx'), activeInput()); } else if (k === 'calc' && p.closest('.u-scroll')) { x.focus({ preventScroll: true }); requestAnimationFrame(() => LP.seePanel(p)); } else focusIn(x); }   /* a calculator that stands on the stage (unit.css) leaves the sheet to the question */
    $('.panels').classList.toggle('two', !padEl.hidden && !calcEl.hidden);
  });
  // a new item, or one the learner comes back to: its top comes into view and focus goes to the first answer box
  el.querySelectorAll('.chain input, form.final input').forEach(x => x.setAttribute('aria-describedby', told));   // each box is read with its question and the line about figures
  go.show = () => {
  window.__practice = { id, P, stage };
  el.scrollIntoView({ block: 'start', behavior: 'auto' });
  begin(el);   /* once the learner has done something here, the part opens at its problem again (openPart) */
  el.dataset.started = '1';
  document.dispatchEvent(new CustomEvent('jet:item'));   // a unit page moves the problem's picture to its stage now (unit.js, mirror), so that what follows is measured without it
  if (toQuestion(el)) return;
  const ai = activeInput() || $('.judge button:not([aria-disabled])'); if (ai) { ai.focus({ preventScroll: true }); lastBox = null;   /* the page's own focus, not the learner's choice */ if (!settle(el) && !openTop(el, ai) && ai.getBoundingClientRect().bottom > innerHeight - 8) ai.scrollIntoView({ block: 'end', behavior: 'auto' }); }   // the focused box is on screen
  };
  go.show();
  return go;
}

/* grading: the ladder and the review boxes. Returns a sentence that tells the learner what changed. */
const days = n => `${n} day${n === 1 ? '' : 's'}`;
function grade(id, r, inReview) {
  const s = sk(id), other = inReview === true && !(s.mastered && s.due <= now());   // reviewed in another tab since this one was drawn: that result stands
  s.tries++; if (r.ok) s.right++;
  if (other && s.mastered) inReview = 'extra';
  if (!(SK[id].kind !== 'formula' && r.stage === 0 && !inReview)) { s.counted = (s.counted || 0) + 1; if (r.clean) s.clean = (s.clean || 0) + 1; }   // for the unit page's results: clean answers out of those counted. A worked example is not counted (its steps are shown), nor is progress saved before this count began
  const formula = SK[id].kind === 'formula';
  let note = '';
  const faded = () => `This skill goes back to ${formula ? 'formulas with the first step or the method shown' : 'guided practice'} for a few problems. That is how review works: it finds what has faded.`;
  if (inReview === 'extra' || other) changed();
  if (other && !s.mastered) return faded();
  if (inReview === 'extra') return `Extra practice: this skill stays mastered, and its review date does not change.${r.clean ? ' That was a clean answer.' : ''}`;
  if (inReview) {
    if (r.clean) { s.recheck = null; s.box = Math.min(s.box + 1, GAPS.length - 1); note = `Still mastered. Next review in ${days(GAPS[s.box])}.`; s.last = 'held'; }
    else if (r.ok && r.retries <= 1 && !r.hints && !r.sol) { s.box = 0; s.recheck = r.kind && r.kind !== 'one' ? r.kind : null; note = `On the second try: still mastered, and it comes back tomorrow${s.recheck ? ', with the same type of problem,' : ''} to check again.`; s.last = 'helped'; }
    else { s.box = 0; s.stage = 1; s.streak = 0; s.mastered = false; s.last = 'faded'; s.recheck = null; if (r.kind && r.kind !== 'one') { if (!r.ok) s.cleanK = (s.cleanK || []).filter(k => k !== r.kind);   /* right in the end: relearning starts on it, but it stays done */ s.owed = s.owed || []; if (!s.owed.includes(r.kind)) s.owed.push(r.kind); } note = faded(); }
    s.due = now() + GAPS[Math.max(0, s.box)] * DAY;
  } else if (r.intro) {
    if (r.clean && !r.owed && r.kind && !r.easy) { s.cleanK = s.cleanK || []; if (!s.cleanK.includes(r.kind)) s.cleanK.push(r.kind); }   // a new type answered clean at its first appearance is done
    note = r.clean && r.easy ? 'Clean. This was a short problem, so it does not finish this type: you still need one clean answer on a longer problem of this type.' : r.clean ? `Clean, so this type of problem is done. It ${formula ? `had its ${r.shown ? 'method' : 'first step'} shown` : 'was guided'}, so it does not add to the count of clean answers on your own.${r.newDone && !stillToDo(id, s).length && !s.mastered ? ` Every type of problem is now done. After ${NEED - s.streak} more clean answer${NEED - s.streak === 1 ? '' : 's'} on your own, the skill is mastered.` : ''}` : `${r.owed ? 'Not yet clean.' : 'That type was new.'} It comes back ${formula ? `with ${SHOWN}` : 'guided'}: answer it clean (right on the first try, no help) to finish this type.${r.owed ? '' : ' The skill cannot be mastered before that.'}`; }
  else if (r.stage === 0) { if (r.ok) { s.stage = Math.max(1, s.stage); note = formula ? `${r.clean && r.newDone ? 'Clean, so this type of problem is done. ' : r.clean && r.easy ? 'This was a short problem, so it does not finish this type: you still need one clean answer on a longer problem of this type. ' : r.clean ? '' : 'You have met this type of problem; it needs one clean answer later. '}Next one: its first step is shown (the first line, or the method), the rest is yours.` : 'Next one: guided. The step names show the plan; “Show how” shows a step if you need it.'; } }
  else if (r.stage === 1) {
    if (r.clean) { s.stage = 2; if (!r.owed && r.kind && r.kind !== 'one' && !r.easy) { s.cleanK = s.cleanK || []; if (!s.cleanK.includes(r.kind)) s.cleanK.push(r.kind); } const unmet = kindsAll(id, s).some(k => !(s.seen || []).includes(k)); note = r.owed && r.easy ? 'Clean. This was a short problem, so it does not finish this type: you still need one clean answer on a longer problem of this type.' : r.owed ? `Clean, so this type of problem is done. Next: problems on your own${unmet ? `; when a new type of problem appears, you first do it once ${formula ? `with ${SHOWN}` : 'guided'}` : ''}.` : kindsAll(id, s).length <= 1 ? 'Clean. From now on you work on your own: three clean answers on your own master the skill.' : `Clean, so this type of problem is done. From now on you work on your own${unmet ? `; when a new type of problem appears, you first do it once ${formula ? `with ${SHOWN}` : 'guided'}` : ''}. Three clean answers on your own, with every type done clean once, master the skill.`; }
    else note = r.ok ? `Not clean yet: you ${[r.retries ? 'needed more than one try' : '', r.hints ? 'used a hint' : '', r.sol ? 'opened the worked solution' : '', r.closes >= 2 ? 'had two close notes' : ''].filter(Boolean).join(' and ') || 'did not answer it cleanly'}.${r.undone ? ' ' + 'This type of problem is no longer done: it comes back, so you can solve it cleanly once more.' : ''} One more ${formula ? `problem with ${SHOWN}` : 'guided problem'}; when you get one right on the first try with no help, you move on to problems on your own.` : 'Another guided problem next.';
  }
  else if (r.clean && r.wasMissed) note = `Clean. You had missed this problem before, so this shows the fix, but it does not add to the count: a fresh one will. The count stays at ${dots(s.streak)}.`;
  else if (r.clean && r.easy) note = `This was a short problem, so it does not add to the count. The count stays at ${dots(s.streak)}.`;
  else if (r.clean) {
    s.streak++;
    if (r.kind) { s.cleanK = s.cleanK || []; if (!s.cleanK.includes(r.kind)) s.cleanK.push(r.kind); }
    const missing = stillToDo(id, s);   // every method of the skill (and every method met) needs one clean answer
    if (s.streak >= NEED && !s.mastered && missing.length) { s.streak = NEED - 1; note = `${dots(s.streak)}. This one does not finish the skill. To master it you need one clean answer on each type of problem in it, and ${missing.length === 1 ? 'one type is' : missing.length + ' types are'} still to do. The next problem is ${missing.length === 1 ? 'that type' : 'one of them'}.`; }
    else if (s.streak >= NEED && !s.mastered) { s.mastered = true; s.box = 0; s.due = now() + GAPS[0] * DAY; note = `<strong>Skill mastered ✓</strong> ${dots(NEED)}. It comes back for review tomorrow.`; }
    else note = `${dots(s.streak)} clean answers.${r.newDone ? (missing.length ? ' This type of problem is now done.' : ` Every type of problem is now done. After ${NEED - s.streak} more clean answer${NEED - s.streak === 1 ? '' : 's'} on your own, the skill is mastered.`) : ''}`;
  }
  else if (r.ok) note = `The count stays at ${dots(s.streak)}. Only a clean answer (right on the first try, no help) adds one. ${r.kept ? 'This type of problem stays done.' : r.undone ? 'This type of problem is no longer done: it comes back, so you can solve it cleanly once more.' : (kindsAll(id, s).length <= 1 ? '' : 'This type comes back, so you can solve it cleanly once more.')}`;
  else { s.streak = 0; s.stage = 1; note = `${r.undone ? 'Because you used the worked solution, this type of problem is no longer done. ' : ''}The next one ${formula ? `has ${SHOWN}` : 'is guided'} again, then back on your own.`; }
  changed();
  return note;
}

function ladder(el, ids, opts = {}) {
  let extraId = null;   // a mastered skill opened again from the skill list
  let cur = null;
  /* the open problem of each skill: another skill's button takes it off the page as it stands (the boxes done, the misses, the hints, the
     scratch pad), and its own button puts it back, so changing skills throws nothing away and is no way past a hard problem. Until the page
     closes. A skill answered elsewhere since (another tab, Review) has moved on: it gets a new problem */
  const kept = {}; let now1 = null;
  const mark = id => { const s = sk(id); return [s.tries, s.right, s.stage, s.streak, s.mastered].join(); };
  const keep = () => { const it = el.querySelector('.item'); if (now1 && it && now1.go.open()) kept[now1.id] = { ...now1, it }; now1 = null; };
  const back = id => { const k = kept[id]; delete kept[id]; catchUp(); if (!k || k.at !== mark(id)) return false; el.replaceChildren(k.it); el.querySelector('.skillnav')?.remove(); now1 = k; addNav(id); k.go.show(); const c = k.it.querySelector('.calc:not([hidden])'); if (c && getComputedStyle(c).position !== 'fixed') { el.closest('.u-scroll')?.settled?.(); c.querySelector('input').focus({ preventScroll: true }); requestAnimationFrame(() => LP.seePanel(c)); } return true; };   /* a calculator left open has its box and its = key in view again, as when it was opened: the page no longer holds the question in place */
  const run = () => {
    const id = cur && (!sk(cur).mastered || cur === extraId) ? cur : ids.find(i => !sk(i).mastered && sk(i).last === 'faded') || ids.find(i => !sk(i).mastered);
    if (!id) { const nx = typeof opts.next === 'function' ? opts.next() : opts.next; el.innerHTML = `<div class="item doneall"><p class="ctx"><strong>All ${ids.length} skills ${opts.name ? 'in ' + opts.name + ' ' : ''}mastered.</strong> Each one comes back for review after 1, 3, 10, 30 and 60 days. To practise one again now, choose it below: it stays mastered.</p>${nx ? `<p>${[].concat(nx).map((x, j) => `<a class="btn${j ? '' : ' primary'}" href="${x.href}">${x.label}</a>`).join(' ')}</p>` : ''}</div>`; addNav(null); el.querySelector('a.btn')?.focus({ preventScroll: true }); opts.onDone?.(); return; }
    cur = id; if (back(id)) return;
    const s = sk(id), k = ids.indexOf(id);
    const meta = `<span>Skill ${k + 1} of ${ids.length}: <strong role="heading" aria-level="3">${SK[id].title}</strong></span><span class="streaklab" aria-hidden="true">Clean on your own:</span><span class="streak" role="img" aria-label="${s.streak} of ${NEED} clean answers on your own" title="Clean answers on your own">${'●'.repeat(s.streak)}${'○'.repeat(NEED - s.streak)}</span><span class="todo"${todoText(id, s) ? '' : ' hidden'}>${todoMarks(id, s)}</span><span class="todo solved"${s.tries ? '' : ' hidden'}>${solvedText(s)}</span>`;   // the per-type rule is visible from the start, with a total that does not grow
    // each skill's first on-your-own problem on a new machine is shown guided first
    const S = SK[id], formula = S.kind === 'formula';
    let P0 = null, newKind = false;
    if (s.stage === 1 && (s.owed || []).length) P0 = pickKind(S, id, Q => s.owed.includes(Q.kind), { proof: true });   // relearning starts on the method that faded, on a problem not seen lately
    if (s.stage >= 2) { P0 = fresh(S, id, { solo: true }); const miss = stillToDo(id, s); if (miss.length && s.streak >= 1 && !miss.includes(P0.kind)) P0 = pickKind(S, id, Q => miss.includes(Q.kind), { solo: true }) || P0; /* the promise "the next problem is that type" is kept */ s.seen = s.seen || []; if (P0.kind !== 'one' && !s.seen.includes(P0.kind) && (s.seen.length || formula)) newKind = true; }   /* an owed type met before comes on your own, not guided again */
    const go = item(el, id, newKind ? 1 : s.stage, r => { LASTK[id] = r.kind; { const zq = sk(id); r.wasMissed = formula && r.stage >= 2 && (zq.missV || []).includes(r.variant); if (r.clean) zq.missV = (zq.missV || []).filter(v => v !== r.variant); else if (extraId === id && r.variant) zq.missV = [...(zq.missV || []).filter(v => v !== r.variant), r.variant].slice(-6); }   /* a formula missed before, now right: practice, not proof. A number problem has fresh numbers every time, so it is never the same one */ if (r.kind && r.kind !== 'one' && extraId !== id && formula && r.stage === 0) { const z0 = sk(id); z0.seen = z0.seen || []; if (!z0.seen.includes(r.kind)) z0.seen.push(r.kind); }   /* a “Your turn” meets its type, clean or not */
      if (r.kind && r.kind !== 'one' && extraId !== id && (r.intro || r.stage >= 1 || (formula && r.stage === 0 && r.clean))) {   /* a formula's “Your turn” has its first line given, as a guided one */ const zs = sk(id); zs.seen = zs.seen || []; zs.owed = zs.owed || []; zs.cleanK = zs.cleanK || []; if (!r.intro || r.clean) { if (!zs.seen.includes(r.kind)) zs.seen.push(r.kind); }
        if (r.clean && !r.easy) { r.newDone = !zs.cleanK.includes(r.kind); if (r.newDone) zs.cleanK.push(r.kind); zs.owed = zs.owed.filter(k => k !== r.kind); }
        else if (!r.clean) { zs.missV = [...(zs.missV || []).filter(v => v !== r.variant), r.variant].slice(-6); r.kept = r.ok && zs.cleanK.includes(r.kind); r.undone = !r.kept && zs.cleanK.includes(r.kind); if (!r.kept) { if (!zs.owed.includes(r.kind)) zs.owed.push(r.kind); zs.cleanK = zs.cleanK.filter(k => k !== r.kind); } } }   // one rule for a type: a clean answer, guided or on your own, completes it; any other answer makes it owed; a type already done is only taken back by an answer that was not right in the end
      const had = sk(id).mastered; let note = grade(id, r, extraId === id ? 'extra' : false); const z = sk(id); showLeft(el, id);
      if (z.mastered && !had) { const nx = ids.find(i => !sk(i).mastered && sk(i).last === 'faded') || ids.find(i => !sk(i).mastered), g = el.querySelector('.item > .go');   /* mastered: what comes next, by name (kit/DESIGN.md §13) */
        if (nx) { g.textContent = `Next skill: ${SK[nx].short || SK[nx].title.replace(/ \(.*\)$/, '')}`; if (!SK[ids[0]].depth && document.getElementById('do')) g.insertAdjacentHTML('afterend', '<a class="btn skipdo" href="#do">Skip to the design task</a>'); }
        if (saved()) { note += ' This is a good place to stop for today: your progress is saved.'; g.insertAdjacentHTML('afterend', '<a class="btn stopnow" href="#">Stop for today</a>'); } }   /* second in the row; leads to the unit's home */
      const sp = el.querySelector('.streak'), td = el.querySelector('.todo'); if (sp) { sp.textContent = '●'.repeat(z.streak) + '○'.repeat(NEED - z.streak); sp.setAttribute('aria-label', `${z.streak} of ${NEED} clean answers on your own`); } if (td) { const t = todoText(id, z); td.innerHTML = todoMarks(id, z); td.hidden = !t; } const sv = el.querySelector('.solved'); if (sv) { sv.textContent = solvedText(z); sv.hidden = false; } return note; }, meta, { P: P0, newKind, owed: !!P0 && (newKind || s.stage === 1) && (s.owed || []).includes(P0.kind), same: !!P0 && LASTK[id] === P0.kind, repeat: !!P0 && !newKind && s.stage >= 2 && (s.owed || []).includes(P0.kind) });
    now1 = { id, go, at: mark(id) }; addNav(id); showLeft(el, id);
    go.onclick = run;
  };
  // any skill, in any order
  const addNav = id => {
    const nav = document.createElement('nav'); nav.className = 'skillnav'; nav.setAttribute('aria-label', SK[ids[0]].depth ? 'Choose an exam-depth skill' : 'Choose a skill');
    nav.innerHTML = `<span>Jump to skill:</span>${ids.map((x, j) => `<button type="button" data-s="${x}" aria-current="${x === id}" aria-label="Skill ${j + 1}: ${esc(SK[x].title)}${sk(x).mastered ? ', mastered' : ''}" title="${esc(SK[x].title)}">${SK[ids[0]].depth ? 'Exam ' : ''}${j + 1} · ${esc(SK[x].short || SK[x].title.replace(/ \(.*\)$/, ''))}${sk(x).mastered ? ' ✓' : ''}</button>`).join('')}`;
    el.querySelector('.item').appendChild(nav);
    nav.querySelectorAll('button').forEach(b => b.onclick = () => { keep(); cur = b.dataset.s; extraId = sk(cur).mastered ? cur : null; run(); });   // a mastered skill can be practised again without losing it
  };
  run();
}

/* a skill no unit practises any more (course.js, old) is never asked in Review, nor counted */
const isOld = id => !!(window.JetCourse && window.JetCourse.isOld && window.JetCourse.isOld(id)), asks = id => !!SK[id] && !isOld(id);
/* the next spaced review among the mastered skills (of ids, if given), or null: { days, n, text: 'tomorrow, 2 skills' } (K3:
   a unit page shows its "Next review" line only when this gives a date) */
const nextReview = ids => { const ds = Object.entries(ST.skills).filter(([id, s]) => asks(id) && (!ids || ids.includes(id)) && s.mastered && s.due).map(([, s]) => Math.max(1, Math.round((s.due - now()) / DAY))); if (!ds.length) return null; const d = Math.min(...ds), n = ds.filter(x => x === d).length; return { days: d, n, text: `${d === 1 ? 'tomorrow' : 'in ' + d + ' days'}, ${n} skill${n > 1 ? 's' : ''}` }; };
/* due now, whatever unit it belongs to: the hub's "N to review". dueList: the ones this page can ask */
const dueAll = () => Object.keys(ST.skills).filter(id => (SK[id] || (window.JetCourse && window.JetCourse.unitOfSkill(id))) && !isOld(id) && ST.skills[id].mastered && (ST.skills[id].due || 0) <= now());
const dueList = () => Object.keys(ST.skills).filter(id => asks(id) && ST.skills[id].mastered && ST.skills[id].due <= now());
function review(el, opts = {}) {
  const q = shuffle(dueList()).slice(0, opts.max || 8); let k = 0;
  const log = [];
  const run = () => {
    if (k >= q.length) {
      const next = Object.entries(ST.skills).filter(([id, s]) => s.mastered && !isOld(id)).map(([, s]) => s.due).sort((a, b) => a - b)[0];
      const faded = log.filter(([, r]) => r === 'faded').map(([id]) => id), held = log.filter(([, r]) => r === 'held').map(([id]) => SK[id].title), helped = log.filter(([, r]) => r === 'helped').map(([id]) => SK[id].title);
      const unitLink = id => opts.units && opts.units[SK[id].unit] ? `<a href="${opts.units[SK[id].unit]}">${SK[id].title}</a> (${SK[id].unit})` : SK[id].title;
      el.innerHTML = `<div class="item doneall"><p class="ctx" tabindex="-1">${q.length ? `<strong>Review done: ${q.length} item${q.length > 1 ? 's' : ''}.</strong> ${held.length ? `Still remembered, right on the first try: ${held.join(', ')}. ` : ''}${helped.length ? `Right on the second try, back tomorrow: ${helped.join(', ')}. ` : ''}${faded.length ? `Faded, back to practice with help: ${faded.map(unitLink).join(', ')}. ` : ''}` : '<strong>Nothing due.</strong> '}${next ? `Next review in ${days(Math.max(1, Math.round((next - now()) / DAY)))}.` : 'Master a skill and it will come back here.'}</p>${faded.length && opts.units && opts.units[SK[faded[0]].unit] ? `<p><a class="btn primary" href="${opts.units[SK[faded[0]].unit]}">Practise ${SK[faded[0]].title} now ›</a></p>` : ''}${opts.back ? `<p><a class="btn" href="${opts.back.href}">${opts.back.label}</a></p>` : ''}</div>`;
      el.querySelector('.ctx').focus();
      opts.onDone?.(); return;
    }
    const id = q[k];
    // mixed and unlabelled: choosing the method is part of the review
    const z = sk(id), S = SK[id]; let P = null;
    if (z.recheck) P = pickKind(S, id, Q => Q.kind === z.recheck, { solo: true });   // yesterday's second-try type, on a new problem
    const go = item(el, id, 2, r => { const note = grade(id, r, true); log.push([id, sk(id).last]); return note; }, `<h2 class="rv">Review ${k + 1} of ${q.length}</h2>`, P ? { review: true, P } : { review: true });
    go.onclick = () => { k++; run(); };
  };
  run();
}

function check(el, ids, opts = {}) {
  let k = 0; const missed = [], mark = () => { ST.done[opts.key || 'check'] = true; changed(); };
  const run = () => {
    if (k >= ids.length) {
      if (!ids.length) mark();
      el.innerHTML = `<div class="item doneall"><p class="ctx" tabindex="-1">${missed.length ? `<strong>Right on the first try: ${ids.length - missed.length} of ${ids.length}.</strong> The others needed a hint, another try or a worked solution. To refresh them, look back at: ${missed.map(id => SK[id].back ? `<a href="${SK[id].back}">${SK[id].title}</a>` : SK[id].title).join(', ')}.` : `<strong>All ${ids.length} right on the first try.</strong> You have what this unit builds on.`}</p>${opts.next ? `<p><a class="btn primary" href="${opts.next.href}">${opts.next.label}</a></p>` : ''}</div>`;
      el.querySelector('.ctx').focus();
      opts.onDone?.(missed); return;
    }
    const id = ids[k];
    const go = item(el, id, 2, r => { if (!r.ok || !r.clean) missed.push(id); if (k === ids.length - 1) mark(); /* done with the last answer: a learner who leaves here has done it */ }, `<span>Check ${k + 1} of ${ids.length} · <strong role="heading" aria-level="3">${SK[id].title}</strong></span>`);
    go.onclick = () => { k++; run(); };
  };
  run();
}

/* a design task: predict first (the model stays hidden), then test on the live model, then answer and explain */
function design(el, c) {
  el.innerHTML = `<div class="item design">
    <p class="ctx">${c.brief}</p>
    <form class="num-row predict"><label>${c.predict || 'Your prediction'} =</label> <input inputmode="decimal" aria-label="Your prediction in ${esc(c.unit)}" aria-describedby="dfbp"> <span>${c.unit}</span> <button class="btn primary" type="submit">Save my prediction</button></form>
    <p class="fbp" id="dfbp" aria-live="polite"></p>
    <div class="model" hidden>
      <div class="slider"><label for="dsl">${c.slider.label}</label> <button type="button" class="mini" data-d="-10" aria-label="${10 * c.slider.step} ${c.slider.unit} slower">−${10 * c.slider.step}</button><button type="button" class="mini" data-d="-1" aria-label="${c.slider.step} ${c.slider.unit} slower">−${c.slider.step}</button><input id="dsl" type="range" min="${c.slider.min}" max="${c.slider.max}" step="${c.slider.step}" value="${c.slider.value}"><button type="button" class="mini" data-d="1" aria-label="${c.slider.step} ${c.slider.unit} faster">+${c.slider.step}</button><button type="button" class="mini" data-d="10" aria-label="${10 * c.slider.step} ${c.slider.unit} faster">+${10 * c.slider.step}</button> <output for="dsl"></output><span class="live" aria-hidden="true"></span></div>
      <div class="dz"><div class="dpic"></div><div class="dread"></div></div>
      <p class="sum" aria-live="polite"></p>
      <form class="num-row final"><label>${c.ask} =</label> <input inputmode="decimal" aria-label="${esc(c.ask)} in ${esc(c.unit)}" aria-describedby="dfb"> <span>${c.unit}</span> <button class="btn primary" type="submit">Check</button></form>
      <p class="fb" id="dfb" hidden aria-live="polite"></p>
      <div class="whyq" hidden></div>
    </div>
  </div>`;
  const $ = s => el.querySelector(s), rng = $('input[type=range]'), out = $('output'), fb = $('.fb');
  let pred = null, sumT = 0;
  rng.addEventListener('keydown', e => { if (e.key !== 'PageUp' && e.key !== 'PageDown') return; e.preventDefault(); rng.value = Math.min(+rng.max, Math.max(+rng.min, +rng.value + (e.key === 'PageUp' ? 10 : -10) * c.slider.step)); rng.dispatchEvent(new Event('input', { bubbles: true })); });   /* Page keys: 10 steps, as the −100/+100 buttons */
  const draw = () => {
    const x = +rng.value, m = c.model(x), txt = `${LP.f(x)} ${c.slider.unit}`;
    out.textContent = txt; rng.setAttribute('aria-valuetext', `${txt}: ${m.summary || ''}`); $('.live').textContent = m.short || '';
    $('.dpic').innerHTML = m.svg; $('.dread').innerHTML = m.rows.map(([k, v, u, ok]) => `<div class="rd ${ok === undefined ? '' : ok ? 'ok' : 'no'}"><span>${k}</span><strong>${v}</strong> ${u}</div>`).join('');
    clearTimeout(sumT); sumT = setTimeout(() => { if (document.activeElement !== rng) $('.sum').textContent = `${txt}: ${m.summary || ''}`; }, 600);   // the slider already speaks its value text
  };
  // the usual reading only: a point is a decimal point, "2,280" is a thousands comma, "2,4" is a decimal comma
  const usual = raw => { const r = LP.nums(raw); if (!r.length) return NaN; return /,\d{3}(?!\d)/.test(raw) && !/\./.test(raw) ? Math.max(...r) : r[0]; };
  const tooSmall = (raw, v) => v < c.slider.min / 2 ? `“${esc(raw.trim())}” reads as ${+v.toPrecision(4)} ${c.unit}. Type the whole speed in ${c.unit}, for example ${Math.round(c.slider.value)}.` : '';
  $('form.predict').onsubmit = e => {
    e.preventDefault(); const raw = $('form.predict input').value, v = usual(raw);
    if (!Number.isFinite(v)) { $('.fbp').textContent = 'Type a number first: your best estimate is fine.'; return; }
    if (tooSmall(raw, v)) { $('.fbp').innerHTML = tooSmall(raw, v); return; }
    if (c.maxPredict && v > c.maxPredict) { $('.fbp').innerHTML = c.tooHigh; return; }
    pred = v; $('form.predict').querySelectorAll('input, button').forEach(x => { x.disabled = true; });
    $('.fbp').innerHTML = `<strong>Prediction saved: ${LP.f(v)} ${c.unit}.</strong> ${c.afterPredict || 'Now test it on the model.'}`;
    $('.model').hidden = false; draw(); focusIn(rng);
  };
  rng.oninput = draw; $('.dpic').model = { at: x => c.model(x).svg, min: +rng.min, max: +rng.max };   // a unit page frames its stage for the whole range (unit.js)
  try { $('.dpic').innerHTML = c.model(+rng.value, true).svg; } catch (e) { /* the model draws once the prediction is saved */ }   // a unit page's stage shows the model from the start (§13); on the sheet it stays hidden until the prediction
  el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { rng.value = +rng.value + b.dataset.d * c.slider.step; draw(); });
  $('form.final').onsubmit = e => {
    e.preventDefault(); const raw = $('form.final input').value, v = usual(raw);
    fb.hidden = false; requestAnimationFrame(() => fb.scrollIntoView({ block: 'nearest', behavior: 'auto' }));   // every message, not only the verdict, lands in the window
    fb.classList.remove('bad', 'ok');
    if (!Number.isFinite(v)) { fb.textContent = 'Type a number first.'; return; }
    { const uc = LP.unitCheck(raw, c.unit); if (uc) { fb.classList.toggle('bad', !uc.ask); fb.innerHTML = uc.ask ? uc.ask + ' Not counted as wrong.' : `<strong>Not yet.</strong> ${uc.wrong}`; return; } }   /* a typed unit is read (K3) */
    if (tooSmall(raw, v)) { fb.innerHTML = tooSmall(raw, v); return; }
    if (v >= c.lo && v <= c.hi) {
      fb.classList.remove('bad');
      const off = pred - c.answer, pnote = Math.abs(off) <= 50 ? `Your prediction, ${LP.f(pred)} ${c.unit}, was within 50 ${c.unit}: well reasoned.` : `Your prediction was ${LP.f(pred)} ${c.unit}, ${LP.f(Math.abs(off))} ${c.unit} ${off > 0 ? 'too fast' : 'too slow'}.`;
      fb.innerHTML = `<strong>Right.</strong> ${pnote}`; fb.classList.add('good', 'ok');
      rng.value = Math.min(+rng.max, Math.max(+rng.min, v)); draw();   // the model shows the speed you answered with
      $('form.final').querySelectorAll('input, button').forEach(x => { x.disabled = true; });
      const w = $('.whyq'); w.hidden = false;
      w.innerHTML = `<p id="whyq"><strong>${c.explain.q}</strong></p><div class="choices judge" role="group" aria-labelledby="whyq">${c.explain.choices.map((t, k) => `<button type="button" data-k="${k}">${t}</button>`).join('')}</div><p class="fbw" aria-live="polite"></p>`;
      w.querySelectorAll('button').forEach(b => b.onclick = () => {
        if (b.getAttribute('aria-disabled') === 'true') return;
        if (+b.dataset.k !== c.explain.ans) { b.setAttribute('aria-disabled', 'true'); b.classList.add('off'); b.tabIndex = -1; w.querySelector('.fbw').className = 'fbw fb bad'; w.querySelector('.fbw').innerHTML = `<strong>Not that one.</strong> ${(c.explain.whyNot || [])[+b.dataset.k] || ''}`; requestAnimationFrame(() => w.querySelector('.fbw').scrollIntoView({ block: 'nearest', behavior: 'auto' })); return; }   /* the pressed choice keeps the focus, and the reply is in view */
        w.querySelectorAll('button').forEach(x => { x.setAttribute('aria-disabled', 'true'); x.setAttribute('aria-pressed', String(x === b)); if (x !== b) x.tabIndex = -1; }); b.classList.add('chosen');
        const off2 = pred - c.answer;
        w.querySelector('.fbw').className = 'fbw fb ok'; w.querySelector('.fbw').innerHTML = `<strong>Yes.</strong>${Math.abs(off2) > 50 ? ' ' + (off2 < 0 ? (c.predictLow || '') : (c.predictHigh || '')) : ''}<br><br>${c.why}`;
        ST.done[c.key] = true; changed(); requestAnimationFrame(() => w.querySelector('.fbw').scrollIntoView({ block: 'nearest', behavior: 'auto' }));
        if (c.end) { const e = document.createElement('div'); e.className = 'endcard'; e.innerHTML = c.end(); w.after(e); const a = e.querySelector('a, button'); if (a) setTimeout(() => { a.focus({ preventScroll: true }); const f = w.querySelector('.fbw'), top = f.getBoundingClientRect().top, bot = e.getBoundingClientRect().bottom; if (bot - top <= innerHeight - 16) scrollBy(0, (top + bot) / 2 - innerHeight / 2); else f.scrollIntoView({ block: 'start', behavior: 'auto' }); }, 50);   /* “Yes.” and the end card together, read from the top */ else b.focus({ preventScroll: true }); } else b.focus({ preventScroll: true });   // focus follows the answer: to what comes next   // what next, and when to come back
      });
      focusIn(w.querySelector('button'));
    } else { fb.classList.add('bad'); fb.innerHTML = `<strong>Not yet.</strong> ${v < c.lo ? c.low : c.high}`; rng.value = Math.min(+rng.max, Math.max(+rng.min, v)); draw(); }   // the picture shows the number the text is about
    requestAnimationFrame(() => fb.scrollIntoView({ block: 'nearest', behavior: 'auto' }));   // the answer, right or not, never lands below the window
  };
  focusIn($('form.predict input'));
}

/* "Reset my progress for all units" (#reset, drawn by each unit's page). The first press only opens a separate confirm button
   after it, so Enter twice, a held Enter or a double click never wipes anything; when focus leaves the two, the confirm button
   goes. Handled here, before the page's own click handler, so every unit has it without a change of its own. */
const resetAll = () => { ST = { skills: {}, done: {} }; changed({ replace: true }); };   // replace: a save merges, and a merge would bring everything back
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('#reset'); if (!b) return;
  e.preventDefault(); e.stopImmediatePropagation();
  if (document.getElementById('reset-yes')) return;
  const y = document.createElement('button'); y.type = 'button'; y.id = 'reset-yes'; y.className = b.className; y.textContent = 'Wipe all progress';
  b.after(' ', y); b.setAttribute('aria-expanded', 'true'); b.setAttribute('aria-controls', y.id); b.focus({ preventScroll: true });   // Safari does not focus a clicked button
  const put = () => { b.removeEventListener('focusout', left); y.removeEventListener('focusout', left); y.remove(); b.setAttribute('aria-expanded', 'false'); b.removeAttribute('aria-controls'); };
  const left = ev => { if (ev.relatedTarget !== b && ev.relatedTarget !== y) put(); };
  b.addEventListener('focusout', left); y.addEventListener('focusout', left);
  y.addEventListener('mousedown', ev => ev.preventDefault());   // pressing it moves no focus, so it is still there for the click
  y.onclick = () => { resetAll(); location.reload(); };
}, true);

window.JetPractice = { toQuestion, settle: openPart,
  ladder, review, check, design,
  state: () => ST, skill: sk, ring, due: dueAll, nextReview, types: id => { const s = sk(id), all = kindsAll(id, s).length; return { all, done: all - stillToDo(id, s).length }; }, on: f => listeners.add(f),
  mark: k => { ST.done[k] = true; changed(); },
  reset: resetAll
};
})();
