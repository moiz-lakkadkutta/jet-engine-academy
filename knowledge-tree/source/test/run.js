const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');
const TJ=require('path').join(__dirname,'../node_modules/three')+'/';
/* the cycle model's own 82 checks (physics.md 5): fail the run on any failure */
{const out=require('child_process').execFileSync(process.execPath,[require('path').join(__dirname,'..')+'/src/01-physics.js'],{encoding:'utf8'});const m=out.match(/(\d+) passed, (\d+) failed/);console.log('model selfTest',m?m[0]:'no summary');if(!m||+m[2]>0||+m[1]<82){console.log('FAIL  model selfTest\n'+out.split('\n').filter(l=>/FAIL/.test(l)).join('\n'));process.exitCode=1;}}
const W=+(process.argv[2]||1280),H=+(process.argv[3]||800);const mode=process.argv[4]||'gl';
const html=fs.readFileSync(require('path').join(__dirname,'..')+'/dist/index.html','utf8').replace(/<script defer src=[^>]+><\/script>/g,'').replace(/<link[^>]+fonts[^>]+>/g,'');
const vc=new VirtualConsole();vc.on('error',(...a)=>console.log('CONSOLE.ERR',...a.map(x=>String(x).slice(0,300))));vc.on('jsdomError',e=>{if(!/getContext|Not implemented/.test(e.message))console.log('JSDOMERR',e.message.slice(0,300))});
const dom=new JSDOM(html,{runScripts:'outside-only',pretendToBeVisual:true,url:'https://x.test/',virtualConsole:vc});
const w=dom.window;
w.ResizeObserver=class{constructor(f){}observe(){}};w.matchMedia=q=>({matches:/fine/.test(q),addEventListener(){}});
Object.defineProperty(w,'innerWidth',{value:W});Object.defineProperty(w,'innerHeight',{value:H});
Object.defineProperty(w.HTMLElement.prototype,'clientWidth',{get(){return this.id==='app'?W:this.id==='rail'?W-48:0}});
Object.defineProperty(w.HTMLElement.prototype,'clientHeight',{get(){return this.id==='app'?H:0}});
if(mode!=='nogl'){
['build/three.min.js','examples/js/controls/OrbitControls.js','examples/js/environments/RoomEnvironment.js','examples/js/shaders/CopyShader.js','examples/js/shaders/LuminosityHighPassShader.js','examples/js/postprocessing/EffectComposer.js','examples/js/postprocessing/RenderPass.js','examples/js/postprocessing/ShaderPass.js','examples/js/postprocessing/UnrealBloomPass.js'].forEach(f=>w.eval(fs.readFileSync(TJ+f,'utf8')));
const T=w.THREE;global.RENDERS=0;
T.WebGLRenderer=class{constructor(o){this.domElement=o&&o.canvas||w.document.createElement('canvas');this.capabilities={isWebGL2:true};this.extensions={has:()=>true};this.info={programs:[],render:{triangles:0,calls:0}};this.debug={checkShaderErrors:true}}setPixelRatio(){}setSize(){}setClearColor(){}render(){RENDERS++}compile(){}getSize(v){return v.set(W,H)}getPixelRatio(){return 1}forceContextRestore(){}};
T.PMREMGenerator=class{fromScene(){return {texture:new T.Texture()}}dispose(){}};
T.EffectComposer=class{constructor(r,rt){this.renderTarget1=rt;this.renderTarget2=rt;this.passes=[]}addPass(p){this.passes.push(p)}setSize(){}render(){RENDERS++}};
T.UnrealBloomPass=class{constructor(){}dispose(){}};T.RenderPass=class{};
T.ShaderPass=class{constructor(s){this.uniforms=T.UniformsUtils.clone(s.uniforms)}};
if(mode==='proof')w.__JET_PROOF=true;
if(process.env.TIER)w.__JET_OPTS={tier:process.env.TIER};
}
w.addEventListener('error',e=>console.log('ERR',e.message));
const code=fs.readFileSync(require('path').join(__dirname,'..')+'/dist/app.js','utf8');
const t0=Date.now();
try{w.eval(code)}catch(e){console.log('THROW',e.stack.split('\n').slice(0,5).join('\n'))}
const d=w.document;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  for(let i=0;i<200;i++){await wait(50);const st=w.__jet&&w.__jet.state();if(st&&st.mode!=='boot')break;}
  console.log('boot ms',Date.now()-t0,'state',JSON.stringify(w.__jet.state()));
  w.__jet.skipIntro();await wait(100);
  console.log('caption:',d.getElementById('cap').textContent.replace(/\s+/g,' ').slice(0,200));
  const extra=process.argv[5];
  if(extra){try{const r=await w.eval(extra);if(r!==undefined)console.log('EXTRA',typeof r==='string'?r:JSON.stringify(r,null,1).slice(0,3000))}catch(e){console.log('EXTRA ERR',e.stack)}}
  const st=w.__jet.selfTest();
  st.results.forEach(r=>console.log((r.pass===true?'PASS':r.pass===null?'SKIP':'FAIL').padEnd(5),r.name.padEnd(20),r.detail.slice(0,400)));
  console.log('selfTest pass',st.pass,'passed',st.passed,'skipped',st.skipped,'failed',st.failed);
  console.log('errors',JSON.stringify(w.__jet.errors()));
  if(!st.pass)process.exitCode=1;
  if(process.env.REPORT)console.log(JSON.stringify(w.__jet.report().budget,null,1));
  process.exit(process.exitCode||0);
})();
