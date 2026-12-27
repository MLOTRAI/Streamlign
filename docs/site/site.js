// Points the links at the files of the latest version. Without it they lead to the page of the latest version.
(async () => {
  const ends = { win: /Setup.*\.exe$/, zip: /Windows.*\.zip$/, phone: /Android.*\.apk$/, tv: /TV.*\.apk$/ };
  const ua = navigator.userAgent;
  const mine = /Android/.test(ua) ? (/TV|BRAVIA|AFT/.test(ua) ? 'tv' : 'phone') : /Windows/.test(ua) ? 'win' : '';
  document.querySelector(`.files [data-file="${mine || 'none'}"]`)?.classList.add('yours');
  const main = document.querySelector('[data-file="auto"]');
  if (!mine) main.href = '#download';
  try {
    const r = await fetch('https://api.github.com/repos/MLOTRAI/Streamlign/releases/latest');
    if (!r.ok) return;
    const v = await r.json();
    document.getElementById('version').textContent = v.tag_name.slice(1);
    const url = (k) => v.assets.find((a) => ends[k]?.test(a.name))?.browser_download_url;
    for (const a of document.querySelectorAll('.files [data-file]')) a.href = url(a.dataset.file) || a.href;
    if (mine) main.href = url(mine) || main.href;
  } catch { /* the plain links stay */ }
})();
