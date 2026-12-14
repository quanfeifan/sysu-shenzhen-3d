// 一棵树只用一个实例。树皮、分枝、叶簇、林下植物合并到同一份几何，
// 近景靠镂空的叶缘，远景由交错枝梢的多级纹理保持覆盖率。
const TAU = Math.PI * 2;
const {cos, sin, floor} = Math;

function randomStream(seed) {
  return (a=0,b=1) => {
    seed = (Math.imul(1664525,seed)+1013904223) >>> 0;
    return a+(b-a)*(seed/4294967296);
  };
}

// 全部从枝脉和叶片画起，分叉方向、叶长及反光逐片变化。
function leafSpray(T) {
  const random=randomStream(19241112);
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const ctx=canvas.getContext('2d');
  // 保留淡色边缘，缩小纹理时避免透明黑像素污染叶色。
  ctx.fillStyle='rgba(255,255,255,0.01)';
  ctx.fillRect(0,0,512,512);
  ctx.translate(256,490);
  ctx.lineCap='round';
  function leaf(x,y,angle,length,tone) {
    const w=length*random(.15,.26), bend=length*random(-.11,.11);
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle);
    for(const side of [-1,1]) {
      const c=floor(tone*(side<0 ? 1 : .90));
      ctx.fillStyle='rgb('+c+','+c+','+c+')';
      ctx.beginPath();
      ctx.moveTo(0,0);
      ctx.bezierCurveTo(w*side,-length*.17,w*side+bend,-length*.62,bend,-length);
      ctx.quadraticCurveTo(bend*.55,-length*.56,0,0);
      ctx.fill();
    }
    ctx.restore();
  }
  function twig(x,y,angle,length,count,width) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle);
    const bend=random(-.09,.09)*length;
    ctx.strokeStyle='#b6aa97';
    ctx.lineWidth=width;
    ctx.beginPath();
    ctx.moveTo(0,0);
    ctx.quadraticCurveTo(0,-length*.5,bend,-length);
    ctx.stroke();
    for(let i=0;i<count;i++) {
      const t=(i+random(.6,1.4))/(count+1);
      const a=(i%2 ? 1 : -1)*random(.49,1.32);
      leaf(bend*t*t,-length*t,a,random(36,66),random(193,249)+t*6);
    }
    leaf(bend,-length,random(-.22,.22),random(34,57),248);
    ctx.restore();
  }
  for(const s of [-1,1]) {
    twig(0,-8,s*.50,305,17,4);
    for(let i=0;i<6;i++) {
      const y=-65-i*50;
      twig(0,y,s*random(.76,1.38),random(122,186),13,2.8);
      twig(s*(34+i*16),y+20,s*random(.1,.62),random(73,121),8,2);
    }
  }
  twig(0,0,.038,409,23,5);
  // 枝干的所有 UV 均落在此处的纯色像素。
  ctx.fillStyle='#fff';
  ctx.fillRect(-4,-238,8,8);
  const map=new T.CanvasTexture(canvas);
  map.name='复叶与枝梢';
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=2;
  return map;
}

// 归一化树高。分叉点、高低侧枝的高度范围、枝展与冠层厚度分别控制。
const profiles=[
  {name:'相山 · 林冠', fork:.25, reach:.27, low:.44, high:.78, r:.219, limbs:4, green:0x719845, bark:0x786049},
  {name:'相山 · 高干', fork:.31, reach:.22, low:.50, high:.80, r:.205, limbs:4, green:0x578a55, bark:0x7a6950},
  {name:'行道 · 香樟', fork:.32, reach:.19, low:.54, high:.76, r:.186, limbs:6, green:0x86aa4c, bark:0x8b735e},
  {name:'庭院 · 阔叶', fork:.26, reach:.225,low:.47, high:.75, r:.197, limbs:6, green:0x689c4f, bark:0x8d8066},
  {name:'西园 · 荔枝', fork:.18, reach:.28, low:.40, high:.74, r:.212, limbs:6, green:0x598946, bark:0x78604b},
  {name:'花木 · 异木棉',fork:.35, reach:.185,low:.54, high:.80, r:.164, limbs:5, green:0x91ae57, bark:0x83865d}
];

function treeGeometry(T,id) {
  const p=profiles[id], forest=id<2;
  const random=randomStream(8213+id*1871);
  const xyz=[], normals=[], colors=[], uv=[], indices=[];
  const V=(x,y,z)=>new T.Vector3(x,y,z);
  const origin=V(0,0,0);
  const polar=(a,r,y)=>V(r*cos(a),y,r*sin(a));
  const bark=new T.Color(p.bark), green=new T.Color(p.green);
  const flowers=new T.Color(0xef96ab), shrub=new T.Color(forest ? 0x629044 : 0x95b74e);
  function vertex(pos,n,color,tone,u=.5,v=.5) {
    xyz.push(pos.x,pos.y,pos.z);
    n.normalize();
    normals.push(n.x,n.y,n.z);
    colors.push(Math.min(1,color.r*tone),Math.min(1,color.g*tone),Math.min(1,color.b*tone));
    uv.push(u,v);
  }
  // 同一根弯枝共用截面顶点，保留锥度和略不规则的树皮明暗。
  function branch(path,radii,n) {
    const dir=path.at(-1).clone().sub(path[0]).normalize();
    const u=V(-dir.y,dir.x,0).normalize(), v=dir.clone().cross(u);
    path.forEach((point,j)=>{
      const start=xyz.length/3;
      for(let i=0;i<n;i++) {
        const a=TAU*i/n;
        const normal=u.clone().multiplyScalar(cos(a)).addScaledVector(v,sin(a));
        vertex(point.clone().addScaledVector(normal,radii[j]),normal,bark,random(.68,1.02));
        if(j) {
          const k=start+i,l=start+(i+1)%n;
          indices.push(k-n,l-n,k,k,l-n,l);
        }
      }
    });
  }
  // 绕枝轴扭转，使正立面和俯视角都能看到叶片。
  function spray(root,angle,tilt,w,h,color,light) {
    const k=xyz.length/3;
    const axis=polar(angle,sin(tilt),cos(tilt));
    const right=polar(angle+Math.PI/2,w/2,0).applyAxisAngle(axis,random(-1.15,1.15));
    const end=root.clone().addScaledVector(axis,h);
    const normal=polar(angle,.5*sin(tilt),.72+.2*cos(tilt));
    for(const [point,side,t] of [[root,-1,0],[root,1,0],[end,1,1],[end,-1,1]]) {
      const pos=point.clone().addScaledVector(right,side*(t ? 1 : .8));
      const n=normal.clone().addScaledVector(right,side*1.4);
      vertex(pos,n,color,light*(t ? 1.26 : .57),(side+1)/2,t);
    }
    indices.push(k,k+1,k+2,k,k+2,k+3);
  }
  function crown(center,r,light) {
    const phase=random(0,TAU);
    // 下沿外展、上沿较直立，尖端透出天空，交叉斜枝则填补俯瞰空隙。
    for(let i=0;i<14;i++) {
      const a=phase+i*2.4, layer=floor(i/5);
      const tilt=layer===0 ? random(.96,1.74) : layer===1 ? random(.25,1.05) : random(.42,1.58);
      const root=center.clone().add(polar(a,layer===1 ? .08*r : -.32*r,r*random(-.45,-.11)));
      const pink=id===5 && random()<.14;
      spray(root,a,tilt,r*random(1.35,1.99),r*random(1.28,1.63),
        pink ? flowers : green,light*random(.98,1.25));
    }
  }

  const fork=V(random(-.022,.022),p.fork,random(-.018,.018));
  const tip=V(random(-.044,.044),1-1.06*p.r,random(-.05,.05));
  const trunkRadius=id===5 ? .028 : .022;
  branch([V(0,-.075,0),V(0,.055,0),fork,tip],
    [trunkRadius*1.6,trunkRadius,trunkRadius*.74,.005],forest ? 5 : 6);
  crown(tip,p.r,1.15);
  for(let i=0;i<p.limbs;i++) {
    const a=2.4*i+random(-.25,.25), t=i/(p.limbs-1);
    const h=p.low+t*(p.high-p.low)+random(-.021,.021);
    const reach=p.reach*random(.88,1.1);
    const start=fork.clone().lerp(tip,t*.46);
    const elbow=polar(a+random(-.32,.32),reach*.64,start.y+(h-start.y)*.40);
    const end=polar(a,reach,h);
    branch([start,elbow,end],[.011,.007,.0025],forest ? 3 : 4);
    crown(end,p.r*random(.89,1.07),.82+t*.28);
  }
  // 林下层由错开高度的灌丛和贴地草叶构成，根部埋入地表以适应山坡。
  const clumps=forest ? 3 : (id===2 ? 0 : 1);
  for(let j=0;j<clumps;j++) {
    const a=random(0,TAU);
    const root=polar(a,random(.057,.122),-.037);
    const h=random(.11,.2);
    for(let i=0;i<7;i++)
      spray(root,a+i*2.4,random(.11,1.08),h*random(.85,1.14),h*random(.75,1.22),shrub,random(.72,1));
  }
  for(let i=0;i<6;i++) {
    const a=i*2.4;
    spray(origin,a,random(.63,1.28),.065,random(.055,.107),shrub,random(.67,.94));
  }
  const geometry=new T.BufferGeometry();
  geometry.name=p.name;
  for(const [attr,data,size] of [['position',xyz,3],['normal',normals,3],['color',colors,3],['uv',uv,2]])
    geometry.setAttribute(attr,new T.Float32BufferAttribute(data,size));
  geometry.setIndex(indices);
  return geometry;
}

// 校方报道提到的西生活区荔枝林与常见绿化树种。分区按总图近似，不对应逐株清查。
function profileAt(x,z,k,random) {
  const u=x/2.25+610, v=z/2.25+778;
  if(u<262 && v>770 && v<941 && k>=1 && random()<.84) return 4;
  if(k>1) return random()<.55 ? 0 : 1;
  if(k<1) return k<.9 ? 2 : 3;
  if(random()<.07) return 5;
  return random()<.4 ? 2 : 3;
}

export function createGrove(T,planted) {
  const trees=new T.Group();
  trees.name='18 校园林木';
  const material=new T.MeshStandardMaterial({
    map:leafSpray(T),vertexColors:true,roughness:1,side:T.DoubleSide,alphaTest:.345
  });
  material.name='岭南乔木与林下花灌木';
  const random=randomStream(192412), cells=new Map();
  const shapes=profiles.map((p,i)=>treeGeometry(T,i));
  for(const tree of planted) {
    const [x,,z,,k]=tree;
    const id=profileAt(x,z,k,random);
    const key=id+'_'+floor(x/((typeof WALK_MODE!=='undefined'&&WALK_MODE)?160:510))+'_'+floor(z/((typeof WALK_MODE!=='undefined'&&WALK_MODE)?160:510));
    if(!cells.has(key)) cells.set(key,{id,items:[]});
    cells.get(key).items.push(tree);
  }
  const matrix=new T.Matrix4(),q=new T.Quaternion(),pos=new T.Vector3(),s=new T.Vector3();
  const tint=new T.Color();
  for(const [key,{id,items}] of cells) {
    const mesh=new T.InstancedMesh(shapes[id],material,items.length);
    mesh.name=profiles[id].name+' '+key;
    mesh.castShadow=mesh.receiveShadow=true;
    items.forEach(([x,y,z,h,k],i)=>{
      const w=h*k*random(.9,1.09);
      matrix.compose(pos.set(x,y,z),q.setFromAxisAngle(T.Object3D.DEFAULT_UP,random(0,TAU)),
        s.set(w,h,w*random(.83,1.12)));
      mesh.setMatrixAt(i,matrix);
      const light=random(k>1 ? .62 : .77,1);
      mesh.setColorAt(i,tint.setRGB(light*random(.68,1),light,light*random(.68,1)));
    });
    trees.add(mesh);
  }
  return trees;
}
