// The desktop program's Kick code (electron/kick.js, electron/kick-sync.js) runs here unchanged.
// This file gives it the few parts of Node and Electron it asks for.
import './care.js';
import * as strings from './strings.js';
import kickCode from './desktop-kick.js';
import syncCode from './desktop-kick-sync.js';

const open = new Map();
let last = 0;
window.tvAnswer = (id, status, text) => { open.get(id)?.(status, text); open.delete(id); };

// A request through the app.
const ask = (url, { method = 'GET', body, signal } = {}) => new Promise((ok, no) => {
  const id = String(++last);
  const stop = () => { open.delete(id); no(signal.reason); };
  signal?.addEventListener('abort', stop, { once: true });
  open.set(id, (status, text) => {
    signal?.removeEventListener('abort', stop);
    if (status) ok(new Response([204, 205, 304].includes(status) ? null : text, { status })); else no(new Error(text));
  });
  Device.ask(id, url, method === 'POST' ? body || '' : null);
});

// The newest version of this app among its releases, or null when this one is the newest.
export async function newer() {
  const r = await ask('https://api.github.com/repos/MLOTRAI/Streamlign/releases/latest'), now = Device.version();
  if (!r.ok) throw new Error(String(r.status));
  const j = await r.json(), next = String(j.tag_name || '').replace(/^v/, ''), n = (v) => v.split('.').reduce((s, x) => s * 1000 + (parseInt(x, 10) || 0), 0);
  const file = (j.assets || []).find((a) => /^Streamlign-TV-[\d.]+\.apk$/.test(a.name)), sum = String(file?.digest || '').replace(/^sha256:/, '');
  return file && sum && n(next) > n(now) ? { now, next, url: file.browser_download_url, size: file.size, sum } : null;
}

// The chat connection, made by the app: Kick's server refuses one that comes from a page of others.
const wires = new Map();
window.tvWire = (id, kind, text) => { const w = wires.get(id); if (!w) return; if (kind === 'close') { wires.delete(id); w.readyState = 3; w.onclose?.({ reason: text }); } else if (kind === 'open') { w.readyState = 1; w.onopen?.({}); } else w.onmessage?.({ data: text }); };
window.WebSocket = class {
  constructor(url) { this.id = String(++last); this.readyState = 0; wires.set(this.id, this); Device.wire(this.id, url); }
  send(text) { Device.wireSend(this.id, text); }
  close() { Device.wireClose(this.id); }
};

// ---- what is kept on the device

const read = (k, or) => { try { return JSON.parse(localStorage.getItem(k)) ?? or; } catch (_) { return or; } };
const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));
export const follows = () => read('follows', []);

async function rust(cmd, a) {
  if (cmd === 'get_bootstrap') return { config: read('config', { ui: {} }), local_follows: follows() };
  if (cmd === 'save_config') return write('config', a.config);
  if (cmd === 'toggle_local_follow') {
    const rest = follows().filter((f) => f.login !== a.login);
    write('follows', a.want_follow ? [...rest, { login: a.login, name: a.name, avatar_url: a.avatar_url, channel_id: a.channel_id }] : rest);
    return follows();
  }
  return null;
}

let serve;
const guest = { cookies: { get: async () => [] }, fetch: ask, clearStorageData: async () => {} };
const parts = {
  fs: { readFileSync: (f) => localStorage.getItem(f) ?? '', writeFileSync: (f, t) => localStorage.setItem(f, t), renameSync() {}, existsSync: () => false, readdirSync: () => [] },
  path: { join: (...a) => a.join('/').replace('.tmp', ''), basename: (p) => p.split('/').pop(), delimiter: ';' },
  http: { createServer: (f) => { serve = f; return { once() { return this; }, listen(_p, _h, ok) { ok(); }, address: () => ({ port: 8080 }) }; } },
  crypto: { randomUUID: () => crypto.randomUUID() },
  electron: { net: { fetch: ask }, session: { defaultSession: { webRequest: { onHeadersReceived() {} } }, fromPartition: () => guest }, app: {}, dialog: {}, BrowserWindow: {} },
  child_process: {}, os: {}, './kick-tools': {}, '../ui/strings.js': strings,
};
// saving writes the file beside the old one and renames it; here one write is enough
parts.fs.writeFileSync = (f, t) => localStorage.setItem(f.replace(/\.tmp$/, ''), t);

const load = (code, more = {}) => {
  const m = { exports: {} };
  code((name) => more[name] || parts[name], m, { env: {} }, '');
  return m.exports;
};
export const kick = load(kickCode);
const sync = load(syncCode, { './kick': kick });

const ears = {};
export const listen = (event, fn) => { (ears[event] ??= new Set()).add(fn); return () => ears[event].delete(fn); };
const emitEvent = ({ event, payload }) => ears[event]?.forEach((f) => f({ payload }));

export async function start() {
  const port = await kick.start({ rustCall: rust, emitEvent, dataDir: 'data' });
  sync.start({ port, emitEvent });
}
export const invoke = async (cmd, args) => (sync.commands[cmd] || ((a) => kick.handle(cmd, a)))(args || {});

// What the desktop program serves at http://127.0.0.1 (playlists, addresses of pictures) is answered right here.
const served = (url) => new Promise((ok) => {
  let head = [404, {}];
  serve({ url: url.replace(/^http:\/\/[^/]+/, '') }, { writeHead: (code, h) => { head = [code, h]; }, end: (body) => ok({ code: head[0], to: head[1]?.Location || '', body: body || '' }) });
});
const own = (url) => String(url).startsWith('http://127.0.0.1');
export const showPicture = async (img, url) => { const to = own(url) ? (await served(url)).to : url; img.src = to || 'icon.png'; };

const Loader = window.Hls.DefaultConfig.loader;
window.Hls.DefaultConfig.pLoader = class extends Loader {
  load(context, config, callbacks) {
    if (!own(context.url)) { super.load(context, config, callbacks); return; }
    this.mine = { context, callbacks };
    const s = this.stats, t = performance.now();
    s.loading.start = t;
    served(context.url).then(({ code, body }) => {
      if (this.gone) return;
      s.loading.first = s.loading.end = performance.now();
      s.loaded = s.total = body.length;
      if (code === 200) callbacks.onSuccess({ url: context.url, data: body, code }, s, context, null);
      else callbacks.onError({ code, text: body }, context, null, s);
    });
  }
  abort() { if (this.mine) this.gone = true; else super.abort(); }
  destroy() { if (this.mine) this.gone = true; else super.destroy(); }
};
addEventListener('pagehide', () => kick.flush());
