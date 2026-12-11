# Accuracy review: Module 04, Inlets, nozzles, installation & acoustics

Reviewed: `modules/04-inlets-nozzles-acoustics/index.html`, its sources in `/home/user/work/src/` (`content.js`, `physics.js`, `tries.js`, `labs.js`, `scene.js`, `selftest.js`), the concept copy in `/home/user/work/i-spec.md` (parsed verbatim into the page by `build.py`), and `exercises/`.

**Where the copy lives.** The hook, intuition, engine, maths, deeper and quiz text of each concept comes from `i-spec.md`, not `content.js`. Fixes to that copy must be made in `i-spec.md` and the page rebuilt. Each item below gives a search string and the file it is found in.

**How it was checked.**
- Every `PH.*` function was run in node and compared with independent Python (scipy) implementations: area-Mach, normal and oblique shocks, θmax, nozzle regimes, Cfg, Kantrowitz, MFR, nozzle sizing, mixer gain, dB sums, A-weighting, Lighthill, liner and bottle resonances, Tyler-Sofrin, Chapter 3 limits, BLI, reverser, EPNL duration. All agree to 4 significant figures.
- The exercise solutions `04`, `05`, `06` were run; their checks pass.
- Real-world figures were checked by web search where I was unsure. Items I could not confirm are marked **unverified**.

**Counts:** 2 wrong · 5 misleading · 12 imprecise · 11 nits = 30 findings.

Severity: **wrong** = a defect or false statement; **misleading** = defensible in part but teaches the wrong behaviour; **imprecise** = number or wording off by a little, or internally inconsistent; **nit** = optional polish.

---

## A. Wrong

### 1. Chapter 4 "any two points ≥ 2 EPNdB" test checks the two largest margins, so it never fails
- **File:** `src/physics.js`, function `certify`. Search: `(ms[0] + ms[1]) >= 2`
- **What is wrong:** `ms` is sorted descending (`sort((a, b) => b - a)`), so `ms[0] + ms[1]` is the sum of the two *largest* margins. Annex 16 Vol I Chapter 4 requires the sum at *any* two points to be at least 2 EPNdB, which means the two *smallest*. With cumulative ≥ 10 the current test is always true.
- **Reproduced:** 79 t twin with levels 96.0 / 91.0 / 91.0 gives margins 1.02 / 0.87 / 9.74. Cumulative is 11.6, the smallest pair sums to 1.89, and the page shows Chapter 4 as passed. It should fail.
- **Fix:** `const c4 = c3 && cum >= 10 && (ms[1] + ms[2]) >= 2;`
- **Also:** add a self-test case in `selftest.js` (the case above must give `c4 === false`).

### 2. Goal chip "Find the best pair of angles at Mach 2.5" cannot be completed
- **File:** `src/tries.js`, i2 goals. Search: `s.res.rec > .89`
- **What is wrong:** the best two-ramp recovery at Mach 2.5 is 0.868 (13.35° + 15.73°, equal normal Mach 1.441; from both my optimiser and `05-oblique_shock_inlet_solution.py`). On the slider's 0.5° grid the best equal-strength pair is 13.5° / 15.5° at 0.8682, and the best of any pair between Mach 2.48 and 2.52 is 0.8726. The threshold 0.89 is unreachable with two ramps, and the test requires `!s.three`.
- **Fix:** change `s.res.rec > .89` to `s.res.rec > .865`.

---

## B. Misleading

### 3. i1 lip-separation rule separates only at high throttle; real lips do the opposite at part power
- **File:** `src/tries.js`, i1 `calc`. Search: `st.cw >= sepLim && V0 < 20 && st.Mth > .55`
- **What is wrong:** the rule says a crosswind lip is attached at low power and separates only above throat Mach 0.55. Measured behaviour has two branches:
  - At low engine flow the windward lip separates by subsonic diffusion (the flow whips round the lip and must slow to a low throat speed).
  - It reattaches as flow rises (the sink effect), with hysteresis. Georgia Tech nacelle tests (Nichols, Vukasinovic, Glezer, AIAA 2022-1698, §V) report reattachment at m* ≈ 0.82 on ramp-down and re-separation below m* ≈ 0.62 at 25 kt.
  - At very high flow it separates again when the lip peak Mach passes about 1.4 to 1.5 (shock-induced). The page's own "Go deeper" text says this.
- **Why it matters:** a learner concludes that throttling back cures crosswind separation. The step thresholds (15 / 17 / 20 m/s) and the hard `V0 < 20` cut also hide the two real cures, forward speed and a thicker lip.
- **More faithful fast model** (closed form, about 10 lines; I prototyped it in Python). The constants are tuning values of mine, not data, so keep the "illustrative" caption:
  ```
  Vth  = Mth·340/√(1 + 0.2·Mth²)
  Ks0  = 1.35 + 0.045/(CR − 1)              // static lip overspeed: 1.575, 1.50, 1.48 for CR 1.2, 1.3, 1.35
  Ks   = 1 + (Ks0 − 1)·max(0, 1 − 1/MFR)    // forward speed moves the stagnation point to the highlight
  Kc   = 2 + 0.45/(CR − 1)                  // crossflow speed-up round the lip
  Vpk  = Ks·Vth + Kc·Vcross
  Mpk  = Vpk/√(340² − 0.2·Vpk²)
  shockSep = Mpk > 1.45                      // high-power branch
  diffSep  = Vth/Vpk < 0.50                  // part-power branch (lip-to-throat diffusion limit)
  sep = shockSep || diffSep
  ```
  - Resulting static thresholds at throat Mach 0.72: about 11.5 / 18.5 / 21.5 m/s for CR 1.2 / 1.3 / 1.35, close to the present 15 / 17 / 20.
  - At 40 m/s ground speed they rise to 19.5 / 28 / 31.5 m/s (the rolling take-off relief).
  - At throat Mach 0.3 the standard lip is separated above roughly 15 m/s and reattaches as the throttle opens.
  - Add a readout "Lip peak Mach" and two status texts ("Separated: diffusion, add power or speed" / "Separated: shock on the lip").
  - Optional: latch `sep` between two thresholds (±10%) to show the hysteresis.
- **Goal chip:** "Separate the lip, then fix it without touching the throttle" still works (speed, crosswind or lip chip).

### 4. i9 directivity is un-normalised, plateaus at +15 dB and contradicts the copy
- **Files:** `src/physics.js`, search `const directivity`; used in `src/tries.js`, search `PH.LatR(Lw, st.dist) + dir`
- **What is wrong:**
  - `−50·log10|1 − Mc·cosθ|` capped at +15 dB is added on top of the spherical-average level, so it adds acoustic power. At U = 600 m/s the readout is 107 + 15 = 122 dB at 300 m for every angle from 20° to 64°. At U = 300 m/s the loudest angle is the smallest (20°).
  - The copy says "Loudest about 30 to 45° from the jet axis" (`i-spec.md`). The model never peaks there.
  - The raw (1 − Mc·cosθ)⁻⁵ factor is singular at Mc·cosθ = 1 and over-predicts. Ffowcs Williams (1963) removed the singularity, and refraction creates the cone of silence near the axis.
- **Fix** (still a one-liner plus a normalisation; prototyped):
  ```
  Mc = 0.65·U/c0;  α = 0.3
  C(θ)  = ((1 − Mc·cosθ)² + (α·Mc)²)^(−5/2)            // Ffowcs Williams 1963
  θc    = acos(1/(1 + Mc))                               // edge of the cone of silence
  R(θ)  = θ < θc ? exp(−((θc − θ)/18°)²) : 1             // refraction roll-off (illustrative width)
  DI(θ) = 10·log10( C·R / ⟨C·R⟩ ),  ⟨·⟩ = ½∫₀^π (·)·sinθ dθ   // 60-point sum, cache per U
  ```
  - This gives a peak at 39 to 47° with DI of +5 to +7 dB, and −2 to −10 dB at 90°, for U = 200 to 600 m/s. It matches the copy and conserves power. Drop the +15 dB cap.
  - Update the spec text "directivity factor `(1 − Mc·cos θ)^−5` … capped at +15 dB" to match.

### 5. Afterburner fuel model shows about 2.8× fuel where the copy says 4×
- **File:** `src/tries.js`, i5 `calc`. Search: `100 * 1150 * dT / (.92 * 43e6)`
- **What is wrong:** at 2,000 K the interactive reports "+45% thrust for 2.8× the fuel" (1.59 + 2.91 kg/s). The hook says "drinks fuel four times as fast" and the worked example gives 4.2× for the F100-229.
  - Part of the gap is real: the model's boost is +45%, not +64%.
  - Part is the energy balance. cp = 1,150 J/kg/K is a 1,000 K value; the mean cp of combustion products between 1,000 and 2,000 K is about 1,300, and augmentor efficiency is nearer 0.90. That gives 3.36 kg/s and 3.1×.
  - The model also adds only 2.9 kg/s where the worked example assumes ṁ = 104 kg/s.
- **Fix:** use `cp = 1300` and `0.90`, and add a caption: "A real augmented turbofan also heats its cold bypass air, which is why the F100 needs 4.2× the fuel for +64%." Otherwise the hook and the interactive disagree in front of the learner.

### 6. `content.js` says afterburning sfc "roughly doubles"
- **File:** `src/content.js`, `QWHY.i5[2]`. Search: `specific fuel consumption roughly doubles`
- **What is wrong:** the page's own F100-PW-229 figures (0.76 → 1.94 lb/lbf/h, which I confirmed) are a factor of 2.55.
- **Fix:** "…so specific fuel consumption rises about two and a half times."

### 7. i3: surge margin recovers as the sector widens past 60°, with no explanation
- **File:** `src/physics.js`, `distortion`. Search: `PRlow = 1.5 / (1 - deff * (1 - phi))`
- **Verdict on the model:** to first order it is correct parallel-compressor theory (see section E). The problem is the unexplained behaviour.
- **What the learner sees:** at fixed depth 9%, "surge margin used" goes 36% (20°) → 70% (40°) → 101% (60°) → 90% (90°) → 80% (120°) → 59% (180°). The stall thresholds are 8.9% at 60° and 14.8% at 180°. The plain-words summary says "Wide, shallow patches matter more than tiny deep ones."
- **Why it happens:** the model holds exit pressure at 1.5 × the *mean* inlet pressure, so a wider patch lowers the mean and relieves the starved sector. Equivalently the stall line is DC60 ≈ 0.375 for all extents ≥ 60°. That is the correct theory result for a fixed throttle, but it reads like "bigger patch is safer".
- **Fix (minimum):** add to the chart caption (`src/tries.js`, search `Parallel-compressor sketch (Pearson`): "Past 60° the patch also drags the average down, so at the same depth the fan sits lower on its map: the limit is a fixed DC60 of about 0.37, not a fixed depth." Also move the grey "mean" point: it is drawn at (1, 1.5) always, while the sector flows average to 0.96 at 180° / 14.8%.
- **Fix (better):** see section E.

---

## C. Imprecise

### 8. Lighthill worked example: 65 kW should be 63 kW
- **File:** `i-spec.md` (i9 maths; in the page). Search: `P ≈ 65 kW`
- **What is wrong:** `4e-5·1.225·600⁸·0.5886²/340⁵` = 62.8 kW (node and Python). Lw = 168.0 dB; at 300 m, 168.0 − 49.5 − 11 = 107.4 dB, not "about 108". The 300 m/s case is 0.98 kW, 149.9 dB, 89.4 dB, not "about 90". `selftest.js` already tests 62.8 and says "The page uses the computed value", but the copy still prints 65. The i9 interactive shows 63 kW beside it.
- **Fix:** "**P ≈ 63 kW**, sound power level 168 dB re 1 pW, about 107 dB at 300 m … → 1.0 kW, 150 dB, about 89 dB at 300 m." Also change §9 of the spec (`≈ 65 kW (±3%)`) and the try-it line `"65 kW: the output of a car engine…"` to 63 kW.

### 9. "Above jet Mach about 2 the law relaxes toward U³ … because efficiency can't exceed 1"
- **Files:** `i-spec.md`, search `efficiency can't exceed 1`; `exercises/06-lighthill_fit.py` docstring has a better wording already.
- **What is wrong:** the U³ regime (Ffowcs Williams 1963) arises because eddies convecting supersonically radiate Mach waves and the quadrupole cancellation is lost. Acoustic power then scales like the jet's kinetic power (U³), so efficiency saturates at a constant of order 0.5 to 1%. It never approaches 1. "Jet Mach" should be the acoustic Mach number U/c0.
- **Fix:** "Limits: once the jet speed passes roughly twice the ambient speed of sound, eddies outrun their own sound, the cancellation fails and the law relaxes toward U³ (Ffowcs Williams 1963). Power then grows only as fast as the jet's kinetic power, so efficiency levels off near 1%."

### 10. Bottle end correction differs between page and exercise
- **File:** `exercises/01-phone-noise-lab.md`. Search: `L_eff = L + 1.7·r` (task b), and `L_eff = 66 mm` (solution b)
- **What is wrong:** the page (i10 and the lab) uses `L' = L + 1.46·r` (inner end flanged 0.85r, outer end unflanged 0.61r), the right choice for a bottle neck. 1.7r is the both-ends-flanged value used for liner holes. The same solution then quotes "330 mL … 200 Hz", which only follows from 1.46r.
- **Fix:** use `L_eff = L + 1.46·r` in the exercise. Then L_eff = 63.9 mm, 750 mL → **133 Hz**, with 250 mL of water added → **163 Hz** (currently 131 and 160).

### 11. D8 wind-tunnel benefit: "about 8%" should be 8.6%
- **File:** `i-spec.md` (i12). Search: `about 8% less flow power`
- **Source:** Uranga et al., AIAA J. 55(11), 2017: 8.6% less mechanical flow power at simulated cruise with the same propulsors on both configurations.
- **Fix:** "measured 8.6% less flow power …". Optionally add the system-level check: NASA's updated STARC-ABL study (TM-20210016661) predicts 3.4% fuel saving on a 3,500 nmi mission and 2.7% on 900 nmi. That answers the page's own open question about how much of the paper benefit survives.

### 12. Short-inlet L/D range
- **File:** `i-spec.md` (i1 deeper). Search: `0.6 to about 0.3`
- **Source:** Peters, Spakovszky, Lord & Rose (J. Turbomach. 2015): baseline L/D = 0.5, candidate 0.25, recommended range 0.25 to 0.4, with a penalty below 0.25.
- **Fix:** "(L/D falling from about 0.5 to about 0.25)".

### 13. V2500 listed as a lobed-mixer engine (unverified, probably wrong)
- **File:** `i-spec.md` (i5 "In the engine"). Search: `business jets, V2500, fighters`
- **What is wrong:** the V2500 has a long-duct common ("mixed") exhaust nozzle. I found no source that it carries a lobed forced mixer, and my understanding is that it does not. Two searches did not settle it.
- **Fix:** use engines that certainly have lobed mixers: "(business jets, CFM56-5C on the A340, JT8D-200, fighters)".

### 14. i7: nacelle wetted area in the trade model disagrees with the worked example
- **File:** `src/physics.js`, `fanTrade`. Search: `Math.PI * 1.25 * D * 1.6 * D * 0.9`
- **What is wrong:** the worked example uses a 4.5 m nacelle, S_wet ≈ 33 m², D ≈ 970 N. For the same class of fan (D ≈ 1.9 m) the model gives S_wet = 20.4 m² and D_nac = 589 N, because the length is 1.6·D ≈ 3.0 m. Cf is also frozen at 0.0024.
- **Fix:** use length `Ln = 1.2 + 1.65·D` (4.5 m at D = 2.0) and compute Cf from Re on Ln with the formula already in the copy:
  ```
  const Ln = 1.2 + 1.65 * D, Re = 0.3639 * 230.1 * Ln / 1.4216e-5;
  const Cf = 0.455 / Math.pow(Math.log10(Re), 2.58) / Math.pow(1 + 0.144 * 0.78 * 0.78, 0.65);
  Dn = q * Cf * 1.25 * (Math.PI * 1.25 * D * Ln * 0.9) * posMul;
  ```
  - I ran this: the minimum moves to FPR 1.59 (classic, 0.3049 kg/s) and 1.51 (slim, 0.2957 kg/s). It stays inside the self-test window 1.55 to 1.65. Nacelle drag at FPR 1.5 becomes 871 N, consistent with the worked example.
  - Update the spec's quoted values (0.321 / 0.301 / 0.3007 / 0.304 and 0.291).

### 15. Ground-vortex rule ignores height and wind (constants unverified)
- **File:** `src/tries.js`, i1 `calc`. Search: `const vortex = st.ground && V0 < 20 && st.Mth > .55`
- **What is wrong:** formation depends on the ratio of inlet speed to ambient speed against height-to-diameter ratio. The boundary usually quoted (Nakayama & Jones 1999, used by Murphy & MacManus 2011) is `Vi/V∞ > 24·(h/D) − 17`. **Unverified:** I could not retrieve a page showing this formula during this review, so check the constants against Murphy & MacManus (J. Aircraft 48(1), 2011) before publishing.
- **Fix:** `const Vi = Vth_highlight (≈ Vth/CR); const vortex = st.ground && Vi / Math.max(3, Math.hypot(V0, st.cw)) > 24 * hD - 17` with `hD ≈ 1.0` for an under-wing engine (threshold ratio 7). The vortex then appears at idle only in light wind and at take-off power up to about 25 to 30 m/s, and the crosswind slider can blow it away.

### 16. Chapter 14 pill and copy: applicability by mass
- **Files:** `i-spec.md`, search `Chapter 14 (2017 for large aircraft`; `src/tries.js`, search `Chapter 14 (2017): ≥ 17, ≥ 1 each`
- **Status:** correct as far as it goes. Chapter 14 applies to new types from 31 Dec 2017 at MTOM ≥ 55 t and from 31 Dec 2020 below 55 t.
- **Fix (optional):** copy: "Chapter 14 (2017 for aircraft of 55 t and above, 2020 for lighter ones: …)". The mass slider goes down to 20 t, so the pill could read "2017/2020".

### 17. Prandtl-Pack spacing uses the exit diameter
- **Files:** `src/content.js`, search `L = 1.306·De·√(Mj² − 1)`; `src/scene.js`, search `1.306 * De`; `src/physics.js`, `cellLen`
- **What is wrong:** the Prandtl-Pack result is `L = (π/2.405)·Dj·√(Mj² − 1)` with Dj the *fully expanded* jet diameter, `Dj = De·√(AAs(Mj)/AAs(Me))` (for a convergent nozzle `Dj = De·√AAs(Mj)`). With De, the cells are 10 to 20% short for strongly under-expanded jets and too long for over-expanded ones.
- **Fix:** rename De → Dj in the formula card. In `scene.js` use `const Dj = De * Math.sqrt(PH.AAs(Mj, P.g) / PH.AAs(Math.max(1, nz.Me), P.g))`.

### 18. Ideal heat-engine efficiencies mix two values of γ
- **File:** `i-spec.md` (i5 maths). Search: `about 63% at the core's 32:1, about 22% at the jet pipe's 3:1`
- **What is wrong:** 63% is γ = 1.4 and 22% is γ = 1.30. With one hot-gas γ = 1.33 the numbers are 58% and 24%. With γ = 1.4 they are 63% and 27%.
- **Fix:** "about 58% at the core's 32:1, about 24% at the jet pipe's 3:1 (γ 1.33)".

### 19. Liner depth for 2,070 Hz
- **File:** `i-spec.md` (i10 maths). Search: `h ≈ 21.5 mm tunes it to 2,070 Hz`
- **What is wrong:** `linerExact(0.08, 0.0215, …)` = 2,057 Hz. 2,070 Hz needs h = 21.3 mm.
- **Fix:** "h ≈ 21.3 mm tunes it to 2,070 Hz".

---

## D. Nits

### 20. Hook rpm
- `i-spec.md` (i10 hook), search `18 blades at 3,850 rpm chops the air 1,157 times`. 18 × 3,850/60 = 1,155. Use "about 3,856 rpm" (LEAP-1A 100% N1) to match the maths block.

### 21. "Rao 1958, thrust-optimised parabola"
- `i-spec.md` (i4 deeper), search `Rao 1958`. Rao (1958) is the thrust-optimised *contour*; the parabolic approximation is Rao (1960). Write "(Rao 1958; the parabolic approximation, Rao 1960)".

### 22. "Flutter damper"
- `src/content.js`, `QWHY.i7[2]`, search `acts as a flutter damper`. A forward-hung engine is a mass balance that raises flutter speed; it damps nothing. Write "…and its mass ahead of the wing's twist axis helps delay flutter."

### 23. "Moved forward and up … neo/MAX"
- `i-spec.md` (i7), search `neo/MAX engines moved forward and up`. True of the 737 MAX (LEAP-1B). The A320neo kept roughly the same position on a new pylon. Write "the 737 MAX's engines moved forward and up".

### 24. "Three independent locks"
- `i-spec.md` (i6), search `since then reversers carry three independent locks`. After Lauda 004 a third line of defence (sync lock or tertiary lock) was required on affected and new designs. "Since then large-turbofan reversers have a third, independent lock" is safer than an unqualified "three".

### 25. Fan-noise wording
- `i-spec.md` (i10), search `Swept blades, leaned vanes and wider rotor-stator gaps weaken the wakes`. Only the gap weakens the wake. Sweep and lean spread the wake's arrival along the vane span so the contributions cancel. Write "…wider gaps weaken the wakes; swept and leaned vanes make each wake arrive gradually instead of all at once."
- `src/tries.js`, search `const buzz = Mtip > 1`. Buzz-saw needs supersonic *relative* tip Mach, √(M_tip² + M_x²) > 1, which starts near rotational M_tip ≈ 0.85 to 0.9. Either use `Math.hypot(Mtip, 0.5) > 1` or keep the simplification and say "tip speed" in the text.

### 26. Surge line on the i3 map
- `src/tries.js`, search `M${c.X(.82)},${c.Y(1.38)}L${c.X(.95)},${c.Y(1.86)}`. The drawn line passes (0.88, 1.60), but the model's surge point is (0.88, 1.62). Use end points (0.82, 1.40) and (0.95, 1.88).

### 27. "A range of a million to one"
- `i-spec.md` (i8 intuition), search `range of a million to one`. That is the pressure range (20 µPa to 20 Pa). In power it is 10¹². Add "in pressure" because the next clause talks about sound power.

### 28. Concorde thrust split
- `i-spec.md` (i2 hook and engine), search `63% of thrust from the intake`. The 63 / 29 / 8 split is correctly quoted (Trubshaw, *Test Pilot*, Appendix VIIIb, via the Olympus 593 article). It is an accounting of where the pressure forces act; the engine still supplies all the energy. Suggest adding "(a count of where the pressure pushes; all the energy still comes from the engine)".

### 29. Exercise 01, task (d)
- `exercises/01-phone-noise-lab.md`, search `Play the same noise on two phones`. Two phones playing the same file are correlated sources, so the sum combs between 0 and +6 dB with frequency and position. The broadband average is still about +3 dB. Write "play two different noise clips (or the same clip started at different moments)".

### 30. Reverser stop-distance sketch
- `src/tries.js`, search `mu * m * 9.81 + .5 * 1.225 * v * v * 12`. Brake force uses full weight at all speeds (no residual lift, no anti-skid efficiency), which flatters the brakes at high speed and understates the reverser share at touchdown. A one-term fix is `mu * (m * 9.81 - 0.5 * 1.225 * v * v * S_CL)` with `S_CL ≈ 25 m²` (spoilers up). Otherwise add "weight fully on the wheels" to the caption.

---

## E. Are the three sketch models misleading?

### i1 "Feed the fan" (separation and ground vortex): yes
- The MFR and streamtube physics is exact and good.
- The separation pill is the weak part. It has the throttle dependence backwards at part power and no dependence on lip peak Mach (finding 3). The two-branch peak-Mach model there costs nothing at run time and reproduces the three real behaviours (part-power diffusion separation, reattachment with flow, shock separation at high power) and both real cures.
- The ground vortex should be a velocity-ratio test (finding 15).

### i3 "Shake the fan" (parallel compressor): mostly faithful, under-explained
- `PR_low = 1.5/(1 − d_eff(1 − φ))` is classical parallel-compressor theory with exit pressure tied to the mean inlet pressure. I checked that an explicit throttle-matched version gives nearly the same thresholds (about 7.4% for a narrow-but-critical sector, about 14% at 180°). The DC60 arithmetic is correct, including the < 60° case.
- Weaknesses:
  - The hard `min(1, θ/60°)` ramp.
  - The fixed mean point on the chart.
  - The margin recovering beyond 60° with no explanation (finding 7).
- **Better and still fast:**
  1. Solve the throttle match so the mean point moves. The unknown is the exit pressure `pe`: find `pe` such that `(1 − φ)·W(pe) + φ·(1 − d)·W(pe/(1 − d)) = pe/1.5`, with `W(PR)` the existing inverse speed line. Ten bisection steps are enough. Plot the mean, clean and starved points.
  2. Replace the ramp by a first-order blade-response lag (the physical content of Reid's critical angle, and Mazzawy's extension): the starved sector's effective deficit is `d·(1 − exp(−θ/θc))` with `θc ≈ 25°`. That gives 91% of the depth at 60° and 55% at 20°. It is smooth, so there is no kink at 60°.
  3. Show the loss in surge pressure ratio as well as "margin used": `ΔPRS = 1 − (φ·1.62 + (1 − φ)·PR_high)/1.62`, the area-weighted mean pressure ratio at surge. This is the quantity engine companies correlate with DC60.

### i7 "Find the bucket": acceptable as a labelled sketch; fix one inconsistency
- The physics that makes the bucket is real: propulsive efficiency against nacelle friction and weight, with duct losses that bite harder at low FPR.
- The weight term (about 2.0 kN) outweighing friction (about 0.6 to 0.9 kN) is realistic: a 4 t powerplant at L/D 17 costs 2.3 kN.
- The optima (1.58 classic, 1.50 slim) match the closing line "near 1.6 in the 1990s, 1.4 to 1.5 today".
- Fix the wetted-area and Cf inconsistency with the worked example (finding 14).
- For more fidelity at no cost:
  - Add interference as its own term (for example 15% of friction under-wing forward) so the position chips scale interference, not the whole friction drag.
  - Apply an aircraft growth factor of about 1.3 to the weight term (extra wing and fuel to carry the weight).
  - Keep the caption "fan only, fixed core efficiency" and add "a real study re-sizes the core and the wing".

---

## F. Checked and found correct (no action)

- **Compressible flow:** critical NPR 1.893 (1.851 at γ 1.33); Γ 0.6847 / 0.6726 / 0.6673; A/A* = 1.6875 ↔ M 0.372 and 2.00; regime bounds 1.100 / 1.739 / 7.82; shock at NPR 1.5 (Ms 1.846, A/At 1.491, Me 0.502); Cfg values for convergent and C-D nozzles; crossing at NPR 4.42; NS(2) = 0.5774 / 4.5 / 0.7209; NS(1.3) 0.979; NS(2.5) 0.499; OS(2, 10°) β 39.31°, M 1.641, 0.9846; second ramp 49.38°, 1.285, 0.9877; recoveries 0.866 and 0.955; optimum 0.957 at 10.4° / 11.1°; θmax 6.7 / 9.4 / 12.1 / 23.0 / 34.1°; MIL-E-5008B 0.925; Kantrowitz 0.822 and running 0.593 at Mach 2 (formula `1/(AAs(M0)·ptr)` is right); the (Mn² − 1)³ loss law; Oswatitsch equal-strength result; Summerfield 0.35 to 0.4; ram ratio 7.82 at Mach 2 and 1.52 at Mach 0.8; over- and under-expansion descriptions and quiz answers.
- **Inlets:** MFR 2.11 / 0.73 / 0.45; CFM56-7B flux check (204 against 241 kg/s/m² choking, M ≈ 0.6); DC60 definition; Pearson & McKenzie 1959; Reid 1969; ARP1420 / AIR1419 / AIR5686; F-111 / TF30 history; lip-suction argument.
- **Nozzles, reheat, reversers:** all six design-challenge answers and exercise 03; mixer gains 1.0220 and 1.0168; A8 ∝ √Tt; F100-PW-229 79 kN / 129.7 kN, sfc 0.76 / 1.94, giving +64% thrust and 4.2× fuel; vectoring 34% / 6%; reverser arithmetic (36.6 + 20.7 − 14.9 = 42.4 kN; 27.6 kN at 20 m/s); CFM56-5B four pivoting doors; JT8D target reversers; A380 inboard-only reversers; Lauda 004 (1991); no reverse credit in dry landing distances; cancel at 60 to 80 kt; CS 25.933; Yetter NASA TM-109158. The 42 kN net figure is about 35% of a 120 kN rating, consistent with the usual 40 to 50% of forward thrust for cascade reversers; I did not look up a manufacturer figure.
- **Nacelle:** q 9.64 kPa, Re 2.65×10⁷, Cf 0.00244, D ≈ 970 N; ηp = 2/(1 + Vj/V0).
- **Acoustics:** dB sums (83.0, 90.4, 96.2, 101.2); 20 Pa at 120 dB; 194 dB for 1 atm; A-weighting constants and check values; `Lp = Lw − 20·log r − 11`; hook −18.06 dB and 64×; U⁸·D² and U⁶ at fixed thrust; η ≈ 10⁻⁴·M⁵; St ≈ 0.2 peaks; chevrons about 1 to 3 dB for about 0.25% thrust; BPF values (CFM56-7B 24 × 5,175 rpm; LEAP-1A 18 × 3,856; GE90-115B 22 × 2,355); Tyler-Sofrin `m = nB − kV`, spin `nB/m`, cut-off rule `V > B(1 + M_tip)`, the 18 / 40 example and the 41-vane goal answer; lumped liner 2,173 Hz, exact 1,872 Hz; bottle 200 Hz; absorption formula and quiz answers.
- **Certification:** three reference points (450 m lateral, 6,500 m flyover, 2,000 m approach at 120 m height); microphones at 1.2 m; all Chapter 3 coefficients, floors and ceilings; 79 t limits 97.0 / 91.9 / 100.7 = 289.6; Chapter 4 (2006, 10 cumulative) and Chapter 14 (17 cumulative, 1 at each point); EPNL = PNLTM + D with the 10 s reference; tone correction up to 6.7 dB; the parabolic-history result D = 10·log10(t10/17.7). The illustrative A320neo-class levels (85.5 / 81.0 / 92.5) are labelled as such; I did not confirm them against the EASA database.
- **BLI:** power-ratio algebra; 12.8 / 5.1 / 2.6%; the 108% artefact; Smith 1993; Drela 2009; Betz 1966; the list of concepts and references.
- **Exercises:** the `02` tap table and thresholds (0.909, 0.528, 0.574, 0.127); 0.0120 kg/s; Doppler M = 0.111; the 7-blade fan at 152 Hz.
