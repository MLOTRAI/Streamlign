// "Who was on air at the same time": one panel used by the followed page, the stream page and the synced page.
import { COLORS, esc, el } from './kick-allchat.js';
import { T, getLang } from './strings.js';

export const hour = (ms) => new Date(ms).toLocaleTimeString(getLang(), { hour: 'numeric', minute: '2-digit' });
export const day = (ms) => new Date(ms).toLocaleDateString(getLang(), { weekday: 'long', day: 'numeric', month: 'long' });
export const long = (ms) => { const m = Math.round(ms / 60000); return m < 60 ? T('{m} min', { m }) : m % 60 ? T('{h} h {m} min', { h: Math.floor(m / 60), m: m % 60 }) : T('{h} h', { h: m / 60 }); };
const MOST = 6;

// names typed here are remembered, so they are offered everywhere from then on
const extras = () => { try { return JSON.parse(localStorage.getItem('rafiq_shared_people')) || []; } catch (_) { return []; } };
const saveExtras = (l) => localStorage.setItem('rafiq_shared_people', JSON.stringify(l.slice(0, 30)));

// deps: invoke, showToast, follows() -> [login], watch(streams)
// focus: {login, name, id} keeps to what was on air during one stream or recording
export class SharedPanel {
  constructor(box, deps, focus = null) {
    Object.assign(this, { box, deps, focus, only: '', sameGame: false, turn: 0 });
    box.classList.add('sh-panel');
    box.innerHTML = `<div class="sh-top"><form class="sh-add"><input class="sy-input" placeholder="${T('Add a channel by name')}" aria-label="${T('Add a channel by name')}" spellcheck="false"><button class="btn secondary">${T('Add')}</button></form><div class="sh-who"></div></div><div class="sh-list"></div>`;
    this.list = box.querySelector('.sh-list');
    const input = box.querySelector('input');
    input.onkeydown = (e) => e.stopPropagation();
    box.querySelector('form').onsubmit = (e) => { e.preventDefault(); this.add(input); };
  }

  async add(input) {
    const login = input.value.trim().replace(/^.*kick\.com\//i, '').split(/[/?]/)[0].toLowerCase();
    if (!login) return;
    const p = await this.deps.invoke('fetch_user_profile', { login }).catch(() => null);
    if (!p) { this.deps.showToast(T('No Kick channel named {name}', { name: login })); return; }
    input.value = '';
    saveExtras([login, ...extras().filter((x) => x !== login)]);
    this.load();
  }

  async load() {
    const mine = ++this.turn;
    if (!this.data) this.list.innerHTML = `<p class="sy-dim">${T('Searching their recordings…')}</p>`;
    const before = await this.deps.invoke('sync_recent').catch(() => []);
    const logins = [...new Set([...this.deps.follows(), ...extras(), ...before.flatMap((r) => r.streams.map((s) => s.login))].map((x) => x.toLowerCase()))].filter((x) => x !== this.focus?.login);
    try {
      const data = await this.deps.invoke('sync_shared', { logins, focus: this.focus });
      if (mine !== this.turn) return;
      this.data = data;
      this.asked = logins.length;
      this.draw();
    } catch (e) {
      if (mine === this.turn) this.list.innerHTML = `<p>${esc(String(e?.message || e).replace(/^Error invoking remote method '[^']+': (Error: )?/, ''))}</p>`;
    }
  }

  draw() {
    const { people, groups } = this.data, who = this.box.querySelector('.sh-who');
    who.innerHTML = '';
    if (!this.focus && people.length > 1) {
      const chip = (text, on, fn, avatar) => { const b = el(`<button type="button" class="sh-chip${on ? ' on' : ''}" aria-pressed="${on}">${avatar ? `<img src="${esc(avatar)}" alt="">` : ''}<bdi>${esc(text)}</bdi></button>`); b.onclick = () => { fn(); this.draw(); }; who.append(b); };
      chip(T('Same game only'), this.sameGame, () => { this.sameGame = !this.sameGame; });
      for (const p of people) chip(p.name, this.only === p.login, () => { this.only = this.only === p.login ? '' : p.login; }, p.avatar);
    }
    this.list.innerHTML = '';
    const shown = groups.filter((g) => (!this.only || g.streams.some((s) => s.login === this.only)) && (!this.sameGame || g.streams.filter((s) => s.close).length > 1));
    if (!shown.length) {
      this.list.append(el(`<p class="sy-dim">${this.asked + (this.focus ? 1 : 0) < 2 ? T('Add another channel, or follow your favourites, to see what they streamed at the same time.') : this.focus ? T('Nobody you follow was live at this time. Add another channel to look there.') : T('Kick has no saved recordings where they were live at the same time.')}</p>`));
      return;
    }
    let last = '';
    for (const g of shown.slice(0, 60)) {
      const d = day(g.start);
      if (!this.focus && d !== last) this.list.append(el(`<h2>${esc((last = d))}</h2>`));
      this.list.append(this.card(g));
    }
  }

  card(g) {
    const close = g.streams.filter((s) => s.close), chosen = new Set((close.length > 1 ? close : this.focus ? g.streams.slice(0, 2) : g.streams).slice(0, 4).map((s) => s.login));
    if (this.focus) chosen.add(this.focus.login);
    if (this.only) chosen.add(this.only);
    const c = el(`<div class="sy-card sh-card"><div class="sy-card-main"><b>${g.live ? `<span class="sh-live">${T('Live now')}</span> ` : ''}${T('{a} to {b}', { a: esc(hour(g.start)), b: g.live ? T('now') : esc(hour(g.end)) })}</b><div class="sh-people"></div></div><button type="button" class="btn primary">${T('Watch together')}</button></div>`);
    const go = c.querySelector('.btn'), row = c.querySelector('.sh-people');
    const span = g.end - g.start;
    g.streams.forEach((s, i) => {
      const fixed = this.focus?.login === s.login;
      const b = el(`<button type="button" class="sh-person" style="--c:${COLORS[i % COLORS.length]}"><i class="sh-tick"></i>${s.avatar ? `<img src="${esc(s.avatar)}" alt="">` : ''}<span class="sh-name"><bdi>${esc(s.name)}</bdi><small>${esc([s.videos.at(-1).game, fixed || !this.focus ? '' : T('together for {time}', { time: long(s.shared) })].filter(Boolean).join(' · '))}</small></span>
        <span class="sy-track" dir="ltr">${s.videos.map((v) => `<i style="left:${Math.max(0, ((v.start - g.start) / span) * 100)}%;width:${((Math.min(v.end, g.end) - Math.max(v.start, g.start)) / span) * 100}%;background:var(--c)"></i>`).join('')}</span></button>`);
      b.title = s.videos.map((v) => v.title).filter(Boolean).join(' · ');
      const show = () => { const on = chosen.has(s.login); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); go.disabled = chosen.size < 2; go.textContent = chosen.size > 2 ? `${T('Watch together')} (${chosen.size})` : T('Watch together'); };
      b.onclick = () => {
        if (fixed) return;
        if (!chosen.delete(s.login)) { if (chosen.size >= MOST) return this.deps.showToast(T('Up to {n} streams can be watched together', { n: MOST })); chosen.add(s.login); }
        show();
      };
      if (fixed) b.disabled = true;
      row.append(b);
      show();
    });
    go.onclick = () => this.deps.watch(g.streams.filter((s) => chosen.has(s.login)).map((s) => ({ login: s.login, videos: s.videos.map((v) => v.id) })));
    return c;
  }
}
