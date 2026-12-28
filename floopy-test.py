from pathlib import Path
from playwright.sync_api import sync_playwright
from test_browser import launch
with sync_playwright() as api:
    browser = launch(api)
    t = browser.new_page(viewport=dict(width=360, height=760), reduced_motion="reduce")
    errors = []
    t.on("pageerror", lambda error: errors.append(str(error)))
    t.set_default_timeout(3000)
    t.goto(Path("index.html").absolute().as_uri())
    t.click(".discover-picks")
    assert t.locator(".pick").count() == 3
    assert "Floopy’s picks" in t.inner_text("dialog")
    assert t.locator(".pick svg").count() == 6
    for width in [320, 375, 1360]:
        t.set_viewport_size(dict(width=width,height=720))
        for lang in ["tr", "en"]:
            t.click("dialog [data-lang="+lang+"]")
            old = t.inner_text(".picks")
            t.click(".more-picks")
            assert t.inner_text(".picks") != old
            assert t.eval_on_selector("dialog","e=>e.scrollWidth<=e.clientWidth")
    t.locator(".pick").nth(1).click()
    t.wait_for_url("**#job/*")
    # The URL changes before the hashchange handler closes the dialog.
    t.locator("dialog").wait_for(state="hidden")
    t.evaluate("location.hash='home'")
    t.wait_for_selector(".mascot")
    t.emulate_media(reduced_motion="no-preference")
    t.hover(".mascot")
    t.mouse.down()
    assert t.locator(".lift").count()
    t.mouse.up()
    assert t.locator(".floopy-star").count() == 7
    t.locator(".floopy-star").first.wait_for(state="detached")
    assert not t.locator(".floopy-star").count()
    t.emulate_media(reduced_motion="reduce")
    t.evaluate("location.hash='projects'")
    t.fill("[name=query]", "AgroSnese")
    assert t.locator(".near-results a").first.inner_text() == "AgroSense"
    t.check("[name=saved]")
    assert not t.locator(".near-results").count()
    t.evaluate("location.hash='offers'")
    t.wait_for_selector(".filters")
    t.fill("[name=query]", "TEKNOFES")
    t.fill("[name=query]", "TEKNOFSET")
    assert t.locator(".near-results a").first.inner_text() == "TEKNOFEST"
    assert not errors, errors
    print("Floopy OK")
