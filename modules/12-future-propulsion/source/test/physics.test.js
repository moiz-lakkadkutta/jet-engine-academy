const P = require('../src/physics.js');
const r = P.selfTest();
for (const f of r.fail) console.log('FAIL', f.name, 'got', f.got, 'want', f.want);
console.log(`physics self-test: ${r.pass}/${r.total} passed`);
process.exit(r.fail.length ? 1 : 0);
