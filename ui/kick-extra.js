// Used by the synced player, the multi-view, the ordinary player and the TV app:
// what is remembered for each channel, and the chat shown over the picture (as a list, or flowing across it).
import { T } from './strings.js';
import { el, esc, messageBox, place, trim, chatLine, pageDir, wordsOf } from './kick-allchat.js';

const read = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (_) { return {}; } };

// ---- picture height and loudness of each channel

export const pref = (login) => read('rafiq_channel_prefs')[String(login).toLowerCase()] || {};
export function setPref(login, change) {
  const all = read('rafiq_channel_prefs'), k = String(login).toLowerCase(), now = { ...all[k], ...change };
  delete all[k];                      // last used at the end
  all[k] = now;
  for (const old of Object.keys(all).slice(0, -300)) delete all[old];
  localStorage.setItem('rafiq_channel_prefs', JSON.stringify(all));
}

// The level to use for a wished height: that one, else the next smaller one. -1 lets the player choose.
export function levelFor(levels, height) {
  if (!height || !levels?.length || height > (window.__most?.(true) ?? Infinity)) return -1;
  const fits = levels.map((l, i) => [l.height, i]).filter(([h]) => h <= height).sort((a, b) => b[0] - a[0]);
  return fits.length ? fits[0][1] : lowest(levels);
}
export const lowest = (levels) => levels.reduce((best, l, i) => (l.bitrate < levels[best].bitrate ? i : best), 0);

// ---- chat over the picture

const FIRST = { mode: 'off', size: 2, speed: 2, clear: 3, area: 2 };
export const overSettings = () => ({ ...FIRST, ...read('rafiq_over_chat') });
const saveOver = (s) => { localStorage.setItem('rafiq_over_chat', JSON.stringify(s)); all.forEach((o) => o.apply()); };
const all = new Set();

export class OverChat {
  // list: false where the page has its own list over the picture
  constructor(host, { list = true, onMode } = {}) {
    Object.assign(this, { host, list, onMode, lanes: [], still: false });
    all.add(this);
    this.apply(true);
  }

  get mode() { const { mode } = overSettings(); return mode === 'list' && !this.list ? 'off' : mode; }

  apply(first) {
    const s = overSettings(), mode = this.mode;
    if (mode !== this.shown) {
      this.shown = mode;
      this.box?.remove();
      this.box = null;
      this.lanes = [];
      if (mode === 'list') this.box = messageBox(el(`<div class="oc-list sy-msgs" dir="${pageDir()}"></div>`));
      else if (mode === 'flow') { this.box = el('<div class="oc-flow" dir="ltr" aria-hidden="true"></div>'); this.box._flow = (row) => this.fly(row); }
      if (this.box) this.host.append(this.box);
      if (!first) this.onMode?.();
    }
    if (!this.box) return;
    this.box.style.setProperty('--oc-size', [0, 0.85, 1.15, 1.6][s.size]);
    this.box.style.opacity = [0, 0.45, 0.7, 1][s.clear];
    this.lanes = [];
  }

  // One message, from a list that has no clock of its own.
  add(m, assets, from) {
    if (!this.box) return;
    const row = chatLine(m, assets, from);
    row.hidden = false;
    row._item = { login: from?.login, m };
    if (this.shown === 'flow') this.fly(row); else { place(this.box, row, m.timestamp_ms); trim(this.box); this.box.scrollTop = this.box.scrollHeight; }
  }

  // All move equally fast, so a line that is free at the edge stays free. With no free line the message is left out.
  fly(row) {
    if (this.still || document.hidden) return;
    const box = this.box, s = overSettings(), W = box.clientWidth, H = box.clientHeight * [0, 0.25, 0.5, 1][s.area];
    if (!W || box.childElementCount > 70) return;
    row.classList.add('oc-one');
    row.hidden = false;
    box.append(row);
    const w = row.offsetWidth, h = row.offsetHeight + 2, now = performance.now(), v = W / ([0, 14, 9, 6][s.speed] * 1000);
    let lane = 0;
    while ((this.lanes[lane] || 0) > now) lane++;
    if ((lane + 1) * h > Math.max(h, H)) { row.remove(); return; }
    this.lanes[lane] = now + (w + 40) / v;
    row.style.top = `${lane * h + 6}px`;
    // the beginning of a sentence comes first: from the right, and from the left in languages written that way
    const right = pageDir() === 'rtl';
    const a = row.animate([{ transform: `translateX(${right ? -w : W}px)` }, { transform: `translateX(${right ? W : -w}px)` }], { duration: (W + w) / v, fill: 'both' });
    a.onfinish = () => row.remove();
  }

  hold(on) {
    if (on === this.still) return;
    this.still = on;
    if (this.shown === 'flow') { for (const a of this.box.getAnimations({ subtree: true })) if (on) a.pause(); else a.play(); this.lanes = []; }
  }

  drop(test) { for (const r of [...(this.box?.children || [])]) if (r._item && test(r._item)) r.remove(); }

  clear() { if (this.box) this.box.innerHTML = ''; this.lanes = []; }

  close() { all.delete(this); this.box?.remove(); this.box = null; }
}

// The choices for it, as rows of buttons: they work with a mouse and with a remote control.
export function overPanel({ list = true } = {}) {
  const box = el('<div class="oc-panel"></div>');
  const draw = () => {
    const s = overSettings(), at = document.activeElement?.dataset?.oc;
    box.innerHTML = '';
    const row = (key, name, choices) => {
      const r = el(`<div class="oc-row"><span>${esc(name)}</span><div></div></div>`);
      for (const [id, label] of choices) {
        const b = el(`<button type="button" data-oc="${key}:${id}" class="${s[key] === id ? 'on' : ''}" aria-pressed="${s[key] === id}">${esc(label)}</button>`);
        b.onclick = () => { saveOver({ ...overSettings(), [key]: id }); draw(); box.querySelector(`[data-oc="${key}:${id}"]`)?.focus({ preventScroll: true }); };
        r.lastElementChild.append(b);
      }
      box.append(r);
    };
    row('mode', T('Show'), [['off', T('Off')], ...(list ? [['list', T('List')]] : []), ['flow', T('Flowing')]]);
    if (s.mode === 'off' || (s.mode === 'list' && !list)) return;
    row('size', T('Text size'), [[1, T('Small')], [2, T('Medium')], [3, T('Large')]]);
    row('clear', T('Opacity'), [[1, '45%'], [2, '70%'], [3, '100%']]);
    if (s.mode === 'flow') {
      row('speed', T('Speed'), [[1, T('Slow')], [2, T('Normal')], [3, T('Fast')]]);
      row('area', T('Area'), [[1, T('Top quarter')], [2, T('Top half')], [3, T('Whole picture')]]);
    }
    if (at) box.querySelector(`[data-oc="${at}"]`)?.focus({ preventScroll: true });
  };
  draw();
  return box;
}

// ---- moments in which the chat was busiest

// While the chat is read: how far it is, in the given line of text.
export async function readPeaks(invoke, ids, line) {
  const text = line.textContent, timer = setInterval(async () => { const s = await invoke('chat_peaks_share', { ids }).catch(() => 0); if (line.isConnected) line.textContent = `${text} ${Math.round(s * 100)}%`; else clearInterval(timer); }, 700);
  try { return await Promise.all(ids.map((id) => invoke('chat_peaks', { video_id: id, share: ids.length }))); } finally { clearInterval(timer); }
}

export function peakRow(p, time, name = '') {
  const says = (p.says || []).map((x) => `<span class="pk-say"><bdi>${wordsOf(x)}</bdi>${x.n > 1 ? `<b dir="ltr">×${x.n}</b>` : ''}</span>`).join('');
  const row = el(`<button type="button" class="pk-one">${p.picture ? `<img src="${esc(p.picture)}" alt="" loading="lazy">` : ''}<span class="pk-text"><span class="pk-head"><b dir="ltr">${esc(time)}</b>${name ? `<bdi>${esc(name)}</bdi>` : ''}<span>${esc(T('{n}× busier', { n: p.times }))}</span></span>${says}</span></button>`);
  const img = row.querySelector(':scope > img');
  if (img) img.onerror = () => img.remove();
  return row;
}
