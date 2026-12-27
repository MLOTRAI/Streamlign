// The "watch together" page: several recordings (or live streams) on one true-time clock.
import { rafiq } from './app.js';
import { SharedPanel, hour, day, long } from './kick-shared.js';
import { menuAt } from './kick-menu.js';
import { COLORS, esc, el, chatLine, place, messageBox, chatTools, trim, WITH_CHATS, LAYOUT_ICONS, placeWithChats, putAt, pageDir } from './kick-allchat.js';

import { searchPanel, speak, hush } from './kick-chat.js';
import { OverChat, overPanel, peakRow, readPeaks, pref, setPref, levelFor, lowest } from './kick-extra.js';
import { writeTogether, readLink } from './kick-find.js';
import { Room, readCode, showCode } from './kick-room.js';
import { Loudest } from './kick-loudest.js';
import { matchSound } from './kick-hear.js';
import { Captions, captionPanel } from './kick-captions.js';
import { savePicture } from './kick-shot.js';
import { Zoom, STEPS, step, setStep, after, loopPanel } from './kick-watch.js';
import { Upscaler, setUpscale, nextLevel, levelName, upscaleLevel } from './kick-upscale.js';
import { T as tr } from './strings.js';
import { t } from './i18n.js';

const { state, invoke, showToast } = rafiq;
const root = document.getElementById('view-sync');
export const clock = (s) => { s = Math.max(0, Math.floor(s)); return [s / 3600, (s / 60) % 60, s % 60].map((x) => String(Math.floor(x)).padStart(2, '0')).join(':'); };
export const seconds = (t) => { const p = t.trim().split(':').map(Number); return p.length < 2 || p.some((x) => !Number.isFinite(x)) ? null : p.length === 2 ? p[0] * 3600 + p[1] * 60 : p[0] * 3600 + p[1] * 60 + p[2]; };
export const live = (seg) => (seg.live ? Math.max(seg.length, (Date.now() - seg.wall) / 1000 - 25) : seg.length);

// ------------------------------------------------------------------ choosing

const pick = { people: [], found: null, busy: false, turn: 0 };

async function showHome() {
  player?.close();
  player = null;
  root.innerHTML = `<div class="sy-home">
    <h1>${tr('Watch together')}</h1>
    <p class="sy-dim">${tr('Add two or more channels to see when they were live at the same time. Recordings play straight from Kick.')}</p>
    <div class="sy-people"></div>
    <form class="sy-join"><span>${tr('Watch with friends')}</span><input class="sy-input" dir="ltr" placeholder="${tr('Room code')}" aria-label="${tr('Room code')}" spellcheck="false" autocomplete="off"><button class="btn secondary">${tr('Join')}</button></form>
    <div class="sy-results"></div>
    <div class="sy-recent"></div>
    <h2>${tr('Shared by people you follow')}</h2><div class="sy-shared"></div></div>`;
  const join = root.querySelector('.sy-join');
  join.onkeydown = (e) => e.stopPropagation();
  join.onsubmit = (e) => { e.preventDefault(); const text = join.querySelector('input').value; joinRoom(readLink(text)?.code || text); };
  drawPeople();
  drawFound();
  new SharedPanel(root.querySelector('.sy-shared'), { ...rafiq.sharedDeps, watch: (s) => openPlayer(s) }).load();
  const old = await invoke('sync_recent').catch(() => []);
  const box = root.querySelector('.sy-recent');
  if (!box || !old.length) return;
  box.innerHTML = `<h2>${tr('Watched recently')}</h2>`;
  for (const r of old) {
    const c = el(`<div class="sy-card"><div class="sy-card-main"><b>${esc(r.names.join(' + '))}</b><span class="sy-dim">${esc(day(r.start))} · ${tr('stopped at {time}', { time: clock((r.at - (r.from ?? r.start)) / 1000) })}</span></div>
      <button class="btn primary">${tr('Continue')}</button><button class="btn secondary" >${tr('Remove')}</button></div>`);
    const [go, drop] = c.querySelectorAll('button');
    go.onclick = () => openPlayer(r.streams);
    drop.onclick = async () => { await invoke('sync_forget', { key: r.key }); c.remove(); };
    box.append(c);
  }
}

function drawPeople() {
  const box = root.querySelector('.sy-people');
  if (!box) return;
  box.innerHTML = '';
  pick.people.forEach((p, i) => {
    const c = el(`<span class="sy-person" style="--c:${COLORS[i]}">${p.avatar ? `<img src="${esc(p.avatar)}" alt="">` : ''}<bdi>${esc(p.name)}</bdi><button aria-label="${tr('Remove {name}', { name: esc(p.name) })}">×</button></span>`);
    c.querySelector('button').onclick = () => { pick.people.splice(i, 1); drawPeople(); findTogether(); };
    box.append(c);
  });
  if (pick.people.length < 6) {
    const f = el(`<div class="sy-add"><input class="sy-input" placeholder="${tr('Channel name')}" aria-label="${tr('Add a channel by name')}" spellcheck="false"><div class="sy-menu" hidden></div></div>`);
    const input = f.querySelector('input'), menu = f.querySelector('.sy-menu');
    let timer, turn = 0;
    const add = (login, name, avatar) => {
      login = login.toLowerCase();
      if (!pick.people.some((p) => p.login === login)) pick.people.push({ login, name, avatar });
      drawPeople();
      root.querySelector('.sy-add input')?.focus();
      findTogether();
    };
    const offer = (items) => {
      menu.innerHTML = '';
      menu.hidden = !items.length;
      for (const x of items.slice(0, 7)) {
        const b = el(`<button>${x.avatar_url ? `<img src="${esc(x.avatar_url)}" alt="">` : ''}<bdi>${esc(x.display_name)}</bdi></button>`);
        b.onmousedown = (e) => { e.preventDefault(); add(x.login, x.display_name, x.avatar_url); };
        menu.append(b);
      }
    };
    const followed = () => (state.localFollows || []).map((x) => ({ login: x.login, display_name: x.name || x.login })).filter((x) => !pick.people.some((p) => p.login === x.login));
    input.onfocus = () => { if (!input.value.trim()) offer(followed()); };
    input.onblur = () => { menu.hidden = true; };
    input.oninput = () => {
      clearTimeout(timer);
      const q = input.value.trim(), mine = ++turn;
      if (!q) return offer(followed());
      timer = setTimeout(async () => {
        const r = await invoke('search_suggestions', { query: q }).catch(() => []);
        if (mine === turn) offer(r.filter((x) => x.kind === 'channel'));
      }, 200);
    };
    input.onkeydown = async (e) => {
      e.stopPropagation();
      if (e.key !== 'Enter' || !input.value.trim()) return;
      const name = input.value.trim().replace(/^.*kick\.com\//i, '').split(/[/?]/)[0];
      ++turn;
      const p = await invoke('fetch_user_profile', { login: name }).catch(() => null);
      if (p) add(name, p.display_name, p.avatar_url);
      else showToast(tr('No Kick channel named {name}', { name }));
    };
    box.append(f);
  }
}

async function findTogether() {
  const mine = ++pick.turn;
  pick.found = null;
  pick.error = '';
  pick.busy = pick.people.length > 1;
  drawFound();
  if (!pick.busy) return;
  try {
    const r = await invoke('sync_sessions', { logins: pick.people.map((p) => p.login) });
    if (mine !== pick.turn) return;
    pick.found = r;
  } catch (e) {
    if (mine !== pick.turn) return;
    pick.error = plain(e);
  }
  pick.busy = false;
  drawFound();
}

export const plain = (e) => String(e?.message || e).replace(/^Error invoking remote method '[^']+': (Error: )?/, '');

function drawFound() {
  const box = root.querySelector('.sy-results');
  if (!box) return;
  if (pick.busy) { box.innerHTML = `<p class="sy-dim">${tr('Searching their recordings…')}</p>`; return; }
  if (pick.error) { box.innerHTML = `<p>${esc(pick.error)}</p>`; return; }
  if (!pick.found) { box.innerHTML = ''; return; }
  if (!pick.found.length) { box.innerHTML = `<p>${tr('Kick has no saved recordings where they were live at the same time.')}</p>`; return; }
  box.innerHTML = `<h2>${tr('Live at the same time')}</h2>`;
  for (const s of pick.found) {
    const span = s.end - s.start;
    const rows = s.streams.map((x) => {
      const c = COLORS[Math.max(0, pick.people.findIndex((p) => p.login === x.login))];
      return `<div class="sy-row"><bdi>${esc(x.name)}</bdi><div class="sy-track" dir="ltr">${x.videos.map((v) => `<i style="left:${((v.start - s.start) / span) * 100}%;width:${((v.end - v.start) / span) * 100}%;background:${c}"></i>`).join('')}</div></div>`;
    }).join('');
    const title = s.streams[0].videos[0]?.title || '';
    const c = el(`<div class="sy-card"><div class="sy-card-main"><b>${esc(day(s.start))} · ${tr('{a} to {b}', { a: esc(hour(s.start)), b: s.live ? tr('now') : esc(hour(s.end)) })}</b>
      <span class="sy-dim">${tr('together for {time}', { time: long(s.shared) })}${title ? ` · <bdi>${esc(title)}</bdi>` : ''}</span>${rows}</div><button class="btn primary">${tr('Watch together')}</button></div>`);
    c.querySelector('button').onclick = () => openPlayer(s.streams.map((x) => ({ login: x.login, videos: x.videos.map((v) => v.id) })));
    box.append(c);
  }
}

// ------------------------------------------------------------------ one stream

class Deck {
  constructor(owner, info, i) {
    Object.assign(this, { owner, info, i, segs: info.segs, adjust: 0, volume: 100, hls: null, seg: null, trouble: '' });
    this.box = el(`<div class="sy-tile" style="--c:${COLORS[i]}"><video playsinline></video>
      <div class="sy-off" hidden><img src="${esc(info.avatar)}" alt=""><b></b></div><div class="sy-wait" hidden>${tr('Loading…')}</div>
      <div class="sy-name"><i></i><bdi>${esc(info.name)}</bdi><span class="sy-ear"></span></div></div>`);
    this.video = this.box.querySelector('video');
    this.up = new Upscaler(this.video);
    this.zoom = new Zoom(this.box, this.video);
    this.captions = new Captions(this.box, this.video, () => (owner.spoken === this && this.seg ? this.hls : null));
    this.off = this.box.querySelector('.sy-off');
    this.wait = this.box.querySelector('.sy-wait');
    // A press: hear this one, or pause and go on if it is heard already. Two: only this one, and back. Right: a menu.
    let timer = 0;
    this.box.onclick = (e) => {
      if (rafiq.freshOnHeight || e.detail === 0) { owner.listen(i); return; }
      clearTimeout(timer);
      if (e.detail > 1) return;
      timer = setTimeout(() => { if (owner.closed) return; if (owner.ear === i || owner.ear === -1) owner.play(!owner.playing); else owner.listen(i); }, 220);
    };
    this.box.ondblclick = () => { clearTimeout(timer); owner.enlarge(i); };
    this.box.addEventListener('wheel', (e) => { if (e.ctrlKey || rafiq.freshOnHeight || rafiq.state?.config?.player?.wheel_volume_enabled === false) return; e.preventDefault(); owner.louder(e.deltaY < 0 ? 5 : -5); }, { passive: false });
    this.box.addEventListener('contextmenu', (e) => { if (!rafiq.freshOnHeight) owner.tileMenu(e, i); });
  }

  at(T) {                          // where this stream is at true time T (after its own correction)
    const w = T + this.adjust;
    const seg = this.segs.find((s) => w >= s.wall && w < s.wall + live(s) * 1000);
    if (seg) return { seg, file: seg.file + (w - seg.wall) / 1000 };
    const next = this.segs.find((s) => s.wall > w);
    return { seg: null, next, back: next ? (next.wall - w) / 1000 : null };
  }

  now() { return this.seg ? this.seg.wall - this.adjust + (this.video.currentTime - this.seg.file) * 1000 : null; }

  load(seg, file) {
    if (this.seg?.id === seg.id) {
      this.seg = seg;
      if (Math.abs(this.video.currentTime - file) > 0.02) this.video.currentTime = file;
      return;
    }
    this.hls?.destroy();
    this.seg = seg;
    this.trouble = '';
    const h = (this.hls = new window.Hls({ startPosition: file, capLevelToPlayerSize: true, maxBufferLength: 18, maxMaxBufferLength: 30, backBufferLength: 12, abrEwmaDefaultEstimate: 12e6, enableWorker: true, liveSyncDurationCount: 3, liveMaxLatencyDurationCount: Infinity }));
    let tries = 0;
    h.on(window.Hls.Events.MANIFEST_PARSED, () => this.quality(this.owner.height));
    h.on(window.Hls.Events.FRAG_BUFFERED, () => { tries = 0; this.trouble = ''; });
    h.on(window.Hls.Events.ERROR, (_e, d) => {
      if (!d.fatal || this.hls !== h) return;
      if (d.type === window.Hls.ErrorTypes.MEDIA_ERROR && tries++ < 3) return h.recoverMediaError();
      if (tries++ > 5) { this.trouble = tr('This stream could not be loaded'); return; }
      setTimeout(() => { if (this.hls === h) { if (h.levels?.length) h.startLoad(this.video.currentTime || file); else h.loadSource(seg.url); } }, 1200 * tries);
    });
    h.loadSource(seg.url);
    h.attachMedia(this.video);
  }

  quality(height) {
    if (!this.hls?.levels) return;
    this.hls.currentLevel = this.owner.soundOnly ? lowest(this.hls.levels) : levelFor(this.hls.levels, height);
  }

  drop() {                         // a hidden stream loads nothing
    this.hls?.destroy();
    Object.assign(this, { hls: null, seg: null, on: false, trouble: '' });
    this.video.pause();
    this.video.removeAttribute('src');
    this.video.load();
  }

  ready() { return Boolean(this.trouble) || (this.video.readyState >= 3 && !this.video.seeking); }

  close() { this.captions.close(); this.zoom.close(); this.up.close(); this.hls?.destroy(); this.video.removeAttribute('src'); this.video.load(); }
}

// Places that cover all of W by H: rows, or columns, of 1, 2, 3… pictures, chosen so that the least of each picture is cut.
export function cover(n, W, H, AR = 16 / 9) {
  let best = null;
  const ways = (left, least) => (left ? Array.from({ length: left - least + 1 }, (_, i) => least + i).flatMap((k) => ways(left - k, k).map((r) => [k, ...r])) : [[]]);
  for (const lines of ways(n, 1)) for (const down of [false, true]) {
    const size = lines.map((k) => (down ? W / k / AR : (H / k) * AR)), sum = size.reduce((a, b) => a + b), all = down ? H : W, kept = Math.min(sum / all, all / sum);
    if (!best || kept > best.kept + 0.001) best = { kept, lines, down, size: size.map((x) => (x * all) / sum) };
  }
  const out = [];
  let from = 0;
  best.lines.forEach((k, r) => {
    for (let i = 0; i < k; i++) out.push(best.down ? { x: (W / k) * i, y: from, w: W / k, h: best.size[r] } : { x: from, y: (H / k) * i, w: best.size[r], h: H / k });
    from += best.size[r];
  });
  return out;
}

// ------------------------------------------------------------------ the player

let player = null;

// at: {id, file} starts at that second of that recording, {T, adjust} at that true time with those corrections by name, 'now' at the newest moment of live streams
export async function openPlayer(streams, at = null) {
  player?.close();
  player = null;
  root.innerHTML = `<div class="sy-home"><p class="sy-dim">${tr('Preparing the streams…')}</p></div>`;
  try {
    const j = await invoke('sync_open', { streams });
    if (state.view !== 'sync') return;
    player?.close();
    player = new Player(j, j.used, at);
    if (j.missing.length) showToast(tr('Some recordings by {names} are no longer on Kick, so they were skipped', { names: j.missing.join(', ') }));
  } catch (e) {
    await showHome();
    showToast(plain(e));
  }
}

// The room of a friend: its recordings are opened at its moment.
export async function joinRoom(text) {
  const code = readCode(text);
  if (!code) { showToast(tr('No room with this code. Ask your friend to start it again.')); return; }
  const r = new Room({ invoke, tell: showToast, changed: () => player?.drawRoom() });
  try {
    showToast(tr('Loading…'));
    const { streams, at } = await r.join(code);
    await openPlayer(streams, at);
    if (!player) { r.leave(); return; }
    player.play(r.last.on);
    r.follow(player);
    showToast(tr('You are in the room {code}', { code: showCode(code) }));
  } catch (e) { r.leave(); showToast(plain(e)); }
}

class Player {
  constructor(j, streams, at) {
    this.key = j.key;
    this.streams = streams;
    const saved = j.saved || {};
    this.decks = j.streams.map((s, i) => new Deck(this, s, i));
    this.first = Math.min(...this.decks.map((d) => d.segs[0].wall));
    this.from = saved.from ?? null;
    this.marks = saved.marks || [];
    this.rate = 1;
    this.height = pref(j.streams[0].login).height || 0;
    this.soundOnly = false;
    this.peakList = [];
    this.playing = false;
    this.held = true;
    this.ear = saved.ear ?? 0;
    this.big = 0;
    this.chatMode = saved.chatMode || 'all';
    this.chatOpen = Boolean(saved.chatOpen);
    this.chatOff = new Set(saved.chatOff || []);
    this.hidden = new Set(saved.hidden || []);
    if (this.mine.length < 1) this.hidden.clear();
    this.layout = saved.layout || 'grid';
    this.loud = saved.loud ?? 100;
    this.decks.forEach((d, i) => { d.adjust = saved.adjust?.[i] || 0; d.volume = saved.volumes?.[i] ?? pref(d.info.login).volume ?? 100; });
    this.aligned = Boolean(saved.adjust);
    if (at?.adjust) { this.decks.forEach((d) => { d.adjust = at.adjust[d.info.login] || 0; }); this.aligned = true; }
    this.draw();
    const deck = at?.id && this.decks.find((d) => d.segs.some((s) => s.id === at.id));
    const seg = deck?.segs.findLast((s) => s.id === at.id && s.file <= at.file + 1);
    if (at?.T) { if (this.from > at.T) this.from = null; this.seek(at.T); }
    else if (seg) { const T = seg.wall + (at.file - seg.file) * 1000 - deck.adjust; if (this.from > T) this.from = null; this.seek(T); }
    else this.seek(at === 'now' ? this.end - 30000 : at?.back ? Date.now() - at.back * 1000 : at !== 'start' && saved.at && saved.at < this.end - 20000 ? saved.at : this.firstTogether());
    this.timer = setInterval(() => this.tick(), 80);
    this.play(true);
    this.resize = new ResizeObserver(() => this.arrange());
    this.resize.observe(this.wall);
    if (saved.auto && this.decks.length > 1) this.automatic(true);
    if (!this.aligned) setTimeout(() => !this.closed && this.align(true), 2500);
    const ahead = () => { this.early = setTimeout(() => { if (this.aligning || !this.playing) ahead(); else this.readMoments(true).catch(() => {}); }, 6000); };
    if (this.decks.length > 1 && !this.decks.some((d) => d.segs.some((x) => x.live))) ahead();
  }

  // the stream whose captions are shown: the one that is heard
  get spoken() { return this.decks[this.ear < 0 ? this.big : this.ear]; }
  get loudMost() { return this.loud > 100 || state.config?.player?.audio_boost_200 ? 200 : 100; }

  // the streams the person did not hide, and of these the ones on the wall now
  get mine() { return this.decks.filter((d) => !this.hidden.has(d.info.login)); }
  get hideOff() { return localStorage.getItem('rafiq_sync_hide_off') !== '0'; }
  get shown() {
    const mine = this.mine, T = this.T, on = this.hideOff ? mine.filter((d) => { const p = d.at(T); return p.seg || (p.next && p.back < 10); }) : mine;
    return on.length ? on : mine;
  }

  setHidden(i, off) {
    const d = this.decks[i], name = d.info.login;
    if (off === this.hidden.has(name)) return;
    if (off) {
      if (this.mine.length < 2) { showToast(tr('One stream has to stay')); return; }
      this.hidden.add(name);
      d.drop();
      if (this.chatMode === String(i)) this.chatMode = 'all';
      if (this.ear === i) this.hear(this.shown[0].i);
    } else this.hidden.delete(name);
    if (this.chatOpen || this.onWall) this.drawChat();
    this.drawOver();
    this.showWho();
    this.keep(true);
    this.tick();
  }

  setHideOff(on) { localStorage.setItem('rafiq_sync_hide_off', on ? '1' : '0'); this.showWho(); }

  // after the streams on the wall changed
  showWho() {
    const shown = this.shown;
    this.who = shown.map((d) => d.i).join();
    if (this.ear >= 0 && !this.loudest && !shown.includes(this.decks[this.ear]) && shown.some((d) => d.at(this.T).seg)) this.hear(shown[0].i);
    this.decks.forEach((d, i) => {
      const b = root.querySelectorAll('.sy-ears button:not([data-auto])')[i], off = this.hidden.has(d.info.login);
      b?.classList.toggle('sy-gone', !shown.includes(d));
      b?.classList.toggle('sy-struck', off);
    });
    this.arrange();
    dispatchEvent(new Event('sy-shown'));
  }

  chooseStreams() {
    const body = el('<div class="sy-who"></div>'), row = (text, on, run, color) => {
      const l = el(`<label${color ? ` style="--c:${color}"` : ''}><input type="checkbox" ${on ? 'checked' : ''}>${color ? '<i></i>' : ''}<bdi>${esc(text)}</bdi></label>`), c = l.firstElementChild;
      c.onchange = () => { run(c.checked); c.checked = Boolean(l._now ? l._now() : c.checked); };
      body.append(l);
      return l;
    };
    this.decks.forEach((d, i) => { row(d.info.name, !this.hidden.has(d.info.login), (on) => this.setHidden(i, !on), COLORS[i])._now = () => !this.hidden.has(d.info.login); });
    body.append(el('<hr>'));
    row(tr('Hide streams that are offline'), this.hideOff, (on) => this.setHideOff(on));
    this.dialog(tr('Streams'), body);
  }

  // ---- the whole screen

  get fill() { return (localStorage.getItem('rafiq_sync_fill') ?? (rafiq.freshOnHeight ? '0' : '1')) === '1'; }
  get filling() { return this.fill && !this.onWall && (this.wide || Boolean(rafiq.freshOnHeight && !rafiq.shareText)); }
  setFill(on) { localStorage.setItem('rafiq_sync_fill', on ? '1' : '0'); this.arrange(); }

  // the controls go when the mouse rests, and come back when it moves
  awake() {
    clearTimeout(this.rest);
    this.box.classList.remove('sy-calm');
    if (!this.wide || this.closed) return;
    this.rest = setTimeout(() => {
      if (this.closeDialog || !root.querySelector('.sy-more').hidden || document.activeElement?.tagName === 'SELECT') this.awake();
      else this.box.classList.add('sy-calm');
    }, 2500);
  }

  get start() { return this.from ?? this.first; }
  get end() { return Math.max(...this.decks.flatMap((d) => d.segs.map((s) => s.wall + live(s) * 1000 - d.adjust))); }

  firstTogether() {
    const edges = this.decks.flatMap((d) => d.segs.map((s) => s.wall)).sort((a, b) => a - b);
    return edges.find((t) => this.decks.filter((d) => d.at(t + 1500).seg).length > 1) + 1500 || this.start;
  }

  draw() {
    root.innerHTML = `<div class="sy-player"><div class="sy-top"><button class="btn secondary" data-do="home">${tr('Back')}</button><span class="sy-title"></span><button class="sy-room" hidden></button><span class="sy-state"></span></div>
      <div class="sy-stage"><div class="sy-wall" dir="ltr"></div><aside class="sy-chat" hidden><div class="sy-grip" title="${tr('Drag to change the width')}"></div><select class="pro-select small" aria-label="${tr('Chat')}"></select><div class="ac-bar"></div><div class="ac-body"></div></aside></div>
      <div class="sy-panel">
        <div class="sy-line" dir="ltr" tabindex="0" role="slider" aria-label="${tr('Position')}"><canvas></canvas><div class="sy-tip" hidden></div></div>
        <div class="sy-keys"><div class="sy-group" dir="ltr">
          <button data-do="back60" title="${tr('1 minute back')} (Shift + ←)">1:00</button><button data-do="back10" ></button>
          <button data-do="play" class="sy-play"></button>
          <button data-do="on10" ></button><button data-do="on60" title="${tr('1 minute forward')} (Shift + →)">1:00</button><button data-do="live" title="${tr('Back to live')}" hidden>${tr('Back to live')}</button><span class="sy-time"></span></div>
          <div class="sy-group sy-ears"></div><div class="sy-group"><button data-do="who" title="${tr('Streams')}">${tr('Streams')}</button>
          <i class="sy-vol" data-icon="louder" aria-hidden="true"></i><input type="range" class="sy-loud" min="0" max="${this.loudMost}" value="${this.loud}" aria-label="${tr('Volume')}" title="${tr('Volume')}"></div></div>
        <div class="sy-keys"><div class="sy-group sy-views" role="group"></div>
          <div class="sy-group"><button data-do="chat" title="${tr('Chat')} (C)">${tr('Chat')}</button><span class="sy-place"></span></div>
          <div class="sy-group"><button data-do="align" title="${tr('Compares the sound around this moment and corrects the difference')}">${tr('Match by sound')}</button>
          <span class="sy-tools"><button data-more aria-haspopup="menu" aria-expanded="false">${tr('More')}</button><div class="sy-more" role="menu" hidden>
            <button data-do="fine">${tr('Adjust by hand')}</button><button data-do="go">${tr('Go to time')}</button><button data-do="pictures">${tr('Find by pictures')}</button><button data-do="best">${tr('Strongest shared moment')}</button><button data-do="peaks">${tr('Chat peaks')}</button><button data-do="words">${tr('Search the whole chat')}</button><button data-do="loop">${tr('Repeat a part')}</button><button data-do="from" title="${tr('Hides everything before this moment. You can show it again later.')}"></button>
            <hr><button data-do="over">${tr('Chat over the video')}</button><button data-do="captions">${tr('Captions')}</button><button data-do="shot">${tr('Take a picture')}</button><button data-do="clear"></button><button data-do="zoom"></button><button data-do="louder"></button><button data-do="sound" aria-pressed="false">${tr('Audio only')}</button><button data-do="step"></button>${rafiq.sleepDialog ? `<button data-do="sleep">${esc(t('ps_sleep_timer'))}</button>` : ''}<hr><button data-do="friends">${tr('Watch with friends')}</button><button data-do="share">${tr('Copy a link to this moment')}</button><button data-do="mark" title="M">${tr('Add mark')}</button><button data-do="marks">${tr('Marks')}</button><hr><button data-do="film">${tr('Video of the best moments')}</button><button data-do="save">${tr('Download clip')}</button></div></span></div>
          <div class="sy-group"><select class="pro-select small sy-q" aria-label="${tr('Quality')}" title="${tr('Quality')}"></select><select class="pro-select small sy-r" aria-label="${tr('Speed')}" title="${tr('Speed')}">${[0.5, 0.75, 1, 1.25, 1.5, 2].map((r) => `<option value="${r}" ${r === 1 ? 'selected' : ''}>${r}×</option>`).join('')}</select>
          <button data-do="fill" title="${tr('The edges of the pictures may be cut')}">${tr('Fill the whole screen')}</button><button data-do="full" title="${tr('Full screen')} (F)">${tr('Full screen')}</button></div></div>
      </div></div>`;
    const q = (s) => root.querySelector(s);
    this.box = q('.sy-player');
    this.wall = q('.sy-wall');
    this.line = q('.sy-line');
    this.wall.append(...this.decks.map((d) => d.box));
    if (this.decks.length > 1 && !rafiq.freshOnHeight) this.decks.forEach((d, i) => {
      const b = el(`<button class="sy-hide" title="${tr('Hide {name}', { name: esc(d.info.name) })}" aria-label="${tr('Hide {name}', { name: esc(d.info.name) })}"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3 12s3.300-6 9-6 9 6 9 6-3.300 6-9 6-9-6-9-6z"/><circle cx="12" cy="12" r="2.600"/><path d="M4 4l16 16"/></svg></button>`);
      b.onclick = (e) => { e.stopPropagation(); this.setHidden(i, true); };
      b.ondblclick = (e) => e.stopPropagation();
      d.box.append(b);
    });
    let spot = '';
    this.box.addEventListener('pointermove', (e) => { const now = `${e.screenX},${e.screenY}`; if (now !== spot) { spot = now; this.awake(); } });
    this.box.addEventListener('pointerdown', () => this.awake());
    this.box.addEventListener('change', (e) => { if (e.target.matches('.sy-panel select')) e.target.blur(); });
    q('.sy-title').textContent = `${this.decks.map((d) => d.info.name).join(' + ')} · ${day(this.first)}`;
    const heights = [...new Set(this.decks.flatMap((d) => d.segs[0].heights))].sort((a, b) => b - a);
    q('.sy-q').innerHTML = `<option value="0">${tr('Automatic quality')}</option>` + heights.map((h) => `<option value="${h}">${h}p</option>`).join('');
    if (this.height && !heights.includes(this.height)) this.height = heights.find((h) => h <= this.height) || 0;
    q('.sy-q').value = String(this.height);
    q('.sy-q').onchange = (e) => { this.height = Number(e.target.value); this.decks.forEach((d) => setPref(d.info.login, { height: this.height })); this.newHeight(); };
    q('.sy-r').onchange = (e) => this.setRate(Number(e.target.value));
    q('.sy-loud').oninput = (e) => { this.loud = Number(e.target.value); this.showLoud(); this.sound(); this.keep(); };
    this.decks.forEach((d, i) => q('.sy-ears').append(this.button(d.info.name, () => this.listen(i), String(i + 1))));
    q('.sy-ears').append(this.button(tr('All sounds'), () => this.listen(-1), '0'));
    if (this.decks.length > 1) { const b = this.button(tr('Loudest'), () => this.automatic(!this.loudest), 'A'); b.title = `${tr('Goes by itself to the stream that gets loud')} (A)`; b.dataset.auto = ''; b.setAttribute('aria-pressed', 'false'); q('.sy-ears').append(b); }
    if (this.decks.length < 2) root.querySelectorAll('[data-do="best"], [data-do="share"], [data-do="film"], [data-do="align"], [data-do="who"]').forEach((b) => { b.hidden = true; });
    for (const [id, name] of [['grid', 'Grid'], ['big', 'One large'], ['one', 'One only'], ...(this.decks.length > 1 ? WITH_CHATS : [])]) { const b = this.button(tr(name), () => this.setLayout(id)); b.dataset.view = id; if (LAYOUT_ICONS[id]) { b.innerHTML = LAYOUT_ICONS[id]; b.title = tr(name); b.setAttribute('aria-label', tr(name)); } q('.sy-views').append(b); }
    const where = el(`<select class="pro-select small" aria-label="${tr('Chat position')}" title="${tr('Chat position')}"><option value="left">${tr('Chat on the left')}</option><option value="right">${tr('Chat on the right')}</option><option value="bottom">${tr('Chat below')}</option></select>`);
    where.value = this.chatPlace = localStorage.getItem('rafiq_sync_chat_place') || (pageDir() === 'rtl' ? 'left' : 'right');
    q('.sy-stage').dataset.chat = this.chatPlace;
    where.onchange = () => { this.chatPlace = where.value; localStorage.setItem('rafiq_sync_chat_place', where.value); q('.sy-stage').dataset.chat = where.value; if (!this.chatOpen) this.toggleChat(); this.arrange(); };
    q('.sy-place').append(where);
    const chat = q('.sy-chat select');
    chat.innerHTML = `<option value="all">${tr('All chats merged')}</option><option value="split">${tr('All chats side by side')}</option>` + this.decks.map((d, i) => `<option value="${i}">${tr('Chat of {name}', { name: esc(d.info.name) })}</option>`).join('');
    chat.onchange = () => { this.chatMode = chat.value; this.drawChat(); this.keep(); };
    const acts = { home: () => showHome(), play: () => this.play(!this.playing), back10: () => this.seek(this.T - step() * 1000), on10: () => this.seek(this.T + step() * 1000), step: () => { setStep(after(STEPS, step())); this.showStep(); showToast(tr('Skip buttons: {n} s', { n: step() })); }, loop: () => this.dialog(tr('Repeat a part'), loopPanel(this.looper(), 'btn secondary')),
      sleep: () => rafiq.sleepDialog(),
      zoom: () => { const z = this.zoomed(); if (rafiq.zoomMode) { rafiq.zoomMode(z); return; } z.next(); showToast(`${tr('Zoom')}: ${z.k}× · ${tr('Ctrl + wheel to zoom, drag to move')}`); }, back60: () => this.seek(this.T - 6e4), on60: () => this.seek(this.T + 6e4),
      from: () => this.startHere(), go: () => this.goTo(), pictures: () => this.pictures(), mark: () => this.mark(), marks: () => this.showMarks(), align: () => this.align(false), fine: () => this.fine(), chat: () => this.toggleChat(), save: () => this.download(), film: () => this.film(), full: () => this.full(), fill: () => this.setFill(!this.fill), who: () => this.chooseStreams(),
      live: () => { if (!rafiq.backToLive?.(this.decks)) this.seek(this.end - 30000); }, peaks: () => this.peaks(), best: () => this.best(), friends: () => this.friends(), share: () => this.share(), words: () => this.words(), over: () => this.dialog(tr('Chat over the video'), overPanel()), captions: () => this.dialog(tr('Captions'), captionPanel(() => this.spoken.captions)),
      shot: () => savePicture(invoke, this.decks.filter((d) => d.on).map((d) => d.video), this.decks.map((d) => d.info.name).join(' + ')).then(showToast, (e) => showToast(plain(e))),
      louder: () => { this.loud = this.loud < 150 ? 150 : this.loud < 200 ? 200 : 100; this.showLoud(); this.sound(); this.keep(); showToast(`${tr('Louder sound')}: ${this.loud}%`); }, sound: () => this.onlySound(),
      clear: () => { setUpscale(nextLevel()); this.showClear(); showToast(`${tr('Clearer picture')}: ${levelName()}`); } };
    this.showClear();
    this.showStep();
    this.showLoud();
    q('[data-do="zoom"]').textContent = tr('Zoom');
    q('[data-do="live"]').hidden = !this.decks.some((d) => d.segs.some((s) => s.live));
    root.querySelectorAll('[data-do]').forEach((b) => { b.onclick = () => { acts[b.dataset.do](); b.blur(); }; });
    this.acts = acts;
    const menu = q('.sy-more'), more = q('[data-more]');
    const open = (on) => { menu.hidden = !on; more.setAttribute('aria-expanded', on); more.classList.toggle('on', on); };
    more.onclick = () => open(menu.hidden);
    menu.addEventListener('click', () => open(false));
    this.box.addEventListener('pointerdown', (e) => { if (!menu.hidden && !e.target.closest('.sy-tools')) open(false); });
    q('.sy-chat .ac-bar').after(chatTools());
    this.bindGrip();
    this.bindLine();
    this.sound();
    if (this.onWall) this.drawChat();
    else if (this.chatOpen) this.toggleChat();
    this.over?.close();
    this.over = new OverChat(this.wall, { onMode: () => this.drawOver() });
    this.drawOver();
    this.showWho();
  }

  button(text, fn, key) { const b = el(`<button${key ? ` title="${key}"` : ''}><bdi>${esc(text)}</bdi></button>`); b.onclick = () => { fn(); b.blur(); }; return b; }

  // ---- time

  get T() { return this.held || !this.playing ? this.base : this.base + (performance.now() - this.since) * this.speed; }

  // the chosen speed; a room of friends pulls it a little until all are at one moment
  get speed() { return this.rate * (this.pull || 1); }

  setRate(r) { this.sync(); this.rate = r; root.querySelector('.sy-r').value = String(r); }

  sync(T = this.T) { this.base = T; this.since = performance.now(); }

  seek(T) {
    T = Math.max(this.start, Math.min(this.end - 1500, T));
    this.held = true;
    this.heldAt = performance.now();
    this.sync(T);
    for (const d of this.decks) { d.video.pause(); this.put(d, T); }
    this.chat?.jump(T);
    this.over?.chats.forEach((c) => c.jump(T));
    this.tick();
  }

  place(d, T) { return this.hidden.has(d.info.login) ? { seg: null } : d.at(T); }

  put(d, T) {
    const p = this.place(d, T);
    d.on = Boolean(p.seg);
    if (p.seg) d.load(p.seg, p.file);
    else {
      d.video.pause();
      if (p.next && p.back < 90) d.load(p.next, p.next.file);     // have the next part waiting
    }
    return p;
  }

  play(on) {
    this.sync();
    this.playing = on;
    if (on) { this.held = true; this.heldAt = performance.now(); } else { this.decks.forEach((d) => d.video.pause()); this.keep(); }
    this.tick();
  }

  tick() {
    if (this.closed) return;
    const T = this.T;
    const places = this.decks.map((d) => {
      const p = this.place(d, T);
      if (Boolean(p.seg) !== d.on || (p.seg && p.seg !== d.seg && p.seg.id !== d.seg?.id)) this.put(d, T);
      else if (p.seg && p.seg !== d.seg) d.seg = p.seg;
      else if (!p.seg && p.next && p.back < 60 && d.seg !== p.next) this.put(d, T);
      return p;
    });
    if (this.shown.map((d) => d.i).join() !== this.who) this.showWho();
    const on = this.decks.filter((d) => d.on);
    const waiting = on.filter((d) => !d.ready());
    let worst = 0;
    if (this.playing) {
      if (this.loop?.b && !this.held && T >= this.loop.b && T < this.loop.b + 2000) { this.seek(this.loop.a); return; }
      if (T >= this.end - 1000) { this.play(false); return; }
      if (this.held) {
        if (!waiting.length) {
          this.sync(this.base);
          this.held = false;
          for (const d of on) { d.video.playbackRate = this.speed; if (!d.trouble) d.video.play().catch(() => {}); }
        } else if (T > this.end - 120000 && performance.now() - this.heldAt > 8000 && waiting.some((d) => d.seg?.live)) {
          this.seek(T - 15000);      // Kick has not published this moment of a live stream yet
          return;
        }
      } else if (waiting.some((d) => d.video.readyState < 3 && (d.starved = (d.starved || 0) + 1) > 4)) {
        this.sync(T);
        this.held = true;
        this.heldAt = performance.now();
        on.forEach((d) => { d.video.pause(); d.starved = 0; });
        // begin again from exactly one moment
        on.forEach((d) => { const p = d.at(this.base); if (p.seg && Math.abs(d.video.currentTime - p.file) > 0.04) d.video.currentTime = p.file; });
      } else {
        const lead = on.find((d) => d.i === this.ear && d.ready() && !d.trouble) || on.find((d) => d.ready() && !d.trouble);
        if (lead && lead.video.paused) lead.video.play().catch(() => {});
        else if (lead) {
          const gap = lead.now() - T;
          if (Math.abs(gap) < 400) this.sync(T + gap * 0.25);
        }
        const now = this.T;
        for (const d of on) {
          if (d.trouble || !d.ready()) continue;
          d.starved = 0;
          if (d.video.paused) d.video.play().catch(() => {});
          const err = (d.now() - now) / 1000;
          d.err = d.err == null ? err : d.err * 0.7 + err * 0.3;
          if (d !== lead) worst = Math.max(worst, Math.abs(d.err));
          if (Math.abs(err) > 0.5 && performance.now() - (d.jumped || 0) > 2500) { d.jumped = performance.now(); d.err = null; d.video.currentTime = d.at(now + 120 * this.speed).file; } else if (d === lead) { d.video.playbackRate = this.speed; } else {
            d.fixing = d.fixing ? Math.abs(d.err) > 0.008 : Math.abs(d.err) > 0.03;
            d.video.playbackRate = this.speed * (d.fixing ? 1 - Math.max(-0.08, Math.min(0.08, d.err * 0.6)) : 1);
          }
        }
      }
    }
    this.worst = worst;
    if (this.loudest && this.playing && !this.held) { const i = this.wires.pick(this.ear, performance.now()); if (i !== this.ear) this.hear(i); }
    this.decks.forEach((d, i) => {
      const p = places[i];
      d.off.hidden = Boolean(p.seg) && !d.trouble;
      d.box.classList.toggle('sy-is-off', !p.seg);
      d.off.querySelector('b').textContent = d.trouble || (p.next ? tr('Offline, back in {time}', { time: clock(p.back) }) : tr('This stream has ended'));
      d.wait.hidden = !p.seg || Boolean(d.trouble) || d.ready() || performance.now() - (this.heldAt || 0) < 500;
    });
    if (performance.now() - (this.drawn || 0) > 240) { this.drawn = performance.now(); this.status(waiting.length); }
    this.chat?.tick(T);
    if (this.over) { this.over.hold(!this.playing || this.held); this.over.chats.forEach((c) => c.tick(T)); }
    if (performance.now() - (this.kept || 0) > 10000) this.keep();
  }

  status(waiting) {
    const q = (s) => root.querySelector(s);
    if (!q('.sy-time')) return;
    q('.sy-time').textContent = `${clock((this.T - this.start) / 1000)} / ${clock((this.end - this.start) / 1000)}`;
    q('.sy-time').title = tr('Real time: {time}', { time: hour(this.T) });
    const play = q('.sy-play'), word = this.playing ? tr('Pause') : tr('Play');
    if (play.textContent !== word) { play.textContent = word; play.title = `${word} (Space)`; play.classList.toggle('is-on', this.playing); }
    q('.sy-state').textContent = this.note || (this.playing && this.held && waiting ? tr('Waiting for the streams to load…') : this.playing && this.worst > 0.12 ? tr('Correcting the sync…') : '');
    q('[data-do="from"]').textContent = this.from ? tr('Show the beginning') : tr('Start here');
    this.paint();
  }

  // ---- the line

  bindLine() {
    const tip = this.line.querySelector('.sy-tip');
    const at = (e) => { const r = this.line.getBoundingClientRect(); return this.start + Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * (this.end - this.start); };
    let drag = false;
    this.line.onpointerdown = (e) => { drag = true; this.line.setPointerCapture(e.pointerId); this.ghost = at(e); this.paint(); };
    this.line.onpointermove = (e) => {
      const T = at(e);
      if (drag) { this.ghost = T; this.paint(); }
      const r = this.line.getBoundingClientRect();
      tip.hidden = false;
      tip.style.left = `${Math.max(110, Math.min(r.width - 110, e.clientX - r.left))}px`;
      const mark = this.marks.find((m) => Math.abs(m.at - T) < ((this.end - this.start) / r.width) * 5);
      tip.innerHTML = `<div class="sy-shots">${this.shots(T)}</div><b>${clock((T - this.start) / 1000)}</b>${mark ? ` <bdi>${esc(mark.name)}</bdi>` : ''}`;
    };
    this.line.onpointerup = () => { if (drag) { drag = false; const T = this.ghost; this.ghost = null; this.seek(T); } };
    this.line.onpointerleave = () => { tip.hidden = true; };
  }

  shots(T) {
    return this.decks.map((d) => { const p = d.at(T); return p.seg && !p.seg.live ? `<img src="${esc(p.seg.pictures)}${Math.floor(p.file / 60)}.jpg" alt="${esc(d.info.name)}">` : '<span></span>'; }).join('');
  }

  paint() {
    const c = this.line.querySelector('canvas'), r = this.line.getBoundingClientRect(), k = devicePixelRatio;
    if (!r.width) return;
    if (c.width !== Math.round(r.width * k)) c.width = Math.round(r.width * k);
    c.height = Math.round(r.height * k);
    const g = c.getContext('2d'), span = this.end - this.start, x = (T) => ((T - this.start) / span) * r.width;
    g.scale(k, k);
    const n = this.decks.length, gap = 2, top = 9, h = Math.max(3, (r.height - top - 4 - gap * (n - 1)) / n);
    this.decks.forEach((d, i) => {
      const y = top + i * (h + gap);
      g.fillStyle = 'rgba(140,150,160,.16)';
      g.fillRect(0, y, r.width, h);
      for (const s of d.segs) {
        const a = Math.max(0, x(s.wall - d.adjust)), b = Math.min(r.width, x(s.wall - d.adjust + live(s) * 1000));
        if (b <= a) continue;
        g.globalAlpha = 0.45;
        g.fillStyle = COLORS[i];
        g.fillRect(a, y, b - a, h);
        g.globalAlpha = 1;
        const now = Math.min(b, x(this.T));
        if (now > a) g.fillRect(a, y, now - a, h);
      }
    });
    if (this.loop) { const a = x(this.loop.a); g.fillStyle = 'rgba(255,255,255,.34)'; g.fillRect(a, 0, this.loop.b ? x(this.loop.b) - a : 2, r.height); }
    g.fillStyle = '#f2c14e';
    for (const m of this.marks) if (m.at >= this.start) { g.beginPath(); g.arc(x(m.at), 4.5, 3.5, 0, 7); g.fill(); }
    for (const p of this.peakList) if (p.at >= this.start) { g.fillStyle = COLORS[p.deck.i]; g.beginPath(); g.moveTo(x(p.at) - 4, 0); g.lineTo(x(p.at) + 4, 0); g.lineTo(x(p.at), 7.5); g.fill(); }
    g.fillStyle = '#fff';
    for (const m of this.moments || []) if (m.at >= this.start) { const X = x(m.at); g.beginPath(); g.moveTo(X, 0); g.lineTo(X + 5, 6); g.lineTo(X, 12); g.lineTo(X - 5, 6); g.fill(); }
    g.fillStyle = getComputedStyle(this.line).color;
    g.fillRect(x(this.ghost ?? this.T) - 1, 0, 2, r.height);
  }

  // ---- pictures and sound

  arrange() {
    const W = this.wall.clientWidth, H = this.wall.clientHeight, shown = this.shown, n = shown.length, gap = this.wide ? 0 : 3, filling = this.filling;
    const main = shown.find((d) => d.i === this.big) || shown.find((d) => d.i === this.ear) || shown[0];
    if (!W || !H) return;
    const set = (d, x, y, w, h) => Object.assign(d.box.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px`, display: '' });
    this.decks.forEach((d) => { d.box.style.display = 'none'; });
    this.parts?.forEach((p) => { p.style.display = 'none'; });
    this.wall.classList.toggle('sy-fill', filling);
    root.querySelector('[data-do="fill"]')?.classList.toggle('on', this.fill);
    if (this.onWall) {
      const at = placeWithChats(this.layout, n, W, H);
      shown.forEach((d, i) => { const part = this.parts?.[d.i]; set(d, at.videos[i].x, at.videos[i].y, at.videos[i].w, at.videos[i].h); if (part) { part.style.display = ''; putAt(part, at.chats[i]); } });
    } else if (this.layout === 'one' || n === 1) set(main, 0, 0, W, H);
    else if (this.layout === 'big') {
      const rest = shown.filter((d) => d !== main);
      const side = filling ? Math.min(W * 0.34, W / (rest.length + 1)) : Math.min(W * 0.34, Math.max(W * 0.18, Math.min(W - (H * 16) / 9, ((H / rest.length) * 16) / 9)));
      set(main, 0, 0, W - side - gap, H);
      const h = filling ? H / rest.length : Math.min(H / rest.length, (side * 9) / 16), top = (H - h * rest.length) / 2;
      rest.forEach((d, k) => set(d, W - side, top + k * h, side, h - gap));
    } else if (filling) cover(n, W, H).forEach((r, k) => set(shown[k], r.x, r.y, r.w, r.h));
    else {
      let best = [0, 1];
      for (let c = 1; c <= n; c++) { const w = Math.min(W / c, ((H / Math.ceil(n / c)) * 16) / 9); if (w > best[0]) best = [w, c]; }
      const c = best[1], rows = Math.ceil(n / c), w = best[0], h = Math.min(H / rows, (w * 9) / 16), top = (H - h * rows) / 2;
      shown.forEach((d, i) => { const r = Math.floor(i / c), last = r === rows - 1 && n % c ? n % c : c; set(d, (W - w * last) / 2 + (i % c) * w, top + r * h, w - gap, h - gap); });
    }
    root.querySelectorAll('.sy-views button').forEach((b) => b.classList.toggle('on', b.dataset.view === this.layout));
    this.paint();
  }

  get onWall() { return this.decks.length > 1 && WITH_CHATS.some(([id]) => id === this.layout); }

  setLayout(id) {
    const was = this.onWall;
    this.layout = id;
    const side = root.querySelector('.sy-chat');
    if (this.onWall) { side.hidden = true; this.drawChat(); } else if (was) {
      this.parts.forEach((p) => p.remove());
      this.parts = [];
      side.hidden = !this.chatOpen;
      if (this.chatOpen) this.drawChat(); else this.chat = null;
    }
    root.querySelector('[data-do="chat"]').classList.toggle('on', this.chatOpen || this.onWall);
    this.arrange();
    this.keep();
  }

  louder(by) {
    this.loud = Math.max(0, Math.min(this.loudMost, this.loud + by));
    this.showLoud();
    this.sound();
    this.keep();
    showToast(`${tr('Volume')}: ${this.loud}%`);
  }

  tileMenu(e, i) {
    const d = this.decks[i], name = d.info.name, a = this.acts, one = this.layout === 'one';
    menuAt(e, [
      [this.playing ? 'pause' : 'play', tr(this.playing ? 'Pause' : 'Play'), a.play],
      this.ear !== i && ['louder', tr('Listen to {name}', { name }), () => this.listen(i)],
      this.decks.length > 1 && [one ? 'grid' : 'one', one ? tr('Back to all streams') : tr('Only {name}', { name }), () => this.enlarge(i)],
      this.mine.length > 1 && ['hide', tr('Hide {name}', { name }), () => this.setHidden(i, true)],
      this.hidden.size > 0 && ['who', tr('Streams'), a.who],
      null,
      ['chat', tr('Chat'), a.chat],
      ['zoom', tr('Zoom'), () => { d.zoom.next(); showToast(`${tr('Zoom')}: ${d.zoom.k}×`); }],
      ['shot', tr('Take a picture'), a.shot],
      ['mark', tr('Add mark'), a.mark],
      ['share', tr('Copy a link to this moment'), a.share],
      ['channel', tr('Open the channel'), () => rafiq.openByLogin(d.info.login)],
      null,
      ['full', tr('Full screen'), a.full],
    ].filter((x) => x !== false), name);
  }

  enlarge(i) {
    const back = this.layout === 'one';
    if (!back) this.before = this.layout;
    this.big = i;
    this.setLayout(back ? this.before || 'grid' : 'one');
  }

  listen(i) {
    if (i >= this.decks.length) return;
    const d = this.decks[i];
    if (d && this.hidden.has(d.info.login)) this.setHidden(i, false);
    if (d && !this.shown.includes(d)) { showToast(tr('{name} is offline at this moment', { name: d.info.name })); return; }
    if (this.loudest) this.automatic(false);
    this.hear(i);
  }

  // hears, and shows large, whoever gets loud
  async automatic(on) {
    const b = root.querySelector('[data-auto]');
    if (on) {
      this.wires ||= new Loudest(this.decks);
      const ok = await this.wires.open();
      if (this.closed) return;
      if (!ok) { showToast(tr('Something went wrong')); return; }
      if (this.ear === -1) this.hear(0);
    }
    this.loudest = on;
    b?.classList.toggle('on', on);
    b?.setAttribute('aria-pressed', on);
    this.sound();
    this.keep();
  }

  hear(i) {
    this.ear = i;
    if (i >= 0 && this.layout !== 'grid' && !this.onWall) { this.big = i; this.arrange(); }
    this.sound();
    this.keep();
  }

  sound() {
    let top = 0;
    this.decks.forEach((d, i) => {
      const on = this.ear === i || this.ear === -1;
      const v = Math.min(2, (this.loud / 100) * (d.volume / 100));
      top = Math.max(top, on ? v : 0);
      if (this.wires?.ready) { d.video.muted = false; d.video.volume = 1; this.wires.set(i, on ? v : 0); } else { d.video.muted = !on; d.video.volume = Math.min(1, v); }
      d.box.classList.toggle('sy-heard', on);
      d.box.querySelector('.sy-ear').textContent = on ? tr('Listening') : '';
    });
    this.wires?.boost(top > 1);
    if (top > 1 && !this.wires?.ready && !this.opening) {
      this.opening = true;
      (this.wires ||= new Loudest(this.decks)).open().then((ok) => { this.opening = false; if (ok && !this.closed) this.sound(); }, () => { this.opening = false; });
    }
    root.querySelectorAll('.sy-ears button:not([data-auto])').forEach((b, i) => b.classList.toggle('on', i === (this.ear === -1 ? this.decks.length : this.ear)));
  }

  // ---- matching

  async align(quiet) {
    if (this.aligning) return;
    this.aligning = true;
    this.note = tr('Matching the sound…');
    // televisions are slower, so they compare less
    const listen = (T) => matchSound(invoke, { streams: this.decks.map((d) => d.segs), wall: T, most: rafiq.freshOnHeight ? 240 : 420 });
    try {
      const count = (x) => this.decks.filter((d) => d.at(x).seg).length;
      let T = this.T, r;
      if (quiet) {                 // the first minutes are often spent apart, so begin in the middle of the shared time
        const both = [];
        for (let x = this.first; x < this.end; x += 120000) if (count(x) > 1 && count(x + 420000) > 1) both.push(x);
        const most = Math.max(...both.map(count));
        const best = both.filter((x) => count(x) === most);
        for (const f of [0.5, 0.75, 0.25]) {
          T = best[Math.floor(best.length * f)];
          if (T == null) return;
          r = await listen(T);
          if (this.closed) return;
          if (r.filter(Boolean).length === this.decks.length) break;
        }
      } else r = await listen(T);
      if (this.closed) return;
      const sure = r.map((x, i) => (x ? i : -1)).filter((i) => i >= 0);
      if (sure.length > 1) {
        const base = this.decks[sure[0]].adjust - r[sure[0]].lag * 1000;
        for (const i of sure) this.decks[i].adjust = Math.round(base + r[i].lag * 1000);
        this.aligned = true;
        this.seek(this.T);
        this.keep(true);
        const missed = this.decks.filter((d, i) => !r[i] && d.at(T).seg).map((d) => d.info.name);
        showToast(missed.length ? tr('Matched, but not certain about {names}', { names: missed.join(', ') }) : tr('Matched by sound'));
      } else if (!quiet) showToast(tr('No clear shared sound here. The streams follow their real time. Try again where they talk together.'));
    } catch (e) {
      if (!quiet && !this.closed) showToast(plain(e));
    } finally {
      this.aligning = false;
      this.note = '';
    }
  }

  fine() {
    const body = el(`<div><p class="sy-dim">${tr('If one stream is late, move it forward. Changes show at once.')}</p></div>`);
    this.decks.forEach((d) => {
      const row = el(`<div class="sy-fine"><bdi>${esc(d.info.name)}</bdi><div dir="ltr"></div><label>${tr('Sound')} <input type="range" min="0" max="100" value="${d.volume}"></label></div>`);
      const box = row.querySelector('div'), out = el('<b></b>');
      const show = () => { out.textContent = tr('{n} s', { n: `${d.adjust >= 0 ? '+' : '−'}${Math.abs(d.adjust / 1000).toFixed(2)}` }); };
      const step = (ms) => { d.adjust += ms; this.aligned = true; show(); this.seek(this.T); this.keep(true); };
      for (const ms of [-1000, -100, -20]) box.append(this.button(`− ${Math.abs(ms) / 1000}`, () => step(ms), tr('Move back')));
      box.append(out);
      for (const ms of [20, 100, 1000]) box.append(this.button(`+ ${ms / 1000}`, () => step(ms), tr('Move forward')));
      row.querySelector('input').oninput = (e) => { d.volume = Number(e.target.value); setPref(d.info.login, { volume: d.volume }); this.sound(); this.keep(); };
      show();
      body.append(row);
    });
    this.dialog(tr('Adjust by hand'), body);
  }

  // ---- places

  startHere() { this.from = this.from ? null : this.T; this.keep(true); this.status(0); }

  mark() {
    this.marks.push({ at: this.T, name: tr('Mark {n}', { n: this.marks.length + 1 }) });
    this.marks.sort((a, b) => a.at - b.at);
    this.keep(true);
    this.paint();
    showToast(tr('Mark added'));
  }

  showMarks() {
    const body = el('<div class="sy-list"></div>');
    const fill = () => {
      body.innerHTML = this.marks.length ? '' : `<p class="sy-dim">${tr('No marks yet. Press M while watching to add one.')}</p>`;
      for (const m of this.marks) {
        const row = el(`<div class="sy-fine"><button><bdi>${clock((m.at - this.start) / 1000)}</bdi></button><input class="sy-input" value="${esc(m.name)}" aria-label="${tr('Mark name')}"><button>${tr('Delete')}</button></div>`);
        const [go, drop] = row.querySelectorAll('button');
        go.onclick = () => { if (this.from && m.at < this.from) this.from = null; this.seek(m.at); };
        drop.onclick = () => { this.marks = this.marks.filter((x) => x !== m); this.keep(true); this.paint(); fill(); };
        const name = row.querySelector('input');
        name.onkeydown = (e) => e.stopPropagation();
        name.onchange = () => { m.name = name.value.trim() || tr('Mark {n}', { n: '' }).trim(); this.keep(true); };
        body.append(row);
      }
    };
    fill();
    this.dialog(tr('Marks'), body);
  }

  goTo() {
    const body = el(`<form><label>${tr('Time (hours:minutes:seconds)')}<input class="sy-input" dir="ltr" value="${clock((this.T - this.start) / 1000)}"></label><p class="sy-bad"></p><button class="btn primary">${tr('Go')}</button></form>`);
    const i = body.querySelector('input');
    i.onkeydown = (e) => e.stopPropagation();
    const close = this.dialog(tr('Go to time'), body);
    i.select();
    body.onsubmit = (e) => {
      e.preventDefault();
      const s = seconds(i.value);
      if (s == null || s * 1000 > this.end - this.start) { body.querySelector('.sy-bad').textContent = tr('Write a time such as 1:30, up to {time}', { time: clock((this.end - this.start) / 1000) }); return; }
      this.seek(this.start + s * 1000);
      close();
    };
  }

  pictures() {
    let every = Math.max(1, Math.round((this.end - this.start) / 60000 / 24)), from = this.start;
    const body = el(`<div><p class="sy-dim">${tr('Click a picture to look closer, double-click to go there.')}</p><div class="sy-pics"></div><button class="btn secondary">${tr('Show everything')}</button></div>`);
    const grid = body.querySelector('.sy-pics');
    const fill = () => {
      grid.innerHTML = '';
      for (let k = 0; k < 24; k++) {
        const T = from + k * every * 60000;
        if (T > this.end) break;
        const b = el(`<button><span class="sy-shots">${this.shots(T)}</span><bdi>${clock((T - this.start) / 1000)}</bdi></button>`);
        let timer;
        b.onclick = () => { clearTimeout(timer); timer = setTimeout(() => { if (every > 1) { from = Math.max(this.start, T - every * 60000); every = Math.max(1, Math.round(every / 10)); fill(); } }, 280); };
        b.ondblclick = () => { clearTimeout(timer); close(); this.seek(T); };
        grid.append(b);
      }
    };
    body.querySelector('.btn').onclick = () => { every = Math.max(1, Math.round((this.end - this.start) / 60000 / 24)); from = this.start; fill(); };
    fill();
    const close = this.dialog(tr('Find by pictures'), body, true);
  }

  // The busiest moments of each chat. Many small questions to Kick, so only when asked.
  async peaks() {
    const body = el(`<div><p class="sy-dim">${tr('Moments when the chat was busiest')}</p><div class="pk-list"><p class="sy-dim">${tr('Reading the chat of the whole recording…')}</p></div></div>`), box = body.lastElementChild;
    const close = this.dialog(tr('Chat peaks'), body);
    const parts = this.decks.flatMap((d) => [...new Set(d.segs.map((s) => s.id))].map((id) => ({ d, id })));
    try {
      const all = await readPeaks(invoke, parts.map((p) => p.id), box.firstElementChild);
      if (this.closed) return;
      this.peakList = all.flatMap((r, i) => r.peaks.map((p) => ({ ...p, deck: parts[i].d, at: p.wall - parts[i].d.adjust }))).sort((a, b) => b.times - a.times).slice(0, 12).sort((a, b) => a.at - b.at);
      this.paint();
      if (!body.isConnected) return;
      box.innerHTML = this.peakList.length ? '' : `<p>${tr('No clear peaks in this chat')}</p>`;
      for (const p of this.peakList) {
        const row = peakRow(p, clock((p.at - this.start) / 1000), this.decks.length > 1 ? p.deck.info.name : '');
        row.onclick = () => { if (this.from && p.at < this.from) this.from = null; close(); this.seek(p.at); };
        box.append(row);
      }
      box.querySelector('button')?.focus({ preventScroll: true });
    } catch (e) { if (body.isConnected) box.innerHTML = `<p>${esc(plain(e))}</p>`; }
  }

  // Goes to the moment in which all chats were busiest at once; asked again, to the next one.
  async best() {
    if (this.asked) return;
    this.asked = true;
    try { await this.readMoments(); } catch (e) { if (!this.closed) showToast(plain(e)); return; } finally { this.asked = false; }
    if (this.closed) return;
    const n = this.moments.length;
    if (!n) { showToast(tr('No moment was strong in all the chats at once')); return; }
    this.turn = ((this.turn ?? -1) + 1) % n;
    const m = this.moments[this.turn];
    if (this.from && m.at < this.from) this.from = null;
    this.seek(m.at);
    showToast(`${tr('Shared moment {i} of {n}', { i: this.turn + 1, n })} · ${this.decks.map((d, i) => (m.levels[i] ? `${d.info.name} ×${m.levels[i]}` : '')).filter(Boolean).join(' · ')}`);
  }

  // The first time all chats are read; later it is known, unless the streams were moved against each other.
  // calm: read ahead, slowly and without a word, so that the moments are there when they are asked for
  readMoments(calm) {
    const now = this.decks.map((d) => d.adjust).join();
    if (this.moments && this.momentsFor === now) return Promise.resolve();
    const text = tr('Reading the chats…');
    if (!calm) { this.loudly = true; this.note = text; showToast(text); if (this.reading) invoke('peaks_hurry').catch(() => {}); }
    return (this.reading ||= (async () => {
      const ids = this.decks.map((d) => [...new Set(d.segs.map((s) => s.id))]);
      const timer = setInterval(async () => { if (!this.loudly) return; const s = await invoke('chat_peaks_share', { ids: ids.flat() }).catch(() => 0); if (this.reading) this.note = `${text} ${Math.round(s * 100)}%`; }, 700);
      try {
        this.moments = await invoke('shared_peaks', { calm: Boolean(calm), streams: this.decks.map((d, i) => ({ adjust: d.adjust, ids: ids[i] })) });
        this.momentsFor = now;
        this.turn = null;
        if (!this.closed) this.paint();
      } finally { clearInterval(timer); this.reading = null; if (this.loudly) this.note = ''; this.loudly = false; }
    })());
  }

  // ---- watching with friends

  drawRoom() {
    const b = root.querySelector('.sy-room');
    if (!b) return;
    b.hidden = !this.room;
    if (this.room) { b.textContent = showCode(this.room.code); b.title = tr('Watch with friends'); b.onclick = () => this.friends(); }
  }

  friends() {
    const body = el('<div class="sy-form"></div>'), add = (name, run, cls = 'secondary') => { const b = el(`<button type="button" class="btn ${cls}">${name}</button>`); b.onclick = run; body.append(b); return b; };
    const line = (text) => { const p = el(`<p class="sy-dim">${text}</p>`); body.append(p); return p; };
    if (this.room) {
      const r = this.room, first = this.decks[0];
      body.append(el(`<p class="sy-code" dir="ltr">${showCode(r.code)}</p>`));
      line(tr('Everyone in the room sees the same moment. Anyone can play, pause or skip for all.'));
      const link = `https://kick.com/${first.info.login}/videos/${first.segs[0].id}#streamlign-room=${r.code}`;
      if (rafiq.shareText) add(tr('Send'), () => rafiq.shareText(link), 'primary');
      else if (!rafiq.freshOnHeight) add(tr('Copy the link'), async () => { await invoke('copy_to_clipboard', { text: link }); showToast(tr('Link copied. Your friend opens it with Streamlign.')); }, 'primary');
      add(tr('Leave the room'), () => { r.leave(); this.closeDialog(); });
    } else {
      line(tr('Everyone in the room sees the same moment. Anyone can play, pause or skip for all.'));
      const b = add(tr('Start a room'), async () => {
        b.disabled = true;
        const r = new Room({ invoke, tell: showToast, changed: () => this.drawRoom() });
        try { await r.begin(this); this.drawRoom(); if (body.isConnected) this.friends(); } catch (e) { b.disabled = false; showToast(plain(e)); }
      }, 'primary');
      line(tr('Rooms work through the free service ntfy.sh. It only passes on encrypted notes about the moment being shown.'));
    }
    this.dialog(tr('Watch with friends'), body);
  }

  async share() {
    const T = this.T, deck = [this.decks[this.ear], ...this.decks].find((d) => d?.at(T).seg) || this.decks[0], id = deck.at(T).seg?.id || deck.segs[0].id;
    const text = writeTogether({ at: T, first: { login: deck.info.login, id }, streams: this.decks.map((d) => ({ login: d.info.login, adjust: this.aligned ? d.adjust : null, videos: [...new Set(d.segs.map((s) => s.id))] })) });
    await invoke('copy_to_clipboard', { text });
    showToast(tr('Link copied. In Streamlign it opens all the streams at this moment; elsewhere it opens the recording on Kick.'));
    return text;
  }

  words() {
    const parts = this.decks.map((d) => ({ d, p: d.at(this.T) })).filter((x) => x.p.seg).map(({ d, p }) => ({ id: p.seg.id, name: this.decks.length > 1 ? d.info.name : '', from: () => { const q = d.at(this.T); return q.seg?.id === p.seg.id ? q.file : p.file; }, at: (file) => p.seg.wall + (file - p.seg.file) * 1000 - d.adjust }));
    if (parts.length) this.dialog(tr('Search the whole chat'), searchPanel({ parts, clock: (p, f) => clock((p.at(f) - this.start) / 1000), go: (p, f) => { const t = p.at(f); if (this.from && t < this.from) this.from = null; this.seek(t); } }));
  }

  // ---- saving

  // the dialogs are only for the desktop, so they are fetched when asked for
  async download() { (await import('./kick-film.js')).saveDialog(this); }

  async film() { (await import('./kick-film.js')).filmDialog(this); }

  // ---- the rest

  showStep() {
    const q = (n) => root.querySelector(`[data-do="${n}"]`), n = step();
    q('back10').textContent = n;
    q('back10').title = `${tr('Back {n} s', { n })} (←)`;
    q('on10').textContent = n;
    q('on10').title = `${tr('Forward {n} s', { n })} (→)`;
    q('step').textContent = tr('Skip buttons: {n} s', { n });
  }

  // the picture meant by "zoom": the large one, else the one that is heard
  showLoud() {
    const s = root.querySelector('.sy-loud'), b = root.querySelector('[data-do="louder"]');
    s.max = this.loudMost;
    s.value = this.loud;
    s.title = `${tr('Volume')}: ${this.loud}%`;
    b.textContent = `${tr('Louder sound')}: ${this.loud > 100 ? `${this.loud}%` : tr('Off')}`;
  }

  zoomed() { return this.decks[(this.layout === 'one' || this.layout === 'big' ? this.big : this.ear) ?? 0]?.zoom || this.decks[0].zoom; }

  looper() {
    const me = this;
    return { now: () => me.T, seek: (T) => me.seek(T), clock: (T) => clock((T - me.start) / 1000), get loop() { return me.loop; }, set loop(l) { me.loop = l; me.paint(); } };
  }

  showClear() { const b = root.querySelector('[data-do="clear"]'); b.textContent = `${tr('Clearer picture')}: ${levelName()}`; b.classList.toggle('on', upscaleLevel() > 0); }

  onlySound() {
    this.soundOnly = !this.soundOnly;
    this.box.classList.toggle('sy-sound', this.soundOnly);
    const b = root.querySelector('[data-do="sound"]');
    b.classList.toggle('on', this.soundOnly);
    b.setAttribute('aria-pressed', this.soundOnly);
    this.newHeight();
  }

  // Decoders of televisions seldom take another size on the way, so there each video begins again at the same moment.
  newHeight() {
    if (!rafiq.freshOnHeight) { this.decks.forEach((d) => d.quality(this.height)); return; }
    const T = this.T;
    for (const d of this.decks) { d.hls?.destroy(); d.hls = null; d.seg = null; }
    this.seek(T);
  }

  drawOver() { if (this.over) this.over.chats = this.over.box ? this.mine.map((d) => new Chat(this, this.over.box, d, this.mine.length > 1)) : []; }

  toggleChat() {
    if (this.onWall) { this.chatOpen = false; this.setLayout('grid'); return; }
    const side = root.querySelector('.sy-chat');
    side.hidden = !side.hidden;
    this.chatOpen = !side.hidden;
    if (side.hidden) this.chat = null;
    else this.drawChat();
    root.querySelector('[data-do="chat"]').classList.toggle('on', this.chatOpen);
    this.arrange();
    this.keep();
  }

  // width of one chat column, by dragging its edge
  bindGrip() {
    const side = root.querySelector('.sy-chat'), grip = side.querySelector('.sy-grip');
    const use = (w) => { this.chatWidth = Math.max(200, Math.min(620, Math.round(w))); side.style.setProperty('--w', `${this.chatWidth}px`); };
    use(Number(localStorage.getItem('rafiq_sync_chat_width')) || 290);
    grip.onpointerdown = (e) => {
      grip.setPointerCapture(e.pointerId);
      const n = Number(side.style.getPropertyValue('--n')) || 1, x = e.clientX, was = side.getBoundingClientRect(), way = grip.getBoundingClientRect().left > was.left + was.width / 2 ? 1 : -1;
      grip.onpointermove = (m) => use((was.width + (m.clientX - x) * way) / n);
      grip.onpointerup = grip.onpointercancel = () => { grip.onpointermove = null; localStorage.setItem('rafiq_sync_chat_width', this.chatWidth); };
    };
  }

  drawChat() {
    this.parts?.forEach((p) => p.remove());
    this.parts = [];
    if (this.onWall) {
      const chats = this.mine.map((d) => {
        const part = el(`<section class="ac-part ac-wall" dir="${pageDir()}" style="--c:${COLORS[d.i]}"><h4><button type="button" class="sy-from" style="--c:${COLORS[d.i]}" title="${tr('Listen to {name}', { name: esc(d.info.name) })}"><bdi>${esc(d.info.name)}</bdi></button> <small></small></h4><div class="sy-msgs"></div></section>`);
        part.querySelector('h4 button').onclick = () => this.listen(d.i);
        this.parts[d.i] = part;
        this.wall.append(part);
        const c = new Chat(this, messageBox(part.querySelector('.sy-msgs')), d, false);
        c.label = part.querySelector('small');
        return c;
      });
      this.chat = { jump: (T) => chats.forEach((c) => c.jump(T)), tick: (T) => chats.forEach((c) => c.tick(T)) };
      return;
    }
    const side = root.querySelector('.sy-chat'), bar = side.querySelector('.ac-bar'), body = side.querySelector('.ac-body');
    if (/^\d+$/.test(this.chatMode) && !this.decks[this.chatMode]) this.chatMode = 'all';
    side.querySelector('select').value = this.chatMode;
    const many = this.chatMode === 'all' || this.chatMode === 'split';
    const shown = many ? this.mine.filter((d) => !this.chatOff.has(d.info.login)) : [this.decks[this.chatMode]];
    bar.innerHTML = body.innerHTML = '';
    bar.hidden = !many;
    const chips = {};
    if (many) for (const d of this.mine) {
      const off = this.chatOff.has(d.info.login);
      const b = el(`<button class="ac-chip${off ? ' off' : ''}" style="--c:${COLORS[d.i]}" aria-pressed="${!off}" title="${tr('Show or hide the chat of {name}', { name: esc(d.info.name) })}"><bdi>${esc(d.info.name)}</bdi> <small></small></button>`);
      b.onclick = () => { if (!this.chatOff.delete(d.info.login)) this.chatOff.add(d.info.login); this.drawChat(); this.keep(); };
      chips[d.i] = b;
      bar.append(b);
    }
    side.style.setProperty('--n', this.chatMode === 'split' ? Math.max(1, shown.length) : 1);
    body.classList.toggle('columns', this.chatMode === 'split');
    let box = null;
    const chats = shown.map((d) => {
      if (this.chatMode === 'split') {
        const part = el(`<section class="ac-part" style="--c:${COLORS[d.i]}"><h4><button type="button" class="sy-from" style="--c:${COLORS[d.i]}" title="${tr('Listen to {name}', { name: esc(d.info.name) })}"><bdi>${esc(d.info.name)}</bdi></button> <small></small></h4><div class="sy-msgs"></div></section>`);
        part.querySelector('h4 button').onclick = () => this.listen(d.i);
        body.append(part);
        box = messageBox(part.querySelector('.sy-msgs'));
      } else if (!box) { box = messageBox(el('<div class="sy-msgs"></div>')); body.append(box); }
      const c = new Chat(this, box, d, this.chatMode === 'all' && this.decks.length > 1);
      c.label = this.chatMode === 'split' ? box.parentElement.querySelector('small') : chips[d.i]?.querySelector('small');
      return c;
    });
    this.chat = { jump: (T) => chats.forEach((c) => c.jump(T)), tick: (T) => chats.forEach((c) => c.tick(T)) };
  }

  dialog(title, body, wide, onClose) {
    this.closeDialog?.();
    const d = el(`<div class="sy-dialog${wide ? ' wide' : ''}" role="dialog" aria-label="${esc(title)}"><div class="sy-dhead"><b>${esc(title)}</b><button class="btn secondary" title="${tr('Close')}">${tr('Close')}</button></div></div>`);
    const from = [...root.querySelectorAll('[data-do]')].find((b) => b.textContent === title);
    if (from) d.dataset.icon = from.dataset.do;
    d.append(body);
    const close = () => { d.remove(); this.closeDialog = null; onClose?.(); };
    d.querySelector('.sy-dhead button').onclick = close;
    this.closeDialog = close;
    this.box.append(d);
    if (rafiq.freshOnHeight) body.querySelector('button, input, select')?.focus({ preventScroll: true });      // a remote control starts there
    return close;
  }

  async full() {
    this.wide = !this.wide;
    document.documentElement.classList.toggle('sy-full', this.wide);
    this.awake();
    this.arrange();
    await invoke('set_window_fullscreen', { enabled: this.wide }).catch(() => {});
    this.arrange();
  }

  keep(soon) {
    this.kept = performance.now();
    if (this.closed) return;
    clearTimeout(this.keeper);
    this.keeper = setTimeout(() => this.store(), soon ? 50 : 400);
  }

  store() {
    invoke('sync_remember', { key: this.key, data: this.record() }).catch(() => {});
    if (this.decks.length > 1) return;
    const p = this.decks[0].at(this.T);        // one recording: also the place where the lists continue it
    if (this.T > this.end - 45000 && !p.seg?.live) invoke('remove_viewed_video', { video_id: this.decks[0].segs.at(-1).id, finished: true }).catch(() => {});
    else if (p.seg && this.T - this.first > 30000) invoke('update_viewed_video_position', { video_id: p.seg.id, position_secs: p.file }).catch(() => {});
  }

  record() {
    return { streams: this.streams, names: this.decks.map((d) => d.info.name), start: this.first, at: this.T, from: this.from, marks: this.marks, ear: this.ear, auto: Boolean(this.loudest), layout: this.layout, loud: this.loud, chatMode: this.chatMode, chatOpen: this.chatOpen, chatOff: [...this.chatOff], hidden: [...this.hidden], volumes: this.decks.map((d) => d.volume), ...(this.aligned ? { adjust: this.decks.map((d) => d.adjust) } : {}) };
  }

  key_(e) {
    if (e.key === 'Escape') { if (this.closeDialog) this.closeDialog(); else if (this.wide) this.full(); else return false; return true; }
    if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) && e.target.type !== 'range') return false;
    if (e.ctrlKey || e.altKey || e.metaKey) return false;
    this.awake();
    const far = e.shiftKey;
    if (e.code === 'Space') this.acts.play();
    else if (e.key === 'ArrowLeft') this.seek(this.T - (far ? 6e4 : step() * 1000));
    else if (e.key === 'ArrowRight') this.seek(this.T + (far ? 6e4 : step() * 1000));
    else if (e.code === 'KeyM') this.mark();
    else if (e.code === 'KeyF') this.full();
    else if (e.code === 'KeyC') this.toggleChat();
    else if (e.code === 'KeyA' && this.decks.length > 1) this.automatic(!this.loudest);
    else if (/^Digit[0-6]$/.test(e.code)) this.listen(Number(e.code.slice(5)) - 1);
    else return false;
    return true;
  }

  close() {
    if (this.closed) return;
    clearInterval(this.timer);
    clearTimeout(this.keeper);
    this.store();
    this.closed = true;
    clearTimeout(this.early);
    clearTimeout(this.rest);
    this.room?.leave();
    this.closeDialog?.();
    this.resize.disconnect();
    hush();
    this.over?.close();
    if (this.wide) this.full();
    this.decks.forEach((d) => d.close());
    this.wires?.close();
  }
}

// ------------------------------------------------------------------ chat of one stream at the shown moment; several may share a box

class Chat {
  constructor(owner, box, deck, named) {
    Object.assign(this, { owner, box, deck, queue: [], turn: 0, next: null, busy: false, failed: 0, stale: false, from: named ? { name: deck.info.name, color: COLORS[deck.i], pick: () => owner.listen(deck.i) } : null });
    invoke('fetch_channel_chat_assets', { channel_login: deck.info.login }).catch(() => null).then((a) => { this.assets = a; });
  }

  clockOf(m) { return m.seg.wall + m.offset_ms - m.seg.file * 1000 - this.deck.adjust; }

  own() { return [...this.box.children].filter((r) => r._chat === this); }

  // The shown lines never vanish while others load: a short jump only winds this list, a long one swaps it when the new lines are here.
  jump(T) {
    const p = this.deck.at(T);
    this.box._stick = true;
    if (this.box._flow) this.own().forEach((r) => r.remove());
    else if (!p.seg) this.own().forEach((r) => { if (r._time > T) r.remove(); });
    else if (!this.stale && this.next?.seg.id === p.seg.id) {
      const pos = p.file * 1000, rows = this.own(), last = this.queue.at(-1) || rows.at(-1)?._m, keep = rows.filter((r) => r._time <= T);
      if (last && pos <= Math.max(last.offset_ms, this.upTo || 0) + 20000 && pos >= this.since * 1000 && (keep.length > 20 || keep.length === rows.length)) {
        this.queue.unshift(...rows.slice(keep.length).map((r) => { r.remove(); return r._m; }).filter((m) => !m.gap));
        return;
      }
    }
    this.turn++;
    this.queue = [];
    this.next = null;
    this.busy = false;
    this.failed = 0;
    this.stale = true;
  }

  async more(T) {
    const mine = this.turn, deck = this.deck, p = deck.at(T);
    const seg = this.next ? this.next.seg : p.seg;
    if (!seg || (this.next && this.next.end)) return;
    this.busy = true;
    try {
      const j = await invoke('fetch_vod_comments', this.next ? { video_id: seg.id, cursor: this.next.cursor } : { video_id: seg.id, offset_secs: p.file, before_secs: 40 });
      if (mine !== this.turn) return;
      if (!this.next) {
        this.since = Math.max(0, p.file - 40);
      }
      this.upTo = this.next ? this.upTo + 30000 : (p.file + 30) * 1000;
      for (const c of j.comments) this.queue.push({ ...c, seg });
      this.next = { seg, cursor: j.next_cursor, end: !j.has_next_page };
      this.failed = this.fails = 0;
      this.refused?.remove();
    } catch (_) {                 // each further try waits longer: asking often makes Kick refuse for longer
      if (mine === this.turn) { this.failed = performance.now(); this.fails = (this.fails || 0) + 1; this.sayRefused(p); }
    }
    if (mine === this.turn) { this.busy = false; if (!this.failed && !this.owner.closed) this.tick(this.owner.T); }
  }

  sayRefused(p) {
    if (this.fails < 2 || this.box._flow || !p.seg || this.box.querySelector('.sy-refused')) return;
    const row = this.refused = el(`<div class="sy-gap sy-refused">${esc(tr('Kick is not giving the chat right now. Trying again soon.'))}</div>`);
    row._chat = this;
    row._m = { id: '', offset_ms: p.file * 1000, seg: p.seg, gap: true };
    place(this.box, row, this.clockOf(row._m));
  }

  tick(T) {
    const p = this.deck.at(T);
    if (this.label) this.label.textContent = p.seg ? '' : p.next ? tr('Offline, back in {time}', { time: clock(p.back) }) : tr('This stream has ended');
    if (this.next && p.seg && this.next.seg.id !== p.seg.id) this.jump(T);
    let n = 0;
    const stick = this.box._stick;
    while (p.seg && this.queue.length && this.queue[0].offset_ms <= p.file * 1000 && n++ < 150) {
      const m = this.queue.shift();
      if (this.box._flow) {          // flowing: only what was said just now
        this.stale = false;
        if (m.removed || T - this.clockOf(m) > 3000) { n--; continue; }
        const one = chatLine(m, this.assets, this.from);
        one._chat = this;
        this.box._flow(one);
        continue;
      }
      const row = chatLine(m, this.assets, this.from);
      if (this.stale) {              // earlier lines stay; only those from after this moment leave, and just as the new ones come
        this.stale = false;
        const again = new Set([m, ...this.queue].map((x) => x.id)), now = this.clockOf(m);
        this.own().forEach((r) => { if (r._time > T || again.has(r._m.id)) r.remove(); });
        const last = this.own().at(-1);
        if (last && now - last._time > 30000) { const gap = el(`<div class="sy-gap">${clock((now - this.owner.start) / 1000)}</div>`); gap._chat = this; gap._m = { id: '', offset_ms: m.offset_ms, seg: m.seg, gap: true }; place(this.box, gap, now - 1); }
      }
      row._chat = this;
      row._m = m;
      place(this.box, row, this.clockOf(m));
      if (this.owner.playing && T - this.clockOf(m) < 3000 && !this.box.matches('.oc-list')) speak(m);
    }
    trim(this.box);
    if (n && stick) this.box.scrollTop = this.box.scrollHeight;
    const last = this.queue.at(-1);
    if (!this.busy && p.seg && (!this.next || !last || last.offset_ms < (p.file + 15) * 1000) && performance.now() - (this.failed || -1e9) > Math.min(30000, 4000 * 2 ** ((this.fails || 1) - 1))) this.more(T);
  }
}

// ------------------------------------------------------------------ joining the app

export function opened() {
  if (player?.room) player.room.away = false;
  document.querySelectorAll('video').forEach((v) => { if (!root.contains(v)) v.pause(); });
  if (!root.childElementCount) showHome();
}

export function left() { if (player?.room) player.room.away = true; if (player?.playing) player.play(false); if (player?.wide) player.full(); }

document.addEventListener('visibilitychange', () => { if (!document.hidden && player?.room && state.view === 'sync') player.room.away = false; });
document.addEventListener('keydown', (e) => {
  if (state.view !== 'sync' || !player || player.closed) return;
  if (player.key_(e)) { e.preventDefault(); e.stopImmediatePropagation(); }
}, true);

window.__TAURI__.event.listen('sync-progress', (e) => player?.progress?.(e.payload));

// for tests
window.__rafiqSync = { get player() { return player; }, pick, drawPeople, findTogether, openPlayer, showHome, joinRoom };
