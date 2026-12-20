// design/units/build.mjs: makes each mockup in this folder (not rejected/) self-contained by inlining the kit files it names.
// In a mockup, a block   /*@inline <repo path>*/ ... /*@end*/   is replaced by that file's current text.
// Run: node design/units/build.mjs   (idempotent; re-run after a token change)
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..', '..');
const RE = /\/\*@inline ([^*]+?)\*\/[\s\S]*?\/\*@end\*\//g;
let n = 0;
for (const f of readdirSync(here).filter(f => f.endsWith('.html'))) {
  const p = join(here, f), src = readFileSync(p, 'utf8');
  const out = src.replace(RE, (_, path) => `/*@inline ${path}*/\n${readFileSync(join(root, path.trim()), 'utf8').replace(/<\/script/gi, '<\\/script')}\n/*@end*/`);
  if (out !== src) { writeFileSync(p, out); n++; }
}
console.log(`inlined kit files into ${n} mockup(s)`);
