const fs=require('fs');
eval(fs.readFileSync('src/util.js','utf8')+fs.readFileSync('src/sim.js','utf8')+`
for (const w of [0,600,800,1000,1200,1600,2000]) { let line='wash '+w+': '; for (const t of [0,2,4,6,8,10,15]) { const R=fleetRun({wash:w,thr:t}); line+=t+':'+(R.pass?'P':'-')+'('+R.removal+'/'+R.limit+') '; } console.log(line); }
const R=fleetRun({}); console.log(R.left|0,R.lo|0,R.hi|0,R.mNow.toFixed(1),R.slope.toExponential(2));
for (const q of [1e-6,1e-5,1e-4,1e-3,1e-2]) { const k=kalmanRun({scen:'bird',qh:q}); const w=kalmanRun({scen:'wear',qh:q}); const rms=Math.sqrt(w.out.reduce((a,p)=>a+(p.hHat-p.h)**2,0)/w.out.length); console.log(q,k.caught,k.jitter.toFixed(3),'wear rms',rms.toFixed(3), 'wjit', w.jitter.toFixed(3)); }
for (const sp of [true,false]) for (const wg of [false,true]) { const k=kalmanRun({scen:'bias',qh:1e-4,speedSensor:sp,wiggle:wg}); console.log('bias sp',sp,'wig',wg,k.hEnd.toFixed(2),k.bEnd.toFixed(1),'rank',k.rank); }
`);
