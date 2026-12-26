// Additions to the ordinary player: replay of the last seconds, comments flowing over the picture, the busiest
// moments of a recording's chat, clips one after another, and saving a clip.
import { T } from './strings.js';
import { el, esc } from './kick-allchat.js';
import { Upscaler, LEVELS, upscaleLevel, setUpscale, onTooSlow, onChange } from './kick-upscale.js';
import { OverChat, overPanel, overSettings, peakRow, readPeaks } from './kick-extra.js';

const $ = (id) => document.getElementById(id);
const clock = (s) => { s = Math.max(0, Math.floor(s)); return `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
const plain = (e) => String(e?.message || e).replace(/^Error invoking remote method '[^']+': (Error: )?/, '');
let app, over, clips = null, replay = null, saving = false;

// ---- a small menu over one of the player's buttons

function menu(button, fill) {
  const old = $('kxMenu'), same = old?._for === button;
  old?.remove();
  if (same) return;
  const m = el('<div id="kxMenu" class="kx-menu"></div>');
  m._for = button;
  button.parentElement.append(m);
  m.onclick = (e) => e.stopPropagation();
  m.ondblclick = (e) => e.stopPropagation();
  fill(m);
}
const closeMenu = () => $('kxMenu')?.remove();

// ---- the last seconds once more, then back to the newest moment

function again(seconds) {
  closeMenu();
  const s = app.state, b = app.bounds(), v = $('mainVideo');
  if (s.isVod || !s.activeStream) return;
  if (!s.liveDvrInfo?.available || !b) {
    const at = v.currentTime, i = [...Array(v.buffered.length).keys()].find((k) => v.buffered.start(k) <= at && v.buffered.end(k) >= at - 0.5), from = i === undefined ? at : v.buffered.start(i);
    if (at - from < Math.min(20, seconds - 4)) { app.showToast(T('This channel does not keep recordings of its streams')); return; }
    const back = Math.min(seconds, at - from - 1);
    replay = { login: s.activeStream.channel_login, until: at, last: at - back, dvr: false };
    app.lock(true);
    v.currentTime = at - back;
    return;
  }
  const now = s.isInLiveDvrPlayback ? v.currentTime : b.end - 15;        // the recording is a little behind the stream
  const until = Math.max(replay?.until || 0, now);
  replay = { login: s.activeStream.channel_login, until, last: now - seconds, dvr: true, started: Date.now() };
  app.seekLive(Math.max(0, now - seconds));
}

function watchReplay() {
  if (!replay) return;
  const s = app.state, v = $('mainVideo');
  if (s.isVod || s.activeStream?.channel_login !== replay.login) { replay = null; return; }
  if (replay.dvr && (!s.isInLiveDvrPlayback || typeof s.pendingSeekSecs === 'number' || v.readyState < 2)) { if (!s.isInLiveDvrPlayback && Date.now() - replay.started > 6000) replay = null; return; }
  if (Math.abs(v.currentTime - replay.last) > 12) { replay = null; return; }       // moved by hand: leave it there
  replay.last = v.currentTime;
  if (v.currentTime >= replay.until) { replay = null; app.toLive(); }
}

// ---- comments over the picture

export function feedOver(batch) {
  const s = app?.state;
  if (!over?.box || s.msActive) return;
  const cc = s.config.chat, bad = new Set((cc.blocked_users || []).map((x) => x.toLowerCase())), words = (cc.blocked_keywords || []).map((x) => x.toLowerCase()).filter(Boolean), pos = app.replayPos();
  for (const m of batch) {
    if (m.is_notice || m._modActionRow || m._deleted || (m.is_historical && !m._isVodReplay)) continue;
    if (m._isVodReplay && pos - m._off > 3000) continue;
    if (bad.has((m.sender_login || '').toLowerCase()) || (cc.hide_bots && app.bots.has((m.sender_login || '').toLowerCase())) || words.some((w) => (m.text || '').toLowerCase().includes(w))) continue;
    over.add(m, { emotes: s.thirdPartyEmotes, badges: s.chatBadges }, null);
  }
}

function showOver(m) { m.append(el(`<b class="kx-title">${esc(T('Flowing comments'))}</b>`), overPanel({ list: false })); }

// ---- a clearer picture

function showClear(m) {
  m.append(el(`<b class="kx-title">${esc(T('Clearer picture'))}</b>`), el(`<span class="kx-dim">${esc(T('The graphics card enlarges and sharpens the picture. It helps most when the stream is smaller than the screen.'))}</span>`));
  for (const [n, name] of LEVELS) { const b = el(`<button type="button" class="kx-row${n === upscaleLevel() ? ' kx-on' : ''}">${esc(T(name))}</button>`); b.onclick = () => { setUpscale(n); m.querySelectorAll('.kx-row').forEach((x) => x.classList.toggle('kx-on', x === b)); }; m.append(b); }
}

// ---- where the chat was busiest

async function showPeaks(m) {
  const id = app.vodId(), v = $('mainVideo');
  m.append(el(`<b class="kx-title">${esc(T('Moments when the chat was busiest'))}</b>`));
  const box = el(`<div class="pk-list"><span class="kx-dim">${esc(T('Reading the chat of the whole recording…'))}</span></div>`);
  m.append(box);
  try {
    const [{ peaks }] = await readPeaks(app.invoke, [id], box.firstElementChild);
    if (!m.isConnected) return;
    box.innerHTML = peaks.length ? '' : `<span class="kx-dim">${esc(T('No clear peaks in this chat'))}</span>`;
    for (const p of peaks) { const r = peakRow(p, clock(p.file)); r.onclick = () => { if (app.vodId() === id) { v.currentTime = p.file; v.play().catch(() => {}); } closeMenu(); }; box.append(r); }
  } catch (e) { box.innerHTML = `<span class="kx-dim">${esc(plain(e))}</span>`; }
}

// ---- clips

const autoplay = () => localStorage.getItem('rafiq_clips_stop') !== '1';

export function clipOpened(clip) {
  const s = app.state;
  if (!clips?.list.some((c) => c.slug === clip.slug) || clips.i < 0) {
    const lists = [s.channelVodsList, s.channelProfileVodsList, s.followingClips, s.dashTopClips];
    clips = { list: [...(lists.find((l) => l?.some?.((c) => c.slug === clip.slug)) || [clip])] };
  }
  clips.i = clips.list.findIndex((c) => c.slug === clip.slug);
  drawClip();
}
const clipOn = () => Boolean(clips && app.state.isVod && app.state.activeStream?.stream_id === clips.list[clips.i].slug);
const step = (n) => { const c = clips.list[clips.i + n]; if (c) app.openClip(c); };

function drawClip() {
  const bar = $('clipBar');
  bar.innerHTML = '';
  const key = (name, run, { on = false, off = false } = {}) => { const b = el(`<button type="button" class="btn secondary small${on ? ' kx-on' : ''}"${off ? ' disabled' : ''}>${esc(name)}</button>`); b.onclick = (e) => { e.stopPropagation(); run(b); }; bar.append(b); return b; };
  if (clips.list.length > 1) {
    key(T('Previous clip'), () => step(-1), { off: clips.i < 1 });
    key(T('Next clip'), () => step(1), { off: clips.i >= clips.list.length - 1 });
    key(T('Play one after another'), () => { localStorage.setItem('rafiq_clips_stop', autoplay() ? '1' : '0'); drawClip(); }, { on: autoplay() }).setAttribute('aria-pressed', autoplay());
    bar.append(el(`<span class="kx-dim" dir="ltr">${clips.i + 1} / ${clips.list.length}</span>`));
  }
  const holder = el('<span class="kx-hold"></span>');
  bar.append(holder);
  const b = el(`<button type="button" class="btn secondary small"${saving ? ' disabled' : ''}>${esc(saving ? T('Saving…') : T('Download clip'))}</button>`);
  b.onclick = (e) => { e.stopPropagation(); menu(b, chooseClip); };
  holder.append(b);
}

async function chooseClip(m) {
  m.classList.add('kx-down');
  const clip = clips.list[clips.i];
  m.append(el(`<b class="kx-title">${esc(T('Quality'))}</b>`));
  const wait = el(`<span class="kx-dim">${esc(T('Loading…'))}</span>`);
  m.append(wait);
  try {
    const q = await app.invoke('clip_qualities', { slug: clip.slug });
    wait.remove();
    for (const x of q.list) {
      const b = el(`<button type="button" class="kx-row"><span dir="ltr">${x.height ? `${x.height}p` : ''}</span><small>${esc(x.original ? T('Original') : T('Smaller file'))}</small></button>`);
      b.onclick = () => { closeMenu(); saveClip(clip, x); };
      m.append(b);
    }
  } catch (e) { wait.textContent = plain(e); }
}

async function saveClip(clip, q) {
  if (saving) return;
  saving = true;
  drawClip();
  try {
    const file = await app.invoke('clip_download', { slug: clip.slug, height: q.original ? 0 : q.height, name: `${clip.broadcaster_name} - ${clip.title}` });
    if (file) app.showToast(T('Saved: {name}', { name: file }));
  } catch (e) { app.showToast(plain(e)); }
  saving = false;
  if (clips) drawClip();
}

// ---- joining the player

// the switch in the player's menu and on the settings page
export function sharpen(on) { if (on !== upscaleLevel() > 0) setUpscale(on ? 1 : 0); }

export function setup(given) {
  app = given;
  const v = $('mainVideo');
  over = new OverChat($('videoStage'), { list: false });
  const press = (id, fill) => { $(id).onclick = (e) => { e.stopPropagation(); menu($(id), fill); }; };
  press('btnReplay', (m) => { m.append(el(`<b class="kx-title">${esc(T('Replay the last seconds'))}</b>`)); for (const n of [30, 60, 90]) { const b = el(`<button type="button" class="kx-row">${esc(T('Replay {n} s', { n }))}</button>`); b.onclick = () => again(n); m.append(b); } });
  press('btnFlow', showOver);
  press('btnPeaks', showPeaks);
  press('btnClear', showClear);
  onTooSlow(app.showToast);
  onChange((n) => { const p = app.state.config?.player; if (p && Boolean(p.enhanced_sharpness) !== n > 0) { p.enhanced_sharpness = n > 0; app.persist(); } });
  new Upscaler(v);
  document.addEventListener('click', (e) => { if (!e.target.closest?.('#kxMenu')) closeMenu(); });
  v.addEventListener('ended', () => { if (clipOn() && autoplay()) step(1); });
  let shown = '';
  setInterval(() => {
    const s = app.state, watching = s.view === 'watch' && Boolean(s.activeStream) && !s.msActive, clip = clipOn(), now = `${s.activeStream?.stream_id || s.activeStream?.channel_login}:${s.isVod}`;
    if (now !== shown) { shown = now; over.clear(); if (!clip) closeMenu(); }
    if (clips && !clip && !s.activeStream) clips = null;
    $('clipBar').classList.toggle('hidden', !clip);
    $('btnReplay').classList.toggle('hidden', !watching || s.isVod);
    $('btnPeaks').classList.toggle('hidden', !watching || !app.vodId());
    $('btnClear').classList.toggle('active', upscaleLevel() > 0);
    $('btnFlow').classList.toggle('hidden', clip);
    $('btnFlow').classList.toggle('active', overSettings().mode === 'flow');
    over.hold(v.paused || v.readyState < 3);
    watchReplay();
  }, 300);
}
