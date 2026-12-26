// Additions to the ordinary player: replay of the last seconds, comments flowing over the picture, the busiest
// moments of a recording's chat, clips one after another, and saving a clip.
import { T } from './strings.js';
import { el, esc } from './kick-allchat.js';
import { Upscaler, LEVELS, upscaleLevel, setUpscale, onTooSlow, onChange } from './kick-upscale.js';
import { start as startChat, speak, quickPanel, searchPanel } from './kick-chat.js';
import { toolBox } from './kick-tools.js';
import { Captions, captionPanel, captionLang } from './kick-captions.js';
import { savePicture } from './kick-shot.js';
import { OverChat, overPanel, overSettings, peakRow, readPeaks } from './kick-extra.js';
import { Zoom, STEPS, step, setStep, after, STUTTER, stutter, setStutter, catching, setCatching, catchRate, Watcher, loopPanel } from './kick-watch.js';

const $ = (id) => document.getElementById(id);
const clock = (s) => { s = Math.max(0, Math.floor(s)); return `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
const plain = (e) => String(e?.message || e).replace(/^Error invoking remote method '[^']+': (Error: )?/, '');
let app, over, captions, zoom, watcher, clips = null, replay = null, saving = false, loop = null, rec = null, asking = 0;

// ---- a small menu over one of the player's buttons

function menu(button, fill) {
  const old = $('kxMenu'), same = old?._for === button;
  old?.remove();
  if (same) return;
  const m = el('<div id="kxMenu" class="kx-menu"></div>');
  m._for = button;
  const chat = button.closest('.chat-panel');            // the box of the chat field cuts off what is taller, and is a form of its own
  if (chat) { m.classList.add('kx-chat'); m.style.bottom = `${chat.getBoundingClientRect().bottom - button.getBoundingClientRect().top + 12}px`; }
  (chat || button.parentElement).append(m);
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

// ---- after a stutter

const memo = {};
export const catchUp = (video, hls) => (replay ? 1 : catchRate(memo, hls, video));

function missed(n) {
  if (stutter() === 'live') return;
  if (stutter() === 'stay') { again(n + 2); return; }
  $('kxMissed')?.remove();
  const b = el(`<div id="kxMissed" class="kx-missed"><button type="button">${esc(T('Watch the {n} s you missed', { n }))}</button><button type="button" aria-label="${esc(T('Close'))}">✕</button></div>`), [yes, no] = b.children;
  yes.onclick = (e) => { e.stopPropagation(); b.remove(); again(n + 2); };
  no.onclick = (e) => { e.stopPropagation(); b.remove(); };
  $('videoStage').append(b);
  setTimeout(() => b.remove(), 15000);
}

// ---- length of a skip

export const skipIcon = (back, n, size = 20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${back ? '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><polyline points="3 3 3 8 8 8"/>' : '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><polyline points="21 3 21 8 16 8"/>'}<text x="12" y="15.4" text-anchor="middle" font-size="9" font-weight="700" fill="currentColor" stroke="none">${n}</text></svg>`;
function drawSteps() {
  const n = step(30), was = $('btnSeekBack');
  if (was.dataset.n === `${n}${T('Zoom')}`) return;
  was.dataset.n = `${n}${T('Zoom')}`;
  for (const [id, back] of [['btnSeekBack', true], ['btnSeekFwd', false]]) { $(id).innerHTML = skipIcon(back, n); $(id).title = T(back ? 'Back {n} s' : 'Forward {n} s', { n }); }
}

// ---- rows in the player's settings menu

export function playerRows(m) {
  const at = $('psOpenShortcuts').previousElementSibling;
  const row = (name, value, run) => {
    const b = el(`<button type="button" class="ps-row"><span>${esc(name)}</span><span class="ps-val-wrap"><span></span></span></button>`), v = b.querySelector('.ps-val-wrap span');
    v.textContent = value();
    b.onclick = (e) => { e.stopPropagation(); run(); v.textContent = value(); };
    at.before(b);
    return b;
  };
  row(T('Zoom'), () => `${Math.round(zoom.k * 10) / 10}×`, () => { zoom.next(); if (zoom.k === 1.5) app.showToast(T('Ctrl + wheel to zoom, drag to move')); });
  row(T('Skip buttons'), () => T('{n} s', { n: step(30) }), () => { setStep(after(STEPS, step(30))); drawSteps(); });
  row(T('Volume up to 200%'), () => T(app.state.config.player.audio_boost_200 ? 'On' : 'Off'), () => app.boost());
  if (app.state.isVod) return;
  row(T('After a stutter'), () => T(STUTTER.find(([k]) => k === stutter())[1]), () => setStutter(after(STUTTER.map(([k]) => k), stutter())));
  row(T('Catch up with live gently'), () => T(catching() ? 'On' : 'Off'), () => setCatching(!catching()));
}

// ---- a part again and again

const video = () => $('mainVideo');
const looper = { now: () => video().currentTime, seek: (s) => { video().currentTime = s; }, clock, get loop() { return loop; }, set loop(l) { loop = l && { ...l, of: app.state.activeStream?.stream_id }; band(); } };
function band() {
  let b = $('kxBand');
  const all = app.bounds();
  if (!loop || !all?.duration) { b?.remove(); return; }
  if (!b) { b = el('<div id="kxBand" class="kx-band"></div>'); $('dvrTrack').append(b); }
  const x = (s) => ((s - all.start) / all.duration) * 100;
  b.style.left = `${x(loop.a)}%`;
  b.style.width = loop.b ? `${x(loop.b) - x(loop.a)}%` : '2px';
}
function watchLoop() {
  if (!loop) return;
  if (!app.state.isVod || app.state.activeStream?.stream_id !== loop.of) { loop = null; band(); return; }
  band();
  const v = video(), end = loop.b && Math.min(loop.b, v.duration - 0.4 || loop.b);
  if (end && !v.seeking && v.currentTime >= end && v.currentTime < end + 2) v.currentTime = loop.a;
}

// ---- saving the live stream

const live = () => { const s = app.state; return !s.isVod && !s.msActive && s.activeStream ? s.activeStream.channel_login : ''; };
function showRecord(m) {
  m.append(el(`<b class="kx-title">${esc(T('Record'))}</b>`));
  const key = (name, run) => { const b = el(`<button type="button" class="kx-row">${esc(name)}</button>`); b.onclick = () => { closeMenu(); run(); }; m.append(b); };
  const login = live(), fail = (e) => app.showToast(plain(e));
  if (rec?.on) key(T('Stop and save'), () => { app.invoke('record_stop', { login }).catch(fail); });
  else key(T('Start recording'), async () => { try { await app.invoke('record_start', { login, height: app.state.hls?.levels?.[app.state.hls.currentLevel]?.height || 0 }); rec = { on: true, seconds: 0 }; drawRecord(); } catch (e) { fail(e); } });
  key(T('Open the folder'), () => app.invoke('record_folder').catch(fail));
  m.append(el(`<span class="kx-dim">${esc(T('Your own channel is recorded without a limit. Of other channels up to 3 minutes are saved, because Kick only allows keeping recordings of your own channel.'))}</span>`));
}
function drawRecord() {
  const b = $('btnRecord'), text = rec?.on ? clock(rec.seconds).replace(/^0:/, '') : '';
  b.classList.toggle('kx-rec', Boolean(rec?.on));
  if (b.dataset.n === text) return;
  b.dataset.n = text;
  b.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.500" fill="currentColor"/></svg>${text ? `<span dir="ltr">${text}</span>` : ''}`;
}
async function askRecord() {
  const login = live();
  if (!login) { rec = null; return; }
  const r = await app.invoke('record_state', { login }).catch(() => null);
  if (login !== live() || !r) return;
  if (r.file) app.showToast(T('Saved: {name}', { name: r.file })); else if (r.error) app.showToast(plain(r.error));
  rec = r;
  drawRecord();
}

// ---- comments over the picture

export function feedOver(batch) {
  const s = app?.state;
  if (!over || s.msActive) return;
  const cc = s.config.chat, bad = new Set((cc.blocked_users || []).map((x) => x.toLowerCase())), words = (cc.blocked_keywords || []).map((x) => x.toLowerCase()).filter(Boolean), pos = app.replayPos();
  for (const m of batch) {
    if (m.is_notice || m._modActionRow || m._deleted || (m.is_historical && !m._isVodReplay)) continue;
    if (m._isVodReplay && pos - m._off > 3000) continue;
    if (bad.has((m.sender_login || '').toLowerCase()) || (cc.hide_bots && app.bots.has((m.sender_login || '').toLowerCase())) || words.some((w) => (m.text || '').toLowerCase().includes(w))) continue;
    speak(m);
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
  m.append(el(`<b class="kx-title">${esc(T('Search the whole chat'))}</b>`), searchPanel({ parts: [{ id, name: '', from: () => v.currentTime }], clock: (_, f) => clock(f), go: (_, f) => { if (app.vodId() === id) { v.currentTime = f; v.play().catch(() => {}); } } }));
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
const turn = (n) => { const c = clips.list[clips.i + n]; if (c) app.openClip(c); };

function drawClip() {
  const bar = $('clipBar');
  bar.innerHTML = '';
  const key = (name, run, { on = false, off = false } = {}) => { const b = el(`<button type="button" class="btn secondary small${on ? ' kx-on' : ''}"${off ? ' disabled' : ''}>${esc(name)}</button>`); b.onclick = (e) => { e.stopPropagation(); run(b); }; bar.append(b); return b; };
  if (clips.list.length > 1) {
    key(T('Previous clip'), () => turn(-1), { off: clips.i < 1 });
    key(T('Next clip'), () => turn(1), { off: clips.i >= clips.list.length - 1 });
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
    m.append(toolBox(app.invoke, () => { if (m.isConnected) { m.innerHTML = ''; chooseClip(m); } }));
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
  startChat(app.invoke);
  const press = (id, fill) => { $(id).onclick = (e) => { e.stopPropagation(); menu($(id), fill); }; };
  const v = $('mainVideo');
  captions = new Captions($('videoStage'), v, () => (app.state.view === 'watch' && !app.state.msActive && !app.state.inMiniPlayer ? app.state.hls : null));
  press('btnCaptions', (m) => m.append(el(`<b class="kx-title">${esc(T('Captions'))}</b>`), captionPanel(() => captions)));
  $('btnCaptions').innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.500"/><path d="M10.500 10.200a2 2 0 1 0 0 3.600M17 10.200a2 2 0 1 0 0 3.600"/></svg>';
  $('btnScreenshot').onclick = () => { if (v.videoWidth) savePicture(app.invoke, [v], app.state.activeStream?.channel_name || app.state.activeStream?.channel_login || 'Streamlign').then(app.showToast, (e) => app.showToast(plain(e))); };
  over = new OverChat($('videoStage'), { list: false });
  press('btnReplay', (m) => { m.append(el(`<b class="kx-title">${esc(T('Replay the last seconds'))}</b>`)); for (const n of [30, 60, 90]) { const b = el(`<button type="button" class="kx-row">${esc(T('Replay {n} s', { n }))}</button>`); b.onclick = () => again(n); m.append(b); } });
  press('btnFlow', showOver);
  press('btnRecord', showRecord);
  press('btnLoop', (m) => m.append(el(`<b class="kx-title">${esc(T('Repeat a part'))}</b>`), loopPanel(looper)));
  $('btnLoop').innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/></svg>';
  zoom = new Zoom($('videoStage'), v, () => app.state.view === 'watch' && !app.state.msActive && !app.state.inMiniPlayer);
  watcher = new Watcher(v, missed);
  drawSteps();
  drawRecord();
  press('btnPeaks', showPeaks);
  press('btnQuick', (m) => m.append(el(`<b class="kx-title">${esc(T('Ready messages'))}</b>`), quickPanel({ write: app.write, now: app.written }, closeMenu)));
  $('btnQuick').title = T('Ready messages');
  press('btnClear', showClear);
  onTooSlow(app.showToast);
  onChange((n) => { const p = app.state.config?.player; if (p && Boolean(p.enhanced_sharpness) !== n > 0) { p.enhanced_sharpness = n > 0; app.persist(); } });
  new Upscaler(v);
  document.addEventListener('click', (e) => { if (!e.target.closest?.('#kxMenu')) closeMenu(); });
  v.addEventListener('ended', () => { if (clipOn() && autoplay()) turn(1); });
  let shown = '';
  setInterval(() => {
    const s = app.state, watching = s.view === 'watch' && Boolean(s.activeStream) && !s.msActive, clip = clipOn(), now = `${s.activeStream?.stream_id || s.activeStream?.channel_login}:${s.isVod}`;
    if (now !== shown) { shown = now; over.clear(); watcher.moved(); $('kxMissed')?.remove(); zoom.set(1); rec = null; drawRecord(); if (!clip) closeMenu(); }
    if (clips && !clip && !s.activeStream) clips = null;
    $('clipBar').classList.toggle('hidden', !clip);
    $('btnReplay').classList.toggle('hidden', !watching || s.isVod);
    $('btnPeaks').classList.toggle('hidden', !watching || !app.vodId());
    $('btnClear').classList.toggle('active', upscaleLevel() > 0);
    $('btnCaptions').classList.toggle('hidden', !watching || !captions.tracks.length);
    $('btnCaptions').classList.toggle('active', Boolean(captionLang()));
    $('btnFlow').classList.toggle('hidden', clip);
    $('btnFlow').classList.toggle('active', overSettings().mode === 'flow');
    $('videoStage').classList.toggle('kx-tight', $('videoStage').clientWidth < 820);
    over.hold(v.paused || v.readyState < 3);
    watchReplay();
    drawSteps();
    $('btnQuick').classList.toggle('hidden', $('btnEmotePicker').classList.contains('hidden'));
    $('btnRecord').classList.toggle('hidden', !watching || !live() || Boolean(s.isChannelOffline));
    $('btnLoop').classList.toggle('hidden', !watching || !s.isVod);
    $('btnLoop').classList.toggle('active', Boolean(loop));
    watchLoop();
    if (zoom.k > 1 && (!watching || s.inMiniPlayer)) zoom.set(1);
    if (watching && !s.isVod && !s.isInLiveDvrPlayback && !s.liveVodActive && !replay && Date.now() > (s.dvrSeekLockUntil || 0)) watcher.tick(s.hls); else watcher.moved();
    if (Date.now() - asking > 1000 && watching) { asking = Date.now(); askRecord(); }
  }, 300);
}
