/* Jet Engine Academy · lesson path resolver (conductor-owned; plan finish-2026-12-20, lane P1a).
   Every unit page includes this file by a fixed path (from modules/NN/lessons/<unit>/: ../../../../kit/lesson/paths.js),
   and every link to another unit and every load of the lesson runtime goes through it, so moving the runtime or the
   units means editing this one file and no unit folder.
     LESSON_RUNTIME  where the lesson runtime lives (player.js, player.css, skills-runtime.js, practice.js).
                     Until P2 lands it is docs/lessons/player/; P2 re-points it to kit/lesson/.
     UNIT_BASE       the site root that unit addresses are written from: a unit address is a path from the root, such as
                     modules/05-turbomachinery/lessons/m1/index.html or docs/lessons/foundations/f1-1/index.html.
                     The P2 build rewrites it for the units/ depth.
   API (window.JetLessonPaths, frozen):
     href(address)          a unit address → URL
     runtimeURL(file)       a runtime file → URL
     loadRuntime(...files)  writes <script> / <link rel="stylesheet"> tags for runtime files, in order, while the page
                            parses (call it from a plain <script> in <head>, so later scripts can use what it loads)
     loadUnit(...addresses) the same for files of another unit (a legacy skills file, another unit's calc.js)
     links(root)            sets href on every [data-unit-href] link under root (run for the page on DOMContentLoaded)
   There is no runtime override here, and none may be added to page JS: the QA dev server (tools/qa/qa.mjs) is the only
   place a different runtime may be served. docs/lessons/check.mjs checks every data-unit-href and loadUnit address. */
(function () {
'use strict';
const self = document.currentScript;
if (!self || !self.src) throw new Error('kit/lesson/paths.js must be loaded by a plain <script src> tag');
const ROOT = new URL('../../', self.src).href;
const LESSON_RUNTIME = new URL('docs/lessons/player/', ROOT).href;
const UNIT_BASE = ROOT;

const href = address => new URL(address, UNIT_BASE).href;
const runtimeURL = file => new URL(file, LESSON_RUNTIME).href;
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const tag = url => /\.css(?:[?#]|$)/.test(url) ? `<link rel="stylesheet" href="${esc(url)}">` : `<script src="${esc(url)}"><\/script>`;
const write = urls => document.write(urls.map(tag).join(''));   // parser-inserted: each runs in order, before the next tag of the page
const links = (root = document) => { root.querySelectorAll('[data-unit-href]').forEach(a => { a.setAttribute('href', href(a.getAttribute('data-unit-href'))); }); };

window.JetLessonPaths = Object.freeze({
  LESSON_RUNTIME, UNIT_BASE, href, runtimeURL, links,
  loadRuntime: (...files) => write(files.map(runtimeURL)),
  loadUnit: (...addresses) => write(addresses.map(href))
});
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => links()); else links();
})();
