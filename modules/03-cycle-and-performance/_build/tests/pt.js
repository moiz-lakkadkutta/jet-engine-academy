const fs=require('fs'); const src=fs.readFileSync('/tmp/cwork/src/cyc.js','utf8');
const {CYC,MAP,GPA}=require('/tmp/cwork/src/cyc.js');
for (let b=0.2;b<=3.01;b+=0.4){ const base={BPR:b,OPR:28,T4:1900,fprAuto:true,cool:0.2};
 const P=Object.assign({},CYC.preset('f135')); delete P.F135;
 const cr=CYC.designAuto(Object.assign({},P,base,{M:0.85,h:11000,nozzle:'separate'})), da=CYC.designAuto(Object.assign({},P,base,{M:1.6,h:11000,nozzle:'separate'}));
 console.log(b.toFixed(1), cr.bad, cr.tsfc&&cr.tsfc.toFixed(2), cr.FPR&&cr.FPR.toFixed(2), da.bad, da.tsfc&&da.tsfc.toFixed(2), da.FPR&&da.FPR.toFixed(2)); }
for (const sl of [0.05,0.4,1.5]) for (const tau of [0.02,0.25,0.8]) { const r=MAP.transient({kind:'accel',slew:sl,tau,T:2.5}); console.log('slew',sl,'tau',tau,'surge',r.surged&&r.surged.t.toFixed(3)); }
