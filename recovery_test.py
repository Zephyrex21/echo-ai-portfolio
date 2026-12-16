"""Exercise failure paths with simulated speech and chat, without provider calls."""
import os
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--no-sandbox"])
    p = browser.new_page(service_workers="block", reduced_motion="reduce")
    p.set_default_timeout(10000)
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.add_init_script("""
        window.SpeechSynthesisUtterance=class { constructor(text){this.text=text} };
        speechSynthesis.getVoices=()=>[{lang:'en-IN',name:'Microsoft Neerja',voiceURI:'neerja'}];
        speechSynthesis.speak=u=>{window.spoken=u.text};
        window.SpeechRecognition=class {
          start(){window.rec=this}
          abort(){window.aborted=true}
        }
    """)
    p.goto("http://127.0.0.1:4173/")
    p.wait_for_selector("text=Local search")

    def button(name):
        return p.get_by_role("button", name=name, exact=True)

    checks = {}
    button("Dictate question").click()
    button("Stop listening").click()
    p.evaluate("""() => {
      rec.onresult({results:[[{transcript:'late result'}]]}); rec.onend()
    }""")
    field = p.get_by_role("textbox", name="Ask ECHO", exact=True)
    checks["reject late dictation"] = field.input_value() == ""
    field.fill("My draft")
    p.route("**/api/chat", lambda r: r.fulfill(
        body='{"type":"text","data":"Original answer"}\n{"type":"sources","data":[]}\n{"type":"done"}\n'))
    button("Candidate overview").click()
    expect(p.locator(".answer")).to_have_text("Original answer")
    checks["preserve typed draft"] = field.input_value() == "My draft"
    button("Read aloud").click()
    button("Hear ECHO introduce itself").click()
    expect(button("Stop ECHO introduction")).to_be_visible()
    checks["reset interrupted speech"] = button("Read aloud").is_visible()
    button("Stop ECHO introduction").click()
    p.route("**/api/chat", lambda r: r.fulfill(status=503), times=1)
    button("Regenerate").click()
    p.locator("article [role=alert]").first.wait_for()
    checks["keep answer on failure"] = p.locator(".answer").inner_text() == "Original answer"
    button("Job Intelligence").click()
    p.get_by_text("Import a full job description").click()
    draft = p.get_by_label("Full job description")
    draft.fill("Required: Python")
    button("Extract requirements").click()
    jd = p.get_by_label("Requirements", exact=True)
    jd.fill("Python")
    with p.expect_response("**/api/job-match"):
        button("Map requirements").click()
    expect(jd).to_be_enabled()
    checks["keep unapplied import"] = draft.input_value() == "Required: Python"
    jd.fill(",".join(f"skill{i}" for i in range(61)))
    checks["reject over limit"] = button("Map requirements").is_disabled()
    jd.fill(" , ; - ")
    checks["reject empty requirements"] = button("Map requirements").is_disabled()
    print(checks, errors)
    assert all(checks.values()) and not errors
    browser.close()
