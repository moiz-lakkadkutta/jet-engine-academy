/* ================================================================
   30 layout: classes (phone / pane / wide), phone caption-sheet snaps,
   lesson-sheet sizes and the model's safe rectangle (§4)
   ================================================================ */
const LAY = { W: 800, H: 600, cls: 'pane', narrow: false, short: false, safe: { x: 24, y: 120, w: 700, h: 400 }, sheetW: 0, sheetH: 0, phSnap: 'mid', phH: 0, shSnap: 'mid', peek: false };
const app = () => $('#app');
const PH_SNAPS = { peek: .28, mid: .5, full: .92 };
function classFor(W, H) { let c = W < 600 ? 'phone' : W < 1100 ? 'pane' : 'wide'; if (W >= 600 && H < 460) c = 'pane'; return c; }
function computeLayout() {
  const a = app();
  const W = a.clientWidth || W_.innerWidth || 800, H = a.clientHeight || W_.innerHeight || 600;
  LAY.W = W; LAY.H = H; LAY.cls = classFor(W, H); LAY.narrow = LAY.cls === 'pane' && W < 760; LAY.short = H < 700;
  ['phone', 'pane', 'wide'].forEach(c => a.classList.toggle(c, LAY.cls === c));
  a.classList.toggle('narrow', LAY.narrow); a.classList.toggle('short', LAY.short);
  LAY.sheetW = LAY.cls === 'wide' ? Math.round(Math.min(600, W * .46)) : 0;
  applySheetSizes();
  return LAY;
}
function phoneCapHeight() { return Math.round(LAY.H * PH_SNAPS[LAY.peek ? 'peek' : LAY.phSnap]); }
function sheetHeight() {
  if (LAY.cls === 'wide') return LAY.H;
  if (LAY.cls === 'pane') return Math.round(LAY.H * (LAY.shSnap === 'full' ? .92 : LAY.shSnap === 'low' ? .30 : .62));
  return Math.round(LAY.H * (LAY.shSnap === 'full' ? .92 : LAY.shSnap === 'low' ? .28 : .78));
}
function applySheetSizes() {
  const a = app();
  LAY.phH = phoneCapHeight(); LAY.sheetH = sheetHeight();
  a.style.setProperty('--phH', LAY.phH + 'px');
  a.style.setProperty('--sheetH', LAY.sheetH + 'px');
  a.style.setProperty('--sheetW', LAY.sheetW + 'px');
}
const sheetOpen = () => !!S.sheet;
function computeSafe() {
  const W = LAY.W, H = LAY.H, cls = LAY.cls, a = app();
  let s;
  if (cls === 'wide') {
    const instrW = $('#instr').classList.contains('iw') ? 360 : 264;
    const hasInstr = $('#instr').childElementCount > 0;
    if (sheetOpen()) {
      const r = $('#cap').getBoundingClientRect();
      const top = r.height > 0 ? Math.max(136, r.bottom + 8) : 260;
      s = { x: 24, y: Math.min(top, H * .5), w: W - LAY.sheetW - 48, h: H - Math.min(top, H * .5) - 24 };
    } else {
      const right = W - (hasInstr ? instrW + 24 + 16 : 48);
      s = { x: 484, y: 128, w: right - 484, h: H - 128 - 32 };
    }
  } else if (cls === 'pane') {
    if (sheetOpen()) s = { x: 20, y: 120, w: W - 40, h: Math.max(120, H - LAY.sheetH - 120 - 12) };
    else {
      const r = $('#cap').getBoundingClientRect();
      const capTop = r.height > 0 ? r.top : H * .58;
      a.style.setProperty('--capH', Math.round(H - capTop) + 'px');
      s = { x: 20, y: 120, w: W - 40, h: Math.max(140, capTop - 12 - 120) };
    }
  } else {
    const top = 52 + 48;
    const bottom = sheetOpen() ? H - LAY.sheetH : H - LAY.phH;
    s = { x: 8, y: top, w: W - 16, h: Math.max(100, bottom - 8 - top) };
  }
  LAY.safe = s;
  a.style.setProperty('--sx', ((s.x + s.w / 2) / W * 100).toFixed(1) + '%');
  a.style.setProperty('--sy', ((s.y + s.h / 2) / H * 100).toFixed(1) + '%');
  if (SW.debug === '1') { let d = $('#dbgsafe'); if (!d) { d = el('div', { id: 'dbgsafe', style: 'position:absolute;border:1px dashed #ff4f00;pointer-events:none;z-index:50' }); app().appendChild(d); } Object.assign(d.style, { left: s.x + 'px', top: s.y + 'px', width: s.w + 'px', height: s.h + 'px' }); }
  return s;
}
/* phone: shrink the caption sheet to the peek snap while a slider is dragged (§4.3) */
let peekT = 0;
function setPeek(on) {
  if (LAY.cls !== 'phone') return;
  clearTimeout(peekT);
  if (on) { if (!LAY.peek) { LAY.peek = true; app().classList.add('peek'); applySheetSizes(); M12.emit('layout'); } }
  else peekT = setTimeout(() => { LAY.peek = false; app().classList.remove('peek'); applySheetSizes(); M12.emit('layout'); }, 600);
}
M12.LAY = LAY;
