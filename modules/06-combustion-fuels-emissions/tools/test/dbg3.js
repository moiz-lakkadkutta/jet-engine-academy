const { chromium } = require('playwright');const path=require('path');
const PAGE='file://'+require('path').resolve(__dirname,'../../index.html');const TH=require('path').resolve(__dirname,'node_modules/three');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await b.newContext({viewport:{width:1280,height:800}});
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.147\.0\/(.*)$/,r=>{const m=r.request().url().match(/three@0\.147\.0\/(.*)$/);r.fulfill({path:path.join(TH,m[1]),contentType:'application/javascript'})});
const p=await ctx.newPage();p.on('pageerror',e=>console.log('PE',e.message));p.on('console',m=>{if(m.type()==='error')console.log('CE',m.text())});
await p.goto(PAGE+(process.argv[2]||'#lab'));await p.waitForTimeout(4000);
console.log(JSON.stringify(await p.evaluate(()=>{const e=document.elementFromPoint(640,400);const ch=[];let x=e;while(x){ch.push(x.tagName+'#'+x.id+'.'+(x.className&&x.className.baseVal===undefined?x.className:''));x=x.parentElement}
const vis=[...document.body.children].map(c=>{const r=c.getBoundingClientRect();const cs=getComputedStyle(c);return c.tagName+'#'+c.id+' '+cs.display+' '+cs.visibility+' op'+cs.opacity+' '+Math.round(r.x)+','+Math.round(r.y)+' '+Math.round(r.width)+'x'+Math.round(r.height)});
const a=document.getElementById("app"),cs=getComputedStyle(a);const vv=window.visualViewport;return {sx:scrollX,sy:scrollY,se:document.scrollingElement.scrollLeft+","+document.scrollingElement.scrollTop,vv:vv.offsetLeft+","+vv.offsetTop+" "+vv.pageLeft+","+vv.pageTop,appcls:a.className,app:[cs.position,cs.top,cs.left,cs.transform,cs.translate,cs.marginTop,a.style.cssText].join(" | "),ch,vis:vis.slice(0,1),errs:window.__mod&&window.__mod.errors(),rep:window.__mod&&window.__mod.report()}}),null,1));
await b.close();})();
