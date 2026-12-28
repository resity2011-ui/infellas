"""Yönetim panelini ve yönetici yetkilerini yerel Supabase'e karşı dener.

Önce: supabase start   (yalnızca yerel veritabanına karşı çalıştır; üye ve içerik oluşturur)
"""
import subprocess
from datetime import date, timedelta

from playwright.sync_api import expect, sync_playwright

from members import api, errors, go, join, run, visitor
from test_browser import launch


def sql(text):
    """Supabase SQL Editor'de yapılan adımın yereldeki karşılığı."""
    command = ["docker", "exec", "supabase_db_infellas", "psql", "-U", "postgres", "-v", "ON_ERROR_STOP=1", "-tAc", text]
    return subprocess.run(command, check=True, capture_output=True, text=True).stdout.strip()


def denied(result):
    assert result["code"] == "42501" or (result["code"] is None and not result["data"]), result


def add(page, table, row):
    result = api(page, f'db.from("{table}").insert(arg).select("id").single()', row)
    assert result["data"], result
    return result["data"]["id"]


def remove(page, text):
    """Paneldeki satırı iki basışla sil."""
    row = page.locator("#results .panel", has_text=text).first
    row.get_by_role("button", name="Sil", exact=True).click()
    row.get_by_text("Silmek için tekrar bas").click()
    expect(page.locator("#results")).not_to_contain_text(text)


with sync_playwright() as play:
    browser = launch(play)
    admin, writer, other, guest = (visitor(browser) for _ in range(4))
    main = {page: page.locator("main") for page in (admin, writer, other, guest)}
    join(admin, "Yönetici Üye", "a-yonetici")
    join(writer, "Yazan Üye", "a-yazan")
    join(other, "Diğer Üye", "a-diger")
    email = f"a-yazan-{run}@example.com"
    secret = f"gizli başvuru {run}"
    private = f"özel mesaj {run}"
    day = str(date.today() + timedelta(days=5))

    project = add(writer, "projects", {"name": f"Pano {run}", "desc": "<b>x</b>", "cat": "Tarım", "stage": "Fikir", "mode": "Uzaktan", "role": "Tasarımcı"})
    kept = add(other, "projects", {"name": f"Kalan {run}", "desc": "x", "cat": "Tarım", "stage": "Fikir", "mode": "Uzaktan", "role": "Yazılımcı"})
    comment = add(writer, "posts", {"project_id": kept, "kind": "comment", "text": f"kötü yorum {run}"})
    topic = add(writer, "topics", {"kind": "Soru", "name": f"Konu {run}", "desc": "x", "cat": "Finans"})
    answer = add(writer, "answers", {"topic_id": topic, "text": f"kötü yanıt {run}"})
    event = add(writer, "events", {"name": f"Etkinlik {run}", "desc": "x", "day": day, "place": "Ankara"})
    application = add(writer, "applications", {"project_id": kept, "text": secret})
    add(writer, "messages", {"project_id": kept, "application_id": application, "text": private})
    public = {"projects": project, "posts": comment, "topics": topic, "answers": answer, "events": event}

    # Yönetici olmayan üye ve ziyaretçi: sayfa yok, veritabanı da reddeder.
    member = other.evaluate("shared.user")
    calls = ('db.rpc("admin_stats")', 'db.rpc("admin_report")', 'db.rpc("admin_members")', 'db.rpc("admin_applications")',
             'db.rpc("admin_block", { member: arg, block: true })', 'db.rpc("require_admin")',
             'db.from("admins").select()', 'db.from("blocked_members").select()',
             'db.from("admins").insert({ user_id: arg })', 'db.from("blocked_members").delete().eq("user_id", arg)')
    for page in (admin, other, guest):  # admin henüz yetkili değil
        for call in calls:
            assert api(page, call, member)["code"] == "42501", call
    for table, row in public.items():
        if table != "posts":  # Bu yorum "other" üyesinin kendi projesinde; onu silmeye zaten yetkili.
            denied(api(other, f'db.from("{table}").delete().eq("id", arg).select()', row))
        denied(api(guest, f'db.from("{table}").delete().eq("id", arg).select()', row))
    go(other, "admin")
    expect(main[other].locator("h3")).to_have_text("Sayfa bulunamadı")
    other.click("#accountButton")
    assert other.get_by_text("Yönetim paneli").count() == 0
    go(guest, "admin")
    expect(main[guest].locator("h1")).to_have_text("Infellas’a giriş yap")
    print("Yetkisiz erişim OK")

    # UYELIK.md'deki adımla yönetici ekle.
    grant = f"insert into public.admins select id from auth.users where email = lower('A-yonetici-{run}@example.com') on conflict (user_id) do update set user_id = excluded.user_id returning user_id"
    boss = admin.evaluate("shared.user")
    assert boss in sql(grant) and boss in sql(grant)
    admin.reload()
    admin.click("#accountButton")
    admin.get_by_text("Yönetim paneli").click()
    expect(main[admin].locator(".stat")).to_have_count(6)
    # Açılış bitmeden panele geçilince de veri gelir.
    go(admin, "profile")
    admin.reload()
    go(admin, "admin")
    expect(main[admin].locator(".stat")).to_have_count(6)
    expect(main[admin]).to_contain_text(f"Etkinlik {run}")
    open_tab = lambda name: main[admin].locator(".tabs").get_by_role("link", name=name, exact=True).click()

    # Grafikler: günlük sayılar, dönem seçimi ve klavyeyle gezinme.
    sql(f"update public.projects set created_at = now() - interval '40 days' where id = {kept}")
    api(admin, "refresh().then(() => { render(); return {} })")
    expect(main[admin].locator(".plot")).to_have_count(4)
    figure = main[admin].locator("figure", has_text="Yeni startup’lar")
    expect(figure.locator(".slot")).to_have_count(30)
    recent = lambda days: sql(f"select count(*) from public.projects where (created_at at time zone 'Europe/Istanbul')::date > (now() at time zone 'Europe/Istanbul')::date - {days}")
    expect(figure.locator("strong")).to_have_text(recent(30))
    main[admin].get_by_role("button", name="Son 12 hafta", exact=True).click()
    expect(figure.locator(".slot")).to_have_count(12)
    expect(figure.locator("strong")).to_have_text(recent(84))
    assert recent(84) != recent(30)
    figure.locator(".plot").focus()
    admin.keyboard.press("ArrowRight")
    expect(figure.locator(".tip")).to_contain_text(figure.locator(".slot").last.get_attribute("data-n"))
    print("Grafikler OK")

    # Üyeler ve arama; özel yazışmalar panele hiç gelmez.
    open_tab("Üyeler")
    main[admin].get_by_label("Listede ara").fill(email)
    expect(main[admin].locator("#results .list-row")).to_have_count(1)
    expect(main[admin].locator("#results .list-row")).to_contain_text("Yazan Üye")
    open_tab("Başvurular")
    row = main[admin].locator("#results .list-row", has_text=f"Kalan {run}")
    expect(row).to_contain_text("Yazan Üye")
    expect(row).to_contain_text("İncelemede")
    data = admin.evaluate("JSON.stringify(shared)") + admin.content()
    assert secret not in data and private not in data
    for table in ("applications", "messages", "work_items", "notifications", "marks"):
        assert not api(admin, f'db.from("{table}").select()')["data"], table
    print("Listeler ve gizlilik OK")

    # Engelleme: üye yazamaz ve değiştiremez, okuyabilir ve kendi kaydını silebilir.
    row.get_by_role("link", name="Yazan Üye").click()
    card = main[admin].locator("#results .list-row")
    expect(card).to_have_count(1)
    card.get_by_role("button", name="Engelle", exact=True).click()
    expect(card).to_contain_text("Engelli")
    tries = {
        "posts": {"project_id": kept, "kind": "comment", "text": "x"},
        "topics": {"kind": "Soru", "name": "x", "desc": "x", "cat": "Finans"},
        "answers": {"topic_id": topic, "text": "x"},
        "events": {"name": "x", "desc": "x", "day": day, "place": "x"},
        "messages": {"project_id": kept, "application_id": application, "text": "x"},
        "work_items": {"project_id": project, "kind": "task", "text": "x"},
        "projects": {"name": "x", "desc": "x", "cat": "Tarım", "stage": "Fikir", "mode": "Uzaktan"},
    }
    for table, values in tries.items():
        assert api(writer, f'db.from("{table}").insert(arg).select()', values)["code"] == "42501", table
    denied(api(writer, 'db.from("profiles").update({ name: "Yeni" }).eq("id", shared.user).select()'))
    denied(api(writer, 'db.from("projects").update({ name: "Yeni" }).eq("id", arg).select()', project))
    denied(api(writer, 'db.rpc("admin_block", { member: shared.user, block: false })'))
    assert api(writer, 'db.from("projects").select("id")')["data"]
    assert api(writer, 'db.from("answers").delete().eq("id", arg).select("id")', add(other, "answers", {"topic_id": topic, "text": "x"}))["data"] == []
    card.get_by_role("button", name="Engeli kaldır").click()
    expect(card.get_by_role("button", name="Engelle", exact=True)).to_be_visible()
    add(writer, "answers", {"topic_id": topic, "text": f"geri döndü {run}"})
    assert api(admin, 'db.rpc("admin_block", { member: arg, block: true })', boss)["code"] == "42501"
    print("Engelleme OK")

    # Yönetici siler ama başkasının içeriğini değiştiremez.
    denied(api(admin, 'db.from("projects").update({ name: "Değişti" }).eq("id", arg).select()', project))
    for tab, text in (("Yorumlar", f"kötü yorum {run}"), ("Forum", f"kötü yanıt {run}"), ("Etkinlikler", f"Etkinlik {run}")):
        open_tab(tab)
        remove(admin, text)
    # Konu silinince yanıtları da gider.
    row = main[admin].locator("#results .panel", has=admin.locator(".tag", has_text="Soru"), has_text=f"Konu {run}")
    open_tab("Forum")
    row.get_by_role("button", name="Sil", exact=True).click()
    row.get_by_text("Silmek için tekrar bas").click()
    expect(main[admin].locator("#results")).not_to_contain_text(f"Konu {run}")
    open_tab("Startup’lar")
    expect(main[admin]).to_contain_text("<b>x</b>")
    remove(admin, f"Pano {run}")
    for table, row in public.items():
        assert api(guest, f'db.from("{table}").select("id").eq("id", arg)', row)["data"] == [], table
    assert api(guest, 'db.from("projects").select("id").eq("id", arg)', kept)["data"]
    print("İçerik kaldırma OK")

    # İngilizcede çevrilmemiş arayüz metni yok.
    admin.click("header [data-lang=en]")
    for tab in admin.evaluate("Object.keys(adminTabs)"):
        go(admin, "admin?tab=" + tab)
        expect(main[admin].locator(".skeleton")).to_have_count(0)
        left = main[admin].evaluate("""(el) => {
          const copy = el.cloneNode(true);
          copy.querySelectorAll("[translate=no]").forEach((x) => x.remove());
          return copy.textContent.match(/[^\\s]*[çğışöüÇĞİŞÖÜ][^\\s]*/g) || [];
        }""")
        assert not left, (tab, left)
    print("Çeviri OK")

    # Yetki geri alınınca panel kapanır.
    sql(f"delete from public.admins where user_id = '{boss}'")
    assert api(admin, 'db.rpc("admin_members")')["code"] == "42501"
    admin.reload()
    expect(main[admin].locator("h3")).to_have_text("Page not found")

    assert not errors, errors
    browser.close()
