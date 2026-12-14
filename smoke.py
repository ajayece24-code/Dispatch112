from playwright.sync_api import sync_playwright
from threading import Thread
from werkzeug.serving import make_server

import logging
import os

logging.getLogger('werkzeug').setLevel(logging.ERROR)
url = os.environ.get('DISPATCH_TEST_URL')
if not url:
    from app import app
    server = make_server('127.0.0.1', 0, app, threaded=True)
    Thread(target=server.serve_forever,daemon=True).start()
    url = f'http://127.0.0.1:{server.server_port}'
with sync_playwright() as p:
    browser = p.chromium.launch(channel='msedge',headless=True)
    page = browser.new_page(viewport={'width':1366,'height':768})
    page.set_default_timeout(8000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(url)
    def click(name):
        page.get_by_role('button',name=name).first.click()
    click('2D missions')
    click('Classic Dispatcher Mode')
    if os.getenv('CHECK_MIXED')=='1':
        page.get_by_text('7 human / 7 synthetic voices').wait_for()
        for mission,ids in [('First Response',range(1,4)),('False Alarm',range(4,8)),('Hoax Hour',range(8,15))]:
            click(mission)
            click('Start shift')
            for i in ids:
                player=page.locator(f'audio[src="/audio/{i}.wav"]')
                player.wait_for(state='attached')
                if i in (1,3,4,7,9,11,12):
                    player.evaluate('a=>a.playbackRate=3')
                    click('Play or pause')
                    page.wait_for_function("document.querySelector('audio').ended",timeout=15000)
                    assert player.evaluate('a=>!a.error && a.duration>0')
                    print('Played through',i,flush=True)
                click('Dismiss')
            page.get_by_text('Shift debrief').wait_for()
            click('Main menu')
        page.reload()
        click('2D missions')
        click('Classic Dispatcher Mode')
    page.screenshot(path='test-menu.png')
    click('How to play')
    click('Understood')
    click('Intel Lab')
    expected=os.getenv('EXPECT_DEVICE')
    if expected:
        page.get_by_role('button', name=expected, exact=True).click(timeout=120000)
    click('Run benchmark')
    page.get_by_text('ONNX Runtime').wait_for(timeout=95000)
    if expected:
        page.get_by_role('heading',name='OpenVINO '+expected).wait_for()
    click('Close')
    for i,name in enumerate(['First Response','False Alarm','Hoax Hour']):
        click(name)
        click('Start shift')
        page.get_by_text('Spoof margin').wait_for()
        if expected:
            assert expected in page.locator('.analysis small').inner_text()
        click('Play or pause')
        page.wait_for_function("document.querySelector('audio').currentTime>0.1")
        page.wait_for_selector('.wave i')
        page.screenshot(path=f'test-{i}.png',full_page=True)
        click('Pause shift')
        click('Resume')
        click('Hold')
        if i==2:
            page.locator('svg [role=button]').last.press('Enter')
            page.get_by_role('heading',name='MG Road').wait_for()
        click('Ask')
        click('Verify')
        click('Dispatch unit')
        for _ in range(10):
            page.wait_for_selector('.report, .actions')
            if page.locator('.report').count():
                break
            if expected:
                page.get_by_text('Spoof margin').wait_for()
                assert expected in page.locator('.analysis small').inner_text()
            click('Dismiss')
        page.get_by_text('Shift debrief').wait_for()
        assert page.get_by_text('Recording ·',exact=False).count() in (3,4,7)
        click('Replay without')
        assert not page.locator('.analysis').count()
        click('Pause shift')
        click('Restart')
        click('Pause shift')
        click('Main menu')
        click('AI assistance off')
        print(name,'passed')
    page.set_viewport_size({'width':390,'height':844})
    click('Start shift')
    page.get_by_text('Spoof margin').wait_for()
    assert page.evaluate('document.body.scrollWidth')<=390
    page.screenshot(path='test-mobile.png',full_page=True)
    assert not errors,errors
    browser.close()




