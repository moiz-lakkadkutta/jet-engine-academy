const { mk, launch, URLB } = require('./pw');
const OUT='/home/user/work/k10/final/';
(async () => {
  const b = await launch(); const summary=[];
  for (const [tag,o] of [['wd',{}],['wl',{scheme:'light'}],['pd',{w:390,h:844,touch:true,mobile:true}],['pl',{w:390,h:844,touch:true,mobile:true,scheme:'light'}]]) {
    const { page, ctx } = await mk(b, o);
    await page.goto(URLB); await page.waitForTimeout(7000);
    const st=await page.evaluate(()=>__k10.state());
    await page.screenshot({path:OUT+tag+'-00.png'});
    const ids=['k6','k4','k8','k1','k13','k2','k5','k3','k9','k12','k7','k11','k10'];
    const bad=[];
    for (let i=0;i<13;i++){
      await page.evaluate(i=>__k10.go(i),i); await page.waitForTimeout(1800);
      await page.evaluate(()=>__k10.bench()); await page.waitForTimeout(1500);
      const chk=await page.evaluate(()=>{const a=document.querySelector('#app').getBoundingClientRect();const sw=document.documentElement.scrollWidth;
        const c=document.querySelector('#gl, canvas');return {appTop:Math.round(a.top),appLeft:Math.round(a.left),sw,iw:innerWidth,gl:!!(__k10.report().gl)};});
      if (chk.appTop!==0||chk.appLeft!==0||chk.sw>chk.iw||!chk.gl) bad.push(ids[i]+JSON.stringify(chk));
      await page.screenshot({path:OUT+tag+'-'+String(i+1).padStart(2,'0')+'-'+ids[i]+'.png'});
    }
    await page.evaluate(()=>__k10.finish()); await page.waitForTimeout(2500); await page.screenshot({path:OUT+tag+'-99-finish.png'});
    const t=await page.evaluate(()=>__k10.selfTest());
    summary.push({tag, gl:st.gl, self:t.pass, fails:t.results.filter(r=>!r.pass), layoutBad:bad, errs:page.errs.filter(e=>!/GPU stall|WebGL-|swiftshader|Automatic fallback/i.test(e)).slice(0,5)});
    await ctx.close();
  }
  console.log(JSON.stringify(summary,null,1)); await b.close();
})();
