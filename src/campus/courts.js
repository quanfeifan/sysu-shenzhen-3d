import {fields} from './plan.js';
// 两套球场图案，三种配色。每组只需要一块地坪，篮架、网柱、场灯用实体几何。
export function playfields({material,local,site,box,plane,cyl,face,quad,white,group}){
 const steel=0x32504a,al=0x95a6a3,blue=0x286b9a;
 const net=material('菱形包塑围网',2,()=>{},512);
 const sheet=net.map.image.cloneNode(false),p=sheet.getContext('2d');
 p.strokeStyle='#2a4844';p.lineWidth=1.45;
 for(let x=-512;x<=1024;x+=32){
  p.beginPath();p.moveTo(x-512,0);p.lineTo(x,512);p.lineTo(x+512,0);p.stroke()
 }
 net.map.image=sheet;net.map.needsUpdate=true;net.alphaTest=.38;
 const resin=type=>material(type==='tennis'?'蓝色网球场':type==='basket'?'西园红绿篮球场':type==='dong'?'东园篮球场':'硬地球场',1,(c,f,w,h)=>{
  const tennis=type==='tennis',red=type==='basket',dong=type==='dong',A=tennis?16:17.5,B=tennis?32:31,edge=red?'#92a189':dong?'#738f7e':'#548179';
  c.scale(w/A,h/B);c.translate(A/2,B/2);
  f(-A/2,-B/2,A,B,edge);const col='#f3efda';c.lineWidth=.091;c.strokeStyle=col;c.lineJoin='round';
  function arc(x,y,r,a=0,b=2*Math.PI){c.beginPath();c.arc(x,y,r,a,b);c.stroke()}
  function rect(x,z,a,b){c.strokeRect(x,z,a,b)}
  if(tennis){
   f(-5.485,-11.885,10.97,23.77,'#4a7398');rect(-5.485,-11.885,10.97,23.77);rect(-4.115,-11.885,8.23,23.77);
   rect(-4.115,-6.4,8.23,12.8);f(-.04,-6.4,.08,12.8,col);
   for(const s of [-1,1])f(-.04,s*11.78,.08,.19,col)
  }else{
   f(-7.5,-14,15,28,red?'#798c79':dong?'#638c7a':'#3b8e9b');rect(-7.5,-14,15,28);f(-7.5,-.05,15,.1,col);arc(0,0,1.8);
   for(let j=0;j<2;j++){
    f(-2.45,-13.95,4.9,5.75,red?'#ba5848':dong?'#b76050':'#ce8153');rect(-2.45,-14,4.9,5.8);
    arc(0,-8.2,1.8);arc(0,-12.42,1.25,0,Math.PI);arc(0,-12.42,6.75,.212,Math.PI-.212);
    for(let s of [-1,1]){f(s*6.6-.05,-14,.1,3.06,col);for(let k=0;k<4;k++)f(s*2.57-.12,-12.35+k*.89,.24,.069,col)}
    c.rotate(Math.PI)
   }
  }
 },768,1280);
 const paint={basket:resin('basket'),tennis:resin('tennis'),east:resin('east'),dong:resin('dong')};
 function hoop(d){
  const z=Math.min(d/2-.43,15.1),rim=d*12.42/31,back=rim+.4;
  box(0,.31,z,1.26,.32,1.02,blue);box(0,.45,z,.32,3.22,.35,blue);
  box(0,.45,z,.44,1.58,.46,0x215879);
  box(0,3.57,(z+back)/2,.16,.19,z-back+.16,blue);
  for(const side of [-1,1])quad([side*.11,2.37,z],[side*.11,2.55,z],[side*.11,3.66,back+.11],[side*.11,3.48,back+.11],blue);
  for(const a of [1.79,.60]){
   const b=a>1?1.08:.45,y=a>1?3.23:3.36;
   for(const s of [-1,1])box(s*a/2,y,back,.055,b,.055,white);
   for(const h of [y,y+b])box(0,h,back,a+.05,.05,.055,white)
  }
  for(let j=0;j<16;j++){
   const point=(i,y,r)=>[r*Math.cos(i*Math.PI/8),y,rim+r*Math.sin(i*Math.PI/8)];
   quad(point(j,3.365,.227),point(j+1,3.365,.227),point(j+1,3.41,.227),point(j,3.41,.227),0xe05b25);
   if(j%2)quad(point(j,3.36,.22),point(j+.24,3.36,.22),point(j+.85,2.99,.15),point(j+.61,2.99,.15),white);
  }
  box(0,3.36,rim+.32,.18,.04,.19,0xd7461f)
 }
 function fence(L){
  const n=Math.ceil(L/3.7);
  for(let i=0;i<=n;i++){
   const x=L*(i/n-.5);box(x,.18,0,.097,4.11,.097,steel);
   if(i===n||i===Math.floor(n/2))continue;
   const mid=x+L/n/2;
   for(let h of [.37,1.64,4.2])box(mid,h,0,L/n,.066,.074,steel);
   face(mid,.4,0,L/n,3.79,net,L/n/2,1.9)
  }
 }
 group('20 球场设施与围网');
 for(let [x,z,a,n,m,w,d,type] of fields)site(x,z,a,0,()=>{
  const W=n*w,D=m*d;
  box(0,-.31,0,W+.99,.62,D+.99,0xc2bcb0);plane(0,.34,0,W,D,paint[type],n,m);
  for(let s of [-1,1]){
   local(0,s*(D/2+.25),0,0,()=>fence(W+.5));
   local(s*(W/2+.25),0,90,0,()=>fence(D+.5));
   for(let j=0;j<m;j++)for(let i of [-1,1]){
    const X=s*(W/2+.47),Z=(j-(m-1)/2)*d+i*d*.27;
    cyl(X,0,Z,.157,9.1,steel,7,.073);box(X,8.99,Z,.14,.16,1.6,al);
    for(let k of [-1,1]){box(X-.22*s,9,Z+k*.54,.65,.18,.45,steel);box(X-.22*s,8.95,Z+k*.54,.58,.062,.41,0xfff5df)}
   }
  }
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)local((i-(n-1)/2)*w,(j-(m-1)/2)*d,0,0,()=>{
   if(type!=='tennis'){hoop(d);local(0,0,180,0,()=>hoop(d))}
   else {
    for(let s of [-1,1])cyl(s*6.14,.32,0,.056,1.13,steel,8);
    face(0,.35,0,12.28,1.02,net,10,1);box(0,1.36,0,12.29,.072,.041,white)
   }
  })
 })
}
