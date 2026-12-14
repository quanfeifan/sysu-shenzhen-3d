import * as T from 'three';
const V=T.Vector3,pts=[[636,778],[643,771],[654,754],[647,734],[617,716],[583,722],[557,710],[535,690],[540,667],[534,641],[540,618],[550,610],[574,608],[591,611]];
const spline=new T.CatmullRomCurve3(pts.map(([a,b])=>new V((a-610)*2.25,0,(b-778)*2.25)));
spline.arcLengthDivisions=3000;
export const L=spline.getLength(),clamp=t=>Math.min(1,Math.max(0,t));
export function path(s){
 let u=clamp(s/L),v=spline.getPointAt(u);
 v.y=44*(1-u*u*(3-2*u))+.38;return v
}
export function basis(s){
 let f=path(s+1).sub(path(s-1)).normalize(),r=new V(f.z,0,-f.x).normalize();
 return {f,r,p:path(s)}
}
const samples=Array.from({length:Math.ceil(L/2)},(_,i)=>path(i*2));
function near(x,z){
 let d=Infinity,h=0;
 for(let v of samples){
  let a=x-v.x,b=z-v.z,l=a*a+b*b;if(l<d){d=l;h=v.y}
 }return [Math.sqrt(d),h]
}
export function cut(u,v,h){
 if(u<500||u>691||v<570||v>810)return h;
 let [d,y]=near((u-610)*2.25,(v-778)*2.25),k=clamp((d-10)/29);
 return T.MathUtils.lerp(y-.65,h,k*k*(3-2*k))
}
export function road({planted,group,quad,box,cyl,local,tree,material}){
 group('20 图书馆后山弯道');
 for(let i=planted.length-1;i>=0;i--){
  let [x,y,z]=planted[i];if(Math.abs(x)<340&&z> -450&&near(x,z)[0]<13)planted.splice(i,1)
 }
 let seed=841,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const asphalt=material('路面',6,(c,f,w,h)=>{
  f(0,0,w,h,'#666b70');for(let i=0;i<90000;i++)f(rand()*w,rand()*h,2,2,rand()<.48?'#23252824':'#afad9b29')
 });
 for(let j=0;j<L;j++){
  let A=basis(j),B=basis(j+1);
  const pt=({p,r},x,y)=>[p.x+r.x*x,p.y+y,p.z+r.z*x];
  function band(x,z,y,m,y2=y){quad(pt(A,x,y),pt(B,x,y),pt(B,z,y2),pt(A,z,y2),m,1/6,Math.abs(z-x)/6)}
  band(-5.6,5.6,0,asphalt);
  if(j%7<3)band(-.085,.085,.016,0xffd273);
  for(let s of [-1,1]){
   band(s*5.12,s*5.25,.015,0xeee6cc);
   band(s*5.6,s*5.6,-1.4,0x787469,.15);band(s*5.6,s*6.45,.15,0xb7b4a8);
   band(s*6.45,s*6.45,-1.6,0x857c6b,.15);
   band(s*6.45,s*9.5,-.06,0x758e43,-.85);
   band(s*6.08,s*6.08,.54,0xb0b8b3,.81);band(s*6,s*6.17,.81,0xe4e3d8);
   if(j%4===0){
    let [x,y,z]=pt(A,s*6.15,0);
    local(x,z,Math.atan2(-A.r.z,A.r.x)*-180/Math.PI,y,()=>{
     box(0,0,0,.16,.92,.16,0x69777c);box(-s*.13,.67,0,.08,.12,.25,0xffac27)
    })
   }
   if(j%8===0&&j>27&&j<L-35){
    let [x,y,z]=pt(A,s*(10+rand()*2),0);tree(x,z,7+rand()*5,null);
    if(j%16===0){let [u,,v]=pt(A,s*8.48,0);tree(u,v,2+rand(),y-.6)}
   }
   if(j%31===0&&s===1){
    let [x,y,z]=pt(A,s*6.32,0);
    cyl(x,y,z,.096,6.2,0x43545a,10,.065);cyl(x,y+6.15,z,.44,.13,0x253639,16);cyl(x,y+6,z,.29,.16,0xffebc7,16)
   }
  }
 }
}
