"""Üyelik testlerinin ortak parçaları: yerel site, ziyaretçiler ve doğrudan veritabanı istekleri."""
import os
import tempfile
import threading
import uuid
from pathlib import Path

from playwright.sync_api import expect

from build import build, server

API = os.environ.get("SUPABASE_URL", "http://127.0.0.1:54321")
KEY = os.environ["SUPABASE_KEY"]
CONFIG = f'const config = {{ url: "{API}", key: "{KEY}" }};'

# Yayındaki gibi bir alt klasör değil, yerel sunucunun kökü.
local = server(build(Path(tempfile.mkdtemp()) / "site", "/"))
threading.Thread(target=local.serve_forever, daemon=True).start()
site = f"http://127.0.0.1:{local.server_port}/"
run = uuid.uuid4().hex[:8]
errors = []


def visitor(browser, **options):
    page = browser.new_context(**{"locale": "tr-TR", "reduced_motion": "reduce", **options}).new_page()
    page.set_default_timeout(8000)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.route("**/config.js*", lambda r: r.fulfill(content_type="text/javascript", body=CONFIG))
    page.goto(site)
    page.wait_for_function("status === 'ready'")
    return page


def go(page, route):
    """Uygulama içinde "project/12" gibi bir sayfaya geç."""
    page.evaluate("r => navigate(r)", route)


def join(page, name, email):
    """Sitede yalnızca Google ve GitHub düğmesi var; yerelde şifreli hesapla aynı oturumu aç."""
    code = page.evaluate(
        """async ([name, email]) => {
          const { error } = await db.auth.signUp({ email, password: "dogru-sifre", options: { data: { name } } });
          await sync();
          return error?.code ?? null;
        }""",
        [name, f"{email}-{run}@example.com"],
    )
    assert code is None, code
    go(page, "profile")
    expect(page.locator("main h1")).to_have_text(name)


def api(page, script, arg=None):
    """Arayüzü atlayıp üyenin kendi oturumuyla veritabanına doğrudan istek gönder."""
    return page.evaluate("async (arg) => { const { data, error } = await (" + script + "); return { data, code: error?.code } }", arg)
