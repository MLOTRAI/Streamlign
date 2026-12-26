// The computer's side of moving follows and settings to or from the TV app (tv/src/.../Transfer.java is the other side).
// The code shown on the TV holds its address in the home network (32 bits) and a word for this one visit (28 bits).
const http = require('node:http');
const { T } = require('../ui/strings.js');

const PORT = 47813, SIGNS = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', MOST = 2e6;

function readCode(text) {
  const s = String(text || '').toUpperCase().replace(/[\s-]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
  if (s.length !== 12 || [...s].some((c) => !SIGNS.includes(c))) return null;
  let n = 0n;
  for (const c of s) n = n * 32n + BigInt(SIGNS.indexOf(c));
  const ip = [52n, 44n, 36n, 28n].map((by) => Number((n >> by) & 255n));
  // only addresses inside a home
  if (!(ip[0] === 10 || ip[0] === 127 || (ip[0] === 192 && ip[1] === 168) || (ip[0] === 172 && ip[1] >= 16 && ip[1] <= 31))) return null;
  return { host: ip.join('.'), word: (n & 0xfffffffn).toString(16).padStart(7, '0') };
}

// data: what to hand over. Without it the TV hands over its own.
function visit({ code, data }) {
  const to = readCode(code), failed = () => new Error(T('The TV did not answer. Check the code, and that both are on the same network.'));
  if (!to) return Promise.reject(failed());
  return new Promise((ok, no) => {
    const body = data ? Buffer.from(JSON.stringify(data)) : null;
    const r = http.request({ host: to.host, port: PORT, path: '/', method: body ? 'POST' : 'GET', headers: { 'X-Code': to.word, 'Content-Length': body?.length || 0 }, timeout: 90000 }, (res) => {
      const all = [];
      let size = 0;
      res.on('data', (d) => { size += d.length; if (size > MOST) res.destroy(new Error('too long')); else all.push(d); });
      res.on('error', () => no(failed()));
      res.on('end', () => { try { if (res.statusCode !== 200) throw 0; ok(JSON.parse(Buffer.concat(all).toString('utf8'))); } catch (_) { no(failed()); } });
    });
    const slow = setTimeout(() => { if (!r.socket || r.socket.connecting) r.destroy(new Error('no answer')); }, 8000);
    r.on('close', () => clearTimeout(slow));
    r.on('timeout', () => r.destroy(new Error('no answer')));
    r.on('error', () => no(failed()));
    r.end(body);
  });
}

module.exports = { commands: { transfer_visit: visit }, readCode };
