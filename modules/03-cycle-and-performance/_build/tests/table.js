const L = require('/home/user/jet-engine-academy/modules/03-cycle-and-performance/models/cycle-model.js');
const r = L.CYC.selfTest();
const by = {};
r.results.forEach(q => { (by[q.cs] = by[q.cs] || { n: 0, f: 0, worst: 0, fails: [] }); const b = by[q.cs]; b.n++; if (!q.pass) { b.f++; b.fails.push(q.name); } if (typeof q.got === 'number' && typeof q.exp === 'number' && q.exp) b.worst = Math.max(b.worst, Math.abs(q.got - q.exp) / Math.abs(q.exp) * 100); });
console.log('case       checks  failed  worst rel. dev (%)');
Object.keys(by).forEach(k => console.log(k.padEnd(10), String(by[k].n).padStart(6), String(by[k].f).padStart(7), by[k].worst.toFixed(3).padStart(10), by[k].fails.join(',')));
console.log('TOTAL', r.passed, 'passed', r.failed, 'failed');
