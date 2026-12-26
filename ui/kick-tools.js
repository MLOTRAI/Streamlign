// Offers to get ffmpeg, where something needs it and it is not on this computer yet.
import { T } from './strings.js';
import { el, esc } from './kick-allchat.js';

const plain = (e) => String(e?.message || e).replace(/^Error invoking remote method '[^']+': (\w*Error: )?/, '');

// A line that explains and a button that downloads. Empty when the tool is there; `ready` runs once it is.
export function toolBox(invoke, ready) {
  const box = el('<div class="kt-box" hidden></div>');
  const draw = async () => {
    const s = await invoke('tool_state').catch(() => null);
    if (!s || s.have) return;
    box.hidden = false;
    box.innerHTML = `<p>${esc(T('A free tool that Streamlign needs to save and join videos. It comes from GitHub, from the builds that ffmpeg.org points to.'))}</p><progress max="1" value="0" hidden></progress><button type="button" class="btn primary">${esc(T('Get ffmpeg ({n} MB)', { n: Math.round(s.size / 1e6) }))}</button>`;
    const [note, bar, b] = box.children, name = b.textContent;
    let busy = false;
    const get = async () => {
      if (busy) { invoke('tool_stop'); return; }
      busy = true;
      bar.hidden = false;
      b.textContent = T('Cancel');
      const timer = setInterval(async () => { const x = await invoke('tool_state').catch(() => null); if (x) bar.value = x.share; }, 400);
      try {
        await invoke('tool_get');
        box.hidden = true;
        ready?.();
      } catch (e) { note.textContent = plain(e); b.textContent = name; }
      clearInterval(timer);
      busy = false;
      bar.hidden = true;
    };
    b.onclick = get;
    if (s.busy) get();
  };
  draw();
  return box;
}
