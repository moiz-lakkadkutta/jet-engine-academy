/* {{id}} · the opening. SKELETON (tools/new-unit.mjs, {{date}}). The player is kit/fun/open.js, which documents every field. A true story of about 25 to 30 s ends in the
   question this unit answers. Write here the source of every fact (one you have read yourself). No person's name, no hint at the answer. Models: c4's and f3's fun/open.js. */
(function () {
'use strict';
const { svg } = window.JetOpen.draw, c = n => `fill="var(--jo-${n})"`, big = 'text-anchor="middle" style="font-size:22px"';
const STORY = svg('story', 'Placeholder picture: a machine that starts to move.', `<g class="go"><rect x="120" y="120" width="160" height="90" rx="12" ${c('metal-1')}/></g><text x="200" y="260" ${big}>Placeholder</text>`);
const ASK = svg('ask', 'Placeholder picture: a question mark.', `<g class="o-on k-ask"><circle cx="200" cy="150" r="60" ${c('paper')}/><text class="w" x="200" y="178" text-anchor="middle" style="font:400 84px var(--f-serif)">?</text></g>`);

/* the one table of times; a recording brings its own. moves: seconds after the sentence's start, at the word the thing belongs to */
const LINES = [
  { t: 0, scene: 'story', say: 'Placeholder. This really happened, and it begins with one machine.', moves: { go: 1.5 } },
  { t: 5, scene: 'story', say: 'Placeholder. Then something surprising follows.' },
  { t: 9, scene: 'ask', say: 'Placeholder. So what is the question of this unit?', moves: { ask: 0.5 } }];
const CSS = `.jo .go{transition:transform 1.4s ease-out;transform:translateX(-60px)}.m-go .go{transform:none}`;

window.JetOpen.make({ id: '{{id}}', lines: LINES, end: 13, css: CSS, voice: () => window.{{ID}}_OPEN_VOICE, scenes: { story: STORY, ask: ASK },
  card: { title: 'Meet ESN 011', who: 'This is ESN 011, the airliner engine you help to build and test in this course.', can: 'Placeholder: what you can do at the end of this unit.' } });
})();
