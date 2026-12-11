const fs=require('fs');
const src=fs.readFileSync('src/util.js','utf8')+fs.readFileSync('src/sim.js','utf8');
eval(src+`
FAULTS8.forEach(([k,n])=>{const r=fadecSim.run({faults:[k],T:30}); console.log(k,'dev%',(r.maxDev*100).toFixed(2),'ctl',r.inControl,'disp',r.dispatch, JSON.stringify(r.statuses));});
let r=fadecSim.run({faults:['ps3frz'],leverTo:.7,T:8}); console.log('ps3frz+lever',JSON.stringify(r.statuses));
r=fadecSim.run({faults:['ps3both'],leverTo:.5,leverBack:1,backAt:300,T:10}); console.log('ps3both model',r.statuses.PS3, r.surges);
r=fadecSim.run({faults:['ps3both'],leverTo:.5,leverBack:1,backAt:300,T:10,model:false}); console.log('ps3both nomodel',r.statuses.PS3, r.surges);
r=fadecSim.run({faults:['egtdrift'],T:40,model:false}); console.log('egt drift nomodel dev',(r.maxDev*100).toFixed(2),r.statuses.EGT);
r=fadecSim.run({faults:['egtdrift'],T:40}); console.log('egt drift model dev',(r.maxDev*100).toFixed(2),r.statuses.EGT);
r=fadecSim.run({faults:['swboth'],leverTo:.5,T:3}); console.log('sw both lever', r.lost);
r=fadecSim.run({faults:['apower','ps3frz'],T:10}); console.log('apower+?', r.dispatch);
`);
