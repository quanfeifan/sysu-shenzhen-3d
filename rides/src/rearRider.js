import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const {sin,cos,PI}=Math,V=T.Vector3,teal=0x048983,navy=0x112234,steel=0xb5c2c2,cream=0xfff1cc,leather=0x562d23,orange=0xff9821,red=0xed4824,skin=0xffac99;
function pattern(w,h,fn){
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;
 fn(cv.getContext('2d'),w,h);
 let map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;return map
}
function daylight(renderer){
 const image=pattern(1024,512,(c,w,h)=>{
  let g=c.createLinearGradient(0,0,0,h);for(let [i,v] of [[0,'#4b86b3'],[.33,'#bcdfed'],[.48,'#ffefc2'],[.53,'#857d66'],[1,'#51575f']])g.addColorStop(i,v);
  c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let j=0;j<120;j++){c.fillStyle=j%5?'#1a362f':'#425549';let y=220+34*sin(j*.34)+18*cos(j*1.1);c.fillRect(j*9,y,9,286-y)}
  c.fillStyle='#fff';for(let x of [0,430,780])c.fillRect(x,95,130,36)
 });
 image.mapping=T.EquirectangularReflectionMapping;
 let gen=new T.PMREMGenerator(renderer),env=gen.fromEquirectangular(image).texture;gen.dispose();image.dispose();return env
}
export function rearRider(renderer){
 const root=new T.Group(),bike=new T.Group(),rider=new T.Group(),bag=new T.Group(),helmet=new T.Group();
 root.add(bike);bike.add(rider);rider.add(bag,helmet);rider.position.set(0,.77,-.19);
 bag.position.set(0,.285,-.252);bag.rotation.x=.14;helmet.position.set(0,.792,.184);
 const env=daylight(renderer),mats=new Map(),wheels=[],ears=[],ribbons=[];
 const weave=pattern(128,128,(c,w,h)=>{c.fillStyle='#999';c.fillRect(0,0,w,h);for(let i=0;i<128;i+=4)for(let j=0;j<128;j+=4){c.fillStyle='#ededed';c.fillRect(i+((j/4)%2)*2,j,1.8,3.2)}});
 weave.wrapS=weave.wrapT=T.RepeatWrapping;weave.repeat.set(5,5);
 function mat(color,kind='satin'){
  if(color.isMaterial)return color;
  const key=color+kind;if(!mats.has(key)){
   const shiny=kind==='enamel',metal=kind==='metal',cloth=kind==='cloth';
   const o=new T.MeshStandardMaterial({color,roughness:shiny?.19:metal?.26:cloth?.87:.54,metalness:metal?.72:shiny?.16:.015,envMap:env,envMapIntensity:shiny?1.25:metal?1.38:.35});
   if(cloth){o.bumpMap=weave;o.bumpScale=.00036}
   mats.set(key,o)
  }return mats.get(key)
 }
 function obj(p,g,v,c,k){let o=new T.Mesh(g,mat(c,k));o.position.set(...v);o.receiveShadow=true;p.add(o);return o}
 function egg(p,v,a,b,d,c,k){let o=obj(p,new T.SphereGeometry(1,44,28),v,c,k);o.scale.set(a,b,d);return o}
 function box(p,v,w,h,d,r,c,k){return obj(p,new RoundedBoxGeometry(w,h,d,5,r),v,c,k)}
 function rod(p,a,b,r,c,k,r2=r){
  let v=new V(...a),u=new V(...b),o=obj(p,new T.CylinderGeometry(r2,r,v.distanceTo(u),20),v.clone().lerp(u,.5).toArray(),c,k);o.quaternion.setFromUnitVectors(new V(0,1,0),u.sub(v).normalize());return o
 }
 function tube(p,pts,r,c,k){return obj(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new V(...a))),32,r,8),[0,0,0],c,k)}
 function print(p,x,y,z,w,h,tex){let o=obj(p,new T.PlaneGeometry(w,h),[x,y,z],new T.MeshStandardMaterial({map:tex,transparent:true,roughness:.72}));o.rotation.y=PI;return o}
 function border(p,x,y,z,a,b,r,d,c){
  let pts=[];for(let i=0;i<=4;i++)for(let k=0;k<6;k++){
   let ang=(i+k/5)*PI/2;
   pts.push([x+Math.sign(cos((i+.5)*PI/2))*(a-r)+r*cos(ang),y+Math.sign(sin((i+.5)*PI/2))*(b-r)+r*sin(ang),z]);
   if(i===4)break
  }tube(p,pts,d,c)
 }
 const tyre=0x191d22,chrome='metal',paint='enamel',cloth='cloth';
 for(let z of [-.61,.61]){
  let w=new T.Group();w.position.set(0,.238,z);bike.add(w);wheels.push(w);
  let tread=obj(w,new T.TorusGeometry(.165,.073,26,64),[0,0,0],tyre);tread.rotation.y=PI/2;
  rod(w,[-.077,0,0],[.077,0,0],.139,steel,chrome);
  for(let s of [-1,1]){
   rod(w,[s*.078,0,0],[s*.079,0,0],.124,navy);
   for(let j=0;j<8;j++){const t=j*PI/4;rod(w,[s*.08,0,0],[s*.08,.124*cos(t),.124*sin(t)],.012,0x88999b,chrome)}
   rod(bike,[s*.102,.238,z],[s*.12,.521,z*.6],.033,navy);
   rod(bike,[s*.085,.238,z],[s*.147,.238,z],.045,steel,chrome);
   if(z<0){
    rod(bike,[s*.121,.238,z],[s*.174,.51,-.685],.02,steel,chrome);
    const spring=Array.from({length:118},(_,j)=>[s*(.122+j*.00043)+.036*cos(.49*j),.265+j*.00196,-.615-j*.00059+.036*sin(.49*j)]);
    obj(bike,new T.TubeGeometry(new T.CatmullRomCurve3(spring.map(k=>new V(...k))),128,.009,8),[0,0,0],orange,chrome);
    rod(bike,[s*.11,.24,z],[s*.12,.27,-.15],.05,navy,chrome);
    egg(bike,[s*.154,.24,z],.018,.025,.025,steel,chrome);
   }
  }
 }
 box(bike,[0,.237,-.04],.46,.15,1.08,.063,teal,paint);
 box(bike,[0,.317,0],.45,.045,.89,.018,tyre);
 box(bike,[0,.54,-.443],.573,.356,.875,.157,teal,paint);
 box(bike,[0,.653,-.423],.58,.148,.895,.073,cream,paint);
 box(bike,[0,.721,-.416],.554,.074,.878,.037,navy);
 box(bike,[0,.769,-.401],.542,.124,.863,.061,leather,cloth);
 // 座垫上的滚边与压缝
 tube(bike,[[-.271,.777,-.43],[-.27,.777,-.736],[-.253,.777,-.811],[-.168,.777,-.832],[0,.777,-.833],[.168,.777,-.832],[.253,.777,-.811],[.27,.777,-.736],[.271,.777,-.43]],.005,0xc88754,cloth);
 for(let j=0;j<5;j++){
  const z=-.755+j*.046;
  tube(bike,[[-.263,.799,z],[-.229,.826,z],[-.174,.830,z-.004],[0,.831,z-.011],[.174,.830,z-.004],[.229,.826,z],[.263,.799,z]],.003,0x371c18,cloth)
 }
 tube(bike,[[-.271,.765,-.576],[-.263,.809,-.576],[-.233,.828,-.576],[-.153,.829,-.576],[0,.829,-.576],[.153,.829,-.576],[.233,.828,-.576],[.263,.809,-.576],[.271,.765,-.576]],.012,0x341e20,cloth);
 box(bike,[0,.591,.426],.49,.72,.19,.091,teal,paint).rotation.x=-.23;
 egg(bike,[0,.48,.607],.124,.091,.255,teal,paint);
 rod(bike,[0,.64,.417],[0,1.044,.344],.056,steel,chrome);
 box(bike,[0,1.057,.392],.44,.191,.239,.091,teal,paint);
 rod(bike,[-.445,1.059,.352],[.445,1.059,.352],.038,navy);
 // 组合尾灯、折边挡泥板、牌照和后扶手
 box(bike,[0,.623,-.872],.392,.119,.072,.035,0x293d47,chrome);
 box(bike,[0,.623,-.904],.365,.098,.041,.02,0x900b17,paint);
 const led=new T.MeshStandardMaterial({color:0xff3021,emissive:0xff2411,emissiveIntensity:1.42});
 border(bike,0,.624,-.927,.15,.031,.027,.0095,led);
 box(bike,[0,.624,-.93],.219,.009,.007,.003,led);
 box(bike,[0,.399,-.85],.207,.187,.053,.026,navy);
 const plate=pattern(640,232,(c,w,h)=>{
  c.fillStyle='#fff8d6';c.fillRect(0,0,w,h);c.fillStyle='#0a4b53';c.fillRect(0,0,w,61);
  c.textAlign='center';c.fillStyle='#fff8d6';c.font='bold 40px Microsoft YaHei';c.fillText('相 山   /   S H E N Z H E N',w/2,46);
  c.fillStyle='#133743';c.font='900 141px Arial';c.fillText('S • 1924',320,198)
 });
 box(bike,[0,.454,-.894],.331,.141,.03,.015,navy);
 print(bike,0,.454,-.911,.305,.113,plate);
 box(bike,[0,.296,-.888],.145,.026,.024,.012,0xcb2920,paint);
 tube(bike,[[-.26,.674,-.61],[-.298,.742,-.78],[-.239,.757,-.913],[0,.76,-.941],[.239,.757,-.913],[.298,.742,-.78],[.26,.674,-.61]],.016,steel,chrome);
 const glint=pattern(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#ff64279a');g.addColorStop(.4,'#ff250051');g.addColorStop(1,'#ff150000');c.fillStyle=g;c.fillRect(0,0,128,128)});
 const flare=new T.Sprite(new T.SpriteMaterial({map:glint,blending:T.AdditiveBlending,opacity:.65,transparent:true,depthWrite:false}));flare.position.set(0,.623,-.959);flare.scale.set(.69,.28,1);bike.add(flare);
 for(let s of [-1,1]){
  egg(bike,[s*.139,.475,-.913],.006,.006,.004,steel,chrome);
  box(bike,[s*.235,.583,-.842],.097,.064,.046,.022,navy,chrome);
  box(bike,[s*.235,.583,-.865],.076,.05,.044,.021,0xff9f21,paint);
  box(bike,[s*.235,.584,-.888],.048,.009,.005,.002,0xffed8f,paint);
  box(bike,[s*.239,.583,-.82],.082,.062,.065,.03,0xff830f,paint);
  rod(bike,[s*.247,1.1,.383],[s*.47,1.323,.36],.013,steel,chrome);
  const mir=egg(bike,[s*.506,1.347,.366],.092,.071,.035,navy,paint);
  mir.rotation.y=-s*.16;
  egg(bike,[s*.508,1.35,.352],.09,.066,.034,steel,chrome);
  egg(bike,[s*.508,1.35,.344],.08,.057,.032,0x91c1ce,chrome);
  rod(bike,[s*.116,.868,-.238],[s*.229,.653,.086],.099,0x263855,cloth);
  rod(bike,[s*.229,.66,.084],[s*.208,.43,.045],.087,0x263855,cloth);
  egg(bike,[s*.229,.653,.084],.094,.1,.096,0x263855,cloth);
  box(bike,[s*.212,.436,.108],.178,.148,.28,.068,orange,cloth);
  box(bike,[s*.212,.379,.108],.184,.056,.29,.027,cream);
  box(bike,[s*.212,.434,-.03],.113,.027,.014,.006,cream)
 }
 // 骑行服、手套、背包和软面料缝线
 egg(rider,[0,.296,.025],.309,.302,.255,0x04777e,cloth).rotation.x=.22;
 egg(rider,[0,.166,.001],.279,.104,.232,0x074564,cloth);
 egg(rider,[0,.48,.004],.314,.134,.26,0x28b3aa,cloth);
 for(let s of [-1,1]){
  tube(rider,[[s*.165,.31,-.239],[s*.2,.526,-.095],[s*.221,.552,.074],[s*.237,.219,.164]],.036,leather,cloth);
  tube(rider,[[s*.193,.417,.058],[s*.317,.264,.197],[s*.37,.222,.303],[s*.352,.283,.476]],.083,0x088785,cloth);
  rod(rider,[s*.339,.245,.228],[s*.359,.233,.261],.087,cream);
  rod(rider,[s*.35,.267,.446],[s*.353,.284,.485],.084,0x063c51,cloth);
  egg(bike,[s*.351,1.06,.354],.081,.074,.083,skin);
 }
 box(bag,[0,0,0],.443,.412,.226,.104,0xb74a17,cloth);
 box(bag,[0,.006,-.029],.426,.403,.225,.101,orange,cloth);
 box(bag,[0,-.153,-.01],.437,.101,.214,.045,leather,cloth);
 box(bag,[0,-.055,-.129],.338,.188,.087,.041,0xe56920,cloth);
 border(bag,0,-.055,-.171,.138,.068,.024,.004,0xac421b);
 box(bag,[0,.113,-.118],.394,.137,.063,.031,0xffb82f,cloth);
 box(bag,[0,.062,-.146],.351,.012,.009,.004,leather);
 const patch=pattern(480,480,(c,w,h)=>{
  c.fillStyle='#ffefc6';c.beginPath();c.arc(240,240,236,0,2*PI);c.fill();
  c.beginPath();c.arc(240,240,209,0,2*PI);c.clip();c.fillStyle='#133b48';c.fillRect(0,0,w,h);
  c.fillStyle='#ffad27';c.beginPath();c.arc(300,160,73,0,2*PI);c.fill();
  c.beginPath();c.moveTo(0,352);c.lineTo(180,126);c.lineTo(286,250);c.lineTo(356,184);c.lineTo(499,334);c.closePath();c.fillStyle='#ffefcf';c.fill();
  c.fillStyle='#16a69b';c.beginPath();c.moveTo(0,329);c.lineTo(160,201);c.lineTo(436,365);c.lineTo(99,471);c.fill()
 });
 print(bag,0,-.048,-.177,.118,.118,patch);
 for(let s of [-1,1]){
  box(bag,[s*.132,.073,-.159],.036,.195,.026,.012,leather,cloth);
  box(bag,[s*.132,.048,-.177],.057,.05,.019,.009,0x263239);
  box(bag,[s*.132,.047,-.189],.036,.016,.009,.004,0xd9ae72,chrome);
  for(let j=0;j<3;j++)egg(bag,[s*.132,.108+j*.027,-.172],.005,.006,.002,0x251213);
  tube(bag,[[s*.07,.19,-.037],[s*.053,.236,-.037],[0,.243,-.037]],.011,leather,cloth);
  box(bag,[s*.215,-.048,.006],.052,.163,.12,.024,0xc45415,cloth);
  box(bag,[s*.219,-.019,.005],.057,.025,.127,.012,0x754333,cloth)
 }
 // 螺旋尾巴造型挂饰
 const tail=new T.Group();bag.add(tail);tail.position.set(.191,.068,-.112);
 rod(tail,[0,0,0],[.027,-.08,-.04],.006,steel,chrome);
 tube(tail,Array.from({length:36},(_,j)=>{let t=j*.273,r=.046-j*.00113;return [.027+sin(t)*r,-.125+cos(t)*r,-.051-j*.0007]}),.0118,skin);
 egg(rider,[0,.515,.093],.29,.082,.276,red,cloth);
 egg(rider,[-.222,.504,-.055],.095,.079,.083,0xf65721,cloth);
 // 从后脑包覆到两侧的帽壳，球面条纹贴合曲率
 const shell=pattern(1536,768,(c,w,h)=>{
  c.fillStyle='#149e9e';c.fillRect(0,0,w,h);
  for(let x of [w*.25,w*.75]){
   c.fillStyle='#fbeec6';c.fillRect(x-27,0,54,h);
   c.fillStyle='#0a666c';c.fillRect(x-38,0,4,h);c.fillRect(x+34,0,4,h)
  }
  c.fillStyle='#0f636b';c.fillRect(0,401,w,97);
  c.fillStyle='#ffd268';c.fillRect(0,415,w,8);
  c.fillStyle='#fff0b9';c.fillRect(0,432,w,3)
 });
 const visor=mat(0xffffff,paint).clone();visor.map=shell;
 egg(helmet,[0,-.058,.022],.361,.28,.346,skin);
 let cap=obj(helmet,new T.SphereGeometry(1,96,64,0,2*PI,0,2.07),[0,.032,-.051],visor);cap.scale.set(.423,.361,.413);
 for(let [y,r,d,col] of [[-.142,.372,.022,navy],[-.116,.393,.009,0x13363e]]){
  const rim=obj(helmet,new T.TorusGeometry(r,d,14,96),[0,y,-.051],col);rim.rotation.x=PI/2;rim.scale.y=.977
 }
 egg(helmet,[0,.156,.204],.417,.051,.26,teal,paint);
 for(let s of [-1,1]){
  let ear=new T.Group();helmet.add(ear);ear.position.set(.284*s,.227,-.008);ears.push(ear);
  egg(ear,[0,-.017,0],.12,.055,.106,navy);
  const tip=egg(ear,[.025*s,.077,0],.092,.164,.065,skin);tip.rotation.z=-s*.25;
  egg(ear,[.043*s,.088,.038],.073,.121,.04,0xf2837c).rotation.z=-s*.24;
  egg(helmet,[s*.374,-.038,.013],.078,.142,.14,0x0d4e57,paint);
  egg(helmet,[s*.429,-.04,.01],.026,.083,.084,orange,paint);
  for(let j=0;j<2;j++){
   const a=s*(.159+j*.068),y=.214-j*.03,z=-.051-.413*Math.sqrt(1-((y-.032)/.361)**2-(a/.423)**2);
   const vent=egg(helmet,[a,y,z],.022,.063,.011,navy);
   vent.rotation.order='YXZ';vent.rotation.y=-a*2.81;vent.rotation.x=.58;vent.rotation.z=.36*s
  }
 }
 const badge=pattern(640,215,(c,w,h)=>{
  c.fillStyle='#082d37';c.beginPath();c.roundRect(0,0,w,h,96);c.fill();
  c.lineWidth=10;c.strokeStyle='#ffeabc';c.beginPath();c.roundRect(14,14,w-28,h-28,86);c.stroke();
  c.textAlign='center';c.fillStyle='#fff3db';c.font='italic 900 138px Arial';c.fillText('RIDE',w/2,158)
 });
 print(helmet,0,.045,-.467,.182,.061,badge);
 // 双层飘带沿切线连续变形
 for(let j=0;j<2;j++){
  let g=new T.PlaneGeometry(1,1,4,40),m=mat(j?0xffb32c:0xff5122,cloth).clone();m.side=T.DoubleSide;
  let colors=[];for(let i=0;i<=40;i++)for(let k=0;k<=4;k++)colors.push(...new T.Color(i===35||i===37?0xffefc5:j?0xffa127:0xff5021).toArray());
  m.color.set(0xffffff);m.vertexColors=true;g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const flag=obj(rider,g,[0,0,0],m);flag.frustumCulled=false;ribbons.push(g)
 }
 const shadowMap=pattern(256,256,c=>{
  let g=c.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'#0b1523f5');g.addColorStop(.52,'#06102281');g.addColorStop(1,'#00000000');c.fillStyle=g;c.fillRect(0,0,256,256)
 });
 function shadow(x,z,w,d,a){
  const obj=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({transparent:true,map:shadowMap,opacity:a,depthWrite:false}));obj.rotation.x=-PI/2;obj.position.set(x,.029,z);root.add(obj);return obj
 }
 shadow(0,0,1.34,2.96,.77);
 for(let s of [-1,1])shadow(0,.61*s,.325,.63,.97);
 // 沿太阳方向把整车轮廓投到路面，贴地阴影和上方投影分开。
 const ink=new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide}),caster=new T.Scene();
 caster.overrideMaterial=ink; caster.background=new T.Color(0);
 const stamp=new T.WebGLRenderTarget(384,384,{depthBuffer:false});
 const oc=new T.OrthographicCamera(-3.8,3.8,3.8,-3.8,.1,10);
 oc.matrixAutoUpdate=false;oc.layers.set(1);
 const shade=new T.Mesh(new T.PlaneGeometry(7.6,7.6),new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:{mask:{value:stamp.texture}},
   vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 st;uniform sampler2D mask;
    void main(){
     float a=0.;
     for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){
       a+=texture2D(mask,st+vec2(float(i),float(j))*.0029).r*float((3-abs(i))*(3-abs(j)));
     }
     gl_FragColor=vec4(.009,.015,.034,a*(.48/81.));
    }`
 }));
 shade.position.y=.024;shade.rotation.x=-PI/2;root.add(shade);
 function project(light){
  const m=new T.Matrix4().set(1,-light.x/light.y,0,0, 0,light.z/light.y,-1,0, 0,1,0,-5, 0,0,0,1);
  oc.matrix.copy(m.invert());
  const prev=renderer.getRenderTarget(),auto=renderer.shadowMap.needsUpdate;
  caster.add(bike);flare.visible=false;renderer.shadowMap.needsUpdate=false;
  renderer.setRenderTarget(stamp);renderer.render(caster,oc);renderer.setRenderTarget(prev);
  renderer.shadowMap.needsUpdate=auto;flare.visible=true;root.add(bike)
 }
 return {root,update(t,d,bank,turn,brake,light){
  bike.rotation.z=bank;bike.position.y=-.165*(1-cos(bank))+.002;
  rider.position.y=.779+.005*sin(t*9.8)+.003*sin(t*16.2);
  rider.rotation.z=bank*.12;rider.rotation.x=.056+.026*sin(t*2.48)+brake*.102;
  helmet.rotation.y=turn*.56+.029*sin(2.2*t);helmet.rotation.z=-bank*.37;helmet.rotation.x=.028*sin(t*4.2)-.025-brake*.08;
  bag.rotation.z=.025*sin(t*4.7);tail.rotation.z=.43*sin(t*6.42)+bank*.55;
  ears.forEach((e,i)=>{e.rotation.x=-.15+.082*cos(t*14.9+i);e.rotation.z=(i?-.37:.37)+.046*sin(13.7*t+i)});
  for(let w of wheels)w.rotation.x=d/.238;
  led.emissiveIntensity=.98+2.8*brake;flare.material.opacity=.31+brake*.67;
  ribbons.forEach((g,j)=>{
   const pos=g.attributes.position;
   for(let i=0;i<=40;i++){
    let u=i/40,wave=t*10-u*8+j*2;
    for(let k=0;k<=4;k++){
     let r=k/4-.5,a=(j?.081:.115)*r*(1-u*.23),twist=.5*sin(wave*.65)+.63;
     pos.setXYZ(i*5+k,-.228-u*(.295+.067*sin(wave*.61)+bank*.27)+a*cos(twist),.494+u*(.036+.067*cos(wave)-.135*j)+a*sin(twist)+.012*(1-r*r*4),-.054-u*(1.06-j*.31)+.062*Math.abs(r)*Math.pow(u,18))
    }
   }
   pos.needsUpdate=true;g.computeVertexNormals()
  });
  project(light)
 }}
}
