from playwright.sync_api import sync_playwright
from threading import Thread
from werkzeug.serving import make_server
from app import app
import logging
import os

logging.getLogger('werkzeug').setLevel(logging.ERROR)
url = os.environ.get('DISPATCH_TEST_URL')
if not url:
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
    page.screenshot(path='test-menu.png')
    click('How to play')
    click('Understood')
    click('Intel Lab')
    click('Run benchmark')
    page.get_by_text('ONNX Runtime').wait_for(timeout=30000)
    click('Close')
    for i,name in enumerate(['First Response','False Alarm','Hoax Hour']):
        click(name)
        click('Start shift')
        page.get_by_text('Spoof margin').wait_for()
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




