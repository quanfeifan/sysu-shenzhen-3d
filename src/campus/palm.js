// 用成对小叶和中脉生成透明度图，每片叶沿弧线弯曲，左右半叶的法线分别朝上。
export function palms({material,local,cyl,quad}){
 const {sin,cos,PI}=Math;
 const leaf=material('海枣羽状复叶',1,()=>{},256,1024);
 const cv=leaf.map.image.cloneNode(false),c=cv.getContext('2d');
 const mid=c.createLinearGradient(0,0,0,1024);
 mid.addColorStop(0,'#78964a');mid.addColorStop(.35,'#61893c');mid.addColorStop(.88,'#446927');mid.addColorStop(1,'#867534');
 for(let j=0;j<96;j++){
  const t=(j+.5)/96,s=8+Math.pow(sin(t*PI),.64)*(213+22*sin(52*j)),y=(1-t)*975+40;
  c.fillStyle=j%3===0?'#436131':mid;
  c.beginPath();c.moveTo(0,y+20);c.quadraticCurveTo(s*.45,y-16,s,y-43-33*t);c.quadraticCurveTo(s*.3,y,0,y-10);c.fill()
 }
 c.fillStyle='#a7ab64';c.beginPath();c.moveTo(0,1024);c.lineTo(17,1024);c.lineTo(1,0);c.lineTo(0,0);c.fill();
 leaf.map.image=cv;leaf.map.needsUpdate=true;leaf.alphaTest=.16;
 const bark=material('海枣叶痕',1.38,(c,f,w,h)=>{
  f(0,0,w,h,'#433426');for(let j=0;j<10;j++)for(let i=-1;i<8;i++){
   const x=(i+(j%2)*.5)*w/8,y=j*h/10;
   c.fillStyle=i%3?'#795a3e':'#694e37';
   c.beginPath();c.moveTo(x,y);c.lineTo(x+58,y);c.lineTo(x+47,y+42);c.lineTo(x+24,y+55);c.lineTo(x+8,y+31);c.fill();
   c.strokeStyle='#99724c';c.lineWidth=3;c.stroke()
  }
 });
 // 分段四边形共用连续纵坐标。
 return (x,z,k,strip)=>{
  const h=4.09+.28*sin(k*24),r=.48+.033*cos(k*41);
  cyl(x,.3,z,r,h-.64,bark,14,r*.78);cyl(x,h-.34,z,r*.78,.97,bark,14,.69);
  cyl(x,h+.63,z,.69,.5,bark,14,.34);
  for(let i=0;i<47;i++){
   const a=i*2.39996+k*.69,t=i/47,l=(4.86-3.17*t*t)*(1+.11*cos(a*6));
   const p=(u,v)=>{
    const d=u*l,off=v*.69;
    return [x+cos(a)*d-sin(a)*off,h+.62+u*(3.76+1.63*t)-u*u*(6.14-4.81*t)-Math.abs(off)*.44,z+sin(a)*d+cos(a)*off]
   };
   const tone=[0xc1cfad,0xb9b983,0xadb791,0xaaba76,0xe9ecb4,0xdce2a1][(i+k)%6];
   for(let s of [-1,1])for(let j=0;j<8;j++){
    const u=j/8,v=(j+1)/8;
    strip(p(u,0),p(u,s),p(v,s),p(v,0),leaf,u,v,tone)
   }
  }
 }
}
