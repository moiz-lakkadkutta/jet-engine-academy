# CAD worksheet: a compressor blade and its disc

**Tool:** f10 Engineering drawing & CAD · **Level:** Intermediate · **Time:** about 2 hours · **Software:** FreeCAD 0.21+ or Onshape (both free)

> **The engine asks:** *How do my 20,000 parts fit, hot and spinning?*
>
> Lego instructions show every brick from the same few angles, with nothing left to guess. An engineering drawing does the same for a part that has to be made to a hundredth of a millimetre.

**These are teaching dimensions, not the real rotor's coordinates.** They are chosen in the spirit of NASA Rotor 37, a transonic compressor rotor whose true geometry is published in Reid, L. and Moore, R. D., *Design and overall performance of four highly loaded, high-speed inlet stages for an advanced high-pressure-ratio core compressor*, NASA TP-1337, 1978. Use that report if you want the real thing.

All numbers are in `dimensions.csv`. Section point lists are made by `section_coordinates.py`:

```bash
python section_coordinates.py      # writes section_hub.csv, section_mid.csv, section_tip.csv
```

Each CSV holds one closed section: x along the engine axis, y tangential, z the radius of its plane, in mm.

## 1. Three sections on three planes

1. New part. Make three datum planes normal to the radial (Z) axis at **z = 176, 214 and 252 mm** (hub, mid, tip).
2. Import each section's points as a closed spline on its plane.
   - *FreeCAD:* Macro or Python console:
     ```python
     import csv, FreeCAD as App, Part
     for name in ("hub", "mid", "tip"):
         pts = [App.Vector(float(r[0]), float(r[1]), float(r[2])) for r in list(csv.reader(open(f"section_{name}.csv")))[1:]]
         Part.show(Part.BSplineCurve(pts + [pts[0]], None, None, True, 3, None, False).toShape(), f"sec_{name}")
     ```
     (or *Curves workbench → Import points*, then a closed B-spline through them).
   - *Onshape:* a sketch on each plane; insert the CSV with the "CSV to spline" FeatureScript from the public library.
3. Check each section against the CSV: chord 56 mm; the hub section is the thickest (10% of chord, 5.6 mm), the tip the thinnest (5%, 2.8 mm); the hub is turned 35° from the axis, the tip 60°. That 25° of twist is the velocity triangle of tool 4 changing with radius.

## 2. Loft the airfoil

4. **Loft** through hub, mid and tip sections (ruled = off, closed = off). You now have the airfoil.
5. **Mass properties check.** Your airfoil's volume should be about **12.2 cm³** (`section_coordinates.py` prints 12.21 cm³ for a loft whose thickness changes linearly between the three sections). In Ti-6Al-4V (4.43 g/cm³) that is about **54 g**. Within 2% is right; a smooth spline loft differs slightly from the straight-line interpolation. If you are 10 times out, check your units (mm against m).

## 3. Platform and root

6. Platform: a 4 mm thick plate from z = 172 to 176 mm, 60 mm axially × 30 mm tangentially, under the hub section.
7. Root: below the platform, a **straight dovetail** extruded axially through 50 mm: neck width 10 mm, base width 22 mm, depth 16 mm (from z = 156 to 172 mm), flanks at 30° to the radial line. Fillet the neck corners at 1 mm: sharp internal corners are where fatigue cracks start (tool 7).

## 4. The disc

8. New part. Sketch the disc's half cross-section in an axial plane and **revolve** it 360° about the engine axis:
   - rim: radius 150 to 170 mm, axial width **50 mm**;
   - web: radius 90 to 150 mm, 14 mm wide, centred;
   - bore: radius 60 to 90 mm, 40 mm wide.
   Fillet web-to-rim and web-to-bore at 6 mm.
9. Cut **one dovetail slot** through the rim (the matching shape of step 7, with 0.05 mm clearance on each flank), then **polar pattern** it **36 times**.

## 5. Assemble

10. Insert the blade into one slot (mate the dovetail flanks), then polar-pattern the blade 36 times about the axis. Check for interference between neighbouring platforms: there should be a 0.5 mm gap.

## 6. The drawing

11. New drawing, A3, **third-angle projection** (state the symbol in the title block; Europe often uses first angle).
12. Views: **front** (looking down the axis), **side** (along the axis), **top**, and **section A–A** through the mid-span section, hatched at 45°.
13. Dimension: the **tip diameter as 504.00 +0.00/−0.10 mm** (a tolerance only one way: the blade may be slightly short, never long, or it rubs the casing); chord 56 mm; maximum thickness at mid-span 4.2 mm; stagger angles; the dovetail.
14. Title block: part name, material (Ti-6Al-4V), scale, projection symbol, your name, date.

## Worked solution

<details><summary>Show the answers to check against</summary>

- Section areas: hub 214.1 mm², mid 160.6 mm², tip 107.0 mm² (the NACA thickness shape encloses about 0.685 × t × c).
- Airfoil volume: (214.1 + 107.0)/2 × 76 mm ≈ 12.2 cm³ (exact Simpson integration: 12.21 cm³). Mass ≈ 54 g in titanium.
- Why a one-way tolerance on the tip diameter? The tip-to-casing gap is about half a millimetre at running conditions (tool 10's "Hot and cold" instrument): every 0.1 mm of extra gap leaks flow and costs efficiency, but a long blade rubs.
- Third against first angle: in third angle the top view sits *above* the front view (you look from above and draw it there); in first angle it sits *below*.

</details>

## Where this goes next

Module S (structures) meshes this blade and disc for finite-element stress and vibration; module M (turbomachinery) designs the sections from velocity triangles instead of taking them from a table.
