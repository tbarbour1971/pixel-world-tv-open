from pathlib import Path
from base64 import b64decode
from playwright.sync_api import sync_playwright, expect
import os

assets=Path(__file__).resolve().parents[1]/'app/src/main/assets'
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.environ.get('PIXEL_CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
    page=b.new_page(viewport={'width':1280,'height':720})
    requests=[]
    pixel=b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/pN0AAAAASUVORK5CYII=')
    def serve(route):
        name=route.request.url.split('pixel.test/',1)[1].split('?')[0]
        path=assets/name
        if name.startswith(('live/radar/', 'live/extra/')):
            requests.append(name)
            route.fulfill(status=200, content_type='image/png', body=pixel)
        elif path.is_file(): route.fulfill(path=path)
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
    expect(page.locator('#lowerLeftClocks .clock')).to_have_count(6)
    expect(page.locator('#lowerRightClocks .clock')).to_have_count(6)
    expect(page.locator('#lowerExtraClocks .clock')).to_have_count(6)
    expect(page.locator('#dailyInfoWord')).to_be_visible()
    assert 'live/extra/aurora' not in requests
    assert page.locator('header .controls button').evaluate_all(
        '(items)=>items.map(el=>el.id)'
    ) == ['format','leftFeed','rightFeed','lowerLeftFeed','lowerRightFeed','lowerExtraFeed','customize','idleSetup','help','rename']
    expect(page.locator('.lowerRow button')).to_have_count(0)
    page.locator('#leftFeed').focus()
    for id in ('rightFeed','lowerLeftFeed','lowerRightFeed','lowerExtraFeed','customize'):
        page.keyboard.press('ArrowRight')
        expect(page.locator('#'+id)).to_be_focused()
    for id in ('lowerExtraFeed','lowerRightFeed','lowerLeftFeed'):
        page.keyboard.press('ArrowLeft')
        expect(page.locator('#'+id)).to_be_focused()
    page.keyboard.press('Enter')
    expect(page.get_by_role('button', name='Catholic saint / feast')).to_be_focused()
    page.get_by_role('button', name='Northern lights forecast').click()
    expect(page.locator('#lowerLeftTile img')).to_be_visible()
    expect(page.locator('#lowerLeftClocks')).to_be_hidden()
    expect(page.locator('#lowerRightTile .dailyHeading')).to_be_visible()
    expect(page.locator('#lowerLeftFeed')).to_be_focused()
    page.locator('#lowerRightFeed').click()
    page.get_by_role('button', name='U.S. radar overview').click()
    expect(page.locator('#lowerRightTile img')).to_be_visible()
    for width,height in ((1280,720),(1920,1080),(1024,600)):
        page.set_viewport_size(dict(width=width,height=height))
        assert page.evaluate("() => {const t=document.querySelector('.ticker').getBoundingClientRect();return [...document.querySelectorAll('.lowerSlot,.lowerLive img')].filter(el=>el.getClientRects().length).every(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.bottom<=t.top+1;});}")
    page.locator('#lowerExtraFeed').click()
    expect(page.get_by_role('button', name='Swap Feed C ↔ D')).to_be_hidden()
    page.get_by_role('button', name='World clocks').click()
    expect(page.locator('#lowerExtraClocks')).to_be_visible()
    page.reload()
    expect(page.locator('#lowerExtraClocks')).to_be_visible()
    expect(page.locator('#lowerLeftTile img')).to_be_visible()
    expect(page.locator('#lowerRightTile img')).to_be_visible()
    page.locator('#lowerLeftFeed').click()
    page.get_by_role('button', name='World clocks').click()
    expect(page.locator('#lowerLeftClocks')).to_be_visible()
    expect(page.locator('#lowerRightTile img')).to_be_visible()
    page.goto('http://pixel.test/index.html?dream=1')
    expect(page.locator('#idleSetup')).to_be_hidden()
    expect(page.locator('.top .panel').first).to_be_visible()
    expect(page.locator('#lowerLeftFeed')).to_be_hidden()
    expect(page.locator('#lowerRightFeed')).to_be_hidden()
    expect(page.locator('#lowerExtraFeed')).to_be_hidden()
    expect(page.locator('#lowerExtraClocks')).to_be_visible()
    expect(page.locator('#dailyInfoDefinition')).to_be_visible()
    expect(page.locator('#lowerLeftClocks')).to_be_visible()
    expect(page.locator('#lowerRightTile img')).to_be_visible()
    b.close()
print('PASS: Chromium remote focus, independent bottom feeds, relaunch and idle-view persistence, and no overlap at three display sizes.')
