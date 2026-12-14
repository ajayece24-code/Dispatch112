"""Uses Edge's generated test tone. Never opens a real microphone."""
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright
from audio_tools import convert

with sync_playwright() as p, TemporaryDirectory() as tmp:
    browser=p.chromium.launch(channel='msedge',headless=True,args=[
        '--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
    page=browser.new_page()
    page.set_default_timeout(6000)
    page.goto(Path('record.html').resolve().as_uri())
    lines={str(c['id']):c['line'] for m in json.loads(Path('missions.json').read_text(encoding='utf8')) for c in m['calls']}
    for i in [1,3,4,7,9,11,12]:
        page.select_option('#calls',str(i))
        assert page.inner_text('#line')==lines[str(i)]
        assert page.is_disabled('#start')
    page.check('#consent')
    for _ in range(2):
        page.click('#start')
        page.wait_for_selector('#stop:enabled')
        page.wait_for_timeout(1750)
        page.click('#stop')
        page.wait_for_selector('#save')
        page.locator('#player').evaluate('p=>p.play()')
        for _ in range(30):
            page.wait_for_timeout(100)
            if page.locator('#player').evaluate('p=>p.currentTime')>0.1:
                break
        else:
            raise AssertionError(page.locator('#player').evaluate('p=>[p.currentTime,p.paused,p.duration,p.readyState]'))
    with page.expect_download() as dl:
        page.click('#save')
    assert dl.value.suggested_filename=='12.webm'
    dl.value.save_as(Path(tmp)/'test.webm')
    convert(Path(tmp)/'test.webm',Path(tmp)/'test.wav')
    browser.close()
    print('Scripts, consent gate, simulated capture, replay, re-record and conversion passed')
