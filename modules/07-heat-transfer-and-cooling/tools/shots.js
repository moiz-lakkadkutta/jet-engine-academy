// usage: node sh.js steps.json  ; steps: {hash,w,h,storage,touch,acts:[{js|wait|shot|click}]}
const P=require('./pt.js');const fs=require('fs');
(async()=>{const b=await P.launch();const cfg=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
for(const c of cfg){const {ctx,page,errs}=await P.open(b,{hash:c.hash||'',w:c.w,h:c.h,storage:c.storage,touch:c.touch,wait:c.wait||3000});
 for(const a of c.acts||[]){try{
  if(a.js){const r=await page.evaluate(a.js);if(r!==undefined&&r!==null)console.log('>',JSON.stringify(r).slice(0,1500));}
  if(a.click)await page.click(a.click,{timeout:5000});
  if(a.wait)await page.waitForTimeout(a.wait);
  if(a.shot){await page.screenshot({path:a.shot,timeout:240000});console.log('shot',a.shot);}
 }catch(e){console.log('ERR',e.message.slice(0,300));}}
 console.log('console:',errs.filter(x=>!x.includes('GL Driver')&&!x.includes('ERR_FAILED')).slice(0,10));await ctx.close();}
await b.close();})();
