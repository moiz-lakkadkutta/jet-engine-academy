# E4 worked solution: the twelve blades

Your measurements will differ from these by a few tenths of a millimetre (printer, ruler, eyesight). That's normal
and is the point of a scale bar. What must match is the **zone** and the **grade**.

| Card | Blade | What it is | Height | Zone | Size | Grade | Deciding limit, and why |
|---|---|---|---|---|---|---|---|
| 1 | 4 | Leading-edge nick | 85% | C | 0.6 mm deep | **Serviceable** | Zone C nick up to 0.8 mm. Out here the blade carries little load. |
| 2 | 9 | Rainbow discolouration | about 60% | B (into C) | about 20 mm | **Serviceable** | Staining has no limit. A thin oxide film, like the colours on a heated steel pan. The classic false alarm. |
| 3 | 15 | Leading-edge nick | 12% | **A** | 0.3 mm deep | **Reject** | No nick of any size in zone A. The smallest defect on the sheet, and the most dangerous. |
| 4 | 21 | Coating missing | 50% | B | 9 mm across | **Fly, look again within 400 flights** | Up to 12 mm allowed with a re-inspection. The coating is the blade's oven glove: a bare patch runs hotter, so come back and see whether it's growing. |
| 5 | 26 | Tip worn | tip | C | 1.4 mm | **Serviceable** (note it) | Up to 2.0 mm. But worn tips leak hot gas past the blade: that's EGT margin gone. |
| 6 | 31 | Trailing-edge crack | 55% | B | 3.2 mm long | **Reject** | No crack over 1.5 mm. Cracks grow every flight. |
| 7 | 2 | Trailing-edge nick | **27%** | **B** | 0.4 mm deep | **Serviceable** | Zone B nick up to 0.5 mm. The trap: it's *just* outside zone A. Measured carelessly (or "by eye") it looks like a root defect. If your measurement lands within about a millimetre of the boundary, say so and ask for a second opinion; that's what real inspectors do. |
| 8 | 7 | Burn-through | 45% | B | 4 mm hole | **Reject** | No burn-through anywhere. The cooling air inside is escaping and the metal around the hole is overheating. |
| 9 | 12 | 2 blocked cooling holes side by side | 80% | C | 2 holes | **Fly, look again within 200 flights** | 2 side by side: re-inspect within 200 flights. |
| 10 | 18 | Leading-edge nick | 50% | B | 0.7 mm deep | **Reject** | Zone B allows 0.5 mm. Compare card 1: the same kind of nick, nearly the same size, a different place, a different answer. |
| 11 | 24 | Tip worn | tip | C | 2.6 mm | **Reject** | Over the 2.0 mm limit. Too much hot gas leaks over the tip, and the tip is now thin. |
| 12 | 34 | 3 blocked cooling holes side by side | 40% | B | 3 holes | **Reject** | 3 or more side by side leaves a stripe of blade with no cooling film. |

**Engine verdict:** six blades must come out (cards 3, 6, 8, 10, 11, 12). On most engines one rejected HP turbine
blade already means a shop visit (concept o7). Two more get a shorter re-inspection interval (cards 4 and 9).

**Answers to the questions**

1. **Cards 1 and 10** (0.6 mm at 85% is fine; 0.7 mm at 50% is not). Arguably **cards 3 and 7** too: two small edge
   nicks, one just inside zone A (reject), one just outside (serviceable). Same damage, different place, different answer.
2. **Card 2**, the rainbow stain. It means nothing. Pulling an engine for it would cost about as much as a shop visit
   and fix nothing. *Rejecting a good blade is an error too.*
3. No. It needs blades replaced, which means coming off the wing.

## 4. Why the root is strict: the numbers

Every slice of a spinning blade is pulled outward by the metal beyond it. For a blade of constant cross-section:

```
σ(r) = ρ·ω²·(r_tip² − r²)/2          ω = 14,460 rpm × 2π/60 = 1,514 rad/s
root (r = 0.250 m):                σ = 8,400 × 1,514² × (0.322² − 0.250²)/2 ≈ 397 MPa
85% of the height (r = 0.311 m):   σ = 8,400 × 1,514² × (0.322² − 0.311²)/2 ≈  66 MPa
```

Six times more at the root, before any bending from the gas. Now add a sharp nick, depth d = 0.3 mm, tip radius
ρ_n = 0.1 mm. Its stress concentration factor (Inglis 1913, in the form used by Peterson's tables) is

```
K_t ≈ 1 + 2·√(d/ρ_n) = 1 + 2·√3 ≈ 4.46
root:   4.46 × 397 ≈ 1,770 MPa    beyond what the alloy can carry: a crack will start
85%:    4.46 ×  66 ≈   295 MPa    comfortable
```

And why blending works: file the same nick into a smooth scallop of radius 5 mm and K_t ≈ 1 + 2·√(0.3/5) ≈ 1.49.
A bigger, smoother hole is safer than a smaller, sharper one. That's why manuals give blend shapes, not just limits.

> **Everyday version.** A chocolate bar snaps exactly at the notch. A paper strip with a tiny tear at the edge rips
> with almost no pull. Now imagine the strip is holding up a bucket: where would you least like the tear to be?

## Common mistakes

- **Judging size by eye.** The close-ups are at five different magnifications. Card 1's 0.6 mm nick is drawn 6 mm deep
  at ×10; read it as 6 mm and you'd reject a serviceable blade. Always convert with the scale bar.
- **Rejecting stains.** Colour is not damage. No limit, no action (record it, though).
- **Forgetting the zone.** Size without place is half an answer: the same nick is serviceable at the tip and a reject
  at the root.
- **Rounding at a boundary in the convenient direction.** Card 7 sits close to the A/B line. If in doubt, measure
  again, write down the uncertainty, and get a second inspector. Real lives and inspection intervals are set using
  the **probability of detection** curves of MIL-HDBK-1823A, because nobody finds everything.

## The kitchen-table inspection: what "good" looks like

A healthy small petrol engine shows an even brown-black carbon layer on the piston crown and faint vertical polishing
on the cylinder wall. Heavy carbon, oily deposits or deep vertical scoring are findings worth showing a mechanic. The
"root" of a piston engine, where damage matters most, is the piston crown's edge and the top of the bore, where heat
and pressure peak, and the exhaust valve seat, the hottest metal in the engine.
