
/* ================================================================
   10 Boot: lesson first, then the 3D stage (or the flat view)
   ================================================================ */
function startStage() {
  const fallback = why => { if (STAGE.be) return; STAGE.be = FB; FB.init(why); STAGE.ready = true; STAGE.show(STAGE.cs, STAGE.key); FB.render(); };
  if (SW.nogl || SW.proof) return fallback('asked');
  let ok = false; try { const c = D_.createElement('canvas'); ok = !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) {}
  if (!ok) return fallback('no webgl');
  const t0 = now();
  const poll = () => {
    if (W_.__jetCdnFail && !(W_.THREE && W_.THREE.OrbitControls)) return fallback('cdn');
    if (W_.THREE && W_.THREE.OrbitControls && W_.THREE.RoomEnvironment) {
      try { STAGE.be = GLR; GLR.init(); STAGE.ready = true; }
      catch (e) { errlog.push('webgl init: ' + (e && e.message)); try { console.error('[modI] 3D failed, using the flat view', e); } catch (_) {} GLR.dead = true; const cv = $('#gl'); cv && cv.remove(); STAGE.be = null; fallback('init'); }
      return;
    }
    if (now() - t0 > 6000) return fallback('timeout');
    setTimeout(poll, 60);
  };
  poll();
}
safe('boot', () => {
  if (S.rm) app().classList.add('rm');
  const th = store.get('jet-mod-I-theme'); if (th === 'dark' || th === 'light') D_.documentElement.setAttribute('data-theme', th);
  paintIcons(); computeLayout(); renderRow(); updateProgress(); bindUI();
  route(parseHash(location.hash) || { view: 'home' });
});
/* storage off: everything still works for this visit; say so once, at the top of the sheet */
safe('storage', () => {
  let ok = true; try { const k = 'jet-mod-I-probe'; W_.localStorage.setItem(k, '1'); W_.localStorage.removeItem(k); } catch (e) { ok = false; }
  if (ok) return; const n = $('#stoff'); n.hidden = false; $('#stoffX').addEventListener('click', () => { n.hidden = true; const h = $('#h1'); if (h) h.focus(); });
});
app().classList.remove('booting');
safe('stage', startStage);
if (errlog.length) try { console.warn('[modI] boot issues', errlog); } catch (e) {}
