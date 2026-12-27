// Chat extras for every list of messages, on Windows and on the TV: merged repeats, still emotes, reading aloud,
// private notes, translation, link previews, ready messages, and searching the chat of a recording.
import { T, getLang } from './strings.js';
import { el, esc } from './kick-allchat.js';

const read = (k, first) => { try { return JSON.parse(localStorage.getItem(k)) || first; } catch (_) { return first; } };
const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));
let invoke = async () => null;

// ---- choices

export const CHOICES = [['still', 'Stop emote movement'], ['merge', 'Merge repeated messages'], ['aloud', 'Read messages aloud']];
export const REMOVED = ['removed', 'Show removed messages'];
export const opt = (k) => ({ merge: true, removed: true, ...read('rafiq_chat_opts', {}) })[k] === true;
export function setOpt(k, on) {
  write('rafiq_chat_opts', { ...read('rafiq_chat_opts', {}), [k]: on });
  if (k === 'still') document.querySelectorAll('.sy-emote, .chat-emote').forEach(on ? freeze : (c) => c._moving && c.replaceWith(c._moving));
  if (k === 'aloud' && !on) hush();
  if (k === 'removed') hideRemoved();
}
export function choicesPanel(row = 'kx-row', which = CHOICES) {
  const box = el('<div class="kc-choices"></div>');
  for (const [k, name] of which) {
    const b = el(`<button type="button" class="${row}"><span>${esc(T(name))}</span><small></small></button>`), draw = () => { b.lastElementChild.textContent = T(opt(k) ? 'On' : 'Off'); b.setAttribute('aria-pressed', opt(k)); };
    b.onclick = (e) => { e.stopPropagation(); setOpt(k, !opt(k)); draw(); };
    draw();
    box.append(b);
  }
  return box;
}

// ---- still emotes: the first picture of each, drawn once

function freeze(img) {
  if (img.tagName !== 'IMG' || !img.complete || !img.naturalWidth) return;
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  c.getContext('2d').drawImage(img, 0, 0);
  c.className = img.className;
  c.title = img.title;
  Object.assign(c.dataset, img.dataset);
  c.setAttribute('role', 'img');
  c.setAttribute('aria-label', img.alt);
  c._moving = img;
  img.replaceWith(c);
}

// ---- someone writes to the viewer

const pattern = (names) => new RegExp(`@(?:${names.map((n) => n.replace(/[^\p{L}\p{N}_-]/gu, '.')).join('|')})(?![\\p{L}\\p{N}_-])`, 'iu');
let whose = '', mine = null;
// The name in a message is written as the person writes it, the address of the channel may differ: a_b and a-b.
export function namesMe(m, account) {
  const names = [account?.login, account?.display_name].filter(Boolean).map((n) => n.toLowerCase());
  if (!names.length || names.includes((m.sender_login || '').toLowerCase())) return false;
  if (whose !== names.join()) { whose = names.join(); mine = pattern(names); }
  return mine.test(m.text || '') || names.includes((m.reply_parent_user || '').toLowerCase());
}
const told = new Set();
let quiet = 0;
// A notice of Windows, only while another window is in front.
export function noticeMention(m, channel) {
  if (localStorage.getItem('rafiq_mention') === 'off' || window.Device || told.has(m.id)) return;
  told.add(m.id);
  if (told.size > 500) told.delete(told.values().next().value);
  if ((!document.hidden && document.hasFocus()) || Date.now() < quiet) return;
  quiet = Date.now() + 5000;
  invoke('send_windows_notification', { title: T('{name} mentioned you in the chat of {channel}', { name: m.sender_display, channel }), body: m.text }).catch(() => {});
}

// ---- repeats

// Messages a moderator removed stay, struck through, unless the person does not want to see them.
const hideRemoved = () => document.documentElement.classList.toggle('no-removed', !opt('removed'));
hideRemoved();
export const whyRemoved = (why) => T(why === 'banned' ? 'Banned' : why === 'timeout' ? 'Timed out' : 'Message deleted');
export function strike(row, why) {
  if (!row || row.querySelector('.kc-gone')) return;
  row.classList.add('sy-removed');
  row.append(el(`<small class="kc-gone">${esc(whyRemoved(why))}</small>`));
}
const same = (m) => String(m.text || '').toLowerCase().replace(/\s+/g, ' ').trim();
export const squeeze = (w) => (w.length > 14 && opt('merge') ? w.replace(/(.)\1{11,}/gu, (x, c) => `${c.repeat(8)}…`) : w);
// True when the line before says the same: that one is counted up instead.
export function merged(before, row, time) {
  const m = row._msg;
  if (!m || m.is_notice || m.removed || before?._msg?.removed || !before?._msg || before._msg.is_notice || !opt('merge') || Math.abs(time - before._time) > 15000 || !same(m) || same(before._msg) !== same(m)) return false;
  const ids = (before._ids ??= new Set([before._msg.id]));
  ids.add(m.id);
  let n = before.querySelector('.kc-times');
  if (!n) before.append(n = el('<span class="kc-times" dir="ltr"></span>'));
  n.textContent = `×${ids.size}`;
  return true;
}

// ---- reading aloud. In a fast chat most messages are left out, so the voice stays close to the present.

let busy = 0;
const tongue = (s) => (/[\u0600-\u06ff]/.test(s) ? 'ar' : /[\u3040-\u30ff]/.test(s) ? 'ja' : /[\u4e00-\u9fff]/.test(s) ? 'zh' : /[\u0400-\u04ff]/.test(s) ? 'ru' : /^(ar|ja|zh|ru)/.test(getLang()) ? 'en' : getLang());
export function speak(m) {
  if (!opt('aloud') || m.is_notice || m.removed || document.hidden || !document.documentElement.clientWidth) return;
  const chars = [...(m.text || '')];
  for (const e of m.twitch_emotes || []) for (let i = e.start; i <= e.end; i++) chars[i] = ' ';
  const text = chars.join('').replace(/https?:\/\/\S+/g, ' ').replace(/(.)\1{3,}/gu, '$1$1').replace(/\s+/g, ' ').trim().slice(0, 160), now = Date.now();
  if (!/[\p{L}\p{N}]/u.test(text) || busy - now > 6000) return;
  busy = Math.max(busy, now) + 900 + text.length * 75;
  const lang = tongue(text);
  if (window.Device?.speak) { window.Device.speak(text, lang); return; }
  const all = speechSynthesis.getVoices(), voice = all.find((v) => v.lang.toLowerCase().startsWith(lang.toLowerCase().slice(0, 2)));
  if (all.length && !voice && /^(ar|ja|zh|ru)/.test(lang)) return;         // no voice here can read these letters
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  if (voice) u.voice = voice;
  speechSynthesis.speak(u);
}
export function hush() { busy = 0; if (window.Device?.speak) window.Device.speak('', ''); else window.speechSynthesis?.cancel(); }

// ---- private notes about people

const notes = () => read('rafiq_notes', {});
export const noteMark = (login) => { const n = notes()[String(login || '').toLowerCase()]; return n ? `<span class="kc-note" title="${esc(n)}">✎</span>` : ''; };
function setNote(login, text) {
  const k = String(login).toLowerCase(), all = notes();
  if (text.trim()) all[k] = text.trim().slice(0, 500); else delete all[k];
  write('rafiq_notes', all);
  for (const r of document.querySelectorAll('.sy-msgs > div, #chatMessages > .chat-row')) {
    if (String((r._msg || r._chatMsg)?.sender_login || '').toLowerCase() !== k) continue;
    r.querySelector('.kc-note')?.remove();
    r.querySelector('.chat-user, .kc-name')?.insertAdjacentHTML('afterend', noteMark(k));
  }
}
export function noteField(login, name) {
  const f = el(`<label class="kc-field"><span>${esc(T('Note about {name}', { name }))}</span><textarea rows="2" maxlength="500" placeholder="${esc(T('Only you see it. It stays on this device.'))}"></textarea></label>`), t = f.lastElementChild;
  t.value = notes()[String(login).toLowerCase()] || '';
  t.oninput = () => setNote(login, t.value);
  t.onkeydown = (e) => e.stopPropagation();
  return f;
}

// ---- translation of one message, when asked for

export async function translate(row, m) {
  const old = row.querySelector('.kc-tr');
  if (old) { old.remove(); return; }
  const line = el(`<div class="kc-tr" dir="auto" title="${esc(T('Translated by MyMemory'))}">…</div>`);
  row.append(line);
  try { line.textContent = await invoke('translate_text', { text: m.text, emotes: m.twitch_emotes, to: getLang() }); } catch (e) { line.textContent = String(e?.message || e).replace(/^Error invoking remote method '[^']+': (Error: )?/, ''); }
}

// ---- what can be done with a line in the merged and synced lists

function openLine(row) {
  const old = document.querySelector('.kc-bar'), mine = old?.parentElement === row;
  old?.remove();
  if (mine || !row._msg || row._msg.is_notice) return;
  const m = row._msg, bar = el('<div class="kc-bar"></div>');
  const key = (name, run) => { const b = el(`<button type="button">${esc(name)}</button>`); b.onclick = run; bar.append(b); };
  key(T('Translate'), () => { bar.remove(); translate(row, m); });
  key(T('Note about {name}', { name: m.sender_display }), (e) => { e.currentTarget.remove(); const f = noteField(m.sender_login, m.sender_display); bar.append(f); f.lastElementChild.focus(); });
  row.append(bar);
}

// ---- where a link leads

export const link = (w) => (/^https?:\/\/[^\s<>]+$/i.test(w) && !window.Device ? `<a class="chat-link" href="${esc(w)}" data-ext-url="${esc(w)}">${esc(w)}</a>` : '');
let over = null, tip = null;
async function preview(a) {
  let host;
  try { host = new URL(a.dataset.extUrl).hostname; } catch (_) { return; }
  const box = el(`<div class="kc-link"><b dir="ltr">${esc(host)}</b><small>${esc(T('Opens in your browser'))}</small></div>`), put = () => {
    const r = a.getBoundingClientRect(), up = r.top > box.offsetHeight + 12;
    box.style.left = `${Math.max(8, Math.min(innerWidth - box.offsetWidth - 8, r.left))}px`;
    box.style.top = `${up ? r.top - box.offsetHeight - 6 : r.bottom + 6}px`;
  };
  tip = box;
  document.body.append(box);
  put();
  const info = await invoke('link_info', { url: a.dataset.extUrl }).catch(() => null);
  if (!info || !box.isConnected) return;
  box.prepend(el(`<div>${info.picture ? `<img src="${esc(info.picture)}" alt="">` : ''}<strong dir="auto">${esc(info.title)}</strong>${info.by ? `<span dir="auto">${esc(info.by)}</span>` : ''}</div>`));
  box.querySelector('img')?.addEventListener('load', put);
  put();
}

// ---- messages kept ready. host: { write(text), now() }

export function quickPanel(host, done) {
  const box = el('<div class="kc-quick"></div>'), list = () => read('rafiq_quick', []);
  const draw = () => {
    box.innerHTML = '';
    list().forEach((text, i) => {
      const r = el(`<div><button type="button" class="kx-row" dir="auto">${esc(text)}</button><button type="button" class="kx-row" aria-label="${esc(T('Remove'))}" title="${esc(T('Remove'))}">✕</button></div>`), [use, off] = r.children;
      use.onclick = () => { host.write(text); done(); };
      off.onclick = (e) => { e.stopPropagation(); write('rafiq_quick', list().filter((_, k) => k !== i)); draw(); };
      box.append(r);
    });
    const f = el(`<form><input class="sy-input" maxlength="300" placeholder="${esc(T('Add a ready message'))}" aria-label="${esc(T('Add a ready message'))}"><button class="kx-row">＋</button></form>`), i = f.firstElementChild;
    if (!list().length) i.value = host.now();
    i.onkeydown = (e) => e.stopPropagation();
    f.onsubmit = (e) => { e.preventDefault(); e.stopPropagation(); const t = i.value.trim(); if (t && !list().includes(t)) write('rafiq_quick', [...list(), t].slice(-40)); draw(); box.querySelector('input').focus(); };
    box.append(f);
  };
  draw();
  return box;
}

// ---- searching the chat of recordings. host: { parts: [{ id, name, from }], clock(part, file), go(part, file) }

export function searchPanel(host) {
  const box = el(`<div class="kc-search"><input type="search" class="sy-input" placeholder="${esc(T('Word or name'))}" aria-label="${esc(T('Word or name'))}"><div class="kc-ways"><button type="button" class="kx-row">${esc(T('Search before'))}</button><button type="button" class="kx-row">${esc(T('Search after'))}</button></div><small>${esc(T('It starts at the present moment. An hour of chat takes about 4 minutes.'))}</small><div class="pk-list"></div></div>`);
  const [input, ways, line, out] = box.children, [back, ahead] = ways.children, names = [back.textContent, ahead.textContent];
  let turn = 0;
  const stop = () => { turn++; back.textContent = names[0]; ahead.textContent = names[1]; };
  const run = async (dir, key) => {
    const running = key.textContent === T('Stop'), query = input.value.trim(), seen = new Set();
    stop();
    if (running || query.length < 2) { if (!running) input.focus(); return; }
    const mine = ++turn, at = host.parts.map((p) => ({ p, file: p.from() }));
    key.textContent = T('Stop');
    out.innerHTML = '';
    line.textContent = T('Nothing found yet');
    try {
      while (at.some((x) => !x.end) && seen.size < 200) for (const x of at) {
        if (x.end) continue;
        const r = await invoke('chat_search', { video_id: x.p.id, query, file: x.file, wall: x.wall, dir });
        if (mine !== turn) return;
        if (!box.isConnected) { stop(); return; }
        for (const m of r.found) {
          if (seen.has(m.id)) continue;
          seen.add(m.id);
          const b = el(`<button type="button" class="pk-one kc-hit"><b dir="ltr">${esc(host.clock(x.p, m.file))}</b><p dir="auto"><strong>${esc(m.name)}</strong> ${esc(m.text)}</p>${x.p.name ? `<bdi>${esc(x.p.name)}</bdi>` : ''}</button>`);
          b.onclick = () => host.go(x.p, Math.max(0, m.file - 3));
          out.append(b);
        }
        x.wall = r.wall;
        x.end = r.end;
        line.textContent = `${T('Searched up to {time}', { time: host.clock(x.p, r.file) })} · ${seen.size}`;
      }
    } catch (e) { if (mine === turn) line.textContent = String(e?.message || e).replace(/^Error invoking remote method '[^']+': (Error: )?/, ''); }
    if (mine === turn) stop();
  };
  back.onclick = (e) => { e.stopPropagation(); run(-1, back); };
  ahead.onclick = (e) => { e.stopPropagation(); run(1, ahead); };
  if (!window.Device) input.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Enter') run(1, ahead); };
  return box;
}

export function start(ask) {
  invoke = ask;
  document.addEventListener('load', (e) => { if (e.target.matches?.('.sy-emote, .chat-emote') && opt('still')) freeze(e.target); }, true);
  if (window.Device) return;
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('.sy-msgs a.chat-link');
    if (a) { e.preventDefault(); invoke('open_external_url', { url: a.dataset.extUrl }).catch(() => {}); return; }
    const row = e.target.closest?.('.sy-msgs > div');
    if (row && !e.target.closest('button, .kc-bar, .kc-tr') && !String(getSelection())) openLine(row);
  });
  document.addEventListener('mouseover', (e) => {
    const a = e.target.closest?.('a.chat-link');
    if (a === over) return;
    over = a;
    tip?.remove();
    if (a) setTimeout(() => { if (over === a && a.isConnected) preview(a); }, 350);
  });
}
