import {routes} from './routes.js';
import {homes,homePoint} from '../campus/pilotis.js';
import {bikeParking} from './bike-walk.js';
import {terrain} from './ground.js';
export function walk({T,camera,renderer,scene,draw,target,lighting,lightPreset,campus,materials,X,Z,S}){
 const $=s=>document.querySelector(s),dom=renderer.domElement,dialog=$('dialog'),keys=new Set(),ground=terrain(campus);
 const cos=Math.cos,sin=Math.sin,pi=Math.PI,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 let stamps=new Set();try{stamps=new Set(JSON.parse(localStorage.getItem('sysuWalkCampus3')||'[]'))}catch{}
 let x,z,y,eye,angle,tilt,active=0,dirty=true,dusk=false,start=0,joyX=0,joyY=0,running=false,toastTimer,sx=1e6,sz=1e6;
 const marker=new T.Group(),gold=new T.MeshBasicMaterial({color:0xffcb54,side:T.DoubleSide,transparent:true,opacity:.9});
 const ring=new T.Mesh(new T.RingGeometry(1.8,2.05,64),gold);ring.rotation.x=-pi/2;marker.add(ring);
 const gem=new T.Mesh(new T.OctahedronGeometry(.37),gold);gem.scale.y=1.64;gem.position.y=2.4;marker.add(gem);
 const shaft=new T.Mesh(new T.CylinderGeometry(1.96,1.96,.45,48,1,true),new T.MeshBasicMaterial({color:0xffd269,transparent:true,opacity:.26,side:T.DoubleSide,depthWrite:false}));shaft.position.y=.225;marker.add(shaft);scene.add(marker);
 // 从地形纹理与主要立面投影制作北向地图。
 const base=document.createElement('canvas');base.width=3072;base.height=2048;
 const g=base.getContext('2d');g.drawImage(materials['草地与道路'].map.image,0,0,3072,2048);
 g.setTransform(2.5/S,0,0,2.5/S,610*2.5,465*2.5);
 campus.traverse(o=>{
  if(!o.isMesh||o.isInstancedMesh||o.parent.name.startsWith('00'))return;
  let p=o.geometry.attributes.position.array,idx=o.geometry.index.array;
  g.fillStyle=o.material.name==='水面'?'#4d9497':'#a05a48';g.beginPath();
  for(let i=0;i<idx.length;i+=3){
   let a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3;
   if(p[a+1]<5&&o.material.name!=='水面')continue;
   if(Math.abs((p[b]-p[a])*(p[c+2]-p[a+2])-(p[c]-p[a])*(p[b+2]-p[a+2]))<10)continue;
   g.moveTo(p[a],p[a+2]);g.lineTo(p[b],p[b+2]);g.lineTo(p[c],p[c+2]);g.closePath()
  }g.fill()
 });
 const radar=$('#map').getContext('2d');
 function map(){
  let d=routes[active][3],dx=d[0]-x,dz=d[1]-z,dist=Math.hypot(dx,dz),s=1.26;
  radar.save();radar.fillStyle='#94a985';radar.fillRect(0,0,320,320);
  radar.drawImage(base,(610+x/S)*2.5-160/s,(465+z/S)*2.5-160/s,320/s,320/s,0,0,320,320);
  radar.fillStyle='#102f30aa';radar.fillRect(0,0,320,320);radar.translate(160,160);
  if(marker.visible){
   const f=Math.min(1.4,133/(dist||1));
   radar.fillStyle='#ffd675';radar.beginPath();radar.arc(dx*f,dz*f,11,0,2*pi);radar.fill();
   radar.strokeStyle='#fff1a988';radar.lineWidth=3;radar.setLineDash([7,9]);radar.beginPath();radar.moveTo(0,0);radar.lineTo(dx*f,dz*f);radar.stroke()
  }
  radar.fillStyle='#fff';radar.font='bold 23px Arial';radar.fillText('N',-8,-122);
  radar.rotate(angle);radar.fillStyle='#ffffff42';radar.beginPath();radar.moveTo(0,0);radar.arc(0,0,97,-2.32,-.82);radar.fill();
  radar.fillStyle='white';radar.beginPath();radar.moveTo(0,-22);radar.lineTo(16,16);radar.lineTo(0,10);radar.lineTo(-16,16);radar.fill();radar.restore();
  $('#meter').textContent=marker.visible?Math.ceil(dist)+' m':'已打卡';
 }
 function notify(t){$('#hint').textContent=t;$('#hint').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#hint').hidden=true,2400)}
 const bikes=bikeParking(T,scene,X,Z,notify);
 const togglePark=()=>{bikes.toggle(x,z);dirty=true};
 $('#park').onclick=togglePark;
 function progress(){
  try{localStorage.setItem('sysuWalkCampus3',JSON.stringify([...stamps]))}catch{}
  $('#sites').textContent='地点 M　·　'+stamps.size+'/'+routes.length;
  routes.forEach(([name],i)=>$('#list').children[i].innerHTML='<em>'+(stamps.has(i)?'✓':String(i+1).padStart(2,'0'))+'</em>'+name);
  marker.visible=!stamps.has(active);dirty=true
 }
 function stop(){keys.clear();joyX=joyY=0;$('#pad div').style.transform='none'}
 function jump(i){
  active=i;stop();dialog.close();
  let [name,src,h,d,dh,p]=routes[i];[x,z]=src;y=ground(x,z,h,true)??h;eye=y+1.68;
  angle=Math.atan2(d[0]-x,z-d[1]);tilt=p;
  marker.position.set(d[0],(ground(...d,dh,true)??dh)+.115,d[1]);
  $('#goal').textContent=name;progress();sx=1e6;start=0
 }
 routes.forEach((r,i)=>{const b=document.createElement('button');b.onclick=()=>jump(i);$('#list').appendChild(b)});
 function menu(){stop();if(dialog.open)dialog.close();else{document.exitPointerLock?.();dialog.showModal()}}
 $('#sites').onclick=menu;$('#close').onclick=menu;$('#reset').onclick=()=>jump(active);
 $('#clear').onclick=()=>{stamps.clear();jump(0)};
 $('#sun').onclick=()=>{dusk=!dusk;lightPreset(dusk);$('#sun').textContent=dusk?'日景':'暮色';sx=1e6;dirty=true};
 $('#run').onclick=()=>{running=!running;$('#run').classList.toggle('on',running)};
 $('#lock').onclick=async()=>{try{await dom.requestPointerLock()}catch{notify('拖动画面即可环视')}};
 document.onpointerlockchange=()=>{stop();$('#lock').textContent=document.pointerLockElement?'Esc 释放鼠标':'鼠标自由环视'};
 onkeydown=e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.code==='KeyM'&&!e.repeat)return menu();
  if(/^Digit[1-9]$/.test(e.code))return jump(Number(e.key)-1);
  if(dialog.open)return;
  if(e.code==='KeyP'&&!e.repeat)return togglePark();
  if(e.code==='KeyR'&&!e.repeat)return jump(active);
  if(e.code.startsWith('Arrow'))e.preventDefault();
  keys.add(e.code)
 };
 onkeyup=e=>keys.delete(e.code);onblur=stop;
 function turn(a,b){angle+=a*.00275;tilt=clamp(tilt-b*.00275,-1.49,1.49);dirty=true}
 let mouse=null;
 dom.onpointerdown=e=>{mouse=e.pointerId;dom.setPointerCapture(mouse)};
 dom.onlostpointercapture=()=>mouse=null;
 document.onpointermove=e=>{if(!document.pointerLockElement&&e.pointerId===mouse)turn(e.movementX,e.movementY)};
 document.onmousemove=e=>{if(document.pointerLockElement===dom)turn(e.movementX,e.movementY)};
 const pad=$('#pad');
 pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);pad.onpointermove(e)};
 pad.onpointermove=e=>{
  if(!pad.hasPointerCapture(e.pointerId))return;
  let b=pad.getBoundingClientRect(),a=e.clientX-b.left-54,c=e.clientY-b.top-54,d=Math.max(36,Math.hypot(a,c));
  joyX=a/d;joyY=-c/d;$('#pad div').style.transform='translate('+joyX*36+'px,'+(-joyY*36)+'px)'
 };
 pad.onlostpointercapture=()=>{joyX=joyY=0;$('#pad div').style.transform='none'};
 function move(dx,dz){
  const a=x+dx,b=z+dz;if(a<X(37)||a>X(1180)||b<Z(438)||b>Z(1070))return false;
  if(bikes.blocks(a,b))return false;let h=ground(a,b,y);if(h===null)return false;
  x=a;z=b;y=h;dirty=true;return true
 }
 const trees=[];campus.traverse(o=>{if(o.isInstancedMesh){o.computeBoundingSphere();trees.push(o)}});
 const held=(a,b)=>Number(keys.has(a)||keys.has(b));
 let prev=0;
 function tick(now){
  requestAnimationFrame(tick);
  const dt=Math.min(.09,(now-prev)/1000);prev=now;
  if(dialog.open)return;
  let f=held('KeyW','ArrowUp')-held('KeyS','ArrowDown')+joyY,r=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')+joyX;
  if(f||r){
   let speed=(running||held('ShiftLeft','ShiftRight')?10:3.9)*dt/Math.max(1,Math.hypot(f,r)),n=Math.max(1,Math.ceil(speed/.15));
   let dx=(f*sin(angle)+r*cos(angle))*speed/n,dz=(-f*cos(angle)+r*sin(angle))*speed/n;
   for(let j=0;j<n;j++)if(!move(dx,dz)){if(dx)move(dx,0);if(dz)move(0,dz)}
   for(let i=0;i<routes.length;i++){
    let [name,,,d,h]=routes[i];if(!stamps.has(i)&&Math.hypot(x-d[0],z-d[1],y-h)<2.3){
     stamps.add(i);progress();notify(stamps.size===routes.length?'全部足迹已集齐！':'已打卡 · '+name+'　按 M 选择下一站')
    }
   }
  }
  if(Math.abs(y+1.68-eye)>.002){eye+=(y+1.68-eye)*(1-Math.exp(-dt*17));dirty=true}
  if(!dirty)return;
  camera.position.set(x,eye,z);camera.rotation.set(tilt,-angle,0,'YXZ');camera.getWorldDirection(target);target.multiplyScalar(8).add(camera.position);
  if(Math.hypot(sx-x,sz-z)>65){
   sx=x;sz=z;for(let o of trees){let s=o.boundingSphere;o.visible=s.center.distanceTo(camera.position)-s.radius<600}
   lighting(camera.position.clone(),222)
  }
  bikes.refresh(x,z);map();draw();dirty=false
 }
 onresize=()=>{camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<1?74:60;renderer.setPixelRatio(Math.min(devicePixelRatio,1600/Math.max(innerWidth,innerHeight),1.5));renderer.setSize(innerWidth,innerHeight);dirty=true};
 onresize();jump(Math.max(0,Math.min(routes.length-1,Number.isFinite(parseInt(location.hash.slice(1)))?parseInt(location.hash.slice(1)):26)));$('#load').remove();requestAnimationFrame(tick)
}
