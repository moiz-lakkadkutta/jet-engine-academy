/* The number a problem shows (sig in kit/lesson/skills-runtime.js): node kit/lesson/test/sig.test.mjs   no arguments, no browser, about 5 s
   1  sig writes the text it always wrote. The rule is written out here with toLocaleString, which sig itself no longer uses: 210,000 numbers of
      every size and sign, 1 to 7 figures, and the awkward ones (zero, not a number, whole numbers, halves, the edges of 6 decimals and of a thousand);
   2  it makes one formatter for each count of decimals, 7 at most, only when the first number needs one, and never calls toLocaleString, which
      makes a new formatter at every call. That took more than half of check.mjs's time.
   Last line: "sig: N passed, M failed". */
import vm from 'node:vm'; import { readFileSync } from 'node:fs'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
import { RUNTIME_SCRIPTS } from '../paths.mjs';
const ROOT = fileURLToPath(new URL('../../../', import.meta.url)), require = createRequire(import.meta.url);
let passes = 0, fails = 0; const ok = (c, m) => { if (c) passes++; else { fails++; console.log('FAIL ' + m); } };
const ctx = { JetRef: require(ROOT + 'kit/reference/reference.js'), console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} }; ctx.window = ctx; vm.createContext(ctx);
/* count what the runtime makes, in its own world: the rule below runs in this one */
vm.runInContext(`globalThis.MADE = 0; globalThis.LOCALE = 0; { const F = Intl.NumberFormat, L = Number.prototype.toLocaleString;
  Intl.NumberFormat = function (...a) { MADE++; return new F(...a); }; Number.prototype.toLocaleString = function (...a) { LOCALE++; return L.apply(this, a); }; }`, ctx);
for (const f of RUNTIME_SCRIPTS) vm.runInContext(readFileSync(ROOT + f, 'utf8'), ctx, { filename: f });
const sig = ctx.JetSkillsRT.sig, made = () => [ctx.MADE, ctx.LOCALE];
ok(made().join() === '0,0', `loading the runtime makes no formatter (${made()})`);
const rule = (v, n = 4) => { if (!Number.isFinite(v)) return '–'; if (v === 0) return '0'; const d = Math.max(0, Math.min(6, n - 1 - Math.floor(Math.log10(Math.abs(v))))); return (v < 0 ? '−' : '') + Math.abs(v).toLocaleString('en-GB', { maximumFractionDigits: d }); };
const differ = list => list.filter(([v, n]) => sig(v, n) !== rule(v, n)).slice(0, 3).map(([v, n]) => `sig(${v}, ${n}) is "${sig(v, n)}", not "${rule(v, n)}"`).join('; ');
const N = [undefined, 1, 2, 3, 4, 5, 6, 7], HARD = [0, -0, NaN, Infinity, -Infinity, 1, -1, 10, 1000, 999.5, 999.95, 9999.5, 1e4, 1234567.891, 1e15, 1e21, 0.5, 1.5, 2.5, 0.05, 0.125, 1.005, 0.1 + 0.2, 0.999999, 0.9999999, 1e-6, 5e-7, 4e-7, 1e-9, 5e-324, 287.05, 1004.5, 0.0353, 15.363];
{ const d = differ(HARD.flatMap(v => [v, -v]).flatMap(v => N.map(n => [v, n]))); ok(!d, `the awkward numbers: ${d}`); }
let s = 20261223; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
for (const n of N.slice(1)) { const d = differ(Array.from({ length: 30000 }, (_, i) => [(rnd() < .5 ? -1 : 1) * 10 ** (rnd() * 17 - 8) * (i % 3 ? 1 : 0) + (i % 3 ? 0 : Math.round(rnd() * 1e5) / 10 ** (i % 5)), n])); ok(!d, `30,000 numbers with ${n} figures: ${d}`); }
ok(sig(1234.5) === '1,235' && sig(-0.03530394) === '−0.0353' && sig(15.363, 4) === '15.36' && sig(2, 3) === '2', `written out: ${[sig(1234.5), sig(-0.03530394), sig(15.363, 4), sig(2, 3)].join(' ')}`);
ok(ctx.MADE >= 1 && ctx.MADE <= 7, `one formatter for each count of decimals, 7 at most (${ctx.MADE} made)`);
ok(ctx.LOCALE === 0, `sig never calls toLocaleString (${ctx.LOCALE} calls)`);
console.log(`sig: ${passes} passed, ${fails} failed`); process.exit(fails ? 1 : 0);
