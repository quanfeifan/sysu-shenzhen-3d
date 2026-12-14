import {path,basis,L,at} from './xiangEast.js';
import * as T from 'three';
const {cos,sin,atan2,PI}=Math;
let seed=707;
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const smooth=(lo,hi,x)=>{let u=Math.max(0,Math.min(1,(x-lo)/(hi-lo)));return u*u*(3-2*u)};
const w=s=>3.42+.64*(1-smooth(143,204,s))+2.02*smooth(730,782,s);
const unit=(f,x,y)=>[f.p.x+f.r.x*x,f.p.y+y,f.p.z+f.r.z*x];
const tan=f=>atan2(f.r.z,f.r.x)*180/Math.PI;
export function road({planted,group,quad,box,cyl,local,tree,material,brick,stone,paver,beam,hill,face}){
 group('20 相山东路与逸仙大道北段');
 const asp=material('路面',6,(c,f,w,h)=>{
  f(0,0,w,h,'#595e66');
  for(let i=0;i<80000;i++)f(random()*w,random()*h,2,2,random()<.48?'#23252820':'#afad9b25')
 });
 const turf=material('坡面草皮',4,(c,f,w,h)=>{
   f(0,0,w,h,'#708840');for(let j=0;j<40000;j++)f(random()*w,random()*h,2,6,['#8874354d','#1c502b58','#bdc8574b','#3e5d325a'][j%4])
 },384);
 const retain=material('护坡',3,(c,f,w,h)=>{
  f(0,0,w,h,'#817d6f');for(let k=0;k<8;k++)for(let j=0;j<=4;j++){let a=85+Math.floor(random()*35);f((j-.5*(k%2))*w/4,k*h/8,w/4-2,h/8-2,'rgb('+a+','+(a+3)+','+(a-3)+')')}
  for(let k=0;k<12000;k++)f(random()*w,random()*h,1,9,k%2?'#cbd1a936':'#24291d25')
 },256);
 const roadPts=Array.from({length:Math.floor(L)+1},(_,i)=>basis(i));
 function place(s,x,y,fn){let f=basis(s),v=unit(f,x,y);local(v[0],v[2],tan(f),v[1],fn)}
 const stripe=0xf2bb50,pale=0xece9d9;
 // 按路段分开顶部平台、山坡和环道。东教侧边是挡墙和步行带。
 function wall(s,k){return k>0?3.1*smooth(165,203,s)*(1-smooth(305,364,s))+4.4*smooth(535,569,s)*(1-smooth(687,721,s)):1.45*smooth(450,483,s)*(1-smooth(515,537,s))}
 function walk(s,k){return (s<156&&k<0)||s>707||(k<0&&s>393&&s<680)}
 function rail(s,k){return (k<0&&s>161&&s<382)||(k>0&&s>391&&s<501)}
 for(let i=0;i<L-1;i++){
  const a=roadPts[i],b=roadPts[i+1],width=w(i),width2=w(i+1);
  function band(x0,x1,h,m,h2=h,tint=0xffffff,u=1/4,v=(Math.abs(x1-x0)+Math.abs(h2-h))/4,shift=0,dy=0){
   quad(unit(a,x0,h),unit(b,x0+shift,h+dy),unit(b,x1+shift,h2+dy),unit(a,x1,h2),m,u,v,tint)
  }
  if(i<757||i>=774)band(-width,width,0,asp);
  if(i%6<3&&i>24&&(i<741||i>777)&&Math.abs(i-814)>4&&Math.abs(i-922)>4)band(-.064,.064,.012,stripe);
  for(const k of [-1,1]){
   const kw=width*k,D=(width2-width)*k;
   function rim(x0,x1,h,m,h2=h,tint=0xffffff,v,dy=0){
    band(kw+k*x0,kw+k*x1,h,m,h2,tint,.25,v,D,dy)
   }
   if(i>=751&&i<774)continue;
   rim(-.26,-.14,.013,stripe);
   rim(0,0,-1.1,0x95948c,.135);rim(0,.225,.135,i%3===0?0xb8b5a9:0xc2bfb3);
   if(i%2===0)place(i,kw+.115*k,.134,()=>box(0,0,0,.213,.004,.016,0x7c766a));
   const foot=walk(i,k),outside=foot?3.1:1.32;
   if(foot){
    rim(.225,.225,-1.5,0x878276,.124);
    rim(.225,3.1,.127,paver,.16,0xc4c8ca,.84);
    rim(3.1,3.1,.16,0x797770,-1.06);rim(.19,3.09,-.02,0x848275,-.06);
    if(i>720)rim(1.66,1.98,.157,0xbaa278);
   }
   rim(foot?3.09:.225,7.2,foot?.13:.11,turf,-.47,0xffffff,1.15);
   const h=wall(i,k);
   if(h>.04){
    let d=wall(i+1,k)-h;
    quad(unit(a,kw+k*(outside+.08),-.39),unit(b,kw+D+k*(outside+.08),-.39),unit(b,kw+D+k*(outside+.37),h+d),unit(a,kw+k*(outside+.37),h),retain,.25,1.18,0xefe7d6);
    rim(outside+.37,outside+.72,h,0xb9b5a4,h,0xffffff,.2,d);
    rim(outside+.72,outside+.72,h,0x58574b,-1.3,0xffffff,.75,d);
    rim(outside+.74,outside+6.8,h-.11,turf,-.6,0xffffff,1.5,d);
    if(i%2===0&&h>1.2)place(i,kw+k*(outside+.65),h-.19,()=>tree(0,0,.95+1.1*random(),0,1.16));
    if(h>1.55&&i%11===0)place(i,kw+k*(outside+.11),.18,()=>box(0,0,0,.071,h-.18,.045,0x595441));
   }
   if(rail(i,k)){
    for(const [x,z,h,y,c] of [[.65,.57,.5,.57,0x939ea1],[.57,.625,.57,.66,0xadb4b5],[.625,.57,.66,.74,0x89959a],[.57,.65,.74,.82,0xcbd0ca]])rim(x,z,h,c,y);
    if(i%4===0)place(i,kw+k*.696,.012,()=>{cyl(0,-.3,0,.077,1.14,0x838f91,10);box(-k*.134,.6,0,.025,.111,.05,0x626e73)})
   }
   if(i%21===8)place(i,kw-k*.55,.014,()=>{
    box(0,0,0,.36,.008,.56,0x545b5d);
    for(let j=-3;j<=3;j++)box(0,.008,j*.07,.26,.005,.036,0x232c31)
   })
  }
 }
 // 逸仙大道北段的丁字交叉口，横向主路向东延伸。
 let a=basis(761).p;
 const x=a.x,z=a.z,y=.503,d=.196;
 local(x,z,d*180/PI,y,()=>local(0,-5,0,0,()=>{
   box(51,-1.24,0,125,1.235,11.36,asp);
   for(let k=-3;k<=3;k++)box(16+k*.69,.027,.1,.35,.018,10.4,pale);
   box(0,-.64,9.75,24,.628,11.5,asp);
   for(let k of [-1,1]){
    const a=k===1?[4.88,15.59]:[-3.14,13.47],b=k===1?[2.05,5.68]:[-5.24,5.24],c=k===1?[12,5.68]:[-11.32,5.24];
    let edge=(t,off,h)=>[a[0]*(1-t)**2+2*b[0]*t*(1-t)+c[0]*t*t+k*off*Math.cos(t*1.57),h+.046*(1-t),a[1]*(1-t)**2+2*b[1]*t*(1-t)+c[1]*t*t+off*Math.sin(t*1.57)+off*(1-t)*k*.24];
    for(let j=0;j<20;j++){
      let t=j/20,e=(j+1)/20;
      quad(edge(t,0,-.35),edge(e,0,-.35),edge(e,0,.133),edge(t,0,.133),0xa59f94);
      quad(edge(t,0,.133),edge(e,0,.133),edge(e,3.07,.133),edge(t,3.07,.133),paver,.48,.8,0xc5c7c4);
      quad(edge(t,3.07,.133),edge(e,3.07,.133),edge(e,3.07,-.76),edge(t,3.07,-.76),0x878775);
      quad(edge(t,3.07,.112),edge(e,3.07,.112),edge(e,7.5,-.19),edge(t,7.5,-.19),turf,.5,1.2)
    }
   }
   box(0,-.9,-7.055,25,1.029,3.08,paver);
   box(0,-.427,-5.44,26,.44,.13,stripe);
   for(let j=19;j<114;j+=6)box(j,.024,0,3,.012,.13,stripe);
   for(let k of [-1,1]){
    box(61,.019,5.44*k,108,.012,.116,stripe);
    box(61,-1.45,6.99*k,100,1.568,2.66,paver);
   }
 }));
 for(let s of [735,806,922]){
  for(let i=-w(s)+.52;i<w(s)-.4;i+=.86)place(s,i,.025,()=>box(0,0,0,.445,.008,3.82,pale))
 }
 // 清除道路上的原模型树木，再按坡位、绿带、路口分别补种。
 for(let i=planted.length-1;i>=0;i--){
  const [x,,z]=planted[i]; if(x< -140||x>280||z< -426||z> -1)continue;
  if(roadPts.some((v,j)=>(v.p.x-x)**2+(v.p.z-z)**2<(w(j)+5.7)**2))planted.splice(i,1)
 }
 function plant(s,k,off,h,ratio){
   let [x,,z]=unit(basis(s),k*(w(s)+off),0);
   if(roadPts.some((a,j)=>Math.abs(s-j)>16&&(x-a.p.x)**2+(z-a.p.z)**2<(w(j)+2)**2))return;
   tree(x,z,h,null,ratio)
 }
 for(let k of [-1,1]){
  for(let s=21;s<L-3;s+=6+random()*4){
   if((k===-1&&s<159)||(s>726&&s<787))continue;
   if(k<0&&s>618&&s<689)continue;
   if(k<0&&s>362&&s<555&&random()>.48)continue;
   plant(s,k,3.8+random()*2,5+random()*4.6,.69+random()*.27);
   if(s>161&&s<715&&random()>.28)plant(s+1,k,7.7+random()*5,8+random()*6,.96);
  }
  for(let i=0;i<865;i++){
   const s=random()*(L-1);if(k<0&&s>619&&s<690)continue;if(s<160&&k<0||s>717&&s<789||walk(s,k)&&random()>.25)continue;
   let u=walk(s,k)?3.8:1.55;
   if(wall(s,k)<.35&&sin(.069*s+k)>.12)plant(s,k,u+random()*2,.55+random()*1.35,1.37)
  }
 }
 for(let s=27;s<L-9;s+=s<735?27:31){
   if(s>727&&s<775||s>879&&s<901)continue;
   const k=s<384||s>535&&s<739?1:-1;
   place(s,k*(w(s)+(s>735?.61:.82)),0,()=>{
    const h=s>720?8.1:5.74;
    cyl(0,-.58,0,.112,.91,0x596062,10);cyl(0,.32,0,.078,h-.32,0x737c7b,12,.048);
    for(let a of s>720?[-1,1]:[-k]){
      box(a*.53,h-.18,0,1.26,.076,.079,0x52616a);
      box(a*1.16,h-.18,0,.78,.092,.262,0x445056);
      box(a*1.16,h-.21,0,.62,.035,.212,0xffefd0);
    }
   })
 }
 // 行道树的三脚支撑
 for(let s=787;s<990;s+=8.2)for(let k of [-1,1]){
   if(Math.abs(s-922)<7||Math.abs(s-807)<6||k===-1&&s>845&&s<881)continue;
   place(s,k*(w(s)+.92),.14,()=>{
    box(0,.005,0,1.25,.02,1.29,0x4c4c40);tree(0,0,6+random()*1.5,0,.72);
    for(let a=0;a<360;a+=120)local(0,0,a,0,()=>{for(let j=0;j<16;j++)cyl(.78-.045*j,.13*j,0,.033,.148,0x4b4841,5)});
    cyl(0,1.98,0,.142,.112,0x34393b,9)
   })
 }
 // 示意导视，仅标注总图可确认的路名与楼名
 function sign(s,k,txt,sub,wide=1.22,height=1.73,blue=false){
  const mat=material('导视 '+txt,1,(c,f,W,H)=>{
   f(0,0,W,H,blue?'#1c5e9f':'#dddace');f(0,0,W,H*.085,blue?'#d2e7ed':'#154d46');
   c.textAlign='center';c.fillStyle=blue?'#ffffff':'#204440';
   c.font='bold '+(blue?316:Math.min(129,550/txt.length))+'px Microsoft YaHei,Arial';
   c.fillText(txt,320,blue?373:250);
   if(!blue){
    f(61,312,518,4,'#1f4949');c.font='38px Arial';c.fillText(sub,320,396);
    c.font='bold 40px Microsoft YaHei';c.fillText('中山大学   深圳校区',320,642);
    f(0,728,640,72,'#19544a')
   }else{c.font='bold 76px Microsoft YaHei';c.fillText('非机动车',320,567);f(46,641,548,6,'#f6fbfa')}
  },640,800);
  place(s,k*(w(s)+(s<140?2.29:1.24)),.12,()=>local(0,0,10*k,0,()=>{
   let y=blue?1.46:.16,D=wide/2,H=height;
   if(blue)cyl(0,-.19,0,.045,2.01,0x808786,10);
   else box(0,-.41,0,wide+.14,.63,.36,0x888780);
   box(0,y,0,wide,H,.16,0x375453);
   quad([D,y,-.084],[-D,y,-.084],[-D,y+H,-.084],[D,y+H,-.084],mat)
  }))
 }
 sign(94,-1,'图书馆','LIBRARY',1.48,1.92);
 sign(157,1,'相山东路','XIANGSHAN EAST RD',1.34,1.72);
 sign(533,-1,'东教学楼','EAST TEACHING BUILDING',1.34,1.78);
 sign(576,-1,'P','',.61,.74,true);
 sign(728,-1,'逸仙大道北','YIXIAN AVENUE N',1.46,1.72);
 sign(878,-1,'中山堂','ZHONGSHAN HALL',1.46,1.82);
 for(let i=0;i<185;i++){
   let s=random()*190+775;
   for(let k of [-1,1]){
    if(Math.abs(s-806)<4||Math.abs(s-922)<5||k<0&&s>842&&s<881)continue;
    let u=unit(basis(s),k*(w(s)+3.69+.41*random()),-.34);
    tree(u[0],u[2],1.1+random()*.61,u[1],1.28)
   }
 }
 for(let k of [-1,1]){
  for(let i=0;i<125;i++){
   const s=699+random()*50;
   let u=unit(basis(s),k*(w(s)+4+random()*4),-.31);
   tree(u[0],u[2],.82+random()*1.55,u[1],1.34);
  }
 }
 for(let i=0;i<137;i++){
  let s=20+random()*129;
  const p=unit(basis(s),-w(s)-3.41,-.17);tree(p[0],p[2],.67+.27*random(),p[1],1.22)
 }
}
