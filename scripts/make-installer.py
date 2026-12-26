"""Builds the Windows installer: python scripts/make-installer.py [program folder]. Needs Pillow, NSIS 3 (makensis on the PATH, or its path in MAKENSIS)
and the folder made by scripts/make-app.py."""
import json, os, shutil, subprocess, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APP = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, '..', 'Streamlign'))
OUT = os.path.join(ROOT, 'target', 'installer')
version = json.load(open(os.path.join(ROOT, 'package.json'), encoding='utf-8'))['version']
nsis = os.environ.get('MAKENSIS') or shutil.which('makensis') or os.path.expandvars(r'%ProgramFiles(x86)%\NSIS\makensis.exe')
if os.path.exists(os.path.join(APP, 'data')):
    sys.exit(f'{APP} holds a data folder: build from a clean copy, never from one that was used')

# text, in the order: close the program / remove settings too? / desktop shortcut
TEXT = {
    'English': ('Streamlign is running. Close it (also from the tray beside the clock), then try again.', 'Remove your settings, follows and history too?', 'Create a desktop shortcut'),
    'Arabic': ('برنامج Streamlign يعمل الآن. أغلقه (ومن جانب الساعة أيضًا) ثم أعد المحاولة.', 'هل تريد حذف إعداداتك ومتابَعاتك وسجلك أيضًا؟', 'إنشاء اختصار على سطح المكتب'),
    'French': ('Streamlign est ouvert. Fermez-le (aussi près de l’horloge), puis réessayez.', 'Supprimer aussi vos réglages, suivis et historique ?', 'Créer un raccourci sur le bureau'),
    'German': ('Streamlign läuft. Schließen Sie es (auch neben der Uhr) und versuchen Sie es erneut.', 'Auch Einstellungen, gefolgte Kanäle und Verlauf löschen?', 'Desktop-Verknüpfung erstellen'),
    'Spanish': ('Streamlign está abierto. Ciérrelo (también junto al reloj) e inténtelo de nuevo.', '¿Eliminar también sus ajustes, seguidos e historial?', 'Crear un acceso directo en el escritorio'),
    'Italian': ('Streamlign è aperto. Chiudilo (anche vicino all’orologio) e riprova.', 'Eliminare anche impostazioni, canali seguiti e cronologia?', 'Crea un collegamento sul desktop'),
    'PortugueseBR': ('O Streamlign está aberto. Feche-o (também ao lado do relógio) e tente novamente.', 'Remover também suas configurações, seguidos e histórico?', 'Criar um atalho na área de trabalho'),
    'Russian': ('Streamlign запущен. Закройте его (в том числе рядом с часами) и повторите попытку.', 'Удалить также настройки, подписки и историю?', 'Создать ярлык на рабочем столе'),
    'Polish': ('Streamlign jest uruchomiony. Zamknij go (także obok zegara) i spróbuj ponownie.', 'Usunąć także ustawienia, obserwowane kanały i historię?', 'Utwórz skrót na pulpicie'),
    'Turkish': ('Streamlign çalışıyor. Kapatın (saatin yanından da) ve yeniden deneyin.', 'Ayarlarınız, takip ettikleriniz ve geçmişiniz de silinsin mi?', 'Masaüstü kısayolu oluştur'),
    'Galician': ('Streamlign está aberto. Pécheo (tamén a carón do reloxo) e ténteo de novo.', 'Eliminar tamén os axustes, seguidos e historial?', 'Crear un atallo no escritorio'),
    'Indonesian': ('Streamlign sedang berjalan. Tutup (juga di samping jam), lalu coba lagi.', 'Hapus juga pengaturan, kanal yang diikuti, dan riwayat?', 'Buat pintasan di desktop'),
    'Japanese': ('Streamlign が実行中です。終了してから(時計の横のアイコンも)再試行してください。', '設定、フォロー、履歴も削除しますか?', 'デスクトップにショートカットを作成'),
    'SimpChinese': ('Streamlign 正在运行。请将其关闭(包括时钟旁的图标),然后重试。', '是否同时删除设置、关注和历史记录?', '创建桌面快捷方式'),
    'TradChinese': ('Streamlign 正在執行。請將其關閉(包括時鐘旁的圖示),然後重試。', '是否同時刪除設定、追蹤和歷史記錄?', '建立桌面捷徑'),
}

# the uninstaller removes exactly what was installed, never a whole folder somebody may have put other things in
files, folders, size = [], [], 0
for d, _, names in os.walk(APP):
    r = os.path.relpath(d, APP)
    if r != '.':
        folders.append(r)
    for n in names:
        files.append(n if r == '.' else os.path.join(r, n))
        size += os.path.getsize(os.path.join(d, n))
remove = [f'Delete "$INSTDIR\\{f}"' for f in files] + [f'RMDir "$INSTDIR\\{f}"' for f in sorted(folders, key=len, reverse=True)]
os.makedirs(OUT, exist_ok=True)
q = lambda s: s.replace('$', '$$').replace('"', '$\\"')
with open(os.path.join(OUT, 'parts.nsh'), 'w', encoding='utf-8-sig', newline='\r\n') as o:
    o.write(''.join(f'!insertmacro MUI_LANGUAGE "{l}"\n' for l in TEXT))
    for l, texts in TEXT.items():
        o.write(''.join(f'LangString {n} ${{LANG_{l.upper()}}} "{q(t)}"\n' for n, t in zip(('RUNNING', 'SETTINGS', 'DESKTOP'), texts)))
    o.write('!macro RemoveFiles\n' + '\n'.join('  ' + x for x in remove) + '\n!macroend\n')
side = Image.new('RGB', (328, 628), (11, 14, 17))
logo = Image.open(os.path.join(ROOT, 'electron', 'icons', 'icon.ico')).convert('RGBA').resize((180, 180), Image.LANCZOS)
side.paste(logo, (74, 200), logo)
side.save(os.path.join(OUT, 'side.bmp'))
exe = os.path.join(OUT, f'Streamlign-Setup-{version}.exe')
r = subprocess.run([nsis, '/V2', '/INPUTCHARSET', 'UTF8', f'/DVERSION={version}', f'/DAPP={APP}', f'/DEXE={exe}', f'/DPARTS={os.path.join(OUT, "parts.nsh")}', f'/DSIZE={size // 1024}',
                    f'/DICON={os.path.join(ROOT, "electron", "icons", "icon.ico")}', f'/DSIDE={os.path.join(OUT, "side.bmp")}', f'/DLICENSE={os.path.join(ROOT, "LICENSE")}', os.path.join(ROOT, 'scripts', 'installer.nsi')])
if r.returncode:
    sys.exit(r.returncode)
print('ready', exe, os.path.getsize(exe) // 2**20, 'MB')
