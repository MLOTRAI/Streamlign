import { T } from './strings.js';
import { merged, squeeze, noteMark, link, speak, hush, choicesPanel, strike, CHOICES, REMOVED } from './kick-chat.js';
// Chats of every stream on screen: how one line looks, and the merged live view used by the multi-view.

export const COLORS = ['#35b558', '#4f8fe0', '#d3913a', '#b06cd0', '#d85c6c', '#3bb3b3'];
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };

// ---- search and text size, the same for every list on screen

let search = '';
export const pageDir = () => document.documentElement.dir || 'ltr';
const plainly = (s) => String(s || '').toLowerCase().replace(/[\u064b-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
const sizeNow = () => Math.max(11, Math.min(22, Number(localStorage.getItem('rafiq_chat_size')) || 13.5));
const useSize = (n) => { localStorage.setItem('rafiq_chat_size', n); document.documentElement.style.setProperty('--sy-chat-size', `${n}px`); toEnd(); };
const toEnd = () => document.querySelectorAll('.sy-msgs').forEach((b) => { if (b._stick) b.scrollTop = b.scrollHeight; });

export function chatTools() {
  search = '';
  const t = el(`<div class="ac-tools"><input type="search" class="sy-input" placeholder="${T('Search chat')}" aria-label="${T('Search chat')}"><button type="button" title="${T('Smaller text')}" aria-label="${T('Smaller text')}">A−</button><button type="button" title="${T('Larger text')}" aria-label="${T('Larger text')}">A+</button><button type="button" title="${T('Chat options')}" aria-label="${T('Chat options')}">⚙</button></div>`);
  const [less, more, own] = t.querySelectorAll('button');
  t.querySelector('input').oninput = (e) => {
    search = plainly(e.target.value.trim());
    document.querySelectorAll('.sy-msgs > div').forEach((r) => { r.hidden = r._words === undefined ? Boolean(search) : !r._words.includes(search); });
    toEnd();
  };
  less.onclick = () => useSize(Math.max(11, sizeNow() - 1.5));
  more.onclick = () => useSize(Math.min(22, sizeNow() + 1.5));
  own.onclick = () => { const open = t.querySelector('.kc-choices'); if (open) open.remove(); else t.append(choicesPanel('kx-row', [...CHOICES, REMOVED])); };
  useSize(sizeNow());
  return t;
}

export function chatLine(m, assets, from) {
  const row = drawLine(m, assets, from);
  row._msg = m;
  if (m.removed) strike(row, m.removed);
  row._words = plainly(`${m.sender_display} ${m.text} ${m.notice_header || ''}`);
  row.hidden = !row._words.includes(search);
  if (from?.pick) { const b = row.querySelector('.sy-from'); b.onclick = from.pick; b.title = T('Listen to {name}', { name: from.name }); }
  return row;
}

// The words of a message with its emotes as pictures.
export function wordsOf(m, assets) {
  const chars = [...m.text], marks = new Map((m.twitch_emotes || []).map((x) => [x.start, x]));
  const picture = (url, name) => `<img class="sy-emote" src="${esc(url)}" alt="${esc(name)}" title="${esc(name)}">`;
  let html = '', plain = '';
  const flush = () => {
    html += plain.split(/(\s+)/).map((w) => { const e = assets?.emotes?.[w]; return e && e.provider !== 'Twitch' ? picture(e.url, w) : link(w) || esc(squeeze(w)); }).join('');
    plain = '';
  };
  for (let i = 0; i < chars.length; i++) {
    const e = marks.get(i);
    if (e) { flush(); html += picture(`https://files.kick.com/emotes/${encodeURIComponent(e.id)}/fullsize`, chars.slice(i, e.end + 1).join('')); i = e.end; } else plain += chars[i];
  }
  flush();
  return html;
}

function drawLine(m, assets, from) {
  const html = wordsOf(m, assets);
  const tag = from ? `<button type="button" class="sy-from" style="--c:${from.color}"><bdi>${esc(from.name)}</bdi></button>` : '';
  if (m.is_notice) return el(`<div dir="auto" class="sy-notice">${tag}<b>${esc(m.notice_header)}</b> ${html}</div>`);
  const badges = (m.badge_pairs || []).map(([k, v]) => (v.startsWith('https://') ? v : assets?.badges?.[`${k}/${v}`]?.image_url)).filter(Boolean).map((u) => `<img class="sy-badge" src="${esc(u)}" alt="">`).join('');
  const reply = m.reply_parent_user ? `<small class="kc-re" dir="auto" title="${esc(m.reply_parent_msg_body)}">↪ <bdi>${esc(m.reply_parent_user)}</bdi>: ${esc(m.reply_parent_msg_body)}</small>` : '';
  return el(`<div dir="auto">${reply}${tag}${badges}<b class="kc-name" style="color:rgb(${m.color_rgb.map(Number).join(',')})"><bdi>${esc(m.sender_display)}</bdi></b>${noteMark(m.sender_login)}: ${html}</div>`);
}

// Adds a line where its time belongs: pages and streams do not arrive in order.
export function place(box, row, time) {
  row._time = time;
  let before = null;
  for (let r = box.lastElementChild; r && r._time > time; r = r.previousElementSibling) before = r;
  if (merged(before ? before.previousElementSibling : box.lastElementChild, row, time)) return;
  box.insertBefore(row, before);
}

// A message list that stays at the newest line, also when pictures load late, until the person scrolls up.
export function messageBox(box) {
  box._stick = true;
  let top = 0;
  const down = el(`<button type="button" class="ac-new" hidden>↓ ${T('Newest messages')}</button>`);
  const end = () => { box._stick = true; box.scrollTop = box.scrollHeight; down.hidden = true; };
  down.onclick = end;
  box.addEventListener('scroll', () => {
    // only moving up lets go of the end: growing lists and late pictures also leave a distance
    if (box.scrollHeight - box.scrollTop - box.clientHeight < 60) box._stick = true;
    else if (box.scrollTop < top - 2) box._stick = false;
    top = box.scrollTop;
    if (!down.isConnected) box.after(down);
    down.hidden = box._stick;
  }, { passive: true });
  new ResizeObserver(() => { if (box._stick) end(); }).observe(box);
  box.addEventListener('load', () => { if (box._stick) box.scrollTop = box.scrollHeight; }, true);
  return box;
}

// ---- layouts in which every stream has its own chat on the picture wall

export const WITH_CHATS = [['under', 'Chat under each video'], ['sides', 'Videos in the middle, chats at the sides'], ['beside', 'Chat beside each video']];
const icon = (d) => `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">${d}</svg>`;
export const LAYOUT_ICONS = {
  grid: icon('<rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/>'),
  big: icon('<rect x="3" y="4" width="12" height="16" rx="1"/><rect x="17" y="4" width="4" height="7" rx="1"/><rect x="17" y="13" width="4" height="7" rx="1"/>'),
  one: icon('<rect x="3" y="4" width="18" height="16" rx="1"/>'),
  under: icon('<rect x="3" y="3" width="8" height="7" rx="1"/><rect x="13" y="3" width="8" height="7" rx="1"/><path d="M4 14h6M4 17h6M4 20h4M14 14h6M14 17h6M14 20h4"/>'),
  sides: icon('<rect x="8" y="3" width="8" height="8" rx="1"/><rect x="8" y="13" width="8" height="8" rx="1"/><path d="M2.500 5h3M2.500 9h3M2.500 13h3M2.500 17h3M18.500 5h3M18.500 9h3M18.500 13h3M18.500 17h3"/>'),
  beside: icon('<rect x="3" y="3" width="11" height="8" rx="1"/><rect x="3" y="13" width="11" height="8" rx="1"/><path d="M17 5h4M17 8h4M17 15h4M17 18h4"/>'),
};

// Places of n videos and their n chats on a wall of W by H.
export function placeWithChats(kind, n, W, H, gap = 4) {
  const videos = [], chats = [], AR = 16 / 9, tidy = (r) => ({ x: r.x, y: r.y, w: Math.max(40, r.w - gap), h: Math.max(40, r.h - gap) });
  if (kind === 'under') {
    const cols = n <= 3 ? n : Math.ceil(n / 2), rows = Math.ceil(n / cols), w = W / cols, h = H / rows;
    for (let i = 0; i < n; i++) {
      const r = Math.floor(i / cols), last = r === rows - 1 && n % cols ? n % cols : cols, x = (W - w * last) / 2 + (i % cols) * w, vh = Math.min(w / AR, h * 0.64), vw = vh * AR;
      videos.push({ x: x + (w - vw) / 2, y: r * h, w: vw, h: vh });
      chats.push({ x, y: r * h + vh, w, h: h - vh });
    }
  } else if (kind === 'sides') {
    const cols = n > 3 ? 2 : 1, rows = Math.ceil(n / cols), side = Math.max(Math.min(210, W * 0.26), (W - (H / rows) * AR * cols) / 2), w = (W - 2 * side) / cols, h = Math.min(H / rows, w / AR), top = (H - h * rows) / 2;
    const right = Math.ceil(n / 2), left = n - right;
    for (let i = 0; i < n; i++) {
      const r = Math.floor(i / cols), last = r === rows - 1 && n % cols ? n % cols : cols;
      videos.push({ x: side + ((cols - last) * w) / 2 + (cols === 1 ? 0 : (last - 1 - (i % cols)) * w), y: top + r * h, w, h });
      const first = i % 2 === 0, on = first === (pageDir() === 'rtl'), count = first ? right : left, k = Math.floor(i / 2);           // first chat on the right, second on the left
      chats.push({ x: on ? W - side : 0, y: (H / count) * k, w: side, h: H / count });
    }
  } else {
    const cols = n > 3 ? 2 : 1, rows = Math.ceil(n / cols), w = W / cols, h = H / rows, vw = Math.min(h * AR, w * 0.7), vh = vw / AR;
    for (let i = 0; i < n; i++) {
      const x = (cols - 1 - (i % cols)) * w, y = Math.floor(i / cols) * h;
      videos.push({ x: x + w - vw, y: y + (h - vh) / 2, w: vw, h: vh });
      chats.push({ x, y, w: w - vw, h });
    }
  }
  return { videos: videos.map(tidy), chats: chats.map(tidy) };
}

export const putAt = (node, r) => Object.assign(node.style, { left: `${Math.round(r.x)}px`, top: `${Math.round(r.y)}px`, width: `${Math.round(r.w)}px`, height: `${Math.round(r.h)}px` });

// Old lines go only while the list follows the newest one, so nothing moves under a person who is reading.
export function trim(box) {
  const most = box._stick ? 300 : 1500;
  while (box.childElementCount > most) box.firstElementChild.remove();
}

export class AllLive {
  constructor(host, invoke, session) {
    Object.assign(this, { host, invoke, session, sources: [], assets: {}, off: new Set(), waiting: [] });
    this.root = el('<div class="ac-root"><div class="ac-bar"></div><div class="ac-body"></div><div class="ac-note"></div></div>');
    this.bar = this.root.querySelector('.ac-bar');
    this.bar.after(chatTools());
    this.body = this.root.querySelector('.ac-body');
    this.split = localStorage.getItem('rafiq_allchat_split') === '1';
    host.append(this.root);
    this.timer = setInterval(() => this.flush(), 150);
  }

  // Puts each chat on the given wall, beside its video, instead of in the panel. `null` returns them to the panel.
  spread(wall, send) {
    const again = wall !== this.wall || (wall && !this.parts?.every((p) => p.isConnected));
    this.wall = wall;
    this.send = send;
    if (again) this.draw();
  }

  // actions: writeTo(source) chooses where messages go, listen(source) moves the sound
  set(sources, writeTo, actions = {}) {
    this.actions = actions;
    const note = this.root.querySelector('.ac-note');
    note.innerHTML = `<span>${T('Write to:')}</span>`;
    sources.forEach((s, i) => {
      const on = s.name === writeTo;
      const b = el(`<button type="button" class="ac-chip${on ? '' : ' quiet'}" style="--c:${COLORS[i % COLORS.length]}" aria-pressed="${on}"><bdi>${esc(s.name)}</bdi></button>`);
      b.onclick = () => { if (!on) actions.writeTo?.(s); };
      note.append(b);
    });
    const same = sources.map((s) => s.login).join() === this.sources.map((s) => s.login).join();
    if (same) return;
    this.sources = sources.map((s, i) => ({ ...s, color: COLORS[i % COLORS.length] }));
    const on = new Set(this.sources.map((s) => s.login));
    for (const x of Object.keys(this.assets)) if (!on.has(x)) delete this.assets[x];
    this.kept = (this.kept || []).filter((m) => on.has(m.login));
    this.draw();
    this.invoke('all_chat_open', { session: this.session, logins: this.sources.map((s) => s.login) }).catch(() => {});
  }

  draw() {
    this.bar.innerHTML = '';
    const mode = el(`<button type="button" class="ac-mode">${this.split ? T('Merge into one list') : T('Separate')}</button>`);
    mode.onclick = () => { this.split = !this.split; localStorage.setItem('rafiq_allchat_split', this.split ? '1' : '0'); this.draw(); };
    for (const s of this.sources) {
      const b = el(`<button type="button" class="ac-chip${this.off.has(s.login) ? ' off' : ''}" style="--c:${s.color}" aria-pressed="${!this.off.has(s.login)}" title="${T('Show or hide the chat of {name}', { name: esc(s.name) })}"><bdi>${esc(s.name)}</bdi></button>`);
      b.onclick = () => { if (!this.off.delete(s.login)) this.off.add(s.login); this.draw(); };
      this.bar.append(b);
    }
    this.bar.append(mode);
    if (this.overPanel) {
      const o = el(`<button type="button" class="ac-mode">${T('Chat over the video')}</button>`);
      o.onclick = () => { const open = this.root.querySelector('.ac-over'); if (open) open.remove(); else { const p = this.overPanel(); p.classList.add('ac-over'); this.bar.after(p); } };
      this.bar.append(o);
    }
    this.body.innerHTML = '';
    this.boxes = {};
    this.parts?.forEach((p) => p.remove());
    this.parts = [];
    if (this.wall) this.onWall();
    else this.inPanel();
    this.waiting = [...(this.kept || [])];
    this.kept = [];
    this.flush();
  }

  onWall() {
    for (const s of this.sources) {
      const c = el(`<section class="ac-part ac-wall" dir="${pageDir()}" style="--c:${s.color}"><h4><button type="button" class="sy-from" style="--c:${s.color}" title="${T('Listen to {name}', { name: esc(s.name) })}"><bdi>${esc(s.name)}</bdi></button></h4><div class="sy-msgs"></div></section>`);
      c.querySelector('h4 button').onclick = () => this.actions.listen?.(s);
      this.boxes[s.login] = messageBox(c.querySelector('.sy-msgs'));
      if (this.send) {
        const f = el(`<form class="ac-write"><input class="sy-input" maxlength="500" placeholder="${T('Write in the chat of {name}', { name: esc(s.name) })}" aria-label="${T('Write in the chat of {name}', { name: esc(s.name) })}"></form>`), input = f.firstElementChild;
        input.onkeydown = (e) => e.stopPropagation();
        f.onsubmit = async (e) => { e.preventDefault(); const text = input.value.trim(); if (text && await this.send(s, text)) input.value = ''; };
        c.append(f);
      }
      this.parts.push(c);
      this.wall.append(c);
    }
  }

  inPanel() {
    const shown = this.sources.filter((s) => !this.off.has(s.login));
    if (this.split) for (const s of shown) {
      const c = el(`<section class="ac-part" style="--c:${s.color}"><h4><button type="button" class="sy-from" style="--c:${s.color}" title="${T('Listen to {name}', { name: esc(s.name) })}"><bdi>${esc(s.name)}</bdi></button></h4><div class="sy-msgs"></div></section>`);
      c.querySelector('h4 button').onclick = () => this.actions.listen?.(s);
      this.body.append(c);
      this.boxes[s.login] = messageBox(c.querySelector('.sy-msgs'));
    } else {
      const box = messageBox(el('<div class="sy-msgs"></div>'));
      this.body.append(box);
      for (const s of shown) this.boxes[s.login] = box;
    }
  }

  on({ from, kind, data }) {
    if (!this.sources.some((s) => s.login === from)) return;
    const mine = (this.assets[from] ??= {});
    if (kind === 'EmotesLoaded') mine.emotes = data;
    else if (kind === 'BadgesLoaded') mine.badges = data;
    else if (kind === 'Message') this.waiting.push({ login: from, m: data });
    else if (kind === 'DeleteMessage') this.drop((x) => x.login === from && x.m.id === data.msg_id, 'deleted');
    else if (kind === 'ClearUser') this.drop((x) => x.login === from && x.m.sender_login === data.login, data.duration_secs ? 'timeout' : 'banned');
    else if (kind === 'ClearChatAll') this.drop((x) => x.login === from, 'deleted');
  }

  // Messages wait this long: the picture was wound back.
  setDelay(ms) {
    this.delay = ms;
    const edge = Date.now() - ms, back = (this.kept || []).filter((x) => x.m.timestamp_ms > edge), away = new Set(back);
    this.kept = (this.kept || []).filter((x) => !away.has(x));
    for (const box of new Set(Object.values(this.boxes || {}))) for (const r of [...box.children]) if (away.has(r._item)) r.remove();
    this.waiting = [...back, ...this.waiting].map((x) => ({ ...x, old: false }));
    this.over?.clear();
  }

  // They stay in the lists, marked. Over the picture they leave.
  drop(test, why) {
    this.over?.drop(test);
    for (const x of [...this.waiting, ...(this.kept || [])]) if (test(x) && !x.m.is_notice) x.m.removed ||= why;
    for (const box of new Set(Object.values(this.boxes || {}))) for (const r of box.children) if (r._item && test(r._item) && !r._item.m.is_notice) strike(r, why);
  }

  flush() {
    if (!this.waiting.length) return;
    const boxes = new Set(Object.values(this.boxes)), stick = new Map([...boxes].map((b) => [b, b._stick]));
    const edge = Date.now() - (this.delay || 0), now = this.delay ? this.waiting.filter((x) => x.m.timestamp_ms <= edge) : this.waiting;
    this.waiting = this.delay ? this.waiting.filter((x) => x.m.timestamp_ms > edge) : [];
    for (const x of now) {
      this.kept.push(x);
      if (this.over?.box && !x.old && (this.over.shown === 'list' || edge - x.m.timestamp_ms < 8000)) this.over.add(x.m, this.assets[x.login], this.sources.length > 1 ? this.sources.find((q) => q.login === x.login) : null);
      if (!x.old && edge - x.m.timestamp_ms < 8000) { speak(x.m); if (!x.m.is_historical) this.onNew?.(x.m, this.sources.find((q) => q.login === x.login) || { login: x.login, name: x.login }); }
      x.old = true;
      const box = this.boxes[x.login], s = this.sources.find((q) => q.login === x.login);
      if (!box) continue;
      const row = chatLine(x.m, this.assets[x.login], this.split || this.wall ? null : { ...s, pick: this.actions.listen && (() => this.actions.listen(s)) });
      row._item = x;
      place(box, row, x.m.timestamp_ms);
    }
    this.kept.splice(0, Math.max(0, this.kept.length - 400));
    for (const b of boxes) { trim(b); if (stick.get(b)) b.scrollTop = b.scrollHeight; }
  }

  close() {
    clearInterval(this.timer);
    hush();
    this.over?.close();
    this.parts?.forEach((p) => p.remove());
    this.root.remove();
    this.invoke('all_chat_open', { session: this.session, logins: [] }).catch(() => {});
  }
}
