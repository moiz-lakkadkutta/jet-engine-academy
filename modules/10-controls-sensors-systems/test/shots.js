const { mk, launch, URLB } = require('./pw.js');
const OUT = '/home/user/work/k10/shots/';
const [,, tag = 'wd', only = ''] = process.argv;
const CFG = { wd: { w: 1280, h: 800, scheme: 'dark' }, wl: { w: 1280, h: 800, scheme: 'light' }, pd: { w: 390, h: 844, scheme: 'dark', mobile: 1 }, pl: { w: 390, h: 844, scheme: 'light', mobile: 1 }, md: { w: 820, h: 1000, scheme: 'dark' } }[tag.replace('n', '')] ;
const nogl = tag.includes('n');
(async () => {
  const b = await launch(); const { page } = await mk(b, { w: CFG.w, h: CFG.h, scheme: CFG.scheme, mobile: CFG.mobile, touch: CFG.mobile });
  const q = s => URLB + (nogl ? (s ? s + '&' : '?') + 'nogl=1' : s);
  const shot = async n => { if (only && !only.split(',').includes(n.slice(0, 2))) return; await page.screenshot({ path: OUT + tag + '-' + n + '.png' }); console.log('shot', n); };
  const want = n => !only || only.split(',').includes(n);
  const ev = (f, a) => page.evaluate(f, a);
  await page.goto(q('')); await page.waitForTimeout(6500);
  if (want('01')) await shot('01-intro');
  if (want('02')) { await ev(() => __k10.lever(1)); await page.waitForTimeout(9000); await shot('02-after-slam'); }
  if (want('03')) { await ev(() => { __k10.overview(); }); await page.waitForTimeout(1500); await page.click('#cap [data-go=list]'); await page.waitForTimeout(1200); await shot('03-overview-list'); }
  if (want('04')) { await ev(() => __k10.go('k4')); await page.waitForTimeout(600); await ev(() => __k10.bench()); await page.waitForTimeout(2500); await shot('04-k4-fuel'); }
  if (want('05')) { await ev(() => __k10.go('k2')); await page.waitForTimeout(600); await ev(() => __k10.bench()); await page.waitForTimeout(800); await ev(() => { const bt = [...document.querySelectorAll('.bench .bbtn')].find(x => /^Slam/.test(x.textContent)); bt && bt.click(); }); await page.waitForTimeout(2600); await shot('05-k2-slam'); }
  if (want('06')) { await ev(() => __k10.go('k3')); await page.waitForTimeout(600); await ev(() => __k10.bench()); await page.waitForTimeout(800); await ev(() => { const g = document.querySelector('.bench .fgrid button'); g && g.scrollIntoView({ block: 'center' }); g && g.click(); }); await page.waitForTimeout(2000); await shot('06-k3-fault'); }
  if (want('07')) { await ev(() => __k10.go('k1')); await page.waitForTimeout(600); await ev(() => __k10.open('maths')); await page.waitForTimeout(1500); await shot('07-k1-maths'); }
  if (want('08')) { await ev(() => __k10.open('check')); await page.waitForTimeout(600); await ev(() => { const fs = document.querySelectorAll('#shBody .quiz fieldset'); const f = fs[0]; const labs = f.querySelectorAll('.qo'); labs[0].scrollIntoView({ block: 'center' }); }); await page.waitForTimeout(300);
    await ev(() => { const f = document.querySelectorAll('#shBody .quiz fieldset')[0]; const labs = [...f.querySelectorAll('.qo')]; const w = labs.find(l => /Not quite/.test(l.textContent)); w.click(); const r = labs.find(l => /Right\./.test(l.textContent)); r.click(); }); await page.waitForTimeout(800); await shot('08-quiz'); }
  if (want('16')) { await ev(() => { __k10.overview(); __k10.view('schematic'); }); await page.waitForTimeout(1500); await shot('16-overview-schematic'); await ev(() => __k10.view('3d')); }
  if (want('09')) { await ev(() => __k10.go('k4')); await page.waitForTimeout(500); await ev(() => __k10.view('schematic')); await page.waitForTimeout(1500); await shot('09-k4-schematic'); await ev(() => __k10.view('3d')); }
  if (want('10')) { await ev(() => __k10.search('egt')); await page.waitForTimeout(600); await shot('10-search'); await ev(() => __k10.search('zzqx')); await page.waitForTimeout(400); await shot('11-search-none'); await page.keyboard.press('Escape'); }
  if (want('13')) { await ev(() => __k10.go('k10')); await page.waitForTimeout(600); await ev(() => __k10.bench()); await page.waitForTimeout(600); await ev(() => { const r = document.querySelector('#shBody .bench input[type=range]'); r.value = -4; r.dispatchEvent(new Event('input')); r.dispatchEvent(new Event('change')); const bt = [...document.querySelectorAll('.bench .bbtn')].find(x => x.textContent === 'Run'); bt.click(); }); await page.waitForTimeout(2500); await shot('13-k10-twin'); }
  if (want('14')) { await ev(() => __k10.go('k11')); await page.waitForTimeout(600); await ev(() => __k10.bench()); await page.waitForTimeout(600); await ev(() => { const c = [...document.querySelectorAll('.bench .fcard')]; c[0].click(); document.querySelector('.bench .bin button').click(); c[3].click(); document.querySelectorAll('.bench .bin button')[1].click(); }); await page.waitForTimeout(500); await shot('14-k11-cert'); }
  if (want('15')) { await ev(() => __k10.go('k6')); await page.waitForTimeout(1600); await ev(() => __k10.close && null); await shot('15-k6-peek'); }
  if (want('12')) { await ev(() => __k10.finish()); await page.waitForTimeout(2000); await shot('12-finish'); }
  const errs = page.errs.filter(e => !/GPU stall|GL Driver|Automatic fallback to software WebGL/.test(e)); console.log('console:', errs.length ? errs.join('\n') : 'clean');
  console.log('errlog', JSON.stringify(await ev(() => __k10.errlog)));
  await b.close();
})();
