# m3 build log

- Numbers: every ESN 011 number comes from JetRef or is declared in `calc.js` and compared with the engine model (`test/referee.mjs`). The stage count (11), mean radius (0.34 m), φ (0.55) and reaction (one half) are the lesson's design, and the page says so.
- Mach number limit: 0.90, not the brief's 0.88. With 0.88 and de Haller's 0.72, eleven stages would leave φ only 0.54 to 0.56, the last with 0.0001 to spare. With 0.90 it is 0.54 to 0.58, and ten stages still fail (they need φ 0.58, at Mach 0.908).
- `m3.limit` asks for W₂/W₁ only. The diffusion factor is not taught in the Watch, so it is not tested.
- The Do asks for 10 % more work (610 kJ/kg), because the Watch had already solved the first compressor. The hand steps check the lesson’s own design and come before the model. The stage count is chosen with buttons; only φ is typed. 54 is read as φ = 0.54, and the page says so.
- The routes test found three boxes that refused a right value: W₁ just above 1, a borderline stage pressure ratio, and the temperature ratio in `m3.poly`. The first two got a slightly wider tolerance; the third now asks for 4 decimals.
- 3-figure working: the booster problems of `m3.poly` missed in 47 % of draws, because a temperature ratio near 1.2 loses too much when it is rounded. Their tolerance is now 0.0056 × the inlet temperature (about 2.5 % of the rise; the nearest named mistake is about 11 % away). With 3-figure working a few booster problems still missed (up to 1.6 % of draws on one route, with 20,000 draws a skill), so a booster is now drawn again if a taught route would miss. Now no route misses in 1 % of draws: the worst is 0.6 % with 20,000 draws, and `test/routes.mjs` fails at 1 %. The same 20,000 draws showed a last stage of `m3.stage` that refused 4-figure working (1 in 3,979): it is drawn again too. The misses that are left get the soft "keep at least 4 figures" message.
- Opening picture: in a column up to 360 px wide a container query moves the labels farther from the casing. Before that, the player moved "turbine" 9 px above "compressor".
- Every picture has its own arrowhead id (`m3ah-1`, `m3ah-2` …, `m3ah-do`), set in `pics/common.js`.
- No m3 problem asks for several results, so no step is marked `key: true`.
- After m2's design review: in the Do, every reply is whole on the screen at 390 and 1280 px, the slider is on the screen when the model opens at 1280 × 800, and the closing explanation is read before the way back to Practise. The Do has the calculator and the scratch pad.
- GEnx-1B: "The 10-stage high pressure compressor", EASA type-certificate data sheet IM.E.102, issue 12, 25 February 2026.
- Reviews of 916ff6b (referee, copy, design). Spoken length with every number said in full: 630 words, 3.94 minutes at 160 words a minute. Whole compressors in practice do at most 650 kJ/kg, 500 in a power station. The tolerance of `m3.stage` is at least 0.0075; no named mistake falls inside it on raw draws.
- The Mach number at the blade tips, about 1.1, is an estimate: `tipMach` in `calc.js` assumes that swirl × radius is the same at every radius.
- The phone gives a Watch picture 358 px by 141 to 187 px, so the pictures of steps 3, 4, 5, 9, 11 and 13 are wide (about 2.2 to 1).
- Step 9 shows the turbine's loading as 1.47, while the voice says "about 1.5": 1.5 is also the rounded answer of the next question.
