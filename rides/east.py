from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,base64,time,json,hashlib
out=Path('.work/east')
out.mkdir(parents=True,exist_ok=True)
fps=48
test='test' in sys.argv
poster='poster' in sys.argv
html=Path('.work/east.html')
key=hashlib.sha256(html.read_bytes()).hexdigest()
index=out/'info.json'
manifest=json.loads(index.read_text()) if index.exists() else {}
if manifest.get('key')!=key:manifest={'key':key,'data':{}}
with sync_playwright() as pw:
 b=pw.chromium.launch(args=['--enable-gpu','--ignore-gpu-blocklist','--disable-background-timer-throttling'])
 w=3840 if poster else 832 if test else 1920
 p=b.new_page(viewport={'width':w,'height':w*9//16})
 p.on('pageerror',lambda e:print(str(e)[:350],flush=True))
 p.on('console',lambda m:print(m.text[:240]) if m.type=='error' else None)
 p.goto(html.absolute().as_uri()+'#render',timeout=120000)
 start=time.time()
 records=[]
 for i in ([int(sys.argv[-1])] if poster else range(60) if test else range(60*fps)):
  f=out/('test%d.jpg'%i if test else ('poster.jpg' if poster else '%04d.jpg'%i))
  if not test and not poster and str(i) in manifest['data'] and f.exists():continue
  data,values=p.evaluate('t=>[window.frame(t),window.gauge]',i+.14 if test else i/fps)
  if len(data)<4000:raise RuntimeError('missing image')
  f.write_bytes(base64.b64decode(data))
  if test:records.append([i]+values)
  if not test and not poster:manifest['data'][str(i)]=values
  if i%96==0 or i==fps*60-1:
   if not test and not poster:index.write_text(json.dumps(manifest))
   print(i,round(time.time()-start,2),flush=True)
 if test:
  (out/'points.json').write_text(json.dumps(records))
  p.set_viewport_size({'width':1250,'height':1688})
  sheet=out/'index.html'
  sheet.write_text('<body style="display:grid;grid-template-columns:repeat(5,250px);margin:0">'+''.join('<div style="position:relative"><img style="display:block" width=250 src="test%d.jpg"><b style="position:absolute;top:1px;left:4px;color:white;background:#0008">%d</b></div>'%(i,i) for i in range(60)))
  p.goto(sheet.absolute().as_uri())
  p.screenshot(path='.work/eaststrip.jpg',type='jpeg',quality=92)
 b.close()
