/* Jet Engine Academy kit · course/fixtures/progress.js
   Stored-progress fixtures for the lesson-progress join (plan P2): the node tests (kit/course/test.js) and the
   golden journey (tools/qa/golden-journey.mjs) seed localStorage from the same objects.

   fixtures(J, now) -> { <name>: { about, storage: { key: text } | null (storage off) } }
     J: kit/course/course.js (for the key names and the marker's fingerprint); now: the clock, in ms.
   The prototype learner: m1 started in jet-lessons-practice (the store kit/lesson/practice.js writes):
     m1.euler mastered and due a day ago, m1.tri mastered and due in 3 days, m1.derive guided, Watch done,
     f1.spin and f1.tip mastered and due now. f1.tip is old (no unit practises it): never counted. So 2 skills are due: m1.euler and f1.spin. */
'use strict';
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.JetProgressFixtures = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const DAY = 864e5;
  function prototypeStore(now) {
    return {
      skills: {
        'm1.euler': { stage: 2, streak: 3, mastered: true, box: 0, due: now - DAY, right: 5, tries: 5 },
        'm1.tri': { stage: 2, streak: 3, mastered: true, box: 1, due: now + 3 * DAY, right: 4, tries: 4 },
        'm1.derive': { stage: 1, streak: 0, mastered: false, box: -1, due: 0, right: 1, tries: 2 },
        'f1.spin': { stage: 2, streak: 3, mastered: true, box: 2, due: now, right: 5, tries: 5 },
        'f1.tip': { stage: 2, streak: 3, mastered: true, box: 2, due: now, right: 6, tries: 6 }
      },
      done: { 'm1.watch': true, 'm1.check': true }
    };
  }
  function fixtures(J, now) {
    const K = J.KEYS, old = JSON.stringify(prototypeStore(now));
    const migratedNew = (() => {   // what a migration of old writes: the same records with their unit ids
      const p = prototypeStore(now), out = { v: 1, skills: {}, done: p.done };
      for (const id of Object.keys(p.skills)) out.skills[id] = Object.assign({}, p.skills[id], { unit: J.unitOfSkill(id) });
      return JSON.stringify(out);
    })();
    const marker = JSON.stringify({ v: 1, sig: J.fingerprint(old), at: '2026-12-20' });
    const fresher = (() => {        // the new store, further on than the old one for m1.euler (answered since, not due)
      const p = JSON.parse(migratedNew);
      p.skills['m1.euler'] = Object.assign({}, p.skills['m1.euler'], { box: 1, due: now + 3 * DAY, right: 6, tries: 6 });
      delete p.skills['f1.tip'];
      return JSON.stringify(p);
    })();
    const withUnknown = (() => {
      const p = prototypeStore(now);
      p.skills['zz.ghost'] = { stage: 2, streak: 3, mastered: true, box: 0, due: now - DAY, right: 3, tries: 3 };
      return JSON.stringify(p);
    })();
    return {
      empty: { about: 'a first visit: nothing stored', storage: {} },
      prototype: { about: 'a prototype learner: only jet-lessons-practice', storage: { [K.practice]: old } },
      migrated: { about: 'already migrated: old key, new store and a marker that matches the old text', storage: { [K.practice]: old, [K.skills]: migratedNew, [K.migrated]: marker } },
      corrupt: { about: 'corrupt: the old key is not JSON', storage: { [K.practice]: '{"skills":{"m1.euler":{"stage":2,' } },
      corruptRecord: { about: 'one corrupt record among good ones', storage: { [K.practice]: JSON.stringify(Object.assign(prototypeStore(now), { skills: Object.assign(prototypeStore(now).skills, { 'm1.pr': { stage: 'two', due: null } }) })) } },
      corruptNew: { about: 'corrupt record in the new store: jet-course-skills holds m1.euler with tries as text, beside a good m1.tri; the old key is present', storage: { [K.practice]: old, [K.skills]: JSON.stringify({ v: 1, skills: { 'm1.euler': { tries: '7', mastered: true }, 'm1.tri': JSON.parse(migratedNew).skills['m1.tri'] }, done: {} }) } },
      faded: { about: 'the only mastered skill faded in review: m1.euler back to guided (mastered false, box 0)', storage: { [K.skills]: JSON.stringify({ v: 1, skills: { 'm1.euler': { stage: 1, streak: 0, mastered: false, box: 0, due: now + DAY, right: 6, tries: 7, last: 'faded', unit: 'm1' } }, done: {} }) } },
      both: { about: 'both keys present, no marker: the new store is ahead on m1.euler and lacks f1.tip', storage: { [K.practice]: old, [K.skills]: fresher } },
      unknown: { about: 'an unknown skill id (zz.ghost) among good ones', storage: { [K.practice]: withUnknown } },
      off: { about: 'storage off: every localStorage call throws', storage: null }
    };
  }
  return { fixtures, prototypeStore, DAY };
});
