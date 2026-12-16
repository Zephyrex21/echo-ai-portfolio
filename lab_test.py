from playwright.sync_api import sync_playwright
import os

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--no-sandbox"])
    p = b.new_page(reduced_motion="reduce", viewport={"width": 1366, "height": 820})
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.set_default_timeout(15000)
    p.goto("http://127.0.0.1:4173")
    p.wait_for_selector("text=Local search")

    def click(n):
        p.get_by_role("button", name=n, exact=True).click()

    click("Projects")
    click("Project tools")
    click("Playgrounds")
    click("Most units")
    assert "SUM(units)" in p.locator(".labPanel pre").first.inner_text()
    click("Agentic RAG Assistant")
    p.get_by_label("Search passages").fill("spreadsheet")
    assert "AI Data Analyst Agent" in p.locator(".labPanel article").first.inner_text()
    click("Cryptex")
    click("Revoke link")
    assert "revoked" in p.locator(".labPanel output").inner_text()
    click("Vision Interpretability Studio")
    click("Clear pixels")
    click("Pixel 5")
    assert p.locator(".pixels button").nth(4).get_attribute("aria-pressed") == "true"
    click("RouteLab")
    assert "Cost 5" in p.locator(".labPanel output").inner_text()
    click("B–C")
    assert "Cost 7" in p.locator(".labPanel output").inner_text()
    click("Project tools")
    click("Decisions")
    click("Proposed test")
    assert "memory" in p.locator(".labPanel output").inner_text()
    assert not errors, errors
    print("playgrounds and decisions passed")
    click("Project tools")
    click("Benchmarks")
    p.get_by_text("Retrieval benchmarks", exact=True).wait_for()
    assert "29/29" in p.locator(".labPanel").inner_text()
    click("Project tools")
    click("Timeline")
    assert p.locator(".milestones a").count() > 3
    assert p.locator(".labPanel p a").count() >= 3
    click("Project tools")
    click("Skill graph")
    svg = p.locator("svg[aria-label='Rotate connections']")
    first = svg.locator("g").first
    before = first.get_attribute("transform")
    svg.press("ArrowRight")
    assert first.get_attribute("transform") != before
    p.locator(".graph button").first.click()
    assert p.locator(".graph a").count()
    for view in [
        "Playgrounds",
        "Decisions",
        "Timeline",
        "Benchmarks",
        "Skill graph",
        "Catalog",
    ]:
        p.set_viewport_size({"width": 320, "height": 700})
        if view != "Catalog":
            click("Project tools")
        click(view)
        p.wait_for_timeout(350)
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"), view
    click("Data science")
    p.set_viewport_size({"width": 1366, "height": 820})
    click("Recruiter")
    p.get_by_text("Data science · Selected work").wait_for()
    click("Studio")
    for i in range(3):
        p.get_by_label("Practice answer", exact=True).fill(
            "We would test performance against a baseline."
        )
        click("Review answer")
    p.get_by_text("Session complete.", exact=False).wait_for()
    click("Restart practice")
    click("Ask ECHO")
    click("Voice language")
    assert p.get_by_role("option").all_inner_texts() == ["English", "हिन्दी"]
    p.get_by_role("option", name="हिन्दी").click()
    p.locator("textarea").first.fill("CGPA")
    click("Send")
    p.locator(".answer").last.get_by_text("सीजीपीए", exact=False).wait_for()
    assert not p.locator(".inspector").count()
    assert "सीजीपीए" in p.locator(".answer").last.inner_text()
    assert not errors, errors
    print(
        "benchmarks, timeline, graph, role brief, practice, language and clean chat passed"
    )
