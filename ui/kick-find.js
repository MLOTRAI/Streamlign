// Finding and following, used on the desktop and on the TV: links of Kick, two followed channels on air together,
// and the settings that both programs share.

// A moment of several recordings, as a link of Kick: without this program it opens the first recording.
// After the #: name.correction.recordings~name.correction.recordings~@time (the correction is left out when it is not known)
const ID = /^[0-9a-f]{32}$/, short = (id) => id.replaceAll('-', ''), whole = (id) => id.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5');
export function writeTogether({ streams, at, first }) {
  return `https://kick.com/${first.login}/videos/${first.id}#streamlign=${streams.map((s) => [s.login, s.adjust == null ? '' : Math.round(s.adjust), ...s.videos.map(short)].join('.')).join('~')}~@${Math.round(at)}`;
}
function readTogether(hash) {
  const parts = (hash.match(/^#streamlign=([\w.~@-]{10,2500})$/)?.[1] || '').split('~'), T = Number(parts.pop()?.match(/^@(\d{12,14})$/)?.[1]);
  if (!T || parts.length < 2 || parts.length > 6) return null;
  const streams = [], adjust = {};
  for (const p of parts) {
    const [login, fix, ...ids] = p.split('.');
    if (!/^[\w-]{2,40}$/.test(login) || !/^(-?\d{1,8})?$/.test(fix || '') || !ids.length || ids.length > 12 || !ids.every((x) => ID.test(x)) || streams.some((s) => s.login === login)) return null;
    streams.push({ login, videos: ids.map(whole) });
    if (fix) adjust[login] = Number(fix);
  }
  return { kind: 'together', login: streams.map((s) => s.login).join(' + '), streams, at: { T, adjust: Object.keys(adjust).length === streams.length ? adjust : null } };
}

// what an address of Kick points at, or null
export function readLink(text) {
  let u;
  try { u = new URL(String(text || '').trim().replace(/^streamlign:(\/\/)?/i, '').replace(/^(?!https?:)/i, 'https://')); } catch (_) { return null; }
  if (!/^(www\.|m\.)?kick\.com$/i.test(u.hostname)) return null;
  const together = u.hash.startsWith('#streamlign=') && readTogether(u.hash);
  if (together) return together;
  const room = u.hash.match(/^#streamlign-room=([A-Za-z2-9]{10})$/)?.[1];
  if (room) return { kind: 'room', login: '', code: room.toUpperCase() };
  const [login, kind, id] = u.pathname.split('/').filter(Boolean), clip = u.searchParams.get('clip') || (kind === 'clips' ? id : '');
  if (/^clip_\w{10,40}$/.test(clip || '')) return { kind: 'clip', id: clip, login };
  if (!/^[\w-]{2,40}$/.test(login || '') || /^(browse|categories|category|video|videos|clips|search|about|settings|dashboard|following|terms-of-service|privacy-policy|community-guidelines|drops|subscriptions)$/i.test(login)) return null;
  if (kind === 'videos' && id) return /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id) ? { kind: 'video', login: login.toLowerCase(), id: id.toLowerCase() } : null;
  return { kind: 'channel', login: login.toLowerCase() };
}

// Pairs that were not told yet. One pair is told once for the same two streams.
export async function newPairs(invoke, live) {
  if (live.length < 2) return [];
  const pairs = await invoke('together_now', {}).catch(() => []);
  let told = [];
  try { told = JSON.parse(localStorage.getItem('rafiq_told_pairs')) || []; } catch (_) {}
  const fresh = pairs.filter((p) => !told.includes(p.key));
  if (fresh.length) localStorage.setItem('rafiq_told_pairs', JSON.stringify([...told, ...fresh.map((p) => p.key)].slice(-100)));
  return fresh;
}

// ---- moving between the computer and the TV

const SHARED = ['rafiq_step', 'rafiq_stutter', 'rafiq_catch', 'rafiq_chat_opts', 'rafiq_shared_people', 'rafiq_channel_prefs'];
export const pack = (invoke) => invoke('transfer_pack', { options: Object.fromEntries(SHARED.map((k) => [k, localStorage.getItem(k)]).filter(([, v]) => v != null)) });
// adds what is new; follows are never removed here. Tells how many channels were added.
export async function take(invoke, data) {
  const { added } = await invoke('transfer_take', { data });
  for (const k of SHARED) {
    const v = data?.options?.[k];
    if (typeof v !== 'string' || v.length > 100000) continue;
    if (/^[[{]/.test(v)) { try { JSON.parse(v); } catch (_) { continue; } }
    localStorage.setItem(k, v);
  }
  return added;
}
