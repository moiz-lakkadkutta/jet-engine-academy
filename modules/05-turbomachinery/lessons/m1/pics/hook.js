/* m1 pictures · the opening scene and the closing one. Step pictures: P.hook (step 1) and P.end (step 14). */
(function () {
'use strict';
const LP = window.LP, M = window.M1, f = LP.f, P = window.M1P = window.M1P || {}, JP = window.JetPics;
const MW = M.P / 1e6;
/* HOOK (owner-approved 2026-12-22; style: soft metal, one light from the upper left). ESN 011 cut open along its axis (the kit's
   JetPics.engineCut, shared with c1). Not to scale, and the swirl is drawn far steeper than it is (two turns, so it reads as a
   corkscrew; step 2 shows it to scale).
   What the viewer sees: air pours in, dim and straight, as many bypass dots per core dot as calc's bypass ratio. Past the fan the
   bypass air corkscrews round the core cowl (pink: swirl, --q-swirl): bright in the duct on the near side, a faint phantom where it
   passes in front of the core, dim on the far side, hidden behind the core. The outlet guide vanes straighten it and it leaves
   bright and straight. The core air is a separate, sparser stream; it heats in the combustor.
   Sentence 0: the parts are named and the power counts up from 0 to calc's value. Sentence 1: the cars land, ten to a tile, in three
   waves. Sentence 2: the question mark where the bypass air leaves.
   Two arrangements (see the cars): on a phone the counter and the cars sit under the engine; on a desktop's wide picture column
   they stand to the right of it, so the picture fills the column.
   Reduced motion: still dots, a speed streak behind each straight-moving dot, and the fan's speed in rpm (calc's N1). */
const K = .92, TX = 78, AX = 158, { Ro, Ri, Rc, OGV } = JP.ENGINE, { r1, lerp, metal: g } = JP, e = JP.engineCut({ p: 'hk', spin: '.3s', tint: 'var(--q-blade)' });   // K, TX, AX: the engine's scale and place
const R1 = 64, R2 = 73, KC = 2, KB = Math.round(M.BPR * KC / 2), VB = 144, LB = VB / KB, LC = 54, X0 = -82, SW0 = 31, SW1 = OGV - 2, TURNS = 2, LEAN = .22;
const poly = p => 'M' + p.map(q => r1(q[0]) + ' ' + r1(q[1])).join('L');
/* dots on a path: a dash pattern of round dots, k of them pass a point per loop */
const dots = (d, c, lam, k, off = 0) => `<path d="${d}" class="hkp ${c}" style="stroke-dasharray:.01 ${r1(lam)};--a:${r1(off)}px;--b:${r1(off - k * lam)}px"/>`;
/* reduced motion: a speed streak behind each dot on the straight streamlines */
const tail = d => `<path d="${d}" class="rm tl" style="stroke-dasharray:7 ${r1(LB - 7)};stroke-dashoffset:11px"/>`;
/* the swirl: four strands a quarter turn apart at mid-duct, two turns from the fan to the vanes, the near side leaning downstream.
   n: near side, in the duct; g: near side, in front of the core (a phantom); f: far side, in the duct. Each run keeps its place in the
   dot pattern (u.s), so the dots go round the core and come out again in step */
const helix = t0 => { const p = []; for (let x = SW0; x <= SW1 + .01; x += 3) { const t = t0 + TURNS * 2 * Math.PI * (x - SW0) / (SW1 - SW0), z = Math.sin(t), r = 68; p.push([x + LEAN * 20 * z, -r * Math.cos(t), z]); }
  let L = 0; p.forEach((q, i) => { if (i) L += Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]); q[3] = L; }); const lam = LB * .3 * L / (SW1 - SW0), runs = []; let c;
  p.forEach(q => { const z = q[2], duct = Math.abs(q[1]) > lerp(Rc, q[0]) + 2, b = z >= -1e-9 ? duct ? 'n' : 'g' : duct ? 'f' : ''; if (!c || c.b !== b) { c = { b, p: c ? [c.p[c.p.length - 1]] : [] }; c.s = c.p[0] ? c.p[0][3] : q[3]; runs.push(c); } c.p.push(q); });
  return runs.filter(u => u.b && u.p.length > 1).map(u => ({ ...u, d: poly(u.p), lam })); };
const hx = [0, 1, 2, 3].flatMap(k => helix(k * Math.PI / 2)), LH = hx.reduce((a, u) => a + u.lam, 0) / hx.length, sw = b => { const us = st => hx.map((u, i) => u.b !== b ? '' : `<use href="#hkh${i}"${st(u)}/>`).join(''); return `<g class="hkh ${b}">${us(() => '')}</g><g class="hkq ${b}">${us(u => ` style="--a:${r1(u.s)}px"`)}</g>`; };
const two = f => f(-1) + f(1), mid = x => (lerp(Ro, x) + lerp(Ri, x)) / 2;
const inn = two(s => [R1, R2].map(r => dots(`M${X0} ${s * (r - 5)}L-30 ${s * (r - 4)}L4 ${s * r}`, 'i', LB, KB) + tail(`M${X0} ${s * (r - 5)}L-30 ${s * (r - 4)}L4 ${s * r}`)).join(''));
const out = two(s => [R1, R2].map(r => dots(`M${OGV + 12} ${s * r}L172 ${s * (r - 1)}L290 ${s * (r - 3)}`, 'o', LB, KB) + tail(`M${OGV + 12} ${s * r}L172 ${s * (r - 1)}L290 ${s * (r - 3)}`)).join(''));
const cor = two(s => dots(poly([[X0, 31], [0, 33], [38, 34], ...[60, 84, 112, 140].map(x => [x, mid(x)])].map(q => [q[0], s * q[1]])), 'ci', LC, KC) + dots(poly([...[172, 188, 205, 222, 242].map(x => [x, mid(x)]), [286, 19], [320, 17]].map(q => [q[0], s * q[1]])), 'ch', LC, KC));
/* the engine with its air, and what it needs in <defs> and <style>: the opening and the closing picture share it */
const scene = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${e.wall}${sw('f')}${e.core}${cor}${e.front}${inn}${sw('g')}${sw('n')}${out}</g>`;
const SDEFS = e.defs + hx.map((u, i) => `<path id="hkh${i}" d="${u.d}"/>`).join('');
const SCSS = `.hook .hkp{fill:none;stroke-linecap:round;stroke-dashoffset:var(--a);animation:hkp 2.4s linear infinite}@keyframes hkp{from{stroke-dashoffset:var(--a)}to{stroke-dashoffset:var(--b)}}
  .hook .i{stroke:${g(69)};stroke-width:3.4;stroke-opacity:.75}.hook .o{stroke:var(--tri-1,var(--ink));stroke-width:5.6}.hook .ci{stroke:${g(95)};stroke-width:3.8}.hook .ch{stroke:var(--temp-4);stroke-width:4.8}
  .hook .hkh{fill:none;stroke:var(--q-swirl);stroke-width:2.6;stroke-opacity:.55}.hook .hkh.g{stroke-width:1.2;stroke-opacity:.38}.hook .hkh.f{stroke-width:1.2;stroke-opacity:.2}
  .hook .hkq{fill:none;stroke:var(--q-swirl);stroke-linecap:round;stroke-dasharray:.01 ${r1(LH)}}.hook .hkq use{--b:calc(var(--a) - ${r1(LH) * KB}px);stroke-dashoffset:var(--a);animation:hkp 2.4s linear infinite}.hook .hkq.n{stroke-width:6}.hook .hkq.g{stroke-width:2.8;stroke-opacity:.45}.hook .hkq.f{stroke-width:3;stroke-opacity:.45}
  .hook .ld{stroke:var(--tri-2,var(--ink-2));stroke-width:1.5}.hook .rm{display:none}.hook .tl{fill:none;stroke:var(--tri-2,var(--ink-2));stroke-width:2;stroke-opacity:.7}@media (prefers-reduced-motion:reduce){.hook .rm{display:inline}}html.rm .hook .rm{display:inline}html.rm .hook *{animation:none!important}
  ${e.css}`;
/* END (step 14, P.end): the payoff. Back to step 1's engine, its power now explained: the fan and its 40.5 MW, and under
   it the three things the one equation set, one after another while sentence 0 says them: the swirl (a small front ring,
   turning clockwise, and Vθ₂), the angles (the tip's two triangles to scale, W₁ at β₁ and W₂ at β₂ on the same Cx and U)
   and the limit (de Haller's gauge, the needle at W₂/W₁, the rule of thumb's tick). Sentence 1, the way on: a slower fan
   is the design task; the line says what it costs at engine level, and the LP turbine lights up in the drawing.
   Every number from calc. Reduced motion: the panels are simply there at their sentence. */
const END = (() => {
  const T = M.T, R = Math.PI / 180, W = 458, H = 226, EK = .5, q = (k, h) => `<g data-q="${k}">${h}</g>`, r1 = v => +v.toFixed(1);
  const eng = `translate(0 ${r1(32 - 76 * EK)}) scale(${EK})`, E = ([x, r]) => [r1((TX + x * K) * EK), r1(32 - 76 * EK + (AX - r * K) * EK)];   // step 1's engine, half size, top left; E: its points (x, radius) here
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
  /* the LP turbine in the half-size engine (its rows stand at x 191-224, radius up to 39), ringed in sentence 1 */
  const lt = E([207, 0]), lr = E([229, 47]);
  const body = `${JP.ARROW('hkah', 4.5)}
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
  .hook:has(.nx.at) .hklp{animation:hklp 1.2s ease-in-out 2}@keyframes hklp{50%{fill-opacity:.3}}
  svg g.hook.fin text{font-size:22.5px!important}svg g.hook.fin text.mw{font-size:30px!important}   /* its own sizes: the opening's styles, still in the page after the end, name .hook too */
  @media (prefers-reduced-motion:reduce){.hook .end *,.hook .end,.hook .hklp{animation:none!important}}`;
  return { W, H, eng, body, css };
})();
/* the opening */
{
  /* the cars: one per CAR_KW, in tiles of ten: each tile is one car big enough to read as a car (a second, fainter car behind it says
     "a stack"); the last tile is the rest, a car cut to rest/10 of its length over a faint whole one. They land in three waves, one
     animation per tile.
     Two arrangements, chosen by the stage's shape (the player's dock query, player.css, and 640 px in the picture's own column, where its 804 units keep 14 px labels): as drawn, under the engine, COLS tiles a row;
     on a wide stage beside it, WC tiles a row. The wide places are CSS translates (.hkw: --wx, --wy) from the drawn ones, so the cues,
     the count and the landing are the same elements in both. LP.crop fits the frame of whichever is shown (.hknf, .hkwf); nothing
     moves outside it, so the crop holds still. */
  const n = Math.round(M.cars), full = Math.floor(n / 10), rest = n % 10, G = full + (rest ? 1 : 0), COLS = 11, CX = 3, CY = 430, CP = 36.2, RP = 22, WC = 9, WX = 424, WY = 168, WP = 38.5, WR = 26, CW = 29;
  const nv = (dx, dy) => `;--nx:${r1(dx)}px;--ny:${r1(dy)}px`, NW = 7, lv = (x, y) => `;--lx:${r1(x)}px;--ly:${r1(y)}px`, NL = 14, mv = (x, y) => `;--mx:${r1(x)}px;--my:${r1(y)}px`;   // the places in a narrow column, NW tiles a row; in a low window's narrow column (down to 242 x 260 px), NL small tiles a row; and on an upright phone under 800 px high (328 x 244 px and up), NL a row
  const wv = (dx, dy) => `--wx:${r1(dx)}px;--wy:${r1(dy)}px`;
  const cars = Array.from({ length: G }, (_, i) => { const w = Math.floor(i * 3 / G), w0 = Math.ceil(w * G / 3), x = CX + (i % COLS) * CP, y = CY + Math.floor(i / COLS) * RP;
    return `<use href="#${i < full ? 'hkc10' : 'hkcr'}" x="${r1(x)}" y="${y}" class="hkw" style="--d:${w * 650 + (i - w0) * 35};${wv(WX + (i % WC) * WP - x, WY + Math.floor(i / WC) * WR - y)}${nv(6 + (i % NW) * 42.6 - x, 366 + Math.floor(i / NW) * 24 - y)}${lv(1 + (i % NL) * 18.6 - .6 * x, 255 + Math.floor(i / NL) * 12.5 - .6 * y)}${mv(1 + (i % NL) * 28.6 - .8 * x, 269 + Math.floor(i / NL) * 17 - .8 * y)}"/>`; }).join('');
  const PANEL = wv(398, -280) + nv(-50, -68) + lv(-69, -162) + mv(-120, -125), CAP = wv(398, -260) + nv(-50, -62) + lv(-69, -166) + mv(0, -150), by = o => ` data-by="${o}"`, LO = 'class="lo" display="none"', T = (x, y, s, a, c, on = '') => `<text x="${x}" y="${y}"${a ? ` text-anchor="${a}"` : ''}${c ? ` class="${c}"` : ''}${on}>${s}</text>`;
  const labels = (fx, fy, lead, core, b, h) => `<path d="${lead}" stroke="var(--tri-2,var(--ink-2))" stroke-width="1.5"/>${T(fx, fy, 'fan', 'middle', '', by('engine'))}${T(...core, 'core', 'end', '', by('engine'))}${T(...b, `${BPR} the core`, 'end', 'k')}${T(b[0], b[1] + h, 'for every 1 kg in it', 'end', 'k')}`;
  const WIDE = '.hook .hkw{translate:var(--wx) var(--wy)}.hook .hknf{display:none}.hook .hkwf{display:inline}';
  const css = `svg g.hook text{font:500 19px var(--f-ui);fill:var(--tri-1,var(--ink))}svg g.hook text.k{fill:var(--tri-2,var(--ink-2))}svg g.hook text.hd{letter-spacing:.06em;font-size:18px}svg g.hook text.q{font-weight:700;font-size:54px}svg g.hook text.mw{font-weight:700;font-size:36px}@media (max-width:599.98px){svg g.hook text{font-size:20.3px}svg g.hook text.hd{font-size:20.3px;letter-spacing:.03em}}svg g.hook.nar text{font-size:16.6px}svg g.hook.nar text.hd{letter-spacing:.03em}svg g.hook.nar text.q{font-size:44px}
  ${JP.counterProps('hk')}${JP.counterCss({ prefix: 'hk', decimals: 1, unit: 'MW', font: '700 36px/44px var(--f-ui)', align: 'center', sep: '\n  ' })}
  .hook .cars.at>use{animation:hkland .5s cubic-bezier(.3,1.5,.6,1) backwards;animation-delay:calc(var(--d) * 1ms)}@keyframes hkland{from{opacity:0;transform:translateY(-26px)}}
  .hook .at text.q{animation:hkask 1.6s ease-in-out .2s 2}@keyframes hkask{50%{opacity:.35}}.hook .hkwf{display:none}
  .pic:has(.hook){container:hook-pic/inline-size}@media (min-width:1024px) and (min-height:440px){@container hook-pic (min-width:640px){${WIDE}}}
  @media (min-width:600px) and (min-height:440px){@container hook-pic (max-width:360px){.hook .hkw{translate:var(--nx) var(--ny)}.hook :is(.wi,.hknf){display:none}.hook .lo{display:inline}.hook .mv{transform:var(--c)}}}
  @media (min-width:600px) and (max-height:439.98px){@container hook-pic (min-width:480px){${WIDE}.hook.nar .wi{display:none}.hook.nar .st{display:inline}.hook.nar .sv{transform:var(--s)}}@container hook-pic (max-width:479.98px){.hook .hkw{translate:var(--lx) var(--ly)}.hook:not(.nar) .cars>use{scale:.6}.hook:not(.nar) :is(.wi,.hknf){display:none}.hook .low{display:inline}.hook .mv{transform:var(--l)}svg g.hook:not(.nar) text{font-size:16.8px}svg g.hook:not(.nar) text.hd{font-size:16.4px;letter-spacing:.03em}svg g.hook:not(.nar) text.q{font-size:42px}svg g.hook:not(.nar) text.mw{font-size:36px}}}
  @media (max-width:599.98px) and (max-height:799.98px){.hook:not(.nar) .hkw{translate:var(--mx) var(--my)}.hook:not(.nar) .cars>use{scale:.8}.hook:not(.nar) :is(.wi,.hknf){display:none}.hook .sm{display:inline}.hook .mv{transform:var(--m)}.hook .into{translate:184px -26px}svg g.hook:not(.nar) :is(text,text.hd){font-size:19.2px}svg g.hook:not(.nar) text.q{font-size:44px}svg g.hook:not(.nar) text.mw{font-size:36px}}
  @media (max-width:599.98px) and (max-height:799.98px),(min-width:600px) and (max-height:439.98px){@container hook-pic (max-width:479.98px){:where(html:not(.u-lean)) .hook.nar .wi{display:none}:where(html:not(.u-lean)) .hook.nar .ms{display:inline}:where(html:not(.u-lean)) .hook.nar .sv{transform:var(--m)}:where(html:not(.u-lean)) .hook.nar .cars>use{translate:var(--mx) var(--my)}:where(html:not(.u-lean)) svg g.hook.nar :is(text,text.hd){font-size:20px}:where(html:not(.u-lean)) svg g.hook.nar text.hd{translate:0 -29px}:where(html:not(.u-lean)) svg g.hook.nar text.q{font-size:34px}:where(html:not(.u-lean)) svg g.hook.nar text.mw{font-size:36px}}}
  @media (max-width:389.98px){.hook.nar .ask{translate:-11px -3px}.hook.nar .wi .co{translate:-5px 9px}}
  @media (max-width:599.98px) and (max-height:689.98px){:where(html:not(.u-lean)) .hook.nar :is(.hd,.mt){display:none}}
  @media (max-width:599.98px) and (max-height:599.98px){.hook .into{translate:212px -26px}}`;
  const LABEL = `ESN 011 cut open from the side, drawn, not to scale. Air pours in straight. Past the fan it corkscrews round the core, swirling, brighter than before; vanes behind the fan straighten it and the bypass air leaves bright. The fan puts ${f(MW, 1)} megawatts into the bypass air, the power of about ${f(M.cars)} car engines, drawn as tiles of ten cars. A question mark sits where the bypass air leaves: where does that power go?`;
  const DEFS = `<defs>${SDEFS}<linearGradient id="hkcg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${g(100)}"/><stop offset=".5" stop-color="${g(73)}"/><stop offset="1" stop-color="${g(37)}"/></linearGradient>
<g id="hkcar"><path d="M.5 11V7.6Q.5 6.1 2.1 5.8L6.6 5.1Q9 1.2 11 1.2H18Q20 1.2 22.8 5.1L26.6 5.7Q28.4 6 28.4 7.9V11Z" fill="url(#hkcg)"/><path d="M11.2 2.5H14.3V5.2H8.8ZM15.5 2.5H17.8Q19 2.5 20.8 5.2H15.5Z" fill="${g(8)}"/><path d="M27 7H28.3V8.5H27Z" fill="var(--temp-5)"/><g fill="${g(8)}" stroke="${g(58)}" stroke-width=".9"><circle cx="7" cy="11.2" r="2.7"/><circle cx="22" cy="11.2" r="2.7"/></g></g>
<g id="hkc10"><use href="#hkcar" x="3.5" y="-3.5" opacity=".35"/><use href="#hkcar"/></g><clipPath id="hkcrc"><path d="M0-2H${r1(CW * rest / 10)}V16H0Z"/></clipPath><g id="hkcr"><use href="#hkcar" opacity=".25"/><g clip-path="url(#hkcrc)"><use href="#hkcar"/></g></g></defs>`;
  const BPR = `bypass air: ${f(M.BPR)} kg round`, CARS = `≈ ${f(M.cars)} car engines at full power,`, EACH = `${f(M.A.CAR_KW)} kW each · one tile = ten cars`, RPM = `${f(M.N1, 0)} rpm`;
  const count = (x, y) => JP.counter({ prefix: 'hk', x: x - 78, y: y - 35, w: 156, h: 44, value: MW, decimals: 1, text: f(MW, 1), fallback: T(x, y, `${f(MW, 1)} MW`, 'middle', 'mw') });
  const pic = (w, h, cls, body) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${LABEL}">${DEFS}<style>${SCSS}
  ${css}</style><g class="hook${cls}">${body}</g></svg>`;
  P.hook = pic(400, 512, '', `<rect width="400" height="512" fill="none" class="hknf"/><rect width="780" height="306" fill="none" class="hkwf"/><rect width="300" height="508" fill="none" ${LO}/><rect width="262" height="290" fill="none" class="low" display="none"/><rect width="400" height="316" fill="none" class="sm" display="none"/>${scene(TX, AX, K).replace('<g ', '<g class="mv" data-obj="engine" style="--c:translate(50px,92px) scale(.62);--l:translate(36px,68px) scale(.42);--m:translate(76px,80px) scale(.58)" ')}
  ${T(6, 22, 'ESN 011 · TAKE-OFF', '', 'k hd')}
  <!-- the labels come before the counter: the player's sentence-0 reset is seen before its count starts again with the voice -->
  <g data-at="0"><g class="wi">${labels(56, AX + 116, `M92 ${AX + 72}L64 ${AX + 100}`, [396, AX + 7], [396, AX + 116], 23)}<circle cx="92" cy="${AX + 70}" r="2.5" fill="var(--tri-1,var(--ink))"/>${T(56, AX + 139, RPM, 'middle', 'k rm')}</g>
  <g ${LO}>${labels(40, 177, 'M59 140L47 162', [298, 99], [298, 203], 23)}<circle cx="59" cy="139" r="2.5" fill="var(--tri-1,var(--ink))"/>${T(66, 177, RPM, '', 'k rm')}</g>
  <g class="low" display="none">${labels(16, 126, 'M42 101L31 113', [206, 73], [262, 126], 17)}<circle cx="42" cy="100" r="2" fill="var(--tri-1,var(--ink))"/>${T(0, 143, RPM, '', 'k rm')}</g>
  <g class="sm" display="none">${labels(66, 154, 'M84 124L75 139', [308, 86], [400, 156], 20)}<circle cx="84" cy="124" r="2.5" fill="var(--tri-1,var(--ink))"/>${T(66, 173, RPM, 'middle', 'k rm')}</g></g>
  <g data-at="2"><g class="wi">${T(374, AX - 40, '?', 'middle', 'q')}</g><g ${LO}>${T(276, 66, '?', 'middle', 'q')}</g><g class="low" display="none">${T(172, 52, '?', 'middle', 'q')}</g><g class="sm" display="none">${T(290, 58, '?', 'middle', 'q')}</g></g>
  <g data-at="0" class="hkw" style="${PANEL}">${count(200, 340)}${T(200, 364, 'into the bypass air alone', 'middle', 'into')}</g>
  <g data-at="1" class="hkw" style="${CAP}">${T(200, 388, CARS, 'middle', 'k')}${T(200, 411, EACH, 'middle', 'k', by('cars'))}</g>
  <g class="cars" data-obj="cars" data-at="1">${cars}</g>`);
  /* the same moment on a phone's short, wide Watch stage (lesson.js picNarrow): the numbers beside the engine, the cars in rows of NC */
  const NC = 14, MC = 9, small = Array.from({ length: G }, (_, i) => { const w = Math.floor(i * 3 / G), w0 = Math.ceil(w * G / 3); return `<use href="#${i < full ? 'hkc10' : 'hkcr'}" x="${r1((i % NC) * 36)}" y="${Math.floor(i / NC) * 22}" style="--d:${w * 650 + (i - w0) * 35}${mv((i % MC) * 30.8 - (i % NC) * 36, Math.floor(i / MC) * 15 - Math.floor(i / NC) * 22)}"/>`; }).join('');
  /* .st: the same as a strip, for Watch in a low, wide window (548 x 155 px); the count and the cars are the same elements, moved (--s) */
  /* .ms: the same on an upright phone under 800 px high (328 x 113 px and up) and on one lying on its side (309 x 145 px and up): the car lines beside their tiles, MC a row (--m); the title from 690 px (.mt) */
  const st = (a, b, c = '') => `<g class="wi">${a}</g><g class="st" display="none">${b}</g><g class="ms" display="none">${c}</g>`, at = (x, y, k) => `translate(${x}px,${y}px) scale(${k})`, sv = (s, m) => `class="sv" style="--s:${at(...s)};--m:${at(...m)}"`;
  const FAN = `<path d="M49 112L42 124" stroke="var(--tri-2,var(--ink-2))" stroke-width="1.5"/>${T(38, 137, 'fan', 'middle', '', by('engine'))}${T(60, 137, RPM, '', 'k rm')}${T(229, 88, 'core', 'end', 'co', by('engine'))}`;
  P.hookN = pic(400, 232, ' nar', `<rect width="400" height="232" fill="none" class="wi"/><rect width="624" height="172" fill="none" class="st" display="none"/><rect width="506" height="153" fill="none" class="ms" display="none"/><g class="ms" display="none"><rect y="-28" width="506" height="181" fill="none" class="mt"/></g>${scene(42, 74, .47).replace('<g ', `<g data-obj="engine" ${sv([42, 74, .47], [37, 42, .425])} `)}${T(2, 17, 'ESN 011 · TAKE-OFF', '', 'k hd')}
  <g data-at="0">${st(FAN, FAN, `<path d="M43 77L40 88" stroke="var(--tri-2,var(--ink-2))" stroke-width="1.5"/>${T(36, 103, 'fan', 'middle', '', by('engine'))}${T(62, 103, RPM, '', 'k rm')}${T(180, 49, 'core', '', '', by('engine'))}`)}${st(T(322, 96, BPR, 'middle', 'k') + T(322, 115, 'the core for every', 'middle', 'k') + T(322, 134, '1 kg in it', 'middle', 'k'), T(436, 60, `${BPR} the core`, 'middle', 'k') + T(436, 79, 'for every 1 kg in it', 'middle', 'k'), T(374, 75, BPR, 'middle', 'k') + T(374, 97, 'the core for every 1 kg in it', 'middle', 'k'))}</g>
  <g data-at="2">${st(T(214, 52, '?', 'middle', 'q ask'), T(214, 52, '?', 'middle', 'q'), T(202, 27, '?', 'middle', 'q'))}</g>
  <g data-at="0"><g ${sv([4, -8, 1], [91, -18, .88])}>${count(322, 42)}</g>${st(T(312, 67, 'into the bypass air alone', 'middle'), T(404, 30, 'into the bypass air alone'), T(374, 50, 'into the bypass air alone', 'middle'))}</g>
  <g data-at="1">${st(T(200, 158, CARS, 'middle', 'k') + T(200, 177, EACH, 'middle', 'k', by('cars')), T(436, 105, CARS, 'middle', 'k') + T(436, 124, EACH, 'middle', 'k', by('cars')), T(0, 126, CARS, '', 'k') + T(0, 148, EACH, '', 'k', by('cars')))}</g><g transform="translate(6 188) scale(.77)" ${sv([285, 134, .6], [352, 112, .52])}><g class="cars" data-obj="cars" data-at="1">${small}</g></g>`);
}
P.end = `<svg viewBox="0 0 ${END.W} ${END.H}" role="img" aria-label="ESN 011 cut open from the side again, the bypass air swirling behind the fan, which puts ${f(MW, 1)} megawatts into it. Under it, what the one equation set: the swirl, V theta 2 of ${f(M.T.Vt, 1)} metres per second, turning the same way as the fan; the angles, the tip's relative flow turned from beta 1, ${f(M.T.b1, 1)} degrees, to beta 2, ${f(M.T.b2, 1)} degrees; and the limit, a gauge with W2 over W1 at ${f(M.T.DH, 2)}, above the rule of thumb of about ${f(M.A.DH_MIN, 2)}. Then the way on: a slower fan needs a gearbox, or more low-pressure turbine stages to drive it; the LP turbine is marked."><defs>${SDEFS}</defs><style>${SCSS}
  svg g.hook text{font:21px var(--f-ui);fill:var(--tri-2,var(--ink-2));paint-order:stroke;stroke:var(--stage);stroke-width:5px;stroke-linejoin:round}${END.css}</style>
  <g class="hook fin"><rect width="${END.W}" height="${END.H}" fill="none"/><g transform="${END.eng}">${scene(TX, AX, K)}</g>${END.body}</g></svg>`;
})();
