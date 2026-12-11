const fs=require('fs');
const src=fs.readFileSync('src/util.js','utf8')+fs.readFileSync('src/sim.js','utf8');
eval(src+`
const E=makeEngine();
console.log('worn 1.38', JSON.stringify(E.run({acc:1.38,det:.92,T:30})));
const L=makeLoop();
const show=(n,o)=>{const a=L.stepResp(o);console.log(n,'over',a.overshoot.toFixed(1),'settle',a.settle,'left',a.leftover.toFixed(3),a.verdict,'pp',a.ppL.toFixed(3),a.ppP.toFixed(3));};
show('idle P5',{p:{Kp:5,Ki:0,tau:2.5}});
show('idle 5/2',{p:{Kp:5,Ki:2,tau:2.5}});
show('TO 5/2',{p:{Kp:5,Ki:2,tau:.35},T:12});
show('TO P5',{p:{Kp:5,Ki:0,tau:.35},T:12});
show('TO 5/14',{p:{Kp:5,Ki:14,tau:.35}});
show('TO 1/2.9',{p:{Kp:1,Ki:2.9,tau:.35}});
show('idle 4/6 big aw off',{p:{Kp:4,Ki:6,tau:2.5,aw:false},r:40,T:20});
show('idle 4/6 big aw on',{p:{Kp:4,Ki:6,tau:2.5,aw:true},r:40,T:20});
[.02,.1,.2].forEach(Ts=>show('TO 3/8.6 Ts'+Ts,{p:{Kp:3,Ki:8.6,tau:.35,Ts},T:12}));
console.log('Ku idle',L.ultimate(2.5).toFixed(2),'cruise',L.ultimate(.8).toFixed(2),'TO',L.ultimate(.35).toFixed(2));
`);
