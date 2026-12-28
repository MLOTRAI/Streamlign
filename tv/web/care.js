// Keeps the videos within what a television can bear. A television has little memory and few video decoders, and when they
// run out it is not only this app that stops: the whole television can freeze and start again.
//   - the videos together get a fixed share of memory, however many there are and however good their picture is
//   - several streams at once are smaller, and a device that loses pictures gets smaller ones too
//   - when the device itself says that memory is short, it takes less and less, and in the end keeps only one stream
//   - what was going on is noted, so that after a sudden end the next start is more careful and the note can be read
const PHONE = Device.phone(), Base = window.Hls, all = new Set();
const HEIGHTS = [1080, 720, 480, 360];
export const memory = () => { try { return JSON.parse(Device.memory()); } catch (_) { return { total: 2000, free: 900, floor: 200, low: false }; } };
const { total } = memory();
// megabytes of video held for all streams together
const SMALL = total < 1800 ? 1 : 0;          // such a device begins with 720p
const ROOM = total < 1300 ? 32 : total < 1800 ? 48 : total < 2700 ? 72 : total < 3700 ? 110 : 160;
let short = 0, small = 0, eased = 0, moved = 0;        // steps down for memory, and for lost pictures
let full = () => {};
export const onFull = (f) => { full = f; };

const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (_) { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) { /* no room: only a note */ } };

// ---- after a sudden end

const was = read('care_now');
if (was?.on) write('care_last', was);
localStorage.removeItem('care_now');
let last = read('care_last');
if (!PHONE && last && Date.now() - last.at < 3 * 86400000) { short = 1; small = 1; }

export const report = () => {
  const m = memory(), line = (x) => `${new Date(x.at).toISOString().slice(0, 16)}Z  ${x.v}\n${x.min} min, ${x.kind} ${x.sizes}\nvideo ${x.mb}/${x.room} MB, free ${x.free}/${x.total} MB, steps ${x.short}+${x.small}, lost ${x.lost}%`;
  return [`${Device.model()}\nmemory ${m.free}/${m.total} MB, floor ${m.floor}${m.low ? ', low' : ''}`, last ? line(last) : ''].filter(Boolean);
};

// ---- how large the pictures may be

export const most = () => {
  const n = all.size, first = n > 2 ? 2 : n > 1 ? 1 : SMALL;
  return HEIGHTS[Math.min(HEIGHTS.length - 1, first + small + (short > 1 ? short - 1 : 0))];
};
// a height the viewer chose for the only stream counts, unless memory is short or the last time ended suddenly
window.__most = (chosen) => (chosen && all.size < 2 && !short ? Infinity : most());
// the viewer chooses again after such an end: from now on the choice counts
export const trust = () => { if (last) { last = null; localStorage.removeItem('care_last'); short = small = 0; } };

const Cap = Base.DefaultConfig.capLevelController;
class Smaller extends Cap {
  getMaxLevel(i) {
    const levels = this.hls?.levels || [], top = most();
    let fit = -1;
    levels.forEach((l, k) => { if (l.height <= top && (fit < 0 || l.bitrate > levels[fit].bitrate)) fit = k; });
    return Math.min(super.getMaxLevel(i), fit < 0 ? 0 : fit);
  }
}

window.Hls = class extends Base {
  constructor(c = {}) {
    super({ ...c, capLevelToPlayerSize: true, capLevelController: Smaller, maxBufferLength: Math.min(c.maxBufferLength || 30, 10), maxMaxBufferLength: 20, maxBufferSize: 12e6, backBufferLength: 8 });
    this.wish = c.backBufferLength ?? 30;
    this.born = Date.now();
    all.add(this);
  }
  destroy() { all.delete(this); super.destroy(); if (!all.size) rest(); }
};

const speed = (h) => ((h.levels?.[h.currentLevel >= 0 ? h.currentLevel : h.loadLevel]?.bitrate || 4e6) / 8e6) * 1.1;       // MB for a second
const held = (h) => { const b = h.media?.buffered; let s = 0; for (let i = 0; i < (b?.length || 0); i++) s += b.end(i) - b.start(i); return s; };

function share() {
  const room = ROOM * [1, 0.6, 0.35, 0.25][short];
  for (const h of all) {
    const secs = room / all.size / speed(h), ahead = Math.max(6, Math.min(18, secs * 0.5));
    h.config.maxBufferLength = Math.max(ahead, h.replay ? Math.min(30, h.replay) : 0);
    h.config.maxMaxBufferLength = h.config.maxBufferLength + 6;
    h.config.maxBufferSize = Math.max(4e6, (room / all.size) * 0.6e6);
    h.config.backBufferLength = Math.max(3, Math.min(h.wish, secs - ahead));
  }
}

function fit() {                  // the pictures in the size that is allowed now
  const top = most();
  for (const h of all) {
    if (!h.levels?.length || !h.media) continue;
    if (!h.autoLevelEnabled && (h.levels[h.loadLevel]?.height || 0) > window.__most(true)) h.loadLevel = -1;
    h.capLevelController?.detectPlayerSize?.();
  }
  return top;
}

function down(what) {
  if (what === 'short') short = Math.min(3, short + 1); else small = Math.min(HEIGHTS.length - 1, small + 1);
  moved = Date.now();
  share();
  fit();
  if (short === 3) full();
}

const drops = new WeakMap();
function lost(h, now) {           // share of the pictures that were not shown in the last ten seconds, or null
  const v = h.media, q = v?.getVideoPlaybackQuality?.(), d = drops.get(h);
  if (!q || v.paused || v.seeking || v.readyState < 3 || document.hidden) { drops.delete(h); return null; }
  if (!d || q.totalVideoFrames < d.all) { drops.set(h, { at: now, all: q.totalVideoFrames, gone: q.droppedVideoFrames, bad: 0 }); return null; }
  if (now - d.at < 10000) return null;
  const n = q.totalVideoFrames - d.all, part = n > 60 ? (q.droppedVideoFrames - d.gone) / n : 0;
  drops.set(h, { at: now, all: q.totalVideoFrames, gone: q.droppedVideoFrames, bad: part > 0.3 ? d.bad + 1 : 0 });
  return { part, bad: part > 0.3 ? d.bad + 1 : 0 };
}

let begun = 0, worst = 0, count = -1;
function rest() { small = last && short ? 1 : 0; begun = 0; worst = 0; count = -1; localStorage.removeItem('care_now'); }

function tend() {
  if (!all.size) return;
  const now = Date.now(), m = memory();
  begun ||= now;
  if (count !== all.size) { count = all.size; fit(); }
  share();
  if (m.low || m.free < m.floor * 1.25) { eased = 0; if (now - moved > 12000) down('short'); }
  else if (short && m.free > m.floor * 2.5) { eased ||= now; if (now - eased > 120000 && now - moved > 120000 && short > (small ? 1 : 0)) { short--; moved = now; eased = 0; } } else eased = 0;
  let much = 0;
  for (const h of all) { const l = lost(h, now); if (l) { much = Math.max(much, l.part); if (l.bad >= 2 && now - moved > 15000 && now - h.born > 25000) { drops.delete(h); down('small'); } } }
  worst = much || worst;
  const list = [...all];
  write('care_now', {
    on: list.some((h) => h.media && !h.media.paused), at: now, v: Device.version(), min: Math.round((now - begun) / 60000), kind: window.__rafiqSync?.player ? 'recordings' : 'live',
    sizes: list.map((h) => `${h.levels?.[h.loadLevel]?.height || 0}p`).join('+'), mb: Math.round(list.reduce((s, h) => s + held(h) * speed(h), 0)), room: ROOM, free: m.free, total: m.total, short, small, lost: Math.round(worst * 100),
  });
}
setInterval(tend, 3000);
window.tvMemory = () => { if (all.size && Date.now() - moved > 5000) down('short'); };        // the device asks for memory
export const pause = () => localStorage.removeItem('care_now');       // left on purpose
window.__care = { all, memory, most, report, down, share, get steps() { return [short, small, ROOM]; }, held, speed };
