/* Jet Engine Academy · unit {{id}} skills (plan v2 §3). SKELETON (tools/new-unit.mjs, {{date}}): each generator below is a
   placeholder that passes the checks; replace it with the skill's own problems on many machines (rule 7).
   Loaded after the runtime, kit/lesson/skills-runtime.js, which documents the problem format and the rules.
   Skill ids are frozen once merged: a renamed id needs an entry in the migration map. */
(function () {
'use strict';
const K = window.JetSkillsRT;
const { sig, span, cycle, rel } = K;
const S = {};
/* the types of a skill in turn: gen(r, o) { return pv('key', [() => …, () => …], o)(); } A mission asks for its own three (kit/fun/short.js, order in fun/missions.js), the full practice draws as always */
const pv = (key, a, o) => { const m = window.JetFun && window.JetFun.kind ? window.JetFun.kind(key, a) : -1, i = m >= 0 ? m : o && o.first ? 0 : -1; if (i < 0) return cycle(key, a); if (m >= 0) K.bags[key] = []; K.LASTV = key + ':' + i; K.LASTN = a.length; return a[i]; };

{{SKILLS}}

K.add(S);
})();
