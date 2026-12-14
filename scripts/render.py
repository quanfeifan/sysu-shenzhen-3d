"""Render the bundled local scene in a fresh offscreen Chromium profile."""
from pathlib import Path
import sys, time, base64, subprocess, json
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
out=root/'dist'
work=root/'.work'
work.mkdir(exist_ok=True)
def img(page):
 return base64.b64decode(page.evaluate("sceneTools.pixels"))
def start(play,w,h,rec=True,cinema=False):
 browser=play.chromium.launch(headless=True,args=['--enable-gpu','--ignore-gpu-blocklist','--disable-background-timer-throttling'])
 page=browser.new_page(viewport=dict(width=w,height=h))
 page.on('pageerror', lambda e: print('ERROR',e, getattr(e,'stack',''),flush=True))
 page.on('console',lambda m:print(m.type,m.text[:600],flush=True) if m.type in ['warning','error'] else None)
 page.goto((out/'index.html').as_uri()+('#render-cinema' if cinema else '#render' if rec else ''),timeout=90000)
 print(page.evaluate("sceneTools.info"), flush=True)
 return browser,page
def stills(page,args,high=False):
 names=page.evaluate('sceneTools.views.map(v=>v[0])')
 for i in (map(int,args) if args else range(len(names))):
  page.evaluate('n=>sceneTools.view(n)',i)
  path=(out/'stills'/(str(i+1).zfill(2)+' '+names[i]+'.jpg') if high else work/f'v{i}.jpg')
  path.parent.mkdir(exist_ok=True)
  path.write_bytes(img(page));print(path.name,flush=True)
def saveglb(page):
 with page.expect_download(timeout=180000) as dl:page.evaluate("sceneTools.glb()")
 dl.value.save_as(out/'SYSU-Shenzhen.glb')
if __name__=='__main__':
 sub=sys.argv[1]
 if sub not in ['thumbs','test','still','glb']:raise SystemExit('thumbs | test | still | glb')
 with sync_playwright() as pw:
  w={'thumbs':416,'still':3200,'glb':800,'test':1024}[sub]
  browser,page=start(pw,w,w*9//16)
  if sub in ['test','still']:stills(page,sys.argv[2:],sub=='still')
  if sub=='glb':saveglb(page)
  if sub=='thumbs':
   for i in range(page.evaluate('sceneTools.views.length')):
    page.evaluate('i=>sceneTools.view(i)',i)
    (root/f'assets/thumbs/{i+1:02}.jpg').write_bytes(img(page))
  browser.close()
