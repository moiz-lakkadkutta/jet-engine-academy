const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const [w,h] of [[1280,800],[390,844]]){const p=await b.newPage({viewport:{width:w,height:h}});
await p.route('https://cdn.jsdelivr.net/npm/three@0.147.0/**',r=>r.fulfill({path:'/home/user/tools/node_modules/three/'+r.request().url().split('three@0.147.0/')[1]}));
await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
await p.goto('file:///home/user/jet-engine-academy/modules/11-testing-certification-mro/index.html'+(process.argv[2]||''));await p.waitForTimeout(3000);
const t=await p.evaluate(async()=>{const r=await __jetO.selfTest();return r.passed+'/'+r.total+' '+JSON.stringify(r.fails).slice(0,400)});console.log(w,t);
await p.evaluate(()=>{__jetO.introStep(1)});await p.waitForTimeout(500);
console.log(await p.evaluate(()=>[...document.querySelectorAll('#app button')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.height<43.5}).map(e=>e.className+'|'+e.textContent.slice(0,30)+'|'+e.getBoundingClientRect().height).slice(0,8)));
await p.screenshot({path:`intro1-${w}.png`});}
await b.close()})();
