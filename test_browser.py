"""Shared browser launcher for the test scripts.

Uses Playwright's own Chromium (`playwright install chromium`) and falls back
to an installed Edge or Chrome. Set TEST_BROWSER=msedge to force a channel.
"""
import os
from playwright.sync_api import Error


def launch(api):
    forced = os.environ.get("TEST_BROWSER")
    if forced:
        return api.chromium.launch(channel=forced)
    if os.path.exists(api.chromium.executable_path):
        return api.chromium.launch()
    for channel in ["msedge", "chrome"]:
        try:
            return api.chromium.launch(channel=channel)
        except Error:
            pass
    raise SystemExit("No browser found. Run: playwright install chromium")
