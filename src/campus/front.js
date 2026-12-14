// 两侧院楼临中轴的门楼。依据南门近照的中央深凹、两边各五列长窗与顶层窄窗推演。
export function gateway(ctx,roof,sidewall,w,d,style){
 const {box,local,face,plane,quad,glass,wallglass,stone,brick,trim,paver,material}=ctx;
 const z=d/2,base=6.2,top=23.4,h=28.3,slot=8.9,B=w*.5-4.9,metal=0x343539;
 box(0,-.94,0,w+4.5,1.04,d+4,paver);
 box(0,-.4,-3.1,w,base+.4,d-6.2,stone);
 box(0,base,-3.1,w,top-base,d-6.2,brick);
 box(0,top,0,w,h-top,d,brick);
 const screen=material(style+' · 红陶镂空花格',2.4,(c,f,w,h)=>{
  f(0,0,w,h,'#853f31');
  for(let j=0;j<16;j++)for(let i=0;i<12;i++){
   const x=(i+(j%2)*.5)*w/12,y=j*h/16;
   f(x,y,29,19,'#542a25');f(x,y,29,3,'#ba735e');f(x+2,y+16,27,2,'#422723')
  }
 },384,384);
 for(const s of [-1,1]){
  let wing=w/2-slot,x=(w/2+slot)*.5*s;
  box(x,0,z-3.1,wing,base,6.2,stone);box(x,base,z-3.1,wing,top-base,6.2,brick);
  const lo=slot+1.95,dx=(B-lo)/5;
  for(let i=0;i<5;i++){
   const a=s*(lo+(i+.5)*dx);
   face(a,base+.35,z+.05,dx-.61,top-base-.4,glass,.25,1,0xbab7b4);
   for(let j=0;j<4;j++){
    const y=base+.35+j*(top-base-.4)/4;
    box(a,y,z+.22,dx-.66,.61,.45,metal);
    face(a,y+.58,z+.47,dx-.68,.065,0x676361)
   }
   face(a,.79,z+.038,dx-.73,4.63,wallglass,.25,.25,0x8b9396);
   box(a,5.21,z+.1,dx-.63,.15,.65,trim)
  }
  for(let i=0;i<=5;i++){let a=s*(lo+i*dx);
   box(a,base,z+.48,.8,top-base,1.05,brick);
   box(a,0,z+.32,.87,base,.92,stone)
  }
  box(x,base-.27,z+.36,wing,.35,1.45,stone);
  box(s*(w*.5-2.1),base,z+.48,4.2,h-base,1.08,brick);
  box(s*(slot+.88),0,z+.52,1.76,top,1.18,brick);
  box(s*4.8,.14,z-2.15,1.14,20.32,1.7,brick);
  box(s*4.8,.12,z-2.14,1.22,1.1,1.83,stone);
  local(s*w/2,0,-s*90,0,()=>{
   box(0,-.15,0,d,base+.15,.38,stone);
   for(let j=0;j<4;j++){
    let y=base+j*5.51;
    face(s*(z-3.65),y+.41,.08,5.66,4.7,screen);
    for(let k of [-1,1])box(s*(z-3.65)+k*2.97,y,.17,.38,5.5,.42,brick);
    box(s*(z-3.65),y,.12,6,.53,.33,brick)
   }
   face(s*(z-8),base,.04,2.12,h-base,wallglass,.25,1.25);
  });
 }
 const n=21,p=(w-8.2)/n;
 for(let i=0;i<n;i++){
  const x=(i-(n-1)*.5)*p;
  face(x,top+.13,z+.05,p-.57,4.32,glass,.25,.25,0xc8bdb6);
  box(x-p/2,top,z+.45,.67,h-top,.95,brick);
 }
 box(0,top-.45,z+.5,w-.41,.7,1.14,brick);
 box(0,h-.59,z+.52,w,.61,1.11,brick);
 face(0,.22,z-6.115,slot*2,top-.31,wallglass,2,1.25,0x666669);
 for(let k=-3;k<=3;k++)box(k*2.16,.26,z-6,.16,19.6,.42,metal);
 for(let j=0;j<4;j++){
  box(0,top-.79-j*.82,z-.32,slot*2,.46,2.67,brick);
  box(0,top-.825-j*.82,z-.19,slot*2,.09,2.64,0x67372e)
 }
 for(let j=0;j<6;j++)box(0,.09,z+1.88-j*.43,slot*2+.15,.13+j*.14,.44,paver);
 box(0,.07,z-3.27,slot*2,.83,5.9,paver);
 box(0,5.58,z-4.2,8.85,.31,3.91,metal);
 sidewall(w,d,180,base,h,5,style);
 roof(w,d,h,'college')
}
// 湖侧山墙有一条贯通竖窗和一列分层嵌窗。
export function teachingEnd({box,face,wallglass,brick,stone},w,z,H,b,floors){
 const span=w*.4,center=w*.047;
 face(-w*.24,b+.24,z+.07,w*.061,H-.38,wallglass,.25,floors/4,0x6a797c);
 for(let j=0;j<floors;j++){
  const h=H/floors,y=b+j*h;
  face(center,y+.19,z+.09,span,h-.4,wallglass,.75,.25,0x99adb2);
  box(center,y,z+.39,span+.36,.61,.88,brick);
  for(let s of [-1,1])box(center+s*span/2,y,z+.45,.51,h,.96,brick);
 }
 box(0,b+H-.53,z+.38,w,.54,.84,brick);box(0,0,z-.13,w,b,2.27,stone);
 face(center,.21,z+1.02,span,b-.91,wallglass,.75,.25,0x666763)
}
