/* What a path looks like now, in a few words: which file it is, its size and its times; the names in a folder; or that it is missing.
   reads.mjs writes it down when a test looks at the path, passed.mjs compares it after the run. It keeps node's own functions, so reads.mjs doesn't note them. */
import fs from 'node:fs'; import { createHash } from 'node:crypto';
const { statSync, readdirSync } = fs;
export const sha = b => createHash('sha256').update(b).digest('hex').slice(0, 32);
export const names = p => 'list:' + sha(readdirSync(p, { withFileTypes: true }).map(e => `${e.name}${e.isDirectory() ? '/' : e.isSymbolicLink() ? '@' : ''}`).sort().join('\n'));
export function sig(kind, p) { try { const s = statSync(p); if (s.isDirectory()) return kind === 'look' ? 'folder' : names(p); return s.isFile() ? `file:${s.ino}:${s.size}:${s.mtimeMs}:${s.ctimeMs}` : 'other'; } catch (e) { return 'missing:' + e.code; } }
