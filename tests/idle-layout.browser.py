from pathlib import Path
from playwright.sync_api import sync_playwright, expect

assets=Path(__file__).resolve().parents[1]/'app/src/main/assets'
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=b.new_page(viewport={'width':1280,'height':720})
    def serve(route):
        name=route.request.url.split('pixel.test/',1)[1].split('?')[0]
        path=assets/name
        if path.is_file(): route.fulfill(path=path)
        else: route.fulfill(status=503,body='')
    page.route('http://pixel.test/**',serve)
    page.goto('http://pixel.test/index.html')
    button=page.get_by_role('button',name='Set up Pixel World as your screen saver')
    expect(button).to_be_visible()
    page.locator('#customize').focus()
    page.keyboard.press('ArrowRight')
    expect(button).to_be_focused()
    for width,height in ((1280,720),(1920,1080),(1024,600)):
        page.set_viewport_size(dict(width=width,height=height))
        page.evaluate('document.fonts.ready')
        assert page.evaluate("() => {const c=document.querySelector('.controls').getBoundingClientRect(); const n=document.querySelector('.brand').getBoundingClientRect(); return c.left >= n.right-1 && c.right<=innerWidth+1;}")
    page.goto('http://pixel.test/index.html?dream=1')
    expect(page.locator('#idleSetup')).to_be_hidden()
    expect(page.locator('.top .panel').first).to_be_visible()
    b.close()
print('PASS: Chromium remote focus, no header overlap at three display sizes, and no setup control in the idle layout.')
