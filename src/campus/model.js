import {southFront} from './south.js';
import {graded,streetDistance} from './grading.js';
import {roadMain,ring,belts,bufferRoad,southBelt,aux,exterior,crossings,plaza} from './network.js';
import {finishes} from './surface.js';
import {playfields} from './courts.js';
import {districts} from './districts.js';
import {west,east,fields,links,drawPlan,terraces} from './plan.js';
import {park} from './parked.js';
/* 中山大学深圳校区 · 基于官方校园图的三维外观推演
 * 图面参考 1280 × 1076, 平面坐标 u 向东, v 向南。地块内尺寸和高度单位为米。
 * 所有外观、几何和表面纹理均由本项目程序生成，无底图贴片或远程依赖。
 */
import {arena,grandstand} from './arena.js';
import {makeLake} from './lake.js';
import {detailStreets} from './streets.js';
import {makeHalls,makeRotunda} from './halls.js';
import {xiang} from './xiang.js';
import {yixian} from './yixian.js';
import {createGrove} from './grove.js';
import * as T from 'three';
export const S = 2.25, RAD = Math.PI/180;
export const X = u => (u - 610)*S, Z = v => (v - 778)*S;
const {sin,cos,PI,sqrt,pow,abs,hypot,min,max,round,floor,ceil,atan2} = Math, TAU=PI*2;
const clamp = (n,l=0,h=1)=>min(h,max(n,l)), lerp=(a,b,t)=>a+(b-a)*t;
function smooth(a,b,v){let k=clamp((v-a)/(b-a));return k*k*(3-2*k)}
export function buildCampus(){
 let seed=19241112;
 function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const rand=(a,b)=>lerp(a,b,rnd()), pick=a=>a[floor(a.length*rnd())];
 const campus=new T.Group();campus.name='中山大学深圳校区 · 相山';
 const colorCache=new Map(), mats={}, meshes=new Map(), sectors=new Map();
 const C=c=>{if(!colorCache.has(c))colorCache.set(c,new T.Color(c));return colorCache.get(c)};
 function material(name,size,draw,w=512,h=w){
  let map=null;
  if(draw){
   let canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
   const ctx=canvas.getContext('2d',{alpha:false});
   const fill=(x,y,dx,dy,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,dx,dy)};
   draw(ctx,fill,w,h);
   map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace; map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8;map.name=name;
  }
  const mat=new T.MeshStandardMaterial({vertexColors:true,map,roughness:.86,metalness:.01,side:T.DoubleSide});
  mat.name=name;mat.userData.scale=size;mats[name]=mat;return mat;
 }
 const basic=material('构件',1);
 // 砖缝、门窗、卷帘、瓦垄和铺装是可重复采样的程序纹理。
 function brickwork(ctx,f,w,h){
  f(0,0,w,h,'#c9a491');
  for(let j=0;j<48;j++)for(let i=-1;i<16;i++){
   const b=floor(rand(0,24));f((i+.5*(j%2))*w/16,j*h/48,w/16-1,h/48-.92,'rgb('+(159+b)+','+(69+b)+','+(53+b*.75)+')');
  }
  for(let i=0;i<19000;i++)f(rnd()*w,rnd()*h,rnd()*4,.9,pick(['#41170828','#ffcfac28']));
 }
 const brick=material('红陶面砖',4,brickwork,768);
 function bays(style){return (c,f,w,h)=>{
  const dorm=style===2, curtain=style===1;
  f(0,0,w,h,'#26383c');
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
   const x=i*128,y=j*128;
   let g=c.createLinearGradient(0,y,20,y+128);
   let tone=pick(['#829fa9','#688391','#6f939f','#88a2a6','#75a1ae','#7e8e91','#99aeb3']);
   g.addColorStop(0,'#304351');g.addColorStop(.22,tone);g.addColorStop(1,'#233a4b');
   f(x+2,y+2,124,124,g);
   if(rnd()<.29)f(x+3,y+3,rand(12,50),110,'#fff1d664');
   if(rnd()<.16)f(x+4,y+4,120,58,'#debe8f77');
   f(x+1,y+2,126,6,'#0f182288');f(x+2,y+3,5,120,'#14202488');
   if(!curtain){
    f(x,y+89,128,39,'#403d3b');f(x,y+91,128,4,'#6d6153');
    for(let n=0;n<6;n++)f(x,y+99+n*5,128,1,'#887368');
    f(x,y+19,128,4,'#212931');f(x+40,y,3,91,'#242a2d');f(x+84,y,3,91,'#242a2d');
   }else f(x+62,y,3,128,'#192633');
   if(dorm){
    f(x,y,128,11,'#403c36');f(x,y+84,128,44,'#888a84');
    f(x,y,13,128,'#ded3b9');f(x+116,y,12,128,'#eee2cb');
    f(x,y+83,128,5,'#ece1cf');f(x,y+105,128,23,'#e0d1b7');
    for(let k=0;k<=10;k++)f(x+12+10*k,y+82,2,24,'#37383a');
    f(x+4,y+8,120,22,'#0b121575');
   }
  }
 }}
 const glass=material('竖窗与遮阳板',15,bays(0)), wallglass=material('玻璃幕墙',12,bays(1)), dormglass=material('宿舍阳台',14,bays(2));
 for(const m of [glass,wallglass,dormglass]){m.roughness=.34;m.metalness=.14}
 const tile=material('孔雀绿瓦',4,(ctx,f,w,h)=>{
  f(0,0,w,h,'#376959');
  for(let i=0;i<24;i++){
   let x=i*w/24;let g=ctx.createLinearGradient(x,0,x+w/24,0);
   g.addColorStop(0,'#264d45');g.addColorStop(.45,'#42715c');g.addColorStop(.72,'#79a374');g.addColorStop(.91,'#3a745e');g.addColorStop(1,'#21483d');f(x,0,w/24+1,h,g);
  }
  for(let j=0;j<14;j++)f(0,h*j/14,w,2,'#0e312e77');
 });
 const blue=material('图书馆蓝瓦',5,(c,f,w,h)=>{
  f(0,0,w,h,'#284477');for(let i=0;i<24;i++){let x=i*w/24;f(x,0,8,h,'#38568a');f(x+7,0,3,h,'#526a99');f(x+14,0,3,h,'#182e58')}
  for(let i=0;i<12;i++)f(0,i*h/12,w,2,'#1531667a');
 });blue.roughness=.5;
 const pitch=material('环廊草坪',19,(c,f,w,h)=>{
  f(0,0,w,h,'#699648');for(let i=0;i<48500;i++)f(rnd()*w,rnd()*h,.4+2*rnd(),1+2*rnd(),pick(['#aab87070','#3f702e57','#285a3737']))
 });
 const paver=material('花岗岩广场',8,(c,f,w,h)=>{
  f(0,0,w,h,'#979588');for(let j=0;j<10;j++)for(let i=0;i<10;i++){let a=round(rand(207,225));f(i*w/10,j*h/10,w/10-1,h/10-1,'rgb('+a+','+(a-4)+','+(a-14)+')')}
 });
 const stone=material('米色基石',6,(c,f,w,h)=>{
  f(0,0,w,h,'#968578');for(let j=0;j<12;j++)for(let i=0;i<6;i++){let a=round(rand(213,224));f(i*w/6,j*h/12,w/6-1,h/12-1,'rgb('+a+','+(a-9)+','+(a-23)+')')}
 });
 const sunroof=material('屋面条栅',6,(c,f,w,h)=>{
  f(0,0,w,h,'#2b4744');for(let i=0;i<18;i++)f(i*w/18,0,8,h,'#557363');
  for(let j=0;j<6;j++)f(0,j*h/6,w,6,'#1e3531');
  f(0,0,15,h,'#a5b397');f(0,0,w,14,'#82917a');
 });
 finishes({brick,paver,stone,sunroof,tile,blue});
 const white=0xffffff, trim=0xf7e6c8, dark=0x25343a, gray=0xa49c90, leaf=0x82ad51;
 let sector='01 轴线';
 function group(name){sector=name}
 let pose=[0,0,1,0,0];
 function local(x,z,deg,y,fn){
  const o=pose, a=deg*RAD,ca=cos(a),sa=sin(a);
  pose=[o[0]+o[2]*x-o[3]*z,o[1]+o[3]*x+o[2]*z,o[2]*ca-o[3]*sa,o[2]*sa+o[3]*ca,o[4]+y];fn();pose=o;
 }
 function site(u,v,deg,y,fn){local(X(u),Z(v),deg,y,fn)}
 const absolute=(x,y,z)=>[pose[0]+x*pose[2]-z*pose[3],pose[4]+y,pose[1]+x*pose[3]+z*pose[2]];
 function bin(m){
  let key=sector+' / '+m.name;let b=meshes.get(key);
  if(!b){b={name:sector,m,p:[],c:[],uv:[],idx:[]};meshes.set(key,b)}
  return b;
 }
 function out(b){
  if(!b.p.length)return;
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3));geo.setAttribute('color',new T.Float32BufferAttribute(b.c,3));
  if(b.m.map)geo.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
  geo.setIndex(b.idx);geo.computeVertexNormals();geo.computeBoundingSphere();
  const mesh=new T.Mesh(geo,b.m);mesh.castShadow=mesh.receiveShadow=true;mesh.name=b.name+' · '+b.m.name;
  if(!sectors.has(b.name)){let s=new T.Group();s.name=b.name;sectors.set(b.name,s);campus.add(s)}
  sectors.get(b.name).add(mesh);b.p=[];b.c=[];b.uv=[];b.idx=[];
 }
 function vertex(b,p,c,k=1){
  b.p.push(...p);b.c.push(c.r*k,c.g*k,c.b*k);
 }
 function quad(a,b,c,d,mat=white,u=1,v=1,tint=white,shade=1){
  const type=typeof mat==='number'?basic:mat,buf=bin(type),i=buf.p.length/3;
  const color=C(type===basic?mat:tint);
  vertex(buf,absolute(...a),color,shade);vertex(buf,absolute(...b),color,shade);vertex(buf,absolute(...c),color);vertex(buf,absolute(...d),color);
  buf.idx.push(i,i+1,i+2,i,i+2,i+3);
  if(type.map)buf.uv.push(0,0,u,0,u,v,0,v);
  if(buf.p.length>180000)out(buf)
 }
 function tri(a,b,c,m=white,u=1,v=1){
  const buf=bin(typeof m==='number'?basic:m),i=buf.p.length/3,color=C(typeof m==='number'?m:white);
  for(const p of [a,b,c])vertex(buf,absolute(...p),color);
  buf.idx.push(i,i+1,i+2);if(buf.m.map)buf.uv.push(0,0,u,0,u*.5,v)
 }
 function plane(x,y,z,w,d,m,u=w/(m?.userData?.scale||1),v=d/(m?.userData?.scale||1),tint=white){
  quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],m,u,v,tint)
 }
 function face(x,y,z,w,h,m,u=w/(m?.userData?.scale||1),v=h/(m?.userData?.scale||1),tint=white,sh=1){
  quad([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],m,u,v,tint,sh)
 }
 function box(x,y,z,w,h,d,m,tint=white,shade=1){
  let l=x-w*.5,r=x+w*.5,f=z+d*.5,k=z-d*.5,t=y+h;
  let s=m?.userData?.scale||1;
  const a=[l,y,f],b=[r,y,f],c=[r,y,k],e=[l,y,k],A=[l,t,f],B=[r,t,f],D=[r,t,k],E=[l,t,k];
  quad(a,b,B,A,m,w/s,h/s,tint,shade);quad(b,c,D,B,m,d/s,h/s,tint,shade);quad(c,e,E,D,m,w/s,h/s,tint,shade);quad(e,a,A,E,m,d/s,h/s,tint,shade);quad(A,B,D,E,m,w/s,d/s,tint);quad(e,c,b,a,m,w/s,d/s,tint);
 }
 function cyl(x,y,z,r,h,m,n=24,top=r){
  for(let i=0;i<n;i++){
   const a=TAU*i/n,b=TAU*(i+1)/n,pt=(t,s,H)=>[x+s*cos(t),H,z+s*sin(t)];
   let p=pt(b,r,y),q=pt(a,r,y),u=pt(a,top,y+h),v=pt(b,top,y+h);
   quad(p,q,u,v,m,r*TAU/n/(m?.userData?.scale||1),h/(m?.userData?.scale||1));
   tri([x,y+h,z],v,u,m);tri([x,y,z],q,p,m)
  }
 }
 function beam(x1,z1,x2,z2,y,w,h,m){
  local((x1+x2)/2,(z1+z2)/2,atan2(z2-z1,x2-x1)/RAD,y,()=>box(0,0,0,hypot(x2-x1,z2-z1),h,w,m))
 }
 function axis(a,b,fn){let [x,z]=a,[u,v]=b;site((x+u)/2,(z+v)/2,atan2(v-z,u-x)/RAD,0,()=>fn(hypot(u-x,v-z)*S))}
 // 一个拱窗含半椭圆过梁、暗色窗洞、石券及窗棂
 function arch(x,y,z,w,h,m=trim,rise=w*.5,th=.18,bars=3){
  rise=min(rise,h*.98);let r=w/2,sy=y+h-rise;
  if(sy>y){
   face(x,y,z,w,sy-y,wallglass,w/8,(sy-y)/8);
   for(let side of [-1,1])box(x+side*(r+th*.5),y,z,th,sy-y,.26,m)
  }
  const pt=(i,s,dep)=>{let a=PI*i/16;return [x+cos(a)*(r+s),sy+sin(a)*(rise+s),z+dep]};
  for(let i=0;i<16;i++){
   let p=pt(i,0,0),q=pt(i+1,0,0);
   tri([x,sy,z],p,q,0x435c66);
   quad(p,pt(i,th,.04),pt(i+1,th,.04),q,m,.32,.07);
   quad(p,q,pt(i+1,0,.18),pt(i,0,.18),0x695348);
   quad(pt(i,0,.18),pt(i,th,.18),pt(i+1,th,.18),pt(i+1,0,.18),m,.35,.08)
  }
  for(let i=1;i<bars;i++){
   let t=2*i/bars-1;face(x+t*r,y,z+.05,.085,sy-y+rise*sqrt(1-t*t),dark)
  }
  face(x,sy,z+.06,w,.105,dark);
 }

 // 山地高程由地形图上的山体范围、台地和道路约束插值而来。
 function ridge(u,v,x,z,w,d,h,deg=0,fall=1.65){
  let dx=u-x,dz=v-z,c=cos(deg*RAD),s=sin(deg*RAD);
  return h*pow(max(0,1-((dx*c+dz*s)/w)**2-((dz*c-dx*s)/d)**2),fall)
 }
 function hill(x,z){
  let a=ridge(x,z,442,729,161,84,84,-9)+ridge(x,z,349,759,62,88,28,30)+ridge(x,z,532,735,96,59,25,-14);
  let b=ridge(x,z,648,813,88,47,67,-15,1.18)+ridge(x,z,664,795,50,44,12,-19);
  let c=ridge(x,z,611,769,94,81,57,-12,1.3);
  let d=ridge(x,z,711,810,63,40,29,18)+ridge(x,z,681,692,55,53,33);
  let e=ridge(x,z,844,618,147,90,57,21)+ridge(x,z,947,692,91,82,44,-13)+ridge(x,z,1024,678,75,40,29,-31);
  let f=ridge(x,z,563,566,81,53,45,-10)+ridge(x,z,656,549,66,70,50,32)+ridge(x,z,663,351,290,116,41,20);
  let h=max(a,b,c,d,e,f);
  h*=1+.045*sin(.102*x+.15*z)+.032*cos(.21*x-.092*z)+.021*sin(.44*x)*cos(.29*z);
  const u=(x-638)*.966-(z-870)*.259,v=(x-638)*.259+(z-870)*.966;
  if(abs(u)<158&&v> -27)h*=1-smooth(158,129,abs(u))*smooth(-27,-10,v);
  h*=1-smooth(533,510,x)*smooth(774,790,z)*smooth(15,0,830-.15*(x-405)-z+min(0,(x-400)*.28));
  h*=1-smooth(577,602,z)*smooth(670,640,z)*smooth(731,657,x);
  h*=smooth(0,19,hypot(x-573,z-654)-23);
  if(x>654&&x<827&&z>624){
   h*=1-smooth(20,-2,hypot((x-732)*.9,z-709)-55)*smooth(654,689,x);
   if(z>740&&x>668)h*=smooth(0,16,abs(z-743-.595*(x-675))-12);
  }
  if(x>790&&z>680)h*=smooth(0,18,hypot((x-844)*1.43,z-751)-42);
  let dx=x-561,dz=z-790,along=-dx*.317+dz*.948,across=dx*.948+dz*.317;
  h=lerp(h,clamp((93-along)/76)*43,smooth(33,6,abs(across))*smooth(110,86,along)*smooth(-19,4,along));
  h=lerp(h,43,smooth(37,19,hypot(dx,dz)));
  let lib=hypot(x-609,z-778);
  h=lerp(h,43,smooth(46,28,lib));
  // 为台阶切坡，避免三角网在坡脚穿出台面
  h=lerp(h,max(0,39.7-(along-16.85)*.577),smooth(18,7,abs(across))*smooth(10,17,along)*smooth(100,94,along));
  h*=1-smooth(23,10,hypot((x-561)*.64,z-866))*.91;
  h=lerp(h,h*smooth(0,34,739-.59*(x-934)-z),smooth(848,883,x)*smooth(655,690,z));
  if(x<330)h*=smooth(286,322,x);
  return graded(x,z,max(0,terraces(x,z,h,smooth)))
 }
 const canvas=document.createElement('canvas');canvas.width=6144;canvas.height=4096;
 const g=canvas.getContext('2d',{alpha:false}), M=5, left=0,north=313;
 g.scale(M,M);g.translate(-left,-north);g.fillStyle='#91ae61';g.fillRect(0,north,1230,820);
 function path(pts,color,width=0,closed=false,curve=true){
  g.beginPath();g.moveTo(...pts[0]);
  for(let i=1;i<pts.length+(closed?1:0);i++){
   const n=pts.length,a=pts[(i-1)%n],b=pts[i%n],p=pts[i>1?i-2:closed?n-1:0],q=pts[closed?(i+1)%n:min(n-1,i+1)];
   if(curve)g.bezierCurveTo(a[0]+(b[0]-p[0])/6,a[1]+(b[1]-p[1])/6,b[0]+(a[0]-q[0])/6,b[1]+(a[1]-q[1])/6,...b);
   else g.lineTo(...b)
  }
  if(closed)g.closePath();
  if(width){g.strokeStyle=color;g.lineWidth=width;g.stroke()}else{g.fillStyle=color;g.fill()}
 }
 const spread=(x,z,r,c)=>{g.beginPath();g.arc(x,z,r,0,TAU);g.fillStyle=c;g.fill()};
 function patch(x,z,w,d,deg,col){
  g.save();g.translate(x,z);g.rotate(deg*RAD);g.fillStyle=col;g.fillRect(-w/2,-d/2,w,d);g.restore()
 }
 const wood=[
 [[285,751],[315,702],[368,650],[457,644],[538,666],[575,690],[627,666],[698,706],[673,744],[697,777],[735,802],[780,830],[672,855],[603,857],[562,830],[534,797],[424,831],[336,830]],
 [[736,561],[820,537],[985,551],[1082,602],[990,706],[904,765],[865,702],[816,682],[743,637]],
 [[490,553],[547,527],[672,477],[717,510],[697,620],[602,594],[522,610]]
 ];
 for(let outline of wood)path(outline,'#4c7948',0,true);
 for(let i=0;i<63000;i++){
  let x=rnd()*1240,z=313+rnd()*820;
  spread(x,z,rand(1,12),pick(['#3146230c','#649c540f','#d5cc780f','#c5d77813']))
 }
 for(let i=0;i<92000;i++){
  let x=rnd()*1240,z=313+rnd()*820;
  patch(x,z,.25,.23,0,pick(['#42663929','#cfdd852f']))
 }
 const river=[[0,765],[90,762],[194,757],[220,730],[249,660],[278,644],[345,602],[417,557],[462,548],[599,491],[680,466],[696,452],[710,420],[752,415],[798,371],[867,307]];
 const lake=[[306,900],[319,898],[328,899],[342,895],[354,898],[359,909],[359,921],[364,932],[377,938],[411,931],[433,928],[451,919],[467,909],[471,913],[470,919],[454,925],[440,932],[417,936],[379,946],[363,942],[345,929],[322,918]];
 const walk=[
 [[321,837],[379,864],[409,825],[411,813],[465,817],[509,807],[550,777],[570,771]],
 [[572,778],[495,794],[446,778],[409,754],[373,771],[391,800],[340,786],[333,739],[387,707],[477,686],[529,707],[609,716],[645,767]],
 [[350,921],[334,935],[313,961]],[[304,896],[317,882],[376,916],[427,909],[467,902]],
 [[437,552],[433,535],[423,518]],[[341,607],[332,590],[326,572]],
 [[888,827],[891,796],[870,767]],[[191,800],[191,838],[197,879],[213,904],[230,918]],
 [[524,827],[508,799],[483,762],[495,723],[557,704],[620,664]],
 [[701,718],[662,738],[645,751],[636,769]],
 [[622,791],[647,763],[669,748],[696,768],[734,797],[780,838]],
 [[747,797],[776,779],[779,745],[750,733]],
 [[566,619],[574,570],[624,536],[697,522]]
 ];
 g.lineCap='round';g.lineJoin='round';
 // 园路、校外街段和连接到各组团的硬质铺装
 const sidewalks=[
 [[225,986],[196,946],[165,913],[149,862],[149,782]],
 [[215,968],[220,951],[229,937],[240,922],[246,914]],
 [[192,865],[191,820],[187,794],[198,780]],
 [[244,955],[274,960],[301,977],[312,1006],[361,1018]],
 [[334,994],[354,927],[356,904],[385,885]],
 [[336,978],[287,943],[273,936]],[[366,957],[415,949],[465,937]],
 [[479,931],[512,918],[545,901],[564,882]],
 [[407,867],[438,858],[481,845],[518,832]],
 [[582,884],[616,874],[665,864],[730,840],[780,828]],
 [[630,762],[647,736],[669,735],[697,712],[716,696],[748,696]],
 [[675,742],[705,750],[745,775],[779,819]],
 [[845,789],[893,770],[938,751],[975,732],[1034,701],[1114,644]],
 [[882,806],[905,793],[925,780],[934,765],[974,745],[1002,729],[1041,700],[1086,655]],
 [[966,773],[980,768],[996,761],[1015,752]],
 [[930,801],[903,779],[879,768]],
 [[751,703],[798,726],[804,787],[835,798]],
 [[348,659],[412,656],[459,650],[500,650],[553,686]],
 [[575,631],[542,644],[521,627],[510,613]],
 [[672,891],[709,895],[739,888],[799,872],[853,846]],
 [[333,858],[362,840],[405,831],[448,822],[502,817]]
 ];
 for(let n=0;n<195;n++){
  let x=rand(30,1200),z=rand(317,551);
  if(z>385&&x>504&&x<800||z>485&&x>810)continue;
  patch(x,z,rand(14,50),rand(7,17),-12,pick(['#638f565c','#b8bb6b66','#76aa626c','#63976280']))
 }
 for(let pts of sidewalks){path(pts,'#a9a989',4.62);path(pts,'#dbd4bf',4.29)}
 for(let [x,z,w,d,a] of [[194,849,6,91,-5],[841,753,49,88,-26],[220,852,50,93,-8],[759,778,21,85,-32],[716,677,36,47,15],[633,928,250,31,-15],[984,765,93,12,-26],[1072,706,94,15,-40],[246,918,46,34,35],[1104,655,47,57,38],[400,952,127,7,-15]]){
  patch(x,z,w,d,a,'#d1caba')
 }
 drawPlan({patch,path,spread});
 for(let pts of walk)path(pts,'#dfd0b2',1.42);
 path(river,'#acc193',25);path(river,'#609e95',16);path(river,'#559695',11);
 path(lake,'#f6e5c6',6,true);path(lake,'#9d987d',2.5,true);path(lake,'#58aaa4',0,true);
 const tRoad=(pts,w,lines=true)=>{
  path(pts,'#d3cdb7',w+3);path(pts,'#bbb59f',w+.6);path(pts,'#73797a',w);
  if(lines){g.setLineDash([2.1,1.9]);path(pts,'#f1e6c9',.19);g.setLineDash([])}
 };
 for(let pts of aux)tRoad(pts,2.9,false);
 for(let pts of [[[73,719],[132,629],[370,524],[622,445],[765,338]],[[128,632],[195,432],[244,314]],[[397,521],[327,386],[215,304]],[[536,476],[504,370],[538,298]],[[7,445],[277,390],[490,324]],[[833,520],[808,442],[817,339]],[[805,418],[998,403],[1146,494],[1195,627]]])tRoad(pts,3.5,false);
 for(const pts of [...ring,...belts])tRoad(pts,4.8);
 for(const pts of exterior)tRoad(pts,8.8);
 tRoad(roadMain,14);path(roadMain,'#e2d4af',2.15);path(roadMain,'#79995a',1.7);
 for(const [x,z,a] of crossings){
  patch(x,z,10,14.1,a,'#73797a');if(x>655&&x<675)continue;
  for(const s of [-1,1])for(let i=-8;i<=8;i++)patch(x+s*6*cos(a*RAD)-i*sin(a*RAD)*.8,z+s*6*sin(a*RAD)+i*cos(a*RAD)*.8,2.9,.39,a,'#eee9d8')
 }
 // 环路与山间小路使用地形空间的连续贴图，避免与坡面相交。
 const land=material('草地与道路',1);land.map=new T.CanvasTexture(canvas);land.map.colorSpace=T.SRGBColorSpace;land.map.anisotropy=8;land.map.name='校园道路绿地';
 group('00 相山地形');
 const ground=bin(land),cols=615, rows=410;
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  let x=i*2,z=north+j*2,h=hill(x,z),k=1-smooth(0,46,h)*.25;
  vertex(ground,[X(x),h,Z(z)],C(white),k);
  ground.uv.push(x*M/canvas.width,1-(z-north)*M/canvas.height);
  let p=j*(cols+1)+i;if(j&&i)ground.idx.push(p-cols-2,p-1,p,p-cols-2,p,p-cols-1)
 }
 out(ground);

 const planted=[];
 function tree(x,z,h=8,y=null,k=1){
  const [u,oy,v]=absolute(x,y??0,z),px=u/S+610,pz=v/S+778;
  planted.push([u,y===null?hill(px,pz):oy,v,h,k]);
 }
 function row(x,z,dx,dz,n,h=8,y=null){for(let i=0;i<n;i++)tree(x+dx*i,z+dz*i,h*rand(.84,1.16),y)}
 function pad(w,d,base=.18){box(0,base-1.35,0,w,1.35,d,paver)}
 function lamp(x,z,h=5.4){
  cyl(x,0,z,.115,h,0x424644,7,.064);cyl(x,h,z,.42,.18,trim,8);cyl(x,h+.18,z,.48,.23,0x36453f,8,.13)
 }
 // 学院组团以分段轮廓组合，底层廊柱、窗间砖肋、退台和悬挑屋檐为独立几何。
 const {roof,sidewall,block}=makeHalls({material,local,absolute,box,face,plane,quad,tri,brick,wallglass,glass,dormglass,stone,tile,sunroof,paver,white,trim,dark,gray});
 function bar(x,z,w,d,n,kind='science',a=0,y=0,porch=true){local(x,z,a,y,()=>block(w,d,n,kind,porch))}
 function chain(pts,d,floors,kind,y=0){
  for(let i=1;i<pts.length;i++){
   let a=pts[i-1],b=pts[i];axis(a,b,w=>local(0,0,0,Array.isArray(y)?y[i-1]:y,()=>{
    const dd=d*S, n=Array.isArray(floors)?floors[i-1]:floors;
    let dh=pose[4]+1.25;
    box(0,-dh,0,w+6.1,dh+.29,dd+6.12,stone);
    box(0,.28,0,w+8,.17,dd+8,paver);
    block(w+3.5,dd,n,kind,false);
   }))
  }
 }
 function lawn(x,z,w,d,y=.28){
  box(x,y-.21,z,w+.74,.23,d+.74,0xaca694);plane(x,y+.04,z,w,d,pitch);
 }
 function stair(x,z,width,run,up,n,base=0){
  for(let i=0;i<n;i++)box(x,base-.23,z+(i+.5)*run/n,width,up*(1-i/n)+.23,run/n+.012,i%6?paver:trim);
  for(let s of [-1,1]){
   let v=x+s*(width/2+.32);
   quad([v-.41,base+.45,z+run],[v+.41,base+.45,z+run],[v+.41,base+up+.45,z],[v-.41,base+up+.45,z],stone,.25,run/4);
   for(let k of [-.4,.4])quad([v+k,base,z],[v+k,base,z+run],[v+k,base+.46,z+run],[v+k,base+up+.46,z],stone,run/6,up/6)
  }
 }
 // 孙中山纪念性轴线南段。中心山花、五个拱门与两侧对称翼楼单独构造。
 const crest=material('圆形校徽示意',1,(c,f,w,h)=>{
  const mid=w/2;f(0,0,w,h,'#b36950');c.translate(mid,mid);
  for(let [r,col] of [[254,'#315548'],[245,'#f8f3de'],[232,'#426456'],[226,'#fff9e5'],[149,'#315548'],[143,'#fff9e5']]){
   c.beginPath();c.arc(0,0,r,0,TAU);c.fillStyle=col;c.fill()
  }
  c.fillStyle='#255648';c.textAlign='center';c.textBaseline='middle';
  function letters(str,size,angle,dir){c.font='bold '+size+'px KaiTi,serif';[...str].forEach((a,i)=>{c.save();c.rotate((i/(str.length-1)-.5)*angle*RAD*dir);c.fillText(a,0,-186*dir);c.restore()})}
  letters('中山大学',64,126,1);letters('SUN YAT-SEN UNIVERSITY',23,166,-1);
  for(let j=0;j<7;j++){c.beginPath();c.ellipse((j-3)*26,-55+abs(j-3)*9,35,24,0,0,TAU);c.fill()}
  f(-9,-65,18,121,'#285640');c.font='bold 40px serif';c.fillText('1924',0,85)
 });
 function strip(a,b,c,d,m,u,v,col){
  const buf=bin(m),i=buf.p.length/3,color=C(col);
  for(const pt of [a,b,c,d])vertex(buf,absolute(...pt),color);
  buf.idx.push(i,i+1,i+2,i,i+2,i+3);buf.uv.push(0,u,1,u,1,v,0,v);
  if(buf.p.length>180000)out(buf)
 }
 yixian({strip,site,local,group,box,face,quad,tri,plane,cyl,beam,row,lamp,lawn,pitch,brick,trim,stone,tile,crest,paver,gray,dark,material});
 xiang({site,local,group,box,face,quad,tri,plane,cyl,tree,lamp,material,brick,stone,paver,blue,trim,pitch,white,gray,wallglass});

 // 南侧院落。这里的短边、长边与连楼均来自校园图的折线，而非均匀阵列。
 function halls(rectangles,kind){
  for(let [x1,z1,x2,z2,n] of rectangles){
   let w=(x2-x1)*S,d=(z2-z1)*S,y=.21;
   local((x1+x2)*S/2,(z1+z2)*S/2,w<d?90:0,y,()=>{
    let l=max(w,d),s=min(w,d);
    box(0,-.82,0,l+5.1,.91,s+7.5,paver);
    block(l,s,n,kind,false)
   })
  }
 }
 function court(x,z,w,d,y=.22){
  x*=S;z*=S;w*=S;d*=S;
  box(x,y-1,z,w,1,d,paver);
  for(let i of [-1,1])for(let j of [-1,1]){
   lawn(x+i*w*.21,z+j*d*.21,w*.34,d*.31,y+.2);
   if(d>19&&w>18)tree(x+i*w*.24,z+j*d*.22,6,y+.27);
  }
  if(w>28&&d>24){
   cyl(x,y+.029,z,min(w,d)*.127,.29,trim,36);
   cyl(x,y+.321,z,min(w,d)*.112,.04,pitch,36);tree(x,z,6.1,y+.38)
  }
 }
 site(638,870,-15,0,()=>{
  group('04 理学园');
  halls([[-142,20,-130,63,7],[-130,20,-73,31,8],[-120,31,-110,51,7],[-85,31,-73,52,8],[-130,51,-73,63,7],
  [-72.7,37,-38,46.8,5],[-72.7,53,-38,63,5]],'science');
  local(-32.5*S,50*S,-90,.21,()=>block(26*S,11*S,5,'science',false,true));
  court(-97.5,41,25,20);court(-55.35,49.9,34.7,6.2);court(-125,41,10,20);
  row(-115,70,0,-7.7,7,7.1);row(-222,36,10,0,12,8.4);
  group('05 工学园 · 西院');
  halls([[36,34,64,44,5],[36,53,75,63,5],[64,20,121.5,31.6,8],[64,31.6,75,52.8,8],[110,31.6,121.5,49.5,8],[75,39.5,110,49.5,8],[121.5,39.5,142,49.5,7]],'eng');
  local(30.5*S,48.5*S,90,.21,()=>block(29*S,11*S,5,'eng',false,true));
  court(50,48.5,28,9);court(92.5,35.6,35,8);
  row(55,70,0,-7,8,7.8);row(147,37,10,0,13,8.4)
 });
 group('06 工学园 · 东段');
 chain([[788,876],[837,851],[858,841]],11.8,[8,7],'eng');
 chain([[866,833],[852,805],[881,792]],11,[7,7],'eng');
 chain([[867,832],[905,813]],12.8,7,'eng');
 group('07 医学园 · 杏林方院');
 site(333,986,-15,0,()=>{
  halls([[31,-8,69,2.2,6],[31,2.2,41,24,6],[58.7,2.2,69,24,6],[31,24,99,39,7],[99,24,145,39,8],
  [106,-8,145,3,6],[106,3,116,24,6],[134.5,3,145,24,6]],'med');
  court(49.9,13.1,17.7,21.8);court(125.25,13.5,18.5,21);

  for(let s of [0,1])for(let j=0;j<10;j++){
   box(90+j*12.2,.36,-29+9*s,1.24,4.61,1.27,stone)
  }
  box(145,4.93,-24.45,114,.7,13,trim);
  box(145,5.63,-24.45,114,.19,13,0x708573);
  bar(14.6*S,33*S,34*S,10*S,14,'med');
  bar(-7.85*S,23.8*S,31*S,11*S,14,'med',53);
 });
 site(296,961,36,0,()=>{
  halls([[-20,-21,21,-11,6],[-20,-11,-10,9,6],[10,-11,21,9,6],[-20,9,21,20,6],[-20,-1,21,8,5]],'med');
  court(0,-6,20,10)
 });
 group('08 弧廊与讲学厅');
 makeRotunda({local,site,box,face,quad,plane,cyl,arch,brick,wallglass,stone,tile,trim,dark,white,paver});
 group('09 西教学楼与相山餐厅');
 chain([[387,848],[432,857],[475,838],[506,835],[521,825]],12.35,[5,6,6,5],'west',[4.7,6.4,8,9]);
 chain([[421,886],[441,875],[477,872],[503,864],[518,850]],12,[4,5,5,5],'west');
 chain([[526,820],[544,796]],10,4,'west',16);
 chain([[482,866],[478,844]],6.6,2,'west',3);
 chain([[559,851],[557,869],[570,877]],12,3,'west',.5);
 site(398,869,11,0,()=>block(26,17,2,'med',false));
 group('10 东教学楼与文教学区');
 chain([[694,646],[724,652],[743,684]],11.5,[5,5],'east',8.4);
 chain([[675,665],[711,671],[722.7,687],[719.6,707.6]],11.3,[5,5,4],'east',8.2);
 chain([[779,699],[759,712],[755.5,733],[734.8,729]],10.2,[4,4,4],'east',7.1);

 chain([[682,752],[693,754],[709,771],[732,775],[752,792],[761,810],[777,816]],9.5,[4,5,5,5,5,4],'east',[14,13,13,12,10,9]);
 chain([[728,756],[753,760],[780,791],[776,803]],9,[4,5,5],'east',[10,10,9]);
 chain([[793,678],[802,685]],8,2,'east',3);
 arena({site,local,group,box,face,quad,tri,plane,cyl,row,brick,stone,tile,paver,gray,dark,material,trim,arch,wallglass,pad,stair,white,crest,roof});
 group('13 东园宿舍与食堂');
 for(const [u,v,w,d,a,n] of east)site(u,v,a,0,()=>{pad(w*S+6,d*S+7);block(w*S,d*S,n,'living',false)});
 site(956.6,778.3,-26,.24,()=>{
  pad(83,51);block(75,39,3,'east');bar(-11,-22,46,8,3,'east',0,0,false)
 });
 site(1134,654.3,-49,.24,()=>{
  bar(0,-17.3,72,36,9,'dorm');bar(0,22.2,64,26,7,'med');
 });
 group('14 西园宿舍与食堂');
 for(const [u,v,w,d,a,n] of west)site(u,v,a,0,()=>{pad(w*S+6,d*S+6);block(w*S,d*S,n,'living',false)});
 site(171.4,804,-2,4.53,()=>bar(0,0,23,14,8,'dorm',90,0,false));
 site(235.6,939.2,-53,.23,()=>{pad(80,55);block(69,49,2,'west')});
 // 图上沿外缘的连接段按较低的裙楼推演，以保留高层间的院落。
 for(const [a,b] of [[[154.5,881.5],[172.5,904.1]],[[172.5,904.1],[186.5,921.7]],[[186.5,921.7],[207.2,936.4]]]){
  axis(a,b,L=>{local(0,0,0,4.52,()=>block(L,12.6,3,'west',false));for(let j=1;j<=4;j++)for(let t of [-1,1])box((j/5-.5)*L,0,t*4.8,.77,3.3,.77,stone)})
 }
 // 标准体育场的直道、弯道、白线和分区球场在局部坐标中绘制。
 const track=material('八道跑道与足球场',1,(c,f,w,h)=>{
  c.scale(w/104,h/190);c.translate(52,95);f(-52,-95,104,190,'#769757');
  function loop(r,fill,weight=0){
   c.beginPath();c.arc(0,-42.2,r,PI,TAU);c.arc(0,42.2,r,0,PI);c.closePath();
   if(weight){c.strokeStyle=fill;c.lineWidth=weight;c.stroke()}else{c.fillStyle=fill;c.fill()}
  }
  loop(47.5,'#dec49e');loop(46.8,'#bd5139');loop(36.5,'#619455');
  for(let i=0;i<=8;i++)loop(36.5+i*1.22,'#fff6ce',.105);
  for(let i=0;i<14;i++)f(-34,-52.5+i*7.5,68,7.5,i%2?'#5e9347':'#74a64e');
  c.strokeStyle='#f9f5d4';c.lineWidth=.23;
  c.strokeRect(-34,-52.5,68,105);f(-34,-.12,68,.24,'#fff8e1');
  const arc=(x,y,r,a=0,b=TAU)=>{c.beginPath();c.arc(x,y,r,a,b);c.stroke()};
  arc(0,0,9.15);arc(0,0,.28);
  for(let i=0;i<2;i++){
   c.strokeRect(-20.15,-52.5,40.3,16.5);c.strokeRect(-9.16,-52.5,18.32,5.5);arc(0,-41.5,9.15,.65,PI-.65);
   arc(0,-41.5,.21);c.strokeRect(-3.66,-54.3,7.32,1.8);
   for(let j=0;j<8;j++)f(36.5+1.22*j,41-j*2,1.22,.13,'#fff8e0');
   f(-46.4,-41,9.9,.2,'#fff8e1');c.rotate(PI)
  }
 },1024,2048);
 function stadium(u,v,a){
  site(u,v,a,.3,()=>{
   box(0,-1,0,105,.83,191,0x729b55);plane(0,.04,0,104,190,track,1,1);
   for(let s of [-1,1]){
    for(let x of [-3.66,3.66])box(x,0,s*52.5,.17,2.44,.17,white);
    box(0,2.44,s*52.5,7.5,.16,.17,white);
    for(let i=-1;i<=1;i++){
     let x=50*s,z=i*57;
     cyl(x,0,z,.29,22,0xa8b4b1,10,.16);
     for(let k=-3;k<=3;k++)for(let j=0;j<2;j++)box(x,21.7+j*.78,z+k*.74,.51,.72,.7,trim)
    }
   }
   grandstand({box,face,quad,cyl,stone,trim,white,dark,brick})
  })
 }
 group('15 东西田径场与球场');
 stadium(224.6,853.8,-8);stadium(843,751,-26);
 playfields({material,site,local,box,plane,cyl,face,quad,white,group});
  group('16 仙湖与济世桥');
 const water=material('水面',1,(c,f,w,h)=>{
  f(0,0,w,h,'#4e9d99');for(let i=0;i<2400;i++)f(rnd()*w,rnd()*h,rand(4,26),rand(1,3),pick(['#d3eee922','#0b5f6218','#32695425']))
 });water.roughness=.51;
 let ln=new T.CatmullRomCurve3(lake.map(([x,z])=>new T.Vector3(X(x),.19,Z(z))),true).getSpacedPoints(200).slice(0,-1);
 const outline=ln.map(p=>new T.Vector2(p.x,p.z));
 for(let ids of T.ShapeUtils.triangulateShape(outline,[])){
  const b=bin(water),n=b.p.length/3;
  for(let j of ids.reverse()){
   let p=ln[j];vertex(b,p.toArray(),C(white));b.uv.push(p.x/29,p.z/23)
  }
  b.idx.push(n,n+1,n+2)
 }
 makeLake({material,local,site,box,beam,face,quad,plane,tri,cyl,tree,ln,paver,stone,trim,dark,white,gray,brick,tile,X,Z,S});
 group('17 南门与校园小品');
 const motto=material('校训石',1,(c,f,w,h)=>{
  f(0,0,w,h,'#c5975f');for(let n=0;n<26000;n++)f(rnd()*w,rnd()*h,rand(1,7),rand(1,3),pick(['#9a513521','#ffdaac28']));
  c.font='bold 75px KaiTi,serif';c.textAlign='center';c.fillStyle='#812816';c.fillText('博学  审问  慎思  明辨  笃行',w/2,h*.63)
 },1024,256);
 site(521,905,-14,0,()=>{
  box(0,0,0,12.7,.22,1.7,0x8e7251);box(0,.2,0,11.8,3,.9,0xc5975f);
  face(0,.21,.47,11.8,2.97,motto,1,1)
 });
 // 乔木采用复用几何体，分块冠幅，冷色底部、暖色树梢与地面接触阴影。
 const exclude=[
  ...fields.map(([u,v,a,n,m,w,d])=>[u,v,n*w/S+4,m*d/S+4,a]),
  ...[...west,...east].map(([u,v,w,d,a])=>[u,v,w+3,d+4,a]),
  [743.4,706.9,26,36,11],[235,939,37,26,-53],[1131.2,654.3,40,40,-49],[745,772,28,24,9],
  [620,762,44,48,0],[565,653,52,59,-15],
  [610,778,59,59,0],[562,790,40,40,75],[539,840,28,99,18.5],
  [638,870,69,33,-15],[637,915,294,59,-15],[414,974,149,62,-15],[324,981,61,62,-15],[300,955,55,64,36],
  [459,851,124,39,-15],[409,852,48,20,12],[719,684,68,79,0],[751,762,42,106,-34],[702,759,59,26,31],[570,658,51,65,-15],[452,616,159,53,0],
  [838,750,55,97,-26],[853,833,174,44,-28],[225,851,53,93,-8],[208,913,106,35,35],[172,833,41,101,-5],[954,777,38,21,-27],
  [1025,745,128,46,-32],[1101,677,133,49,-44],[288,800,13,70,-5],[251,909,44,38,35],[217,797,42,34,0]
 ].map(([u,v,w,d,a])=>[u,v,w/2,d/2,cos(a*RAD),sin(a*RAD)]);
 const blocked=(x,z)=>exclude.some(([u,v,w,d,c,s])=>abs((x-u)*c+(z-v)*s)<w&&abs((z-v)*c-(x-u)*s)<d);
 function dist(p,x,z){
  let best=1e9;
  for(let i=1;i<p.length;i++){
   let [u,v]=p[i-1],[a,b]=p[i],dx=a-u,dz=b-v,t=clamp(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz));
   best=min(best,(x-u-dx*t)**2+(z-v-dz*t)**2)
  }return sqrt(best)
 }
 function poly(pts,x,z){
  let r=false;
  for(let i=0,j=pts.length-1;i<pts.length;j=i++){
   const [a,b]=pts[i],[c,d]=pts[j];
   if((b>z)!==(d>z)&&(x-a)<(c-a)*(z-b)/(d-b))r=!r
  }
  return r
 }
 const mask=()=>g.getImageData(0,0,canvas.width,canvas.height);
 let surface=mask();
 function green(u,v){
  const i=4*(floor((v-north)*M)*canvas.width+floor(u*M)),p=surface.data;
  return p[i+1]>p[i]+7&&p[i+1]>p[i+2]+14
 }
 const campusEdge=[[132,784],[202,752],[269,653],[419,550],[716,456],[796,524],[989,539],[1161,620],[1145,692],[993,800],[802,892],[613,951],[310,1048],[130,904]];
 for(let j=0;j<177;j++)for(let i=0;i<292;i++){
  let x=70+(i+rand(-.46,.46))*3.86,z=342+(j+rand(-.46,.46))*3.86;
  let h=hill(x,z),forest=h>5.7||wood.some(outline=>poly(outline,x,z));
  if(!forest&&rnd()>(poly(campusEdge,x,z)?.098:.075))continue;
  if(blocked(x,z)||!green(x,z)||dist(lake,x,z)<1.21||dist(roadMain,x,z)<9)continue;
  if((x>678&&x<774&&z<735&&z>640)||(x>698&&x<792&&z>720&&z<816&&abs(z-751-(x-701)*.66)<18))continue;
  let r=forest?rand(9.5,17.6):rand(7.1,12.1);
  planted.push([X(x),h,Z(z),r,forest?1.32:1.1])
 }
 for(let [pts,offset,inc,height] of [[roadMain,9.9,4.7,8.7],...belts.map(p=>[p,3.8,5,7.5]),...ring.map(p=>[p,4.6,5.2,7.7]),[river,12.8,5,8.2],[aux[2],3.7,4,7.3],[lake,5,6.3,5.4]]){
  let c=new T.CatmullRomCurve3(pts.map(([x,z])=>new T.Vector3(x,0,z)),pts===lake);
  let n=round(c.getLength()/inc);
  for(let j=0;j<n;j++){
   let t=j/n,q=c.getPointAt(t),v=c.getTangentAt(t);
   for(let s of [-1,1]){
    let x=q.x+v.z*offset*s,z=q.z-v.x*offset*s;
    if(!green(x,z)||abs(x-662)<26&&z>926&&z<970||blocked(x,z))continue;
    planted.push([X(x),hill(x,z),Z(z),height*rand(1.01,1.36),.98])
   }
  }
 }
 // 组团首层道路种植和滨水林荫
 for(let pts of sidewalks)for(let i=1;i<pts.length;i++){
  let [x,z]=pts[i-1],[u,v]=pts[i],l=hypot(u-x,v-z),count=floor(l/5);
  for(let j=0;j<count;j++)for(let s of [-1,1]){
   let p=(j+.1)/count,xx=lerp(x,u,p)+(z-v)/l*3.3*s,zz=lerp(z,v,p)+(u-x)/l*3.3*s;
   if(!green(xx,zz)||blocked(xx,zz)||dist(lake,xx,zz)<1.7||dist(bufferRoad,xx,zz)<3)continue;
   planted.push([X(xx),hill(xx,zz),Z(zz),rand(5,8.6),.93])
  }
 }
 for(let [x,z,a,n,h] of [[316,946,30,6,7],[365,954,-14,20,7],[248.5,822,82,11,8],[275,912,-41,6,9],[497,926,80,12,7],[709,720,-22,8,7],[943,792,-30,19,7],[951,753,-32,22,7],[878,797,-29,7,8],[185,830,80,9,7],[296,923,29,6,8],[332,894,18,7,8],[765,859,-20,11,7],[979,735,-28,13,7]])site(x,z,a,0,()=>row(0,0,10,0,n,h));
 detailStreets({g,M,north,surface,roadMain,southBelt,bufferRoad,sidewalks,aux,lake,hill,dist,blocked,group,site,box,cyl,quad,tri,plane,paver,planted});

 // 桥面与临水步行视线留空
 for(let i=planted.length-1;i>=0;i--){
  const [xx,,zz]=planted[i],x=xx/S+610,z=zz/S+778;
  const dx=x-561.6,dz=z-790,stX=(dx*.94832+dz*.3173)*S,stZ=(dz*.94832-dx*.3173)*S;
  if(planted[i][4]>1&&stZ>29&&stZ<210&&stX>-41&&stX<34){planted.splice(i,1);continue}
  if((Math.abs((x-638)*.966-(z-870)*.259)<11&&z>950&&z<995)||dist([[343,939],[364,917]],x,z)<2.5||dist([[381,889],[355,928]],x,z)<5||dist([[355,926],[316,899]],x,z)<3.6)planted.splice(i,1)
 }
 // 对早期显式行道树和新场地使用同一排除区。
 const clips=[[224.6,853.8,49,87,-8],[843,751,49,87,-26],...fields.map(([u,v,a,n,m,w,d])=>[u,v,n*w/S+2,m*d/S+2,a]),...[...west,...east].map(([u,v,w,d,a])=>[u,v,w+1,d+1,a]),[743.4,706.9,23,33,11],[414,979,36,32,-15],[235,939,33,24,-53],[958,778,36,21,-26],[574,654,39,50,-15],[312,797,13,33,-12]];
 const solids=clips.map(([u,v,w,d,a])=>[u,v,w/2,d/2,cos(a*RAD),sin(a*RAD)]);
 for(let j=planted.length-1;j>=0;j--){
  const p=planted[j],x=p[0]/S+610,z=p[2]/S+778;
  if(solids.some(([u,v,w,d,c,s])=>abs((x-u)*c+(z-v)*s)<w&&abs((z-v)*c-(x-u)*s)<d)||links.some(route=>dist(route,x,z)<1.68))planted.splice(j,1)
 }
 districts({material,site,axis,local,group,box,face,plane,cyl,arch,quad,tri,beam,tree,lamp,lawn,brick,stone,paver,tile,wallglass,trim,white,dark,gray,pitch,planted,S,hill});
 park({material,site,axis,local,group,box,face,plane,cyl,quad,tri,beam,tree,stone,paver,trim,white,dark,gray,pitch,hill});
 // 基于硬地和球场遮罩分配林冠与沿路成簇灌木。中轴和主要广场保留视线。
 for(const [x,z,a,n,m,w,d] of fields)site(x,z,a,0,()=>{
  for(const edge of [-1,1]){
   for(let i=0;i<Math.floor(n*w/7.6);i++){
    const px=(i+.5-Math.floor(n*w/7.6)/2)*7.6,pz=edge*(m*d/2+3.48);
    const [u,,v]=absolute(px,0,pz),U=u/S+610,V=v/S+778;
    if(blocked(U,V)||!green(U,V)||dist(bufferRoad,U,V)<4.3)continue;
    tree(px,pz,rand(5.6,8.7));tree(px+.8,pz+1.22,1.32,null,1.4)
   }
  }
 });
 const strips=[
  [192,779,0,23],[245,780,68,15],[274,877,40,10],[310,873,31,13],[378,894,2,14],
  [409,890,-9,14],[311,904,39,14],[327,928,28,7],[455,940,-15,9],[486,926,73,10],
  [515,910,-9,9],[578,891,-4,9],[726,881,-15,16],[819,814,-115,14],[893,785,-29,9],
  [882,777,-25,19],[946,761,-30,13],[991,786,-30,21],[1070,740,-40,16],[1078,674,-44,11],
  [721,646,17,18],[724,745,-36,11],[766,726,-42,8],[766,818,-15,9],[345,624,-28,16],
  [387,585,-7,22],[446,577,0,15],[555,623,0,11],[588,681,-20,9],[658,641,85,11],[186,920,35,9]
 ];
 for(const [u,v,a,n] of strips)site(u,v,a,0,()=>{
  for(let j=0;j<n;j++){
   const dx=(j-(n-1)/2)*7.17,dz=rand(-1.74,1.74),[px,,pz]=absolute(dx,0,dz),x=px/S+610,z=pz/S+778;
   if(!green(x,z)||blocked(x,z)||dist(lake,x,z)<2.25||dist(bufferRoad,x,z)<3.25||dist(roadMain,x,z)<8.2||dist(southBelt,x,z)<3.7)continue;
   tree(dx,dz,rand(6.3,10.6),null,.95);
   for(let k=0;k<5;k++)tree(dx+rand(-2.9,2.9),dz+rand(-1.45,1.45),rand(1,2.31),null,1.27);
  }
 });
 const verge=[[216,894,33,9],[183,882,41,7],[198,895,36,5],[265,867,75,13],[293,846,54,12],[371,895,17,14],[391,912,4,11],[475,925,76,6],[796,727,52,14],[796,803,33,11],[770,697,-35,4],[748,761,31,6],[693,703,-33,8],[1005,740,-27,14],[1041,718,-38,6],[976,779,-25,16],[1105,681,-43,12],[940,768,-25,12],[885,762,-14,18],[839,693,8,8],[819,710,-26,9],[443,883,-14,12],[512,910,-13,10],[322,860,30,7],[361,869,28,9],[521,623,-14,8],[444,635,0,18],[422,945,-15,12]];
 for(const [u,v,a,n] of verge)site(u,v,a,0,()=>{
  for(let j=0;j<n;j++){
   let x=(j-(n-1)*.5)*6.8,z=rand(-1.7,1.7),[U,,V]=absolute(x,0,z);
   let px=610+U/S,pz=778+V/S;
   if(solids.some(([a,b,w,d,c,s])=>abs((px-a)*c+(pz-b)*s)<w&&abs((pz-b)*c-(px-a)*s)<d)||dist(bufferRoad,px,pz)<3.3||dist(roadMain,px,pz)<8||dist(lake,px,pz)<1.9||links.some(route=>dist(route,px,pz)<2.7))continue;
   if(!green(px,pz))continue;
   tree(x,z,rand(6.3,10.4),null,1.13);
   for(let k=0;k<3;k++)tree(x+rand(-2.6,2.6),z+rand(-1,1),rand(.95,1.91),null,1.4);
  }
 });
 surface=null;
 const shade=document.createElement('canvas');shade.width=shade.height=64;
 const sx=shade.getContext('2d'),gradient=sx.createRadialGradient(32,32,0,32,32,32);
 gradient.addColorStop(0,'#0c2d29b3');gradient.addColorStop(.58,'#142a235c');gradient.addColorStop(1,'#1f312100');sx.fillStyle=gradient;sx.fillRect(0,0,64,64);
 for(let [u,v,r1,r2,a] of exclude){
  g.save();g.translate(u,v);g.rotate(a*RAD);g.globalAlpha=.31;g.drawImage(shade,-r1*.79,-r2*.84,r1*1.58,r2*1.68);g.restore()
 }
 // 最终过滤含后增林带在内的树位，保证球场、跑道和楼间通道净空。
 const sports=solids.slice(0,fields.length+2);
 for(let j=planted.length-1;j>=0;j--){
  const p=planted[j],x=p[0]/S+610,z=p[2]/S+778;
  if(sports.some(([u,v,w,d,c,s])=>abs((x-u)*c+(z-v)*s)<w&&abs((z-v)*c-(x-u)*s)<d)||links.some(route=>dist(route,x,z)<1.52))planted.splice(j,1)
 }

 // 逐一复核后补的树；道路边的树只允许栽到道牙以外。
 for(let j=planted.length-1;j>=0;j--){
  const [px,,pz]=planted[j],u=610+px/S,v=778+pz/S;
  const a=((u-638)*.965926-(v-870)*.258819)*S,b=((u-638)*.258819+(v-870)*.965926)*S;
  if((abs(a)<65&&b>165&&b<205)||streetDistance(u,v)<.74||solids.some(([x,z,w,d,c,s])=>abs((u-x)*c+(v-z)*s)<w&&abs((v-z)*c-(u-x)*s)<d)) planted.splice(j,1)
 }
 southFront({site,local,group,box,quad,tri,plane,face,brick,stone,tile,trim,paver,planted,tree,streetDistance});
 for(let [x,y,z,h,k] of planted){
  const r=h*k*.31;g.drawImage(shade,610+x/S-r,778+z/S-r,r*2,r*2)
 }
 const grove=createGrove(T,planted);
 for(let b of meshes.values())out(b);
 const palms=sectors.get('18 校园林木');
 if(palms){palms.name='中轴枣椰';grove.add(palms)}
 campus.add(grove);
 campus.userData={design:'基于公开校园图和实景图的外观推演，位置和尺度为近似值',trees:planted.length};
 return {campus,hill,planted,materials:mats};
}
