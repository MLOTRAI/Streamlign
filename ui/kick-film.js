// Desktop only: saving a part of several streams, as files or as one video, and the video of the best moments.
import { rafiq } from './app.js';
import { T } from './strings.js';
import { COLORS, esc, el, chatLine } from './kick-allchat.js';
import { toolBox } from './kick-tools.js';
import { clock, seconds, live, plain } from './kick-sync.js';

const { invoke } = rafiq;
const LONGEST = { side: 30, stack: 30, tall: 5 };

// ---- the choices that both dialogs share

function choices(p, first) {
  const many = p.decks.length > 1, heights = [...new Set(p.decks.flatMap((d) => d.segs[0].heights))].sort((a, b) => b - a);
  const field = (name, inside, k) => `<label data-k="${k}">${esc(name)}${inside}</label>`, select = (o) => `<select class="pro-select small">${o.map(([v, n]) => `<option value="${esc(v)}">${esc(n)}</option>`).join('')}</select>`;
  const box = el(`<div class="kv-fields">
    ${field(T('Save as'), select([...(first ? [['', T('One file for each stream')]] : []), ['side', T('One video, side by side')], ['stack', T('One video, one above the other')], ['tall', T('One video, upright for phones')]]), 'shape')}
    <div class="kv-row" data-k="views"><span>${esc(T('Streams'))}</span><span>${p.decks.map((d, i) => `<label class="kv-view" style="--c:${COLORS[i]}"><input type="checkbox" checked value="${i}"><bdi>${esc(d.info.name)}</bdi></label>`).join('')}</span></div>
    ${field(T('Quality'), select(heights.map((h) => [h, `${h}p`])), 'height')}
    ${field(T('Sound'), select([...p.decks.map((d, i) => [i, d.info.name]), [-1, T('All sounds')]]), 'sound')}
    ${field(T('Chat'), select([['all', T('All chats merged')], ...(many ? p.decks.map((d, i) => [i, T('Chat of {name}', { name: d.info.name })]) : []), ['none', T('No chat')]]), 'chat')}
    ${field(T('Folder'), `<span class="sy-where"><bdi>${esc(T('Not chosen yet'))}</bdi><button type="button" class="btn secondary">${esc(T('Choose'))}</button></span>`, 'folder')}</div>`);
  const part = (k) => box.querySelector(`[data-k="${k}"]`), of = (k) => part(k).querySelector('select');
  const me = {
    box, folder: null, change: () => {},
    get shape() { return of('shape').value; },
    get height() { return Number(of('height').value); },
    get views() { return me.shape ? [...part('views').querySelectorAll('input:checked')].map((x) => p.decks[x.value]) : p.decks; },
    get chat() { const v = of('chat').value; return me.shape !== 'tall' || v === 'none' ? [] : me.views.filter((d) => v === 'all' || String(d.i) === v); },
    get wantsChat() { return me.shape === 'tall' && of('chat').value !== 'none'; },
    // streams on the common clock, as the maker wants them
    get streams() { return me.views.map((d) => ({ name: d.info.name, segs: d.segs.map((s) => ({ ...s, wall: s.wall - d.adjust, length: live(s) })) })); },
    get sound() { const v = Number(of('sound').value); return v < 0 ? -1 : Math.max(0, me.views.findIndex((d) => d.i === v)); },
  };
  const show = () => {
    part('views').hidden = !many || !me.shape;
    part('sound').hidden = !me.shape || !many;
    part('chat').hidden = part('height').hidden = false;
    part('chat').hidden = me.shape !== 'tall';
    part('height').hidden = me.shape === 'tall';
    part('shape').hidden = false;
    me.change();
  };
  box.addEventListener('change', show);
  of('sound').value = String(p.ear);
  part('folder').querySelector('button').onclick = async () => { const f = await invoke('sync_choose_folder'); if (f) { me.folder = f; part('folder').querySelector('bdi').textContent = f; } };
  me.start = show;
  return me;
}

// Names and chat are drawn here, then the video is made. ranges: [{from, to}] on the common clock.
async function make(p, c, ranges, label, tell) {
  const views = c.views, shape = c.shape, chats = c.chat, chat = c.wantsChat && chats.length > 0, film = shape === 'tall' ? await invoke('film_open') : null;
  const ask = { film, ranges, streams: c.streams, shape, height: c.height, sound: c.sound, chat, folder: c.folder, label };
  let handed = false;
  try {
    if (film) {
      const g = await invoke('video_shape', { n: views.length, shape, height: c.height, chat });
      await invoke('film_frame', { film, part: 'names', at: 0, bytes: await names(views, g) });
      if (chat) tell(T('Drawing the chat…'), 0);
      if (chat) for (const [k, r] of ranges.entries()) await drawChat({ film, part: k, ...r, decks: chats, tagged: chats.length > 1, size: g.chat, stopped: tell.stopped, tell: (x) => tell(T('Drawing the chat…'), (k + x) / ranges.length) });
    }
    if (tell.stopped()) throw new Error(T('Cancel'));
    tell(T('Making the video…'), 0);
    handed = true;
    return await invoke('sync_make_video', ask);
  } finally { if (film && !handed) invoke('film_drop', { film }); }
}

const png = async (canvas) => new Uint8Array(await (await new Promise((ok) => canvas.toBlob(ok, 'image/png'))).arrayBuffer());

function names(views, g) {
  const canvas = Object.assign(document.createElement('canvas'), { width: g.W, height: g.H }), x = canvas.getContext('2d');
  x.font = '600 30px "Segoe UI", sans-serif';
  x.textBaseline = 'middle';
  views.forEach((d, i) => {
    const { x: X, y: Y } = g.cells[i], w = x.measureText(d.info.name).width;
    x.fillStyle = 'rgba(8,10,12,.72)';
    x.beginPath(); x.roundRect(X + 16, Y + 16, w + 58, 48, 12); x.fill();
    x.fillStyle = COLORS[d.i];
    x.beginPath(); x.arc(X + 36, Y + 40, 7, 0, 7); x.fill();
    x.fillStyle = '#fff';
    x.fillText(d.info.name, X + 54, Y + 41);
  });
  return png(canvas);
}

// ---- the chat as pictures

const STYLE = `*{box-sizing:border-box;margin:0}.f{width:100%;height:100%;background:#0e1113;color:#f1f4f5;font:31px/1.42 "Segoe UI","Segoe UI Emoji",sans-serif;display:flex;flex-direction:column;justify-content:flex-end;overflow:hidden;padding:14px 26px}
.f>div{flex:none;padding:4px 0;overflow-wrap:anywhere}.sy-emote{height:1.5em;vertical-align:middle}.sy-badge{height:1em;vertical-align:-.12em;margin-inline-end:6px}.kc-re,.kc-note{display:none}a{color:inherit;text-decoration:none}
.sy-from{font:600 .74em "Segoe UI",sans-serif;color:#0b0d0e;background:var(--c);border:0;border-radius:8px;padding:2px 10px;margin-inline-end:10px;vertical-align:.1em}.sy-notice{border-inline-start:5px solid #53fc18;padding-inline-start:12px!important}`;
const kept = new Map();       // address of a picture -> the same, small and as text

async function small(urls) {
  const need = [...new Set(urls)].filter((u) => !kept.has(u));
  // one slow picture does not hold up the others; what does not come is written as text
  await Promise.all(Array.from({ length: Math.ceil(need.length / 12) }, async (_, n) => {
    const some = need.slice(n * 12, n * 12 + 12), got = await invoke('chat_pictures', { urls: some }).catch(() => []);
    await Promise.all(some.map(async (u, k) => {
      if (!got[k]) { kept.set(u, ''); return; }
      const img = new Image();
      img.src = got[k];
      try {
        await img.decode();
        const h = 52, w = Math.max(1, Math.round((h * (img.naturalWidth || h)) / (img.naturalHeight || h))), c = Object.assign(document.createElement('canvas'), { width: w, height: h });
        c.getContext('2d').drawImage(img, 0, 0, w, h);
        kept.set(u, c.toDataURL('image/png'));
      } catch (_) { kept.set(u, ''); }
    }));
  }));
}

async function linesOf(d, from, to, tagged) {
  const assets = await invoke('fetch_channel_chat_assets', { channel_login: d.info.login }).catch(() => null), out = [], seen = new Set();
  for (const seg of d.segs) {
    const start = seg.wall - d.adjust, a = Math.max(from - 40000, start), b = Math.min(to, start + live(seg) * 1000);
    if (b <= a) continue;
    let next = { offset_secs: seg.file + (a - start) / 1000 };
    while (next) {
      const j = await invoke('fetch_vod_comments', { video_id: seg.id, ...next });
      let late = false;
      for (const m of j.comments) {
        const at = start + m.offset_ms - seg.file * 1000;
        if (at >= b) { late = true; break; }
        if (at >= a && !m.removed && !seen.has(m.id)) { seen.add(m.id); out.push({ at, row: chatLine(m, assets, tagged ? { name: d.info.name, color: COLORS[d.i] } : null) }); }
      }
      next = late || !j.has_next_page || Number(j.next_cursor) > b + d.adjust + 60000 ? null : { cursor: j.next_cursor };
    }
  }
  return out;
}

async function drawChat({ film, part, from, to, decks, tagged, size, tell, stopped }) {
  const lines = (await Promise.all(decks.map((d) => linesOf(d, from, to, tagged)))).flat().sort((x, y) => x.at - y.at);
  await small(lines.flatMap(({ row }) => [...row.querySelectorAll('img')].map((i) => i.src)));
  for (const l of lines) {
    l.row.hidden = false;
    l.row.querySelectorAll('img').forEach((i) => { const s = kept.get(i.src); if (s) i.src = s; else i.replaceWith(i.className === 'sy-emote' ? i.alt : ''); });
    l.text = new XMLSerializer().serializeToString(l.row);
  }
  const canvas = Object.assign(document.createElement('canvas'), { width: size.w, height: size.h }), g = canvas.getContext('2d');
  const STEP = 250;
  let shown = -1;
  for (let t = from; t < to; t += STEP) {
    if (stopped()) throw new Error(T('Cancel'));
    let n = shown < 0 ? 0 : shown;
    while (n < lines.length && lines[n].at <= t) n++;
    if (n === shown) continue;
    shown = n;
    const img = new Image();
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${size.w}" height="${size.h}"><foreignObject width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml" style="height:100%"><style>${STYLE}</style><div class="f">${lines.slice(Math.max(0, n - 34), n).map((l) => l.text).join('')}</div></div></foreignObject></svg>`)}`;
    await img.decode();
    g.drawImage(img, 0, 0);
    await invoke('film_frame', { film, part, at: (t - from) / 1000, bytes: await png(canvas) });
    tell((t - from) / (to - from));
  }
}

// ---- working: button, bar and what is said

function worker(p, body, c) {
  const info = body.querySelector('.sy-info'), bar = body.querySelector('progress'), go = body.querySelector('.btn.primary.kv-go'), name = go.textContent;
  const w = { busy: false, stop: false, say: (t) => { info.textContent = t; } };
  const tell = (text, share) => { if (text) info.textContent = text; bar.value = share; };
  tell.stopped = () => w.stop;
  p.progress = (x) => { bar.value = x.share; };
  w.end = () => { p.progress = null; if (w.busy) { w.stop = true; invoke('sync_cancel'); } };
  w.run = async (job) => {
    if (w.busy) { w.stop = true; invoke('sync_cancel'); return; }
    if (!c.folder) { w.say(T('Choose a folder first')); return; }
    if (c.shape && !c.views.length) { w.say(T('Choose at least one')); return; }
    w.busy = true;
    w.stop = false;
    go.textContent = T('Cancel');
    bar.hidden = false;
    bar.value = 0;
    try { w.say(T('Finished: {files}', { files: (await job(tell)).join(', ') })); } catch (x) { w.say(plain(x)); }
    w.busy = false;
    bar.hidden = true;
    go.textContent = name;
  };
  return w;
}

// ---- a part of all streams

export function saveDialog(p) {
  const now = (p.T - p.start) / 1000, end = (p.end - p.start) / 1000;
  const body = el(`<form class="sy-form"><label>${esc(T('From'))}<input class="sy-input" dir="ltr" value="${clock(now)}"></label><label>${esc(T('To'))}<input class="sy-input" dir="ltr" value="${clock(Math.min(now + 600, end))}"></label>
    <p class="sy-info"></p><progress max="1" value="0" hidden></progress><button class="btn primary kv-go">${esc(T('Download'))}</button></form>`);
  const c = choices(p, true), [a, b] = body.querySelectorAll('input'), info = body.querySelector('.sy-info');
  info.before(c.box);
  if (p.decks.length < 2) c.box.querySelector('[data-k="shape"] option[value="stack"]').remove();
  const w = worker(p, body, c);
  let turn = 0, own = false;
  const range = () => { const x = seconds(a.value), y = seconds(b.value); return x == null || y == null || y <= x || y > end + 2 ? null : { from: p.start + x * 1000, to: p.start + y * 1000 }; };
  const check = async () => {
    const r = range(), mine = ++turn, shape = c.shape;
    if (w.busy) return;
    if (!r) return w.say(T('Write a valid start and end, such as 1:30'));
    if (shape) return w.say((r.to - r.from) / 1000 > LONGEST[shape] * 60 + 5 ? T('One video for all can be up to {n} minutes long', { n: LONGEST[shape] }) : T('The video is made on this device, so it can take a few minutes.'));
    const e = await invoke('sync_estimate', { ...r, streams: c.streams, height: c.height }).catch((x) => ({ error: plain(x) }));
    if (mine === turn && !w.busy) w.say(e.error || T('{n} files, about {size} GB', { n: e.parts.length, size: (e.bytes / 1e9).toFixed(2) }));
  };
  // a video for phones is short, so a minute is offered until the person writes an end
  c.change = () => { if (!own && seconds(a.value) != null) b.value = clock(Math.min(seconds(a.value) + (c.shape === 'tall' ? 60 : 600), end)); check(); };
  [a, b].forEach((x) => { x.onkeydown = (e) => e.stopPropagation(); x.oninput = () => { own = true; check(); }; });
  body.onsubmit = (e) => {
    e.preventDefault();
    const r = range();
    if (!r && !w.busy) return check();
    const label = r && `${new Date(r.from).toISOString().slice(0, 10)} ${a.value}`;
    w.run((tell) => (c.shape ? make(p, c, [r], label, tell) : (w.say(T('Downloading…')), invoke('sync_download', { ...r, streams: c.streams, height: c.height, folder: c.folder, label }))));
  };
  body.prepend(toolBox(invoke, check));
  p.dialog(T('Download a clip of every stream'), body, false, w.end);
  c.start();
}

// ---- the best moments of all streams in one video

export async function filmDialog(p) {
  const body = el(`<form class="sy-form"><p class="sy-dim kv-read">${esc(T('Reading the chats…'))}</p></form>`);
  let w;
  p.dialog(T('Video of the best moments'), body, false, () => w?.end());
  let list;
  try {
    const timer = setInterval(() => { const r = body.querySelector('.kv-read'); if (r && p.note) r.textContent = p.note; }, 400);
    try { await p.readMoments(); } finally { clearInterval(timer); }
    const own = await Promise.all(p.decks.map(async (d) => (await Promise.all([...new Set(d.segs.map((s) => s.id))].map((id) => invoke('chat_peaks', { video_id: id })))).flatMap((r) => r.peaks.map((x) => ({ at: x.wall - d.adjust, times: x.times, levels: p.decks.map((q) => (q === d ? x.times : null)) })))));
    list = p.moments.map((m) => ({ ...m, pick: true }));
    const together = (at) => p.decks.filter((d) => d.at(at).seg).length > 1;
    for (const m of own.flat().sort((x, y) => y.times - x.times)) if (list.length < 14 && together(m.at) && list.every((x) => Math.abs(x.at - m.at) > 61000)) list.push({ ...m, pick: list.filter((x) => x.pick).length < 5 });
    list = list.filter((m) => m.at >= p.start && m.at < p.end - 20000).sort((x, y) => x.at - y.at);
  } catch (e) { if (body.isConnected) body.firstElementChild.textContent = plain(e); return; }
  if (!body.isConnected) return;
  if (!list.length) { body.firstElementChild.textContent = T('No clear peaks in this chat'); return; }
  body.innerHTML = `<div class="kv-list">${list.map((m, i) => `<div class="kv-moment"><label><input type="checkbox" value="${i}" ${m.pick ? 'checked' : ''}><span class="sy-shots">${p.shots(m.at)}</span></label><button type="button" title="${esc(T('Go'))}"><bdi>${clock((m.at - p.start) / 1000)}</bdi></button><span class="kv-who">${m.levels.map((x, k) => (x ? `<bdi style="color:${COLORS[k]}">${esc(p.decks[k].info.name)} ×${x}</bdi>` : '')).join('')}</span></div>`).join('')}</div>
    <label>${esc(T('Length of each moment'))}<select class="pro-select small">${[15, 20, 30, 45, 60].map((n) => `<option value="${n}" ${n === 30 ? 'selected' : ''}>${esc(T('{n} s', { n }))}</option>`).join('')}</select></label>
    <p class="sy-info"></p><progress max="1" value="0" hidden></progress><button class="btn primary kv-go">${esc(T('Make the video'))}</button>`;
  const c = choices(p, false), info = body.querySelector('.sy-info'), long = body.querySelector('select');
  info.before(c.box);
  w = worker(p, body, c);
  body.querySelectorAll('.kv-moment button').forEach((b, i) => { b.onclick = () => { if (p.from && list[i].at < p.from) p.from = null; p.seek(list[i].at); }; });
  const ranges = () => [...body.querySelectorAll('.kv-list input:checked')].map((x) => list[x.value].at).map((at) => ({ from: at, to: Math.min(p.end - 2000, at + long.value * 1000) }));
  c.change = () => { if (w.busy) return; const s = ranges().reduce((n, r) => n + (r.to - r.from) / 1000, 0); w.say(s ? `${T('Total length: {time}', { time: clock(s) })} · ${T('The video is made on this device, so it can take a few minutes.')}` : T('Choose at least one')); };
  body.querySelector('.kv-list').onchange = long.onchange = c.change;
  body.onsubmit = (e) => { e.preventDefault(); const r = ranges(); if (!r.length && !w.busy) return c.change(); w.run((tell) => make(p, c, r, `${new Date(p.first).toISOString().slice(0, 10)} ${T('Best moments')}`, tell)); };
  body.prepend(toolBox(invoke));
  c.start();
}
