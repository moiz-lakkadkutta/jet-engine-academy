const fs=require('fs');
let src=fs.readFileSync('src/util.js','utf8')+fs.readFileSync('src/sim.js','utf8');
src=src.replace("h = -2.4 * Math.min(1, t / 120)","h = -WEAR * Math.min(1, t / 120)");
eval('var WEAR=2.4;'+src+`
for (const W of [2.4,1.2,.6]) { WEAR=W; let line='ramp '+W+': ';
for (const q of [1e-6,1e-5,1e-4,1e-3]) { const w=kalmanRun({scen:'wear',qh:q}); const tail=w.out.filter(p=>p.t>=60); const rms=Math.sqrt(tail.reduce((a,p)=>a+(p.hHat-p.h)**2,0)/tail.length); line+=q+':'+rms.toFixed(3)+' '; } console.log(line); }
`);
