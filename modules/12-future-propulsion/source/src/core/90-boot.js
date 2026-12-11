/* ================================================================
   90 boot: guarded start. Called by the last <script> after every
   scene and concept file has registered itself.
   ================================================================ */
M12.boot = function () {
  const a = app();
  const th = SW.theme || store.get('jet-m12-theme');
  if (th === 'light' || th === 'dark') D_.documentElement.classList.add('theme-' + th);
  a.classList.toggle('rm', S.rm);
  computeLayout();
  bindUI();
  renderLevel(); updateChrome();
  fixTreeLinks(a);
  /* where to start: a hash route, a returning learner's "Continue", or the hook */
  const returning = PROG.pos && CONCEPTS[PROG.pos.c];
  const routed = HASH0.route && (() => { if (/^(n\d|concept-|contents|analogies|sources|capstone)/.test(HASH0.route)) { startHook('home'); endHookChrome(); return routeTo(HASH0.route); } return false; })();
  if (!routed) { if (SW.nointro === '1' || returning || store.get('jet-m12-intro') === '1') startHook('home'); else startHook(0); }
  STAGE.loopStart();
  STAGE.begin();
  requestAnimationFrame(() => { a.classList.remove('booting'); computeSafe(); STAGE.refit(0); });
};
