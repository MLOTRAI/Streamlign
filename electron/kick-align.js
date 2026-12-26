'use strict';
// How late each recording is against the first one. Input: 8 kHz mono sound of the same stretch of true time.
const { workerData, parentPort } = require('worker_threads');

const HOP = 80, SIZE = 256, BANDS = 16, REACH = 400;      // 100 steps a second, looking up to 4 s either way

function onsets(bytes) {
  const pcm = new Int16Array(bytes.buffer, bytes.byteOffset, bytes.byteLength >> 1);
  const n = Math.max(0, Math.floor((pcm.length - SIZE) / HOP));
  const win = Float32Array.from({ length: SIZE }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / SIZE));
  const cos = Float32Array.from({ length: SIZE / 2 }, (_, i) => Math.cos((2 * Math.PI * i) / SIZE));
  const sin = Float32Array.from({ length: SIZE / 2 }, (_, i) => -Math.sin((2 * Math.PI * i) / SIZE));
  const rev = Uint16Array.from({ length: SIZE }, (_, i) => { let r = 0; for (let b = 0; b < 8; b++) if (i & (1 << b)) r |= 128 >> b; return r; });
  const edge = Array.from({ length: BANDS + 1 }, (_, i) => Math.round(3 * (120 / 3) ** (i / BANDS)));
  for (let i = 1; i <= BANDS; i++) edge[i] = Math.max(edge[i], edge[i - 1] + 1);
  const re = new Float32Array(SIZE), im = new Float32Array(SIZE);
  const out = Array.from({ length: BANDS }, () => new Float32Array(n));
  const prev = new Float32Array(BANDS);
  for (let t = 0; t < n; t++) {
    for (let i = 0; i < SIZE; i++) { re[rev[i]] = pcm[t * HOP + i] * win[i]; }
    im.fill(0);
    for (let half = 1; half < SIZE; half *= 2) {
      const step = SIZE / 2 / half;
      for (let i = 0; i < SIZE; i += 2 * half) {
        for (let k = 0; k < half; k++) {
          const c = cos[k * step], s = sin[k * step], a = i + k, b = a + half;
          const x = re[b] * c - im[b] * s, y = re[b] * s + im[b] * c;
          re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y;
        }
      }
    }
    for (let b = 0; b < BANDS; b++) {
      let e = 0;
      for (let k = edge[b]; k < edge[b + 1]; k++) e += re[k] * re[k] + im[k] * im[k];
      const l = Math.log(e + 2e5);
      out[b][t] = t ? Math.max(0, l - prev[b]) : 0;
      prev[b] = l;
    }
  }
  for (const x of out) {
    let m = 0, v = 0;
    for (const q of x) m += q;
    m /= n || 1;
    for (const q of x) v += (q - m) ** 2;
    const s = Math.sqrt(v / (n || 1)) || 1;
    for (let i = 0; i < n; i++) x[i] = Math.min(6, (x[i] - m) / s);
  }
  return out;
}

const median = (a) => { const s = Float64Array.from(a).sort(); return s[s.length >> 1]; };

function lag(a, b) {             // b is late by this many seconds (positive: b shows a moment later than a)
  const n = Math.min(a[0].length, b[0].length);
  const r = new Float64Array(2 * REACH + 1);
  for (let d = -REACH; d <= REACH; d++) {
    let s = 0;
    const from = Math.max(0, -d), to = Math.min(n, n - d);
    for (let k = 0; k < BANDS; k++) { const x = a[k], y = b[k]; let q = 0; for (let i = from; i < to; i++) q += x[i] * y[i + d]; s += q; }
    r[d + REACH] = s / (to - from);
  }
  const mid = median(r), dev = 1.4826 * median(r.map((x) => Math.abs(x - mid))) || 1;
  const z = r.map((x) => (x - mid) / dev);
  const top = Math.max(...z), left = z.slice(), ps = [];
  for (let c = 0; c < 5; c++) {
    const i = left.indexOf(Math.max(...left));
    if (left[i] < Math.max(6, 0.18 * top)) break;
    let w = 0, m = 0;
    for (let k = Math.max(0, i - 2); k <= Math.min(z.length - 1, i + 2); k++) { const q = Math.max(0, z[k]); w += q; m += q * k; }
    ps.push([(m / w - REACH) / 100, z[i]]);
    left.fill(-9e9, Math.max(0, i - 6), i + 7);
  }
  if (!ps.length || top < 9) return null;
  const main = ps[0][0];
  const near = ps.filter((p) => Math.abs(p[0] - main) < 1.4).sort((p, q) => p[0] - q[0]);
  // Each voice reaches the friend's recording late, so there can be three peaks; the shared sound is the middle one.
  let best = null;
  for (let i = 0; i < near.length; i++) for (let j = i + 1; j < near.length; j++) for (let k = j + 1; k < near.length; k++) {
    const [l, c, q] = [near[i], near[j], near[k]];
    const p = c[0] - l[0], o = q[0] - c[0];
    if (p > 0.1 && p < 1 && o > 0.1 && o < 1 && Math.abs(p - o) < 0.12 && c[1] >= 0.35 * Math.max(l[1], q[1]) && (!best || l[1] + c[1] + q[1] > best[0])) best = [l[1] + c[1] + q[1], c[0]];
  }
  if (best) return { lag: best[1], sure: top, peaks: near };
  const two = near.slice().sort((p, q) => q[1] - p[1]).slice(0, 2).sort((p, q) => p[0] - q[0]);
  if (two.length === 2 && two[1][0] - two[0][0] > 0.42 && two[1][0] - two[0][0] < 1.3 && Math.min(two[0][1], two[1][1]) > 0.4 * Math.max(two[0][1], two[1][1])) return { lag: (two[0][0] + two[1][0]) / 2, sure: top, peaks: near };
  return { lag: main, sure: top, peaks: near };
}

const F = workerData.map(onsets);
const out = F.map(() => null);
out[0] = { lag: 0, sure: 99, peaks: [] };
for (let turn = 0; turn < F.length; turn++) {        // reach the rest through whichever stream they share sound with
  let best = null;
  for (let i = 0; i < F.length; i++) for (let j = 0; j < F.length; j++) {
    if (!out[i] || out[j]) continue;
    const l = lag(F[i], F[j]);
    if (l && (!best || l.sure > best[1].sure)) best = [j, { ...l, lag: out[i].lag + l.lag }];
  }
  if (!best) break;
  out[best[0]] = best[1];
}
parentPort.postMessage(out);
