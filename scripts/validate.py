"""Check the generated deliverables using a disposable off-screen WebGL renderer."""
from render import out,work,root,subprocess,sync_playwright,sys,Path
import json
from PIL import Image
def run():
 import shutil
 ff=Path(shutil.which('ffmpeg') or 'node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe')
 movie=out/'campus.mp4'
 p=subprocess.run([str(ff.resolve()),'-hide_banner','-i',str(movie),'-map','0:v','-map','0:a','-f','null','-'],capture_output=True,check=True)
 info=p.stderr.decode('utf8','replace')
 assert '1920x1080' in info and '24 fps' in info and 'Duration: 00:00:36.0' in info and 'Audio: aac' in info and 'frame=  864' in info,info[-440:]
 print('decoded',movie.stat().st_size,'bytes, 864 frames with AAC',flush=True)
 for jpg in (out/'stills').glob('*.jpg'):
  with Image.open(jpg) as im:
   assert im.size==(3200,1800);im.verify()
 stats=json.loads((work/'glb-stats.json').read_text(encoding='utf8'))
 assert stats['numErrors']==stats['numWarnings']==0
 with sync_playwright() as pw:
  b=pw.chromium.launch(headless=True,args=['--enable-gpu','--ignore-gpu-blocklist'])
  errors=[]
  p=b.new_page(viewport=dict(width=1280,height=800))
  p.on('pageerror',lambda error: errors.append(str(error)))
  p.goto((work/'load.html').as_uri())
  p.set_input_files('input',str(out/'SYSU-Shenzhen.glb'))
  res=p.evaluate('test()')
  print('GLB readback',res,flush=True)
  assert res['trees']==stats['trees'] and res['textures']>=40
  p.goto((out/'atlas.html').as_uri(),timeout=80000)
  print('gallery',p.evaluate("()=>[document.querySelectorAll('#bar button').length,document.querySelectorAll('#grid a.view').length,document.querySelectorAll('#refs a').length,document.body.scrollWidth]"),flush=True)
  p.wait_for_function("document.getElementById('fresh').naturalWidth===3200")
  assert p.evaluate("""async()=>{for(let k=0;k<pairs.length;k++){show(k);await Promise.all([by('fresh').decode(),by('old').decode()]);if(by('fresh').naturalWidth!==3200||by('old').naturalWidth!==1440||by('open').hash!=='#view='+pairs[k][0])return false}show(0);split(33);await by('fresh').decode();return new Set(groups.flat()).size===56}""")
  print('checked 10 pairs and all gallery groups',flush=True)
  p.screenshot(path=str(work/'desktop.jpg'))
  assert p.evaluate("data.plans[1].walls.length===2 && data.plans[1].walks.length===2 && data.plans[0].walks.length===0 && document.querySelectorAll('#zones button').length===7 && data.plans[1].collisions.length===0")
  p.locator('#zones button').nth(0).click()
  p.locator('#planmode button').first.click()
  p.locator('#siteplan').screenshot(path=str(work/'planbefore.jpg'))
  p.locator('#planmode button').last.click()
  p.locator('#siteplan').screenshot(path=str(work/'planafter.jpg'))
  # 在实际平面图上方保留名称、图例，下方标注推定范围，供单独查看。
  p.evaluate('''() => {
    const a=document.createElement("section");a.id="mapPrint";
    a.style="width:1204px;box-sizing:border-box;padding:36px;background:#f6f5ef";
    a.innerHTML='<div class="row"><div><div class="label">中山大学深圳校区　 /　 公常路</div><h2 style="margin:8px 0 15px;font-size:28px">南门与理工两翼围墙</h2></div></div>';
    a.firstChild.append(document.querySelector(".legend").cloneNode(true));
    const b=by("siteplan"),c=document.createElement("canvas");
    c.width=b.width;c.height=b.height;c.style="width:100%;height:auto;display:block";
    c.getContext("2d").drawImage(b,0,0);a.append(c);
    a.insertAdjacentHTML("beforeend",'<p class="notes" style="margin:14px 0 0">南门两侧墙线在模型中合计约 763 米。墙线按校图与路缘推定，远端转角和柱距未经现场测量。</p>');
    document.body.appendChild(a)
  }''')
  p.locator('#mapPrint').screenshot(path=str(out/'南门围墙走向.png'))
  p.evaluate("by('mapPrint').remove()")
  p.evaluate('window.scrollTo(0,0)')
  p.set_viewport_size(dict(width=393,height=852))
  p.screenshot(path=str(work/'mobile.jpg'))
  assert p.evaluate('document.body.scrollWidth')<=393
  p.set_viewport_size(dict(width=1366,height=768))
  p.goto((out/'walk.html').as_uri()+'#12',timeout=80000)
  p.wait_for_function("!document.querySelector('#load')",timeout=40000)
  assert p.locator('#list > button').count()==29
  for i in range(26,29):
   p.keyboard.press('m')
   p.locator('#list button').nth(i).click()
   p.wait_for_timeout(370)
   p.screenshot(path=str(work/f'south{i}.jpg'))
  p.screenshot(path=str(work/'walk.jpg'))
  p.goto((out/'index.html').as_uri()+'#view=24',timeout=80000)
  p.wait_for_function("!document.querySelector('#load')",timeout=40000)
  p.screenshot(path=str(work/'app.jpg'))
  assert p.locator('#strip button').count()==56 and p.locator('#place').inner_text()=='东教圆庭'
  assert not errors,errors
  b.close()
 print('validation OK')
if __name__=='__main__':run()
