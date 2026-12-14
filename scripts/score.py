"""相山晚照. A one-minute instrumental, synthesized from a short pentatonic theme."""
import numpy as np
from pathlib import Path
import wave
from scipy.signal import fftconvolve, butter, sosfilt
sr=44100
rng=np.random.default_rng(1101924)
mix=np.zeros((60*sr,2),np.float32)
def put(offset,sound,pan):
    i=int(sr*offset)
    n=min(len(sound),len(mix)-i)
    if n>0:
        mix[i:i+n,0]+=sound[:n]*np.sqrt(1-pan)
        mix[i:i+n,1]+=sound[:n]*np.sqrt(pan)
def note(at,midi,vol,pan=.5,dur=4.7,pad=False):
    t=np.arange(int(sr*dur),dtype=np.float32)/sr
    f=440*2**((midi-69)/12)
    phase=2*np.pi*t*f
    if pad:
        env=np.sin(np.pi*t/dur)**1.82
        y=.64*np.sin(phase)+.26*np.sin(phase*1.002)+.22*np.sin(phase*1.9983)+.24*np.sin(phase*.997)
    else:
        env=(1-np.exp(-t*109))*np.exp(-t*(.81+f*.00092))*np.minimum(1,(dur-t)*2.7)
        y=.64*np.sin(phase+.02*np.exp(-6*t))+.28*np.sin(phase*1.00082)+.26*np.sin(phase*2.0008)*np.exp(-t*1.62)+.129*np.sin(phase*3.0018)*np.exp(-t*3.04)+.044*np.sin(phase*4.008)*np.exp(-t*2.8)+.061*np.sin(phase*6.018)*np.exp(-9*t)
    put(at,y*env*vol,pan)
chords=[[38,45,50,54,57,64],[35,42,50,54,57,62],[31,38,47,50,57,62],[33,40,45,52,59,64],
        [38,45,50,57,61,66],[30,37,45,52,57,61],[31,38,47,54,57,62],[33,40,47,50,52,61],
        [35,42,50,54,57,62],[31,38,47,50,57,62],[38,45,50,54,57,64],[33,40,47,52,57,61],
        [31,38,47,50,57,62],[33,40,45,52,59,64],[38,45,50,54,57,62]]
for bar,keys in enumerate(chords):
    start=bar*4+.12
    for j,k in enumerate(keys[:5]):
        note(max(0,start-.97+j*.027),k,.105 if j<2 else .064,pan=.24+.13*j,dur=6.9,pad=True)
    for j,idx in enumerate([0,1,3,4,2,4,5,3] if bar%2==0 else [0,1,2,4,3,5,4,2]):
        if j==7 and bar%4==3 or bar==14 and j>3:continue
        note(start+j*.5+rng.uniform(-.016,.016),keys[idx],(.21 if j==0 else .124)*rng.uniform(.83,1.1),.28+.054*idx)
melody=[
    (1,69),(1.75,71),(2.5,74),(4,73),(5.5,69),(6.5,66),(8,67),(9,69),(10,74),(12,76),(13.5,74),(14.5,71),
    (16,69),(17.5,66),(18.5,69),(19.25,71),(20,73),(21.5,76),(22.25,78),(23,76),(24,74),(25,71),(26,69),(27,66),
    (28,64),(29.5,66),(30.5,69),(32,71),(33.5,74),(34.5,78),(36,79),(37,78),(37.75,74),(39,71),
    (40,69),(41.5,74),(42,76),(42.75,78),(44.2,76),(46,73),(46.75,71),(47.5,69),
    (48,67),(49,71),(49.75,74),(50.5,78),(52,76),(53.5,74),(54.5,69),(55,71),(56,74)]
for t,k in melody:
    note(.12+t,k,.259 if t%4==0 else .193,.55+(.04 if t%2 else -.04))
# Early paired echoes and a diffuse stereo tail
for j in range(2):
    t=np.arange(int(sr*2.7))/sr
    ir=rng.normal(size=len(t))*np.exp(-2.9*t)*np.clip(t*27-.29,0,1)
    ir=sosfilt(butter(2,4200,fs=sr,output='sos'),ir)
    ir*=.29/np.linalg.norm(ir)
    ir[int((.24+.117*j)*sr)]+=.129
    mix[:,j]+=fftconvolve(mix[:,j],ir,mode='full')[:len(mix)]
mix*=np.minimum(1,np.arange(len(mix))[::-1]/(sr*2.46))[:,None]
mix*=.71/np.max(np.abs(mix))
dest=Path.cwd()/'.work/score.wav'
dest.parent.mkdir(exist_ok=True)
with wave.open(str(dest),'wb') as out:
    out.setparams((2,2,sr,0,'NONE',''))
    out.writeframes((mix*32767).astype('<i2').tobytes())
print('Stereo mix',np.round(20*np.log10(np.mean(mix**2)**.5),1),'dBFS')
