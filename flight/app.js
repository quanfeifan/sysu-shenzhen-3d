import {pose} from './flight.mjs';
import {streetDistance} from '../src/campus/grading.js';
import * as T from 'three';
import {daylight,isGlass} from '../src/viewer/daylight.js';


import {buildCampus,X,Z,S,RAD} from '../src/campus/model.js';
import {compositor,foliageShader} from './finish.js';
import {Reflector} from 'three/examples/jsm/objects/Reflector.js';

import {views} from '../src/viewer/views.js';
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
const mirror=new Reflector(lakeMesh.geometry.clone().translate(0,-.19,0).rotateX(Math.PI/2),{textureWidth:1472,textureHeight:828,multisample:2});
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
sun.castShadow=true;sun.shadow.mapSize.set(6144,6144);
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
 float sunAngle=max(0.,dot(d,normalize(vec3(-.77,.23,.61))));
 col+=vec3(.58,.37,.14)*(pow(sunAngle,22.)*.46+pow(sunAngle,175.)*.54+smoothstep(.99979,.99989,sunAngle));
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
function lighting(t,r){
 let w=Math.max(146,Math.min(1430,r*.9)), key=[...t.toArray(),w].join();
 if(shadowKey===key)return;
 shadowKey=key;
 sun.target.position.copy(t);sun.position.copy(t).add(evening?new T.Vector3(-1940,691,555):new T.Vector3(-1260,1470,1215));
 Object.assign(sun.shadow.camera,{left:-w,right:w,top:w,bottom:-w,near:120,far:4700});
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=w/3200+.072;
 sun.shadow.bias=-.000015-w/22100000;renderer.shadowMap.needsUpdate=true;
}
// 一次连续曝光，固定日光投影避免切换阴影贴图时跳变。
lighting(vec([609,759,28]),1560);
sun.shadow.normalBias=.19;sun.shadow.bias=-.000034;
const warm=new T.Color(0xffb15f),day=new T.Color(0xffe4bc),skyC=sky.material.uniforms;
const glasses=Object.values(materials).filter(isGlass);
for(const m of glasses){m.emissiveMap=m.map;m.emissive.set(0xffb36a);m.emissiveIntensity=0}
const mix=(dest,from,to,k)=>dest.copy(new T.Color(from)).lerp(new T.Color(to),k);
function atmosphere(t){
 const a=T.MathUtils.smoothstep(t,33.7,47.5);
 timeOfDay.value=a;
 const pull=T.MathUtils.smoothstep(t,44.6,48);
 scene.fog.density=.00053-.000091*a-.000231*pull;
 sun.color.copy(day).lerp(warm,a);sun.intensity=3.01+.54*a;
 ambient.intensity=1.42-.22*a;
 mix(ambient.color,0xd7ecff,0xa7bfff,a);
 mix(scene.fog.color,0xc4dfed,0xf8c099,a);
 mix(skyC.low.value,0xfff4de,0xffaf72,a);
 mix(skyC.haze.value,0xb0d6e6,0xffbd88,a);
 mix(skyC.high.value,0x3277b1,0x5365a4,a);
 for(const m of glasses)m.emissiveIntensity=.86*a*a
}
const previous=new T.PerspectiveCamera(60,16/9,.45,12500);
function setCamera(o,t){
 const [,x,z,y,heading,tilt,bank,fov]=pose(t);
 o.position.set(X(x),y,Z(z));
 o.rotation.set(tilt*RAD,-heading*RAD,-bank*RAD,'YXZ');
 o.fov=fov;o.near=.46;o.updateProjectionMatrix();o.updateMatrixWorld(true)
}
function shoot(t){
 atmosphere(t);setCamera(camera,t);setCamera(previous,t-.0085);
 sky.position.copy(camera.position);
 mirror.material.uniforms.clock.value=t;
 mirror.visible=t>=5.9&&t<13.3;lakeMesh.visible=!mirror.visible;
 composite(scene,previous);
 return renderer.domElement.toDataURL('image/jpeg',.974).split(',')[1]
}
function heights(){
 const west=100,north=455,w=1040,h=610;
 const c=new T.OrthographicCamera(0,w*S,0,-h*S,1,670);
 c.position.set(X(west),565,Z(north));c.rotation.x=-Math.PI/2;
 renderer.setSize(w*4,h*4);
 const flat=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:`
 varying float top;
 void main(){
 vec4 p=vec4(position,1.);
 #ifdef USE_INSTANCING
 p=instanceMatrix*p;
 #endif
 p=modelMatrix*p;top=p.y;
 gl_Position=projectionMatrix*viewMatrix*p;}`,fragmentShader:`
 varying float top;
 void main(){float y=max(0.,top);gl_FragColor=vec4(floor(y)/255.,fract(y),0.,1.);}`});
 scene.overrideMaterial=flat;sky.visible=false;mirror.visible=false;
 renderer.render(scene,c);scene.overrideMaterial=null;sky.visible=true;
 return renderer.domElement.toDataURL().split(',')[1]
}
window.flight={heights,shoot};
