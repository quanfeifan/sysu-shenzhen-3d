import thumbs from 'campus:thumbs';
import {views} from './views.js';
import {reel} from './tour.js';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
const $=id=>document.querySelector(id),click=(id,f)=>$(id).onclick=f;
const pad=n=>String(n).padStart(2,'0'),clock=s=>pad(Math.floor(s/60))+':'+pad(Math.floor(s%60));
const pathPause='M5 4h5v16H5zm9 0h5v16h-5Z',pathPlay='M5 3v18l16-9Z';
export function mount({layers,camera,renderer,vec,target,draw,resize,lightPreset,lighting,shot,film,clearShot,fit}){
 const dom=renderer.domElement,controls=new OrbitControls(camera,dom);
 controls.target=target;controls.maxPolarAngle=1.547;controls.minDistance=15;controls.maxDistance=5200;controls.screenSpacePanning=false;
 const order=[48,49,50,51,52,53,54,55,40,45,41,42,43,44,46,47,1,35,15,2,16,22,23,38,5,4,17,3,18,7,20,31,6,29,30,8,21,10,27,36,19,26,11,32,14,24,39,25,37,9,28,34,33,12,0,13];
 const doc=document.body,strip=$('#strip'),dialog=$('dialog'),tags=$('#tags'),sun=$('#sun'),pins=$('#markers');
 let clay=false,trees=true;
 let index=1,markers=false,dusk=false,travel=false,playing=false,start=0,time=0,anim=0,queued=0,lock=false;
 const scenes=views.map(v=>v[0]),points=[
  [3,609,778,122],[2,638,872,64],[5,543,839,44],[6,337,993,49],[7,355,928,13],[8,464,849,47],[14,743,736,46],
  [24,744,708,26,'东教圆庭'],[29,341,956,4,'博济广场'],[26,251,915,12,'西园球场'],[34,996,750,12,'东园球场'],[9,1031,733,91],[10,185,893,87],[11,445,615,43,'体育馆'],[11,573,654,43,'中山堂'],[4,562,790,61],[15,658,947,6],
  [22,559,933,39,'理学园'],[23,777,880,45,'工学园'],[27,222,849,12,'西运动场'],[37,839,754,17,'东运动场']
 ];
 function refresh(){
  let az=Math.atan2(camera.position.x-target.x,camera.position.z-target.z);
  $('#north svg').style.transform='rotate('+(-az)+'rad)';
  if(!markers||travel)return;
  const placed=[];
  for(let [x,p] of labels){
   let v=p.clone().project(camera),left=(1+v.x)*innerWidth/2,top=(1-v.y)*innerHeight/2;
   let hide=v.z>1||v.z<0||left<56||left>innerWidth-72||top<100||top>innerHeight-(innerWidth>620?170:140)||placed.some(([a,b])=>Math.abs(a-left)<114&&Math.abs(b-top)<54);
   x.hidden=hide;
   if(!hide){x.style.left=left+'px';x.style.top=top+'px';placed.push([left,top])}
  }
 }
 const labels=points.map(([i,u,v,h,title])=>{
  const el=document.createElement('button');el.className='pin';el.innerHTML='<span>'+(title||scenes[i])+'</span>';
  el.onclick=()=>{
   select(i);
   const angle={'理学园':[620,1055,153],'工学园':[844,994,152],'西运动场':[327,822,131],'东运动场':[732,783,150],'体育馆':[397,492,121],'中山堂':[597,568,96]}[title];
   if(angle){
    shot(angle,[u,v,h*.43],fit(31.5));controls.update();refresh();
    $('#place').textContent=title;$('#counter').textContent='•';
    buttons.forEach(b=>b.removeAttribute('aria-current'))
   }
  };
  pins.appendChild(el);return [el,vec([u,v,h])]
 });
 pins.hidden=true;
 const buttons=order.map(i=>{
  let b=document.createElement('button');b.className='tile';b.innerHTML='<img alt="" draggable="false" src="'+thumbs[i]+'"><span>'+scenes[i]+'</span>';b.onclick=()=>select(i);strip.append(b);return b
 });
 function updateText(i){
  const n=order.indexOf(i);
  $('#place').textContent=scenes[i];$('#counter').textContent=pad(n+1)+' / '+pad(order.length);
  buttons.forEach((b,j)=>b.setAttribute('aria-current',String(j===n)));
  const a=buttons[n];strip.scrollLeft=a.offsetLeft-a.parentElement.offsetLeft+(a.offsetWidth-strip.clientWidth)/2;
  sun.setAttribute('aria-pressed',dusk)
 }
 function select(i,remember=false){
  if(travel)stop(false);
  lock=true;index=i;
  if(!remember)dusk=(i===12);
  let [,p,t,fov]=views[i];lightPreset(dusk);shot(p,t,fit(fov));controls.update();updateText(i);refresh();lock=false
 }
 function relative(n){select(order[(order.length+n+order.indexOf(index))%order.length])}
 function relight(){lighting(target,camera.position.distanceTo(target))}
 function renderWhenFree(){
  if(queued||travel||lock)return;
  queued=requestAnimationFrame(()=>{queued=0;if(!travel){draw();refresh()}})
 }
 controls.addEventListener('change',renderWhenFree);
 controls.addEventListener('end',()=>{if(!travel){relight();renderWhenFree()}});
 strip.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();strip.scrollBy({left:Math.sign(e.deltaY)*266})}},{passive:false});
 function zoom(k){
  camera.position.sub(target).multiplyScalar(k).add(target);controls.update();relight();renderWhenFree()
 }
 click('#plus',()=>zoom(.79));click('#minus',()=>zoom(1.27));click('#prev',()=>relative(-1));click('#next',()=>relative(1));
 click('#north',()=>select(13));click('#reset',()=>select(1));
 click('#about',()=>dialog.showModal());click('#close',()=>dialog.close());
 dialog.onclick=e=>{if(e.target===dialog){let b=dialog.getBoundingClientRect();if(e.x<b.left||e.x>b.right||e.y<b.top||e.y>b.bottom)dialog.close()}};
 click('#hide',()=>doc.classList.add('clean'));click('#restore',()=>doc.classList.remove('clean'));
 tags.onclick=()=>{markers=!markers;pins.hidden=!markers;tags.setAttribute('aria-pressed',markers);refresh()};
 click('#clay',()=>{clay=!clay;layers(clay,trees);$('#clay').setAttribute('aria-pressed',clay);draw()});
 click('#trees',()=>{trees=!trees;layers(clay,trees);$('#trees').setAttribute('aria-pressed',!trees);draw()});
 sun.onclick=()=>{dusk=!dusk;lightPreset(dusk);relight();draw();sun.setAttribute('aria-pressed',dusk)};
 click('#photo',()=>{
  draw();let a=document.createElement('a');a.download='中深 · '+scenes[index]+'.png';a.href=dom.toDataURL('image/png');a.click()
 });
 function playIcon(){$('#play path').setAttribute('d',playing?pathPause:pathPlay)}
 function seek(t){
  time=Math.max(0,Math.min(60,t));let f=film(time,false);
  $('#place').textContent=f.name;$('#counter').textContent=pad(f.i+1)+' / '+pad(reel.length-1);
  $('.player time').textContent=clock(time)+' / 01:00';$('#seek').value=time;
 }
 function run(){
  if(!playing||!travel)return;
  seek((performance.now()-start)/1000);
  if(time>=60){playing=false;playIcon();return}
  anim=requestAnimationFrame(run)
 }
 function pause(){
  if(!travel)return;playing=!playing;playIcon();
  if(playing){if(time>=60)time=0;start=performance.now()-time*1000;run()}else cancelAnimationFrame(anim)
 }
 function stop(restore=true){
  playing=travel=false;cancelAnimationFrame(anim);doc.classList.remove('touring');controls.enabled=true;clearShot();
  layers(clay,trees);if(restore)select(index,true)
 }
 click('#tour',()=>{
  doc.classList.add('touring');layers(false,true);travel=true;time=0;controls.enabled=false;clearShot();pause()
 });
 click('#exit',()=>stop());click('#play',pause);
 $('#seek').oninput=e=>{let v=Number(e.target.value);start=performance.now()-v*1000;seek(v)};
 addEventListener('keydown',e=>{
  if(dialog.open||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.code==='Escape'){if(travel)stop();doc.classList.remove('clean');return}
  if(e.code==='KeyH'&&!travel)doc.classList.toggle('clean');
  if(e.target.tagName==='INPUT')return;
  if(travel){if(e.code==='Space'){e.preventDefault();pause()}return}
  if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();relative(e.code==='ArrowLeft'?-1:1)}
 });
 addEventListener('resize',()=>{
  resize(innerWidth,innerHeight);
  if(travel)seek(time);
  else{camera.fov=fit(views[index][3]);draw();refresh();updateText(index)}
 });
 const deep=/^#view=(\d+)$/.exec(location.hash);
 strip.style.scrollBehavior='auto';select(deep&&order.includes(Number(deep[1]))?Number(deep[1]):48);strip.style.scrollBehavior='';$('#load').remove()
}
