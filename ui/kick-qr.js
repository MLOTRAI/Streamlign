// A small QR code for short addresses (up to 106 letters of plain text), so that a phone finds the page of the TV by its camera.
const SIZES = [null, [19, 7], [34, 10], [55, 15], [80, 20], [108, 26]];      // version: bytes for data, bytes for correction (level L)
const EXP = [], LOG = [];
for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; }
const times = (a, b) => (a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0);

function correction(data, n) {
  let g = [1];
  for (let i = 0; i < n; i++) { const next = [...g, 0]; for (let k = 0; k < g.length; k++) next[k + 1] ^= times(g[k], EXP[i]); g = next; }
  const rest = [...data, ...Array(n).fill(0)];
  for (let i = 0; i < data.length; i++) { const f = rest[i]; if (f) for (let k = 0; k < g.length; k++) rest[i + k] ^= times(g[k], f); }
  return rest.slice(data.length);
}

// rows of true (dark) and false
export function qr(text) {
  const bytes = [...new TextEncoder().encode(text)], v = SIZES.findIndex((s) => s && s[0] >= bytes.length + 2);
  if (v < 0) return null;
  const [room, extra] = SIZES[v], bits = [];
  const put = (n, len) => { for (let i = len - 1; i >= 0; i--) bits.push((n >> i) & 1); };
  put(4, 4); put(bytes.length, 8); bytes.forEach((b) => put(b, 8)); put(0, Math.min(4, room * 8 - bits.length));
  while (bits.length % 8) bits.push(0);
  const data = [];
  for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  for (let i = 0; data.length < room; i++) data.push(i % 2 ? 0x11 : 0xec);
  const all = [...data, ...correction(data, extra)], n = 17 + 4 * v, m = Array.from({ length: n }, () => Array(n).fill(null));
  const set = (x, y, on) => { if (x >= 0 && y >= 0 && x < n && y < n) m[y][x] = Boolean(on); };
  for (const [cx, cy] of [[3, 3], [n - 4, 3], [3, n - 4]]) for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const d = Math.max(Math.abs(x), Math.abs(y)); set(cx + x, cy + y, d !== 2 && d !== 4); }
  if (v > 1) for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) set(n - 7 + x, n - 7 + y, Math.max(Math.abs(x), Math.abs(y)) !== 1);
  for (let i = 8; i < n - 8; i++) { set(i, 6, i % 2 === 0); set(6, i, i % 2 === 0); }
  set(8, n - 8, true);
  const form = 0b111011111000100;           // level L, pattern 0
  for (let i = 0; i < 15; i++) {
    const on = (form >> i) & 1;
    if (i < 6) set(8, i, on); else if (i < 8) set(8, i + 1, on); else if (i === 8) set(7, 8, on); else set(14 - i, 8, on);
    if (i < 8) set(n - 1 - i, 8, on); else set(8, n - 15 + i, on);
  }
  let k = 0;
  for (let right = n - 1, up = true; right > 0; right -= 2, up = !up) {
    if (right === 6) right--;
    for (let i = 0; i < n; i++) {
      const y = up ? n - 1 - i : i;
      for (const x of [right, right - 1]) if (m[y][x] == null) { const bit = k < all.length * 8 ? (all[k >> 3] >> (7 - (k & 7))) & 1 : 0; k++; m[y][x] = Boolean(bit ^ ((x + y) % 2 === 0)); }
    }
  }
  return m;
}

export function qrPicture(text) {
  const m = qr(text);
  if (!m) return '';
  const n = m.length + 8;
  return `<svg class="qr" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="QR"><rect width="${n}" height="${n}" fill="#fff"/><path fill="#000" d="${m.flatMap((r, y) => r.map((on, x) => (on ? `M${x + 4} ${y + 4}h1v1h-1z` : ''))).join('')}"/></svg>`;
}
