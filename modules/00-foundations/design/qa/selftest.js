const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const T=process.env.THREE_DIR||'/tmp/tools/node_modules/three/';
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const [w,h,gl] of [[1280,800,1],[820,900,1],[390,844,1],[1280,800,0],[390,844,0]]){
const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.route('**/cdn.jsdelivr.net/**',r=>{if(!gl)return r.abort();const u=r.request().url();const f=T+u.split('three@0.147.0/')[1];fs.existsSync(f)?r.fulfill({path:f,contentType:'application/javascript'}):r.abort()});
await p.goto('file://'+require('path').resolve(__dirname,'../../index.html'));await p.waitForTimeout(6000);
const r=await p.evaluate(async()=>{const t=await window.__jet.selfTest();return t});
console.log(w,h,gl?'gl':'nogl',JSON.stringify(r).slice(0,400),errs.filter(e=>!/ERR_FAILED|Failed to load/.test(e)).slice(0,3));await p.close()}
await b.close()})();
