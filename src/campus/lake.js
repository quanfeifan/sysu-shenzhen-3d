// 济世桥和仙湖。轮廓直接沿用水面边界；细节参考学校实景图集和《中新网》
// 2024-04-03 的校园记录。桥跨、雾泉与汀岸的尺度按图面和近照估算。
export function makeLake(ctx){
 const {material,local,site,box,quad,plane,tri,cyl,tree,ln,paver,white}=ctx;
 const {abs,sin,cos,PI,atan2,hypot,floor}=Math, tau=PI*2;
 const sides=[-1,1], stone=0xeae8df, limestone=0xdedbd3, ash=0x9d9993;
 let seed=201912;
 function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const range=(a,b)=>a+(b-a)*rnd(),pick=list=>list[floor(rnd()*list.length)];
 const timber=material('亲水平台木板',2.7,(c,f,w,h)=>{
  f(0,0,w,h,'#634d41');
  for(let i=0;i<16;i++){
   let x=i*w/16;
   f(x,0,w/16-1.7,h,pick(['#965f47','#a66e50','#98694e','#91664e']));
   for(let j=0;j<105;j++)f(x+rnd()*w/16,rnd()*h,.7,range(8,90),pick(['#e7c28942','#38342c46']));
   for(let y of [.09,.91])f(x+w/32,h*y,1.7,2,'#715446');
  }
 });

 // 济世桥拱背与拱腹分别取曲线，桥脚在岸上收平。栏杆按近照分大望柱和小栏杆。
 site(354.2,927.7,42,0,()=>{
  const half=21.8,N=16,span=2*half/N;
  const top=z=>.34+4.45*(1-(abs(z)/half)**1.45);
  const under=z=>top(z)-.99-1.31*(abs(z)/half)**1.69;
  function ribbon(x,a,b,width,lo,hi,m){
   const l=x-width/2,r=x+width/2,A=top(a),B=top(b);
   quad([l,A+hi,a],[l,B+hi,b],[r,B+hi,b],[r,A+hi,a],m);
   quad([l,A+lo,a],[r,A+lo,a],[r,B+lo,b],[l,B+lo,b],m);
   for(const u of [l,r])quad([u,A+lo,a],[u,B+lo,b],[u,B+hi,b],[u,A+hi,a],m);
  }
  for(let i=0;i<N;i++){
   const a=-half+i*span,b=a+span;
   for(let j=0;j<4;j++){
    const z=a+j*span*.25,v=z+span*.25,y=top(z),t=top(v),r=under(z),k=under(v);
    quad([-3.1,y,z],[-3.1,t,v],[3.1,t,v],[3.1,y,z],paver,.087,.83);
    quad([-3,r,z],[3,r,z],[3,k,v],[-3,k,v],0xb5b3ad);
    for(let s of sides){
     const x=3*s;
     quad([x,r,z],[x,k,v],[x,t,v],[x,y,z],stone);
     quad([x+s*.021,r+.055,z],[x+s*.021,k+.055,v],[x+s*.021,k+.112,v],[x+s*.021,r+.112,z],0xc3c1ba);
    }
   }
   for(let s of sides){
    const x=s*2.949;
    ribbon(x,a,b,.42,-.17,.142,limestone);
    ribbon(x,a,b,.22,1.004,1.15,stone);
    for(let j=1;j<9;j++){
     const z=a+j*span/9,y=top(z);
     box(x,y+.115,z,.114,.91,.11,stone);
     box(x,y+.131,z,.15,.116,.145,limestone);
     box(x,y+.906,z,.139,.105,.139,stone);
    }
   }
  }
  for(let i=0;i<=N;i++){
   const z=-half+i*span,h=top(z);
   for(let s of sides){
    let x=s*2.949;
    box(x,h-.02,z,.364,1.33,.37,stone);
    box(x,h-.08,z,.448,.4,.47,limestone);
    box(x,h+1.205,z,.405,.067,.402,0xcac8c4);
    box(x,h+1.275,z,.437,.073,.427,stone);
    cyl(x,h+1.342,z,.19,.105,stone,8,.096);
    cyl(x,h+1.447,z,.1,.072,stone,8,.054);
   }
  }
  for(let s of sides){
   box(0,-.24,s*(half-.91),6.69,.59,2.43,limestone);
   for(let j=0;j<3;j++)box(0,-.11,s*(half+.51+.42*j),6.81,.48-j*.105,.43,paver);
  }
 });

 // 护岸河卵石由不规则双环生成，沿水线压入地面，避免悬空的石球。
 function rock(x,z,r,H,base=.079){
  const hue=pick([0x927866,0x867266,0x928b80,0xb49d82,0x8f806d,0x786c61,0xbbad92]);
  const a=range(0,PI),p=range(.56,.89),low=[],high=[];
  for(let i=0;i<6;i++){
   const t=tau*i/6+a,x1=r*cos(t)*range(.86,1.14),z1=r*sin(t)*p;
   low.push([x+x1,base,z+z1]);high.push([x+x1*.74,base+H*range(.64,.93),z+z1*.7]);
  }
  for(let j=0;j<6;j++){
   const k=(j+1)%6;
   quad(low[k],low[j],high[j],high[k],hue,1,1,white,.49);
   tri(high[k],high[j],[x,base+H,z],hue);
  }
 }
 function reed(x,z,r){
  const n=floor(range(8,14));
  for(let j=0;j<n;j++){
   const t=tau*j/n,w=r*range(.044,.097),h=r*range(.57,1.19),d=r*range(.2,.85);
   const px=cos(t),pz=sin(t),m=pick([0x729443,0x577d39,0x719849,0x8eaa48,0x567933]);
   const a=[x,.101,z],b=[x+px*d*.35-pz*w,.19+h*.67,z+pz*d*.35+px*w];
   const c=[x+px*d,.19+h,z+pz*d],e=[x+px*d*.35+pz*w,.19+h*.67,z+pz*d*.35-px*w];
   quad(a,b,c,e,m,1,1,white,.66);
  }
 }
 // 沿顺时针闭合的水面采样，法向 d>0 为岸外陆地侧。
 const n=ln.length;
 function bank(t,d=0){
  const i=floor(t),f=t-i,a=ln[(i+n)%n],b=ln[(i+n+1)%n];
  const u=b.x-a.x,v=b.z-a.z,L=hypot(u,v);
  return [a.x+u*f+v*d/L,a.z+v*f-u*d/L];
 }
 for(let i=0;i<n;i++){
  if(i>=36&&i<=40||i>=170&&i<=173||i>=68&&i<=72||i>=134&&i<=138)continue;
  const [u,v]=bank(i,.24),[x,z]=bank(i+1,.24);
  quad([u,-.14,v],[x,-.14,z],[x,.285,z],[u,.285,v],0x918674,1,1,white,.52);
  const a=bank(i,-.09),b=bank(i+1,-.09);
  quad([a[0],.266,a[1]],[b[0],.266,b[1]],[x,.285,z],[u,.285,v],0xb3a889);
  const stony=i>46&&i<148;
  if(stony||rnd()<.28){
   for(let j=0;j<(stony?6:3);j++){
    const [xx,zz]=bank(i+rnd(),range(-.84,.28));
    rock(xx,zz,range(.22,.68),range(.18,.5));
   }
  }
  const onDeck=i>=42&&i<=94||i>140&&i<164;
  if(rnd()<.42)for(let j=0;j<3;j++){
   const [xx,zz]=bank(i+rnd(),onDeck?range(3.35,4.21):range(.02,1.1));
   reed(xx,zz,range(.42,1.13));
  }
  if(i%4===0&&(i<34||i>42&&i<66||i>74&&i<94||i>177)){
   const [a,b]=bank(i,onDeck?5.16:range(3.35,6.4));
   tree(a,b,range(4.6,7.4),0,range(.74,1.02));
  }
 }
 function path(start,end){
  for(let i=start;i<end;i++){
   const a=bank(i,-.26),b=bank(i+1,-.26),c=bank(i+1,2.48),d=bank(i,2.48);
   const pt=(p,h)=>[p[0],h,p[1]];
   quad(pt(a,.48),pt(b,.48),pt(c,.48),pt(d,.48),timber,1.65,1);
   quad(pt(a,.13),pt(b,.13),pt(b,.48),pt(a,.48),0x844d35);
   quad(pt(d,.016),pt(c,.016),pt(c,.48),pt(d,.48),0x643c2b);
   const [u,v]=bank(i,-.1),[x,z]=bank(i+1,-.1);
   local((u+x)/2,(v+z)/2,atan2(z-v,x-u)*180/PI,0,()=>{
    const L=hypot(x-u,z-v);
    box(0,.975,0,L+.017,.112,.15,stone);
    for(let j=0;j<2;j++){
     const X=(j-1)*L/2;
     box(X,.39,0,.22,.9,.22,limestone);
     box(X,1.137,0,.23,.054,.23,0xc8c7c1);
     box(X,1.191,0,.237,.138,.237,stone);
     box(X,.456,0,.25,.087,.25,ash);
     box(X+L*.25,.462,0,.12,.52,.12,limestone);
    }
   });
  }
  for(let i of [start,end]){
   let [x,z]=bank(i,-.1);
   box(x,.4,z,.241,.94,.241,stone);
   const [u,v]=bank(i,1.1),[a,b]=bank(i,2.48);
   local(u,v,atan2(b-v,a-u)*180/PI,0,()=>{
    box(0,.008,0,2.74,.462,.148,0x674535);
    const dir=i===start?-1:1;
    for(let j=0;j<3;j++)box(0,.003,dir*(.24+.39*j),2.78,.357-.11*j,.406,paver);
   });
  }
 }
 path(42,68);path(72,96);path(140,164);
 // 成簇的浮叶与出水花苞。
 for(let i of [9,12,28,31,48,59,63,75,87,111,121,125,131,145,152,164,180,189,191]){
  const [x,z]=bank(i,-2.05);
  for(let j=0;j<16;j++){
   const a=x+range(-1.51,1.51),b=z+range(-1.46,1.46),r=range(.09,.31);
   const col=pick([0x7b9951,0x778841,0x627f39,0x8b9f51]),y=.213+rnd()*.02;
   const point=t=>[a+cos(t)*r,y,b+sin(t)*r*.84];
   for(let k=0;k<8;k++)tri([a,y-.012,b],point(k*.73),point((k+1)*.73),col);
   if(j%7===1)cyl(a,y,b,.042,.136,0xf2bbad,6,.013);
  }
 }
 // 临近北侧教学楼的浅滩分级叠石，中央留几处水口。
 for(let step of [0,1,2]){
  let i=76+step*3,u=131-step*3;
  let [a,b]=bank(i),[x,z]=bank(u);
  for(let j=0;j<52;j++){
   const t=rnd();
   if(t>.39&&t<.47)continue;
   rock(a+(x-a)*t+range(-.54,.54),b+(z-b)*t+range(-.66,.66),range(.19,.53),range(.19,.47));
  }
 }
 // 中段横桥和浅水喷泉。喷流由沿抛物线逐渐变细的水股与散落水滴组成。
 const spray=material('喷泉水花',1);spray.transparent=true;spray.opacity=.57;spray.depthWrite=false;
 site(413.7,933,-14,0,()=>{
  box(0,-.22,0,14,.9,26,paver);
  for(let side of sides){
   let u=6.79*side;
   for(let i=0;i<=10;i++){
    const z=(i-5)*2.55;
    box(u,.65,z,.217,1.16,.217,limestone);
    box(u,1.798,z,.268,.087,.268,stone);
    cyl(u,1.884,z,.123,.118,stone,7,.049);
    if(i===10)continue;
    box(u,1.598,z+1.275,.136,.12,2.56,stone);
    box(u,.704,z+1.275,.145,.107,2.56,limestone);
    for(let j=1;j<9;j++)box(u,.792,z+j*2.55/9,.072,.819,.074,limestone);
   }
   for(let i=0;i<3;i++)box(0,-.08,(13.22+i*.38)*side,14,.64-i*.178,.398,paver);
  }
  box(0,.68,0,8.89,.231,14.34,0xb1a79b);
  box(0,.907,0,8.66,.092,14.1,limestone);
  plane(0,1,0,8.34,13.82,0x4f8082);
  for(let i=-2;i<=2;i++)for(let j=-3;j<=3;j++){
   const x=i*1.75,z=j*1.85,H=(3.27-abs(i)*.48-abs(j)*.24)*range(.83,1.07);
   cyl(x,.994,z,.081,.084,0xa0adb1,6,.053);
   for(let t=0;t<6;t++){
    const a=t*tau/6+range(-.28,.28),v=range(.22,.55),h=H*range(.79,1.12);
    const p=(f,r)=>[x+cos(a)*v*f+sin(a)*r,1+4*h*f*(1-f),z+sin(a)*v*f-cos(a)*r];
    for(let k=0;k<5;k++){
     const f=k/5,g=(k+1)/5,r=.012*(1.6-f);
     quad(p(f,-r),p(f,r),p(g,r),p(g,-r),spray,1,1,0xd2ebef);
    }
    for(let k=0;k<5;k++){
     const [u,y,vv]=p(rnd(),range(-.109,.118));
     tri([u-.012,y,vv],[u+.012,y,vv],[u,y+.066,vv+.022],0xe1f1ee);
    }
   }
  }
 });
}
