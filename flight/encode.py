from pathlib import Path
import subprocess,sys,time,json,hashlib
from PIL import Image
import shutil
ff=Path(shutil.which('ffmpeg') or '../node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe')
base=[str(ff.resolve()),'-nostdin','-hide_banner','-y']
work=Path('.work')
folder=work/'frames'
out=Path('dist')
out.mkdir(exist_ok=True)
film=out/'飞越中深 · 一镜到底.mp4'
if __name__=='__main__':
 if 'wait' in sys.argv:
  while not (folder/'2399.jpg').exists():
   if not (folder/'0000.jpg').exists():raise FileNotFoundError('Run take.py film first')
   if time.time()-max(f.stat().st_mtime for f in folder.glob('*.jpg'))>150:raise RuntimeError('No recent render')
   time.sleep(2)
  time.sleep(.6)
 if 'check' not in sys.argv:
  for i in range(2400):
   f=folder/f'{i:04d}.jpg'
   with Image.open(f) as im:
    assert im.size==(1920,1080)
    im.verify()
  subprocess.run(base+['-loglevel','error','-framerate','50','-i',str(folder/'%04d.jpg'),'-i',str(work/'fly.wav'),'-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','fast','-crf','18','-maxrate','26M','-bufsize','39M','-threads','8','-g','50','-keyint_min','25','-profile:v','high','-level:v','4.2','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart','-c:a','aac','-b:a','192k','-metadata','title=飞越中深 · 中山大学深圳校区','-metadata','comment=Virtual FPV flight / 3D campus reconstruction / Original soundtrack','-t','48',str(film)],check=True)
  print('Encoded',film.stat().st_size,flush=True)
 log=subprocess.run(base+['-xerror','-i',str(film),'-map','0:v','-map','0:a','-f','null','-'],capture_output=True,check=True).stderr.decode('utf8','replace')
 print(log[-650:])
 assert all(x in log for x in ['1920x1080','50 fps','Duration: 00:00:48.0','Audio: aac','frame= 2400']),log[:1550]
 print('Decoded all 2400 frames, 48 seconds, 50 fps, stereo AAC')
