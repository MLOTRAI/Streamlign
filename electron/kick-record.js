// Saves a live stream while it is watched. Kick lets people keep recordings of their own channel only,
// so of other channels no more than a clip is kept.
const fs = require('node:fs');
const path = require('node:path');
const { app, net, shell } = require('electron');
const kick = require('./kick');
const { findFfmpeg, ffmpeg } = require('./kick-sync');
const { T } = require('../ui/strings.js');

const CLIP = 180;
const jobs = new Map(), finished = new Map();

const folder = () => { const f = path.join(app.getPath('videos'), 'Streamlign'); fs.mkdirSync(f, { recursive: true }); return f; };
const okay = (u) => { if (u.protocol !== 'https:' || !/(^|\.)(kick\.com|live-video\.net)$/.test(u.hostname)) throw new Error(T('Not found on Kick')); return u.href; };

async function get(url) {
  const r = await net.fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(T('Kick answered with error {n}', { n: r.status }));
  return Buffer.from(await r.arrayBuffer());
}

// Pieces of a live playlist, each with its number in the stream.
function pieces(text, base) {
  let n = Number(text.match(/#EXT-X-MEDIA-SEQUENCE:(\d+)/)?.[1] || 0), secs = 0;
  const out = [], head = text.match(/#EXT-X-MAP:URI="([^"]+)"/)?.[1];
  for (const l of text.split(/\r?\n/)) {
    if (l.startsWith('#EXTINF:')) secs = parseFloat(l.slice(8)) || 0;
    else if (l && l[0] !== '#') { out.push({ n: n++, secs, url: okay(new URL(l, base)) }); secs = 0; }
  }
  return { out, head: head ? okay(new URL(head, base)) : '', ended: text.includes('#EXT-X-ENDLIST') };
}

async function start({ login, height }) {
  if (jobs.has(login)) return null;
  const c = await kick.channel(login, 0);
  if (!c.playback_url) throw new Error(T('This stream has ended'));
  const lines = (await kick.request(c.playback_url, { text: true })).split(/\r?\n/), levels = [];
  lines.forEach((l, i) => { if (l.startsWith('#EXT-X-STREAM-INF')) levels.push({ height: Number(l.match(/RESOLUTION=\d+x(\d+)/)?.[1] || 0), url: okay(new URL(lines.slice(i + 1).find((x) => x && x[0] !== '#'), c.playback_url)) }); });
  levels.sort((a, b) => b.height - a.height);
  const level = (height && levels.find((l) => l.height <= height)) || levels[0];
  if (!level) throw new Error(T('This stream has ended'));
  const d = new Date(), two = (n) => String(n).padStart(2, '0');
  const name = `${c.slug} ${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}.${two(d.getMinutes())}.${two(d.getSeconds())}`;
  const own = kick.accounts().some((a) => a.login.toLowerCase() === login.toLowerCase());
  const j = { login, level, seconds: 0, limit: own ? 0 : CLIP, stop: false, asked: Date.now(), base: path.join(folder(), name) };
  jobs.set(login, j);
  finished.delete(login);
  j.done = run(j);
  return { limit: j.limit };
}

async function run(j) {
  let file = '', last = -1, misses = 0, error = '';
  try {
    while (!j.stop) {
      const began = Date.now();
      if (began - j.asked > 90000) break;               // the viewer left this stream
      try {
        const p = pieces(await kick.request(j.level.url, { text: true }), j.level.url);
        if (!file) { file = `${j.base}.${p.head ? 'fmp4' : 'ts'}`; fs.writeFileSync(file, p.head ? await get(p.head) : ''); }
        // the first time only the newest piece: the recording begins where the viewer is
        for (const x of last < 0 ? p.out.slice(-1) : p.out.filter((y) => y.n > last)) {
          fs.appendFileSync(file, await get(x.url));
          last = x.n;
          misses = 0;
          j.seconds += x.secs;
          if (j.stop || (j.limit && j.seconds >= j.limit)) { j.stop = true; break; }
        }
        if (p.ended) break;
      } catch (e) { if (e.code === 'ENOSPC' || e.code === 'EACCES' || ++misses > 12) { error = e.message; break; } }
      if (!j.stop) await new Promise((ok) => { j.wake = ok; setTimeout(ok, Math.max(300, 1500 - (Date.now() - began))); });
    }
    if (j.seconds && findFfmpeg() && !j.quit) {
      const out = `${j.base}.mp4`;
      try { await ffmpeg(['-y', '-fflags', '+genpts', '-i', file, '-map', '0:v:0', '-map', '0:a:0?', '-c', 'copy', '-movflags', '+faststart', out]); fs.rmSync(file, { force: true }); file = out; } catch (_) { fs.rmSync(out, { force: true }); }
    }
  } catch (e) { error = e.message; }
  if (!j.seconds && file) { fs.rmSync(file, { force: true }); file = ''; }
  jobs.delete(j.login);
  finished.set(j.login, { file: file ? path.basename(file) : '', error });
  return file;
}

async function stop({ login }) { const j = jobs.get(login); if (!j) return null; j.stop = true; j.wake?.(); return j.done; }

module.exports = {
  commands: {
    record_start: start, record_stop: stop,
    // an end is told once
    async record_state({ login }) {
      const j = jobs.get(login), end = finished.get(login);
      if (j) { j.asked = Date.now(); return { on: true, saving: j.stop, seconds: Math.round(j.seconds), limit: j.limit }; }
      finished.delete(login);
      return { on: false, ...end };
    },
    // a picture of the player, beside the other pictures
    async picture_save({ name, data }) {
      const dir = path.join(app.getPath('pictures'), 'Streamlign'), base = path.basename(String(name)).replace(/[\\/:*?"<>|]/g, ' ').slice(0, 120) || 'Streamlign';
      await fs.promises.mkdir(dir, { recursive: true });
      for (let i = 0; i < 50; i++) {
        const file = `${base}${i ? ` (${i + 1})` : ''}.png`;
        try { await fs.promises.writeFile(path.join(dir, file), Buffer.from(String(data), 'base64'), { flag: 'wx' }); return file; } catch (e) { if (e.code !== 'EEXIST') throw e; }
      }
      return null;
    },
    record_folder: async () => { await shell.openPath(folder()); return null; },
  },
  stop() { for (const j of jobs.values()) { j.quit = j.stop = true; j.wake?.(); } },
};
