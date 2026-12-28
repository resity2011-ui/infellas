"""Üyelik gerektirmeyen her şeyi veritabanı olmadan dener: adresler, menü, filtreler, çeviri, okunurluk ve hata durumları.

Supabase yanıtları burada taklit edilir; gerçek veritabanıyla yapılan testler *-test.py dosyalarındadır.
"""
import re
import tempfile
import threading
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

from build import PAGES, build, server
from test_browser import launch

WIDTHS = [320, 375, 768, 1024, 1440]
ROUTES = ["", *(path + "/" for path in PAGES), "yok/"]
AUTHOR = {"name": "Deneme Üyesi", "img": ""}
PROJECT = {
    "id": 12, "name": "Deneme Startup", "desc": "Uzun bir açıklama. " * 12, "cat": "Eğitim", "stage": "MVP", "mode": "Uzaktan",
    "role": "Web geliştiricisi", "skill": "React", "img": "", "url": "https://example.com", "owner_id": "x", "owner": AUTHOR,
    "created_at": "2026-12-01T10:00:00Z",
}
TOPIC = {
    "id": 5, "name": "Deneme konusu", "desc": "Soru", "cat": "Finans", "kind": "Soru", "tags": "mvp", "votes": 2, "solved": True,
    "author_id": "x", "author": AUTHOR, "answers": [{"count": 1}], "created_at": "2026-12-01T10:00:00Z",
}
EVENT = {"id": 3, "name": "Deneme etkinliği", "desc": "Tanışma", "day": "2099-01-10", "place": "Ankara", "url": "", "joined": 1, "author_id": "x", "author": AUTHOR}
ROWS = {"projects": [PROJECT], "topics": [TOPIC], "events": [EVENT]}

# Metnin arkasındaki ilk dolu zemine göre kontrast oranı (WCAG AA: 4,5; büyük yazıda 3).
CONTRAST = """() => {
  const canvas = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  const rgb = (c) => { canvas.clearRect(0, 0, 1, 1); canvas.fillStyle = c; canvas.fillRect(0, 0, 1, 1); return [...canvas.getImageData(0, 0, 1, 1).data]; };
  const light = (c) => c.slice(0, 3).map((v) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const bad = [];
  for (const el of document.querySelectorAll("body *")) {
    if (![...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) || !el.checkVisibility({ visibilityProperty: true }) || el.closest("script,noscript,.sr,.skip")) continue;
    let back = el, color;
    while (back && (color = rgb(getComputedStyle(back).backgroundColor))[3] < 255) back = back.parentElement;
    const style = getComputedStyle(el), [a, b] = [light(rgb(style.color)), light(back ? color : [255, 255, 255])];
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05), size = parseFloat(style.fontSize);
    if (ratio < (size >= 24 || (size >= 18.66 && style.fontWeight >= 700) ? 3 : 4.5)) bad.push([el.className, el.textContent.trim().slice(0, 30), ratio.toFixed(2)]);
  }
  return bad;
}"""
LEFT = """() => {
  const copy = document.body.cloneNode(true);
  copy.querySelectorAll("[translate=no],script,noscript,.language").forEach((x) => x.remove());
  const labels = [...copy.querySelectorAll("*")].flatMap((e) => ["aria-label", "alt", "placeholder"].map((k) => e.getAttribute(k) || ""));
  return [copy.textContent, ...labels].join(" ").replace(/TÜBİTAK|İTÜ Çekirdek|ODTÜ TEKNOKENT/g, "").match(/[^\\s]*[çğışöüÇĞİŞÖÜ][^\\s]*/g) || [];
}"""


def serve(base):
    """Siteyi GitHub Pages'taki gibi `base` yolunda yayınla."""
    folder = Path(tempfile.mkdtemp())
    build(folder / base.strip("/"), base)
    local = server(folder, fallback=base.strip("/") + "/404.html")
    threading.Thread(target=local.serve_forever, daemon=True).start()
    return f"http://127.0.0.1:{local.server_port}{base}"


def mock(page, rows=ROWS):
    def answer(route):
        table = re.search(r"/rest/v1/(\w+)", route.request.url)
        if table:
            route.fulfill(json=rows.get(table[1], []))
        else:
            route.fulfill(json={"external": {"google": True, "github": True}})

    page.unroute("**/*.supabase.co/**")
    page.route("**/*.supabase.co/**", answer)


site = serve("/infellas/")
with sync_playwright() as play:
    browser = launch(play)
    page = browser.new_page(locale="tr-TR", viewport=dict(width=1280, height=850))
    page.set_default_timeout(5000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    main = page.locator("main")
    ready = lambda: page.wait_for_function("status === 'ready' && methods && loaded()")

    # İçerik yokken ana sayfa boş veya "Yükleniyor" kalmaz.
    mock(page, {})
    page.goto(site)
    ready()
    expect(page.locator("h1")).to_have_text("Startup’ın için fırsat, ekip ve geri bildirim bul")
    assert "Yükleniyor" not in main.inner_text() and main.locator("section").count() == 2
    mock(page)
    print("Boş ana sayfa OK")

    # Her adres doğrudan açılır; kendi başlığı ve paylaşım bilgisi vardır.
    for path, (title, description) in PAGES.items():
        response = page.goto(site + path + "/")
        text = response.text()
        assert response.status == 200 and f"<title>{title} · Infellas</title>" in text, path
        assert 'property="og:title"' in text and description in text, path
        ready()
        private = path in ("startuplar/yeni", "profil", "ayarlar", "calisma-alani", "bildirimler", "yonetim")
        expect(page.locator("h1")).to_have_text("Infellas’a giriş yap" if private or path == "giris" else title)
        assert page.locator("h1").count() == 1
    for path, heading in (("startuplar/12/", "Deneme Startup"), ("ekip/12/", "Web geliştiricisi"), ("forum/5/", "Deneme konusu")):
        page.goto(site + path)
        expect(page.locator("h1")).to_have_text(heading)
        assert heading in page.title()
    # Sunucudaki sayfa listesi ile tarayıcıdaki adresler aynı olmalı.
    assert set(page.evaluate("Object.values(paths)")) | {"firsatlar/" + o for o in page.evaluate("offers.map(o => o.id)")} == {"", *PAGES}
    print("Adresler ve başlıklar OK")

    # Eski # bağlantıları yeni adrese gider.
    for old, new in (("#projects", "startuplar/"), ("#project/1012", "startuplar/12/"), ("#topic/1005", "forum/5/"), ("#record/0", "firsatlar/teknofest/"), ("#record/3", "firsatlar/"), ("#join", "giris/"), ("#work", "calisma-alani/")):
        page.goto("about:blank")
        page.goto(site + old)
        ready()
        assert page.url == site + new, (old, page.url)
    page.goto(site + "tr.html#offers")
    page.wait_for_url(site + "firsatlar/")
    print("Eski bağlantılar OK")

    # Filtreler adreste durur; geri tuşu ve paylaşım aynı sonucu açar.
    page.goto(site + "firsatlar/")
    page.locator(".tabs").get_by_text("Merkezler").click()
    page.fill("[name=q]", "ankra")
    expect(main.locator(".card")).to_have_count(1)
    expect(main.locator(".card")).to_contain_text("ODTÜ TEKNOKENT")
    main.locator(".card").click()
    page.wait_for_url(site + "firsatlar/odtu-teknokent/")
    page.go_back()
    expect(page.locator("[name=q]")).to_have_value("ankra")
    expect(main.locator(".card")).to_have_count(1)
    page.get_by_text("Filtreleri temizle").click()
    expect(main.locator(".card")).to_have_count(2)
    page.goto(site + "startuplar/?alan=Tar%C4%B1m")
    expect(main).to_contain_text("Sonuç bulunamadı")
    page.select_option("[name=alan]", "Eğitim")
    expect(main.locator(".card")).to_have_count(1)
    print("Filtreler OK")

    # Menü yalnızca klavyeyle kullanılabilir.
    page.set_viewport_size(dict(width=375, height=800))
    page.goto(site)
    ready()
    expect(page.locator("#nav")).to_be_hidden()
    page.focus("#menuButton")
    page.keyboard.press("Enter")
    expect(page.locator("#menuButton")).to_have_attribute("aria-expanded", "true")
    expect(page.locator("#nav")).to_be_visible()
    page.keyboard.press("Escape")
    expect(page.locator("#nav")).to_be_hidden()
    assert page.evaluate("document.activeElement.id") == "menuButton"
    page.keyboard.press("Enter")
    page.locator("#nav").get_by_text("Forum").click()
    page.wait_for_url(site + "forum/")
    expect(page.locator("#nav")).to_be_hidden()
    expect(page.locator("#nav [aria-current=page]")).to_have_text("Forum")
    print("Menü OK")

    # Taşma, kontrast ve çeviri: her sayfa, her genişlik, iki dil.
    for language in ("tr", "en"):
        page.evaluate("l => localStorage.setItem('infounder-locale', l)", language)
        page.goto(site)
        ready()
        for path in [*ROUTES, "startuplar/12/", "ekip/12/", "forum/5/"]:
            page.evaluate("p => { history.pushState({}, '', p); openPage(); }", site + path)
            ready()
            for width in WIDTHS:
                page.set_viewport_size(dict(width=width, height=800))
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (path, width, language)
            bad = page.evaluate(CONTRAST)
            assert not bad, (path, bad)
            if language == "en":
                assert not page.evaluate(LEFT), (path, page.evaluate(LEFT))
    page.goto(site)
    assert "Opportunities" in page.title()
    page.locator(".site-header [data-lang=tr]").click()
    expect(page.locator("html")).to_have_attribute("lang", "tr")
    expect(page.locator("h1")).to_contain_text("Startup’ın için")
    print("Yerleşim, kontrast ve çeviri OK")

    # Sunucuya ulaşılamazsa hata ve tekrar dene düğmesi görünür; içerik geri gelir.
    page.unroute("**/*.supabase.co/**")
    page.route("**/*.supabase.co/**", lambda r: r.abort())
    page.goto(site + "startuplar/")
    expect(page.get_by_role("alert")).to_contain_text("Veriler yüklenemedi", timeout=20000)
    mock(page)
    page.get_by_role("button", name="Tekrar dene").click()
    expect(main.locator(".card")).to_have_count(1)
    # Yanıt hiç gelmezse 10 saniye sonra aynı hata görünür.
    page.clock.install()
    held = []
    hold = lambda r: held.append(r)
    page.route("**/rest/v1/**", hold)
    page.goto(site + "forum/")
    expect(main).to_contain_text("Yükleniyor…")
    page.clock.fast_forward(11000)
    expect(page.get_by_role("alert")).to_contain_text("Veriler yüklenemedi")
    page.unroute("**/rest/v1/**", hold)
    for request in held:
        request.abort()
    page.get_by_role("button", name="Tekrar dene").click()
    expect(main.locator(".list-row")).to_have_count(1)
    # Eski renk tercihi ve veri kopyaları silinir, eski demo kaydına dokunulmaz.
    page.evaluate("for (const k of ['infounder-theme', 'infellas-account', 'infellas-shared-v1:x', 'infounder-v1']) localStorage.setItem(k, 'x')")
    page.reload()
    assert page.evaluate("Object.keys(localStorage).sort()") == ["infounder-locale", "infounder-v1"]
    print("Hata durumu ve eski kayıtlar OK")

    # Gizlilik sayfası.
    for width in (320, 1280):
        page.set_viewport_size(dict(width=width, height=800))
        page.goto(site + "privacy.html")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth") and not page.evaluate(CONTRAST)
    assert not errors, errors
    browser.close()
