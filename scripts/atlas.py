from pathlib import Path
import json,base64
out=Path('dist')
refs=[
['2026.11.07','小红书 · 樱桃小顽固《来了，中山大学！深圳校区》','首张从人行横道看向校门一侧，可辨黄黑路桩、排水口、墙前草带、铁艺围栏和绿瓦校名墙。','https://www.xiaohongshu.com/explore/6aeebb5d00000000060218fe'],
['2026.11.22','小红书 · 观澜《鸭鸭真是梦校了》','第 1 张校名墙近景用于判断红砖、浅色嵌板和绿瓦檐口的关系。第 2 张可见校内草地与树木层次。','https://www.xiaohongshu.com/explore/6b02b0f0000000002b036bac'],
['2025.10.23','深圳校区管委会 · 东园食堂西侧道路恢复通行','明确西侧道路联系东园食堂、东园宿舍与垃圾转运站。用于核对道路走向，通告没有交代具体坐标。','https://shenzhen.sysu.edu.cn/400'],
['2025.07.25','中山大学总务部 · 经营性用房招租结果','深圳校区条目列出东园食堂三层、西园宿舍四栋首层用房。架空层保留局部门厅，房间具体位置没有依据。','https://zwc.sysu.edu.cn/article/761'],
['2026.10.31','小红书 · 雁行纪Wynn《二刷中大》','第 2–6 张为南门、理工楼与中轴。第 15–18 张可见济世桥、球场与宿舍立面。','https://www.xiaohongshu.com/explore/6ae5f16f000000002501323a'],
['2026.11.04','小红书 · 向阳而生《中山大学深圳校区》','同组拼图可观察环廊成对小拱、图书馆入口与百步梯的宽度关系。','https://www.xiaohongshu.com/explore/6aeb311b0000000003039188'],
['2026.11.27','小红书 · 白夜天使《11.27中深｜天气晴》','用于判断红砖的观感、非机动车停放与停车牌样式。具体车位数未实测。','https://www.xiaohongshu.com/explore/6b094090000000001803b5df'],
['2026.10.19','小红书 · 喵了个咪《中山大学-深圳校区俯瞰》','从空中看相山、图书馆与东侧折线楼群，核对山林覆盖度。','https://www.xiaohongshu.com/explore/6ad59cf8000000002f03a1d8'],
['2026.07.14','哔哩哔哩 · Camilias的行行摄摄','航拍约 00:27 与 00:53 可观察山脊、屋顶颜色与近山楼群。','https://www.bilibili.com/video/BV1mXNt6uE7R/?t=24'],
['2026.06.24','哔哩哔哩 · SR桐谷影也《毕业前在深圳校区最后一次环道骑行》','约 03:12 与 04:28 可对照路面、人行道以及行道树支撑。','https://www.bilibili.com/video/BV1t9jo6nEjY/?t=192'],
['2026.02.24','哔哩哔哩 · 栗子爱喝苦咖啡《逸仙魔法学院》','开场的图书馆外侧及相山广场，从行人高度看廊柱、墙面和浅色底座。','https://www.bilibili.com/video/BV17HfrBxETF/'],
['2026.09.12','抖音 · 鹏程升学钟老师广东《中山大学深圳校区探校》','仅参考逸仙楼前的红砖、石质基座与草地、棕榈的关系。','https://www.douyin.com/video/7684485935341316278'],
['2026.04','中山大学 · 公开报告图 1-3','查看 PDF 第 9 页的总图，交叉核对主要建筑、两处田径场、院落与支路。图示不等于同期实测。','https://science.sysu.edu.cn/sites/default/files/2026-04/%E9%99%84%E4%BB%B61%20%E6%8A%A5%E5%91%8A%E4%B9%A6%E6%8A%A5%E6%89%B9%E5%89%8D%E5%85%AC%E7%A4%BA%E7%A8%BF.pdf#page=9'],
['2025.09.12','深圳市住房和建设局 · 宜居深圳高校影像','深圳市城市建设档案馆的三张图分别展示校园鸟瞰、红砖竖肋与深色百叶、仙湖岸线与教学楼。','https://zjj.sz.gov.cn/xxgk/gzdt/content/post_12377301.html'],
['2025.03','中山大学新闻网 · 深圳校区植树活动','参考医学园的绿化与幼树尺度。植物位置、树龄和疏密由模型推演。','https://www.sysu.edu.cn/news/info/1901/1384981.htm'],
['底图 2024','中山大学 · 深圳校区高清校园图','放大图中出入口 2 至 4 之间的区域。校界、理学园与工学园楼前的绿化带和南门两边的分格用来确定围墙方向，图上无法读取砖柱间距。','https://www.sysu.edu.cn/images/map-shenzhen-2024.jpg'],
['材料专题','建筑档案 · 中山大学深圳校区上篇','2024 年 12 月的工程解读，辅助核对陶砖材料、层间节奏和百步梯的深浅石材。','https://www.jzda001.com/index/index/details?id=16113&type=1'],
['既有资料','中山大学新闻网 · 深圳校区住宿条件','西园楼层背景资料。没有将西园资料用于推定东园楼外有独立长廊。','https://www.sysu.edu.cn/news/info/2171/507931.htm']
]
refs.insert(2,refs.pop(15))
files=sorted((out/'stills').glob('*.jpg'))
assert len(files)==56
names=[f.stem[3:] for f in files]
def jpeg(p):
 return 'data:image/jpeg;base64,'+base64.b64encode(p.read_bytes()).decode('ascii')
before={str(int(p.stem)-1):jpeg(p) for p in Path('assets/before').glob('*.jpg')}
thumbs=[jpeg(p) for p in sorted(Path('assets/thumbs').glob('*.jpg'))]
assert len(before)==10 and len(thumbs)==56
data=dict(plans=[json.loads(Path('src/atlas/layout-'+k+'.json').read_text(encoding='utf8')) for k in ('old','new')],names=names,before=before,thumbs=thumbs,refs=refs)
html=Path('src/atlas/atlas.html').read_text(encoding='utf-8-sig').replace('__DATA__',json.dumps(data,ensure_ascii=False))
html=html.replace('<div class="film" id="movie">',Path('src/atlas/roadmap.html').read_text(encoding='utf-8-sig')+'<div class="film" id="movie">').replace('</script></body>',Path('src/atlas/roadmap.js').read_text(encoding='utf-8-sig')+'</script></body>')
(out/'atlas.html').write_text(html,encoding='utf8')
print('gallery',len(html),len(data['thumbs']),len(refs))
