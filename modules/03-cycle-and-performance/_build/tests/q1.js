const { chromium } = require('playwright'); const fs=require('fs'),path=require('path');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
for (const [w,h] of [[1280,800],[820,900],[390,844]]) { const ctx=await b.newContext({viewport:{width:w,height:h}}); await ctx.addInitScript(()=>localStorage.setItem('jet-mod-c',JSON.stringify({v:1,intro:1,level:'all',hudTip:1})));
const page=await ctx.newPage();
await page.route('https://cdn.jsdelivr.net/**', r => { const u = new URL(r.request().url()); const f = path.join('/tmp/cwork/node_modules/three', u.pathname.replace('/npm/three@0.147.0/', '')); return fs.existsSync(f)?r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(f)}):r.abort(); });
await page.route('https://fonts.googleapis.com/**', r => r.fulfill({ status: 200, contentType: 'text/css', body: '' })); await page.route('https://fonts.gstatic.com/**', r => r.abort());
await page.goto('file:///home/user/jet-engine-academy/modules/03-cycle-and-performance/index.html#c3-engine'); await page.waitForTimeout(3000);
const r=await page.evaluate(()=>{const o={}; ['labBtn','heatBtn','forceBtn','motionBtn','viewBtn'].forEach(id=>{const e=document.getElementById(id),c=getComputedStyle(e),r=e.getBoundingClientRect(); o[id]=[c.display,Math.round(r.width)+'x'+Math.round(r.height),c.minHeight,c.padding,c.borderTopWidth,c.backgroundColor,c.textAlign,c.font.slice(0,40),c.justifyContent,c.gap];});
 const g=window.__cyc.GL.r.getContext(); o.ext=['OES_texture_float_linear','OES_texture_half_float_linear','EXT_color_buffer_float','EXT_color_buffer_half_float'].map(x=>x+':'+!!g.getExtension(x)); o.ver=g.getParameter(g.VERSION); const d=g.getExtension('WEBGL_debug_renderer_info'); o.rend=d&&g.getParameter(d.UNMASKED_RENDERER_WEBGL); o.tier=window.__cyc.GL.tier; o.dpr=devicePixelRatio; const cv=document.getElementById('gl'); o.cv=[cv.width,cv.height,cv.clientWidth,cv.clientHeight];
 // act collision
 const chip=[...document.querySelectorAll('#chips .chip3')].find(b=>!b.classList.contains('hide')); const before=chip.getBoundingClientRect().top; chip.classList.add('act'); o.actMargin=getComputedStyle(chip).margin; o.actShift=chip.getBoundingClientRect().top-before; chip.classList.remove('act');
 return o;});
console.log(w,JSON.stringify(r,null,0)); await ctx.close(); }
await b.close();})();
