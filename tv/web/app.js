// The TV pages: made for a remote control and seen from across the room.
import { invoke, listen, start, follows, kick, showPicture } from './shims.js';
import { T, setLang, LANGS } from './strings.js';
import { setAppLanguage, getAppLanguage, t } from './i18n.js';
import { AllLive, WITH_CHATS, LAYOUT_ICONS, COLORS, placeWithChats, putAt, esc, el } from './kick-allchat.js';
import { move, focusFirst, focusOn } from './remote.js';

const $ = (s, from = document) => from.querySelector(s);
const page = $('#page'), rail = $('#rail');
export const state = { view: 'home', localFollows: follows() };

let toastTimer;
export function showToast(text) {
  const b = $('#toast');
  b.textContent = text;
  b.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { b.hidden = true; }, 4000);
}
const plain = (e) => String(e?.message || e);

window.__TAURI__ = { event: { listen } };
export const rafiq = { state, showToast, invoke, sharedDeps: { invoke, showToast, follows: () => follows().map((f) => f.login) } };

const few = (n) => new Intl.NumberFormat(getAppLanguage(), { notation: 'compact', maximumFractionDigits: 1 }).format(n || 0);
const span = (s) => { s = Math.max(0, Math.floor(s)); return `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
const ago = (iso) => { const d = (Date.now() - Date.parse(iso)) / 86400000, f = new Intl.RelativeTimeFormat(getAppLanguage(), { numeric: 'auto' }); return d < 1 ? f.format(-Math.round(d * 24), 'hour') : f.format(-Math.round(d), 'day'); };

// ------------------------------------------------------------------ pages

const ICON = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const PAGES = [
  ['search', () => t('search_title'), '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.300-4.300"/>', showSearch],
  ['home', () => t('nav_home'), '<path d="m3 11 9-8 9 8v10h-6v-6H9v6H3z"/>', showHome],
  ['following', () => t('nav_following'), '<path d="M20.800 5.600a5.500 5.500 0 0 0-7.800 0L12 6.700l-1-1.100a5.500 5.500 0 1 0-7.800 7.800L12 22l8.800-8.600a5.500 5.500 0 0 0 0-7.800z"/>', showFollowing],
  ['sync', () => T('Watch together'), '<rect x="3" y="4" width="8" height="16" rx="1"/><rect x="13" y="4" width="8" height="16" rx="1"/>', showSync],
  ['browse', () => t('nav_browse'), '<circle cx="12" cy="12" r="9"/><path d="m15.500 8.500-2 5-5 2 2-5z"/>', showBrowse],
  ['settings', () => t('nav_settings'), '<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l2.800 2.800M16.200 16.200 19 19M19 5l-2.800 2.800M7.800 16.200 5 19"/>', showSettings],
];

let turn = 0, before = [];           // `before`: the pages behind this one
let sync = null, live = null;

function drawRail() {
  rail.innerHTML = '';
  for (const [id, name, icon] of PAGES) {
    const b = el(`<button data-page="${id}">${ICON(icon)}<span>${esc(name())}</span></button>`);
    b.onclick = () => go(id);
    rail.append(b);
  }
}

function go(id, arg, back = false) {
  const p = PAGES.find((x) => x[0] === id);
  if (!back) before = p ? [] : [...before, here];
  here = { id, arg };
  state.view = id;
  turn++;
  live?.close();
  live = null;
  $('#view-live').hidden = true;
  $('#view-sync').hidden = id !== 'sync';
  page.hidden = id === 'sync';
  document.body.classList.remove('playing', 'idle');
  if (id !== 'sync') sync?.left();
  rail.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.page === id));
  page.innerHTML = '';
  page.scrollTop = 0;
  (p ? p[3] : { channel: showChannel, category: showCategory }[id])(arg, turn);
}
let here = { id: 'home' };

// A row or a grid of cards, filled when its data arrives. Says so when there is none.
function part(title, load, draw, { grid = false, empty = '' } = {}) {
  const mine = turn;
  const box = el(`<section class="part"><h2>${esc(title)}</h2><div class="${grid ? 'grid' : 'row'}"><p class="dim">${esc(T('Loading…'))}</p></div></section>`);
  page.append(box);
  const inner = box.lastElementChild;
  load().then((list) => {
    if (mine !== turn) return;
    inner.innerHTML = '';
    if (!list?.length) { if (empty) inner.append(el(`<p class="dim">${esc(empty)}</p>`)); else box.remove(); return; }
    inner.append(...list.map(draw));
    withWhom(inner);
    if (!document.activeElement || document.activeElement === document.body) focusFirst(page);
  }).catch((e) => {
    if (mine !== turn) return;
    inner.innerHTML = '';
    inner.append(el(`<p class="dim">${esc(plain(e))}</p>`));
  });
  return box;
}

// pictures are fetched when their card comes near
const near = new IntersectionObserver((list) => { for (const x of list) if (x.isIntersecting) { near.unobserve(x.target); showPicture($('.pic img', x.target), x.target._picture); } }, { rootMargin: '400px' });

function card(picture, title, name, extra, { avatar = '', left = '', right = '', live: on = false } = {}) {
  const c = el(`<button class="card"><span class="pic"><img alt="">${on ? `<b class="live">${esc(T('Live now'))}</b>` : ''}${left ? `<i class="l">${esc(left)}</i>` : ''}${right ? `<i class="r">${esc(right)}</i>` : ''}</span>
    <span class="text">${avatar ? `<img src="${esc(avatar)}" alt="">` : ''}<span><b dir="auto">${esc(title)}</b><em hidden></em><small dir="auto">${esc(name)}</small><small dir="auto">${esc(extra)}</small></span></span></button>`);
  c._picture = picture;
  near.observe(c);
  return c;
}

function liveCard(s) {
  const c = card(s.thumbnail_url, s.title || s.channel_name, s.channel_name, s.game_name, { avatar: s.avatar_url, left: few(s.viewer_count), right: s.started_at ? span((Date.now() - Date.parse(s.started_at)) / 1000) : '', live: true });
  c._with = { login: s.channel_login, name: s.channel_name, game: s.game_name, title: s.title };
  c.onclick = () => options(c, { login: s.channel_login, name: s.channel_name });
  return c;
}

function videoCard(v) {
  const c = card(v.thumbnail_url, v.title || v.channel_name, v.channel_name, v.game_name, { avatar: v.avatar_url, left: ago(v.created_at), right: span(v.length_seconds), live: v.is_live });
  c._with = { id: v.id, login: v.channel_login };
  c.onclick = () => options(c, { login: v.channel_login, name: v.channel_name, id: v.id });
  return c;
}

const channelCard = (s) => {
  const c = el(`<button class="who"><img src="${esc(s.avatar_url || 'icon.png')}" alt=""><span><b>${esc(s.channel_name || s.name || s.channel_login)}</b><small>${s.is_live ? `<b class="live">${esc(T('Live now'))}</b>` : esc(s.followers ? T('{n} followers', { n: few(s.followers) }) : '')}</small></span></button>`);
  c.onclick = () => go('channel', s.channel_login || s.login);
  return c;
};

const gameCard = (g) => {
  const c = el(`<button class="game"><img src="${esc(g.box_art_url)}" alt="" loading="lazy"><b dir="auto">${esc(g.name)}</b><small>${esc(t('unit_viewers', { n: few(g.viewers_count) }))}</small></button>`);
  c.onclick = () => go('category', g.name);
  return c;
};

// Under the title: who was on air with them.
async function withWhom(box) {
  const cards = [...box.querySelectorAll('.card')].filter((c) => c._with);
  if (!cards.length) return;
  const known = [...new Set([...follows().map((f) => f.login), ...cards.map((c) => c._with.login)])];
  const found = await invoke('with_whom', { known, items: cards.map((c, i) => ({ key: String(i), ...c._with })) }).catch(() => ({}));
  cards.forEach((c, i) => {
    const f = found[i], people = f ? [...f.sure, ...f.same] : [];
    if (!people.length) return;
    const names = people.length > 1 ? T('{name} and {n} more', { name: people[0].name, n: people.length - 1 }) : people[0].name;
    c._people = people;
    const e = $('em', c);
    e.textContent = T(f.sure.length ? 'With {names}' : 'Same time as {names}', { names });
    e.hidden = false;
  });
}

function showHome() {
  const lang = localStorage.getItem('streams_lang') || '', languages = lang ? [lang] : [];
  if (follows().length) part(t('nav_following'), () => invoke('fetch_followed_live'), liveCard);
  part(t('dash_row_popular'), async () => (await invoke('fetch_top_streams_page', { limit: 24, languages })).streams, liveCard, { grid: true });
}

function addByName(done) {
  const f = el(`<form class="add"><input placeholder="${esc(T('Add a channel by name'))}" spellcheck="false" autocomplete="off"><button>${esc(T('Add'))}</button></form>`);
  f.onsubmit = async (e) => {
    e.preventDefault();
    const input = $('input', f), login = input.value.trim().replace(/^.*kick\.com\//i, '').replace(/^@/, '').split(/[/?]/)[0].toLowerCase();
    if (!login) return;
    const p = await invoke('fetch_user_profile', { login }).catch(() => null);
    if (!p) { showToast(T('No Kick channel named {name}', { name: login })); return; }
    input.value = '';
    done(login, p);
  };
  return f;
}

function showFollowing() {
  page.append(el(`<h1>${esc(t('nav_following'))}</h1>`), addByName(async (login) => { state.localFollows = await invoke('toggle_local_follow', { login, want_follow: true }); go('following'); }));
  if (!follows().length) { page.append(el(`<p class="dim">${esc(T('Add a channel by name'))}</p>`)); focusFirst(page); return; }
  part(T('Live now'), () => invoke('fetch_followed_live'), liveCard);
  part(t('ch_view_vods'), () => invoke('fetch_followed_recent_vods', { limit: 24 }), videoCard);
  part(t('nav_following'), async () => follows(), (f) => channelCard({ ...f, channel_name: f.name }), { grid: true });
}

let words = '';
function showSearch(_a, mine) {
  const f = el(`<form class="add big"><input placeholder="${esc(t('search_title'))}" value="${esc(words)}" spellcheck="false" autocomplete="off"><button>${esc(t('search_title'))}</button></form>`);
  const out = el('<div></div>');
  let timer, n = 0;
  const run = async () => {
    const q = $('input', f).value.trim(), k = ++n;
    words = q;
    if (!q) { out.innerHTML = ''; return; }
    if ((q.match(/[\p{L}\p{N}]/gu) || []).length < 3) { out.innerHTML = `<p class="dim">${esc(T('Type at least 3 letters'))}</p>`; return; }
    const r = await invoke('search_all', { query: q }).catch((e) => { showToast(plain(e)); return null; });
    if (!r || k !== n || mine !== turn) return;
    out.innerHTML = '';
    const row = (title, list, draw, cls = 'row') => { if (!list.length) return; const s = el(`<section class="part"><h2>${esc(title)}</h2><div class="${cls}"></div></section>`); s.lastElementChild.append(...list.map(draw)); out.append(s); withWhom(s); };
    row(T('Live now'), r.live_streams, liveCard);
    row(t('search_ac_ch'), r.channels, channelCard);
    row(t('nav_browse'), r.categories, gameCard);
    row(t('ch_view_vods'), r.videos, videoCard);
    if (!out.childElementCount) out.append(el(`<p class="dim">${esc(T('Not found on Kick'))}</p>`));
  };
  $('input', f).oninput = () => { clearTimeout(timer); timer = setTimeout(run, 450); };
  f.onsubmit = (e) => { e.preventDefault(); clearTimeout(timer); run().then(() => focusFirst(out)); };
  page.append(f, out);
  focusOn($('input', f));
  if (words) run();
}

function showBrowse() {
  page.append(el(`<h1>${esc(t('nav_browse'))}</h1>`));
  part('', async () => { const [a, b] = await Promise.all([1, 2].map((after) => invoke('fetch_top_games_page', { limit: 30, after }))); return [...a.games, ...b.games]; }, gameCard, { grid: true }).classList.add('games');
}

function showCategory(name) {
  page.append(el(`<h1 dir="auto">${esc(name)}</h1>`));
  part(T('Live now'), async () => (await invoke('fetch_top_streams_page', { game: name, limit: 30 })).streams, liveCard, { grid: true, empty: T('This stream has ended') });
}

async function showChannel(login, mine) {
  page.append(el(`<p class="dim">${esc(T('Loading…'))}</p>`));
  const a = await invoke('fetch_channel_about', { login }).catch((e) => { if (mine === turn) { page.innerHTML = ''; page.append(el(`<p>${esc(plain(e))}</p>`)); focusOn(rail.querySelector('button')); } return null; });
  if (!a || mine !== turn) return;
  page.innerHTML = '';
  const top = el(`<header class="channel"><img src="${esc(a.avatar_url || 'icon.png')}" alt=""><div><h1>${esc(a.display_name)}</h1><p class="dim">${esc(T('{n} followers', { n: few(a.followers_count) }))}</p></div><div class="tools"></div></header>`);
  page.append(top);
  const now = await invoke('fetch_channel_live_status', { login }).catch(() => null);
  if (mine !== turn) return;
  if (now) { const b = el(`<button class="main">${esc(t('ch_watch_live'))}</button>`); b.onclick = () => openLive([{ login, name: a.display_name }]); $('.tools', top).append(b); }
  $('.tools', top).append(followButton(login));
  focusFirst(top);
  part(t('ch_view_vods'), () => invoke('fetch_channel_videos', { login }), videoCard, { grid: true, empty: T('This recording is not available. It may be deleted or for subscribers only.') });
}

function followButton(login) {
  const on = () => follows().some((f) => f.login === login), b = el('<button></button>');
  const draw = () => { b.textContent = on() ? t('ctx_unfollow') : t('follow'); };
  b.onclick = async () => { state.localFollows = await invoke('toggle_local_follow', { login, want_follow: !on() }).catch((e) => { showToast(plain(e)); return follows(); }); draw(); };
  draw();
  return b;
}

const STREAM_LANGS = ['ar', 'en', 'es', 'pt', 'fr', 'de', 'it', 'pl', 'ru', 'tr', 'ja', 'ko', 'zh', 'id'];
function showSettings() {
  page.append(el(`<h1>${esc(t('nav_settings'))}</h1>`));
  const choices = (title, list, now, pick) => {
    const s = el(`<section class="part"><h2>${esc(title)}</h2><div class="chips"></div></section>`);
    for (const [id, name] of list) { const b = el(`<button class="${id === now ? 'on' : ''}">${esc(name)}</button>`); b.onclick = () => pick(id); s.lastElementChild.append(b); }
    page.append(s);
  };
  choices(T('Language'), [['auto', t('lang_auto')], ...Object.entries(LANGS)], localStorage.getItem('lang') || 'auto', async (id) => { localStorage.setItem('lang', id); await language(); go('settings'); });
  const own = (c) => new Intl.DisplayNames([c], { type: 'language' }).of(c);
  choices(`${t('dash_row_popular')}: ${t('lang_label')}`, [['', t('lang_all')], ...STREAM_LANGS.map((c) => [c, own(c)])], localStorage.getItem('streams_lang') || '', (id) => { localStorage.setItem('streams_lang', id); go('settings'); });
  page.append(el('<p class="dim about">Streamlign · AGPL-3.0 · github.com/MLOTRAI/Streamlign<br>Not made or endorsed by Kick. Based on XtraPlus Desktop by razeNFR.</p>'));
  focusFirst(page);
}

// ------------------------------------------------------------------ choosing what to do with a card

function dialog(title) {
  const from = document.activeElement;
  const d = el(`<div class="over"><div class="box" role="dialog" aria-label="${esc(title)}"><h2 dir="auto">${esc(title)}</h2></div></div>`);
  d._close = () => { d.remove(); if (from?.isConnected) focusOn(from); };
  document.body.append(d);
  return d;
}

function options(c, s) {
  const d = dialog($('.text b', c)?.textContent || s.name), box = $('.box', d);
  const add = (name, run, cls = '') => { const b = el(`<button class="${cls}" dir="auto">${esc(name)}</button>`); b.onclick = () => { d._close(); run(); }; box.append(b); };
  add(t('ch_watch_lbl'), () => (s.id ? openRecording([{ login: s.login, videos: [s.id] }]) : openLive([s])), 'main');
  add(T('Watch with those who were live at the same time'), () => chooseShared(s));
  if (here.id !== 'channel' || here.arg !== s.login) add(s.name, () => go('channel', s.login));
  box.append(followButton(s.login));
  focusFirst(d);
}

async function chooseShared(s) {
  const d = dialog(T('Watch with those who were live at the same time')), box = el('<div class="shared"></div>');
  $('.box', d).classList.add('wide');
  $('.box', d).append(box);
  const { SharedPanel } = await import('./kick-shared.js');
  const people = document.activeElement?._people || [];
  new SharedPanel(box, { ...rafiq.sharedDeps, follows: () => [...new Set([...follows().map((f) => f.login), ...people.map((p) => p.login)])], watch: (streams) => { d._close(); openRecording(streams, s.id ? null : 'now'); } }, { login: s.login, id: s.id || '' }).load();
  focusFirst(d);
}

// ------------------------------------------------------------------ recordings, on one clock (the desktop player)

async function showSync() {
  sync ??= await import('./kick-sync.js');
  if (here.id !== 'sync') return;
  sync.opened();
  if (!window.__rafiqSync.player && !here.arg) { await window.__rafiqSync.showHome(); focusFirst($('#view-sync')); }
}

async function openRecording(streams, at = null) {
  before = [...before, here];
  const keep = before;
  sync ??= await import('./kick-sync.js');
  go('sync', 'player');
  before = keep;
  document.body.classList.add('playing');
  await sync.openPlayer(streams, at);
  if (!window.__rafiqSync.player) { document.body.classList.remove('playing'); return; }
  wake();
  focusOn($('#view-sync .sy-play'));
}
// "watch together" opened from the desktop page itself
new MutationObserver(() => {
  const on = Boolean($('#view-sync .sy-player')) && here.id === 'sync';
  if (on && !document.body.classList.contains('playing')) { document.body.classList.add('playing'); wake(); focusOn($('#view-sync .sy-play')); }
}).observe($('#view-sync'), { childList: true });

function closeSync() {
  window.__rafiqSync.player?.close();
  document.body.classList.remove('playing', 'idle');
  const p = before.pop();
  if (p && p.id !== 'sync') { $('#view-sync').innerHTML = ''; go(p.id, p.arg, true); return; }
  here = { id: 'sync' };
  window.__rafiqSync.showHome().then(() => focusFirst($('#view-sync')));
}

// ------------------------------------------------------------------ live streams, up to four

const MOST = 4;
class Live {
  constructor(streams) {
    this.box = $('#view-live');
    this.box.hidden = false;
    this.box.innerHTML = '<div class="lv-wall"></div><aside class="lv-chat"></aside><div class="lv-panel"><div class="lv-names"></div><div class="lv-keys"></div></div>';
    this.wall = $('.lv-wall', this.box);
    this.tiles = [];
    this.ear = 0;
    this.layout = localStorage.getItem('live_layout') || 'side';
    this.chat = new AllLive($('.lv-chat', this.box), invoke, '');
    this.off = listen('chat-event', (e) => this.chat.on(e.payload));
    this.resize = new ResizeObserver(() => this.arrange());
    this.resize.observe(this.wall);
    streams.forEach((s) => this.add(s, false));
    this.draw();
  }

  add(s, draw = true) {
    if (this.tiles.some((x) => x.login === s.login) || this.tiles.length >= MOST) return;
    const box = el(`<div class="sy-tile"><video playsinline></video><div class="sy-off">${esc(T('Loading…'))}</div><div class="sy-name"><i></i><bdi>${esc(s.name)}</bdi></div></div>`);
    const tile = { ...s, box, video: $('video', box) };
    this.wall.append(box);
    this.tiles.push(tile);
    this.play(tile);
    if (draw) this.draw();
  }

  async play(tile, tries = 0) {
    const off = $('.sy-off', tile.box), again = () => { if (!this.closed && tile.box.isConnected && tries < 6) setTimeout(() => this.play(tile, tries + 1), 1500 * (tries + 1)); };
    tile.hls?.destroy();
    const h = (tile.hls = new Hls({ capLevelToPlayerSize: true, liveSyncDurationCount: 3, liveMaxLatencyDurationCount: 9, maxBufferLength: 20, backBufferLength: 10, abrEwmaDefaultEstimate: 8e6 }));
    tile.video.onplaying = () => { off.hidden = true; tries = 0; };
    h.on(Hls.Events.MANIFEST_PARSED, () => tile.video.play().catch(() => {}));
    h.on(Hls.Events.ERROR, (_e, d) => {
      if (!d.fatal || tile.hls !== h) return;
      if (d.type === Hls.ErrorTypes.MEDIA_ERROR) { h.recoverMediaError(); return; }
      invoke('fetch_channel_live_status', { login: tile.login }).then((s) => { if (s) again(); else { off.hidden = false; off.textContent = T('This stream has ended'); } }, again);
    });
    h.loadSource(await invoke('resolve_live_url', { channel: tile.login }));
    h.attachMedia(tile.video);
  }

  remove(tile) {
    tile.hls?.destroy();
    tile.box.remove();
    this.tiles = this.tiles.filter((x) => x !== tile);
    this.ear = 0;
    this.draw();
  }

  listen(i) { this.ear = i; this.draw(); focusOn(this.box.querySelectorAll('.lv-names button')[i]); }

  draw() {
    const names = $('.lv-names', this.box), keys = $('.lv-keys', this.box), many = this.tiles.length > 1;
    if (!many && WITH_CHATS.some(([k]) => k === this.layout) && this.layout !== 'beside') this.shown = 'side'; else this.shown = this.layout;
    this.tiles.forEach((x, i) => { x.video.muted = i !== this.ear; x.box.style.setProperty('--c', COLORS[i]); x.box.classList.toggle('ear', many && i === this.ear); });
    names.innerHTML = '';
    this.tiles.forEach((x, i) => { const b = el(`<button class="${i === this.ear ? 'on' : ''}" style="--c:${COLORS[i]}"><bdi>${esc(x.name)}</bdi></button>`); b.onclick = () => (i === this.ear ? go('channel', x.login) : this.listen(i)); names.append(b); });
    keys.innerHTML = '';
    const key = (name, run, on = false, icon = '') => { const b = el(`<button class="${on ? 'on' : ''}">${icon}<span>${esc(name)}</span></button>`); b.dataset.key = name; b.onclick = async () => { await run(); if (this.closed || $('.over')) return; const again = [...keys.children].find((x) => x.dataset.key === name); if (again) focusOn(again); }; keys.append(b); };
    const place = (id) => () => { this.layout = this.layout === id ? 'off' : id; localStorage.setItem('live_layout', this.layout); this.draw(); };
    key(T('Chat'), place('side'), this.shown === 'side');
    for (const [id, name] of WITH_CHATS) if (many || id === 'beside') key(T(name), place(id), this.shown === id, LAYOUT_ICONS[id]);
    if (this.tiles.length < MOST) key(`+ ${T('Multi-view')}`, () => this.choose());
    if (many) key(T('Remove {name}', { name: this.tiles[this.ear].name }), () => this.remove(this.tiles[this.ear]));
    const f = followButton(this.tiles[this.ear].login);
    keys.append(f);
    this.chat.actions = {};
    this.chat.set(this.tiles.map((x) => ({ login: x.login, name: x.name })), '', {});
    const walls = WITH_CHATS.some(([k]) => k === this.shown);
    this.chat.spread(walls ? this.wall : null, null);
    this.box.classList.toggle('with-chat', this.shown === 'side');
    this.box.classList.toggle('single', !many);
    this.arrange();
  }

  arrange() {
    const W = this.wall.clientWidth, H = this.wall.clientHeight, n = this.tiles.length;
    if (!W || !H || !n) return;
    if (WITH_CHATS.some(([k]) => k === this.shown)) {
      const at = placeWithChats(this.shown, n, W, H);
      this.tiles.forEach((x, i) => { putAt(x.box, at.videos[i]); if (this.chat.parts[i]) putAt(this.chat.parts[i], at.chats[i]); });
      return;
    }
    let best = [0, 1];
    for (let c = 1; c <= n; c++) { const w = Math.min(W / c, ((H / Math.ceil(n / c)) * 16) / 9); if (w > best[0]) best = [w, c]; }
    const [w, c] = best, rows = Math.ceil(n / c), h = (w * 9) / 16, top = (H - h * rows) / 2;
    this.tiles.forEach((x, i) => { const r = Math.floor(i / c), last = r === rows - 1 && n % c ? n % c : c; putAt(x.box, { x: (W - w * last) / 2 + (i % c) * w, y: top + r * h, w: w - (n > 1 ? 3 : 0), h: h - (n > 1 ? 3 : 0) }); });
  }

  // another stream beside this one
  async choose() {
    const d = dialog(T('Choose streams to watch together')), box = $('.box', d), list = el(`<div class="pick"><p class="dim">${esc(T('Loading…'))}</p></div>`);
    box.classList.add('wide');
    const add = async (login, name) => {
      d._close();
      if (!(await invoke('fetch_channel_live_status', { login }).catch(() => null))) { showToast(T('This stream has ended')); return; }
      this.add({ login, name });
      wake();
      focusFirst($('.lv-names', this.box));
    };
    box.append(addByName((login, p) => add(login, p.display_name)), list);
    focusFirst(d);
    const lang = localStorage.getItem('streams_lang');
    const [mine, top] = await Promise.all([invoke('fetch_followed_live').catch(() => []), invoke('fetch_top_streams_page', { limit: 24, languages: lang ? [lang] : [] }).then((r) => r.streams).catch(() => [])]);
    const seen = new Set(this.tiles.map((x) => x.login));
    list.innerHTML = '';
    for (const s of [...mine, ...top]) {
      if (seen.has(s.channel_login)) continue;
      seen.add(s.channel_login);
      const c = channelCard({ ...s, is_live: false });
      $('small', c).textContent = `${s.game_name} · ${few(s.viewer_count)}`;
      c.onclick = () => add(s.channel_login, s.channel_name);
      list.append(c);
    }
    if (d.isConnected) focusFirst(list);
  }

  toggle() { const v = this.tiles[this.ear].video, on = v.paused; this.tiles.forEach((x) => { if (on) { if (x.hls.liveSyncPosition) x.video.currentTime = x.hls.liveSyncPosition; x.video.play().catch(() => {}); } else x.video.pause(); }); }

  close() {
    this.closed = true;
    this.off();
    this.resize.disconnect();
    this.chat.close();
    this.tiles.forEach((x) => x.hls?.destroy());
    this.box.innerHTML = '';
    this.box.hidden = true;
  }
}

function openLive(streams) {
  live?.close();
  document.querySelectorAll('.over').forEach((d) => d.remove());
  page.hidden = true;
  $('#view-sync').hidden = true;
  before = [...before, here];
  here = { id: 'live' };
  state.view = 'live';
  live = new Live(streams);
  document.body.classList.add('playing');
  wake();
  focusOn($('.lv-names button', live.box));
}

function closeLive() {
  live.close();
  live = null;
  document.body.classList.remove('playing', 'idle');
  const p = before.pop() || { id: 'home' };
  go(p.id, p.arg, true);
}

// ------------------------------------------------------------------ the remote

let rest;
const playing = () => document.body.classList.contains('playing');
function wake() {
  document.body.classList.remove('idle');
  clearTimeout(rest);
  rest = setTimeout(() => { if (playing() && !$('.over, .sy-dialog, .sy-more:not([hidden])')) document.body.classList.add('idle'); }, 6000);
}

const scope = () => [...document.querySelectorAll('.over')].at(-1) || $('.sy-dialog') || $('.sy-more:not([hidden])') || (live ? $('.lv-panel') : playing() ? $('#view-sync .sy-player') : document.body);

addEventListener('keydown', (e) => {
  const now = document.activeElement, typing = now?.matches('input:not([type=range]):not([type=checkbox])');
  const player = playing() && !live && window.__rafiqSync?.player;
  const stop = () => { e.preventDefault(); e.stopImmediatePropagation(); };
  const way = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }[e.key];
  if (playing()) {
    const idle = document.body.classList.contains('idle');
    if (idle && player && (way === 'left' || way === 'right')) { stop(); player.seek(player.T + (way === 'right' ? 1 : -1) * (e.repeat ? 30000 : 10000)); hint(player); return; }
    wake();
    if (idle && (way || e.key === 'Enter')) { stop(); focusOn(live ? $('.lv-names button.on', live.box) : $('#view-sync .sy-play')); return; }
  }
  if (way) {
    if (now?.matches('.sy-line') && player && (way === 'left' || way === 'right')) { stop(); player.seek(player.T + (way === 'right' ? 1 : -1) * (e.repeat ? 60000 : 10000)); return; }
    if (now?.matches('input[type=range]') && (way === 'left' || way === 'right')) { e.stopImmediatePropagation(); return; }
    if (typing && (way === 'left' || way === 'right') && now.value) { const at = now.selectionStart; if (way === 'left' ? at > 0 : at < now.value.length) { e.stopImmediatePropagation(); return; } }
    stop();
    move(scope(), way, playing() || $('.over') ? null : rail);
  } else if (e.key === 'Enter') {
    if (typing && !now._typing) { stop(); now._typing = true; Device.keyboard(); } else if (typing) now._typing = false; else if (now?.matches('.sy-line')) { stop(); player?.play(!player.playing); } else if (now?.matches('[data-more]')) setTimeout(() => { const m = $('.sy-more:not([hidden])'); if (m) focusFirst(m); }, 60);
  }
}, true);
addEventListener('focusout', (e) => { e.target._typing = false; });

// while the controls are hidden: only the time, for a moment
let hintTimer;
function hint(p) {
  let b = $('#hint');
  if (!b) { b = el('<div id="hint"></div>'); document.body.append(b); }
  b.textContent = `${span((p.T - p.start) / 1000)} / ${span((p.end - p.start) / 1000)}`;
  b.hidden = false;
  clearTimeout(hintTimer);
  hintTimer = setTimeout(() => { b.hidden = true; }, 1500);
}

// keys sent by the app; false: nothing left to close
window.tvKey = (k) => {
  const player = playing() && !live && window.__rafiqSync?.player;
  if (k === 'Back') {
    const over = [...document.querySelectorAll('.over')].at(-1);
    if (over) { over._close(); return true; }
    if ($('.sy-dialog')) { player?.closeDialog?.(); focusOn($('#view-sync [data-more]')); return true; }
    if ($('.sy-more:not([hidden])')) { $('[data-more]').click(); focusOn($('[data-more]')); return true; }
    if (playing()) { if (!document.body.classList.contains('idle') && !$('#view-sync .sy-home')) { document.body.classList.add('idle'); return true; } if (live) closeLive(); else closeSync(); return true; }
    if (before.length) { const p = before.pop(); go(p.id, p.arg, true); return true; }
    if (!rail.contains(document.activeElement)) { focusOn($('.on', rail) || $('button', rail)); return true; }
    if (here.id !== 'home') { go('home'); return true; }
    return false;
  }
  if (playing()) {
    wake();
    if (k === 'Play') { if (live) live.toggle(); else player?.play(!player.playing); }
    if (k === 'Rewind') player?.seek(player.T - 30000);
    if (k === 'Forward') player?.seek(player.T + 30000);
    if (k === 'Menu') focusOn(live ? $('.lv-keys button', live.box) : $('#view-sync [data-more]'));
  }
  return true;
};
window.tvHidden = () => { kick.flush(); const p = window.__rafiqSync?.player; if (p?.playing) p.play(false); live?.tiles.forEach((x) => x.video.pause()); };

// ------------------------------------------------------------------ start

async function language() {
  await setAppLanguage(localStorage.getItem('lang') || 'auto');
  setLang(getAppLanguage());
  drawRail();
}

// a missing picture never leaves a broken frame
document.addEventListener('error', (e) => { if (e.target.tagName === 'IMG' && !e.target.matches('.sy-emote, .sy-badge') && !e.target.src.endsWith('/icon.png')) { e.target.classList.add('none'); e.target.src = 'icon.png'; } }, true);

await language();
await start();
go('home');
setTimeout(() => import('./kick-sync.js').then((m) => { sync ??= m; }), 1500);
window.__tv = { go, openLive, openRecording, get live() { return live; }, invoke };
