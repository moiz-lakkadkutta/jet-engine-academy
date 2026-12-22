# c4 · kit change requests

The requests in c2's `KCR.md` (formula box, captions, practice, unit page) apply to c4 too. New or repeated with c4's own evidence:

1. **c4-KCR-1 · JetRef.** Add `esn011.cruise.etaThermal` (engine model: 0.4397), `V9e` (429 m/s) and `V19e` (329 m/s). c4 declares 0.44, 429 and 329 in `calc.js`; `test/referee.mjs` pins them to the model.
2. **c4-KCR-2 · design task runtime.** `do.js` is c2's flow with its name changed and the model's heading taken from cfg. It has no unit wording: move it to the kit, one copy for all units (repeats c2-KCR-4).
3. **c4-KCR-3 · formula keys.** The shared keys have no ₀ and no η, and the help shows `Vt0` as the plain form of V₀. `V0` and `v0` both work, but the page does not say so. Typing η gives “Unknown symbol”, although the question names it: accept η for `n`. c2's `formula.js` builds the keys from the question; c4 does not load it because it is not on this base yet. Load it, or its kit version, once merged.
4. **c4-KCR-4 · formula check draws.** `sameFormula` draws values modulo 1, so efficiencies are kept at 0.30 to 0.45 here (repeats c2-KCR-1).
5. **c4-KCR-5 · rounding code.** `fit`, `leaks` and `redraw` at the end of `skills.js` are copied from c2. They belong in the skills runtime, with a trap that is checked after the page's free “Close…” notes (c4's present problems never need the keep-4 message: their tolerances already take 3-figure working).
6. **c4-KCR-6 · long boards on phones.** A board of more than about 28 characters makes the whole page wider than a 390 px screen. The player should shrink or wrap it, or `check.mjs` should measure it. c4 keeps its boards short.
7. **c4-KCR-7 · ṁ in the givens.** On the built page the mono font of the given chips draws the dot of ṁ beside the letter (“m˙”). Set that symbol in the text font.
