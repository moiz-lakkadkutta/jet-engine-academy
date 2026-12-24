/* What the browser's voice says for a text on the page (LP.aloud), and that LP.spoken, whose words name the recorded clips, is as it was.
     node kit/lesson/test/spoken.mjs [unit ...]     no browser
   1. a table of texts and the words they become
   2. every text of every unit the browser's voice can read (Explain again, a step's line, replies to right and wrong answers): no sign or unit is
      left that a voice reads letter by letter or leaves out
   3. LP.spoken of a set of texts, by hand: a change there would give every recorded clip a new name
   Last line: "spoken: N passed, M failed". */
import { readFileSync } from 'node:fs'; import vm from 'node:vm'; import { createRequire } from 'node:module'; import { RUNTIME_SCRIPTS, unitScripts } from '../paths.mjs';
const ROOT = new URL('../../../', import.meta.url).pathname, require = createRequire(import.meta.url), read = f => readFileSync(ROOT + f, 'utf8');
let passes = 0, fails = 0; const ok = (c, m) => { if (c) passes++; else { fails++; console.log('FAIL ' + m); } };
const units = (await import('./units.mjs')).pick(process.argv.slice(2), { skills: true });
const world = u => { const ctx = { JetRef: require(ROOT + 'kit/reference/reference.js'), console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} }; ctx.window = ctx; vm.createContext(ctx);
  for (const f of u ? unitScripts(u.src.replace(/\/?$/, '/')) : RUNTIME_SCRIPTS) vm.runInContext(read(f), ctx, { filename: f });
  return ctx; };
const { LP } = world(), said = t => LP.aloud(t).trim();

for (const [t, w] of [
  ['1004.5 J/(kg·K) for cold air', '1004.5 joules per kilogram kelvin for cold air'], ['1.0045 kJ/(kg·K)', '1.0045 kilojoules per kilogram kelvin'], ['43.1 MJ/kg', '43.1 megajoules per kilogram'], ['31.9 kJ/kg', '31.9 kilojoules per kilogram'], ['2.83 J/K.', '2.83 joules per kelvin.'], ['1.2 kJ/K', '1.2 kilojoules per kelvin'], ['0.4 W/K', '0.4 watts per kelvin'], ['3 kW/K', '3 kilowatts per kelvin'], ['0.5 g/(kN·s)', '0.5 grams per kilonewton second'], ['1.2 kg/m³', '1.2 kilograms per cubic metre'], ['2 m²', '2 square metres'], ['9.81 m/s²', '9.81 metres per second squared'], ['237 m/s', '237 metres per second'],
  ['288.15 K', '288.15 kelvin'], ['101.3 kPa', '101.3 kilopascals'], ['400 N', '400 newtons'], ['5 N·m', '5 newton metres'], ['each kg', 'each kilogram'], ['for each kg/s of air', 'for each kilogram per second of air'], ['a lb/h', 'a pound per hour'], ['per kg/L', 'per kilograms per litre'], ['2 kg', '2 kilograms'], ['40 %', '40 percent'],
  ['h₁ + V₁²/2 + q + w = h₂ + V₂²/2', 'h 1 + V 1 squared over 2 + q + w equals h 2 + V 2 squared over 2'], ['V = √(2cp(T₁ − T₂))', 'V equals the square root of (2cp(T 1 minus T 2))'], ['(γ − 1)/γ', '(gamma minus 1) over gamma'], ['T₄ − T₃ = τ × T₉', 'T 4 minus T 3 equals tau times T 9'], ['1/τ is T₂/T₃', '1 over tau is T 2 over T 3'], ['Δh = (cv + R) ΔT', 'delta h equals (cv + R) delta T'], ['ψU²', 'psi U squared'], ['dm/dt', 'dm over dt'], ['η', 'eta'], ['T₉', 'T 9'], ['−5', 'minus 5'], ['Vθ₂', 'V theta 2'], ['Δh₀', 'delta h zero']]) ok(said(t) === w, `"${t}" is said "${said(t)}", not "${w}"`);

/* 3: these words are in the names of the recorded clips. Never change them without new recordings */
for (const [t, w] of [['It adds 41.9 kJ/kg, and U₂ = 401 m/s.', 'It adds 41.9 kilojoules per kilogram, and U 2 equals 401 metres per second.'], ['T₄ − T₃', 'T₄ minus T 3 '], ['1,005 J/(kg·K)', '1005 J/(kilograms·K)'], ['43.1 MJ/kg', '43.1 Mjoules per kilogram'], ['γ, η and √2', 'γ, η and √2'], ['V²/2', 'V²/2']]) ok(LP.spoken(t) === w, `LP.spoken("${t}") names recorded clips and must stay "${w}"; it is now "${LP.spoken(t)}"`);

const RAW = [[/[²³√Δηγτλμψφωπρσθβα·⋅⁻½₀-₉≈≤≥×÷=−^ṁ°]/, 'a sign'], [/\w\s*\/|\/\s*\w/, 'a slash'], [/\d (?:kg|lb|K|N|J|W|kN|kJ|MJ|kPa|MW|kW|Pa|lbf|rpm)\b/, 'a unit in letters'], [/\bM(?:joules|grams)/, 'a torn unit']];
for (const u of units) { let L; try { L = world(u).LESSON; } catch (e) { ok(false, `${u.unit}: its lesson.js runs outside the browser (${e.message})`); continue; } const T = L.steps.flatMap((b, i) => [[i, 'line', b.say], [i, 'explain again', b.more], ...(b.ask ? [[i, 'question', b.ask.q], [i, 'reply', b.ask.why], ...(b.ask.whyNot || []).map(t => [i, 'why not', t]), ...(b.ask.traps || []).map(t => [i, 'slip', t[1]])] : [])]).filter(x => x[2]);
  const bad = T.flatMap(([i, k, t]) => { const s = said(t), r = RAW.find(([re]) => re.test(s)); return r ? [`step ${i + 1} ${k}, ${r[1]}: "${s.slice(Math.max(0, s.search(r[0]) - 25), s.search(r[0]) + 25)}"`] : []; });
  ok(T.length > 10 && !bad.length, `${u.unit}: every text the browser's voice reads is in words (${T.length} texts, ${bad.length} not: ${bad.slice(0, 12).join('; ')})`); }
console.log(`spoken: ${passes} passed, ${fails} failed`); process.exit(fails ? 1 : 0);
