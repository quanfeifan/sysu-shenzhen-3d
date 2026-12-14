import * as T from 'three';
// 以原项目总图中截取的 1210×855 局部图为坐标基准，图书馆在 (254,705)。
// 主线从北平台绕至相山东路，沿东教学楼南侧回折，最后汇入逸仙大道北段。
const V=T.Vector3;
const points=[
 [127,656],[144,633],[162,610],[184,594],[230,579],[266,576],[298,582],[337,596],[369,600],
 [388,590],[396,567],[400,543],[408,530],[426,521],[444,520],[468,529],[484,529],
 [500,519],[520,502],[534,498],[550,503],[572,522],[592,536],[610,540],
 [626,535],[638,521],[638,506],[630,493],[615,482],[597,478],[579,472],[571,459],
 [574,442],[586,431],[604,413],[613,399],[614,389],[605,374],[592,362],
 [569,359],[505,359],[465,360],[447,356],[437,345],[437,332],[445,319],
 [464,304],[470,288],[465,268],[448,252],[439,233],[436,210],[440,187],
 [446,170],[439,157],[412,150],[345,137],[247,118],[195,108],[169,106],[135,108],[85,123],[54,134]
];
const curve=new T.CatmullRomCurve3(points.map(([x,y])=>new V((x-254)*.624-.9,0,(y-705)*.624+.45)));
curve.arcLengthDivisions=6000;
export const L=curve.getLength();
const clip=x=>Math.min(1,Math.max(0,x)),smooth=x=>clip(x)**2*(3-2*clip(x));
export const at=points.map(([a,b],k)=>curve.getLengths(6000)[Math.round(k*6000/(points.length-1))]);
const low=at[53],top=at[7];
const grade=s=>{
 const a=Math.max(s-top,0),b=low-top,e=42;
 const ramp=x=>x<0?0:x<e?x*x/(2*e):x-e*.5;
 const slope=(ramp(a)-ramp(a-b+e))/(b-e);
 return 45.31-44.8*slope
};
export function path(s){
 let p=curve.getPointAt(clip(s/L));p.y=grade(s);return p
}
export function basis(s){
 const f=path(s+.65).sub(path(s-.65)).normalize(),r=new V(f.z,0,-f.x).normalize();
 return {p:path(s),f,r}
}
const samples=Array.from({length:Math.ceil(L/1.2)+1},(_,i)=>{const {p,r}=basis(1.2*i);return [p.x,p.z,p.y,i*1.2,r.x,r.z]});
function near(x,z){
 let d=1e9,h=0,k=0,l=0;
 for(let i=0;i<samples.length;i++){
  const a=samples[i],dx=x-a[0],dz=z-a[1],m=dx*dx+dz*dz;
  if(m<d){d=m;h=a[2];k=a[3];l=dx*a[4]+dz*a[5]}
 }
 return [Math.sqrt(d),h,k,l]
}
export function cut(u,v,h){
 if(u<535||u>750||v<563||v>792)return h;
 let [d,y,s,l]=near((u-610)*2.25,(v-778)*2.25);
 if(d>41)return h;
 const span= s>at[52]?12: s<at[8]?11:8;
 let level=y-.22;
 return T.MathUtils.lerp(level,h,smooth((d-span)/25))
}
export const mapLine=Array.from({length:Math.floor(L/2)+1},(_,i)=>{let p=path(i*2);return [610+p.x/2.25,778+p.z/2.25]});
