/* ============================================================================
   Jet Engine Academy kit · sim/units.js  (JetUnits)
   The one SI / Imperial table for every simulator, keyed by `dim`, the unit kind each registry entry carries
   (simulator core Sim.variables(), Sim.healthVariables(), Sim.outputs(); kit/sim/registry.js). Lifted from the
   Engine Workbench's UN table (simulator/workbench/index.html, "units and number formats"), with the TSFC display
   unit set to the course's spelling (GLOSSARY.md#tsfc): g/(kN·s) and lb/(lbf·h).

   Values inside a model are always SI. Only the display converts:
     JetUnits.toDisplay(1500, 'K', 'imp')     // 2700   (°R)
     JetUnits.fromDisplay(2700, 'K', 'imp')   // 1500
     JetUnits.label('Pa', 'si')               // 'kPa'
     JetUnits.format(101325, 'Pa', 'si', 4)   // '101.3'
   Every conversion is a pure factor (no offsets: K and °R are both absolute), so a round trip is exact to the
   last bit or two. An unknown dim is shown as is (factor 1, no unit).
   Browser: window.JetUnits. Node: require('kit/sim/units.js').
   ============================================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.JetUnits = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const SYSTEMS = ['si', 'imp'];
  /* dim: [SI label, SI factor, Imperial label, Imperial factor]; display = value x factor */
  const TABLE = Object.freeze({
    K: ['K', 1, '°R', 1.8], dK: ['K', 1, '°R', 1.8],
    Pa: ['kPa', 1e-3, 'psia', 1 / 6894.757293168],
    'kg/s': ['kg/s', 1, 'lbm/s', 1 / 0.45359237],
    N: ['kN', 1e-3, 'lbf', 1 / 4.4482216152605],
    W: ['kW', 1e-3, 'hp', 1 / 745.69987158227],
    m: ['m', 1, 'ft', 1 / 0.3048],
    m2: ['m²', 1, 'in²', 1 / 0.00064516],
    'm/s': ['m/s', 1, 'ft/s', 1 / 0.3048],
    rpm: ['rpm', 1, 'rpm', 1],
    'J/kg': ['kJ/kg', 1e-3, 'Btu/lbm', 1 / 2326],
    'J/kgK': ['J/(kg·K)', 1, 'Btu/(lbm·°R)', 1 / 4186.8],
    tsfc: ['g/(kN·s)', 1, 'lb/(lbf·h)', 3600 * 9.80665 / 1e6],
    psfc: ['kg/(kW·h)', 1, 'lb/(hp·h)', 0.74569987158227 / 0.45359237],
    'kg m2': ['kg·m²', 1, 'slug·ft²', 1 / 1.3558179483314],
    sfn: ['N·s/kg', 1, 'lbf·s/lbm', 1 / 9.80665],
    pct: ['%', 100, '%', 100],
    frac: ['', 1, '', 1],
    deg: ['°', 1, '°', 1],
    dB: ['dB', 1, 'dB', 1],
    'g/kg': ['g/kg', 1, 'g/kg', 1],
    '': ['', 1, '', 1]
  });
  const row = dim => TABLE[dim] || TABLE[''];
  const sysOf = s => (s === 'imp' ? 'imp' : 'si');
  const factor = (dim, sys) => (sysOf(sys) === 'imp' ? row(dim)[3] : row(dim)[1]);
  const label = (dim, sys) => (sysOf(sys) === 'imp' ? row(dim)[2] : row(dim)[0]);
  const toDisplay = (x, dim, sys) => (typeof x === 'number' ? x * factor(dim, sys) : x);
  const fromDisplay = (x, dim, sys) => (typeof x === 'number' ? x / factor(dim, sys) : x);
  /* x shown to `sig` significant figures (at most 7 decimals), en-US grouping; '–' for a missing value */
  function format(x, dim, sys, sig = 5) {
    if (x == null || typeof x !== 'number' || !Number.isFinite(x)) return '–';
    const v = toDisplay(x, dim, sys), a = Math.abs(v);
    if (a < 1e-7) return '0';
    const d = Math.min(7, Math.max(0, sig - 1 - Math.floor(Math.log10(a))));
    return v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  }
  /* the value and its unit for a sentence, trailing zeros dropped: '1,500 K', '0.7', '50%' */
  const withUnit = (x, dim, sys, sig = 5) => {
    const u = label(dim, sys);
    let s = format(x, dim, sys, sig);
    if (s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, '');
    return u && u !== '%' ? `${s} ${u}` : s + (u || '');
  };
  /* parse what a learner typed (commas, spaces and a typographic minus allowed); undefined when not a number */
  function parse(s) {
    const t = String(s == null ? '' : s).trim().replace(/[,\s ]/g, '').replace(/−/g, '-');
    if (t === '') return null;
    const x = Number(t); return Number.isFinite(x) ? x : undefined;
  }
  return Object.freeze({ SYSTEMS, TABLE, dims: () => Object.keys(TABLE), factor, label, toDisplay, fromDisplay, format, withUnit, parse, known: dim => Object.prototype.hasOwnProperty.call(TABLE, dim) });
});
