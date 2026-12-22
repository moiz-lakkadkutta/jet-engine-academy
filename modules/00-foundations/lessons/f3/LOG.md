# f3 · build log

Started 2026-12-22 on `unit/f3`, from origin/main 61c2dd2.

## Every problem type against the Watch (written before the skills)

"Step" is the Watch step whose voice or picture must teach it. Text in "more", hints and the key does not count.
From f1, asked in Review: angles from two sides, turning a formula round, units.

| Type | What it needs | Step |
|---|---|---|
| `f3.add` engine thrust in a climb | parts of an arrow: size × cos, size × sin | 3 |
| `f3.add` mount forces, two tow ropes | add part to part, then the size from the two parts | 3, 4 |
| `f3.add` wind on a landing aircraft | the part along the runway and the part across it | 3 |
| `f3.rel` fan at mid-span, propeller, wind turbine, turbine blade | wind seen = air − blade, then the size | 4, 5 |
| `f3.rel` cyclist in rain | the same subtraction, then the angle (f1) | 5 |
| `f3.dot` power from force and velocity, in parts | across × across + down × down | 6, 7 |
| `f3.dot` weight along the flight path | the part along: size × cos | 6 |
| `f3.dot` power of a pull at an angle, power of a blade | the part along the motion × the speed | 6, 7 |
| `f3.mat` bearing support, sheared panel | each row is a dot product with the push | 8, 9 |
| `f3.mat` "it moves the way you push it" (wrong belief) | the row for the other gauge is not zero | 2, 8 |
| `f3.eig` equal-diagonal table: support, two coupled blades, stretched panel | (1, 1) gives a + b, (1, −1) gives a − b | 11, 12 |
| `f3.eig` a direction is given: find its factor | movement ÷ push, the same in both parts | 10, 12 |
| `f3.derive` parts, relative speed, rows, factors | the same rules in letters | 3 to 5, 8, 11, 12 |
| The Do | turn the push until the two arrows line up; the biggest factor is the softest direction | 10, 12, 13 |

**Cut, because the Watch has no room to teach it:** engine axes to ground axes (`f3.mat`); finding the factors of a table with
unequal diagonals by the characteristic equation (`f3.eig`). The Do's table has unequal diagonals, but the learner finds its
direction with the model, not by a formula.

## The brief's numbers, checked in node

All right: 10 kN down gives 20 µm across and 50 µm down; factors 7 and 3 (143 and 333 kN/mm); the Do's factors 7 and 2, at
26.57°, so 27° in whole degrees.

- **26° and 27° can't be told apart by the movement** (6.9997 and 6.9998 µm per kN). The Do accepts answers within 1° of 26.57°,
  and the same line pushed the other way (207°).
- **The brief calls the dot product "how much of one arrow lies along another". That is wrong** and was in the Watch until the lead
  found it. The part of a along b is a × cos; the dot product is that times the size of b. The Watch, skill, key and recap now say so.
- **The support's numbers are illustrative.** The unit says so.

## Title

The brief's title, "Push it down, it moves sideways", fails check M1C-12: "sideways" is a banned word. The check stays as it is, so
the unit needs another title. Working title: "Push it down, it moves to the side". The owner decides.
