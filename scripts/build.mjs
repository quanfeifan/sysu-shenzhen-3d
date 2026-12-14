import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';

const read = file => readFileSync(file, 'utf8');
const notices = ['LICENSE', 'licenses/three.txt'].map(read).join('\n\n');
const thumbnails = readdirSync('assets/thumbs').filter(n => n.endsWith('.jpg')).sort()
  .map(n => 'data:image/jpeg;base64,' + readFileSync('assets/thumbs/' + n).toString('base64'));
mkdirSync('dist', {recursive:true});

for (const walk of [false, true]) {
  const result = await build({
    entryPoints:['src/viewer/app.js'], write:false, bundle:true, format:'iife', target:'es2021',
    minify:true, legalComments:'inline', define:{WALK_MODE:String(walk)},
    plugins:[{name:'images', setup(b){
      b.onResolve({filter:/^campus:thumbs$/}, () => ({path:'thumbs', namespace:'images'}));
      b.onLoad({filter:/.*/,namespace:'images'}, () => ({contents:JSON.stringify(walk ? [] : thumbnails),loader:'json'}));
    }}]
  });
  const code = result.outputFiles[0].text.replaceAll('</script', '<\\/script');
  const html = read(walk ? 'src/walk/walk.html' : 'src/viewer/viewer.html')
    .replace('<!-- LICENSE -->', '')
    .replace('</head>', () => '<!--\n'+notices+'\n-->\n</head>')
    .replace('/* STYLE */', () => read('src/viewer/screen.css'))
    .replace(walk ? '/*WALK*/' : '/* APP */', () => code);
  const output = walk ? 'dist/walk.html' : 'dist/index.html';
  writeFileSync(output, html);
  console.log(output, Buffer.byteLength(html), 'bytes');
}
