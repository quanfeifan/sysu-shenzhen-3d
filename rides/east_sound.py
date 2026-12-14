import numpy as np
from scipy.signal import butter,sosfilt
from scipy.io.wavfile import write
from pathlib import Path
import subprocess,json
sr=44100
rng=np.random.default_rng(304)
N=60*sr
mix=np.zeros((N,2));tau=2*np.pi
def put(start,v,pan=0):
 a=int(sr*start);b=min(a+len(v),N)
 if a>=b:return
 mix[a:b]+=v[:b-a,None]*np.sqrt([1-pan,1+pan])
def clock(d):return np.arange(int(sr*d))/sr
def tone(a,n,gain,length,pan=0,voice=0):
 t=clock(length);p=t*tau*440*2**((n-69)/12)
 if voice==0:
  v=np.sin(p+.55*np.sin(2*p)*np.exp(-13*t))+.28*np.sin(p*2.003)+.1*np.sin(p*3)
 elif voice==1:v=np.sin(p)+.34*np.sin(2*p)+.12*np.sin(3*p)
 else:v=.6*np.sin(p)+.35*np.sin(p*1.005)+.19*np.sin(p*2.002)
 v*=gain*np.minimum(1,t*150)*np.exp(-t/length*(2.2 if voice!=1 else 1.2))*np.minimum(1,(length-t)*80)
 put(a,v,pan)
 if voice!=1:put(a+.375,v*.19,-pan);put(a+.75,v*.07,pan)
def noise(t,l,h):return sosfilt(butter(2,[l,h],btype='bandpass',output='sos',fs=sr),rng.normal(size=len(t)))
chords=[[50,57,61,66,69],[45,57,61,64,71],[47,54,62,66,69],[43,55,59,62,69]]
mel=[[78,81,83,81,76,78],[76,73,76,81,83,85],[83,81,78,74,76,78],[79,78,76,74,73,76]]
for bar in range(30):
 a=bar*2
 h=bar%4 if bar<28 else (3 if bar==28 else 0)
 chord=chords[h]
 for i,n in enumerate(chord[1:]):
  tone(a+i*.025,n,.064,1.86,i*.35-.55,2)
  if bar<29:tone(a+1.25+i*.012,n+12,.037,.42,i*.3-.45)
 for j,n in enumerate(mel[h]):
  dt=[0,.375,.625,1,1.5,1.75][j]
  if bar==29 and j>0:break
  if bar in [0,1,9,10] and j%2:continue
  tone(a+dt,n if bar!=29 else 86,.093,.4 if bar!=29 else 1.84,.18*np.sin(bar+j))
 if bar<2:continue
 for i in range(4 if bar<29 else 1):
  t=clock(.34)
  put(a+.5*i,.42*np.sin(tau*(50*t+1.97*(1-np.exp(-42*t))))*np.exp(-15*t)*np.minimum(1,t*800))
  tone(a+.5*i+.025,chord[0]-12 if i!=3 else chord[0]-5,.184,.38,0,1)
  if i%2:
   put(a+.5*i,.31*(noise(t,970,8200)+.29*np.sin(184*tau*t))*np.exp(-19*t),.08)
  if bar<29:
   for k in [0,1,2]:
    put(a+.5*i+.125*(k+1),(.115 if k==1 else .045)*noise(t,6400,14500)*np.exp(-t*41),.3*(-1)**k)
t=clock(60)
motion=json.loads(Path('.work/east/info.json').read_text())['data']
v=np.array([motion[str(i)][1] for i in range(2880)])
level=np.interp(t,np.arange(2880)/48,np.clip((v-4)/20,.18,1))
lean=np.interp(t,np.arange(2880)/48,[motion[str(i)][3] for i in range(2880)])
for j in [-1,1]:
 put(0,(noise(t,140,1600)*.144+noise(t,1600,4600)*.032)*level*(.91+.1*np.sin(t*4+j)+.23*j*lean),j*.85)
phase=tau*np.cumsum(214+102*level+16*np.sin(1.8*t)+4*np.sin(6*t))/sr
put(0,level*(np.sin(phase)*.024+np.sin(phase*2)*.013))
for a in [2.1,2.31,52.5,52.71]:
 tone(a,93,.064,.59,.16)
for a in [4.25,7.46,12.15,23.42,34.75,36.73,41.22,47.4,51.88,55.91]:
 q=clock(.86);put(a-.43,.185*noise(q,150,940)*np.exp(-((q-.43)/.18)**2),.48*np.sin(a))
# 靠近树冠时的鸟声，过坡脚后回落
for a in (1.3,1.55,9.41,9.59,18.36,37.18,37.42,44.7,45.02,56.66):
 u=clock(.134)
 put(a,.021*np.sin(tau*(2533*u+6370*u*u-.95*np.cos(43*u)))*np.sin(np.pi*u/.134)**2,.56*np.sin(a))
mix*=np.minimum(1,t[:,None]*4)*np.minimum(1,(60-t[:,None])/1.27)
audio=np.tanh(mix*1.42)
write('.work/east.wav',sr,(audio*32100).astype('int16'))
import shutil
ff=Path(shutil.which('ffmpeg') or '../node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe')
assert all((Path('.work/east')/('%04d.jpg'%i)).is_file() for i in range(2880))
Path('dist').mkdir(exist_ok=True)
subprocess.run([str(ff),'-hide_banner','-loglevel','error','-y','-framerate','48','-i','.work/east/%04d.jpg','-i','.work/east.wav','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-crf','19','-maxrate','17M','-bufsize','34M','-threads','6','-preset','fast','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','160k','-movflags','+faststart','-t','60','dist/相山追风·相山东路.mp4'],check=True)
