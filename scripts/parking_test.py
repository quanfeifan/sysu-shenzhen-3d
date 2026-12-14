"""Integration test for the generated local walk bundle. Use real frame events, input and collision handling."""
from render import sync_playwright,out,work
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True,args=['--enable-gpu','--ignore-gpu-blocklist'])
 p=b.new_page(viewport=dict(width=840,height=480))
 errors=[]
 p.on('pageerror',lambda err:errors.append(str(err)))
 p.goto((out/'walk.html').as_uri()+'#12',timeout=90000)
 p.wait_for_function("!document.getElementById('load')",timeout=50000)
 for i in [12,19]:
  if i!=12:
   p.keyboard.press('m')
   p.locator('#list button').nth(i).click()
  p.keyboard.down('w')
  p.wait_for_function("!document.querySelector('#park').hidden",timeout=16000)
  p.keyboard.up('w')
  p.keyboard.press('p')
  p.wait_for_function("document.querySelector('#park').textContent.includes('取回单车')",timeout=5000)
  p.evaluate('()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))')
  p.screenshot(path=str(work/f'parking{i}.jpg'))
  assert p.evaluate("localStorage.getItem('SYSU-campus-bicycle-v1')")==str(i-12)
  p.locator('#park').click()
  assert p.evaluate("localStorage.getItem('SYSU-campus-bicycle-v1')")==''
  p.keyboard.down('Shift')
  p.keyboard.down('w')
  p.wait_for_function("document.querySelector('#meter').textContent==='已打卡'",timeout=30000)
  p.keyboard.up('w')
  p.keyboard.up('Shift')
  print('checked parking, retrieval and walk',p.locator('#goal').inner_text(),flush=True)
 assert not errors,errors
 b.close()
