"""İki farklı üyeyle gerçek bir Supabase'e karşı uçtan uca test.

Önce: supabase start   (yalnızca yerel veritabanına karşı çalıştır; üye ve proje oluşturur)
"""
import os
import threading
import uuid
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

from playwright.sync_api import expect, sync_playwright

from test_browser import launch

API = os.environ.get("SUPABASE_URL", "http://127.0.0.1:54321")
KEY = os.environ["SUPABASE_KEY"]
CONFIG = f'const config = {{ url: "{API}", key: "{KEY}" }};'


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=Path(__file__).parent))
threading.Thread(target=server.serve_forever, daemon=True).start()
site = f"http://127.0.0.1:{server.server_port}/index.html"
run = uuid.uuid4().hex[:8]
errors = []


def visitor(browser):
    page = browser.new_context(reduced_motion="reduce").new_page()
    page.set_default_timeout(8000)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.route("**/config.js", lambda r: r.fulfill(content_type="text/javascript", body=CONFIG))
    page.goto(site)
    page.click("header [data-lang=tr]")
    return page


def go(page, hash):
    page.evaluate("h => { location.hash = h }", hash)


def join(page, name, email):
    go(page, "join")
    page.fill("[name=name]", name)
    page.fill("[name=email]", f"{email}-{run}@example.com")
    page.fill("[name=password]", "  dogru-sifre  ")
    page.click("form button.primary")
    page.wait_for_url("**#profile")
    expect(page.locator("main h3").first).to_have_text(name)


def api(page, script, arg=None):
    """Arayüzü atlayıp üyenin kendi oturumuyla veritabanına doğrudan istek gönder."""
    return page.evaluate("async (arg) => { const { data, error } = await (" + script + "); return { data, code: error?.code } }", arg)


with sync_playwright() as play:
    browser = launch(play)
    owner, member, guest = (visitor(browser) for _ in range(3))
    title = f"Ortak {run}"

    # Google ve GitHub düğmeleri yalnızca sağlayıcı açıkken görünür; e-posta girişi kapatılabilir.
    go(guest, "login")
    expect(guest.locator("[name=password]")).to_be_visible()
    assert guest.get_by_text("ile devam et").count() == 0
    guest.route("**/auth/v1/settings", lambda r: r.fulfill(json={"external": {"google": True, "github": True, "email": False}}))
    guest.route("**/auth/v1/authorize**", lambda r: r.fulfill(body="Google"))
    guest.reload()
    expect(guest.get_by_text("Google ile devam et")).to_be_visible()
    assert guest.locator("[name=password]").count() == 0
    for provider in ("Google", "GitHub"):
        guest.get_by_text(f"{provider} ile devam et").click()
        guest.wait_for_url("**/auth/v1/authorize**")
        query = parse_qs(urlparse(guest.url).query)
        assert query["provider"] == [provider.lower()] and query["code_challenge"]
        assert query["redirect_to"] == [site.replace("index.html", "")]
        guest.goto(site + "#login")
    # Vazgeçen kullanıcı giriş sayfasına döner.
    guest.unroute("**/auth/v1/settings")
    guest.goto(site + "?error=access_denied")
    guest.wait_for_url("**/index.html#login")
    expect(guest.locator("#toast")).to_have_text("Giriş tamamlanamadı. Tekrar dene.")

    # Üye olmadan proje açılamaz.
    go(guest, "create")
    expect(guest.locator("[name=password]")).to_be_visible()

    join(owner, "Ayşe Kurucu", "ayse")
    go(owner, "create")
    owner.fill("[name=name]", title)
    owner.fill("[name=desc]", "<b>Aynı</b> projeyi iki üye görür.")
    owner.fill("[name=role]", "Web geliştiricisi")
    owner.click("form button.primary")
    owner.wait_for_url("**#project/1*")
    number = int(owner.url.split("/")[-1])
    project = number - owner.evaluate("sharedOffset")

    # Başka tarayıcıdaki üye ve üye olmayan ziyaretçi aynı projeyi görür.
    join(member, "Burak Aday", "burak")
    for page in (member, guest):
        go(page, f"project/{number}")
        expect(page.locator("main")).to_contain_text(title)
        expect(page.locator("main")).to_contain_text("<b>Aynı</b> projeyi")
        expect(page.locator("main")).to_contain_text("Ayşe Kurucu")
        go(page, "projects")
        expect(page.locator(".project").first).to_contain_text(title)
    print("Ortak proje OK")

    go(guest, f"job/{number}")
    expect(guest.get_by_text("Başvurmak için giriş yap")).to_be_visible()
    assert guest.locator("main form").count() == 0
    go(owner, f"job/{number}")
    expect(owner.get_by_text("Projelerine henüz başvuru gelmedi.")).to_be_visible()
    assert owner.locator("main form").count() == 0

    go(member, f"job/{number}")
    member.fill("[name=text]", "React ile katkı sunarım")
    member.click("form button.primary")
    expect(member.locator("main")).to_contain_text("İncelemede · React ile katkı sunarım")
    assert member.get_by_text("Kabul et", exact=True).count() == 0
    go(member, "team")
    member.get_by_text("Gelen başvurular", exact=True).click()
    expect(member.locator("main")).to_contain_text("Projelerine henüz başvuru gelmedi.")

    # Arayüz atlansa bile başvuran kendi başvurusunu kabul edemez, sahiplik uydurulamaz.
    accept = 'db.from("applications").update({ status: "accepted" }).eq("project_id", arg).select()'
    assert api(member, accept, project) == {"data": [], "code": None}
    assert api(guest, accept, project)["code"] == "42501"
    assert api(member, 'db.from("applications").upsert({ project_id: arg, text: "x", status: "accepted" })', project)["code"] == "42501"
    assert api(owner, 'db.from("applications").insert({ project_id: arg, text: "Kendime" })', project)["code"] == "42501"
    assert api(member, 'db.from("projects").update({ owner_id: S.user }).eq("id", arg).select()', project)["code"] == "42501"
    forged = '''db.from("projects").insert({ name: "Sahte", desc: "x", cat: "Tarım", stage: "Fikir", mode: "Uzaktan",
      owner_id: P.find((q) => q.id === arg).owner_id })'''
    assert api(member, forged, project)["code"] == "42501"
    assert api(guest, 'db.from("applications").select()')["code"] == "42501"
    assert api(owner, 'db.from("applications").select("status").eq("project_id", arg)', project)["data"] == [{"status": "pending"}]

    # Üçüncü bir üye başkasının başvurusunu göremez.
    join(guest, "Ceren Üye", "ceren")
    assert api(guest, 'db.from("applications").select()')["data"] == []
    assert api(guest, accept, project)["data"] == []
    assert api(guest, 'db.from("applications").delete().eq("project_id", arg).select()', project)["data"] == []
    print("Yetki kuralları OK")

    # Yalnızca sahip kabul eder; sonuç başvurana yansır.
    go(owner, "team")
    owner.get_by_text("Gelen başvurular", exact=True).click()
    card = owner.locator("main .panel", has_text="React ile katkı sunarım")
    expect(card).to_contain_text("Burak Aday")
    card.get_by_text("Kabul et", exact=True).click()
    expect(card).to_contain_text("Kabul edildi")
    go(member, "projects")
    go(member, f"job/{number}")
    expect(member.locator("main")).to_contain_text("Kabul edildi · React ile katkı sunarım")
    # Bağlantılar iki tarafa da yalnızca kabulden sonra görünür.
    expect(card).to_contain_text("Bu üye henüz GitHub veya LinkedIn bağlantısı eklemedi.")
    for page, name in ((owner, "ayse"), (member, "burak")):
        api(page, 'db.from("profiles").update({ github: "https://github.com/" + arg, bio: arg + " biyografi" }).eq("id", S.user)', name)
        page.reload()
    expect(member.locator("main a", has_text="GitHub")).to_have_attribute("href", "https://github.com/ayse")
    expect(member.locator("main")).to_contain_text("ayse biyografi")
    go(owner, f"job/{number}")
    expect(owner.locator("main a", has_text="GitHub")).to_have_attribute("href", "https://github.com/burak")
    assert api(owner, 'db.from("applications").update({ status: "rejected" }).eq("project_id", arg).select("status")', project)["data"]
    owner.reload()
    member.reload()
    for page in (owner, member):
        expect(page.locator("main")).to_contain_text("Reddedildi")
        assert page.locator("main a", has_text="GitHub").count() == 0
    api(owner, accept, project)
    member.reload()
    print("Sahip kabulü ve iletişim OK")

    # Olmayan bağlantı başka bir projeyi açmaz.
    for hash in ("project/99999999", "job/99999999", "project/6", "project/abc", "topic/99", "record/99"):
        go(guest, hash)
        expect(guest.locator("main h2")).to_have_text("Sayfa bulunamadı")

    # Bir üye tek istekle bile en fazla 10 proje açabilir.
    bulk = '''db.from("projects").insert(Array.from({ length: arg }, (_, i) =>
      ({ name: "Toplu " + i, desc: "x", cat: "Tarım", stage: "Fikir", mode: "Uzaktan" })))'''
    assert api(guest, bulk, 11)["code"] == "PT429"
    assert api(guest, bulk, 10)["code"] is None
    go(guest, "create")
    guest.fill("[name=name]", "On birinci")
    guest.fill("[name=desc]", "x")
    guest.click("form button.primary")
    expect(guest.locator("form .error")).to_have_text("En fazla 10 proje açabilirsin.")
    print("Bulunamadı sayfası ve proje sınırı OK")

    # Tarayıcıdaki notlar hesaba göre ayrılır; eski ortak kayıt son oturumun hesabına taşınır.
    note = member.locator("form", has_text="Yeni not")
    go(member, "work")
    note.locator("[name=text]").fill("Burak'ın notu")
    note.locator("button").click()
    expect(member.locator("main")).to_contain_text("Burak'ın notu")
    member.evaluate("""() => {
      localStorage.setItem("infellas-shared-v1", localStorage.getItem(storageKey));
      localStorage.removeItem(storageKey);
      localStorage.removeItem("infellas-account");
    }""")
    member.reload()
    expect(member.locator("main")).to_contain_text("Burak'ın notu")
    assert member.evaluate("localStorage.getItem('infellas-shared-v1')") is None
    go(member, f"job/{number}")

    # Oturum yenilemede korunur; çıkış ve yeniden giriş çalışır.
    member.reload()
    expect(member.locator("main")).to_contain_text("Kabul edildi")
    go(member, "profile")
    member.get_by_text("Çıkış yap").click()
    member.wait_for_url("**#home")
    go(member, "work")
    expect(member.locator("main h2")).to_have_text("Ekip çalışma alanı")
    assert "Burak'ın notu" not in member.inner_text("main")
    go(member, "login")
    member.fill("[name=email]", f"burak-{run}@example.com")
    member.fill("[name=password]", "yanlis-sifre")
    member.click("form button.primary")
    expect(member.locator("form .error")).to_have_text("E-posta veya şifre hatalı.")
    member.fill("[name=password]", "  dogru-sifre  ")
    member.click("form button.primary")
    member.wait_for_url("**#profile")

    member.get_by_text("Profili düzenle").click()
    for key in ("bio", "skill", "area", "exp", "hours"):
        member.fill(f"dialog [name={key}]", f"{key} bilgisi")
    # Kayıt başarısız olursa pencere açık kalır ve yazılanlar korunur.
    member.route("**/rest/v1/profiles?id=*", lambda r: r.abort() if r.request.method == "PATCH" else r.continue_())
    member.locator("dialog button.primary").click()
    expect(member.locator("dialog .error")).to_contain_text("İşlem tamamlanamadı")
    assert member.input_value("dialog [name=bio]") == "bio bilgisi"
    member.unroute("**/rest/v1/profiles?id=*")
    member.locator("dialog button.primary").click()
    expect(member.locator("main")).to_contain_text("bio bilgisi")
    expect(member.locator("dialog")).to_be_hidden()
    go(member, "work")
    expect(member.locator("main")).to_contain_text("Burak'ın notu")

    go(member, f"job/{number}")
    member.get_by_text("Başvuruyu geri çek").click()
    expect(member.locator("main form")).to_be_visible()
    assert api(owner, 'db.from("applications").select().eq("project_id", arg)', project)["data"] == []
    print("Oturum, profil, yerel veri ve geri çekme OK")

    # İlk dil tarayıcıdan gelir; Supabase yavaşken ana sayfa beklemeden açılır.
    slow = browser.new_context(locale="tr-TR", reduced_motion="reduce").new_page()
    slow.on("pageerror", lambda e: errors.append(str(e)))
    slow.route("**/config.js", lambda r: r.fulfill(content_type="text/javascript", body=CONFIG))
    slow.route("**/rest/v1/**", lambda r: None)
    slow.goto(site)
    expect(slow.locator("h1")).to_contain_text("Fikrini projeye", timeout=2000)
    go(slow, f"project/{number}")
    expect(slow.locator("main")).to_contain_text("Yükleniyor…", timeout=2000)
    print("Açılış OK")

    assert not errors, errors
    browser.close()
