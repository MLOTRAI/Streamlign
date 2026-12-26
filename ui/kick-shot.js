// A picture of what is playing, saved in the pictures of the computer or phone. Several videos are kept side by side as they are seen.
import { T } from './strings.js';

export function shoot(videos) {
  const on = videos.filter((v) => v.videoWidth && v.readyState > 1).map((v) => ({ v, r: (v.parentElement || v).getBoundingClientRect() })).filter(({ r }) => r.width > 4 && r.height > 4);
  if (!on.length) return null;
  const c = document.createElement('canvas');
  if (on.length === 1) {
    c.width = on[0].v.videoWidth;
    c.height = on[0].v.videoHeight;
    c.getContext('2d').drawImage(on[0].v, 0, 0);
    return c;
  }
  const fit = ({ v, r }) => { const k = Math.min(r.width / v.videoWidth, r.height / v.videoHeight), w = v.videoWidth * k, h = v.videoHeight * k; return { v, k, w, h, x: r.left + (r.width - w) / 2, y: r.top + (r.height - h) / 2 }; };
  const at = on.map(fit), x0 = Math.min(...at.map((p) => p.x)), y0 = Math.min(...at.map((p) => p.y)), W = Math.max(...at.map((p) => p.x + p.w)) - x0, H = Math.max(...at.map((p) => p.y + p.h)) - y0;
  const k = Math.min(3840 / W, 3840 / H, Math.max(...at.map((p) => 1 / p.k)));
  c.width = Math.round(W * k);
  c.height = Math.round(H * k);
  const g = c.getContext('2d');
  g.fillStyle = '#000';
  g.fillRect(0, 0, c.width, c.height);
  for (const p of at) g.drawImage(p.v, (p.x - x0) * k, (p.y - y0) * k, p.w * k, p.h * k);
  return c;
}

export async function savePicture(invoke, videos, name) {
  const c = shoot(videos);
  if (!c) throw new Error(T('Something went wrong'));
  const data = c.toDataURL('image/png').split(',')[1], d = new Date(), two = (n) => String(n).padStart(2, '0');
  const file = `${name} ${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}.${two(d.getMinutes())}.${two(d.getSeconds())}`.replace(/[\\/:*?"<>|\u0000-\u001f]/g, ' ').trim();
  const saved = window.Device?.savePicture ? window.Device.savePicture(file, data) : await invoke('picture_save', { name: file, data });
  if (!saved) throw new Error(T('Something went wrong'));
  return T('Saved: {name}', { name: saved });
}
