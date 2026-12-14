const zones=[['南侧全段',480,826,398,204],['理学园',484,912,159,107],['南门',597,902,127,78],['工学园',691,836,181,129],['西端路口',470,955,100,68],['东端路口',796,848,100,70],['全校',117,527,1070,552]];
let zone=0,version=1;
function plan(){
 const d=data.plans[version],canvas=by('siteplan'),g=canvas.getContext('2d'),[,startX,startY,W,H]=zones[zone];
 let pixels=Math.max(1000,Math.min(2800,canvas.clientWidth*2.2)),s=pixels/W;
 canvas.width=pixels;canvas.height=H*s;
 g.scale(s,s);g.translate(-startX,-startY);
 g.fillStyle='#eaece2';g.fillRect(startX,startY,W,H);g.lineCap='round';g.lineJoin='round';
 function curve(pts,col,l,closed=false){
  g.beginPath();g.moveTo(...pts[0]);
  for(let i=1;i<pts.length;i++){
   const a=pts[i-1],b=pts[i],p=pts[i-2]||a,q=pts[i+1]||b;
   g.bezierCurveTo(a[0]+(b[0]-p[0])/6,a[1]+(b[1]-p[1])/6,b[0]+(a[0]-q[0])/6,b[1]+(a[1]-q[1])/6,...b)
  }
  if(closed){g.closePath();g.fillStyle=col;g.fill()}else{g.strokeStyle=col;g.lineWidth=l;g.stroke()}
 }
 curve(d.lake,'#76abaf',0,true);curve(d.river,'#76abaf',14);
 for(const [id,type,u,v,w,h,c,k] of d.land){
  g.save();g.translate(u,v);g.transform(c,k,-k,c,0,0);
  g.fillStyle=type==='wall'?'#b1664b':type==='court'?'#6f9a77':'#d6c6aa';g.fillRect(-w/2,-h/2,w,h);
  if(id==='20'&&type==='court'){
   let m=Math.round(w*2.25/17),n=Math.round(h*2.25/31);g.strokeStyle='#ffffdc';g.lineWidth=.28;
   for(let i=0;i<m;i++)for(let j=0;j<n;j++){let x=(i/m-.5)*w,y=(j/n-.5)*h;g.strokeRect(x+.5,y+.5,w/m-1,h/n-1);g.beginPath();g.moveTo(x+.5,y+h/n/2);g.lineTo(x+w/m-.5,y+h/n/2);g.stroke()}
  }g.restore()
 }
 for(const [w,p] of d.roads)curve(p,'#405d63',w);
 for(const [w,p] of d.collisions)curve(p,'#df3736',Math.max(w,4));
 // 与模型一致的逐段折线，避免样条在路口过冲。
 g.lineJoin='round';g.lineCap='butt';
 function line(p,col,w){
  g.beginPath();g.moveTo(...p[0]);for(const v of p.slice(1))g.lineTo(...v);g.strokeStyle=col;g.lineWidth=w;g.stroke()
 }
 for(const p of d.walks)line(p,'#198270',Math.max(1.76,W*.0038));
 for(const p of d.walls){
  line(p,'#fff9e4',Math.max(1.61,W*.008));line(p,'#b12f1d',Math.max(.87,W*.005));
  for(const v of [p[0],p.at(-1)]){g.beginPath();g.arc(...v,Math.max(1.11,W*.0051),0,Math.PI*2);g.fillStyle='#b12f1d';g.fill()}
 }
 let font=zone===6?11.6:Math.min(6.6,W/44);
 g.font='bold '+font+'px Microsoft YaHei,sans-serif';g.textAlign='center';g.textBaseline='middle';
 for(const [name,x,y] of [...d.labels.filter(a=>a[0]!=='南门'),['南门',656,940],['公常路',694,964],['出入口 2',502,986],['出入口 4',857,866]]){
  if(zone===6&&name!=='南门'&&!d.labels.some(e=>e[0]===name))continue;
  if(x<startX+font*2||y<startY+font||x>startX+W-font*2||y>startY+H-font)continue;
  g.lineWidth=font*.29;g.strokeStyle='#ffffef';g.strokeText(name,x,y);g.fillStyle='#153e36';g.fillText(name,x,y)
 }
 const north=W/48;g.textAlign='right';g.fillStyle='#143a35';g.font='bold '+north*.77+'px Georgia';g.fillText('N ↑',startX+W-north,startY+north*1.3);
 by('caption').textContent=(version?'本版':'上版')+'　·　'+zones[zone][0]+'　 /　'+(version?'红线标出两翼墙段，绿色是外侧步道。':'旧栏杆只到广场边缘。切换到本版查看延伸方向。');
 [...by('zones').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===zone));
 [...by('planmode').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===version))
}
zones.forEach(([label],i)=>{const b=document.createElement('button');b.textContent=label;b.onclick=()=>{zone=i;plan()};by('zones').appendChild(b)});
for(const b of by('planmode').children)b.onclick=()=>{version=Number(b.dataset.map);plan()};
plan();addEventListener('resize',plan);
