"""Check the bot, portfolio links and general versus explicit project cards."""
import os
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--no-sandbox"])
    p = b.new_page(reduced_motion="reduce", viewport={"width":1366,"height":800},service_workers="block")
    p.set_default_timeout(16000)
    requests, errors = [], []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.add_init_script("""window.Audio=class {
        play(){window.played=true;return Promise.resolve()}
        pause(){window.paused=true}
    }""")
    p.route("**/health", lambda r:r.fulfill(json={"ready":True,"review":False,"engine":"Local","speechProvider":"online","neuralVoice":True}))
    def speak(route):
        requests.append(route.request.post_data_json)
        route.fulfill(content_type="audio/mpeg",body=b"audio")
    p.route("**/api/speech",speak)
    p.goto("http://127.0.0.1:4173/")
    p.wait_for_selector("text=Local search")
    def click(name):
        p.get_by_role("button",name=name,exact=True).click()
    bot=p.locator(".botTrigger")
    for width in (320,375,640):
        p.set_viewport_size({"width":width,"height":812})
        assert p.evaluate("""()=>document.querySelector('.botTrigger').getBoundingClientRect().bottom <= document.querySelector('nav').getBoundingClientRect().top"""), width
    p.set_viewport_size({"width":1366,"height":800})
    bot.hover()
    expect(p.locator("#botHint")).to_be_visible()
    assert not requests
    assert "Ishita" not in p.locator("#botHint").inner_text()
    bot.click()
    p.wait_for_function("window.played")
    assert requests[0]["language"]=="en-IN" and "Saurabh" in requests[0]["text"]
    click("Stop ECHO introduction")
    p.wait_for_function("window.paused")
    assert not p.get_by_role("button",name="Activity",exact=True).count()
    def ask(q,n):
        p.get_by_role("textbox",name="Ask ECHO",exact=True).fill(q)
        if n == 1:
            p.keyboard.press("Enter")
        else:
            click("Send")
        expect(p.locator(".thread article").last.locator(".insights summary")).to_have_count(n,timeout=15000)
    expected=["AI Data Analyst Agent","Agentic RAG Assistant","Cryptex"]
    ask("hi",3)
    expect(p.locator(".insights summary")).to_have_text(expected)
    ask("Give me a candidate overview",3)
    expect(p.locator(".insights").last.locator("summary")).to_have_text(expected)
    assert not p.get_by_text("Behind the answer").count()
    assert "7.36" in p.locator(".answer").last.inner_text()
    for width in (320,390,768,1366):
        p.set_viewport_size({"width":width,"height":780})
        assert p.evaluate("""()=>{const bot=document.querySelector('.botTrigger').getBoundingClientRect(),send=document.querySelector('.send').getBoundingClientRect();return (bot.top>=send.bottom||bot.left>=send.right)&&document.documentElement.scrollWidth<=innerWidth}"""),width
    # Simulate a delayed visualViewport callback after a height reduction.
    p.set_viewport_size({"width":320,"height":640})
    assert p.evaluate("""() => {
        const root = document.documentElement;
        root.style.setProperty('--visible-height', '812px');
        const fits = document.querySelector('.app').offsetHeight <= innerHeight &&
          document.querySelector('.botTrigger').getBoundingClientRect().top >=
          document.querySelector('.send').getBoundingClientRect().bottom;
        root.style.removeProperty('--visible-height');
        return fits;
    }""")
    p.set_viewport_size({"width":1366,"height":780})
    p.wait_for_function("Math.abs(document.querySelector('.app').offsetHeight-innerHeight)<2")
    ask("Explain HeatWatch India",1)
    expect(p.locator(".insights").last.locator("summary")).to_have_text("HeatWatch India")
    click("Projects")
    links=p.locator(".grid .projectLinks")
    expect(links).to_have_count(24)
    repos=links.locator("a[href^='https://github.com/Zephyrex21/']").evaluate_all("a=>a.map(e=>e.href)")
    assert len(set(repos))==24 and not any("/blob/" in url for url in repos)
    expect(links.locator("a")).to_have_count(24)
    p.get_by_role("button", name="Architecture", exact=True).nth(2).click()
    expect(p.locator("dialog.blueprint[open] a[href='https://cryptex-file-sharing-9243.onrender.com/']")).to_have_count(1)
    click("Close details")
    assert not p.get_by_text("Groq", exact=False).count()
    click("Studio")
    expect(p.get_by_role("button",name="ECHO Voice",exact=True)).to_have_attribute("aria-pressed","true")
    assert not any(name in p.locator("body").inner_text() for name in ("Ishita","Sarvam","Groq"))
    assert not errors, errors
    print("Introduction, project routing and card links passed")
    b.close()
