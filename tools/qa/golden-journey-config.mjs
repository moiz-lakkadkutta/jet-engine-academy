/* The golden journey's one constant (tools/qa/golden-journey.mjs), kept apart so tools/qa/lessons.mjs can read IN_GATE
   without starting a browser. Plan finish-2026-12-20, lane P2b. */
/* THE constant: where the unit lives */
export const UNIT = Object.freeze({
  id: 'm1',
  module: 'M',                                                     // its chapter (JetCourse page id)
  page: 'modules/05-turbomachinery/units/m1.html',
  watch: { open: 'a[href="#watch"]', count: '#count' },
  practise: '#practise .mount',
  startUnit: '.ucard a[data-unit="m1"]',                            // the §13 concept card's button (module 05, lane P2b)
  card: '.ucard',
  back: '#u-back[href*="../index.html"][href*="c=m1"]'             // the unit course bar's Back; the journey checks where it lands
});
/* The journey is in the gate (tools/qa/lessons.mjs). A step may be PENDING only while its hook is listed here, by
   name, with the lane that owns it; it is printed every run and gates nothing. Any other missing hook is a FAIL (so
   removing the concept card's button fails). P2 is done when this list is empty: remove each entry in the commit that
   lands its hook. */
export const IN_GATE = true;
export const PENDING_OK = Object.freeze({
  'hub → module': 'chapter M joins the new course (JetCourse MIGRATED, course bar on module 05)'
});
