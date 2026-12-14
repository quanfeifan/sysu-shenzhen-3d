from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
files=[float(x) for x in sys.argv[1:]] if len(sys.argv)>1 else list(range(49))
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page(viewport=dict(width=1360,height=100))
 p.goto(Path('take.py').resolve().as_uri())
 for i in range(0,len(files),20):
  p.set_content('<body style="margin:0;background:#101517;display:grid;grid-template-columns:repeat(4,340px);font:13px monospace;color:white">'+''.join(f'<div style="position:relative"><img style="display:block;width:340px" src="{Path(f".work/p{t:g}.jpg").resolve().as_uri()}"><b style="position:absolute;bottom:0;left:0;background:#000a;padding:3px 7px">{t:g}</b></div>' for t in files[i:i+20]))
  p.screenshot(path=f'.work/look{i}.jpg',full_page=True,type="jpeg",quality=94)
 b.close()
