"""Keep native scrollbar width in the layout and exercise project card elevation."""
import os

from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(
        executable_path=os.getenv("CHROME"),
        args=["--no-sandbox", "--disable-features=OverlayScrollbar"],
        ignore_default_args=["--hide-scrollbars"],
    )
    page = browser.new_page(viewport={"width": 1440, "height": 810})
    page.goto("http://127.0.0.1:4173/")
    page.wait_for_selector("text=Local search")

    def click(name):
        page.get_by_role("button", name=name, exact=True).click()

    def check_widths(view):
        for width in (320, 390, 768, 900, 1001, 1280, 1440, 1920):
            page.set_viewport_size({"width": width, "height": 810})
            actual, available = page.evaluate("""() => {
                const root = document.documentElement;
                return [root.scrollWidth, root.clientWidth];
            }""")
            assert actual <= available, (view, width, actual, available)

    click("Projects")
    card = page.locator(".grid section").first
    card.wait_for()
    for layout in ("List", "Showcase", "Grid"):
        click(layout)
        page.locator(".grid." + layout).wait_for()
        check_widths(layout)

    page.set_viewport_size({"width": 1440, "height": 810})
    art = page.locator(".miniPreview .artwork")
    assert art.count() == 24
    # Check SVG descendants only, excluding the existing hover and card transitions.
    def art_state(index, state):
        page.wait_for_function("""([index,state]) => {
            const svg = document.querySelectorAll('.miniPreview .artwork')[index];
            const effects = svg.querySelector('g').getAnimations({subtree:true});
            return state === 'off' ? !effects.length :
                effects.length && effects.every(a=>a.playState===state);
        }""", arg=[index, state], timeout=5000)

    for index in range(24):
        if index % 3 == 0:
            art.nth(index).evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
        art_state(index, "running")
    art_state(0, "off")
    click("Pause art")
    art.first.scroll_into_view_if_needed()
    art_state(0, "paused")
    click("Play art")
    art_state(0, "running")
    click("Preview workflow for AI Data Analyst Agent")
    art_state(0, "paused")
    art_state(1, "running")
    click("Close preview")
    art_state(0, "running")
    card.scroll_into_view_if_needed()
    for motion in ("no-preference", "reduce"):
        page.locator("header nav").first.hover()
        page.emulate_media(reduced_motion=motion)
        if motion == "reduce":
            art_state(0, "off")
            click("Toggle theme")
        page.wait_for_function("!document.querySelector('.grid section').matches(':hover')")
        page.wait_for_timeout(700)
        style = "e => [getComputedStyle(e).boxShadow, e.offsetWidth, getComputedStyle(e).translate]"
        shadow, width, offset = card.evaluate(style)
        card.hover()
        page.wait_for_timeout(450)
        raised, new_width, new_offset = card.evaluate(style)
        assert shadow != raised and width == new_width, (motion, shadow, raised)
        assert (offset == new_offset) == (motion == "reduce"), (motion, offset, new_offset)

    for name in ("Studio", "Job Intelligence", "Recruiter"):
        page.locator("nav").get_by_role("button", name=name, exact=True).click()
        page.wait_for_timeout(350)
        check_widths(name)
    browser.close()
    print("Native scrollbar, project card and responsive section checks passed")
