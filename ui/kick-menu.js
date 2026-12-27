// The menu of the right mouse button over a picture, and the frame of the window.
import { el, esc } from './kick-allchat.js';

const close = () => { document.getElementById('kmMenu')?.remove(); document.removeEventListener('pointerdown', away, true); document.removeEventListener('keydown', keys, true); };
const away = (e) => { if (!e.target.closest?.('#kmMenu')) close(); };
function keys(e) {
  const m = document.getElementById('kmMenu');
  if (!m) return;
  const all = [...m.querySelectorAll('button')], at = all.indexOf(document.activeElement);
  if (e.key === 'Escape') close();
  else if (e.key === 'ArrowDown') all[(at + 1) % all.length].focus();
  else if (e.key === 'ArrowUp') all[(at - 1 + all.length) % all.length].focus();
  else if (e.key === 'Enter' || e.key === ' ') { if (at < 0) return; all[at].click(); }
  else { if (e.key !== 'Tab') close(); return; }
  e.preventDefault();
  e.stopImmediatePropagation();
}

// items: [picture, text, what it does], or null for a line. A picture is a name from kick-look.css, or an <svg>.
export function menuAt(e, items, title = '') {
  e.preventDefault();
  e.stopPropagation();
  close();
  const m = el(`<div id="kmMenu" class="stream-ctx-menu km-menu" role="menu">${title ? `<b class="km-title" dir="auto">${esc(title)}</b>` : ''}</div>`);
  for (const x of items) {
    if (!x) { if (m.lastElementChild && !m.lastElementChild.matches('.stream-ctx-sep')) m.append(el('<div class="stream-ctx-sep"></div>')); continue; }
    const svg = String(x[0]).startsWith('<svg');
    const b = el(`<button type="button" role="menuitem" class="stream-ctx-item">${svg ? x[0] : `<i class="km-i" data-icon="${x[0]}"></i>`}<span>${esc(x[1])}</span></button>`);
    b.onclick = () => { close(); x[2](); };
    m.append(b);
  }
  m.oncontextmenu = (x) => x.preventDefault();
  document.body.append(m);
  const r = m.getBoundingClientRect(), rtl = document.documentElement.dir === 'rtl';
  m.style.left = `${Math.max(6, Math.min(innerWidth - r.width - 6, rtl ? e.clientX - r.width : e.clientX))}px`;
  m.style.top = `${Math.max(6, Math.min(innerHeight - r.height - 6, e.clientY))}px`;
  document.addEventListener('pointerdown', away, true);
  document.addEventListener('keydown', keys, true);
}
addEventListener('blur', close);

// The ordinary player and the tiles of the multi-view already have a button for everything: the menu presses those.
const SOLO = [['btnPlayPause', 'btnMute', 'btnGoLive'], ['btnScreenshot', 'btnChatOverlay'], ['btnPip', 'btnTheatre', 'btnFullscreen']];
const TILE = [['play', 'mute', 'reload'], ['pin', 'chat', 'solo', 'swap'], ['rm']];
export function playerMenu(state) {
  document.addEventListener('contextmenu', (e) => {
    if (e.defaultPrevented || e.target.closest('input, textarea, #kmMenu, .chat-panel')) return;
    const tile = e.target.closest('.ms-tile'), stage = !tile && !state().inMiniPlayer && e.target.closest('#videoStage');
    if (!tile && !stage) return;
    const find = (k) => (tile ? tile.querySelector(`.ms-btn-${k}`) : document.getElementById(k));
    const items = (tile ? TILE : SOLO).map((g) => g.map(find).filter((b) => b && !b.classList.contains('hidden') && !b.disabled && (b.title || b.textContent.trim()))
      .map((b) => [b.querySelector('svg')?.outerHTML || 'live', b.title || b.textContent.trim(), () => b.click()]));
    const all = items.filter((g) => g.length).flatMap((g, i) => (i ? [null, ...g] : g));
    if (all.length) menuAt(e, all, tile?.querySelector('.ms-tile-name')?.textContent || '');
  });
}

// The first row of the page is the frame of the window; Windows draws its three buttons over it.
export function frame(invoke) {
  const wco = navigator.windowControlsOverlay, root = document.documentElement;
  if (!wco || window.top !== window) return;
  let full = false;               // then nothing at the top may be taken for a handle of the window
  const draw = () => root.classList.toggle('framed', wco.visible && !full);
  window.__TAURI__?.event.listen('frame-full', (e) => { full = Boolean(e.payload?.on); draw(); });
  wco.addEventListener('geometrychange', draw);
  draw();
  let last = '';
  const paint = () => {
    // without the row (theatre) the buttons lie on the video, with nothing behind them
    const c = getComputedStyle(root), bare = !document.querySelector('.topbar')?.offsetHeight, color = bare ? '#00000000' : c.getPropertyValue('--surface').trim(), symbol = bare ? '#ffffff' : c.getPropertyValue('--text').trim();
    if (`${color}${symbol}` === last || !/^#([0-9a-f]{6}|0{8})$/i.test(color)) return;
    last = `${color}${symbol}`;
    invoke('set_frame_color', { color, symbol: /^#[0-9a-f]{6}$/i.test(symbol) ? symbol : root.dataset.theme === 'light' ? '#1a1a1f' : '#ececf1' }).catch(() => {});
  };
  new MutationObserver(paint).observe(root, { attributes: true, attributeFilter: ['data-theme', 'style', 'class'] });
  setTimeout(paint, 300);
}
