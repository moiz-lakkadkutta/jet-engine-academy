/* ================================================================
   1 UTIL: maths, tweens, storage, formatting, rng, fft, matrices
   ================================================================ */
const W_ = typeof window !== 'undefined' ? window : globalThis, D_ = typeof document !== 'undefined' ? document : null;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);
const easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOut = t => 1 - Math.pow(1 - t, 3);
const now = () => (W_.performance && performance.now) ? performance.now() : Date.now();
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (s, r) => (r || D_).querySelector(s);
const $$ = (s, r) => Array.from((r || D_).querySelectorAll(s));
const DEGR = Math.PI / 180;
const rampCSS = (t, a) => { const c = rampRGB(t).map(Math.round); return a == null ? `rgb(${c})` : `rgba(${c},${a})`; };
const errlog = [];
const safe = (name, f) => { try { return f(); } catch (e) { errlog.push(name + ': ' + (e && e.message)); try { console.warn('[k10] ' + name, e); } catch (_) {} } };

/* piecewise-linear interpolation over sorted xs */
function interp(x, xs, ys) {
  if (x <= xs[0]) return ys[0];
  const n = xs.length; if (x >= xs[n - 1]) return ys[n - 1];
  let i = 1; while (x > xs[i]) i++;
  return ys[i - 1] + (ys[i] - ys[i - 1]) * (x - xs[i - 1]) / (xs[i] - xs[i - 1]);
}
/* number formatting: thousands separators, fixed decimals, real minus sign */
function fmt(v, d) {
  if (v == null || !isFinite(v)) return '---';
  d = d == null ? 0 : d;
  const s = Math.abs(v).toFixed(d).split('.');
  s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const out = s.join('.');
  return (v < 0 && +out.replace(/,/g, '') !== 0 ? '−' : '') + out;
}
const fmtS = (v, d) => (v > 0 ? '+' : '') + fmt(v, d);

/* seeded rng (mulberry32) and gaussian */
function rng(seed) {
  let a = (seed >>> 0) || 1;
  const r = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  r.gauss = () => { let u = 0, v = 0; while (u === 0) u = r(); while (v === 0) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  r.poisson = lam => { const L = Math.exp(-lam); let k = 0, p = 1; do { k++; p *= r(); } while (p > L); return k - 1; };
  return r;
}

/* in-place radix-2 FFT on re[], im[] (length power of 2) */
function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit;
    if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let j = 0; j < len / 2; j++) {
        const ar = re[i + j], ai = im[i + j], br = re[i + j + len / 2] * cr - im[i + j + len / 2] * ci, bi = re[i + j + len / 2] * ci + im[i + j + len / 2] * cr;
        re[i + j] = ar + br; im[i + j] = ai + bi; re[i + j + len / 2] = ar - br; im[i + j + len / 2] = ai - bi;
        const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr;
      }
    }
  }
}

/* small dense matrices as arrays of rows */
const mat = {
  mul(A, B) { const n = A.length, m = B[0].length, k = B.length, C = []; for (let i = 0; i < n; i++) { C.push(new Array(m).fill(0)); for (let j = 0; j < m; j++) { let s = 0; for (let q = 0; q < k; q++) s += A[i][q] * B[q][j]; C[i][j] = s; } } return C; },
  T(A) { return A[0].map((_, j) => A.map(r => r[j])); },
  add(A, B) { return A.map((r, i) => r.map((v, j) => v + B[i][j])); },
  sub(A, B) { return A.map((r, i) => r.map((v, j) => v - B[i][j])); },
  eye(n) { return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? 1 : 0)); },
  inv(A) { /* Gauss-Jordan */
    const n = A.length, M = A.map((r, i) => r.concat(mat.eye(n)[i]));
    for (let c = 0; c < n; c++) {
      let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      [M[c], M[p]] = [M[p], M[c]]; const d = M[c][c] || 1e-12;
      for (let j = 0; j < 2 * n; j++) M[c][j] /= d;
      for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c]; for (let j = 0; j < 2 * n; j++) M[r][j] -= f * M[c][j]; }
    }
    return M.map(r => r.slice(n));
  },
  rank(A, tol) { /* Gaussian elimination with partial pivoting */
    tol = tol || 1e-6; const M = A.map(r => r.slice()); const rows = M.length, cols = M[0].length; let rk = 0;
    const scale = Math.max(1e-12, ...M.flat().map(Math.abs));
    for (let c = 0; c < cols && rk < rows; c++) {
      let p = rk; for (let r = rk + 1; r < rows; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      if (Math.abs(M[p][c]) / scale < tol) continue;
      [M[rk], M[p]] = [M[p], M[rk]];
      for (let r = rk + 1; r < rows; r++) { const f = M[r][c] / M[rk][c]; for (let j = c; j < cols; j++) M[r][j] -= f * M[rk][j]; }
      rk++;
    }
    return rk;
  }
};

/* storage (never throws) */
let storageOK = true;
const store = {
  get(k) { try { return W_.localStorage ? localStorage.getItem(k) : null; } catch (e) { storageOK = false; return null; } },
  set(k, v) { try { if (W_.localStorage) localStorage.setItem(k, v); } catch (e) { storageOK = false; } },
  json(k, d) { try { const v = JSON.parse(store.get(k)); return v == null ? d : v; } catch (e) { return d; } }
};
try { localStorage.setItem('jet-k10-probe', '1'); localStorage.removeItem('jet-k10-probe'); } catch (e) { storageOK = false; }

/* simple tween registry: tween(ms, fn(k), ease) -> promise */
const TW = [];
function tween(ms, fn, ease) {
  return new Promise(res => { TW.push({ t0: now(), ms: Math.max(1, ms), fn, ease: ease || easeOut, res }); });
}
function tickTweens(t) {
  for (let i = TW.length - 1; i >= 0; i--) { const w = TW[i]; const k = clamp((t - w.t0) / w.ms, 0, 1); w.fn(w.ease(k)); if (k >= 1) { TW.splice(i, 1); w.res(); } }
}
