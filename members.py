"""Üyelik testlerinin ortak parçaları: yerel site, ziyaretçiler ve doğrudan veritabanı istekleri."""
import os
import threading
import uuid
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import expect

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
