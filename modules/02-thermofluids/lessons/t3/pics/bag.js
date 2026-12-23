/* t3 pictures · bag: the opening picture. A sealed crisp bag on a tray table by the window swells while the aircraft climbs, and
   settles on the way down. One loop: ground (0 %) → climb → high up (42-56 %) → descent. Transform and opacity only. Reduced motion:
   the still at the top of the climb. The words change with the view, so no label is ever wrong. The bag's own word is drawn, not text: the page moves text that lies on a shape.
   data-obj names an object, data-by a label beside it: the coming layout.mjs L10 checks them. */
(function () {
'use strict';
const P = window.T3P;
const D = '9s', S = 0.66;   // the slack bag's height as a share of the full one
const cloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="34" ry="11"/><circle cx="-12" cy="-7" r="12"/><circle cx="7" cy="-10" r="15"/><circle cx="23" cy="-4" r="9"/></g>`;
P.bag = `<svg class="t3 t3b" viewBox="0 0 460 250" role="img" aria-label="A sealed bag of crisps lies on a tray table beside an aircraft window. As the aircraft climbs from the runway to high above the clouds, the bag swells. On the way down it goes slack again.">
<defs>
<linearGradient id="t3-bag-wall" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#4a5160"/><stop offset=".55" stop-color="#343b48"/><stop offset="1" stop-color="#222833"/></linearGradient>
<linearGradient id="t3-bag-frame" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#d9d8d3"/><stop offset=".5" stop-color="#9ba0a8"/><stop offset="1" stop-color="#565d69"/></linearGradient>
<linearGradient id="t3-bag-sky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#56657b"/><stop offset="1" stop-color="#c3cbd6"/></linearGradient>
<linearGradient id="t3-bag-high" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#141b28"/><stop offset="1" stop-color="#71829b"/></linearGradient>
<linearGradient id="t3-bag-land" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#7c837e"/><stop offset="1" stop-color="#4b524e"/></linearGradient>
<linearGradient id="t3-bag-tray" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#c9c8c3"/><stop offset=".3" stop-color="#8c9198"/><stop offset="1" stop-color="#4a515d"/></linearGradient>
<linearGradient id="t3-bag-foil" x1="0" x2=".25" y1="0" y2="1"><stop offset="0" stop-color="#fbfaf6"/><stop offset=".3" stop-color="#d3d5d8"/><stop offset=".68" stop-color="#8f96a1"/><stop offset="1" stop-color="#4d5562"/></linearGradient>
<linearGradient id="t3-bag-seal" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#e9e7e0"/><stop offset="1" stop-color="#7b828d"/></linearGradient>
<radialGradient id="t3-bag-shade"><stop offset="0" stop-color="#10141b" stop-opacity=".75"/><stop offset="1" stop-color="#10141b" stop-opacity="0"/></radialGradient>
<clipPath id="t3-bag-pane"><rect x="329" y="29" width="92" height="124" rx="40"/></clipPath><clipPath id="t3-bag-room"><rect width="460" height="250" rx="14"/></clipPath></defs>
<style>.t3b text{font:600 22px var(--f-ui);fill:#f4f1ea}
.t3b :is(.body,.seal,.crease,.land,.deck,.hi,.lo,.up,.sh){animation:${D} ease-in-out infinite}
.t3b .body{transform-origin:176px 206px;animation-name:t3-body}.t3b .seal{animation-name:t3-seal}.t3b .crease{animation-name:t3-crease}.t3b .sh{transform-origin:176px 208px;animation-name:t3-sh}
.t3b .land{animation-name:t3-land}.t3b .deck{animation-name:t3-deck}.t3b .hi{animation-name:t3-hi}.t3b .lo{animation-name:t3-lo}.t3b .up{animation-name:t3-up}
@keyframes t3-body{0%,4%{transform:scale(1.03,${S})}42%,58%{transform:none}96%,100%{transform:scale(1.03,${S})}}
@keyframes t3-seal{0%,4%{transform:translateY(${((1 - S) * 44).toFixed(1)}px)}42%,58%{transform:none}96%,100%{transform:translateY(${((1 - S) * 44).toFixed(1)}px)}}
@keyframes t3-crease{0%,4%{opacity:.9}36%,64%{opacity:.12}96%,100%{opacity:.9}}
@keyframes t3-sh{0%,4%{transform:none}42%,58%{transform:scaleX(.92)}96%,100%{transform:none}}
@keyframes t3-land{0%,4%{transform:none}34%,66%{transform:translateY(96px)}96%,100%{transform:none}}
@keyframes t3-deck{0%,6%{transform:translateY(-95px)}42%,58%{transform:none}94%,100%{transform:translateY(-95px)}}
@keyframes t3-hi{0%,8%{opacity:0}42%,58%{opacity:1}92%,100%{opacity:0}}
@keyframes t3-lo{0%,7%{opacity:1}11%,89%{opacity:0}93%,100%{opacity:1}}@keyframes t3-up{0%,30%{opacity:0}36%,64%{opacity:1}70%,100%{opacity:0}}
html.rm .t3b *{animation:none!important}html.rm .t3b .lo{opacity:0}html.rm .t3b .land{transform:translateY(96px)}html.rm .t3b .crease{opacity:.12}
/* the picture's own column can be 284 px wide (Review on a desktop): larger words there, chosen by that width, not the window's */
:is(.pic,.u-fig,#u-fig):has(svg.t3b){container:t3-bag/inline-size}@container t3-bag (max-width:345px){.t3b text{font-size:25px}}
@media(prefers-reduced-motion:reduce){.t3b *{animation:none!important}.t3b .lo{opacity:0}.t3b .land{transform:translateY(96px)}.t3b .crease{opacity:.12}}</style>
<g clip-path="url(#t3-bag-room)"><rect class="backdrop" width="460" height="250" fill="url(#t3-bag-wall)"/><path d="M0 172H460" stroke="#1c2027" stroke-width="2" opacity=".6"/><path d="M0 174H460" stroke="#6b727e" stroke-width="1" opacity=".5"/>
<rect x="315" y="15" width="120" height="152" rx="54" fill="url(#t3-bag-frame)" data-obj="window"/><rect x="324" y="24" width="102" height="134" rx="45" fill="#2b313b"/>
<g clip-path="url(#t3-bag-pane)"><rect x="329" y="29" width="92" height="124" fill="url(#t3-bag-sky)"/><rect class="hi" x="329" y="29" width="92" height="124" fill="url(#t3-bag-high)"/>
<g class="land"><rect x="320" y="104" width="110" height="60" fill="url(#t3-bag-land)"/><path d="M371 104h6l34 50h-76z" fill="#3a414b"/><path d="M374 110v7M374 123v9M374 139v12" stroke="#f4f1ea" stroke-width="2"/><path d="M320 104q22-9 40-3t34-2 36 5z" fill="#6d757c"/></g>
<g class="deck" fill="#e6e8ea">${cloud(350, 140, 1)}${cloud(398, 148, 1.15)}${cloud(374, 118, .6)}</g>
<path d="M341 40q-7 30-4 66l18-74z" fill="#fff" opacity=".16"/></g>
<rect x="18" y="208" width="332" height="12" rx="4" fill="url(#t3-bag-tray)"/><rect x="18" y="208" width="332" height="2" rx="1" fill="#f4f1ea" opacity=".6"/><path d="M52 220h20v30H52zM292 220h20v30h-20z" fill="#2b313b"/>
<ellipse class="sh" cx="176" cy="210" rx="118" ry="8" fill="url(#t3-bag-shade)"/>
<g class="seal"><path d="M72 142l-20-5 3 8-3 8 3 8-3 8 3 8-3 7 20-5zM280 142l20-5-3 8 3 8-3 8 3 8-3 8 3 7-20-5z" fill="url(#t3-bag-seal)"/><path d="M58 142v36M64 143v34M294 142v36M288 143v34" stroke="#59606b" stroke-width="1.2"/></g>
<g class="body" data-obj="bag"><path d="M70 140C104 96 142 92 176 92S248 96 282 140C287 156 287 166 282 180C250 204 214 207 176 207S102 204 70 180C65 166 65 156 70 140Z" fill="url(#t3-bag-foil)"/>
<path d="M96 124c24-18 50-23 82-23s40 3 56 11c-34-4-88-4-138 12z" fill="#fff" opacity=".6"/><path d="M80 186c30 16 60 19 96 19s70-4 98-20c-40 9-150 11-194 1z" fill="#1c2027" opacity=".28"/>
<g class="crease" fill="none" stroke="#4d5562" stroke-width="2"><path d="M74 146q26 4 42-10M74 160q30 0 50 8M75 174q24-4 40 8M278 146q-24 5-42-8M278 160q-28 1-46 9M277 174q-22-3-38 8M150 97q10 12 34 6"/></g>
<rect x="112" y="138" width="128" height="42" rx="8" fill="#f4f1ea" opacity=".88"/><g fill="none" stroke="#2b313b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M13 3Q10 0 6.5 0Q0 0 0 11T6.5 22Q10 22 13 19" transform="translate(128 148)"/><path d="M0 22V0H6Q12 0 12 6T6 12H0M6 12L12 22" transform="translate(148 148)"/><path d="M6 0V22" transform="translate(161 148)"/><path d="M12 3Q10 0 6 0Q0 0 0 5.5T6 11T12 16.5T6 22Q2 22 0 19" transform="translate(174 148)"/><path d="M0 22V0H6Q12 0 12 6T6 12H0" transform="translate(193 148)"/><path d="M12 3Q10 0 6 0Q0 0 0 5.5T6 11T12 16.5T6 22Q2 22 0 19" transform="translate(212 148)"/></g></g>
<text data-at="2" x="24" y="38" data-by="bag"><tspan x="24">sealed: </tspan><tspan x="24" dy="1.1em">no air gets in</tspan></text><text class="lo" x="375" y="196" text-anchor="middle" data-by="window">on the ground</text><text class="up" x="375" y="196" text-anchor="middle" data-by="window">high up</text></g></svg>`;
})();
