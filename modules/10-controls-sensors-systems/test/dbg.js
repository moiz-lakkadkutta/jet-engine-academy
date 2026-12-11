const fs=require('fs');
const src=fs.readFileSync('src/util.js','utf8')+fs.readFileSync('src/sim.js','utf8');
eval(src+`
FAULTS8.forEach(([k,n])=>{fadecSim.run({faults:[k],T:30});});
fadecSim.run({faults:['ps3frz'],leverTo:.7,T:8});
fadecSim.run({faults:['ps3both'],leverTo:.5,leverBack:1,backAt:300,T:10});
fadecSim.run({faults:['ps3both'],leverTo:.5,leverBack:1,backAt:300,T:10,model:false});
fadecSim.run({faults:['egtdrift'],T:40,model:false});
const F=fadecSim; F.reset(); F.model=true; for(let i=0;i<25;i++)F.step(); F.inject('egtdrift',true);
let mx=0;
for(let i=0;i<2000;i++){F.step(); const d=Math.abs(F.thr-F.thr0)/F.thr0; if(d>mx+.001){mx=d; console.log('newmax',F.t.toFixed(2),d.toFixed(4),F.used.EGT.toFixed(1),(F.trim||0).toFixed(3),F.surge, F.status.EGT, F.inControl,F.pw);} }
`);
