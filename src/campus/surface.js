// 尺度与原 UV 一致。分别生成漫反射图和凸起的收边法线，避免贴图在斜视时变成高频线。
import * as T from 'three';
export function finishes({brick,stone,paver,tile,sunroof,blue}){
 let seed=16181;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function renew(m,W,H,fun){
  const im=m.map.image; im.width=W;im.height=H;
  let ctx=im.getContext('2d'),f=(x,y,a,b,col)=>{ctx.fillStyle=col;ctx.fillRect(x,y,a,b)};
  fun(ctx,f,W,H);m.map.anisotropy=12;m.map.needsUpdate=true
 }
 function finish(m,nX,nY,color,joint,depth,shift){
  const N=m===brick?1536:1024,clay=m===brick;
  const normal=document.createElement('canvas');normal.width=normal.height=N;
  const nc=normal.getContext('2d'),image=nc.createImageData(N,N),d=image.data;
  renew(m,N,N,(ctx,f,w,h)=>{
   let W=N/nX,H=N/nY,sg=clay?2.55:1.9;
   f(0,0,N,N,joint);
   for(let j=0;j<nY;j++)for(let i=0;i<nX;i++){
    let v=(rand()-.5)*(clay?30:15),k=rand(),a=color.map((c,index)=>Math.round(c+v*(index===2?.82:1)+(clay?(k-.5)*[7,4,11][index]:0)));
    const str='rgb('+a.join(',')+')';
    const x=(i+(j%2)*shift)*W,y=j*H;
    for(let s of x+W>N?[x,x-N]:[x]){
     f(s,y,W-sg,H-sg,str);
     f(s,y,W-sg,1.5,'#fff1cf46');f(s,y,1,H-sg,'#fff8dd2c');
     f(s,y+H-sg-1.8,W-sg,1.8,'#280e0a53');f(s+W-sg-1.5,y,1.5,H-sg,'#32201d3f');
     if(clay)for(let k=0;k<15;k++)f(s+rand()*W*.45,y+rand()*H,rand()*W*.54,rand()*1.8,rand()>.5?'#efb19326':'#42232424')
    }
   }
   const img=ctx.getImageData(0,0,N,N),c=img.data;
   const slope=(v,L)=>v<sg?1-v/sg:v>L-2*sg&&v<L-sg?-(v-L+2*sg)/sg:0;
   for(let y=0;y<N;y++){
    const dy=y%H,ofs=(Math.floor(y/H)%2)*shift*W,ny=depth*slope(dy,H);
    for(let x=0;x<N;x++){
     const i=(y*N+x)*4,dx=(x+ofs)%W;
     let r=rand()-.5,s=rand()-.5,noise=(r+s)*(clay?14:20)+(rand()>.989?32:0);
     c[i]+=noise;c[i+1]+=noise;c[i+2]+=noise;
     const u=-depth*slope(dx,W)+r*.055,v=ny+s*.055,p=127/Math.hypot(u,v,1);
     d[i]=128+p*u;d[i+1]=128+p*v;d[i+2]=128+p;d[i+3]=255
    }
   }
   ctx.putImageData(img,0,0)
  });
  nc.putImageData(image,0,0);
  const tex=new T.CanvasTexture(normal);tex.name=m.name+' · 倒角法线';tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=8;
  m.normalMap=tex;m.normalScale.setScalar(.69);m.roughness=clay?.78:.88;
 }
 finish(brick,16,48,[157,77,63],'#a78170',.79,.5);
 finish(paver,8,12,[192,190,182],'#8d8981',.48,.5);
 finish(stone,6,12,[218,205,185],'#a69886',.44,0);
 for(let m of [tile,blue]){
  let green=m===tile;
  renew(m,1024,1024,(c,f,w,h)=>{
   for(let j=0;j<16;j++)for(let i=0;i<24;i++){
    const x=w*i/24,y=h*j/16,s=w/24,g=c.createLinearGradient(x,0,x+s,0);
    const tones=green?['#264838','#608562','#416947','#315b46','#1e4035']:['#192b51','#46619a','#324c84','#263d74','#172848'];
    tones.forEach((v,k)=>g.addColorStop([0,.22,.46,.75,1][k],v));
    f(x,y,s+1,64,g);f(x,y,s,63,rand()>.45?'#bcccac12':'#0717190d');
    f(x,y+60,s+1,4,'#09181766');f(x+2,y+56,s-4,3,'#fef2cf36')
   }
  });m.roughness=green?.57:.5
 }
 renew(sunroof,512,512,(c,f,w,h)=>{
  f(0,0,w,h,'#4e5a52');
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
   const x=i*128,y=j*128;f(x+2,y+2,124,124,['#657765','#788574','#626f64','#868e7d'][Math.floor(rand()*4)]);
   for(let k=0;k<8;k++)f(x+16*k,y+3,3,121,'#3b49433f')
  }
  for(let i=0;i<5;i++){f(i*128,0,6,h,'#23322b87');f(i*128+3,0,5,h,'#bac0ae')}
 });
}
