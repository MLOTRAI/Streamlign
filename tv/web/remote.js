// Moving the focus with the arrows of a remote control.
const WHAT = 'button:not(:disabled), input:not(:disabled):not([type=hidden]), select, [tabindex="0"], a[href]';
const seen = (n) => { const r = n.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(n).visibility !== 'hidden'; };

const TOUCH = document.documentElement.classList.contains('phone');
export function focusOn(n) {
  if (!n) return;
  if (TOUCH) { if (n.matches('input')) n.focus({ preventScroll: true }); return; }         // nothing is chosen before it is touched
  n.focus({ preventScroll: true });
  n.scrollIntoView({ block: n.closest('.row, .grid, .sh-list, .pick') ? 'center' : 'nearest', inline: 'center', behavior: 'smooth' });
}
// not a text field: that would bring up the keyboard
export const focusFirst = (box) => { const all = [...box.querySelectorAll(WHAT)].filter(seen); focusOn(all.find((n) => !n.matches('input')) || all[0]); };

// The nearest thing in that direction: straight ahead counts more than to the side.
export function move(box, way, rail) {
  const now = document.activeElement, all = [...box.querySelectorAll(WHAT)].filter((n) => n !== now && seen(n));
  if (!now || now === document.body || !box.contains(now)) { focusOn(all[0]); return; }
  const a = now.getBoundingClientRect(), line = way === 'left' || way === 'right';
  let best = null, least = Infinity;
  for (const n of all) {
    // up and down stay within the page or within the side menu
    if (rail && !line && rail.contains(n) !== rail.contains(now)) continue;
    const b = n.getBoundingClientRect();
    const ahead = way === 'right' ? b.left - a.right : way === 'left' ? a.left - b.right : way === 'down' ? b.top - a.bottom : a.top - b.bottom;
    if (ahead < -Math.min(line ? a.width : a.height, line ? b.width : b.height) * 0.5) continue;
    const further = way === 'right' ? b.left > a.left : way === 'left' ? b.right < a.right : way === 'down' ? b.top > a.top : b.bottom < a.bottom;
    if (!further) continue;
    const beside = line ? Math.max(0, b.top - a.bottom, a.top - b.bottom) : Math.max(0, b.left - a.right, a.left - b.right);
    const off = line ? Math.abs((b.top + b.bottom - a.top - a.bottom) / 2) : Math.abs((b.left + b.right - a.left - a.right) / 2);
    if (line && beside > 0 && !(rail && (rail.contains(n) || rail.contains(now)))) continue;      // left and right stay on their line
    const far = Math.max(0, ahead) + beside * 3 + off * 0.3;
    if (far < least) { least = far; best = n; }
  }
  if (best && rail && rail.contains(best) && !rail.contains(now)) best = rail.querySelector('.on') || best;
  if (best) focusOn(best);
}
