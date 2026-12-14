"""Exercise the built PWA with keyless retrieval, including an offline reload."""

import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(
        executable_path=os.getenv("CHROME"), args=["--no-sandbox"]
    )
    context = browser.new_context(
        reduced_motion="reduce", viewport={"width": 1366, "height": 850}
    )
    p = context.new_page()
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.set_default_timeout(18000)
    p.add_init_script("""
        window.nTurns=0;
        window.SpeechRecognition=class {
          start(){ if (++window.nTurns===1)setTimeout(()=>this.onresult({results:[[{transcript:'What is his CGPA?'}]]}),50)}
          abort(){this.onend?.()}
        };
        navigator.mediaDevices.getUserMedia=async()=>{
          const ctx=new AudioContext();
          const oscillator=ctx.createOscillator(), destination=ctx.createMediaStreamDestination();
          oscillator.connect(destination);oscillator.start();
          window.track=destination.stream.getTracks()[0];
          return destination.stream;
        };
        window.SpeechSynthesisUtterance=class { constructor(text){this.text=text} };
        speechSynthesis.getVoices=()=>[
          {lang:'en-IN',name:'Microsoft Prabhat',voiceURI:'male'},
          {lang:'en-IN',name:'Microsoft Neerja Online (Natural)',voiceURI:'neerja'}
        ];
        speechSynthesis.speak=utterance=>{window.chosen=utterance.voice?.voiceURI;window.readback=(window.readback||'')+utterance.text;if(!window.hold)setTimeout(()=>utterance.onend(),100)};
    """)

    def click(label):
        scope = (
            p.locator("nav")
            if label
            in ("Ask ECHO", "Projects", "Job Intelligence", "Studio", "Recruiter")
            else p
        )
        scope.get_by_role("button", name=label, exact=True).click()

    def check_width():
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"), (
            p.viewport_size
        )

    p.goto("http://127.0.0.1:4173/")
    p.wait_for_selector("text=Local search")
    p.wait_for_function(
        "navigator.serviceWorker.controller && localStorage.getItem('echo.public.v1')"
    )
    p.evaluate("document.fonts.ready")
    for width, height in [
        (1526, 695),
        (1280, 620),
        (768, 1024),
        (375, 667),
        (320, 480),
        (568, 320),
    ]:
        p.set_viewport_size({"width": width, "height": height})
        check_width()
        assert p.evaluate("""() => {
          const rect = s => document.querySelector(s).getBoundingClientRect()
          return document.documentElement.scrollHeight <= innerHeight &&
            rect('footer').bottom <= innerHeight + 1 &&
            rect('.orbFrame').height > 40 &&
            rect('.home>small').bottom <= rect('footer').top + 1
        }"""), (width, height)
    assert p.locator(".topic .current").inner_text() == "Saurabh."
    p.set_viewport_size({"width": 1366, "height": 850})
    click("Projects")
    p.wait_for_selector(".grid section")
    assert p.locator(".grid section").count() == 24
    for width in (1366, 770, 320):
        p.set_viewport_size({"width": width, "height": 820})
        assert p.evaluate("""() => {
          const cards = [...document.querySelectorAll('.explore .grid section')]
          return new Set(cards.map(c=>c.offsetHeight)).size===1 &&
            new Set(cards.map(c=>c.offsetWidth)).size===1 &&
            new Set(cards.map(c=>c.querySelector('.projectIcon').innerHTML)).size===24 &&
            document.documentElement.scrollHeight>innerHeight
        }"""), width
    p.set_viewport_size({"width": 1366, "height": 850})
    click("Featured")
    assert p.locator(".grid section").count() == 3
    p.get_by_role("button", name="Architecture").first.click()
    p.locator("dialog[open] .pipeline button").last.click()
    assert "computed results" in p.locator("dialog[open] .stepNote").inner_text()
    p.keyboard.press("Escape")
    print("architecture ok")
    click("Ask ECHO")
    click("Voice conversation")
    click("Start voice")
    p.wait_for_function("window.nTurns===2&&window.readback.includes('7.36')")
    assert p.evaluate("window.chosen") == "neerja"
    click("Pause voice")
    assert p.evaluate("window.track.readyState==='ended'")
    click("Close voice")
    p.evaluate("window.nTurns=0;window.hold=true")
    click("Voice conversation")
    p.locator(".barge input").check()
    click("Start voice")
    p.wait_for_function("window.nTurns===2")
    click("Pause voice")
    assert p.evaluate("window.track.readyState==='ended'")
    click("Close voice")
    p.evaluate("window.hold=false")
    print("Voice cycle and hands-free interruption passed")
    assert p.evaluate("localStorage.getItem('echo.chats.v1')===null")
    click("Saved conversations")
    p.get_by_label("Remember chats on this device").check()
    click("New chat")
    click("Candidate overview")
    p.wait_for_function("JSON.parse(localStorage.getItem('echo.chats.v1')).length===2")
    p.reload()
    click("Saved conversations")
    click("What is his CGPA?")
    p.wait_for_selector(".answer:has-text('7.36')")
    click("Saved conversations")
    p.get_by_label("Remember chats on this device").click()
    click("Turn off and delete saved chats")
    click("Close conversations")
    assert p.evaluate("localStorage.getItem('echo.chats.v1')===null")
    print("history ok")
    click("Job Intelligence")
    p.get_by_label("Requirements").fill("Python and SQL\nKubernetes")
    click("Map requirements")
    p.locator(".tailor summary").click()
    p.get_by_label("Résumé excerpt").fill("Python private-marker")
    with p.expect_request("**/api/brief") as req:
        click("Generate highlights")
    assert "private-marker" not in req.value.post_data
    assert req.value.post_data_json["mentioned"] == ["Python"]
    p.wait_for_selector(".tailor a")
    click("Recruiter")
    with p.expect_download() as dl:
        click("Download brief")
    data = dl.value.path().read_text()
    choices = p.locator(".recruiter article > a").all_inner_texts()
    assert len(choices)==3 and all(name in data for name in choices)
    assert "7.36" in data and "Kubernetes" not in data
    p.get_by_label("Include pasted requirements in exports").check()
    with p.expect_download() as dl:
        click("Download brief")
    assert "Kubernetes" in dl.value.path().read_text()
    click("Activity")
    p.wait_for_selector(".stats strong")
    click("Close activity")
    print("role, export and activity ok")
    for width in (320, 375, 768, 860, 1024, 1366):
        p.set_viewport_size({"width": width, "height": 810})
        for label in (
            "Recruiter",
            "Studio",
            "Job Intelligence",
            "Projects",
            "Ask ECHO",
        ):
            click(label)
            check_width()
            assert p.evaluate("""()=>{
            const rect=s=>document.querySelector(s).getBoundingClientRect()
            return rect('nav').bottom<=rect('aside').top || rect('nav').top>=rect('aside').bottom || rect('nav').right<=rect('aside').left
            }"""), (width, label)
            if width == 1366 and os.getenv("PREVIEW"):
                p.screenshot(path="/tmp/preview-" + label + ".png")
    print("layouts ok")
    click("Job Intelligence")
    click("Clear")
    click("AI engineer")
    click("Map requirements")
    p.locator(".matchList section").first.wait_for()
    p.get_by_label("Required only").check()
    assert p.locator(".matchList section").count() == 1
    with p.expect_download() as review:
        click("Export view")
    report = review.value.path().read_text()
    assert "Required Python" in report and "Preferred PyTorch" not in report
    click("Practise in Studio")
    assert "Python" in p.locator(".promptCard").inner_text()
    click("Answer guide")
    assert p.locator(".answerGuide li").count() == 3
    p.evaluate("window.chosen=null")
    click("Hear question")
    p.wait_for_function("window.chosen==='neerja'")
    p.evaluate("speechSynthesis.getVoices=()=>[]")
    p.get_by_role("button",name="Hear question",exact=True).wait_for()
    click("Hear question")
    p.locator(".interview [role=status]").filter(has_text="No recognised female").wait_for()
    for n in range(3):
        p.get_by_label("Practice answer",exact=True).fill("Practice example "+str(n))
        click("Review answer")
    with p.expect_download() as practice:
        click("Download practice notes")
    notes = practice.value.path().read_text()
    assert "Practice example 2" in notes and "Round 3" in notes
    print("Role handoff, voice selection, unavailable voice and practice export passed")
    context.set_offline(True)
    p.reload(wait_until="domcontentloaded")
    p.wait_for_selector("text=Saved portfolio available", state="visible")
    click("Projects")
    assert p.locator(".grid section").count() == 24
    click("Recruiter")
    p.wait_for_selector("text=Download brief")
    click("Ask ECHO")
    assert p.get_by_role("button", name="Send", exact=True).is_disabled()
    assert not errors, errors
    print("offline ok")
    browser.close()
