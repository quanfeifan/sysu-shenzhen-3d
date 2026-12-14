import {build} from 'esbuild';
import {readFileSync as read,writeFileSync,mkdirSync} from 'node:fs';
const load=f=>read(f,'utf8');
const source=load('src/app.js').replace('camera.near=Math.max(.47,Math.min(84,r*.017))','camera.near=.16');
const r=await build({stdin:{contents:source+`
 import {ride} from './ride.js';
 let target=new T.Vector3();
 ride({T,scene,renderer,camera,target,lighting,draw,campus,sky,lightPreset});
`,resolveDir:process.cwd()+'/src'},bundle:true,write:false,minify:true,plugins:[{name:'course',setup(b){
 b.onLoad({filter:/model\.js$/},a=>({contents:"import {cut,road} from './descent.js';\n"+load(a.path).replace("return max(0,h)","return cut(x,z,max(0,h))").replace('const grove=createGrove','road({planted,group,quad,box,cyl,local,tree,material});const grove=createGrove')}))
}}]});
mkdirSync('.work',{recursive:true});
mkdirSync('dist',{recursive:true});
writeFileSync('.work/ride.html','<!doctype html><meta charset=utf-8><style>body{margin:0}</style><main></main><script>'+r.outputFiles[0].text.replaceAll('</script','<\\/script')+'</script>');
