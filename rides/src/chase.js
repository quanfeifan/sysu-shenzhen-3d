import * as T from 'three';
import {rearRider} from './rearRider.js';
import {path,basis,L} from './descent.js';
const V=T.Vector3,{sin,cos,atan,exp}=Math,up=new V(0,1,0);
const clamp=(x,m=0,M=1)=>Math.min(M,Math.max(m,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x));
const dist=t=>24+(L-78)*(t/40-.045*sin(t*Math.PI/20));
function pos(s){
 // 沿右侧车道行驶。前后对称采样，消除离散曲线在转向处的折角。
 const v=new V();
 for(let k=-3;k<=3;k++){
  let {p,r}=basis(s+k*.64);
  v.addScaledVector(p.addScaledVector(r,-2.16+.32*sin(s*.041)-.12*cos(s*.079)),(4-Math.abs(k))/16)
 }
 return v
}
function dir(s,h=3){return pos(s+h).sub(pos(s-h)).normalize()}
function trajectory(s){
 const p=pos(s),f=dir(s),r=new V(f.z,0,-f.x).normalize(),n=f.clone().cross(r);
 let bend=0;for(let j=-4;j<=4;j++){let x=s+j*2.5;bend+=(5-Math.abs(j))/25*dir(x+5,4).sub(dir(x-5,4)).dot(r)/10}
 return {p,f,r,n,bend}
}
export function chase({renderer,camera,scene,lighting,campus,target,materials,sun,ambient,sky,draw}){
 campus.getObjectByName('19 林荫道与街景').visible=false;
 const bike=rearRider(renderer);scene.add(bike.root);
 lighting(new V(-39,23,-190),294);
 sun.position.copy(sun.target.position).add(new V(-1270,1420,803));
 sun.intensity=3.68;sun.color.set(0xffe7bf);sun.shadow.normalBias=.095;
 ambient.intensity=1.38;ambient.color.set(0xdfeaff);ambient.groundColor.set(0xebd0be);
 const key=new T.DirectionalLight(0xfff1d8,.84);
 key.layers.set(1);scene.add(key,key.target);
 camera.layers.enable(1);
 bike.root.traverse(o=>o.layers.set(1));
 const glow=new T.DirectionalLight(0xc3ecff,1.26);glow.layers.set(1);scene.add(glow,glow.target);
 let lamp=sun.position.clone().sub(sun.target.position);lamp.divideScalar(lamp.y);
 let a=materials['路面'];a.roughness=.86;
 a.onBeforeCompile=fx=>{
  fx.vertexShader='varying vec3 pavement;\n'+fx.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\npavement=position;');
  fx.fragmentShader='varying vec3 pavement;\n'+fx.fragmentShader.replace('#include <map_fragment>',`
    vec2 uv=pavement.xz;
    vec3 grit=texture2D(map,uv*.189).rgb;
    float mask=texture2D(map,uv*.0042).g;
    float m=texture2D(map,uv*.0011).r;
    diffuseColor.rgb*=grit*clamp(.95+(mask-.139)*1.08+(m-.14)*.78,.7,1.24);
  `)
 };
 // 低机位，俯视角不随车身倾角剧烈变化。镜头与车手之间的纵向间距始终为正。
 const camAt=t=>{
  let s=dist(t),speed=dist(t+.5)-dist(t-.5),{p,f,r,n,bend}=trajectory(s);
  const bank=-.54*Math.tanh(atan(speed*speed*bend/9.81)/.54);
  const lag=4.37+.33*sin(t*.59)+.19*sin(t*.31)+.38*smooth(t/4)+.24*smooth((t-36)/4);
  const H=1.98+.14*sin(t*.77)+.15*sin(.38*t)+.2*smooth((t-34)/6);
  const ori=dir(s-.99,6.4);
  camera.position.copy(p).addScaledVector(ori,-lag).addScaledVector(up,H+.004*sin(10.32*t));
  target.copy(p).addScaledVector(up,1.24+.082*sin(t*.45)).addScaledVector(r,-.56*bank);
  camera.fov=41.7+2.4*smooth((speed-10)/9);
  camera.up.copy(up);camera.lookAt(target);camera.rotateZ(bank*.068);
  camera.updateProjectionMatrix();camera.updateMatrixWorld();
  if(camera.position.clone().sub(p).normalize().dot(f)>-.76)throw Error('Camera left rear cone');
  return {p,f,r,n,bend,bank,s,speed}
 };
 camera.near=.16;
 window.frame=t=>{
  camAt(t-.0093);
  const prev=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  const {s,p,f,r,n,bend,bank,speed}=camAt(t);
  camera.userData.blur=prev.multiply(camera.matrixWorld).multiply(camera.projectionMatrixInverse);
  bike.root.position.copy(p);
  bike.root.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(r,n,f));
  bike.root.updateMatrixWorld(true);
  camera.userData.toRider=new T.Matrix4().copy(bike.root.matrixWorld).invert().multiply(camera.matrixWorld);
  const local=lamp.clone().applyQuaternion(bike.root.quaternion.clone().invert());
  let turn=trajectory(s+4.6).bend*14;
  const brake=smooth((Math.abs(trajectory(s+12).bend)-.009)/.024);
  bike.update(t,s,bank,turn,brake,local);
  key.target.position.copy(p);key.position.copy(p).addScaledVector(r,3).addScaledVector(f,-5).addScaledVector(up,4);
  glow.target.position.copy(p);glow.position.copy(p).addScaledVector(r,-4).addScaledVector(f,4).addScaledVector(up,2);
  draw();
  return renderer.domElement.toDataURL('image/jpeg',.962).split(',')[1]
 }
}
