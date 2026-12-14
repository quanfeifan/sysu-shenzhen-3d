import {roadMain,ring,belts,aux,exterior} from './network.js';
import {samples} from './streets.js';
// 在相同的三次曲线上插值标高，不让原始山体高度直接支配机动车道路。
// 离道路边缘越远，越接近原始地面。长坡在山脚与顶部缓入、缓出。
const clip=x=>Math.max(0,Math.min(1,x)),smooth=x=>clip(x)**2*(3-2*clip(x));
const table=new Map(),cells=(x,z)=>Math.floor(x/12)+Math.floor(z/12)*256;
for(const pts of [...ring,...belts,...aux,roadMain,...exterior]){
 const slope=pts===aux.find(a=>a.length>40),r=pts===roadMain?7:exterior.includes(pts)?4.4:aux.includes(pts)?1.45:2.4;
 const path=samples(pts,.48);
 const n=path.length-1;
 for(let j=0;j<path.length;j++){
  const [x,z]=path[j];
  let h=0;
  if(slope){
   const t=clip((j/n-.012)/.878),e=.068;
   const ramp=x=>x<0?0:x<e?x*x/(2*e):x-e*.5;
   h=43*(ramp(t)-ramp(t-1+e))/(1-e)
  }else if(pts===ring[1]){
   h=6.35*smooth((z-785)/-58)*smooth((x-681)/73)*smooth((x-808)/-6)
  }
  const u=cells(x,z);
  if(!table.has(u))table.set(u,[]);
  table.get(u).push([x,z,h,r,slope]);
 }
}
function find(x,z,height){
 const cell=cells(x,z);
 let best=1e8,result=null;
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
  const list=table.get(cell+i+256*j);if(!list)continue;
  for(let n=0;n<list.length;n++){
   const t=list[n],d=(x-t[0])**2+(z-t[1])**2;
   if(d<best){best=d;result=t}
  }
 }
 if(!result)return height??100;
 const dist=Math.sqrt(best)-result[3];
 if(height===undefined)return dist;
 const weight=smooth((dist-1.68)/(result[4]?8.5:10.3));
 return result[2]+weight*(height-result[2])
}
export function streetDistance(x,z){return find(x,z)}
export function graded(x,z,h){
 if(x<253||x>1178||z<490||z>979)return h;
 return find(x,z,h)
}
