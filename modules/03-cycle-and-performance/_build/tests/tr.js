const L=require('/tmp/cwork/src/cyc.js');const M=L.MAP;
for (const [sl,tau] of [[0.3,0.12],[0.3,0.2],[0.4,0.25],[0.5,0.3]]){const r=M.transient({kind:'accel',slew:sl,tau});const l=M.transient({kind:'accel',limiter:true,slew:sl,tau});console.log(sl,tau,r.surged&&r.surged.t,r.trace.length,r.surged&&r.surged.n,'lim',l.t98,l.surged, l.minSM);}
const s=M.steady(0.62);console.log('idle',s);
