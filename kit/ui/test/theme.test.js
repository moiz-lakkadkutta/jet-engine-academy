#!/usr/bin/env node
/* JetTheme (kit/ui/theme.js): the one theme mechanism, and the inline pre-paint snippet every page carries.
   Each case loads theme.js in a fresh sandbox with a fake window (URL hash, localStorage, OS scheme).
   Usage: node kit/ui/test/theme.test.js   (prints "N passed, M failed"; exits 1 on a failure) */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const JetTest = require('../../test/harness.js');

const t = JetTest.suite('JetTheme');
const ROOT = path.resolve(__dirname, '../../..');
const SRC = fs.readFileSync(path.join(ROOT, 'kit/ui/theme.js'), 'utf8');
const DESIGN = fs.readFileSync(path.join(ROOT, 'kit/DESIGN.md'), 'utf8');

function fakeWindow({ hash = '', stored = null, osDark = false, storageThrows = false, reduce = false } = {}) {
  const classes = new Set();
  const store = new Map(stored == null ? [] : [['jet-theme', stored]]);
  const mqls = {};
  const listeners = {};
  const w = {
    location: { hash },
    document: { documentElement: { classList: {
      add: c => classes.add(c), remove: c => classes.delete(c), contains: c => classes.has(c),
      toggle: (c, on) => { if (on === undefined) on = !classes.has(c); if (on) classes.add(c); else classes.delete(c); return on; }
    } } },
    localStorage: {
      getItem: k => { if (storageThrows) throw new Error('blocked'); return store.has(k) ? store.get(k) : null; },
      setItem: (k, v) => { if (storageThrows) throw new Error('blocked'); store.set(k, String(v)); },
      removeItem: k => { if (storageThrows) throw new Error('blocked'); store.delete(k); }
    },
    matchMedia: q => {
      if (!mqls[q]) {
        const subs = [];
        mqls[q] = { matches: /dark/.test(q) ? osDark : /reduce/.test(q) ? reduce : false, addEventListener: (e, f) => subs.push(f), _fire() { subs.forEach(f => f({ matches: this.matches })); } };
      }
      return mqls[q];
    },
    addEventListener: (e, f) => { (listeners[e] = listeners[e] || []).push(f); },
    _dispatch: (e, ev) => (listeners[e] || []).forEach(f => f(ev)),
    _classes: classes, _store: store, _mq: mqls
  };
  w.window = w;
  return w;
}
function load(opts) {
  const w = fakeWindow(opts);
  vm.runInNewContext(SRC, w, { filename: 'theme.js' });
  return w;
}
function prepaint(opts) {
  const w = fakeWindow(opts);
  const src = load().JetTheme.PREPAINT;
  vm.runInNewContext(src, w, { filename: 'prepaint' });
  return w;
}
const cls = w => [...w._classes].filter(c => c.startsWith('theme-')).sort().join(',') || 'none';

/* defaults follow the OS */
{
  const w = load({ osDark: false });
  t.ok('no hash, nothing saved: no class (CSS follows the OS)', cls(w) === 'none');
  t.ok('current() is light on a light OS', w.JetTheme.current() === 'light' && w.JetTheme.forced() === null);
  const d = load({ osDark: true });
  t.ok('current() is dark on a dark OS, still no class', d.JetTheme.current() === 'dark' && cls(d) === 'none');
  let seen = null; d.JetTheme.subscribe(v => { seen = v; });
  d._mq['(prefers-color-scheme: dark)'].matches = false; d._mq['(prefers-color-scheme: dark)']._fire();
  t.ok('an OS change reaches subscribers while following the OS', seen === 'light');
}
/* precedence: hash, then saved, then OS */
t.ok('saved jet-theme=dark sets html.theme-dark', cls(load({ stored: 'dark' })) === 'theme-dark');
t.ok('saved jet-theme=light beats a dark OS', cls(load({ stored: 'light', osDark: true })) === 'theme-light');
t.ok('#theme=light beats a saved dark', cls(load({ hash: '#theme=light', stored: 'dark' })) === 'theme-light');
t.ok('#theme=dark after other hash parts (&theme=dark)', cls(load({ hash: '#step=3&theme=dark' })) === 'theme-dark');
t.ok('#theme-light form (module 01) is read', cls(load({ hash: '#x,theme-light' })) === 'theme-light');
t.ok('a hash theme is not saved', load({ hash: '#theme=dark' })._store.size === 0);
t.ok('a junk saved value is ignored', cls(load({ stored: 'purple', osDark: true })) === 'none');
t.ok('mytheme=dark is not a theme hash', cls(load({ hash: '#mytheme=dark' })) === 'none');
/* set / toggle */
{
  const w = load({ osDark: true });
  w.JetTheme.set('light');
  t.ok('set("light") applies html.theme-light and saves jet-theme', cls(w) === 'theme-light' && w._store.get('jet-theme') === 'light');
  w.JetTheme.toggle();
  t.ok('toggle() goes to dark and saves it', cls(w) === 'theme-dark' && w._store.get('jet-theme') === 'dark');
  w.JetTheme.set(null);
  t.ok('set(null) clears the class and the saved key (follow the OS again)', cls(w) === 'none' && !w._store.has('jet-theme') && w.JetTheme.current() === 'dark');
  w.JetTheme.set('sepia');
  t.ok('set() with an unknown value means follow the OS', w.JetTheme.forced() === null);
  t.ok('KEY is jet-theme', w.JetTheme.KEY === 'jet-theme');
}
/* blocked storage still works in memory */
{
  const w = load({ storageThrows: true, osDark: false });
  let threw = false; try { w.JetTheme.set('dark'); } catch (e) { threw = true; }
  t.ok('blocked storage: set() works for this page and does not throw', !threw && cls(w) === 'theme-dark');
}
/* another tab changes the saved choice */
{
  const w = load({});
  w._dispatch('storage', { key: 'jet-theme', newValue: 'dark' });
  t.ok('a storage event from another tab applies the new choice', cls(w) === 'theme-dark');
  w._dispatch('storage', { key: 'jet-theme', newValue: null });
  t.ok('a cleared choice in another tab goes back to the OS', cls(w) === 'none');
  const h = load({ hash: '#theme=light' });
  h._dispatch('storage', { key: 'jet-theme', newValue: 'dark' });
  t.ok('a #theme= hash still wins over another tab', cls(h) === 'theme-light');
}
/* reduced motion */
t.ok('reducedMotion() follows the OS', load({ reduce: true }).JetTheme.reducedMotion() === true && load({}).JetTheme.reducedMotion() === false);
t.ok('reducedMotion() is forced by #rm in the hash', load({ hash: '#step=2&rm' }).JetTheme.reducedMotion() === true);

/* the pre-paint snippet picks the same class as theme.js in every case */
{
  const hashes = ['', '#theme=light', '#theme=dark', '#a=1&theme=dark', '#theme-light', '#mytheme=dark'];
  const saved = [null, 'light', 'dark', 'junk'];
  let n = 0, bad = [];
  for (const hash of hashes) for (const stored of saved) for (const osDark of [false, true]) for (const storageThrows of [false, true]) {
    const o = { hash, stored, osDark, storageThrows };
    const a = cls(prepaint(o)), b = cls(load(o));
    n++; if (a !== b) bad.push(JSON.stringify(o) + ' prepaint ' + a + ' vs theme.js ' + b);
  }
  t.ok(`pre-paint snippet and theme.js agree in all ${n} cases`, bad.length === 0, bad.slice(0, 3).join('; '));
  t.ok('pre-paint snippet never throws with storage blocked', (() => { try { prepaint({ storageThrows: true, hash: '' }); return true; } catch (e) { return false; } })());
}
/* DESIGN.md carries the snippet verbatim */
{
  const P = load().JetTheme.PREPAINT;
  t.ok('kit/DESIGN.md holds the pre-paint snippet verbatim, inside a <script> tag', DESIGN.includes('<script>' + P + '</script>'));
  t.ok('pre-paint snippet is small (< 300 bytes)', P.length < 300);
}

const r = t.done(true);
process.exitCode = r.failed ? 1 : 0;
