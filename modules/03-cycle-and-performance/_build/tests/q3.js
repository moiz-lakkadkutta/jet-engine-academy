const { chromium } = require('playwright'); const fs=require('fs'),path=require('path');
const W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
for (const [w,h] of [[1280,800],[820,900],[390,844]]) { const ctx=await b.newContext({viewport:{width:w,height:h}}); await ctx.addInitScript(()=>{localStorage.setItem('jet-mod-c',JSON.stringify({v:1,intro:1,level:'all',hudTip:1}));});
 const page=await ctx.newPage();
 await page.route('https://cdn.jsdelivr.net/**', r => { const u = new URL(r.request().url()); const f = path.join('/tmp/cwork/node_modules/three', u.pathname.replace('/npm/three@0.147.0/', '')); return fs.existsSync(f)?r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(f)}):r.abort(); });
 await page.route('https://fonts.googleapis.com/**', r => r.fulfill({ status: 200, contentType: 'text/css', body: '' })); await page.route('https://fonts.gstatic.com/**', r => r.abort());
 await page.goto('file:///home/user/jet-engine-academy/modules/03-cycle-and-performance/index.html#c3-engine'); await W(3000);
 await page.evaluate(()=>{ window.__log=[]; const a=document.getElementById('app'); const t0=performance.now(); const f=()=>{ if(a.scrollLeft||a.scrollTop) window.__log.push([Math.round(performance.now()-t0),a.scrollLeft,a.scrollTop,location.hash]); requestAnimationFrame(f); }; f(); });
 // lesson -> lab (via button) -> back to lesson, x3, plus lab opened while a section scroll is pending
 for (let k=0;k<3;k++){ await page.click('#labBtn'); await W(1200); await page.click('#labBack'); await W(250); if(k==0) await page.screenshot({path:'/tmp/cwork/critique2-shots/BUG-back-to-lesson-250ms-'+w+'.png'}); await W(1200); }
 await page.evaluate(()=>{location.hash='c7-maths'; setTimeout(()=>{location.hash='lab-map'},20);}); await W(1500);
 const s1=await page.evaluate(()=>{const a=document.getElementById('app');return [a.scrollLeft,a.scrollTop,location.hash]});
 if(s1[0]||s1[1]) await page.screenshot({path:'/tmp/cwork/critique2-shots/BUG-stuck-scroll-lab-'+w+'.png'});
 await page.evaluate(()=>{location.hash='c5-check'; setTimeout(()=>{location.hash='lab'},45);}); await W(1500);
 const s2=await page.evaluate(()=>{const a=document.getElementById('app');return [a.scrollLeft,a.scrollTop,location.hash]});
 if(s2[0]||s2[1]) await page.screenshot({path:'/tmp/cwork/critique2-shots/BUG-stuck-scroll-lab2-'+w+'.png'});
 const log=await page.evaluate(()=>{const L=window.__log; const out=[]; let last=''; L.forEach(x=>{const k=x[3]+':'+x[1]+','+x[2]; if(k!==last){out.push(x); last=k;}}); return {n:L.length,first:out.slice(0,14),maxX:Math.max(0,...L.map(x=>x[1])),maxY:Math.max(0,...L.map(x=>x[2]))};});
 console.log(w,'after c7-maths->lab-map',JSON.stringify(s1),'after c5-check->lab',JSON.stringify(s2),JSON.stringify(log)); await ctx.close(); }
await b.close();})();
