import {build} from 'esbuild';
import {readFileSync as read,writeFileSync,mkdirSync} from 'node:fs';
const load=f=>read(f,'utf8');
const source=load('src/app.js')
 .replace('camera.near=Math.max(.47,Math.min(84,r*.017))','camera.near=.16')
 .replace('evening?.00063:.00056','evening?.0036:.00296')
 .replace('antialias:true','antialias:false');
const r=await build({stdin:{contents:source+`
 import {chase} from './eastChase.js';
 let target=new T.Vector3();
 chase({scene,renderer,camera,target,lighting,draw,campus,sky,materials,ambient,sun});
`,resolveDir:process.cwd()+'/src'},bundle:true,write:false,minify:true,plugins:[{name:'course',setup(b){
 b.onLoad({filter:/model\.js$/},a=>({contents:"import {cut} from './xiangEast.js';import {road} from './eastStreet.js';\n"+load(a.path).replace("for(let pts of walk)path","for(let pts of walk.filter((_,i)=>![1,8,9].includes(i)))path").replace("for(let pts of aux)tRoad","for(let pts of aux.filter((_,i)=>i!==12))tRoad").replace("return max(0,h)","return cut(x,z,max(0,h))").replace('const grove=createGrove','road({planted,group,quad,box,cyl,local,tree,material,stone,brick,beam,hill,paver,face});const grove=createGrove')}));
 b.onLoad({filter:/grove\.js$/},a=>({contents:load(a.path).replaceAll('/510','/200')}));
 b.onLoad({filter:/finish\.js$/},a=>({contents:load(a.path)
 .replace('const uniforms={','const uniforms={toRider:{value:new T.Matrix4()},shutter:{value:new T.Matrix4()},')
 .replace('uniform float ev;', 'uniform float ev; uniform mat4 shutter,toRider;')
 .replace('renderer.getDrawingBufferSize(dim);','renderer.getDrawingBufferSize(dim);uniforms.shutter.value.copy(camera.userData.blur);uniforms.toRider.value.copy(camera.userData.toRider);')
 .replace('rgb*=ev;',`
    // 相机运动矢量只影响静态景物与路面，移动主体以深度和画面位置分离。
    vec2 q0=tex*2.-1.;
    float depth=texture2D(dep,tex).x;
    vec4 before=shutter*vec4(q0,2.*depth-1.,1.);
    vec2 dv=.5*(q0-before.xy/before.w);
    vec3 loc=(toRider*vec4(p,1.)).xyz;
    float k=max(1.-smoothstep(.018,.075,loc.y),smoothstep(1.42,1.68,max(abs(loc.x),abs(loc.z))));
    float len=length(dv);
    if(len>.0008 && k>.01){
      dv*=min(1.,.017/(len+.000001))*k;
      vec3 sum=rgb*2.;
      for(int j=1;j<=5;j++){
       vec2 u=dv*float(j)/10.;
       sum+=texture2D(colorMap,tex-u).rgb+texture2D(colorMap,tex+u).rgb;
      }
      rgb=mix(rgb,sum/12.,smoothstep(.0008,.0017,len));
    }
    rgb*=ev*.965;
    rgb*=vec3(1.025,1.,.976);
    rgb+=vec3(.001,.004,.01)*(1.-smoothstep(0.,.3,rgb.g));
 `).replace('rgb,.954','rgb,.994').replace('rgb*=1.-.115','rgb*=1.-.139')
 }));
}}]});
mkdirSync('.work',{recursive:true});writeFileSync('.work/east.html','<!doctype html><meta charset=utf-8><style>body{margin:0}</style><main></main><script>'+r.outputFiles[0].text.replaceAll('</script','<\\/script')+'</script>');
