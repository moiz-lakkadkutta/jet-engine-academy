/* Jet Engine Academy · narrated lesson player (wave 1; moves to kit/lesson/ once the owner decides plan §7).
   A lesson page loads, in order: kit/ui/tokens.css, kit/reference/reference.js, player.css, player.js, then its lesson.js.
   lesson.js sets window.LESSON = { id, title, tag, chapters, steps, sources, recap, next, back } using the helpers in window.LP.
   Plan and rules: docs/plans/narrated-lessons.md.

   Step fields
     ch      chapter index
     eq      [leftItems, rightItems]   item: "key|text|class" (class v=variable, o=operator, u=unit, n=number) or LP.fr(num, den)
     hl, st  keys to highlight / cross out
     picNarrow  the same moment drawn for a phone (under 600 px, or a window under 440 px high; unit pages only): short and wide, only what the line is about; same data-stage, data-k and
             data-at contract as pic. Leave it out when pic already reads well there.
     eqDone  the board once the step's question is answered (right, or with the worked solution): "β₂ = ?" becomes "β₂ = 57.5°".
             It is never drawn, nor put in the page for a screen reader, before the answer; it is there again when the learner
             comes back to the answered step. A question step whose eq asks "?" must have one (check.mjs EQDONE_MISSING).
     scale   tilt in degrees for the balance picture (with pans: [left, right]); omit to hide it
     pic     SVG markup for the picture slot (omit to hide it)
     card    { kick, title, big, body, src } a real-event or headline card
     say     narration (also the caption). Speech-only fixes live in SPEAK below.
     tone    optional emotion tags for the recorded voice only, never shown: 'warmly' (the line) or ['warmly', null, 'curious'] (per sentence)
     more    the longer explanation for "Explain again"; on a step with a question it opens after the answer (before it: the first hint)
     ask     { q, choices, ans, lines?, guess?, why }          choice (one retry) or guess (never marked)
             { q, num, tol, unit, placeholder, vals, hints, traps, why }   number
             { q, expr, vars: {name: [lo, hi]}, hints, traps, why }        formula, checked at random points
             traps: [[wrongValue or wrongFormula, message], ...]; vals: [[name, value, unit], ...] become calculator chips.
   v2 lessons (plan rule 10) also declare calc (named values), lit (allowed literal numbers), asserts ([[claim, bool]])
   and referee ([[calcKey, modelKey, relTol]]); check.mjs enforces them. */
(function () {
'use strict';
const LP = window.LP = {
  fr: (num, den) => ({ f: [num, den] }),
  f: (x, d = 0) => x.toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d }),
  ref: k => window.JetRef.get(k)
};
// spoken forms: captions keep the written form
const SPEAK = [
  [/([rU][₁₂]?)(Vθ)/g, '$1 times $2'],
  [/ω\s*\(/g, 'omega times ('],
  [/W₂\/W₁|W2\/W1/g, 'W 2 over W 1'], [/V₃\/V₂/g, 'V 3 over V 2'], [/P\/ṁ/g, 'P over m dot'], [/J\/kJ\b/g, 'joules per kilojoule'],
  [/ESN 011/g, 'E S N zero one one'], [/\brpm\b/g, 'r p m'], [/m\/s\b/g, 'metres per second'], [/km\/h\b/g, 'kilometres per hour'],
  [/kg\/s\b/g, 'kilograms per second'], [/lb\/h\b/g, 'pounds per hour'], [/kg\/L\b/g, 'kilograms per litre'], [/lb\/L\b/g, 'pounds per litre'],
  [/kJ\/kg\b/g, 'kilojoules per kilogram'], [/J\/kg\b/g, 'joules per kilogram'], [/\bMW\b/g, 'megawatts'], [/\bkW\b/g, 'kilowatts'], [/\bkN\b/g, 'kilonewtons'], [/\blbf\b/g, 'pounds-force'], [/lb\/kg\b/g, 'pounds per kilogram'], [/s\/h\b/g, 'seconds per hour'], [/s\/min\b/g, 'seconds per minute'],
  [/(\d) L\b/g, '$1 litres'], [/\bkg\b/g, 'kilograms'], [/\blb\b/g, 'pounds'],
  [/(\d),(\d{3})/g, '$1$2'], [/π/g, ' pi '], [/×/g, ' times '], [/÷/g, ' divided by '], [/=/g, ' equals '], [/°/g, ' degrees'], [/\btan⁻¹/g, 'inverse tan of'],
  [/Δh₀/g, 'delta h zero'], [/ṁ/g, 'm dot'], [/ω/g, 'omega'], [/θ/g, ' theta '], [/β/g, 'beta '], [/α/g, 'alpha '], [/ψ/g, 'psi'], [/σ/g, 'sigma'], [/ρ/g, 'rho'],
  [/₀/g, ' zero '], [/₁/g, ' 1 '], [/₂/g, ' 2 '], [/₃/g, ' 3 '], [/φ/g, 'phi'], [/m²\/s²/g, 'metres squared per second squared'], [/ − /g, ' minus '], [/−(?=\d)/g, 'minus '], [/\bCx\b/g, 'C x'],
  [/(\w)\/(\w)/g, '$1 over $2'], [/ {2,}/g, ' ']
];
const spoken = t => SPEAK.reduce((s, [a, b]) => s.replace(a, b), t);
/* what the browser's own voice says (Explain again, replies, a line without a recording) and what the symbol keys are called: SPEAK with the units and
   signs it lacks. A table of its own, because the name of every recorded clip is made from SPEAK's words (docs/lessons/voice/build-voice.mjs): a rule
   added to SPEAK would orphan the recordings. BEFORE holds whole units, longest first, and signs SPEAK would tear apart; AFTER holds what is left */
const BEFORE = [
  [/<[^>]+>/g, ''], [/\bkJ\/\(kg[·⋅]K\)/g, 'kilojoules per kilogram kelvin'], [/\bJ\/\(kg[·⋅]K\)/g, 'joules per kilogram kelvin'], [/\bg\/\(kN[·⋅]s\)/g, 'grams per kilonewton second'], [/\bmg\/\(N[·⋅]s\)/g, 'milligrams per newton second'], [/\blb\/\(lbf[·⋅]h\)/g, 'pounds per hour per pound-force'],
  [/\bMJ\/kg\b/g, 'megajoules per kilogram'], [/\bkJ\/s\b/g, 'kilojoules per second'], [/\bJ\/s\b/g, 'joules per second'], [/\bkJ\/K\b/g, 'kilojoules per kelvin'], [/\bJ\/K\b/g, 'joules per kelvin'], [/\bkW\/K\b/g, 'kilowatts per kelvin'], [/\bW\/K\b/g, 'watts per kelvin'], [/\bkg\/m³/g, 'kilograms per cubic metre'], [/\bN\/m²/g, 'newtons per square metre'], [/\bN\/\(kg\/s\)/g, 'newtons per kilogram per second'], [/\bm³\/s\b/g, 'cubic metres per second'], [/\brad\/s\b/g, 'radians per second'], [/\brev\/min\b/g, 'revolutions per minute'], [/\brev\/s\b/g, 'revolutions per second'], [/\bL\/h\b/g, 'litres per hour'],
  [/\bN[·⋅]m\b/g, 'newton metres'], [/m²\/s²/g, 'metres squared per second squared'], [/m\/s²/g, 'metres per second squared'], [/(\d) ?m²/g, '$1 square metres'], [/(\d) ?m³/g, '$1 cubic metres'], [/\bJ\/kJ\b/g, 'joules per kilojoule'], [/\bMJ\b/g, 'megajoules'], [/\bkJ\b(?!\/)/g, 'kilojoules'], [/\bkPa\b/g, 'kilopascals'], [/\bMPa\b/g, 'megapascals'], [/(\d) Pa\b/g, '$1 pascals'], [/(\d) K\b(?!\/)/g, '$1 kelvin'], [/(\d) N\b(?!\/)/g, '$1 newtons'], [/(\d) J\b(?!\/)/g, '$1 joules'], [/(\d) W\b(?!\/)/g, '$1 watts'],
  [/\b(each|every|per|a|one) kg\/s\b/g, '$1 kilogram per second'], [/\b(each|every|per|a|one) lb\/h\b/g, '$1 pound per hour'], [/\b(each|every|per|a|one) kg\b(?!\/)/g, '$1 kilogram'], [/\b(each|every|per|a|one) lb\b(?!\/)/g, '$1 pound'], [/(\d) %/g, '$1 percent'],
  [/√\s*\(/g, 'the square root of ('], [/√/g, 'the square root of '], [/²/g, ' squared'], [/³/g, ' cubed'], [/⁻¹/g, ' to the power minus 1'], [/½/g, 'one half '],
  [/ΔT\b/g, 'delta T'], [/Δ(?!h₀)/g, 'delta '], [/γ/g, 'gamma'], [/η/g, 'eta'], [/τ/g, 'tau'], [/λ/g, 'lambda'], [/μ/g, 'mu'], [/ε/g, 'epsilon'], [/ψ(?=[A-Z])/g, 'psi '], [/≈/g, ' is about '], [/≤/g, ' is at most '], [/≥/g, ' is at least ']
];
const AFTER = [
  [/\b(gamma|eta|tau|psi|phi|omega|theta|rho|sigma|beta|alpha) \( ?\1 ?\)/g, '$1'], [/₄/g, ' 4 '], [/₅/g, ' 5 '], [/₆/g, ' 6 '], [/₇/g, ' 7 '], [/₈/g, ' 8 '], [/₉/g, ' 9 '], [/\s*[·⋅]\s*/g, ' times '], [/−/g, ' minus '], [/\^/g, ' to the power '],
  [/([\w)])\s*\/\s*(?=[\w(])/g, '$1 over '], [/ +([,.;:!?)])/g, '$1'], [/\( +/g, '('], [/ {2,}/g, ' ']
];
const aloud = t => AFTER.reduce((s, [a, b]) => s.replace(a, b), spoken(BEFORE.reduce((s, [a, b]) => s.replace(a, b), String(t))));
const sentences = t => t.split(/(?<=[.!?])\s+(?=[A-Z0-9"'(])/).map(x => x.trim()).filter(Boolean);
/* a board term as a screen reader says it: no markup */
LP.boardText = t => t.replace(/<sup>(.*?)<\/sup>/g, ' to the power $1').replace(/<sub>(.*?)<\/sub>/g, ' $1').replace(/<\/?[a-z][^>]*>/gi, '');
LP.aloud = aloud; LP.spoken = spoken; LP.sentences = sentences;   // check.mjs counts a step's sentences against its picture cues; docs/lessons/voice/build-voice.mjs makes one clip per spoken sentence
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- calculator: recursive-descent parser, never eval; trig in degrees ---------- */
function calcEval(src, ans, vars, known) {
  // numbers typed in ways that could mean two things are refused, not guessed: a wrong number shown without a word is worse than a question
  let raw = LP.joinGroups(src).replace(/[\u202f\u00a0]/g, ' ');   // 1 000 is read as the answer boxes read it
  let bad;
  if ((bad = raw.match(/\d\s+\d/))) throw Error('Remove the space inside the number (type 1000, not 1 000)');
  if ((bad = raw.match(/\d[\d.,]*(?:\s+,\s*|,\s+)\d[\d.,]*/))) throw Error(`“${bad[0]}”: use a point for decimals, and no commas`);   // 1000, 500 was 1000 × 500
  if ((bad = raw.match(/\d*\.\d*\.\d*/))) throw Error(`“${bad[0]}” has two decimal points`);
  raw = raw.replace(/(?<![\d.,])\d{1,3}(?:,\d{3})+\.\d+/g, m => m.replace(/,/g, ''));   // 1,004.5: the point decides, the commas are thousands
  // "d,ddd": a decimal point elsewhere in the line makes dd,ddd thousands; otherwise ask
  const commaDec = /(?<![\d.,])\d+,(?:\d{1,2}|\d{4,})(?![\d,])/.test(raw), pointDec = /\d\.\d/.test(raw);
  raw = raw.replace(/(?<![\d.,])\d{1,3}(?:,\d{3})+(?![\d,.])/g, m => {
    if (/^0,/.test(m)) return m.replace(',', '.');
    if (known && known.some(k => Math.abs(k - +m.replace(/,/g, '')) < 1e-9) && !known.some(k => Math.abs(k - +m.replace(',', '.')) < 1e-9)) return m.replace(/,/g, '');   // 4,720 rpm copied from the problem: the problem's own number   // 0,749; any other d,ddd is asked about, even in a line of decimal commas (3,100 rpm is copied from the page)
    if (/,.*,/.test(m) || pointDec && !commaDec && /^\d{2}/.test(m)) return m.replace(/,/g, '');   // 1,234,567; 45,701 beside 397.4 (but 1,149^3.5 is asked about)
    throw Error(`“${m}” could be ${m.replace(',', '.')} or ${m.replace(',', '')}: type ${m.replace(',', '.')} with a point, or leave out the comma`);
  });
  raw = raw.replace(/(?<![\d.,])(\d{4,}),(?=\d+(?![\d,.]))/g, '$1.');   // 1000,500 (typed 1 000,500): a comma after four figures or more is a decimal comma, never a thousands one
  if ((bad = raw.match(/\d[\d,]*,\d[\d,]*\.\d|\d\.\d*,\d/))) throw Error(`“${bad[0]}”: use a point for decimals, and no commas`);
  const s = raw.replace(/(?<![\d.,])(\d),(\d+)(?![\d,])/g, '$1.$2').replace(/(sin|cos|tan)\s*(?:⁻¹|\^\s*-\s*1|-1)(?=\s*\()/g, 'a$1').replace(/:/g, '/').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/π/g, ' pi ').replace(/√/g, ' sqrt ').replace(/(?<![\d.])0,(\d+)/g, '0.$1').replace(/(\d),(\d{1,2})(?!\d)/g, '$1.$2').replace(/,/g, '').replace(/(?<![A-Za-z])x(?![A-Za-z])/g, '*');   // 55,6 is a decimal comma; 1,234 a thousands comma; 3 x 4 is times
  // a symbol of the course that this problem does not use is named as typed (Wθ₁), before a shorter name (ω read from W) can swallow part of it
  if (vars) { const u = s.match(/(?<=^|[^A-Za-z]|w)(Wt\d|W\d|ta\d|t\d)(?!\d)/);   /* after ω too (ωWθ₁), and W₁ is never ω × 1 */ if (u && !Object.prototype.hasOwnProperty.call(vars, u[1])) throw Error(`Unknown symbol “${LP.prettyVar ? LP.prettyVar(u[1]) : u[1]}”`); }
  // with variables, known names are read first (longest first) so that r2V2 means r2 × V2
  const names = vars ? ['sqrt', 'asin', 'acos', 'atan', 'sin', 'cos', 'tan', 'ln', 'log', 'pi', ...Object.keys(vars)].sort((x, y) => y.length - x.length) : [];
  // capitals don't matter in formulas (phones capitalise the first letter): u2 is U2, W is w, when that is unambiguous
  const low = {}; if (vars) Object.keys(vars).forEach(n => { const k = n.toLowerCase(); low[k] = k in low ? null : n; });
  const toks = s.match(vars ? new RegExp(`(?:${names.join('|')})|\\d+\\.?\\d*|\\.\\d+|[a-zA-Z_][a-zA-Z0-9_]*|[-+*/^()]`, 'gi') : /\d+\.?\d*(?:e[+-]?\d+)?|\.\d+|[a-zA-Z]+|[-+*/^()]/g) || [];
  if (toks.join('') !== s.replace(/\s+/g, '')) {   // name the first character that is not understood
    let rest = s.replace(/\s+/g, ''), prev = ''; for (const t of toks) { if (rest.startsWith(t)) { rest = rest.slice(t.length); prev = t; } else break; }
    const nm = (rest.match(/^[A-Za-z_\u0370-\u03ff][\w\u0370-\u03ff\u2080-\u2089]*/) || [rest[0] || '?'])[0];
    throw Error(`Unknown symbol “${/^[A-Za-z]$/.test(prev) && /^[\u0370-\u03ff]/.test(nm) ? prev + nm : nm}”`);   // the whole name: Wθ, not θ
  }
  let p = 0;
  const peek = () => toks[p], next = () => toks[p++], rad = x => x * Math.PI / 180, deg = x => x * 180 / Math.PI;
  const FN = { sin: x => Math.sin(rad(x)), cos: x => Math.cos(rad(x)), tan: x => Math.tan(rad(x)), asin: x => deg(Math.asin(x)), acos: x => deg(Math.acos(x)), atan: x => deg(Math.atan(x)), sqrt: Math.sqrt, ln: Math.log, log: Math.log10 };
  const expr = () => { let v = term(); while (peek() === '+' || peek() === '-') { const o = next(), r = term(); v = o === '+' ? v + r : v - r; } return v; };
  const term = () => { let v = unary(); for (;;) { const t = peek(); if (t === '*' || t === '/') { next(); const r = unary(); v = t === '*' ? v * r : v / r; } else if (t !== undefined && (t === '(' || /^[\d.a-zA-Z]/.test(t))) v *= unary(); else return v; } };
  const unary = () => peek() === '-' ? (next(), -unary()) : peek() === '+' ? (next(), unary()) : power();
  const power = () => { const b = atom(); return peek() === '^' ? (next(), Math.pow(b, unary())) : b; };
  const atom = () => {
    const t = next();
    if (t === undefined) throw Error('Incomplete');
    if (/^[*/^)]$/.test(t)) throw Error(`Something is missing before “${t === '*' ? '× (or x)' : t}”`);
    if (t === '(') { const v = expr(); if (next() !== ')') throw Error('Missing )'); return v; }
    if (/^[\d.]/.test(t)) return parseFloat(t);
    if (vars && Object.prototype.hasOwnProperty.call(vars, t)) return vars[t];
    if (vars && low[t.toLowerCase()]) return vars[low[t.toLowerCase()]];
    const k = t.toLowerCase();
    if (k === 'pi') return Math.PI; if (k === 'ans') return ans; if (k === 'e') return Math.E;
    if (FN[k]) return FN[k](atom());
    throw Error(`Unknown symbol “${LP.prettyVar ? LP.prettyVar(t) : t}”`);   // the learner's own symbol: Wθ₁, not Wt1
  };
  const v = expr();
  if (p < toks.length) throw Error('Unexpected ' + toks[p]);
  return v;
}
LP.calcEval = calcEval;
/* a message box appears, and moves to the box it is about, with its text: a screen reader can miss that. So the text is also put into a
   live region of its own, which stands in the page, empty, from the moment the question is drawn. The message box itself is not live; when it has the focus it is read for that */
LP.liveNote = (fb, region) => new MutationObserver(() => { region.textContent = fb.hidden || document.activeElement === fb ? '' : fb.innerText.trim(); }).observe(fb, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden'] });
/* a drawing's viewBox cropped to what is drawn (plus a margin): the same picture, larger labels */
/* the drawing's box, always measured at one size: a browser rounds a text's height at the size it is shown, so the same picture measured in a
   higher or a lower stage comes out up to 1 % different, and a step would depend on the way that led to it */
LP.box = svg => { const S = svg.style, had = svg.getAttribute('style'), v = svg.getAttribute('viewBox'); for (const [k, x] of [['width', '1000px'], ['height', '1000px'], ['max-width', 'none'], ['max-height', 'none'], ['min-width', '0'], ['min-height', '0'], ['flex', 'none']]) S.setProperty(k, x, 'important');
  svg.setAttribute('viewBox', '0 0 500 500'); try { return svg.getBBox(); } finally { if (v === null) svg.removeAttribute('viewBox'); else svg.setAttribute('viewBox', v); if (had === null) svg.removeAttribute('style'); else svg.setAttribute('style', had); } };
LP.crop = svg => { if (!svg || !svg.getBBox) return; try { const b = LP.box(svg); if (b.width > 40 && b.height > 40) svg.setAttribute('viewBox', `${(b.x - 12).toFixed(1)} ${(b.y - 12).toFixed(1)} ${(b.width + 24).toFixed(1)} ${(b.height + 24).toFixed(1)}`); } catch (e) { /* not rendered */ } };
/* a typed number: 1,234.5 and 1 234,5 and 110,6 all read the way the learner meant; units after the number are ignored */
/* "≈ 31", "about 31", "approx. 31": the number after the word (K3) */
LP.approx = t => String(t).trim().replace(/^(?:[≈~∼]|about|approx(?:\.|imately)?|roughly|around)\s*/i, '').trim();
/* "2 595" and "1 234 567,8" without the spaces between the thousands (normal, no-break, narrow or thin): every box that takes a typed
   number reads it through this first, so it gets the reply that 2595 gets. Only whole groups of three: "12 34" stays as typed */
LP.joinGroups = t => String(t).replace(/(?<![\d.,]\s*)[1-9]\d{0,2}(?:\s+\d{3})+(?!\s*\d)/g, m => m.replace(/\s+/g, ''));
/* the figures of a typed number as they stand, without a name or a word in front of them (T3 = 551200, approx. 31.04) */
LP.typedDigits = t => (LP.approx(LP.joinGroups(t).split(/[=≈]/).pop()).match(/[\d.,]+/) || [''])[0];
LP.nums = t => {   // every sensible reading of a typed number; "Vθ₂ = 110.6" reads as 110.6
  let x = LP.approx(String(t).split(/[=≈]/).pop()).replace(/[\s\u202f\u00a0]+(?=\d)/g, '').replace(/[−–]/g, '-');
  const m = x.match(/^([-+]?[\d.,]+)(?:[eE]([-+]?\d+))?/); if (!m) return [];
  if (m[2] !== undefined) return LP.nums(m[1]).map(v => +(v * 10 ** +m[2]).toPrecision(15));   // 1e3 and 9.5e2 are numbers: the mantissa read as usual, times the power of ten
  x = m[0];
  const out = new Set(), add = y => { const v = parseFloat(y); if (Number.isFinite(v)) out.add(v); };
  if (x.includes(',') && x.includes('.')) add(x.lastIndexOf(',') < x.lastIndexOf('.') ? x.replace(/,/g, '') : x.replace(/\./g, '').replace(',', '.'));
  else {
    const sep = x.includes(',') ? ',' : x.includes('.') ? '.' : '';
    if (!sep) add(x);
    else {
      const grouped = new RegExp(`^[-+]?[1-9]\\d{0,2}(\\${sep}\\d{3})+$`).test(x);   // 1,234 or 1.234.567: could be thousands
      if (x.split(sep).length === 2) add(x.replace(sep, '.'));                         // one separator: could be a decimal point
      if (grouped) add(x.split(sep).join(''));
    }
  }
  return [...out];
};
/* ---------- a unit typed after the number (K3): "31.04 N" where kN is asked is that unit, never ignored ----------
   LP.typedUnit(raw) is the text after the number ('' for a bare number, which stays allowed). LP.unitCheck(raw, want)
   returns null when there is no unit or it is the one asked for (any spelling of it: kn, J/kg for m²/s², J/(kg K));
   { wrong } for another unit, named; { ask } for text that is not a unit (a free note). want '' or '(…)' means no unit. */
const UPRE = { k: 1e3, M: 1e6, G: 1e9, m: 1e-3, c: 1e-2, 'μ': 1e-6, 'µ': 1e-6 };
const UBASE = { m: [1, { m: 1 }], g: [1e-3, { kg: 1 }], s: [1, { s: 1 }], N: [1, { kg: 1, m: 1, s: -2 }], J: [1, { kg: 1, m: 2, s: -2 }], W: [1, { kg: 1, m: 2, s: -3 }], Pa: [1, { kg: 1, m: -1, s: -2 }], L: [1e-3, { m: 3 }], Hz: [1, { s: -1 }] };
const UATOM = Object.assign({}, ...Object.entries(UBASE).flatMap(([b, v]) => [{ [b]: v }, ...Object.entries(UPRE).map(([p, k]) => ({ [p + b]: [v[0] * k, v[1]] }))]),
  { K: [1, { K: 1 }], '°C': [1, { degC: 1 }], '°F': [1, { degF: 1 }], '°': [1, { deg: 1 }], rad: [1, { rad: 1 }], rev: [1, { rev: 1 }], rpm: [1 / 60, { rev: 1, s: -1 }], '%': [1, { pct: 1 }], bar: [1e5, { kg: 1, m: -1, s: -2 }], min: [60, { s: 1 }], h: [3600, { s: 1 }], lbf: [4.4482216152605, { kg: 1, m: 1, s: -2 }], lb: [0.45359237, { kg: 1 }], ft: [0.3048, { m: 1 }], kt: [0.514444, { m: 1, s: -1 }] });
const UNAMES = Object.keys(UATOM).sort((a, b) => b.length - a.length);
const UWORDS = [[/\bkilo-?newtons?\b/gi, 'kN'], [/\bnewtons?\b/gi, 'N'], [/\bkelvins?\b/gi, 'K'], [/\bper ?cent\b/gi, '%'], [/\bdeg(?:rees?)?\s*C\b/g, '°C'], [/\bdeg(?:rees?)?\b/gi, '°'],
  [/\bkilo-?joules?\b/gi, 'kJ'], [/\bjoules?\b/gi, 'J'], [/\bmega-?watts?\b/gi, 'MW'], [/\bkilo-?watts?\b/gi, 'kW'], [/\bwatts?\b/gi, 'W'], [/\bkilo-?pascals?\b/gi, 'kPa'], [/\bpascals?\b/gi, 'Pa'],
  [/\bkilo-?grams?\b/gi, 'kg'], [/\bkilo-?metres?\b|\bkilo-?meters?\b/gi, 'km'], [/\bmetres?\b|\bmeters?\b/gi, 'm'], [/\bseconds?\b|\bsecs?\b/gi, 's'],
  [/\blbs\b|\bpounds?\b/gi, 'lb'], [/\bkgs\b/gi, 'kg'], [/\bmins\b|\bminutes?\b/gi, 'min'], [/\bhrs?\b|\bhours?\b/gi, 'h'], [/\bkts\b|\bknots?\b/gi, 'kt'], [/\bfeet\b|\bfoot\b|\bfts\b/gi, 'ft'],
  [/\bbars\b/gi, 'bar'], [/\brevs\b/gi, 'rev'], [/\brads\b/gi, 'rad'], [/\bdegs\b/gi, '°'], [/\blitres?\b|\bliters?\b/gi, 'L'], [/\bRPM\b/g, 'rpm'], [/\bper\b/gi, '/'], [/[º˚]/g, '°'], [/°\s+([CF])\b/g, '°$1']];
const unitDims = u => {
  let s = UWORDS.reduce((x, [a, b]) => x.replace(a, b), String(u)).replace(/\s*\/\s*/g, '/').trim(), scale = 1, below = false; const d = {};
  if (!s) return null;
  while (s.length) {
    const c = s[0];
    if (/[\s·⋅*.()]/.test(c)) { s = s.slice(1); continue; }   // a product, or brackets round the bottom of J/(kg·K)
    if (c === '/') { below = true; s = s.slice(1); continue; }   // everything after the first / is below the line: J/kg/K and J/kgK are J/(kg·K)
    const a = UNAMES.find(n => s.startsWith(n)); if (!a) return null;
    s = s.slice(a.length);
    const p = s.match(/^(?:\^\s*\(?\s*([-−]?\d)\s*\)?|([⁻]?[¹²³])|(\d))/); let e = 1;
    if (p) { s = s.slice(p[0].length); e = p[1] ? +p[1].replace('−', '-') : p[2] ? ('¹²³'.indexOf(p[2].slice(-1)) + 1) * (p[2][0] === '⁻' ? -1 : 1) : +p[3]; }
    if (below) e = -e;
    const [k, dims] = UATOM[a]; scale *= k ** e; for (const [q, n] of Object.entries(dims)) d[q] = (d[q] || 0) + n * e;
  }
  Object.keys(d).forEach(q => { if (!d[q]) delete d[q]; });
  return { scale, d };
};
LP.unitDims = unitDims;
LP.typedUnit = t => { const x = LP.approx(String(t).split(/[=≈]/).pop()).replace(/[\s  ]+(?=\d)/g, ''), m = x.match(/^\(?\s*[-+−–]?[\d.,]+(?:[eE][-+−]?\d+)?\s*\)?/); return m ? x.slice(m[0].length).trim().replace(/\.$/, '').trim() : ''; };
LP.unitCheck = (raw, want) => {
  const typed = LP.typedUnit(raw); if (!typed) return null;
  const w = String(want ?? '').trim(), none = !w || w.startsWith('('), sq = x => x.replace(/\s+/g, ''), shown = esc(typed);
  if (!none && sq(typed) === sq(w)) return null;
  if (!none && sq(typed).toLowerCase() === sq(w).toLowerCase() && !UATOM[sq(typed)]) return null;   // kn, KN, kpa: the unit asked for; mW is not MW
  const a = unitDims(typed);
  if (!a) return { ask: `“${shown}” is not a unit I can read. Type the number alone${none ? '' : `, in ${esc(w)}`}.` };
  if (none) return { wrong: `That is in ${shown}, but this answer has no unit: type the number alone.` };
  const b = unitDims(w), key = x => JSON.stringify(Object.entries(x.d).sort()), same = b && key(a) === key(b), temp = x => /^\[\["(K|degC|degF)",1\]\]$/.test(key(x));
  if (same && Math.abs(a.scale / b.scale - 1) < 1e-9) return null;   // the same unit spelled another way
  return { wrong: `That is in ${shown}, but the answer is in ${esc(w)}. ${same || (b && temp(a) && temp(b)) ? `Convert it to ${esc(w)}.` : 'Check which quantity you worked out.'}` };
};
/* significant figures typed: after a decimal point (or a decimal comma) trailing zeros count (9.50 has 3); in a whole number they only hold the place (9500 has 2) */
LP.sigFigs = raw => { const x = LP.approx(String(raw).split(/[=≈]/).pop()).replace(/[\s  ]+(?=\d)/g, ''), t = (x.match(/[\d.,]+/) || [''])[0];
  const dec = t.includes('.') || (/^\d*,\d+$/.test(t) && !/^\d{1,3},\d{3}$/.test(t)), dg = t.replace(/[^\d]/g, '').replace(/^0+/, '');
  return (dec ? dg : dg.replace(/0+$/, '')).length || 1; };
/* the reading closest to the expected answer (ratio), so 0,749 and 2.280 and 1,162 all mean what the learner meant */
LP.num = (t, expect) => { const c = LP.nums(t); if (!c.length) return NaN; if (expect === undefined || c.length === 1) return c[0]; const d = v => Math.abs(Math.log(Math.abs(v) + 1e-12) - Math.log(Math.abs(expect) + 1e-12)); return c.sort((a, b) => d(a) - d(b))[0]; };
/* a rounded form of the answer: 2 or 3 significant figures, or 1 when that is within 5 % (cutting 173 to 100 is not rounding) */
LP.isCut = (v, ans) => { if (!v || !ans) return false; for (let k = 1; k <= 6; k++) { const p = 10 ** (Math.floor(Math.log10(Math.abs(ans))) - k + 1); if (Math.abs(v - Math.round(ans / p) * p) < 1e-9 * Math.max(1, Math.abs(ans))) return false; }   /* a correct rounding at any precision is never "cut off" */ for (let k = 2; k <= 3; k++) { const p = 10 ** (Math.floor(Math.log10(Math.abs(ans))) - k + 1); if (Math.abs(v - Math.trunc(ans / p) * p) < 1e-9 * Math.max(1, Math.abs(ans)) && Math.abs(v - Math.round(ans / p) * p) > 1e-9) return true; } return false; };
LP.isRounding = (v, ans) => { if (!v || !ans) return false; for (let k = 1; k <= 3; k++) { const p = 10 ** (Math.floor(Math.log10(Math.abs(ans))) - k + 1), e = 1e-9 * Math.max(1, Math.abs(ans)); if (Math.abs(v - Math.round(ans / p) * p) < e && (k > 1 || Math.abs(v - ans) <= 0.05 * Math.abs(ans))) return true; } return false; };
/* the answer rounded correctly to the figures typed: how many (1 to 3), or 0 when it is not (173 as 100, 37.17 as 37.1). A half
   may go either way (−0.135 as −0.14 or −0.13). Zeros at the end of a whole number hold the place: 190 for 188.2 has 2.
   The place is the answer's, not the typed number's: 1000 is no rounding of 594. One that carries up has a figure more: 10.0 for 9.96 */
LP.roundedTo = (raw, v, ans) => { const n = LP.sigFigs(raw); if (!v || !ans || n > 3) return 0; const dec = x => Math.floor(Math.log10(Math.abs(x)) + 1e-9), up = n > 1 && dec(v) > dec(ans) ? 1 : 0, p = 10 ** (dec(ans) - n + 1 + up), e = 1e-9 * Math.max(Math.abs(ans), p); return Math.abs(v / p - Math.round(v / p)) < 1e-6 && Math.abs(v - ans) <= p / 2 + e ? n : 0; };
/* the free reminder for fewer than 3 figures, which the practice page promises: the note for a correct rounding with 1 or 2
   figures, else null. It comes before any named slip, in every box; a unit's own box (its Do) can ask for it too */
/* 0.38 for 0.380: the learner did round to 3 figures and left the zero out, so the note says it. Not for 380: its zero is there. The words are only here */
LP.lastZero = ans => /\.\d*0$/.test((+ans).toPrecision(3)) ? ' If the last figure is a zero, write it too.' : '';
LP.fewFigures = (raw, v, ans) => { const n = LP.roundedTo(raw, v, ans); if (!n || n > 2 || Math.abs(v - ans) <= 1e-9 * Math.abs(ans)) return null;   /* 0.24 for 0.3 × 0.8 is exact */
  const t = LP.joinGroups(raw).trim(), z = /[.,]/.test(LP.approx(t.split(/[=≈]/).pop())) ? '' : (t.match(/0+(?=\D*$)/) || [''])[0], s = n > 1 ? 's' : '';
  return z ? `Close: ${esc(t)} is the answer rounded to ${n} significant figure${s}: the ${z.length > 1 ? 'zeros only hold' : 'zero only holds'} the place. Give at least 3, rounded from your working.` : `Close: ${esc(t)} gives only ${n} significant figure${s}. Give at least 3, rounded from your working, and keep full precision until the last step.${LP.lastZero(ans)}`; };
/* a highest value ('max') is rounded down and a lowest one ('min') up, so that it keeps its limit: v at n figures. past: the other way */
/* `limit: 'max'` or `'min'` on a number problem that asks for the highest or lowest value allowed. Rounded the usual way, about half of such
   answers break the limit they come from. So the line under the box says which way to round, the answer is printed rounded that way, and
   nothing past the limit is right. A value only rounded the other way gets a free note; any other value past the limit is a miss (a note in a
   box after other boxes, where rounded values may have been carried on). kit/lesson/test/rules.mjs */
LP.LIMIT = {
  max: { line: 'Give 3 significant figures, rounded down, so that the highest value stays within the limit; keep full precision, or at least 4 figures, until the last step. If you give fewer, you get a free reminder, not a miss.', round: 'rounded down', other: 'is rounded up, and that goes past the limit. Round a highest value down.', past: 'That is above the highest value allowed.' },
  min: { line: 'Give 3 significant figures, rounded up, so that the lowest value is still enough; keep full precision, or at least 4 figures, until the last step. If you give fewer, you get a free reminder, not a miss.', round: 'rounded up', other: 'is rounded down, and that is not enough. Round a lowest value up.', past: 'That is below the lowest value allowed.' } };
/* its two notes, with the typed text made safe for the page */
for (const L of Object.values(LP.LIMIT)) Object.assign(L, { few: (raw, n) => `Close: ${esc(String(raw).trim())} is the answer rounded to ${n} significant figure${n === 1 ? '' : 's'}. Give at least 3, ${L.round}, and keep full precision until the last step.`, no: raw => `Close: ${esc(String(raw).trim())} ${L.other}` });
LP.limitTo = (v, lim, n, past) => { if (!v || !Number.isFinite(v)) return v; const p = 10 ** (Math.floor(Math.log10(Math.abs(v)) + 1e-12) - n + 1), x = v / p; return +(((lim === 'max') !== !!past ? Math.floor(x + 1e-9) : Math.ceil(x - 1e-9)) * p).toPrecision(12); };
/* how a typed number is read: a point is always a decimal point ("1.234" is asked about when 1,234 is right), "1,234" is a thousands comma, "33,7" a decimal comma.
   When the usual reading is wrong but another reading is right: if the usual reading is a known slip, ask (no guessing either way);
   otherwise take the reading the learner meant. Returns { v } or { ask } */
LP.read = (raw, ans, tol, slip) => {
  const r = LP.nums(raw); if (!r.length) return { v: NaN };
  const t = String(raw).trim(), commaOnly = t.includes(',') && !t.includes('.');
  const main = commaOnly && r.length > 1 ? r[r.length - 1] : r[0], alt = t.includes(',') ? r.filter(x => x !== main) : [];   // a point is always a decimal point: only a comma has another reading
  const ok = x => Math.abs(x - ans) <= tol;
  if (ok(main)) return { v: main };
  const good = alt.find(ok);
  if (good !== undefined) {
    if (slip && slip(main)) { const p = String(+good.toPrecision(10)), m = String(+main.toPrecision(10)); return { ask: `“${t.replace(/[<>&]/g, '')}” reads as ${m}. If you meant ${p}, type ${p}.` }; }
    return { v: good };
  }
  /* "20.089" for 20,089: a point between groups of three, as some countries write it. Asked about, free, never guessed. A named slip keeps its name (150.794 for 150,794 J is kJ). A group before the point never starts with 0: 0.438 for 438 is a slip of 1,000 */
  if (slip && /(?:^|[^\d.,])[1-9]\d{0,2}\.\d{3}(?![\d.,])/.test(t) && ok(main * 1000) && !slip(main)) { const p = String(+(main * 1000).toPrecision(10)), m = /\d{1,3}\.\d{3}/.exec(t)[0]; return { ask: `“${t.replace(/[<>&]/g, '')}” reads as ${main < 0 ? '−' : ''}${m}. If you meant ${p}, type ${p}.`, free: true }; }
  return { v: slip && !slip(main) ? (alt.find(slip) ?? main) : main };
};
/* formula check: same value as the model formula at 6 random points (relative 1e-6) */
const SUB = '₀₁₂₃₄₅₆₇₈₉';
/* what a learner types → the variable names: ω → w, Vθ₂ → V2, r₂ → r2, Δh₀ → dh, · → * */
const normFormula = t => String(t).replace(/(\d),(\d)/g, '$1.$2').replace(/:/g, '/').replace(/\s+[x×]\s+|(?<=[\d)])\s*x\s*(?=[\d(a-zA-Zω])/g, '*')
  .replace(/[₀-₉]/g, c => String(SUB.indexOf(c))).replace(/tan\s*\(\s*(?:α|alpha|a)\s*(\d)\s*\)/gi, 'ta$1').replace(/tan\s*(?:α|alpha)\s*(\d)/gi, 'ta$1').replace(/tan\s*\(\s*(?:β|beta|b)\s*(\d)\s*\)/gi, 't$1').replace(/tan\s*(?:β|beta|b)\s*(\d)/gi, 't$1').replace(/φ|phi/gi, 'phi').replace(/ψ|psi/gi, 'psi').replace(/omega/gi, 'w').replace(/theta/gi, 'θ').replace(/delta ?h0?/gi, 'dh').replace(/\b[dD]h0\b/g, 'dh').replace(/Δh0?/g, 'dh').replace(/[ωΩ]/g, 'w')
  .replace(/[Vv]_?θ_?(\d)/g, 'V$1').replace(/(?<![A-Za-z])Vt(\d)(?!\d)/g, 'V$1').replace(/[Ww]_?θ_?(\d)/g, 'Wt$1').replace(/([A-Za-z])_(\d)/g, '$1$2').replace(/[·⋅]/g, '*').replace(/²/g, '^2').replace(/³/g, '^3');
const PRETTY = { phi: 'φ', psi: 'ψ', t1: 'tan β₁', t2: 'tan β₂', t3: 'tan β₃', ta1: 'tan α₁', ta2: 'tan α₂', Wt1: 'Wθ₁', Wt2: 'Wθ₂', Wt3: 'Wθ₃', w: 'ω', r1: 'r₁', r2: 'r₂', V1: 'Vθ₁', V2: 'Vθ₂', V3: 'Vθ₃', U1: 'U₁', U2: 'U₂', dh: 'Δh₀' };
/* V1, V2 and V3 are swirls only in a question that writes Vθ (m1, m2); in any other they are the plain speeds V₁, V₂, V₃ (t4, a duct): plainV(text) */
const plainV = text => !/Vθ/.test(text || '');
LP.prettyVar = v => PRETTY[v] || String(v).replace(/(\d)$/, d => SUB[+d]);   // W1 → W₁
LP.nameIn = text => { const plain = plainV(text); return v => plain && /^V[1-3]$/.test(v) ? 'V' + SUB[+v[1]] : LP.prettyVar(v); };   // a variable's name in this question; takes one value, so it is safe in map()
/* the formula answer box: names to use, and keys for them. The keys are the question's own variables, in the order the question
   names them ("using φ, tan β₁ and tan β₂"), then the signs a formula needs; ln only where the question has it;
   sin and cos, always both, only where the question says `trig: true` (a problem in skills.js, an ask in lesson.js): one key alone would tell which is needed */
const SIGNS = { 'π': 'pi', '+': 'plus', '−': 'minus', '×': 'times', '÷': 'divide by', '(': 'open bracket', ')': 'close bracket', '^': 'to the power of', '²': 'squared', '√': 'square root' };
const keyVars = (vars, text) => { const flat = x => String(x).replace(/<[^>]+>/g, '').replace(/[₀-₉]/g, c => String(SUB.indexOf(c))), all = flat(text || ''), k = all.lastIndexOf(' using '), t = k < 0 ? all : all.slice(k);
  const at = v => { if (k < 0 && /^a$/i.test(v)) return 1e9;   /* "a" and "A" are words too: only the list after "using" is sure */ const n = [flat(LP.prettyVar(v)), v, ...(v === 'm' ? ['ṁ'] : v === 'rho' ? ['ρ'] : [])].map(x => t.search(new RegExp(`(?<![A-Za-zθṁ])${x.replace(/[^\p{L}\p{N} ]/gu, '\\$&')}(?![A-Za-zθ0-9])`, 'u'))).filter(x => x >= 0); return n.length ? Math.min(...n) : 1e9; };
  return Object.keys(vars).map((v, n) => [at(v), n, v]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]); };
LP.andList = a => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`;
LP.formulaHelp = (vars, text, trig) => { const name = LP.nameIn(text); return `<div class="symkeys" role="group" aria-label="Symbol keys">${[...keyVars(vars, text).map(v => name(v)).filter(v => !/^pi$/i.test(v)).map(v => [v, aloud(v).trim()]), ...(/\bln\b/.test(text || '') ? [['ln', 'natural log']] : []), ...(trig ? [['sin', 'sine'], ['cos', 'cosine']] : []), ...Object.entries(SIGNS)].map(([k, say]) => `<button type="button" class="mini" data-sym="${esc(k)}" aria-label="${esc(say)}">${esc(k)}</button>`).join('')}</div><p class="vars">Use ${LP.andList(keyVars(vars, text).map(v => `<code>${name(v)}</code>`))}, with ${trig ? 'sin, cos, ' : ''}π (or pi) and numbers. ${Object.keys(vars).some(v => name(v) !== v) ? `Plain letters work too: ${keyVars(vars, text).map(v => `<code>${/^Vθ/.test(name(v)) ? 'Vt' + v[1] : v}</code>`).join(' ')}.` : ''}</p>`; };   // Vt2 for Vθ₂: V2 would read as the absolute speed V₂
LP.bindSymkeys = (root, input) => root.querySelectorAll('[data-sym]').forEach(b => b.onclick = () => {
  const t = b.dataset.sym, a = input.selectionStart ?? input.value.length, z = input.selectionEnd ?? a;
  input.value = input.value.slice(0, a) + t + input.value.slice(z); input.setSelectionRange(a + t.length, a + t.length); input.focus();
});
LP.normFormula = normFormula;
/* a small t2, t₂ or t_2 is the temperature T₂ where the question has temperatures T₁, T₂ … and no tan β of its own (phones type small letters here); a typed tan β₂ stays itself */
/* and, by the question's own names too: vt2, VT2 or v_t2 is the swirl Vθ₂ where the question has that swirl (and no T₂ it could mean); η or eta is n where the question has n */
const bigT = (src, vars) => { const n = Object.keys(vars || {}); src = String(src).replace(/(?<![A-Za-z])[Vv]_?[Tt]_?([0-9₀-₉])(?![0-9₀-₉])/g, (m, d) => { const k = SUB.includes(d) ? SUB.indexOf(d) : d; return n.includes('V' + k) && !n.includes('T' + k) ? 'Vθ' + k : m; }); if (n.includes('n')) src = src.replace(/η|(?<![A-Za-z])eta(?![a-z])/gi, 'n');
  return n.some(v => /^T\d$/.test(v)) && !n.some(v => /^t\d$/.test(v)) ? String(src).replace(/(?<![A-Za-z])t_?([0-9₀-₉])(?![0-9₀-₉])/g, 'T$1') : src; };
/* the points a formula is tested at: each variable spread over its own range [lo, hi] */
LP.testValues = (vars, n) => [...Array(n).keys()].map(i => Object.fromEntries(Object.entries(vars).map(([k, [lo, hi]], j) => [k, lo + (hi - lo) * (((Math.sin(i * 12.9898 + j * 78.233) * 43758.5453) % 1 + 1) % 1)])));
function sameFormula(a, b, vars) {
  a = String(a).includes('=') ? String(a).split('=').pop() : a;   // "Vθ₂ = …": compare the right-hand side
  a = normFormula(bigT(a, vars)); b = normFormula(b);
  for (const v of LP.testValues(vars, 6)) {
    const x = calcEval(a, 0, v), y = calcEval(b, 0, v);
    if (!Number.isFinite(x) || Math.abs(x - y) > 1e-6 * Math.max(1, Math.abs(y))) return false;
  }
  return true;
}
LP.sameFormula = sameFormula;
LP.formulaMatch = (src, expr, vars) => {
  src = String(src).includes('=') ? String(src).split('=').pop() : src;   // "P/ṁ = ω(…)": the right-hand side is the answer
  try { if (sameFormula(src, expr, vars)) return true; } catch (e) { const m = /Unknown symbol “Vθ([₀-₉])”/.exec(e.message), d = m ? SUB.indexOf(m[1]) : -1; if (m && new RegExp(`V_?[${d}${m[1]}](?![\\d₀-₉])`).test(src)) throw Error(`Unknown symbol “V${m[1]}”`); throw e; }   /* the name as typed: V2 is V₂, not Vθ₂ */
  const loose = String(src).replace(/\/\s*(\d+(?:\.\d+)?)\s*([A-Za-zωθφψ][\w₀-₉θ]*)/g, '/($1*$2)');
  try { if (loose !== src && sameFormula(loose, expr, vars)) return 'loose'; } catch (e) { /* not even that */ }
  return false;
};
/* a bare V2 is read as the swirl Vθ₂: said, because in the course V₂ is the absolute speed. Only where the question (text) has swirls: elsewhere V₂ is what it asks for */
LP.vTip = (src, vars, text) => { if (plainV(text)) return ''; const said = LP.vTip.said || (LP.vTip.said = new Set((() => { try { return JSON.parse(sessionStorage.getItem('jet-vtip') || '[]'); } catch (e) { return []; } })())); const ds = [...new Set([...String(src).matchAll(/(?<![A-Za-zθ_])V_?([1-3₁-₃])(?![\d₀-₉])/g)].map(m => '₁₂₃'.includes(m[1]) ? '₁₂₃'.indexOf(m[1]) + 1 : +m[1]))].filter(d => vars && ('V' + d) in vars && !said.has(d)).sort(); if (!ds.length) return ''; ds.forEach(d => said.add(d)); try { sessionStorage.setItem('jet-vtip', JSON.stringify([...said])); } catch (e) { } const A = f => ds.map(f).join(' and '); return ` Note: ${A(d => 'V' + SUB[d])} ${ds.length > 1 ? 'were' : 'was'} read as ${A(d => 'Vθ' + SUB[d])}, the swirl. In this course ${A(d => 'V' + SUB[d])} ${ds.length > 1 ? 'are absolute speeds' : 'is the absolute speed'}: next time type ${A(d => 'Vt' + d)} (or ${A(d => 'Vθ' + d)}).`; };   /* said once a session for each bare V */
/* a bracket count that does not add up, said the same way in Watch and in practice */
LP.bracketNote = src => { const bal = (src.match(/\(/g) || []).length - (src.match(/\)/g) || []).length, open = []; [...src].forEach((c, k) => { if (c === '(') open.push(k); else if (c === ')') open.pop(); }); const w = /sqrt/.test(src) ? 'sqrt' : '√', rt = open.some(k => /(?:√|sqrt)\s*$/.test(src.slice(0, k)));
  return bal > 0 ? `${bal === 1 ? 'One ( is' : bal + ' ( are'} not closed: close every bracket you open${rt ? `, also the one after ${w}` : ''}.` : bal < 0 ? `There ${bal === -1 ? 'is one )' : 'are ' + -bal + ' )'} more than (: remove ${bal === -1 ? 'it' : 'them'}, or add the ( ${bal === -1 ? 'it closes' : 'they close'}.` : ''; };
LP.LOOSE = 'Tip: write ÷(2U) with brackets. A calculator reads /2U as ÷2 then ×U. Accepted with no penalty.';
/* a note for a formula that does not read, from the question being answered only (K3: m1's P/ṁ note was shown in every unit).
   ask: { text, vars, formulaHint }. formulaHint is the question's (or skill's) own: a function of what was typed, returning
   a note or nothing. Then two built-in notes: a letter o typed for a zero (Vo for V₀), and P/ṁ, only where the question asks
   for P/ṁ and ṁ is not one of its symbols. Without ask there is no note. */
LP.formulaHint = (src, ask) => {
  if (!ask) return null;
  const own = typeof ask.formulaHint === 'function' ? ask.formulaHint(src) : null; if (own) return own;
  const vars = ask.vars || {}, rhs = String(src).split('=').pop();
  const oh = Object.keys(vars).find(v => /0$/.test(v) && new RegExp(`(?<![A-Za-z0-9])${v.slice(0, -1).replace(/[^\w]/g, '\\$&')}_?[oO](?![A-Za-z0-9_₀-₉])`).test(rhs));
  if (oh) return `${LP.prettyVar(oh)} ends in a zero, not the letter o: type ${oh}.`;
  if (/P\s*\/\s*ṁ/.test(ask.text || '') && !('m' in vars) && /ṁ|mdot|\bm\b/.test(rhs)) return 'Your expression for P/ṁ should not contain ṁ: ṁ cancels when you divide the power by ṁ. Check also that ω and both r × Vθ terms are still there.';
  return null;
};
/* a note for a formula whose value is right but which is not finished, where the question says simplify or cancel.
   `unfinished` is the ask's (Watch), or the item's or else the skill's (practice), own: a function of what was typed, asked only when
   formulaMatch says the value is right. It gets what formulaMatch compares: the part after the last "=", with a small t2 read as T2 where the
   question has T2, after LP.normFormula. So ₀ is 0, ² is ^2 and × is *; capitals, spaces, − and ÷ are as typed. It returns true for the
   note below, a string (plain text) for another note, or anything else: the answer is right. A function that fails counts as no note.
   The note is free: no miss, no clean first try used up, and the box stays open. From the third note on one problem the worked
   solution is offered, as after two misses: opening it counts as it always does, leaving it closed costs nothing. `unfinished: false` on an item turns
   the skill's off. Without the option nothing changes. kit/lesson/test/unfinished.mjs */
LP.UNFINISHED = 'Equal to the answer, but not finished. Simplify it further.';
LP.unfinished = (src, own, vars) => {
  if (typeof own !== 'function') return null;
  let r; try { r = own(normFormula(bigT(String(src).split('=').pop().trim(), vars))); } catch (e) { return null; }
  return r === true ? LP.UNFINISHED : typeof r === 'string' && r ? esc(r) : null;
};
/* how often a letter stands in a formula after LP.normFormula, for a unit's `unfinished`: LP.countVar('(Vj−V0)/vj', 'Vj') is 2. The whole
   name only: V is not in Vj, k not in kPa, V0 not in V02; names typed with nothing between them (kH) are not taken apart. Capitals don't
   matter, as in formulaMatch, unless vars (the question's own) has both, as m and M. (Vj − V0)^2 holds Vj once: the unit's function
   looks at powers, and decides the limit */
LP.countVar = (src, name, vars) => {
  const n = normFormula(name), both = Object.keys(vars || {}).some(v => v !== n && v.toLowerCase() === n.toLowerCase());
  return (String(src).match(new RegExp(`(?<![\\p{L}\\p{M}_])${n.replace(/[^\p{L}\p{N}_]/gu, '\\$&')}(?![\\p{L}\\p{M}\\p{N}_])`, both ? 'gu' : 'giu')) || []).length;
};
/* trap matching: the nearest trap whose window holds the value. The window is the answer's tolerance, but at least 1 % and at most 18 % of
   the trap's own value: the slip 1.45 beside an answer of 1,740 ± 8.7 does not answer for everything from 0 to 10.
   [value, message, { diff: true }]: the slip is a small difference of two large numbers, which 3-figure working can miss by more than its
   own size: it keeps the whole tolerance. kit/lesson/test/slips.mjs */
/* [value, message, { soft: true }]: a message that is not a mistake's name ("keep 4 figures"); practice.js only gives it instead of a plain miss */
LP.isSoft = t => !!(t[2] && t[2].soft);
LP.trapWindow = (t, tol) => { const a = Math.abs(t[0]); return Math.max(a * 0.01, t[2] && t[2].diff ? tol : Math.min(tol, Math.max(a * 0.18, 1e-9))); };
LP.nearestTrap = (v, traps, tol) => { let best = null, bd = Infinity; for (const t of traps || []) { const d = Math.abs(v - t[0]); if (d <= LP.trapWindow(t, tol) && d < bd) { best = t; bd = d; } } return best; };
const fmtCalc = v => Number.isFinite(v) ? (Math.abs(v) >= 1e9 || (Math.abs(v) < 1e-6 && v !== 0) ? v.toExponential(6) : String(+v.toPrecision(10))) : 'Error';

/* ---------- scratch pad and calculator panels (shared with practice.js) ---------- */
let calcAns = 0;
LP.padPanel = padPanel;
LP.escClose = root => root.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  const p = e.target.closest('.panel'); if (!p || p.hidden) return;
  const b = root.querySelector(`.tool[data-t="${p.classList.contains('pad') ? 'pad' : 'calc'}"]`); if (b) { b.click(); b.focus(); }
});
/* a calculator that stands on the stage leaves the sheet to the question: shown from its first line, when it and the box being answered fit there together */
LP.seeAll = (q, box) => { const sc = q && q.closest('.u-scroll'); if (!sc) return; const seg = sc.querySelector('.u-seg:not([hidden])'), S = sc.getBoundingClientRect(), lo = S.top + (seg ? seg.offsetHeight : 0) + 8, up = q.getBoundingClientRect().top - lo;
  if (up < 0 && (!box || box.getBoundingClientRect().bottom - up < S.bottom - 8)) sc.scrollTop += up; };
LP.calcPanel = calcPanel;
/* a phone's width, where the sheet is too low for a question and everything under it: hints open under the question, and the calculator has its values above its keys */
LP.phone = () => matchMedia('(max-width:599.98px)').matches;
/* a reply too long for the room above the buttons that stick to the sheet's foot: the reply takes the focus, so Enter never goes on past unread text,
   and in a window under 760 px high the buttons wait after it (.u-read, unit.css): in a higher one there is room to read above them, and they stay
   in view. Tab goes on to them. False, and nothing changes, where it fits */
LP.readFirst = (fb, btns) => { const sc = fb.closest('.u-scroll'); if (!sc || !fb.offsetParent) return false; const seg = sc.querySelector('.u-seg:not([hidden])'), foot = btns.filter(b => b.offsetParent).reduce((h, b) => h + b.offsetHeight + 12, 0), long = fb.offsetHeight > sc.clientHeight - (seg ? seg.offsetHeight : 0) - foot - 28;
  fb.parentElement.classList.toggle('u-read', long && innerHeight < 760); if (long) { fb.tabIndex = -1; fb.focus({ preventScroll: true }); } return long; };
function padPanel(el, st) {
  el.innerHTML = `<h3>Scratch pad</h3><canvas aria-label="Scratch pad: draw your working"></canvas><textarea aria-label="Type your working" placeholder="Or type your working here">${esc(st.text || '')}</textarea><div class="pbar"><button class="mini" data-a="undo" aria-label="Undo last stroke">Undo</button><button class="mini" data-a="clear" aria-label="Clear the scratch pad">Clear</button></div>`;
  const cv = el.querySelector('canvas'), ta = el.querySelector('textarea'), ctx = cv.getContext('2d');
  const ink = getComputedStyle(el).getPropertyValue('--s-ink').trim() || '#16181d';
  const draw = () => { ctx.clearRect(0, 0, cv.width, cv.height); ctx.strokeStyle = ink; ctx.lineWidth = 2.2; ctx.lineCap = ctx.lineJoin = 'round'; for (const s of st.strokes) { ctx.beginPath(); s.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); } };
  const fit = () => { const r = cv.getBoundingClientRect(), d = devicePixelRatio || 1; cv.width = r.width * d; cv.height = r.height * d; ctx.setTransform(d, 0, 0, d, 0, 0); draw(); };
  let cur = null;
  const pt = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.onpointerdown = e => { cv.setPointerCapture?.(e.pointerId); cur = [pt(e)]; st.strokes.push(cur); };
  cv.onpointermove = e => { if (!cur) return; cur.push(pt(e)); draw(); };
  cv.onpointerup = cv.onpointercancel = () => { cur = null; };
  ta.oninput = () => { st.text = ta.value; };
  el.querySelector('[data-a=undo]').onclick = () => { st.strokes.pop(); draw(); };
  el.querySelector('[data-a=clear]').onclick = () => { st.strokes.length = 0; st.text = ''; ta.value = ''; draw(); };
  requestAnimationFrame(fit);
}
/* an opened pad or calculator on a unit page, inside its sheet: the calculator from its box down to its = key (the pad whole), or from the top where
   that is too much. A phone's sheet that is too low for the calculator goes to full height while it is open (tall, unit.js). One that stands on
   the stage (unit.css) moves nothing */
LP.seePanel = (p, again) => { const sc = p.closest('.u-scroll'); if (!sc || getComputedStyle(p).position === 'fixed') return; const seg = sc.querySelector('.u-seg:not([hidden])'), S = sc.getBoundingClientRect(), lo = S.top + (seg ? seg.offsetHeight : 0) + 8, hi = S.bottom - 12, box = e => e.getBoundingClientRect(), eq = p.querySelector('.eqk'), top = box(eq ? p.querySelector('input') : p).top, end = box(eq || p).bottom;
  if (eq && !again && end - top > hi - lo && sc.tall) { sc.tall(true); return LP.seePanel(p, true); }
  /* still too high: the values go in one row that slides sideways, so that they, the box and the = key are in view together */
  const chips = p.querySelector('.chips:not(.slide)'); if (eq && chips && end - top > hi - lo) { chips.classList.add('slide'); return LP.seePanel(p, true); }
  const dy = Math.min(Math.max(0, end - hi), top - lo) || (top < lo ? top - lo : 0); if (Math.abs(dy) > 1) sc.scrollBy({ top: dy, behavior: 'auto' }); };
/* a.vals: [name, value, unit, text]: the text is the value as the question prints it, so the two never differ. answerIn: the box "Use as answer" fills; next(): the box to fill once that one is answered. With none open there is no such button */
function calcPanel(el, st, a, answerIn, next) {
  const free = x => !!x && x.isConnected && !x.disabled, into = () => free(answerIn) ? answerIn : [next && next()].find(free);
  const K = ['7', '8', '9', '÷', '⌫', '4', '5', '6', '×', 'C', '1', '2', '3', '−', '(', '0', '.', 'Ans', '+', ')', 'sin', 'cos', 'tan', 'π', '√', 'sin⁻¹', 'cos⁻¹', 'tan⁻¹', '^', 'ln', 'log', '='];
  const chips = (a.vals || []).map(([n, v, u, f]) => `<button class="mini" data-v="${v}" title="Insert ${esc(n)}">${n} = ${f ?? LP.f(v, Math.min(3, (String(+(+v).toPrecision(6)).split('.')[1] || '').length))} ${u}</button>`).join('');
  const KN = { '⌫': 'delete last', 'C': 'clear', '√': 'square root', '−': 'minus', '×': 'times', '÷': 'divide by', '^': 'to the power of', 'sin⁻¹': 'inverse sine', 'cos⁻¹': 'inverse cosine', 'tan⁻¹': 'inverse tangent', 'π': 'pi', 'Ans': 'previous answer', '=': 'equals', '(': 'open bracket', ')': 'close bracket', '.': 'decimal point', '+': 'plus' };
  el.innerHTML = `<h3>Calculator</h3><input aria-label="Calculator expression" value="${esc(st.calc || '')}" spellcheck="false" autocomplete="off"><div class="out" aria-live="polite"></div><div class="keys">${K.map(k => `<button class="${k === '=' ? 'eqk' : ''}" data-k="${k}"${KN[k] ? ` aria-label="${KN[k]}"` : ''}>${k}</button>`).join('')}</div>`;
  if (chips) el.querySelector(LP.phone() ? '.out' : '.keys').insertAdjacentHTML('afterend', `<div class="chips">${chips}</div>`);   // on a phone above the keys: the question's numbers are in view while typing
  const inp = el.querySelector('input'), out = el.querySelector('.out'), touch = matchMedia('(pointer: coarse)').matches;
  if (touch) inp.setAttribute('inputmode', 'none');   // on a phone the keys are the keyboard: tapping them must not open the system one
  const put = t => { const a0 = inp.selectionStart ?? inp.value.length, b0 = inp.selectionEnd ?? a0; inp.value = inp.value.slice(0, a0) + t + inp.value.slice(b0); inp.setSelectionRange(a0 + t.length, a0 + t.length); st.calc = inp.value; if (!touch) inp.focus(); };
  const run = () => {
    try { const v = calcEval(inp.value, calcAns, null, (a.vals || []).map(x => +x[1])); if (!Number.isFinite(v)) throw Error(/\/\s*0(?![\d.])|÷\s*0(?![\d.])/.test(inp.value) ? 'Cannot divide by 0' : 'No answer: the result is too large or not a number'); if (Math.abs(v) > 1e15 && /tan/.test(inp.value)) throw Error('tan(90°) has no value'); calcAns = v; out.innerHTML = `= <strong>${fmtCalc(v)}</strong> <button class="mini" data-use${into() ? '' : ' hidden'}>Use as answer</button>`;
      out.querySelector('[data-use]').onclick = () => { const box = into(); if (box) { box.value = String(+v.toPrecision(6)); box.focus({ preventScroll: true }); box.scrollIntoView({ block: 'center', behavior: 'auto' }); } }; }
    catch (err) { out.textContent = err.message; }
  };
  if (st.calc) try { run(); } catch (e) {}   // reopened: the result is shown again with its expression
  el.querySelectorAll('.keys button').forEach(b => b.onclick = () => {
    const k = b.dataset.k;
    if (k === '=') run(); else if (k === 'C') { inp.value = ''; st.calc = ''; out.textContent = ''; if (!touch) inp.focus(); }
    else if (k === '⌫') { inp.value = inp.value.slice(0, -1); st.calc = inp.value; if (!touch) inp.focus(); }
    else put(['sin', 'cos', 'tan', 'sin⁻¹', 'cos⁻¹', 'tan⁻¹', 'ln', 'log', '√'].includes(k) ? k + '(' : k);
  });
  el.querySelectorAll('.chips button').forEach(b => b.onclick = () => put(b.dataset.v));
  inp.oninput = () => { st.calc = inp.value; };
  inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); run(); } };
}

/* ---------- page skeleton ---------- */
const SKELETON = `
<a class="skip" href="#lesson-main">Skip to the lesson</a>
<header><h1></h1><span class="tag"></span><button class="linkish" id="tx">Transcript</button><a class="keylink" hidden>Symbols</a><a class="back" href="../../index.html">All lessons</a><span class="hkeys">Keys: ← → steps · P play</span></header>
<nav class="chapters" aria-label="Chapters"></nav>
<main id="lesson-main" tabindex="-1">
  <section class="card" hidden aria-live="polite"></section>
  <div class="board"><div id="eq" role="img"></div><div id="ghosts" aria-hidden="true"></div></div>
  <svg class="scale" viewBox="0 0 400 210" aria-hidden="true" hidden>
    <polygon points="170,205 230,205 200,190" fill="var(--ink-3)"/>
    <line x1="200" y1="50" x2="200" y2="196" stroke="var(--ink-3)" stroke-width="4"/>
    <line class="beam" x1="70" y1="50" x2="330" y2="50" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/>
    <circle cx="200" cy="50" r="7" fill="var(--ink)"/>
    ${['panL', 'panR'].map(id => `<g class="pan" id="${id}"><line x1="0" y1="0" x2="-45" y2="80" stroke="var(--ink-3)" stroke-width="2"/><line x1="0" y1="0" x2="45" y2="80" stroke="var(--ink-3)" stroke-width="2"/><path d="M-55 80 Q0 110 55 80 Z" fill="var(--stage-glow)" stroke="var(--ink)" stroke-width="2"/><text x="0" y="72" text-anchor="middle"></text></g>`).join('')}
  </svg>
  <div class="pic" hidden></div>
  <section class="ask" hidden></section>
  <section class="end" hidden></section>
</main>
<div class="controls">
  <div class="caption"><p id="cap" aria-live="off"></p></div>
  <div class="row">
    <button class="btn" id="prev" aria-label="Previous step" aria-keyshortcuts="ArrowLeft">‹</button>
    <button class="btn primary" id="play" aria-keyshortcuts="P">▶ Play</button>
    <button class="btn" id="next" aria-label="Next step" aria-keyshortcuts="ArrowRight">›</button>
    <button class="btn" id="again">Explain again, slower</button>
    <span class="spacer"></span>
    <span class="count" id="count"></span>
    <label>Speed <select id="rate"><option value="0.75">0.75×</option><option value="0.85">0.85×</option><option value="0.9">0.9×</option><option value="1" selected>1×</option><option value="1.1">1.1×</option><option value="1.2">1.2×</option><option value="1.4">1.4×</option></select></label>
    <label><input type="checkbox" id="voice" checked> Voice</label>
    <label title="Show the words being spoken"><input type="checkbox" id="cc"> Captions</label>
    <label title="Move to the next step by itself"><input type="checkbox" id="auto"> Auto</label>
    <span class="keys-hint">Keyboard: ← → steps · P play</span>
  </div>
  <div class="track" aria-label="Lesson steps"></div>
</div>`;

function start() {
  const L = window.LESSON;
  if (!L) return;   // a practice page loads the player for its helpers only
  /* a unit page (kit/DESIGN.md §13; built by tools/build-units.mjs) gives the player a root, [data-lesson-root], on its sheet:
     the Watch mounts there, never over the whole page, and kit/lesson/unit.js moves the picture parts onto the stage
     on "jet:lesson-mount". A Watch page of its own (watch.html) still takes the body. */
  const ROOT = document.querySelector('[data-lesson-root]');
  if (ROOT) ROOT.innerHTML = SKELETON.replace(/<a class="skip"[^>]*>[^<]*<\/a>/, '').replace('<main id="lesson-main"', '<div id="lesson-main"').replace('</main>', '</div>');
  else { document.body.innerHTML = SKELETON; document.title = `${L.title} · narrated lesson`; }
  const $ = s => document.querySelector(s);
  if (ROOT) document.dispatchEvent(new CustomEvent('jet:lesson-mount', { detail: { L } }));
  $('header h1').textContent = L.title; $('header .tag').textContent = L.tag || '';
  if (L.back) $('header .back').setAttribute('href', L.back);
  if (L.backLabel) $('header .back').textContent = L.backLabel;
  const B = L.steps, CH = L.chapters;
  const eqEl = $('#eq'), ghostEl = $('#ghosts'), boardEl = $('.board'), cap = $('#cap'), askEl = $('.ask'), scaleEl = $('.scale'), picEl = $('.pic'), cardEl = $('.card'), endEl = $('.end');
  const reduce = window.JetTheme ? JetTheme.reducedMotion() : matchMedia('(prefers-reduced-motion: reduce)').matches;   // the OS setting, or #rm (DESIGN.md §1)
  $('#lesson-main').classList.toggle('asks', B.some(b => b.ask) && B.some(b => /data-stage=/.test(b.pic || '')));   // pictures that morph: a desktop keeps the question column on every step (player.css), a fixed stage

  /* board */
  const subs = t => t.replace(/[₀-₉]/g, c => `<span class="sb">${'₀₁₂₃₄₅₆₇₈₉'.indexOf(c)}</span>`).replace(/ṁ/g, '<span class="mdot" role="img" aria-label="ṁ">m</span>');   // ṁ: the serif face has no ṁ, so its dot is drawn over the serif m (player.css .mdot)
  /* a board variable's quantity, by its text without subscripts (U₂ is U): the term is drawn in that quantity's colour (the
     picture's --q-*), and a picture part with the same data-q swells with it. A product of symbols takes the colour of its
     one velocity (r₂Vθ₂ is swirl; ωr is U, blade); anything else (Δh₀, ṁ, r, P/ṁ, U₂Vθ₂, a bracket) keeps the ink */
  const QOF = { 'U': 'blade', 'ω': 'blade', 'Vθ': 'swirl', 'Cx': 'axial', 'W': 'rel' };
  const qOf = t => { const s = t.replace(/[₀-₉]/g, ''); if (QOF[s]) return QOF[s];
    const f = s.match(/Vθ|Cx|ṁ|[UWrω]/g) || []; if (f.join('') !== s) return '';
    const v = f.filter(x => QOF[x] && x !== 'ω'); return v.length === 1 ? QOF[v[0]] : !v.length && f.includes('ω') && f.includes('r') ? 'blade' : ''; };
  const tok = s => { const [k, t, c = ''] = s.split('|'), q = c === 'v' && qOf(t); return `<span class="tk ${c}" data-k="${k}"${q ? ` data-q="${q}"` : ''}>${subs(t)}</span>`; };
  const item = it => typeof it === 'string' ? tok(it) : `<span class="frac"><span class="num">${it.f[0].map(item).join('')}</span><span class="den">${it.f[1].map(item).join('')}</span></span>`;
  const plain = it => typeof it === 'string' ? LP.boardText(it.split('|')[1]) : `(${it.f[0].map(plain).join(' ')}) / (${it.f[1].map(plain).join(' ')})`;
  /* step.eqAt = { n: eq }: while the step's own narration plays, the board is eqAt[k] for the largest k <= the sentence
     (reduced motion too: the board changes with the voice, without moving); not playing, done, answer feedback or
     "Explain again": step.eq, the final state */
  const eqEnd = b => { const st = work[B.indexOf(b)]; return b.eqDone && b.ask && st && st.done ? b.eqDone : b.eq; };   // the final board: the answer on it once it is given
  const eqFor = (b, on) => { if (!b.eqAt || on < 0) return eqEnd(b); const ks = Object.keys(b.eqAt).map(Number).sort((x, y) => y - x), k = ks.find(n => n <= on); return k === undefined || k === ks[0] ? (eqEnd(b) === b.eqDone ? b.eqDone : k === undefined ? b.eq : b.eqAt[k]) : b.eqAt[k]; };
  let eqShown = null;
  const BGO = 200, BMO = 750;   // the board's beats: old terms out, then the kept terms slide
  const eqHTML = ([l, r]) => r ? `<span class="side">${l.map(item).join('')}</span>${tok('eq|=|o')}<span class="side">${r.map(item).join('')}</span>` : `<span class="side">${l.map(item).join('')}</span>`;
  const eqSize = (q, box) => { q.style.fontSize = ''; const w = box.clientWidth - 16, sw = q.scrollWidth; if (sw > w && w > 0) q.style.fontSize = (parseFloat(getComputedStyle(q).fontSize) * w / sw).toFixed(1) + 'px'; };   // a long equation shrinks to fit its board, never cut
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { if (eqEl.firstChild && !boardEl.classList.contains('off')) eqSize(eqEl, boardEl); });   // sized before its font was there, it stayed too small
  /* how much higher than now the board gets while this step's line is said (eqAt), measured on a hidden copy: the caption box leaves room for it */
  const eqGrows = b => { if (!b.eqAt) return 0; const now = boardEl.offsetHeight, c = boardEl.cloneNode(true), q = c.querySelector('#eq'); c.classList.remove('off'); c.style.cssText = `position:absolute;visibility:hidden;width:${boardEl.parentNode.clientWidth}px`; boardEl.after(c); let h = 0;
    for (const e of new Set([eqEnd(b), ...Object.values(b.eqAt)])) if (e) { q.innerHTML = eqHTML(e); eqSize(q, c); h = Math.max(h, c.offsetHeight + (now ? 0 : 12)); } c.remove(); return Math.max(0, h - now); };
  function renderEq(b, e = eqFor(b, playing ? 0 : -1)) {   // a step that starts playing opens on its sentence-0 board
    eqShown = e;
    if (!e) { boardEl.classList.add('off'); eqEl.innerHTML = ''; eqEl.removeAttribute('aria-label'); return; }
    boardEl.classList.remove('off');
    const board = ghostEl.getBoundingClientRect(), old = new Map();
    ghostEl.style.fontSize = getComputedStyle(eqEl).fontSize;   // the old terms fade at the size they were drawn (a long board shrinks to fit)
    eqEl.querySelectorAll('[data-k]').forEach(el => old.set(el.dataset.k, { el, r: el.getBoundingClientRect() }));
    const [Lf, Rt] = e;
    eqEl.innerHTML = eqHTML(e);
    eqEl.setAttribute('aria-label', Rt ? `${Lf.map(plain).join(' ')} = ${Rt.map(plain).join(' ')}` : Lf.map(plain).join(' '));
    (b.hl || []).forEach(k => eqEl.querySelector(`[data-k="${k}"]`)?.classList.add('hl'));
    (b.st || []).forEach(k => eqEl.querySelector(`[data-k="${k}"]`)?.classList.add('st'));
    eqSize(eqEl, boardEl);   // before the terms are measured, so a slide ends where the term stays
    /* three beats, so no two terms ever pass through each other: the old terms with no place on the new board fade out where
       they stand (BGO); then the terms that stay slide to their new places (BMO); then the new terms fade in at theirs, once
       the sliding terms are mostly past (at once when nothing slides) */
    const seen = new Set(), moves = [], fresh = [];
    eqEl.querySelectorAll('[data-k]').forEach(el => {
      const k = el.dataset.k; seen.add(k);
      const o = old.get(k), n = el.getBoundingClientRect();
      if (o) { const dx = o.r.left - n.left, dy = o.r.top - n.top; if (dx || dy) moves.push([el, dx, dy, n]); }
      else fresh.push([el, n]);
    });
    const gone = [...old].filter(([k]) => !seen.has(k)), hold = gone.length ? BGO : 0;
    if (!reduce) {
      moves.forEach(([el, dx, dy]) => el.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: BMO, delay: hold, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'backwards' }));
      // a new term waits until every sliding term has passed its place for good (sampled along the slide's easing), at least 30 % in
      const cross = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0;
      const at = ([, dx, dy, r], p) => { const k = 1 - ease(p); return { left: r.left + dx * k, right: r.right + dx * k, top: r.top + dy * k, bottom: r.bottom + dy * k }; };
      const clear = r => { let p = 1; for (let i = 20; i >= 0; i--) { if (moves.some(m => cross(at(m, i / 20), r))) break; p = i / 20; } return p; };
      fresh.forEach(([el, r]) => el.animate([{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: moves.length ? hold + BMO * Math.max(.3, clear({ left: r.left - 2, right: r.right + 2, top: r.top - 16, bottom: r.bottom + 2 })) : Math.max(hold, 220), easing: 'ease-out', fill: 'backwards' }));   // in after the old terms have gone (never two boards at once)
    }
    gone.forEach(([k, { el, r }]) => {
      if (reduce || !board.width) return;
      const g = el.cloneNode(true);
      g.style.left = (r.left - board.left) + 'px'; g.style.top = (r.top - board.top) + 'px';
      ghostEl.appendChild(g);
      g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: BGO, easing: 'ease-out', fill: 'forwards' }).onfinish = () => g.remove();   // out where it stood, before anything moves
    });
  }
  function renderScale(b) {
    if (b.scale === undefined) { scaleEl.setAttribute('hidden', ''); return; }
    scaleEl.removeAttribute('hidden');
    const th = b.scale * Math.PI / 180, c = Math.cos(th) * 130, s = Math.sin(th) * 130;
    scaleEl.querySelector('.beam').style.transform = `rotate(${b.scale}deg)`;
    $('#panL').style.transform = `translate(${200 - c}px,${50 - s}px)`;
    $('#panR').style.transform = `translate(${200 + c}px,${50 + s}px)`;
    $('#panL text').textContent = b.pans[0]; $('#panR text').textContent = b.pans[1];
  }
  /* Keyed morph: a step next to the last one (idx +/- 1) whose picture has the same data-stage tweens its data-k parts
     (SMIL, so they share the picture's clock) and the viewBox, fades the rest in and the old unmatched parts out.
     Any other change (another stage, a jump, reduced motion) cuts with the short fade. */
  const MO = 750, ease = p => { let a = 0, z = 1, t = p; for (let i = 0; i < 20; i++) { t = (a + z) / 2; if (3 * (1 - t) * (1 - t) * t * .65 + 3 * (1 - t) * t * t * .35 + t * t * t < p) a = t; else z = t; } return 3 * (1 - t) * t * t + t * t * t; };   // cubic-bezier(.65,0,.35,1), for the viewBox
  const GEO = { line: ['x1', 'y1', 'x2', 'y2'], circle: ['cx', 'cy', 'r'], ellipse: ['cx', 'cy', 'rx', 'ry'], text: ['x', 'y'], rect: ['x', 'y', 'width', 'height'], path: ['d'] };
  const QUIET = /^(defs|style|title|desc|animate|animateTransform|animateMotion|set)$/;
  const kept = new WeakSet();   // parts that arrived by morph: already shown, so cuePic's sentence-0 reset leaves them be
  /* a tween of mo ms whose first hold ms keep the old value (data-mo-hold): values from;from;to, so the old geometry shows
     during the hold (a SMIL begin offset would show the new attribute until it starts) */
  const tween = (el, name, from, to, tag = 'animate', type, mo = MO, hold = 0) => {
    if (from == null || to == null || from === to) return;
    const a = document.createElementNS(el.namespaceURI, tag), h = Math.min(.9, hold / mo).toFixed(4);
    Object.entries({ attributeName: name, dur: mo + 'ms', fill: 'freeze', begin: 'indefinite', calcMode: 'spline', class: 'lp-mo',
      ...(hold > 0 ? { values: `${from};${from};${to}`, keyTimes: `0;${h};1`, keySplines: '0 0 1 1;.65 0 .35 1' } : { from, to, keyTimes: '0;1', keySplines: '.65 0 .35 1' }) }).forEach(([k, v]) => a.setAttribute(k, v));
    if (type) a.setAttribute('type', type);
    el.appendChild(a); a.beginElement();
  };
  /* the maximal parts of el that hold no matched part (those fade); the matched parts' ancestors are walked into */
  const loose = (el, hit, out = []) => { for (const c of el.children) { if (QUIET.test(c.tagName) || hit.has(c)) continue; if ([...hit].some(h => c.contains(h))) loose(c, hit, out); else out.push(c); } return out; };
  /* A picture sets the morph INTO itself on its root <svg> (lane R1's hook; reduced motion never morphs, so ignores both):
       data-mo="ms"       the whole morph, from Next to the end state (default MO, 750). With data-mo, the new unmatched parts
                          fade in from 66 % of it, so new labels arrive once the geometry has nearly settled; the old words stay until then.
       data-mo-hold="ms"  the old geometry (and the frame) holds still that long while the old parts fade, then the tween runs
                          over the rest of data-mo. */
  const moOf = svg => { const mo = Math.max(200, +svg.dataset.mo || MO), hold = Math.max(0, Math.min(+svg.dataset.moHold || 0, mo - 200)); return { mo, hold, set: !!+svg.dataset.mo }; };
  let morphAt = -1e9, morphLate = 0;   // a cued part that shows as its picture morphs in waits for the picture it annotates (cuePic)
  function morph(was, svg) {
    const { mo, hold, set } = moOf(svg), run = mo - hold, small = ROOT && matchMedia(NARROW).matches; morphAt = performance.now(); morphLate = set ? mo * .66 : 300;   // small: on a phone the words keep one size on the screen while the frame zooms (below), old and new
    const nu = new Map(), ks = new Map();   // ks: old part -> new part, same data-k and tag
    svg.querySelectorAll('[data-k]').forEach(e => nu.set(e.dataset.k, e));
    was.querySelectorAll('[data-k]').forEach(e => { const n = nu.get(e.dataset.k); if (n && n.tagName === e.tagName) ks.set(e, n); });
    const fn = s => /^\s*(translate|rotate|scale)\(([^)]*)\)\s*$/.exec(s || '');
    ks.forEach((n, o) => {
      for (let p = n; p && p !== svg; p = p.parentElement) if (p.hasAttribute('data-at')) { p.classList.add('at'); kept.add(p); }
      (GEO[n.tagName] || []).forEach(a => tween(n, a, o.getAttribute(a), n.getAttribute(a), 'animate', undefined, mo, hold));
      const t0 = fn(o.getAttribute('transform')), t1 = fn(n.getAttribute('transform'));
      if (t0 && t1 && t0[1] === t1[1]) tween(n, 'transform', t0[2].trim(), t1[2].trim(), 'animateTransform', t0[1], mo, hold);
    });
    loose(svg, new Set(ks.values())).forEach(e => e.hasAttribute('data-at') || e.animate([{ opacity: 0, offset: 0 }], set ? small && (e.matches('text') || e.querySelector('text')) ? { duration: 110, delay: mo * .68, easing: 'ease-out', fill: 'backwards' } : { duration: mo * .2, delay: mo * .66, easing: 'ease-out', fill: 'backwards' } : { duration: 400, delay: 200, easing: 'ease-out', fill: 'backwards' }));   // new parts fade in once the old ones are mostly gone, so the two never overprint (cued parts build with the voice)
    const oldHit = new Set(ks.keys()), twin = el => {   // the new picture's element in el's place: the same matched part, or as many levels above one
      if (el === was) return svg; if (ks.has(el)) return ks.get(el);
      const d = [...oldHit].find(h => el.contains(h)); let n = ks.get(d);
      for (let p = d; n && p !== el; p = p.parentElement) n = n.parentElement;
      return n && svg.contains(n) ? n : svg;
    };
    loose(was, oldHit).forEach(o => {   // old parts with no match: moved over as ghosts, behind the new ones, faded out
      if (o.matches('[data-at]:not(.at)')) return;
      const host = twin(o.parentElement);
      o.querySelectorAll('[data-at]:not(.at), .lp-mo').forEach(e => e.remove());
      [o, ...o.querySelectorAll('*')].forEach(e => ['id', 'data-k', 'data-at', 'data-hi'].forEach(a => e.removeAttribute(a)));
      o.style.pointerEvents = 'none'; host.insertBefore(o, host.firstChild);
      const words = set && (o.matches('text') || o.querySelector('text'));   // a long morph (data-mo) keeps the old words until just before the new ones arrive, so the picture is never without labels
      if (small && set) [o, ...o.querySelectorAll('text')].filter(e => e.matches('text')).forEach(e => { e.classList.add('mo-was'); e.animate([{ opacity: 0 }], { duration: 90, delay: mo * .42, easing: 'ease-out', fill: 'forwards' }); });
      o.animate([{ opacity: 0 }], small && set ? { duration: 180, delay: mo * .5, easing: 'ease-out', fill: 'forwards' } : { duration: 250, delay: words ? Math.max(0, mo * .66 - 130) : 0, easing: 'ease-out', fill: 'forwards' }).onfinish = () => o.remove();   // else gone within 250 ms
    });
    const v0 = was.getAttribute('viewBox'), v1 = svg.getAttribute('viewBox');   // LP.crop fits each picture: the frame glides, never jumps
    if (v0 && v1 && v0 !== v1) {
      const a = v0.split(/[\s,]+/).map(Number), z = v1.split(/[\s,]+/).map(Number), t0 = performance.now();
      const texts = small && set ? [...svg.querySelectorAll('text')].filter(e => !e.closest('defs')) : [], bx = svg.getBoundingClientRect(), k = v => Math.min(bx.width / v[2], bx.height / v[3]) || 1;
      const even = v => texts.forEach(e => { e.style.transformBox = 'fill-box'; e.style.transformOrigin = '50% 50%'; e.style.scale = v ? (k(e.classList.contains('mo-was') ? a : z) / k(v)).toFixed(3) : ''; if (!v) e.style.transformBox = e.style.transformOrigin = ''; });
      const step = t => { if (!svg.isConnected) return; const p = Math.max(0, Math.min(1, (t - t0 - hold) / run)), e = ease(p); const v = a.map((v, i) => v + (z[i] - v) * e); svg.setAttribute('viewBox', p < 1 ? v.map(n => n.toFixed(1)).join(' ') : v1); even(p < 1 ? v : null); if (p < 1) requestAnimationFrame(step); else svg.style.aspectRatio = ''; };
      svg.style.aspectRatio = `${z[2]} / ${z[3]}`;   // the box takes its final shape at once (the frame glides inside it): nothing below it moves during the glide
      svg.setAttribute('viewBox', v0); even(a); requestAnimationFrame(step);
    }
    setTimeout(() => svg.querySelectorAll('.lp-mo').forEach(a => a.remove()), mo + 100);   // frozen at the end, then gone: the attributes already hold the end state
  }
  /* every step: the picture's loops run again (SMIL clock and CSS animations), so a morph never starts on a paused clock */
  const wake = svg => {
    clearTimeout(idleT);
    if (reduce || !svg) return;
    if (svg.unpauseAnimations) svg.unpauseAnimations();
    svg.getAnimations({ subtree: true }).forEach(a => { if (a.animationName && a.effect && a.effect.target) a.effect.target.style.animationPlayState = 'running'; });
    loopsOn = true;
  };
  /* ...and stop again when nobody is listening (R8): 4 s after the line ends, 4 s after a render that is never played,
     and while the tab is hidden (back on show only if they were running). The air stops; the picture stays whole. */
  const IDLE = 4000;
  let idleT = 0, loopsOn = false, showWake = false;
  const sleep = svg => {
    loopsOn = false; if (!svg) return;
    if (svg.pauseAnimations) svg.pauseAnimations();
    svg.getAnimations({ subtree: true }).forEach(a => { if (a.animationName && a.effect && a.effect.target && a.effect.getTiming().iterations === Infinity) a.effect.target.style.animationPlayState = 'paused'; });
  };
  const idle = () => { clearTimeout(idleT); idleT = setTimeout(() => { showWake = false; sleep(picEl.querySelector('svg')); }, IDLE); };
  document.addEventListener('visibilitychange', () => {
    const svg = picEl.querySelector('svg');
    if (document.visibilityState === 'hidden') { showWake = showWake || loopsOn; sleep(svg); }
    else if (showWake) { showWake = false; wake(svg); if (!talking()) idle(); }
  });
  /* a line is being spoken: renderCaption showed one of its sentences, the line has not ended, and nothing hushed it since */
  let saidTok = -1, saidLast = false, speaking = false;
  const talking = () => speaking && saidTok === sayTok;
  const cueLoops = (text, on) => {   // from renderCaption: a sentence starts (loops run), or the caption shows whole
    if (on >= 0) { saidTok = sayTok; saidLast = on === sentences(text).length - 1; speaking = true; clearTimeout(idleT); if (!loopsOn) wake(picEl.querySelector('svg')); return; }
    if (talking() && !saidLast) return;   // the caption redrawn mid-line (Captions or Voice ticked): the line goes on
    speaking = false; idle();
  };
  let lastPic = null, lastAt = -1; const NARROW = '(max-width:599.98px)', SHORT = NARROW + ',(max-height:439.98px)';   // SHORT: a phone, upright or on its side
  function renderPic(b) {
    const near = Math.abs(idx - lastAt) === 1; lastAt = idx;
    const pic = ROOT && matchMedia(SHORT).matches && b.picNarrow || b.pic;   // picNarrow: the same moment drawn for a phone's short, wide stage
    if (!pic) { picEl.hidden = true; picEl.innerHTML = ''; lastPic = null; return; }
    picEl.hidden = false;
    if (pic !== lastPic) {
      const was = picEl.querySelector('svg');
      picEl.innerHTML = pic; lastPic = pic;
      const svg = picEl.querySelector('svg'); LP.crop(svg);
      if (!reduce && near && was && svg && was.dataset.stage && was.dataset.stage === svg.dataset.stage) morph(was, svg);
      else if (!reduce) picEl.animate([{ opacity: .3 }, { opacity: 1 }], { duration: 400 });
    }
    wake(picEl.querySelector('svg'));
  }
  function renderCard(b) {
    if (!b.card) { cardEl.hidden = true; cardEl.innerHTML = ''; return; }
    const c = b.card; cardEl.hidden = false;
    cardEl.innerHTML = `${c.kick ? `<p class="kick">${c.kick}</p>` : ''}${c.title ? `<h2${ROOT ? ' aria-level="3"' : ''}>${c.title}</h2>` : ''}${c.big ? `<div class="big">${c.big}</div>` : ''}${c.body ? `<p>${c.body}</p>` : ''}${c.src ? `<p class="src">Source: ${c.src}</p>` : ''}${c.cta ? `<p><a class="btn primary" href="${c.cta.href}">${c.cta.label}</a></p>` : ''}`;
  }
  const capOn = () => $('#cc').checked || !$('#voice').checked;
  /* shown: words no voice says (Explain again in a lesson with a recording): in view with Captions off too, and given to a screen reader */
  function renderCaption(text, on = -1, tail = false, shown = false) { cap.parentElement.classList.toggle('quiet', !capOn() && !shown); cap.setAttribute('aria-live', shown ? 'polite' : capLive()); cap.innerHTML = sentences(text).map((s, i) => `<span class="s${i === on ? ' on' : ''}">${s}</span>`).join(' '); if (L.capFit) L.capFit(on >= 0, shown); scrollCap(tail); capEdge(); hiQ.clear(); cuePic(text, on); cueEq(text, on); hiBoard(); cueLoops(text, on); }
  /* the caption box holds three lines (player.css) and scrolls inside itself: the sentence being spoken in the middle of it
     (its start at the top when it is longer than the box); the whole line, or none spoken, from the top */
  const scrollCap = tail => { const s = cap.querySelector('.s.on') || (tail ? cap.lastElementChild : null);   // the line has ended (tail): its last sentence stays in view if (cap.scrollHeight <= cap.clientHeight + 1) return;
    let top = 0; if (s) { const r = s.getBoundingClientRect(), c = cap.getBoundingClientRect(), lh = parseFloat(getComputedStyle(cap).lineHeight) || 20;   // whole lines only, never half a line at the edges
      const first = Math.floor((cap.scrollTop + r.top - c.top) / lh + .01), n = Math.max(1, Math.round(r.height / lh)), rows = Math.round(cap.clientHeight / lh);
      top = (first - Math.max(0, Math.floor((rows - n) / 2))) * lh; }
    cap.scrollTo({ top: Math.max(0, Math.round(top)), behavior: reduce || !s ? 'auto' : 'smooth' }); };
  /* the caption window fades at an edge with hidden text beyond it (player.css): on every scroll, and on every redraw */
  const capEdge = () => { const more = cap.scrollHeight > cap.clientHeight + 1; cap.classList.toggle('up', more && cap.scrollTop > 1); cap.classList.toggle('down', more && cap.scrollTop + cap.clientHeight < cap.scrollHeight - 1); };
  cap.addEventListener('scroll', capEdge, { passive: true });
  const cueEq = (text, on) => { const b = B[idx]; if (!b) return; const e = text === b.say ? eqFor(b, on) : eqEnd(b); if (e !== eqShown) renderEq(b, e); };

  /* Picture cues: the one written contract (owner, 2026-12-18; docs/plans/m1-visuals-2026-12-18.md, decision D8).
     Pictures are SVG strings a lesson builds (m1: turbo/m1/pics/*.js). The player owns all timing; a picture only marks
     its parts. docs/lessons/check.mjs enforces the static rules (marked "checked"); player/test/cues.mjs (lane A) the rest.
     Now:
       data-at="n"   the part draws in when sentence n of the step's narration starts (checked: n < sentences)
       data-hi="n"   the part is highlighted at sentence n (checked: n < sentences): its strokes swell ×1.8 and back with a
                     glow in its colour, and a board term of the same quantity (U, ω blade; Vθ swirl; Cx axial; W rel)
                     swells with it. Reduced motion: a still outline on the part and an underline on the term.
       Cues belong to the first step that shows the picture and to its own narration; answer feedback and "Explain
       again" leave the picture whole. Sentence 0 starts the build again. Not playing (on < 0), done, or a step that
       keeps the previous step's picture: everything shows at once.
       Reduced motion (round 4, S1; it used to show the end state at once): the build still follows the voice, sentence by
       sentence, but each part appears at once (no fade, no growing arrow), the picture's own CSS animations and
       transitions are off, eqAt still changes the board (without the slide), and a step change cuts (no morph, no fade).
       The answer reward: once the step's question is answered (Continue shows), the selector
         .pic:has(~ .ask .go:not([hidden]))   (or main:has(.ask .go:not([hidden])) inside a picture's own <style>)
       matches, on choice, number and formula questions alike, and stays matched when the learner comes back to the
       answered step. A picture shows its answer with it (a label that becomes the value, a needle that moves).
       data-label-done="…" on the <svg>  the picture's aria-label once the question is answered; before that its own
                     aria-label, which must not give the answer away (player.js picAlt).
       The first step on page load shows its picture whole and still: a build keyed on .at is held at its end, so it
       builds once, on Play. On a short screen (under 521 px) an answered question offers "Watch it in the picture", which
       scrolls the picture into view and renders it again from the start (its answer animations run again).
       Layout (player.css): on a desktop a stage lesson's picture is alone in the left column and the board and question
       sit in the right one; --picroom is the same at every scroll position, so a picture has one size on every step.
       data-q="blade|swirl|axial|rel"   the part's quantity colour, --q-* on the stage (checked: the token exists)
     Lane A adds (until then these attributes are inert):
       data-stage="id" on the <svg>  two neighbouring steps with the same stage morph instead of cutting
       data-k="id"   a part that carries over: matched by id across the morph, tweened (lines by x1/y1/x2/y2, paths by
                     SMIL d, so a path keeps its command letters: checked), and exempt from the sentence-0 reset
                     (checked: unique within a picture). Unmatched parts fade. Only idx +/- 1 morphs; any other jump
                     (#step=N, chips) renders the end state.
       step.eqAt = { n: eq }   the board becomes eq when sentence n starts (checked: n < sentences)
       data-mo="ms", data-mo-hold="ms" on the <svg> (lane R1)   the morph INTO this picture lasts data-mo (default 750), the
                     old geometry held still for the first data-mo-hold, new parts fading in over the last 30 % (moOf)
       Loops (CSS animations and SMIL) unpause on every step, pause a few seconds after the line ends or after render
       if Play is never pressed, and pause while the tab is hidden. Reduced motion: no morph; the new picture at once. */
  function cuePic(text, on) {
    const svg = picEl.querySelector('svg'), b = B[idx]; if (!svg || !b) return;
    if (reduce && svg.pauseAnimations) svg.pauseAnimations();   // SMIL motion (air through the fan) stops too
    /* reduced motion: a sentence that names no part keeps the outline on the last part named (§13: the voice is still there) */
    const keepHi = reduce && text === b.say && on > 0 && !svg.querySelector(`[data-hi="${on}"],[data-at="${on}"]`);
    if (!keepHi) svg.querySelectorAll('.lp-hi').forEach(el => el.classList.remove('lp-hi'));
    if (text !== b.say && on >= 0) return;
    const now = on < 0 || (idx > 0 && B[idx - 1].pic === b.pic);   // reduced motion builds per sentence too, each part at once (below)
    if (!now && on === 0) {   // a part that arrived by morph is already shown
      let off = 0; svg.querySelectorAll('[data-at]').forEach(el => kept.has(el) || (el.classList.contains('at') && ++off, el.classList.remove('at')));
      if (off) void svg.getBoundingClientRect();   // style flush: the parts are seen without .at, so a CSS animation keyed on .at starts again below
    }
    svg.querySelectorAll('[data-at]').forEach(el => {
      if (el.classList.contains('at') || !(now || +el.dataset.at <= on)) return;
      el.classList.add('at');
      const late = !reduce && !kept.has(el) && performance.now() - morphAt < 120 ? morphLate : 0;
      if (now && late) el.animate([{ opacity: 0, offset: 0 }], { duration: 350, delay: late, easing: 'ease-out', fill: 'backwards' });
      if (now || reduce) return;
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350, delay: late, easing: 'ease-out', fill: 'backwards' });
      const ease = 'cubic-bezier(.65,0,.35,1)';
      el.querySelectorAll('line, path').forEach(p => {
        if (getComputedStyle(p).strokeDasharray !== 'none') return;   // dashed guides just fade in
        if (p.tagName === 'line') {   // an arrow grows out of its tail, its head travelling with it
          p.style.transformBox = 'view-box'; p.style.transformOrigin = `${p.x1.baseVal.value}px ${p.y1.baseVal.value}px`;
          p.animate([{ transform: 'scale(0.001)' }, { transform: 'scale(1)' }], { duration: 700, delay: late, fill: 'backwards', easing: ease });
        } else { const n = p.getTotalLength(); if (n) p.animate([{ strokeDasharray: `${n} ${n}`, strokeDashoffset: n }, { strokeDasharray: `${n} ${n}`, strokeDashoffset: 0 }], { duration: 700, delay: late, fill: 'backwards', easing: ease }); }
      });
    });
    if (now) return;
    svg.querySelectorAll(`[data-hi="${on}"]`).forEach(el => {
      const q = qPart(el);
      if (reduce) { el.classList.add('lp-hi'); if (q) hiQ.add(q); return; }   // reduced motion: a still outline for the sentence, no swell
      if (el.dataset.hiDone === `${idx}:${on}`) return;
      el.dataset.hiDone = `${idx}:${on}`;
      if (q) hiQ.add(q);
      swell(el, q);
    });
    /* reduced motion (§13): the part this sentence draws in (data-at) is the part the voice is on, so it gets the outline too */
    if (reduce) svg.querySelectorAll(`[data-at="${on}"]`).forEach(el => el.classList.add('lp-hi'));
  }
  /* Highlight: the part swells (stroke ×1.8 and back, 600 ms, eased) and glows in its own colour (data-q, else its stroke,
     else the accent); the board's term for the same quantity (QOF) swells with it. Never an opacity blink. */
  const SWELL = 600, SHAPE = /^(line|path|circle|ellipse|rect|polyline|polygon)$/, hiQ = new Set();
  const qPart = el => el.dataset.q || el.closest('[data-q]')?.dataset.q || el.querySelector('[data-q]')?.dataset.q || '';
  const qColor = (el, q) => { const cs = getComputedStyle(el), v = q && cs.getPropertyValue(`--q-${q}`).trim(); if (v) return v;
    const s = [el, ...el.querySelectorAll('*')].filter(e => !/^(text|tspan)$/.test(e.tagName)).map(e => getComputedStyle(e).stroke).find(x => x && x !== 'none'); return s || cs.getPropertyValue('--accent').trim() || 'currentColor'; };
  const pulse = (from, to) => [{ ...from, easing: 'cubic-bezier(.3,0,.2,1)' }, { ...to, offset: .4, easing: 'cubic-bezier(.65,0,.35,1)' }, from];
  function swell(el, q) {
    const c = qColor(el, q);
    [el, ...el.querySelectorAll('*')].filter(e => SHAPE.test(e.tagName) && getComputedStyle(e).stroke !== 'none').forEach(e => {
      const w = parseFloat(getComputedStyle(e).strokeWidth) || 1;
      e.animate(pulse({ strokeWidth: w + 'px' }, { strokeWidth: w * 1.8 + 'px' }), { duration: SWELL });
    });
    el.animate(pulse({ filter: `drop-shadow(0 0 0 ${c})` }, { filter: `drop-shadow(0 0 5px ${c})` }), { duration: SWELL });
  }
  function hiBoard() {   // after cueEq, so a board that changes at this sentence swells its new term
    eqEl.querySelectorAll('.lp-hi').forEach(t => t.classList.remove('lp-hi'));
    hiQ.forEach(q => eqEl.querySelectorAll(`.tk[data-q="${q}"]`).forEach(t => {
      if (reduce) { t.classList.add('lp-hi'); return; }
      const c = getComputedStyle(t).getPropertyValue(`--q-${q}`).trim() || 'currentColor';
      t.animate(pulse({ transform: 'scale(1)' }, { transform: 'scale(1.2)' }), { duration: SWELL, composite: 'add' });   // on top of a FLIP move
      t.animate(pulse({ textShadow: `0 0 0 ${c}` }, { textShadow: `0 0 .3em ${c}` }), { duration: SWELL });
    }));
  }

  /* narration */
  const synth = window.speechSynthesis || null;
  // recorded narration (docs/lessons/voice/): one Opus clip per say line, embedded in the unit's voice.js, with each sentence's start time
  // for the caption highlight. One voice in a lesson: with a recording, what has no clip (replies, notes, Explain again) is text only, and the
  // browser's voice reads a step's line when its clip fails; without one it reads everything
  let VO = window.LESSON_VOICE;
  const probe = document.createElement('audio'), playable = v => v && v.clips && probe.canPlayType && probe.canPlayType(v.mime) ? v.clips : null;
  let clips = playable(VO);
  /* a unit page parses its embedded voice after the first paint (L.voiceLoading; unit.js calls __lesson.setVoice): until
     then Play reads "Loading the voice…" and is disabled, and the first picture and caption are already drawn (§13) */
  let voiceWait = !!(ROOT && L.voiceLoading), muted = false;
  /* the lesson has a recorded voice, also when this browser cannot play or read it */
  const recorded = () => VO && VO.clips ? Object.keys(VO.clips).length > 0 : !!(ROOT && L.voiceLoading);
  const againName = () => { $('#again').textContent = recorded() ? 'Explain again' : 'Explain again, slower'; }; againName();   // only a voice can be slower: beside a recording the text is shown, not read
  const voiceEvent = k => { if (L.onVoice) try { L.onVoice(k); } catch (e) {} };
  let voice = null, sayTok = 0, timer = 0, clip = null, sayingRec = false;
  const pickVoice = () => { if (!synth) return; const vs = synth.getVoices().filter(v => /^en/i.test(v.lang)); voice = vs.find(v => /Daniel|Samantha|Google UK English|Serena|Karen/i.test(v.name)) || vs[0] || null; };
  if (synth) { pickVoice(); synth.onvoiceschanged = pickVoice; } else if (!clips) { $('#voice').checked = false; $('#voice').disabled = true; }
  // testers and automated browsers never speak: ?mute, navigator.webdriver or a headless user agent turn the voice off for good
  if (/[?&]mute\b/.test(location.search) || navigator.webdriver || /Headless/i.test(navigator.userAgent)) { muted = true; $('#voice').checked = false; $('#voice').disabled = true; if (synth) synth.cancel(); }
  const rate = () => +$('#rate').value;
  function hush() { sayTok++; clearTimeout(timer); if (synth) synth.cancel(); if (clip) { clip.onended = clip.onerror = clip.ontimeupdate = null; clip.pause(); clip = null; } }
  // the learner's speed is remembered between visits (storage may be off: then it lasts this visit only)
  try { const r0 = localStorage.getItem('jet-lesson-rate'); if (r0 && $(`#rate option[value="${r0}"]`)) $('#rate').value = r0; } catch (e) {}
  $('#rate').addEventListener('input', () => { if (clip) clip.playbackRate = rate(); try { localStorage.setItem('jet-lesson-rate', $('#rate').value); } catch (e) {} });
  function synthSay(text, next, slow) {
    if (!synth) { timer = setTimeout(next, Math.max(1400, text.split(/\s+/).length / (2.7 * rate() * slow) * 1000)); return; }
    if (slow === 1 && sayingRec) voiceEvent('browser');   // the browser voice reads a line that has (or had) a recording
    const u = new SpeechSynthesisUtterance(text); u.rate = rate() * slow; if (voice) u.voice = voice;
    u.onend = next; u.onerror = next; synth.speak(u);
  }
  function speak(text, done, slow = 1) {
    hush();
    const my = sayTok, parts = sentences(text);
    let i = 0;
    const next = () => {
      if (my !== sayTok) return;
      if (i >= parts.length) { renderCaption(text, -1, true); return done(); }
      renderCaption(text, i);
      const part = parts[i++];
      if ($('#voice').checked && !$('#voice').disabled && synth) synthSay(aloud(part), next, slow);
      else timer = setTimeout(next, Math.max(1400, part.split(/\s+/).length / (2.7 * rate() * slow) * 1000));
    };
    const rec = clips && slow === 1 && clips[text];
    sayingRec = !!(ROOT && slow === 1 && text === (B[idx] || {}).say && (rec || !clips && L.voiceLoading));   // a step's own line: recorded, or the page carries recordings that cannot be used. A lesson without any has nothing to report
    if (!rec || !$('#voice').checked || $('#voice').disabled) return next();
    // the recorded line: the caption follows the sentence start times; if the clip will not play, the browser voice takes over from that sentence
    const a = clip = new Audio(`data:${VO.mime};base64,${rec.a}`); a.playbackRate = rate();
    const at = () => { let k = 0; rec.t.forEach((s, j) => { if (a.currentTime >= s) k = j; }); return k; };
    let on = -1;
    const fail = () => { if (a !== clip || my !== sayTok) return; clip = null; i = Math.max(0, on); voiceEvent('failed'); next(); };
    /* a play the learner did not start in this gesture (Auto, a resume) that the browser refuses: stop, and say so (§13) */
    const refused = e => { if (a !== clip || my !== sayTok) return; if (!(ROOT && e && e.name === 'NotAllowedError')) return fail(); hush(); playing = false; syncPlay(); voiceEvent('blocked'); };
    a.ontimeupdate = () => { const k = at(); if (k !== on) renderCaption(text, on = k); };
    a.onended = () => { if (a !== clip || my !== sayTok) return; clip = null; renderCaption(text); done(); };
    a.onerror = fail; renderCaption(text, on = 0); a.play().then(() => voiceEvent('playing'), refused);
  }

  /* a reply nobody reads aloud: the line it came into stops, as at Pause, and the caption is the step's own */
  const rest = () => { if (!playing) return; playing = false; hush(); renderCaption(B[idx].say); syncPlay(); };
  /* all of a text at once, for a lesson whose voice does not say it. The box is there first and the words come a frame later, so a screen reader hears them arrive */
  const showAll = t => { hush(); const my = sayTok; cap.parentElement.classList.remove('quiet'); cap.setAttribute('aria-live', 'polite'); requestAnimationFrame(() => { if (my === sayTok) renderCaption(t, -1, false, true); }); };

  /* keep el in view above the sticky control bar; top (if given) stays on screen too */
  const reveal = (el, top, again) => requestAnimationFrame(() => {
    if (ROOT) {   // a unit page: the sheet scrolls, never the page. top (the question's words) wins over el when both don't fit, and never goes under the parts control
      const sc = ROOT.closest('.u-scroll'); if (!sc || ROOT.closest('[hidden]')) return;
      const seg = sc.querySelector('.u-seg:not([hidden])'), S = sc.getBoundingClientRect(), lo = (seg ? seg.getBoundingClientRect().height : 0) + S.top + (el.dataset.t === 'sol' ? 4 : 12), foot = el.matches('.go') && top && getComputedStyle(el).position === 'sticky' ? el.offsetHeight + 24 : 0, hi = S.bottom - (el.dataset.t === 'sol' ? 2 : 16) - foot, r = (foot ? top : el).getBoundingClientRect(), t = (top || el).getBoundingClientRect();   // Continue is always in view (it sticks to the sheet's foot): the explanation is what comes into view above it
      if (el.dataset.t === 'sol' && !again && r.bottom - t.top > hi - lo && sc.tall) { sc.tall(true); return reveal(el, top, true); }   // the box, the reply and the worked solution's button together: a phone's sheet rises for them, as for the calculator, and falls with the answer
      let dy = r.bottom > hi ? r.bottom - hi : 0; if (Math.min(t.top, r.top) - dy < lo) dy = Math.min(t.top, r.top) - lo;
      if (Math.abs(dy) > 1) sc.scrollBy({ top: dy, behavior: reduce ? 'auto' : 'smooth' }); return; }
    const c = document.querySelector('.controls'), bar = getComputedStyle(c).position === 'sticky' ? c.getBoundingClientRect().top : innerHeight, r = el.getBoundingClientRect(), t = (top || el).getBoundingClientRect();
    if (dstack() && el !== askEl && askEl.contains(el)) return cardTo(el, top || (el.matches('.go') && askEl.querySelector('.fb:not([hidden])')) || el);   // Continue focused: the feedback's first line still first   // a phone's answered card: inside it, the page holds still
    if (docked() && el !== askEl && askEl.contains(el)) {   // the docked question card scrolls inside itself: the picture and the board never move
      const k = askEl.getBoundingClientRect(), lo = Math.max(k.top, 0) + 8, hi = Math.min(k.bottom, bar - 12) - 8;
      let dy = r.bottom > hi ? r.bottom - hi : 0;
      if (t.top - dy < lo) dy = t.top - lo;
      if (r.top < lo && !dy) dy = r.top - lo;
      const inCard = Math.max(-askEl.scrollTop, Math.min(dy, askEl.scrollHeight - askEl.clientHeight - askEl.scrollTop)), rest = Math.round(dy - inCard);
      if (inCard) askEl.scrollBy({ top: inCard, behavior: reduce ? 'auto' : 'smooth' });
      if (rest) scrollBy({ top: rest, behavior: reduce ? 'auto' : 'smooth' });   // only when the card is not where dockAsk put it (the page scrolled by hand)
      return;
    }
    let dy = r.bottom > bar - 12 ? r.bottom - (bar - 12) : 0;
    if (t.top - dy < 12) dy = t.top - 12;
    if (r.top < 0 && !dy) dy = r.top - 12;
    if (dy) scrollBy({ top: dy, behavior: reduce ? 'auto' : 'smooth' });
  });
  /* questions */
  const work = {};
  let askReveal = null;   // the arrival reveal, run again once the picture has its final size
  /* a desktop docks the question beside the picture (player.css, lane A2): the stage at the top of the screen, as on a
     step without a question, so the board, the picture and the question are all above the bar */
  const DOCK = '(min-width:1024px) and (min-height:521px)';   // the same query as the player.css dock
  /* where a step puts the page: the stage at the top of the screen, or, for a stage lesson on a desktop (board and question
     in their own column beside the picture, player.css), the top of the page, so the title and chapters stay in view and
     the picture has one size from the first paint (fitRoom) */
  const keepHead = () => $('#lesson-main').classList.contains('asks') && matchMedia(DOCK + ' and (min-height:700px)').matches;   // a short desktop (under 700 px) needs the header's room for the question card
  const stageY = () => keepHead() ? 0 : Math.max(0, $('#lesson-main').getBoundingClientRect().top + scrollY - 8);
  const docked = () => !askEl.hidden && !askEl.classList.contains('wide') && matchMedia(DOCK).matches;
  const barSticky = () => getComputedStyle(document.querySelector('.controls')).position === 'sticky';
  /* a phone (or a tablet) keeps the stack: the question heading just above the bar and as much of the picture as fits over
     it; never further down than the heading (the answer box is a scroll away), never further up than the picture's top */
  const stackAsk = pin => {
    const h = askEl.querySelector('h2'), c = document.querySelector('.controls'); if (!h || askEl.hidden || !barSticky()) return;
    const r = h.getBoundingClientRect(), pic = picEl.hidden ? null : picEl.querySelector('svg'), lo = r.bottom - (c.getBoundingClientRect().top - 12);
    const hi = Math.min(r.top - 12, pic ? pic.getBoundingClientRect().top - 8 : Infinity);
    let dy = lo > 0 ? Math.min(lo, r.top - 12) : hi < 0 ? Math.max(lo, hi) : 0;
    // arrived by a step (pin): the stage where every other step puts it (go_), so the picture holds still; lower only as far as the heading needs
    if (pin === true) { dy = $('#lesson-main').getBoundingClientRect().top - 8; if (lo - dy > 0) dy = Math.min(lo, r.top - 12); }
    if (Math.round(dy)) scrollBy({ top: dy, behavior: 'auto' });
  };
  const dockAsk = () => { if (askEl.hidden || askEl.classList.contains('wide')) return;
    if (matchMedia(DOCK).matches) { askEl.scrollTop = 0; scrollTo({ top: stageY(), behavior: 'auto' });
      return askEl.style.setProperty('--asktop', Math.max(0, askEl.getBoundingClientRect().top) + 'px'); }   // a short page that cannot scroll that far: the card ends above the bar all the same
    if (!focusAsk) requestAnimationFrame(stackAsk); };   // arriving by a step, go_ runs askReveal (stackAsk pinned, or fitDone) once the layout settles
  /* a phone (any stacked question) once it is answered: the feedback names something in the picture ("watch the needle"),
     so the page puts the whole picture at the top of the screen and the card under it becomes a window down to the bar
     (player.css .ask.dstack, at least DMIN tall) that scrolls inside itself to the feedback's first line and, when it fits,
     Continue; the rest of the card is a scroll away inside it, and › in the bar goes on too */
  const DMIN = 220;
  const dstack = () => !askEl.hidden && askEl.classList.contains('dstack');
  const cardTo = (el, top = el) => {   // scroll the answered card (never the page) so el shows, top's first line first
    const k = askEl.getBoundingClientRect(), y = e => e.getBoundingClientRect().top - k.top + askEl.scrollTop, room = askEl.clientHeight, pad = 12;
    let s = y(el) + el.getBoundingClientRect().height + pad - room; if (y(top) - pad < s) s = y(top) - pad;
    s = Math.max(0, Math.min(Math.round(s), askEl.scrollHeight - room)); if (Math.abs(s - askEl.scrollTop) > 1) askEl.scrollTo({ top: s, behavior: reduce ? 'auto' : 'smooth' });
  };
  const fitDone = () => {
    if (askEl.hidden || docked() || !barSticky() || askEl.classList.contains('wide')) return false;
    askEl.classList.add('dstack');
    const bar = document.querySelector('.controls').getBoundingClientRect().top, k = askEl.getBoundingClientRect(), p = picEl.hidden ? null : picEl.getBoundingClientRect();
    let dy = (p ? p.top : k.top) - 8, room = bar - 8 - (k.top - dy);   // the picture's top 8 px under the screen's top
    if (room < DMIN) { dy += DMIN - room; room = DMIN; }   // a picture too tall for both: the card keeps DMIN, the picture's top goes first
    const to = Math.max(0, Math.round(scrollY + dy));   // where the page goes, fixed now: the shorter card may pull the page up first
    askEl.style.setProperty('--doneroom', Math.floor(room) + 'px');
    const fb = askEl.querySelector('.fb'), go = askEl.querySelector('.go');
    cardTo(go && !go.hidden ? go : fb, fb && !fb.hidden ? fb : go);
    if (Math.abs(to - scrollY) > 0.5) scrollTo({ top: to, behavior: reduce ? 'auto' : 'smooth' });
    return true;
  };
  const lower = () => { const sc = ROOT && ROOT.closest('.u-scroll'); if (sc && sc.tall) sc.tall(false); };   // the sheet that rose for the calculator
  function renderAsk(b, i) {
    askReveal = null; lower(); askEl.classList.remove('dstack'); askEl.style.removeProperty('--doneroom'); askEl.scrollTop = 0;
    if (!b.ask) { askEl.hidden = true; askEl.innerHTML = ''; askEl.classList.remove('wide'); return; }
    askEl.classList.toggle('back', !!(work[i] && work[i].done));   // back on an answered question: Continue waits after the explanation (unit.css)
    const a = b.ask, st = work[i] || (work[i] = { strokes: [], text: '', calc: '', tries: 0, hints: 0 });
    askEl.hidden = false;
    const numeric = a.num !== undefined || a.expr !== undefined;
    const body = a.choices
      ? `<div class="choices${a.lines ? ' lines' : ''}" role="group" aria-labelledby="askq">${a.choices.map((c, j) => `<button data-j="${j}" aria-pressed="false">${c}</button>`).join('')}</div>`
      : a.expr
        ? `<form class="num-row formula"><input id="numIn" spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off" aria-describedby="askq" aria-label="Your formula" placeholder="${esc(a.placeholder || 'type a formula')}"> <button class="btn primary" type="submit">Check</button></form>${LP.formulaHelp(a.vars, a.q, a.trig)}`
        : `<form class="num-row"><input id="numIn" inputmode="decimal" aria-describedby="askq" aria-label="Your answer in ${esc(a.unit)}" placeholder="${esc(a.placeholder || '')}"> <span>${a.unit}</span> <button class="btn primary" type="submit">Check</button></form>`;
    const worktools = numeric || a.tools;   // a choice question with hints gets the Hint button alone
    const tools = worktools || a.hints
      ? `<div class="row2"><button class="tool" data-t="pad" aria-expanded="false"${worktools ? '' : ' hidden'}>✎ Scratch pad</button><button class="tool" data-t="calc" aria-expanded="false"${worktools ? '' : ' hidden'}>Calculator</button>${a.hints ? `<button class="tool" data-t="hint">Hint</button>` : ''}<button class="tool" data-t="sol" hidden>Show worked solution</button></div><ol class="hints" hidden aria-live="polite"></ol><div class="panels"><div class="panel pad" hidden></div><div class="panel calc" hidden></div></div>`
      : '';
    askEl.innerHTML = `${a.guess ? '<p class="kick">Guess first</p>' : ''}<h2 tabindex="-1" id="askq"${ROOT ? ' aria-level="3"' : ''}>${a.q}</h2>${body}<p class="vh notes" aria-live="polite"></p><p class="fb" hidden></p><button class="btn primary go" hidden>▶ Continue</button><button class="btn replay" hidden>↻ Watch it in the picture</button>${tools}`;
    dockAsk();
    const fb = askEl.querySelector('.fb'), go = askEl.querySelector('.go'), numIn = askEl.querySelector('#numIn'), replay = askEl.querySelector('.replay');
    /* a short screen (player.css shows it under 521 px): the picture is above, off the screen, when the answer lands in it;
       this brings it into view and plays it again from the start (a fresh copy: its answer animations run again) */
    replay.onclick = () => { lastPic = null; lastAt = -1; renderPic(b); renderCaption(b.say); picAlt();
      requestAnimationFrame(() => requestAnimationFrame(() => picEl.scrollIntoView({ block: 'start', behavior: 'auto' }))); };   // after the focus reveal of the button itself
    if (ROOT && a.expr) askEl.querySelector('form').after(fb);   // under the box it is about, as in Practise: below the key pad it would land off a phone's screen
    fb.id = 'askfb' + i; if (numIn) numIn.setAttribute('aria-describedby', 'askq askfb' + i);   // the feedback is read with the box
    if (a.expr) LP.bindSymkeys(askEl, numIn);
    const show = () => (st.done && fitDone()) || (st.done && LP.readFirst(fb, [go]) ? reveal(fb, fb) : reveal(go.hidden ? fb : go, fb));   // answered on a phone: the picture back in view (fitDone)
    /* Watch grades nothing: the worked solution is on offer after the first miss (Practise: after the second) */
    const SOLB = ROOT ? '<span class="vh"> A worked solution is available below.</span>' : ' A worked solution is available below.',   /* the button stands right under it: said, not shown */
      sol = () => askEl.querySelector('[data-t=sol]'),
      /* on a unit page right under the reply, for every kind of question: among the tools it stood below a phone's screen. The answer puts it back */
      offer = () => { let s = sol(); if (!s) { s = document.createElement('button'); s.className = 'tool'; s.dataset.t = 'sol'; s.textContent = 'Show worked solution'; } s.hidden = false; if (ROOT) fb.after(s); s.onclick = () => { finish(false, 'Worked solution.'); if (a.choices) markRight(); }; },
      last = () => { const s = sol(); return ROOT && s && !s.hidden && s.previousElementSibling === fb ? s : fb; };   // what has to be in view with the reply
    const voiced = t => { if (!$('#voice').checked || $('#voice').disabled) return; if (recorded()) return rest(); if (synth) speak(t, () => {}); };   // with the voice off the feedback box says it once, not the caption too
    /* what was wrong with choice j, in the unit's own words; nothing when `why` already opens on it */
    const wrongly = j => { const t = (a.whyNot && a.whyNot[j]) || '', flat = x => String(x).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').toLowerCase(), head = flat(t).split(' ').slice(0, 4).join(' '); return t && !flat(a.why).includes(head) ? t + ' ' : ''; };
    const finish = (ok, lead, info, own = '') => { st.done = true; { const s = sol(), r2 = askEl.querySelector('.row2'); if (s && last() === s) r2 ? r2.append(s) : s.remove(); } lower();   /* the answer lands in the picture: no calculator over it */ if (fb.nextElementSibling !== go) go.before(fb); askEl.querySelector('.keyhint')?.remove(); replay.hidden = false; picAlt(); if (b.eqDone && eqShown !== b.eqDone) renderEq(b, b.eqDone); syncPlay(); if (numIn) st.typed = numIn.value; fb.hidden = false; go.hidden = false; fb.classList.toggle('bad', !ok); fb.classList.toggle('ok', !!ok && !info); fb.classList.toggle('info', !!info); st.info = !!info; fb.classList.remove('note'); fb.innerHTML = `<strong>${lead}</strong> ${own}${a.why}`; st.fb = fb.innerHTML; st.ok = ok; voiced(lead + ' ' + own + a.why); askEl.querySelectorAll('.choices button').forEach(x => x.setAttribute('aria-disabled', 'true')); go.focus({ preventScroll: true }); show(); };
    /* the second miss: the right choice says so, by a ✓ and its weight, never by a colour of its own (§13) */
    const markRight = () => { const c = !st.ok && !a.guess && askEl.querySelector(`.choices button[data-j="${a.ans}"]`); if (c && !c.classList.contains('right')) { c.classList.add('right'); c.insertAdjacentHTML('beforeend', '<span class="vh">, the right answer</span>'); } };
    const lowest = () => { const r2 = askEl.querySelector('.row2'); return r2 && r2.getBoundingClientRect().bottom > fb.getBoundingClientRect().bottom ? r2 : fb; };
    /* a wrong choice keeps the focus, so a second Enter does nothing (the choice is closed); Tab and Shift+Tab go on to the open ones. The note and that
       choice are on screen together. Where they don't fit, the note has the focus, and Tab goes on to the next open choice */
    const choice = (btn, next) => { const sc = ROOT.closest('.u-scroll'), seg = sc.querySelector('.u-seg:not([hidden])'), fits = () => last().getBoundingClientRect().bottom - btn.getBoundingClientRect().top <= sc.clientHeight - (seg ? seg.offsetHeight : 0) - (last() === fb ? 28 : 10); if (!fits() && last() !== fb && sc.tall) sc.tall(true); if (fits()) return reveal(last(), btn);
      fb.tabIndex = -1; fb.focus({ preventScroll: true }); reveal(last(), fb); fb.onkeydown = e => { if (e.key !== 'Tab' || e.shiftKey || st.done || !next.isConnected) return; e.preventDefault(); next.focus({ preventScroll: true }); reveal(next); }; };
    const nudge = (msg, btn, next) => { if (ROOT && numIn && st.tries) offer();   /* also for a mistake made again after the learner left the step and came back */
      if (numIn && document.activeElement === numIn) numIn.select();   /* the next try replaces the last */
      fb.hidden = false; fb.classList.remove('note'); fb.classList.add('bad'); fb.innerHTML = `<strong>Not yet.</strong> ${msg}`; voiced('Not yet. ' + msg.replace(/<[^>]+>/g, '')); if (ROOT && next && ROOT.closest('.u-scroll')) return choice(btn, next); reveal(ROOT ? last() : lowest(), (ROOT && askEl.querySelector('form')) || fb); };   // on a unit page the answer box stays in view above its feedback
    const soft = msg => { fb.hidden = false; fb.classList.remove('bad'); fb.classList.add('note'); fb.innerHTML = msg; voiced(msg.replace(/<[^>]+>/g, '')); if (ROOT && !st.done && askEl.querySelector('form')) reveal(last(), askEl.querySelector('form')); else show(); };
    if (a.choices) askEl.querySelectorAll('.choices button').forEach(btn => btn.onclick = () => {
      if (st.done || btn.getAttribute('aria-disabled') === 'true') return;   // answered, or a choice already refused: the choices and the highlight stay as they were
      askEl.querySelectorAll('.choices button').forEach(x => x.setAttribute('aria-pressed', 'false'));
      btn.setAttribute('aria-pressed', 'true');
      const j = +btn.dataset.j; st.pick = j;
      if (a.guess) return finish(true, j === a.ans ? 'Your guess was right.' : `Your guess: ${btn.textContent}. Here is what actually happens.`, j !== a.ans, j === a.ans ? '' : wrongly(j));   // a guess that missed is a note, never a ✓ (§13)
      if (j === a.ans) return finish(true, 'Right.');
      st.tries++;
      if (st.tries < 2) { btn.setAttribute('aria-disabled', 'true'); btn.classList.add('off'); btn.removeAttribute('aria-pressed'); btn.tabIndex = -1; const next = askEl.querySelector('.choices button:not([aria-disabled])'), sb = ROOT && !b.find; if (sb) offer(); return nudge(`${(a.whyNot && a.whyNot[j]) || 'That is not it.'} Try once more.${sb ? SOLB : ''}`, btn, next); }
      finish(false, 'Not quite.', false, wrongly(j)); markRight();
    });
    else if (a.expr) askEl.querySelector('form').onsubmit = e => {
      e.preventDefault();
      const src = numIn.value.trim();
      if (!src) return soft('Type a formula first.');
      let ok = false;
      try { ok = LP.formulaMatch(src, a.expr, a.vars); } catch (err) { const bn = LP.bracketNote(src); if (bn) return soft(`${bn} Not counted as wrong.`); return soft((LP.formulaHint(src, { text: a.q, vars: a.vars, formulaHint: a.formulaHint }) || (/Unknown symbol/.test(err.message) ? `${err.message}. Use only ${Object.keys(a.vars).map(LP.nameIn(a.q)).join(', ')}, π, numbers, + − × ÷ ^ √ and brackets.` : `${err.message}.`)) + ' Not counted as wrong.'); }   /* it could not be read: a free note, as in practice */
      const un = ok && LP.unfinished(src, a.unfinished, a.vars); if (un) { st.uns = (st.uns || 0) + 1; if (st.uns >= 3) offer(); soft(un); return numIn.focus({ preventScroll: true }); }   /* free, and the focus stays in the box: the note is a live region */
      if (ok) return finish(true, ok === 'loose' ? 'Right. ' + LP.LOOSE : 'Right.');
      const trap = (a.traps || []).find(([t]) => { try { return sameFormula(src, t, a.vars); } catch (err) { return false; } });
      if (trap && /^Brackets:/.test(trap[1])) return soft(`${trap[1]} Not counted as wrong: add the brackets and check again.`);   /* notation: the same free nudge as in practice */
      st.tries++;
      offer(); nudge((trap ? trap[1] : 'Check it line by line on the scratch pad.') + ' Try again.' + SOLB);
    };
    else askEl.querySelector('form').onsubmit = e => {
      e.preventDefault();
      const raw = LP.joinGroups(numIn.value); if (st.noted && !fb.hidden && st.noted[0] === raw && st.noted[1] === fb.innerHTML) return numIn.focus({ preventScroll: true });   /* Enter again on the same value: the note stands */
      const rd = LP.read(raw, a.num, a.tol, x => LP.nearestTrap(a.absOK ? Math.abs(x) : x, a.traps, a.tol));
      if (rd.ask) return soft(rd.ask + ' This one is not marked wrong.');
      const v = a.absOK ? Math.abs(rd.v) : rd.v, tail = LP.typedUnit(raw), numPart = tail && LP.unitDims(tail) ? raw.slice(0, raw.lastIndexOf(tail)) : raw;   /* the number without a readable unit: J/(kg·K) is not a calculation */
      if (/\d\s*[*×x\/÷+^]\s*[\d(]/.test(numPart) || /√|sqrt|[()]/.test(numPart)) return soft('Type the number, not the calculation: work it out on the scratch pad first. Not counted as wrong.');
      if (!Number.isFinite(v)) return soft('Type a number first.');
      const uc = LP.unitCheck(raw, a.unit);   /* a typed unit is read: another unit is a mistake, named; text that is no unit is a free note */
      if (uc && uc.ask) return soft(uc.ask + ' Not counted as wrong.');
      if (uc && uc.wrong) { numIn.setAttribute('aria-invalid', 'true'); const uk = 'U:' + tail.replace(/\s+/g, ''); if (st.lastKey === uk) return nudge(`<strong>Same unit as before.</strong> ${uc.wrong} Not counted again: change it, then check.`); st.lastKey = uk; st.lastV = null; st.tries++; offer(); nudge(uc.wrong + ' Try again.' + SOLB); return; }
      const sfN = LP.sigFigs(raw);   /* figures typed: 9.50 has 3 */
      const close = () => { numIn.removeAttribute('aria-invalid'); soft('<strong>Close: that is the answer rounded.</strong> Give at least 3 significant figures, and keep full precision until the last step.' + (sfN < 3 ? LP.lastZero(a.num) : '') + ' This one is not marked wrong.'); numIn.focus({ preventScroll: true }); numIn.select(); st.noted = [raw, fb.innerHTML]; };   /* the focus stays in the box: the note is a live region, and the corrected value is typed over the old one */
      /* Watch: the answer rounded correctly to 2 figures counts, and the page shows it with 3 (Practise asks for 3) */
      if (sfN === 2 && Math.abs(v - a.num) > 1e-9 * Math.abs(a.num) && LP.roundedTo(raw, v, a.num) === 2) { numIn.removeAttribute('aria-invalid'); const t = (+a.num).toPrecision(3); return finish(true, `Right. To 3 figures it is ${Math.abs(a.num) >= 1000 || /e/.test(t) ? (+t).toLocaleString('en-GB') : t.replace('-', '−')}.`); }
      if (sfN < 3 && Math.abs(v - a.num) > 1e-9 * Math.abs(a.num) && (LP.isRounding(v, a.num) || LP.fewFigures(raw, v, a.num))) return close();
      if (Math.abs(v - a.num) <= a.tol) { numIn.removeAttribute('aria-invalid'); return finish(true, 'Right.'); }
      const trap = LP.nearestTrap(v, a.traps, a.tol);
      if (!trap && LP.isRounding(v, a.num)) return close();
      numIn.setAttribute('aria-invalid', 'true');
      const key = trap ? 'T:' + trap[1] : 'N:' + v, near = !trap && st.lastV != null && Math.abs(v - st.lastV) <= 0.005 * Math.abs(st.lastV);
      if (st.lastKey === key || near) return nudge(`<strong>${trap ? 'Same mistake as before' : 'Same value as before'}.</strong> ${trap ? trap[1] : 'Check your working on the scratch pad.'} Not counted again: change it, then check.`);
      st.lastKey = key; st.lastV = trap ? null : v;
      st.tries++;
      offer(); nudge((trap ? trap[1] : 'Check your working on the scratch pad.') + ' Try again.' + SOLB);
    };
    go.onclick = () => { playing = true; syncPlay(); go_(i + 1); };
    if (st.done && st.fb) {   // back on an answered question: the answer, its explanation and Continue, as they were
      fb.hidden = false; fb.innerHTML = st.fb; fb.classList.toggle('bad', !st.ok); fb.classList.toggle('ok', !!st.ok && !st.info); fb.classList.toggle('info', !!st.info); go.hidden = false; replay.hidden = false;
      askEl.querySelectorAll('.choices button').forEach(x => { x.setAttribute('aria-disabled', 'true'); x.setAttribute('aria-pressed', String(+x.dataset.j === st.pick)); });
      if (a.choices) markRight();
      if (numIn && st.typed !== undefined) numIn.value = st.typed;   // the answer you typed, back in its box
    }
    LP.liveNote(fb, askEl.querySelector('.notes'));   // after an old answer is put back: that is not news
    // bring the question into view, above the control bar, and put focus on the first answer control (on an answered question: on Continue)
    const first = st.done && st.fb ? go : askEl.querySelector('.choices button, #numIn');
    // a stacked (phone) question that is not yet answered: the heading just above the bar with the picture over it (dockAsk),
    // and focus on the question itself, so a screen reader reads it and focusing scrolls nothing; Tab goes on to the answer
    if (focusAsk) { const h = askEl.querySelector('h2'), stack = !(st.done && st.fb) && !docked() && barSticky(), tgt = st.done && st.fb ? go : askEl.querySelector('.row2') || askEl.querySelector('form, .choices') || askEl;
      if (stack) { askReveal = () => stackAsk(true); h.focus({ preventScroll: true }); }
      else if (st.done && st.fb && !docked() && barSticky()) { askEl.classList.add('dstack'); askReveal = fitDone; first?.focus({ preventScroll: true }); }   // back on an answered question on a phone: as it was left
      else { reveal(tgt, h); askReveal = () => reveal(tgt, h); first?.focus({ preventScroll: true }); } }
    if (!tools) return;
    LP.escClose(askEl);
    const panels = askEl.querySelector('.panels'), padEl = askEl.querySelector('.pad'), calcEl = askEl.querySelector('.calc'), hintsEl = askEl.querySelector('.hints');
    const layout = () => { const n = !padEl.hidden + !calcEl.hidden; panels.classList.toggle('two', n === 2); askEl.classList.toggle('wide', n > 0); if (n) askEl.classList.remove('dstack'); };
    const showHints = () => { if (ROOT) (LP.phone() ? askEl.querySelector('h2') : askEl.querySelector('.row2')).after(hintsEl);   /* on a phone right under the question: below the tools it pushed the question out of view */ hintsEl.hidden = st.hints === 0; hintsEl.innerHTML = a.hints.slice(0, st.hints).map(h => `<li>${h}</li>`).join(''); const hb = askEl.querySelector('[data-t=hint]'); if (hb) { hb.textContent = st.hints >= a.hints.length ? 'No more hints' : `Hint ${st.hints + 1} of ${a.hints.length}`; if (st.hints >= a.hints.length) { hb.setAttribute('aria-disabled', 'true'); hb.classList.add('off'); } } };   // stays focusable: the keyboard user is not dropped to the page
    if (a.hints) showHints();
    askEl.querySelectorAll('.tool').forEach(t => t.onclick = () => {
      const k = t.dataset.t;
      if (k === 'hint') { if (st.hints >= a.hints.length) return; st.hints++; showHints(); reveal(hintsEl, ROOT && LP.phone() ? askEl.querySelector('h2') : hintsEl); return; }
      if (k === 'sol') { finish(false, 'Worked solution.'); return; }
      const el = k === 'pad' ? padEl : calcEl, open = el.hidden;
      el.hidden = !open; t.setAttribute('aria-expanded', String(open));
      if (open) (k === 'pad' ? padPanel(el, st) : calcPanel(el, st, a, numIn));
      layout();
      if (open && k === 'calc') el.querySelector('input').focus({ preventScroll: true });
      if (k === 'calc' && !open) lower();
      if (open && getComputedStyle(el).position === 'fixed') { LP.seeAll(askEl.querySelector('h2'), askEl.querySelector('form input')); if (ROOT) return; }
      if (ROOT && open) return requestAnimationFrame(() => LP.seePanel(el));
      if (open) requestAnimationFrame(() => {   // keep the whole panel above the sticky control bar
        const bar = document.querySelector('.controls').offsetHeight + 16, fits = el.offsetHeight < innerHeight - bar - 16;
        const r = (fits ? el : el.querySelector('input, canvas')).getBoundingClientRect();
        const dy = fits ? Math.max(0, r.bottom - (innerHeight - bar)) || Math.min(0, r.top - 16) : r.top - 16;
        if (dy) scrollBy({ top: dy, behavior: reduce ? 'auto' : 'smooth' });
      });
    });
  }

  /* end screen */
  function renderEnd(show) {
    if (!show) { endEl.hidden = true; return; }
    [cardEl, askEl, picEl].forEach(e => { e.hidden = true; }); scaleEl.setAttribute('hidden', ''); boardEl.classList.add('off');
    endEl.hidden = false;
    markEnd();
    endEl.innerHTML = `<h2${ROOT ? ' aria-level="3"' : ''}>What you can do now</h2><ol>${(L.recap || []).map(r => `<li>${r}</li>`).join('')}</ol>
      ${L.next ? `<p><a class="btn primary" href="${L.next.href}">${L.next.label || 'Next'}: ${L.next.title} ›</a></p>` : ''}
      <details class="transcript"><summary>Full transcript</summary>${CH.map((c, k) => `<h3${ROOT ? ' aria-level="4"' : ''}>${k + 1} · ${c}</h3>${B.filter(b => b.ch === k).map(b => `<p>${b.say}</p>${b.more ? `<p class="more"><strong>Explained again:</strong> ${b.more}</p>` : ''}${b.ask ? `<p class="q"><strong>Question.</strong> ${b.ask.q}${b.ask.choices ? ' (' + b.ask.choices.join(' / ') + ')' : ''}</p><p class="q"><strong>Answer.</strong> ${b.ask.why}</p>` : ''}`).join('')}`).join('')}</details>
      ${(L.sources || []).length ? `<p class="srcs"><strong>Sources.</strong> ${L.sources.join(' · ')}</p>` : ''}`;
    cap.textContent = L.next ? `Next lesson: ${L.next.title}.` : '';
    const nx = endEl.querySelector('a.btn'); if (nx) { const h = endEl.querySelector('h2'), sc = ROOT && ROOT.closest('.u-scroll'), seg = sc && sc.querySelector('.u-seg:not([hidden])');
      /* the heading and the button, which has the focus, on screen together; a window too low for both starts at the heading: the focus is never on a button out of view */
      const f = sc && nx.getBoundingClientRect().bottom - h.getBoundingClientRect().top > sc.clientHeight - (seg ? seg.offsetHeight : 0) - 28 ? h : nx; if (f === h) h.tabIndex = -1; f.focus({ preventScroll: true }); reveal(f, h); }
  }

  let endMarked = false; const markEnd = () => { if (!endMarked && L.onEnd) { endMarked = true; L.onEnd(); } };
  /* the room between the top of the stage and the sticky bar: pictures and the board are capped to it */
  const fitRoom = () => {
    const c = document.querySelector('.controls'), bar = getComputedStyle(c).position === 'sticky' ? c.offsetHeight : 0, de = document.documentElement;
    de.style.setProperty('--room', Math.max(160, innerHeight - bar - 24) + 'px'); de.style.setProperty('--bar', bar + 'px');
    const m = document.querySelector('#lesson-main'), pe = m && m.querySelector('.pic');   // the picture gets what is left below the board, with the stage scrolled to the top
    if (pe && !pe.hidden) { const side = getComputedStyle(m).flexDirection === 'row', above = side ? 0 : pe.offsetTop;   /* layout, not the screen: a FLIP glide in progress does not count */ const under = bar ? 0 : c.offsetHeight;   // a short screen, where the bar scrolls with the page: picture, caption and Next on one screen
      // ...or where it is now, when that is lower: a step opened at its link (or played where it is) keeps the header on screen, and the whole picture still clears the bar.
      // A phone's stacked question is placed by stackAsk instead, and keeps the room it had.
      // A stage lesson (main.asks: a fixed stage) measures from the page's own layout, never the screen: the room is the one it has
      // with the header on screen, however far the page is scrolled, so a step opened at its link and the same step reached
      // by › draw the picture at one size (round 4, S1: it was 465 px wide at scrollY 0 and 711 px after a scroll)
      const low = bar && !side && m.classList.contains('asks') ? (matchMedia(DOCK).matches && !keepHead() ? 0 : Math.max(0, m.offsetTop - 8))   // a short desktop: the stage at the top (stageY, from the first paint)
        : bar && !side && !(!askEl.hidden && !docked()) ? Math.max(0, m.getBoundingClientRect().top - 8) : 0;
      const slack = bar && m.classList.contains('asks') && !matchMedia(DOCK).matches ? 16 : 40;   // a stage lesson on a phone: the picture as large as the screen allows, the question below it
      de.style.setProperty('--picroom', Math.max(under ? 200 : 160, innerHeight - bar - under - above - low - slack) + 'px'); }
    const ae = document.activeElement, ask = askEl;   // the bar grew (a longer caption): keep the focused answer above it
    if (bar && ask && !ask.hidden && ae && ask.contains(ae) && !docked() && !dstack()) { const r2 = ask.querySelector('.row2'), low = ae.id !== 'askq' && r2 && !r2.hidden && r2.getBoundingClientRect().bottom > ae.getBoundingClientRect().bottom ? r2 : ae, r = low.getBoundingClientRect(), top = c.getBoundingClientRect().top; if (r.bottom > top - 8) scrollBy({ top: Math.min(r.bottom - top + 16, ae.getBoundingClientRect().top - 8), behavior: 'auto' }); }   // the answer and its tools (Hint) above the bar
    if (!bar && ae && c.contains(ae)) { const r = ae.getBoundingClientRect(); if (r.bottom > innerHeight - 6) scrollBy({ top: r.bottom - innerHeight + 10, behavior: 'auto' }); }   // a short window: a longer caption never pushes the focused control off screen
  };
  addEventListener('resize', fitRoom);
  /* a picture may arrange itself another way on the docked stage (its own <style> keyed on the dock query: m1 step 1,
     turbo/m1/pics/hook.js); LP.crop fitted the arrangement shown at render, so fit it again when the query flips (a window
     resized, a tablet turned), or the parts now drawn outside the old frame are cut off */
  for (const q of [DOCK, '(min-width:600px) and (max-height:439.98px)', '(max-height:659.98px)', '(max-height:689.98px)', '(max-height:699.98px)', '(max-height:759.98px)', '(max-height:779.98px)', '(max-height:799.98px)', '(max-width:389.98px)']) matchMedia(q).addEventListener('change', () => { const svg = picEl.querySelector('svg'); if (svg && LP.bare) LP.bare(svg); LP.crop(svg); });   // the second: a phone turned on its side, whose Watch draws the opening pictures as a strip; the others: c2's and f1's on a small phone. LP.bare (unit.js): the labels as drawn first, or those enlarged for the old size widen the frame
  if (window.ResizeObserver) new ResizeObserver(fitRoom).observe(document.querySelector('.controls'));
  // with the voice off, the caption is what changes on each step: let a screen reader hear it
  const capLive = () => $('#voice').checked && !$('#voice').disabled ? 'off' : 'polite', liveCap = () => cap.setAttribute('aria-live', capLive());
  $('#voice').addEventListener('change', liveCap); queueMicrotask(liveCap);
  /* player */
  let idx = 0, playing = false, ended = false, focusAsk = false;
  const track = (ROOT || document).querySelector('.track'), nav = $('nav.chapters');
  track.innerHTML = B.map((b, i) => `<button aria-label="Step ${i + 1}: ${esc(CH[b.ch])}"></button>`).join('');
  nav.innerHTML = CH.map((c, i) => `<button data-c="${i}">${i + 1} · ${c}</button>`).join('');
  track.querySelectorAll('button').forEach((btn, i) => btn.onclick = () => go_(i));
  nav.querySelectorAll('button').forEach(btn => btn.onclick = () => go_(B.findIndex(b => b.ch === +btn.dataset.c)));
  /* the Play button says what it will do: pause the voice; replay the lesson (end) or the step (its line has been said);
     go on (a question answered: as Continue does); or play */
  let heard = -1;   // the step whose line was said to its end since it was shown
  const answered = () => !!(B[idx] && B[idx].ask && work[idx] && work[idx].done);
  /* no voice at all on a unit page (no recording, no browser voice): Play shows the next line, and the captions are the lesson (§13) */
  const lineMode = () => !!ROOT && !voiceWait && !clips && !synth;
  function syncPlay() { const p = $('#play'); p.disabled = voiceWait; if (voiceWait) { p.textContent = 'Loading the voice…'; return; }
    p.textContent = playing ? '❚❚ Pause' : ended ? '↺ Replay' : answered() ? '▶ Continue' : lineMode() ? '▶ Next line' : heard === idx ? '↺ Replay' : '▶ Play'; }
  /* a picture's words for a screen reader may name the answer only once it is given: data-label-done on the <svg> replaces
     its aria-label when the step's question is answered (and the aria-label comes back on a fresh render) */
  const picAlt = () => { const svg = picEl.querySelector('svg'); if (!svg || svg.dataset.labelDone === undefined) return;
    if (svg.dataset.labelPre === undefined) svg.dataset.labelPre = svg.getAttribute('aria-label') || '';
    svg.setAttribute('aria-label', answered() ? svg.dataset.labelDone : svg.dataset.labelPre); };
  /* a unit page: the step rides in the route's fragment (#watch&step=9&theme=dark), and only while the Watch is the route */
  const stepHash = n => { const m = /^#watch(?=$|[&,;])/.exec(location.hash); if (!m) return null; return '#watch&step=' + n + location.hash.slice(6).replace(/(?:^|[&,;])step=\d+/g, '').replace(/^[,;]/, '&'); };
  const onStep = () => { if (L.onStep) try { L.onStep(idx, ended, B.length); } catch (e) {} };
  function go_(i, byItself) {
    if (i >= B.length) { playing = false; ended = true; hush(); $('#next').classList.remove('pulse'); if (L.room) L.room(byItself); renderEnd(true); syncPlay(); onStep(); return; }
    heard = -1;
    const was = ended ? null : flipFrom(), same = !ended && Math.max(0, i) === idx;   // Play on the step in view: the page stays where it is
    ended = false; renderEnd(false);
    idx = Math.max(0, i);
    const b = B[idx];
    const moved = focusAsk, roomy = !!L.room && !same && L.room(byItself);   // a unit page's stage takes this step's size before its picture is drawn; true: it changed, so the picture appears in its new place
    renderCard(b); renderEq(b); renderScale(b); if (L.capRoom) { cap.innerHTML = sentences(b.say).map(s => `<span class="s">${s}</span>`).join(' '); L.capRoom(b, eqGrows(b)); }   /* a unit page's caption box takes its room for the whole step here, before the picture is drawn into what is left */
    renderPic(b); if (L.capRoom) L.capRoom(b, eqGrows(b), true);   /* again with the new picture in: a lesson may give the board its height by the picture shown */
    renderAsk(b, idx); picAlt();
    try { const h = ROOT ? stepHash(idx + 1) : `#step=${idx + 1}`; if (h && location.hash !== h) history.replaceState(history.state, '', location.pathname + location.search + h); } catch (e) { /* a page that cannot rewrite its address */ }   // the address follows the step: a reload comes back here
    focusAsk = true;
    if (idx === B.length - 1) markEnd();
    fitRoom(); requestAnimationFrame(() => requestAnimationFrame(() => { fitRoom(); if (askReveal) askReveal();
      else if (moved && getComputedStyle(document.querySelector('.controls')).position !== 'sticky') { const nb = $('#next').getBoundingClientRect().bottom; if (nb > innerHeight - 6) scrollBy({ top: nb - innerHeight + 10, behavior: 'auto' }); } }));   // after the caption settles, Next still fully on screen   // again once the caption has its final height
    $('#again').disabled = !b.more && !(b.ask && b.ask.hints && b.ask.hints.length);   // nothing more to say: no empty repeat
    if (moved && !same && !b.ask) {   // a step without a question: the stage at the top of the screen, clear of the bar; focus never falls to the page
      scrollTo({ top: stageY(), behavior: 'auto' });
      const c = document.querySelector('.controls');   // a short screen, where the bar scrolls with the page: bring the caption and Next into view
      if (getComputedStyle(c).position !== 'sticky') { const r = c.getBoundingClientRect(); if (r.bottom > innerHeight) scrollBy({ top: Math.min(r.bottom - innerHeight + 8, r.top - 8), behavior: 'auto' });
        const pic = picEl.querySelector('svg'), nx = $('#next');   // then the picture's top back on screen, as far as Next allows
        if (pic && !pic.closest('[hidden]')) { const pt = pic.getBoundingClientRect().top, room = innerHeight - 8 - nx.getBoundingClientRect().bottom; if (pt < 8 && room > 0) scrollBy({ top: -Math.min(8 - pt, room), behavior: 'auto' }); }
        const nb = nx.getBoundingClientRect().bottom; if (nb > innerHeight - 6) scrollBy({ top: nb - innerHeight + 10, behavior: 'auto' }); }   // the focused Next always fully on screen
      const ae = document.activeElement, cta = cardEl.querySelector('a.btn');   // a card's own link (the last step's "Start practising") is where the lesson goes next: focus lands there
      if (cta) cta.focus({ preventScroll: true }); else if (!ae || ae === document.body || !document.contains(ae)) $('#next').focus({ preventScroll: true });
    }
    $('#next').classList.remove('pulse');
    track.querySelectorAll('button').forEach((x, j) => { x.className = j < idx ? 'done' : j === idx ? 'now' : ''; if (j === idx) x.setAttribute('aria-current', 'step'); else x.removeAttribute('aria-current'); });
    nav.querySelectorAll('button').forEach(x => x.setAttribute('aria-current', String(+x.dataset.c === b.ch)));
    $('#count').textContent = `${idx + 1} / ${B.length}`;
    if (idx === 0 && document.activeElement === $('#prev')) $('#next').focus({ preventScroll: true });   // ‹ is about to be disabled: focus stays in the bar
    $('#prev').disabled = idx === 0;
    if (playing) speak(b.say, () => { heard = idx; if (!b.ask && playing && $('#auto').checked) return setTimeout(() => playing && idx === B.indexOf(b) && go_(idx + 1, true), 500);
      playing = false; syncPlay(); if (!b.ask && idx < B.length - 1) $('#next').classList.add('pulse'); });   // the line is over: Play says so; › invites, except on the last step (its card's link goes on)
    else { hush(); renderCaption(b.say); }
    syncPlay(); onStep();
    if (was) { fitRoom(); if (!roomy) flipTo(was); }
  }
  /* FLIP: the board and the picture glide from where they were on the screen to where the new step puts them (a question
     card docking or leaving moves the picture's column; a board coming or going moves the picture down or up), never a jump.
     One that was off the screen just appears in its place */
  const flipFrom = () => { const box = e => { if (!e || e.hidden || e.classList.contains('off') || e.closest('[hidden]')) return null; const r = e.getBoundingClientRect(); return r.width && r.height ? r : null; };
    return { board: box(boardEl), pic: box(picEl) }; };
  const flipTo = was => { if (reduce || (!askEl.hidden && !docked())) return;   // a phone's stacked question: the page scrolls to it instead (stackAsk measures the picture where it is)
    [[boardEl, was.board, 'board'], [picEl, was.pic, 'pic']].forEach(([el, o, k]) => {   // moved, never scaled: a morph's frame already glides inside the picture
      if (!o || o.bottom < 0 || o.top > innerHeight) return; el.getAnimations().forEach(a => a.id === 'lp-flip' && a.cancel());   // it was off the screen: nothing to carry over
      const n = flipFrom()[k]; if (!n) return;
      const dx = (o.left + o.right - n.left - n.right) / 2, dy = k === 'pic' ? (o.top + o.bottom - n.top - n.bottom) / 2 : o.top - n.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      el.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: MO, easing: 'cubic-bezier(.65,0,.35,1)', id: 'lp-flip' });
    }); };
  $('#play').onclick = () => {
    if (voiceWait) return;
    if (lineMode() && !ended && cap.scrollTop + cap.clientHeight < cap.scrollHeight - 4) {   // more of this caption below: show it first, so no words are ever skipped
      const lh = parseFloat(getComputedStyle(cap).lineHeight) || 24; cap.scrollTo({ top: cap.scrollTop + Math.max(1, Math.floor(cap.clientHeight / lh + .01)) * lh, behavior: reduce ? 'auto' : 'smooth' }); playing = false; syncPlay(); return; }
    if (lineMode() && !ended) { playing = false; $('#next').click(); return; }   // no voice: the next line, read from the caption
    if (ended) { playing = true; go_(0); return; }
    if (!playing && answered()) { playing = true; go_(idx + 1); return; }   // answered: Play goes on, as Continue
    playing = !playing;
    if (playing) go_(idx); else { hush(); renderCaption(B[idx].say); }
    syncPlay();
  };
  /* Captions is honest: with the voice off the caption is the narration, so the box shows ticked and cannot be cleared
     (its own setting comes back with the voice) */
  const ccSync = () => { const cc = $('#cc'), lab = cc.closest('label'), mute = !$('#voice').checked || $('#voice').disabled;
    if (mute && !cc.disabled) { cc.dataset.own = cc.checked ? '1' : ''; cc.checked = true; cc.disabled = true; lab.title = 'With the voice off, the captions are the narration'; }
    else if (!mute && cc.disabled) { cc.disabled = false; cc.checked = !!cc.dataset.own; lab.title = 'Show the words being spoken'; } };
  ccSync(); $('#voice').addEventListener('change', ccSync);
  ['#cc', '#voice'].forEach(s => $(s).addEventListener('change', () => { if (B[idx]) renderCaption(B[idx].say); }));
  $('#prev').onclick = () => go_(ended ? idx : idx - 1);
  $('#next').onclick = () => {
    const b = B[idx], st = work[idx];
    if (b && b.ask && !(st && (st.done || st.tries))) if (!(st && st.skipWarned)) {
      (work[idx] = st || { strokes: [], text: '', calc: '', tries: 0, hints: 0 }).skipWarned = true;
      const fb = askEl.querySelector('.fb'); fb.hidden = false; fb.classList.remove('bad'); fb.classList.add('note');
      fb.innerHTML = '<strong>Try to answer first.</strong> Answering helps you remember. Press › again to skip it.';
      reveal(fb, askEl.querySelector('h2')); (askEl.querySelector('.choices button, #numIn') || $('#next')).focus({ preventScroll: true }); return;
    }
    go_(idx + 1);
  };
  $('#again').onclick = () => { const b = B[idx]; if (!b) return; playing = false; syncPlay(); const hint1 = b.ask && b.ask.hints && b.ask.hints.length ? ` A first hint: ${b.ask.hints[0]}` : '', t = b.more && b.ask && !answered() ? (hint1.trim() || b.say) + ' The longer explanation opens after your answer.' /* it may tell the answer */ : b.more ? (hint1 ? hint1.trim() + ' ' + b.more : b.more) : hint1 ? b.say + hint1 : b.say; /* the hint first: it is what a stuck learner needs */ if (recorded()) return showAll(t); speak(t, () => {}, 0.85); };   // question steps add their first hint
  /* the arrow keys on a question step (K3): in the question card (not in a box, the scratch pad or the calculator) ← and →
     work as in the rest of the lesson once the question is answered; before that → says why it waits, on screen and to a
     screen reader, instead of doing nothing */
  const keyGate = () => { let h = askEl.querySelector('.keyhint'); if (!h) { h = document.createElement('p'); h.className = 'keyhint'; h.setAttribute('role', 'status'); askEl.querySelector('h2').after(h); }
    h.textContent = ''; requestAnimationFrame(() => { h.textContent = 'Answer the question to go on. To skip it, use › in the bar.'; }); };   /* emptied first: the same words are said again on a second press */
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (ROOT && (ROOT.closest('[hidden]') || e.target.closest('[role="dialog"],.u-panel'))) return;   // a unit page on another route, or a panel open
    if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && e.target.closest('.ask') && !e.target.closest('input,select,textarea,summary,[contenteditable],.panel,canvas')) {
      e.preventDefault();
      if (e.key === 'ArrowLeft') return go_(ended ? idx : idx - 1);
      return answered() ? go_(idx + 1) : keyGate();
    }
    if (e.target.closest('input,select,textarea,.ask,summary,[contenteditable]')) return;
    if (e.key === 'p' || e.key === 'P') $('#play').click();
    else if (e.key === 'ArrowRight') $('#next').click();
    else if (e.key === 'ArrowLeft') go_(ended ? idx : idx - 1);
  });
  // whatever gets focus inside the lesson is kept clear of the sticky control bar
  $('#lesson-main').addEventListener('focusin', e => { if (e.target !== $('main')) reveal(e.target); });
  $('#tx').onclick = () => { go_(B.length); const d = endEl.querySelector('.transcript'); if (d) { d.open = true; d.querySelector('summary').focus({ preventScroll: true }); reveal(d.querySelector('summary'), d.querySelector('summary')); } };
  if (L.keyHref) { const k = $('.keylink'); k.hidden = false; k.href = L.keyHref; }
  const fromHash = +(location.hash.match(/step=(\d+)/) || [])[1];
  go_(fromHash ? fromHash - 1 : 0);
  if ($('#lesson-main').classList.contains('asks') && matchMedia(DOCK).matches && !keepHead()) scrollTo({ top: stageY(), behavior: 'auto' });   // a short desktop: where every step puts the stage, from the first paint
  /* the first step on load shows its picture whole and still (a build keyed on .at, like the power counting up, is held at its
     end), so Play is the first time it builds: never once on load and again on Play */
  { const svg = picEl.querySelector('svg'); if (svg && !playing) svg.getAnimations({ subtree: true }).forEach(a => { const t = a.effect && a.effect.getComputedTiming(); if (a.animationName && t && Number.isFinite(t.endTime)) { a.currentTime = Math.max(0, t.endTime - 1); a.pause(); } }); }
  /* an address typed or changed by hand (#step=N) goes to that step */
  addEventListener('hashchange', () => { const n = +(location.hash.match(/step=(\d+)/) || [])[1]; if (n >= 1 && n <= B.length && (n - 1 !== idx || ended)) go_(n - 1); });
  window.__lesson = { L, B, go: go_, idx: () => idx, ended: () => ended,
    /* unit page (unit.js): pause when the learner leaves #watch (the place is kept); the embedded voice, once parsed; play the
       step again from its recording ("Try the recording again") */
    pause: () => { if (playing) { playing = false; hush(); renderCaption(B[idx] ? B[idx].say : ''); syncPlay(); } },
    setVoice: v => { VO = v; clips = playable(v); voiceWait = false; againName(); if (!synth && !muted) { $('#voice').disabled = !clips; $('#voice').checked = !!clips; $('#voice').dispatchEvent(new Event('change')); } syncPlay(); },
    replay: () => { playing = true; go_(idx); }, lineMode,
    /* the unit page shows the Watch: the picture's loops run as after any render, and stop a few seconds later unless Play is pressed */
    /* the sheet has come down over a question: its words and its answer (once answered: the reply) are in view again, as on arrival */
    askBack: () => { const st = work[idx], h = askEl.querySelector('h2'), go = askEl.querySelector('.go'), fb = askEl.querySelector('.fb'); if (ended || askEl.hidden || !h) return;
      if (st && st.done && go && fb) reveal(LP.readFirst(fb, [go]) ? fb : go, fb); else reveal(askEl.querySelector('.row2') || askEl.querySelector('form, .choices') || askEl, h); },
    show: () => { wake(picEl.querySelector('svg')); if (!talking()) idle(); } };
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else queueMicrotask(start);
})();
