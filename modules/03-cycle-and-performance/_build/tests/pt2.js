const {CYC}=require('/tmp/cwork/src/cyc.js');
for (let b=0.2;b<=3.01;b+=0.4){ const base={BPR:b,OPR:28,T4:1900,fprAuto:true,cool:0.2};
 const P=Object.assign({},CYC.preset('f135')); delete P.F135;
 const cr=CYC.designAuto(Object.assign({},P,base,{M:0.85,h:11000,nozzle:'separate'})), da=CYC.designAuto(Object.assign({},P,base,{M:1.6,h:11000,nozzle:'separate'}));
 console.log(b.toFixed(1), cr.tsfc.toFixed(2), cr.sp.toFixed(0), da.tsfc.toFixed(2), da.sp.toFixed(0)); }
