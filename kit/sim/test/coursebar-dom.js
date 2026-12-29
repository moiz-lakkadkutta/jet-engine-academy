/* A minimal DOM, enough to run kit/ui/coursebar.js in node (vm) and read the bar it mounts. Used by deck.test.js for
   the deck return contract's "Back to unit" link (plan K2). Not a general DOM: elements, attributes, classList,
   children, textContent, and querySelector(All) for the simple selectors the bar and the test use
   ('.cls', 'tag', '[attr]', '[attr="v"]', 'tag[attr]', comma lists; ':not(...)' is ignored).
   mountBar({ href, page, storage }) -> { win, doc, bar, storage, errors } */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..', '..', '..');

class El {
  constructor(tag, doc) { this.tagName = String(tag).toUpperCase(); this.ownerDocument = doc; this.attrs = new Map(); this.children = []; this.parentNode = null; this._text = ''; this.listeners = {}; const self = this;
    this.classList = { add: (...c) => { const s = self._cls(); c.forEach(x => s.add(x)); self.attrs.set('class', [...s].join(' ')); }, remove: (...c) => { const s = self._cls(); c.forEach(x => s.delete(x)); self.attrs.set('class', [...s].join(' ')); }, contains: c => self._cls().has(c) }; }
  _cls() { return new Set((this.attrs.get('class') || '').split(/\s+/).filter(Boolean)); }
  setAttribute(k, v) { this.attrs.set(k, String(v)); }
  getAttribute(k) { return this.attrs.has(k) ? this.attrs.get(k) : null; }
  hasAttribute(k) { return this.attrs.has(k); }
  removeAttribute(k) { this.attrs.delete(k); }
  get className() { return this.attrs.get('class') || ''; }
  get href() { return this.getAttribute('href'); }
  get firstChild() { return this.children[0] || null; }
  get textContent() { return this._text + this.children.map(c => c.textContent).join(''); }
  set textContent(t) { this._text = String(t); this.children = []; }
  appendChild(c) { if (c.parentNode) c.remove(); c.parentNode = this; this.children.push(c); return c; }
  insertBefore(c, ref) { if (c.parentNode) c.remove(); c.parentNode = this; const i = ref ? this.children.indexOf(ref) : -1; if (i < 0) this.children.push(c); else this.children.splice(i, 0, c); return c; }
  remove() { if (this.parentNode) { const a = this.parentNode.children, i = a.indexOf(this); if (i >= 0) a.splice(i, 1); this.parentNode = null; } }
  contains(n) { for (let x = n; x; x = x.parentNode) if (x === this) return true; return false; }
  addEventListener(t, f) { (this.listeners[t] = this.listeners[t] || []).push(f); }
  focus() {}
  _all() { const out = []; const walk = e => e.children.forEach(c => { out.push(c); walk(c); }); walk(this); return out; }
  querySelectorAll(sel) { const tests = String(sel).split(',').map(compile); return this._all().filter(e => tests.some(t => t(e))); }
  querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
  closest(sel) { const tests = String(sel).split(',').map(compile); for (let x = this; x && x.tagName; x = x.parentNode) if (tests.some(t => t(x))) return x; return null; }
}
function compile(s) {
  s = s.trim().replace(/:not\([^)]*\)/g, '');
  const m = /^([a-zA-Z0-9]*)((?:\.[\w-]+)*)((?:\[[^\]]+\])*)$/.exec(s);
  if (!m) throw new Error('coursebar-dom: selector not supported: ' + s);
  const tag = m[1].toUpperCase(), cls = m[2].split('.').filter(Boolean), attrs = (m[3].match(/\[[^\]]+\]/g) || []).map(a => { const x = /^\[([\w-]+)(?:="([^"]*)")?\]$/.exec(a); return [x[1], x[2]]; });
  return e => (!tag || e.tagName === tag) && cls.every(c => e.classList.contains(c)) && attrs.every(([k, v]) => e.hasAttribute(k) && (v === undefined || e.getAttribute(k) === v));
}
function memStorage(init) { const m = new Map(Object.entries(init || {})); return { m, getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: k => { m.delete(k); } }; }

function mountBar({ href, page = 'lab', storage } = {}) {
  const st = storage || memStorage();
  const doc = { readyState: 'complete', listeners: {}, addEventListener(t, f) { (this.listeners[t] = this.listeners[t] || []).push(f); } };
  doc.createElement = t => new El(t, doc);
  doc.documentElement = new El('html', doc); doc.body = new El('body', doc); doc.documentElement.appendChild(doc.body);
  doc.documentElement.setAttribute('data-course-page', page);
  doc.querySelectorAll = s => doc.documentElement.querySelectorAll(s);
  doc.querySelector = s => doc.documentElement.querySelector(s);
  Object.defineProperty(doc, 'activeElement', { get: () => doc.body });
  const u = new URL(href), events = [];
  const win = { document: doc, localStorage: st, location: { href: u.href, hash: u.hash, hostname: u.hostname, protocol: u.protocol, pathname: u.pathname, search: u.search },
    URL, TextEncoder, TextDecoder, btoa, atob, console, events, dispatchEvent: e => { events.push(e); return true; } };
  win.CustomEvent = class { constructor(type, o) { this.type = type; this.detail = o && o.detail; } };
  win.window = win; win.globalThis = win;
  const ctx = vm.createContext(win);
  for (const f of ['kit/story/story.js', 'kit/course/concepts.js', 'kit/course/course.js', 'kit/sim/return.js', 'kit/ui/coursebar.js'])
    vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
  return { win, doc, bar: doc.body.querySelector('.jcb'), storage: st };
}
module.exports = { mountBar, memStorage, El };
