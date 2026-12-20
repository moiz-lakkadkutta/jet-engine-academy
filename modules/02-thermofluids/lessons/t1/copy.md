# t1 · learner copy for the owner's sign-off

Generated from the unit's sources (lesson.js, skills.js, pics, index.html). Practise rows show one sample problem per type; numbers change each draw. … marks a computed value.

**Declared assumptions and choices for the owner (not from JetRef)**

| # | Where | Assumption | Value | Why |
|---|---|---|---|---|
| A1 | Do | Last compressor disc's alloy limit on compressor exit air | **700 °C (973.15 K), assumed for the task** | Gives a hot-day-bound answer (673 kJ/kg) close to today's 614; JetRef has no limit (kit request: `esn011.limit.T3max`) |
| A2 | Do, Watch step 14 | The hot day | 30 °C (ISA + 15 K) | Common airport hot-day case |
| A3 | Do, Watch step 14 | Same work per kilogram on both days | stated in the task and in the answer, with the corrected-speed caveat | Keeps the task to w = cp ΔT |
| A4 | Watch steps 2, 11 | The air reaches the engine at 15 °C | ISA sea level, standing still (total = static) | Take-off on the test stand |
| A5 | Watch step 13 | A family car engine at full power | 100 kW (as m1) → "about 651 car engines" (P8 asks whether to say "about 650": owner) | Scale |
| A6 | Throughout | Cold-air cp | 1,004.5 J/(kg·K) from JetRef; the model's variable-cp work is 4.9 % higher, said in step 13's Explain again and the referee | One cp for a first unit |

| # | Part | Where | Text |
|---|---|---|---|
| 1 | Watch | title | Where did the heat come from? |
| 2 | Watch | chapters | 626 °C · The books · Your turn · 65 MW |
| 3 | Watch | step 1 · spoken | Pump up a bicycle tyre fast, and the bottom of the pump gets hot. You never lit anything. So where did the heat come from? |
| 4 | Watch | step 1 · explain again | Try it: ten quick strokes on a floor pump, then touch the barrel near the hose. It is warm, sometimes too warm to hold. No flame, no battery, no chemical reaction. Only you, pushing. |
| 5 | Watch | step 1 · picture label | A bicycle pump connected to a tyre. The piston pushes down; the air under it is squeezed into the bottom of the barrel, which glows warm. No flame anywhere. |
| 6 | Watch | step 1 · picture words | push / hot / ? / no flame |
| 7 | Watch | step 2 · spoken | Now the same puzzle, at the size of our engine. ESN 011 runs at take-off power on the night test stand. A probe sits just behind the last compressor blade. It reads 626 degrees Celsius. And the fire is still ahead of this air, in the combustor. |
| 8 | Watch | step 2 · explain again | Engineers call the compressor exit station 3, and its temperature T3. At take-off ESN 011’s T3 is 899.6 K, which is 626 °C. The air arrived at the fan at 15 °C. Fuel is only added after station 3, in the combustor. |
| 9 | Watch | step 2 · picture label | ESN 011’s core cut open on the test stand: compressor, combustor, turbine. A probe behind the last compressor blade reads 626 °C; the air came in at 15 °C, and the flame is further on, in the combustor. |
| 10 | Watch | step 2 · picture words | axis / compressor / combustor / turbine / 15 °C / air / test stand, take-off power / probe / 626 °C / fire: still ahead |
| 11 | Watch | step 3 · spoken | Guess first. Where did that heat come from? |
| 12 | Watch | step 3 · question | The air leaving ESN 011’s compressor is at 626 °C, and no fuel has burned yet. Where did the heat come from? |
| 13 | Watch | step 3 · choices | Friction: the blades rub the air / The work the blades do squeezing the air / Heat leaking forward from the combustor |
| 14 | Watch | step 3 · why not 1 | Friction and other losses add some heat, but only a small share. Even a perfect, loss-free compressor would heat the air almost as much. |
| 15 | Watch | step 3 · why not 3 | The air flows away from the combustor, fast, and the compressor sits in front of it. Heat cannot swim upstream against a gale. |
| 16 | Watch | step 3 · answer | The heat comes from the work. The blades push on the air and squeeze it; that work goes into the air as energy, and the air gets hotter. The rest of this lesson is the bookkeeping that proves it, and tells you exactly how much. |
| 17 | Watch | step 4 · spoken | Most people guess friction. But friction would warm the barrel where the piston rubs, all along it. The hottest part is the bottom, where the most squeezed air sits at the end of every stroke. And squeezed air does not stay hot: a filled dive tank cools back to room temperature. The heat comes from doing the squeezing, not from being squeezed. |
| 18 | Watch | step 4 · explain again | Friction does add a little heat to a pump, but the main effect is compression: at the end of each stroke the hottest, most squeezed air sits at the bottom, so that is where the barrel warms most. The same holds in an engine: even a perfect, loss-free compressor would heat the air almost as much. A dive tank is filled to very high pressure; it gets hot while it fills, then cools down in the water bath, and its pressure drops a little as it cools. High pressure alone is not hot. Pushing the air into a smaller space is what heats it. |
| 19 | Watch | step 4 · picture label | Two myths. A pump: the piston rubs all along the barrel, but only the bottom, where the air is squeezed most, is hot. A full dive tank: hot while it fills, then it cools to room temperature while still at high pressure. |
| 20 | Watch | step 4 · picture words | piston rubs / all along / hottest: / squeezed most / a full dive tank / still full, cools / doing the squeezing heats it |
| 21 | Watch | step 5 · spoken | Keep the books for one kilogram of air passing through the compressor. Energy is never made or destroyed, only moved. In comes the energy the air carries, plus the work from the shaft. Out goes the energy the air carries away. |
| 22 | Watch | step 5 · explain again | This is the first law of thermodynamics: energy is conserved. Draw a box around the compressor and keep a ledger for each kilogram that passes. No heat crosses the casing worth counting, so the only extra energy coming in is the shaft’s work. |
| 23 | Watch | step 5 · picture label | An energy ledger for one kilogram of air passing through a box drawn round the compressor: in comes the energy the air carries plus the shaft’s work; out goes the energy the air carries, larger by the work. |
| 24 | Watch | step 5 · picture words | compressor / 1 kg / energy: moved, never made / carried in / work w / carried out |
| 25 | Watch | step 6 · spoken | The energy the air carries is first its internal energy, u: its molecules jiggling. Flowing air carries one more thing. The air behind pushes each kilogram in, and that push is work: pressure p times volume v. Together they make the enthalpy, h, which is u plus p v. |
| 26 | Watch | step 6 · explain again | u is the internal energy per kilogram: the energy of the molecules’ random motion. p is the pressure and v the volume of one kilogram. To push a kilogram into the box, the air behind does work p₁v₁ on it. On the way out, the kilogram does work p₂v₂ pushing the air ahead. The two differ, so the books carry pv along with u. Engineers bundle u and pv into one quantity, the enthalpy h, so a flowing gas needs only one number per kilogram. |
| 27 | Watch | step 6 · picture label | Inside a duct, a parcel of air whose molecules jiggle (its internal energy u), pushed along by the parcel behind it (the flow work p times v). Together: the enthalpy h = u + pv. |
| 28 | Watch | step 6 · picture words | u: molecules / jiggling / flow / push: p × v / h = u + pv |
| 29 | Watch | step 7 · spoken | Enthalpy rises in step with temperature: delta h is cp times delta T. For air, cp is about one kilojoule per kilogram per kelvin. So every kilojoule of work per kilogram warms the air by about one degree. |
| 30 | Watch | step 7 · explain again | cp, the specific heat at constant pressure, is the energy one kilogram of air takes to warm by one kelvin as it flows: 1,004.5 J/(kg·K) for cold air. One kilojoule per kilogram therefore warms it by 0.996 K: about one degree. A temperature difference is the same in kelvin and in degrees Celsius. Why cp, when the compressor raises the pressure forty-fold? For an ideal gas pv = RT, so h = u + RT, and both u and RT depend on temperature alone. So Δh = (cv + R) ΔT = cp ΔT whatever the pressure does (taking cv as constant). |
| 31 | Watch | step 7 · picture label | Work per kilogram as a stack of blocks beside a thermometer: each kilojoule per kilogram of work raises the air’s temperature by about one kelvin, because cp is about 1 kJ/(kg·K). |
| 32 | Watch | step 7 · picture words | work per kg / temperature / cp ≈ 1 kJ/(kg·K) / 1 kJ/kg / ≈ 1 K |
| 33 | Watch | step 8 · spoken | Two more entries complete the books. Heat, q, can cross the wall, as in a duct heater. And moving air carries kinetic energy: V squared over 2 for each kilogram, in and out. In our compressor no heat crosses, so q drops out, and the two speed terms cancel. |
| 34 | Watch | step 8 · explain again | The full books for one kilogram in steady flow: h₁ + V₁²/2 + q + w = h₂ + V₂²/2. A compressor keeps w. A duct heater keeps q. Engineers often fold the speed into the temperature itself: the total temperature, which a probe reads when it brings the air to rest. With total temperatures, w = cp(T₂ − T₁) holds even when the speed changes. |
| 35 | Watch | step 8 · picture label | The full energy books for one kilogram in steady flow: enthalpy h₁ and kinetic energy V₁²/2 in, plus heat q through the wall, plus the shaft’s work w, equal enthalpy h₂ and kinetic energy V₂²/2 out. In a compressor no heat crosses and the speeds in and out are about the same, so only the work is left. |
| 36 | Watch | step 8 · picture words | h₁ / h₂ / work w / heat q / + V₁²/2 / + V₂²/2 / compressor: q = 0, / speeds cancel |
| 37 | Watch | step 9 · spoken | Now a nozzle, at the back of the engine. It has no shaft and no heater, so only enthalpy and speed are left in its books. The air leaves much faster than it came in. Does it leave warmer or colder? |
| 38 | Watch | step 9 · explain again | In a nozzle the enthalpy the air gives up becomes kinetic energy: V = √(2 cp (T₁ − T₂)). The temperature a thermometer riding with the air reads, the static temperature, falls; the total temperature stays the same. A turbine is a compressor run backwards: the work comes out, and the gas cools. Practise uses all of these. |
| 39 | Watch | step 9 · picture label | A nozzle: slow, warm air comes in; there is no shaft and no heater; the air leaves much faster. Is it warmer or colder? |
| 40 | Watch | step 9 · picture words | slow, warm / no shaft · no heater / fast / , colder |
| 41 | Watch | step 9 · question | The air leaves the nozzle much faster than it came in. Does it leave warmer or colder? |
| 42 | Watch | step 9 · choices | Colder: its speed is paid for from its enthalpy / Warmer: it is squeezed through the narrow end / Just as warm: no work and no heat cross |
| 43 | Watch | step 9 · why not 2 | Squeezing heats air only when something does work on it. A nozzle has no shaft: the air pays for its own speed. |
| 44 | Watch | step 9 · why not 3 | No work and no heat keep the total the same, but more of it is now speed. Less is left as enthalpy, so the temperature falls. |
| 45 | Watch | step 9 · answer | h₁ + V₁²/2 = h₂ + V₂²/2. The speed is paid for from the enthalpy, so the air leaves colder: speeding up costs warmth. With slow air in, V = √(2 cp (T₁ − T₂)). T₂ here is what a thermometer riding with the air reads, the static temperature. A turbine is the same books with work coming out: the gas cools as it drives the shaft. |
| 46 | Watch | step 10 · spoken | Your turn. Energy in equals energy out. Write the work per kilogram from the two temperatures. |
| 47 | Watch | step 10 · explain again | h₁ + w = h₂, so w = h₂ − h₁ = cp(T₂ − T₁). Here T₁ and T₂ are the temperatures in and out. Strictly they are total temperatures: what a probe reads when it brings the air to rest. They count the air’s speed too, so the books balance even when the speed changes. |
| 48 | Watch | step 10 · picture label | A compressor: air in at temperature T₁, out at T₂, with the shaft’s work w going in. The work is the unknown. |
| 49 | Watch | step 10 · picture words | T₁ in / T₂ out / work w / energy in = energy out / w = ? / w = cp(T₂ − T₁) |
| 50 | Watch | step 10 · question | No heat crosses the casing, and the air’s speed in and out is about the same. Write the work per kilogram, w, using cp, T₁ (in) and T₂ (out). Here 1 and 2 mean in and out, not the engine’s station numbers. |
| 51 | Watch | step 10 · hint 1 | Energy in = energy out: h₁ + w = h₂. So w = h₂ − h₁. |
| 52 | Watch | step 10 · hint 2 | Δh = cp × ΔT, and the rise ΔT is T₂ − T₁. |
| 53 | Watch | step 10 · named mistake 1 | Order: the rise is out minus in, T₂ − T₁. In minus out would be negative. |
| 54 | Watch | step 10 · named mistake 2 | You left out what the air brought in: subtract cp × T₁. |
| 55 | Watch | step 10 · named mistake 3 | Brackets: cp multiplies both temperatures. |
| 56 | Watch | step 10 · named mistake 4 | Multiply by cp, do not divide: cp is energy per kilogram per kelvin. |
| 57 | Watch | step 10 · named mistake 5 | That is the rise in kelvin, not energy. Multiply by cp, the energy per kilogram per kelvin. |
| 58 | Watch | step 10 · named mistake 6 | Change means out minus in: subtract. |
| 59 | Watch | step 10 · answer | w = cp(T₂ − T₁). You just wrote the first law for a compressor. |
| 60 | Watch | step 11 · spoken | Now ESN 011. The air enters at 15 degrees and leaves the compressor at 626. Work out the work per kilogram. |
| 61 | Watch | step 11 · picture label | ESN 011’s core compression: air in at 288.15 K, out at 899.6 K, with the shaft’s work going in. The work per kilogram is the unknown. |
| 62 | Watch | step 11 · picture words | 288.15 K / 899.6 K / work w / energy in = energy out / w = ? / w = 614.2 kJ/kg |
| 63 | Watch | step 11 · question | ESN 011’s core air enters at T₁ = 288.15 K (15 °C) and leaves the compressor at T₂ = 899.6 K (626 °C). With cp = 1,004.5 J/(kg·K), how much work does the compression put into each kilogram? |
| 64 | Watch | step 11 · hint 1 | w = cp × (T₂ − T₁). Find the rise first. |
| 65 | Watch | step 11 · hint 2 | The rise is the same in K and in °C. J/kg ÷ 1,000 gives kJ/kg. |
| 66 | Watch | step 11 · named mistake 1 | You added 273.15 to the rise. A rise of so many degrees Celsius is the same number of kelvin: no conversion for a difference. |
| 67 | Watch | step 11 · named mistake 2 | That is cp × T₂ alone. The work goes with the rise, T₂ − T₁. |
| 68 | Watch | step 11 · named mistake 3 | That used cv. Flowing air also carries the push pv, so it takes cp. |
| 69 | Watch | step 11 · named mistake 4 | You used the exit temperature in °C on its own. The work goes with the rise, T₂ − T₁. |
| 70 | Watch | step 11 · named mistake 5 | Multiply by cp, do not divide. |
| 71 | Watch | step 11 · named mistake 6 | That is the rise alone, or the work with cp taken as exactly 1 kJ/(kg·K). Multiply the rise by the cp given, then ÷ 1,000 for kJ/kg. |
| 72 | Watch | step 11 · named mistake 7 | That is in J/kg. Divide by 1,000 for kJ/kg. |
| 73 | Watch | step 11 · answer | w = 1,004.5 J/(kg·K) × (899.6 − 288.15) K = 614.2 kJ/kg. Sense check: a rise of 611 degrees, about one kilojoule per kilogram per degree. |
| 74 | Watch | step 12 · spoken | The bypass ratio is 9: for each kilogram through the core, 9 go around it. So 106 kilograms per second are squeezed this hard. How much power does that take? |
| 75 | Watch | step 12 · picture label | Ten kilograms of air arrive at the fan: 9 go around the core, one goes through it. The core takes 106 kg/s, each kilogram taking 614.2 kJ of work. The power is the unknown. |
| 76 | Watch | step 12 · picture words | 9 go around the core / core / 106 kg/s / × 614.2 kJ / each kilogram / P = ? / 65.1 MW |
| 77 | Watch | step 12 · question | Of the 1,060 kg/s entering the fan, 106 kg/s go through the core. Each kilogram takes 614.2 kJ of work. How much power does the squeezing take? |
| 78 | Watch | step 12 · hint 1 | Power = mass flow × work per kilogram. |
| 79 | Watch | step 12 · hint 2 | kg/s × kJ/kg = kJ/s = kW. Divide by 1,000 for MW. |
| 80 | Watch | step 12 · named mistake 1 | That is in kW: kg/s × kJ/kg = kJ/s. Divide by 1,000 for MW. |
| 81 | Watch | step 12 · named mistake 2 | That used the whole flow into the fan. Only the core air is squeezed this hard. |
| 82 | Watch | step 12 · named mistake 3 | Multiply, do not divide: each of the kilograms per second needs its work. |
| 83 | Watch | step 12 · named mistake 4 | You multiplied the flow by the rise, not by the work per kilogram. Use the work you just found, in kJ/kg. |
| 84 | Watch | step 12 · named mistake 5 | That is in W. Divide by 10⁶ for MW. |
| 85 | Watch | step 12 · answer | P = 106 kg/s × 614.2 kJ/kg = 65,105 kW = 65.1 MW. |
| 86 | Watch | step 13 · spoken | That is 65.1 megawatts, about 651 family car engines at full power. The turbines pay that bill, every second, from the fire behind. The hot air is that work, arriving as temperature. |
| 87 | Watch | step 13 · explain again | The power to squeeze the core air comes from the turbines, which take it back out of the hot gas after the combustor. Roughly 651 car engines of 100 kW each, spent only on squeezing 106 kilograms of air per second. One honest note: hot air takes a little more energy per degree than cold air, so the real work is about 5 % more than this cold-air estimate. A later unit on gas properties puts that in. Who pays: this is the squeeze from the fan face to the last compressor blade. The high-pressure turbine pays most of it, for the high-pressure compressor. The low-pressure turbine pays the rest, for the fan root and the booster, and tens of megawatts more for the fan’s bypass air. And strictly, no heat crossed the casing: the work raised the air’s enthalpy, and with it the temperature. Everyday speech calls that heat. |
| 88 | Watch | step 13 · picture label | 65.1 megawatts is about 651 family car engines at full power. The turbines, behind the fire, pay for it; the work shows up in the air as 626 °C. |
| 89 | Watch | step 13 · picture words | 65.1 MW ≈ 651 cars / each icon: 10 car engines at full power / turbines / pay for the squeezing / → 626 °C |
| 90 | Watch | step 14 · spoken | Now the airport is hot. What happens at the compressor exit? |
| 91 | Watch | step 14 · picture label | Two thermometers: a 15 °C day and a 30 °C day. The compressor adds the same rise on both. The standard day leaves at 626 °C; the hot day’s exit is the question. |
| 92 | Watch | step 14 · picture words | same rise / 15 °C day / 15 °C in / 626 °C / same rise / 30 °C day / 30 °C in / ? / 641 °C |
| 93 | Watch | step 14 · question | A 30 °C day instead of 15 °C. The compressor puts the same work into each kilogram. The air leaving it is… |
| 94 | Watch | step 14 · choices | about 15 degrees hotter / just as hot / about 15 degrees cooler |
| 95 | Watch | step 14 · why not 2 | Same work means the same rise, not the same exit. The rise starts from air that is warmer, so it ends warmer. |
| 96 | Watch | step 14 · why not 3 | A warmer start cannot give a cooler finish with the same rise. |
| 97 | Watch | step 14 · hint 1 | Same work per kilogram means the same rise ΔT = w ÷ cp. What changed is where the rise starts. |
| 98 | Watch | step 14 · answer | Same work, same rise of 611 degrees, on top of a warmer start: the exit is about 641 °C. On hot days the compressor exit runs hottest. (A real engine at the same corrected speed puts in even more work on a hot day, so hotter still.) That is your design task. |
| 99 | Watch | step 15 · spoken | Work in, temperature up: about one degree for each kilojoule per kilogram. Now practise it on other machines, from heaters to turbines, which are compressors run backwards. Then find how hard ESN 011’s compressor may squeeze on a hot day. |
| 100 | Watch | step 15 · picture label | Summary: work in, temperature up, about one kelvin for each kilojoule per kilogram. Next: practise on turbochargers, pipeline compressors, nozzles and heaters, then design for a hot day under a temperature limit. |
| 101 | Watch | step 15 · picture words | work in / ≈ 1 K per kJ/kg / turbochargers · pipelines / nozzles · heaters · turbines / limit / hot day |
| 102 | Watch | step 15 · card | Next: Practise, then design. Turbochargers, pipeline compressors, nozzles and heaters, with fresh numbers each time. Then find how hard ESN 011’s compressor may squeeze. [Start practising ›] |
| 103 | Watch | recap 1 | First law: energy in = energy out. For one kilogram through a compressor, h₁ + w = h₂. |
| 104 | Watch | recap 2 | Enthalpy h = u + pv: the internal energy plus the push of the flow. |
| 105 | Watch | recap 3 | Δh = cp ΔT, with cp ≈ 1 kJ/(kg·K): each kJ/kg of work warms air by about 1 K. |
| 106 | Watch | recap 4 | The full books: h₁ + V₁²/2 + q + w = h₂ + V₂²/2. A compressor keeps w, a heater q, a nozzle the speed. |
| 107 | Watch | recap 5 | ESN 011’s core compression: 614.2 kJ/kg and 65.1 MW, which is why the air leaves at 626 °C. |
| 108 | Practise | t1.work | Skill title: Work per kilogram from a temperature rise |
| 109 | Practise | t1.work · t1.work:0 · problem (sample numbers) | An airliner’s core compressor takes air in at 280 K and delivers it at 907 K. No heat crosses its casing. How much work does it put into each kilogram of air? |
| 110 | Practise | t1.work · t1.work:0 · hint 1 | First law for steady flow, no heat: w = h₂ − h₁ = cp(T₂ − T₁). |
| 111 | Practise | t1.work · t1.work:0 · hint 2 | Find the rise, multiply by cp, then ÷ 1,000 for kJ/kg. |
| 112 | Practise | t1.work · t1.work:0 · named mistake | You added 273.15 to the rise. A difference is the same in kelvin and in °C: no conversion. |
| 113 | Practise | t1.work · t1.work:0 · named mistake | That is in J/kg. Divide by 1,000 for kJ/kg. |
| 114 | Practise | t1.work · t1.work:0 · named mistake | That is cp × the exit temperature alone. The work goes with the rise, out minus in. |
| 115 | Practise | t1.work · t1.work:0 · named mistake | Multiply by cp, do not divide. |
| 116 | Practise | t1.work · t1.work:0 · named mistake | You used cp = 1 kJ/(kg·K), or the rise alone. Close, but 0.45 % off: use the cp given. |
| 117 | Practise | t1.work · t1.work:0 · named mistake | That used cv (717.5 J/(kg·K)). Flowing air also carries the push pv, so it takes cp. |
| 118 | Practise | t1.work · t1.work:0 · sense check | An airliner’s whole core compression puts in roughly 450 to 700 kJ/kg: about 1 kJ/kg for each kelvin of rise. |
| 119 | Practise | t1.work · t1.work:1 · problem (sample numbers) | A car turbocharger’s compressor takes in air at 12 °C and blows it into the engine at 74 °C. Treat it as having no heat loss. Work per kilogram of air? |
| 120 | Practise | t1.work · t1.work:1 · hint 1 | First law for steady flow, no heat: w = h₂ − h₁ = cp(T₂ − T₁). |
| 121 | Practise | t1.work · t1.work:1 · hint 2 | Find the rise, multiply by cp, then ÷ 1,000 for kJ/kg. |
| 122 | Practise | t1.work · t1.work:1 · named mistake | You added 273.15 to the rise. A difference is the same in kelvin and in °C: no conversion. |
| 123 | Practise | t1.work · t1.work:1 · named mistake | That is in J/kg. Divide by 1,000 for kJ/kg. |
| 124 | Practise | t1.work · t1.work:1 · named mistake | That is cp × the exit temperature alone. The work goes with the rise, out minus in. |
| 125 | Practise | t1.work · t1.work:1 · named mistake | Multiply by cp, do not divide. |
| 126 | Practise | t1.work · t1.work:1 · named mistake | You used cp = 1 kJ/(kg·K), or the rise alone. Close, but 0.45 % off: use the cp given. |
| 127 | Practise | t1.work · t1.work:1 · named mistake | That used cv (717.5 J/(kg·K)). Flowing air also carries the push pv, so it takes cp. |
| 128 | Practise | t1.work · t1.work:1 · sense check | A turbocharger wheel adds about 60 to 170 kJ/kg. A rise in °C is the same number of kelvin. |
| 129 | Practise | t1.work · t1.work:2 · problem (sample numbers) | A gas-pipeline compressor station squeezes natural gas (cp = 2,100 J/(kg·K)) from 12 °C to 66 °C. No heat crosses the casing. Work per kilogram of gas? |
| 130 | Practise | t1.work · t1.work:2 · hint 1 | First law for steady flow, no heat: w = h₂ − h₁ = cp(T₂ − T₁). |
| 131 | Practise | t1.work · t1.work:2 · hint 2 | Find the rise, multiply by cp, then ÷ 1,000 for kJ/kg. |
| 132 | Practise | t1.work · t1.work:2 · named mistake | You added 273.15 to the rise. A difference is the same in kelvin and in °C: no conversion. |
| 133 | Practise | t1.work · t1.work:2 · named mistake | That is in J/kg. Divide by 1,000 for kJ/kg. |
| 134 | Practise | t1.work · t1.work:2 · named mistake | That is cp × the exit temperature alone. The work goes with the rise, out minus in. |
| 135 | Practise | t1.work · t1.work:2 · named mistake | Multiply by cp, do not divide. |
| 136 | Practise | t1.work · t1.work:2 · named mistake | You used cp = 1 kJ/(kg·K), or the rise alone. Close, but 0.45 % off: use the cp given. |
| 137 | Practise | t1.work · t1.work:2 · named mistake | That used air’s cp. This gas has its own cp, given in the problem. |
| 138 | Practise | t1.work · t1.work:2 · sense check | Natural gas has about twice the cp of air, so each degree of rise costs about 2 kJ/kg. |
| 139 | Practise | t1.work · t1.work:3 · problem (sample numbers) | The first stage of a workshop air compressor takes air at 15 °C and delivers it at 94 °C, before its cooler. Ignore the heat its fins lose inside the stage. Work per kilogram? |
| 140 | Practise | t1.work · t1.work:3 · hint 1 | First law for steady flow, no heat: w = h₂ − h₁ = cp(T₂ − T₁). |
| 141 | Practise | t1.work · t1.work:3 · hint 2 | Find the rise, multiply by cp, then ÷ 1,000 for kJ/kg. |
| 142 | Practise | t1.work · t1.work:3 · named mistake | You added 273.15 to the rise. A difference is the same in kelvin and in °C: no conversion. |
| 143 | Practise | t1.work · t1.work:3 · named mistake | That is in J/kg. Divide by 1,000 for kJ/kg. |
| 144 | Practise | t1.work · t1.work:3 · named mistake | That is cp × the exit temperature alone. The work goes with the rise, out minus in. |
| 145 | Practise | t1.work · t1.work:3 · named mistake | Multiply by cp, do not divide. |
| 146 | Practise | t1.work · t1.work:3 · named mistake | You used cp = 1 kJ/(kg·K), or the rise alone. Close, but 0.45 % off: use the cp given. |
| 147 | Practise | t1.work · t1.work:3 · named mistake | That used cv (717.5 J/(kg·K)). Flowing air also carries the push pv, so it takes cp. |
| 148 | Practise | t1.work · t1.work:3 · sense check | The first stage of a shop compressor adds roughly 70 to 100 kJ/kg, and the air leaves near 100 °C: that is why compressors have cooling fins and coolers. |
| 149 | Practise | t1.work · t1.work:4 · problem (sample numbers) | A big turbofan’s fan takes air in at 280 K and sends it down the bypass duct at 319 K. Work per kilogram of bypass air? |
| 150 | Practise | t1.work · t1.work:4 · hint 1 | First law for steady flow, no heat: w = h₂ − h₁ = cp(T₂ − T₁). |
| 151 | Practise | t1.work · t1.work:4 · hint 2 | Find the rise, multiply by cp, then ÷ 1,000 for kJ/kg. |
| 152 | Practise | t1.work · t1.work:4 · named mistake | You added 273.15 to the rise. A difference is the same in kelvin and in °C: no conversion. |
| 153 | Practise | t1.work · t1.work:4 · named mistake | That is in J/kg. Divide by 1,000 for kJ/kg. |
| 154 | Practise | t1.work · t1.work:4 · named mistake | That is cp × the exit temperature alone. The work goes with the rise, out minus in. |
| 155 | Practise | t1.work · t1.work:4 · named mistake | Multiply by cp, do not divide. |
| 156 | Practise | t1.work · t1.work:4 · named mistake | You used cp = 1 kJ/(kg·K), or the rise alone. Close, but 0.45 % off: use the cp given. |
| 157 | Practise | t1.work · t1.work:4 · named mistake | That used cv (717.5 J/(kg·K)). Flowing air also carries the push pv, so it takes cp. |
| 158 | Practise | t1.work · t1.work:4 · sense check | A fan adds only 30 to 50 kJ/kg, about a tenth of a core compressor: it squeezes gently and moves a lot of air. |
| 159 | Practise | t1.dT | Skill title: Temperature rise from the work |
| 160 | Practise | t1.dT · t1.dT:3 · problem (sample numbers) | One stage of an axial compressor puts 20 kJ into each kilogram of air. By how much does the air’s temperature rise across the stage? cp = 1,004.5 J/(kg·K). |
| 161 | Practise | t1.dT · t1.dT:3 · hint 1 | w = cp × ΔT, so ΔT = w ÷ cp. |
| 162 | Practise | t1.dT · t1.dT:3 · hint 2 | Use the work in J/kg: J/kg ÷ J/(kg·K) = K. |
| 163 | Practise | t1.dT · t1.dT:3 · named mistake | You used cp = 1 kJ/(kg·K), or the rise alone. Close, but 0.45 % off: use the cp given. |
| 164 | Practise | t1.dT · t1.dT:3 · named mistake | The work was in kJ/kg. Convert to J/kg first (× 1,000), so the units cancel with cp. |
| 165 | Practise | t1.dT · t1.dT:3 · named mistake | Divide by cp, do not multiply. |
| 166 | Practise | t1.dT · t1.dT:3 · named mistake | That used cv. Flowing air takes cp. |
| 167 | Practise | t1.dT · t1.dT:3 · named mistake | The rise is a difference: do not add 273.15. |
| 168 | Practise | t1.dT · t1.dT:3 · sense check | About 1 K for each kJ/kg: a stage of 20 to 45 kJ/kg warms the air by 20 to 45 K. |
| 169 | Practise | t1.dT · t1.dT:2 · problem (sample numbers) | A racing car’s turbocharger compressor puts 170 kJ into each kilogram of air, which arrives at 9 °C. Treat it as having no heat loss. At what temperature, in °C, does the air reach the engine’s intercooler? cp = 1,004.5 J/(kg·K). |
| 170 | Practise | t1.dT · t1.dT:2 · hint 1 | First law, no heat: w = cp × ΔT, so ΔT = w ÷ cp. |
| 171 | Practise | t1.dT · t1.dT:2 · hint 2 | Use the work in J/kg. Then add the rise to the inlet temperature (a rise in K is the same in °C). |
| 172 | Practise | t1.dT · t1.dT:2 · named mistake | That is the rise. Add it to the inlet temperature. |
| 173 | Practise | t1.dT · t1.dT:2 · named mistake | The work was in kJ/kg: × 1,000 for J/kg, so that the units cancel with cp. |
| 174 | Practise | t1.dT · t1.dT:2 · named mistake | Divide the work by cp, do not multiply. |
| 175 | Practise | t1.dT · t1.dT:2 · named mistake | That is in kelvin. The question asks for °C. |
| 176 | Practise | t1.dT · t1.dT:2 · named mistake | That used cv. Flowing air takes cp. |
| 177 | Practise | t1.dT · t1.dT:2 · named mistake | You used cp = 1 kJ/(kg·K), or the rise alone. Close, but 0.45 % off: use the cp given. |
| 178 | Practise | t1.dT · t1.dT:2 · sense check | A hard-working turbocharger’s air reaches about 180 to 280 °C, which is why engines have intercoolers. |
| 179 | Practise | t1.dT · t1.dT:1 · problem (sample numbers) | An engine’s core compressor absorbs 22.9 MW from its shaft and passes 50 kg/s of air, which arrives at 30 °C. No heat crosses the casing. At what temperature, in °C, does the air leave? cp = 1,004.5 J/(kg·K). |
| 180 | Practise | t1.dT · t1.dT:1 · hint 1 | Power ÷ mass flow gives the work per kilogram. |
| 181 | Practise | t1.dT · t1.dT:1 · hint 2 | Then ΔT = w ÷ cp, and add the rise to the inlet temperature. |
| 182 | Practise | t1.dT · t1.dT:1 · named mistake | You used cp = 1 kJ/(kg·K), or the rise alone. Close, but 0.45 % off: use the cp given. |
| 183 | Practise | t1.dT · t1.dT:1 · named mistake | That is the rise. Add it to the inlet temperature. |
| 184 | Practise | t1.dT · t1.dT:1 · named mistake | That is in kelvin. The question asks for °C. |
| 185 | Practise | t1.dT · t1.dT:1 · named mistake | That used cv. Flowing air takes cp. |
| 186 | Practise | t1.dT · t1.dT:1 · named mistake | Divide the power by the mass flow, do not multiply. |
| 187 | Practise | t1.dT · t1.dT:1 · sense check | Core compressors typically leave the air at 400 to 650 °C at take-off: about 1 K of rise for each kJ/kg. |
| 188 | Practise | t1.dT · t1.dT:4 · problem (sample numbers) | A pipeline compressor puts 72 kJ into each kilogram of natural gas (cp = 2,100 J/(kg·K)), which arrives at 23 °C. No heat crosses the casing. Exit temperature, in °C? |
| 189 | Practise | t1.dT · t1.dT:4 · hint 1 | First law, no heat: w = cp × ΔT, so ΔT = w ÷ cp. |
| 190 | Practise | t1.dT · t1.dT:4 · hint 2 | Use the work in J/kg. Then add the rise to the inlet temperature (a rise in K is the same in °C). |
| 191 | Practise | t1.dT · t1.dT:4 · named mistake | That is the rise. Add it to the inlet temperature. |
| 192 | Practise | t1.dT · t1.dT:4 · named mistake | The work was in kJ/kg: × 1,000 for J/kg, so that the units cancel with cp. |
| 193 | Practise | t1.dT · t1.dT:4 · named mistake | Divide the work by cp, do not multiply. |
| 194 | Practise | t1.dT · t1.dT:4 · named mistake | That is in kelvin. The question asks for °C. |
| 195 | Practise | t1.dT · t1.dT:4 · named mistake | That used air’s cp. This gas has its own, given in the problem. |
| 196 | Practise | t1.dT · t1.dT:4 · named mistake | You added the work’s number in kJ/kg. The rise is w ÷ cp: divide by the cp given. |
| 197 | Practise | t1.dT · t1.dT:4 · sense check | Natural gas has about twice air’s cp, so the same work warms it about half as much. |
| 198 | Practise | t1.dT · t1.dT:0 · problem (sample numbers) | An airliner’s core compression puts 480 kJ into each kilogram of air, which arrives at 291 K. No heat crosses the casing. What is the air’s temperature, in K, at the compressor exit? cp = 1,004.5 J/(kg·K). |
| 199 | Practise | t1.dT · t1.dT:0 · hint 1 | First law, no heat: w = cp × ΔT, so ΔT = w ÷ cp. |
| 200 | Practise | t1.dT · t1.dT:0 · hint 2 | Use the work in J/kg. Then add the rise to the inlet temperature (a rise in K is the same in °C). |
| 201 | Practise | t1.dT · t1.dT:0 · named mistake | That is the rise. Add it to the inlet temperature. |
| 202 | Practise | t1.dT · t1.dT:0 · named mistake | The work was in kJ/kg: × 1,000 for J/kg, so that the units cancel with cp. |
| 203 | Practise | t1.dT · t1.dT:0 · named mistake | Divide the work by cp, do not multiply. |
| 204 | Practise | t1.dT · t1.dT:0 · named mistake | That is in °C. The question asks for kelvin. |
| 205 | Practise | t1.dT · t1.dT:0 · named mistake | That used cv. Flowing air takes cp. |
| 206 | Practise | t1.dT · t1.dT:0 · named mistake | You used cp = 1 kJ/(kg·K), or the rise alone. Close, but 0.45 % off: use the cp given. |
| 207 | Practise | t1.dT · t1.dT:0 · sense check | About 1 K of rise for each kJ/kg of work: an airliner’s core compressor delivers air at roughly 750 to 970 K. |
| 208 | Practise | t1.power | Skill title: Shaft power from mass flow and temperature rise |
| 209 | Practise | t1.power · t1.power:2 · problem (sample numbers) | A test-cell air heater delivers 200 kW to a steady flow of air and warms it by 94 K. No work is done on the air. What mass flow of air is it heating? cp = 1,004.5 J/(kg·K). |
| 210 | Practise | t1.power · t1.power:2 · hint 1 | Heat in = ṁ × cp × ΔT, the same first law as for work. |
| 211 | Practise | t1.power · t1.power:2 · hint 2 | ṁ = P ÷ (cp × ΔT), with P in watts. |
| 212 | Practise | t1.power · t1.power:2 · named mistake | You used cp = 1 kJ/(kg·K), or the rise alone. Close, but 0.45 % off: use the cp given. |
| 213 | Practise | t1.power · t1.power:2 · named mistake | The heat input was in kW: × 1,000 for watts. |
| 214 | Practise | t1.power · t1.power:2 · named mistake | Divide the power by cp × ΔT, do not multiply. |
| 215 | Practise | t1.power · t1.power:2 · named mistake | That used cv. Flowing air takes cp. |
| 216 | Practise | t1.power · t1.power:2 · sense check | Each kilogram per second warmed by 100 K takes about 100 kW. |
| 217 | Practise | t1.power · t1.power:1 · problem (sample numbers) | A hair dryer blows 0.027 kg/s of air, warming it from 20 °C to 85 °C. Its heater does the warming (heat, not work, but the same first law). What power, in kW, goes into the air? cp = 1,004.5 J/(kg·K). |
| 218 | Practise | t1.power · t1.power:1 · hint 1 | Power = mass flow × work per kilogram = ṁ × cp × ΔT. |
| 219 | Practise | t1.power · t1.power:1 · hint 2 | kg/s × J/(kg·K) × K = W. Then convert to kW. |
| 220 | Practise | t1.power · t1.power:1 · named mistake | You used cp = 1 kJ/(kg·K), or the rise alone. Close, but 0.45 % off: use the cp given. |
| 221 | Practise | t1.power · t1.power:1 · named mistake | That is in W. Divide by 1,000 for kW. |
| 222 | Practise | t1.power · t1.power:1 · named mistake | That used the exit temperature alone. Power goes with the rise, out minus in. |
| 223 | Practise | t1.power · t1.power:1 · named mistake | That used cv. Flowing air takes cp. |
| 224 | Practise | t1.power · t1.power:1 · named mistake | That is the work for one kilogram. Multiply by the mass flow. |
| 225 | Practise | t1.power · t1.power:1 · sense check | Hair dryers are rated at about 1 to 2 kW, and most of it reaches the air. |
| 226 | Practise | t1.power · t1.power:0 · problem (sample numbers) | An airliner’s core passes 62 kg/s of air, squeezed from 284 K to 892 K with no heat through the casing. What power, in MW, does the core compression take? cp = 1,004.5 J/(kg·K). |
| 227 | Practise | t1.power · t1.power:0 · hint 1 | Power = mass flow × work per kilogram = ṁ × cp × ΔT. |
| 228 | Practise | t1.power · t1.power:0 · hint 2 | kg/s × J/(kg·K) × K = W. Then convert to MW. |
| 229 | Practise | t1.power · t1.power:0 · named mistake | You used cp = 1 kJ/(kg·K), or the rise alone. Close, but 0.45 % off: use the cp given. |
| 230 | Practise | t1.power · t1.power:0 · named mistake | That is in kW. Divide by 1,000 for MW. |
| 231 | Practise | t1.power · t1.power:0 · named mistake | That is in W. Divide by 10⁶ for MW. |
| 232 | Practise | t1.power · t1.power:0 · named mistake | That used the exit temperature alone. Power goes with the rise, out minus in. |
| 233 | Practise | t1.power · t1.power:0 · named mistake | That used cv. Flowing air takes cp. |
| 234 | Practise | t1.power · t1.power:0 · named mistake | That is the work for one kilogram. Multiply by the mass flow. |
| 235 | Practise | t1.power · t1.power:0 · sense check | A big airliner’s core compression takes 30 to 90 MW: hundreds of car engines. |
| 236 | Practise | t1.power · t1.power:3 · problem (sample numbers) | A car turbocharger’s compressor passes 0.08 kg/s of air, from 20 °C to 143 °C, with no heat loss. What power, in kW, does its turbine supply? cp = 1,004.5 J/(kg·K). |
| 237 | Practise | t1.power · t1.power:3 · hint 1 | Power = mass flow × work per kilogram = ṁ × cp × ΔT. |
| 238 | Practise | t1.power · t1.power:3 · hint 2 | kg/s × J/(kg·K) × K = W. Then convert to kW. |
| 239 | Practise | t1.power · t1.power:3 · named mistake | You used cp = 1 kJ/(kg·K), or the rise alone. Close, but 0.45 % off: use the cp given. |
| 240 | Practise | t1.power · t1.power:3 · named mistake | That is in W. Divide by 1,000 for kW. |
| 241 | Practise | t1.power · t1.power:3 · named mistake | That used the exit temperature alone. Power goes with the rise, out minus in. |
| 242 | Practise | t1.power · t1.power:3 · named mistake | That used cv. Flowing air takes cp. |
| 243 | Practise | t1.power · t1.power:3 · named mistake | That is the work for one kilogram. Multiply by the mass flow. |
| 244 | Practise | t1.power · t1.power:3 · sense check | A car turbocharger’s compressor takes about 8 to 40 kW. |
| 245 | Practise | t1.sfee | Skill title: Keep the right terms in the energy equation |
| 246 | Practise | t1.sfee · t1.sfee:2 · problem (sample numbers) | A process compressor puts 354 kJ of work into each kilogram, while its casing loses 32 kJ/kg as heat. Air arrives at 288 K. Exit temperature, in K? cp = 1,004.5 J/(kg·K). |
| 247 | Practise | t1.sfee · t1.sfee:2 · hint 1 | Energy in = energy out: h₁ + w = h₂ + q. |
| 248 | Practise | t1.sfee · t1.sfee:2 · hint 2 | So cp(T₂ − T₁) = w − q. |
| 249 | Practise | t1.sfee · t1.sfee:2 · named mistake | You used cp = 1 kJ/(kg·K), or the rise alone. Close, but 0.45 % off: use the cp given. |
| 250 | Practise | t1.sfee · t1.sfee:2 · named mistake | The heat leaves the air: subtract it from the work. |
| 251 | Practise | t1.sfee · t1.sfee:2 · named mistake | You left out the heat the casing loses. |
| 252 | Practise | t1.sfee · t1.sfee:2 · named mistake | That is the rise. Add the inlet temperature. |
| 253 | Practise | t1.sfee · t1.sfee:2 · sense check | Heat lost through the casing lowers the exit temperature: part of the work leaves again. Machines that must run cool, like workshop compressors, are cooled much harder. |
| 254 | Practise | t1.sfee · t1.sfee:3 · problem (sample numbers) | Hot gas enters a turbine at 1,250 K. The turbine takes 259 kJ of work out of each kilogram, with no heat loss. For the hot gas, cp = 1,148 J/(kg·K). Exit temperature, in K? |
| 255 | Practise | t1.sfee · t1.sfee:3 · hint 1 | A turbine is a compressor run backwards: work comes out, so h₂ = h₁ − w. |
| 256 | Practise | t1.sfee · t1.sfee:3 · hint 2 | ΔT = w ÷ cp with the hot-gas cp, then subtract. |
| 257 | Practise | t1.sfee · t1.sfee:3 · named mistake | Work leaves the gas in a turbine: the temperature falls. |
| 258 | Practise | t1.sfee · t1.sfee:3 · named mistake | That used cold air’s cp. Hot combustion gas has the larger cp given. |
| 259 | Practise | t1.sfee · t1.sfee:3 · named mistake | That is the drop. Subtract it from the inlet temperature. |
| 260 | Practise | t1.sfee · t1.sfee:3 · sense check | Each turbine takes a few hundred kelvin out of the gas: that temperature drop is the shaft’s work. |
| 261 | Practise | t1.sfee · t1.sfee:1 · problem (sample numbers) | An electric preheater on a combustor test rig adds 218 kJ of heat to each kilogram of air flowing through it. No work is done and the speed barely changes. The air arrives at 285 K. Exit temperature, in K? cp = 1,004.5 J/(kg·K). |
| 262 | Practise | t1.sfee · t1.sfee:1 · hint 1 | Heat in, no work: q = h₂ − h₁ = cp ΔT. The same books as for work. |
| 263 | Practise | t1.sfee · t1.sfee:1 · hint 2 | ΔT = q ÷ cp (q in J/kg), then add it to T₁. |
| 264 | Practise | t1.sfee · t1.sfee:1 · named mistake | You used cp = 1 kJ/(kg·K), or the rise alone. Close, but 0.45 % off: use the cp given. |
| 265 | Practise | t1.sfee · t1.sfee:1 · named mistake | Heat goes in, so the temperature rises: add. |
| 266 | Practise | t1.sfee · t1.sfee:1 · named mistake | That is the rise. Add it to the inlet temperature. |
| 267 | Practise | t1.sfee · t1.sfee:1 · named mistake | That used cv. Flowing air takes cp. |
| 268 | Practise | t1.sfee · t1.sfee:1 · sense check | About 1 K for each kJ/kg, whether the energy arrives as heat or as work. |
| 269 | Practise | t1.sfee · t1.sfee:0 · problem (sample numbers) | Air from a turbofan’s fan reaches the bypass nozzle slowly (take its speed there as zero), at 339 K. The nozzle does no work and loses no heat. At the exit its static temperature, the one a thermometer moving with the air would read, is 41 K lower than at the inlet. How fast is it going? cp = 1,004.5 J/(kg·K). |
| 270 | Practise | t1.sfee · t1.sfee:0 · hint 1 | No work, no heat: h₁ = h₂ + V²/2, with h₂ from the static temperature. The enthalpy the air gives up becomes speed. |
| 271 | Practise | t1.sfee · t1.sfee:0 · hint 2 | V²/2 = cp × ΔT, so V = √(2 cp ΔT). |
| 272 | Practise | t1.sfee · t1.sfee:0 · named mistake | You used cp = 1 kJ/(kg·K), or the rise alone. Close, but 0.45 % off: use the cp given. |
| 273 | Practise | t1.sfee · t1.sfee:0 · named mistake | Kinetic energy per kilogram is V²/2: V = √(2 × cp × ΔT). You left out the 2. |
| 274 | Practise | t1.sfee · t1.sfee:0 · named mistake | That is V². Take the square root. |
| 275 | Practise | t1.sfee · t1.sfee:0 · named mistake | That is V²/2, the energy per kilogram. Double it, then take the square root. |
| 276 | Practise | t1.sfee · t1.sfee:0 · named mistake | Keep cp in J/(kg·K): J/kg is m²/s², so the root comes out in m/s. |
| 277 | Practise | t1.sfee · t1.sfee:0 · named mistake | That used cv. Flowing air takes cp. |
| 278 | Practise | t1.sfee · t1.sfee:0 · sense check | A bypass nozzle throws the air out at roughly 200 to 300 m/s. Its total temperature does not change: the static temperature falls as the speed rises. |
| 279 | Practise | t1.derive | Skill title: Rearrange the energy equation (formulas) |
| 280 | Practise | t1.derive · t1.derive:4 · problem (sample numbers) | A cooled compressor: shaft work w in, and heat q that leaves through its fins, per kilogram (here q counts the heat going out). The books: h₁ + w = h₂ + q, with h₂ − h₁ = cp(T₂ − T₁). Write the work per kilogram using cp, T₁, T₂ and q. |
| 281 | Practise | t1.derive · t1.derive:4 · hint 1 | Subtract h₁ from both sides, then write h₂ − h₁ as cp(T₂ − T₁). |
| 282 | Practise | t1.derive · t1.derive:4 · first step | Subtract h₁ from both sides: w = h₂ − h₁ + q. |
| 283 | Practise | t1.derive · t1.derive:4 · named mistake | The heat leaves the air, so the shaft must pay for it as well as for the rise: add q. |
| 284 | Practise | t1.derive · t1.derive:4 · named mistake | Keep the heat that leaves, q: the shaft pays for it too. |
| 285 | Practise | t1.derive · t1.derive:4 · named mistake | Brackets: cp multiplies the whole rise. |
| 286 | Practise | t1.derive · t1.derive:4 · named mistake | Order: the rise is out minus in. |
| 287 | Practise | t1.derive · t1.derive:4 · worked form | w = cp(T₂ − T₁) + q. A cooled compressor needs more work for the same rise. |
| 288 | Practise | t1.derive · t1.derive:2 · problem (sample numbers) | A nozzle: no work, no heat, and the air arrives almost at rest. The energy books say cp T₁ = cp T₂ + V²/2, with T₂ the static temperature at the exit. Write the exit speed V using cp, T₁ and T₂. √ is on the keys. |
| 289 | Practise | t1.derive · t1.derive:2 · hint 1 | Move cp T₂ to the left, multiply by 2, then take the square root. |
| 290 | Practise | t1.derive · t1.derive:2 · first step | Subtract cp T₂ from both sides: V²/2 = cp(T₁ − T₂). |
| 291 | Practise | t1.derive · t1.derive:2 · named mistake | V²/2 means V² = 2 × …: keep the 2. |
| 292 | Practise | t1.derive · t1.derive:2 · named mistake | That is V². Take the square root. |
| 293 | Practise | t1.derive · t1.derive:2 · named mistake | Only the drop T₁ − T₂ turns into speed. |
| 294 | Practise | t1.derive · t1.derive:2 · worked form | V = √(2cp(T₁ − T₂)) |
| 295 | Practise | t1.derive · t1.derive:3 · problem (sample numbers) | A duct heater: heat q per kilogram in, no work, speed unchanged: q = cp(T₂ − T₁). Write the exit temperature T₂ using T₁, q and cp. |
| 296 | Practise | t1.derive · t1.derive:3 · hint 1 | The same as for work: divide by cp, then add T₁. |
| 297 | Practise | t1.derive · t1.derive:3 · first step | Divide both sides by cp. |
| 298 | Practise | t1.derive · t1.derive:3 · named mistake | Heat in raises the temperature: add. |
| 299 | Practise | t1.derive · t1.derive:3 · named mistake | That is the rise. Add T₁. |
| 300 | Practise | t1.derive · t1.derive:3 · named mistake | Divide by cp. |
| 301 | Practise | t1.derive · t1.derive:3 · worked form | T₂ = T₁ + q/cp. Heat and work count the same in the books. |
| 302 | Practise | t1.derive · t1.derive:1 · problem (sample numbers) | Power into a flow: P = ṁ cp (T₂ − T₁). Write the mass flow ṁ using P, cp, T₁ and T₂. |
| 303 | Practise | t1.derive · t1.derive:1 · hint 1 | Divide both sides by cp(T₂ − T₁). |
| 304 | Practise | t1.derive · t1.derive:1 · first step | Treat cp(T₂ − T₁) as one block. |
| 305 | Practise | t1.derive · t1.derive:1 · named mistake | Brackets: divide P by the whole product cp(T₂ − T₁). |
| 306 | Practise | t1.derive · t1.derive:1 · named mistake | Divide, do not multiply. |
| 307 | Practise | t1.derive · t1.derive:1 · named mistake | Order: the rise is out minus in. |
| 308 | Practise | t1.derive · t1.derive:1 · named mistake | Use the rise T₂ − T₁, not the exit temperature. |
| 309 | Practise | t1.derive · t1.derive:1 · worked form | ṁ = P / (cp(T₂ − T₁)) |
| 310 | Practise | t1.derive · t1.derive:0 · problem (sample numbers) | A compressor with no heat loss: the work per kilogram is Δh₀ = cp(T₂ − T₁). Write the exit temperature T₂ using T₁, Δh₀ and cp. |
| 311 | Practise | t1.derive · t1.derive:0 · hint 1 | Divide both sides by cp, then add T₁ to both sides. |
| 312 | Practise | t1.derive · t1.derive:0 · first step | Divide both sides by cp: Δh₀/cp = T₂ − T₁. |
| 313 | Practise | t1.derive · t1.derive:0 · named mistake | Sign: work in raises the temperature. Add. |
| 314 | Practise | t1.derive · t1.derive:0 · named mistake | That is the rise. Add T₁. |
| 315 | Practise | t1.derive · t1.derive:0 · named mistake | Brackets: only Δh₀ is divided by cp. |
| 316 | Practise | t1.derive · t1.derive:0 · named mistake | Divide by cp, do not multiply. |
| 317 | Practise | t1.derive · t1.derive:0 · worked form | T₂ = T₁ + Δh₀/cp |
| 318 | Unit page | h1 | t1 · Where did the heat come from? |
| 319 | Unit page | h2 | 1 · Check what you already know |
| 320 | Unit page | p | One question from f1, on your own: converting units by chaining factors. About 2 min. If you miss it, you get a link to the f1 lesson that teaches it. |
| 321 | Unit page | h2 | 2 · Watch |
| 322 | Unit page | p | 4 min to listen, about 10 with the questions. You write the first law for a compressor yourself, then use it on ESN 011. |
| 323 | Unit page | h2 | 3 · Practise |
| 324 | Unit page | p | Five skills. Each starts as a worked example, then guided (the formula skill: with the first step shown), then on your own; three clean answers on your own master it, with every type of problem in the skill done clean once (a right answer on a later try, or with a hint, does not add to the count). Fresh numbers and different machines every time. About 25 to 35 min in total: your progress saves, so stop whenever you like. |
| 325 | Unit page | h2 | 4 · Do: how hard may the compressor squeeze? |
| 326 | Unit page | p | Predict first, then test it on a live model of ESN 011’s compressor exit. About 5 min. |
| 327 | Unit page | summary | Learning outcomes, textbook chapters and notation |
| 328 | Unit page | h3 | When you master this unit, you can |
| 329 | Unit page | li | Find the work a compressor puts into each kilogram of gas from its temperature rise, w = cp(T₂ − T₁). Work per kilogram from a temperature rise |
| 330 | Unit page | li | Find the temperature rise, and the exit temperature, from the work. Temperature rise from the work |
| 331 | Unit page | li | Find the shaft power from the mass flow and the temperature rise, or the mass flow from the power. Shaft power |
| 332 | Unit page | li | Keep the right terms in the steady-flow energy equation: work, heat and kinetic energy (compressors, turbines, heaters, nozzles). Energy equation terms |
| 333 | Unit page | li | Rearrange the energy equation for any one quantity. Rearrange the energy equation |
| 334 | Unit page | li | Use the first law against a limit: the most work per kilogram that keeps a compressor exit under a temperature limit on a hot day. Design task |
| 335 | Unit page | p | How mastery is shown: every skill needs three clean answers on your own (right on the first try, with no hints and no worked solution), on fresh numbers, with every type of problem in it done clean once, plus the design task. Mastered skills come back for review after 1, 3, 10, 30 and 60 days. |
| 336 | Unit page | h3 | Where this is in the textbooks |
| 337 | Unit page | th | Topic |
| 338 | Unit page | th | Çengel &amp; Boles, Thermodynamics: An Engineering Approach, 9th ed. |
| 339 | Unit page | th | Saravanamuttoo et al., Gas Turbine Theory, 7th ed. |
| 340 | Unit page | td | First law, energy conservation |
| 341 | Unit page | td | ch. 2 |
| 342 | Unit page | td | ch. 2 |
| 343 | Unit page | td | Enthalpy, specific heats, Δh = cpΔT for an ideal gas |
| 344 | Unit page | td | ch. 4 |
| 345 | Unit page | td | ch. 2 |
| 346 | Unit page | td | Steady-flow energy equation: compressors, turbines, nozzles, heaters |
| 347 | Unit page | td | ch. 5 |
| 348 | Unit page | td | ch. 2 |
| 349 | Unit page | td | Stagnation (total) temperature |
| 350 | Unit page | td | ch. 12 |
| 351 | Unit page | td | ch. 2 |
| 352 | Unit page | h3 | The same quantity in each book |
| 353 | Unit page | th | Quantity |
| 354 | Unit page | th | This course |
| 355 | Unit page | th | Çengel &amp; Boles |
| 356 | Unit page | th | Saravanamuttoo |
| 357 | Unit page | td | Work per kilogram (in, to a compressor) |
| 358 | Unit page | td | w, Δh₀ |
| 359 | Unit page | td | win |
| 360 | Unit page | td | W/m, cₚΔT₀ |
| 361 | Unit page | td | Heat per kilogram |
| 362 | Unit page | td | q |
| 363 | Unit page | td | q |
| 364 | Unit page | td | Q/m |
| 365 | Unit page | td | Total (stagnation) temperature |
| 366 | Unit page | td | Tt, or T in this unit |
| 367 | Unit page | td | T₀ |
| 368 | Unit page | td | T₀ |
| 369 | Unit page | td | Specific heat at constant pressure |
| 370 | Unit page | td | cp |
| 371 | Unit page | td | cₚ |
| 372 | Unit page | td | cₚ |
| 373 | Unit page | td | Mass flow |
| 374 | Unit page | td | ṁ |
| 375 | Unit page | td | ṁ |
| 376 | Unit page | td | m (per second) |
| 377 | Unit page | h3 | Sources |
| 378 | Unit page | li | ESN 011’s numbers come from the course reference engine, JetRef (take-off: compressor exit temperature T3, mass flow and bypass ratio; cold-air cp). They are computed from it, never typed in. |
| 379 | Unit page | li | The work per kilogram is checked against the course engine model’s enthalpy rise from the fan face to the compressor exit. The model lets cp grow with temperature, so its value is about 5 % above the cold-air estimate. |
| 380 | Unit page | li | The design task’s disc limit (700 °C) and hot day (30 °C, ISA + 15 K) are assumptions for the task, not ESN 011 data. |
| 381 | Unit page | li | Y. A. Çengel, M. A. Boles and M. Kanoğlu, Thermodynamics: An Engineering Approach, 9th ed., McGraw-Hill, 2019. |
| 382 | Unit page | li | H. I. H. Saravanamuttoo, G. F. C. Rogers, H. Cohen, P. V. Straznicky and A. C. Nix, Gas Turbine Theory, 7th ed., Pearson, 2017. |
| 383 | Unit page | summary | Symbols and words used in this unit |
| 384 | Unit page | dt | First law |
| 385 | Unit page | dd | energy is conserved: never made or destroyed, only moved. For one kilogram flowing through a machine: energy in = energy out. |
| 386 | Unit page | dt | w, Δh₀ |
| 387 | Unit page | dd | work per kilogram, J/kg or kJ/kg. In this unit it is the shaft’s work put into the gas. The formula keys write it Δh₀, the rise in total enthalpy, as in unit m1. |
| 388 | Unit page | dt | q |
| 389 | Unit page | dd | heat per kilogram crossing the machine’s walls, J/kg or kJ/kg. |
| 390 | Unit page | dt | u |
| 391 | Unit page | dd | internal energy per kilogram: the energy of the molecules’ random motion, J/kg. |
| 392 | Unit page | dt | p, v |
| 393 | Unit page | dd | pressure, Pa, and specific volume (the volume of one kilogram), m³/kg. pv is the flow work: the push the air behind gives each kilogram to get it into the machine. |
| 394 | Unit page | dt | h (enthalpy) |
| 395 | Unit page | dd | h = u + pv, per kilogram. The one number a flowing gas carries in the energy books. |
| 396 | Unit page | dt | cp, cv |
| 397 | Unit page | dd | specific heats, J/(kg·K): the energy to warm one kilogram by one kelvin, at constant pressure (cp) or in a sealed, fixed volume (cv). For a flowing gas, Δh = cpΔT. This unit uses cold-air values: cp = 1,004.5 J/(kg·K), cv = 717.45 J/(kg·K). Hot air’s cp is higher: more than 10 % at the compressor exit, about 5 % on average over this compression. |
| 398 | Unit page | dt | T₁, T₂ |
| 399 | Unit page | dd | temperature in and out of the machine, K. Strictly these are total temperatures: what a probe reads when it brings the air to rest, so they include the air’s speed. A temperature difference is the same number in kelvin and in °C. |
| 400 | Unit page | dt | ṁ (m dot) |
| 401 | Unit page | dd | mass flow, kg/s. |
| 402 | Unit page | dt | P |
| 403 | Unit page | dd | power, W: P = ṁ × w. |
| 404 | Unit page | dt | Station 3, T3 |
| 405 | Unit page | dd | the engine station at the compressor exit, and its temperature. Engine stations (2 = fan face, 3 = compressor exit) are not the in/out numbers 1 and 2 of a formula. |
| 406 | Unit page | dt | Core, bypass ratio |
| 407 | Unit page | dd | the core is the inner stream that goes through the compressors, combustor and turbines. The bypass ratio is the mass of air that goes around the core for each kilogram that goes through it. |
| 408 | Unit page | dt | Clean answer |
| 409 | Unit page | dd | right on the first try, with no hints and no worked solution. Three clean answers on your own, with every type of problem in the skill done clean once, master a skill. |
| 410 | Unit page | dt | ISA |
| 411 | Unit page | dd | International Standard Atmosphere: sea level 288.15 K (15 °C), 101,325 Pa. |
| 412 | Unit page (script) | text | On the test stand at take-off, the air leaving ESN 011’s compressor is at … °C, and no fuel has burned yet. The first law of thermodynamics says where that heat came from, and how much power the squeezing takes: about … MW (a cold-air estimate). Work through the four parts in order. |
| 413 | Unit page (script) | text | …, … skill… |
| 414 | Unit page (script) | text | Your results: … answer…, … right in the end. ${n ?  |
| 415 | Unit page (script) | text | ;   };   const status = () => {     const st = P.state(), m = SKILLS.filter(id => P.skill(id).mastered).length;     const parts = [['check', 'Check', st.done['t1.check'], st.done['t1.check'] ? 'done' : 'f1 skill, 2 min'], ['watch', 'Watch', st.done['t1.watch'], st.done['t1.watch'] ? 'watched' : '≈ 10 min'], ['practise', 'Practise', m === SKILLS.length,  |
| 416 | Unit page (script) | text | ], ['do', 'Do', st.done['t1.design'], st.done['t1.design'] ? 'passed' : 'design task, 5 min']];     $('#parts').innerHTML = parts.map(([id, t, ok, sub], i) =>  |
| 417 | Unit page (script) | text | ).join('');     const due = P.due().length, nr = nextReview();     $('#due').hidden = !due && !nr; $('#due').innerHTML = !due && !nr ? '' : due ?  |
| 418 | Unit page (script) | text | Next review: …. Come back then: the review page will be ready › |
| 419 | Unit page (script) | text | Your progress… …       ${SKILLS.map(id => { const s = P.skill(id); return  |
| 420 | Unit page (script) | text |  · ……${(t => s.mastered ? '' : t.all > 1 ?  |
| 421 | Unit page (script) | text |  · … of … clean |
| 422 | Unit page (script) | text | ; }).join('')}Design task…       …       Reset my progress for all units |
| 423 | Unit page (script) | text | … |
| 424 | Unit page (script) | text | Continue practising (… of … mastered) |
| 425 | Unit page (script) | text | ✗ the … °C day is over the limit |
| 426 | Unit page (script) | text | standard day … °C, … the limit; hot day … °C, … the limit. |
| 427 | Unit page (script) | text | , f(Math.floor((ts - T.K0) * 100) / 100, 2), okS ? '°C ✓ under' : '°C ✗ over', okS], [ |
| 428 | Unit page (script) | text | , f(Math.floor((th - T.K0) * 100) / 100, 2), okH ? '°C ✓ under' : '°C ✗ over', okH], ['Shaft power ṁ × w (today’s core flow)', f(T.mc * wk / 1000, 1), 'MW']] }; };   const brief =  |
| 429 | Unit page (script) | text | ;   const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '': '&gt;', '"': '&quot;' }[c]));   const read = raw => { const r = LP.nums(raw); return r.length ? r[0] : NaN; };   let doEnd = null;   const endHTML = () => { const ms = SKILLS.filter(id => P.skill(id).mastered).length, nr = nextReview(); return  |
| 430 | Unit page (script) | text | All … skills are mastered too: the unit is mastered. |
| 431 | Unit page (script) | text | Still to master in Practise: … of … skills. |
| 432 | Unit page (script) | text |  : ''}… |
| 433 | Unit page (script) | text |        …       Your prediction of the most work =  kJ/kg Save my prediction                       Work per kilogram −10−1+1+10                            Most work per kilogram =  kJ/kg Check                          |
| 434 | Unit page (script) | text | ); q('.live').textContent = '';       q('.dpic').innerHTML = m.svg; q('.dread').innerHTML = m.rows.map(([k, v, u, ok]) =>  |
| 435 | Unit page (script) | text | ).join('');       clearTimeout(sumT); sumT = setTimeout(() => { if (document.activeElement !== rng) q('.sum').textContent =  |
| 436 | Unit page (script) | text | ; }, 600); };     rng.addEventListener('keydown', e => { if (e.key !== 'PageUp' && e.key !== 'PageDown') return; e.preventDefault(); rng.value = Math.min(HI, Math.max(LO, +rng.value + (e.key === 'PageUp' ? 10 : -10))); draw(); });     rng.oninput = draw;     el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { rng.value = Math.min(HI, Math.max(LO, +rng.value + +b.dataset.d)); draw(); });     q('form.predict').onsubmit = e => { e.preventDefault(); const raw = q('#dpred').value, v = read(raw);       if (!Number.isFinite(v)) { q('.fbp').textContent = 'Type a number first: your best estimate is fine.'; return; }       if (v < 50) { q('.fbp').innerHTML =  |
| 437 | Unit page (script) | text | ; return; }       if (v < T.w / 1000) { q('.fbp').innerHTML =  |
| 438 | Unit page (script) | text | ; return; }       pred = v; q('form.predict').querySelectorAll('input, button').forEach(x => { x.disabled = true; });       /* the sense check (exit level L2), graded: by hand, with units, from the learner's own prediction: the hot day's exit          temperature it gives, then whether that is under the limit. Over the limit: predict again before the model opens. */       const hotX = T.hotC + v * 1000 / T.cp, stdX = T.T2C + v * 1000 / T.cp;       const st = [[v * 1000 / T.cp,  |
| 439 | Unit page (script) | text | That is the … °C day. Use the hot day: it starts at … °C. |
| 440 | Unit page (script) | text | Prediction saved: … kJ/kg.Sense check first. With your prediction, what is the compressor exit on the … °C day? Work it out by hand, to the nearest 0.5 °C.  °C Check |
| 441 | Unit page (script) | text | That is what the … °C day alone allows. The hot day starts warmer, so it sets the limit. |
| 442 | Unit page (script) | text | } So, by hand: the most work that keeps the hot day’s exit at … °C is  kJ/kg Check |
| 443 | Unit page (script) | text | Right. Each degree costs cp ≈ 1 kJ/kg. Now find the most that passes on the live model, in whole kJ/kg: the −10 and +10 buttons move fast; −1 and +1 step exactly. |
| 444 | Unit page (script) | text | Not yet. ${tr ? tr[1] :  |
| 445 | Unit page (script) | text | ; q('#dfix').select(); };         q('#dfix').focus(); };       q('.fbp form.sense').onsubmit = ev => { ev.preventDefault(); const sraw = q('#dsc').value, x = read(sraw), fs = q('.fbp .fbs');         if (!Number.isFinite(x)) { fs.textContent = 'Type a temperature in °C first.'; return; }         if (Math.abs(x - hotX)  { z.disabled = true; });           const over = hotX > LIM - T.K0 + 1e-9;           fs.innerHTML =  |
| 446 | Unit page (script) | text | over the … °C limit: your prediction is too much. |
| 447 | Unit page (script) | text | … the … °C limit. |
| 448 | Unit page (script) | text | ;           fixStep(); return; }         const tr = st.find(([t]) => Math.abs(x - t) <= 0.6);         fs.innerHTML =  |
| 449 | Unit page (script) | text | Exit = inlet + rise, and the rise is w ÷ cp with w in J/kg. Give it to the nearest 0.5 °C. |
| 450 | Unit page (script) | text | ; q('#dsc').select(); };       q('#dsc').focus(); };     q('form.final').onsubmit = e => { e.preventDefault(); const raw = q('#dans').value, v = read(raw);       fb.hidden = false; fb.classList.remove('good', 'bad');       if (!Number.isFinite(v)) { fb.classList.add('bad'); fb.textContent = 'Type a number first.'; return; }       if (v < 50) { fb.classList.add('bad'); fb.innerHTML =  |
| 451 | Unit page (script) | text | ; return; }       if (v >= 1e4) { fb.classList.add('bad'); fb.innerHTML =  |
| 452 | Unit page (script) | text | ; return; }       if (Math.abs(v - T.limC) < 0.5) { fb.classList.add('bad'); fb.innerHTML =  |
| 453 | Unit page (script) | text | ; return; }       const wv = Math.round(v * 10) / 10;       if (wv === ANS) {         const off = pred - ANS, why = Math.abs(pred - T.wMaxStd) <= 3 ? ' That is what the standard day alone allows: the hot day starts warmer, so it reaches the limit first.' : Math.abs(pred - T.cp * T.A.T3MAX / 1000) <= 10 ? ' That is cp × the limit alone: the work goes with the rise, from the inlet temperature up to the limit.' : Math.abs(pred - T.cp * (T.A.T3MAX - T.T2 + T.K0) / 1000) <= 10 ? ' You added 273.15 to a difference: a rise is the same in kelvin and °C.' : '';         const isRise = Math.abs(pred - (T.limC - T.hotC)) < 0.5;         const pnote = isRise ?  |
| 454 | Unit page (script) | text | Your prediction, … kJ/kg, matched exactly: well reasoned. |
| 455 | Unit page (script) | text | Your prediction, … kJ/kg, was within 5 kJ/kg: well reasoned. |
| 456 | Unit page (script) | text | Your prediction was … kJ/kg, … kJ/kg ….… |
| 457 | Unit page (script) | text | ; fb.classList.add('good'); rng.value = ANS; draw();         q('form.final').querySelectorAll('input, button').forEach(x => { x.disabled = true; });         const w = q('.whyq'); w.hidden = false;         const ex = { q: 'Which day set that limit, and why?', ans: 1, choices: ['The standard day: the air is denser, so the compressor works harder',  |
| 458 | Unit page (script) | text | , 'Neither: the limit depends only on the work, not on the day'],           whyNot: ['In this task the work per kilogram is the same on both days, so the rise is the same. Where does the rise start?', '',  |
| 459 | Unit page (script) | text | …${ex.choices.map((t, k) =>  |
| 460 | Unit page (script) | text | ).join('')} |
| 461 | Unit page (script) | text | Not that one. … |
| 462 | Unit page (script) | text | Yes. At … kJ/kg the hot day’s exit is … °C, just under … °C; at … kJ/kg it is … °C and fails. The standard day alone would have allowed … kJ/kg. So the hot day costs … kJ/kg of squeeze. Real engines meet the same wall: the compressor exit temperature is one of the limits on how much pressure ratio an engine can have, and hot days are when it binds. Designers answer with disc alloys that stand more heat, with cooled cooling air for the last discs, or by flat-rating the engine: full thrust is held up to a set hot day, and above that the engine gives less.One simplification: here the work per kilogram stays fixed. A real engine at the same corrected speed puts in even more work on a hot day, which makes the hot day worse still. |
| 463 | Unit page (script) | text | Not yet. That passes on both days, but there is room for more. Find the most work, in whole kJ/kg, that keeps both exits at or under … °C. |
| 464 | Unit page (script) | text | Not yet. At that work the ${T.exitT(wv, T.T2) > LIM ? 'exit is over the limit on both days' :  |
