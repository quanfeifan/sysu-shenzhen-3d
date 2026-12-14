import {east,west} from './plan.js';
// 生活院落、教学台地和滨河场馆。几何按区域合批，铺面和踏步直接参加步行模式的地表查询。
export function districts(ctx){
 const {material,site,axis,local,group,box,face,plane,cyl,arch,quad,tri,beam,tree,lamp,lawn,brick,stone,paver,tile,wallglass,trim,white,dark,gray,pitch,planted,S,hill}=ctx;
 const {round,cos,sin,PI,abs,hypot,min,max}=Math,sides=[-1,1], steel=0x364442;
 const walkStone=material('拼花广场石',8,(c,f,w,h)=>{
  f(0,0,w,h,'#948d82');
  for(let i=0;i<10;i++)for(let j=0;j<10;j++)f(i*w/10,j*w/10,w/10-1.5,w/10-1.5,(i===0||j===0)?'#a5a5a0':(i+j)%4?'#d7cebe':'#cdc5b9');
  f(1,1,48,48,'#847f75')
 });
 const timber=material('樟色防腐木',2.2,(c,f,w,h)=>{
  f(0,0,w,h,'#40261c');for(let i=0;i<16;i++){f(0,i*32,w,30,i%3?'#935637':'#8b4b2d');f(0,i*32,w,1,'#ce9466')}
 });
 let seed=623,r=()=>((seed=(Math.imul(seed,22695477)+1)>>>0)/4294967296);
 function tag(label,english,width=3.4){
  return material(label+' · 导视',width,(c,f,w,h)=>{
   f(0,0,w,h,'#164e43');f(22,18,5,h-36,'#dac28d');c.fillStyle='#f9f5ea';c.font='bold 64px Microsoft YaHei,sans-serif';c.fillText(label,54,89,w-88);c.font='24px Arial';c.fillText(english,56,137,w-87)
  },512,168)
 }
 function sign(x,z,label,eng,y=0){
  box(x,y-.05,z,3.42,.3,.61,gray);
  box(x,y+.22,z,3.28,1.33,.36,steel);face(x,y+.38,z+.19,3.2,1.03,tag(label,eng),1,1);
  plane(x,y+1.56,z,3.44,.41,0xb4ad9a)
 }
 function seat(x,z,a=0,y=0){
  local(x,z,a,y,()=>{
   for(let s of sides){box(.94*s,0,0,.1,.45,.54,steel);box(.94*s,.45,-.26,.08,.44,.07,steel)}
   for(let j=0;j<4;j++)box(0,.45,-.235+j*.156,2.46,.072,.14,timber);
   for(let j=0;j<2;j++)box(0,.59+j*.16,-.245,2.46,.135,.069,timber)
  })
 }
 function bed(x,z,w,d,n=3,y=0,a=0){
  local(x,z,a,y,()=>{
   box(0,-.25,0,w,.63,d,0x968d7d);box(0,.38,0,w+.18,.105,d+.18,stone);
   plane(0,.5,0,w-.51,d-.51,pitch);
   for(let j=0;j<n;j++){
    const x=w*((j+.5)/n-.5);tree(x,0,4.7+r()*3.4,.44,.84);
    for(let s of sides)tree(x+w/n*(r()-.5)*.47,s*(d*.32),1.1+r()*.8,.46,1.37)
   }
   if(d>3&&w>6)seat(0,d/2+.58)
  })
 }
 function railing(L,x,z,y){
  for(let j=0;j<=Math.ceil(L/2);j++)box(x-L/2+L*j/Math.ceil(L/2),y,z,.12,1.11,.12,steel);
  for(let h of [.2,.48,.76,1.09])box(x,y+h,z,L,.067,.08,steel)
 }
 function bridge(a,b,y,width,covered=true){
  axis(a,b,L=>{
   box(0,y-.71,0,L+1.4,.7,width,0x6d6c63);
   plane(0,y+.008,0,L+1.3,width,paver);
   for(let s of sides){railing(L,0,s*(width/2-.11),y);box(0,y-.48,s*width/2,L+.71,.39,.16,trim)}
   if(!covered)return;
   box(0,y+3.73,0,L+1.7,.35,width+.91,0x54605e);
   box(0,y+3.65,0,L+1.72,.12,width+1.12,trim);
   for(let s of sides)for(let k=0;k<=Math.floor(L/4);k++)box(-L/2+L*k/Math.floor(L/4),y,s*(width/2-.23),.2,3.7,.21,steel)
  })
 }
 function lawnRing(R,y,n){
  cyl(0,y,0,R,.42,stone,64);cyl(0,y+.43,0,R-.51,.07,pitch,64);
  for(let j=0;j<n;j++)local(0,0,j*360/n,y,()=>{
   tree(0,R*.63,2.1+r()*1.7,.49,1.14);tree(0,R*.35,1.59,.49,1.31);
   if(j%3===1)seat(0,R+.54);
  })
 }
 function steps(x,z,a,y,up,n,w){
  local(x,z,a,y,()=>{for(let j=0;j<n;j++)box(0,-.44,j*.43,w,.44+up*(1-j/n),.438,paver)})
 }
 // 中轴双侧庭院之间的过街空间按实际铺地的分带与矮灯重建。
 group('21 逸仙广场与院楼入口');
 site(638,870,-15,0,()=>{
  for(let s of sides){
   box(s*55.4,-.28,110,8.6,.49,112,paver);
   for(let j=0;j<14;j++){
    const z=55+j*8;
    local(25.7*s,z,0,.52,()=>{
     for(let k=0;k<4;k++)local(0,0,k*90,0,()=>{
      face(0,0,.171,.337,.54,0x242a28);face(0,.059,.174,.292,.37,0xffe8b5);
      for(let m=0;m<3;m++)for(let i of sides)quad([0,.122+m*.081,.18],[i*.142,.224+m*.081,.18],[i*.142,.251+m*.081,.18],[0,.151+m*.081,.18],0x30322e)
     })
    });
    plane(s*23.7,.215,z,3.55,.1,gray)
   }
   for(let j=0;j<9;j++){plane(s*52.8,.226,58+j*12,1.1,.47,0x5b5e59);for(let k=0;k<7;k++)plane(s*52.8+.126*(k-3),.24,58+j*12,.065,.41,0x959891)}
   const x=s*55.7;
   local(x,112.5,-90*s,.15,()=>{sign(-14.7,1.54,s>0?'工学园':'理学园',s>0?'ENGINEERING':'SCIENCE');seat(15,1)})
  }
 });
 group('22 东教学楼 · 共享庭院与空中连廊');
 // 档案航拍中北侧楼群围绕圆岛。台基以实心挡墙衔接原地形。
 site(743.4,706.9,11,8.24,()=>{
  box(0,-9,0,49,9.39,72,stone);plane(0,.411,0,49.16,72.16,walkStone);
  for(let k=0;k<6;k++)cyl(0,.421+.014*k,0,19-k*1.17,.012,k%2?walkStone:0xa6a296,80);
  lawnRing(10.2,.53,12);
  bed(-18,16,10.7,3.7,2,.41,67);bed(16,-19,15.4,4.1,3,.42,-40);
  // 向北补接校道，分设踏步、无障碍平台与花池。
  box(4,-.82,-45,23,1.18,18,stone);plane(4,.375,-45,23,18,walkStone);
  steps(4,-54,180,-1.74,2.12,13,17);
  for(let s of sides)bed(4+s*9.4,-45,13.7,3.51,3,.38,90);
  for(let s of sides)for(let j=0;j<3;j++)lamp(s*20.7,-12+j*12,5.8);
  sign(14.4,-12.3,'东教学楼','EAST TEACHING COMPLEX',.42);
 });
 site(742.4,696,10,8.66,()=>{
  box(0,-.15,0,6.21,.78,6.21,stone);box(0,.63,0,4.46,13.45,4.46,brick);
  box(0,14.08,0,5.2,.31,5.2,trim);box(0,14.39,0,4.77,3.25,4.77,brick);
  for(let j=0;j<4;j++)local(0,0,j*90,0,()=>{
   arch(0,14.49,2.45,2.1,2.87,trim,1.05,.13,2);
   for(let k=-1;k<2;k++)face(k*.76,1.26,2.24,.22,11.85,0x7b392f);
   quad([-2.81,17.92,2.81],[2.81,17.92,2.81],[1.59,19,1.59],[-1.59,19,1.59],tile,1.4,.41)
  });
  box(0,17.65,0,5.7,.27,5.7,trim);box(0,19,0,3.18,.19,3.18,0x51645b)
 });
 bridge([718.7,675.8],[731.9,666.6],18.36,6.1);
 bridge([741,733],[737.9,754],17.18,6.81,false);
 // 连桥两端嵌入楼体，在砖肋外设置带雨棚的玻璃门斗。中间设景观台阶和林荫小径。
 for(const [u,v,a] of [[740.14,738.2,10.88],[738.26,750.5,187.5]])site(u,v,a,17.18,()=>{
  box(0,0,-1.74,6.65,4.82,5.74,brick);
  face(0,.07,1.158,5.47,4.29,wallglass,.75,.25,0x5c726e);
  for(let i=-2;i<=2;i++)box(i*1.33,0,1.25,.085,4.48,.21,dark);
  for(let y of [2.66,4.31])box(0,y,1.25,5.49,.12,.21,dark);
  box(0,3.48,1.32,6.58,.24,3.2,0x535d5b);
  for(let k of [-1,1])box(.11*k,1,1.37,.039,.57,.06,trim)
 });
 site(739.42,743.27,8.4,9.99,()=>{
  box(0,-3.31,0,30,3.66,20.45,stone);plane(0,.36,0,30,20.45,walkStone);
  for(let k of [-1,1]){bed(k*10,0,13.13,3.28,3,.36,90);seat(k*6.46,1,k*90,.36)}
 });
 bridge([731.2,758.4],[727.3,775.1],17.18,4.73,false);
 bridge([752.7,790.2],[765.9,778.3],16.97,5.25);
 site(698.3,657,10,8.24,()=>{
  box(0,-8.9,0,55,9.24,15.4,stone);plane(0,.36,0,55,15.4,walkStone);
  for(let i=-1;i<2;i++)bed(14*i,0,10.1,4.3,2,.36);
 });
 site(745,772.6,9,10.03,()=>{
  box(0,-10.7,0,34,11.14,24,stone);plane(0,.45,0,34,24,walkStone);
  bed(-5,.7,11,5,2,.43);bed(8.2,-1,7.2,5.5,2,.43)
 });
 // 东翼转折处的山花与跨层长拱。
 site(720.4,708.1,9,8.31,()=>{
  box(0,0,1,14,24.6,6.2,brick);box(0,0,1.7,14,5.62,6.7,stone);
  face(0,.17,5.11,7,5.3,wallglass,.75,.25);
  arch(0,6.31,4.16,7.22,14,stone,3.55,.42,4);
  for(let s of sides){
   box(s*5.8,0,4.3,1.64,24.4,1.65,brick);
   tri([-7.21,24.52,4.43],[7.21,24.52,4.43],[0,28.18,4.43],brick,3,1);
   quad([s*8,24.44,5.38],[s*8,24.44,-7.4],[0,28.59,-7.4],[0,28.59,5.38],tile,3.2,2.3)
  }
  steps(0,5.21,0,-.52,.92,6,14.5)
 });
 group('23 生活园区 · 楼间步道与标牌');
 // 东园食堂与宿舍之间是开敞铺地。台阶和花池只放在通道外围。
 site(1006.7,762,-27,0,()=>{
  box(-9,-.27,-19.22,134,.412,9.35,paver);
  box(-58.32,-.23,-37.22,40,.35,26.74,walkStone);
  box(27.89,-.23,-36.32,15,.35,25.4,paver);
  for(let j=-11;j<=9;j++)plane(6.66*j,.149,-19.22,.095,9.32,0xa19b8e);
  for(let z of [-23.23,-15.94])plane(-9,.151,z,134,.217,0x968f82);
  for(let x of [-31,-18,2,15]){
   seat(x,-22.58,0,.145);
   for(let i=0;i<3;i++){
    plane(x+2+i*.66,.155,-22.7,.54,.31,0x5a5e5c);
    for(let j=-2;j<=2;j++)plane(x+2+i*.66+j*.093,.16,-22.7,.043,.29,0x929691)
   }
  }
  for(let x of [-68,-47,28]){bed(x,-33.5,7.81,4.45,2,.12);lamp(x+4.84,-32.34,4.37)}
  bed(-58,-44.21,17.75,4.8,4,.12);
  for(let i of [-63,-29,19,50])lamp(i,-23.03,4.26);
  for(let j=0;j<4;j++)bed(42+j*13.5,-26,9.83,4,2,.02);
 });

 for(let [u,v,a,n] of [[180,804,-2,2],[203,910,37,1],[183,897,40,1],[1042,728,-37,1],[1079.2,697,-42,2]]){
  site(u,v,a,0,()=>bed(0,0,4.5+n*3.34,4.4,n,.02))
 }
 for(let [list,title] of [[west,'西园'],[east,'东园']]){
  for(let [i,[u,v,w,d,a]] of list.entries())site(u,v,a,0,()=>{
   const mat=tag(title+' '+(i+1)+' 栋',(list===west?'WEST':'EAST')+' RESIDENCE  0'+(i+1));
   for(let j of [0,180])local(0,0,j,0,()=>{
    box(0,3.01,d*S/2+1.16,4.63,1.44,.26,steel);face(0,3.05,d*S/2+1.31,4.51,1.36,mat,1,1)
   })
  })
 }
 site(235.4,938.8,37,.21,()=>{sign(12,-19,'西园食堂','WEST CANTEEN');for(let i of [-12,0,12])seat(i,-20,180)});
 site(956.6,778.2,-27,.35,()=>{sign(20,-24,'东园食堂','EAST CANTEEN');bed(-15,-25,16,4,3)});
 group('24 西教学楼 · 山麓步院');
 bridge([433,857],[441,874],11.2,5);
 site(458,858,-12,0,()=>{
  box(1,-.78,0,45,1,23,paver);bed(-7,1.1,15,5.6,3,.23);seat(5,-2,180,.22);
  bed(14,0,7.1,6,2,.21)
 });
 site(493,850,-13,.18,()=>{bed(0,0,16.34,5.71,3,.18);seat(-3,-4,180,.17)});
 site(460,886,-12,0,()=>{sign(0,-.8,'西教学楼','WEST TEACHING COMPLEX');bed(-14,0,15,4,3)});
 // 医学园博济广场与中央杏林方院
 group('25 博济广场与杏林方院');
 site(340.6,956.8,-11,0,()=>{
  box(0,-.63,0,48,.91,26,walkStone);plane(0,.29,0,48,26,walkStone);
  for(let i of [-1,1]){bed(i*16,-3.3,8,4,2,.3);seat(i*11,6.6,180,.29)}
  sign(5.61,5.42,'博济广场','BOJI SQUARE',.3);
  for(let i=-3;i<=3;i++)plane(i*4.14,.311,1.5,.4,20,0xb3a795)
 });
 site(333,986,-15,0,()=>local(87.5*S,7.6*S,0,.24,()=>{
  const W=80,D=71;
  box(0,-.62,0,W,.73,D,walkStone);
  for(let s of sides)for(let a of sides){
   const X=s*18.9,Z=a*15.2;
   box(X,-.14,Z,30,.42,23,stone);plane(X,.293,Z,29.55,22.58,pitch);
   for(let j=-1;j<2;j++){tree(X+j*9,Z+a*4,6.2+r()*2,.29);tree(X+j*9,Z-a*6,1.8,.29,1.52)}
   seat(X,Z-a*12.4,a===1?180:0,.13)
  }
  for(let j=0;j<4;j++)cyl(0,.14+j*.023,0,8.9-j*.59,.022,j%2?walkStone:0x756d65,72);
  lawnRing(4.71,.247,8)
 }));
 // 北侧的环形步道、体育馆前铺装和中山堂台地。
 group('26 滨河运动区与中山堂庭院');
 site(445.2,584,0,0,()=>{
  box(0,-1,0,122,1.19,15.1,paver);
  for(let s of sides){bed(s*42,-.5,26.7,4.4,4,.21);for(let j=0;j<4;j++)lamp(s*(11+j*13.2),-5.5,6.2)}
  sign(17,-.83,'体育馆','SPORTS COMPLEX',.21)
 });
 site(572.9,654,165,0,()=>{
  box(0,-.8,0,83,1.86,108,paver);plane(0,1.08,54.2,80.3,9.6,walkStone);
  for(let s of sides){
   for(let j=-2;j<=2;j++)bed(36.5*s,j*19,11,4.1,2,1.08,90);
   for(let j=0;j<4;j++)lamp(s*32.55,12.7*j,5.6)
  }
  steps(0,58.6,0,0,1.07,7,43);
 });
 // 冬夏不依赖外部图像。岸边幼树的三角支撑按住建局西教学楼近照搭建。
 group('27 仙湖草坡与树撑');
 for(let [u,v] of [[324,891.6],[332,892],[344,893.3],[354,892.6],[361,902],[369,919],[384,933],[393,932],[404,929],[419,924],[428,923],[442,916.2],[451,912]]){
  site(u,v,0,hill(u,v),()=>{
   tree(0,0,5.5+r()*1.7,0,.94);
   for(let i=0;i<3;i++)local(0,0,120*i+.5,0,()=>{
    for(let s of sides)quad([s*.039,-.07,1.34],[s*.039,-.07,1.42],[s*.039,2.44,.12],[s*.039,2.44,.04],0x685748);
    quad([-.04,0,1.4],[.04,0,1.4],[.04,2.45,.12],[-.04,2.45,.12],0x66513a)
   });
   cyl(0,2.24,0,.19,.21,steel,10)
  })
 }
}
