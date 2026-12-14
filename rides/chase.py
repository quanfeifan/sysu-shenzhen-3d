from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,base64,time
fps=48
out=Path('.work/chase')
out.mkdir(parents=True,exist_ok=True)
test='test' in sys.argv
poster='poster' in sys.argv
with sync_playwright() as pw:
 b=pw.chromium.launch(args=['--enable-gpu','--ignore-gpu-blocklist','--disable-background-timer-throttling'])
 w=3840 if poster else (960 if test else 1920)
 p=b.new_page(viewport={'width':w,'height':w*9//16})
 p.on('pageerror',lambda e:print(str(e),e.stack,flush=True))
 p.on('console',lambda m:print(m.text[:500]) if m.type=='error' else None)
 p.goto(Path('.work/chase.html').absolute().as_uri()+'#render',timeout=120000)
 t=time.time()
 if poster:
  Path('dist').mkdir(exist_ok=True)
  data=p.evaluate('t=>window.frame(t)',1364/fps)
  if len(data)<20000:raise RuntimeError('missing poster')
  Path('dist/相山追风·纯后视4K.jpg').write_bytes(base64.b64decode(data))
 for i in ([] if poster else (range(40) if test else range(40*fps))):
  f=out/('test%d.jpg'%i if test else '%04d.jpg'%i)
  if not test and f.exists():continue
  data=p.evaluate('t=>window.frame(t)',i+.15 if test else i/fps)
  if len(data)<4000:raise RuntimeError('missing image')
  f.write_bytes(base64.b64decode(data))
  if i%48==0:print(i,time.time()-t,flush=True)
 if test:
  p.set_viewport_size({'width':1200,'height':1690})
  sheet=out/'index.html'
  sheet.write_text('<body style="display:grid;grid-template-columns:repeat(4,300px);margin:0">'+''.join('<img width=300 src="test%d.jpg">'%i for i in range(40)))
  p.goto(sheet.absolute().as_uri())
  p.screenshot(path='.work/rearstrip.jpg',type='jpeg',quality=92)
 b.close()
