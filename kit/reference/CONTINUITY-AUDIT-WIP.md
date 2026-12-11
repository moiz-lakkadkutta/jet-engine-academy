# Continuity audit (work in progress)

Audit of terms, notation, stations, units and reference numbers across main (knowledge tree, module 10, kit) and open PRs 1, 2, 4–18, 20. Nothing in any page has been changed yet.

## Proposed canon
- **Reference engine = the tree's "One Breath" turbofan** (`knowledge-tree/src/physics-model.js`): BPR 9, FPR 1.55, OPR 40, T4 1,873 K (1,600 °C) at take-off, 1,500 K at cruise, N1 2,600 / N2 10,500 rpm, fan about 2.8 m, 1,060 kg/s, 307 kN take-off, cruise (35,000 ft, M 0.8) TSFC 15.4 g/(kN·s) ≈ 0.54 lb/(lbf·h). Similar to GEnx.
- Narrowbody comparator: CFM56-7B (1.55 m fan, 5,175 / 14,460 rpm, 121 kN, EGT red line 950 °C). Pages already agree on these.
- Constants: kit `JetGas` (R 287.05, cold 1.4 / 1004.5, hot 1.333 / 1148, Jet A-1 LHV 43.1 MJ/kg, 800 kg/m³).
- Stations: SAE ARP 755 as in kit/physics/MODELS.md (8/18 throat, 9/19 exit; for convergent nozzles they coincide).

## Biggest inconsistencies found
1. **Total-temperature notation clashes.** Tree, 01, 03, sims use Tt4 / Pt3 (ARP 755), where T0 = free-stream static. Modules 02 (Thermofluids, PR 9) and 05 (Turbomachinery, PR 8) use T04 / T0 = stagnation. Same symbol, two meanings. Proposed: Tt everywhere, with a bridge note in 02/05 mentioning the textbook T0 notation.
2. **"1,600" turbine temperature in K vs °C.** Tree, 01, 06: 1,600 °C (1,873 K) at take-off. 02 cycle: T04 = 1,600 K (cruise, fine but must say so). 01's own physics core and table use 1,700 K for "today"; 08 (Materials, PR 4) says about 1,700 °C; 12 (Future, PR 5) uses 1,700 K; Shape Lab (PR 20) slider in °C defaulting to 1,400 °C. Need one statement: take-off T4 ≈ 1,870 K (1,600 °C), T41 ≈ 1,770 K, cruise ≈ 1,500 K, newest engines up to about 1,900–2,000 K.
3. **Different "typical turbofan" in each page.** Tree BPR 9/OPR 40; 02 BPR 10/FPR 1.5/OPR 40/T04 1,600 K; 06 BPR 8.5; Shape Lab default BPR 5.5/OPR 30/T4 1,400; 03 presets CFM56/LEAP/GTF/GE90/Trent-like; 12 BPR 11 baseline. Each page should name which reference engine it uses (One Breath or CFM56-7B class) and use its numbers.
4. **Spool speed names:** N1/N2 (tree, 10, Transients) vs NL/NH (sim core PR 12, 01, 08). Propose N1/N2 on screen, NL/NH only as an alias in the glossary.
5. **Station meaning of EGT:** tree labels EGT = T45; 10 says CFM56-7B probes at station 49.5; 01 quiz says 45 or 5. Glossary should say EGT is measured in or after the LP turbine, location varies by engine (45, 49.5, 5).
6. **Turbomachinery stage stations** (1, 2, 3 = rotor inlet/outlet) collide with engine station numbers; needs a one-line note.
7. **TSFC units mixed:** g/(kN·s) (tree, sims), mg/(N·s) (03, 01, 11; same number), lb/(lbf·h). Propose g/(kN·s) with lb/(lbf·h) in brackets.
8. **LHV:** 43.0 (12), 43 (01, 04, 10), 43.1 (kit), 43.2 (06), 44.665 effective (sim core, documented). Use kit 43.1 except where a page explains why not.
9. **Tree labels station 8 / 18 as nozzle "exit"**, kit says "throat"; 02/03 use 9/19 for exits.

## Left to do
- Build `kit/reference/` glossary + notation + reference-values sheet (JSON + JS + test that it matches the tree model).
- Fix main pages (tree, module 10); send per-PR fix lists to module/sim threads (or fix on those branches once merged).
- Audit still not done: terminology (combustor/burner etc.), analogies, difficulty levels.
