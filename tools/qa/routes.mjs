#!/usr/bin/env node
/* Jet Engine Academy QA · page routes
   Every page's page.json "routes" lists each concept, step and view a learner can reach, with the hash (and, where
   the page has no hash for it, a "run" expression on its window API) that opens it. tools/qa visits every route in
   the inventory sweep.

   Routes with "gen" are generated here; the rest are hand-written and kept as they are.
     knowledge tree   module-<key> and concept-<id> for every module and concept in knowledge-tree/tree.json
     modules          one step route per concept of the module in tree.json (the course's step data; each module page
                      teaches its tree concepts as its steps), from page.json qa.stepRoutes:
                      { "module": "<tree module key>", "hash": "<hash with {id}>", "run": "<optional, with {id}>" }

   Usage:
     node tools/qa/routes.mjs --write   regenerate the generated routes in every page.json
     node tools/qa/routes.mjs --check   fail if any page.json's generated routes differ from tree.json, if route ids
                                        repeat, or if a qa.views entry names a route that does not exist */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, readRegistry, registeredPages, readPageJson } from '../registry.mjs';

const TREE = JSON.parse(readFileSync(join(ROOT, 'knowledge-tree/tree.json'), 'utf8'));

function generated(folder, pj) {
  if (folder === 'knowledge-tree') return [
    ...TREE.modules.map(m => ({ id: `module-${m.key.toLowerCase()}`, kind: 'view', hash: `#module-${m.key.toLowerCase()}`, gen: 'tree.json' })),
    ...TREE.modules.flatMap(m => m.concepts.map(c => ({ id: `concept-${c.id}`, kind: 'concept', hash: `#concept-${c.id}`, gen: 'tree.json' })))];
  const sr = pj.qa && pj.qa.stepRoutes;
  if (!sr) return null;
  const mod = TREE.modules.find(m => m.key === sr.module);
  if (!mod) throw new Error(`${folder}: qa.stepRoutes.module "${sr.module}" is not a module key in tree.json`);
  return mod.concepts.map(c => {
    const r = { id: c.id, kind: 'step', hash: sr.hash.replace(/\{id\}/g, c.id) };
    if (sr.run) r.run = sr.run.replace(/\{id\}/g, c.id);
    r.gen = 'tree.json'; return r;
  });
}
/* hand-written views first, then the generated routes, then every other hand-written route */
function merge(routes, gen) {
  const hand = routes.filter(r => !r.gen);
  return [...hand.filter(r => r.kind === 'view'), ...gen, ...hand.filter(r => r.kind !== 'view')];
}

function run(mode) {
  let bad = 0, n = 0, total = 0;
  for (const folder of registeredPages(readRegistry())) {
    const pj = readPageJson(ROOT, folder), problems = [];
    const gen = generated(folder, pj);
    const want = gen ? merge(pj.routes || [], gen) : (pj.routes || []);
    if (mode === '--write' && gen) { pj.routes = want; writeFileSync(join(ROOT, folder, 'page.json'), JSON.stringify(pj, null, 2) + '\n'); }
    const routes = mode === '--write' ? want : (pj.routes || []);
    if (gen && JSON.stringify(want) !== JSON.stringify(pj.routes)) problems.push('generated routes differ from tree.json (run node tools/qa/routes.mjs --write)');
    if (!routes.length) problems.push('no routes');
    const ids = new Set();
    for (const r of routes) {
      if (!r.id || typeof r.hash !== 'string') problems.push(`route ${JSON.stringify(r).slice(0, 80)}: needs "id" and "hash"`);
      if (ids.has(r.id)) problems.push(`route id "${r.id}" repeats`); ids.add(r.id);
    }
    for (const [k, v] of Object.entries((pj.qa && pj.qa.views) || {})) if (typeof v === 'string' && !ids.has(v)) problems.push(`qa.views.${k} names route "${v}", which is not in routes`);
    if (!(pj.qa && pj.qa.views)) problems.push('no qa.views');
    n++; total += routes.length;
    if (problems.length && !(mode === '--write' && problems.every(p => p.startsWith('generated')))) { bad++; for (const p of problems) console.log(`FAIL  ${folder}: ${p}`); }
  }
  console.log(bad ? `${bad} of ${n} pages have route problems` : `${n} pages, ${total} routes: generated routes match tree.json, ids unique, views resolve`);
  return bad;
}
const mode = process.argv[2];
if (mode !== '--write' && mode !== '--check') { console.log('usage: node tools/qa/routes.mjs --write | --check'); process.exitCode = 2; }
else process.exitCode = run(mode) ? 1 : 0;
