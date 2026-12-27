# Draws the icon of the program in every size: Windows, the pages, and Android (phone and TV). Needs Pillow.
import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R = lambda *p: os.path.join(ROOT, *p)
Z = 4                                   # drawn larger, then made smaller, for smooth edges
TOP, END, DARK = (62, 224, 116), (10, 138, 66), (6, 74, 38)


def ground(n):
    g = Image.new('RGB', (n, n))
    d = ImageDraw.Draw(g)
    for y in range(n):
        k = y / (n - 1)
        d.line([(0, y), (n, y)], fill=tuple(round(a + (b - a) * k) for a, b in zip(TOP, END)))
    return g.convert('RGBA')


def sign(n, small=False, part=1.0):
    """The two pictures, one before the other, on nothing. `part`: how much of the square they fill."""
    im = Image.new('RGBA', (n, n))
    s = n / 256 * part
    o = (n - 256 * s) / 2
    box = lambda x0, y0, x1, y1: [o + x0 * s, o + y0 * s, o + x1 * s, o + y1 * s]
    if small:                            # up to 24 pixels only the front picture can be read
        front, r, tri = (30, 58, 226, 198), 30, [(100, 88), (100, 168), (170, 128)]
    else:
        front, r, tri = (76, 100, 224, 204), 22, [(128, 124), (128, 180), (178, 152)]
        back = Image.new('RGBA', (n, n))
        d = ImageDraw.Draw(back)
        d.rounded_rectangle(box(32, 52, 180, 156), 22 * s, fill=(255, 255, 255, 120))
        d.rounded_rectangle(box(front[0] - 12, front[1] - 12, front[2] + 12, front[3] + 12), 32 * s, fill=(0, 0, 0, 0))
        im.alpha_composite(back)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle(box(*front), r * s, fill=(255, 255, 255, 255))
    pts = [(o + x * s, o + y * s) for x, y in tri]
    d.polygon(pts, fill=DARK + (255,))
    d.line(pts + pts[:2], fill=DARK + (255,), width=round(10 * s), joint='curve')
    return im


def icon(n):
    N = n * (Z if n > 64 else 16)
    im = ground(N)
    im.alpha_composite(sign(N, small=n <= 24))
    mask = Image.new('L', (N, N))
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, N - 1, N - 1], N * (0.2 if n <= 24 else 0.225), fill=255)
    im.putalpha(mask)
    return im.resize((n, n), Image.LANCZOS)


def ico(path, sizes):
    import io, struct
    parts = []
    for n in sizes:
        b = io.BytesIO()
        icon(n).save(b, 'PNG')
        parts.append(b.getvalue())
    at, head = 6 + 16 * len(sizes), struct.pack('<3H', 0, 1, len(sizes))
    for n, p in zip(sizes, parts):
        head += struct.pack('<4B2H2I', n % 256, n % 256, 0, 0, 1, 32, len(p), at)
        at += len(p)
    with open(path, 'wb') as f:
        f.write(head + b''.join(parts))


ico(R('electron', 'icons', 'icon.ico'), [16, 20, 24, 32, 40, 48, 64, 96, 128, 256])
for p in (R('electron', 'icons', 'icon.png'), R('ui', 'icon.png'), R('tv', 'res', 'drawable', 'icon.png')):
    icon(256).save(p)
# Android cuts its icons into its own shape, so the ground and the sign are apart
os.makedirs(R('tv', 'res', 'drawable-nodpi'), exist_ok=True)
os.makedirs(R('tv', 'res', 'mipmap-anydpi-v26'), exist_ok=True)
ground(432).convert('RGB').save(R('tv', 'res', 'drawable-nodpi', 'icon_ground.png'))
sign(432 * Z, part=0.62).resize((432, 432), Image.LANCZOS).save(R('tv', 'res', 'drawable-nodpi', 'icon_sign.png'))
with open(R('tv', 'res', 'mipmap-anydpi-v26', 'icon.xml'), 'w', newline='\n') as f:
    f.write('<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n'
            '    <background android:drawable="@drawable/icon_ground"/>\n    <foreground android:drawable="@drawable/icon_sign"/>\n</adaptive-icon>\n')
# the picture of the program in the first row of Android TV
W, H = 640 * 2, 360 * 2
b = ground(W).resize((W, H))
b.alpha_composite(sign(520), (60, 100))
d = ImageDraw.Draw(b)
f = ImageFont.truetype(os.path.join(os.environ.get('WINDIR', 'C:/Windows'), 'Fonts', 'segoeuib.ttf'), 132)
d.text((560, 350), 'Streamlign', font=f, fill='white', anchor='lm')
b.resize((640, 360), Image.LANCZOS).convert('RGB').save(R('tv', 'res', 'drawable', 'banner.png'))
print('icons drawn')
