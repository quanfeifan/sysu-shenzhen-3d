from pathlib import Path
from playwright.sync_api import sync_playwright
import json,subprocess,sys,base64
from render import start,img,root,out
def tests(b):
 subprocess.run(['node','tests/build-test.mjs'],check=True)
 p=b.new_page()
 p.on('pageerror',lambda e:print(e))
 p.goto((root/'.work/test.html').as_uri(),timeout=90000)
 results=p.evaluate('window.tests')
 assert results
 print(len(results),'segments including',len(results)-43,'frontage checks',flush=True)
 print('failures:',[r for r in results if r[1]!='pass'],flush=True)
 p.close()
 return results
if __name__=='__main__':
 with sync_playwright() as pw:
  b=pw.chromium.launch(headless=True,args=['--enable-gpu','--ignore-gpu-blocklist'])
  res=tests(b)
  b.close()
  assert len(res)==201 and all(t[1]=='pass' for t in res)
