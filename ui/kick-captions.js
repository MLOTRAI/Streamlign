// The captions that Kick makes from the speech, in every player on Windows, phones and TVs. They are drawn here and not
// by the browser, so that they look the same everywhere and stay clear of the buttons.
import { T, getLang } from './strings.js';
import { el, esc } from './kick-allchat.js';

if (window.Hls) window.Hls.DefaultConfig.renderTextTracksNatively = false;

const all = new Set(), HOLD = 5;
export const captionLang = () => localStorage.getItem('rafiq_captions') || '';
const size = () => Number(localStorage.getItem('rafiq_captions_size')) || 2;
const keep = (k, v) => { localStorage.setItem(k, v); all.forEach((c) => c.draw()); };
const nameOf = (code) => { try { return new Intl.DisplayNames([getLang()], { type: 'language' }).of(code); } catch (_) { return code; } };

export class Captions {
  // hls(): what plays the video now, or null when these captions are not wanted
  constructor(host, video, hls) {
    Object.assign(this, { host, video, get: hls, cues: [], text: '' });
    this.box = el('<div class="cp-box" aria-hidden="true" hidden><span dir="auto"></span></div>');
    host.append(this.box);
    all.add(this);
    this.timer = setInterval(() => this.draw(), 120);
  }

  get tracks() { return this.hls?.subtitleTracks || []; }

  bind(hls) {
    this.hls = hls;
    this.cues = [];
    this.of = -1;
    if (!hls || hls._captions === this) return;
    hls._captions = this;
    hls.on(window.Hls.Events.CUES_PARSED, (_e, d) => { if (this.hls === hls) this.add(d.cues); });
    hls.on(window.Hls.Events.MANIFEST_LOADING, () => { this.cues = []; this.of = -1; });
  }

  // Every third of a second the same line comes again with one more word: equal ones become one.
  add(cues) {
    const list = this.cues;
    for (const c of cues) {
      const text = c.text.replace(/<[^>]*>/g, '').trim(), last = list.at(-1);
      if (last && last.text === text && c.startTime >= last.a && c.startTime <= last.b + 0.4) last.b = Math.max(last.b, c.endTime);
      else list.push({ a: c.startTime, b: c.endTime, text });
    }
    if (list.some((c, i) => i && c.a < list[i - 1].a)) {
      list.sort((x, y) => x.a - y.a);
      this.cues = list.filter((c, i) => !i || c.a > list[i - 1].a + 0.01 || c.text !== list[i - 1].text);
    }
    if (this.cues.length > 40000) this.cues.splice(0, 10000);
  }

  draw() {
    const hls = this.get() || null, lang = captionLang();
    if (hls !== this.hls) this.bind(hls);
    let text = '';
    if (hls?.media) {
      const i = lang ? this.tracks.findIndex((t) => t.lang === lang) : -1;
      if (i !== this.of) { this.of = i; this.cues = []; hls.subtitleTrack = i; }
      if (i >= 0) text = this.at(this.video.currentTime);
    }
    this.box.dataset.size = size();
    if (text === this.text) return;
    this.text = text;
    this.box.hidden = !text;
    this.box.firstElementChild.textContent = text;
  }

  at(t) {
    const list = this.cues;
    let lo = 0, hi = list.length;
    while (lo < hi) { const m = (lo + hi) >> 1; if (list[m].a <= t + 0.05) lo = m + 1; else hi = m; }
    const c = list[lo - 1];
    return c && t < c.b + HOLD ? c.text : '';
  }

  close() { clearInterval(this.timer); all.delete(this); this.box.remove(); }
}

// The choices, as rows of buttons: they work with a mouse, a finger and a remote control. one: the captions of the stream that is heard
export function captionPanel(one) {
  const box = el('<div class="oc-panel"></div>');
  const draw = () => {
    const now = captionLang(), at = document.activeElement?.dataset?.oc, langs = [...new Set((one()?.tracks || []).map((t) => t.lang))].filter(Boolean);
    box.innerHTML = '';
    if (!langs.length) { box.append(el(`<p class="kx-dim">${esc(T('This stream has no captions'))}</p>`)); return; }
    const row = (key, name, choices, on, set) => {
      const r = el(`<div class="oc-row"><span>${esc(name)}</span><div></div></div>`);
      for (const [id, label] of choices) {
        const b = el(`<button type="button" data-oc="${key}:${id}" class="${on === id ? 'on' : ''}" aria-pressed="${on === id}">${esc(label)}</button>`);
        b.onclick = () => { set(id); draw(); box.querySelector(`[data-oc="${key}:${id}"]`)?.focus({ preventScroll: true }); };
        r.lastElementChild.append(b);
      }
      box.append(r);
    };
    row('lang', T('Language'), [['', T('Off')], ...langs.map((l) => [l, nameOf(l)]).sort((a, b) => a[1].localeCompare(b[1]))], langs.includes(now) ? now : '', (v) => keep('rafiq_captions', v));
    if (now) row('size', T('Text size'), [[1, T('Small')], [2, T('Medium')], [3, T('Large')]], size(), (v) => keep('rafiq_captions_size', v));
    box.append(el(`<p class="kx-dim">${esc(T('Kick makes the captions by itself from the speech, so they contain mistakes. Arabic speech is not recognised yet.'))}</p>`));
    if (at) box.querySelector(`[data-oc="${at}"]`)?.focus({ preventScroll: true });
  };
  draw();
  return box;
}
