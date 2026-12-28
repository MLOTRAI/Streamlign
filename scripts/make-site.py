"""Writes the web page of the project (docs/index.html, docs/ar/index.html and its pictures) from one pattern and two sets of texts. Needs Pillow."""
import html, json, os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = lambda *p: os.path.join(ROOT, 'docs', *p)
HOME, REPO = 'https://mlotrai.github.io/Streamlign/', 'https://github.com/MLOTRAI/Streamlign'

TEXT = {
    'en': dict(
        dir='ltr', path='', other='ar', other_name='العربية', readme=REPO + '#readme',
        title='Streamlign: watch several Kick streams in sync',
        about='Free program for Windows, Android and Google TV. Plays up to six Kick streams or recordings on one clock, each with its chat.',
        h1='Several Kick streams.<br>One clock.',
        lead='When friends play together and each of them streams it, Streamlign plays all of their views at the same real moment, each with its chat. Seek in one and the others follow.',
        get='Download', code='See the code', free='Free, no account needed. Windows, Android and Google TV.',
        together_alt='Two streams of one match side by side in Streamlign, each with its chat, above a shared timeline',
        s1='It finds the shared part for you',
        p1='Type the names of two channels or more. Streamlign looks through their recordings, shows when they were live together, and lines the videos up.',
        list1=['Up to six live streams or recordings at once', 'Small differences are corrected by comparing the sound', 'Chats merged, side by side, or under each video', 'Watch with friends: send a code, and everyone sees the same moment'],
        s2='Go straight to the best moments',
        p2='The chat shows when something happened. Jump to its busiest moments, or turn the ones you choose into one video on Windows.',
        moments_alt='The window for choosing the best moments of an evening, with a picture of each',
        s3='On the phone and the TV too',
        p3='Pages made for touch and for a remote. Your phone can also be the remote of the TV: scan a code, nothing to install.',
        phone_alt='Streamlign on a phone: categories, two streams together, and the remote for the TV',
        dl='Download', latest='Latest version', all='All versions and notes',
        files=[('win', 'Windows 10 or 11', 'Installer, needs no administrator'), ('zip', 'Windows, without installing', 'Extract and run'), ('phone', 'Android phone or tablet', 'Android 8 or newer'), ('tv', 'Google TV or Android TV', 'Android 8 or newer')],
        trust='Before you install',
        qa=[('Windows may warn you', 'The installer is not signed, because a certificate costs money. All of the code is public, and GitHub shows the SHA-256 of every file so you can check yours.'),
            ('Nothing is collected about you', f'There is no server of ours. The other services it talks to, and when, are listed in the <a href="{REPO}#privacy">privacy part</a> of the project page.'),
            ('Phones and TVs', f'So far it was tested mostly on an emulator. If something looks wrong on your device, <a href="{REPO}/issues/new/choose">please tell us</a>.'),
            ('15 languages', 'Among them English, Arabic, Spanish, French, German, Turkish, Portuguese and Japanese.')],
        foot='An unofficial, open source program (AGPL-3.0), based on XtraPlus Desktop. Not affiliated with Kick.'),
    'ar': dict(
        dir='rtl', path='ar/', other='en', other_name='English', readme=REPO + '/blob/main/docs/README.ar.md',
        title='Streamlign: شاهد عدة بثوث من Kick متزامنة',
        about='برنامج مجاني لويندوز وأندرويد وGoogle TV. يعرض حتى ستة بثوث أو تسجيلات من Kick على ساعة واحدة، مع دردشة كل منها.',
        h1='عدة بثوث من Kick.<br>ساعة واحدة.',
        lead='عندما يلعب الأصدقاء معًا ويبثّ كل منهم من عنده، يعرض Streamlign كل الزوايا في اللحظة الحقيقية نفسها، مع دردشة كل بث. قدّم أحدها فتتبعه البقية.',
        get='تنزيل', code='الكود المصدري', free='مجاني ولا يحتاج إلى حساب. لويندوز وأندرويد وGoogle TV.',
        together_alt='بثّان لمباراة واحدة جنبًا إلى جنب في Streamlign، مع دردشة كل منهما فوق خط زمني مشترك',
        s1='يجد لك الوقت المشترك',
        p1='اكتب اسم قناتين أو أكثر. يبحث Streamlign في تسجيلاتها، ويعرض متى كانت تبثّ معًا، ثم يطابق الفيديوهات.',
        list1=['حتى ستة بثوث مباشرة أو تسجيلات معًا', 'يصحّح الفروق الصغيرة بمقارنة الصوت', 'الدردشات مدمجة، أو جنبًا إلى جنب، أو تحت كل فيديو', 'شاهد مع أصدقائك: أرسل رمزًا فيرى الجميع اللحظة نفسها'],
        s2='انتقل مباشرة إلى أقوى اللحظات',
        p2='تكشف الدردشة متى حدث شيء مهم. انتقل إلى أكثر لحظاتها نشاطًا، أو اجمع ما تختاره منها في فيديو واحد على ويندوز.',
        moments_alt='نافذة اختيار أقوى لحظات السهرة، مع صورة لكل لحظة',
        s3='على الهاتف والتلفاز أيضًا',
        p3='صفحات مصمّمة للّمس ولجهاز التحكم. ويمكن أن يصبح هاتفك جهاز تحكم للتلفاز: امسح الرمز، دون تثبيت أي شيء.',
        phone_alt='Streamlign على الهاتف: الفئات، وبثّان معًا، وجهاز التحكم بالتلفاز',
        dl='التنزيل', latest='أحدث إصدار', all='كل الإصدارات وملاحظاتها',
        files=[('win', 'ويندوز 10 أو 11', 'مثبّت لا يحتاج إلى صلاحيات المسؤول'), ('zip', 'ويندوز دون تثبيت', 'فك الضغط ثم شغّل'), ('phone', 'هاتف أو جهاز لوحي أندرويد', 'أندرويد 8 أو أحدث'), ('tv', 'Google TV أو Android TV', 'أندرويد 8 أو أحدث')],
        trust='قبل التثبيت',
        qa=[('قد يحذّرك ويندوز', 'المثبّت غير موقّع لأن شهادة التوقيع مكلفة. الكود كله منشور، ويعرض GitHub بصمة SHA-256 لكل ملف لتتحقق من ملفك.'),
            ('لا نجمع عنك شيئًا', f'ليس لدينا خادم. الخدمات الأخرى التي يتصل بها البرنامج، ومتى يتصل بها، مذكورة في <a href="{REPO}/blob/main/docs/README.ar.md">صفحة المشروع</a>.'),
            ('الهاتف والتلفاز', f'جُرّب حتى الآن على محاكٍ في الغالب. إن لاحظت خللًا على جهازك <a href="{REPO}/issues/new/choose">فأخبرنا</a>.'),
            ('15 لغة', 'منها العربية والإنجليزية والإسبانية والفرنسية والألمانية والتركية والبرتغالية واليابانية.')],
        foot='برنامج غير رسمي ومفتوح المصدر (AGPL-3.0)، مبني على XtraPlus Desktop. لا علاقة له بشركة Kick.'),
}


def picture(name, lang, alt, first=False):
    src = name + ('-ar' if lang == 'ar' else '')
    im = Image.open(D('images', src + '.png')).convert('RGB')
    im.save(D('site', src + '.webp'), quality=82, method=6)
    return f'<img src="{"../" if lang == "ar" else ""}site/{src}.webp" width="{im.width}" height="{im.height}" alt="{html.escape(alt)}"' + (' fetchpriority="high">' if first else ' loading="lazy">')


def page(lang):
    t = TEXT[lang]
    up = '../' if lang == 'ar' else ''
    data = {'@context': 'https://schema.org', '@type': 'SoftwareApplication', 'name': 'Streamlign', 'url': HOME + t['path'], 'description': t['about'], 'applicationCategory': 'MultimediaApplication',
            'operatingSystem': 'Windows, Android, Android TV', 'isAccessibleForFree': True, 'license': REPO + '/blob/main/LICENSE', 'downloadUrl': REPO + '/releases/latest', 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'USD'}}
    files = '\n'.join(f'<li><a data-file="{k}" href="{REPO}/releases/latest"><b>{n}</b><span>{d}</span></a></li>' for k, n, d in t['files'])
    qa = '\n'.join(f'<div><dt>{q}</dt><dd>{a}</dd></div>' for q, a in t['qa'])
    points = '\n'.join(f'<li>{x}</li>' for x in t['list1'])
    return f'''<!DOCTYPE html>
<html lang="{lang}" dir="{t['dir']}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{t['title']}</title>
<meta name="description" content="{t['about']}">
<meta name="theme-color" content="#0b0e11">
<link rel="canonical" href="{HOME}{t['path']}">
<link rel="alternate" hreflang="en" href="{HOME}">
<link rel="alternate" hreflang="ar" href="{HOME}ar/">
<link rel="alternate" hreflang="x-default" href="{HOME}">
<meta property="og:type" content="website">
<meta property="og:title" content="{t['title']}">
<meta property="og:description" content="{t['about']}">
<meta property="og:url" content="{HOME}{t['path']}">
<meta property="og:image" content="{HOME}images/social.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="{up}site/icon.png">
<link rel="stylesheet" href="{up}site/site.css">
<script type="application/ld+json">{json.dumps(data, ensure_ascii=False)}</script>
<script src="{up}site/site.js" defer></script>
</head>
<body>
<header>
<a class="name" href="{HOME if lang == 'en' else HOME + 'ar/'}"><img src="{up}site/icon.png" width="32" height="32" alt=""><span dir="ltr">Streamlign</span></a>
<nav><a href="{'ar/' if lang == 'en' else '../'}" lang="{t['other']}" hreflang="{t['other']}">{t['other_name']}</a><a href="{t['readme']}">GitHub</a></nav>
</header>
<main>
<section class="top">
<h1>{t['h1']}</h1>
<p class="lead">{t['lead']}</p>
<p class="go"><a class="main" data-file="auto" href="{REPO}/releases/latest">{t['get']}</a><a class="second" href="{REPO}">{t['code']}</a></p>
<p class="small">{t['free']}</p>
<div class="clock" aria-hidden="true"><i></i><i></i><b></b></div>
{picture('together', lang, t['together_alt'], True)}
</section>
<section class="words">
<h2>{t['s1']}</h2>
<div><p>{t['p1']}</p>
<ul>
{points}
</ul></div>
</section>
<section class="show">
<div><h2>{t['s2']}</h2><p>{t['p2']}</p></div>
{picture('moments', lang, t['moments_alt'])}
</section>
<section class="show">
<div><h2>{t['s3']}</h2><p>{t['p3']}</p></div>
{picture('phone', lang, t['phone_alt'])}
</section>
<section id="download">
<h2>{t['dl']}</h2>
<p class="small">{t['latest']} <bdi id="version"></bdi> · <a href="{REPO}/releases">{t['all']}</a></p>
<ul class="files">
{files}
</ul>
</section>
<section>
<h2>{t['trust']}</h2>
<dl>
{qa}
</dl>
</section>
</main>
<footer><p>{t['foot']}</p></footer>
</body>
</html>
'''


CSS = '''/* the colours of the program; green and blue are the two streams on one clock */
:root { --bg: #0b0e11; --line: #232a30; --text: #eef2f5; --dim: #a3aeb8; --one: #34b75a; --two: #4c8fe0; color-scheme: dark; }
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: var(--text); font: 1.0625rem/1.65 Inter, "Segoe UI", system-ui, -apple-system, Roboto, "Noto Sans Arabic", sans-serif; }
header, main, footer { width: min(1120px, 100% - 2.5rem); margin-inline: auto; }
a { color: inherit; text-underline-offset: .2em; text-decoration-color: var(--dim); }
a:hover { text-decoration-color: currentColor; }
:focus-visible { outline: 3px solid var(--two); outline-offset: 3px; border-radius: 6px; }
img { display: block; max-width: 100%; height: auto; }
header { display: flex; justify-content: space-between; align-items: center; gap: 1rem; padding-block: 1.25rem; }
header a { text-decoration: none; }
.name { display: flex; align-items: center; gap: .6rem; font-weight: 700; font-size: 1.15rem; }
nav { display: flex; gap: .25rem; }
nav a { padding: .55rem .75rem; color: var(--dim); }
nav a:hover { color: var(--text); }
h1, h2 { line-height: 1.15; text-wrap: balance; margin: 0; }
h1 { font-size: clamp(2.3rem, 7vw, 4.4rem); font-weight: 750; letter-spacing: -.025em; }
h2 { font-size: clamp(1.5rem, 3vw, 2.1rem); font-weight: 700; letter-spacing: -.01em; }
:lang(ar) h1, :lang(ar) h2 { letter-spacing: 0; line-height: 1.35; }
section { padding-block: clamp(2.5rem, 6vw, 4.5rem); }
.top { padding-block-start: clamp(1.5rem, 5vw, 4rem); }
.lead { max-width: 40em; font-size: 1.2rem; color: var(--dim); margin-block: 1.25rem 1.75rem; }
.go { display: flex; flex-wrap: wrap; gap: .75rem; margin: 0; }
.go a { padding: .8rem 1.5rem; border-radius: 10px; font-weight: 650; text-decoration: none; border: 1px solid var(--line); }
.go .main { background: #1c8740; border-color: #1c8740; color: #fff; }
.go .main:hover { background: #21994a; }
.go .second:hover { border-color: var(--dim); }
.small { color: var(--dim); font-size: .95rem; }
.top img, .show img { border: 1px solid var(--line); border-radius: 12px; }
/* two recordings that began at different times, under one hand */
.clock { position: relative; margin-block: 2.5rem 1.5rem; display: grid; gap: 8px; direction: ltr; padding-block: 8px; }
.clock i { height: 12px; border-radius: 4px; background: linear-gradient(90deg, var(--c) var(--at), color-mix(in srgb, var(--c) 45%, var(--bg)) var(--at)); }
.clock i:nth-child(1) { --c: var(--one); --at: 52%; margin-inline-end: 12%; }
.clock i:nth-child(2) { --c: var(--two); --at: 39%; margin-inline-start: 15%; margin-inline-end: 6%; }
.clock b { position: absolute; inset-block: 0; left: 45.8%; width: 3px; border-radius: 2px; background: #fff; }
.words { display: grid; gap: 1.25rem 4rem; }
.words p { margin-block: 0 1rem; }
.words ul { margin: 0; padding-inline-start: 1.2em; color: var(--dim); }
.words li { margin-block: .4em; }
.words li::marker { color: var(--one); }
.show { display: grid; gap: 1.75rem 3rem; align-items: center; }
.show p { color: var(--dim); margin-block: 1rem 0; }
.files { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--line); }
.files a { display: flex; flex-wrap: wrap; justify-content: space-between; gap: .1rem 1.5rem; padding: 1rem .5rem; border-bottom: 1px solid var(--line); text-decoration: none; }
.files a:hover { background: #12171b; }
.files span { color: var(--dim); }
.files .yours b { color: var(--one); }
dl { display: grid; gap: 1.5rem 3rem; margin: 1.5rem 0 0; }
dt { font-weight: 650; }
dd { margin: .3rem 0 0; color: var(--dim); }
footer { border-top: 1px solid var(--line); padding-block: 1.5rem 3rem; color: var(--dim); font-size: .95rem; }
@media (min-width: 800px) {
  .words { grid-template-columns: 2fr 3fr; }
  .show { grid-template-columns: 2fr 3fr; }
  dl { grid-template-columns: 1fr 1fr; }
}
'''

JS = '''// Points the links at the files of the latest version. Without it they lead to the page of the latest version.
(async () => {
  const ends = { win: /Setup.*\\.exe$/, zip: /Windows.*\\.zip$/, phone: /Android.*\\.apk$/, tv: /TV.*\\.apk$/ };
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
'''


def write(path, text):
    with open(D(path), 'w', encoding='utf-8', newline='\n') as f:
        f.write(text)


for d in ('site', 'ar'):
    os.makedirs(D(d), exist_ok=True)
Image.open(os.path.join(ROOT, 'electron', 'icons', 'icon.png')).resize((128, 128), Image.LANCZOS).save(D('site', 'icon.png'), optimize=True)
write('index.html', page('en'))
write(os.path.join('ar', 'index.html'), page('ar'))
write(os.path.join('site', 'site.css'), CSS)
write(os.path.join('site', 'site.js'), JS)
write('.nojekyll', '')
write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'<url><loc>{HOME}{TEXT[l]["path"]}</loc></url>\n' for l in TEXT) + '</urlset>\n')
print('ready', D('index.html'))
