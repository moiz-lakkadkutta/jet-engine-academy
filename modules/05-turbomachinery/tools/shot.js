// usage: node shot.js <html> <outdir> [hash1 hash2 ...]
// Renders at desktop 1280x800 and phone 390x844, light+dark, with real WebGL (swiftshader).
// cdn.jsdelivr.net/npm/three@X/... is served from /tmp/three/node_modules/three; fonts are skipped.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
(async()=>{const [file,out,...hashes]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const hs=hashes.length?hashes:[''];
for(const [vw,vh,tag] of [[1280,800,'desk'],[390,844,'phone']])for(const theme of ['dark','light'])for(const h of hs){
 const ctx=await b.newContext({viewport:{width:vw,height:vh},deviceScaleFactor:1,colorScheme:theme,isMobile:tag==='phone',hasTouch:tag==='phone'});
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.route('**/*',r=>{const u=r.request().url();const m=u.match(/cdn\.jsdelivr\.net\/npm\/three@[^/]+\/(.*)$/);
  if(m){const f='/tmp/three/node_modules/three/'+m[1];if(fs.existsSync(f))return r.fulfill({path:f,contentType:'application/javascript'});return r.fulfill({status:404,body:''})}
  if(u.startsWith('file:')||u.startsWith('data:')||u.startsWith('blob:'))return r.continue();return r.fulfill({status:404,body:''})});
 await p.addInitScript(t=>{document.addEventListener('DOMContentLoaded',()=>document.documentElement.setAttribute('data-theme',t))},theme);
 await p.goto('file://'+path.resolve(file)+(h?'#'+h:''));await p.waitForTimeout(3500);
 const n=`${tag}-${theme}${h?'-'+h:''}.png`;await p.screenshot({path:path.join(out,n)});
 console.log(n,errs.length?'ERRORS: '+errs.slice(0,3).join(' | '):'ok');await ctx.close();}
await b.close();})();
