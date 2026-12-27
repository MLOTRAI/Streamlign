'use strict';
// Kick provider: answers the commands the interface used to send to Twitch, in the same shapes.
// Part of a modified version of XtraPlus Desktop (AGPL-3.0). See NOTICE.md.

const fs = require('fs');
const path = require('path');
const http = require('http');
const { randomUUID } = require('crypto');
const { net, session } = require('electron');
const { T, setLang } = require('../ui/strings.js');

const KICK = 'https://kick.com';
const WEB = 'https://web.kick.com';
const AUTH_PARTITION = 'persist:kick-auth';

// Commands the local backend may answer: none of these contacts Twitch.
const LOCAL = new Set(`get_system_static_info sample_app_telemetry open_data_dir save_config discord_rpc_update
  discord_rpc_status diag_get_logs diag_push_log diag_clear_logs diag_export_text copy_to_clipboard
  get_channel_sent_messages clear_channel_sent_messages delete_sent_message toggle_favorite get_streamer_volume
  set_streamer_volume list_multistream_groups save_multistream_group delete_multistream_group record_stream_opened
  record_watch_tick record_ad_break export_full_backup_json import_full_backup_json get_dashboard_snapshot reset_stats
  export_stats_json import_stats_json`.split(/\s+/));

let rust, emit, store, storeFile, saveTimer, port = 0;

// ---------------------------------------------------------------- helpers

const arg = (a, name) => a?.[name] ?? a?.[name.replace(/_(\w)/g, (_, c) => c.toUpperCase())];
const clean = (s) => String(s || '').trim().toLowerCase();
const iso = (s) => (!s ? null : /[zZ]|[+-]\d\d:?\d\d$/.test(s) ? new Date(s).toISOString() : new Date(s.replace(' ', 'T') + 'Z').toISOString());
const isId = (s) => /^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(String(s || ''));

function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(flush, 800);
}

function flush() {
  clearTimeout(saveTimer);
  if (removedTimer) saveRemoved();
  if (!storeFile) return;
  try {
    fs.writeFileSync(storeFile + '.tmp', JSON.stringify(store));
    fs.renameSync(storeFile + '.tmp', storeFile);
  } catch (e) {
    console.error('[kick] save failed', e.message);
  }
}

async function request(url, { method = 'GET', body, auth = false, text = false, timeout = 15000, until } = {}) {
  const headers = { Accept: text ? '*/*' : 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  let from = net;
  if (auth) {
    const token = await sessionToken();
    if (!token) throw new Error(T('Sign in to Kick first'));
    headers.Authorization = `Bearer ${token}`;
    from = session.fromPartition(AUTH_PARTITION);
  }
  // `until`: stop reading a long page as soon as this has arrived
  const read = async (r) => {
    if (!until || !r.ok) return r.text();
    const from = r.body.getReader(), words = new TextDecoder();
    for (let s = ''; ;) {
      const { done, value } = await from.read();
      if (done) return s;
      s += words.decode(value, { stream: true });
      if (until.test(s)) { from.cancel().catch(() => {}); return s; }
    }
  };
  const ask = () => from.fetch(url, { method, headers, body: body === undefined ? undefined : JSON.stringify(body), signal: AbortSignal.timeout(timeout) }).then(async (r) => [r, await read(r)]);
  // a dropped connection is asked once more, but only when asking twice changes nothing
  const [res, raw] = await ask().catch((e) => { if (method !== 'GET' || e.name === 'TimeoutError') throw e; return new Promise((ok) => setTimeout(ok, 400)).then(ask); });
  if (!res.ok) {
    const e = new Error(res.status === 404 ? T('Not found on Kick') : T('Kick answered with error {n}', { n: res.status }));
    e.status = res.status;
    throw e;
  }
  if (text) return raw;
  try {
    return JSON.parse(raw);
  } catch (_) {
    throw new Error(T('Something went wrong'));
  }
}

// Small cache that also joins identical requests under way.
const cache = new Map();
// `keep`: for this long an old answer is given at once while a new one is fetched behind it.
function cached(key, ms, make, keep = 0) {
  const hit = cache.get(key);
  const age = hit ? Date.now() - hit.at : Infinity;
  if (age < ms) return hit.value;
  if (age < keep) {
    if (!hit.renewing) {
      hit.renewing = true;
      Promise.resolve().then(make).then((v) => cache.set(key, { at: Date.now(), value: Promise.resolve(v) }), () => { hit.renewing = false; });
    }
    return hit.value;
  }
  const value = Promise.resolve().then(make);
  cache.set(key, { at: Date.now(), value });
  value.catch(() => { if (cache.get(key)?.value === value) cache.delete(key); });
  if (cache.size > 600) for (const [k, v] of cache) { if (Date.now() - v.at > 600000) cache.delete(k); }
  return value;
}

async function pool(items, size, fn) {
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      try { out[i] = await fn(items[i], i); } catch (_) { out[i] = null; }
    }
  }));
  return out.filter((x) => x != null);
}

const english = new Intl.DisplayNames(['en'], { type: 'language' });
const languageName = (code) => { try { return english.of(code); } catch (_) { return code; } };
const codes = {};
for (const c of 'ar en es pt fr de it pl ru tr ja ko zh id gl nl sv no da fi cs sk hu ro bg el he th vi uk hr sr sq hi ur fa ms tl ca'.split(' ')) codes[languageName(c).toLowerCase()] = c;
const languageCode = (name) => codes[String(name || '').toLowerCase()] || String(name || '').slice(0, 2).toLowerCase();

// ---------------------------------------------------------------- shapes

// Kick refuses this picture when anything is added to its address, so the interface asks for it through here.
const thumb = (id) => `http://127.0.0.1:${port}/live-picture/${id}`;
const avatarOf = (u) => u?.profilepic || u?.profile_pic || u?.profilePic || '';

function noteGame(c) {
  if (c?.name && c.slug) store.games[c.name.toLowerCase()] = c.slug;
}

function toStream(l, ch) {
  const c = ch || l.channel || {};
  const cat = l.categories?.[0];
  noteGame(cat);
  const name = c.user?.username || c.slug;
  return {
    stream_id: String(l.id), channel_id: String(l.channel_id || c.id), channel_login: c.slug, channel_name: name,
    title: l.session_title || '', game_id: cat ? String(cat.id) : null, game_name: cat?.name || '',
    viewer_count: Number(l.viewer_count ?? l.viewers ?? 0), started_at: iso(l.start_time || l.created_at),
    language: l.lang_iso || languageCode(l.language), thumbnail_url: thumb(l.channel_id || c.id), avatar_url: avatarOf(c.user),
    tags: (l.tags || []).map((t) => (typeof t === 'string' ? t : t?.name)).filter(Boolean),
    is_live: true, costream_count: 0, notifications_enabled: false,
  };
}

function toGame(c) {
  noteGame(c);
  const b = c.banner || {};
  return {
    id: String(c.id), name: c.name, slug: c.slug, viewers_count: Number(c.viewers || 0), channels_count: 0,
    box_art_url: b.url || b.src || String(b.srcset || b.responsive || '').split(/[ ,]/)[0] || '', tags: c.tags || [],
  };
}

// The pictures of recordings are only on a slow page, so the list is shown first and each picture finds its address by itself.
const videoPicture = (id) => `http://127.0.0.1:${port}/video-picture/${id}`;

function toVideo(v, ch) {
  const id = v.video?.uuid;
  const start = iso(v.start_time || v.created_at);
  store.videos[id] = { ...store.videos[id], login: ch.slug, name: ch.name, avatar: ch.avatar, channel_id: String(v.channel_id), title: v.session_title || '',
    start, duration: v.is_live ? 0 : Math.round(v.duration / 1000), live: Boolean(v.is_live), game: v.categories?.[0]?.name || '', thumb: store.videos[id]?.thumb || '' };
  return {
    id, channel_id: String(v.channel_id), channel_login: ch.slug, channel_name: ch.name, title: v.session_title || '',
    game_name: v.categories?.[0]?.name || '', length_seconds: v.is_live ? Math.round((Date.now() - Date.parse(start)) / 1000) : Math.round(v.duration / 1000),
    view_count: Number(v.views || v.viewer_count || 0), created_at: start, thumbnail_url: videoPicture(id),
    seek_previews_url: `kick:${id}`, animated_preview_url: null, is_sub_only: false, avatar_url: ch.avatar, is_live: Boolean(v.is_live),
    resume_position_secs: store.positions[id]?.at || 0,
  };
}

function toClip(c) {
  return {
    slug: c.id, title: c.title || '', broadcaster_login: c.channel?.slug || '', broadcaster_name: c.channel?.username || c.channel?.slug || '',
    broadcaster_avatar: c.channel?.profile_picture || '', game_name: c.category?.name || '', view_count: Number(c.view_count ?? c.views ?? 0),
    duration_seconds: Math.round(c.duration || 0), thumbnail_url: c.thumbnail_url || '', created_at: iso(c.created_at), video_url: c.video_url || c.clip_url || null,
  };
}

// ---------------------------------------------------------------- channels

function channel(login, ms = 40000, keep = 0) {
  const slug = clean(login);
  if (!/^[\w-]{1,60}$/.test(slug)) return Promise.reject(new Error(T('Not found on Kick')));
  return cached('ch:' + slug, ms, async () => {
    const c = await request(`${KICK}/api/v2/channels/${slug}`);
    store.channels[slug] = { id: String(c.id), user: String(c.user_id), room: String(c.chatroom?.id || ''), name: c.user?.username || slug, avatar: avatarOf(c.user) };
    save();
    return c;
  }, keep);
}

const brief = (c) => ({ id: String(c.id), slug: c.slug, name: c.user?.username || c.slug, avatar: avatarOf(c.user) });

async function liveOf(login) {
  const c = await channel(login);
  return c.livestream?.is_live ? toStream({ ...c.livestream, channel_id: c.id }, c) : null;
}

async function streams({ page = 1, limit = 24, languages = [], slug = '', sort = 'desc' }) {
  const wanted = languages.filter((l) => l && l !== 'all' && l !== 'auto').map((l) => languageName(l).toLowerCase());
  const seen = new Set();
  const out = [];
  let p = Math.max(1, Number(page) || 1);
  let more = true;
  const ask = (n) => {
    const url = `${KICK}/stream/livestreams/en?page=${n}&limit=30&sort=${sort}${slug ? `&subcategory=${encodeURIComponent(slug)}` : ''}`;
    return cached(url, 45000, () => request(url), 180000);
  };
  for (let tries = 0; out.length < limit && more && tries < (wanted.length ? 6 : 2); tries++, p++) {
    if (wanted.length && tries % 3 === 0) for (const n of [1, 2]) ask(p + n).catch(() => {});      // one language is spread over several pages: ask for them together
    const j = await ask(p);
    for (const l of j.data || []) {
      if (seen.has(l.id) || (wanted.length && !wanted.includes(String(l.language).toLowerCase()))) continue;
      seen.add(l.id);
      out.push(toStream(l));
    }
    more = Boolean(j.next_page_url) || (j.data || []).length >= 30;
  }
  return { streams: out, cursor: more ? String(p) : null, has_next: more };
}

async function gameSlug(name) {
  const key = clean(name);
  if (store.games[key]) return store.games[key];
  const found = await categories(name).catch(() => []);
  return found.find((g) => g.name.toLowerCase() === key)?.slug || key.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
}

// What was typed may be a link, an @name, or have other marks around it.
const plainQuery = (q) => { const s = String(q || '').trim(); return (s.match(/kick\.com\/([\w-]+)/i)?.[1] || s).replace(/^@/, '').slice(0, 80); };
// Exact name first, then names that begin with the words, then who is live, then by followers.
const rank = (q, list) => {
  const w = clean(q).replace(/[\s_-]+/g, ''), name = (c) => clean(c.user?.username || c.slug).replace(/[\s_-]+/g, '');
  const mark = (c) => (name(c) === w ? 4 : 0) + (name(c).startsWith(w) ? 1 : 0) + (c.isLive ? 1 : 0) + Math.log10(Number(c.followersCount || 0) + 1) / 2;
  return [...(list || [])].filter((c) => !c.is_banned).sort((x, y) => mark(y) - mark(x));
};

const order = (s) => (/ASC|LOW/i.test(String(s || '')) ? 'asc' : 'desc');
// Kick answers anything shorter than three letters with an error
const tooShort = (q) => (plainQuery(q).match(/[\p{L}\p{N}]/gu) || []).length < 3;
const search = async (q) => (tooShort(q) ? { channels: [], categories: [] } : cached('s:' + clean(q), 60000, () => request(`${KICK}/api/search?searched_word=${encodeURIComponent(q)}`)));
const categories = async (q) => ((await search(q)).categories || []).map(toGame);
const inOrder = (clips, by) => clips.sort(by === 'newest' ? (x, y) => Date.parse(y.created_at) - Date.parse(x.created_at) : by === 'longest' ? (x, y) => y.duration_seconds - x.duration_seconds : (x, y) => y.view_count - x.view_count);
const followed = async () => (await rust('get_bootstrap', {})).local_follows || [];

// ---------------------------------------------------------------- recordings

async function thumbnails(slug) {
  const html = await cached('vt:' + slug, 900000, async () => {
    const page = (await request(`${KICK}/${slug}/videos`, { text: true })).replaceAll('\\u0026', '&').replaceAll('&amp;', '&').replaceAll('\\/', '/');
    const map = {};
    for (const m of page.matchAll(/https:\/\/web\.kick\.com\/api\/v1\/videos\/([0-9a-f-]{36})\/thumbnails\/[^"'\\ <>]+/g)) map[m[1]] ??= m[0];
    return map;
  });
  return html;
}

async function videosOf(login) {
  const slug = clean(login);
  return cached(`v:${slug}`, 120000, async () => {
    const known = store.channels[slug];
    const [c, list] = await Promise.all([known ? { slug, ...known } : channel(slug).then(brief), request(`${KICK}/api/v2/channels/${slug}/videos`)]);
    const out = list.filter((v) => v.video?.uuid).map((v) => toVideo(v, c));
    save();
    return out;
  }, 600000);
}

function parseLink(id) {
  const m = String(id || '').match(/kick\.com\/([\w-]+)\/videos\/([0-9a-f-]{36})/i);
  if (m) {
    store.videos[m[2]] ??= { login: m[1].toLowerCase(), name: m[1], title: '', start: null, duration: 0 };
    return m[2];
  }
  return String(id || '').replace(/^kick:/, '');
}

// Address and quality list of one recording. The page is long and slow, but the address is near its start.
function masterOf(id) {
  return cached('master:' + id, 20 * 60000, async () => {
    const known = store.videos[id];
    if (!isId(id) || !known?.login) throw new Error(T('Not found on Kick'));
    const page = (await request(`${KICK}/${known.login}/videos/${id}`, { text: true, timeout: 25000, until: /\/media\\?\/hls\\?\/master\.m3u8/ })).replaceAll('\\/', '/');
    const master = page.match(/https:\/\/[^"'\\ <>]*\/media\/hls\/master\.m3u8/)?.[0];
    if (!master) throw new Error(T('This recording is not available. It may be deleted or for subscribers only.'));
    return { master, text: await request(master, { text: true }) };
  });
}

// Address, true clock and length of one recording.
function recording(rawId) {
  const id = parseLink(rawId);
  return cached('rec:' + id, 20 * 60000, async () => {
    const known = store.videos[id];
    const kept = store.recs[id];
    if (kept && known && !known.live && await request(kept.master, { text: true }).then(() => true, () => false)) return { id, ...known, ...kept };
    if (!isId(id) || !known?.login) throw new Error(T('Not found on Kick'));
    const { master, text } = await masterOf(id);
    const levels = [];
    const lines = text.split(/\r?\n/);
    lines.forEach((line, i) => {
      if (line.startsWith('#EXT-X-STREAM-INF')) {
        const uri = lines.slice(i + 1).find((x) => x && x[0] !== '#');
        levels.push({ url: new URL(uri, master).href, height: Number(line.match(/RESOLUTION=\d+x(\d+)/)?.[1] || 0), bandwidth: Number(line.match(/[:,]BANDWIDTH=(\d+)/)?.[1] || 0) });
      }
    });
    levels.sort((a, b) => b.height - a.height);
    const media = await request(levels.at(-1).url, { text: true });
    const clock = readClock(media);
    if (clock.start) known.start = new Date(clock.start).toISOString();
    if (!known.live) known.duration = Math.round(clock.duration);
    const rec = { master, levels, start_ms: clock.start || Date.parse(known.start), duration_secs: clock.duration, spans: clock.spans };
    if (!known.live && rec.start_ms + rec.duration_secs * 1000 < Date.now() - 1800000) {     // finished: it will not change any more
      store.recs[id] = rec;
      for (const k of Object.keys(store.recs).slice(0, -80)) delete store.recs[k];
    }
    save();
    return { id, ...known, ...rec };
  });
}

// Wall-clock position of every stretch of a playlist: file second -> true time.
function readClock(text) {
  const spans = [];
  let at = 0, pending = null, cur = null;
  for (const line of text.split('\n')) {
    if (line.startsWith('#EXT-X-PROGRAM-DATE-TIME:')) pending = Date.parse(line.slice(25).trim());
    else if (line.startsWith('#EXTINF:')) {
      const d = parseFloat(line.slice(8)) || 0;
      if (pending && (!cur || Math.abs(pending - (cur.wall + (at - cur.file) * 1000)) > 1500)) {
        cur = { file: at, wall: pending, length: 0 };
        spans.push(cur);
      }
      pending = null;
      at += d;
      if (cur) cur.length = at - cur.file;
    }
  }
  return { start: spans[0]?.wall || null, duration: at, spans };
}

// ---------------------------------------------------------------- chat text

const BADGE = {
  broadcaster: ['#e0245e', 'M4 6h9v3l3-2v6l-3-2v3H4z', 'Broadcaster'], moderator: ['#1f8bff', 'M10 3l6 2v4c0 4-3 6-6 8-3-2-6-4-6-8V5z', 'Moderator'],
  vip: ['#f0a11f', 'M10 3l2 5h5l-4 3 2 5-5-3-5 3 2-5-4-3h5z', 'VIP'], og: ['#12c7c7', 'M10 4a6 6 0 100 12 6 6 0 000-12zm0 3a3 3 0 110 6 3 3 0 010-6z', 'OG'],
  founder: ['#e8c22a', 'M8 6l3-2v12H8z', 'Founder'], subscriber: ['#3ccf4e', 'M10 4l2 4 4 .5-3 3 .8 4.500L10 14l-3.800 2 .8-4.500-3-3 4-.5z', 'Subscriber'],
  sub_gifter: ['#b36bff', 'M4 8h12v3H4zm1 4h10v4H5zM9 4h2v12H9z', 'Gifted subscriptions'], verified: ['#53fc18', 'M5 10l3.500 3.500L15 7l-1.500-1.500-5 5-2-2z', 'Verified'],
  staff: ['#53fc18', 'M6 4h3v4l3-4h3l-4 6 4 6h-3l-3-4v4H6z', 'Kick'], bot: ['#8a94a6', 'M5 7h10v8H5zm3 2v2h1V9zm3 0v2h1V9zM9 4h2v3H9z', 'Bot'],
};
const badgeImage = (kind) => {
  const [color, d] = BADGE[kind] || BADGE.bot;
  return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><rect width="20" height="20" rx="4" fill="${color}"/><path d="${d}" fill="#fff" fill-rule="evenodd"/></svg>`);
};
const staticBadges = () => Object.fromEntries(Object.keys(BADGE).map((k) => [`${k}/1`, { image_url: badgeImage(k), title: T(BADGE[k][2]) }]));

const subBadges = {};   // channel id -> [{months, url}]
function noteBadges(c) {
  subBadges[c.id] = (c.subscriber_badges || []).map((b) => ({ months: b.months, url: b.badge_image?.src })).filter((b) => b.url).sort((a, b) => b.months - a.months);
}

const rgb = (hex) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
  const n = m ? parseInt(m[1], 16) : 0x9aa4b2;
  return [n >> 16, (n >> 8) & 255, n & 255];
};

// "[emote:12:name] hi" -> plain text plus the places of the emotes, counted in characters.
function readText(raw) {
  const emotes = [];
  let text = '', from = 0, size = 0;
  const add = (s) => { text += s; size += [...s].length; };
  for (const m of String(raw || '').matchAll(/\[emote:(\d+):([^\]]*)\]/g)) {
    add(raw.slice(from, m.index));
    const name = m[2] || 'emote';
    if (size && !/\s$/.test(text)) add(' ');
    emotes.push({ id: m[1], start: size, end: size + [...name].length - 1 });
    add(name);
    from = m.index + m[0].length;
    if (from < raw.length && !/^\s/.test(raw.slice(from))) add(' ');
  }
  add(String(raw || '').slice(from));
  return { text, emotes };
}

function toMessage(m, channelId, historical = false) {
  const s = m.sender || {};
  const id = s.identity || {};
  const { text, emotes } = readText(m.content);
  const kinds = (id.badges || []).filter((b) => b.active !== false).map((b) => b.type);
  const pairs = [];
  let months = null;
  for (const b of id.badges || []) {
    if (b.type === 'subscriber') {
      months = b.count || 1;
      const own = (subBadges[channelId] || []).find((x) => x.months <= months);
      pairs.push(['subscriber', own ? own.url : '1']);
    } else pairs.push([BADGE[b.type] ? b.type : 'bot', '1']);
  }
  for (const b of id.badges_v2 || []) if (b.image_url && b.selected !== false) pairs.push([b.name || 'level', b.image_url]);
  let meta = m.metadata;
  if (typeof meta === 'string') { try { meta = JSON.parse(meta); } catch (_) { meta = null; } }
  const parent = meta?.original_message;
  return {
    id: m.id, timestamp_ms: Date.parse(m.created_at) || Date.now(), sender_id: String(s.id || ''), sender_login: s.slug || clean(s.username), sender_display: s.username || s.slug || '?',
    color_rgb: rgb(id.color), raw_color_rgb: rgb(id.color), badges: kinds, badge_pairs: pairs, sub_months: months, text, twitch_emotes: emotes, twitch_gifs: [], bits: 0,
    is_notice: false, notice_msg_id: null, notice_header: null, notice_color: null, notice_params: {}, is_first_msg: false,
    is_mod: kinds.includes('moderator'), is_vip: kinds.includes('vip'), is_broadcaster: kinds.includes('broadcaster'),
    reply_parent_user: meta?.original_sender?.username || null, reply_parent_msg_id: parent?.id || null, reply_parent_msg_body: parent ? readText(parent.content).text : null,
    reply_thread_parent_msg_id: null, reply_thread_parent_user: null, source_room_id: null, is_historical: historical, repeat_count: 1,
  };
}

function notice(header, body) {
  return { ...toMessage({ id: randomUUID(), content: body, created_at: new Date().toISOString(), sender: { username: 'Kick', slug: 'kick' } }), is_notice: true,
    notice_msg_id: 'announcement', notice_header: header, notice_params: { system_msg: header, raw_body: body } };
}

async function emotesOf(login) {
  const slug = clean(login);
  return cached('em:' + slug, 600000, async () => {
    const c = await channel(slug, 600000);
    noteBadges(c);
    const user7 = cached('7:' + c.user_id, 900000, () => request(`https://7tv.io/v3/users/kick/${c.user_id}`)).catch(() => ({}));
    // BetterTTV and FrankerFaceZ know Twitch channels only: the one that this streamer linked at 7TV is used
    const twitch = user7.then((j) => String((j.user?.connections || []).find((x) => x.platform === 'TWITCH')?.id || '')).then((id) => (/^\d+$/.test(id) ? id : ''));
    const ffz = (j) => Object.values(j.sets || {}).flatMap((x) => x.emoticons || []);
    const [kick, seven, sevenGlobal, bttv, bttvGlobal, ffzOwn, ffzGlobal] = await Promise.all([
      request(`${KICK}/emotes/${slug}`).catch(() => []),
      user7.then((j) => j.emote_set?.emotes || []),
      cached('7:global', 3600000, () => request('https://7tv.io/v3/emote-sets/global')).then((j) => j.emotes || []).catch(() => []),
      twitch.then((id) => id && request(`https://api.betterttv.net/3/cached/users/twitch/${id}`)).then((j) => [...(j?.channelEmotes || []), ...(j?.sharedEmotes || [])]).catch(() => []),
      cached('b:global', 3600000, () => request('https://api.betterttv.net/3/cached/emotes/global')).then((l) => l.filter((e) => !e.modifier)).catch(() => []),
      twitch.then((id) => (id ? request(`https://api.frankerfacez.com/v1/room/id/${id}`) : {})).then(ffz).catch(() => []),
      cached('f:global', 3600000, () => request('https://api.frankerfacez.com/v1/set/global')).then((j) => ffz({ sets: Object.fromEntries((j.default_sets || []).map((n) => [n, j.sets?.[n] || {}])) })).catch(() => []),
    ]);
    const out = {};
    let order = 0;
    const put7 = (list, scope) => {
      for (const e of list) {
        const base = 'https:' + (e.data?.host?.url || `//cdn.7tv.app/emote/${e.id}`);
        out[e.name] ??= { code: e.name, provider: '7TV', scope, url: `${base}/1x.webp`, hd_url: `${base}/4x.webp`, animated: Boolean(e.data?.animated), zero_width: Boolean(e.flags & 1), locked: false, order: order++, author: e.data?.owner?.display_name || null };
      }
    };
    put7(seven, 'channel');
    for (const set of kick || []) {
      const scope = set.slug === slug ? 'channel' : set.slug ? 'unlocked' : 'global';
      for (const e of set.emotes || []) {
        const url = `https://files.kick.com/emotes/${e.id}/fullsize`;
        out[e.name] = { code: e.name, provider: 'Twitch', scope, url, hd_url: url, animated: false, zero_width: false, locked: Boolean(e.subscribers_only), order: order++, author: null, kick_id: e.id };
      }
    }
    const put = (provider, scope, code, url, hd_url, animated, author) => { out[code] ??= { code, provider, scope, url, hd_url, animated, zero_width: false, locked: false, order: order++, author }; };
    const putB = (list, scope) => { for (const e of list) put('BTTV', scope, e.code, `https://cdn.betterttv.net/emote/${e.id}/2x.webp`, `https://cdn.betterttv.net/emote/${e.id}/3x.webp`, Boolean(e.animated), e.user?.displayName || null); };
    const putF = (list, scope) => { for (const e of list) if (!e.hidden && !e.modifier) { const u = e.animated || e.urls || {}; put('FFZ', scope, e.name, u[2] || u[1], u[4] || u[2] || u[1], Boolean(e.animated), e.owner?.display_name || null); } };
    putB(bttv, 'channel');
    putF(ffzOwn, 'channel');
    put7(sevenGlobal, 'global');
    putB(bttvGlobal, 'global');
    putF(ffzGlobal, 'global');
    return out;
  });
}

// ---------------------------------------------------------------- live chat (one connection for every open chat)

const chats = new Map();        // key -> {target, event, login, id, room}
const live = { ws: null, ready: false, wanted: false, tries: 0, timer: null, n: 1 };
const client = randomUUID();
const topics = (c) => [`chatrooms.${c.room}.v2`, `chatroom_${c.room}`, `channel_${c.id}`, `channel.${c.id}`, `predictions-channel-${c.id}`];

function sendTo(key, kind, data) {
  const c = chats.get(key);
  if (c) emit({ target: c.target, event: c.event, payload: { kind, ...(data === undefined ? {} : { data }), ...(c.from ? { from: c.from } : {}) } });
}

function wire(commands) {
  if (live.ready && commands.length) live.ws.send(commands.map((c) => JSON.stringify({ ...c, id: ++live.n })).join('\n'));
}

// Kick takes a removed message out of the chat of the recording too. What this program saw being removed is therefore
// kept here, and put back in its place when the recording is watched.
let removedFile = '', removed = {}, removedTimer = null;
const KEEP_REMOVED = 60 * 86400000;
function remember(c, m) {
  c.recent ??= new Map();
  c.recent.set(m.id, m);
  if (c.recent.size > 600) c.recent.delete(c.recent.keys().next().value);
}
function noteRemoved(c, which, why) {
  const list = (removed[c.id] ??= []), had = new Set(list.map((x) => x.m.id)), before = list.length;
  for (const m of c.recent?.values() || []) if (!had.has(m.id) && which(m)) list.push({ why, m: { id: m.id, content: m.content, created_at: m.created_at, metadata: m.metadata, sender: m.sender } });
  if (list.length === before) return;
  if (list.length > 400) list.splice(0, list.length - 400);
  clearTimeout(removedTimer);
  removedTimer = setTimeout(saveRemoved, 1500);
}
function saveRemoved() {
  clearTimeout(removedTimer);
  removedTimer = null;
  if (!removedFile) return;
  const old = Date.now() - KEEP_REMOVED;
  for (const k of Object.keys(removed)) { removed[k] = removed[k].filter((x) => Date.parse(x.m.created_at) > old); if (!removed[k].length) delete removed[k]; }
  try { fs.writeFileSync(removedFile + '.tmp', JSON.stringify(removed)); fs.renameSync(removedFile + '.tmp', removedFile); } catch (e) { console.error('[kick] save failed', e.message); }
}

async function openLive() {
  if (live.ws || !chats.size) return;
  live.wanted = true;
  clearTimeout(live.timer);
  const mine = (live.ws = { close() {} });
  try {
    const j = await request(`${WEB}/api/v1/realtime/auth/connection`, { method: 'POST', body: { client_id: client } });
    if (live.ws !== mine) return;
    const ws = (live.ws = new WebSocket('wss://realtime.us-east-1.platform.kick.com/connection/websocket'));
    ws.onopen = () => ws.send(JSON.stringify({ connect: { token: j.data.token, name: 'js' }, id: (live.n = 1) }));
    ws.onmessage = (e) => { if (live.ws === ws) String(e.data).split('\n').forEach((x) => x && onFrame(x, ws)); };
    ws.onclose = () => { if (live.ws === ws) dropLive(); };
    ws.onerror = () => {};
  } catch (e) {
    if (live.ws === mine) dropLive(e.message);
  }
}

function dropLive(why = T('Connection lost')) {
  const was = live.ready;
  live.ws = null;
  live.ready = false;
  clearInterval(live.beat);
  if (was) for (const k of chats.keys()) sendTo(k, 'Disconnected', why);
  if (chats.size) {
    clearTimeout(live.timer);
    live.timer = setTimeout(openLive, Math.min(30000, 1000 * 2 ** Math.min(5, live.tries++)));
  }
}

function onFrame(raw, ws) {
  if (raw === '{}') { ws.send('{}'); live.heard = Date.now(); return; }
  live.heard = Date.now();
  let m;
  try { m = JSON.parse(raw); } catch (_) { return; }
  if (m.connect) {
    live.ready = true;
    live.tries = 0;
    clearInterval(live.beat);
    const until = Date.now() + Math.max(120, (m.connect.ttl || 2700) - 90) * 1000;   // renew before the guest pass ends
    live.beat = setInterval(() => {
      if (Date.now() - live.heard > 70000 || Date.now() > until) { try { ws.close(); } catch (_) {} if (live.ws === ws) dropLive(T('Connection lost')); }
    }, 10000);
    const all = new Set([...chats.values()].flatMap(topics));
    wire([...all].map((channel) => ({ subscribe: { channel, flag: 1 } })));
    for (const k of chats.keys()) sendTo(k, 'Connected', chats.get(k).login);
    return;
  }
  const pub = m.push?.pub?.data;
  if (!pub) return;
  let data = pub.data;
  if (typeof data === 'string') { try { data = JSON.parse(data); } catch (_) {} }
  const event = String(pub.event || '').split('\\').pop();
  for (const [key, c] of chats) if (topics(c).includes(m.push.channel)) onEvent(key, c, event, data || {});
}

function onEvent(key, c, event, d) {
  if (event === 'ChatMessageEvent' || event === 'ChatMessageSentEvent') {
    if (!d.id || c.seen.has(d.id)) return;
    c.seen.add(d.id);
    if (c.seen.size > 500) c.seen.delete(c.seen.values().next().value);
    remember(c, d);
    sendTo(key, 'Message', toMessage(d, c.id));
  } else if (event === 'MessageDeletedEvent') {
    const id = d.message?.id || d.id;
    noteRemoved(c, (m) => m.id === id, 'deleted');
    sendTo(key, 'DeleteMessage', { msg_id: id, login: null });
  } else if (event === 'UserBannedEvent') {
    const login = d.user?.slug || clean(d.user?.username);
    noteRemoved(c, (m) => (m.sender?.slug || clean(m.sender?.username)) === login, d.permanent ? 'banned' : 'timeout');
    sendTo(key, 'ClearUser', { login, duration_secs: d.permanent ? null : (d.duration || 1) * 60 });
  }
  else if (event === 'ChatroomClearEvent') sendTo(key, 'ClearChatAll');
  else if (event === 'ChatroomUpdatedEvent') sendTo(key, 'RoomState', roomState(d));
  else if (event === 'PinnedMessageCreatedEvent') sendTo(key, 'PinnedChatUpdate', pinned(d.message, d.pinnedBy || d.pinned_by));
  else if (event === 'PinnedMessageDeletedEvent') sendTo(key, 'PinnedChatUpdate', null);
  else if (event === 'SubscriptionEvent') sendTo(key, 'Message', notice(T('{name} subscribed', { name: d.username || '' }), d.months > 1 ? T('{n} months', { n: d.months }) : ''));
  else if (event === 'GiftedSubscriptionsEvent') sendTo(key, 'Message', notice(T('{name} gifted {n} subscriptions', { name: d.gifter_username || '?', n: d.gifted_usernames?.length || 1 }), (d.gifted_usernames || []).slice(0, 8).join(', ')));
  else if (event === 'RewardRedeemedEvent') sendTo(key, 'Message', notice(T('{name} redeemed: {what}', { name: d.username, what: d.reward_title }), d.user_input || ''));
  else if (event === 'StreamHostEvent' || event === 'StreamHostedEvent') sendTo(key, 'Message', notice(T('{name} brought {n} viewers here', { name: d.host_username || d.user?.username || '', n: d.number_viewers || d.message?.numberOfViewers || '' }), ''));
  else if (/Poll|Prediction/i.test(event)) {
    clearTimeout(c.pollTimer);
    c.pollTimer = setTimeout(async () => {
      for (const k of ['pl:', 'pr:']) cache.delete(k + c.login);
      const e = await activeEvents(c.login).catch(() => null);
      if (!e) return;
      if (/Poll/i.test(event)) sendTo(key, 'PollUpdate', e.poll);
      else sendTo(key, 'PredictionUpdate', e.prediction);
    }, 400);
  }
}

const roomState = (d) => ({
  followers_only: d.followers_mode?.enabled ? d.followers_mode.min_duration || 0 : -1, slow: d.slow_mode?.enabled ? d.slow_mode.message_interval || 0 : 0,
  subs_only: Boolean(d.subscribers_mode?.enabled), emote_only: Boolean(d.emotes_mode?.enabled), r9k: false,
});

function pinned(m, by) {
  if (!m) return null;
  const x = toMessage(m, '');
  return { id: x.id, sender: x.sender_display, sender_color: m.sender?.identity?.color || null, pinned_by: by?.username || '', text: x.text, twitch_emotes: x.twitch_emotes };
}

async function connectChat(key, target, event, login, from) {
  leaveChat(key);
  const mark = { target, event, from, login: clean(login), id: '', room: '', seen: new Set() };
  chats.set(key, mark);
  const c = await channel(login);
  if (chats.get(key) !== mark) return null;
  noteBadges(c);
  Object.assign(mark, { id: String(c.id), room: String(c.chatroom?.id || '') });
  sendTo(key, 'BadgesLoaded', staticBadges());
  if (live.ready) {
    wire(topics(mark).map((channel) => ({ subscribe: { channel, flag: 1 } })));
    sendTo(key, 'Connected', mark.login);
  } else openLive();
  emotesOf(login).then((e) => chats.get(key) === mark && sendTo(key, 'EmotesLoaded', e)).catch(() => {});
  request(`${KICK}/api/v2/channels/${mark.login}/chatroom`).then((r) => {
    if (chats.get(key) !== mark) return;
    sendTo(key, 'RoomState', roomState(r));
    if (r.pinned_message) sendTo(key, 'PinnedChatUpdate', pinned(r.pinned_message.message || r.pinned_message, r.pinned_message.pinned_by));
  }).catch(() => {});
  request(`${WEB}/api/v1/chat/${mark.id}/history`).then((j) => {
    if (chats.get(key) !== mark) return;
    for (const m of (j.data?.messages || []).sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at))) {
      if (mark.seen.has(m.id)) continue;
      mark.seen.add(m.id);
      remember(mark, m);
      sendTo(key, 'Message', toMessage(m, mark.id, true));
    }
  }).catch(() => {});
  return null;
}

// Chats of all streams on screen, for one window. Their events carry `from`, so they never mix with the main chat.
async function allChats(session, logins) {
  const own = `a:${session || 'main'}:`, want = new Set((logins || []).map(clean).slice(0, 6));
  for (const k of [...chats.keys()]) if (k.startsWith(own) && !want.has(k.slice(own.length))) leaveChat(k);
  await Promise.all([...want].filter((l) => !chats.has(own + l)).map((l) => connectChat(own + l, session ? 'popout:' + session : 'main', session ? 'popout-chat-event' : 'chat-event', l, l).catch(() => leaveChat(own + l))));
  return null;
}

function leaveChat(key) {
  const c = chats.get(key);
  if (!c) return;
  clearTimeout(c.pollTimer);
  chats.delete(key);
  if (!c.room) return;
  const still = new Set([...chats.values()].flatMap(topics));
  wire(topics(c).filter((t) => !still.has(t)).map((channel) => ({ unsubscribe: { channel } })));
  if (!chats.size) {
    const ws = live.ws;
    live.ws = null;
    live.ready = false;
    clearInterval(live.beat);
    clearTimeout(live.timer);
    try { ws?.close(); } catch (_) {}
  }
}

async function say(login, text, replyTo) {
  const c = await channel(login);
  const known = await emotesOf(login).catch(() => ({}));
  const content = String(text).split(/(\s+)/).map((w) => (known[w]?.kick_id && !known[w].locked ? `[emote:${known[w].kick_id}:${w}]` : w)).join('');
  const body = { content, type: 'message' };
  if (replyTo) Object.assign(body, { type: 'reply', metadata: { original_message: { id: replyTo } } });
  const j = await request(`${KICK}/api/v2/messages/send/${c.chatroom.id}`, { method: 'POST', body, auth: true });
  if (j?.status?.error) throw new Error(j.status.message || T('The message was not sent'));
  return null;
}

// ---------------------------------------------------------------- chat replay

async function replay(id, offset, cursor, before = 0) {       // `before`: seconds of earlier chat to add in front
  const rec = await recording(id);
  const from = cursor ? Number(cursor) : rec.start_ms + wallOf(rec, Math.max(0, (offset || 0) - before));
  const ends = rec.live ? Date.now() - 15000 : rec.start_ms + wallOf(rec, rec.duration_secs);
  const slots = Array.from({ length: 6 + Math.ceil(Math.min(before, 120) / 5) }, (_, i) => from + i * 5000).filter((t) => t < ends);
  const pages = await Promise.all(slots.map((t) => cached(`h:${rec.channel_id}:${t}`, 120000, () => request(`${WEB}/api/v1/chat/${rec.channel_id}/history?start_time=${encodeURIComponent(new Date(t).toISOString())}`))));
  if (!subBadges[rec.channel_id]) noteBadges(await channel(rec.login).catch(() => ({ id: rec.channel_id })));
  const seen = new Set();
  const until = from + slots.length * 5000, gone = (removed[rec.channel_id] || []).filter((x) => { const t = Date.parse(x.m.created_at); return t >= from && t < until; }), why = new Map(gone.map((x) => [x.m.id, x.why]));
  const comments = [...pages.flatMap((p) => p.data?.messages || []), ...gone.map((x) => x.m)].filter((m) => !seen.has(m.id) && seen.add(m.id))
    .map((m) => ({ ...toMessage(m, rec.channel_id), ...(why.has(m.id) ? { removed: why.get(m.id) } : {}), offset_ms: Math.round(fileOf(rec, Date.parse(m.created_at)) * 1000) })).sort((a, b) => a.offset_ms - b.offset_ms);
  const next = from + slots.length * 5000;
  const more = slots.length > 0 && next < ends;
  return { comments, next_cursor: more ? String(next) : null, has_next_page: more };
}

// Where the chat was busiest. Kick gives five seconds of chat at a time, so this looks at even steps through the
// recording and then closely around the best ones: a good guess, not a count of every message.
let nextPeak = 0;
// Kick turns away many questions in a short time, so they go one after another, three in a second
let calm = false;           // read ahead of being asked: slower, so that the chat being shown is never held up
async function askChat(rec, t) {
  const ask = async () => { const wait = Math.max(0, nextPeak - Date.now()); nextPeak = Date.now() + wait + (calm ? 480 : 330); await new Promise((r) => setTimeout(r, wait)); return request(`${WEB}/api/v1/chat/${rec.channel_id}/history?start_time=${encodeURIComponent(new Date(t).toISOString())}`); };
  return ask().catch((e) => { if (e.status !== 429) throw e; nextPeak = Math.max(nextPeak, Date.now() + 6000); return ask(); }).then((j) => j.data?.messages || []);
}

const plainly = (s) => String(s || '').toLowerCase().replace(/[\u064b-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
// One minute of the chat, before or after a moment.
async function searchChat({ video_id, query, file, wall, dir }) {
  const rec = await recording(parseLink(video_id)), words = plainly(query), ends = rec.live ? Date.now() - 20000 : rec.start_ms + wallOf(rec, rec.duration_secs);
  const from = wall || rec.start_ms + wallOf(rec, Math.max(0, file)), way = dir < 0 ? -1 : 1, found = [];
  const at = Array.from({ length: 12 }, (_, i) => from + way * 5000 * (way < 0 ? i + 1 : i)).filter((t) => t > rec.start_ms - 5000 && t < ends);
  for (const page of await pool(at, 4, (t) => askChat(rec, t))) for (const m of page) {
    const x = toMessage(m, rec.channel_id);
    if (plainly(`${x.sender_display} ${x.text}`).includes(words)) found.push({ id: x.id, name: x.sender_display, text: x.text, file: fileOf(rec, Date.parse(m.created_at)) });
  }
  const next = from + way * 60000;
  return { found: found.sort((a, b) => way * (a.file - b.file)), wall: next, file: Math.max(0, fileOf(rec, Math.min(ends, Math.max(rec.start_ms, next)))), end: next <= rec.start_ms || next >= ends };
}

// The text of one message goes to MyMemory, only when the viewer asks.
async function translateText({ text, emotes, to }) {
  const chars = [...String(text || '')];
  for (const e of emotes || []) for (let i = e.start; i <= e.end; i++) chars[i] = ' ';
  const q = chars.join('').replace(/\s+/g, ' ').trim().slice(0, 240);
  if (!q) throw new Error(T('Something went wrong'));
  const lang = { 'zh-CN': 'zh-CN', 'zh-TW': 'zh-TW', zh: 'zh-CN' }[to] || to;
  return cached(`tr:${lang}:${q}`, 3600000, async () => {
    const j = await request(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(q)}&langpair=${encodeURIComponent(`Autodetect|${lang}`)}`);
    // it answers in the text itself when both languages are the same
    if (/DISTINCT LANGUAGES/i.test(`${j.responseData?.translatedText} ${j.responseDetails}`)) return q;
    if (Number(j.responseStatus) !== 200 || j.quotaFinished || !j.responseData?.translatedText) throw new Error(T('The translation service has no more room today'));
    return j.responseData.translatedText;
  });
}

// Title and picture of links to Kick and YouTube. Other sites are not asked: they would learn who is reading.
async function linkInfo(url) {
  const u = new URL(url), host = u.hostname.replace(/^(www|m)\./, ''), path = u.pathname.split('/').filter(Boolean);
  if (host === 'youtube.com' || host === 'youtu.be') { const j = await request(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(url)}`); return { title: j.title, by: j.author_name, picture: j.thumbnail_url }; }
  if (host !== 'kick.com' || !path.length) return null;
  const clip = [u.searchParams.get('clip'), path[2]].find((x) => /^clip_\w+$/.test(x || ''));
  if (clip) { const j = await request(`${KICK}/api/v2/clips/${clip}`), c = j.clip || j; return { title: c.title, by: c.channel?.username || path[0], picture: c.thumbnail_url }; }
  if (!/^[\w-]+$/.test(path[0])) return null;
  const c = await channel(path[0]), name = c.user?.username || c.slug;
  if (path[1] === 'videos') { const v = store.videos[path[2]]; return { title: v?.title || name, by: v?.title ? name : '', picture: c.user?.profile_pic || '' }; }
  return { title: name, by: c.livestream?.session_title || '', picture: c.user?.profile_pic || '' };
}

const peakShare = {}, reading = new Map();
// asked twice at once, a recording is read once
function peaks(rawId, share = 1) {
  const id = parseLink(rawId);
  if (!reading.has(id)) reading.set(id, (store.peaks[id]?.usual ? Promise.resolve(store.peaks[id]) : readPeaks(id, share)).then((r) => dress(id, r)).finally(() => reading.delete(id)));
  return reading.get(id);
}

// What people wrote most in these five seconds: the same said by many counts as one.
function said(rec, page) {
  const all = new Map();
  for (const m of page) {
    const { text, twitch_emotes: marks } = toMessage(m, rec.channel_id), key = plainly(text).replace(/(\S+)(\s+\1)+/g, '$1').replace(/(.)\1{2,}/gu, '$1').replace(/\s+/g, ' ').trim();
    if (!key || key[0] === '!') continue;
    const x = all.get(key);
    if (x) { x.n++; continue; }
    const chars = [...text], end = chars.length <= 90 ? chars.length : (marks.find((e) => e.start < 90 && e.end >= 90)?.start ?? 90);
    all.set(key, { n: 1, text: chars.slice(0, end).join('') + (end < chars.length ? '…' : ''), twitch_emotes: marks.filter((e) => e.end < end) });
  }
  const words = (x) => (x.twitch_emotes.length ? 0 : Math.min(40, x.text.length));
  return [...all.values()].sort((a, b) => b.n - a.n || words(b) - words(a)).slice(0, 3);
}

// The picture of each moment, and what was said in it. Moments read by an older version get their words now.
async function dress(id, r) {
  const rec = await recording(id), bare = r.peaks.filter((p) => !p.says);
  if (bare.length) {
    await pool(bare, 3, async (p) => { const page = await askChat(rec, p.wall + 12000).catch(() => null); if (page) p.says = said(rec, page); });
    if (store.peaks[id] === r) save();
  }
  return { ...r, peaks: r.peaks.map((p) => ({ ...p, picture: rec.live ? '' : `${rec.master.replace(/hls\/master\.m3u8.*$/, 'thumbnails/thumb')}${Math.floor(p.file / 60)}.jpg` })) };
}
async function readPeaks(id, share) {
  const rec = await recording(id), ends = rec.live ? Date.now() - 20000 : rec.start_ms + wallOf(rec, rec.duration_secs);
  let failed = 0, asked = 0;
  const pages = new Map(), count = (t) => askChat(rec, t).then((l) => { pages.set(t, l); return l.length; }, () => { failed++; return null; });
  const span = ends - rec.start_ms, n = Math.max(20, Math.min(Math.round(share > 1 ? 110 / share : 90), Math.floor(span / 20000)));
  const at = Array.from({ length: n }, (_, i) => rec.start_ms + ((i + 0.5) * span) / n), found = await pool(at, 4, (t) => { peakShare[id] = asked++ / (n + 24); return count(t); });
  if (failed > n / 2) throw new Error(T('Something went wrong'));
  const sorted = found.filter((x) => x != null).sort((a, b) => a - b), usual = Math.max(1, sorted[Math.floor(sorted.length / 2)] || 0);
  const picks = [];
  for (const i of [...at.keys()].filter((k) => found[k] >= Math.max(4, usual * 1.6)).sort((a, b) => found[b] - found[a])) if (picks.length < 8 && picks.every((k) => Math.abs(at[k] - at[i]) > 150000)) picks.push(i);
  const list = await pool(picks, 3, async (i) => {
    const steps = [-10000, -5000, 0, 5000].map((d) => at[i] + d), c = await Promise.all(steps.map((t, k) => (k === 2 ? found[i] : t < rec.start_ms || t > ends ? 0 : (peakShare[id] = Math.min(1, asked++ / (n + 24)), count(t)))));
    const top = c.indexOf(Math.max(...c.map((x) => x || 0))), wall = Math.max(rec.start_ms, steps[top] - 12000);       // people write a little after it happened
    return { wall: Math.round(wall), file: Math.max(0, Math.round(fileOf(rec, wall))), times: Math.round((c[top] / usual) * 10) / 10, ...(pages.has(steps[top]) ? { says: said(rec, pages.get(steps[top])) } : {}) };
  });
  const out = { usual, peaks: list.sort((a, b) => a.wall - b.wall) };
  if (!rec.live && failed < n / 10) { store.peaks[id] = out; for (const k of Object.keys(store.peaks).slice(0, -60)) delete store.peaks[k]; save(); }
  return out;
}

// Moments in which every chat was busy at once. Each stream: { adjust, ids }. A busy moment of one chat is looked up in the others.
async function sharedPeaks({ streams }) {
  const all = streams.flatMap((s) => s.ids), own = await Promise.all(streams.map((s) => Promise.all(s.ids.map(async (id) => ({ rec: await recording(id), ...(await peaks(id, all.length)) })))));
  const seen = [];
  own.forEach((list, i) => list.forEach((r) => r.peaks.forEach((p) => seen.push({ i, times: p.times, at: p.wall - streams[i].adjust }))));
  const tries = [];
  for (const p of seen.sort((a, b) => b.times - a.times)) if (tries.length < 14 && tries.every((q) => Math.abs(q.at - p.at) > 60000)) tries.push(p);
  const found = await pool(tries, 3, async (p) => {
    const levels = await Promise.all(streams.map(async (s, i) => {
      if (i === p.i) return p.times;
      const wall = p.at + s.adjust + 12000, r = own[i].find(({ rec }) => wall >= rec.start_ms && wall < (rec.live ? Date.now() - 20000 : rec.start_ms + wallOf(rec, rec.duration_secs)));
      if (!r) return null;           // not on air then
      const known = r.peaks.find((q) => Math.abs(q.wall + 12000 - wall) < 20000);
      return known ? known.times : Math.round((10 * (await askChat(r.rec, wall)).length) / r.usual) / 10;
    }));
    const on = levels.filter((x) => x != null);
    return on.length > 1 && Math.min(...on) >= 1.2 ? { at: p.at, levels, score: on.reduce((x, y) => x + Math.log2(y), 0) } : null;
  });
  return found.sort((a, b) => b.score - a.score).slice(0, 8);
}

// file second -> milliseconds after the recording began, and back
function wallOf(rec, file) {
  let s = rec.spans[0];
  for (const x of rec.spans) if (x.file <= file) s = x;
  return s ? s.wall - rec.start_ms + (file - s.file) * 1000 : file * 1000;
}
function fileOf(rec, wall) {
  let s = rec.spans[0];
  for (const x of rec.spans) if (x.wall <= wall) s = x;
  return s ? s.file + Math.min((wall - s.wall) / 1000, rec.live ? Infinity : s.length) : (wall - rec.start_ms) / 1000;
}

// ---------------------------------------------------------------- polls and predictions

async function activeEvents(login) {
  const slug = clean(login);
  const [p, q] = await Promise.all([
    cached('pl:' + slug, 8000, () => request(`${KICK}/api/v2/channels/${slug}/polls`)).catch(() => null),
    cached('pr:' + slug, 8000, () => request(`${KICK}/api/v2/channels/${slug}/predictions/latest`)).catch(() => null),
  ]);
  const poll = p?.data?.poll || (p?.data?.title ? p.data : null);
  const pred = q?.data?.prediction;
  const age = pred ? Date.now() - Date.parse(pred.updated_at || pred.created_at) : 0;
  const status = pred && ({ RESOLVED: 'RESOLVED', CANCELLED: 'CANCELED', CANCELED: 'CANCELED', LOCKED: 'LOCKED' }[pred.state] || 'ACTIVE');
  return {
    poll: poll && (poll.remaining ?? 0) > 0 ? {
      id: `${slug}:${poll.title}`, title: poll.title, total_votes: (poll.options || []).reduce((n, o) => n + (o.votes || 0), 0), remaining_secs: poll.remaining,
      ends_at_ms: Date.now() + poll.remaining * 1000, points_cost: 0, choices: (poll.options || []).map((o) => ({ id: String(o.id), title: o.label, votes: o.votes || 0 })),
    } : null,
    prediction: pred && (status === 'ACTIVE' || (status === 'LOCKED' && age < 6 * 3600000) || age < 120000) ? {
      id: pred.id, title: pred.title, status, self_bet_outcome_id: null, self_bet_points: 0, ends_at_ms: Date.parse(pred.created_at) + (pred.duration || 0) * 1000,
      winning_outcome_id: pred.winning_outcome_id || null,
      outcomes: (pred.outcomes || []).map((o, i) => ({ id: o.id, title: o.title, color: i ? 'PINK' : 'BLUE', total_points: o.total_vote_amount || 0, total_users: o.vote_count || 0 })),
    } : null,
    hype_train: null,
  };
}

// ---------------------------------------------------------------- account

async function sessionToken() {
  const found = await session.fromPartition(AUTH_PARTITION).cookies.get({ url: KICK, name: 'session_token' });
  return found[0]?.value ? decodeURIComponent(found[0].value) : '';
}

async function finishLogin() {
  if (!(await sessionToken())) return false;
  const u = await request(`${KICK}/api/v1/user`, { auth: true });
  if (!u?.id) return false;
  store.account = { user_id: String(u.id), login: u.streamer_channel?.slug || clean(u.username), display_name: u.username, avatar_url: avatarOf(u), has_code_token: true, has_web_token: true };
  flush();
  emit({ target: 'all', event: 'auth-updated', payload: accounts() });
  return true;
}
const accounts = () => (store.account ? [store.account] : []);

async function logout() {
  store.account = null;
  flush();
  await session.fromPartition(AUTH_PARTITION).clearStorageData();
  emit({ target: 'all', event: 'auth-updated', payload: [] });
  return [];
}

// ---------------------------------------------------------------- local playlists

const OK_HOST = /(^|\.)(kick\.com|live-video\.net)$/;

async function servePlaylist(req, res) {
  const u = new URL(req.url, 'http://127.0.0.1');
  const done = (code, body) => {
    res.writeHead(code, { 'Content-Type': code === 200 ? 'application/vnd.apple.mpegurl' : 'text/plain; charset=utf-8', 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' });
    res.end(body);
  };
  try {
    const low = u.searchParams.has('audio_only');
    let m;
    if ((m = u.pathname.match(/^\/live\/([\w-]+)\.m3u8$/))) {
      let c = await channel(m[1], 15000, 300000);
      let text = c.playback_url && c.livestream && await request(c.playback_url, { text: true }).catch(() => '');
      if (!text) {                    // the remembered address may be old
        c = await channel(m[1], 0);
        if (!c.playback_url) return done(404, 'offline');
        text = await request(c.playback_url, { text: true });
      }
      return done(200, tidy(text, c.playback_url, low || u.searchParams.has('preview'), null, low));
    }
    if ((m = u.pathname.match(/^\/vod\/([0-9a-f-]{36})\.m3u8$/i))) {
      const id = m[1].toLowerCase();
      const rec = store.recs[id] ? await recording(id) : { live: store.videos[id]?.live, ...await masterOf(id) };      // the picture need not wait for the clock
      recording(id).catch(() => {});
      // a stream still on air: serve its growing playlist through here so the player keeps refreshing it
      return done(200, tidy(rec.text || await request(rec.master, { text: true }), rec.master, low, rec.live ? (x) => `http://127.0.0.1:${port}/grow?u=${encodeURIComponent(x)}` : null));
    }
    if ((m = u.pathname.match(/^\/(thumb|art|live-picture)\/([^/]+)$/))) {
      const name = decodeURIComponent(m[2]);
      const to = m[1] === 'live-picture' ? `${WEB}/api/v1/channels/${name.replace(/\D/g, '')}/thumbnail.jpeg?height=480` : m[1] === 'thumb' ? thumb((await channel(name, 600000)).id) : (await categories(name).catch(() => [])).find((g) => g.name.toLowerCase() === clean(name))?.box_art_url;
      if (!to) return done(404, 'no');
      res.writeHead(302, { Location: to, 'Cache-Control': 'max-age=120', 'Access-Control-Allow-Origin': '*' });
      return res.end();
    }
    if ((m = u.pathname.match(/^\/video-picture\/([0-9a-f-]{36})$/i))) {
      const v = store.videos[m[1]];
      let to = v?.live ? '' : v?.thumb;
      if (!to && v) to = (await thumbnails(v.login).catch(() => ({})))[m[1]] || '';
      if (to && !v.live && v.thumb !== to) { v.thumb = to; save(); }
      if (!to && !v?.channel_id) return done(404, 'no');
      res.writeHead(302, { Location: to || `${WEB}/api/v1/channels/${v.channel_id}/thumbnail.jpeg?height=480`, 'Cache-Control': 'max-age=600', 'Access-Control-Allow-Origin': '*' });
      return res.end();
    }
    if (u.pathname === '/grow') {
      const src = new URL(u.searchParams.get('u'));
      if (src.protocol !== 'https:' || !OK_HOST.test(src.hostname)) return done(403, 'no');
      const text = await request(src.href, { text: true });
      return done(200, text.split(/\r?\n/).filter((l) => l !== '#EXT-X-ENDLIST').map((l) => (l && l[0] !== '#' ? new URL(l, src).href : l)).join('\n'));
    }
    done(404, 'no');
  } catch (e) {
    done(e.status === 404 ? 404 : 502, e.message);
  }
}

function tidy(text, base, bare, through, low = bare) {
  // captions are left out where nobody can choose them
  let lines = text.split(/\r?\n/);
  if (bare) lines = lines.filter((l) => !/^#EXT-X-MEDIA:TYPE=SUBTITLES/.test(l)).map((l) => l.replace(/,SUBTITLES="[^"]*"/, ''));
  else lines = lines.map((l) => (/^#EXT-X-MEDIA:.*URI="/.test(l) ? l.replace(/URI="([^"]+)"/, (_, x) => { const href = new URL(x, base).href; return `URI="${through ? through(href) : href}"`; }) : l));
  const out = [];
  const levels = [];
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].startsWith('#EXT-X-STREAM-INF')) {
      let j = i + 1;
      while (j < lines.length && (!lines[j] || lines[j][0] === '#')) j++;
      const href = new URL(lines[j], base).href;
      levels.push([Number(lines[i].match(/[:,]BANDWIDTH=(\d+)/)?.[1] || 0), lines[i], through ? through(href) : href]);
      i = j;
    } else if (!low || !lines[i].startsWith('#EXT-X-MEDIA')) out.push(lines[i]);
  }
  levels.sort((a, b) => b[0] - a[0]);
  // Kick has no sound-only track: the smallest picture (about 230 kbit/s) stands in for it
  for (const [, info, href] of low ? levels.slice(-1) : levels) out.push(info, href);
  return out.join('\n');
}

// ---------------------------------------------------------------- commands

const none = async () => null;
const list = async () => [];
const needsWork = async () => { throw new Error(T('This does not work with Kick yet')); };

const commands = {
  async get_bootstrap() {
    const b = await rust('get_bootstrap', {});
    b.version = require('electron').app.getVersion?.() || b.version;   // the helper only knows its own number
    return { ...b, accounts: accounts(), proxy_port: port };
  },

  async ui_language(a) { setLang(a.lang); return null; },

  // the pointer rests on a card: fetch now what opening it will need
  async warm(a) {
    if (a.video) await recording(a.video).catch(() => {});
    else if (a.login) await channel(a.login, 15000).catch(() => {});
    return null;
  },

  // browsing
  async fetch_top_streams(a) {
    const l = arg(a, 'language');
    return (await streams({ languages: l ? [l] : [], slug: arg(a, 'game') ? await gameSlug(arg(a, 'game')) : '', limit: 30 })).streams;
  },
  async fetch_top_streams_page(a) {
    return streams({ page: arg(a, 'after') || 1, limit: arg(a, 'limit') || 24, languages: arg(a, 'languages') || [], slug: arg(a, 'game') ? await gameSlug(arg(a, 'game')) : '', sort: order(arg(a, 'sort')) });
  },
  fetch_top_games: async () => (await commands.fetch_top_games_page({ limit: 30 })).games,
  async fetch_top_games_page(a) {
    const page = Number(arg(a, 'after') || 1);
    const url = `${KICK}/api/v1/subcategories?page=${page}&limit=${arg(a, 'limit') || 30}`;
    const j = await cached(url, 120000, () => request(url));
    const more = Boolean(j.next_page_url) && (j.data || []).some((c) => c.viewers > 0);
    return { games: (j.data || []).map(toGame), cursor: more ? String(page + 1) : null, has_next: more };
  },
  search_categories: (a) => categories(arg(a, 'query')),
  async search_channels(a) {
    return pool(rank(arg(a, 'query'), (await search(plainQuery(arg(a, 'query')))).channels).slice(0, 24), 8, async (c) => (c.isLive && (await liveOf(c.slug).catch(() => null))) || {
      stream_id: '', channel_id: String(c.id), channel_login: c.slug, channel_name: c.user?.username || c.slug, title: '', game_id: null, game_name: '', viewer_count: 0,
      started_at: null, language: '', thumbnail_url: '', avatar_url: avatarOf(c.user), tags: [], is_live: false, followers: Number(c.followersCount || 0), is_verified: Boolean(c.verified), costream_count: 0, notifications_enabled: false });
  },
  async search_suggestions(a) {
    const q = plainQuery(arg(a, 'query'));
    const j = await search(q);
    const item = (kind, login, name, avatar, x = {}) => ({ kind, login, display_name: name, avatar_url: avatar, is_verified: false, is_live: false, game_name: '', stream_title: '', viewer_count: 0, ...x });
    return [
      ...rank(q, j.channels).slice(0, 7).map((c) => item('channel', c.slug, c.user?.username || c.slug, avatarOf(c.user), { followers: Number(c.followersCount || 0), is_live: Boolean(c.isLive), is_verified: Boolean(c.verified) })),
      ...(j.categories || []).slice(0, 4).map((c) => { const g = toGame(c); return item('category', g.slug, g.name, g.box_art_url, { game_name: g.name, viewer_count: g.viewers_count }); }),
    ];
  },
  async search_all(a) {
    const [channels, cats] = await Promise.all([commands.search_channels(a), categories(arg(a, 'query')).catch(() => [])]);
    const videos = channels[0] ? await videosOf(channels[0].channel_login).catch(() => []) : [];
    // Kick's search knows names only: also look in the titles, games and tags of the streams already listed here
    const words = clean(plainQuery(arg(a, 'query'))).split(/\s+/), live = channels.filter((c) => c.is_live), has = new Set(live.map((c) => c.channel_login));
    for (const [key, hit] of cache) {
      if (!key.includes('/stream/livestreams/')) continue;
      for (const l of (await hit.value.catch(() => null))?.data || []) {
        const s = toStream(l), text = clean(`${s.title} ${s.game_name} ${s.tags.join(' ')} ${s.channel_name}`);
        if (!has.has(s.channel_login) && words.every((w) => text.includes(w))) { has.add(s.channel_login); live.push(s); }
      }
    }
    return { live_streams: live.slice(0, 40), channels, categories: cats, videos: videos.slice(0, 12), tag_streams: [], tag_cursor: null, tag_has_next: false };
  },
  async fetch_tag_streams_page(a) {
    const tag = clean(arg(a, 'tag'));
    const p = await streams({ page: arg(a, 'after') || 1, limit: 60 });
    return { ...p, streams: p.streams.filter((s) => s.tags.some((t) => clean(t) === tag)) };
  },
  fetch_channel_live_status: (a) => liveOf(arg(a, 'login')).catch((e) => { if (e.status === 404) return null; throw e; }),
  async fetch_user_profile(a) {
    const c = brief(await channel(arg(a, 'login'), 600000));
    return { id: c.id, display_name: c.name, avatar_url: c.avatar };
  },
  async fetch_channel_about(a) {
    const c = await channel(arg(a, 'login'));
    const links = await request(`${KICK}/api/v2/channels/${c.slug}/links`).catch(() => []);
    const u = c.user || {};
    const page = { instagram: 'https://instagram.com/', twitter: 'https://x.com/', youtube: 'https://youtube.com/', discord: 'https://discord.gg/', tiktok: 'https://tiktok.com/@', facebook: 'https://facebook.com/' };
    const goals = await request(`${KICK}/api/v2/channels/${c.slug}/goals`).catch(() => []);
    return {
      id: String(c.id), login: c.slug, display_name: u.username, description: u.bio || '', avatar_url: avatarOf(u), followers_count: Number(c.followers_count || 0),
      panels: links.map((l) => ({ title: l.title || '', description: l.description || '', image_url: l.image?.url || null, link_url: /^https?:/.test(l.link || '') ? l.link : null })),
      social_medias: Object.entries(page).filter(([k]) => u[k]).map(([k, base]) => ({ name: k, title: k[0].toUpperCase() + k.slice(1), url: /^https?:/.test(u[k]) ? u[k] : base + u[k].replace(k === 'youtube' ? /^\// : /^[@/]+/, '') })),
      goals: (Array.isArray(goals) ? goals : []).map((g) => ({ id: String(g.id), description: g.title || g.type || '', current: g.current_value || 0, target: g.target_value || g.end_value || 1, kind: String(g.type || 'FOLLOWERS').toUpperCase() })),
    };
  },
  async fetch_similar_channels(a) {
    const game = arg(a, 'game_name');
    const me = clean(arg(a, 'channel_login'));
    const s = await streams({ slug: game ? await gameSlug(game) : '', languages: arg(a, 'languages') || [], limit: 13 });
    return s.streams.filter((x) => x.channel_login !== me).slice(0, 12);
  },
  async fetch_recommended_for_you(a) {
    const skip = new Set((arg(a, 'exclude_logins') || []).map(clean));
    const langs = arg(a, 'languages')?.length ? arg(a, 'languages') : [];
    // first the games of the channels the person follows or watched, then others; the very top is already under "popular"
    const mine = new Set([...(await followed()).map((f) => f.login), ...Object.values(store.sync).flatMap((x) => (x.streams || []).map((y) => y.login))]);
    const games = new Set(Object.values(store.videos).filter((v) => mine.has(v.login) && v.game).map((v) => v.game));
    const all = (await streams({ languages: langs, limit: 60 })).streams, liked = (s) => (games.has(s.game_name) ? 1 : 0);
    const rest = all.filter((s, i) => !skip.has(s.channel_login) && (i >= 8 || liked(s)));
    return (rest.length >= 4 ? rest : all).sort((x, y) => liked(y) - liked(x)).slice(0, 18);
  },

  // follows are kept on this computer
  async fetch_followed_live() {
    return (await pool((await followed()).map((f) => f.login), 6, liveOf)).sort((x, y) => y.viewer_count - x.viewer_count);
  },
  async fetch_sidebar_extras(a) {
    const [mine, top, same] = await Promise.all([followed(), streams({ languages: arg(a, 'languages') || [], limit: 20 }), arg(a, 'channel_login') ? commands.fetch_similar_channels(a).catch(() => []) : []]);
    const off = await pool(mine, 6, async (f) => { const c = await channel(f.login, 120000); return c.livestream?.is_live ? null : { id: String(c.id), login: c.slug, display_name: c.user?.username || c.slug, avatar_url: avatarOf(c.user) }; });
    return { followed_offline: off, recommended_live: top.streams, similar_live: same };
  },
  async toggle_follow(a) {
    const now = arg(a, 'currently_following') ?? (await followed()).some((f) => f.login === clean(arg(a, 'login')));
    return commands.toggle_local_follow({ ...a, want_follow: !now });
  },
  async toggle_local_follow(a) {
    const login = clean(arg(a, 'login'));
    const want = arg(a, 'want_follow') ?? !(await followed()).some((f) => f.login === login);
    const c = want ? brief(await channel(login, 600000)) : { id: arg(a, 'channel_id') || '0', name: login, avatar: 'https://kick.com/favicon.ico' };
    return rust('toggle_local_follow', { login, channel_id: c.id, name: c.name, avatar_url: c.avatar || 'https://kick.com/favicon.ico', want_follow: want });
  },
  check_is_following: async (a) => (await followed()).some((f) => f.login === clean(arg(a, 'channel_login'))),
  async check_follow_status(a) {
    const login = clean(arg(a, 'channel_login'));
    const b = await rust('get_bootstrap', {});
    const on = (b.local_follows || []).some((f) => f.login === login);
    return { following: on, following_twitch: false, following_local: on, notifications_enabled: on && (b.config.ui.notified_channels || []).includes(login) };
  },
  async toggle_channel_notifications(a) {
    const login = clean(arg(a, 'login'));
    const { config } = await rust('get_bootstrap', {});
    config.ui.notified_channels = (config.ui.notified_channels || []).filter((l) => l !== login);
    if (arg(a, 'enable')) config.ui.notified_channels.push(login);
    await rust('save_config', { config });
    return Boolean(arg(a, 'enable'));
  },
  async fetch_followed_recent_vods(a) {
    const l = arg(a, 'logins')?.length ? arg(a, 'logins') : (await followed()).map((f) => f.login);
    const all = await pool(l.slice(0, 24), 4, (x) => videosOf(x));
    return all.flat().filter((v) => !v.is_live).sort((x, y) => Date.parse(y.created_at) - Date.parse(x.created_at)).slice(0, arg(a, 'limit') || 14);
  },
  async fetch_followed_top_clips(a) {
    const l = arg(a, 'logins')?.length ? arg(a, 'logins') : (await followed()).map((f) => f.login);
    const all = await pool(l.slice(0, 24), 4, (x) => commands.fetch_channel_clips_page({ login: x, filter: arg(a, 'period'), sort: arg(a, 'sort') }).then((p) => p.clips));
    return inOrder(all.flat(), arg(a, 'sort')).slice(0, arg(a, 'limit') || 14);
  },

  // recordings and clips
  fetch_channel_videos: async (a) => (await commands.fetch_channel_videos_page(a)).videos,
  async fetch_channel_videos_page(a) {
    const kind = arg(a, 'broadcast_type') || 'ARCHIVE';
    if (!/ARCHIVE|ALL/.test(kind)) return { videos: [], cursor: null, has_next: false };
    const v = [...(await videosOf(arg(a, 'login')))];
    if (/VIEW/i.test(arg(a, 'sort') || '')) v.sort((x, y) => y.view_count - x.view_count);
    return { videos: v.map((x) => ({ ...x, resume_position_secs: store.positions[x.id]?.at || 0 })), cursor: null, has_next: false };
  },
  fetch_channel_clips: async (a) => (await commands.fetch_channel_clips_page(a)).clips,
  async fetch_channel_clips_page(a) {
    const f = String(arg(a, 'filter') || 'LAST_WEEK');
    const time = /DAY/.test(f) ? 'day' : /WEEK/.test(f) ? 'week' : /MONTH/.test(f) ? 'month' : 'all';
    const after = arg(a, 'after'), order = arg(a, 'sort');
    if (order && order !== 'views') {
      // Kick lists clips by views only: read more of them, the shorter periods too, and put them in order here
      const seen = new Map(), login = arg(a, 'login'), read = async (filter, pages) => { for (let after = null, n = 0; n < pages; n++) { const p = await commands.fetch_channel_clips_page({ login, filter, after }); for (const c of p.clips) seen.set(c.slug, c); after = p.cursor; if (!p.has_next) break; } };
      const all = ['LAST_DAY', 'LAST_WEEK', 'LAST_MONTH', 'ALL_TIME'], at = ['day', 'week', 'month', 'all'].indexOf(time);
      await Promise.all(all.slice(order === 'newest' ? 0 : at, at + 1).map((x) => read(x, 4)));
      return { clips: inOrder([...seen.values()], order), cursor: null, has_next: false };
    }
    const url = `${KICK}/api/v2/channels/${clean(arg(a, 'login'))}/clips?sort=view&time=${time}${after ? `&cursor=${encodeURIComponent(after)}` : ''}`;
    const j = await cached(url, 180000, () => request(url));
    const clips = (j.clips || []).map(toClip);
    for (const c of clips) clipUrls.set(c.slug, c.video_url);
    return { clips, cursor: j.nextCursor || null, has_next: Boolean(j.nextCursor && clips.length) };
  },
  async clip_info(a) {
    const id = String(arg(a, 'slug'));
    if (!/^clip_\w+$/.test(id)) return null;
    const j = await request(`${KICK}/api/v2/clips/${id}`), c = toClip(j.clip || j);
    clipUrls.set(c.slug, c.video_url);
    return c;
  },
  async resolve_clip_url(a) {
    const id = arg(a, 'slug');
    if (clipUrls.get(id)) return clipUrls.get(id);
    if (!/^clip_\w+$/.test(id)) throw new Error(T('Not found on Kick'));
    const j = await request(`${KICK}/api/v2/clips/${id}`);
    return (j.clip || j).video_url;
  },
  resolve_live_url: async (a) => `http://127.0.0.1:${port}/live/${clean(arg(a, 'channel'))}.m3u8`,
  resolve_preview_url: async (a) => `http://127.0.0.1:${port}/live/${clean(arg(a, 'channel'))}.m3u8?preview=1`,
  resolve_swap_backup_url: async (a) => `http://127.0.0.1:${port}/live/${clean(arg(a, 'channel'))}.m3u8?backup=1`,
  resolve_vod_url: async (a) => `http://127.0.0.1:${port}/vod/${parseLink(arg(a, 'video_id'))}.m3u8`,
  async fetch_storyboard(a) {
    const rec = await recording(arg(a, 'seek_previews_url'));
    if (rec.live) return null;
    const count = Math.max(1, Math.floor(rec.duration_secs / 60));
    return { base_url: rec.master.replace(/hls\/master\.m3u8.*$/, 'thumbnails/'), images: Array.from({ length: count }, (_, i) => `thumb${i}.jpg`), width: 320, height: 180, cols: 1, rows: 1, count, interval_secs: 60 };
  },
  async fetch_live_dvr_info(a) {
    const v = (await videosOf(arg(a, 'channel_login'))).find((x) => x.is_live);
    const off = { available: false, video_id: '', duration_secs: 0, started_at: null, seek_previews_url: null, storyboard: null, low_res_preview_url: null, direct_dvr_url: null };
    if (!v) return off;
    const rec = await recording(v.id).catch(() => null);
    if (!rec) return off;
    const url = `http://127.0.0.1:${port}/vod/${v.id}.m3u8`;
    return { ...off, available: true, video_id: v.id, duration_secs: Math.round(rec.duration_secs), started_at: new Date(rec.start_ms).toISOString(), low_res_preview_url: `${url}?preview=1`, direct_dvr_url: url };
  },
  async fetch_viewed_videos(a) {
    const over = (id, p) => { const v = store.videos[id]; return !v || p.at < 10 || (v.duration > 0 && p.at >= v.duration * 0.95); };
    return Object.entries(store.positions).filter(([id, p]) => !over(id, p)).sort((x, y) => y[1].when - x[1].when).slice(0, arg(a, 'limit') || 24).map(([id, p]) => {
      const v = store.videos[id];
      return { id, title: v.title, channel_id: v.channel_id || '', channel_login: v.login, channel_name: v.name, avatar_url: v.avatar || '', game_name: v.game || '', thumbnail_url: v.thumb || `http://127.0.0.1:${port}/video-picture/${id}`,
        created_at: v.start, duration_secs: v.duration, position_secs: p.at, updated_at: new Date(p.when).toISOString(), broadcast_type: 'ARCHIVE' };
    });
  },
  async update_viewed_video_position(a) {
    const id = String(arg(a, 'video_id'));
    if (!store.videos[id]) return false;
    store.positions[id] = { at: Math.round(arg(a, 'position_secs') || 0), when: Date.now() };
    const v = store.videos[id];
    if (!v.live && v.duration > 0 && store.positions[id].at >= v.duration * 0.95) finished(id);
    save();
    return true;
  },
  async remove_viewed_video(a) { const id = String(arg(a, 'video_id')); delete store.positions[id]; if (arg(a, 'finished')) finished(id); save(); return true; },

  // kept for later, and seen
  video_marks: async () => ({ later: Object.keys(store.later), seen: Object.keys(store.seen) }),
  async later_set(a) {
    const id = String(arg(a, 'id'));
    delete store.later[id];
    if (arg(a, 'on')) { if (!store.videos[id]) return false; store.later[id] = { ...store.videos[id], when: Date.now() }; }
    save();
    return true;
  },
  async seen_set(a) {
    const id = String(arg(a, 'id'));
    if (arg(a, 'on')) { finished(id); delete store.positions[id]; } else delete store.seen[id];
    save();
    return true;
  },
  async later_list() {
    return Object.entries(store.later).sort((x, y) => y[1].when - x[1].when).map(([id, kept]) => {
      const v = (store.videos[id] ??= { ...kept });
      return { id, title: v.title, channel_id: v.channel_id || '', channel_login: v.login, channel_name: v.name, avatar_url: v.avatar || '', game_name: v.game || '', thumbnail_url: v.thumb || `http://127.0.0.1:${port}/video-picture/${id}`,
        created_at: v.start, duration_secs: v.duration, position_secs: store.positions[id]?.at || 0, broadcast_type: 'ARCHIVE' };
    });
  },
  // for the same program on another device: follows, videos kept for later or seen in part
  async transfer_pack(a) {
    const some = (box, n) => Object.entries(box).sort((x, y) => (y[1].when || y[1]) - (x[1].when || x[1])).slice(0, n), ids = [...some(store.positions, 60), ...some(store.later, 100)].map(([id]) => id);
    return { app: 'streamlign', v: 1, follows: (await followed()).map((f) => f.login), options: arg(a, 'options') || {}, positions: Object.fromEntries(some(store.positions, 60)), later: some(store.later, 100).map(([id, x]) => [id, x.when]), seen: Object.fromEntries(some(store.seen, 500)),
      videos: Object.fromEntries(ids.map((id) => [id, store.videos[id] || store.later[id]]).filter(([, v]) => v)) };
  },
  async transfer_take(a) {
    const d = arg(a, 'data');
    if (d?.app !== 'streamlign') throw new Error(T('Not found on Kick'));
    const id = (x) => /^[0-9a-f-]{36}$/.test(x), num = (n) => (Number.isFinite(Number(n)) ? Number(n) : 0), when = (n) => Math.min(Date.now(), num(n));
    for (const [k, v] of Object.entries(d.videos || {}).slice(0, 300)) {
      if (!id(k) || store.videos[k] || !v || !/^[\w-]{2,40}$/.test(v.login) || !Date.parse(v.start)) continue;
      const s = (x) => String(x ?? '').slice(0, 300), pic = (x) => (/^https:\/\//.test(x) ? s(x) : '');
      store.videos[k] = { login: v.login, name: s(v.name), title: s(v.title), start: s(v.start), duration: num(v.duration), game: s(v.game), channel_id: s(v.channel_id), avatar: pic(v.avatar), thumb: pic(v.thumb), live: false };
    }
    for (const [k, p] of Object.entries(d.positions || {}).slice(0, 100)) if (store.videos[k] && !(store.positions[k]?.when > p?.when)) store.positions[k] = { at: Math.max(0, Math.round(num(p?.at))), when: when(p?.when) };
    for (const [k, t] of (Array.isArray(d.later) ? d.later : []).slice(0, 200)) if (store.videos[k]) store.later[k] ??= { ...store.videos[k], when: when(t) };
    for (const [k, t] of Object.entries(d.seen || {}).slice(0, 1000)) if (id(k)) store.seen[k] ??= when(t);
    save();
    const has = new Set((await followed()).map((f) => f.login)), wanted = [...new Set((Array.isArray(d.follows) ? d.follows : []).map(clean))].filter((l) => /^[\w-]{2,40}$/.test(l) && !has.has(l)).slice(0, 500);
    const there = await pool(wanted, 5, (l) => channel(l, 600000).then(() => l));
    for (const login of there) await commands.toggle_local_follow({ login, want_follow: true });
    return { added: there.length };
  },
  get_vod_chapters: list,

  // chat
  connect_chat: (a) => connectChat('main', 'main', 'chat-event', arg(a, 'channel_login')),
  disconnect_chat: async () => leaveChat('main') ?? null,
  popout_connect_chat: (a) => connectChat('p:' + arg(a, 'session_id'), 'popout:' + arg(a, 'session_id'), 'popout-chat-event', arg(a, 'channel_login')),
  popout_disconnect_chat: async (a) => { allChats(arg(a, 'session_id'), []); return leaveChat('p:' + arg(a, 'session_id')) ?? null; },
  all_chat_open: (a) => allChats(a.session, a.logins),
  send_chat_message: (a) => say(arg(a, 'channel_login'), arg(a, 'text'), arg(a, 'reply_parent_msg_id')),
  popout_send_chat_message: (a) => say(arg(a, 'channel_login'), arg(a, 'text'), arg(a, 'reply_parent_msg_id')),
  fetch_vod_comments: (a) => replay(arg(a, 'video_id'), arg(a, 'offset_secs'), arg(a, 'cursor'), Number(arg(a, 'before_secs')) || 0),
  chat_peaks_share: async (a) => { const v = a.ids.map((id) => (store.peaks[id] ? 1 : peakShare[id] || 0)); return v.reduce((x, y) => x + y, 0) / v.length; },
  chat_search: searchChat,
  translate_text: translateText,
  link_info: (a) => cached('li:' + a.url, 600000, () => linkInfo(String(a.url))),
  async vote_in_poll(a) {
    const slug = clean(String(arg(a, 'poll_id')).split(':')[0]);
    const j = await request(`${KICK}/api/v2/channels/${slug}/polls/vote`, { method: 'POST', body: { id: Number(arg(a, 'choice_id')) }, auth: true });
    if (j?.status?.error) throw new Error(j.status.message || T('Something went wrong'));
    cache.delete('pl:' + slug);
    return null;
  },
  shared_peaks: (a) => { calm = Boolean(a.calm); return sharedPeaks(a).finally(() => { calm = false; }); },
  peaks_hurry: async () => { calm = false; },
  chat_peaks: (a) => (calm = false) || peaks(arg(a, 'video_id'), a.share),
  async fetch_channel_chat_assets(a) {
    const c = await channel(arg(a, 'channel_login'));
    noteBadges(c);
    return { channel_id: String(c.id), badges: staticBadges(), emotes: await emotesOf(c.slug).catch(() => ({})), cheermotes: {} };
  },
  async refresh_channel_emotes(a) {
    const slug = clean(arg(a, 'channel_login'));
    cache.delete('em:' + slug);
    const e = await emotesOf(slug);
    for (const [k, c] of chats) if (c.login === slug) sendTo(k, 'EmotesLoaded', e);
    return null;
  },
  async fetch_pinned_chat_message(a) {
    const id = String(arg(a, 'channel_id'));
    const slug = Object.keys(store.channels).find((s) => store.channels[s].id === id);
    if (!slug) return null;
    const r = await request(`${KICK}/api/v2/channels/${slug}/chatroom`);
    return r.pinned_message ? pinned(r.pinned_message.message || r.pinned_message, r.pinned_message.pinned_by) : null;
  },
  fetch_active_live_events: (a) => activeEvents(arg(a, 'login')),
  async fetch_viewer_card(a) {
    const id = String(arg(a, 'channel_id'));
    const slug = Object.keys(store.channels).find((s) => store.channels[s].id === id) || chats.get('main')?.login;
    const u = await request(`${KICK}/api/v2/channels/${slug}/users/${clean(arg(a, 'login'))}`);
    return {
      id: String(u.id), login: u.slug, display_name: u.username, avatar_url: u.profile_pic || '', banner_url: '', description: '', created_at: iso(u.created_at), followed_channel_at: iso(u.following_since), self_follows_user: false,
      badges: [...(u.badges || []).map((b) => ({ title: b.text || b.type, image_url: badgeImage(b.type) })), ...(u.badges_v2 || []).filter((b) => b.image_url).map((b) => ({ title: `${b.name} ${b.metadata?.level || ''}`.trim(), image_url: b.image_url }))],
    };
  },
  async fetch_channel_points_store(a) {
    const c = await channel(arg(a, 'login'));
    const r = await request(`${KICK}/api/v2/channels/${c.slug}/rewards`).catch(() => ({ data: [] }));
    return {
      channel_id: String(c.id), points_name: 'Kick', points_icon_url: null, balance: null, available_claim_id: null, bits_balance: 0, watch_streak_count: 0, emote_variants: [],
      rewards: (r.data || []).filter((x) => x.is_enabled !== false).map((x) => ({ id: x.id, reward_type: null, title: x.title, prompt: x.prompt || x.description || '', cost: x.cost, is_paused: Boolean(x.is_paused), is_in_stock: true,
        is_user_input_required: Boolean(x.is_user_input_required), is_sub_only: false, is_automatic: false, background_color: x.background_color || '#53fc18', cooldown_expires_at: null, image_url: null })),
    };
  },
  get_channel_chatters: async () => ({ count: 0, broadcasters: [], moderators: [], vips: [], viewers: [] }),
  fetch_chat_identity: none,

  // things Kick does not have, or that this version cannot do yet
  fetch_channel_costream_info: none, fetch_batch_costream_info: async () => ({}), fetch_active_drops: list, fetch_whisper_threads: list, fetch_whisper_messages: list,
  fetch_recoverable_vods: list, resolve_recoverable_vod: none, cancel_recoverable_vod: none, send_watch_heartbeat: async () => false, stop_proxy_channel: none, get_failed_proxies: list,
  claim_channel_points_bonus: async () => false, claim_drop_reward: async () => false,
  redeem_custom_reward: needsWork, redeem_automatic_reward: needsWork, make_prediction: needsWork,
  send_whisper: needsWork, update_chat_color: needsWork, select_global_badge: needsWork, select_channel_badge: needsWork,
  test_hls_proxy: needsWork, ping_hls_proxy: needsWork, test_net_proxy: needsWork, complete_web_login: none,
  get_proxy_status: async () => ({
    adblock: { active: false, engine_name: '', in_ad_break: false, current_ad_index: 0, total_ads_in_break: 0, ad_remaining_secs: 0, current_quality: '', active_proxy_name: null, session_ads_blocked: 0, twitch_clock_offset_ms: 0, twitch_clock_calibrated: false },
    vod_audio: { recovered_ranges: [], muted_ranges: [], recovered_duration_ms: 0 },
  }),

  switch_account: async (a) => (arg(a, 'user_id') ? accounts() : logout()),
  disconnect_account_token: logout,
};
const clipUrls = new Map();

// Seen to the end: no longer among those kept for later.
function finished(id) {
  store.seen[id] = Date.now();
  delete store.later[id];
  for (const k of Object.entries(store.seen).sort((x, y) => y[1] - x[1]).slice(2000)) delete store.seen[k[0]];
}

async function handle(cmd, args) {
  if (commands[cmd]) return commands[cmd](args || {});
  if (LOCAL.has(cmd)) return rust(cmd, args);
  throw new Error(`Unknown command: ${cmd}`);
}

async function start({ rustCall, emitEvent, dataDir }) {
  rust = rustCall;
  emit = emitEvent;
  storeFile = path.join(dataDir, 'kick.json');
  removedFile = path.join(dataDir, 'kick-removed.json');
  try { removed = JSON.parse(fs.readFileSync(removedFile, 'utf8')) || {}; } catch (_) { removed = {}; }
  try { store = JSON.parse(fs.readFileSync(storeFile, 'utf8')); } catch (_) { store = {}; }
  for (const k of ['videos', 'positions', 'games', 'channels', 'sync', 'recs', 'peaks', 'later', 'seen']) store[k] ??= {};
  // Kick's live servers do not say other pages may read them; this lets our own player do so.
  session.defaultSession.webRequest.onHeadersReceived({ urls: ['https://*.live-video.net/*', 'https://*.kick.com/*'] }, (d, done) => {
    const h = Object.fromEntries(Object.entries(d.responseHeaders || {}).filter(([k]) => k.toLowerCase() !== 'access-control-allow-origin'));
    done({ responseHeaders: { ...h, 'Access-Control-Allow-Origin': ['*'] } });
  });
  const server = http.createServer(servePlaylist);
  await new Promise((ok, no) => server.once('error', no).listen(0, '127.0.0.1', ok));
  port = server.address().port;
  return port;
}

module.exports = { start, handle, commands, flush, finishLogin, request, recording, videosOf, channel, brief, replay, wallOf, fileOf, parseLink, pool, emotesOf, accounts, AUTH_PARTITION, get store() { return store; }, save };
