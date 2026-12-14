// 按行合并生成电动车；沿墙停放位置为示意。车身和轮子也进入 GLB。
export function park({material,site,axis,local,group,box,face,plane,cyl,quad,stone,paver,white,dark,hill}){
 group('28 校园停车与休息点');
 const paint=[0x28677c,0x47655d,0xb86b42,0x405564,0xf1ebe1,0x343d43,0x7c9595,0xb74932,0xe2c897],metal=0x828b8b;
 const panel=material('停车指示',1,(c,f,w,h)=>{
  f(0,0,w,h,'#eae7dd');f(9,9,w-18,h-18,'#29507b');
  c.fillStyle='#fff';c.font='bold 156px Arial';c.textAlign='center';c.fillText('P',128,162);
  c.font='bold 33px Microsoft YaHei';c.fillText('非机动车',128,218)
 },256);
 let seed=87,r=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function bike(){
  const paintwork=paint[Math.floor(r()*paint.length)],black=0x242c30;
  for(let j of [-1,1]){
   let z=j*.54;
   for(let k=0;k<10;k++){
    const point=(i,x,rad)=>[x,.227+rad*Math.cos(i*Math.PI/5),z+rad*Math.sin(i*Math.PI/5)];
    quad(point(k,-.051,.218),point(k+1,-.051,.218),point(k+1,.051,.218),point(k,.051,.218),black);
    for(let s of [-1,1]){
     const x=s*.052;
     quad(point(k,x,.218),point(k+1,x,.218),point(k+1,x,.143),point(k,x,.143),black);
     quad(point(k,x,.143),point(k+1,x,.143),point(k+1,x,.005),point(k,x,.005),metal)
    }
   }
  }
  box(0,.216,0,.38,.095,.97,black);box(0,.31,-.39,.404,.319,.53,paintwork);
  box(0,.626,-.347,.42,.12,.71,black);box(0,.549,-.68,.223,.081,.058,0xaf291e);
  box(0,.332,.413,.36,.41,.182,paintwork);box(0,.713,.421,.06,.245,.064,metal);
  box(0,.933,.415,.687,.052,.055,black);box(0,.86,.45,.246,.17,.163,paintwork);face(0,.907,.54,.191,.071,0xe4e8d7);
  if(r()>.45)box(0,.612,-.78,.42,.32,.342,0x454d4c);
  if(r()>.47)box(0,.662,.664,.358,.213,.271,0x393b3c)
 }
 function bay(n){
  box(0,-.21,0,n+1,.32,2.61,paver);
  for(let i=0;i<=n;i++){
   plane(i-n/2,.122,0,.068,2.14,white);
   if(i<n&&r()>.16)local(i+.5-n/2,.4*r()-.18,12*r()-6,.13,bike)
  }
  cyl(-n/2-.52,0,-.61,.046,2.25,metal,7);
  box(-n/2-.52,1.73,-.61,.82,.82,.053,metal);face(-n/2-.52,1.74,-.57,.8,.8,panel,1,1)
 }
 for(let [x,y,a,n] of [[220,905.4,35,10],[963.4,760.6,-27,13],[385,953.8,-15,16],[429.4,936,-15,18],[448,886.1,-11,16],[528.2,624,77,12],[899,791,-22,14],[503.3,911.7,-17,13]]){
  if(hill(x,y)<.02)site(x,y,a,0,()=>bay(n))
 }
 site(638,870,-15,.02,()=>{for(let s of [-1,1])local(58.7*s,70,90,0,()=>bay(19))});
}
