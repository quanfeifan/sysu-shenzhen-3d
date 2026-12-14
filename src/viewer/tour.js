import {plaza} from '../campus/network.js';
const south=(x,z,h)=>[...plaza(x,z),h];
// 校园短片与实时漫游使用同一组 60 秒轨迹。短片导出时压缩到 36 秒。
export const reel=[
 [0,'中山大学深圳校区','SUN YAT-SEN UNIVERSITY    /    SHENZHEN',
 [south(-147,401,126),south(-10,128,6),37],[south(-108,360,103),south(-4,128,7),37]],
 [5,'南门','公常路 · 砖柱与绿瓦校名墙',
 [south(-73,189.1,2.45),south(-44,178.4,1.96),52],[south(-64,188.2,2.27),south(-37,178.4,1.84),52]],
 [10,'百步梯','西教学楼 · 相山广场',
 [[492,930,46],[543,824,36],35],[[507,911,34],[553,811,38],36]],
 [15,'相山图书馆','六角退台 · 攒尖屋顶',
 [[522,862,100],[608,778,74],32],[[504,838,88],[608,778,75],32]],
 [20,'仙湖','水岸步道 · 济世桥',
 [[333,915.1,2.15],[354,928,4.4],49],[[330,911.3,3.1],[354,928,4.3],43]],
 [25,'医学园','博济广场 · 医学园讲学厅',
 [[320,903,86],[344,966,9],39],[[343,900,95],[344,970,12],38]],
 [30,'西园','宿舍组团 · 食堂与运动区',
 [[306,952,81],[203,898,16],42],[[284,938,65],[201,894,20],42]],
 [35,'西园首层','柱间车位 · 步行通道',
 [[206.69,933.39,1.84],[216.09,920.91,1.71],62],[[210.79,927.94,1.84],[218.13,918.2,1.72],62]],
 [40,'滨河场馆','体育馆 · 中山堂',
 [[422,459,139],[500,632,18],36],[[362,471,141],[497,647,22],35]],
 [45,'东园','食堂 · 篮球场 · 宿舍',
 [[956,711,73],[995,749,6],40],[[983,709,60],[999,751,5],43]],
 [50,'东教学楼','圆形庭院 · 架空连桥',
 [[777,644,64],[737,705,14],37],[[761,654,50],[738,707,14],38]],
 [55,'相山暮色','由东向西 · 山脊远眺',
 [[760,635,176],[603,776,48],31],[[791,607,228],[595,798,33],32]],
 [60,'','']
];
const clamp=x=>Math.min(1,Math.max(0,x));
export function frame(t){
 t=Math.min(59.9999,Math.max(0,t));
 const i=reel.findIndex(r=>r[0]>t)-1,[start,name,sub,a,b]=reel[i],end=reel[i+1][0],dt=t-start,rem=end-t;
 let f=dt/(end-start);f=.72*f+.28*f*f*(3-2*f);
 const lerp=(x,y)=>Array.isArray(x)?x.map((k,j)=>lerp(k,y[j])):x+(y-x)*f;
 const pose=lerp(a,b);
 return {i,dt,rem,name,sub,pose,dusk:i===11,alpha:clamp(Math.min(dt/.47,(rem-.32)/.45,(i===0?5.15:3.75)-dt)),opacity:clamp(Math.min(t/.6,(60-t)/1.1))}
}
export function titles(ctx,o){
 const {i,name,sub,alpha,dt,opacity}=o;
 ctx.save();ctx.scale(ctx.canvas.width/1920,ctx.canvas.height/1080);
 if(alpha>0&&i!==11){
  ctx.save();ctx.globalAlpha=alpha;const grad=ctx.createLinearGradient(0,676,0,1080);grad.addColorStop(0,'rgba(6,24,29,0)');grad.addColorStop(1,'rgba(5,23,26,.66)');
  ctx.fillStyle=grad;ctx.fillRect(0,676,1920,404);
  ctx.translate(103,960+16*(1-clamp(dt/.65))**2);
  ctx.shadowColor='rgba(7,17,18,.36)';ctx.shadowBlur=10;
  ctx.fillStyle='#fffbea';
  ctx.font=(i===0?'bold 72':'bold 54')+'px STZhongsong, SimSun, serif';
  ctx.fillText(name,0,-27);ctx.fillStyle='#f3ce91';ctx.fillRect(2,15,51,3);
  ctx.font=i===0?'22px Georgia':'24px Microsoft YaHei';ctx.fillStyle='#fff7e4';ctx.fillText(sub,76,25);ctx.restore()
 }
 if(tail(o)){
  ctx.globalAlpha=clamp((dt-2.1)/.87);ctx.shadowBlur=8;ctx.shadowColor='#000d';
  ctx.font='bold 47px STZhongsong, SimSun, serif';ctx.fillStyle='#fffaeb';ctx.fillText('中山大学深圳校区',103,930);
  ctx.font='23px Microsoft YaHei';ctx.fillText('三维外观重建   /   依据校园地图与公开影像近似建模',104,982)
 }
 if(opacity<1){ctx.globalAlpha=1-opacity;ctx.fillStyle='#0b1a1b';ctx.fillRect(0,0,1920,1080)}
 ctx.restore()
}
function tail(o){return o.i===11&&o.dt>2.1}
