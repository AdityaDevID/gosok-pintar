#!/usr/bin/env python3
"""Membuat semua ikon Gosok Pintar dari karakter Mochi + bintang (SVG dibuat sendiri).
Jalankan:  python3 scripts/make_icons.py
Hasil: www/assets/icon.png, build/icon.png, build/icon.ico, resources/android/mipmap-*/..., resources/logo.png
"""
import io, os, sys, re, pathlib
from playwright.sync_api import sync_playwright
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
cat_js = (ROOT / 'www/js/cat.js').read_text(encoding='utf-8')
logo_js = (ROOT / 'www/js/logo.js').read_text(encoding='utf-8')
fonts = ROOT / 'www/assets/fonts'

def page_html(body, w, h, bg=''):
    return f"""<!doctype html><meta charset=utf-8><style>
@font-face{{font-family:Fredoka;font-weight:700;src:url(file://{fonts}/fredoka-latin-700-normal.woff2)}}
html,body{{margin:0;width:{w}px;height:{h}px;overflow:hidden;background:{bg or 'transparent'}}}
.wrap{{position:relative;width:{w}px;height:{h}px;overflow:hidden}}
.cat-svg{{display:block;overflow:visible}}
</style><div class=wrap id=w></div><script>
window.GP={{}};{cat_js};{logo_js};
{body}
</script>"""

STAR = 'M0 -34 L10 -12 L34 -10 L16 6 L22 30 L0 17 L-22 30 L-16 6 L-34 -10 L-10 -12 Z'

def icon_body(size, with_bg=True, pad=0.0):
    """Kepala Mochi besar + koin bintang. pad = margin aman (untuk ikon adaptif)."""
    inner = size * (1 - pad * 2)
    off = size * pad
    bg = ''
    if with_bg:
        bg = f"""<div style="position:absolute;inset:0;background:
          radial-gradient(circle at 50% 38%, #8fe0ff 0, #3f8bff 55%, #2a4fe0 100%)"></div>
        <div style="position:absolute;inset:-50%;background:repeating-conic-gradient(from 0deg at 50% 50%, rgba(255,255,255,.22) 0 8deg, rgba(255,255,255,0) 8deg 22deg)"></div>"""
    return f"""
const w=document.getElementById('w');
w.innerHTML = `{bg}<div id=c style="position:absolute;left:{off}px;top:{off}px;width:{inner}px;height:{inner}px"></div>`;
const c=document.getElementById('c');
c.innerHTML = `<svg viewBox="12 4 176 190" width="{inner}" height="{inner}" xmlns="http://www.w3.org/2000/svg">
  ${{GP.cat.SVG.replace(/<svg[^>]*>/,'').replace('</svg>','')}}
</svg>`;
// tampilkan ekspresi senang
c.querySelectorAll('.st').forEach(e=>e.style.display='none');
['s-happy'].forEach(k=>c.querySelectorAll('.'+k).forEach(e=>e.style.display='inline'));
c.querySelectorAll('.blink,.tail,.arm-r').forEach(e=>e.style.animation='none');
c.querySelectorAll('.spark').forEach(e=>e.style.display='inline');
// koin bintang di kiri bawah
const coin=document.createElement('div');
coin.style.cssText='position:absolute;left:{off + inner*0.02}px;top:{off + inner*0.60}px;width:{inner*0.34}px;height:{inner*0.34}px';
coin.innerHTML=`<svg viewBox="-50 -50 100 100" width="100%" height="100%"><circle r="44" fill="#7a3a12"/><circle r="38" fill="#ffd02b"/><circle r="30" fill="none" stroke="#ff9f1c" stroke-width="3"/><path d="{STAR}" transform="scale(.8)" fill="#fff" stroke="#ff9f1c" stroke-width="4" stroke-linejoin="round"/></svg>`;
c.appendChild(coin);
"""

def shot(b, body, w, h, transparent=False):
    pg = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=1)
    pg.set_content(page_html(body, w, h))
    pg.wait_for_timeout(500)
    data = pg.screenshot(omit_background=transparent, type='png')
    pg.close()
    return Image.open(io.BytesIO(data)).convert('RGBA')

def rounded(img, radius_ratio=0.22):
    from PIL import ImageDraw
    w, h = img.size
    mask = Image.new('L', (w, h), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, w - 1, h - 1], radius=int(w * radius_ratio), fill=255)
    out = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    out.paste(img, (0, 0), mask)
    return out

def save(img, path, size=None):
    path = ROOT / path
    path.parent.mkdir(parents=True, exist_ok=True)
    if size: img = img.resize((size, size), Image.LANCZOS)
    img.save(path)

def main():
    with sync_playwright() as p:
        b = p.chromium.launch()
        full = shot(b, icon_body(1024, True, 0.04), 1024, 1024)           # ikon penuh (kotak, dipakai Android lama)
        round_full = rounded(full)                                          # sudut membulat (Windows/web)
        fg = shot(b, icon_body(1024, False, 0.20), 1024, 1024, True)        # lapisan depan ikon adaptif
        logo_pg = b.new_page(viewport={'width': 1120, 'height': 660}, device_scale_factor=1)
        logo_pg.set_content(page_html("document.getElementById('w').appendChild(GP.logo.el()); document.querySelector('.logo').style.cssText='width:1120px;height:660px'; document.querySelector('.logo-svg').style.filter='none';", 1120, 660))
        logo_pg.wait_for_timeout(500)
        logo = Image.open(io.BytesIO(logo_pg.screenshot(omit_background=True, type='png'))).convert('RGBA')
        logo_pg.close()
        b.close()

    save(round_full, 'resources/icon.png', 1024)
    save(round_full, 'build/icon.png', 512)
    save(round_full, 'www/assets/icon.png', 256)
    save(fg, 'resources/icon-foreground.png', 1024)
    save(logo, 'resources/logo.png')
    save(logo.resize((560, 330), Image.LANCZOS), 'www/assets/logo.png')
    save(logo.resize((720, 424), Image.LANCZOS), 'resources/android/splash_logo.png')
    round_full.resize((256, 256), Image.LANCZOS).save(ROOT / 'build/icon.ico', sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])

    # ikon Android
    dens = {'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}
    fgd = {'mdpi': 108, 'hdpi': 162, 'xhdpi': 216, 'xxhdpi': 324, 'xxxhdpi': 432}
    for k, s in dens.items():
        d = f'resources/android/mipmap-{k}'
        save(round_full, f'{d}/ic_launcher.png', s)
        # bulat
        r = Image.new('RGBA', (1024, 1024), (0, 0, 0, 0))
        from PIL import ImageDraw
        m = Image.new('L', (1024, 1024), 0); ImageDraw.Draw(m).ellipse([0, 0, 1023, 1023], fill=255)
        r.paste(full, (0, 0), m)
        save(r, f'{d}/ic_launcher_round.png', s)
        save(fg, f'{d}/ic_launcher_foreground.png', fgd[k])
    print('ikon selesai')

if __name__ == '__main__':
    main()
