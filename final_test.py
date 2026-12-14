"""Check the release against the built application with a keyless API."""

import os

from playwright.sync_api import expect, sync_playwright

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--no-sandbox"])
    p = b.new_page(
        reduced_motion="reduce",
        viewport={"width": 375, "height": 812},
        color_scheme="dark",
    )
    p.set_default_timeout(18000)
    errors, leaked = [], []
    p.on("pageerror", lambda error: errors.append(str(error)))
    p.on(
        "request",
        lambda req: (
            leaked.append(req.url)
            if "private-sample" in (req.post_data or "") + req.url
            else None
        ),
    )
    p.goto("http://127.0.0.1:4173/")
    p.wait_for_selector("text=Local search")
    p.get_by_role("button", name="Skip to workspace").focus()
    p.keyboard.press("Enter")
    expect(p.locator("main")).to_be_focused()

    def click(label):
        scope = (
            p.locator("nav")
            if label in ("Recruiter", "Projects", "Studio", "Job Intelligence")
            else p
        )
        scope.get_by_role("button", name=label, exact=True).click()

    def fits():
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")

    click("Projects")
    click("Library")
    for query, name in [
        ("Query a spreadsheet", "AI Data Analyst Agent"),
        ("Heart signals", "PulseLab"),
        ("Shortest paths", "RouteLab"),
        ("Prompt compression", "Context Engineering"),
    ]:
        click(query)
        hit = p.locator(".research .sourceRow").first
        expect(hit).to_contain_text(name, timeout=15000)
        assert "#L" in hit.locator("a").get_attribute("href")
        fits()
    click("Project tools")
    click("Timeline")
    click("Education")
    expect(p.locator(".career article")).to_contain_text(
        "Netaji Subhas University of Technology"
    )
    p.get_by_text("Repository health", exact=True).wait_for()
    fits()
    click("Project tools")
    click("Benchmarks")
    p.get_by_text("Answer checks · 9/9").wait_for()
    print("Source ranking, anchors, timeline and answer checks passed")
    click("Recruiter")
    p.locator(".journeys summary").click()
    click("Data science review")
    for i in range(3):
        expect(p.locator(".journeyScene")).to_contain_text("0" + str(i + 1))
        fits()
        if i < 2:
            click("Next project in review")
    click("Replace brief selection with these projects")
    expect(p.locator(".curate summary")).to_contain_text("3 selected")
    click("Job Intelligence")
    click("AI engineer")
    click("Map requirements")
    click("Build a role presentation")
    p.locator(".showcase .primary").click()
    expect(p.locator(".roleCue")).to_contain_text("Matching skills")
    p.keyboard.press("Escape")
    print("Guided brief and role-specific deck passed")
    click("Studio")
    click("Advanced")
    expect(p.locator(".promptCard")).to_have_count(1)
    expect(p.locator(".promptCard")).to_contain_text("What could fail")
    click("Adaptive")
    p.get_by_label("Practice answer", exact=True).fill("Example")
    click("Review answer")
    expect(p.locator(".promptCard")).to_contain_text("What goes into")
    p.locator(".story summary").click()
    p.locator(".story textarea").fill("private-sample")
    click("Next prompt")
    with p.expect_download() as draft:
        click("Export private draft")
    assert "private-sample" in draft.value.path().read_text()
    fits()
    click("Recruiter")
    click("Studio")
    assert p.locator(".story textarea").input_value() == ""
    assert not leaked and not errors, (leaked, errors)
    b.close()
    print("Adaptive depth and draft isolation passed")
