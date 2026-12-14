import {homes,homePoint,bicycle,parking} from '../campus/pilotis.js';
// 漫步只跟踪一辆黄色单车。各楼坐标和架空层共用同一数据。
export function bikeParking(T,scene,X,Z,notify){
 const v=[],colors=[],idx=[];
 bicycle((a,b,c,d,m)=>{
  const k=v.length/3,tint=new T.Color(m);
  for(const p of [a,b,c,d]){v.push(...p);colors.push(...tint.toArray())}
  idx.push(k,k+1,k+2,k,k+2,k+3)
 },0xffb015,2);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeVertexNormals();
 const bike=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.6}));
 bike.castShadow=true;bike.receiveShadow=true;bike.visible=false;scene.add(bike);
 const stops=homes.map(h=>{const [u,v]=homePoint(h,...parking);return {h,x:X(u),z:Z(v)}});
 let held=null,near=null,btn=document.querySelector('#park'),key='SYSU-campus-bicycle-v1';
 function place(i){
  held=i==null?null:stops[i]||null;bike.visible=!!held;
  if(held){bike.position.set(held.x,.216,held.z);bike.rotation.y=-held.h.a*Math.PI/180}
  try{localStorage.setItem(key,held?String(i):'')}catch{}
 }
 try{let k=localStorage.getItem(key);if(k)place(+k)}catch{}
 const refresh=(x,z)=>{
  near=stops.find(s=>Math.hypot(s.x-x,s.z-z)<6.15)||null;
  btn.hidden=!near;
  if(near)btn.textContent=(held===near?'取回单车':held?'移停到这里':'停放单车')+'  P  ·  '+near.h.name
 };
 return {refresh,toggle(x,z){
   if(!near)return notify('走近宿舍架空层的黄色车位后可停取单车');
   if(held===near){place(null);notify('已取回黄色单车')}
   else{
    if(Math.hypot(x-near.x,z-near.z)<1.21)return notify('请先退到黄线以外');
    place(stops.indexOf(near));notify('黄色单车已停在'+near.h.name+'架空层')
   }
   refresh(x,z)
  },blocks(x,z){
   if(!held||Math.abs(x-held.x)>1.5||Math.abs(z-held.z)>1.5)return false;
   const a=held.h.a*Math.PI/180,dx=x-held.x,dz=z-held.z;
   return Math.abs(dx*Math.cos(a)+dz*Math.sin(a))<.48&&Math.abs(dz*Math.cos(a)-dx*Math.sin(a))<1.08
  }}
}
