"""Builds the ready-to-run folder: python scripts/make-app.py [target folder]. Needs node_modules/electron and target/release/xtra-backend.exe."""
import ctypes, json, os, shutil, struct, sys
from ctypes import wintypes as w

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, '..', 'Streamlign'))
R = lambda *p: os.path.join(ROOT, *p)
O = lambda *p: os.path.join(OUT, *p)


def version(fixed):
    """The details Windows shows for the program file, around the fixed numbers of the original."""
    v = json.load(open(R('package.json'), encoding='utf-8'))['version']
    nums = [int(x) for x in (v.split('-')[0] + '.0.0.0').split('.')[:4]]
    fixed = fixed[:8] + struct.pack('<4I', nums[0] << 16 | nums[1], nums[2] << 16 | nums[3], nums[0] << 16 | nums[1], nums[2] << 16 | nums[3]) + fixed[24:]
    pad = lambda b: b + b'\0' * (-len(b) % 4)
    def node(key, value, kids, text):
        head = pad(b'\0' * 6 + (key + '\0').encode('utf-16le'))
        raw = (value + '\0').encode('utf-16le') if text and value else value or b''
        body = head + raw
        for x in kids:
            body = pad(body) + x
        return struct.pack('<3H', len(body), len(raw) // 2 if text else len(raw), int(text)) + body[6:]
    texts = {'FileDescription': 'Streamlign', 'ProductName': 'Streamlign', 'InternalName': 'Streamlign', 'OriginalFilename': 'Streamlign.exe',
             'FileVersion': v, 'ProductVersion': v, 'CompanyName': 'Streamlign (unofficial)', 'LegalCopyright': 'AGPL-3.0, based on XtraPlus Desktop. Runs on Electron.'}
    return node('VS_VERSION_INFO', fixed, [
        node('StringFileInfo', '', [node('040904b0', '', [node(a, b, [], True) for a, b in texts.items()], True)], True),
        node('VarFileInfo', '', [node('Translation', struct.pack('<2H', 1033, 1200), [], False)], True)], False)


def brand(exe, ico):
    k = ctypes.WinDLL('kernel32', use_last_error=True)
    k.LoadLibraryExW.restype = k.FindResourceExW.restype = k.LoadResource.restype = k.LockResource.restype = k.BeginUpdateResourceW.restype = ctypes.c_void_p
    k.LoadLibraryExW.argtypes = [w.LPCWSTR, ctypes.c_void_p, w.DWORD]
    k.FindResourceExW.argtypes = [ctypes.c_void_p, ctypes.c_void_p, ctypes.c_void_p, w.WORD]
    k.LoadResource.argtypes = k.SizeofResource.argtypes = [ctypes.c_void_p, ctypes.c_void_p]
    k.LockResource.argtypes = k.FreeLibrary.argtypes = [ctypes.c_void_p]
    k.UpdateResourceW.argtypes = [ctypes.c_void_p, ctypes.c_void_p, ctypes.c_void_p, w.WORD, ctypes.c_void_p, w.DWORD]
    k.EndUpdateResourceW.argtypes = [ctypes.c_void_p, w.BOOL]
    m = k.LoadLibraryExW(exe, None, 2)
    r = k.FindResourceExW(m, 16, 1, 1033)
    old = ctypes.string_at(k.LockResource(k.LoadResource(m, r)), k.SizeofResource(m, r)) if r else None
    k.FreeLibrary(m)
    h = k.BeginUpdateResourceW(exe, False)
    def put(kind, name, data):
        if not k.UpdateResourceW(h, kind, name, 1033, data, len(data)):
            raise ctypes.WinError(ctypes.get_last_error())
    b = open(ico, 'rb').read()
    n, = struct.unpack_from('<H', b, 4)
    group = struct.pack('<3H', 0, 1, n)
    for i in range(n):
        head, size, at = b[6 + 16 * i:14 + 16 * i], *struct.unpack_from('<2I', b, 14 + 16 * i)
        put(3, 200 + i, b[at:at + size])
        group += head + struct.pack('<IH', size, 200 + i)
    put(14, 1, group)
    if old:
        put(16, 1, version(old[40:92]))
    if not k.EndUpdateResourceW(h, False):
        raise ctypes.WinError(ctypes.get_last_error())


for d in ('data',):
    if os.path.isdir(O(d)):
        print('keeping', O(d))
shutil.copytree(R('node_modules', 'electron', 'dist'), OUT, dirs_exist_ok=True)
os.replace(O('electron.exe'), O('Streamlign.exe'))
if os.path.exists(O('resources', 'default_app.asar')):
    os.remove(O('resources', 'default_app.asar'))
brand(O('Streamlign.exe'), R('electron', 'icons', 'icon.ico'))
os.replace(O('LICENSE'), O('LICENSE.electron.txt'))
for d in ('electron', 'ui'):
    shutil.rmtree(O('resources', 'app', d), ignore_errors=True)
    shutil.copytree(R(d), O('resources', 'app', d))
shutil.copy2(R('package.json'), O('resources', 'app', 'package.json'))
os.makedirs(O('resources', 'bin'), exist_ok=True)
shutil.copy2(R('target', 'release', 'xtra-backend.exe'), O('resources', 'bin', 'xtra-backend.exe'))
for f in ('LICENSE', 'NOTICE.md', 'README.md'):
    shutil.copy2(R(f), O(f))
print('ready', O('Streamlign.exe'))
