"""Regression tests for session privacy, keyboard isolation and chat payload limits."""
import json
import os

from playwright.sync_api import expect, sync_playwright

url = "http://127.0.0.1:4173/"
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--no-sandbox"])
    context = browser.new_context(service_workers="block", reduced_motion="reduce")
    context.set_default_timeout(12000)
    errors, requests = [], []

    def respond(route):
        requests.append(route.request.post_data)
        route.fulfill(body='{"type":"text","data":"Complete"}\n{"type":"sources","data":[]}\n{"type":"done"}\n')

    context.route("**/api/chat", respond)

    def visit():
        page = context.new_page()
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        page.goto(url)
        page.wait_for_selector("text=Local search")
        return page

    def click(page, name):
        page.get_by_role("button", name=name, exact=True).click()

    def ask(page, prompt):
        field = page.get_by_role("textbox", name="Ask ECHO", exact=True)
        field.fill(prompt)
        field.press("Enter")
        expect(page.locator(".answer").last).to_have_text("Complete")
        expect(page.get_by_role("button", name="Saved conversations")).to_be_enabled()

    a = visit()
    click(a, "Saved conversations")
    a.keyboard.press("Alt+2")
    a.keyboard.press("Control+k")
    expect(a.locator("dialog[open]")).to_have_count(1)
    a.get_by_label("Remember chats on this device").check()
    click(a, "Close conversations")
    b = visit()
    ask(a, "First tab")
    ask(b, "Second tab")
    a.wait_for_function("JSON.parse(localStorage.getItem('echo.chats.v1')).length === 2")
    click(a, "Saved conversations")
    click(a, "Delete Second tab")
    ask(b, "After deletion")
    expect(b.locator("dialog[open] [role=alert]")).to_be_visible()
    click(b, "Close conversations")
    assert len(a.evaluate("JSON.parse(localStorage.getItem('echo.chats.v1'))")) == 1
    a.get_by_label("Remember chats on this device").click()
    click(a, "Turn off and delete saved chats")
    click(a, "Close conversations")
    ask(b, "After opt out")
    assert b.evaluate("localStorage.getItem('echo.chats.v1')") is None
    b.close()

    turns = []
    for i in range(5):
        turns.extend([dict(role="user", content=str(i)+"क"*1799),
                      dict(role="assistant", content="क"*4000)])
    turns.extend([dict(role="user", content="Interrupted"), dict(role="assistant", content="", error="Stopped")])
    a.evaluate("data => localStorage.setItem('echo.chats.v1', JSON.stringify(data))",
               [dict(id="long", turns=turns), dict(id="invalid", turns=turns[:-1])])
    a.reload()
    a.wait_for_selector("text=Local search")
    click(a, "Saved conversations")
    expect(a.locator(".saved")).to_have_count(1)
    click(a, turns[0]["content"][:80])
    ask(a, "क"*1800)
    assert len(requests[-1].encode()) <= 65536
    assert json.loads(requests[-1])["history"] == turns[4:10]
    a.wait_for_function("localStorage.getItem('echo.public.v1') !== null")
    a.route("**/health", lambda route: route.fulfill(
        json={"ready": True, "engine": "Local", "review": True}))
    a.reload()
    a.wait_for_selector("text=Local search")
    a.wait_for_function("localStorage.getItem('echo.public.v1') === null")
    assert not errors, errors
    browser.close()
    print("Multi-tab deletion, opt-out, modal shortcuts and UTF-8 history passed")
