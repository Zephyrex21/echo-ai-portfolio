"""Verify silent tour, distinct art, interview library and linked chat."""
import os
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--no-sandbox"])
    p = b.new_page(reduced_motion="reduce", viewport={"width": 375, "height": 812})
    p.set_default_timeout(14000)
    requests, errors = [], []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.on("request", lambda r: requests.append(r.url) if r.url.endswith("/api/speech") else None)
    p.goto("http://127.0.0.1:4173/")

    def click(name):
        p.get_by_role("button", name=name, exact=True).click()

    click("Meet Saurabh · 60s")
    assert not p.get_by_role("button", name="Narration").count()
    for step in ["Introduction", "Education", "Analytics", "Retrieval", "Sharing",
                 "Skills", "Milestones", "Next steps"]:
        click("Go to " + step)
        assert len(p.locator(".tour .scene > p").inner_text()) > 75
    click("Close tour")
    assert not requests
    click("Projects")
    shapes = p.locator(".grid section .artwork").evaluate_all(
        "els=>els.map(e=>e.querySelector('g').innerHTML.replace(/url[(].*?[)]/g,'paint'))")
    assert len(set(shapes)) == 24
    assert p.get_by_role("button", name="Architecture", exact=True).count() == 24
    click("Studio")
    p.locator(".bankToggle").click()
    click("Aptitude")
    assert p.locator(".bankList summary").count() == 12
    p.locator(".bankBody input").fill("latency")
    p.locator(".bankList summary").click()
    assert "140 ms" in p.locator(".bankList details p").inner_text()
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
    click("Profile")
    p.locator(".bankList summary").first.click()
    p.get_by_role("button", name="Ask in chat").click()
    expect(p.locator(".answer").last).to_contain_text("NSUT")
    assert not errors, errors
    b.close()
    print("Silent tour, project artwork and interview checks passed")
