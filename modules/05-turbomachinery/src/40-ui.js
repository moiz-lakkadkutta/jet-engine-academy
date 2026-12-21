/* ================= UI core ================= */
const OPTS=window.__TURBO_OPTS||{};
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>Array.from((r||document).querySelectorAll(s));
const RM=()=>!!(OPTS.rm||STATE.rmUser||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches));
function h(tag,a,...kids){const e=document.createElement(tag);if(a)for(const k in a){const v=a[k];if(v==null||(v===false&&!k.startsWith('aria-')))continue;if(k==='class')e.className=v;else if(k==='html')e.innerHTML=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else e.setAttribute(k,k.startsWith('aria-')&&typeof v==='boolean'?String(v):v===true?'':v)}
  for(const c of kids.flat())if(c!=null&&c!==false)e.append(c.nodeType?c:document.createTextNode(c));return e}
const SVGNS='http://www.w3.org/2000/svg';
function sv(tag,a,parent){const e=document.createElementNS(SVGNS,tag);if(a)for(const k in a)if(a[k]!=null)e.setAttribute(k,a[k]);if(parent)parent.appendChild(e);return e}
function svt(parent,x,y,txt,a){const t=sv('text',Object.assign({x,y},a||{}),parent);t.textContent=txt;return t}
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const fmt=(x,d)=>{if(!isFinite(x))return '–';const s=Math.abs(x).toFixed(d==null?0:d).replace(/\B(?=(\d{3})+(?!\d))/g,' ');return (x<0&&+Math.abs(x).toFixed(d==null?0:d)!==0?'−':'')+s};
const sig3=x=>{if(!isFinite(x))return '–';const a=Math.abs(x);return fmt(x,a>=100?0:a>=10?1:a>=1?2:3)};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t;
/* storage (always guarded) */
const ST={get(k,d){try{const v=localStorage.getItem('jet-turbo-'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},
 set(k,v){try{if(v==null)localStorage.removeItem('jet-turbo-'+k);else localStorage.setItem('jet-turbo-'+k,JSON.stringify(v))}catch(e){}}};
const STATE={route:'home',prof:ST.get('prof','new'),level:ST.get('level',2),learned:ST.get('learned',[]),quiz:ST.get('quiz',{}),theme:ST.get('theme',null),focus:false,snap:'half',rmUser:false};
if(!Array.isArray(STATE.learned))STATE.learned=[];
const ROUTES=['home',...C.map(c=>c.id),'lab','analogies'];
const CI=id=>C.findIndex(c=>c.id===id);
/* ---------- theme ---------- */
function applyTheme(){const r=document.documentElement,t=OPTS.theme||STATE.theme;if(t)r.setAttribute('data-theme',t);else r.removeAttribute('data-theme');
  const b=$('#themeBtn');if(b)b.setAttribute('aria-label','Theme: '+(t||'system')+'. Tap to change.')}
/* ---------- layout ---------- */
let LAYOUT='wide';
function layout(){const app=$('#app'),w=app.clientWidth;const L=w>=1100?'wide':w>=720?'pane':'phone';
  if(L!==LAYOUT){app.classList.remove(LAYOUT);LAYOUT=L;}app.classList.add(L);app.classList.toggle('rm',RM());
  const sw=STATE.focus&&L==='wide'?Math.min(880,innerWidth*.7):Math.max(480,Math.min(560,innerWidth*.44));app.style.setProperty('--sheetW',sw+'px');
  app.classList.toggle('focus',!!STATE.focus);
  {/* short wide window: the mode switch becomes the pill in the top bar */const sh=L==='wide'&&app.clientHeight<760,mp=$('#mpill');app.classList.toggle('short',sh);
   if(sh&&mp.parentElement.id!=='top')$('#top').insertBefore(mp,$('#top .top-r'));else if(!sh&&mp.parentElement.id==='top')$('#stage').append(mp);}
  applySnap();try{DECK.layout()}catch(e){}deckH();if(window.STAGE)STAGE.resize();}
function deckH(){const d=$('#deck'),app=$('#app');if(!d)return;const r=d.getBoundingClientRect(),a=app.getBoundingClientRect();app.style.setProperty('--deckH',(a.bottom-r.top+10)+'px');
  const sr=safeRect();app.style.setProperty('--rcx',(LAYOUT==='wide'?sr.x+sr.w-44:a.width-56)+'px');app.style.setProperty('--rcy',(sr.y+sr.h-48)+'px')}
/* the hero's safe rectangle: the part of the stage that nothing covers (top bar, headline, mode switch, deck, sheet) */
function safeRect(){const A=$('#app'),app=A.getBoundingClientRect(),s=$('#sheet').getBoundingClientRect(),d=$('#deck').getBoundingClientRect(),home=A.classList.contains('home'),eng=A.classList.contains('engaged');
  const headB=0,c=$('#stctl').getBoundingClientRect();
  if(LAYOUT==='wide'){let top=headB||72;const foc=A.classList.contains('focus');/* Focus width hides the deck and mode switch: the whole strip left of the sheet is free */if(!home&&c.height&&!foc)top=c.bottom+10;{const n=$('#glnote'),nr=n&&n.style.display&&n.style.display!=='none'?n.getBoundingClientRect():null;if(nr&&nr.height)top=Math.max(top,nr.bottom+8)}let bot=foc?app.bottom-24:d.top-12;if(home&&c.height)bot=Math.min(bot,c.top-10);return {x:24,y:top,w:Math.max(100,s.left-48),h:Math.max(100,bot-top)}}
  const mp=$('#mpill').getBoundingClientRect(),top=Math.max(LAYOUT==='pane'&&mp.height?mp.bottom+6:56,headB),deckOn=d.height&&getComputedStyle($('#deck')).opacity!=='0',bot=(deckOn?Math.min(s.top,d.top):s.top)-8;
  return {x:8,y:top,w:app.width-16,h:Math.max(80,bot-top)};}
/* ---------- sheet snapping (pane/phone) ---------- */
const SNAPS={phone:{peek:.30,half:.42,full:1},pane:{peek:.24,half:.35,full:.88}};
function applySnap(){const sh=$('#sheet');if(LAYOUT==='wide'){sh.style.height='';sh.classList.remove('full');const dk=$('#deck');dk.style.bottom='';dk.style.opacity='';dk.style.pointerEvents='';return}
  const f=SNAPS[LAYOUT][STATE.snap]||SNAPS[LAYOUT].half,H=$('#app').clientHeight,hh=STATE.snap==='full'&&LAYOUT==='phone'?H-52:H*f;sh.style.height=hh+'px';
  $('#grab').setAttribute('aria-valuenow',Math.round(hh/H*100));
  const deck=$('#deck');deck.style.pointerEvents=STATE.snap==='full'?'none':'';if(LAYOUT==='phone'){deck.style.bottom=(hh-1)+'px';deck.style.opacity=STATE.snap==='full'?0:1}else{deck.style.bottom='';deck.style.opacity=STATE.snap==='full'?0:1;if(LAYOUT==='pane')deck.style.bottom=(hh+8)+'px'}
  sh.classList.toggle('full',STATE.snap==='full');deckH();
  if(window.STAGE)STAGE.resize();}
function setSnap(s){STATE.snap=s;applySnap()}
function initGrab(){const g=$('#grab'),sh=$('#sheet');let y0=0,h0=0,drag=false;
  g.addEventListener('pointerdown',e=>{if(LAYOUT==='wide')return;drag=true;y0=e.clientY;h0=sh.getBoundingClientRect().height;sh.classList.add('drag');g.setPointerCapture(e.pointerId)});
  g.addEventListener('pointermove',e=>{if(!drag)return;const H=$('#app').clientHeight;sh.style.height=clamp(h0+(y0-e.clientY),H*.22,H-(LAYOUT==='phone'?52:H*.12))+'px'});
  const end=e=>{if(!drag)return;drag=false;sh.classList.remove('drag');const H=$('#app').clientHeight,f=sh.getBoundingClientRect().height/H,S=SNAPS[LAYOUT];
    let best='half',bd=9;for(const k in S){const d=Math.abs(S[k]-f);if(d<bd){bd=d;best=k}}if(Math.abs(e.clientY-y0)<6)best=STATE.snap==='half'?'full':STATE.snap==='full'?'peek':'half';setSnap(best)};
  g.addEventListener('pointerup',end);g.addEventListener('pointercancel',end);
  g.addEventListener('keydown',e=>{const o=['peek','half','full'],i=o.indexOf(STATE.snap);if(e.key==='ArrowUp'){setSnap(o[Math.min(2,i+1)]);e.preventDefault()}if(e.key==='ArrowDown'){setSnap(o[Math.max(0,i-1)]);e.preventDefault()}});
  // scroll intent: scrolling up at the top from peek pulls to half
  $('#sbody').addEventListener('wheel',e=>{if(LAYOUT!=='wide'&&STATE.snap==='peek'&&e.deltaY>0)setSnap('half')},{passive:true});}
/* ---------- toast ---------- */
let toastT;function toast(t){const e=$('#toast');e.textContent=t;if(LAYOUT!=='wide'){const st=$('#shead').getBoundingClientRect();e.style.top=(st.bottom+12)+'px';e.style.bottom='auto'}else{e.style.top='';e.style.bottom=''}e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),2600)}
/* ---------- clipboard ---------- */
function copyText(txt,host){const fb=()=>{const old=host.querySelector('.cpbox');if(old)old.remove();const box=h('div',{class:'cpbox'},h('p',{class:'note'},'Press Ctrl+C or Cmd+C to copy.'),h('textarea',{class:'cpf',readonly:true,'aria-label':'Text to copy'}));
  box.querySelector('textarea').value=txt;host.append(box);const ta=box.querySelector('textarea');ta.focus();ta.select()};
  try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(()=>toast('Copied.'),fb)}else fb()}catch(e){fb()}}
/* ---------- markup ---------- */
function inl(s){return esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\[\[(.+?)\]\]/g,'<span class="m">$1</span>').replace(/~([^~\s]+)~/g,'<sub>$1</sub>').replace(/\^([^^\n]+?)\^/g,'<sup>$1</sup>').replace(/(^|[\s(])\*([^*\s][^*]*?)\*/g,'$1<i>$2</i>')}
function md(src){const out=[];for(let blk of src.trim().split(/\n\s*\n/)){blk=blk.trim();const L=blk.split('\n'),f=L[0];let m;
  if(f.startsWith('!pull '))out.push(`<p class="pull">${inl(f.slice(6))}</p>`);
  else if(f.startsWith('!like '))out.push(`<div class="like"><b>Think of it like:</b> ${inl(blk.slice(6))}</div>`);
  else if(f.startsWith('!wait ')){const t=blk.slice(6),mm=t.match(/^\*\*(.+?)\*\*\s*([\s\S]*)$/);out.push(`<div class="wait"><h4>Wait, what?</h4><p class="cl">${inl(mm?mm[1]:t)}</p>${mm?`<p class="why"><b>Why:</b> ${inl(mm[2])}</p>`:''}</div>`)}
  else if((m=f.match(/^!w (\S+)/)))out.push(`<div class="wmount" data-w="${m[1]}"></div>`);
  else if(f.startsWith('!sum '))out.push(`<div class="sum"><div class="k">In plain words</div>${inl(blk.slice(5))}</div>`);
  else if(f.startsWith('!eq ')){const eq=[],so=[];let mode=0;for(const l of L.slice(1)){if(l.startsWith('!so ')){mode=1;so.push(l.slice(4))}else (mode?so:eq).push(l)}
    out.push(`<div class="eqt"><p class="wd">${inl(f.slice(4))}</p><pre tabindex="0">${eq.map(inl).join('\n')}</pre>${so.length?`<p class="so">${inl(so.join(' '))}</p>`:''}</div>`)}
  else if(f.startsWith('!ex ')){const items=L.slice(1).map(l=>l.replace(/^\d+\.\s*/,''));out.push(`<div class="ex"><div class="k">${inl(f.slice(4))}</div><ol>${items.map(i=>`<li>${inl(i)}</li>`).join('')}</ol></div>`)}
  else if(f.startsWith('!chk '))out.push(`<details class="dis"><summary>Check the numbers</summary><div class="db prose"><p>${inl(blk.slice(5))}</p></div></details>`);
  else if(f.startsWith('!read '))out.push(`<div class="readn"><div class="k">Read next</div>${inl(blk.slice(6))}</div>`);
  else if(f.startsWith('!note '))out.push(`<p class="note">${inl(blk.slice(6))}</p>`);
  else if(f.startsWith('!h '))out.push(`<h3>${inl(f.slice(3))}</h3>`+(L.length>1?md(L.slice(1).join('\n')):''));
  else if(f==='!frame')out.push(`<div class="frame-btns" style="display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px"><button class="btn-o" data-frame="ground">From the ground</button><button class="btn-o" data-frame="rotor">Riding the rotor</button></div>`);
  else if((m=f.match(/^!scene (\S+)\|(.+)$/)))out.push(`<p><button class="s3d" data-scene="${m[1]}">${esc(m[2])}</button></p>`+(L.length>1?`<p>${inl(L.slice(1).join(' '))}</p>`:''));
  else if((m=f.match(/^!go (\S+)\|(.+)$/)))out.push(`<p><button class="btn-o" data-go="${m[1]}">${esc(m[2])}</button></p>`);
  else if(f.startsWith('|')){const rows=L.filter(l=>!/^\|\s*-/.test(l)).map(l=>l.replace(/^\||\|$/g,'').split('|').map(c=>c.trim())),hd=rows.shift();
    out.push(`<div class="tbw"><table class="tb"><thead><tr>${hd.map(c=>`<th>${inl(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,i)=>`<td data-l="${esc(hd[i])}">${inl(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`)}
  else if(f.startsWith('- ')){const it=[];for(const l of L){if(l.startsWith('- '))it.push(l.slice(2));else it[it.length-1]+=' '+l}out.push(`<ul>${it.map(i=>`<li>${inl(i)}</li>`).join('')}</ul>`)}
  else if(/^\d+\.\s/.test(f)){const it=[];for(const l of L){if(/^\d+\.\s/.test(l))it.push(l.replace(/^\d+\.\s/,''));else it[it.length-1]+=' '+l}out.push(`<ol>${it.map(i=>`<li>${inl(i)}</li>`).join('')}</ol>`)}
  else out.push(`<p>${inl(L.join(' '))}</p>`);}
  return out.join('');}
/* ---------- progress / learned ---------- */
function saveLearned(){ST.set('learned',STATE.learned);try{let t=JSON.parse(localStorage.getItem('jet-tree-learned')||'[]');if(!Array.isArray(t))t=[];
  t=t.filter(x=>!/^m\d+$/.test(x)).concat(STATE.learned);localStorage.setItem('jet-tree-learned',JSON.stringify(t))}catch(e){}}
function isL(id){return STATE.learned.includes(id)}
function setLearned(id,on){const s=new Set(STATE.learned);on?s.add(id):s.delete(id);STATE.learned=C.map(c=>c.id).filter(x=>s.has(x));saveLearned();updateProgress();renderRail(on?id:null)}
function updateProgress(){const n=STATE.learned.length,c=$('#progBtn .vl');c.setAttribute('stroke-dashoffset',59.7*(1-n/13));$('#progBtn .cnt').textContent=n+' / 13';$('#progBtn').setAttribute('aria-label',`Progress: ${n} of 13 learned. Open the concept list.`)}
function nextUp(){if(STATE.learned.length>=13)return null;for(const c of C){if(isL(c.id))continue;const pre=c.builds.filter(b=>/^m\d+$/.test(b));if(pre.every(isL))return c}return C.find(c=>!isL(c.id))}
/* ---------- rail ---------- */
const tick='<svg class="tk" viewBox="0 0 16 16"><path d="M3 8.5l3.2 3L13 4.5"/></svg>';
function renderRail(drawId){const r=$('#rail');r.innerHTML='';
  C.forEach((c,i)=>{const b=h('button',{class:'rc'+(c.lvl>STATE.level?' above':''),'data-r':c.id,'aria-label':`${i+1}. ${c.name}${isL(c.id)?', learned':''}${c.lvl>STATE.level?', above your level filter':''}`,html:(isL(c.id)?tick.replace('class="tk"',`class="tk${drawId===c.id?' draw':''}"`):`<span class="n">${i+1}</span>`)+esc(c.short)});
    if(STATE.route===c.id)b.setAttribute('aria-current','page');r.append(b)});
  for(const [id,t] of [['lab','Lab'],['analogies','Analogies']]){const b=h('button',{class:'rc ut','data-r':id},t);if(STATE.route===id)b.setAttribute('aria-current','page');r.append(b)}
  const cur=r.querySelector('[aria-current]');if(cur)requestAnimationFrame(()=>{const rr=r.getBoundingClientRect(),cr=cur.getBoundingClientRect();r.scrollLeft+=cr.left-rr.left-(rr.width-cr.width)/2});}
function railKeys(e){const bs=$$('#rail .rc'),i=bs.indexOf(document.activeElement);if(i<0)return;if(e.key==='ArrowRight'){bs[Math.min(bs.length-1,i+1)].focus();e.preventDefault()}if(e.key==='ArrowLeft'){bs[Math.max(0,i-1)].focus();e.preventDefault()}}
/* ---------- router ---------- */
function go(r){if(!ROUTES.includes(r))r='home';if(location.hash!=='#'+r)location.hash=r;else route()}
function route(){let r=(location.hash||'').slice(1);{const m=/(?:^|&)c=(m\d+)(?:&|$)/.exec(r);if(m&&ROUTES.includes(m[1]))r=m[1]}   /* #c=<concept>: the course's concept link (a unit's Back, DESIGN.md §13) */if(!ROUTES.includes(r))r='home';STATE.route=r;if(r!=='home')ST.set('last',r);
  const app=$('#app');app.classList.toggle('home',r==='home');
  if((r==='lab'||r==='analogies')&&LAYOUT==='wide'&&!STATE.focus)setFocus(true,true);else if(STATE.autoFocus&&r!=='lab'&&r!=='analogies')setFocus(false);
  renderSheet();renderRail();
  const c=C[CI(r)];setScene(c?c.parts[0][1]:r==='home'?'welcome':'lab');
  if(LAYOUT!=='wide'&&STATE.snap==='peek'&&r!=='home')setSnap('half');}
function setFocus(on,auto){STATE.focus=on;STATE.autoFocus=on&&auto;$('#focusBtn').setAttribute('aria-pressed',on);layout()}
/* ---------- sheet render ---------- */
let partIO=null,mountIO=null;
function renderSheet(){const sin=$('#sin'),sb=$('#sbody');WID.destroyAll();sin.innerHTML='';sb.scrollTop=0;sb.classList.remove('fade');void sb.offsetWidth;if(!RM())sb.classList.add('fade');
  const r=STATE.route,st=$('#stepper');st.hidden=true;
  if(r==='home')renderHome(sin);else if(r==='lab')renderLab(sin);else if(r==='analogies')renderAnalogies(sin);else{renderConcept(C[CI(r)],sin);st.hidden=false;buildStepper()}
  mountWidgets(sin);bindSheetButtons(sin);}
function bindSheetButtons(root){root.addEventListener('click',e=>{const t=e.target.closest('[data-scene],[data-frame],[data-go],[data-r]');if(!t)return;
  if(t.dataset.scene){setScene(t.dataset.scene,true)}else if(t.dataset.frame){setHero({frame:t.dataset.frame});if(STAGE.mode()!=='compressor')setScene('m1',true);if(LAYOUT!=='wide')setSnap('peek')}
  else if(t.dataset.go)go(t.dataset.go);else if(t.dataset.r)go(t.dataset.r)})}
function lvChip(l){return `<span class="lv l${l}">${LEVELS[l]}</span>`}
function renderConcept(c,sin,detached){const i=CI(c.id),prof=STATE.prof;
  const hd=h('div',{html:`<div class="eyeb"><span>Idea ${i+1} of 13</span>${lvChip(c.lvl)}<span>about ${c.min} min</span>${c.hands?'<span>· hands-on</span>':''}</div><h1 class="ctitle">${esc(c.name)}</h1><p class="mean">${esc(c.mean)}</p><div class="blds">${c.builds.map(b=>`<span class="bchip">Builds on: ${esc(/^m\d+$/.test(b)?b+' '+C[CI(b)].name:b)}</span>`).join('')}</div>`});
  sin.append(hd);
  c.parts.forEach((p,k)=>{const [lv,sc,src]=p,sec=h('section',{class:'part',id:`p${k}`,'data-part':k,'data-scene':null});sec.dataset.sc=sc;
    const above=lv>STATE.level&&!detached,isTry=k===4&&prof==='new'&&lv<=3;
    const head=h('div',{class:'ph',html:`${lvChip(lv)}<h2>${PARTS[k]}</h2>`});const s3=h('button',{class:'s3d',type:'button',onclick:()=>{setScene(sc,true);if(LAYOUT!=='wide')setSnap('peek')},'aria-label':`See ${PARTS[k]} in 3D`,html:'<svg class="ico" viewBox="0 0 24 24" style="width:18px;height:18px"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/></svg>See it in 3D'});head.append(s3);
    let body=h('div',{class:'prose',html:md(src)});
    if(k===3){const sm=body.querySelector('.sum');if(sm&&prof==='new'){const d=h('details',{class:'dis'},h('summary',{},'Show the equations'),h('div',{class:'db'}));[...body.children].filter(x=>x!==sm).forEach(x=>d.lastChild.append(x));body.append(d)}}
    if(k===5&&(prof==='new'||(prof==='student'&&i>=10))){const d=h('details',{class:'dis'},h('summary',{},'Go deeper: research-level notes'),h('div',{class:'db prose'}));d.lastChild.append(...body.childNodes);body=h('div',{class:'prose'},d)}
    if(above&&!isTry){sec.classList.add('folded');const bt=h('button',{class:'collapsed',type:'button','aria-expanded':'false',html:`<span class="cn">${PARTS[k]}</span><span class="cl">${LEVELS[lv]}</span><b>Show</b>`});bt.onclick=()=>{sec.classList.remove('folded');bt.replaceWith(head,body);mountWidgets(body)};sec.append(bt)}
    else sec.append(head,body);
    if(k===5){const uc=unitCard(c);if(uc)sec.append(uc)}
    sin.append(sec)});
  const qs=h('section',{class:'part',id:'p6','data-part':6});qs.dataset.sc=c.parts[0][1];qs.append(h('div',{class:'ph',html:`${lvChip(Math.min(...c.quiz.map(q=>q[0])))}<h2>Check yourself</h2>`}));renderQuiz(c,qs);sin.append(qs);
  const lr=h('div',{class:'learn'});sin.append(lr);renderLearn(c,lr);
  const nav=h('div',{class:'pnav'});if(i>0)nav.append(h('button',{class:'btn-o',onclick:()=>go(C[i-1].id)},'‹ '+C[i-1].short));nav.append(h('span'));if(i<12)nav.append(h('button',{class:'btn-o',onclick:()=>go(C[i+1].id)},C[i+1].short+' ›'));else nav.append(h('a',{class:'btn-o',href:'../../knowledge-tree/index.html'},'Back to the knowledge tree'));sin.append(nav);}
/* ---------- the concept's unit (kit/DESIGN.md §13, "Module concept card", footer row) ----------
   At the Go-deeper beat. The step text stays the summary; the unit is the deep path. Status from kit/course
   (JetCourse.unitStatus). A concept without a unit gets nothing: no chip, no button, no dead link. With storage off,
   the chip and the meta line are hidden (not wrong) and the §13 notice shows instead. */
function unitCard(c){const J=window.JetCourse;if(!J||!J.UNITS||!J.UNITS[c.id])return null;
  const s=J.unitStatus(c.id),off=!J.store.ok,u=J.UNITS[c.id],sk=n=>n+' skill'+(n===1?'':'s');
  const days=t=>{const d=Math.max(1,Math.round((t-Date.now())/864e5));return d===1?'tomorrow':'in '+d+' days'};
  const st=s.due?'due':s.state;
  const CHIP={'not-started':['○','Not started'],'in-progress':['◐','In progress'],due:['↻','Review due · '+sk(s.due)],done:['✓','Mastered']}[st];
  const BTN={'not-started':'Start unit','in-progress':'Continue unit',due:'Review unit',done:'Review unit'}[st];
  const META={'not-started':'About '+u.minutes+' min · your progress saves','in-progress':s.mastered+' of '+s.of+' skills mastered · your progress saves',
    due:sk(s.due)+' to review today',done:s.nextDue?'Next review: '+days(s.nextDue):'Every skill mastered'}[st];
  const box=h('div',{class:'ucard','role':'group','aria-label':'Unit '+c.id+': '+u.title});
  const txt=h('div',{class:'ucard-t'});
  if(!off)txt.append(h('span',{class:'uchip s-'+st},h('span',{'aria-hidden':'true'},CHIP[0]+' '),CHIP[1]));
  txt.append(h('span',{class:'ucard-n'},'Unit '+c.id+' · '+u.title));
  txt.append(h('span',{class:'ucard-m'},off?'Your progress can\u2019t be saved in this browser, so it lasts until you close this page.':META));
  const a=h('a',{class:'ucard-b'+(st==='done'?' sec':''),href:J.unitHref(c.id,'M'),'data-unit':c.id,'aria-label':BTN+': unit '+c.id+', '+u.title},BTN+' ›');
  if(J.mode()==='hosted'){a.target='_blank';a.rel='noopener';a.textContent=BTN+' ↗';a.setAttribute('aria-label',a.getAttribute('aria-label')+', opens in a new tab')}
  box.append(txt,a);return box}
function quizPassed(c){const a=STATE.quiz[c.id]||[];if(a.length<c.quiz.length)return false;let ok=0;c.quiz.forEach((q,i)=>{const t=a[i]||[];if(t.includes(q.slice(2).findIndex(o=>o[1])))ok++});
  const first=c.quiz.filter((q,i)=>(a[i]||[])[0]===q.slice(2).findIndex(o=>o[1])).length;return ok===c.quiz.length&&first>=c.quiz.length-1}
function renderQuiz(c,host){const saved=STATE.quiz[c.id]||[];const cards=[];const score=h('p',{class:'qscore','aria-live':'polite'});
  c.quiz.forEach((q,qi)=>{const [lv,qt,...opts]=q,right=opts.findIndex(o=>o[1]),card=h('div',{class:'qz','data-q':qi});
    card.append(h('div',{class:'qh',html:`<span>Question ${qi+1} of ${c.quiz.length}</span>${lv>Math.min(...c.quiz.map(q=>q[0]))?lvChip(lv):''}`}),h('p',{class:'qq'},qt));
    const tapped=saved[qi]?saved[qi].slice():[];let nextB=null;
    const show=(oi,btn)=>{const ok=oi===right;btn.classList.add(ok?'right':'wrong');if(ok){card.classList.add('solved');$$('.qo',card).forEach(b=>{if(b!==btn&&!b.classList.contains('wrong')){b.disabled=true;b.setAttribute('aria-disabled','true')}})}if(!btn.querySelector('.ex2'))btn.append(h('span',{class:'ex2',html:`<span class="vd">${ok?'Correct.':'Not quite.'}</span> ${esc(opts[oi][2])}`}));
      if(ok&&qi<c.quiz.length-1&&!nextB){nextB=h('button',{class:'tbtn',onclick:()=>{cards[qi+1].hidden=false;cards[qi+1].querySelector('.qo').focus();nextB.remove()}},'Next question ›');if(cards[qi+1]&&cards[qi+1].hidden)card.append(nextB);else nextB=1}};
    opts.forEach((o,oi)=>{const b=h('button',{class:'qo',type:'button','data-ex':o[2]},o[0]);b.onclick=()=>{if(!tapped.includes(oi)){tapped.push(oi);STATE.quiz[c.id]=STATE.quiz[c.id]||[];STATE.quiz[c.id][qi]=tapped.slice();ST.set('quiz',STATE.quiz)}show(oi,b);upd()};card.append(b);if(tapped.includes(oi))setTimeout(()=>show(oi,b))});
    if(qi>0&&!(saved[qi-1]||[]).includes(c.quiz[qi-1].slice(2).findIndex(o=>o[1])))card.hidden=true;
    cards.push(card);host.append(card)});
  host.append(score);
  function upd(){const a=STATE.quiz[c.id]||[];let ans=0,first=0;c.quiz.forEach((q,i)=>{const r=q.slice(2).findIndex(o=>o[1]),t=a[i]||[];if(t.includes(r))ans++;if(t[0]===r)first++});
    score.textContent=ans===c.quiz.length?`Score: ${first} of ${c.quiz.length} right on the first try.`:'';const lb=$('.learn .btn-p');if(lb&&quizPassed(c)&&!isL(c.id)){lb.classList.add('pulse');lb.textContent="You've got this. Mark as learned"}}
  setTimeout(upd);}
function renderLearn(c,box){box.innerHTML='';const i=CI(c.id);
  if(isL(c.id)){const n=C[i+1];box.append(h('div',{class:'nx',html:n?`<b>Next up: ${esc(n.name)}.</b> ${esc(c.next)}`:`<b>${esc(c.next)}</b>`}));const row=h('div',{style:'display:flex;gap:8px;flex-wrap:wrap;align-items:center'});
    row.append(n?h('button',{class:'btn-p',onclick:()=>go(n.id)},'Start'):h('button',{class:'btn-p',onclick:()=>go('lab')},'Open the lab'),h('button',{class:'tbtn',onclick:()=>{setLearned(c.id,false);renderLearn(c,box)}},'Learned. Undo'));box.append(row)}
  else{const b=h('button',{class:'btn-p'+(quizPassed(c)?' pulse':'')},quizPassed(c)?"You've got this. Mark as learned":'Mark as learned');b.onclick=()=>{setLearned(c.id,true);renderLearn(c,box);toast('Learned: '+c.short)};box.append(b,h('div',{class:'nx'},'Tick it off when you could explain it to a friend.'))}}
/* ---------- stepper ---------- */
function goPart(k){k=clamp(k,0,6);const s=$('#p'+k);if(s)s.scrollIntoView({behavior:RM()?'auto':'smooth',block:'start'})}
function buildStepper(){const st=$('#stepper');st.innerHTML='';PSHORT.forEach((p,k)=>st.append(h('button',{class:'stp','data-k':k,'aria-label':PARTS[k],onclick:()=>goPart(k)},h('i'),h('span',{},p))));
  const ic=d=>`<svg class="ico" viewBox="0 0 24 24"><path d="${d}"/></svg>`;let curK=0;
  st.append(h('div',{class:'stm'},h('button',{class:'shbtn',id:'stPrev','aria-label':'Previous part',onclick:()=>goPart(curK-1),html:ic('M15 18l-6-6 6-6')}),
    h('div',{class:'stmid'},h('span',{id:'stpLbl'},'1 of 7 · '+PARTS[0]),h('span',{class:'stbar'},h('i',{id:'stbarI'}))),
    h('button',{class:'shbtn',id:'stNext','aria-label':'Next part',onclick:()=>goPart(curK+1),html:ic('M9 18l6-6-6-6')})));
  if(partIO)partIO.disconnect();const sb=$('#sbody');let cur=-1;$$('.stp',st).forEach((b,j)=>{if(j===0){b.setAttribute('aria-current','step');b.classList.add('seen')}});$('#stPrev').disabled=true;
  partIO=new IntersectionObserver(es=>{const vis=$$('.part',sb).filter(s=>{const r=s.getBoundingClientRect(),R=sb.getBoundingClientRect();return r.top<R.top+R.height*.45&&r.bottom>R.top+60});
    if(!vis.length)return;const k=+vis[vis.length-1].dataset.part;if(k===cur)return;cur=k;
    $$('.stp',st).forEach((b,j)=>{b.toggleAttribute('aria-current',j===k);if(j===k)b.setAttribute('aria-current','step');if(j<=k)b.classList.add('seen')});curK=k;$('#stpLbl').textContent=`${k+1} of 7 · ${PARTS[k]}`;$('#stbarI').style.width=((k+1)/7*100)+'%';$('#stPrev').disabled=k===0;$('#stNext').disabled=k===6;
    const sc=vis[vis.length-1].dataset.sc;if(sc&&STATE.userScene!==true)setScene(sc)},{root:sb,threshold:[0,.25,.5,1],rootMargin:'0px 0px -50% 0px'});
  $$('.part',sb).forEach(s=>partIO.observe(s));}
/* ---------- home ---------- */
function renderHome(sin){const nu=nextUp(),last=ST.get('last',null);
  const card=h('div',{class:'nextup'});
  if(!nu)card.innerHTML=`<div class="k">All 13 learned</div><h3>Try the lab, or go back to the knowledge tree.</h3>`;
  else{card.innerHTML=`<div class="k">${STATE.learned.length?'Welcome back. Next up':'Next up'}</div><h3>${esc(nu.name)}</h3><p>${esc(nu.mean)} About ${nu.min} min · ${LEVELS[nu.lvl]}.</p>`;
    const row=h('div',{style:'display:flex;gap:8px;flex-wrap:wrap'},h('button',{class:'btn-p',onclick:()=>go(nu.id)},'Start'));if(last&&last!==nu.id&&ROUTES.includes(last))row.append(h('button',{class:'btn-o',onclick:()=>go(last)},'Continue: '+(C[CI(last)]?C[CI(last)].short:last==='lab'?'Lab':'Analogies')));card.append(row)}
  if(!nu){const row=h('div',{style:'display:flex;gap:8px;flex-wrap:wrap'},h('button',{class:'btn-p',onclick:()=>go('lab')},'Open the lab'),h('a',{class:'btn-o',href:'../../knowledge-tree/index.html'},'Knowledge tree'));card.append(row)}
  sin.append(h('header',{class:'hero',html:`<div class="tag">Spinning blades · Module 5</div><h1>This ring of blades squeezes air by a third in the length of your forearm.</h1><p>It does it with one trick: change how fast the air swirls. <b>Try it:</b> drag the Air flow slider ${LAYOUT==='wide'?'under the model':'above'} and watch the gauge.</p>`}));
  sin.append(card);mountReveal();
  sin.append(h('div',{class:'h2s'},'Who are you today?'));const pr=h('div',{class:'prof',role:'radiogroup','aria-label':'Profile'});
  for(const [k,t] of [['new','New to this'],['student','Student'],['researcher','Researcher']]){pr.append(h('button',{class:'btn-o',role:'radio','aria-checked':STATE.prof===k,'aria-pressed':STATE.prof===k,onclick:()=>setProfile(k)},t))}sin.append(pr);
  sin.append(h('div',{class:'h2s',id:'ideas'},'The 13 ideas'));
  for(const [g,ids] of GROUPS){const research=g==='The frontier';const d=h('details',{class:'grp'});d.open=!(research&&STATE.prof==='new');
    d.append(h('summary',{html:`${esc(g)} <span class="c">${ids.filter(isL).length}/${ids.length}</span>${research&&STATE.prof==='new'?' <span class="c">· Show the research topics</span>':''}`}));
    for(const id of ids){const c=C[CI(id)],i=CI(id);d.append(h('button',{class:'row'+(isL(id)?' done':''),onclick:()=>go(id),html:`<span class="num">${isL(id)?'✓':i+1}</span><span class="nm">${esc(c.name)}</span><span class="mt">${lvChip(c.lvl)}<span>${c.min} min</span></span><span class="mn">${esc(c.mean)}</span><span class="lk">Think of it like: ${esc(c.like)}</span>`}))}
    sin.append(d)}
  const cg=h('div',{class:'cardgrid',style:'margin-top:18px'});
  cg.append(h('button',{class:'card',onclick:()=>go('lab'),html:'<span class="lv l3" style="align-self:flex-start">Hands-on</span><h3>Hands-on lab</h3><p>Build a compressor on paper: a meanline calculator, a map exercise and Python starter code.</p>'}));
  cg.append(h('button',{class:'card',onclick:()=>go('analogies'),html:'<span class="lv l1" style="align-self:flex-start">Everyday life</span><h3>Analogies</h3><p>42 everyday hooks, from running in the rain to a salad spinner, each linked to its idea.</p>'}));
  sin.append(cg,h('a',{class:'lnk',href:'../../knowledge-tree/index.html'},'‹ Back to the knowledge tree'));}
function setProfile(k){STATE.prof=k;STATE.level={new:2,student:4,researcher:5}[k];ST.set('prof',k);ST.set('level',STATE.level);updateLevelBtn();const y=$('#sbody').scrollTop;renderSheet();renderRail();$('#sbody').scrollTop=y}
function updateLevelBtn(){$('#lvlBtn .lt').textContent='Up to: '+LEVELS[STATE.level];$('#lvlBtn').setAttribute('aria-label','Level filter: up to '+LEVELS[STATE.level])}
/* ---------- analogies ---------- */
function renderAnalogies(sin){const LIM=(typeof ANALOGY_LIMITS!=='undefined'&&ANALOGY_LIMITS)||{};
  sin.append(h('div',{class:'an-hd',html:`<div class="eyeb">Everyday life first</div><h1 class="ctitle">Analogies</h1><p class="mean">Every hard idea here has a twin you have already felt. A great teacher also tells you where the twin stops being true, because that is where the real physics starts. Tap a card to open its idea.</p>`}));
  const groups=new Map();for(const a of ANALOGIES){const id=a[2].split(',')[0].trim();if(!groups.has(id))groups.set(id,[]);groups.get(id).push(a)}
  const ids=[...groups.keys()].sort((x,y)=>CI(x)-CI(y));
  const jump=h('nav',{class:'an-jump','aria-label':'Jump to an idea'});ids.forEach(id=>{const k=CI(id);jump.append(h('button',{type:'button',onclick:()=>{const t=document.getElementById('an-'+id);if(t)t.scrollIntoView({behavior:RM()?'auto':'smooth',block:'start'})},'aria-label':k>=0?`Idea ${k+1}, ${C[k].short}`:id},k>=0?String(k+1):id))});sin.append(jump);
  const crack='<svg class="an-ic" viewBox="0 0 20 20" aria-hidden="true"><path d="M2 10h6l-1.5 3M18 10h-6l1.5-3"/></svg>';
  for(const id of ids){const k=CI(id),cc=C[k],sec=h('section',{class:'an-g',id:'an-'+id,'aria-label':cc?`Idea ${k+1}: ${cc.name}`:id});
    sec.append(h('h2',{class:'an-gh',html:cc?`<span class="n">${k+1}</span>${esc(cc.name)}`:esc(id)}));const grid=h('div',{class:'an-grid'});
    for(const [i,a,c] of groups.get(id)){const lim=LIM[i]||'',also=c.split(',').slice(1).map(x=>x.trim()).filter(x=>CI(x)>=0);
      const card=h('a',{class:'an-card',href:'#'+id,'aria-label':`${i}. ${a}.${lim?' Where it breaks: '+lim:''} Open idea ${k+1}, ${cc?cc.short:id}.`});
      card.append(h('span',{class:'an-k'},i),h('span',{class:'an-hook'},a));
      if(lim)card.append(h('span',{class:'an-lim',html:`<span class="an-lk">${crack}Where it breaks</span>${esc(lim)}`}));
      card.append(h('span',{class:'an-go',html:`Open idea ${k+1} · ${esc(cc?cc.short:id)} <span aria-hidden="true">›</span>${also.length?`<span class="an-also">also ${also.map(x=>'idea '+(CI(x)+1)).join(', ')}</span>`:''}`}));
      grid.append(card)}
    sec.append(grid);sin.append(sec)}}
/* ---------- popovers ---------- */
function openPop(anchor,build){const p=$('#pop');p.innerHTML='';build(p);p.classList.add('on');const r=anchor.getBoundingClientRect(),W=$('#app').clientWidth;
  p.style.top=(r.bottom+8)+'px';p.style.left=clamp(r.right-p.offsetWidth,8,W-p.offsetWidth-8)+'px';STATE.popFrom=anchor;const f=p.querySelector('button');if(f)f.focus()}
function closePop(){const p=$('#pop');if(!p.classList.contains('on'))return;p.classList.remove('on');if(STATE.popFrom)STATE.popFrom.focus()}
function machinePop(p){const m=HERO.mode==='train'?'compressor':HERO.mode;p.append(h('h4',{},'Machine'));
  for(const [k,t] of [['compressor','Axial compressor stage'],['fan','Fan'],['centrifugal','Centrifugal impeller'],['turbine','Axial turbine stage']])p.append(h('button',{class:'rad',role:'radio','aria-checked':m===k,onclick:()=>{closePop();userTouch();setScene(modeScene(k),true)},html:`<span class="dot"></span>${t}`}));
  p.append(h('h4',{},'View'));for(const [k,t] of [['3d','3D'],['flat','Unwrapped (flat)']])p.append(h('button',{class:'rad',role:'radio','aria-checked':HERO.view===k,onclick:()=>{closePop();setView(k)},html:`<span class="dot"></span>${t}`}));
  if(m==='compressor'||m==='turbine'){p.append(h('h4',{},'Frame'));for(const [k,t] of [['ground','From the ground'],['rotor','Riding the rotor']])p.append(h('button',{class:'rad',role:'radio','aria-checked':HERO.frame===k,onclick:()=>{closePop();setHero({frame:k});if(S2.on)S2.redraw()},html:`<span class="dot"></span>${t}`}))}
  p.append(h('h4',{},'Motion'));p.append(h('button',{class:'rad',onclick:()=>{closePop();STATE.rmUser=false;setHero({motion:!HERO.motion})},html:`<span class="dot"></span>${HERO.motion?'Pause the motion':'Play the motion'}`}),h('button',{class:'rad',onclick:()=>{closePop();DECK.reset()},html:'<span class="dot"></span>Reset the stage'}))}
function updateMPill(){const t=$('#mpillT');if(!t)return;const n={compressor:'Compressor',train:'Compressor',fan:'Fan',centrifugal:'Centrifugal',turbine:'Turbine'}[HERO.mode];t.textContent=`${n} · ${HERO.view==='3d'?'3D':'Flat'}`}
function levelPop(p){p.append(h('h4',{},'Show me ideas up to'));for(let l=1;l<=5;l++){p.append(h('button',{class:'rad',role:'radio','aria-checked':STATE.level===l,onclick:()=>{STATE.level=l;ST.set('level',l);updateLevelBtn();closePop();renderSheet();renderRail()},html:`<span class="dot"></span>${l} ${LEVELS[l]}`}))}
  p.append(h('h4',{},'Or pick a profile'));for(const [k,t] of [['new','New to this'],['student','Student'],['researcher','Researcher']])p.append(h('button',{class:'rad',role:'radio','aria-checked':STATE.prof===k,onclick:()=>{closePop();setProfile(k)},html:`<span class="dot"></span>${t}`}))}
function progPop(p){p.append(h('h4',{},`${STATE.learned.length} of 13 learned`));C.forEach((c,i)=>p.append(h('button',{class:'rad',onclick:()=>{closePop();go(c.id)},html:`<span class="dot" style="${isL(c.id)?'background:var(--c-ok);border-color:var(--c-ok)':''}"></span>${i+1}. ${esc(c.short)}`})));
  p.append(h('button',{class:'rad',onclick:()=>{closePop();go('lab')},html:'<span class="dot"></span>Hands-on lab'}),h('button',{class:'rad',onclick:()=>{closePop();go('analogies')},html:'<span class="dot"></span>Analogies'}))}
/* ---------- widget kit ---------- */
const PRED={};
const WID={reg:{},live:[],create(el){const id=el.dataset.w,f=WID.reg[id];if(!f||el.dataset.on)return;el.dataset.on=1;try{const w=f(el)||{};w.el=el;WID.live.push(w)}catch(e){console.warn('widget',id,e);el.innerHTML='<p class="note">This widget could not start on this device.</p>'}},
 destroyAll(){for(const w of WID.live){try{w.destroy&&w.destroy()}catch(e){}}WID.live=[];TICKS.clear();if(mountIO)mountIO.disconnect()}};
const TICKS=new Set();
function mountWidgets(root){if(!mountIO)mountIO=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){mountIO.unobserve(e.target);WID.create(e.target)}},{root:$('#sbody'),rootMargin:'600px 0px'});
  $$('.wmount',root).forEach(el=>{if(typeof IntersectionObserver==='undefined')WID.create(el);else mountIO.observe(el)})}
function frame(el,o){el.className='wdg wmount';el.innerHTML='';const id=el.dataset.w;
  const head=h('div',{class:'wt'},h('h3',{},o.title));const fr={el,id};el.append(head);
  if(o.job)el.append(h('p',{class:'job',html:'<b>Your job:</b> '+inl(o.job)}));
  if(o.predict&&PRED[id]==null){const [q,opts,right]=o.predict,pb=h('div',{class:'pred'},h('div',{class:'k'},'Predict first'),h('p',{class:'q'},q));const os=h('div',{class:'os'});
    opts.forEach((t,i)=>os.append(h('button',{class:'btn-o',onclick:()=>{PRED[id]=i;pb.innerHTML='';pb.append(h('p',{class:'said'},`You predicted "${t}". Let's see.`));el.classList.remove('locked');fr.onPred&&fr.onPred(i)}},t)));
    pb.append(os);el.append(pb);el.classList.add('locked');}
  else if(o.predict){el.append(h('div',{class:'pred'},h('p',{class:'said'},`You predicted "${o.predict[1][PRED[id]]}".`)))}
  fr.vis=h('div',{class:'vis'});fr.ro=h('div',{class:'ro','aria-live':'polite'});fr.ctl=h('div',{class:'ctl'});fr.res=h('div',{class:'res','aria-live':'polite'});fr.foot=h('div',{class:'foot'});
  el.append(fr.vis,fr.ro,fr.ctl,fr.res,fr.foot);if(o.cap)el.append(h('p',{class:'cap'},o.cap));
  fr.W=()=>Math.max(260,Math.floor(fr.vis.clientWidth||el.clientWidth-32));
  fr.aha=(txt,ok)=>{const p=o.predict&&PRED[id]!=null?(PRED[id]===o.predict[2]?'Your prediction was right. ':`You predicted "${o.predict[1][PRED[id]]}". Here is what happened: `):'';fr.res.innerHTML=esc(p)+inl(txt);fr.res.className='res on'+(ok===false?'':' ok')};
  fr.unaha=()=>{fr.res.className='res'};
  fr.reset=fn=>{fr.foot.prepend(h('button',{class:'tbtn',type:'button',onclick:fn},'Reset'))};
  fr.chips=list=>{fr.ro.innerHTML='';for(const c of list){if(!c)continue;const [l,v,s]=c;fr.ro.append(h('span',{class:'chip'+(s?' '+s:''),html:(l?`<span class="l">${esc(l)}</span>`:'')+inl(v)}))}};
  fr.tick=fn=>{const t={fn,vis:false};const io=new IntersectionObserver(es=>{t.vis=es[es.length-1].isIntersecting},{root:$('#sbody')});io.observe(el);TICKS.add(t);const d=fr.destroy;fr.destroy=()=>{d&&d();io.disconnect();TICKS.delete(t)};return t};
  fr.ro_=new ResizeObserver(()=>{if(fr.onResize){const w=fr.W();if(w!==fr._w){fr._w=w;fr.onResize(w)}}});fr.ro_.observe(fr.vis);fr.destroy=()=>fr.ro_.disconnect();
  return fr;}
function slider(parent,o){const w=h('label',{class:'sl'}),lr=h('span',{class:'lr'},h('span',{class:'ln'},o.ls&&LAYOUT==='pane'?o.ls:o.l),h('span',{class:'v'})),inp=h('input',{type:'range',min:o.min,max:o.max,step:o.step||1,value:o.v,'aria-label':o.l});
  w.append(lr,inp);parent.append(w);const v=lr.lastChild;
  const show=()=>{const x=+inp.value,t=o.fs&&LAYOUT!=='wide'?o.fs(x):o.f?o.f(x):String(x);v.innerHTML=inl(t);inp.setAttribute('aria-valuetext',o.at?o.at(x):t.replace(/\[\[|\]\]|~|\^/g,''));inp.style.setProperty('--p',((x-o.min)/(o.max-o.min)*100)+'%')};
  inp.addEventListener('input',()=>{show();o.on&&o.on(+inp.value)});show();
  return {el:w,inp,get:()=>+inp.value,set(x,fire){inp.value=x;show();if(fire&&o.on)o.on(+inp.value)},show}}
function seg(parent,o){const w=h('div',{}),g=h('div',{class:'seg',role:'group','aria-label':o.l});if(o.l&&!o.hideL)w.append(h('span',{class:'segl'},o.l));w.append(g);parent.append(w);let val=o.v;
  const bs=o.opts.map((t,i)=>{const b=h('button',{type:'button','aria-pressed':i===val},t);b.onclick=()=>{set(i);o.on&&o.on(i)};g.append(b);return b});
  function set(i){val=i;bs.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))}return {el:w,get:()=>val,set}}
function swc(parent,o){const l=h('label',{class:'sw'}),i=h('input',{type:'checkbox',role:'switch'});i.checked=!!o.v;l.append(i,h('span',{},o.l));parent.append(l);i.onchange=()=>o.on&&o.on(i.checked);return {el:l,get:()=>i.checked,set:v=>{i.checked=v}}}
/* chart helper: pixel-true SVG (1 unit = 1 css px) so text is never scaled below 14 px */
function chart(svg,o){svg.innerHTML='';const W=o.W,H=o.H,p=Object.assign({l:52,r:14,t:14,b:46},o.pad||{});if(o.yl)p.t=Math.max(p.t,38);svg.setAttribute('width',W);svg.setAttribute('height',H);svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  const X=x=>p.l+(x-o.x0)/(o.x1-o.x0)*(W-p.l-p.r),Y=y=>H-p.b-(y-o.y0)/(o.y1-o.y0)*(H-p.t-p.b);const g=sv('g',{class:'ax'},svg);
  sv('path',{d:`M${p.l} ${p.t}V${H-p.b}H${W-p.r}`,fill:'none'},g);
  for(const x of o.xt||[]){sv('line',{x1:X(x),x2:X(x),y1:H-p.b,y2:H-p.b+5},g);svt(g,X(x),H-p.b+20,o.xf?o.xf(x):x,{'text-anchor':'middle'})}
  for(const y of o.yt||[]){sv('line',{x1:p.l-5,x2:p.l,y1:Y(y),y2:Y(y)},g);svt(g,p.l-8,Y(y)+5,o.yf?o.yf(y):y,{'text-anchor':'end'})}
  if(o.xl)svt(g,(p.l+W-p.r)/2,H-6,o.xl,{'text-anchor':'middle',class:'at'});if(o.yl)svt(g,Math.max(2,p.l-44),p.t-20,o.yl,{class:'at','text-anchor':'start',transform:null});
  return {X,Y,p,W,H,ix:px=>o.x0+(px-p.l)/(W-p.l-p.r)*(o.x1-o.x0),iy:py=>o.y0+(H-p.b-py)/(H-p.t-p.b)*(o.y1-o.y0)}}
const line=(svg,pts,a)=>sv('path',Object.assign({d:'M'+pts.map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join('L'),fill:'none'},a),svg);
/* arrow in SVG */
function arrow(g,x1,y1,x2,y2,col,a){a=a||{};const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,hl=Math.min(10,L*.4),hw=hl*.5;
  sv('line',{x1,y1,x2:x2-ux*hl*.8,y2:y2-uy*hl*.8,stroke:col,'stroke-width':a.w||2.4,'stroke-dasharray':a.dash||null,'stroke-linecap':'round'},g);
  sv('path',{d:`M${x2} ${y2}L${x2-ux*hl-uy*hw} ${y2-uy*hl+ux*hw}L${x2-ux*hl+uy*hw} ${y2-uy*hl-ux*hw}Z`,fill:col},g);
  if(a.label){const nx=-uy,ny=ux,o=a.off==null?14:a.off;svt(g,x2+ux*4+nx*o*(a.side||1),y2+uy*4+ny*o*(a.side||1)+5,a.label,{fill:a.lc||col,class:'mono','text-anchor':'middle','font-size':14,'paint-order':'stroke',stroke:a.halo||'none','stroke-width':a.halo?4:0})}}
/* theme-aware colours for widgets on the sheet */
function cssv(n){return getComputedStyle(document.documentElement).getPropertyValue(n).trim()||'#888'}
function COL(){return {ink:cssv('--s-ink'),ink2:cssv('--s-ink-2'),ink3:cssv('--s-ink-3'),line:cssv('--s-line'),tile:cssv('--tile'),surf:cssv('--surface'),cold:cssv('--c-cold'),acc:cssv('--c-acc'),metal:cssv('--c-metal'),warm:cssv('--c-warm'),ok:cssv('--c-ok'),warn:cssv('--c-warn'),bad:cssv('--c-bad'),sheet:cssv('--sheet')}}
