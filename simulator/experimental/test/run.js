#!/usr/bin/env node
/* Experimental engines lab: physics self-tests.  Run:  node simulator/experimental/test/run.js
   Exit code 0 = all passed.  The same checks run in the browser via window.__xlab.selfTest(). */
'use strict';
var path = require('path');
var T = require(path.join(__dirname, '..', 'src', 'selftest.js'));
var core = null;
try { core = require(path.join(__dirname, '..', '..', 'core', 'engine-sim.js')); } catch (e) { /* core lives on a sibling branch until merged */ }
var res = T.run({ core: core });
res.results.forEach(function (r) { console.log((r.pass ? 'PASS ' : r.skip ? 'SKIP ' : 'FAIL ') + r.name + (r.detail ? '  (' + r.detail + ')' : '')); });
console.log('\n' + res.passed + ' passed, ' + res.failed + ' failed, ' + res.skipped + ' skipped');
process.exit(res.failed ? 1 : 0);
