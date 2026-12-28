from pathlib import Path
from playwright.sync_api import sync_playwright
from test_browser import launch

with sync_playwright() as api:
    browser = launch(api)
    page = browser.new_page(reduced_motion="reduce")
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(Path("index.html").absolute().as_uri())
    page.evaluate("document.fonts.ready")
    snapshot = """() => [
      document.documentElement.scrollWidth, document.documentElement.scrollHeight, scrollY,
      ...[...document.querySelectorAll('.pitch .flex,.art,.landing section,.landing .card,.cta,footer')]
        .map(e => e.getBoundingClientRect().top + scrollY)
    ]"""
    for width in [320, 355, 360, 375, 390, 412, 480, 600, 740, 741, 768, 900, 1024, 1150, 1280, 1360, 1440]:
        page.set_viewport_size(dict(width=width, height=800))
        page.evaluate("new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")
        page.evaluate("scrollTo({top:455,behavior:'instant'})")
        before = page.evaluate(snapshot)
        assert before[0] <= width and before[2] == 455, (width, before)
        for lang in ["tr", "en"]:
            page.evaluate("l => changeLanguage(l)", lang)
            after = page.evaluate(snapshot)
            assert before == after, (width, before, after)
            assert page.evaluate("""() => [...document.querySelectorAll('.landing .card, .pitch .btn, .project p')]
                .every(e => e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1)"""), width
    page.emulate_media(reduced_motion="no-preference")
    page.evaluate("['tr','en','tr','en','tr'].forEach(l => changeLanguage(l))")
    page.wait_for_function("document.documentElement.lang === 'tr' && !localeTransition")
    assert page.evaluate(snapshot) == before
    assert not errors, errors
    print("Landing layout and rapid switching OK")
