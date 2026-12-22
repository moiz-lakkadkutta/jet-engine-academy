// the Do's hand-worked values, typed one after another, for every test that goes on to the model
export const byHand = async page => { const v = await page.evaluate(() => F3DO.HAND.map(h => h.v)); for (const [i, x] of v.entries()) { await page.fill(`#dh${i}`, String(+x.toPrecision(4))); await page.press(`#dh${i}`, 'Enter'); } };
