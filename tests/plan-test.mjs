import {build} from "esbuild";
import fs from "node:fs";
const base=process.argv[2]||".", dir=base+"/src/campus";
const current=base===".";
const r=await build({stdin:{resolveDir:dir,contents:`
 import {buildCampus} from "./model.js";
 ${current?'import {rails,walkLine,bays,borderPlan} from "./south.js"; import {plaza} from "./network.js";':''}
 window.boxes=[];
 const {campus,hill,planted}=buildCampus();
 window.layout={...window.routes,${current?'walls:borderPlan(),walks:rails.map(l=>walkLine(l).map(([x,y,z])=>plaza(x,z))),spans:rails.map(l=>bays(l).length-1),':''}grid:Array.from({length:801},(_,j)=>Array.from({length:1201},(_,i)=>Math.round(hill(i,j+300)*100)/100)),boxes,trees:planted.map(([x,y,z])=>[610+x/2.25,778+z/2.25])};
`},bundle:true,write:false,plugins:[{name:"record",setup(b){
 b.onLoad({filter:/model\.js$/},args=>{
 let s=fs.readFileSync(args.path,"utf8");
 s=s.replace("let l=x-w*.5,r=x+w*.5",`
 if((w>=2.6&&d>=2.6||sector.startsWith("28")&&w>3)&&(h>=1.72||w*d>=180||sector.startsWith('20')||sector.startsWith('28'))){
  const [U,Y,V]=absolute(x,y,z);
  if(Y<5.01 || Y<14.9&&h>=3&&w*d>130){
   boxes.push([sector.slice(0,2),610+U/S,778+V/S,w/S,d/S,Math.atan2(pose[3],pose[2]),Y,h,m?.name||''])
  }
 }
 let l=x-w*.5,r=x+w*.5`).replace("const land=material(", "window.routes={roadMain,ringParts:typeof ring==='undefined'?[bufferRoad]:ring,beltParts:typeof belts==='undefined'?[southBelt]:belts,bufferRoad,southBelt,aux,lake,river,walk,sidewalks,external:typeof exterior==='undefined'?[]:exterior};const land=material(");
 return {contents:s}
 })
}}]});
fs.mkdirSync('.work',{recursive:true});fs.writeFileSync('.work/layout.html','<script>'+r.outputFiles[0].text+'</script>');
