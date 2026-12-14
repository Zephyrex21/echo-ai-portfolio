"""ECHO 5.0 feature flows with native scrollbar settings and populated role data."""
import os
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.getenv("CHROME"),
                           args=["--no-sandbox"], ignore_default_args=["--hide-scrollbars"])
    p = b.new_page(viewport={"width": 1366, "height": 820}, reduced_motion="reduce")
    errors = []
    p.on("pageerror", lambda err: errors.append(str(err)))
    p.set_default_timeout(16000)
    p.goto("http://127.0.0.1:4173/")
    p.wait_for_selector("text=Local search")

    def click(name):
        p.get_by_role("button", name=name, exact=True).click()

    def fit():
        assert p.evaluate("""() => {
            const root=document.documentElement
            return root.scrollWidth<=root.clientWidth && getComputedStyle(root).scrollbarWidth==='none'
             && [...document.querySelectorAll('main,main *')].every(e=>!e.clientWidth ||
                typeof e.className!=='string' || ['INPUT','TEXTAREA'].includes(e.tagName) ||
                e.scrollWidth<=e.clientWidth+2 || getComputedStyle(e).overflowX==='hidden')
        }""")

    click("Projects")
    expect(p.locator(".previewStart")).to_have_count(24)
    click("Preview workflow for AI Data Analyst Agent")
    click("Next stage")
    expect(p.locator(".steps")).to_contain_text("Query planning")
    click("Close preview")
    p.locator(".skillLinks button").first.click()
    expect(p.locator(".skillResult")).to_contain_text("React")
    assert 0 < p.locator(".grid section").count() < 24
    click("Clear skill ×")
    p.get_by_role("checkbox").first.check()
    p.get_by_role("checkbox").nth(1).check()
    p.evaluate("window.scrollTo(0,document.body.scrollHeight)")
    assert p.evaluate("window.scrollY>100")
    expect(p.locator(".compareTray")).to_be_in_viewport()
    click("Remove AI Data Analyst Agent")
    click("Remove Agentic RAG Assistant")
    click("Job Intelligence")
    p.get_by_label("Requirements", exact=True).fill("Python and React\nprivate-sample"+"x"*105)
    click("Map requirements")
    p.locator(".matchList").wait_for()
    for w in (320, 375, 640, 768, 901, 1024, 1440):
        p.set_viewport_size({"width": w, "height": 812})
        fit()
    p.set_viewport_size({"width": 375, "height": 812})
    click("3 Matches")
    expect(p.locator(".matchList")).to_be_in_viewport()
    click("Studio")
    click("2 Practise")
    expect(p.locator(".practice")).to_be_in_viewport()
    click("3 Story")
    assert p.locator(".story").evaluate("e=>e.open")
    p.locator("nav").get_by_role("button", name="Recruiter", exact=True).click()
    click("Data science")
    with p.expect_download() as d:
        click("Save printable brief")
    text = d.value.path().read_text()
    assert "Data science" in text and "github.com" in text and "private-sample" not in text
    p.get_by_label("Include pasted requirements in exports").check()
    with p.expect_download() as d:
        click("Save printable brief")
    assert "private-sample" in d.value.path().read_text()
    p.locator(".showcase button").first.click()
    click("Full screen")
    assert p.locator(".deck").evaluate("e=>e.offsetWidth===innerWidth")
    click("Exit full screen")
    click("Close")
    click("Ask ECHO")
    click("Featured projects")
    p.locator(".depthSwitch").wait_for()
    p.locator(".depthSwitch").get_by_text("Technical", exact=True).click()
    expect(p.locator(".technicalNote").first).to_be_visible()
    click("Concise")
    expect(p.locator(".technicalNote")).to_have_count(0)
    click("Detailed")
    assert not errors, errors
    print("5.0 previews, filters, tray, mobile workspaces, private brief, deck and depth passed")
    b.close()
