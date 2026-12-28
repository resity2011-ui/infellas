"""İki farklı üyeyle gerçek bir Supabase'e karşı uçtan uca test.

Önce: supabase start   (yalnızca yerel veritabanına karşı çalıştır; üye ve proje oluşturur)
"""
import re
from urllib.parse import parse_qs, urlparse

from playwright.sync_api import expect, sync_playwright

from members import CONFIG, api, errors, go, join, run, site, visitor
from test_browser import launch

with sync_playwright() as play:
    browser = launch(play)
    owner, member, guest = (visitor(browser) for _ in range(3))
    title = f"Ortak {run}"

    # Google ve GitHub düğmeleri yalnızca sağlayıcı açıkken görünür; dönüş adresi hep sitenin köküdür.
    go(guest, "login")
    expect(guest.locator("main .error")).to_be_visible()
    assert guest.get_by_text("ile devam et").count() == 0
    guest.route("**/auth/v1/settings", lambda r: r.fulfill(json={"external": {"google": True, "github": True}}))
    guest.route("**/auth/v1/authorize**", lambda r: r.fulfill(body="Google"))
    for provider in ("Google", "GitHub"):
        guest.goto(site + "calisma-alani/")
        guest.get_by_text(f"{provider} ile devam et").click()
        guest.wait_for_url("**/auth/v1/authorize**")
        query = parse_qs(urlparse(guest.url).query)
        assert query["provider"] == [provider.lower()] and query["code_challenge"]
        assert query["redirect_to"] == [site]
    # Vazgeçen kullanıcı giriş sayfasına döner.
    guest.goto(site + "?error=access_denied")
    guest.wait_for_url("**/giris/")
    expect(guest.locator("#toast")).to_have_text("Giriş tamamlanamadı. Tekrar dene.")

    # Google'dan dönen üye, girişi başlattığı sayfaya geri gelir.
    back = visitor(browser)
    session = api(back, 'db.auth.signUp({ email: arg, password: "dogru-sifre", options: { data: { name: "Dönen Üye" } } })', f"donen-{run}@example.com")["data"]["session"]
    back.evaluate("localStorage.clear()")
    back.route("**/auth/v1/settings", lambda r: r.fulfill(json={"external": {"google": True}}))
    back.route("**/auth/v1/authorize**", lambda r: r.fulfill(body="Google"))
    back.route("**/auth/v1/token?grant_type=pkce", lambda r: r.fulfill(json=session))
    back.goto(site + "calisma-alani/")
    back.get_by_text("Google ile devam et").click()
    back.wait_for_url("**/auth/v1/authorize**")
    back.goto(site + "?code=deneme")
    back.wait_for_url("**/calisma-alani/")
    expect(back.locator("main")).to_contain_text("Henüz bir ekibin yok")
    expect(back.locator("#toast")).to_have_text("Giriş yaptın")
    print("Giriş OK")

    # Üye olmadan startup eklenemez.
    go(guest, "create")
    expect(guest.locator("main h1")).to_have_text("Infellas’a giriş yap")

    join(owner, "Ayşe Kurucu", "ayse")
    go(owner, "create")
    owner.fill("[name=name]", title)
    owner.fill("[name=desc]", "<b>Aynı</b> projeyi iki üye görür.")
    owner.fill("[name=role]", "Web geliştiricisi")
    owner.click("form button.primary")
    owner.wait_for_url(re.compile(r"/startuplar/\d+/$"))
    project = number = int(owner.url.split("/")[-2])

    # Başka tarayıcıdaki üye ve üye olmayan ziyaretçi aynı projeyi görür.
    join(member, "Burak Aday", "burak")
    for page in (member, guest):
        go(page, f"project/{number}")
        expect(page.locator("main")).to_contain_text(title)
        expect(page.locator("main")).to_contain_text("<b>Aynı</b> projeyi")
        expect(page.locator("main")).to_contain_text("Ayşe Kurucu")
        go(page, "projects")
        expect(page.locator("main .card").first).to_contain_text(title)
    print("Ortak proje OK")

    go(guest, f"job/{number}")
    expect(guest.get_by_text("Başvurmak ve ekiple yazışmak için giriş yap.")).to_be_visible()
    assert guest.locator("main form").count() == 0
    go(owner, f"job/{number}")
    expect(owner.get_by_text("Henüz başvuru gelmedi")).to_be_visible()
    assert owner.locator("main form").count() == 0

    go(member, f"job/{number}")
    member.fill("[name=text]", "React ile katkı sunarım")
    member.click("form button.primary")
    expect(member.locator("main")).to_contain_text("İncelemede")
    assert member.get_by_text("Kabul et", exact=True).count() == 0
    go(member, "team")
    member.locator(".tabs").get_by_text("Gelen başvurular").click()
    expect(member.locator("main")).to_contain_text("Henüz başvuru gelmedi")

    # Arayüz atlansa bile başvuran kendi başvurusunu kabul edemez, sahiplik uydurulamaz.
    accept = 'db.from("applications").update({ status: "accepted" }).eq("project_id", arg).select()'
    assert api(member, accept, project) == {"data": [], "code": None}
    assert api(guest, accept, project)["code"] == "42501"
    assert api(member, 'db.from("applications").upsert({ project_id: arg, text: "x", status: "accepted" })', project)["code"] == "42501"
    assert api(owner, 'db.from("applications").insert({ project_id: arg, text: "Kendime" })', project)["code"] == "42501"
    assert api(member, 'db.from("projects").update({ owner_id: shared.user }).eq("id", arg).select()', project)["code"] == "42501"
    forged = '''db.from("projects").insert({ name: "Sahte", desc: "x", cat: "Tarım", stage: "Fikir", mode: "Uzaktan",
      owner_id: shared.projects.find((q) => q.id === arg).owner_id })'''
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
    owner.locator(".tabs").get_by_text("Gelen başvurular").click()
    card = owner.locator("main .panel", has_text="React ile katkı sunarım")
    expect(card).to_contain_text("Burak Aday")
    card.get_by_text("Kabul et", exact=True).click()
    expect(card).to_contain_text("Kabul edildi")
    go(member, "projects")
    go(member, f"job/{number}")
    expect(member.locator("main")).to_contain_text("Kabul edildi")
    # Bağlantılar iki tarafa da yalnızca kabulden sonra görünür.
    expect(card).to_contain_text("Bu üye henüz GitHub veya LinkedIn bağlantısı eklemedi.")
    for page, name in ((owner, "ayse"), (member, "burak")):
        api(page, 'db.from("profiles").update({ github: "https://github.com/" + arg, bio: arg + " biyografi" }).eq("id", shared.user)', name)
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
    for path in ("startuplar/99999999/", "ekip/99999999/", "startuplar/abc/", "forum/99999999/", "firsatlar/yok/", "yok/"):
        guest.goto(site + path)
        expect(guest.locator("main h3")).to_have_text("Sayfa bulunamadı")

    # Bir üye tek istekle bile en fazla 10 proje açabilir.
    bulk = '''db.from("projects").insert(Array.from({ length: arg }, (_, i) =>
      ({ name: "Toplu " + i, desc: "x", cat: "Tarım", stage: "Fikir", mode: "Uzaktan" })))'''
    assert api(guest, bulk, 11)["code"] == "PT429"
    assert api(guest, bulk, 10)["code"] is None
    go(guest, "create")
    guest.fill("[name=name]", "On birinci")
    guest.fill("[name=desc]", "x")
    guest.click("form button.primary")
    expect(guest.locator("form .error")).to_have_text("En fazla 10 startup ekleyebilirsin.")
    print("Bulunamadı sayfası ve proje sınırı OK")

    # Oturum yenilemede korunur; çıkış ve yeniden giriş çalışır.
    member.reload()
    expect(member.locator("main")).to_contain_text("Kabul edildi")
    member.click("#accountButton")
    member.get_by_text("Çıkış yap").click()
    member.wait_for_url(site)
    expect(member.locator("#account")).to_have_text("Giriş yap")
    api(member, 'db.auth.signInWithPassword({ email: arg, password: "dogru-sifre" })', f"burak-{run}@example.com")
    go(member, "settings")
    expect(member.locator("main")).to_contain_text(f"burak-{run}@example.com")
    member.get_by_text("Diğer cihazlardan çıkış yap").click()
    expect(member.locator("#toast")).to_have_text("Diğer cihazlardaki oturumlar kapatıldı")
    go(member, "profile")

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

    go(member, f"job/{number}")
    member.get_by_text("Başvuruyu geri çek").click()
    expect(member.get_by_role("button", name="Başvuru gönder")).to_be_visible()
    assert api(owner, 'db.from("applications").select().eq("project_id", arg)', project)["data"] == []
    print("Oturum, profil ve geri çekme OK")

    # İlk dil tarayıcıdan gelir; Supabase yavaşken ana sayfa beklemeden açılır.
    slow = browser.new_context(locale="tr-TR", reduced_motion="reduce").new_page()
    slow.on("pageerror", lambda e: errors.append(str(e)))
    slow.route("**/config.js*", lambda r: r.fulfill(content_type="text/javascript", body=CONFIG))
    held = []
    slow.route("**/rest/v1/**", lambda r: held.append(r))
    slow.goto(site)
    expect(slow.get_by_role("link", name="Fırsatlara bak")).to_be_visible(timeout=2000)
    assert "Yükleniyor" not in slow.inner_text("main")
    go(slow, f"project/{number}")
    expect(slow.locator("main")).to_contain_text("Yükleniyor…", timeout=2000)
    for request in held:
        request.abort()
    print("Açılış OK")

    assert not errors, errors
    browser.close()
