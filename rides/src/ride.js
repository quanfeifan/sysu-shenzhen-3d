import {pig} from './pig.js';
import {basis,L,path} from './descent.js';
export function ride({T,scene,renderer,camera,target,lighting,draw,campus,lightPreset}){
 campus.getObjectByName("19 林荫道与街景").visible=false;let bike=pig();scene.add(bike.root);
 const V=T.Vector3,up=new V(0,1,0),clamp=(a,l,h)=>Math.max(l,Math.min(h,a));
 const cuts=[0,5,10,14,19,23,28,32,36];
 let last=-1;
 const dist=t=>t<0?22+t*2.5:22+(L-88)*(t/36-.044*Math.sin(t*Math.PI/18));
 const pos=d=>basis(d).p.addScaledVector(basis(d).r,1.38);
 const dir=d=>pos(d+1.8).sub(pos(d-1.8)).normalize();
 const canvas=document.createElement('canvas');canvas.width=innerWidth;canvas.height=innerHeight;
 const c=canvas.getContext('2d',{alpha:false});
 window.frame=clock=>{
  let t=clock-4;
  let i=t<0?8:cuts.findIndex(k=>k>t)-1,u=(t-cuts[i])/(cuts[i+1]-cuts[i]),s=dist(t),p=pos(s),f=dir(s),r=new V(f.z,0,-f.x).normalize(),normal=f.clone().cross(r);
  const curve=dir(s+5).sub(dir(s-5)).dot(r)/10,vel=dist(t+.5)-dist(t-.5),bank=clamp(-Math.atan(vel*vel*curve/9.81),-.43,.43);
  bike.root.position.copy(p);bike.root.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(r,normal,f));bike.update(t,s,bank);
  if(i!==last){lighting(i===8?path(10):path(dist((cuts[i]+cuts[i+1])/2)),i===8?238:154);last=i}
  let [l,h,a,b,focus,look]=[
   [2.8-u*2.42,3.15-1.97*u,7-3.2*u,40,1.09,0],
   [-1.83+2.65*u,1.25+u*.96,-4.65,42,1.05,2],
   [-3.25,.72+.47*u,-1.91+3.84*u,39,.98,.12],
   [1.7*Math.cos(u*3.14),8.9+5*u,-8.6,48,0,6],
   [.55-1.65*u,1.29,3.8+.65*u,40,1.08,0],
   [.88,1.89,-1.76,62,1.22,6.7],
   [-2.68,1+1.3*u,-3.85,38,1.11,1.3],
   [1.04-3*u,2.1+6*u*u,-5.6-u*6,47,1,2], [0,0,0,0,0,0]
  ][i];
  camera.position.copy(p).addScaledVector(f,a).addScaledVector(r,l).addScaledVector(up,h);
  target.copy(pos(s+look)).addScaledVector(up,focus).addScaledVector(r,-bank*.6);
  if(i===8){
   const k=clock/4;
   camera.position.set(217-45*k,148-k*42,-29-56*k);
   target.set(14+14*k,77-5*k,-4-2*k);b=41
  }
  camera.fov=b;camera.up.set(0,1,0);camera.lookAt(target);camera.rotateZ(bank*(i===5?.36:.075));draw();
  c.drawImage(renderer.domElement,0,0);
  c.save();c.scale(canvas.width/1920,canvas.height/1080);
  if(clock<3.95||t>33.5){
   c.globalAlpha=clamp(t<4?Math.min(clock*2.4,(3.95-clock)*2):(t-33.5)*2,0,1);
   const g=c.createLinearGradient(0,760,0,1080);g.addColorStop(0,'#10203100');g.addColorStop(1,'#06131fc9');c.fillStyle=g;c.fillRect(0,760,1920,320);
   c.font='bold 69px Microsoft YaHei';c.fillStyle='#fff9e9';c.fillText(t<4?'相山追风':'下一站，环校路',90,934);
   c.fillStyle='#ffc766';c.fillRect(94,974,54,5);c.font='26px Microsoft YaHei';c.fillStyle='#fff';c.fillText(t<4?'中山大学深圳校区   /   图书馆后山':'原创动画   /   校园路线艺术化演绎',170,985)
  }
  c.restore();
  if(clock<.4||t>35.45){c.fillStyle='rgba(5,17,27,'+Math.max(1-clock/.4,(t-35.45)/.55)+')';c.fillRect(0,0,canvas.width,canvas.height)}
  return canvas.toDataURL('image/jpeg',.95).split(',')[1]
 }
}
