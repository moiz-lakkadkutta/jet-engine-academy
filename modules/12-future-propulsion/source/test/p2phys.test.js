/* Phase 2 model checks: node test/p2phys.test.js */
global.PHYS = require('../src/physics.js');
const P2 = require('../src/scenes/00-p2phys.js');
const r = P2.selfTest();
for (const f of r.fail) console.log('FAIL', f.name, 'got', f.got, 'want', f.want);
console.log(`phase-2 model self-test: ${r.pass}/${r.total} passed`);
process.exit(r.fail.length ? 1 : 0);
