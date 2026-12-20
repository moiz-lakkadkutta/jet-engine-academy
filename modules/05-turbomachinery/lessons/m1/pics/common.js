/* m1 pictures · common: the arrowhead marker and the picture style every m1 picture shares, from the shared pictures
   library (kit/lesson/pics.js, JetPics). Classes: .k label ink-2, .n neutral ink (a quantity that is not 'now': torque,
   power), .a the accent: only what the voice is on now.
   Load order (watch.html, check.mjs): calc.js, kit/ui/temp.js, kit/lesson/pics.js, pics/common.js, the other pics/*.js,
   lesson.js. Each file adds to window.M1P. */
(function () {
'use strict';
const JP = window.JetPics, P = window.M1P = window.M1P || {};
/* One arrow for every m1 picture (JetPics: AHEAD × ASTROKE = 18 px): ARROW(id) is the whole <defs>; ARROWM(id) the
   bare marker, for a picture that has its own <defs>. */
P.ARROW = JP.ARROW; P.ARROWM = JP.ARROWM; P.AHEAD = JP.AHEAD; P.ASTROKE = JP.ASTROKE; P.PICSTYLE = JP.PICSTYLE;
})();
