"""Regression coverage for focus indicators, native resize grips and text overflow."""
import os

from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(
        executable_path=os.getenv("CHROME"), args=["--no-sandbox"]
    )
    page = browser.new_page(viewport={"width": 1440, "height": 810},
                            reduced_motion="reduce")
    page.goto("http://127.0.0.1:4173/")
    page.wait_for_selector("text=Local search")
    def nav(name):
        page.locator("nav").get_by_role("button", name=name, exact=True).click()

    def fields():
        for field in page.locator("textarea:visible").all():
            assert field.evaluate("e => getComputedStyle(e).resize") == "none"
            assert field.evaluate("e => e.clientWidth <= e.parentElement.clientWidth")

    def composer():
        field = page.get_by_role("textbox", name="Ask ECHO", exact=True)
        field.focus()
        assert field.evaluate("e => getComputedStyle(e).outlineStyle") == "none"
        assert field.evaluate("e => getComputedStyle(e).resize") == "none"
        assert field.evaluate("e => getComputedStyle(e.closest('.composer')).boxShadow") != "none"
        field.fill("\n".join("A longer prompt" for _ in range(45)))
        assert field.evaluate("e => e.scrollHeight > e.clientHeight")
        assert field.evaluate("e => (e.scrollTop=e.scrollHeight,e.scrollTop>0)")
        field.fill("")
        fields()

    composer()
    # Check chat follow-up fields independently of the home composer.
    page.get_by_role("button", name="Candidate overview", exact=True).click()
    page.wait_for_selector("text=Résumé")
    composer()
    page.get_by_role("button", name="Clear chat", exact=True).click()
    for mode in ("light", "dark"):
        for width, height in ((1440, 810), (390, 812), (320, 640)):
            page.set_viewport_size({"width": width, "height": height})
            nav("Ask ECHO")
            composer()
            nav("Projects")
            search = page.get_by_role("textbox", name="Search projects")
            search.focus()
            assert search.evaluate("e=>getComputedStyle(e).outlineStyle") == "none"
            assert search.evaluate("e=>getComputedStyle(e.closest('label')).outlineStyle") == "solid"
            nav("Job Intelligence")
            page.get_by_text("Import a full job description", exact=True).click()
            fields()
            req = page.get_by_role("textbox", name="Requirements")
            req.focus()
            assert req.evaluate("e=>getComputedStyle(e).outlineStyle") == "solid"
            req.fill("Python\nSQL\n" * 100)
            assert req.evaluate("e=>e.scrollHeight>e.clientHeight")
            req.fill("")
            nav("Studio")
            fields()
            nav("Recruiter")
            fields()
            assert page.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth")
        if mode == "light":
            page.get_by_role("button", name="Toggle theme").click()
    print("Form focus, resize, overflow and theme checks passed")
    browser.close()
