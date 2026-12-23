// m2 formula keys on the BUILT page: in all 13 formula questions, every symbol of the answer has a key, the keys show the
// question's own symbols, and the right answer entered with the keys alone (digits, + and − may be typed) is accepted.
//   node tools/build-units.mjs m2 && node modules/05-turbomachinery/lessons/m2/test/keys.mjs [--width 390] [--page file]
import { chromium } from './serve.mjs';
const opt = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const W = +opt('--width', 390), PAGE = opt('--page', new URL('../../../units/m2.html', import.meta.url).pathname);
/* the answers as a learner reads them on the board: each token is a key, or typed when it is a digit */
const ANSWERS = {
  'sqrt(dh/psi)': '√ ( Δh₀ ÷ ψ )', '1 - psi/2': '1 − ψ ÷ 2', '2*U*(1 - R) - V2': '2 U ( 1 − R ) − Vθ₂', 'psi*U^2': 'ψ U ²', 'U*(1 - R + psi/2)': 'U ( 1 − R + ψ ÷ 2 )', 'Cx/(w*phi)': 'Cx ÷ ( ω φ )',
  '(R + psi/2)/phi': '( R + ψ ÷ 2 ) ÷ φ', 'dh/(psi*U^2)': 'Δh₀ ÷ ( ψ U ^ 2 )', 'phi*(t1 - t2)': 'φ ( tan_β₁ − tan_β₂ )', 'phi*(t1 + t2)/2': 'φ × ( tan_β₁ + tan_β₂ ) ÷ 2', 'V1 - psi*U': 'Vθ₁ − ψ U', '(V2 - V1)/U': '( Vθ₂ − Vθ₁ ) ÷ U', '1 - phi*t2': '1 − φ tan_β₂', '1 - (V1 + V2)/(2*U)': '1 − ( Vθ₁ + Vθ₂ ) ÷ ( 2 U )' };
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: W, height: W < 1024 ? 844 : 800 }, hasTouch: W < 1024 })).newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(`file://${PAGE}?mute=1`); await p.waitForFunction(() => window.JetSkills && window.JetSkills['m2.derive']);
/* every formula once, then served one at a time by the page's own practice, as an item on the learner's own (no worked line) */
const exprs = await p.evaluate(() => { const m = new Map(); for (let i = 0; i < 600; i++) { const q = JetSkills['m2.derive'].gen(Math.random); m.set(q.expr + q.ctx, q); } window.__forms = [...m.values()]; return window.__forms.map(q => q.expr); });
const watchAsk = await p.evaluate(() => window.LESSON.steps.findIndex(s => s.ask && s.ask.expr));
const enter = async (root, expr, where) => {
  const shown = await p.evaluate(r => [...document.querySelectorAll(r + ' .symkeys [data-sym]')].map(k => { const c = k.getBoundingClientRect(); return { t: k.textContent, w: c.width, h: c.height, say: k.getAttribute('aria-label') }; }), root), labels = shown.map(k => k.t);
  const want = ANSWERS[expr]; if (!want) return ok(false, `${where}: no answer listed for ${expr}`); const toks = want.split(' ').map(t => t.replace('_', ' ')), need = toks.filter(t => !/^\d$/.test(t)), lack = need.filter(t => !labels.includes(t));
  const names = await p.evaluate(([r]) => [...document.querySelector(r + ' .vars').querySelectorAll('code')].map(c => c.textContent), [root]), off = labels.filter(l => /[A-Za-zΑ-ωψφ]/.test(l) && l !== 'π' && !names.includes(l))   /* π is one of the player's sign keys, like √: allowed, and nothing else is (conductor, 2026-12-22) */, small = W < 1024 ? shown.filter(k => k.w < 44 || k.h < 44).map(k => k.t) : [];
  if (process.env.SHOT && where === 'formula 3') await p.screenshot({ path: `${process.env.SHOT}-${W}.png` });
  if (lack.length) return ok(false, `${where}: no key for ${lack.join(', ')} (keys: ${labels.join(' ')})`);
  const box = p.locator(`${root} form.formula input`).first(); await box.click(); await box.fill('');
  for (const t of toks) { if (/^\d$/.test(t)) await p.keyboard.type(t); else await p.locator(`${root} .symkeys [data-sym="${t}"]`).first().click(); }
  const typed = await box.inputValue(); await p.locator(`${root} form.formula button[type=submit]`).first().click(); await p.waitForTimeout(150);
  const fb = await p.evaluate(r => { const f = [...document.querySelectorAll(r + ' .fb')].pop(); return f ? f.innerText.trim() : ''; }, root), right = await p.evaluate(r => !!document.querySelector(r + ' .go:not([hidden])'), root);
  ok(right && !off.length && !small.length && shown.every(k => k.say), `${where}: ${typed} accepted, keys ${labels.join(' ')}${right ? '' : ` | NOT accepted: ${fb}`}${off.length ? ` | keys not in the question: ${off}` : ''}${small.length ? ` | under 44 px: ${small}` : ''}`); };
await p.evaluate(() => { location.hash = '#practise'; }); await p.waitForTimeout(900);
for (let i = 0; i < exprs.length; i++) {
  await p.evaluate(i => { JetSkills['m2.derive'].gen = () => ({ ...window.__forms[i] }); JetPractice.check(document.querySelector('#practise .mount'), ['m2.derive']); }, i);
  await enter('#practise .mount', exprs[i], `formula ${i + 1}`); }
/* the last: the Watch's own question */
await p.evaluate(() => { location.hash = '#watch'; }); await p.waitForFunction(() => window.__lesson); await p.waitForTimeout(600); await p.evaluate(i => window.__lesson.go(i), watchAsk); await p.waitForTimeout(1200);
await enter('.ask', await p.evaluate(i => window.LESSON.steps[i].ask.expr, watchAsk), `Watch step ${watchAsk + 1}`);
ok(exprs.length === 13, `${exprs.length} practice formulas and the Watch's one tried`); ok(!errs.length, 'no page errors ' + errs.join('; '));
await b.close(); console.log(`m2 keys (${W}, built): ${fails ? fails + ' failed' : 'all passed'}`); process.exit(fails ? 1 : 0);
