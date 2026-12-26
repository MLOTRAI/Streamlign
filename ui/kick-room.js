// Watching with friends: everyone in a room follows one clock. The room is a code; from it come the name of a topic on the
// free service ntfy.sh and the key with which every note is encrypted. A note says only: these recordings, this moment, playing or not.
import { T } from './strings.js';

const SIGNS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', HOST = 'https://ntfy.sh/', HOURS = 3600000;
export const readCode = (text) => { const s = String(text || '').toUpperCase().replace(/[\s-]/g, ''); return s.length === 10 && [...s].every((c) => SIGNS.includes(c)) ? s : null; };
export const showCode = (c) => `${c.slice(0, 5)}-${c.slice(5)}`;
const newCode = () => [...crypto.getRandomValues(new Uint8Array(10))].map((n) => SIGNS[n % 32]).join('');

async function keysOf(code) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveBits']);
  const b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode('streamlign-room-1'), iterations: 250000 }, base, 416));
  return { topic: `streamlign-${[...b.slice(0, 20)].map((x) => x.toString(16).padStart(2, '0')).join('')}`, key: await crypto.subtle.importKey('raw', b.slice(20), 'AES-GCM', false, ['encrypt', 'decrypt']) };
}
async function close(key, what) {
  const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(what))));
  return btoa(String.fromCharCode(...iv, ...c));
}
async function open(key, text) {
  const b = Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, key, b.slice(12))));
}

// what a friend sent, or null when it is not what this program writes
function check(m) {
  const ok = m && Array.isArray(m.s) && m.s.length > 0 && m.s.length <= 6 && m.s.every((x) => /^[\w-]{2,40}$/.test(x?.[0]) && Array.isArray(x[1]) && x[1].length > 0 && x[1].length <= 12 && x[1].every((id) => /^[0-9a-f-]{36}$/.test(id)))
    && [m.T, m.at].every((n) => Number.isFinite(n) && n > 1e12 && n < 1e13) && m.r >= 0.5 && m.r <= 2 && (m.a == null || (Array.isArray(m.a) && m.a.length === m.s.length && m.a.every((n) => Number.isFinite(n) && Math.abs(n) < 1e8)));
  return ok ? m : null;
}

export class Room {
  // tell(text): a short notice; changed(): the room began, ended or lost its connection
  constructor({ invoke, tell, changed }) {
    Object.assign(this, { invoke, tell, changed, me: Math.random().toString(36).slice(2, 10), last: null, off: 0, guess: 0, away: false });
  }

  async begin(player) { this.code = newCode(); await this.connect(); this.follow(player); try { await this.announce(); } catch (e) { this.leave(); throw e; } }

  // gives what to open: { streams, at }
  async join(code) {
    this.code = code;
    await this.connect();
    for (let i = 0; i < 80 && !this.last; i++) await new Promise((r) => setTimeout(r, 100));
    if (!this.last) { this.leave(); throw new Error(T('No room with this code. Ask your friend to start it again.')); }
    await this.compare();
    const { s, a } = this.last, T0 = this.wanted();
    return { streams: s.map(([login, videos]) => ({ login, videos })), at: { T: T0, adjust: a && Object.fromEntries(s.map(([login], i) => [login, a[i]])) } };
  }

  // Clocks of devices differ by seconds, so the room has one: that of whoever began it. A question and its answer tell the difference;
  // without an answer the whole seconds of the service have to do.
  async compare() {
    let best = null;
    for (let n = 0; n < 2; n++) {
      const sent = Date.now(), said = new Promise((ok) => { this.said = ok; });
      await this.send({ j: n + 1, t: sent }, true).catch(() => {});
      const m = await Promise.race([said, new Promise((r) => setTimeout(r, 4000))]);
      if (!m) break;
      if (!best || m.took < best.took) best = m;
    }
    this.said = null;
    this.off = best ? best.off : this.guess;
  }

  now() { return Date.now() + this.off; }
  wanted(m = this.last) { return m.on ? m.T + (this.now() - m.at) * m.r : m.T; }

  async connect() {
    Object.assign(this, await keysOf(this.code));
    await new Promise((ok, no) => {
      const e = (this.ear = new EventSource(`${HOST}${this.topic}/sse?since=latest`)), late = setTimeout(() => no(new Error(T('The room could not be reached. Check the connection.'))), 12000);
      e.addEventListener('open', (m) => { try { this.service = JSON.parse(m.data).time * 1000 + 500 - Date.now(); } catch (_) {} clearTimeout(late); ok(); });
      e.onmessage = (m) => this.hear(m.data).catch(() => {});
      e.onerror = () => { if (e.readyState === 2 && !this.gone) { clearTimeout(this.again); this.again = setTimeout(() => !this.gone && this.connect().catch(() => {}), 15000); } };
    }).catch((e) => { this.ear.close(); throw e; });
    this.changed?.();
  }

  async hear(data) {
    const got = Date.now(), note = JSON.parse(data), m = await open(this.key, note.message);
    if (m.i === this.me || this.gone) return;
    if (m.k) { if (m.k === this.me && Number.isFinite(m.t) && Number.isFinite(m.now)) this.said?.({ took: got - m.t, off: m.now - (m.t + got) / 2 }); return; }
    if (m.j) {
      if (this.last?.i === this.me && Number.isFinite(m.t)) this.send({ k: m.i, t: m.t, now: got + this.off }, true).catch(() => {});
      if (m.j > 1) return;
      this.tell(T('A friend joined'));
      if (this.last?.i === this.me && this.now() - this.last.at > 10 * HOURS) this.announce().catch(() => {});       // the service forgets after 12 hours
      return;
    }
    if (check(m) && m.at > (this.last?.at || 0)) { this.last = m; this.guess = (this.service || 0) - (note.time * 1000 + 500 - m.at); this.waiting = false; clearTimeout(this.soon); this.apply?.(); }
  }

  async send(what, brief) { await this.invoke('room_send', { topic: this.topic, text: await close(this.key, { ...what, i: this.me }), brief: Boolean(brief) }); }

  async announce() {
    this.waiting = false;
    const p = this.player, m = { s: p.streams.map((s) => [s.login, [...new Set(s.videos)]]), a: p.aligned ? p.decks.map((d) => Math.round(d.adjust)) : null, T: Math.round(p.T), on: p.playing, r: p.rate, at: Math.round(this.now()) };
    this.last = { ...m, i: this.me };
    await this.send(m);
  }

  mine() {                 // something was changed here; several quick steps make one note
    if (this.away || this.busy || this.gone) return;
    this.waiting = true;
    clearTimeout(this.soon);
    this.soon = setTimeout(() => this.announce().catch((e) => this.tell(String(e?.message || e).replace(/^Error invoking remote method '[^']+': (Error: )?/, ''))), 700);
  }

  // From now on the player and the room keep to the same moment.
  follow(player) {
    this.player = player;
    player.room = this;
    const own = { seek: player.seek.bind(player), play: player.play.bind(player) };
    const quietly = (f) => { this.busy = true; try { f(); } finally { this.busy = false; } };
    player.seek = (x) => { own.seek(x); this.mine(); };
    player.play = (on) => { const was = player.playing; own.play(on); if (on !== was && player.T < player.end - 1500) this.mine(); };
    const pull = (k) => { if (player.pull !== k) { player.sync(); player.pull = k; } };
    this.apply = () => {
      const m = this.last;
      quietly(() => {
        if (m.a && m.a.some((x, i) => Math.abs(x - player.decks[i].adjust) > 30)) { player.decks.forEach((d, i) => { d.adjust = m.a[i]; }); player.aligned = true; own.seek(player.T); }
        if (m.r !== player.rate) player.setRate(m.r);
        if (m.on !== player.playing) own.play(m.on);
      });
      this.jumped = 0;
      this.tick();
    };
    this.tick = () => {
      if (player.closed) { this.leave(); return; }
      if (!this.last || this.waiting || this.away) return;
      if (player.rate !== this.last.r) { this.mine(); return; }
      if (player.aligned && this.last.i === this.me && !(this.last.a && this.last.a.every((x, i) => Math.abs(x - player.decks[i].adjust) < 30))) { this.mine(); return; }
      const want = this.wanted();
      if (want >= player.end - 1500) { pull(1); return; }
      if (this.last.on !== player.playing) { quietly(() => own.play(this.last.on)); return; }
      const gap = want - player.T, far = Math.abs(gap);
      if (this.jumped && !player.held && player.playing && !this.took) { this.took = performance.now() - this.jumped; this.load = Math.min(5000, ((this.load ?? this.took) + this.took) / 2); }
      if (far > (this.last.on ? 4000 : 300)) {
        if (performance.now() - (this.jumped || -1e9) < 7000) return;
        this.jumped = performance.now();
        this.took = 0;
        pull(1);
        quietly(() => own.seek(want + (this.last.on ? (this.load ?? 1500) * this.last.r : 0)));       // loading takes a moment
      } else if (player.held || !player.playing) return;
      else if (far < 60) pull(1);
      else if (far > 150 || (player.pull || 1) !== 1) pull(1 + Math.sign(gap) * Math.min(0.22, Math.max(0.04, Math.round(far / 100) / 40)));
    };
    this.timer = setInterval(this.tick, 400);
    this.changed?.();
  }

  leave() {
    if (this.gone) return;
    this.gone = true;
    clearInterval(this.timer);
    clearTimeout(this.soon);
    clearTimeout(this.again);
    this.ear?.close();
    if (this.player && !this.player.closed) { delete this.player.seek; delete this.player.play; this.player.sync(); this.player.pull = 1; this.player.room = null; }
    this.changed?.();
  }
}
