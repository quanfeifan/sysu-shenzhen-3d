import {alongSouth} from './south.js';
import {ring,belts,crossings} from './network.js';
// 与总图道路完全相同的三次曲线。按近似弧长等距取样，避免转弯处标线拉伸。
export function samples(points,step){
 const result=[];
 let d=0,from=points[0];
 for(let j=1;j<points.length;j++){
  const a=points[j-1],b=points[j],p=points[j-2]||a,q=points[j+1]||b;
  const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*3);
  for(let i=1;i<=n;i++){
   const t=i/n,s=1-t;
   const to=a.map((x,k)=>x*s*s*s+(3*x+(b[k]-p[k])*.5)*s*s*t+
     (3*b[k]+(x-q[k])*.5)*s*t*t+b[k]*t*t*t);
   const dx=to[0]-from[0],dz=to[1]-from[1],l=Math.hypot(dx,dz);
   if(l>0 && d<=l){
    result.push([from[0]+dx*d/l,from[1]+dz*d/l,Math.atan2(dz,dx)]);
    d+=step;
   }
   d-=l;from=to;
  }
 }
 return result;
}

export function detailStreets({g,M,north,surface,roadMain,southBelt,bufferRoad,sidewalks,aux,lake,planted,
 hill,dist,blocked,group,site,box,cyl,quad,tri,plane,paver}){
 const {abs,cos,sin,floor,PI,hypot}=Math;
 const paint='#f1ecda', metal=0x475354, concrete=0xb6ac97;
 let seed=1829;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function on(x,z,kind){
  const i=4*(floor((z-north)*M)*surface.width+floor(x*M)),p=surface.data;
  const r=p[i],c=p[i+1],b=p[i+2];
  if(kind==='road')return r===115&&c===121&&b===122;
  if(kind==='walk')return r===219&&c===212&&b===191;
  if(kind==='curb')return r===211&&c===205&&b===183;
  return c>r+7&&c>b+14;
 }
 function rect(x,z,w,d,color){
  g.fillStyle=color;g.fillRect(x-w/2,z-d/2,w,d);
 }
 // 平台上的灯杆底座埋入地面，挑臂朝向道路。
 function light(h,s){
  cyl(0,-.18,0,.26,.45,concrete,8,.22);
  cyl(0,.27,0,.147,.63,metal,8,.114);
  cyl(0,.9,0,.096,h-.9,metal,7,.059);
  cyl(0,h-.24,0,.101,.06,0xb6a078,7);
  box(0,h-.09,-s*.51,.082,.09,1.06,metal);
  box(0,h-.125,-s*1.08,.38,.14,.77,metal);
  box(0,h-.158,-s*1.08,.31,.037,.68,0xfff2c7);
 }
 function leaves(x,y,z,w,count,bloom){
  for(let i=0;i<count;i++){
   const a=random()*2*PI, r=w*random(), h=w*(.6+random()*.63);
   const u=x+r*cos(a),v=z+r*sin(a),rx=.124*sin(a),rz=.124*cos(a);
   const tint=[0x4b773d,0x6b9247,0x829f45,0x567d37,0x95ad54][floor(random()*5)];
   quad([x-rx,y,z+rz],[x+rx,y,z-rz],[u+rx*.54,y+h*.79,v-rz*.54],[u,y+h,v],tint,1,1,0xffffff,.52);
   if(bloom && i%3===0)
    tri([u-.075,y+h-.05,v],[u+.075,y+h-.05,v+.05],[u,y+h+.08,v-.04],i%2?0xf1b36a:0xc85046);
  }
 }
 function planter(x,y,z,w){
  box(x,y-.18,z,w,.53,1.24,concrete);
  box(x,y+.35,z,w+.08,.082,1.3,0xe6d9c2);
  box(x,y+.427,z,w-.29,.09,1.04,0x49632f);
  for(let i=-w/2+.28;i<w/2-.13;i+=.27)
   for(const s of [-1,1])leaves(x+i,y+.48,z+s*.25,.43,11,true);
 }
 group('19 林荫道与街景');
 g.save();
 // 分开处理人行铺装与车行道。已有硬化地、河面和路口使用原始蒙版。
 for(const route of sidewalks){
  const pts=samples(route,1.6);
  for(const [i,[x,z,a]] of pts.entries()){
   if(!on(x,z,'walk'))continue;
   const u=sin(a),v=cos(a);
   if(![-1,1].every(s=>on(x-s*u*1.76,z+s*v*1.76,'walk')))continue;
   g.save();g.translate(x,z);g.rotate(a);
   rect(0,0,.11,3.95,'#8b82784a');
   for(const s of [-1,1])rect(0,s*1.7,1.62,.24,'#b9aa92');
   if(i%5===0)rect(0,0,.24,3.95,'#b3a68f');
   g.restore();
  }
 }
 const junctions=[...crossings,...aux.flatMap(p=>[p[0],p.at(-1)])];
 const lamps=[];
 for(const [route,width] of [[roadMain,14],...[...ring,...belts].map(p=>[p,4.8]),...aux.map(p=>[p,2.9])]){
  const major=width===14,minor=width<4,pts=samples(route,.8);
  let lastCross=-100;
  for(let i=3;i<pts.length-3;i++){
   const [x,z,a]=pts[i],u=sin(a),v=cos(a),half=width/2;
   const at=(along,across)=>[x+along*v-across*u,z+along*u+across*v];
   if(x<132||x>1156||z<561||z>1066)continue;
   const near=junctions.some(([p,q])=>hypot(x-p,z-q)<(major?13:7));
   // 连续采样两个路肩，任一侧在交叉口、桥面或另一条路上便留空。
   const sides=[-1,1];
   if(near||!sides.every(s=>on(...at(0,s*(half-.48)),'road')&&on(...at(0,s*(half+.91)),'curb')))continue;
   g.save();g.translate(x,z);g.rotate(a);
   for(const s of sides){
    rect(0,s*(half-.23),.81,minor?.11:.15,minor?'#cac9bd':'#e5e1d3');
    rect(0,s*(half+.28),.78,.2,'#a5a298');
    if(major){
     if(i%5<3&&abs((x-638)*.966-(z-870)*.259)>35)for(const d of [3.02,4.95])rect(0,s*d,.8,.145,paint);
     rect(0,s*1.26,.82,.14,'#e5c786');
    }
    if(i%3===0)rect(0,s*(half+.94),.12,1.04,'#88887b66');
   }
   // 人行横道只布置在平直、两侧铺装连续的路段。
   if(!major&&!minor && i-lastCross>85 && abs(pts[i-3][2]-pts[i+3][2])<.11 &&
      sidewalks.some(route=>dist(route,x,z)<5) &&
      [-2,2].every(t=>sides.every(s=>on(...at(t,s*3.3),'curb')))){
    rect(0,0,2.1,4.35,'#73797a');
    for(let k=-5;k<=5;k++)rect(0,k*.39,1.72,.2,paint);
    for(const s of sides)rect(-s*1.51,s*1.11,.21,2.08,paint);
    lastCross=i;
   }
   if(!minor && i%41===11 && i-lastCross>6){
    for(const s of sides){
     const d=major?4:1.1;
     rect(-.24*s,s*d,1.24,.16,paint);
     g.fillStyle=paint;g.beginPath();g.moveTo(1.02*s,s*d);
     g.lineTo(.17*s,s*d-.37);g.lineTo(.17*s,s*d+.37);g.fill();
    }
   }
   g.restore();
   if(minor||i%3!==0)continue;
   for(const s of sides){
    const [px,pz]=at(0,s*(half+.66));
    if(abs(px-658)<36&&pz>920&&pz<980 || blocked(px,pz) || dist(lake,px,pz)<6)continue;
    if(hill(px,pz)>.005 || ![-2,2].every(t=>hill(px+u*t,pz-v*t)<.005))continue;
    if(i%18===0 && (!major||s===1) && !lamps.some(([a,b])=>hypot(a-px,b-pz)<9)){
     site(px,pz,a*180/PI,0,()=>light(major?8:6,s));
     lamps.push([px,pz]);
    }
    const [bx,bz]=at(0,s*(half+2.12));
    if(alongSouth(bx,bz)||i%12===0||!on(bx,bz,'green')||hill(bx,bz)>.01)continue;
    if(![-.9,.9].every(t=>on(...at(t,s*(half+2.12)),'green')))continue;
    site(bx,bz,a*180/PI,0,()=>{
     for(let j=-2;j<=2;j++)leaves(j*.45,-.075,(random()-.5)*.32,.48+random()*.27,9,false);
    });
   }
  }
 }
 g.restore();
 // 原按草地蒙版插入的行道树可能穿过后加的门前铺装。
 for(let i=(planted?.length||0)-1;i>=0;i--){
  const [x,,z]=planted[i],dx=x-63,dz=z-207;
  const u=dx*cos(PI/12)-dz*sin(PI/12),v=dx*sin(PI/12)+dz*cos(PI/12);
  if(abs(u)<58.5 && v>180 && v<197.45)planted.splice(i,1);
 }
 // 南门基座标高 0.32 m。花槽留在两侧，校名石正前方只做铺装与收边。
 site(638,870,-15,0,()=>{
  // 道路末端接石材减速带，留出平齐的行人过渡，不让沥青伸进草坪。
  for(const s of [-1,1])for(const z of [63,162]){
   box(63.77*s,-.18,z,8.49,.32,15.84,paver);
   plane(64.43*s,.15,z,6.52,10.64,0x878981);
   for(let k=-5;k<=5;k++)plane(64.3*s,.16,z+k*.92,4.21,.43,0xeae7d8);
   for(let k of [-1,1]){
    box(61.3*s,.1,z+6.42*k,3.64,.31,1.36,0xadaba0);box(61.3*s,.41,z+6.42*k,3.28,.47,1.07,0x597936)
   }
  }
  // 细车道反光线与过街条带贴合公常路，远景仍由地面贴图接续。
  for(let s of [-1,1]){
   for(let i=-8;i<=8;i++)plane(13.5*s,.034,212.5+i*1.8,6.53,.866,0xf2f0df);
   for(let side of [-1,1]){
    plane(60.7*s,.037,212.5+side*15.25,87,.17,0xf1ebd8)
   }
   for(let j=0;j<7;j++)for(let side of [-1,1]){
    for(let off of [6.8,11.14])plane(s*(20+j*9),.047,212.5+off*side,5.35,.158,0xe5e2ce)
   }
  }
  box(0,-.24,189.74,117,.39,4.5,paver);
  // 公常路内侧边线与连续人行道共用同一基准。人行道止于 196.70 米，机动车道始于 196.75 米。
  box(0,-.18,194.23,170,.33,4.48,paver);
  for(let side of [-1,1]){
   for(const [x,len] of [[5.35,10.7],[51.12,67.76]])box(x*side,-.04,196.55,len,.2,.34,0xa49d8f);
   for(let j=0;j<7;j++)box(side*13.95,.016+j*.019,196.59-j*.16,6.44,.02,.17,paver);
   for(let j=0;j<4;j++){
    let x=(11.31+j*1.77)*side;
    cyl(x,.15,195.07,.097,.72,0x57544c,12);cyl(x,.74,195.07,.102,.09,0xffbf38,12);
   }
  }
  for(let i=-84;i<85;i+=1.5){
   plane(i,.155,193.28,1.48,.37,0xd3b670);
   for(let j=-2;j<=2;j++)plane(i,.16,193.28+.071*j,1.43,.019,0xe3c881)
  }
  for(const s of [-1,1]){
   for(const x of [20.6,26.6,43.9,49.9])planter(x*s,.32,185.64,5.4);
   for(const x of [12.6,31.6,39.8,54.4]){
    cyl(s*x,.32,186.54,.13,.67,metal,10,.106);
    cyl(s*x,.91,186.54,.111,.05,0xf2d89c,10);
   }
  }
  for(const z of [184.7,187.15])plane(0,.332,z,116.9,.22,0x958e83);
  for(const z of [188.17,191.7])plane(0,.163,z,116.9,.25,0xa1978a);
  for(let i=-9;i<=9;i++)plane(i*6.4,.165,189.72,.12,4.15,0xa7a395);
  for(const x of [-48,-28,-8,8,28,48]){
   plane(x,.17,191.18,.88,.42,0x393f3c);
   for(let i=-4;i<=4;i++)plane(x+i*.095,.18,191.18,.041,.39,0x83847d);
  }
 });
}
