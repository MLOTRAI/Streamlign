'use strict';
// Gets ffmpeg, the free tool that joins and cuts videos, when it is not on this computer yet.
// One known file of its official Windows builds, checked before it is used; only the tool itself and its licence are kept.

const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { execFile } = require('child_process');
const { net } = require('electron');
const { T } = require('../ui/strings.js');

const NAME = 'ffmpeg-9.0.2-essentials_build', SIZE = 114768076;
const URL_ = `https://github.com/GyanD/codexffmpeg/releases/download/9.0.2/${NAME}.zip`;
const SUM = '60f467265b1e312373dbcd92200c2618a74850f98d3d078e94296bb3fa2047ba';

let folder = '', busy = null, share = 0, stop = null;
const exe = () => path.join(folder, 'ffmpeg.exe');
const run = (file, args) => new Promise((ok, no) => execFile(file, args, { windowsHide: true, timeout: 120000 }, (e, out) => (e ? no(e) : ok(out))));

async function get() {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'streamlign-tool-')), zip = path.join(temp, 'tool.zip');
  const halt = new AbortController();
  stop = () => halt.abort();
  share = 0;
  try {
    const free = fs.statfsSync(temp);
    if (free.bavail * free.bsize < SIZE * 3) throw new Error(T('Not enough free space on this disk'));
    const r = await net.fetch(URL_, { signal: halt.signal });
    if (!r.ok) throw new Error(T('The download failed. Check the connection and try again.'));
    const sum = crypto.createHash('sha256'), file = fs.createWriteStream(zip);
    let got = 0;
    try {
      for await (const part of r.body) {
        got += part.length;
        if (got > SIZE) break;
        sum.update(part);
        if (!file.write(part)) await new Promise((ok, no) => { file.once('drain', ok); file.once('error', no); });
        share = got / SIZE;
      }
    } finally { await new Promise((ok) => file.end(ok)); }
    if (got !== SIZE || sum.digest('hex') !== SUM) throw new Error(T('The download failed. Check the connection and try again.'));
    await run(path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe'), ['-xf', zip, '-C', temp, `${NAME}/bin/ffmpeg.exe`, `${NAME}/LICENSE`]);
    const made = path.join(temp, NAME, 'bin', 'ffmpeg.exe');
    if (!/^ffmpeg version/.test(await run(made, ['-version']))) throw new Error(T('Something went wrong'));
    fs.mkdirSync(folder, { recursive: true });
    fs.copyFileSync(path.join(temp, NAME, 'LICENSE'), path.join(folder, 'ffmpeg-LICENSE.txt'));
    fs.copyFileSync(made, exe() + '.new');
    fs.renameSync(exe() + '.new', exe());
  } catch (e) {
    throw halt.signal.aborted ? new Error(T('Cancel')) : e;
  } finally { stop = null; fs.rmSync(temp, { recursive: true, force: true }); }
  return null;
}

module.exports = {
  exe,
  commands: {
    tool_state: async () => ({ have: Boolean(require('./kick-sync').findFfmpeg()), busy: Boolean(busy), share, size: SIZE }),
    tool_get: () => (busy ||= get().finally(() => { busy = null; })),
    tool_stop: async () => { stop?.(); return null; },
  },
  start({ dataDir }) { folder = path.join(dataDir, 'tools'); },
  stop() { stop?.(); },
};
