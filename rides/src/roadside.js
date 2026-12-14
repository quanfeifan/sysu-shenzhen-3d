// 弯道外侧的反光导向板、路沿与侧沟
import {basis} from './descent.js';
export function roadside({local,box,cyl,quad}){
 for(let [where,turn,count] of [[54,1,4],[194,1,3],[266,-1,3],[392,-1,4],[449,1,3],[570,-1,5]]){
  for(let i=0;i<count;i++){
   const {p,r}=basis(where+i*11.5),v=p.addScaledVector(r,-turn*6.55);
   local(v.x,v.z,(Math.atan2(r.z,r.x)-turn*.29)*180/Math.PI,v.y,()=>{
    cyl(0,-.7,0,.056,2.56,0x7f8b90,12);
    box(0,1.14,0,.805,.986,.066,0xa0abae);
    box(0,1.145,-.037,.798,.974,.018,0xf6f5e9);
    box(0,1.185,-.052,.718,.894,.018,0x165b8a);
    for(let s of [-1,1]){
     let v=(a,b)=>[a*turn,1.63+s*b,-.065];
     quad(v(-.268,.36),v(-.012,.36),v(.283,0),v(.027,0),0xfff6db)
    }
   })
  }
 }
 for(let j=0;j<670;j+=3){
  let {p,r}=basis(j);
  for(let s of [-1,1]){
   const v=p.clone().addScaledVector(r,s*5.75);
   local(v.x,v.z,Math.atan2(r.z,r.x)*180/Math.PI,v.y,()=>{
    box(.18*s,.15,0,.66,.003,.016,0x897d6d);
    if(j%15===0){
     box(-s*.003,.151,0,.243,.008,.684,0x4d5961);
     for(let k=-4;k<=4;k++)box(0,.159,k*.067,.177,.004,.038,0x18262b)
    }
   })
  }
 }
}
