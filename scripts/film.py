from render import Path,root,work,out,start,subprocess,sys,base64,sync_playwright,time
import shutil
ff=Path(shutil.which('ffmpeg') or 'node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe')
folder=work/'campus';folder.mkdir(exist_ok=True)
def mux():
 subprocess.run([sys.executable,'scripts/score.py'],check=True)
 subprocess.run([str(ff.resolve()),'-loglevel','error','-y','-framerate','24','-i',str(folder/'%04d.jpg'),'-i',str(work/'score.wav'),'-af','afade=t=out:st=33.1:d=2.9','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-threads','6','-g','48','-crf','18','-preset','fast','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','160k','-movflags','+faststart','-t','36',str(out/'campus.mp4')],check=True)
if __name__=='__main__':
 if 'mux' not in sys.argv:
  with sync_playwright() as pw:
   b,p=start(pw,1920,1080,True,True)
   tick=time.time()
   for i in range(864):
    f=folder/f'{i:04d}.jpg'
    if 'resume' in sys.argv and f.exists() and f.stat().st_size>6000:continue
    f.write_bytes(base64.b64decode(p.evaluate('i=>sceneTools.film(i*60/864)',i)))
    if i%72==71:print(i+1,round(time.time()-tick,1),flush=True)
   b.close()
 mux()
