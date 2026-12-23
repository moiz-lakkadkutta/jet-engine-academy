#!/usr/bin/env node
/* t3 the way a learner reaches it: the built unit page, opened at its home, then only clicks (BRIEF, "Reach every part by
   clicking from the home" and "Hidden answers must be hidden from screen readers too"):
     QA_VIEWPORT=390|1280 node modules/02-thermofluids/lessons/t3/test/home.mjs
   1  home → Watch: every arrowhead, pattern and clip a drawn shape uses exists once and is rendered, at every step;
   2  a question's answer is not in Chrome's accessibility tree of the picture or the board before it is given;
   3  after a wrong answer, in the Watch and in the Do, the message is in view together with the answer box;
   4  home → Do opens its part with its own picture on the stage. */
import { chromium, serve, UNIT } from './serve.mjs';
import { buildUnit } from '../../../../../tools/build-units.mjs';
let fails = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('FAIL ' + m); } };
const PAGE = 'modules/02-thermofluids/units/t3.html', built = buildUnit(UNIT.replace(/\/$/, '')), html = built.html || built;
const { srv, BASE } = await serve(), b = await chromium.launch(), W = '.u-lesson .ask ';
/* step: right answer, wrong answer, what may not be read out before the answer */
const ASK = { 3: [1, 0, /less dense|thinner|fewer/], 7: ['p/(R*T)', 'R*T/p', /p ?\/ ?\(RT\)|p ÷ \(RT\)/], 8: [1, 0, /a third|fewer than|lighter/], 9: ['0.380', '9', /0\.380/], 13: ['1.667', '9', /1\.667/], 15: ['649', '9', /649/] };
for (const [width, height] of [[390, 844], [1280, 800]].filter(([w]) => !process.env.QA_VIEWPORT || +process.env.QA_VIEWPORT === w)) {
  const fresh = async () => { const ctx = await b.newContext({ viewport: { width, height } }); await ctx.route(u => u.href.startsWith(BASE + PAGE), r => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html })); await ctx.route(u => !u.href.startsWith(BASE), r => r.abort()); const p = await ctx.newPage(); await p.goto(BASE + PAGE + '?mute'); await p.waitForTimeout(1200); return [p, ctx]; };
  const refs = p => p.evaluate(() => { const out = []; for (const svg of document.querySelectorAll('svg')) { if (!svg.getClientRects().length) continue;
    for (const e of svg.querySelectorAll('*')) { if (e.closest('defs') || !e.getClientRects().length) continue; const c = getComputedStyle(e); for (const k of ['markerEnd', 'fill', 'clipPath', 'filter', 'mask']) { const m = /url\(["']?[^"')]*#([^"')]+)/.exec(c[k] || ''); if (!m) continue; const all = document.querySelectorAll(`[id="${CSS.escape(m[1])}"]`), d = all[0]; let gone = !d; for (let q = d; q && !gone; q = q.parentElement) if (getComputedStyle(q).display === 'none' && !/^(defs|marker|pattern|clipPath|filter|mask)$/.test(q.tagName)) gone = true; if (gone) out.push(`${k} #${m[1]} ${d ? 'is in a hidden copy' : 'is missing'}`); } } }
    return [...new Set(out)]; });
  const seen = (p, msg, box) => p.evaluate(([m, x]) => { const R = q => { const e = [...document.querySelectorAll(q)].find(e => e.getClientRects().length); return e && e.getBoundingClientRect(); }, a = R(m), c = R(x), inn = r => r && r.height > 0 && r.top >= 0 && r.top + Math.min(r.height, 40) <= innerHeight; return [inn(a), inn(c), a && Math.round(a.top), c && Math.round(c.top), innerHeight]; }, [msg, box]);
  { const [p, ctx] = await fresh(), cdp = await ctx.newCDPSession(p); ok(!(await refs(p)).length, `1: the home at ${width}: ${(await refs(p)).join('; ')}`);
    await p.locator('a[href="#watch"]').filter({ visible: true }).first().click(); await p.waitForTimeout(1200);
    const at = () => p.$eval('#count', e => +e.textContent.split('/')[0]), read = async () => { const { root } = await cdp.send('DOM.getDocument', { depth: 0 }), out = []; for (const q of ['.pic:not([hidden])', '#eq']) { const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: q }); if (!nodeId) continue; const { nodes } = await cdp.send('Accessibility.queryAXTree', { nodeId }); out.push(...nodes.filter(x => !x.ignored && x.name).map(x => x.name.value)); } return out.join(' '); };
    for (let i = 0; i < 40; i++) { const s = await at(), a = ASK[s]; await p.waitForTimeout(400); const r = await refs(p); ok(!r.length, `1: home → Watch, step ${s} at ${width}: ${r.join('; ')}`);
      if (a) { const t = await read(); ok(t && !a[2].test(t), `2: step ${s} at ${width}: the accessibility tree gives the answer: ${t}`);
        const put = async v => { if (typeof v === 'string') { await p.fill(W + 'input', v); await p.keyboard.press('Enter'); } else await p.locator(W + '.choices button').nth(v).click(); await p.waitForTimeout(700); };
        if (s === 3) { await put(a[0]); await p.locator(W + '.go').click(); await p.waitForTimeout(350); continue; }   /* a guess: every answer is taken */
        await put(a[1]); const v = await seen(p, W + '.fb', W + (typeof a[1] === 'string' ? 'input' : '.choices button')); ok(v[0] && v[1], `3: step ${s} at ${width}: after a wrong answer, message in view ${v[0]} (top ${v[2]}), box in view ${v[1]} (top ${v[3]}) of ${v[4]}`);
        await put(a[0]); if (!(await p.locator(W + '.go').isVisible())) { ok(false, `step ${s} at ${width}: the right answer after a wrong one is not taken`); break; } { const q = await refs(p); ok(!q.length, `1: home → Watch, step ${s} answered at ${width}: ${q.join('; ')}`); } await p.locator(W + '.go').click(); }
      else { if (s === 16) break; await p.click('#next'); await p.waitForTimeout(250); if (await at() === s) await p.click('#next'); } }
    ok(await at() === 16, `home → Watch reaches step 16 at ${width}: ${await at()}`); await ctx.close(); }
  /* 5  exam depth: home → its link → a first problem with a box in view; the story link of a question goes on by one click */
  { const [p, ctx] = await fresh(); await p.evaluate(() => { location.hash = '#deep'; }); await p.waitForTimeout(900); const go = p.locator('#deep .mount button').filter({ visible: true }).first(); if (await go.count()) await go.click(); await p.waitForTimeout(500);
    ok(await p.locator('#deep input').filter({ visible: true }).count() > 0, `5: exam depth at ${width}: no answer box`); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `5: exam depth at ${width}: the page is wider than the screen`);
    for (const [s, to] of [[7, 8], [8, 10], [9, 10], [13, 14], [15, 16]]) { await p.evaluate(s => { location.hash = `#watch&step=${s}`; }, s); await p.waitForTimeout(900); const a = p.locator('.u-lesson #askq .qs a').filter({ visible: true }); const n1 = await a.count(); if (n1) { await a.first().click(); await p.waitForTimeout(700); } ok(n1 === 1 && await p.$eval('#count', e => +e.textContent.split('/')[0]) === to, `5: step ${s} at ${width}: the story link (${n1}) does not reach step ${to}: ${await p.$eval('#count', e => e.textContent)}`); }
    await ctx.close(); }
  { const [p, ctx] = await fresh(); await p.locator('a[href="#do"]').filter({ visible: true }).first().click(); await p.waitForTimeout(900); if (await p.locator('#dpred').count() === 0) await p.locator('#do .mount button').first().click();
    await p.fill('#dpred', '5'); await p.keyboard.press('Enter'); await p.waitForTimeout(500); await p.fill('#dens', '9'); await p.keyboard.press('Enter'); await p.waitForTimeout(500);
    const v = await seen(p, '#densfb', '#dens'); ok(v[0] && v[1], `3: the Do at ${width}: after a wrong hand step, message in view ${v[0]} (${v[2]}), box ${v[1]} (${v[3]}) of ${v[4]}`); const r = await refs(p); ok(!r.length, `4: home → Do at ${width}: ${r.join('; ')}`); await ctx.close(); }
}
await b.close(); srv.close(); console.log(fails ? `t3 home: ${fails} failed of ${n}` : `t3 home: all ${n} passed`); process.exit(fails ? 1 : 0);
