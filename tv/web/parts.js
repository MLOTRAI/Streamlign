// Building blocks of the pages: icons, sheets of choices, rows with a value, the bar of the players.
import { T } from './strings.js';
import { esc, el } from './kick-allchat.js';
import { focusFirst, focusOn } from './remote.js';

const $ = (s, from = document) => from.querySelector(s);
export const ICON = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const D = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>', home: '<path d="m3 11 9-8 9 8v10h-6v-6H9v6H3z"/>',
  heart: '<path d="M20.8 5.6a5.5 5.5 0 0 0-7.8 0L12 6.7l-1-1.1a5.5 5.5 0 1 0-7.8 7.8L12 22l8.8-8.600a5.5 5.5 0 0 0 0-7.800z"/>',
  together: '<rect x="3" y="4" width="8" height="16" rx="1"/><rect x="13" y="4" width="8" height="16" rx="1"/>', compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  gear: '<path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h8M16 18h4"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="14" cy="18" r="2"/>',
  play: '<path d="M7 4.500v15l12-7.500z" fill="currentColor"/>', pause: '<path d="M8 5v14M16 5v14" stroke-width="4"/>',
  back: '<path d="M4 12a8 8 0 1 0 2.5-5.8"/><path d="M4 3v4.500h4.5"/>', on: '<path d="M20 12a8 8 0 1 1-2.5-5.8"/><path d="M20 3v4.500h-4.5"/>',
  far: '<path d="m11 6-6 6 6 6M19 6l-6 6 6 6"/>', farOn: '<path d="m13 6 6 6-6 6M5 6l6 6-6 6"/>', next: '<path d="M6 5v14l10-7zM19 5v14"/>', prev: '<path d="M18 5v14L8 12zM5 5v14"/>',
  live: '<circle cx="12" cy="12" r="3" fill="currentColor"/><path d="M6.3 6.300a8 8 0 0 0 0 11.400M17.7 6.300a8 8 0 0 1 0 11.4"/>',
  chat: '<path d="M21 12a8 8 0 0 1-8 8H4l2-3.200A8 8 0 1 1 21 12z"/>', cc: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10.5 10.500a2 2 0 1 0 0 3M17 10.500a2 2 0 1 0 0 3"/>',
  quality: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 9v6M7 12h3M10 9v6M14 9v6h1a3 3 0 0 0 0-6z"/>', layout: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M14 4v16M14 12h7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', more: '<circle cx="5" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="19" cy="12" r="1.5" fill="currentColor"/>',
  leave: '<path d="M19 12H5M12 5l-7 7 7 7"/>', full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', small: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
  volume: '<path d="M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>', camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  moon: '<path d="M20 14.500A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.500z"/>', zoom: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.300M11 8v6M8 11h6"/>', wand: '<path d="m4 20 11-11M15 4v3M20 9h-3M19 4l-2 2"/>',
  ear: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  loop: '<path d="M4 11V9a3 3 0 0 1 3-3h12M16 3l3 3-3 3M20 13v2a3 3 0 0 1-3 3H5M8 21l-3-3 3-3"/>', flag: '<path d="M5 21V4h13l-3 4.5 3 4.500H5"/>', peaks: '<path d="M3 17l5-6 4 3 4-9 5 12"/>', gauge: '<path d="M4 17a8.5 8.5 0 1 1 16 0M12 14l4-5"/>',
  friends: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.800a3.5 3.5 0 0 1 0 6.400M18 14.500a6.5 6.5 0 0 1 3.5 5.5"/>', link: '<path d="M12 16V4M8 7.5 12 4l4 3.500M5 13v7h14v-7"/>', bookmark: '<path d="M6 4h12v17l-6-4.500L6 21z"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.5"/>', minus: '<path d="M5 12h14"/>', person: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>', phone: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18h2"/>', bell: '<path d="M6 16V10a6 6 0 0 1 12 0v6l2 2H4zM10 21h4"/>',
  swap: '<path d="M7 4 3 8l4 4M3 8h13M17 12l4 4-4 4M21 16H8"/>', refresh: '<path d="M20 11A8 8 0 0 0 5.5 7L4 8.500M4 4v4.500h4.500M4 13a8 8 0 0 0 14.5 4l1.5-1.500M20 20v-4.500h-4.5"/>', wave: '<path d="M4 10v4M8 6v12M12 9v6M16 4v16M20 10v4"/>', hand: '<path d="M4 7h16M4 12h16M4 17h16"/><circle cx="9" cy="7" r="2" fill="currentColor"/><circle cx="15" cy="12" r="2" fill="currentColor"/><circle cx="8" cy="17" r="2" fill="currentColor"/>',
  picture: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="m4 18 5.5-5 3.5 3 3-2.5 4.5 4"/>', check: '<path d="m5 12.5 4.5 4.500L19 7"/>', right: '<path d="m9 5 7 7-7 7"/>',
};
export const icon = (name) => ICON(D[name]);

// ------------------------------------------------------------------ windows over the page

const top = () => [...document.querySelectorAll('.over')].at(-1);

// side: at the edge of a television, from below on a phone, so the picture stays in view
export function dialog(title, side = false) {
  const from = document.activeElement;
  const d = el(`<div class="over${side ? ' side' : ''}"><div class="box" role="dialog" aria-modal="true" aria-label="${esc(title)}"><h2 dir="auto">${esc(title)}</h2></div></div>`);
  d._close = () => { d.remove(); if (from?.isConnected) focusOn(from); };
  d.onclick = (e) => { if (e.target === d) d._close(); };
  document.body.append(d);
  return d;
}

// One row: {icon, name, value, sw: true|false, on, main, run}
export function row(i) {
  return el(`<button class="item${i.main ? ' main' : ''}${i.on ? ' on' : ''}" data-key="${esc(i.id || i.name)}"${i.sw != null ? ` role="switch" aria-checked="${i.sw}"` : ''}>${i.icon ? icon(i.icon) : ''}<span dir="auto">${esc(i.name)}</span>${i.value != null && i.value !== '' ? `<small dir="auto">${esc(i.value)}</small>` : ''}${i.sw != null ? '<i class="switch"></i>' : i.check ? icon('check') : ''}</button>`);
}

// A list of rows in groups. `make` is asked again after a row that keeps the sheet open (keep, sw).
export function sheet(title, make, { note = '' } = {}) {
  const d = dialog(title, true), list = el('<div class="list"></div>');
  if (note) $('.box', d).append(el(`<p class="dim">${esc(note)}</p>`));
  $('.box', d).append(list);
  d._draw = () => {
    const had = document.activeElement?.closest?.('.item')?.dataset.key, y = list.scrollTop;
    list.innerHTML = '';
    for (const g of make()) {
      const items = (g?.items || []).filter(Boolean);
      if (!items.length) continue;
      if (g.title) list.append(el(`<h3>${esc(g.title)}</h3>`));
      for (const i of items) {
        const b = row(i);
        b.onclick = async () => { if (i.keep || i.sw != null) { await i.run(); if (d.isConnected && d === top()) d._draw(); } else { d._close(); i.run(); } };
        list.append(b);
      }
    }
    list.scrollTop = y;
    const again = had && [...list.querySelectorAll('.item')].find((b) => b.dataset.key === had);
    if (again) focusOn(again);
  };
  d._draw();
  focusFirst(list);
  return d;
}

// One of several values: [[id, name]]
export function choose(title, list, now, pick, note = '') {
  const d = sheet(title, () => [{ items: list.map(([id, name]) => ({ id: `c${id}`, name, check: id === now, on: id === now, keep: true, run: async () => { d._close(); await pick(id); top()?._draw?.(); } })) }], { note });
  focusOn($('.item.on', d));
  return d;
}

// ------------------------------------------------------------------ the bar of the players

// On a television everything lies at the bottom; on a phone it lies over the picture: names above, play in the middle, the line below.
export class Bar {
  constructor(host) {
    this.box = el('<div class="bar"><div class="bar-top"><div class="bar-lead"></div><div class="bar-info"></div><div class="bar-who"></div><div class="bar-end"></div></div><div class="bar-line" dir="ltr" hidden></div><div class="bar-row"><div class="bar-mid" dir="ltr"></div><div class="bar-low"></div></div></div>');
    host.append(this.box);
  }

  info({ picture, title, sub }) {
    const key = JSON.stringify([picture, title, sub]);
    if (key === this.known) return;
    this.known = key;
    $('.bar-info', this.box).innerHTML = `${picture ? `<img src="${esc(picture)}" alt="">` : ''}<div><b dir="auto">${esc(title)}</b><small dir="auto">${sub ? `<bdi>${sub.map(esc).join('</bdi> · <bdi>')}</bdi>` : ''}</small></div>`;
  }

  // the line of a recording, with the time at both ends
  line(node) {
    this.now = el('<span></span>');
    this.all = el('<span></span>');
    const box = $('.bar-line', this.box);
    box.hidden = false;
    box.replaceChildren(this.now, node, this.all);
  }

  time(now, all) { if (this.now.textContent !== now) this.now.textContent = now; if (this.all.textContent !== all) this.all.textContent = all; }

  // {id, icon, name, on, big, run}; who: {name, color, on, run}
  keys({ lead = [], who = [], mid = [], low = [], end = [] }) {
    const key = JSON.stringify([lead, who, mid, low, end]);
    this.runs = { ...Object.fromEntries([...lead, ...mid, ...low, ...end].filter(Boolean).map((k) => [k.id, k.run])), ...Object.fromEntries(who.map((w, i) => [`who${i}`, w.run])) };
    if (key === this.drawn) return;
    this.drawn = key;
    const had = this.box.contains(document.activeElement) && document.activeElement.dataset.key;
    const fill = (where, list) => $(where, this.box).replaceChildren(...list.filter(Boolean).map((k) => { const b = el(`<button class="key${k.on ? ' on' : ''}${k.big ? ' big' : ''}${k.word ? ' word' : ''}" data-key="${k.id}" aria-label="${esc(k.name)}"><i>${icon(k.icon)}${k.n ? `<b>${k.n}</b>` : ''}</i><span>${esc(k.short || k.name)}</span></button>`); b.onclick = () => this.runs[k.id](); return b; }));
    fill('.bar-lead', lead);
    fill('.bar-mid', mid);
    fill('.bar-low', low);
    fill('.bar-end', end);
    $('.bar-who', this.box).replaceChildren(...who.map((w, i) => { const b = el(`<button class="${w.on ? 'on' : ''}" data-key="who${i}" style="--c:${w.color || 'var(--accent)'}"><bdi>${esc(w.name)}</bdi></button>`); b.onclick = () => this.runs[`who${i}`](); return b; }));
    if (had) this.focus(had);
  }

  focus(id = 'play') { focusOn($(`[data-key="${id}"]`, this.box) || $('[data-key="play"]', this.box)); }
}
