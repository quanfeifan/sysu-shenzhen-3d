from pathlib import Path
from encode import out,folder,film
import subprocess
from encode import base
import base64,json
# 画面保持干净，章节与速度设置均在视频外。
stops=[[0,'南门 · 逸仙楼',.62],[4.5,'理学园 · 医学园',6.2],[7.75,'仙湖 · 济世桥',9.88],[11.85,'西运动场',13.36],[16.2,'滨河 · 体育馆',19.62],[21,'中山堂 · 东教上空',22.1],[26.4,'东园 · 东运动场',30.28],[32.7,'工学园 · 中轴',35.06],[37.85,'百步梯 · 相山广场',40.15],[41.65,'图书馆 · 暮色全景',44.4]]
def data(t,sz):
 raw=subprocess.run(base+['-loglevel','error','-i',str(folder/f'{round(t*50):04d}.jpg'),'-vf','scale='+str(sz)+':-2','-frames:v','1','-q:v','3','-vcodec','mjpeg','-f','image2pipe','-'],check=True,capture_output=True).stdout
 return 'data:image/jpeg;base64,'+base64.b64encode(raw).decode()
order=[[x,s,data(t,212)] for x,s,t in stops]
# 截取渲染帧作独立播放封面
poster=data(.6,1600)
html=Path('player.html').read_text(encoding='utf-8-sig').replace('___FILE___',film.name).replace('___POSTER___',poster).replace('___STOPS___',json.dumps(order,ensure_ascii=False))
(out/'航线回看.html').write_text(html,encoding='utf-8')
