/* f1 · Episode 1 · Turn the formula round. Numbers: ESN 011 from JetRef; the 450 m/s tip limit is this lesson's own assumption. */
(function () {
const LP = window.LP;
/* ---------- numbers: ESN 011 from JetRef, the 450 m/s limit is this lesson's own made-up constraint ---------- */
const D = LP.ref('esn011.design.fanD');          // m
const R = D / 2;                                        // tip radius, m
const N1 = LP.ref('esn011.takeoff.N1');           // rpm
const VLIM = 450;                                       // m/s, lesson's assumed tip-speed limit
const NMAX = 60 * VLIM / (2 * Math.PI * R);
const VTIP = 2 * Math.PI * R * N1 / 60;
const RANS = 60 * VLIM / (2 * Math.PI * N1);
const LAP = 2 * Math.PI * R, LPS = VLIM / LAP;
const f = LP.f;
const lapS = f(LAP, 2), lpsS = f(LPS, 1), rS = f(R, 2), dS = f(D, 2), n1S = f(N1), nmaxS = f(NMAX), vtipS = f(VTIP), ransS = f(RANS, 2), circS = f(2 * Math.PI * R, 2);

/* ---------- equation states. token "key|text|class"; {f:[num,den]} is a fraction ---------- */
const fr = LP.fr;
const X = 'x|x|v', V = 'v|v|v', N = 'N|N|v', RR = 'r|r|v', PI2 = 'pi|2π';
const fanRHS = fr([PI2, RR, N], ['60|60']);

const CH = ['The limit', 'The balance', 'Undo it', 'The fan', 'Check it', 'Your turn'];
const B = [
  // 0 · the limit (cold open)
  { ch: 0, card: { kick: 'ESN 011 · take-off', title: 'The fan tips are outrunning sound', big: `${n1S} rpm`, body: `ESN 011's fan is ${dS} m across. At take-off it turns ${n1S} times a minute, and its blade tips move at ${vtipS} m/s: faster than sound, with the aircraft still on the runway.` },
    say: `ESN 011's fan is ${dS} metres across. At take-off it turns ${n1S} times a minute. Its blade tips are moving at ${vtipS} metres per second. That is faster than sound, and the aircraft has not even left the runway.` },
  { ch: 0, card: { kick: 'The engineer’s question', title: 'How fast may it spin?', body: 'Spin the tips much faster and shock waves, noise and the pull on each blade climb steeply. So engineers set a tip-speed limit. Then someone has to turn that limit into the fastest rpm the fan may run. Today, that someone is you.' },
    say: 'Spin the tips much faster and shock waves, noise and the pull on every blade climb steeply. So engineers set a limit on tip speed. Then someone has to turn that limit into the fastest the fan may spin. Today, that someone is you.' },
  { ch: 0, card: { kick: 'Guess first', title: `If the tips must stay under ${VLIM} m/s…`, body: 'Make a guess before we work it out. Being wrong first is fine: it is what makes the answer stick.' },
    say: `Suppose the tips must stay under ${VLIM} metres per second. Before any maths, guess. What is the fastest the fan may turn?`,
    ask: { q: `Tip limit ${VLIM} m/s on a ${dS} m fan. Fastest rpm? Guess.`, choices: ['About 2,000 rpm', 'About 3,000 rpm', 'About 6,000 rpm'], ans: 1,
      why: `The answer is ${nmaxS} rpm. By the end of this lesson you will be able to get that number yourself, and know exactly why. First we need one tool: turning a formula round.` } },
  { ch: 0, eq: [[V], [fanRHS]],
    say: 'Here is the formula for tip speed. It gives v, the tip speed, if you know N, the rpm. But we know the limit on v and want N. The formula is the wrong way round. So we learn to turn it round, starting with something much simpler.' },

  // 1 · the balance
  { ch: 1, eq: [[X, 'p|+|o', '3|3'], ['7|7']], scale: 0, pans: ['x + 3', '7'],
    say: 'An equation is a balance. On the left pan sits x plus 3. On the right pan sits 7. The equals sign promises that both pans weigh the same.',
    more: 'Think of x as a bag with an unknown number of marbles in it. Next to the bag sit 3 loose marbles. On the other pan sit 7 loose marbles. The pans are level, so the bag and its 3 friends weigh exactly as much as 7 marbles. Our job is to find out how many marbles are hiding in the bag.' },
  { ch: 1, eq: [[X, 'p|+|o', '3|3'], ['7|7']], scale: 0, pans: ['x + 3', '7'], hl: ['x'],
    say: 'You can probably see that x is 4. But how did you know? We need a method you can see, because soon the equations get too tangled to guess.' },
  { ch: 1, eq: [[X, 'p|+|o', '3|3', 'm|−|o', '3b|3'], ['7|7']], scale: 10, pans: ['x + 3 − 3', '7'], hl: ['m', '3b'],
    say: 'Watch what happens if I take 3 away from the left pan only. The left pan rises. The balance tips, and the equation is no longer true.',
    more: 'The left pan lost 3 marbles, so it is now lighter than the right pan. Lighter goes up. An equals sign that is not level is a broken promise. So taking 3 from one side alone is not allowed.' },
  { ch: 1, eq: [[X, 'p|+|o', '3|3', 'm|−|o', '3b|3'], ['7|7', 'm2|−|o', '3c|3']], scale: 0, pans: ['x + 3 − 3', '7 − 3'], hl: ['m2', '3c'],
    say: 'So I take 3 away from the right pan too. Level again. This is the one rule of algebra. Whatever you do to one side, you do to the other side.' },
  { ch: 1, eq: [[X, 'p|+|o', '3|3', 'm|−|o', '3b|3'], ['7|7', 'm2|−|o', '3c|3']], scale: 0, pans: ['x + 3 − 3', '7 − 3'], st: ['p', '3', 'm', '3b'],
    say: 'On the left, plus 3 and minus 3 cancel. They undo each other, and together they add up to nothing.' },
  { ch: 1, eq: [[X], ['4|4']], scale: 0, pans: ['x', '4'],
    say: 'What is left is x on its own, and 7 minus 3, which is 4. So x equals 4. That is all that solve for x means: get the unknown alone on one side.' },

  // 2 · undo it
  { ch: 2, eq: [['4a|4', X], ['20|20']],
    say: 'Now x is multiplied by 4. Four bags of x marbles balance 20 marbles. Writing 4 right next to x means 4 times x. How do we undo a multiply?',
    ask: { q: 'In 4x = 20, x is multiplied by 4. To undo that, we…', choices: ['Divide both sides by 4', 'Subtract 4 from both sides', 'Divide only the left side by 4'], ans: 0,
      why: 'Dividing undoes multiplying, and it has to happen to both sides, or the balance tips.' } },
  { ch: 2, eq: [[fr(['4a|4', X], ['d1|4'])], [fr(['20|20'], ['d2|4'])]], hl: ['d1', 'd2'],
    say: 'Divide both sides by 4. Both sides, always.' },
  { ch: 2, eq: [[fr(['4a|4', X], ['d1|4'])], [fr(['20|20'], ['d2|4'])]], st: ['4a', 'd1'],
    say: 'On the left, 4 divided by 4 is 1, so those two cancel.' },
  { ch: 2, eq: [[X], ['5|5']],
    say: 'And 20 divided by 4 is 5. So x equals 5. Check it: 4 times 5 is 20. It works.' },
  { ch: 2, eq: [['2|2', X, 'p|+|o', '1|1'], ['9|9']],
    say: 'Your turn to think. In 2 x plus 1 equals 9, which do you undo first?',
    ask: { q: 'To solve 2x + 1 = 9, which do you undo first?', choices: ['The + 1', 'The × 2'], ans: 0,
      why: 'Undo in reverse order. To build 2x + 1 from x, you first doubled it, then added 1. So the add comes off first. It is like getting undressed: shoes come off before socks, because they went on after.' } },
  { ch: 2, eq: [['2|2', X, 'p|+|o', '1|1', 'm|−|o', '1b|1'], ['9|9', 'm2|−|o', '1c|1']], hl: ['m', '1b', 'm2', '1c'],
    say: 'Subtract 1 from both sides.' },
  { ch: 2, eq: [['2|2', X, 'p|+|o', '1|1', 'm|−|o', '1b|1'], ['9|9', 'm2|−|o', '1c|1']], st: ['p', '1', 'm', '1b'],
    say: 'Plus 1 and minus 1 cancel on the left. On the right, 9 minus 1 is 8.' },
  { ch: 2, eq: [['2|2', X], ['8|8']],
    say: 'That leaves 2 x equals 8. Now x is only multiplied by 2.' },
  { ch: 2, eq: [[fr(['2|2', X], ['d1|2'])], [fr(['8|8'], ['d2|2'])]], hl: ['d1', 'd2'],
    say: 'Divide both sides by 2.' },
  { ch: 2, eq: [[X], ['4|4']],
    say: 'x equals 4. Check: 2 times 4 is 8, plus 1 is 9. Correct. Notice the method. Name what was done to x, then undo it in reverse order, on both sides.' },

  // 3 · the fan
  { ch: 3, eq: [[V], [fanRHS]],
    say: 'Now a real one. This is the speed of the tip of the fan on ESN 011. N is how fast the fan turns, in revolutions per minute. Dividing by 60 gives turns per second. In each turn the tip travels once round a circle of radius r, which is 2 pi r. So the tip speed v is 2 pi r times N, over 60.',
    more: `Let us build it slowly. The fan on ESN 011 is ${dS} metres across, so its tip is ${rS} metres from the centre. One turn carries the tip once round a circle. The length of that circle is 2 pi times the radius, about ${circS} metres. N counts turns per minute, but speeds are measured in metres per second, so we divide N by 60 to get turns per second. Distance per turn, times turns per second, gives metres per second. That is v.` },
  { ch: 3, eq: [[V], [fanRHS]], hl: ['N'],
    say: 'Engineers rarely ask how fast the tip is going. They ask how fast they may spin the fan before the tip goes too fast. So we need N alone. Same method. What was done to N? It was multiplied by 2 pi, multiplied by r, and divided by 60.' },
  { ch: 3, eq: [[V], [fanRHS]], hl: ['60'],
    say: 'Let us clear the fraction first. To undo the divide by 60, what do we do?',
    ask: { q: 'To undo the ÷ 60, what do we do?', choices: ['Multiply both sides by 60', 'Subtract 60 from both sides', 'Divide both sides by 60'], ans: 0,
      why: 'Multiplying undoes dividing. Subtracting 60 would undo a + 60, and nobody added 60. Dividing again would make it worse.' } },
  { ch: 3, eq: [['60L|60', 'tL|×|o', V], ['60R|60', 'tR|×|o', fanRHS]], hl: ['60L', '60R'],
    say: 'Multiply both sides by 60.' },
  { ch: 3, eq: [['60L|60', 'tL|×|o', V], ['60R|60', 'tR|×|o', fanRHS]], st: ['60R', 'tR', '60'],
    say: 'On the right, times 60 and divided by 60 cancel.' },
  { ch: 3, eq: [['60L|60', V], [PI2, RR, N]],
    say: 'Left: 60 v. Right: 2 pi r N. No fractions left.' },
  { ch: 3, eq: [[fr(['60L|60', V], ['piL|2π', 'rL|r|v'])], [fr([PI2, RR, N], ['piR|2π', 'rR|r|v'])]], hl: ['piL', 'rL', 'piR', 'rR'],
    say: 'N is still multiplied by 2 pi and by r. So divide both sides by 2 pi r.' },
  { ch: 3, eq: [[fr(['60L|60', V], ['piL|2π', 'rL|r|v'])], [fr([PI2, RR, N], ['piR|2π', 'rR|r|v'])]], st: ['pi', 'r', 'piR', 'rR'],
    say: '2 pi r over 2 pi r is 1. They cancel.' },
  { ch: 3, eq: [[fr(['60L|60', V], ['piL|2π', 'rL|r|v'])], [N]],
    say: 'N is alone.' },
  { ch: 3, eq: [[N], [fr(['60L|60', V], ['piL|2π', 'rL|r|v'])]],
    say: 'An equation reads the same in both directions, so flip it to put N on the left. N equals 60 v over 2 pi r. That is the formula turned round. Now you have seen every step.' },

  // 4 · check it
  { ch: 4, eq: [[N], [fr(['60L|60', 'x1|×|o', `v|${VLIM}|n`], ['piL|2π', 'x2|×|o', `rL|${rS}|n`])]],
    say: `Now numbers. Suppose the blade makers say the tip must never pass ${VLIM} metres per second. That limit is made up for this lesson. The tip radius of ESN 011 is ${rS} metres. Before I tell you, work it out. Open the calculator if you like.`,
    ask: { q: `With v = ${VLIM} m/s and r = ${rS} m, what is the fastest the fan may turn?`, num: NMAX, tol: 3, unit: 'rpm', placeholder: 'e.g. 2500',
      vals: [['v', VLIM, 'm/s'], ['r', R, 'm']],
      hints: ['Put the numbers straight into N = 60 v ÷ (2π r).', `Top: 60 × ${VLIM}. Bottom: 2 × π × ${rS}.`, `In the calculator: 60*${VLIM}/(2*pi*${R})`],
      traps: [[60 * VLIM / R, 'You left out the 2π. One turn is a whole circle, 2πr, not just r.'], [VLIM / (2 * Math.PI * R), 'That is turns per second. Multiply by 60 for turns per minute.'], [60 * VLIM / (Math.PI * R), 'You used π r. One turn is 2π r.'], [60 * VLIM * 2 * Math.PI * R, 'You multiplied by 2π r. It goes underneath: divide by it.'], [3600 * VLIM / (2 * Math.PI * R), 'You converted twice. The 60 on top already turns per-second into per-minute, so do not multiply by 60 again.']],
      why: `N = 60 × ${VLIM} ÷ (2π × ${rS}) = ${nmaxS} rpm.` } },
  { ch: 4, eq: [[N], [`ans|${nmaxS} rpm|n`]],
    say: `That gives ${nmaxS} revolutions per minute. Spin faster than that and the tip passes the limit.` },
  { ch: 4, eq: [['lap|one lap|u'], [PI2, RR]],
    say: 'Why does that work? Forget the formula for a moment and think about one lap. In one turn, the tip goes once round a circle. That distance is 2 pi r.' },
  { ch: 4, eq: [['lap|one lap|u'], [`lapv|${lapS} m|n`]],
    say: `With r = ${rS} metres, one lap is 2 pi times ${rS}, about ${lapS} metres.` },
  { ch: 4, eq: [['lps|laps each second|u'], [fr([`vv|${VLIM} m/s|n`], [`lapv|${lapS} m|n`])]],
    say: `The tip covers ${VLIM} metres every second. How many ${lapS} metre laps fit into ${VLIM} metres? Divide.` },
  { ch: 4, eq: [['lps|laps each second|u'], [fr(['u6|m|u', 'u7|/s|u'], ['u8|m|u'])]], st: ['u6', 'u8'],
    say: 'Look at the units while you divide. Metres per second, divided by metres. The metres cancel, and per second is left.' },
  { ch: 4, eq: [['lps|laps each second|u'], [`lpsv|${lpsS} /s|n`]],
    say: `So about ${lpsS} laps every second. But rpm counts laps per minute, not per second.`,
    ask: { q: `${lpsS} laps each second. To get laps each minute, we…`, choices: ['Multiply by 60', 'Divide by 60'], ans: 0,
      why: 'A minute is longer than a second, so more laps fit into it: multiply. Dividing would give fewer laps in a minute than in a second, which cannot be right.' } },
  { ch: 4, eq: [['lpm|laps each minute|u'], [`lpsv|${lpsS} /s|n`, 'xb|×|o', '60L|60 s/min|n']], hl: ['60L'],
    say: 'Multiply by 60 seconds per minute. Written with its units, the 60 is not just a number: it is 60 seconds in every minute. Per second times seconds per minute: the seconds cancel, and per minute is left.' },
  { ch: 4, eq: [['lpm|laps each minute|u'], [`ans|${nmaxS} /min|n`]],
    say: `${nmaxS} laps per minute. The same answer as the formula. That is all the formula does. 2 pi r is one lap, and the 60 turns per second into per minute. Use the 60 once, and only once.` },
  { ch: 4, eq: [[N], [fr(['60L|60', V], ['piL|2π', 'rL|r|v'])]], hl: ['60L', 'v', 'rL'],
    say: 'The plain steps and the formula agree. Now check the formula itself the same way, by its units. 60 is seconds per minute. v is metres per second. r is metres. 2 pi is just a number, with no unit.' },
  { ch: 4, eq: [[N], [fr(['60L|s/min|u', 'v|m/s|u'], ['rL|m|u'])]],
    say: 'Swap each symbol for its unit.' },
  { ch: 4, eq: [[N], [fr(['u1|s|u', 'u2|/min|u', 'u3|m|u', 'u4|/s|u'], ['u5|m|u'])]], st: ['u1', 'u4', 'u3', 'u5'],
    say: 'Seconds cancel seconds. Metres cancel metres.' },
  { ch: 4, eq: [[N], ['u2|per minute|u']],
    say: 'What is left is per minute. Turns per minute. That is exactly what N should be, so the formula passes.' },
  { ch: 4, eq: [[V], [fr([PI2, `r|${rS}|n`, `N|${n1S}|n`], ['60|60'])]],
    say: `Now go back the other way. ESN 011 takes off at ${n1S} rpm. Put that into the original formula.` },
  { ch: 4, eq: [[V], [`vt|${vtipS} m/s|n`]],
    say: `The tip moves at ${vtipS} metres per second. Under ${VLIM}, with room to spare. The algebra and the engine agree.` },

  // 5 · your turn
  { ch: 5, eq: [[V], [fanRHS]], hl: ['r'],
    say: 'Your turn. Solve the same formula for r.',
    ask: { q: 'Solve v = 2πrN ÷ 60 for r. Which is right?', choices: ['r = 60v ÷ (2πN)', 'r = 2πN ÷ (60v)', 'r = 60v × 2πN'], ans: 0,
      why: 'The same two moves as before: multiply both sides by 60, then divide both sides by 2πN. Only the letter you leave behind changes.' } },
  { ch: 5, eq: [[RR], [fr(['60L|60', V], ['pi|2π', N])]],
    say: `One with numbers. At the take-off speed of ${n1S} rpm, what tip radius would make the tip reach exactly ${VLIM} metres per second?`,
    ask: { q: `At ${n1S} rpm, what radius r makes the tip reach exactly ${VLIM} m/s? (2 decimals)`, num: RANS, tol: 0.011, unit: 'm', placeholder: 'e.g. 1.23',
      vals: [['v', VLIM, 'm/s'], ['N', N1, 'rpm']],
      hints: ['Use the formula you just chose: r = 60 v ÷ (2π N).', `Top: 60 × ${VLIM}. Bottom: 2 × π × ${n1S}.`, `In the calculator: 60*${VLIM}/(2*pi*${N1})`],
      traps: [[60 * VLIM / N1, 'You left out the 2π. One turn is a whole circle.'], [VLIM / (2 * Math.PI * N1), 'You forgot the 60: rpm is turns per minute, the speed is per second.'], [60 * VLIM / (Math.PI * N1), 'That is the diameter. Halve it, or use 2π.'], [3600 * VLIM / (2 * Math.PI * N1), 'You converted rpm to per-second twice. The 60 on top already does that conversion, so either keep N in rpm or divide it by 60 first, not both. A 99 m fan should look suspicious too.']],
      why: `r = 60 × ${VLIM} ÷ (2π × ${n1S}) = ${ransS} m. The real radius of ESN 011, ${rS} m, is smaller, so its tip is slower.` } },
  { ch: 5, eq: [[N], [fr(['60L|60', V], ['piL|2π', 'rL|r|v'])]],
    say: 'That is the whole method. Name what was done to the unknown. Undo it in reverse order. Do every step to both sides. Check the units. Put the answer back in. It works the same on every formula in this course, however long it is.' }
];

window.LESSON = {
  id: 'f1-1', title: 'Turn the formula round', tag: 'Foundations · f1 Algebra, trigonometry & units · Episode 1 of 3',
  chapters: CH, steps: B,
  recap: ['Keep an equation balanced: whatever you do to one side, do to the other.', 'Undo what was done to the unknown, in reverse order.', 'Turn the tip-speed formula round to get the fastest rpm for a tip limit.', 'Check a formula by its units, and use a conversion like 60 s/min once, only once.'],
  sources: ['ESN 011 numbers: JetRef (kit/reference), fan diameter and take-off N1', 'Tip-speed limit of 450 m/s: an assumption for this lesson'],
  next: { title: 'Episode 2: The aircraft that ran out of fuel', href: '../f1-2/index.html' }
};
})();
