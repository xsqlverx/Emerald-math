"""Local integration test. Only sends requests to an intercepted Web3Forms endpoint."""
import subprocess
import socket
import time
from pathlib import Path
from urllib.parse import parse_qsl
from playwright.sync_api import sync_playwright, expect

url = 'http://127.0.0.1:5198'
server = subprocess.Popen(['node','node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5198','--strictPort'])
try:
    for _ in range(200):
        if server.poll() is not None:
            raise RuntimeError("Vite exited before tests started")
        with socket.socket() as sock:
            sock.settimeout(0.1)
            if sock.connect_ex(('127.0.0.1', 5198)) == 0:
                break
        time.sleep(0.1)
    Path('build/meeting').mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch(channel='msedge',headless=True)
        for width in [360,390,1440]:
            page = browser.new_page(viewport={'width':width,'height':860}, reduced_motion='reduce')
            page.set_default_timeout(12000)
            calls=[]
            def mock(route):
                calls.append(dict(parse_qsl(route.request.post_data)))
                if len(calls)==1:
                    return route.abort()
                if len(calls)==2:
                    return route.fulfill(status=429,json={'success':False})
                route.fulfill(json={'success':len(calls)==4})
            page.route('https://**',lambda route:route.abort())
            page.route('https://api.web3forms.com/submit',mock)
            page.goto(url,wait_until='domcontentloaded')
            assert page.locator('a[href^="tel:"]').evaluate_all("(links) => links.every(a=>a.href==='tel:+14374277040')")
            assert page.locator('a[href^="#"]').evaluate_all("(links) => links.every(a=>document.getElementById(a.hash.slice(1)))")
            assert page.locator('a[href^="sms:"]').count() >= 3
            assert page.locator('a[href^="sms:"]').evaluate_all("(links) => links.every(a=>a.href==='sms:+14374277040')")
            assert page.locator('#studentGrade option').count()==11
            assert page.locator('#slot option').count()==33
            assert 'Granary' not in page.content()
            page.locator('.coach__portrait').scroll_into_view_if_needed()
            page.locator('.coach__portrait').evaluate('img=>img.decode()')
            page.locator('#studentGrade').select_option(index=2)
            page.locator('#curriculum-section summary').nth(2).click()
            page.get_by_role('button',name='Grade 9', exact=True).click()
            assert page.locator('#studentGrade').input_value().startswith('Grade 9')
            page.locator('#math-assessment-form button',has_text='Online').click()
            page.get_by_role('button',name='Choose in person').click()
            expect(page.locator('#math-assessment-form button',has_text='In person')).to_have_attribute('aria-pressed','true')
            for i,n in enumerate([3,3,3,3,6,7,7]):
                page.locator('.weekly__days button').nth(i).click()
                assert page.locator('.weekly__hours button:enabled').count()==n
            page.locator('.weekly__days button').first.click()
            page.locator('.weekly__hours button:enabled').first.click()
            expect(page.locator('#slot')).to_have_value('Monday-18')
            page.get_by_role('button', name='Calgary',exact=True).click()
            expect(page.locator('#city')).to_have_value('Calgary')
            expect(page.locator('#slot option:checked')).to_have_text('Monday 4–5 pm MT')
            expect(page.locator('#math-assessment-form button',has_text='In person')).to_be_disabled()
            expect(page.locator('#math-assessment-form button',has_text='Online')).to_have_attribute('aria-pressed','true')
            page.locator('.weekly').screenshot(path='build/meeting/weekly-'+str(width)+'.png')
            page.locator('.weekly__head .btn').click()
            page.fill('#parentName','Demo Parent')
            page.fill('#phoneNumber','123')
            submit=page.locator('#submit-assessment-btn')
            submit.click()
            assert not calls
            page.locator('input[type=checkbox]').check()
            submit.click()
            expect(page.locator('#phoneNumber-error')).to_contain_text('valid')
            assert not calls
            page.fill('#phoneNumber','905-555-0123')
            page.fill('#email','demo@example.com')
            page.fill('#notes','Factoring')
            page.locator('#math-assessment-form button',has_text='Online').click()
            for count in range(1,4):
                submit.click()
                expect(submit).to_have_text('Try again')
                expect(page.locator('#notes')).to_have_value('Factoring')
                assert len(calls)==count
            assert page.locator('body').evaluate('(e)=>e.scrollWidth') <= width
            submit.click()
            expect(page.locator('#intake-confirmation')).to_contain_text('Request received')
            assert len(calls)==4 and all(c==calls[0] for c in calls) and calls[1]['preferred_mode']=='Online'
            assert calls[0]['email']=='demo@example.com' and 'website' not in calls[0]
            assert calls[0]['courtice_time']=='Monday 6–7 pm ET'
            assert calls[0]['weekly_preference']=='Monday 4–5 pm MT'
            assert calls[0]['location']=='Calgary' and calls[0]['student_grade']=='Grade 9'
            assert 'free' not in str(calls[0]).lower() and 'Granary' not in str(calls[0])
            print(width,'passed')
            page.close()
        browser.close()
finally:
    server.terminate()
