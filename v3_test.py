"""Exercise public presentation links, local context and role import."""
import os
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--no-sandbox"])
    ctx = b.new_context(reduced_motion="reduce", viewport={"width": 390, "height": 760},
                        permissions=["clipboard-read", "clipboard-write"])
    p = ctx.new_page()
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.set_default_timeout(9000)
    p.goto("http://127.0.0.1:4173/")

    def click(name):
        p.get_by_role("button", name=name, exact=True).click()

    def fits():
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")

    click("Projects")
    click("Discover")
    title = p.locator(".discover .slide h2")
    first = title.inner_text()
    click("Next project →")
    expect(title).not_to_have_text(first)
    fits()
    p.locator(".discover .related button").first.click()
    click("Catalog")
    p.get_by_role("button", name="Architecture").first.click()
    click("Expand canvas")
    p.keyboard.press("ArrowRight")
    click("Exit canvas")
    click("Close details")
    click("Job Intelligence")
    p.get_by_text("Import a full job description").click()
    p.get_by_label("Full job description").fill("Requirements:\nPython\nPython\nPreferred: SQL\nBenefits: private-marker")
    click("Extract requirements")
    click("Use selected lines")
    result = p.get_by_label("Requirements", exact=True).input_value()
    assert result.count("Python") == 1 and "SQL" in result and "private-marker" not in result
    click("Map requirements")
    p.locator(".tailor").wait_for()
    click("Recruiter")
    click("Interactive résumé")
    p.locator(".resumeRow").first.wait_for()
    fits()
    click("Brief")
    p.locator(".curate summary").click()
    p.locator(".curate textarea").fill("secret-note")
    p.locator(".curate .chips button").nth(1).click()
    p.locator(".curate .chips button").first.click()
    with p.expect_download() as dl:
        click("Download brief")
    assert "secret-note" not in dl.value.path().read_text()
    click("Copy presentation link")
    p.get_by_text("Link copied").wait_for()
    url = p.evaluate("navigator.clipboard.readText()")
    assert "#brief=" in url and "secret-note" not in url and "Python" not in url
    click("Present 2 projects")
    heading = p.locator("dialog.deck h2")
    name = heading.inner_text()
    click("Next")
    expect(heading).not_to_have_text(name)
    click("Close")
    p.set_viewport_size({"width": 1300, "height": 800})
    p.goto("about:blank")
    p.goto(url)
    expect(heading).to_be_visible(timeout=12000)
    expect(heading).to_have_text(name)
    click("Close")
    assert p.evaluate("!localStorage.getItem('echo.preferences.v1')")
    click("Saved conversations")
    p.locator(".defaults summary").click()
    click("Default project")
    p.get_by_role("option", name="AI Data Analyst Agent").click()
    click("Save defaults")
    p.reload()
    p.wait_for_selector('[placeholder*="AI Data Analyst Agent"]')
    with p.expect_request("**/api/chat") as req:
        p.get_by_role("textbox",name="Ask ECHO", exact=True).fill("How does it work?")
        click("Send")
    assert req.value.post_data_json["history"][0]["content"] == "AI Data Analyst Agent"
    click("Saved conversations")
    p.locator(".defaults summary").click()
    click("Forget defaults")
    assert p.evaluate("!localStorage.getItem('echo.preferences.v1')")
    # Opt-in playback with a simulated provider and media element.
    p = b.new_context(service_workers="block").new_page()
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.set_default_timeout(9000)
    p.add_init_script("""window.Audio=class {
        play(){ window.played = true; return Promise.resolve() }
        pause(){ window.paused = true }
    }""")
    p.route("**/health", lambda r: r.fulfill(json={"ready": True, "engine":"Local",
                                                   "review":False, "speechProvider":"online","neuralVoice":True}))
    requests = []
    def speak(r):
        requests.append(r.request.post_data_json)
        r.fulfill(content_type="audio/mpeg", body=b"audio")
    p.route("**/api/speech", speak)
    p.goto("http://127.0.0.1:4173/")
    p.wait_for_selector("text=Local search")
    click("Studio")
    online_voice = p.get_by_role("button", name="ECHO Voice", exact=True)
    expect(online_voice).to_have_attribute("aria-pressed", "true")
    p.set_viewport_size({"width": 350, "height": 750})
    fits()
    assert not requests
    click("Preview English")
    p.wait_for_function("window.played")
    assert len(requests)==1 and "Saurabh" in requests[0]["text"]
    click("Stop voice")
    p.wait_for_function("window.paused")
    assert requests[0]["language"]=="en-IN"
    p.evaluate("window.played=false")
    click("Preview Hindi")
    p.wait_for_function("document.querySelector('.voicePrefs').innerText.includes('Stop voice')")
    p.wait_for_function("window.played")
    assert len(requests)==2 and requests[1]["language"]=="hi-IN"
    click("Stop voice")
    p.evaluate("window.played=false")
    click("Preview English")
    p.wait_for_function("window.played")
    click("Preview Hindi")
    expect(p.get_by_role("button", name="Preview English")).to_be_visible()
    expect(p.get_by_role("button", name="Stop voice")).to_have_count(1)
    assert len(requests)==2
    click("Device")
    expect(p.get_by_role("button",name="Stop voice")).to_have_count(0)
    p.reload()
    p.wait_for_selector("text=Local search")
    click("Studio")
    expect(online_voice).to_have_attribute("aria-pressed","false")
    click("ECHO Voice")
    expect(online_voice).to_have_attribute("aria-pressed","true")
    assert not errors, errors
    print("ECHO 3 browser checks passed")
    b.close()
