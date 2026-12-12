/* ============================================================================
   Jet Engine Academy kit · story/story.js  (JetStory)
   The course's one narrative spine, mirrored word for word from design/story.md (§3 order and §5 copy).
   Change both together: node kit/story/test.js parses story.md and compares every string, and checks the
   chapter keys and concepts against knowledge-tree/tree.json.

     <link rel="stylesheet" href="../../kit/story/story.css" data-inline>
     <script src="../../kit/story/story.js" data-inline></script>
     JetStory.opener(el, 'B')    // chapter opener (or a simulator's "You arrive from" banner)
     JetStory.closer(el, 'B')    // chapter closer (or a simulator's "Back on the path" link)
     JetStory.chapter('B')       // the data, to render in a page's own shell

   Keys: 'tree', the tree.json module keys F A T C M B I X H S K O N, and the simulators
   lab shape life transients workbench experimental workshop.
   Links are relative to the page's own folder (they work from file:// and from the repository root). A host
   that serves pages elsewhere sets JetStory.config({ href: (folder, fromKey) => url }).
   A chapter's traveller line is signed when every concept of its module is in jet-tree-learned; the finale
   line is signed by the Workshop (jet-story-own-engine). Simulators sign nothing.
   Browser: window.JetStory.   Node: require('kit/story/story.js') (data and logic; rendering needs a document)
   ============================================================================ */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.JetStory = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';
  const KEYS = Object.freeze({ learned: 'jet-tree-learned', ownEngine: 'jet-story-own-engine' });

  /* ---------------------------------------------------------------- §3: the shape (table row per chapter) */
  /* n, act, chapter, folder, hook, role, line (traveller), proving (simulator key) */
  const ORDER = [
    { key: 'tree', n: '0', act: 'Prologue', chapter: 'Knowledge tree', folder: 'knowledge-tree', hook: 'One Breath', role: 'Visitor', line: '(opens the traveller)', proving: null },
    { key: 'F', n: '1', act: 'I · Meet the engine', chapter: 'Foundations', folder: 'modules/00-foundations', hook: 'The Engine Asks', role: 'Apprentice', line: '1 · Toolkit issued', proving: null },
    { key: 'A', n: '2', act: 'I · Meet the engine', chapter: 'Architectures & history', folder: 'modules/01-architectures-and-history', hook: 'One Fire', role: 'Architect', line: '2 · Layout chosen', proving: null },
    { key: 'T', n: '3', act: 'II · Learn its language', chapter: 'Thermofluids', folder: 'modules/02-thermofluids', hook: 'One Duct', role: 'Flow physicist', line: '3 · Gas laws signed', proving: null },
    { key: 'C', n: '4', act: 'II · Learn its language', chapter: 'Cycle & performance', folder: 'modules/03-cycle-and-performance', hook: 'Where the fuel goes', role: 'Performance engineer', line: '4 · Cycle frozen', proving: 'lab' },
    { key: 'M', n: '5', act: 'III · Follow the breath', chapter: 'Turbomachinery', folder: 'modules/05-turbomachinery', hook: 'The living stage', role: 'Blade aerodynamicist', line: '5 · Blades shaped', proving: null },
    { key: 'B', n: '6', act: 'III · Follow the breath', chapter: 'Combustion', folder: 'modules/06-combustion-fuels-emissions', hook: 'Fire in a hurricane', role: 'Flame keeper', line: '6 · Combustor lit', proving: null },
    { key: 'I', n: '7', act: 'III · Follow the breath', chapter: 'Inlets, nozzles & acoustics', folder: 'modules/04-inlets-nozzles-acoustics', hook: 'Same push, quieter throw', role: 'Integration engineer', line: '7 · Doorways fitted', proving: 'shape' },
    { key: 'X', n: '8', act: 'IV · Survive the fire', chapter: 'Materials', folder: 'modules/08-materials-and-manufacturing', hook: 'Zoom in until you can see why', role: 'Metallurgist', line: '8 · Metal chosen', proving: null },
    { key: 'H', n: '9', act: 'IV · Survive the fire', chapter: 'Heat transfer', folder: 'modules/07-heat-transfer-and-cooling', hook: 'One hot wall', role: 'Thermal engineer', line: '9 · Cooling proven', proving: null },
    { key: 'S', n: '10', act: 'IV · Survive the fire', chapter: 'Structures', folder: 'modules/09-structures-and-rotordynamics', hook: 'One lever, one rig', role: 'Stress engineer', line: '10 · Rotor cleared to spin', proving: 'life' },
    { key: 'K', n: '11', act: 'V · Give it a brain', chapter: 'Controls', folder: 'modules/10-controls-sensors-systems', hook: 'Be the FADEC', role: 'The FADEC', line: '11 · Software flown', proving: 'transients' },
    { key: 'O', n: '12', act: 'VI · Live a life', chapter: 'Testing, certification & MRO', folder: 'modules/11-testing-certification-mro', hook: 'ESN 011\'s life', role: 'Test and fleet engineer', line: '12 · Certified, flown, overhauled', proving: 'workbench' },
    { key: 'N', n: '13', act: 'VII · What comes next', chapter: 'Future propulsion', folder: 'modules/12-future-propulsion', hook: 'Make the fan bigger', role: 'Futurist', line: '13 · Successor sketched', proving: 'experimental' },
    { key: 'workshop', n: '★', act: 'Finale · Your engine', chapter: 'Engine Workshop', folder: 'simulator/sandbox', hook: 'Build your own', role: 'Chief engineer', line: '★ · Your engine, ESN 001', proving: null }
  ];

  /* ---------------------------------------------------------------- §5: the copy, per heading, items in order */
  const COPY = {
    tree: { heading: 'Prologue · Knowledge tree · One Breath', items: [
      ['Closer → Ch 1', 'You just followed one breath of air through ESN 011. Every number you saw on the way has a tool behind it. Let\'s pick those tools up, one question at a time.']] },
    F: { heading: 'Ch 1 · Foundations · The Engine Asks · Apprentice', items: [
      ['Last time', 'You followed one breath through ESN 011 on the night test stand.'],
      ['ESN 011 asks', 'Thirteen questions about me. Can you pick up the tool for each?'],
      ['You signed', '1 · Toolkit issued.'],
      ['What you now hold', 'The maths, physics and code every later chapter leans on, each learned because the engine asked for it.'],
      ['Next → Ch 2', 'You can now measure the engine. But why is it shaped like this at all? Ninety years of engineers asked the same thing. Next, one fire becomes nine engines.']] },
    A: { heading: 'Ch 2 · Architectures & history · One Fire · Architect', items: [
      ['Last time', 'You picked up thirteen tools, each because ESN 011 asked a question.'],
      ['ESN 011 asks', 'Why am I a turbofan, and not a turbojet, a turboprop or a ramjet?'],
      ['You signed', '2 · Layout chosen: two-spool high-bypass turbofan.'],
      ['What you now hold', 'Every jet engine family, why each one wins its mission, and the story of how we got here.'],
      ['Next → Ch 3', 'You know which shape wins. To know why, you need the language the air speaks. Next, we take one glass duct and squeeze it, push it and heat it.']] },
    T: { heading: 'Ch 3 · Thermofluids · One Duct · Flow physicist', items: [
      ['Last time', 'You turned one fire into nine engines and chose the turbofan for ESN 011.'],
      ['ESN 011 asks', 'Every part of me is a duct. What does air do when you squeeze it, push it and heat it?'],
      ['You signed', '3 · Gas laws signed.'],
      ['What you now hold', 'Energy, entropy, shocks and choking: the grammar every engine part is written in.'],
      ['Next → Ch 4', 'One duct is a sentence. Join the ducts and you get the whole engine as one cycle. Next, follow where every kilogram of fuel goes.']] },
    C: { heading: 'Ch 4 · Cycle & performance · Where the fuel goes · Performance engineer', items: [
      ['Last time', 'You squeezed, pushed and heated one duct until the air had no secrets.'],
      ['ESN 011 asks', 'What pressure ratio, bypass ratio and turbine temperature should I be built to?'],
      ['You signed', '4 · Cycle frozen.'],
      ['What you now hold', 'ESN 011\'s design point, and the skill to predict thrust and fuel burn for any engine, anywhere in the sky.'],
      ['Proving ground', 'Before Act III, fly the cycle you just froze in the Engine Lab: change any design number and watch thrust, fuel and every limit answer.'],
      ['Next → Ch 5', 'The cycle says the compressor must squeeze the air, and by how much. It does not say how. Next, the blades that do it.']] },
    M: { heading: 'Ch 5 · Turbomachinery · The living stage · Blade aerodynamicist', items: [
      ['Last time', 'You froze ESN 011\'s cycle: the numbers every part must now deliver.'],
      ['ESN 011 asks', 'How do my spinning blades squeeze the breath, and pull work back out of it, without stalling?'],
      ['You signed', '5 · Blades shaped.'],
      ['What you now hold', 'Velocity triangles, compressor maps and the stall line: you can shape a stage and know where it will fail.'],
      ['Next → Ch 6', 'Your compressor hands the breath on squeezed and hot. Between the compressor and the turbine there is a fire in a hurricane. Next, keep it lit.']] },
    B: { heading: 'Ch 6 · Combustion · Fire in a hurricane · Flame keeper', items: [
      ['Last time', 'You shaped the blades that squeeze the breath and pull its work back out.'],
      ['ESN 011 asks', 'Can you keep a flame alive, clean and quiet in a wind that should blow it out?'],
      ['You signed', '6 · Combustor lit.'],
      ['What you now hold', 'How a flame holds in fast air, what it emits and why it can hum.'],
      ['Next → Ch 7', 'The breath now leaves the turbine and must go somewhere, fast and, ideally, quietly. Next, the engine\'s doorways: the inlet it breathes through and the nozzle it throws through.']] },
    I: { heading: 'Ch 7 · Inlets, nozzles & acoustics · Same push, quieter throw · Integration engineer', items: [
      ['Last time', 'You kept a flame lit inside a hurricane and kept it clean.'],
      ['ESN 011 asks', 'How do I swallow air cleanly at any speed, throw it out efficiently, and not deafen the airport?'],
      ['You signed', '7 · Doorways fitted.'],
      ['What you now hold', 'The whole path of the breath, from inlet lip to nozzle exit, and the noise it leaves behind.'],
      ['Proving ground', 'Before Act IV, take everything you shaped into the Shape Lab: tilt a fan blade, open the nozzle, move the fire, and watch the whole engine answer.'],
      ['Next → Ch 8', 'You followed the breath from lip to nozzle. One problem was waiting all along: the gas leaving the combustor is hotter than the turbine\'s metal can stand. Next, what that metal is.']] },
    X: { heading: 'Ch 8 · Materials & manufacturing · Zoom in until you can see why · Metallurgist', items: [
      ['Last time', 'You followed the breath out of the nozzle and heard it on the ground.'],
      ['ESN 011 asks', 'My turbine blades sit in gas hotter than their own melting point. What are they made of?'],
      ['You signed', '8 · Metal chosen.'],
      ['What you now hold', 'Why single crystals, ceramic coats and γ′ cubes keep a blade alive, and how such parts are made.'],
      ['Next → Ch 9', 'The best metal still melts in that gas on its own. It survives because air is always cooling it. Next, how heat moves, and how we fight it.']] },
    H: { heading: 'Ch 9 · Heat transfer & cooling · One hot wall · Thermal engineer', items: [
      ['Last time', 'You zoomed down to the atoms that let a blade survive its fire.'],
      ['ESN 011 asks', 'How do you keep my blades hundreds of degrees cooler than the gas around them?'],
      ['You signed', '9 · Cooling proven.'],
      ['What you now hold', 'Conduction to film cooling to the secondary air system: one hot wall, then the whole engine\'s thermal plan.'],
      ['Next → Ch 10', 'Cool is not enough. Those blades also pull like a locomotive at full speed, for tens of thousands of hours. Next, hold it all together.']] },
    S: { heading: 'Ch 10 · Structures & rotordynamics · One lever, one rig · Stress engineer', items: [
      ['Last time', 'You kept ESN 011\'s blades cool inside gas that would melt them.'],
      ['ESN 011 asks', 'Spinning this fast, for this long, why don\'t I fly apart, shake apart or crack?'],
      ['You signed', '10 · Rotor cleared to spin.'],
      ['What you now hold', 'Stress, vibration, fatigue and creep: you can say how long a spinning part will live.'],
      ['Proving ground', 'Before Act V, put it all together in the Life Lab: design one turbine blade, then fly 25 years of flights in 16 seconds.'],
      ['Next → Ch 11', 'ESN 011 is designed, made and cleared to spin. Nobody can fly it by hand. Next, you become the computer that does.']] },
    K: { heading: 'Ch 11 · Controls, sensors & systems · Be the FADEC · The FADEC', items: [
      ['Last time', 'You cleared ESN 011\'s rotor to spin for tens of thousands of hours.'],
      ['ESN 011 asks', 'Who keeps me inside every limit, every second of a flight?'],
      ['You signed', '11 · Software flown.'],
      ['What you now hold', 'Sensors, control laws and fuel systems: one flight, gate to gate, flown safely.'],
      ['Proving ground', 'Before Act VI, open the Transients Lab: rewrite the FADEC, then throw starts, slams, surges and bird strikes at it.'],
      ['Next → Ch 12', 'You have flown one flight. ESN 011 has twenty thousand ahead of it. Next, its whole life: test cell, certification, years on the wing, the shop.']] },
    O: { heading: 'Ch 12 · Testing, certification & MRO · ESN 011\'s life · Test and fleet engineer', items: [
      ['Last time', 'You were ESN 011\'s computer for one flight, gate to gate.'],
      ['ESN 011 asks', 'Prove I\'m safe, then keep me healthy for twenty thousand flights.'],
      ['You signed', '12 · Certified, flown, overhauled.'],
      ['What you now hold', 'How an engine is proven, flown, watched and repaired, and what every hour of its life costs.'],
      ['Proving ground', 'Before Act VII, sit at the Engine Workbench: the engine maker\'s own performance and test deck. Test ESN 011 inside out.'],
      ['Next → Ch 13', 'ESN 011 will retire one day. Its successor has to burn far less carbon. Next, what comes after.']] },
    N: { heading: 'Ch 13 · Future propulsion · Make the fan bigger · Futurist', items: [
      ['Last time', 'You saw ESN 011 through its whole life, from the test cell to the shop.'],
      ['ESN 011 asks', 'What replaces me?'],
      ['You signed', '13 · Successor sketched.'],
      ['What you now hold', 'Bigger fans, open rotors, hybrid-electric, hydrogen and detonation: how to judge which idea can really fly.'],
      ['Proving ground', 'Before the finale, fly fourteen candidate engines in the Experimental Lab and see which survive the physics.'],
      ['Next → Finale', 'You have worked every job on ESN 011. The bench is empty now, and it\'s yours. Build your own engine.']] }
  };

  /* ---------------------------------------------------------------- §5: simulator banners */
  /* back: the chapter the "Back on the path" link opens (null: no link) */
  const SIMS = [
    { key: 'lab', name: 'Engine Lab', folder: 'simulator/lab', arrive: 'You just froze ESN 011\'s cycle. Here it runs as a whole engine.', backText: 'Next: Chapter 5, the blades that squeeze the breath.', back: 'M' },
    { key: 'shape', name: 'Shape Lab', folder: 'simulator/shape-lab', arrive: 'You just followed the breath from fan to nozzle. Now reshape any part of it.', backText: 'Next: Chapter 8, what the hottest parts are made of.', back: 'X' },
    { key: 'life', name: 'Life Lab', folder: 'simulator/life', arrive: 'You just chose the metal, the cooling and the structure. Now see how long it all lives.', backText: 'Next: Chapter 11, become the engine\'s computer.', back: 'K' },
    { key: 'transients', name: 'Transients Lab', folder: 'simulator/transients', arrive: 'You just flew one flight as the FADEC. Now rewrite it and break things.', backText: 'Next: Chapter 12, ESN 011\'s whole life.', back: 'O' },
    { key: 'workbench', name: 'Engine Workbench', folder: 'simulator/workbench', arrive: 'You just followed ESN 011 through its life. Now test it the way its maker does.', backText: 'Next: Chapter 13, what comes after ESN 011.', back: 'N' },
    { key: 'experimental', name: 'Experimental Lab', folder: 'simulator/experimental', arrive: 'You just met the candidates for ESN 011\'s successor. Now fly them.', backText: 'Next: the finale, build your own engine.', back: 'workshop' },
    { key: 'workshop', name: 'Engine Workshop', folder: 'simulator/sandbox', arrive: 'You have worked every job on ESN 011. This bench is yours.', backText: 'Your engine is ESN 001. Sign the last line of the traveller.', back: null }
  ];

  /* ---------------------------------------------------------------- tree.json concepts per chapter (checked by test.js) */
  const range = (p, n) => Array.from({ length: n }, (_, i) => p + (i + 1));
  const CONCEPTS = { F: range('f', 13), A: range('a', 13), T: range('t', 14), C: range('c', 13), M: range('m', 13), B: range('b', 14), I: range('i', 12), X: range('x', 14), H: range('h', 12), S: range('s', 13), K: range('k', 13), O: range('o', 14), N: range('n', 13) };

  const freeze = o => { if (o && typeof o === 'object') { Object.values(o).forEach(freeze); Object.freeze(o); } return o; };
  [ORDER, COPY, SIMS, CONCEPTS].forEach(freeze);
  const CHAPTER_KEYS = ORDER.filter(r => CONCEPTS[r.key]).map(r => r.key);   // F A T C M B I X H S K O N
  const LABEL = { 'Last time': 'last', 'ESN 011 asks': 'asks', 'You signed': 'signed', 'What you now hold': 'hold', 'Proving ground': 'proving' };

  /* ---------------------------------------------------------------- data access */
  const rowOf = key => ORDER.find(r => r.key === key) || null;
  const simOf = key => SIMS.find(s => s.key === key) || null;
  function chapter(key) {
    const row = rowOf(key), sim = simOf(key);
    if (!row && !sim) throw new Error('JetStory: unknown key "' + key + '"');
    const out = { key, row, sim, concepts: CONCEPTS[key] || [], copy: {} };
    const c = COPY[key];
    if (c) {
      out.heading = c.heading;
      for (const [label, text] of c.items) {
        if (/^(Next|Closer) → /.test(label)) { out.copy.next = text; out.copy.nextLabel = label; }
        else out.copy[LABEL[label]] = text;
      }
    }
    const i = CHAPTER_KEYS.indexOf(key);
    if (i >= 0) {
      out.number = i + 1; out.of = CHAPTER_KEYS.length;
      out.prev = i > 0 ? CHAPTER_KEYS[i - 1] : 'tree';
      out.next = i < CHAPTER_KEYS.length - 1 ? CHAPTER_KEYS[i + 1] : 'workshop';
    } else if (key === 'tree') out.next = CHAPTER_KEYS[0];
    if (row && row.proving) out.provingSim = simOf(row.proving);
    return Object.freeze(out);
  }

  /* ---------------------------------------------------------------- links */
  const cfg = { href: null, learned: null, storage: null };
  function config(o) { Object.assign(cfg, o || {}); return api; }
  const folderOf = key => (rowOf(key) || simOf(key) || (key === 'hub' ? { folder: 'hub' } : null) || {}).folder;
  /* relative link from the page of fromKey to the page of toKey */
  function href(fromKey, toKey) {
    const to = folderOf(toKey), from = folderOf(fromKey);
    if (!to) throw new Error('JetStory: no page for "' + toKey + '"');
    if (cfg.href) return cfg.href(to, fromKey);
    const up = from ? '../'.repeat(from.split('/').length) : '';
    return up + to + '/index.html';
  }

  /* ---------------------------------------------------------------- the traveller */
  function store() {
    if (cfg.storage) return cfg.storage;
    try { return root.localStorage || null; } catch (e) { return null; }
  }
  function learnedSet() {
    if (cfg.learned) return new Set(cfg.learned());
    if (root.JetProgress && root.JetProgress.learned) return root.JetProgress.learned();
    try { const a = JSON.parse((store() && store().getItem(KEYS.learned)) || '[]'); return new Set(Array.isArray(a) ? a : []); } catch (e) { return new Set(); }
  }
  function signed(key, learned) {
    if (key === 'workshop') { try { return !!(store() && store().getItem(KEYS.ownEngine)); } catch (e) { return false; } }
    const c = CONCEPTS[key]; if (!c) return false;
    const s = learned || learnedSet();
    return c.every(id => s.has(id));
  }
  function traveller(learned) {
    const s = learned || learnedSet();
    return CHAPTER_KEYS.map(k => ({ key: k, line: rowOf(k).line, signed: signed(k, s) })).concat([{ key: 'workshop', line: rowOf('workshop').line, signed: signed('workshop') }]);
  }

  /* ---------------------------------------------------------------- rendering (opener, closer) */
  function h(tag, cls, text) {
    const e = root.document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function field(label, text) {
    const p = h('p', 'jst-field');
    p.appendChild(h('span', 'jst-label', label + ': '));
    p.appendChild(h('span', 'jst-text', text));
    return p;
  }
  function link(text, url, primary) { const a = h('a', primary ? 'jst-btn jst-primary' : 'jst-btn', text); a.setAttribute('href', url); return a; }
  function strip(key) {
    const t = traveller(), s = h('ol', 'jst-strip');
    s.setAttribute('aria-label', 'ESN 011 traveller: ' + t.filter(r => r.signed && r.key !== 'workshop').length + ' of 13 lines signed');
    t.filter(r => r.key !== 'workshop').forEach(r => {
      const li = h('li', 'jst-seg' + (r.signed ? ' jst-signed' : '') + (r.key === key ? ' jst-here' : ''));
      li.setAttribute('title', r.line + (r.signed ? ' (signed)' : ''));
      s.appendChild(li);
    });
    return s;
  }
  function mount(el, node) { if (!el) return node; el.appendChild(node); return node; }

  function opener(el, key) {
    const d = chapter(key);
    if (d.sim && !d.row || key === 'workshop') {
      const box = h('aside', 'jst jst-banner');
      box.appendChild(field('You arrive from', d.sim.arrive));
      return mount(el, box);
    }
    if (key === 'tree') return null;
    const box = h('aside', 'jst jst-opener');
    box.setAttribute('aria-label', 'Chapter ' + d.number + ' opener');
    box.appendChild(h('p', 'jst-kicker', 'Chapter ' + d.number + ' of ' + d.of + ' · Act ' + d.row.act));
    box.appendChild(field('Last time', d.copy.last));
    box.appendChild(field('ESN 011 asks', d.copy.asks));
    box.appendChild(field('Your job here', d.row.role));
    box.appendChild(strip(key));
    return mount(el, box);
  }

  function closer(el, key) {
    const d = chapter(key);
    if (d.sim && (!d.row || key === 'workshop')) {
      const box = h('aside', 'jst jst-banner jst-back');
      if (d.sim.back) box.appendChild(link('Back on the path: ' + d.sim.backText, href(key, d.sim.back), true));
      else {
        box.appendChild(h('p', 'jst-text', d.sim.backText));
        if (key === 'workshop') box.appendChild(h('p', 'jst-status', signed('workshop') ? 'Signed: ' + d.row.line : 'Not signed yet: ' + d.row.line));
      }
      return mount(el, box);
    }
    const box = h('aside', 'jst jst-closer');
    if (key === 'tree') {
      box.appendChild(h('p', 'jst-text', d.copy.next));
      box.appendChild(link('Next: Chapter 1, ' + chapter('F').row.chapter, href(key, 'F'), true));
      return mount(el, box);
    }
    const on = signed(key);
    box.appendChild(field('You signed line ' + d.number, d.copy.signed));
    if (!on) box.appendChild(h('p', 'jst-status', 'This line is signed when every concept of this chapter is learned.'));
    box.appendChild(field('What you now hold', d.copy.hold));
    const nextRow = rowOf(d.next), nextName = d.next === 'workshop' ? 'the finale' : 'Chapter ' + (d.number + 1) + ', ' + nextRow.chapter;
    if (d.provingSim) {
      const card = h('div', 'jst-proving');
      card.appendChild(field('Proving ground', d.copy.proving));
      card.appendChild(link('Open the ' + d.provingSim.name, href(key, d.provingSim.key), true));
      card.appendChild(link('Skip to next chapter', href(key, d.next), false));
      box.appendChild(card);
    }
    box.appendChild(field('Next', d.copy.next));
    box.appendChild(link('Next: ' + nextName, href(key, d.next), !d.provingSim));
    box.appendChild(strip(key));
    return mount(el, box);
  }

  const api = Object.freeze({
    KEYS, ORDER, COPY, SIMS, CONCEPTS, CHAPTER_KEYS,
    chapter, opener, closer, href, signed, traveller, config
  });
  return api;
});
