// usage: node shot.js <url-or-file> <out.png> <w> <h> <theme light|dark> [waitms] [evalJS]
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
(async()=>{
const [src,out,w,h,theme,wait='3500',ev]=process.argv.slice(2);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await b.newContext({viewport:{width:+w,height:+h},deviceScaleFactor:1,colorScheme:theme,isMobile:+w<500,hasTouch:+w<500});
await ctx.route(/cdn\.jsdelivr\.net\/npm\/(three@[\d.]+)\/(.*)/,async r=>{const m=r.request().url().match(/npm\/(three@[\d.]+)\/([^?#]*)/);const p=path.join('/tmp/cdn',m[1],m[2]);if(fs.existsSync(p))return r.fulfill({path:p,contentType:p.endsWith('.js')?'application/javascript':undefined});r.abort()});
const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await pg.addInitScript(t=>{try{localStorage.setItem('jet-theme',t)}catch(e){}},theme);
const url=/^https?:/.test(src)?src:'file://'+path.resolve(src);
await pg.goto(url+(url.includes('#')?'':'#theme='+theme),{waitUntil:'load'}).catch(e=>errs.push('goto '+e.message));
await pg.waitForTimeout(+wait);
if(ev){try{await pg.evaluate(ev)}catch(e){errs.push('eval '+e.message)}await pg.waitForTimeout(1500)}
await pg.screenshot({path:out});
const gl=await pg.evaluate(()=>{const c=document.querySelector('canvas');return c?c.width+'x'+c.height:'none'});
console.log(out,'canvas',gl,errs.length?'ERR '+errs.slice(0,3).join(' | ').slice(0,300):'');
await b.close();})();
