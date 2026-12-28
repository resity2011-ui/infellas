from playwright.sync_api import sync_playwright
from test_browser import launch
from pathlib import Path
import re
with sync_playwright() as api:
 b=launch(api)
 t=b.new_page(viewport=dict(width=1360,height=920),device_scale_factor=.6,reduced_motion='reduce')
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.set_default_timeout(2400)
 t.goto(Path('index.html').absolute().as_uri())
 def go(r):t.evaluate('r=>{location.hash=r;route()}',r)
 def lang(l):t.click('header [data-lang='+l+']')
 print(errors,t.inner_text('header'))
 t.screenshot(path='preview-en.png')
 seen=set()
 def audit():
  for x in t.evaluate("""()=>[...document.querySelectorAll('main *,header *,footer *,dialog *')].flatMap(e=>[...Array.from(e.childNodes).filter(n=>n.nodeType===3).map(n=>n.data.trim()), e.getAttribute('alt'),e.getAttribute('aria-label'),e.getAttribute('placeholder')]).filter(Boolean)"""):
   if re.search('[çöüğışİŞÇĞÜÖ]',re.sub('Nabız|Türkçe|Aydın|Yılmaz|Şen|Tunç|TÜBİTAK|İstanbul|İTÜ Çekirdek|ODTÜ TEKNOKENT','',x)):seen.add(x)
 routes='home projects project/0 team job/0 create profile forum topic/0 offers events alerts work ai join login'.split()+['record/'+str(i) for i in range(14)]
 for r in routes:
  go(r)
  audit()
  count=t.locator('.filters button').count()
  for i in range(count):
   t.evaluate('i=>main.querySelectorAll(".filters button")[i].click()',i)
   audit()
 for fn in ['edit()','newTopic()',"entry('comments','Yorum')"]:
  t.evaluate(fn)
  audit()
  t.evaluate('modal.close()')
 print('Check:',sorted(seen),errors[:3])
 for w in [320,360,390,768,981,1100,1440]:
  t.set_viewport_size(dict(width=w,height=852))
  for r in routes[:16]:
   go(r)
   if t.evaluate('document.body.scrollWidth>innerWidth'):print('overflow',w,r)
   if w==390 and r=='home':t.screenshot(path='mobile-en.png')
 assert not errors,errors[:2]
 assert not seen
 t.set_viewport_size(dict(width=1280,height=860))
 go('create')
 t.fill('[name=name]','Alan')
 t.fill('[name=desc]','Fikir')
 t.select_option('[name=stage]',label='Prototype')
 lang('tr')
 assert t.url.endswith('#create') and t.input_value('[name=name]')=='Alan'
 assert t.input_value('[name=desc]')=='Fikir'
 assert t.input_value('[name=stage]')=='Prototip'
 assert 'Projeler' in t.inner_text('nav')
 t.click('form button')
 t.wait_for_url('**#project/6')
 before=t.evaluate("localStorage.getItem('infounder-v1')")
 lang('en')
 assert 'Alan' in t.inner_text('main') and 'Fikir' in t.inner_text('main')
 assert before==t.evaluate("localStorage.getItem('infounder-v1')")
 go('projects')
 t.fill('[name=query]','marketing')
 t.select_option('[name=stage]',label='MVP')
 assert t.locator('.project').count()==1
 lang('tr')
 assert t.input_value('[name=query]')=='marketing' and t.locator('.project').count()==1
 assert t.input_value('[name=stage]')=='MVP'
 t.reload()
 assert t.get_attribute('html','lang')=='tr'
 go('profile')
 t.click('main .heading button')
 t.fill('dialog [name=bio]','Demo text')
 t.click('dialog [data-lang=en]')
 assert t.input_value('dialog [name=bio]')=='Demo text'
 assert 'Edit profile' in t.inner_text('dialog')
 t.keyboard.press('Escape')
 go('home')
 mascot=t.locator('.mascot')
 mascot.hover()
 assert t.locator('.mascot span').evaluate('e=>getComputedStyle(e).transform')=='none'
 t.emulate_media(reduced_motion='no-preference')
 mascot.hover(position=dict(x=215,y=135))
 assert t.locator('.art.aim').count()==1
 t.mouse.down()
 t.mouse.move(55,280)
 assert t.locator('.art.lift').count()==1
 t.wait_for_timeout(240)
 assert t.locator('.mascot span').bounding_box()['x']>t.locator('.pitch .btn').last.bounding_box()['x']+150
 t.mouse.up()
 assert t.locator('.art.lift').count()==0
 for key in ['Enter','Space']:
  mascot.press(key)
  assert t.locator('.art.lift').count()==1
  t.wait_for_timeout(520)
  assert t.locator('.art.lift').count()==0
 touch=b.new_page(has_touch=True,viewport=dict(width=375,height=810))
 touch.goto(Path('index.html').absolute().as_uri()+'#projects')
 touch.evaluate("location.hash='home'")
 # Wait for the mascot to settle, then hold and release a real touch.
 touch.wait_for_selector('.mascot #shell[d]')
 touch.wait_for_timeout(300)
 box=touch.locator('.mascot').bounding_box()
 cdp=touch.context.new_cdp_session(touch)
 cdp.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=[dict(x=box['x']+box['width']/2,y=box['y']+box['height']/2)]))
 touch.wait_for_selector('.art.lift')
 cdp.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
 touch.wait_for_selector('.art[data-reaction=joy]:not(.lift)')
 assert 'pan-y' in touch.locator('.mascot').evaluate('el=>getComputedStyle(el).touchAction')
 assert not errors
 print('Languages and mascot OK')
