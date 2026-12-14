import sys,subprocess,base64,time,json
from pathlib import Path
from playwright.sync_api import sync_playwright
work=Path('.work')
def save(p,file,js,arg=None):
 file.write_bytes(base64.b64decode(p.evaluate(js,arg)))
def main(cmd):
 subprocess.run(['node','build.mjs'],check=True)
 with sync_playwright() as pw:
  b=pw.chromium.launch(headless=True,args=['--enable-gpu','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-gpu-watchdog'])
  p=b.new_page(viewport=dict(width=1920 if cmd=='film' else 704,height=1080 if cmd=='film' else 396))
  p.on('pageerror',lambda err:print('page error',err,flush=True))
  p.on('console',lambda m:print(m.text[:720]) if m.type=='error' else None)
  p.goto((work/'drone.html').resolve().as_uri()+('#render-cinema' if cmd=='film' else '#render'),timeout=100000)
  if cmd=='height':
   save(p,work/'height.png','flight.heights()')
  elif cmd=='preview':
   for t in (map(float,sys.argv[2:]) if len(sys.argv)>2 else [i/2 for i in range(97)]):
    save(p,work/f'p{t:g}.jpg','t=>flight.shoot(t)',t)
  elif cmd=='film':
   folder=work/'frames';folder.mkdir(exist_ok=True)
   start=time.perf_counter()
   for i in range(2400):
    file=folder/f'{i:04d}.jpg'
    if 'resume' in sys.argv and file.exists():continue
    save(p,file,'t=>flight.shoot(t)',i/50)
    if (i+1)%100==0:print(i+1,round(time.perf_counter()-start,1),flush=True)
  b.close()
if __name__=='__main__':main(sys.argv[1])
