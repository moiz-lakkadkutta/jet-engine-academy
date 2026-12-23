// the Do's steps by hand, answered one after another, for every test that goes on to the model
export const steps = page => page.evaluate(() => F3DO.HAND.map(h => h.choices ? { ans: h.ans } : { v: h.v }));
export const byHand = async (page, upTo = 99) => { for (const [i, h] of (await steps(page)).entries()) { if (i >= upTo) break; if (await page.locator(`#do .hv.done:has(#dhf${i})`).count()) continue; if (h.ans !== undefined) await page.click(`#do .hv:has(#dhf${i}) button[data-k="${h.ans}"]`); else { await page.fill(`#dh${i}`, String(+h.v.toPrecision(4))); await page.press(`#dh${i}`, 'Enter'); } } };
/* every "sum = result" printed in a text: worked again from the numbers on screen, it gives the printed result to half of its last digit.
   Returns [sums found, the ones that do not add up] */
export const sums = text => { const t = String(text).replace(/<[^>]+>/g, ' ').replace(/(\d),(?=\d{3}\b)/g, '$1').replace(/µm\/kN|m\/s|µm|\bkN\b|\bkW\b|°/g, ' ').replace(/ +/g, ' ').replace(/ \)/g, ')'), bad = []; let n = 0;
  for (const m of t.matchAll(/((?:tan⁻¹|√)?[(\d−√][\d.()×÷+−² ]*[×÷+−²][\d.()×÷+−² ]*)=\s*(−?\d+(?:\.\d+)?)/g)) { n++; let x = NaN; const e = m[1].replace(/(tan⁻¹)(\(.*\))/, 'Math.atan($2)*180/Math.PI').replace(/√/g, 'Math.sqrt').replace(/²/g, '**2').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-'); try { x = Function(`return ${e}`)(); } catch { /* told as NaN */ }
    if (!(Math.abs(x - +m[2].replace('−', '-')) <= 0.5001 * 10 ** -(m[2].split('.')[1] || '').length)) bad.push(`${m[0].trim()} (${x})`); }
  return [n, bad]; };
