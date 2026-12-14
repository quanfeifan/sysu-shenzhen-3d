import {build} from 'esbuild';
import {writeFileSync,mkdirSync} from 'node:fs';
const r=await build({entryPoints:['app.js'],write:false,bundle:true,minify:true,legalComments:'inline',target:'es2021',format:'iife'});
mkdirSync('.work',{recursive:true});
writeFileSync('.work/drone.html','<!doctype html><meta charset=utf-8><style>body{margin:0;background:#000;overflow:hidden}</style><main></main><script>'+r.outputFiles[0].text.replaceAll('</script','<\\/script')+'</script>');
