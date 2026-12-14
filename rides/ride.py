from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,base64,time
out=Path('.work/ride')
out.mkdir(parents=True,exist_ok=True)
test='test' in sys.argv
with sync_playwright() as pw:
 b=pw.chromium.launch(args=['--enable-gpu','--ignore-gpu-blocklist'])
 w=640 if test else 1920
 p=b.new_page(viewport={'width':w,'height':w*9//16})
 p.on('pageerror',lambda e:print(str(e),e.stack,flush=True))
 p.on('console',lambda m:print(m.text[:500]) if m.type=='error' else None)
 p.goto(Path('.work/ride.html').absolute().as_uri())
 t=time.time()
 for i in (range(40) if test else range(960)):
  f=out/('test%d.jpg'%i if test else '%04d.jpg'%i)
  if not test and f.exists():continue
  data=p.evaluate('t=>window.frame(t)',i+.35 if test else i/24)
  f.write_bytes(base64.b64decode(data))
  if i%48==0:print(i,time.time()-t,flush=True)
 b.close()
 if test:
  b=pw.chromium.launch()
  p=b.new_page(viewport={'width':1280,'height':1800})
  sheet=out/'index.html'
  sheet.write_text('<body style="display:grid;grid-template-columns:repeat(4,320px);margin:0">'+''.join('<img width=320 src=test%d.jpg>'%i for i in range(40)))
  p.goto(sheet.absolute().as_uri())
  p.screenshot(path='.work/strip.jpg')
  b.close()
