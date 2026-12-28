/* t2 · "Try to keep it all": a heat engine in 3D, with entropy as balls that can be counted (window.T2Keep3D). A panel over the Watch (kit/fun/view3d.js), in two forms:
     keep    step 6, after its line: 20 pieces of heat come in and bring 5 balls. The learner says how much of the heat to take as work. Work takes no ball along, and
             every ball needs some heat to ride out on. Too much work: balls stay behind, pile up, and the engine stops. A colder cold side: a ball needs less.
     temps   step 9, when the questions of 7 and 8 are over: two temperatures. Of every 100 parts of heat, how many must leave, even from a perfect engine?
   Never at a step that asks (2, 3, 5, 7, 8, 12, 13). Form keep shows no temperature and no formula, because steps 7 and 8 ask for them; its pieces, balls and cold sides
   are made up, and the panel says so. In form temps the hot side starts at 800 K and nothing is said about a boiler, so it does not solve the Do. It starts at
   ESN 011's two cruise temperatures (window.T2).
   The rule in both is the lesson's own: entropy = heat ÷ temperature, so the balls that come in are heat ÷ hot, and a ball leaves on (cold ÷ hot) as much heat as it came on.
   The rules without a screen are pure functions, for test/keep3d.mjs. */
(function (root) {
'use strict';
const HEAT = 20, BALLS = 5, FULL = 8;   // pieces of heat and balls in one turn; so many balls stuck and the engine stops
const COLD = [{ id: 'mild', name: 'Mild', per: 3 }, { id: 'cold', name: 'Cold', per: 2 }, { id: 'icy', name: 'Icy', per: 1 }];   // per: the pieces of heat one ball rides out on. A ball comes in on 4
const most = per => HEAT - BALLS * per;
/* one turn: `take` pieces become work, `pile` balls were stuck before. Heat to spare takes old balls along; what is left over then makes new ones */
const turn = (take, per, pile = 0) => { const heat = HEAT - take, room = Math.floor(heat / per), all = pile + BALLS, out = Math.min(room, all), made = Math.max(0, room - all), left = all - out; return { heat, out, made, pile: left, stuck: Math.max(0, left - pile), freed: Math.max(0, pile - left), spare: heat - (out + made) * per, stops: left >= FULL }; };
const share = (th, tc) => tc / th, parts = (th, tc) => Math.round(100 * share(th, tc));   // of the heat: must leave
const ballsAt = th => Math.max(1, Math.round(8000 / th));                                  // form temps: the same heat brings fewer balls when it is hotter
const formOf = (p, P) => p && (p === P.engine ? 'keep' : p === P.bills ? 'temps' : null) || null;
const HOT = [800, 2200], AIR = [200, 320], GOAL = 10;
const PURE = { HEAT, BALLS, FULL, COLD, HOT, AIR, GOAL, most, turn, share, parts, ballsAt, formOf };
if (typeof document === 'undefined') { root.T2Keep3D = PURE; return; }

const D = document, V = root.JetView3D, f = root.LP.f, P = root.T2P, N = root.T2;
if (!V || !root.Jet3D) return;
const HOME = { az: -7, pol: 77, zoom: 1 }, css = (n, or) => getComputedStyle(D.body).getPropertyValue(n).trim() || or;
const CSS = `
.k3d{--t-work:var(--fun-fuel,#ffc02e);--t-ball:var(--fun-text,#f4f1ea)}
.k3d-tag{position:absolute;left:0;top:0;font:600 14px/1 var(--f-ui);color:var(--ink);pointer-events:none;white-space:nowrap;text-shadow:0 0 3px var(--stage),0 0 3px var(--stage),0 0 6px var(--stage)}
.k3d-say{display:grid;align-items:center;min-height:62px;margin:0 auto;max-width:44em;padding:0 var(--sp-4);text-align:center;font-size:15px;line-height:1.35}.k3d-say p{margin:0;text-wrap:balance}
.k3d-gs{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;width:100%;max-width:620px;margin:0 auto;box-sizing:border-box;padding:0 var(--sp-3)}
.k3d-g{min-width:0;padding:5px 8px;border-radius:var(--r-m);background:var(--stage-raise);border-left:4px solid var(--c);font-size:14px;line-height:1.3}.k3d-g p{margin:0}.k3d-g b{font:500 17px/1.35 var(--f-mono);display:block;white-space:nowrap}@media(max-width:379px){.k3d-g b{font-size:15px}}
.k3d-low{width:100%;max-width:620px;margin:0 auto;box-sizing:border-box;padding:var(--sp-2) var(--sp-3) 0;display:grid;gap:var(--sp-1)}
.k3d-low label{display:flex;justify-content:space-between;font-weight:500}.k3d-low label b{font:500 16px var(--f-mono)}
.k3d-low input{width:100%;height:var(--ctl-h);margin:-8px 0 0;accent-color:var(--t-work);cursor:pointer;touch-action:pan-y}
.k3d-low div>input:focus-visible{outline:none!important;box-shadow:none!important}.k3d-low div:has(>input:focus-visible){outline:3px solid var(--focus);outline-offset:3px;border-radius:var(--r-sm,8px)}
.k3d-row{display:flex;gap:6px;align-items:center}.k3d-row>button{flex:1 1 auto;padding:0 8px}.k3d-row>button[data-by]{flex:0 1 56px;padding:0;font-family:var(--f-mono)}
.k3d-row button[aria-pressed=true]{border:2px solid var(--accent);font-weight:600}.k3d-row>span{font-size:15px;font-weight:500}
.k3d-note{margin:0;padding:var(--sp-2) var(--sp-4) 0;text-align:center;font-size:14px;color:var(--ink-2)}
@media (max-width:599px) and (min-height:640px){.k3d .jv-view{flex-basis:210px}}
@media (min-width:600px) and (min-height:700px){.k3d-say{font-size:16px;min-height:56px}}`;
const SAY = '<div class="k3d-say"><p role="status"></p></div>';
const card = (k, t, c) => `<div class="k3d-g" style="--c:var(${c})"><p>${t}</p><b class="k3d-${k}"></b></div>`;
const SIDE = `<div class="k3d-gs">${card('w', 'Work out', '--t-work')}${card('q', 'Heat out', '--temp-2')}${card('s', 'Balls stuck', '--t-ball')}</div>
<div class="k3d-low k3d-keep"><div><label for="k3d-w"><span>Heat to take as work</span><b class="k3d-now"></b></label><input id="k3d-w" type="range" min="0" max="${HEAT}" step="1" value="${HEAT}"></div>
<div class="k3d-row"><button type="button" data-by="-1" aria-label="one piece less">−1</button><button type="button" class="go k3d-go">One turn</button><button type="button" data-by="1" aria-label="one piece more">+1</button></div>
<div class="k3d-row" role="group" aria-label="The cold side"><span>Cold side</span>${COLD.map((c, i) => `<button type="button" data-cold="${i}">${c.name}</button>`).join('')}</div></div>
<div class="k3d-low k3d-temps"><div><label for="k3d-h"><span>Hot side</span><b class="k3d-th"></b></label><input id="k3d-h" type="range" min="${HOT[0]}" max="${HOT[1]}" step="1"></div>
<div><label for="k3d-c"><span>Cold side</span><b class="k3d-tc"></b></label><input id="k3d-c" type="range" min="${AIR[0]}" max="${AIR[1]}" step="1"></div>
<div class="k3d-row"><button type="button" class="k3d-esn">ESN 011 at cruise</button></div></div><p class="k3d-note"></p>`;

/* ---------- what is going on ---------- */
let box, panel = null, B = null, form = 'keep', key = '', told = '', take = HEAT, cold = 1, pile = 0, was = 0, last = null, tries = 0, best = [], tt = 1, turned = false, spin = 0, th = 0, tc = 0, wait = 0, hit = false;
const $ = q => box.querySelector(q), $$ = q => [...box.querySelectorAll(q)], per = () => COLD[cold].per, stopped = () => pile >= FULL, many = (n, one, more) => `${n} ${n === 1 ? one : more}`;
const tell = t => { if (t !== told) { told = t; $('.k3d-say p').textContent = t; } };
const START = 'Heat brings 5 balls of entropy into the engine. Work can’t carry a ball. Try to keep all 20 pieces of heat: one turn!';
function answer(r) {
  if (r.stops) return `Stop! ${r.pile} balls are stuck, and the engine is full of entropy. Empty it, then take less work.`;
  if (r.stuck) return `${r.out === 0 ? 'Not one ball got out' : `Only ${many(r.out, 'ball', 'balls')} got out`}: ${r.heat ? `each one needs ${many(per(), 'piece', 'pieces')} of heat to ride on` : 'no heat left to ride on'}. ${many(r.stuck, 'ball is', 'balls are')} stuck. Take less work?`;
  if (r.pile) return `${r.freed ? `The spare heat took ${many(r.freed, 'old ball', 'old balls')} out, too. ` : ''}Still ${r.pile} stuck from before. Empty the engine, or take less work.`;
  if (take === most(per()) ) return best.length === COLD.length ? 'You found all three. Colder is better: a ball needs less heat to leave. But never can you keep all 20.' : `That is it! All 5 balls got out, and no heat is wasted. ${take} is the most you can take here. Now try another cold side.`;
  if (r.freed) return `All out, also the ${many(r.freed, 'old one', 'old ones')}. The engine is clean again. Can you take more work now?`;
  return r.made ? `All 5 got out. But so much spare heat made ${many(r.made, 'new ball', 'new balls')}. You can take more work.` : `All 5 got out, with ${many(r.spare, 'piece', 'pieces')} of heat to spare. You can take a little more.`;
}
function words() {
  const set = (q, t) => { const e = $(q); if (e.textContent !== t) e.textContent = t; }, k = form === 'keep', n = parts(th, tc);
  $('.k3d-keep').hidden = !k; $('.k3d-temps').hidden = k;
  if (k) { const r = last; set('.k3d-w', r ? `${HEAT - r.heat} of ${HEAT}` : '–'); set('.k3d-q', r ? `${r.heat} of ${HEAT}` : '–'); set('.k3d-s', String(pile)); set('.k3d-now', `${take} of ${HEAT}`); $('#k3d-w').value = take; $('#k3d-w').setAttribute('aria-valuetext', `${take} of ${HEAT} pieces`);
    set('.k3d-go', stopped() ? 'Empty the engine' : 'One turn'); $$('[data-cold]').forEach((b, i) => { b.setAttribute('aria-pressed', String(i === cold)); const t = COLD[i].name + (best.includes(i) ? ` ✓ ${most(COLD[i].per)}` : ''); if (b.textContent !== t) b.textContent = t; });
    set('.k3d-note', 'Pieces, balls and cold sides are made up to show the rule.'); }
  else { set('.k3d-w', `${100 - n} of 100`); set('.k3d-q', `${n} of 100`); set('.k3d-s', '0'); set('.k3d-th', `${f(th)} K`); set('.k3d-tc', `${f(tc)} K`); for (const [q, v] of [['#k3d-h', th], ['#k3d-c', tc]]) { $(q).value = v; $(q).setAttribute('aria-valuetext', `${Math.round(v)} kelvin`); } set('.k3d-note', 'A perfect engine. A real one gives away more heat than this.'); }
}
const all = () => { words(); if (panel) panel.ask(); };
function act() {
  if (stopped()) { pile = was = 0; last = null; tt = 1; turned = false; tell('Empty again. How much work will you take this time?'); all(); return; }
  was = pile; last = turn(take, per(), pile); last.take = take; last.per = per(); pile = last.pile; tries++; if (!pile && take === most(per()) && !best.includes(cold)) best.push(cold); tt = V.RM() ? 1 : 0; turned = true; tell(answer(last)); all();
}
/* a new wish: the stacks of the last turn go back to the start */
function aim(v) { take = Math.min(HEAT, Math.max(0, v)); tt = 1; turned = false; all(); }
function chill(i) { cold = i; tt = 1; turned = false; if (!stopped()) tell(`${COLD[i].name}: here each ball needs ${many(per(), 'piece', 'pieces')} of heat to ride out on.${pile ? ` ${pile} still stuck.` : ' How much work can you take?'}`); all(); }
function warm(h, c, say) { const a = parts(th, tc); const dh = h - th, dc = c - tc; th = h; tc = c; const n = parts(th, tc); if (n <= GOAL) hit = true; turned = true; tt = 1; wait = 350;
  tell(say || (n <= GOAL ? `Only ${n} of 100. But never 0: for that, the cold side would have to be at 0 K.` : dh ? `${dh > 0 ? 'Hotter: the heat brings fewer balls' : 'Less hot: the same heat brings more balls'}, so ${n === a ? 'about ' : ''}${n} of 100 must go.` : `${dc < 0 ? 'Colder: each ball rides out on less heat' : 'Warmer: each ball needs more heat to ride out on'}, so ${n === a ? 'about ' : ''}${n} of 100 must go.`)); all(); }
const esn = () => warm(N.Th, N.Tc, `ESN 011 at cruise: at least ${parts(N.Th, N.Tc)} of every 100 parts of heat must go. Can you bring it down to ${GOAL}?`);
function again() { told = ''; pile = was = 0; last = null; tries = 0; best = []; take = HEAT; cold = 1; tt = 1; turned = false; hit = false; if (form === 'keep') tell(START); else esn(); all(); }

/* ---------- the scene ---------- */
const TOP = -.62, Q = .19, RAD = .125, CX = 0, CY = .18, IN = -2.12, OUT = 2.12;
const inSlot = (i, n) => { const c = Math.min(5, n), row = Math.floor(i / 5); return [IN + (i % 5 - (c - 1) / 2) * .4, n > 5 ? (row ? -.3 : .3) : 0]; };
const outSlot = (i, n) => { const c = Math.min(7, n), rows = Math.ceil(n / 7), row = Math.floor(i / 7); return [OUT + (i % 7 - (c - 1) / 2) * .29, (row - (rows - 1) / 2) * -.36]; };
/* where the balls lie in the engine: rows from the bottom up, in a round housing */
const LIE = (() => { const o = []; for (const [y, xs] of [[-.5, [0, -.27, .27]], [-.27, [-.14, .14, -.41, .41]], [-.04, [0, -.27, .27, -.54, .54]], [.19, [-.14, .14, -.41, .41]], [.42, [0, -.27, .27]]]) for (const x of xs) o.push([x, y]); return o; })();
function build(c) {
  const { T, J, scene, view } = c, lib = J.materials(), Mt = k => { const m = lib.make(k, k, 't2'); m.userData = {}; return m; }, lin = h => new T.Color(h).convertSRGBToLinear(), flat = (h, o = {}) => new T.MeshBasicMaterial({ color: lin(h), toneMapped: false, ...o });
  const add = (g, m, x = 0, y = 0, z = 0, to = scene) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); to.add(o); return o; }, bx = (w, h, d) => new T.BoxGeometry(w, h, d), tube = (r, l, axis, n = 40) => { const g = new T.CylinderGeometry(r, r, l, n); if (axis === 'z') g.rotateX(Math.PI / 2); return g; };
  const sun = new T.DirectionalLight(0xfff4e6, .9); sun.position.set(-4, 6, 7); const rim = new T.DirectionalLight(0xa9c8ff, .55); rim.position.set(5, 4, 3); scene.add(sun, rim, new T.HemisphereLight(0xcfd8e6, 0x1a1410, .5));
  const steel = Mt('steel'), dark = Mt('fadec'), pale = Mt('paint'), hotC = css('--temp-4', '#ff6a2a'), coolC = css('--temp-2', '#7db7ff'), coldC = css('--temp-1', '#3d8be0'), gold = css('--fun-fuel', '#ffc02e');
  /* the two sides: a table each, one that glows and one of ice */
  add(bx(2.25, .3, 1.25), dark, IN, TOP - .16, 0); add(bx(2.2, .03, 1.2), flat(hotC), IN, TOP - .015, 0); add(bx(2.25, .3, 1.25), dark, OUT, TOP - .16, 0); const ice = add(bx(2.2, .03, 1.2), flat(coldC), OUT, TOP - .015, 0);
  /* the engine: a round housing, open in front, so that what sticks in it can be seen; behind it the wheel, over it the weight that the work lifts */
  add(tube(.86, .06, 'z'), flat(css('--fun-sky-2', '#14233b')), CX, CY, -.24); const ring = add(new T.TorusGeometry(.86, .075, 18, 72), steel, CX, CY, .02); add(bx(1.5, .34, .8), dark, CX, TOP - .16, 0); add(bx(.9, .3, .5), dark, CX, TOP + .06, -.1);
  const wheel = new T.Group(); wheel.position.set(CX, CY, -.46); scene.add(wheel); add(new T.TorusGeometry(1.14, .06, 14, 72), pale, 0, 0, 0, wheel); for (let i = 0; i < 3; i++) add(bx(2.24, .07, .05), pale, 0, 0, 0, wheel).rotation.z = i * Math.PI / 3; add(tube(.13, .5, 'z'), steel, 0, 0, .05, wheel);
  for (const s of [-1, 1]) add(bx(.05, 1.65, .05), steel, CX + s * .4, 1.95, -.46); add(bx(.9, .07, .1), steel, CX, 2.78, -.46); const load = add(bx(.6, .3, .34), flat(gold), CX, 1.36, -.46), rope = add(bx(.025, 1, .025), pale, CX, 2, -.46);
  /* heat: cubes; entropy: balls */
  const cubes = new T.InstancedMesh(bx(Q * .92, Q * .92, Q * .92), new T.MeshStandardMaterial({ roughness: .55, metalness: 0 }), 80); cubes.frustumCulled = false; scene.add(cubes); for (let i = 0; i < 80; i++) cubes.setColorAt(i, lin(hotC));
  const balls = new T.InstancedMesh(new T.SphereGeometry(RAD, 22, 16), new T.MeshStandardMaterial({ color: lin(css('--fun-text', '#f4f1ea')), roughness: .35, metalness: 0, emissive: lin('#39424f') }), 48); balls.frustumCulled = false; scene.add(balls);
  view.querySelectorAll('.k3d-tag').forEach(t => t.remove());
  const tags = [['hot side', [IN, TOP - .5, .6]], ['engine', [CX, TOP - .5, .4]], ['cold side', [OUT, TOP - .5, .6]], ['work', [CX + .82, 0, -.4]]].map(([t, p]) => { const el = D.createElement('span'); el.className = 'k3d-tag'; el.setAttribute('aria-hidden', 'true'); el.textContent = t; view.append(el); return { t, el, p: new T.Vector3(...p) }; });
  B = { T, cubes, balls, wheel, load, rope, ring, ice, tags, hot: lin(hotC), cool: lin(coolC), m4: new T.Matrix4(), q4: new T.Quaternion(), v3: new T.Vector3(), s3: new T.Vector3(), nC: 0, nB: 0, where: [] };
}
function place(c, v) { v.az = Math.max(-62, Math.min(62, v.az)); v.pol = Math.max(46, Math.min(92, v.pol));   // from the front: the housing is open there
  const { cam } = c, a = v.az * Math.PI / 180, p = v.pol * Math.PI / 180, r = V.fit(3.42, 2.16, cam.aspect, cam.fov) + .5; cam.position.set(r * Math.sin(p) * Math.sin(a), .72 + r * Math.cos(p), r * Math.sin(p) * Math.cos(a)); cam.lookAt(0, .72, 0); }
const ease = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }, mixv = (a, b, u) => a + (b - a) * u;
/* a stack of `n` pieces (the last may be a part of one) at x, z, in size k; returns the height of its top */
function stack(x, z, n, k, col) { let y = TOP; for (let i = 0; i < Math.ceil(n - 1e-6); i++) { const h = Math.min(1, n - i) * k; if (B.nC >= 80) break; B.m4.compose(B.v3.set(x, y + Q * h / 2, z), B.q4.identity(), B.s3.set(k, h, k)); B.cubes.setMatrixAt(B.nC, B.m4); B.cubes.setColorAt(B.nC++, col); y += Q * h; } return y; }
function ball(x, y, z, k = 1) { if (B.nB >= 48 || k < .02) return; B.where.push([x, y]); B.m4.compose(B.v3.set(x, y, z), B.q4.identity(), B.s3.setScalar(k)); B.balls.setMatrixAt(B.nB++, B.m4); }
const lie = i => { const [x, y] = LIE[Math.min(i, LIE.length - 1)]; return [CX + x, CY + y]; };
function frame(c, dt) {
  const calm = V.RM(); let moving = false; if (wait > 0) { wait -= dt; moving = true; if (wait <= 0 && !calm) tt = 0; }
  if (tt < 1) { tt = calm ? 1 : Math.min(1, tt + dt / 3400); moving = true; }
  const k = form === 'keep', live = turned, nIn = k ? BALLS : ballsAt(th), perIn = HEAT / nIn, r = k ? last : null, w = k ? r ? r.take : 0 : HEAT * (1 - share(th, tc)), po = k ? r ? r.per : per() : perIn * share(th, tc), nOut = k ? r ? r.out + r.made : 0 : nIn, old = k ? was : 0, spare = k && r ? r.spare : 0;
  B.nC = B.nB = 0; B.where = [];
  /* what goes in. Before a turn it stands on the hot side */
  for (let i = 0; i < nIn; i++) { const [x, z] = inSlot(i, nIn), u = live ? ease((tt - .02 * i) / .3) : 0, gone = live ? ease((tt - .02 * i - .2) / .12) : 0, px = mixv(x, CX - .5, u), y = stack(px, z * (1 - u), perIn, 1 - gone, B.hot);
    const inside = live && tt > .02 * i + .3; if (!inside) { const [lx, ly] = lie(old + i), g = gone; ball(mixv(px, lx, g), mixv(y + RAD, ly, g), mixv(z * (1 - u), .08, g)); } }
  /* what is inside: the old pile, and in the middle of the turn the new balls */
  const total = old + nIn, outN = Math.min(nOut, total), leaves = i => i >= total - outN ? total - 1 - i : -1;   // the last in goes first
  if (!live) for (let i = 0; i < pile; i++) ball(...lie(i), .08);
  else for (let i = 0; i < total; i++) { if (i >= old && tt <= .02 * (i - old) + .3) continue; const j = leaves(i), [lx, ly] = lie(i); if (j < 0) { const left = total - outN; ball(...lie(Math.min(i, left - 1)), .08); continue; }
    const [x, z] = outSlot(j, nOut + (spare ? 1 : 0)), u = ease((tt - .58 - .02 * Math.min(j, 8)) / .24), top = TOP + Q * po; ball(mixv(lx, x, u), mixv(ly, top + RAD, u) + Math.sin(u * Math.PI) * .25, mixv(.08, z, u)); }
  /* what comes out: a stack for each ball, and new balls when there is heat to spare */
  if (live) for (let j = 0; j < nOut + (spare ? 1 : 0); j++) { const [x, z] = outSlot(j, nOut + (spare ? 1 : 0)), g = ease((tt - .56 - .02 * Math.min(j, 8)) / .22); if (g > .01) { const y = stack(mixv(CX + .5, x, g), z * g, j < nOut ? po : spare, g, B.cool); if (j >= outN && j < nOut) ball(mixv(CX + .5, x, g), y + RAD, z * g, ease((tt - .84) / .12)); } }
  B.cubes.count = B.nC; B.balls.count = B.nB; B.cubes.instanceMatrix.needsUpdate = B.balls.instanceMatrix.needsUpdate = true; if (B.cubes.instanceColor) B.cubes.instanceColor.needsUpdate = true;
  const up = live ? ease((tt - .34) / .34) * w / HEAT : 0; B.load.position.y = 1.36 + 1.1 * up; B.rope.scale.y = Math.max(.02, 2.76 - B.load.position.y - .15); B.rope.position.y = (2.76 + B.load.position.y + .15) / 2; B.tags[3].p.y = Math.max(B.load.position.y, CY + 1.3);   // the word stays above the wheel’s rim
  if (tt < 1 && tt > .25 && w > 0) spin += dt * .006 * (stopped() && tt > .6 ? Math.max(0, (.8 - tt) / .2) : 1); B.wheel.rotation.z = -spin;
  return moving;
}
/* the names of the parts; a name that would touch the one before it, or leave the view, waits */
function drawn(c) { const w = c.view.clientWidth, h = c.view.clientHeight, put = [];
  for (const t of B.tags) { const p = B.v3.copy(t.p).project(c.cam), tw = t.wide || (t.wide = t.el.offsetWidth), x = (p.x + 1) * w / 2, y = (1 - p.y) * h / 2, ok = x > tw / 2 + 2 && x < w - tw / 2 - 2 && y > 9 && y < h - 8 && !put.some(q => Math.abs(q.x - x) < (q.w + tw) / 2 + 4 && Math.abs(q.y - y) < 17);
    t.el.style.visibility = ok ? '' : 'hidden'; if (ok) put.push({ x, y, w: tw }); t.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; } }

/* ---------- the panel ---------- */
const TITLE = { keep: 'Try to keep it all', temps: 'Hotter in, colder out' };
function made(b) { box = b; $('#k3d-w').oninput = e => aim(+e.target.value); $$('[data-by]').forEach(x => x.onclick = () => aim(take + +x.dataset.by)); $('.k3d-go').onclick = act; $$('[data-cold]').forEach(x => x.onclick = () => chill(+x.dataset.cold));
  $('#k3d-h').oninput = e => warm(+e.target.value, tc); $('#k3d-c').oninput = e => warm(th, +e.target.value); $('.k3d-esn').onclick = esn; }
function opened(k) { if (k !== key) { key = k; form = k; $('h2').textContent = TITLE[form]; again(); } else all(); }
V.start(() => { panel = V.panel({ id: 'k3d', title: TITLE.keep, label: '3D heat engine. Left a hot table with stacks of heat, each with a ball of entropy on top. In the middle a round engine with a wheel and a weight that the work lifts. Right a cold table where the heat and the balls come out.', closeLabel: 'Close the 3D engine', css: CSS, say: SAY, side: SIDE,
  button: k => k === 'keep' ? 'Keep it all?' : 'Hot and cold', when: () => formOf(V.step(), P), home: () => HOME, build, place, frame, drawn, made, opened, closed: () => { tt = 1; } }); });
root.T2Keep3D = { ...PURE, open: () => panel && panel.open(), close: () => panel && panel.close(),
  scene: () => B && { cubes: B.nC, balls: B.nB, inside: B.where.filter(([x, y]) => Math.hypot(x - CX, y - CY) < .8 && Math.abs(x - CX) < .7).length, right: B.where.filter(([x]) => x > .95).length, left: B.where.filter(([x]) => x < -.95).length, load: (B.load.position.y - 1.36) / 1.1 },   // what is drawn, for the tests
  state: () => ({ ...(panel ? panel.state() : {}), form, take, cold: COLD[cold].id, pile, last, best: best.slice(), tries, tt, th, tc, parts: th ? parts(th, tc) : 0, hit, said: told }) };
})(typeof window !== 'undefined' ? window : globalThis);
