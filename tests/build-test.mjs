import {readFileSync as read,writeFileSync,mkdirSync} from 'node:fs';
import {build} from 'esbuild';

const r=await build({stdin:{resolveDir:process.cwd()+'/src/campus',contents:`
import {buildCampus,X,Z,S} from './model.js';
import {homes,homePoint} from './pilotis.js';
import {terrain} from '../walk/ground.js';
import {rails,bays,walkLine} from './south.js';
const {campus}=buildCampus(),ground=terrain(campus),pi=Math.PI,cos=Math.cos,sin=Math.sin;
import {routes,axis,at} from '../walk/routes.js';
const extra=homes.map(h=>[h.name+'横向',at(h.u,h.v,h.a,0,-h.w/2+.31),.18,at(h.u,h.v,h.a,0,h.w/2-.31),.18]);
const front=[];
for(const path of rails){
 const trace=walkLine(path);
 for(let i=1;i<trace.length;i++){
  const [u,y,v]=trace[i-1],[w,h,z]=trace[i];
  front.push(['步道 '+u,axis(v,u),y,axis(z,w),h])
 }
 const pts=bays(path);
 for(let j=1;j<pts.length;j++){
  const a=pts[j-1],b=pts[j],x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
  let blocked=false,y=Math.abs(x)<58.5?.32:0;
  for(let k=0;k<=25;k++){
    let r=ground(...axis(z+1-k*.08,x),y);
    if(r===null){blocked=true;break}y=r
  }
  if(!blocked)throw Error('wall gap '+x)
 }
}
window.tests=routes.concat(extra,front).map(([label,start,level,end,goal])=>{
 const d=Math.hypot(start[0]-end[0],start[1]-end[1]),n=Math.ceil(d/.12);
 let y=ground(...start,level,true);
 for(let j=0;j<=n;j++){
  const x=start[0]+(end[0]-start[0])*j/n,z=start[1]+(end[1]-start[1])*j/n;
  const h=ground(x,z,y);
  if(h===null)return [label,'blocked',j/n,x/S+610,z/S+778,y];
  y=h
 }
 return [label,Math.abs(goal-y)<.65?'pass':'height',y,goal]
});
`},bundle:true,write:false,minify:true});
mkdirSync('.work',{recursive:true});
writeFileSync('.work/test.html','<script>'+r.outputFiles[0].text+'</script>');
