const {chromium}=require('playwright');const path=require('path');
const FILE='file:///home/user/jet-engine-academy/modules/11-testing-certification-mro/index.html';
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const [w,h] of [[1280,800],[390,844]]) for(const theme of ['dark','light']){
 const ctx=await b.newContext({viewport:{width:w,height:h},colorScheme:theme});const p=await ctx.newPage();const errs=[];
 p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});
 await p.route('https://cdn.jsdelivr.net/npm/three@0.147.0/**',r=>r.fulfill({path:'/home/user/tools/node_modules/three/'+r.request().url().split('three@0.147.0/')[1]}));
 await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
 await p.goto(FILE+'#nointro');await p.waitForTimeout(2500);
 const st=await p.evaluate(()=>__jetO.state().webgl);
 // walk every stop/beat and check for content pushed off-screen (class collision symptom)
 const bad=[];
 for(let i=1;i<=14;i++)for(let bt=0;bt<4;bt++){await p.evaluate(([i,bt])=>__jetO.go('o'+i,bt),[i,bt]);await p.waitForTimeout(350);
   const r=await p.evaluate(()=>{const o=[];for(const s of ['#cap','#rail','#top']){const e=document.querySelector(s);if(!e)continue;const b=e.getBoundingClientRect();const cs=getComputedStyle(e);if(cs.display!=='none'&&(b.right<0||b.left>innerWidth||b.bottom<0||b.top>innerHeight||b.width<1))o.push(s+JSON.stringify([b.left|0,b.top|0,b.width|0]))}return {o,sx:document.documentElement.scrollWidth>innerWidth+1}});
   if(r.o.length||r.sx)bad.push(`o${i}b${bt}:${r.o.join(',')}${r.sx?' hscroll':''}`);
   if(bt===3&&[3,6,9,12,14].includes(i)) await p.screenshot({path:`/home/user/work/final/${w}-${theme}-o${i}.png`});}
 const t=await p.evaluate(async()=>{const r=await __jetO.selfTest();return r});
 const sum=Array.isArray(t)?`${t.filter(x=>x.pass||x.ok).length}/${t.length}`:JSON.stringify(t).slice(0,300);
 console.log(w,theme,'webgl',st,'selfTest',sum,'offscreen',bad.slice(0,5),'errs',errs.slice(0,5));
 await ctx.close();}
await b.close()})();
