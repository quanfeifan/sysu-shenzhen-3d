import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export function pig(){
 const root=new T.Group(),body=new T.Group(),head=new T.Group(),wheel=[],eyes=[],scarves=[];
 root.add(body);body.add(head);head.position.set(0,1.41,.045);
 const V=T.Vector3,pi=Math.PI,teal=0x028993,mint=0x57dcc3,sun=0xff9f21,ink=0x142334,rubber=0x1c212b,cream=0xfff2d9,pink=0xffad99,rose=0xfe786f,steel=0x9eacaf;
 function obj(g,c,v,p=body){
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:c===rubber?.81:.38,metalness:c===steel?.55:.03}));m.position.set(...v);m.receiveShadow=true;p.add(m);return m
 }
 function oval(v,w,h,d,c,p){let o=obj(new T.SphereGeometry(1,32,22),c,v,p);o.scale.set(w,h,d);return o}
 function box(v,w,h,d,c,r=.05,p){return obj(new RoundedBoxGeometry(w,h,d,3,r),c,v,p)}
 function line(a,b,r,c,p){let v=new V(...a),u=new V(...b),o=obj(new T.CylinderGeometry(r,r,v.distanceTo(u),16),c,v.clone().lerp(u,.5).toArray(),p);o.quaternion.setFromUnitVectors(new V(0,1,0),u.sub(v).normalize());return o}
 function tube(pts,r,c,p){return obj(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new V(...a))),18,r,9),c,[0,0,0],p)}
 const lamp=(v,w,h,d,c)=>{let o=oval(v,w,h,d,c);o.material.emissive.set(c);o.material.emissiveIntensity=.68;return o};
 for(let z of [-.61,.61]){
  let w=new T.Group();w.position.set(0,.235,z);body.add(w);wheel.push(w);
  let tyre=obj(new T.TorusGeometry(.177,.061,16,40),rubber,[0,0,0],w);tyre.rotation.y=pi/2;
  line([-.048,0,0],[.048,0,0],.141,cream,w);
  line([-.053,0,0],[.053,0,0],.12,steel,w);
  for(let s of [-1,1]){
   for(let j=0;j<6;j++){let a=j*pi/3;line([s*.055,0,0],[s*.055,.116*Math.cos(a),.116*Math.sin(a)],.016,ink,w)}
   line([.079*s,.235,z],[.079*s,.58,z+(z>0?-.155:.2)],.032,steel);
   oval([.09*s,.235,z],.028,.051,.051,ink)
  }
 }
 box([0,.237,-.04],.46,.15,1.08,teal,.065);
 box([0,.32,0],.45,.045,.89,rubber);
 box([0,.512,-.415],.54,.32,.81,teal,.142);
 box([0,.639,-.407],.55,.17,.8,cream,.08);
 box([0,.737,-.388],.51,.147,.79,0x3c2c32,.072);
 box([0,.49,-.813],.35,.18,.05,ink,.03);
 box([0,.48,-.846],.26,.115,.023,cream,.01);
 lamp([0,.628,-.808],.192,.058,.045,0xf63824);
 box([0,.59,.426],.5,.675,.179,mint,.084).rotation.x=-.23;
 box([0,.59,.462],.52,.64,.126,teal,.06).rotation.x=-.23;
 oval([0,.478,.61],.135,.086,.254,sun);
 line([0,.64,.415],[0,1.05,.344],.053,steel);
 box([0,1.047,.38],.49,.186,.245,teal,.09);
 line([-.445,1.035,.352],[.445,1.035,.352],.039,ink);
 oval([0,1.041,.511],.152,.117,.047,cream);
 lamp([0,1.041,.539],.127,.089,.033,0xffeda7);
 for(let s of [-1,1]){
  lamp([s*.196,.829,.474],.039,.04,.026,sun);
  line([s*.25,1.08,.386],[s*.405,1.245,.413],.012,ink);
  oval([s*.42,1.258,.41],.079,.065,.033,ink);oval([s*.42,1.258,.391],.068,.053,.021,steel);
  line([s*.118,.832,-.235],[s*.208,.661,.088],.096,ink);
  line([s*.207,.659,.085],[s*.19,.43,.045],.085,ink);
  oval([s*.207,.65,.085],.089,.098,.09,ink);
  box([s*.194,.423,.11],.172,.141,.27,sun,.066);
  box([s*.194,.366,.11],.179,.062,.28,cream,.028);
 }
 oval([0,1.015,-.166],.276,.312,.25,teal).rotation.x=.27;
 oval([0,.922,-.155],.274,.085,.236,mint);
 box([0,1.027,-.411],.399,.425,.231,sun,.097).rotation.x=.17;
 box([0,.958,-.543],.328,.188,.079,0xe9632c,.04).rotation.x=.17;
 box([0,1.104,-.527],.251,.039,.029,cream,.014);
 for(let s of [-1,1]){
  tube([[s*.19,1,-.415],[s*.186,1.216,-.21],[s*.188,1.177,-.006],[s*.207,.994,.002]],.034,ink);
  tube([[s*.182,1.106,-.114],[s*.301,.954,.079],[s*.321,1.022,.307]],.074,teal);
  oval([s*.321,1.036,.341],.086,.069,.083,pink);
  oval([s*.28,1.071,.326],.039,.043,.042,pink);
  line([s*.323,1.018,.266],[s*.32,1.026,.302],.076,mint)
 }
 oval([0,1.229,-.099],.287,.084,.264,0xff762d);
 let prev=[-.174,1.244,-.29];
 for(let i=0;i<11;i++){
  let pivot=new T.Group();body.add(pivot);scarves.push(pivot);
  box([0,0,-.051],.123,.028,.112,i===8?cream:0xff7029,.012,pivot)
 }
 // 圆脸、耳廓、两粒鼻孔与微笑
 oval([0,0,0],.382,.329,.344,pink,head);
 oval([0,-.072,.316],.15,.096,.083,rose,head);
 for(let s of [-1,1]){
  oval([s*.057,-.065,.394],.022,.034,.011,0x943e40,head);
  oval([s*.244,-.074,.245],.059,.029,.018,rose,head).rotation.y=s*.59;
  let eye=new T.Group();head.add(eye);eye.position.set(s*.155,.044,.311);eyes.push(eye);
  oval([0,0,0],.043,.067,.027,ink,eye);oval([-.012,.025,.024],.012,.016,.006,0xffffff,eye);
  oval([s*.31,.298,-.005],.104,.164,.069,pink,head).rotation.z=-s*.47;
  oval([s*.32,.328,.053],.067,.099,.021,rose,head).rotation.z=-s*.47;
  oval([s*.352,.041,-.03],.079,.149,.157,teal,head);
  oval([s*.41,.052,-.021],.033,.086,.082,sun,head)
 }
 tube([[-.076,-.168,.292],[0,-.195,.285],[.076,-.168,.292]],.011,0x702d30,head);
 oval([0,.094,-.12],.399,.346,.323,teal,head);
 oval([0,.236,-.052],.397,.228,.386,mint,head);
 oval([0,.181,.163],.389,.046,.265,teal,head);
 oval([0,.242,-.064],.069,.229,.387,cream,head);
 oval([0,.279,.322],.066,.066,.021,sun,head);
 const shade=document.createElement('canvas');shade.width=shade.height=128;
 let c=shade.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#060f21de');g.addColorStop(.52,'#06102284');g.addColorStop(1,'#00000000');c.fillStyle=g;c.fillRect(0,0,128,128);
 const shadow=new T.Mesh(new T.PlaneGeometry(1.42,2.86),new T.MeshBasicMaterial({transparent:true,map:new T.CanvasTexture(shade),depthWrite:false}));shadow.rotation.x=-pi/2;shadow.position.y=.032;root.add(shadow);
 return {root,update(t,d,bank){
  body.rotation.z=bank;body.position.y=.023*(1-Math.cos(bank));
  head.rotation.y=bank*.89+.058*Math.sin(2.7*t);head.rotation.z=-bank*.4;head.rotation.x=.038*Math.sin(t*4.2)-.025;
  head.position.y=1.483+.008*Math.sin(t*8);
  for(let w of wheel)w.rotation.x=d/.238;
  for(let e of eyes)e.scale.y=1-.96*Math.exp(-Math.pow(((t%3.3)-2.1)/.065,2));
  let a=new T.Vector3(...prev);
  scarves.forEach((p,i)=>{p.position.copy(a);p.rotation.set(.176*Math.sin(12*t-i*.61)+.113,.18*Math.cos(8*t-.52*i)+bank,.12*Math.sin(t*6+i));a.add(new V(0,0,-.1).applyQuaternion(p.quaternion))})
 }}
}
