// The sound of recordings, read and decoded by the page itself: nothing else has to be installed, so it also works on the TV.
// Kick's pieces are MPEG-TS with AAC inside. The sound is taken out of them, decoded to 8 kHz mono and compared in a worker.

const RATE = 8000;

// The AAC frames of one piece, and how long after its first picture the sound begins (seconds).
export function takeSound(bytes) {
  let pmt = -1, audio = -1, video = -1, firstSound = null, firstPicture = null;
  const out = [];
  let size = 0;
  let i = 0;
  while (i < 188 && !(bytes[i] === 0x47 && bytes[i + 188] === 0x47)) i++;
  for (; i + 188 <= bytes.length; i += 188) {
    if (bytes[i] !== 0x47) continue;
    const starts = bytes[i + 1] & 0x40, pid = ((bytes[i + 1] & 0x1f) << 8) | bytes[i + 2], has = (bytes[i + 3] >> 4) & 3;
    if (!(has & 1)) continue;
    let p = i + 4 + (has & 2 ? 1 + bytes[i + 4] : 0);
    const end = i + 188;
    if (p >= end) continue;
    if (pid === 0 && starts) { p += 1 + bytes[p]; pmt = ((bytes[p + 10] & 0x1f) << 8) | bytes[p + 11]; continue; }
    if (pid === pmt && starts) {
      p += 1 + bytes[p];
      const stop = Math.min(end, p + 3 + (((bytes[p + 1] & 0x0f) << 8) | bytes[p + 2]) - 4);
      for (let q = p + 12 + (((bytes[p + 10] & 0x0f) << 8) | bytes[p + 11]); q + 5 <= stop; q += 5 + (((bytes[q + 3] & 0x0f) << 8) | bytes[q + 4])) {
        const kind = bytes[q], id = ((bytes[q + 1] & 0x1f) << 8) | bytes[q + 2];
        if (kind === 0x0f && audio < 0) audio = id;
        if ((kind === 0x1b || kind === 0x24) && video < 0) video = id;
      }
      continue;
    }
    if (pid !== audio && pid !== video) continue;
    if (starts) {
      if (bytes[p] || bytes[p + 1] || bytes[p + 2] !== 1) continue;
      if (bytes[p + 7] & 0x80) {
        const t = ((bytes[p + 9] & 0x0e) * 536870912 + bytes[p + 10] * 4194304 + (bytes[p + 11] & 0xfe) * 16384 + bytes[p + 12] * 128 + (bytes[p + 13] >> 1)) / 90000;
        if (pid === audio) firstSound ??= t; else firstPicture ??= t;
      }
      p += 9 + bytes[p + 8];
    }
    if (pid === audio && firstSound != null && p < end) { const part = bytes.subarray(p, end); out.push(part); size += part.length; }
  }
  const sound = new Uint8Array(size);
  let at = 0;
  for (const x of out) { sound.set(x, at); at += x.length; }
  return { sound, late: firstPicture == null || firstSound == null ? 0 : firstSound - firstPicture };
}

// pieces: [{ url, at }], `at` being the second at which a piece begins, counted from the wanted moment
async function hear(pieces, seconds, lines = 3) {
  const out = new Int16Array(Math.ceil(seconds * RATE)), GROUP = 6;
  let next = 0, bad = 0;
  await Promise.all(Array.from({ length: lines }, async () => {
    while (next < pieces.length) {
      const group = pieces.slice(next, (next += GROUP));
      const got = await Promise.all(group.map(async (p) => {
        for (let tries = 0; ; tries++) {
          try { const r = await fetch(p.url, { signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error(String(r.status)); return { at: p.at, ...takeSound(new Uint8Array(await r.arrayBuffer())) }; } catch (_) { if (tries) return null; }
        }
      }));
      if (got.some((g) => !g?.sound.length)) { bad++; continue; }       // a hole is silence; the rest is enough
      const all = new Uint8Array(got.reduce((n, g) => n + g.sound.length, 0));
      let at = 0;
      for (const g of got) { all.set(g.sound, at); at += g.sound.length; }
      const heard = await new OfflineAudioContext(1, 1, RATE).decodeAudioData(all.buffer).catch(() => null);
      if (!heard) { bad++; continue; }
      const from = Math.round((got[0].at + got[0].late) * RATE), sides = Array.from({ length: heard.numberOfChannels }, (_, c) => heard.getChannelData(c));
      for (let i = Math.max(0, -from); i < heard.length && from + i < out.length; i++) { let v = 0; for (const s of sides) v += s[i]; out[from + i] = Math.max(-32768, Math.min(32767, (v / sides.length) * 32767)); }
    }
  }));
  if (bad * GROUP > pieces.length / 2) throw new Error('sound');
  return out;
}

// How late each stream is at true time `wall`: [{ lag, sure } | null], in seconds. `most`: seconds of sound to compare.
export async function matchSound(invoke, { streams, wall, most = 420 }) {
  const { seconds, on, pieces } = await invoke('sync_sound', { streams, wall, most });
  // a television takes one stream after the other: together they need too much memory at once
  const pcm = [];
  if (window.__most) for (const p of pieces) pcm.push(await hear(p, seconds, 1)); else pcm.push(...(await Promise.all(pieces.map((p) => hear(p, seconds)))));
  const lags = await new Promise((ok, no) => {
    const w = new Worker(new URL('./kick-align.js', import.meta.url));
    w.onmessage = (e) => { w.terminate(); ok(e.data); };
    w.onerror = (e) => { w.terminate(); no(new Error(e.message)); };
    w.postMessage(pcm, pcm.map((x) => x.buffer));
  });
  const out = streams.map(() => null);
  on.forEach((i, k) => { out[i] = lags[k]; });
  return out;
}
