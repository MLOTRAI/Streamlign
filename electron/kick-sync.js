'use strict';
// Watching several recordings of one evening together: finds who was on air at the same time, measures the
// small clock differences from the sound, and saves chosen parts. Everything runs on true (wall-clock) time.

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const { Worker } = require('worker_threads');
const { app, dialog, net, BrowserWindow } = require('electron');
const kick = require('./kick');
const { T } = require('../ui/strings.js');

let port = 0, emit = () => {};
const running = new Set();

const clean = (s) => String(s || '').trim().toLowerCase();

function findFfmpeg() {
  const names = [process.env.RAFIQ_FFMPEG, ...String(process.env.PATH || '').split(path.delimiter).map((d) => path.join(d, 'ffmpeg.exe'))];
  try {
    const home = path.join(process.env.LOCALAPPDATA || '', 'ffmpeg');
    for (const d of fs.readdirSync(home)) names.push(path.join(home, d, 'bin', 'ffmpeg.exe'));
  } catch (_) {}
  return names.find((p) => p && fs.existsSync(p)) || null;
}

function ffmpeg(args, { onLine, collect, calm } = {}) {
  const exe = findFfmpeg();
  if (!exe) return Promise.reject(new Error(T('This needs ffmpeg, which was not found on this device.')));
  return new Promise((ok, no) => {
    const p = spawn(exe, ['-hide_banner', '-nostdin', '-loglevel', 'error', ...args], { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
    running.add(p);
    if (calm) try { os.setPriority(p.pid, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (_) {}      // what is being watched comes first
    const parts = [];
    let err = '';
    p.stdout.on('data', (d) => (collect ? parts.push(d) : onLine?.(String(d))));
    p.stderr.on('data', (d) => { err = (err + d).slice(-1500); });
    p.on('error', no);
    p.on('close', (code) => {
      running.delete(p);
      if (p.cancelled) no(new Error(T('Cancel')));
      else if (code) no(new Error(T('Something went wrong') + ': ' + (err.trim().split('\n').pop() || code)));
      else ok(Buffer.concat(parts));
    });
  });
}

// ---------------------------------------------------------------- evenings

// Groups of recordings, each group being a stretch of time in which at least two of the channels were on air.
async function sessions({ logins }) {
  const names = [...new Set((logins || []).map(clean))].filter(Boolean).slice(0, 6);
  const lists = await Promise.all(names.map((l) => kick.videosOf(l)));
  const all = lists.flatMap((l, s) => l.map((v) => ({ s, a: Date.parse(v.created_at), b: v.is_live ? Date.now() : Date.parse(v.created_at) + v.length_seconds * 1000, v }))).sort((x, y) => x.a - y.a);
  const parent = all.map((_, i) => i);
  const root = (i) => (parent[i] === i ? i : (parent[i] = root(parent[i])));
  for (let i = 0; i < all.length; i++) {
    for (let j = i + 1; j < all.length && all[j].a < all[i].b; j++) {
      if (all[i].s !== all[j].s && Math.min(all[i].b, all[j].b) - all[j].a > 120000) parent[root(j)] = root(i);
    }
  }
  const groups = {};
  all.forEach((x, i) => (groups[root(i)] ??= []).push(x));
  return Object.values(groups).filter((g) => new Set(g.map((x) => x.s)).size > 1).map((g) => ({
    start: Math.min(...g.map((x) => x.a)), end: Math.max(...g.map((x) => x.b)), shared: together(g, names.length), live: g.some((x) => x.v.is_live),
    streams: names.map((login, s) => ({ login, name: lists[s][0]?.channel_name || login, avatar: lists[s][0]?.avatar_url || '', videos: g.filter((x) => x.s === s).map((x) => ({ id: x.v.id, start: x.a, end: x.b, title: x.v.title, game: x.v.game_name, thumb: x.v.thumbnail_url, live: x.v.is_live })) })).filter((x) => x.videos.length),
  })).sort((x, y) => y.start - x.start);
}

const both = (x, y) => Math.min(x.b, y.b) - Math.max(x.a, y.a);
const says = (title, p) => { const t = clean(title); return [p.login, clean(p.name)].some((n) => n && n.length > 3 && ` ${t.replace(/[^\p{L}\p{N}_]+/gu, ' ')} `.includes(` ${n.replace(/[^\p{L}\p{N}_]+/gu, ' ')} `)); };
const mentions = (x, y) => says(x.title, y.p) || says(y.title, x.p);
const sameGame = (x, y) => Boolean(x.game && x.game === y.game && !/^(just chatting|irl)$/i.test(x.game));
const near = (x, y) => mentions(x, y) || sameGame(x, y);

// For cards on screen: who was on air with them. `sure`: a title names the other one. `same`: channels the person
// knows that played the same game at the same time.
async function withWhom({ items, known }) {
  const friends = [...new Set((known || []).map(clean))].slice(0, 30);
  const recs = (l) => kick.videosOf(l).then((v) => v.map((x) => ({ p: { login: x.channel_login, name: x.channel_name }, a: Date.parse(x.created_at), b: x.is_live ? Date.now() : Date.parse(x.created_at) + x.length_seconds * 1000, game: x.game_name, title: x.title, live: x.is_live, id: x.id })), () => []);
  const theirs = (await kick.pool(friends, 6, recs)).flat();
  const channels = Object.entries(kick.store.channels).map(([login, c]) => ({ login, name: c.name }));
  const out = {};
  await kick.pool((items || []).slice(0, 80), 6, async (it) => {
    const v = it.id && kick.store.videos[it.id];
    if (it.id && !v?.start) return;
    const login = clean(it.login || v?.login);
    const me = v ? { p: { login, name: v.name }, a: Date.parse(v.start), b: v.live ? Date.now() : Date.parse(v.start) + v.duration * 1000, game: v.game, title: v.title, live: v.live } : { p: { login, name: it.name || login }, a: Date.now() - 60000, b: Date.now(), game: it.game, title: it.title, live: true };
    const least = v ? Math.min(20 * 60000, (me.b - me.a) / 2) : 0;
    const named = [...new Set([...String(me.title || '').matchAll(/@([\w-]{3,40})/g)].map((m) => clean(m[1])).concat(channels.filter((c) => says(me.title, c)).map((c) => c.login)))].filter((l) => l !== login && !friends.includes(l)).slice(0, 3);
    const more = (await Promise.all(named.map(recs))).flat();
    const sure = new Map(), same = new Map();
    for (const x of [...theirs, ...more]) {
      if (x.p.login === login || both(x, me) <= least || (!v && !x.live)) continue;
      if (mentions(x, me)) sure.set(x.p.login, x.p);
      else if (friends.includes(login) && sameGame(x, me) && (!v || both(x, me) > 0.3 * Math.min(x.b - x.a, me.b - me.a))) same.set(x.p.login, x.p);
    }
    for (const l of sure.keys()) same.delete(l);
    if (sure.size || same.size) out[it.key] = { sure: [...sure.values()], same: [...same.values()] };
  });
  return out;
}

// Everything the given channels streamed at the same time. With `focus` only what overlaps one stream or recording.
// followed channels on air whose titles name each other
async function pairsNow() {
  const live = await kick.commands.fetch_followed_live(), by = new Map(live.map((s) => [s.channel_login, s])), pairs = new Map();
  if (live.length < 2) return [];
  const found = await withWhom({ known: [...by.keys()], items: live.map((s) => ({ key: s.channel_login, login: s.channel_login, name: s.channel_name, game: s.game_name, title: s.title })) });
  for (const [login, f] of Object.entries(found)) for (const p of f.sure) {
    const two = [by.get(login), by.get(p.login)].filter(Boolean).sort((a, b) => (a.channel_login < b.channel_login ? -1 : 1));
    if (two.length === 2) pairs.set(two.map((s) => s.channel_login).join(), { key: two.map((s) => `${s.channel_login}:${s.stream_id}`).join(), streams: two.map((s) => ({ login: s.channel_login, name: s.channel_name })), game: two[0].game_name });
  }
  return [...pairs.values()];
}

async function shared({ logins, focus }) {
  const names = [...new Set([focus?.login, ...(logins || [])].map(clean))].filter(Boolean).slice(0, 40);
  const lists = await kick.pool(names, 6, (l) => kick.videosOf(l).catch(() => []));
  const people = [];
  const all = lists.flatMap((l) => {
    if (!l.length) return [];
    const p = { login: l[0].channel_login, name: l[0].channel_name, avatar: l[0].avatar_url };
    people.push(p);
    return l.map((v) => ({ p, a: Date.parse(v.created_at), b: v.is_live ? Date.now() : Date.parse(v.created_at) + v.length_seconds * 1000, game: v.game_name, title: v.title, live: v.is_live, id: v.id }));
  });
  const video = (x) => ({ id: x.id, start: x.a, end: x.b, title: x.title, game: x.game });
  const group = (items, main) => {
    const start = main ? main.a : Math.min(...items.map((x) => x.a)), end = main ? main.b : Math.max(...items.map((x) => x.b));
    const streams = [...new Set(items.map((x) => x.p))].map((p) => {
      const own = items.filter((x) => x.p === p).sort((x, y) => x.a - y.a), others = main && main.p !== p ? [main] : items.filter((x) => x.p !== p);
      return { ...p, videos: own.map(video), shared: own.reduce((n, x) => n + Math.max(0, ...others.map((y) => both(x, y))), 0), close: own.some((x) => others.some((y) => both(x, y) > 0 && near(x, y))) };
    });
    streams.sort((x, y) => (main ? (y.login === main.p.login) - (x.login === main.p.login) : 0) || y.close - x.close || y.shared - x.shared);
    return { start, end, live: new Set(items.filter((x) => x.live).map((x) => x.p)).size > 1 && (!main || Boolean(main.live)), streams };
  };

  if (focus) {
    const mine = all.filter((x) => x.p.login === clean(focus.login));
    const main = mine.find((x) => x.id === focus.id) || mine.find((x) => x.live) || (focus.id ? null : mine[0]);
    if (!main) throw new Error(T('This recording is not available. It may be deleted or for subscribers only.'));
    const with_ = all.filter((x) => x.p !== main.p && both(x, main) > 120000);
    return { people, groups: with_.length ? [group([main, ...with_], main)] : [] };
  }

  // Join the strongest pairs first. A group grows only while each of its channels overlapped every other one.
  const least = 10 * 60000, pairs = [];
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
    if (all[i].p === all[j].p) continue;
    const ms = both(all[i], all[j]);
    if (ms >= least) pairs.push({ x: all[i], y: all[j], ms: ms * (near(all[i], all[j]) ? 4 : 1), near: near(all[i], all[j]) });
  }
  pairs.sort((p, q) => q.ms - p.ms);
  for (const x of all) x.in = [x];
  const fits = (A, B) => A.every((x) => B.every((y) => (x.p === y.p ? -both(x, y) < 2 * 3600000 : both(x, y) >= least || A.some((z) => z.p === x.p && both(z, y) >= least) || B.some((z) => z.p === y.p && both(x, z) >= least))));
  const lost = [];
  for (const p of pairs) {
    const A = p.x.in, B = p.y.in;
    if (A === B) continue;
    if (fits(A, B)) { const joined = [...A, ...B]; for (const x of joined) x.in = joined; } else lost.push(p);
  }
  const groups = [...new Set(all.map((x) => x.in))].filter((g) => new Set(g.map((x) => x.p)).size > 1).map((g) => group(g));
  for (const p of lost) if (p.near && p.x.in !== p.y.in) groups.push(group([p.x, p.y]));     // played together, but belong to different groups
  return { people, groups: groups.sort((x, y) => y.live - x.live || y.start - x.start) };
}

function together(g, n) {        // milliseconds in which two or more channels were on air
  const ev = g.flatMap((x) => [[x.a, 1, x.s], [x.b, -1, x.s]]).sort((p, q) => p[0] - q[0]);
  const on = new Array(n).fill(0);
  let last = 0, sum = 0;
  for (const [t, d, s] of ev) {
    if (on.filter(Boolean).length > 1) sum += t - last;
    on[s] += d;
    last = t;
  }
  return sum;
}

const keyOf = (streams) => streams.map((s) => [...s.videos].sort().join('+')).sort().join('|');

async function open({ streams }) {
  const missing = [];
  let why = null;
  const all = await Promise.all(streams.map(async (s) => {
    // Kick can list a recording that it no longer serves; the rest should still play
    // recordings that came with a link were never listed here: their channel tells the rest (the chat needs it)
    const unknown = () => s.videos.filter((id) => !kick.store.videos[kick.parseLink(id)]?.channel_id);
    if (unknown().length) await kick.videosOf(s.login).catch(() => {});
    if (unknown().length) {            // no longer in the list of the channel
      const c = await kick.channel(s.login, 600000);
      for (const id of unknown()) kick.store.videos[kick.parseLink(`https://kick.com/${s.login}/videos/${kick.parseLink(id)}`)].channel_id = String(c.id);
    }
    const parts = (await Promise.all(s.videos.map((id) => kick.recording(id).catch((e) => { missing.push(s.login); why = e; return null; })))).filter(Boolean);
    if (!parts.length) return null;
    const segs = parts.flatMap((r) => (r.spans.length ? r.spans : [{ file: 0, wall: r.start_ms, length: r.duration_secs }]).map((x, i, a) => ({
      id: r.id, url: `http://127.0.0.1:${port}/vod/${r.id}.m3u8`, file: x.file, wall: x.wall, length: x.length, live: Boolean(r.live) && i === a.length - 1,
      pictures: r.master.replace(/hls\/master\.m3u8.*$/, 'thumbnails/thumb'), heights: r.levels.map((l) => l.height),
    }))).sort((a, b) => a.wall - b.wall);
    const c = kick.brief(await kick.channel(s.login, 600000));
    return { login: s.login, name: c.name, avatar: c.avatar, segs };
  }));
  const out = all.filter(Boolean);
  if (!out.length) throw why || new Error(T('This recording is not available. It may be deleted or for subscribers only.'));
  const used = streams.filter((_, i) => all[i]);
  const key = keyOf(used);
  return { key, streams: out, used, missing: [...new Set(missing)], saved: kick.store.sync[key] || {} };
}

async function remember({ key, data }) {
  kick.store.sync[key] = { ...kick.store.sync[key], ...data, when: Date.now() };
  const keys = Object.keys(kick.store.sync).sort((a, b) => kick.store.sync[b].when - kick.store.sync[a].when);
  for (const k of keys.slice(40)) delete kick.store.sync[k];
  kick.save();
  return null;
}

const recent = async () => Object.entries(kick.store.sync).filter(([, v]) => v.streams).sort((a, b) => b[1].when - a[1].when).slice(0, 12).map(([key, v]) => ({ key, ...v }));

async function forget({ key }) { delete kick.store.sync[key]; kick.save(); return null; }

// ---------------------------------------------------------------- clock differences from the sound

// Position of every stream at a true time: which recording, and which second of it.
function locate(segs, wall) {
  const s = segs.find((x) => wall >= x.wall && wall < x.wall + x.length * 1000);
  return s && { id: s.id, file: s.file + (wall - s.wall) / 1000, left: s.length - (wall - s.wall) / 1000 };
}

async function sound(id, file, seconds) {
  const rec = await kick.recording(id);
  return ffmpeg(['-ss', file.toFixed(3), '-i', rec.levels.at(-1).url, '-t', String(seconds), '-vn', '-ac', '1', '-af', 'aresample=8000:async=1000:first_pts=0', '-f', 's16le', 'pipe:1'], { collect: true });
}

// Listens to a few minutes of all streams and returns how late each one is, in seconds (null when unsure).
async function align({ streams, wall }) {
  const at = streams.map((segs) => locate(segs, wall));
  const on = at.map((x, i) => (x ? i : -1)).filter((i) => i >= 0);
  if (on.length < 2) throw new Error(T('At least two streams must be on air at this moment'));
  const seconds = Math.min(420, ...on.map((i) => at[i].left - 1));
  if (seconds < 45) throw new Error(T('At least two streams must be on air at this moment'));
  const pcm = await Promise.all(on.map((i) => sound(at[i].id, at[i].file, seconds)));
  const lags = await new Promise((ok, no) => {
    const w = new Worker(path.join(__dirname, 'kick-align.js'), { workerData: pcm.map((b) => new Uint8Array(b)) });
    w.once('message', ok);
    w.once('error', no);
  });
  const out = streams.map(() => null);
  on.forEach((i, k) => { out[i] = lags[k]; });
  return out;
}

// ---------------------------------------------------------------- saving parts

async function chooseFolder(_a, sender) {
  const r = await dialog.showOpenDialog(BrowserWindow.fromWebContents(sender), { properties: ['openDirectory', 'createDirectory'], defaultPath: app.getPath('downloads'), title: T('Folder') });
  return r.canceled ? null : r.filePaths[0];
}

async function plan({ streams, from, to, height }) {
  const parts = [];
  for (const s of streams) {
    let n = 0;
    for (const g of s.segs) {
      const a = Math.max(from, g.wall), b = Math.min(to, g.wall + g.length * 1000);
      if (b - a < 1000) continue;
      const rec = await kick.recording(g.id);
      const level = rec.levels.find((l) => l.height <= (height || 9999)) || rec.levels.at(-1);
      parts.push({ name: s.name, n: ++n, url: level.url, height: level.height, bytes: ((level.bandwidth || 6e6) / 8) * ((b - a) / 1000), file: g.file + (a - g.wall) / 1000, seconds: (b - a) / 1000, late: (a - from) / 1000 });
    }
  }
  return parts;
}

async function estimate(a) {
  const p = await plan(a);
  return { parts: p.map(({ name, n, seconds, late, height }) => ({ name, n, seconds, late, height })), bytes: p.reduce((x, y) => x + y.bytes, 0), ffmpeg: Boolean(findFfmpeg()) };
}

const stamp = (s) => [s / 3600, (s / 60) % 60, s % 60].map((x) => String(Math.floor(x)).padStart(2, '0')).join('.');

async function download(a) {
  const parts = await plan(a);
  if (!parts.length) throw new Error(T('Write a valid start and end, such as 1:30'));
  const free = fs.statfsSync(a.folder);
  if (free.bavail * free.bsize < parts.reduce((x, y) => x + y.bytes, 0) * 1.1) throw new Error(T('Not enough free space on this disk'));
  const total = parts.reduce((x, y) => x + y.seconds, 0);
  const done = parts.map(() => 0);
  const files = [];
  const one = async (p, i) => {
    const many = parts.filter((x) => x.name === p.name).length > 1;
    const base = `${p.name.replace(/[<>:"/\\|?*]/g, '_')} ${a.label.replace(/[<>:"/\\|?*]/g, '.')}${many ? ` part ${p.n}` : ''}${p.late > 1 ? ` starts at ${stamp(p.late)}` : ''}`;
    let out = path.join(a.folder, base + '.mp4');
    for (let k = 2; fs.existsSync(out) || files.includes(out); k++) out = path.join(a.folder, `${base} (${k}).mp4`);
    files.push(out);
    const part = out + '.part';
    const early = Math.min(p.file, 8);      // begin before the cut and hide the lead-in, so no picture is re-encoded
    try {
      await ffmpeg(['-y', '-progress', 'pipe:1', '-ss', (p.file - early).toFixed(3), '-i', p.url, '-map', '0:v:0', '-map', '0:a:0?', '-c', 'copy', '-t', (p.seconds + early).toFixed(3), '-output_ts_offset', (-early).toFixed(3), '-bsf:a', 'aac_adtstoasc', '-f', 'mp4', part], {
        onLine: (t) => {
          const m = [...t.matchAll(/out_time_us=(-?\d+)/g)].pop();
          if (m) done[i] = Math.max(0, Math.min(p.seconds, Number(m[1]) / 1e6));
          emit({ target: 'main', event: 'sync-progress', payload: { share: done.reduce((x, y) => x + y, 0) / total } });
        } });
      fs.renameSync(part, out);
    } finally {
      try { fs.rmSync(part, { force: true }); } catch (_) {}
    }
  };
  const queue = parts.map((p, i) => [p, i]);
  await Promise.all([0, 1, 2].map(async () => { while (queue.length) await one(...queue.shift()); }));
  return files.map((f) => path.basename(f));
}

// ---------------------------------------------------------------- one video with every stream in it

// where each picture goes: next to each other (two rows from three on) or one above the other
function grid(n, stacked, height) {
  const cols = stacked ? 1 : n < 3 ? n : Math.ceil(n / 2), rows = Math.ceil(n / cols);
  const h = Math.floor(Math.min(height || 1080, 2160 / rows, (3840 / cols) * (9 / 16)) / 4) * 4, w = Math.round((h * 16) / 9 / 4) * 4;
  const cells = Array.from({ length: n }, (_, i) => { const r = Math.floor(i / cols), left = n - r * cols; return { x: (i % cols) * w + (left < cols ? ((cols - left) * w) / 2 : 0), y: r * h }; });
  const W = cols * w, H = rows * h;
  return { w, h, W, H, cells, fps: W * H > 2600 * 1440 ? 30 : 60 };
}

// a.sound: number of the stream that is heard, or -1 for all of them
async function sideBySide(a) {
  const seconds = (a.to - a.from) / 1000;
  if (seconds > 1805) throw new Error(T('One video for all can be up to {n} minutes long', { n: 30 }));
  const parts = [];
  for (const [i, s] of a.streams.entries()) for (const p of await plan({ ...a, streams: [s] })) parts.push({ ...p, i });
  const on = [...new Set(parts.map((p) => p.i))];
  if (on.length < 2) throw new Error(T('At least two streams must be on air at this moment'));
  const g = grid(on.length, a.stacked, a.height), free = fs.statfsSync(a.folder);
  if (free.bavail * free.bsize < (seconds * g.W * g.H * g.fps * 0.12) / 8) throw new Error(T('Not enough free space on this disk'));
  const heard = parts.map((p, k) => k).filter((k) => a.sound === -1 || parts[k].i === (on.includes(a.sound) ? a.sound : on[0]));
  const chain = [`color=black:s=${g.W}x${g.H}:r=${g.fps}:d=${seconds.toFixed(3)}[c0]`];
  parts.forEach((p, k) => {
    const c = g.cells[on.indexOf(p.i)];
    chain.push(`[${k}:v:0]setpts=PTS+${p.late.toFixed(3)}/TB,fps=${g.fps},scale=${g.w}:${g.h}:force_original_aspect_ratio=decrease,pad=${g.w}:${g.h}:-1:-1,setsar=1[v${k}]`, `[c${k}][v${k}]overlay=${c.x}:${c.y}:eof_action=pass[c${k + 1}]`);
  });
  for (const k of heard) chain.push(`[${k}:a:0]aresample=48000:async=1000:first_pts=0,aformat=channel_layouts=stereo,adelay=${Math.round(parts[k].late * 1000)}:all=1[a${k}]`);
  chain.push(`${heard.map((k) => `[a${k}]`).join('')}amix=inputs=${heard.length}:duration=longest:normalize=0,alimiter=limit=0.95,apad[a]`);
  const base = `${on.map((i) => a.streams[i].name).join(' + ')} ${a.label}`.replace(/[<>:"/\\|?*]/g, '.').slice(0, 150);
  let out = path.join(a.folder, base + '.mp4');
  for (let k = 2; fs.existsSync(out); k++) out = path.join(a.folder, `${base} (${k}).mp4`);
  const part = out + '.part';
  try {
    await ffmpeg(['-y', '-progress', 'pipe:1', ...parts.flatMap((p) => ['-ss', p.file.toFixed(3), '-t', p.seconds.toFixed(3), '-i', p.url]), '-filter_complex', chain.join(';'), '-map', `[c${parts.length}]`, '-map', '[a]', '-t', seconds.toFixed(3),
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '21', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-f', 'mp4', part], {
      calm: true,
      onLine: (t) => { const m = [...t.matchAll(/out_time_us=(\d+)/g)].pop(); if (m) emit({ target: 'main', event: 'sync-progress', payload: { share: Math.min(1, Number(m[1]) / 1e6 / seconds) } }); } });
    fs.renameSync(part, out);
  } finally { try { fs.rmSync(part, { force: true }); } catch (_) {} }
  return [path.basename(out)];
}

// ---------------------------------------------------------------- saving a clip

// Kick keeps each clip in one quality. Smaller ones are made here, when ffmpeg is on this device.
async function clipParts(slug) {
  const master = await kick.commands.resolve_clip_url({ slug });
  const okay = (u) => { const x = new URL(u); if (x.protocol !== 'https:' || !/(^|\.)(kick\.com|live-video\.net)$/.test(x.hostname)) throw new Error(T('Not found on Kick')); return x.href; };
  if (!/\.m3u8/.test(master)) return { levels: [], file: okay(master) };
  const text = await kick.request(okay(master), { text: true }), lines = text.split(/\r?\n/), levels = [];
  lines.forEach((l, i) => { if (l.startsWith('#EXT-X-STREAM-INF')) levels.push({ height: Number(l.match(/RESOLUTION=\d+x(\d+)/)?.[1] || 0), url: okay(new URL(lines.slice(i + 1).find((x) => x && x[0] !== '#'), master)) }); });
  if (!levels.length) levels.push({ height: 0, url: master });
  return { okay, levels: levels.sort((a, b) => b.height - a.height) };
}

async function clipQualities({ slug }) {
  const { levels } = await clipParts(slug), top = levels[0]?.height || 0, list = levels.length ? levels.map((l, i) => ({ height: l.height, original: i === 0 })) : [{ height: 0, original: true }];
  if (findFfmpeg() && levels.length) for (const h of [720, 480]) if (h < top && !list.some((x) => x.height === h)) list.push({ height: h, original: false });
  return { list };
}

async function clipDownload({ slug, name, height }, sender) {
  const { levels, file, okay } = await clipParts(slug), level = levels.find((l) => l.height === height) || levels[0], tool = findFfmpeg();
  const kind = file || tool ? 'mp4' : 'ts', shrink = tool && height && level.height !== height;
  const base = String(name || slug).replace(/[<>:"/\\|?*\x00-\x1f]/g, '_').replace(/\s+/g, ' ').slice(0, 120).replace(/[. ]+$/, '');
  const r = await dialog.showSaveDialog(BrowserWindow.fromWebContents(sender), { title: T('Download clip'), defaultPath: path.join(app.getPath('downloads'), `${base}.${kind}`), filters: [{ name: 'Video', extensions: [kind] }] });
  if (r.canceled || !r.filePath) return null;
  return saveClipTo(r.filePath, { file, level, okay, shrink, height, remux: kind === 'mp4' && !file });
}

async function saveClipTo(out, { file, level, okay, shrink, height, remux }) {
  const get = async (url, range) => { const x = await net.fetch(url, { headers: range ? { Range: range } : {}, signal: AbortSignal.timeout(120000) }); if (!x.ok) throw new Error(T('Kick answered with error {n}', { n: x.status })); return Buffer.from(await x.arrayBuffer()); };
  const part = out + '.part', made = out + '.new.mp4';
  try {
    if (file) fs.writeFileSync(part, await get(file));
    else {
      const jobs = [];
      let range = null, last = 0;
      for (const l of (await kick.request(level.url, { text: true })).split(/\r?\n/)) {
        const m = l.match(/^#EXT-X-BYTERANGE:(\d+)(?:@(\d+))?/);
        if (m) { const from = m[2] ? Number(m[2]) : last; last = from + Number(m[1]); range = `bytes=${from}-${last - 1}`; } else if (l && l[0] !== '#') { jobs.push([okay(new URL(l, level.url)), range]); range = null; }
      }
      if (!jobs.length) throw new Error(T('Not found on Kick'));
      const data = new Array(jobs.length);
      let next = 0;
      await Promise.all([0, 1, 2, 3].map(async () => { while (next < jobs.length) { const i = next++; data[i] = await get(...jobs[i]); } }));
      fs.writeFileSync(part, Buffer.concat(data));
    }
    if (remux) {
      await ffmpeg(['-y', '-i', part, '-map', '0:v:0', '-map', '0:a:0?', ...(shrink ? ['-vf', `scale=-2:${Number(height)}`, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', '-c:a', 'copy'] : ['-c', 'copy']), '-bsf:a', 'aac_adtstoasc', '-movflags', '+faststart', '-f', 'mp4', made]);
      fs.renameSync(made, out);
    } else fs.renameSync(part, out);
    return path.basename(out);
  } finally { for (const f of [part, made]) try { fs.rmSync(f, { force: true }); } catch (_) {} }
}

const cancel = async () => { for (const p of running) { p.cancelled = true; p.kill(); } return null; };

module.exports = {
  saveClipTo, clipParts, findFfmpeg, ffmpeg,
  commands: { sync_sessions: sessions, sync_shared: shared, with_whom: withWhom, together_now: pairsNow, sync_open: open, sync_remember: remember, sync_recent: recent, sync_forget: forget, sync_align: align, sync_choose_folder: chooseFolder, sync_estimate: estimate, sync_download: download, sync_side_by_side: sideBySide, sync_cancel: cancel, clip_qualities: clipQualities, clip_download: clipDownload },
  start(o) { port = o.port; emit = o.emitEvent; },
  stop: cancel,
};
