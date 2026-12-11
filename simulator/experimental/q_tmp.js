const M=require('./src/models.js');const C=require('./src/catalog.js');
for (const id of ['baseline','gtf','openRotor','hybrid','bli','hydrogen','icr','detonation']){const p=C.defaults(id);const f=Object.assign({},C.byId[id].flight);const d=M.engines[id](p,f);
 const part={W:d.geo.Wtot,D:d.geo.fanD,k:d.geo.k,thr:1};let line=id+' des '+(d.Finst/1000).toFixed(1)+' | ';
 for(const t of [1,0.8,0.6,0.4,0.2,0]){part.thr=t;const r=M.engines[id](p,Object.assign({},f,{part}));line+=t+':'+(r.ok?(r.Finst/1000).toFixed(1)+'kN/'+r.TSFCinst.toFixed(1):'X')+' ';}console.log(line);}
