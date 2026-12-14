from pathlib import Path
import subprocess
import numpy as np
from scipy.io.wavfile import read

film=Path('dist/相山追风·相山东路.mp4')
import shutil
ff=Path(shutil.which('ffmpeg') or '../node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe')
args=[str(ff),'-nostats','-hide_banner','-xerror','-i',str(film),
      '-an','-vf','scale=192:108:flags=area,format=rgb24','-f','rawvideo','pipe:1',
      '-vn','-f','null','-']
proc=subprocess.run(args,stdout=subprocess.PIPE,stderr=subprocess.PIPE)
log=proc.stderr.decode(errors='replace')
for line in log.splitlines():
    if any(w in line for w in ('Duration:', 'Video:', 'Audio:', 'frame=')):
        print(line.strip())
if proc.returncode:
    raise RuntimeError(log[-3000:])
assert '1920x1080' in log and '48 fps' in log and 'Audio: aac' in log and 'Duration: 00:01:00.' in log
rgb=np.frombuffer(proc.stdout,np.uint8).reshape((-1,108,192,3))
assert len(rgb)==2880
diff=np.abs(np.diff(rgb[:,:,:,1].astype(np.int16),axis=0)).mean((1,2))
print('Decoded frames',len(rgb),'File MB',round(film.stat().st_size/1e6,2))
print('Average absolute frame differences (min, mean, max)', *(round(x,3) for x in [diff.min(),diff.mean(),diff.max()]))
print('Peak change at frame',diff.argmax()+1)
assert diff.min()>.05 and diff.max()<60
r,g,b=np.moveaxis(rgb[:,24:106,65:127,:].astype('int16'),-1,0)
teal=(g>r+35)&(b>r+32)&(g>70)
orange=(r>b+65)&(g>b+25)&(r>g+35)
led=(r>155)&(r>g+92)&(r>b+77)
for name,mask in [('teal helmet',teal[:,:37]),('orange pack',orange[:,15:55]),('rear light',led[:,34:])]:
    count=mask.sum((1,2))
    print(name,'minimum pixels at 10% resolution',count.min(),'frame',count.argmin())
    assert count.min()>1
rate,audio=read('.work/east.wav')
print('Mix duration, channels, max sample',len(audio)/rate,audio.shape[1],np.abs(audio).max())
assert len(audio)==rate*60 and np.abs(audio).max()<32767
print('OK')
