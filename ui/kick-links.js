// Desktop only: opening Kick links, the notice about two followed channels together, and moving follows and settings to or from the TV.
import { T } from './strings.js';
import { el, esc } from './kick-allchat.js';
import { readLink, newPairs, pack, take } from './kick-find.js';
import { toolBox } from './kick-tools.js';

const isOn = (k) => localStorage.getItem(k) !== 'off';
export const OPTIONS = [
  ['rafiq_pairs', 'Tell me when two I follow are live together', 'When the title of one names the other', true],
  ['rafiq_mention', 'Notices when someone mentions me', 'A notice of Windows, when your name is written in the chat while another window is in front', true],
  ['rafiq_copied', 'Offer to open a Kick link I copied', 'When you come back to Streamlign after copying it'],
];
const BOOKMARK = "javascript:location.href='streamlign:'+location.href";

// a question at the bottom of the window that goes away by itself
let shown;
function offer(text, button, run) {
  shown?.remove();
  const b = (shown = el(`<div class="kf-offer" role="status"><span dir="auto">${esc(text)}</span><button type="button" class="btn primary">${esc(button)}</button><button type="button" class="kf-x" aria-label="${esc(T('Close'))}">✕</button></div>`));
  const [yes, no] = b.querySelectorAll('button');
  yes.onclick = () => { b.remove(); run(); };
  no.onclick = () => b.remove();
  document.body.append(b);
  setTimeout(() => b.remove(), 15000);
}

let app;
export async function openLink(url) {
  const l = readLink(url);
  if (!l) return app.showToast(T('Not found on Kick'));
  try {
    if (l.kind === 'room') return await app.joinRoom(l.code);
    if (l.kind === 'together') return await app.watchTogether(l.streams, l.at);
    if (l.kind === 'channel') return await app.openByLogin(l.login, l.login);
    if (l.kind === 'clip') { const c = await app.invoke('clip_info', { slug: l.id }); return c ? await app.openClip(c) : app.showToast(T('Not found on Kick')); }
    const page = await app.invoke('fetch_channel_videos_page', { login: l.login }).catch(() => null);
    await app.openVod(page?.videos?.find((v) => v.id === l.id) || { id: `https://kick.com/${l.login}/videos/${l.id}`, title: l.login, channel_login: l.login, length_seconds: 0 });
  } catch (e) { const why = String(e?.message || e).replace(/^Error invoking remote method '[^']+': (\w*Error: )?/, ''); app.showToast(/404/.test(why) ? T('Not found on Kick') : why); }
}

const watchBoth = (p) => app.multi({ label: p.streams.map((s) => s.name).join(' + '), channel_logins: p.streams.map((s) => s.login) });

let asking = false;
// quiet: only on the page, without a notice of Windows
export async function lookForPairs(live, quiet) {
  if (asking || !app || !isOn('rafiq_pairs')) return;
  asking = true;
  try {
    for (const p of await newPairs(app.invoke, live)) {
      const text = T('{a} and {b} are live together', { a: p.streams[0].name, b: p.streams[1].name });
      if (!quiet) app.invoke('send_windows_notification', { title: text, body: p.game || '', open: p.streams.map((s) => s.login) }).catch(() => {});
      offer(text, T('Watch both'), () => watchBoth(p));
    }
  } finally { asking = false; }
}

let last = '';
async function copied() {
  if (!isOn('rafiq_copied')) return;
  const url = await app.invoke('copied_link').catch(() => null);
  if (!url || url === last) return;
  last = url;
  const l = readLink(url);
  if (l) offer(`${T('Open the Kick link you copied?')} ${l.login || ''}`, T('Open'), () => openLink(url));
}

export function start(rafiq, listen) {
  app = rafiq;
  listen('kick-open', (e) => { const p = e?.payload || {}; if (p.url) openLink(p.url); else if (p.logins?.length > 1) app.multi({ label: p.logins.join(' + '), channel_logins: p.logins }); else if (p.logins?.length) app.openByLogin(p.logins[0], p.logins[0]); });
  app.invoke('opened_with').then((url) => url && openLink(url)).catch(() => {});
  addEventListener('focus', copied);
}

// ---- the rows in the settings

export const rows = (row, bell, link) => OPTIONS.map(([k, name, about, note]) => row(note ? bell : link, note ? 'tone-amber' : 'tone-accent', esc(T(name)), esc(T(about)), `<button class="switch ${isOn(k) ? 'on' : ''}" data-kf="${k}" aria-label="${esc(T(name))}"></button>`, k)).join('')
  + row(link, 'tone-green', esc(T('A button in your browser')), esc(T('Copy this, make it the address of a new bookmark, then press that bookmark on any Kick page.')), `<button class="btn secondary small" data-kf="bookmark">${esc(T('Copy'))}</button>`, 'kf_bookmark')
  + row(link, 'tone-purple', esc(T('Move follows and settings to or from the TV')), esc(T('Nothing is removed on either side.')), `<button class="btn secondary small" data-kf="move">${esc(T('Open'))}</button>`, 'kf_move')
  + row(link, 'tone-green', esc(T('Tool for saving videos (ffmpeg)')), esc(T('Joins, cuts and shrinks videos and clips.')), '<span data-kf="tool"></span>', 'kf_tool');

export function wire(pane, after) {
  pane.querySelectorAll('[data-kf]').forEach((b) => {
    if (b.dataset.kf === 'tool') {
      const ready = () => { b.textContent = `✓ ${T('Ready')}`; };
      app.invoke('tool_state').then((s) => (s.have ? ready() : b.append(toolBox(app.invoke, ready)))).catch(() => {});
      return;
    }
    b.onclick = () => {
      const k = b.dataset.kf;
      if (k === 'bookmark') { app.invoke('copy_to_clipboard', { text: BOOKMARK }); app.showToast(T('Copied')); }
      else if (k === 'move') moveDialog(after);
      else { localStorage.setItem(k, b.classList.contains('on') ? 'off' : 'on'); b.classList.toggle('on'); }
    };
  });
}

function moveDialog(after) {
  const d = el(`<div class="kf-over"><form class="kf-box" role="dialog" aria-modal="true" aria-label="${esc(T('Move follows and settings to or from the TV'))}"><h2>${esc(T('Move follows and settings to or from the TV'))}</h2>
    <p>${esc(T('On the TV open Settings and choose the same entry: it shows a code. Both must be in the same home network.'))}</p>
    <input class="sy-input" dir="ltr" spellcheck="false" autocomplete="off" maxlength="20" placeholder="XXXX-XXXX-XXXX" aria-label="${esc(T('Code from the TV'))}">
    <div class="kf-go"><button type="button" class="btn primary" data-way="send">${esc(T('Send to the TV'))}</button><button type="button" class="btn secondary" data-way="bring">${esc(T('Bring from the TV'))}</button><button type="button" class="btn secondary" data-way="">${esc(T('Close'))}</button></div><p class="kf-say" role="status"></p></form></div>`);
  const input = d.querySelector('input'), say = d.querySelector('.kf-say'), keys = [...d.querySelectorAll('[data-way]')], from = document.activeElement;
  const shut = () => { d.remove(); from?.focus?.(); };
  const run = async (way) => {
    keys.forEach((b) => { b.disabled = Boolean(b.dataset.way); });
    say.textContent = T('Loading…');
    try {
      const code = input.value;
      const n = way === 'send' ? (await app.invoke('transfer_visit', { code, data: await pack(app.invoke) })).added : await take(app.invoke, await app.invoke('transfer_visit', { code }));
      if (way === 'bring') await after();
      say.textContent = `${T('Done')} · ${T('{n} channels added', { n: n || 0 })}`;
    } catch (e) { say.textContent = String(e?.message || e).replace(/^Error invoking remote method '[^']+': (Error: )?/, ''); }
    keys.forEach((b) => { b.disabled = false; });
  };
  keys.forEach((b) => { b.onclick = () => (b.dataset.way ? run(b.dataset.way) : shut()); });
  d.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Escape') shut(); };
  d.querySelector('form').onsubmit = (e) => e.preventDefault();
  document.body.append(d);
  input.focus();
}
// the same rows for the search in the settings
export const entries = () => [...OPTIONS.map(([k, name, about]) => [k, T(name), T(about)]), ['kf_bookmark', T('A button in your browser'), ''], ['kf_move', T('Move follows and settings to or from the TV'), ''], ['kf_tool', T('Tool for saving videos (ffmpeg)'), 'ffmpeg']];
