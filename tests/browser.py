"""Optional offline end-to-end test. Requires Playwright with Chromium."""
from base64 import b64decode
from pathlib import Path
import os
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def exercise(browser, folder):
    context = browser.new_context(offline=True, accept_downloads=True,
                                  viewport={"width": 1366, "height": 768})
    page = context.new_page()
    page.set_default_timeout(5000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)[:250]))
    page.on("request", lambda r: errors.append(r.url[:100]) if r.url.startswith("http") else None)
    page.on("dialog", lambda d: d.accept())
    value, click = page.evaluate, page.click

    def wait(expr):
        for _ in range(100):
            assert not errors, errors
            if value(expr):
                return
            page.wait_for_timeout(50)
        raise AssertionError((expr, page.inner_text("#status")))

    def open_game(path):
        page.goto((ROOT / path).as_uri())
        wait("!loading && !!sky")
        assert not errors, errors

    def save(kind):
        click("#save")
        with page.expect_download() as event:
            click(f'button[data-export="{kind}"]')
        path = folder / event.value.suggested_filename
        event.value.save_as(path)
        return path

    def restore(paths, count):
        page.set_input_files("#json", paths)
        wait("!loading && dirty")
        assert value("cast.length") == count, page.inner_text("#status")

    def add_png(label):
        data = value("""() => {
           const c=canvasOf(512,512),q=c.getContext('2d');
           q.fillStyle='white';q.fillRect(0,0,512,512);
           q.fillStyle='#1267ee';q.fillRect(102,86,192,256);
           return c.toDataURL().split(',')[1];
        }""")
        page.set_input_files("#png", {"name":"example.png", "mimeType":"image/png",
                                      "buffer":b64decode(data)})
        page.wait_for_selector("#editor[open]")
        page.check("#cut")
        page.check("#hit")
        page.fill("#nickname", label)
        assert value("draft.picture.width===192 && draft.picture.height===256")
        with page.expect_download() as event:
            click("#exportPng")
        assert event.value.suggested_filename.endswith(".png")
        click("#applyHero")

    paths = []
    for key in "ABCDE":
        open_game(f"dist/{key}.html")
        assert value("mode") == key
        if key in "ABC":
            add_png("새싹" + key)
            page.fill("#title", "시험 " + key)
            paths.append(save("json"))
        click("#start")
        wait("state.elapsed > .05")
        if key == "A":
            page.keyboard.press("Space")
            wait("state.jumps===1")
            page.keyboard.press("ArrowUp")
            wait("state.jumps===2")
        if key == "B":
            value("state.xp=3")
            page.wait_for_selector("#answers button")
            assert page.locator("#answers button").count() == 3
            page.locator("#answers button").first.click()
            wait("state.level===2")
        if key == "C":
            value("state.wait=0")
            page.keyboard.down("d")
            page.keyboard.down("ArrowLeft")
            wait("state.p.x>311 && state.q.x<489")
            page.keyboard.up("d")
            page.keyboard.up("ArrowLeft")
            page.keyboard.press("f")
            page.keyboard.press("Enter")
            wait("state.p.cool>0 && state.q.cool>0")
        click("#pause")
        assert value("phase") == "paused"
        assert not errors, errors
        print(key, "OK", flush=True)

    open_game("index.html")
    click("#sound")
    wait("soundOn")
    restore(paths, 5)
    assert value("['A','B','C'].every(k=>teams[k].settings.title==='시험 '+k)")
    assert value("['A','B','C'].every(k=>cast[teams[k].selected].name==='새싹'+k)")
    assert value("""async()=>{const p=makeProject(['A']);
         try {await parseProjects([p,p]);return false;}catch{}
         p.teams.A.settings.target=-10;
         try {await parseProjects([p]);return false;}catch{return true;}
    }""")
    click('button[data-mode="C"]')
    click("#player2")
    click('button[aria-label="새싹A"]')
    assert value("team.selected!==team.second && cast[team.second].name==='새싹A'")
    solo, team = save("single"), save("team")
    roster, backup, fest = save("cast"), save("all"), save("festival")
    open_game(solo)
    assert value("!editing && cast.length===2 && currentHero().name==='새싹A'")
    open_game(team)
    assert value("!editing && cast.length===5 && mode==='C'")
    open_game(fest)
    assert value("modes.join('')==='ABC' && cast.length===5 && !editing")
    assert not page.is_visible("#load")
    for k in "ABC":
        click(f'button[data-mode="{k}"]')
        click("#start")
        wait("state.elapsed>.05")
    open_game("index.html")
    restore([backup], 5)
    assert value("cast[teams.C.second].name==='새싹A'")
    click("#save")
    page.uncheck('#festivalOptions input[value="C"]')
    page.check('#festivalOptions input[value="E"]')
    with page.expect_download() as ev:
        click('button[data-export="festival"]')
    custom = folder / ev.value.suggested_filename
    ev.value.save_as(custom)
    open_game(custom)
    assert value("modes.join('')==='ABE'")
    click('button[data-mode="E"]')
    click("#start")
    wait("state.elapsed>.05")
    open_game("dist/D.html")
    restore([roster], 5)
    open_game("tools/character-prep.html")
    add_png("연습")
    open_game("dist/festival.html")
    page.set_viewport_size({"width":390,"height":844})
    for k in "ABC":
        click(f'button[data-mode="{k}"]')
        assert value("document.documentElement.scrollWidth<=innerWidth")
        click("#start")
        wait("state.elapsed>.05")
    page.goto((ROOT / "tools/icon-catalog.html").as_uri())
    assert page.locator("figure").count() == 48
    assert not errors, errors
    print("OK · offline, PNG, sounds, controls, JSON merge, exports, narrow layout, icons")
    context.close()


if __name__ == "__main__":
    with TemporaryDirectory() as temp, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
        exercise(browser, Path(temp))
        browser.close()
