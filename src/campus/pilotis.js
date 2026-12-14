import {east,west} from './plan.js';
// 在对应宿舍的局部坐标系中建模，建筑中心十字通道保持无障碍。
// 车位与框架均为推演。每栋靠近中间的一格专供漫步模式试停。
export const homes=[...east,...west].map(([u,v,w,d,a],i)=>({
 name:(i<7?'东园':'西园')+(1+i%7)+'栋', u,v,w:w*2.25,d:d*2.25,a
}));
export function homePoint(h,x,z){
 const a=h.a*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
 return [h.u+(c*x-s*z)/2.25,h.v+(s*x+c*z)/2.25]
}
export const parking=[3.6,5.92];
export function bicycle(q,col,id=0){
 const tyre=0x202a2f,rim=0xacb6b4,hub=0x77898e;
 const add=(p,v)=>p.map((x,i)=>x+v[i]),mul=(p,t)=>p.map(x=>x*t);
 function rod(a,b,r,m,n=4){
  let d=b.map((v,i)=>v-a[i]),u=Math.abs(d[0])<.001?[1,0,0]:[-d[2],0,d[0]];
  if(Math.hypot(...u)<.001)u=[0,1,0];
  u=mul(u,1/Math.hypot(...u));d=mul(d,1/Math.hypot(...d));
  const v=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]];
  const rim=i=>add(mul(u,r*Math.cos(i*2*Math.PI/n)),mul(v,r*Math.sin(i*2*Math.PI/n)));
  let v0=rim(0);
  for(let i=1;i<=n;i++){
   const v1=rim(i);q(add(a,v0),add(b,v0),add(b,v1),add(a,v1),m);v0=v1
  }
 }
 for(const s of [-1,1]){
  const z=s*.52,pt=(i,r,x=0)=>[x,.34+r*Math.sin(i*Math.PI/10),z+r*Math.cos(i*Math.PI/10)];
  for(let i=0;i<20;i++){
   q(pt(i,.337,-.022),pt(i,.337,.022),pt(i+1,.337,.022),pt(i+1,.337,-.022),tyre);
   q(pt(i,.337),pt(i,.305),pt(i+1,.305),pt(i+1,.337),tyre);
   q(pt(i,.305),pt(i,.293),pt(i+1,.293),pt(i+1,.305),rim);
   if(i%2===0)q(pt(i,.297),pt(i+.09,.297),[0,.345,z],[0,.335,z],hub);
  }
  rod([-.053,.34,z],[.053,.34,z],.039,hub);
 }
 const bb=[0,.306,-.099],seat=[0,.774,-.235],fork=[0,.701,.372],back=[0,.34,-.52],head=[0,.864,.342];
 for(const [a,b,r] of [[bb,seat,.026],[bb,fork,.033],[seat,back,.015],[bb,back,.019],[fork,head,.033],[fork,[0,.34,.52],.022],[id%2?seat:[0,.5,-.15],head,.021]])rod(a,b,r,col,5);
 rod(seat,[0,.89,-.26],.02,rim);rod([0,.907,-.36],[0,.907,-.139],.073,tyre,6);
 rod(head,[0,1.045,.348],.023,hub);rod([-.29,1.045,.35],[.29,1.045,.35],.016,rim);
 for(const s of [-1,1]){
  rod([s*.18,1.045,.35],[s*.297,1.062,.303],.025,tyre);
  rod([0,.306,-.099],[s*.078,.304+.123*s,-.099],.014,hub);
  rod([s*.078,.304+.123*s,-.099],[s*.165,.304+.123*s,-.099],.023,tyre)
 }
 rod([-.01,.28,-.17],[-.14,0,-.29],.014,tyre);
 if(id%3!==1){
  for(let i=0;i<2;i++){
   let y=.78+i*.18;
   for(let s of [-1,1]){
    rod([s*.17,y,.42],[s*.17,y,.694],.012,tyre);
    rod([-.17,y,.555+s*.136],[.17,y,.555+s*.136],.012,tyre);
    for(let j=0;j<=3;j++)if(!i)rod([s*.17,y,.42+.091*j],[s*.17,y+.18,.42+.091*j],.009,tyre,3);
   }
  }
 }
}
export function buildPilotis(ctx){
 const {box,face,local,plane,material,stone,paver,wallglass,quad,brick,trim,white,dark}=ctx;
 const concrete=material('架空层磨石地面',4,(c,f,w,h)=>{
  f(0,0,w,h,'#adafa6');let t=677;
  for(let j=0;j<7900;j++){t=(Math.imul(t,1664525)+1013904223)>>>0;f((t&65535)/65536*w,(t>>>16)/65536*h,1+j%3,1+j%2,j%2?'#51514924':'#ffffff40')}
  for(let i=0;i<4;i++){f(0,i*h/4,w,1,'#686c6670');f(i*w/4,0,1,h,'#686c6670')}
 });
 const shade=material('柱脚和车轮接触阴影',1,()=>{},128);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
 const c=canvas.getContext('2d'),f=c.createRadialGradient(64,64,0,64,64,64);
 f.addColorStop(0,'rgba(20,28,29,.52)');f.addColorStop(.45,'rgba(30,37,37,.23)');f.addColorStop(1,'rgba(40,43,43,0)');
 c.fillStyle=f;c.fillRect(0,0,128,128);shade.map.image=canvas;shade.map.needsUpdate=true;shade.transparent=true;shade.depthWrite=false;
 const park=material('单车停车导视',1,(c,f,w,h)=>{
  f(0,0,w,h,'#1b5d56');c.fillStyle='#fffbea';c.textAlign='center';c.font='bold 61px Microsoft YaHei';c.fillText('P   自行车停放区',384,86);
  c.font='27px Arial';c.fillText('B I C Y C L E     P A R K I N G',384,135)
 },768,172);
 let k=0;
 return (w,d,base)=>{
  const h=base-.16,n=2*Math.round(w/14)+1,step=(w-1.6)/n,Z=d/2-.47,steel=0x657278;
  const colors=[0x395968,0xefb33c,0x7ba6a0,0x9f4744,0x385756,0xe6e6d9,0x3caaba,0x647a9b];
  box(0,h-.21,0,w+.32,.246,d+2.72,0xd5d1c5);
  plane(0,.195,0,w+.85,d+2.77,concrete);
  for(let i=0;i<=n;i++){
   let x=(i-n/2)*step;
   box(x,h-.57,0,.44,.38,d+2.36,0xcac7bc);
   for(let z of [-Z,-3.26,3.26,Z]){
    let edge=Math.abs(z)>5;
    plane(x,.201,z,2.55,2.55,shade,1,1)
    box(x,.12,z,.68,h-.47,.72,edge?stone:0xd8d5c9,white,.81);
    box(x,.17,z,.754,.53,.787,0x88887f);
    box(x,.696,z,.774,.063,.806,0xcec7b5);
    box(x,h-.72,z,.86,.29,.89,0xb9b7ae)
   }
   if(i===n)continue;
   for(let z of [0,6.17,-6.17]){
    box(x+step/2,h-.36,z,1.4,.14,.28,steel);box(x+step/2,h-.396,z,1.33,.048,.214,0xfff9db)
   }
  }
  for(let s of [-1,1]){
   for(let z of [3.26,Z])box(0,h-.59,s*z,w+.18,.42,.48,0xcac5b9);
   box(0,h-.66,s*(Z+.74),w+.41,.61,1.9,stone);
   box(0,h-.16,s*(Z+.76),w+.47,.17,1.97,trim);
   for(let z of [2.16,2.42])box(0,h-.71,z*s,w-.48,.097,.107,z===2.16?0x9e4c43:0x969e98);
   plane(0,.208,s*2.14,w-.2,.08,0xe7dfc8);
   plane(s*2.07,.207,0,.08,d+.9,0xe7dfc8);
   local(0,0,s>0?0:180,0,()=>{
    box(8.22,2.74,3.26,3.66,.814,.125,steel);
    face(8.22,2.75,3.332,3.64,.793,park,1,1);face(8.22,2.75,3.188,3.64,.793,park,-1,1);
    for(let x of [6.7,9.7])box(x,3.51,3.26,.039,.53,.04,steel)
   })
  }
  // 仅在一侧布置小型门厅，通道沿两条中线贯通。
  const ex=-w*.253,ez=-(Z+3.26)/2;
  box(ex,.16,ez,9.44,3.93,Z-3.27,stone);
  box(ex,.21,-3.23,8.57,3.31,.32,dark);
  face(ex,.36,-3.024,8.41,2.96,wallglass,1,.25,0xb3b6ad);
  for(let j=-3;j<=3;j++)box(ex+j*1.36,.27,-2.99,.081,3.2,.13,0x343f3f);
  for(let s of [-1,1])box(ex+s*.16,1.07,-2.87,.032,.44,.052,trim);
  box(ex,3.48,-2.94,9.39,.26,.99,0x626965);
  for(let [sign,side] of [[1,1],[-1,1],[1,-1]]){
   const n=Math.min(19,Math.floor((w/2-5.8)/.89));
   local(0,side*parking[1],0,.203,()=>{
    plane(sign*(3.6+(n-1)*.445),.001,0,.89*n,2.22,sign>0&&side===1?0x879990:0x989e95);
    for(let f of [-1,1])plane(sign*(3.6+(n-1)*.445),.007,f*1.098,.89*n,.058,0xeeeacd);
    for(let i=0;i<=n;i++){
     const x=sign*(parking[0]+i*.89);
     plane(x-sign*.445,.007,0,.042,2.21,0xebe6cc);
     if(i===n)break;
     for(let s of [-1,1]){
       box(x+s*.111,.013,.33,.025,.245,.029,0x697472);box(x+s*.111,.013,.89,.025,.245,.029,0x697472);
       box(x+s*.111,.258,.61,.025,.03,.591,0x87928e);
     }
     if(i===0&&sign===1&&side===1){
      for(const a of [-1,1])plane(x+.39*a,.014,0,.07,2.21,0xffc14a);
      continue
     }
     k++;if((k*7+Math.floor(k/7))%5>1||i>12&&k%3)continue;
     plane(x,.014,0,.82,2.23,shade,1,1);
     for(let s of [-1,1])plane(x,.015,s*.52,.39,.74,shade,1,1);
     local(x,.096*Math.sin(k),7*Math.sin(k*7),.013,()=>bicycle(quad,colors[(k*13+Math.floor(k/4))%colors.length],k))
    }
   })
  }
 }
}
