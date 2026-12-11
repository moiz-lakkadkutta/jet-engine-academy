const { chromium } = require('playwright');const path=require('path'),fs=require('fs');
const PAGE='file://'+require('path').resolve(__dirname,'../../index.html');const TH=require('path').resolve(__dirname,'node_modules/three');
(async()=>{const [w,h]=(process.argv[2]||'1280x800').split('x').map(Number);
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await b.newContext({viewport:{width:w,height:h}});
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.147\.0\/(.*)$/,r=>{const m=r.request().url().match(/three@0\.147\.0\/(.*)$/);r.fulfill({path:path.join(TH,m[1]),contentType:'application/javascript'})});
const p=await ctx.newPage();const logs=[];p.on('console',m=>{if(m.type()!=='log')logs.push(m.type()+': '+m.text())});p.on('pageerror',e=>logs.push('PE '+e.message+' '+(e.stack||'').split('\n').slice(0,4).join('|')));
await p.goto(PAGE+(process.argv[4]||''));await p.waitForTimeout(3000);
const shot=async n=>{await p.waitForTimeout(1500);await p.screenshot({path:''+require('path').resolve(__dirname,'out')+'/'+n+'.png'})};
await shot('0');
const steps=JSON.parse(process.argv[3]||'[]');let i=1;
for(const s of steps){try{if(s.startsWith('key:')){await p.keyboard.press(s.slice(4));await shot(String(i++));continue;}if(s.startsWith('js:')){await p.evaluate(s.slice(3));await shot(String(i++));continue;}await p.locator(s).first().click({timeout:4000,force:true});}catch(e){logs.push('click fail '+s+' '+e.message.split('\n')[0])}await shot(String(i++));}
console.log(logs.join('\n'));await b.close();})();
