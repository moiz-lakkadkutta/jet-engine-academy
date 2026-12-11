const {chromium}=require('playwright');const fs=require('fs');
const T=process.env.THREE_DIR||'/tmp/tools/node_modules/three/';
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const [w,h,th] of [[390,844,'dark'],[1280,800,'light']]){
const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/cdn.jsdelivr.net/**',r=>{const f=T+r.request().url().split('three@0.147.0/')[1];fs.existsSync(f)?r.fulfill({path:f,contentType:'application/javascript'}):r.abort()});
await p.goto('file://'+require('path').resolve(__dirname,'../../index.html'));await p.waitForTimeout(6000);
await p.evaluate(t=>__jet.theme(t),th);
const routes=['home','f1','f2','f5','f3','f4','f6','f7','f9','f10','f8','f13','f11','f12','capstone','lab'];
for(const r of routes){for(let bt=0;bt<7;bt++){
 const ok=await p.evaluate(([r,bt])=>{try{__jet.go(r,bt)}catch(e){return 'goerr '+e.message}return null},[r,bt]);
 await p.waitForTimeout(900);
 const st=await p.evaluate(()=>__jet.state());
 if(st.route!==r||(bt>0&&st.beat!==bt)) { if(bt>0) break; }
 const m=await p.evaluate(()=>{const o=[];const de=document.documentElement;if(de.scrollWidth>innerWidth+1)o.push('hscroll '+de.scrollWidth);
  const a=document.querySelector('#app')||document.body;const ar=a.getBoundingClientRect();if(ar.left<-1||ar.top<-1)o.push('app shifted '+ar.left+','+ar.top);
  const lbs=[...document.querySelectorAll('.lb')].filter(e=>e.style.display!=='none'&&e.offsetParent).map(e=>e.getBoundingClientRect());
  for(let i=0;i<lbs.length;i++)for(let j=i+1;j<lbs.length;j++){const A=lbs[i],B=lbs[j];if(A.left<B.right&&B.left<A.right&&A.top<B.bottom&&B.top<A.bottom)o.push('label overlap')}
  const small=[...document.querySelectorAll('body *')].filter(e=>e.offsetParent&&e.childNodes.length&&[...e.childNodes].some(n=>n.nodeType==3&&n.textContent.trim())&&parseFloat(getComputedStyle(e).fontSize)<13.5).length;if(small)o.push('small text x'+small);
  return o});
 if(m.length){console.log(w,r,bt,m.join('; '));await p.screenshot({path:`/tmp/qa/${w}-${r}-${bt}.png`})}
}}
console.log(w,'errors',errs.slice(0,5));await p.close()}
await b.close()})();
