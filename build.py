"""Siteyi _site klasörüne hazırlar. GitHub Pages adres yönlendirmesi yapmadığı için her bölümün
kendi klasörü ve başlığı olur; tek tek içerik adreslerini 404.html açar.

python build.py          → GitHub Pages için (_site)
python build.py --serve  → http://localhost:8000 adresinde dene
"""

import argparse
import functools
import hashlib
import html
import http.server
import re
import shutil
from pathlib import Path

SOURCE = Path(__file__).parent
SITE = "https://resity2011-ui.github.io/infellas/"
ASSETS = ["*.css", "*.js", "*.svg", "*.png", "*.ttf", "*.txt", "privacy.html", "tr.html"]
HOME = (
    "Infellas · Startup’ın için fırsat, ekip ve geri bildirim",
    "Yarışma ve destekleri takip et, startup’ını tanıt, ekibini kur ve diğer kuruculara soru sor.",
)
# Klasör → sayfa başlığı ve paylaşım açıklaması. Adresler router.js ile aynı olmalı.
PAGES = {
    "firsatlar": ("Fırsatlar", "Startup yarışmaları, hibe ve destekler, kuluçka merkezleri ve teknoparkların resmî kaynakları."),
    "firsatlar/teknofest": ("TEKNOFEST", "Teknoloji yarışmalarını ve güncel kategorileri resmî sitede incele."),
    "firsatlar/tubitak": ("TÜBİTAK", "Startup’ına uygun destek çağrılarını kurumun duyurularından kontrol et."),
    "firsatlar/itu-cekirdek": ("İTÜ Çekirdek", "Program, mentorluk, ofis desteği ve başvuru koşullarının resmî kaynağı."),
    "firsatlar/odtu-teknokent": ("ODTÜ TEKNOKENT", "Kuluçka programları, altyapı destekleri ve başvuru koşullarının resmî kaynağı."),
    "etkinlikler": ("Etkinlikler", "Üyelerin eklediği yaklaşan girişimcilik etkinlikleri."),
    "startuplar": ("Startup’lar", "Üyelerin üzerinde çalıştığı startup’ları incele, geri bildirim ver ve takip et."),
    "startuplar/yeni": ("Startup’ını ekle", HOME[1]),
    "ekip": ("Ekip bul", "Startup’ların açık rollerini incele veya kendi ekibin için arkadaş ara."),
    "forum": ("Forum", "Sorunu sor, diğer kurucuların deneyimlerinden öğren."),
    "giris": ("Giriş yap", HOME[1]),
    "profil": ("Profil", HOME[1]),
    "ayarlar": ("Ayarlar", HOME[1]),
    "calisma-alani": ("Çalışma alanı", HOME[1]),
    "bildirimler": ("Bildirimler", HOME[1]),
    "yonetim": ("Yönetim paneli", HOME[1]),
}
PRIVATE = {"startuplar/yeni", "giris", "profil", "ayarlar", "calisma-alani", "bildirimler", "yonetim"}


def page(template, base, path, title, description, index=True):
    title, description = html.escape(title), html.escape(description)
    share = f"""<meta property="og:type" content="website" />
    <meta property="og:site_name" content="Infellas" />
    <meta property="og:locale" content="tr_TR" />
    <meta property="og:title" content="{title}" />
    <meta property="og:description" content="{description}" />
    <meta property="og:image" content="{SITE}infellas.png" />
    <meta name="twitter:card" content="summary" />"""
    if index:
        share += f'\n    <meta property="og:url" content="{SITE}{path}" />\n    <link rel="canonical" href="{SITE}{path}" />'
    else:
        share += '\n    <meta name="robots" content="noindex" />'
    out = template.replace('<base href="/" />', f'<base href="{base}" />')
    out = re.sub(r"<title>.*?</title>", lambda _: f"<title>{title}</title>", out)
    return re.sub(
        r'<meta\s+name="description"\s+content="[^"]*"\s*/>',
        lambda _: f'<meta name="description" content="{description}" />\n    {share}',
        out,
    )


def versioned(template):
    """Yeni sürüm yayınlanınca tarayıcı eski betikleri önbellekten kullanmasın."""

    def mark(match):
        digest = hashlib.sha256((SOURCE / match[2]).read_bytes()).hexdigest()[:8]
        return f'{match[1]}="{match[2]}?v={digest}"'

    return re.sub(r'(src|href)="([\w-]+\.(?:js|css))"', mark, template)


def build(target, base):
    shutil.rmtree(target, ignore_errors=True)
    target.mkdir(parents=True)
    for pattern in ASSETS:
        for file in SOURCE.glob(pattern):
            shutil.copy(file, target)
    template = versioned((SOURCE / "index.html").read_text(encoding="utf-8"))
    (target / "index.html").write_text(page(template, base, "", *HOME), encoding="utf-8")
    (target / "404.html").write_text(page(template, base, "", *HOME, index=False), encoding="utf-8")
    for path, (title, description) in PAGES.items():
        (target / path).mkdir(parents=True, exist_ok=True)
        text = page(template, base, path + "/", title + " · Infellas", description, path not in PRIVATE)
        (target / path / "index.html").write_text(text, encoding="utf-8")
    return target


class Handler(http.server.SimpleHTTPRequestHandler):
    """GitHub Pages gibi, bulunmayan adreste 404.html dosyasını gösterir."""

    def __init__(self, *args, fallback="404.html", **options):
        self.fallback = fallback
        super().__init__(*args, **options)

    def send_error(self, code, message=None, explain=None):
        if code != 404:
            return super().send_error(code, message, explain)
        body = (Path(self.directory) / self.fallback).read_bytes()
        self.send_response(404)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def log_message(self, *args):
        pass


def server(target, port=0, fallback="404.html"):
    handler = functools.partial(Handler, directory=str(target), fallback=fallback)
    return http.server.ThreadingHTTPServer(("127.0.0.1", port), handler)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--serve", action="store_true")
    args = parser.parse_args()
    target = build(SOURCE / "_site", "/" if args.serve else "/infellas/")
    if args.serve:
        print("http://localhost:8000")
        server(target, 8000).serve_forever()
