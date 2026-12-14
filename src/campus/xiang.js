// 相山建筑群。局部 +Z 是主立面方向，平台以 43 m 为相对高程基准。
// 对照《建筑档案》鸟瞰、转角特写、垂直俯拍及校方广场照片。构件尺寸为比例推算。
export function xiang(ctx){
 const {site,local,group,box,face,quad,tri,plane,cyl,tree,lamp,material,brick,stone,paver,blue,trim,pitch,white,gray,wallglass}=ctx;
 const {PI,cos,sin,hypot,sqrt,abs}=Math,D=PI/180,tau=2*PI;
 const bronze=0x36393a,red=0x823f34,rust=0x985342,ink=0x21313c,buff=0xdecbaa,navy=0x1b3452;
 // 保留原有植被、地形的随机序列
 let seed=3138;
 const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 const lite=material('阅览室灰蓝玻璃',1,(c,f,w,h)=>{
  let g=c.createLinearGradient(0,0,w*.32,h);
  for(const [t,v] of [[0,'#354559'],[.16,'#9bb0bb'],[.53,'#56707f'],[.88,'#364752'],[1,'#25383e']])g.addColorStop(t,v);
  f(0,0,w,h,g);f(0,0,4,h,'#19293966');f(0,0,w,8,'#15172277');
  for(let i=0;i<36;i++)f(0,rand()*h,w,rand()*5,'#d3e0de0a');
  f(w*.81,0,w*.14,h,'#dffffe10');f(w*.94,0,w*.03,h,'#e7f3ff13')
 },128,256); lite.roughness=.29;lite.metalness=.13;
 const header=material('立砌砖过梁',2,(c,f,w,h)=>{
  f(0,0,w,h,'#cc957f');
  for(let j=0;j<7;j++)for(let i=0;i<24;i++){
   let k=Math.round(21*rand());
   f(i*w/24,j*h/7,w/24-1.28,h/7-1.5,'rgb('+(158+k)+','+(76+k)+','+(61+k)+')')
  }
 });
 const grassRoof=material('环廊植草屋面',5,(c,f,w,h)=>{
  f(0,0,w,h,'#939042');for(let i=0;i<18000;i++)f(rand()*w,rand()*h,rand()*9,rand()*4,rand()<.56?'#4a662749':'#ebde9a33')
 },256);
 function hex(r,cut=.056){
  let p=[];for(let i=0;i<6;i++){
   let a=i*PI/3,b=a+PI/3;
   for(let k of [cut,1-cut])p.push([r*(cos(a)*(1-k)+cos(b)*k),r*(sin(a)*(1-k)+sin(b)*k)])
  }return p
 }
 function frustum(r,r2,y,h,mat,cap,cut=.056){
  const p=hex(r,cut),q=hex(r2,cut);
  for(let i=0;i<12;i++){
   const j=(i+1)%12,a=[p[i][0],y,p[i][1]],b=[p[j][0],y,p[j][1]],u=[q[i][0],y+h,q[i][1]],v=[q[j][0],y+h,q[j][1]];
   quad(b,a,u,v,mat,hypot(a[0]-b[0],a[2]-b[2])/(mat?.userData?.scale||1),hypot(r-r2,h)/(mat?.userData?.scale||1),white,.82);
   if(cap)tri([0,y+h,0],v,u,cap,r2/6,r2/6)
  }
 }
 function cornice(r,y){
  frustum(r+.13,r+.2,y,.14,0xb68e70);
  frustum(r+.2,r+.23,y+.14,.36,trim);
  frustum(r+.23,r+.32,y+.5,.11,0xd9cbb7,0xe1d8cb)
 }
 // 竖梃与横档投影到弧顶，弧边由独立石券和内侧壁组成。
 function fan(x,y,z,w,straight,rise,th,n,stoneArch){
  const r=w/2,c=y+straight,dep=stoneArch?.68:.47;
  const pt=(a,t=0,k=0)=>[x+cos(a)*(r+t),c+sin(a)*(rise+t),z+k],count=stoneArch?44:22;
  if(straight>0){
   face(x,y,z,w,straight,lite,1,1,0xd1d9e4);
   for(let s of [-1,1])box(x+s*(r+th*.5),y,z+dep*.5,th,straight,dep,red)
  }
  for(let i=0;i<count;i++){
   let a=PI*i/count,b=PI*(i+1)/count;
   const m=stoneArch?(i%3?trim:0xefddc4):(i%2?rust:0xa9614a);
   tri([x,c,z],pt(a),pt(b),stoneArch?[0x557586,0x638596,0x628493][i%3]:0x79929c);
   quad(pt(a),pt(b),pt(b,0,dep),pt(a,0,dep),stoneArch?0x998572:0x612f26);
   quad(pt(a,0,dep),pt(a,th,dep),pt(b,th,dep),pt(b,0,dep),m);
   quad(pt(a,th,0),pt(a,th,dep),pt(b,th,dep),pt(b,th,0),stoneArch?buff:red);
   quad(pt(a,-.073,.04),pt(a,0,.04),pt(b,0,.04),pt(b,-.073,.04),ink)
  }
  for(let i=1;i<n;i++){
   let t=2*i/n-1;
   box(x+t*r,y,z+.09,stoneArch?.102:.087,straight+rise*sqrt(1-t*t),.13,ink)
  }
  for(let f of stoneArch?[.03,.255,.493,.72,.905]:[-.86,-.42,0,.52]){
   let v=y+straight+(f<0?straight:rise)*f;
   box(x,v,z+.116,w*sqrt(1-Math.max(0,f)**2),.081,.11,ink)
  }
  box(x,y-.135,z+.2,w+2*th,.14,.55,stoneArch?trim:rust)
 }
 function slit(x,z,y,h){
  face(x,y,z,.81,h,lite,1,1,0xa4a7aa);
  for(let s of [-1,1])box(x+s*.48,y,z+.19,.165,h,.46,brick);
  box(x,y+h-.16,z+.22,1,.17,.58,buff);
  for(let k=.78;k<h-.3;k+=1.47)face(x,y+k,z+.045,.8,.08,bronze)
 }
 function chamfers(r,y,h){
  local(0,0,30,y,()=>{
   const len=r*.056*Math.sqrt(3),z=.972*r;
   for(let i=-3;i<=3;i++)box(i*len/7,0,z+.17,len*.52,h,.64,brick);
  })
 }
 function bays(x,z,edge){
  const w=4.03;
  // 两列高玻璃，中间乳白层间带，外挑压顶
  for(let s of [-1,1]){
   for(let [y,h,base] of [[.58,3.29,0x9ea7b2],[3.94,3.4,0xb2bec3],[7.41,2.1,0xedeadd],[9.58,3.12,0xc3d1dc],[12.77,3.34,0xe4effa]]){
    face(x+s*1.01,y,z,2,h,y===7.41?base:lite,1,1,base);
    if(rand()<.28)face(x+s*1.01,y+h*.59,z+.014,1.98,h*.4,0x9eabad)
   }
   box(x+s*(w/2+.112),.48,z+.35,.23,16.27,.78,brick);
   face(x+s*1.981,.53,z+.043,.093,15.7,bronze);
  }
  box(x,.53,z+.15,.26,15.76,.35,bronze);
  for(let h of [.53,1.5,3.86,5.13,7.31,8.43,9.5,10.56,12.68,14.97,16.1])box(x,h,z+.077,w,.102,.19,bronze);
  box(x,16.18,z+.33,w,.27,.74,buff);
  box(x,16.46,z+.24,w+.08,.3,.63,header);
  fan(x,17.99,z,3.96,2.91,2.02,.24,edge?4:2,false)
 }
 group('02 相山图书馆');
 site(609.6,778.2,75,43,()=>{
  // 环廊到主楼间为架空平台，入口在下一层。
  frustum(75.8,75.8,-12,14,brick,paver,.04);
  frustum(75.9,76.1,2,.27,trim,paver,.04);
  frustum(69.7,69.7,2.26,5.14,brick,paver,.04);
  frustum(73.8,73.8,7.4,.63,stone,paver,.04);
  for(let a=0;a<360;a+=60)local(0,0,a,0,()=>{
   const d=60.42;
   face(0,2.3,d,55,4.95,wallglass,4.5,.5);
   for(let i=-4;i<=4;i++)box(i*6.75,2.29,d+1.5,.97,5.21,2.4,brick);
   if(a!==0){box(0,8,63.58,62.6,.82,.31,stone);box(0,8.81,63.58,62.62,.09,.4,trim)}else for(let j of [-1,1])box(j*24.34,8,63.58,14.2,.86,.38,stone)
  });
  box(.4,1,-.01+72.1,34,6.45,25,brick);
  box(.4,7.44,72.1,34.52,.6,25.5,paver);
  face(.4,.99,84.67,30.1,6.43,wallglass,2.42,.51);
  for(let i=-7;i<=7;i++)box(i*2.14+.4,.95,84.78,.151,6.46,.25,bronze);
  for(let j of [1.4,3.87,5.18,5.94,6.7])box(.4,j,84.91,30,.128,.27,bronze);
  for(let k of [-1,1])for(let i=1;i<6;i++)box(.4+k*(3.19+i*2.14),1.48,84.94,.057,5.4,.14,ink);
  box(.4,.94,85.98,8.75,3.7,2.29,ink);
  face(.4,1,87.15,8.1,3.4,wallglass,.92,.43);
  for(let k of [-4.13,-2,0,2,4.13])box(k+.4,.95,87.24,.11,3.51,.14,bronze);
  box(.4,4.47,86.51,8.86,.24,2.99,trim);
  box(.4,3.88,87.26,8.27,.088,.17,bronze);
  for(let k of [-.28,.28])box(.4+k,1.86,87.34,.058,.91,.15,buff);
  for(let j of [-1,1])box(.4+j*4.26,.95,87.14,.27,3.55,.46,buff);
  for(let s of [-1,1])box(16.59*s+.4,8,73.97,.48,.87,19.44,stone);
  for(let i=-3;i<=3;i++){
   box(i*2.61,8.03,60.1,1.59,.86,17.7,0x626963);
   box(i*2.61,8.65,60.1,1.62,.65,17.96,buff)
  }
  local(0,0,0,8.03,()=>{
   const R=57.45;
   frustum(R,R,0,25.55,brick,0xd3c5b9);cornice(R,25.55);
   for(let a=0;a<360;a+=60)local(0,0,a,0,()=>{
    let z=R*.8660254+.063;
    chamfers(R,0,25.66);
    box(0,.015,z+.08,49.7,.47,.39,stone);
    box(0,17.04,z+.02,50.72,.098,.16,red);
    box(0,24.99,z-.03,50.78,.55,.16,header);
    for(let j=0;j<6;j++)bays((j-2.5)*4.89,z,j===0||j===5);
    for(let s of [-1,1]){
     for(let [h,b] of [[16.32,.47],[5.26,17.81]]){
      box(s*15.71,b,z+.018,.18,h,.18,red);
      for(let k of [18.1,19.98])slit(s*k,z,b,h)
     }
    }
   });
   for(let [r,y,a,w,n] of [[50.92,26.16,0,26.4,14],[44.43,32.57,30,20.4,12],[40.03,38.98,0,14.7,10]]){
    local(0,0,a,y,()=>{
     frustum(r,r,0,5.8,brick,0xd4c5b9,.074);cornice(r,5.8);
     for(let j=0;j<360;j+=60)local(0,0,j,0,()=>{
      const z=r*.8660254+.08;
      fan(0,.08,z,w,0,4.43,.64,n,true);
      for(let s of [-1,1])for(let k of [1.94,3.41])slit(s*(w*.5+k),z,.1,4.52);
      chamfers(r,0,5.83)
     })
    })
   }
   frustum(40.19,13.31,45.39,18.66,blue,navy,.05);
   frustum(13.51,13.38,64.05,.84,navy,ink,.05);
   frustum(13.22,4.31,64.89,5.88,lite,navy,.05);
   for(let i=0;i<6;i++)local(0,0,i*60,0,()=>{
    for(let j=-9;j<=9;j++){
     let k=j/9,t=abs(j)===9?.21:.039;
     quad([18.12*k-t,45.48,34.93],[18.12*k+t,45.48,34.93],[6*k+t,64.16,11.56],[6*k-t,64.16,11.56],navy)
    }
    for(let k of [-6,-3,0,3,6])quad([k-.14,64.83,11.63],[k+.14,64.83,11.63],[k*.32+.12,70.84,3.85],[k*.32-.12,70.84,3.85],navy)
   });
   for(let j=1;j<5;j++){let r=13.39-j*1.78;frustum(r,r-.22,64.89+j*1.176,.14,navy,null,.05)}
   frustum(4.54,2.12,70.77,.8,0x9f8049,0xb5955b);
   cyl(0,71.54,0,.36,1.11,0xd7b36c,16);
   for(let i=0;i<8;i++)cyl(0,72.23+i*.21,0,.025+.83*sin(PI*i/8),.21,0xe0b963,16,.025+.83*sin(PI*(i+1)/8))
  })
 });

 // 贯穿的双层退券，拱顶上沿补砖，两端留出真正的空洞。
 function puncture(x,z,s,w,y,cy,top,r,th){
  let a=y+cy,d=.19,sz=z+s*d,lintel=a+r+.24;
  box(x,y+.035,z,w+.01,.45,.38,brick);
  const mass=(w-2*r)*.5;
  for(let v of [-1,1]){
   box(x+v*(r+mass*.5),y+.47,z,mass+.012,lintel-y-.47,d*2,brick);
   box(x+v*(r+th*.5),y+.47,sz+s*.05,th,cy-.47,.125,brick)
  }
  box(x,lintel-.003,z,w+.013,top-lintel+.003,.38,brick);
  const p=(ang,k,offset)=>[x+(r+k)*cos(ang),a+(r+k)*sin(ang),sz+offset*s];
  for(let i=0;i<10;i++){
   let t=PI*i/10,e=PI*(i+1)/10,u=p(t,0,0),v=p(e,0,0),dt=u[0]-v[0];
   for(let dz of [0,-.38]){
    let l=p(t,0,dz),m=p(e,0,dz);
    if((s>0)===(dz===0)) [l,m]=[m,l];
    quad(l,m,[m[0],lintel,m[2]],[l[0],lintel,l[2]],brick,dt/4,(lintel-a-r*.4)/4)
   }
   quad(u,v,p(e,0,-.38),p(t,0,-.38),red);
   quad(u,v,p(e,0,.115),p(t,0,.115),red);
   quad(p(t,0,.115),p(t,th,.115),p(e,th,.115),p(e,0,.115),i%2?0xb1664e:rust);
   quad(p(t,th,0),p(t,th,.115),p(e,th,.115),p(e,th,0),rust)
  }
 }
 // 按弧线拼合顶面，不用相互穿插的盒子。
 function ribbon(ri,ro,a,b,y,h,m,cap){
  const pos=(r,angle,z)=>[-r*sin(angle*D),z,r*cos(angle*D)],scale=m?.userData?.scale||4;
  let l=pos(ri,a,y),r=pos(ri,b,y),j=pos(ro,b,y),k=pos(ro,a,y),L=pos(ri,a,y+h),R=pos(ri,b,y+h),J=pos(ro,b,y+h),K=pos(ro,a,y+h);
  quad(l,r,R,L,m,ri*(b-a)*D/scale,h/scale);quad(j,k,K,J,m,ro*(b-a)*D/scale,h/scale);
  quad(k,l,L,K,m,(ro-ri)/scale,h/scale);quad(r,j,J,R,m,(ro-ri)/scale,h/scale);
  quad(L,R,J,K,cap,ri*(b-a)*D/4,(ro-ri)/4);quad(l,k,j,r,trim)
 }
 group('03 相山广场与百步梯');
 site(561.6,790,75,43,()=>{
  cyl(0,-12,0,37.3,12.84,brick,120);
  cyl(0,.84,0,37.41,.13,0xdad1bf,120);
  box(0,-.83,-41,28,1.8,19,paver);
  const disc=(r,h,m)=>{
   for(let j=0;j<96;j++){
    let a=tau*j/96,b=tau*(j+1)/96;
    tri([0,h,0],[cos(b)*r,h,sin(b)*r],[cos(a)*r,h,sin(a)*r],m,tau*r/96/6,r/6)
   }
  };
  disc(37.39,.982,paver);
  cyl(0,.98,0,22.3,.051,0xb5aa96,96);cyl(0,1.03,0,21.84,.06,trim,96);
  disc(18,1.101,0xe3daca);disc(17.69,1.118,pitch);
  for(let i=0;i<4;i++)local(0,0,-56.5+i*90,0,()=>{
   plane(0,1.13,11,i%2?2.11:3.47,14,trim);
   for(let s of [-1,1])plane(s*(i%2?.87:1.56),1.14,11,.085,14,gray)
  });
  cyl(0,1.109,0,6.18,.041,trim,64);
  cyl(0,1.15,0,5.73,.02,0xc5bcad,64);disc(5.58,1.18,paver);
  for(let k=0;k<36;k++)local(0,0,k*10,1.11,()=>{
   box(0,0,17.27,.21,.14,.22,bronze);box(0,.14,17.27,.165,.04,.18,buff)
  });
  // 花坛、台座与抽象铜制轮廓
  cyl(0,1.17,0,2.64,.2,buff,64);
  cyl(0,1.368,0,2.55,.11,0x507236,64);
  for(let k=0;k<185;k++){
   const a=rand()*tau,r=1.62+.91*rand(),x=cos(a)*r,z=sin(a)*r,h=.16+rand()*.22;
   cyl(x,1.435,z,.095+rand()*.13,h,rand()>.37?0x49793a:0x7b9139,5,.19);
   for(let j=0;j<5;j++){
    const theta=rand()*tau,l=.13+rand()*.19,dx=l*cos(theta),dz=l*sin(theta),u=1.43+h;
    tri([x-dz*.35,u-.09,z+dx*.35],[x+dx,u+.13,z+dz],[x+dz*.35,u-.09,z-dx*.35],[0x578435,0x75924a,0x809037][j%3]);
    const b=1.5+h+.11*rand(),q=x+dx*.69,v=z+dz*.65;
    cyl(q,b-.1,v,.035,.097,[0xd64f39,0xb8222c,0xfe9562,0xcc2532][k%4],5,.086)
   }
  }
  local(0,0,-56.5,1.37,()=>{
   box(0,0,0,2.38,.26,2.15,trim);box(0,.24,0,1.89,2.02,1.74,stone);
   for(let [w,y,h] of [[2.06,2.21,.12],[2.2,2.33,.16],[2.35,2.49,.17],[2.03,2.66,.14],[1.73,2.8,.12]])box(0,y,0,w,h,w-.18,trim);
   box(0,2.92,0,1.29,.18,.94,0x394441);
   const pts=[[3.09,.46,.27,0],[3.3,.39,.23,0],[3.9,.43,.21,-.04],[4.17,.53,.29,.012],[4.95,.51,.28,.02],[5.13,.57,.22,.03],[5.27,.23,.18,.04],[5.54,.21,.21,.066],[5.72,.14,.13,.055],[5.76,.007,.007,.028]];
   for(let i=1;i<pts.length;i++)for(let j=0;j<9;j++){
    const p=([y,r,q,z],t)=>[cos(t*tau/9)*r,y,z+q*sin(t*tau/9)];
    quad(p(pts[i-1],j+1),p(pts[i-1],j),p(pts[i],j),p(pts[i],j+1),0x374843)
   }
  });
  const piers=[26.35,33.73],ang=9;
  for(let i=-1;i<=30;i++){
   const a=ang*i;
   if(i<19||i>21)local(0,0,a,0,()=>{
    for(let z of piers){
     box(0,.94,z,1.29,1.29,1.23,stone);
     box(0,2.2,z,1.37,.17,1.35,trim);
     box(0,2.36,z,1.03,6.45,1.02,brick)
    }
    box(0,8.43,30,.83,.48,7.98,trim)
   });
   if(i===30)break;
   const span=i>=18&&i<22,mid=a+ang*.5;
   ribbon(25.75,34.3,a,a+ang,8.7,.49,brick,stone);
   ribbon(25.66,34.39,a,a+ang,13.9,.46,brick,grassRoof);
   ribbon(25.63,25.99,a,a+ang,14.31,.49,stone,trim);
   ribbon(34.12,34.47,a,a+ang,14.31,.49,stone,trim);
   ribbon(25.71,34.35,a,a+ang,13.52,.41,header,brick);
   local(0,0,mid,0,()=>{
    for(let [z,s] of [[25.98,-1],[34.1,1]]){
     const w=z*2*sin(ang*D/2),d=z*cos(ang*.5*D);
     box(0,8.55,d,w+.03,.26,.65,trim);
     if(span)box(0,8.81,d,w+.045,4.72,.42,brick);
     else{
      box(0,8.81,d,w+.035,.8,.39,brick);
      for(let k of [-1,1])puncture(k*w*.25,d,s,w*.5+.047,9.562,1.82,13.55,w*.142,.136)
     }
    }
   })
  }
  for(let a of [-9,270])local(0,0,a,0,()=>box(.1,.975,30,.96,13.55,8.53,brick));
 });

 // 现场一侧是连贯的折段廊屋，另一侧是三座蓝瓦亭；顶端另有高塔。
 function pavilion(x,z,y,high=false){
  local(x,z,0,y,()=>{
   const n=high?8:6,r=high?7.64:7.1,h=high?19.8:8.61,t=cos(PI/n)*r,len=2*r*sin(PI/n);
   cyl(0,-6,0,r+.04,6,stone,n);
   for(let i=0;i<n;i++)local(0,0,(i+.5)*360/n-90,0,()=>{
    if(high){
     box(0,0,t-.69,len,5.41,1.39,stone);
     box(0,5.4,t-.64,len,6.73,1.31,brick);
     for(let k of [-1,1]){
      face(k*1.1,5.97,t+.077,1.62,5.41,lite,1,1);
      for(let j=1;j<4;j++)face(k*1.1,5.97+j*1.34,t+.109,1.65,.1,bronze);
      puncture(k*len/4,t-.142,1,len/2+.08,12.06,4.01,h,.847,.16)
     }
    }else{
     for(let s of [-1,1])box(s*(len*.5-.7),0,t-.6,1.44,4,1.24,brick);
     puncture(0,t-.22,1,len+.08,3.46,1.22,h,2.04,.18);
     box(0,3.81,t-.19,4.09,.147,.57,red)
    }
    const b=len/2+.148,f=t+.237;
    quad([-b,h+.35,f],[b,h+.35,f],[b*.69,h+3.14,f*.69],[-b*.69,h+3.14,f*.69],blue,len/4,.94)
   });
   cyl(0,h,0,r+.26,.41,navy,n);cyl(0,h+3.11,0,(r+.26)*.695,.38,0x51759b,n);
   cyl(0,h+3.48,0,(r+.26)*.625,.052,0xbcc6cc,n)
  })
 }
 site(561.6,790,18.5,0,()=>{
  pavilion(-23.66,28,43.86,true);
  const drop=43.97/7;
  for(let i=0;i<7;i++){
   let z=37.18+i*24.5,t=43.97-i*drop,lo=t-drop;
   local(0,z,0,0,()=>{
    const n=36,run=16.3;
    for(let j=0;j<n;j++){
     let b=j*run/n,y=t-drop*j/n;
     box(0,lo-2,b+run/n*.5,24.76,y-lo+2,run/n+.009,paver);
     for(let s of [-1,1])box(s*9.83,y, b+run/n*.5,3.87,.018,run/n,([0,2,3,6,7,9,11,12,14,15].includes(j%18)?0x686765:0xbab9ae));
     face(0,y-.068,b-.022,24.75,.06,0xb0aca3)
    }
    box(0,lo-4.6,20.4,25.2,4.6,8.3,paver);
    for(let s of [-1,1]){
     const x=12.65*s;
     quad([x-.36,lo+.18,16.46],[x+.36,lo+.18,16.46],[x+.36,t+.16,0],[x-.36,t+.16,0],stone,.2,3);
     for(let k of [-.35,.35])quad([x+k,lo-2,.01],[x+k,lo-2,16.46],[x+k,lo+.18,16.46],[x+k,t+.16,.01],brick,4.1,1);
     for(let k of [0,1,2]){
      let H=t-k*drop/3;
      box(15.85*s,H-8,2.72+5.43*k,5.78,7.55,5.45,brick);
      box(15.85*s,H-.49,2.72+5.43*k,5.78,.2,5.45,pitch);
      if(k!==1)tree(15.43*s,2.72+5.43*k,6.65+rand()*2,H-.43)
     }
     if(i%2===0)lamp(12.88*s,20.7,4.82+lo)
    }
   })
  }
  for(let i=0;i<3;i++){
   let z=79+i*49,h=43.97-(i+1)*2*drop;
   pavilion(21,z,h);
   if(i<2)local(21,z,0,h,()=>{
    for(let j=0;j<2;j++){
     let dz=13.5+j*18.5,y=-drop*j;
     quad([-2.11,y+6,dz-9.5],[2.11,y+6,dz-9.5],[2.11,y+6-drop,dz+9.2],[-2.11,y+6-drop,dz+9.2],blue,1,4);
     for(let x of [-2,2])for(let a=0;a<3;a++)box(x,y-6.13,dz-5+a*6,.38,10.76-a*1.99,.53,brick)
    }
   });
   local(-26.5,z-12,0,h,()=>{
    box(0,-6,0,12.3,18.81,47.4,brick);
    face(0,0,23.74,7.72,9.19,wallglass,1,1);
    for(let j=-2;j<=2;j++)box(1.95*j,0,23.95,.22,9.26,.49,bronze);
    for(let k of [3.23,6.03,9.16])box(0,k,23.93,8.13,.16,.52,ink);
    box(0,9.28,23.95,8.8,.25,1.13,trim);
    for(let j=0;j<10;j++)face(0,10.15+.135*j,23.81,7.1,.064,red);
    for(let j=-1;j<2;j++)tree(4.43*j,26.8,4.78+rand()*2.2,null);
    box(0,12.8,0,12.66,.33,47.66,buff);
    plane(0,13.159,0,11.99,47.2,grassRoof);
    box(5.1,13.17,0,3.39,.19,46.81,navy);
    plane(5.1,13.39,0,3.32,46.53,wallglass,.42,4);
    local(0,0,-90,0,()=>{
     face(0,6.8,6.2,44,4.75,wallglass,4,.68);
     for(let j=-5;j<=5;j++)box(j*4.11,5.62,6.44,.77,6.5,.8,brick);
     box(0,6.48,6.59,45.22,.38,1.47,trim)
    })
   })
  }
  box(0,-1,216,46,1.22,25,paver);
  for(let s of [-1,1])for(let j=0;j<4;j++)tree(16.15*s,189+9.5*j,7.4,null)
 })
}
