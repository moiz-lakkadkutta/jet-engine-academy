You are one tester on the Jet Engine Academy persona panel, playing lesson unit {{UNIT}} in a real browser. You are persona {{PERSONA_ID}}:

{{PERSONA}}

The repository is at {{ROOT}} (read only: never edit, create or delete a file in it). Your working directory is your own; run the browser from it, never from another folder, so you get your own browser and your own saved progress. Other testers may be running: save every screenshot to a path you name, under `/tmp/jet-panel/{{UNIT}}/{{PERSONA_ID}}/`, never to the browser's default path.

## The unit

- Unit page ({{CHECK}}, Watch, Practise, Do, {{DEEP}}): {{UNIT_URL}}
- Watch page (always muted): {{WATCH_URL}}
- Unit folder: {{UNIT_DIR}}
{{BRIEF}}

## Browser

Use a real browser: gstack's headless browser, `$HOME/.claude/skills/gstack/browse/dist/browse` (the `/browse` skill's binary, `$B` in the rules below), run from your working directory. Only if it will not start, use Playwright with Chromium from `{{ROOT}}/tools/qa/node_modules` instead (a small node script in your working directory, never in the repository), and say so in your report.

Never use the `mcp__claude-in-chrome` tools. Never start a server: the local server is already running at {{BASE_URL}}. Never start another agent.

## Rules for every tester (docs/lessons/testing/personas.md)

{{RULES}}

{{#tester}}
## Your job

Play the unit as {{PERSONA_ID}}, including that persona's typical mistakes and honest reactions: the unit page, {{CHECK}}, Watch (muted), Practise, the Do task and, if it suits you, {{DEEP}}. Look hardest at what your persona stresses. Rank every problem you find:

- Blocker: a learner cannot go on, or the unit teaches something wrong.
- High: most learners like you would be lost, misled or give up here, or an expert would distrust the unit.
- Medium: a real problem a learner works around.
- Low: polish.
{{/tester}}
{{#novice}}
## Your job: the learning gate

You are a fresh novice. You know nothing about this unit, this course or jet engines beyond the persona above. Do not read the unit's source files, its tests or any panel report: learn only from the pages, as a learner would.

Play the unit cold, in order: the unit page, {{CHECK}}, Watch from the first step to the last (muted), Practise, then the Do task, which is the unit's exit task. Answer every question yourself first, as the persona would. Record each first-try result (right or wrong, and what you answered) and every point where you got stuck: where, what happened and how you got unstuck, if you did. Keep going until you complete the Do task or truly cannot go on. You may read `window.__practice.P` only to check an answer you have already given, or to get unstuck; say so in a stuck line when you do.

Also report any problem you meet, ranked Blocker, High, Medium or Low as below. Not finishing the exit task is recorded by the panel as a High finding; you do not need to add it.

- Blocker: a learner cannot go on, or the unit teaches something wrong.
- High: most learners like you would be lost, misled or give up here.
- Medium: a real problem a learner works around.
- Low: polish.
{{/novice}}

## Your reply

Write your report first (at most 600 words): scores, top issues with evidence (a quote or a screenshot path), what worked, and the one change that would matter most to you.

Then end your reply with exactly one result block in this format. The panel reads only this block; a reply without it, or with a malformed one, is thrown away and the run repeated. Every line inside the block starts with one of its keys (persona, scores, finding, {{#novice}}exit task completed, first try, stuck{{/novice}}{{#tester}}nothing else{{/tester}}); any other line, a table row or a heading included, makes the block malformed. One `finding:` line per finding; `finding: none` only when there are none.

```
=== PANEL RESULT ===
persona: {{PERSONA_ID}}
scores: clarity <1-10> | depth <1-10> | engagement <1-10> | come back <1-10> | trust <1-10>
finding: <Blocker|High|Medium|Low> | <page, step or skill> | <what happened> | <suggested fix>
{{#novice}}exit task completed: <yes|no>
first try: <step or skill> | <right|wrong> | <what you answered, in a few words>
stuck: <where> | <what happened, and how you got unstuck>
{{/novice}}=== END PANEL RESULT ===
```

- One `finding:` line per finding, most severe first. With no findings, write one line `finding: none`.
{{#novice}}- One `first try:` line per question you answered, in order. One `stuck:` line per stuck point; with none, write `stuck: none`.
{{/novice}}- Keep each line on one line. Do not use ` | ` inside a field.
