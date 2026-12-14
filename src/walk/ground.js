// 按 6 米网格索引静态三角形。可行走面直接取自路面、地形和桥梁网格。
export function terrain(campus){
 const buckets=new Map(),geo=[],cell=(x,z)=>Math.floor(x/6)+Math.floor(z/6)*16384;
 campus.traverse(o=>{
  if(!o.isMesh||o.isInstancedMesh||o.material.name==='海枣羽状复叶')return;
  const p=o.geometry.attributes.position.array,ind=o.geometry.index.array;
  const water=o.material.name==='水面';
  const id=geo.push({p,ind,water})-1;
  for(let i=0;i<ind.length;i+=3){
   const a=ind[i]*3,b=ind[i+1]*3,c=ind[i+2]*3;
   if(Math.min(p[a+1],p[b+1],p[c+1])>105)continue;
   let x0=Math.floor((Math.min(p[a],p[b],p[c])-.29)/6),x1=Math.floor((Math.max(p[a],p[b],p[c])+.29)/6);
   let z0=Math.floor((Math.min(p[a+2],p[b+2],p[c+2])-.29)/6),z1=Math.floor((Math.max(p[a+2],p[b+2],p[c+2])+.29)/6);
   for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
    let k=x+16384*z,list=buckets.get(k);if(!list){list=[];buckets.set(k,list)}
    list.push(id,i)
   }
  }
 });
 return (x,z,level,spawn=false)=>{
  const list=buckets.get(cell(x,z));if(!list)return null;
  let floor=-Infinity,wet=false;
  for(let n=0;n<list.length;n+=2){
   const {p,ind,water}=geo[list[n]],i=list[n+1],a=3*ind[i],b=3*ind[i+1],c=3*ind[i+2];
   let A=p[a+1],B=p[b+1],C=p[c+1],lo=Math.min(A,B,C),hi=Math.max(A,B,C);
   if(lo>level+1.7||hi<level-1.6)continue;
   let u=p[b]-p[a],v=p[b+2]-p[a+2],s=p[c]-p[a],t=p[c+2]-p[a+2],dx=x-p[a],dz=z-p[a+2],det=u*t-v*s;
   if(Math.abs(det)>.00001){
    let j=(dx*t-dz*s)/det,k=(u*dz-v*dx)/det;
    if(j<-.00001||k<-.00001||j+k>1.00001)continue;
    let y=A+j*(B-A)+k*(C-A);
    if(water){wet=true;continue}
    if(y<=level+.43)floor=Math.max(floor,y);
    else if(!spawn&&y<level+1.72)return null
   }else if(!spawn&&hi>level+.43&&lo<level+1.64){
    // 在小腿和胸部之间截取竖直墙面。取截面线段的最近点。
    let h=Math.max(lo,Math.min(hi,level+.95)),l=Infinity,r=-Infinity;
    let useX=Math.abs(u)+Math.abs(s)>Math.abs(v)+Math.abs(t);
    const f=useX?u:v,g=useX?s:t;
    if((A-h)*(B-h)<=0&&A!==B){l=r=f*(h-A)/(B-A)}
    if((A-h)*(C-h)<=0&&A!==C){let m=g*(h-A)/(C-A);l=Math.min(l,m);r=Math.max(r,m)}
    if((B-h)*(C-h)<=0&&B!==C){let m=f+(g-f)*(h-B)/(C-B);l=Math.min(l,m);r=Math.max(r,m)}
    if(l>r)continue;
    const w=Math.abs(f)>Math.abs(g)?f:g;
    if(!w)continue;
    const slope=(Math.abs(f)>Math.abs(g)?(useX?v:u):(useX?t:s))/w;
    const d=useX?dx:dz,e=useX?dz:dx,q=Math.max(l,Math.min(r,(d+e*slope)/(1+slope*slope)));
    if((q-d)**2+(q*slope-e)**2<.0625)return null
   }
  }
  return (!Number.isFinite(floor)||floor<level-1.45||wet&&floor<.26)?null:floor
 }
}
