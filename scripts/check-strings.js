'use strict';
// Every language must have every line, with the same {placeholders}; every T('…') in the code must exist in the English list.
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');

import(pathToFileURL(path.join(root, 'ui/strings.js'))).then(({ tables }) => {
  const { EN, ...rest } = tables();
  const holes = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
  let bad = 0;
  const say = (...a) => { bad++; console.log(...a); };
  if (new Set(EN).size !== EN.length) say('repeated English line', EN.filter((x, i) => EN.indexOf(x) !== i));
  for (const [l, t] of Object.entries(rest)) {
    if (t.length !== EN.length) say(l, 'has', t.length, 'lines, not', EN.length);
    t.forEach((s, i) => { if (holes(s) !== holes(EN[i] || '')) say(l, i + 1, EN[i], '=>', s); });
  }
  const used = new Set();
  for (const dir of ['ui', 'electron', 'tv/web']) {
    if (!fs.existsSync(path.join(root, dir))) continue;
    for (const f of fs.readdirSync(path.join(root, dir)).filter((x) => /\.(js|html)$/.test(x) && x !== 'strings.js')) {
      const text = fs.readFileSync(path.join(root, dir, f), 'utf8').replace(f === 'kick-sync.js' && dir === 'ui' ? /\btr\('/g : /$^/, "T('");
      for (const m of text.matchAll(/(?<![\w$.])T\('((?:[^'\\]|\\.)*)'/g)) { used.add(m[1]); if (!EN.includes(m[1])) say(f, 'uses an unknown text:', m[1]); }
      for (const m of text.matchAll(/data-t(?:-title|-ph)?="([^"]+)"/g)) { used.add(m[1]); if (!EN.includes(m[1])) say(f, 'uses an unknown text:', m[1]); }
    }
  }
  console.log(`${EN.length} texts, ${Object.keys(rest).length + 1} languages, ${bad} problems; not used by T(): ${EN.filter((x) => !used.has(x)).length}`);
  process.exit(bad ? 1 : 0);
});
