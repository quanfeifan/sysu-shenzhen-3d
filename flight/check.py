import numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import maximum_filter
import json,sys
from pathlib import Path
work=Path('.work')
d=np.asarray(Image.open(work/'height.png'))
field=d[:,:,0]+d[:,:,1]/255.
def pt(x,z):return (round((x-100)*4),round((z-455)*4))
def verify():
 track=np.array(json.loads((work/'track.json').read_text()))
 t,u,v,h,yaw,pitch,bank,fov=track.T
 print('length',np.linalg.norm(np.diff(track[:,1:4]*[2.25,2.25,1],axis=0),axis=1).sum())
 for a,j in zip([np.diff(np.c_[u*2.25,v*2.25,h],axis=0),np.diff(yaw),np.diff(bank),np.diff(pitch)],['speed','yaw','bank','pitch']):
  r=np.linalg.norm(a.reshape(len(a),-1),axis=1)/(t[1]-t[0]);print(j,round(r.max(),2),'time',t[np.argmax(r)])
 y=np.rint(4*(v-455)).astype(int).clip(0,len(field)-1);x=np.rint(4*(u-100)).astype(int)
 for n in [3,11]:
  surf=maximum_filter(field,size=n)[y,x]; low=h-surf
  print('extent',n,'min',low.min())
  for i in range(0,len(t),25):
   j=low[i:i+25].argmin()+i
   if low[j]<3.8:print('near',t[j],np.round(track[j,1:4],1),round(surf[j],1),'clearance',round(low[j],1))
 return track
track=verify() if (work/'track.json').exists() else []
if 'stats' in sys.argv:quit()
s=1.44
def P(x,z):return ((x-100)*s,(z-455)*s)
q=field.reshape(610,4,1040,4).max(axis=(1,3))
r=np.interp(q,[0,2,15,40,85,125,160],[26,43,30,123,233,245,255]);g=np.interp(q,[0,2,15,40,85,125,160],[43,79,119,105,161,236,242]);b=np.interp(q,[0,2,15,40,85,125,160],[56,86,88,104,141,148,240])
im=Image.fromarray(np.stack([r,g,b],axis=2).astype('uint8')).resize((round(1040*s),round(610*s)))
dr=ImageDraw.Draw(im)
for x in range(100,1141,50):
 dr.line([P(x,455),P(x,1065)],'#495961')
 for z in [475,750,1000]:dr.text(P(x,z),str(x),'#eacc3f')
for z in range(500,1065,50):
 dr.line([P(100,z),P(1140,z)],'#495961')
 for x in [108,458,858,1108]:dr.text(P(x,z),str(z),'#f7d671')
if len(track):
 dr.line([P(x,z) for x,z in track[:,1:3]],'#00efff',width=3)
 for t,x,z,h,a,_,_,_ in track[::50]:
  X,Y=P(x,z);dr.ellipse((X-3,Y-3,X+3,Y+3),fill='white')
  a=np.radians(a);dr.line([(X,Y),(X+np.sin(a)*30,Y-np.cos(a)*30)],'#fc8b2b',width=2)
  dr.text((X+4,Y+3),str(round(t)),fill='white',stroke_width=1,stroke_fill='black')
im.save(work/'topo.jpg',quality=92)
