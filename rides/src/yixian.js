// 立面校核：搜狐 822520926 图43、44，深圳风物摄影特辑 18–20，
// 建筑档案「和而不同，山水相融」南门、南立面斜视。米制尺寸由照片比例和原校园图推算。
export function yixian(ctx){
 const {site,local,group,box,face,quad,tri,plane,cyl,beam,row,lamp,lawn,pitch,brick,trim,stone,tile,crest,paver,gray,dark,material}=ctx;
 const sides=[-1,1], {sin,cos,PI,abs,min}=Math;
 const cream=0xeee4d3, chalk=0xf5ebde, bronze=0x203739, jade=0x26544d;
 const glaze=material('逸仙楼 · 蓝灰分格玻璃',4,(c,f,w,h)=>{
  const g=c.createLinearGradient(0,0,w*.15,h);
  for(const [a,b] of [[0,'#213c50'],[.22,'#497591'],[.5,'#608aa5'],[.62,'#507a92'],[1,'#193246']])g.addColorStop(a,b);
  f(0,0,w,h,g);
  for(let i=0;i<2;i++){
   f(i*w*.5,0,6,h,'#15242f');f(i*w*.5+6,1,3,h,'#bdd1d747');
   f(i*w*.5+14,h*.35,13,h*.53,'#98b7bd32');
  }
  for(let j=0;j<3;j++){f(0,j*h/3,w,7,'#17262e');f(0,j*h/3+7,w,2,'#bed4d854')}
  f(0,0,w,32,'#0b213538');f(w-5,0,5,h,'#17232e');
 },256,512);
 glaze.roughness=.31;glaze.metalness=.17;
 const grille=material('山花镂空砖和百叶',1.6,(c,f,w,h)=>{
  f(0,0,w,h,'#593329');
  for(let i=0;i<12;i++)for(let j=0;j<8;j++){
   let x=j*w/8+i%2*w/16,y=i*h/12;
   f(0,y,w,9,'#b36851');f(0,y,w,2,'#d39977');
   f(x,y+7,11,15,'#a3614d');f(x,y+7,3,13,'#cc8267');
  }
 },256);
 // 同一断面的弧形洞口，分开建玻璃、深色窗洞、石券与中梃。
 function opening(x,y,z,w,top,style){
  const portal=style==='door', wing=style==='wing', r=w/2, h=top-r-y;
  const depth=portal?.52:.26, t=wing?.13:.21, front=z+depth;
  face(x,y,z,w,h,glaze,w>4?2:1,portal?1:wing?4:5,portal?0x81969d:0xffffff,.69);
  const p=(a,b,d)=>[x+cos(a)*b,y+h+sin(a)*b,z+d];
  for(const s of sides){
   box(x+s*(r+t/2),y,z+depth/2,t,h,depth,stone,0xfffcf6);
   face(x+s*(r-.046),y,z+.04,.092,h,dark);
  }
  for(let j=0;j<16;j++){
   let a=PI*j/16,b=PI*(j+1)/16;
   tri([x,y+h,z],p(a,r,0),p(b,r,0),portal?0x21303a:0x335269);
   quad(p(a,r,0),p(b,r,0),p(b,r,depth),p(a,r,depth),0x766453);
   quad(p(a,r,depth),p(a,r+t,depth),p(b,r+t,depth),p(b,r,depth),j%4===0?0xdbcdb9:cream);
   quad(p(a,r+t,0),p(a,r+t,depth),p(b,r+t,depth),p(b,r+t,0),0xb9a591);
  }
  box(x,y+h-.06,z+.035,w,.105,.13,dark);
  box(x,y,z+.09,wing?.069:portal?.081:.20,h+r,.16,wing||portal?dark:stone);
  if(portal){
   if(abs(x)<9){
    const n=x===0?6:4;
    face(x,y,z+.21,w,2.3,0x223542);
    for(let i=0;i<=n;i++){
     let u=x-r+i*w/n;
     box(u,y,z+.29,.07,2.32,.08,0xc8c7b9);
     if(i<n)box(u+w/n*.82,y+.67,z+.31,.036,.64,.12,cream)
    }
    box(x,y+2.32,z+.29,w,.09,.1,0xd4d6cd);
    for(let i=0;i<12;i++){
     let archPt=(k,d)=>[x-r*cos(k*PI/12),y+2.38+r*.53*sin(k*PI/12)+d,z+.22];
     quad(archPt(i,0),archPt(i+1,0),archPt(i+1,.14),archPt(i,.14),dark)
    }
   }
  }else if(wing){
   // 近照中每道狭窗均由四条深色层间百叶分隔。
   for(let i=0;i<4;i++){
    let at=y+1.35+i*4.15;
    box(x,at,z+.07,w,1.17,.095,0x1c303a);
    for(let k=1;k<6;k++)face(x,at+k*.19,z+.13,w,.032,0x374c53);
    for(let k of [0,.65,2.15])face(x,at+1.18+k,z+.094,w,.086,0x16282f);
    for(let s of sides)face(x+s*(r-.14),at+1.85,z+.088,.054,1.47,0x203239);
    const hand=(i+Math.round(x*5))%3;
    if(hand===0)face(x+w*.22,at+1.65,z+.04,w*.42,1.24,0x293f4a);
   }
  }else{
   for(let i=1;i<15;i++)box(x,y+h*i/15-.043,z+.073,w,.086,.074,0x1d2d32);
   if(w>4)for(let s of sides)box(x+s*r/2,y,z+.076,.079,h+.86*r,.082,0x1d2d32);
   for(let i=1;i<h/.74;i++)face(x,y+i*.74,z+.175,.204,.019,0x8d8177)
  }
  if(!portal)box(x,y,front,w+.12,.1,.24,cream);
 }
 // 北侧退台围合两处小院。背面开窗按相同层距推定。
 function rear(x,z,w,d,base,storeys){
  local(x,z,0,base,()=>{
   let h=storeys*4.15;
   box(0,-base,0,w,base,d,stone);
   box(0,0,0,w,h,d,brick);
   for(let a of [0,90,180,270]){
    const len=a%180?d:w,dep=a%180?w:d,n=Math.round((len-3)/4);
    local(0,0,a,0,()=>{
     face(0,.35,dep/2+.03,len-3,h-1.2,glaze,n,storeys,0xc1d7dd);
     for(let i=0;i<=n;i++)box((i/n-.5)*(len-3),.25,dep/2+.27,.94,h-.46,.73,brick);
     for(let j=1;j<storeys;j++)box(0,j*4.15-.3,dep/2+.17,len-2,.71,.28,bronze)
    })
   }
   box(0,h,0,w+1.7,.42,d+1.7,cream);box(0,h+.42,0,w+1.5,.24,d+1.5,jade);
   box(0,h+.67,0,w-2,.23,d-2,gray);
  });
 }
 function wing(sign){
  const box=(x,...args)=>ctx.box(x*sign,...args),face=(x,...args)=>ctx.face(x*sign,...args);
  // 正面每翼十开间，屋面为镂空遮蔽层与大挑檐。
  box(42,-.64,12,48,12.7,24,stone);
  box(42,11.78,12,48,24.85,24,brick);
  box(42,12,12,48.7,.48,25.8,cream);
  box(61.99,12.3,24.9,7.98,25.53,3.42,brick);
  face(62,14.2,26.632,.89,20.7,0x773e34);
  face(62,14.29,26.66,.64,20.5,stone);
  box(42,36.12,12.94,47.9,1.22,25.9,brick);
  box(42,37.33,12.94,47.9,.42,25.92,cream);
  box(41.3,37.75,10,44.1,3,19.2,dark);
  for(let k=0;k<6;k++)box(42,37.84+.47*k,24.41,47.38,.22,2.12,bronze);
  for(let i=0;i<20;i++)box(19.27+i*2.34,37.72,25.12,.22,3,.9,bronze);
  box(43.7,40.68,12,50.92,.28,31.16,0xb6ac99);
  for(let i=0;i<112;i++)box(19.11+i*.445,40.44,26.1,.134,.28,2.89,bronze);
  for(let i=0;i<3;i++)box(43.7,40.94+.27*i,12,51.27+i*.26,.274,31.74+i*.29,i===1?0xd5cbbb:chalk);
  box(43.7,41.76,12,51.71,.13,32.24,jade);
  for(let i=0;i<10;i++){
   const x=20.02+4*i;
   face(x,12.42,24.028,3,19.85,0x1b2a2d);
   opening(sign*x,12.42,24.09,2.24,31.36,'wing');
   box(x,31.72,24.6,3.23,1,1.25,stone);
   box(x,32.72,24.9,3.19,3.42,1.97,0xb26449);
   if(i>0){
    box(x-2,12.46,25.07,1.07,23.74,2.31,brick);
    box(x-2,12.46,25.16,1.37,1.38,2.45,stone)
   }
   face(x,6.06,24.06,2.92,3.03,glaze,1,.46,0x8c999f,.54);
   box(x-2,5.49,24.9,.93,4.02,2.12,stone);
   box(x,6.04,25.56,2.96,.14,.78,cream);
   for(let d of [-1,0,1])face(x+d*.87,6.16,24.14,.069,2.84,bronze);
  }
  box(39.4,9.1,24.91,41.2,2.99,2.05,stone);
  box(42,11.96,25.56,48.2,.44,2.6,trim);
  // 向前伸出的首层回廊和方形开口
  box(42.44,4.89,29,47.42,.67,10.7,stone);
  box(42.44,5.54,29,47.48,.14,10.82,paver);
  box(42.44,5.61,33.79,47.58,.64,.65,stone);
  box(42.44,6.24,33.79,47.6,.13,.76,trim);
  box(42,.09,26.98,48,4.83,6.16,stone);
  for(let n=0;n<9;n++){
   let x=28.86+n*4.12;
   face(x,.22,30.11,3.34,4.61,glaze,1,.8,0x8b9498,.35);
   box(x-2.06,.12,32.07,1.12,4.81,4.01,stone);
   face(x,3.32,30.19,3.43,1.57,0x372f2b);
   box(x,.2,30.25,.085,3.19,.097,dark);
   for(let s of sides)box(x+s*.17,1.02,30.36,.052,.74,.061,0xb9bdbb)
  }
  box(64.02,.11,32.08,4.06,4.84,4.08,stone);
  box(22.69,.11,32.08,8.19,4.84,4.08,stone);
  local(sign*66,12,-90*sign,0,()=>{
   for(let i=0;i<4;i++){
    let x=-7.5+i*5;
    face(x,12.63,.034,3.11,18.89,glaze,1,5);
    box(x-2.5,12,.51,1,23,1.22,brick)
   }
  });
 }
 function portico(){
  box(0,-.4,12.7,37.8,6.08,42.91,stone);
  box(0,5.63,11,37.64,41.54,33.8,brick);
  box(0,5.63,28,37.76,10.54,5.64,stone);
  box(0,16.12,28.25,38.2,.61,6.34,cream);
  for(const s of sides){
   box(17.02*s,16.7,29,3.69,30.4,4.05,brick);
   face(17*s,18,31.04,.76,25.61,0x783d2c);
   face(17*s,18.09,31.064,.54,25.37,stone);
   for(const [x,w] of [[3.83,1.97],[10.33,1.92]]){
    box(s*x,16.7,29.27,w,30.67,3.61,brick);
    box(s*x,16.7,29.44,w+.25,2.74,3.77,stone);
   }
  }
  for(let i=-2;i<=2;i++){
   let x=[0,6.9,12.93][abs(i)],w=i?3.17:4.86;x*=Math.sign(i);
   opening(x,5.68,30.849,w,i?12.12:13.5,'door');
   face(x,16.72,27.933,w+.81,24.72,0x1d2a2f);
   opening(x,16.72,28,w,i?40.17:40.37,'tall');
  }
  box(0,41.15,29.08,33.1,1.36,2.92,stone);
  box(0,42.48,29.1,33.1,3.63,2.79,0xb45e45);
  box(0,46.05,29.36,37.82,1.26,3.21,brick);
  box(0,47.31,28.5,37.96,.66,5.2,cream);
  // 山花下三块竖向砖饰，中间镂花，三重绿色檐口。
  box(0,46.86,28.9,22.49,3.76,4.86,brick);
  for(const [x,w,n] of [[-7.3,4.66,14],[0,6.08,19],[7.3,4.66,14]]){
   face(x,47.95,31.36,w,1.79,0x804a3b);
   for(let i=0;i<n;i++)box(x-w/2+(i+.5)*w/n,47.95,31.42,.15,1.79,.21,brick);
  }
  box(0,47.08,10,33.4,3.59,38,brick);
  for(let z of [29.09,-9.02])tri([-16.7,50.64,z],[16.7,50.64,z],[0,59.31,z],brick,8.35,2.16);
  for(let s of sides){
   const profile=(x,y,z)=>[s*x,59.26-x*.42+y,z];
   for(let [lo,hi,z] of [[0,2.93,31.45],[4.14,9.32,31.45],[11.64,14.27,29.26]]){
    quad([s*lo,50.57,z],[s*hi,50.57,z],profile(hi,-.55,z),profile(lo,-.55,z),grille,(hi-lo)/1.58,3.72);
   }
   for(let [lo,hi] of [[2.97,4.29],[9.32,11.21]]){
    const z=31.46;
    quad([s*lo,50.56,z],[s*hi,50.56,z],profile(hi,0,z),profile(lo,0,z),brick,.4,1.55);
    for(let x of [lo,hi])quad([s*x,50.56,29.05],[s*x,50.56,z],profile(x,0,z),profile(x,0,29.05),brick,.6,1.52)
   }
   quad(profile(0,-.55,31.49),profile(11.22,-.55,31.49),profile(11.22,.04,31.49),profile(0,.04,31.49),brick,3,.2);
   quad(profile(0,2.19,33.52),profile(22.44,2.19,33.52),profile(22.44,2.19,-10.9),profile(0,2.19,-10.9),tile,5.61,11);
   quad(profile(0,.43,33.52),profile(22.44,.43,33.52),profile(22.44,.43,-10.9),profile(0,.43,-10.9),0x213e38);
   for(let j=0;j<3;j++){
    let z=33.1+.21*j,y=.42+j*.59;
    quad(profile(0,y,z),profile(22.44,y,z),profile(22.44,y+.59,z),profile(0,y+.59,z),j%2?0x214942:jade);
    quad(profile(0,y,z),profile(22.44,y,z),profile(22.44,y,z-.22),profile(0,y,z-.22),0x1b302a);
   }
   quad(profile(22.44,.42,-10.9),profile(22.44,.42,33.52),profile(22.44,2.19,33.52),profile(22.44,2.19,-10.9),jade);
   quad(profile(0,.43,-10.9),profile(22.44,.43,-10.9),profile(22.44,2.19,-10.9),profile(0,2.19,-10.9),jade)
  }
  box(0,61.34,11.31,.52,.27,44.6,jade);
  face(0,52.44,31.53,3.7,3.7,crest,1,1);
 }
 const bark=material('枣椰树鳞状树皮',1.5,(c,f,w,h)=>{
  f(0,0,w,h,'#46382a');
  for(let i=0;i<12;i++)for(let j=-1;j<8;j++){
   let x=(j+.5*(i%2))*w/8,y=i*h/12;
   f(x,y,30,17,'#6f533b');f(x,y,28,5,'#977556');
   f(x+8,y+15,16,4,'#624834')
  }
 },256);
 function palm(x,z,k){
  const h=4.4+.58*sin(k*24),r=.43+.043*cos(k*41);
  cyl(x,.32,z,r,h-.6,bark,9,r*.8);
  cyl(x,h-.28,z,r*.8,.86,bark,9,.61);
  cyl(x,h+.58,z,.61,.54,0x725633,9,.33);
  for(let i=0;i<22;i++){
   const a=i*2.4+k*.69,t=i/22,l=(3.36-1.89*t*t)*(1+.12*cos(a*6));
   // 复叶在中央隆起，老叶向下弯，顶端新叶上举。
   const point=(u,s)=>{
    const offset=s*.46*sin(PI*(u*.92+.064));
    const y=h+.48+u*(3.28+1.07*t)-u*u*(4.88-3.74*t)-abs(offset)*.47;
    return [x+cos(a)*u*l-sin(a)*offset,y,z+sin(a)*u*l+cos(a)*offset]
   };
   for(let j=0;j<6;j++)for(let s of sides){
    let t0=j/6,t1=(j+1)/6,colour=[0x437233,0x5d8030,0x809636,0x698b33,0x3c682b][(i+k+(s===1?0:1))%5];
    const b=point(t0,0),d=point(t1,0),p=point(t0+.065,s*.38),q=point(min(1,t1+.062),s);
    quad(b,d,q,p,colour,1,1,0xffffff,.73);
    tri(b,point(t0+.038,s),p,colour);
   }
  }
 }
 function plaza(){
  box(0,-.27,73,118,.46,78,paver);box(0,-.36,145,112,.55,66,paver);
  // 台阶中央留宽阔踏面，两边嵌入斜坡绿带。
  const run=15.65, count=36, rise=5.49;
  for(let j=0;j<count;j++){
   let z=34+(j+.5)*run/count,y=5.68-j*rise/count;
   box(0,0,z,38.3,y,run/count+.002,paver);
   face(0,y-rise/count,z+run/(2*count)+.006,38.3,.072,0xb6b3aa)
  }
  for(let s of sides){
   for(let [x,w,m,dh] of [[19.53,.81,stone,.71],[21.39,2.98,0x6f9032,.93],[23.24,.81,stone,.71]]){
    let a=s*(x-w/2),b=s*(x+w/2),z=34+run;
    quad([a,.19+dh,z],[b,.19+dh,z],[b,5.68+dh,34],[a,5.68+dh,34],m,w/4,4);
    for(let edge of [a,b])quad([edge,.18,34],[edge,.18,z],[edge,.19+dh,z],[edge,5.68+dh,34],m,run/5,1);
    face(s*x,.19,z,w,dh,m)
   }
   for(let i=0;i<33;i++)box(s*(20.85+sin(i*6.8)*.74),5.89-i*.158,34+i*.47,1.08+.25*sin(i),.85,1.03,i%3?0x789938:0x6b8f31);
   lawn(s*29.7,106,7.82,112);lawn(s*46.3,106,10.3,112);
   for(let j=0;j<7;j++)lamp(s*32.51,54+j*17,5.1);
   for(let j=0;j<14;j++){
    let z=55+j*8;
    box(s*25.7,.2,z,.44,.37,.44,gray);box(s*25.7,.57,z,.32,.48,.32,cream);
    box(s*25.7,1.04,z,.36,.17,.36,bronze)
   }
   for(let j=0;j<3;j++)box(s*(21.2+j*1.1),.185,108,.12,.02,116,gray);
   for(let j=0;j<12;j++)box(s*37.3,.191,55+j*9.5,7.2,.01,.21,gray);
  }
  lawn(0,119,40,85);
  for(let i=0;i<10;i++)plane(0,.34,80.75+i*8.5,40,8.5,pitch,2.4,.51,i%2?0xfaffdf:0xe6eeb9);
  // 日晷盘面按倾角展开，刻度、投影针与轴线独立构造。
  cyl(0,.2,62,9.8,.17,gray,64);cyl(0,.37,62,8.9,.16,paver,64);
  for(let i=0;i<24;i++)local(0,62,i*15,.54,()=>box(0,0,7,.14,.025,2.6,0x91724b));
  cyl(0,.52,62,2.1,.55,stone,18);cyl(0,1.07,62,1.35,1.2,gray,16,.88);
  const dial=(a,r,k)=>[r*cos(a),2.55-r*sin(a)*.82+k*.57,62+r*sin(a)*.57+k*.82];
  for(let i=0;i<48;i++){
   let a=i*PI/24,b=(i+1)*PI/24;
   tri(dial(0,0,0),dial(b,1.91,0),dial(a,1.91,0),0xd9bf8a);
   quad(dial(a,1.91,0),dial(b,1.91,0),dial(b,1.91,-.15),dial(a,1.91,-.15),0x8a6336);
   quad(dial(a,1.91,.02),dial(a+.022,1.91,.02),dial(a+.022,i%2?1.67:1.36,.02),dial(a,i%2?1.67:1.36,.02),0x654031)
  }
  for(let s of sides)tri(dial(0,.055*s,0),dial(0,0,2.27),dial(PI/2,.46,0),0x885a2d);
  // 三面旗在风中延展。
  for(let i=-1;i<=1;i++){
   let x=i*3.38,h=i?19.25:20.1;
   cyl(x,.2,54,.39,.34,gray,12);cyl(x,.5,54,.112,h,0xb4b6af,9,.066);
   const point=(u,v)=>[x-u*2.83,h-.33-1.88*v-.28*u,54+.32*sin(7*u-.5*v+i)];
   for(let k=0;k<10;k++)quad(point(k/10,0),point((k+1)/10,0),point((k+1)/10,1),point(k/10,1),i?0xf8f4e9:0xdb1620,1,1,0xffffff,.88);
   if(!i)for(let [u,v,r] of [[5,5,3],[10,2,1],[12,4,1],[12,7,1],[10,9,1]]){
    let star=(j,d)=>{let a=j*PI/5-PI/2,[x,y,z]=point((u+d*cos(a))/30,(v+d*sin(a))/20);return [x,y,z+.026]};
    for(let k=0;k<10;k++)tri(star(0,0),star(k,k%2?r*.4:r),star(k+1,k%2?r:r*.4),0xffd02e)
   }
  }
  group('18 校园林木');
  for(let s of sides)for(let j=0;j<12;j++){
   palm(s*29.3,54+j*9.4,j+(s>0?1:23));palm(s*43.4,54+j*9.4,j+(s>0?12:35))
  }
  group('01 逸仙楼与日晷广场')
 }
 function gate(){
  const name=material('南门校名石',1,(c,f,w,h)=>{
   f(0,0,w,h,'#f2e2c7');
   for(let i=1;i<22000;i++)f(w*(.5+.5*sin(i*5.772)),h*(.5+.5*cos(i*4.626)),1+i%5,1,i%2?'#8a6c4922':'#fefff760');
   c.font='bold 86px KaiTi, STKaiti, serif';c.textAlign='center';
   for(let i=0;i<4;i++){
    c.fillStyle='#9b3628';c.fillText('中山大学'[i],w/2+(i-1.5)*109,101);
    c.fillStyle='#c93930';c.fillText('中山大学'[i],w/2+(i-1.5)*109,99)
   }
  },1024,128);
  box(0,-.21,177,117,.53,21,paver);
  for(let i=0;i<2;i++)for(let j=0;j<54;j++){
   const a=j*PI/27,b=(j+1)*PI/27,pt=(t,y)=>[(10.5-i*.28)*cos(t),y,179+(4.65-i*.19)*sin(t)];
   quad(pt(a,.32),pt(b,.32),pt(b,.5+i*.16),pt(a,.5+i*.16),i?0x6c7632:gray);
   tri([0,.5+i*.16,179],pt(a,.5+i*.16),pt(b,.5+i*.16),i?0x864c29:stone)
  }
  for(let i=0;i<218;i++){
   let a=i*2.4,t=Math.sqrt((i+1)/218);
   tri([9.9*t*cos(a)-.41,.66,179+4.13*t*sin(a)],[9.9*t*cos(a)+.36,.67,179+4.13*t*sin(a)],[10*t*cos(a),.85+.16*sin(a),179+4.21*t*sin(a)],i%2?0xa44f29:0x79532a)
  }
  for(let s of sides){
   quad([-6.73,.65,179+s*.67],[6.73,.65,179+s*.67],[6.46,2.14,179+s*.52],[-6.46,2.14,179+s*.52],s>0?name:0xe9d9bf,1,1);
   quad([s*6.73,.65,178.33],[s*6.73,.65,179.67],[s*6.46,2.14,179.52],[s*6.46,2.14,178.48],0xd5c4ad);
   local(s*22.8,179,0,.32,()=>{
    for(let x of [-5.28,0,5.28])for(let z of [-2.57,2.57]){
     box(x,0,z,1,.72,1,stone);box(x,.7,z,1.1,.12,1.1,cream);box(x,.8,z,.85,3.95,.85,brick)
    }
    box(0,4.7,0,11.82,.27,6.25,cream);box(0,4.96,0,11.6,.53,6.17,brick);
    box(0,5.48,0,13.21,.26,7.89,chalk);
    for(let j=0;j<2;j++){
     let y=5.76+1.21*j,a=6.96-j*1.35,b=4.3-j*1.45,h=j?1.67:1.01;
     for(let i of sides){
      quad([-a,y,i*b],[a,y,i*b],[a-1.6,y+h,i*(j?0:b-1.56)],[-a+1.6,y+h,i*(j?0:b-1.56)],tile,a/2,.73);
      if(j)tri([i*a,y,b],[i*a,y,-b],[i*(a-1.6),y+h,0],tile,b/2,.81);
      else quad([i*a,y,b],[i*a,y,-b],[i*(a-1.6),y+h,-b+1.56],[i*(a-1.6),y+h,b-1.56],tile,b/2,.6);
      box(0,y-.12,i*b,2*a,.17,.19,cream);box(i*a,y-.12,0,.19,.17,2*b,cream);
     }
     if(!j)box(0,y+.91,0,10.7,.45,5.6,brick)
    }
    box(0,8.57,0,8.48,.18,.27,jade);
    box(0,0,0,3.67,3.7,4.29,glaze);box(0,3.7,0,4.16,.26,4.52,trim)
   });
   for(let j=0;j<10;j++){
    let x=s*(7.46+j*1.035);
    box(x,.32,178.76,.088,1.34,.18,0x747f7e);
    for(let d of sides)quad([x,.47,178.74],[x+.06*s,.47,178.74],[x+d*s*.96+.06*s,1.48,178.74],[x+d*s*.96,1.48,178.74],0x576467)
   }
  }
  plane(0,2.14,179,12.92,1.04,0xffebcd)
 }
 group('01 逸仙楼与日晷广场');
 site(638,870,-15,0,()=>{
  box(0,-2,0,143,2.19,66,paver);
  rear(0,-23,112,13,4.6,4);
  rear(0,-12,18,10,4.6,4);
  for(let s of sides){
   rear(s*53,-9,20,19,4.6,5);
   wing(s)
  }
  portico();
  plaza();
  group('17 南门与校园小品');
  gate();
 });
}
