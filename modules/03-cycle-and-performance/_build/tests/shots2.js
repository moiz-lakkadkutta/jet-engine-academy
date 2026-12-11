// node shots2.js [sizeFilter]
const { chromium } = require('playwright');
const { open, BASE } = require('./lib');
const W = ms => new Promise(r => setTimeout(r, ms));
const SIZES = [['wide', 1280, 800], ['pane', 820, 900], ['phone', 390, 844]];
const setHero = v => `(()=>{const i=document.getElementById('sl-BPR-h'); i.value=${v}; i.dispatchEvent(new Event('input',{bubbles:true})); i.dispatchEvent(new Event('change',{bubbles:true}));})()`;
const VIEWS = [
  ['hero-bpr06', '', setHero(0.6), 3500, { intro: 0 }],
  ['hero-bpr11', '', setHero(11), 3500, { intro: 0 }],
  ['home', 'home'], ['c3', 'c3'], ['c6', 'c6'], ['c7', 'c7-intuition'],
  ['c10-slam', 'lab-map', "document.querySelector('#lbody .slam').click()", 1600],
  ['c10-sheet-slam', 'c10-try', "(()=>{const b=document.querySelector('#shb .slam'); if(b){b.scrollIntoView({block:'center'}); b.click();}})()", 1500],
  ['lab-engine', 'lab'], ['lab-ts', 'lab-ts'], ['lab-tradeoffs', 'lab-tradeoffs'], ['lab-map', 'lab-map'], ['lab-mission', 'lab-mission'], ['lab-detective', 'lab-detective'],
  ['quiz-pass', 'c1-check', "(()=>{document.querySelectorAll('#shb .qi').forEach(q=>{const o=[...q.querySelectorAll('.opt')].find(x=>x.dataset.ok==='1'||x.dataset.c==='1'); if(o) o.click();}); const n=document.getElementById('nudge'); })()", 1500],
  ['fallback', 'c3&nogl']
];
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const only = process.argv[2], vonly = process.argv[3];
  for (const [sz, w, h] of SIZES) { if (only && only !== sz) continue;
    for (const theme of ['light', 'dark']) {
      for (const [name, hash, ev, wait, extra] of VIEWS) { if (vonly && !vonly.split(',').includes(name)) continue;
        const mc = Object.assign({ v: 1, intro: 1, level: 'all', theme, hudTip: 1 }, extra || {}); if (!mc.intro) delete mc.intro;
        const { page, ctx, errs } = await open({ browser, w, h, dark: theme === 'dark', storage: { 'jet-mod-c': JSON.stringify(mc) } });
        await page.goto(BASE + (hash ? '#' + hash : ''), { waitUntil: 'load' }); await W(2800);
        if (ev) { try { await page.evaluate(ev); } catch (e) { console.log(name, 'eval fail', e.message); } await W(wait || 1200); }
        await page.screenshot({ path: `/tmp/cwork/shots2/${sz}-${theme}-${name}.png` });
        const bad = errs.filter(e => !/GPU stall/.test(e)); if (bad.length) console.log(sz, theme, name, bad.slice(0, 2).join(' | '));
        await ctx.close();
      }
    }
  }
  await browser.close();
})();
