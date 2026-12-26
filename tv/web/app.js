// The TV pages: made for a remote control and seen from across the room.
import { invoke, listen, start, follows, kick, showPicture, newer } from './shims.js';
import { T, setLang, LANGS } from './strings.js';
import { setAppLanguage, getAppLanguage, t } from './i18n.js';
import { AllLive, WITH_CHATS, LAYOUT_ICONS, COLORS, placeWithChats, putAt, esc, el } from './kick-allchat.js';
import { Captions, captionPanel, captionLang } from './kick-captions.js';
import { savePicture } from './kick-shot.js';
import { Louder } from './kick-loudest.js';
import { OverChat, overPanel, pref, setPref, levelFor, lowest } from './kick-extra.js';
import { Upscaler, setUpscale, nextLevel, levelName, upscaleLevel, onTooSlow } from './kick-upscale.js';
import { start as startChat, CHOICES, opt, setOpt, hush } from './kick-chat.js';
import { Zoom, STEPS, step, setStep, STUTTER, stutter, setStutter, catching, setCatching, catchRate, Watcher, marks, loadMarks, setLater, setSeen } from './kick-watch.js';
import { readLink, newPairs, pack, take } from './kick-find.js';
import { qrPicture } from './kick-qr.js';
import { move, focusFirst, focusOn } from './remote.js';

const PHONE = Device.phone();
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
// from a recording of a stream that is still on air, back to the newest moment
function backToLive(decks) {
  const streams = decks.filter((d) => d.segs.some((s) => s.live)).slice(0, MOST).map((d) => ({ login: d.info.login, name: d.info.name }));
  if (!streams.length) return false;
  const keep = before;
  window.__rafiqSync.player.close();
  $('#view-sync').innerHTML = '';
  openLive(streams);
  before = keep;
  return true;
}
export const rafiq = { ...(PHONE ? { shareText: (x) => Device.share(x) } : {}), freshOnHeight: true, backToLive, zoomMode: (z) => zoomMode(z), sleepDialog: () => sleepDialog(), state, showToast, invoke, sharedDeps: { invoke, showToast, follows: () => follows().map((f) => f.login) } };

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
// fresh: the list renews itself while it is on the screen
function part(title, load, draw, { grid = false, empty = '', fresh = false } = {}) {
  const mine = turn;
  const box = el(`<section class="part"><h2>${esc(title)}</h2><div class="${grid ? 'grid' : 'row'}"><p class="dim">${esc(T('Loading…'))}</p></div></section>`);
  page.append(box);
  const inner = box.lastElementChild;
  if (fresh) box._again = async () => { const list = await load(); if (mine === turn && box.isConnected) renew(box, inner, list || [], draw, empty); };
  load().then((list) => {
    if (mine !== turn) return;
    inner.innerHTML = '';
    if (!list?.length && fresh && !empty) { box.hidden = true; return; }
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

// New numbers and titles go into the cards that are there, so the chosen card stays where it is.
function renew(box, inner, list, draw, empty) {
  const old = new Map([...inner.querySelectorAll('.card')].map((c) => [c._with?.login, c])), held = inner.contains(document.activeElement), cards = [];
  for (const x of list) {
    const c = draw(x), was = old.get(c._with?.login);
    if (!was) { c._new = true; cards.push(c); continue; }
    old.delete(c._with.login);
    for (const s of ['.l', '.r', '.text b', '.text small', '.text small:last-child']) { const a = $(s, was), b = $(s, c); if (a && b) a.textContent = b.textContent; }
    was._with = c._with;
    was.onclick = c.onclick;
    near.unobserve(c);
    cards.push(was);
  }
  for (const c of old.values()) if (c === document.activeElement) cards.push(c); else c.remove();
  if (held) inner.append(...cards.filter((c) => !c.isConnected)); else inner.replaceChildren(...cards);
  if (!cards.length && empty) inner.replaceChildren(el(`<p class="dim">${esc(empty)}</p>`));
  if (held || cards.length) inner.querySelector(':scope > p')?.remove();
  box.hidden = !cards.length && !empty;
  if (cards.some((c) => c._new)) { cards.forEach((c) => { c._new = false; }); withWhom(inner); }
}

// pictures are fetched when their card comes near
const near = new IntersectionObserver((list) => { for (const x of list) if (x.isIntersecting) { near.unobserve(x.target); showPicture($('.pic img', x.target), x.target._picture); } }, { rootMargin: '400px' });

function card(picture, title, name, extra, { avatar = '', left = '', right = '', live: on = false, seen = 0, done = false } = {}) {
  const c = el(`<button class="card"><span class="pic"><img alt="">${on ? `<b class="live">${esc(T('Live now'))}</b>` : ''}${left ? `<i class="l">${esc(left)}</i>` : ''}${right ? `<i class="r">${esc(right)}</i>` : ''}${done ? `<b class="done">${esc(T('Watched'))}</b>` : ''}${seen ? `<u style="width:${Math.min(100, Math.max(3, seen * 100))}%"></u>` : ''}</span>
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
  const at = v.resume_position_secs || 0;
  const c = card(v.thumbnail_url, v.title || v.channel_name, v.channel_name, v.game_name, { avatar: v.avatar_url, left: ago(v.created_at), right: at ? span(at) + (v.length_seconds ? ` / ${span(v.length_seconds)}` : '') : span(v.length_seconds), live: v.is_live, seen: at && v.length_seconds ? at / v.length_seconds : 0, done: !v.is_live && marks.seen.has(v.id) });
  c._with = { id: v.id, login: v.channel_login };
  c.onclick = () => options(c, { login: v.channel_login, name: v.channel_name, id: v.id, at, live: v.is_live });
  return c;
}

// The whole list is played, beginning with the chosen one.
const clipCard = (list) => (x, i) => {
  const c = card(x.thumbnail_url, x.title || x.broadcaster_name, x.broadcaster_name, x.game_name, { avatar: x.broadcaster_avatar, left: ago(x.created_at), right: span(x.duration_seconds) });
  c.onclick = () => openClips(list, i);
  return c;
};
const clipPart = (load) => {
  let list = [];
  const now = { period: localStorage.getItem('clips_period') || 'LAST_WEEK', sort: localStorage.getItem('clips_sort') || 'views' };
  const box = part(t('tab_clips'), async () => (list = await load(now)), (x, i) => clipCard(list)(x, i), { empty: t('empty_no_clips') }), chips = el('<div class="chips small"></div>');
  const add = (k, id, name) => { const b = el(`<button data-chip="${id}" class="${now[k] === id ? 'on' : ''}">${esc(name)}</button>`); b.onclick = () => { localStorage.setItem(`clips_${k}`, id); const next = clipPart(load); box.replaceWith(next); focusOn($(`[data-chip="${id}"]`, next)); }; chips.append(b); };
  for (const [id, key] of [['LAST_DAY', 'period_day'], ['LAST_WEEK', 'period_week'], ['LAST_MONTH', 'period_month'], ['ALL_TIME', 'period_all']]) add('period', id, t(key));
  chips.append(el('<i></i>'));
  for (const [id, key] of [['views', 'sort_views'], ['newest', 'sort_newest'], ['longest', 'fsort_longest']]) add('sort', id, t(key));
  box.firstElementChild.after(chips);
  return box;
};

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

const kept = (list) => list.map((v) => ({ ...v, thumbnail_url: v.thumbnail_url || `http://127.0.0.1/video-picture/${v.id}`, length_seconds: v.duration_secs, resume_position_secs: v.position_secs }));
function showHome() {
  const lang = localStorage.getItem('streams_lang') || '', languages = lang ? [lang] : [];
  if (follows().length) part(t('nav_following'), () => invoke('fetch_followed_live'), liveCard, { fresh: true });
  part(T('Continue watching'), async () => kept(await invoke('fetch_viewed_videos', { limit: 12 })), videoCard);
  if (marks.later.size) part(T('Watch later'), async () => kept(await invoke('later_list')), videoCard);
  part(t('dash_row_popular'), async () => (await invoke('fetch_top_streams_page', { limit: 24, languages })).streams, liveCard, { grid: true, fresh: true });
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
  part(T('Live now'), () => invoke('fetch_followed_live'), liveCard, { fresh: true });
  part(t('ch_view_vods'), () => invoke('fetch_followed_recent_vods', { limit: 24 }), videoCard);
  clipPart((x) => invoke('fetch_followed_top_clips', { ...x, limit: 24 }));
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
  if (!PHONE || !words) focusOn($('input', f));
  if (words) run().then(() => { if (!PHONE) focusFirst(out); });
}

function showBrowse() {
  page.append(el(`<h1>${esc(t('nav_browse'))}</h1>`));
  part('', async () => { const [a, b] = await Promise.all([1, 2].map((after) => invoke('fetch_top_games_page', { limit: 30, after }))); return [...a.games, ...b.games]; }, gameCard, { grid: true }).classList.add('games');
}

function showCategory(name) {
  page.append(el(`<h1 dir="auto">${esc(name)}</h1>`));
  part(T('Live now'), async () => (await invoke('fetch_top_streams_page', { game: name, limit: 30 })).streams, liveCard, { grid: true, fresh: true, empty: T('This stream has ended') });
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
  clipPart(async (x) => (await invoke('fetch_channel_clips_page', { login, filter: x.period, sort: x.sort })).clips);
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
  choices(T('Skip buttons'), STEPS.map((n) => [n, T('{n} s', { n })]), step(), (n) => { setStep(n); go('settings'); });
  choices(T('After a stutter'), STUTTER.map(([k, name]) => [k, T(name)]), stutter(), (k) => { setStutter(k); go('settings'); });
  choices(T('Catch up with live gently'), [[true, T('On')], [false, T('Off')]], catching(), (on) => { setCatching(on); go('settings'); });
  for (const [k, name] of CHOICES) choices(T(name), [[true, T('On')], [false, T('Off')]], opt(k), (on) => { setOpt(k, on); go('settings'); });
  choices(T('Live alerts'), [['off', T('Off')], ['open', T('While the app is open')], ['always', T('Also when the app is closed')]], alerts(), (k) => {
    const set = (yes) => { localStorage.setItem('alerts', yes ? k : 'open'); tellDevice(); go('settings'); if (!yes) showToast(T(PHONE ? 'Notices are not allowed for this app. Allow them in the settings of the phone.' : 'Notices are not allowed for this app. Allow them in the settings of the TV.')); };
    if (k !== 'always') { set(true); return; }
    window.tvAllowed = (yes) => { window.tvAllowed = null; set(yes); };
    Device.allowNotices();
  });
  const m = el(`<section class="part"><h2>${esc(T('Move follows and settings to or from the computer'))}</h2><div class="chips"><button>${esc(T('Show the code'))}</button></div></section>`);
  $('button', m).onclick = moveDialog;
  page.append(m);
  if (!PHONE) {
    const r = el(`<section class="part"><h2>${esc(T('Phone as a remote control'))}</h2><div class="chips"><button class="${Device.remoteOn() ? 'on' : ''}">${esc(T('Show the code'))}</button></div></section>`);
    $('button', r).onclick = remoteDialog;
    page.append(r);
  }
  const auto = localStorage.getItem('updates') !== 'off', check = el(`<section class="part"><h2>Streamlign ${esc(Device.version())}</h2><div class="chips"><button class="${auto ? 'on' : ''}">${esc(t('set_sys_auto_update'))}</button><button>${esc(t('about_check_update'))}</button></div></section>`), [sw, now] = check.querySelectorAll('button');
  sw.onclick = () => { localStorage.setItem('updates', auto ? 'off' : 'on'); go('settings'); };
  now.onclick = () => lookForUpdate(true);
  page.append(check);
  page.append(el('<p class="dim about">Streamlign · AGPL-3.0 · github.com/MLOTRAI/Streamlign<br>Not made or endorsed by Kick. Based on XtraPlus Desktop by razeNFR.</p>'));
  focusFirst(page);
}

// ------------------------------------------------------------------ to and from the computer

function moveDialog() {
  const code = Device.transferOpen();
  if (!code) { showToast(T(PHONE ? 'The phone is not in a home network' : 'The TV is not in a home network')); return; }
  const d = dialog(T('Move follows and settings to or from the computer')), box = $('.box', d);
  box.append(el(`<p>${esc(T('In Streamlign on the computer open Settings, choose the same entry and type this code. Keep this open until it is done.'))}</p>`), el(`<p class="code" dir="ltr">${esc(code)}</p>`), el('<p class="dim say"></p>'));
  const b = el(`<button>${esc(T('Close'))}</button>`), say = $('.say', box), close = d._close;
  b.onclick = () => d._close();
  box.append(b);
  d._close = () => { window.tvTransfer = null; Device.transferClose(); close(); if (here.id === 'settings') go('settings'); };
  window.tvTransfer = async (id, text) => {
    try {
      if (text) {
        say.textContent = T('Loading…');
        const added = await take(invoke, JSON.parse(text));
        state.localFollows = follows();
        await freshMarks();
        tellDevice();
        say.textContent = `${T('Done')} · ${T('{n} channels added', { n: added })}`;
        Device.transferAnswer(id, JSON.stringify({ added }));
      } else {
        Device.transferAnswer(id, JSON.stringify(await pack(invoke)));
        say.textContent = T('Done');
      }
    } catch (e) { say.textContent = plain(e); Device.transferAnswer(id, '{}'); }
  };
  focusFirst(d);
}

// ------------------------------------------------------------------ a phone of this home as the remote control

function remoteDialog() {
  const url = Device.remoteOpen();
  if (!url) { showToast(T('The TV is not in a home network')); return; }
  const d = dialog(T('Phone as a remote control')), box = $('.box', d);
  box.append(el(`<p>${esc(T('Scan this with the camera of a phone on the same Wi-Fi, or type the address in its browser.'))}</p>`), el(`<div class="qr-box">${qrPicture(url)}</div>`), el(`<p class="address" dir="ltr">${esc(url)}</p>`));
  const add = (name, run) => { const b = el(`<button>${esc(name)}</button>`); b.onclick = run; box.append(b); };
  add(T('Close'), () => { d._close(); if (here.id === 'settings') go('settings'); });
  add(T('Turn off'), () => { Device.remoteForget(); d._close(); if (here.id === 'settings') go('settings'); });
  focusFirst(d);
}

function remoteState() {
  const player = playing() && !live && window.__rafiqSync?.player;
  if (player) return { title: player.decks.map((d) => d.info.name).join(' + '), on: player.playing, at: (player.T - player.start) / 1000, length: (player.end - player.start) / 1000 };
  if (live) { const clip = live.list?.[live.i], v = (live.tiles[live.ear ?? 0] || live.tiles[0]).video; return { title: clip ? clip.title : live.tiles.map((x) => x.name).join(' + '), on: !v.paused, ...(clip ? { at: v.currentTime, length: v.duration || clip.duration_seconds } : {}) }; }
  return { title: '', on: false };
}

// what the phone may ask for (tv/web/phone-remote.html); the answer tells what is playing
async function remoteDo({ do: what, arg }) {
  const player = playing() && !live && window.__rafiqSync?.player, clip = live?.list ? live.video : null;
  Device.awake(true);
  if (what === 'hello') return { ...remoteState(), lang: getAppLanguage(), dir: document.documentElement.dir || 'ltr', texts: { back: T('Back'), home: t('nav_home'), following: t('nav_following'), hint: T('Type to search, or paste a Kick link'), send: T('Send'), away: T('The TV does not answer. Is Streamlign open on it?') } };
  if (what === 'key' && arg === 'Back') window.tvKey('Back');
  else if (what === 'key' && /^(Arrow(Up|Down|Left|Right)|Enter)$/.test(arg)) {
    const on = document.activeElement || document.body, e = new KeyboardEvent('keydown', { key: arg, bubbles: true, cancelable: true });
    if (on.dispatchEvent(e) && arg === 'Enter' && on.matches('button, a, [tabindex]')) on.click();
    dispatchEvent(new KeyboardEvent('keyup', { key: arg }));
  } else if (what === 'play') { if (playing()) window.tvKey('Play'); }
  else if (what === 'skip' && Number.isFinite(Number(arg))) {
    const n = Math.max(-600, Math.min(600, Number(arg)));
    if (player) player.seek(player.T + n * 1000); else if (clip) clip.currentTime += n; else if (live && n < 0) live.again(-n); else if (live?.replay) { live.edge(); live.draw(); }
  } else if (what === 'seek' && Number.isFinite(Number(arg))) { if (player) player.seek(player.start + Number(arg) * 1000); else if (clip) clip.currentTime = Number(arg); }
  else if (what === 'page' && ['home', 'following'].includes(arg)) { document.querySelectorAll('.over').forEach((d) => d._close()); if (playing()) { if (live) closeLive(); else await closeSync(); } go(arg); }
  else if (what === 'text' && typeof arg === 'string') {
    const text = arg.slice(0, 3000), field = document.activeElement?.matches('input:not([type=range]):not([type=checkbox])') ? document.activeElement : null;
    if (readLink(text)) openLink(text);
    else if (field) { field.value = text.slice(0, 200); field.dispatchEvent(new Event('input', { bubbles: true })); field.form?.requestSubmit(); }
    else { document.querySelectorAll('.over').forEach((d) => d._close()); if (playing()) { if (live) closeLive(); else await closeSync(); } words = text.slice(0, 100); go('search'); }
  }
  return remoteState();
}
window.tvRemote = async (id, text) => { let a = {}; try { a = await remoteDo(JSON.parse(text)); } catch (_) {} Device.remoteAnswer(id, JSON.stringify(a)); };

// ------------------------------------------------------------------ lists that renew themselves, and alerts

const alerts = () => localStorage.getItem('alerts') || 'open';
let onAir = null, rounds = 0;
function tellDevice() {
  Device.alerts(JSON.stringify({ on: alerts() === 'always', logins: follows().map((f) => f.login), title: T('Live alerts'), text: t('notif_live_title', { name: '{name}' }), live: Object.fromEntries(follows().map((f) => [f.login, onAir?.get(f.login) || ''])) }));
}

let bannerTimer;
function banner(text, run) {
  $('#banner')?.remove();
  const b = el(`<div id="banner" role="status"><span dir="auto">${esc(text)}</span><button>▲ ${esc(T('Watch'))}</button></div>`);
  b._close = () => { const had = b.contains(document.activeElement); b.remove(); if (had) focusOn(b._from?.isConnected ? b._from : scope().querySelector('button')); };
  $('button', b).onclick = () => { b.remove(); document.querySelectorAll('.over').forEach((d) => d._close()); if (playing()) { if (live) closeLive(); else closeSync(); } run(); };
  document.body.append(b);
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => b._close(), 14000);
}

async function lookAgain() {
  if (document.hidden) return;
  if (!page.hidden && !$('.over')) for (const s of page.querySelectorAll('.part')) s._again?.().catch(() => {});
  if (alerts() === 'off' || !follows().length) return;
  const list = await invoke('fetch_followed_live').catch(() => null);
  if (!list) return;
  const fresh = onAir ? list.filter((s) => onAir.get(s.channel_login) !== s.stream_id) : [];
  onAir = new Map(list.map((s) => [s.channel_login, s.stream_id]));
  if (fresh.length) banner(fresh.map((s) => t('notif_live_title', { name: s.channel_name })).join(' · '), () => openLive(fresh.slice(0, MOST).map((s) => ({ login: s.channel_login, name: s.channel_name }))));
  if (fresh.length || !rounds) tellDevice();
  if (rounds++ % 3 === 0 && !fresh.length) for (const p of (await newPairs(invoke, list)).slice(0, 1)) banner(T('{a} and {b} are live together', { a: p.streams[0].name, b: p.streams[1].name }), () => openLive(p.streams));
}

// an address of Kick opened with this app
async function openLink(url) {
  const l = readLink(url), no = () => showToast(T('Not found on Kick'));
  if (!l) return no();
  document.querySelectorAll('.over').forEach((d) => d._close());
  if (playing()) { if (live) closeLive(); else closeSync(); }
  if (l.kind === 'room') return enterRoom(l.code);
  if (l.kind === 'together') return openRecording(l.streams, l.at);
  if (l.kind === 'video') return openRecording([{ login: l.login, videos: [l.id] }], 'start');
  if (l.kind === 'clip') { try { const c = await invoke('clip_info', { slug: l.id }); return c ? openClips([c], 0) : no(); } catch (e) { return e.status === 404 ? no() : showToast(plain(e)); } }
  const now = await invoke('fetch_channel_live_status', { login: l.login }).catch(() => null);
  if (now) openLive([{ login: l.login, name: now.channel_name }]); else go('channel', l.login);
}
window.tvOpen = () => { const url = Device.opened(); if (url) openLink(url); };

// ------------------------------------------------------------------ newer versions of this app

async function lookForUpdate(asked) {
  let n;
  try { n = await newer(); } catch (e) { if (asked) showToast(t('upd_check_error', { err: plain(e) })); return; }
  if (!n) { if (asked) showToast(t('upd_up_to_date_toast', { ver: Device.version() })); return; }
  if (!asked && (playing() || $('.over') || localStorage.getItem('skipped') === n.next)) return;
  const d = dialog(t('upd_modal_title')), box = $('.box', d), line = el(`<p class="dim" dir="auto">${esc(t('upd_modal_sub', { cur: n.now, next: n.next }))}</p>`);
  const add = (name, run, cls = '') => { const b = el(`<button class="${cls}" dir="auto">${esc(name)}</button>`); b.onclick = run; box.append(b); return b; };
  box.append(line);
  const go = add(t('upd_update_now'), () => {
    go.remove(); skip.remove();
    later.textContent = t('upd_cancel');
    focusOn(later);
    line.textContent = t('upd_downloading');
    window.tvUpdate = (phase, percent, text) => {
      if (phase === 'downloading') line.textContent = `${t('upd_downloading')} ${percent}%`;
      else { window.tvUpdate = null; d._close(); if (text) showToast(text); }
    };
    Device.update(n.url, n.size, n.sum);
  }, 'main');
  const later = add(t('upd_later'), () => d._close()), skip = add(t('upd_skip'), () => { localStorage.setItem('skipped', n.next); d._close(); });
  const close = d._close;
  d._close = () => { if (window.tvUpdate) { window.tvUpdate = null; Device.updateStop(); } close(); };
  focusFirst(d);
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
  const one = [{ login: s.login, videos: [s.id] }];
  if (s.at) add(T('Continue from {time}', { time: span(s.at) }), () => openRecording(one, { id: s.id, file: s.at }), 'main');
  if (s.id) add(s.at ? T('From the beginning') : t('ch_watch_lbl'), () => openRecording(one, 'start'), s.at ? '' : 'main');
  else { add(t('ch_watch_lbl'), () => openLive([s]), 'main'); add(T('From the beginning'), () => fromBeginning(s)); }
  add(T('Watch with those who were live at the same time'), () => chooseShared(s));
  if (s.id && !s.live) {
    const later = marks.later.has(s.id), seen = marks.seen.has(s.id), again = () => { const y = page.scrollTop; go(here.id, here.arg, true); setTimeout(() => { page.scrollTop = y; }, 600); };
    add(T(later ? 'Remove from Watch later' : 'Watch later'), async () => { await setLater(invoke, s.id, !later); showToast(T(later ? 'Removed from Watch later' : 'Added to Watch later')); if (here.id === 'home') again(); });
    add(t(seen ? 'fvod_mark_unwatched' : 'fvod_mark_watched'), async () => { await setSeen(invoke, s.id, !seen); if (!seen) marks.later.delete(s.id); again(); });
  }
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

// A stream on air is also being recorded: that recording is played, with its chat.
async function whole(login) {
  const r = await invoke('fetch_live_dvr_info', { channel_login: login }).catch(() => null);
  if (!r?.available) showToast(T('This channel does not keep recordings of its streams'));
  return r?.available ? { login, videos: [r.video_id] } : null;
}
async function fromBeginning(s) { const v = await whole(s.login); if (v) openRecording([v], 'start'); }

async function enterRoom(code) {
  before = [...before, here];
  const keep = before;
  sync ??= await import('./kick-sync.js');
  go('sync', 'player');
  before = keep;
  await sync.joinRoom(code);
  if (!window.__rafiqSync.player) go('sync');
}

async function openRecording(streams, at = null) {
  before = here.id === 'live' ? before : [...before, here];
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

async function closeSync() {
  window.__rafiqSync.player?.close();
  await freshMarks();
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
    this.chat.over = new OverChat(this.wall);
    this.off = listen('chat-event', (e) => this.chat.on(e.payload));
    this.resize = new ResizeObserver(() => this.arrange());
    this.resize.observe(this.wall);
    streams.forEach((s) => this.add(s, false));
    this.draw();
    this.keeper = setInterval(() => this.keepUp(), 500);
  }

  add(s, draw = true) {
    if (this.tiles.some((x) => x.login === s.login) || this.tiles.length >= MOST) return;
    const box = el(`<div class="sy-tile"><video playsinline></video><div class="sy-off">${esc(T('Loading…'))}</div><div class="sy-name"><i></i><bdi>${esc(s.name)}</bdi></div></div>`);
    const tile = { ...s, box, video: $('video', box) };
    this.wall.append(box);
    this.tiles.push(tile);
    tile.up = new Upscaler(tile.video);
    tile.zoom = new Zoom(box, tile.video);
    tile.louder = new Louder(tile.video);
    tile.captions = new Captions(box, tile.video, () => (this.tiles[this.ear] === tile ? tile.hls : null));
    tile.pace = {};
    tile.watch = new Watcher(tile.video, (n) => { if (this.tiles[this.ear] === tile) this.missed(n); });
    this.play(tile);
    if (draw) this.draw();
  }

  async play(tile, tries = 0) {
    const off = $('.sy-off', tile.box), again = () => { tile.watch.wait(); if (!this.closed && tile.box.isConnected && tries < 6) setTimeout(() => this.play(tile, tries + 1), 1500 * (tries + 1)); };
    tile.hls?.destroy();
    const h = (tile.hls = new Hls({ capLevelToPlayerSize: true, liveSyncDurationCount: 3, liveMaxLatencyDurationCount: stutter() === 'live' ? 9 : Infinity, maxBufferLength: 20, backBufferLength: this.tiles.length > 1 ? 45 : 100, abrEwmaDefaultEstimate: 8e6 }));
    tile.video.onplaying = () => { off.hidden = true; tries = 0; };
    h.on(Hls.Events.MANIFEST_PARSED, () => { this.level(tile); tile.video.play().catch(() => {}); });
    h.on(Hls.Events.ERROR, (_e, d) => {
      if (d.details === Hls.ErrorDetails.BUFFER_FULL_ERROR) h.config.backBufferLength = 25;        // a device with little memory
      if (!d.fatal || tile.hls !== h) return;
      if (d.type === Hls.ErrorTypes.MEDIA_ERROR) { h.recoverMediaError(); return; }
      invoke('fetch_channel_live_status', { login: tile.login }).then((s) => { if (s) again(); else { off.hidden = false; off.textContent = T('This stream has ended'); } }, again);
    });
    h.loadSource(await invoke('resolve_live_url', { channel: tile.login }));
    h.attachMedia(tile.video);
  }

  level(tile) {
    if (!tile.hls?.levels?.length) return;
    tile.hls.currentLevel = this.soundOnly ? lowest(tile.hls.levels) : levelFor(tile.hls.levels, pref(tile.login).height);
    tile.louder.set((pref(tile.login).volume ?? 100) / 100);
  }

  // Begins the stream again in another height: decoders of televisions seldom take a change on the way.
  // after a stutter: a little faster until the stream is the present again, and what was jumped over is noticed
  keepUp() {
    for (const x of this.tiles) {
      if (this.replay || x.video.paused) { x.watch.moved(); if (x.video.playbackRate !== 1) x.video.playbackRate = 1; continue; }
      x.watch.tick(x.hls);
      const r = catchRate(x.pace, x.hls, x.video);
      if (x.video.playbackRate !== r) x.video.playbackRate = r;
    }
  }

  missed(n) {
    if (stutter() === 'live') return;
    if (stutter() === 'stay') { this.again(n + 2); return; }
    this.lost = n + 2;
    note(T('You missed {n} s. Press OK to watch them.', { n }), 12000);
    clearTimeout(this.lostTimer);
    this.lostTimer = setTimeout(() => { this.lost = 0; }, 12000);
  }

  fresh(tile) { tile.watch.moved(); if (this.replay) { clearInterval(this.replay.timer); this.replay = null; this.chat.setDelay(0); this.draw(); } this.play(tile); }

  // picture height and loudness of the stream that is heard, kept for this channel
  tune() {
    const tile = this.tiles[this.ear], d = dialog(tile.name), box = $('.box', d);
    const row = (title, list, now, key) => {
      const s = el(`<section class="part"><h2>${esc(title)}</h2><div class="chips"></div></section>`), chips = s.lastElementChild;
      for (const [id, name] of list) { const b = el(`<button class="${id === now ? 'on' : ''}">${esc(name)}</button>`); b.onclick = () => { setPref(tile.login, { [key]: id }); if (key === 'height') this.fresh(tile); else this.level(tile); chips.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); }; chips.append(b); }
      box.append(s);
    };
    const heights = [...new Set((tile.hls?.levels || []).map((l) => l.height))].sort((a, b) => b - a), p = pref(tile.login), wish = p.height ? heights.find((h) => h <= p.height) || heights.at(-1) : 0;
    row(T('Quality'), [[0, T('Automatic quality')], ...heights.map((h) => [h, `${h}p`])], wish, 'height');
    row(T('Volume'), [200, 150, 100, 80, 60, 40, 20, 10].map((v) => [v, `${v}%`]), p.volume ?? 100, 'volume');
    focusFirst(d);
  }

  onlySound() { this.soundOnly = !this.soundOnly; this.box.classList.toggle('sy-sound', this.soundOnly); this.tiles.forEach((x) => this.fresh(x)); this.draw(); }

  // The last seconds once more, then on with the newest moment. Played from what is still in memory,
  // else from the recording that Kick makes meanwhile.
  async again(seconds) {
    this.lost = 0;
    const main = this.tiles[this.ear], reach = (x) => { const b = x.video.buffered, at = x.video.currentTime; for (let i = 0; i < b.length; i++) if (b.start(i) <= at + 0.5 && b.end(i) >= at - 0.5) return at - b.start(i); return 0; };
    if (reach(main) < seconds - 4) {
      const all = (await Promise.all(this.tiles.map((x) => whole(x.login)))).filter(Boolean);
      if (!this.closed && all.length) openRecording(all, { back: seconds + 15 });
      return;
    }
    const until = this.replay?.until ?? Date.now();
    clearInterval(this.replay?.timer);
    this.replay = { until, total: (this.replay?.total || 0) + seconds };
    for (const x of this.tiles) {
      if (!x.hls) continue;
      x.hls.config.liveMaxLatencyDurationCount = Infinity;
      x.hls.config.maxBufferLength = x.hls.config.maxMaxBufferLength = this.replay.total + 40;
      x.video.currentTime -= Math.min(seconds, Math.max(0, reach(x) - 1));
      x.video.play().catch(() => {});
    }
    this.chat.setDelay(this.replay.total * 1000);
    const end = main.video.currentTime + this.replay.total;
    this.replay.timer = setInterval(() => { if (main.video.currentTime >= end || !main.box.isConnected) { this.edge(); if (!$('.over')) this.draw(); } }, 300);
    this.draw();
  }

  edge() {
    clearInterval(this.replay?.timer);
    this.replay = null;
    this.chat.setDelay(0);
    for (const x of this.tiles) {
      if (!x.hls) continue;
      x.watch.moved();
      Object.assign(x.hls.config, { liveMaxLatencyDurationCount: stutter() === 'live' ? 9 : Infinity, maxBufferLength: 20, maxMaxBufferLength: 60 });
      if (x.hls.liveSyncPosition) x.video.currentTime = x.hls.liveSyncPosition;
      x.video.play().catch(() => {});
    }
  }

  remove(tile) {
    tile.up.close();
    tile.zoom.close();
    tile.captions.close();
    tile.louder.close();
    tile.watch.close();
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
    if (PHONE) key(T('Play / pause'), () => this.toggle());
    if (this.replay) key(T('Back to live'), () => { this.edge(); this.draw(); }, true);
    for (const n of [30, 60, 90]) key(T('Replay {n} s', { n }), () => this.again(n));
    if (!many) key(T('From the beginning'), () => fromBeginning(this.tiles[0]));
    key(T('Quality and volume'), () => this.tune());
    key(T('Captions'), () => { const d = dialog(T('Captions')); $('.box', d).append(captionPanel(() => this.tiles[this.ear].captions)); focusFirst(d); }, Boolean(captionLang()));
    key(T('Take a picture'), () => savePicture(invoke, this.tiles.map((x) => x.video), this.tiles.map((x) => x.name).join(' + ')).then(showToast, (e) => showToast(plain(e))));
    key(T('Audio only'), () => this.onlySound(), this.soundOnly);
    key(T('Zoom'), () => zoomMode(this.tiles[this.ear].zoom), this.tiles[this.ear].zoom.k > 1);
    key(t('ps_sleep_timer'), () => sleepDialog(), Boolean(sleepAt));
    key(T('Chat over the video'), () => { const d = dialog(T('Chat over the video')); $('.box', d).append(overPanel()); focusFirst(d); }, this.chat.over.mode !== 'off');
    const clear = `${T('Clearer picture')}: `;
    key(clear, () => { setUpscale(nextLevel()); this.draw(); }, upscaleLevel() > 0);
    keys.lastElementChild.lastElementChild.textContent = clear + levelName();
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

  toggle() { const v = this.tiles[this.ear].video, on = v.paused; if (on && this.replay) { this.tiles.forEach((x) => x.video.play().catch(() => {})); return; } this.tiles.forEach((x) => { if (on) { if (x.hls.liveSyncPosition) x.video.currentTime = x.hls.liveSyncPosition; x.video.play().catch(() => {}); } else x.video.pause(); }); }

  close() {
    this.closed = true;
    clearInterval(this.replay?.timer);
    clearInterval(this.keeper);
    this.off();
    this.resize.disconnect();
    this.chat.close();
    this.tiles.forEach((x) => { x.up.close(); x.captions.close(); x.louder.close(); x.watch.close(); x.hls?.destroy(); });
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

// ------------------------------------------------------------------ clips, one after another

class Clips {
  constructor(list, i) {
    this.list = list;
    this.box = $('#view-live');
    this.box.hidden = false;
    this.box.innerHTML = '<div class="lv-wall"><video class="lv-clip" playsinline></video></div><div class="lv-panel"><div class="lv-title" dir="auto"></div><div class="lv-keys"></div></div>';
    this.video = $('video', this.box);
    this.tiles = [{ video: this.video }];
    this.video.onended = () => { if (localStorage.getItem('clips_stop') !== '1' && this.i < this.list.length - 1) this.show(this.i + 1); else { wake(); focusFirst($('.lv-keys', this.box)); } };
    this.video.ontimeupdate = () => { const n = $('.lv-clock', this.box); if (n) n.textContent = `${span(this.video.currentTime)} / ${span(this.video.duration || this.list[this.i].duration_seconds)}`; };
    this.show(i);
  }

  async show(i) {
    this.i = i;
    const c = this.list[i];
    this.hls?.destroy();
    this.hls = null;
    this.video.volume = Math.min(1, (pref(c.broadcaster_login).volume ?? 100) / 100);
    this.draw();
    const url = await invoke('resolve_clip_url', { slug: c.slug }).catch(() => null);
    if (this.closed || this.i !== i) return;
    const skip = () => { showToast(T('This clip could not be played')); if (this.i === i && i < this.list.length - 1) this.show(i + 1); };
    if (!url) { skip(); return; }
    if (!/\.m3u8/.test(url)) { this.video.onerror = skip; this.video.src = url; this.video.play().catch(() => {}); return; }
    const h = (this.hls = new Hls({ maxBufferLength: 30 }));
    h.on(Hls.Events.MANIFEST_PARSED, () => { h.currentLevel = levelFor(h.levels, pref(c.broadcaster_login).height); this.video.play().catch(() => {}); });
    h.on(Hls.Events.ERROR, (_e, d) => { if (d.fatal && this.hls === h) skip(); });
    h.loadSource(url);
    h.attachMedia(this.video);
  }

  draw() {
    const c = this.list[this.i], keys = $('.lv-keys', this.box), had = document.activeElement?.dataset?.key;
    $('.lv-title', this.box).innerHTML = `<b>${esc(c.title)}</b><small><bdi>${esc(c.broadcaster_name)}</bdi> · ${this.i + 1} / ${this.list.length} · <span class="lv-clock" dir="ltr"></span></small>`;
    keys.innerHTML = '';
    const key = (id, name, run, on = false) => { const b = el(`<button data-key="${id}" class="${on ? 'on' : ''}">${esc(name)}</button>`); b.onclick = run; keys.append(b); };
    key('play', T('Play / pause'), () => this.toggle());
    if (this.i < this.list.length - 1) key('next', T('Next clip'), () => this.show(this.i + 1));
    if (this.i) key('back', T('Previous clip'), () => this.show(this.i - 1));
    const auto = localStorage.getItem('clips_stop') !== '1';
    key('auto', T('Play one after another'), () => { localStorage.setItem('clips_stop', auto ? '1' : '0'); this.draw(); }, auto);
    key('who', c.broadcaster_name, () => go('channel', c.broadcaster_login));
    const b = had && ($(`[data-key="${had}"]`, keys) || keys.firstElementChild);
    if (b) focusOn(b);
  }

  toggle() { if (this.video.ended) this.show(this.i); else if (this.video.paused) this.video.play().catch(() => {}); else this.video.pause(); }

  close() { this.closed = true; this.hls?.destroy(); this.video.pause(); this.box.innerHTML = ''; this.box.hidden = true; }
}

function openClips(list, i) {
  live?.close();
  page.hidden = true;
  before = [...before, here];
  here = { id: 'live' };
  state.view = 'live';
  live = new Clips(list, i);
  document.body.classList.add('playing');
  wake();
  focusFirst($('.lv-keys', live.box));
}

const freshMarks = () => loadMarks(invoke);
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

// ---- moving about in an enlarged picture

let zooming = null;
const zoomNote = () => note(`${Math.round(zooming.k * 10) / 10}× · ${T('OK: larger, arrows: move, Back: done')}`, 0);
function zoomMode(z) {
  if (PHONE) { z.next(); note(`${Math.round(z.k * 10) / 10}×`, 1500); if (live?.draw) live.draw(); return; }
  zooming = z;
  if (z.k === 1) z.next();
  document.activeElement?.blur();
  document.body.classList.add('idle');
  zoomNote();
}
function zoomEnd() { zooming = null; note(''); if (live?.draw) live.draw(); wake(); focusOn(live ? $('.lv-keys button', live.box) : $('#view-sync .sy-play')); }

// ---- sleep timer

let sleepAt = 0, sleepTold = false;
function sleepDialog() {
  const d = dialog(t('ps_sleep_timer')), chips = el('<div class="chips"></div>'), left = Math.ceil((sleepAt - Date.now()) / 60000);
  if (sleepAt) $('.box', d).append(el(`<p class="dim">${esc(T('Playback stops in {n} min', { n: left }))}</p>`));
  for (const n of [0, 15, 30, 45, 60, 90, 120]) {
    const b = el(`<button class="${!n && !sleepAt ? 'on' : ''}">${esc(n ? T('{n} min', { n }) : T('Off'))}</button>`);
    b.onclick = () => { sleepAt = n ? Date.now() + n * 60000 : 0; sleepTold = false; d._close(); if (live?.draw) live.draw(); if (n) showToast(T('Playback stops in {n} min', { n })); };
    chips.append(b);
  }
  $('.box', d).append(chips);
  focusFirst(d);
}
setInterval(() => {
  if (!sleepAt) return;
  if (!playing()) { if (Date.now() > sleepAt) sleepAt = 0; return; }
  if (!sleepTold && sleepAt - Date.now() < 60000) { sleepTold = true; showToast(T('Playback stops in {n} min', { n: 1 })); }
  if (Date.now() < sleepAt) return;
  sleepAt = 0;
  document.querySelectorAll('.over').forEach((d) => d._close());
  zooming = null;
  note('');
  if (live) closeLive(); else closeSync();
  Device.awake(false);          // the television may now go to sleep
}, 1000);
addEventListener('keydown', () => Device.awake(true), true);

addEventListener('keydown', (e) => {
  const now = document.activeElement, typing = now?.matches('input:not([type=range]):not([type=checkbox])');
  const player = playing() && !live && window.__rafiqSync?.player;
  const stop = () => { e.preventDefault(); e.stopImmediatePropagation(); };
  const way = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }[e.key];
  const b = $('#banner');
  if (b) {
    const on = b.contains(now);
    if (way === 'up' && !on) { stop(); b._from = now; focusOn($('button', b)); return; }
    if (way && on) { stop(); if (way === 'down') b._close(); return; }
    if (on) return;
  }
  if (zooming && playing()) {
    if (way) zooming.move(way === 'right' ? 0.12 : way === 'left' ? -0.12 : 0, way === 'down' ? 0.12 : way === 'up' ? -0.12 : 0);
    else if (e.key === 'Enter') zooming.next();
    stop();
    zoomNote();
    return;
  }
  if (playing()) {
    const idle = document.body.classList.contains('idle');
    if (idle && live?.lost && e.key === 'Enter') { stop(); note(''); live.again(live.lost); return; }
    if (idle && player && (way === 'left' || way === 'right')) { stop(); player.seek(player.T + (way === 'right' ? 1 : -1) * (e.repeat ? Math.max(30, step()) : step()) * 1000); hint(player); return; }
    wake();
    if (idle && (way || e.key === 'Enter')) { stop(); focusOn(live ? $('.lv-names button.on', live.box) || $('.lv-keys button', live.box) : $('#view-sync .sy-play')); return; }
  }
  if (way) {
    if (now?.matches('.sy-line') && player && (way === 'left' || way === 'right')) { stop(); player.seek(player.T + (way === 'right' ? 1 : -1) * (e.repeat ? 60 : step()) * 1000); return; }
    if (now?.matches('input[type=range]') && (way === 'left' || way === 'right')) { e.stopImmediatePropagation(); return; }
    if (typing && (way === 'left' || way === 'right') && now.value) { const at = now.selectionStart; if (way === 'left' ? at > 0 : at < now.value.length) { e.stopImmediatePropagation(); return; } }
    stop();
    move(scope(), way, playing() || $('.over') ? null : rail);
  } else if (e.key === 'Enter') {
    if (typing && !now._typing) { stop(); now._typing = true; addEventListener('keyup', () => Device.keyboard(), { once: true }); } else if (typing) now._typing = false; else if (now?.matches('.sy-line')) { stop(); player?.play(!player.playing); } else if (now?.matches('[data-more]')) setTimeout(() => { const m = $('.sy-more:not([hidden])'); if (m) focusFirst(m); }, 60);
  }
}, true);
addEventListener('focusout', (e) => { e.target._typing = false; });

// while the controls are hidden: only the time, for a moment
let hintTimer;
const hint = (p) => note(`${span((p.T - p.start) / 1000)} / ${span((p.end - p.start) / 1000)}`, 1500);
function note(text, time) {
  let b = $('#hint');
  if (!b) { b = el('<div id="hint"></div>'); document.body.append(b); }
  b.textContent = text;
  b.hidden = !text;
  clearTimeout(hintTimer);
  if (time) hintTimer = setTimeout(() => { b.hidden = true; }, time);
}

// keys sent by the app; false: nothing left to close
window.tvKey = (k) => {
  const player = playing() && !live && window.__rafiqSync?.player;
  Device.awake(true);
  if (k === 'Back') {
    if ($('#banner')) { $('#banner')._close(); return true; }
    if (zooming && playing()) { zoomEnd(); return true; }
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
    if (k === 'Rewind' && live) { if (live.again) live.again(30); else live.video.currentTime -= 10; }
    if (k === 'Forward' && live) { if (!live.again) live.video.currentTime += 10; else if (live.replay) { live.edge(); live.draw(); } }
    if (k === 'Rewind') player?.seek(player.T - 30000);
    if (k === 'Forward') player?.seek(player.T + 30000);
    if (k === 'Menu') focusOn(live ? $('.lv-keys button', live.box) : $('#view-sync [data-more]'));
  }
  return true;
};
startChat(invoke);
window.tvHidden = () => { kick.flush(); hush(); const p = window.__rafiqSync?.player; if (p?.room) p.room.away = true; if (p?.playing) p.play(false); live?.tiles.forEach((x) => x.video.pause()); };

// ------------------------------------------------------------------ start

async function language() {
  await setAppLanguage(localStorage.getItem('lang') || 'auto');
  setLang(getAppLanguage());
  drawRail();
}

// a missing picture never leaves a broken frame
document.addEventListener('error', (e) => { if (e.target.tagName === 'IMG' && !e.target.matches('.sy-emote, .sy-badge') && !e.target.src.endsWith('/icon.png')) { e.target.classList.add('none'); e.target.src = 'icon.png'; } }, true);

onTooSlow(showToast);
await language();
await start();
await loadMarks(invoke);
go('home');
setTimeout(() => import('./kick-sync.js').then((m) => { sync ??= m; tvOpen(); }), 1500);
setTimeout(lookAgain, 9000);
setInterval(lookAgain, 75000);
if (localStorage.getItem('updates') !== 'off') setTimeout(() => lookForUpdate(false), 5000);
// ---- held in the hand: a touch on the picture shows and hides the controls, turning the phone fills the screen
if (PHONE) {
  addEventListener('click', (e) => {
    if (!playing()) return;
    const wall = e.target.closest('.lv-wall, .sy-wall');
    if (wall && !e.target.closest('button, input, a, .sy-row, .oc-box')) { if (document.body.classList.contains('idle')) wake(); else document.body.classList.add('idle'); } else if (e.target.closest('.lv-panel, .sy-panel, .sy-top, .sy-dialog')) wake();
  }, true);
  const fit = () => {
    const on = playing(), flat = innerWidth > innerHeight, n = live?.tiles?.length || window.__rafiqSync?.player?.decks.length || 1;
    document.documentElement.style.setProperty('--wall', `${Math.min(innerWidth * 0.5625 * n, innerHeight * 0.62)}px`);
    Device.wide(on && flat);
    Device.awake(on);
  };
  new MutationObserver(fit).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  new MutationObserver(fit).observe($('#view-live'), { childList: true, subtree: true });
  addEventListener('resize', fit);
  fit();
}
window.__tv = { remoteDo, enterRoom, lookAgain, banner, openLink, moveDialog, go, openClips, fromBeginning, openLive, openRecording, get live() { return live; }, invoke };
