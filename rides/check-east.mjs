import {build} from "esbuild";
import {readFileSync} from "node:fs";
let code=readFileSync("src/eastChase.js","utf8");
let math=code.slice(0,code.indexOf("export function chase("))+"const camera=new T.PerspectiveCamera(42,16/9,.16,12500),target=new V();\n"+code.slice(code.indexOf("const camAt="),code.indexOf(" camera.near=.16;"));
let r=await build({stdin:{contents:math+`
let head=1080,foot=1080,maxyaw=0,maxjump=0,left=0,right=0,tilt=0,last=new T.Quaternion();
for(let i=0;i<2880;i++){
 const {p,r,n,f,bank}=camAt(i/48),offset=camera.position.clone().sub(p);
 let yaw=180/Math.PI*Math.abs(Math.atan2(offset.dot(r),-offset.dot(f)));
 if(!Number.isFinite(yaw)||yaw>10)throw Error('off axis '+i);
 maxyaw=Math.max(maxyaw,yaw);
 if(i)maxjump=Math.max(maxjump,180/Math.PI*last.angleTo(camera.quaternion));
 last.copy(camera.quaternion);
 const base=p.clone().addScaledVector(f,-.61).project(camera);
 foot=Math.min(foot,(base.y+1)*540);
 const top=p.clone().addScaledVector(n,2.13).addScaledVector(r,-1.47*sin(bank)).project(camera);
 head=Math.min(head,(1-top.y)*540);
 left=Math.min(left,top.x);
 right=Math.max(right,top.x);
 tilt=Math.max(tilt,Math.abs(bank)*180/Math.PI)
}
console.log(JSON.stringify({frames:2880,maxyaw,maxjump,tilt,head,foot,left,right},null,2));
`,resolveDir:process.cwd()+'/src'},bundle:true,write:false,platform:'node'});
Function(r.outputFiles[0].text)();
