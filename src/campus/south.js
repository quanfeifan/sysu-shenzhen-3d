import {plaza} from './network.js';
// 局部坐标原点在逸仙楼，x 向东，z 向公常路。校图上 2/3/4 号出入口之间的
// 校界折线经现有模型的两条路缘约束，非测绘点。靠门三段与校名墙共线，远端为推定。
export const rails=[
 [[-47.83,179],[-58.5,179],[-84.6,179],[-144,181],[-217,181],[-258,185],[-318,194],[-347,195.5],[-357,191],[-359,188.5]],
 [[47.83,179],[58.5,179],[84.6,179],[147,180.8],[192,180],[230,177.4],[262,173],[335,161],[407,147.6],[450,139],[458,135],[460.4,131.7]]
];
// 除校名墙外各段使用独立的整跨数量，折角处只保留一个柱心。
export function bays(path){
 const points=[];
 for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],dx=path[i][0]-x,dz=path[i][1]-z;
  const count=i===1?3:i===2?6:Math.max(1,Math.round(Math.hypot(dx,dz)/4.5));
  for(let j=0;j<count;j++)points.push([x+j*dx/count,z+j*dz/count,i,j===0])
 }
 points.push([...path.at(-1),path.length,true]);return points
}
// 路中心线、边石、步行测试及对照页共用这组截面。
export function walkPoint(chain,i,dist=6.475,y=.15){
 const [x,z]=chain[i],r=Math.abs(x),end=chain.length-1;
 const off=Math.max(0,Math.min(1,(r-58.5)/15));
 const t=i>end-4?(i-end+4)/4:0;
 return [x,y+(y>0&&i===0&&dist<=8.46?.171:0),z+dist+off*.47+t*t*5.5]
}
export function walkLine(path){
 const chain=bays(path).filter(p=>p[2]>1);
 const pts=chain.map((p,i)=>walkPoint(chain,i));
 pts.push([chain[0][0]<0?-365.4:466.7,.05,pts.at(-1)[2]]);
 return pts
}
export function borderPlan(){
 return rails.map(path=>[[Math.sign(path[0][0])*32.85,179],...path].map(([x,z])=>plaza(x,z)))
}
export function alongSouth(u,v){
 const x=((u-638)*.965926-(v-870)*.258819)*2.25,z=((u-638)*.258819+(v-870)*.965926)*2.25;
 if(x<-365||x>467||z<120||z>211)return false;
 const path=rails[+(x>0)],i=path.findIndex(p=>Math.abs(p[0])>=Math.abs(x));
 if(i<0)return false;
 if(i===0)return z>172&&z<197;
 const [a,b]=path[i-1],[c,d]=path[i],w=b+(d-b)*(x-a)/(c-a);
 return z>w-2&&z<w+11.85
}
export function southFront({site,local,group,box,quad,tri,plane,face,brick,stone,tile,trim,paver,planted,tree,streetDistance}){
 const {sin,cos,PI,abs,round,atan2,hypot}=Math;
 const jade=0x25554c,deep=0x183c38,metal=0x1f3432,cap=0xd8cdb5,dress=0xe5dbca;
 let state=712795;
 const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
 const angle=(a,b)=>atan2(b[1]-a[1],b[0]-a[0])*180/PI;
 const c=cos(PI/12),s=sin(PI/12);
 // 清除旧版穿进栏杆、柱身及沿墙步道的树干。别处的行道树不动。
 for(let i=planted.length-1;i>=0;i--){
   const dx=planted[i][0]-63,dz=planted[i][2]-207,x=c*dx-s*dz,z=s*dx+c*dz;
   if(x< -365||x>467||z<121||z>211)continue;
   const path=rails[+(x>0)],xx=abs(x);
   let k=path.findIndex(p=>abs(p[0])>=xx);
   if(k===-1)k=path.length-1;
   if(k===0)continue;
   const [u,v]=path[k-1],w=v+(path[k][1]-v)*(x-u)/(path[k][0]-u);
   if(z>w-2.8&&z<w+11.1 || xx<91&&z>w-5&&z<196.7)planted.splice(i,1);
 }
 // 微微出挑的四坡瓦帽。坡面分开构造，拐角收脊。
 function roof(y,r,h,fine){
  box(0,y-.055,0,2*r,.075,2*r,deep);
  for(let i=0;i<4;i++)local(0,0,90*i,0,()=>{
    quad([-r,y,r],[r,y,r],[r*.18,y+h,r*.18],[-r*.18,y+h,r*.18],tile,.36,.23,0xe8fff1);
    if(fine)for(let j=-3;j<=3;j++){
      let x=j*r/4;
      quad([x-.026,y+.016,r+.026],[x+.026,y+.016,r+.026],[x*.19+.018,y+h+.012,r*.18],[x*.19-.018,y+h+.012,r*.18],jade)
    }
    quad([r-.042,y+.02,r+.024],[r+.024,y+.02,r-.042],[r*.18+.027,y+h+.02,r*.18-.025],[r*.18-.025,y+h+.02,r*.18+.027],0x477668);
  });
  box(0,y+h-.01,0,r*.43,.077,r*.43,jade)
 }
 function pier(y,width,h,feature,near){
  let w=width;
  box(0,-.17,0,w+.18,y+.31,w+.18,stone,0xcac4bb);
  box(0,y+.14,0,w+.09,.43,w+.09,stone,0xe4ddce);
  box(0,y+.57,0,w+.15,.095,w+.15,cap);
  box(0,y+.665,0,w,h-.99,w,brick,0xfff6eb,.7);
  box(0,y+h-.325,0,w+.05,.065,w+.05,0x864838);
  box(0,y+h-.26,0,w+.13,.11,w+.13,stone);
  box(0,y+h-.15,0,w+.25,.15,w+.25,dress);
  if(feature||near)roof(y+h+.042,w*.5+.16,near?.24:.19,near);
  else box(0,y+h,0,w+.23,.077,w+.23,jade);
 }
 function iron(W,y,tall,near){
  const top=y+tall,bot=y+.54;
  box(0,-.15,0,W,.15+y+.16,.55,stone,0xcbc2b6);
  box(0,y+.16,0,W,.305,.45,near?brick:stone,0xe8dcce);
  box(0,y+.465,0,W,.075,.57,cap);
  const n=round(W/.174),d=W/n;
  for(let k=0;k<n;k++){
   const x=-W/2+d*(k+.5);
   box(x,bot,0,.039,top-bot,.048,metal);
   if(near){
    box(x,top-.11,0,.066,.062,.063,0x43514a);
    for(let a of [0,1])tri([x-.034*(1-a),top,0-.034*a],[x+.034*(1-a),top,0+.034*a],[x,top+.115,0],metal)
   }
  }
  for(const h of [bot+.11,bot+.3,top-.38,top-.16])box(0,h,0,W,.052,.078,0x31413e);
  if(near){
   // 上沿的小环，曲面从两面均可见。
   for(let k=1;k<n;k++){
    const x=-W/2+d*k,pt=(a,r)=>[x+r*cos(a),top-.244+r*sin(a),.018];
    for(let j=0;j<10;j++){
      const a=j*PI/5,b=a+PI/5;
      quad(pt(a,.062),pt(b,.062),pt(b,.081),pt(a,.081),0x354440)
    }
   }
  }
 }
 function panel(W,y,h){
   box(0,-.18,0,W,y+.64,.62,stone);
   box(0,y+.46,0,W,.112,.71,trim);
   box(0,y+.572,0,W,h-.782,.5,brick);
   for(const k of [-1,1]){
    face(0,y+.79,.256*k,W-.98,h-1.28,0x793f34);
    face(0,y+.85,.264*k,W-1.11,h-1.4,brick,(W-1.11)/4,(h-1.4)/4,0xe7ded5);
    quad([-W/2,y+h-.14,k*.405],[W/2,y+h-.14,k*.405],[W/2,y+h+.04,0],[-W/2,y+h+.04,0],tile,W/3,.23)
   }
   box(0,y+h-.21,0,W,.08,.75,dress);
   box(0,y+h+.018,0,W,.082,.11,jade)
 }
 // 连续石板步道和靠墙草带，转弯处用同一截面，避免缝隙和重叠。
 function paving(points,side){
  let chain=points.filter(p=>p[2]>1);
  const end=chain.length-1;
  const slab=(a,b,c,d,...options)=>side>0?quad(a,b,c,d,...options):quad(b,a,d,c,...options);
  const pt=(i,dist,y)=>walkPoint(chain,i,dist,y);
  for(let i=0;i<end;i++){
   const [x,z]=chain[i],W=hypot(chain[i+1][0]-x,chain[i+1][1]-z);
   for(const [l,r,m,y] of [[4.49,4.71,0x9c9686,.167],[4.71,8.26,paver,.15],[8.26,8.46,0xa79f90,.166]]){
    slab(pt(i,r,y),pt(i+1,r,y),pt(i+1,l,y),pt(i,l,y),m,W/7,(r-l)/7);
    if(m!==paver)quad(pt(i,r,-.09),pt(i+1,r,-.09),pt(i+1,r,y),pt(i,r,y),0xa79e90)
   }
   let a=pt(i,4.7,.155),b=pt(i,8.25,.155);
   slab(b,[b[0]+side*.034,b[1],b[2]],[a[0]+side*.034,a[1],a[2]],a,0x9b978e);
   const sign=side, mid=abs(x+chain[i+1][0])/2;
   // 沿街绿篱为模型推断。门前保持视线通透，清出两端斜收的路口。
   if(i<end-2){
    const angle=atan2((chain[i+1][1]-z)*sign,(chain[i+1][0]-x)*sign);
    local((x+chain[i+1][0])/2,(z+chain[i+1][1])/2,angle*180/PI,0,()=>{
     const n=Math.ceil(W/.89);
     for(let j=0;j<n;j++){
      const u=W*((j+.5)/n-.5);
      tree(u,1.14+rand()*.33,.86+rand()*.32,-.21,1.44);
      if((j+i)%2===0)tree(u+.13,2+rand()*.21,.64+rand()*.31,-.224,1.58)
     }
     if(mid<91){
      box(0,.012,3.85,W,.12,.107,stone);
      box(sign*W/2,.012,2.13,.087,.12,3.48,stone);
      if(i===0)box(-sign*W/2,.012,2.13,.087,.12,3.48,stone)
     }
     if(i%3===1)tree(0,-4.47,6.7+rand()*1.5,0,.98);
     // 公常路一侧仅在放得下树池的区段补植。避开旧行道树与铺装。
     if(i%3===2 && mid>94){
      const dx=(x+chain[i+1][0])/2-10.65*sin(angle),dz=(z+chain[i+1][1])/2+10.65*cos(angle);
      const [u,v]=plaza(dx,dz),xx=2.25*(u-610),zz=2.25*(v-778);
      if(streetDistance(u,v)>1.86 && !planted.some(([a,,b])=>(a-xx)**2+(b-zz)**2<5.8**2)){
        tree(0,10.65,6.1+1.7*rand(),0,.97)
      }
     }
    })
   }
  }
  // 步道接到两端路口的步行区，端部以面层封边，保持过街方向通畅。
  const [x,z]=chain[end],u=side<0?-365.4:466.7;
  let a=pt(end,4.49,.15),b=pt(end,8.46,.15);
  const lo=[u,0.05,a[2]],hi=[u,0.05,b[2]];
  slab(b,hi,lo,a,paver,abs(u-x)/7,.567);
  for(const [n,m] of [[b,hi],[a,lo],[hi,lo]])quad([n[0],-.12,n[2]],[m[0],-.12,m[2]],m,n,0xa79e90)
 }
 group('29 南门至理工两翼 · 沿街围墙');
 site(638,870,-15,0,()=>{
  for(const path of rails){
   const points=bays(path),side=Math.sign(path[0][0]),end=points.length-1;
   for(let k=0;k<=end;k++){
    const [x,z,j,corner]=points[k],r=abs(x),a=points[Math.max(0,k-1)],b=points[Math.min(end,k+1)];
    const feature=corner||k===end||k%9===0;
    const y=r<58.49?.32:r<84.5?.105:.02,near=r<84.65;
    const h=r<58.49?3.47:r<84.61?3.22:feature?2.99:2.8;
    local(x,z,angle(a,b),0,()=>pier(y,feature?.78:near?.635:.54,h,feature,near));
    if(k===end)continue;
    const w=hypot(b[0]-x,b[1]-z),close=(r+abs(b[0]))/2<84.62;
    local((x+b[0])*.5,(z+b[1])*.5,angle(points[k],b),0,()=>{
      if(k===end-1 || k===9 || k===end-3 || (k>10&&corner&&j%2===0))panel(w,y,close?2.94:2.55);
      else iron(w,y,j===1?2.99:close?2.85:2.54,close)
    })
   }
   paving(points,side)
  }
 });
}
