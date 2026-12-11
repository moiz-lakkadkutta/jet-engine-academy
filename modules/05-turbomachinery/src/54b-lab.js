/* ================= #lab ================= */
const LAB_OPEN=new Set();
function solDis(id,title,html){const d=h('details',{class:'dis sol'});d.open=LAB_OPEN.has(id);d.addEventListener('toggle',()=>{d.open?LAB_OPEN.add(id):LAB_OPEN.delete(id)});d.append(h('summary',{},title||'Show solution'),h('div',{class:'db prose',html}));return d}
function codeBlock(txt,label){const w=h('div',{class:'code'}),pre=h('pre',{tabindex:0,'aria-label':label});pre.textContent=txt;w.append(pre,h('button',{class:'cp',type:'button',onclick:()=>copyText(txt,w)},'Copy'));return w}
function labCard(sin,o){const s=h('section',{class:'labc',id:o.id});s.append(h('div',{class:'eyeb',html:`${lvChip(o.lvl)}<span>${esc(o.time)}</span>`}),h('h2',{class:'labh'},o.title));
  if(o.need)s.append(h('p',{class:'need',html:'<b>You will need:</b> '+inl(o.need)}));if(o.md)s.append(h('div',{class:'prose',html:md(o.md)}));sin.append(s);return s}
function renderLab(sin){sin.append(h('div',{html:'<div class="eyeb">Hands-on</div><h1 class="ctitle">The lab</h1><p class="mean">Reading about compressors is like reading about swimming. Here are four things to build. Each takes 15 to 60 minutes. Solutions are hidden until you ask.</p>'}));
  const cg=h('div',{class:'cardgrid'});[['lab1','Meanline calculator','Size a whole compressor in the page.'],['lab2','Map exercises','Plot a working line. Match a turbo to an engine.'],['lab3','Write your own code','Thirty lines of Python, five gaps.'],['lab4','Run real CFD','NASA Rotor 37, with honest expectations.'],['lab5','Kitchen-table experiments','A teacup, a desk fan, some thread.'],['lab6','Design brief','A compressor for a small turbojet.']]
    .forEach(([id,t,p])=>cg.append(h('button',{class:'card',type:'button',onclick:()=>{const e=$('#'+id);if(e)e.scrollIntoView({behavior:RM()?'auto':'smooth',block:'start'})},html:`<h3>${esc(t)}</h3><p>${esc(p)}</p>`})));sin.append(cg);
  // 7.1
  let s=labCard(sin,{id:'lab1',lvl:3,time:'about 20 min',title:'1. The meanline calculator',need:'nothing but this page.',md:'Pick a preset, then change one number at a time. Every cell is checked against the classic limits: de Haller (rotor slowing), diffusion factor, tip Mach number, blade height, hub/tip ratio and hub reaction.'});
  s.append(h('div',{class:'wmount','data-w':'MLLAB'}),h('div',{class:'prose',html:md('**Task 4.** Turn the guide-vane switch off and on for the textbook case. What does the first rotor gain and lose?')}),solDis('l1','Show solution',md('With guide vanes giving R = 0.5, stage-1 β~1~ falls from 60.6° to 49.8° and the tip Mach number from 1.16 to 0.99, at the cost of an extra blade row and its weight.')));
  // 7.2
  s=labCard(sin,{id:'lab2',lvl:3,time:'15 + 30 min',title:'2. Map exercises',need:'a notebook for the numbers.',md:'**Exercise A (15 min).** Plot a working line and find the surge margin.'});
  s.append(h('div',{class:'wmount','data-w':'MAPX'}),solDis('l2a','Show solution',md(`| Speed | m | PR | Surge margin |
|---|---|---|---|
| 60% | 0.379 | 3.17 | 7.9% |
| 70% | 0.504 | 4.44 | 7.9% |
| 80% | 0.651 | 6.02 | 11.1% |
| 90% | 0.818 | 7.88 | 16.1% |
| 100% | 1.000 | 10.00 | 22.0% |

**Why is the margin thinnest at low speed?** The front stages are pushed towards stall at low speed (m3), which lowers the surge line there; bleed or variable vanes restore it.`)));
  s.append(h('div',{class:'prose',html:md('**Exercise B (30 min).** A car turbocharger is a centrifugal compressor with a published map. Match it to a 2.0 litre engine and find where it would surge. The target is a pressure ratio of 2.0 from 2,500 rpm upwards.')}),h('div',{class:'wmount','data-w':'TMX'}),
    solDis('l2b','Show solution',md(`| Engine rpm | Air flow (kg/s) | Surge-line PR at that flow | Margin at PR 2.0 |
|---|---|---|---|
| 2,000 | 0.0662 | 1.81 | beyond surge |
| 2,500 | 0.0827 | 2.05 | 2.6% (too thin) |
| 3,000 | 0.0993 | 2.31 | 15% |
| 4,000 | 0.1324 | 2.83 | 42% |
| 5,000 | 0.1655 | 3.39 | surge no concern |
| 6,000 | 0.1986 | 3.96 | surge no concern |

At 2,000 rpm the most boost available is about 1.8. Full boost with 10% margin from about **2,800 rpm**. Above that the limits become choke and turbo overspeed (turbo speed rises from about 117,000 to about 132,000 rpm along this line). This is why engines limit boost at low rpm, and why a smaller turbo (or a variable-geometry one) is used for low-speed torque.`)));
  // 7.3
  s=labCard(sin,{id:'lab3',lvl:3,time:'about 45 min',title:'3. Write your own meanline code',need:'Python 3 (no extra packages).',md:'Thirty lines of Python are enough to size a compressor. Fill in the five gaps, run it for three stages, then for the 7-stage textbook case, and compare with the calculator above.'});
  s.append(codeBlock(PY_START,'Starter code'),solDis('l3','Show worked solution',''));const sd=s.lastChild.querySelector('.db');sd.append(codeBlock(PY_SOL,'Worked solution'),h('p',{class:'note'},'Expected output: the textbook table in the calculator, then "Overall pressure ratio = 4.15, total temperature rise = 164.5 K".'));
  s.append(h('div',{class:'prose',html:md(`**Extensions** (no solutions, with hints):

- Add the work-done factor λ: it multiplies the temperature rise.
- Add Lieblein's loss (m7) and compute an efficiency instead of assuming one.
- Make the hub radius constant instead of the mean radius: the mean radius then grows along the machine.
- Add an off-design mode with fixed blade angles and reproduce m3's matching chart.
- Do the same for a turbine with Soderberg's correlation (m6).`)}));
  // 7.4
  s=labCard(sin,{id:'lab4',lvl:5,time:'a weekend',title:'4. Run a real CFD case: NASA Rotor 37',need:'a CFD code (see the tooling table), a mesher, a computer with 16 GB or more.',md:`Rotor 37 is the most-simulated compressor rotor in the world. Run it, plot a speed line, and compare with the published numbers. Expect to spend a weekend, and expect not to match. Working out why is the exercise.

1. **Get the geometry and data.** Blade coordinates and design data are in Reid & Moore (1978), NASA TP-1337; measurements and the blind-test comparison in AGARD-AR-355 (1998). Rotor 37 also ships as an example or test case with several codes; check each code's own licence.
2. **Pick a solver** (table below). Start with a steady, single-passage, rotating-frame RANS run with a tip gap of 0.356 mm.
3. **Boundary conditions.** Inlet total pressure 101,325 Pa, total temperature 288.15 K, axial flow; outlet static pressure with radial equilibrium; 17,188.7 rpm; periodic sides; adiabatic no-slip walls; the casing stationary in the absolute frame.
4. **Raise the back pressure in steps** from choke until the solution will no longer converge. Record mass flow, total pressure ratio and efficiency at each step.
5. **Plot** against the reference markers in the chart below.
6. **Do a three-grid study** at one point and report a GCI (m10, widget "Is my grid fine enough?").`});
  s.append(h('div',{class:'wmount','data-w':'R37'}),h('div',{class:'prose',html:md(`!h What to expect

- Most RANS set-ups predict the choke flow within about 1% and the pressure ratio within a few percent.
- Efficiency is typically 1 to 2 points low or high depending on the turbulence model and tip-gap grid.
- The spanwise profiles near the hub are wrong unless hub leakage is modelled.
- The predicted stall point is unreliable.

!h Open-source tooling, with honest notes

| Tool | What it is for | Honest note |
|---|---|---|
| MULTALL (Denton; with MEANGEN and STAGEN) | A complete open design chain: meanline, blade geometry, 3D multi-stage RANS with mixing planes | The best first step. Fortran, text-file inputs, built for speed and teaching. Mixing-length or Spalart-Allmaras turbulence. See Denton (2017), ASME J. Turbomachinery 139. |
| T-Blade3 (University of Cincinnati) | Open-source parametric 3D blade geometry | Geometry only; pair it with a mesher and a solver. |
| SU2 | Compressible RANS with rotating frames, mixing plane, non-reflecting boundaries and adjoint optimisation | Turbomachinery support is real but less documented than external aerodynamics. Check the current tutorials for your version. |
| OpenFOAM | General CFD: rotating frames (MRF), sliding interfaces (AMI) | Standard solvers are pressure-based and struggle with transonic rotors such as Rotor 37. Blade meshing with the bundled tools is poor. Good for low-speed fans and pumps. |
| pyCycle on OpenMDAO (NASA) | Engine cycle and component matching | Not a blade design tool. Use it to see where a map and working line come from (m4). |
| Meshing | Structured multi-block grids around blades | The weak link of the open chain: MULTALL's built-in grids, scripted Gmsh, or free student licences of commercial meshers. |
| Data | NASA Rotor 37 and Stage 37 (TP-1337, TP-1659, AGARD-AR-355), Rotor 67 (TP-2879) | Read the reports, not only the numbers: the measurement uncertainties are part of the lesson. |`)}));
  // 7.5
  labCard(sin,{id:'lab5',lvl:1,time:'10 min each',title:'5. Kitchen-table experiments',need:'a cup, a spoon, a ruler, a desk fan, thread, tape, a phone.',md:`1. **Teacup compressor.** Stir a cup of water hard and steady, then lift the spoon out. Measure how much higher the water stands at the wall than at the centre. For solid-body rotation, height difference = (rim speed)²/(2g). A 15 mm rise means a rim speed of about 0.54 m/s. That height is the centrifugal pressure rise of m5, in miniature. **Stay safe:** use cold water.
2. **Hear the blades.** Run a desk or PC fan and record it with a free spectrum-analyser app on a phone. Find the strongest peak: the blade-passing frequency. Divide by the number of blades to get revolutions per second (a 7-blade PC fan humming at 210 Hz turns at 30 rev/s, 1,800 rpm). Now part-cover the inlet with a sheet of card and watch the spectrum change as the fan is throttled towards stall. **Stay safe:** keep the guard on and fingers, hair and the card's edge clear of the blades.
3. **See the swirl.** Tape 5 cm threads to the outlet guard of a desk fan. They do not point straight out; they lean in the direction of rotation. Measure the angle near the hub and near the tip with a protractor. That angle is α~2~, and with the fan's rpm and diameter you can draw its velocity triangle (m1). **Stay safe:** guard on; tape the threads to the outside of the guard.`});
  // 7.6
  s=labCard(sin,{id:'lab6',lvl:4,time:'60 min',title:'6. Design brief: a compressor for a small turbojet',need:'the calculator above, paper.',md:'Design the compressor for a small jet engine: 5 kg/s of air at sea level, pressure ratio 6. Constraints: first-stage tip speed at most 400 m/s; first-stage hub/tip ratio at least 0.5; no blade shorter than 15 mm; de Haller at least 0.72 on every rotor; tip relative Mach at most 1.3. Use the calculator. Write down your stage count, rpm and mean radius, and which constraint bit first.'});
  s.append(solDis('l6','Show the model answer',md(`8 stages at 32,500 rpm on a mean radius of 84.8 mm, ψ = 0.34, V~x~ = 150 m/s (preset "Small turbojet"). Pressure ratio 6.17, tip speed 385 m/s, hub/tip 0.50, last blade 18.1 mm, rotor de Haller 0.745 to 0.726, first-stage tip Mach 1.24, shaft power 1.13 MW.

The one remaining red flag is the last stator (DF 0.72): leave about 15° of swirl for the combustor's pre-diffuser to accept, or add a second row.

**Discussion.** Seven stages need ψ of about 0.39 (de Haller below 0.72); more rpm breaks the tip-speed limit; a smaller radius breaks the hub/tip limit. Eight stages is the answer the constraints force.`)));
  sin.append(h('div',{class:'pnav'},h('button',{class:'btn-o',type:'button',onclick:()=>go('home')},'‹ All ideas'),h('button',{class:'btn-o',type:'button',onclick:()=>go('analogies')},'Analogies ›')));
  sin.querySelectorAll('table.tb').forEach(t=>{if(/Honest note/.test(t.textContent))t.classList.add('stack')});}
