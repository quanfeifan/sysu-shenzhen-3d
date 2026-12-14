import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {basis} from './xiangEast.js';
export function parking(campus){
 const group=new T.Group(),M=T.Matrix4,V=T.Vector3,up=new V(0,1,0);
 campus.add(group);group.name='东教停车位';
 const parking=[];
 let seed=1127,rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const paints=[0xc9ded9,0x303945,0xb2523e,0xdadad1,0x719c92,0x27516d,0xeac255,0xf4e5d4];
 for(let [start,n,d] of [[554,15,5.45],[587,8,5.45],[789,10,7.9],[883,14,7.9]]){
  for(let i=0;i<n;i++){
   if(rand()<.15)continue;
   const s=start+i*.93,{p,r,f}=basis(s),loc=p.clone().addScaledVector(r,-d+rand()*.33-.08).addScaledVector(up,.152);
   const base=new M().makeBasis(r,f.clone().cross(r),f).setPosition(loc);
   base.multiply(new M().makeRotationY(1.38+rand()*.33));base.multiply(new M().makeRotationZ(.043));
   parking.push({base,c:paints[Math.floor(rand()*paints.length)],trunk:rand()>.49,basket:rand()>.55})
  }
 }
 const metal=0x818e91,rubber=0x1b2229;
 function part(g,x,y,z,c,filter=()=>true){
   const list=parking.filter(filter),mesh=new T.InstancedMesh(g,new T.MeshStandardMaterial({roughness:.48,metalness:.18}),list.length);
   list.forEach(({base,c:color},j)=>{mesh.setMatrixAt(j,base.clone().multiply(new M().makeTranslation(x,y,z)));mesh.setColorAt(j,new T.Color(c||color))});
   mesh.castShadow=mesh.receiveShadow=true;group.add(mesh)
 }
 function box(x,y,z,w,h,d,r,c,cond){part(new RoundedBoxGeometry(w,h,d,2,r),x,y,z,c,cond)}
 function pole(x,y,z,x2,y2,z2,r,c,cond){
  let d=new V(x2-x,y2-y,z2-z);
  let g=new T.CylinderGeometry(r,r,d.length(),9).applyQuaternion(new T.Quaternion().setFromUnitVectors(up,d.normalize()));
  part(g,(x+x2)/2,(y+y2)/2,(z+z2)/2,c,cond)
 }
 for(let k of [-1,1]){
  part(new T.TorusGeometry(.168,.049,8,24).rotateY(1.571),0,.217,.54*k,rubber);
  pole(-.069,.217,.54*k,.069,.217,.54*k,.138,metal);
  pole(-.079,.217,.54*k,.079,.217,.54*k,.082,rubber);
  pole(k*.087,.22,.54,k*.087,.736,.406,.028,metal);
  pole(k*.107,.22,-.54,k*.128,.568,-.419,.033,rubber);
  pole(k*.217,.927,.405,k*.30,1.117,.415,.009,metal);
  box(k*.324,1.124,.415,.136,.096,.05,.024,rubber);
  box(k*.324,1.124,.39,.117,.074,.02,.008,metal);
  box(k*.17,.56,-.708,.052,.049,.074,.021,0xff9808)
 }
 box(0,.42,.54,.177,.089,.474,.044);
 box(0,.25,0,.392,.098,.92,.045,rubber);
 box(0,.316,0,.386,.065,.83,.025);
 box(0,.49,-.371,.397,.334,.691,.129);
 box(0,.682,-.352,.408,.114,.714,.055,rubber);
 box(0,.569,.402,.362,.562,.165,.079);
 box(0,.542,-.709,.233,.076,.056,.022,0xba2a22);
 box(0,.415,-.763,.204,.085,.03,.014,0xf9ebbb);
 pole(-.351,.93,.399,.351,.93,.399,.031,rubber);
 pole(0,.766,.403,0,.924,.403,.055,metal);
 box(0,.936,.416,.339,.16,.185,.071);
 box(0,.946,.514,.246,.096,.035,.016,0xf5f1c9);
 box(0,.777,-.797,.41,.284,.343,.095,0,p=>p.trunk);
 box(0,.82,-.797,.417,.04,.351,.018,rubber,p=>p.trunk);
 box(0,.686,.68,.395,.205,.29,.055,0x394648,p=>p.basket);
 box(0,.788,.68,.411,.032,.301,.012,rubber,p=>p.basket)
}
