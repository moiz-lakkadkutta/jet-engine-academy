/* ================================================================
   05 apply it: noise lab, build guide, design challenge, Python
   ================================================================ */
const LABS = {};
const safetyBox = items => `<div class="safety" role="note"><div class="k">${ico('shield')}Safety first</div><ul>${items.map(i => `<li>${i}</li>`).join('')}</ul></div>`;
const fold = (title, html, open) => `<details class="fold"${open ? ' open' : ''}><summary>${title}${ico('chevR')}</summary><div class="fb">${html}</div></details>`;
function copyText(txt, btn) {
  const done = ok => { if (btn) { const o = btn.innerHTML; btn.innerHTML = ico('check') + (ok ? 'Copied' : 'Select and copy'); setTimeout(() => btn.innerHTML = o, 1600); } };
  try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(txt).then(() => done(true), () => fallbackCopy(txt, done)); return; } } catch (e) {}
  fallbackCopy(txt, done);
}
function fallbackCopy(txt, done) { try { const t = H('textarea', { style: 'position:fixed;left:-9999px;top:0' }); t.value = txt; D_.body.appendChild(t); t.select(); const ok = D_.execCommand && D_.execCommand('copy'); t.remove(); done(!!ok); } catch (e) { done(false); } }
function pyHL(code) {
  return esc(code).replace(/(#[^\n]*)|("""[\s\S]*?"""|'[^'\n]*'|"[^"\n]*")|\b(def|return|import|from|as|for|in|if|elif|else|while|with|lambda|not|and|or|raise|True|False|None|class)\b|\b(\d+\.?\d*(?:e[-+]?\d+)?)\b/g, (m, c, s, k, n) => c ? `<span class="c">${c}</span>` : s ? `<span class="s">${s}</span>` : k ? `<span class="k">${k}</span>` : `<span class="n">${n}</span>`);
}
function codeBlock(code, label) {
  const id = 'cb' + Math.random().toString(36).slice(2, 7);
  setTimeout(() => { const b = D_.getElementById(id); if (b) b.addEventListener('click', () => copyText(code, b)); }, 0);
  return `<div class="copyrow"><span class="cap" style="margin:0;flex:1">${label || ''}</span><button class="btn-s" type="button" id="${id}">${ico('copy')}Copy</button></div><pre class="code" tabindex="0">${pyHL(code)}</pre>`;
}

/* ---------------- noise lab ---------------- */
const LABST = { x: null, fs: 44100, name: '', aw: false, third: false, res: null, sg: null, start: null, src: null, playT0: 0, playing: false };
LABS.lab = col => {
  col.innerHTML = `<p class="pt">Record a sound, see its spectrum, find the blade-passing tones, and work out a fan's speed from sound alone. Intermediate · from Decibels, Jet noise and Fan noise.</p>
  ${safetyBox(['Record aircraft only from public places (a viewing area or a public road). Never cross an airport fence or fly a drone near one.', 'Keep fingers, hair and cables away from any fan.', 'Hearing: short exposures at a distance are fine. If you must raise your voice to talk, step back or use earplugs.'])}
  <div class="drop" id="drop"><p>Record 10 to 20 s with your phone's voice-memo app, then choose the file here or drop it on this box. <b>Nothing leaves your device.</b></p>
    <div class="cont" style="justify-content:center;margin:0"><span class="btn-p fileb">${ico('file')}Choose a recording<input type="file" id="labFile" accept="audio/*" aria-label="Choose an audio recording"></span></div></div>
  <div class="cont"><button class="btn-s" type="button" id="demoFan">${ico('wave')}Use a demo sound: fan flyby</button><button class="btn-s" type="button" id="demoBottle">${ico('wave')}Demo: bottle hum</button></div>
  <div id="labMsg" class="status" hidden></div>
  <div id="labOut" hidden>
    <div class="ctl"><span class="lab">Analyse</span><div class="seg" id="labWin"><button type="button" data-w="loud" aria-pressed="true">Loudest 1 s</button><button type="button" data-w="all" aria-pressed="false">Whole clip</button></div></div>
    <div class="ctl"><button class="tgl" type="button" id="labAW" aria-pressed="false"><span class="tg"></span><span>A-weighting</span></button><button class="tgl" type="button" id="lab3" aria-pressed="false" style="margin-left:12px"><span class="tg"></span><span>1/3-octave bars</span></button></div>
    <p class="ctitle">Spectrum</p><div id="labSpec"></div>
    <p class="cap">dB relative to the loudest bin. Uncalibrated: phones apply automatic gain. Welch average, Hann window, N = 8,192, 50% overlap.</p>
    <div class="status" id="labTones" aria-live="polite"></div>
    <div class="ans"><label for="labB" style="font:500 15px/20px var(--f-ui)">Blade count B</label><input id="labB" type="number" min="1" max="80" step="1" value="18" inputmode="numeric"><span class="u" id="labRpm"></span></div>
    <p class="ctitle" style="margin-top:16px">Spectrogram</p><canvas class="sg" id="labSG" aria-label="Spectrogram: time across, pitch up, loudness as brightness"></canvas>
    <p class="cap">Time across, pitch up to 5 kHz. Tap to move the 1 s analysis window (shaded). Watch a flyby's tones slide down: that is the Doppler shift.</p>
    <div class="cont"><button class="btn-s" type="button" id="labPlay">${ico('play')}Play the clip</button><span class="cap" id="labInfo" style="margin:0"></span></div>
  </div>
  <p class="slabel">Guided tasks</p>
  <div class="box"><b>(a) A desk or PC fan.</b> Count the blades, predict the blade-passing frequency from the rated rpm (BPF = B·rpm/60), then measure it. Change the speed setting and watch the tone move.${fold('Show worked solution', '<p class="pt" style="font-size:16px">A 7-blade desk fan at 1,300 rpm: BPF = 7 × 1,300 / 60 = <b>152 Hz</b>, with harmonics at 303 and 455 Hz. Small fans are quiet, so the tone may be only 10 to 15 dB above the room noise: record close (30 cm) and in a quiet room.</p>')}</div>
  <div class="box"><b>(b) Blow across a bottle.</b> Measure its note and compare with the Helmholtz formula from Fan noise: f = (c/2π)·√(A/(V·L')), L' = L + 1.46·r. Measure the volume with water and the neck with a ruler. Then add water and predict the new note.${fold('Show worked solution', '<p class="pt" style="font-size:16px">A 330 mL bottle with a 19 mm neck 50 mm long: A = 2.84 cm², L\' = 50 + 1.46 × 9.5 = 63.9 mm, f = 54.6 × √(2.84×10⁻⁴ / (3.30×10⁻⁴ × 0.0639)) ≈ <b>200 Hz</b>. Add 250 mL of water: V = 80 mL, so f rises by √(330/80) = 2.03 to about <b>406 Hz</b>. (The neck and air gap make real bottles a few per cent off.)</p>')}</div>
  <div class="box"><b>(c) A passing aircraft.</b> Find the tones, watch the Doppler slide on the spectrogram, and estimate the speed from f<sub>approach</sub>/f<sub>recede</sub> = (1 + M)/(1 − M) for a near-overhead pass.${fold('Show worked solution', '<p class="pt" style="font-size:16px">A tone sliding from 1,250 Hz to 1,000 Hz: ratio 1.25 = (1 + M)/(1 − M), so M = 0.25/2.25 = <b>0.111</b>, about <b>38 m/s</b> (the pass was not quite overhead, which lowers the estimate). The demo flyby here glides 1,222 → 1,093 Hz: M = 0.056.</p>')}</div>
  <div class="box"><b>(d) Two identical sources.</b> Play a noise clip from one phone, then add a second phone playing a different noise clip (or the same clip started a few seconds later). The level should rise by about 3 dB, not double. Two phones playing the same clip in step are correlated and comb between 0 and +6 dB.${fold('Show worked solution', '<p class="pt" style="font-size:16px">Two equal incoherent sources double the power: 10·log10(2) = <b>+3.0 dB</b>. Expect 2.5 to 3.5 dB in a real room: reflections and the phones not being quite equal.</p>')}</div>`;
  const drop = $('#drop', col), fi = $('#labFile', col);
  fi.addEventListener('change', () => { if (fi.files && fi.files[0]) loadFile(fi.files[0]); });
  ['dragenter', 'dragover'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', e => { const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]; if (f) loadFile(f); });
  $('#demoFan', col).addEventListener('click', () => useSamples(PH.demoSignal(44100, 12, 'fan'), 44100, 'Demo: fan flyby (synthetic, 12 s)', 18));
  $('#demoBottle', col).addEventListener('click', () => useSamples(PH.demoSignal(44100, 6, 'bottle'), 44100, 'Demo: bottle hum (synthetic, 6 s)', 1));
  $$('#labWin button', col).forEach(b => b.addEventListener('click', () => { $$('#labWin button', col).forEach(x => x.setAttribute('aria-pressed', String(x === b))); LABST.win = b.getAttribute('data-w'); LABST.start = null; analyseLab(); }));
  $('#labAW', col).addEventListener('click', e => { LABST.aw = !LABST.aw; e.currentTarget.setAttribute('aria-pressed', String(LABST.aw)); drawLab(); });
  $('#lab3', col).addEventListener('click', e => { LABST.third = !LABST.third; e.currentTarget.setAttribute('aria-pressed', String(LABST.third)); drawLab(); });
  $('#labB', col).addEventListener('input', drawRpm);
  $('#labPlay', col).addEventListener('click', playLab);
  $('#labSG', col).addEventListener('click', e => { if (!LABST.x) return; const r = e.currentTarget.getBoundingClientRect(); const t = (e.clientX - r.left) / r.width * LABST.x.length / LABST.fs; LABST.win = 'loud'; LABST.start = Math.round(clamp(t - .5, 0, LABST.x.length / LABST.fs - 1) * LABST.fs); $$('#labWin button', col).forEach(x => x.setAttribute('aria-pressed', String(x.getAttribute('data-w') === 'loud'))); analyseLab(); });
  if (LABST.x) { $('#labOut', col).hidden = false; drawLab(); drawSG(); }
};
function labMsg(t) { const m = $('#labMsg'); if (!m) return; m.hidden = !t; m.innerHTML = t || ''; }
function loadFile(file) {
  labMsg('Reading <b>' + esc(file.name) + '</b>…');
  const AC = W_.AudioContext || W_.webkitAudioContext;
  if (!AC) { labMsg('This browser cannot decode audio here. Try the demo sound, or the Python version of this lab.'); return; }
  const rd = new FileReader();
  rd.onerror = () => labMsg("This file couldn't be read. Try WAV, M4A or MP3.");
  rd.onload = () => {
    let ctx; try { ctx = new AC(); } catch (e) { labMsg('Audio is blocked here. Try the demo sound.'); return; }
    const ok = buf => { try { const fs = buf.sampleRate, n = Math.min(buf.length, fs * 60), x = new Float32Array(n); for (let c = 0; c < buf.numberOfChannels; c++) { const d = buf.getChannelData(c); for (let i = 0; i < n; i++) x[i] += d[i] / buf.numberOfChannels; } useSamples(x, fs, file.name + (buf.length > n ? ' (first 60 s)' : ''), +($('#labB') || { value: 18 }).value || 18); } catch (e) { labMsg("This file type couldn't be read. Try WAV, M4A or MP3."); } try { ctx.close(); } catch (e) {} };
    const bad = () => { labMsg("This file type couldn't be read. Try WAV, M4A or MP3."); try { ctx.close(); } catch (e) {} };
    try { const p = ctx.decodeAudioData(rd.result, ok, bad); if (p && p.catch) p.catch(bad); } catch (e) { bad(); }
  };
  try { rd.readAsArrayBuffer(file); } catch (e) { labMsg("This file couldn't be read. Try WAV, M4A or MP3."); }
}
function useSamples(x, fs, name, B) {
  stopLab();
  Object.assign(LABST, { x, fs, name, start: null, win: LABST.win || 'loud' });
  const b = $('#labB'); if (b && B) b.value = B;
  labMsg(''); const o = $('#labOut'); if (o) o.hidden = false;
  analyseLab(); LABST.sg = PH.spectrogram(x, fs, 2048, 512, 520); drawSG();
  const info = $('#labInfo'); if (info) info.textContent = name + ' · ' + (x.length / fs).toFixed(1) + ' s · ' + fmt(fs) + ' Hz';
  W_.STAGE && STAGE.set({ ringLevel: .9 });
}
function analyseLab() {
  if (!LABST.x) return;
  const x = LABST.x, fs = LABST.fs;
  LABST.res = LABST.win === 'all' ? PH.analyse(x, fs, {}) : PH.analyse(x, fs, { win: 1, start: LABST.start });
  LABST.ws = LABST.win === 'all' ? 0 : (LABST.start != null ? LABST.start : PH.loudest(x, fs, 1));
  if (!LABST.res) { labMsg('The clip is too short: record at least 1 second.'); return; }
  drawLab(); drawSG();
}
function drawRpm() { const r = LABST.res, b = +($('#labB') || {}).value; const el = $('#labRpm'); if (!el) return; el.innerHTML = r && r.f0 && b > 0 ? `→ <b style="font-family:var(--f-mono)">${fmt(60 * r.f0 / b)} rpm</b> (rpm = 60·f0/B)` : ''; }
function drawLab() {
  const r = LABST.res, el = $('#labSpec'); if (!r || !el) return;
  const w = cw(), c = chartSVG({ w, h: 250, x: [20, 20000, 1], y: [-90, 5], xt: [50, 200, 1000, 5000, 20000], fx: t => t >= 1000 ? t / 1000 + 'k' : t, yt: [-80, -60, -40, -20, 0], xl: 'Frequency, Hz', yl: 'dB re loudest' + (LABST.aw ? ' (A)' : '') });
  const pts = [], fl = []; const K = r.dB.length;
  const aw = f => LABST.aw ? PH.Aweight(f) : 0;
  let lastX = -1;
  for (let k = 1; k < K; k++) { const f = k * r.df; if (f < 20) continue; const x = c.X(f); if (x - lastX < .7 && k < K - 1) continue; lastX = x; pts.push([x, c.Y(clamp(r.dB[k] + aw(f), -90, 5))]); fl.push([x, c.Y(clamp(r.floor[k] + aw(f), -90, 5))]); }
  let s = c.open;
  if (LABST.third) { for (let i = -17; i <= 13; i++) { const fc = 1000 * Math.pow(2, i / 3), lo = fc / Math.pow(2, 1 / 6), hi = fc * Math.pow(2, 1 / 6); let p = 0; for (let k = Math.ceil(lo / r.df); k < Math.min(K, hi / r.df); k++) p += Math.pow(10, r.dB[k] / 10); if (!p) continue; const L = 10 * Math.log10(p) + aw(fc) - 10; s += `<rect x="${c.X(lo) + 1}" y="${c.Y(clamp(L, -90, 5))}" width="${Math.max(1, c.X(hi) - c.X(lo) - 2)}" height="${c.Y(-90) - c.Y(clamp(L, -90, 5))}" fill="var(--sound)" opacity=".35"/>`; } }
  s += poly(fl, 'refd') + poly(pts, 'acc');
  const merged = []; r.peaks.slice().sort((a, b) => b.prom - a.prom).forEach(p => { if (!merged.some(q => Math.abs(q.f / p.f - 1) < .04)) merged.push(p); });
  const placed = [[0, 0, 170, 26]];
  merged.slice(0, 5).sort((a, b) => a.f - b.f).forEach(p => { const x = c.X(p.f), y = c.Y(clamp(p.dB + aw(p.f), -90, 5)), t = fmt(p.f), w = t.length * 9 + 6;
    s += `<circle cx="${x}" cy="${y}" r="4" fill="var(--sound-s)"/>`;
    const cand = [[0, -10, 'middle'], [9, -2, 'start'], [-9, -2, 'end'], [0, -28, 'middle'], [9, 16, 'start'], [0, -46, 'middle']];
    const box = c0 => { const x0 = c0[2] === 'middle' ? x + c0[0] - w / 2 : c0[2] === 'start' ? x + c0[0] : x + c0[0] - w; return [x0, Math.max(16, y + c0[1]) - 14, w, 16]; };
    const hit = c0 => { const bb = box(c0); return bb[0] < 0 || bb[0] + bb[2] > c.w || placed.some(b => bb[0] < b[0] + b[2] && bb[0] + bb[2] > b[0] && bb[1] < b[1] + b[3] && bb[1] + bb[3] > b[1]); };
    const ch = cand.find(c0 => !hit(c0)); if (!ch) return; const bb = box(ch); placed.push(bb);
    s += `<text class="mono" x="${x + ch[0]}" y="${bb[1] + 14}" text-anchor="${ch[2]}" style="fill:var(--sound-s)">${t}</text>`; });
  el.innerHTML = s + c.close;
  const t = $('#labTones');
  if (t) t.innerHTML = r.f0 ? `<b>Fundamental: ${fmt(r.f0)} Hz.</b> Harmonics found: ${r.harm.length ? r.harm.join(', ') : 'none'}. ${merged.length} tone${merged.length === 1 ? '' : 's'} stand 10 dB or more above the broadband floor (dashed).` : `<b>No clear tone.</b> Nothing stands 10 dB above the broadband floor${LABST.win === 'all' ? '' : ' in this 1 s window: try "Whole clip" or tap the spectrogram'}.`;
  drawRpm();
}
function drawSG(cursor) {
  const cv = $('#labSG'), sg = LABST.sg; if (!cv || !sg) return;
  const dpr = Math.min(2, W_.devicePixelRatio || 1), Wc = cv.clientWidth || 400, Hc = cv.clientHeight || 180;
  if (cv.width !== Math.round(Wc * dpr)) { cv.width = Math.round(Wc * dpr); cv.height = Math.round(Hc * dpr); LABST.sgImg = null; }
  const ctx = cv.getContext('2d'); if (!ctx) return;
  if (!LABST.sgImg) {
    const W = cv.width, Hh = cv.height, img = ctx.createImageData(W, Hh), cols = sg.cols, kmax = Math.floor(5000 / sg.df);
    let mx = -1e9; cols.forEach(c => { for (let k = 1; k < kmax; k++) mx = Math.max(mx, c.col[k]); });
    for (let x = 0; x < W; x++) { const c = cols[Math.min(cols.length - 1, Math.floor(x / W * cols.length))].col; for (let y = 0; y < Hh; y++) { const k = Math.max(1, Math.floor((1 - y / Hh) * kmax)); const v = clamp((c[k] - mx + 70) / 70, 0, 1); const i = (y * W + x) * 4; img.data[i] = 15 + 170 * Math.pow(v, 1.2); img.data[i + 1] = 18 + 150 * Math.pow(v, 1.6); img.data[i + 2] = 23 + 232 * Math.pow(v, .8); img.data[i + 3] = 255; } }
    LABST.sgImg = img;
  }
  ctx.putImageData(LABST.sgImg, 0, 0);
  const T = LABST.x.length / LABST.fs;
  if (LABST.win !== 'all' && LABST.ws != null) { ctx.fillStyle = 'rgba(255,79,0,.18)'; ctx.fillRect(LABST.ws / LABST.fs / T * cv.width, 0, 1 / T * cv.width, cv.height); ctx.strokeStyle = '#ff7a3d'; ctx.lineWidth = dpr; ctx.strokeRect(LABST.ws / LABST.fs / T * cv.width, 0, 1 / T * cv.width, cv.height); }
  if (cursor != null) { ctx.fillStyle = '#fff1d6'; ctx.fillRect(cursor / T * cv.width - dpr, 0, 2 * dpr, cv.height); }
}
function playLab() {
  if (LABST.playing) { stopLab(); return; }
  const AC = W_.AudioContext || W_.webkitAudioContext; if (!AC || !LABST.x) { labMsg('Playback is not available in this browser.'); return; }
  try {
    LABST.ctx = LABST.ctx || new AC(); const ctx = LABST.ctx; if (ctx.state === 'suspended') ctx.resume();
    const buf = ctx.createBuffer(1, LABST.x.length, LABST.fs); buf.getChannelData(0).set(LABST.x);
    const src = ctx.createBufferSource(); src.buffer = buf; const g = ctx.createGain(); g.gain.value = .8; src.connect(g); g.connect(ctx.destination); src.start();
    LABST.src = src; LABST.playing = true; LABST.playT0 = ctx.currentTime; $('#labPlay').innerHTML = ico('pause') + 'Stop';
    src.onended = () => stopLab();
    const tick = () => { if (!LABST.playing) return; drawSG(ctx.currentTime - LABST.playT0); requestAnimationFrame(tick); }; tick();
  } catch (e) { labMsg('Playback is blocked here.'); }
}
function stopLab() { try { LABST.src && LABST.src.stop(); } catch (e) {} LABST.src = null; LABST.playing = false; const b = $('#labPlay'); if (b) b.innerHTML = ico('play') + 'Play the clip'; drawSG(); }

/* ---------------- build a C-D nozzle ---------------- */
function tapRatios(bp) {
  /* throat 8.0 mm, exit 10.4 mm: Ae/At = 1.69; mid-cone r 4.6 mm -> A/At 1.3225; inlet bell A/At 4 */
  const ar = Math.pow(10.4 / 8, 2), N = PH.nozzle(1 / bp, ar), mid = Math.pow(9.2 / 8, 2);
  const sta = a => {
    if (N.regime === 'sub') { const Ast = ar / PH.AAs(N.Me); return PH.p_pt(PH.MfromAAs(a / Ast, false)); }
    if (N.regime === 'shock' && a > N.As) return N.ptExit * PH.p_pt(PH.MfromAAs(a * N.ptExit, false));
    return a === 1 ? PH.p_pt(1) : PH.p_pt(PH.MfromAAs(a, true));
  };
  return { inlet: N.regime === 'sub' ? sta(4) : PH.p_pt(PH.MfromAAs(4, false)), throat: N.regime === 'sub' ? sta(1.0001) : .5283, mid: sta(mid), exit: N.regime === 'sub' || N.regime === 'shock' ? bp : PH.p_pt(N.Me), regime: N.regime, shockAt: N.As ? Math.sqrt(N.As) * 4 : null };
}
LABS.build = col => {
  const rows = [.95, .90, .85, .80].map(bp => { const t = tapRatios(bp); return `<tr><td>${bp.toFixed(2)}</td><td data-h="Inlet">${t.inlet.toFixed(3)}</td><td data-h="Throat">${t.throat.toFixed(3)}</td><td data-h="Mid-cone">${t.mid.toFixed(3)}</td><td data-h="Exit">${t.exit.toFixed(3)}</td><td data-h="State">${t.regime === 'sub' ? 'not choked' : t.regime === 'shock' ? 'choked, shock at r ' + t.shockAt.toFixed(2) + ' mm' : 'supersonic exit'}</td></tr>`; }).join('');
  col.innerHTML = `${safetyBox(['Use <b>suction, not pressure</b>: the rig runs on a household or shop vacuum, so nothing is above atmospheric pressure.', 'Do not connect printed or cardboard parts to compressed air: they can burst, and an air jet can injure eyes and skin. Compressed-air tests belong in a supervised lab with a regulator, guards, and eye and ear protection.', 'Wear ear protection near a shop vac with a whistling nozzle.', 'An adult should supervise younger learners.', "Don't block a vacuum's airflow for more than a minute at a time (the motor needs the air to cool)."])}
  <p class="slabel" style="margin-top:8px">Tier 1 · Kitchen table (Beginner): the venturi</p>
  <ol class="steplist"><li>Roll a cardboard or printed tube that narrows from 30 mm to a 12 mm waist and widens again at about 5° half-angle.</li><li>Make three small side holes (inlet, waist, exit) and join each with clear tubing to a U-tube of coloured water taped against a ruler.</li><li>Drive it with a hair dryer on <b>cool</b> (or the vacuum on the other end).</li></ol>
  <div class="tilebox"><b>What you should see:</b> the water rises most at the waist. The narrowest point has the <i>lowest</i> pressure. Speed from Bernoulli: V = √(2·Δp/ρ), with Δp = ρ<sub>water</sub>·g·h. 100 mm of water = 981 Pa → <b>40 m/s</b>. Bernoulli is valid here because the flow is far below Mach 0.3.</div>
  <p class="slabel">Tier 2 · Supervised (Advanced): choke a nozzle with a vacuum cleaner</p>
  <ol class="steplist"><li>Print (PLA, 0.1 mm layers, sanded bore) a nozzle with a bell-mouth inlet, <b>throat 8.0 mm, exit 10.4 mm</b> (Ae/At = 1.69), divergent half-angle 4 to 5° (about 15 mm long).</li><li>Add 1 mm pressure taps at the inlet, throat, mid-cone and exit, and an adaptor to the vacuum hose with an adjustable bleed hole to vary the suction.</li><li>Fit a cheap absolute pressure sensor (for example a BMP280 or MPX5100 on a microcontroller) to each tap. A water column is not enough: choking needs 47.8 kPa of suction at the throat, 4.9 m of water.</li><li>Close the bleed slowly and log p<sub>throat</sub>/p<sub>atm</sub>.</li></ol>
  <div class="tilebox"><b>The prediction to test:</b> the ideal nozzle chokes when the back pressure falls below <b>0.909</b> of ambient, only about 9 kPa of suction. A shop vac manages 15 to 20 kPa, so you can reach Mach 1 with a vacuum cleaner, if your diffuser is good. The throat ratio should fall to <b>0.528</b> and then stop falling however hard the vacuum pulls: that plateau is choking. Mass flow at choke: ṁ = 0.6847·p<sub>atm</sub>·A*/√(R·T) = <b>0.0120 kg/s</b> for an 8 mm throat at 20 °C (about 10 L/s).</div>
  <p class="pt" style="font-size:16px">With more suction the mid-cone tap drops below 0.528 (supersonic) and then recovers through a shock. Locate the shock between taps and compare with the solver from "Find the diamonds" at your measured back-pressure ratio. Why might your plateau be 0.54 to 0.56 instead? Tap position, the boundary layer, a rough print.</p>
  ${fold('Show worked solution: expected tap readings', `<p class="pt" style="font-size:16px">From the page's quasi-1D solver (ideal, γ 1.4). Ratios are p/p<sub>atm</sub>; mid-cone tap at r = 4.6 mm.</p><table class="tbl stack"><thead><tr><th>Back p/p<sub>atm</sub></th><th>Inlet</th><th>Throat</th><th>Mid-cone</th><th>Exit</th><th>State</th></tr></thead><tbody>${rows}</tbody></table><p class="pt" style="font-size:16px"><b>Sample data</b> (a typical run): bleed open 0.97 → throat 0.80; 0.93 → 0.60; 0.90 → 0.545; 0.85 → 0.541; 0.80 → 0.540. The plateau at 0.54 rather than 0.528 is the usual sign of a thick boundary layer and a tap slightly upstream of the true throat. Uncertainty: ±0.3 kPa per sensor (±0.003 in ratio), so a 1% difference is real.</p>`)}
  <p class="cap">The same guide, with dimensions and a data sheet, is in exercises/02-build-a-cd-nozzle.md.</p>`;
};

/* ---------------- design challenge ---------------- */
const CHQ = (() => {
  const a = PH.sizeNozzle(100, 1000, 300000, 101325, 1.33), b = PH.sizeNozzle(35, 1000, 105000, 22600, 1.33), c = PH.sizeNozzle(104, 2000, 285000, 101325, 1.30);
  return [
    { k: 'A8', q: '(1) Throat area', u: 'm²', v: a.A8, hint: 'Did you use total temperature in the choked-flow formula? A8 = ṁ·√(R·Tt)/(Γ·pt), Γ = 0.6726 for γ 1.33.' },
    { k: 'npr', q: '(2) Nozzle pressure ratio at sea level', u: '', v: a.NPR, hint: 'NPR = pt/pa = 300/101.325.' },
    { k: 'Me', q: '(2) Exit Mach for perfect expansion', u: '', v: a.Me, hint: 'Set pe = pa: (1 + 0.165·M²)^(−4.03) = 1/NPR for γ 1.33.' },
    { k: 'ar', q: '(2) Exit-to-throat area ratio', u: '', v: a.ar, hint: 'Use the area-Mach relation with γ = 1.33, not 1.4.', stage: v => ({ ar: v }) },
    { k: 'Ve', q: '(2) Jet velocity', u: 'm/s', v: a.Ve, hint: 'Ve = √(2·cp·Tt·(1 − (pa/pt)^((γ−1)/γ))), cp = γR/(γ−1) = 1,157 J/kg/K.' },
    { k: 'F', q: '(2) Gross thrust', u: 'kN', v: a.F / 1000, hint: 'Perfectly expanded: F = ṁ·Ve, no pressure term.' },
    { k: 'Fc', q: '(3) Thrust of a plain convergent nozzle', u: 'kN', v: a.Fc / 1000, hint: 'Exit Mach 1, pe = pt/1.851. F = ṁ·V* + (pe − pa)·A8, with V* = √(γR·T*) and T* = Tt/1.165.' },
    { k: 'npr4', q: '(4) NPR at 11 km, Mach 0.9 (pt 105 kPa, pa 22.6 kPa)', u: '', v: b.NPR, hint: '105/22.6.' },
    { k: 'ar4', q: '(4) Ideal Ae/At now', u: '', v: b.ar, hint: 'Find Me from the NPR first (about 1.68), then A/A*.', stage: v => ({ ar: v }) },
    { k: 'Ae4', q: '(4) Ideal exit area', u: 'm²', v: b.Ae, hint: 'The throat is the same 0.2655 m² (35 kg/s at 105 kPa scales exactly): Ae = A8·(Ae/At).' },
    { k: 'A8r', q: '(5) Afterburner throat area', u: 'm²', v: c.A8, hint: 'Γ = 0.6673 for γ 1.30; ṁ = 104 kg/s, Tt = 2,000 K, pt = 285 kPa.' },
    { k: 'arr', q: '(5) Afterburner Ae/At', u: '', v: c.ar, hint: 'NPR = 285/101.325 = 2.81 with γ 1.30.' },
    { k: 'Ver', q: '(5) Afterburner jet velocity', u: 'm/s', v: c.Ve, hint: 'cp = 1.3 × 287/0.3 = 1,244 J/kg/K.' },
    { k: 'Fr', q: '(5) Afterburner thrust', u: 'kN', v: c.F / 1000, hint: 'ṁ·Ve with ṁ = 104 kg/s.' }
  ];
})();
const CHAL = { ans: store.json('jet-mod-I-chal', {}) || {}, push() { const a = this.ans.ar4 || this.ans.ar || this.ans.arr; const v = parseFloat(a); W_.STAGE && STAGE.set(Object.assign({}, isFinite(v) && v >= 1 && v <= 3 ? { ar: v, nz: PH.nozzle(2.96, v, 1.33), npr: 2.96 } : {})); } };
LABS.challenge = col => {
  col.innerHTML = `<div class="tilebox"><b>Brief.</b> Your engine delivers <b>100 kg/s at 1,000 K and 300 kPa</b> to the nozzle (γ 1.33, R 287). (1) Find the throat area. (2) For sea-level static, find the exit area for perfect expansion, the exit Mach number, jet velocity and gross thrust. (3) How much thrust would a plain convergent nozzle lose? (4) At 11 km and Mach 0.9 with the same corrected conditions (pt 105 kPa, 35 kg/s, pa 22.6 kPa), what exit area is ideal now? (5) Light the afterburner: 2,000 K, 285 kPa, 104 kg/s, γ 1.30. New throat area and thrust? (6) Sketch the petal schedule: A8 and A9 against condition.</div>
  <p class="cap">Each answer is checked to ±2%. As you enter area ratios, the nozzle on the stage morphs to your design.</p>
  <div id="chq"></div>
  <div class="qrow"><p class="ql">(6) Sketch the petal schedule: throat A8 and exit A9 against flight condition.</p>${fold('Show the model answer', `<table class="tbl"><thead><tr><th>Condition</th><th>A8</th><th>A9</th><th>A9/A8</th></tr></thead><tbody><tr><td style="font-family:var(--f-ui)">Sea-level static, dry</td><td>0.266</td><td>0.293</td><td>1.10</td></tr><tr><td style="font-family:var(--f-ui)">11 km, M 0.9, dry</td><td>0.266</td><td>0.355</td><td>1.34</td></tr><tr><td style="font-family:var(--f-ui)">Sea level, reheat</td><td>0.414</td><td>0.452</td><td>1.09</td></tr></tbody></table><p class="pt" style="font-size:16px">The throat follows temperature (A8 ∝ √Tt at fixed pt and flow function): it opens 1.56× when reheat lights. The exit follows the pressure ratio: it opens as the aircraft climbs into thin air. That is why fighter nozzles carry two sets of actuators, or a linked petal kinematic that opens A9 with A8 and lets the airflow set the rest.</p>`)}</div>
  <div class="cont" style="margin-top:14px"><button class="btn-s" type="button" id="chReset">${ico('reset')}Clear my answers</button></div>
  ${fold('Show the full worked solution', `<div class="mx"><ul><li>Γ(1.33) = 0.6726, so A8 = 100·√(287·1,000)/(0.6726·300,000) = <b>0.2655 m²</b> (D 0.581 m).</li><li>NPR = 2.96. Perfect expansion: Me = <b>1.37</b>, Ae/At = <b>1.103</b>, Ae = <b>0.293 m²</b>, Ve = <b>739 m/s</b>, F = <b>73.9 kN</b>.</li><li>Convergent: 73.4 kN, a loss of <b>0.7%</b>.</li><li>11 km: NPR = 4.64, Me = 1.68, Ae/At = <b>1.335</b>, Ae = <b>0.354 m²</b> (Ve 856 m/s).</li><li>Reheat: A8 = <b>0.414 m²</b> (×1.56), Ae/At 1.090, Ve = 1,028 m/s, F = <b>106.9 kN</b> (+45%).</li></ul></div>`)}`;
  const box = $('#chq', col);
  CHQ.forEach(q => {
    const el = H('div', { class: 'qrow' });
    const v = CHAL.ans[q.k] || '';
    el.innerHTML = `<p class="ql">${q.q}</p><div class="ans"><input type="text" inputmode="decimal" id="ch_${q.k}" value="${esc(v)}" aria-label="${esc(q.q)}${q.u ? ' in ' + q.u : ''}" autocomplete="off"><span class="u">${q.u}</span><button class="btn-q" type="button" data-show="${q.k}">Show answer</button></div><div class="fbk" aria-live="polite"></div>`;
    box.appendChild(el);
    const inp = $('input', el), fb = $('.fbk', el);
    const check = () => {
      const x = parseFloat(String(inp.value).replace(/,/g, ''));
      CHAL.ans[q.k] = inp.value; store.set('jet-mod-I-chal', JSON.stringify(CHAL.ans));
      if (!inp.value.trim() || !isFinite(x)) { fb.innerHTML = ''; return; }
      const ok = Math.abs(x - q.v) / q.v <= .02;
      fb.innerHTML = ok ? `<p class="hint ok">${ico('check')} Correct: ${fsig(q.v, 4)} ${q.u}</p>` : `<p class="hint bad">Not yet. ${q.hint}</p>`;
      if (q.stage && isFinite(x) && x >= 1 && x <= 3) { W_.STAGE && STAGE.set({ ar: x, nz: PH.nozzle(q.k === 'ar4' ? 4.64 : 2.96, x, 1.33), npr: q.k === 'ar4' ? 4.64 : 2.96 }); }
    };
    inp.addEventListener('change', check); inp.addEventListener('keyup', e => { if (e.key === 'Enter') check(); });
    inp.addEventListener('blur', check);
    $('[data-show]', el).addEventListener('click', () => { fb.innerHTML = `<p class="hint ok">${fsig(q.v, 4)} ${q.u}. ${q.hint}</p>`; });
    if (v) check();
  });
  $('#chReset', col).addEventListener('click', () => { CHAL.ans = {}; store.set('jet-mod-I-chal', '{}'); LABS.challenge(col); });
};

/* ---------------- Python ---------------- */
const PYX = [
  { k: 'ex1', t: '1 · Spectrum of a WAV', lv: 2, c: 'Decibels · Fan noise', f: 'spectrum_of_wav.py', s: 'spectrum_of_wav_solution.py', task: 'Load a recording with scipy.io.wavfile, take a Welch spectrum (nperseg 8,192), A-weight it, find tones with find_peaks (10 dB above a running-median floor) and run a harmonic comb to find the blade-passing frequency. Make a spectrogram. Extensions: 1/3-octave bands and a Doppler speed estimate.', check: 'On the synthetic flyby (make_demo_wav.py) the fundamental is 1,157 Hz: 18 blades → about 3,857 rpm.', plot: 'spec' },
  { k: 'ex2', t: '2 · Quasi-1D nozzle solver', lv: 3, c: 'Nozzles', f: '04-quasi1d_nozzle.py', s: '04-quasi1d_nozzle_solution.py', task: 'Write area_mach, mach_from_area (brentq) and normal_shock; given a geometry A(x) and an NPR, return M(x), p(x)/pt, the shock position and Cfg. Plot the classic family of wall-pressure curves for NPR 1.05, 1.3, 1.5, 1.74, 3, 7.82 and 20. Graduate extension: a MacCormack time-marching solver (Anderson, ch. 7) checked against your exact answer.', check: 'Regime boundaries 1.100, 1.739 and 7.82 for Ae/At 1.6875; at NPR 1.5 the shock stands at A/At 1.491.', plot: 'noz' },
  { k: 'ex3', t: '3 · Oblique-shock inlet design', lv: 4, c: 'Supersonic inlets', f: '05-oblique_shock_inlet.py', s: '05-oblique_shock_inlet_solution.py', task: 'Implement θ-β-M; compute recovery for 1, 2 and 3 ramps from Mach 1.5 to 3; optimise the angles with scipy.optimize.minimize and verify Oswatitsch\'s equal-strength result; place the cowl lip for shock-on-lip and compute the off-design capture ratio; compare with MIL-E-5008B.', check: 'At Mach 2: 0.721 (pitot), 0.866 (one 10° ramp), 0.955 (two). The optimiser beats 0.955 slightly (0.957) with unequal angles, 10.4° and 11.1°, giving equal normal Mach numbers.', plot: 'inl' },
  { k: 'ex4', t: '4 · Lighthill scaling from data (optional)', lv: 4, c: 'Jet noise', f: '06-lighthill_fit.py', s: '06-lighthill_fit.py', task: 'Fit the exponent n in P ∝ Uⁿ to a table of overall sound power against jet speed, then fit only the slower jets and look at the residuals. Where does the eighth-power law fail, and why?', check: 'About 7.9 below 450 m/s, falling to about 7.5 with the fast jets included.', plot: null }
];
LABS.python = col => {
  col.innerHTML = `<p class="pt">Four exercises, each with a worksheet (TODOs) and a worked solution in <code>exercises/</code> of this module. numpy, scipy and matplotlib only. The expected plots below are drawn live by this page from the same equations.</p>`;
  PYX.forEach(x => {
    const el = H('div', { class: 'box' });
    el.innerHTML = `<div class="ph" style="margin-bottom:8px"><h2 style="text-transform:none;letter-spacing:0;font-size:18px;color:var(--s-ink)">${x.t}</h2><span class="lvpill">${lvDot(x.lv)}${LVN[x.lv]}</span></div><p class="cap" style="margin:0 0 8px">${x.c} · <code>${x.f}</code></p><p class="pt" style="font-size:16px">${x.task}</p><p class="pt" style="font-size:16px"><b>Check:</b> ${x.check}</p><div class="plot"></div>` +
      fold('Starter outline', codeBlock(PYSRC[x.f] || '', x.f)) + fold('Show worked solution', codeBlock(PYSRC[x.s] || '', x.s));
    col.appendChild(el);
    const pl = $('.plot', el);
    if (x.plot === 'noz') {
      const w = cw() - 36, c = chartSVG({ w, h: 230, x: [-.7, .6], y: [0, 1.05], xt: [-.6, -.3, 0, .3, .6], yt: [0, .5, 1], fx: t => t.toFixed(1), xl: 'x (throat at 0)', yl: 'p / pt' });
      let s = c.open;
      [1.05, 1.3, 1.5, 1.74, 3, 7.824, 20].forEach((n, i) => { const pts = []; const N = PH.nozzle(n, 1.6875); for (let xx = -.7; xx <= .6001; xx += .01) { const r = xx < 0 ? 1 + (2.25 - 1) * .5 * (1 - Math.cos(Math.PI * xx / -.7)) : 1 + (Math.sqrt(1.6875) - 1) * xx / .6; const a = r * r; let p; if (N.regime === 'sub') { const As = 1.6875 / PH.AAs(N.Me); p = PH.p_pt(PH.MfromAAs(a / As, false)); } else if (xx <= 0) p = PH.p_pt(PH.MfromAAs(a, false)); else if (N.regime === 'shock' && a > N.As) p = N.ptExit * PH.p_pt(PH.MfromAAs(a * N.ptExit, false)); else p = PH.p_pt(PH.MfromAAs(a, true)); pts.push([c.X(xx), c.Y(p)]); } s += poly(pts, i === 2 ? 'acc' : 'ref'); });
      s += `<text class="labacc" x="${c.X(.35)}" y="${c.Y(.62)}">NPR 1.5: shock</text>`;
      pl.innerHTML = s + c.close;
    } else if (x.plot === 'inl') {
      const w = cw() - 36, c = chartSVG({ w, h: 230, x: [1.3, 3], y: [.4, 1], xt: [1.5, 2, 2.5, 3], yt: [.5, .7, .9], fx: t => t.toFixed(1), fy: t => t.toFixed(1), xl: 'Flight Mach', yl: 'Recovery' });
      const ms = []; for (let m = 1.3; m <= 3.0001; m += .05) ms.push(m);
      let s = c.open + poly(ms.map(m => [c.X(m), c.Y(Math.max(.4, PH.NS(m).pt21))]), 'ref') + poly(ms.map(m => [c.X(m), c.Y(PH.milSpec(m))]), 'refd') + poly(ms.map(m => [c.X(m), c.Y(Math.max(.4, PH.rampInlet(m, [10, 10]).rec))]), 'acc');
      s += `<text x="${c.X(2.95)}" y="${c.Y(PH.NS(2.95).pt21) - 6}" text-anchor="end">pitot</text><text class="labacc" x="${c.X(1.75)}" y="${c.Y(.99)}">two 10° ramps</text>`;
      pl.innerHTML = s + c.close;
    } else if (x.plot === 'spec') {
      const r = PH.analyse(PH.demoSignal(44100, 4, 'fan'), 44100, { win: 1 }); const w = cw() - 36, c = chartSVG({ w, h: 210, x: [50, 10000, 1], y: [-80, 5], xt: [100, 1000, 5000], fx: t => t >= 1000 ? t / 1000 + 'k' : t, yt: [-60, -30, 0], xl: 'Frequency, Hz', yl: 'dB' });
      const pts = []; let lx = -1; for (let k = 2; k < r.dB.length; k++) { const f = k * r.df; if (f < 50 || f > 10000) continue; const xx = c.X(f); if (xx - lx < .8) continue; lx = xx; pts.push([xx, c.Y(clamp(r.dB[k], -80, 5))]); }
      pl.innerHTML = c.open + poly(pts, 'acc') + `<text class="mono" x="${c.X(r.f0)}" y="16" text-anchor="middle" style="fill:var(--sound-s)">${fmt(r.f0)} Hz</text>` + c.close;
    }
  });
};
