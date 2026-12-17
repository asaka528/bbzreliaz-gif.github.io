from playwright.sync_api import sync_playwright
import sys
from pathlib import Path
Path('screenshots').mkdir(exist_ok=True)
url=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8050/outfit-check.html'
with sync_playwright() as pl:
 b=pl.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 for k,(clothing,acc,gear) in enumerate([('shirt','glasses','laptop'),('suit','cap','coffee'),('hoodie','headphones','backpack'),('shirt',None,'textbook'),('suit',None,None)]):
  w,h=(390,844) if k==1 else (1280,800)
  p=b.new_page(viewport={'width':w,'height':h},reduced_motion='reduce')
  p.set_default_timeout(6000)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('response',lambda r:errors.append((r.status,r.url)) if r.status>=400 else None)
  def snap(name):
   p.evaluate("Promise.all([...document.images].filter(i=>i.src).map(i=>i.decode()))")
   p.screenshot(path=f'screenshots/outfit{k}-{name}.png',full_page=True)
  p.goto(url)
  for slot,key in zip(['clothing','accessory','essential'],[clothing,acc,gear]):
   if key:
    p.click('[data-tab="'+slot+'"]')
    p.click('[data-item-id="'+key+'"]')
  if k<2:snap('choose')
  p.click('[data-action="confirm-look"]')
  if k<2:snap('id')
  p.click('[data-action="continue-map"]')
  def check(expr):
   p.wait_for_selector('.dragon [data-expression="'+expr+'"]')
   p.evaluate("Promise.all([...document.querySelectorAll('.dragon img[src]')].map(i=>i.decode()))")
   layers=p.evaluate("""()=>[...document.querySelectorAll('.dragon img[src]')].map(i=>i.src.split('/').pop())""")
   assert 'outfit_'+clothing+'_'+expr+'.png' in layers,layers
   if acc: assert 'acc_'+acc+'.png' in layers,layers
   else:assert not any(x.startswith('acc_') for x in layers)
   assert ('item_backpack.png' in layers)==(gear=='backpack')
   for item in ['coffee','laptop']:assert p.locator('.set .'+item).count()==int(item==gear)
   assert p.locator('.set .textbook').count()==1
   assert p.locator('.bs-essential').count()==0
   assert p.locator('.dragon .nl-layer-front[src]').count()==0
  check('proud')
  if k<2:
   snap('book')
   p.reload();check('proud')
  p.click('.li-neutral')
  check('proud');snap('room')
  p.click('.choices button:first-child');check('happy')
  p.click('footer .go');p.click('.choices button:nth-child(3)');check('confused')
  print(clothing,acc,gear,'passed',errors,flush=True)
  assert not errors
  p.close()
