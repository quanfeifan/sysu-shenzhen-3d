"""越过相山 / 原创电子器乐。150 BPM / 30 小节。飞行曲线调制风声和掠过声。"""
from pathlib import Path
import numpy as np, wave,json
from scipy.signal import butter,sosfilt,fftconvolve
sr=48000
size=sr*48
rng=np.random.default_rng(2240)
mix=np.zeros((size,2))
drums=np.zeros_like(mix)
fx=np.zeros_like(mix)
D=np.ones(size)
tau=2*np.pi
def tm(d):return np.arange(round(d*sr))/sr
def hz(note):return 440*2**((note-69)/12)
def filt(x,lo,hi):return sosfilt(butter(2,[lo,hi],fs=sr,btype='bandpass',output='sos'),x,axis=0)
def noise(t,lo,hi):
 n=filt(rng.standard_normal(len(t)),lo,hi)
 return n/(n.std()+1e-7)
def env(t,a,r):return np.minimum(1,t/max(a,1/sr))*np.minimum(1,(t[-1]-t)/max(r,1/sr))
def put(dest,at,x,pan=0):
 i=round(at*sr);left=max(-i,0);right=min(len(x),size-i)
 if right<=left:return
 bal=np.asarray(pan)
 if bal.ndim:bal=bal[left:right]
 dest[i+left:i+right,0]+=x[left:right]*np.sqrt(.5-.49*bal)
 dest[i+left:i+right,1]+=x[left:right]*np.sqrt(.5+.49*bal)
def kick(at,g=1):
 t=tm(.44)
 x=np.sin(tau*(48*t+2.4*(1-np.exp(-38*t))+.53*(1-np.exp(-245*t))))
 x=np.tanh(1.72*x)*np.exp(-10.4*t)+.13*noise(t,1500,4600)*np.exp(-155*t)
 put(drums,at,.77*g*x*env(t,.00065,.03))
 i=round(at*sr);a=tm(.35)
 D[i:i+len(a)]*=1-.69*g*np.exp(-10.5*a[:len(D[i:i+len(a)])]**1.3)
def snap(at,g):
 t=tm(.275)
 b=noise(t,1100,10500)
 clap=sum(np.exp(-87*np.maximum(t-k,0))*(t>=k) for k in [0,.009,.017,.029])
 a=.26*np.sin(tau*(186*t+.59*(1-np.exp(-t*109))))*np.exp(-22*t)
 a+=.126*clap*b+.084*noise(t,470,5500)*np.exp(-13*t)
 put(drums,at,a*env(t,.00075,.027)*g)
 for side in [-1,1]:put(drums,at+.009+side*.003,.069*noise(t,3200,9800)*np.exp(-18*t)*g*env(t,.012,.04),side*.86)
def hat(at,g,pan,o=False):
 t=tm(.21 if o else .094);h=noise(t,6300,13900)
 put(drums,at,g*h*env(t,.0009,.018)*np.exp(-t*(17 if o else 59)),pan)
def bass(at,k,dur,g):
 t=tm(dur);p=tau*hz(k)*t+.4*(1-np.exp(-t*80))
 x=np.sin(p)+.28*np.sin(2*p+.16)+.16*np.sin(3*p)+.09*np.sin(4*p+2*t)
 x+=.1*np.sin(5*p+1.1*np.sin(p))*np.exp(-7*t)
 put(mix,at,g*np.tanh(1.46*x)*env(t,.008,min(.067,dur*.3)))
def strings(at,notes,span,g):
 t=tm(span+.52)
 for n,note in enumerate(notes):
  ph=t*hz(note)*tau
  for side in [-1,1]:
   x=np.zeros_like(ph)
   for j in range(1,7):
    x+=np.sin(j*ph*(1+.0026*side)+.23*np.sin(19*t+side*n)+rng.random()*tau)*j**-1.32
   put(mix,at+n*.011,env(t,.19,.52)*x*g*(.88+.12*np.sin(t*4+side+n)),.82*side)
def glint(at,n,g,pan,dur=.7,lead=False):
 t=tm(dur);p=tau*hz(n)*t+.14*np.sin(27*t)*min(1,dur)
 ring=np.exp(-t*(2.95 if lead else 7.4))
 x=np.sin(p+ring*.61*np.sin(p*2.003))+.19*np.sin(2*p+.03*np.sin(37*t))+.095*np.sin(3.004*p)*ring+.09*np.sin(4.99*p)*np.exp(-13*t)
 if lead:x=.83*x+.37*np.sin(p*1.004+1.13)+.13*np.sin(p/2)
 a=x*g*ring*env(t,.013 if lead else .0027,.136)
 put(mix,at,a,pan)
 put(mix,at+.299,a*.22,-pan*.75+.18)
 put(mix,at+.597,a*.086,pan-.1)
# F# minor / D add9 / A / E. Pulses move from low strings to a bright pentatonic synth.
voicing=[(30,[54,57,61,68]),(26,[50,57,61,64]),(33,[52,57,61,71]),(28,[52,56,59,66])]
sequence=[1,3,0,0,1,1,2,2,3,3,0,1,2,3,1,3,0,1,2,3,0,1,2,3,1,1,3,3,0,0]
leads=[[73,76,78,81,80,76],[76,73,69,73,76,78],[73,76,81,85,83,81],[80,76,71,73,76,80]]
for bar,code in enumerate(sequence):
 a=bar*1.6
 root,notes=voicing[code]
 light=bar in [0,1,10,11,14,15,23,24,29]
 strong=bar in [2,4,8,12,16,20,22,25,26,28]
 strings(a,notes,1.6,.036 if light else .031)
 if bar<29:
  if light:bass(a,root,1.55,.244)
  else:
   for i,n,length in [(0,0,3.8),(4,12,1.5),(6,0,4.65),(11,7,1.65),(13,0,2.67)]:
    bass(a+i/10,root+n,length/10,.378 if n==0 else .22)
  # 破拍和四拍分段穿插，最后一圈将节奏收回。
  if light:
   if bar in [0,1,10,14,24]:kick(a,.88)
   if bar in [1,11,15,23,24]:
    for i in [8,11,13,14,15]:snap(a+i/10,.22+i*.024)
  else:
   for j in ([0,4,8,12] if bar in [4,5,6,7,12,13,16,17,18,19,25,26,27] else [0,6,10,13] if bar%2 else [0,7,10]):
    kick(a+j*.1,1 if j==0 else .87)
   for j in [4,12]:snap(a+j*.1+.004,.88)
   if bar in [3,7,13,19,22,27]:
    for j in [13,14,15]:snap(a+j*.1,.34+.07*(j-13))
  for j in range(1,16):
   if light and j%4!=2:continue
   if j%2 and (j+bar*3)%5>1:continue
   hat(a+.1*j+(j%2)*.011,(.057 if j%4==2 else .032)*(.51 if light else 1),.43*(-1)**(j//2),j%8==6)
  arp=[0,2,1,3,0,2,1,3]
  for j,idx in enumerate(arp):
   if light and j%2:continue
   glint(a+j*.2+.011,notes[idx]+(12 if j%4==2 else 0),.081 if light else .072,.54*np.sin(j*1.17+bar))
  if bar in [0,2,4,6,8,10,12,16,17,18,19,20,22,24,25,26,27]:
   for j,n in enumerate(leads[code]):
    if bar<=12 and j in [2,4]:continue
    glint(a+[0,.3,.6,.8,1.1,1.4][j],n if bar>=16 else n-12,.123 if j in [0,3] else .082,.21*np.sin(j+bar),1.02,True)
 if strong:
  t=tm(1.28)
  for side in [-1,1]:put(drums,a,.064*noise(t,5300,13500)*env(t,.004,.16)*np.exp(-3.9*t),.72*side)
 if bar==29:
  bass(a,30,1.54,.31);kick(a,.82)
  for j,n in enumerate([54,61,69,73,78]):glint(a+j*.049,n,.118,(j-2)*.26,1.39,True)
# Generate space from a stereo decaying room response. No recorded samples.
for i in range(2):
 t=tm(1.82);ir=noise(t,290,6800)*np.exp(-t*3.6)*env(t,.039,.13)
 ir*=.215/np.linalg.norm(ir)
 mix[:,i]+=fftconvolve(mix[:,i],ir)[:size]
mix*=D[:,None]
# Air rush derived from rendered motion. Tighter near the courtyard and lake.
track=np.array(json.loads(Path('.work/track.json').read_text()))
clock=tm(48)
rate=np.linalg.norm(np.gradient(track[:,1:4]*[2.25,2.25,1],.02,axis=0),axis=1)
air=np.interp(clock,track[:,0],np.clip(rate/161,.22,1.1))
for side in [-1,1]:
 x=noise(clock,80,580)*.015+noise(clock,960,5100)*.005
 put(fx,0,x*(.4+air),.61*side)
for at,side,level,span in [(1.43,1,.74,1.32),(3.56,-1,.85,1.4),(5.01,-1,.77,1.23),(8.14,1,.61,1.63),(10.12,-1,.89,1.2),(14.9,1,.8,1.68),(18.4,1,.58,2.3),(21.4,-1,.77,1.1),(23.68,-1,.58,1.3),(26.5,1,.74,1.3),(28.72,1,1.12,2.07),(31.7,-1,.9,1.2),(34.7,1,.66,1.85),(38.6,1,.96,2.34),(41.95,1,.83,1.8),(44.4,1,.81,1.7),(46.64,-1,1.1,2.2)]:
 t=tm(span);q=t/span;u=np.tanh(7*(q-.5))
 rush=noise(t,85,431)*.077+noise(t,1400,6100)*.022+noise(t,470,1410)*.038
 sweep=np.sin(np.cumsum(tau*(139-68*u)/sr))*.042
 put(fx,at-span/2,(rush+sweep)*level*(np.sin(np.pi*q)**3.5),side*u*.89)
for end in [3.2,12.8,25.6,40.,44.8]:
 t=tm(2.4);q=t/2.4
 swell=.072*noise(t,900,6800)+.053*np.sin(tau*145*(np.exp(1.04*t)-1))
 put(fx,end-2.4,swell*q**3*env(t,.2,.076),.28*np.sin(t*6))
song=filt(mix+drums+fx,29,18000)
song=np.tanh(song*1.32)*.925
song*=env(clock,.034,.76)[:,None]
Path('.work').mkdir(exist_ok=True)
with wave.open('.work/fly.wav','wb') as w:
 w.setparams((2,2,sr,0,'NONE','not compressed'))
 w.writeframes((song*32767).round().astype('<i2').tobytes())
print('RMS and peak dBFS',20*np.log10([np.sqrt(np.mean(song**2)),abs(song).max()]))
