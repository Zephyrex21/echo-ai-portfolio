from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    b = pw.chromium.launch(
        executable_path=__import__("os").getenv("CHROME"), args=["--no-sandbox"]
    )
    p = b.new_page(viewport={"width": 1366, "height": 850})
    p.set_default_timeout(12000)
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.route("**/health", lambda route: route.fulfill(status=503,body="Starting"), times=1)
    p.route("**/api/projects", lambda route: route.abort(), times=1)
    p.goto("http://127.0.0.1:5173")
    p.wait_for_selector("text=Local search")

    def snap(name):
        assert p.evaluate("document.body.scrollWidth<=innerWidth")
        p.screenshot(path="screenshots/" + name + ".png", full_page=True)

    def click(name):
        p.get_by_role("button", name=name, exact=True).click()

    snap("home")
    click("Featured projects")
    p.wait_for_selector(".answer:has-text('Cryptex')")
    p.wait_for_selector(".links a:has-text('Cryptex')")
    click("Clear chat")
    click("Candidate overview")
    p.wait_for_selector("text=Résumé")
    click("Clear chat")
    click("Compare projects")
    click("Stop")
    p.wait_for_selector("text=incomplete")
    click("Clear chat")
    click("Projects")
    p.screenshot(path="screenshots/projects.png")
    p.get_by_role("checkbox").first.check()
    p.get_by_role("checkbox").nth(1).check()
    click("Compare (2/2)")
    p.wait_for_selector("text=Provider code")
    assert "Shared technologies" in p.inner_text("body")
    snap("compare")
    click("Clear chat")
    p.set_viewport_size({"width": 375, "height": 812})
    snap("mobile")
    click("Toggle theme")
    click("Job Intelligence")
    p.locator("textarea").fill("Python\nReact with Kubernetes\nTerraform")
    click("Map requirements")
    p.wait_for_selector("text=1 documented")
    snap("job")
    click("Studio")
    p.locator(".picker select").select_option("Python")
    p.locator(".network button").first.click()
    click("Systems")
    p.locator(".practice summary").click()
    assert p.locator(".practice a").is_visible()
    snap("studio")
    click("Ask ECHO")
    p.get_by_label("Voice language").select_option("hi-IN")
    p.emulate_media(reduced_motion="reduce")
    for page in ["Projects", "Job Intelligence", "Studio", "Ask ECHO"]:
        p.set_viewport_size({"width": 320, "height": 700})
        click(page)
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"), page
    assert not errors, errors
    print("browser ok")
    b.close()
