/* m1 pictures · the opening scene (lane E) and the closing one. Step pictures: P.hook (step 1) and P.end (step 14). */
(function () {
'use strict';
const LP = window.LP, M = window.M1, f = LP.f, P = window.M1P = window.M1P || {};
const MW = M.P / 1e6;
/* HOOK (owner, 2026-12-18: "the first slide lost me"; style: Kurzgesagt, 3Blue1Brown). A drawn high-bypass turbofan, cut
   open along its axis: nacelle, spinner, fan, booster, compressor, combustor, turbines, the bypass duct with its outlet
   guide vanes, both nozzles. Not to ESN 011's scale, and the swirl is drawn far steeper than it is (two turns, so it reads
   as a corkscrew; step 2 shows it to scale).
   What the viewer sees: air pours in, dim and straight, as many bypass dots per core dot as calc's bypass ratio. Past the
   fan the bypass air corkscrews down the bypass duct, between the core cowl and the nacelle (pink: swirl, --q-swirl): solid
   where it is in the duct, a faint phantom where it passes in front of the core, hidden behind it. The outlet guide vanes
   straighten it and it leaves bright and straight. The core air is a separate, sparser stream; it heats in the combustor.
   The fan's blades sweep past (edge on).
   Sentence 0: the parts are named and the power counts up from 0 to calc's value. Sentence 1: the cars land, ten to a
   tile, in three waves. Sentence 2: the question mark where the bypass air leaves.
   Two arrangements (see the cars): on a phone the counter sits over the engine and the cars under it; on a desktop's wide
   picture column the counter, the cars' caption and the cars stand to the right of the engine, so the picture fills it.
   Cost: one clock drives every particle and the fan (a registered custom property, --hkt, inherited); one counter;
   one animation per tile of cars. Reduced motion: still dots, a speed streak behind each straight-moving dot, and the
   fan's speed in rpm (calc's N1). */
const CSS_ONCE = `@property --hkt{syntax:'&lt;number>';inherits:true;initial-value:0}@property --hkn{syntax:'&lt;integer>';inherits:false;initial-value:0}@property --hki{syntax:'&lt;integer>';inherits:false;initial-value:0}@property --hkd{syntax:'&lt;integer>';inherits:false;initial-value:0}`;
/* END (step 14, P.end): the payoff. Back to step 1's engine, its power now explained: the fan and its 40.5 MW, and under
   it the three things the one equation set, one after another while sentence 0 says them: the swirl (a small front ring,
   turning clockwise, and Vθ₂), the angles (the tip's two triangles to scale, W₁ at β₁ and W₂ at β₂ on the same Cx and U)
   and the limit (de Haller's gauge, the needle at W₂/W₁, the rule of thumb's tick). Sentence 1, the way on: a slower fan
   is the design task; the line says what it costs at engine level, and the LP turbine lights up in the drawing.
   Every number from calc. Reduced motion: the panels are simply there at their sentence. */
const END = (() => {
  const T = M.T, R = Math.PI / 180, W = 458, H = 226, EK = .5, q = (k, h) => `<g data-q="${k}">${h}</g>`, r1 = v => +v.toFixed(1);
  const eng = `translate(0 ${r1(26 - 76 * EK)}) scale(${EK})`, E = ([x, y]) => [r1(x * EK), r1(26 - 76 * EK + y * EK)];   // step 1's engine, half size, top left; E: its points here
  const ln = (x1, y1, x2, y2, ex = '') => `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" marker-end="url(#hkah)"${ex}/>`;
  const py = 142, cs = [0, 168, 296];            // the panels' row, and where each panel starts
  const txt = (x, lines, cls = '') => lines.map((t, i) => `<text x="${x}" y="${py + 22 + 25 * i}"${i ? cls : ' class="hd2"'}>${t}</text>`).join('');
  /* the swirl: a front ring with an arc turning clockwise round it (the fan's way), and Vθ₂ */
  const sc = [cs[0] + 30, py + 42], sr = 22, sa = a => [sc[0] + sr * Math.cos(a * R), sc[1] + sr * Math.sin(a * R)].map(r1).join(' ');   // screen degrees, clockwise
  const swirl = `<circle cx="${sc[0]}" cy="${sc[1]}" r="${sr + 5}" class="ring"/><circle cx="${sc[0]}" cy="${sc[1]}" r="7" class="ring"/>
    ${q('swirl', `<path d="M${sa(-160)}A${sr} ${sr} 0 0 1 ${sa(70)}" marker-end="url(#hkah)"/>${txt(cs[0] + 64, ['swirl', 'Vθ₂', `${f(T.Vt, 1)} m/s`])}`)}`;
  /* the angles, to scale: Cx along the axis, U down; W₁ from U's head to Cx's head (at β₁), W₂ from Wθ₂'s (at β₂, dashed) */
  const k = 62 / T.U, o = [cs[1] + 6, py + 12], c = [o[0] + M.Cx * k, o[1]];
  const ang = q('axial', ln(o[0], o[1], c[0], c[1])) + q('blade', ln(o[0], o[1], o[0], o[1] + T.U * k))
    + q('rel', ln(o[0], o[1] + T.U * k, c[0], c[1]) + ln(o[0], o[1] + T.Wt * k, c[0], c[1], ' class="w2"'))
    + `<g class="hdk">${txt(cs[1] + 48, ['angles'])}</g>${q('rel', txt(cs[1] + 48, ['', `β₁ ${f(T.b1, 1)}°`, `β₂ ${f(T.b2, 1)}°`]))}`;
  /* the limit: de Haller's gauge, 0.5 to 1 over a half circle, the needle at the tip's W₂/W₁; the arc below the rule of
     thumb in the warning tone */
  const gc = [cs[2] + 24, py + 56], gr = 23, gv = v => 180 + 180 * (v - .6) / .4, gp = (v, r) => [gc[0] + r * Math.cos(gv(v) * R), gc[1] + r * Math.sin(gv(v) * R)].map(r1);
  const gauge = `<path d="M${gp(.6, gr).join(' ')}A${gr} ${gr} 0 0 1 ${gp(1, gr).join(' ')}" class="ring"/><path d="M${gp(.6, gr).join(' ')}A${gr} ${gr} 0 0 1 ${gp(M.A.DH_MIN, gr).join(' ')}" class="warn"/>
    <line x1="${gc[0]}" y1="${gc[1]}" x2="${gp(T.DH, gr - 4)[0]}" y2="${gp(T.DH, gr - 4)[1]}" class="needle"/><circle cx="${gc[0]}" cy="${gc[1]}" r="3.5" class="hub2"/>
    ${txt(cs[2] + 54, ['limit', `W₂/W₁ ${f(T.DH, 2)}`])}<text x="${cs[2] + 54}" y="${py + 72}" class="wt">rule ≈ ${f(M.A.DH_MIN, 2)}</text>`;
  /* the LP turbine in the half-size engine (step 1 draws its rows at x 246-285, radius 25-41), ringed in sentence 1 */
  const lt = E([265.5, 170]), lr = E([290, 170 - 46]);
  const body = `<defs><marker id="hkah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs>
  <text x="${W - 4}" y="34" text-anchor="end" class="mw">${f(MW, 1)} MW</text><text x="${W - 4}" y="58" text-anchor="end">into the bypass air</text>
  <g data-at="0" class="end"><g class="e1">${swirl}</g><g class="e2">${ang}</g><g class="e3">${gauge}</g></g>
  <g data-at="1" class="end nx"><ellipse cx="${lt[0]}" cy="${lt[1]}" rx="${r1(lr[0] - lt[0])}" ry="${r1(lt[1] - lr[1])}" class="lp"/><line x1="${r1(lr[0] + 2)}" y1="${lt[1]}" x2="190" y2="82" class="ld"/>
   <text x="196" y="89">Next, a slower fan needs</text><text x="196" y="111">a gearbox or more LP</text><text x="196" y="133">turbine stages.</text></g>`;
  const css = `.hook text.mw{font:600 30px var(--f-mono,var(--f-ui));fill:var(--tri-1,var(--ink))}.hook .end .hd2,.hook .hdk text{fill:var(--tri-1,var(--ink));letter-spacing:.04em}
  .hook .end [data-q=swirl]{--q:var(--q-swirl)}.hook .end [data-q=axial]{--q:var(--q-axial)}.hook .end [data-q=blade]{--q:var(--q-blade)}.hook .end [data-q=rel]{--q:var(--q-rel)}
  .hook .end [data-q] :is(line,path){stroke:var(--q);stroke-width:2.5;fill:none}.hook .end [data-q] text:not(.hd2){fill:var(--q)}.hook .e3 text:not(.hd2,.wt){fill:var(--tri-1,var(--ink))}.hook .end .w2{stroke-dasharray:5 3}
  .hook .end .ring{fill:none;stroke:var(--tri-2,var(--ink-2));stroke-width:2}.hook .end .warn{fill:none;stroke:var(--temp-5);stroke-width:4}.hook .end text.wt{fill:var(--temp-5)}
  .hook .end .needle{stroke:var(--tri-1,var(--ink));stroke-width:2.5;stroke-linecap:round}.hook .end .hub2{fill:var(--tri-1,var(--ink))}.hook .end .lp{fill:none;stroke:var(--tri-1,var(--ink));stroke-width:2;stroke-dasharray:4 3}.hook .nx text{fill:var(--tri-1,var(--ink))}
  .hook .at .e1,.hook .at .e2,.hook .at .e3,.hook .nx.at{animation:hkin .6s ease-out backwards}.hook .at .e1{animation-delay:.4s}.hook .at .e2{animation-delay:1.3s}.hook .at .e3{animation-delay:2.2s}@keyframes hkin{from{opacity:0}}
  .hook:has(.nx.at) .rl{animation:hklp 1.2s ease-in-out 2}@keyframes hklp{50%{fill-opacity:.3}}
  svg g.hook text{font-size:22.5px}
  @media (prefers-reduced-motion:reduce){.hook .end *,.hook .end,.hook .rl{animation:none!important}}`;
  return { W, H, eng, body, css };
})();
const HOOK = (o = {}) => {
  const ax = 170, r1 = v => +v.toFixed(1);
  const pt = (s, x, r) => `${r1(x)} ${r1(ax - s * r)}`;                       // (axial x, radius r) → the page; s = 1 top half, −1 bottom
  const D = (s, ...a) => a.map(v => typeof v === 'string' ? v : pt(s, v[0], v[1])).join(' ');
  const lerp = (tab, x) => { for (let i = 1; i < tab.length; i++) if (x <= tab[i][0]) { const [x0, y0] = tab[i - 1], [x1, y1] = tab[i]; return y0 + (y1 - y0) * (x - x0) / (x1 - x0); } return tab[tab.length - 1][1]; };
  /* the core's flow path: outer wall Ro, inner wall Ri (radius against x); the bypass duct's outer wall (the nacelle) */
  const Ro = [[110, 44], [140, 41], [200, 34], [205, 38], [229, 38], [234, 34], [242, 34], [292, 41], [306, 40]];
  const Ri = [[110, 28], [140, 28], [200, 27], [205, 24], [229, 24], [242, 27], [292, 25]];
  const Rn = [[80, 76.5], [106, 76.5], [224, 72], [252, 70]];
  const Rc = [[108, 45], [117, 49.4], [129, 52.5], [143, 54.4], [160, 55], [210, 53.9], [232, 52]];        // the core cowl's outside: the bypass duct's inner wall
  const SW0 = 110, SW1 = 214, OGV = 216, LEAN = .3, TURNS = 2;                             // the swirl runs from the fan to the vanes; the oblique view
  /* the 9 : 1 split, seen in the dots: per clock cycle each of the 2 core streamlines carries KC dots past the fan, each of the
     4 bypass streamlines KB, so 4 KB : 2 KC is calc's bypass ratio. Speeds per cycle: VB bypass, VC core; the spacing follows */
  const BYP = [61, 69], KC = 2, KB = Math.round(M.BPR * KC / 2), VB = 136, VC = 108.8, LAMB = VB / KB, LAMC = VC / KC;
  /* dots on a path: a dash pattern of round dots, k of them pass a point per clock cycle; off continues an earlier piece */
  const dots = (d, cls, lam, k, off = 0) => `<path d="${d}" class="${cls}" style="stroke-dasharray:.01 ${r1(lam)};stroke-dashoffset:calc(${r1(off)}px - var(--hkt) * ${r1(k * lam)}px)"/>`;
  const line = pts => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${r1(x)} ${r1(y)}`).join('');
  /* the swirl: the bypass air corkscrews round the OUTSIDE of the core cowl, in the duct, two turns from the fan to the vanes
     (four strands a quarter turn apart, at mid-duct). Seen from the side, a little obliquely: y = ax − r cos θ,
     depth z = sin θ, and the near side leans downstream. Only what is in the duct is drawn solid: seen above or below the
     cowl, the near side bright (band 1) and the far side dim (band −1), so each strand makes a small arch in the duct that
     slides downstream. Depth is carried by size and brightness from sin θ: the nearest quarter (band 3) biggest and
     brightest, the farthest (band −3) smallest and dimmest, so it reads as a helix, not a wave.
     Where the near side crosses in front of the core it is a ghost (band 2: a faint phantom, as in a
     cutaway drawing); the far side behind the core is hidden (band 0). Each run keeps its place in the dot pattern, so the
     dots go round the core and come out again in step */
  const helix = (r, th0) => {
    const pts = []; for (let x = SW0; x <= SW1 + .01; x += 2) { const th = th0 + TURNS * 2 * Math.PI * (x - SW0) / (SW1 - SW0), z = Math.sin(th); pts.push([x + LEAN * r * z, ax - r * Math.cos(th), z]); }
    let L = 0; pts.forEach((p, i) => { if (i) L += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); p[3] = L; });
    const lam = LAMB * .3 * L / (SW1 - SW0), runs = []; let cur = null;             // the pattern stretched so the dots keep the axial pace
    pts.forEach(p => { const z = p[2], duct = Math.abs(p[1] - ax) > lerp(Rc, p[0]) + 2.5, band = z >= -1e-9 ? (duct ? (z > .6 ? 3 : 1) : 2) : duct && p[0] > SW0 ? (z < -.6 ? -3 : -1) : 0;
      if (!cur || cur.band !== band) { cur = { band, near: band > 0, pts: cur ? [cur.pts[cur.pts.length - 1]] : [], s: cur ? cur.pts[cur.pts.length - 1][3] : 0 }; runs.push(cur); } cur.pts.push(p); });
    return { lam, pts, runs: runs.filter(u => u.band) };
  };
  const hx = [0, 1, 2, 3].map(k => helix((BYP[0] + BYP[1]) / 2, k * Math.PI / 2));      // four strands, a quarter turn apart, mid-duct: 4 × KB dots a cycle, as the 4 streamlines bring in
  const swirl = near => hx.map(h => h.runs.filter(u => u.near === near).map(u => dots(line(u.pts), 'p' + u.band, h.lam, KB, u.s)).join('')).join('');
  const guide = near => hx.map(h => h.runs.filter(u => u.near === near).map(u => `<path d="${line(u.pts)}" class="h${u.band}"/>`).join('')).join('');
  const straight = [1, -1].map(s => BYP.map(r => dots(D(s, 'M', [4, r], 'L', [76, r]), 'p0', LAMB, KB)
      + dots(D(s, 'M', [OGV + 8, r], 'L', [252, r - 4], 'L', [336, r - 6]), 'px', LAMB, KB)).join('')).join('');
  const corePts = s => { const a = [[4, 36], [100, 36]]; for (let x = 112; x <= 204; x += 4) a.push([x, (lerp(Ro, x) + lerp(Ri, x)) / 2]); return a.map(([x, r]) => [x, ax - s * r]); };
  const hotPts = s => { const a = []; for (let x = 232; x <= 304; x += 4) a.push([x, (lerp(Ro, x) + lerp(Ri, x)) / 2]); a.push([336, 28], [366, 26]); return a.map(([x, r]) => [x, ax - s * r]); };
  const core = [1, -1].map(s => dots(line(corePts(s)), 'c0', LAMC, KC) + dots(line(hotPts(s)), 'c1', LAMC, KC)).join('');
  /* the engine, one half at a time (s = 1 top, −1 bottom) */
  const row = (x, w, cls) => `<path d="${[1, -1].map(s => D(s, 'M', [x, lerp(Ri, x) + .6], 'L', [x + .6, lerp(Ro, x) - .6], 'L', [x + w, lerp(Ro, x + w) - .6], 'L', [x + w - .6, lerp(Ri, x + w) + .6], 'Z')).join('')}" class="${cls}"/>`;
  const rows = [117, 124, 131, 138].map((x, i) => row(x, 3.5, i % 2 ? 'st' : 'ro')).join('')                     // booster
    + [146, 153, 160, 167, 174, 181, 188, 195].map((x, i) => row(x, 3, i % 2 ? 'st' : 'ro')).join('')            // high-pressure compressor
    + row(231, 3, 'st') + row(237, 3.5, 'rh')                                                                       // high-pressure turbine
    + [246, 253, 260, 267, 274, 281].map((x, i) => row(x, 4, i % 2 ? 'st' : 'rl')).join('');                     // low-pressure turbine
  const both = (...a) => [1, -1].map(s => D(s, ...a)).join('');
  const nac = both('M', [24, 80], 'Q', [26, 90], [54, 91], 'C', [120, 93], [200, 85], [252, 70.4], 'L', [224, 72], 'L', [106, 76.5], 'L', [80, 76.5], 'Q', [46, 75], [34, 74.5], 'Q', [25, 75], [24, 80], 'Z');
  const cowl = both('M', [108, 45], 'Q', [124, 55], [160, 55], 'C', [232, 55], [282, 49], [306, 40.6], ...Ro.slice().reverse().flatMap(p => ['L', p]), 'Z');
  const hub = both('M', [86, 27], ...Ri.flatMap(p => ['L', p]), 'Q', [318, 18], [350, 0], 'L', [86, 0], 'Z');
  const spin = both('M', [50, 0], 'Q', [55, 23], [88, 27.5], 'L', [88, 0], 'Z');
  const fan = both('M', [84, 26], 'Q', [77, 52], [81, 76], 'L', [105, 76], 'Q', [103, 50], [100, 26], 'Z');
  const ogv = both('M', [OGV, lerp([[108, 45], [160, 55], [232, 55]], OGV) + .5], 'L', [OGV - 2, lerp(Rn, OGV) - .5], 'L', [OGV + 4, lerp(Rn, OGV) - .5], 'L', [OGV + 7, lerp([[108, 45], [160, 55], [232, 55]], OGV + 7) + .5], 'Z');
  const comb = [1, -1].map(s => `<rect x="207" y="${r1(s > 0 ? ax - 36.5 : ax + 25.5)}" width="21" height="11" rx="5.5" class="cb"/><ellipse cx="219" cy="${ax - s * 31}" rx="7" ry="2.6" class="fl"/>`).join('');
  const blades = Array.from({ length: 18 }, (_, i) => { const y = ax - 100 + i * 11;   // they slide down 88 px a cycle, taken modulo their 11 px spacing, so none pokes far outside the fan (LP.crop fits the drawn box, clipped or not)
    return `<line x1="74" y1="${y}" x2="110" y2="${y + 13}"/>`; }).join('');
  /* reduced motion: a speed streak behind every dot on the straight streamlines (in and out), and the fan tip's speed */
  const tail = (x, y, k) => `<line x1="${r1(x - 4 - k)}" y1="${r1(y)}" x2="${r1(x - 4)}" y2="${r1(y)}"/>`;
  const streaks = [1, -1].map(s => BYP.map(r => [1, 2, 3, 4].map(k => tail(4 + k * LAMB, ax - s * r, 6)).join('')
      + [1, 2, 3, 4, 5, 6, 7].map(k => { const x = OGV + 8 + k * LAMB, rr = x < 252 ? r - 4 * (x - OGV - 8) / (252 - OGV - 8) : r - 4 - 2 * (x - 252) / 84; return tail(x, ax - s * rr, 8); }).join('')).join('')).join('');
  /* the counter: counts 0 → calc's power, tenths of a MW, in HTML (a CSS counter); its resting value is the calc value */
  const N10 = Math.round(MW * 10), canCount = `${Math.floor(N10 / 10)}.${N10 % 10}` === f(MW, 1);
  /* the cars: one per CAR_KW, in tiles of ten: each tile is one car big enough to read as a car (a second, fainter car
     behind it says "a stack"), 11 tiles a row; the last tile is the rest, a car cut to rest/10 of its length over a faint
     whole one. They land in three waves, one animation per tile */
  const n = Math.round(M.cars), full = Math.floor(n / 10), rest = n % 10, G = full + (rest ? 1 : 0), cy0 = 384, COLS = 11, RP = 21, CP = 36.2, CW = 29;
  /* two arrangements, chosen by the stage's shape (the player's dock query, player.css): on a phone or a narrow stage the
     cars sit under the engine, 11 tiles a row, as drawn; on a wide stage (a desktop's picture column, about twice as wide
     as it is tall) the counter, the cars' caption and the cars stand to the right of the engine, WC tiles a row, so the
     picture fills the column (lane T1: it was drawn 356 px wide in an 837 px column at 1280×800). The wide places are CSS
     translates (.hkw: --wx, --wy) from the drawn ones, so the cues, the count and the landing animation are the same
     elements in both. LP.crop fits whichever is shown; the player crops again when the dock query flips (player.js) */
  const WC = 9, PX = 430, PW = (WC - 1) * CP + CW, PC = r1(PX + PW / 2), WY = 36;   // the wide panel: left edge, width, centre, top
  const wv = (dx, dy) => `--wx:${r1(dx)}px;--wy:${r1(dy)}px`;
  const cars = Array.from({ length: G }, (_, i) => { const w = Math.floor(i * 3 / G), w0 = Math.ceil(w * G / 3), x = 4 + (i % COLS) * CP, y = cy0 + Math.floor(i / COLS) * RP;
    return `<use href="#${i < full ? 'hkc10' : 'hkcr'}" x="${r1(x)}" y="${y}" class="hkw" style="--d:${w * 650 + (i - w0) * 35};${wv(PX + (i % WC) * CP - x, WY + 154 + Math.floor(i / WC) * RP - y)}"/>`; }).join('');
  const H = cy0 + (Math.ceil(G / COLS) - 1) * RP + 16, HW = ax + 146;   // the drawn box, narrow and wide
  const halo = 'paint-order:stroke;stroke:var(--stage);stroke-width:5px;stroke-linejoin:round';
  return `<svg viewBox="0 0 ${o.end ? `${END.W} ${END.H}` : `400 ${H}`}" role="img" aria-label="${o.label}">
  <defs><g id="hkcar"><path d="M.5 11V7.6Q.5 6.1 2.1 5.8L6.6 5.1 10.2 1.2H19L22.8 5.1 26.6 5.7Q28.4 6 28.4 7.9V11Z" class="hkcb"/><path d="M11 2.7H14.3V5.1H8.6ZM15.8 2.7H18.3L20.6 5.1H15.8Z" class="hkcw"/><circle cx="7" cy="11.2" r="2.7" class="hkwh"/><circle cx="22" cy="11.2" r="2.7" class="hkwh"/></g>
  <g id="hkc10"><use href="#hkcar" x="3" y="-3" class="hkbk"/><use href="#hkcar"/></g><clipPath id="hkcrc"><rect x="-1" y="-2" width="${r1(CW * rest / 10 + 1)}" height="18"/></clipPath><g id="hkcr"><use href="#hkcar" class="hkbk"/><use href="#hkcar" clip-path="url(#hkcrc)"/></g>
  <radialGradient id="hkglow"><stop offset="0" style="stop-color:var(--stage-glow)"/><stop offset="1" style="stop-color:var(--stage-glow);stop-opacity:0"/></radialGradient>
  <clipPath id="hkfc"><path d="${fan}"/></clipPath></defs>
  <style>${CSS_ONCE}
  svg g.hook text{font:21px var(--f-ui);fill:var(--tri-2,var(--ink-2));${halo}}.item svg g.hook text{stroke:var(--surface)}
  svg g.hook text.hd{font-size:21px;letter-spacing:.08em;fill:var(--tri-2,var(--ink-2))}svg g.hook text.q{font:700 64px var(--f-serif,var(--f-ui));fill:var(--tri-1,var(--ink))}
  .hook .clk{animation:hkclk 2.4s linear infinite}@keyframes hkclk{to{--hkt:1}}
  .hook .nac,.hook .cowl{fill:var(--tri-2,var(--ink-2));fill-opacity:.32;stroke:var(--tri-2,var(--ink-2));stroke-width:1.2}
  .hook .hub{fill:var(--stage-glow);stroke:var(--tri-l,var(--line))}.hook .spn{fill:var(--tri-2,var(--ink-2));fill-opacity:.7}
  .hook .fan{fill:var(--q-blade);fill-opacity:.28;stroke:var(--q-blade);stroke-width:1.2}.hook .bl{stroke:var(--q-blade);stroke-width:2.4;transform:translateY(calc(mod(var(--hkt) * 88, 11) * 1px))}
  .hook .ro{fill:var(--tri-2,var(--ink-2));fill-opacity:.75}.hook .st{fill:var(--tri-3,var(--ink-3));fill-opacity:.5}.hook .rh{fill:var(--temp-4)}.hook .rl{fill:var(--temp-3);fill-opacity:.8}
  .hook .ogv{fill:var(--tri-3,var(--ink-3));fill-opacity:.8}.hook .cb{fill:var(--temp-4);fill-opacity:.85}.hook .fl{fill:var(--temp-5)}
  .hook .h2,.hook .h3,.hook .h1,.hook .h-1,.hook .h-3{fill:none;stroke:var(--q-swirl);stroke-linecap:round}.hook .h2{stroke-width:.9;stroke-opacity:.3;stroke-dasharray:2.5 3.5}.hook .h3{stroke-width:3.2;stroke-opacity:.75}.hook .h1{stroke-width:2.2;stroke-opacity:.55}.hook .h-1{stroke-width:1.3;stroke-opacity:.32}.hook .h-3{stroke-width:.9;stroke-opacity:.2}
  .hook .p0,.hook .p-3,.hook .p-1,.hook .p1,.hook .p3,.hook .p2,.hook .px,.hook .c0,.hook .c1{fill:none;stroke-linecap:round}
  .hook .p0{stroke:var(--tri-2,var(--ink-2));stroke-width:3;stroke-opacity:.55}.hook .p-3,.hook .p-1,.hook .p1,.hook .p3,.hook .p2{stroke:var(--q-swirl)}.hook .p-3{stroke-width:2.4;stroke-opacity:.3}.hook .p-1{stroke-width:3.6;stroke-opacity:.5}.hook .p1{stroke-width:5.4;stroke-opacity:.85}.hook .p3{stroke-width:7.5}.hook .p2{stroke-width:2.6;stroke-opacity:.3}
  .hook .px{stroke:var(--tri-1,var(--ink));stroke-width:5.5}.hook .c0{stroke:var(--tri-1,var(--ink));stroke-width:3.6;stroke-opacity:.6}.hook .c1{stroke:var(--temp-4);stroke-width:4.5}
  .hook .ld{stroke:var(--tri-2,var(--ink-2));stroke-width:1.5}.hook .rm{display:none}.hook .rm line{stroke:var(--tri-2,var(--ink-2));stroke-width:2;stroke-opacity:.7;stroke-linecap:round}
  @media (prefers-reduced-motion:reduce){.hook .rm{display:inline}}
  .hkmw{font:600 38px/44px var(--f-mono,var(--f-ui));color:var(--tri-1,var(--ink));text-align:right;white-space:nowrap;--hkn:var(--hkto);--hki:calc((var(--hkn) - 5) / 10);--hkd:calc(var(--hkn) - var(--hki) * 10);counter-reset:hki var(--hki) hkd var(--hkd)}
  .hkmw::after{content:counter(hki) "." counter(hkd) "\\a0MW"}.at .hkmw{animation:hkcount 2.4s cubic-bezier(.2,.75,.3,1) .25s backwards}@keyframes hkcount{from{--hkn:0}}
  .hkcb{fill:var(--tri-2,var(--ink-2))}.hkcw{fill:var(--stage,var(--surface))}.hkwh{fill:var(--tri-1,var(--ink))}.hkbk{opacity:.3}.hook .cars.at>use{animation:hkland .5s cubic-bezier(.3,1.5,.6,1) backwards;animation-delay:calc(var(--d) * 1ms)}@keyframes hkland{from{opacity:0;transform:translateY(-26px)}}
  .hook .at text.q{animation:hkq 1.6s ease-in-out .2s 2}@keyframes hkq{50%{opacity:.35}}.hook .hkwf{display:none}
  @media (min-width:1024px) and (min-height:521px){.hook .hkw{translate:var(--wx) var(--wy)}.hook .hkc{text-anchor:middle;translate:-89px 0}.hkmw{text-align:center}.hook .hknf{display:none}.hook .hkwf{display:inline}}${o.end ? END.css : ''}</style>
  <g class="hook">${o.end ? `<rect x="0" y="0" width="${END.W}" height="${END.H}" fill="none"/><g transform="${END.eng}">` : `<rect x="0" y="0" width="400" height="${H}" fill="none" class="hknf"/><rect x="0" y="0" width="${r1(PX + PW)}" height="${HW}" fill="none" class="hkwf"/>
  <text x="6" y="20" class="hd">ESN 011 · TAKE-OFF</text>`}
  <ellipse cx="200" cy="${ax}" rx="200" ry="120" fill="url(#hkglow)"/>
  <g class="clk">
   <path d="${nac}" class="nac"/><path d="${hub}" class="hub"/><path d="${cowl}" class="cowl"/>${rows}${comb}<path d="${ogv}" class="ogv"/>
   <path d="${fan}" class="fan"/><g clip-path="url(#hkfc)"><g class="bl">${blades}</g></g><path d="${spin}" class="spn"/>
   ${guide(false)}<g>${swirl(false)}</g><g>${core}</g>${guide(true)}<g>${straight}${swirl(true)}</g>
  </g>
  <g class="rm">${streaks}</g>${o.end ? `</g>${END.body}` : `
  <!-- the labels come before the counter, and carry a line: the player's sentence-0 reset reads that line's style, so the
       counter is seen without .at once and its count starts again with the voice -->
  <g data-at="0"><line x1="93" y1="${ax + 98}" x2="93" y2="${ax + 66}" class="ld"/><text x="97" y="${ax + 116}" text-anchor="end">fan</text><text x="97" y="${ax + 140}" text-anchor="end" class="rm">${f(M.N1, 0)} rpm</text>
   <text x="372" y="${ax + 6}" text-anchor="middle">core</text>
   <text x="394" y="${ax + 116}" text-anchor="end">bypass air: ${f(M.BPR)} kg round the core</text><text x="394" y="${ax + 140}" text-anchor="end">for every 1 kg in it</text></g>
  <g data-at="0" class="hkw" style="${wv(PC - 305, WY - 2)}">${canCount ? `<foreignObject x="214" y="2" width="182" height="44"><div xmlns="http://www.w3.org/1999/xhtml" class="hkmw" style="--hkto:${N10}"></div></foreignObject>` : `<text x="394" y="40" text-anchor="end" class="hkc" style="font:600 38px var(--f-mono,var(--f-ui));fill:var(--tri-1,var(--ink))">${f(MW, 1)} MW</text>`}
   <text x="394" y="66" text-anchor="end" class="hkc">into the bypass air alone</text></g>
  <g data-at="2"><text x="374" y="${ax - 35}" text-anchor="middle" class="q">?</text></g>
  <g data-at="1" class="hkw" style="${wv(PC - 200, WY + 142 - cy0)}"><text x="200" y="${cy0 - 38}" text-anchor="middle">≈ ${f(M.cars)} car engines at full power,</text><text x="200" y="${cy0 - 13}" text-anchor="middle">${f(M.A.CAR_KW)} kW each · one tile = ten cars</text></g>
  <g class="cars" data-at="1">${cars}</g>`}
  </g></svg>`;
};
P.end = HOOK({ end: true, label: `ESN 011 cut open from the side again, the bypass air swirling behind the fan, which puts ${f(MW, 1)} megawatts into it. Under it, what the one equation set: the swirl, V theta 2 of ${f(M.T.Vt, 1)} metres per second, turning the same way as the fan; the angles, the tip's relative flow turned from beta 1, ${f(M.T.b1, 1)} degrees, to beta 2, ${f(M.T.b2, 1)} degrees; and the limit, a gauge with W2 over W1 at ${f(M.T.DH, 2)}, above the rule of thumb of about ${f(M.A.DH_MIN, 2)}. Then the way on: a slower fan needs a gearbox, or more low-pressure turbine stages to drive it; the LP turbine is marked.` });
P.hook = HOOK({ label: `ESN 011 cut open from the side, drawn, not to scale. Air pours in straight. Past the fan it corkscrews round the core, swirling, brighter than before; vanes behind the fan straighten it and the bypass air leaves bright. The fan's power into the bypass air counts up to ${f(MW, 1)} megawatts, the power of about ${f(M.cars)} car engines, drawn as tiles of ten cars. A question mark sits where the bypass air leaves: where does that power go?` });
})();
