const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
(async()=>{const file=process.argv[2];const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const routes=['','m1','m2','m3','m4','m5','m6','m7','m8','m9','m10','m11','m12','m13','lab','analogies'];
for(const [w,hh] of (process.argv[3]||'1280x800,820x900,390x844').split(',').map(s=>s.split('x').map(Number))){const ctx=await b.newContext({viewport:{width:w,height:hh},isMobile:w<500,hasTouch:w<500});const p=await ctx.newPage();const errs=[];
p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/404/.test(m.text()))errs.push(m.text())});
await p.route('**/*',r=>{const u=r.request().url();const m=u.match(/cdn\.jsdelivr\.net\/npm\/three@[^/]+\/(.*)$/);if(m){const f='/tmp/three/node_modules/three/'+m[1];return fs.existsSync(f)?r.fulfill({path:f,contentType:'application/javascript'}):r.fulfill({status:404,body:''})}
 if(/^(file|data|blob):/.test(u))return r.continue();return r.fulfill({status:404,body:''})});
await p.goto('file://'+path.resolve(file));await p.waitForTimeout(3000);
const res=[];for(const rt of routes){await p.evaluate(r=>{location.hash=r},rt);await p.waitForTimeout(1200);
 const o=await p.evaluate(async()=>{const r=await window.__turbo.selfTest();const L=r.results||r;const f=(Array.isArray(L)?L:[]).filter(x=>x.ok===false).map(x=>x.name);
  const ov=document.documentElement.scrollWidth>innerWidth+1;return {s:r.passed+'/'+r.failed+'/'+r.skipped,f,ov}}).catch(e=>({err:e.message}));
 res.push(`${rt||'home'}:${JSON.stringify(o)}`)}
console.log(w,errs.length?'ERRORS '+errs.slice(0,4).join(' | '):'no errors');console.log(res.join('\n'));await ctx.close()}
await b.close()})();
