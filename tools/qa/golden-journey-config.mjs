/* The golden journey's one constant (tools/qa/golden-journey.mjs), kept apart so tools/qa/lessons.mjs can read IN_GATE
   without starting a browser. Plan finish-2026-12-20, lane P2b. */
/* THE constant: where the unit lives */
export const UNIT = Object.freeze({
  id: 'm1',
  module: 'M',                                                     // its chapter (JetCourse page id)
  page: 'modules/05-turbomachinery/lessons/m1/index.html',         // after P2a: 'modules/05-turbomachinery/units/m1.html'
  watch: { open: '#watch .mount a.btn', count: '#count' },         // after P2a: { open: 'a[href="#watch"]', count: '#count' }
  practise: '#practise .mount',
  startUnit: 'a[href*="/m1"]:is(:text("Start unit"), :text("Continue unit"), :text("Review unit"))',
  back: 'a[href*="modules/05-turbomachinery/index.html"][href*="c=m1"]'
});
/* the journey goes into the gate (tools/qa/lessons.mjs) once nothing is pending: the commit that switches UNIT */
export const IN_GATE = false;
