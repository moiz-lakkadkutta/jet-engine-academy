/* ================================================================
   11 start
   ================================================================ */
function safeBoot() {
  try { boot(); }
  catch (e) {
    errlog.push('boot: ' + (e && e.message)); try { console.error(e); } catch (_) {}
    try { app().classList.remove('intro', 'booting'); renderCaption(true); } catch (_) {}
    try { if (APP.mode === 'boot') fallback2D('boot error'); } catch (_) {}
  }
}
if (D_.readyState === 'loading') D_.addEventListener('DOMContentLoaded', safeBoot); else safeBoot();
