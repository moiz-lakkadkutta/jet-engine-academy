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
- **Faults the own tests saw:** `labels.mjs` found about ten labels on a line and three pictures that shrank while they played; `cues.mjs` found two boards wider than a phone and small letters in step 14. All repaired. `keys.mjs` was also run on a copy of the page with the kit's own key names put back.
- **Words for Hope:** a second reader corrected the opening ("most of that reserve lies unused" was not true: NASA's example needs 14 of 22 percent on a calm flight) and made eleven steps clearer.
- **Not tested:** Safari, a real phone, the frame time of the 3D on a phone. Nobody has heard the captions spoken.

### The time: about 62 minutes

| Part | Counted | Minutes |
|---|---|---|
| Check | 3 questions | 5 |
| Watch | 4 min to listen, 7 questions | 15 |
| Practise | 5 skills × 3 right answers = 15 problems, about 2 min each | 30 |
| Do | a prediction, three steps by hand, the design | 12 |

- It is an estimate: nobody has been timed on m4, and 2 minutes a problem is an assumption. **Not counted:** the opening, the 3D view, and practising until it sticks.
- 29 Dec, own tests: on phones of 360 to 390 px the second miss of steps 8 and 12, step 10's worked solution and the Do's reply after the valve-shut number were too long for one screen; the replies are shorter now. The opening's card said "before the air turns back", which is step 2's answer; it is gone. Two of the opening's moves came 0.6 s before their words; both are later now.
- Once there is a recording: put its own word times into test/open.mjs (HEARD), as m3 has them. Until then the test estimates them from the word's place in the sentence.
- 29 Dec, visitor.mjs at 390: one of two full runs missed one spoken sentence of step 4 within 15 s, at a load of about 100; the cause isn't proved. Look at it again in the gate, on a quieter machine: if it comes back, it is a fault.
