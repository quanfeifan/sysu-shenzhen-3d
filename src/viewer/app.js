import {streetDistance} from '../campus/grading.js';
import * as T from 'three';
import {daylight,isGlass} from './daylight.js';
import {walk} from '../walk/walk.js';
import {mount} from './ui.js';
import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js';
import {buildCampus,X,Z,S,RAD} from '../campus/model.js';
import {compositor,foliageShader} from './finish.js';
import {Reflector} from 'three/examples/jsm/objects/Reflector.js';
import {frame,titles,reel} from './tour.js';
import {views} from './views.js';
const rec=location.hash.includes('render'), $=s=>document.querySelector(s);
if(!rec){
 addEventListener('error',()=>{
  if($('#load'))$('#load').innerHTML='三维视图未能载入<small>请使用支持 WebGL 2 的浏览器，并开启硬件加速</small>';
 });
}
const scene=new T.Scene(), renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:rec,powerPreference:'high-performance'});
renderer.setPixelRatio(rec?1:Math.min(1.5,devicePixelRatio,2220/Math.max(innerWidth,innerHeight)));renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
$('main').append(renderer.domElement);
const camera=new T.PerspectiveCamera(34,innerWidth/innerHeight,.93,12500);
const {campus,hill,planted,materials}=buildCampus();scene.add(campus);foliageShader(campus);
const timeOfDay=daylight(materials,campus);
const composite=compositor(renderer,camera);
const chalk=new T.MeshStandardMaterial({color:0xe5e0d6,side:T.DoubleSide,roughness:1});
const windows=new T.MeshStandardMaterial({color:0x9ca8aa,side:T.DoubleSide,roughness:.95});
const sourceMaterials=new Map();
campus.traverse(o=>{
 if(o.isMesh&&!o.isInstancedMesh&&!o.material.alphaTest&&!o.material.transparent&&!['草地与道路','水面','八道跑道与足球场','硬地球场','西园红绿篮球场','东园篮球场','蓝色网球场','环廊草坪'].includes(o.material.name))sourceMaterials.set(o,o.material);
});
function layers(clay,trees){
 for(const [o,m] of sourceMaterials)o.material=clay?(isGlass(m)?windows:chalk):m;
 campus.getObjectByName('18 校园林木').visible=trees;
 renderer.shadowMap.needsUpdate=true
}
let lakeMesh;campus.traverse(o=>{if(o.isMesh&&o.material===materials['水面'])lakeMesh=o});
const mirror=new Reflector(lakeMesh.geometry.clone().translate(0,-.19,0).rotateX(Math.PI/2),{textureWidth:WALK_MODE?640:1024,textureHeight:WALK_MODE?400:640,multisample:2});
mirror.position.y=.207;mirror.rotation.x=-Math.PI/2;
mirror.material.uniforms.clock={value:0};
mirror.material.fragmentShader='uniform float clock;\n'+mirror.material.fragmentShader.replace('vec4 base = texture2DProj( tDiffuse, vUv );',`
 vec2 pt=vUv.xy/vUv.w;
 float ripple=sin(pt.y*410.+clock*2.+sin(pt.x*71.))*sin(pt.y*303.+sin(pt.x*31.+clock));
 float swell=sin(pt.x*22.+pt.y*210.+clock);
 vec4 base=texture2D(tDiffuse,pt+vec2(ripple*.0025,ripple*.008+swell*.002));
 `).replace('blendOverlay( base.rgb, color )','mix(vec3(.047,.233,.226), base.rgb*vec3(.74,.89,.95), .55)+.018*ripple');
 scene.add(mirror);
const ambient=new T.HemisphereLight(0xe0edff,0xe8cdc4,1.44),sun=new T.DirectionalLight(0xffebcd,2.92);
sun.castShadow=true;sun.shadow.mapSize.set(WALK_MODE?2048:4096,WALK_MODE?2048:4096);
sun.shadow.bias=-.00011;sun.shadow.normalBias=.42;sun.shadow.radius=1.38;
scene.add(ambient,sun,sun.target);
const sky=new T.Mesh(new T.SphereGeometry(9600,44,24),new T.ShaderMaterial({
 uniforms:{low:{value:new T.Color(0xfbedcc)},high:{value:new T.Color(0x4479ad)},haze:{value:new T.Color(0xb5d8e9)}},
 side:T.BackSide,depthWrite:false,vertexShader:`varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 ray; uniform vec3 low,high,haze;
 float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
 float noise(vec2 p){
  vec2 u=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(u),hash(u+vec2(1,0)),f.x),mix(hash(u+vec2(0,1)),hash(u+1.),f.x),f.y);
 }
 void main(){vec3 d=normalize(ray);float h=max(0.,d.y);
 vec3 col=mix(low,haze,smoothstep(-.08,.11,d.y));
 col=mix(col,high,pow(smoothstep(.04,.59,h),.63));
 vec2 seed=d.xz/max(d.y+.14,.02)*vec2(2.98,3.36);
 seed+=.64*vec2(noise(seed*.9),noise(seed*1.42));
 float n=0.,amp=.55;for(int j=0;j<7;j++){n+=noise(seed)*amp;seed=seed*2.13+vec2(4.7,8.7);amp*=.5;}
 float c=smoothstep(.457,.761,n)*smoothstep(.035,.2,d.y);
 col=mix(col,low*1.07,c*.58);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`
}));sky.renderOrder=-100;scene.add(sky);
scene.fog=new T.FogExp2(0xd6e6ef,.00038);
// 远景只作为大气层次，与校区模型分离。
const surroundings=new T.Group();scene.add(surroundings);
{
 const plain=new T.Mesh(new T.PlaneGeometry(17900,17900),new T.MeshStandardMaterial({color:0x8fa964}));
 plain.rotation.x=-Math.PI/2;plain.position.y=-.52;surroundings.add(plain);
 for(let j=0;j<4;j++){
  let g=new T.PlaneGeometry(13760,3400,280,38);g.rotateX(-Math.PI/2);
  let a=g.attributes.position;let c=[];
  for(let i=0;i<a.count;i++){
   let x=a.getX(i),z=a.getZ(i),D=(1700-z)/3400,fac=Math.sin(D*Math.PI),d=x+j*732;
   const y=fac*(173+54*Math.cos(d*.0087+z*.0031)+31*Math.sin(d*.014+z*.0081)+43*Math.sin(d*.0023)+16*Math.cos(d*.041-z*.028))+6;
   a.setY(i,Math.max(-.8,y-20));let k=1+.27*D+.09*Math.sin(z*.1+x*.8);c.push(.105*k,.211*k,.168*k)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();
  let hills=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));
  hills.rotation.y=j*Math.PI*.5;hills.position.set(-Math.sin(j*Math.PI*.5)*3600,0,-Math.cos(j*Math.PI*.5)*3600);surroundings.add(hills)
 }
}
// 公常路外侧街区为淡色环境体块，并非校内楼宇，不纳入 GLB。
function urbanContext(){
 let seed=1009;
 const rnd=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
 const list=[];
 const cityMat=new T.MeshStandardMaterial({roughness:.93});
 cityMat.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 town;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\ntown=(instanceMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader='varying vec3 town;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 wall=inverseTransformDirection(normal,viewMatrix);
    vec2 q=vec2(dot(town.xz,vec2(wall.z,-wall.x))/3.18,town.y/3.35);
    vec2 cell=abs(fract(q)-.5);
    vec2 w=clamp(fwidth(q),vec2(.01),vec2(.5));
    vec2 g=1.-smoothstep(vec2(.31,.27)-w,vec2(.31,.27)+w,cell);
    outgoingLight*=mix(vec3(1.),vec3(.43,.53,.59),g.x*g.y*(1.-abs(wall.y)));
    #include <opaque_fragment>
  `);
 };
 const masses=new T.InstancedMesh(new T.BoxGeometry(1,1,1),cityMat,2800);
 function add(u,v,w,d,h,deg,c,y=-1.4){
  let o=new T.Object3D();o.position.set(X(u),h/2+y,Z(v));o.rotation.y=-deg*RAD;o.scale.set(w,h,d);o.updateMatrix();
  const i=list.length;list.push(1);masses.setMatrixAt(i,o.matrix);masses.setColorAt(i,new T.Color(c));
 }
 for(let [x,z,n,a,len] of [[349,1081,6,-15,20],[543,1027,4,-15,21],[714,971,3,-19,28],[792,935,3,-21,21],[916,871,5,-30,25],[1060,787,4,-36,26],[116,972,5,40,21]]){
  for(let j=0;j<n;j++)for(let k=0;k<4;k++){
   const c=Math.cos(a*RAD),s=Math.sin(a*RAD),u=x+j*c*len-k*s*32,v=z+j*s*len+k*c*32;
   const h=11+Math.floor(rnd()*8)*3.25+k*4;
   if((u>644&&u<717&&v>1042)||(u>866&&u<901&&v>889))continue;
   const w=24+rnd()*12,D=24+rnd()*21,theme=[0xc4c5bf,0xc5bcac,0xa6b8b6,0xb5aba0,0x99a7a8][(j+3*k)%5];
   if(streetDistance(u,v)<Math.hypot(w,D)/(2*S)+2||u>606&&u<740&&v<1008)continue;
   add(u,v,w,D,h,a,theme);
   add(u,v,w+1,D+1,1.2,a,0xe7ddc9,h-1.43);
   add(u+1.5,v,w*.68,D*.69,1.58,a,0x839394,h-.41);add(u-3,v+1.3,6,8,3.28,a,0xadaba4,h-.3);
   for(let p=5;p<h-3;p+=4.36)add(u,v,w+.1,D+.1,1.62,a,0x889b9e,p)
  }
 }
 for(let j=0;j<430;j++){
  let x=rnd()*2230-433,z=1220+rnd()*510;
  add(x,z,32+rnd()*32,30+rnd()*36,15+rnd()**4*103,-16,[0xb8c8ca,0xc3bdb0,0xadb5ac,0xa4acad][j%4])
 }
 masses.count=list.length;masses.castShadow=masses.receiveShadow=true;
 surroundings.add(masses)
}
urbanContext();
const vec=([u,v,h])=>new T.Vector3(X(u),h,Z(v));
let shadowKey='',evening=false;
function lightPreset(v){
 if(evening===v)return;
 timeOfDay.value=+v;evening=v;shadowKey='';
 sun.intensity=v?3.52:2.92;sun.color.set(v?0xffb470:0xffebcd);
 ambient.intensity=v?1.24:1.44;ambient.color.set(v?0xacc3ff:0xe0edff);
 scene.fog.color.set(v?0xf6be9c:0xd6e6ef);
 let skyUniforms=sky.material.uniforms;
 skyUniforms.low.value.set(v?0xffc192:0xfbedcc);
 skyUniforms.high.value.set(v?0x657bb2:0x4479ad);
 skyUniforms.haze.value.set(v?0xffc58c:0xb5d8e9);
 for(let m of Object.values(materials).filter(isGlass)){
  m.emissiveMap=m.map;m.emissive.set(v?0xffb057:0x000000);m.emissiveIntensity=v?1.18:0;m.needsUpdate=true
 }
}
function lighting(t,r){
 let w=Math.max(146,Math.min(1430,r*.9)), key=[...t.toArray(),w].join();
 if(shadowKey===key)return;
 shadowKey=key;
 sun.target.position.copy(t);sun.position.copy(t).add(evening?new T.Vector3(-1940,691,555):new T.Vector3(-1260,1470,1215));
 Object.assign(sun.shadow.camera,{left:-w,right:w,top:w,bottom:-w,near:120,far:4700});
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=w/3200+.072;
 sun.shadow.bias=-.000015-w/22100000;renderer.shadowMap.needsUpdate=true;
}
function draw(){
 const r=camera.position.distanceTo(target);
 sky.position.copy(camera.position);renderer.info.reset();
 scene.fog.density=(evening?.00063:WALK_MODE?.00119:.00049)/(1+(r*.00098)**2);
 camera.near=WALK_MODE?.1:Math.max(.47,Math.min(84,r*.017));camera.updateProjectionMatrix();
 mirror.visible=camera.position.distanceTo(new T.Vector3(X(354),0,Z(927)))<175;lakeMesh.visible=!mirror.visible;
 if(WALK_MODE)renderer.render(scene,camera);else composite(scene)
}
let target=new T.Vector3();
if(WALK_MODE){
 walk({T,camera,renderer,scene,draw,target,lighting,lightPreset,campus,materials,X,Z,S});
}else{
target.copy(vec(views[0][2]));
function shot(pos,tgt,fov,light=true){
 target.copy(vec(tgt));camera.position.copy(vec(pos));camera.lookAt(target);camera.fov=fov;
 if(light)lighting(target,target.distanceTo(camera.position));
 draw()
}
function view(i){lightPreset(i===12);shot(...views[i].slice(1))}
function fit(fov){
 return Math.min(91,Math.atan(Math.tan(fov*RAD*.5)*Math.max(1,(1.68/camera.aspect)**.57))*2/RAD)
}
let prevShot=-1;
const strip=document.createElement('canvas'),pen=strip.getContext('2d',{alpha:false});
function film(t,save=true){
 const f=frame(t);
 if(prevShot!==f.i){
  lightPreset(f.dusk);
  let [p,q]=frame((reel[f.i][0]+reel[f.i+1][0])/2).pose;
  lighting(vec(q),vec(q).distanceTo(vec(p))*1.17);
  prevShot=f.i
 }
 mirror.material.uniforms.clock.value=t;
 if(!rec)f.pose[2]=fit(f.pose[2]);
 shot(...f.pose,false);
 if(!save)return f;
 if(strip.width!==renderer.domElement.width||strip.height!==renderer.domElement.height){strip.width=renderer.domElement.width;strip.height=renderer.domElement.height}
 pen.drawImage(renderer.domElement,0,0);titles(pen,f);
 return strip.toDataURL('image/jpeg',.96).split(',')[1]
}
function resize(w,h){
 camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);
}
window.sceneTools={layers,film,view,shot,resize,views,draw,get pixels(){return renderer.domElement.toDataURL('image/jpeg',.96).split(',')[1]},
 get info(){return [campus.userData,renderer.info.render,renderer.info.memory]},
 async glb(){
  const copy=campus.clone(true), sanitized=new Map();
  copy.traverse(m=>{
   if(m.isMesh&&m.material.normalMap){
    // 供不自动计算切线的 glTF 查看器使用。极少数退化 UV 以法向量的正交基补足。
    m.geometry=m.geometry.clone();
    const geo=m.geometry;geo.computeTangents();
    const t=geo.getAttribute('tangent'),n=geo.getAttribute('normal');
    for(let j=0;j<t.count;j++){
     const a=t.getX(j),b=t.getY(j),c=t.getZ(j);
     if(!(a*a+b*b+c*c>.9)){
      const normal=new T.Vector3().fromBufferAttribute(n,j);
      const p=Math.abs(normal.y)>.8?new T.Vector3(1,0,0):new T.Vector3(0,1,0);
      p.cross(normal).normalize();if(!p.lengthSq())p.set(1,0,0);
      t.setXYZW(j,p.x,p.y,p.z,1)
     }
    }
   }
   if(!m.isInstancedMesh)return;
   if(!sanitized.has(m.geometry)){
    const geo=m.geometry.clone(), values=geo.getAttribute('color').array;
    for(let j=0;j<values.length;j++)values[j]=Math.min(1,Math.max(0,values[j]));
    sanitized.set(m.geometry,geo)
   }
   m.geometry=sanitized.get(m.geometry)
  });
  let bin=await new GLTFExporter().parseAsync(copy,{binary:true,onlyVisible:false,maxTextureSize:4096,trs:true});
  const a=document.createElement('a');a.download='SYSU-Shenzhen.glb';a.href=URL.createObjectURL(new Blob([bin],{type:'model/gltf-binary'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)
 }};
renderer.info.autoReset=false;
if(rec){view(0);$('.ui').style.display='none';$('#load').remove()}
else mount({layers,camera,renderer,vec,target,draw,resize,lightPreset,lighting,shot,film,clearShot:()=>{prevShot=-1},fit});

}
