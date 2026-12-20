#!/usr/bin/env python3
"""Menyesuaikan proyek Android hasil `npx cap add android`:
 - versi (versionName / versionCode) dari env VERSION
 - tanda tangan release dari keystore (env KS_FILE, KS_PASS, KS_ALIAS)
 - ikon launcher + latar adaptif, splash biru dengan logo
Dipanggil dari workflow GitHub. Bisa dicoba lokal:  VERSION=1.0.0 python3 scripts/android_patch.py
"""
import os, re, shutil, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
AND = ROOT / 'android'
APP = AND / 'app'
RES = APP / 'src/main/res'

if not APP.exists():
    sys.exit('Folder android/ belum ada. Jalankan dulu: npx cap add android')

version = os.environ.get('VERSION', '1.0.0').lstrip('v')
m = re.match(r'^(\d+)\.(\d+)\.(\d+)', version)
if not m:
    sys.exit(f'Format versi tidak valid: {version}')
major, minor, patch = (int(x) for x in m.groups())
version_code = major * 10000 + minor * 100 + patch

# ---------- build.gradle ----------
g = APP / 'build.gradle'
t = g.read_text(encoding='utf-8')
t = re.sub(r'versionCode \d+', f'versionCode {version_code}', t, count=1)
t = re.sub(r'versionName "[^"]*"', f'versionName "{version}"', t, count=1)

if 'signingConfigs' not in t:
    signing = '''    signingConfigs {
        release {
            if (System.getenv("KS_FILE")) {
                storeFile file(System.getenv("KS_FILE"))
                storePassword System.getenv("KS_PASS")
                keyAlias System.getenv("KS_ALIAS")
                keyPassword System.getenv("KS_PASS")
            }
        }
    }
    buildTypes {'''
    t = t.replace('    buildTypes {', signing, 1)
    t = t.replace('        release {\n            minifyEnabled false',
                  '        release {\n            if (System.getenv("KS_FILE")) { signingConfig signingConfigs.release }\n            minifyEnabled false', 1)
g.write_text(t, encoding='utf-8')

# ---------- ikon ----------
src = ROOT / 'resources/android'
if not (src / 'splash_logo.png').exists():
    # folder resources/android hilang: buat ulang otomatis dari gambar sumber
    from PIL import Image, ImageDraw
    base = ROOT / 'resources'
    icon = Image.open(base / 'icon.png').convert('RGBA')
    fgi = Image.open(base / 'icon-foreground.png').convert('RGBA')
    logo = Image.open(base / 'logo.png').convert('RGBA')
    msk = Image.new('L', (1024, 1024), 0)
    ImageDraw.Draw(msk).ellipse([0, 0, 1023, 1023], fill=255)
    rnd = Image.new('RGBA', (1024, 1024), (0, 0, 0, 0))
    rnd.paste(icon.resize((1024, 1024)), (0, 0), msk)
    sizes = {'mdpi': (48, 108), 'hdpi': (72, 162), 'xhdpi': (96, 216), 'xxhdpi': (144, 324), 'xxxhdpi': (192, 432)}
    for k, (a, f) in sizes.items():
        d = src / f'mipmap-{k}'
        d.mkdir(parents=True, exist_ok=True)
        icon.resize((a, a), Image.LANCZOS).save(d / 'ic_launcher.png')
        rnd.resize((a, a), Image.LANCZOS).save(d / 'ic_launcher_round.png')
        fgi.resize((f, f), Image.LANCZOS).save(d / 'ic_launcher_foreground.png')
    logo.resize((720, 424), Image.LANCZOS).save(src / 'splash_logo.png')
for d in src.glob('mipmap-*'):
    dst = RES / d.name
    dst.mkdir(parents=True, exist_ok=True)
    for f in d.glob('*.png'):
        shutil.copy2(f, dst / f.name)

(RES / 'values/ic_launcher_background.xml').write_text(
    '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#2F6BFF</color>\n</resources>\n',
    encoding='utf-8')

# ---------- splash: latar biru + logo di tengah (tanpa peregangan) ----------
for f in RES.glob('drawable*/splash.png'):
    f.unlink()
(RES / 'drawable-nodpi').mkdir(exist_ok=True)
shutil.copy2(src / 'splash_logo.png', RES / 'drawable-nodpi/splash_logo.png')
(RES / 'drawable').mkdir(exist_ok=True)
(RES / 'drawable/splash.xml').write_text('''<?xml version="1.0" encoding="utf-8"?>
<layer-list xmlns:android="http://schemas.android.com/apk/res/android">
    <item>
        <shape android:shape="rectangle">
            <gradient android:angle="270" android:startColor="#2F6BFF" android:endColor="#7FD0FF"/>
        </shape>
    </item>
    <item android:gravity="center" android:width="260dp" android:height="153dp">
        <bitmap android:src="@drawable/splash_logo" android:gravity="fill"/>
    </item>
</layer-list>
''', encoding='utf-8')

# ---------- nama aplikasi ----------
s = RES / 'values/strings.xml'
if s.exists():
    x = s.read_text(encoding='utf-8')
    x = re.sub(r'(<string name="app_name">)[^<]*(</string>)', r'\1Gosok Pintar\2', x)
    x = re.sub(r'(<string name="title_activity_main">)[^<]*(</string>)', r'\1Gosok Pintar\2', x)
    s.write_text(x, encoding='utf-8')

print(f'Android dipatch: versi {version} (kode {version_code}), tanda tangan {"AKTIF" if "KS_FILE" in t else "-"}')
