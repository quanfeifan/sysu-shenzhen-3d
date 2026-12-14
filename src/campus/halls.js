import {buildPilotis} from './pilotis.js';
import {gateway,teachingEnd} from './front.js';
// 立面按实景中重复出现的「主肋—次肋—窗扇」分级。
// 中大新闻网 512611：西园阳台。澎湃 29555326：屋面、端墙和医学园。
// 南方+ c12562920：理工组团、球场旁窗墙。观海 648fc086：庭院、拱廊及教学楼。
export function makeHalls(ctx){
 const {material,local,box,face,plane,quad,brick,wallglass,glass,dormglass,stone,tile,
        sunroof,paver,white,trim,dark,gray}=ctx;
 const {min,max,round,cos,sin,PI}=Math;
 const openFloor=buildPilotis(ctx);
 const both=[-1,1], steel=0x293239, cream=0xe6dfd0, zinc=0xb5b1a7;

 // 沿用原材质实例，保证夕照、白模及离线导出使用同一套窗格。
 // 4×4 个完整开间。每个标准层只有一次竖向重复，避免端部出现半扇窗。
 function glazing(mat,dorm){
  const canvas=mat.map.image;
  canvas.width=dorm?1024:768;
  canvas.height=768;
  const c=canvas.getContext('2d');
  const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  let seed=dorm?1911:1924;
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  c.save(); c.scale(canvas.width/800,canvas.height/800);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   c.save();c.translate(i*200,j*200);
   rect(0,0,200,200,'#1e282d');
   const glazing=c.createLinearGradient(0,0,0,170);
   glazing.addColorStop(0,'#384853');
   glazing.addColorStop(.21,['#93b3c9','#9cb4ca','#afc4d2','#7b9fb2'][Math.floor(rnd()*4)]);
   glazing.addColorStop(.55,'#6290aa');
   glazing.addColorStop(.8,'#405d6e');glazing.addColorStop(1,'#222a34');
   if(dorm){
    // 成对房间共用一组外框。内侧玻璃门、开启扇、侧窗与竖向灰色窗间板。
    rect(0,0,200,200,'#7d8080');
    rect(38,0,124,200,'#20272a');
    for(let k=0;k<2;k++){
     const x=k?165:6;
     rect(x,6,29,91,'#42484a');rect(x+2,9,25,83,glazing);
     rect(x+2,9,25,7,'#1c2027');
     if(rnd()<.31){
      c.fillStyle='#aac2c7';c.beginPath();
      c.moveTo(x+1,15);c.lineTo(x+28,15);c.lineTo(x+30,77);c.lineTo(x-1,69);c.fill();
     }
     rect(x,99,29,2,'#a6a6a2');rect(x,105,29,1,'#656360');
     const p=k?102:42;
     rect(p,26,55,147,glazing);rect(p,26,55,147,'#10171e70');
     rect(p+25,27,3,145,'#222328');rect(p,53,55,3,'#17181a');
     if(rnd()<.5)rect(p+2,57,6+rnd()*17,90,'#d1cab36b');
     rect(p,0,56,23,'#454344');rect(p,22,55,6,'#171a19');
     rect(p,44,51,3,'#bcb6a9');rect(p+7,19,1.5,25,'#d8cfc4');
    }
    rect(97,18,6,170,'#633e34');
    rect(37,155,126,45,'#111a20ba');
   }else{
    // 两扇可开启下窗与窄亮子，层间金属百叶和压条。
    rect(0,0,200,141,glazing);
    for(let k=0;k<2;k++){
     const x=3+98*k;
     if(rnd()<.39){
      const open=12+rnd()*67;
      rect(x,35,open,101,'#eadabd68');
      for(let n=0;n<open;n+=6)rect(x+n,35,1.6,101,'#f3e9d347');
     }
     if(rnd()<.19){
      const drop=30+rnd()*43;
      rect(x,34,96,drop,'#e3d8c999');
      rect(x,34+drop,96,2,'#ece4d8ae');
     }
     rect(x,36,94,3,'#d3dfe3a0');rect(x+1,36,3,98,'#b2c6ceb9');
    }
    rect(0,0,200,11,'#10172390');rect(0,0,11,136,'#0b182649');
    rect(0,29,200,7,'#20272c');rect(95,0,10,140,'#1b252e');
    rect(95,0,2,137,'#a8bfc9');rect(0,0,7,140,'#172328');rect(193,0,7,140,'#172328');
    rect(0,131,200,6,'#161d22');rect(0,133,200,2,'#6f7981');
    rect(0,141,200,59,'#494a4b');
    for(let q=0;q<8;q++){
     rect(0,142+q*7,200,2,'#656261');rect(0,146+q*7,200,2,'#29292a');
    }
    rect(0,181,200,4,'#393737');rect(0,185,200,2,'#85817c');
    rect(0,197,200,3,'#1c2326');
   }
   c.restore();
  }
  c.restore();mat.map.needsUpdate=true;
 }
 glazing(glass,false);glazing(dormglass,true);
 const grille=material('架空檐层与穿孔百叶',4,(c,f,w,h)=>{
  f(0,0,w,h,'#222c2f');
  for(let i=0;i<14;i++){
   f(0,i*h/14,w,11,'#495557');f(0,i*h/14,w,3,'#8c9391');
   f(0,i*h/14+14,w,6,'#141e22');
  }
  for(const i of [0,.25,.5,.75]){
   f(i*w,0,10,h,'#20262b');f(i*w,0,3,h,'#778080');
  }
 },512,384);
 const soffit=material('挑檐底格条',3,(c,f,w,h)=>{
  f(0,0,w,h,'#373436');
  for(let i=0;i<12;i++){
   f(i*w/12,0,10,h,'#8e8171');f(i*w/12,0,3,h,'#c3b299');
  }
 },256,64);
 // 每格阳台栏板本身是分离的几何面，镂空细杆采用带 alpha test 的程序纹理。
 const rail=material('西园黑钢阳台栏杆',6,(c,f,w,h)=>{},512,128);
 const sheet=rail.map.image.cloneNode(false), pen=sheet.getContext('2d');
 pen.fillStyle='#303437';
 for(let x=0;x<512;x+=12)pen.fillRect(x,0,2.4,128);
 for(let i=0;i<=4;i++)pen.fillRect(i*128-2,0,5,128);
 pen.fillRect(0,1,512,6);pen.fillRect(0,121,512,4);
 pen.fillStyle='#908b83';pen.fillRect(0,0,512,2);
 for(let j=0;j<12;j++){
  pen.fillStyle=j%3?'#9d5142':'#a65743';pen.fillRect(176,j*11,160,11);
  pen.fillStyle='#c49172';pen.fillRect(176,j*11,160,.7);
 }
 rail.map.image=sheet;rail.map.needsUpdate=true;rail.alphaTest=.35;

 function roof(w,d,h,mode='normal'){
  const dorm=mode==='low', wing=mode==='college', gap=dorm?2.25:wing?1.92:.78;
  const a=w/2+(dorm?1.96:2.42), b=d/2+(dorm?1.96:2.42);
  const p=min(dorm?3.25:4.56,b*.53,a*.53),t=h+gap+.62,rise=dorm?1.03:1.62;
  box(0,h,0,w-.55,gap,d-.55,dark);
  box(0,h-.12,0,w+.13,.2,d+.13,cream);
  box(0,h+gap,0,a*2,.39,b*2,trim);
  box(0,h+gap+.39,0,a*2-.24,.23,b*2-.24,0x355747);
  function edge(len,depth,rot,W,D){
   local(0,0,rot,0,()=>{
    const z=D/2;
    face(0,h+.06,z-.19,W-.54,gap-.065,grille,round(W/3.95),1);
    if(dorm||wing){
     let n=max(2,round((W-1)/(dorm?6.55:4.14)));
     for(let j=0;j<=n;j++){
      const x=(j/n-.5)*(W-.78);
      box(x,h,z-.14,dorm?.46:.25,gap,.55,dorm?0x575953:steel);
     }
    }
    plane(0,h+gap-.041,(depth+z-.32)*.5,2*len-.17,depth-z+.32,soffit);
    face(0,h+gap+.116,depth+.021,len*2,.042,zinc);
    face(0,h+gap+.385,depth+.019,len*2,.038,0xb7ac99);
    const m=len-.106,n=depth-.106;
    quad([-m,t,n],[m,t,n],[m-p,t+rise,n-p],[-m+p,t+rise,n-p],tile,m/2,p/4);
    quad([m-.16,t+.03,n],[m,t+.03,n-.16],[m-p,t+rise+.03,n-p-.16],[m-p-.16,t+rise+.03,n-p],0x729480);
    box(0,t+rise,n-p,(m-p)*2+.23,.21,.34,0x679078);
   });
  }
  edge(a,b,0,w,d);edge(a,b,180,w,d);
  edge(b,a,90,d,w);edge(b,a,-90,d,w);
  const x=a-p-.11,z=b-p-.11,top=t+rise;
  plane(0,top,0,x*2,z*2,sunroof);
  const nx=round(x*2/4.16),nz=round(z*2/5.3);
  // 通风屋顶的梁架悬在设备层之上。
  if(wing&&x>11&&z>4){
   for(let i=-1;i<=1;i+=2)box(0,top+.24,i*(z-.24),2*x,.51,.46,0xb6ba9c);
   for(let k=0;k<Math.floor(x/12);k++){
    const u=(k+.5-Math.floor(x/12)/2)*18;
    box(u,top+.08,0,6.2,.48,4.1,0x85918a);box(u,top+.56,0,6.39,.13,4.22,0xbdc1af)
   }
  }
  for(let i=1;i<nx;i++)box(x*(2*i/nx-1),top+.48,0,.28,.36,z*2,0xbcc4a2);
  for(let i=1;i<nz;i++)box(0,top+.49,z*(2*i/nz-1),x*2,.28,.21,0x9aa58a);
  return top+.35;
 }

 function balcony(w,z,base,H,floors){
  // 西园近照以两户成对，典型楼约八对。长楼随平面长度增减。
  const n=max(3,round((w-1.9)/6.75)), width=w-2.35,step=width/n,F=H/floors;
  face(0,base,z+.065,width,H,dormglass,n/4,floors/4,white,.74);
  for(let i=0;i<n;i++){
   const x=(i+.5-n/2)*step;
   for(const s of both)box(x+s*step*.323,base,z+.67,.28,H,1.39,cream);
   box(x,base,z+.67,.24,H,1.34,brick);
   box(x-step*.5,base,z+.45,.19,H,.97,cream);
  }
  box(width*.5,base,z+.45,.19,H,.97,cream);
  for(let j=0;j<floors;j++){
   let y=base+j*F;
   box(0,y,z+.72,width,.43,1.46,cream);
   face(0,y+.37,z+1.466,width,.041,zinc);
   for(let i=0;i<n;i++){
    let x=(i+.5-n/2)*step;
    face(x,y+.424,z+1.333,step*.626,1.047,rail,1,1);
    face(x,y+1.45,z+1.345,step*.63,.052,steel);
    const seed=Math.abs(Math.sin((i+12)*456.42+j*16.743+w*2.14));
    if(seed>.61){
     const off=x+(seed>.86?1:-1)*step*.16;
     face(off,y+2.55,z+.89,step*.29,.043,zinc);
     for(let q=0;q<3;q++){
      const k=(i*37+j*53+q*3)%8;
      if(k===0)continue;
      const px=off+(q-1)*.55,v=y+1.61+.054*k;
      const fabric=[0xd8ccb6,0x435c76,0xbbc6c4,0x8b5954,0xe2d8c2,0x343e49,0x668590,0x776c7e][k];
      quad([px-.21,v,z+.92],[px+.21,v+.04,z+.96],[px+.18,y+2.55,z+.89],[px-.18,y+2.55,z+.89],fabric,1,1,white,.54)
     }
    }
   }
  }
  box(0,base+H-.24,z+.72,width,.28,1.46,cream);
 }

 // 廊柱前沿的单券与双券。券洞后至玻璃门之间留有廊道进深。
 function archway(x,z,span,spring,rise){
  const r=span*.5, t=.15, segments=10;
  function point(i,u){
   const a=PI*i/segments;
   return [x+(r+u)*cos(a),spring+(rise+u)*sin(a),z];
  }
  for(let i=0;i<segments;i++){
   const a=point(i,0),b=point(i,t),c=point(i+1,t),d=point(i+1,0);
   quad(a,b,c,d,steel);
   quad(a,d,[d[0],d[1],z-.18],[a[0],a[1],z-.18],0x575150);
   if(i%2===1)face(d[0],d[1],z-.017,.045,spring+rise+.21-d[1],dark);
  }
  for(const s of both){
   face(x+s*(r+t/2),.11,z,t,spring-.1,steel);
   const a=x+s*r;
   quad([a,.11,z],[a,.11,z-.17],[a,spring,z-.17],[a,spring,z],0x68625c);
  }
  face(x,spring,z+.011,span,.065,steel);
 }
 function portico(w,z,base,style,n,double){
  const pitch=(w-.75)/n, thick=min(1.2,pitch*.21), floor=base-.58;
  face(0,.12,z-1.29,w-2.68,floor-.1,wallglass,n*.75,.25,0xa4b5c1);
  box(0,floor,z-.41,w+.26,.56,3.78,stone);
  box(0,base-.13,z-.42,w+.31,.19,4.02,trim);
  for(let i=0;i<=n;i++){
   const x=(i-n/2)*pitch;
   box(x,-.2,z+.35,thick,floor+.24,1.85,stone,white,.82);
   box(x,-.11,z+.35,thick+.18,.83,1.96,gray);
   face(x,.67,z+1.342,thick+.19,.073,cream);
   if(i===n)continue;
   const a=x+pitch*.5;
   if(double){
    const dx=(pitch-thick-.02)/2,rise=min(floor*.34,dx*.44);
    for(let s of both)archway(a+dx*s*.5,z+1,dx-.2,floor-rise-.23,rise);
   }else if(style!=='dorm'&&i===Math.floor(n/2)&&w>37){
    const rise=min(floor*.36,(pitch-thick)*.42);
    archway(a,z+1,pitch-thick-.15,floor-rise-.28,rise);
   }
  }
 }

 // 一组贯通窗墙。上层为较宽的窗组，下层用错开深度的次肋细分。
 function windowBank(center,w,base,z,H,floors,style,major,sub=2,curtain=0){
  const teaching=style==='west'||style==='east', med=style==='med';
  const topRows=teaching||floors<=2?0:(floors>=12?2:1);
  const F=H/floors,pitch=w/major,n=major*sub,step=w/n;
  const lower=H-F*topRows,cut=base+lower;
  const pier=min(.89,pitch*.19),fin=min(.54,step*.239);
  face(center,base,z+.079,w,lower,glass,n/4,(floors-topRows)/4,white,.95);
  if(topRows){
   face(center,cut,z+.08,w,H-lower,glass,major/4,topRows/4,white,.92);
   box(center,cut-.27,z+.42,w,.62,.97,brick);
   face(center,cut+.314,z+.924,w,.086,cream);
  }
  box(center,base+H-.53,z+.34,w,.53,.81,brick);
  face(center,base+H-.06,z+.763,w,.08,trim);
  // 每四个主跨中可有一个或多个通高玻璃间。次肋在挑空处止于窗楣。
  if(med||teaching){
   const rows=floors-topRows;
   for(let i=0;i<rows;i++){
    const y=base+i*F;
    face(center,y+.25,z+.52,w,.81,grille,w/4,.37,0xc9d0cd);
    quad([center-w/2,y+.08,z+.09],[center+w/2,y+.08,z+.09],[center+w/2,y+.28,z+.54],[center-w/2,y+.28,z+.54],0x414749);
    plane(center,y+1.06,z+.29,w,.48,0x616560)
   }
  }
  const voidHeight=min(lower-F,F*(med?3:2));
  if(floors>=3)for(let j=0;j<n;j++){
   const x=center+(j+.5-n/2)*step;
   const start=j<curtain*sub?max(0,voidHeight):0;
   face(x,base+start,z+.112,.094,lower-start,steel);
   face(x-.045,base+start,z+.118,.027,lower-start,0xa4b1b6);
  }
  if(curtain>0&&voidHeight>0){
   const width=pitch*curtain,a=center+(width-w)*.5;
   face(a,base,z+.16,width,voidHeight,wallglass,curtain*.5,voidHeight/11,0xb4c9d0);
   box(a,base+voidHeight-.27,z+.39,width,.4,1.02,brick);
   for(let i=0;i<curtain;i++)face(a+(i+.5-curtain/2)*pitch,base,z+.19,.075,voidHeight,steel);
  }
  for(let j=0;j<=n;j++){
   const x=center+(j-n/2)*step,big=(j%sub===0);
   const start=!big&&j<curtain*sub?max(0,voidHeight):0;
   const top=big?H+.44:lower-.03,fw=big?pier:fin;
   const dep=big?(teaching?1.43:1.27):teaching?1.19:.94;
   const y=base+start,h=top-start;
   if(h<=0)continue;
   // 正面与两侧构成凹窗阴影，背面与砖体相连，无需重复封面。
   face(x,y,z+dep,fw,h,brick,fw/4,h/4,white,.86);
   for(let s of both){
    const a=x+s*fw*.5;
    quad([a,y,z],[a,y,z+dep],[a,y+h,z+dep],[a,y+h,z],brick,dep/4,h/4,0xe3d6cd,.73);
   }
   plane(x,y+h,z+dep/2,fw,dep,brick);
  }
 }
 function glazedCore(x,y,z,w,h,floors,canopy=false){
  face(x,y,z+.13,w,h,wallglass,.25*max(1,round(w/2.6)),floors/4,0x91acb4,.8);
  for(let i=1;i<floors;i++)face(x,y+h*i/floors,z+.206,w,.23,steel);
  if(canopy){
   let Y=y+h*.67;
   box(x,Y,z+1.24,w+3.6,.48,2.59,brick);
   box(x,Y+.48,z+1.26,w+3.63,.09,2.64,0x65726c);
  }
 }
 function panel(x,y,z,w,H,n){
  for(let j=0;j<n;j++){
   const pitch=H/n;
   face(x,y+j*pitch+.46,z+.037,w-.55,pitch-.91,brick,(w-.55)/4,(pitch-.91)/4,0xd6b7ac);
  }
 }
 function sidewall(w,d,angle,base,h,floors,style){
  const dorm=style==='dorm'||style==='living', med=style==='med', teaching=style==='west'||style==='east';
  const stem=w<30.8||dorm&&w<d, tower=med&&floors>=12;
  local(0,0,angle,0,()=>{
   const z=d/2,H=h-base;
   if(stem){
    if(teaching&&w>16&&floors>2)return teachingEnd(ctx,w,z,H,base,floors);
    // 宿舍与院楼的山墙均有大片实墙和一条竖向采光带。
    const slot=min(2.17,w*.108),x=teaching?w*.09:0;
    if(dorm){
     for(let k=0;k<floors;k++){
      const dy=base+k*H/floors;glazedCore(0,dy+.45,z,slot,2.37,1);
      box(0,dy+.33,z+.24,slot+.4,.13,.57,0x78675d);
      face(0,dy+1.23,z+.19,slot,.09,steel)
     }
    }else glazedCore(x,base+.22,z,slot,H-.48,floors);
    if(!dorm){
     for(let s of both)panel(s*w*.33,base,z,w*.31,H,floors);
    }
    if(style==='living'){box(0,base-.77,z-.26,w+.12,.64,1.79,stone);return}
    box(0,-.09,z-.26,w+.1,base+.09,2.6,stone);
    const width=min(5.1,w*.36);
    face(0,.18,z+1.086,width,base-.79,wallglass,.5,.25,0x899599);
    for(let s of both)box(s*(width/2+.2),-.04,z+1.06,.36,base-.36,.48,cream);
    box(0,base-.47,z+.97,width+2.16,.33,2,trim);
    return;
   }
   if(dorm){
    balcony(w,z,base,H,floors);
    if(style!=='living')portico(w,z,base,style,max(3,round((w-1.9)/6.75)),angle===180);
    return;
   }
   const gateway=(style==='science'||style==='eng')&&floors===5&&w>=100&&angle===0;
   if(gateway){
    // 正门两侧南向立面。每段 4 个柱间，上排 12 个亮窗，下排 4×3 个窗组。
    const module=w/12,bank=module*4;
    for(let s of both){
     windowBank(s*module*2.75,bank,base,z,H,floors,style,12,1);
     glazedCore(s*module*5.06,base,z,module*.53,H-.3,floors);
     panel(s*module*5.65,base,z,module*.69,H,floors);
    }
    glazedCore(0,base,z,module*.64,H-.24,floors);
    portico(w,z,base,style,12,false);
    return;
   }
   let edge=tower?9.7:teaching?3.24:med?4.8:5.8;
   const core=w>63&&(!teaching||floors>=5);
   const coreW=core?(tower?8.36:med?6.4:5.34):0;
   const width=w-2*edge-coreW*2;
   if(core){
    for(let s of both){
     const x=s*(width+coreW)/2;
     glazedCore(x,base,z,coreW,H-.17,floors,med);
     panel(s*(w-edge)/2,base,z,edge,H,floors);
    }
   }
   let pitch=teaching?5.26:med?4.13:4.34;
   let major=max(3,round(width/pitch));
   if(tower)major=8;
   // 医学园内庭照片可辨 6 道窗层、上排宽窗与其下成对窄窗。
   const curtain=floors>=4&&!tower&&w>51?min(4,Math.floor(major*.28)):0;
   windowBank(0,width,base,z,H,floors,style,major,2,curtain);
   portico(w,z,base,style,max(3,round(w/(med?7.94:teaching?6.18:7.42))),med||style==='admin');
  });
 }
 function block(w,d,floors,style='science',porch=true,portal=false){
  if(portal)return gateway(ctx,roof,sidewall,w,d,style);
  const dorm=style==='dorm'||style==='living', med=style==='med';
  const base=dorm?4.63:med?6.48:5.78;
  const pitch=dorm?3.29:med?4.26:style==='west'||style==='east'?4.33:4.22;
  const h=base+floors*pitch;
  if(style==='living')openFloor(w,d,base);else box(0,-1.3,0,w-2.76,base+1.16,d-2.76,dark);
  box(0,base-.14,0,w,h-base+.14,d,brick,white,.88);
  for(let a of [0,180])sidewall(w,d,a,base,h,floors,style);
  for(let a of [90,-90])sidewall(d,w,a,base,h,floors,style);
  if(porch&&w>40){
   const width=min(18,w*.37);box(0,base-.69,d*.5+2.3,width,.62,5.6,trim);
   for(let s of both)box(s*(width*.5-.62),0,d*.5+4.6,1.14,base,1.3,stone);
   for(let j=0;j<4;j++)box(0,j*.15,d*.5+5.87-j*.34,width+.5,.17,1.25-j*.12,paver);
   box(0,base-.16,d*.5+2.41,width+.33,.21,5.7,0x487561);
  }
  return roof(w,d,h,dorm?'low':'college');
 }
 return {roof,sidewall,block};
}

// 医学园讲学厅与弧廊。参考 2023 年建筑设计访谈中的讲学厅近照、
// 2024 年深圳市建筑工务署发布的「陶砖立面」及医学园全景。
export function makeRotunda(ctx){
 const {local,site,box,face,quad,plane,cyl,arch,brick,wallglass,stone,tile,trim,dark,white,paver}=ctx;
 const {sin,cos,PI}=Math;
 site(334,986,0,0,()=>{
  function point(r,h,a){return [-sin(a)*r,h,cos(a)*r]}
  function ring(r,R,h,H,m,n=96,from=0,to=2*PI){
   for(let i=0;i<n;i++){
    const a=from+(to-from)*i/n,b=from+(to-from)*(i+1)/n;
    quad(point(r,h,a),point(r,h,b),point(R,H,b),point(R,H,a),m,
     r*(b-a)/(m?.userData?.scale||1),Math.hypot(r-R,h-H)/(m?.userData?.scale||1));
   }
  }
  cyl(0,-1,0,53.7,1.33,paver,84);
  ring(40.9,43.1,.38,.38,0xa59e91);ring(43.2,43.4,.38,.38,trim);
  cyl(0,.34,0,39.67,.17,0x87a35a,84);ring(31.6,31.99,.54,.54,trim);
  cyl(0,.51,0,31.62,.22,paver,84);
  ring(23.4,24.28,.747,.747,0xb9ad9e);
  for(let j of [0,95,195,260])local(0,0,j,0,()=>box(0,.39,36,7,.15,9.12,paver));
  cyl(0,.72,0,21.53,10.17,brick,96);
  // 以 24 个拱窗围合圆厅，竖向石线脚、拱心石与外柱分层设置。
  for(let j=0;j<24;j++)local(0,0,15*j,0,()=>{
   arch(0,.79,21.58,3.14,7.82,0xe0ccb2,1.59,.25,4);
   for(let k=1;k<7;k++)face(0,.86+k*.88,21.665,3.1,.067,dark);
   box(0,8.52,21.77,.35,.82,.37,trim);
   for(let s of [-1,1])box(1.94*s,.76,21.5,.117,8.54,.35,0x8c493b);
   local(0,0,7.5,0,()=>{
    box(0,.74,22.73,1.52,10.12,1.61,brick);
    box(0,.73,22.73,1.73,1.72,1.85,stone);
    box(0,2.43,22.73,1.78,.16,1.89,trim);
    box(0,10.52,22.74,1.64,.34,1.81,0x733b32);
   });
  });
  // 双层深色挑檐，梁下斗形短托与中心环形天窗。
  cyl(0,10.83,0,24.32,.35,dark,96);
  cyl(0,11.18,0,24.02,.44,0x443f3e,96);
  cyl(0,11.62,0,24.74,.2,0x232d2c,96);
  cyl(0,11.82,0,24.88,.39,0x918575,96);
  cyl(0,12.21,0,24.91,.14,trim,96);
  for(let j=0;j<96;j++)local(0,0,j*3.75,0,()=>{
   box(0,11.27,24.15,.27,.26,.46,0x857961);
   box(0,10.55,23.64,.22,.29,.96,0x3d3330);
  });
  ring(24.92,14.7,12.35,14.41,tile);
  cyl(0,14.4,0,14.72,.3,0x38544f,80);
  cyl(0,14.71,0,13.85,.08,0xabc1c2,80);
  cyl(0,14.79,0,11.81,.63,dark,72);
  ring(11.86,10.85,15.42,15.42,0xb2babe);
  cyl(0,15.43,0,10.88,.16,wallglass,72);
  for(let j=0;j<12;j++)local(0,0,j*30,0,()=>box(0,15.59,5.41,.174,.15,10.93,dark));
  cyl(0,15.56,0,3.18,.26,0x779198,36);

  // 照片中弧廊上部为三道窗带与密排陶砖肋。中心线的两侧各自按半径展开。
  const count=35,step=6.1,from=-6.5*step*PI/180,to=28.5*step*PI/180;
  ring(47.56,56.42,6.4,6.4,trim,count*2,from,to);
  ring(47.53,56.45,18.53,18.53,0x778076,count*2,from,to);
  for(let i=0;i<count;i++)local(0,0,(i-6)*step,0,()=>{
   for(let [z,len,side] of [[48.21,5.17,-1],[55.77,6,1]]){
    box(-len/2,.3,z,.92,5.65,1.12,stone);
    box(-len/2,.3,z,1.02,.66,1.22,0xaba397);
    face(0,.41,z-side*.95,len,5.48,wallglass,.62,.25,0x83949a);
    for(let s of [-1,1]){
     let x=s*(len-.89)/4,rad=(len-.97)/4;
     for(let k=0;k<9;k++){
      const pt=(t,d)=>[x+cos(t*PI/9)*(rad+d),4.15+sin(t*PI/9)*(1.34+d),z+.23*side];
      quad(pt(k,0),pt(k,.14),pt(k+1,.14),pt(k+1,0),dark);
     }
    }
    box(0,.38,z+.22*side,.19,3.84,.21,dark);
    box(0,5.89,z,len+.16,.54,1.58,stone);
    face(0,6.41,z,len+.09,11.84,wallglass,1,.75,0x939da5);
    for(let k=1;k<=3;k++)box(0,6.38+k*3.94-.93,z,len+.095,1.04,.71,brick);
    for(let s of [-1,1])box(s*len*.25,6.36,z+side*.45,.59,12.73,1.31,brick);
    box(0,18.33,z,len+.1,.23,1,0xb16a51);
   }
  });
  for(let a of [from,to])local(0,0,a*180/PI,0,()=>{
   box(0,.36,52,1.11,6.02,8.67,stone);
   box(0,6.36,52,.91,12.25,8.64,brick);
  });
 });
}
