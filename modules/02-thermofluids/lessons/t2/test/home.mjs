#!/usr/bin/env node
/* t2 the way a learner reaches it: the built unit page, opened at its home, then only clicks (BRIEF, "Reach every part by
   clicking from the home" and "Hidden answers must be hidden from screen readers too"):
     QA_VIEWPORT=390|1280 node modules/02-thermofluids/lessons/t2/test/home.mjs [folder for frames of exam depth]
   1  home → Watch: every arrowhead, pattern and clip a drawn shape uses exists once and is rendered, at every step;
   2  a question's answer is not in Chrome's accessibility tree of the picture or the board before it is given;
   3  after a wrong answer, in the Watch and in the Do, the message is in view together with the answer box;
   4  home → Do and home → exam depth open their part with its own picture on the stage. */
import { chromium, serve, UNIT } from './serve.mjs';
import { buildUnit } from '../../../../../tools/build-units.mjs';
import { mkdirSync } from 'node:fs';
const OUT = process.argv[2]; if (OUT) mkdirSync(OUT, { recursive: true }); const shoot = (p, w, t) => OUT ? p.screenshot({ path: `${OUT}/${w}-${t}.png` }) : null;
let fails = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('FAIL ' + m); } };
const PAGE = 'modules/02-thermofluids/units/t2.html', built = buildUnit(UNIT.replace(/\/$/, '')), html = built.html || built;
const { srv, BASE } = await serve(), b = await chromium.launch(), W = '.u-lesson .ask ';
/* step: right answer, wrong answer, what may not be read out before the answer */
const ASK = { 2: [2, 0, /never all/], 3: [1, 0, /energy|only the first|ever happens/], 5: [0, 1, /water’s entropy rises/], 7: ['1 - Tc/Th', '1 - Th/Tc', /1 − ?Tc/], 8: ['3.87', '9', /3\.87|3\.9/], 12: ['11.7', '50', /11\.7/], 13: [0, 1, /326|3\.8|R\/cp/] };
for (const [width, height] of [[390, 844], [1280, 800]].filter(([w]) => !process.env.QA_VIEWPORT || +process.env.QA_VIEWPORT === w)) {
  const fresh = async () => { const ctx = await b.newContext({ viewport: { width, height } }); await ctx.route(u => u.href.startsWith(BASE + PAGE), r => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html })); await ctx.route(u => !u.href.startsWith(BASE), r => r.abort()); const p = await ctx.newPage(); await p.goto(BASE + PAGE + '?mute'); await p.waitForTimeout(1200); return [p, ctx]; };
  const refs = p => p.evaluate(() => { const out = [], ids = {}; document.querySelectorAll('[id]').forEach(e => { ids[e.id] = (ids[e.id] || 0) + 1; }); for (const k in ids) if (ids[k] > 1) out.push(`the id ${k} is used ${ids[k]} times`);   /* hidden copies count: a drawing must not point into one */
    for (const svg of document.querySelectorAll('svg')) { if (!svg.getClientRects().length) continue;
    for (const e of svg.querySelectorAll('*')) { if (e.closest('defs') || !e.getClientRects().length) continue; const c = getComputedStyle(e); for (const k of ['markerEnd', 'fill', 'clipPath', 'filter', 'mask']) { const m = /url\(["']?[^"')]*#([^"')]+)/.exec(c[k] || ''); if (!m) continue; const all = document.querySelectorAll(`[id="${CSS.escape(m[1])}"]`), d = all[0]; let gone = !d; for (let q = d; q && !gone; q = q.parentElement) if (getComputedStyle(q).display === 'none' && !/^(defs|marker|pattern|clipPath|filter|mask)$/.test(q.tagName)) gone = true; if (gone) out.push(`${k} #${m[1]} ${d ? 'is in a hidden copy' : 'is missing'}`); } } }
    return [...new Set(out)]; });
  const seen = (p, msg, box) => p.evaluate(([m, x]) => { const R = q => { const e = [...document.querySelectorAll(q)].find(e => e.getClientRects().length); return e && e.getBoundingClientRect(); }, a = R(m), c = R(x), inn = r => r && r.height > 0 && r.top >= 0 && r.top + Math.min(r.height, 40) <= innerHeight; return [inn(a), inn(c), a && Math.round(a.top), c && Math.round(c.top), innerHeight]; }, [msg, box]);
  { const [p, ctx] = await fresh(), cdp = await ctx.newCDPSession(p); ok(!(await refs(p)).length, `1: the home at ${width}: ${(await refs(p)).join('; ')}`);
    await p.locator('a[href="#watch"]').filter({ visible: true }).first().click(); await p.waitForTimeout(1200);
    const at = () => p.$eval('#count', e => +e.textContent.split('/')[0]), read = async () => { const { root } = await cdp.send('DOM.getDocument', { depth: 0 }), out = []; for (const q of ['.pic:not([hidden])', '#eq']) { const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: q }); if (!nodeId) continue; const { nodes } = await cdp.send('Accessibility.queryAXTree', { nodeId }); out.push(...nodes.filter(x => !x.ignored && x.name).map(x => x.name.value)); } return out.join(' '); };
    for (let i = 0; i < 40; i++) { const s = await at(), a = ASK[s]; await p.waitForTimeout(400); const r = await refs(p); ok(!r.length, `1: home → Watch, step ${s} at ${width}: ${r.join('; ')}`);
      if (a) { const t = await read(); ok(t && !a[2].test(t), `2: step ${s} at ${width}: the accessibility tree gives the answer: ${t}`);
        const put = async v => { if (typeof v === 'string') { await p.fill(W + 'input', v); await p.keyboard.press('Enter'); } else await p.locator(W + '.choices button').nth(v).click(); await p.waitForTimeout(700); };
        if (s === 2) { await put(a[0]); await p.locator(W + '.go').click(); await p.waitForTimeout(350); continue; }   /* a guess: every answer is taken */
        await put(a[1]); const v = await seen(p, W + '.fb', W + (typeof a[1] === 'string' ? 'input' : '.choices button')); ok(v[0] && v[1], `3: step ${s} at ${width}: after a wrong answer, message in view ${v[0]} (top ${v[2]}), box in view ${v[1]} (top ${v[3]}) of ${v[4]}`);
        await put(a[0]); if (!(await p.locator(W + '.go').isVisible())) { ok(false, `step ${s} at ${width}: the right answer after a wrong one is not taken`); break; } { const q = await refs(p); ok(!q.length, `1: home → Watch, step ${s} answered at ${width}: ${q.join('; ')}`); } await p.locator(W + '.go').click(); }
      else { if (s === 15) break; await p.click('#next'); await p.waitForTimeout(250); if (await at() === s) await p.click('#next'); } }
    ok(await at() === 15, `home → Watch reaches step 15 at ${width}: ${await at()}`); await ctx.close(); }
  { const [p, ctx] = await fresh(); await p.locator('a[href="#do"]').filter({ visible: true }).first().click(); await p.waitForTimeout(900); if (await p.locator('#dpred').count() === 0) await p.locator('#do .mount button').first().click();
    await p.fill('#dpred', '600'); await p.keyboard.press('Enter'); await p.waitForTimeout(500); await p.fill('#dheat', '9'); await p.keyboard.press('Enter'); await p.waitForTimeout(500);
    const v = await seen(p, '#dheatfb', '#dheat'); ok(v[0] && v[1], `3: the Do at ${width}: after a wrong hand step, message in view ${v[0]} (${v[2]}), box ${v[1]} (${v[3]}) of ${v[4]}`); const r = await refs(p); ok(!r.length, `4: home → Do at ${width}: ${r.join('; ')}`); await ctx.close(); }
  /* the Do: two misses, then "Show me this step", on both hand steps; the worked line's own result is right */
  for (const pred of ['600', '780']) { const [p, ctx] = await fresh(); await p.locator('a[href="#do"]').filter({ visible: true }).first().click(); await p.waitForTimeout(900); if (await p.locator('#dpred').count() === 0) await p.locator('#do .mount button').first().click();
    await p.fill('#dpred', pred); await p.keyboard.press('Enter'); await p.waitForTimeout(400);
    for (const id of ['dheat', 'dwork']) { const at = `5: ${id}, predicted ${pred} K, at ${width}`, show = p.locator('#do .hand .show:visible'), bad = () => p.getAttribute('#' + id, 'aria-invalid'), put = async v => { await p.fill('#' + id, v); await p.press('#' + id, 'Enter'); await p.waitForTimeout(200); };
      await put('0.0123'); ok(await bad() === 'true' && !(await show.count()) && await p.locator(`#${id}fb.bad`).count() === 1, `${at}: one miss is marked, with no worked step yet`); await p.fill('#' + id, '5'); ok(await bad() === null, `${at}: the mark goes when typing starts`);
      await put('0.0123'); ok(await show.count() === 1, `${at}: "Show me this step" after the second miss`); await show.click(); await p.waitForTimeout(200); const t = await p.innerText(`#${id}fb`), m = /= ([\d,.]+) kJ\/kg\. Type the result\.$/.exec(t.trim()); ok(m && await p.evaluate(i => document.activeElement.id === i, id), `${at}: the worked line and the focus in the box: ${t}`);
      const v = await seen(p, `#${id}fb`, '#' + id); ok(v[0] && v[1], `${at}: the worked line and the box are in view: ${v}`); if (m) await put(m[1]); ok(/^Right/.test(await p.innerText(`#${id}fb`)) && await p.isDisabled('#' + id), `${at}: the worked result, ${m && m[1]}, is taken`); }
    await ctx.close(); }
  { const [p, ctx] = await fresh(); await p.goto(BASE + PAGE + '?mute#gate'); await p.evaluate(() => { location.hash = ''; }); await p.waitForTimeout(500); await p.evaluate(() => { location.hash = '#deep'; }); await p.waitForTimeout(1000);
    const t = await p.innerText('#deep'), at = q => t.indexOf(q); ok(/optional/.test(t) && at('not needed to master') >= 0 && at('turns over') >= 0, `4: exam depth at ${width}: says it is optional and defines the efficiency before the first problem`);
    const st = () => p.evaluate(() => { const s = [...document.querySelectorAll('svg.t2')].find(e => e.getClientRects().length && /^Temperature against entropy/.test(e.getAttribute('aria-label'))); if (!s) return null; const T = [...s.querySelectorAll('text')].map(t => ({ t: t.textContent, px: parseFloat(getComputedStyle(t).fontSize) * Math.hypot(t.getCTM().a, t.getCTM().b), r: t.getBoundingClientRect() })), out = [];
      T.forEach((x, i) => { if (x.px < 13.95) out.push(`"${x.t}" is ${x.px.toFixed(1)} px`); T.slice(i + 1).forEach(y => { if (Math.min(x.r.right, y.r.right) > Math.max(x.r.left, y.r.left) && Math.min(x.r.bottom, y.r.bottom) - Math.max(x.r.top, y.r.top) > 4) out.push(`"${x.t}" on "${y.t}"`); });
        for (const e of s.querySelectorAll('path,circle')) { if (e.closest('defs')) continue; const n = e.getTotalLength(), m = e.getScreenCTM(); for (let k = 0; k <= 200; k++) { const q = e.getPointAtLength(n * k / 200), z = new DOMPoint(q.x, q.y).matrixTransform(m); if (z.x > x.r.left && z.x < x.r.right && z.y > x.r.top + x.r.height * .2 && z.y < x.r.bottom - x.r.height * .22) { out.push(`"${x.t}" on a line`); break; } } } });
      return { n: T.length, out: [...new Set(out)] }; });
    const g = await st(); ok(g && g.n <= 7 && !g.out.length, `4: exam depth at ${width}: the T-s diagram: ${g ? g.n + ' labels ' + g.out.join('; ') : 'not on the page'}`);
    await shoot(p, width, 'deep'); if (!(await p.locator('#deep .item input').count())) await p.locator('#deep .mount button').first().click(); await p.waitForTimeout(700); await p.evaluate(() => document.querySelector('#deep .item').scrollIntoView()); ok(await p.locator('#deep .item input').count() > 0 && /Keep 4 figures/.test(await p.innerText('#deep')), `4: exam depth at ${width}: the first problem opens, with the 4-figure rule`); ok(!!(await st()), `4: exam depth at ${width}: the diagram stays with the problem`); await shoot(p, width, 'deep-worked');
    const r = await refs(p); ok(!r.length, `4: exam depth at ${width}: ${r.join('; ')}`); await ctx.close(); }
}
await b.close(); srv.close(); console.log(fails ? `t2 home: ${fails} failed of ${n}` : `t2 home: all ${n} passed`); process.exit(fails ? 1 : 0);
