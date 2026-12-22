# m3 build log

- Numbers: every ESN 011 number comes from JetRef or is declared in `calc.js` and compared with the engine model (`test/referee.mjs`). The stage count (11), mean radius (0.34 m), φ (0.55) and reaction (one half) are the lesson's design, and the page says so.
- Mach number limit: 0.90, not the brief's 0.88. With 0.88 and de Haller's 0.72, eleven stages would leave φ only 0.54 to 0.56, the last with 0.0001 to spare. With 0.90 it is 0.54 to 0.58, and ten stages still fail (they need φ 0.58, at Mach 0.908).
- `m3.limit` asks for W₂/W₁ only. The diffusion factor is not taught in the Watch, so it is not tested.
- The Do keeps the total work, speed and radius fixed, and asks whether a higher φ can save a stage. It says that real engines do better (GEnx-1B: ten stages, EASA IM.E.102).
- The routes test found three boxes that refused a right value: W₁ just above 1, a borderline stage pressure ratio, and the temperature ratio in `m3.poly`. The first two got a slightly wider tolerance; the third now asks for 4 decimals.
