const fs=require('fs');global.window=global;global.document={};
let src=['util','data1','data2','data3'].map(f=>fs.readFileSync('src/'+f+'.js','utf8')).join('\n');
eval(src+`;const ids=new Set();STOPS.forEach(s=>s.chips.forEach(c=>ids.add(c[0])));console.log([...ids].join(' '));STOPS.forEach(s=>console.log(s.id,s.comp,s.bench,s.chips.map(c=>c[0]).join(',')));`);
