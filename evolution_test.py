"""Check the live controls in the production bundle with reduced motion."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv("CHROME"),args=["--no-sandbox"])
    p=b.new_page(reduced_motion="reduce",viewport={"width":375,"height":667})
    p.set_default_timeout(15000)
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.goto("http://127.0.0.1:4173")
    def click(n):
        p.get_by_role("button",name=n,exact=True).click()
    click("Meet Saurabh · 60s")
    click("Play tour")
    click("Pause tour")
    click("Go to Analytics")
    assert "AI Data Analyst Agent" in p.locator(".tour h2").inner_text()
    click("Go to Milestones")
    assert "7.36" in p.locator(".tour .scene").inner_text()
    click("Go to Next steps")
    click("Open brief")
    p.locator(".recruiter").wait_for()
    click("Projects")
    for layout in ["List","Showcase","Grid"]:
        click(layout)
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
    p.get_by_role("button",name="Architecture").first.click()
    click("Play steps")
    click("Pause steps")
    click("Zoom in")
    click("Try example here")
    click("Most units")
    assert "SUM(units)" in p.locator("dialog[open] pre").first.inner_text()
    click("Next →")
    assert "Agentic RAG" in p.locator("dialog[open] h3").first.inner_text()
    click("Close details")
    click("Project tools")
    click("Skill graph")
    click("Full screen")
    click("Flat view")
    click("Exit full screen")
    click("Studio")
    click("Focus mode")
    p.get_by_role("button",name="Start timer",exact=False).click()
    click("Exit focus")
    click("Ask ECHO")
    click("Featured projects")
    p.locator(".insights summary").first.wait_for()
    assert len(p.locator(".insights summary").all())==3
    assert not errors,errors
    print("Tour, gallery, playback, samples, graph, focus and visual replies passed")
    b.close()
