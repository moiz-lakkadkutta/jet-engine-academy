/* Loaded with `node --import` into a test that gates.mjs runs once for two screen sizes, because its source never reads the size.
   Proof at run time: the size is not in its environment, and asking for it all the same (through eval, say) makes the test fail. */
import { syncBuiltinESMExports } from 'node:module';
if (process.env.QA_JOINED) {
  const real = process.env; let told = false; delete real.QA_VIEWPORT;
  const see = k => { if (k !== 'QA_VIEWPORT' || told) return; told = true; console.error('QA_JOINED_BUT_SEES_SIZE: this test reads QA_VIEWPORT, but gates.mjs ran it once for every size. Fix: name QA_VIEWPORT in the test\'s own source'); process.on('exit', () => { process.exitCode = 1; }); };
  Object.defineProperty(process, 'env', { configurable: true, enumerable: true, writable: true, value: new Proxy(real, { get(t, k) { see(k); return t[k]; }, has(t, k) { see(k); return k in t; }, getOwnPropertyDescriptor(t, k) { see(k); const d = Reflect.getOwnPropertyDescriptor(t, k); return d && { ...d, configurable: true }; } }) });
  syncBuiltinESMExports();
}
