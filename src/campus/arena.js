// 以建筑档案的中山堂、体育馆正立面及中建海外装饰三馆航拍为依据。
// 底图位置沿用原模型。照片中不可见的侧后窗距、标高和场外设施按外观估计。
export function arena(ctx){
 const {site,local,group,box,face,quad,tri,plane,cyl,row,brick,stone,tile,paver,gray,dark,material,trim,arch,wallglass,pad,stair,white,crest}=ctx;
 const sides=[-1,1],green=0x355a4c,pale=0xe9decb,sill=0xb69675;
 const screen=material('中山堂花砖与格栅',3,(c,f,w,h)=>{
  f(0,0,w,h,'#4e2a22');
  for(let i=0;i<22;i++){
   f(0,i*h/22,w,5,'#aa5d48');
   for(let j=0;j<16;j++)f((j+i%2/2)*16,i*h/22,6,12,'#98523c');
  }
 },256);
 const curtain=material('场馆 · 通高幕墙',12,(c,f,w,h)=>{
  let sky=c.createLinearGradient(0,0,w*.11,h);
  for(let [k,t] of [[0,'#28333e'],[.18,'#60788a'],[.46,'#4c647b'],[.85,'#253d4c'],[1,'#1b2f3a']])sky.addColorStop(k,t);
  f(0,0,w,h,sky);
  for(let j=0;j<6;j++)for(let i=0;i<8;i++){
   let x=i*64,y=j*h/6;
   if((i+j*3)%5===0)f(x,y,64,h/6,'#e9f2ee16');
   if((i*3+j)%7===0)f(x,y,64,h/6,'#071d303d');
   f(x,y,4,h/6,'#172530');f(x,y,64,3,'#23313a')
  }
 });
 curtain.roughness=.36;
 // 石裙和玻璃之间的细分门扇，留出尺度参照。
 function doors(x,z,y,w,n){
  face(x,y,z,w,2.75,wallglass,n/4,.24,0x98a6aa);
  for(let i=0;i<=n;i++){
   let u=x+w*(i/n-.5);
   box(u,y,z+.05,.073,2.76,.1,pale);
   if(i<n)face(u+w/n*.84,y+.84,z+.14,.061,.65,pale)
  }
  box(x,y+2.7,z+.06,w,.108,.1,pale);
 }
 group('11 中山堂');
 site(572.9,654,165,1,()=>{
  pad(95,125);
  box(0,.12,-1.7,61,3.72,93,paver);
  box(0,.17,-3.6,59,7.63,83,stone);
  box(0,7.8,-3.6,59,14.84,83,brick);
  box(0,22.62,-3.6,59.84,.37,83.87,pale);
  box(0,23,-3.6,59.78,.49,83.78,green);
  // 两侧可见的砖肋、双层竖窗与矮层石廊。
  for(let s of sides)local(s*29.5,-3.6,-90*s,0,()=>{
   face(0,.25,.052,81,6.91,wallglass,6,.63,0x718082);
   for(let i=-9;i<=9;i++)box(i*4.46,.16,.84,1.5,7.34,1.95,stone);
   box(0,7.09,.8,83,.72,2.51,stone);
   for(let i=-6;i<=6;i++){
    let x=i*4.42;
    face(x,7.87,.06,3.78,13.42,wallglass,.48,1.33,0xbfcdd5,.74);
    box(x,7.84,.19,.16,13.52,.31,dark);
    box(x-2.21,7.7,.81,1.08,14.34,1.75,brick)
   }
   box(28.73,7.7,.81,1.08,14.34,1.75,brick);
   for(let i of sides)for(let j=0;j<3;j++){
    let x=i*(31.32+j*3.69);
    box(x-1.5,8,.29,.53,13.59,.71,brick);
    face(x,8.68,.062,2.79,11.94,screen)
   }
   box(0,22.02,.73,83.1,.51,1.99,pale);
   for(let j of [-1,1])local(j*18.5,2.51,0,0,()=>stair(0,0,9,8.44,3.61,21,.2))
  });
  box(0,22.89,-2.57,47.11,4.21,86.12,brick);
  for(let s of sides)local(23.57*s,-2.57,-s*90,0,()=>{
   for(let i=-4;i<=4;i++)face(i*8.08,23.52,.052,6.2,3.14,screen);
   box(0,26.86,.11,86,.41,.65,sill);
  });
  // 南北山墙五开间，正面外廊六柱，中间三门。两侧弧拱藏于廊下。
  for(let a of [0,180])local(0,a?-45.1:37.9,a,0,()=>{
   const front=a===0,z=front?6.02:.72;
   face(0,3.82,.071,45.48,16.62,curtain,4,1,0xd8dce2,.58);
   for(let i=-7;i<=7;i++)box(i*3.06,3.87,.28,.25,16.24,.56,0x382722);
   for(let s of sides){
    for(let j=0;j<3;j++){
     const x=s*(24.7+j*1.62);
     face(x,7.79,.072,1.34,12.95,wallglass,.19,1.01,0x8da0af);
     box(x+.86*s,7.68,.39,.39,13.29,.8,brick)
    }
    for(let x of [5.77,14.11,22.14]){
     box(s*x,3.82,z-.66,1.92,20,2.43,brick);
     box(s*x,3.82,z-.63,2.37,2.1,2.93,stone);
     box(s*x,5.87,z-.63,2.46,.22,3,pale);
     box(s*x,20.06,z-.62,2.04,6.12,2.36,brick)
    }
    for(let x of [9.91,18.12]){
     box(s*x,19.62,z-1,6.91,1.41,2.71,brick);
     for(let i=0;i<12;i++){
      const arc=t=>[s*x+3.33*Math.cos(Math.PI*t/12),18.19+1.47*Math.sin(Math.PI*t/12),z+.36];
      let p=arc(i),q=arc(i+1);
      quad(p,q,[q[0],19.71,q[2]],[p[0],19.71,p[2]],brick,.23,.32);
      quad(p,q,[q[0],q[1],z-1.62],[p[0],p[1],z-1.62],0x774437)
     }
    }
   }
   for(let i=-1;i<=1;i++){
    const x=i*9.94;
    arch(x,3.86,.91,i?6.69:8.97,i?5.44:5.83,sill,i?3.15:4.12,.19,4);
    doors(x,1.12,3.85,i?4.41:5.8,i?4:6);
   }
   box(0,20.11,z/2,46.4,6.55,z+.11,brick);
   for(let i=-2;i<=2;i++){
    let x=[0,9.91,18.12][Math.abs(i)]*Math.sign(i),w=i?6.3:9.37;
    face(x,21.56,z+.11,w,3.13,screen);
    box(x,24.68,z+.32,w+.22,.44,.49,brick);
    box(x,21.28,z+.29,w,.21,.47,i?pale:0x764131)
   }
   face(0,21.93,z+.32,2.64,2.64,crest,1,1);
  });
  // 长向双坡绿瓦屋面和下沉百叶。屋顶开槽在斜视航拍中可辨。
  const roofY=x=>36.54-Math.abs(x)*.398;
  for(let s of sides){
   let z=s>0?44.56:-46.53;
   tri([-23.67,26.44,z],[23.67,26.44,z],[0,36.3,z],brick,11.8,2.38);
   for(let j of sides){
    quad([j*6.78,26.72,z+s*.2],[j*20.76,26.72,z+s*.2],[j*20.76,27.28,z+s*.2],[j*6.78,32.79,z+s*.2],screen,4.8,2);
    quad([0,35.66,z+s*.51],[j*23.55,26.26,z+s*.51],[j*23.55,27.08,z+s*.51],[0,36.48,z+s*.51],brick,5.88,.2)
   }
   for(let j=-6;j<=6;j++)box(j*.8,26.52,z+s*.25,.28,8.33-Math.abs(j)*.31,.44,0x874933);
   const pt=(x,z,k=0)=>[x*s,roofY(x)+k,z];
   quad(pt(0,46),pt(25.38,46),pt(25.38,-47.48),pt(0,-47.48),tile,6.35,23.37);
   quad(pt(25.38,46),pt(25.38,-47.48),pt(25.38,-47.48,-.57),pt(25.38,46,-.57),green);
   for(let edge of [-47.48,46])quad(pt(0,edge),pt(25.38,edge),pt(25.38,edge,-.57),pt(0,edge,-.57),green);
   quad(pt(4,35,.06),pt(21.34,35,.06),pt(21.34,-36,.06),pt(4,-36,.06),0x203d38);
   for(let i=0;i<41;i++){
    let u=4.08+i*.428;
    quad(pt(u,35,.15),pt(u+.13,35,.15),pt(u+.13,-36,.15),pt(u,-36,.15),0x547664);
   }
   for(let j=-36;j<=35;j+=7)quad(pt(4,j,.19),pt(21.42,j,.19),pt(21.42,j+.16,.19),pt(4,j+.16,.19),0x789386);
   row(43*s,-42,0,9.5,10,7.2,.25)
  }
  box(0,36.45,-.71,.42,.33,94,green);
  for(let i=0;i<22;i++)box(0,0,44.9+i*.56,62.1+i*.76,3.82-i*.165,.565,paver);
  for(let s of sides)for(let i=0;i<11;i++)box(s*(31.1+i*.47),.16,37.6,1.15,3.58-.31*i,14.1+i*.76,paver)
 });

 group('12 体育馆与游泳馆');
 // 三馆向北临河，正中略凸，屋盖呈浅拱。两座侧馆的天窗为长方形。
 for(let [u,v,w,d,h,main] of [[402.5,619,80,83,18,false],[445,609.8,95,81,24,true],[487.5,618,78,72,17,false]]){
  site(u,v,180,.3,()=>{
   const base=main?5.1:.23,half=w*.5,deep=d*.5;
   box(0,-1.6,0,w+8,1.81,d+8,paver);
   box(0,.2,0,w-8,h-.21,d-7,brick);
   for(let s of sides){
    local(0,0,s>0?0:180,0,()=>{
     const f=deep-3.5;
     face(0,base,f+.046,w*.68,h-base,curtain,6.5,1,0xf6f9ff,.78);
     for(let i=-26;i<=26;i++)face(i*w*.01263,base,f+.1,.115,h-base-.26,0x202d37);
     for(let i=-2;i<=2;i++)doors(i*w*.11,f+.23,base,w*.075,4);
     // 每侧三道窄肋与一道双肋，顶部逐级向檐底展开。
     for(let sign of sides)for(let [k,b] of [[.151,.041],[.228,.015],[.267,.014],[.306,.014],[.37,.073]]){
      let x=sign*k*w,width=w*b,low=base+(h-base)*(k===.37?.25:.32);
      box(x,base,f+1.12,width,low-base,2.35,brick);
      const pt=(j,t,r=1)=>[x+t*width*(.5+.16*j*j),low+j*(h-low),f+.17+r*(2.21+2.18*j*j)];
      for(let i=0;i<5;i++){
       let a=i/5,b=(i+1)/5;
       quad(pt(a,-1),pt(a,1),pt(b,1),pt(b,-1),k===.37?brick:0xdddcd2,width/4,(h-low)/20);
       for(let t of sides)quad(pt(a,t),pt(a,t,0),pt(b,t,0),pt(b,t),k===.37?brick:0xb0afa6,.7,(h-low)/20);
       if(k===.151||k===.37){
        const seam=(j,t)=>{let p=pt(j,t);p[2]+=.03;return p};
        quad(seam(a,-.024),seam(a,.024),seam(b,.024),seam(b,-.024),k===.37?0xb39777:0x909590)
       }
      }
     }
     box(0,base+5.13,f+3.5,w*.48,.57,7.21,0x884a37);
     box(0,base+5.69,f+3.56,w*.48,.087,7.32,0x9d7056)
    });
    local(s*(half-4),0,-90*s,0,()=>{
     let n=Math.floor((d-10)/5);
     face(0,.38,.07,d-15,h-2,wallglass,n/3,2,0x92a5aa);
     for(let i=0;i<=n;i++)box((i/n-.5)*(d-13),.19,.5,1.07,h-.21,1.17,brick);
     box(0,4.9,.68,d-8,.47,2.98,pale)
    })
   }
   const roofY=x=>h+(main?3.15:0)*(1-(x/half)**2),ext=deep+1.7;
   if(main)box(0,h-.04,0,w-9.5,1.38,d-8.2,0x203439);
   const p=(x,z,k=0)=>[x,roofY(x)+k,z];
   const panel=(a,b,d,k,m)=>quad(p(a,d,k),p(b,d,k),p(b,-d,k),p(a,-d,k),m,(b-a)/4,d/2);
   for(let j=0;j<24;j++){
    let a=(j/24-.5)*w,b=a+w/24;
    panel(a,b,ext,1.46,tile);panel(a,b,ext,0,0x233934);
    for(let z of [ext,-ext])quad(p(a,z),p(b,z),p(b,z,1.46),p(a,z,1.46),green);
    for(let dep of [-ext+.12,ext-.12])quad(p(a,dep,1.49),p(b,dep,1.49),p(b,dep+.12,1.49),p(a,dep+.12,1.49),pale);
   }
   for(let s of sides)box(s*half,h,0,.15,1.45,ext*2,green);
   let span=w*(main?.215:.32),len=d*(main?.21:.344),n=main?20:31;
   for(let i=0;i<n;i++){
    let x=span*(2*i/n-1),b=x+span*2/n;
    panel(x,b,len,1.63,i%2?0x34505a:0x405a62);
    panel(x,x+.24,len,1.82,0x98ada3);
    for(let z of [len,-len])quad(p(x,z,1.83),p(b,z,1.83),p(b,z+.28,1.83),p(x,z+.28,1.83),pale);
   }
   if(main){
    box(0,.18,44,113,4.94,20,stone);box(0,5.11,44,113.45,.12,20.4,paver);
    stair(0,54.11,46.5,16.44,5.08,31,.15);
    box(0,.03,75.44,55,.19,10.2,paver);
    for(let s of sides){
     for(let i=0;i<7;i++)face(s*(26.45+i*4.4),.24,54.03,2.46,4.2,wallglass,.28,.46,0x6c7976);
     for(let j=0;j<19;j++)box(s*24.63,.25,54.43+j*.85,1.41,5.09-j*.25,.87,j%3?0x5d8635:0x79964d)
    }
   }else{
    box(0,.12,deep+10,w-8,.16,20,paver);
    for(let i=-3;i<=3;i++){
     box(i*8,.29,deep+11,4.69,.23,14.8,0x739248);
     cyl(i*8,.51,deep+16,.18,3.7,dark,7,.1)
    }
   }
  })
 }
 site(512,635,0,.3,()=>{
  pad(35,59);box(0,.16,0,27,10,50,brick);
  for(let s of sides)local(s*13.5,0,-90*s,0,()=>{
   face(0,.52,.04,46.5,8.83,wallglass,4,.85);
   for(let j=-5;j<=5;j++)box(j*4.52,.21,.44,.9,9.75,1.21,brick)
  });
  ctx.roof(27,50,10,'low')
 })
}

// 看台和跑道边界为示意。保留原标线、照明塔及田径场方向。
export function grandstand({box,face,quad,cyl,stone,trim,white,dark,brick}){
 const sides=[-1,1],rail=0x879a9a;
 for(let j=0;j<10;j++){
  let x=-49-j*.79,h=.47+j*.424;
  box(x,.05,0,.8,h,70,0xbcc2ba);
  for(let k=0;k<8;k++){
   let z=(k-3.5)*8.67,m=(j+k)%4?0x377894:0x70aaba;
   box(x,h+.05,z,.48,.19,7.37,m);box(x-.24,h+.15,z,.094,.39,7.37,m);
   for(let i=-5;i<=5;i++)quad([x-.19,h+.24,z+i*.64],[x+.23,h+.24,z+i*.64],[x+.23,h+.24,z+i*.64+.035],[x-.19,h+.24,z+i*.64+.035],0x244653)
  }
 }
 for(let i=-4;i<=4;i++){
  let z=i*8.67;
  box(-57.2,0,z,.48,7.22,.48,stone);
  quad([-57.1,6.02,z],[-47.8,7.4,z],[-47.8,7.59,z],[-57.1,6.58,z],dark);
  box(-57,5.2,z,.12,1.36,.15,rail)
 }
 box(-57.2,5.4,0,.16,.13,69,rail);
 const a=[-58.1,6.71,-36],b=[-46.62,7.68,-36],c=[-46.62,7.68,36],d=[-58.1,6.71,36];
 quad(a,b,c,d,0x41776b);
 box(-46.62,7.45,0,.21,.31,72.42,trim);
 box(-58.1,6.48,0,.27,.3,72.4,trim);
 for(let s of sides){
  box(49.86,0,s*23,1.68,.67,8.52,0x3a7585);
  box(50.61,.7,s*23,.19,1.39,8.58,rail);
  box(49.52,2.09,s*23,2.61,.13,8.82,0x447e8e);
  for(let i of sides){
   box(s*3.66,0,i*54.18,.08,2.02,.08,white);
   for(let j=0;j<7;j++)box(s*3.66,.23+j*.25,i*53.34,.021,.026,1.65,white);
   cyl(s*34,.08,i*52.5,.045,1.51,white,5);
   face(s*34+.22,1.19,i*52.5,.45,.32,0xf9b337)
  }
  for(let j=-13;j<=13;j++)box(j*.26,.05,s*54.17,.023,1.96,.021,0xeaddc5);
  for(let j=0;j<8;j++)box(0,.24+j*.25,s*54.17,7.31,.018,.022,0xeaddc5);
  for(let i=-9;i<=9;i++){
   const p=(k,h)=>[s*49*Math.sin(k*Math.PI/18),h,s*(42.2+49*Math.cos(k*Math.PI/18))];
   let v=p(i,.04);
   box(v[0],v[1],v[2],.09,1.28,.09,rail);
   if(i<9)for(let k of [.67,1.21])quad(p(i,k),p(i+1,k),p(i+1,k+.078),p(i,k+.078),rail)
  }
 }
}
