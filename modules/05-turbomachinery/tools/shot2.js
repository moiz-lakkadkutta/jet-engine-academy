// usage: node shot2.js <html> <outdir> <WxH,...> <themes> <spec...>  spec = name:hash:mode:view  (mode/view optional)
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
(async()=>{const [file,out,vps,themes,...specs]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
for(const vp of vps.split(',')){const [vw,vh]=vp.split('x').map(Number);for(const theme of themes.split(',')){
 const ctx=await b.newContext({viewport:{width:vw,height:vh},deviceScaleFactor:1,colorScheme:theme,isMobile:vw<500,hasTouch:vw<500});
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route('**/*',r=>{const u=r.request().url();const m=u.match(/cdn\.jsdelivr\.net\/npm\/three@[^/]+\/(.*)$/);
  if(m){const f='/tmp/three/node_modules/three/'+m[1];if(fs.existsSync(f))return r.fulfill({path:f,contentType:'application/javascript'});return r.fulfill({status:404,body:''})}
  if(/^(file|data|blob):/.test(u))return r.continue();return r.fulfill({status:404,body:''})});
 await p.addInitScript(t=>{try{localStorage.setItem('turbo.theme',JSON.stringify(t))}catch(e){};document.addEventListener('DOMContentLoaded',()=>document.documentElement.setAttribute('data-theme',t))},theme);
 await p.goto('file://'+path.resolve(file));await p.waitForTimeout(2500);
 for(const sp of specs){const [name,hash,mode,view]=sp.split(':');
  await p.evaluate(h=>{if(location.hash.slice(1)!==h)location.hash=h},hash||'');await p.waitForTimeout(700);
  if(mode)await p.evaluate(m=>window.__turbo.setHero({mode:m}),mode);
  await p.evaluate(v=>window.__turbo.setHero({view:v}),view||'3d');
  await p.waitForTimeout(2200);
  const info=await p.evaluate(()=>{const t=window.__turbo;const r=t.selfTest();return r.passed+'/'+r.failed+' '+r.results.filter(x=>!x.ok).map(x=>x.name+'='+x.got).join(';')});
  const n=`${vw}x${vh}-${theme}-${name}.png`;await p.screenshot({path:path.join(out,n)});console.log(n,info,errs.length?'ERR '+errs.slice(0,2).join('|'):'')}
 await ctx.close()}}
await b.close()})();
