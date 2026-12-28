"""Forum, mesaj, bildirim, çalışma alanı ve listeleri birkaç üyeyle yerel Supabase'e karşı dener.

Önce: supabase start   (yalnızca yerel veritabanına karşı çalıştır; üye ve proje oluşturur)
"""
from datetime import date, timedelta

from playwright.sync_api import expect, sync_playwright

from members import api, errors, go, join, run, visitor
from test_browser import launch


def send(page, button, **fields):
    """Gönder düğmesi `button` olan formu doldurup yolla."""
    form = page.locator("form").filter(has=page.get_by_role("button", name=button, exact=True)).last
    for name, value in fields.items():
        form.locator(f"[name={name}]").fill(value)
    form.locator("button.primary").click()


def reopen(page, hash):
    """Diğer üyenin yazdığını görmek için sayfayı sunucudan yeniden aç."""
    go(page, hash)
    page.reload()


def denied(result):
    assert result["code"] == "42501" or (result["code"] is None and not result["data"]), result


with sync_playwright() as play:
    browser = launch(play)
    owner, member, other, guest = (visitor(browser) for _ in range(4))
    main = {page: page.locator("main") for page in (owner, member, other, guest)}
    title = f"Ortak {run}"
    join(owner, "Ayşe Kurucu", "c-ayse")
    join(member, "Burak Aday", "c-burak")
    join(other, "Ceren Üye", "c-ceren")

    # Proje düzenleme: yalnızca sahibi.
    go(owner, "create")
    send(owner, "Projeyi paylaş", name="Taslak", desc="İlk hâli", role="Tasarımcı")
    owner.wait_for_url("**#project/1*")
    number = int(owner.url.split("/")[-1])
    project = number - 1000
    owner.get_by_text("Projeyi düzenle").click()
    assert owner.input_value("[name=desc]") == "İlk hâli"
    send(owner, "Kaydet", name=title, desc="Son hâli")
    owner.wait_for_url(f"**#project/{number}")
    expect(main[owner]).to_contain_text("Son hâli")
    reopen(member, f"project/{number}")
    expect(main[member].locator("h2")).to_have_text(title)
    assert member.get_by_text("Projeyi düzenle").count() == 0
    go(member, f"edit/{number}")
    expect(main[member].locator("h2")).to_have_text("Sayfa bulunamadı")
    denied(api(member, 'db.from("projects").update({ name: "Ele geçti" }).eq("id", arg).select()', project))
    denied(api(member, 'db.from("projects").delete().eq("id", arg).select()', project))
    denied(api(guest, 'db.from("projects").delete().eq("id", arg).select()', project))
    denied(api(owner, 'db.from("projects").update({ likes: 999 }).eq("id", arg).select()', project))
    print("Proje düzenleme OK")

    # Beğeni, kaydetme ve takip hesapta durur; beğeni sayısı ortaktır, kimin beğendiği gizlidir.
    go(member, f"project/{number}")
    for button in ("Kaydet", "Takip et"):
        main[member].get_by_role("button", name=button, exact=True).click()
    main[member].get_by_role("button", name="Projeyi beğen, 0 beğeni").click()
    expect(main[member].get_by_role("button", name="Projeyi beğen, 1 beğeni")).to_have_attribute("aria-pressed", "true")
    member.evaluate("localStorage.removeItem(storageKey)")
    reopen(member, f"project/{number}")
    expect(main[member]).to_contain_text("Kaydedildi")
    expect(main[member]).to_contain_text("Takiptesin")
    reopen(guest, f"project/{number}")
    expect(main[guest].get_by_role("button", name="Projeyi beğen, 1 beğeni")).to_have_attribute("aria-pressed", "false")
    go(member, "profile")
    member.get_by_text("Kaydettiklerim").click()
    expect(main[member].locator(".project")).to_contain_text(title)
    assert api(other, 'db.from("marks").select()')["data"] == []
    denied(api(guest, 'db.from("marks").select()'))
    go(guest, f"project/{number}")
    main[guest].get_by_role("button", name="Kaydet", exact=True).click()
    guest.wait_for_url("**#login")
    go(member, "record/0")
    main[member].get_by_role("button", name="Kaydet", exact=True).click()
    expect(main[member]).to_contain_text("Kaydedildi")
    print("Beğeni, kaydetme ve takip OK")

    # Yorumu herkes okur; günlüğü yalnızca ekip yazar; takipçiye bildirim gider.
    go(member, f"project/{number}")
    assert main[member].get_by_text("Güncelleme ekle").count() == 0
    send(member, "Yorum yap", text="<b>Harika</b> fikir")
    expect(main[member]).to_contain_text("<b>Harika</b> fikir")
    denied(api(member, 'db.from("posts").insert({ project_id: arg, kind: "log", text: "Sahte" }).select()', project))
    denied(api(guest, 'db.from("posts").insert({ project_id: arg, kind: "comment", text: "x" }).select()', project))
    denied(api(member, 'db.from("posts").insert({ project_id: arg, kind: "comment", text: "x", author_id: P.find((q) => q.id === arg).owner_id }).select()', project))
    reopen(guest, f"project/{number}")
    expect(main[guest]).to_contain_text("<b>Harika</b> fikir")
    assert guest.locator("main form").count() == 0
    reopen(owner, f"project/{number}")
    send(owner, "Güncelleme ekle", text="Pilot başladı")
    expect(main[owner]).to_contain_text("Pilot başladı")
    reopen(member, "alerts")
    expect(main[member]).to_contain_text("Takip ettiğin projede güncelleme var.")
    go(owner, "alerts")
    expect(main[owner]).to_contain_text("Projene yorum yapıldı.")
    expect(owner.locator("header .bell.unread")).to_be_visible()
    owner.get_by_text("Tümünü okundu işaretle").click()
    expect(owner.locator("header .bell.unread")).to_have_count(0)
    print("Yorum, günlük ve bildirim OK")

    # Başvuru bildirimi ve başvuran ile sahip arasındaki mesajlar.
    go(member, f"job/{number}")
    send(member, "Başvuru gönder", text="Tasarım yaparım")
    expect(main[member]).to_contain_text("İncelemede")
    send(member, "Gönder", text="Ne zaman konuşalım?")
    expect(main[member]).to_contain_text("Ne zaman konuşalım?")
    reopen(owner, "alerts")
    expect(main[owner]).to_contain_text("Yeni ekip başvurusu aldın.")
    main[owner].get_by_text("Yeni mesajın var.").click()
    owner.wait_for_url(f"**#job/{number}")
    expect(main[owner]).to_contain_text("Ne zaman konuşalım?")
    send(owner, "Gönder", text="Yarın uygun")
    # Karşı taraf yazarken gelen mesaj listeye eklenir, yazdığı silinmez.
    member.locator("main form [name=text]").fill("Yarım kalan")
    member.evaluate("sync()")
    expect(main[member]).to_contain_text("Yarın uygun")
    assert member.input_value("main form [name=text]") == "Yarım kalan"
    member.locator("main form [name=text]").fill("")
    application = api(member, 'db.from("applications").select("id").eq("project_id", arg)', project)["data"][0]["id"]
    assert api(other, 'db.from("messages").select()')["data"] == []
    assert api(other, 'db.from("notifications").select()')["data"] == []
    denied(api(guest, 'db.from("messages").select()'))
    denied(api(other, 'db.from("messages").insert({ project_id: arg[0], application_id: arg[1], text: "x" }).select()', [project, application]))
    denied(api(member, 'db.from("messages").insert({ project_id: arg, text: "Ekibe" }).select()', project))
    denied(api(member, 'db.from("work_items").insert({ project_id: arg, kind: "task", text: "x" }).select()', project))
    denied(api(member, 'db.from("notifications").insert({ user_id: S.user, kind: "accepted" }).select()'))
    denied(api(member, 'db.rpc("notify_member", { target: S.user, what: "x", project: null, application: null, topic: null })'))
    # Reddedilen başvuran okur ama yazamaz; sahibi başkasının projesine mesaj iliştiremez.
    owner.get_by_text("Reddet", exact=True).click()
    expect(main[owner]).to_contain_text("Reddedildi")
    reopen(member, f"job/{number}")
    expect(main[member]).to_contain_text("Yarın uygun")
    assert member.locator("main form").count() == 0
    denied(api(member, 'db.from("messages").insert({ project_id: arg[0], application_id: arg[1], text: "x" }).select()', [project, application]))
    assert api(owner, 'db.from("applications").update({ status: "accepted" }).eq("id", arg).select("id")', application)["data"]
    reopen(member, "alerts")
    expect(main[member]).to_contain_text("Başvurun kabul edildi.")
    print("Mesajlar OK")

    # Çalışma alanı ekibin tamamına ortak, başkalarına kapalı.
    go(member, f"work/{number}")
    day = str(date.today() + timedelta(days=3))
    for text, name in (("Prototipi çiz", "Yeni görev"), ("Toplantı notu", "Yeni not"), ("https://example.com/dosya", "Dosya bağlantısı")):
        form = member.locator("main form", has_text=name)
        form.locator("[name=text]").fill(text)
        form.locator("button").click()
        expect(main[member]).to_contain_text(text)
    form = member.locator("main form", has=member.locator("[name=day]"))
    form.locator("[name=day]").fill(day)
    form.locator("[name=text]").fill("Demo toplantısı")
    form.locator("button").click()
    expect(main[member]).to_contain_text("Demo toplantısı")
    send(member, "Gönder", text="Ekibe selam")
    reopen(owner, f"work/{number}")
    for text in ("Prototipi çiz", "Toplantı notu", "https://example.com/dosya", "Demo toplantısı", "Ekibe selam"):
        expect(main[owner]).to_contain_text(text)
    owner.get_by_role("button", name="Prototipi çiz").click()
    expect(main[owner]).to_contain_text("Görevler · 1/1")
    assert api(other, 'db.from("work_items").select()')["data"] == []
    assert api(other, 'db.from("messages").select()')["data"] == []
    denied(api(guest, 'db.from("work_items").select()'))
    denied(api(other, 'db.from("work_items").delete().eq("project_id", arg).select()', project))
    denied(api(other, 'db.from("work_items").update({ done: false }).eq("project_id", arg).select()', project))
    go(other, "work")
    expect(main[other]).to_contain_text("Çalışma alanı bir projeyle açılır.")
    print("Çalışma alanı OK")

    # Forum: konu, yanıt, oy ve çözüldü.
    go(guest, "forum")
    guest.get_by_text("Tartışma başlat").click()
    guest.wait_for_url("**#login")
    go(other, "forum")
    other.get_by_text("Tartışma başlat").click()
    send(other, "Paylaş", name=f"Soru {run}", desc="Nasıl başladınız?", tags="mvp")
    other.wait_for_url("**#topic/1*")
    address = other.url.split("#")[1]
    topic = int(address.split("/")[1]) - 1000
    expect(other.locator("dialog")).to_be_hidden()
    reopen(member, address)
    member.get_by_text("0 · Oy ver").click()
    expect(main[member]).to_contain_text("1 · Oyu geri al")
    send(member, "Yanıtla", text="Önce görüşme yaptık")
    expect(main[member]).to_contain_text("Önce görüşme yaptık")
    assert member.get_by_text("Çözüldü olarak işaretle").count() == 0
    denied(api(member, 'db.from("topics").update({ solved: true }).eq("id", arg).select()', topic))
    denied(api(other, 'db.from("topics").update({ votes: 99 }).eq("id", arg).select()', topic))
    denied(api(other, 'db.from("answers").delete().eq("topic_id", arg).select()', topic))
    reopen(guest, address)
    expect(main[guest]).to_contain_text("Önce görüşme yaptık")
    reopen(other, address)
    other.get_by_text("Çözüldü olarak işaretle").click()
    expect(main[other]).to_contain_text("Çözüldü ✓")
    go(other, "alerts")
    expect(main[other]).to_contain_text("Konuna yanıt geldi.")
    go(other, "forum")
    expect(main[other].locator("a.card", has_text=f"Soru {run}")).to_contain_text("1 yanıt · 1 oy")
    print("Forum OK")

    # Etkinlik ekleme ve katılma.
    go(owner, "events")
    owner.get_by_text("Etkinlik ekle").click()
    send(owner, "Paylaş", name=f"Buluşma {run}", desc="Tanışalım", day=day, place="Ankara")
    card = lambda page: main[page].locator(".card", has_text=f"Buluşma {run}")
    expect(card(owner)).to_contain_text("0 katılımcı")
    reopen(member, "events")
    card(member).get_by_text("Etkinliğe katıl").click()
    expect(card(member)).to_contain_text("1 katılımcı")
    go(member, f"work/{number}")
    expect(main[member]).to_contain_text(f"Buluşma {run}")
    denied(api(member, 'db.from("events").delete().eq("name", arg).select()', f"Buluşma {run}"))
    assert api(owner, 'db.from("event_members").select()')["data"] == []
    print("Etkinlikler OK")

    # Saatlik sınır, tek istekte çok kayıtla da aşılamaz.
    bulk = 'db.from("events").insert(Array.from({ length: 6 }, () => ({ name: "Toplu", desc: "x", day: arg, place: "x" })))'
    assert api(other, bulk, day)["code"] == "IF429"

    # Yayında örnek içerik kalmadı; İngilizcede çevrilmemiş arayüz metni yok.
    for hash in ("home", "projects", "team", "forum", "events", "offers", "record/6", "alerts", "work", "profile", f"project/{number}", f"job/{number}", f"edit/{number}"):
        reopen(owner, hash)
        expect(main[owner].locator("[role=status]")).to_have_count(0)
        for word in ("Demo ", "demo", "Örnek", "AgroSense", "Mayıs"):
            assert word not in main[owner].inner_text().replace("Demo toplantısı", "").replace("Video veya demo", ""), (hash, word)
    owner.click("header [data-lang=en]")
    for hash in ("home", "projects", "team", "forum", "events", "offers", "record/6", "alerts", "work", "profile", "create", f"project/{number}", f"job/{number}", f"edit/{number}", address):
        reopen(owner, hash)
        expect(main[owner].locator("[role=status]")).to_have_count(0)
        left = main[owner].evaluate("""(el) => {
          const copy = el.cloneNode(true);
          copy.querySelectorAll("[translate=no],textarea").forEach((x) => x.remove());
          return copy.textContent.replace(/TÜBİTAK|İTÜ Çekirdek|ODTÜ TEKNOKENT|İstanbul/g, "").match(/[^\\s]*[çğışöüÇĞİŞÖÜ][^\\s]*/g) || [];
        }""")
        assert not left, (hash, left)
    owner.click("header [data-lang=tr]")
    print("Demo metni ve çeviri OK")

    # Silinen projeyle başvuru, mesaj, yorum ve kayıtlar da gider; açık sayfa bunu fark eder.
    go(member, f"project/{number}")
    expect(main[member]).to_contain_text("Pilot başladı")
    go(owner, f"edit/{number}")
    owner.get_by_role("button", name="Projeyi sil").click()
    owner.get_by_text("Silmek için tekrar bas").click()
    owner.wait_for_url("**#profile")
    member.evaluate("sync()")
    expect(main[member].locator("h2")).to_have_text("Sayfa bulunamadı")
    for table in ("posts", "applications", "messages", "work_items", "marks"):
        assert api(member, f'db.from("{table}").select().eq("project_id", arg)', project)["data"] == [], table
    print("Proje silme OK")

    assert not errors, errors
    browser.close()
