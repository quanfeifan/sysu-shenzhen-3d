import {readFileSync as read,writeFileSync as save,mkdirSync,existsSync} from 'node:fs';
import {build} from 'esbuild';
const source=read('src/eastChase.js','utf8');
const piece=source.slice(0,source.indexOf('function pos(s)'));
const setup=piece+`
 import {path as previous,L as oldLength} from './descent.js';
 const xy=p=>[Math.round(10*((p.x+.9)/.624+254))/10,Math.round(10*((p.z-.45)/.624+705))/10];
 const current=Array.from({length:481},(_,i)=>xy(path(dist(i/8))));
 const old=Array.from({length:240},(_,i)=>xy(previous(24+(oldLength-78)*i/239)));
 module.exports={current,old};`;
const built=await build({stdin:{contents:setup,resolveDir:process.cwd()+'/src'},platform:'node',format:'cjs',write:false,bundle:true});
const tmp={};Function('module',built.outputFiles[0].text)(tmp);
const {old,current}=tmp.exports;
const toPath=arr=>'M'+arr.map(p=>p.join(' ')).join(' L');
mkdirSync('dist',{recursive:true});
const poster='.work/east/1020.jpg';
if(existsSync(poster))save('dist/相山东路·后视.jpg',read(poster));
let svg=read('src/east-guide.html','utf8').replaceAll('@OLD@',toPath(old)).replaceAll('@NEW@',toPath(current)).replace('@SAMPLES@',JSON.stringify(current));
const shots=[3,13,22,35,53].map(i=>'data:image/jpeg;base64,'+read('.work/east/test'+i+'.jpg').toString('base64'));
svg=svg.replace('@SHOTS@',JSON.stringify(shots));
const file='dist/相山东路·路线对照.html';

save(file,svg);
console.log([0,7,12,20,22,31,34,40,47,49,53,59].map(t=>[t,current[t*8]]));
