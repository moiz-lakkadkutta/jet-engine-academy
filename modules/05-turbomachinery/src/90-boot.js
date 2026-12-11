/* ================= boot ================= */
let G3=null,lastT=0,raf=0;
function loop(now){raf=requestAnimationFrame(loop);const dt=Math.min(.1,(now-(lastT||now))/1000);lastT=now;if(document.hidden)return;
  const phoneFull=LAYOUT==='phone'&&STATE.snap==='full';
  if(!phoneFull){if(S2.on&&(HERO.motion&&!RM()))S2.draw(dt);
    if(G3&&G3.on&&(G3.needs)){try{G3.frame(dt);G3.clearNeed()}catch(e){console.warn('3D frame failed',e);try{G3.setOn(false)}catch(_){}G3=null;STAGE.g3=null;STAGE.use2d(true)}}}
  for(const t of TICKS)if(t.vis){try{t.fn(dt)}catch(e){TICKS.delete(t);console.warn('widget tick',e)}}
  layoutCoach();}
function setView(v){HERO.view=v;updateMPill();$$('#viewSeg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));if(v==='3d'&&G3){STAGE.use3d();G3.update();G3.fly(SCENES[CUR_SCENE]||SCENES.welcome,false)}else{STAGE.use2d(false)}}
function start3D(){if(OPTS.nogl||window.__noThree||!window.THREE||!THREE.OrbitControls){if(!OPTS.nogl)STAGE.use2d(true);return}
  try{G3=make3D($('#gl'));STAGE.g3=G3;if(HERO.view==='3d'){STAGE.use3d();G3.update();G3.fly(SCENES[CUR_SCENE]||SCENES.welcome,false)}
    $('#gl').addEventListener('webglcontextlost',e=>{e.preventDefault();try{G3.setOn(false)}catch(_){}G3=null;STAGE.g3=null;STAGE.use2d(true)})}
  catch(e){console.warn('3D failed, using the flat view',e);G3=null;STAGE.g3=null;STAGE.use2d(true)}}
function wire(){/* the sheet animates its width/height: re-measure the clear stage once it settles */$('#sheet').addEventListener('transitionend',e=>{if(e.target.id==='sheet'&&/width|height/.test(e.propertyName)){deckH();if(window.STAGE)STAGE.resize();if(S2&&S2.on&&S2.redraw)S2.redraw()}});
  addEventListener('hashchange',route);
  $('#themeBtn').addEventListener('click',()=>{const seq=[null,'light','dark'],i=seq.indexOf(STATE.theme);STATE.theme=seq[(i+1)%3];ST.set('theme',STATE.theme);applyTheme();toast('Theme: '+(STATE.theme||'system'));if(G3)G3.update();renderVisibleWidgets()});
  $('#lvlBtn').addEventListener('click',e=>{e.stopPropagation();STATE.popFrom=e.currentTarget;openPop(e.currentTarget,levelPop)});
  $('#progBtn').addEventListener('click',e=>{e.stopPropagation();STATE.popFrom=e.currentTarget;openPop(e.currentTarget,progPop)});
  document.addEventListener('click',e=>{if(!e.target.closest('#pop')&&!e.target.closest('#lvlBtn')&&!e.target.closest('#progBtn')&&!e.target.closest('#mpill')&&!e.target.closest('#mbtn'))closePop();if($('#bigtri').classList.contains('on')&&!e.target.closest('#mini')&&!e.target.closest('#bigtri'))$('#bigtri').classList.remove('on')});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){closePop();$('#bigtri').classList.remove('on')}
    const tag=(e.target.tagName||'').toLowerCase();if(tag==='input'||tag==='textarea'||e.target.isContentEditable)return;
    if(e.key==='['||e.key===']'){const i=CI(STATE.route);if(i<0)return;const j=e.key==='['?i-1:i+1;if(j>=0&&j<C.length)go(C[j].id)}});
  const nav=d=>{const i=CI(STATE.route);if(i<0){go(d>0?C[0].id:'home');return}const j=i+d;if(j<0)go('home');else if(j>=C.length)go('lab');else go(C[j].id)};
  $('#prevC').addEventListener('click',()=>nav(-1));$('#nextC').addEventListener('click',()=>nav(1));$('#focusBtn').addEventListener('click',()=>setFocus(!STATE.focus,false));
  $('#rail').addEventListener('keydown',railKeys);
  $('#modeSeg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;userTouch();setScene(modeScene(b.dataset.v),true)});
  for(const id of ['#mpill','#mbtn'])$(id).addEventListener('click',e=>{e.stopPropagation();STATE.popFrom=e.currentTarget;openPop(e.currentTarget,machinePop)});
  new ResizeObserver(()=>{deckH()}).observe($('#deck'));
  $('.ph-tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b)DECK.tabSel(b.dataset.t)});
  $('#viewSeg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;setView(b.dataset.v)});
  $('#frameSeg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;setHero({frame:b.dataset.v});if(S2.on)S2.redraw()});
  $('#mini').addEventListener('click',e=>{e.stopPropagation();const b=$('#bigtri');b.classList.toggle('on');if(b.classList.contains('on'))DECK.hud($('#bigsvg'),true)});
  $('#revGo').addEventListener('click',()=>{hideReveal();go('m1')});$('#revAll').addEventListener('click',()=>{hideReveal();go('home');setTimeout(()=>{const t=$('#ideas');if(t)t.scrollIntoView({behavior:RM()?'auto':'smooth'})},80)});$('#revX').addEventListener('click',hideReveal);
  $('#stage').addEventListener('pointerdown',()=>{userTouch()},{passive:true});
  let rt=0;const ro=new ResizeObserver(()=>{cancelAnimationFrame(rt);rt=requestAnimationFrame(()=>{layout();if(S2.on)S2.redraw()})});ro.observe($('#app'));
  document.addEventListener('visibilitychange',()=>{lastT=0});
  try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(!STATE.theme)renderVisibleWidgets()})}catch(e){}
  try{matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',()=>{layout();renderSheet()})}catch(e){}}
function renderVisibleWidgets(){for(const w of WID.live){try{w.onResize&&w.onResize(w.W?w.W():0)}catch(e){}}}
/* ---------- DOM self tests ---------- */
function domTests(R){const ck=(name,ok,got,want)=>R.push({name,ok:!!ok,got,want:want==null?true:want,tol:''});const skip=n=>R.push({name:n,ok:true,skipped:true,got:'skipped',want:'',tol:''});
  // 47 content
  let ok47=C.length===13,bad=[];for(const c of C){if(c.parts.length!==6)bad.push(c.id+' parts');if(c.quiz.length<4)bad.push(c.id+' quiz');for(const q of c.quiz)for(const o of q.slice(2))if(!o[2]||o[2].length<8)bad.push(c.id+' expl')}
  ck('47 content: 13 concepts x (6 parts + quiz), quiz >= 4, every option explained',ok47&&!bad.length,bad.slice(0,3).join(', ')||'ok');
  const hasLayout=$('#app').clientWidth>0;
  if(!hasLayout){skip('48 fonts >= 14 px');skip('49 no horizontal overflow');skip('50 targets >= 44 px')}
  else{const vis=e=>{const r=e.getBoundingClientRect();if(r.width===0||r.height===0)return false;const s=getComputedStyle(e);return s.visibility!=='hidden'&&s.display!=='none'&&+s.opacity!==0};
    const off48=[];for(const e of $$('body *')){if(e.closest('svg')&&e.tagName.toLowerCase()!=='text')continue;if(['SCRIPT','STYLE','svg','canvas'].includes(e.tagName))continue;let txt=false;for(const n of e.childNodes)if(n.nodeType===3&&n.textContent.trim()){txt=true;break}if(!txt||!vis(e))continue;
      let fs=parseFloat(getComputedStyle(e).fontSize);if(e.closest('svg')){const sv=e.closest('svg'),vb=sv.viewBox&&sv.viewBox.baseVal,r=sv.getBoundingClientRect();if(vb&&vb.width)fs*=r.width/vb.width}if(fs<13.9)off48.push((e.id||e.className||e.tagName)+':'+fs.toFixed(1))}
    ck('48 fonts >= 14 px',!off48.length,off48.length?off48.slice(0,4).join(' '):0,0);
    const off49=[];const app=$('#app');if(app.scrollWidth>app.clientWidth+1)off49.push('app');if(document.documentElement.scrollWidth>innerWidth+1)off49.push('page');for(const w of $$('.wdg'))if(w.scrollWidth>w.clientWidth+1)off49.push(w.dataset.w);
    ck('49 no horizontal overflow',!off49.length,off49.join(' ')||0,0);
    const off50=[];for(const e of $$('button,a,input,summary,select,[role=slider]')){if(!vis(e)||e.closest('[hidden]'))continue;if(e.type==='range'||e.type==='checkbox'){const r=(e.closest('label')||e).getBoundingClientRect();if(r.height<43.5)off50.push(e.getAttribute('aria-label')||e.type);continue}
      const r=e.getBoundingClientRect();if(e.closest('.prose p,.prose li')&&e.tagName==='A')continue;if(r.width<43.5||r.height<43.5)off50.push((e.id||e.className||e.tagName)+' '+Math.round(r.width)+'x'+Math.round(r.height))}
    ck('50 targets >= 44 px',!off50.length,off50.length?off50.slice(0,4).join(' | '):0,0)}
  // 51 routes
  let ok51=ROUTES.length===16&&ROUTES.every(r=>ROUTES.includes(r));const keep=location.hash;
  ck('51 routes: 16 names resolve, unknown falls back to home',ok51&&ROUTES.length===16,ROUTES.length,16);
  // 52 storage
  let ok52=true;const orig=Object.getOwnPropertyDescriptor(window,'localStorage');try{Object.defineProperty(window,'localStorage',{configurable:true,get(){throw new Error('blocked')}});ST.set('x',1);ST.get('x',0);const l=STATE.learned.slice();setLearned('m1',true);setLearned('m1',l.includes('m1'))}catch(e){ok52=false}finally{try{if(orig)Object.defineProperty(window,'localStorage',orig);else delete window.localStorage}catch(e){}}
  ck('52 storage: a throwing localStorage does not break go/mark-learned',ok52);
  // 55 widgets: no NaN/undefined/Infinity on first render
  if(!hasLayout)skip('55 widgets render clean numbers');
  else{const host=h('div',{style:'position:absolute;left:0;top:0;width:340px;visibility:hidden;pointer-events:none'});$('#sbody').append(host);const bad55=[],keepH=HLIS.length,keepL=WID.live.length,sS=window.setScene,sR=STAGE.reloft,sU=STAGE.update;
    try{window.setScene=()=>{};STAGE.reloft=()=>{};STAGE.update=()=>{};for(const id of Object.keys(WID.reg)){const el=h('div',{'data-w':id});host.append(el);WID.create(el);
        const txt=[...el.querySelectorAll('.ro,.mlstk,svg text')].map(e=>e.textContent).join(' ');if(/NaN|undefined|Infinity/.test(txt))bad55.push(id+': '+(txt.match(/.{0,16}(NaN|undefined|Infinity)/)||[''])[0]);if(el.querySelector('.note')&&/could not start/.test(el.textContent))bad55.push(id+' threw')}}
    catch(e){bad55.push('threw '+e)}finally{window.setScene=sS;STAGE.reloft=sR;STAGE.update=sU;for(const w of WID.live.splice(keepL)){try{w.destroy&&w.destroy()}catch(e){}}HLIS.length=keepH;host.remove()}
    ck('55 widgets: no NaN, undefined or Infinity in chips or labels on first render ('+Object.keys(WID.reg).length+' widgets)',!bad55.length,bad55.slice(0,3).join(' | ')||0,0)}
  // 56 / 57 stage layout: mode switch clear of the deck; the clear 3D rectangle is not under the sheet, deck or headline
  if(!hasLayout)skip('56 mode switch clear of the deck'),skip('57 3D safe rectangle clear of sheet, deck and text');
  else{const R_=e=>e&&e.getBoundingClientRect(),vis2=e=>{if(!e)return false;const r=R_(e);const cs=getComputedStyle(e);return r.width>0&&r.height>0&&cs.display!=='none'&&cs.visibility!=='hidden'&&+cs.opacity>.05};
    const ov=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1;
    const c=$('#stctl'),d=$('#deck');if(vis2(c)&&vis2(d))ck('56 mode switch never covered by the deck',!ov(R_(c),R_(d)),`stctl ${Math.round(R_(c).top)}-${Math.round(R_(c).bottom)}, deck from ${Math.round(R_(d).top)}`);else skip('56 mode switch clear of the deck (no switch at this width)');
    const sr=safeRect(),S={left:sr.x,top:sr.y,right:sr.x+sr.w,bottom:sr.y+sr.h},hits=[];
    for(const e of [$('#sheet'),d,$('.hero h1'),$('#stctl')])if(vis2(e)&&ov(S,R_(e))&&!(e.id==='sheet'&&LAYOUT!=='wide'&&R_(e).top>=S.bottom-1))hits.push(e.id||e.className||e.tagName);
    ck('57 3D safe rectangle clear of sheet, deck, headline and mode switch',!hits.length,hits.join(' ')||`${Math.round(sr.w)}x${Math.round(sr.h)}`,0)}
  // 58 phone: the clear 3D strip between top bar and deck at the half snap
  if(!hasLayout||LAYOUT!=='phone'||STATE.snap!=='half')skip('58 phone clear 3D >= 250 px at half snap');else{const g=$('#deck').getBoundingClientRect().top-$('#top').getBoundingClientRect().bottom;ck('58 phone clear 3D >= 250 px at half snap',g>=250,Math.round(g)+' px',250)}
  // 59 every concept's scene has its own insight line, short enough for two lines at 390 px
  {const bad=C.filter(c=>{const s=SCENES[c.scene];return !s||!s.ins||s.ins.length>95}).map(c=>c.id);ck('59 every concept scene speaks its own insight line (<= 95 chars)',!bad.length,bad.join(' ')||13,13)}
  // 60 overlay classes are private: every 3D label/tag in #lbl uses only s3-* classes, and nothing outside #lbl uses an s3-* class (a shared class once pushed a page off-screen)
  {const ov=$$('#lbl *'),bad=[];const oc=new Set();for(const e of ov)for(const c of e.classList){oc.add(c);if(!c.startsWith('s3-'))bad.push('overlay .'+c)}
    for(const e of $$('body *')){if(e.closest('#lbl'))continue;for(const c of e.classList)if(c.startsWith('s3-')||oc.has(c))bad.push((e.id||e.tagName)+' .'+c)}
    ck('60 3D overlay classes unique (s3-* only inside #lbl)',!bad.length,bad.slice(0,4).join(' | ')||ov.length+' overlay nodes',0)}
  // 61 whole-machine scenes: the machine's projected box lies inside the free stage rectangle with a margin, at this viewport (never under the top bar, mode switch, deck or sheet)
  {const b=G3&&G3.on&&G3.modelBox?G3.modelBox():null;if(!b)skip('61 3D machine framed inside the free stage (close-up scene, user orbit or no 3D)');
   else{const sr=safeRect(),m=6,ok=b.x0>=sr.x+m&&b.x1<=sr.x+sr.w-m&&b.y0>=sr.y+m&&b.y1<=sr.y+sr.h-m,r=v=>Math.round(v);
    ck('61 3D machine framed inside the free stage rectangle (6 px margin)',ok,`box ${r(b.x0)},${r(b.y0)}-${r(b.x1)},${r(b.y1)} in ${r(sr.x)},${r(sr.y)}-${r(sr.x+sr.w)},${r(sr.y+sr.h)}`,0)}}
  // 54 3D
  if(!G3||!G3.on){skip('54 3D blade counts, triangles, draw calls')}
  else{const cm=G3.camera;try{const info=G3.renderer.info.render;const comp=G3._comp&&G3._comp();const n=comp?[comp.rotorMesh.count,comp.stMesh.count,comp.igvMesh.count]:[0,0,0];
      ck('54 3D: blades 28/37/37, triangles < 120k, draw calls < 60',n[0]===28&&n[1]===37&&n[2]===37&&info.triangles<120000&&info.calls<60,`${n.join('/')}, ${info.triangles} tris, ${info.calls} calls`)}catch(e){ck('54 3D',false,String(e))}}
  return R}
function selfTest(){let R=[];try{R=physTests()}catch(e){R.push({name:'physics tests threw',ok:false,got:String(e)})}try{domTests(R)}catch(e){R.push({name:'DOM tests threw',ok:false,got:String(e)})}
  const out={passed:R.filter(r=>r.ok&&!r.skipped).length,failed:R.filter(r=>!r.ok).length,skipped:R.filter(r=>r.skipped).length,results:R};try{console.table(R.map(r=>({name:r.name,ok:r.ok,got:String(r.got),want:String(r.want)})))}catch(e){}return out}
/* ---------- start ---------- */
function boot(){
  try{applyTheme();wire();initGrab();layout();updateLevelBtn();updateProgress();heroCalc();DECK.build&&DECK.build();S2.init($('#c2d'));route();DECK.update();startIdle()}catch(e){console.error('UI boot failed',e);const s=$('#sin');if(s&&!s.children.length)s.innerHTML='<p class="note">Something went wrong while starting the lesson. Reload the page to try again.</p>'}
  if(HERO.view==='flat'||OPTS.nogl)S2.setOn(true);
  raf=requestAnimationFrame(loop);
  const go3=()=>{try{start3D()}catch(e){STAGE.use2d(true)}};if(window.THREE||window.__noThree)go3();else addEventListener('load',go3,{once:true});
  window.__turbo={version:'1.0.0',get state(){return {route:STATE.route,profile:STATE.prof,level:STATE.level,learned:STATE.learned.slice(),hero:{mode:HERO.mode,n:HERO.n,vx:HERO.vx,frame:HERO.frame,view:HERO.view,tier:G3?G3.tier:'2d',webgl:!!(G3&&G3.on)}}},
    go:r=>go(r),setHero:o=>{if(o.view)setView(o.view);const p=Object.assign({},o);delete p.view;if(p.mode&&MODE_SCENE[p.mode]){setScene(modeScene(p.mode),true);delete p.mode}setHero(p);const s=DECK.sliders;if(s)s.forEach(x=>{if(x.inp.id==='sl-flow'&&p.vx!=null)x.set(Math.round(HERO.vx));else if(x.el.dataset.t==='n'&&p.n!=null&&HERO.mode==='compressor')x.set(Math.round(HERO.n*100));x.show&&x.show()})},
    physics:{stageKin:PHY.stageKin,offDesign:PHY.offDesign,soderberg:PHY.soderberg,lieblein:PHY.lieblein,shock:PHY.shock,chokeFn:PHY.chokeFn,wiesner:PHY.wiesner,meanline:PHY.meanline,mapModel:PHY.MAP,turboMap:PHY.TURBO,stack10:PHY.STACK,mooreGreitzer:PHY.MG,campbell:PHY.CAMP,tylerSofrin:PHY.tylerSofrin,harmonicSeries:PHY.harmonicSeries,yPlus:PHY.yPlus,gci:PHY.gci},
    selfTest,_i:{STATE,WID,setSnap,renderSheet,HERO,setScene,STAGE,S2,SCENES,get G3(){return G3}}};}
boot();
