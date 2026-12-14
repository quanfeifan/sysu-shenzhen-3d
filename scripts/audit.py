"""Compare local road surfaces to ground-level oriented boxes extracted from the built geometry."""
import json,subprocess,sys,math
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw,ImageFont
from playwright.sync_api import sync_playwright
path=Path('.work')
before=False
name='new'
if 'cached' not in sys.argv:
 subprocess.run(['node','tests/plan-test.mjs','.'],check=True)
 with sync_playwright() as pw:
  b=pw.chromium.launch(headless=True)
  p=b.new_page()
  p.on('pageerror',lambda m:print('ERROR',m))
  p.goto((path/'layout.html').resolve().as_uri(),timeout=90000)
  data=p.evaluate('window.layout')
  assert data and len(data['boxes'])>100
  (path/(name+'.json')).write_text(json.dumps(data,ensure_ascii=False),encoding='utf8')
  b.close()
else:data=json.loads((path/(name+'.json')).read_text(encoding='utf8'))
def sample(x):
 a=np.array(x,float);k=np.vstack([a[0],a,a[-1]])
 s=[]
 for i in range(1,len(k)-2):
  p,u,v,q=k[i-1:i+3]
  t=np.linspace(0,1,2+int(np.linalg.norm(v-u)*6))[:,None]
  s.append(u+(v-p)/2*t+(2*p-5*u+4*v-q)/2*t*t+(-p+3*u-3*v+q)/2*t**3)
 return np.vstack(s)
roads=[('main',data['roadMain'],14),]+[(k+str(i),p,4.8) for k in ['ring','belt'] for i,p in enumerate(data.get(k+'Parts',[data['bufferRoad' if k=='ring' else 'southBelt']]))]+[('a'+str(i),v,2.9) for i,v in enumerate(data['aux'])]+[('e'+str(i),v,8.8) for i,v in enumerate(data['external'])]
W=2;im=Image.new('RGB',(1060*W,550*W),'#fcfbf5');g=ImageDraw.Draw(im)
def xy(p):return (int((p[0]-120)*W),int((p[1]-535)*W))
for i in range(150,1180,50):
 g.line([xy((i,535)),xy((i,1085))],'#d9e4e0')
 for j in [550,750,950]:g.text(xy((i,j)),str(i),'#596967')
for j in range(550,1085,25):
 g.line([xy((120,j)),xy((1180,j))],'#d9e4e0')
 for i in [124,600,1140]:g.text(xy((i,j)),str(j),'#596967')
lake=sample(data['lake'])
g.polygon([xy(p) for p in lake],'#53a5be')
g.line([xy(p) for p in sample(data['river'])],'#53a5be',width=16*W)
for line in data['sidewalks']+data['walk']:g.line([xy(p) for p in sample(line)],'#cfbd93',width=2)
boxes=[]
for s,u,v,w,d,a,y,h,m in sorted(data['boxes'],key=lambda x:x[7]):
 if s in ['18','16','19','28','27'] or s=='23' and h<1:continue
 if s=='17' and w<5:continue
 if s=='15' and w*d<300:continue
 if s in ('02','03') and y>5:continue
 if s in ('01','04','05','07','08','09','10','06','11','12','13','14') and h<1.7 and w*d<65:continue
 c,k=math.cos(a),math.sin(a)
 typ='court' if s in ['20','15'] else 'wall' if h>2.4 and y<10 else 'pad'
 corners=[(u+i*w/2*c-j*d/2*k,v+i*w/2*k+j*d/2*c) for i,j in [(1,1),(1,-1),(-1,-1),(-1,1)]]
 g.polygon([xy(p) for p in corners],{'court':'#8dbd89','wall':'#bc786b','pad':'#e3cbb8'}[typ])
 boxes.append([s,u,v,w,d,c,k,typ])
count=0;allhits=[]
plan={'land':[[g0,t,*[round(i,3) for i in (x,z,w,d,c,k)]] for g0,x,z,w,d,c,k,t in boxes],
      'roads':[],'lake':data['lake'],'river':data['river'],'collisions':[]}

for tag,line,width in roads:
 pts=sample(line);x,z=pts.T
 plan['roads'].append([width,line])
 g.line([xy(p) for p in pts],'#51677b',width=round(W*width))
 if tag.startswith('a'):g.text(xy(pts[len(pts)//2]),tag,'#15292c',stroke_width=1,stroke_fill='white')
 bad={}
 for s,u,v,w,d,c,k,typ in boxes:
  if u+w+d+10<x.min() or u-w-d-10>x.max() or v+w+d+10<z.min() or v-w-d-10>z.max():continue
  dx=x-u;dz=z-v
  off=np.hypot(np.maximum(abs(dx*c+dz*k)-w/2,0),np.maximum(abs(dz*c-dx*k)-d/2,0))
  mask=off<width/2-.02
  if not mask.any():continue
  k0=s+typ[0];b=bad.setdefault(k0,[]);b.extend(np.flatnonzero(mask).tolist())
 if bad:
  strings=[]
  for t,I in bad.items():
   for seg in np.split(np.array(sorted(set(I))),np.flatnonzero(np.diff(sorted(set(I)))>10)+1):
    l,r=pts[seg[0]],pts[seg[-1]]
    if len(seg)<3:continue
    count+=1;strings.append('%s %d,%d-%d,%d'%(t,*np.round(l),*np.round(r)))
    g.line([xy(p) for p in pts[seg]],'#ff1d33',width=5)
    allhits.append([tag,t,*l,*r])
    plan['collisions'].append([width, np.round(pts[seg[::5].tolist()+[seg[-1]]],2).tolist()])
  if strings:print(tag,', '.join(strings))
print('intervals',count,'boxes',len(boxes))
im.save(path/(name+'.png'))
(path/(name+'-hits.json')).write_text(json.dumps(allhits))

if not before:
 from scipy.spatial import cKDTree
 plan['walls']=data['walls']
 plan['walks']=data['walks']
 def linepoints(line):
  return np.vstack([np.linspace(a,b,int(np.linalg.norm(np.subtract(b,a))*22)+2) for a,b in zip(line,line[1:])])
 # 每跨铺装的横截面平行于局部 z 轴。检查矩形端面和两条边，不能把
 # 最后一个断面当作再向前延伸半个路宽的半圆。保留中线采样。
 for key,radius in [('walls',.62),('walks',0)]:
  lines=data[key]
  if key=='walks':
   normal=np.array([np.sin(np.pi/12),np.cos(np.pi/12)])*((8.46-4.49)/2/2.25)
   lines=list(lines)
   for route in data[key]:
    a=np.array(route)-normal;b=np.array(route)+normal
    lines.extend([a,b,[a[0],b[0]],[a[-1],b[-1]]])
  pts=np.vstack([linepoints(l) for l in lines])
  checks=[((cKDTree(sample(l)).query(pts)[0].min()-width/2)*2.25-radius,tag) for tag,l,width in roads]
  print(key,'min clearance after width allowance',sorted(checks)[:3])
  assert min(checks)[0]>.15
  if key=='walls':
   d=cKDTree(data['trees']).query(pts)[0].min()*2.25
   print('closest trunk',d)
   assert d>.49
 print('bays',data['spans'],'total wall length m',sum(np.linalg.norm(np.diff(l,axis=0),axis=1).sum()*2.25 for l in plan['walls']))
plan['labels']=[['逸仙楼',638,873],['理学园',558,945],['工学园',747,890],['医学园',403,984],['西园',171,841],['东园',1059,729],['图书馆',609,777],['西教',449,866],['中山堂',573,654],['体育馆',444,612],['东教',733,709],['东运动场',842,753],['西运动场',225,853],['南门',659,948],['仙湖',354,916]]
Path('src/atlas/layout-'+name+'.json').write_text(json.dumps(plan,ensure_ascii=False,separators=(',',':')),encoding='utf8')
