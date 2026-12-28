// The TV pages: made for a remote control and seen from across the room.
import { invoke, listen, start, follows, kick, showPicture, newer } from './shims.js';
import { T, setLang, LANGS } from './strings.js';
import { setAppLanguage, getAppLanguage, t } from './i18n.js';
import { AllLive, WITH_CHATS, LAYOUT_ICONS, COLORS, placeWithChats, putAt, esc, el } from './kick-allchat.js';
import { Captions, captionPanel, captionLang } from './kick-captions.js';
import { savePicture } from './kick-shot.js';
import { Louder } from './kick-loudest.js';
import { OverChat, overPanel, overSettings, pref, setPref, levelFor, lowest } from './kick-extra.js';
import { Upscaler, LEVELS, setUpscale, levelName, upscaleLevel, onTooSlow } from './kick-upscale.js';
import { start as startChat, CHOICES, REMOVED, opt, setOpt, hush } from './kick-chat.js';
import { Zoom, STEPS, step, setStep, STUTTER, stutter, setStutter, catching, setCatching, catchRate, Watcher, marks, loadMarks, setLater, setSeen } from './kick-watch.js';
import { readLink, newPairs, pack, take } from './kick-find.js';
import { qrPicture } from './kick-qr.js';
import { move, focusFirst, focusOn } from './remote.js';
import { icon, dialog, row, sheet, choose, Bar } from './parts.js';
import { onFull, report, trust, pause as careOff } from './care.js';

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

const PAGES = [
  ['search', () => t('search_title'), 'search', showSearch],
  ['home', () => t('nav_home'), 'home', showHome],
  ['following', () => t('nav_following'), 'heart', showFollowing],
  ['sync', () => T('Watch together'), 'together', showSync],
  ['browse', () => t('nav_browse'), 'compass', showBrowse],
  ['settings', () => t('nav_settings'), 'gear', showSettings],
];
const ABOVE = ['search', 'settings'];          // on a phone these two are at the top, the others below

let turn = 0, before = [];           // `before`: the pages behind this one
let sync = null, live = null;
let chosen = '', wanted = '';        // the card that was opened last, and the one to go back to

function drawRail() {
  rail.innerHTML = '';
  for (const [id, name, picture] of PAGES) {
    if (PHONE && ABOVE.includes(id)) continue;
    const b = el(`<button data-page="${id}">${icon(picture)}<span>${esc(name())}</span></button>`);
    b.onclick = () => go(id);
    rail.append(b);
  }
  rail.append(el('<time></time>'));
  showTime();
}
const showTime = () => { const c = $('time', rail), now = new Date().toLocaleTimeString(getAppLanguage(), { hour: 'numeric', minute: '2-digit', hourCycle: 'h23' }); if (c && c.textContent !== now) c.textContent = now; };
setInterval(showTime, 5000);

// phone: the name of the page, the way back, search and settings
function drawTop(title = '') {
  if (!PHONE) return;
  const p = PAGES.find((x) => x[0] === here.id), main = p && !ABOVE.includes(here.id), box = $('#top');
  box.innerHTML = `${main ? '' : `<button class="leave" aria-label="${esc(T('Back'))}">${icon('leave')}</button>`}<b dir="auto">${esc(title || (here.id === 'home' ? 'Streamlign' : p?.[1]() || ''))}</b>`;
  if (!main) $('.leave', box).onclick = () => { if (!window.tvKey('Back')) go('home'); };
  else for (const id of ABOVE) { const x = PAGES.find((q) => q[0] === id), b = el(`<button aria-label="${esc(x[1]())}">${icon(x[2])}</button>`); b.onclick = () => go(id); box.append(b); }
}

function go(id, arg, back = false) {
  const p = PAGES.find((x) => x[0] === id);
  if (!back) before = p && !(PHONE && ABOVE.includes(id)) ? [] : [...before, { ...here, chosen }];
  wanted = back ? back.chosen || '' : '';
  here = { id, arg };
  state.view = id;
  turn++;
  live?.close();
  live = null;
  $('#view-live').hidden = true;
  $('#view-sync').hidden = id !== 'sync';
  page.hidden = id === 'sync';
  document.body.classList.remove('playing', 'idle', 'chats');
  if (id !== 'sync') sync?.left();
  rail.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.page === id));
  page.innerHTML = '';
  page.scrollTop = 0;
  drawTop();
  (p ? p[3] : { channel: showChannel, category: showCategory }[id])(arg, turn);
}
let here = { id: 'home' };

// Kick refuses too many questions at once: ask again after a moment
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
async function patient(load) {
  for (let i = 1; ; i++) try { return await load(); } catch (e) { if (i > 3 || !(e?.status === 429 || e?.status >= 500 || /429|50[0-4]/.test(plain(e)))) throw e; await pause(1300 * i); }
}
function trouble(e, again) {
  const b = el(`<div class="fail"><p class="dim">${esc(plain(e))}</p><button class="retry">${esc(T('Try again'))}</button></div>`);
  $('button', b).onclick = again;
  return b;
}
const ghosts = (n) => Array(n).fill('<span class="ghost"></span>').join('');

// after a page or a part of it has come: back to the card that was opened, else to the first
function settle(box) {
  const c = wanted && [...box.querySelectorAll('[data-id]')].find((x) => x.dataset.id === wanted);
  if (c) { wanted = ''; if (PHONE) c.scrollIntoView({ block: 'center' }); else focusOn(c); return; }
  if (document.activeElement && document.activeElement !== document.body) return;
  const wait = page.querySelector('.ghost');                 // what stands above comes first, even when it is slower
  if (!wait || !(wait.compareDocumentPosition(box) & Node.DOCUMENT_POSITION_FOLLOWING)) focusFirst(page);
}

// A row or a grid of cards, filled when its data arrives. Says so when there is none.
// fresh: the list renews itself while it is on the screen
function part(title, load, draw, { grid = false, empty = '', fresh = false, into = page } = {}) {
  const mine = turn;
  const box = el(`<section class="part"><h2>${esc(title)}</h2><div class="${grid ? 'grid' : 'row'}"></div></section>`);
  into.append(box);
  const inner = box.lastElementChild;
  if (fresh) box._again = async () => { const list = await load(); if (mine === turn && box.isConnected) renew(box, inner, list || [], draw, empty); };
  const fill = () => {
    inner.innerHTML = ghosts(grid ? 8 : 5);
    patient(load).then((list) => {
      if (mine !== turn || !box.isConnected) return;
      inner.innerHTML = '';
      if (!list?.length && fresh && !empty) { box.hidden = true; return; }
      if (!list?.length) { if (empty) inner.append(el(`<p class="dim">${esc(empty)}</p>`)); else { box.remove(); settle(page); } return; }
      inner.append(...list.map(draw));
      withWhom(inner);
      settle(inner);
    }).catch((e) => {
      if (mine !== turn || !box.isConnected) return;
      const had = inner.contains(document.activeElement);
      inner.replaceChildren(trouble(e, fill));
      if (had) focusFirst(inner);
    });
  };
  fill();
  return box;
}

// pages of one page: [[id, name, draw(box)]]; the chosen one is remembered while the app runs
const tabAt = new Map();
function tabs(list) {
  const key = `${here.id} ${here.arg || ''}`, bar = el('<div class="chips tabs" role="tablist"></div>'), box = el('<div></div>');
  const show = (id) => {
    tabAt.set(key, id);
    bar.querySelectorAll('button').forEach((b) => { const on = b.dataset.tab === id; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    box.innerHTML = '';
    list.find((x) => x[0] === id)[2](box);
  };
  for (const [id, name] of list) { const b = el(`<button role="tab" data-tab="${id}">${esc(name)}</button>`); b.onclick = () => show(id); bar.append(b); }
  page.append(bar, box);
  show(list.some((x) => x[0] === tabAt.get(key)) ? tabAt.get(key) : list[0][0]);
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
    was._more = c._more;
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
    <span class="text">${avatar ? `<img src="${esc(avatar)}" alt="">` : ''}<span><b dir="auto">${esc(title)}</b><em hidden></em><small dir="auto">${esc(name)}</small><small dir="auto">${esc(extra)}</small></span><span class="dots">${icon('more')}</span></span></button>`);
  c._picture = picture;
  near.observe(c);
  return c;
}

// Press: watch. Hold (or the dots on a phone): everything else.
function opens(c, id, run, more) {
  c.dataset.id = id;
  c._more = () => { chosen = id; held(); more(); };
  c.onclick = (e) => { chosen = id; if (e.target.closest?.('.dots')) more(); else run(); };
  c.oncontextmenu = (e) => { e.preventDefault(); c._more(); };
  return c;
}
const titles = new Map();          // of recordings that were shown, for the bar of the player

function liveCard(s) {
  const c = card(s.thumbnail_url, s.title || s.channel_name, s.channel_name, s.game_name, { avatar: s.avatar_url, left: few(s.viewer_count), right: s.started_at ? span((Date.now() - Date.parse(s.started_at)) / 1000) : '', live: true });
  c._with = { login: s.channel_login, name: s.channel_name, game: s.game_name, title: s.title };
  const it = { login: s.channel_login, name: s.channel_name };
  return opens(c, `live ${s.channel_login}`, () => openLive([it]), () => options(c, it));
}

function videoCard(v) {
  const at = v.resume_position_secs || 0;
  const c = card(v.thumbnail_url, v.title || v.channel_name, v.channel_name, v.game_name, { avatar: v.avatar_url, left: ago(v.created_at), right: at ? span(at) + (v.length_seconds ? ` / ${span(v.length_seconds)}` : '') : span(v.length_seconds), live: v.is_live, seen: at && v.length_seconds ? at / v.length_seconds : 0, done: !v.is_live && marks.seen.has(v.id) });
  c._with = { id: v.id, login: v.channel_login };
  titles.set(v.id, v.title || '');
  const it = { login: v.channel_login, name: v.channel_name, id: v.id, at, live: v.is_live };
  return opens(c, v.id, () => openRecording([{ login: it.login, videos: [it.id] }], at ? { id: it.id, file: at } : 'start'), () => options(c, it));
}

// The whole list is played, beginning with the chosen one.
const clipCard = (list) => (x, i) => {
  const c = card(x.thumbnail_url, x.title || x.broadcaster_name, x.broadcaster_name, x.game_name, { avatar: x.broadcaster_avatar, left: ago(x.created_at), right: span(x.duration_seconds) });
  return opens(c, x.slug, () => openClips(list, i), () => go('channel', x.broadcaster_login));
};
const clipPart = (load, into) => {
  let list = [];
  const now = { period: localStorage.getItem('clips_period') || 'LAST_WEEK', sort: localStorage.getItem('clips_sort') || 'views' };
  const box = part('', async () => (list = await load(now)), (x, i) => clipCard(list)(x, i), { empty: t('empty_no_clips'), grid: true, into }), chips = el('<div class="chips small"></div>');
  const add = (k, id, name) => { const b = el(`<button data-chip="${id}" class="${now[k] === id ? 'on' : ''}">${esc(name)}</button>`); b.onclick = () => { localStorage.setItem(`clips_${k}`, id); const next = clipPart(load, into); box.replaceWith(next); focusOn($(`[data-chip="${id}"]`, next)); }; chips.append(b); };
  for (const [id, key] of [['LAST_DAY', 'period_day'], ['LAST_WEEK', 'period_week'], ['LAST_MONTH', 'period_month'], ['ALL_TIME', 'period_all']]) add('period', id, t(key));
  chips.append(el('<i></i>'));
  for (const [id, key] of [['views', 'sort_views'], ['newest', 'sort_newest'], ['longest', 'fsort_longest']]) add('sort', id, t(key));
  box.firstElementChild.after(chips);
  return box;
};

const channelCard = (s) => {
  const c = el(`<button class="who"><img src="${esc(s.avatar_url || 'icon.png')}" alt=""><span><b>${esc(s.channel_name || s.name || s.channel_login)}</b><small>${s.is_live ? `<b class="live">${esc(T('Live now'))}</b>` : esc(s.followers ? T('{n} followers', { n: few(s.followers) }) : '')}</small></span></button>`);
  c.dataset.id = `channel ${s.channel_login || s.login}`;
  c.onclick = () => { chosen = c.dataset.id; go('channel', s.channel_login || s.login); };
  return c;
};

const gameCard = (g) => {
  const c = el(`<button class="game"><img src="${esc(g.box_art_url)}" alt="" loading="lazy"><b dir="auto">${esc(g.name)}</b><small>${esc(t('unit_viewers', { n: few(g.viewers_count) }))}</small></button>`);
  c.dataset.id = `game ${g.name}`;
  c.onclick = () => { chosen = c.dataset.id; go('category', g.name); };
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

// two that are on air together
function pairCard(p, all) {
  const two = p.streams.map((x) => all.find((s) => s.channel_login === x.login)).filter(Boolean), names = p.streams.map((x) => x.name).join(' + ');
  const c = el(`<button class="card"><span class="pic two"><img alt=""><img alt=""><b class="live">${esc(T('Live now'))}</b></span><span class="text"><span><b dir="auto">${esc(names)}</b><small dir="auto">${esc(p.game || '')}</small></span></span></button>`);
  c.querySelectorAll('.pic img').forEach((img, i) => { if (two[i]) showPicture(img, two[i].thumbnail_url); });
  return opens(c, `pair ${names}`, () => openLive(p.streams), () => openLive(p.streams));
}

// the first stream, large
function hero(first) {
  const mine = turn, box = el('<section class="hero ghost"></section>');
  page.append(box);
  first.then((s) => {
    if (mine !== turn || !box.isConnected) return;
    if (!s) { box.remove(); settle(page); return; }
    const it = { login: s.channel_login, name: s.channel_name }, id = `hero ${s.channel_login}`;
    box.className = 'hero';
    box.innerHTML = `<img alt=""><div><span class="name"><img src="${esc(s.avatar_url || 'icon.png')}" alt=""><bdi>${esc(s.channel_name)}</bdi><b class="live">${esc(T('Live now'))}</b></span><h1 dir="auto">${esc(s.title || s.channel_name)}</h1><p><bdi>${esc(s.game_name)}</bdi> · ${esc(t('unit_viewers', { n: few(s.viewer_count) }))}</p><div class="tools"><button class="main">${icon('play')}${esc(t('ch_watch_lbl'))}</button><button>${esc(T('More choices'))}</button></div></div>`;
    showPicture($(':scope > img', box), s.thumbnail_url);
    const [watch, more] = box.querySelectorAll('.tools button');
    opens(watch, id, () => openLive([it]), () => options(box, it));
    opens(more, `${id} more`, () => options(box, it), () => options(box, it));
    if (PHONE) $(':scope > img', box).onclick = () => watch.click();
    settle(box);
  }, () => { box.remove(); settle(page); });
}

const kept = (list) => list.map((v) => ({ ...v, thumbnail_url: v.thumbnail_url || `http://127.0.0.1/video-picture/${v.id}`, length_seconds: v.duration_secs, resume_position_secs: v.position_secs }));
function showHome() {
  const lang = localStorage.getItem('streams_lang') || '', languages = lang ? [lang] : [], some = follows().length > 0;
  const top = async () => (await invoke('fetch_top_streams_page', { limit: 24, languages })).streams;
  // what the large picture has asked is not asked again
  const once = (load) => { let first = patient(load); return () => { const p = first || load(); first = null; return p; }; };
  const mine = some ? once(() => invoke('fetch_followed_live')) : null, popular = once(top), a = mine?.(), b = popular();
  let used = [Boolean(a), true];
  const take = (i, p, load) => () => { if (used[i]) { used[i] = false; return p; } return load(); };
  hero(Promise.resolve(a).catch(() => null).then(async (l) => l?.[0] || (await b)[0]));
  if (!some) {
    const e = el(`<section class="empty"><p>${esc(T('Follow channels and they appear here first'))}</p><button class="btn">${esc(T('Add a channel by name'))}</button></section>`);
    $('button', e).onclick = () => { tabAt.set('following ', 'channels'); go('following'); };
    page.append(e);
  } else {
    part(t('nav_following'), take(0, a, () => invoke('fetch_followed_live')), liveCard, { fresh: true });
    let all = [];
    part(T('Live together now'), async () => { all = await a; return all.length > 1 ? invoke('together_now', {}).catch(() => []) : []; }, (p) => pairCard(p, all));
  }
  part(T('Continue watching'), async () => kept(await invoke('fetch_viewed_videos', { limit: 12 })), videoCard);
  if (marks.later.size) part(T('Watch later'), async () => kept(await invoke('later_list')), videoCard);
  part(T('Popular categories'), async () => (await invoke('fetch_top_games_page', { limit: 30 })).games.slice(0, 16), gameCard);
  part(t('dash_row_popular'), take(1, b, top), liveCard, { grid: true, fresh: true });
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
  page.append(el(`<h1>${esc(t('nav_following'))}</h1>`));
  const some = follows().length, channels = ['channels', T('Channels'), (box) => {
    box.append(addByName(async (login) => { state.localFollows = await invoke('toggle_local_follow', { login, want_follow: true }); tabAt.set('following ', 'channels'); go('following'); }));
    if (some) part('', async () => follows(), (f) => channelCard({ ...f, channel_name: f.name }), { grid: true, into: box });
    else box.append(el(`<p class="dim">${esc(T('Follow channels and they appear here first'))}</p>`));
  }];
  const box = tabs(some ? [
    ['live', T('Live now'), (b) => part('', () => invoke('fetch_followed_live'), liveCard, { fresh: true, grid: true, into: b, empty: T('Nobody you follow is live now') })],
    ['videos', T('Past streams'), (b) => part('', () => invoke('fetch_followed_recent_vods', { limit: 24 }), videoCard, { grid: true, into: b, empty: T('Nothing found yet') })],
    ['clips', t('tab_clips'), (b) => clipPart((x) => invoke('fetch_followed_top_clips', { ...x, limit: 24 }), b)],
    channels,
  ] : [channels]);
  if (!some) focusFirst(box);
}

let words = '';
const searches = () => { try { return JSON.parse(localStorage.getItem('searches')) || []; } catch (_) { return []; } };
function showSearch(_a, mine) {
  const f = el(`<form class="add big"><input placeholder="${esc(T('Channels, categories and streams'))}" aria-label="${esc(t('search_title'))}" value="${esc(words)}" spellcheck="false" autocomplete="off" enterkeyhint="search"><button aria-label="${esc(t('search_title'))}">${icon('search').replace('<svg', '<svg width="22" height="22"')}</button></form>`);
  const out = el('<div></div>'), input = $('input', f);
  let timer, n = 0;
  // before anything is typed: what was looked for, who is followed, what is popular
  const offer = () => {
    out.innerHTML = '';
    const old = searches();
    if (old.length) {
      const s = el(`<section class="part"><h2>${esc(T('Recent searches'))}</h2><div class="chips"></div></section>`), chips = s.lastElementChild;
      for (const w of old) { const b = el(`<button dir="auto">${esc(w)}</button>`); b.onclick = () => { input.value = w; run().then(() => focusFirst(out)); }; chips.append(b); }
      const b = el(`<button class="dim">${esc(T('Clear'))}</button>`);
      b.onclick = () => { localStorage.removeItem('searches'); offer(); focusOn(input); };
      chips.append(b);
      out.append(s);
    }
    if (follows().length) part(t('nav_following'), async () => follows(), (x) => channelCard({ ...x, channel_name: x.name }), { into: out });
    part(T('Popular categories'), async () => (await invoke('fetch_top_games_page', { limit: 30 })).games.slice(0, 16), gameCard, { into: out });
  };
  const run = async () => {
    const q = input.value.trim(), k = ++n;
    words = q;
    if (!q) { offer(); return; }
    if ((q.match(/[\p{L}\p{N}]/gu) || []).length < 3) { out.innerHTML = `<p class="dim">${esc(T('Type at least 3 letters'))}</p>`; return; }
    out.innerHTML = `<div class="grid">${ghosts(8)}</div>`;
    let r;
    try { r = await patient(() => invoke('search_all', { query: q })); } catch (e) { if (k === n && mine === turn) out.replaceChildren(trouble(e, run)); return; }
    if (!r || k !== n || mine !== turn) return;
    out.innerHTML = '';
    const list = (title, items, draw, cls = 'row') => { if (!items.length) return; const s = el(`<section class="part"><h2>${esc(title)}</h2><div class="${cls}"></div></section>`); s.lastElementChild.append(...items.map(draw)); out.append(s); withWhom(s); };
    list(t('search_ac_ch'), r.channels, channelCard);
    list(T('Live now'), r.live_streams, liveCard);
    list(t('nav_browse'), r.categories, gameCard);
    list(T('Past streams'), r.videos, videoCard);
    if (!out.childElementCount) { out.append(el(`<p class="dim">${esc(T('Not found on Kick'))}</p>`)); return; }
    clearTimeout(timer);
    timer = setTimeout(() => { if (k === n) localStorage.setItem('searches', JSON.stringify([q, ...searches().filter((x) => x.toLowerCase() !== q.toLowerCase())].slice(0, 8))); }, 1500);
    settle(out);
  };
  input.oninput = () => { clearTimeout(timer); timer = setTimeout(run, 450); };
  f.onsubmit = (e) => { e.preventDefault(); clearTimeout(timer); input.blur(); run().then(() => focusFirst(out)); };
  page.append(f, out);
  if (!PHONE || !words) focusOn(input);
  run().then(() => { if (words && !PHONE) focusFirst(out); });
}

function showBrowse() {
  page.append(el(`<h1>${esc(t('nav_browse'))}</h1>`));
  part('', async () => { const [a, b] = await Promise.all([1, 2].map((after) => invoke('fetch_top_games_page', { limit: 30, after }))); return [...a.games, ...b.games]; }, gameCard, { grid: true, empty: T('Nothing found yet') }).classList.add('games');
}

function showCategory(name) {
  drawTop(name);
  page.append(el(`<h1 dir="auto">${esc(name)}</h1>`));
  part(T('Live now'), async () => (await invoke('fetch_top_streams_page', { game: name, limit: 30 })).streams, liveCard, { grid: true, fresh: true, empty: T('This stream has ended') });
}

async function showChannel(login, mine) {
  drawTop(' ');
  page.append(el(`<div class="grid">${ghosts(8)}</div>`));
  let a;
  try { a = await patient(() => invoke('fetch_channel_about', { login })); } catch (e) { if (mine === turn) { page.replaceChildren(trouble(e, () => go('channel', login, { chosen: wanted }))); focusFirst(page); } return; }
  if (mine !== turn) return;
  page.innerHTML = '';
  const top = el(`<header class="channel"><img src="${esc(a.avatar_url || 'icon.png')}" alt=""><div><h1>${esc(a.display_name)}</h1><p class="dim">${esc(T('{n} followers', { n: few(a.followers_count) }))}</p></div><div class="tools"></div></header>`);
  page.append(top);
  $('.tools', top).append(followButton(login));
  tabs([
    ['videos', T('Past streams'), (b) => part('', () => invoke('fetch_channel_videos', { login }), videoCard, { grid: true, into: b, empty: T('This recording is not available. It may be deleted or for subscribers only.') })],
    ['clips', t('tab_clips'), (b) => clipPart(async (x) => (await invoke('fetch_channel_clips_page', { login, filter: x.period, sort: x.sort })).clips, b)],
    ...(a.description ? [['about', t('tab_about'), (b) => b.append(el(`<p dir="auto" style="max-width:760px">${esc(a.description)}</p>`))]] : []),
  ]);
  if (!wanted) focusFirst(top);
  const now = await patient(() => invoke('fetch_channel_live_status', { login })).catch(() => null);
  if (mine !== turn || !now) return;
  const b = el(`<button class="main">${icon('play')}${esc(t('ch_watch_live'))}</button>`), had = top.contains(document.activeElement);
  opens(b, `live ${login}`, () => openLive([{ login, name: a.display_name }]), () => options(top, { login, name: a.display_name }));
  $('.tools', top).prepend(b);
  if (had) focusOn(b);
}

const isFollowed = (login) => follows().some((f) => f.login === login);
const follow = async (login, on) => { state.localFollows = await invoke('toggle_local_follow', { login, want_follow: on }).catch((e) => { showToast(plain(e)); return follows(); }); };
const followRow = (login) => ({ id: 'follow', icon: 'heart', name: isFollowed(login) ? t('ctx_unfollow') : t('follow'), keep: true, run: () => follow(login, !isFollowed(login)) });

function followButton(login) {
  const b = el('<button></button>'), draw = () => { b.textContent = isFollowed(login) ? t('ctx_unfollow') : t('follow'); };
  b.onclick = async () => { await follow(login, !isFollowed(login)); draw(); };
  draw();
  return b;
}

const STREAM_LANGS = ['ar', 'en', 'es', 'pt', 'fr', 'de', 'it', 'pl', 'ru', 'tr', 'ja', 'ko', 'zh', 'id'];
function showSettings() {
  page.append(el(`<h1>${esc(t('nav_settings'))}</h1>`));
  const box = el('<div class="settings"></div>'), own = (c) => new Intl.DisplayNames([c], { type: 'language' }).of(c), nameOf = (list, k) => list.find((x) => x[0] === k)?.[1] || '';
  page.append(box);
  const allow = (k) => {
    const set = (yes) => { localStorage.setItem('alerts', yes ? k : 'open'); tellDevice(); draw(); if (!yes) showToast(T(PHONE ? 'Notices are not allowed for this app. Allow them in the settings of the phone.' : 'Notices are not allowed for this app. Allow them in the settings of the TV.')); };
    if (k !== 'always') { set(true); return; }
    window.tvAllowed = (yes) => { window.tvAllowed = null; set(yes); };
    Device.allowNotices();
  };
  const one = (icon, name, list, now, pick) => ({ icon, name, value: nameOf(list, now), run: () => choose(name, list, now, async (v) => { await pick(v); if (here.id === 'settings') draw(); }) });
  const flip = (icon, name, on, set) => ({ icon, name, sw: on, run: () => { set(!on); draw(); } });
  const groups = () => {
    const auto = localStorage.getItem('updates') !== 'off', clips = localStorage.getItem('clips_stop') !== '1', chat = { still: 'hand', merge: 'together', aloud: 'volume' };
    return [
      [T('General'), [
        one('globe', T('Language'), [['auto', t('lang_auto')], ...Object.entries(LANGS)], localStorage.getItem('lang') || 'auto', async (id) => { localStorage.setItem('lang', id); await language(); go('settings'); }),
        one('live', T('Language of popular streams'), [['', t('lang_all')], ...STREAM_LANGS.map((c) => [c, own(c)])], localStorage.getItem('streams_lang') || '', (id) => localStorage.setItem('streams_lang', id)),
        one('bell', T('Live alerts'), [['off', T('Off')], ['open', T('While the app is open')], ['always', T('Also when the app is closed')]], alerts(), allow),
      ]],
      [T('Playback'), [
        one('on', T('Skip buttons'), STEPS.map((n) => [n, T('{n} s', { n })]), step(), setStep),
        one('wave', T('After a stutter'), STUTTER.map(([k, name]) => [k, T(name)]), stutter(), setStutter),
        one('wand', T('Clearer picture'), LEVELS.map(([k, name]) => [k, T(name)]), upscaleLevel(), setUpscale),
        flip('gauge', T('Catch up with live gently'), catching(), setCatching),
        flip('next', `${t('tab_clips')}: ${T('Play one after another')}`, clips, (on) => localStorage.setItem('clips_stop', on ? '0' : '1')),
      ]],
      [T('Chat'), [...CHOICES, REMOVED].map(([k, name]) => flip(chat[k] || 'chat', T(name), opt(k), (on) => setOpt(k, on)))],
      [T('Phone and computer'), [
        !PHONE && { icon: 'phone', name: T('Phone as a remote control'), value: Device.remoteOn() ? T('On') : '', run: remoteDialog },
        { icon: 'swap', name: T('Move follows and settings to or from the computer'), run: moveDialog },
      ]],
      [`Streamlign ${Device.version()}`, [
        flip('refresh', t('set_sys_auto_update'), auto, (on) => localStorage.setItem('updates', on ? 'on' : 'off')),
        { icon: 'search', name: t('about_check_update'), run: () => lookForUpdate(true) },
        { icon: 'gauge', name: T('Playback report'), run: () => { const d = dialog(T('Playback report')); $('.box', d).append(...report().map((x) => el(`<pre class="care" dir="ltr">${esc(x)}</pre>`)), d._shut = el(`<button>${esc(T('Close'))}</button>`)); d._shut.onclick = () => d._close(); d._shut.focus(); } },
      ]],
    ];
  };
  const draw = () => {
    const had = box.contains(document.activeElement) && document.activeElement.dataset.key;
    box.innerHTML = '';
    for (const [title, items] of groups()) {
      const s = el(`<section class="part"><h2>${esc(title)}</h2><div class="group"></div></section>`);
      for (const i of items.filter(Boolean)) { const b = row(i); b.onclick = i.run; s.lastElementChild.append(b); }
      box.append(s);
    }
    const b = had && [...box.querySelectorAll('.item')].find((x) => x.dataset.key === had);
    if (b) focusOn(b);
  };
  draw();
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
  else if (what === 'page' && ['home', 'following'].includes(arg)) { document.querySelectorAll('.over').forEach((d) => d._close()); if (playing()) { if (live) closeLive(); else await closeSync(); } document.activeElement?.blur(); go(arg); }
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

function options(c, s) {
  const one = [{ login: s.login, videos: [s.id] }], people = c._people || [];
  const later = marks.later.has(s.id), seen = marks.seen.has(s.id), again = () => go(here.id, here.arg, { chosen });
  sheet($('.text b, h1', c)?.textContent || s.name, () => [{ items: [
    s.at && { icon: 'play', main: true, name: T('Continue from {time}', { time: span(s.at) }), run: () => openRecording(one, { id: s.id, file: s.at }) },
    s.id ? { icon: s.at ? 'prev' : 'play', main: !s.at, name: s.at ? T('From the beginning') : t('ch_watch_lbl'), run: () => openRecording(one, 'start') } : { icon: 'play', main: true, name: t('ch_watch_lbl'), run: () => openLive([s]) },
    !s.id && { icon: 'prev', name: T('From the beginning'), run: () => fromBeginning(s) },
    { icon: 'together', name: T('Watch with those who were live at the same time'), run: () => chooseShared(s, people) },
  ] }, s.id && !s.live && { items: [
    { icon: 'bookmark', name: T(later ? 'Remove from Watch later' : 'Watch later'), run: async () => { await setLater(invoke, s.id, !later); showToast(T(later ? 'Removed from Watch later' : 'Added to Watch later')); if (here.id === 'home') again(); } },
    { icon: 'eye', name: t(seen ? 'fvod_mark_unwatched' : 'fvod_mark_watched'), run: async () => { await setSeen(invoke, s.id, !seen); if (!seen) marks.later.delete(s.id); again(); } },
  ] }, { title: s.name, items: [
    (here.id !== 'channel' || here.arg !== s.login) && { icon: 'person', name: T('Open the channel'), run: () => go('channel', s.login) },
    followRow(s.login),
  ] }]);
}

async function chooseShared(s, people = []) {
  const d = dialog(T('Watch with those who were live at the same time')), box = el('<div class="shared"></div>');
  $('.box', d).classList.add('wide');
  $('.box', d).append(box);
  const { SharedPanel } = await import('./kick-shared.js');
  new SharedPanel(box, { ...rafiq.sharedDeps, follows: () => [...new Set([...follows().map((f) => f.login), ...people.map((p) => p.login)])], watch: (streams) => { d._close(); openRecording(streams, s.id ? null : 'now'); } }, { login: s.login, id: s.id || '' }).load();
  focusFirst(d);
}

// ------------------------------------------------------------------ recordings, on one clock (the desktop player)

async function showSync() {
  sync ??= await import('./kick-sync.js');
  if (here.id !== 'sync') return;
  sync.opened();
  if (!window.__rafiqSync.player && !here.arg) { await window.__rafiqSync.showHome(); focusOn($('#view-sync .btn.primary')); if (document.activeElement === document.body) focusFirst($('#view-sync')); }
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
  before = here.id === 'live' ? before : [...before, { ...here, chosen }];
  const keep = before;
  sync ??= await import('./kick-sync.js');
  go('sync', 'player');
  before = keep;
  document.body.classList.add('playing');
  await sync.openPlayer(streams, at);
  if (!window.__rafiqSync.player) { document.body.classList.remove('playing'); return; }
  wake();
  recorder?.bar.focus();
}
// The player of the computer has its buttons in rows; here the same player gets the bar of this app.
let recorder = null;
class Recorder {
  constructor(p) {
    this.p = p;
    this.root = $('#view-sync .sy-player');
    this.bar = new Bar(p.wall);
    this.bar.line(p.line);
    this.under = el('<div class="lv-under"></div>');
    p.wall.after(this.under);
    this.root.classList.toggle('single', p.decks.length < 2);
    if (PHONE && !p.chatOpen && !p.onWall && localStorage.getItem('phone_chat') !== 'off') p.toggleChat();
    this.draw();
    this.timer = setInterval(() => this.tick(), 400);
  }

  get many() { return this.p.decks.length > 1; }
  get heard() { return this.p.decks[this.p.ear < 0 ? this.p.big : this.p.ear] || this.p.decks[0]; }

  tick() {
    if (this.p.closed || !this.root.isConnected) { clearInterval(this.timer); if (recorder === this) recorder = null; return; }
    const p = this.p;
    this.bar.time(span((p.T - p.start) / 1000), span((p.end - p.start) / 1000));
    if (!document.body.classList.contains('idle')) this.draw();
  }

  draw() {
    const p = this.p, d = this.heard, id = d.at(p.T).seg?.id, state = $('.sy-state', this.root)?.textContent, day = new Date(p.T).toLocaleDateString(getAppLanguage(), { weekday: 'long', day: 'numeric', month: 'long' });
    const names = p.decks.map((x) => x.info.name).join(' + '), about = { picture: d.info.avatar, title: titles.get(id) || names, sub: [names, state || day].filter(Boolean) };
    this.bar.info(about);
    under(this.under, about, d.info.login);
    document.body.classList.toggle('chats', p.onWall);
    const n = step(), act = (k) => () => { p.acts[k](); this.draw(); }, live = p.decks.some((x) => x.segs.some((q) => q.live));
    this.bar.keys({
      lead: PHONE ? [{ id: 'leave', icon: 'leave', name: T('Back'), run: closeSync }] : [],
      who: this.many ? [...p.decks.map((x, i) => ({ name: x.info.name, color: COLORS[i], on: p.ear === i || p.ear === -1, run: () => { p.listen(i); this.draw(); }, off: !p.mine.includes(x) }))].filter((x) => !x.off) : [],
      mid: [
        !PHONE && { id: 'far', icon: 'far', name: T('1 minute back'), short: '−1:00', run: act('back60') },
        { id: 'back', icon: 'back', n, name: T('Back {n} s', { n }), run: act('back10') },
        { id: 'play', big: true, icon: p.playing ? 'pause' : 'play', name: T(p.playing ? 'Pause' : 'Play'), run: act('play') },
        { id: 'on', icon: 'on', n, name: T('Forward {n} s', { n }), run: act('on10') },
        !PHONE && { id: 'farOn', icon: 'farOn', name: T('1 minute forward'), short: '+1:00', run: act('on60') },
        live && { id: 'live', icon: 'live', name: T('Back to live'), run: act('live') },
      ],
      low: [
        { id: 'chat', icon: 'chat', name: T('Chat'), on: p.chatOpen || p.onWall, run: () => { p.toggleChat(); localStorage.setItem('phone_chat', p.chatOpen ? 'on' : 'off'); this.draw(); } },
        { id: 'peaks', icon: 'peaks', name: T('Find a moment'), run: () => this.moments() },
        !PHONE && { id: 'quality', icon: 'quality', name: T('Quality'), run: () => this.quality() },
        this.many && { id: 'layout', icon: 'layout', name: T('Layout'), run: () => this.layout() },
        !PHONE && { id: 'more', icon: 'more', name: T('More'), run: () => this.more() },
        PHONE && fullKey(),
      ],
      end: PHONE ? [{ id: 'more', icon: 'more', name: T('More'), run: () => this.more() }] : [],
    });
  }

  quality() {
    const p = this.p, all = [...new Set(p.decks.flatMap((d) => d.segs[0].heights))].sort((a, b) => b - a), q = $('.sy-q', this.root);
    choose(T('Quality'), [[0, T('Automatic quality')], ...all.map((h) => [h, `${h}p`])], p.height, (h) => { q.value = String(h); q.onchange({ target: q }); });
  }
  layouts() { return [['grid', T('Grid')], ['big', T('One large')], ['one', T('One only')], ...WITH_CHATS.map(([id, name]) => [id, T(name)])]; }
  layout() { choose(T('Layout'), this.layouts(), this.p.layout, (id) => { this.p.setLayout(id); this.draw(); }); }
  open(k) { return () => { this.p.acts[k](); const d = $('.sy-dialog'); if (d) focusFirst($('.sy-dhead', d).nextElementSibling || d); }; }

  moments() {
    sheet(T('Find a moment'), () => [{ items: [
      { icon: 'peaks', name: T('Chat peaks'), run: this.open('peaks') },
      this.many && { icon: 'together', name: T('Strongest shared moment'), run: this.open('best') },
      { icon: 'search', name: T('Search the whole chat'), run: this.open('words') },
      { icon: 'picture', name: T('Find by pictures'), run: this.open('pictures') },
      { icon: 'clock', name: T('Go to time'), run: this.open('go') },
    ] }, { title: T('Marks'), items: [
      { icon: 'plus', name: T('Add mark'), run: this.open('mark') },
      { icon: 'flag', name: T('Marks'), value: this.p.marks.length || '', run: this.open('marks') },
    ] }]);
  }

  more() {
    const p = this.p, rates = [0.5, 0.75, 1, 1.25, 1.5, 2].map((r) => [r, `${r}×`]), places = [['left', T('Chat on the left')], ['right', T('Chat on the right')], ['bottom', T('Chat below')]], where = $('.sy-place select', this.root);
    sheet(p.decks.map((d) => d.info.name).join(' + '), () => [
      { title: T('Playback'), items: [
        PHONE && { icon: 'quality', name: T('Quality'), value: p.height ? `${p.height}p` : T('Automatic quality'), keep: true, run: () => this.quality() },
        { icon: 'gauge', name: T('Speed'), value: `${p.rate}×`, keep: true, run: () => choose(T('Speed'), rates, p.rate, (r) => p.setRate(r)) },
        { icon: 'volume', name: T('Louder sound'), value: p.loud > 100 ? `${p.loud}%` : T('Off'), keep: true, run: () => choose(T('Louder sound'), [[100, T('Off')], [150, '150%'], [200, '200%']], p.loud, (v) => { p.loud = v; p.showLoud(); p.sound(); p.keep(); }) },
        { icon: 'ear', name: T('Audio only'), sw: p.soundOnly, run: () => p.onlySound() },
        { icon: 'loop', name: T('Repeat a part'), run: this.open('loop') },
        { icon: 'on', name: T('Skip buttons'), value: T('{n} s', { n: step() }), keep: true, run: () => choose(T('Skip buttons'), STEPS.map((n) => [n, T('{n} s', { n })]), step(), (n) => { setStep(n); p.showStep(); this.draw(); }) },
        { icon: 'moon', name: t('ps_sleep_timer'), value: sleepLeft(), keep: true, run: sleepDialog },
      ] },
      this.many && { title: T('Streams'), items: [
        ...p.decks.map((d, i) => ({ icon: 'person', name: d.info.name, sw: p.mine.includes(d), run: () => { p.setHidden(i, p.mine.includes(d)); this.draw(); } })),
        { icon: 'live', name: T('Hide streams that are offline'), sw: p.hideOff, run: () => p.setHideOff(!p.hideOff) },
        !PHONE && { icon: 'layout', name: T('Fill the whole screen'), sw: p.fill, run: () => p.setFill(!p.fill) },
        { icon: 'volume', name: T('All sounds'), sw: p.ear === -1, run: () => p.listen(p.ear === -1 ? 0 : -1) },
        { icon: 'live', name: T('Loudest'), sw: Boolean(p.loudest), run: () => p.automatic(!p.loudest) },
        { icon: 'wave', name: T('Match by sound'), run: this.open('align') },
        { icon: 'hand', name: T('Adjust by hand'), run: this.open('fine') },
      ] },
      { title: T('Picture and chat'), items: [
        !p.onWall && !PHONE && { icon: 'layout', name: T('Chat position'), value: places.find(([k]) => k === p.chatPlace)?.[1], keep: true, run: () => choose(T('Chat position'), places, p.chatPlace, (v) => { where.value = v; where.onchange(); }) },
        overRow(),
        captionRow(() => p.spoken.captions),
        { icon: 'zoom', name: T('Zoom'), run: () => zoomMode(p.zoomed()) },
        clearRow(),
        { icon: 'camera', name: T('Take a picture'), run: p.acts.shot },
      ] },
      { title: T('More'), items: [
        { icon: 'friends', name: T('Watch with friends'), run: this.open('friends') },
        PHONE && this.many && { icon: 'link', name: T('Copy a link to this moment'), run: p.acts.share },
        { icon: 'flag', name: p.from ? T('Show the beginning') : T('Start here'), run: p.acts.from },
        { icon: 'person', name: T('Open the channel'), run: async () => { const login = this.heard.info.login; await closeSync(); go('channel', login); } },
      ] },
    ]);
  }
}

// also when "watch together" was opened from the shared page itself
new MutationObserver(() => {
  const p = window.__rafiqSync?.player;
  if (here.id !== 'sync' || !p || !$('#view-sync .sy-player') || recorder?.p === p) return;
  clearInterval(recorder?.timer);
  note('');
  document.body.classList.add('playing');
  recorder = new Recorder(p);
  wake();
  recorder.bar.focus();
}).observe($('#view-sync'), { childList: true });

async function closeSync() {
  window.__rafiqSync.player?.close();
  leaveFull();
  await freshMarks();
  document.body.classList.remove('playing', 'idle', 'chats');
  const p = before.pop();
  if (p && p.id !== 'sync') { $('#view-sync').innerHTML = ''; go(p.id, p.arg, p); return; }
  here = { id: 'sync' };
  drawTop();
  window.__rafiqSync.showHome().then(() => focusFirst($('#view-sync')));
}

// ------------------------------------------------------------------ live streams, up to four

const MOST = 4;
const captionDialog = (one) => { const d = dialog(T('Captions'), true); $('.box', d).append(captionPanel(one)); focusFirst(d); };
const captionRow = (one) => ({ icon: 'cc', name: T('Captions'), value: captionLang() ? T('On') : T('Off'), keep: true, run: () => captionDialog(one) });
const overRow = () => ({ icon: 'peaks', name: T('Chat over the video'), value: overSettings().mode === 'off' ? T('Off') : T('On'), keep: true, run: () => { const d = dialog(T('Chat over the video'), true); $('.box', d).append(overPanel()); focusFirst(d); } });
const clearRow = () => ({ icon: 'wand', name: T('Clearer picture'), value: levelName(), keep: true, run: () => choose(T('Clearer picture'), LEVELS.map(([k, name]) => [k, T(name)]), upscaleLevel(), setUpscale) });
const sleepLeft = () => (sleepAt ? T('{n} min', { n: Math.max(1, Math.ceil((sleepAt - Date.now()) / 60000)) }) : T('Off'));

// phone, upright: what is playing, between the picture and the chat
function under(box, { picture, title, sub }, login) {
  if (!PHONE || !box) return;
  const key = JSON.stringify([picture, title, sub, isFollowed(login)]);
  if (box.dataset.key === key) return;
  box.dataset.key = key;
  box.innerHTML = `${picture ? `<img src="${esc(picture)}" alt="">` : ''}<div><b dir="auto">${esc(title)}</b><small dir="auto"><bdi>${sub.map(esc).join('</bdi> · <bdi>')}</bdi></small></div>`;
  const b = followButton(login), run = b.onclick;
  b.onclick = async () => { await run(); delete box.dataset.key; };
  box.append(b);
  $('img', box)?.addEventListener('click', () => go('channel', login));
}

// phone: the video over the whole screen, lying
let lying = false;
const flat = () => innerWidth > innerHeight;
function turnTo(on) { lying = on; Device.turn(on ? 'flat' : 'upright'); }
function leaveFull() { if (PHONE) { lying = false; Device.turn(''); } }
const fullKey = () => ({ id: 'full', icon: flat() ? 'small' : 'full', name: T('Full screen'), run: () => turnTo(!flat()) });

class Live {
  constructor(streams) {
    this.box = $('#view-live');
    this.box.hidden = false;
    this.box.innerHTML = `<div class="lv-wall"></div><div class="lv-under"></div><aside class="lv-chat"></aside>`;
    this.wall = $('.lv-wall', this.box);
    this.bar = new Bar(this.wall);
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
    this.wall.prepend(box);
    this.tiles.push(tile);
    this.learn(tile);
    tile.up = new Upscaler(tile.video);
    tile.zoom = new Zoom(box, tile.video);
    tile.louder = new Louder(tile.video);
    tile.captions = new Captions(box, tile.video, () => (this.tiles[this.ear] === tile ? tile.hls : null));
    tile.pace = {};
    tile.watch = new Watcher(tile.video, (n) => { if (this.tiles[this.ear] === tile) this.missed(n); });
    this.play(tile);
    if (draw) this.draw();
  }

  // title, game and viewers for the bar, renewed every minute
  async learn(tile) {
    const s = await patient(() => invoke('fetch_channel_live_status', { login: tile.login })).catch(() => null);
    if (this.closed || !tile.box.isConnected) return;
    if (s) { tile.info = s; this.tell(); }
    setTimeout(() => { if (!this.closed && tile.box.isConnected) this.learn(tile); }, 60000);
  }

  tell() {
    const x = this.tiles[this.ear], i = x?.info;
    if (!x) return;
    const at = i?.started_at ? span((Date.now() - Date.parse(i.started_at)) / 1000) : '';
    const about = { picture: i?.avatar_url, title: i?.title || x.name, sub: [x.name, i?.game_name, i && t('unit_viewers', { n: few(i.viewer_count) }), at].filter(Boolean) };
    this.bar.info(about);
    under($('.lv-under', this.box), about, x.login);
  }

  async play(tile, tries = 0) {
    const off = $('.sy-off', tile.box), again = () => { tile.watch.wait(); if (!this.closed && tile.box.isConnected && tries < 6) setTimeout(() => this.play(tile, tries + 1), 1500 * (tries + 1)); };
    tile.hls?.destroy();
    const h = (tile.hls = new window.Hls({ capLevelToPlayerSize: true, liveSyncDurationCount: 3, liveMaxLatencyDurationCount: stutter() === 'live' ? 9 : Infinity, maxBufferLength: 20, backBufferLength: this.tiles.length > 1 ? 45 : 100, abrEwmaDefaultEstimate: 8e6 }));
    tile.video.onplaying = () => { off.hidden = true; tries = 0; };
    h.on(Hls.Events.MANIFEST_PARSED, () => { this.level(tile); tile.video.play().catch(() => {}); });
    h.on(Hls.Events.ERROR, (_e, d) => {
      if (d.details === Hls.ErrorDetails.BUFFER_FULL_ERROR) h.wish = 6;        // a device with little memory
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
    if (!document.body.classList.contains('idle')) this.keys();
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
    note(T(PHONE ? 'You missed {n} s. Touch here to watch them.' : 'You missed {n} s. Press OK to watch them.', { n }), 12000);
    if (PHONE) $('#hint').onclick = () => { const s = this.lost; note(''); if (s && !this.closed) this.again(s); };
    clearTimeout(this.lostTimer);
    this.lostTimer = setTimeout(() => { this.lost = 0; }, 12000);
  }

  fresh(tile) { tile.watch.moved(); if (this.replay) { clearInterval(this.replay.timer); this.replay = null; this.chat.setDelay(0); this.draw(); } this.play(tile); }

  // picture height and loudness of the stream that is heard, kept for this channel
  heights() { return [...new Set((this.tiles[this.ear].hls?.levels || []).map((l) => l.height))].sort((a, b) => b - a); }
  get wish() { const h = pref(this.tiles[this.ear].login).height, all = this.heights(); return h ? all.find((x) => x <= h) || all.at(-1) || 0 : 0; }
  get volume() { return pref(this.tiles[this.ear].login).volume ?? 100; }
  quality() { const x = this.tiles[this.ear]; choose(T('Quality'), [[0, T('Automatic quality')], ...this.heights().map((h) => [h, `${h}p`])], this.wish, (h) => { trust(); setPref(x.login, { height: h }); this.fresh(x); }); }
  loudness() { const x = this.tiles[this.ear]; choose(T('Volume'), [200, 150, 100, 80, 60, 40, 20, 10].map((v) => [v, `${v}%`]), this.volume, (v) => { setPref(x.login, { volume: v }); this.level(x); }); }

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
      x.hls.replay = this.replay.total + 20;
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
      Object.assign(x.hls.config, { liveMaxLatencyDurationCount: stutter() === 'live' ? 9 : Infinity });
      x.hls.replay = 0;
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

  listen(i) { this.ear = i; this.draw(); }

  places() { const many = this.tiles.length > 1; return [['side', T(PHONE ? 'Chat below' : 'Chat')], ...WITH_CHATS.filter(([id]) => many || id === 'beside').map(([id, name]) => [id, T(name)]), ['off', T('No chat')]]; }
  setPlace(id) { this.layout = id; localStorage.setItem('live_layout', id); this.draw(); }

  more() {
    const x = () => this.tiles[this.ear], many = this.tiles.length > 1;
    sheet(x().name, () => [
      { title: T('Playback'), items: [
        !many && { icon: 'prev', name: T('From the beginning'), run: () => fromBeginning(x()) },
        ...[60, 90].map((n) => ({ icon: 'back', name: T('Replay {n} s', { n }), run: () => this.again(n) })),
        { icon: 'quality', name: T('Quality'), value: this.wish ? `${this.wish}p` : T('Automatic quality'), keep: true, run: () => this.quality() },
        { icon: 'volume', name: T('Volume'), value: `${this.volume}%`, keep: true, run: () => this.loudness() },
        { icon: 'ear', name: T('Audio only'), sw: Boolean(this.soundOnly), run: () => this.onlySound() },
        { icon: 'moon', name: t('ps_sleep_timer'), value: sleepLeft(), keep: true, run: sleepDialog },
      ] },
      { title: T('Picture and chat'), items: [
        { icon: 'layout', name: T('Chat position'), value: this.places().find(([id]) => id === this.shown)?.[1], keep: true, run: () => choose(T('Chat position'), this.places(), this.shown, (id) => this.setPlace(id)) },
        overRow(this.chat.over),
        captionRow(() => x().captions),
        { icon: 'zoom', name: T('Zoom'), value: x().zoom.k > 1 ? `${x().zoom.k}×` : '', run: () => zoomMode(x().zoom) },
        clearRow(),
        { icon: 'camera', name: T('Take a picture'), run: () => savePicture(invoke, this.tiles.map((q) => q.video), this.tiles.map((q) => q.name).join(' + ')).then(showToast, (e) => showToast(plain(e))) },
      ] },
      { title: x().name, items: [
        many && { icon: 'minus', name: T('Remove {name}', { name: x().name }), run: () => this.remove(x()) },
        { icon: 'person', name: T('Open the channel'), run: () => go('channel', x().login) },
        followRow(x().login),
      ] },
    ]);
  }

  keys() {
    const many = this.tiles.length > 1, x = this.tiles[this.ear];
    if (!x) return;
    this.bar.keys({
      lead: PHONE ? [{ id: 'leave', icon: 'leave', name: T('Back'), run: closeLive }] : [],
      who: many ? this.tiles.map((q, i) => ({ name: q.name, color: COLORS[i], on: i === this.ear, run: () => this.listen(i) })) : [],
      mid: [
        { id: 'back', icon: 'back', n: 30, name: T('Replay {n} s', { n: 30 }), run: () => this.again(30) },
        { id: 'play', big: true, icon: x.video.paused ? 'play' : 'pause', name: T(x.video.paused ? 'Play' : 'Pause'), run: () => this.toggle() },
        { id: 'live', icon: 'live', on: !this.replay && !x.video.paused, name: T(this.replay ? 'Back to live' : 'Live now'), run: () => { this.edge(); this.draw(); } },
      ],
      low: [
        { id: 'chat', icon: 'chat', name: T('Chat'), on: this.shown !== 'off', run: () => this.setPlace(this.shown === 'off' ? this.last || 'side' : (this.last = this.shown, 'off')) },
        !PHONE && { id: 'quality', icon: 'quality', name: T('Quality'), run: () => this.quality() },
        !PHONE && { id: 'cc', icon: 'cc', name: T('Captions'), on: Boolean(captionLang()), run: () => captionDialog(() => this.tiles[this.ear].captions) },
        many && { id: 'layout', icon: 'layout', name: T('Layout'), run: () => choose(T('Layout'), this.places(), this.shown, (id) => this.setPlace(id)) },
        this.tiles.length < MOST && { id: 'add', icon: 'plus', name: T('Multi-view'), run: () => this.choose() },
        !PHONE && { id: 'more', icon: 'more', name: T('More'), run: () => this.more() },
        PHONE && fullKey(),
      ],
      end: PHONE ? [{ id: 'more', icon: 'more', name: T('More'), run: () => this.more() }] : [],
    });
  }

  draw() {
    if (!this.tiles.length) return;
    const many = this.tiles.length > 1;
    if (!many && WITH_CHATS.some(([k]) => k === this.layout) && this.layout !== 'beside') this.shown = 'side'; else this.shown = this.layout;
    this.tiles.forEach((x, i) => { x.video.muted = i !== this.ear; x.box.style.setProperty('--c', COLORS[i]); x.box.classList.toggle('ear', many && i === this.ear); });
    this.keys();
    this.tell();
    this.chat.actions = {};
    this.chat.set(this.tiles.map((x) => ({ login: x.login, name: x.name })), '', {});
    const walls = WITH_CHATS.some(([k]) => k === this.shown);
    this.chat.spread(walls ? this.wall : null, null);
    this.box.classList.toggle('with-chat', this.shown === 'side');
    this.box.classList.toggle('single', !many);
    document.body.classList.toggle('chats', walls);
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
      this.bar.focus('add');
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

// Memory is running out: only the stream that is heard stays, and in the end none.
onFull(() => {
  const p = window.__rafiqSync?.player, on = p?.decks.filter((d) => d.on) || [];
  if (live?.tiles.length > 1 && live.remove) { const keep = live.tiles[live.ear]; live.tiles.filter((x) => x !== keep).forEach((x) => live.remove(x)); showToast(T('Little memory left on this device: only {name} goes on', { name: keep.name })); return; }
  if (on.length > 1) { on.filter((d) => d.i !== p.ear).forEach((d) => p.setHidden(d.i, true)); showToast(T('Little memory left on this device: only {name} goes on', { name: p.decks[p.ear].info.name })); return; }
  if (live) live.tiles.forEach((x) => x.video.pause()); else p?.play(false);
  showToast(T('Playback paused: this device has too little memory left'));
});

function openLive(streams) {
  live?.close();
  document.querySelectorAll('.over').forEach((d) => d.remove());
  page.hidden = true;
  $('#view-sync').hidden = true;
  before = [...before, { ...here, chosen }];
  here = { id: 'live' };
  state.view = 'live';
  live = new Live(streams);
  document.body.classList.add('playing');
  wake();
  live.bar.focus();
}

// ------------------------------------------------------------------ clips, one after another

class Clips {
  constructor(list, i) {
    this.list = list;
    this.box = $('#view-live');
    this.box.hidden = false;
    this.box.innerHTML = '<div class="lv-wall"><video class="lv-clip" playsinline></video></div><div class="lv-under"></div>';
    this.box.classList.remove('with-chat');
    this.bar = new Bar($('.lv-wall', this.box));
    this.track = el('<div class="clip-line"><u></u></div>');
    this.track.onclick = (e) => { const r = this.track.getBoundingClientRect(); this.video.currentTime = ((e.clientX - r.left) / r.width) * (this.video.duration || 0); };
    this.bar.line(this.track);
    this.video = $('video', this.box);
    this.tiles = [{ video: this.video }];
    this.video.onended = () => { if (localStorage.getItem('clips_stop') !== '1' && this.i < this.list.length - 1) this.show(this.i + 1); else { wake(); this.bar.focus(); } };
    this.video.onplay = this.video.onpause = () => this.keys();
    this.video.ontimeupdate = () => { const all = this.video.duration || this.list[this.i].duration_seconds; this.bar.time(span(this.video.currentTime), span(all)); this.track.firstElementChild.style.width = `${(this.video.currentTime / all) * 100}%`; };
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
    const h = (this.hls = new window.Hls({ maxBufferLength: 30 }));
    h.on(Hls.Events.MANIFEST_PARSED, () => { h.currentLevel = levelFor(h.levels, pref(c.broadcaster_login).height); this.video.play().catch(() => {}); });
    h.on(Hls.Events.ERROR, (_e, d) => { if (d.fatal && this.hls === h) skip(); });
    h.loadSource(url);
    h.attachMedia(this.video);
  }

  draw() {
    const c = this.list[this.i], about = { picture: c.broadcaster_avatar, title: c.title || c.broadcaster_name, sub: [c.broadcaster_name, c.game_name, `${this.i + 1} / ${this.list.length}`].filter(Boolean) };
    this.bar.info(about);
    under($('.lv-under', this.box), about, c.broadcaster_login);
    this.keys();
  }

  keys() {
    if (this.closed) return;
    const c = this.list[this.i], auto = localStorage.getItem('clips_stop') !== '1', v = this.video, on = !v.paused && !v.ended;
    this.bar.keys({
      lead: PHONE ? [{ id: 'leave', icon: 'leave', name: T('Back'), run: closeLive }] : [],
      mid: [
        this.i > 0 && { id: 'back', icon: 'prev', name: T('Previous clip'), run: () => this.show(this.i - 1) },
        { id: 'play', big: true, icon: on ? 'pause' : 'play', name: T(on ? 'Pause' : 'Play'), run: () => this.toggle() },
        this.i < this.list.length - 1 && { id: 'next', icon: 'next', name: T('Next clip'), run: () => this.show(this.i + 1) },
      ],
      low: [
        { id: 'auto', icon: 'loop', name: T('Play one after another'), on: auto, run: () => { localStorage.setItem('clips_stop', auto ? '1' : '0'); this.keys(); } },
        { id: 'who', icon: 'person', name: T('Open the channel'), run: () => go('channel', c.broadcaster_login) },
        PHONE && fullKey(),
      ],
    });
  }

  toggle() { if (this.video.ended) this.show(this.i); else if (this.video.paused) this.video.play().catch(() => {}); else this.video.pause(); }

  close() { this.closed = true; this.hls?.destroy(); this.video.pause(); this.box.innerHTML = ''; this.box.hidden = true; }
}

function openClips(list, i) {
  live?.close();
  page.hidden = true;
  before = [...before, { ...here, chosen }];
  here = { id: 'live' };
  state.view = 'live';
  live = new Clips(list, i);
  document.body.classList.add('playing');
  wake();
  live.bar.focus();
}

const freshMarks = () => loadMarks(invoke);
function closeLive() {
  live.close();
  live = null;
  leaveFull();
  document.body.classList.remove('playing', 'idle', 'chats');
  const p = before.pop() || { id: 'home' };
  go(p.id, p.arg, p);
}

// ------------------------------------------------------------------ the remote

let rest;
const playing = () => document.body.classList.contains('playing');
const stopped = () => (live ? live.tiles[live.ear || 0]?.video.paused : recorder && !recorder.p.playing);
function wake() {
  document.body.classList.remove('idle', 'peek');
  if (live?.keys) live.keys(); else recorder?.draw();
  clearTimeout(rest);
  rest = setTimeout(() => { if (playing() && !$('.over, .sy-dialog') && !stopped()) document.body.classList.add('idle'); }, PHONE ? 4000 : 6000);
}

const bar = () => (live || recorder)?.bar;
const scope = () => [...document.querySelectorAll('.over')].at(-1) || $('.sy-dialog') || (playing() && bar()?.box) || document.body;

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
function zoomEnd() { zooming = null; note(''); if (live?.draw) live.draw(); wake(); bar()?.focus('more'); }

// ---- sleep timer

let sleepAt = 0, sleepTold = false;
function sleepDialog() {
  const left = Math.ceil((sleepAt - Date.now()) / 60000);
  choose(t('ps_sleep_timer'), [0, 15, 30, 45, 60, 90, 120].map((n) => [n, n ? T('{n} min', { n }) : T('Off')]), sleepAt ? -1 : 0, (n) => { sleepAt = n ? Date.now() + n * 60000 : 0; sleepTold = false; if (n) showToast(T('Playback stops in {n} min', { n })); }, sleepAt ? T('Playback stops in {n} min', { n: left }) : '');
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

// OK on a card: a short press watches, holding it shows the choices
let holding = null, lifted = true;
function held() { lifted = false; localStorage.setItem('knows_hold', '1'); $('#tip')?.remove(); }
addEventListener('keyup', (e) => {
  if (e.key !== 'Enter') return;
  lifted = true;
  if (!holding) return;
  clearTimeout(holding.timer);
  const n = holding.on;
  holding = null;
  if (n.isConnected) n.click();
}, true);
addEventListener('blur', () => { clearTimeout(holding?.timer); holding = null; lifted = true; });

addEventListener('keydown', (e) => {
  const now = document.activeElement, typing = now?.matches('input:not([type=range]):not([type=checkbox])');
  const player = playing() && !live && window.__rafiqSync?.player;
  const stop = () => { e.preventDefault(); e.stopImmediatePropagation(); };
  const way = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }[e.key];
  if (way || e.key === 'Enter') wanted = '';
  if (e.key === 'Enter' && !lifted) { stop(); return; }          // still the press that opened the choices
  if (e.key === 'Enter' && now?._more && !playing()) {
    stop();
    const long = () => { clearTimeout(holding.timer); holding = null; now._more(); };
    if (holding && e.repeat) long(); else if (!holding && lifted && !e.repeat) holding = { on: now, timer: setTimeout(long, 550) };
    return;
  }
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
    if (idle && player && (way === 'left' || way === 'right')) { stop(); player.seek(player.T + (way === 'right' ? 1 : -1) * (e.repeat ? Math.max(30, step()) : step()) * 1000); peek(player); return; }
    wake();
    if (idle && (way || e.key === 'Enter')) { stop(); bar()?.focus(); return; }
  }
  if (way) {
    if (now?.matches('.sy-line') && player && (way === 'left' || way === 'right')) { stop(); player.seek(player.T + (way === 'right' ? 1 : -1) * (e.repeat ? 60 : step()) * 1000); preview(player); return; }
    if (now?.matches('input[type=range]') && (way === 'left' || way === 'right')) { e.stopImmediatePropagation(); return; }
    if (typing && (way === 'left' || way === 'right') && now.value) { const at = now.selectionStart; if (way === 'left' ? at > 0 : at < now.value.length) { e.stopImmediatePropagation(); return; } }
    stop();
    move(scope(), way, playing() || $('.over') ? null : rail);
  } else if (e.key === 'Enter') {
    if (typing && !now._typing) { stop(); now._typing = true; addEventListener('keyup', () => Device.keyboard(), { once: true }); } else if (typing) now._typing = false; else if (now?.matches('.sy-line')) { stop(); player?.play(!player.playing); }
  }
}, true);
addEventListener('focusout', (e) => { e.target._typing = false; });

// while the controls are hidden: only the line, with the pictures of that moment, for a while
let peekTimer, tipTimer;
function peek(p) {
  document.body.classList.add('peek');
  recorder?.tick();
  p.paint();
  preview(p);
  clearTimeout(peekTimer);
  peekTimer = setTimeout(() => document.body.classList.remove('peek'), 1800);
}
function preview(p) {
  const tip = $('.sy-tip', p.line), w = p.line.clientWidth, x = ((p.T - p.start) / (p.end - p.start)) * w, half = 84 * p.decks.length + 10;
  tip.hidden = false;
  tip.style.left = `${Math.max(half, Math.min(w - half, x))}px`;
  tip.innerHTML = `<div class="sy-shots">${p.shots(p.T)}</div><b>${span((p.T - p.start) / 1000)}</b>`;
  clearTimeout(tipTimer);
  tipTimer = setTimeout(() => { tip.hidden = true; }, 1800);
}
let hintTimer;
function note(text, time) {
  let b = $('#hint');
  if (!b) { b = el('<div id="hint"></div>'); document.body.append(b); }
  b.textContent = text;
  b.onclick = null;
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
    if ($('.sy-dialog')) { player?.closeDialog?.(); wake(); recorder?.bar.focus('more'); return true; }
    if (PHONE && playing() && lying) { turnTo(false); return true; }
    if (playing()) { if (!PHONE && !document.body.classList.contains('idle') && !$('#view-sync .sy-home')) { document.body.classList.add('idle'); return true; } if (live) closeLive(); else closeSync(); return true; }
    if (before.length) { const p = before.pop(); go(p.id, p.arg, p); return true; }
    if (!PHONE && !rail.contains(document.activeElement)) { focusOn($('.on', rail) || $('button', rail)); return true; }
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
    if (k === 'Menu') (live || recorder)?.more?.();
  } else if (k === 'Menu' && !$('.over')) { document.activeElement?._more?.(); lifted = true; }
  return true;
};
startChat(invoke);
window.tvHidden = () => { careOff(); kick.flush(); hush(); const p = window.__rafiqSync?.player; if (p?.room) p.room.away = true; if (p?.playing) p.play(false); live?.tiles.forEach((x) => x.video.pause()); };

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
// ---- a hint until it is known that holding OK shows more
if (!PHONE) addEventListener('focusin', (e) => {
  $('#tip')?.remove();
  if (!e.target._more || playing() || $('.over') || localStorage.getItem('knows_hold')) return;
  document.body.append(el(`<div id="tip">${esc(T('OK: watch · hold OK: more choices'))}</div>`));
});

// ---- held in the hand: a touch on the picture shows and hides the controls, twice at a side skips, turning the phone fills the screen
if (PHONE) {
  let last = { at: 0, side: 0 };
  addEventListener('click', (e) => {
    if (!playing()) return;
    const wall = e.target.closest('.lv-wall, .sy-wall');
    if (!wall || e.target.closest('button, input, a, .sy-line, .clip-line, .sy-row, .oc-box, .over')) { if (e.target.closest('.bar, .sy-dialog, .over')) wake(); return; }
    e.stopPropagation();
    const r = wall.getBoundingClientRect(), f = (e.clientX - r.left) / r.width, side = f < 0.33 ? -1 : f > 0.67 ? 1 : 0, now = Date.now(), p = recorder?.p;
    if (side && last.side === side && now - last.at < 330) {
      last = { at: now, side };
      const n = step();
      if (live?.list) live.video.currentTime += side * n; else if (live) { if (side < 0) live.again(n); else if (live.replay) { live.edge(); live.draw(); } } else p?.seek(p.T + side * n * 1000);
      note(T(side > 0 ? 'Forward {n} s' : 'Back {n} s', { n }), 900);
      wake();
      return;
    }
    last = { at: now, side };
    if (document.body.classList.contains('idle')) wake(); else document.body.classList.add('idle');
  }, true);
  const fit = () => {
    const on = playing(), n = live?.tiles?.length || (recorder && recorder.p.layout !== 'one' ? recorder.p.shown.length : 1);
    document.documentElement.style.setProperty('--wall', `${Math.min(innerWidth * 0.5625 * n, innerHeight * 0.62)}px`);
    Device.wide(on && flat());
    Device.awake(on);
  };
  new MutationObserver(fit).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  new MutationObserver(fit).observe($('#view-live'), { childList: true, subtree: true });
  addEventListener('resize', () => { fit(); if (playing()) wake(); });
  addEventListener('sy-shown', fit);
  fit();
}
window.__tv = { remoteDo, enterRoom, lookAgain, banner, openLink, moveDialog, go, openClips, fromBeginning, openLive, openRecording, get live() { return live; }, invoke };
