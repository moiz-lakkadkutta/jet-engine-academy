# m4 build log

- Built by m3's pattern (page, tests, opening, missions, short Practise), from the brief in `brief.md`. New here: the map (`pics/map.js`), the 3D view (`fun/gate3d.js`) and a Do with two sliders.
- **Numbers:** ESN 011's take-off point comes from JetRef. The point at 30 % thrust is declared in `calc.js` and compared with the engine model by `test/referee.mjs` (m4-KCR-1). The surge line and the shape of the speed lines are this lesson's own map: 14 % of margin at 30 % thrust. The page says so.
- **Where the lesson stands:** on the test stand, from 30 % thrust to full power. At full power the nozzles of the turbine are choked, and at 30 % too, so the same rule holds from the start to the end.
- **The start is not a real landing or a real event.** The Do's wear (3.5 %) is invented for the task, and the page says so. The opening tells one real thing: NASA's HIDEC flights with an F-15.
- **The word "stall"** stands only where it is taught: step 11 and the exam-depth problem. `check-allow.json` has the reasons.
- **The check's first question** comes from m1. m4 loads `m3/fun/m1-check.js`, the small file with m1's three questions; m3's `test/from-m1.mjs` keeps it equal to m1. If m3 moves the file, m4's page stops building, so it can't go unseen.
- **A typed "1,870"** reads as 1.87 or 1,870. The Do takes the reading nearer to the answer (`judge` in `calc.js`), and `test/referee.mjs` types it.
- **Found while drawing:** the kit's key for the corrected flow said ω. See m4-KCR-2.
- **Practice:** 20,000 draws per skill: every taught route is accepted, no named mistake is, and no reply belongs to another mistake (`test/routes.mjs`).
- **Not tested:** Safari, a real phone, the frame time of the 3D on a phone. Nobody has heard the captions spoken.

### The time: about 62 minutes

| Part | Counted | Minutes |
|---|---|---|
| Check | 3 questions | 5 |
| Watch | 4 min to listen, 7 questions | 15 |
| Practise | 5 skills × 3 right answers = 15 problems, about 2 min each | 30 |
| Do | a prediction, three steps by hand, the design | 12 |

- It is an estimate: nobody has been timed on m4, and 2 minutes a problem is an assumption. **Not counted:** the opening, the 3D view, and practising until it sticks.
