from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    b = pw.chromium.launch(
        executable_path=__import__("os").getenv("CHROME"), args=["--no-sandbox"]
    )
    p = b.new_page(viewport={"width": 1366, "height": 850})
    p.set_default_timeout(12000)
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.route(
        "**/health", lambda route: route.fulfill(status=503, body="Starting"), times=1
    )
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
    click("Answer mode")
    p.keyboard.press("ArrowDown")
    p.keyboard.press("Enter")
    assert "Technical" in p.get_by_role("button",name="Answer mode").inner_text()
    click("Answer mode")
    p.keyboard.press("Escape")
    assert not p.get_by_role("listbox").count()
    for w, h in [(1366, 850), (375, 684), (320, 540)]:
        p.set_viewport_size({"width": w, "height": h})
        p.wait_for_function(
            "Math.abs(document.querySelector('.app').offsetHeight-innerHeight)<2"
        )
        assert p.locator(".thread").evaluate(
            "el=>getComputedStyle(el).scrollbarWidth==='none'"
        )
        assert p.locator(".composer").evaluate(
            "el=>innerHeight-el.getBoundingClientRect().bottom<45 && el.getBoundingClientRect().bottom<=innerHeight"
        )
    p.locator(".thread").evaluate("el=>el.scrollTop=0")
    click("Jump to latest")
    p.set_viewport_size({"width": 1366, "height": 850})
    click("Clear chat")
    click("Candidate overview")
    p.wait_for_selector("text=Résumé")
    click("Clear chat")
    # Hold the response until Stop is pressed, even on a fast local server.
    pending = []
    p.route("**/api/chat", lambda route: pending.append(route), times=1)
    with p.expect_request("**/api/chat"):
        click("Compare projects")
    click("Stop")
    p.wait_for_selector("text=incomplete")
    if pending:
        pending[0].abort()
    click("Clear chat")
    click("Projects")
    p.wait_for_timeout(650)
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
    p.get_by_label("Requirements",exact=True).fill("Python\nReact with Kubernetes\nTerraform")
    click("Map requirements")
    p.wait_for_selector("text=1 documented")
    snap("job")
    click("Studio")
    click("Skill")
    p.keyboard.type("pyod")
    p.keyboard.press("Enter")
    assert p.locator(".network strong").inner_text() == "Pyodide"
    p.locator(".network button").first.click()
    click("Systems")
    p.locator(".practice summary").click()
    assert p.locator(".practice a").is_visible()
    snap("studio")
    click("Ask ECHO")
    click("Voice language")
    for option in p.get_by_role("option").all():
        assert option.evaluate("""el=>{
            const r=el.getBoundingClientRect();
            return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
        }""")
    p.get_by_role("option", name="हिन्दी").click()
    assert p.locator(".voice .choiceTrigger").inner_text() == "हिं"
    p.emulate_media(reduced_motion="reduce")
    for page in ["Projects", "Job Intelligence", "Studio", "Ask ECHO"]:
        p.set_viewport_size({"width": 320, "height": 700})
        click(page)
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"), page
    assert not errors, errors
    print("browser ok")
    b.close()
