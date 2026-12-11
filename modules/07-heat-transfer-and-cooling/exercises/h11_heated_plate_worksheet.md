# Measure a heat transfer coefficient at home

*Jet Engine Academy, module 07, concept h11 (experimental heat transfer).*

**Time:** about 45 minutes. **Level:** anyone who can read a thermometer; the analysis is Graduate-level thinking in school maths.

**Safety first.** You will handle a metal plate at about 60–70 °C: hot enough to hurt if held, so use an oven glove or tongs. Warm it in hot tap water or with a hair dryer, **never** on a hob, in a flame or in a microwave. Keep water away from the fan and its plug. Tie back long hair and keep fingers out of the fan. If you are under 16, do this with an adult.

**You need:** a flat piece of aluminium about 10 cm square and 2–4 mm thick (a sheet offcut, a heat-spreader plate, or the flat base of an old aluminium tray); matt black tape or matt black paint; a piece of foam, cork or folded towel to insulate the back; a desk fan; a thermometer that reads to 0.1–0.5 °C with a small probe (a kitchen probe or a thermocouple meter; a thermal camera or infrared thermometer also works **only** on the black surface); tape; a timer; a ruler. Optional: a second thermometer for the air.

**Set-up.** (1) Cover the front face with matt black tape. (2) Tape the thermometer probe firmly to the middle of the back face and cover the whole back with the foam. (3) Stand the plate on edge about 50 cm in front of the fan, front face parallel to the airflow so the air sweeps along it (not straight at it). (4) Note the air temperature, the plate's thickness and its length along the flow.

**Run.** (1) Warm the plate to 60–70 °C (a bowl of hot tap water for two minutes, then dry it quickly, or a hair dryer). (2) Put it in place, switch the fan on, start the timer. (3) Write down the temperature every 30 seconds for 10–12 minutes. (4) Repeat with the fan on a different speed, and once with the fan off.

**Analyse.** For each reading work out θ = (T − T_air)/(T_start − T_air). Plot ln θ against time. It should be a straight line. Its slope is −1/τ. Then h = ρ·c·thickness/τ (use ρ·c = 2.43 × 10⁶ J/m³K for aluminium; divide by 2 if both faces are in the airflow). Or paste your readings into the module page ([`../index.html#ch=h11`](../index.html#ch=h11), "Your data" tab) or run `python h11_fit_cooling_curve.py yourfile.csv`.

**Compare.** If you know the air speed (a phone anemometer, or estimate 3–5 m/s for a desk fan at 50 cm), predict h from the flat-plate formula: Re = U·L/ν with ν = 1.6 × 10⁻⁵ m²/s; Nu = 0.664·Re^0.5·Pr^(1/3) with Pr = 0.71; h = Nu·k/L with k = 0.026 W/mK. Subtract radiation, about 6–7 W/m²K for a black plate, from your measurement first.

**Questions.** (1) Is your ln θ line straight? Where does it bend, and why might that be? (2) How much did h change between fan speeds? Does it follow the square root of speed? (3) With the fan off, what fraction of the heat loss is radiation? (4) What are your three biggest sources of error, and which way does each push h? (5) Check the Biot number h·t/k (k = 200 W/mK for aluminium). Was treating the plate as one temperature justified?

<details>
<summary><b>Show the worked solution</b></summary>

 With the sample data (3 mm plate, 4 m/s, air 21.5 °C): the fit gives τ = 237 s, h = 30.8 ± 0.3 W/m²K; radiation 6.7; convection 24.1 W/m²K. Prediction: Re = 25,000, Nu = 94, h = 24.4 W/m²K: agreement within 2% (real data will scatter by 10–25%). Answers: (1) it bends late on, when T − T_air is small and thermometer error dominates, and early if the probe lags; (2) doubling speed should give about ×1.4 on the convective part; (3) with the fan off h ≈ 12, more than half radiation; (4) air temperature near the plate (pushes h either way), heat leaking through the foam and the edges (h too high), probe contact and lag (h too low early on), unknown true air speed; (5) Bi ≈ 0.0005: comfortably justified.

</details>

**Go further.** Turn the plate to face the fan (stagnation flow: h roughly doubles). Try a thicker plate (τ scales with thickness; h should not change). Leave the plate shiny and point a thermal camera at it: what does it read, and why?
