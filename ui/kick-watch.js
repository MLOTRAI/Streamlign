// Used by every player, on the desktop and on the TV: length of a skip, enlarging a part of the picture,
// what happens after a live stream stuttered, repeating a part, and the videos kept for later.
import { T } from './strings.js';
import { el, esc } from './kick-allchat.js';

// ---- length of a skip

export const STEPS = [5, 10, 15, 30];
export const step = (or = 10) => { const n = Number(localStorage.getItem('rafiq_step')); return STEPS.includes(n) ? n : or; };
export const setStep = (n) => localStorage.setItem('rafiq_step', String(n));
export const after = (list, now) => list[(list.indexOf(now) + 1) % list.length];

// ---- a part of the picture, larger

export const ZOOMS = [1, 1.5, 2, 3, 4];

export class Zoom {
  // host: the box around the video. It cuts off what lies outside.
  // when(): false while the box shows something else.
  constructor(host, video, when = () => true) {
    Object.assign(this, { host, video, k: 1, x: 0.5, y: 0.5 });
    this.off = new AbortController();
    const on = (name, f, more = {}) => host.addEventListener(name, f, { capture: true, signal: this.off.signal, ...more });
    const mine = (e) => e.target === video || e.target === host;
    on('wheel', (e) => {
      if (!e.ctrlKey || !when()) return;
      e.preventDefault();
      e.stopPropagation();
      const r = host.getBoundingClientRect();
      this.to(this.k * (e.deltaY < 0 ? 1.18 : 1 / 1.18), (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
    }, { passive: false });
    let from = null, moved = false;
    on('pointerdown', (e) => { moved = false; if (this.k > 1 && e.button === 0 && mine(e)) from = { x: e.clientX, y: e.clientY, cx: this.x, cy: this.y }; });
    on('pointermove', (e) => {
      if (!from) return;
      if (!(e.buttons & 1)) { from = null; return; }
      const dx = e.clientX - from.x, dy = e.clientY - from.y;
      if (!moved && Math.hypot(dx, dy) < 5) return;
      moved = true;
      e.stopPropagation();
      this.set(this.k, from.cx - dx / host.clientWidth / this.k, from.cy - dy / host.clientHeight / this.k);
    });
    on('pointerup', () => { from = null; });
    on('click', (e) => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } });      // the end of a drag is not a press
  }

  // px, py: the point of the box (0 to 1) that stays where it is
  to(k, px = 0.5, py = 0.5) {
    k = Math.max(1, Math.min(6, k));
    const at = (c, p) => c + (p - 0.5) / this.k - (p - 0.5) / k;
    this.set(k, at(this.x, px), at(this.y, py));
  }

  set(k, x, y) {
    const edge = 0.5 / k, keep = (v) => Math.max(edge, Math.min(1 - edge, v));
    this.k = k < 1.03 ? 1 : k;
    this.x = this.k === 1 ? 0.5 : keep(x);
    this.y = this.k === 1 ? 0.5 : keep(y);
    const s = { transformOrigin: '0 0', transform: this.k === 1 ? '' : `translate(${(0.5 - this.x * this.k) * 100}%, ${(0.5 - this.y * this.k) * 100}%) scale(${this.k})` };
    Object.assign(this.video.style, s);
    const c = this.video.nextElementSibling;
    if (c?.matches('.up-canvas')) Object.assign(c.style, s);
    this.chip();
  }

  next() { this.to(ZOOMS.find((z) => z > this.k + 0.05) || 1); }
  move(dx, dy) { this.set(this.k, this.x + dx / this.k, this.y + dy / this.k); }

  chip() {
    if (this.k === 1) { this.sign?.remove(); this.sign = null; return; }
    if (!this.sign) {
      this.sign = el('<button type="button" class="zm-chip" tabindex="-1"></button>');
      this.sign.onclick = (e) => { e.stopPropagation(); this.set(1); };
      this.host.append(this.sign);
    }
    this.sign.title = T('Back to the whole picture');
    this.sign.textContent = `${this.k.toFixed(1)}× ✕`;
  }

  close() { this.off.abort(); this.set(1); }
}

// ---- a live stream after it stuttered

// 'stay': plays what was missed and then goes on; 'ask': offers it; 'live': goes to the newest moment
export const STUTTER = [['ask', 'Offer what I missed'], ['stay', 'Continue from the same moment'], ['live', 'Go to the newest moment']];
export const stutter = () => { const v = localStorage.getItem('rafiq_stutter'); return STUTTER.some(([k]) => k === v) ? v : 'ask'; };
export const setStutter = (v) => localStorage.setItem('rafiq_stutter', v);
export const catching = () => localStorage.getItem('rafiq_catch') !== '0';
export const setCatching = (on) => localStorage.setItem('rafiq_catch', on ? '1' : '0');

export const ahead = (v) => { const b = v.buffered, at = v.currentTime; for (let i = 0; i < b.length; i++) if (b.start(i) <= at + 0.3 && b.end(i) > at) return b.end(i) - at; return 0; };

// How fast to play so that a stream which fell behind comes back to the present unnoticed.
// Never with little in hand: that would bring the next stutter.
export function catchRate(memo, hls, video) {
  const behind = (hls?.latency || 0) - (hls?.targetLatency || 0), full = ahead(video);
  if (!catching() || !hls?.latency || full < 3) memo.on = false;
  else if (behind > 5 && full > 5) memo.on = true;
  else if (behind < 1.5) memo.on = false;
  return memo.on ? (behind > 20 ? 1.15 : 1.08) : 1;
}

// Notices when a stream jumped over something after a stutter. missed(seconds) is told how much.
export class Watcher {
  constructor(video, missed) {
    Object.assign(this, { video, missed, waited: 0, last: null });
    this.wait = () => { this.waited = performance.now(); };
    video.addEventListener('waiting', this.wait);
  }

  moved() { this.last = null; this.waited = 0; }          // the viewer chose another moment

  tick(hls) {
    const v = this.video, now = performance.now(), date = hls?.playingDate?.getTime?.();
    if (v.paused || !date) { this.last = null; return; }
    if (v.seeking || v.readyState < 3) return;            // the clock of the last good moment stays
    const was = this.last;
    this.last = { date, now };
    if (!was) return;
    const passed = (now - was.now) * v.playbackRate, over = (date - was.date - Math.min(passed, 1500)) / 1000;
    if (over < 4 || over > 600 || now - this.waited > 120000 || !this.waited) return;
    this.waited = 0;
    this.missed(Math.round(over));
  }

  close() { this.video.removeEventListener('waiting', this.wait); }
}

// ---- a part again and again. host: { now(), seek(s), clock(s), get loop, set loop }

export function loopPanel(host, row = 'kx-row') {
  const box = el('<div class="lp-box"></div>');
  const draw = () => {
    const l = host.loop || {}, had = [...box.children].indexOf(box.ownerDocument.activeElement);
    box.innerHTML = '';
    const add = (name, small, run) => { const b = el(`<button type="button" class="${row}"><span>${esc(name)}</span><small dir="ltr">${esc(small)}</small></button>`); b.onclick = (e) => { e.stopPropagation(); run(); draw(); }; box.append(b); };
    add(T('Starts here'), l.a == null ? '' : host.clock(l.a), () => { const a = host.now(); host.loop = { a, b: l.b > a + 1 ? l.b : null }; });
    if (l.a != null) add(T('Ends here'), l.b == null ? '' : host.clock(l.b), () => { const b = host.now(); if (b > l.a + 1) { host.loop = { a: l.a, b }; host.seek(l.a); } });
    if (l.a != null) add(T('Stop repeating'), '', () => { host.loop = null; });
    if (had >= 0) box.children[l.a != null && l.b == null ? 1 : Math.min(had, box.children.length - 1)].focus({ preventScroll: true });
  };
  draw();
  return box;
}

// ---- kept for later, and seen

export const marks = { later: new Set(), seen: new Set() };
export async function loadMarks(invoke) {
  const m = await invoke('video_marks').catch(() => null);
  if (m) { marks.later = new Set(m.later); marks.seen = new Set(m.seen); }
  return marks;
}
export async function setLater(invoke, id, on) { if (await invoke('later_set', { id, on }).catch(() => false)) marks.later[on ? 'add' : 'delete'](id); }
export async function setSeen(invoke, id, on) { if (await invoke('seen_set', { id, on }).catch(() => false)) marks.seen[on ? 'add' : 'delete'](id); }
