from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
out=Path(sys.argv[1] if len(sys.argv)>1 else 'dist')
with sync_playwright() as pw:
 b=pw.firefox.launch(headless=True)
 p=b.new_page(viewport={'width':1366,'height':800})
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto((out/'航线回看.html').resolve().as_uri())
 p.wait_for_function('v.readyState>=1',timeout=15000)
 p.evaluate('v.muted=true')
 assert p.evaluate("v.videoWidth===1920&&v.videoHeight===1080&&Math.abs(v.duration-48)<.1")
 print('duration & size',p.evaluate('[v.duration,v.videoWidth,v.videoHeight]'))
 p.screenshot(path='.work/desktop.jpg')
 for i in range(10):
  p.locator('nav button').nth(i).click()
  p.wait_for_function("i=>active===i && !v.seeking && !v.paused && v.readyState>=2 && v.currentTime>stops[i][0]+.035",arg=i,timeout=6000)
  if i in (2,6,9):p.screenshot(path=f'.work/watch{i}.jpg')
  p.evaluate('v.pause()')
  print(i,p.evaluate("v.currentTime"),flush=True)
 for i in [0,1,2]:
  p.locator('.speed button').nth(i).click()
  p.wait_for_function('i=>opts[i].getAttribute("aria-pressed")==="true"&&v.playbackRate===[.5,.75,1][i]',arg=i)
 p.evaluate('v.currentTime=47.96')
 p.wait_for_function('v.readyState>=2&&!v.seeking')
 p.wait_for_timeout(190)
 p.screenshot(path='.work/ending.jpg')
 p.set_viewport_size({'width':390,'height':844})
 p.screenshot(path='.work/mobile.jpg')
 assert p.evaluate("document.body.scrollWidth<=390")
 assert not errors,errors
 b.close()
