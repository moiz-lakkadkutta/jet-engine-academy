// f3's opening picture on small phones, upright and turned, on home and in Watch, at a moment when its labels show (they fade in and
// out with the jack, so a check at a fixed moment can look at a picture without labels). Every label is whole, 14 px or more, and
// lies on no other label and on no part of the drawing.
//   node tools/build-units.mjs --unit f3 && node modules/00-foundations/lessons/f3/test/phones.mjs [folder for screenshots]
import { chromium } from '../../../../../tools/qa/node_modules/playwright/index.mjs';
const PAGE = new URL('../../../units/f3.html', import.meta.url).href, SHOTS = process.argv[2], b = await chromium.launch(); let n = 0, bad = 0;
try { for (const [w, h] of [[360, 640], [375, 667], [390, 664], [390, 750], [390, 844], [430, 740]]) for (const r of ['', '#watch']) { const p = await b.newPage({ viewport: { width: w, height: h } }); await p.goto(PAGE + (r ? '?mute=1' : '') + r); await p.waitForTimeout(700);
  for (const turned of [false, true]) { if (turned) await p.setViewportSize({ width: h, height: w }); await p.waitForTimeout(600);
    const out = await p.evaluate(async () => { const S = document.querySelector('#u-stage'), s = [...S.querySelectorAll('svg')].find(e => e.getClientRects().length && !e.parentElement.closest('svg')); if (!s) return ['no picture'];
      const T = [...s.querySelectorAll('text')], shown = () => T.every(t => { let o = 1; for (let e = t; e !== s; e = e.parentElement) o *= +getComputedStyle(e).opacity; return o > .99; }); for (let i = 0; i < 100 && !shown(); i++) await new Promise(f => setTimeout(f, 100));
      const bad = shown() && T.length === 3 ? [] : ['the three labels never show']; s.getAnimations({ subtree: true }).forEach(a => a.pause());
      const css = document.createElement('style'); css.textContent = '#u-stage,#u-stage *{pointer-events:none!important}#u-stage svg :is(rect,circle,path,line):not(.fr){pointer-events:visiblePainted!important}'; document.head.append(css);
      const F = S.getBoundingClientRect(), R = T.map(t => { const q = t.getBoundingClientRect(), m = t.getScreenCTM(); return { t: t.textContent, l: q.left, r: q.right, a: q.top + .2 * q.height, z: q.bottom - .2 * q.height, px: parseFloat(getComputedStyle(t).fontSize) * Math.hypot(m.a, m.b), off: t.classList.contains('u-off') }; });
      R.forEach((x, i) => { if (x.px < 13.95) bad.push(`"${x.t}" is ${x.px.toFixed(1)} px`); if (x.off) bad.push(`"${x.t}" is left out`); if (x.l < F.left || x.r > F.right || x.a < F.top || x.z > F.bottom) bad.push(`"${x.t}" is cut`);
        R.slice(i + 1).forEach(y => { if (Math.min(x.r, y.r) > Math.max(x.l, y.l) && Math.min(x.z, y.z) > Math.max(x.a, y.a)) bad.push(`"${x.t}" lies on "${y.t}"`); });
        let k = 0; for (let u = 0; u <= 24; u++) for (let v = 0; v <= 6; v++) if (document.elementsFromPoint(x.l + (x.r - x.l) * u / 24, x.a + (x.z - x.a) * v / 6).some(e => s.contains(e) && e !== s)) k++; if (k) bad.push(`"${x.t}" lies on the drawing (${Math.round(100 * k / 175)} %)`); });
      css.remove(); return bad; });
    n++; if (out.length) bad++; console.log(`${out.length ? 'FAIL' : 'ok  '} ${turned ? h + 'x' + w : w + 'x' + h} ${r || 'home'}${out.length ? ': ' + out.join('; ') : ''}`); if (SHOTS) await p.screenshot({ path: `${SHOTS}/${w}x${h}-${r.slice(1) || 'home'}-${turned ? 'side' : 'up'}.png` }); }
  await p.close(); } } finally { await b.close(); }
console.log(`f3 phones: ${n - bad} passed, ${bad} failed`); process.exit(bad ? 1 : 0);
