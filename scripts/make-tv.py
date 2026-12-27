"""Builds the Android app for televisions and phones (one file): python scripts/make-tv.py [--debug]. Needs a JDK (JAVA_HOME) and the Android SDK (ANDROID_HOME) with build-tools and a platform.
Signs with the key in STREAMLIGN_KEYSTORE / STREAMLIGN_KEYPASS, or with a throw-away key kept in target/tv."""
import glob, json, os, re, shutil, subprocess, sys, zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R = lambda *p: os.path.join(ROOT, *p)
OUT = R('target', 'tv')
DEBUG = '--debug' in sys.argv
exe = lambda p: p + '.exe' if os.name == 'nt' else p
JAVA, SDK = os.environ['JAVA_HOME'], os.environ['ANDROID_HOME']
newest = lambda d: sorted(glob.glob(os.path.join(SDK, d, '*')), key=lambda p: [int(x) for x in re.findall(r'\d+', os.path.basename(p))])[-1]
TOOLS, JAR = newest('build-tools'), os.path.join(newest('platforms'), 'android.jar')
java = exe(os.path.join(JAVA, 'bin', 'java'))


def run(*a):
    r = subprocess.run([str(x) for x in a], capture_output=True, text=True, errors='replace')
    if r.returncode:
        sys.exit(f'{os.path.basename(str(a[0]))} failed:\n{r.stdout}\n{r.stderr}')
    return r.stdout


version = json.load(open(R('package.json'), encoding='utf-8'))['version']
code = sum(int(n) * k for n, k in zip(version.split('-')[0].split('.'), (10000, 100, 1)))
for d in ('assets', 'classes', 'dex'):
    shutil.rmtree(os.path.join(OUT, d), ignore_errors=True)
web = os.path.join(OUT, 'assets', 'web')
shutil.copytree(R('tv', 'web'), web)
os.makedirs(os.path.join(OUT, 'classes'))
os.makedirs(os.path.join(OUT, 'dex'))
for f in ('strings.js', 'i18n.js', 'kick-allchat.js', 'kick-extra.js', 'kick-chat.js', 'kick-find.js', 'kick-loudest.js', 'kick-menu.js', 'kick-hear.js', 'kick-align.js', 'kick-watch.js', 'kick-captions.js', 'kick-shot.js', 'kick-upscale.js', 'kick-shared.js', 'kick-room.js', 'kick-qr.js', 'kick-sync.js', 'kick-sync.css', 'icon.png'):
    shutil.copy2(R('ui', f), web)
shutil.copytree(R('ui', 'locales'), os.path.join(web, 'locales'))
shutil.copy2(R('ui', 'vendor', 'hls.min.js'), web)
for f in ('LICENSE', 'NOTICE.md'):
    shutil.copy2(R(f), os.path.join(OUT, 'assets'))
# the program's own Kick code, given the few parts of Node it asks for (web/shims.js)
for f in ('kick', 'kick-sync'):
    src = open(R('electron', f + '.js'), encoding='utf-8').read()
    with open(os.path.join(web, f'desktop-{f}.js'), 'w', encoding='utf-8', newline='\n') as o:
        o.write('export default function (require, module, process, __dirname) {\n' + src + '\n}\n')

unsigned, aligned, apk = (os.path.join(OUT, n) for n in ('unsigned.apk', 'aligned.apk', f'Streamlign-TV-{version}.apk'))
run(exe(os.path.join(TOOLS, 'aapt2')), 'compile', '--dir', R('tv', 'res'), '-o', os.path.join(OUT, 'res.zip'))
run(exe(os.path.join(TOOLS, 'aapt2')), 'link', '-I', JAR, '--manifest', R('tv', 'AndroidManifest.xml'), '-A', os.path.join(OUT, 'assets'), '-o', unsigned, '--min-sdk-version', '26',
    '--target-sdk-version', re.search(r'android-(\d+)', JAR)[1], '--version-code', code, '--version-name', version, *(['--debug-mode'] if DEBUG else []), os.path.join(OUT, 'res.zip'))
run(exe(os.path.join(JAVA, 'bin', 'javac')), '--release', '11', '-Xlint:-options', '-cp', JAR, '-d', os.path.join(OUT, 'classes'), *glob.glob(R('tv', 'src', '**', '*.java'), recursive=True))
run(java, '-cp', os.path.join(TOOLS, 'lib', 'd8.jar'), 'com.android.tools.r8.D8', '--release', '--lib', JAR, '--min-api', '26', '--output', os.path.join(OUT, 'dex'), *glob.glob(os.path.join(OUT, 'classes', '**', '*.class'), recursive=True))
with zipfile.ZipFile(unsigned, 'a', zipfile.ZIP_DEFLATED) as z:
    z.write(os.path.join(OUT, 'dex', 'classes.dex'), 'classes.dex')
run(exe(os.path.join(TOOLS, 'zipalign')), '-f', '4', unsigned, aligned)
key, word = os.environ.get('STREAMLIGN_KEYSTORE'), os.environ.get('STREAMLIGN_KEYPASS')
if not key:
    key, word = os.path.join(OUT, 'test.keystore'), 'streamlign'
    if not os.path.exists(key):
        run(exe(os.path.join(JAVA, 'bin', 'keytool')), '-genkeypair', '-keystore', key, '-storepass', word, '-keypass', word, '-alias', 'streamlign', '-keyalg', 'RSA', '-keysize', '3072', '-validity', '10000', '-dname', 'CN=Streamlign')
os.environ['KEYPASS_'] = word
run(java, '-jar', os.path.join(TOOLS, 'lib', 'apksigner.jar'), 'sign', '--ks', key, '--ks-pass', 'env:KEYPASS_', '--out', apk, aligned)
print(run(java, '-jar', os.path.join(TOOLS, 'lib', 'apksigner.jar'), 'verify', '--print-certs', apk).splitlines()[0])
print('ready', apk, os.path.getsize(apk) // 1024, 'KB')
