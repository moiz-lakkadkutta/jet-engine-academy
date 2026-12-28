/* c4 · the opening. The player is kit/fun/open.js. Facts: Smithsonian, "Rutan Voyager" (airandspace.si.edu): Edwards, 14 December 1986, 8:01 a.m., to 23 December, 8:05;
   3,181 kg of fuel, 72.3 % of its weight; 48 left; 17 tanks; sizes; tips that bend up in flight; winglets lost after take-off. Ours: where each tank lies, and the
   route between the places it names. No person's name, no hint at the answer, no comparison with ESN 011. */
(function () {
'use strict';
const { lin,svg,ACROSS }=window.JetOpen.draw,r1=v=>+v.toFixed(1),{ sin,cos,hypot,min,max,abs }=Math,D=Math.PI/180;
const wide='x="-900" width="2200"',c=n=>`fill="var(--jo-${n})"`, u=n=>`fill="url(#jo-${n})"`,range=(n,f)=>Array.from({ length: n }, (_,i)=>f(i)),xy=p=>p.map(q=>`${r1(q[0])} ${r1(q[1])}`).join('L'),poly=(p,a)=>`<path d="M${xy(p)}Z" ${a}/>`;
/* a gradient: per cent, colour, how solid; round with a centre (cx) */
const G=(id,s,a)=>lin(id,s.split(' ').map(q=>q.split(',')).map(([o,n,p])=>[o + '%',n,p]),a).replace(/linear/g,/^c/.test(a) ? 'radial' : 'linear'),MID='cx=".5"',LIT='cx=".34" cy=".28" r=".85"';
const big='text-anchor="middle" style="font-size:22px"',ask=(k,x,y)=>`<g class="o-on k-${k}"><circle cx="${x}" cy="${y}" r="29" ${c('paper')}/><text class="w" x="${x}" y="${y+14}" text-anchor="middle" style="font:400 42px var(--f-serif)">?</text></g>`;

/* a camera: metres in (x to the nose, y to the left wing, z up), the drawing's units out */
const camera=(az,el,d,F,cx,cy)=>{ const a=az*D,e=el*D,P=(x,y,z=0)=>{ const k=F/(d-(x*cos(a)+y*sin(a))*cos(e)-z*sin(e)); return [cx+k*(y*cos(a)-x*sin(a)),cy-k*(z*cos(e)-sin(e)*(x*cos(a)+y*sin(a))),k]; };
  P.far=[cx+F*Math.tan(a)/cos(e),cy-F*Math.tan(e)]; P.near=y=>(d-1.5-y*cos(e)*sin(a))/cos(e)/cos(a); return P; };

/* the aircraft. bend: of the tips, up (m); o: tips (winglets), top (from above, with its tanks), still (propellers) */
let ids=0;
const plane=(P,bend,o={})=>{ let defs='';
  const b=y=>2+bend*(y/16.5)**2,lead=v=>-.7-v*.035,trail=v=>-2.2+v*.025;
  const tube=(y,x0,x1,R,f)=>{ const s=range(25,i=>{ const t=i/24,q=P(x0+(x1-x0)*t,y,1.5); return [q[0],q[1],q[2]*R*f(t)]; }),dx=s[24][0]-s[0][0],dy=s[24][1]-s[0][1],h=hypot(dx,dy)*Math.sign(dx),id=`jo-p${ids++}`;
    const off=k=>([x,y,w])=>[r1(x+dy/h*w*k),r1(y-dx/h*w*k)],[p,q]=[1,-1].map(k=>off(k)([s[12][0],s[12][1],P(0,y)[2]*R]));
    defs += `<linearGradient id="${id}" href="#jo-hull" gradientUnits="userSpaceOnUse" x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"/>`; return poly([...s.map(off(1)),...s.reverse().map(off(-1))],`fill="url(#${id})"`); };
  const wing=(Y,l,t,z,th)=>[-1,1].map(s=>{ const e=(f,dx,dz)=>range(13,i=>{ const v=Y*i/12; return P(f(v)-dx,s*v,z(v)-dz*(1-i/24)); }),L=e(l,0,0); return poly([...L,...e(t,0,0).reverse()],u('skin'))+poly([...L,...e(l,.1,th).reverse()],c('metal-3')); }).join('');
  const prop=x=>{ const [u,v]=P(x,0,1.5),[a,b]=P(x,1,1.5),[d,e]=P(x,0,2.5); return `<g transform="matrix(${[a-u,b-v,d-u,e-v,u,v].map(r1)})">${o.still ? '' : `<circle r=".95" ${c('metal-1')} opacity=".2"/>`}<path class="${o.still ? '' : 'spin'}" d="M-.95-.05Q0-.16 .95 .05Q0 .16-.95-.05Z" ${c('metal-4')}/><circle r=".17" ${c('metal-2')}/></g>`; };
  const fin=y=>poly([P(-4.3,y,1.6),P(-5.1,y,3.3),P(-5.6,y,3.3),P(-5.6,y,.8),P(-5,y,.85)],u('hull') + ' class="edge"');
  const leg=(x,y)=>{ const a=P(x,y,1.3),[u,v,k]=P(x,y,.28); return o.top ? '' : `<path d="M${xy([a,[u,v]])}" stroke="var(--jo-metal-2)" stroke-width="${r1(k*.12)}"/><ellipse cx="${r1(u)}" cy="${r1(v)}" rx="${r1(k*.2)}" ry="${r1(k*.28)}" ${c('top')} class="edge"/>`; };
  const tip=s=>o.tips ? poly([[lead(16.5),0],[trail(16.5),0],[trail(16.5),1],[trail(16.5)+.35,1]].map(([x,z])=>P(x,s*(16.5+z*.3),b(16.5)+z)),u('skin') + ' class="edge"') : '';
  const tank=(...p)=>poly(p,'class="tank"')+poly(p,'class="fuel"'),deck=(y,u,v,w,z=1.9)=>tank(P(u,y-w,z),P(u,y+w,z),P(v,y+w,z),P(v,y-w,z));
  const tanks=()=>[1,-1].map(s=>[[.9,3],[3.1,4.4],[5.4,8.7],[8.9,12.2],[12.4,15.7]].map(([u,v])=>tank(P(lead(u)-.22,s*u,2),P(lead(v)-.2,s*v,2),P(trail(v)+.2,s*v,2),P(trail(u)+.25,s*u,2))).join('')+deck(s*4.9,2.8,1.3,.25)+deck(s*4.9,1.1,-.6,.27)+deck(s*4.9,-2.5,-3.9,.17,1.8)).join('')+deck(0,.9,-.5,.36,2.1);
  const boom=t=>max(.02,min(1,(t/.2)**.55,1.55-t*1.25)),w=P(1.75,-.25,2);
  const out=`${fin(-4.9)}${fin(4.9)}${prop(-3.95)}${leg(-1.2,-4.9)}${leg(2.2,0)}${tube(-4.9,3.6,-5.3,.4,boom)}${leg(-1.2,4.9)}${tube(0,3.75,-3.95,.62,t=>min(1,(t/.16)**.5,((1-t)/.3)**.7))}<ellipse cx="${r1(w[0])}" cy="${r1(w[1])}" rx="${r1(w[2]*.42)}" ry="${r1(w[2]*.3)}" ${u('pane')}/>${tube(4.9,3.6,-5.3,.4,boom)}${wing(16.5,lead,trail,b,.2)}${tip(-1)}${tip(1)}${wing(4.9,v=>2.9-v*.02,v=>1.95+v*.04,()=>1.95,.13)}${o.top ? tanks() : ''}${prop(3.85)}${tube(0,4.25,3.75,.2,t=>t**.6)}`;
  return `<defs>${defs}</defs>${out}`; };
const shade=P=>[[[-.7,0],[-1.3,16.5],[-1.8,16.5],[-2.2,0],[-1.8,-16.5],[-1.3,-16.5]],...[0,-4.9,4.9].map(v=>[[4,v],[3,v+.5],[-5,v+.2],[-5,v-.2],[3,v-.5]]),[[2.9,4.9],[2.1,4.9],[2.1,-4.9],[2.9,-4.9]]].map(p=>poly(p.map(([u,v])=>P(u-1,v+1.2)),c('top') + ' opacity=".5"')).join('');

const ridge=(y,h,s,k)=>`<path d="M-900 ${y}${range(89,i=>`L${-900+i*25} ${r1(y-h*(.5+.3*sin(i*.8+s)+.2*sin(i*1.9+s)))}`).join('')}V${y}Z" ${c(k)}/>`;
const desert=(P,sun)=>{ const h=r1(P.far[1]),run=(a,e,k)=>poly([P(-1500,a),P(P.near(a),a),P(P.near(e),e),P(-1500,e)],k),line=c('text') + ' opacity=".7"';
  return `<rect ${wide} y="${h-700}" height="702" ${u('sky')}/><g transform="translate(${sun} ${h-24})"><circle r="120" ${u('ray')}/><circle r="10" ${c('text')}/></g>${ridge(h+1,30,1,'hill1')}${ridge(h+1,14,4,'hill2')}<rect ${wide} y="${h}" height="900" ${u('sand')}/>
${run(-40,40,u('road'))}${run(-38.6,-38,line)}${run(38,38.6,line)}${range(16,i=>{ const x=16-i*24; return poly([P(x,-.45),P(x-12,-.45),P(x-12,.45),P(x,.45)],line); }).join('')}`; };
const strip=(P,k,date,craft)=>`<g class="cut">${desert(P,322)}<g class="${k}" style="transform-origin:${P.far.map(r1).join('px ')}px">${shade(P)}<g class="${k}2">${craft}</g></g></g><text x="200" y="20" ${big}>${date} December 1986</text>`;
const RC=camera(48,12,36,552,119,222);
const ROLL =svg('roll','A desert in the morning, 14 December 1986. A white aircraft rolls down a runway. Its wing is very long and thin. It has a slim body with a propeller at each end, and a long boom on each side.',
  `<defs><clipPath id="jo-cut"><rect width="400" height="340" rx="16" style="visibility:visible"/></clipPath>${G('sky','0,top 62,top 86,high 96,rose 100,gold')}${G('ray','0,text,.9 16,sun,.6 50,sun,.2 100,sun,0',MID)}${G('sand','0,sand1 12,sand2 40,top')}${G('road','0,metal-3 35,road 100,top','gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="110" y2="430"')}${G('hull','0,text 30,metal-1 62,metal-2 100,metal-4')}${G('skin','0,text 100,metal-1',ACROSS)}${G('pane','0,text 40,cool 100,top')}</defs>${strip(RC,'roll',14,plane(RC,-1,{ tips: 1 }))}`);
const DOWN =svg('land','The same runway, 23 December 1986. The aircraft comes down and its wheels touch the ground.', strip(RC, 'down', 23, plane(RC, 1.2)));

/* tanks and bar, to scale: 72.3 %, then 48 of 3,181 kg */
const TC=camera(140,47,40,545,223,112),BW=344,FUEL=r1(BW*.723);
const TANKS =svg('tanks','The aircraft from above. Seventeen tanks in its wing, booms and body fill with golden fuel. A bar shows its weight: almost three of four quarters are fuel. At the end of the flight only 48 kilograms are left.',
  `<defs>${G('gold2','0,pale 45,sun 100,deep')}</defs>${plane(TC,0,{ top: 1,still: 1 })}<g transform="translate(28 288)"><text class="full" y="-10">its weight at the start</text><text class="o-on k-left" y="-10" style="font-size:22px">48 kg of fuel left</text>
<rect width="${BW}" height="34" ${c('top')} class="edge"/><rect x="${FUEL}" width="${r1(BW-FUEL)}" height="34" ${c('metal-1')}/><rect class="gold" width="${FUEL}" height="34" ${u('gold2')}/><path d="M${range(5,i=>`${BW/4*i} 39v7`).join('M')}" stroke="var(--jo-text)" stroke-width="2"/><g class="full"><text class="w o-on k-fill" x="${FUEL/2}" y="23" text-anchor="middle">fuel</text></g><text class="w" x="${(FUEL+BW)/2}" y="23" text-anchor="middle">the rest</text></g>`);

/* the Earth turns under the aircraft, once round. LAND, a point: longitude + 180 in base 36, then a sign for the latitude, 2 degrees a step from "(" */
const LAND='0ev0oy1gx2dx2qw2es2gr2qq2so2ur2vt32t38s3go36n3bl32k2yi2wg2re2sb2pd2id2bc2b`2e^2h_2l`2k]2p]2pZ2uZ2sY2m[2e]23_1zb1ue1ya1td1qf1ki1km1bq0yt0mr0fs 2uY30[3aZ3lW3mU41R3xN3vJ3oH3iD3aB36>33:2y<2zB32K2wN2rS2uV 4ug5ah5bf5ke5xe67[6f[65T64N5zJ5wG5qD5iD5cM5dR59W4wX4nZ4j]4ka4re 4rh4rk4zk4wm54o59r56s56t5fx5sy64w6jx78z7w|8my9gxa0w9yu9js9iq9do9cr8ys8rp8wn8ki8lg8ig8gi8ai8ee89a80`81[7xZ7s]7wV7qZ7m^7g`78]75Y70_6ub6lb6ed6ka6n`6g]67]5zc60g5rh5ni5lh5jj5dl5ii5gh59k53j4yh 86J8eL8mO8sO8wM8yP92L99H96C8wB8nE87D 8me8sf8wg8yk91k8xh8wg 4vn51o4yr4vr 68I6eN6bI 81V89Y8aV87S 7nX7yS86Q7xR 8nU8xT96P8vQ 9tD9yB9o> 8c^8iY8eY 2o`2x_2u` 2z|464gz3wv3rs3jv'.split(' ').map(s=>{ const a=s.match(/.../g).map(q=>[parseInt(q.slice(0,2),36)-180,q.charCodeAt(2)*2-170]); return a.flatMap(([x,y],i)=>{ const [u,v]=a[(i+1) % a.length],n=Math.ceil(hypot(u-x,v-y)/6); return range(n,k=>[x+(u-x)*k/n,y+(v-y)*k/n]); }); });
/* degrees flown to the west, latitude: California, the Pacific, Africa, the Atlantic near Brazil, the Caribbean, California */
const WAY=[[0,35],[22,24],[42,15],[82,10],[142,7],[200,0],[232,2],[274,-1],[292,7],[309,14],[322,13],[330,12],[346,18],[355,26],[360,35]];
const lat=l=>{ const i=max(1,WAY.findIndex(w=>w[0] >= l)),[a,p]=WAY[i-1],[e,q]=WAY[i]; return p+(q-p)*(l-a)/(e-a); };
const at=l=>{ const w=min(6,l,360-l); return [-118-l,(lat(l-w)+lat(l)+lat(l+w))/3]; };
const earth=u=>{ const l=u*360,here=at(l),on=([x,f])=>{ const a=(x-here[0])*D,p=f*D,s=sin(12*D),k=cos(12*D),z=s*sin(p)+k*cos(p)*cos(a),X=cos(p)*sin(a),Y=k*sin(p)-s*cos(p)*cos(a),h=128/(z<0 ? hypot(X,Y) : 1); return [200+X*h,168-Y*h,z]; };
  const way=[...range(Math.floor(l/2)+1,i=>at(i*2)),here].map(on),p=on(here),q=on(at(max(0,l-4))),n=on(at(min(360,l+4))),home=on([-118,35]);
  return { land: LAND.map(r=>r.map(on)).filter(r=>r.some(v=>v[2] > 0)).map(r=>`M${xy(r)}Z`).join(''),way: way.map((v,i)=>v[2] > 0 ? (i && way[i-1][2] > 0 ? 'L' : 'M')+xy([v]) : '').join(''),craft: `translate(${xy([p])}) rotate(${r1(Math.atan2(q[1]-n[1],q[0]-n[0])/D)})`,home: `translate(${xy([home])}) scale(${+(home[2] > .3)})` }; };
const Z=earth(1),ball=k=>`<circle cx="200" cy="168" r="128" ${u(k)}/>`,line=(k,w)=>`<path class="way pen" d="${Z.way}" stroke="var(--jo-${k})" stroke-width="${w}"/>`;
const GLOBE =svg('globe','The Earth. The aircraft flies west from California and draws a golden line: over the Pacific, Africa, the Atlantic near Brazil and the Caribbean, back to California.',
  `<defs>${G('air','80,cool,.55 100,cool,0',MID)}${G('sea','0,sea 60,high 100,top',LIT)}${G('night','0,text,.18 45,top,0 100,top,.8',LIT)}</defs><g class="cut" ${c('text')}>${range(90,i=>`<circle cx="${r1((i*.7549+.13) % 1*1000-300)}" cy="${r1((i*.5698+.4) % 1*480-70)}" r="${[1,1.4,.7,1.7,.8][i % 5]}" opacity=".7"/>`).join('')}</g>
<circle cx="200" cy="168" r="145" ${u('air')}/>${ball('sea')}<path class="land" d="${Z.land}" ${c('land')}/>${ball('night')}${line('top',7)}${line('sun',3.5)}<g class="home" transform="${Z.home}"><circle r="6" ${c('text')} class="edge"/><text x="14" y="-24">California</text></g>
<g class="craft" transform="${Z.craft}">${[['top',6],['text',2.8]].map(([k,w])=>`<path class="pen" d="M2-36L0 0L2 36M-7-9V9M-10 0H6M-9-9H9M-9 9H9" stroke="var(--jo-${k})" stroke-width="${w}"/>`).join('')}</g><path class="clock"/>`);
/* a CSS animation is its clock, so Pause holds it; without one (reduced motion) the round is finished */
document.addEventListener('animationstart',e=>{ if (e.animationName !== 'jo-round') return; const a=e.target.getAnimations()[0],q=(k,n,v)=>e.target.ownerSVGElement.querySelectorAll(k).forEach(x=>x.setAttribute(n,v));
  const draw=()=>{ const p=a.effect.getComputedTiming().progress,z=earth(p ?? 1); for (const k in z) q('.' + k,/^(land|way)$/.test(k) ? 'd' : 'transform',z[k]); if (p<1 && p != null) requestAnimationFrame(draw); }; draw(); });

const SC=camera(50,8,26,660,196,224),man=(x,y,arm)=>{ const [a,b,k]=SC(x,y); return `<g transform="translate(${r1(a)} ${r1(b)}) scale(${r1(k/5.7)/10})"><path d="M-6 2L70 14L84 8L6-2Z" ${c('top')} opacity=".5"/>${[['pale',-1.6],['suit',0]].map(([k,d])=>`<path class="pen" transform="translate(${d})" d="M-4-50L-7-1M4-50L8-1M-5-78L-4-52H4L6-78Z${arm}M0-93V-92" stroke="var(--jo-${k})" stroke-width="9.5"/>`).join('')}</g>`; };
const SAFE =svg('safe','The aircraft stands still on the runway. Both pilots stand beside it, and one lifts an arm.',
  `<g class="cut">${desert(SC,60)}${shade(SC)}${plane(SC,0,{ still: 1 })}</g><g class="o-on k-both">${man(7.6,.6,'M-8-76L-20-90L-17-108M8-76L15-60L13-46')}${man(7.4,2.6,'M-9-76L-24-64L-11-52M9-76L17-60L16-44')}</g>`);

const COST =svg('cost','A drop of golden fuel, a big arrow for a push, and a question mark between them.',
  `<defs>${G('drop','0,pale 50,sun 100,deep','cx=".36" cy=".62" r=".7"')}</defs><g class="bob"><path d="M88 82C102 120 138 146 138 184A50 50 0 0 1 38 184C38 146 74 120 88 82Z" ${u('drop')}/><path d="M52 188C54 210 66 222 82 225M70 150L65 164" class="pen" stroke="var(--jo-text)" stroke-width="6" opacity=".7"/></g><path d="M250 162H314V128L382 184L314 240V206H250Z" ${u('skin')} class="edge"/>
<text x="88" y="286" ${big}>fuel</text><text x="312" y="286" ${big}>push</text>${ask('ask',194,184)}`);
const E = window.C4_ENGINE,ESN =svg('esn','ESN 011, the course’s big airliner engine, cut open, and a question mark beside it.', `<image href="${E.src}" x="2" y="22" width="396" height="${r1(396 * E.h / E.w)}"/><text x="318" y="42" ${big}>ESN 011</text>${ask('ours', 334, 286)}`);

/* the one table of times; a recording brings its own */
const LINES=[
  { t: 0, scene: 'roll', say: 'This really happened, in 1986. A strange aircraft rolls down a runway in California.', moves: { roll: 4.59 } },
  { t: 7.23, scene: 'tanks', say: 'Almost three quarters of its weight... is fuel!', moves: { fill: 0.43 } },
  { t: 10.66, scene: 'globe', say: 'And it flies all the way around the world, without one stop.', moves: { round: 0.25 } },
  { t: 14.74, scene: 'land', say: 'Nine days later, it lands where it began.', moves: { down: 1 } },
  { t: 17.4, scene: 'safe', say: 'Both pilots are safe.', moves: { both: 0 } },
  { t: 19.64, scene: 'tanks', say: 'Only 48 kilograms of fuel are left!', moves: { left: 0.36 } },
  { t: 22.89, scene: 'cost', say: 'So how much fuel does a push cost?', moves: { ask: 0.5 } },
  { t: 25.86, scene: 'esn', say: 'Let’s ask our own engine, ESN 011.', moves: { ours: 0.43 } }];

const mix=s=>s.split(' ').map(m=>{ const [n,a,p,b]=m.split(','); return `--jo-${n}:color-mix(in srgb,var(--jo-${a}) ${p}%,var(--jo-${b}))`; }).join(';');
const CSS = `.jo{${mix('rose,tail,50,high gold,sun,74,tail hill1,high,60,rose brown,tail,50,metal-4 hill2,brown,55,top sand1,gold,62,metal-3 sand2,brown,62,metal-3 road,metal-3,50,top pale,sun,45,text deep,sun,62,tail sea,cold,45,high land,ok,38,metal-3 suit,high,35,top dusk,high,55,top')};--jo-back:var(--jo-top)}
.jo:is([data-scene=tanks],[data-scene=cost],[data-scene=esn]){--jo-back:linear-gradient(var(--jo-top),var(--jo-dusk) 52%,var(--jo-top))}
.jo .pen{fill:none;stroke-linecap:round;stroke-linejoin:round}.jo .edge{stroke:var(--jo-metal-3);stroke-width:.8}.jo .spin{animation:jo-spin .32s linear infinite}.jo .roll2{animation:jo-hum .24s ease-in-out infinite alternate}
.jo :is(.roll,.down,.down2,.fuel,.gold){transition:transform 1.4s ease-out}.jo .roll{transition:transform 2.6s cubic-bezier(.35,0,.7,1);transform:scale(.72)}.jo .down{transform:scale(.7)}.jo .down2{transform:translateY(-52px)}
.jo .tank{fill:var(--jo-top);fill-opacity:.82}.jo .fuel{fill:url(#jo-gold2);transform-box:fill-box;transform-origin:50% 50%;transform:scale(0)}.jo .gold{transform:scaleX(0)}
.m-roll .roll,.m-down :is(.down,.down2),.m-fill :is(.fuel,.gold){transform:none}.m-left .fuel{transform:scale(.123)}.m-left .gold{transform:scaleX(.0151)}.m-left .full{opacity:0}
.m-round .clock{animation:jo-round 3.6s cubic-bezier(.3,0,.6,1) both}
@keyframes jo-spin{to{transform:rotate(360deg)}}@keyframes jo-hum{from{transform:translateY(-.5px)}to{transform:translateY(.5px)}}@keyframes jo-round{to{opacity:.9}}
@media (max-height:480px) and (min-width:560px){.jo .cut{clip-path:url(#jo-cut)}}`;

window.JetOpen.make({ id: 'c4', lines: LINES, end: 28.79, css: CSS, voice: () => window.C4_OPEN_VOICE, safe: { from: 2, to: 3, text: 'Both pilots came home safe.' },
  scenes: { roll: ROLL,tanks: TANKS,globe: GLOBE,land: DOWN,safe: SAFE,cost: COST,esn: ESN },
  card: { title: 'Meet ESN 011', who: 'This is ESN 011, the airliner engine you help to build and test in this course.',
    can: 'At the end you can work out how much fuel an engine burns for its push, how much push it gets from its air, and the fuel for a whole flight. Then you choose an engine that keeps to an airline’s fuel limit.' } });
})();
