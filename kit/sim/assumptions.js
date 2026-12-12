/* ============================================================================
   Jet Engine Academy kit · sim/assumptions.js  (JetAssumptions)
   The assumptions and validation view every simulator carries (Phase 2 plan step 6). It reads a model's own
   statement of what it does and does not model, and its validation cases, from the model registry
   (kit/sim/registry.js): for the simulator core that is Sim.ACCURACY and Sim.validate() (simulator/core/VALIDATION.md
   is the same table, generated). Nothing is typed here.
     JetAssumptions.model(provider)      -> { title, version, assumptions: [text], references: [text],
                                             validation: { rows: [{ id, ok, tol, maxErr, items: [{ k, ref, val, err, ok }] }],
                                                           passed, total } }
     JetAssumptions.render(el, provider) builds the view with createElement and textContent only.
   Browser: window.JetAssumptions. Node: require('kit/sim/assumptions.js') (model() only).
   ============================================================================ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(null);
  else root.JetAssumptions = factory(root);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (win) {
  'use strict';
  function model(p) {
    const a = p.assumptions() || {}, rows = (p.validation() || []).map(r => ({
      id: String(r.id), ok: !!r.ok, tol: r.tol, maxErr: r.maxErr, error: r.error || null, raw: !!r.raw,
      items: (r.items || []).map(i => ({ k: String(i.k), ref: i.ref, val: i.val, err: i.err, ok: !!i.ok }))
    }));
    return { title: p.label || p.id, version: p.version || '', assumptions: (a.models || []).map(String), references: (a.references || []).map(String),
      validation: { rows, passed: rows.filter(r => r.ok).length, total: rows.length } };
  }
  const pct = x => (typeof x === 'number' && Number.isFinite(x) ? `${(x * 100).toFixed(2)} %` : '–');
  const num = x => (typeof x === 'number' && Number.isFinite(x) ? (+x.toPrecision(6)).toLocaleString('en-US') : '–');
  function render(el, p) {
    const d = win.document, m = model(p);
    const h = (tag, text, cls) => { const e = d.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
    el.textContent = '';
    el.appendChild(h('h3', `What ${m.title}${m.version ? ' ' + m.version : ''} assumes`));
    const ul = h('ul'); m.assumptions.forEach(t => ul.appendChild(h('li', t))); el.appendChild(ul);
    el.appendChild(h('h3', `Validation: ${m.validation.passed} of ${m.validation.total} reference cases within tolerance`));
    for (const r of m.validation.rows) {
      const t = h('table', null, 'jsim-results'), cap = h('caption', `${r.id}${r.tol != null ? ` (tolerance ${pct(r.tol)})` : ''}: ${r.ok ? 'pass' : 'fail'}${r.error ? ', ' + r.error : ''}`);
      t.appendChild(cap);
      const head = d.createElement('tr'); ['Quantity', 'Reference', 'Model', 'Error'].forEach(x => { const th = h('th', x); th.scope = 'col'; head.appendChild(th); }); t.appendChild(head);
      for (const i of r.items) { const tr = d.createElement('tr'); const th = h('th', i.k); th.scope = 'row'; tr.appendChild(th); [num(i.ref), num(i.val), pct(i.err)].forEach(x => tr.appendChild(h('td', x))); t.appendChild(tr); }
      el.appendChild(t);
    }
    el.appendChild(h('h3', 'Sources'));
    const rl = h('ul'); m.references.forEach(t => rl.appendChild(h('li', t))); el.appendChild(rl);
    return m;
  }
  return Object.freeze({ model, render });
});
